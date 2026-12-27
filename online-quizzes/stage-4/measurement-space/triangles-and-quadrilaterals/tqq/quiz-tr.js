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
ENG.wc = (function(HOOK){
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
     WHERE CAN C GO?: settings
     ===================================================================== */
  const STORE = "mmt.whereCanCGo.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Read the marks", 2:"By its sides", 3:"By its angles", 4:"Two names" };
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


  /* =====================================================================
     THE QUESTIONS. A triangle is ABC, or other letters, always in order anticlockwise. In tabs 2 to 4 AB is L cm long, and C can go anywhere
     ===================================================================== */
  const near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], R3 = Math.sqrt(3) / 2;
  const TR = (L, C) => [[-L / 2, 0], [L / 2, 0], C], nw = t => `<span class="nw">${t}</span>`;
  const until = (f, ok, alt) => { for(let i = 0; i < 400; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const TN = ["PQR", "DEF", "XYZ", "RST", "FGH", "MNP"], TURN = [35, 70, 110, 145, 180, 205, 250, 290, 325], turned = () => pick(TURN);

  /* ---------------- tab 1: v is the corner that the marks are about ---------------- */
  /* m: "iso" two equal sides meet at v · "ra" a right angle at v · "rai" both · "equi" all three. z: the size of the angle at v (iso), or at the next corner (ra) */
  const angV = q => { const o = [], v = q.v, a = (v + 1) % 3, b = (v + 2) % 3; if(q.m === "equi") return [60, 60, 60]; if(q.m === "iso"){ o[v] = q.z; o[a] = o[b] = (180 - q.z) / 2; } else if(q.m === "ob"){ o[v] = q.z; o[a] = o[b] = (180 - q.z) / 2; } else { o[v] = 90; o[a] = q.m === "rai" ? 45 : q.z; o[b] = 90 - o[a]; } return o; };
  /* the turn that puts corner v at the top, or a right angle at the bottom left */
  const upTurn = q => { const P = centred(triAA(...angV(q), 10)), v = q.v; if(q.m === "iso" || q.m === "equi" || q.m === "ob"){ const a = P[(v + 1) % 3], b = P[(v + 2) % 3]; return -Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG; } const a = P[(v + 1) % 3]; return -Math.atan2(a[1] - P[v][1], a[0] - P[v][0]) / DEG; };
  function mkMark(l){
    if(l === "sweet"){ const n = Math.random() < .5 ? "ABC" : pick(TN), v = rnd(0, 2), m = pick(["iso", "iso", "ra", "equi"]); if(Math.random() < .3) return { kind:"looks", n, v, m:pick(["iso", "ra", "equi"]), z:m === "iso" ? pick([40, 50]) : 50 }; return { kind:"read", n, v, m, z:m === "iso" ? pick([40, 50, 70, 80]) : pick([35, 40, 50, 55]), d:0 }; }
    if(l === "mild"){ const n = pick(TN), v = rnd(0, 2), m = pick(["iso", "iso", "ra", "rai", "equi"]); if(Math.random() < .3) return { kind:"looks", n, v, m:pick(["iso", "ra", "equi"]), z:pick([35, 45]), d:pick([0, 40, 320]) }; return { kind:"read", n, v, m, z:m === "iso" ? pick([25, 30, 100, 110, 130, 46]) : pick([20, 25, 65, 70, 35]), d:turned() }; }
    if(l === "med"){ const m = pick(["rai", "iso", "ra", "rai"]); return { kind:"say", n:pick(TN), v:rnd(0, 2), m, z:m === "iso" ? pick([40, 100, 50, 70]) : pick([35, 55, 60, 30]), d:turned() }; }
    return { kind:"must", n:pick(TN), v:rnd(0, 2), c:rnd(0, 3), d:pick([0, 25, 335, 40, 320]) };
  }

  /* ---------------- tab 2: the lengths of BC, CA and AB ---------------- */
  const SI = [[5, 5, 6], [5, 5, 8], [6, 6, 7], [7, 7, 8], [4, 4, 6], [6, 6, 10], [3, 7, 7], [4, 6, 6], [8, 6, 6], [10, 7, 7], [5, 8, 8], [7, 3, 7], [6, 4, 6], [6, 8, 6], [7, 10, 7], [8, 5, 8]], SE = [4, 5, 6, 7, 8, 9].map(z => [z, z, z]), SS = [[4, 6, 8], [6, 4, 8], [5, 6, 7], [7, 5, 8], [5, 3, 7], [6, 7, 9], [4, 5, 6], [3, 4, 5], [9, 6, 7], [5, 8, 6]];
  const TH = [[6, 4], [6, 5], [6, 8], [6, 2], [6, 3], [5, 8], [5, 2], [8, 5], [8, 3], [8, 4], [4, 9], [4, 6], [3, 7], [10, 6], [10, 4], [7, 5], [7, 3]];
  const HS = [[6, 2], [6, 3], [6, 4], [6, 6], [6, 7], [8, 4], [8, 5], [8, 6], [8, 8], [8, 9], [5, 2], [5, 3], [5, 5], [5, 6], [10, 5], [10, 6], [10, 10], [10, 12]];
  const nIso = (L, h) => Math.abs(h - L) < 1e-9 ? 3 : h > L ? 1 : 5, nRa = (L, h) => Math.abs(h - L / 2) < 1e-9 ? 3 : h > L / 2 ? 2 : 4;
  const LS = [5, 6, 7, 8, 10];
  function mkSides(l){
    if(l === "sweet" || l === "mild" && Math.random() < .72){ const x = Math.random(), s = x < .6 ? pick(SI) : x < .78 ? pick(SE) : pick(SS); return { kind:"kind2", s, d:l === "sweet" ? 0 : turned() }; }
    if(l === "mild") return { kind:"map2", L:pick(LS) };
    if(l === "med"){ const z = pick(TH); return { kind:"third", L:z[0], r:z[1] }; }
    const z = pick(HS); return { kind:"line", L:z[0], h:z[1] };
  }

  /* ---------------- tab 3: the angles at A, B and C ---------------- */
  const AA = [[50, 60, 70], [65, 55, 60], [80, 60, 40], [55, 75, 50], [70, 65, 45], [45, 60, 75], [60, 40, 80]], AR = [[35, 55, 90], [30, 60, 90], [50, 40, 90], [90, 35, 55], [90, 50, 40], [40, 90, 50], [30, 90, 60], [90, 25, 65]], AO = [[35, 25, 120], [40, 30, 110], [15, 25, 140], [30, 20, 130], [120, 25, 35], [110, 40, 30], [30, 125, 25], [35, 105, 40], [100, 45, 35]];
  const PS = {
    rr:{ t:"two right angles", a:90, b:90 }, oo:{ t:"two obtuse angles", a:110, b:105 }, ro:{ t:"a right angle and an obtuse angle", a:90, b:115 }, one:{ t:"only one acute angle", a:110, b:90 },
    aaa:{ t:"three acute angles", a:70, b:60, ok:1 }, rd:{ t:"a right angle, and two different acute angles", a:90, b:35, ok:1 }, big:{ t:"an angle of more than 170°", a:4, b:4, ok:1 }
  };
  const HR = [[6, 2], [6, 3], [6, 4], [6, 5], [8, 3], [8, 4], [8, 6], [10, 3], [10, 4], [10, 5], [10, 8], [4, 1], [4, 2], [4, 3], [12, 5], [12, 6], [12, 8]];
  function mkAngs(l){
    if(l === "sweet" || l === "mild" && Math.random() < .72) return { kind:"kind3", a:pick(pick([AA, AR, AO])), d:l === "sweet" ? 0 : turned() };
    if(l === "mild") return { kind:"map3", L:pick(LS) };
    if(l === "med") return { kind:"poss", c:pick(["rr", "oo", "ro", "one", "aaa", "rd", "big", "rr", "ro"]) };
    const z = pick(HR); return { kind:"line3", L:z[0], h:z[1] };
  }

  /* ---------------- tab 4: both names ---------------- */
  const BI = [[65, 65, 50], [70, 70, 40], [40, 40, 100], [30, 30, 120], [45, 45, 90], [40, 70, 70], [100, 40, 40], [90, 45, 45], [120, 30, 30], [70, 40, 70], [40, 100, 40], [45, 90, 45], [50, 65, 65], [80, 50, 50]];
  /* the kinds, and a place for C that makes one (in parts of AB); x: it can’t be made */
  const CN = {
    ri:{ s:"i", a:"r", C:[-.5, 1] }, oi:{ s:"i", a:"o", C:[0, .28] }, ai:{ s:"i", a:"a", C:[0, 1] }, rs:{ s:"s", a:"r", C:[-.5, .6] }, os:{ s:"s", a:"o", C:[-.75, .55] }, as:{ s:"s", a:"a", C:[.22, .72] }, ae:{ s:"e", a:"a", C:[0, R3] }, re:{ s:"e", a:"r", x:1 }, oe:{ s:"e", a:"o", x:1 }
  };
  const LG = [[6, 4], [6, 8], [5, 3], [8, 6], [4, 6], [8, 5], [10, 6], [7, 4], [6, 9]];
  function mkBoth(l){
    if(l === "sweet" || l === "mild" && Math.random() < .72){ const x = Math.random(); return { kind:"both", a:x < .55 ? pick(BI) : x < .68 ? [60, 60, 60] : pick(pick([AA, AR, AO])), d:l === "sweet" ? 0 : turned() }; }
    if(l === "mild") return { kind:"map4", L:pick(LS) };
    if(l === "med") return { kind:"can", c:pick(["ri", "oi", "ri", "oi", "re", "oe", "ai", "rs", "ae"]), L:6 };
    if(Math.random() < .5) return { kind:"every", L:pick([4, 6, 8, 10]) }; const z = pick(LG); return { kind:"legs", L:z[0], r:z[1] };
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"read", n:"ABC", v:2, m:"iso", z:50, d:0 }, mild:{ kind:"looks", n:"ABC", v:2, m:"iso", z:50 }, med:{ kind:"say", n:"PQR", v:0, m:"rai", z:45, d:35 }, spicy:{ kind:"must", n:"PQR", v:0, c:0, d:0 } },
    2:{ sweet:{ kind:"kind2", s:[5, 5, 6], d:0 }, mild:{ kind:"map2", L:6 }, med:{ kind:"third", L:6, r:4 }, spicy:{ kind:"line", L:6, h:4 } },
    3:{ sweet:{ kind:"kind3", a:[40, 30, 110], d:0 }, mild:{ kind:"map3", L:6 }, med:{ kind:"poss", c:"rr" }, spicy:{ kind:"line3", L:6, h:2 } },
    4:{ sweet:{ kind:"both", a:[45, 45, 90], d:0 }, mild:{ kind:"map4", L:6 }, med:{ kind:"can", c:"ri", L:6 }, spicy:{ kind:"every", L:6 } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mkMark, mkSides, mkAngs, mkBoth][t - 1](l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(q.kind !== lastK) break; } lastK = q.kind; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.n, q.v, q.m, q.z, q.d, q.c, q.s, q.a, q.L, q.r, q.h]);
  const okQ = () => ({ ok:true, msg:"" });
  /* ?stage=3: naming triangles by their sides at Sweet is Stage 3 work. Everything else here is Stage 4 */
  const ST3 = false;
  const outcomeOf = q => ST3 && q && q.tab === 2 && q.l === "sweet" ? ["MA3-2DS-01", "Investigates and classifies two‑dimensional shapes, including triangles and quadrilaterals based on their properties", false] : ["MA4-GEO-C-01", "Identifies and applies the properties of triangles and quadrilaterals to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(q.tab === 1){
      const n = R.n = q.n, v = R.v = q.v, a = R.i = (v + 1) % 3, b = R.j = (v + 2) % 3; R.S = i => nw(sN(i, n)); R.A = i => nw(aN_(i, n)); R.T = nw("△" + n);
      const qq = K === "must" ? { v, m:["equi", "rai", "ob", "rai"][q.c], z:110 } : q; R.P0 = centred(triAA(...angV(qq), 10)); R.d = upTurn(qq) + (q.d || 0); R.P = R.P0.map(p => turnP(p, R.d)); R.k = kindS(R.P); R.ka = kindA(R.P);
      R.E = [R.S(b), R.S(a)];   // the two sides that meet at v
      return R;
    }
    R.S = i => nw(["BC", "AC", "AB"][i]); R.A = i => nw("∠" + "ABC"[i]); R.T = nw("△ABC");
    if(K === "kind2"){ const [a, b, c] = q.s; R.P = triSS(a, b, c); }
    else if(K === "kind3" || K === "both"){ const s = q.s; R.P = s ? triSS(s[0], s[1], s[2]) : triAA(q.a[0], q.a[1], q.a[2], 10); }
    if(R.P){ const P = R.P; R.L = dist(P[0], P[1]); R.C = P[2]; R.k = kindS(P); R.ka = kindA(P); R.eq = eqAt(P); R.big = bigA(P); R.w = angW(P); R.s = sidesOf(P); R.d = q.d || 0; return R; }
    if(K === "poss"){ R.L = 6; R.c = PS[q.c]; return R; }
    R.L = q.L; if(K === "third"){ const L = q.L, r = q.r; R.two = r > L / 2 + 1e-9; R.one = r < 2 * L - 1e-9; } if(K === "line") R.N = nIso(q.L, q.h); if(K === "line3") R.N = nRa(q.L, q.h);
    if(K === "can") R.c = CN[q.c]; return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["side", "opp", "stay", "pic", "less", "why", "fold", "all3", "keep", "ang", "lean", "move", "acute", "edge", "two", "sam", "most", "order", "up", "equ", "other", "which", "long", "rai", "turn"];
  const STEPS = { read:stepsRead, looks:stepsLooks, say:stepsSay, must:stepsMust, map2:stepsMap2, kind2:stepsKind2, third:stepsThird, line:stepsLine, map3:stepsMap3, kind3:stepsKind3, poss:stepsPoss, line3:stepsLine3, map4:stepsMap4, both:stepsBoth, can:stepsCan, every:stepsEvery, legs:stepsLegs };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^No\b/.test(plainT(String(z[1]))) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); add(id, t, tip, o); }, q, R, set); }
  const EQs = (a, b) => { let x = a.replace(/<[^>]+>/g, ""), y = b.replace(/<[^>]+>/g, ""); if((/^[A-Z]{2}$/.test(x) && /^[A-Z]{2}$/.test(y) || /^∠[A-Z]$/.test(x) && /^∠[A-Z]$/.test(y)) && y < x) [x, y] = [y, x]; return nw(`${x} = ${y}`); }, CM = v => nw(`${vs(v, 1)}\u00a0cm`), AEQ = (i, d) => nw(`∠${"ABC"[i]} = ${d}°`);
  const two_ = (a, b) => (plainT(a) < plainT(b) ? [a, b] : [b, a]).join(" and ");
  const ORDP = (n, a, b, c) => "△" + n[a] + n[b] + n[c], low = c => nw(`<i class="sl">${c.toLowerCase()}</i>`);
  const liveS = tip => liveD({ side:liveCard }), holdV = (id, L) => () => verdict(id, L, "a");
  const vw = L => ({ a:L[0], b:L[1], c:L[2] });
  const PEOPLE = ["Leo", "Mia", "Ava", "Sam"];

  /* ---------------- tab 1: read the marks ---------------- */
  function markQ(q, R){
    const { v, i, j, S:Z, A } = R, n = R.n;
    if(q.m === "equi") return askD("What do the three marks say?", [[`All three sides are equal`, Yes("they all have the same mark.")], [`Only ${EQs(Z(i), Z(j))}`, `${Z(v)} has the same mark too.`], ["Nothing about the sides", "The same mark on two sides means they are the same length."]]);
    if(q.m === "ra") return askD(`What does the small square at ${nw(n[v])} say?`, [[EQs(A(v), "90°"), Yes("a small square marks a right angle.")], [EQs(Z(i), Z(j)), "Equal sides are shown with small marks across them. There are none."], [`${A(v)} is acute`, "An acute angle is less than 90°. The square says exactly 90°."]]);
    return askD("Two sides have the same mark. What does that say?", [[EQs(Z(j), Z(i)), Yes("the same mark means the same length.")], [EQs(Z(v), Z(i)), `${Z(v)} has no mark, so nothing is said about it.`], [`${A(i)} is 90°`, "A right angle is marked with a small square, not with these."]]);
  }
  const kindW = { iso:["Isosceles", "at least two equal sides."], equi:["Equilateral", "three equal sides."], ra:["Right-angled", "one angle is 90°."], rai:["Right-angled isosceles", "a right angle, and two equal sides."] };
  function kindQ1(q, R){
    const { v, S:Z, A } = R, W = kindW[q.m], ok = [W[0], Yes(W[1])], t = "So what kind of triangle is it?";
    return askD(t, [ok].concat(q.m === "iso" ? [["Scalene", "A scalene triangle has no equal sides."], ["Equilateral", `That needs the same mark on ${Z(v)} too.`]] : q.m === "equi" ? [["Scalene", "A scalene triangle has no equal sides."], ["Right-angled", "No angle has a small square in it."]] : q.m === "ra" ? [["Acute-angled", `All three have to be less than 90°, and ${A(v)} isn’t.`], ["Obtuse-angled", "That needs an angle of more than 90°."]] : [["Right-angled equilateral", `${Z(v)} has no mark. It is longer than the other two.`], ["Acute-angled isosceles", `All three angles would have to be less than 90°. ${A(v)} is exactly 90°.`]]));
  }
  const oppW = R => Yes(`each one is opposite an equal side. ${G.wide ? "Fold the triangle in half, and they match." : ""}`);
  function stepsRead(add, q, R, set){
    const { v, i, j, S:Z, A, T } = R, n = R.n, x = v, l = n[x];
    if(q.l !== "mild") add("name", "Name it", "Three letters, one for each corner.", { ask:askD("Which one names the whole triangle?", [[T, Yes("the small triangle, and then its three corners.")], [nw(`∠${n[0]}${n[1]}${n[2]}`), `That names the angle at ${nw(n[1])}.`], [nw(n[0] + n[1]), `That names the side from ${nw(n[0])} to ${nw(n[1])}.`]]), w:[LINE(T, { gate:"name" })] });
    else add("name", "Name it", "The letters can start at any corner.", { ask:askD(`This is ${T}. What is another name for the same triangle?`, [[nw(ORDP(n, 2, 0, 1)), Yes("it has the same three corners, starting somewhere else.")], [nw(`∠${n[2]}${n[0]}${n[1]}`), `That names the angle at ${nw(n[0])}.`], [nw(n[2] + n[0]), "That names one side."]]), w:[LINE(`${T} or ${nw(ORDP(n, 2, 0, 1))}`, { gate:"name" })] });
    add("side", "Sides have small letters", "A side can be named by the corner it is opposite.", { ask:askD(`Which side is ${low(l)}?`, [[Z(x), Yes(`side ${low(l)} is opposite ${A(x)}.`)], [Z(i), `${Z(i)} is opposite ${A(i)}, so it is side ${low(n[i])}.`], [Z(j), `${Z(j)} is opposite ${A(j)}, so it is side ${low(n[j])}.`]], { board:true }), w:[LINE(`${low(l)} = ${Z(x)}, opposite ${A(x)}`, { gate:"side" })] });
    add("mark", "Read the marks", "A mark is a fact. Everything else is only how it is drawn.", { ask:markQ(q, R), w:[LINE(q.m === "equi" ? nw(`${plainT(Z(2))} = ${plainT(Z(0))} = ${plainT(Z(1))}`) : q.m === "ra" ? EQs(A(v), "90°") : q.m === "rai" ? `${EQs(Z(j), Z(i))} and ${EQs(A(v), "90°")}` : EQs(Z(j), Z(i)), { gate:"mark" })] });
    add("kind", "Name the kind", "The marks decide.", { ask:kindQ1(q, R), w:[LINE(kindW[q.m][0], { gate:"kind", ans:true })] });
    if(set.what){
      if(q.m === "ra") add("opp", "The longest side", "Look at what each side is opposite.", { ask:askD("Which side is the longest?", [[Z(v), Yes(`it is opposite ${A(v)}, the largest angle.`)], [Z(i), `${Z(i)} is opposite ${A(i)}, which is less than 90°.`], [Z(j), `${Z(j)} is opposite ${A(j)}, which is less than 90°.`]]), w:[LINE(`${Z(v)} is the longest side`, { gate:"opp" })] });
      else if(q.m === "equi") add("opp", "Its angles", "Turn it, and see if it fits.", { ask:askD("What about its three angles?", [["All three are equal", Yes("turn it so that each corner lands on the next. It fits every time.")], ["Two are equal, and one is bigger", "The biggest angle is opposite the longest side. No side is the longest."], ["We can’t tell", "Turn it so that each corner lands on the next one."]]), w:[LINE(nw(`∠${n[0]} = ∠${n[1]} = ∠${n[2]}`), { gate:"opp" })] });
      else add("opp", "Its angles", "Look at what each equal side is opposite.", { ask:askD(`${EQs(Z(j), Z(i))}. Which two angles are equal?`, [[two_(A(i), A(j)), Yes("each one is opposite an equal side. Fold it in half: they match.")], [two_(A(v), A(i)), `${A(v)} is between the equal sides. It is opposite ${Z(v)}.`], ["All three", "That only happens when all three sides are equal."]], { ms:2600 }), w:[LINE(EQs(A(i), A(j)), { gate:"opp" })] });
    }
    if(set.tem && (q.m === "iso" || q.m === "rai")) add("turn", "Is Mia right?", "Turn it and see what changes.", { ask:askD("Mia says: “The equal angles are always the two at the bottom.” Is she right?", [["No: turn it, and they aren’t at the bottom", Yes("turning a triangle doesn’t change its sides or its angles.")], ["Yes: that is what isosceles means", "Isosceles is about lengths, not about which way up it is."], ["Only when it is tall", "Tall or flat, you can still turn it."]], { ms:2000 }), w:[LINE("Turning it changes nothing", { gate:"turn" })] });
    add("live", "Explore", "Pull any corner. What is marked stays true.", liveS());
  }
  const plainT = s => s.replace(/<[^>]+>/g, "");
  function stepsLooks(add, q, R, set){
    const { v, i, j, S:Z, A, T } = R, n = R.n, f = q.m === "ra" ? EQs(A(v), "90°") : q.m === "equi" ? "all three sides are equal" : EQs(Z(j), Z(i)), fT = q.m === "ra" ? f : q.m === "equi" ? "All three sides are equal" : f, W = ["No: nothing says so", "Yes: it looks that way", "Yes: I measured it on the screen"], P = nw(n[q.m === "ra" ? i : v]);
    add("know", "Do we know?", "Look for marks before you answer.", { ask:askD(q.m === "equi" ? "Do we know that all three sides are equal?" : `Do we know that ${f}?`, [[W[0], ""], [W[1], ""], [W[2], ""]], { hold:true }) });
    add("pull", "Pull a corner", "", { dur:1900, say:`Pull ${P} away. There were no marks, so nothing had to stay.`, tipNow:() => `It is still ${plainT(T)}, and ${q.m === "equi" ? "the sides aren’t all equal" : `${f.replace(" = ", " ≠ ")}`} now.${verdict("know", vw(W), "a")}`, w:[SENT(`No marks: we don’t know that ${f}.`)] });
    add("mark", "Now mark it", "The mark turns a look into a fact.", { dur:1700, say:q.m === "ra" ? `Back again, with a small square at ${nw(n[v])}. Now ${f} is a fact.` : `Back again, with the same mark on ${q.m === "equi" ? "all three sides" : "two sides"}. Now ${f === "all three sides are equal" ? "it" : f} is a fact.`, w:[SENT(`Marked: ${f}.`)] });
    if(q.m === "equi") add("stay", "Pull it again", "The marks have to stay true.", { ask:askD("Keep the marks true. What can change?", [["Only its size, and which way up it is", Yes("its shape is fixed.")], ["How tall and thin it is", "Then its sides wouldn’t all be equal."], ["Nothing at all", "It can still turn, and it can still grow."]], { ms:2200 }), w:[LINE("Three equal sides: only one shape", { gate:"stay", ans:true })] });
    else if(q.m === "ra") add("stay", "Pull it again", "The mark has to stay true.", { ask:askD(`Pull ${P}, but keep ${f}. Where can it go?`, [[`Only along the line from ${nw(n[v])}`, Yes(`off that line, ${A(v)} changes.`)], ["Anywhere", `Then ${A(v)} would change.`], ["Nowhere", `Try it further from ${nw(n[v])}, straight out.`]], { ms:2200 }), w:[LINE(`Keep ${f}: ${P} stays on a line`, { gate:"stay", ans:true })] });
    else add("stay", "Pull it again", "The marks have to stay true.", { ask:askD(`Pull ${P}, but keep ${f}. Where can it go?`, [["Only along the line up the middle", Yes(`as far from ${nw(n[i])} as it is from ${nw(n[j])}.`)], ["Anywhere", `Then ${two_(Z(j), Z(i))} would be different.`], ["Nowhere", `Try it further from ${Z(v)}: the two sides grow together.`]], { ms:2200 }), w:[LINE(`Keep ${f}: ${P} stays on a line`, { gate:"stay", ans:true })] });
    if(set.what) add("kind", "What is it for certain?", "Use the marks, not the picture.", { ask:q.m === "ra" ? askD("What can we call it for certain?", [["Right-angled", Yes(`${f} is marked.`)], ["Right-angled isosceles", "No sides are marked as equal."], ["Nothing yet", "The small square is a fact. One angle is 90°."]]) : q.m === "equi" ? askD("What can we call it for certain?", [["Equilateral", Yes("all three sides are marked as equal.")], ["Isosceles, but not equilateral", "All three sides are marked as equal, so it is equilateral as well."], ["Nothing yet", "The marks are facts."]]) : askD("What can we call it for certain?", [["Isosceles", Yes("two sides are marked as equal.")], ["Equilateral", `${Z(v)} isn’t marked.`], ["Nothing yet", "The marks are facts. Two sides are equal."]]), w:[LINE(`For certain: ${q.m === "ra" ? "right-angled" : q.m === "equi" ? "equilateral" : "isosceles"}`, { gate:"kind" })] });
    add("live", "Explore", "Pull any corner. What is marked stays true.", liveS());
  }
  function stepsSay(add, q, R, set){
    const { v, i, j, S:Z, A, T } = R, n = R.n, fE = EQs(Z(j), Z(i)), fR = EQs(A(v), "90°"), P = R.P0.map(p => turnP(p, q.d)), tk = c => [0, 1, 2].map(s => s === c ? 0 : 1), th = (t, box) => thumbT(P, n, t, box);
    const L = q.m === "rai" ? [[th(tk(v), [v]), Yes("both facts are marked in the right place.")], [th(tk(i), [v]), `That marks ${EQs(Z(j), Z(v))}.`], [th(tk(v), [i]), `That puts the right angle at ${nw(n[i])}.`]] : q.m === "iso" ? [[th(tk(v)), Yes(`the marks are on ${two_(Z(j), Z(i))}.`)], [th(tk(i)), `That marks ${EQs(Z(j), Z(v))}.`], [th([1, 1, 1]), `That says ${Z(v)} is the same length too.`]] : [[th(null, [v]), Yes(`the small square is at ${nw(n[v])}.`)], [th(null, [i]), `That puts the right angle at ${nw(n[i])}.`], [th(tk(v)), "Those marks are for equal sides."]];
    const ask = optsL(L.map(z => ["", z[1], z[0]])); add("pic", "Mark the picture", "Put each fact where it belongs.", { ask:Object.assign({ q:`Which picture says ${q.m === "rai" ? `${fE} and ${fR}` : q.m === "iso" ? fE : fR}?`, ms:1200, sml:1 }, ask), w:[LINE(q.m === "rai" ? `${fE} and ${fR}` : q.m === "iso" ? fE : fR, { gate:"pic" })] });
    add("side", "Opposite", "The side that doesn’t touch it.", { ask:askD(`Which side is opposite ${A(v)}?`, [[Z(v), Yes(`it doesn’t touch ${nw(n[v])}. It is also called ${low(n[v])}.`)], [Z(i), `${Z(i)} touches ${nw(n[v])}. It is opposite ${A(i)}.`], [Z(j), `${Z(j)} touches ${nw(n[v])}. It is opposite ${A(j)}.`]], { board:true }), w:[LINE(`${Z(v)} is opposite ${A(v)}`, { gate:"side" })] });
    add("kind", "Name the kind", "The facts decide.", { ask:kindQ1(q, R), w:[LINE(kindW[q.m][0], { gate:"kind", ans:true })] });
    if(q.m === "rai") add("less", "Take one mark away", `Rub out the small square.`, { ask:askD(`Rub out the small square at ${nw(n[v])}. What do we still know?`, [[`Only that ${fE}`, Yes(`now ${A(v)} can be any size.`)], ["It is still 90°: you can see it", "It looks like 90°. Nothing says it is."], ["Nothing: it needs both", `The marks on ${two_(Z(j), Z(i))} are still there.`]], { ms:2200 }), w:[LINE(`Without the square: only ${fE}`, { gate:"less" })] });
    else if(set.what && q.m === "iso") add("opp", "Its angles", "Look at what each equal side is opposite.", { ask:askD(`${fE}. Which two angles are equal?`, [[two_(A(i), A(j)), Yes("each one is opposite an equal side. Fold it in half: they match.")], [two_(A(v), A(i)), `${A(v)} is between the equal sides. It is opposite ${Z(v)}.`], ["All three", "That only happens when all three sides are equal."]], { ms:2600 }), w:[LINE(EQs(A(i), A(j)), { gate:"opp" })] });
    else if(set.what) add("opp", "The longest side", "Look at what each side is opposite.", { ask:askD("Which side is the longest?", [[Z(v), Yes(`it is opposite ${A(v)}, the largest angle.`)], [Z(i), `${Z(i)} is opposite ${A(i)}, which is less than 90°.`], [Z(j), `${Z(j)} is opposite ${A(j)}, which is less than 90°.`]]), w:[LINE(`${Z(v)} is the longest side`, { gate:"opp" })] });
    add("live", "Explore", "Pull any corner. What is marked stays true.", liveS());
  }
  /* c 0: two equal sides, drawn like an equilateral · 1: a right angle, drawn like an isosceles · 2: 110° is given, drawn like an isosceles · 3: two equal angles, drawn like a right angle */
  function stepsMust(add, q, R, set){
    const { v, i, j, S:Z, A } = R, n = R.n, fE = EQs(Z(j), Z(i)), P = nw(n[q.c === 0 || q.c === 3 ? v : i]);
    const D = [
      { W:[EQs(A(i), A(j)), EQs(Z(v), Z(j)), EQs(A(v), "60°")], g:fE, stay:`${fE}, and ${EQs(A(i), A(j))}`, go:[EQs(Z(v), Z(j)), EQs(A(v), "60°")], why:["Fold it in half: the two angles match", Yes("each one is opposite an equal side.")], w2:["They are marked as equal", "The marks are on the sides. The angles follow from them."], k:[["Isosceles", Yes("two equal sides are marked. The rest was only how it was drawn.")], ["Equilateral", `It only looked it. ${Z(v)} isn’t marked.`], ["Acute-angled", `${A(v)} can be any size. Nothing is said about it.`]] },
      { W:[`${Z(v)} is the longest side`, fE, EQs(A(i), "45°")], g:EQs(A(v), "90°"), stay:`${EQs(A(v), "90°")}, and ${Z(v)} is the longest`, go:[fE, EQs(A(i), "45°")], why:["It is opposite the largest angle", Yes("90° is the largest angle, because the other two are acute.")], w2:["It is the one that isn’t level", "Turn it, and it can be level. It is still the longest."], k:[["Right-angled", Yes("the small square is the only fact.")], ["Right-angled isosceles", "It only looked it. No sides are marked as equal."], ["Isosceles", "No sides are marked as equal."]] },
      { W:[`${two_(A(i), A(j))} are both acute`, fE, EQs(A(i), "35°")], g:EQs(A(v), "110°"), stay:`${EQs(A(v), "110°")}, and the other two are acute`, go:[fE, EQs(A(i), "35°")], why:["With two angles of 90° or more, the sides never meet", Yes("so an obtuse angle always has two acute angles with it.")], w2:["They look small", "Looks can change. This one can’t."], k:[["Obtuse-angled", Yes("110° is more than 90°. That is the only fact.")], ["Obtuse-angled isosceles", "It only looked it. No sides are marked as equal."], ["Acute-angled", "All three would have to be less than 90°."]] },
      { W:[fE, EQs(A(v), "90°"), EQs(A(i), "45°")], g:EQs(A(i), A(j)), stay:`${EQs(A(i), A(j))}, and ${fE}`, go:[EQs(A(v), "90°"), EQs(A(i), "45°")], why:["Fold it in half: the two sides match", Yes("each one is opposite an equal angle.")], w2:["They are marked as equal", "The marks are in the angles. The sides follow from them."], k:[["Isosceles", Yes("two equal angles, so two equal sides.")], ["Right-angled isosceles", `It only looked it. ${A(v)} has no small square.`], ["Equilateral", "That needs all three to be equal."]] }][q.c];
    add("must", "Must it be true?", "Use only what is marked.", { ask:askD(`Only ${D.g} is marked. Which of these <b>must</b> be true?`, D.W.map(t => [t, ""]), { hold:true }), w:[LINE(`Marked: ${D.g}`)] });
    add("pull", "Pull it and see", "", { dur:2600, say:`Pull ${P}, and keep ${D.g}. What stays true?`, tipNow:() => `Two of them were only how it was drawn.${verdict("must", vw(D.W.map(plainT)), "a")}`, w:[SENT(`Stays: ${D.stay}.`, { ans:true }), SENT(`Changes: ${D.go.join(", ")}.`)] });
    add("why", "Why must it?", "Give a reason about the triangle, not about the picture.", { ask:askD(`Why must it be true that ${D.W[0]}?`, [D.why, D.w2, ["It looks that way", "So did the other two, and they changed."]], { ms:q.c === 0 || q.c === 3 ? 2600 : 900 }) });
    add("kind", "What is it for certain?", "Use the marks, not the picture.", { ask:askD("What can we call it for certain?", D.k), w:[LINE(`For certain: ${plainT(D.k[0][0]).toLowerCase()}`, { gate:"kind" })] });
    add("live", "Explore", "Pull any corner. What is marked stays true.", liveS());
  }

  /* ---------------- tab 2: by its sides ---------------- */
  const LOCW = ["the circle round " + nw("A"), "the circle round " + nw("B"), "the line up the middle"], EQW = [nw("AC = AB"), nw("BC = AB"), nw("AC = BC")];
  function stepsMap2(add, q, R, set){
    const W = ["One line, and two circles", "Just one line", "A few dots, here and there"];
    add("try", "Find some places", "Drag C until two sides are equal. Mark the place, then find another one.", { dur:900, side:tryCard, sideKey:"try", hands:true, w:[SENT(() => { const m = needLive("try").M.length; return m ? `We marked ${m === 1 ? "1 place" : `${m} places`} for ${nw("C")}.` : `A place for ${nw("C")} that makes two sides equal.`; })] });
    add("guess", "Every place", "Think of all the places at once.", { ask:askD(`Mark <b>every</b> place that makes two sides equal. What do they make?`, W.map(t => [t, ""]), { hold:true }) });
    add("ln", "As far from A as from B", "C goes up the middle, and AC and BC stay equal.", { dur:3000, lin:.12, say:`Go up the middle. ${EQW[2]} all the way along this line.`, w:[LINE(`${EQW[2]}: a line up the middle`, { end:true })] });
    if(set.what) add("fold", "Fold along the line", "A lands on B.", { ask:askD(`Fold the triangle along the line. ${nw("A")} lands on ${nw("B")}. What else matches?`, [[`${R.A(0)} and ${R.A(1)}`, Yes("two equal sides, so two equal angles: the ones opposite them.")], [`${R.A(0)} and ${R.A(2)}`, `${R.A(2)} is on the fold. Which angle lands on ${R.A(0)}?`], ["Nothing else", `Look at ${R.A(0)} and ${R.A(1)}.`]], { ms:2600 }), w:[LINE(nw("∠A = ∠B"), { gate:"fold" })] });
    add("cA", "As far from A as B is", "C goes round A.", { dur:3400, lin:.12, say:`Keep ${EQW[0]}. ${nw("C")} goes round ${nw("A")} in a circle.`, w:[LINE(`${EQW[0]}: a circle, centre ${nw("A")}`, { end:true })] });
    add("cB", "As far from B as A is", "", { dur:3400, lin:.12, say:`Keep ${EQW[1]}. ${nw("C")} goes round ${nw("B")} in a circle.`, tipNow:() => `One line and two circles.${verdict("guess", vw(W), "a")}`, w:[LINE(`${EQW[1]}: a circle, centre ${nw("B")}`, { end:true })] });
    add("all3", "All three sides", "Look for a place that is on all of them.", { ask:askD("Where are <b>all three</b> sides equal?", [["Where the line and both circles cross", Yes("there are two of those places, above and below AB.")], ["Anywhere on the line", `There, ${EQW[2]}. But ${nw("AB")} is often a different length.`], ["Where a circle crosses the line through A and B", "Then C is on that line, and there is no triangle."]]), w:[LINE(`${nw("AB = BC = AC")}: only 2 places`, { gate:"all3" })] });
    add("both", "Is it isosceles too?", "Look at what it is standing on.", { ask:askD("An equilateral triangle has three equal sides. Is it isosceles as well?", [["Yes: it has two equal sides, and one more", Yes("isosceles means <b>at least</b> two equal sides.")], ["No: isosceles means exactly two", `It is on the line where ${EQW[2]}. Isosceles means <b>at least</b> two equal sides.`], ["Only when it is the right way up", "Turning it doesn’t change its sides."]]), w:[LINE("Every equilateral triangle is isosceles", { gate:"both", ans:true })] });
    add("rest", "Everywhere else", "C isn’t on the line, or on a circle.", { ask:askD(`${nw("C")} is somewhere else. What kind of triangle is it?`, [["Scalene: no equal sides", Yes("nearly every place makes a scalene triangle.")], ["Isosceles: it nearly touches", "Nearly equal isn’t equal."], ["It isn’t a triangle", `It has three sides. Only on the line through ${nw("A")} and ${nw("B")} is there no triangle.`]]), w:[LINE("Everywhere else: scalene", { gate:"rest" })] });
    if(set.tem) add("lean", "Is Leo right?", "Turn it and look again.", { ask:askD("Leo says: “It leans over, so it isn’t isosceles.” Is he right?", [[`No: ${EQW[0]}`, Yes("turn it, and you can see the two equal sides.")], ["Yes: an isosceles triangle stands up straight", "Isosceles is about lengths, not about how it stands."], ["Only if you measure it", `${nw("C")} is on the circle round ${nw("A")}, so ${EQW[0]}.`]], { ms:2000 }), w:[LINE("Leaning over doesn’t matter", { gate:"lean" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  const typ = R => R.k === "e" ? "e" : R.k === "s" ? "s" : R.eq[0];   // 0: AC = AB, 1: BC = AB, 2: AC = BC
  function sidesQ(R){
    const s = R.s, Z = R.S, two = (i, j) => [Z(i), Z(j)].sort().join(" and "), c = i => `${Z(i)} is ${CM(s[i])}`;
    if(R.k === "e") return askD("Which sides are equal?", [["All three", Yes(`they are all ${CM(s[0])}.`)], [`Only ${two(0, 1)}`, `${c(2)} too.`], ["None of them", `They are all ${CM(s[0])}.`]]);
    if(R.k === "i"){ const v = R.eq[0], a = (v + 1) % 3, b = (v + 2) % 3; return askD("Which sides are equal?", [[two(a, b), Yes(`they are both ${CM(s[a])}.`)], [two(a, v), `${c(a)}, and ${c(v)}.`], ["All three", `${c(v)}, and the other two are ${CM(s[a])}.`]]); }
    const o = [0, 1, 2].sort((x, y) => s[x] - s[y]), cl = s[o[1]] - s[o[0]] <= s[o[2]] - s[o[1]] ? [o[0], o[1]] : [o[1], o[2]]; return askD("Which sides are equal?", [["None of them", Yes("three different lengths.")], [two(...cl), `${c(cl[0])}, and ${c(cl[1])}. Close isn’t equal.`], [two(o[0], o[2]), `${c(o[0])}, and ${c(o[2])}.`]]);
  }
  function kindSQ(R, t){
    const s = R.s, o = R.k === "i" ? CM(s[R.eq[0]]) : ""; t = t || "So what kind of triangle is it?";
    return R.k === "e" ? askD(t, [["Equilateral", Yes("all three sides are equal.")], ["Isosceles, but not equilateral", "All three sides are equal. It is isosceles <b>and</b> equilateral."], ["Scalene", "A scalene triangle has no equal sides."]]) : R.k === "i" ? askD(t, [["Isosceles", Yes("at least two equal sides.")], ["Equilateral", `That needs three equal sides${o ? `. ${R.S(R.eq[0])} is different` : ""}.`], ["Scalene", "A scalene triangle has no equal sides."]]) : askD(t, [["Scalene", Yes("no equal sides.")], ["Isosceles", "That needs two equal sides."], ["Equilateral", "That needs three equal sides."]]);
  }
  function stepsKind2(add, q, R, set){
    const y = typ(R), Z = R.S, A = R.A;
    add("eq", "Compare the sides", "Use the lengths, not the look of it.", { ask:sidesQ(R), w:[LINE(R.k === "e" ? nw("AB = BC = AC") : R.k === "s" ? "No equal sides" : EQW[y], { gate:"eq" })] });
    add("kind", "Name the kind", "Count the equal sides.", { ask:kindSQ(R), w:[LINE(KS[R.k].charAt(0).toUpperCase() + KS[R.k].slice(1), { gate:"kind", ans:true })] });
    add("map", "Where is C?", q.d ? "Turned so that AB goes across." : "The line and the two circles show every place with two equal sides.", { dur:2200, say:y === "e" ? `${nw("C")} is where the line and both circles cross.` : y === "s" ? `${nw("C")} isn’t on the line, or on a circle. No two sides are equal.` : `${nw("C")} is on ${LOCW[y]}, because ${EQW[y]}.`, w:[LINE(y === "e" ? "C is on the line and both circles" : y === "s" ? "C isn’t on any of them" : `C is on ${LOCW[y].replace(/<[^>]+>/g, "")}`)] });
    add("keep", "Move C", "Keep the same sides equal.", { ask:y === "e" ? askD(`Can ${nw("C")} move, and still make an equilateral triangle?`, [[`Only to the place below ${nw("AB")}`, Yes("that is the same triangle, flipped over.")], ["Anywhere on the line", `Then ${EQW[2]}, but ${nw("AB")} is a different length.`], ["Anywhere on the circles", "Then two sides are equal, but not all three."]], { ms:2000 })
      : y === "s" ? askD(`${nw("C")} moves a little. What kind of triangle is it now?`, [["Still scalene, nearly every time", Yes("only the line and the circles are special.")], ["Isosceles", "Only if it lands on the line, or on a circle."], ["Equilateral", "There are only two places for that."]], { ms:2000 })
      : y === 2 ? askD(`${nw("C")} moves, and ${EQW[2]} stays true. Where can it go?`, [["Anywhere along the line", Yes(`it stays as far from ${nw("A")} as from ${nw("B")}.`)], [`Round a circle, centre ${nw("A")}`, `That keeps ${nw("AC")} the same length, but ${nw("BC")} changes.`], ["Nowhere else", "Try straight up. Both sides grow together."]], { ms:2200 })
      : askD(`${nw("C")} moves, and ${EQW[y]} stays true. Where can it go?`, [[`Round the circle, centre ${nw("AB"[y])}`, Yes(`it stays as far from ${nw("AB"[y])} as ${nw("BA"[y])} is.`)], ["Along a line up the middle", `That keeps ${EQW[2]}, not ${EQW[y]}.`], ["Nowhere else", `Try turning ${nw(y ? "BC" : "AC")} round ${nw("AB"[y])}.`]], { ms:2200 }), w:[LINE(y === "e" ? "2 places: above AB, and below" : y === "s" ? "Nearly everywhere: scalene" : `${EQW[y]} all the way ${y === 2 ? "along the line" : "round the circle"}`, { gate:"keep" })] });
    if(set.tem && (y === 0 || y === 1)) add("lean", "Is Leo right?", "Turn it and look again.", { ask:askD("Leo says: “It leans over, so it isn’t isosceles.” Is he right?", [[`No: ${EQW[y]}`, Yes("turn it, and you can see the two equal sides.")], ["Yes: an isosceles triangle stands up straight", "Isosceles is about lengths, not about how it stands."], ["Only when it is this big", "Its size doesn’t matter. Two sides are equal."]], { ms:2000 }), w:[LINE("Leaning over doesn’t matter", { gate:"lean" })] });
    if(set.what){ const b = R.big, o = [0, 1, 2].filter(z => z !== b); add("ang", "What about the angles?", "Each angle is opposite a side.", { ask:y === "e" ? askD("Which angles are equal?", [["All three", Yes("three equal sides, so three equal angles.")], [`Only ${A(0)} and ${A(1)}`, `${A(2)} is opposite an equal side too.`], ["None of them", "Turn it, and each corner fits on the next."]]) : y === "s" ? askD("Which angle is the largest?", [[A(b), Yes(`it is opposite the longest side, ${R.S(b)}.`)], [A(o[0]), `It is opposite ${R.S(o[0])}, and that isn’t the longest side.`], [A(o[1]), `It is opposite ${R.S(o[1])}, and that isn’t the longest side.`]]) : askD("Which two angles are equal?", [[`${A((y + 1) % 3 < (y + 2) % 3 ? (y + 1) % 3 : (y + 2) % 3)} and ${A(Math.max((y + 1) % 3, (y + 2) % 3))}`, Yes("they are opposite the equal sides.")], [two_(A(y), A((y + 1) % 3)), `${A(y)} is between the equal sides.`], ["All three", "That needs three equal sides."]]), w:[LINE(y === "e" ? nw("∠A = ∠B = ∠C") : y === "s" ? `${A(b)} is the largest, opposite ${R.S(b)}` : nw(`∠${"ABC"[Math.min((y + 1) % 3, (y + 2) % 3)]} = ∠${"ABC"[Math.max((y + 1) % 3, (y + 2) % 3)]}`), { gate:"ang" })] }); }
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  function stepsThird(add, q, R, set){
    const L = q.L, r = q.r, both = R.one && R.two, bth = `${Math.min(r, L)} cm or ${Math.max(r, L)} cm`, W = both ? [bth, `Only ${r} cm`, `Only ${L} cm`] : R.one ? [`Only ${L} cm`, `Only ${r} cm`, bth] : [`Only ${r} cm`, `Only ${L} cm`, bth], BC = nw("BC"), eqs = near0(2 * r, L);
    add("could", "How long could BC be?", "Two of the three sides have to be equal.", { ask:askD(`${nw(`AB = ${L} cm`)} and ${nw(`AC = ${r} cm`)}. The triangle is isosceles. How long is ${BC}?`, W.map(t => [t, ""]), { hold:true }) });
    add("circ", "Where can C be?", "Use what we know first.", { dur:2200, say:`${nw("C")} is ${CM(r)} from ${nw("A")}, so it is somewhere on this circle.`, w:[LINE(nw(`AC = ${r} cm`) + ": C is on this circle")] });
    add("one", `BC = ${L} cm?`, "", { dur:2600, say:R.one ? `${BC} = ${CM(L)}, the same as ${nw("AB")}. The circles cross, so it works.` : `${BC} = ${CM(L)}, the same as ${nw("AB")}. Stretch them out: ${nw(`${L} + ${L} = ${2 * L}`)}, and that doesn’t reach ${nw(r)}.`, tipNow:() => R.one ? "Two sides are the same length as AB." : "The circles never meet, so there is no triangle.", w:[LINE(R.one ? `${nw(`BC = ${L} cm`)}: yes` : `${nw(`BC = ${L} cm`)}: no, ${nw(`${L} + ${L} is less than ${r}`)}`)] });
    add("two", `BC = ${r} cm?`, "", { dur:2600, say:R.two ? `${BC} = ${CM(r)}, the same as ${nw("AC")}. The circle crosses the line up the middle, so it works.` : eqs ? `${BC} = ${CM(r)}, the same as ${nw("AC")}. ${nw(`${r} + ${r} = ${L}`)}, so they lie flat along ${nw("AB")}. No triangle.` : `${BC} = ${CM(r)}, the same as ${nw("AC")}. ${nw(`${r} + ${r} = ${2 * r}`)}, and that doesn’t reach ${nw(L)}.`, tipNow:() => `${both ? "Both work." : "Only one of them works."}${verdict("could", vw(W), "a")}`, w:[LINE(R.two ? `${nw(`BC = ${r} cm`)}: yes` : `${nw(`BC = ${r} cm`)}: no, ${nw(eqs ? `${r} + ${r} is only ${L}` : `${r} + ${r} is less than ${L}`)}`), LINE(`${BC} is ${both ? bth : `${R.one ? L : r} cm`}`, { ans:true })] });
    const bad = R.one ? r : L; add("reason", "Say why", "Say it about the sides.", { ask:both ? askD("Why are there two answers?", [["Either length can be the one that is used twice", Yes(`${r}, ${r}, ${L} or ${r}, ${L}, ${L}.`)], [`One is above ${nw("AB")}, and one is below`, "Flipping it over doesn’t change its lengths."], ["We can’t tell which one is right", "Both are right. Each one makes an isosceles triangle."]]) : askD(`Why doesn’t ${nw(`BC = ${bad} cm`)} work?`, [["The two equal sides are too short to meet", Yes(R.one && eqs ? "they only just reach, lying flat." : `together they are ${2 * bad} cm, and the third side is ${R.one ? L : r} cm.`)], ["The triangle would be too small to see", "There would be no triangle at all."], ["It makes a scalene triangle", "Two sides would be equal, if they could meet."]]) });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  const PL = n => n === 1 ? "1 place" : `${n} places`, moreW = n => n ? `${n} more.` : "It doesn’t reach.";
  function stepsLine(add, q, R, set){
    const { L, h } = q, N = R.N, c = N === 5 ? 2 : N === 3 ? 1 : 0, W = N === 5 ? ["5", "3", "1"] : N === 3 ? ["3", "5", "1"] : ["1", "3", "5"];
    add("n", "How many places?", "Think about each pair of sides.", { ask:askD(`${nw("C")} is on the dashed line, ${CM(h)} above ${nw("AB")}. How many places make an isosceles triangle?`, W.map(t => [t, ""]), { hold:true }) });
    add("mid", "AC and BC equal", "The line up the middle.", { dur:1700, say:`${EQW[2]}: the line up the middle crosses it once. 1 place.`, w:[LINE(`${EQW[2]}: 1 place`)] });
    add("ca", "AC and AB equal", "The circle round A.", { dur:2300, say:`${EQW[0]}: the circle round ${nw("A")}. ${c === 2 ? "It crosses twice. 2 more." : c === 1 ? "It only just touches. 1 more." : "It doesn’t reach. 0 more."}`, w:[LINE(`${EQW[0]}: ${PL(c)}`)] });
    add("cb", "BC and AB equal", "", { dur:2300, say:`${EQW[1]}: the circle round ${nw("B")}. ${c === 2 ? "2 more, so 5." : c === 1 ? "1 more, so 3." : "It doesn’t reach, so still 1."}`, tipNow:() => `${PL(N)} altogether.${verdict("n", vw(W), "a")}`, w:[LINE(`${EQW[1]}: ${PL(c)}`), LINE(`${PL(N)} altogether`, { ans:true })] });
    add("move", "Move the dashed line", "Watch the number.", { ask:N === 5 ? askD("The dashed line goes up and up. How many places are there in the end?", [["1", Yes("above both circles, only the line up the middle is left.")], ["5", "The circles only go so high."], ["None", "It always crosses the line up the middle."]], { ms:3200 }) : N === 3 ? askD("Move the dashed line up a little. How many places are there now?", [["1", Yes("it misses both circles.")], ["3", "It only just touched the circles. Now it misses them."], ["5", "That is what happens when it goes down a little."]], { ms:2200 }) : askD("Move the dashed line down until it cuts through both circles. How many places are there now?", [["5", Yes("1 on the line up the middle, and 2 on each circle.")], ["3", "That is when it only just touches the circles."], ["1", "It crosses the circles as well now."]], { ms:3000 }) });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }

  /* ---------------- tab 3: by its angles ---------------- */
  const nA = (i, d) => nw(`∠${"ABC"[i]} = ${d}°`);
  function stepsMap3(add, q, R, set){
    const A = R.A, W = ["Only along the edges, between the other two", "In a part of the board of their own", "At just one place"];
    add("paint", "Paint the places", "Drag C all over the board. The largest angle picks the colour.", { dur:900, side:brushCard, sideKey:"paint", hands:true, w:[SENT(`The largest angle of ${R.T} picks the colour.`)] });
    add("guess", "Where are the right angles?", "Think of all the places at once.", { ask:askD(`Paint the whole board. Where will the <b>right-angled</b> ones be?`, W.map(t => [t, ""]), { hold:true }) });
    add("lA", "A right angle at A", "Straight up from A. Past the line, the angle at A is more than 90°.", { dur:4200, lin:.1, say:`${nA(0, 90)} all the way along this line. Go past it, and ${A(0)} is obtuse.`, w:[LINE(`${nA(0, 90)}: a line at A`, { end:true })] });
    add("lB", "A right angle at B", "The same thing at B.", { dur:4200, lin:.1, say:`${nA(1, 90)} all the way along this line. Go past it, and ${A(1)} is obtuse.`, w:[LINE(`${nA(1, 90)}: a line at B`, { end:true })] });
    add("cC", "A right angle at C", "Try it: two pins, and the corner of a sheet of paper.", { dur:5600, lin:.08, say:`Slide a corner of a sheet of paper, with its edges on ${nw("A")} and ${nw("B")}. The corner goes round a circle. Inside it, ${A(2)} is obtuse.`, w:[LINE(`${nA(2, 90)}: a circle, with ${nw("AB")} as its diameter`, { end:true })] });
    add("acute", "The rest", "", { ask:askD(`${nw("C")} is between the two lines, and outside the circle. What kind is it?`, [["Acute-angled", Yes("all three angles are less than 90°.")], ["Obtuse-angled", "Those are past the lines, or inside the circle."], ["Right-angled", "Those are on the lines, and on the circle."]]), tipNow:() => `Right-angled is only the edges.${verdict("guess", vw(W), "a")}`, w:[LINE("Everywhere else: acute-angled", { gate:"acute" })] });
    add("edge", "Just off the edge", "Move C a tiny bit.", { ask:askD(`Move ${nw("C")} a tiny bit off an edge. Is the triangle still right-angled?`, [["No: only exactly 90° counts", Yes("a tiny bit less, and it is acute-angled. A tiny bit more, and it is obtuse-angled.")], ["Yes: it still looks like 90°", "Looks like isn’t the same as is."], ["Yes: 88° is close enough", "88° is less than 90°, so it is an acute angle."]], { ms:1600 }), w:[LINE("Right-angled: exactly 90°", { gate:"edge", ans:true })] });
    if(set.what) add("two", "Two right angles?", "Look at the two lines.", { ask:askD(`Can ${A(0)} and ${A(1)} <b>both</b> be 90°?`, [["No: the two sides would never meet", Yes("the two lines stay the same distance apart.")], ["Yes: if C is high enough", "The lines don’t get any closer. Go as high as you like."], ["Yes: if AB is short enough", "The two lines still never meet."]], { ms:1900 }), w:[LINE("At most one right angle", { gate:"two" })] });
    if(set.tem) add("sam", "Is Sam right?", "Every triangle has some acute angles.", { ask:askD("Sam says: “Two of its angles are acute, so it is an acute-angled triangle.” Is he right?", [["No: all three have to be acute", Yes("every triangle has at least two acute angles, so two tell you nothing.")], ["Yes: most of its angles are acute", `Look at ${A(2)}. It is more than 90°.`], ["Yes: two is enough", "An obtuse-angled triangle has two as well."]]), w:[LINE("Acute-angled: all three angles", { gate:"sam" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  /* where the largest angle is, and what the map says about it */
  const zoneT = R => { const b = R.big; return R.ka === "a" ? `${nw("C")} is between the two lines and outside the circle: all three angles are acute.` : R.ka === "r" ? b === 2 ? `${nw("C")} is on the circle, so ${nA(2, 90)}.` : `${nw("C")} is on the line at ${nw("AB"[b])}, so ${nA(b, 90)}.` : b === 2 ? `${nw("C")} is inside the circle, so ${R.A(2)} is obtuse.` : `${nw("C")} is past the line at ${nw("AB"[b])}, so ${R.A(b)} is obtuse.`; };
  function angKQ(R, t){
    const w = R.w, b = R.big, o = [0, 1, 2].filter(i => i !== b), A = R.A; t = t || "So what kind of triangle is it?";
    return R.ka === "a" ? askD(t, [["Acute-angled", Yes("all three angles are less than 90°.")], ["Right-angled", `No angle is exactly 90°. The largest is ${w[b]}°.`], ["Obtuse-angled", `No angle is more than 90°. The largest is ${w[b]}°.`]]) : R.ka === "r" ? askD(t, [["Right-angled", Yes(`${A(b)} is exactly 90°.`)], ["Acute-angled", `${A(o[0])} and ${A(o[1])} are acute, but ${A(b)} isn’t.`], ["Obtuse-angled", "No angle is more than 90°."]]) : askD(t, [["Obtuse-angled", Yes(`${A(b)} is more than 90°.`)], ["Acute-angled", `${A(o[0])} and ${A(o[1])} are acute, but ${A(b)} isn’t.`], ["Right-angled", "No angle is exactly 90°."]]);
  }
  function stepsKind3(add, q, R, set){
    const w = R.w, A = R.A, o = [0, 1, 2].sort((x, y) => w[y] - w[x]), b = o[0], s = o[2], tie = w[o[0]] === w[o[1]];   // two largest angles: only in "Your own"
    add("big", "Which angle decides?", "One of the three tells you the kind.", { ask:askD("Which angle decides what kind of triangle it is?", [[tie ? `The largest: ${w[b]}°` : `The largest: ${nA(b, w[b])}`, Yes(R.ka === "a" ? "if the largest is less than 90°, they all are." : "the other two are always acute.")], [`The smallest: ${nA(s, w[s])}`, "The smallest angle is acute in every triangle."], ["Any of them", "Every triangle has at least two acute angles, so most of them tell you nothing."]]), w:[LINE(tie ? `The largest is ${w[b]}°` : `${nA(b, w[b])} is the largest`, { gate:"big" })] });
    add("kind", "Name the kind", "Is it less than 90°, exactly 90°, or more?", { ask:angKQ(R), w:[LINE(cap(KA[R.ka]), { gate:"kind", ans:true })] });
    if(set.tem && R.ka !== "a") add("sam", "Is Sam right?", "Every triangle has some acute angles.", { ask:askD("Sam says: “Two of its angles are acute, so it is an acute-angled triangle.” Is he right?", [["No: all three have to be acute", Yes("every triangle has at least two acute angles, so two tell you nothing.")], ["Yes: most of its angles are acute", `Look at ${A(b)}. It isn’t.`], ["Yes: two is enough", "Every triangle has two."]]), w:[LINE("Acute-angled: all three angles", { gate:"sam" })] });
    add("map", "Where is C?", q.d ? "Turned so that AB goes across." : "The edges are the places where one angle is exactly 90°.", { dur:2200, say:zoneT(R), w:[LINE(plainT(R.ka === "a" ? "C is between the lines, outside the circle" : R.ka === "r" ? b === 2 ? "C is on the circle" : `C is on the line at ${"AB"[b]}` : b === 2 ? "C is inside the circle" : `C is past the line at ${"AB"[b]}`))] });
    add("keep", "Move C", R.ka === "r" ? "Is close enough?" : "Keep the same kind.", { ask:R.ka === "r" ? askD(`${nw("C")} moves a tiny bit off the edge. Is it still right-angled?`, [["No: only exactly 90° counts", Yes("off the edge, the angle isn’t 90° any more.")], ["Yes: it still looks like 90°", "Looks like isn’t the same as is."], ["Yes: it is close enough", "Close to 90° is acute, or obtuse."]], { ms:1500 })
      : R.ka === "a" ? askD(`Where can ${nw("C")} go, and stay acute-angled?`, [["Between the lines, outside the circle", Yes("anywhere in there.")], ["Inside the circle", `There ${A(2)} is obtuse.`], [`Anywhere above ${nw("AB")}`, "Past either line, or inside the circle, one angle is obtuse."]], { ms:2600 })
      : b === 2 ? askD(`Where can ${nw("C")} go, and keep ${A(2)} obtuse?`, [["Anywhere inside the circle", Yes("the closer to AB, the bigger the angle.")], ["Only on the circle", `On the circle, ${A(2)} is exactly 90°.`], [`Anywhere above ${nw("AB")}`, `Go high enough, and ${A(2)} is acute.`]], { ms:2600 })
      : askD(`Where can ${nw("C")} go, and keep ${A(b)} obtuse?`, [[`Anywhere past the line at ${nw("AB"[b])}`, Yes(`on that side, ${A(b)} is more than 90°.`)], [`Only on the line at ${nw("AB"[b])}`, `On the line, ${A(b)} is exactly 90°.`], ["Anywhere outside the circle", `Between the two lines, ${A(b)} is less than 90°.`]], { ms:2600 }), w:[LINE(R.ka === "r" ? "Right-angled: exactly 90°" : `A whole region: ${KA[R.ka]}`, { gate:"keep" })] });
    if(set.what && !tie) add("ang", "The longest side", "Each side is opposite an angle.", { ask:askD("Which side is the longest?", [[R.S(b), Yes(`it is opposite ${A(b)}, the largest angle.`)], [R.S(o[1]), `It is opposite ${A(o[1])}, and that isn’t the largest angle.`], [R.S(s), `It is opposite ${A(s)}, the smallest angle.`]]), w:[LINE(`${R.S(b)} is the longest side`, { gate:"ang" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  const PSW = {
    rr:["No: two of the sides would never meet", "Yes: if it is tall enough", "Yes: if the third angle is tiny"], oo:["No: two of the sides would never meet", "Yes: if it is wide enough", "Yes: if the third angle is tiny"], ro:["No: two of the sides would never meet", "Yes: if it is big enough", "Yes: if the third angle is tiny"], one:["No: two of the sides would never meet", "Yes: a right-angled one does", "Yes: an obtuse-angled one does"],
    aaa:["Yes: that is what acute-angled means", "No: one of them has to be 90°", "No: it can only have two"], rd:["Yes: nearly every right-angled triangle has them", "No: the other two are always equal", "No: they are always 45°"], big:["Yes: C can be as close to AB as you like", "No: 120° is the most", "No: the sides wouldn’t meet"]
  };
  function stepsPoss(add, q, R, set){
    const c = R.c, W = PSW[q.c], ang = d => d === 90 ? "a right angle" : d > 90 ? "an obtuse angle" : "an acute angle", par = c.a + c.b === 180;
    add("say", "Can it be done?", "Decide first, and say why.", { ask:askD(`Can a triangle have <b>${c.t}</b>?`, W.map(t => [t, ""]), { hold:true }) });
    add("a", "Make the first one", "Start with one side, AB.", { dur:1500, say:`${nA(0, c.a)}: ${ang(c.a)} at ${nw("A")}.`, w:[LINE(nA(0, c.a))] });
    add("b", "Make the second one", "Now the other end.", { dur:1500, say:`${nA(1, c.b)}: ${ang(c.b)} at ${nw("B")}.`, w:[LINE(nA(1, c.b))] });
    if(!c.ok){
      add("go", "Do they meet?", "", { dur:2600, say:par ? "The two sides stay the same distance apart. They never meet, so there is no corner C." : "The two sides get further and further apart. They never meet, so there is no corner C.", tipNow:() => `It can’t be done.${verdict("say", vw(W), "a")}`, w:[LINE(`${nw(`${c.a}° + ${c.b}° = ${c.a + c.b}°`)}: they never meet`, { ans:true })] });
      add("most", "What would work?", "Lean one side in.", { ask:askD(`What must ${R.A(0)} and ${R.A(1)} add up to, for the sides to meet?`, [["Less than 180°", Yes("then the sides lean towards each other, and they meet.")], ["Exactly 180°", "Then the two sides stay the same distance apart."], ["Anything at all", `${c.a}° and ${c.b}° didn’t work.`]], { ms:2200 }), w:[LINE("Two angles: always less than 180°", { gate:"most" })] });
    } else add("go", "Do they meet?", "", { dur:2200, say:q.c === "big" ? `They meet just above ${nw("AB")}, and ${nA(2, 172)}. Closer still, and it is bigger still.` : `They meet at ${nw("C")}, and ${nA(2, 180 - c.a - c.b)}.`, tipNow:() => `It can be done.${verdict("say", vw(W), "a")}`, w:[LINE(`${nA(2, 180 - c.a - c.b)}: it works`, { ans:true })] });
    add("acu", "How few?", "Think about the ones that can’t be made.", { ask:askD("What is the <b>fewest</b> acute angles a triangle can have?", [["2", Yes("with only 1, the other two would be 90° or more, and the sides would never meet.")], ["1", "Then the other two would be 90° or more. The sides would never meet."], ["3", "A right-angled triangle has only 2."]]), w:[LINE("Every triangle: at least 2 acute angles", { gate:"acu" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  function stepsLine3(add, q, R, set){
    const { L, h } = q, N = R.N, c = N - 2, W = N === 4 ? ["4", "2", "3"] : N === 3 ? ["3", "4", "2"] : ["2", "4", "3"], A = R.A;
    add("n", "How many places?", "Think about each corner.", { ask:askD(`${nw("C")} is on the dashed line, ${CM(h)} above ${nw("AB")}. ${nw(`AB = ${L} cm`)}. How many places make a right-angled triangle?`, W.map(t => [t, ""]), { hold:true }) });
    add("ab", "At A, or at B", "Straight up from each end.", { dur:2200, say:`The right angle at ${nw("A")}: 1 place. At ${nw("B")}: 1 more.`, w:[LINE(`${nA(0, 90)}: 1 place`), LINE(`${nA(1, 90)}: 1 place`)] });
    add("c", "At C", "", { dur:2600, say:c === 2 ? `The right angle at ${nw("C")}: the circle crosses the dashed line twice. 2 more.` : c === 1 ? `The right angle at ${nw("C")}: the circle only just touches the dashed line. 1 more.` : `The right angle at ${nw("C")}: the circle only goes up ${CM(L / 2)}. It doesn’t reach.`, tipNow:() => `${PL(N)} altogether.${verdict("n", vw(W), "a")}`, w:[LINE(`${nA(2, 90)}: ${PL(c)}`), LINE(`${PL(N)} altogether`, { ans:true })] });
    add("order", "From one side to the other", "Watch the largest angle.", { ask:askD(`${nw("C")} goes along the dashed line, from far left to far right. What kinds are there <b>between</b> the right-angled places?`, c === 2 ? [["Obtuse, acute, obtuse, acute, obtuse", Yes("past A, then between, then inside the circle, then between, then past B.")], ["Obtuse, acute, obtuse", `The dashed line goes through the circle too. In there, ${A(2)} is obtuse.`], ["Acute, obtuse, acute", `Far to the left, ${A(0)} is obtuse.`]] : [["Obtuse, acute, obtuse", Yes(`past A, then between the lines${c ? " (it only touches the circle)" : ""}, then past B.`)], ["Acute, obtuse, acute", `Far to the left, ${A(0)} is obtuse.`], ["Obtuse, acute, obtuse, acute, obtuse", "That is when the dashed line cuts through the circle."]], { ms:5200, lin:1 }), w:[LINE(c === 2 ? "Obtuse, acute, obtuse, acute, obtuse" : "Obtuse, acute, obtuse", { gate:"order" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }

  /* ---------------- tab 4: two names ---------------- */
  const KR = ["a", "r", "o"], KCs = ["s", "i", "e"], POSS = ["as", "ai", "ae", "rs", "ri", "os", "oi"];
  function tab33(f, cur, full){ return `<table class="t33"><tr><th></th>${KCs.map(c => `<th>${cap(KS[c])}</th>`).join("")}</tr>${KR.map(r => `<tr><th>${cap(KA[r].replace("-angled", ""))}</th>${KCs.map(c => { const id = r + c, no = !POSS.includes(id); return `<td class="${full && no ? "no" : f.includes(id) ? "got" : ""}${cur === id ? " cur" : ""}">${full && no ? "✗" : f.includes(id) ? "✓" : ""}</td>`; }).join("")}</tr>`).join("")}</table>`; }
  function stepsMap4(add, q, R, set){
    const W = ["7", "All 9", "6"], A = R.A;
    add("try", "Fill the table", "Drag C, and let go. Each kind you make gets a tick.", { dur:900, side:fillCard, sideKey:"fill", hands:true, w:[SENT(() => { const n = needLive("try").F.length; return n ? `We found ${n === 1 ? "1 kind" : `${n} kinds`} of triangle.` : "How many kinds of triangle are there?"; })] });
    add("how", "How many boxes?", "There are 9 boxes in the table.", { ask:askD("How many of the 9 boxes can be made?", W.map(t => [t, ""]), { hold:true }) });
    add("maps", "Put the maps together", "The angles are the background. The line and the circles are the isosceles triangles.", { dur:2600, say:"Each box in the table is a place on this map.", w:[LINE("Every kind is a place on the map")] });
    add("up", "Up the middle", "AC and BC stay equal.", { ask:askD(`${nw("C")} goes up the middle line. What happens to ${A(2)}?`, [["Obtuse, then right, then acute", Yes("so an isosceles triangle can be any of the three.")], ["It stays the same", `The sides get longer, and ${A(2)} gets smaller.`], ["Acute, then right, then obtuse", `Near ${nw("AB")} the triangle is flat, and ${A(2)} is big.`]], { ms:3600 }), w:[LINE("Isosceles: acute, right or obtuse", { gate:"up" })] });
    add("equ", "And equilateral?", "", { ask:askD("Where are the equilateral triangles on the map?", [["Only 2 places, both acute", Yes("one above AB and one below. So two of the boxes stay empty.")], ["All along the middle line", `There ${EQW[2]}. All three are equal in only 2 places.`], ["In all three colours", "There are only 2 places. Look at the colour there."]]), tipNow:() => `7 of the 9 boxes can be made.${verdict("how", vw(W), "a")}`, w:[LINE("Equilateral: only acute-angled", { gate:"equ" }), LINE("7 of the 9 can be made", { gate:"equ", ans:true })] });
    add("why", "Say why", "Say it about the sides and angles.", { ask:askD("Why can’t an equilateral triangle be right-angled?", [["Its three angles are equal, so all are 60°", Yes("three equal sides, so three equal angles.")], ["It could be, if it were bigger", "Bigger sides, but the same angles."], ["Nobody has found one yet", "There are only two places to look, and both are acute."]]), w:[LINE("Equal sides, so equal angles: 60° each", { gate:"why" })] });
    if(set.tem) add("rai", "Is Ava right?", "Look for a place that is on both.", { ask:askD("Ava says: “A right-angled triangle has a longest side, so it can’t be isosceles.” Is she right?", [["No: the other two sides can be equal", Yes(`here ${nA(2, 90)} and ${EQW[2]}.`)], ["Yes: its sides are all different", "Only one side has to be the longest. The other two can match."], ["Yes: isosceles means pointed", "Isosceles means at least two equal sides."]]), w:[LINE("Right-angled and isosceles: yes", { gate:"rai" })] });
    add("full", "The whole table", "Two names for every triangle.", { side:() => tab33(POSS, "", true) + vsay("7 kinds of triangle, and 2 that can’t be made.", "ask"), sideKey:"full" });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  
  function stepsBoth(add, q, R, set){
    const y = typ(R), A = R.A, id = R.ka + R.k, b = R.big, nm = cap(fullK(R.P)), info = R.k === "i" ? `${EQW[y]}: they have the same mark.` : "";
    add("sd", "By its sides", R.k === "s" ? "Compare the lengths." : "Look for the marks on the sides.", { ask:kindSQ({ s:["", "", ""], k:R.k, eq:R.eq, S:R.S }, "What is it, by its <b>sides</b>?"), w:[LINE(R.k === "e" ? "Three equal sides" : R.k === "i" ? EQW[y] : "No equal sides", { gate:"sd" }), LINE(cap(KS[R.k]), { gate:"sd" })] });
    add("an", "By its angles", "Look for the largest angle.", { ask:angKQ(R, "What is it, by its <b>angles</b>?"), w:[LINE(`Largest angle: ${nA(b, R.w[b])}`, { gate:"an" }), LINE(cap(KA[R.ka]), { gate:"an" })] });
    add("box", "Two names", R.k === "e" ? "Every equilateral triangle is acute-angled, so one name is enough." : "Put the two names together.", { dur:900, side:() => tab33([id], id) + vsay(`<b>${nm}</b>`, "good"), sideKey:"box", w:[LINE(nm, { ans:true })] });
    add("map", "Where is C?", q.d ? "Turned so that AB goes across." : "Both maps, one on top of the other.", { dur:2200, say:`${y === "e" ? `${nw("C")} is where the line and both circles cross` : y === "s" ? `${nw("C")} isn’t on the line or a circle, so no sides are equal` : `${nw("C")} is on ${LOCW[y]}, so ${EQW[y]}`}. ${zoneT(R)}` });
    const O = R.k === "i" ? R.ka === "a" ? ["right", "obtuse"] : R.ka === "r" ? ["acute", "obtuse"] : ["acute", "right"] : null;
    add("other", "Keep one name", "Change the other one.", { ask:R.k === "e" ? askD("Keep all three sides equal. Could the triangle be right-angled?", [["No: its angles are always 60°", Yes("three equal sides, so three equal angles.")], ["Yes: if it is bigger", "Bigger sides, but the same angles."], ["Yes: if you turn it", "Turning it doesn’t change its angles."]], { ms:1600 })
      : R.k === "i" ? askD(`Keep ${EQW[y]}. Could the triangle be ${O[0]}-angled, or ${O[1]}-angled?`, [["Yes: it could be either", Yes(`${y === 2 ? "slide C along the line" : "take C round the circle"}, and it goes through all three.`)], [`Only ${O[0]}-angled`, `Keep going, and it is ${O[1]}-angled too.`], [`No: isosceles is always ${KA[R.ka]}`, "Equal sides can meet at an acute, right or obtuse angle."]], { ms:3000 })
      : askD(`Keep it ${KA[R.ka]}. Could the triangle be isosceles?`, [["Yes: in some special places", Yes("where the line or a circle goes through.")], [`No: ${KA[R.ka]} is always scalene`, "Follow the line up the middle, or one of the circles."], ["Only if it is equilateral", "Isosceles needs only two equal sides."]], { ms:2200 }), w:[LINE(R.k === "e" ? "Equilateral: always 60°, 60°, 60°" : R.k === "i" ? "Isosceles: acute, right or obtuse" : `${cap(KA[R.ka])}: scalene or isosceles`, { gate:"other" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  const CAN = {
    ri:{ t:"right-angled <b>and</b> isosceles", W:["Yes: the two equal sides can meet at 90°", "No: its sides are always all different", "No: 90° is too big for isosceles"], f:() => `${EQW[0]} and ${nA(0, 90)}. ${nw("C")} is where the circle crosses the line at ${nw("A")}.`, y:"It can be done.", l:"Right-angled isosceles: yes" },
    oi:{ t:"obtuse-angled <b>and</b> isosceles", W:["Yes: the two equal sides can meet at a wide angle", "No: isosceles triangles are tall and thin", "No: its two equal angles would be obtuse"], f:() => `${EQW[2]}, and ${nw("C")} is inside the small circle, so ${nw("∠C")} is obtuse.`, y:"It can be done.", l:"Obtuse-angled isosceles: yes" },
    ai:{ t:"acute-angled <b>and</b> isosceles", W:["Yes: a tall one is", "No: the angle at the top is always wide", "Only when it is equilateral"], f:() => `${EQW[2]}, and ${nw("C")} is outside the small circle. All three angles are acute.`, y:"It can be done.", l:"Acute-angled isosceles: yes" },
    rs:{ t:"right-angled <b>and</b> scalene", W:["Yes: nearly every right-angled triangle is", "No: two of its sides always match", "Only when it is very big"], f:() => `${nA(0, 90)}, and ${nw("C")} isn’t on the middle line or a big circle. The three sides are all different.`, y:"It can be done.", l:"Right-angled scalene: yes" },
    ae:{ t:"acute-angled <b>and</b> equilateral", W:["Yes: every equilateral triangle is", "Only some equilateral triangles are", "No: it has to be one or the other"], f:() => `The only place above ${nw("AB")} with three equal sides is in the acute part.`, y:"It is always true.", l:"Equilateral: always acute-angled" },
    re:{ t:"right-angled <b>and</b> equilateral", W:["No: its three angles are equal", "Yes: if it is big enough", "Yes: if you turn it round"], f:() => `The only place above ${nw("AB")} with three equal sides isn’t on an edge. No angle there is 90°.`, y:"It can’t be done.", l:"Right-angled equilateral: no" },
    oe:{ t:"obtuse-angled <b>and</b> equilateral", W:["No: its three angles are equal", "Yes: if it is flat enough", "Yes: if it is big enough"], f:() => `The only place above ${nw("AB")} with three equal sides is in the acute part.`, y:"It can’t be done.", l:"Obtuse-angled equilateral: no" }
  };
  function stepsCan(add, q, R, set){
    const D = CAN[q.c], c = q.c, wd = c === "ri" ? "right" : "obtuse";
    add("can", "Is it possible?", "Decide first, and say why.", { ask:askD(`Can a triangle be ${D.t}?`, D.W.map(t => [t, ""]), { hold:true }) });
    add("find", "Look on the map", "", { dur:2600, say:D.f(), tipNow:() => `${D.y}${verdict("can", vw(D.W), "a")}`, w:[LINE(D.l, { ans:true })] });
    add("which", c === "ri" || c === "oi" ? "Which angle is it?" : c === "ai" ? "Go down the line" : c === "rs" ? "The special ones" : "Make it bigger", "Say why.", { ask:c === "ri" || c === "oi" ? askD(`Could the ${wd} angle be one of the two <b>equal</b> angles?`, [[`No: then there would be two ${wd} angles`, Yes("and two of the sides would never meet.")], ["Yes: turn the triangle round", "Turning it doesn’t change which angles are equal."], ["Yes: if the sides are long enough", "Longer sides, but the same angles."]])
      : c === "ai" ? askD(`${nw("C")} slides down the middle line. Does it stay acute-angled?`, [["Only until it reaches the small circle", Yes(`there ${nA(2, 90)}, and below that it is obtuse.`)], ["Yes, all the way down", `Near ${nw("AB")}, ${nw("∠C")} is very wide.`], ["No, it changes straight away", "It stays acute until C reaches the small circle."]], { ms:3000 })
      : c === "rs" ? askD(`Above ${nw("AB")}, how many right-angled places are <b>isosceles</b>?`, [["3", Yes("one with the right angle at A, one at B, and one at C.")], ["1", "Look at the two lines as well as the small circle."], ["None", "Look where an orange edge crosses a purple line or circle."]])
      : askD("An equilateral triangle gets bigger. What happens to its angles?", [["They stay at 60°", Yes("it keeps its shape.")], ["They get bigger too", "Its sides get longer, but the corners stay the same."], ["They get smaller", "Its sides get longer, but the corners stay the same."]], { ms:2200 }), w:[LINE(c === "ri" ? nw("90°, 45°, 45°") : c === "oi" ? "The equal angles are the acute ones" : c === "ai" ? "Lower down, it is obtuse-angled" : c === "rs" ? "3 of those places are isosceles" : nw("60°, 60°, 60°"), { gate:"which" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  function stepsEvery(add, q, R, set){
    const L = q.L, W = ["6", "2", "4"], A = R.A, lg = nw(`${L} cm`);
    add("n", "How many places?", "Above AB, and below it.", { ask:askD(`${nw(`AB = ${L} cm`)}. How many places for ${nw("C")} make a <b>right-angled isosceles</b> triangle?`, W.map(t => [t, ""]), { hold:true }) });
    add("a", "The right angle at A", "The two sides that meet there have to be equal.", { dur:2600, say:`${nA(0, 90)} and ${nw("AC")} = ${lg}. 2 places: above ${nw("AB")}, and below.`, w:[LINE(`${nA(0, 90)}: 2 places`)] });
    add("b", "The right angle at B", "The same thing at the other end.", { dur:2600, say:`${nA(1, 90)} and ${nw("BC")} = ${lg}. 2 more.`, w:[LINE(`${nA(1, 90)}: 2 places`)] });
    add("c", "The right angle at C", "", { dur:2600, say:`${nA(2, 90)} and ${EQW[2]}. 2 more, and that is all.`, tipNow:() => `6 places altogether.${verdict("n", vw(W), "a")}`, w:[LINE(`${nA(2, 90)}: 2 places`), LINE("6 places altogether", { ans:true })] });
    add("long", "Different sizes", "Think about the longest side.", { ask:askD(`In which of the 6 is ${nw("AB")} the <b>longest</b> side?`, [[`The 2 with ${nA(2, 90)}`, Yes("AB is opposite the right angle.")], ["All of them", `With ${nA(0, 90)}, the longest side is ${nw("BC")}.`], ["None of them", `Look at the 2 on the middle line. ${nw("AB")} is opposite the right angle.`]]), w:[LINE("The longest side is opposite the right angle", { gate:"long" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }
  function stepsLegs(add, q, R, set){
    const { L, r } = q, W = ["2", "1", "As many as you like"], A = R.A, sh = r < L, o = sh ? 2 : 1, n = sh ? 1 : 2;
    add("n", "How many triangles?", "A flipped copy doesn’t count as a new one.", { ask:askD(`${nw(`AB = ${L} cm`)} and ${nw(`AC = ${r} cm`)}. The triangle is <b>right-angled</b>. How many different triangles are there?`, W.map(t => [t, ""]), { hold:true }) });
    add("circ", "Where can C be?", "Use the length first.", { dur:2200, say:`${nw("C")} is ${CM(r)} from ${nw("A")}, so it is on this circle.`, w:[LINE(nw(`AC = ${r} cm`) + ": C is on this circle")] });
    add("a", "The right angle at A", "Straight up from A.", { dur:2000, say:`${nA(0, 90)}: the circle crosses the line at ${nw("A")}. That is one.`, w:[LINE(`${nA(0, 90)}: yes`)] });
    add("b", `The right angle at ${"ABC"[o]}`, "", { dur:2400, say:sh ? `${nA(2, 90)}: the circle crosses the small circle on ${nw("AB")}. That is another.` : `${nA(1, 90)}: the circle crosses the line at ${nw("B")}. That is another.`, tipNow:() => `2 different triangles.${verdict("n", vw(W), "a")}`, w:[LINE(`${nA(o, 90)}: yes`), LINE("2 different triangles", { ans:true })] });
    add("long", "And the third corner?", "Think about the longest side.", { ask:sh ? askD(`Could ${A(1)} be 90°?`, [[`No: then ${nw("AC")} would be the longest side`, Yes(`the longest side is opposite the right angle, and ${nw(`${r} cm`)} is less than ${nw(`${L} cm`)}.`)], ["Yes: go further up the line", `Then ${nw("AC")} is longer than ${nw(`${r} cm`)}.`], ["Yes, but only below AB", "Below is the same as above, flipped over."]]) : askD(`Could ${A(2)} be 90°?`, [[`No: then ${nw("AB")} would be the longest side`, Yes(`the longest side is opposite the right angle, and ${nw(`${L} cm`)} is less than ${nw(`${r} cm`)}.`)], ["Yes: on the small circle", `Every place on it is less than ${nw(`${L} cm`)} from ${nw("A")}.`], ["Yes, but only below AB", "Below is the same as above, flipped over."]]), w:[LINE(`${nA(n, 90)}: no`, { gate:"long" })] });
    add("live", "Explore", "Drag C anywhere.", liveS());
  }

  /* =====================================================================
     THE PICTURES. One function for each kind of question: k = the step, G.e = how far it has gone. It says what the picture is (st), and drawS draws it
     ===================================================================== */
  const cirP = (c, r, g) => [c[0] + r * Math.cos(g * DEG), c[1] + r * Math.sin(g * DEG)], headP = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG, short = d => ((d + 180) % 360 + 360) % 360 - 180;
  /* somewhere along a list of places, each with the time it is reached */
  function along(e, L, soft){ if(e <= L[0][1]) return L[0][0]; for(let i = 1; i < L.length; i++) if(e <= L[i][1]){ const z = seg(e, L[i - 1][1], L[i][1]); return lerp2(L[i - 1][0], L[i][0], soft === false ? z : ease(z)); } return L[L.length - 1][0]; }
  /* what an answer did, 0 to 1. On the way into its step, or back out of it, it comes and goes with the step */
  const rvE = (k, id) => rv(k, id) * (k === IDX[id] ? G.e : 1);
  const FAR = 60, mL = L => ({ p:[0, 0], d:[0, 1] }), cA = L => ({ c:[-L / 2, 0], r:L }), cB = L => ({ c:[L / 2, 0], r:L }), rA = L => ({ p:[-L / 2, 0], d:[0, 1] }), rB = L => ({ p:[L / 2, 0], d:[0, 1] }), rC = L => ({ c:[0, 0], r:L / 2 });
  /* the marks that are true of this triangle: ticks on equal sides, lengths, angle sizes with the largest in its colour */
  const tickP = P => { const v = flatP(P) ? [] : eqAt(P); return v.length === 3 ? [1, 1, 1] : v.length ? [0, 1, 2].map(i => i === v[0] ? 0 : 1) : null; };
  const lenP = P => sidesOf(P).map(cmT);
  const degP = P => { if(flatP(P)) return {}; const w = angW(P), b = bigA(P), k = kindA(P); return { al:w.map(x => `${x}°`), box:k === "r" ? [b] : null, ac:[0, 1, 2].map(i => i === b ? KC[k] : null) }; };
  /* the isosceles line and circles (o), and the right-angle lines and circle */
  const isoPl = (L, o, z) => o > 0 ? [["pm", mL(L), FAR, { o, quiet:z }], ["pA", cA(L), 180, { o, quiet:z }], ["pB", cB(L), 180, { o, h0:180, quiet:z }]] : [];
  const raPl = (L, o, z) => o > 0 ? [["qA", rA(L), FAR, { o, c:TRC.raL, quiet:z }], ["qB", rB(L), FAR, { o, c:TRC.raL, quiet:z }], ["qC", rC(L), 180, { o, h0:180, c:TRC.raL, quiet:z }]] : [];
  const zAll = o => ({ A:o, B:o, C:o, m:o });

  function drawS(sp, k, b, st){
    const V = G.V = viewIn(b, st.win), u = G.u, T = p => V.pt(turnP(p, st.th || 0)), L = st.L;
    if(st.zn) zoneS(sp, "z", V, L, st.zn, st.zw);
    if(st.abl > 0) placeS(sp, "ab", V, { p:[0, 0], d:[1, 0] }, FAR, { c:COL.faint, sw:1.8, dash:`${f1(u * .4)} ${f1(u * .4)}`, o:st.abl });
    (st.pl || []).forEach(([key, l, t, o]) => placeS(sp, key, V, l, t, o));
    if(st.hl){ const p = V.pt([0, st.hl.h]), xs = [b.x, b.x + b.w]; if(st.hl.seg) st.hl.seg.forEach(([x0, x1, c], i) => { const q = V.pt([x0, st.hl.h]), r = V.pt([x1, st.hl.h]); if(r[0] - q[0] > 1) sp.push(lnS("hs" + i, [Math.max(xs[0], q[0]), q[1]], [Math.min(xs[1], r[0]), r[1]], c, { sw:Math.max(5, u * .42), z:1 })); }); sp.push(lnS("hl", [xs[0], p[1]], [xs[1], p[1]], COL.tealD, { sw:Math.max(2.4, u * .17), o:st.hl.seg ? .25 : 1, dash:`${f1(u * .7)} ${f1(u * .45)}`, z:1 })); if(st.hl.lab) sp.push(txS("hlT", b.x + b.w - u * .4, p[1] - u * .5, st.hl.lab, { a:"end", c:COL.tealD, fs:u * 1.05, pri:3, alts:[{ x:b.x + b.w - u * .4, y:p[1] + u * 1.3 }, { x:b.x + u * .4 + txW(st.hl.lab, u * 1.05), y:p[1] - u * .5 }, { x:b.x + u * .4 + txW(st.hl.lab, u * 1.05), y:p[1] + u * 1.3 }] })); }
    if(st.dots && st.dots.length) sp.push(rawS("dots", st.dots.map(([x, y, c, r]) => { const p = V.pt([x, y]); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1((r || .3) * u)}" fill="${c}"/>`; }).join(""), { z:1, o:st.dotO == null ? 1 : st.dotO }));
    if(st.sheet){ const s = st.sheet, C = T(s.C), a = out1(T(s.a), C), c = out1(T(s.b), C), W = s.w * V.s, q = [C, [C[0] + a[0] * W, C[1] + a[1] * W], [C[0] + (a[0] + c[0]) * W, C[1] + (a[1] + c[1]) * W], [C[0] + c[0] * W, C[1] + c[1] * W]], id = `cs${Math.round(b.w)}_${Math.round(b.h)}_${Math.round(b.y)}`; sp.push(rawS("sheet", `<defs><clipPath id="${id}"><rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}"/></clipPath></defs><path clip-path="url(#${id})" d="M${q.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}Z" fill="#fffbeb" stroke="#d4a94f" stroke-width="2" stroke-linejoin="round"/>`, { z:1, o:s.o })); }
    if(st.trail){ const P = st.trail.map(p => T(p)); if(P.length > 1) sp.push(plS("trail", P, TRC.eq, { sw:Math.max(2.6, u * .2), dash:`${f1(u * .45)} ${f1(u * .35)}`, z:1, o:st.trailO == null ? 1 : st.trailO })); }
    if(st.ghost) sp.push(pgS("gh", st.ghost.map(T), { c:COL.soft, sw:2, dash:"7 6", o:st.ghostO == null ? 1 : st.ghostO, z:1 }));
    if(st.rays) st.rays.forEach((r, i) => { const p = T(r.p), g = r.g, e = T(cirP(r.p, r.t, g)), c = clipB(p, e, b); if(!c || r.t < 1e-3) return; sp.push(linS("ry" + i, p, c[1], TRC.edge, { sw:Math.max(2.6, u * .19), h1:!!r.end, z:2, o:r.o })); if(r.lab) angS(sp, "ra" + i, p, r.h0, r.d, { lab:r.lab, o:r.lo }); });
    if(st.base){ const p = T(st.base[0]), q = T(st.base[1]); sp.push(lnS("base", p, q, TRC.edge, { sw:Math.max(2.6, u * .19), z:2 })); ["A", "B"].forEach((n, i) => { const z = [p, q][i]; sp.push(txS("bn" + i, z[0] + (i ? .85 : -.85) * u, z[1] + u * 1.1, n, { fs:u * 1.12, pri:8, alts:[{ x:z[0], y:z[1] + u * 1.4 }] })); }); }
    if(st.segs) st.segs.forEach(([p, q, t, c], i) => { const a = T(p), e = T(q), d = dist(a, e); sp.push(lnS("sg" + i, a, e, c || TRC.eq, { sw:Math.max(4, u * .3), z:2 })); if(t && d > 4){ const m = midP(a, e); sp.push(txS("sgT" + i, m[0], m[1] + (st.segD || 1) * u * 1.35, t, { c:c || TRC.eq, pri:7, alts:[{ x:m[0], y:m[1] - u * .7 }] })); } });
    if(st.P){
      const q = st.P.map(T); triS(sp, "T", q, Object.assign({ n:"ABC" }, st));
      /* the half that folds over: f from 0 to 1, about the line from corner v to the middle of the opposite side */
      if(st.fold && st.fold.f > .001){ const v = st.fold.v, i = (v + 1) % 3, j = (v + 2) % 3, m = midP(q[i], q[j]), w = Math.cos(Math.PI * st.fold.f), x = [m[0] + (q[j][0] - m[0]) * w, m[1] + (q[j][1] - m[1]) * w]; sp.push(pgS("fd", [q[v], m, x], { fill:"#ddd6fe", c:TRC.eq, sw:2.4, o:.94, z:3 })); }
      if(st.axis > 0){ const v = st.axisV == null ? 2 : st.axisV, m = midP(q[(v + 1) % 3], q[(v + 2) % 3]), d = out1(q[v], m), g = u * 1.4; sp.push(lnS("ax", [m[0] - d[0] * g, m[1] - d[1] * g], [q[v][0] + d[0] * g * .3, q[v][1] + d[1] * g * .3], TRC.eq, { sw:2.2, dash:"7 6", o:st.axis, z:2 })); }
      if(st.hd){ G.hd = {}; st.hd.forEach(i => { G.hd[i] = q[i]; sp.push(hdlS("h" + i, q[i], TRC.eq, u * .56)); }); } else if(!st.noDot) sp.push(dotS("cd", q[st.hot == null ? 2 : st.hot], TRC.edge, u * .3));
      if(isS(k, "side") && ST[k].ask.board){ const v = S.R.v, s = [[1, 2], [2, 0], [0, 1]]; G.hits = [["a", v], ["b", S.R.i], ["c", S.R.j]].map(([id, z]) => ({ v:id, pts:s[z].map(x => q[x]) })); }
    }
    if(st.xs) st.xs.forEach((x, i) => { const p = T(x[0]); sp.push(dotS("x" + (x[2] || i), p, x[1] || TRC.eq, u * .42)); });
    if(st.rings) st.rings.forEach((x, i) => { const p = T(x[0]), o = x[2] == null ? 1 : x[2]; if(o > .01) sp.push(rawS("rg" + i, `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * .95)}" fill="none" stroke="${x[1] || COL.ans}" stroke-width="${f1(u * .24)}"/>`, { z:3, o, keep:{ x0:p[0] - u * .5, x1:p[0] + u * .5, y0:p[1] - u * .5, y1:p[1] + u * .5 } })); });
  }

  /* ---------------- tab 1 ---------------- */
  /* the picture has room to pull a corner */
  const markA = (q, R) => q.m === "ra" ? { box:[R.v] } : q.m === "equi" ? { t:[1, 1, 1] } : { t:[0, 1, 2].map(i => i === R.v ? 0 : 1), box:q.m === "rai" ? [R.v] : null };
  const foldF = f => f <= 0 || f >= 1 ? 0 : f < .42 ? ease(f / .42) : f < .58 ? 1 : 1 - ease((f - .58) / .42);
  function pRead(k){
    const q = S.q, R = S.R, v = R.v, st = Object.assign({ P:R.P, n:R.n, hot:v, noDot:1 }, markA(q, R)), sd = rvE(k, "side"), o = rvE(k, "opp"), tn = rvE(k, "turn"), eq = q.m === "equi";
    st.th = eq ? 120 * (isS(k, "opp") ? o : 0) : 90 * tn;
    if(isS(k, "side")){ if(sd > 0){ st.hs = v; st.ha = v; st.ac = [0, 1, 2].map(i => i === v ? COL.tealD : null); st.sc = [0, 1, 2].map(i => i === v ? COL.tealD : null); } st.sl = [0, 1, 2].map(i => i === v && sd > .5 ? `~${R.n[v].toLowerCase()}~` : ""); }
    if(o > 0 && isS(k, "opp") || atS(k, "opp") && !isS(k, "opp")){ if(q.m === "ra"){ st.hs = v; st.sc = [0, 1, 2].map(i => i === v ? TRC.ra : null); } else { st.a = eq ? [1, 1, 1] : [0, 1, 2].map(i => i === v ? 0 : 1); } }
    if(isS(k, "opp") && q.m !== "ra" && !eq){ st.fold = { v, f:foldF(o) }; st.axis = pg(k, "opp"); st.axisV = v; }
    st.win = tiltW([[R.P, 0], [R.P, 90], [R.P, 45]].concat(eq ? [[R.P, 60]] : []), .1); return st;
  }
  /* where the corner is pulled to: free (marks not kept), and kept */
  function pulls(q, R){
    const P = R.P, v = R.v, i = R.i, j = R.j, w = q.m === "ra" ? i : v, f = q.m === "ra" ? { t:"ra", v } : { t:"eq", v }, l = locOf(P, w, f), p = P[w], d = l.d, s = (p[0] - P[v][0]) * d[0] + (p[1] - P[v][1]) * d[1] < 0 ? -1 : 1;
    if(q.m === "ra") return { w, l, free:[p[0] + perpP(dirP(P[v], p))[0] * -4.2 + dirP(P[v], p)[0] * 1.6, p[1] + perpP(dirP(P[v], p))[1] * -4.2 + dirP(P[v], p)[1] * 1.6], kept:[p[0] + d[0] * s * 4.5, p[1] + d[1] * s * 4.5] };
    const m = midP(P[i], P[j]), h = dirP(m, p), a = dirP(P[i], P[j]), g = dist(m, p); return { w, l, free:[p[0] + a[0] * 5 - h[0] * g * .22, p[1] + a[1] * 5 - h[1] * g * .22], kept:[p[0] + h[0] * 4, p[1] + h[1] * 4], low:[m[0] + h[0] * g * .5, m[1] + h[1] * g * .5] };
  }
  const putP = (P, i, p) => P.map((z, k) => k === i ? p : z);
  function pLooks(k){
    const q = S.q, R = S.R, Z = pulls(q, R), e = isS(k, "pull") ? ease(seg(G.e, .15, .85)) : 0, bk = isS(k, "mark") ? ease(seg(G.e, 0, .55)) : 0, w = Z.w, p0 = R.P[w], f = rvE(k, "stay"), eq = q.m === "equi", st = { n:R.n, hot:w, noDot:k === 0 };
    let p = p0; if(isS(k, "pull")) p = lerp2(p0, Z.free, e); else if(isS(k, "mark")) p = lerp2(Z.free, p0, bk);
    if(atS(k, "mark") && (!isS(k, "mark") || G.e > .55)) Object.assign(st, markA(q, R));
    if(atS(k, "stay") && !eq){ const L = Z.low ? [[p0, 0], [Z.low, .35], [Z.kept, 1]] : [[p0, 0], [Z.kept, 1]]; p = along(f, L); if(f > 0){ const a = Z.low || p0; st.trail = [a, Z.kept].map(z => z); st.trailO = f; } }
    st.P = putP(R.P, w, p); if(atS(k, "stay") && eq){ const s = 1 + .22 * f; st.P = st.P.map(z => [z[0] * s, z[1] * s]); st.th = 75 * f; }
    if(isS(k, "pull")) st.ghost = R.P, st.ghostO = seg(e, .1, .6);
    st.win = tiltW([[R.P, 0], [putP(R.P, w, Z.free), 0], [eq ? R.P.map(z => [z[0] * 1.24, z[1] * 1.24]) : putP(R.P, w, Z.kept), 0]].concat(eq ? [[R.P.map(z => [z[0] * 1.24, z[1] * 1.24]), 75], [R.P.map(z => [z[0] * 1.24, z[1] * 1.24]), 40]] : []), .1); return st;
  }
  function pSay(k){
    const q = S.q, R = S.R, v = R.v, pc = rvE(k, "pic"), sd = rvE(k, "side"), o = rvE(k, "opp"), l = rvE(k, "less"), st = { P:R.P0.map(p => turnP(p, q.d)), n:R.n, hot:v, noDot:1 }, M = markA(q, R);
    if(pc > .5) Object.assign(st, M); if(l > 0) st.box = null;
    if(isS(k, "side") && sd > 0){ st.hs = v; st.ac = [0, 1, 2].map(i => i === v ? COL.tealD : null); st.sc = [0, 1, 2].map(i => i === v ? COL.tealD : null); }
    if(o > 0){ if(q.m === "ra"){ st.hs = v; st.sc = [0, 1, 2].map(i => i === v ? TRC.ra : null); } else st.a = [0, 1, 2].map(i => i === v ? 0 : 1); } if(isS(k, "opp") && q.m === "iso"){ st.fold = { v, f:foldF(o) }; st.axis = pg(k, "opp"); st.axisV = v; }
    const P = st.P, m = midP(P[R.i], P[R.j]), far = [P[v][0] + (P[v][0] - m[0]) * .9, P[v][1] + (P[v][1] - m[1]) * .9], W = [[P, 0]]; if(l > 0){ st.ghost = P; st.ghostO = l; st.P = putP(P, v, lerp2(P[v], far, l)); } if(q.m === "rai") W.push([putP(P, v, far), 0]);
    st.win = tiltW(W, .15); return st;
  }
  function pMust(k){
    const q = S.q, R = S.R, v = R.v, i = R.i, j = R.j, e = !atS(k, "pull") ? 0 : isS(k, "pull") ? G.e : 1, w = q.c === 0 || q.c === 3 ? v : i, P = R.P, wy = rvE(k, "why"), st = { n:R.n, hot:w, noDot:k === 0 };
    const m = midP(P[i], P[j]), h = dirP(m, P[v]), a = dirP(P[v], P[i]), far = w === v ? [P[v][0] + h[0] * 4.6, P[v][1] + h[1] * 4.6] : [P[i][0] + a[0] * 5, P[i][1] + a[1] * 5], low = w === v ? [m[0] + h[0] * dist(m, P[v]) * .55, m[1] + h[1] * dist(m, P[v]) * .55] : [P[v][0] + a[0] * dist(P[v], P[i]) * .55, P[v][1] + a[1] * dist(P[v], P[i]) * .55];
    st.P = putP(P, w, along(e, [[P[w], .05], [low, .4], [far, .95]])); if(e > 0){ st.ghost = P; st.ghostO = Math.min(1, e * 3); st.trail = [low, far]; st.trailO = seg(e, .1, .5); }
    if(q.c === 0) st.t = [0, 1, 2].map(z => z === v ? 0 : 1); if(q.c === 1) st.box = [v]; if(q.c === 2){ st.al = [0, 1, 2].map(z => z === v ? "110°" : ""); st.ac = [0, 1, 2].map(z => z === v ? TRC.ob : null); } if(q.c === 3) st.a = [0, 1, 2].map(z => z === v ? 0 : 1);
    if(isS(k, "why") && (q.c === 0 || q.c === 3)){ st.fold = { v, f:foldF(wy) }; st.axis = pg(k, "why"); st.axisV = v; st.ghost = null; } if(wy > 0){ if(q.c === 0) st.a = [0, 1, 2].map(z => z === v ? 0 : 1); if(q.c === 3) st.t = [0, 1, 2].map(z => z === v ? 0 : 1); if(q.c === 1){ st.hs = v; st.sc = [0, 1, 2].map(z => z === v ? TRC.ra : null); } }
    st.win = tiltW([[P, 0], [putP(P, w, far), 0]], .13); return st;
  }

  /* ---------------- tab 2 ---------------- */
  const winMix = (k, id, a, b) => { const e = !atS(k, id) ? 0 : isS(k, id) ? ease(seg(G.e, 0, .75)) : 1; return mixW(a, b, e); }, at01 = (k, id, a, b) => !atS(k, id) ? 0 : isS(k, id) ? seg(G.e, a || 0, b == null ? 1 : b) : 1;
  const mapFit = (L, C, m) => { const w = mapW(L); return C ? { x0:Math.min(w.x0, C[0] - .25 * L), x1:Math.max(w.x1, C[0] + .25 * L), y0:w.y0, y1:Math.max(w.y1, C[1] + .22 * L) } : w; };
  function pMap2(k){
    const q = S.q, L = q.L, Lt = stateOf("try"), st = { L, win:mapW(L), pl:[] }, A = [-L / 2, 0], B = [L / 2, 0]; let C = Lt.C, tm = 0, ta = 0, tb = 0, o = 1;
    if(k === 0){ st.P = TR(L, [L * .2, L * .55]); st.win = tiltW([[st.P, 0]], .16); return st; }
    if(atS(k, "ln")){ const e = isS(k, "ln") ? G.e : 1, y = lerp(.14, .92, seg(e, .16, .9)) * L; C = e < .16 ? lerp2(Lt.C, [0, .14 * L], ease(e / .16)) : [0, y]; tm = e < .16 ? 0 : e < .9 ? y : lerp(y, FAR, seg(e, .9, 1) ** 4); }
    if(atS(k, "cA")){ const e = isS(k, "cA") ? G.e : 1, g = lerp(12, 165, seg(e, .16, .84)); C = e < .16 ? lerp2([0, .92 * L], cirP(A, L, 12), ease(e / .16)) : e < .86 ? cirP(A, L, g) : cirP(A, L, lerp(165, 125, ease(seg(e, .88, 1)))); ta = e < .16 ? 0 : e < .84 ? g : lerp(165, 180, seg(e, .84, .9)); }
    if(atS(k, "cB")){ const e = isS(k, "cB") ? G.e : 1, g = lerp(12, 165, seg(e, .16, .84)); C = e < .16 ? lerp2(cirP(A, L, 125), cirP(B, L, 168), ease(e / .16)) : e < .86 ? cirP(B, L, 180 - g) : cirP(B, L, lerp(15, 55, ease(seg(e, .88, 1)))); tb = e < .16 ? 0 : e < .84 ? g : lerp(165, 180, seg(e, .84, .9)); }
    const al = rvE(k, "all3"); if(al > 0){ C = lerp2(C, [0, R3 * L], al); st.rings = [[[0, R3 * L], COL.ans, seg(al, .6, 1)], [[0, -R3 * L], COL.ans, seg(al, .6, 1)]]; }
    if(atS(k, "rest")) { C = lerp2([0, R3 * L], [.24 * L, .5 * L], isS(k, "rest") ? ease(G.e) : 1); st.rings = null; }
    if(atS(k, "lean")){ const e = isS(k, "lean") ? G.e : 1, D = cirP(A, L, 118), Q = TR(L, D), g = short(-headP(D, B) + 180), t = rvE(k, "lean"); C = lerp2([.24 * L, .5 * L], D, ease(e)); o = isS(k, "live") ? 1 : 1 - seg(e, 0, .5); st.th = g * t; const w = tiltW([[Q, 0], [Q, g], [Q, g / 2]], .13); st.win = mixW(mapW(L), w, ease(e)); }
    st.P = TR(L, C); st.t = tickP(st.P); st.sl = lenP(st.P); st.abl = .9 * o; const ok = o > 0; if(ok){ if(tm) st.pl.push(["pm", mL(L), tm, { o }]); if(ta) st.pl.push(["pA", cA(L), ta, { o }]); if(tb) st.pl.push(["pB", cB(L), tb, { h0:180, o }]); }
    st.dots = Lt.M.map(p => [p[0], p[1], TRC.eq, .32]); st.dotO = o; const fd = rvE(k, "fold"); if(isS(k, "fold")){ st.fold = { v:2, f:foldF(fd) }; if(fd > 0) st.a = [1, 1, 0]; } return st;
  }
  /* for a question that starts turned round and then goes onto the map */
  function toMap(k, st, id){ const R = S.R, e = !atS(k, id) ? 0 : isS(k, id) ? G.e : 1, d = short(R.d), w0 = tiltW([[R.P, d], [R.P, d / 2], [R.P, 0]], .13); st.th = d * (1 - ease(seg(e, 0, .55))); st.win = mixW(w0, mapFit(R.L, R.C), ease(seg(e, .1, .75))); return seg(e, .6, 1); }
  const slideC = (R, f) => { const L = R.L, y = typ(R), C = R.C; if(y === "e") return [0, C[1] * (1 - 2 * f)]; if(y === 2){ const a = C[1] / L, b = a > .62 ? .34 : .96; return [0, lerp(a, b, f) * L]; } const c = [y ? L / 2 : -L / 2, 0], g = headP(c, C), h = y ? 180 - g : g, t = h > 80 ? 38 : 128; const z = lerp(h, t, f); return cirP(c, L, y ? 180 - z : z); };
  /* a place close by that isn’t on any of the special lines */
  function nearS(R){ const L = R.L, C = R.C, D = [[.12, -.08], [-.12, -.08], [.12, .1], [-.12, .1], [.05, -.14], [-.05, .14]].map(d => [C[0] + d[0] * L, C[1] + d[1] * L]), g = p => { const s = sidesOf(TR(L, p)); return Math.min(Math.abs(s[0] - s[1]), Math.abs(s[1] - s[2]), Math.abs(s[0] - s[2])); }; return D.sort((a, b) => g(b) - g(a))[0]; }
  function pKind2(k){
    const R = S.R, st = { L:R.L, pl:[] }, y = typ(R), o0 = toMap(k, st, "map"), f = rvE(k, "keep"); let C = R.C, o = o0;
    if(f > 0) C = y === "s" ? lerp2(C, nearS(R), f) : slideC(R, f);
    if(atS(k, "lean")){ const e = isS(k, "lean") ? G.e : 1, t = rvE(k, "lean"), Q = R.P, g = y ? short(-headP(R.C, Q[0])) : short(-headP(Q[1], R.C)), w = tiltW([[Q, 0], [Q, g], [Q, g / 2]], .13); C = lerp2(C, R.C, ease(e)); o = 1 - seg(e, 0, .5); st.th = g * t; st.win = mixW(mapFit(R.L, R.C), w, ease(e)); }
    if(atS(k, "ang")){ const e = isS(k, "ang") ? G.e : 1, g = atS(k, "lean") ? (y ? short(-headP(R.C, R.P[0])) : short(-headP(R.P[1], R.C))) : 0; C = lerp2(C, R.C, ease(e)); if(g){ st.th = g * (1 - ease(seg(e, 0, .6))); const w = tiltW([[R.P, 0], [R.P, g], [R.P, g / 2]], .13); st.win = mixW(w, mapFit(R.L, R.C), ease(e)); o = seg(e, .6, 1); } const a = rvE(k, "ang"); if(a > 0){ if(y === "s"){ st.ac = [0, 1, 2].map(i => i === R.big ? COL.tealD : null); st.sc = st.ac; st.hs = R.big; } else st.a = y === "e" ? [1, 1, 1] : [0, 1, 2].map(i => i === y ? 0 : 1); } }
    st.P = TR(R.L, C); st.sl = lenP(st.P); if(atS(k, "eq") && (!isS(k, "eq") || rvE(k, "eq") >= 1)) st.t = tickP(st.P); st.noDot = o0 <= 0; st.pl = isoPl(R.L, o); st.abl = .9 * o; return st;
  }
  function winT(q){ const { L, r } = q, a = -L / 2, h = Math.max(L, r); return { x0:Math.min(a - r, -.6 * L) - .06 * h, x1:Math.max(a + r, 1.5 * L) + .06 * h, y0:-.24 * h, y1:h * 1.06 }; }
  /* where C is when BC = AB, and when BC = AC */
  const thP = q => { const { L, r } = q, x1 = r * r / (2 * L) - L / 2; return [r < 2 * L - 1e-9 ? [x1, Math.sqrt(Math.max(0, r * r - (x1 + L / 2) ** 2))] : null, r > L / 2 + 1e-9 ? [0, Math.sqrt(Math.max(0, r * r - L * L / 4))] : null]; };
  function pThird(k){
    const q = S.q, { L, r } = q, A = [-L / 2, 0], B = [L / 2, 0], [P1, P2] = thP(q), st = { L, win:winT(q), pl:[] }, g0 = 62; let C = cirP(A, r, g0), known = false;
    const g1 = P1 ? headP(A, P1) : 0, g2 = P2 ? headP(A, P2) : 0;
    if(k === 0 || isS(k, "could")){ st.P = TR(L, C); st.sl = ["?", `${r} cm`, `${L} cm`]; st.ds = 0; return st; }
    if(atS(k, "circ")){ const e = isS(k, "circ") ? G.e : 1; C = cirP(A, r, along(e, [[[g0, 0], .1], [[140, 0], .5], [[40, 0], .95]])[0]); st.pl.push(["pr", { c:A, r }, 180 * seg(e, .05, .6), { c:COL.tealD, h0:g0, dash:`${f1(G.u * .6)} ${f1(G.u * .4)}` }]); st.ds = 0; st.sl = ["", `${r} cm`, `${L} cm`]; }
    if(atS(k, "one")){ const e = isS(k, "one") ? G.e : 1; st.pl.push(["pB", cB(L), 180 * seg(e, .05, .55), { h0:180 }]); if(P1){ C = cirP(A, r, lerp(40, g1, ease(seg(e, .3, .9)))); known = e > .9; } else { const h = lerp(70, 0, ease(seg(e, .25, .95))); C = cirP(B, L, h); st.sl = [`${L} cm`, "", `${L} cm`]; st.sc = [TRC.eq, null, TRC.eq]; st.t = [1, 0, 1]; known = true; } if(P1){ st.ds = known ? null : 0; if(known){ st.sl = [`${L} cm`, `${r} cm`, `${L} cm`]; st.t = [1, 0, 1]; } } else { st.ds = 1; } }
    if(atS(k, "two")){
      const e = isS(k, "two") ? G.e : 1; st.t = null; st.sc = null; st.ds = null; st.pl.push(["pm", mL(L), FAR * seg(e, .05, .5) ** 3 + (e > .05 ? .01 : 0), {}]); st.pl = st.pl.map(z => z[0] === "pB" ? [z[0], z[1], z[2], Object.assign({}, z[3], { o:1 - .7 * seg(e, 0, .4) })] : z);
      if(P2){ C = P1 ? cirP(A, r, lerp(g1, g2, ease(seg(e, .3, .9)))) : e < .3 ? cirP(B, L, 0) : lerp2(cirP(B, L, 0), P2, ease(seg(e, .3, .9))); known = e > .9; st.sl = known ? [`${r} cm`, `${r} cm`, `${L} cm`] : ["", "", `${L} cm`]; if(known) st.t = [1, 1, 0]; else st.ds = 0; }
      else { const h = lerp(55, 0, ease(seg(e, .3, .95))); st.P = null; st.base = [A, B]; st.segs = [[A, cirP(A, r, h), `${r} cm`, TRC.eq], [B, cirP(B, r, 180 - h), `${r} cm`, "#9333ea"]]; st.segD = 1; if(e < .28){ st.segs = null; st.P = TR(L, C); st.sl = [`${L} cm`, `${r} cm`, `${L} cm`]; st.base = null; } if(st.base) return st; }
    }
    st.P = TR(L, C); return st;
  }
  const crossI = (L, h) => { const X = [[0, "m"]]; if(h < L - 1e-9){ const z = Math.sqrt(L * L - h * h); X.push([-L / 2 - z, "a"], [-L / 2 + z, "b"], [L / 2 - z, "c"], [L / 2 + z, "d"]); } else if(Math.abs(h - L) < 1e-9) X.push([-L / 2, "a"], [L / 2, "c"]); return X; };
  const crossR = (L, h) => { const X = [[-L / 2, "a"], [L / 2, "b"]]; if(h < L / 2 - 1e-9){ const z = Math.sqrt(L * L / 4 - h * h); X.push([-z, "c"], [z, "d"]); } else if(Math.abs(h - L / 2) < 1e-9) X.push([0, "c"]); return X; };
  function pLine(k){
    const q = S.q, R = S.R, L = q.L, st = { L, win:mapW(L, 1.36), pl:[] }, mv = rvE(k, "move"), h2 = R.N === 5 ? 1.2 * L : R.N === 3 ? 1.16 * L : .5 * L, h = lerp(q.h, h2, mv), e = id => at01(k, id); let C = [.3 * L, h];
    const X = crossI(L, h), m = e("mid"), a = e("ca"), b = e("cb"), at = id => { const z = X.find(x => x[1] === id); return z ? [z[0], h] : null; };
    if(m > 0){ C = lerp2(C, [0, h], ease(seg(m, .3, .9))); st.pl.push(["pm", mL(L), FAR * seg(m, 0, .5) ** 3 + .01, {}]); }
    if(a > 0){ const t = at("b"); st.pl.push(["pA", cA(L), 180 * seg(a, 0, .6), {}]); if(t && !atS(k, "cb")) C = lerp2([0, h], t, ease(seg(a, .5, 1))); else if(t) C = t; }
    if(b > 0){ const t = at("c"), s = at("b"); st.pl.push(["pB", cB(L), 180 * seg(b, 0, .6), { h0:180 }]); if(t && s) C = lerp2(s, t, ease(seg(b, .5, 1))); }
    if(atS(k, "move")) C = lerp2(C, [0, h], isS(k, "move") ? ease(G.e) : 1);
    st.P = TR(L, C); st.t = tickP(st.P); const on = { m:m > .55, a:a > .6, b:a > .6, c:b > .6, d:b > .6 }; st.xs = X.filter(x => on[x[1]]).map(x => [[x[0], h], TRC.eq, x[1]]);
    st.hl = { h, lab:b >= 1 && (!isS(k, "cb")) || isS(k, "cb") && G.e > .8 ? PL(X.length) : `${vs(q.h)} cm up` }; return st;
  }

  /* ---------------- tab 3 ---------------- */
  const paintDots = Lt => Lt.D.map(p => [p[0], p[1], p[2], p[2] === TRC.ra ? .42 : .3]);
  function pMap3(k){
    const q = S.q, L = q.L, Lt = stateOf("paint"), st = { L, win:mapW(L), pl:[], zn:{}, zw:1 }, A = [-L / 2, 0], B = [L / 2, 0], P2 = (x, y) => [x * L, y * L]; let C = Lt.C;
    if(k === 0){ st.P = TR(L, P2(.2, .55)); st.win = tiltW([[st.P, 0]], .16); return st; }
    st.dots = paintDots(Lt); st.dotO = 1;
    if(atS(k, "lA")){ const e = isS(k, "lA") ? G.e : 1, y = lerp(.16, .95, seg(e, .14, .5)); C = e < .14 ? lerp2(Lt.C, P2(-.5, .16), ease(e / .14)) : e < .5 ? P2(-.5, y) : along(e, [[P2(-.5, .95), .5], [P2(-.5, .62), .64], [P2(-1.02, .62), .92]]); st.pl.push(["qA", rA(L), e < .14 ? 0 : e < .5 ? y * L : lerp(y * L, FAR, seg(e, .5, .62) ** 3), { c:TRC.raL }]); st.zn.A = seg(e, .66, .92); st.dotO = 1 - .75 * seg(e, .5, 1); }
    if(atS(k, "lB")){ const e = isS(k, "lB") ? G.e : 1, y = lerp(.16, .95, seg(e, .14, .5)); C = e < .14 ? lerp2(P2(-1.02, .62), P2(.5, .16), ease(e / .14)) : e < .5 ? P2(.5, y) : along(e, [[P2(.5, .95), .5], [P2(.5, .62), .64], [P2(1.02, .62), .92]]); st.pl.push(["qB", rB(L), e < .14 ? 0 : e < .5 ? y * L : lerp(y * L, FAR, seg(e, .5, .62) ** 3), { c:TRC.raL }]); st.zn.B = seg(e, .66, .92); }
    if(atS(k, "cC")){ const e = isS(k, "cC") ? G.e : 1, g = lerp(166, 14, seg(e, .12, .62)), mid = cirP([0, 0], L / 2, 14); C = e < .12 ? lerp2(P2(1.02, .62), cirP([0, 0], L / 2, 166), ease(e / .12)) : e < .62 ? cirP([0, 0], L / 2, g) : along(e, [[mid, .62], [P2(.1, .38), .9]]); st.pl.push(["qC", rC(L), e < .12 ? 0 : e < .62 ? 180 - g : lerp(166, 180, seg(e, .62, .7)), { c:TRC.raL, h0:180 }]); st.zn.C = seg(e, .7, .92); const so = seg(e, .1, .15) * (1 - seg(e, .6, .68)); if(so > 0) st.sheet = { C, a:A, b:B, w:1.12 * L, o:so }; }
    if(atS(k, "acute")){ C = lerp2(P2(.1, .38), P2(.07, .76), isS(k, "acute") ? ease(G.e) : 1); st.zn.m = rvE(k, "acute"); st.dotO = .25 * (1 - st.zn.m); }
    const ed = rvE(k, "edge"), xe = t => P2(-.5 + .62 * Math.tan(t * DEG), .62); if(atS(k, "edge")) C = isS(k, "edge") && G.e < 1 ? lerp2(P2(.07, .76), P2(-.5, .62), ease(G.e)) : xe(ed < .6 ? 2.2 * ease(ed / .6) : 2.2);
    if(isS(k, "two")){ const r = rvE(k, "two"); st.P = null; st.base = [A, B]; st.rays = [{ p:A, g:90, h0:0, d:90, t:lerp(.55, 1.6, r) * L, lab:"90°", end:1 }, { p:B, g:90, h0:90, d:90, t:lerp(.55, 1.6, r) * L, lab:"90°", end:1 }]; return st; }
    if(atS(k, "sam")) C = lerp2(P2(.07, .76), P2(.12, .38), isS(k, "sam") ? ease(G.e) : 1);
    st.P = TR(L, C); Object.assign(st, degP(st.P)); return st;
  }
  function pKind3(k){
    const R = S.R, st = { L:R.L, pl:[] }, o = toMap(k, st, "map"), f = rvE(k, "keep"), L = R.L, b = R.big; let C = R.C;
    if(f > 0){
      if(R.ka === "r"){ if(b === 2){ const g = headP([0, 0], C), r = L / 2 * (1 + .05 * f); C = cirP([0, 0], r, g); } else { const y = C[1]; C = [C[0] + (b ? -1 : 1) * y * Math.tan(2.2 * f * DEG), y]; } }
      else { const w = R.ka === "a" ? [[.02, 1.02], [-.26, .62], [.24, .8]] : b === 2 ? [[-.22, .24], [.26, .28], [.08, .31]] : b === 0 ? [[-.62, 1], [-1.2, .5], [-.8, .3]] : [[.62, 1], [1.2, .5], [.8, .3]]; C = along(f, [[C, 0], [[w[0][0] * L, w[0][1] * L], .36], [[w[1][0] * L, w[1][1] * L], .7], [[w[2][0] * L, w[2][1] * L], 1]]); }
    }
    if(atS(k, "ang") && f > 0) C = lerp2(C, R.C, isS(k, "ang") ? ease(G.e) : 1);
    st.P = TR(L, C); Object.assign(st, degP(st.P)); if(k === 0 || isS(k, "big") && rvE(k, "big") < 1) st.ac = null; const a = rvE(k, "ang"); if(a > 0){ st.hs = b; st.sc = [0, 1, 2].map(i => i === b ? KC[R.ka] : null); }
    if(o > 0){ st.pl = raPl(L, o); st.zn = zAll(o); st.zw = 1; } st.noDot = o <= 0; return st;
  }
  const meetAB = (L, a, b) => { const h = L / (1 / Math.tan(a * DEG) + 1 / Math.tan(b * DEG)); return [-L / 2 + h / Math.tan(a * DEG), h]; };
  function pPoss(k){
    const c = S.R.c, L = 6, A = [-L / 2, 0], B = [L / 2, 0], st = { L, win:{ x0:-1.2 * L, x1:1.2 * L, y0:-.24 * L, y1:1.5 * L } }, a = k === 0 ? 0 : at01(k, "a"), b = at01(k, "b"), g = at01(k, "go"), m = rvE(k, "most"), be = m > 0 ? lerp(c.b, 40, seg(m, 0, .7)) : c.b, near = .62 * L;
    if(c.ok && g > 0){ const C = meetAB(L, c.a, c.b), ta = dist(A, C), tb = dist(B, C); if(g >= 1){ st.P = TR(L, C); Object.assign(st, degP(st.P)); st.hot = 2; return st; } const s = Math.min(1, g / .7), z0 = Math.min(near, .45 * ta), z1 = Math.min(near, .45 * tb); st.base = [A, B]; st.rays = [{ p:A, g:c.a, h0:0, d:c.a, t:lerp(z0, ta, ease(s)), lab:`${c.a}°` }, { p:B, g:180 - c.b, h0:180 - c.b, d:c.b, t:lerp(z1, tb, ease(s)), lab:`${c.b}°` }]; return st; }
    if(m > 0){ const met_ = c.a + be < 179.5 ? meetAB(L, c.a, be) : null; if(met_ && met_[1] < 1.45 * L && m > .5 && be <= 40.01){ st.P = TR(L, met_); Object.assign(st, degP(st.P)); return st; } const far = met_ && met_[1] > 0 ? [dist(A, met_), dist(B, met_)] : [99, 99]; st.base = [A, B]; st.rays = [{ p:A, g:c.a, h0:0, d:c.a, t:Math.min(far[0], 1.42 * L), lab:`${c.a}°`, end:far[0] > 1.42 * L }, { p:B, g:180 - be, h0:180 - be, d:be, t:Math.min(far[1], 1.42 * L), lab:`${Math.round(be)}°`, end:far[1] > 1.42 * L }]; return st; }
    const tk = t => c.ok ? Math.min(near, .45 * t) : near, Cm = c.ok ? meetAB(L, c.a, c.b) : null, na = tk(Cm ? dist(A, Cm) : 0), nb = tk(Cm ? dist(B, Cm) : 0), tz = z => lerp(near, 1.42 * L, ease(z));
    st.base = [A, B]; st.rays = []; if(a > 0) st.rays.push({ p:A, g:c.a, h0:0, d:c.a, t:g > 0 ? tz(g) : na * ease(a), lab:a >= .6 ? `${c.a}°` : "", end:1 }); if(b > 0) st.rays.push({ p:B, g:180 - c.b, h0:180 - c.b, d:c.b, t:g > 0 ? tz(g) : nb * ease(b), lab:b >= .6 ? `${c.b}°` : "", end:1 }); return st;
  }
  function pLine3(k){
    const q = S.q, R = S.R, L = q.L, h = q.h, st = { L, win:mapW(L, 1.36), pl:[], zn:{} }, X = crossR(L, h), ab = at01(k, "ab"), c = at01(k, "c"), o = rvE(k, "order"), at = id => { const z = X.find(x => x[1] === id); return z ? [z[0], h] : null; }; let C = [.2 * L, h];
    if(ab > 0){ st.pl.push(["qA", rA(L), FAR * seg(ab, 0, .4) ** 3 + .01, { c:TRC.raL }], ["qB", rB(L), FAR * seg(ab, 0, .4) ** 3 + .01, { c:TRC.raL }]); C = along(ab, [[C, .1], [at("a"), .5], [at("a"), .6], [at("b"), 1]]); }
    if(c > 0){ st.pl.push(["qC", rC(L), 180 * seg(c, 0, .5), { c:TRC.raL, h0:180 }]); C = at("c") ? lerp2(at("b"), at("c"), ease(seg(c, .5, 1))) : lerp2(at("b"), [0, h], ease(seg(c, .5, 1))); }
    const on = { a:ab > .5, b:ab > .95, c:c > .55, d:c > .55 }; st.xs = X.filter(x => on[x[1]]).map(x => [[x[0], h], TRC.ra, x[1]]);
    st.hl = { h, lab:c >= 1 && !isS(k, "c") || isS(k, "c") && G.e > .8 ? PL(X.length) : `${vs(h)} cm up` };
    if(o > 0){ const x0 = -1.42 * L, x1 = 1.42 * L, x = lerp(x0, x1, o), E = [x0].concat(X.map(z => z[0]).sort((a, b) => a - b), [x1]), sg = []; for(let i = 1; i < E.length; i++) if(x > E[i - 1]){ const m = (E[i - 1] + E[i]) / 2; sg.push([E[i - 1], Math.min(x, E[i]), KC[kindA(TR(L, [m, h]))]]); } st.hl.seg = sg; C = [x, h]; }
    st.P = TR(L, C); if(k){ Object.assign(st, degP(st.P)); if(st.al) st.al = st.al.map((x, i) => i === bigA(st.P) ? x : ""); } return st;
  }

  /* ---------------- tab 4 ---------------- */
  const foundDots = Lt => Lt.F.map(id => { const p = Lt.W[id]; return p ? [p[0], p[1], KC[id[0]], .34] : null; }).filter(Boolean);
  function pMap4(k){
    const q = S.q, L = q.L, Lt = stateOf("try"), st = { L, win:mapW(L) }, o = at01(k, "maps", .1, .8), P2 = (x, y) => [x * L, y * L], u = rvE(k, "up"), eq = rvE(k, "equ"); let C = Lt.C;
    if(k === 0){ st.P = TR(L, P2(.2, .55)); st.win = tiltW([[st.P, 0]], .16); return st; }
    if(atS(k, "up")){ const y = lerp(.3, 1, u); C = u > 0 ? P2(0, y) : lerp2(Lt.C, P2(0, .3), isS(k, "up") ? ease(G.e) : 1); }
    if(atS(k, "equ")) C = lerp2(P2(0, 1), P2(0, R3), eq);
    if(eq > 0 && !atS(k, "rai")) st.rings = [[P2(0, R3), COL.ans, eq], [P2(0, -R3), COL.ans, eq]];
    if(atS(k, "rai")) C = lerp2(P2(0, R3), P2(0, .5), isS(k, "rai") ? ease(G.e) : 1);
    st.P = TR(L, C); Object.assign(st, degP(st.P), { t:tickP(st.P) }); if(o > 0){ st.zn = zAll(o); st.pl = raPl(L, o, 1).concat(isoPl(L, o)); st.zw = 1; } st.dots = foundDots(Lt); return st;
  }
  function pBoth(k){
    const R = S.R, st = { L:R.L }, o = toMap(k, st, "map"), L = R.L, f = rvE(k, "other"), b = R.big, y = typ(R); let C = R.C;
    if(f > 0 && R.k !== "e"){
      if(R.k === "i"){ const c = [y === 1 ? L / 2 : -L / 2, 0], g = headP(c, C), z = y === 1 ? 180 - g : g; if(y === 2) C = along(f, R.ka === "o" ? [[C, 0], [[0, .5 * L], .5], [[0, .98 * L], 1]] : [[C, 0], [[0, .5 * L], .5], [[0, .3 * L], 1]]); else { const t = R.ka === "o" ? 48 : 132, w = lerp(z, t, f); C = cirP(c, L, y === 1 ? 180 - w : w); } }
      else { const T = R.ka === "r" ? b === 2 ? [0, .5] : b === 0 ? [-.5, 1] : [.5, 1] : R.ka === "o" ? b === 2 ? [0, .3] : b === 0 ? [-.5 + Math.cos(120 * DEG), Math.sin(120 * DEG)] : [.5 - Math.cos(120 * DEG), Math.sin(120 * DEG)] : [0, 1]; if(R.ka === "r" && b === 2){ const g = headP([0, 0], C); C = cirP([0, 0], L / 2, lerp(g, 90, f)); } else C = lerp2(C, [T[0] * L, T[1] * L], f); }
    }
    st.P = TR(L, C); Object.assign(st, degP(st.P), { t:tickP(st.P) }); if(k === 0 || (IDX.an > k || isS(k, "an") && rvE(k, "an") < 1)) st.ac = null; if(R.k === "s" && !atS(k, "map")) st.sl = lenP(st.P);
    let h = 1; if(R.k === "e" && atS(k, "other")){ const e = isS(k, "other") ? G.e : 1, c = [0, R3 * L / 3], z = lerp(1, .7, ease(e)) + .6 * f; h = isS(k, "live") ? 1 : 1 - seg(e, 0, .5); st.P = st.P.map(p => { const d = turnP([p[0] - c[0], p[1] - c[1]], 75 * f); return [d[0] * z, d[1] * z]; }); }
    if(o * h > 0){ st.zn = zAll(o * h); st.pl = raPl(L, o * h, 1).concat(isoPl(L, o * h)); st.zw = 1; } st.noDot = o <= 0; return st;
  }
  function pCan(k){
    const q = S.q, R = S.R, L = q.L, c = R.c, m = at01(k, "find", .05, .6), C1 = c.x || q.c === "ae" ? [0, R3 * L] : [c.C[0] * L, c.C[1] * L], st = { L, win:mapW(L) }, w = rvE(k, "which"), gr = c.s === "e"; let C = [.2 * L, .55 * L], o = m;
    if(atS(k, "find")) C = isS(k, "find") ? lerp2(C, C1, ease(seg(G.e, .4, 1))) : C1;
    if(q.c === "ai" && w > 0) C = along(w, [[C1, 0], [[0, .5 * L], .5], [[0, .5 * L], .6], [[0, .3 * L], 1]]);
    if(q.c === "rs" && w > 0){ C = lerp2(C1, [0, .5 * L], w); st.rings = [[[-.5 * L, L], COL.ans, w], [[.5 * L, L], COL.ans, w], [[0, .5 * L], COL.ans, w]]; }
    st.P = TR(L, C); if(gr && atS(k, "which") && !isS(k, "live")){ const e = isS(k, "which") ? G.e : 1, s = lerp(1, .74, ease(e)) + .46 * w; o = 1 - seg(e, 0, .5); st.P = st.P.map(p => [p[0] * s, (p[1] - .3 * L) * s + .18 * L]); if(w > 0 || e >= 1) st.sl = lenP(st.P); } else if(gr && isS(k, "live")) o = G.e;
    if(atS(k, "find")) Object.assign(st, degP(st.P), { t:tickP(st.P) }); else st.win = mixW(tiltW([[st.P, 0]], .4), st.win, .35); if(o > 0){ st.zn = zAll(o); st.pl = raPl(L, o, 1).concat(isoPl(L, o)); st.zw = 1; } if(q.c === "rs" && isS(k, "find")) st.sl = lenP(st.P); return st;
  }
  function pEvery(k){
    const L = S.q.L, st = { L, win:mapW(L), pl:[] }, a = at01(k, "a"), b = at01(k, "b"), c = at01(k, "c"), g = rvE(k, "long"), rg = (x, y, o) => [[[x * L, y * L], COL.ans, o], [[x * L, -y * L], COL.ans, o]], f3 = e => FAR * seg(e, 0, .4) ** 3 + .01; let C = [.2 * L, .55 * L];
    if(k === 0){ st.P = TR(L, C); st.win = tiltW([[st.P, 0]], .16); return st; } st.rings = []; const dim = (e, o) => 1 - (1 - o) * seg(e, 0, .4);
    if(a > 0){ const o = dim(b, .28); st.pl.push(["qA", rA(L), f3(a), { c:TRC.raL, o }], ["pA", cA(L), 180 * seg(a, .1, .55), { o }]); C = lerp2(C, [-.5 * L, L], ease(seg(a, .45, .95))); st.rings.push(...rg(-.5, 1, seg(a, .75, 1))); }
    if(b > 0){ const o = dim(c, .28); st.pl.push(["qB", rB(L), f3(b), { c:TRC.raL, o }], ["pB", cB(L), 180 * seg(b, .1, .55), { h0:180, o }]); C = lerp2(C, [.5 * L, L], ease(seg(b, .45, .95))); st.rings.push(...rg(.5, 1, seg(b, .75, 1))); }
    if(c > 0){ st.pl.push(["qC", rC(L), 180 * seg(c, .1, .55), { c:TRC.raL, h0:180 }], ["pm", mL(L), f3(c), {}]); C = lerp2(C, [0, .5 * L], ease(seg(c, .45, .95))); st.rings.push(...rg(0, .5, seg(c, .75, 1))); }
    st.P = TR(L, C); if(atS(k, "a")) Object.assign(st, degP(st.P), { t:tickP(st.P), sl:lenP(st.P) }); else st.sl = ["", "", `${L} cm`]; if(g > 0){ st.hs = 2; st.sc = [null, null, TRC.ra]; } return st;
  }
  const winL = q => { const { L, r } = q, h = Math.max(r, .6 * L); return { x0:Math.min(-L / 2 - r, -.75 * L) - .1 * h, x1:Math.max(-L / 2 + r, .75 * L) + .16 * h, y0:-.24 * h, y1:h * 1.14 }; };
  function pLegs(k){
    const q = S.q, { L, r } = q, A = [-L / 2, 0], st = { L, win:winL(q), pl:[] }, ci = at01(k, "circ"), a = at01(k, "a"), b = at01(k, "b"), l = rvE(k, "long"), sh = r < L, g2 = sh ? Math.acos(r / L) / DEG : Math.acos(L / r) / DEG, f3 = e => FAR * seg(e, 0, .4) ** 3 + .01; let g = 65;
    if(ci > 0){ g = along(ci, [[[65, 0], .1], [[150, 0], .5], [[65, 0], .95]])[0]; st.pl.push(["pr", { c:A, r }, 180 * seg(ci, .05, .6), { c:COL.tealD, h0:65, dash:`${f1(G.u * .6)} ${f1(G.u * .4)}` }]); }
    st.rings = []; if(a > 0){ st.pl.push(["qA", rA(L), f3(a), { c:TRC.raL }]); g = lerp(65, 90, ease(seg(a, .35, .9))); st.rings.push([[-L / 2, r], COL.ans, seg(a, .8, 1)]); }
    if(b > 0){ st.pl.push(sh ? ["qC", rC(L), 180 * seg(b, .05, .5), { c:TRC.raL, h0:180 }] : ["qB", rB(L), f3(b), { c:TRC.raL }]); g = lerp(90, g2, ease(seg(b, .4, .92))); st.rings.push([cirP(A, r, g2), COL.ans, seg(b, .8, 1)]); }
    if(l > 0) st.pl.push(sh ? ["qB", rB(L), FAR * l ** 3, { c:TRC.raL }] : ["qC", rC(L), 180 * l, { c:TRC.raL, h0:180 }]);
    st.P = TR(L, cirP(A, r, g)); const s = lenP(st.P); st.sl = ["", s[1], s[2]]; if(atS(k, "circ")) Object.assign(st, degP(st.P)); else { st.ds = 0; st.sl[0] = "?"; } return st;
  }

  const PIC = { read:pRead, looks:pLooks, say:pSay, must:pMust, map2:pMap2, kind2:pKind2, third:pThird, line:pLine, map3:pMap3, kind3:pKind3, poss:pPoss, line3:pLine3, map4:pMap4, both:pBoth, can:pCan, every:pEvery, legs:pLegs };
  /* the picture on step k. A step with something to drag reads its own state; Explore has a picture of its own */
  function stOf(k){
    if(isS(k, "live") && !G.card) return liveSt(k);
    const st = PIC[S.q.kind](k); if(!G.card && ST[k] && ST[k].hands){ st.hd = [2]; st.dropA = 1; } return st;
  }
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hd = null; G.hits = []; drawS(sp, k, b, stOf(k)); return sp; }

  /* a small picture for a choice: the same triangle, with these marks */
  function thumbT(P, n, t, box){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = ""; Object.assign(G, { W:150, H:112, u:17, wide:false, card:true, e:1, rc:null });
    try { const sp = [], V = viewIn({ x:21, y:4, w:122, h:104 }, tiltW([[P, 0]], .24)), L = [[], [], [], [], []]; triS(sp, "t", P.map(V.pt), { n, t, box }); declutter(sp).forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg viewBox="0 0 150 112" class="thb" role="img" aria-label="A triangle with marks">${out}</svg>`;
  }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), prb = h => `<div class="prb">${h}</div>`, n = R.n;
    const F = (w, h) => fig(w || 330, h || 190, 14);
    if(K === "read") return { t:`Triangle ${n}`, s:"Read the marks", slot:prb(`What do the marks on ${R.T} tell you?`), fig:F(), note:"Name it, read it, and say what kind it is." };
    if(K === "looks") return { t:`Triangle ${n}`, s:"What do we know?", slot:prb(q.m === "ra" ? `Is ${R.A(R.v)} a right angle?` : q.m === "equi" ? `Are the three sides of ${R.T} equal?` : `Are ${R.E[0]} and ${R.E[1]} equal?`), fig:F(), note:"Do we know, or does it only look that way?" };
    if(K === "say") return { t:"From words to marks", s:"Mark the picture", slot:prb(`In ${R.T}, ${q.m === "ra" ? EQs(R.A(R.v), "90°") : EQs(R.E[0], R.E[1])}${q.m === "rai" ? ` and ${EQs(R.A(R.v), "90°")}` : ""}.`), fig:F(), note:"Where do the marks go? What kind of triangle is it?" };
    if(K === "must") return { t:"Must it be true?", s:"Marks, not looks", slot:prb(`Only one thing is marked on ${R.T}.`), fig:F(), note:"What must be true, and what only looks true?" };
    if(K === "map2") return { t:"Where can C go?", s:"Two equal sides", slot:prb(`${nw("A")} and ${nw("B")} stay where they are. Where can you put ${nw("C")}, so that ${R.T} has two equal sides?`), fig:F(330, 150), note:"There is more than one place." };
    if(K === "kind2") return { t:"What kind of triangle?", s:"By its sides", slot:prb(`${nw(`AB = ${vs(R.s[2], 1)} cm`)}, ${nw(`BC = ${vs(R.s[0], 1)} cm`)} and ${nw(`AC = ${vs(R.s[1], 1)} cm`)}.`), fig:F(), note:"Name it by its sides." };
    if(K === "third") return { t:"The third side", s:"Two equal sides", slot:prb(`${nw(`AB = ${q.L} cm`)} and ${nw(`AC = ${q.r} cm`)}. ${R.T} is isosceles.`), fig:F(330, 150), note:`How long could ${nw("BC")} be?` };
    if(K === "line") return { t:"Every place on a line", s:"Two equal sides", slot:prb(`${nw(`AB = ${q.L} cm`)}. ${nw("C")} has to be on the dashed line, ${CM(q.h)} above ${nw("AB")}.`), fig:F(330, 160), note:`How many places make ${R.T} isosceles?` };
    if(K === "map3") return { t:"Where can C go?", s:"The largest angle", slot:prb(`${nw("A")} and ${nw("B")} stay where they are. Where can you put ${nw("C")}, so that ${R.T} is right-angled? Where is it obtuse-angled?`), fig:F(330, 150), note:"The largest angle decides." };
    if(K === "kind3") return { t:"What kind of triangle?", s:"By its angles", slot:prb(`${nA(0, R.w[0])}, ${nA(1, R.w[1])} and ${nA(2, R.w[2])}.`), fig:F(), note:"Name it by its angles." };
    if(K === "poss") return { t:"Can it be done?", s:"Two angles", slot:prb(`A triangle with ${R.c.t}.`), note:"Is there one? Say why, or why not." };
    if(K === "line3") return { t:"Every place on a line", s:"A right angle", slot:prb(`${nw(`AB = ${q.L} cm`)}. ${nw("C")} has to be on the dashed line, ${CM(q.h)} above ${nw("AB")}.`), fig:F(330, 160), note:`How many places make ${R.T} right-angled?` };
    if(K === "map4") return { t:"Two names", s:"By its sides, and by its angles", slot:prb("Every triangle has two names. That makes 9 boxes in a table."), fig:`<div style="width:min(330px,100%);margin:.4em auto 0">${tab33([], "")}</div>`, note:"Which of the boxes can you make?" };
    if(K === "both") return { t:"Two names", s:"By its sides, and by its angles", slot:prb(`What kind of triangle is ${R.T}?`), fig:F(), note:"Give both of its names." };
    if(K === "can") return { t:"Is it possible?", s:"Two names", slot:prb(`${R.c.a === "r" || R.c.a === "o" || R.c.a === "a" ? cap(aN9(KA[R.c.a])) : ""} ${KS[R.c.s]} triangle.`), note:"Can you make one? Say why, or why not." };
    if(K === "every") return { t:"Find every place", s:"Right-angled and isosceles", slot:prb(`${nw(`AB = ${q.L} cm`)}. ${nw("C")} can go anywhere.`), fig:F(330, 150), note:`How many places make ${R.T} right-angled <b>and</b> isosceles?` };
    return { t:"Two lengths", s:"Right-angled", slot:prb(`${nw(`AB = ${q.L} cm`)} and ${nw(`AC = ${q.r} cm`)}. ${R.T} is right-angled.`), fig:F(330, 150), note:"How many different triangles are there?" };
  }
  const aN9 = w => (/^[aeio]/.test(w) ? "an " : "a ") + w;

  /* =====================================================================
     THINGS TO DRAG: the first step of each map, and Explore
     ===================================================================== */
  /* the picture at the end of step k */
  const endOf = k => { const e = G.e; G.e = 1; const st = PIC[S.q.kind](k); G.e = e; return st; };
  let LVS = {};
  const heldOf = q => { const v = q.v; return q.kind === "say" && q.m === "rai" ? [{ t:"eq", v }] : q.kind === "must" ? [[{ t:"eq", v }], [{ t:"ra", v }], [{ t:"an", v, d:110 }], [{ t:"eq", v }]][q.c] : q.m === "iso" ? [{ t:"eq", v }] : q.m === "ra" ? [{ t:"ra", v }] : q.m === "rai" ? [{ t:"eq", v }, { t:"ra", v }] : EQS.slice(); };
  /* the same window as the map of the question, so nothing jumps */
  const winLive = () => mapFit(S.R.L, S.R.C);
  const inWin = p => { const w = winLive(), Z = S.R.L; return p[0] > w.x0 + .06 * Z && p[0] < w.x1 - .06 * Z && p[1] > w.y0 + .05 * Z && p[1] < w.y1 - .05 * Z; };
  function newState(id){
    const q = S.q, R = S.R, L = R.L;
    if(id === "try") return q.tab === 2 ? { C:[.3 * L, .46 * L], M:[], msg:"" } : { C:[.3 * L, .62 * L], F:[], W:{} };
    if(id === "paint") return { C:[.16 * L, .7 * L], D:[], on:1 };
    if(q.tab === 1){ const st = endOf(ST.length - 2), P = st.P.map(p => turnP(p, st.th || 0)); return { P, on:true, mea:false, win:tiltW([[P, 0]], .4) }; }
    const st = endOf(ST.length - 2); return { C:st.P && !st.th && dist(st.P[0], [-L / 2, 0]) < 1e-6 && !flatP(st.P) && inWin(st.P[2]) ? st.P[2].slice() : startC(q, R), m1:q.tab !== 3, m2:q.tab !== 2, F:[], W:{} };
  }
  /* a place for C that belongs to the question, for when the last picture had no triangle on the map */
  function startC(q, R){ const L = R.L; if(q.kind === "third"){ const z = [thP(q)[1], thP(q)[0]].find(p => p && p[1] < 1.02 * L); if(z) return z; } if(R.C) return R.C.slice(); return q.kind === "can" ? R.c.x || q.c === "ae" ? [0, R3 * L] : [R.c.C[0] * L, R.c.C[1] * L] : [.2 * L, .55 * L]; }
  /* Explore starts from the last picture, so its state is only kept once the board is there */
  function stateOf(id){ if(LVS.q !== S.q) LVS = { q:S.q }; if(id === "live" && !LVS.live && curId() !== "live") return newState(id); if(!LVS[id]) LVS[id] = newState(id); return LVS[id]; }
  function needLive(id){ id = id || idAt(S.step); const L = stateOf(id); if(idAt(S.step) === id) S.live = L; return L; }

  /* on the way into Explore the triangle goes from where it was to where it will be */
  const fromP = (was, P, e) => was.P ? P.map((p, i) => lerp2(turnP(was.P[i], was.th || 0), p, e)) : P;
  function liveSt(k){
    const q = S.q, L = needLive("live"), R = S.R, e = isS(k, "live") ? ease(seg(G.e, 0, .8)) : 1, was = e < 1 ? endOf(k - 1) : null;
    if(q.tab === 1){
      const st = { P:L.P, n:R.n, hd:[0, 1, 2], win:L.win }; if(was){ st.P = fromP(was, L.P, e); st.win = mixW(was.win, L.win, e); }
      if(L.on){ const h = heldOf(q); h.forEach(f => { if(f.t === "ra") st.box = [f.v]; if(f.t === "an"){ st.al = [0, 1, 2].map(i => i === f.v ? `${f.d}°` : ""); st.ac = [0, 1, 2].map(i => i === f.v ? TRC.ob : null); } }); const E = h.filter(f => f.t === "eq"); if(E.length === 3) st.t = [1, 1, 1]; else if(E.length){ const m = [0, 1, 2].map(i => i === E[0].v ? 0 : 1); if(q.kind === "must" && q.c === 3) st.a = m; else st.t = m; } }
      if(L.mea){ st.dropA = 1; st.sl = lenP(L.P); const w = angW(L.P); st.al = w.map(x => `${x}°`); if(!st.box) st.box = null; }
      return st;
    }
    const P = was ? fromP(was, TR(R.L, L.C), e) : TR(R.L, L.C), fl = flatP(P), st = { L:R.L, P, win:winLive(), hd:[2], pl:[], zn:null }, t = q.tab, o1 = L.m1 ? 1 : 0, o2 = L.m2 ? 1 : 0;
    if(was){ st.win = mixW(was.win, winLive(), e); }
    if(t === 2 || t === 4){ st.t = tickP(P); } st.dropA = 1; if(t === 2 || fl) st.sl = fl ? null : lenP(P); if(t === 3 || t === 4) Object.assign(st, degP(P)); if(t === 2 && !fl){ st.al = null; }
    if(L.m2 && t !== 2){ st.zn = zAll(o2); st.zw = 1; st.pl.push(...raPl(R.L, o2, t === 4 && o1)); } if(L.m1 && t !== 3) st.pl.push(...isoPl(R.L, o1)); st.abl = .9;
    if(t === 4) st.dots = foundDots(L); return st;
  }
  const keyOf = C => { const P = TR(S.R.L, C); return flatP(P) ? "" : kindA(P) + kindS(P); };
  const lenT = C => { const s = sidesOf(TR(S.R.L, C)), v = tickP(TR(S.R.L, C)); return tiles([1, 0, 2].map(i => tile(["BC", "AC", "AB"][i], vs(s[i], 1), v && v[i] ? "cEq" : ""))).replace('class="tiles"', 'class="tiles three"'); };
  const angT = C => { const P = TR(S.R.L, C); if(flatP(P)) return ""; const w = angW(P), b = bigA(P), k = kindA(P); return tiles([0, 1, 2].map(i => tile(`∠${"ABC"[i]}`, `${w[i]}°`, i === b ? { a:"cAc", r:"cRa", o:"cOb" }[k] : ""))); };
  const FLAT = "C is on the line through A and B. There is no triangle.";

  function tryCard(){
    const L = needLive("try"), n = L.M.length, P = TR(S.R.L, L.C), f = flatP(P), v = f ? [] : eqAt(P);
    return `<div class="vHead">Make two sides equal</div>${lenT(L.C)}${vsay(L.msg || (f ? FLAT : v.length === 3 ? "All three are equal. Mark it." : v.length ? `${EQW[v[0]]}. Mark it.` : "Not yet. Drag C."), v.length ? "good" : "ask")}<div class="ovBtns">${chip("mark", 1, "Mark this place", v.length ? " go" : "")}${chip("give", 1, "Show me one")}${n ? chip("clr", 1, "Clear") : ""}</div>`;
  }
  const KEY3 = `<div class="key3"><b class="cAc">● acute</b><b class="cRa">● right</b><b class="cOb">● obtuse</b></div>`;
  function brushCard(){
    const L = needLive("paint"), P = TR(S.R.L, L.C), k = kindA(P);
    return `<div class="vHead">Paint the board</div>${angT(L.C)}${vsay(k === "f" ? FLAT : `The largest is ${nw("∠" + "ABC"[bigA(P)])}: <b class="${{ a:"cAc", r:"cRa", o:"cOb" }[k]}">${KA[k]}</b>`, "ask")}${KEY3}<div class="ovBtns">${chip("fillP", 1, "Paint it all")}${L.D.length ? chip("clrP", 1, "Clear") : ""}</div>`;
  }
  function fillCard(){
    const L = needLive("try"), k = keyOf(L.C), n = L.F.length;
    return `<div class="vHead">Fill the table</div>${tab33(L.F, k)}${vsay(k ? `<b>${cap(k[1] === "e" ? "equilateral" : `${KA[k[0]]} ${KS[k[1]]}`)}</b>` : FLAT, "ask")}<div class="ovBtns">${chip("give4", 1, "Show me one", "", n >= 7)}${n ? chip("clr4", 1, "Clear") : ""}</div>`;
  }

  /* ---------------- Explore ---------------- */
  const heldW = q => q.kind === "say" && q.m === "rai" ? "isosceles" : q.kind === "must" ? ["isosceles", "right-angled", "obtuse-angled", "isosceles"][q.c] : { iso:"isosceles", ra:"right-angled", rai:"right-angled isosceles", equi:"equilateral" }[q.m];
  const fixedS = q => q.kind !== "must" && q.kind !== "say" && (q.m === "equi" || q.m === "rai");
  const nm9 = P => fullK(P), isEq = (P, v) => eqAt(P).includes(v);
  const CH = {
    1:[P => ({ h:"Make it <b>isosceles</b> and <b>right-angled</b>.", chk:L => kindS(L.P) === "i" && kindA(L.P) === "r" }), () => ({ h:"Make it <b>obtuse-angled</b> and <b>isosceles</b>.", chk:L => kindS(L.P) === "i" && kindA(L.P) === "o" }), () => ({ h:"Make all three sides equal.", chk:L => kindS(L.P) === "e" }), () => ({ h:"Make it <b>right-angled</b>, with no equal sides.", chk:L => kindS(L.P) === "s" && kindA(L.P) === "r" }), () => ({ h:"Make one angle less than 20°.", chk:L => Math.min(...angsOf(L.P)) < 19.5 })],
    2:[() => ({ h:`Make ${EQW[0]}, with ${nw("C")} below ${nw("AB")}.`, chk:L => isEq(L.T, 0) && L.C[1] < 0 }), () => ({ h:`Make ${EQW[1]}, with ${nw("BC")} leaning over ${nw("A")}: past the end of ${nw("AB")}.`, chk:L => isEq(L.T, 1) && L.C[0] < -L.L / 2 - 1e-6 }), () => ({ h:"Make an equilateral triangle that points down.", chk:L => kindS(L.T) === "e" && L.C[1] < 0 }), () => ({ h:`Make an isosceles triangle with one side less than half of ${nw("AB")}.`, chk:L => eqAt(L.T).length > 0 && Math.min(...sidesOf(L.T)) < L.L / 2 - 1e-6 }), () => ({ h:`Make ${EQW[2]}, with both of them shorter than ${nw("AB")}.`, chk:L => isEq(L.T, 2) && dist(L.C, [L.L / 2, 0]) < L.L - 1e-6 }), () => ({ h:`Make a scalene triangle with ${nw("AC")} more than double ${nw("BC")}.`, chk:L => kindS(L.T) === "s" && sidesOf(L.T)[1] > 2 * sidesOf(L.T)[0] })],
    3:[() => ({ h:`Make ${nA(2, 90)}, with ${nw("C")} closer to ${nw("A")} than to ${nw("B")}.`, chk:L => kindA(L.T) === "r" && bigA(L.T) === 2 && L.C[0] < -1e-6 }), () => ({ h:`Make ${nw("∠B")} obtuse.`, chk:L => kindA(L.T) === "o" && bigA(L.T) === 1 }), () => ({ h:`Make ${nw("∠C")} more than 150°.`, chk:L => angsOf(L.T)[2] > 150 }), () => ({ h:`Make it acute-angled, with ${nw("AC")} shorter than half of ${nw("AB")}.`, chk:L => kindA(L.T) === "a" && dist(L.C, [-L.L / 2, 0]) < L.L / 2 - 1e-6 }), () => ({ h:`Make it right-angled, with ${nw("C")} below ${nw("AB")}.`, chk:L => kindA(L.T) === "r" && L.C[1] < 0 }), () => ({ h:`Make it right-angled, with ${nw("∠C")} less than 50°.`, chk:L => kindA(L.T) === "r" && angsOf(L.T)[2] < 49.5 })],
    4:[() => ({ h:`Make it right-angled <b>and</b> isosceles, with the right angle at ${nw("C")}.`, chk:L => kindA(L.T) === "r" && isEq(L.T, 2) }), () => ({ h:`Make it right-angled <b>and</b> isosceles, with the right angle at ${nw("B")}.`, chk:L => kindA(L.T) === "r" && isEq(L.T, 1) }), () => ({ h:`Make it obtuse-angled <b>and</b> isosceles, with the obtuse angle at ${nw("A")}.`, chk:L => kindA(L.T) === "o" && isEq(L.T, 0) && bigA(L.T) === 0 }), () => ({ h:`Make it obtuse-angled <b>and</b> isosceles, with ${nw("AB")} the longest side.`, chk:L => kindA(L.T) === "o" && isEq(L.T, 2) }), () => ({ h:`Make it acute-angled <b>and</b> isosceles, with ${EQW[0]}.`, chk:L => kindA(L.T) === "a" && isEq(L.T, 0) && kindS(L.T) === "i" }), () => ({ h:"Find a kind that has the same name upside down: make it equilateral, below AB.", chk:L => kindS(L.T) === "e" && L.C[1] < 0 })]
  };
  const asT = L => L.C ? Object.assign({}, L, { T:TR(S.R.L, L.C), L:S.R.L }) : L, okCh = (c, L) => { const Z = asT(L); return !(Z.T && flatP(Z.T)) && c.chk(Z); };
  /* the places that mean something, and a grid: is there one that answers this challenge? */
  function placesC(){ const L = S.R.L, P0 = TR(L, [0, L]), F = EQS.concat(RAS).map(f => locOf(P0, 2, f)), Q = []; F.forEach((l, a) => { for(let i = 0; i < 48; i++) Q.push(l.c ? cirP(l.c, l.r, i * 7.5 + 2) : [l.p[0], (i - 23.5) / 23 * L]); F.forEach((m, b) => { if(b > a) Q.push(...meetL(l, m)); }); }); for(let x = -15; x <= 15; x++) for(let y = -10; y <= 10; y++) Q.push([x * .1 * L + .013 * L, y * .1 * L + .017 * L]); const w = winLive(); return Q.filter(p => p[0] > w.x0 && p[0] < w.x1 && p[1] > w.y0 && p[1] < w.y1 && !flatP(TR(L, p))); }
  function can(t, c, L){
    if(t > 1) return placesC().some(p => okCh(c, { C:p }));
    const q = S.q; if(L.on && fixedS(q)) return false; const h = L.on ? heldOf(q)[0] : null; for(let a = 8; a < 170; a += 1) for(let b = 8; b < 172 - a; b += 1){ if(h){ const w = []; w[(h.v) % 3] = a; w[(h.v + 1) % 3] = b; w[(h.v + 2) % 3] = 180 - a - b; if(h.t === "eq" && a !== 180 - 2 * b || h.t === "ra" && a !== 90 || h.t === "an" && a !== h.d) continue; if(c.chk({ P:triAA(w[0], w[1], w[2], 10) })) return true; } else if(c.chk({ P:triAA(a, b, 180 - a - b, 10) })) return true; } return false;
  }
  function newChal(L, t){ for(let i = 0; i < 60; i++){ const c = pick(CH[t])(); if(!okCh(c, L) && !(L.ch && L.ch.h === c.h) && can(t, c, L)) return c; } return null; }
  function liveCard(){
    const L = needLive("live"), q = S.q, t = q.tab, c = L.ch, done = c && okCh(c, L), chal = chalB(L, c && c.h, done);
    if(t === 1){ const P = L.P, fx = L.on && fixedS(q); return `<div class="ovBtns" style="margin-top:0">${tog("on", L.on, "Marks on").replace('data-act="on"', 'data-act="on" data-v="1"')}${tog("on", !L.on, "Marks off").replace('data-act="on"', 'data-act="on" data-v="0"')}${tog("mea", L.mea, "Measure")}</div>${vsay(`For certain: <b>${L.on ? heldW(q) : "only a triangle"}</b><br>Just now it is: <b>${nm9(P)}</b>`, "ask")}${fx ? vsay("Its shape is fixed. Pull a corner, and it turns and grows.") : chal}`; }
    const P = TR(S.R.L, L.C), f = flatP(P), k = f ? "" : kindA(P), s = f ? "" : kindS(P), v = f ? [] : eqAt(P);
    const T1 = t === 2 ? "Show the places" : "Isosceles lines", T2 = t === 3 ? "Show the regions" : "Right-angle edges", tg = `${t !== 3 ? tog("m1", L.m1, T1) : ""}${t !== 2 ? tog("m2", L.m2, T2) : ""}`;
    if(t === 2) return `${lenT(L.C)}<div class="bigN ${s === "s" ? "" : "cEq"}">${f ? "No triangle" : cap(KS[s])}</div>${vsay(f ? FLAT : s === "e" ? "All three sides are equal. It is isosceles as well." : s === "i" ? `${EQW[v[0]]}: ${nw("C")} is on ${LOCW[v[0]]}.` : "No equal sides.", "ask")}<div class="ovBtns">${tg}</div>${chal}`;
    if(t === 3) return `${angT(L.C)}<div class="bigN ${{ a:"cAc", r:"cRa", o:"cOb" }[k] || ""}">${f ? "No triangle" : cap(KA[k])}</div>${f ? vsay(FLAT, "ask") : ""}<div class="ovBtns">${tg}</div>${chal}`;
    const id = f ? "" : k + s; return `${tab33(L.F, id, L.F.length >= 7)}<div class="bigN">${f ? "No triangle" : cap(s === "e" ? "equilateral" : `${KA[k]} ${KS[s]}`)}</div><div class="ovBtns">${tg}</div>${chal}`;
  }

  /* ---------------- hands on the board ---------------- */
  const reach = () => Math.max(28, G.u * 2);
  const nearH = p => G.hd ? Object.keys(G.hd).map(k => [+k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  function handDown(p){ if(!liveOn()) return false; needLive(); const h = nearH(p); if(!h) return false; const w = G.hd[h[0]]; S.drag = { i:h[0], dx:w[0] - p[0], dy:w[1] - p[1] }; if(S.live) S.live.msg = ""; return true; }
  const FACT = { 2:EQS, 3:RAS, 4:EQS.concat(RAS) };
  /* C goes where the hand is, or onto a place that means something when it is close */
  function putC(L, p){
    const Z = S.R.L, w = winLive(), P0 = TR(Z, [0, Z]), tol = clamp(13 / G.V.s, .035 * Z, .075 * Z); let c = [clamp(p[0], w.x0 + .08 * Z, w.x1 - .08 * Z), clamp(p[1], w.y0 + .07 * Z, w.y1 - .07 * Z)];
const off = q => { [[-Z / 2, 0], [Z / 2, 0]].forEach(a => { const d = dist(a, q); if(d < .13 * Z){ const g = d < 1e-6 ? [0, 1] : dirP(a, q); q = [a[0] + g[0] * .13 * Z, a[1] + g[1] * .13 * Z]; } }); return q; };
    c = off(c); if(Math.abs(c[1]) < .055 * Z) c = off([c[0], 0]); else { const z = snapC(P0, 2, c, { tol, facts:FACT[S.q.tab] }); c = Math.min(dist(z, P0[0]), dist(z, P0[1])) > .1 * Z ? z : c; } L.C = c;
  }
  function paintTo(L, a, b){ const Z = S.R.L, n = Math.max(1, Math.round(dist(a, b) / (.055 * Z))); for(let i = 1; i <= n; i++){ const p = i === n ? b : lerp2(a, b, i / n), k = kindA(TR(Z, p)); if(k !== "f") L.D.push([p[0], p[1], KC[k]]); } if(L.D.length > 900) L.D.splice(0, L.D.length - 900); }
  function pullP(L, i, p){
    const q = S.q, w = L.win, sz = w.x1 - w.x0, P = L.P, c = [clamp(p[0], w.x0 + sz * .04, w.x1 - sz * .04), clamp(p[1], w.y0 + sz * .04, w.y1 - sz * .04)], inW = Q => Q.every(z => z[0] > w.x0 + sz * .02 && z[0] < w.x1 - sz * .02 && z[1] > w.y0 + sz * .02 && z[1] < w.y1 - sz * .02), ok = Q => !flatP(Q) && Math.min(...sidesOf(Q)) > sz * .085 && Math.min(...angsOf(Q)) > 6 && inW(Q);
    if(L.on && fixedS(q)){ const o = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3], r0 = dist(o, P[i]), r1 = dist(o, c), g = headP(o, c) - headP(o, P[i]), Q = P.map(z => { const d = turnP([z[0] - o[0], z[1] - o[1]], g); return [o[0] + d[0] * r1 / r0, o[1] + d[1] * r1 / r0]; }); if(ok(Q)) L.P = Q; return; }
    const tol = 12 / G.V.s, f = L.on ? heldOf(q) : null, z = snapC(P, i, c, { tol, facts:EQS.concat(RAS).filter(x => !f || !f.some(y => y.t === x.t && y.v === x.v)), hold:f }), Q = putP(P, i, z);
    if(f && f[0].t === "an" && Math.abs(angsOf(Q)[f[0].v] - f[0].d) > .01) return; if(ok(Q)) L.P = Q;
  }
  function handMove(p){
    const D = S.drag, L = needLive(); if(!D || !G.V) return; const m = G.V.inv([p[0] + D.dx, p[1] + D.dy]);
    if(L.P){ pullP(L, D.i, m); return; } const was = L.C; putC(L, m); if(L.D) paintTo(L, was, L.C);
  }
  function found(L){ const k = keyOf(L.C); if(k && L.F && !L.F.includes(k)){ L.F.push(k); L.W[k] = L.C.slice(); } }
  function handUp(){ const L = S.live; if(L && L.F && S.q.tab === 4) found(L); }
  function handOver(p){ return liveOn() && nearH(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), Z = S.R.L, t = S.q.tab;
    if(act === "mark"){ const P = TR(Z, L.C), e = flatP(P) ? [] : eqAt(P), s = sidesOf(P); if(flatP(P)) L.msg = FLAT; else if(!e.length) L.msg = `Not yet: ${nw(vs(s[1], 1))}, ${nw(vs(s[0], 1))} and ${nw(vs(s[2], 1))} are all different.`; else if(L.M.some(m => dist(m, L.C) < .06 * Z)) L.msg = "You have that one. Find a place somewhere else."; else { L.M.push(L.C.slice()); L.msg = `${PL(L.M.length)} so far. Is there another?`; } }
    else if(act === "give"){ const f = pick([0, 1, 2]), c = f === 2 ? [0, pick([.35, .6, .95, -.5, -.9]) * Z] : cirP([f ? Z / 2 : -Z / 2, 0], Z, (f ? 180 : 0) + (f ? -1 : 1) * pick([35, 80, 110, 140, -50, -120])); L.msg = "This one works. Mark it, then find your own."; goLive({ C:c }, 800); return; }
    else if(act === "clr"){ L.M = []; L.msg = ""; }
    else if(act === "fillP"){ const w = winLive(), D = []; for(let x = -9; x <= 9; x++) for(let y = -6; y <= 6; y++){ const p = [(x + .5 * (y & 1)) * .165 * Z, y * .165 * Z + .04 * Z], P = TR(Z, p); if(p[0] > w.x0 + .05 * Z && p[0] < w.x1 - .05 * Z && !flatP(P) && Math.abs(Math.max(...angsOf(P)) - 90) > 3) D.push([p[0], p[1], KC[kindA(P)]]); } for(let y = -6; y <= 6; y++) if(y) [-1, 1].forEach(s => D.push([s * Z / 2, y * .165 * Z, TRC.ra])); for(let i = 0; i < 20; i++){ const p = cirP([0, 0], Z / 2, i * 18 + 9); D.push([p[0], p[1], TRC.ra]); } L.D = D; }
    else if(act === "clrP") L.D = [];
    else if(act === "give4"){ const id = pick(POSS.filter(x => !L.F.includes(x))); if(id){ const key = id[1] + id[0], c = (CN[key] || Object.values(CN).find(z => !z.x && z.a === id[0] && z.s === id[1])).C, s = pick([-1, 1]); goLive({ C:[c[0] * Z * s, c[1] * Z * pick([1, 1, -1])] }, 800, () => { found(L); draw(); }); return; } }
    else if(act === "clr4"){ L.F = []; L.W = {}; }
    else if(act === "on"){ const on = v === "1"; if(on && !L.on){ const st = endOf(ST.length - 2); goLive({ P:st.P.map(p => turnP(p, st.th || 0)) }, 600, () => { L.on = true; if(fixedS(S.q)) L.ch = null; draw(); }); return; } L.on = on; }
    else if(act === "mea") L.mea = !L.mea; else if(act === "m1") L.m1 = !L.m1; else if(act === "m2") L.m2 = !L.m2;
    else if(act === "chal") L.ch = newChal(L, t);
    draw();
  }
  function dynText(){ return null; }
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
      get AA(){ return AA; },
      get AEQ(){ return AEQ; },
      get AO(){ return AO; },
      get AR(){ return AR; },
      get BI(){ return BI; },
      get CAN(){ return CAN; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CM(){ return CM; },
      get CN(){ return CN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONQ(){ return CONQ; },
      get DEFQ(){ return DEFQ; },
      get DEG(){ return DEG; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EQS(){ return EQS; },
      get EQW(){ return EQW; },
      get EQa(){ return EQa; },
      get EQc(){ return EQc; },
      get EQs(){ return EQs; },
      get F1(){ return F1; },
      get FACT(){ return FACT; },
      get FAR(){ return FAR; },
      get FC(){ return FC; },
      get FIRST(){ return FIRST; },
      get FK(){ return FK; },
      get FLAT(){ return FLAT; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get HS(){ return HS; },
      get IDX(){ return IDX; },
      get KA(){ return KA; },
      get KC(){ return KC; },
      get KCs(){ return KCs; },
      get KEY3(){ return KEY3; },
      get KIN(){ return KIN; },
      get KR(){ return KR; },
      get KS(){ return KS; },
      get LASTR(){ return LASTR; },
      get LG(){ return LG; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LOCW(){ return LOCW; },
      get LS(){ return LS; },
      get LV(){ return LV; },
      get LVS(){ return LVS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get ORDP(){ return ORDP; },
      get OVS(){ return OVS; },
      get PAR1(){ return PAR1; },
      get PAR2(){ return PAR2; },
      get PARC(){ return PARC; },
      get PCN(){ return PCN; },
      get PEOPLE(){ return PEOPLE; },
      get PIC(){ return PIC; },
      get PL(){ return PL; },
      get PN(){ return PN; },
      get POSS(){ return POSS; },
      get PS(){ return PS; },
      get PSW(){ return PSW; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QD(){ return QD; },
      get QN(){ return QN; },
      get R3(){ return R3; },
      get RAD(){ return RAD; },
      get RAS(){ return RAS; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get RZ(){ return RZ; },
      get S(){ return S; },
      get S4(){ return S4; },
      get SE(){ return SE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SI(){ return SI; },
      get SQ(){ return SQ; },
      get SS(){ return SS; },
      get ST(){ return ST; },
      get ST3(){ return ST3; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TN(){ return TN; },
      get TR(){ return TR; },
      get TRC(){ return TRC; },
      get TURN(){ return TURN; },
      get TW(){ return TW; },
      get UPN(){ return UPN; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get XTRA(){ return XTRA; },
      get Yes(){ return Yes; },
      get aN9(){ return aN9; },
      get aN_(){ return aN_; },
      get absR(){ return absR; },
      get add2(){ return add2; },
      get along(){ return along; },
      get an(){ return an; },
      get anF(){ return anF; },
      get angKQ(){ return angKQ; },
      get angS(){ return angS; },
      get angT(){ return angT; },
      get angV(){ return angV; },
      get angW(){ return angW; },
      get angsOf(){ return angsOf; },
      get angsQ(){ return angsQ; },
      get arcQ(){ return arcQ; },
      get asDec(){ return asDec; },
      get asT(){ return asT; },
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
      get brushCard(){ return brushCard; },
      get buildSteps(){ return buildSteps; },
      get cA(){ return cA; },
      get cB(){ return cB; },
      get calledBack(){ return calledBack; },
      get can(){ return can; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get centred(){ return centred; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirP(){ return cirP; },
      get clamp(){ return clamp; },
      get clipB(){ return clipB; },
      get cmT(){ return cmT; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get crossI(){ return crossI; },
      get crossR(){ return crossR; },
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
      get degP(){ return degP; },
      get derive(){ return derive; },
      get dir(){ return dir; },
      get dirP(){ return dirP; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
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
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get figS(){ return figS; },
      get figW(){ return figW; },
      get fillCard(){ return fillCard; },
      get fixedS(){ return fixedS; },
      get flatP(){ return flatP; },
      get foldF(){ return foldF; },
      get found(){ return found; },
      get foundDots(){ return foundDots; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fromP(){ return fromP; },
      get fullK(){ return fullK; },
      get fxQ(){ return fxQ; },
      get gBtn(){ return gBtn; },
      get gaussQ(){ return gaussQ; },
      get gcd(){ return gcd; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdF(){ return hdF; },
      get hdM(){ return hdM; },
      get hdS(){ return hdS; },
      get hdlS(){ return hdlS; },
      get headP(){ return headP; },
      get heldOf(){ return heldOf; },
      get heldW(){ return heldW; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdV(){ return holdV; },
      get idAt(){ return idAt; },
      get inWin(){ return inWin; },
      get inp(){ return inp; },
      get isEq(){ return isEq; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isoPl(){ return isoPl; },
      get keyOf(){ return keyOf; },
      get kiQ(){ return kiQ; },
      get kindA(){ return kindA; },
      get kindQ1(){ return kindQ1; },
      get kindS(){ return kindS; },
      get kindSQ(){ return kindSQ; },
      get kindW(){ return kindW; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lenP(){ return lenP; },
      get lenT(){ return lenT; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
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
      get low(){ return low; },
      get lsQ(){ return lsQ; },
      get lw(){ return lw; },
      get mL(){ return mL; },
      get makeQ(){ return makeQ; },
      get mapF(){ return mapF; },
      get mapFit(){ return mapFit; },
      get mapW(){ return mapW; },
      get markA(){ return markA; },
      get markQ(){ return markQ; },
      get markS(){ return markS; },
      get md360(){ return md360; },
      get mean4(){ return mean4; },
      get meetAB(){ return meetAB; },
      get meetF(){ return meetF; },
      get meetL(){ return meetL; },
      get met(){ return met; },
      get mid0(){ return mid0; },
      get midP(){ return midP; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixQ(){ return mixQ; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkAngs(){ return mkAngs; },
      get mkBoth(){ return mkBoth; },
      get mkMark(){ return mkMark; },
      get mkSides(){ return mkSides; },
      get money(){ return money; },
      get moreW(){ return moreW; },
      get mxH(){ return mxH; },
      get nA(){ return nA; },
      get nIso(){ return nIso; },
      get nRa(){ return nRa; },
      get namesQ(){ return namesQ; },
      get near0(){ return near0; },
      get nearH(){ return nearH; },
      get nearS(){ return nearS; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newState(){ return newState; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nm9(){ return nm9; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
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
      get oppW(){ return oppW; },
      get optsL(){ return optsL; },
      get out1(){ return out1; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pBoth(){ return pBoth; },
      get pCan(){ return pCan; },
      get pEvery(){ return pEvery; },
      get pKind2(){ return pKind2; },
      get pKind3(){ return pKind3; },
      get pLegs(){ return pLegs; },
      get pLine(){ return pLine; },
      get pLine3(){ return pLine3; },
      get pLooks(){ return pLooks; },
      get pMap2(){ return pMap2; },
      get pMap3(){ return pMap3; },
      get pMap4(){ return pMap4; },
      get pMust(){ return pMust; },
      get pN(){ return pN; },
      get pPoss(){ return pPoss; },
      get pRead(){ return pRead; },
      get pSay(){ return pSay; },
      get pThird(){ return pThird; },
      get paQ(){ return paQ; },
      get paintDots(){ return paintDots; },
      get paintTo(){ return paintTo; },
      get parQ(){ return parQ; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get perpP(){ return perpP; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get placeS(){ return placeS; },
      get placesC(){ return placesC; },
      get plain(){ return plain; },
      get plainT(){ return plainT; },
      get plotAt(){ return plotAt; },
      get pullP(){ return pullP; },
      get pullQ(){ return pullQ; },
      get pulls(){ return pulls; },
      get putC(){ return putC; },
      get putP(){ return putP; },
      get qSig(){ return qSig; },
      get quadS(){ return quadS; },
      get r6(){ return r6; },
      get rA(){ return rA; },
      get rB(){ return rB; },
      get rC(){ return rC; },
      get raPl(){ return raPl; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get reQ(){ return reQ; },
      get reach(){ return reach; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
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
      get short(){ return short; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sidesOf(){ return sidesOf; },
      get sidesQ(){ return sidesQ; },
      get signed(){ return signed; },
      get slideC(){ return slideC; },
      get snapC(){ return snapC; },
      get snapQ(){ return snapQ; },
      get spotA(){ return spotA; },
      get sqQ(){ return sqQ; },
      get stOf(){ return stOf; },
      get startC(){ return startC; },
      get stateOf(){ return stateOf; },
      get stepr(){ return stepr; },
      get stepsBoth(){ return stepsBoth; },
      get stepsCan(){ return stepsCan; },
      get stepsEvery(){ return stepsEvery; },
      get stepsFor(){ return stepsFor; },
      get stepsKind2(){ return stepsKind2; },
      get stepsKind3(){ return stepsKind3; },
      get stepsLegs(){ return stepsLegs; },
      get stepsLine(){ return stepsLine; },
      get stepsLine3(){ return stepsLine3; },
      get stepsLooks(){ return stepsLooks; },
      get stepsMap2(){ return stepsMap2; },
      get stepsMap3(){ return stepsMap3; },
      get stepsMap4(){ return stepsMap4; },
      get stepsMust(){ return stepsMust; },
      get stepsPoss(){ return stepsPoss; },
      get stepsRead(){ return stepsRead; },
      get stepsSay(){ return stepsSay; },
      get stepsThird(){ return stepsThird; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get szF(){ return szF; },
      get tab33(){ return tab33; },
      get tabX(){ return tabX; },
      get thP(){ return thP; },
      get thumbF(){ return thumbF; },
      get thumbQ(){ return thumbQ; },
      get thumbT(){ return thumbT; },
      get tickP(){ return tickP; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tiltW(){ return tiltW; },
      get tipOf(){ return tipOf; },
      get toMap(){ return toMap; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tornS(){ return tornS; },
      get trQ(){ return trQ; },
      get triAA(){ return triAA; },
      get triS(){ return triS; },
      get triSS(){ return triSS; },
      get tryCard(){ return tryCard; },
      get tsp(){ return tsp; },
      get turnA(){ return turnA; },
      get turnP(){ return turnP; },
      get turnQ(){ return turnQ; },
      get turned(){ return turned; },
      get two_(){ return two_; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get typ(){ return typ; },
      get un4(){ return un4; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get upTurn(){ return upTurn; },
      get verdict(){ return verdict; },
      get viewIn(){ return viewIn; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get vw(){ return vw; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wedS(){ return wedS; },
      get wholeS(){ return wholeS; },
      get winL(){ return winL; },
      get winLive(){ return winLive; },
      get winMix(){ return winMix; },
      get winT(){ return winT; },
      get zAll(){ return zAll; },
      get zoneS(){ return zoneS; },
      get zoneT(){ return zoneT; }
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
   TRIANGLES (tr) — read the marks and put them on; name a triangle by its
   sides and by its angles; what must be true, and what only looks true;
   can there be one?; pull a corner to make one. From Where Can C Go?
   NESA dot points 1 and 2.
   ===================================================================== */
const SDW = i => ["BC", "AC", "AB"][i], oth = i => [0, 1, 2].filter(k => k !== i), lowS = c => `<i class="lv">${c.toLowerCase()}</i>`;
/* the tool's own marked triangle: which corner the marks are about, and its letters */
const rdQ = (level, m, o) => { const n = tl3(level), v = rnd(0, 2), z = m === "iso" ? pick(level === "sweet" ? [40, 50, 70, 80] : [30, 40, 100, 110, 70]) : pick([35, 40, 50, 55]); return Object.assign({ tab:1, l:LVE[level], kind:"read", n, v, m, z, d:trnL(level) }, o || {}); };
const rdP = q => ENG.wc.derive(q).P, rdF = q => triFig(rdP(q), { n:q.n, t:q.m === "ra" ? null : q.m === "equi" ? [1, 1, 1] : tikV(q.v), box:q.m === "ra" || q.m === "rai" ? [q.v] : null });
const T2 = n => (a, b) => eqN(sd3(n, a), sd3(n, b)), eqS = (n, v) => { const [i, j] = oth(v); return eqN(sd3(n, j), sd3(n, i)); }, eqA = (n, v) => { const [i, j] = oth(v); return eqN("∠" + n[i], "∠" + n[j]); };

/* ---------- click the side opposite, or the angle opposite ---------- */
function trOpp(level){
  const mq = rdQ(level, pick(["iso", "ra", "ra"])), n = mq.n, v = mq.v, [i, j] = oth(v), F0 = rdF(mq), k = pick(level === "sweet" ? ["side", "side", "low"] : ["low", "low", "ang", "side"]), sides = ["BC", "AC", "AB"], tch = x => `${sd3(n, x)} touches ${nwm(n[v])}. It is opposite ${an1(n[x])}.`;
  if(k === "ang") return TAPQ({ cat:"tr-label", key:"oppA", q:`Click the angle that is <b>opposite</b> side ${sd3(n, v)}.`, ...wcQ(1, mq, { after:true, land:"side" }), why:() => `${an1(n[v])} is the one that ${sd3(n, v)} doesn’t touch.` }, { F:F0, parts:Z3.map(z => "∠" + z), ans:["∠" + Z3[v]], whyK:c => `${sd3(n, v)} starts or ends at ${nwm(n[Z3.indexOf(c.slice(1))])}, so it isn’t opposite it.` });
  return TAPQ({ cat:"tr-label", key:"oppS", q:k === "low" ? `A side can have a small letter. Click side ${lowS(n[v])} of ${tri_(n)}.` : `Click the side that is <b>opposite</b> ${an1(n[v])}.`, ...wcQ(1, mq, { after:true, land:"side" }), why:() => `${sd3(n, v)} doesn’t touch ${nwm(n[v])}. It is opposite ${an1(n[v])}, so it is also called side ${lowS(n[v])}.` }, { F:F0, parts:sides, ans:[sides[v]], whyK:c => tch(sides.indexOf(c)) });
}
/* ---------- a name from the marks ---------- */
const MKW = { iso:["Isosceles", "Two sides have the same mark."], equi:["Equilateral", "All three sides have the same mark."], ra:["Right-angled", "The small square says that one angle is 90°."], rai:["Right-angled isosceles", "Two sides have the same mark, and the small square says 90°."] };
function trMarks(level){
  const m = pick(["iso", "iso", "ra", "equi"]), mq = rdQ(level, m), W = { iso:"Only two sides have the same mark.", equi:"All three sides have the same mark. This name says more.", ra:"No small square is marked.", sc:"Scalene means no equal sides. Look at the marks." }, L = m === "iso" ? [["Isosceles"], ["Equilateral", W.iso], ["Right-angled", W.ra], ["Scalene", W.sc]] : m === "equi" ? [["Equilateral"], ["Isosceles", "That is true, but another name here says more."], ["Right-angled", W.ra], ["Scalene", W.sc]] : [["Right-angled"], ["Isosceles", "No sides have the same mark."], ["Obtuse-angled", "The small square says exactly 90°, not more."], ["Acute-angled", "All three would have to be less than 90°."]];
  return CH({ cat:"tr-marks", key:"marks" + m, q:"Look at the marks. Which name do they give this triangle? Choose the one that says the most.", pic:figP(rdF(mq)), ...wcQ(1, mq, { start:"name", stop:"mark", help:["name", "side", "mark"], only:["name", "mark", "kind"], land:"kind" }), why:() => `${MKW[m][1]} So it is ${MKW[m][0].toLowerCase()}.` }, L, 4);
}
/* ---------- by its angles ---------- */
const kWrd = a => { const k = Math.max(...a); return k === 90 ? "r" : k > 90 ? "o" : "a"; };
function trAng(level){
  const ka = pick(["a", "r", "o"]), a = angK(ka, pick(["s", "s", "i"])), n = tl3(level), d = trnL(level), mq = { a, d }, mx = a.indexOf(Math.max(...a)), W = { a:"Every angle would have to be less than 90°.", r:"No angle is exactly 90°.", o:"No angle is more than 90°." }; void n;
  return CH({ cat:"tr-angles", key:"ang", keep:true, right:["a", "r", "o"].indexOf(ka), q:"What kind of triangle is it, by its angles?", pic:figP(triFig(triA(a, d), { n:"ABC", al:a.map(x => x + "°"), box:ka === "r" ? [mx] : null })), ...wcQ(3, Object.assign({ kind:"kind3" }, mq), { start:"big", stop:"big", land:"kind" }), why:() => `The largest angle decides. ${nwm(`∠${"ABC"[mx]} = ${a[mx]}°`)}, so it is ${KAW[ka]}.` }, [["Acute-angled", W.a], ["Right-angled", W.r], ["Obtuse-angled", W.o]], 3);
}
/* ---------- by its sides ---------- */
const S_I = [[5, 5, 6], [5, 5, 8], [6, 6, 7], [7, 7, 8], [4, 4, 6], [3, 7, 7], [4, 6, 6], [8, 6, 6], [10, 7, 7], [5, 8, 8], [7, 3, 7], [6, 4, 6], [6, 8, 6], [7, 10, 7], [9, 9, 5]], S_S = [[4, 6, 8], [6, 4, 8], [5, 6, 7], [7, 5, 8], [5, 3, 7], [6, 7, 9], [4, 5, 6], [9, 6, 7], [5, 8, 6]];
const kSd = s => { const u = new Set(s).size; return u === 1 ? "e" : u === 2 ? "i" : "s"; }, eqLn = s => { const v = [0, 1, 2].find(i => s[(i + 1) % 3] === s[(i + 2) % 3]); return v; };
function trSides(level){
  const z = Math.random(), s = z < .5 ? pick(S_I) : z < .7 ? (x => [x, x, x])(rnd(4, 9)) : pick(S_S), k = kSd(s), d = trnL(level), v = eqLn(s);
  return CH({ cat:"tr-sides", key:"sides", keep:true, right:["e", "i", "s"].indexOf(k), q:"What kind of triangle is it, by its sides? Choose the name that says the most.", pic:figP(triFig(spin(triSS(...s), d), { n:"ABC", sl:s.map(x => `${x} cm`) })), ...wcQ(2, { kind:"kind2", s, d }, { start:"eq", stop:"eq", land:"kind" }), why:() => k === "e" ? "All three sides are equal, so it is equilateral." : k === "i" ? `${eqN(SDW((v + 1) % 3), SDW((v + 2) % 3))}, so it is isosceles.` : "All three sides are different, so it is scalene." }, [["Equilateral", "That needs three equal sides."], ["Isosceles", k === "e" ? "That is true, but equilateral says more." : "No two sides are equal."], ["Scalene", "Scalene means that all three sides are different."]], 3);
}
/* ---------- which angles are equal? ---------- */
function trEq(level){
  if(half()){ const mq = rdQ(level, "iso"), n = mq.n, v = mq.v, [i, j] = oth(v); return TAPQ({ cat:"tr-marks", key:"eq", q:`${eqS(n, v)}. Click the <b>two equal angles</b>.`, ...wcQ(1, mq, { after:true, set:{ what:true }, land:"opp" }), why:() => `Each equal angle is opposite an equal side: ${eqA(n, v)}. Fold the triangle in half, and they match.` }, { F:rdF(mq), parts:Z3.map(z => "∠" + z), ans:["∠" + Z3[i], "∠" + Z3[j]], whyK:() => `${an1(n[v])} is between the two equal sides.` }); }
  const n = tl3(level), v = rnd(0, 2), z = pick([40, 50, 70, 100]), a = []; a[v] = z; oth(v).forEach(i => { a[i] = (180 - z) / 2; }); const F0 = triFig(triA(a, trnL(level)), { n, a:[0, 1, 2].map(i => i === v ? 0 : 1) }), [i, j] = oth(v);
  return TAPQ({ cat:"tr-marks", key:"eq", q:`${eqA(n, v)}. Click the <b>two equal sides</b>.`, why:() => `Each equal side is opposite an equal angle: ${eqS(n, v)}. Fold the triangle in half, and they match.` }, { F:F0, parts:["BC", "AC", "AB"], ans:[K3[i], K3[j]], whyK:() => `${sd3(n, v)} is between the two equal angles.` });
}
/* ---------- the longest side ---------- */
function trLong(level){
  const mq = rdQ(level, "ra"), n = mq.n, v = mq.v; return TAPQ({ cat:"tr-label", key:"long", q:"Click the <b>longest side</b>. Use the mark, not a ruler.", ...wcQ(1, mq, { after:true, set:{ what:true }, land:"opp" }), why:() => `${sd3(n, v)} is opposite ${an1(n[v])}, the right angle. That is the largest angle, so its side is the longest.` }, { F:rdF(mq), parts:["BC", "AC", "AB"], ans:[K3[v]], whyK:c => { const x = K3.indexOf(c); return `${sd3(n, x)} is opposite ${an1(n[x])}, and that angle is less than 90°.`; } });
}
/* ---------- it looks isosceles. Do we know? ---------- */
function trLooks(level){
  const yes = Math.random() < .35, m = pick(["iso", "ra", "equi"]), mq = yes ? rdQ("sweet", m === "equi" ? "iso" : m, { z:50 }) : { tab:1, l:LVE[level], kind:"looks", n:"ABC", v:2, m, z:50, d:0 }, n = mq.n, v = mq.v, fact = m === "ra" ? eqN("∠" + n[v], "90°") : eqS(n, v), P = rdP(mq);
  if(yes) return FORMQ({ cat:"tr-must", key:"looks", q:`Can you be sure that ${fact}?`, pic:figP(rdF(mq)), why:() => `It is marked, so it is a fact.` }, [rowOrd("Can you be sure?", [["Yes"], ["No", "Look at the marks again."]], 0), rowPick("Because…", [[m === "ra" ? "A small square is marked there" : "The two sides have the same mark"], ["It looks that way", "Looking isn’t enough. The marks are."], ["Every triangle is like that", "Only some are."]])]);
  return FORMQ({ cat:"tr-must", key:"looks", q:`Can you be sure that ${fact}?`, pic:figP(triFig(P, { n })), ...wcQ(1, mq, { after:true, land:"pull" }), why:() => "Nothing is marked, so it could be a little bit out. Pull a corner, and it changes." }, [rowOrd("Can you be sure?", [["Yes", "Nothing on the figure says so."], ["No"]], 1), rowPick("Because…", [["Nothing is marked"], ["It looks that way", "It could be a little bit out, and you wouldn’t see it."], [m === "ra" ? "It isn’t level" : "It isn’t big enough", m === "ra" ? "Turning it doesn’t change its angles." : "Its size makes no difference."]])]);
}

/* ---------- pull C on the dots. Every place that works is right ---------- */
const PLT = {
  iso:{ q:"so that <b>two of its sides are equal</b>", ok:k => k.s !== "s", no:k => "Its three sides are all different.", w:"Try the line up the middle: there, C is as far from A as it is from B.", mq:L => [2, { kind:"map2", L }, "cB"] },
  ra:{ q:"so that it is <b>right-angled</b>", ok:k => k.a === "r", no:k => k.a === "o" ? "Its largest angle is more than 90°." : "Its largest angle is less than 90°.", w:"Try straight up from A, or straight up from B.", mq:L => [3, { kind:"map3", L }, "cC"] },
  ob:{ q:"so that it is <b>obtuse-angled</b>", ok:k => k.a === "o", no:k => k.a === "r" ? "Its largest angle is exactly 90°." : "All three angles are less than 90°.", w:"Try close to AB, or out past A or B.", mq:L => [3, { kind:"map3", L }, "cC"] },
  rai:{ q:"so that it is <b>right-angled and isosceles</b>", ok:k => k.a === "r" && k.s !== "s", no:k => k.a === "r" ? "It is right-angled, but its sides are all different." : k.s !== "s" ? `Two sides are equal, but its largest angle is ${k.a === "o" ? "more" : "less"} than 90°.` : "It is neither yet.", w:"One way: straight up from A, as far as A is from B.", mq:L => [4, { kind:"every", L }, "c"] },
  oi:{ q:"so that it is <b>obtuse-angled and isosceles</b>", ok:k => k.a === "o" && k.s !== "s", no:k => k.a === "o" ? "It is obtuse-angled, but its sides are all different." : k.s !== "s" ? "Two sides are equal, but no angle is more than 90°." : "It is neither yet.", w:"Go up the middle, but stay close to AB.", mq:L => [4, { kind:"can", c:"oi", L }, "find"] },
  ab:{ q:"so that it is isosceles, and <b>AB is one of the equal sides</b>", ok:k => k.eq.includes(0) || k.eq.includes(1), no:k => k.eq.includes(2) ? "There, AC and BC are equal. AB is the odd one out." : "Its three sides are all different.", w:"C has to be as far from A as B is, or as far from B as A is. Try 3 along and 4 up.", mq:L => [2, { kind:"map2", L }, "cB"] },
  rc:{ q:"so that <b>the right angle is at C</b>", ok:k => k.a === "r" && k.v === 2, no:k => k.a === "r" ? "It is right-angled, but not at C." : `The angle at C is ${k.v === 2 && k.a === "o" ? "more" : "less"} than 90°.`, w:"C goes round a circle, with AB across the middle of it.", mq:L => [3, { kind:"map3", L }, "cC"] },
  os:{ q:"so that it is <b>obtuse-angled and scalene</b>", ok:k => k.a === "o" && k.s === "s", no:k => k.a === "o" ? "It is obtuse-angled, but two of its sides are equal." : "No angle is more than 90°.", w:"Try low down, and away from the middle.", mq:L => [4, { kind:"can", c:"oi", L }, "find"] }
};
/* the letters that this grid gives A, B and C */
const reL = (t, n) => t.replace(/\b(AB|AC|BC|A|B|C)\b(?![a-z])/g, s => [...s].map(c => n["ABC".indexOf(c)]).join(""));
function pullT(K){ return level => {
  const k = pick(K), T = PLT[k], five = k === "ab" || k === "rc", n = tl3(level), L = five ? (k === "ab" ? 5 : pick([4, 5, 8])) : pick(level === "sweet" ? [6, 4] : [4, 6, 8]), g = [12, 7], x0 = clamp(Math.floor((12 - L) / 2) + rnd(-2, 2), 1, 11 - L), up = level !== "spicy" || k === "ab" || k === "rc" || half(), A = [x0, 1], B = [x0 + L, 1], put = C => [A, B, C], good = [], bad = []; void up;
  for(let x = 0; x <= g[0]; x++) for(let y = 0; y <= g[1]; y++){ const z = kind3G(put([x, y])); if(z) (T.ok(z) ? good : bad).push([x, y]); }
  const start = pick(bad.filter(([x, y]) => y >= 3 && x > x0 - 2 && x < x0 + L + 2)), sol = good.slice().sort((p, q) => Math.abs(p[0] - x0 - L / 2) + Math.abs(p[1] - 4) * .7 - Math.abs(q[0] - x0 - L / 2) - Math.abs(q[1] - 4) * .7)[0], [tab, m, land] = T.mq(L);
  return PULLQ({ cat:"tr-make", key:"pull" + k, q:`Pull ${nwm(n[2])} ${reL(T.q, n)}.`, ...wcQ(tab, m, { after:true, land }), why:() => reL(T.w, n) }, { P:put(start), mv:[2], g, n, ways:good.length, sol:put(sol), chk:P => { const z = kind3G(P); return !z ? { invalid:`${nwm(n[2])} is on the line through ${nwm(n[0])} and ${nwm(n[1])}. There is no triangle.` } : T.ok(z) || reL(T.no(z), n); } });
}; }
const trPull = level => pullT(lvAt(level, [["iso"], ["ra", "iso"], ["rai", "oi", "ob"], ["ab", "rc", "os"]]))(level);

/* ---------- sort four of them ---------- */
function trSort(level){
  const ang = level !== "sweet", mk = () => ang ? shuffle(["a", "r", "o", pick(["a", "r", "o"])]).map(k => { const a = shuffle(angK(k, pick(["s", "s", "i"]))); return [nwm(a.map(x => x + "°").join(", ")), k]; }) : shuffle(["e", "i", "s", "i"]).map(k => [nwm((k === "e" ? (x => [x, x, x])(rnd(3, 12)) : shuffle(pick(k === "i" ? S_I : S_S))).map(x => x + " cm").join(", ")), k]); let T; do { T = mk(); } while(new Set(T.map(z => z[0])).size < 4);
  return SORTQ({ cat:ang ? "tr-angles" : "tr-sides", key:"sort", keep:true, q:ang ? "Here are the three angles of four triangles. What kind is each one?" : "Here are the three sides of four triangles. Choose the name that says the most.", nudge:ang ? "Look at the largest angle." : "How many of its sides are equal?", why:() => ang ? "The largest angle decides: less than 90°, exactly 90°, or more than 90°." : "Three equal sides: equilateral. Two: isosceles. None: scalene." }, T, ang ? [["a", "Acute"], ["r", "Right"], ["o", "Obtuse"]] : [["e", "Equilateral"], ["i", "Isosceles"], ["s", "Scalene"]]);
}
/* ---------- triangles around us ---------- */
const TRC_ = [
  { q:() => `The two legs of a stepladder are both ${pick(["1.8", "2.1", "2.4"])} m long. The legs and the floor make a triangle.`, k:"i", e:"the two angles at the floor", w:["the angle at the top and one at the floor", "The angle at the top is between the two equal legs."], y:"two of its sides are the same length" },
  { q:() => "A give way sign has three equal sides.", k:"e", e:"all three angles", w:["only the two at the top", "The third side matches as well."], y:"all three sides are the same length" },
  { q:() => `A tent has a triangle at the front. Its two sloping sides are ${pick(["1.4", "1.6"])} m each, and it is 2 m wide.`, k:"i", e:"the two angles at the ground", w:["the angle at the top and one at the ground", "The angle at the top is between the two equal sides."], y:"two of its sides are the same length" },
  { q:() => "A sail has sides of 3 m, 5 m and 6 m.", k:"s", e:"none of them", w:["the two smaller ones", "Equal angles would need equal sides, and there are none."], y:"its three sides are all different" },
  { q:() => `A coat hanger has two sloping sides of ${pick([20, 22, 24])} cm and a bar of 40 cm across the bottom.`, k:"i", e:"the two angles at the ends of the bar", w:["the angle under the hook and one at the bar", "The angle under the hook is between the two equal sides."], y:"two of its sides are the same length" },
  { q:() => "Three straws, each 15 cm long, are joined at their ends.", k:"e", e:"all three angles", w:["only two of them", "All three sides match, so all three angles do."], y:"all three sides are the same length" }
];
function trCtx(level){
  const c = rnd(0, TRC_.length - 1), z = TRC_[c], N0 = [["Equilateral", "That needs three equal sides."], ["Isosceles", z.k === "e" ? "That is true, but another name says more." : "No two sides are equal."], ["Scalene", "Two of its sides are equal."]]; void level;
  return FORMQ({ cat:"tr-ctx", key:"ctx" + z.k, sig:String(c), q:z.q(), why:() => `${cap(z.y)}, so it is ${KSW[z.k]}. ${z.k === "s" ? "With no equal sides, there are no equal angles." : "Equal sides have equal angles opposite them."}` }, [rowOrd("What kind of triangle is it? Choose the name that says the most.", N0, ["e", "i", "s"].indexOf(z.k)), rowPick("Which of its angles are equal?", [[cap(z.e)], [cap(z.w[0]), z.w[1]], z.k === "s" ? ["All three", "That would need three equal sides."] : ["None of them", "Equal sides have equal angles opposite them."]])]);
}

/* ---------- both names ---------- */
function trBoth(level){
  const two = level === "medium", ka = pick(["a", "r", "o"]), ks = pick(ka === "a" ? ["i", "s", "e"] : ["i", "s"]), a = angK(ka, two && ks === "e" ? "i" : ks), k = two && ks === "e" ? "i" : ks, d = trnL(level), hide = two ? rnd(0, 2) : -1, mx = a.indexOf(Math.max(...a)), v = k === "i" ? [0, 1, 2].find(i => a[(i + 1) % 3] === a[(i + 2) % 3]) : -1;
  return FORMQ({ cat:"tr-both", key:"both", q:two ? `Two of its angles are given. Find the third one first. What are <b>both</b> of its names?` : "What are <b>both</b> of its names?", pic:figP(triFig(triA(a, d), { n:"ABC", al:a.map((x, i) => i === hide ? "" : x + "°") })), ...wcQ(4, { kind:"both", a, d }, { after:true, land:"an" }), why:() => `${two ? `${nwm(`180° − ${oth(hide).map(i => a[i] + "°").join(" − ")} = ${a[hide]}°`)}. ` : ""}${k === "e" ? "Three equal angles, so three equal sides." : k === "i" ? `${eqN("∠" + "ABC"[(v + 1) % 3], "∠" + "ABC"[(v + 2) % 3])}, so the sides opposite them are equal.` : "The three angles are all different, so the three sides are too."} The largest angle is ${dgN(a[mx])}. It is ${k === "e" ? "acute-angled and equilateral" : `${KAW[ka]} and ${KSW[k]}`}.` },
    [rowOrd("By its sides", [["Equilateral", "That needs three equal angles, 60° each."], ["Isosceles", k === "e" ? "That is true, but equilateral says more." : "No two of its angles are equal, so no two sides are."], ["Scalene", "Two of its angles are equal, so two sides are too."]], ["e", "i", "s"].indexOf(k)), rowOrd("By its angles", [["Acute-angled", "Look at the largest angle. It isn’t less than 90°."], ["Right-angled", "No angle is exactly 90°."], ["Obtuse-angled", "No angle is more than 90°."]], ["a", "r", "o"].indexOf(ka))]);
}

/* ---------- put the marks on ---------- */
function trMark(level){
  const n = tl3(level), v = rnd(0, 2), [i, j] = oth(v), k = pick(lvAt(level, [["iso"], ["iso", "ra", "ang"], ["rai", "words", "ang"], ["from", "rai2", "from"]])), m = { iso:"iso", ra:"ra", rai:"rai", rai2:"rai", words:"iso", from:"iso", ang:"iso" }[k], a = []; a[v] = m === "ra" || m === "rai" ? 90 : pick([40, 50, 70, 100]); if(m === "ra"){ a[i] = pick([35, 40, 55]); a[j] = 90 - a[i]; } else a[i] = a[j] = (180 - a[v]) / 2;
  const F0 = triFig(triA(a, trnL(level === "sweet" ? "sweet" : "mild")), { n }), S0 = [K3[i], K3[j]], fS = eqS(n, v), fA = eqA(n, v), fR = eqN("∠" + n[v], "90°"), L3 = ["A", "B", "C"], zz = { kind:"say", n, v, m:m === "ra" ? "ra" : m, z:a[v] === 90 ? 40 : a[v], d:0 };
  const Q0 = { iso:[`Put marks on the figure to show that ${fS}.`, { t:[S0] }, ["t"]], ra:[`Put a mark on the figure to show that ${fR}.`, { bx:[L3[v]] }, ["bx"]], ang:[`Put marks on the figure to show that ${fA}.`, { a:[[L3[i], L3[j]]] }, ["a"]], rai:[`Show both facts: ${fS} and ${fR}.`, { t:[S0], bx:[L3[v]] }, ["t", "bx"]],
    words:[`${tri_(n)} is isosceles. Its equal sides meet at ${nwm(n[v])}. Put the marks on.`, { t:[S0] }, ["t", "bx", "a"]], rai2:[`${tri_(n)} is right-angled and isosceles, and ${sd3(n, v)} is its longest side. Put both facts on the figure.`, { t:[S0], bx:[L3[v]] }, ["t", "bx", "a"]], from:[`${fA}. Which two sides <b>must</b> be equal? Mark only those two sides.`, { t:[S0] }, ["t", "bx", "a"]] }[k];
  return MARKQ({ cat:"tr-mark", key:"mk" + k, q:Q0[0], ...wcQ(1, zz, { after:true, land:"pic" }), why:() => ({ iso:`The same mark on two sides says that they are equal.`, ra:`A small square in the corner at ${nwm(n[v])} says 90°.`, ang:"The same arc in two angles says that they are equal.", rai:`The same mark on ${sd3(n, j)} and ${sd3(n, i)}, and a small square at ${nwm(n[v])}.`, words:`${sd3(n, j)} and ${sd3(n, i)} are the two sides that meet at ${nwm(n[v])}.`, rai2:`The longest side is opposite the right angle, so the right angle is at ${nwm(n[v])}. The other two sides are the equal ones.`, from:`Each equal side is opposite an equal angle: ${fS}.` })[k] }, { F:F0, want:Q0[1], tools:Q0[2], quiet:level !== "sweet" && level !== "mild", whyX:() => k === "from" ? `${sd3(n, v)} is between the two equal angles.` : k === "rai2" ? `${sd3(n, v)} is the longest side, so it isn’t one of the equal ones.` : k === "words" ? `The equal sides both touch ${nwm(n[v])}.` : "" });
}

/* ---------- what must be true? ---------- */
function trMust(level){
  if(level === "mild" || half()){
    const c = rnd(0, 3), n = tl3(level), v = rnd(0, 2), mq = { tab:1, l:LVE[level], kind:"must", n, v, c, d:pick([0, 25, 335, 40]) }, s = toolSteps("wc", mq).get("must"), R = ENG.wc.derive(mq), N0 = i => nwm(n[i]), i = R.i, j = R.j, S = x => sd3(n, x), eS = eqN(S(j), S(i));
    const Z = [[[eqN("∠" + n[i], "∠" + n[j])], [eqN(S(v), S(j)), `${S(v)} isn’t marked. It changes when ${N0(v)} is pulled.`], [eqN("∠" + n[v], "60°"), `Nothing is marked at ${N0(v)}. It can be any size.`]], [[`${S(v)} is the longest side`], [eS, "Neither of them is marked. They can be different."], [eqN("∠" + n[i], "45°"), "It can be any acute angle."]], [[`${an1(n[i])} and ${an1(n[j])} are both acute`], [eS, "Neither of them is marked. They can be different."], [eqN("∠" + n[i], "35°"), "It can be any size less than 70°."]], [[eS], [eqN("∠" + n[v], "90°"), `No small square is marked at ${N0(v)}. It can be any size.`], [eqN("∠" + n[i], "45°"), "The two match, but their size can change."]]][c]; void s;
    return CH({ cat:"tr-must", key:"must" + c, q:`Only one thing is marked on this triangle. Which of these <b>must</b> be true?`, pic:ePic("wc", mq, "must"), ...wcQ(1, mq, { start:"must", stop:"must", stepT:{ must:["The figure", "Use only what is marked."] }, land:"pull" }), why:() => ["Each of those angles is opposite an equal side, so they match. The rest was only how it was drawn.", "It is opposite the right angle, and that is always the largest angle. The rest was only how it was drawn.", "With two angles of 90° or more, two of the sides would never meet. The rest was only how it was drawn.", "Each of those sides is opposite an equal angle, so they match. The rest was only how it was drawn."][c] }, Z, 3);
  }
  /* four statements about one mark */
  const n = tl3(level), v = rnd(0, 2), [i, j] = oth(v), iso = half(), a = []; a[v] = iso ? pick([64, 56, 58]) : 90; if(iso) a[i] = a[j] = (180 - a[v]) / 2; else { a[i] = 44; a[j] = 46; } const F0 = triFig(triA(a, pick([0, 40, 320, 200])), iso ? { n, t:tikV(v) } : { n, box:[v] });
  const L = iso ? [[eqA(n, v), "m"], [`${an1(n[i])} is acute`, "m"], [eqN("∠" + n[v], "90°"), "c"], [eqN(sd3(n, v), sd3(n, i)), "c"], [`${an1(n[i])} is obtuse`, "x"], ["Its three sides are all different", "x"]] : [[`${an1(n[i])} is acute`, "m"], [`${sd3(n, v)} is the longest side`, "m"], [eqS(n, v), "c"], [eqN("∠" + n[i], "60°"), "c"], ["It is equilateral", "x"], [`${an1(n[j])} is obtuse`, "x"]];
  const P0 = shuffle(["m", "c", "x"].map(k => pick(L.filter(z => z[1] === k)))).concat([]), more = pick(L.filter(z => !P0.includes(z))), Q0 = shuffle(P0.concat([more]));
  return SORTQ({ cat:"tr-must", key:"three", keep:true, q:`Use only what is marked. Is it certain, possible or impossible?`, pic:figP(F0), nudge:"Pull a corner in your head, and keep the mark true.", why:() => iso ? "Two equal sides give two equal angles, and those two are always acute. Nothing else is fixed." : "The right angle is the largest angle, so the other two are acute and the side opposite it is the longest. Nothing else is fixed." }, Q0, [["m", "Certain"], ["c", "Possible"], ["x", "Impossible"]]);
}

/* ---------- which picture? ---------- */
function trWhich(level){
  const d = () => pick(TRN), K = pick([["o", "i"], ["r", "i"], ["a", "i"], ["r", "s"]]), pic = (ka, ks) => { const v = rnd(0, 2); let a; do { a = angK(ka, ks, v); } while(ka === "o" && (Math.min(...a) < 28 || Math.max(...a) > 112)); const mx = a.indexOf(Math.max(...a)); return figO(triFig(triA(a, d()), { t:ks === "i" ? tikV(v) : ks === "e" ? [1, 1, 1] : null, box:ka === "r" ? [mx] : null, al:ka === "o" ? a.map((x, i) => i === mx ? x + "°" : "") : null, no:1 }), "a triangle"); };
  const nm = `${KAW[K[0]]} and ${KSW[K[1]]}`, all = [["o", "i"], ["r", "i"], ["a", "e"], ["r", "s"], ["o", "s"]].filter(z => z.join() !== K.join() && !(K.join() === "a,i" && z[1] === "e")), W = z => z[0] !== K[0] && z[1] !== K[1] ? `That one is ${KAW[z[0]]} and ${KSW[z[1]]}.` : z[0] !== K[0] ? `Its sides fit, but it is ${KAW[z[0]]}.` : `Its angles fit, but it is ${KSW[z[1]]}.`, near = all.filter(z => z[0] === K[0] || z[1] === K[1]), rest = shuffle(near).concat(shuffle(all.filter(z => !near.includes(z)))).slice(0, 3); void level;
  return CH({ cat:"tr-both", key:"which", gph:true, q:`Which triangle is <b>${nm}</b>?${K[0] === "a" ? " (No angle is marked as 90° or more.)" : ""}`, why:() => `Look for two things: ${K[1] === "s" ? "no equal marks" : "two sides with the same mark"}, and ${K[0] === "r" ? "a small square" : K[0] === "o" ? "an angle of more than 90°" : "all three angles less than 90°"}.` }, [[pic(...K)]].concat(rest.map(z => [pic(...z), W(z)])), 4);
}

/* ---------- can there be one? ---------- */
const PSX = {
  rr:["two right angles", 0, "Two of its sides would never meet", ["The third angle would be the largest", "There is no room for a third angle at all."], ["It would have to be very tall", "However tall it is, the two sides stay the same distance apart."]],
  oo:["two obtuse angles", 0, "Two of its sides would never meet", ["The third angle would be obtuse as well", "There is no room for a third angle at all."], ["It would have to be very wide", "However wide it is, the two sides get further apart."]],
  ro:["a right angle and an obtuse angle", 0, "Two of its sides would never meet", ["The right angle has to be the largest", "The largest angle can be more than 90°. The trouble is having both."], ["It would have to be very big", "Its size makes no difference to its angles."]],
  one:["only one acute angle", 0, "The other two would be 90° or more, and two sides would never meet", ["Every triangle has three acute angles", "A right-angled triangle has only two."], ["The acute angle would be too small", "Its size isn’t the trouble. The other two are too big."]],
  aaa:["three acute angles", 1, "All three can be less than 90° and still add to 180°", ["Every triangle has three acute angles", "A right-angled triangle has only two."], ["Its sides would all have to be equal", "60°, 70° and 50° works too."]],
  rd:["a right angle, and two different acute angles", 1, "The other two only have to make 90° together", ["The other two are always equal", "Only when its two short sides are equal."], ["The right angle can be cut in half", "Nothing is cut. The three angles stay as they are."]],
  big:["an angle of more than 170°", 1, "The other two can be as small as you like", ["No angle can be more than 120°", "It can. Pull the corner close to the opposite side."], ["It would be a straight line", "A straight line is exactly 180°. This is less."]]
};
function trPoss(level){
  const c = pick(["rr", "oo", "ro", "one", "aaa", "rd", "big"]), z = PSX[c]; void level;
  return FORMQ({ cat:"tr-poss", key:"poss", sig:c, q:`Can a triangle have <b>${z[0]}</b>?`, ...wcQ(3, { kind:"poss", c }, { after:true, land:"go" }), why:() => z[1] ? "Yes. Here is one." : "Any two angles of a triangle add to less than 180°, or two of the sides never meet." }, [rowOrd("Can it be done?", [["Yes", "Try to draw it. Start with one side."], ["No", "It can be done. Try to draw one."]], z[1] ? 0 : 1), rowPick("Because…", [[z[2]], z[3], z[4]])]);
}
const CNX = {
  ri:["right-angled <b>and</b> isosceles", 1, "The two equal sides can meet at 90°", ["Its three sides can be equal", "Then every angle would be 60°."], ["Every right-angled triangle is isosceles", "Most of them aren’t."]],
  oi:["obtuse-angled <b>and</b> isosceles", 1, "The two equal sides can meet at more than 90°", ["The two equal angles can be obtuse", "Two obtuse angles are more than 180° already."], ["Every isosceles triangle is obtuse-angled", "A tall thin one is acute-angled."]],
  re:["right-angled <b>and</b> equilateral", 0, "Its three equal angles have to be 60° each", ["Its sides would be too long", "Longer sides don’t change the angles."], ["Equilateral triangles are always the same size", "They can be any size."]],
  oe:["obtuse-angled <b>and</b> equilateral", 0, "Its three equal angles have to be 60° each", ["It would lie flat", "Turning it doesn’t change its angles."], ["Obtuse-angled triangles have no equal sides", "Some of them have two."]],
  rs:["right-angled <b>and</b> scalene", 1, "Its three sides can all be different", ["The two sides at the right angle are always equal", "Only when it is isosceles as well."], ["Every scalene triangle is right-angled", "Most of them aren’t."]],
  ae:["equilateral <b>and</b> isosceles", 1, "It has at least two equal sides", ["Some equilateral triangles have only two equal sides", "All three are equal, every time."], ["Isosceles means exactly two equal sides", "It means at least two."]]
};
function trCan(level){
  const c = pick(level === "medium" ? ["ri", "oi", "re", "rs"] : ["oi", "re", "oe", "ae"]), z = CNX[c];
  return FORMQ({ cat:"tr-poss", key:"can", sig:c, q:`Can a triangle be ${z[0]}?`, ...(c === "ae" ? wcQ(2, { kind:"map2", L:6 }, { after:true, land:"both" }) : wcQ(4, { kind:"can", c, L:6 }, { after:true, land:"find" })), why:() => z[1] ? `Angles of ${nwm({ ri:"90°, 45°, 45°", oi:"100°, 40°, 40°", rs:"90°, 60°, 30°", ae:"60°, 60°, 60°" }[c])} make one.` : "Three equal sides give three equal angles, and 180° ÷ 3 = 60°." }, [rowOrd("Can it be done?", [["Yes", "Look at its angles."], ["No", "It can be done."]], z[1] ? 0 : 1), rowPick("Because…", [[z[2]], z[3], z[4]])]);
}
/* ---------- two lengths, and it is isosceles ---------- */
function trThird(level){
  const [L, r] = pick([[6, 4], [6, 5], [8, 5], [9, 7], [6, 2], [8, 3], [10, 4], [5, 8], [7, 10], [9, 4], [10, 6]]), n = tl3(level), can = x => x + Math.min(L, r) > Math.max(L, r) && (x === L || x === r) && x < L + r, S0 = [L, r], X = [L + r, Math.abs(L - r), (L + r) / 2, 2 * Math.min(L, r) === Math.max(L, r) ? 1 : Math.max(L, r) + 2].filter(x => x > 0 && !S0.includes(x) && isInt(x * 2)), rows = shuffle(S0.concat([...new Set(X)].slice(0, 2))), small = Math.min(L, r), big = Math.max(L, r), two = can(small);
  return SORTQ({ cat:"tr-sides", key:"third", sig:`${L},${r}`, q:`${tri_(n)} is <b>isosceles</b>. ${eqN(n[0] + n[1], `${L} cm`)} and ${eqN(n[0] + n[2], `${r} cm`)}. Which of these could be the length of ${nwm(n[1] + n[2])}?`, ...wcQ(2, { kind:"third", L, r }, { after:true, land:two ? "two" : "one" }), nudge:"Two of the three sides have to match, and the sides have to meet.", why:() => two ? `Two of the sides have to be equal, so it is ${cmN(small)} or ${cmN(big)}. Both of them meet.` : `Two of the sides have to be equal, so try ${cmN(small)} and ${cmN(big)}. With ${nwm(`${small}, ${small} and ${big} cm`)} the short sides don’t reach, so only ${cmN(big)} works.` }, rows.map(x => [cmN(x), can(x) ? "y" : "n"]), [["y", "Could be"], ["n", "Can’t be"]]);
}
/* ---------- from two angles to the longest side ---------- */
function trOrder(level){
  const n = tl3(level); let a; do { a = [rnd(30, 95), rnd(30, 95), 0]; a[2] = 180 - a[0] - a[1]; } while(a[2] < 25 || a.includes(90) || Math.abs(a[0] - a[1]) < 8 || Math.abs(a[0] - a[2]) < 8 || Math.abs(a[1] - a[2]) < 8); const p = shuffle([0, 1, 2]), A = p.map(i => a[i]), big = A.indexOf(Math.max(...A)), sm = A.indexOf(Math.min(...A)), mid = 3 - big - sm, lo = Math.random() < .3, r = lo ? sm : big, H = rnd(0, 2), G = oth(H);
  return CH({ cat:"tr-angles", key:"order", q:`In ${tri_(n)}, ${eqN("∠" + n[G[0]], A[G[0]] + "°")} and ${eqN("∠" + n[G[1]], A[G[1]] + "°")}. Which side is the <b>${lo ? "shortest" : "longest"}</b>?`, calc:true, why:() => `${nwm(`∠${n[H]} = 180° − ${A[G[0]]}° − ${A[G[1]]}° = ${A[H]}°`)}. The ${lo ? "smallest" : "largest"} angle is ${an1(n[r])}, so the ${lo ? "shortest" : "longest"} side is opposite it: ${sd3(n, r)}.` }, [[sd3(n, r)], [sd3(n, mid), `It is opposite ${an1(n[mid])}, which is ${dgN(A[mid])}.`], [sd3(n, lo ? big : sm), `It is opposite ${an1(n[lo ? big : sm])}, which is ${dgN(A[lo ? big : sm])}.`], ["You can’t tell without a ruler", "The angles are enough: a larger angle has a longer side opposite it."]], 4);
}
/* ---------- from words to facts ---------- */
function trWords(level){
  const n = tl3(level), v = rnd(0, 2), [i, j] = oth(v), S = x => sd3(n, x), k = pick(["rai", "ob", "equal"]);
  const Z = { rai:[`${tri_(n)} is right-angled and isosceles. The right angle is at ${nwm(n[v])}. Which two sides are equal?`, [[eqN(S(j), S(i))], [eqN(S(v), S(j)), `${S(v)} is opposite the right angle, so it is the longest side.`], [eqN(S(v), S(i)), `${S(v)} is opposite the right angle, so it is the longest side.`]], `The longest side is opposite the right angle, so the equal sides are the two that meet at ${nwm(n[v])}.`],
    ob:[`${tri_(n)} is isosceles, and ${an1(n[v])} is ${pick([100, 110, 120])}°. Which two angles are equal?`, [[eqN("∠" + n[i], "∠" + n[j])], [eqN("∠" + n[v], "∠" + n[i]), "Two obtuse angles are more than 180° already."], [eqN("∠" + n[v], "∠" + n[j]), "Two obtuse angles are more than 180° already."]], `An obtuse angle can’t be one of the equal ones, or there would be two of them.`],
    equal:[`In ${tri_(n)}, ${eqS(n, v)}. Which side could still be any length, long or short?`, [[S(v)], [S(i), `It has to match ${S(j)}.`], [S(j), `It has to match ${S(i)}.`]], `${S(v)} isn’t one of the equal sides. It changes when the angle at ${nwm(n[v])} changes.`] }[k];
  return CH({ cat:"tr-must", key:"words" + k, q:Z[0], ...(k === "rai" ? wcQ(4, { kind:"can", c:"ri", L:6 }, { after:true, land:"which" }) : k === "ob" ? wcQ(4, { kind:"can", c:"oi", L:6 }, { after:true, land:"which" }) : {}), why:() => Z[2] }, Z[1].concat([["You can’t tell", "You can. Sketch it, and mark what you know."]]), 4);
}
/* ---------- one more fact ---------- */
const TRSET = [
  ["△ is <b>isosceles</b>. Which one more fact would make you certain that it is <b>equilateral</b>?", [["One of its angles is 60°"], ["All of its angles are acute", "50°, 65° and 65° are all acute, and it isn’t equilateral."], ["Two of its angles are equal", "That is true of every isosceles triangle. It says nothing new."], ["Its longest side is 6 cm", "That is about its size, not its kind."]], "If the two equal angles are 60°, the third is 60°. If the third one is 60°, the other two are 120° ÷ 2 = 60°. Either way, all three are 60°."],
  ["△ is <b>right-angled</b>. Which one more fact would make you certain that it is <b>isosceles</b>?", [["One of its angles is 45°"], ["Two of its angles are acute", "That is true of every right-angled triangle. It says nothing new."], ["Its longest side is opposite the right angle", "That is true of every right-angled triangle. It says nothing new."], ["One of its angles is 30°", "Then the other one is 60°, and no two are equal."]], "The other two angles add to 90°. If one is 45°, so is the other, and equal angles have equal sides opposite them."],
  ["△ has two angles of <b>50°</b> and <b>65°</b>. Which name can you be certain of, without measuring a side?", [["Isosceles"], ["Scalene", "Find the third angle first."], ["Equilateral", "Its angles would all be 60°."], ["Right-angled", "The third angle isn’t 90°."]], "The third angle is 180° − 50° − 65° = 65°. Two equal angles have equal sides opposite them."],
  ["△ is <b>obtuse-angled</b>. Which of these can you be certain of?", [["It has two acute angles"], ["It is scalene", "It can be isosceles: 30°, 30° and 120°."], ["It is isosceles", "It can be scalene: 20°, 40° and 120°."], ["Its three sides are longer than 1 cm", "It can be any size."]], "Two angles of 90° or more are 180° already, so the other two are always acute."]
];
function trSettle(level){ const c = rnd(0, 3), z = TRSET[c]; void level; return CH({ cat:"tr-must", key:"settle", q:z[0].replace("△", "A triangle"), why:() => z[2] }, z[1], 4); }

/* ---------- every place on a line of dots ---------- */
function trDots(level){
  const iso = half(), [L, h] = pick(iso ? [[5, 3], [5, 4], [6, 6], [4, 4]] : [[5, 2], [4, 2], [6, 3], [8, 4], [5, 3], [6, 2]]), lo = iso ? L === 5 && h === 3 ? -4 : L === 5 ? -3 : -2 : -2, hi = L - lo, W = hi - lo, n = tl3("mild"), A = [-lo, 1], B = [-lo + L, 1], cand = upTo(W + 1).map(x => [x, h + 1]), ans = cand.map((c, i) => i).filter(i => { const k = kind3G([A, B, cand[i]]); return iso ? k.s !== "s" : k.a === "r"; }), mid = iso && L % 2; void level;
  return DOTSQ({ cat:"tr-make", key:iso ? "dotI" : "dotR", q:`${nwm(n[2])} is somewhere on the orange line. Click <b>every</b> dot where ${tri_(n)} is ${iso ? "<b>isosceles</b>" : "<b>right-angled</b>"}.`, ...(iso ? wcQ(2, { kind:"line", L, h }, { after:true, land:"cb" }) : wcQ(3, { kind:"line3", L, h }, { after:true, land:"c" })), why:() => iso ? `${nwm(n[2])} can be as far from ${nwm(n[0])} as ${nwm(n[1])} is, as far from ${nwm(n[1])} as ${nwm(n[0])} is, or halfway between them.${mid ? " Halfway falls between two dots here." : ""}` : `The right angle can be at ${nwm(n[0])}, at ${nwm(n[1])}, or at ${nwm(n[2])}.${ans.length === 2 ? " On this line it is never at the top corner." : ""}` }, { P:[A, B], cand, ans, g:[W, h + 2], n, ln:[[-.4, h + 1], [W + .4, h + 1]], whyD:c => { const k = kind3G([A, B, c]); return iso ? "The sides are all different at one of yours." : `At one of yours, the largest angle is ${k.a === "o" ? "more" : "less"} than 90°.`; } });
}
/* ---------- always, sometimes, never ---------- */
const TR_AS = [
  ["An equilateral triangle is isosceles.", "a", "Equilateral: it has at least two equal sides, so it is always isosceles."], ["An isosceles triangle is equilateral.", "s", "An isosceles triangle is equilateral only when all three sides are equal."], ["An isosceles triangle is acute-angled.", "s", "Isosceles triangles can be acute-, right- or obtuse-angled."], ["A right-angled triangle is scalene.", "s", "A right-angled triangle can be isosceles: 45°, 45° and 90°."], ["An equilateral triangle is acute-angled.", "a", "Every angle of an equilateral triangle is 60°."], ["A triangle has at least two acute angles.", "a", "Two angles of 90° or more would be 180° already."], ["An obtuse-angled triangle is equilateral.", "n", "The angles of an equilateral triangle are all 60°."], ["A right-angled triangle has an obtuse angle as well.", "n", "90° and more than 90° are more than 180° already."], ["The longest side of a triangle is opposite its largest angle.", "a", "The largest angle always has the longest side opposite it."], ["The two equal angles of an isosceles triangle are acute.", "a", "Two equal angles of 90° or more would be 180° already."], ["The two equal sides of an isosceles triangle are its longest sides.", "s", "5, 5 and 8 cm is isosceles, and so is 8, 8 and 5 cm."], ["A scalene triangle has two equal angles.", "n", "Equal angles have equal sides opposite them, and a scalene triangle has none."], ["An obtuse-angled triangle is scalene.", "s", "30°, 30° and 120° is obtuse-angled and isosceles."]
];
const trAsn = level => asnQ({ cat:"tr-always", key:"asn", q:"Is it always true, sometimes true or never true?" }, TR_AS, level === "spicy" ? 4 : 3);
/* ---------- an angle of an isosceles triangle ---------- */
function trIso2(level){
  const a = pick([100, 96, 104, 110, 116, 120, 130, 140]), n = tl3(level), x = (180 - a) / 2;
  return FORMQ({ cat:"tr-poss", key:"iso2", sig:String(a), q:`${tri_(n)} is isosceles. One of its angles is ${dgN(a)}. How big is each of the other two?`, why:() => `${dgN(a)} can’t be one of the equal angles, because two of them would be more than 180°. So the other two are equal: ${nwm(`(180° − ${a}°) ÷ 2 = ${x}°`)}.` }, [rowF("Each of the others", Fd(x, [[180 - a, "That is the two of them together."], [a, `Two angles of ${a}° are more than 180° already.`], [a / 2, "Take it away from 180° first."]])), rowPick(`Could the ${a}° angle be one of the equal ones?`, [["No: two of them would be more than 180°"], ["Yes: the triangle can be turned round", "Turning it doesn’t change its angles."], ["Yes: if the sides are long enough", "Longer sides don’t change the angles."]])]);
}
/* ---------- mistakes ---------- */
const TRMIS = {
  bot:level => { const n = tl3(level), v = pick([0, 1]), a = []; a[v] = 40; oth(v).forEach(i => { a[i] = 70; }); return { q:`The equal angles are ${an1(n[0])} and ${an1(n[1])}, because they are at the bottom.`, pic:figP(triFig(triA(a, 0), { n, t:tikV(v) })), L:[["The equal angles are opposite the equal sides"], ["The equal angles are the two at the top of the page", "Turn the page, and they change. The marks decide."], ["This triangle has no equal angles", "Two of its sides are marked as equal, so it has two equal angles."]], w:`The equal sides meet at ${nwm(n[v])}, so ${eqA(n, v)}. It doesn’t matter which side is at the bottom.` }; },
  size:() => ({ q:"My isosceles triangle is bigger than yours, so its angles are bigger.", L:[["Making every side longer doesn’t change the angles"], ["Bigger triangles have smaller angles", "The angles stay the same."], ["Isosceles triangles are all the same size", "They can be any size."]], w:"The three angles always add to 180°, whatever the size." }),
  two:() => { const a = pick([[35, 40, 105], [30, 45, 105], [25, 50, 105], [40, 28, 112]]); return { q:`This triangle has angles of ${a[0]}°, ${a[1]}° and ${a[2]}°. Two of them are acute, so it is acute-angled.`, L:[["Every triangle has at least two acute angles. The largest one decides"], ["It is right-angled", "No angle is exactly 90°."], ["Two acute angles make it isosceles", "The two aren’t equal."]], w:`The largest angle is ${a[2]}°, so it is obtuse-angled.` }; },
  look:level => { const n = tl3(level), a = [68, 68, 44]; return { q:`${tri_(n)} is isosceles. You can see it.`, ask:"Is that enough?", pic:figP(triFig(triA(a, 0), { n })), L:[["No: nothing is marked, so it may only look like it"], ["Yes: it looks the same on both sides", "It could be 68° and 67°, and you wouldn’t see it."], ["No: it would have to be the right way up", "Turning it doesn’t change what it is."]], w:"A mark or a measurement is a fact. A look isn’t." }; },
  three:() => ({ q:"An equilateral triangle isn’t isosceles, because it has three equal sides, not two.", L:[["Isosceles means at least two equal sides, and three is at least two"], ["It is only isosceles when it is turned round", "Turning it doesn’t change its sides."], ["Isosceles means exactly two equal sides", "It means at least two."]], w:"Every equilateral triangle is isosceles as well. It has a name that says more." }),
  rai:() => ({ q:"A right-angled triangle can’t be isosceles, because 90° is bigger than the other angles.", L:[["The two sides that make the right angle can be equal"], ["Its two equal angles are both 90°", "Two right angles are 180° already."], ["All right-angled triangles are isosceles", "Only the ones with two 45° angles."]], w:"Cut a square in half along a diagonal: 45°, 45° and 90°." }),
  ineq:() => { const [a, b] = pick([[3, 8], [4, 9], [2, 5], [4, 10]]); return { q:`My isosceles triangle has sides of ${a} cm, ${a} cm and ${b} cm.`, ask:"What is wrong with it?", L:[["The two short sides together are shorter than the long one, so they don’t meet"], ["It has only two equal sides", "That is what isosceles means."], ["The equal sides have to be the longest", "They can be shorter: 5, 5 and 8 cm works."]], w:`${nwm(`${a} + ${a} = ${2 * a}`)}, and that is less than ${b}. The two sides can’t reach each other.` }; },
  obt:() => ({ q:"The two equal angles of my isosceles triangle are 95° each.", ask:"What is wrong with it?", L:[["Two angles of 95° are more than 180° already"], ["Isosceles triangles have three equal angles", "They have at least two."], ["The equal angles have to be 45°", "They can be any size less than 90°."]], w:"The three angles add to 180°, so the two equal ones are always acute." })
};
const trMis = misQ("tr-mis", TRMIS, { sweet:["bot", "size"], mild:["bot", "two", "look"], medium:["two", "three", "rai"], spicy:["ineq", "obt", "three"] });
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
