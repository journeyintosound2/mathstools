/* =====================================================================
   FRACTIONS AND DECIMALS — STUDENT QUIZZES (2026-12-26)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/fractions-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), and the engines
   of the teaching tools Which Is Bigger? (ENG.wb), How Many Fit?
   (ENG.hm), Adding and Subtracting Fractions, its tabs Mixed numbers and
   From a whole (ENG.mx), and Decimal Zoom Rounding, its tab Exact or
   about? (ENG.eo), cut and wrapped by engines.py. Fix an engine in its
   tool (or in tools/relate), then re-run tools/fractions-quiz/build.py.

   Four pages, one engine (window.FRQ.scope): Compare and Order (cm) ·
   Mixed Numbers and From a Whole (mn) · Multiply and Divide (md) ·
   Mixed (mix). Each runs Sweet to Spicy, ten questions. Stage 4:
   MA4-FRC-C-01.

   Some answers are MADE: parts of a bar are shaded, numbers are put on a
   number line, cards are put in order, a rectangle is dragged out, or two
   numbers are found that fit. Any right answer is right: the answer is
   tested, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   The calculator is there from Medium, and only on questions that ask
   for more than a calculator can do in one press (it.calc).

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, dragged
   or shaded is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"fractions-and-decimals-mixed-student-quiz", title:"Fractions and Decimals: Mixed", short:"Mixed", mastery:"fractions-and-decimals-mixed" }, window.FRQ || {});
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
ENG.wb = (function(HOOK){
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
     WHICH IS BIGGER?: settings
     ===================================================================== */
  const STORE = "mmt.whichIsBigger.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"What fits both?", 2:"Same amount", 3:"Which is bigger?", 4:"Put them in order" };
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
       words      shufBy(q, choices, salt) mixes the choices, the same way each time for one question · verdict(id, words, ok) " You said …" for a held prediction · EQ an equation as HTML
       tables     cmpT(heads, rows, on) columns side by side · grows([[step, rows] …], f) a table in the record that gets longer · told(id) that question has been answered · doneS(id) that step has finished
       answers    rv(k, id) from 0 to 1 while the answer to a question moves in (ask.ms: how long that takes) · onVote, runStep (stage.js calls them)
       pictures   liveOn (the last step, Explore, and any step with hands:true: things on the board can be moved and the picture is drawn again each time) · lw how thick a graph is · plotAt(k, window, o) the room for a graph on step k · leftM room for the numbers up the side · curveS a curve
       cards      met(…) See also · stepr a number with − and + · gBtn the grapher's button */
  /* the choices keep their order for one question, and it is not always the right one first */
  function shufBy(q, a, salt){ let h = 7; for(const ch of qSig(q) + (salt || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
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


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const F_A = "#bfdbfe", F_B = "#fed7aa";

  /* ---------------- tab 1: two ropes ---------------- */
  const ROPE = [{ t:"Two ropes", o:"rope", u:"m" }, { t:"Two ribbons", o:"ribbon", u:"cm" }, { t:"Two planks", o:"plank", u:"cm" }];
  function mkHcf(l){
    for(let i = 0; i < 400; i++){
      const z = { sweet:[rnd(2, 5), rnd(2, 3), rnd(3, 4), 20], mild:[rnd(3, 8), rnd(2, 4), rnd(3, 6), 40], med:[rnd(4, 12), rnd(3, 5), rnd(4, 7), 72], spicy:Math.random() < .25 ? [1, rnd(8, 21), rnd(9, 25), 25] : [rnd(6, 15), rnd(4, 8), 0, 108] }[l], g = z[0], p = z[1], q = z[2] || p + rnd(1, 2);
      if(q <= p || gcd(p, q) !== 1 || g * q > z[3] || g === 1 && (facs(p).length < 3 || facs(q).length < 3)) continue;
      return { kind:"hcf", a:g * p, b:g * q, c:rnd(0, 2) };
    }
    return { kind:"hcf", a:12, b:18, c:0 };
  }
  /* ---------------- tab 2: one bar, cut or joined ---------------- */
  const prop = (n, d) => gcd(n, d) === 1;
  function mkSame(l){
    const cut = (dm, km, top) => { for(;;){ const d = rnd(2, dm), n = rnd(1, d - 1), k = rnd(2, km); if(prop(n, d) && d * k <= top) return { kind:"cut", n, d, k }; } };
    const join = (gm, dm, top, two) => { for(;;){ const d = rnd(2, dm), n = rnd(1, d - 1), g = rnd(2, gm); if(prop(n, d) && d * g <= top && d > 2 && (two ? !isP(g) : isP(g)) && (d * g <= 60)) return { kind:"join", n:n * g, d:d * g }; } };
    const miss = (dm, km, top) => { for(;;){ const d = rnd(3, dm), n = rnd(1, d - 1), k = rnd(3, km); if(prop(n, d) && d * k <= top) return { kind:"miss", n, d, D:d * k, want:Math.random() < .7 ? "top" : "bot" }; } };
    const via = () => { for(;;){ const p = rnd(3, 7), n = rnd(1, p - 1), g = rnd(2, 4), k = rnd(2, 8); if(prop(n, p) && prop(g, k) && k > g && k % g && p * k <= 50) return { kind:"miss", n:n * g, d:p * g, D:p * k, want:"top" }; } };
    const mix = (dm, wm, ok) => { for(;;){ const d = rnd(2, dm), w = rnd(1, wm), r = rnd(1, d - 1); if(prop(r, d) && (!ok || ok.includes(d))) return { kind:"mix", n:w * d + r, d }; } };
    const unmix = (dm, wm, dec) => { for(;;){ const d = dec ? pick([2, 4, 5, 10, 20]) : rnd(2, dm), w = rnd(1, wm), n = rnd(1, d - 1); if(prop(n, d)) return { kind:"unmix", w, n, d, dec:!!dec }; } };
    return { sweet:[() => cut(5, 3, 15), () => cut(4, 4, 16), () => mix(4, 2)], mild:[() => cut(8, 5, 32), () => join(5, 6, 24), () => miss(6, 5, 24), () => mix(6, 3), () => unmix(6, 3)], med:[() => join(8, 8, 48, 1), () => miss(9, 6, 45), () => mix(5, 3, [2, 4, 5]), () => unmix(8, 4), () => join(12, 6, 60, 1)], spicy:[via, () => join(12, 9, 60, 1), () => mix(9, 5, [3, 6, 8, 9]), () => unmix(0, 3, 1), via] }[l];
  }
  const isP = n => facs(n).length === 2;
  /* ---------------- tab 3: two numbers ---------------- */
  /* the quick ways, and whether each one works for A and B */
  const under = z => z[1] - z[0], sideH = z => Math.sign(2 * z[0] - z[1]);
  const QW = { bot:(a, b) => a[1] === b[1], top:(a, b) => a[0] === b[0], half:(a, b) => sideH(a) !== sideH(b), one:(a, b) => under(a) === under(b) && under(a) > 0 };
  const wayOf = (a, b) => QW.bot(a, b) ? "bot" : QW.top(a, b) ? "top" : QW.one(a, b) && under(a) < 3 ? "one" : QW.half(a, b) ? "half" : QW.one(a, b) ? "one" : "den";
  function mkCmp(l){
    const two = f => { for(let i = 0; i < 900; i++){ const z = f(); if(z && (cmpQ(rat(...z[0]), rat(...z[1])) !== 0 || z[2])) return Object.assign({ kind:"cmp", A:z[0], B:z[1] }, z[3]); } return { kind:"cmp", A:[2, 3], B:[3, 5] }; }, fr = (lo, hi) => { const d = rnd(lo, hi); return [rnd(1, d - 1), d]; };
    const want = (w, lo, hi, x) => () => two(() => { const a = fr(lo, hi), b = fr(lo, hi); return wayOf(a, b) === w && (!x || x(a, b)) ? [a, b] : null; });
    const bot = () => two(() => { const d = rnd(5, 12), a = rnd(1, d - 1), b = rnd(1, d - 1); return a !== b ? [[a, d], [b, d]] : null; }), top = want("top", 3, 12, (a, b) => a[0] > 1), one = want("one", 3, 12, a => under(a) === 1), half = want("half", 5, 12, (a, b) => prop(...a) && prop(...b));
    const mult = want("den", 3, 12, (a, b) => b[1] % a[1] === 0 && b[1] <= 24 && prop(...a) && prop(...b)), den = m => want("den", 3, 12, (a, b) => { const L = lcm(a[1], b[1]); return prop(...a) && prop(...b) && L !== a[1] && L !== b[1] && L <= m; });
    const same = () => two(() => { const a = fr(3, 6), k = rnd(2, 4); return prop(...a) && a[1] * k <= 20 ? [a, [a[0] * k, a[1] * k], true] : null; });
    const close = () => two(() => { const a = fr(5, 12), b = fr(5, 12), L = lcm(a[1], b[1]), d = Math.abs(a[0] / a[1] - b[0] / b[1]); return wayOf(a, b) === "den" && prop(...a) && prop(...b) && L <= 60 && L !== a[1] && L !== b[1] && d < .055 ? [a, b] : null; }), over = () => two(() => { const d = rnd(3, 6), e = rnd(3, 7), a = [rnd(d + 1, 2 * d - 1), d], b = [rnd(e + 1, 2 * e - 1), e], L = lcm(d, e); return wayOf(a, b) === "den" && prop(...a) && prop(...b) && L <= 42 && L > Math.max(d, e) && Math.abs(a[0] / d - b[0] / e) < .16 ? [a, b] : null; }), two2 = want("one", 5, 12, (a, b) => under(a) === 2 && prop(...a) && prop(...b));
    const dec = (p, eq) => { for(;;){ const [x, y] = p(); if(+x !== +y || eq) return Math.random() < .5 ? { kind:"dec", A:x, B:y } : { kind:"dec", A:y, B:x }; } }, D = (n, p) => (n / Math.pow(10, p)).toFixed(p);
    /* the longer one is the smaller one, or the longer one is the bigger one */
    const d12 = () => dec(() => { const t = rnd(2, 9); return Math.random() < .6 ? [D(t, 1), D(rnd(11, t * 10 - 1), 2)] : [D(t, 1), D(t * 10 + rnd(1, 9), 2)]; }), d0 = () => dec(() => { const t = rnd(2, 9); return [D(t, 2), D(rnd(1, t), 1)]; }), dq = () => { const t = rnd(2, 9); return dec(() => [D(t, 1), D(t * 10, 2)], true); };
    const d23 = () => dec(() => { const t = rnd(12, 97); return Math.random() < .6 ? [D(t, 2), D(t * 10 - rnd(1, 9), 3)] : [D(t, 2), D(t * 10 + rnd(1, 9), 3)]; }), d13 = () => dec(() => { const t = rnd(2, 9); return [D(t, 1), D(t * 100 - rnd(1, 99), 3)]; }), dz = () => dec(() => { const t = rnd(2, 9), x = rnd(1, 9); return [D(t * 10 + x, 2), D(t * 100 + x, 3)]; }), dw = () => dec(() => { const w = rnd(1, 3), t = rnd(2, 9); return [D(w * 10 + t, 1), D(w * 100 + rnd(11, t * 10 - 1), 2)]; });
    const btw = () => { for(;;){ const d = rnd(4, 9), n = rnd(1, d - 2); return { kind:"btw", n, d }; } }, btd = () => { const p = pick([1, 2]), n = rnd(p === 1 ? 2 : 13, p === 1 ? 8 : 87); return { kind:"btw", n, d:Math.pow(10, p), dec:p }; };
    return { sweet:[bot, top, top, () => dec(() => { const a = rnd(1, 9), b = rnd(1, 9); return [D(a, 1), D(b, 1)]; })], mild:[half, one, mult, mult, d12, d0, dq, same], med:[() => den(40)(), () => den(60)(), one, half, d23, d13, dw, () => den(40)()], spicy:[close, close, over, btw, btd, dz, two2] }[l];
  }
  /* ---------------- tab 4: cards for the number line ---------------- */
  const P4 = {
    sweet:{ r:[0, 1], n:4, gap:.099, L:() => [FN(1, 2), FN(1, 4), FN(3, 4), FN(1, 10), FN(7, 10), FN(9, 10), FN(1, 5), FN(2, 5), DN("0.2"), DN("0.3"), DN("0.4"), DN("0.6"), DN("0.7"), DN("0.8"), DN("0.9"), PCN("10"), PCN("20"), PCN("30"), PCN("40"), PCN("60"), PCN("70"), PCN("80"), PCN("90")] },
    mild:{ r:[0, 2], n:4, gap:.13, L:() => [MN(1, 1, 4), MN(1, 1, 2), MN(1, 3, 4), MN(1, 1, 5), MN(1, 9, 10), FN(3, 2), FN(5, 4), FN(6, 5), FN(7, 4), FN(2, 5), FN(3, 5), FN(4, 5), FN(3, 10), DN("0.35"), DN("0.05"), DN("0.65"), DN("1.1"), DN("1.85"), DN("0.15"), DN("0.9"), DN("1.45"), PCN("5"), PCN("45"), PCN("75"), PCN("110"), PCN("125"), PCN("150"), PCN("165")] },
    med:{ r:[-1, 1], n:3, gap:.13, L:() => [FN(1, 3), FN(2, 3), FN(3, 8), FN(5, 8), FN(7, 8), FN(1, 8), FN(5, 6), FN(1, 6), DN("0.45"), DN("0.08"), DN("0.7"), DN("0.62"), DN("0.305"), PCN("4"), PCN("15"), PCN("58"), PCN("85"), PCN("37.5")] }
  };
  const NEG = [["-3/4", "-0.7"], ["-2/5", "-0.35"], ["-1/4", "-0.3"], ["-5/8", "-0.7"], ["-1/2", "-0.45"], ["-0.6", "-0.55"], ["-1/10", "-0.05"], ["-3/5", "-0.65"], ["-4/5", "-0.9"], ["-0.2", "-0.25"], ["-7/8", "-0.8"], ["-1/3", "-0.4"]];
  const CLOSE = [[1, 3], [2, 3], [1, 6], [5, 6], [3, 8], [5, 9], [4, 9], [5, 11], [7, 8], [3, 7], [7, 9], [2, 11]];
  function mkOrd(l){
    if(l === "spicy"){
      const [n, d] = pick(CLOSE), v = n / d, lo = Math.floor(v * 100 + 1e-9), s = Math.random() < .3 ? -1 : 1, sg = s < 0 ? "-" : "", D = decOf(rat(n, d)), F = FN(s * n, d), X = DN(`${sg}0.${String(lo).padStart(2, "0")}`), Y = PCN(`${sg}${lo + 1}`);
      let L = [F, X, Y], eq = false; if(D.rep && D.rep.length < 3 && Math.random() < .3){ L = [F, RN(`${D.w}.${D.s}`, D.rep, s < 0), pick([X, Y])]; eq = true; }
      const K = L.length, far = [FN(1, 2), DN("0.05"), PCN("12"), DN("0.9"), FN(1, 4), PCN("70"), FN(-1, 2), DN("-0.75"), PCN("95"), DN("-0.2"), FN(-1, 10), DN("0.6"), FN(3, 4)];
      for(const x of shuffle(far)){ if(L.length >= 5) break; if(L.every(y => Math.abs(y.q.v - x.q.v) > .17)) L.push(x); }
      const w = [s * lo / 100 - .01, s * lo / 100 + .02], win = s > 0 ? w : [s * lo / 100 - .02, s * lo / 100 + .01];
      return { kind:"ord", L:shuffle(L), r:L.some(x => x.q.v < 0) ? [-1, 1] : [0, 1], pair:eq ? null : Math.random() < .5 ? [nmT(F), nmT(X)] : [nmT(F), nmT(Y)], zoom:win.map(r6), eq:eq ? [nmT(F), nmT(L[1])] : null, trio:[...Array(K).keys()].map(i => nmT(L[i])) };
    }
    const Z = P4[l], pool = shuffle(Z.L()), L = []; let pair = null;
    if(l === "med"){ const p = pick(NEG).map(N_); L.push(...p); pair = p.map(nmT); }
    const want = Z.n + L.length; for(const x of pool){ if(L.length >= want) break; if(L.every(y => Math.abs(y.q.v - x.q.v) >= Z.gap) && L.filter(y => y.k === x.k).length < 2) L.push(x); }
    return { kind:"ord", L:shuffle(L), r:Z.r, pair, neg:!!pair };
  }

  let lastL = "", lastK = "";
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const first = i === 0; let q = null;
    if(t === 1) q = first ? { sweet:{ kind:"hcf", a:12, b:18, c:0 }, mild:{ kind:"hcf", a:24, b:30, c:0 }, med:{ kind:"hcf", a:48, b:60, c:1 }, spicy:{ kind:"hcf", a:84, b:98, c:2 } }[l] : mkHcf(l);
    else if(t === 2) q = first ? { sweet:{ kind:"cut", n:3, d:4, k:3 }, mild:{ kind:"join", n:9, d:12 }, med:{ kind:"join", n:12, d:18 }, spicy:{ kind:"miss", n:6, d:8, D:20, want:"top" } }[l] : pick(mkSame(l))();
    else if(t === 3) q = first ? { sweet:{ kind:"cmp", A:[3, 8], B:[3, 5] }, mild:{ kind:"cmp", A:[5, 6], B:[7, 8] }, med:{ kind:"cmp", A:[5, 8], B:[7, 12] }, spicy:{ kind:"btw", n:3, d:7 } }[l] : pick(mkCmp(l))();
    else q = first ? { sweet:{ kind:"ord", L:[PCN("40"), FN(3, 4), DN("0.9"), FN(1, 5)], r:[0, 1] }, mild:{ kind:"ord", L:[MN(1, 1, 4), DN("0.35"), PCN("150"), FN(4, 5)], r:[0, 2] }, med:{ kind:"ord", L:[DN("-0.7"), PCN("15"), FN(3, 8), FN(-3, 4), DN("0.62")], r:[-1, 1], pair:["\u22123/4", "\u22120.7"], neg:true }, spicy:{ kind:"ord", L:[DN("0.33"), PCN("70"), FN(1, 3), DN("0.05"), PCN("34")], r:[0, 1], pair:["1/3", "0.33"], zoom:[.32, .35], trio:["0.33", "1/3", "34%"] } }[l] : mkOrd(l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 8; i++){ q = atLev(t, l); if(q.kind + (q.A && q.A.length ? wayOf(q.A, q.B) : "") !== lastK) break; } lastK = q.kind + (q.kind === "cmp" ? wayOf(q.A, q.B) : ""); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.a, q.b, q.n, q.d, q.k, q.D, q.want, q.w, q.dec, q.A, q.B, q.L && q.L.map(nmT)]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  const fr2 = z => fH(z[0], z[1]), sgn = c => c < 0 ? "&lt;" : c > 0 ? "&gt;" : "=", sgT = c => c < 0 ? "<" : c > 0 ? ">" : "=";
  function derive(q){
    const R = {};
    if(q.kind === "hcf"){
      const g = HC(q.a, q.b), fa = facs(q.a), fb = facs(q.b), C = ROPE[q.c || 0]; Object.assign(R, { g, fa, fb, cf:fa.filter(x => q.b % x === 0), df:Math.abs(q.b - q.a), C });
      const lo = Math.min(q.a, q.b), only = [fa.filter(x => q.b % x && x <= Math.max(q.a, q.b)), fb.filter(x => q.a % x && x <= Math.max(q.a, q.b))], near = a => a.sort((x, y) => Math.abs(x - g) - Math.abs(y - g))[0];
      const mid = R.cf.filter(x => x > 1 && x < g), r0 = g === 1 ? 1 : mid.length && q.l !== "sweet" ? mid[mid.length - 1] : g, W = [near(only[0]), near(only[1])]; if(W[0] == null || W[1] == null || W[0] === W[1]){ const x = [...Array(lo).keys()].map(i => i + 1).filter(i => q.a % i && q.b % i); W[0] == null ? W[0] = x[0] : W[1] = x[0]; }
      R.fit = [r0, ...W.filter(x => x != null)]; R.r0 = fa.filter(x => q.b % x && x < q.a).pop() || fb.filter(x => q.a % x && x < lo).pop() || Math.min(lo, 5); return R;
    }
    if(q.kind === "join"){ const g = HC(q.n, q.d), ps = facs(g).filter(x => x > 1 && x < g); R.g = g; R.s = [q.n / g, q.d / g]; R.f1 = ps.length ? ps[0] : g; R.f2 = g / R.f1; R.m1 = [q.n / R.f1, q.d / R.f1]; return R; }
    if(q.kind === "cut"){ R.to = [q.n * q.k, q.d * q.k]; return R; }
    if(q.kind === "miss"){ const g = HC(q.n, q.d), direct = q.D % q.d === 0; R.via = direct ? null : [q.n / g, q.d / g]; R.g = g; const b = R.via || [q.n, q.d]; R.b = b; R.k = q.D / b[1]; R.N = b[0] * R.k; return R; }
    if(q.kind === "mix"){ R.w = Math.floor(q.n / q.d); R.r = q.n % q.d; R.W = R.w + (R.r ? 1 : 0); R.v = rat(q.n, q.d); return R; }
    if(q.kind === "unmix"){ R.N = q.w * q.d + q.n; R.W = q.w + 1; R.v = rat(R.N, q.d); if(q.dec){ const D = decOf(R.v); R.ds = D.s; R.p10 = Math.pow(10, D.s.length); R.g = R.p10 / q.d; } return R; }
    if(q.kind === "cmp"){ const a = q.A, b = q.B, L = lcm(a[1], b[1]); Object.assign(R, { way:wayOf(a, b), L, ka:L / a[1], kb:L / b[1], na:a[0] * L / a[1], nb:b[0] * L / b[1] }); R.c = Math.sign(R.na - R.nb); R.W = Math.max(1, Math.ceil(Math.max(a[0] / a[1], b[0] / b[1]) - 1e-9)); R.big = R.c > 0 ? a : b; R.sml = R.c > 0 ? b : a; return R; }
    if(q.kind === "dec"){ const A = DN(q.A), B = DN(q.B), p = Math.max(A.dp, B.dp), P = Math.pow(10, p); Object.assign(R, { A, B, p, P, na:Math.round(A.q.v * P), nb:Math.round(B.q.v * P) }); R.c = Math.sign(R.na - R.nb); R.sh = A.dp <= B.dp ? "A" : "B"; R.S = R.sh === "A" ? A : B; R.Lg = R.sh === "A" ? B : A; R.ns = R.sh === "A" ? R.na : R.nb; R.nl = R.sh === "A" ? R.nb : R.na; R.W = Math.max(1, Math.ceil(Math.max(A.q.v, B.q.v) - 1e-9)); return R; }
    if(q.kind === "btw"){ R.lab = (n, d) => q.dec ? DN((n / d).toFixed(Math.round(Math.log10(d)))) : FN(n, d); return R; }
    /* the cards */
    R.X = q.L; R.ix = s => q.L.findIndex(x => nmT(x) === s); R.o = [...q.L.keys()].sort((i, j) => cmpQ(q.L[i].q, q.L[j].q)); R.pair = q.pair ? q.pair.map(R.ix) : null; R.trio = q.trio ? q.trio.map(R.ix) : null; R.eq = q.eq ? q.eq.map(R.ix) : null;
    const hard = x => (x.k === "d" ? 0 : x.k === "r" ? 1 : x.k === "p" ? Math.abs(x.q.v) < .1 ? 5 : Math.abs(x.q.v) > 1 ? 4 : 2 : x.k === "m" ? 5 : [2, 10].includes(x.d) ? 2 : 6) - (q.trio && !q.trio.includes(nmT(x)) ? 4 : 0); R.cx = [...q.L.keys()].sort((i, j) => hard(q.L[j]) - hard(q.L[i]) || i - j)[0]; return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["fit", "use", "cut", "grp", "j1", "j2", "k", "top", "whole", "left", "wh", "add", "parts", "to", "unit", "mid", "close", "hund"];
  const STEPS = { hcf:stepsHcf, cut:stepsCut, join:stepsJoin, miss:stepsMiss, mix:stepsMix, unmix:stepsUnmix, cmp:stepsCmp, dec:stepsDec, btw:stepsBtw, ord:stepsOrd };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }

  const ops = (n, d, k, s) => `${FR(`${n} ${s || "×"} ${k}`, `${d} ${s || "×"} ${k}`)}`;

  /* ---------------- tab 1: what fits both? ---------------- */
  function stepsHcf(add, q, R, set){
    const { a, b } = q, { g, C, fa, fb, cf, df } = R, u = C.u, M = x => `${x}\u00a0${u}`, r1 = R.fit[0], over = x => { const [p, s] = a % x ? [a, b % x === 0 ? b : 0] : [b, a % x === 0 ? a : 0]; return s ? `${M(x)} pieces fit ${M(s)} exactly. But on ${M(p)} there is ${M(p % x)} left over.` : `Neither ${C.o} works: ${M(a % x)} is left over on one, and ${M(b % x)} on the other.`; };
    add("try", "Try some lengths", `Change how long the pieces are. Do they fit both ${C.o}s?`, { dur:600, hands:true, sideKey:"try", side:() => tryCard() });
    add("fit", "Which one fits both?", `It has to fit both ${C.o}s, with nothing left over.`, { ask:askD(`Which length fits both ${C.o}s?`, R.fit.map((x, i) => [M(x), i ? over(x) : Yes(g === 1 ? `and it is the only one that does.` : `${a / x} pieces in one, and ${b / x} in the other.`)]), { ms:1600 }) });
    if(set.what && g > 1 && a !== b && (q.l === "med" || q.l === "spicy" || q.own && df <= Math.min(a, b))) add("dif", "A shortcut", `One ${C.o} is ${M(df)} longer than the other.`, { ask:askD(`Do the pieces have to fit the extra ${M(df)} as well?`, [["Yes", `Yes: the pieces line up as far as ${M(Math.min(a, b))}. So the extra ${M(df)} has to be whole pieces too.`], [`No, only the two ${C.o}s`, `Lay the pieces along both. They line up as far as ${M(Math.min(a, b))}. What is left on the longer ${C.o}?`], [`Only if they are 1 ${u} long`, `Try it with ${M(r1)} pieces.`]]), w:[SENT(`Pieces that fit both must fit the difference, ${M(df)}. So only try the factors of ${df}: ${facs(df).join(", ")}.`, { gate:"dif" })] });
    add("all", "All the lengths that work", `A length that fits exactly is a <b>factor</b>.`, { dur:Math.min(5200, 900 + cf.length * 800), lin:.1, say:cf.length === 1 ? `Only 1 is a factor of both ${a} and ${b}.` : `${listAnd(cf.map(String))} fit both. They are the <b>common factors</b> of ${a} and ${b}.`, w:[SENT(`<span class="fac">Factors of ${a}: ${fa.map(x => b % x ? x : `<b>${x}</b>`).join(", ")}</span>`), SENT(`<span class="fac">Factors of ${b}: ${fb.map(x => a % x ? x : `<b>${x}</b>`).join(", ")}</span>`)] });
    add("hcf", "The longest one", `The <b>highest common factor</b>, or HCF.`, { say:`The longest piece that fits both is ${M(g)}. So <b>${g}</b> is the <b>highest common factor</b> of ${a} and ${b}.`, w:[LINE(`HCF of ${a} and ${b} = ${g}`, { ans:true })] });
    const sh = Math.min(a, b), lg = Math.max(a, b), s = sh / g, l = lg / g;
    if(a !== b && g > 1) add("use", "Count in pieces", `${M(sh)} out of ${M(lg)} is ${FR(sh, lg)}. Now count the pieces.`, { ask:askD(`What fraction of the longer ${C.o} is the shorter one?`, [[FR(s, l), Yes(`${s} pieces out of ${l}. ${sh}/${lg} and ${s}/${l} are the same amount, counted in bigger pieces.`)], [FR(l, s), `That is more than 1. The shorter ${C.o} is less than all of the longer one.`], [FR(s, lg), `That mixes pieces with ${u === "m" ? "metres" : "centimetres"}. Count both ${C.o}s in pieces.`]]), w:[LINE(`${FR(sh, lg)} = ${FR(s, l)}`, { gate:"use" }), SENT(`Dividing the numerator and the denominator by the HCF counts in the biggest pieces.`, { gate:"use" })] });
    else if(g === 1 && a !== b) add("use", "Count in pieces", `Only 1 ${u} pieces fit both.`, { ask:askD(`Can ${FR(sh, lg)} be written with smaller numbers?`, [["No", Yes(`the only piece that fits both is 1 ${u}, so ${FR(sh, lg)} is already as simple as it can be.`)], [`Yes, by dividing both by ${facs(sh)[1]}`, `${facs(sh)[1]} fits ${sh}, but it doesn’t fit ${lg}.`], [`Yes, by dividing both by ${facs(lg)[1]}`, `${facs(lg)[1]} fits ${lg}, but it doesn’t fit ${sh}.`]]), w:[SENT(`${FR(sh, lg)} is in its <b>simplest form</b>.`, { gate:"use" })] });
    add("live", "Explore", `Change the ${C.o}s and the pieces.`, liveD());
  }

  /* ---------------- tab 2: the same amount ---------------- */
  function stepsCut(add, q, R, set){
    const { n, d, k } = q, [N, D] = R.to, t = pick10(n, d, k);
    add("cut", `Cut every part into ${k}`, `Every part is cut into ${k}: the ${n} shaded ${n === 1 ? "one" : "ones"} and the rest.`, { ask:askD(`Cut every part into ${k}. What fraction is shaded now?`, [[FR(N, D), Yes(`${k} times as many parts, and ${k} times as many of them are shaded.`)], [FR(n, D), `The shaded ${n === 1 ? "part is" : "parts are"} cut up too. Count the shaded ones again.`], [FR(n + k, d + k), `Every part turns into ${k}. So there are ${k} <b>times</b> as many, not ${k} more.`]], { ms:1500 }) });
    add("same", "Is it more?", "Look at how much of the bar is shaded.", { ask:askD("Is more of the bar shaded than before?", [["No, the same amount", Yes("cutting the parts up doesn’t change how much is shaded.")], ["Yes, there are more parts", "There are more parts, but each one is smaller."], ["No, it is less now", "Each part is smaller, but there are more of them."]]), w:[LINE(`${FR(n, d)} = ${ops(n, d, k)} = ${FR(N, D)}`, { gate:"same", ans:true })] });
    if(set.what) add("why", "What did we multiply by?", `The top and the bottom were both multiplied by ${k}.`, { ask:askD(`We multiplied by ${FR(k, k)}. What number is that?`, [["1", Yes(`${pN(k, k)} make one whole. Multiplying by 1 changes nothing.`)], [String(k), `${pN(k, k)}: how much of a whole is that?`], ["It depends on the fraction", `${pN(k, k)} always make one whole.`]]), w:[SENT(`${FR(k, k)} = 1, so multiplying the numerator and the denominator by ${k} doesn’t change the amount.`, { gate:"why" })] });
    add("more", "Which one is equal?", `Any number of cuts will do, as long as every part gets the same.`, { ask:askD(`Which of these is also equal to ${FR(n, d)}?`, [[FR(n * t, d * t), Yes(`every part was cut into ${t}.`)], [FR(n + t, d + t), `That adds ${t} to both. Cutting <b>multiplies</b> both by the same number.`], [FR(n * t, d * (t + 1)), `The top was multiplied by ${t} and the bottom by ${t + 1}. Every part has to be cut the same way.`]]), w:[LINE(`${FR(n, d)} = ${FR(n * 2, d * 2)} = ${FR(n * 3, d * 3)} = ${FR(n * t, d * t)} = …`, { gate:"more" })] });
    if(set.tem) addTem2(add, n, d, k);
    add("live", "Explore", "Cut the parts, or join them back together.", liveD());
  }
  const pick10 = (n, d, k) => k === 10 ? 5 : 10;
  function addTem2(add, n, d, k){ add("tem", "A tempting mistake", "Look at the two bars.", { ask:askD(`Someone adds ${k} to the top and the bottom: ${FR(n + k, d + k)}. Is that equal to ${FR(n, d)}?`, [["No, it is more", Yes(`every part that was added is shaded, so more of the bar is shaded.`)], ["Yes, both went up by the same", `Look at the bars. Is the same amount shaded?`], ["No, it is less", `Look at the bars. Which one has more shaded?`]]) }); }
  function stepsJoin(add, q, R, set){
    const { n, d } = q, { g, s, f1, f2, m1 } = R, bad = x => n % x && d % x ? `Neither number goes into ${x}s.` : n % x ? `${d} parts make groups of ${x}. But the ${n} shaded parts don’t: ${n % x} ${n % x === 1 ? "is" : "are"} left over.` : `The ${n} shaded parts make groups of ${x}. But all ${d} parts don’t: ${d % x} ${d % x === 1 ? "is" : "are"} left over.`;
    const X = [...facs(d).filter(x => x > 1 && x < d && n % x), ...facs(n).filter(x => x > 1 && d % x)].sort((x, y) => Math.abs(x - f1) - Math.abs(y - f1) || x - y); for(let x = 2; X.length < 2; x++) if((n % x || d % x) && !X.includes(x)) X.push(x);
    const gp = (x, y) => [[FR(n / x, d / x), Yes(`${n / x} ${n / x === 1 ? "group" : "groups"} shaded out of ${d / x}.`)], [FR(n / x, d), `The parts that aren’t shaded are joined up too. How many groups are there in the whole bar?`], n - x > 0 && (n - x) * d !== n * (d - x) && d - x > 0 ? [FR(n - x, d - x), `Joining makes groups. It doesn’t take ${x} parts away.`] : [FR(n, d / x), `The shaded parts are joined up too. How many shaded groups are there?`]];
    add("grp", "Join the parts up", "The groups must all be the same size, with no group half shaded.", { ask:askD(`Join the parts into bigger equal parts. What size group works?`, [[`Groups of ${f1}`, Yes(`${f1} fits ${n} and it fits ${d}.`)], [`Groups of ${X[0]}`, bad(X[0])], [`Groups of ${X[1]}`, bad(X[1])]], { ms:1500 }) });
    add("j1", "Now count the groups", `Each group of ${f1} is one bigger part.`, { ask:askD("What fraction is shaded now?", gp(f1)), w:[LINE(`${FR(n, d)} = ${ops(n, d, f1, "÷")} = ${FR(m1[0], m1[1])}`, { gate:"j1", ans:f2 === 1 })] });
    if(f2 > 1){
      const [p, r] = m1, w2 = facs(p).concat(facs(r)).filter(x => x > 1 && (p % x || r % x))[0];
      add("j2", "Can we go further?", `Is there a number that fits both ${p} and ${r}?`, { ask:askD(`Can ${FR(p, r)} be joined up again?`, [[`Yes, in groups of ${f2}`, Yes(`${f2} fits ${p} and ${r}.`)], ["No, that is the simplest", `Look for a number that goes into both ${p} and ${r}.`], w2 ? [`Yes, in groups of ${w2}`, `${w2} fits ${p % w2 ? r : p}, but it doesn’t fit ${p % w2 ? p : r}.`] : null], { ms:1500 }), w:[LINE(`${FR(p, r)} = ${ops(p, r, f2, "÷")} = ${FR(s[0], s[1])}`, { gate:"j2", ans:true })] });
      if(set.what) add("once", "All in one go", `${g} is the highest common factor of ${n} and ${d}.`, { dur:2600, lin:.12, say:`Groups of ${f1}, then groups of ${f2}, is the same as groups of ${g}. Use the <b>highest common factor</b>, and it takes one step.`, w:[LINE(`${FR(n, d)} = ${ops(n, d, g, "÷")} = ${FR(s[0], s[1])}`)] });
    }
    add("simp", "The simplest form", "Fewer parts, and the same amount.", { say:`Nothing bigger than 1 fits both ${s[0]} and ${s[1]}. So ${FR(s[0], s[1])} is the <b>simplest form</b> of ${FR(n, d)}.`, w:[SENT("Simplest form: only 1 goes into both the numerator and the denominator.")] });
    if(set.tem) add("tem", "A tempting mistake", "Look at the two bars.", { ask:askD(`Someone takes ${Math.min(n - 1, 2) || 1} from the top and the bottom. Is that the same amount?`, [["No, it is less", Yes("every part that was taken away was a shaded one, so less of the bar is shaded.")], ["Yes, both went down by the same", "Look at the bars. Is the same amount shaded?"], ["No, it is more", "Look at the bars. Which one has more shaded?"]]) });
    add("live", "Explore", "Cut the parts, or join them back together.", liveD());
  }
  function stepsMiss(add, q, R, set){
    const { n, d, D, want } = q, { via, g, b, k, N } = R, [bn, bd] = b;
    if(via) add("j1", "Join them first", `${d} doesn’t go into ${D}.`, { ask:askD(`${pN(d, d).replace(/^\d+ /, "").replace(/^./, c => c.toUpperCase())} can’t be cut into ${partN(D, 2)}. What can we do first?`, [[`Join them up: ${FR(bn, bd)}`, Yes(`${FR(n, d)} is ${FR(bn, bd)}, and ${bd} goes into ${D}.`)], [`Add ${Math.abs(D - d)} to the top and the bottom`, "Adding changes how much is shaded."], [`Nothing: ${partN(D, 2)} won’t work`, `Is there a simpler way to write ${FR(n, d)}?`]]), w:[LINE(`${FR(n, d)} = ${FR(bn, bd)}`, { gate:"j1" })] });
    if(want === "bot"){
      add("k", "How was it cut?", `${bn} shaded ${bn === 1 ? "part" : "parts"} became ${N}.`, { ask:askD(`${bn} ${bn === 1 ? "part has" : "parts have"} become ${N}. How many was each part cut into?`, [[String(k), Yes(`${bn} × ${k} = ${N}.`)], [String(N - bn), `That is how many <b>more</b> there are. How many did <b>each</b> part become?`], [String(N), bn === 1 ? "" : `There are ${N} altogether, from ${bn} parts.`]].filter(z => z[1] || z[0] === String(k)).concat([[String(k + 1), `${bn} × ${k + 1} is ${bn * (k + 1)}.`]]), { ms:1500 }) });
      add("top", "So how many altogether?", `Every part was cut into ${k}.`, { ask:askD(`How many parts are in the whole bar now?`, [[String(D), Yes(`${bd} × ${k} = ${D}.`)], [String(bd + N - bn), `That adds ${N - bn}. Every one of the ${bd} parts was cut into ${k}.`], [String(bd), `The other parts are cut up too.`]]), w:[LINE(`${FR(bn, bd)} = ${ops(bn, bd, k)} = ${FR(N, D)}`, { gate:"top", ans:true })] });
    } else {
      add("k", "How is it cut?", `${bd} parts have to become ${D}.`, { ask:askD(`To make ${D} parts, how many is each ${partN(bd, 1)} cut into?`, [[String(k), Yes(`${bd} × ${k} = ${D}.`)], [String(D - bd), `That is how many <b>more</b> parts there are. How many does <b>each</b> part become?`], [String(k + 1), `${bd} × ${k + 1} is ${bd * (k + 1)}.`]], { ms:1500 }) });
      add("top", "So how many are shaded?", `The shaded ${bn === 1 ? "part is" : "parts are"} cut into ${k} too.`, { ask:askD(`How many of the ${D} parts are shaded?`, [[String(N), Yes(`${bn} × ${k} = ${N}.`)], bn + D - bd < D && bn + D - bd !== N ? [String(bn + D - bd), `That adds ${D - bd}. Every shaded part was cut into ${k}.`] : null, [String(bn), `The shaded ${bn === 1 ? "part is" : "parts are"} cut up too.`], [String(N + 1), `Count them: ${bn} lots of ${k}.`]]), w:[LINE(`${FR(bn, bd)} = ${ops(bn, bd, k)} = ${FR(N, D)}`, { gate:"top", ans:!via })].concat(via ? [LINE(`${FR(n, d)} = ${FR(N, D)}`, { gate:"top", ans:true })] : []) });
    }
    add("done", "The same amount", "Different numbers, and the same length shaded.", { say:`${FR(n, d)} and ${FR(N, D)} are <b>equivalent fractions</b>: two names for the same amount.` });
    if(set.tem) addTem2(add, bn, bd, k);
    add("live", "Explore", "Cut the parts, or join them back together.", liveD());
  }
  function stepsMix(add, q, R, set){
    const { n, d } = q, { w, r, v } = R, ps = partN(d, 2), D = decOf(v), wd = `${w}.${r}`, wd2 = `${w}.${r}${d}`;
    add("whole", "How many wholes?", `${d} ${ps} make one whole.`, { ask:askD(`${pN(n, d)}. How many wholes is that?`, [[r ? `${w}, and some more` : String(w), Yes(`${w} × ${d} = ${w * d}.${r ? ` ${n} is ${r} more than that.` : ""}`)], [r ? `${w + 1}, and some more` : String(w + 1), `${w + 1} wholes would be ${pN((w + 1) * d, d)}.`], [String(n), `${n} is how many ${ps} there are. How many ${ps} make one whole?`]], { ms:1700 }) });
    if(r) add("left", "What is left over?", `The parts are still ${ps}.`, { ask:askD(`${w} ${w === 1 ? "whole" : "wholes"} and what else?`, [[FR(r, d), Yes(`${pN(r, d)}: the parts haven’t changed.`)], [FR(r, n), `There are ${n} parts altogether, but one whole is ${d} of them.`], [FR(d - r, d), `That is how much is <b>missing</b> from the last whole.`], [String(r), `${r} what? The parts are ${ps}.`]], { ms:1300 }), w:[LINE(`${FR(n, d)} = ${mxH(n, d)}`, { gate:"left", ans:true })] });
    add("div", "It is a division", `${FR(n, d)} means ${n} ÷ ${d}.`, { say:`${n} ÷ ${d} is ${w}${r ? `, with ${r} left over. Each one left over is ${an(d)} ${partN(d, 1)}` : " exactly"}.`, w:[SENT(`${n} ÷ ${d} = ${w} remainder ${r}`)] });
    if(set.what && r && (D.s.length < 4 && !D.rep || D.rep.length === 1)) add("dec", "As a decimal", `${w} ${w === 1 ? "whole" : "wholes"}, then ${FR(r, d)} as a decimal.`, { ask:askD(`What is ${mxH(n, d)} as a decimal?`, [[dotH(decT(v)), Yes(`${FR(r, d)} is ${dotH(decT(rat(r, d)))}.`)], [wd, `${wd} is ${w} and ${pN(r, 10)}. These are ${ps}.`], [wd2, `${wd2} is ${w} and ${r}${d} hundredths. ${FR(r, d)} isn’t ${r}${d} hundredths.`]].filter((z, i) => !i || Math.abs(+z[0] - v.v) > 1e-9).concat([[`${w + 1}.${r}`, `It has only ${w} wholes.`]])), w:[LINE(`${mxH(n, d)} = ${dotH(decT(v))}`, { gate:"dec" })] });
    add("live", "Explore", "Change how many parts there are, and how big they are.", liveD());
  }
  function stepsUnmix(add, q, R, set){
    const { w, n, d } = q, { N, W, v } = R, ps = partN(d, 2), M = mxH(N, d);
    if(q.dec){ const t = +R.ds, P = R.p10, g = R.g; add("hund", "Read the decimal", `${decT(v)} is ${w} and some ${partN(P, 2)}.`, { ask:askD(`${decT(v)} is ${w} ${w === 1 ? "whole" : "wholes"} and how much more?`, g > 1 ? [[`${pN(t, P)}, which is ${FR(n, d)}`, Yes(`join the ${partN(P, 2)} up in groups of ${g}.`)], [`${pN(t, P)}, which is ${FR(1, t)}`, `${pN(t, P)} is ${FR(t, P)}. What does ${t} out of ${P} join up to make?`], [`${pN(t, P * 10)}`, `The last digit is in the ${partN(P, 2)} place.`]] : [[`${pN(t, P)}, or ${FR(n, d)}`, Yes(`the last digit is in the ${partN(P, 2)} place.`)], [`${pN(t, P * 10)}`, `The last digit is in the ${partN(P, 2)} place.`], t === 1 ? ["1 more whole", `The 1 after the point is a tenth, not a whole.`] : [`${FR(1, t)}`, `It is ${pN(t, P)}: ${t} parts, each ${an(P)} ${partN(P, 1)}.`]]), w:[LINE(`${decT(v)} = ${w}${FR(t, P)}${g > 1 ? ` = ${M}` : ""}`, { gate:"hund" })] }); }
    add("wh", "Cut up the wholes", `Cut every whole into ${ps}.`, { ask:askD(`How many ${ps} are in ${w} ${w === 1 ? "whole" : "wholes"}?`, [[String(w * d), Yes(w === 1 ? `one whole is ${pN(d, d)}.` : `${w} lots of ${d}.`)], w * d !== w + d ? [String(w + d), w === 1 ? `One whole is ${pN(d, d)}.` : `Each whole is ${d} ${ps}, so it is ${w} lots of ${d}.`] : null, w > 1 ? [String(d), `That is one whole. There are ${w} of them.`] : null, [String(w * d + 1), `Count them on the bar.`], [String(w * d + 2), `Count them on the bar.`]], { ms:1500 }) });
    const bad3 = [`${w}${n}`, d], bad2 = [w * d + n, w * d + d]; add("add", "Count them all", `Now count the other ${pN(n, d)} too.`, { ask:askD(`So ${M} is what fraction?`, [[FR(N, d), Yes(`${w * d} and ${n} more is ${N}.`)], [FR(bad3[0], bad3[1]), `That puts ${w} and ${n} side by side. Count the ${ps}.`], [FR(bad2[0], bad2[1]), `One whole is ${d} parts, not ${bad2[1]}. The parts are still ${ps}.`], [FR(w * d, d), `That is only the ${w === 1 ? "whole" : "wholes"}.`]].filter((z, i) => !i || z[0] !== FR(N, d))), w:[LINE(`${M} = ${FR(`${w} × ${d} + ${n}`, d)} = ${FR(N, d)}`, { gate:"add", ans:true })] });
    if(set.what) add("why", "Why write it like this?", "The same amount, two ways.", { say:`${M} tells you the size: between ${w} and ${w + 1}. ${FR(N, d)} counts equal parts, which is easier to multiply and divide with.` });
    add("live", "Explore", "Change how many parts there are, and how big they are.", liveD());
  }

  /* ---------------- tab 3: which is bigger? ---------------- */
  const thsN = d => partN(d, 2), gapT = z => { const g = under(z); return g > 0 ? `${fr2(z)} is ${pN(g, z[1])} short of 1` : g === 0 ? `${fr2(z)} is exactly 1` : `${fr2(z)} is more than 1`; }, halfT = (a, b) => sideH(a) > 0 && sideH(b) > 0 ? "Both are more than a half." : sideH(a) < 0 && sideH(b) < 0 ? "Both are less than a half." : "";
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function quickQ(q, R){
    const { A, B } = q, W = R.way, T = { bot:"The parts are the same size, so count them", top:"The same number of parts, so compare their size", one:`Each one is ${under(A) === 1 ? "one part" : `${wN(under(A))} parts`} short of 1, so compare what is missing`, half:"One is more than a half, and the other is less", den:"No quick way: make the parts the same size first" };
    if(W !== "one") T.one = "Each one is one part short of 1, so compare what is missing";
    const Y = { bot:`both are in ${thsN(A[1])}.`, top:`${pN(A[0], A[1])} and ${pN(B[0], B[1])}.`, one:`${pN(under(A), A[1])} missing, and ${pN(under(B), B[1])} missing.`, half:sideH(A) * sideH(B) === 0 ? "one of them is exactly a half." : `half of ${A[1]} is ${vs(A[1] / 2)}, and half of ${B[1]} is ${vs(B[1] / 2)}.`, den:`the tops are different, the bottoms are different, and ${under(A) < 0 && under(B) < 0 ? "both are more than 1" : `both are ${sideH(A) > 0 ? "more" : "less"} than a half`}.` };
    if(W === "half" && sideH(A) * sideH(B) === 0) T.half = "One is a half, so compare the other one with a half";
    const N = { bot:`${cap(thsN(A[1]))} and ${thsN(B[1])} are different sizes.`, top:`One has ${pN(A[0], A[1])} and the other has ${pN(B[0], B[1])}.`, one:`${gapT(A)}, and ${gapT(B)}.`, half:halfT(A, B), den:W === "bot" ? `The parts are already the same size.` : W === "top" ? `Both have ${A[0]} parts. Which parts are bigger?` : W === "one" ? "Look at how much is missing from each one." : "Compare each one with a half." };
    const wr = ["top", "half", "one", "bot", "den"].filter(w => w !== W && (w === "den" || !QW[w](A, B))); if(W === "den") wr.sort((x, y) => (x === "bot") - (y === "bot"));
    return askD("Is there a quick way to tell?", [[T[W], Yes(Y[W])], ...shufBy(q, wr, "w").sort((x, y) => (y === "den") - (x === "den")).map(w => [T[w], N[w]])]);
  }
  /* someone's mistake about these two, if one fits them */
  function temQ(q, R){
    const g = R.big, s = R.sml, nothing = why => ["Nothing. That works", why];
    if(R.c === 0) return null;
    if(R.way === "top") return askD(`Someone says ${fr2(s)} is bigger, “because ${s[1]} is bigger than ${g[1]}”. What went wrong?`, [["More parts means smaller parts", Yes(`${thsN(s[1])} are smaller than ${thsN(g[1])}.`)], nothing(`${s[1]} is bigger than ${g[1]}. But is ${an(s[1])} ${partN(s[1], 1)} bigger than ${an(g[1])} ${partN(g[1], 1)}?`), ["They should have looked at the tops", `The tops are both ${s[0]}. The difference is in the bottoms.`]]);
    if(R.way === "one") return askD(`Someone says they are equal, “because each one is ${wN(under(g))} short”. What went wrong?`, [["The missing parts are different sizes", Yes(`${pN(under(g), g[1])} is a smaller gap than ${pN(under(s), s[1])}.`)], nothing(`${pN(under(g), g[1])} and ${pN(under(s), s[1])}: are they the same size?`), ["They counted the missing parts wrong", `${cap(wN(under(g)))} missing from each one is right. What size are they?`]]);
    if(s[0] > g[0] && s[1] > g[1]) return askD(`Someone says ${fr2(s)} is bigger, “because both of its numbers are bigger”. What went wrong?`, [["It has more parts, but they are smaller", Yes(`${pN(s[0], s[1])} is less than ${pN(g[0], g[1])}.`)], nothing(`Look at the bars.`), ["They read the fractions upside down", `${s[0]} is bigger than ${g[0]}, and ${s[1]} is bigger than ${g[1]}. That is true either way up.`]]);
    if(under(s) > 0 && under(g) > under(s)) return askD(`Someone says ${fr2(s)} is bigger, “because it is only ${wN(under(s))} short”. What went wrong?`, [["The parts aren’t the same size, so you can’t just count them", Yes(`${pN(under(s), s[1])} is more than ${pN(under(g), g[1])}.`)], nothing(`${pN(under(s), s[1])}, or ${pN(under(g), g[1])}: which gap is bigger?`), ["They counted the missing parts wrong", `${pN(under(s), s[1])} is missing from ${fr2(s)}. That is right.`]]);
    return null;
  }
  function stepsCmp(add, q, R, set){
    const { A, B } = q, { L, na, nb, c, way } = R, a = fr2(A), b = fr2(B), ans = c ? "ab"[c > 0 ? 0 : 1] : "s", W3 = { a, b, s:"they are the same" };
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA("Which is bigger?", [["a", a], ["b", b], ["s", "They’re the same"]]) });
    add("quick", "Is there a quick way?", "Look at the tops (numerators), the bottoms (denominators), a half and 1.", { ask:quickQ(q, R) });
    const res = c ? `${a} ${sgn(c)} ${b}` : `${a} = ${b}`, tipV = t => ({ tipNow:() => t + verdict("vote", W3, ans) });
    if(way !== "den"){
      const say = { bot:`${pN(Math.max(A[0], B[0]), A[1])} is more than ${pN(Math.min(A[0], B[0]), A[1])}.`, top:`${cap(thsN(R.big[1]))} are bigger than ${thsN(R.sml[1])}. So ${A[0]} of them is more.`, half:`${fr2(R.big)} is ${sideH(R.big) > 0 ? "more than" : "exactly"} a half, and ${fr2(R.sml)} is ${sideH(R.sml) < 0 ? "less" : "exactly a half"}.`, one:`${pN(under(R.big), R.big[1])} is a smaller piece than ${pN(under(R.sml), R.sml[1])}. So ${fr2(R.big)} is closer to 1.` }[way];
      add("see", "See if it works", "", Object.assign({ say, w:[LINE(res, { ans:true }), SENT(say)] }, tipV(way === "one" ? "The bigger gap is the smaller fraction." : way === "half" ? "The line is at a half." : "The same whole, cut two ways.")));
      if(set.what && way !== "bot" && L <= 90) add("sure", "Check it the sure way", `Cut both into ${thsN(L)}.`, { dur:2400, say:`${pN(na, L)} and ${pN(nb, L)}. ${c ? "It agrees" : "The same"}: ${res}.`, w:[R.ka > 1 ? LINE(`${a} = ${FR(na, L)}`) : null, R.kb > 1 ? LINE(`${b} = ${FR(nb, L)}`) : null].filter(Boolean) });
    } else {
      const mx = Math.max(A[1], B[1]), mn = Math.min(A[1], B[1]), pr = A[1] * B[1], badD = x => x % A[1] && x % B[1] ? `You can’t cut ${thsN(A[1])} or ${thsN(B[1])} into ${thsN(x)}.` : `You can’t cut ${thsN(x % A[1] ? A[1] : B[1])} into ${thsN(x)}: ${x % A[1] ? A[1] : B[1]} doesn’t go into ${x}.`;
      const wr = [A[1] + B[1], mx + mn / 2, mx, L - 2, L + 2, mx + 1].filter(x => isInt(x) && x > 1 && (x % A[1] || x % B[1])), al = pr !== L && pr <= 90;
      const ask = askD("To be sure, make the parts the same size. How many equal parts would work for both?", [[String(L), Yes(`${A[1]} and ${B[1]} both go into ${L}. It is the <b>lowest common denominator</b>.`)], al ? [String(pr), `Yes, that works: ${A[1]} × ${B[1]}. ${L} works too, with smaller numbers.`] : [String(wr[1]), badD(wr[1])], [String(wr[0]), badD(wr[0])]]); if(al) ask.also = ["b"];
      add("parts", "Make the parts the same size", `Which number do ${A[1]} and ${B[1]} both go into?`, { ask });
      const both = A[1] !== L && B[1] !== L, one = A[1] === L ? "B" : "A", Z = both || one === "B" ? B : A, nz = both || one === "B" ? nb : na, k = L / Z[1], o = both ? A : null;
      add("to", `Cut into ${thsN(L)}`, `Every ${partN(Z[1], 1)} is cut into ${k}.`, { ask:askD(`${both ? `${a} is ${FR(na, L)}. ` : ""}What is ${fr2(Z)} in ${thsN(L)}?`, [[FR(nz, L), Yes(`${Z[0]} × ${k} = ${nz}.`)], [FR(Z[0], L), `The shaded parts are cut up too: ${Z[0]} lots of ${k}.`], [FR(Z[0] + L - Z[1], L), `That adds ${L - Z[1]} to both. Every part was cut into ${k}, so <b>multiply</b> by ${k}.`]], { ms:1500 }), w:[both ? LINE(`${a} = ${ops(A[0], A[1], R.ka)} = ${FR(na, L)}`, { gate:"to" }) : null, LINE(`${fr2(Z)} = ${ops(Z[0], Z[1], k)} = ${FR(nz, L)}`, { gate:"to" })].filter(Boolean) });
      add("res", "Now compare", "", Object.assign({ say:c ? `The parts are the same size now. ${Math.max(na, nb)} is more than ${Math.min(na, nb)}, so <b>${fr2(R.big)} is bigger</b>, by ${FR(Math.abs(na - nb), L)}.` : `Both are ${FR(na, L)}. They are <b>the same amount</b>.`, w:[LINE(res, { ans:true })] }, tipV("Same-sized parts, so count them.")));
    }
    const tq = set.tem ? temQ(q, R) : null; if(tq) add("tem", "A tempting mistake", "What would you say to them?", { ask:tq });
    add("live", "Explore", "Change either fraction. Can you do the challenge?", liveD());
  }
  function stepsDec(add, q, R, set){
    const { A, B, p, P, na, nb, c, S:Sx, Lg, ns, nl } = R, a = nmH(A), b = nmH(B), pn = thsN(P), ans = c ? "ab"[c > 0 ? 0 : 1] : "s", res = `${a} ${sgn(c)} ${b}`, sm = nmH(Sx), dg = Math.round(Sx.q.v * Math.pow(10, Sx.dp));
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA("Which is bigger?", [["a", a], ["b", b], ["s", "They’re the same"]]) });
    if(Sx.dp < p) add("unit", "Make the parts the same size", `${sm} is ${pN(dg, Math.pow(10, Sx.dp))}. Cut each one into ${Math.pow(10, p - Sx.dp)}.`, { ask:askD(`How many ${pn} are in ${sm}?`, [[String(ns), Yes(`${dg} × ${Math.pow(10, p - Sx.dp)} = ${ns}. So ${sm} = ${Sx.q.v.toFixed(p)}.`)], [String(dg), `That is how many ${thsN(Math.pow(10, Sx.dp))} there are. Each one is ${pN(Math.pow(10, p - Sx.dp), P)}.`], [String(ns * 10), `${pN(P, P)} make a whole. ${sm} is ${pN(ns, P)}.`]], { ms:1500 }), w:[LINE(`${sm} = ${Sx.q.v.toFixed(p)}`, { gate:"unit" })] });
    add("res", "Now compare", "", { say:c ? `${pN(na, P)} and ${pN(nb, P)}. So <b>${c > 0 ? a : b} is bigger</b>.` : `Both are ${pN(na, P)}. They are <b>the same amount</b>.`, tipNow:() => (Sx.dp < p ? "How long a decimal is doesn’t tell you how big it is." : "The parts are the same size, so count them.") + verdict("vote", { a, b, s:"they are the same" }, ans), w:[SENT(`${pN(na, P)} and ${pN(nb, P)}`), LINE(res, { ans:true })] });
    if(set.tem && c && Sx.dp < p){
      const lo = c > 0 ? B : A, hi = c > 0 ? A : B, long = lo.dp > hi.dp, ds = z => String(+z.s.split(".")[1]);
      if(long && +ds(lo) > +ds(hi)) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${nmH(lo)} is bigger, “because ${ds(lo)} is bigger than ${ds(hi)}”. What went wrong?`, [["The digits count different-sized parts", Yes(`${ds(lo)} ${thsN(Math.pow(10, lo.dp))}, but ${ds(hi)} ${partN(Math.pow(10, hi.dp), +ds(hi))}.`)], ["Nothing. That works", `${ds(lo)} what? And ${ds(hi)} what?`], ["They should count the digits", `${nmH(lo)} has more digits. That doesn’t make it bigger.`]]) });
      else if(!long) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${nmH(lo)} is bigger, “because ${thsN(Math.pow(10, lo.dp))} are bigger than ${thsN(Math.pow(10, hi.dp))}”. What went wrong?`, [["Count how many there are, not just their size", Yes(`${pN(Math.round(hi.q.v * Math.pow(10, hi.dp)), Math.pow(10, hi.dp))} can be more than ${pN(Math.round(lo.q.v * Math.pow(10, lo.dp)), Math.pow(10, lo.dp))}.`)], ["Nothing. That works", `One ${partN(Math.pow(10, lo.dp), 1)} is bigger than one ${partN(Math.pow(10, hi.dp), 1)}. But how many are there of each?`], ["They should always choose the longer one", "Longer doesn’t mean bigger either. Make the parts the same size."]]) });
    }
    add("live", "Explore", "Change either number. Can you do the challenge?", liveD());
  }
  function stepsBtw(add, q, R, set){
    const { n, d, dec } = q, X = (a, b) => nmH(R.lab(a, b)), k = dec ? 10 : 2, m = dec ? 5 : 1, un = dec ? thsN(d) : thsN(d), nx = thsN(d * k);
    add("vote", "Decide first", `${n + 1} comes straight after ${n}.`, { ask:holdA(`Is there a ${dec ? "decimal" : "fraction"} between ${X(n, d)} and ${X(n + 1, d)}?`, [["y", "Yes, lots"], ["o", "Yes, just one"], ["n", `No, ${n + 1} comes straight after ${n}`]]) });
    add("mid", `Cut the ${un} up`, `Cut every ${partN(d, 1)} into ${k}.`, { ask:askD(`${X(n, d)} is ${X(n * k, d * k)} and ${X(n + 1, d)} is ${X((n + 1) * k, d * k)}. Which of these is between them?`, [[X(n * k + m, d * k), Yes(`${n * k + m} is between ${n * k} and ${(n + 1) * k}.`)], dec ? [X(m, d * k), `That is only ${pN(m, d * k)}.`] : [X(n * k + m, d), `That is ${pN(n * k + m, d)}, and ${n + 1} is already the end.`], [X(n * k - 1, d * k), `${n * k - 1} is less than ${n * k}.`]], { ms:1700 }), w:[LINE(`${X(n * k, d * k)} &lt; ${X(n * k + m, d * k)} &lt; ${X((n + 1) * k, d * k)}`, { gate:"mid" })] });
    add("more", "Cut them smaller", `Now every ${partN(d, 1)} is cut into ${dec ? 100 : 10}.`, { dur:2200, say:dec ? `Cut into 100, there are 99 decimals between them.` : `Cut into 10, there are 9 fractions between them. Cut into 100, there are 99.`, w:[SENT(`Cut into 10: 9 between them. Cut into 100: 99 between them.`)] });
    add("no", "Is there a next one?", "", { say:`However close two numbers are, you can cut smaller and find more in between. So there is <b>no next ${dec ? "decimal" : "fraction"}</b>.`, tipNow:() => "Counting on works for whole numbers. It doesn’t work here." + verdict("vote", { y:"yes, lots", o:"just one", n:"no" }, "y"), w:[SENT(`There are always more numbers between ${X(n, d)} and ${X(n + 1, d)}.`, { ans:true })] });
    add("live", "Explore", "Cut the gap smaller and smaller.", liveD());
  }

  /* ---------------- tab 4: put them in order ---------------- */
  /* a decimal long enough to compare: 0.333… or 0.330 */
  const longD = (x, dp) => { const D = decOf(x.q); return D.rep ? `${D.neg ? MINUS : ""}${D.w}.${(D.s + D.rep.repeat(12)).slice(0, dp)}…` : `${D.neg ? MINUS : ""}${D.w}.${D.s.padEnd(dp, "0")}`; };
  function convQ(x){
    const s = x.q.v < 0 ? MINUS : "", right = dotH(decT(x.q)), v = x.q.v, W = []; let y;
    if(x.k === "f" || x.k === "m"){
      const n = Math.abs(x.n), d = x.d, w = x.k === "m" ? x.w : 0; y = `${n} ÷ ${d}${w ? `, and ${w} more` : ""}.`; if(x.k === "f" && s) y = `${n} ÷ ${d}, and it is below zero.`;
      if(w) W.push([`${s}${w}.${n}${d}`, `The digits of a fraction don’t become the digits of the decimal. What is ${FR(n, d)}?`], [`${s}${w}.${n}`, `.${n} is ${pN(n, 10)}. ${FR(n, d)} is ${n} ÷ ${d}.`]); else W.push([`${s}${n}.${d}`, `${FR(n, d)} is ${n} <b>divided by</b> ${d}. The line isn’t a decimal point.`], [`${s}0.${n}${d}`, `That is ${pN(+`${n}${d}`, Math.pow(10, `${n}${d}`.length))}. ${FR(n, d)} is ${n} ÷ ${d}.`], [`${s}0.${d}`, `Divide: ${n} ÷ ${d}.`]);
      W.push([dotH(decT(rat(x.q.n * 10, x.q.d))), `Is ${nmH(x)} that big?`]);
    } else if(x.k === "p"){ const p = Math.abs(v * 100); y = `% means out of 100, so ${x.s} ÷ 100.`; W.push([decT(rat(x.q.n * 10, x.q.d)), `That is ${pctT(rat(x.q.n * 10, x.q.d))}. % means out of <b>100</b>.`], [decT(rat(x.q.n, x.q.d * 10)), `That is ${pctT(rat(x.q.n, x.q.d * 10))}.`], [`${s}${x.s}`, `${x.s} would be ${x.s} wholes. % means out of 100.`]); }
    else { y = ""; W.push([dotH(decT(rat(x.q.n * 10, x.q.d))), ""]); }
    const val = h => +noDot(String(h).replace(/<[^>]+>/g, "").replace(MINUS, "-"));
    return askD(`Write them all the same way. What is ${nmH(x)} as a decimal?`, [[right, Yes(y)], ...W.filter(z => z[0] !== right && Math.abs(val(z[0]) - v) > 1e-9)]);
  }
  function stepsOrd(add, q, R, set){
    const { X, o, pair, eq, cx } = R, H = i => nmH(X[i]), dp = 3;
    add("place", "Where do they go?", "Drag each card to where you think it belongs.", { dur:700, hands:true, sideKey:"place", side:() => placeCard() });
    if(X[cx].k !== "d") add("same", "Write them the same way", "As decimals, they are all counted in the same way.", { ask:convQ(X[cx]), w:[LINE(cmpT([["card", ""], ["decimal", "cTimes"]], [...X.keys()].map(i => [H(i), dotH(decT(X[i].q))]), cx), { tab:true, gate:"same" })] });
    if(pair){
      const [i, j] = pair, c = cmpQ(X[i].q, X[j].q), hi = c > 0 ? i : j, lo = c > 0 ? j : i, L = z => longD(X[z], dp);
      if(q.neg) add("close", "Below zero", "Which one is further right on the line?", { ask:askD(`Which is bigger, ${H(i)} or ${H(j)}?`, [[H(hi), Yes(`it is closer to zero, so it is further right. ${L(hi).replace(/0+$/, "")} is more than ${L(lo).replace(/0+$/, "")}.`)], [H(lo), `It is further from zero. Below zero, that makes it <b>smaller</b>.`], ["They’re the same", `As decimals they are ${dotH(decT(X[i].q))} and ${dotH(decT(X[j].q))}.`]], { ms:1500 }), w:[LINE(`${H(lo)} &lt; ${H(hi)}`, { gate:"close" })] });
      else { const s = q.zoom[0] < 0; add("close", "Too close to see", "Zoom in on the line.", { ask:askD(`Which is bigger, ${H(i)} or ${H(j)}?`, [[H(hi), Yes(`${L(hi)} is more than ${L(lo)}.${s ? " It is closer to zero." : ""}`)], [H(lo), `As decimals: ${H(lo)} is ${L(lo)} and ${H(hi)} is ${L(hi)}.`], ["They’re the same", `They are close. But one is ${L(lo)} and the other is ${L(hi)}.`]], { ms:2000 }), w:[LINE(`${L(lo)} &lt; ${L(hi)}`, { gate:"close" })] }); }
    } else if(eq){ const [i, j] = eq, rp = !!decOf(X[i].q).rep, Dt = z => dotH(decT(X[z].q)); add("close", "Too close to see", "Zoom in on the line.", { ask:askD(`Which is bigger, ${H(i)} or ${H(j)}?`, [["They’re the same", Yes(rp ? `${H(i)} is ${longD(X[i], 5)} for ever, and that is ${H(j)}. One number, written two ways.` : `both are ${Dt(i)}. One number, written two ways.`)], [H(i), rp ? `Divide: ${Math.abs(X[i].n)} ÷ ${X[i].d} = ${longD(X[i], 5)}` : `As decimals they are ${Dt(i)} and ${Dt(j)}.`], [H(j), rp ? X[j].k === "r" ? `The dot means the digits go on for ever: ${longD(X[j], 5)}` : `Write ${H(i)} as a decimal: ${longD(X[i], 5)}` : `As decimals they are ${Dt(i)} and ${Dt(j)}.`]], { ms:2000 }), w:[LINE(`${H(i)} = ${H(j)}`, { gate:"close" })] }); }
    const ch = o.map((i, t) => (t ? eqQ(X[o[t - 1]].q, X[i].q) ? " = " : " &lt; " : "") + H(i));
    add("ord", "In order", "Smallest on the left, biggest on the right.", { dur:2200, say:"From smallest to biggest. How close were your cards?", w:[SENT(`<span class="numL">${ch.map(x => `<span class="nw">${x}</span>`).join(" ")}</span>`, { ans:true })] });
    add("live", "Explore", "Drag the pointer. Zoom in to see between the cards.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */

  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k); ({ hcf:pHcf, cut:pCut, join:pJoin, miss:pMiss, mix:pMix, unmix:pMix, cmp:pCmp, dec:pDec, btw:pBtw, ord:pOrd })[q.kind](sp, k, b); return sp; }

  /* ---------------- tab 1: two ropes, and pieces along them ---------------- */
  const votedR = () => { const v = S.votes.fit; return v == null ? null : S.R.fit["abc".indexOf(v)]; };
  function pHcf(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k), T = isS(k, "try") ? tryOf() : null, a = L ? L.a : q.a, d = L ? L.b : q.b, u = Math.min(G.u, b.h / 16.4), x0 = b.x + G.u * .9, s = (b.w - G.u * 1.8) / Math.max(a, d), hr = u * 1.5, hd = u * 2.2, top = b.y + Math.max(0, (b.h - 16.2 * u) * .4), Y = [top + u * 1.4, top + u * 8.1], U = R.C.u, N = [a, d], C = [COL.start, COL.step], F = ["#dbeafe", "#ffedd5"];
    let r = null, t = 1, tag = "";
    if(L) r = L.r; else if(T) r = T.r; else if(isS(k, "fit")){ r = votedR(); t = rv(k, "fit"); } else if(atS(k, "fit")){ r = isS(k, "dif") ? R.fit[0] : R.g; if(isS(k, "all")){ const n = R.cf.length, i = Math.min(n - 1, Math.floor(G.e * n * .999)); r = R.cf[i]; } }
    N.forEach((v, i) => {
      const y = Y[i], w = v * s; capS(sp, "nm" + i, x0, y - u * .45, `${vs(Math.round(v))} ${U}`, { a:"start", fs:u * 1.05, c:C[i] });
      sp.push(rawS("rp" + i, `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hr)}" rx="${f1(hr * .32)}" fill="${F[i]}" stroke="${C[i]}" stroke-width="2.4"/>`, { z:1 }));
      if(r) { const key = `rd${i}_${r}`, z = rodS(sp, key, { x:x0, y:y + hr + u * .35, s, h:hd }, v, r, { t }); if(t >= 1 && (z.left > 0 || z.n) && !(isS(k, "dif") && v === Math.max(a, d))) capS(sp, "ct" + i + "_" + r, x0 + w, y - u * .45, z.left ? `${z.n} ${z.n === 1 ? "piece" : "pieces"}, ${vs(z.left)} ${U} left` : `${z.n} ${z.n === 1 ? "piece" : "pieces"}`, { a:"end", c:z.left ? COL.red : COL.tealD, o:w > txW(`${v} ${U}  12 pieces, 12 ${U} left`, u, "ui") ? 1 : 0 }); }
    });
    if(r && t >= 1 && !G.card) capS(sp, "len", x0, top + 14.1 * u, `Pieces ${vs(r)} ${U} long`, { a:"start", c:COL.tealD, fs:u * 1.05 });
    if(isS(k, "dif")){ const lo = Math.min(a, d), hi = Math.max(a, d), i = d > a ? 1 : 0, y = Y[i], xa = x0 + lo * s, xb = x0 + hi * s; sp.push(rawS("df", `<path d="M${f1(xa)} ${f1(Y[0])}V${f1(Y[1] + hr + hd + u)}" stroke="${COL.unk}" stroke-width="2" stroke-dasharray="6 5"/><rect x="${f1(xa)}" y="${f1(y - 2)}" width="${f1(xb - xa)}" height="${f1(hr + hd + u * .35 + 4)}" fill="${COL.unk}" opacity=".13"/>`, { z:2 })); capS(sp, "dft", xb, y + hr + hd + u * 1.5, `${hi - lo} ${U} more`, { a:"end", c:COL.unk, fs:u }); }
    const uy = top + 14.4 * u; if(IDX.use != null && atS(k, "use") && !L && R.g > 1){ const lo = Math.min(a, d), hi = Math.max(a, d); sumS(sp, "sm", b.x + b.w * .62, uy, [["f", lo, hi, COL.ink], ["t", "=", COL.muted, 0], ["f", lo / R.g, hi / R.g, COL.ans, 0]], u * 1.5, rv(k, "use")); }
  }

  /* ---------------- tab 2: one bar ---------------- */
  function barF(b, top, sumH){ const u = G.u, h = Math.min(u * 6.6, Math.max(u * 2.6, (b.h - (top + sumH) * u))), tot = (top + sumH) * u + h; return { x:b.x + u * .6, w:b.w - u * 1.2, h, y:b.y + top * u + Math.max(0, (b.h - tot) * .38) }; }
  function sameLive(sp, L, b){
    const u = G.u, F = barF(b, 2.4, 6), lab = L.mk; wholeS(sp, F); const t = L.t == null ? 1 : L.t;
    if(lab && t < 1 && lab[0] === "cut") barP(sp, "bar", F, { n:lab[1], d:lab[2], m:lab[3], mt:t }); else if(lab && t < 1) barP(sp, "bar", F, { n:lab[1], d:lab[2], g:lab[3], gt:t }); else barP(sp, "bar", F, { n:L.n, d:L.d });
    fracS(sp, "sm", b.x + b.w / 2, F.y + F.h + u * 3, L.n, L.d, { fs:u * 2.1, c:COL.start });
  }
  /* a tempting mistake: the two bars, one under the other */
  function pTem(sp, b, A, B){ const u = G.u, Z = rows2(b, 1, { lab:3.4, bot:1.4 }); wholeS(sp, { x:Z.x, y:Z.y[0], w:Z.w }); [A, B].forEach((z, i) => { barP(sp, "tm" + i, { x:Z.x, y:Z.y[i], w:Z.w, h:Z.h }, { n:z[0], d:z[1], c:i ? COL.step : COL.start, f:i ? F_B : F_A }); fracS(sp, "tl" + i, Z.xl, Z.y[i] + Z.h / 2, z[0], z[1], { fs:u * 1.4, c:i ? COL.step : COL.start }); }); const x = Z.x + Z.w * A[0] / A[1]; sp.push(lnS("tal", [x, Z.y[0] + Z.h], [x, Z.yb], COL.unk, { sw:2.4, dash:"6 5", z:2 })); }
  function pCut(sp, k, b){
    const L = liveAt(k); if(L) return sameLive(sp, L, b);
    const q = S.q, u = G.u, [N, D] = S.R.to, F = barF(b, 2.4, 6), t = pick10(q.n, q.d, q.k), mo = rv(k, "more") > 0; if(isS(k, "tem")) return pTem(sp, b, [q.n, q.d], [q.n + q.k, q.d + q.k]); wholeS(sp, F);
    barP(sp, "bar", F, { n:q.n, d:q.d, m:mo ? t : q.k, mt:mo ? rv(k, "more") : rv(k, "cut") });
    const yS = F.y + F.h + u * 3, fs = u * 1.9, Z = [["f", q.n, q.d, COL.start], ["t", "=", COL.muted, 0], ["f", N, D, COL.times, 0]]; if(IDX.more != null) Z.push(["t", "=", COL.muted, 1], ["f", q.n * t, q.d * t, COL.times, 1]);
    sumS(sp, "sm", b.x + b.w / 2, yS, Z, fs, G.card ? 0 : rv(k, "cut") + (atS(k, "more") ? rv(k, "more") : 0));
  }
  function pJoin(sp, k, b){
    const L = liveAt(k); if(L) return sameLive(sp, L, b);
    const q = S.q, R = S.R, u = G.u, F = barF(b, 2.4, 6), x = Math.min(q.n - 1, 2) || 1; if(isS(k, "tem")) return pTem(sp, b, [q.n, q.d], [q.n - x, q.d - x]); wholeS(sp, F);
    if(isS(k, "once")){ const e = seg(G.e, .2, .85); barP(sp, "bar", F, { n:q.n, d:q.d, g:R.g, gt:G.e < .02 ? 0 : e }); }
    else if(R.f2 > 1 && k >= IDX.j2) barP(sp, "bar", F, { n:R.m1[0], d:R.m1[1], g:R.f2, gt:rv(k, "j2") });
    else barP(sp, "bar", F, { n:q.n, d:q.d, g:R.f1, gt:k < IDX.grp ? 0 : Math.max(rv(k, "grp") * (S.votes.grp === "a" || k > IDX.grp ? .72 : 0), k >= IDX.j1 ? .72 + .28 * rv(k, "j1") : 0) });
    const fs = u * 1.9, Z = [["f", q.n, q.d, COL.start], ["t", "=", COL.muted, 0], ["f", R.m1[0], R.m1[1], R.f2 === 1 ? COL.ans : COL.times, 0]]; if(R.f2 > 1) Z.push(["t", "=", COL.muted, 1], ["f", R.s[0], R.s[1], COL.ans, 1]);
    const yS = F.y + F.h + u * 3; sumS(sp, "sm", b.x + b.w / 2, yS, Z, fs, G.card ? 0 : rv(k, "j1") + (R.f2 > 1 ? rv(k, "j2") : 0));
  }
  /* two bars, one under the other, with their numbers at the side */
  function rows2(b, W, o){ o = o || {}; const u = G.u, lab = (o.lab || 3) * u, top = (o.top == null ? 2.2 : o.top) * u, bot = (o.bot == null ? 5 : o.bot) * u, gap = (o.gap || 1.7) * u, h = clamp((b.h - top - bot - gap) / 2, u * 2, u * 5.2), tot = top + bot + gap + 2 * h, y = b.y + top + Math.max(0, (b.h - tot) * .4), w = (b.w - lab - u * .8) / W; return { x:b.x + lab, w, h, xl:b.x + lab / 2 - u * .1, y:[y, y + h + gap], yb:y + 2 * h + gap }; }
  function pMiss(sp, k, b){
    const L = liveAt(k); if(L) return sameLive(sp, L, b);
    const q = S.q, R = S.R, u = G.u; if(isS(k, "tem")) return pTem(sp, b, R.b, [R.b[0] + R.k, R.b[1] + R.k]);
    const Z = rows2(b, 1, { lab:3.4, bot:2.4 }), F1 = { x:Z.x, y:Z.y[0], w:Z.w, h:Z.h }, F2 = Object.assign({}, F1, { y:Z.y[1] }), j = R.via ? rv(k, "j1") : 1, c = rv(k, "k"), t = rv(k, "top"), bot = q.want === "bot"; wholeS(sp, F1);
    if(R.via && j < 1) barP(sp, "b1", F1, { n:q.n, d:q.d, g:R.g, gt:j }); else barP(sp, "b1", F1, { n:R.b[0], d:R.b[1] });
    if(R.via){ fracS(sp, "l0", Z.xl, F1.y + F1.h / 2, q.n, q.d, { fs:u * 1.4, c:COL.start, o:1 - seg(j, 0, .5) }); fracS(sp, "l1", Z.xl, F1.y + F1.h / 2, R.b[0], R.b[1], { fs:u * 1.4, c:COL.start, o:seg(j, .5, 1) }); } else fracS(sp, "l1", Z.xl, F1.y + F1.h / 2, R.b[0], R.b[1], { fs:u * 1.4, c:COL.start });
    barP(sp, "b2", F2, { n:R.b[0], d:R.b[1], cut:seg(c, 0, .4), m:R.k, mt:seg(c, .3, 1), show:bot ? 1 : t, c:COL.times, f:"#ddd6fe" });
    const Q = (n, d, o, key, un) => { const y = F2.y + F2.h / 2; fracS(sp, key, Z.xl, y, n, d, { fs:u * 1.4, c:o < 1 && un ? COL.unk : COL.times, o }); };
    if(t < 1) { const y = F2.y + F2.h / 2, fs = u * 1.4, o = 1 - seg(t, 0, .5), N = bot ? String(R.N) : "?", D = bot ? "?" : String(q.D), w = Math.max(txW(N, fs), txW(D, fs)) + fs * .3; sp.push(txS("un", Z.xl, y - fs * .28, N, { fs, c:bot ? COL.times : COL.unk, fix:true, own:true, o }), txS("ud", Z.xl, y + fs * .98, D, { fs, c:bot ? COL.unk : COL.times, fix:true, own:true, o }), lnS("ul", [Z.xl - w / 2, y], [Z.xl + w / 2, y], COL.times, { sw:2, o })); }
    if(t > .5) Q(R.N, q.D, seg(t, .5, 1), "l2");
    const x = F1.x + F1.w * R.b[0] / R.b[1], o = bot ? 1 : t; if(o > .02 && !G.card) sp.push(lnS("al", [x, F1.y + F1.h], [x, F2.y], COL.ans, { sw:2.4, dash:"6 5", o }));
  }
  /* wholes side by side: N parts of 1/d. t how far apart the wholes have moved, cut how much of the cuts */
  function wholes(sp, F, N, d, t, o){
    const W = Math.ceil(N / d - 1e-9), g = o.g; if(t < .01){ barP(sp, "strip", F, { n:N, d, W:N / d, flat:true }); return i => F.x + i * F.w; } for(let i = 0; i < W; i++){ const n = Math.min(d, N - i * d), x = F.x + i * (F.w + g * t), Fi = { x, y:F.y, w:F.w, h:F.h }, full = n === d; if(full) barP(sp, "w" + i, Fi, { n, d, cut:o.cut == null ? 1 : o.cut }); else { if(t > 0) barP(sp, "w" + i, Fi, { n, d, o:t }); if(t < 1) barP(sp, "wp" + i, Fi, { n, d, W:n / d, o:1 - seg(t, .5, 1) }); } }
    return i => F.x + i * (F.w + g * t);
  }
  function pMix(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), un = q.kind === "unmix", d = L ? L.d : q.d, N = L ? L.n : un ? R.N : q.n, W = Math.max(1, Math.ceil(N / d - 1e-9)), w = Math.floor(N / d), r = N % d, g = u * .9, t = L || un ? 1 : rv(k, "whole"), Fw = (b.w - u * 1.2 - g * (W - 1)) / W, F = Object.assign(barF(b, 2.4, 6), { w:Math.min(Fw, b.w * .46) });
    F.x = b.x + (b.w - (F.w * W + g * (W - 1))) / 2; F.h = Math.min(F.h, Math.max(u * 2.6, F.w * .8)); const X = wholes(sp, F, N, d, t, { g, cut:un && !L ? rv(k, "wh") : 1 });
    if(un && q.dec && !L && k <= IDX.hund){ const j = rv(k, "hund"); if(j < 1){ sp.splice(sp.findIndex(s => s.k === "w" + (W - 1)), 1); barP(sp, "wh_", { x:X(W - 1), y:F.y, w:F.w, h:F.h }, { n:+R.ds, d:R.p10, g:R.g, gt:j }); } }
    for(let i = 0; i < W; i++){ const full = i < w, o = un || L ? 1 : full ? t : rv(k, "left"), cn = un && !L ? rv(k, "wh") : 0, x = X(i) + F.w / 2; if(full){ capS(sp, "n" + i, x, F.y - u * .55, "1", { fs:u * 1.15, c:COL.ink, o:o * (1 - cn) }); if(un && !L) capS(sp, "c" + i, x, F.y - u * .55, `${d} parts`, { fs:u * .9, c:COL.times, o:cn * (F.w > u * 3.6 ? 1 : 0) }); } else if(!(un && q.dec && !L && (k < IDX.hund || rv(k, "hund") < 1))) fracS(sp, "nl", x, F.y - u * 1.35, r, d, { fs:u * .95, c:COL.ink, o }); }
    const y = F.y + F.h + u * 3, fs = u * 1.9, FNN = ["f", N, d, COL.start], M = r ? ["x", MN(w, r, d), COL.ans, 0] : ["x", DN(String(w)), COL.ans, 0]; if(!w && r) M[1] = FN(r, d);
    if(L) sumS(sp, "sm", b.x + b.w / 2, y, w ? [FNN, ["t", "=", COL.muted], M] : [FNN], fs, 9);
    else if(un){ const a = rv(k, "add"), z = q.dec ? rv(k, "hund") : 1, D = ["x", DN(decT(R.v)), COL.ink]; sumS(sp, "sm", b.x + b.w / 2, y, [...(q.dec ? [D, ["t", "=", COL.muted, 0]] : []), ["x", MN(q.w, q.n, q.d), COL.start, q.dec ? 0 : null], ["t", "=", COL.muted, 1], ["f", N, d, COL.ans, 1]], fs, z + a); }
    else sumS(sp, "sm", b.x + b.w / 2, y, [FNN, ["t", "=", COL.muted, 0], M].concat(IDX.dec != null ? [["t", "=", COL.muted, 1], ["x", decOf(R.v).rep ? RN(`${w}.${decOf(R.v).s}`, decOf(R.v).rep) : DN(decT(R.v)), COL.ans, 1]] : []), fs, r ? rv(k, "left") + (IDX.dec != null ? rv(k, "dec") : 0) : rv(k, "whole"));
  }

  /* ---------------- tab 3: two bars ---------------- */
  function pCmp(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), A = L ? L.A : q.A, B = L ? L.B : q.B, D = lcm(A[1], B[1]), W = L ? Math.max(1, Math.ceil(Math.max(A[0] / A[1], B[0] / B[1]) - 1e-9)) : R.W, way = L ? "" : R.way, Z = rows2(b, W, { lab:3.2 }), c = Math.sign(A[0] * B[1] - B[0] * A[1]);
    const shown = G.card ? 0 : L ? 1 : way !== "den" ? pg(k, "see", 0, .8) : k > IDX.quick ? k === IDX.parts ? seg(G.e, 0, .9) : 1 : 0;
    const cut = L ? L.same ? 1 : 0 : IDX.sure != null ? pg(k, "sure", .1, .8) : IDX.to != null && k >= IDX.to ? 1 : 0, cz = z => { if(L || IDX.to == null) return cut; const both = A[1] !== R.L && B[1] !== R.L, last = both || A[1] === R.L ? B : A; return k < IDX.to ? 0 : z === last ? rv(k, "to") : both ? pg(k, "to", 0, .8) : 0; }, tm = isS(k, "tem") && R.way !== "one" ? 0 : 1;
    [A, B].forEach((z, i) => {
      const F = { x:Z.x, y:Z.y[i], w:Z.w, h:Z.h }, C = i ? COL.step : COL.start, f = i ? F_B : F_A, m = D / z[1], mt = cz(z) * (isS(k, "tem") ? 0 : 1), hat = (way === "one" && shown > 0) ? [z[0] / z[1], 1, COL.unk] : null;
      barP(sp, "b" + i, F, { n:z[0], d:z[1], W, show:shown, cut:shown, c:C, f, m:m > 1 && mt > .01 ? m : 1, mt, hat:hat && shown >= 1 ? hat : null });
      fracS(sp, "l" + i, Z.xl, F.y + F.h / 2, z[0], z[1], { fs:u * 1.5, c:C });
      if(mt > .3 && m >= 1 && !L) capS(sp, "p" + i, F.x, F.y - u * .4, `${z[0] * m} ${partN(D, z[0] * m)}`, { a:"start", c:COL.times, o:seg(mt, .5, 1) });
      if(L && L.same) capS(sp, "p" + i, F.x, F.y - u * .4, `${z[0] * m} ${partN(D, z[0] * m)}`, { a:"start", c:COL.times });
    });
    if(way === "half" && shown > 0){ const x = Z.x + Z.w / 2; sp.push(lnS("hf", [x, Z.y[0] - u * .5], [x, Z.yb + u * .4], COL.unk, { sw:2.6, dash:"7 5", o:shown, z:2 })); capS(sp, "hft", x, Z.y[0] - u * .8, "a half", { c:COL.unk, o:shown }); }
    if(!(way === "half" && shown > 0) && W === 1 && !(cut > .01) && !(IDX.to != null && k >= IDX.to)) wholeS(sp, { x:Z.x, y:Z.y[0], w:Z.w });
    else if(W > 1){ for(let i = 0; i <= W; i++) capS(sp, "wn" + i, Z.x + i * Z.w, Z.yb + u * 1.2, String(i), { fs:u * .9, o:shown }); }
    const done = L ? 1 : way !== "den" ? pg(k, "see", .5, 1) : pg(k, "res", .2, .9), y = Z.yb + u * (W > 1 ? 3.7 : 2.9); sumS(sp, "sm", Z.x + Z.w * W / 2, y, [["f", A[0], A[1], COL.start], ["t", done >= .5 ? sgT(c) : " ? ", done >= .5 ? COL.ans : COL.unk], ["f", B[0], B[1], COL.step]], u * 1.7, 9);
  }
  function pDec(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), X = L ? [DN(L.A), DN(L.B)] : [R.A, R.B], p = Math.max(X[0].dp, X[1].dp), W = Math.max(1, Math.ceil(Math.max(X[0].q.v, X[1].q.v) - 1e-9)), Z = rows2(b, W, { lab:4.6 }), c = cmpQ(X[0].q, X[1].q), P = Math.pow(10, p);
    const shown = G.card ? 0 : L ? 1 : k > IDX.vote ? k === IDX.vote + 1 ? seg(G.e, 0, .9) : 1 : 0;
    X.forEach((x, i) => {
      const F = { x:Z.x, y:Z.y[i], w:Z.w, h:Z.h }, C = i ? COL.step : COL.start, f = i ? F_B : F_A, short = !L && IDX.unit != null && (R.sh === "A") === (i === 0), h = L ? x.dp > 1 || L.same ? 1 : 0 : x.dp > 1 ? shown : short ? rv(k, "unit") : 0;
      barP(sp, "b" + i, F, { n:x.q.v * 10, d:10, W, show:shown, cut:shown, c:C, f, m:h > .01 && p > 1 ? 10 : 1, mt:h });
      nmS(sp, "l" + i, Z.x - u * 2.35, F.y + F.h / 2, x, { fs:u * Math.min(1.7, 7.4 / Math.max(3.8, x.s.length + .4)), c:C });
      const now = !short || rv(k, "unit") >= 1 || L && L.same, dg = short && !now ? [Math.round(x.q.v * Math.pow(10, x.dp)), Math.pow(10, x.dp)] : L && !L.same ? [Math.round(x.q.v * Math.pow(10, x.dp)), Math.pow(10, x.dp)] : [Math.round(x.q.v * P), P];
      if(shown > .5 && x.q.v > 0) capS(sp, "p" + i, F.x, F.y - u * .4, `${dg[0]} ${partN(dg[1], dg[0])}`, { a:"start", c:COL.times, o:seg(shown, .5, 1) });
    });
    if(W > 1) for(let i = 0; i <= W; i++) capS(sp, "wn" + i, Z.x + i * Z.w, Z.yb + u * 1.2, String(i), { fs:u * .9, o:shown });
    const done = L ? 1 : pg(k, "res", .2, .9); sumS(sp, "sm", Z.x + Z.w * W / 2, Z.yb + u * (W > 1 ? 3.3 : 2.9), [["x", X[0], COL.start], ["t", done >= .5 ? sgT(c) : " ? ", done >= .5 ? COL.ans : COL.unk], ["x", X[1], COL.step]], u * 1.6, 9);
  }
  /* the gap between two neighbours, on a line */
  function pBtw(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), dec = !!q.dec, n = L ? L.n : q.n, d = L ? L.d : q.d, kk = L ? L.k : dec ? 10 : 2, y = b.y + b.h * .5, F = nlF(b.x + u * 1.6, b.x + b.w - u * 1.6, y, n - .35, n + 1.35), t = L ? L.t == null ? 1 : L.t : rv(k, "mid"), mo = L ? 0 : pg(k, "more", .1, .8), lab = (key, v, a, z, o) => nmS(sp, key, F.X(v), y + u * (dec ? 1.9 : 2.5), R.lab(a, z), Object.assign({ fs:u * (dec ? 1.25 : 1.5) }, o));
    nlS(sp, "ln", F, { big:[], small:0 }); [0, 1].forEach(i => { const x = F.X(n + i); sp.push(lnS("e" + i, [x, y - u * 1.2], [x, y + u * 1.2], i ? COL.step : COL.start, { sw:4 })); lab("el" + i, n + i, n + i, d, { c:i ? COL.step : COL.start }); });
    const kn = mo > 0 && !L ? dec ? 100 : 10 : kk, tt = mo > 0 ? mo : t; if(mo > 0) for(let i = 1; i < kk; i++){ const x = F.X(n + i / kk); sp.push(lnS("m" + i, [x, y - u * .8], [x, y + u * .8], COL.times, { sw:2.2 })); }
    if(tt > 0) for(let i = 1; i < kn; i++){ const a = clamp(tt * 1.6 - Math.abs(i / kn - .5) * 1.2, 0, 1), x = F.X(n + i / kn), hh = u * (kn > 40 ? i % 10 ? .4 : .65 : .8) * a; if(hh > .5) sp.push(lnS("c" + kn + "_" + i, [x, y - hh], [x, y + hh], COL.times, { sw:kn > 40 ? 1.2 : 2.2 })); }
    if(L){ const wL = nmW(R.lab(n * kk + 1, d * kk), u) + u * .5, gp = (F.X(1) - F.X(0)) / kk, st = Math.max(1, Math.ceil(wL / gp)); for(let i = st; i < kk; i += st) if(kk - i >= st || i * gp < (kk * gp - wL)) nmS(sp, "ml" + i, F.X(n + i / kk), y - u * (dec ? 1.5 : 2.1), R.lab(n * kk + i, d * kk), { fs:u * .95, c:COL.times }); }
    else if(t > .4 && mo < .5){ const m = dec ? 5 : 1, o = seg(t, .4, 1) * (1 - seg(mo, 0, .5)); nmS(sp, "ml", F.X(n + m / kk), y - u * (dec ? 1.6 : 2.3), R.lab(n * kk + m, d * kk), { fs:u * (dec ? 1.25 : 1.5), c:COL.times, o }); }
    if(!L && IDX.mid != null && k >= IDX.mid){ const nm = (key, z, o) => { if(o > .01) [0, 1].forEach(i => { const x = F.X(n + i), l = R.lab((n + i) * z, d * z), fs = u * (dec ? 1.1 : 1.3), W = nmW(l, fs), yy = y + u * (dec ? 3.9 : 5.6); nmS(sp, key + i, x + u * .5, yy, l, { fs, c:COL.times, o }); sp.push(txS(key + "q" + i, x + u * .5 - W / 2 - u * .7, yy + fs * .34, "=", { fs, c:COL.muted, fix:true, own:true, o })); }); }; nm("e2", kk, pg(k, "mid", .2, .9) * (1 - seg(mo, 0, .5))); nm("e3", dec ? 100 : 10, seg(mo, .5, 1)); }
    if(!L && mo > .5) capS(sp, "cnt", F.X(n + .5), y - u * 1.7, dec ? "99 in between" : "9 in between", { c:COL.times, fs:u * 1.1, o:seg(mo, .5, 1) });
    if(!L && t < .02 && !G.card) sp.push(txS("qm", F.X(n + .5), y - u * 1.1, "?", { fs:u * 2.2, c:COL.unk, fix:true, own:true, o:1 }));
  }

  /* ---------------- tab 4: the number line and its cards ---------------- */
  const CK = { f:["#1d4ed8", "#eff6ff"], m:["#1d4ed8", "#eff6ff"], d:["#0f766e", "#f0fdfa"], r:["#0f766e", "#f0fdfa"], p:["#c2410c", "#fff7ed"] };
  function lineW(w0, w1, t){ if(!w1 || t <= 0) return w0; if(t >= 1) return w1; const a = w0[1] - w0[0], z = w1[1] - w1[0], w = a * Math.pow(z / a, t), f = (a - w) / (a - z || 1), l = lerp(w0[0], w1[0], f); return [l, l + w]; }
  /* numbers on the line, as many as there is room for */
  function ticksOf(F){ const u = G.u, w = F.b - F.a, px = (F.x1 - F.x0) / w; for(const [s, dp] of [[.001, 3], [.01, 2], [.1, 1], [.5, 1], [1, 0]]) if(s * px > txW("\u22120." + "0".repeat(Math.max(1, dp)), u) * 1.25){ const L = []; for(let i = Math.ceil(F.a / s - 1e-6); i * s <= F.b + 1e-9; i++) L.push(r6(i * s)); return { s, L, dp }; } return { s:1, L:[Math.ceil(F.a)], dp:0 }; }
  function smallOf(F, s){ const px = (F.x1 - F.x0) / (F.b - F.a); return (s >= .5 ? [.1, .5] : [s / 10, s / 2]).find(x => x * px > 6) || 0; }
  function ordF(b, w){ const u = G.u; return nlF(b.x + u * 1.3, b.x + b.w - u * 1.3, b.y + b.h - u * 2.4, w[0], w[1]); }
  function cardGeo(b, n){ const u = G.u, room = b.h - u * 3.6, ch = Math.min(u * 3.1, room / (n + 1) - u * .28), st = ch + Math.max(u * .28, 4); return { ch, st, fs:ch * .47, y:i => b.y + b.h - u * 3.6 - (i + .5) * st, top:b.y + ch / 2 + 2 }; }
  const cardW = (x, fs) => Math.max(nmW(x, fs) + fs * .95, fs * 2.4);
  /* the lowest row where each card fits */
  function levels(F, X, V, fs){ const o = [...X.keys()].sort((i, j) => V[i] - V[j]), end = [], lv = []; o.forEach(i => { const x = F.X(V[i]), w = cardW(X[i], fs) + fs * .3; let l = 0; while(end[l] != null && end[l] > x - w / 2) l++; end[l] = x + w / 2; lv[i] = l; }); return lv; }
  function cardS(sp, i, x, y, z, fs, ch, o){ const w = cardW(z, fs), [c, f] = CK[z.k], op = o.o == null ? 1 : o.o; if(op <= .01) return; sp.push(rawS("cd" + i, `<rect x="${f1(x - w / 2)}" y="${f1(y - ch / 2)}" width="${f1(w)}" height="${f1(ch)}" rx="${f1(ch * .2)}" fill="${o.ok === 1 ? "#dcfce7" : o.ok === 0 ? "#ffe4e6" : f}" stroke="${o.ok === 1 ? COL.ans : o.ok === 0 ? "#e11d48" : c}" stroke-width="${o.sel ? 3.6 : 2.2}"/>`, { z:2, o:op })); nmS(sp, "ct" + i, x, y, z, { fs, c, o:op }); }
  function pOrd(sp, k, b){
    const q = S.q, R = S.R, u = G.u, X = R.X, n = X.length, L = liveAt(k), P = G.card ? {} : placed(), on = atS(k, "ord") ? isS(k, "ord") ? G.e : 1 : 0, cl = IDX.close != null && !q.neg ? isS(k, "close") ? rv(k, "close") : isS(k, "ord") ? 1 - seg(G.e, 0, .45) : 0 : 0, mv = isS(k, "ord") ? seg(G.e, cl || q.zoom ? .4 : .1, .95) : on;
    const w = L ? L.z1 && L.zt < 1 ? lineW(L.z0, L.z1, L.zt) : L.w : lineW(q.r, q.zoom, cl), F = ordF(b, w), T = ticksOf(F), D = cardGeo(b, n), V = X.map(x => x.q.v), Fe = ordF(b, L ? L.w : q.r), lvN = levels(Fe, X, V, D.fs), zg = L && L.z1 && L.zt < 1, lvO = zg ? levels(ordF(b, L.z0), X, V, D.fs) : null, lv = zg ? lvN.map((z, i) => lerp(lvO[i], z, L.zt)) : lvN, trio = R.trio || R.eq || [], neg = q.neg && IDX.close != null ? isS(k, "close") ? rv(k, "close") : k > IDX.close ? 1 : 0 : 0;
    nlS(sp, "ln", F, { big:T.L, small:smallOf(F, T.s), lab:v => vs(v, 3) }); if(w[0] < 0 && w[1] > 0) sp.push(lnS("z0", [F.X(0), F.y - u * .95], [F.X(0), F.y + u * .95], COL.ink, { sw:3.6 }));
    if(G.card){ G.hit4 = null; return; }
    const lvZ = cl > 0 ? levels(ordF(b, q.zoom), trio.map(i => X[i]), trio.map(i => V[i]), D.fs) : null, H = [], drag = S.drag && S.drag.i != null && isS(k, "place") ? S.drag : null;
    /* where the cards wait: along the top */
    const ws = X.map(x => cardW(x, D.fs)), gp = Math.min(u * .8, (b.w - ws.reduce((a, x) => a + x, 0)) / (n + 1)), sx = i => b.x + (b.w - ws.reduce((a, x) => a + x, 0) - gp * (n - 1)) / 2 + ws.slice(0, i).reduce((a, x) => a + x + gp, 0) + ws[i] / 2, order = [...X.keys()];
    order.forEach(i => {
      const at = P[i], inT = trio.includes(i), inN = neg > 0 && R.pair && R.pair.includes(i), go = L ? 1 : Math.max(mv, inT ? isS(k, "ord") ? 1 : cl : 0, inN ? neg : 0), p0 = at == null ? [sx(i), D.top] : [F.X(at), D.y(i)], p1 = [F.X(V[i]), D.y(inT && cl > 0 && lvZ ? lerp(lv[i], lvZ[trio.indexOf(i)], cl) : lv[i])];
      let x = lerp(p0[0], p1[0], go), y = lerp(p0[1], p1[1], go), op = 1, tip = [x, F.y]; if(drag && drag.i === i){ x = drag.x; y = drag.y; tip = [F.X(at), F.y]; } else if(L == null && S.live && S.live.off && S.live.off[0] === i && isS(k, "place")) y += S.live.off[1];
      if(!inT) op *= 1 - seg(cl, 0, .5); if(L) op *= x < F.x0 - u * .8 || x > F.x1 + u * .8 ? 0 : 1; else x = clamp(x, F.x0 - u, F.x1 + u);
      if(!(drag && drag.i === i)){ tip = [x, F.y]; x = clamp(x, b.x + ws[i] / 2, Math.max(b.x + ws[i] / 2, b.x + b.w - ws[i] / 2)); }
      const st = at == null && !L ? go : 1; if(st > .4 && op > .01) sp.push(lnS("s" + i, [clamp(tip[0], x - ws[i] / 2 + 4, x + ws[i] / 2 - 4), y + D.ch / 2], tip, CK[X[i].k][0], { sw:2, o:op * seg(st, .4, 1), z:1 }), rawS("sd" + i, `<circle cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="${f1(u * .24)}" fill="${CK[X[i].k][0]}"/>`, { z:1, o:op * seg(st, .4, 1) }));
      const ck = isS(k, "place") && S.live && S.live.chk && at != null ? near4(i) ? 1 : 0 : null; cardS(sp, i, x, y, X[i], D.fs, D.ch, { o:op, ok:ck, sel:isS(k, "place") && S.live && S.live.sel === i }); H.push({ i, x, y, w:ws[i], h:D.ch });
    });
    if(neg > 0 && !on && R.pair) R.pair.forEach((i, j) => { const xa = F.X(0), xb = F.X(V[i]); sp.push(linS("ar" + j, [xa, F.y - u * (.3 + j * .42)], [lerp(xa, xb, neg), F.y - u * (.3 + j * .42)], CK[X[i].k][0], { sw:3, o:.85, h0:false })); });
    if(L){ const x = F.X(L.v); sp.push(lnS("mk", [x, b.y + u * 1.6], [x, F.y + u * .5], COL.live, { sw:2.4, dash:"6 5", z:0 }), hdlS("mkh", [x, F.y], COL.live, u * .55)); G.mk = { x, F }; }
    G.hit4 = { H, F, D, k };
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), eqn = `<span class="vs">or</span>`, lin = h => `<span class="eqn">${h}</span>`, un = `<b class="cUnk">?</b>`;
    if(K === "hcf") return { t:R.C.t, s:"Cut them into equal pieces", slot:`<div class="taskL">${q.a} ${R.C.u} and ${q.b} ${R.C.u}</div>`, fig:fig(460, 170, 12), note:`Every piece has to be the same length, a whole number of ${R.C.u === "m" ? "metres" : "centimetres"}, with nothing left over. How long can the pieces be?` };
    if(K === "cut") return { t:"The same amount", s:"Cut the parts smaller", slot:lin(`${FR(q.n, q.d)} = ${FR(un, un)}`), fig:fig(440, 170, 12), note:`Cut every part into ${q.k}. What fraction is shaded now?` };
    if(K === "join") return { t:"The same amount", s:"Join the parts up", slot:lin(`${FR(q.n, q.d)} = ${FR(un, un)}`), fig:fig(440, 170, 12), note:"Can you make the parts bigger, and keep the same amount shaded?" };
    if(K === "miss") return { t:"The same amount", s:"Find the missing number", slot:lin(q.want === "bot" ? `${FR(q.n, q.d)} = ${FR(R.N, un)}` : `${FR(q.n, q.d)} = ${FR(un, q.D)}`), note:"What do you have to do to every part?" };
    if(K === "mix") return { t:"More than one whole", s:"How many wholes?", slot:lin(FR(q.n, q.d)), fig:fig(460, 150, 12), note:`${pN(q.n, q.d)}. How many wholes is that, and what is left over?` };
    if(K === "unmix") return { t:"More than one whole", s:`Count the ${partN(q.d, 2)}`, slot:lin(`${q.dec ? decT(R.v) : mxH(R.N, q.d)} = ${FR(un, q.dec ? un : q.d)}`), note:q.dec ? "Write it as one fraction." : `How many ${partN(q.d, 2)} is that altogether?` };
    if(K === "cmp") return { t:"Which is bigger?", s:"Two fractions of the same whole", slot:lin(`${fr2(q.A)}${eqn}${fr2(q.B)}`), note:"Decide first. Then find a way to be sure." };
    if(K === "dec") return { t:"Which is bigger?", s:"Two decimals", slot:lin(`${nmH(R.A)}${eqn}${nmH(R.B)}`), note:"Decide first. Then find a way to be sure." };
    if(K === "btw") return { t:"What is in between?", s:q.dec ? "Two decimals" : "Two fractions", slot:lin(`${nmH(R.lab(q.n, q.d))}<span class="vs">and</span>${nmH(R.lab(q.n + 1, q.d))}`), note:`Is there a ${q.dec ? "decimal" : "fraction"} between them?` };
    return { t:"Put them in order", s:"One number line", slot:`<div class="cds">${q.L.map(x => `<span>${nmH(x)}</span>`).join("")}</div>`, fig:fig(480, 84, 12.5), note:"Where does each one go on the number line?" };
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind;
    if(K === "hcf") return { a:q.a, b:q.b, r:R.g, all:false, ch:null, tr:{ r:R.r0, seen:{} } };
    if(K === "cut" || K === "join" || K === "miss"){ const z = K === "miss" ? R.b : [q.n, q.d]; return { n:z[0], d:z[1], hist:[[z[0], z[1]]], mk:null, t:1, goal:null, msg:"" }; }
    if(K === "mix") return { n:q.n, d:q.d, ch:null }; if(K === "unmix") return { n:R.N, d:q.d, ch:null };
    if(K === "cmp") return { A:q.A.slice(), B:q.B.slice(), same:false, ch:null, moved:false };
    if(K === "dec") return { A:q.A, B:q.B, same:false, ch:null };
    if(K === "btw") return { n:q.n, d:q.d, k:q.dec ? 10 : 3, z:0, t:1 };
    return { P:{}, sel:null, chk:false, off:null, w:q.r.slice(), z0:null, z1:null, zt:1, v:r6((q.r[0] + q.r[1]) / 2 + (q.r[0] < 0 ? .5 : 0)), ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const placed = () => S.live && S.live.key === qKey && S.live.P || {}, tryOf = () => needLive().tr;
  const near4 = i => { const P = placed()[i], q = S.q; return P != null && Math.abs(P - S.R.X[i].q.v) <= .06 * (q.r[1] - q.r[0]) + 1e-9; };

  /* ---------------- the cards ---------------- */
  const pcs = (T, r, u) => { const n = Math.floor(T / r), z = T - n * r; return z ? `${n} ${n === 1 ? "piece" : "pieces"}, and ${z} ${u} left over` : `${n} ${n === 1 ? "piece" : "pieces"} exactly`; };
  function tryCard(){
    const q = S.q, T = tryOf(), u = S.R.C.u, r = T.r, okA = q.a % r === 0, okB = q.b % r === 0; if(okA && okB) T.seen[r] = 1; const L = Object.keys(T.seen).map(Number).sort((a, b) => a - b);
    return `${stepr("tr", "Pieces", `${r} ${u}`, r <= 1, r >= Math.min(q.a, q.b))}<ul class="ck"><li class="${okA ? "y" : "n"}">${q.a} ${u}: ${pcs(q.a, r, u)}</li><li class="${okB ? "y" : "n"}">${q.b} ${u}: ${pcs(q.b, r, u)}</li></ul>${okA && okB ? vsay(`${r} ${u} pieces fit both.`, "good") : ""}<div class="tryL">${L.length ? `Fit both so far: ${L.join(", ")}` : "Nothing fits both yet."}</div>`;
  }
  function placeCard(){
    const L = needLive(), X = S.R.X, n = X.length, on = Object.keys(L.P).filter(i => L.P[i] != null).length, good = [...X.keys()].filter(near4).length;
    return `<div class="goL">${X.map((x, i) => chip("sel", i, nmH(x), L.sel === i ? " on" : "")).join("")}</div><div class="ovBtns">${chip("nud", -1, "◂", "", L.sel == null)}${chip("nud", 1, "▸", "", L.sel == null)}${chip("chk", 1, "Check", " go", !on)}</div>${L.chk ? vsay(good === n ? "All of them are close. Now let’s be exact." : `${good} of ${n} ${good === 1 ? "is" : "are"} close.${on < n ? ` ${n - on} still to place.` : ""}`, good === n ? "good" : "ask") : `<div class="tryL">${on ? `${on} of ${n} placed` : "Drag a card, or choose one and click the line."}</div>`}`;
  }
  /* things to make in Explore. Each one can be done with the buttons that are there */
  const val2 = z => z[0] / z[1], CH = {
    hcf:[() => { const g = rnd(3, 9); return { h:`Make two different lengths whose longest piece is ${g} ${S.R.C.u}.`, chk:L => L.a !== L.b && gcd(L.a, L.b) === g }; }, () => ({ h:"Make two lengths, both more than 10, that only 1 fits.", chk:L => L.a > 10 && L.b > 10 && L.a !== L.b && gcd(L.a, L.b) === 1 }), () => ({ h:"Make two different lengths with exactly 4 pieces that fit both.", chk:L => L.a !== L.b && facs(gcd(L.a, L.b)).length === 4 }), () => ({ h:"Make the shorter one fit into the longer one exactly.", chk:L => L.a !== L.b && Math.max(L.a, L.b) % Math.min(L.a, L.b) === 0 && Math.min(L.a, L.b) > 1 })],
    mix:[() => { const d = rnd(2, 8), w = rnd(1, 4), r = rnd(1, d - 1); return { h:`Make ${mxH(w * d + r, d)}.`, chk:L => L.n * d === (w * d + r) * L.d }; }, () => { const w = rnd(2, 5), d = rnd(3, 9); return { h:`Make exactly ${w} wholes out of ${partN(d, 2)}.`, chk:L => L.d === d && L.n === w * d }; }, () => { const w = rnd(1, 4), d = rnd(4, 9); return { h:`Make a number that is one ${partN(d, 1)} short of ${w + 1}.`, chk:L => L.d === d && L.n === (w + 1) * d - 1 }; }, () => { const x = pick([1.5, 2.25, 2.75, 1.2, 2.4, 3.5, 1.75, 3.25]); return { h:`Make ${x}.`, chk:L => Math.abs(L.n / L.d - x) < 1e-9 }; }],
    cmp:[() => ({ h:"Make them equal, with different bottoms.", chk:L => L.A[1] !== L.B[1] && L.A[0] * L.B[1] === L.B[0] * L.A[1] && L.A[0] > 0 }), () => ({ h:"Make them less than 1/20 apart, but not equal.", chk:L => { const d = Math.abs(val2(L.A) - val2(L.B)); return d > 1e-9 && d < .05; } }), () => ({ h:"Make the fraction with the bigger top and the bigger bottom the smaller one.", chk:L => (L.A[0] > L.B[0] && L.A[1] > L.B[1] && val2(L.A) < val2(L.B) - 1e-9) || (L.B[0] > L.A[0] && L.B[1] > L.A[1] && val2(L.B) < val2(L.A) - 1e-9) }), () => ({ h:"Make each one 2 parts short of 1, with the orange one bigger.", chk:L => under(L.A) === 2 && under(L.B) === 2 && val2(L.B) > val2(L.A) }), () => ({ h:"Make both equal to a half, with different bottoms.", chk:L => L.A[1] !== L.B[1] && val2(L.A) === .5 && val2(L.B) === .5 }), () => ({ h:"Give them the same top, and make the blue one bigger.", chk:L => L.A[0] === L.B[0] && val2(L.A) > val2(L.B) }), () => ({ h:"Make both more than 1, but less than 1/4 apart, with different bottoms.", chk:L => val2(L.A) > 1 && val2(L.B) > 1 && L.A[1] !== L.B[1] && Math.abs(val2(L.A) - val2(L.B)) < .25 })],
    dec:[() => ({ h:"Make them equal, with a different number of digits.", chk:L => +L.A === +L.B && L.A.length !== L.B.length }), () => ({ h:"Make the one with more digits the smaller one.", chk:L => (L.A.length > L.B.length && +L.A < +L.B) || (L.B.length > L.A.length && +L.B < +L.A) }), () => ({ h:"Make the one with more digits the bigger one.", chk:L => (L.A.length > L.B.length && +L.A > +L.B) || (L.B.length > L.A.length && +L.B > +L.A) }), () => ({ h:"Make them less than 0.01 apart, but not equal.", chk:L => +L.A !== +L.B && Math.abs(+L.A - +L.B) < .01 - 1e-9 }), () => ({ h:"Make both of them between 0.7 and 0.8.", chk:L => +L.A > .7 && +L.A < .8 && +L.B > .7 && +L.B < .8 && +L.A !== +L.B })]
  };
  function newChal(L, K){ const G_ = CH[K]; for(let i = 0; i < 60; i++){ const c = pick(G_)(); if(!c.chk(L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  function sameCard(){
    const L = needLive(), { n, d } = L, g = gcd(n, d), ks = [2, 3, 5], js = [2, 3, 5, 7].filter(x => x <= 5 || g % x === 0), G_ = L.goal, done = G_ && G_[0] === n && G_[1] === d, h = L.hist.slice(-4);
    return `<div class="hist">${L.hist.length > 4 ? "… = " : ""}${h.map(z => `<span class="nw">${FR(z[0], z[1])}</span>`).join(" = ")}</div>${L.msg ? vsay(L.msg, "bad") : g === 1 ? vsay("Simplest form: only 1 fits both.", "ask") : ""}<div class="goL"><small>Cut each part into</small>${ks.map(x => chip("cutk", x, x)).join("")}</div><div class="goL"><small>Join in groups of</small>${js.map(x => chip("joink", x, x)).join("")}</div>${G_ ? `<div class="chal${done ? " done" : ""}">${done ? `Done ✓ In ${L.mv} ${L.mv === 1 ? "move" : "moves"}.` : `Get to ${FR(G_[0], G_[1])}.`}</div>` : ""}<div class="ovBtns">${chip("goal", 1, G_ ? done ? "Another one" : "Skip this one" : "Give me a target", done ? " go" : "")}${chip("fresh", 1, "Another fraction")}</div>`;
  }
  const lcd = L => lcm(L.A[1], L.B[1]);
  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, K = q.kind;
    if(K === "hcf"){
      const u = R.C.u, okA = L.a % L.r === 0, okB = L.b % L.r === 0, cf = facs(gcd(L.a, L.b)), c = L.ch, done = c && c.chk(L);
      return `${stepr("la", `<b class="cStart">First</b>`, `${L.a} ${u}`, L.a <= 2, L.a >= 120)}${stepr("lb", `<b class="cStep">Second</b>`, `${L.b} ${u}`, L.b <= 2, L.b >= 120)}${stepr("lr", "Pieces", `${L.r} ${u}`, L.r <= 1, L.r >= Math.min(L.a, L.b))}${vsay(okA && okB ? `${L.r} ${u} fits both.` : okA || okB ? `${L.r} ${u} fits ${okA ? L.a : L.b} ${u} only.` : `${L.r} ${u} doesn’t fit either of them.`, okA && okB ? "good" : "ask")}<div class="ovBtns">${tog("all", L.all, "All that fit both")}${chip("hc", 1, "Longest", "", L.r === cf[cf.length - 1])}</div>${L.all ? `<div class="tryL">Fit both: ${cf.join(", ")}</div>` : ""}${chalB(L, c && c.h, done)}`;
    }
    if(K === "cut" || K === "join" || K === "miss") return sameCard();
    if(K === "mix" || K === "unmix"){
      const w = Math.floor(L.n / L.d), c = L.ch, done = c && c.chk(L); return `${stepr("ln", "Parts", L.n, L.n <= 1, L.n >= 6 * L.d)}${stepr("ld", "Parts in one whole", L.d, L.d <= 2, L.d >= 12)}${tiles([tile("Fraction", FR(L.n, L.d)), tile("Mixed number", mxH(L.n, L.d), "cG")])}${tiles([tile("Decimal", dotH(decS2(rat(L.n, L.d)))), tile("Division", `<span class="sm2">${L.n} ÷ ${L.d}</span>`)])}${chalB(L, c && c.h, done)}`;
    }
    if(K === "cmp"){
      const c = Math.sign(L.A[0] * L.B[1] - L.B[0] * L.A[1]), ch = L.ch, done = ch && ch.chk(L), D = lcd(L), col = (z, s, w) => `${stepr(s + "n", `${w} top`, z[0], z[0] <= 0, z[0] >= 3 * z[1])}${stepr(s + "d", `${w} bottom`, z[1], z[1] <= 1 || z[0] > 3 * (z[1] - 1), z[1] >= 12)}`;
      return `<div class="four">${col(L.A, "a", `<b class="cStart">Blue</b>`)}${col(L.B, "b", `<b class="cStep">Orange</b>`)}</div>${vsay(`${fH(...L.A)} ${sgn(c)} ${fH(...L.B)}${L.same ? `, because ${L.A[0] * D / L.A[1]} ${sgn(c)} ${L.B[0] * D / L.B[1]}` : ""}`, "ask")}<div class="ovBtns">${tog("same", L.same, "Same-sized parts")}</div>${chalB(L, ch && ch.h, done)}`;
    }
    if(K === "dec"){
      const c = Math.sign(+L.A - +L.B), ch = L.ch, done = ch && ch.chk(L), col = (z, s, w) => { const p = z.split(".")[1].length; return `${stepr(s + "v", w, z, +z <= 0, +z >= 3.95)}${stepr(s + "p", "digits after the point", p, p <= 1, p >= 3)}`; }, P = Math.max(L.A.split(".")[1].length, L.B.split(".")[1].length), T = Math.pow(10, P);
      return `<div class="four">${col(L.A, "a", `<b class="cStart">Blue</b>`)}${col(L.B, "b", `<b class="cStep">Orange</b>`)}</div>${vsay(`${L.A} ${sgn(c)} ${L.B}${L.same ? `, because ${Math.round(+L.A * T)} ${sgn(c)} ${Math.round(+L.B * T)} ${thsN(T)}` : ""}`, "ask")}<div class="ovBtns">${tog("same", L.same, "Same-sized parts")}</div>${chalB(L, ch && ch.h, done)}`;
    }
    if(K === "btw"){ const X = (a, b) => nmH(R.lab(a, b)), n = L.k - 1; return `${stepr("bk", "Cut the gap into", L.k, L.k <= 2 || q.dec, L.k >= 10 || q.dec)}${vsay(`${n} ${q.dec ? n === 1 ? "decimal" : "decimals" : n === 1 ? "fraction" : "fractions"} between ${X(L.n, L.d)} and ${X(L.n + 1, L.d)}.`, "ask")}<div class="tryL">The first one is ${X(L.n * L.k + 1, L.d * L.k)}.</div><div class="ovBtns">${chip("bz", 1, "Zoom in on the first gap", "", L.z >= 4)}${chip("bo", 1, "Start again", "", !L.z)}</div>${L.z ? `<div class="tryL">Zoomed in ${L.z === 1 ? "once" : `${wN(L.z)} times`}. ${L.z >= 4 ? "It never runs out." : "Is there still room?"}</div>` : ""}`; }
    /* the pointer on the number line */
    const x = rat(L.v, 1), O_ = R.o, V = i => R.X[i].q.v, eq = O_.filter(i => Math.abs(V(i) - L.v) < 1e-9), lo = O_.filter(i => V(i) < L.v - 1e-9).pop(), hi = O_.find(i => V(i) > L.v + 1e-9), H = i => nmH(R.X[i]), c = L.ch, done = c && c.chk(L), wd = L.w[1] - L.w[0];
    const w = eq.length ? `Exactly at ${H(eq[0])}.` : lo == null ? `Less than ${H(hi)}.` : hi == null ? `More than ${H(lo)}.` : `Between ${H(lo)} and ${H(hi)}.`;
    return `<div class="bigN">${vs(L.v, 4)}<small>${pctT(x)}</small></div>${vsay(w, "ask")}${tiles([tile("Fraction", fH(x.n, x.d)), tile("From zero", vs(Math.abs(L.v), 4))])}<div class="ovBtns">${chip("mv", -1, "◂")}${chip("mv", 1, "▸")}${chip("zi", 1, "Zoom in", "", wd < .011)}${chip("zo", 1, "Zoom out", "", wd >= q.r[1] - q.r[0] - 1e-9)}</div>${chalB(L, c && c.h, done)}`;
  }
  /* a decimal for a tile: exact, recurring, or cut off with three dots */
  const decS2 = r => { const D = decOf(r); return D.rep ? D.s.length + D.rep.length <= 3 ? decT(r) : `${D.w}.${(D.s + D.rep.repeat(6)).slice(0, 4)}…` : D.s.length > 5 ? `${D.w}.${D.s.slice(0, 5)}…` : decT(r); };
  function chalOrd(L){
    const R = S.R, O_ = R.o, V = i => R.X[i].q.v, H = i => nmH(R.X[i]), C = []; for(let t = 1; t < O_.length; t++){ const a = O_[t - 1], b = O_[t]; if(V(b) - V(a) > .0025) C.push({ h:`Put the pointer between ${H(a)} and ${H(b)}.`, chk:L_ => L_.v > V(a) + 1e-9 && L_.v < V(b) - 1e-9 }); }
    [["1/2", .5], ["3/4", .75], ["2/5", .4], ["7%", .07], ["0.25", .25], ["1/8", .125], ["85%", .85], ["−1/4", -.25], ["−60%", -.6], ["1 1/5", 1.2], ["130%", 1.3]].forEach(([t, v]) => { if(v > S.q.r[0] && v < S.q.r[1]) C.push({ h:`Put the pointer at ${nmH(N_(t))}.`, chk:L_ => Math.abs(L_.v - v) < 1e-9 }); });
    for(let i = 0; i < 60; i++){ const c = pick(C); if(!c.chk(L) && !(L.ch && L.ch.h === c.h)) return c; } return null;
  }

  /* ---------------- hands on the board ---------------- */
  const winDp = L => { const wd = L.w[1] - L.w[0]; return wd > .5 ? 2 : wd > .05 ? 3 : 4; };
  function setV(L, v){ const p = Math.pow(10, winDp(L)), a = Math.ceil(L.w[0] * p - 1e-6), b = Math.floor(L.w[1] * p + 1e-6); L.v = r6(clamp(Math.round(v * p), a, b) / p); }
  const zooming = L => L.z1 && L.zt < 1;
  const cardAt = p => { const Z = G.hit4; return Z ? Z.H.slice().reverse().find(h => Math.abs(p[0] - h.x) < Math.max(h.w / 2 + 4, 20) && Math.abs(p[1] - h.y) < Math.max(h.h / 2 + 3, 18)) : null; };
  function handDown(p){
    if(!liveOn() || S.q.kind !== "ord" || S.go && curId() === "live") return false; const L = needLive(), Z = G.hit4; if(!Z) return false;
    if(curId() === "place"){
      const h = cardAt(p); if(h){ L.sel = h.i; S.drag = { i:h.i, off:[h.x - p[0], h.y - p[1]], from:p, x:h.x, y:h.y, was:L.P[h.i], moved:false }; if(L.P[h.i] == null) S.drag.fresh = true; REST.clear(); return true; }
      if(L.sel != null && Math.abs(p[1] - Z.F.y) < G.u * 2.2){ putAt(L.sel, Z.F.V(p[0])); draw(); } return false;
    }
    if(Math.abs(p[1] - Z.F.y) < G.u * 2.4 || Math.abs(p[0] - G.mk.x) < 14){ S.drag = { mk:true, dx:Math.abs(p[0] - G.mk.x) < G.u * 1.6 ? G.mk.x - p[0] : 0 }; setV(L, Z.F.V(p[0] + S.drag.dx)); return true; }
    return false;
  }
  function putAt(i, v){ const L = needLive(), r = S.q.r; L.P[i] = clamp(Math.round(v * 200) / 200, r[0], r[1]); L.chk = false; REST.clear(); }
  function handMove(p){
    const D = S.drag, Z = G.hit4; if(!D || !Z) return; const L = needLive();
    if(D.mk){ setV(L, Z.F.V(p[0] + D.dx)); return; }
    if(!D.moved && dist(p, D.from) < 6) return; D.moved = true; D.x = clamp(p[0] + D.off[0], Z.F.x0, Z.F.x1); D.y = clamp(p[1] + D.off[1], Z.D.top - 4, Z.F.y - Z.D.ch); putAt(D.i, Z.F.V(D.x));
  }
  function handUp(){ const D = S.drag; if(!D || D.mk || !D.moved) return; const L = needLive(), Z = G.hit4; L.off = [D.i, D.y - Z.D.y(D.i)]; goLive({ off:[D.i, 0] }, 220, () => { L.off = null; }); }
  function handOver(p){ if(!liveOn() || S.q.kind !== "ord" || !G.hit4) return ""; if(curId() === "place") return cardAt(p) ? "grab" : needLive().sel != null && Math.abs(p[1] - G.hit4.F.y) < G.u * 2.2 ? "pointer" : ""; return Math.abs(p[1] - G.hit4.F.y) < G.u * 2.4 || Math.abs(p[0] - G.mk.x) < 14 ? "grab" : ""; }

  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, K = q.kind, d = +v;
    if(act === "tr"){ const T = L.tr; T.r = clamp(T.r + d, 1, Math.min(q.a, q.b)); draw(); return; }
    if(K === "hcf"){ if(act === "la" || act === "lb"){ const k = act[1]; L[k] = clamp(L[k] + d, 2, 120); L.r = Math.min(L.r, L.a, L.b); } else if(act === "lr") L.r = clamp(L.r + d, 1, Math.min(L.a, L.b)); else if(act === "all") L.all = !L.all; else if(act === "hc") L.r = gcd(L.a, L.b); else if(act === "chal") L.ch = newChal(L, "hcf"); }
    else if(K === "cut" || K === "join" || K === "miss"){
      if(S.go) return; const go = (n, e, mk) => { L.mk = mk; L.n = n; L.d = e; L.t = 0; L.msg = ""; L.mv = (L.mv || 0) + 1; L.hist.push([n, e]); goLive({ t:1 }, 850); };
      if(act === "cutk"){ if(L.d * d > 72) L.msg = `That makes ${L.d * d} parts: too many to see. Join some first.`; else { go(L.n * d, L.d * d, ["cut", L.n, L.d, d]); return; } }
      else if(act === "joink"){ if(L.n % d || L.d % d) L.msg = L.d % d ? `${L.d} parts don’t go into groups of ${d}.` : `The ${L.n} shaded parts don’t go into groups of ${d}.`; else { go(L.n / d, L.d / d, ["join", L.n, L.d, d]); return; } }
      else if(act === "goal"){ const g = gcd(L.n, L.d), s = [L.n / g, L.d / g], o = [2, 3, 4, 5, 6, 8, 9, 10, 12].filter(k => s[1] * k <= 60 && k !== g && !(L.goal && L.goal[1] === s[1] * k)), hard = o.filter(k => k % g), k = pick(hard.length && Math.random() < .8 ? hard : o.length ? o : [1]); L.goal = [s[0] * k, s[1] * k]; L.mv = 0; L.msg = ""; L.hist = [[L.n, L.d]]; }
      else if(act === "fresh"){ let z; do { const e = rnd(3, 9), n = rnd(1, e - 1), g = rnd(1, 3); z = [n * g, e * g]; } while(z[0] === L.n && z[1] === L.d); L.n = z[0]; L.d = z[1]; L.hist = [z]; L.goal = null; L.msg = ""; L.mk = null; }
    }
    else if(K === "mix" || K === "unmix"){ if(act === "ln") L.n = clamp(L.n + d, 1, 6 * L.d); else if(act === "ld"){ L.d = clamp(L.d + d, 2, 12); L.n = Math.min(L.n, 6 * L.d); } else if(act === "chal") L.ch = newChal(L, "mix"); }
    else if(K === "cmp"){ const Z = act[0] === "a" ? L.A : L.B; if(/^[ab]n$/.test(act)) Z[0] = clamp(Z[0] + d, 0, 3 * Z[1]); else if(/^[ab]d$/.test(act)){ const e = clamp(Z[1] + d, 1, 12); if(Z[0] <= 3 * e) Z[1] = e; } else if(act === "same") L.same = !L.same; else if(act === "chal") L.ch = newChal(L, "cmp"); }
    else if(K === "dec"){ const k = act[0] === "a" ? "A" : "B", p = L[k].split(".")[1].length, T = Math.pow(10, p); if(/^[ab]v$/.test(act)) L[k] = (clamp(Math.round(+L[k] * T) + d, 0, 4 * T - 1) / T).toFixed(p); else if(/^[ab]p$/.test(act)){ const e = clamp(p + d, 1, 3); L[k] = d > 0 ? L[k] + (e > p ? "0" : "") : (Math.floor(+L[k] * Math.pow(10, e) + 1e-9) / Math.pow(10, e)).toFixed(e); } else if(act === "same") L.same = !L.same; else if(act === "chal") L.ch = newChal(L, "dec"); }
    else if(K === "btw"){ if(act === "bk") L.k = clamp(L.k + d, 2, 10); else if(act === "bz" && L.z < 4){ L.n = L.n * L.k; L.d = L.d * L.k; L.z++; L.t = 0; goLive({ t:1 }, 900); return; } else if(act === "bo"){ L.n = q.n; L.d = q.d; L.z = 0; L.t = 0; goLive({ t:1 }, 900); return; } }
    else {
      const r = q.r;
      if(act === "sel") L.sel = L.sel === d ? null : d; else if(act === "nud" && L.sel != null) putAt(L.sel, (L.P[L.sel] == null ? (r[0] + r[1]) / 2 : L.P[L.sel]) + d * (r[1] - r[0]) / 40); else if(act === "chk"){ L.chk = true; REST.clear(); }
      else if(act === "mv") setV(L, L.v + d / Math.pow(10, winDp(L))); else if(act === "chal") L.ch = chalOrd(L);
      else if(act === "zi" || act === "zo"){ if(S.go) return; const wd = L.w[1] - L.w[0], full = r[1] - r[0], nw = act === "zi" ? r6(wd / 10) : r6(Math.min(full, wd * 10)), s = nw / 10; let a = r6(Math.round((L.v - nw / 2) / s) * s); a = r6(clamp(a, r[0], r[1] - nw)); L.z0 = L.w; L.z1 = [a, r6(a + nw)]; L.w = L.z1; L.zt = 0; goLive({ zt:1 }, 1000); return; }
    }
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CK(){ return CK; },
      get CLOSE(){ return CLOSE; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get F_A(){ return F_A; },
      get F_B(){ return F_B; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NEG(){ return NEG; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P4(){ return P4; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QW(){ return QW; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get ROPE(){ return ROPE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get addTem2(){ return addTem2; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barF(){ return barF; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardAt(){ return cardAt; },
      get cardFig(){ return cardFig; },
      get cardGeo(){ return cardGeo; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardW(){ return cardW; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chalOrd(){ return chalOrd; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get convQ(){ return convQ; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decS2(){ return decS2; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fr2(){ return fr2; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gapT(){ return gapT; },
      get gcd(){ return gcd; },
      get grows(){ return grows; },
      get halfT(){ return halfT; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP(){ return isP; },
      get isS(){ return isS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcd(){ return lcd; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levels(){ return levels; },
      get linS(){ return linS; },
      get lineW(){ return lineW; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get longD(){ return longD; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkCmp(){ return mkCmp; },
      get mkHcf(){ return mkHcf; },
      get mkOrd(){ return mkOrd; },
      get mkSame(){ return mkSame; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get near4(){ return near4; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get ops(){ return ops; },
      get optsL(){ return optsL; },
      get ordF(){ return ordF; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pBtw(){ return pBtw; },
      get pCmp(){ return pCmp; },
      get pCut(){ return pCut; },
      get pDec(){ return pDec; },
      get pHcf(){ return pHcf; },
      get pJoin(){ return pJoin; },
      get pMiss(){ return pMiss; },
      get pMix(){ return pMix; },
      get pN(){ return pN; },
      get pOrd(){ return pOrd; },
      get pTem(){ return pTem; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcs(){ return pcs; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick10(){ return pick10; },
      get plS(){ return plS; },
      get placeCard(){ return placeCard; },
      get placed(){ return placed; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get prop(){ return prop; },
      get putAt(){ return putAt; },
      get qSig(){ return qSig; },
      get quickQ(){ return quickQ; },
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
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rows2(){ return rows2; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameCard(){ return sameCard; },
      get sameLive(){ return sameLive; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setV(){ return setV; },
      get sgT(){ return sgT; },
      get sgn(){ return sgn; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideH(){ return sideH; },
      get signed(){ return signed; },
      get smallOf(){ return smallOf; },
      get stepr(){ return stepr; },
      get stepsBtw(){ return stepsBtw; },
      get stepsCmp(){ return stepsCmp; },
      get stepsCut(){ return stepsCut; },
      get stepsDec(){ return stepsDec; },
      get stepsFor(){ return stepsFor; },
      get stepsHcf(){ return stepsHcf; },
      get stepsJoin(){ return stepsJoin; },
      get stepsMiss(){ return stepsMiss; },
      get stepsMix(){ return stepsMix; },
      get stepsOrd(){ return stepsOrd; },
      get stepsUnmix(){ return stepsUnmix; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temQ(){ return temQ; },
      get thsN(){ return thsN; },
      get ticksOf(){ return ticksOf; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tryCard(){ return tryCard; },
      get tryOf(){ return tryOf; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get under(){ return under; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get val2(){ return val2; },
      get verdict(){ return verdict; },
      get votedR(){ return votedR; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayOf(){ return wayOf; },
      get wholeS(){ return wholeS; },
      get wholes(){ return wholes; },
      get winDp(){ return winDp; },
      get zooming(){ return zooming; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WB = ENG.wb, HM = ENG.hm, MXE = ENG.mx, EOE = ENG.eo;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => glueP(NB0(String(t))).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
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
  } catch(e){ if(window.__FRQ_DEBUG__) console.error(e); out = ""; }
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
const FX = WB || HM || MXE || EOE;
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
const wbQ = (mq, o) => mqOf("wb", Object.assign({ cmp:{ tab:3 }, dec:{ tab:3 }, btw:{ tab:3 }, hcf:{ tab:1 }, ord:{ tab:4 } }[mq.kind] || { tab:2 }, mq), o), hmQ = (mq, o) => mqOf("hm", Object.assign({ tab:{ mul:1, div:1, sort:1, neg:1, rect:2, fit:3, tank:4, one:4, prob:5, trust:5 }[mq.kind] }, mq), o), mxQ = (mq, o) => mqOf("mx", Object.assign({ tab:mq.kind === "whole" ? 4 : 3, c:0 }, mq), o), eoQ = (mq, o) => mqOf("eo", Object.assign({ tab:3 }, mq), o);
/* the four teaching tools, as the model’s panel names them */
const VIEW = { wb:"Which Is Bigger?", hm:"How Many Fit?", mx:"Adding and Subtracting", eo:"Exact or about?" };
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
  const L = [DN(dT3(R[0] / s.da)), DN(dT3(R[1] / s.db))], fm = s.fr ? [xq(rat(R[0], s.da)), xq(rat(R[1], s.db))] : L, cx = B.x + R[1] / s.db * u, cy = B.y + R[0] / s.da * u; h += numG(B.x - 27, B.y + (cy - B.y) / 2, fm[0], 19, done ? COLF.ok : COLF.a) + numG(B.x + (cx - B.x) / 2, B.y - 18, fm[1], 19, done ? COLF.ok : COLF.a);
  if(!done) h += `<g class="bdH" data-h="0" tabindex="0" role="slider" aria-label="The corner of the rectangle. Use the arrow keys."><circle cx="${f1n(cx)}" cy="${f1n(cy)}" r="12" fill="${COLF.a}" stroke="#fff" stroke-width="3"/><path d="M${f1n(cx - 5)} ${f1n(cy + 1)}l5 5l5 -5M${f1n(cx + 1)} ${f1n(cy - 5)}l5 5" fill="none" stroke="#fff" stroke-width="0"/></g>`;
  return h;
}
const dT3 = v => String(r6(v)), xq = r => { const w = floQ(r), n = r.n - w * r.d; return r.d === 1 ? DN(String(r.n)) : w ? MN(w, n, r.d) : FN(r.n, r.d); };
const rectB = s => { const u = Math.min((s.W - 80) / s.V, 250 / s.H), w = u * s.V; return { u, x:Math.max(56, (s.W - w) / 2 + 16), y:40, w, h:u * s.H, Ht:50 + u * s.H + 8 }; };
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
   COMPARE AND ORDER (cm) — the highest common factor, equivalent
   fractions, simplest form, mixed numbers and decimals, which is bigger
   and why, and numbers of every kind on one number line. From Which Is
   Bigger? NESA dot points 1 to 5, 16, 21 and 22.
   ===================================================================== */
const HCFX = [["Two ropes are", "m", "rope"], ["Two ribbons are", "cm", "ribbon"], ["Two planks are", "cm", "plank"]];
const hcfPair = level => { const [g0, g1, top] = { sweet:[2, 6, 24], mild:[4, 9, 48], medium:[6, 12, 72], spicy:[8, 15, 108] }[level]; for(let i = 0; i < 900; i++){ const g = rnd(g0, g1), p = rnd(2, 4), q = rnd(p + 1, 7); if(prop(p, q) && g * q <= top) return [g * p, g * q, g]; } return [12, 18, 6]; };
function cmRope(level){
  const [a, b, g] = hcfPair(level), c = rnd(0, 2), [w, u, o] = HCFX[c], cf = facs(a).filter(x => b % x === 0);
  return NUMQ({ cat:"cm-fac", key:"rope", q:`${w} ${a} ${u} and ${b} ${u} long. You cut both into pieces of the same length, with nothing left over. What is the <b>longest</b> the pieces can be?`, ...wbQ({ kind:"hcf", a, b, c }, { start:"fit", stop:"fit", view:VIEW.wb }), calc:false,
    why:() => `These lengths fit both: ${listAnd(cf.map(String))}. The longest is ${g} ${u}. ${g} is the <b>highest common factor</b> of ${a} and ${b}.` },
    [Fn(g, { unit:u, int:1 }, cf.filter(x => x < g).map(x => [x, `${x} ${u} pieces do fit both. But longer pieces fit too.`]).concat([[b - a, `${b - a} ${u} is how much longer one ${o} is. Do ${b - a} ${u} pieces fit ${a} ${u} exactly?`], [lcm(a, b), `The pieces are cut from the ${o}s, so they can’t be longer than them.`], [a, `A ${a} ${u} piece fits one ${o}, but not the other.`]].filter(z => a % z[0] || b % z[0])))], "@0@");
}
function cmCut(level){
  const [n, d] = frR(2, 5), k = rnd(2, d > 3 ? 3 : 4), N = n * k, D = d * k;
  return NUMQ({ cat:"cm-same", key:"cut", q:`${fH(n, d)} of this bar is shaded. Now cut <b>every</b> part into ${k}. What fraction is shaded, counted in the new parts?`, pic:barsQ([{ n, d }], { aria:`A bar cut into ${d} parts with ${n} shaded` }), ...wbQ({ kind:"cut", n, d, k }, { start:"cut", stop:"cut", view:VIEW.wb }), calc:false,
    why:() => `Every part turns into ${k}. So there are ${d} × ${k} = ${D} parts, and ${n} × ${k} = ${N} of them are shaded: ${fH(N, D)}. It is the same amount as ${fH(n, d)}.` },
    [Fq(rat(n, d), { noW:true, den:D, denN:"That is the same amount. Count the new, smaller parts.", slips:[[rat(n, D), `The shaded ${n === 1 ? "part is" : "parts are"} cut up as well.`], [rat(n + k, d + k), `Every part turns into ${k}. That is ${k} <b>times</b> as many, not ${k} more.`], [rat(N, d), "All of the parts are cut, not only the shaded ones."], [rat(N, D - N), "Count all of the parts for the bottom number, shaded or not."]] })], "@0@");
}
function cmShade(level){
  const [n, d] = frR(2, level === "sweet" ? 5 : 8, (n, d) => d > 2 || level === "sweet"), k = rnd(2, level === "sweet" ? Math.floor(15 / d) : Math.floor(24 / d)), D = d * k, N = n * k;
  return BDQ({ cat:"cm-same", key:"shade", q:`Shade ${fH(n, d)} of this bar.`, ...wbQ({ kind:"miss", n, d, D, want:"top" }, { start:"k", stop:"top", view:VIEW.wb }), sideBy:false, why:() => `${D} parts make ${d} equal groups of ${k}, so ${pN(1, d)} is ${k} parts. ${fH(n, d)} is ${n} × ${k} = ${N} parts: ${fH(N, D)}.` },
    { mode:"bar", d:D, sol:upTo(N), chk:c => c === N || (c === n ? `You shaded ${n} parts. But ${fH(n, d)} means ${n} out of every ${d} parts.` : c === D - N ? `That is what should be left over.` : `You shaded ${c} of the ${D} parts. Think of the bar in ${d} equal groups.`) });
}
function cmTop(level){
  const same = half(), z = (() => { for(;;){ if(same){ const d = rnd(5, 12), a = rnd(1, d - 1), b = rnd(1, d - 1); if(a !== b) return [[a, d], [b, d]]; } else { const n = rnd(1, 5), a = rnd(n + 1, 12), b = rnd(n + 1, 12); if(a !== b) return [[n, a], [n, b]]; } } })(), [A, B] = z, w = A[0] * B[1] > B[0] * A[1] ? 0 : 1, big = z[w], sm = z[1 - w];
  return FORMQ({ cat:"cm-big", key:"top" + same, q:`Which is bigger, ${fH(...A)} or ${fH(...B)}?`, pic:barsQ(z.map((f, i) => ({ n:f[0], d:f[1], no:true, lab:FN(...f), c:i ? COLF.b : COLF.a })), { aria:`Two bars of the same length, cut into ${A[1]} and ${B[1]} parts, not shaded` }), ...wbQ({ kind:"cmp", A, B }, { start:"quick", stop:"quick", view:VIEW.wb }), same:false,
    why:() => same ? `Both are in ${partsW(A[1])}, and ${big[0]} of them is more than ${sm[0]}. So ${fH(...big)} is bigger.` : `It is ${A[0] === 1 ? "one part" : `${wordN(A[0])} parts`} of each bar. ${cap(partsW(big[1]))} are bigger than ${partsW(sm[1])}, because the bar is cut into fewer of them. So ${fH(...big)} is bigger.` },
    [rowPick("The bigger one is", [[fH(...big)], [fH(...sm), "Think of shading each bar. Which one has more shaded?"]]), rowPick("Because", same ? [["the parts are the same size, and there are more of them"], [`${big[0]} is closer to ${big[1]} than to 0`, "That doesn’t compare the two fractions."], ["the bigger the bottom number, the bigger the fraction", "The bottom numbers are the same here."]] : [[`${partsW(big[1])} are bigger parts than ${partsW(sm[1])}`], [`${sm[1]} is more than ${big[1]}, so its parts are bigger`, `Look at the bars. Cutting into ${sm[1]} makes smaller parts than cutting into ${big[1]}.`], ["they both have the same top number, so they are equal", "The same number of parts, yes. But the parts are not the same size."]])]);
}
function cmMixed(level){
  for(let i = 0; i < 400; i++){ const d = rnd(2, level === "sweet" ? 6 : 8), w = rnd(1, level === "sweet" ? 2 : 3), r = rnd(1, d - 1), n = w * d + r; if(!prop(r, d) || n > 23) continue; const W = w + 1;
    return NUMQ({ cat:"cm-mix", key:"mixed", q:`How many bars are shaded? Write it as a mixed number.`, pic:barsQ([{ n, d, W }], { h:46, aria:`${W} bars, each cut into ${d} parts. ${n} parts are shaded` }), same:false, ...wbQ({ kind:"mix", n, d }, { start:"whole", stop:"left", view:VIEW.wb }), calc:false,
      why:() => `${pN(n, d)} are shaded: ${fH(n, d)}. ${w * d} of them fill ${w === 1 ? "1 whole bar" : `${w} whole bars`}, and ${pN(r, d)} ${isA(r)} left. So ${fH(n, d)} = ${wH(w, r, d)}.` },
      [Fq(rat(n, d), { mixd:true, slips:[[rat(n, d * W), `One whole is <b>one</b> bar, which is ${d} parts, not all ${d * W}.`], [rat(w * d + d - r, d), "Count the part of the last bar that is shaded, not the part that is left."], [Rq(n), `That is how many parts are shaded. ${d} of them make one bar.`], [Rq(W), "The last bar isn’t full."]] })], "@0@"); } return null;
}
function cmHalf(level){
  const L = [], seen = {}, add = (n, d) => { const k = Math.sign(2 * n - d); if((seen[k] || 0) >= 2 || L.some(z => z[0] === n && z[1] === d) || L.some(z => z[1] === d)) return; seen[k] = (seen[k] || 0) + 1; L.push([n, d, k]); }; const e = rnd(2, 6); add(e, 2 * e); for(let i = 0; i < 300 && L.length < 4; i++){ const d = rnd(5, level === "sweet" ? 12 : 15), k = pick([-1, 1]), n = d % 2 ? (d + k) / 2 : d / 2 + k; if(n > 0) add(n, d); } if(L.length < 4) return null; L.sort(() => Math.random() - .5);
  return SORTQ({ cat:"cm-big", key:"half", keep:true, q:`Is each one less than ${fH(1, 2)}, equal to ${fH(1, 2)} or more than ${fH(1, 2)}?`, nudge:"Compare the top number with half of the bottom number.", why:() => `Compare the top with half of the bottom. ${L.map(([n, d, k]) => `${fH(n, d)}: half of ${d} is ${vs(d / 2)}, and ${n} is ${k ? k < 0 ? "less" : "more" : "the same"}.`).join(" ")}` }, L.map(([n, d, k]) => [fH(n, d), k < 0 ? "l" : k ? "m" : "e"]), [["l", "Less"], ["e", "Equal"], ["m", "More"]]);
}
/* numbers to put on a line. small: a mark every so often, snap: they stop on the marks */
function cmPlace(level){
  if(level === "sweet"){ const d = rnd(3, 6), W = d < 5 ? 2 : 1, z = []; for(let i = 0; i < 99 && z.length < 2; i++){ const n = rnd(1, d * W - 1); if(n % d && prop(n % d, d) && !z.some(x => Math.abs(x - n) < 2)) z.push(n); } if(z.length < 2) return null; const X = z.map(n => n > d ? MN(1, n - d, d) : FN(n, d));
    return BDQ({ cat:"cm-line", key:"place", q:`Put ${listAnd(X.map(nmH))} on the number line.`, why:() => `Each whole is cut into ${d} equal spaces, so each space is ${fH(1, d)}. ${X.map(x => `${nmH(x)} is ${x.k === "m" ? `${x.n} ${x.n === 1 ? "space" : "spaces"} past 1` : `${x.n} ${x.n === 1 ? "space" : "spaces"} from 0`}.`).join(" ")}` }, { mode:"line", X, a:0, b:W, small:1 / d, snap:1 / d, whyX:(i, v) => { const n = Math.round(v * d); return `You put ${nmH(X[i])} ${n} ${n === 1 ? "space" : "spaces"} from 0. Count the spaces, not the marks.`; } }); }
  if(level === "mild"){ const t = pick([[MN(1, 3, 4), DN("0.5"), .25], [MN(1, 1, 4), DN("0.75"), .25], [FN(7, 4), DN("1.25"), .25], [MN(1, 1, 2), DN("0.8"), .1], [FN(2, 5), DN("1.3"), .1], [MN(1, 3, 5), DN("0.9"), .1], [FN(1, 2), PCN("120"), .1], [FN(9, 5), PCN("30"), .1], [MN(1, 1, 5), PCN("70"), .1], [FN(3, 5), DN("1.4"), .1], [FN(5, 4), PCN("50"), .25], [MN(1, 7, 10), DN("0.2"), .1]]), X = shuffle([t[0], t[1]]), s = t[2];
    return BDQ({ cat:"cm-line", key:"place", q:`Put ${listAnd(X.map(nmH))} on the number line.`, why:() => `Each small space is ${s === .25 ? `${fH(1, 4)}, or 0.25` : "0.1"}. ${X.map(x => `${nmH(x)} is ${x.k === "d" ? Math.round(x.q.v / s) + ` of them` : `${dH(x.q)}`}.`).join(" ")}` }, { mode:"line", X, a:0, b:2, small:s, snap:s, whyX:(i, v) => `You put ${nmH(X[i])} at ${vs(r6(v))}. One small space is ${vs(s)}.` }); }
  /* medium: below zero as well, with marks at the wholes and the halves only. Near enough is right */
  const P = pick([[FN(-3, 4), DN("0.4")], [DN("-0.3"), FN(3, 4)], [FN(-1, 4), DN("-0.8")], [DN("-1.2"), FN(-2, 3)], [MN(1, 1, 4, true), DN("-0.7")], [FN(-9, 5), FN(1, 5)], [DN("-1.75"), FN(-1, 3)], [FN(-1, 5), PCN("80")], [MN(1, 2, 3, true), FN(-3, 10)], [DN("-0.1"), FN(-7, 4)], [FN(-4, 3), PCN("25")], [DN("-0.6"), FN(-1, 10)]]), X = shuffle(P);
  return BDQ({ cat:"cm-line", key:"placeN", q:`Put ${listAnd(X.map(nmH))} on the number line. Close is good enough.`, why:() => X.map(x => `${nmH(x)} is ${x.q.v < 0 ? "to the left of 0" : "to the right of 0"}, ${x.k === "d" ? "" : `${dH(rat(Math.abs(x.q.n), x.q.d)).replace(/(\d\.\d\d)\d+/, "$1")} `}${x.k === "d" ? vs(Math.abs(x.q.v)) + " " : ""}away from it.`).join(" ") }, { mode:"line", X, a:-2, b:1, small:.5, tol:.09, whyX:(i, v) => Math.sign(v) !== Math.sign(X[i].q.v) && Math.abs(v) > .02 ? `${nmH(X[i])} is ${X[i].q.v < 0 ? "less" : "more"} than 0.` : `${nmH(X[i])} is ${Math.abs(X[i].q.v) > Math.abs(v) ? "further from" : "closer to"} 0 than that.` });
}
function cmSquare(level){
  const eq = Math.random() < .2, t = rnd(2, 8), h = eq ? t * 10 : (() => { for(;;){ const x = rnd(11, 89); if(x % 10 && Math.abs(x - t * 10) < 26 && x !== t * 10) return x; } })(), a = `0.${t}`, b = eq ? `0.${t}0` : `0.${h}`, big = eq ? 2 : t * 10 > h ? 0 : 1, sw = half(), P = [{ n:t * 10, f:COLF.aF, lab:a }, { n:h, f:COLF.bF, lab:b }]; if(sw) P.reverse(); const [x, y] = P;
  return FORMQ({ cat:"cm-dec", key:"sq", q:`Each big square is 1, cut into 100 small squares. Which is bigger, ${a} or ${b}?`, pic:hundQ(P.map(p => Object.assign({}, p))), same:false, why:() => `${a} is ${t} columns of 10: ${t * 10} small squares. ${b} is ${h} small squares. ${eq ? "They are the same amount: 10 hundredths make 1 tenth." : `So ${big ? b : a} is bigger.`}` },
    [rowF(`Small squares shaded for ${x.lab}`, Fn(x.n, {}, [[+x.lab.slice(2), x.n === +x.lab.slice(2) ? "" : `${x.lab} is ${x.lab.slice(2)} whole columns. How many small squares is that?`]].filter(z => z[1]))), rowF(`Small squares shaded for ${y.lab}`, Fn(y.n, {}, [[+y.lab.slice(2), y.n === +y.lab.slice(2) ? "" : `${y.lab} is ${y.lab.slice(2)} whole columns. How many small squares is that?`]].filter(z => z[1]))), rowOrd("The bigger one is", [[a, "Look at which square has more shaded."], [b, "Look at which square has more shaded."], ["they are equal", "Count the small squares in each."]], big)]);
}
function cmArrow(level){
  const d = rnd(3, 8), W = d <= 5 && half() ? 2 : 1, n = (() => { for(;;){ const x = rnd(1, d * W - 1); if(x % d && prop(x % d, d)) return x; } })(), v = rat(n, d);
  return NUMQ({ cat:"cm-line", key:"arrow", q:"What number is the arrow pointing to?", pic:lineQ({ a:0, b:W, small:1 / d, arrow:[n / d], aria:`A number line from 0 to ${W}. Each whole is cut into ${d} equal spaces. The arrow is ${n} spaces from 0` }), calc:false,
    why:() => `There are ${d} equal spaces between 0 and 1, so each one is ${fH(1, d)}. The arrow is ${n} ${n === 1 ? "space" : "spaces"} along: ${fH(n, d)}${n > d ? ` = ${vH(v)}` : ""}.` },
    [Fq(v, { slips:[[rat(n + 1, d + 1), "Count the spaces between the marks, not the marks."], [rat(n, d + 1), `Count the spaces between 0 and 1, not the marks.`], [rat(n, d - 1), `Count the spaces between 0 and 1 again.`], W > 1 ? [rat(n, d * W), `One whole is from 0 to 1, not from 0 to ${W}.`] : null, W > 1 && n > d ? [rat(n - d, d), "The arrow is past 1."] : null, [rat(d * W - n, d), "Count from 0, not from the other end."], [Rq(n), `The arrow is between ${Math.floor(v.v)} and ${Math.floor(v.v) + 1}.`]] })], "@0@");
}
/* cards in order: the tool’s own sets, and sets with the same tops or the same bottoms */
function cmOrd(level){
  let L = null, o = {}, tip = "";
  if(level === "sweet" && Math.random() < .55){ const top = half(), a = rnd(1, 3), S4 = shuffle([...Array(9).keys()].map(i => i + 2).filter(x => top ? x > a : x < 11)).slice(0, 4); L = top ? S4.map(x => FN(a, x)) : (() => { const D = rnd(7, 12); return shuffle([...Array(D - 1).keys()].map(i => i + 1)).slice(0, 4).map(n => FN(n, D)); })(); tip = top ? `The tops are the same, so it is about the size of the parts. The more parts one whole is cut into, the smaller they are.` : `The bottoms are the same, so the parts are the same size. Count how many there are.`; }
  else { const q = WB.atLev(4, LVE[level], 1); L = q.L; o = wbQ(q, { start:"place", stop:"place", after:level !== "sweet" && level !== "mild", view:VIEW.wb }); tip = "Write them all the same way, or think about where each one goes on a number line."; }
  if(L.some((x, i) => L.some((y, j) => j < i && sameQ(x.q, y.q))) && level !== "spicy") return null; const s = L.slice().sort((a, b) => a.q.v - b.q.v);
  return BDQ(Object.assign({ cat:"cm-ord", key:"ord", q:`Put them in order. Click the <b>smallest</b> first.${s.some((z, i) => i && sameQ(z.q, s[i - 1].q)) ? " Two of them are equal, so either of those can go first." : ""}`, why:() => `${tip} ${s.map((z, i) => (i ? sameQ(z.q, s[i - 1].q) ? " = " : " &lt; " : "") + nmH(z)).join("")}.${L.some(z => z.q.v < 0) ? " Below zero, the further from 0, the smaller." : ""}` }, o), { mode:"ord", L:shuffle(L) });
}

/* ---------- Mild ---------- */
function cmHcf(level){
  const [a, b, g] = hcfPair(level), S2 = rat(a, b), cf = facs(a).filter(x => b % x === 0);
  return FORMQ({ cat:"cm-fac", key:"hcf", q:`Use the highest common factor to write ${fH(a, b)} in its simplest form.`, ...wbQ({ kind:"hcf", a, b, c:0 }, { start:"fit", stop:"fit", view:VIEW.wb }), why:() => `The common factors are ${listAnd(cf.map(String))}, and the highest is ${g}. ${a} ÷ ${g} = ${S2.n} and ${b} ÷ ${g} = ${S2.d}, so ${fH(a, b)} = ${fH(S2.n, S2.d)}.` },
    [rowF(`HCF of ${a} and ${b}`, Fn(g, {}, cf.filter(x => x < g).map(x => [x, `${x} goes into both. A bigger number does too.`]).concat([[lcm(a, b), "That is the lowest common <b>multiple</b>. A factor goes <b>into</b> both numbers."]]))), rowF(`${fH(a, b)} in simplest form`, Fq(S2, { noW:true, simp:true, slips:[[rat(a - g, b - g), `Divide the top and the bottom by ${g}. Don’t take ${g} away.`]] }))]);
}
function cmJoin(level){
  const [n, d] = frR(2, level === "mild" ? 6 : 9), g = rnd(2, level === "mild" ? Math.floor(24 / d) : Math.floor(48 / d)), N = n * g, D = d * g;
  return NUMQ({ cat:"cm-simp", key:"join", q:`Write ${fH(N, D)} in its simplest form.`, pic:D <= 24 ? barsQ([{ n:N, d:D }], { aria:`A bar cut into ${D} parts with ${N} shaded` }) : "", ...wbQ({ kind:"join", n:N, d:D }, { start:"grp", stop:"grp", view:VIEW.wb }), calc:false, why:() => `Join the parts in groups of ${g}: ${N} ÷ ${g} = ${n} and ${D} ÷ ${g} = ${d}. So ${fH(N, D)} = ${fH(n, d)}, and nothing but 1 goes into both ${n} and ${d}.` },
    [Fq(rat(n, d), { noW:true, simp:true, slips:[N > g ? [rat(N - g, D - g), "Divide both by the same number. Taking the same number away changes the amount."] : null, [rat(n, D), "Divide the bottom as well."], [rat(N, d), "Divide the top as well."], [rat(d, n), "The top is how many parts are shaded."]] })], "@0@");
}
function cmMiss(level){
  const top = Math.random() < .7, [n, d] = frR(3, level === "mild" ? 6 : 9), k = rnd(3, level === "mild" ? 5 : 7), D = d * k, N = n * k, ans = top ? N : D;
  return NUMQ({ cat:"cm-same", key:"miss" + top, q:"What is the missing number?", ...wbQ({ kind:"miss", n, d, D, want:"top" }, { start:"k", stop:"k", view:VIEW.wb, after:!top }), calc:false, why:() => `${top ? `${d} × ${k} = ${D}, so the top is multiplied by ${k} as well: ${n} × ${k} = ${N}.` : `${n} × ${k} = ${N}, so the bottom is multiplied by ${k} as well: ${d} × ${k} = ${D}.`} ${fH(n, d)} = ${fH(N, D)}.` },
    [Fn(ans, { al:"The missing number" }, top ? [[n + D - d, `${d} to ${D} is ${D - d} more, but the amount only stays the same when you <b>multiply</b> both.`], [n, "If the parts are smaller, you need more of them."], [k, `That is how many each part is cut into. How many are shaded?`]] : [[d + N - n, `${n} to ${N} is ${N - n} more, but the amount only stays the same when you <b>multiply</b> both.`], [d, "There are more parts now, so they must be smaller."], [k, "That is what both are multiplied by."]])], `${FR(n, d)} = ${top ? FRB("@0@", D) : FRB(N, "@0@")}`);
}
function cmMult(level){
  for(let i = 0; i < 900; i++){ const [n, d] = frR(3, 9), k = rnd(2, Math.floor(24 / d)), D = d * k, m = n * k + pick([-1, 1, 1, -2, 2]); if(k < 2 || m < 1 || m >= D || !prop(m, D) || WB.wayOf([n, d], [m, D]) !== "den") continue; const N = n * k, big = N > m ? [n, d] : [m, D], sm = N > m ? [m, D] : [n, d], sw = half();
    return FORMQ({ cat:"cm-big", key:"mult", q:`Which is bigger, ${sw ? `${fH(n, d)} or ${fH(m, D)}` : `${fH(m, D)} or ${fH(n, d)}`}? Make the parts the same size first.`, ...wbQ({ kind:"cmp", A:[n, d], B:[m, D] }, { only:["to"], start:"to", stop:"to", view:VIEW.wb }), why:() => `Cut each ${partN(d, 1)} into ${k}: ${fH(n, d)} = ${fH(N, D)}. Then ${fH(N, D)} is ${N > m ? "more" : "less"} than ${fH(m, D)}, so ${fH(...big)} is bigger.` },
      [{ lab:`${fH(n, d)} = ${FRB("?", D)}. The missing number`, field:Fn(N, { al:"The missing number" }, [[n + D - d, "Multiply the top and the bottom by the same number."], [n, "The parts are smaller now, so you need more of them."]]) }, rowPick("The bigger one is", [[fH(...big)], [fH(...sm), "Compare them in the same parts."]])]); } return null;
}
const WAYT = {
  half:(A, B) => { const [u, v] = 2 * A[0] > A[1] ? [A, B] : [B, A]; return [`${fH(...u)} is more than a half, and ${fH(...v)} is less than a half`, u]; },
  one:(A, B) => { const g = A[1] - A[0], [u, v] = A[1] > B[1] ? [A, B] : [B, A]; return [`each is ${g === 1 ? "one part" : `${wordN(g)} parts`} short of 1, and ${partN(u[1], 2)} are smaller than ${partN(v[1], 2)}`, u]; },
  top:(A, B) => { const [u, v] = A[1] < B[1] ? [A, B] : [B, A]; return [`the tops are the same, and ${partN(u[1], 2)} are bigger than ${partN(v[1], 2)}`, u]; }
};
function cmpPair(way, lo, hi, x){ for(let i = 0; i < 9000; i++){ const a = frR(lo, hi), b = frR(lo, hi); if(a[1] === b[1] || a[0] * b[1] === b[0] * a[1]) continue; if(WB.wayOf(a, b) === way && (!x || x(a, b))) return [a, b]; } return null; }
function cmOne(level){ const p = cmpPair("one", 3, 12, a => a[1] - a[0] === 1); if(!p) return null; const [A, B] = p, [r, u] = WAYT.one(A, B), v = u === A ? B : A;
  return FORMQ({ cat:"cm-big", key:"one", q:`Which is bigger, ${fH(...A)} or ${fH(...B)}?`, pic:barsQ([A, B].map((f, i) => ({ n:f[0], d:f[1], lab:FN(...f), no:true, c:i ? COLF.b : COLF.a })), { aria:"Two bars of the same length, not shaded" }), same:false, ...wbQ({ kind:"cmp", A, B }, { start:"quick", stop:"quick", view:VIEW.wb }), why:() => `Both are one part short of 1. ${cap(partN(u[1], 2))} are smaller parts than ${partN(v[1], 2)}, so ${fH(...u)} has less missing. It is bigger.` },
    [rowPick("The bigger one is", [[fH(...u)], [fH(...v), "How much is missing from each one?"]]), rowPick("Because", [["it has less missing: its missing part is smaller"], ["they are both one part short of 1, so they are equal", "One part each, yes. But the missing parts are not the same size."], [`${v[1]} is less than ${u[1]}, so it is less`, "The bottom number alone doesn’t say how much there is."]])]); }
function cmDecL(level){
  const [sh, lg, p] = level === "mild" ? (() => { for(;;){ const t = rnd(2, 9), h = rnd(11, 98); if(h % 10 && h !== t * 10 && Math.abs(h - t * 10) < 45) return [`0.${t}`, `0.${h}`, 100]; } })() : (() => { for(;;){ const t = rnd(12, 97), h = t * 10 + pick([-1, 1]) * rnd(1, 9); if(t % 10 && h % 10) return [`0.${t}`, `0.${h}`, 1000]; } })(), s = Math.round(+sh * p), l = Math.round(+lg * p), big = s > l ? sh : lg, sm = s > l ? lg : sh, sw = half(), raw = +sh.slice(2);
  return FORMQ({ cat:"cm-dec", key:"decL", q:`Which is bigger, ${sw ? `${sh} or ${lg}` : `${lg} or ${sh}`}? Count both in ${partsW(p)}.`, ...wbQ({ kind:"dec", A:sh, B:lg }, { start:"unit", stop:"unit", view:VIEW.wb }), why:() => `${sh} is ${s} ${partsW(p)}, and ${lg} is ${l} ${partsW(p)}. So ${big} is bigger.` },
    [rowF(`${sh} is how many ${partsW(p)}?`, Fn(s, {}, [[raw, `${raw} ${partsW(p / 10)} is ${raw * 10} ${partsW(p)}: each ${partN(p / 10, 1)} is 10 ${partsW(p)}.`]])), rowF(`${lg} is how many ${partsW(p)}?`, Fn(l, {}, [])), rowPick("The bigger one is", [[big], [sm, "Compare the two counts."]])]);
}
function cmImp(level){
  for(let i = 0; i < 300; i++){ const d = rnd(3, level === "mild" ? 6 : 9), w = rnd(2, level === "mild" ? 4 : 5), n = rnd(1, d - 1); if(!prop(n, d)) continue; const N = w * d + n;
    return FORMQ({ cat:"cm-mix", key:"imp", q:`Write ${wH(w, n, d)} as one fraction, with no whole number in front.`, ...wbQ({ kind:"unmix", w, n, d }, { start:"wh", stop:"add", view:VIEW.wb }), why:() => `Each whole is ${d} ${partsW(d)}, so ${w} wholes are ${w} × ${d} = ${w * d}. Then ${w * d} + ${n} = ${N}: ${wH(w, n, d)} = ${fH(N, d)}.` },
      [rowF(`${cap(partsW(d))} in ${w} wholes`, Fn(w * d, {}, [[w + d, `Each whole is ${d} ${partsW(d)}. How many in ${w} of them?`], [d, "That is how many are in 1 whole."]])), rowF(`${wH(w, n, d)} as one fraction`, Fq(rat(N, d), { noW:true, imp:true, slips:[[rat(w * n + d, d), `Cut up the wholes first: ${w} × ${d}.`], [rat(w + n, d), `The ${w} is ${w} wholes, not ${w} ${partsW(d)}.`], [rat(N, w * d), `The parts are still ${partsW(d)}.`], [rat(w * d, d), `Don’t forget the ${pN(n, d)}.`], [rat(w * n, d), `Count the ${partsW(d)} in the wholes, then add the ${pN(n, d)}.`]] }))]); } return null;
}
function cmEqual(level){
  const [n, d] = frR(2, 6), v = n / d, T = [], ks = shuffle([2, 3, 4, 5, 6, 10]).filter(k => d * k <= 60), add = (a, b, e, why) => { if(a > 0 && a < b && !T.some(t => t[0] === a && t[1] === b) && (Math.abs(a / b - v) < 1e-9) === e) T.push([a, b, e, why]); };
  add(n * ks[0], d * ks[0], true, `× ${ks[0]}`); add(n * ks[1], d * ks[1], true, `× ${ks[1]}`); const j = rnd(2, 5); add(n + j, d + j, false, `${j} was added to both. That changes the amount`); add(n * ks[2], d * (ks[2] + 1), false, `the top is × ${ks[2]}, and the bottom is × ${ks[2] + 1}`); add(n * 2, d, false, "only the top is × 2"); const L = shuffle(T.slice(0, 2).concat(shuffle(T.slice(2)).slice(0, 2))); if(L.length < 4 || L.filter(z => z[2]).length !== 2) return null;
  return SORTQ({ cat:"cm-same", key:"equal", keep:true, q:`Which of these are the same amount as ${fH(n, d)}?`, nudge:"The top and the bottom have to be multiplied by the same number.", why:() => L.map(([a, b, e, w]) => `${fH(a, b)}: ${e ? `both are ${w}, so it is equal` : w}.`).join(" ") }, L.map(([a, b, e]) => [fH(a, b), e ? "y" : "n"]), [["y", "Equal"], ["n", "Not equal"]]);
}

/* ---------- Medium ---------- */
function cmDen(level){
  const p = cmpPair("den", 3, 12, (a, b) => { const L = lcm(a[1], b[1]); return L !== a[1] && L !== b[1] && L <= 60 && Math.abs(a[0] / a[1] - b[0] / b[1]) < .2; }); if(!p) return null; const [A, B] = p, L = lcm(A[1], B[1]), na = A[0] * L / A[1], nb = B[0] * L / B[1], big = na > nb ? A : B, sm = na > nb ? B : A;
  return FORMQ({ cat:"cm-big", key:"den", q:`Which is bigger, ${fH(...A)} or ${fH(...B)}?`, ...wbQ({ kind:"cmp", A, B }, { only:["parts"], start:"parts", stop:"parts", view:VIEW.wb }), why:() => `${L} parts work for both. ${fH(...A)} = ${fH(na, L)} and ${fH(...B)} = ${fH(nb, L)}, so ${fH(...big)} is bigger.` },
    [rowF("How many equal parts would work for both?", F(L, { test:r => r.frac || !isInt(r.x) || r.x < 1 ? "It has to be a whole number of parts." : r.x % A[1] === 0 && r.x % B[1] === 0 ? true : r.x === A[1] + B[1] ? `You can’t cut ${partsW(A[1])} into ${partsW(r.x)}. The number has to be a multiple of both.` : `${r.x % A[1] ? cap(partsW(A[1])) : cap(partsW(B[1]))} can’t be cut into ${partsW(r.x)}. It has to be a multiple of both ${A[1]} and ${B[1]}.` })), rowPick("The bigger one is", [[fH(...big)], [fH(...sm), "Write both in the same parts, then compare the tops."]])]);
}
function cmWay(level){
  const w = pick(["half", "half", "one", "top"]), p = cmpPair(w, 5, 13, (a, b) => Math.abs(a[0] / a[1] - b[0] / b[1]) > .01 && (w !== "one" || a[1] - a[0] < 3) && (w !== "top" || a[0] > 1)); if(!p) return null; const [A, B] = p, [r, u] = WAYT[w](A, B), v = u === A ? B : A;
  const wrong = [w !== "half" ? ["one is more than a half, and the other is less", `Check: half of ${A[1]} is ${vs(A[1] / 2)}, and half of ${B[1]} is ${vs(B[1] / 2)}.`] : null, u[0] > v[0] && u[1] > v[1] ? ["both of its numbers are bigger", `That is not a reason: ${fH(2, 3)} is bigger than ${fH(3, 9)}.`] : null, u[0] < v[0] || u[1] < v[1] ? [`${u[1] < v[1] ? `${partN(u[1], 2)} are always more than ${partN(v[1], 2)}` : `it has fewer parts shaded`}`, u[1] < v[1] ? `Not always: ${fH(1, u[1])} is less than ${fH(v[1] - 1, v[1])}.` : "Fewer parts doesn’t make it bigger."] : null, w !== "one" ? ["they are the same number of parts short of 1", `${fH(...u)} is ${pN(u[1] - u[0], u[1])} short of 1, and ${fH(...v)} is ${pN(v[1] - v[0], v[1])} short.`] : null, ["the gap between the top and the bottom is smaller", `The gap is ${u[1] - u[0]} here and ${v[1] - v[0]} there, but the parts are not the same size, so the gaps can’t be compared.`]].filter(Boolean).slice(0, 2);
  return FORMQ({ cat:"cm-big", key:"way" + w, q:`Which is bigger, ${fH(...A)} or ${fH(...B)}? There is a quick way to tell.`, ...wbQ({ kind:"cmp", A, B }, { start:"quick", stop:"quick", after:true, view:VIEW.wb }), why:() => `${cap(r)}. So ${fH(...u)} is bigger.` }, [rowPick("The bigger one is", [[fH(...u)], [fH(...v), "Is each one more or less than a half? How far is each one from 1?"]]), rowPick("The quick way", [[r]].concat(wrong))]);
}
const NEGP = [["-3/4", "-0.7"], ["-2/5", "-0.35"], ["-1/4", "-0.3"], ["-5/8", "-0.7"], ["-1/2", "-0.45"], ["-3/5", "-0.65"], ["-4/5", "-0.9"], ["-7/8", "-0.8"], ["-1/10", "-0.15"], ["-1 1/4", "-1.2"], ["-1 1/2", "-1.6"], ["-3/10", "-0.25"]];
function cmNeg(level){
  const P = shuffle(pick(NEGP)).map(N_), [a, b] = P, g = a.q.v > b.q.v ? a : b, l = g === a ? b : a, abs = x => nmH(Object.assign({}, x, x.k === "f" ? { n:Math.abs(x.n) } : { neg:false }));
  return FORMQ({ cat:"cm-line", key:"neg", q:`Which is greater, ${nmH(a)} or ${nmH(b)}?`, why:() => `${P.filter(z => z.k !== "d").map(z => `${abs(z)} is ${dH(rat(Math.abs(z.q.n), z.q.d))}`).join(" and ")}. So ${nmH(g)} is closer to 0. On a number line it is further to the right, so it is greater.` },
    [rowPick("The greater one is", [[nmH(g)], [nmH(l), "On a number line, the greater number is further to the right."]]), rowPick("Because", [["it is closer to 0, so it is further to the right"], ["it is further from 0, so it is greater", "Below zero, further from 0 is further to the <b>left</b>."], [`${abs(l)} is greater than ${abs(g)}, so ${nmH(l)} is greater too`, "The minus sign turns the order round."]])]);
}
function cmBoth(level){
  for(let i = 0; i < 300; i++){ const d = pick([2, 4, 5, 8, 10, 20]), w = rnd(1, 4), r = rnd(1, d - 1), n = w * d + r; if(!prop(r, d) || n > 60 || d === 10 && w > 3) continue; const v = rat(n, d), wrongD = +`${w}.${r}`;
    return FORMQ({ cat:"cm-mix", key:"both", q:`Write ${fH(n, d)} in two other ways.`, ...wbQ({ kind:"mix", n, d }, { start:"whole", stop:"left", after:n > 30, view:VIEW.wb }), why:() => `${w * d} of the ${n} ${partsW(d)} make ${w} ${w === 1 ? "whole" : "wholes"}, and ${r} ${isA(r)} left: ${wH(w, r, d)}. ${fH(r, d)} is ${dH(rat(r, d))}, so it is ${dH(v)}.` },
      [rowF("As a mixed number", Fq(v, { mixd:true, slips:[[rat(w * n + r, n), `The parts are still ${partsW(d)}.`], [rat((w + 1) * d + r, d), `${w + 1} wholes would be ${(w + 1) * d} ${partsW(d)}.`], [rat(w * d + d - r, d), `${n} − ${w * d} = ${r}, so ${pN(r, d)} ${isA(r)} left over.`]] })), rowF("As a decimal", F(v.v, { al:"As a decimal", test:x => eqv(x.x, v.v) ? x.frac ? { nudge:"That is right as a fraction. Now write it as a decimal." } : true : eqv(x.x, wrongD) ? `${fH(r, d)} isn’t 0.${r}. Work out ${r} ÷ ${d}.` : eqv(x.x, +`${n}.${d}`) ? `${fH(n, d)} means ${n} ÷ ${d}.` : null }))]); } return null;
}
const CMMIS = {
  long:() => { const t = rnd(3, 9), h = rnd(11, t * 10 - 5), a = `0.${t}`, b = `0.${h % 10 ? h : h + 1}`; return { q:`${b} is bigger than ${a}, because ${b.slice(2)} is bigger than ${t}.`, L:[[`${a} is ${t * 10} hundredths, and ${b} is only ${b.slice(2)} hundredths`], [`${b} has more digits, and more digits always means smaller`, `Not always: 0.95 has more digits than 0.9, and it is bigger.`], ["You can’t compare decimals with different numbers of digits", `You can: write ${a} as ${a}0.`]], w:`${a} = ${a}0. Compare ${t * 10} hundredths with ${b.slice(2)} hundredths: ${a} is bigger.` }; },
  short:() => { const t = rnd(2, 8), h = t * 10 + rnd(1, 9), a = `0.${t}`, b = `0.${h}`; return { q:`${a} is bigger than ${b}, because tenths are bigger than hundredths.`, L:[[`${b} is ${t} tenths and ${h % 10} hundredths more, so it is bigger`], ["Hundredths are bigger than tenths", "One tenth is 10 hundredths, so a tenth is bigger. But how many of each are there?"], ["They are equal", `${a} is ${t * 10} hundredths, and ${b} is ${h}.`]], w:`A tenth is bigger than a hundredth. But ${b} has the same ${t} tenths, and ${h % 10} hundredths as well.` }; },
  gap:() => { const [A, B] = cmpPair("one", 4, 12, a => a[1] - a[0] === 1) || [[5, 6], [7, 8]], [, u] = WAYT.one(A, B), v = u === A ? B : A; return { q:`${fH(...A)} and ${fH(...B)} are equal, because each one is 1 part away from a whole.`, L:[[`The missing parts are different sizes: ${fH(1, u[1])} is smaller than ${fH(1, v[1])}`], [`${fH(...v)} is bigger, because ${partsW(v[1])} are bigger parts`, `${fH(...v)} has a bigger part <b>missing</b>, so it is smaller.`], ["You can’t compare fractions with different bottoms", "You can: cut both into the same parts, or look at what is missing."]], w:`${fH(...u)} has only ${fH(1, u[1])} missing, and ${fH(...v)} has ${fH(1, v[1])} missing. So ${fH(...u)} is bigger.` }; },
  add:() => { const [n, d] = frR(3, 7), k = rnd(2, 4); return { q:`${fH(n, d)} is the same as ${fH(n + k, d + k)}, because I added ${k} to the top and the bottom.`, L:[[`The amount only stays the same if you multiply or divide both by the same number`], ["You have to add the same number to the top only", "That would change the amount as well."], [`${fH(n + k, d + k)} is less than ${fH(n, d)}`, `Each part that was added is shaded, so more of the bar is shaded: ${fH(n + k, d + k)} is more.`]], w:`Cutting every part into ${k} gives ${fH(n * k, d * k)}, which is equal to ${fH(n, d)}. Adding ${k} to both puts ${k} more shaded parts in, so the amount goes up.` }; },
  neg:() => { const p = pick([["3/4", "1/2"], ["0.8", "0.3"], ["2/3", "1/3"], ["1.5", "0.5"], ["4/5", "3/5"]]), [a, b] = p.map(nH), m = x => `<span class="nw">${MINUS}${x}</span>`; return { q:`${m(a)} is greater than ${m(b)}, because ${a} is greater than ${b}.`, L:[[`${m(a)} is further to the left of 0, so it is less`], ["Negative numbers can’t be compared", "They can: the one further to the right is greater."], [`${a} is not greater than ${b}`, `It is. But the minus sign turns the order round.`]], w:`${m(a)} is further from 0, to the left. So ${m(a)} is less than ${m(b)}.` }; },
  bot:() => { const n = rnd(1, 3), a = rnd(n + 2, 7), b = a + rnd(1, 4); return { q:`${fH(n, b)} is bigger than ${fH(n, a)}, because ${b} is bigger than ${a}.`, L:[[`The more parts you cut one whole into, the smaller each part is`], [`${fH(n, b)} and ${fH(n, a)} are equal, because the tops are the same`, "The same number of parts, but the parts are not the same size."], ["The bottom number doesn’t matter", "It says how big the parts are."]], w:`${cap(partsW(b))} are smaller than ${partsW(a)}. With ${n} of each, ${fH(n, a)} is bigger.` }; },
  pct:() => { const t = rnd(2, 9); return { q:`${t}% is the same as 0.${t}.`, L:[[`${t}% is ${t} out of 100, which is 0.0${t}`], [`${t}% is ${t} out of 10`, `${t} out of 10 is ${t * 10}%.`], [`${t}% is more than 0.${t}, because it is more than 1`, `${t}% is ${t} out of 100, which is less than 1.`]], w:`${t}% = ${fH(t, 100)} = 0.0${t}. And 0.${t} = ${fH(t, 10)} = ${t * 10}%.` }; },
  rec:() => { const [f, a] = pick([[[1, 3], "0.3"], [[2, 3], "0.6"], [[1, 3], "0.33"], [[2, 3], "0.66"], [[1, 6], "0.16"], [[1, 9], "0.1"], [[4, 9], "0.4"]]), F_ = rat(...f); return { q:`${fH(...f)} is exactly ${a}.`, L:[[`${a} stops. ${fH(...f)} is a little more, because its digits never end`], [`${a} is a little more than ${fH(...f)}`, `${fH(...f)} is ${dH(F_)}, with digits that go on. That is more than ${a}.`], ["A fraction can’t be written as a decimal", `It can: ${fH(...f)} = ${dH(F_)}.`]], w:`${fH(...f)} = ${dH(F_)}, and the digits go on for ever. ${a} is close to it, but not equal.` }; }
};
const cmMis = misQ("cm-mis", CMMIS, { medium:["long", "short", "gap", "add", "neg", "bot", "pct"], spicy:["gap", "neg", "rec", "rec", "short"], mild:["long", "bot", "add"] });
function cmSteps(level){
  const [n, d] = frR(3, 9, (n, d) => n > 1), a = pick([2, 2, 3, 5]), b = pick([2, 3, 3, 5]), N = n * a * b, D = d * a * b, n1 = N / a, d1 = D / a; if(D > 180) return null; const who = pick(PEOPLE), fin = facs(b).filter(x => x > 1);
  return FORMQ({ cat:"cm-simp", key:"steps", q:`${who} is writing ${fH(N, D)} in its simplest form. ${who} divides the top and the bottom by ${a}, and gets ${fH(n1, d1)}. Is it finished?`, ...(D <= 60 ? wbQ({ kind:"join", n:N, d:D }, { after:true, view:VIEW.wb }) : {}), why:() => `${b} goes into both ${n1} and ${d1}. So divide again: ${fH(n1, d1)} = ${fH(n, d)}. In one step, that is dividing by the HCF, ${a} × ${b} = ${a * b}.` },
    [rowPick("Is it finished?", [[`No, ${b} goes into both ${n1} and ${d1}`], [`Yes, it was divided by ${a}`, "Look for a number that still goes into both."], [`Yes, it is a smaller fraction now`, `${fH(n1, d1)} and ${fH(N, D)} are the same amount.`]]), rowF("The simplest form", Fq(rat(n, d), { noW:true, simp:true, slips:[] })), rowF("The one number that does it in one step", Fn(a * b, {}, [[a + b, `Dividing by ${a}, then by ${b}, is dividing by ${a} × ${b}.`], [a, `Dividing by ${a} was only the first step.`], [b, `Dividing by ${b} was the second step. What is ÷ ${a}, then ÷ ${b}, in one step?`]]))]);
}
/* a number between two others: any one that fits */
function btwT(lo, hi, L, H_){ return r => r.x > lo + 1e-12 && r.x < hi - 1e-12 ? true : Math.abs(r.x - lo) < 1e-12 ? `That is equal to ${L}. It has to be more.` : Math.abs(r.x - hi) < 1e-12 ? `That is equal to ${H_}. It has to be less.` : r.x < lo ? `That is less than ${L}.` : `That is more than ${H_}.`; }
function cmBtwD(level){
  const med = level === "medium", p = med ? 1 : 2, t = rnd(med ? 1 : 11, med ? 8 : 88), a = (t / Math.pow(10, p)).toFixed(p), b = ((t + 1) / Math.pow(10, p)).toFixed(p), neg = !med && half(), L = neg ? `<span class="nw">${MINUS}${b}</span>` : a, H_ = neg ? `<span class="nw">${MINUS}${a}</span>` : b, lo = neg ? -b : +a, hi = neg ? -a : +b, ex = (t * 10 + 5) / Math.pow(10, p + 1);
  return NUMQ({ cat:"cm-btw", key:"btwd", q:`Write a decimal that is between ${L} and ${H_}. There is more than one right answer.`, ...(neg ? {} : wbQ({ kind:"btw", n:t, d:Math.pow(10, p), dec:p }, { after:true, view:VIEW.wb })), calc:false, why:() => `Cut the space into ten smaller parts: ${a} = ${a}0 and ${b} = ${b}0. Anything between those works, such as ${neg ? MINUS : ""}${vs(ex, 4)}.` },
    [F((lo + hi) / 2, { neg, test:r => { const z = btwT(lo, hi, L, H_)(r); return z === true && r.frac ? { nudge:"That is between them. Now write it as a decimal." } : z; } })], "@0@");
}
function cmShadeB(level){
  const P = pick([[[1, 2], [3, 4], 16], [[1, 2], [3, 4], 20], [[1, 3], [1, 2], 18], [[2, 3], [5, 6], 18], [[1, 4], [2, 5], 20], [[3, 5], [3, 4], 20], [[1, 2], [2, 3], 18], [[1, 3], [1, 2], 24], [[5, 8], [3, 4], 24], [[2, 3], [3, 4], 24], [[1, 4], [1, 3], 24], [[1, 6], [1, 3], 18]]), [a, b, D] = P, lo = a[0] * D / a[1], hi = b[0] * D / b[1], ok = [...Array(D).keys()].filter(c => c > lo && c < hi);
  return BDQ({ cat:"cm-btw", key:"shadeB", q:`Shade more than ${fH(...a)} of this bar, but less than ${fH(...b)}.`, why:() => `There are ${D} parts. ${fH(...a)} of them is ${vs(lo)}, and ${fH(...b)} is ${vs(hi)}. So shade ${ok.length === 1 ? `${ok[0]} parts` : `${listOr(ok.map(String))} parts`}.` }, { mode:"bar", d:D, sol:upTo(ok[0]), chk:c => ok.includes(c) || (c === lo ? `${c} parts is exactly ${fH(...a)}. It has to be more.` : c === hi ? `${c} parts is exactly ${fH(...b)}. It has to be less.` : c < lo ? `${c} parts is less than ${fH(...a)}.` : `${c} parts is more than ${fH(...b)}.`) });
}

/* ---------- Spicy ---------- */
function cmBtwF(level){
  const u = half(), [A, B] = u ? (() => { const d = rnd(4, 9), n = rnd(1, d - 2); return [[n, d], [n + 1, d]]; })() : pick([[[1, 3], [1, 2]], [[1, 4], [1, 3]], [[1, 2], [3, 5]], [[2, 5], [1, 2]], [[2, 3], [3, 4]], [[3, 4], [4, 5]], [[1, 5], [1, 4]], [[3, 5], [2, 3]]]), k = u ? 2 : 1, L = lcm(A[1], B[1]) * 2, ex = rat(A[0] * L / A[1] + B[0] * L / B[1], 2 * L), a = fH(...A), b = fH(...B);
  return NUMQ({ cat:"cm-btw", key:"btwf", q:`Write a fraction that is between ${a} and ${b}. There is more than one right answer.`, ...(u ? wbQ({ kind:"btw", n:A[0], d:A[1] }, { after:true, view:VIEW.wb }) : {}), calc:false, why:() => `Cut both into smaller parts: ${a} = ${fH(A[0] * L / A[1], L)} and ${b} = ${fH(B[0] * L / B[1], L)}. Then there is room between them, such as ${fH(Math.round(ex.v * L), L)}. You can always cut again, so there is always another one.` },
    [F(ex.v, { fr:true, noW:true, test:r => { const z = btwT(A[0] / A[1], B[0] / B[1], a, b)(r); return z === true && !r.frac ? { nudge:"That is between them. Now write it as a fraction." } : z; } })], "@0@");
}
function cmDigits(level){
  const S4 = pick([[3, 4, 5, 8], [2, 3, 5, 7], [1, 3, 4, 6], [2, 5, 6, 9], [3, 5, 7, 8], [1, 2, 5, 9], [2, 4, 7, 9], [3, 4, 7, 9]]), sols = []; S4.forEach(a => S4.forEach(b => S4.forEach(c => S4.forEach(d => { if(new Set([a, b, c, d]).size === 4 && a < b && c < d && a * d < c * b) sols.push([a, b, c, d]); })))); if(!sols.length) return null; const z = pick(sols);
  return MAKEQ({ cat:"cm-btw", key:"digits", q:`Use the digits ${listAnd(S4.map(String))} once each. Make two fractions that are less than 1, with the smaller one first. There is more than one right answer.`, calc:false, why:() => `One way: ${fH(z[0], z[1])} &lt; ${fH(z[2], z[3])}. In the same parts, that is ${fH(z[0] * z[3], z[1] * z[3])} and ${fH(z[2] * z[1], z[1] * z[3])}.` }, [F(z[0] / z[1], { fr:true, noW:true, al:"The smaller fraction", show:fH(z[0], z[1]) }), F(z[2] / z[3], { fr:true, noW:true, al:"The bigger fraction", show:fH(z[2], z[3]) })], "@0@ &lt; @1@", ([p, q]) => {
    const D = [p.fn, p.fd, q.fn, q.fd]; if(!p.frac || !q.frac) return { invalid:"Make two fractions, each with a top and a bottom." }; if(D.slice().sort().join() !== S4.slice().sort().join()) return { nudge:`Use each of the digits ${listAnd(S4.map(String))} once.` }; if(p.x >= 1 || q.x >= 1) return `${fH(...(p.x >= 1 ? [p.fn, p.fd] : [q.fn, q.fd]))} is more than 1.`; return p.x < q.x || `${fH(p.fn, p.fd)} is more than ${fH(q.fn, q.fd)}. In the same parts: ${fH(p.fn * q.fd, p.fd * q.fd)} and ${fH(q.fn * p.fd, p.fd * q.fd)}.`; });
}
function cmFits(level){
  for(let i = 0; i < 400; i++){ const D = pick([10, 12, 15, 16, 18, 20, 24]), A = frR(2, 6), B = frR(2, 6), lo = A[0] / A[1] * D, hi = B[0] / B[1] * D, W = upTo(D + 1).filter(c => c > lo + 1e-9 && c < hi - 1e-9); if(W.length < 2 || W.length > 6 || A[1] === B[1]) continue; const inc = upTo(D + 1).filter(c => c >= lo - 1e-9 && c <= hi + 1e-9).length;
    return FORMQ({ cat:"cm-btw", key:"fits", q:`${FRB("□", D)} is more than ${fH(...A)} and less than ${fH(...B)}. The box holds a whole number.`, why:() => `${fH(...A)} of ${D} is ${vs(r6(lo), 2)} and ${fH(...B)} of ${D} is ${vs(r6(hi), 2)}. The whole numbers between them are ${listAnd(W.map(String))}: ${wordN(W.length)} of them.` },
      [rowF("One number that fits", F(W[0], { al:"One number that fits", test:r => !isInt(r.x) || r.frac ? { nudge:"It has to be a whole number." } : W.includes(r.x) ? true : eqv(r.x, lo) ? `${fH(r.x, D)} is equal to ${fH(...A)}. It has to be more.` : eqv(r.x, hi) ? `${fH(r.x, D)} is equal to ${fH(...B)}. It has to be less.` : `${fH(r.x, D)} is ${r.x < lo ? `less than ${fH(...A)}` : `more than ${fH(...B)}`}.` })), rowF("How many whole numbers fit?", Fn(W.length, {}, [[inc, "The ends don’t count: it can’t be equal to either of them."], [hi - lo, "Count the whole numbers between the two ends."]]))]); } return null;
}
function cmVia(level){
  for(let i = 0; i < 900; i++){ const [n, p] = frR(3, 7), g = rnd(2, 4), k = rnd(2, 8); if(!prop(g, k) || k <= g || k % g === 0 || p * k > 50) continue; const a = n * g, b = p * g, D = p * k, N = n * k;
    return NUMQ({ cat:"cm-same", key:"via", q:"What is the missing number?", ...wbQ({ kind:"miss", n:a, d:b, D, want:"top" }, { after:true, view:VIEW.wb }), calc:false, why:() => `${b} doesn’t go into ${D}. So make it simpler first: ${fH(a, b)} = ${fH(n, p)}. Then × ${k}: ${fH(n, p)} = ${fH(N, D)}.` }, [Fn(N, { al:"The missing number" }, [[a + D - b, "Adding the same to both changes the amount."], [a, "The parts are smaller, so you need more of them."], [k, "That is what the simplest form is multiplied by."]])], `${FR(a, b)} = ${FRB("@0@", D)}`); } return null;
}
const RECF = [[1, 3, "0.33"], [2, 3, "0.67"], [2, 3, "0.66"], [1, 6, "0.17"], [5, 6, "0.83"], [1, 9, "0.11"], [4, 9, "0.44"], [5, 9, "0.56"], [2, 11, "0.18"], [7, 9, "0.78"]];
function cmRec(level){
  const [n, d, t] = pick(RECF), F_ = rat(n, d), D = decOf(F_), up = +t > F_.v, dots = `${D.w}.${D.s}${D.rep}`, full = dH(F_), stop1 = `0.${(D.s + D.rep.repeat(3)).slice(0, 3)}`;
  return FORMQ({ cat:"cm-dec", key:"rec", q:`Compare ${fH(n, d)} with ${t}.`, why:() => `${fH(n, d)} = ${n} ÷ ${d} = ${full}. The digits repeat for ever. ${t} is close, but it is a little ${up ? "more" : "less"}.` },
    [rowOrd(`${fH(n, d)} is`, [[`less than ${t}`, `Write out more digits of ${n} ÷ ${d}: 0.${(D.s + D.rep.repeat(5)).slice(0, 5)}…`], [`equal to ${t}`, `${t} stops, and ${n} ÷ ${d} never does.`], [`more than ${t}`, `Write out more digits of ${n} ÷ ${d}: 0.${(D.s + D.rep.repeat(5)).slice(0, 5)}…`]], up ? 0 : 2), rowPick(`${fH(n, d)} as an exact decimal`, [[full], [t, "That is rounded."], [stop1, "That stops after three digits. The real one goes on."], [`0.${(D.s + D.rep.repeat(5)).slice(0, 5)}`, "However many digits you write, it still stops."]].filter((z, i, A) => i === 0 || A.findIndex(y => plainM(y[0]) === plainM(z[0])) === i).slice(0, 3))]);
}
const ASNC = [
  ["Cut every part of a bar into 3. The fraction shaded stays the same amount.", "a", "Cutting every part never changes how much is shaded."], ["Between two different fractions there is another fraction.", "a", "You can always cut into smaller parts, so there is always one between."], ["A fraction with its top bigger than its bottom is more than 1. (Both are positive.)", "a", "More parts than one whole has is more than 1."], ["Add 1 to the top and to the bottom of a fraction between 0 and 1. The new fraction is bigger.", "a", "One more part, and it is shaded: it gets closer to 1."],
  ["The fraction with the bigger bottom number is the smaller one.", "s", `It depends on the tops as well: ${fH(1, 5)} is less than ${fH(1, 2)}, but ${fH(4, 5)} is more.`], ["The decimal with more digits is the bigger one.", "s", "0.25 is more than 0.2, but 0.15 is less."], ["Of two fractions, the one with the bigger top is bigger.", "s", `${fH(3, 5)} is more than ${fH(2, 5)}, but ${fH(3, 8)} is less than ${fH(2, 3)}.`], ["A decimal between 0 and 1 is more than a half.", "s", "0.7 is, and 0.3 isn’t."],
  ["Of two negative numbers, the one further from 0 is greater.", "n", "Below zero, further from 0 is further to the left, so it is less."], ["Halve the top and the bottom of a fraction (not 0), and it is half the amount.", "n", "Dividing both by 2 joins the parts up. The amount stays the same."], ["Two fractions have the same top (more than 0). The one with the bigger bottom is bigger.", "n", "A bigger bottom means smaller parts, so it is less."], ["Put a 0 on the right-hand end of a decimal that is more than 0. It is 10 times bigger.", "n", "0.4 and 0.40 are the same amount."]
];
const cmAsn = level => asnQ({ cat:"cm-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASNC, 3);
function cmBest(level){
  for(let i = 0; i < 500; i++){ const [a, b] = [pick([20, 25, 40]), pick([25, 30, 40, 50])], P = shuffle(PEOPLE).slice(0, 3); if(a === b) continue; const x = rnd(Math.ceil(a * .7), a - 1), y = rnd(Math.ceil(b * .7), b - 1), X = 100 * x / a, Y = 100 * y / b, Z = rnd(70, 95); if(!isInt(r6(X)) || Math.abs(X - Y) < .8 || Math.abs(X - Z) < .8 || Math.abs(Y - Z) < .8 || Math.max(X, Y, Z) - Math.min(X, Y, Z) > 9 || !isInt(r6(Y))) continue; const V = [X, Y, Z], w = V.indexOf(Math.max(...V)), mis = a - x < b - y ? 0 : 1;
    return FORMQ({ cat:"cm-big", key:"best", calc:true, q:`Three students did different tests. ${P[0]} got ${x} out of ${a}, ${P[1]} got ${y} out of ${b}, and ${P[2]} got ${Z}%. Who did best?`, why:() => `Write them all as percentages: ${fH(x, a)} = ${vs(X)}%, ${fH(y, b)} = ${vs(Y)}%, and ${Z}%. So ${P[w]} did best.` },
      [rowF(`${P[0]}, as a percentage`, Fn(r6(X), { unit:"%" }, [[r6(X / 100), "That is the decimal. Write it as a percentage."], [x, `${x} out of ${a}. How many is that out of 100?`]])), rowF(`${P[1]}, as a percentage`, Fn(r6(Y), { unit:"%" }, [[r6(Y / 100), "That is the decimal. Write it as a percentage."], [y, `${y} out of ${b}. How many is that out of 100?`]])), rowPick("Who did best?", [[P[w]], ...upTo(3).filter(j => j !== w).map(j => [P[j], j === mis ? "Fewer marks lost doesn’t settle it: the tests have different totals." : "Compare the three percentages."])])]); } return null;
}
function cmZoom(level){
  const Z = pick([[FN(1, 3), DN("0.36"), .3], [FN(2, 3), DN("0.62"), .6], [FN(3, 8), PCN("31"), .3], [FN(1, 6), DN("0.12"), .1], [FN(5, 8), PCN("67"), .6], [FN(4, 9), DN("0.48"), .4], [FN(7, 8), DN("0.82"), .8], [FN(1, 8), PCN("18"), .1], [FN(5, 9), PCN("52"), .5], [FN(3, 7), DN("0.47"), .4], [FN(5, 6), PCN("88"), .8]]), X = shuffle([Z[0], Z[1]]), a = Z[2], b = r6(a + .1), D3 = x => vs(x.q.v, 3);
  return BDQ({ cat:"cm-line", key:"zoom", q:`This line goes from ${vs(a)} to ${vs(b)}. Put ${listAnd(X.map(nmH))} on it. Close is good enough.`, why:() => `Each small space is 0.01. ${X.map(x => `${nmH(x)} ${x.k === "f" ? `= ${x.n} ÷ ${x.d} ${decOK(x.q) ? "=" : "≈"} ${D3(x)}` : x.k === "p" ? `= ${dH(x.q)}` : `is ${Math.round((x.q.v - a) * 100)} spaces from ${vs(a)}`}.`).join(" ")}` }, { mode:"line", X, a, b, small:.01, big:[a, b], lab:v => vs(r6(v)), tol:.0036, whyX:(i, v) => `You put ${nmH(X[i])} near ${vs(v, 2)}.` });
}
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it. Medium:
   say why first. Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  cm:typeof cmRope === "undefined" ? null : {
    sweet:[cmCut, cmRope, cmTop, cmMixed, cmArrow, cmHalf, cmShade, cmSquare, cmPlace, cmOrd],
    mild:[cmHcf, cmJoin, cmMiss, cmMult, cmDecL, cmImp, cmPlace, cmEqual, cmOne, cmOrd],
    medium:[cmWay, cmDen, cmNeg, cmBoth, cmMis, cmPlace, cmSteps, cmBtwD, cmShadeB, cmOrd],
    spicy:[cmBtwF, cmVia, cmDigits, cmRec, cmFits, cmAsn, cmZoom, cmBest, level => half() ? cmMis(level) : cmBtwD(level), cmOrd] },
  mn:typeof mnOne === "undefined" ? null : {
    sweet:[mnOne, mnName, mnAddS, mnFill, mnParts, mnSubS, mnLand, mnTwo, mnExact, mnProb],
    mild:[mnWhich, mnOver, mnWhole, mnCut, mnSub, mnHops, mnAdd, mnMis, mnMiss, mnProb],
    medium:[mnAbout, mnEnough, mnAdd, mnWhole, mnEasy, mnSub, mnMis, mnMiss, mnPyr, mnTwoStep],
    spicy:[mnComp, mnSub, mnMake, mnWhole, mnLines, mnPyr, mnTime, mnAsn, mnThree, mnTri] },
  md:typeof mdHalf === "undefined" ? null : {
    sweet:[mdHalf, mdFitH, mdRectD, mdRows, mdDrag, mdSort, mdRectF, mdTank, mdFit, mdProb],
    mild:[mdWhich, mdPoint, mdFitD, mdMulF, mdTank, mdHalf, mdMulM, mdRecip, mdEst, mdProb],
    medium:[mdSame, mdPieces, mdFit, mdMis, mdCalc, mdOne, mdArea, mdTrust, mdMissF, mdProb],
    spicy:[mdNeg, mdFit, mdMakeD, mdStory, mdPieces, mdSmall, mdAsn, level => half() ? mdMakeM(level) : mdTrust(level), mdFull, mdBuy] },
  eo:typeof mxNeed === "undefined" ? null : { sweet:[mxSortJ, mxWay, mxNeed], mild:[mxNeed, mxWay, mxSortJ], medium:[mxPair, mxWay, mxChain, mxNeed], spicy:[mxChain, mxPair, mxNeed] },
  mx:typeof mxNeed === "undefined" ? null : { sweet:[mxChance, mxEq], mild:[mxMean, mxEq, mxArea, mxChance], medium:[mxEq, mxArea, mxMean, mxChance], spicy:[mxEq, mxChance, mxMean, mxArea] }
};
/* Mixed: from all three papers, two questions of Exact or about? (eo), and one or two inside other topics (mx) */
const MIXPAT = { sweet:["cm", "mn", "eo", "md", "cm", "mx", "mn", "md", "eo", "cm"], mild:["mn", "cm", "eo", "md", "mx", "cm", "md", "eo", "mn", "mx"], medium:["cm", "md", "eo", "mn", "mx", "md", "eo", "cm", "mn", "mx"], spicy:["md", "cm", "eo", "mn", "mx", "cm", "eo", "md", "mx", "mn"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__FRQ_DEBUG__) console.error(e); } } return last; };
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
const DROPS = new Set(["live", "try", "vote", "tem"]);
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
  if(s.t === "bd") return bdHTML(it, s);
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
  const box = i => { if(s.t === "num" && s.fields[i].fr) return frBox(s, i, lock, s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "") + (s.fields[i].unit ? `<span class="unitS">${s.fields[i].unit}</span>` : ""); const f = s.t === "eqn" ? { w:"eqnI" } : s.fields[i], m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);
  const nf = false, tf = s.fields.some(f => f.fr) && !lock;
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  Calc.sync(it); loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "bd" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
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
  "cm-fac":"The highest common factor", "cm-same":"Equivalent fractions", "cm-simp":"Simplest form", "cm-mix":"Mixed numbers, fractions and decimals", "cm-big":"Which fraction is bigger, and why", "cm-dec":"Comparing decimals", "cm-line":"Numbers on a number line", "cm-ord":"Putting numbers in order", "cm-btw":"Finding a number between two others", "cm-mis":"Explaining what is true and what isn’t",
  "mn-est":"Looking at the parts first", "mn-add":"Adding mixed numbers", "mn-sub":"Subtracting mixed numbers", "mn-whole":"Taking from a whole number", "mn-cut":"Cutting up a whole", "mn-miss":"Finding a missing number", "mn-prob":"Problems with mixed numbers", "mn-easy":"Finding an easier way", "mn-make":"Making mixed numbers that fit", "mn-mis":"Finding and explaining mistakes",
  "md-size":"More or less than you started with?", "md-rect":"Multiplying as an area", "md-mul":"Multiplying fractions and decimals", "md-fit":"Dividing: how many fit?", "md-recip":"Why we turn the fraction over", "md-est":"Estimating and checking", "md-prob":"Problems with × and ÷", "md-make":"Making numbers that fit", "md-mis":"Explaining mistakes with × and ÷",
  "mx-abt":"Exact or about?", "mx-way":"Round up, or round down?", "mx-chain":"When to round", "mx-eq":"In equations", "mx-chance":"In probability", "mx-mean":"In averages", "mx-area":"In perimeter and area"
};
const SUB = {
  cm:"Ten questions on comparing: the same amount written another way, which is bigger and why, and every kind of number on one line.",
  mn:"Ten questions on adding and taking away mixed numbers, and taking a fraction from a whole number.",
  md:"Ten questions on multiplying and dividing: more or less than you started with, a rectangle’s area, and how many fit.",
  mix:"Ten questions from all three, with exact or about, equations, chance, averages and area joined in."
};
const DESC = {
  cm:{ sweet:"Shade bars, read a number line, and see which part is bigger.", mild:"Count in the same parts. Simplest form, tenths and hundredths.", medium:"Say why first. Quick ways to compare, and numbers below zero.", spicy:"Find numbers that fit between, and say what is always true." },
  mn:{ sweet:"The parts are the same size. Count them, on bars and lines.", mild:"The parts can make another whole. Cut one whole up.", medium:"Not enough to take from, and parts of different sizes.", spicy:"Make numbers that fit, find the mistake, and longer problems." },
  md:{ sweet:"Is it more or less? Rectangles, glasses and pieces.", mild:"Tenths of tenths, and how many fit with nothing left over.", medium:"Some is left over. Estimate, then use the calculator.", spicy:"Make a question to fit the answer, and explain the rules." },
  mix:{ sweet:"Parts of bars, how many fit, and exact or about.", mild:"Count in the same parts, in stories and shapes.", medium:"Estimate, compare and explain, with a calculator for some.", spicy:"Rounding too early, equations, and numbers that fit." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.fractionsQuiz.calc";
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
    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. Think about the parts.", "warn"); return; }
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
    const set = (inp, val) => { if(inp.dataset.fr != null){ const A = [...$("qCard").querySelectorAll(`[data-fr="${inp.dataset.fr}"]`)]; inp = lastInput = A[0]; A.forEach(e => { e.value = ""; }); } inp.value = val; if(inp.dataset.fr != null){ s.vals[+inp.dataset.fr] = val; } else s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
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
    tool:CFG.tool, topic:"number", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__FRQ__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
