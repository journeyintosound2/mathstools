/* =====================================================================
   TRIANGLES AND QUADRILATERALS — STUDENT QUIZZES (2026-12-27)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/figures-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), and the engines
   of the teaching tools Where Can C Go? (ENG.wc), Is a Square a
   Rectangle? (ENG.sq) and Must It Be? (ENG.mb), cut and wrapped by
   engines.py. Fix an engine in its tool (or in tools/relate), then
   re-run tools/figures-quiz/build.py.

   Four pages, one engine (window.TQQ.scope): Triangles (tr) ·
   Quadrilaterals (qu) · Find It and Say Why (fd) · Mixed (mix), which is
   the whole outcome. Each runs Sweet to Spicy, ten questions. Stage 4:
   MA4-GEO-C-01.

   A SIZE AND ITS REASON ARE ONE ANSWER (Jeff, 27 Dec): the question is
   right when both are right, and each part says how it went. A reason is
   always chosen, never typed.

   Some answers are MADE: click a side or an angle, put the marks on, or
   pull a corner on a grid of dots. Any right answer is right: it is
   tested, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question. Before checking
   it stops short of the answer; after checking the whole story unlocks.
   Sweet and Mild: beside the question. Medium: the figure alone, and the
   steps on request (recorded). Spicy: the steps only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, clicked
   or pulled is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"triangles-and-quadrilaterals-mixed-student-quiz", title:"Triangles and Quadrilaterals: Mixed", short:"Mixed", mastery:"triangles-and-quadrilaterals-mixed" }, window.TQQ || {});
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
/* the first letter of a sentence, but never x (x = 45°) */
const upX = c => c === "x" ? c : c.toUpperCase();
/* what every teaching tool is told before one of its questions is loaded */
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
ENG.sq = (function(HOOK){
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
     IS A SQUARE A RECTANGLE?: settings
     ===================================================================== */
  const STORE = "mmt.isASquareARectangle.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Go round it", 2:"Fold, turn, measure", 3:"Clues", 4:"More than one name" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false };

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


  /* =====================================================================
     THE QUESTIONS. A quadrilateral is ABCD, or other letters, always in order anticlockwise
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], nw = t => `<span class="nw">${t}</span>`, plainT = s => String(s).replace(/<[^>]+>/g, "");
  const QL = ["PQRS", "KLMN", "EFGH", "WXYZ", "JKLM"], TURN4 = [25, 50, 100, 140, 160, 200, 230, 310, 335], turned = () => pick(TURN4);
  const rotA = (a, k) => a.map((_, i) => a[(i + k) % a.length]);

  /* ---------------- tab 1: shapes with nothing special about them ---------------- */
  const CV = [
    [[0, 0], [6, -.6], [7.4, 3.6], [1.3, 4.9]], [[0, 0], [5, 0], [7.2, 4], [1.6, 5.2]], [[0, 0], [7, 1.2], [5.6, 5.2], [-.7, 3.7]], [[0, 0], [4.8, -1.1], [7.2, 3.2], [2, 5.4]], [[0, 0], [7.2, .3], [4.9, 4.2], [1.1, 4.9]]
  ].map(mid0);
  /* the corner that points in is the third one, C */
  const NCV = [
    [[0, 0], [7, -.4], [2.7, 2.2], [.8, 6.2]], [[0, 0], [6.4, 1.2], [2.5, 2.3], [-.4, 5.8]], [[0, 0], [7.4, 0], [3.6, 1.9], [2.2, 6]], [[0, 0], [6.2, -1.5], [2.9, 1.8], [2, 6.2]]
  ].map(mid0);
  /* nearly flat at C, but not past it */
  const FLT = [[[0, 0], [6.6, -.5], [4.2, 3.4], [.9, 6.2]], [[0, 0], [7, .4], [4.3, 3.1], [.3, 5.4]]].map(mid0);
  const DOTS = { 0:[[[0, 0], [6.6, -.4], [7.3, 4], [1.4, 5.2]], [[0, 0], [5.4, -.9], [7.4, 3.4], [.7, 4.8]]].map(mid0), 1:[[[0, 0], [7.2, 0], [2.4, 5.8], [3, 2.1]], [[0, 0], [7, -.7], [4.4, 5.4], [3.7, 1.7]]].map(mid0) };
  function mkRound(l){
    if(l === "sweet") return { kind:"round", n:Math.random() < .5 ? "ABCD" : pick(QL), s:rnd(0, 4), d:0 };
    if(l === "mild") return Math.random() < .4 ? { kind:"push", n:pick(["ABCD"].concat(QL)), s:rnd(0, 2) } : { kind:"cvx", n:pick(QL), t:pick(["n", "n", "c", "f"]), s:rnd(0, 3), v:rnd(0, 3), d:turned() };
    if(l === "med") return Math.random() < .55 ? { kind:"names", n:pick(QL), s:rnd(0, 4), v:rnd(1, 3), d:turned() } : { kind:"cvx", n:pick(QL), t:pick(["n", "c", "f"]), s:rnd(0, 3), v:rnd(0, 3), d:turned() };
    return { kind:"dots", i:rnd(0, 1), s:rnd(0, 1) };
  }

  /* ---------------- tab 2: the six special ones ---------------- */
  const SH = {
    parallelogram:[paQ(7, 4.6, 62), paQ(6, 4.2, 118), paQ(8, 4, 55)], rectangle:[reQ(7.4, 4), reQ(4, 6.4), reQ(8, 5)], rhombus:[rhQ(5.4, 62), rhQ(5.4, 118), rhQ(5.2, 48)], square:[sqQ(5), sqQ(4.4), sqQ(5.6)], kite:[kiQ(2.7, 5, 1.9), kiQ(3, 5.4, 1.5), kiQ(2.4, 4.8, 2.4)], trapezium:[trQ(8, 4.2, 4.2, 1.1), trQ(7.6, 4.6, 4.4, .6), trQ(8.4, 3.6, 4, 3.6)]
  };
  const SIX = ["parallelogram", "rectangle", "rhombus", "square", "kite", "trapezium"];
  /* a fact, in few words and in full; always true of: */
  const FQ = {
    par:{ t:"Opposite sides are parallel", s:"Opposite sides parallel", y:["parallelogram", "rectangle", "rhombus", "square"] },
    eqo:{ t:"Opposite sides are equal", s:"Opposite sides equal", y:["parallelogram", "rectangle", "rhombus", "square"] },
    all:{ t:"All four sides are equal", s:"All four sides equal", y:["rhombus", "square"] },
    ang:{ t:"Opposite angles are equal", s:"Opposite angles equal", y:["parallelogram", "rectangle", "rhombus", "square"] },
    ra:{ t:"All four angles are 90°", s:"All four angles 90°", y:["rectangle", "square"] },
    bis:{ t:"The diagonals bisect each other", s:"Diagonals bisect each other", y:["parallelogram", "rectangle", "rhombus", "square"] },
    deq:{ t:"The diagonals are equal", s:"Diagonals equal", y:["rectangle", "square"] },
    dpp:{ t:"The diagonals cross at 90°", s:"Diagonals cross at 90°", y:["rhombus", "square", "kite"] },
    dan:{ t:"The diagonals bisect the angles", s:"Diagonals bisect the angles", y:["rhombus", "square"] }
  }, FL9 = Object.keys(FQ), isF = (z, f) => FQ[f].y.includes(z);
  const FB = [["rectangle", "deq"], ["rectangle", "dpp"], ["rectangle", "eqo"], ["rectangle", "all"], ["square", "deq"], ["square", "dpp"], ["rhombus", "dpp"], ["rhombus", "deq"], ["rhombus", "ra"], ["rhombus", "ang"], ["parallelogram", "eqo"], ["parallelogram", "deq"], ["parallelogram", "ang"], ["parallelogram", "bis"], ["parallelogram", "ra"], ["kite", "dpp"], ["kite", "bis"], ["kite", "eqo"], ["trapezium", "eqo"], ["trapezium", "par"]];
  const MK = ["par", "eqo", "bis", "bde", "dpp", "dan", "one", "kit"], ROW = ["deq", "dpp", "bis", "all", "ra", "dan", "eqo"];
  const STK = ["sq", "re", "rh", "pa", "ki", "tr"];
  function mkTest(l){
    if(l === "sweet"){ const z = pick(FB); return { kind:"fact", z:z[0], f:z[1], s:rnd(0, 2) }; }
    if(l === "mild") return { kind:"test", z:pick(SIX), s:rnd(0, 2) };
    if(l === "med") return Math.random() < .45 ? { kind:"marks", c:pick(MK), n:pick(["ABCD"].concat(QL)), s:rnd(0, 2) } : { kind:"row", f:pick(ROW) };
    return { kind:"sticks", c:pick(STK), s:rnd(0, 1) };
  }

  /* ---------------- tab 3: clues ---------------- */
  /* the seven kinds a quadrilateral can be, most special first: a square, a rectangle that isn’t a square, … q none of the six */
  const KD = ["sq", "re", "rh", "pa", "ki", "tr", "qu"], KN = { sq:"square", re:"rectangle", rh:"rhombus", pa:"parallelogram", ki:"kite", tr:"trapezium", qu:"quadrilateral" };
  /* a clue. T: is it true of each kind, in the order of KD? 1 always, 0 never, 2 it depends. m the marks it puts on the picture, c what to keep while pulling, neg a clue that says no */
  const CL = {
    par2:{ t:"Its opposite sides are parallel.", s:"two pairs of parallel sides", T:[1, 1, 1, 1, 0, 0, 0], m:{ ar:[1, 2, 1, 2] }, c:[["mid"]] },
    par1:{ t:"It has a pair of parallel sides.", s:"a pair of parallel sides", T:[1, 1, 1, 1, 0, 1, 0], m:{ ar:[1, 0, 1, 0] }, c:[PAR1] },
    eqo:{ t:"Its opposite sides are equal.", s:"equal opposite sides", T:[1, 1, 1, 1, 0, 0, 0], m:{ t:[1, 2, 1, 2] }, c:[["mid"]] },
    all:{ t:"All four sides are equal.", s:"four equal sides", T:[1, 0, 1, 0, 0, 0, 0], m:{ t:[1, 1, 1, 1] }, c:[["mid"], ["perp"]] },
    adj2:{ t:"It has two pairs of equal sides, next to each other.", s:"two pairs of equal sides, next to each other", T:[1, 0, 1, 0, 1, 0, 0], m:{ t:[1, 2, 2, 1] }, c:[EQa, EQc] },
    adj1:{ t:"Two sides next to each other are equal.", s:"two equal sides next to each other", T:[1, 0, 1, 0, 1, 2, 2], m:{ t:[1, 0, 0, 1] }, c:[EQa] },
    ra1:{ t:"One of its angles is 90°.", s:"an angle of 90°", T:[1, 1, 0, 0, 2, 2, 2], m:{ box:[0] }, c:[["ra", 0]] },
    ra4:{ t:"All four angles are 90°.", s:"four angles of 90°", T:[1, 1, 0, 0, 0, 0, 0], m:{ box:[0, 1, 2, 3] }, c:[["mid"], ["eqd"]] },
    ang:{ t:"Its opposite angles are equal.", s:"equal opposite angles", T:[1, 1, 1, 1, 0, 0, 0], m:{ a:[1, 2, 1, 2] }, c:[["mid"]] },
    bis:{ t:"Its diagonals bisect each other.", s:"diagonals that bisect each other", T:[1, 1, 1, 1, 0, 0, 0], m:{ dg:[1, 1], dt:[1, 2, 1, 2] }, c:[["mid"]] },
    deq:{ t:"Its diagonals are equal.", s:"equal diagonals", T:[1, 1, 0, 0, 2, 2, 2], m:{ dg:[1, 1], de:1 }, c:[["eqd"]] },
    dpp:{ t:"Its diagonals cross at 90°.", s:"diagonals that cross at 90°", T:[1, 0, 1, 0, 1, 2, 2], m:{ dg:[1, 1], db:1 }, c:[["perp"]] },
    nde:{ t:"Its diagonals are <b>not</b> equal.", s:"diagonals that aren’t equal", T:[0, 0, 1, 1, 2, 2, 2], m:{ dg:[1, 1] }, neg:"deq" },
    nall:{ t:"Its sides are <b>not</b> all equal.", s:"sides that aren’t all equal", T:[0, 1, 0, 1, 1, 1, 1], m:{}, neg:"all" },
    nra:{ t:"<b>None</b> of its angles is 90°.", s:"no angle of 90°", T:[0, 0, 1, 1, 2, 2, 2], m:{}, neg:"ra1" },
    npar:{ t:"<b>None</b> of its sides are parallel.", s:"no parallel sides", T:[0, 0, 0, 0, 1, 0, 1], m:{}, neg:"par1" },
    one:{ t:"<b>Only one</b> pair of its sides is parallel.", s:"only one pair of parallel sides", T:[0, 0, 0, 0, 0, 1, 0], m:{ ar:[1, 0, 1, 0] }, neg:"par2", c:[PAR1] }
  };
  /* what is left after these clues: which kinds, and is each name certain (y), possible (m) or ruled out (n)? */
  /* two clues that each fit a kind, but not together: AB = AD and diagonals at 90° make a kite, and equal diagonals with a right angle leave no kite and no trapezium but the rectangle */
  const JNO = [["adj1", "dpp", ["tr", "qu"]], ["deq", "ra1", ["ki", "tr"]]];
  const leftK = C => KD.filter((k, i) => C.every(c => CL[c].T[i] !== 0) && !JNO.some(j => C.includes(j[0]) && C.includes(j[1]) && j[2].includes(k))), stateK = C => { const L = leftK(C).map(k => KN[k]), o = {}; QN.forEach(n => { const y = L.filter(k => KIN[n].includes(k)).length; o[n] = !L.length || !y ? "n" : y === L.length ? "y" : "m"; }); return o; };
  const sureK = C => { const s = stateK(C); return QN.find(n => s[n] === "y") || "quadrilateral"; };
  const CQ = [["par2", "nde", "dpp"], ["eqo", "ra1", "nall"], ["bis", "deq", "adj1"], ["adj2", "nra", "npar"], ["par1", "deq", "one"], ["ang", "nra", "all"], ["dpp", "eqo", "nde"], ["bis", "nall", "ra1"], ["deq", "par2", "dpp"], ["dpp", "adj2", "npar"]];
  const ST2 = [["eqo", "dpp"], ["deq", "dpp"], ["par1", "deq"], ["adj2", "ra1"], ["bis", "ra1"], ["eqo", "deq"], ["adj2", "bis"], ["ang", "adj1"], ["dpp", "par1"], ["par1", "ra1"], ["dpp", "bis"]];
  /* what is marked, and the name it makes certain. like: a more special shape that it is drawn to look like */
  const MKN = [["par2", "parallelogram"], ["eqo", "parallelogram"], ["ra4", "rectangle"], ["all", "rhombus"], ["adj2", "kite"], ["par1", "trapezium"], ["bis", "parallelogram"], ["ang", "parallelogram"], ["all+ra1", "square"], ["par2+ra1", "rectangle"], ["bis+dpp", "rhombus"], ["bis+deq", "rectangle"]];
  /* known, wanted, the clue that settles it, one that says nothing new, one that is true of some other shape too; why each of them */
  const SE = [
    { a:"par2", z:"rhombus", ok:"adj1", old:"eqo", no:"deq", to:"rectangle" }, { a:"par2", z:"rhombus", ok:"dpp", old:"ang", no:"ra1", to:"rectangle" }, { a:"par2", z:"rectangle", ok:"ra1", old:"ang", no:"dpp", to:"rhombus" }, { a:"par2", z:"rectangle", ok:"deq", old:"bis", no:"adj1", to:"rhombus" },
    { a:"ra4", z:"square", ok:"adj1", old:"deq", no:"eqo", to:"" }, { a:"ra4", z:"square", ok:"dpp", old:"bis", no:"ang", to:"" }, { a:"all", z:"square", ok:"ra1", old:"dpp", no:"ang", to:"" }, { a:"all", z:"square", ok:"deq", old:"bis", no:"par2", to:"" },
    { a:"adj2", z:"rhombus", ok:"par1", old:"dpp", no:"ra1", to:"kite" }, { a:"adj2", z:"rhombus", ok:"bis", old:"adj1", no:"deq", to:"kite" }, { a:"par1", z:"parallelogram", ok:"eq02", old:"", no:"eq13", to:"trapezium" }
  ];
  Object.assign(CL, {
    eq02:{ t:"The two parallel sides are equal.", s:"equal parallel sides", T:[1, 1, 1, 1, 2, 0, 2], m:{ t:[1, 0, 1, 0] }, c:[["eq", [0, 1], [3, 2]]] },
    eq13:{ t:"The other two sides are equal.", s:"the other two sides equal", T:[1, 1, 1, 1, 2, 2, 2], m:{ t:[0, 1, 0, 1] }, c:[["eq", [1, 2], [0, 3]]] }
  });
  function mkClue(l){
    if(l === "sweet") return { kind:"name", c:rnd(0, 8), n:Math.random() < .5 ? "ABCD" : pick(QL), s:rnd(0, 2), d:0 };
    if(l === "mild") return Math.random() < .5 ? { kind:"clues", c:rnd(0, CQ.length - 1) } : { kind:"name", c:rnd(0, MKN.length - 1), n:pick(QL), s:rnd(0, 2), d:turned(), k:1 };
    if(l === "med") return { kind:"still", c:rnd(0, ST2.length - 1) };
    return { kind:"settle", c:rnd(0, SE.length - 1) };
  }

  /* ---------------- tab 4: more than one name ---------------- */
  const IA = [["square", "rectangle"], ["square", "rhombus"], ["rectangle", "parallelogram"], ["rhombus", "parallelogram"], ["rhombus", "kite"], ["parallelogram", "trapezium"], ["square", "kite"], ["square", "parallelogram"], ["rectangle", "square"], ["rhombus", "square"], ["parallelogram", "rectangle"], ["kite", "rhombus"], ["trapezium", "parallelogram"], ["parallelogram", "rhombus"]];
  const IA1 = [0, 1, 2, 3, 7, 8, 10];
  /* always, sometimes, never: r the right answer, f a fact (y one where it is true, x one where it isn’t) */
  const AS = [
    { t:"A rhombus is a square.", r:"s", z:"rhombus", w:"square" }, { t:"A square is a rhombus.", r:"a", z:"square", w:"rhombus" }, { t:"A rectangle is a parallelogram.", r:"a", z:"rectangle", w:"parallelogram" }, { t:"A trapezium is a parallelogram.", r:"s", z:"trapezium", w:"parallelogram" }, { t:"A kite is a rhombus.", r:"s", z:"kite", w:"rhombus" }, { t:"A rectangle is a rhombus.", r:"s", z:"rectangle", w:"rhombus" }, { t:"A kite is a trapezium.", r:"s", z:"kite", w:"trapezium" },
    { t:"A parallelogram has equal diagonals.", r:"s", z:"parallelogram", f:"deq" }, { t:"A kite has diagonals that cross at 90°.", r:"a", z:"kite", f:"dpp" }, { t:"A trapezium has equal diagonals.", r:"s", z:"trapezium", f:"deq" },
    { t:"A parallelogram has exactly one right angle.", r:"n", z:"parallelogram", f:"ra1" }, { t:"A rectangle has one diagonal longer than the other.", r:"n", z:"rectangle", f:"deq" }, { t:"A rhombus has two different side lengths.", r:"n", z:"rhombus", f:"all" }, { t:"A trapezium has exactly three right angles.", r:"n", z:"trapezium", f:"ra3" }
  ];
  const BO = [{ a:"rectangle", b:"rhombus", z:"square" }, { a:"kite", b:"parallelogram", z:"rhombus" }, { a:"kite", b:"rectangle", z:"square" }, { a:"kite", b:"trapezium", z:"rhombus" }];
  const EV = ["square", "rhombus", "rectangle", "square", "parallelogram"];
  function mkNames(l){
    if(l === "sweet") return { kind:"isa", c:pick(IA1) };
    if(l === "mild") return { kind:"isa", c:rnd(0, IA.length - 1), d:1 };
    if(l === "med") return { kind:"asn", c:rnd(0, AS.length - 1) };
    return Math.random() < .5 ? { kind:"both", c:rnd(0, BO.length - 1) } : { kind:"every", c:rnd(0, EV.length - 1), d:turned(), n:pick(QL) };
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"round", n:"ABCD", s:0, d:0 }, mild:{ kind:"push", n:"ABCD", s:0 }, med:{ kind:"names", n:"PQRS", s:1, v:2, d:25 }, spicy:{ kind:"dots", i:1, s:0 } },
    2:{ sweet:{ kind:"fact", z:"rectangle", f:"deq", s:0 }, mild:{ kind:"test", z:"parallelogram", s:0 }, med:{ kind:"row", f:"deq" }, spicy:{ kind:"sticks", c:"re", s:0 } },
    3:{ sweet:{ kind:"name", c:0, n:"ABCD", s:0, d:0 }, mild:{ kind:"clues", c:0 }, med:{ kind:"still", c:0 }, spicy:{ kind:"settle", c:0 } },
    4:{ sweet:{ kind:"isa", c:2 }, mild:{ kind:"isa", c:0, d:1 }, med:{ kind:"asn", c:0 }, spicy:{ kind:"both", c:0 } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mkRound, mkTest, mkClue, mkNames][t - 1](l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(q.kind !== lastK) break; } lastK = q.kind; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.n, q.s, q.v, q.t, q.d, q.c, q.z, q.f, q.i, q.k, q.P]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-GEO-C-01", "Identifies and applies the properties of triangles and quadrilaterals to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  const PUSH = [{ P:[[0, 0], [6.6, -.3], [6.9, 4.7], [.4, 5.3]], C:[2.2, 1.9] }, { P:[[0, 0], [6.8, .9], [6.2, 5.3], [-.5, 5]], C:[2.1, 2.3] }, { P:[[0, 0], [7, -.8], [7.2, 4], [1, 5.6]], C:[2.7, 1.8] }].map(z => { const m = mean4(z.P); return { P:mid0(z.P), C:[z.C[0] - m[0], z.C[1] - m[1]] }; });
  const lev4 = P => turnQ(P, -Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]) / DEG);
  /* two sticks: AM, BM, CM, DM, the angle, and a second set */
  const SK = { sq:[[4, 4, 4, 4, 90], [3, 3, 3, 3, 90]], re:[[4, 4, 4, 4, 120], [5, 5, 5, 5, 130]], rh:[[5, 3, 5, 3, 90], [4, 2, 4, 2, 90]], pa:[[5, 3, 5, 3, 120], [4, 3, 4, 3, 110]], ki:[[6, 3, 2, 3, 90], [6, 4, 3, 4, 90]], tr:[[5, 5, 3, 3, 110], [6, 6, 3, 3, 105]] }, SKN = { sq:"square", re:"rectangle", rh:"rhombus", pa:"parallelogram", ki:"kite", tr:"trapezium" };
  const stkP = v => { const P = QD(...v, 90); return v[4] === 90 && v[0] !== v[1] ? P : lev4(P); };
  const VSH = { parallelogram:[paQ(7, 4.6, 62), paQ(5, 5.6, 78), paQ(8.4, 3.4, 48)], rectangle:[reQ(7.4, 4), reQ(3.4, 6.4), reQ(8.6, 3)], rhombus:[rhQ(5.4, 62), rhQ(5.4, 112), rhQ(4.6, 42)], square:[sqQ(5), sqQ(3.4), sqQ(6)], kite:[kiQ(2.7, 5, 1.9), kiQ(3.6, 4, 1.4), kiQ(1.8, 5.2, 2.6)], trapezium:[trQ(8, 4.2, 4.2, 1.1), trQ(5, 7.4, 4, -1.4), trQ(8.6, 3, 4.4, 4.4)] };
  function derive(q){
    const R = {}, K = q.kind, n = (q.n || "ABCD").split(""); R.n = n; R.T = nw(n.join("")); R.N = i => nw(n[i]); R.S = i => nw([n[0] + n[1], n[1] + n[2], n[3] + n[2], n[0] + n[3]][i]); R.D = i => nw(i ? n[1] + n[3] : n[0] + n[2]); R.A = i => nw("∠" + n[i]);
    if(q.P){ R.P = q.P; R.own = 1; }
    else if(K === "round" || K === "names") R.P = turnQ(CV[q.s], q.d || 0);
    else if(K === "push"){ R.P = PUSH[q.s].P; R.C = PUSH[q.s].C; }
    else if(K === "cvx"){ const b = q.t === "n" ? NCV[q.s] : q.t === "f" ? FLT[q.s % 2] : CV[q.s]; R.P = turnQ(rotA(b, (6 - q.v) % 4), q.d || 0); }
    else if(K === "dots") R.P = DOTS[q.i][q.s];
    else if(K === "fact" || K === "test") R.P = SH[q.z][q.s];
    else if(K === "sticks") R.P = stkP(SK[q.c][q.s]);
    if(K === "cvx"){ R.sh = shapeQ(R.P); R.an = angW4(R.P); R.v = q.own ? R.sh.k === "n" ? R.sh.v : R.an.indexOf(Math.max(...R.an)) : q.v; R.cv = R.sh.k === "c"; }
    if(K === "name"){ const [c, z] = q.own ? [q.c, q.z] : MKN[q.c]; R.c = c.split("+"); R.z = z; R.P = turnQ(q.k ? LOOK[z] : SH2[z][q.s], q.d || 0); R.st = stateK(R.c); }
    if(K === "clues"){ R.c = CQ[q.c]; R.st = [0, 1, 2].map(i => stateK(R.c.slice(0, i + 1))); }
    if(K === "still"){ R.c = q.own ? q.c : ST2[q.c]; R.st = stateK(R.c); R.z = sureK(R.c); }
    if(K === "settle"){ R.e = SE[q.c]; R.b = sureK([R.e.a]); }
    if(K === "isa"){ [R.x, R.y] = q.own ? [q.x, q.y] : IA[q.c]; R.yes = UPN[R.x].includes(R.y); }
    if(K === "asn") R.a = AS[q.c]; if(K === "both") R.b = BO[q.c]; if(K === "every"){ R.z = q.own ? q.z : EV[q.c]; R.P = turnQ(SH2[R.z][0], q.d || 0); }
    return R;
  }
  /* whole degrees that add to 360, with 90 and equal ones kept exact */
  function angW4(P){ const a = angsQ(P), f = fxQ(P), r = a.map(Math.round); f.ra.forEach((x, i) => { if(x) r[i] = 90; else if(r[i] === 90) r[i] = a[i] > 90 ? 91 : 89; }); if(f.both){ r[2] = r[0]; r[1] = r[3] = 180 - r[0]; return r; } if(f.par[0]){ r[3] = 180 - r[0]; r[2] = 180 - r[1]; return r; } if(f.par[1]){ r[1] = 180 - r[0]; r[3] = 180 - r[2]; return r; }
    let e = 360 - r.reduce((x, y) => x + y, 0); const g = Math.sign(e), pr = f.opA[1] ? [1, 3] : f.opA[0] ? [0, 2] : [], c = [0, 1, 2, 3].filter(i => !f.ra[i] && !pr.includes(i)); for(; e && c.length; e -= g){ const L = c.filter(i => r[i] + g !== 90); if(!L.length) break; const m = L.sort((x, y) => g * (a[y] - r[y]) - g * (a[x] - r[x]))[0]; r[m] += g; } return r; }
  const SH2 = { parallelogram:[paQ(6.8, 4.4, 64), paQ(5, 5.8, 112), paQ(7.6, 4, 55)], rectangle:[reQ(7, 4.2), reQ(4, 6), reQ(7.6, 4.8)], rhombus:[rhQ(5.2, 64), rhQ(5.2, 114), rhQ(5, 52)], square:[sqQ(5), sqQ(4.6), sqQ(5.4)], kite:[kiQ(2.7, 4.8, 1.9), kiQ(3, 5.2, 1.5), kiQ(2.5, 4.6, 2.3)], trapezium:[trQ(7.8, 4.2, 4.2, 1.1), trQ(7.4, 4.6, 4.4, .6), trQ(8, 3.6, 4, 3.4)], quadrilateral:[QD(3, 3.4, 4.6, 2.2, 100, 40), QD(3, 3.4, 4.6, 2.2, 100, 40), QD(3, 3.4, 4.6, 2.2, 100, 40)] };
  /* drawn to look like something more special than its marks say */
  const LOOK = { parallelogram:reQ(6.6, 4.2), rectangle:sqQ(5), rhombus:sqQ(5), square:sqQ(5), kite:rhQ(5.2, 64), trapezium:reQ(6.8, 4.2), quadrilateral:sqQ(5) }, LOOKN = { parallelogram:"rectangle", rectangle:"square", rhombus:"square", kite:"rhombus", trapezium:"rectangle" };

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["name", "bow", "opp", "opa", "diag", "ang", "crn", "flat", "back", "move", "H", "Hf", "Hb", "X1", "X1f", "X2", "X2f", "V", "Vf", "SL", "SLf", "own", "gen", "when", "some", "add", "chg", "know", "k0", "k1", "k2", "could", "wrong", "need", "rev", "whyn", "turnA"];
  const STEPS = { round:stepsRound, push:stepsPush, cvx:stepsCvx, names:stepsNames, dots:stepsDots, fact:stepsFact, test:stepsTest, marks:stepsMarks, row:stepsRow, sticks:stepsSticks, name:stepsName, clues:stepsClues, still:stepsStill, settle:stepsSettle, isa:stepsIsa, asn:stepsAsn, both:stepsBoth, every:stepsEvery };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^(No|Never|None)\b/.test(plainT(z[1])) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); add(id, t, tip, o); }, q, R, set); }
  const EQs = (a, b) => nw(`${plainT(a)} = ${plainT(b)}`), PRs = (a, b) => nw(`${plainT(a)} ∥ ${plainT(b)}`), DGR = d => nw(`${d}°`), CM = v => nw(`${vs(v, 1)}\u00a0cm`);
  const aN9 = w => (/^[aeio]/.test(w) ? "an " : "a ") + w, liveS = () => liveD({ side:liveCard }), vw = L => { const f = t => t && t.charAt(0).toLowerCase() + t.slice(1); return { a:f(L[0]), b:f(L[1]), c:f(L[2]) }; }, plur = z => z === "rhombus" ? "rhombuses" : z + "s";
  /* a line of the record: a long one is a sentence that can wrap */
  const LN = (h, o) => typeof h === "string" && !/^<(div|table)/.test(h) && (plainT(h).length > 34 || !(o && o.ans) && !/[=∥⊥∠]/.test(h)) ? SENT(h, o) : LINE(h, o);
  /* choices that always come in the same order */
  const ordA = (a, L) => Object.assign(a, { keep:1, opts:a.opts.slice().sort((x, y) => L.indexOf(x[1]) - L.indexOf(y[1])) });
  const holdA = (q, L) => askD(q, L.map(t => [t, ""]), { hold:true });

  /* ---------------- tab 1 ---------------- */
  const mix4 = (n, o) => nw(o.map(i => n[i]).join(""));
  function stepsRound(add, q, R, set){
    const { n, N, S:Z, D, A, T } = R, sh = shapeQ(R.P).k;
    add("name", "Name it", "Put your pen on a corner, and go round the edge.", { ask:askD("Which one is a name for this quadrilateral?", [[T, Yes("go round the edge, one corner at a time.")], [mix4(n, [0, 2, 1, 3]), `From ${N(0)} to ${N(2)} you would go straight across the middle.`], [mix4(n, [0, 1, 3, 2]), `From ${N(1)} to ${N(3)} you would go straight across the middle.`]], { ms:2600 }), w:[LN(`${T}: go round the edge`, { gate:"name" })] });
    if(set.what) add("bow", "The wrong order", "Follow the letters with your finger.", { ask:askD(sh === "c" ? `Join ${mix4(n, [0, 2, 1, 3])} in that order. What do you draw?` : `Join ${mix4(n, [0, 2, 1, 3])} in that order. Is it the same shape?`, sh === "c" ? [["Two sides that cross over", Yes("like a bow tie. So the order of the letters matters.")], ["The same shape", `The first line goes from ${N(0)} straight to ${N(2)}. That isn’t a side.`], ["A triangle", "All four corners are used."]] : [["No: it is a different one", Yes("the same four corners, joined in another order.")], ["Yes: it has the same corners", `The first line goes from ${N(0)} straight to ${N(2)}. That isn’t a side of ${T}.`]], { ms:2600 }), w:[LN("The order of the letters matters", { gate:"bow" })] });
    add("opp", "Opposite sides", "Opposite sides don’t touch each other.", { ask:askD(`Which side is opposite ${Z(0)}?`, [[Z(2), Yes(`it doesn’t touch ${Z(0)}.`)], [Z(1), `${Z(1)} touches ${Z(0)} at ${N(1)}. It is next to it: adjacent.`], [Z(3), `${Z(3)} touches ${Z(0)} at ${N(0)}. It is next to it: adjacent.`]], { board:true, ms:900 }), w:[LN(`${Z(0)} is opposite ${Z(2)}`, { gate:"opp" })] });
    if(set.what) add("opa", "Opposite angles", "Opposite angles are across from each other.", { ask:askD(`Which angle is opposite ${A(1)}?`, [[A(3), Yes(`straight across from ${N(1)}.`)], [A(0), `${N(0)} and ${N(1)} are joined by a side. They are next to each other.`], [A(2), `${N(1)} and ${N(2)} are joined by a side. They are next to each other.`]], { ms:900 }), w:[LN(`${A(1)} is opposite ${A(3)}`, { gate:"opa" })] });
    add("diag", "Diagonals", "A diagonal joins two opposite corners.", { ask:askD("Which one is a diagonal?", [[D(0), Yes(`it joins two opposite corners. ${D(1)} is the other one.`)], [Z(0), `${Z(0)} is a side. ${N(0)} and ${N(1)} are next to each other.`], [Z(3), `${Z(3)} is a side. ${N(0)} and ${N(3)} are next to each other.`]], { ms:1400 }), w:[LN(`Diagonals: ${D(0)} and ${D(1)}`, { gate:"diag", ans:true })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  function stepsPush(add, q, R, set){
    const { n, N, S:Z, D, A, T } = R, W = ["Outside the shape", "Still inside the shape", "Half in and half out"];
    add("call", "What will happen?", `${plainT(N(1))} and ${plainT(N(3))} stay where they are.`, { ask:holdA(`Push ${N(2)} in towards ${N(0)}, past the diagonal ${D(1)}. Where is ${D(1)} then?`, W) });
    add("push", "Push it in", "", { dur:4200, lin:.1, say:`${D(1)} doesn’t move. ${N(2)} goes past it, and ${D(1)} is left outside.`, tipNow:() => `${plainT(D(1))} is outside.${verdict("call", vw(W), "a")}`, w:[LN(`${D(1)} is outside ${T}`, { end:true })] });
    add("ang", `The angle at ${plainT(N(2))}`, "Measure the angle inside the shape.", { ask:askD(`What can we say about ${A(2)}, inside the shape?`, [["It is more than 180°", Yes("it goes more than halfway round. That is called a reflex angle.")], ["It is less than 90°", "That is the gap outside the shape. The inside goes the long way round."], ["It is exactly 180°", `That was the moment when ${N(2)} was on ${D(1)}.`]], { ms:1300 }), w:[LN(`${A(2)} is more than 180°`, { gate:"ang" })] });
    const t = (P, d) => thumbQ(turnQ(P, d), { alt:"A quadrilateral" });
    add("word", "Two kinds", "", { ask:Object.assign({ q:"With a corner that points in, it is <b>non‑convex</b>. With none, it is <b>convex</b>. Which of these is non‑convex?", ms:400, sml:1 }, optsL([["", Yes("one corner points in. That angle is more than 180°."), t(NCV[2], 115)], ["", "Every corner points out. It only leans.", t(CV[2], 40)], ["", "It is nearly flat at one corner, but that corner still points out.", t(FLT[0], 200)]])), tipNow:() => "Convex: every corner points out.", w:[LN(`${T}: non‑convex`, { gate:"word", ans:true })] });
    if(set.what) add("tell", "A quick test", "No measuring needed.", { ask:askD("How can you tell which kind it is, without measuring an angle?", [["Draw both diagonals, and see if one goes outside", Yes("in a convex shape, both of them stay inside.")], ["Find the longest side", "A long side can belong to either kind."], ["Count the sides", "Both kinds have four."]]), w:[LN("Convex: both diagonals inside", { gate:"tell" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  function stepsCvx(add, q, R, set){
    const { n, N, D, A, T, v, an, cv } = R, W = cv ? ["Convex", "Non‑convex"] : ["Non‑convex", "Convex"], o = (v + 1) % 2, out = D(o), close = an[v] > 150;
    add("look", "Which kind?", "Does any corner point in?", { ask:holdA(`Is ${T} convex or non‑convex?`, W) });
    add("dia", "Draw both diagonals", "", { dur:2400, say:cv ? "Both diagonals are inside, so every corner points out." : `${out} is outside. ${N(v)} points in.`, tipNow:() => `It is ${W[0].toLowerCase()}.${verdict("look", vw(W.map(x => x.toLowerCase())), "a")}`, w:[LN(cv ? "Both diagonals are inside" : `${out} is outside`), LN(`${T}: ${W[0].toLowerCase()}`, { ans:true })] });
    if(!cv) add("crn", "Which corner?", "Look at the angles inside.", { ask:askD("Which angle is more than 180°?", [[A(v), Yes(`it is ${DGR(an[v])}, a reflex angle.`)], [A((v + 2) % 4), `${A((v + 2) % 4)} is only ${DGR(an[(v + 2) % 4])}.`], [A((v + 1) % 4), `${A((v + 1) % 4)} is only ${DGR(an[(v + 1) % 4])}.`]], { ms:1100 }), w:[LN(nw(`∠${n[v]} = ${an[v]}°`), { gate:"crn" })] });
    else add("flat", "Push it flat", `The largest angle is ${plainT(A(v))}.`, { ask:askD(`${nw(`∠${n[v]} = ${an[v]}°`)}. Push ${N(v)} in until it is 180°. What does the shape look like?`, [["A triangle", Yes(`${N(v)} is on a straight line, so it doesn’t look like a corner any more.`)], ["Non‑convex", `Not yet. ${N(v)} has to go past 180° to point in.`], ["The same as before", `Look at the two sides that meet at ${N(v)}.`]], { ms:2400 }), w:[LN(close ? "Close to 180°, but still convex" : "At 180° it looks like a triangle", { gate:"flat" })] });
    if(set.what) add("two", "Two of them?", "Try it in your head, then in Explore.", { ask:askD("Could <b>two</b> corners point in at the same time?", [["No, only one", Yes("a corner that points in is inside the triangle made by the other three. Two of them can’t both be.")], ["Yes, if they are opposite corners", "Push the second one in, and the sides cross over first."], ["Yes, if they are next to each other", "Push the second one in, and the sides cross over first."]]), w:[LN("Only one corner can point in", { gate:"two" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  function stepsNames(add, q, R, set){
    const { n, N, S:Z, D, A, T } = R, m = pick2(q, QL.concat(["ABCD"]).filter(x => x !== q.n)), L = m.split(""), P = CV[(q.s + 2) % 5], pic = o => thumbQ(turnQ(P, 160), { n:o.map(i => L[i]), alt:`A quadrilateral with letters ${o.map(i => L[i]).join(", ")} round it` });
    add("back", "Another name", "Start anywhere, and go round the edge.", { ask:askD(`This is ${T}. Which one is another name for it?`, [[mix4(n, [0, 1, 2, 3].map(i => (i + q.v) % 4)), Yes("a different start, and still one corner at a time.")], [mix4(n, [0, 2, 1, 3]), `From ${N(0)} to ${N(2)} you would go straight across.`], [mix4(n, [0, 1, 3, 2]), `From ${N(1)} to ${N(3)} you would go straight across.`]], { ms:2600 }), w:[LN(`${T} or ${mix4(n, [0, 1, 2, 3].map(i => (i + q.v) % 4))}`, { gate:"back" })] });
    add("rev4", "The other way round", "", { ask:askD(`What about ${mix4(n, [0, 3, 2, 1])}?`, [["That works too: it goes round the other way", Yes("still one corner at a time.")], ["No: the letters have to go forwards in the alphabet", "Only the order round the edge matters."], ["No: that is a different shape", "It goes along the same four sides."]]), tipNow:() => "Clockwise or anticlockwise.", w:[LN(`${mix4(n, [0, 3, 2, 1])} works too`, { gate:"rev4" })] });
    if(set.what) add("many", "How many names?", `Start at ${plainT(N(0))}. How many ways can you go?`, { ask:askD(`How many names for this quadrilateral start with ${N(0)}?`, [["2", Yes(`${T} and ${mix4(n, [0, 3, 2, 1])}: one each way round.`)], ["1", "You can go round either way."], ["3", `One of those would start ${mix4(n, [0, 2])}, straight across the middle.`]]), w:[LN("4 starts × 2 ways: 8 names", { gate:"many" })] });
    add("pic", "From the name to the picture", "Follow the letters round.", { ask:Object.assign({ q:`Which picture shows quadrilateral ${nw(m)}?`, ms:400, sml:1 }, optsL([["", Yes("go round the edge, and the letters come in order."), pic([3, 2, 1, 0])], ["", `Here you would go from ${nw(L[0])} to ${nw(L[1])} straight across.`, pic([0, 2, 1, 3])], ["", `Here you would go from ${nw(L[1])} to ${nw(L[2])} straight across.`, pic([0, 1, 3, 2])]])), w:[LN(`${nw(m)}: the letters go round`, { gate:"pic", ans:true })] });
    add("sign", "Say it with a sign", "There are two small signs to know.", { ask:askD(`${Z(0)} is <b>parallel</b> to ${Z(2)}. How do we write that?`, [[PRs(Z(0), Z(2)), Yes("the sign is two parallel lines.")], [nw(`${plainT(Z(0))} ⊥ ${plainT(Z(2))}`), "That sign says that they meet at 90°."], [EQs(Z(0), Z(2)), "That says that they are the same length."]]), w:[LN("∥ parallel, ⊥ at right angles", { gate:"sign" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }
  /* the same one each time for one question */
  const pick2 = (q, L) => { let h = 5; for(const ch of qSig(q)) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return L[h % L.length]; };
  function stepsDots(add, q, R, set){
    const i = q.i, W = i ? ["3", "1", "6"] : ["1", "3", "2"], O3 = ["ABCD", "ACBD", "ABDC"].map(nw);
    add("n", "How many?", "The sides can’t cross each other.", { ask:holdA("Join these four dots to make a quadrilateral. How many <b>different</b> ones can you make?", W) });
    add("go", "Three ways to go round", "", { dur:5200, lin:.08, say:i ? "There are three ways to go round four dots. All three work." : `There are three ways to go round four dots. In two of them, two sides cross.`, tipNow:() => `${i ? "3 quadrilaterals" : "Only 1 quadrilateral"}.${verdict("n", vw(W), "a")}`, w:[LN(`${O3[0]}, ${O3[1]}, ${O3[2]}`), LN(i ? "All three work: 3" : "Only one works: 1", { ans:true, end:true })] });
    add("why", "Say why", i ? "Look at what is the same in all three." : "Look at which lines cross.", { ask:i ? askD("What do all three have in common?", [[`They are all non‑convex, with ${nw("D")} pointing in`, Yes(`${nw("D")} is inside the triangle made by the other three.`)], ["They are all the same shape, turned round", "Compare the lengths of their sides."], ["They all have two equal sides", "Nothing here is marked as equal."]]) : askD("Why do two of the ways cross over?", [["They use both diagonals as sides", Yes("the diagonals of a convex shape cross inside it.")], ["The dots are too far apart", "Move them closer, and the same two still cross."], ["They go round the wrong way", "Clockwise or anticlockwise makes no difference."]]), w:[LN(i ? `${nw("D")} is inside triangle ${nw("ABC")}` : `${nw("AC")} and ${nw("BD")} cross`, { gate:"why" })] });
    add("move", "Change the answer", "Move only D.", { ask:askD(`Where would you put ${nw("D")}, so that the answer is <b>${i ? "1" : "3"}</b>?`, i ? [[`Outside triangle ${nw("ABC")}, so that no dot is inside`, Yes("then the shape is convex, and only one way works.")], [`Somewhere else inside triangle ${nw("ABC")}`, "Then all three ways still work."], [`On the side ${nw("AB")}`, "Then three dots are in one straight line."]] : [[`Inside triangle ${nw("ABC")}`, Yes("then all three ways work, and each one is non‑convex.")], ["Further away", "It is still convex, so only one way works."], [`On the line ${nw("AB")}`, "Then three dots are in one straight line."]], { ms:2400 }), w:[LN(i ? "No dot inside: 1. One inside: 3" : "One dot inside: 3. None inside: 1", { gate:"move" })] });
    add("live", "Explore", "Pull any corner.", liveS());
  }

  /* ---------------- tab 2: fold, turn, measure ---------------- */
  const D1 = nw("AC"), D2 = nw("BD"), A_ = i => nw("∠" + "ABCD"[i]), S_ = i => nw(["AB", "BC", "DC", "AD"][i]);
  /* a fact, tested on one kind of shape. T the test, s what it shows. x: it isn’t always true; w when it is, and why that is */
  const FT = {
    "rectangle deq":{ T:"V", s:`Fold it down the middle. ${D1} lands on ${D2}, so they are equal.` }, "square deq":{ T:"V", s:`Fold it down the middle. ${D1} lands on ${D2}, so they are equal.` },
    "square dpp":{ T:"X1", s:`Fold it along ${D1}. The two angles at the crossing match, and together they make a straight line: 90° each.` }, "rhombus dpp":{ T:"X1", s:`Fold it along ${D1}. The two angles at the crossing match, and together they make a straight line: 90° each.` }, "kite dpp":{ T:"X1", s:`Fold it along ${D1}. The two angles at the crossing match, and together they make a straight line: 90° each.` },
    "rectangle eqo":{ T:"H", s:`Turn it halfway round. ${nw("AB")} lands on ${nw("CD")}, and ${nw("BC")} lands on ${nw("DA")}.` }, "parallelogram eqo":{ T:"H", s:`Turn it halfway round. ${nw("AB")} lands on ${nw("CD")}, and ${nw("BC")} lands on ${nw("DA")}.` },
    "parallelogram ang":{ T:"H", s:`Turn it halfway round. ${A_(0)} lands on ${A_(2)}, and ${A_(1)} lands on ${A_(3)}.` }, "rhombus ang":{ T:"H", s:`Turn it halfway round. ${A_(0)} lands on ${A_(2)}, and ${A_(1)} lands on ${A_(3)}.` },
    "parallelogram bis":{ T:"H", s:`Turn it halfway round. ${nw("A")} and ${nw("C")} swap places, and the crossing stays still. So it is halfway along.` },
    "rectangle dpp":{ x:1, w:["When it is a square", "make its sides equal, and they cross at 90°."], n:["When it is bigger", "It grows, but its angles stay the same."], z:"square" },
    "rectangle all":{ x:1, w:["When it is a square", "a square has four right angles and four equal sides."], n:["When it is turned round", "Turning it doesn’t change its sides."], z:"square" },
    "rhombus deq":{ x:1, w:["When it is a square", "make one angle 90°, and the diagonals are equal."], n:["When it is bigger", "It grows, but one diagonal is still longer than the other."], z:"square" },
    "rhombus ra":{ x:1, w:["When it is a square", "a square has four equal sides, and four right angles."], n:["When it stands on one corner", "Turning it doesn’t change its angles."], z:"square" },
    "parallelogram deq":{ x:1, w:["When it is a rectangle", "make one angle 90°, and the diagonals are equal."], n:["When it is bigger", "It grows, but one diagonal is still longer than the other."], z:"rectangle" },
    "parallelogram ra":{ x:1, w:["When it is a rectangle", "make one angle 90°, and the other three follow."], n:["When it is longer", "Its sides change, but its angles don’t have to."], z:"rectangle" },
    "kite bis":{ x:1, w:["When it is a rhombus", "make all four sides equal, and both are cut in half."], n:["When it is wider", "The crossing still isn’t halfway along AC."], z:"rhombus" },
    "kite eqo":{ x:1, w:["When it is a rhombus", "then all four sides are equal."], n:["When it is turned round", "Turning it doesn’t change its sides."], z:"rhombus" },
    "trapezium eqo":{ x:1, w:["When it is a parallelogram", "then both pairs of sides are parallel and equal."], n:["When it leans more", "Leaning doesn’t make the parallel sides equal."], z:"parallelogram" },
    "trapezium par":{ x:1, w:["When it is a parallelogram", "then it has two pairs of parallel sides, not just one."], n:["When it is wider", "The other two sides still lean different ways."], z:"parallelogram" }
  };
  /* the marks that say a fact, and two that don’t */
  const FMK = {
    par:{ ar:[1, 2, 1, 2] }, eqo:{ t:[1, 2, 1, 2] }, all:{ t:[1, 1, 1, 1] }, ang:{ a:[1, 2, 1, 2] }, ra:{ box:[0, 1, 2, 3] }, bis:{ dg:[1, 1], dt:[1, 2, 1, 2] }, deq:{ dg:[1, 1], dt:null, dq:1 }, dpp:{ dg:[1, 1], db:1 }, dan:{ dg:[1, 1], dh:[1, 2, 1, 2] }
  };
  /* what a shape measures, for a fact that isn’t true of it */
  const DIAL = P => { const f = fxQ(P); return f.dia; }, angD = P => { const f = dOf(P).f; return Math.round(Math.min(f, 180 - f)); };
  function notS(q, R){
    const P = R.P, f = fxQ(P), a = angW4(P), h = f.half;
    if(q.f === "deq") return `Measure this one: ${nw(`AC = ${vs(f.dia[0], 1)} cm`)}, and ${nw(`BD = ${vs(f.dia[1], 1)} cm`)}.`;
    if(q.f === "dpp") return `Measure this one: they cross at ${DGR(angD(P))}, not at 90°.`;
    if(q.f === "ra") return `Measure this one: ${nw(`∠A = ${a[0]}°`)}, and ${nw(`∠B = ${a[1]}°`)}.`;
    if(q.f === "bis") return `${nw("BD")} is cut in half, but ${nw("AC")} isn’t: ${CM(Math.max(h[0], h[2]))} and ${CM(Math.min(h[0], h[2]))}.`;
    if(q.f === "par") return `${nw("AB")} and ${nw("DC")} are parallel. ${nw("AD")} and ${nw("BC")} aren’t.`;
    return `Measure this one: ${q.f === "all" ? `${nw(`AB = ${vs(f.len[0], 1)} cm`)}, and ${nw(`BC = ${vs(f.len[1], 1)} cm`)}` : `${nw(`AB = ${vs(f.len[0], 1)} cm`)}, and ${nw(`DC = ${vs(f.len[2], 1)} cm`)}`}.`;
  }
  const FQQ = { par:"are both pairs of opposite sides parallel", eqo:"are the opposite sides equal", all:"are all four sides equal", ang:"are the opposite angles equal", ra:"are all four angles 90°", bis:"do the diagonals bisect each other (cut each other in half)", deq:"are the diagonals equal", dpp:"do the diagonals cross at 90°", dan:"do the diagonals bisect the corner angles" };
  const mk3 = (P, L) => optsL(L.map(([o, why]) => ["", why, thumbQ(P, Object.assign({ n:"ABCD" }, o))]));
  const MKQ = {
    deq:P => mk3(P, [[{ dg:[1, 1], dt:[1, 1, 1, 1] }, Yes("the four halves have the same mark, so the diagonals are equal, and cut in half.")], [{ t:[1, 1, 1, 1] }, "Those marks are on the sides."], [{ dg:[1, 1], db:1 }, "The small square says 90°. It says nothing about length."]]),
    dpp:P => mk3(P, [[{ dg:[1, 1], db:1 }, Yes("a small square, where they cross.")], [{ box:[0, 1, 2, 3] }, "Those squares are in the corners of the shape."], [{ dg:[1, 1], dt:[1, 1, 1, 1] }, "Those marks are about lengths."]]),
    eqo:P => mk3(P, [[{ t:[1, 2, 1, 2] }, Yes("one stroke on one pair, and two strokes on the other.")], [{ t:[1, 1, 1, 1] }, "The same mark on all four says that all four are equal."], [{ ar:[1, 2, 1, 2] }, "Arrows say parallel."]]),
    ang:P => mk3(P, [[{ a:[1, 2, 1, 2] }, Yes("one arc on one pair, and two arcs on the other.")], [{ a:[1, 1, 2, 2] }, "Those pairs are next to each other, not opposite."], [{ a:[1, 1, 1, 1] }, "The same mark on all four says that all four are equal."]]),
    bis:P => mk3(P, [[{ dg:[1, 1], dt:[1, 2, 1, 2] }, Yes("the two halves of AC match, and so do the two halves of BD.")], [{ dg:[1, 1], dt:[1, 1, 1, 1] }, "The same mark on all four says that the diagonals are equal as well."], [{ dg:[1, 1], db:1 }, "The small square says 90°. It says nothing about length."]])
  };
  function stepsFact(add, q, R, set){
    const F = FT[`${q.z} ${q.f}`], z = q.z, W = ["Yes, in every one", "No, only in some"], ok = F.x ? [W[1], W[0]] : W;
    add("call", "What do you think?", "Decide first. Then we test it.", { ask:holdA(`In a ${z}, ${FQQ[q.f]}?`, ok) });
    if(!F.x){
      add("tst", { H:"Turn it halfway round", V:"Fold it in half", X1:"Fold it along AC" }[F.T], "", { dur:F.T === "H" ? 3200 : 3600, say:F.s, tipNow:() => `It fits.${verdict("call", vw(ok.map(x => x.toLowerCase())), "a")}`, w:[LN(`${FQ[q.f].t}: yes`, { ans:true })] });
      if(MKQ[q.f]) add("mark", "Mark it", "A mark is how a picture says a fact.", { ask:Object.assign({ q:"Which picture says that?", ms:900, sml:1 }, MKQ[q.f](R.P)) });
      add("gen", "This one, or every one?", "Change the shape, and test it again.", { ask:askD(`Would the same test work on <b>every</b> ${z}?`, [[F.T === "V" ? "Yes: long or short, it still folds in half" : F.T === "H" ? "Yes: long, short or leaning, it still fits" : "Yes: tall or flat, the two halves still match", Yes("the test uses only what every one of them has.")], ["No: we tested only one", "Change it to another one, and test again. It still fits."], ["Only if it is the same size", "Its size doesn’t matter. Try a bigger one."]], { ms:4200 }), w:[LN(`True of every ${z}`, { gate:"gen" })] });
    } else {
      add("tst", "Look at this one", "", { dur:1500, say:notS(q, R), tipNow:() => `One that doesn’t fit is enough.${verdict("call", vw(ok.map(x => x.toLowerCase())), "a")}`, w:[LN(`${FQ[q.f].t}: not always`, { ans:true })] });
      add("when", "When is it true?", "Pull it until it works.", { ask:askD(`When <b>is</b> that true of a ${z}?`, [[F.w[0], Yes(F.w[1])], F.n, ["Never", `Pull it, and keep it a ${z}. You can make it true.`]], { ms:3000 }), w:[LN(`True when it is a ${F.z}`, { gate:"when" })] });
    }
    add("live", "Explore", `Pull any corner. It stays a ${z}.`, liveS());
  }

  /* which facts to guess about, half of them true, and the tests to run on each shape */
  const GF = { parallelogram:["eqo", "ang", "bis", "deq", "dpp", "all"], rectangle:["eqo", "deq", "bis", "dpp", "all", "dan"], rhombus:["dpp", "dan", "ang", "deq", "ra", "bis"], square:["par", "deq", "dpp", "ang", "bis", "dan"], kite:["dpp", "deq", "bis", "eqo", "ang", "par"], trapezium:["par", "eqo", "deq", "bis", "ang", "dpp"] };
  const TS = { parallelogram:["H", "X1"], rectangle:["H", "X1", "V"], rhombus:["X1", "H"], square:["X1", "V"], kite:["X1", "X2"], trapezium:["SL", "H"] };
  const FIT = { H:["parallelogram", "rectangle", "rhombus", "square"], X1:["rhombus", "square", "kite"], X2:["rhombus", "square"], V:["rectangle", "square"] };
  const lowF = t => t.charAt(0).toLowerCase() + t.slice(1);
  const measT = "Folding and turning are ways to measure. It fits, or it doesn’t.";
  function stepsTest(add, q, R, set){
    const z = q.z, cap2 = { H:["Turn it halfway round", "Turn the tracing paper through 180°."], X1:["Fold it along AC", "Fold it along one diagonal."], X2:["Fold it along BD", "Now the other diagonal."], V:["Fold it down the middle", "Put side AD onto side BC."], SL:["Slide one side", "Slide AB, without turning it."] };
    add("guess", "What do you think?", `Tick what else is always true of ${aN9(z)}.`, { dur:900, side:guessCard, sideKey:"guess", hands:true, w:[SENT(() => { const n = needLive("guess").G.length; return `${cap(aN9(z))}: ${lowF(NEED[z])}.${n ? ` We ticked ${n} more.` : " What else?"}`; })] });
    TS[z].forEach((t, i) => {
      if(t === "SL"){ add("SL", cap2.SL[0], cap2.SL[1], { ask:askD(`Slide ${S_(0)} up to ${S_(2)}, without turning it. What happens?`, [["It lies along DC, but it is longer", Yes("so they are parallel, but not equal.")], ["It fits exactly on DC", `Look at the ends. ${S_(0)} sticks out.`], ["It crosses DC", "It lies along it. The two sides go the same way."]], { ms:2400 }), w:[LN(`${PRs(S_(0), S_(2))}`, { gate:"SL" })] }); add("SLf", "The other two sides", "Slide AD across to BC.", { ask:askD(`Now slide ${S_(3)} across to ${S_(1)}. Are they parallel too?`, [["No: they lean different ways", Yes("so this one has only one pair of parallel sides.")], ["Yes: they never cross", "Carry both of them on, and they meet."]], { ms:2400 }), w:[LN("Only one pair is parallel", { gate:"SLf" })] }); return; }
      const fit = FIT[t].includes(z), T = cap2[t];
      if(t === "H"){
        add("H", T[0], T[1], { ask:askD("Turn it halfway round (180°). Does it fit on itself?", fit ? [["Yes: every corner lands on a corner", Yes("A swaps with C, and B swaps with D.")], ["No: it would be upside down", "It is upside down, and it still fits."], ["Only after a full turn", "It fits halfway round as well."]] : [["No: it sticks out", Yes("the corners don’t all land on corners.")], ["Yes: every shape does", "Look where the corners land."], ["We can’t tell without measuring", measT]], { ms:3000 }), w:fit ? [] : [LN("Half turn: it doesn’t fit", { gate:"H" })] });
        if(fit) add("Hf", "What does it show?", "See what landed on what.", { ask:askD(`${nw("AB")} landed on ${nw("CD")}, and ${A_(0)} landed on ${A_(2)}. What does that show?`, [["Opposite sides are equal, and opposite angles are equal", Yes("each one landed exactly on the one across from it.")], z === "rhombus" ? ["All four angles are equal", `${A_(0)} landed on ${A_(2)}, not on ${A_(1)}.`] : ["All four sides are equal", `${nw("AB")} landed on ${nw("CD")}. It never landed on ${nw("BC")}.`], z === "rhombus" ? ["The diagonals are equal", `${D1} landed on itself, not on ${D2}.`] : ["The diagonals cross at 90°", "Nothing here tested the angle where they cross."]], { ms:900 }), w:[LN("Opposite sides equal", { gate:"Hf" }), LN("Opposite angles equal", { gate:"Hf" })] });
        if(fit && set.what) add("Hb", "Where they cross", "Turn it again, and watch the crossing.", { ask:askD("Draw both diagonals, and turn it again. What happens to the point where they cross?", [["It stays still, so it is halfway along both", Yes("A and C swap round it, and so do B and D. They bisect each other.")], ["It moves to the other side", "It is the point that everything turns round."], ["It lands on a corner", "Only corners land on corners."]], { ms:3000 }), w:[LN("Diagonals bisect each other", { gate:"Hb" })] });
      }
      if(t === "X1"){
        add("X1", T[0], T[1], { ask:askD(`Fold it along ${D1}. Do the two halves match?`, fit ? [["Yes: B lands on D", Yes("the two halves are the same.")], ["No: one half sticks out", "Look where B lands."], ["We can’t tell without measuring", measT]] : [["No: B doesn’t land on D", Yes("the two halves are the same shape, but they don’t match when you fold.")], ["Yes: a diagonal cuts it in half", "Each half is the same size. But fold it, and B misses D."], ["We can’t tell without measuring", measT]], { ms:3000 }), w:fit ? [] : [LN("Fold along AC: it doesn’t match", { gate:"X1" })] });
        add("X1f", fit ? "What does it show?" : "Why not?", fit ? "See what landed on what." : "Look at the sides that meet at A.", { ask:fit ? askD("B landed on D. What does that show?", [[`${D1} bisects ${A_(0)}, and crosses ${D2} at 90°`, Yes("the two halves of the angle match, and so do the two angles at the crossing.")], z === "square" ? [`${D1} is longer than ${D2}`, `${D1} is the fold. Nothing landed on it.`] : ["The diagonals are equal", `${D1} is the fold. Nothing landed on it.`], z === "kite" ? [`${D2} cuts ${D1} in half`, `B landed on D, so ${D1} cuts ${D2} in half. Not the other way round.`] : z === "square" ? [`${A_(0)} is 45°`, `Each half of ${A_(0)} is 45°.`] : [`${A_(0)} and ${A_(1)} are equal`, `${A_(1)} landed on ${A_(3)}.`]], { ms:900 }) : askD("Why doesn’t B land on D?", [[`${nw("AB")} and ${nw("AD")} are different lengths`, Yes("the fold puts one along the other, and one is longer.")], ["Its opposite sides aren’t equal", "They are. The half turn showed that."], ["The fold isn’t in the middle", "It goes from corner to corner, and it cuts the shape in half."]], { ms:700 }), w:fit ? [LN("Diagonals cross at 90°", { gate:"X1f" }), LN(`${D1} bisects ${A_(0)} and ${A_(2)}`, { gate:"X1f" })] : [LN(nw("AB ≠ AD"), { gate:"X1f" })] });
      }
      if(t === "X2"){
        add("X2", T[0], T[1], { ask:askD(`Now fold it along ${D2}. Do the two halves match?`, [["No: C doesn’t reach A", Yes(`so ${D2} doesn’t cut ${D1} in half.`)], ["Yes: the same as before", "Look where C lands."], ["We can’t tell without measuring", measT]], { ms:3000 }), w:[LN("Fold along BD: it doesn’t match", { gate:"X2" })] });
        add("X2f", "What do we know?", "Put the two folds together.", { ask:askD("What is true of the diagonals of this kite?", [["They cross at 90°, and only one is cut in half", Yes(`${D1} cuts ${D2} in half.`)], ["They bisect each other", `Only ${D2} is cut in half.`], ["They are equal", `Measure them: ${CM(fxQ(R.P).dia[0])} and ${CM(fxQ(R.P).dia[1])}.`]], { ms:700 }), w:[LN("Only one diagonal is cut in half", { gate:"X2f" })] });
      }
      if(t === "V"){
        add("V", T[0], T[1], { ask:askD("Fold it down the middle, so that A lands on B. Do the two halves match?", [["Yes: D lands on C as well", Yes("the two halves are the same.")], ["No: one half sticks out", "Look where D lands."], ["We can’t tell without measuring", measT]], { ms:3000 }) });
        add("Vf", "What does it show?", "Follow one diagonal through the fold.", { ask:askD("What happens to the diagonals when you fold it?", [[`${D1} lands on ${D2}, so they are equal`, Yes("A lands on B, and C lands on D.")], ["They land on the sides", "A corner lands on a corner, so a diagonal lands on a diagonal."], z === "square" ? [`${D1} is longer`, `It landed exactly on ${D2}.`] : ["They cross at 90°", "They cross on the fold, but not at 90°."]], { ms:900 }), w:[LN("Diagonals are equal", { gate:"Vf" })] });
      }
    });
    if(set.tem) add("tem", "Is Mia right?", z === "square" || z === "rhombus" ? "Turn it, and look again." : "Think back to the folds.", { ask:z === "square" || z === "rhombus" ? askD("Mia says: “Stand it on one corner and it is a different shape: a diamond.” Is she right?", [["No: turning it changes nothing", Yes("the same sides, the same angles, the same name.")], ["Yes: it looks different", "It looks different. Its sides and angles are the same."]]) : askD(`Mia says: “Every diagonal cuts its corners in half.” Is she right?`, [["No: only when the two halves match in a fold", Yes(z === "kite" ? "AC does, and BD doesn’t." : "fold along AC, and the halves don’t match here.")], ["Yes: a diagonal goes through the middle", "It goes through the middle of the shape, not always through the middle of the angle."]]), w:[LN("Test it, don’t guess", { gate:"tem" })] });
    const OW = { parallelogram:[["Its angles", Yes("lean it over, and they change. The tests still work.")], ["Its opposite sides being equal", "Pull it: they are still equal."], ["Its diagonals bisecting each other", "Pull it: they still do."]], rectangle:[["How long it is", Yes("long or short, the tests still work.")], ["Its diagonals being equal", "Pull it: they are still equal."], ["Its angles", "Then it isn’t a rectangle."]], rhombus:[["Its angles", Yes("lean it over, and they change. The tests still work.")], ["Its four sides being equal", "Pull it: they are still equal."], ["Its diagonals crossing at 90°", "Pull it: they still do."]], square:[["Only its size", Yes("bigger or smaller, the tests still work.")], ["Its angles", "Then it isn’t a square."], ["One of its sides", "Then it isn’t a square."]], kite:[["How tall it is", Yes("tall or flat, the tests still work.")], ["Its diagonals crossing at 90°", "Pull it: they still do."], [`${nw("AB")} and ${nw("AD")} being equal`, "Then it isn’t a kite."]], trapezium:[["The length of DC", Yes("longer or shorter, it is still a trapezium.")], [`${nw("AB")} and ${nw("DC")} being parallel`, "Then it isn’t a trapezium."], ["All of it: anything goes", "One pair of sides has to stay parallel."]] }[z];
    add("own", `Every ${z}`, `Pull it, and keep it a ${z}.`, { ask:askD(`Change it to another ${z}. What can change?`, OW, { ms:4600 }), w:[LN(`The marks are true of every ${z}`, { gate:"own", ans:true })] });
    add("sum", "How did we go?", "What we thought, and what the tests showed.", { side:sumCard, sideKey:"sum" });
    add("live", "Explore", "Choose a shape, and test it.", liveS());
  }
  /* ---------------- marks ---------------- */
  const PG0 = paQ(7, 4.6, 66), KT0 = kiQ(2.8, 4.6, 2), MT = {
    par:{ w:"The opposite sides are parallel", P:PG0, g:[{ ar:[1, 2, 1, 2] }, Yes("one arrow on one pair, and two on the other.")], b:[[{ t:[1, 2, 1, 2] }, "Small strokes say equal, not parallel."], [{ ar:[1, 1, 2, 2] }, "That says that AB is parallel to BC. They meet at B."]], nm:["Parallelogram", Yes("two pairs of parallel sides.")], nw_:[["Rectangle", "That needs right angles, and none is marked."], ["Trapezium, but not a parallelogram", "Both pairs are parallel, so it is a parallelogram as well."]], add:["one small square, at A", "Rectangle", Yes("one right angle makes all four 90°."), ["Square", "Nothing says that all of its sides are equal."], ["Still only a parallelogram", "One angle of 90° makes the other three 90° as well."]], z:"rectangle", m2:{ box:[0] } },
    eqo:{ w:"The opposite sides are equal", P:PG0, g:[{ t:[1, 2, 1, 2] }, Yes("one stroke on one pair, and two on the other.")], b:[[{ t:[1, 1, 1, 1] }, "The same mark on all four says that all four are equal."], [{ ar:[1, 2, 1, 2] }, "Arrows say parallel, not equal."]], nm:["Parallelogram", Yes("turn it halfway round, and it fits.")], nw_:[["Rectangle", "It can lean. No right angle is marked."], ["Kite", "A kite has its equal sides next to each other."]], add:["the same mark on all four sides", "Rhombus", Yes("four equal sides.")  , ["Square", "It can still lean. No right angle is marked."], ["Still only a parallelogram", "Four equal sides make it a rhombus as well."]], z:"rhombus", m2:{ t:[1, 1, 1, 1] } },
    bis:{ w:"The diagonals bisect each other", P:PG0, g:[{ dg:[1, 1], dt:[1, 2, 1, 2] }, Yes("the halves of AC match, and the halves of BD match.")], b:[[{ dg:[1, 1], dt:[1, 1, 1, 1] }, "That says that the diagonals are equal as well."], [{ dg:[1, 1], dt:[1, 1, 2, 2] }, "That says that half of AC is equal to half of BD."]], nm:["Parallelogram", Yes("turn it halfway round the crossing, and it fits.")], nw_:[["Rectangle", "That needs equal diagonals, and nothing says so."], ["Kite", "In a kite only one diagonal has to be cut in half."]], add:["a small square where they cross", "Rhombus", Yes("fold it along either diagonal, and it matches."), ["Rectangle", "That needs right angles in the corners."], ["Still only a parallelogram", "With 90° at the crossing, all four sides are equal."]], z:"rhombus", m2:{ dg:[1, 1], dt:[1, 2, 1, 2], db:1 } },
    bde:{ w:"The diagonals are equal, and bisect each other", P:reQ(7, 4.4), g:[{ dg:[1, 1], dt:[1, 1, 1, 1] }, Yes("all four halves are the same length.")], b:[[{ dg:[1, 1], dt:[1, 2, 1, 2] }, "That says bisect, but not that AC is equal to BD."], [{ t:[1, 1, 1, 1] }, "Those marks are on the sides."]], nm:["Rectangle", Yes("turn it or fold it down the middle, and it fits.")], nw_:[["Square", "Nothing says that all of its sides are equal."], ["Kite", "Its equal sides are opposite each other, not next to each other."]], add:["a small square where they cross", "Square", Yes("equal diagonals, cut in half, at 90°."), ["Rhombus, but not a square", "Its diagonals are equal, so all of its angles are 90°."], ["Still only a rectangle", "With 90° at the crossing, all four sides are equal."]], z:"square", m2:{ dg:[1, 1], dt:[1, 1, 1, 1], db:1 } },
    dpp:{ w:"The diagonals bisect each other at 90°", P:rhQ(5.2, 64), g:[{ dg:[1, 1], dt:[1, 2, 1, 2], db:1 }, Yes("matching halves, and a small square where they cross.")], b:[[{ dg:[1, 1], db:1 }, "That says 90°, but nothing about bisecting."], [{ t:[1, 1, 1, 1], box:[0, 1, 2, 3] }, "Those marks are on the sides and in the corners."]], nm:["Rhombus", Yes("fold it along either diagonal, and it matches.")], nw_:[["Square", "That needs equal diagonals, and nothing says so."], ["Rectangle", "No corner is marked as 90°."]], add:["the same mark on all four halves", "Square", Yes("equal diagonals, cut in half, at 90°."), ["Kite, but not a square", "Its diagonals are equal, and cut in half."], ["Still only a rhombus", "With equal diagonals, all of its angles are 90°."]], z:"square", m2:{ dg:[1, 1], dt:[1, 1, 1, 1], db:1 } },
    dan:{ w:`${D1} bisects ${A_(0)} and ${A_(2)}`, P:KT0, g:[{ dg:[1, 0], dh:[1, 0, 2, 0] }, Yes("the two halves of each angle have the same mark.")], b:[[{ dg:[1, 1], dt:[1, 0, 1, 0] }, "That says that AC is cut in half."], [{ a:[1, 0, 1, 0] }, "That says that angles A and C are equal."]], nm:["Kite", Yes("fold it along AC, and the two halves match.")], nw_:[["Rhombus", `Nothing is said about ${A_(1)} and ${A_(3)}.`], ["Rectangle", "No angle is marked as 90°."]], add:[`the same for ${D2}, at ${nw("B")} and ${nw("D")}`, "Rhombus", Yes("it folds along both diagonals, so all four sides are equal."), ["Square", "It can still lean. No right angle is marked."], ["Still only a kite", "It folds along both diagonals now."]], z:"rhombus", m2:{ dg:[1, 1], dh:[1, 2, 1, 2] } },
    one:{ w:`${PRs("AB", "DC")}, and nothing else`, P:trQ(7.8, 4.4, 4.2, 1.2), g:[{ ar:[1, 0, 1, 0] }, Yes("one arrow on each of the two parallel sides.")], b:[[{ t:[1, 0, 1, 0] }, "Small strokes say equal, not parallel."], [{ ar:[1, 2, 1, 2] }, "That says that AD is parallel to BC as well."]], nm:["Trapezium", Yes("at least one pair of parallel sides.")], nw_:[["Parallelogram", "That needs both pairs, and only one is marked."], ["Kite", "Nothing says that any sides are equal."]], add:[`arrows on ${nw("AD")} and ${nw("BC")} as well`, "Parallelogram", Yes("now both pairs are parallel."), ["Rectangle", "It can still lean. No right angle is marked."], ["Not a trapezium any more", "It still has at least one pair of parallel sides."]], z:"parallelogram", m2:{ ar:[1, 2, 1, 2] } },
    kit:{ w:`${EQs("AB", "AD")}, and ${EQs("CB", "CD")}`, P:KT0, g:[{ t:[1, 2, 2, 1] }, Yes("AB and AD meet at A. CB and CD meet at C.")], b:[[{ t:[1, 2, 1, 2] }, "That says that the opposite sides are equal."], [{ t:[1, 1, 2, 2] }, "That says that AB is equal to BC."]], nm:["Kite", Yes("two pairs of equal sides, next to each other.")], nw_:[["Rhombus", "That needs all four equal. The two pairs have different marks."], ["Parallelogram", "Its equal sides would be opposite each other."]], add:["the same mark on all four sides", "Rhombus", Yes("four equal sides. It is still a kite as well."), ["Square", "It can still lean. No right angle is marked."], ["Not a kite any more", "It still has two pairs of equal sides, next to each other."]], z:"rhombus", m2:{ t:[1, 1, 1, 1] } }
  };
  function stepsMarks(add, q, R, set){
    const M = MT[q.c];
    add("pic", "Mark the picture", "Put each fact where it belongs.", { ask:Object.assign({ q:`Which picture says this?<br><b>${M.w}</b>`, ms:900, sml:1 }, mk3(M.P, [M.g].concat(M.b))), w:[LN(M.w, { gate:"pic" })] });
    add("nm", "Name it", "Use the marks, not the looks.", { ask:askD("What is it for certain?", [M.nm].concat(M.nw_)), w:[LN(`For certain: ${aN9(M.nm[0].toLowerCase())}`, { gate:"nm" })] });
    add("add", "Add one more mark", "One more fact, and fewer shapes.", { ask:askD(`Now add ${M.add[0]}. What is it for certain?`, [[M.add[1], M.add[2]], M.add[3], M.add[4]], { ms:2600 }), w:[LN(`One more fact: ${aN9(M.add[1].toLowerCase())}`, { gate:"add", ans:true })] });
    if(set.tem) add("tem", "Is Leo right?", "Look at what a mark says.", { ask:askD("Leo says: “It looks like the sides are equal, so I don’t need a mark.” Is he right?", [["No: only a mark, or a reason, makes it a fact", Yes("a picture can look equal and be a little bit out.")], ["Yes: you can see it", "You can see that it is close. You can’t see that it is equal."]]), w:[LN("Looks aren’t facts", { gate:"tem" })] });
    add("live", "Explore", "Choose a shape, and test it.", liveS());
  }
  /* ---------------- one fact, six shapes ---------------- */
  const RW = {
    deq:{ y:["Why isn’t a rhombus on the list?", [["Lean it over: one diagonal gets longer, and the other gets shorter", Yes("they are only equal when it stands up straight, as a square.")], ["Its diagonals don’t cross in the middle", "They do. They bisect each other."], ["Its sides are all equal", "So are the sides of a square, and a square is on the list."]]], s:["Can a trapezium have equal diagonals?", "trapezium", trQ(8, 4, 4.4, 2), "Yes: when its other two sides are equal", "then it folds in half down the middle.", "No: it isn’t on the list", "The list is what is <b>always</b> true. It can still happen."] },
    dpp:{ y:["Why is a kite on the list, but not a rectangle?", [["A kite folds along a diagonal, and a rectangle doesn’t", Yes("when the halves match, the two angles at the crossing match: 90° each.")], ["A kite is taller", "Tall or flat, a kite’s diagonals cross at 90°."], ["A rectangle’s diagonals don’t cross", "They cross in the middle, but not at 90°."]]], s:["Can a parallelogram’s diagonals cross at 90°?", "parallelogram", rhQ(5.4, 62), "Yes: when it is a rhombus", "make its sides equal, and they cross at 90°.", "No: it isn’t on the list", "The list is what is <b>always</b> true. It can still happen."] },
    bis:{ y:["What do the four on the list have in common?", [["They are all parallelograms", Yes("turn any of them halfway round, and it fits.")], ["They all have equal sides", "Not the rectangle or the parallelogram."], ["They all have right angles", "Not the rhombus or the parallelogram."]]], s:["Can a kite’s diagonals bisect each other?", "kite", kiQ(2.8, 3.8, 3.8), "Yes: when it is a rhombus", "make all four sides equal, and both are cut in half.", "No: only one is ever cut in half", "Move the crossing to the middle of AC, and both are."] },
    all:{ y:["Why isn’t a kite on the list?", [["Its two pairs can be different lengths", Yes("AB = AD and CB = CD, but AB and CB can be different.")], ["None of its sides are equal", "It has two pairs of equal sides."], ["It doesn’t have right angles", "A rhombus doesn’t need them, and it is on the list."]]], s:["Can a rectangle have four equal sides?", "rectangle", sqQ(5), "Yes: when it is a square", "a square has four right angles, so it is a rectangle.", "No: two of them have to be longer", "A rectangle needs four right angles. Nothing is said about its sides."] },
    ra:{ y:["Why isn’t a parallelogram on the list?", [["It can lean over", Yes("its angles can be any size, in two matching pairs.")], ["Its sides aren’t parallel", "They are. That is how it gets its name."], ["Its sides aren’t all equal", "Nor are the sides of a rectangle, and it is on the list."]]], s:["Can a kite have four right angles?", "kite", turnQ(sqQ(5), 45), "Yes: when it is a square", "a square has two pairs of equal sides next to each other, so it is a kite.", "No: it isn’t on the list", "The list is what is <b>always</b> true. It can still happen."] },
    dan:{ y:["Why isn’t a rectangle on the list?", [["Fold it along a diagonal, and the halves don’t match", Yes("so the two parts of the corner are different sizes.")], ["Its corners are 90°, and you can’t halve that", "You can: 45° and 45°, in a square."], ["Its diagonals are equal", "So are a square’s, and a square is on the list."]]], s:["What about a kite?", "kite", SH.kite[0], "Only one of its diagonals does", "it folds along AC, but not along BD.", "Both of them do", "Fold it along BD, and C doesn’t land on A."] },
    eqo:{ y:["What do the four on the list have in common?", [["They are all parallelograms", Yes("turn any of them halfway round, and it fits.")], ["They all have right angles", "Not the rhombus or the parallelogram."], ["All of their sides are equal", "Not the rectangle or the parallelogram."]]], s:["Can a kite have equal opposite sides?", "kite", kiQ(2.8, 3.8, 3.8), "Yes: when it is a rhombus", "then all four sides are equal.", "No: its equal sides are next to each other", "They are. But the two pairs can be the same length."] }
  };
  function stepsRow(add, q, R, set){
    const f = q.f, W = RW[f], Y = FQ[f].y, s = W.s;
    add("tick", "Which ones?", "Tap a shape to tick it. Always means every one of them.", { dur:900, side:tickCard, sideKey:"tick", hands:true, w:[SENT(() => { const n = needLive("tick").K.length; return n ? `We ticked ${n} of the 6.` : `${FQ[f].t}: which shapes?`; })] });
    add("chk", "Check them", "", { dur:4600, lin:.06, say:`${cap(listAnd(SIX.filter(z => Y.includes(z)).map(aN9)))}: always. The others: not always.`, tipNow:() => { const K = needTick(), ok = SIX.filter(z => K.includes(z) === Y.includes(z)).length; return K.length ? `You had ${ok} of the 6 right.` : `${Y.length} of the 6.`; }, w:[LN(`${FQ[f].t}:`), LN(SIX.filter(z => Y.includes(z)).join(", "), { ans:true, end:true })] });
    add("why", "Say why", "Give a reason about the shape.", { ask:askD(W.y[0], W.y[1]), w:[LN(W.y[1][0][0], { gate:"why" })] });
    add("some", "Not always, but …", "Not always isn’t the same as never.", { ask:askD(s[0], [[s[3], Yes(s[4])], [s[5], s[6]]], { ms:2800 }), w:[LN("Not always isn’t never", { gate:"some" })] });
    add("live", "Explore", "Choose a shape, and test it.", liveS());
  }
  const needTick = () => (LVS.q === S.q && LVS.tick ? LVS.tick.K : []);
  /* ---------------- two sticks ---------------- */
  const SKT = {
    re:{ W:["A rectangle", "A rhombus", "A square"], d:v => `${CM(v[0] * 2)} and ${CM(v[1] * 2)}, crossing at their middles, but not at 90°`, y:[["The sticks are equal, and they bisect each other", Yes("turn it halfway round and it fits. Fold it down the middle and it fits.")], ["The sticks cross at 90°", "They don’t. That would make its sides equal."], ["The sticks are equal. That is enough on its own", "Move the crossing away from the middle, and it isn’t a rectangle."]], c:["Turn one stick until they cross at 90°.", "sq", "Square", "now its sides are equal as well.", ["Still a rectangle, but not a square", "At 90°, all four sides are equal."], ["Kite, but not a square", "It is a kite too. But its angles are all 90°."]], l:"rh" },
    sq:{ W:["A square", "A rectangle, but not a square", "A rhombus, but not a square"], d:v => `${CM(v[0] * 2)} and ${CM(v[1] * 2)}, crossing at their middles, at 90°`, y:[["They are equal, they bisect each other, and they cross at 90°", Yes("take one of those away, and it doesn’t have to be a square.")], ["They cross at 90°. That is enough on its own", "A kite’s diagonals do that too."], ["They are equal. That is enough on its own", "So are the diagonals of a rectangle."]], c:["Make one stick shorter, still crossing at the middle, at 90°.", "rh", "Rhombus", "its sides are still equal, but its angles aren’t 90° now.", ["Rectangle", "That needs equal diagonals."], ["Still a square", "A square’s diagonals are equal."]], l:"re" },
    rh:{ W:["A rhombus", "A rectangle", "A square"], d:v => `${CM(v[0] * 2)} and ${CM(v[1] * 2)}, crossing at their middles, at 90°`, y:[["The sticks bisect each other, at 90°", Yes("fold it along either stick, and it matches.")], ["The sticks are different lengths", "They could be equal, and it would still be a rhombus: a square."], ["The sticks cross at 90°. That is enough on its own", "So do the diagonals of a kite."]], c:["Turn one stick a little, so that it isn’t 90°.", "pa", "Parallelogram", "they still bisect each other, but its sides aren’t all equal now.", ["Still a rhombus", "Measure its sides: two are longer now."], ["Rectangle", "That needs equal diagonals."]], l:"re" },
    pa:{ W:["A parallelogram", "A rectangle", "A rhombus"], d:v => `${CM(v[0] * 2)} and ${CM(v[1] * 2)}, crossing at their middles, but not at 90°`, y:[["The sticks bisect each other", Yes("turn it halfway round the crossing, and it fits.")], ["The sticks are different lengths", "They could be equal: then it is a rectangle, and still a parallelogram."], ["The sticks don’t cross at 90°", "They could: then it is a rhombus, and still a parallelogram."]], c:["Make the two sticks the same length.", "re", "Rectangle", "equal diagonals that bisect each other.", ["Rhombus", "That needs them to cross at 90°."], ["Still leaning", "Look at its angles: all four are 90°."]], l:"rh" },
    ki:{ W:["A kite", "A rhombus", "A parallelogram"], d:v => `${nw(`AC = ${vs(v[0] + v[2], 1)} cm`)}, ${nw(`BD = ${vs(v[1] + v[3], 1)} cm`)}. They cross at 90°, and only ${nw("BD")} is cut in half`, y:[["They cross at 90°, and one of them is cut in half", Yes("fold it along AC, and it matches.")], ["They cross at 90°. That is enough on its own", "Cut both of them anywhere, and it doesn’t have to be a kite."], ["One is longer", "They could be equal, and it would still be a kite."]], c:[`Slide the crossing to the middle of both.`, "rh", "Rhombus", "now all four sides are equal.", ["Square", "The sticks aren’t equal."], ["Rectangle", "That needs equal diagonals."]], l:"re" },
    tr:{ W:["A trapezium", "A rectangle", "A parallelogram"], d:v => `${CM(v[0] + v[2])} each. Both are cut into ${CM(v[0])} and ${CM(v[2])}`, y:[["Both sticks are cut in the same way", Yes(`so ${PRs("AB", "DC")}.`)], ["The sticks are equal. That is enough on its own", "Cut them in different places, and no sides are parallel."], ["They cross at 90°", "They don’t here, and they don’t need to."]], c:["Slide the crossing to the middle of both.", "re", "Rectangle", "equal diagonals that bisect each other.", ["Square", "That needs them to cross at 90°."], ["Rhombus", "That needs them to cross at 90°."]], l:"rh" }
  };
  const RUL = { rh:["rhombus", [["They bisect each other, and cross at 90°", Yes("they can be any two lengths.")], ["They are equal, and bisect each other", "That makes a rectangle."], ["They cross at 90°", "So do a kite’s. They have to bisect each other as well."]]], re:["rectangle", [["They are equal, and bisect each other", Yes("they can cross at any angle.")], ["They bisect each other, and cross at 90°", "That makes a rhombus."], ["They are equal", "So are the diagonals of some trapeziums. They have to bisect each other as well."]]] };
  function stepsSticks(add, q, R, set){
    const K = SKT[q.c], v = SK[q.c][q.s], c = K.c, L = RUL[K.l];
    add("call", "Join the ends", "The sticks are the diagonals.", { ask:holdA("Join the four ends. What shape do you get?", K.W), w:[SENT(`Two sticks: ${K.d(v)}.`)] });
    add("join", "Join them", "", { dur:2600, lin:.1, say:`${K.W[0]}: ${nw("ABCD")}.`, tipNow:() => `${K.W[0]}.${verdict("call", vw(K.W.map(x => x.charAt(0).toLowerCase() + x.slice(1))), "a")}`, w:[LN(K.W[0], { ans:true, end:true })] });
    add("why", "What makes it that shape?", "Look only at the sticks.", { ask:askD(`What makes it ${K.W[0].toLowerCase().replace(/,.*/, "")}?`, K.y), w:[LN(plainT(K.y[0][0]), { gate:"why" })] });
    add("chg", "Change one thing", "Move only the sticks.", { ask:askD(`${c[0]} What is it now?`, [[c[2], Yes(c[3])], c[4], c[5]], { ms:2800 }), w:[LN(`Now it is ${aN9(c[2].toLowerCase())}`, { gate:"chg" })] });
    add("rule", "Make a rule", `Now for a ${L[0]}.`, { ask:askD(`What must be true of the sticks, to make a ${L[0]}?`, L[1]), w:[LN(`${cap(L[0])}: ${lowF(plainT(L[1][0][0]))}`, { gate:"rule" })] });
    add("live", "Explore", "Pull the end of a stick.", liveS());
  }

  /* ---------------- tab 3: clues ---------------- */
  /* two wrong ways to read a mark */
  const MIS = {
    par2:[["Its opposite sides are equal", "Arrows say parallel. Equal lengths have small strokes across them."], ["All four sides are equal", "Arrows say parallel, not equal."]],
    eqo:[["Its opposite sides are parallel", "Parallel sides have arrows. These strokes say equal."], ["All four sides are equal", "Count the strokes: one on one pair, and two on the other."]],
    ra4:[["All four sides are equal", "The small squares are in the corners. They are about angles."], ["Its opposite sides are equal", "No strokes are marked on the sides."]],
    all:[["Its opposite sides are parallel", "Parallel sides have arrows. These strokes say equal."], ["Only its opposite sides are equal", "All four have the same mark."]],
    adj2:[["Its opposite sides are equal", "Look where the same marks are: next to each other."], ["All four sides are equal", "Two sides have one stroke, and two sides have two."]],
    par1:[["Both pairs of opposite sides are parallel", "Only one pair has arrows."], ["One pair of sides is equal", "Arrows say parallel, not equal."]],
    bis:[["Its diagonals are equal", "One diagonal has one stroke on each half, and the other has two."], ["Its diagonals cross at 90°", "There is no small square where they cross."]],
    ang:[["All four angles are equal", "Two angles have one arc, and two have two."], ["Its opposite sides are equal", "The arcs are in the corners. They are about angles."]],
    "all+ra1":[["All four sides are equal, and nothing else", "Look in the corners: there is a small square."], ["Its opposite sides are equal, and one angle is 90°", "All four sides have the same mark."]],
    "par2+ra1":[["Its opposite sides are equal, and one angle is 90°", "Arrows say parallel, not equal."], ["Its opposite sides are parallel, and nothing else", "Look in the corners: there is a small square."]],
    "bis+dpp":[["Its diagonals are equal, and cross at 90°", "One diagonal has one stroke on each half, and the other has two."], ["Its diagonals cross at 90°, and nothing else", "Look at the marks on the halves as well."]],
    "bis+deq":[["Its diagonals bisect each other, and nothing else", "All four halves have the same mark, so the diagonals are equal too."], ["All four sides are equal", "The marks are on the diagonals, not on the sides."]]
  };
  const lowT = t => t.replace(/^(<b>)?([A-Z])/, (m, b, c) => (b || "") + c.toLowerCase()).replace(/\.$/, ""), joinC = L => { const a = L.map(c => CL[c].t.replace(/\.$/, "")); return a.length < 2 ? a[0] : `${a[0]}, and ${lowT(a[1])}`; };
  /* what makes each name, and what is missing when a name isn’t certain */
  const NEED = { rectangle:"Four right angles", rhombus:"Four equal sides", square:"Four equal sides, and four right angles", parallelogram:"Two pairs of parallel sides", kite:"Two pairs of equal sides, next to each other", trapezium:"At least one pair of parallel sides" };
  const MISS = { rectangle:"It could be. No clue here gives it four right angles.", rhombus:"It could be. Nothing here makes all four sides equal.", parallelogram:"It could be. Nothing here makes both pairs of sides parallel.", kite:"It could be. Nothing here makes two sides next to each other equal.", trapezium:"It could be. Nothing here makes any sides parallel." };
  const missW = (x, st) => x === "square" ? st.rectangle === "y" ? "It could be. Nothing here makes all four sides equal." : st.rhombus === "y" ? "It could be. Nothing here gives it a right angle." : "It could be. But that needs four equal sides <b>and</b> four right angles." : MISS[x];
  const WHYC = { "par2>parallelogram":"two pairs of parallel sides.", "eqo>parallelogram":"turn it halfway round, and it fits.", "ra4>rectangle":"four right angles. That is all it needs.", "all>rhombus":"four equal sides. That is all it needs.", "adj2>kite":"two pairs of equal sides, next to each other.", "par1>trapezium":"at least one pair of parallel sides.", "bis>parallelogram":"turn it halfway round the crossing, and it fits.", "ang>parallelogram":"its opposite angles match, so its opposite sides are parallel.", "all+ra1>square":"with four equal sides, one right angle makes all four 90°.", "par2+ra1>rectangle":"with parallel sides, one right angle makes all four 90°.", "bis+dpp>rhombus":"it folds along both diagonals, so all four sides are equal.", "bis+deq>rectangle":"diagonals like these fold down the middle, one onto the other." };
  const facT = { rectangle:"deq", square:"deq", rhombus:"dpp", parallelogram:"bis", kite:"dpp" }, NOTF = { rectangle:["dpp", "all"], square:null, rhombus:["deq", "ra"], parallelogram:["deq", "all"], kite:["eqo", "deq"] };
  const OUTW = { all:"Its sides can be different lengths.", dpp:"Only when it is a square.", deq:"Only sometimes. Pull it, and one gets longer.", ra:"It can lean over.", eqo:"Its equal sides are next to each other." };
  function stepsName(add, q, R, set){
    const id = R.c.join("+"), z = R.z, m = QN.filter(x => R.st[x] === "m"), W = z === "square" ? [["Rhombus, but not a square", "One right angle makes all four 90°. So it is a square."], ["Rectangle, but not a square", "All of its sides are equal. So it is a square."]] : m.slice().sort((a, b) => (a === LOOKN[z] ? 0 : 1) - (b === LOOKN[z] ? 0 : 1)).slice(0, 2).map(x => [cap(x), missW(x, R.st)]);
    if(W.length < 2 && z !== "square") W.push(["Only a quadrilateral", "The marks say more than that."]);
    add("read", "Read the marks", "What do the marks say? Leave the looks out of it.", { ask:askD("What do the marks say?", [[joinC(R.c), Yes("that is all that they say.")]].concat(MIS[id] || MIS[R.c[0]])), w:[LN(joinC(R.c), { gate:"read" })] });
    add("nm", "Name it", "The name that the marks make certain.", { ask:askD("What must it be?", [[cap(z), Yes(WHYC[id + ">" + z] || "the marks are enough.")]].concat(W)), w:[LN(`It must be ${aN9(z)}`, { gate:"nm", ans:true })] });
    if(q.k && LOOKN[z]) add("could", `It looks like ${aN9(LOOKN[z])}`, "Pull it, and keep the marks true.", { ask:askD(`It looks like ${aN9(LOOKN[z])}. Is it one?`, [["It could be. The marks don’t say so", Yes("keep the marks true, and it can still change.")], ["Yes: you can see it", "Pull it, and keep the marks true. It doesn’t stay like that."], [`No: it is ${aN9(z)}, so it can’t be`, `A ${LOOKN[z]} is ${aN9(z)} as well.`]], { ms:3200 }), w:[LN("Looks aren’t facts", { gate:"could" })] });
    if(set.what && facT[z]){ const f = facT[z], N = NOTF[z]; add("know", "What else do we know?", `Something that is true of every ${z}.`, { ask:askD("What else must be true of it?", [[FQ[f].t, Yes(`true of every ${z}. Test it: fold it or turn it.`)]].concat(N ? N.map(x => [FQ[x].t, OUTW[x]]) : [["Its diagonals are longer when it is turned round", "Turning it changes nothing."], ["Only two of its angles are 90°", "One right angle makes all four 90° here."]]), { ms:900 }), w:[LN(`So: ${lowT(FQ[f].t)}`, { gate:"know" })] }); }
    add("live", "Explore", "Pull any corner. The marks stay true.", liveS());
  }
  /* which kinds are left after the first i + 1 clues, and a name that a clue has just ruled out */
  const NEGW = { deq:"equal diagonals", all:"four equal sides", ra1:"right angles", par1:"at least one pair of parallel sides", par2:"two pairs of parallel sides" };
  const outBy = (C, n) => { for(let i = 0; i < C.length; i++) if(stateK(C.slice(0, i + 1))[n] === "n") return i; return -1; };
  const whyOut = (C, n) => { const i = outBy(C, n), c = CL[C[i]]; return c.neg ? `every ${n} has ${NEGW[c.neg]}.` : `clue ${i + 1} rules it out.`; };
  function clueQ(C, i, st){
    const c = CL[C[i]], a = i ? st[i - 1] : null, b = st[i], z0 = i ? sureK(C.slice(0, i)) : "", z = sureK(C.slice(0, i + 1)), head = `Clue ${i + 1}: <b>${c.t.replace(/<\/?b>/g, "")}</b>`, no = QN.filter(n => b[n] === "n" && (!a || a[n] !== "n")), may = QN.filter(n => b[n] === "m"), yes = QN.filter(n => b[n] === "y"), all = QN.filter(n => b[n] === "n");
    if(no.length && z === z0){ const n = no.includes("rectangle") ? "rectangle" : no.includes("rhombus") ? "rhombus" : no[0]; return askD(`${head}<br>What <b>can’t</b> it be now?`, [[cap(aN9(n)), Yes(whyOut(C, n))]].concat(may.map(x => [cap(aN9(x)), "It still could be. No clue rules that out."]), yes.map(x => [cap(aN9(x)), "It has to be one. The clues so far make that certain."]))); }
    const wr = may.map(x => [cap(aN9(x)), missW(x, b)]).concat(all.map(x => [cap(aN9(x)), cap(whyOut(C, x))])), ok = z === "quadrilateral" ? ["Nothing for certain: only a quadrilateral", Yes("it could still be any of the names that aren’t ruled out.")] : z === z0 ? [`Still only ${aN9(z)}`, Yes("this clue makes nothing new certain.")] : [cap(aN9(z)), Yes(CERT[z])];
    if(z === "square") wr.push(["A rhombus, but not a square", "All four of its angles are 90° now. So it is a square."], ["A rectangle, but not a square", "All four of its sides are equal now. So it is a square."]);
    return askD(`${head}<br>What <b>must</b> it be${i ? " now" : ""}?`, [ok].concat(wr));
  }
  const CERT = { square:"now all four sides are equal, and all four angles are 90°.", rectangle:"now all four angles have to be 90°.", rhombus:"now all four sides have to be equal.", parallelogram:"its opposite sides have to be parallel.", kite:"it has two pairs of equal sides, next to each other.", trapezium:"it has at least one pair of parallel sides." };
  function stepsClues(add, q, R, set){
    const C = R.c;
    C.forEach((c, i) => { add("k" + i, `Clue ${i + 1}`, i ? "Keep every clue so far." : "Someone has drawn a shape. What do we know?", { ask:Object.assign(clueQ(C, i, R.st), { ms:2600 }), w:(i === 0 ? [LN(() => stateT(nowClue() < 0 ? Object.fromEntries(QN.map(n => [n, "m"])) : R.st[nowClue()]), { tab:true, live:true })] : []).concat([LN(`${i + 1}. ${CL[c].t.replace(/<\/?b>/g, "")}`)]) }); });
    const z = sureK(C); add("done", "What is it?", "", { dur:2200, say:() => `It is ${aN9(z)}${doneW(C, z)}.`, w:[LN(`It is ${aN9(z)}`, { ans:true })] });
    const outs = QN.filter(n => R.st[2][n] === "n"), n = outs.includes("square") ? "square" : outs[0];
    if(set.what && n){ const w = outBy(C, n), oth = [0, 1, 2].filter(i => i !== w); add("which", "Look back", "Each clue does a job.", { ask:askD(`Which clue ruled out ${aN9(n)}?`, [[`Clue ${w + 1}`, Yes(whyOut(C, n))]].concat(oth.map(i => [`Clue ${i + 1}`, outW(C, i, n)])), {}), w:[LN(`Clue ${w + 1} ruled out ${aN9(n)}`, { gate:"which" })] }); }
    add("live", "Explore", "Pull any corner. The clues stay true.", liveS());
  }
  const outW = (C, i, n) => { const T = KD.map((k, j) => [k, CL[C[i]].T[j]]).filter(([k]) => KIN[n].includes(KN[k])), c = CL[C[i]]; return T.some(z => z[1] !== 0) ? `${cap(aN9(n))} can have ${c.s}. So that one doesn’t rule it out.` : "It was ruled out before that."; };
  const doneW = (C, z) => { const s = stateK(C), no = QN.filter(n => s[n] === "n" && KIN[z].includes(n)); return no.length ? `, but not ${aN9(no[no.length - 1])}` : ""; };
  /* the clue that has been answered last */
  const nowClue = () => { const L = ["k2", "k1", "k0"]; for(const id of L) if(IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && S.votes[id] != null)) return +id[1]; return -1; };
  const SG = { y:"✓", m:"?", n:"✗" }, SGW = { y:"certain", m:"possible", n:"ruled out" };
  /* the six names: certain, possible or ruled out */
  const stateT = s => `<div class="st6">${QN.map(n => `<span class="s${s[n]}"><b>${SG[s[n]]}</b>${n}</span>`).join("")}</div>`;
  const stillW = R => { const m = QN.filter(x => R.st[x] === "m"); return m.includes("square") ? "square" : m.includes("rectangle") ? "rectangle" : m[0]; };
  function stepsStill(add, q, R, set){
    const C = R.c, z = R.z, s = R.st, m = QN.filter(x => s[x] === "m"), zW = z === "quadrilateral" ? "Nothing for certain: only a quadrilateral" : cap(aN9(z)), n = stillW(R);
    const wr = (z === "quadrilateral" ? m.filter(x => x !== "square") : m).slice(0, 2).map(x => cap(aN9(x))); if(z !== "quadrilateral" && wr.length < 2) wr.push("Nothing for certain: only a quadrilateral"); const W = [zW].concat(wr);
    add("call", "What must it be?", "Must be, not could be.", { ask:holdA("Both clues are true. What <b>must</b> it be?", W), w:C.map((c, i) => LN(`${i + 1}. ${CL[c].t}`)) });
    add("show", "Keep both, and change the rest", "", { dur:5200, lin:.06, say:z === "quadrilateral" ? "Both clues stay true, and it changes from one name to another. None of them is certain." : leftK(C).length > 1 ? `Both clues stay true. Whatever else changes, it is always ${aN9(z)}.` : `Both clues stay true. It is always ${aN9(z)}.`, tipNow:() => `${cap(zW.replace(/^Nothing for certain: /, ""))}.${verdict("call", vw(W.map(x => x.charAt(0).toLowerCase() + x.slice(1))), "a")}`, w:[LN(stateT(s), { tab:true, end:true }), LN(z === "quadrilateral" ? "None of the six is certain" : `It must be ${aN9(z)}`, { ans:true, end:true })] });
    if(n) add("could", `And ${aN9(n)}?`, "Could be isn’t the same as must be.", { ask:askD(`Could it be ${aN9(n)}?`, [["Yes, but it isn’t certain", Yes(`${aN9(n)} fits both clues, and so do other shapes.`)], [`No, ${z === "quadrilateral" ? "it isn’t one of the six" : `because it is ${aN9(z)}`}`, z === "quadrilateral" ? `${cap(aN9(n))} fits both clues.` : `A ${n} is ${aN9(z)} as well.`], ["Yes, for certain", "Other shapes fit both clues too."]], { ms:2200 }), w:[LN(`${cap(aN9(n))}: possible`, { gate:"could" })] });
    if(set.what && n){ const i = KD.findIndex(k => KN[k] === n), neg = ["nde", "nall", "nra", "one", "npar"].find(c => CL[c].T[i] === 0 && leftK(C.concat([c])).length && !C.includes(c) && !C.includes(CL[c].neg)), pos = ["par2", "eqo", "bis", "deq", "dpp", "adj2", "ra4", "all"].filter(c => CL[c].T[i] === 1 && !C.includes(c)).slice(0, 2); if(neg && pos.length > 1) add("rule", "One more clue", `Rule out ${aN9(n)}.`, { ask:askD(`Which clue would tell us that it <b>isn’t</b> ${aN9(n)}?`, [[CL[neg].t, Yes(`every ${n} has ${NEGW[CL[neg].neg]}.`)]].concat(pos.map(c => [CL[c].t, `Every ${n} has ${CL[c].s}. So it could still be one.`]))), w:[LN(`That would rule out ${aN9(n)}`, { gate:"rule" })] }); }
    add("live", "Explore", "Pull any corner. The clues stay true.", liveS());
  }
  const SW = {
    "par2 adj1":"the side next to it matches, and so does the one opposite. All four are equal.", "par2 dpp":"fold it along a diagonal, and it matches. All four sides are equal.", "par2 ra1":"with parallel sides, one right angle makes all four 90°.", "par2 deq":"a parallelogram that leans has one long diagonal and one short one.", "ra4 adj1":"the side next to it matches, and so does the one opposite. All four are equal.", "ra4 dpp":"fold it along a diagonal, and it matches. All four sides are equal.", "all ra1":"with four equal sides, one right angle makes all four 90°.", "all deq":"a rhombus that leans has one long diagonal and one short one.", "adj2 par1":"with AB ∥ DC, the half angles at A and C are equal, so all four sides are equal.", "adj2 bis":"when AC is cut in half too, all four sides are equal.", "par1 eq02":"slide AB up to DC, and it fits exactly. So AD and BC go the same way."
  };
  function stepsSettle(add, q, R, set){
    const E = R.e, a = CL[E.a], z = E.z, b = R.b, three = [E.ok, E.old || "deq", E.no], W = three.map(c => CL[c].t), sameT = !E.to;
    add("pick", "Which clue?", "It has to make it certain.", { ask:holdA(`We know that <b>${lowT(a.t)}</b>. Which <b>one</b> more clue makes sure that it is ${aN9(z)}?`, W), w:[LN(`Known: ${a.s}`)] });
    add("chk", "Check it", "", { dur:4200, lin:.06, say:`Keep both, and pull it. It is ${aN9(z)} every time.`, tipNow:() => `${cap(SW[E.a + " " + E.ok])}${verdict("pick", { a:"that one", b:"another one", c:"another one" }, "a")}`, w:[LN(`Clue: ${CL[E.ok].s}`), LN(`It must be ${aN9(z)}`, { ans:true, end:true })] });
    if(!sameT) add("wrong", "Why not that one?", `Try “${plainT(CL[E.no].t)}”`, { ask:askD(`Why isn’t this one enough?<br><b>${CL[E.no].t}</b>`, [[E.to === "kite" ? "It can still be a kite that isn’t a rhombus" : E.to === "trapezium" ? "The other two sides can lean in, and match" : `It makes ${aN9(E.to)}, and that doesn’t have to be ${aN9(z)}`, Yes("here is one.")], [`${cap(aN9(z))} can’t have that`, `It can. But other shapes have it too.`], ["It is true of every quadrilateral", "Pull any quadrilateral: most of them don’t have it."]], { ms:2800 }), w:[LN(`Not enough: ${CL[E.no].s}`, { gate:"wrong" })] });
    if(E.old) add("old", "Which one says nothing new?", "A clue can be true and still not help.", { ask:askD(`We already know that it is ${aN9(b)}. Which clue tells us nothing new?`, [[CL[E.old].t, Yes(`that is true of every ${b}.`)], [CL[E.ok].t, `Not every ${b} has that. It is the clue that settled it.`], sameT ? null : [CL[E.no].t, `Not every ${b} has that.`]]), w:[LN(`Every ${b} has that already`, { gate:"old" })] });
    else add("old", "And both pairs?", "Trapezium, or parallelogram?", { ask:askD("Is a parallelogram still a trapezium?", [["Yes: it has at least one pair of parallel sides", Yes("two pairs is at least one pair. Some books say exactly one, so check yours.")], ["No: it has two pairs", "At least one pair means one or more."]]), w:[LN("A parallelogram is a trapezium too", { gate:"old" })] });
    add("live", "Explore", "Pull any corner. What we know stays true.", liveS());
  }

  /* ---------------- tab 4: more than one name ---------------- */
  const NDW = {
    rectangle:[["Two long sides and two short sides", "It can have them. It doesn’t need them."], ["Four right angles, and sides that aren’t all equal", "Nothing is said about its sides."]],
    rhombus:[["Four equal sides, and no right angles", "It can have right angles. Nothing says that it can’t."], ["To stand on one corner", "Turning it doesn’t change what it is."]],
    parallelogram:[["Two pairs of parallel sides, and no right angles", "It can have right angles. Nothing says that it can’t."], ["Sides that lean over", "Nothing is said about leaning."]],
    kite:[["Two short sides and two long sides", "The two pairs can be the same length. Nothing says that they can’t."], ["To be taller than it is wide", "Nothing is said about its height."]],
    trapezium:[["Exactly one pair of parallel sides", "Some books say that. Here it is at least one pair, so two pairs are fine."], ["Two sides that lean in", "Nothing is said about the other two sides."]],
    square:[["Four equal sides", "A rhombus has those, and it can lean over."], ["Four right angles", "A rectangle has those, and it can be long."]]
  };
  const HAS = { "square>rectangle":"A square has four right angles. That is all a rectangle needs.", "square>rhombus":"A square has four equal sides. That is all a rhombus needs.", "rectangle>parallelogram":`${nw("AD")} and ${nw("BC")} are both at 90° to ${nw("AB")}, so they go the same way: parallel. So are ${nw("AB")} and ${nw("DC")}.`, "rhombus>parallelogram":"Turn it halfway round, and it fits. So its opposite sides go the same way: parallel.", "rhombus>kite":`All four sides are equal, so ${EQs("AB", "AD")} and ${EQs("CB", "CD")}.`, "parallelogram>trapezium":"It has two pairs of parallel sides. At least one pair is all a trapezium needs.", "square>kite":`All four sides are equal, so ${EQs("AB", "AD")} and ${EQs("CB", "CD")}.`, "square>parallelogram":"Both pairs of opposite sides are parallel.", "square>trapezium":"Both pairs of opposite sides are parallel. At least one pair is all a trapezium needs.", "rectangle>trapezium":"Both pairs of opposite sides are parallel. At least one pair is all a trapezium needs.", "rhombus>trapezium":"Both pairs of opposite sides are parallel. At least one pair is all a trapezium needs." };
  const XTR = { "rectangle|square":["four equal sides", "Its sides are all equal"], "rhombus|square":["four right angles", "It has a right angle"], "parallelogram|rectangle":["right angles", "One of its angles is 90°"], "parallelogram|rhombus":["four equal sides", "Two sides next to each other are equal"], "kite|rhombus":["four equal sides", "All four of its sides are equal"], "trapezium|parallelogram":["two pairs of parallel sides", "Its other two sides are parallel as well"], "kite|square":["four equal sides, and four right angles", "It has four equal sides, and four right angles"], "parallelogram|square":["four equal sides, and four right angles", "It has four equal sides, and four right angles"], "trapezium|square":["four equal sides, and four right angles", "It has four equal sides, and four right angles"], "trapezium|rectangle":["four right angles", "All four of its angles are 90°"], "trapezium|rhombus":["four equal sides", "All four of its sides are equal"] };
  const WNX = { "rhombus>square":["Its sides are longer", "Longer, but it still leans.", "It is turned round", "Turning it changes nothing."], square:["Its sides are longer", "Longer, but still not the same as each other.", "It is turned round", "Turning it changes nothing."], rectangle:["It is longer", "Longer sides, but the same angles.", "It is turned round", "Turning it changes nothing."], rhombus:["It is bigger", "Bigger, but its sides still don’t match.", "It is turned round", "Turning it changes nothing."], parallelogram:["It is wider", "Wider, but the other two sides still lean different ways.", "Its other two sides are equal", "They can lean in and match, and never be parallel."] };
  const treeS_ = (x, t) => LN(() => upT(x), Object.assign({ tab:true }, t || {})), upT = x => `<div class="st6 up">${UPN[x].map(n => `<span class="sy"><b>✓</b>${n}</span>`).join("")}</div>`;
  function stepsIsa(add, q, R, set){
    const { x, y, yes } = R, W = [`Yes, every ${x} is`, "Only some of them are", "No, none of them are"], ok = yes ? W : [W[1], W[0], W[2]], E = XTR[`${yes ? y : x}|${yes ? x : y}`], X = cap(aN9(x)), Y = aN9(y);
    add("call", "What do you think?", "Decide first. Then we check it.", { ask:ordA(holdA(`Is ${aN9(x)} ${Y}?`, ok), W) });
    add("need", `What ${Y} needs`, "Only what it needs, not everything it can have.", { ask:askD(`What does a quadrilateral need, to be ${Y}?`, [[NEED[y], Yes("that is all.")]].concat(NDW[y]), { ms:700 }), w:[LN(`${cap(Y)} needs: ${NEED[y].charAt(0).toLowerCase() + NEED[y].slice(1)}`, { gate:"need" })] });
    if(yes){
      add("chk", `Check the ${x}`, "", { dur:2200, say:HAS[`${x}>${y}`], tipNow:() => `${X} is ${Y}.${verdict("call", vw(ok.map(z => z.toLowerCase())), "a")}`, w:[LN(`Every ${x} is ${Y}`, { ans:true })] });
      add("rev", "The other way round", `Pull the ${x}, and keep it ${Y}.`, { ask:askD(`Is ${Y} always ${aN9(x)}?`, [[`No: only the ones with ${E[0]}`, Yes(`here is a ${y} that isn’t ${aN9(x)}.`)], ["Yes: they are the same thing", `Pull it, and keep it ${Y}. It doesn’t stay ${aN9(x)}.`], ["No: none of them are", `The ${x} that we started with is one.`]], { ms:3000 }), w:[LN(`Only some ${plur(y)} are ${plur(x)}`, { gate:"rev" })] });
    } else {
      add("chk", `Check ${aN9(x)}`, "", { dur:1600, say:`This one is ${aN9(x)}, and it doesn’t have ${E[0]}. So it isn’t ${Y}.`, tipNow:() => `Not every ${x} is ${Y}.${verdict("call", vw(ok.map(z => z.toLowerCase())), "a")}`, w:[LN(`Only some ${plur(x)} are ${plur(y)}`, { ans:true })] });
      const w = WNX[`${x}>${y}`] || WNX[y]; add("rev", "When is it?", `Pull it until it is ${Y}.`, { ask:askD(`When <b>is</b> ${aN9(x)} ${Y} as well?`, [[`When ${lowF(E[1])}`, Yes(`now it is ${Y}, and it is still ${aN9(x)}.`)], [`When ${lowF(w[0])}`, w[1]], [`When ${lowF(w[2])}`, w[3]]], { ms:3000 }), w:[LN(`${cap(Y)} is always ${aN9(x)}`, { gate:"rev" })] });
    }
    const sp = yes ? x : y; add("fam", "The family", "Go up a line, and it is still true. Each line down adds a fact.", { dur:2600, say:`Start at ${sp}, and go up. ${cap(aN9(sp))} is ${UPN[sp].length > 1 ? listAnd(UPN[sp].slice(1).map(aN9)) : "a quadrilateral"} as well.`, w:[treeS_(sp)] });
    if(set.what) add("whyn", "Why does it work like that?", "Think about facts, not looks.", { ask:askD(sp === "square" ? "Which of the six has the <b>most</b> facts that are always true?" : `${cap(aN9(sp))} has more names than a quadrilateral with nothing marked. Why?`, sp === "square" ? [["The square", Yes("so it has the most names, and there are the fewest kinds of it.")], ["The trapezium", "It needs only one pair of parallel sides. That is all we know."], ["They all have the same", "Look down the list of tests: a square passes them all."]] : [["It has more facts that are always true", Yes("each fact can earn it another name.")], ["It is bigger", "Size has nothing to do with it."], ["It looks tidier", "Names come from facts, not from looks."]]), w:[LN("More facts, more names", { gate:"whyn" })] });
    if(set.tem) add("tem", "Is Sam right?", "Check the facts, not the name.", { ask:askD("Sam says: “A shape has one name. If it is a square, it isn’t a rectangle.” Is he right?", [["No: it has every name whose facts it has", Yes("like a dog, which is also an animal.")], ["Yes: the special name replaces the others", "It is the name that says the most. The others are still true."]]), w:[LN("One shape, many names", { gate:"tem" })] });
    add("live", "Explore", "Pull any corner, and watch its names.", liveS());
  }
  const ASN = { a:"Always", s:"Sometimes", n:"Never" };
  const AD = [
    { y:["square", sqQ(5)], x:["rhombus", rhQ(5, 62)], w:["What does a rhombus need, to be a square too?", ["One right angle", "its sides are equal already, so all four angles are 90°."], ["To stand flat on one side", "Turning it changes nothing."], ["Longer sides", "Longer, but it still leans."]], b:["A square is a rhombus.", "a", "it has four equal sides."] },
    { h:["square", sqQ(5)], tour:[turnQ(sqQ(5), 0), turnQ(sqQ(3.6), 0), turnQ(sqQ(6), 0)], w:["Why is it always true?", ["A rhombus needs four equal sides, and a square has them", "its right angles don’t matter."], ["A rhombus is a square that leans", "A rhombus doesn’t have to lean."], ["Both have four corners", "So does a kite, and not every kite is a rhombus."]], b:["A rhombus is a square.", "s", "only when it has a right angle."] },
    { h:["rectangle", reQ(7, 4)], tour:[reQ(7, 4), reQ(3.6, 6), reQ(8, 3)], w:["Why is it always true?", ["Its opposite sides are parallel", "two sides at 90° to the same side go the same way."], ["Its diagonals are equal", "True, but a parallelogram doesn’t need that."], ["It has right angles, and so do all parallelograms", "A parallelogram can lean over."]], b:["A parallelogram is a rectangle.", "s", "only when it has a right angle."] },
    { y:["parallelogram", paQ(6.6, 4.4, 64)], x:["trapezium", trQ(7.8, 4.2, 4, 1.2)], w:["What does a trapezium need, to be a parallelogram too?", ["A second pair of parallel sides", "two pairs is what makes a parallelogram."], ["Two equal sides that lean in", "They match, but they aren’t parallel."], ["A right angle", "It can have one, and still have only one pair of parallel sides."]], b:["A parallelogram is a trapezium.", "a", "it has at least one pair of parallel sides."] },
    { y:["rhombus", kiQ(2.9, 4, 4)], x:["kite", kiQ(2.9, 5, 2)], w:["What does a kite need, to be a rhombus too?", ["Both pairs of equal sides the same length", "then all four sides are equal."], ["A right angle", "It can have one, and still be only a kite."], ["Equal diagonals", "It can have them, and still be only a kite."]], b:["A rhombus is a kite.", "a", "it has two pairs of equal sides, next to each other."] },
    { y:["square", sqQ(5)], x:["rectangle", reQ(7.4, 4)], sy:", so it is a rhombus too.", w:["When is a rectangle a rhombus too?", ["When its four sides are equal: a square", "four right angles and four equal sides."], ["When it leans over", "Then it isn’t a rectangle any more."], ["When it is turned round", "Turning it changes nothing."]], b:["A rhombus is a rectangle.", "s", "only when it has right angles: a square again."] },
    { y:["rhombus", kiQ(2.9, 4, 4)], x:["kite", kiQ(2.9, 5, 2)], sy:", so it has parallel sides.", w:["When does a kite have parallel sides?", ["Only when all four sides are equal: a rhombus", "then its opposite sides are parallel."], ["When it has a right angle", "It can have one, and still have no parallel sides."], ["Every kite has a pair", "This one doesn’t. Carry its sides on, and they meet."]], b:["A trapezium is a kite.", "s", "only when it is a rhombus."] },
    { y:["rectangle", reQ(7, 4.4)], x:["parallelogram", paQ(7, 4.4, 60)], sy:", and its diagonals are equal.", w:["When are its diagonals equal?", ["When it has a right angle: a rectangle", "then it folds down the middle, one diagonal onto the other."], ["When its sides are all equal", "A leaning rhombus has one long diagonal and one short one."], ["When it is longer", "Leaning over is what makes them different."]], b:["A parallelogram has diagonals that bisect each other.", "a", "turn it halfway round, and it fits."] },
    { h:["kite", kiQ(2.8, 5, 1.9)], tour:[kiQ(2.8, 5, 1.9), kiQ(3.6, 3, 2.4), kiQ(1.9, 5.4, 1.4)], w:["Why is it always true?", ["Fold it along AC, and the two halves match", "so the two angles at the crossing match, and each one is 90°."], ["Its diagonals are equal", "They don’t have to be."], ["It has right angles in its corners", "It doesn’t need any."]], b:["A shape whose diagonals cross at 90° is a kite.", "s", "one of them has to be cut in half as well."] },
    { y:["trapezium", trQ(8, 4, 4.4, 2)], x:["trapezium", trQ(8, 4, 4.4, .4)], w:["When are its diagonals equal?", ["When its other two sides are equal", "then it folds in half down the middle."], ["When it is taller", "Leaning over is what makes them different."], ["When it has one right angle", "Then one diagonal is longer than the other, or it is a rectangle."]], b:["A rectangle has equal diagonals.", "a", "it folds down the middle, one onto the other."] },
    { h:["parallelogram", paQ(6.6, 4.4, 66)], tour:[paQ(6.6, 4.4, 66), paQ(6.6, 4.4, 80), reQ(6.6, 4.4)], w:["Why is it never true?", ["Make one angle 90°, and the other three are 90° as well", "so it has none, or all four."], ["Parallelograms can’t have right angles", "They can: a rectangle is a parallelogram."], ["Only squares have right angles", "So do rectangles, and some kites and trapeziums."]], b:["A kite has exactly one right angle.", "s", "make the angle at A 90°, and pull C up or down."] },
    { h:["rectangle", reQ(7.4, 4)], tour:[reQ(7.4, 4), reQ(3.6, 6.4), reQ(8.4, 2.8)], w:["Why is it never true?", ["Fold it down the middle, and one lands on the other", "so they are always equal."], ["Rectangles aren’t long enough", "Long or short, they are equal."], ["Its diagonals cross at 90°", "Only when it is a square."]], b:["A rectangle’s diagonals cross at 90°.", "s", "only when it is a square."] },
    { h:["rhombus", rhQ(5.2, 62)], tour:[rhQ(5.2, 62), rhQ(5.2, 110), rhQ(5.2, 44)], w:["Why is it never true?", ["Four equal sides is what makes it a rhombus", "with two lengths, it is something else."], ["A rhombus has to be small", "Nothing is said about its size."], ["Its angles are all equal", "They don’t have to be. This is about its sides."]], b:["A rhombus has two different angle sizes.", "s", "unless it is a square, with four of 90°."] },
    { h:["trapezium", trQ(7.6, 4.4, 4.2, 0)], tour:[trQ(7.6, 4.4, 4.2, 0), trQ(7.6, 6, 4.2, 0), trQ(7.6, 7.6, 4.2, 0)], w:["Why is it never true?", ["Make three of them 90°, and the last one is 90° as well", "then it is a rectangle, with four."], ["A trapezium can’t have right angles", "It can: this one has two."], ["Three right angles only fit in a triangle", "A triangle can’t even have two."]], b:["A trapezium has exactly two right angles.", "s", "when one of the other sides is at 90° to the parallel ones."] }
  ];
  function stepsAsn(add, q, R, set){
    const a = R.a, D = AD[q.c], L = ["a", "s", "n"], ok = L.indexOf(a.r), W = [ASN[a.r]].concat(L.filter(x => x !== a.r).map(x => ASN[x])), b = D.b, vb = { a:"Always", s:"Sometimes", n:"Never" };
    add("call", "Always, sometimes or never?", "Try to think of one that is, and one that isn’t.", { ask:ordA(holdA(`“${a.t}”`, W), ["Always", "Sometimes", "Never"]) });
    add("show", a.r === "s" ? "One that is, and one that isn’t" : "Try to break it", "", { dur:a.r === "s" ? 3600 : 4400, lin:.06, say:a.r === "s" ? (D.y[0] === D.x[0] ? "It is true of this one now, and it wasn’t true before." : `This one is ${aN9(D.x[0])}. Now it is ${aN9(D.y[0])} as well${D.sy || "."}`) : a.r === "a" ? `Change it, and keep it ${aN9(a.z)}. It is true every time.` : `Change it, and keep it ${aN9(a.z)}. It is never true.`, tipNow:() => `${ASN[a.r]}.${verdict("call", vw(W.map(x => x.toLowerCase())), "a")}`, w:[LN(`“${a.t}”`), LN(ASN[a.r], { ans:true, end:true })] });
    add("why", "Say why", "A reason, not another picture.", { ask:askD(D.w[0], [[D.w[1][0], Yes(D.w[1][1])], D.w[2], D.w[3]]) });
    add("turnB", q.c === 7 || q.c > 8 ? "Another one" : "Turn it round", q.c === 7 || q.c > 8 ? "Always, sometimes or never?" : "The other way round can have a different answer.", { ask:ordA(askD(`“${b[0]}”`, [[vb[b[1]], Yes(b[2])]].concat(L.filter(x => x !== b[1]).map(x => [vb[x], x === "n" ? "Try to find one that is." : x === "a" ? "Try to find one that isn’t." : `Try to find one that isn’t. ${cap(b[2])}`]))), ["Always", "Sometimes", "Never"]), w:[LN(`“${b[0]}” ${vb[b[1]]}`, { gate:"turnB" })] });
    add("live", "Explore", "Pull any corner, and watch its names.", liveS());
  }
  const BW = [
    { w:["Square", "Rhombus, but not a square", "Rectangle, but not a square"], a:"four right angles", b:"four equal sides", y:["Why does it have to be a square?", ["Four right angles and four equal sides is what a square is", "that is all a square needs."], ["They look alike", "Names come from facts, not from looks."], ["Its diagonals cross", "Every convex quadrilateral’s diagonals cross."]] },
    { w:["Rhombus", "Rectangle", "Kite, but not a rhombus"], a:"two pairs of equal sides, next to each other", b:"its opposite sides equal", y:["Why does it have to be a rhombus?", ["Next to each other equal, and opposite equal: so all four are equal", "each side matches the next one, all the way round."], ["Kites and parallelograms both lean", "Leaning isn’t a fact about either of them."], ["It has a right angle", "Nothing says so."]] },
    { w:["Square", "Rhombus, but not a square", "Rectangle, but not a square"], a:"two pairs of equal sides, next to each other", b:"four right angles, and opposite sides equal", y:["Why does it have to be a square?", ["Its sides are all equal, and its angles are all 90°", "next to each other equal, and opposite equal: so all four are equal."], ["A kite with right angles is always a square", "A kite can have one or two right angles, and not be a square."], ["Its diagonals are equal", "A kite can have equal diagonals, and not be a square."]] },
    { w:["Rhombus", "Rectangle", "Kite, but not a rhombus"], a:"two pairs of equal sides, next to each other", b:"at least one pair of parallel sides", y:["Fold it along AC. Why must all four sides be equal?", [`${nw("∠BAC = ∠DAC")} in the fold, and ${nw("∠BAC = ∠DCA")} because ${nw("AB ∥ DC")}`, "so triangle DAC has two equal angles, and DA = DC."], ["All kites have four equal sides", "Only two pairs. The pairs can be different."], ["It has a right angle", "Nothing says so."]] }
  ];
  function stepsBoth(add, q, R, set){
    const { a, b, z } = R.b, D = BW[q.c], W = D.w;
    add("call", "Two names at once", "It has to keep the facts of both.", { ask:holdA(`A shape is ${aN9(a)} <b>and</b> ${aN9(b)}. What must it be?`, W), w:[LN(`${cap(a)}: ${D.a}`), LN(`${cap(b)}: ${D.b}`)] });
    add("show", "Keep both, and pull", "", { dur:4600, lin:.06, say:`Start with ${aN9(a)}. Make it ${aN9(b)} as well, and it is ${aN9(z)}. Whatever else you change, it stays one.`, tipNow:() => `${cap(aN9(z))}.${verdict("call", vw(W.map(x => x.toLowerCase())), "a")}`, w:[LN(`Both: ${aN9(z)}`, { ans:true, end:true })] });
    add("why", "Say why", "Put the two sets of facts together.", { ask:askD(D.y[0], [[D.y[1][0], Yes(D.y[1][1])], D.y[2], D.y[3]]) });
    add("fam", "Find it in the family", "Go down from both names, to where the lines meet.", { dur:2600, say:`Go down from ${a}, and down from ${b}. The first place where they meet is ${z}.`, w:[treeS_(z)] });
    add("live", "Explore", "Pull any corner, and watch its names.", liveS());
  }
  const EVN = { square:6, rhombus:4, rectangle:3, parallelogram:2 }, EVM = { square:{ t:[1, 1, 1, 1], box:[0] }, rhombus:{ t:[1, 1, 1, 1] }, rectangle:{ box:[0, 1, 2, 3] }, parallelogram:{ ar:[1, 2, 1, 2] } }, EVT = { square:"four equal sides, and a right angle", rhombus:"four equal sides", rectangle:"four right angles", parallelogram:"two pairs of parallel sides" };
  const EVX = { rhombus:["rectangle", "No right angle is marked. It could be, but it doesn’t have to be."], rectangle:["rhombus", "Nothing says that its sides are equal. It could be, but it doesn’t have to be."], parallelogram:["rectangle", "No right angle is marked. It could be, but it doesn’t have to be."] };
  function stepsEvery(add, q, R, set){
    const z = R.z, k = EVN[z];
    add("tick", "Every name it has", "Only the names that are certain.", { dur:900, side:nameCard, sideKey:"tick", hands:true, w:[SENT(`Marked: ${EVT[z]}.`)] });
    add("chk", "Check the list", "", { dur:2600, say:`These ${k === 6 ? "six" : k}: ${listAnd(UPN[z])}.`, tipNow:() => { const K = needTick(), ok = QN.filter(n => K.includes(n) === UPN[z].includes(n)).length; return K.length ? `You had ${ok} of the 6 right.` : `${k} of the 6 are certain.`; }, w:[LN(stateT(Object.fromEntries(QN.map(n => [n, UPN[z].includes(n) ? "y" : "m"]))), { tab:true }), LN(`${k} names for certain`, { ans:true })] });
    if(EVX[z]) add("not", "Why not that one?", `What about ${EVX[z][0]}?`, { ask:askD(`Why isn’t <b>${EVX[z][0]}</b> certain?`, [["Its marks don’t give it everything that name needs", Yes(EVX[z][1].replace(/^./, c => c.toLowerCase()))], [`${cap(aN9(z))} can never be ${aN9(EVX[z][0])}`, "It can. A square is both."], ["It doesn’t look like one", "Names come from facts, not from looks."]]) });
    else add("not", "How can it have six?", "Go through the lists.", { ask:askD("Why does a square have all six names?", [["It has every fact that each of them needs", Yes("equal sides, right angles and parallel sides: it has them all.")], ["It is the smallest", "Size has nothing to do with it."], ["Every quadrilateral has all six", "A kite that isn’t a rhombus has only one of them."]]) });
    add("most", "Which name says the most?", "One name can carry all the others.", { ask:askD("You can tell someone only <b>one</b> name. Which one says the most?", [[cap(z), Yes(z === "square" ? "the other five follow from it." : "the others follow from it.")]].concat(UPN[z].filter(n => n !== z).slice(-2).map(n => [cap(n), `True, but not every ${n} is ${aN9(z)}.`]), z === "parallelogram" ? [["Quadrilateral", "True, but that is any shape with four sides."]] : [])), w:[LN(`${cap(z)} says the most`, { gate:"most" })] });
    add("live", "Explore", "Pull any corner, and watch its names.", liveS());
  }


  /* =====================================================================
     THE PICTURES. One function for each kind of question: k = the step, G.e = how far it has gone. It says what the picture is (st), and drawS draws it
     ===================================================================== */
  /* what an answer did, 0 to 1. On the way into its step, or back out of it, it comes and goes with the step */
  const rvE = (k, id) => rv(k, id) * (k === IDX[id] ? G.e : 1), at01 = (k, id, a, b) => !atS(k, id) ? 0 : isS(k, id) ? seg(G.e, a || 0, b == null ? 1 : b) : 1;
  const PINK = TRC.ob, foldF = f => f <= 0 || f >= 1 ? 0 : f < .42 ? ease(f / .42) : f < .58 ? 1 : 1 - ease((f - .58) / .42);
  const winQ = (L, m) => tiltW(L.map(P => [P, 0]), m == null ? .16 : m), lerpP = (P, Q, t) => P.map((p, i) => lerp2(p, Q[i], t));
  /* from one shape to the next, with a rest at each. n: is it resting (0 to 1), i: at which one */
  /* C: clues that have to stay true on the way. at: the last stop that it has reached */
  function tour(e, L, C){ const n = L.length - 1; if(n < 1 || e <= 0) return { P:L[0], i:0, n:1, at:0 }; if(e >= 1) return { P:L[n], i:n, n:1, at:n }; const z = e * n, i = Math.floor(z), f = clamp((z - i) / .68, 0, 1), t = ease(f), P = f <= 0 ? L[i] : f >= 1 ? L[i + 1] : mixQ(L[i], L[i + 1], t); return { P:C && f > 0 && f < 1 ? fixC(P, C) : P, i:t < .5 ? i : i + 1, n:f <= 0 || f >= 1 ? 1 : t < .5 ? .85 * (1 - seg(t, 0, .12)) : .85 * seg(t, .88, 1), at:f >= 1 ? i + 1 : i }; }
  /* marks put together: equal sides that share a side are all equal */
  function mgT(a, b){ if(!a) return b && b.slice(); if(!b) return a.slice(); const g = [0, 1, 2, 3], root = i => g[i] === i ? i : root(g[i]); [a, b].forEach(t => [0, 1, 2, 3].forEach(i => [0, 1, 2, 3].forEach(j => { if(t[i] && t[i] === t[j]) g[root(Math.max(i, j))] = root(Math.min(i, j)); }))); const L = {}, o = [0, 0, 0, 0]; let c = 0; [0, 1, 2, 3].forEach(i => { const r = root(i); if(g.filter((_, j) => root(j) === r).length > 1){ if(!L[r]) L[r] = ++c; o[i] = L[r]; } }); return o; }
  function addM(st, m){ if(!m) return st; if(m.t) st.t = mgT(st.t, m.t); if(m.ar) st.ar = st.ar ? st.ar.map((x, i) => x || m.ar[i]) : m.ar.slice(); if(m.box) st.box = [...new Set((st.box || []).concat(m.box))]; if(m.a) st.a = m.a.slice(); if(m.dg) st.dg = st.dg ? st.dg.map((x, i) => Math.max(x, m.dg[i])) : m.dg.slice(); if(m.dt) st.dt = mgT(st.dt, m.dt); if(m.db) st.db = 1; if(m.dh) st.dh = st.dh ? st.dh.map((x, i) => x || m.dh[i]) : m.dh.slice(); if(m.de) st.de = 1; if(st.de){ if(st.dt && st.dt[0] && st.dt[0] === st.dt[2] && st.dt[1] && st.dt[1] === st.dt[3]){ st.dt = [1, 1, 1, 1]; st.dw = 0; } else st.dw = 1; } if(m.dw) st.dw = 1; return st; }

  /* ---------------- the family: a line up is still true, a line down adds a fact ---------------- */
  const TNO = { quadrilateral:[.46, 0], trapezium:[.18, .25], kite:[.84, .25], parallelogram:[.18, .5], rectangle:[.16, .75], rhombus:[.76, .75], square:[.46, 1] }, TED = [["quadrilateral", "trapezium", "one pair ∥"], ["quadrilateral", "kite", "two pairs equal"], ["trapezium", "parallelogram", "both pairs ∥"], ["parallelogram", "rectangle", "a right angle"], ["parallelogram", "rhombus", "all sides equal"], ["kite", "rhombus", "all sides equal"], ["rectangle", "square", "all sides equal"], ["rhombus", "square", "a right angle"]];
  function treeS(sp, b, o){
    const u = G.u, nh = clamp(b.h * .105, 21, 38), nw_ = clamp(b.w * .27, 92, 170), fs = Math.min(nh * .5, nw_ / 8.4, u * 1.05), lit = new Set((o.lit || []).concat(["quadrilateral"])), W = Math.min(b.w - nw_ - 8, 560), x0 = b.x + (b.w - W) / 2, H = Math.min(b.h - nh - 10, 470), y0 = b.y + nh / 2 + 5 + (b.h - nh - 10 - H) / 2, at = n => [x0 + TNO[n][0] * W, y0 + TNO[n][1] * H], lab = W > 330; let e = "";
    TED.forEach(([p, q]) => { const a = at(p), c = at(q), on = lit.has(p) && lit.has(q); e += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="${on ? "#2563eb" : "#cbd5e1"}" stroke-width="${on ? 3.4 : 2}"/>`; });
    const par = t => W > 410 ? t.replace("∥", "parallel") : t; if(lab) TED.forEach(([p, q, t]) => { const a = at(p), c = at(q), w = par(t).length * fs * .8 * .56 + fs * .5; e += `<rect x="${f1((a[0] + c[0] - w) / 2)}" y="${f1((a[1] + c[1]) / 2 - fs * .56)}" width="${f1(w)}" height="${f1(fs * 1.12)}" rx="${f1(fs * .4)}" fill="#fff"/>`; });
    sp.push(rawS("tre", e, { z:0, o:o.o }));
    if(lab) TED.forEach(([p, q, t], i) => { const a = at(p), c = at(q), on = lit.has(p) && lit.has(q), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; sp.push(txS("trl" + i, m[0], m[1] + fs * .3, par(t), { cls:"ui", fs:fs * .8, c:on ? "#1e40af" : COL.muted, o:o.o, fix:true, own:true, z:1 })); });
    Object.keys(TNO).forEach(n => { const p = at(n), cur = o.cur === n, on = lit.has(n), fr = o.from && o.from.includes(n); sp.push(rawS("tr" + n, `<rect x="${f1(p[0] - nw_ / 2)}" y="${f1(p[1] - nh / 2)}" width="${f1(nw_)}" height="${f1(nh)}" rx="${f1(nh / 2)}" fill="${cur ? "#2563eb" : on ? "#dbeafe" : "#fff"}" stroke="${cur ? "#1d4ed8" : fr ? "#c2410c" : on ? "#60a5fa" : "#cbd5e1"}" stroke-width="${cur || fr ? 3 : 1.8}"/>`, { z:2, o:o.o }), txS("trn" + n, p[0], p[1] + fs * .35, cap(n), { cls:"ui", fs, c:cur ? "#fff" : on ? "#1e40af" : COL.line, o:o.o, fix:true, own:true, halo:false, z:3 })); });
  }

  /* ---------------- six small shapes ---------------- */
  function gridS(sp, b, o){
    const cw = b.w / 3, ch = b.h / 2, u0 = G.u, fs = Math.min(u0 * .92, cw / 8.6); G.cells = [];
    SIX.forEach((z, i) => {
      const x = b.x + (i % 3) * cw, y = b.y + Math.floor(i / 3) * ch, g = Math.min(cw, ch) * .035, sel = o.sel.includes(z), r = o.r ? clamp(o.r * 7 - i * .9, 0, 1) : 0, ok = FQ[o.f].y.includes(z); G.cells.push({ z, x0:x, x1:x + cw, y0:y, y1:y + ch });
      const bg = r > 0 ? ok ? "#ecfdf5" : "#fff" : sel ? "#f5f3ff" : "#fff", bc = r > 0 ? ok ? "#22c55e" : "#e2e8f0" : sel ? TRC.eq : "#e2e8f0"; sp.push(rawS("gc" + i, `<rect x="${f1(x + g)}" y="${f1(y + g)}" width="${f1(cw - 2 * g)}" height="${f1(ch - 2 * g)}" rx="${f1(u0 * .7)}" fill="${bg}" stroke="${bc}" stroke-width="${sel || r > 0 && ok ? 3 : 1.8}"/>`, { z:0, o:o.o }));
      const V = viewIn({ x:x + cw * .1, y:y + ch * .1, w:cw * .8, h:ch * .62 }, tiltW([[SH[z][0], 0]], .02)), q = SH[z][0].map(V.pt), dg = ["deq", "dpp", "bis", "dan"].includes(o.f); G.u = Math.max(8, Math.min(cw, ch) * .085); quadS(sp, "g" + i, q, Object.assign({ o:o.o, fill:"#f8fafc" }, dg ? { dg:[1, 1] } : {}, r > .5 && ok ? FMC[o.f] : {})); G.u = u0;
      sp.push(txS("gn" + i, x + cw / 2, y + ch * .9, z, { cls:"ui", fs, c:COL.line, fix:true, own:true, halo:false, o:o.o, z:3 }));
      if(sel || r > .3){ const q2 = [x + cw - g - u0 * 1.05, y + g + u0 * 1.05], rr = u0 * .72, t = r > .3, c = t ? ok ? "#16a34a" : "#94a3b8" : TRC.eq; sp.push(rawS("gt" + i, `<circle cx="${f1(q2[0])}" cy="${f1(q2[1])}" r="${f1(rr)}" fill="${c}"/><path d="${t && !ok ? `M${f1(q2[0] - rr * .36)} ${f1(q2[1] - rr * .36)}L${f1(q2[0] + rr * .36)} ${f1(q2[1] + rr * .36)}M${f1(q2[0] + rr * .36)} ${f1(q2[1] - rr * .36)}L${f1(q2[0] - rr * .36)} ${f1(q2[1] + rr * .36)}` : `M${f1(q2[0] - rr * .45)} ${f1(q2[1])}L${f1(q2[0] - rr * .1)} ${f1(q2[1] + rr * .38)}L${f1(q2[0] + rr * .48)} ${f1(q2[1] - rr * .36)}`}" stroke="#fff" stroke-width="${f1(rr * .24)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, { z:4, o:o.o })); }
    });
  }
  const FMC = { par:{ ar:[1, 2, 1, 2] }, eqo:{ t:[1, 2, 1, 2] }, all:{ t:[1, 1, 1, 1] }, ang:{ a:[1, 2, 1, 2] }, ra:{ box:[0, 1, 2, 3] }, bis:{ dg:[1, 1], dt:[1, 2, 1, 2] }, deq:{ dg:[1, 1], dt:[1, 1, 1, 1] }, dpp:{ dg:[1, 1], db:1 }, dan:{ dg:[1, 1], dh:[1, 1, 1, 1] } };

  /* ---------------- four dots, and the three ways to join them ---------------- */
  const WAYS = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 1, 3, 2]];
  function penS(sp, key, pts, t, o){ const n = pts.length - 1, z = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(z)), L = pts.slice(0, i + 1).concat([lerp2(pts[i], pts[i + 1], z - i)]); if(t <= 0) return null; sp.push(plS(key, L, o && o.c || COL.start, { sw:Math.max(3.2, G.u * .26), z:2, o:o && o.o == null ? 1 : o ? o.o : 1 })); return L[L.length - 1]; }
  function dotsS(sp, key, q, o){ q.forEach((p, i) => { sp.push(dotS(key + "d" + i, p, o.c && o.c[i] || TRC.edge, G.u * .36, { o:o.o })); const c = mean4(q), v = dirP(c, p), z = G.u * 1.15, near = dist(c, p) < G.u * 2.4; sp.push(txS(key + "l" + i, p[0] + v[0] * z, p[1] + v[1] * z + G.u * .4, "ABCD"[i], { fs:G.u * 1.1, o:o.o, pri:8, z:4, alts:[[1, 0], [-1, 0], [0, -1], [0, 1]].map(w => ({ x:p[0] + w[0] * z, y:p[1] + w[1] * z + G.u * .4, pen:near ? 0 : 2 })) })); }); }
  function threeS(sp, b, st){
    const u0 = G.u, cw = b.w / 3; WAYS.forEach((w, i) => { const t = clamp(st.t * 3 - i, 0, 1), x = b.x + cw * i, V = viewIn({ x:x + cw * .12, y:b.y + b.h * .14, w:cw * .76, h:b.h * .56 }, tiltW([[st.P, 0]], .06)), q = st.P.map(V.pt), pts = w.concat([w[0]]).map(j => q[j]), bad = t >= 1 && shapeQ(w.map(j => st.P[j])).k === "x"; G.u = clamp(cw / 13, 8.5, u0); if(t >= 1) sp.push(pgS("3f" + i, w.map(j => q[j]), { fill:bad ? "#fff1f2" : "#ecfdf5", c:"none", sw:0, z:0, o:st.o })); const p = penS(sp, "3p" + i, pts, t, { c:bad ? "#e11d48" : t >= 1 ? COL.ans : COL.start, o:st.o }); dotsS(sp, "3" + i, q, { o:st.o }); if(p && t < 1) sp.push(dotS("3k" + i, p, COL.start, G.u * .5)); const fs = clamp(cw / 9, 10, u0 * 1.1); sp.push(txS("3n" + i, x + cw / 2, b.y + b.h * .82, w.map(j => "ABCD"[j]).join(""), { fs:fs * 1.15, o:t > 0 ? st.o : 0, fix:true, own:true, z:3 }), txS("3v" + i, x + cw / 2, b.y + b.h * .82 + fs * 1.4, t >= 1 ? bad ? "sides cross" : "it works" : "", { cls:"ui", fs, c:bad ? "#be123c" : COL.ans, o:st.o, fix:true, own:true, z:3 })); G.u = u0; });
  }
  /* words in the middle of the board, made to fit */
  function wordsS(sp, b, L, o){ const u = G.u; let fs = u * 1.5; const w = Math.max(...L.map(t => txW(t, 1, "ui"))); fs = Math.min(fs, (b.w - u) / w, b.h / (L.length * 1.9 + 1)); L.forEach((t, i) => sp.push(txS("wd" + i, b.x + b.w / 2, b.y + b.h / 2 + (i - (L.length - 1) / 2) * fs * 1.8 + fs * .35, t, { cls:"ui", fs, c:COL.line, o, fix:true, own:true, z:2 }))); }

  function drawS(sp, k, b0, st){
    if(G.card){ st.tag = null; st.room = 0; } const u = G.u, b = st.room ? { x:b0.x, y:b0.y, w:b0.w, h:b0.h - u * 2 } : b0; G.M = null;
    if(st.grid && st.grid.o !== 0){ gridS(sp, b, Object.assign({ sel:[], o:1 }, st.grid)); } else G.cells = null;
    if(st.three && st.three.o > 0) threeS(sp, b, st.three);
    if(st.tree && st.tree.o > 0) treeS(sp, b, st.tree);
    if(st.words && st.wo > 0) wordsS(sp, b, st.words, st.wo);
    if(!st.P) return;
    const V = G.V = viewIn(b, st.win), T = p => V.pt(p), q = st.P.map(T), o = st.o == null ? 1 : st.o; if(o <= 0) return;
    if(st.ghost) sp.push(pgS("gh", st.ghost.map(T), { c:COL.soft, sw:2, dash:"7 6", o:st.ghostO == null ? o : st.ghostO, z:1 }));
    if(st.dots) dotsS(sp, "dt", q, { o, c:st.dotC }); else G.M = quadS(sp, "Q", q, Object.assign({ n:"ABCD" }, st, { o }));
    if(st.dw){ [[0, 2], [1, 3]].forEach(([a, c], i) => markS(sp, "dw" + i, q[a], q[c], 1, { at:.26, o })); }
    if(st.mdeg && G.M){ const f = dOf(st.P), i = f.f <= 90 ? 0 : 1, h0 = hdS(G.M, q[i]), h1 = hdS(G.M, q[i + 1]), d = ((h1 - h0) % 360 + 360) % 360, r2 = u * 1.5, at = z => { const p = onS(G.M, h0 + d / 2 + z, r2 + u * 1.3); return { x:p[0], y:p[1] + u * .35 }; }; sp.push(rawS("mda", `<path d="${arcQ(G.M, h0, d, r2)}" fill="none" stroke="${PINK}" stroke-width="${f1(Math.max(2.2, u * .16))}"/>`, { z:2, o }), txS("mdt", at(0).x, at(0).y, st.mdeg, { c:PINK, o, pri:7, z:3, alts:[at(12), at(-12)] })); }
    if(st.hl && G.M){ const h = fxQ(st.P).half, e = dirP(q[0], q[2]), v = [-e[1], e[0]]; [[0, h[0]], [2, h[2]]].forEach(([i, l]) => { const m = lerp2(G.M, q[i], .36), w = txW(cmT(l), u), of = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * u * .45 + u * .45, at = z => ({ x:m[0] + v[0] * of * z, y:m[1] + v[1] * of * z + u * .35 }); sp.push(txS("hl" + i, at(1).x, at(1).y, cmT(l), { c:COL.start, o, pri:6, z:3, alts:[at(-1)] })); }); }
    if(st.pen) { const p = penS(sp, "pen", st.pen.o.map(i => q[i]), st.pen.t, { c:st.pen.c, o:st.pen.op }); if(p && st.pen.t < 1) sp.push(dotS("penD", p, COL.start, u * .5)); }
    /* a copy on tracing paper: it carries its letters with it, so you can see what landed where */
    if(st.copy && st.copy.o > 0){ const z = st.copy.P.map(T), c = mean4(z); sp.push(pgS("cp", z, { fill:"rgba(139,92,246,.2)", c:TRC.eq, sw:Math.max(2.6, u * .18), z:3, o:o * st.copy.o })); z.forEach((p, i) => { const v = dirP(p, c); sp.push(txS("cl" + i, p[0] + v[0] * u * 1.5, p[1] + v[1] * u * 1.5 + u * .35, "ABCD"[i], { fs:u * .92, c:TRC.eq, o:o * st.copy.o, fix:true, own:true, z:4 })); }); sp.push(dotS("cpin", T(st.copy.c || [0, 0]), TRC.eq, u * .26, { z:4, o:o * st.copy.o })); }
    if(st.fold && st.fold.f > .001){ const [a, c] = st.fold.line.map(T), d = dirP(a, c), w = Math.cos(Math.PI * st.fold.f), mv = p => { const s = T(p), t = (s[0] - a[0]) * d[0] + (s[1] - a[1]) * d[1], m = [a[0] + d[0] * t, a[1] + d[1] * t]; return [m[0] + (s[0] - m[0]) * w, m[1] + (s[1] - m[1]) * w]; }, pts = st.fold.pts.map(mv), cc = pts.reduce((x, y) => [x[0] + y[0] / pts.length, x[1] + y[1] / pts.length], [0, 0]); sp.push(pgS("fd", pts, { fill:"#ddd6fe", c:TRC.eq, sw:2.6, o:o * (st.fold.o == null ? .92 : st.fold.o), z:3 })); (st.fold.n || []).forEach(([l, p]) => { const s = mv(p), v = dirP(s, cc); sp.push(txS("fl" + l, s[0] + v[0] * u * 1.35, s[1] + v[1] * u * 1.35 + u * .35, l, { fs:u * .92, c:TRC.eq, o, fix:true, own:true, z:4 })); }); if(st.fold.dl) st.fold.dl.forEach(([p, r], i) => sp.push(lnS("fdl" + i, mv(p), mv(r), COL.start, { sw:Math.max(2.4, u * .16), z:4, o }))); }
    if(st.axis > 0){ const [a, c] = st.axisL.map(T), d = dirP(a, c), g = u * 1.3; sp.push(lnS("ax", [a[0] - d[0] * g, a[1] - d[1] * g], [c[0] + d[0] * g, c[1] + d[1] * g], TRC.eq, { sw:2.2, dash:"7 6", o:o * st.axis, z:2 })); }
    if(st.seg){ const [p, r] = st.seg.p.map(T); sp.push(lnS("sgm", p, r, TRC.eq, { sw:Math.max(5, u * .4), z:3, o:o * (st.seg.o == null ? 1 : st.seg.o) })); }
    if(st.tag){ sp.push(txS("tag", b0.x + b0.w / 2, b0.y + b0.h - u * .55, st.tag, { cls:"ui", fs:Math.min(u * 1.25, b0.w / (st.tag.length * .62)), c:COL.start, o:o * (st.tagO == null ? 1 : st.tagO), fix:true, own:true, z:3 })); }
    if(st.hd){ G.hd = {}; st.hd.forEach(i => { G.hd[i] = q[i]; sp.push(hdlS("h" + i, q[i], TRC.eq, u * .56)); }); }
    if(ST[k] && isS(k, "opp") && ST[k].ask.board) G.hits = [["a", 2], ["b", 1], ["c", 3]].map(([id, i]) => ({ v:id, pts:S4[i].map(x => q[x]) }));
  }

  /* ---------------- tab 1 ---------------- */
  const col4 = (L, c) => [0, 1, 2, 3].map(i => L.includes(i) ? c : null);
  function pRound(k){
    const R = S.R, P = R.P, st = { P, n:R.n, win:winQ([P], .14) }, nm = rvE(k, "name"), bw = rvE(k, "bow"), op = rvE(k, "opp"), oa = rvE(k, "opa"), dg = rvE(k, "diag");
    if(isS(k, "name") && nm > 0) st.pen = { o:[0, 1, 2, 3, 0], t:nm }; if(isS(k, "bow") && bw > 0) st.pen = { o:[0, 2, 1, 3, 0], t:bw, c:"#e11d48" };
    if(isS(k, "opp")){ st.sc = col4(op > 0 ? [0, 2] : [0], COL.tealD); st.hs = op > .5 ? [0, 2] : [0]; } if(isS(k, "opa")) st.ac = col4(oa > .5 ? [1, 3] : [1], COL.tealD); if(dg > 0){ st.dg = [1, 1]; st.dgt = [seg(dg, 0, .5), seg(dg, .5, 1)]; } return st;
  }
  const pushAt = (R, t) => R.P.map((p, i) => i === 2 ? lerp2(p, R.C, t) : p);
  function pPush(k){
    const R = S.R, e = !atS(k, "push") ? 0 : isS(k, "push") ? ease(seg(G.e, .08, .92)) : 1, P = pushAt(R, e), st = { P, n:R.n, win:winQ([R.P], .14), dg:[0, k === 0 ? 0 : 1] }, s = shapeQ(P), a = Math.round(turnA(P, 2)), out = s.k === "n", g = rvE(k, "ang");
    if(e > 0){ st.ghost = R.P; st.ghostO = Math.min(1, e * 4) * .8; } if(out || s.k === "f"){ st.dc = [null, PINK]; st.dd = [0, 1]; } if(isS(k, "push") && e > 0){ st.al = ["", "", `${a}°`, ""]; } if(atS(k, "ang")){ st.al = ["", "", `${a}°`, ""]; if(isS(k, "ang") && g <= 0) st.al = null; st.ac = g > 0 ? col4([2], PINK) : null; } if(atS(k, "tell")) st.dg = [1, 1]; return st;
  }
  function pCvx(k){
    const R = S.R, v = R.v, P0 = R.P, c = rvE(k, "crn"), f = rvE(k, "flat"), d = at01(k, "dia"), o = (v + 1) % 2, a = P0[(v + 3) % 4], b = P0[(v + 1) % 4], F = onto({ p:a, d:dirP(a, b) }, P0[v]), P = f > 0 ? P0.map((p, i) => i === v ? lerp2(p, F, f) : p) : P0, st = { P, n:R.n, win:winQ([P0], .14) };
    if(d > 0){ st.dg = [1, 1]; st.dgt = [seg(d, 0, .45), seg(d, .45, .9)]; if(!R.cv){ st.dc = [0, 1].map(i => i === o ? PINK : null); st.dd = [0, 1].map(i => i === o ? 1 : 0); } } if(isS(k, "crn") || atS(k, "crn")){ const s = R.an.map(x => `${x}°`); if(c > 0){ st.al = s; st.ac = col4([v], PINK); } }
    if(isS(k, "flat")){ st.al = [0, 1, 2, 3].map(i => i === v ? `${f >= 1 ? 180 : Math.round(turnA(P, v))}°` : ""); st.ac = col4([v], COL.tealD); if(f > 0) st.ghost = P0; if(f > .5) st.dg = null; } else if(atS(k, "flat")) st.P = P0; return st;
  }
  function pNames(k){
    const q = S.q, R = S.R, P0 = R.P, b = rvE(k, "back"), r = rvE(k, "rev4"), s = at01(k, "sign"), Q = turnQ(trQ(7.4, 4.6, 4.2, 1.2), q.d || 0), P = s > 0 ? lerpP(P0, Q, ease(s)) : P0, st = { P, n:R.n, win:winQ([P0, Q], .12) }; if(isS(k, "back") && b > 0) st.pen = { o:[0, 1, 2, 3, 0].map(i => (i + q.v) % 4), t:b }; if(isS(k, "rev4") && r > 0) st.pen = { o:[0, 3, 2, 1, 0], t:r }; if(s >= 1) st.ar = [1, 0, 1, 0]; return st;
  }
  function pDots(k){
    const R = S.R, P = R.P, go = at01(k, "go", .04, .96), mv = atS(k, "move"), e = isS(k, "move") ? G.e : 1, m = rvE(k, "move"), To = S.q.i ? [P[0][0] + (P[2][0] - P[0][0]) * .5 - 3.4, P[2][1] - 1.2] : [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3], Q = P.map((p, i) => i === 3 ? lerp2(p, To, m) : p), st = { P:Q, dots:1, dotC:mv ? col4([3], TRC.eq) : null, win:winQ([P, P.map((p, i) => i === 3 ? To : p)], .16) };
    if(!mv) st.o = go > 0 ? 1 - seg(isS(k, "go") ? G.e : 1, 0, .08) : 1; else st.o = seg(e, .4, 1); if(go > 0) st.three = { P, t:go, o:mv ? 1 - seg(e, 0, .5) : 1 };
    if(mv && e >= 1){ const t = [P[0], P[1], P[2]]; st.ghost = t; st.ghostO = .8; } return st;
  }

  /* ---------------- tab 2: the tests ---------------- */
  const mdl = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  /* t from 0 to 1: a half turn, or a fold that goes over (f) */
  function testSt(st, id, P, t, f, o){
    if(id === "H"){ const c = mean4(P); st.copy = { P:P.map(p => { const z = turnP([p[0] - c[0], p[1] - c[1]], 180 * ease(t) + (t >= 1 ? 0 : 0)); return [z[0] + c[0], z[1] + c[1]]; }), c, o:o == null ? 1 : o }; return st; }
    const L = { X1:[P[0], P[2]], X2:[P[1], P[3]], V:[mdl(P[0], P[1]), mdl(P[3], P[2])] }[id], pts = { X1:[P[0], P[1], P[2]], X2:[P[1], P[2], P[3]], V:[P[0], L[0], L[1], P[3]] }[id], n = { X1:[["B", P[1]]], X2:[["C", P[2]]], V:[["A", P[0]], ["D", P[3]]] }[id]; st.axisL = L; st.axis = o == null ? 1 : o; st.fold = { line:L, pts, f, n }; const M = dOf(P); if(id === "V" && st.dg && M) st.fold.dl = [[P[0], M.m], [P[3], M.m]]; return st;
  }
  const TGT = { "rectangle>square":sqQ(5), "rhombus>square":sqQ(5), "parallelogram>rectangle":reQ(7, 4.4), "kite>rhombus":kiQ(2.8, 3.7, 3.7), "trapezium>parallelogram":paQ(6.6, 4.4, 66), "parallelogram>rhombus":rhQ(5.2, 64) };
  const lenQ = P => fxQ(P).len.map(cmT), angT4 = P => angW4(P).map(x => `${x}°`);
  /* measurements that go with a fact */
  function measS(st, f, P){ const x = fxQ(P); if(f === "deq") st.dl = x.dia.map(cmT); else if(f === "dpp") st.mdeg = `${angD(P)}°`; else if(f === "ra") st.al = angT4(P); else if(f === "bis"){ st.hl = 1; } else if(f === "par") st.ar = [1, x.par[1] ? 2 : 0, 1, x.par[1] ? 2 : 0]; else st.sl = lenQ(P); return st; }
  function pFact(k){
    const q = S.q, P = S.R.P, F = FT[`${q.z} ${q.f}`], dg = ["deq", "dpp", "bis", "dan"].includes(q.f), st = { P, dg:dg ? [1, 1] : null }, T = at01(k, "tst"), g = rvE(k, "gen"), w = rvE(k, "when"), mk = rvE(k, "mark"), Z = F.x ? TGT[`${q.z}>${F.z}`] : null; st.win = winQ(F.x ? [P, Z] : [P].concat(VSH[q.z], F.T === "H" ? [turnQ(P, 45), turnQ(P, 90), turnQ(P, 135)] : []), .13); st.room = 1; st.tag = cap(q.z);
    if(!F.x){
      if(isS(k, "tst")){ const t = seg(T, .05, .8); if(t > 0 && T < .98) testSt(st, F.T, P, t, foldF(seg(T, .05, .98)), F.T === "H" ? 1 - seg(T, .9, 1) : 1); }
      const on = MKQ[q.f] ? mk > .4 || atS(k, "gen") : T >= 1; if(on) addM(st, FMC[q.f]); if(g > 0){ st.P = tour(g, [P].concat(VSH[q.z].slice(1), [P])).P; if(q.f === "deq" || q.f === "eqo") measS(st, q.f, st.P); }
    } else { if(w > 0){ const t = tour(w, [P, Z]); st.P = t.P; st.tag = t.at ? `${cap(q.z)}, and a ${F.z} too` : cap(q.z); st.tagO = t.n; if(t.at) addM(st, q.f === "eqo" && F.z === "rhombus" ? FMC.all : FMC[q.f]); } if(T > .3) { if(w < 1 || q.f !== "par") measS(st, q.f, st.P); } }
    return st;
  }
  /* what each test has shown so far, as marks */
  const SHOWN = { Hf:{ t:[1, 2, 1, 2] }, Hb:{ dg:[1, 1], dt:[1, 2, 1, 2] }, X1f:{ t:[1, 2, 2, 1], db:1, dg:[1, 1], dh:[1, 0, 2, 0] }, X2f:{ dg:[1, 1], dt:[0, 1, 0, 1] }, Vf:{ dg:[1, 1], de:1 }, SL:{ ar:[1, 0, 1, 0] } };
  /* what makes it that shape: marked from the start */
  const GIV = { parallelogram:{ ar:[1, 2, 1, 2] }, rectangle:{ box:[0, 1, 2, 3] }, rhombus:{ t:[1, 1, 1, 1] }, square:{ t:[1, 1, 1, 1], box:[0, 1, 2, 3] }, kite:{ t:[1, 2, 2, 1] }, trapezium:{ ar:[1, 0, 1, 0] } };
  function pTest(k){
    const q = S.q, z = q.z, P = S.R.P, st = { P, room:1, tag:cap(z), dg:k === 0 ? null : [.45, .45] }, own = rvE(k, "own"), W = [P].concat(VSH[z]); st.win = mixW(winQ([P, turnQ(P, 45), turnQ(P, 90), turnQ(P, 135)].concat(z === "trapezium" ? [P.map(p => [p[0] + P[3][0] - P[0][0], p[1]])] : []), .08), winQ(W, .1), ease(at01(k, "own", 0, .7))); addM(st, GIV[z]);
    ["Hf", "Hb", "X1f", "X2f", "Vf", "SL"].forEach(id => { if(id === "X1f" && !FIT.X1.includes(z)) return; const v = rvE(k, id); if(IDX[id] != null && v > .5){ addM(st, SHOWN[id]); if(id === "Hf" && !st.box) st.a = [1, 2, 1, 2]; } });
    const cur = idAt(k), hold = id => { const v = rvE(k, id), e = isS(k, id) ? G.e : 0; return { v, e }; };
    if(cur === "H"){ const { v } = hold("H"); if(v > 0) testSt(st, "H", P, v, 0); }
    if(cur === "Hf"){ const { v, e } = hold("Hf"); testSt(st, "H", P, 1, 0, (1 - v) * e || (1 - v)); }
    if(cur === "Hb"){ const { v } = hold("Hb"); st.dg = [1, 1]; if(v > 0 && v < 1) testSt(st, "H", P, v, 0); }
    ["X1", "X2", "V"].forEach(id => { if(cur === id){ const { v } = hold(id); if(v > 0) testSt(st, id, P, 0, ease(v)); else { testSt(st, id, P, 0, 0); } } if(cur === id + "f"){ const { v } = hold(id + "f"); if(v < 1) testSt(st, id, P, 0, 1 - ease(v)); if(id === "X1" && !FIT.X1.includes(z) && v > .5){ st.sl = lenQ(P).map((s, i) => i === 0 || i === 3 ? s : ""); st.sc = col4([0, 3], TRC.eq); st.hs = [0, 3]; } if(id === "X2" && v > .5) st.dl = fxQ(P).dia.map(cmT); } });
    if(cur === "SL"){ const v = rvE(k, "SL"), d = sb(P[3], P[0]), t = ease(seg(v, .05, .95)); st.seg = { p:[add2(P[0], d, t), add2(P[1], d, t)], o:1 }; }
    if(cur === "SLf"){ const v = rvE(k, "SLf"), t = ease(seg(v, .05, .95)), d = sb(P[1], P[0]); st.seg = { p:[add2(P[0], d, t), add2(P[3], d, t)], o:1 }; }
    if(own > 0){ const t = tour(own, W.slice(0, 1).concat(VSH[z].slice(1), [P])); st.P = t.P; } return st;
  }
  function pMarks(k){
    const M = MT[S.q.c], P = M.P, a = rvE(k, "add"), Z = TGT[`${{ par:"parallelogram", eqo:"parallelogram", bis:"parallelogram", bde:"rectangle", dpp:"rhombus", dan:"kite", one:"trapezium", kit:"kite" }[S.q.c]}>${M.z}`], st = { P:a > 0 ? mixQ(P, Z, ease(a)) : P, win:winQ([P, Z], .15) }; if(rvE(k, "pic") > .4) addM(st, M.g[0]); if(a >= 1){ ["t", "ar", "box", "dg", "dt", "db", "dh", "a", "dw", "de"].forEach(x => { delete st[x]; }); addM(st, M.g[0]); st.t = null; st.dt = null; st.dh = null; addM(st, M.g[0].t && M.m2.t ? null : M.g[0].dt && M.m2.dt ? null : M.g[0].dh ? null : M.g[0]); addM(st, M.m2); } return st;
  }
  function pRow(k){
    const f = S.q.f, W = RW[f].s, e = at01(k, "some"), v = rvE(k, "some"), P = SH[W[1]][0], st = { grid:{ sel:k === 0 ? [] : needTick(), f, r:at01(k, "chk", .04, .96), o:1 - seg(e, 0, .4) } };
    if(e > 0){ st.P = v > 0 && f !== "dan" ? mixQ(P, W[2], ease(v)) : P; st.o = seg(e, .4, 1); st.win = winQ([P, W[2]], .15); if(["deq", "dpp", "bis", "dan"].includes(f)) st.dg = [1, 1]; if(f === "dan"){ if(v > .5) st.dh = [1, 0, 2, 0]; } else if(v >= 1) addM(st, f === "deq" ? { de:1, dg:[1, 1] } : f === "dpp" ? FMC.dpp : f === "bis" ? FMC.bis : f === "ra" ? FMC.ra : FMC.all); } return st;
  }
  /* the second pair of sticks */
  const stk2 = (c, v) => stkP(c === "re" ? [v[0], v[1], v[2], v[3], 90] : c === "sq" ? [v[0], v[1] * .6, v[2], v[3] * .6, 90] : c === "rh" ? [v[0], v[1], v[2], v[3], 125] : c === "pa" ? [v[0], v[0], v[0], v[0], v[4]] : c === "ki" ? [(v[0] + v[2]) / 2, v[1], (v[0] + v[2]) / 2, v[3], 90] : [(v[0] + v[2]) / 2, (v[0] + v[2]) / 2, (v[0] + v[2]) / 2, (v[0] + v[2]) / 2, v[4]]);
  const STC = [COL.start, "#0e7490"];
  function stickM(P){ const h = fxQ(P).half, o = { dg:[1, 1] }; if(!h) return o; const t = mgT(same2(h[0], h[2]) ? [1, 0, 1, 0] : null, same2(h[1], h[3]) ? [0, 1, 0, 1] : null); let z = t; if(same2(h[0], h[1])) z = mgT(z, [1, 1, 0, 0]); if(same2(h[2], h[3])) z = mgT(z, [0, 0, 1, 1]); if(z) o.dt = z; if(fxQ(P).dpp) o.db = 1; return o; }
  function pSticks(k){
    const q = S.q, P0 = S.R.P, P2 = stk2(q.c, SK[q.c][q.s]), j = at01(k, "join", .05, .8), c = rvE(k, "chg"), P = c > 0 ? mixQ(P0, P2, ease(c)) : P0, st = { P, win:winQ([P0, P2], .16), stick:1, dsw:1.9, dc:STC, so:j >= 1 ? 1 : 0, fo:j >= 1 ? 1 : 0 }; addM(st, stickM(P)); st.dl = fxQ(P).dia.map(cmT); if(j > 0 && j < 1) st.pen = { o:[0, 1, 2, 3, 0], t:j, c:TRC.edge }; return st;
  }

  /* ---------------- tab 3 ---------------- */
  /* the nearest shape for which the clues are true */
  function fixC(P, C, more){ const K = consC(C).concat(more || []); return !K.length || resQ(P, K) < 1e-7 ? P : pullQ(P, 0, P[0], K) || P; }
  /* examples of each kind: the first set, and others like them */
  const SEED = { sq:[sqQ(5)], re:[reQ(7, 4.2)], rh:[rhQ(5.2, 64)], pa:[paQ(6.8, 4.4, 64)], ki:[kiQ(2.7, 4.8, 1.9), kiQ(3.3, 3.3, 1.7), kiQ(3.5, 5, 2)], tr:[trQ(7.8, 4.2, 4.2, 1.1), trQ(8, 4, 4.2, 2), trQ(7.4, 4.2, 4.2, 0), trQ(8, 4, 6, 2), trQ(8, 4, 5.92, 1), trQ(7, 4, 5.3, 0), trQ(6.4, 4, 6, 2.2)], qu:[QD(3, 3.4, 4.6, 2.2, 100, 40), QD(2.4, 3, 4.8, 4.2, 90, 45), QD(2.2, 4, 5, 3.2, 105, 40), mid0([[0, 0], [6, 0], [5, 5.2], [0, 3.6]]), mid0([[0, 0], [5, 0], [6.4, 4.4], [-.9, 4.9]]), mid0([[0, 0], [5, 0], [6.4, 4], [0, 5]]), mid0([[0, 0], [5.6, 0], [4, 5.4], [0, 3.7]])] };
  const SEED2 = { sq:[sqQ(3.8)], re:[reQ(4.2, 6)], rh:[rhQ(5.2, 108)], pa:[paQ(5.2, 5.8, 112)], ki:[kiQ(3.2, 3.8, 1.5), kiQ(3.1, 3.1, 1.2), kiQ(3.2, 5.2, 1.2)], tr:[trQ(5.2, 7.4, 4, -1.6), trQ(5, 7.4, 4, -1.2), trQ(5, 7.4, 4, 0), trQ(4, 7, 5.5, -1.5)], qu:[] }, EXC = new Map();
  function fitK(n, C, A){ let b = null; A.forEach(S0 => { const Z = fixC(S0, C, CONQ[KN[n]]), s = shapeQ(Z); if(resQ(Z, consC(C)) > 1e-6 || s.k !== "c" || s.back || bestQ(Z) !== KN[n] || vio(C, Z) || Math.min(...s.a) < 32 || Math.max(...s.a) > 152) return; const d = Math.max(...Z.map((p, i) => dist(p, S0[i]))); if(!b || d < b[1] - 1e-6) b = [Z, d]; }); return b && b[0]; }
  function exK(n, C){ const k = n + C.join(); if(!EXC.has(k)) EXC.set(k, fitK(n, C, SEED[n])); return EXC.get(k); }
  function ex2(n, C){ const k = "2" + n + C.join(); if(!EXC.has(k)) EXC.set(k, fitK(n, C, SEED2[n])); return EXC.get(k); }
  const NMK = { sq:"Square", re:"Rectangle", rh:"Rhombus", pa:"Parallelogram", ki:"Kite", tr:"Trapezium", qu:"None of the six" };
  /* the shapes that are left, the most special first */
  const leftE = C => leftK(C).map(n => [n, exK(n, C)]).filter(z => z[1]);
  const markC = (st, C) => { C.forEach(c => addM(st, CL[c].m)); if(C.includes("ra1") && ["par2", "eqo", "bis", "ang", "all", "ra4"].some(x => C.includes(x))) addM(st, { box:[0, 1, 2, 3] }); return st; };
  function pName(k){
    const q = S.q, R = S.R, P = R.P, c = rvE(k, "could"), kn = rvE(k, "know"), Q = R.own ? P : turnQ(SH2[R.z][0], q.d || 0), st = { P:c > 0 ? tour(c, [P, Q]).P : P, n:R.n, win:winQ([P, Q], .16) }; markC(st, R.c); if(kn > .4 && facT[R.z]) addM(st, facT[R.z] === "deq" ? { dg:[1, 1], de:1 } : FMC[facT[R.z]]); return st;
  }
  function clueSt(k){
    const C = S.R.c, L = i => leftE(C.slice(0, i + 1)), st = { room:1 }, all = [0, 1, 2].map(L); st.win = winQ([].concat(...all.map(a => a.map(z => z[1]))), .13); let i = 2, e = 1; for(let j = 0; j < 3; j++) if(isS(k, "k" + j)){ i = j; e = rvE(k, "k" + j); } if(k === 0){ i = 0; e = 0; }
    const was = i ? all[i - 1][all[i - 1].length - 1] : null, fits = was && all[i].some(z => z[0] === was[0]), v2 = all[i].length === 1 ? ex2(all[i][0][0], C.slice(0, i + 1)) : null, T = i ? [was].concat(v2 && fits ? [[all[i][0][0], v2]] : [], all[i]) : all[0];
    if(i === 0 && e <= 0){ st.P = T[0][1]; st.o = 0; st.words = k === 0 ? ["? ? ?"] : ["What shape is it?"]; st.wo = 1; return st; }
    if(e <= 0){ st.P = was[1]; st.tag = NMK[was[0]]; markC(st, C.slice(0, i)); return st; }
    const t = tour(e, T.map(z => z[1]), C.slice(0, i + 1)); st.P = t.P; st.o = i === 0 ? seg(e, 0, .08) : 1; st.tag = NMK[T[t.i][0]]; st.tagO = t.n; const fin = i === 0 || t.at >= 1 || fits; markC(st, C.slice(0, i + (fin ? 1 : 0))); return st;
  }
  function pClues(k){
    const C = S.R.c; if(!atS(k, "done")) return clueSt(k); const n = leftK(C)[0], A = exK(n, C), B = ex2(n, C), st = { room:1, tag:NMK[n], win:winQ([].concat(...[0, 1, 2].map(i => leftE(C.slice(0, i + 1)).map(z => z[1]))).concat([B]), .13) }, e = at01(k, "done"); st.P = tour(e, B ? [A, B, A] : [A], C).P; return markC(st, C);
  }
  function pStill(k){
    const R = S.R, C = R.c, E = leftE(C), n = stillW(R), one = E.length === 1 ? E.concat([[E[0][0], ex2(E[0][0], C)]]) : E, e = at01(k, "show", .06, 1), c = rvE(k, "could"), M = E.find(z => KN[z[0]] === n), st = { room:1, win:winQ(one.map(z => z[1]), .14) }, last = one[one.length - 1];
    if(e <= 0){ st.P = last[1]; st.o = 0; st.words = k === 0 ? C.map((x, i) => `${i + 1}. ${plainT(CL[x].t)}`) : C.map((x, i) => `${i + 1}. ${plainT(CL[x].t)}`); st.wo = isS(k, "show") ? 1 - seg(G.e, 0, .06) : 1; return st; }
    const T = one.length > 1 ? [last].concat(one) : one, t = tour(e, T.map(z => z[1]), C); st.P = t.P; st.tag = NMK[T[t.i][0]]; st.tagO = t.n; st.o = seg(e, 0, .06); if(c > 0 && M){ const w = tour(c, [last[1], M[1]], C); st.P = w.P; st.tag = NMK[(w.i ? M : last)[0]]; st.tagO = w.n; } return markC(st, C);
  }
  function pSettle(k){
    const E = S.R.e, C = [E.a, E.ok], G0 = leftE([E.a]), base = G0.find(z => KN[z[0]] === S.R.b), OK = leftE(C), pr = OK[OK.length - 1], v2 = ex2(pr[0], C), W = E.to ? leftE([E.a, E.no]).find(z => KN[z[0]] === E.to && KN[z[0]] !== E.z)  : null, st = { room:1, win:winQ([base[1], v2 || pr[1]].concat(OK.map(z => z[1]), W ? [W[1]] : []), .13) }, e = at01(k, "chk", .04, 1), w = rvE(k, "wrong"), T = [base, pr].concat(v2 ? [[pr[0], v2]] : [], OK.length > 1 ? [OK[0]] : [], [pr]);
    if(e <= 0){ st.P = base[1]; st.tag = NMK[base[0]]; return markC(st, [E.a]); }
    const t = tour(e, T.map(z => z[1]), [E.a]); st.P = t.P; st.tag = NMK[T[t.i][0]]; st.tagO = t.n; if(w > 0){ const z = tour(w, [pr[1], base[1], W[1]], [E.a]); st.P = z.P; st.tag = z.i === 2 ? NMK[W[0]] : NMK[(z.i ? base : pr)[0]]; st.tagO = z.n; const b2 = at01(k, "old", 0, .8); if(b2 > 0){ const y = tour(b2, [W[1], base[1]], [E.a]); st.P = y.P; st.tag = NMK[y.at ? base[0] : W[0]]; st.tagO = y.n; return markC(st, [E.a]); } return markC(st, z.at === 2 ? [E.a, E.no] : [E.a]); }
    return markC(st, t.at >= 1 ? C : [E.a]);
  }

  /* ---------------- tab 4 ---------------- */
  const NDM = { rectangle:{ box:[0, 1, 2, 3] }, rhombus:{ t:[1, 1, 1, 1] }, square:{ t:[1, 1, 1, 1], box:[0, 1, 2, 3] }, parallelogram:{ ar:[1, 2, 1, 2] }, kite:{ t:[1, 2, 2, 1] }, trapezium:{ ar:[1, 0, 1, 0] } }, RHK = kiQ(2.7, 4.1, 4.1);
  const SH4 = (n, o) => n === "rhombus" && o === "kite" ? RHK : SH2[n][0];
  function pIsa(k){
    const { x, y, yes } = S.R, P = SH4(x, y), Q = SH4(y, x), r = rvE(k, "rev"), f = at01(k, "fam"), tr = tour(r, [P, Q]), st = { P:tr.P, room:1, win:winQ([P, Q], .15) }, c = at01(k, "chk"); st.tag = cap(tr.at ? y : x); st.tagO = tr.n;
    if(yes){ if(c > .35) addM(st, NDM[y]); } else { if(c > .35 && !tr.at) addM(st, NDM[x]); if(tr.at){ addM(st, NDM[y]); st.tag = `${cap(y)}, and a ${x} too`; } }
    if(f > 0){ st.o = 1 - seg(f, 0, .3); st.tree = { o:seg(f, .2, .55), lit:f > .5 ? UPN[yes ? x : y] : [], cur:yes ? x : y }; st.tagO = st.o; } return st;
  }
  function pAsn(k){
    const a = S.R.a, D = AD[S.q.c], e = at01(k, "show", .04, 1), s = a.r === "s", L = s ? [D.x[1], D.y[1]] : D.tour.concat([D.tour[0]]), t = tour(e, L), st = { P:t.P, room:1, win:winQ(L, .15) }; st.tag = s ? e >= 1 ? cap(D.y[0]) : e <= 0 ? cap(D.x[0]) : cap((t.i ? D.y : D.x)[0]) : cap(D.h[0]); st.tagO = s ? t.n : 1; if(a.f === "deq") measS(st, "deq", st.P), st.dg = [1, 1]; if(a.f === "dpp"){ st.dg = [1, 1]; if(e >= 1) st.db = 1; } if(a.f === "ra1" || a.f === "ra3") st.al = angT4(st.P), st.box = angW4(st.P).map((x, i) => x === 90 ? i : -1).filter(i => i >= 0); if(a.f === "all") st.sl = lenQ(st.P); if(e > 0 && !a.f){ if(s ? t.at === 1 : true) addM(st, NDM[a.w] || {}); } return st;
  }
  function pBoth(k){
    const { a, b, z } = S.R.b, P = SH2[a][0], Z = z === "rhombus" ? RHK : a === "kite" ? turnQ(sqQ(5), 45) : sqQ(5), V = z === "rhombus" ? [kiQ(3.6, 3, 3), kiQ(2, 4.2, 4.2)] : [Z.map(p => [p[0] * .72, p[1] * .72])], L = [P, Z].concat(V, [Z]), e = at01(k, "show", .04, 1), t = tour(e, L), f = at01(k, "fam"), st = { P:t.P, room:1, win:winQ(L, .14) }; addM(st, NDM[a]); st.tag = t.i ? cap(z) : cap(a); st.tagO = t.n; if(t.at) addM(st, b === "kite" ? NDM.kite : a === "kite" && b === "parallelogram" ? { ar:[1, 2, 1, 2], t:[1, 2, 1, 2] } : a === "kite" && b === "rectangle" ? { box:[0, 1, 2, 3], t:[1, 2, 1, 2] } : NDM[b]); if(a === "kite" && b === "trapezium" && e >= 1 && atS(k, "why") && !atS(k, "fam") && rvE(k, "why") >= 0){ st.dg = [1, 0]; }
    if(f > 0){ st.o = 1 - seg(f, 0, .3); st.tagO = st.o; st.tree = { o:seg(f, .2, .55), lit:f > .5 ? UPN[z] : [], cur:z, from:[a, b] }; } return st;
  }
  function pEvery(k){ const R = S.R, st = { P:R.P, n:R.n, win:winQ([R.P], .2) }; return addM(st, EVM[R.z]); }

  const PIC = { round:pRound, push:pPush, cvx:pCvx, names:pNames, dots:pDots, fact:pFact, test:pTest, marks:pMarks, row:pRow, sticks:pSticks, name:pName, clues:pClues, still:pStill, settle:pSettle, isa:pIsa, asn:pAsn, both:pBoth, every:pEvery };
  /* the picture on step k. Explore has a picture of its own */
  function stOf(k){ if(isS(k, "live") && !G.card) return liveSt(k); return PIC[S.q.kind](k); }
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hd = null; G.hits = []; drawS(sp, k, b, stOf(k)); return sp; }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  const TNOTE = "Here a trapezium has <b>at least one</b> pair of parallel sides. Some books say exactly one.";
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, prb = h => `<div class="prb">${h}</div>`, F = (w, h) => cardFig(w || 330, h || 185, 14), n = R.n;
    if(K === "round") return { t:"Go round it", s:"Names, sides and diagonals", slot:prb(`A quadrilateral with corners ${listAnd(n.map(nw))}.`), fig:F(), note:"What is it called? Which sides are opposite? Where are its diagonals?" };
    if(K === "push") return { t:"Push a corner in", s:"Convex or non‑convex", slot:prb(`In ${R.T}, push ${R.N(2)} in, past the diagonal ${R.D(1)}.`), fig:F(), note:`Where is ${R.D(1)} then? What has changed?` };
    if(K === "cvx") return { t:"Which kind?", s:"Convex or non‑convex", slot:prb(`Is ${R.T} convex or non‑convex?`), fig:F(), note:"How can you tell for certain?" };
    if(K === "names") return { t:"Another name", s:"Letters in order", slot:prb(`This is quadrilateral ${R.T}.`), fig:F(), note:"What else could you call it, and what couldn’t you?" };
    if(K === "dots") return { t:"Four dots", s:"How many can you make?", slot:prb("Join the four dots with four straight sides. No crossing."), fig:F(), note:"How many different quadrilaterals can you make?" };
    if(K === "fact") return { t:`Every ${q.z}?`, s:"Test it", slot:prb(`In a ${q.z}, ${FQQ[q.f]}?`), fig:F(), note:"In every one, or only in some? How could you test it?" };
    if(K === "test") return { t:`Test the ${q.z}`, s:"Fold, turn, measure", slot:prb(`${cap(aN9(q.z))} has ${lowF(NEED[q.z])}. What <b>else</b> is true of every ${q.z}?`), fig:F(), note:"Decide first. Then fold it and turn it to check." };
    if(K === "marks") return { t:"From words to marks", s:"Mark the picture", slot:prb(`<b>${MT[q.c].w}</b>`), fig:F(), note:"Which marks say that? What kind of shape is it?" };
    if(K === "row") return { t:"One fact, six shapes", s:"Always true of which?", slot:prb(`<b>${FQ[q.f].t}.</b>`), fig:F(330, 190), note:"For which of the six is that <b>always</b> true?" };
    if(K === "sticks") return { t:"Two sticks", s:"Start from the diagonals", slot:prb(`Two sticks: ${SKT[q.c].d(SK[q.c][q.s])}.`), fig:F(), note:"Join the four ends. What shape do you get, and why?" };
    if(K === "name") return { t:"Name it from its marks", s:"Marks, not looks", slot:prb(`Quadrilateral ${R.T}, with some marks on it.`), fig:F(), note:"What must it be? What is only how it looks?" };
    if(K === "clues") return { t:"What shape is it?", s:"Three clues", slot:prb("Someone has drawn one of the shapes. You get three clues, one at a time."), note:`After each clue: what must it be, what could it be, and what can’t it be?<br>${TNOTE}` };
    if(K === "still") return { t:"What must it be?", s:"Two clues", slot:prb(R.c.map((c, i) => `${i + 1}. ${CL[c].t}`).join("<br>")), note:`What <b>must</b> it be, and what <b>could</b> it be?<br>${TNOTE}` };
    if(K === "settle") return { t:"One more clue", s:"Make it certain", slot:prb(`We know one thing: ${lowT(CL[R.e.a].t)}.`), fig:F(), note:`Which one more clue makes sure that it is ${aN9(R.e.z)}?` };
    if(K === "isa") return { t:`Is ${aN9(R.x)} ${aN9(R.y)}?`, s:"More than one name", slot:prb(`Is ${aN9(R.x)} ${aN9(R.y)}? Always, or only sometimes?`), fig:F(), note:R.x === "trapezium" || R.y === "trapezium" ? TNOTE : "Check it against the list of what the name needs." };
    if(K === "asn") return { t:"Always, sometimes, never?", s:"Try to break it", slot:prb(`“${R.a.t}”`), fig:F(), note:"Think of one that is, and one that isn’t." + (R.a.z === "trapezium" || R.a.w === "trapezium" ? "<br>" + TNOTE : "") };
    if(K === "both") return { t:"Two names at once", s:"Put the facts together", slot:prb(`A shape is ${aN9(R.b.a)} <b>and</b> ${aN9(R.b.b)}.`), fig:F(), note:"What must it be?" + (R.b.b === "trapezium" ? "<br>" + TNOTE : "") };
    return { t:"Every name it has", s:"How many of the six?", slot:prb(`A quadrilateral with ${EVT[R.z]}.`), fig:F(), note:`Which of the six names fit it for certain?<br>${TNOTE}` };
  }

  /* =====================================================================
     THINGS TO PRESS AND PULL
     ===================================================================== */
  const endOf = k => { const e = G.e; G.e = 1; const st = PIC[S.q.kind](k); G.e = e; return st; };
  let LVS = {};
  const isStk = () => S.q.kind === "sticks", vio = (C, P) => { const f = fxQ(P); return C.some(c => { const n = CL[c].neg; return n === "deq" ? f.deq : n === "all" ? f.all : n === "ra1" ? f.ra.some(x => x) : n === "par1" ? f.par[0] || f.par[1] : n === "par2" ? f.both : false; }); };
  const consC = C => { const o = []; C.forEach(c => (CL[c].c || []).forEach(x => { if(!o.some(y => JSON.stringify(y) === JSON.stringify(x))) o.push(x); })); return o; };
  const clueL = () => { const q = S.q, R = S.R; return q.kind === "settle" ? [R.e.a, R.e.ok] : R.c; };
  function newState(id){
    const q = S.q, R = S.R; if(id === "guess") return { G:[] }; if(id === "tick") return { K:[] };
    const e = endOf(ST.length - 2); let P = e.P || R.P || SH2.parallelogram[0];
    if(q.tab === 1){ if(q.kind === "names") P = e.P; return { P:P.map(p => p.slice()), dg:true, mea:false, win:winQ([P], .3) }; }
    if(q.tab === 2){ if(isStk()) return { P, win:winQ([P], .3), stk:1 }; const z = q.kind === "row" ? RW[q.f].s[1] : q.kind === "marks" ? bestQ(P) : q.z, P1 = q.kind === "row" ? SH[z][0] : P; return { P:P1, z, mea:false, test:null, tt:0, msg:"", win:winQ([[[-6, -4.4], [6, -4.4], [6, 4.4], [-6, 4.4]]].concat(q.own ? [P1] : []), .02) }; }
    if(q.tab === 3){ P = clueP(P); return { P, on:true, win:winQ([P], .34) }; }
    return { P, keep:"", win:winQ([P], .4) };
  }
  /* Explore starts from the last picture, if the clues are true of it */
  const clueP = P => { const C = clueL(); if(P && resQ(P, consC(C)) < 1e-5 && !vio(C, P)) return P; const E = leftE(C); return E[E.length - 1][1]; };
  function stateOf(id){ if(LVS.q !== S.q) LVS = { q:S.q }; if(id === "live" && !LVS.live && curId() !== "live") return newState(id); if(!LVS[id]) LVS[id] = newState(id); return LVS[id]; }
  function needLive(id){ id = id || (ST[S.step] && ST[S.step].hands ? ST[S.step].sideKey : "live"); const L = stateOf(id); if(ST[S.step] && (ST[S.step].hands ? ST[S.step].sideKey : "live") === id) S.live = L; return L; }

  const FTAG = P => { const s = shapeQ(P); return s.k === "c" ? cap(bestQ(P)) : ""; };
  function liveSt(k){
    const q = S.q, R = S.R, L = needLive("live"), e = isS(k, "live") ? ease(seg(G.e, 0, .8)) : 1, was = e < 1 ? endOf(k - 1) : null, t = q.tab, st = { P:L.P, n:t === 1 || q.kind === "name" || q.kind === "every" ? R.n : "ABCD".split(""), hd:[0, 1, 2, 3], win:L.win };
    if(was && was.win) st.win = mixW(was.win, L.win, e); if(was && was.P && (was.o == null || was.o > .5)) st.P = lerpP(was.P, L.P, e);
    if(t === 1){ const s = shapeQ(st.P); st.back = s.back; if(L.dg && s.k !== "x"){ st.dg = [1, 1]; if(s.k === "n"){ const o = (s.v + 1) % 2; st.dc = [0, 1].map(i => i === o ? PINK : null); st.dd = [0, 1].map(i => i === o ? 1 : 0); } } if(s.k === "x"){ st.fill = "none"; } else if(L.mea){ const a = s.a ? s.k === "c" && !s.back ? angW4(st.P) : s.a.map(Math.round) : angsQ(st.P).map(Math.round); st.al = a.map(x => x < 5 ? "" : `${x}°`); st.dropA = 1; if(s.k === "n") st.ac = col4([s.v], PINK); } return st; }
    if(t === 2 && L.stk){ st.stick = 1; st.so = 1; st.dsw = 1.9; st.dc = STC; addM(st, stickM(L.P)); if(shapeQ(L.P).k === "c") st.dl = fxQ(L.P).dia.map(cmT); st.dropA = 1; st.room = 1; st.tag = FTAG(L.P); return st; }
    if(t === 2){ st.dg = [.5, .5]; st.room = 1; st.tag = FTAG(L.P); st.dropA = 1; if(L.test){ testSt(st, L.test, L.P, L.tt, ease(L.tt)); st.hd = null; if(L.w0) st.win = mixW(L.w0, L.win, ease(seg(L.tt, 0, .25))); } if(L.mea && !L.test){ st.sl = lenQ(L.P); st.al = angT4(L.P); st.box = fxQ(L.P).ra.map((x, i) => x ? i : -1).filter(i => i >= 0); } if(!L.mea) addM(st, trueM(L.P)); if(L.test) ["t", "ar", "box", "db", "dt"].forEach(x => delete st[x]); return st; }
    st.room = 1; st.tag = FTAG(L.P); st.dropA = 1; if(t === 3){ if(L.on) markC(st, clueL()); return st; } addM(st, trueM(L.P)); return st;
  }
  /* the marks for what is true of it just now: sides and right angles */
  function trueM(P){ const f = fxQ(P), m = {}; let t = null; if(same2(f.len[0], f.len[2])) t = mgT(t, [1, 0, 1, 0]); if(same2(f.len[1], f.len[3])) t = mgT(t, [0, 1, 0, 1]); if(f.adj[0]) t = mgT(t, [1, 0, 0, 1]); if(f.adj[1]) t = mgT(t, [0, 1, 1, 0]); if(f.adj[2]) t = mgT(t, [1, 1, 0, 0]); if(f.adj[3]) t = mgT(t, [0, 0, 1, 1]); if(t) m.t = t; if(f.par[0] || f.par[1]) m.ar = [f.par[0] ? 1 : 0, f.par[1] ? f.par[0] ? 2 : 1 : 0, f.par[0] ? 1 : 0, f.par[1] ? f.par[0] ? 2 : 1 : 0]; const b = f.ra.map((x, i) => x ? i : -1).filter(i => i >= 0); if(b.length) m.box = b; return m; }

  /* ---------------- the first steps: tick what you think ---------------- */
  const tick1 = (act, v, on, t) => `<button type="button" class="ovChip tk1${on ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${!!on}"><i>${on ? "✓" : ""}</i><span>${t}</span></button>`;
  function guessCard(){ const L = needLive("guess"), z = S.q.z; return `<div class="vHead">What else is true of <b>every</b> ${z}?</div><div class="tks">${shufBy(S.q, GF[z], "g").map(f => tick1("gs", f, L.G.includes(f), FQ[f].s)).join("")}</div>`; }
  function sumCard(){ const z = S.q.z, g = LVS.q === S.q && LVS.guess ? LVS.guess.G : [], rows = shufBy(S.q, GF[z], "g"), ok = rows.filter(f => g.includes(f) === isF(z, f)).length; return `<div class="vHead">Every ${z}</div><table class="fcs">${rows.map(f => `<tr class="${isF(z, f) ? "y" : ""}"><th>${isF(z, f) ? "✓" : "✗"}</th><td>${FQ[f].s}</td>${g.length ? `<td class="${g.includes(f) === isF(z, f) ? "r" : "w"}">${g.includes(f) === isF(z, f) ? "you had it" : g.includes(f) ? "you ticked it" : "you missed it"}</td>` : ""}</tr>`).join("")}</table>${vsay(g.length ? `You had ${ok} of the ${rows.length} right.` : "✗ means not always. It can still happen in some.", "ask")}`; }
  function tickCard(){ const L = needLive("tick"); return `<div class="vHead">${FQ[S.q.f].t}: always?</div><div class="tks two">${SIX.map(z => tick1("tk", z, L.K.includes(z), z)).join("")}</div>`; }
  function nameCard(){ const L = needLive("tick"); return `<div class="vHead">Which names are certain?</div><div class="tks two">${QN.map(z => tick1("tk", z, L.K.includes(z), z)).join("")}</div>`; }

  /* ---------------- Explore ---------------- */
  /* the room a test needs: the half that folds over, or the whole turn */
  const reflP = (p, a, b) => { const d = dirP(a, b), t = (p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]; return [2 * (a[0] + d[0] * t) - p[0], 2 * (a[1] + d[1] * t) - p[1]]; };
  function tstPts(P, id){ if(id === "H") return [].concat(...[45, 90, 135, 180].map(a => { const c = mean4(P); return P.map(p => add2(c, turnP(sb(p, c), a), 1)); })); if(id === "X1") return [reflP(P[1], P[0], P[2])]; if(id === "X2") return [reflP(P[2], P[1], P[3])]; const m = mdl(P[0], P[1]), n = mdl(P[3], P[2]); return [reflP(P[0], m, n), reflP(P[3], m, n)]; }
  function tstWin(L, id){ const z = tstPts(L.P, id), w = L.win, g = (w.x1 - w.x0) * .05; return z.every(p => p[0] > w.x0 + g && p[0] < w.x1 - g && p[1] > w.y0 + g && p[1] < w.y1 - g) ? w : winQ([[[-6, -4.4], [6, -4.4], [6, 4.4], [-6, 4.4]], L.P, z], .06); }
  const lands = (P, id) => { const near = (a, b) => dist(a, b) < 1e-3 * dist(P[0], P[2]), c = mean4(P), rf = reflP; if(id === "H") return near([2 * c[0] - P[0][0], 2 * c[1] - P[0][1]], P[2]) && near([2 * c[0] - P[1][0], 2 * c[1] - P[1][1]], P[3]); if(id === "X1") return near(rf(P[1], P[0], P[2]), P[3]); if(id === "X2") return near(rf(P[2], P[1], P[3]), P[0]); const m = mdl(P[0], P[1]), n = mdl(P[3], P[2]); return near(rf(P[0], m, n), P[1]) && near(rf(P[3], m, n), P[2]); };
  const TSN = { H:"Half turn", X1:"Fold AC", X2:"Fold BD", V:"Fold the middle" }, YESW = { H:"It fits. Opposite sides are equal, and the diagonals bisect each other.", X1:"It fits. AC bisects two angles, and crosses BD at 90°.", X2:"It fits. BD bisects two angles, and crosses AC at 90°.", V:"It fits. The diagonals are equal." };
  const has = (P, n) => namesQ(P).includes(n), nmN = P => namesQ(P).length;
  const CH = {
    1:[() => ({ h:"Make it non‑convex.", chk:L => shapeQ(L.P).k === "n" }), () => ({ h:"Make the corner <b>opposite</b> the first letter point in.", chk:L => { const s = shapeQ(L.P); return s.k === "n" && s.v === 2; } }), () => ({ h:"Keep it convex, with one angle of more than 160°.", chk:L => { const s = shapeQ(L.P); return s.k === "c" && Math.max(...s.a) > 160; } }), () => ({ h:"Make two sides cross.", chk:L => shapeQ(L.P).k === "x" }), () => ({ h:"Make one angle of more than 270°.", chk:L => { const s = shapeQ(L.P); return s.k === "n" && Math.max(...s.a) > 270; } }), () => ({ h:"Make it convex, with one angle of less than 40°.", chk:L => { const s = shapeQ(L.P); return s.k === "c" && Math.min(...s.a) < 40; } })],
    2:[() => ({ h:"Choose the <b>parallelogram</b>, and make it pass Fold AC.", chk:L => L.z === "parallelogram" && lands(L.P, "X1") }), () => ({ h:"Choose the <b>parallelogram</b>, and make it pass Fold the middle.", chk:L => L.z === "parallelogram" && lands(L.P, "V") }), () => ({ h:"Choose the <b>kite</b>, and make it pass the half turn.", chk:L => L.z === "kite" && lands(L.P, "H") }), () => ({ h:"Choose the <b>trapezium</b>, and make it pass Fold the middle, but not the half turn.", chk:L => L.z === "trapezium" && lands(L.P, "V") && !lands(L.P, "H") }), () => ({ h:"Choose the <b>rectangle</b>, and make it pass Fold AC.", chk:L => L.z === "rectangle" && lands(L.P, "X1") }), () => ({ h:"Choose the <b>rhombus</b>, and make its diagonals equal.", chk:L => L.z === "rhombus" && fxQ(L.P).deq })],
    s:["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"].map(z => () => ({ h:`Make ${aN9(z)}${z === "square" ? "" : " that isn’t anything more special"}.`, chk:L => bestQ(L.P) === z })),
    4:[() => ({ h:"Make a <b>kite</b> that is also a <b>trapezium</b>.", chk:L => has(L.P, "kite") && has(L.P, "trapezium") }), () => ({ h:"Make a <b>rectangle</b> that isn’t a square.", chk:L => bestQ(L.P) === "rectangle" }), () => ({ h:"Make a shape with exactly <b>2</b> of the six names.", chk:L => nmN(L.P) === 2 }), () => ({ h:"Make a shape with exactly <b>4</b> of the six names.", chk:L => nmN(L.P) === 4 }), () => ({ h:"Make a <b>trapezium</b> with equal diagonals that isn’t a rectangle.", chk:L => bestQ(L.P) === "trapezium" && fxQ(L.P).deq }), () => ({ h:"Make a <b>kite</b> with exactly one right angle.", chk:L => bestQ(L.P) === "kite" && fxQ(L.P).ra.filter(x => x).length === 1 }), () => ({ h:"Make a shape with <b>all six</b> names.", chk:L => nmN(L.P) === 6 }), () => ({ h:"Make a shape with <b>none</b> of the six names.", chk:L => nmN(L.P) === 0 && shapeQ(L.P).k === "c" })]
  };
  const okCh = (c, L) => c.chk(L), chL = L => S.q.tab === 3 ? QN.filter(n => stateK(clueL())[n] === "m").map(n => () => ({ h:`Keep the clues, and make it ${aN9(n)}.`, chk:Z => Z.on && has(Z.P, n) })).concat(QN.filter(n => stateK(clueL())[n] === "m").slice(0, 1).map(n => () => ({ h:`Keep the clues, and make sure that it <b>isn’t</b> ${aN9(n)}.`, chk:Z => Z.on && !has(Z.P, n) }))) : CH[L.stk ? "s" : S.q.tab];
  function newChal(L){ const A = chL(L); if(!A.length) return null; for(let i = 0; i < 40; i++){ const c = pick(A)(); if(!okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  const stepN = (act, words) => `<div class="stepn"><button type="button" data-act="${act}" data-v="-1" aria-label="The one before">‹</button><b>${words}</b><button type="button" data-act="${act}" data-v="1" aria-label="The next one">›</button></div>`, tgV = (act, v, on, t) => tog(act, on, t).replace(`data-act="${act}"`, `data-act="${act}" data-v="${v}"`);
  const nowT = P => { const L = namesQ(P); return `<div class="st6">${QN.map(n => `<span class="s${L.includes(n) ? "y" : "o"}"><b>${L.includes(n) ? "✓" : ""}</b>${n}</span>`).join("")}</div>`; };
  function liveCard(){
    const L = needLive("live"), q = S.q, R = S.R, t = q.tab, c = L.ch, done = c && okCh(c, L), chal = chalB(L, c && c.h, done);
    if(t === 1){ const s = shapeQ(L.P), a = s.a ? Math.round(s.a[s.v] || 0) : 0; return `<div class="bigN ${s.k === "n" ? "cOb" : s.k === "c" ? "cAc" : ""}">${{ c:"Convex", n:"Non‑convex", x:"Two sides cross", f:"Looks like a triangle" }[s.k]}</div>${vsay(s.k === "c" ? "Both diagonals are inside." : s.k === "n" ? `${nw(`∠${R.n[s.v]} = ${a}°`)}. ${R.D((s.v + 1) % 2)} is outside.` : s.k === "f" ? `${nw(`∠${R.n[s.v]} = 180°`)}. Push it further in.` : `It isn’t a quadrilateral now. Join the corners in another order.`, "ask")}<div class="ovBtns">${tgV("dg", 1, L.dg, "Diagonals")}${tgV("mea", 1, L.mea, "Angles")}</div>${chal}`; }
    if(L.stk){ const P = L.P, f = fxQ(P); return `<div class="bigN cAc">${cap(bestQ(P))}</div>${vsay(`${f.deq ? "Equal" : "Not equal"}.<br>${f.bis[0] && f.bis[1] ? "They bisect each other" : f.bis[0] ? "Only AC is cut in half" : f.bis[1] ? "Only BD is cut in half" : "Neither is cut in half"}.<br>${f.dpp ? "They cross at 90°" : `They cross at ${angD(P)}°`}.`, "ask")}${chal}`; }
    if(t === 2) return `${stepN("shp", `Keep it a ${L.z}`)}<div class="ovBtns" style="margin-top:.3em">${Object.keys(TSN).map(id => tgV("tst", id, L.test === id, TSN[id])).join("")}</div>${L.msg ? vsay(L.msg, L.ok ? "good" : "ask") : `<div class="ovBtns">${tgV("mea", 1, L.mea, "Measure")}</div>`}${chal}`;
    if(t === 3) return `${stateT(stateK(clueL()))}${vsay(`Just now it is <b>${aN9(bestQ(L.P))}</b>.`, "ask")}<div class="ovBtns">${tgV("on", 1, L.on, "Keep the clues")}</div>${L.on ? chal : ""}`;
    return `<div class="vHead">Its names, just now</div>${nowT(L.P)}${stepN("kp", L.keep ? `Keep it a ${L.keep}` : "Keep nothing")}${chal}`;
  }

  /* ---------------- hands on the board ---------------- */
  const reach = () => Math.max(28, G.u * 2), nearH = p => G.hd ? Object.keys(G.hd).map(k => [+k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  const cellAt = p => (G.cells || []).find(c => p[0] > c.x0 && p[0] < c.x1 && p[1] > c.y0 && p[1] < c.y1);
  function tgl(A, v){ const i = A.indexOf(v); if(i < 0) A.push(v); else A.splice(i, 1); }
  function handDown(p){ if(!liveOn()) return false; const L = needLive(); if(L.K){ const c = S.q.kind === "row" && cellAt(p); if(c){ tgl(L.K, c.z); REST.clear(); draw(); } return false; } if(L.G) return false; if(L.test){ L.test = null; L.tt = 0; L.msg = ""; S.go = null; draw(); } const h = nearH(p); if(!h) return false; const w = G.hd[h[0]]; S.drag = { i:h[0], dx:w[0] - p[0], dy:w[1] - p[1] }; return true; }
  /* small, but never so small that it can’t be seen, and always on the board */
  function fineQ(P, w, free){ const z = w.x1 - w.x0, g = z * .02; if(P.some(p => p[0] < w.x0 + g || p[0] > w.x1 - g || p[1] < w.y0 + g || p[1] > w.y1 - g)) return false; if([[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]].some(([a, b]) => dist(P[a], P[b]) < z * .07)) return false; if(free) return true; const s = shapeQ(P); return s.k === "c" && !s.back && Math.min(...s.a) > 9 && Math.max(...s.a) < 171; }
  function heldC(L){ const q = S.q; if(q.tab === 2) return CONQ[L.z]; if(q.tab === 3) return L.on ? consC(clueL()) : []; return L.keep ? CONQ[L.keep] : []; }
  function pullL(L, i, p){
    const w = L.win, z = w.x1 - w.x0, c = [clamp(p[0], w.x0 + z * .035, w.x1 - z * .035), clamp(p[1], w.y0 + z * .035, w.y1 - z * .035)], tol = clamp(12 / G.V.s, z * .012, z * .03), t = S.q.tab;
    if(t === 1){ const Q = L.P.map((x, k) => k === i ? c : x); if(fineQ(Q, w, 1)) L.P = Q; return; }
    if(L.stk){ pullS(L, i, c, tol); return; }
    const C = heldC(L), neg = t === 3 && L.on ? clueL() : [], good = Q => Q && fineQ(Q, w) && !vio(neg, Q); let Q = snapQ(L.P, i, c, C, tol); if(!good(Q)) Q = pullQ(L.P, i, c, C); if(good(Q)) L.P = Q;
  }
  /* the end of a stick: the stick turns about the crossing, and only the part that is held changes its length */
  function pullS(L, i, c, tol){
    const P = L.P, M = dOf(P).m, j = (i + 2) % 4, a = (i + 1) % 4, b = (i + 3) % 4, l = k => dist(M, P[k]); let v = sb(c, M), r = Math.hypot(...v); if(r < tol) return; let g = Math.atan2(v[1], v[0]) / DEG; const g0 = Math.atan2(P[a][1] - M[1], P[a][0] - M[0]) / DEG; let f = ((g - g0) % 360 + 540) % 360 - 180; if(Math.abs(Math.abs(f) - 90) < 4.5) f = Math.sign(f) * 90; g = g0 + f; const K = [l(j), l(a), l(b), l(a) + l(b) - l(j), l(j) * l(a) / l(b), l(j) * l(b) / l(a)].filter(x => x > tol * 2 && Math.abs(x - r) < tol * 1.3).sort((x, y) => Math.abs(x - r) - Math.abs(y - r)); if(K.length) r = K[0];
    const d = dir(g), Q = P.map((p, k) => k === i ? add2(M, d, r) : k === j ? add2(M, d, -l(j)) : p); if(fineQ(Q, L.win)) L.P = Q;
  }
  function handMove(p){ const D = S.drag, L = needLive(); if(!D || !G.V) return; pullL(L, D.i, G.V.inv([p[0] + D.dx, p[1] + D.dy])); }
  function handUp(){}
  function handOver(p){ if(!liveOn()) return ""; const L = S.live; if(L && L.K) return S.q.kind === "row" && cellAt(p) ? "pointer" : ""; return nearH(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), t = S.q.tab;
    if(act === "gs"){ tgl(L.G, v); REST.clear(); } else if(act === "tk"){ tgl(L.K, v); REST.clear(); }
    else if(act === "dg") L.dg = !L.dg; else if(act === "mea"){ L.mea = !L.mea; L.test = null; L.msg = ""; }
    else if(act === "tst"){ if(L.test === v){ L.test = null; L.tt = 0; L.msg = ""; S.go = null; } else { L.w0 = L.win; L.win = tstWin(L, v); L.test = v; L.tt = 0; L.msg = ""; S.live = L; goLive({ tt:1 }, 2200, () => { L.ok = lands(L.P, v); L.msg = L.ok ? YESW[v] : v === "H" ? "It doesn’t fit: it sticks out." : "It doesn’t fit: the two halves don’t match."; workFit = ""; draw(); }); return; } }
    else if(act === "shp"){ const i = (SIX.indexOf(L.z) + +v + 6) % 6, z = SIX[i]; L.z = z; L.test = null; L.msg = ""; L.tt = 0; S.live = L; const to = has(L.P, z) ? L.P : SH[z][0]; goLive({ P:to }, 600); return; }
    else if(act === "kp"){ const A = [""].concat(QN), i = (A.indexOf(L.keep) + +v + 7) % 7; L.keep = A[i]; if(L.keep && !has(L.P, L.keep)){ S.live = L; goLive({ P:SH2[L.keep][0] }, 600); return; } }
    else if(act === "on"){ L.on = !L.on; if(L.on){ const P = clueP(endOf(ST.length - 2).P); S.live = L; goLive({ P }, 600); return; } L.ch = null; }
    else if(act === "chal"){ L.ch = newChal(L); if(t === 4 && L.ch && L.keep) L.keep = ""; if(t === 3) L.on = true; }
    draw();
  }
  function dynText(){ return null; }
  /* ================= relate/figs.js: figures made of points and lines, their angles, and the reasons for them (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js, parts.js, tri.js and four.js.
       reasons    RZ the reasons in NSW wording, in one place: t the name of one, full the fact itself, w(p) how it is written beside a line of working · rzW(key, p)
       a figure   F = { p:{ A:[x, y], … } (y up), nm:{ A:"P" } other letters, fill:["ABC", ["ACD", colour, strength]], seg:["AB", ["AC", { c, w, d dashed, o, t how much of it }]], t:{ AB:1 } tick marks, ar:{ AB:1, DC:1 } arrows,
                  an:{ BAC:{ l:"50°", c, n arcs, f filled, k size, box, rf the reflex one, o } } angles by three letters, sl:{ AB:"7 cm" or ["7 cm", colour, −1 for the other side, how far along] }, no:"M" points with no letter, dot:"M" }
                  hdF(F, "AB") the heading of a line in degrees · anF(F, "BAC", rf) → [heading, turn] · szF(F, "BAC") its size · lnF(F, "AB") · figW([F, …], m) a window that fits · mapF(F, f) every point moved
       drawing    figS(sp, key, V, F, o) · wedS an angle at a screen point · tornS a torn-off corner · sumT(…) a coloured sum for the board
       pictures   thumbF(F, o) a small one, for a choice
     The picture never says more than it is given: a size, an arc, a tick or an arrow is drawn only when it is in F. */
  const RZ = {
    line:{ t:"angles on a straight line", full:"Angles on a straight line add to 180°.", w:() => "angles on a straight line" },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" },
    vert:{ t:"vertically opposite angles", full:"Vertically opposite angles are equal.", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", full:"Alternate angles on parallel lines are equal.", w:p => `alternate angles, ${p.par}` },
    corr:{ t:"corresponding angles", full:"Corresponding angles on parallel lines are equal.", w:p => `corresponding angles, ${p.par}` },
    coint:{ t:"co‑interior angles", full:"Co‑interior angles on parallel lines add to 180°.", w:p => `co‑interior angles, ${p.par}` },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:p => `angle sum of △${p.t}` },
    quad:{ t:"angle sum of a quadrilateral", full:"The angles of a quadrilateral add to 360°.", w:p => `angle sum of quadrilateral ${p.q}` },
    triExt:{ t:"exterior angle of a triangle", full:"An exterior angle of a triangle equals the sum of the two interior opposite angles.", w:p => `exterior angle of △${p.t}` },
    iso:{ t:"base angles of an isosceles triangle", full:"The angles opposite the equal sides of a triangle are equal.", w:p => `base angles of isosceles △${p.t}` },
    isoS:{ t:"sides opposite equal angles", full:"The sides opposite the equal angles of a triangle are equal.", w:p => `sides opposite equal angles in △${p.t}` },
    equi:{ t:"angles of an equilateral triangle", full:"Each angle of an equilateral triangle is 60°.", w:p => `angle of equilateral △${p.t}` },
    pA:{ t:"opposite angles of a parallelogram", full:"Opposite angles of a parallelogram are equal.", w:p => `opposite angles of parallelogram ${p.q}` },
    pS:{ t:"opposite sides of a parallelogram", full:"Opposite sides of a parallelogram are equal.", w:p => `opposite sides of parallelogram ${p.q}` },
    pD:{ t:"diagonals of a parallelogram", full:"The diagonals of a parallelogram bisect each other.", w:p => `diagonals of parallelogram ${p.q} bisect each other` },
    reD:{ t:"diagonals of a rectangle", full:"The diagonals of a rectangle are equal, and bisect each other.", w:p => `diagonals of rectangle ${p.q}` },
    rS:{ t:"sides of a rhombus", full:"All four sides of a rhombus are equal.", w:p => `sides of rhombus ${p.q}` },
    rP:{ t:"diagonals of a rhombus", full:"The diagonals of a rhombus cross at 90°.", w:p => `diagonals of rhombus ${p.q} cross at 90°` },
    rB:{ t:"diagonals of a rhombus bisect its angles", full:"The diagonals of a rhombus bisect its angles.", w:p => `diagonal of rhombus ${p.q} bisects the angle` },
    kA:{ t:"equal angles of a kite", full:"In a kite, the two angles between the unequal sides are equal.", w:p => `equal angles of kite ${p.q}` }
  };
  const rzW = (r, p) => RZ[r].w(p || {});
  /* the colours of the corners, and their codes for words on the board */
  const FC = { A:"#1d4ed8", B:"#c2410c", C:"#0f766e", D:"#6d28d9", x:"#db2777" }, FK = { A:"b", B:"o", C:"t", D:"p", x:"e" };

  /* ---------------- facts about a figure ---------------- */
  const hdM = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG, md360 = d => ((d % 360) + 360) % 360;
  const hdF = (F, s) => hdM(F.p[s[0]], F.p[s[1]]), lnF = (F, s) => dist(F.p[s[0]], F.p[s[1]]);
  function anF(F, z, rf){ const h0 = hdM(F.p[z[1]], F.p[z[0]]), h1 = hdM(F.p[z[1]], F.p[z[2]]), d = md360(h1 - h0); return (d > 180) !== !!rf ? [h1, 360 - d] : [h0, d]; }
  const szF = (F, z, rf) => anF(F, z, rf)[1], mapF = (F, f) => Object.assign({}, F, { p:Object.fromEntries(Object.entries(F.p).map(([k, v]) => [k, f(v)])) });
  function figW(L, m){ const Q = [].concat(...L.map(F => Object.values(F.p || F))), x = Q.map(q => q[0]), y = Q.map(q => q[1]), W = { x0:Math.min(...x), x1:Math.max(...x), y0:Math.min(...y), y1:Math.max(...y) }, g = Math.max(W.x1 - W.x0, W.y1 - W.y0) * (m == null ? .12 : m); return { x0:W.x0 - g, x1:W.x1 + g, y0:W.y0 - g, y1:W.y1 + g }; }
  /* where two lines cross: through p and q, and through r and s */
  const meetF = (p, q, r, s) => { const a = sb(q, p), b = sb(s, r), z = crs(a, b); return Math.abs(z) < 1e-9 ? null : add2(p, a, crs(sb(r, p), b) / z); };

  /* ---------------- drawing ---------------- */
  /* places for the words of an angle at p: from heading h, turning d. r0 what is already there (an arc), reach how far the arms go */
  function spotA(p, h, d, r0, txt, fs, reach){
    const w = txW(txt, fs), hs = Math.min(89, d / 2) * DEG, v = onS([0, 0], h + d / 2, 1), hw = Math.abs(v[1]) * w / 2 + Math.abs(v[0]) * fs * .42 + fs * .16, hl = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .42, dd = Math.max(r0 + hl + fs * .28, d >= 180 ? 0 : hl + hw / Math.tan(hs));
    const at = (z, k) => ({ x:p[0] + v[0] * z - v[1] * (k || 0) * fs, y:p[1] + v[1] * z + v[0] * (k || 0) * fs + fs * .35 }), C_ = (d > 150 ? [at(dd), at(dd, 1.2), at(dd, -1.2)] : [at(dd), at(dd, .25), at(dd, -.25)]).concat([at(dd + fs * .5), at(dd + fs * .5, .4), at(dd + fs * .5, -.4), at(dd + fs * 1.1)]);
    const e0 = [[h, -1], [h + d, 1]].map(([g, s]) => { const t = onS([0, 0], g, 1), m = onS([0, 0], g + 90 * s, 1), k = Math.abs(m[1]) * fs * .95 + Math.abs(m[0]) * (w / 2 + fs * .45), z = Math.max(fs * 2.3, r0 + fs * .5); return { x:p[0] + t[0] * z + m[0] * k, y:p[1] + t[1] * z + m[1] * k + fs * .35 }; }), far = dd > 5.2 * fs || dd > .74 * reach;
    const L = far ? e0.concat(C_) : C_.concat(e0); return { x:L[0].x, y:L[0].y, alts:L.slice(1) };
  }
  /* an angle: from heading h, turning d degrees anticlockwise, at the screen point p. o: c, r, n arcs, f how filled, l words, box, reach, o */
  function wedS(sp, key, p, h, d, o){
    const u = G.u, op = o.o == null ? 1 : o.o, c = o.c || COL.muted, r = o.r || u * 1.8, w = Math.max(2.2, u * .155); if(op <= 0 || d < .4) return;
    if(o.f) sp.push(rawS(key + "w", `<path d="${arcQ(p, h, d, r)}L${f1(p[0])} ${f1(p[1])}Z" fill="${c}" opacity="${o.f}"/>`, { z:1, o:op }));
    if(o.box){ const z = Math.min(u * .92, r * .7), s = onS(p, h, z), e = onS(p, h + d, z); sp.push(rawS(key + "b", `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - p[0])} ${f1(s[1] + e[1] - p[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${o.c || TRC.ra}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
    else if(o.n !== 0){ let t = ""; for(let j = 0; j < (o.n || 1); j++) t += `<path d="${arcQ(p, h, d, r - j * u * .32)}" fill="none" stroke="${c}" stroke-width="${f1(w)}"/>`; sp.push(rawS(key + "a", t, { z:2, o:op })); }
    if(o.l){ const fs = (o.fs || u) * .98, s = spotA(p, h, d, o.box ? u * 1.2 : o.n === 0 && !o.f ? 0 : r, o.l, fs, o.reach || 1e4); sp.push(txS(key + "l", s.x, s.y, o.l, { fs, c:o.lc || o.c || COL.line, o:op, pri:6, z:3, alts:s.alts, drop:!!o.drop })); }
  }
  /* a corner torn off: its tip at p. o: c, l its letter, o, s which way it is torn */
  function tornS(sp, key, p, h, d, r, o){
    const op = o.o == null ? 1 : o.o; if(op <= 0) return; const n = Math.max(3, Math.round(d / 9)), P = [p]; for(let i = 0; i <= n; i++) P.push(onS(p, h + d * i / n, r * (i === 0 || i === n ? 1 : 1 + .07 * Math.sin(i * 2.6 + (o.s || 0)))));
    sp.push(pgS(key + "p", P, { fill:o.f || "#fff", c:o.c, sw:Math.max(2, G.u * .14), o:op, z:o.z == null ? 2 : o.z })); sp.push(rawS(key + "t", `<path d="M${P.map(q => f1(q[0]) + " " + f1(q[1])).join("L")}Z" fill="${o.c}" opacity=".18"/>`, { o:op, z:o.z == null ? 2 : o.z }));
    if(o.l){ const fs = Math.min(G.u * 1.05, r * .4), z = d < 27 ? r + fs * .75 : d < 34 ? r * .72 : d > 200 ? r * .5 : r * .56, t = onS(p, h + d / 2, z); sp.push(txS(key + "n", t[0], t[1] + fs * .35, o.l, { fs, c:o.c, o:op, fix:true, own:true, z:o.z == null ? 3 : o.z + 1, halo:false })); }
  }
  function figS(sp, key, V, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, lw_ = Math.max(2.6, u * .19), q = {}, N = Object.keys(F.p), nm = F.nm || {}; if(op <= 0) return q; N.forEach(k => { q[k] = V.pt(F.p[k]); });
    const mid = N.reduce((a, k) => [a[0] + q[k][0] / N.length, a[1] + q[k][1] / N.length], [0, 0]), arms = Object.fromEntries(N.map(k => [k, []]));
    (F.fill || []).forEach(z => { const [s, c, a] = Array.isArray(z) ? z : [z]; if(a === 0) return; sp.push(pgS(key + "f" + s, [...s].map(k => q[k]), { fill:c || TRC.fill, c:"none", sw:0, o:op * (a == null ? 1 : a), z:0 })); });
    (F.seg || []).forEach(z => { const [s, e] = Array.isArray(z) ? z : [z, {}], a = q[s[0]], b0 = q[s[1]], t = e.t == null ? 1 : e.t, so = e.o == null ? 1 : e.o; if(t <= 0 || so <= 0) return; const b = lerp2(a, b0, t); arms[s[0]].push(hdS(a, b0)); if(t >= 1) arms[s[1]].push(hdS(b0, a)); sp.push(lnS(key + "s" + s, a, b, e.c || (F.t && F.t[s] ? TRC.eq : TRC.edge), { sw:lw_ * (e.w || 1), dash:e.d ? `${f1(u * .5)} ${f1(u * .4)}` : null, o:op * so, z:e.z == null ? 2 : e.z })); });
    /* a point in the middle of a line keeps its letter off that line */
    N.forEach(k => { (F.seg || []).forEach(z => { const [s, e] = Array.isArray(z) ? z : [z, {}], a = q[s[0]], b = q[s[1]], p = q[k]; if(s.includes(k) || e.t < 1 || e.o <= 0) return; const L = dist(a, b), d = unit2(a, b), t = (p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1], h = Math.abs((p[0] - a[0]) * d[1] - (p[1] - a[1]) * d[0]); if(t > 1 && t < L - 1 && h < 1) arms[k].push(hdS(p, a), hdS(p, b)); }); });
    const both = s => (F.t && F.t[s] ? 1 : 0) + (F.ar && F.ar[s] ? 2 : 0);
    Object.keys(F.t || {}).forEach(s => { if(F.t[s]) markS(sp, key + "t" + s, q[s[0]], q[s[1]], F.t[s], { o:op, c:TRC.eq, at:both(s) === 3 ? .38 : .5 }); });
    Object.keys(F.ar || {}).forEach(s => { if(F.ar[s]) markS(sp, key + "r" + s, q[s[0]], q[s[1]], F.ar[s], { o:op, arrow:1, c:PARC, at:both(s) === 3 ? .62 : F.arAt && F.arAt[s] || .52 }); });
    Object.keys(F.an || {}).forEach(z => { const e = F.an[z]; if(!e || e.o === 0) return; const [hm, d] = anF(F, z, e.rf), p = q[z[1]], la = dist(p, q[z[0]]), lb = dist(p, q[z[2]]), r = Math.min(u * 1.8 * (e.k || 1), la * .46 * Math.max(1, e.k || 1), lb * .46 * Math.max(1, e.k || 1)); wedS(sp, key + "a" + z + (e.rf ? "r" : ""), p, hm, d, Object.assign({}, e, { r, o:op * (e.o == null ? 1 : e.o), reach:Math.min(la, lb), drop:e.drop || F.dropA })); });
    Object.keys(F.sl || {}).forEach(s => { const z = F.sl[s]; if(!z) return; const [t, c, sd, z0] = Array.isArray(z) ? z : [z], a = q[s[0]], b = q[s[1]], L = dist(a, b), d = unit2(a, b), m = lerp2(a, b, z0 || .5), n0 = [-d[1], d[0]], fs = u, w = txW(t, fs), out = (n0[0] * (m[0] - mid[0]) + n0[1] * (m[1] - mid[1])) < 0 ? [-n0[0], -n0[1]] : n0, v = sd === -1 ? [-out[0], -out[1]] : out, off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (both(s) ? .75 : .5), at = (k, j) => ({ x:m[0] + v[0] * off * k + d[0] * j * L, y:m[1] + v[1] * off * k + d[1] * j * L + fs * .35 }); sp.push(txS(key + "S" + s, at(1, 0).x, at(1, 0).y, t, { fs, c:c || COL.ink, o:op, pri:7, z:3, drop:!!F.dropA, alts:[at(1, .15), at(1, -.15), at(-1, 0), at(1.35, 0), at(-1, .15), at(-1, -.15), at(1.35, .2), at(1.35, -.2)] })); });
    if(F.dot) [...F.dot].forEach(k => sp.push(dotS(key + "d" + k, q[k], F.dc || TRC.edge, u * .26, { o:op, z:3 })));
    if(!o.quiet) N.forEach(k => { if(F.no && F.no.includes(k)) return; const p = q[k], fs = u * 1.12, H = (arms[k].length ? arms[k] : [hdS(p, mid)]).map(md360).sort((a, b) => a - b), gp = H.map((h, i) => [h, H.length === 1 ? 360 : md360(H[(i + 1) % H.length] - h)]).sort((a, b) => b[1] - a[1]), hd = o.hd && o.hd.includes(k), P = []; gp.slice(0, 3).forEach(([h, g], i) => { const z = Math.max(u * (hd ? 1.55 : 1.02), g < 170 ? u * .72 / Math.sin(Math.max(14, g / 2) * DEG) : 0); [1, 1.32].forEach((f, j) => { const t = onS(p, h + g / 2, z * f); P.push({ x:t[0], y:t[1] + fs * .35, pen:i * 3 + j }); }); }); const l = nm[k] || k; sp.push(txS(key + "N" + k, P[0].x, P[0].y, l, { fs, c:F.nc && F.nc[k] || COL.ink, o:op * (F.nop && F.nop[k] != null ? F.nop[k] : 1), pri:8, z:4, alts:P.slice(1) })); });
    return q;
  }
  /* a small one, for a choice */
  function thumbF(F, o){
    o = o || {}; const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = ""; Object.assign(G, { W:170, H:118, u:o.u || 15, wide:false, card:true, e:1, rc:null });
    try { const sp = [], V = viewIn({ x:12, y:6, w:146, h:106 }, figW([F], o.m == null ? .14 : o.m)), L = [[], [], [], [], []]; figS(sp, "t", V, F, {}); declutter(sp).forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg viewBox="0 0 170 118" class="thb" role="img" aria-label="${esc(o.alt || "A figure")}">${out}</svg>`;
  }
  /* a sum in the colours of its corners, for the board: [["50°", "b"], …] and what they add to */
  const sumT = (L, tot, c) => L.map(([t, k]) => k ? `[${k}]${t}[/]` : t).join(" + ") + (tot == null ? "" : ` = ${c ? `[${c}]${tot}[/]` : tot}`);
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AD(){ return AD; },
      get AS(){ return AS; },
      get ASN(){ return ASN; },
      get A_(){ return A_; },
      get BO(){ return BO; },
      get BW(){ return BW; },
      get CC(){ return CC; },
      get CERT(){ return CERT; },
      get CH(){ return CH; },
      get CL(){ return CL; },
      get CM(){ return CM; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONQ(){ return CONQ; },
      get CQ(){ return CQ; },
      get CV(){ return CV; },
      get D1(){ return D1; },
      get D2(){ return D2; },
      get DEFQ(){ return DEFQ; },
      get DEG(){ return DEG; },
      get DGR(){ return DGR; },
      get DIAL(){ return DIAL; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DOTS(){ return DOTS; },
      get EQ(){ return EQ; },
      get EQS(){ return EQS; },
      get EQa(){ return EQa; },
      get EQc(){ return EQc; },
      get EQs(){ return EQs; },
      get EV(){ return EV; },
      get EVM(){ return EVM; },
      get EVN(){ return EVN; },
      get EVT(){ return EVT; },
      get EVX(){ return EVX; },
      get EXC(){ return EXC; },
      get F1(){ return F1; },
      get FB(){ return FB; },
      get FC(){ return FC; },
      get FIRST(){ return FIRST; },
      get FIT(){ return FIT; },
      get FK(){ return FK; },
      get FLT(){ return FLT; },
      get FMC(){ return FMC; },
      get FMK(){ return FMK; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FQ(){ return FQ; },
      get FQQ(){ return FQQ; },
      get FR(){ return FR; },
      get FT(){ return FT; },
      get FTAG(){ return FTAG; },
      get G(){ return G; },
      get GF(){ return GF; },
      get GIV(){ return GIV; },
      get GR(){ return GR; },
      get HAS(){ return HAS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IA(){ return IA; },
      get IA1(){ return IA1; },
      get IDX(){ return IDX; },
      get JNO(){ return JNO; },
      get KA(){ return KA; },
      get KC(){ return KC; },
      get KD(){ return KD; },
      get KIN(){ return KIN; },
      get KN(){ return KN; },
      get KS(){ return KS; },
      get KT0(){ return KT0; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LN(){ return LN; },
      get LOOK(){ return LOOK; },
      get LOOKN(){ return LOOKN; },
      get LV(){ return LV; },
      get LVS(){ return LVS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIS(){ return MIS; },
      get MISS(){ return MISS; },
      get MK(){ return MK; },
      get MKN(){ return MKN; },
      get MKQ(){ return MKQ; },
      get MN(){ return MN; },
      get MT(){ return MT; },
      get NB(){ return NB; },
      get NCV(){ return NCV; },
      get NDM(){ return NDM; },
      get NDW(){ return NDW; },
      get NEED(){ return NEED; },
      get NEGW(){ return NEGW; },
      get NMK(){ return NMK; },
      get NOTF(){ return NOTF; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OUTW(){ return OUTW; },
      get OVS(){ return OVS; },
      get PAR1(){ return PAR1; },
      get PAR2(){ return PAR2; },
      get PARC(){ return PARC; },
      get PCN(){ return PCN; },
      get PG0(){ return PG0; },
      get PIC(){ return PIC; },
      get PINK(){ return PINK; },
      get PN(){ return PN; },
      get PRs(){ return PRs; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PUSH(){ return PUSH; },
      get QD(){ return QD; },
      get QL(){ return QL; },
      get QN(){ return QN; },
      get RAD(){ return RAD; },
      get RAS(){ return RAS; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RHK(){ return RHK; },
      get RN(){ return RN; },
      get ROW(){ return ROW; },
      get RUL(){ return RUL; },
      get RV(){ return RV; },
      get RW(){ return RW; },
      get RZ(){ return RZ; },
      get S(){ return S; },
      get S4(){ return S4; },
      get SE(){ return SE; },
      get SEED(){ return SEED; },
      get SEED2(){ return SEED2; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SG(){ return SG; },
      get SGW(){ return SGW; },
      get SH(){ return SH; },
      get SH2(){ return SH2; },
      get SH4(){ return SH4; },
      get SHOWN(){ return SHOWN; },
      get SIX(){ return SIX; },
      get SK(){ return SK; },
      get SKN(){ return SKN; },
      get SKT(){ return SKT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get ST2(){ return ST2; },
      get STC(){ return STC; },
      get STEPS(){ return STEPS; },
      get STK(){ return STK; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SW(){ return SW; },
      get S_(){ return S_; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TED(){ return TED; },
      get TENS(){ return TENS; },
      get TGT(){ return TGT; },
      get TNO(){ return TNO; },
      get TNOTE(){ return TNOTE; },
      get TRC(){ return TRC; },
      get TS(){ return TS; },
      get TSN(){ return TSN; },
      get TURN4(){ return TURN4; },
      get TW(){ return TW; },
      get UPN(){ return UPN; },
      get VF(){ return VF; },
      get VSH(){ return VSH; },
      get WAYS(){ return WAYS; },
      get WHYC(){ return WHYC; },
      get WL(){ return WL; },
      get WNX(){ return WNX; },
      get XTR(){ return XTR; },
      get XTRA(){ return XTRA; },
      get YESW(){ return YESW; },
      get Yes(){ return Yes; },
      get aN9(){ return aN9; },
      get aN_(){ return aN_; },
      get absR(){ return absR; },
      get add2(){ return add2; },
      get addM(){ return addM; },
      get an(){ return an; },
      get anF(){ return anF; },
      get angD(){ return angD; },
      get angS(){ return angS; },
      get angT4(){ return angT4; },
      get angW(){ return angW; },
      get angW4(){ return angW4; },
      get angsOf(){ return angsOf; },
      get angsQ(){ return angsQ; },
      get arcQ(){ return arcQ; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get at01(){ return at01; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get bestQ(){ return bestQ; },
      get bigA(){ return bigA; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellAt(){ return cellAt; },
      get centred(){ return centred; },
      get chL(){ return chL; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clipB(){ return clipB; },
      get clueL(){ return clueL; },
      get clueP(){ return clueP; },
      get clueQ(){ return clueQ; },
      get clueSt(){ return clueSt; },
      get cmT(){ return cmT; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get col4(){ return col4; },
      get consC(){ return consC; },
      get crs(){ return crs; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dOf(){ return dOf; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dir(){ return dir; },
      get dirP(){ return dirP; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get doneW(){ return doneW; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dt2(){ return dt2; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endOf(){ return endOf; },
      get eqAt(){ return eqAt; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get ex2(){ return ex2; },
      get exK(){ return exK; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facT(){ return facT; },
      get facs(){ return facs; },
      get figS(){ return figS; },
      get figW(){ return figW; },
      get fineQ(){ return fineQ; },
      get fitK(){ return fitK; },
      get fixC(){ return fixC; },
      get flatP(){ return flatP; },
      get foldF(){ return foldF; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fullK(){ return fullK; },
      get fxQ(){ return fxQ; },
      get gBtn(){ return gBtn; },
      get gaussQ(){ return gaussQ; },
      get gcd(){ return gcd; },
      get gridS(){ return gridS; },
      get grows(){ return grows; },
      get guessCard(){ return guessCard; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get has(){ return has; },
      get hdF(){ return hdF; },
      get hdM(){ return hdM; },
      get hdS(){ return hdS; },
      get hdlS(){ return hdlS; },
      get heldC(){ return heldC; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isStk(){ return isStk; },
      get joinC(){ return joinC; },
      get kiQ(){ return kiQ; },
      get kindA(){ return kindA; },
      get kindS(){ return kindS; },
      get lands(){ return lands; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftE(){ return leftE; },
      get leftK(){ return leftK; },
      get leftM(){ return leftM; },
      get lenQ(){ return lenQ; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lerpP(){ return lerpP; },
      get lev4(){ return lev4; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get liveSt(){ return liveSt; },
      get lnF(){ return lnF; },
      get lnS(){ return lnS; },
      get locOf(){ return locOf; },
      get lowF(){ return lowF; },
      get lowT(){ return lowT; },
      get lsQ(){ return lsQ; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get mapF(){ return mapF; },
      get mapW(){ return mapW; },
      get markC(){ return markC; },
      get markS(){ return markS; },
      get md360(){ return md360; },
      get mdl(){ return mdl; },
      get mean4(){ return mean4; },
      get measS(){ return measS; },
      get measT(){ return measT; },
      get meetF(){ return meetF; },
      get meetL(){ return meetL; },
      get met(){ return met; },
      get mgT(){ return mgT; },
      get mid0(){ return mid0; },
      get midP(){ return midP; },
      get missW(){ return missW; },
      get mix4(){ return mix4; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixQ(){ return mixQ; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk3(){ return mk3; },
      get mkClue(){ return mkClue; },
      get mkNames(){ return mkNames; },
      get mkRound(){ return mkRound; },
      get mkTest(){ return mkTest; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nameCard(){ return nameCard; },
      get namesQ(){ return namesQ; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get needTick(){ return needTick; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newState(){ return newState; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmN(){ return nmN; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get notS(){ return notS; },
      get nowClue(){ return nowClue; },
      get nowT(){ return nowT; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onS(){ return onS; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get onto(){ return onto; },
      get optsL(){ return optsL; },
      get ordA(){ return ordA; },
      get out1(){ return out1; },
      get outBy(){ return outBy; },
      get outW(){ return outW; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pAsn(){ return pAsn; },
      get pBoth(){ return pBoth; },
      get pClues(){ return pClues; },
      get pCvx(){ return pCvx; },
      get pDots(){ return pDots; },
      get pEvery(){ return pEvery; },
      get pFact(){ return pFact; },
      get pIsa(){ return pIsa; },
      get pMarks(){ return pMarks; },
      get pN(){ return pN; },
      get pName(){ return pName; },
      get pNames(){ return pNames; },
      get pPush(){ return pPush; },
      get pRound(){ return pRound; },
      get pRow(){ return pRow; },
      get pSettle(){ return pSettle; },
      get pSticks(){ return pSticks; },
      get pStill(){ return pStill; },
      get pTest(){ return pTest; },
      get paQ(){ return paQ; },
      get parQ(){ return parQ; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get penS(){ return penS; },
      get perpP(){ return perpP; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick2(){ return pick2; },
      get plS(){ return plS; },
      get placeS(){ return placeS; },
      get plain(){ return plain; },
      get plainT(){ return plainT; },
      get plotAt(){ return plotAt; },
      get plur(){ return plur; },
      get pullL(){ return pullL; },
      get pullQ(){ return pullQ; },
      get pullS(){ return pullS; },
      get pushAt(){ return pushAt; },
      get qSig(){ return qSig; },
      get quadS(){ return quadS; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get reQ(){ return reQ; },
      get reach(){ return reach; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get reflP(){ return reflP; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get res1(){ return res1; },
      get resFor(){ return resFor; },
      get resQ(){ return resQ; },
      get rhQ(){ return rhQ; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rotA(){ return rotA; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rvE(){ return rvE; },
      get rzW(){ return rzW; },
      get sN(){ return sN; },
      get same2(){ return same2; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sb(){ return sb; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segX(){ return segX; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shapeQ(){ return shapeQ; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sidesOf(){ return sidesOf; },
      get signed(){ return signed; },
      get snapC(){ return snapC; },
      get snapQ(){ return snapQ; },
      get spotA(){ return spotA; },
      get sqQ(){ return sqQ; },
      get stOf(){ return stOf; },
      get stateK(){ return stateK; },
      get stateOf(){ return stateOf; },
      get stateT(){ return stateT; },
      get stepN(){ return stepN; },
      get stepr(){ return stepr; },
      get stepsAsn(){ return stepsAsn; },
      get stepsBoth(){ return stepsBoth; },
      get stepsClues(){ return stepsClues; },
      get stepsCvx(){ return stepsCvx; },
      get stepsDots(){ return stepsDots; },
      get stepsEvery(){ return stepsEvery; },
      get stepsFact(){ return stepsFact; },
      get stepsFor(){ return stepsFor; },
      get stepsIsa(){ return stepsIsa; },
      get stepsMarks(){ return stepsMarks; },
      get stepsName(){ return stepsName; },
      get stepsNames(){ return stepsNames; },
      get stepsPush(){ return stepsPush; },
      get stepsRound(){ return stepsRound; },
      get stepsRow(){ return stepsRow; },
      get stepsSettle(){ return stepsSettle; },
      get stepsSticks(){ return stepsSticks; },
      get stepsStill(){ return stepsStill; },
      get stepsTest(){ return stepsTest; },
      get stickM(){ return stickM; },
      get stillW(){ return stillW; },
      get stk2(){ return stk2; },
      get stkP(){ return stkP; },
      get stopLive(){ return stopLive; },
      get sumCard(){ return sumCard; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get sureK(){ return sureK; },
      get szF(){ return szF; },
      get tabX(){ return tabX; },
      get testSt(){ return testSt; },
      get tgV(){ return tgV; },
      get tgl(){ return tgl; },
      get threeS(){ return threeS; },
      get thumbF(){ return thumbF; },
      get thumbQ(){ return thumbQ; },
      get tick1(){ return tick1; },
      get tickCard(){ return tickCard; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tiltW(){ return tiltW; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tornS(){ return tornS; },
      get tour(){ return tour; },
      get trQ(){ return trQ; },
      get treeS(){ return treeS; },
      get treeS_(){ return treeS_; },
      get triAA(){ return triAA; },
      get triS(){ return triS; },
      get triSS(){ return triSS; },
      get trueM(){ return trueM; },
      get tsp(){ return tsp; },
      get tstPts(){ return tstPts; },
      get tstWin(){ return tstWin; },
      get turnA(){ return turnA; },
      get turnP(){ return turnP; },
      get turnQ(){ return turnQ; },
      get turned(){ return turned; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get un4(){ return un4; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upT(){ return upT; },
      get verdict(){ return verdict; },
      get viewIn(){ return viewIn; },
      get vio(){ return vio; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get vw(){ return vw; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wedS(){ return wedS; },
      get wholeS(){ return wholeS; },
      get whyOut(){ return whyOut; },
      get winQ(){ return winQ; },
      get wordsS(){ return wordsS; },
      get zoneS(){ return zoneS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WC = ENG.wc, SQE = ENG.sq, MB = ENG.mb;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => NB0(String(t)).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const plainT = h => String(h).replace(/<[^>]+>/g, "");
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
  } catch(e){ if(window.__TQQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, sig:o.sig || "", only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
const SORTQ = (o, rows, labs) => itemOf(Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, nudge:o.nudge || "", why:o.why }));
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
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => upX(c)).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: figures on a card (drawn by the tools' own
   figS, tools/relate/figs.js), triangles and quadrilaterals to make, exact
   geometry on a grid of dots, and the words.
   INCLUSIVE names (Jeff, 19 Dec): isosceles is at least two equal sides, a
   trapezium has at least one pair of parallel sides, a square is a
   rectangle and a rhombus.
   ===================================================================== */
const FX = WC || SQE || MB;
const { RZ, rzW, triAA, triSS, turnP, centred, mid0, eqAt, kindS, kindA, sidesOf, angsOf, paQ, rhQ, reQ, sqQ, kiQ, trQ, QD, fxQ, namesQ, shapeQ, UPN, KIN, QN, turnQ, viewIn, figW, anF, meetF } = FX;
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = () => Math.random() < .5;
const CQ = { ok:"#15803d", okF:"#bbf7d0", bad:"#dc2626", badF:"#fecaca", pick:"#6d28d9", pickF:"#ddd6fe", ink:"#0f172a", line:"#334155", soft:"#94a3b8", grid:"#cbd5e1", eq:"#6d28d9", ra:"#c2410c", par:"#0f766e", hot:"#c2410c", x:"#db2777" };
const TL3 = ["ABC", "PQR", "DEF", "XYZ", "KLM", "RST", "GHJ"], TL4 = ["PQRS", "KLMN", "EFGH", "WXYZ", "JKLM"], nwm = s => `<span class="nw">${s}</span>`, TRN = [30, 55, 105, 140, 160, 200, 235, 290, 325];
const tl3 = level => level === "sweet" ? "ABC" : pick(TL3.slice(1)), tl4 = level => level === "sweet" ? "ABCD" : pick(TL4), trnL = level => level === "sweet" ? 0 : pick(TRN);
/* names of parts, for letters n: a side by its opposite corner (triangle) or its number (quadrilateral), an angle by its corner */
const S3 = [[1, 2], [0, 2], [0, 1]], S4Q = [[0, 1], [1, 2], [3, 2], [0, 3]], K3 = ["BC", "AC", "AB"], K4 = ["AB", "BC", "DC", "AD"], Z3 = ["BAC", "ABC", "ACB"], Z4 = ["BAD", "ABC", "BCD", "ADC"], LT4 = "ABCD";
const sd3 = (n, i) => nwm(S3[i].map(k => n[k]).join("")), sd4 = (n, i) => nwm(S4Q[i].map(k => n[k]).join("")), an1 = c => nwm(`∠${c}`), tri_ = n => nwm(`△${n}`), eqN = (a, b) => nwm(`${plainT(a)} = ${plainT(b)}`), prN = (a, b) => nwm(`${plainT(a)} ∥ ${plainT(b)}`), dgN = v => nwm(`${vs(v)}°`), cmN = v => nwm(`${vs(v)}\u00a0cm`);
const aA = w => (/^[aeiou]/.test(plainT(w)) ? "an " : "a ") + w, plQ = z => z === "rhombus" ? "rhombuses" : z === "square" ? "squares" : z + "s", listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1];
const KSW = { e:"equilateral", i:"isosceles", s:"scalene" }, KAW = { a:"acute-angled", r:"right-angled", o:"obtuse-angled" };

/* ---------- a figure for the card ----------
   triFig(P, o): n letters · t ticks on [BC, CA, AB] · a arcs at each corner · box corners with a right-angle box · al words in the angles · sl words on the sides
   quaFig(P, o): the same for [AB, BC, DC, AD], with ar arrows · dg draw the diagonals (M is where they cross) · dt ticks on AM, BM, CM, DM · db a right-angle box at M */
const markZ = (o, i, z, an) => { const e = {}; if(o.box && o.box.includes(i)) e.box = 1; if(o.a && o.a[i]) Object.assign(e, { n:o.a[i], c:CQ.eq }); if(o.al && o.al[i]){ e.l = o.al[i]; if(!e.c) e.c = /x/.test(o.al[i]) ? CQ.x : CQ.line; if(/x/.test(o.al[i])) e.f = .16; } if(Object.keys(e).length) an[z] = e; };
function triFig(P, o){ o = o || {}; const F0 = { p:{ A:P[0], B:P[1], C:P[2] }, nm:o.n ? { A:o.n[0], B:o.n[1], C:o.n[2] } : null, fill:["ABC"], seg:["BC", "AC", "AB"], t:{}, an:{}, sl:{} }; if(!F0.nm) delete F0.nm; if(o.no) F0.no = "ABC"; upTo(3).forEach(i => { if(o.t && o.t[i]) F0.t[K3[i]] = o.t[i]; if(o.sl && o.sl[i]) F0.sl[K3[i]] = o.sl[i]; markZ(o, i, Z3[i], F0.an); }); return F0; }
function quaFig(P, o){
  o = o || {}; const F0 = { p:{ A:P[0], B:P[1], C:P[2], D:P[3] }, fill:["ABCD"], seg:K4.slice(), t:{}, ar:{}, an:{}, sl:{} }; if(o.n) F0.nm = Object.fromEntries(upTo(4).map(i => [LT4[i], o.n[i]]));
  upTo(4).forEach(i => { if(o.t && o.t[i]) F0.t[K4[i]] = o.t[i]; if(o.ar && o.ar[i]) F0.ar[K4[i]] = o.ar[i]; if(o.sl && o.sl[i]) F0.sl[K4[i]] = o.sl[i]; markZ(o, i, Z4[i], F0.an); });
  if(o.dg){ const m = meetF(P[0], P[2], P[1], P[3]); F0.p.M = m; if(!o.nM) F0.no = "M"; else if(F0.nm) F0.nm.M = o.nM; const c = { c:"#1d4ed8", w:.85, z:1 }; F0.seg = F0.seg.concat([["AC", c], ["BD", c]]); if(o.dt) ["AM", "BM", "CM", "DM"].forEach((s, i) => { if(o.dt[i]) F0.t[s] = o.dt[i]; }); if(o.db) F0.an.BMC = { box:1 }; }
  return F0;
}
/* its drawing: the inside of the svg, where every point is, and the size. o: W the widest, H the highest, u the size of the letters */
function figD(F0, o){
  o = o || {}; const G = FX.G, sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e, obst:G.obst }, u = o.u || 15, px = o.px == null ? u * 1.9 : o.px, w0 = o.win || figW([F0], 0), a = (w0.y1 - w0.y0) / (w0.x1 - w0.x0), W = o.W || 400, H = o.H || 250, s = Math.min((W - 2 * px) / (w0.x1 - w0.x0), (H - 2 * px) / (w0.y1 - w0.y0)), w = s * (w0.x1 - w0.x0) + 2 * px, h = s * (w0.y1 - w0.y0) + 2 * px; let inner = "", q = null; void a;
  Object.assign(G, { W:w, H:h, u, wide:false, card:true, e:1, rc:null });
  try{ const sp = [], V = viewIn({ x:px, y:px, w:w - 2 * px, h:h - 2 * px }, w0), L = [[], [], [], [], []]; q = FX.figS(sp, "f", V, F0, o.fo || {}); if(o.more) o.more(sp, V, q); FX.setChips(sp); FX.declutter(sp).forEach(z => { const t = FX.renderSprite(z); if(t) L[clamp(z.z == null ? 1 : z.z, 0, 4)].push(t); }); inner = L.map(z => z.join("")).join(""); }
  finally { Object.keys(sv).forEach(k => { if(sv[k] === undefined) delete G[k]; else G[k] = sv[k]; }); picDirty = true; }
  return { inner, q, W:w, H:h, u, F:F0 };
}
const svgF = (D, cls, aria, a) => `<svg class="pcPic ePic gfP ${cls || ""}" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="${esc(aria || "The figure for this question")}"${a || ""}>${D.inner}</svg>`;
const figP = (F0, o) => { o = o || {}; const D = figD(F0, o); return svgF(D, o.cls, o.aria, ` style="--vw:${Math.round(D.W)}"`); };
/* a small one, to choose from */
const figO = (F0, name, px) => ({ svg:svgF(figD(F0, { W:186, H:122, u:14.5, px:px == null ? 15 : px }), "gfO"), name });
/* two or more side by side, each with a line under it */
const rowF_ = (L, cls) => `<div class="gfRow ${cls || ""}">${L.map(([h, t]) => `<figure>${h}${t ? `<figcaption>${t}</figcaption>` : ""}</figure>`).join("")}</div>`;

/* ---------- triangles ---------- */
const spin = (P, d) => { const Q = P.length === 3 ? centred(P) : mid0(P); return d ? Q.map(p => turnP(p, d)) : Q; };
const triA = (a, d, z) => spin(triAA(a[0], a[1], a[2], z || 9), d);
/* angles for a kind. The special corner is v */
const angK = (ka, ks, v) => { v = v == null ? rnd(0, 2) : v; const i = (v + 1) % 3, j = (v + 2) % 3, a = []; if(ks === "e") return [60, 60, 60]; if(ks === "i"){ a[v] = ka === "r" ? 90 : ka === "o" ? pick([100, 104, 110, 116, 120, 130]) : pick([30, 36, 40, 44, 50, 70, 76, 80]); a[i] = a[j] = (180 - a[v]) / 2; return a; } const z = ka === "r" ? 90 : ka === "o" ? pick([100, 105, 110, 118, 125]) : pick([72, 75, 78, 80, 84]); a[v] = z; const r = 180 - z; let x; do { x = ka === "a" ? rnd(r - 86, 86) : rnd(18, r - 18); } while(Math.abs(x - (r - x)) < 12 || Math.abs(x - z) < 9 || Math.abs(r - x - z) < 9 || ka === "a" && (x < 34 || r - x < 34)); a[i] = x; a[j] = r - x; return a; };
const tikV = v => [0, 1, 2].map(i => i === v ? 0 : 1);

/* ---------- on a grid of dots everything is exact ---------- */
const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, crG = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), dtG = (a, b, c) => (b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1]);
const flat3 = P => crG(P[0], P[1], P[2]) === 0;
/* { s "e" "i" "s", a "a" "r" "o", eq the corners where two equal sides meet, v the largest angle's corner } */
function kind3G(P){ if(flat3(P)) return null; const L = [d2(P[1], P[2]), d2(P[2], P[0]), d2(P[0], P[1])], eq = [0, 1, 2].filter(i => L[(i + 1) % 3] === L[(i + 2) % 3]), D = [0, 1, 2].map(i => dtG(P[i], P[(i + 1) % 3], P[(i + 2) % 3])), o = D.findIndex(x => x < 0), r = D.findIndex(x => x === 0); return { s:eq.length === 3 ? "e" : eq.length ? "i" : "s", a:o >= 0 ? "o" : r >= 0 ? "r" : "a", eq, v:o >= 0 ? o : r >= 0 ? r : L.indexOf(Math.max(...L)), L }; }
/* a quadrilateral on dots, in order: what is true of it */
function kind4G(P){
  const v = (a, b) => [P[b][0] - P[a][0], P[b][1] - P[a][1]], cr = (a, b) => a[0] * b[1] - a[1] * b[0], dt = (a, b) => a[0] * b[0] + a[1] * b[1], T = [0, 1, 2, 3].map(i => crG(P[i], P[(i + 1) % 4], P[(i + 2) % 4])), sg = T.map(Math.sign);
  const X = (a, b, c, d) => { const s = (p, q, r) => Math.sign(crG(p, q, r)); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  if(X(P[0], P[1], P[2], P[3]) || X(P[1], P[2], P[3], P[0])) return { k:"x" }; if(sg.includes(0) || new Set(P.map(String)).size < 4) return { k:"f" };
  const pos = sg.filter(x => x > 0).length; if(pos !== 4 && pos !== 0) return { k:"n", v:(sg.indexOf(pos > 2 ? -1 : 1) + 1) % 4 };
  const L = [d2(P[0], P[1]), d2(P[1], P[2]), d2(P[3], P[2]), d2(P[0], P[3])], par = [cr(v(0, 1), v(3, 2)) === 0, cr(v(1, 2), v(0, 3)) === 0], ra = [0, 1, 2, 3].map(i => dtG(P[i], P[(i + 1) % 4], P[(i + 3) % 4]) === 0), all = L.every(x => x === L[0]), R = ra.every(x => x), kit = L[0] === L[3] && L[1] === L[2] || L[0] === L[1] && L[2] === L[3], deq = d2(P[0], P[2]) === d2(P[1], P[3]), dpp = dt(v(0, 2), v(1, 3)) === 0, T_ = { square:R && all, rectangle:R, rhombus:all, parallelogram:par[0] && par[1], kite:kit, trapezium:par[0] || par[1] }, names = QN.filter(n => T_[n]);
  return { k:"c", L, par, ra, all, kit, deq, dpp, names, best:names[0] || "quadrilateral" };
}

/* ---------- fields and choices ---------- */
const slipA = (ans, L) => slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0])));
const Fd = (ans, L, o) => F(ans, Object.assign({ unit:"°", al:"The size of the angle", slips:slipA(ans, L) }, o || {}));
const Fc = (ans, L, o) => F(ans, Object.assign({ unit:"cm", al:"The length", slips:slipA(ans, L) }, o || {}));
const Fn = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", slips:slipA(ans, L) }, o || {}));
/* rows of a form: a choice, the right one first · yes or no · a number */
const rowPick = (lab, list, keep) => { const L = []; list.filter(Boolean).forEach(z => { if(!L.some(y => y[1] === z[0])) L.push(["abcdef"[L.length], z[0], z[1]]); }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* choices that keep their order: L = [[words, why not] …], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowF = (lab, field) => ({ lab, field:Object.assign(field, { al:plainT(lab) }) });
/* choices with a reason for each: the right one first. n: how many to show (the right one and the first of the rest) */
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainT(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 4)));
const chN = level => level === "sweet" ? 3 : 4;
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* what was wrong with what somebody said? Z: { q, L:[[right reason], [wrong, why] …], w, … } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(z.who || pick(PEOPLE), z.q)}${z.ask || "That isn’t right. What went wrong?"}`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* statements: always, sometimes or never. B = [[words, "a" "s" "n", why] …] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
/* several statements in one question: each has a number, and so does its reason */
const rwN = i => `<b class="rwN">${i + 1}</b>`, whyL = L => L.map((h, i) => `<span class="whL">${rwN(i)}<span>${h}</span></span>`).join("");
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : []).filter(Boolean)); return SORTQ(Object.assign({ keep:true, why:() => whyL(L.map(z => z[2])), nudge:"Draw one, and try to pull it out of shape.", sig:L.map(z => z[0]).join() }, o), L.map((z, i) => [rwN(i) + z[0], z[1]]), AS_N); };
/* the boards of the three tools, in the parts a question uses */
const wcQ = (tab, mq, o) => mqOf("wc", Object.assign({ tab }, mq), o), sqQ_ = (tab, mq, o) => mqOf("sq", Object.assign({ tab }, mq), o), mbQ = (tab, mq, o) => mqOf("mb", Object.assign({ tab }, mq), o);
/* the three teaching tools, as the model’s panel names them */
const VIEW = { wc:"Where Can C Go?", sq:"Is a Square a Rectangle?", mb:"Must It Be?" };
/* =====================================================================
   A SIZE AND ITS REASON (say): lines of working, each with a box for the
   size and a place for the reason. One bank of reasons for all the lines.
   A line is { lhs what stands before the box, field, or st a line that is
   finished already · r the right reason · no: { reason: why not } }.
   The question is right when every size and every reason is right, and
   each part is marked by itself.
   ===================================================================== */
const SAYQ = (o, lines, bank, more) => { const it = itemOf(o, stepOf(o.cat, "say", Object.assign({ L:lines, bank, vals:lines.map(() => ""), rs:lines.map(() => null), act:0, mN:null, mR:null, why:o.why, full:!!o.full }, more || {}))); it.calc = !!o.calc; return it; };
/* the names of the reasons, each one plain enough to choose by itself */
const RTN = { pD:"diagonals of a parallelogram bisect each other", reD:"diagonals of a rectangle are equal, and bisect each other", rP:"diagonals of a rhombus cross at 90°" }, rtN = k => RTN[k] || RZ[k].t;
const RT = (s, k) => s.full ? RZ[k].full : cap(rtN(k));
const sayLine = (s, i, lock) => {
  const L = s.L[i], f = L.field, mN = s.mN && s.mN[i] != null ? s.mN[i] ? " right" : " wrong" : "", mR = s.mR && s.mR[i] != null ? s.mR[i] ? " right" : " wrong" : "", k = lock ? L.r : s.rs[i], one = s.L.length === 1;
  const box = f ? `<input class="cell ans${lock ? " right" : mN}" data-v="${i}" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${lock && !s.last ? esc(vs(f.ans)) : esc(s.vals[i] == null ? "" : s.vals[i])}"${lock ? " readonly" : ""} aria-label="${esc((s.L.length > 1 ? `Line ${i + 1}: ` : "") + (f.al || "the size"))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}` : "";
  const slot = one && !lock ? "" : `<button type="button" class="syR${s.act === i && !lock ? " act" : ""}${k ? " has" : ""}${lock ? " right" : mR}" data-ln="${i}"${lock ? " disabled" : ""} aria-label="${esc(`${s.L.length > 1 ? `Line ${i + 1}, ` : ""}reason: ${k ? rtN(k) : "not chosen yet"}`)}">${k ? `(${esc(rtN(k))})` : s.act === i ? "choose its reason below" : "reason?"}</button>`;
  return `<div class="syL${one ? " one" : ""}${!one && plainT(L.lhs || L.st || "").length > 19 ? " wide" : ""}${s.act === i && !lock && !one ? " act" : ""}" data-row="${i}">${s.L.length > 1 ? `<span class="syN">${i + 1}</span>` : ""}<span class="syS eqLine">${NB(L.lhs || L.st || "")}${box}</span>${slot}</div>`;
};
const sayBank = s => { const k = s.rs[s.act], m = s.mR && s.L.length === 1 ? s.mR[0] : null; return `<div class="syB${s.full ? " full" : ""}" role="group" aria-label="Reasons">${s.bank.map(r => `<button type="button" class="syO${k === r ? " on" : ""}${k === r && m === false ? " wrong" : k === r && m ? " right" : ""}" data-rk="${r}" aria-pressed="${k === r}">${RT(s, r)}</button>`).join("")}</div>`; };
const sayTop = s => s.L.length === 1 ? `<div class="syH">Because…</div>` : `<div class="syH">Reasons <span>for line ${s.act + 1}</span></div>`;
const sayHTML = (it, s) => { const lock = isDone(s); return `<div class="syQ${s.L.length === 1 ? " s1" : ""}" id="syQ"><div class="syLs">${s.L.map((z, i) => sayLine(s, i, lock)).join("")}</div>${lock ? "" : `<div id="syBk">${sayTop(s)}${sayBank(s)}</div>`}</div>`; };
function bindSay(s){
  const box = $("syQ"), many = s.L.length > 1;
  const rows = () => { s.L.forEach((z, i) => { const row = box.querySelector(`[data-row="${i}"]`), b = row.querySelector(".syR"); row.classList.toggle("act", many && s.act === i); if(b){ const t = document.createElement("div"); t.innerHTML = sayLine(s, i, false); b.replaceWith(t.querySelector(".syR")); } }); $("syBk").innerHTML = sayTop(s) + sayBank(s); };
  box.addEventListener("click", e => {
    const r = e.target.closest("[data-rk]"), l = e.target.closest("[data-ln]");
    if(r){ const k = r.dataset.rk, at = s.act; s.rs[at] = s.rs[at] === k ? null : k; if(s.mR) s.mR[at] = null; if(many && s.rs[at]){ const n = s.L.map((z, i) => i).find(i => i > at && !s.rs[i]); if(n != null) s.act = n; } rows(); const f = box.querySelector(`[data-rk="${k}"]`); if(f && e.detail === 0) f.focus({ preventScroll:true }); }
    else if(l){ s.act = +l.dataset.ln; rows(); if(e.detail === 0){ const f = box.querySelector(`[data-ln="${s.act}"]`); if(f) f.focus({ preventScroll:true }); } }
  });
  box.querySelectorAll("input[data-v]").forEach(inp => inp.addEventListener("focus", () => { const i = +inp.dataset.v; if(many && s.act !== i && !s.rs[i]){ s.act = i; rows(); } }));
}
function markSay(it, s){
  const n = s.L.length, need = s.L.map((L, i) => [L.field && empty(s.vals[i]), !s.rs[i]]), at = need.findIndex(z => z[0] || z[1]);
  if(at >= 0){ const [a, b] = need[at], w = n > 1 ? ` in line ${at + 1}` : ""; return { invalid:a && b && need.every(z => z[1]) && !s.vals.some(v => !empty(v)) ? `Find the size, and choose the reason${n > 1 ? " for each line" : ""}.` : a ? `Now the size${w}.` : `Now choose the reason${w}.` }; }
  const N0 = s.L.map((L, i) => L.field ? markNum(L.field, s.vals[i]) : { ok:true }), inv = N0.find(r => r.invalid); if(inv) return { invalid:inv.invalid }; const nu = N0.find(r => r.nudge); if(nu && N0.every(r => r.ok || r.nudge)) return { nudge:nu.nudge };
  s.mN = s.L.map((L, i) => L.field ? !!N0[i].ok : null); s.mR = s.L.map((L, i) => s.rs[i] === L.r); const ok = N0.every(r => r.ok) && s.mR.every(x => x); if(ok) return { ok:true };
  const say = i => { const L = s.L[i], a = !L.field || N0[i].ok, b = s.mR[i], no = (L.no || {})[s.rs[i]] || "That fact doesn’t give this line.", sl = N0[i].why || "Work it out again."; return !L.field ? no : `<b>Size:</b> ${a ? "right." : sl} <b>Reason:</b> ${b ? "right." : no}`; };
  const bad = s.L.map((L, i) => i).filter(i => (L => !(!L.field || N0[i].ok) || !s.mR[i])(s.L[i])); s.act = bad[0];
  return { ok:false, fix:`${n > 1 ? `<b>Line ${bad[0] + 1}.</b> ${say(bad[0])}` : say(0)} ${s.why()}` };
}

/* =====================================================================
   PARTS OF A FIGURE TO CLICK (tap): sides "AB", angles "∠BAC", corners
   "·A". ans the right ones; max how many (1: another click changes it).
   ===================================================================== */
const TAPQ = (o, z) => { const s = stepOf(o.cat, "tap", Object.assign({ picks:[], mk:null, max:z.ans.length, why:o.why, H:236 }, z)); s.D = figD(s.F, { W:430, H:s.H, u:16, px:30 }); const it = itemOf(Object.assign({ sig:z.ans.join() + JSON.stringify(s.F.nm || 0) }, o), s); it.calc = false; return it; };
const tpN = (s, k) => { const F0 = s.F, m = x => F0.nm && F0.nm[x] || x; return k[0] === "∠" ? `∠${[...k.slice(1)].map(m).join("")}` : k[0] === "·" ? m(k[1]) : [...k].map(m).join(""); };
const lerpQ = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/* where a part is: a line, or a wedge */
function partG(s, k, c, on, hit){
  const D = s.D, q = D.q; if(k[0] === "∠"){ const z = k.slice(1), p = q[z[1]], [h, d] = anF(s.F, z, s.F.an[z] && s.F.an[z].rf), r = Math.min(hit ? 46 : 38, FX.dist(p, q[z[0]]) * .6, FX.dist(p, q[z[2]]) * .6); return `<path d="${FX.arcQ(p, h, d, r)}L${f1n(p[0])} ${f1n(p[1])}Z"${hit ? ' fill="transparent"' : ` fill="${c}" fill-opacity=".3" stroke="${c}" stroke-width="3" stroke-linejoin="round"`}/>`; }
  if(k[0] === "·"){ const p = q[k[1]]; return `<circle cx="${f1n(p[0])}" cy="${f1n(p[1])}" r="${hit ? 26 : 12}"${hit ? ' fill="transparent"' : ` fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="3"`}/>`; }
  const a = q[k[0]], b = q[k[1]], e = hit ? .1 : 0, p1 = lerpQ(a, b, e), p2 = lerpQ(a, b, 1 - e); return `<line x1="${f1n(p1[0])}" y1="${f1n(p1[1])}" x2="${f1n(p2[0])}" y2="${f1n(p2[1])}"${hit ? ' stroke="transparent" stroke-width="30" pointer-events="stroke"' : ` stroke="${c}" stroke-width="${on ? 7 : 5}" stroke-linecap="round" stroke-opacity="${on ? .85 : .5}"`}/>`;
}
function tapG(s){ const done = isDone(s), ok = !!s.last, L = done && !ok ? s.ans : s.picks; return L.map(k => partG(s, k, done ? CQ.ok : s.mk && s.mk[k] === false ? CQ.bad : CQ.pick, true)).join(""); }
const tapW = s => { const k = s.parts[0][0]; return k === "∠" ? ["angle", "angles"] : k === "·" ? ["corner", "corners"] : [s.noun || "side", (s.noun || "side") + "s"]; };
const tapMsg = s => { const w = tapW(s), n = s.picks.length, L = s.picks.map(k => nwm(tpN(s, k))); return !n ? `Click ${s.any ? `every ${w[0]} that fits` : s.max === 1 ? `${/^[aeiou]/.test(w[0]) ? "an" : "a"} ${w[0]} in the figure` : `${wordN(s.max)} ${w[1]} in the figure`}.` : n < s.max && !s.any ? `${listAnd(L)}, and ${s.max - n === 1 ? "one more" : `${wordN(s.max - n)} more`}.` : `${listAnd(L)}.`; };
const tapHTML = (it, s) => { const done = isDone(s), D = s.D; return `<div class="plotQ gfQ${done ? " done" : ""}"><svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" style="--vw:${Math.round(D.W)}" role="group" aria-label="${esc(`A figure. Click ${tapW(s)[1]}.`)}">${D.inner}<g id="gfG" class="gfSel">${tapG(s)}</g>${done ? "" : `<g>${s.parts.map(k => `<g class="gfH" data-k="${k}" tabindex="0" role="button" aria-pressed="${s.picks.includes(k)}" aria-label="${esc(cap(tapW(s)[0]) + " " + tpN(s, k))}">${partG(s, k, "", false, true)}<g class="gfO">${partG(s, k, "#7c3aed", false)}</g></g>`).join("")}</g>`}</svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${tapMsg(s)}</span></div>`}</div>`; };
function bindTap(s){
  const svg = $("gfS"), put = k => { s.mk = null; const i = s.picks.indexOf(k); if(i >= 0) s.picks.splice(i, 1); else { if(!s.any && s.picks.length >= s.max) s.picks.shift(); s.picks.push(k); } $("gfG").innerHTML = tapG(s); $("gfM").innerHTML = tapMsg(s); svg.querySelectorAll(".gfH").forEach(g => g.setAttribute("aria-pressed", s.picks.includes(g.dataset.k))); };
  svg.querySelectorAll(".gfH").forEach(g => { g.addEventListener("click", () => put(g.dataset.k)); g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); e.stopPropagation(); put(g.dataset.k); } }); });
}
function markTap(it, s){
  const w = tapW(s); if(!s.picks.length) return { invalid:`Click ${s.max === 1 && !s.any ? `${/^[aeiou]/.test(w[0]) ? "an" : "a"} ${w[0]}` : `the ${w[1]}`} first.` }; if(!s.any && s.picks.length < s.max) return { invalid:`Click ${s.max - s.picks.length === 1 ? "one more" : `${wordN(s.max - s.picks.length)} more`}.` };
  const wr = s.picks.filter(k => !s.ans.includes(k)), ms = s.ans.filter(k => !s.picks.includes(k)); if(!wr.length && !ms.length) return { ok:true };
  s.mk = Object.fromEntries(s.picks.map(k => [k, s.ans.includes(k)])); return { ok:false, fix:`${wr.length ? (s.whyK && s.whyK(wr[0]) || `${nwm(tpN(s, wr[0]))} isn’t one.`) : `${ms.length === 1 ? "One is" : `${cap(wordN(ms.length))} are`} missing.`} ${s.why()}` };
}

/* =====================================================================
   PUT THE MARKS ON (mark): t equal lengths, ar parallel sides, bx a right
   angle, a equal angles. A click changes the mark: none, one, two, none.
   What the marks say is tested, not how many strokes are used.
   want: { t:[["AB", "AD"], …], ar:[…], bx:["A"], a:[["B", "D"]] }
   ===================================================================== */
const MKT = { t:"Equal sides", ar:"Parallel sides", bx:"Right angle", a:"Equal angles" }, MKN = { t:3, ar:3, bx:2, a:3 };
const MARKQ = (o, z) => { const s = stepOf(o.cat, "mark", Object.assign({ m:{ t:{}, ar:{}, bx:{}, a:{} }, why:o.why, H:232, tools:["t"], sides:null, cor:null }, z)); s.tool = s.tools[0]; const it = itemOf(Object.assign({ sig:JSON.stringify([z.want, z.F.nm || 0]) }, o), s); it.calc = false; return it; };
const angOf4 = (s, c) => s.F.p.D ? Z4["ABCD".indexOf(c)] : Z3["ABC".indexOf(c)];
/* the figure with these marks on it */
function mkFig(s, m, col){ const F0 = Object.assign({}, s.F, { t:Object.assign({}, m.t), ar:Object.assign({}, m.ar), an:{} }); Object.keys(m.bx).forEach(c => { if(m.bx[c]) F0.an[c === "M" ? "BMC" : angOf4(s, c)] = { box:1, c:col }; }); Object.keys(m.a).forEach(c => { if(m.a[c]) F0.an[angOf4(s, c)] = Object.assign(F0.an[angOf4(s, c)] || {}, { n:m.a[c], c:col || CQ.eq }); }); return figD(F0, { W:430, H:s.H, u:16, px:30 }); }
/* groups that share a mark */
const grpM = o => { const g = {}; Object.keys(o).forEach(k => { if(o[k]) (g[o[k]] = g[o[k]] || []).push(k); }); return Object.values(g).map(L => L.sort()); }, sigM = L => L.map(g => g.slice().sort().join("+")).sort().join("|");
const wantM = s => { const m = { t:{}, ar:{}, bx:{}, a:{} }; ["t", "ar", "a"].forEach(k => (s.want[k] || []).forEach((g, i) => g.forEach(x => { m[k][x] = i + 1; }))); (s.want.bx || []).forEach(x => { m.bx[x] = 1; }); return m; };
const mkSays = (s, m) => { const n = x => nwm(tpN(s, x)), L = []; grpM(m.t).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => tpN(s, x)).join(" = ")) : `${n(g[0])} has a mark that nothing else has`)); grpM(m.ar).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => tpN(s, x)).join(" ∥ ")) : `${n(g[0])} has an arrow that nothing else has`)); grpM(m.a).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => `∠${tpN(s, "·" + x)}`).join(" = ")) : `the arc at ${n("·" + g[0])} is on its own`)); Object.keys(m.bx).forEach(x => { if(m.bx[x]) L.push(x === "M" ? "the diagonals cross at 90°" : nwm(`∠${tpN(s, "·" + x)} = 90°`)); }); return L; };
const mkPrts = s => s.tool === "t" ? s.sides || s.F.seg.filter(z => typeof z === "string") : s.tool === "ar" ? K4 : (s.cor || Object.keys(s.F.p).filter(k => k !== "M")).concat(s.tool === "bx" && s.F.p.M && s.atM ? ["M"] : []).map(c => "·" + c);
const mkMsg = s => { const L = mkSays(s, s.m); return L.length ? s.quiet ? "Click again for two marks, and again to take them off." : `Your marks say: ${listAnd(L)}.` : `Click ${s.tool === "t" ? aA(s.noun || "side") : s.tool === "ar" ? "a side" : s.atM ? "where the diagonals cross" : "a corner"} to put a mark ${s.atM && s.tool === "bx" ? "there" : "on it"}.`; };
/* each fact that the marks state, and whether it is true of the figure as it is drawn */
function mkFacts(s, m){
  const p = s.F.p, V = k => [p[k[1]][0] - p[k[0]][0], p[k[1]][1] - p[k[0]][1]], hy = v => Math.hypot(v[0], v[1]), near = (a, b, e) => Math.abs(a - b) < e, one = (k, g) => mkSays(s, Object.assign({ t:{}, ar:{}, bx:{}, a:{} }, { [k]:g.reduce((o, x) => (o[x] = 1, o), {}) }))[0], L = [];
  const ang = c => { const z = p.D ? "ABCD" : "ABC", i = z.indexOf(c), n = z.length, a = V(c + z[(i + 1) % n]), b = V(c + z[(i + n - 1) % n]); return Math.acos((a[0] * b[0] + a[1] * b[1]) / hy(a) / hy(b)) * 180 / Math.PI; };
  grpM(m.t).forEach(g => L.push({ k:"t", g, s:one("t", g), tru:g.every(x => near(hy(V(x)), hy(V(g[0])), .02)) }));
  grpM(m.ar).forEach(g => L.push({ k:"ar", g, s:one("ar", g), tru:g.every(x => { const a = V(x), b = V(g[0]); return near((a[0] * b[1] - a[1] * b[0]) / hy(a) / hy(b), 0, .004); }) }));
  grpM(m.a).forEach(g => L.push({ k:"a", g, s:one("a", g), tru:g.every(x => near(ang(x), ang(g[0]), .3)) }));
  Object.keys(m.bx).filter(x => m.bx[x]).forEach(x => { const a = x === "M" ? V("AC") : null, b = a && V("BD"); L.push({ k:"bx", g:[x], s:one("bx", [x]), tru:x === "M" ? near((a[0] * b[0] + a[1] * b[1]) / hy(a) / hy(b), 0, .004) : near(ang(x), 90, .3) }); });
  return L;
}
/* a place to click at a corner is inside the shape */
const mkHit = (s, D, k) => { const S2 = { D, F:s.F }; if(k[0] !== "·") return partG(S2, k, "", false, true); if(k[1] === "M") return partG(S2, k, "", false, true); return partG({ D, F:Object.assign({}, s.F, { an:{} }) }, "∠" + angOf4(s, k[1]), "", false, true); };
function markG(s){ const done = isDone(s), D = mkFig(s, done && !s.last ? wantM(s) : s.m, done ? CQ.ok : null); s.D = D; return D.inner + (done ? "" : `<g>${mkPrts(s).map(k => `<g class="gfH" data-k="${k}" tabindex="0" role="button" aria-label="${esc((k[0] === "·" ? k[1] === "M" ? "The crossing" : "Corner " + tpN(s, k) : "Side " + tpN(s, k)))}">${mkHit(s, D, k)}<g class="gfO">${k[0] === "·" && k[1] !== "M" ? partG({ D, F:s.F }, "∠" + angOf4(s, k[1]), "#7c3aed", false) : partG({ D, F:s.F }, k, "#7c3aed", false)}</g></g>`).join("")}</g>`); }
const markHTML = (it, s) => { const done = isDone(s), inner = markG(s); return `<div class="plotQ gfQ mkQ${done ? " done" : ""}">${done || s.tools.length < 2 ? "" : `<div class="mkT" role="group" aria-label="Which mark?">${s.tools.map(t => `<button type="button" class="mkB${s.tool === t ? " on" : ""}" data-tl="${t}" aria-pressed="${s.tool === t}">${MKT[t]}</button>`).join("")}</div>`}<svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(s.D.W)} ${f1n(s.D.H)}" style="--vw:${Math.round(s.D.W)}" role="group" aria-label="A figure to put marks on"><g id="gfG">${inner}</g></svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${mkMsg(s)}</span><button type="button" class="plotX" id="gfC">Clear</button></div>`}</div>`; };
function bindMark(s){
  const svg = $("gfS"), box = svg.closest(".mkQ"), draw = k => { $("gfG").innerHTML = markG(s); $("gfM").innerHTML = mkMsg(s); if(k){ const e = svg.querySelector(`[data-k="${k}"]`); if(e) e.focus({ preventScroll:true }); } };
  const put = (k, key) => { const t = s.tool, c = k[0] === "·" ? k[1] : k, o = s.m[t]; o[c] = ((o[c] || 0) + 1) % MKN[t]; if(t === "bx" && o[c]) delete s.m.a[c]; if(t === "a" && o[c]) delete s.m.bx[c]; draw(key ? k : null); };
  svg.addEventListener("click", e => { const g = e.target.closest(".gfH"); if(g) put(g.dataset.k); });
  svg.addEventListener("keydown", e => { const g = e.target.closest && e.target.closest(".gfH"); if(g && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); put(g.dataset.k, true); } });
  box.querySelectorAll("[data-tl]").forEach(b => b.addEventListener("click", () => { s.tool = b.dataset.tl; box.querySelectorAll("[data-tl]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); draw(); }));
  $("gfC").addEventListener("click", () => { s.m = { t:{}, ar:{}, bx:{}, a:{} }; draw(); });
}
function markMk(it, s){
  const m = s.m, n = x => nwm(tpN(s, x)); if(!["t", "ar", "bx", "a"].some(k => Object.values(m[k]).some(Boolean))) return { invalid:"Put some marks on the figure first." };
  const one = grpM(m.t).concat(grpM(m.ar)).find(g => g.length < 2); if(one) return { nudge:`The mark on ${n(one[0])} doesn’t say anything yet. What does it match?` }; const o2 = grpM(m.a).find(g => g.length < 2); if(o2) return { nudge:`One arc on its own doesn’t say anything yet. What does ${nwm("∠" + tpN(s, "·" + o2[0]))} match?` };
  const w = wantM(s), D = ["t", "ar", "a", "bx"].filter(k => k === "bx" ? sigM([Object.keys(m.bx).filter(x => m.bx[x])]) !== sigM([Object.keys(w.bx)]) : sigM(grpM(m[k])) !== sigM(grpM(w[k]))); if(!D.length) return { ok:true };
  /* a fact that is there and shouldn't be, or one that is missing */
  const says = mkFacts(s, m), wd = mkFacts(s, w), XS = says.filter(x => !wd.some(y => y.s === x.s)), ex = XS.find(x => !x.tru) || XS.find(x => !wd.some(y => y.k === x.k && x.g.every(z => y.g.includes(z)))) || XS[0], ms = wd.find(x => !says.some(y => y.s === x.s));
  if(!ex) return { ok:false, fix:`Right so far, but nothing on your figure says ${ms.s} yet. ${s.why()}` };
  const part = ex.tru && wd.some(y => y.k === ex.k && ex.g.every(z => y.g.includes(z)));
  return { ok:false, fix:`Your marks say ${ex.s}. ${s.whyX && s.whyX(plainT(ex.s)) || (part ? "That is true, but there is more to show." : ex.tru ? "That is true, but it isn’t what the question asks for." : s.quiet ? "Nothing that we are told makes that certain." : "That isn’t what we are told.")} ${s.why()}` };
}

/* =====================================================================
   PULL A CORNER ON A GRID OF DOTS (pull): it lands on a dot, so equal and
   90° are exact. chk(P) is true, or what is wrong with it. Or choose dots
   (dots): every place that works.
   g: [across, up] · P the corners · mv the ones that move · n letters
   ===================================================================== */
const PULLQ = (o, z) => { const s = stepOf(o.cat, "pull", Object.assign({ why:o.why, moved:false, say:"" }, z)); s.P = z.P.map(p => p.slice()); s.P0 = z.P.map(p => p.slice()); const it = itemOf(Object.assign({ sig:JSON.stringify([z.P, z.sol, z.n]) }, o), s); it.calc = false; return it; };
const DOTSQ = (o, z) => { const s = stepOf(o.cat, "dots", Object.assign({ why:o.why, on:[], mk:null }, z)); const it = itemOf(Object.assign({ sig:JSON.stringify([z.P, z.ans]) }, o), s); it.calc = false; return it; };
const grdG = s => { const [w, h] = s.g, c = Math.min(420 / w, 262 / h, 40), m = 17; return { c, m, W:w * c + 2 * m, H:h * c + 2 * m, X:x => m + x * c, Y:y => m + (h - y) * c, inv:(px, py) => [clamp(Math.round((px - m) / c), 0, w), clamp(Math.round(h - (py - m) / c), 0, h)] }; };
/* equal sides and right angles of what was made, marked once it is checked */
function factG(s, P, g, c){
  const n = P.length, L = P.map((p, i) => d2(p, P[(i + 1) % n])), grp = {}, out = []; L.forEach((l, i) => { (grp[l] = grp[l] || []).push(i); }); let k = 0; Object.values(grp).filter(z => z.length > 1).forEach(z => { k++; z.forEach(i => { const a = P[i], b = P[(i + 1) % n], q = [g.X(a[0]), g.Y(a[1])], r = [g.X(b[0]), g.Y(b[1])], d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, u = [(r[0] - q[0]) / d, (r[1] - q[1]) / d]; for(let j = 0; j < k; j++){ const t = (j - (k - 1) / 2) * 6, x = (q[0] + r[0]) / 2 + u[0] * t, y = (q[1] + r[1]) / 2 + u[1] * t; out.push(`<path d="M${f1n(x - u[1] * 7)} ${f1n(y + u[0] * 7)}L${f1n(x + u[1] * 7)} ${f1n(y - u[0] * 7)}" stroke="${CQ.eq}" stroke-width="3" stroke-linecap="round"/>`); } }); });
  P.forEach((p, i) => { const a = P[(i + 1) % n], b = P[(i + n - 1) % n]; if(dtG(p, a, b) || !crG(p, a, b)) return; const q = [g.X(p[0]), g.Y(p[1])], u = z => { const v = [g.X(z[0]) - q[0], g.Y(z[1]) - q[1]], d = Math.hypot(...v) || 1; return [v[0] / d * 13, v[1] / d * 13]; }, s1 = u(a), s2 = u(b); out.push(`<path d="M${f1n(q[0] + s1[0])} ${f1n(q[1] + s1[1])}l${f1n(s2[0])} ${f1n(s2[1])}L${f1n(q[0] + s2[0])} ${f1n(q[1] + s2[1])}" fill="none" stroke="${CQ.ra}" stroke-width="2.6"/>`); }); void c; return out.join("");
}
/* letters outside the shape, and never on a line of it */
function letG(s, P, g){ const n = P.length, c = [P.reduce((a, p) => a + p[0], 0) / n, P.reduce((a, p) => a + p[1], 0) / n]; return P.map((p, i) => { const a = P[(i + 1) % n], b = P[(i + n - 1) % n], u = z => { const v = [z[0] - p[0], z[1] - p[1]], d = Math.hypot(...v) || 1; return [v[0] / d, v[1] / d]; }, x = u(a), y = u(b); let v = [-(x[0] + y[0]), -(x[1] + y[1])], d = Math.hypot(...v); if(d < .15){ v = [-x[1], x[0]]; if(v[0] * (p[0] - c[0]) + v[1] * (p[1] - c[1]) < 0) v = [-v[0], -v[1]]; d = 1; } const R = 21; let tx = g.X(p[0]) + v[0] / d * R, ty = g.Y(p[1]) - v[1] / d * R + 6; if(ty < 15 || ty > g.H - 3){ ty = clamp(ty, 15, g.H - 4); tx = g.X(p[0]) + (v[0] < 0 || v[0] === 0 && p[0] * 2 > s.g[0] ? -R : R); } if(tx < 9 || tx > g.W - 9){ tx = clamp(tx, 9, g.W - 9); ty = clamp(g.Y(p[1]) + (v[1] > 0 ? -R + 5 : R + 7), 15, g.H - 4); } return `<text class="ui halo" x="${f1n(tx)}" y="${f1n(ty)}" font-size="18" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; }).join(""); }
function pullG(s){
  const g = grdG(s), done = isDone(s), ok = !!s.last, P = done && !ok ? s.sol : s.P, col = done ? CQ.ok : s.mk ? CQ.bad : CQ.line; let h = "";
  h += `<path d="M${P.map(p => f1n(g.X(p[0])) + " " + f1n(g.Y(p[1]))).join("L")}Z" fill="${done ? "#dcfce7" : s.mk ? "#fee2e2" : "#eef2ff"}" fill-opacity=".75" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`;
  if(done || s.facts) h += factG(s, P, g); h += letG(s, P, g);
  P.forEach((p, i) => { const mv = s.mv.includes(i); h += mv && !done ? `<g class="gfP1" data-h="${i}" tabindex="0" role="slider" aria-label="${esc(`Corner ${s.n[i]}. Use the arrow keys.`)}" aria-valuetext="${p[0]} across, ${p[1]} up"><circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="11" fill="${CQ.pick}" stroke="#fff" stroke-width="3"/></g>` : `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="5" fill="${done ? CQ.ok : CQ.ink}"/>`; });
  return h;
}
function dotsG(s){ const g = grdG(s), done = isDone(s), ok = !!s.last, [a, b] = s.P, L = done && !ok ? s.ans : s.on; let h = s.ln ? `<line x1="${f1n(g.X(s.ln[0][0]))}" y1="${f1n(g.Y(s.ln[0][1]))}" x2="${f1n(g.X(s.ln[1][0]))}" y2="${f1n(g.Y(s.ln[1][1]))}" stroke="#fdba74" stroke-width="13" stroke-linecap="round" stroke-opacity=".55"/>` : "";
  L.forEach(i => { const c = s.cand[i]; h += `<path d="M${f1n(g.X(a[0]))} ${f1n(g.Y(a[1]))}L${f1n(g.X(c[0]))} ${f1n(g.Y(c[1]))}L${f1n(g.X(b[0]))} ${f1n(g.Y(b[1]))}" fill="none" stroke="${done ? "#86efac" : "#c4b5fd"}" stroke-width="1.8"/>`; });
  h += `<path d="M${f1n(g.X(a[0]))} ${f1n(g.Y(a[1]))}L${f1n(g.X(b[0]))} ${f1n(g.Y(b[1]))}" stroke="${CQ.line}" stroke-width="4" stroke-linecap="round"/>`; [a, b].forEach((p, i) => { h += `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="5" fill="${CQ.ink}"/><text class="ui halo" x="${f1n(g.X(p[0]) + (i ? 10 : -10))}" y="${f1n(Math.min(g.H - 3, g.Y(p[1]) + 17))}" font-size="18" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; });
  s.cand.forEach((p, i) => { const on = L.includes(i), bad = !done && s.mk && on && !s.ans.includes(i); h += `<circle class="gfD" data-d="${i}"${done ? "" : ` tabindex="0" role="button" aria-pressed="${on}" aria-label="Dot ${i + 1}"`} cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="${on ? 9 : 6.500}" fill="${on ? done ? CQ.ok : bad ? CQ.bad : CQ.pick : "#fff"}" stroke="${on ? "#fff" : "#c2410c"}" stroke-width="2.4"/>`; }); return h; }
const dotBg = s => { const g = grdG(s); let h = `<rect x="0" y="0" width="${f1n(g.W)}" height="${f1n(g.H)}" fill="#fff"/>`; for(let x = 0; x <= s.g[0]; x++) for(let y = 0; y <= s.g[1]; y++) h += `<circle cx="${f1n(g.X(x))}" cy="${f1n(g.Y(y))}" r="2.2" fill="#94a3b8"/>`; return h; };
const pullMsg = s => s.t === "dots" ? s.on.length ? `${cap(wordN(s.on.length))} chosen. Click one again to take it off.` : "Click the dots." : s.say ? `<b class="nSay">${s.say}</b>` : s.moved ? "" : `Drag ${listOr(s.mv.map(i => nwm(s.n[i])))}, or click a dot.`;
const pullHTML = (it, s) => { const g = grdG(s), done = isDone(s); return `<div class="plotQ gfQ grQ${done ? " done" : ""}"><svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(g.W)} ${f1n(g.H)}" style="--vw:${Math.round(g.W)}" role="group" aria-label="A grid of dots">${dotBg(s)}<g id="gfG">${s.t === "dots" ? dotsG(s) : pullG(s)}</g></svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${pullMsg(s)}</span></div>`}</div>`; };
function bindPull(s){
  const svg = $("gfS"), g = grdG(s), draw = k => { $("gfG").innerHTML = s.t === "dots" ? dotsG(s) : pullG(s); $("gfM").innerHTML = pullMsg(s); if(k != null){ const e = svg.querySelector(k); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / g.W, r.height / g.H); return [(e.clientX - r.left - (r.width - g.W * z) / 2) / z, (e.clientY - r.top - (r.height - g.H * z) / 2) / z]; };
  if(s.t === "dots"){
    const put = i => { s.mk = null; const k = s.on.indexOf(i); if(k >= 0) s.on.splice(k, 1); else s.on.push(i); };
    svg.addEventListener("click", e => { const p = at(e), b = s.cand.map((c, i) => [i, Math.hypot(g.X(c[0]) - p[0], g.Y(c[1]) - p[1])]).sort((x, y) => x[1] - y[1])[0]; if(b && b[1] < 24){ put(b[0]); draw(); } });
    svg.addEventListener("keydown", e => { const d = e.target.dataset && e.target.dataset.d; if(d != null && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); put(+d); draw(`[data-d="${d}"]`); } }); return;
  }
  let D = null; const nearH = p => { const b = s.mv.map(i => [i, Math.hypot(g.X(s.P[i][0]) - p[0], g.Y(s.P[i][1]) - p[1])]).sort((x, y) => x[1] - y[1])[0]; return b && b[1] < 34 ? b[0] : null; };
  const put = (i, q) => { if(s.P.some((z, k) => k !== i && z[0] === q[0] && z[1] === q[1])) return; if(q[0] === s.P[i][0] && q[1] === s.P[i][1]) return; s.P[i] = q; s.moved = true; s.mk = null; s.say = ""; draw(); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e), h = nearH(p); D = { h, from:p, mv:false }; if(h == null) return; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = nearH(p) != null ? "grab" : "pointer"; return; } if(D.h == null) return; if(Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) > 5) D.mv = true; if(D.mv) put(D.h, g.inv(p[0], p[1])); });
  const up = e => { const d = D; D = null; svg.classList.remove("drag"); if(!d || e.type === "pointercancel") return; const p = at(e); if(d.h == null && Math.hypot(p[0] - d.from[0], p[1] - d.from[1]) < 9 && s.mv.length === 1) put(s.mv[0], g.inv(p[0], p[1])); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on the corner moves it; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && nearH(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const h = e.target.closest && e.target.closest("[data-h]"), k = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !k) return; e.preventDefault(); const i = +h.dataset.h; let q = s.P[i].slice(); do { q = [q[0] + k[0], q[1] + k[1]]; } while(s.P.some((z, j) => j !== i && z[0] === q[0] && z[1] === q[1])); if(q[0] < 0 || q[1] < 0 || q[0] > s.g[0] || q[1] > s.g[1]) return; put(i, q); const el = svg.querySelector(`[data-h="${i}"]`); if(el) el.focus({ preventScroll:true }); });
}
function markPull(it, s){
  if(s.t === "dots"){ if(!s.on.length) return { invalid:"Click the dots first." }; const wr = s.on.find(i => !s.ans.includes(i)), ms = s.ans.filter(i => !s.on.includes(i)).length; if(wr == null && !ms) return { ok:true }; s.mk = 1; return { ok:false, fix:`${wr != null ? s.whyD ? s.whyD(s.cand[wr]) : "One of them doesn’t work." : `Those work, but there ${ms === 1 ? "is one more" : `are ${wordN(ms)} more`}.`} ${s.why()}` }; }
  if(!s.moved) return { invalid:`Drag ${listOr(s.mv.map(i => nwm(s.n[i])))} first.` }; const c = s.chk(s.P); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; if(c && c.invalid) return { invalid:c.invalid }; s.mk = 1; return { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}

/* numbers that a student finds: they are tested together */
const MAKEQ = (o, fields, tpl, chk) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.calc = !!o.calc; return it; };
function markMake(it, s){
  const one = s.fields.map((f, i) => { const raw = s.vals[i]; if(empty(raw)) return { invalid:PARSE_MSG.vals }; const r = readNum(raw); return r.err ? { invalid:"Type a number in every box." } : r; }), bad = one.find(r => r.invalid); if(bad) return bad; const c = s.chk(one);
  return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : c && c.invalid ? { invalid:c.invalid } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field) && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span><input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 15 : 26);
    return `<div class="fmR${gph ? " gph" : long ? " long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""}" role="group" aria-label="${esc(plainT(r.lab))}"><span class="fmL">${r.lab}</span><span class="fmB" style="--n:${r.opts.length}">${r.opts.map(z => { const on = s.picks[i] === z[0], k = lock && r.ans === z[0] ? " right" : on ? m : ""; return `<button class="cfB${on ? " on" : ""}${k}" type="button" data-cf="${i}|${z[0]}" aria-pressed="${on}"${lock ? " disabled" : ""}${gph ? ` aria-label="${esc(z[1].name || "A graph")}"` : ""}>${typeof z[1] === "string" ? `<span>${NB(z[1])}</span>` : z[1].svg}</button>`; }).join("")}</span></div>`; }).join("")}${s.tip && !lock ? `<div class="typeHint">${s.tip}</div>` : ""}</div>`;
}
function markForm(it, s){
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markNum(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* =====================================================================
   QUADRILATERALS (qu) — name one in order; convex or not; the properties
   of the six special ones and their marks; which names still fit; why a
   shape has more than one name. From Is a Square a Rectangle?
   NESA dot points 3 to 8. A trapezium has at least one pair of parallel
   sides, so a parallelogram is a trapezium (Jeff, 19 and 27 Dec).
   ===================================================================== */
const { FQ:FCT, CL:CLU, KN:KNM, stateK:stK, SH2:SHP, UPN:UPS, KIN:KNS } = SQE, SIX6 = ["parallelogram", "rectangle", "rhombus", "square", "kite", "trapezium"];
const spinQ = (P, level) => turnQ(P, trnL(level)), lcF = s => s.charAt(0).toLowerCase() + s.slice(1), mixN = (n, o) => nwm(o.map(i => n[i]).join(""));
/* from the tool's marks to a figure's */
const mkO = m => ({ ar:m.ar, t:m.t, a:m.a, box:m.box, dg:m.dg ? 1 : 0, dt:m.dt || (m.de ? null : null), db:m.db });
const isFc = (z, f) => FCT[f].y.includes(z);
/* why a fact isn't true of every one of these */
function notEv(z, f){ const up = (KNS[z] || []).filter(k => k !== z && isFc(k, f)); const sp = ["parallelogram", "rectangle", "rhombus", "square"].find(k => up.includes(k)); return sp ? `Only when it is ${aA(sp)} as well.` : z === "trapezium" ? "Only some trapeziums are like that." : "Only some of them are like that."; }

/* ---------- names in order ---------- */
const acr = (n, o) => { const k = [0, 1, 2, 3].find(i => (o[i] - o[(i + 1) % 4] + 4) % 4 === 2); return `From ${nwm(n[o[k]])} to ${nwm(n[o[(k + 1) % 4]])} you would go straight across the middle.`; };
const GOOD4 = [[1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2], [0, 3, 2, 1], [3, 2, 1, 0], [2, 1, 0, 3]], BAD4 = [[0, 2, 1, 3], [0, 1, 3, 2], [1, 3, 0, 2], [2, 3, 1, 0], [3, 1, 2, 0], [1, 0, 2, 3]];
function quRound(level){
  const n = tl4(level), s = rnd(0, 4), d = trnL(level), P = turnQ(SQE.CV[s], d), F0 = quaFig(P, { n }), pic = figP(F0, { H:220 }), k = pick(lvAt(level, [["name", "diag"], ["name", "diag", "adj"], ["not", "not", "name"], ["not"]]));
  const mq = level === "sweet" ? { kind:"round", n, s, d } : { kind:"names", n, s, v:2, d };
  if(k === "name"){ const ok = level === "sweet" ? [0, 1, 2, 3] : pick(GOOD4), W = shuffle(BAD4).slice(0, 2); return CH({ cat:"qu-names", key:"round", q:"Which of these is a name for this quadrilateral?", pic, ...sqQ_(1, mq, { after:true, land:level === "sweet" ? "name" : "back" }), why:() => `Put your pen on a corner, and go round the edge: ${mixN(n, ok)}. You can start at any corner, and go either way.` }, [[mixN(n, ok)]].concat(W.map(o => [mixN(n, o), acr(n, o)])), 3); }
  if(k === "not"){ const W = shuffle(GOOD4).slice(0, 3), bad = pick(BAD4); return CH({ cat:"qu-names", key:"roundN", q:"Three of these are names for this quadrilateral. Which one <b>isn’t</b>?", pic, ...sqQ_(1, mq, { after:true, land:"rev4" }), why:() => acr(n, bad) }, [[mixN(n, bad)]].concat(W.map(o => [mixN(n, o), `${mixN(n, o)} goes round the edge, one corner at a time.`])), 4); }
  if(k === "diag"){ const i = rnd(0, 1), dg = nwm(i ? n[1] + n[3] : n[0] + n[2]); return CH({ cat:"qu-names", key:"diag", q:"Which one is a <b>diagonal</b> of this quadrilateral?", pic, ...sqQ_(1, { kind:"round", n, s, d }, { after:true, land:"diag" }), why:() => `A diagonal joins two opposite corners: ${nwm(n[0] + n[2])} or ${nwm(n[1] + n[3])}.` }, [[dg], [sd4(n, rnd(0, 1)), "That is a side. Its two corners are next to each other."], [sd4(n, rnd(2, 3)), "That is a side. Its two corners are next to each other."]], 3); }
  const v = rnd(0, 3); return CH({ cat:"qu-names", key:"adj", q:`Which two sides are <b>next to each other</b> (adjacent)?`, pic, ...sqQ_(1, { kind:"round", n, s, d }, { after:true, land:"opp" }), why:() => "Two sides next to each other share a corner. Opposite sides don’t touch." }, [[`${sd4(n, v)} and ${sd4(n, (v + 1) % 4)}`], [`${sd4(n, 0)} and ${sd4(n, 2)}`, "Those two don’t touch. They are opposite sides."], [`${sd4(n, 1)} and ${sd4(n, 3)}`, "Those two don’t touch. They are opposite sides."]], 3);
}
/* ---------- click it ---------- */
function quTap(level){
  const n = tl4(level), s = rnd(0, 4), d = trnL(level), F0 = quaFig(turnQ(SQE.CV[s], d), { n }), k = pick(["opp", "opp", "opA", "at"]), i = rnd(0, 3), mq = { kind:"round", n, s, d }, U = sqQ_(1, mq, { after:true, land:"opp" });
  if(k === "opA") return TAPQ({ cat:"qu-names", key:"opA", q:`Click the angle that is <b>opposite</b> ${an1(n[i])}.`, ...U, why:() => `Opposite angles are across from each other: ${an1(n[i])} and ${an1(n[(i + 2) % 4])}.` }, { F:F0, parts:Z4.filter((z, j) => j !== i).map(z => "∠" + z), ans:["∠" + Z4[(i + 2) % 4]], whyK:() => "That one is next to it. A side joins the two of them." });
  if(k === "at") return TAPQ({ cat:"qu-names", key:"at", q:`Click the <b>two sides</b> that meet at ${nwm(n[i])}.`, ...U, why:() => `${sd4(n, i)} and ${sd4(n, (i + 3) % 4)} both touch ${nwm(n[i])}. They are adjacent sides.` }, { F:F0, parts:K4, ans:[K4[i], K4[(i + 3) % 4]], whyK:c => `${sd4(n, K4.indexOf(c))} doesn’t touch ${nwm(n[i])}.` });
  return TAPQ({ cat:"qu-names", key:"opp", q:`Click the side that is <b>opposite</b> ${sd4(n, i)}.`, ...U, why:() => `Opposite sides don’t touch. ${sd4(n, (i + 2) % 4)} doesn’t touch ${sd4(n, i)}.` }, { F:F0, parts:K4.filter((z, j) => j !== i), ans:[K4[(i + 2) % 4]], whyK:c => `${sd4(n, K4.indexOf(c))} touches ${sd4(n, i)}, so it is next to it.` });
}
/* ---------- convex or not ---------- */
const rotL = (P, k) => P.map((_, i) => P[(i + k) % 4]);
function quCvx(level){
  if(level === "sweet"){ const f = P => figO(quaFig(turnQ(P, pick([0, 0, 40, 160, 220, 310])), {}), "a quadrilateral", 12), no = P => { const z = quaFig(P, {}); z.no = "ABCD"; return z; }, g = P => figO(no(turnQ(P, pick([0, 25, 160, 200, 310]))), "a quadrilateral", 12); void f; return CH({ cat:"qu-convex", key:"cvxP", gph:true, q:"Which quadrilateral is <b>non-convex</b>?", ...sqQ_(1, { kind:"cvx", n:"PQRS", t:"n", s:rnd(0, 3), v:1, d:0 }, { after:true, land:"dia" }), why:() => "One of its corners points in, so one diagonal is outside the shape." }, [[g(pick(SQE.NCV))]].concat(shuffle(SQE.CV).slice(0, 3).map(P => [g(P), "All of its corners point out, and both diagonals are inside. It is convex."])), 4); }
  const n = tl4(level), s = rnd(0, 3), v = rnd(0, 3), d = trnL(level), yes = half(), mq = { kind:"cvx", n, t:yes ? "n" : "c", s, v, d }, R = SQE.derive(Object.assign({ tab:1 }, mq)), F0 = quaFig(R.P, { n });
  if(yes && half()) return TAPQ({ cat:"qu-convex", key:"cvxT", q:`${nwm(n)} is <b>non-convex</b>. Click the corner that points in.`, ...sqQ_(1, mq, { after:true, land:"crn" }), why:() => `The angle inside at ${nwm(n[R.v])} is more than 180°.` }, { F:F0, parts:["·A", "·B", "·C", "·D"], ans:["·" + LT4[R.v]], whyK:c => `The angle inside at ${nwm(n[LT4.indexOf(c[1])])} is less than 180°.` });
  return FORMQ({ cat:"qu-convex", key:"cvxW", q:`Is ${nwm(n)} convex?`, pic:figP(F0, { H:210 }), ...sqQ_(1, mq, { after:true, land:"dia" }), why:() => yes ? `One corner points in. The angle inside at ${nwm(n[R.v])} is more than 180°, and one diagonal is outside.` : "Every corner points out, and both diagonals stay inside." }, [rowOrd("Is it convex?", [["Yes", "One corner points in."], ["No", "Every corner points out."]], yes ? 1 : 0), rowPick("Because…", [[yes ? "One diagonal is outside the shape" : "Both diagonals are inside the shape"], yes ? ["Its sides are all different", "Convex shapes can have different sides too."] : ["Its sides are all different", "That isn’t what convex means."], yes ? ["Both diagonals are inside the shape", "Draw them. One of them is outside."] : ["One diagonal is outside the shape", "Draw them. Both stay inside."]])]);
}
/* ---------- a name from the marks ---------- */
const NEEDW = { rectangle:"four right angles", rhombus:"four equal sides", square:"four equal sides and four right angles", parallelogram:"two pairs of parallel sides", kite:"two pairs of equal sides, next to each other", trapezium:"a pair of parallel sides" };
function quName(level){
  const c = rnd(0, level === "sweet" ? 5 : SQE.MKN.length - 1), n = tl4(level), mq = { kind:"name", c, n, s:rnd(0, 2), d:trnL(level) }; if(level !== "sweet") mq.k = half() ? 1 : 0; const R = SQE.derive(Object.assign({ tab:3 }, mq)), z = R.z, st = R.st;
  const W = shuffle(SIX6.filter(x => x !== z)).map(x => [cap(x), st[x] === "y" ? `That is true, but ${z} says more.` : st[x] === "m" ? `It could be, but nothing is marked that gives it ${NEEDW[x]}.` : "The marks rule that out.", st[x]]), L = W.filter(w => w[2] === "m").slice(0, 2).concat(W.filter(w => w[2] === "y").slice(0, 1), W.filter(w => w[2] === "n"), W.filter(w => w[2] === "m").slice(2)).slice(0, 3);
  return CH({ cat:"qu-marks", key:"name" + z, sig:JSON.stringify(R.c), q:"Use only the marks. What <b>must</b> it be? Choose the name that says the most.", pic:ePic("sq", Object.assign({ tab:3 }, mq), "read"), ...sqQ_(3, mq, { start:"read", stop:"read", land:"nm" }), why:() => `The marks say: ${R.c.map(k => lcF(CLU[k].t.replace(/\.$/, "").replace(/^Its? /, m => m === "It " ? "it " : "its "))).join(", and ")}. So it is ${aA(z)}.` }, [[cap(z)]].concat(L.map(w => [w[0], w[1]])), 4);
}
/* ---------- what is true of every one? ---------- */
const evW = z => `every ${z}`;
/* the fold or the turn that shows this fact */
const facM = (z, f) => SQE.FB.some(p => p[0] === z && p[1] === f) ? sqQ_(2, { kind:"fact", z, f, s:0 }, { after:true, land:"tst" }) : sqQ_(2, { kind:"test", z, s:0 }, { after:true, land:f === "deq" ? "Vf" : ["all", "dpp", "dan", "kit"].includes(f) || ["kite", "square"].includes(z) ? "X1f" : z === "trapezium" ? "SL" : "Hf" });
function quFact(level){
  void level; const z = pick(SIX6.slice(0, 5)), Y = Object.keys(FCT).filter(f => isFc(z, f)), N0 = Object.keys(FCT).filter(f => !isFc(z, f)); if(N0.length < 2 && z !== "square") return null;
  if(z === "square"){ const f = pick(["deq", "dpp", "all", "ra"]), L = SIX6.filter(x => !isFc(x, f)); return CH({ cat:"qu-facts", key:"factS", q:`Which shape has this property, every time? <b>${FCT[f].t}.</b>`, ...facM("square", f), why:() => `${FCT[f].t} in every square.` }, [["Square"]].concat(shuffle(L).slice(0, 3).map(x => [cap(x), notEv(x, f)])), 4); }
  const f = pick(Y), W = shuffle(N0).slice(0, 3); return CH({ cat:"qu-facts", key:"fact" + z, q:`Which of these is true of <b>${evW(z)}</b>?`, ...facM(z, f), why:() => `In ${evW(z)}, ${lcF(FCT[f].t)}. Fold it or turn it, and it fits.` }, [[FCT[f].t]].concat(W.map(w => [FCT[w].t, notEv(z, w)])), level === "sweet" ? 3 : 4);
}
const TSL = { parallelogram:"Hf", rectangle:"Vf", rhombus:"X1f", square:"X1f", kite:"X1f", trapezium:"SL" };
function quFacts(level){
  const z = pick(["parallelogram", "rectangle", "rhombus", "kite"]), A = Object.keys(FCT), Y = shuffle(A.filter(f => isFc(z, f))), N0 = shuffle(A.filter(f => !isFc(z, f))), k = clamp(rnd(2, 3), 1, Y.length), L = shuffle(Y.slice(0, k).concat(N0.slice(0, (level === "mild" ? 4 : 5) - k)));
  return SORTQ({ cat:"qu-facts", key:"facts", sig:z + L.join(), keep:true, q:`Think of ${aA(`<b>${z}</b>`)}. Which of these are true of <b>every</b> one?`, ...sqQ_(2, { kind:"test", z, s:0 }, { after:true, land:TSL[z] }), nudge:"Lean it over, or stretch it, and keep it that shape.", why:() => `True of ${evW(z)}: ${listAnd(L.filter(f => isFc(z, f)).map(f => lcF(FCT[f].t)))}.` }, L.map(f => [FCT[f].t, isFc(z, f) ? "y" : "n"]), [["y", "Every one"], ["n", "Only some"]]);
}
/* ---------- one property, six shapes ---------- */
function quRow(level){
  const f = pick(level === "sweet" ? ["ra", "all", "eqo"] : level === "mild" ? ["deq", "all", "ra", "eqo"] : ["deq", "dpp", "bis", "dan"]), L = level === "sweet" ? shuffle(SIX6).slice(0, 4) : SIX6; if(level === "sweet" && !L.some(z => isFc(z, f))) L[0] = "square"; const Y = SIX6.filter(z => isFc(z, f));
  return SORTQ({ cat:"qu-facts", key:"row" + f, sig:L.join(), keep:true, q:`${FCT[f].t}. Which shapes have this <b>every time</b>?`, ...sqQ_(2, { kind:"row", f }, { after:true, land:"chk" }), nudge:"Every time means every one of that kind, however it is stretched.", why:() => `Always: ${listAnd(Y)}. The others: only some of them.` }, L.map(z => [cap(z), isFc(z, f) ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}

/* ---------- put the marks on ---------- */
const D4 = ["AM", "CM", "BM", "DM"];
function quMark(level){
  const n = tl4(level), N4 = i => nwm(n[i]), S = i => sd4(n, i), k = pick(lvAt(level, [["paE", "rhE", "reA"], ["kiE", "trP", "paP"], ["rhW", "bis", "dpp", "paP"], ["kiA", "paA", "reD", "rhW"]]));
  const Z = {
    paE:["parallelogram", `${nwm(n)} is a parallelogram. Show that ${eqN(S(0), S(2))} and ${eqN(S(1), S(3))}.`, { t:[["AB", "DC"], ["BC", "AD"]] }, ["t"], "One mark on each side of the first pair, and two marks on each side of the second pair.", "marks", "eqo"],
    rhE:["rhombus", `${nwm(n)} has four equal sides. Show it with marks.`, { t:[["AB", "BC", "DC", "AD"]] }, ["t"], "The same mark on all four sides says that all four are equal.", "marks", "eqo"],
    reA:["rectangle", `All four angles of ${nwm(n)} are 90°. Show it with marks.`, { bx:["A", "B", "C", "D"] }, ["bx"], "A small square in every corner.", "marks", "bde"],
    kiE:["kite", `${nwm(n)} is a kite. Show that ${eqN(S(0), S(3))} and ${eqN(S(1), S(2))}.`, { t:[["AB", "AD"], ["BC", "DC"]] }, ["t"], "One mark on each side of the first pair, and two marks on each side of the second pair.", "marks", "kit"],
    trP:["trapezium", `${nwm(n)} is a trapezium. Show that ${prN(S(0), S(2))}.`, { ar:[["AB", "DC"]] }, ["ar", "t"], "The same arrow on two sides says that they are parallel.", "marks", "one"],
    paP:["parallelogram", `${nwm(n)} is a parallelogram. Show that ${prN(S(0), S(2))} and ${prN(S(1), S(3))}.`, { ar:[["AB", "DC"], ["BC", "AD"]] }, ["ar", "t"], "One arrow on each side of the first pair, and two arrows on each side of the second pair.", "marks", "par"],
    rhW:["rhombus", `${nwm(n)} is a <b>rhombus</b>. Mark what that says about its <b>sides</b>${level === "spicy" ? ", and mark its equal angles" : ""}.`, level === "spicy" ? { t:[["AB", "BC", "DC", "AD"]], a:[["A", "C"], ["B", "D"]] } : { t:[["AB", "BC", "DC", "AD"]] }, ["t", "ar", "bx", "a"], level === "spicy" ? "All four sides are equal, and each angle matches the one across from it." : "All four sides of a rhombus are equal.", "marks", "eqo"],
    bis:["parallelogram", `The diagonals of ${nwm(n)} <b>bisect each other</b>. Mark the four parts of the diagonals.`, { t:[["AM", "CM"], ["BM", "DM"]] }, ["t"], "Bisect means cut in half: the two halves of one diagonal match, and the two halves of the other one match.", "marks", "bis"],
    dpp:["kite", `The diagonals of ${nwm(n)} <b>cross at 90°</b>. Show it on the figure.`, { bx:["M"] }, ["bx", "t"], "A small square where they cross.", "marks", "dpp"],
    kiA:["kite", `${nwm(n)} is a kite with ${eqN(S(0), S(3))}. Mark <b>all</b> of its equal sides and its equal angles.`, { t:[["AB", "AD"], ["BC", "DC"]], a:[["B", "D"]] }, ["t", "ar", "bx", "a"], `${eqN(S(0), S(3))} and ${eqN(S(1), S(2))}. Fold it along ${nwm(n[0] + n[2])}, and ${an1(n[1])} lands on ${an1(n[3])}.`, "marks", "kit"],
    paA:["parallelogram", `${nwm(n)} is a parallelogram. Mark which of its <b>angles</b> are equal.`, { a:[["A", "C"], ["B", "D"]] }, ["a", "t", "ar"], "Opposite angles match. Turn it halfway round, and each one lands on the one across from it.", "marks", "par"],
    reD:["rectangle", `${nwm(n)} is a rectangle. Mark what is true of the four parts of its <b>diagonals</b>.`, { t:[["AM", "CM", "BM", "DM"]] }, ["t", "bx"], "The diagonals of a rectangle are equal, and bisect each other. So all four parts are the same length.", "marks", "bde"]
  }[k];
  const dg = ["bis", "dpp", "reD"].includes(k), P = turnQ(SHP[Z[0]][rnd(0, 1)], trnL(level === "sweet" ? "sweet" : "mild")), F0 = quaFig(P, { n, dg }); if(dg){ F0.p.M = meetF(P[0], P[2], P[1], P[3]); }
  return MARKQ({ cat:"qu-mark", key:"mk" + k, q:Z[1], ...sqQ_(2, { kind:Z[5], c:Z[6], n, s:0 }, k === "paE" || k === "rhE" || k === "reA" || k === "rhW" || k === "kiA" || k === "paA" ? { eng:null, mq:null } : { after:true, land:"pic" }), why:() => Z[4] }, { F:F0, want:Z[2], tools:Z[3], sides:dg ? D4 : null, atM:dg, cor:dg ? [] : null, quiet:level !== "sweet", noun:dg ? "part of a diagonal" : "side" });
}

/* ---------- pull D on the dots. Every place that works is right ---------- */
const nmK = z => z.k === "c";
const PLQ = {
  pa:{ q:"a <b>parallelogram</b>", S:[[[2, 1], [7, 1], [9, 5]], [[1, 2], [6, 1], [9, 4]], [[3, 0], [8, 2], [9, 6]]], ok:z => z.names.includes("parallelogram"), no:z => z.par[0] || z.par[1] ? "Only one pair of its sides is parallel." : "Its opposite sides aren’t parallel yet.", w:n => `From ${n[1]} to ${n[0]} and from ${n[2]} to ${n[3]} have to be the same move.`, m:[2, { kind:"test", z:"parallelogram", s:0 }, "Hf"] },
  re:{ q:"a <b>rectangle</b>", S:[[[3, 1], [9, 1], [9, 5]], [[4, 1], [8, 1], [8, 6]]], ok:z => z.names.includes("rectangle"), no:() => "Its angles aren’t all 90°.", w:n => `From ${n[1]} to ${n[0]} and from ${n[2]} to ${n[3]} have to be the same move.`, m:[2, { kind:"test", z:"rectangle", s:0 }, "Vf"] },
  reT:{ q:"a <b>rectangle</b>", S:[[[3, 0], [9, 3], [7, 7]], [[2, 2], [6, 0], [9, 6]], [[4, 0], [8, 4], [5, 7]]], ok:z => z.names.includes("rectangle"), no:z => z.names.includes("parallelogram") ? "" : "Its angles aren’t all 90°.", w:n => `From ${n[1]} to ${n[0]} and from ${n[2]} to ${n[3]} have to be the same move.`, m:[2, { kind:"test", z:"rectangle", s:0 }, "Vf"] },
  ki:{ q:"a <b>kite</b>", S:[[[6, 0], [9, 4], [6, 6]], [[6, 0], [10, 5], [6, 7]], [[1, 3], [8, 0], [10, 3]]], ok:z => z.names.includes("kite"), no:() => "It doesn’t have two pairs of equal sides next to each other.", w:n => `Fold along ${n[0]}${n[2]}: ${n[3]} has to land on ${n[1]}.`, m:[2, { kind:"test", z:"kite", s:0 }, "X1f"] },
  rh:{ q:"a <b>rhombus</b>", S:[[[2, 1], [7, 1], [10, 5]], [[6, 0], [10, 3], [6, 6]], [[2, 2], [6, 0], [10, 2]]], ok:z => z.names.includes("rhombus"), no:() => "Its four sides aren’t all equal.", w:n => `From ${n[1]} to ${n[0]} and from ${n[2]} to ${n[3]} have to be the same move.`, m:[2, { kind:"test", z:"rhombus", s:0 }, "X1f"] },
  sq:{ q:"a <b>square</b>", S:[[[3, 1], [7, 0], [8, 4]], [[4, 0], [8, 3], [5, 7]], [[3, 2], [8, 1], [9, 6]]], ok:z => z.names.includes("square"), no:() => "It needs four equal sides and four right angles.", w:n => `From ${n[1]} to ${n[0]} and from ${n[2]} to ${n[3]} have to be the same move.`, m:[4, { kind:"isa", c:0 }, "chk"] },
  tr:{ q:"a <b>trapezium</b>, but not a parallelogram", S:[[[1, 1], [10, 1], [8, 5]], [[2, 1], [9, 1], [9, 6]], [[2, 0], [11, 3], [7, 6]]], ok:z => z.names.includes("trapezium") && !z.names.includes("parallelogram"), no:z => z.names.includes("parallelogram") ? "That is a parallelogram: both pairs of sides are parallel." : "None of its sides are parallel.", w:n => `${n[3]}${n[2]} has to go the same way as ${n[0]}${n[1]}, but be a different length.`, m:[2, { kind:"test", z:"trapezium", s:0 }, "SL"] },
  nc:{ q:"<b>non-convex</b>", S:[[[1, 1], [10, 1], [6, 6]], [[2, 1], [10, 0], [8, 7]]], ok:z => z.k === "n", no:() => "Every corner still points out.", w:n => `Take ${n[3]} inside the triangle made by ${n[0]}, ${n[1]} and ${n[2]}.`, m:[1, { kind:"push", n:"ABCD", s:0 }, "push"] },
  eqD:{ q:"a quadrilateral with <b>equal diagonals</b> that <b>isn’t a rectangle</b>", S:[[[2, 1], [8, 1], [7, 4]], [[1, 1], [9, 1], [7, 5]], [[2, 1], [10, 1], [8, 6]]], ok:z => nmK(z) && z.deq && !z.names.includes("rectangle"), no:z => nmK(z) && z.names.includes("rectangle") ? "That is a rectangle." : "Its diagonals aren’t equal yet.", w:n => `${n[1]}${n[3]} has to be as long as ${n[0]}${n[2]}. One way is to copy ${n[2]} on the other side, so that it folds in half down the middle.`, m:[2, { kind:"row", f:"deq" }, "some"] },
  ppD:{ q:"a quadrilateral whose diagonals <b>cross at 90°</b>, but that <b>isn’t a kite</b>", S:[[[1, 3], [4, 0], [10, 3]], [[2, 3], [8, 1], [11, 3]]], ok:z => nmK(z) && z.dpp && !z.names.includes("kite"), no:z => nmK(z) && z.names.includes("kite") ? "That is a kite. Move it a little further along the same line." : "Its diagonals don’t cross at 90° yet.", w:n => `${n[3]} has to be straight above ${n[1]}, but not the same distance from ${n[0]}${n[2]}.`, m:[2, { kind:"row", f:"dpp" }, "chk"] }
};
function pullQd(K){ return level => {
  const k = pick(K), T = PLQ[k], n = tl4(level), g = [12, 7], S1 = pick(T.S), fl = level !== "sweet" && half(), S2 = S1.map(p => [fl ? 12 - p[0] : p[0], p[1]]), xs = S2.map(p => p[0]), ys = S2.map(p => p[1]), sx = rnd(1 - Math.min(...xs) > 0 ? 0 : 1 - Math.min(...xs), Math.max(0, 11 - Math.max(...xs))), sy = Math.max(...ys) < 6 && half() ? 1 : 0, S0 = S2.map(p => [p[0] + sx, p[1] + sy]), good = [], bad = [], put = D => S0.concat([D]); for(let x = 0; x <= g[0]; x++) for(let y = 0; y <= g[1]; y++){ if(S0.some(p => p[0] === x && p[1] === y)) continue; const z = kind4G(put([x, y])); if(z.k === "x" || z.k === "f") continue; if(z.k === "n" && k !== "nc") continue; (T.ok(z) ? good : bad).push([x, y]); }
  if(!good.length || !bad.length) return null; const cx = (S0[0][0] + S0[2][0]) / 2, cy = (S0[0][1] + S0[2][1]) / 2, sol = pick(good), st = shuffle(bad).sort((p, q) => Math.abs(d2(p, [cx, cy]) - 14) - Math.abs(d2(q, [cx, cy]) - 14))[rnd(0, Math.min(5, bad.length - 1))], [tab, m, land] = T.m;
  return PULLQ({ cat:"qu-make", key:"pull" + k, q:`Pull ${nwm(n[3])} so that ${nwm(n)} is ${T.q}.`, ...sqQ_(tab, m, { after:true, land }), why:() => T.w(n) }, { P:put(st), mv:[3], g, n, ways:good.length, sol:put(sol), chk:P => { const z = kind4G(P); return z.k === "x" ? { invalid:`Two of its sides cross. Go round the edge in order: ${n}.` } : z.k === "f" ? { invalid:"Three of its corners are in one line." } : (z.k === "n" && k !== "nc" ? false : T.ok(z)) || (z.k === "n" ? "One corner points in." : T.no(z)); } });
}; }
const quPull = level => pullQd(lvAt(level, [["pa", "re"], ["ki", "reT", "rh"], ["tr", "sq", "nc", "ki"], ["eqD", "ppD", "tr"]]))(level);

/* ---------- which names still fit? ---------- */
const POSC = ["par2", "par1", "eqo", "all", "adj2", "adj1", "ra1", "ra4", "ang", "bis", "deq", "dpp"], PAIRS = POSC.flatMap((a, i) => POSC.slice(i + 1).map(b => [a, b])).filter(C => { const s = stK(C), v = Object.values(s); return v.includes("y") && v.includes("m") && C.every(c => stK([c]) && JSON.stringify(stK([c])) !== JSON.stringify(s)); });
const clT = C => C.map((c, i) => `<div class="cluL"><b>${i + 1}</b><span>${CLU[c].t}</span></div>`).join("");
const whyS = (C, st) => { const y = QN.filter(n => st[n] === "y"), m = QN.filter(n => st[n] === "m"), x = QN.filter(n => st[n] === "n"); return `${y.length ? `It must be ${aA(y[0])}${y.length > 1 ? `, so it is ${listAnd(y.slice(1).map(aA))} too` : ""}.` : ""}${m.length ? ` It could be ${listOr(m.map(aA))}, but nothing here makes it one.` : ""}${x.length ? ` It can’t be ${listOr(x.map(aA))}.` : ""}`; };
function quClue(level){
  const three = level === "spicy" || level === "medium" && Math.random() < .3, c = rnd(0, SQE.CQ.length - 1), C = three ? SQE.CQ[c] : pick(PAIRS), st = stK(C), by = k => shuffle(QN.filter(n => st[n] === k)), L = [by("y")[0], by("m")[0], by("n")[0]].filter(Boolean), rest = shuffle(QN.filter(n => !L.includes(n))), rows = shuffle(L.concat(rest).slice(0, 4));
  return SORTQ({ cat:"qu-clues", key:three ? "clue3" : "clue2", sig:C.join(), keep:true, q:`What do we know about this quadrilateral?<div class="clu">${clT(C)}</div>`, ...(three ? sqQ_(3, { kind:"clues", c }, { after:true, land:"k2" }) : sqQ_(3, { kind:"still", own:1, c:C }, { after:true, land:"show" })), nudge:"Pull it in your head, and keep every clue true.", why:() => whyS(C, st) }, rows.map(n => [cap(n), { y:"m", m:"c", n:"x" }[st[n]]]), [["m", "Must be"], ["c", "Could be"], ["x", "Can’t be"]]);
}

/* ---------- more than one name ---------- */
const HASW = { "square>rectangle":"It has four right angles, and that is all a rectangle needs", "square>rhombus":"It has four equal sides, and that is all a rhombus needs", "rectangle>parallelogram":"Both pairs of its sides are parallel, and that is all a parallelogram needs", "rhombus>parallelogram":"Both pairs of its sides are parallel, and that is all a parallelogram needs", "rhombus>kite":"It has two pairs of equal sides next to each other, and that is all a kite needs", "parallelogram>trapezium":"It has at least one pair of parallel sides, and that is all a trapezium needs", "square>kite":"It has two pairs of equal sides next to each other, and that is all a kite needs", "square>parallelogram":"Both pairs of its sides are parallel, and that is all a parallelogram needs" };
const NOTW = { "rectangle>square":"Its sides don’t all have to be equal", "rhombus>square":"Its angles don’t have to be 90°", "parallelogram>rectangle":"Its angles don’t have to be 90°", "kite>rhombus":"Its four sides don’t all have to be equal", "trapezium>parallelogram":"It only needs one pair of parallel sides", "parallelogram>rhombus":"Its four sides don’t all have to be equal" };
function quIsa(level){
  const c = pick(level === "sweet" ? [0, 1, 2, 3, 7, 8, 10] : upTo(SQE.IA.length)), [x, y] = SQE.IA[c], yes = UPS[x].includes(y), k = `${x}>${y}`;
  return FORMQ({ cat:"qu-more", key:yes ? "isaY" : "isaN", sig:k, q:`Is every <b>${x}</b> ${aA(`<b>${y}</b>`)}?`, ...sqQ_(4, { kind:"isa", c, d:level === "sweet" ? 0 : 1 }, { after:true, land:yes ? "chk" : "need" }), why:() => yes ? `${HASW[k]}. So every ${x} is ${aA(y)} as well.` : `${NOTW[k]}. Only some ${plQ(x)} are ${plQ(y)}.` }, [rowOrd("Every one?", [["Yes", `Pull ${aA(x)}, and keep it ${aA(x)}. It doesn’t have to stay ${aA(y)}.`], ["No", `Check what ${aA(y)} needs. Does ${aA(x)} have it?`]], yes ? 0 : 1), rowPick("Because…", yes ? [[HASW[k]], ["They look alike", "Names come from facts, not from looks."], ["Both of them have four sides", "So does every quadrilateral."]] : [[NOTW[k]], ["They look different", "Names come from facts, not from looks."], [`No ${x} can ever be ${aA(y)}`, `Some of them can. It is ${aA(y)} when it has ${NEEDW[y]}.`]])]);
}
const BW2 = [
  ["It is a rectangle, and it is a rhombus.", "square", { both:0 }, "Four right angles and four equal sides: that is a square."], ["It is a kite, and it is a parallelogram.", "rhombus", { both:1 }, "A parallelogram has equal opposite sides, and a kite has equal sides next to each other. So all four are equal."], ["It is a kite, and it is a rectangle.", "square", { both:2 }, "A rectangle has equal opposite sides, and a kite has equal sides next to each other. So all four are equal, and its angles are 90°."],
  ["It is a rhombus, and one of its angles is 90°.", "square", { still:["all", "ra1"] }, "In a rhombus, if one angle is 90° then all four are. With four equal sides, that is a square."], ["It is a parallelogram, and its diagonals are equal.", "rectangle", { still:["par2", "deq"] }, "Diagonals that bisect each other and are equal make a rectangle."], ["It is a parallelogram, and its diagonals cross at 90°.", "rhombus", { still:["par2", "dpp"] }, "Diagonals that bisect each other at 90° make four equal sides: a rhombus."], ["It is a rectangle, and its diagonals cross at 90°.", "square", { still:["ra4", "dpp"] }, "A rectangle whose diagonals cross at 90° has four equal sides, so it is a square."], ["It is a parallelogram, and one of its angles is 90°.", "rectangle", { still:["par2", "ra1"] }, "In a parallelogram, if one angle is 90° then all four are: a rectangle."]
];
function quTwo(level){
  const z = pick(level === "medium" ? BW2 : BW2.slice(1)), r = z[1], less = shuffle(UPS[r].filter(x => x !== r))[0], more = r === "square" ? null : "square", W = [[cap(r)], [cap(less), `That is true, but ${r} says more.`], more ? [cap(more), `It could be, but nothing here gives it ${NEEDW[more]}.`] : null, [cap(r === "square" ? "kite" : r === "rhombus" ? "rectangle" : "rhombus"), r === "square" ? "That is true, but square says more." : `It could be, but nothing here gives it ${NEEDW[r === "rhombus" ? "rectangle" : "rhombus"]}.`], ["It can’t be drawn", "It can. Start with one of the two, and pull it until the other is true."]].filter(Boolean);
  return CH({ cat:"qu-more", key:"two", sig:z[0], q:`${z[0]} What <b>must</b> it be? Choose the name that says the most.`, ...(z[2].both != null ? sqQ_(4, { kind:"both", c:z[2].both }, { after:true, land:"show" }) : sqQ_(3, { kind:"still", own:1, c:z[2].still }, { after:true, land:"show" })), why:() => z[3] }, W, 4);
}
/* every name, from its marks */
const EVMK = { square:{ t:[1, 1, 1, 1], box:[0] }, rhombus:{ t:[1, 1, 1, 1] }, rectangle:{ box:[0, 1, 2, 3] }, parallelogram:{ ar:[1, 2, 1, 2] }, kite:{ t:[1, 2, 2, 1] }, trapezium:{ ar:[1, 0, 1, 0] } }, EVC = { square:0, rhombus:1, rectangle:2, parallelogram:4 };
function quEvery(level){
  const z = pick(Object.keys(EVMK)), n = tl4(level), mq = { kind:"every", c:EVC[z], d:pick([0, 15, 340]), n }, own = EVC[z] == null, U = own ? { pic:figP(quaFig(spinQ(SHP[z][0], "mild"), Object.assign({ n }, EVMK[z])), { H:220 }) } : { pic:ePic("sq", Object.assign({ tab:4 }, mq), "tick"), ...sqQ_(4, mq, { start:"tick", stop:"tick", stepT:{ tick:["Read the marks", "What do they say? Leave the looks out of it."] }, land:"chk" }) };
  return SORTQ({ cat:"qu-more", key:"every", sig:z, keep:true, q:`Use only the marks. Which names are <b>certain</b>?`, ...U, nudge:"A name is certain when the marks give everything that it needs.", why:() => `The marks make it ${aA(z)}${UPS[z].length > 1 ? `, and ${evA(z)} ${listAnd(UPS[z].slice(1).map(aA))} as well` : ". Nothing else is certain"}.` }, QN.map(x => [cap(x), UPS[z].includes(x) ? "y" : "n"]), [["y", "Certain"], ["n", "Not certain"]]);
}
const evA = z => `every ${z} is`;

/* ---------- one more clue ---------- */
function quSettle(level){
  void level; const c = rnd(0, SQE.SE.length - 1), z = SQE.SE[c], b = SQE.sureK([z.a]), tx = k => cap(CLU[k].t.replace(/\.$/, ""));
  const W = [[tx(z.ok)], [tx(z.no), z.to ? `${aA(z.to).replace(/^a/, "A")} can have that as well, and it doesn’t have to be ${aA(z.z)}.` : `That is true of every ${b} already. It says nothing new.`]]; if(z.old) W.push([tx(z.old), `That is true of every ${b} already. It says nothing new.`]); W.push(["It has four sides", "So does every quadrilateral."]);
  return CH({ cat:"qu-clues", key:"settle", sig:String(c), q:`We know this about a quadrilateral: <b>${lcF(CLU[z.a].t.replace(/\.$/, ""))}</b>. Which one more clue would make you certain that it is ${aA(`<b>${z.z}</b>`)}?`, ...sqQ_(3, { kind:"settle", c }, { after:true, land:"chk" }), why:() => `${tx(z.ok)}: with what we know already, that makes ${aA(z.z)} every time.` }, W, 4);
}

/* ---------- what the diagonals tell you ---------- */
const STW = { sq:{ rectangle:"That is true, but another name says more.", rhombus:"That is true, but another name says more.", kite:"That is true, but another name says more." }, re:{ square:"The sticks don’t cross at 90°.", rhombus:"The sticks don’t cross at 90°.", parallelogram:"That is true, but another name says more." }, rh:{ square:"The sticks aren’t equal.", rectangle:"The sticks aren’t equal.", kite:"That is true, but another name says more." }, pa:{ rectangle:"The sticks aren’t equal.", rhombus:"The sticks don’t cross at 90°.", kite:"The sticks don’t cross at 90°." }, ki:{ rhombus:"Only one of the sticks is cut in half.", square:"The sticks aren’t cut in half by each other.", trapezium:"Join the ends. None of the sides are parallel." }, tr:{ parallelogram:"The sticks don’t cut each other in half.", rectangle:"The sticks don’t cut each other in half.", kite:"The sticks don’t cross at 90°." } };
function quStick(level){
  void level; const c = pick(Object.keys(STW)), mq = { kind:"sticks", c, s:rnd(0, 1) }, z = KNM[c], RW = { sq:"They are equal, bisect each other and cross at 90°.", re:"They are equal, and bisect each other.", rh:"They bisect each other, and cross at 90°.", pa:"They bisect each other.", ki:"They cross at 90°, and one of them cuts the other in half.", tr:"They are equal, but they don’t bisect each other. Two of the sides come out parallel." }[c];
  return CH({ cat:"qu-diag", key:"stick" + c, q:"These two sticks are the diagonals of a quadrilateral. Join their ends. What shape do you get? Choose the name that says the most.", pic:ePic("sq", Object.assign({ tab:2 }, mq), "call"), ...sqQ_(2, mq, { start:"call", stop:"call", stepT:{ call:["The two sticks", "Which parts are equal? Do they cross at 90°?"] }, land:"join" }), why:() => `${RW} That makes ${aA(z)}.` }, [[cap(z)]].concat(Object.entries(STW[c]).map(([k, w]) => [cap(k), w])), 4);
}

/* ---------- a picture that shows somebody is wrong ---------- */
const isoT = () => trQ(8, 4, 4.2, 2), CTR = [
  { q:"If the diagonals of a quadrilateral are equal, then it is a rectangle.", ok:[isoT, { ar:[1, 0, 1, 0], dg:1, dt:[1, 1, 2, 2] }], W:[[() => reQ(7, 4.2), { box:[0, 1, 2, 3], dg:1, dt:[1, 1, 1, 1] }, "That one fits: equal diagonals, and it is a rectangle."], [() => paQ(6.8, 4.4, 60), { ar:[1, 2, 1, 2], dg:1, dt:[1, 2, 1, 2] }, "Its diagonals aren’t equal, so the rule says nothing about it."]], w:"Its diagonals are equal, and it isn’t a rectangle." },
  { q:"If the diagonals of a quadrilateral cross at 90°, then it is a rhombus.", ok:[() => kiQ(2.7, 4.8, 1.9), { t:[1, 2, 2, 1], dg:1, db:1 }], W:[[() => rhQ(5.2, 64), { t:[1, 1, 1, 1], dg:1, db:1 }, "That one fits: they cross at 90°, and it is a rhombus."], [() => reQ(7, 4.2), { box:[0, 1, 2, 3], dg:1 }, "Its diagonals don’t cross at 90°, so the rule says nothing about it."]], w:"Its diagonals cross at 90°, and it isn’t a rhombus." },
  { q:"If a quadrilateral has two pairs of equal sides, then it is a parallelogram.", ok:[() => kiQ(2.7, 4.8, 1.9), { t:[1, 2, 2, 1] }], W:[[() => paQ(6.8, 4.4, 64), { t:[1, 2, 1, 2], ar:[1, 2, 1, 2] }, "That one fits: two pairs of equal sides, and it is a parallelogram."], [() => trQ(7.8, 4.2, 4.2, 1.1), { ar:[1, 0, 1, 0] }, "It isn’t marked with two pairs of equal sides, so the rule says nothing about it."]], w:"It has two pairs of equal sides, next to each other. It isn’t a parallelogram." },
  { q:"If all four sides are equal, then it is a square.", ok:[() => rhQ(5.2, 58), { t:[1, 1, 1, 1] }], W:[[() => sqQ(5), { t:[1, 1, 1, 1], box:[0, 1, 2, 3] }, "That one fits: four equal sides, and it is a square."], [() => reQ(7, 4.2), { t:[1, 2, 1, 2], box:[0, 1, 2, 3] }, "Its sides aren’t all equal, so the rule says nothing about it."]], w:"Its four sides are equal, and it isn’t a square." },
  { q:"If a quadrilateral has a pair of parallel sides, then its opposite sides are equal.", ok:[() => trQ(7.8, 4.2, 4.2, 1.1), { ar:[1, 0, 1, 0], sl:["7.8 cm", "", "4.2 cm", ""] }], W:[[() => paQ(6.8, 4.4, 64), { ar:[1, 2, 1, 2], t:[1, 2, 1, 2] }, "That one fits: parallel sides, and its opposite sides are equal."], [() => kiQ(2.7, 4.8, 1.9), { t:[1, 2, 2, 1] }, "It isn’t marked with parallel sides, so the rule says nothing about it."]], w:"It has a pair of parallel sides, and those two aren’t equal." },
  { q:"If opposite angles of a quadrilateral are equal, then all four angles are 90°.", ok:[() => paQ(6.8, 4.4, 62), { a:[1, 2, 1, 2] }], W:[[() => reQ(7, 4.2), { box:[0, 1, 2, 3] }, "That one fits: opposite angles are equal, and all four are 90°."], [() => trQ(7.8, 4.2, 4.2, 1.1), { ar:[1, 0, 1, 0] }, "Its opposite angles aren’t equal, so the rule says nothing about it."]], w:"Its opposite angles are equal, and none of them is 90°." }
];
function quCounter(level){
  void level; const c = rnd(0, CTR.length - 1), z = CTR[c], pic = (f, o) => { const F0 = quaFig(turnQ(f(), pick([0, 0, 20, 340])), o); F0.no = "ABCDM"; return figO(F0, "a quadrilateral with marks", 13); };
  return CH({ cat:"qu-facts", key:"counter", sig:String(c), gph:true, q:`${CLAIM(pick(PEOPLE), z.q)}Which picture shows that this is wrong?`, why:() => `${z.w} One example like that is enough.` }, [[pic(...z.ok)]].concat(z.W.map(w => [pic(w[0], w[1]), w[2]])), 3);
}
/* ---------- how many quadrilaterals? ---------- */
function quCount(level){
  void level; const i = Math.random() < .7 ? 1 : 0, mq = { kind:"dots", i, s:rnd(0, 1) }, v = i ? 3 : 1;
  return NUMQ({ cat:"qu-count", key:"count", sig:JSON.stringify([i, mq.s]), q:"Join these four dots to make a quadrilateral. Its sides can’t cross. How many <b>different</b> ones can you make?", pic:ePic("sq", Object.assign({ tab:1 }, mq), "n"), ...sqQ_(1, mq, { start:"n", stop:"n", stepT:{ n:["The four dots", "Go round them in every order that you can."] }, land:"go" }), calc:false, why:() => i ? "There are three ways to go round. All three are non-convex, with the inside dot pointing in." : "Only one order goes round without the sides crossing." }, [Fn(v, i ? [[1, "One dot is inside the other three. Each side of the big triangle can bend in to reach it."], [6, "Going round the other way makes the same shape."], [2, "There is one more. Bend in each side in turn."]] : [[3, "In the other two orders, two of the sides cross."], [2, "In the other orders, two of the sides cross."], [6, "Going round the other way makes the same shape."]])]);
}
/* ---------- always, sometimes, never ---------- */
const QU_AS = [
  ["A square is a rectangle.", "a", "A square has four right angles, so it is always a rectangle."], ["A rectangle is a square.", "s", "A rectangle is a square only when its sides are all equal."], ["A rhombus is a kite.", "a", "A rhombus has two pairs of equal sides next to each other, so it is always a kite."], ["A kite is a rhombus.", "s", "A kite is a rhombus only when all four sides are equal."], ["A parallelogram is a trapezium.", "a", "A parallelogram has at least one pair of parallel sides."], ["A trapezium is a parallelogram.", "s", "A trapezium is a parallelogram only when both pairs are parallel."], ["A parallelogram has equal diagonals.", "s", "Its diagonals are equal only when it is a rectangle."], ["A rhombus has equal diagonals.", "s", "Its diagonals are equal only when it is a square."], ["The diagonals of a kite cross at 90°.", "a", "Fold a kite along its diagonal: the two halves match, so they cross at 90°."], ["The diagonals of a rectangle bisect each other.", "a", "Turn a rectangle halfway round, and it fits."],
  ["A parallelogram has exactly one right angle.", "n", "In a parallelogram, one right angle makes all four 90°."], ["A rhombus has two sides of different lengths.", "n", "All four sides of a rhombus are equal."], ["A rectangle has one diagonal longer than the other.", "n", "The diagonals of a rectangle are always equal."], ["A quadrilateral has exactly three right angles.", "n", "Three right angles are 270°, so the fourth is 90° too."], ["A kite has a pair of parallel sides.", "s", "A kite has parallel sides only when it is a rhombus."], ["A trapezium has two right angles.", "s", "One side can meet both parallel sides at 90°, but it doesn’t have to."], ["Both diagonals of a non-convex quadrilateral are inside it.", "n", "One corner points in, so one diagonal is outside."], ["The diagonals of a parallelogram bisect its angles.", "s", "They do only when it is a rhombus."]
];
const quAsn = level => asnQ({ cat:"qu-always", key:"asn", q:"Is it always true, sometimes true or never true?" }, QU_AS, level === "spicy" ? 4 : 3);

/* ---------- quadrilaterals around us ---------- */
const QCTX = [
  () => { const [a, b, d] = pick([["2.1", "0.9", "2.3"], ["2.4", "1.0", "2.6"], ["1.5", "0.8", "1.7"]]); return { q:`A door frame has opposite sides of ${a} m and ${b} m. A builder measures both diagonals, and they are both ${d} m. What can she be certain of?`, L:[["All four corners are 90°"], ["The frame is a square", "Its sides are different lengths."], ["The diagonals cross at 90°", "Only when all four sides are equal."], ["Nothing, without a protractor", "Equal opposite sides and equal diagonals are enough."]], w:"Equal opposite sides make it a parallelogram, and equal diagonals make it a rectangle." }; },
  () => { const a = pick([80, 90, 120]); return { q:`A garden bed has four planks, each ${a} cm long. What can you be certain of?`, L:[["It is a rhombus"], ["It is a square", "Its corners don’t have to be 90°. It can lean over."], ["It is a rectangle", "Its corners don’t have to be 90°."], ["Its diagonals are equal", "Lean it over, and one gets longer."]], w:"Four equal sides make a rhombus. It is a square only when a corner is 90°." }; },
  () => { const [a, b] = pick([[60, 40], [50, 30], [80, 60]]); return { q:`A picture frame has opposite sides of ${a} cm and ${b} cm. Nobody has measured its corners. What can you be certain of?`, L:[["It is a parallelogram"], ["It is a rectangle", "It may lean over a little. Measure its diagonals, or a corner."], ["It is a square", "Its sides are different lengths."], ["It isn’t a rectangle", "It could be. Nothing here says that it isn’t."]], w:"Equal opposite sides make a parallelogram. It needs a right angle as well to be a rectangle." }; },
  () => ({ q:"A folding gate is made of equal bars, joined at their ends to make rhombuses. As it closes, what always stays true?", L:[["The four sides of each rhombus are equal"], ["The angles of each rhombus stay the same", "They change as it closes."], ["The diagonals of each rhombus stay the same length", "One gets longer, and the other gets shorter."], ["Each rhombus stays a square", "Only for one moment, when its corners are 90°."]], w:"The bars don’t change length. The angles and the diagonals do." }),
  () => { const [a, b] = pick([[30, 50], [35, 60], [40, 65]]); return { q:`A kite frame has two edges of ${a} cm that meet at the top, and two edges of ${b} cm that meet at the bottom. What is certain about its two sticks (the diagonals)?`, L:[["They cross at 90°"], ["They are the same length", "They can be different lengths."], ["They both cut each other in half", "Only one of them is cut in half."], ["They are parallel", "They cross."]], w:"Fold it along the long stick, and the two halves match. So the sticks cross at 90°." }; },
  () => ({ q:"A table top has four sides. Two of them are parallel, and the other two aren’t. What is it?", L:[["A trapezium"], ["A parallelogram", "That needs both pairs to be parallel."], ["A rectangle", "That needs both pairs to be parallel, and four right angles."], ["A kite", "Nothing says that any of its sides are equal."]], w:"One pair of parallel sides is all that a trapezium needs." })
];
function quCtx(level){ void level; const c = rnd(0, QCTX.length - 1), z = QCTX[c](); return CH({ cat:"qu-ctx", key:"ctx", sig:String(c), q:z.q, why:() => z.w }, z.L, 4); }

/* ---------- mistakes ---------- */
const QUMIS = {
  dia:() => ({ q:"This isn’t a square. It is a diamond.", pic:figP(quaFig(turnQ(sqQ(5), 45), { t:[1, 1, 1, 1], box:[0, 1, 2, 3], n:"ABCD" }), { H:200 }), L:[["Turning a square doesn’t change its sides or its angles"], ["It is a rectangle, not a square", "It is a rectangle, but four equal sides make it a square as well."], ["It would be a square if it were bigger", "Its size makes no difference."]], w:"Four equal sides and four right angles, whichever way it is turned." }),
  sqr:() => ({ q:"A square isn’t a rectangle, because a rectangle has two long sides and two short sides.", L:[["A rectangle only needs four right angles"], ["A square has two long sides as well", "All four sides of a square are equal."], ["A square is only a rectangle when it is big", "Its size makes no difference."]], w:"A square has four right angles. That is all a rectangle needs." }),
  ord:() => { const n = pick(TL4), o = pick(BAD4); return { q:`I called this quadrilateral ${mixN(n, o)}.`, pic:figP(quaFig(pick(SQE.CV), { n }), { H:200 }), L:[["The letters have to go round the edge in order"], ["The letters have to be in alphabetical order", "Only the order round the edge matters."], ["The name has to start at the bottom left", "It can start at any corner."]], w:acr(n, o) }; },
  bis:() => ({ q:"The diagonals of a parallelogram bisect each other, so they are the same length.", L:[["Each one is cut in half, but one can still be longer than the other"], ["The diagonals of a parallelogram don’t bisect each other", "They do. Turn it halfway round, and it fits."], ["They are the same length, because its sides are parallel", "Lean it over, and one gets longer."]], w:"Bisect means cut in half. Halves of a long line and halves of a short line are different lengths." }),
  fol:() => ({ q:"A diagonal cuts a rectangle into two equal halves, so you can fold it along the diagonal and they match.", L:[["The two halves are the same size, but they don’t land on each other"], ["A diagonal doesn’t cut a rectangle in half", "It does. Turn one half round, and it fits on the other."], ["It works when the rectangle is wide enough", "Try it with a sheet of paper."]], w:"Fold a sheet of paper along its diagonal: the corners miss each other. It only works for a square, a rhombus or a kite." }),
  kra:() => ({ q:"My kite has a right angle, so it is a square.", L:[["A kite can have one right angle, and still have two different side lengths"], ["A kite can’t have a right angle", "It can. Make its two short sides meet at 90°."], ["One right angle makes any quadrilateral a rectangle", "It has to be a parallelogram as well."]], w:"A square needs four equal sides and four right angles." }),
  tra:() => ({ q:"A parallelogram isn’t a trapezium, because a trapezium has one pair of parallel sides, not two.", L:[["A trapezium has at least one pair of parallel sides"], ["A trapezium has no parallel sides", "It has at least one pair."], ["A parallelogram has only one pair of parallel sides", "It has two pairs."]], w:"With at least one pair, every parallelogram is a trapezium too. (Some books say exactly one pair. Then it wouldn’t be.)" }),
  eqs:() => ({ q:"Its opposite sides are equal, so it must be a rectangle.", L:[["It could lean over. It must be a parallelogram, but it needs a right angle as well"], ["It must be a square", "Nothing says that all four sides are equal."], ["It can’t be a rectangle", "It could be. It just isn’t certain."]], w:"Equal opposite sides make a parallelogram. A right angle, or equal diagonals, would make it a rectangle." })
};
const quMis = misQ("qu-mis", QUMIS, { sweet:["dia", "sqr"], mild:["ord", "sqr", "eqs"], medium:["bis", "fol", "tra", "eqs"], spicy:["kra", "bis", "fol", "tra"] });
/* =====================================================================
   THE PAPERS — ten makers a level. The levels change HOW YOU KNOW. Sweet:
   see it. Mild: count it, check it. Medium: say why first. Spicy: make
   one, or explain one.
   ===================================================================== */
const PLANS_Q = {}, or2 = (...F0) => level => { for(const f of shuffle(F0)){ const z = f(level); if(z) return z; } return null; };
if(typeof trOpp === "function") PLANS_Q.tr = {
  sweet:[trOpp, trMarks, trAng, trLooks, trPull, trSides, trEq, trCtx, trLong, or2(trSort, trMis)],
  mild:[trMark, trOpp, trBoth, trMust, trPull, trWhich, trSort, or2(trEq, trLong), trCtx, trMis],
  medium:[trMark, trMust, trPoss, trThird, trBoth, trPull, trCan, trOrder, trWords, trMis],
  spicy:[trPull, trDots, trAsn, trIso2, trSettle, trCan, trMust, trMark, trDots, trMis]
};
if(typeof quName === "function") PLANS_Q.qu = {
  sweet:[quRound, quTap, quName, quCvx, quFact, quPull, quIsa, quMark, quRow, or2(quCtx, quMis)],
  mild:[quRound, quCvx, quName, quMark, quClue, quPull, quFacts, quIsa, or2(quRow, quStick), or2(quMis, quCtx)],
  medium:[quRound, quClue, quMark, quAsn, quStick, quPull, quTwo, quRow, quCtx, quMis],
  spicy:[quSettle, quCounter, quPull, quClue, quEvery, quAsn, quCount, quMark, quTwo, quMis]
};
if(typeof fdTri === "function") PLANS_Q.fd = {
  sweet:[fdTorn, fdTri, fdIso, fdExt, fdPar, fdQuad, fdSpe, fdEqu, fdSid, or2(fdCanB, fdMis)],
  mild:[fdTri, fdIso, fdEnough, fdExt, fdProof, fdKit, fdSid, fdKeep, fdCanB, or2(fdMis, fdTwoA)],
  medium:[fdTwoA, fdExtW, fdTwoB, fdThrA, fdKeep, fdProofX, fdDart, or2(fdThrB, fdBack), or2(fdEnough, fdBack), or2(fdMis, fdAsn)],
  spicy:[fdAlgB, fdFlawA, fdThrB, fdWho, fdAlgA, fdAsn, fdIso2, or2(fdWays, fdCross), fdFlawB, or2(fdThrA, fdDart)]
};
if(typeof mxPerim === "function") PLANS_Q.mx = { sweet:[mxPerim, mxPlane, mxChance], mild:[mxPlane, mxPerim, mxChance], medium:[mxRatio, mxPlane, mxPerim, mxMean], spicy:[mxPerim, mxRatio, mxMean, mxPlane] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["tr", "fd", "qu", "mx", "fd", "tr", "qu", "fd", "mx", "qu"], mild:["qu", "fd", "tr", "mx", "fd", "qu", "tr", "fd", "mx", "tr"], medium:["fd", "tr", "qu", "mx", "fd", "qu", "tr", "mx", "fd", "qu"], spicy:["fd", "qu", "tr", "mx", "fd", "tr", "qu", "mx", "fd", "qu"] };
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "") + "|" + (it.sig || "") + "|" + (it.pic || "").length;
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__TQQ_DEBUG__) console.error(e); } } return last; };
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
/* what only makes sense with a class in front of the board: pull it yourself, a guess that is held until later */
const DROPS = new Set(["live", "try", "paint", "tick", "full"]), heldS = s => !!(s.ask && s.ask.hold);
function dropSteps(it){
  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only = it.settled && it.only2 || it.only, keep = only ? [st[0]].concat(only.map(id => st.find(s => s.id === id)).filter(Boolean)) : st.filter(s => !(DROPS.has(s.id) || heldS(s)) || s.id === it.start || s.id === it.stop);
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
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\s*(.)/, (m, a, c) => upX(c))}`;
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
    let res = s.fields.map((f, i) => markNum(f, s.vals[i]));
    /* two answers in either order */
    if(s.unord && !res.every(r => r.ok)){ const sw = s.fields.map((f, i) => markNum(f, s.vals[n - 1 - i])); if(sw.every(r => r.ok)) res = sw; }
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const ok = res.every(r => r.ok), wr = res.find(r => !r.ok && !r.nudge), nu = res.find(r => r.nudge);
    if(!wr && nu) return { nudge:nu.nudge };
    const why = (res.find(r => r.why) || {}).why, half = !ok && res.some(r => r.ok) ? (k => k === 1 ? "One of the boxes is right. " : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven"][k] || k} of the boxes are right. `)(res.filter(r => r.ok).length) : "";
    return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || half}${why || half ? " " : ""}${s.why()}` };
  }
  if(s.t === "form") return markForm(it, s);
  if(s.t === "say") return markSay(it, s);
  if(s.t === "tap") return markTap(it, s);
  if(s.t === "mark") return markMk(it, s);
  if(s.t === "pull" || s.t === "dots") return markPull(it, s);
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
  if(s.t === "say") return sayHTML(it, s);
  if(s.t === "tap") return tapHTML(it, s);
  if(s.t === "mark") return markHTML(it, s);
  if(s.t === "pull" || s.t === "dots") return pullHTML(it, s);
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
  Calc.sync(it); loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${["plot", "tap", "mark", "pull", "dots"].includes(s.t) ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}${s.t === "say" ? " isSay n" + s.L.length : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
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
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
  if(!isDone(s)){ if(s.t === "say") bindSay(s); if(s.t === "tap") bindTap(s); if(s.t === "mark") bindMark(s); if(s.t === "pull" || s.t === "dots") bindPull(s); }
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
/* a message that the explanation says again is said once */
function once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\.$/, ""); return m && w.includes(m) ? w : t; }
const EXTRA = new Set(["keep", "same", "turnB", "map", "acu", "most", "fam", "rest", "move", "order", "long"]);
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
  "tr-label":"Naming sides and angles", "tr-marks":"Reading the marks", "tr-sides":"Triangles by their sides", "tr-angles":"Triangles by their angles", "tr-both":"Both names of a triangle", "tr-mark":"Putting marks on a triangle", "tr-must":"What must be true, and what only looks it", "tr-poss":"Can there be one?", "tr-make":"Making a triangle to fit", "tr-always":"Triangles: always, sometimes, never", "tr-ctx":"Triangles around us", "tr-mis":"Explaining mistakes with triangles",
  "qu-names":"Naming a quadrilateral in order", "qu-convex":"Convex and non‑convex", "qu-marks":"A name from the marks", "qu-facts":"Properties of the special quadrilaterals", "qu-mark":"Putting marks on a quadrilateral", "qu-clues":"Which names still fit?", "qu-more":"More than one name", "qu-diag":"What the diagonals tell you", "qu-make":"Making a quadrilateral to fit", "qu-always":"Quadrilaterals: always, sometimes, never", "qu-ctx":"Quadrilaterals around us", "qu-count":"How many quadrilaterals?", "qu-mis":"Explaining mistakes with quadrilaterals",
  "fd-tri":"The three angles of a triangle", "fd-iso":"Isosceles and equilateral triangles", "fd-ext":"The exterior angle", "fd-quad":"The four angles of a quadrilateral", "fd-spec":"Angles in special quadrilaterals", "fd-side":"Sides and diagonals", "fd-two":"Two lines of reasons", "fd-three":"Three lines of reasons", "fd-can":"Could these be its angles?", "fd-enough":"Is there enough to work it out?", "fd-keep":"What must stay true?", "fd-proof":"Proving it", "fd-flaw":"Which line goes wrong?", "fd-ways":"Another way", "fd-always":"Angles: always, sometimes, never", "fd-alg":"x in the angles", "fd-mis":"Explaining mistakes with angles",
  "mx-perim":"Sides and perimeter", "mx-plane":"Shapes on the number plane", "mx-ratio":"Angles in a ratio", "mx-mean":"Angles and averages", "mx-chance":"Shapes and chance"
};
const SUB = {
  tr:"Ten questions on triangles: their marks, their names, and what must be true.",
  qu:"Ten questions on quadrilaterals: their properties, and why one shape can have more than one name.",
  fd:"Ten questions on finding angles and sides. A question is right when the size <b>and</b> the reason are right.",
  mix:"Ten questions from the whole topic. When a reason is asked for, it counts as well."
};
const DESC = {
  tr:{ sweet:"Read the marks, and click on the figure. One name at a time.", mild:"Triangles that are turned round, and both of their names.", medium:"Say why first. Can there be one? What must be true?", spicy:"Make one to fit, find every place, and always, sometimes or never." },
  qu:{ sweet:"Upright shapes. One property at a time.", mild:"Turned round. Clues, marks, and a list to check.", medium:"Which names still fit? What do the diagonals tell you?", spicy:"One more clue, an example that proves someone wrong, and ones to make." },
  fd:{ sweet:"One fact, and its reason in full.", mild:"Turned round. Is there enough to work it out?", medium:"Two or three lines, each with its reason.", spicy:"x in the angles, the line that goes wrong, and what makes a proof." },
  mix:{ sweet:"Pictures and marks from the whole topic.", mild:"Turned round, with a reason to choose.", medium:"Two lines of reasons, clues, ratios and coordinates.", spicy:"Prove it, make it, or explain it." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.trianglesAndQuadrilateralsQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null, may = false;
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
  /* is there a calculator at this level, and on this question? */
  const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);
  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $("calcBtn"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle("off", !may); b.setAttribute("aria-disabled", String(!may)); b.title = may ? "Calculator on or off (C)" : "No calculator for this one"; if(open && !may) toggle(false, true); }
  function toggle(on, quiet){
    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. Look at the marks.", "warn"); return; }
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
    void saved; $("calcBtn").hidden = true;
    paint();
  }
  return { build, toggle, paint, allowed, sync, atLevel, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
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
    tool:CFG.tool, topic:"measurement-space", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__TQQ__ = { FX, kind3G, kind4G, figD, mkSays, wantM, clueSets:typeof stK === "function" ? () => PAIRS.concat(SQE.CQ, POSC.map(c => [c])).map(C => [C, stK(C)]) : null, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
