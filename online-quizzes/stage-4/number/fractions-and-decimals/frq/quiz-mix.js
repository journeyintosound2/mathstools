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
ENG.hm = (function(HOOK){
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
     HOW MANY FIT?: settings
     ===================================================================== */
  const STORE = "mmt.howManyFit.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Bigger or smaller?", 2:"Rectangle", 3:"How many fit?", 4:"Turn it over", 5:"About how much?" };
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
     THE QUESTIONS: numbers are kept the way they are written, "2 1/2" or "0.35"
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], F_A = "#bfdbfe", F_B = "#fed7aa";
  const q2 = t => N_(t).q, rM = (a, b) => rat(a.n * b.n, a.d * b.d), rD = (a, b) => rat(a.n * b.d, a.d * b.n), rAdd = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d), R1 = n => rat(n, 1), flo = r => Math.floor(r.n / r.d);
  /* a value as the question writes its numbers: decimals, or fractions and mixed numbers */
  const vH = (r, dec) => dec ? `<span class="nw">${dotH(decT(r))}</span>` : r.d === 1 ? vs(r.n) : mxH(r.n, r.d);
  const xOf = (r, dec) => { const w = flo(rat(Math.abs(r.n), r.d)), n = Math.abs(r.n) % r.d; return dec || r.d === 1 ? decOf(r).rep ? RN(`${decOf(r).w}.${decOf(r).s}`, decOf(r).rep, r.n < 0) : DN(decT(r)) : w ? MN(w, n, r.d, r.n < 0) : FN(r.n, r.d); };
  const E2 = L => pick(L);

  /* ---------------- tab 1: a number is stretched, or cut into pieces ---------------- */
  const SORT = { x:{ lo:["0.98", "0.4", "1/3", "0.75", "4/5", "0.09"], hi:["1.02", "1.4", "2 1/2", "4/3", "1.05"] }, d:{ lo:["1.02", "1.4", "2 1/2", "4/3", "1.05"], hi:["0.98", "0.4", "1/3", "0.75", "4/5", "0.09"] } };
  function sortQ(up){   // three calculations: only one is more than the start (up), or only one is less
    const one = up ? "hi" : "lo", two = up ? "lo" : "hi", o = pick(["x", "d"]), used = [], get = (op, k) => { const L = SORT[op][k].filter(z => !used.includes(z)), z = pick(L); used.push(z); return [op, z]; };
    return [get(o, one), get("x", two), get("d", two)];
  }
  function mkBig(l){
    const m = (S_, K) => { const s = E2(S_), k = E2(K); return { kind:"mul", s, k }; }, d = (S_, K) => { const s = E2(S_), k = E2(K); return { kind:"div", s, k }; };
    if(l === "sweet") return pick([() => m([8, 12, 16, 20], ["1/2", "1/4", "1/2", "1 1/2"]), () => d([4, 6, 8, 10], ["1/2", "1/2", "1/4", "1/3"])])();
    if(l === "mild") return pick([() => m([12, 20, 24, 40], ["3/4", "0.9", "0.1", "1.1", "1 1/4"]), () => { const s = pick([10, 15, 20, 30]); return { kind:"mul", s, k:pick(["0.8", "2/5", "0.6", "1.2"]) }; }, () => d([3, 4, 5, 6], ["1/5", "0.25", "0.2", "0.1"]), () => d([6, 12], ["2/3", "3/4", "1.5"])])();
    if(l === "med") return { kind:"sort", s:pick([15, 24, 36, 50, 120]), A:sortQ(true), B:sortQ(false), k:pick(["0.25", "0.5", "0.1", "0.2"]) };
    return Math.random() < .5 ? { kind:"neg", s:pick([6, 8, 10, 12, 20]), k:pick(["1/2", "0.5", "1/4", "0.2", "0.1"]) } : { kind:"sort", s:pick(["0.6", "3/4", "0.08", "2/3"]), A:sortQ(true), B:sortQ(false), k:pick(["0.25", "0.5", "0.1", "0.2"]) };
  }

  /* ---------------- tab 2: the area of a rectangle, a down and b across ---------------- */
  function mkRect(l){
    const f = (lo, hi) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1) return `${n}/${d}`; } }, t = (a, b) => (rnd(a, b) / 10).toFixed(1), nz = f_ => { for(;;){ const x = f_(); if(+x % 1) return x; } };
    const mk = (a, b) => ({ kind:"rect", a:String(a), b:String(b), dec:/\./.test(`${a}${b}`) });
    if(l === "sweet") return pick([() => mk(rnd(2, 3), t(2, 9)), () => mk(t(2, 6), t(2, 9)), () => mk(rnd(2, 3), f(3, 6)), () => mk("1/2", f(3, 5))])();
    if(l === "mild") return pick([() => mk(t(1, 9), t(1, 9)), () => mk(rnd(2, 3), `2 ${f(2, 5)}`), () => mk(rnd(2, 3), nz(() => t(12, 28))), () => mk(f(3, 6), f(3, 6))])();
    if(l === "med") return pick([() => mk(`1 ${f(2, 4)}`, `${rnd(1, 2)} ${f(2, 5)}`), () => mk(nz(() => t(11, 19)), nz(() => t(11, 28))), () => mk(f(2, 4), `2 ${f(2, 5)}`), () => mk(t(2, 9), nz(() => t(12, 28)))])();
    return pick([() => mk(`2 ${f(2, 5)}`, `3 ${f(2, 5)}`), () => mk(nz(() => t(21, 28)), nz(() => t(21, 38))), () => mk(`1 ${f(3, 6)}`, `2 ${f(3, 6)}`)])();
  }

  /* ---------------- tab 3: how many b fit in a ---------------- */
  const FITC = [{ t:"Ribbon", u:"m", q:(a, b) => `How many ${b} m pieces can you cut from ${a} m of ribbon?` }, { t:"Juice", u:"L", q:(a, b) => `How many ${b} L glasses can you fill from ${a} L of juice?` }, { t:"A walk", u:"km", q:(a, b) => `A lap is ${b} km. How many laps make ${a} km?` }];
  function fitQ(a, b){ const A = q2(a), B = q2(b), dec = /\./.test(a + b), p = dec ? Math.pow(10, Math.max(N_(a).dp || 0, N_(b).dp || 0)) : 0, L = dec ? p : lcm(A.d, B.d); return { L, N:Math.round(A.v * L), M:Math.round(B.v * L), dec }; }
  function mkFit(l){
    const f = (lo, hi, ok) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1 && (!ok || ok(n, d))) return `${n}/${d}`; } }, t = (a, b) => (rnd(a, b) / 10).toFixed(1);
    const go = (F, ok) => { for(let i = 0; i < 900; i++){ const [a, b] = F(), Z = fitQ(a, b); if(Z.N > 0 && Z.N !== Z.M && Z.N <= (Z.dec ? 400 : 48) && (Z.dec || Z.L <= 24) && Z.N / Z.M <= 12 && ok(Z)) return { kind:"fit", a, b, c:rnd(0, 2) }; } return { kind:"fit", a:"2", b:"3/4", c:0 }; }, whole = Z => Z.N % Z.M === 0, part = Z => Z.N % Z.M !== 0 && Z.N > Z.M;
    if(l === "sweet") return pick([() => go(() => [String(rnd(2, 5)), f(2, 5, n => n === 1)], whole), () => go(() => [String(rnd(1, 3)), pick(["0.1", "0.2", "0.5"])], whole), () => go(() => { const d = rnd(3, 8); return [`${rnd(2, d - 1)}/${d}`, `1/${d}`]; }, whole)])();
    if(l === "mild") return pick([() => go(() => [String(rnd(2, 6)), f(3, 6, n => n > 1)], whole), () => go(() => [t(6, 36), t(2, 9)], whole), () => go(() => { const d = rnd(4, 10); return [`${rnd(3, d - 1)}/${d}`, `${rnd(2, 4)}/${d}`]; }, Z => whole(Z) || part(Z)), () => go(() => [String(rnd(1, 3)), f(3, 5, n => n > 1)], part)])();
    if(l === "med") return pick([() => go(() => [String(rnd(1, 4)), f(3, 6, n => n > 1)], part), () => go(() => [f(2, 6), f(2, 6)], part), () => go(() => [`${rnd(1, 2)} ${f(2, 4)}`, f(2, 5)], part), () => go(() => [t(6, 36), pick(["0.25", "0.15", "0.05", "0.12"])], whole), () => go(() => [t(6, 30), t(3, 9)], Z => part(Z) && [2, 4, 5].includes(Z.M / gcd(Z.N, Z.M)))])();
    return pick([() => go(() => [f(2, 6), f(2, 8)], Z => Z.N < Z.M), () => go(() => [`${rnd(2, 3)} ${f(2, 4)}`, `1 ${f(2, 4)}`], part), () => go(() => [f(5, 9), f(3, 6)], part), () => go(() => [t(2, 7), t(5, 9)], Z => Z.N < Z.M && [2, 4, 5, 8].includes(Z.M / gcd(Z.N, Z.M))), () => go(() => [`${rnd(1, 3)} ${f(3, 5)}`, f(2, 6, n => n > 1)], part)])();
  }

  /* ---------------- tab 4: some of it is this much. How much is all of it? ---------------- */
  const TANK = [{ t:"A water tank", x:"tank", xs:"tanks", u:"L", w:"a full tank" }, { t:"A trip", x:"trip", xs:"trips", u:"min", w:"the whole trip", h:"long" }, { t:"A roll of tape", x:"roll", xs:"rolls", u:"m", w:"a full roll", h:"long" }, { t:"A bag of rice", x:"bag", xs:"bags", u:"kg", w:"a full bag" }];
  function mkOver(l){
    const c = () => rnd(0, 3), fr = (lo, hi, ok) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1 && (!ok || ok(n, d))) return [n, d]; } };
    const tank = (z, m) => ({ kind:"tank", n:z[0], d:z[1], m:String(m), c:c() }), one = (z, a) => ({ kind:"one", n:z[0], d:z[1], a });
    if(l === "sweet") return tank([1, rnd(2, 6)], rnd(2, 8));
    if(l === "mild"){ const z = fr(3, 6, n => n > 1); return Math.random() < .75 ? tank(z, z[0] * rnd(2, 6)) : one([1, rnd(2, 6)], rnd(3, 6)); }
    if(l === "med"){ const z = fr(3, 7, n => n > 1); return Math.random() < .5 ? one(z, rnd(2, 6)) : tank(z, (() => { let m; do m = rnd(3, 11); while(m % z[0] === 0); return m; })()); }
    return pick([() => { const d = rnd(2, 4), w = rnd(1, 2), n = w * d + rnd(1, d - 1); return gcd(n, d) === 1 ? tank([n, d], n * rnd(2, 5)) : tank([5, 2], 15); }, () => { const z = fr(3, 5, n => n > 1), y = fr(2, 5, (n, d) => n * z[1] !== z[0] * d); return tank(z, `${y[0]}/${y[1]}`); }, () => one(fr(4, 9, n => n > 1), rnd(3, 7))])();
  }

  /* ---------------- tab 5: problems. One of them is r, there are q of them, and that makes t ---------------- */
  /* words: t_, q_, r_ ask for the total, how many, and one of them; ob "of a tin" when there is less than one; wh what is counted, when only full ones count */
  const PC = {
    app:{ t:"Apples", o:"1 kg", rU:"$", qU:"kg", tU:"$", t_:(r, q) => `Apples cost ${r} a kilogram. How much does ${q} cost?`, q_:(r, t) => `Apples cost ${r} a kilogram. How much can you buy for ${t}?`, r_:(q, t) => `${q} of apples costs ${t}. What does 1 kg cost?` },
    chs:{ t:"Cheese", o:"1 kg", rU:"$", qU:"kg", tU:"$", t_:(r, q) => `Cheese costs ${r} a kilogram. How much does ${q} cost?`, q_:(r, t) => `Cheese costs ${r} a kilogram. How much can you buy for ${t}?`, r_:(q, t) => `${q} of cheese costs ${t}. What does 1 kg cost?` },
    rib:{ t:"Shelves", o:"1 shelf", rU:"m", qU:"shelves", ob:"of a shelf", tU:"m", wh:"shelves", t_:(r, q, v) => `Each shelf is ${r} long. How much timber ${v} ${q} use?`, q_:(r, t) => `Each shelf is ${r} long. How many can you cut from ${t} of timber?`, r_:(q, t) => `${q} use ${t} of timber. How long is each one?` },
    gla:{ t:"Juice", o:"1 glass", rU:"L", qU:"glasses", ob:"of a glass", tU:"L", wh:"glasses", t_:(r, q, v) => `A glass holds ${r}. How much juice ${v} ${q} hold?`, q_:(r, t) => `A glass holds ${r}. How many glasses can you fill from ${t} of juice?`, r_:(q, t) => `${t} of juice fills ${q}. How much does each glass hold?` },
    wlk:{ t:"Walking", o:"1 h", rU:"km", qU:"h", ob:"of an hour", tU:"km", t_:(r, q) => `Ava walks ${r} in an hour. How far does she walk in ${q}?`, q_:(r, t) => `Ava walks ${r} in an hour. How many hours does it take her to walk ${t}?`, r_:(q, t) => `Ava walks ${t} in ${q}. At that speed, how far does she walk in an hour?` },
    pnt:{ t:"Paint", o:"1 tin", rU:"m\u00b2", qU:"tins", ob:"of a tin", tU:"m\u00b2", t_:(r, q, v) => `A tin of paint covers ${r}. How much ${v} ${q} cover?`, q_:(r, t) => `A tin of paint covers ${r}. How many tins of paint cover ${t}?`, r_:(q, t, v) => `${q} ${v === "does" ? "covers" : "cover"} ${t}. How much does a full tin cover?` },
    rec:{ t:"Baking", o:"1 batch", rU:"cups", qU:"batches", ob:"of a batch", tU:"cups", t_:(r, q, v) => `One batch of biscuits uses ${r} of flour. How much ${v} ${q} use?`, q_:(r, t) => `One batch of biscuits uses ${r} of flour. How many batches can you make with ${t}?`, r_:(q, t, v) => `${q} ${v === "does" ? "uses" : "use"} ${t} of flour. How much does one batch use?` },
    lap:{ t:"Laps", o:"1 lap", rU:"km", qU:"laps", ob:"of a lap", tU:"km", t_:(r, q) => `One lap of the oval is ${r}. How far is ${q}?`, q_:(r, t) => `One lap of the oval is ${r}. How many laps make ${t}?`, r_:(q, t) => `${q} of the oval is ${t}. How long is one lap?` }
  };
  /* [context, one of them, how many, what to find, easy numbers to estimate with (when near() doesn’t pick good ones)]. f: how many full ones, and then the third number is the total */
  const PB = {
    sweet:[["app", "4", "1/2", "t"], ["app", "6", "2.5", "t"], ["rib", "0.5", "6", "q"], ["gla", "1/4", "8", "q"], ["gla", "0.2", "10", "q"], ["wlk", "4", "1/2", "t"], ["wlk", "5", "1.5", "t"], ["rec", "1/2", "6", "t"], ["rec", "3", "1/2", "t"], ["lap", "1/2", "7", "t"], ["lap", "0.5", "8", "q"], ["pnt", "10", "1/2", "t"], ["pnt", "12", "1 1/2", "t"], ["rib", "1/2", "10", "q"], ["app", "5", "0.5", "t"], ["lap", "1/4", "12", "q"]],
    mild:[["app", "4.50", "0.8", "t"], ["app", "3.20", "1.5", "t"], ["rib", "0.6", "7", "q"], ["gla", "0.25", "6", "q"], ["gla", "1/3", "9", "q", ["3", "1/3"]], ["wlk", "4.8", "0.5", "t"], ["wlk", "4", "3/4", "t"], ["rec", "3/4", "4", "t"], ["rec", "2/3", "6", "q"], ["lap", "0.4", "9", "q", ["4", "0.5"]], ["lap", "0.4", "12.5", "t", ["0.5", "12"]], ["pnt", "12", "3/4", "t"], ["pnt", "14", "2 1/2", "t"], ["app", "6", "0.4", "t"], ["wlk", "5", "0.6", "t"], ["gla", "0.3", "8", "q"], ["rec", "1 1/2", "3", "t"]],
    med:[["app", "4.60", "1.8", "t"], ["app", "5", "0.8", "r"], ["app", "8", "0.35", "q", ["3", "10"]], ["wlk", "6", "3/4", "r"], ["wlk", "4.5", "0.7", "t", ["5", "0.7"]], ["wlk", "5", "0.7", "q", ["4", "5"]], ["pnt", "16", "3/4", "r"], ["pnt", "12", "2/3", "r"], ["pnt", "15", "2.2", "q", ["30", "15"]], ["rec", "2/3", "2 1/2", "t", ["2/3", "3"]], ["rec", "3/4", "2 1/2", "t"], ["rec", "2/3", "4 1/2", "q"], ["lap", "0.4", "7.5", "q"], ["lap", "3/4", "3 1/3", "q"], ["rib", "0.35", "8", "q", ["3", "0.3"]], ["gla", "0.15", "12", "q"], ["app", "12.50", "0.4", "t", ["12", "0.5"]], ["wlk", "4.8", "1.25", "q"]],
    spicy:[["app", "3.80", "0.65", "t"], ["app", "7.50", "0.36", "r", ["3", "0.5"]], ["wlk", "4 1/2", "2/3", "r"], ["wlk", "5 1/4", "2/3", "q"], ["pnt", "13 1/2", "2/3", "r"], ["pnt", "12.5", "0.64", "r"], ["rec", "1 3/4", "2/3", "t"], ["rec", "1 1/4", "2 2/5", "q"], ["lap", "0.45", "6.2", "t"], ["lap", "2/3", "4 1/2", "q"], ["gla", "0.35", "5", "f", ["5", "0.5"]], ["rib", "0.85", "5.5", "f"], ["rib", "3/4", "5 1/2", "f"], ["gla", "2/5", "3 1/2", "f"], ["chs", "24", "0.125", "q", ["3", "30"]], ["chs", "28.60", "0.35", "t", ["30", "0.3"]]]
  };
  const mkProb = l => { const z = pick(PB[l]); return Object.assign({ kind:"prob", c:z[0], r:z[1], q:z[2], f:z[3] }, z[4] ? { e:z[4] } : {}); };
  /* a calculator answer: is it about right? sl: the slip, what was pressed (1 none, 10 one number ten times too big, 0.1 ten times too small) */
  function mkTrust(l){
    const D = (lo, hi, p) => (rnd(lo, hi) / Math.pow(10, p)).toFixed(p), ok = z => !/0$/.test(z), get = (lo, hi, p) => { for(;;){ const z = D(lo, hi, p); if(!p || ok(z)) return z; } };
    for(;;){
      const op = l === "sweet" ? "x" : pick(["x", "x", "d"]), a = l === "sweet" ? String(rnd(12, 48)) : l === "mild" ? get(21, 98, 1) : l === "med" ? get(120, 980, 1) : get(105, 960, 2), b = l === "sweet" ? get(11, 48, 1) : l === "mild" ? get(11, 95, 1) : l === "med" ? get(2, 9, 1) : pick([get(11, 48, 2), get(12, 88, 1)]);
      const v = op === "x" ? +a * +b : +a / +b; if(op === "d" && !isInt(r6(v * 1000)) || v < .2 || v > 5000 || !neatE(estOf(q2(a), q2(b), op).e)) continue;
      return { kind:"trust", a, b, op, sl:pick([1, 10, .1, 10, .1]) };
    }
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"div", s:6, k:"1/2" }, mild:{ kind:"mul", s:20, k:"3/4" }, med:{ kind:"sort", s:24, A:[["d", "0.75"], ["x", "0.98"], ["d", "1.4"]], B:[["x", "4/5"], ["x", "1.05"], ["d", "1/3"]], k:"0.25" }, spicy:{ kind:"neg", s:12, k:"1/2" } },
    2:{ sweet:{ kind:"rect", a:"0.3", b:"0.4", dec:true }, mild:{ kind:"rect", a:"2", b:"2 1/3", dec:false }, med:{ kind:"rect", a:"1 1/2", b:"2 1/3", dec:false }, spicy:{ kind:"rect", a:"2.3", b:"3.4", dec:true } },
    3:{ sweet:{ kind:"fit", a:"3", b:"1/4", c:0 }, mild:{ kind:"fit", a:"1.2", b:"0.3", c:1 }, med:{ kind:"fit", a:"2", b:"3/4", c:0 }, spicy:{ kind:"fit", a:"1/2", b:"3/4", c:1 } },
    4:{ sweet:{ kind:"tank", n:1, d:4, m:"5", c:0 }, mild:{ kind:"tank", n:3, d:4, m:"6", c:0 }, med:{ kind:"one", n:3, d:4, a:5 }, spicy:{ kind:"tank", n:5, d:2, m:"15", c:0 } },
    5:{ sweet:{ kind:"prob", c:"gla", r:"1/4", q:"8", f:"q" }, mild:{ kind:"prob", c:"app", r:"4.50", q:"0.8", f:"t" }, med:{ kind:"prob", c:"wlk", r:"6", q:"3/4", f:"r" }, spicy:{ kind:"prob", c:"rib", r:"3/4", q:"5 1/2", f:"f" } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mkBig, mkRect, mkFit, mkOver, z => Math.random() < .3 ? mkTrust(z) : mkProb(z)][t - 1](l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(q.kind !== lastK) break; } lastK = q.kind; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.s, q.k, q.A, q.B, q.a, q.b, q.c, q.n, q.d, q.m, q.r, q.q, q.f, q.op, q.sl]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  /* a friendly number close to v, to estimate with */
  function near(v){ if(isInt(v) && v <= 12) return rat(v, 1); if(v >= 200) return rat(Math.round(v / 100) * 100, 1); if(v >= 20) return rat(Math.round(v / 10) * 10, 1); if(v >= 5) return rat(Math.round(v), 1); if(v >= .85) return rat(Math.round(v * 2) / 2, 1); return [[1, 1], [1, 2], [1, 4], [1, 5], [1, 10], [1, 20], [1, 100]].map(z => rat(...z)).sort((a, b) => Math.abs(Math.log(a.v / v)) - Math.abs(Math.log(b.v / v)))[0]; }
  const neatE = e => { const D = decOf(e); return !D.rep && `${D.w}${D.s}`.replace(/^0+/, "").replace(/0+$/, "").length <= 2; };
  function estOf(a, b, op){ const f = op === "x" ? rM : rD, v = f(a, b).v, A = near(a.v), B = near(b.v), T = [[A, B]], r5 = a.v / B.v, p5 = Math.pow(10, Math.floor(Math.log10(r5) + 1e-9)), g5 = Math.max(1, Math.round(r5 / p5));
    if(op === "d" && B.v >= 1) T.push([rM(B, R1(Math.max(1, Math.round(a.v / B.v)))), B], [A, R1(Math.round(b.v))]); T.push([a, B], [A, b]);
    if(op === "d" && B.v >= 1) T.push([rM(B, p5 >= 1 ? R1(g5 * p5) : rat(g5, Math.round(1 / p5))), B]); for(const ok of [neatE, () => true]) for(const [x, y] of T){ const e = f(x, y); if(e.v / v > .66 && e.v / v < 1.5 && ok(e)) return { a:x, b:y, e }; } return { a, b, e:f(a, b) }; }
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "mul" || K === "div" || K === "neg" || K === "sort"){ R.s = typeof q.s === "number" ? rat(q.s, 1) : q2(q.s); R.S = typeof q.s === "number" ? DN(String(q.s)) : N_(q.s); if(q.k){ R.k = q2(q.k); R.K = N_(q.k); R.dec = /\./.test(q.k); R.p = rM(R.s, R.k); R.c = rD(R.s, R.k); } R.v = K === "div" ? R.c : R.p; return R; }
    if(K === "rect"){
      R.A = N_(q.a); R.B = N_(q.b); const a = R.A.q, b = R.B.q; R.dec = !!q.dec; R.da = R.A.k === "d" && a.d > 1 ? Math.pow(10, R.A.dp) : a.d; R.db = R.B.k === "d" && b.d > 1 ? Math.pow(10, R.B.dp) : b.d; R.na = Math.round(a.v * R.da); R.nb = Math.round(b.v * R.db);
      const cut = (r, x) => { const w = flo(r), f = rSub(r, R1(w)); return [w ? { r:R1(w), w:1 } : null, f.n ? { r:f } : null].filter(Boolean); }; R.PA = cut(a); R.PB = cut(b); R.np = R.PA.length * R.PB.length; R.v = rM(a, b);
      R.P = []; R.PA.forEach((x, i) => R.PB.forEach((y, j) => R.P.push({ i, j, a:x.r, b:y.r, v:rM(x.r, y.r) }))); return R;
    }
    if(K === "fit"){ Object.assign(R, fitQ(q.a, q.b)); R.A = N_(q.a); R.B = N_(q.b); R.w = Math.floor(R.N / R.M); R.r = R.N % R.M; R.v = rat(R.N, R.M); R.C = FITC[q.c || 0]; R.same = R.A.q.d === R.B.q.d && !R.dec; return R; }
    if(K === "tank"){ R.f = rat(q.n, q.d); R.m = q2(q.m); R.Mx = N_(q.m); R.dec = /\./.test(q.m); R.one = rD(R.m, R1(q.n)); R.v = rM(R.one, R1(q.d)); R.C = TANK[q.c || 0]; R.fx = q.n > q.d ? MN(Math.floor(q.n / q.d), q.n % q.d, q.d) : FN(q.n, q.d); return R; }
    if(K === "one"){ R.f = rat(q.n, q.d); R.rc = rat(q.d, q.n); R.a = R1(q.a); R.v = rM(R.a, R.rc); return R; }
    if(K === "prob"){
      const C = PC[q.c]; R.C = C; R.r = q2(q.r); if(q.f === "f"){ R.t = q2(q.q); R.q = rD(R.t, R.r); } else { R.q = q2(q.q); R.t = rM(R.r, R.q); } R.dec = /\./.test(q.r + q.q) || C.rU === "$" && !/\//.test(q.r + q.q); R.f = q.f === "f" ? "q" : q.f; R.full = q.f === "f" ? flo(R.q) : 0;
      const fr = (x, src) => /\//.test(src) || !/\./.test(src) && !decOf(x).rep && x.d > 1 && !R.dec ? mxH(x.n, x.d) : vH(x, R.dec); R.wd = (x, u, src) => { const n = u === "$" ? `$${isInt(x.v) ? vs(x.v) : x.v.toFixed(2)}` : src && /\//.test(src) ? nmH(N_(src)) : vH(x, R.dec); if(u === "$") return `<span class="nw">${n}</span>`; if(u === "cups") return `${n} ${x.v <= 1 && x.d === 1 ? "cup" : x.v < 1 ? "of a cup" : "cups"}`; if(C.ob && u === C.qU && x.v < 1) return R.dec && u === "h" ? `${n}\u00a0h` : `${n} ${C.ob}`; const one = x.d === 1 && x.n === 1; return `${n}\u00a0${one && /s$/.test(u) ? ({ shelves:"shelf", glasses:"glass", batches:"batch" }[u] || u.replace(/s$/, "")) : u}`; };
      R.rW = R.wd(R.r, C.rU, q.r); R.qW = R.wd(R.q, C.qU, q.f === "f" ? "" : q.q); R.tW = R.wd(R.t, C.tU, q.f === "f" ? q.q : ""); R.vb = R.q.v <= 1 ? "does" : "do";
      R.txt = R.f === "t" ? C.t_(R.rW, R.qW, R.vb) : R.f === "q" ? C.q_(R.rW, R.tW) : C.r_(R.qW, R.tW, R.vb); R.txt = R.txt.replace(/^([a-z])/, m => m.toUpperCase());
      R.op = R.f === "t" ? "x" : "d"; R.a = R.f === "t" ? R.r : R.t; R.b = R.f === "t" ? R.q : R.f === "q" ? R.r : R.q; R.v = R[R.f]; R.vU = R.f === "t" ? C.tU : R.f === "q" ? C.qU : C.rU; if(q.e){ const [x, y] = q.e.map(q2); R.E = { a:x, b:y, e:R.op === "x" ? rM(x, y) : rD(x, y) }; } else R.E = estOf(R.a, R.b, R.op); R.money = C.rU === "$" && R.f !== "q"; return R;
    }
    /* is it about right? */
    R.a = q2(q.a); R.b = q2(q.b); R.v = q.op === "x" ? rM(R.a, R.b) : rD(R.a, R.b); R.E = estOf(R.a, R.b, q.op); R.sh = rat(Math.round(R.v.v * q.sl * 1e5) / 1e5, 1); const sl = q.op === "x" ? q.sl : 1 / q.sl; R.bx = z => decT(rat(Math.round(R.b.v * z * 1e4), 1e4)); R.sl = sl; R.dec = true; return R;
  }
  const dT = v => decT(rat(Math.round(v * 1e4), 1e4));

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["a", "b", "same", "run", "x", "d", "whole", "count", "est", "pcs", "sum", "imp", "cut", "fit", "left", "one", "all", "in1", "sc", "op", "calc", "judge", "int", "res"];
  const STEPS = { mul:stepsMul, div:stepsDiv, sort:stepsSort, neg:stepsNeg, rect:stepsRect, fit:stepsFit, tank:stepsTank, one:stepsOne, prob:stepsProb, trust:stepsTrust };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  /* the wrong choices, without any that are worth the same as the right one or as each other. L = [[words, reason, value], …] */
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function wrongs(v, L){ const seen = [v]; return L.filter(z => z && isFinite(z[2]) && !seen.some(x => Math.abs(x - z[2]) < 1e-9 * Math.max(1, Math.abs(x))) && seen.push(z[2])).map(z => [z[0], z[1]]); }
  const askV = (q1, right, v, L, o) => askD(q1, [right].concat(wrongs(v, L)), o), XD = { x:"×", d:"÷" };
  const ex = (a, op, b) => `<span class="nw">${a} ${XD[op]} ${b}</span>`;

  /* ---------------- tab 1: bigger or smaller? ---------------- */
  const MUL5 = ["2", "1 1/2", "1", "1/2", "1/4"], DIV5 = ["4", "2", "1", "1/2", "1/4"], MLS = [["m", "More"], ["l", "Less"], ["s", "The same"]], W3 = { m:"more", l:"less", s:"the same" }, side1 = (v, s) => v > s + 1e-9 ? "m" : v < s - 1e-9 ? "l" : "s";
  const RULE1 = "Multiplying by less than 1 makes it <b>smaller</b>. Dividing by less than 1 makes it <b>bigger</b>. With 1, nothing changes.";
  function stepsMul(add, q, R, set){
    const s = q.s, K = nmH(R.K), k = R.k.v, v = vH(R.v, R.dec);
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA(`Will ${ex(s, "x", K)} be more than ${s}, or less?`, MLS) });
    add("see", "Watch it", "", { dur:1800, say:`${ex(s, "x", K)} = ${v}. ${k < 1 ? `That is only part of ${s}, so it is <b>less</b>.` : `That is all of ${s} and some more, so it is <b>more</b>.`}`, tipNow:() => (k < 1 ? `Less than 1 lot of ${s}.` : `More than 1 lot of ${s}.`) + verdict("vote", W3, side1(R.v.v, s)), w:[LINE(`${s} × ${K} = ${v}`, { ans:true })] });
    if(set.what) add("why", "What does it mean?", `Think of ${ex(s, "x", K)} without a calculator.`, { ask:askD(`What is ${ex(s, "x", K)}?`, [k < 1 ? [`${K} of ${s}`, Yes(`so it is less than all of it.`)] : [`${s}, and ${vH(rSub(R.k, R1(1)), R.dec)} of ${s} more`, Yes(`more than 1 lot of ${s}.`)], [`${s} and ${K} more`, `That is ${s} + ${K}.`], k < 1 ? [`${s} cut into pieces of ${K}`, `Cutting into pieces is dividing.`] : [`${s} pieces of 1`, `That is ${s} × 1.`]]) });
    add("run", "Change what you multiply by", `The dashed line is ${s}.`, { ask:askD(`When is the answer less than ${s}?`, [["When you multiply by less than 1", Yes(`less than 1 lot of ${s}.`)], ["When you multiply by a fraction", `1${FR(1, 2)} is ${FR(3, 2)}, a fraction too. It makes ${s} bigger.`], ["Never. Multiplying makes things bigger", `Look at × ${FR(1, 2)}.`]], { ms:2600 }), w:MUL5.map(z => LINE(`${s} × ${nmH(N_(z))} = ${vH(rM(R.s, q2(z)))}`, { gate:"run" })) });
    add("rule", "The rule", "Think of 1 as the place where nothing changes.", { say:RULE1, w:[SENT(RULE1)] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }
  function stepsDiv(add, q, R, set){
    const s = q.s, K = nmH(R.K), k = R.k.v, v = vH(R.v, R.dec);
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA(`Will ${ex(s, "d", K)} be more than ${s}, or less?`, MLS) });
    add("see", "How many fit?", "", { dur:2200, lin:.1, say:`${ex(s, "d", K)} asks how many pieces of ${K} fit in ${s}. <b>${v}</b> of them.`, tipNow:() => (k < 1 ? `Each piece is less than 1, so more than ${s} of them fit.` : `Each piece is more than 1, so fewer than ${s} fit.`) + verdict("vote", W3, side1(R.v.v, s)), w:[LINE(`${s} ÷ ${K} = ${v}`, { ans:true })] });
    add("run", "Change the size of the pieces", `Always ${s} long. Only the pieces change.`, { ask:askD(`When is the answer more than ${s}?`, [["When you divide by less than 1", Yes("smaller pieces, so more of them fit.")], ["When you divide by more than 1", "Look at ÷ 4. How many pieces fit?"], ["Never. Dividing makes things smaller", `Look at ÷ ${FR(1, 2)}.`]], { ms:2600 }), w:DIV5.map(z => LINE(`${s} ÷ ${nmH(N_(z))} = ${vH(rD(R.s, q2(z)))}`, { gate:"run" })) });
    if(set.what || set.tem) add("half", "Is it halving?", `Look at ÷ 2 and ÷ ${FR(1, 2)}.`, { ask:askD(`Is ${ex(s, "d", FR(1, 2))} the same as half of ${s}?`, [["No, they are different", Yes(`half of ${s} is ${ex(s, "d", 2)} = ${vH(rat(s, 2))}. But ${2 * s} halves fit in ${s}.`)], [`Yes, both are ${vs(s / 2)}`, `How many halves fit in ${s}?`], [`Yes, both are ${2 * s}`, `Half of ${s} is ${vH(rat(s, 2))}.`]]), w:[SENT(`Half of ${s} is ${s} ÷ 2, or ${s} × ${FR(1, 2)}.`, { gate:"half" })] });
    add("rule", "The rule", "Think of 1 as the place where nothing changes.", { say:RULE1, w:[SENT(RULE1)] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }
  function why1([op, z], s){ const k = q2(z).v, Z = nmH(N_(z)); return op === "x" ? k < 1 ? `less than 1 lot of ${s}, so it is smaller.` : `more than 1 lot of ${s}, so it is bigger.` : k < 1 ? `pieces of ${Z} are smaller than 1, so more than ${s} of them fit.` : `pieces of ${Z} are bigger than 1, so fewer than ${s} of them fit.`; }
  function stepsSort(add, q, R, set){
    const s = nmH(R.S), E = z => ex(s, z[0], nmH(N_(z[1]))), Q = (id, L, more) => add(id, more ? "Which one is more?" : "Which one is less?", "You don’t need to work them out. Compare each number with 1.", { ask:askD(`Which one is <b>${more ? "more" : "less"}</b> than ${s}?`, L.map((z, i) => [E(z), i ? cap(why1(z, s)) : Yes(why1(z, s))]), { ms:1600 }), w:[LINE(`${E(L[0])} ${more ? "&gt;" : "&lt;"} ${s}`, { gate:id, ans:true })] });
    Q("a", q.A, true); Q("b", q.B, false);
    const k = R.k, K = nmH(R.K), t = rD(R1(1), k); add("same", "The same answer", `How many ${K}s make 1?`, { ask:askD(`Which one is the same as ${ex(s, "d", K)}?`, [[ex(s, "x", vH(t)), Yes(`${vH(t)} lots of ${K} fit in every 1.`)], [ex(s, "x", K), `That is less than ${s}. Dividing by ${K} makes more.`], [ex(s, "d", vH(t)), `That is less than ${s}. Dividing by ${K} makes more.`]]), w:[LINE(`${s} ÷ ${K} = ${s} × ${vH(t)}`, { gate:"same" })] });
    add("rule", "The rule", "Think of 1 as the place where nothing changes.", { say:RULE1, w:[SENT(RULE1)] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }
  function stepsNeg(add, q, R, set){
    const s = q.s, K = nmH(R.K), M = MINUS, nk = `(${M}${K})`, p = `${M}${vH(R.p, R.dec)}`, c = `${M}${vH(R.c, R.dec)}`, O3 = (a, b, d) => [[`Between ${M}${s} and 0`, a], [`Between 0 and ${s}`, b], [`To the left of ${M}${s}`, d]], sw = (L, i) => [L[i]].concat(L.filter((z, j) => j !== i));
    add("x", "Multiply", "The minus sign turns it round. What does the size of the number do?", { ask:askD(`Where is ${ex(s, "x", nk)}?`, sw(O3(Yes(`it turns to the other side of zero, and it is only ${K} as far.`), "The minus sign turns it to the other side of zero.", `${K} is less than 1, so it ends up closer to zero, not further away.`), 0), { ms:1700 }), w:[LINE(`${s} × ${nk} = ${p}`, { gate:"x" })] });
    add("d", "Divide", `How many pieces of ${K} fit in ${s}? Then the sign.`, { ask:askD(`Where is ${ex(s, "d", nk)}?`, sw(O3(`${vH(R.c, R.dec)} pieces of ${K} fit in ${s}. That is further from zero than ${s}.`, "The minus sign turns it to the other side of zero.", Yes(`${vH(R.c, R.dec)} pieces of ${K} fit in ${s}, and the minus sign turns it round.`)), 2), { ms:1700 }), w:[LINE(`${s} ÷ ${nk} = ${c}`, { gate:"d" })] });
    add("size", "What decides it?", `${M}${K} is ${K} from zero.`, { ask:askD("What decides how far from zero the answer is?", [["How far the number is from zero, without its sign", Yes(`${K} is less than 1. So × brings it closer to zero, and ÷ sends it further away.`)], ["The minus sign", "The sign only decides which side of zero."], ["Nothing: it is always further away", `Look at ${ex(s, "x", nk)}.`]]), w:[SENT("The sign decides which side of zero. The size of the number, compared with 1, decides how far.", { gate:"size", ans:true })] });
    add("live", "Explore", "Drag the pointer, or try the challenge.", liveD());
  }

  /* ---------------- tab 2: the area of a rectangle ---------------- */
  function stepsRect(add, q, R, set){
    const { A, B, da, db, na, nb, dec, v, np, P } = R, a = nmH(A), b = nmH(B), V = vH(v, dec), cells = da * db, n = na * nb, cw = partN(cells, 2), H = r => vH(r, dec), va = A.q.v, vb = B.q.v;
    if(np === 1){
      const row = da === 1;
      add("whole", "What is one whole?", row ? "Each dashed square is 1 by 1." : "The dashed square is 1 by 1.", { ask:row ? askV("How many parts are in one whole square?", [String(db), Yes(`each part is ${an(db)} ${partN(db, 1)}.`)], db, [[String(n), `That is how many are shaded. Count the parts in <b>one</b> square.`, n], [String(db * na), `That is ${na} squares. Count the parts in <b>one</b>.`, db * na], [String(db + na), "Count the parts in one square.", db + na], [String(db + 1), "Count the parts in one square.", db + 1]])
        : askV("How many small parts are in the whole square?", [String(cells), Yes(`${da} rows of ${db}. Each one is ${an(cells)} ${partN(cells, 1)}.`)], cells, [[String(da + db), `There are ${da} <b>rows</b> of ${db}.`, da + db], [String(n), "That is how many are in the rectangle. Count the whole square.", n], [String(db), "That is one row.", db], [String(da), "That is one column.", da]]) });
      add("count", "Count the parts", `${na} ${na === 1 ? "row" : "rows"} of ${nb}.`, { ask:askV("How many are in the rectangle?", [String(n), Yes(`${na} × ${nb}.`)], n, [[String(na + nb), `It is ${na} ${na === 1 ? "row" : "rows"} <b>of</b> ${nb}.`, na + nb], [String(cells), "That is the whole square.", cells], cells > n ? [String(cells - n), "Those are the ones that are left out.", cells - n] : null, [String(n + nb), "Count the rows again.", n + nb], [String(n + da * db), "That is one whole square too many.", n + cells]]) });
      const bad = dec ? rat(n * 10, cells) : null; add("res", "So how big is it?", `${pN(n, cells)}.`, { ask:askV(`So what is ${ex(a, "x", b)}?`, [V, Yes(`${pN(n, cells)}${!dec && (rat(n, cells).d !== cells || n > cells) ? `, which is ${V}` : ""}.`)], v.v, [bad && [H(bad), `That is ${dec ? `${pN(n * 10, cells)}` : ""}. There are only ${n}.`, bad.v], dec ? [H(rat(n, cells * 10)), `That is ${pN(n, cells * 10)}. The parts are ${cw}.`, n / cells / 10] : row ? [FR(n, db * na), `One whole is ${db} parts, not ${db * na}.`, n / (db * na)] : [FR(na + nb, da + db), `The rows and columns <b>multiply</b>: ${na} rows of ${nb}, out of ${da} rows of ${db}.`, (na + nb) / (da + db)], [H(rAdd(A.q, B.q)), "That is adding. It is an area, so multiply.", va + vb], !dec && !row ? [FR(n, da + db), `There are ${da} rows of ${db} in the whole square: ${cells} parts.`, n / (da + db)] : null]), w:[row ? LINE(dec ? `${a} × ${b} = ${pN(n, cells)} = ${V}` : `${a} × ${b} = ${FR(n, cells)}${v.d !== cells || n > cells ? ` = ${V}` : ""}`, { gate:"res", ans:true }) : LINE(dec ? `${a} × ${b} = ${FR(n, cells)} = ${V}` : `${a} × ${b} = ${FR(`${na} × ${nb}`, `${da} × ${db}`)} = ${FR(n, cells)}${v.d !== cells || n > cells ? ` = ${V}` : ""}`, { gate:"res", ans:true })] });
      if(set.what && !row) add("less", "Is that possible?", `Compare it with ${b}.`, { ask:askD(`${V} is less than ${a} and less than ${b}. Why?`, [["Each number is less than 1, so it is part of a part", Yes(`it is ${a} <b>of</b> ${b}.`)], ["It must be wrong. Multiplying makes things bigger", "Only when you multiply by more than 1."], [dec ? "Decimals always get smaller" : "Fractions always get smaller", dec ? "1.5 is a decimal, and × 1.5 makes things bigger." : `1${FR(1, 2)} is ${FR(3, 2)}, and × 1${FR(1, 2)} makes things bigger.`]]) });
    } else {
      const lo = Math.floor(va + 1e-9) * Math.floor(vb + 1e-9), hi = Math.ceil(va - 1e-9) * Math.ceil(vb - 1e-9), f1_ = Math.floor(va), f2_ = Math.floor(vb), c1 = Math.ceil(va - 1e-9), c2 = Math.ceil(vb - 1e-9);
      if(va < 1) add("est", "More or less?", `${a} is less than 1.`, { ask:askD(`Will ${ex(a, "x", b)} be more than ${b}, or less?`, [["Less", Yes(`it is only ${a} of it.`)], ["More", `Multiplying by less than 1 makes it smaller.`], ["The same", "Only × 1 does that."]], { ms:1500 }) });
      else add("est", "About how big?", "Look at the whole numbers on each side.", { ask:askD(`About how big is ${ex(a, "x", b)}?`, [[`Between ${lo} and ${hi}`, Yes(`${f1_} × ${f2_} fits inside it, and ${c1} × ${c2} covers it.`)], [`Less than ${lo}`, `${f1_} × ${f2_} = ${lo} fits inside it.`], [`More than ${hi}`, `${c1} × ${c2} = ${hi} covers it.`]], { ms:1500 }), w:[SENT(`About: between ${lo} and ${hi}.`, { gate:"est" })] });
      const z = P[P.length - 1], za = H(z.a), zb = H(z.b), sm = (z.a.d > 1 && z.b.d > 1); add("pcs", "Cut it at the whole numbers", `${np === 4 ? "Four" : "Two"} pieces. Find the one marked ?.`, { ask:askV(`The piece marked ? is ${ex(za, "x", zb)}. How big is it?`, [H(z.v), Yes(sm ? dec ? `${Math.round(z.a.v * 10)} ${Math.round(z.a.v * 10) === 1 ? "row" : "rows"} of ${Math.round(z.b.v * 10)}, in hundredths.` : `multiply the tops, multiply the bottoms.` : z.a.d === 1 ? `${z.a.n} lots of ${zb}.` : `${za} of ${zb}.`)], z.v.v, [[H(rAdd(z.a, z.b)), "That adds the sides. An area multiplies them.", z.a.v + z.b.v], dec && sm ? [H(rM(z.v, R1(10))), `Tenths of tenths are <b>hundredths</b>.`, z.v.v * 10] : null, [H(z.b), `That is 1 × ${zb}.`, z.b.v], [H(z.a), `That is ${za} × 1.`, z.a.v], [H(rat(z.v.n, z.v.d * 2)), "Look at the sides again.", z.v.v / 2]]), w:[LINE(P.map(p => `${H(p.a)} × ${H(p.b)}`).join(" + "), { gate:"pcs" })] });
      const d1 = np === 4 ? rAdd(P[0].v, P[3].v) : null, frac = d1 && vH(d1, dec);
      add("sum", "Add the pieces", "Every piece counts.", { ask:askV(`So what is ${ex(a, "x", b)}?`, [V, Yes(`${P.map(p => H(p.v)).join(" + ")}.`)], v.v, [d1 ? [frac, `That is only two of the pieces: ${ex(H(P[0].a), "x", H(P[0].b))} and ${ex(H(P[3].a), "x", H(P[3].b))}. There are four.`, d1.v] : null, np === 2 ? [H(P[0].v), "That is only one of the pieces.", P[0].v.v] : null, np === 4 ? [H(rAdd(rAdd(P[0].v, P[1].v), P[2].v)), "The smallest piece is missing.", v.v - P[3].v.v] : null, [H(rAdd(A.q, B.q)), "That is adding. It is an area, so multiply.", va + vb], [H(rAdd(v, R1(1))), "Add the pieces again.", v.v + 1]]), w:[LINE(`= ${P.map(p => H(p.v)).join(" + ")} = ${V}`, { gate:"sum", ans:true })] });
      if(set.what) add("imp", "The same parts everywhere", dec ? `Cut all of it into ${cw}.` : `Cut all of it into ${cw}. ${cells} make one whole.`, { ask:askV(`${na} ${na === 1 ? "row" : "rows"} of ${nb} small parts. How many is that?`, [String(n), Yes(`${pN(n, cells)}, and that is ${V}.`)], n, [[String(na + nb), `It is ${na} rows <b>of</b> ${nb}.`, na + nb], [String(n + nb), "Count the rows again.", n + nb], [String(cells), "That is one whole square.", cells]]), w:[LINE(dec ? `${na} × ${nb} = ${n}, so ${a} × ${b} = ${FR(n, cells)} = ${V}` : `${a} × ${b} = ${da > 1 ? FR(na, da) : na} × ${db > 1 ? FR(nb, db) : nb} = ${FR(n, cells)}${n === v.n && cells === v.d && n < cells ? "" : ` = ${V}`}`, { gate:"imp" })] });
      if(set.tem && np === 4) add("tem", "A tempting mistake", "Look at the picture.", { ask:askD(`Someone does ${ex(H(P[0].a), "x", H(P[0].b))} and ${ex(H(P[3].a), "x", H(P[3].b))}, and gets ${frac}. What is missing?`, [["The other two pieces", Yes(`${H(P[1].v)} and ${H(P[2].v)}.`)], ["Nothing. That is right", "How many pieces are in the picture?"], ["They should have added the sides", "An area multiplies its sides."]]) });
    }
    add("live", "Explore", "Drag the corner of the rectangle.", liveD());
  }

  /* ---------------- tab 3: how many fit? ---------------- */
  function stepsFit(add, q, R, set){
    const { A, B, N, M, L, w, r, v, dec, C } = R, a = nmH(A), b = nmH(B), V = vH(v, dec), P2 = partN(L, 2), av = A.q.v, bv = B.q.v, s1 = side1(v.v, av), wholeA = A.q.d === 1, simp = !dec && r > 0 && gcd(r, M) > 1, lf = rat(r, M);
    add("vote", "Decide first", `Is ${b} more than 1, or less?`, { ask:holdA(`Will ${ex(a, "d", b)} be more than ${a}, or less?`, MLS) });
    const dA = dec ? Math.pow(10, A.dp || 0) : A.q.d, dB = dec ? Math.pow(10, B.dp || 0) : B.q.d;
    if(wholeA || dec) add("cut", "Cut both into the same parts", `${b} is ${pN(M, L)}.`, { ask:askV(`How many ${P2} are in ${a}?`, [String(N), Yes(dec && !wholeA ? dA === L ? `${a} is ${pN(N, L)}.` : `${a} is ${pN(Math.round(av * dA), dA)}, and each one is ${pN(L / dA, L)}.` : `${av} ${av === 1 ? "whole" : "wholes"}, with ${L} in each.`)], N, [dec ? [String(N * 10), `${pN(L, L)} make 1.`, N * 10] : null, [String(av < 1 ? N + M : L), av < 1 ? `Count the ${P2} in ${a} only.` : av === 1 ? "" : `That is how many are in 1.`, av < 1 ? N + M : L], [String(M), `That is how many are in ${b}.`, M], [String(N + M), `Count the ${P2} in ${a} only.`, N + M], [String(N + 1), "Count again.", N + 1]].filter(z => z && z[1])), w:[LINE(`${a} ÷ ${b} = ${pN(N, L)} ÷ ${pN(M, L)}`, { gate:"cut" })] });
    else if(dA !== dB) add("cut", "Cut both into the same parts", "So that they can be counted together.", { ask:askD(`Which parts would work for both ${a} and ${b}?`, [[cap(P2), Yes(`${dA} and ${dB} both go into ${L}. That is ${pN(N, L)} and ${pN(M, L)}.`)], [cap(partN(dA + dB, 2)), (dA + dB) % dA || (dA + dB) % dB ? `You can’t cut ${partN((dA + dB) % dA ? dA : dB, 2)} into ${partN(dA + dB, 2)}.` : ""], [cap(partN(L === Math.max(dA, dB) ? Math.min(dA, dB) : Math.max(dA, dB), 2)), `You can’t cut ${partN(L === Math.max(dA, dB) ? Math.max(dA, dB) : Math.min(dA, dB), 2)} into ${partN(L === Math.max(dA, dB) ? Math.min(dA, dB) : Math.max(dA, dB), 2)}.`]].filter(z => z[1])), w:[LINE(`${a} ÷ ${b} = ${FR(N, L)} ÷ ${FR(M, L)}`, { gate:"cut" })] });
    else add("cut", "The same parts already", `Both are in ${P2}.`, { say:`${a} is ${pN(N, L)}, and each piece is ${pN(M, L)}. The parts are already the same size.` });
    const nf = w === 0 ? "None" : String(w); add("fit", "How many whole pieces?", `${N} ${partN(L, N)}, with ${M} in each piece.`, { ask:w ? askV(`How many whole pieces of ${b} fit in ${a}?`, [nf, Yes(r ? `${w} × ${M} = ${w * M}, and ${r} ${r === 1 ? "is" : "are"} left over.` : `${w} × ${M} = ${N}, with nothing left over.`)], w, [[String(w + 1), r ? "The last one isn’t whole. Look at what is left." : `${w + 1} × ${M} is ${(w + 1) * M}, and there are only ${N}.`, w + 1], N - M > 0 ? [String(N - M), `That takes ${M} away once. How many times do ${M} go into ${N}?`, N - M] : null, [String(N), `That is how many ${P2} there are. Each piece uses ${M} of them.`, N], [String(N * M), `Each piece uses ${M} of the ${N}. Divide.`, N * M], w > 1 ? [String(w - 1), "One more fits.", w - 1] : null])
      : askD(`How many whole pieces of ${b} fit in ${a}?`, [["None", Yes(`the piece is ${pN(M, L)} and there ${N === 1 ? "is" : "are"} only ${N}.`)], ["1", `A piece needs ${M} ${P2}. There ${N === 1 ? "is" : "are"} only ${N}.`], ["It can’t be done", "A whole one doesn’t fit, but part of one does."]]) });
    if(r) add("left", w ? "What about the bit left over?" : "How much of a piece fits?", `The dashed shape is one whole piece: ${M} ${partN(L, M)}.`, { ask:askV(w ? `${r} ${r === 1 ? "part is" : "parts are"} left. What fraction of a <b>piece</b> is that?` : `What fraction of a <b>piece</b> fits?`, [`${FR(r, M)}${simp ? `, or ${FR(lf.n, lf.d)}` : ""}`, Yes(`${r} of the ${M} parts that a piece needs.`)], r / M, [[FR(r, L), `That is ${r} ${partN(L, r)} of 1. But a <b>piece</b> is ${M} ${partN(L, M)}.`, r / L], [FR(M - r, M), "That is what the piece is missing.", (M - r) / M], [FR(r, N), `A piece is ${M} parts, not ${N}.`, r / N], [FR(M, r), "That is more than one piece.", M / r]]) });
    const chk = `${V} × ${b} = ${a}`; add("res", "The answer", "", { say:r ? w ? `${w} ${w === 1 ? "piece" : "pieces"} and ${FR(lf.n, lf.d)} of another: ${ex(a, "d", b)} = <b>${V}</b>.` : `${ex(a, "d", b)} = <b>${V}</b>: less than one whole piece.` : `${ex(a, "d", b)} = <b>${V}</b>.`, tipNow:() => `Once the parts are the same size, divide the counts: ${N} ÷ ${M}.` + verdict("vote", W3, s1), w:[LINE(`${a} ÷ ${b} = ${N} ÷ ${M} = ${V}`, { ans:true }), LINE(chk)] });
    if(set.what && dec) add("ten", "Why can we do that?", `${a} ÷ ${b} and ${N} ÷ ${M}`, { ask:askD(`Why is ${ex(a, "d", b)} the same as ${N} ÷ ${M}?`, [[`Both numbers are ${L} times bigger, so the same number of pieces fit`, Yes([`the ribbon is ${L} times longer, and so is each piece.`, `there is ${L} times as much juice, and each glass is ${L} times bigger.`, `the walk is ${L} times longer, and so is each lap.`][q.c || 0])], ["The decimal points don’t matter", `They do: ${ex(a, "d", M)} is a different answer.`], [`Both numbers were divided by ${L}`, `${a} became ${N}. Is that bigger or smaller?`]]) });
    if(set.tem && r && w && Math.abs(r / L - r / M) > 1e-9){ const t = dec ? vH(rAdd(R1(w), rat(r, L)), true) : `${w}${FR(r, L)}`; add("tem", "A tempting mistake", "Look at the dashed shape.", { ask:askD(`Someone says the answer is ${t}, because ${pN(r, L)} ${r === 1 ? "is" : "are"} left. What went wrong?`, [["The answer counts pieces, so what is left is part of a piece", Yes(`${r} out of the ${M} parts in a piece: ${FR(lf.n, lf.d)}.`)], ["Nothing. That is right", `Is ${pN(r, L)} ${FR(r, L)} of a <b>piece</b>?`], ["They should have rounded down", "The question asks how many fit. Part of one counts."]]) }); }
    add("live", "Explore", "Change the length and the piece.", liveD());
  }

  /* ---------------- tab 4: why do we turn it over? ---------------- */
  function stepsTank(add, q, R, set){
    const { n, d } = q, { C, one, m, v, dec } = R, H = r => vH(r, dec), f = nmH(R.fx), fi = FR(n, d), M = nmH(R.Mx), u = C.u, U = x => `${x}\u00a0${u}`, pt = partN(d, 1), imp = n > d, rc = d === 1 ? d : n === 1 ? String(d) : FR(d, n);
    if(n > 1) add("one", `One ${pt}`, `${U(M)} is ${pN(n, d)}.`, { ask:askV(`${pN(n, d)} ${imp ? `of a ${C.x} are` : `of the ${C.x} is`} ${U(M)}. How ${C.h || "much"} is <b>one</b> ${pt}?`, [U(H(one)), Yes(`${M} ÷ ${n}.`)], one.v, [[U(H(rD(m, R1(d)))), `${U(M)} is only ${n} of the parts, not ${d}. Share it between ${n}.`, m.v / d], [U(H(rM(m, R.f))), `That is ${f} of ${M}. But ${M} is ${f} of the ${C.x}.`, m.v * n / d], [U(M), `That is all ${n} of them.`, m.v], [U(H(rAdd(one, R1(1)))), `${n} of those would be more than ${U(M)}.`, one.v + 1]], { ms:1500 }), w:[LINE(`One ${pt}: ${M} ÷ ${n} = ${H(one)}`, { gate:"one" })] });
    add("all", "Now all of it", `${pN(d, d)} make one whole ${C.x}.`, { ask:askV(`So how ${C.h || "much"} is ${C.w}?`, [U(H(v)), Yes(`${d} × ${H(one)}.`)], v.v, [[U(H(rAdd(m, R1(d)))), `Each ${pt} is ${U(H(one))}. There are ${d} of them.`, m.v + d], [U(H(rM(one, R1(n + d)))), `There are ${d} parts in one ${C.x}, not ${n + d}.`, one.v * (n + d)], [U(H(rM(m, R.f))), imp ? `That is more than ${U(M)}, and ${M} is more than one ${C.x}.` : `That is less than ${U(M)}. But ${M} is only part of it.`, m.v * n / d], [U(H(rAdd(v, one))), `Count the parts again: ${d} of them.`, v.v + one.v]], { ms:1500 }), w:[LINE(`${cap(C.w.replace(/^(a|the) /, ""))}: ${H(one)} × ${d} = ${H(v)}`, { gate:"all" })] });
    add("name", "Which calculation is that?", `${f} × ? = ${M}`, { ask:askD(`${imp ? `${f} ${C.xs} are` : `${f} of ${C.w} is`} ${U(M)}. Which calculation finds ${C.w}?`, [[ex(M, "d", f), Yes(`${f} × ${H(v)} = ${M}, so ${M} ÷ ${f} = ${H(v)}.`)], [ex(M, "x", f), imp ? `That makes it bigger. One ${C.x} is less than ${U(M)}.` : `That finds ${f} of ${M}. But ${M} is already ${f} of it.`], [ex(f, "d", M), `That asks how many ${M}s fit in ${f}.`]]), w:[LINE(`${M} ÷ ${f} = ${H(v)}`, { gate:"name", ans:true })] });
    add("rule", n > 1 ? "Two steps in one" : "Turn it over", n > 1 ? `Divide by ${n}, then multiply by ${d}.` : `Multiply by ${d}.`, { ask:askD(n > 1 ? `We did ÷ ${n}, then × ${d}. Which one step is the same?` : `All we did was × ${d}. So ÷ ${f} is the same as…`, n > 1 ? [[`× ${rc}`, Yes(`${rc} is ${d} lots of ${FR(1, n)}. It is ${fi} turned over: its <b>reciprocal</b>.`)], [`× ${fi}`, `That is × ${n}, then ÷ ${d}.`], [`× ${FR(1, n * d)}`, `That divides by ${n} <b>and</b> by ${d}.`]] : [[`× ${d}`, Yes(`${d} ${partN(d, d)} make 1. ${d} is ${fi} turned over: its <b>reciprocal</b>.`)], [`÷ ${d}`, `That makes it smaller. ${cap(C.w)} is more than ${U(M)}.`], [`× ${fi}`, `That makes it smaller. ${cap(C.w)} is more than ${U(M)}.`]]), w:[LINE(`${M} ÷ ${fi} = ${M} × ${n > 1 ? FR(d, n) : d} = ${H(v)}`, { gate:"rule" }), SENT(`To divide by a fraction, multiply by its reciprocal.`, { gate:"rule" })] });
    if(set.tem) add("tem", "A tempting mistake", "Which number is turned over?", { ask:askD(`Someone turns over the wrong one: ${m.d === 1 ? FR(1, m.n) : FR(m.d, m.n)} × ${fi}. How can you tell it is wrong?`, [[`It doesn’t match the picture: ${C.w} is ${U(H(v))}`, Yes("only the number you divide <b>by</b> is turned over.")], ["You can’t tell", "Estimate first."], ["It isn’t wrong", `It gives ${vH(rD(R.f, m))}. Is that enough for ${C.w}?`]]) });
    add("live", "Explore", "Change the fraction and the amount.", liveD());
  }
  function stepsOne(add, q, R, set){
    const { n, d, a } = q, { rc, v } = R, f = FR(n, d), w = Math.floor(d / n), r = d % n, rH = vH(rc), rF = n === 1 ? String(d) : FR(d, n), V = vH(v);
    add("in1", "How many fit in 1?", `1 is ${pN(d, d)}. Each piece is ${pN(n, d)}.`, { ask:askV(`How many pieces of ${f} fit in <b>1</b>?`, [rH, Yes(r ? `${w} whole ${w === 1 ? "one" : "ones"}, and ${r} of the ${n} parts of another.` : `${d} ÷ ${n}.`)], rc.v, [[f, `That is the size of the piece. How many fit?`, n / d], r ? [`${w}${FR(r, d)}`, `${pN(r, d)} ${r === 1 ? "is" : "are"} left, but a piece needs ${n}. That is ${FR(r, n)} of a piece.`, w + r / d] : null, [String(w + 1), r ? "The last one isn’t whole." : "Count them again.", w + 1], [String(n), "Count how many fit along the bar.", n]], { ms:1700 }), w:[LINE(`1 ÷ ${f} = ${d} ÷ ${n} = ${rF}`, { gate:"in1" })] });
    add("rec", "Look at the two fractions", `${f} and ${rF}`, { say:`${rF} pieces of ${f} fit in 1. ${rF} is ${f} <b>turned over</b>: its <b>reciprocal</b>. ${f} × ${rF} = 1.`, w:[SENT(`${f} × ${rF} = 1, so they are reciprocals.`)] });
    add("sc", `How many fit in ${a}?`, `${a} is ${a} times as long as 1.`, { ask:askV(`So how many fit in <b>${a}</b>?`, [`${a} × ${rF}, which is ${V}`, Yes(`${a} times as many as in 1.`)], v.v, [[`${a} × ${f}, which is ${vH(rat(a * n, d))}`, `That is less than ${a}. Each piece is less than 1, so more than ${a} fit.`, a * n / d], [`${a} + ${rF}, which is ${vH(rAdd(R1(a), rc))}`, `${rF} fit in <b>every</b> 1. So multiply.`, a + rc.v], [`${rF}, the same as in 1`, `${a} is longer than 1.`, rc.v]], { ms:1800 }), w:[LINE(`${a} ÷ ${f} = ${a} × ${rF} = ${V}`, { gate:"sc", ans:true })] });
    add("rule", "So that is why", "The number you divide by is the one that is turned over.", { say:`Dividing by ${f} is multiplying by ${rF}, because ${rF} of them fit in <b>every 1</b>.`, w:[SENT("To divide by a fraction, multiply by its reciprocal.")] });
    if(set.tem) add("tem", "A tempting mistake", "Which number is turned over?", { ask:askD(`Someone turns over the wrong one: ${FR(1, a)} × ${f}. How can you tell it is wrong?`, [[`It is less than 1, and more than ${a} pieces fit`, Yes("only the number you divide <b>by</b> is turned over.")], ["You can’t tell", "Estimate first."], ["It isn’t wrong", `It gives ${vH(rat(n, d * a))}. Is that how many fit in ${a}?`]]) });
    add("live", "Explore", "Change the piece and the length.", liveD());
  }

  /* ---------------- tab 5: about how much? ---------------- */
  function stepsProb(add, q, R, set){
    const { C, a, b, op, v, E, vU } = R, full = q.f === "f", W = (r, u) => R.wd(r, u), H = (r, m) => m ? money(r.v) : vH(r, R.dec), A = R.f === "t" ? H(a, C.rU === "$") : H(a, C.tU === "$"), Bm = R.f === "q" && C.rU === "$", B = H(b, Bm), X = ex(A, op, B), lt = b.v < 1;
    const why = { t:`${R.qW} is ${lt ? "less" : "more"} than ${C.o}, so it is ${lt ? "less" : "more"} than ${R.rW}.`, q:C.rU === "$" ? `${R.tW} is ${R.q.v < 1 ? "less" : "more"} than ${R.rW}, so it is ${R.q.v < 1 ? "less" : "more"} than ${C.o}.` : `${R.rW} is ${lt ? "less" : "more"} than 1, so ${lt ? "more" : "fewer"} than ${vH(R.t, R.dec)} fit.`, r:`${R.qW} is ${R.q.v < 1 ? "less" : "more"} than ${C.o}, so for ${C.o} it is ${R.q.v < 1 ? "more" : "less"} than ${R.tW}.` }[R.f];
    const Q = R.f === "t" ? [[X, Yes(`it is ${b.v < 1 ? `${B} of ${A}` : `${B} lots of ${A}`}.`)], [ex(A, "d", B), lt ? `That would make it more than ${A}.` : `That would make it less than ${A}.`], Math.abs(a.v + b.v - v.v) > 1e-9 ? [`${A} + ${B}`, "Those are different things, so they can’t be added."] : [ex(B, "d", A), "That is upside down, and it isn’t a total."]]
      : R.f === "q" ? [[X, Yes(`how many times does ${R.rW} go into ${R.tW}?`)], [ex(B, "d", A), `That asks how many times ${R.tW} goes into ${R.rW}.`], [ex(A, "x", B), `Multiplying finds a total. ${R.tW} is the total already.`]]
      : [[X, Yes(`${B} × ? = ${A}.`)], [ex(A, "x", B), `Multiplying finds a total. ${R.tW} is the total already.`], [ex(B, "d", A), "That is upside down. Try it with easier numbers."]];
    add("op", "Which calculation?", "Try it with easy numbers first if you’re not sure.", { ask:askD(`<span class="prbS">${R.txt}</span> Which calculation?`, Q), w:[SENT(R.txt), LINE(X, { gate:"op" })] });
    const uE = r => W(r, vU), e = E.e, alt = op === "x" ? rD(a, b) : rM(a, b), out = x => Math.abs(Math.log(x / v.v)) > Math.log(1.7) && Math.abs(Math.log(x / e.v)) > Math.log(1.7), tidy = x => { const r = near(x); return rat(Math.round(r.v * 100), 100); }, wr = [tidy(alt.v), rM(e, R1(10)), tidy(e.v / 10), rM(e, R1(4))].reduce((L, x) => { if(out(x.v) && L.every(y => Math.abs(Math.log(x.v / y.v)) > Math.log(1.7))) L.push(x); return L; }, []), exE = `${H(E.a, R.f === "t" ? C.rU === "$" : C.tU === "$")} ${XD[op]} ${H(E.b, Bm)} = ${H(e, R.money)}`;
    const dirT = E.a.v === a.v && Math.abs(E.b.v - b.v) > 1e-9 ? ` ${B} is ${b.v < E.b.v ? "less" : "more"} than ${H(E.b, Bm)}, so it is really a bit ${(op === "x") === (b.v < E.b.v) ? "less" : "more"}.` : "";
    add("est", "About how much?", "Use numbers that are close and easy.", { ask:askV("About how much will it be?", [`About ${uE(e)}`, Yes(`${exE}.${dirT}`)], e.v, wr.map(x => [`About ${uE(x)}`, (x.v > (R.f === "t" ? R.r.v : R.f === "r" ? R.t.v : C.rU === "$" ? 1 : R.t.v)) !== (v.v > (R.f === "t" ? R.r.v : R.f === "r" ? R.t.v : C.rU === "$" ? 1 : R.t.v)) ? why : `Try easy numbers: ${exE}.`, x.v])), w:[SENT(`About ${uE(e)}`, { gate:"est" })] });
    const cv = [[rM(v, R1(10)), "That is ten times too big. Compare it with the estimate."], [rD(v, R1(10)), "That is ten times too small. Compare it with the estimate."], [alt, `That is ${ex(A, op === "x" ? "d" : "x", B)}.`], [op === "x" ? rAdd(a, b) : rD(b, a), op === "x" ? "That is adding." : `That is ${ex(B, "d", A)}.`]];
    const cH = r => R.money ? money(Math.round(r.v * 100) / 100) : R.dec ? shortD(r) : vH(r); add("calc", "Work it out", "By hand, or with the calculator (C).", { ask:askV(`What is ${X}?`, [cH(v), Yes(op === "d" && !(R.dec && decOf(v).rep) ? `check it: ${ex(cH(v), "x", B)} = ${A}.` : "close to the estimate.")], v.v, (R.dec ? cv : [cv[2], cv[3], [rAdd(v, R1(1)), `Check it with the estimate.`]]).map(([r, w]) => [cH(r), w, r.v])), w:[LINE(`${X} = ${cH(v)}`, { gate:"calc", ans:!full })] });
    if(full) add("int", "What does it mean?", `You can’t count part of one.`, { ask:askV(`So how many full ${C.wh}?`, [String(R.full), Yes(`${R.full} full ones, with some left over.`)], R.full, [[String(R.full + 1), `There isn’t enough for ${R.full + 1}.`, R.full + 1], [cH(v), "Only full ones count.", v.v], [String(R.full - 1), "There is enough for one more.", R.full - 1]]), w:[SENT(`${R.full} full ${C.wh}.`, { gate:"int", ans:true })] });
    const ansW = full ? `${R.full} full ${C.wh}` : W(v, vU); add("comp", "Does it make sense?", why, { say:`Estimate: about ${uE(e)}. Answer: <b>${ansW}</b>. ${full ? "Close, and it had to be a whole number." : "They are close, so trust it."}`, w:full ? [] : [SENT(`Answer: ${ansW}`)] });
    add("live", "Explore", "Estimate as many as you can.", liveD());
  }
  /* a decimal cut off at a sensible place */
  const shortD = r => { const D = decOf(r); return D.rep || D.s.length > 4 ? `${D.w}.${(D.s + D.rep.repeat(6)).slice(0, 3)}…` : decT(r); };
  const saysT = () => S.q.sl === 1 ? shortD(S.R.v) : dT(S.R.sh.v);   // what the calculator shows
  function stepsTrust(add, q, R, set){
    const { E, v, sh } = R, X = ex(q.a, q.op, q.b), sT = saysT(), big = q.sl > 1, e = E.e, eT = shortD(e), exE = `${dT(E.a.v)} ${XD[q.op]} ${dT(E.b.v)} = ${eT}`, bx = R.bx;
    add("est", "Estimate first", "Use numbers that are close and easy.", { ask:askV(`About how much is ${X}?`, [`About ${eT}`, Yes(`${exE}.`)], e.v, [[`About ${shortD(rM(e, R1(10)))}`, `Try easy numbers: ${exE}.`, e.v * 10], [`About ${shortD(rD(e, R1(10)))}`, `Try easy numbers: ${exE}.`, e.v / 10]]), w:[SENT(`About ${eT}`, { gate:"est" })] });
    const J = [["Yes, it is close to the estimate", "e"], ["No, it is about 10 times too big", "b"], ["No, it is about 10 times too small", "s"]], ok = q.sl === 1 ? 0 : big ? 1 : 2, rs = [`${sT} isn’t close to ${eT}.`, q.sl === 1 ? `${sT} is close to ${eT}.` : `${sT} is less than ${eT}.`, q.sl === 1 ? `${sT} is close to ${eT}.` : `${sT} is more than ${eT}.`];
    add("judge", "Would you trust it?", `The calculator says ${sT}.`, { ask:askD(`The calculator says ${sT}. Would you trust it?`, [ok, 0, 1, 2].filter((x, i, A) => A.indexOf(x) === i).map(i => [J[i][0], i === ok ? Yes(`the estimate is ${eT}.`) : rs[i]])) });
    if(q.sl !== 1){ const w1 = bx(R.sl), w2 = bx(1 / R.sl); add("fix", "What went wrong?", "One of the numbers was typed wrongly.", { ask:askD(`What was probably pressed?`, [[ex(q.a, q.op, w1), Yes(`that is ${sT}. The decimal point was in the wrong place.`)], [ex(q.a, q.op, w2), `That is ${dT(v.v / q.sl)}.`], [X, `That is ${shortD(v)}, and it is close to the estimate.`]]) }); }
    add("res", "The right answer", "The calculator only knows what you press.", { say:`${X} = <b>${shortD(v)}</b>, close to the estimate of ${eT}.`, w:[LINE(`${X} = ${shortD(v)}`, { ans:true })] });
    add("live", "Explore", "Estimate as many as you can.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k); ({ mul:pMul, div:pDiv, sort:pSort, neg:pNeg, rect:pRect, fit:pFit, tank:pTank, one:pOne, prob:pProb, trust:pTrust })[q.kind](sp, k, b); return sp; }
  const rectS = (sp, key, x, y, w, h, f, c, o) => { o = o || {}; if(w > .3) sp.push(rawS(key, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(o.r == null ? Math.min(5, h * .2, w * .3) : o.r)}" fill="${f}" stroke="${c}" stroke-width="${o.sw || 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o })); };
  const colOf = (v, s) => v > s + 1e-9 ? ["#dcfce7", COL.ans] : v < s - 1e-9 ? ["#fce7f3", COL.unk] : ["#e2e8f0", COL.line];

  /* ---------------- tab 1 ---------------- */
  /* the line of what you multiply or divide by: 1 in the middle of everything */
  function kLine(sp, F, op, o){
    const u = G.u, X1 = F.X(1), up = op === "d", h = u * (o.tall ? 2.2 : 1.5), O_ = (o.o == null ? 1 : o.o), bO = o.band == null ? 1 : o.band, lab = o.s, band = (key, x0, x1, big, w) => { rectS(sp, key, x0, F.y - h, x1 - x0, h, big ? "#dcfce7" : "#fce7f3", "none", { z:0, o:O_ * bO, r:4, sw:.01 }); capS(sp, key + "t", (x0 + x1) / 2, F.y - h * (o.tall ? .56 : .34), w, { c:big ? COL.ans : COL.unk, fs:u * .86, o:O_ * bO * (x1 - x0 > txW(w, u * .86, "ui") + 6 ? 1 : 0) }); };
    band("kl" + op, F.X(0), X1, up, up ? `more than ${lab}` : `less than ${lab}`); band("kh" + op, X1, F.x1, !up, up ? `less than ${lab}` : `more than ${lab}`);
    nlS(sp, "kn" + op, F, { big:o.big || [0, 1, 2], small:.1, o:O_ }); sp.push(lnS("k1" + op, [X1, F.y - h - u * .2], [X1, F.y + u * .5], COL.ink, { sw:3.2, o:O_ })); capS(sp, "kw" + op, F.x0 - u * .5, F.y - h - u * .45, o.w || (up ? "divide by" : "multiply by"), { a:"start", c:COL.line, fs:u * .92, o:O_ });
  }
  const kF = (b, y, hi) => nlF(b.x + G.u * 1.2, b.x + b.w - G.u * 1.5, y, 0, hi || 2.2);
  function rows5(sp, b, s, f, t, o){   // five rows, one after the other
    const u = G.u, n = 5, top = b.y + u * 1.9, rh = Math.min(u * 3.1, (b.h - u * 2.4) / n), h = rh * .62, lw = u * 4, x0 = b.x + lw, sc = o.sc; for(let i = 0; i < n; i++){ const a = clamp(t * n - i, 0, 1); f(i, top + i * rh, h, x0, sc, a); }
    if(o.at) sp.push(lnS("base", [x0 + s * sc, top - u * .7], [x0 + s * sc, top + n * rh - rh * .3], COL.line, { sw:2.2, dash:"6 5", z:2 })); capS(sp, "baset", x0 + s * sc, top - u * .95, String(s), { c:COL.line });
  }
  function pMul(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), s = q.s; if(L) return pLiveB(sp, b, L);
    if(isS(k, "run")){ const t = rv(k, "run"), sc = (b.w - u * 9) / (s * 2); rows5(sp, b, s, (i, y, h, x0, sc_, a) => { const m = q2(MUL5[i]), v = rM(R.s, m), [f, c] = colOf(v.v, s); sumS(sp, "rl" + i, b.x + u * 1.9, y + h / 2, [["t", "×", COL.muted], ["x", N_(MUL5[i]), COL.ink]], u * 1.15, 9); if(a > 0) rectS(sp, "rb" + i, x0, y, v.v * sc_ * a, h, f, c); if(a > .5) nmS(sp, "rv" + i, x0 + v.v * sc_ + u * 1.6, y + h / 2, xOf(v), { fs:u * 1.2, c, o:seg(a, .5, 1) }); }, t, { sc, at:1 }); return; }
    const rule = isS(k, "rule") ? pg(k, "rule", .1, .9) : 0; if(rule > 0 || isS(k, "rule")){ rule2(sp, b, String(s), []); return; }
    const kk = R.k.v, sc = (b.w - u * 5) / (s * Math.max(1.3, kk * 1.08)), h = Math.min(u * 3.4, b.h * .17), x0 = b.x + u * .8, y1 = b.y + Math.max(u * 2.2, b.h * .16), y2 = y1 + h + u * 3.6, t = pg(k, "see", .1, .95), m = lerp(1, kk, ease(t)), done = t >= 1, [f, c] = done ? colOf(R.v.v, s) : ["#fed7aa", COL.step];
    capS(sp, "n1", x0, y1 - u * .6, String(s), { a:"start", c:COL.start, fs:u * 1.15 }); rectS(sp, "b1", x0, y1, s * sc, h, F_A, COL.start);
    capS(sp, "n2", x0, y2 - u * 1.05, `${s} × `, { a:"start", c:COL.step, fs:u * 1.15 }); const w = txW(`${s} × `, u * 1.15, "ui") + u * .3; nmS(sp, "n2k", x0 + w + nmW(R.K, u * 1.15) / 2, y2 - u * 1.45, R.K, { fs:u * 1.15, c:COL.step });
    if(t > 0) rectS(sp, "b2", x0, y2, s * sc * m, h, f, c); else { rectS(sp, "b2", x0, y2, s * sc, h, "#fff", COL.unk, { dash:"7 5" }); capS(sp, "q2", x0 + s * sc / 2, y2 + h / 2 + u * .75, "?", { fs:u * 2, c:COL.unk }); }
    sp.push(lnS("base", [x0 + s * sc, y1 - u * .5], [x0 + s * sc, y2 + h + u * .6], COL.line, { sw:2.2, dash:"6 5", z:2 }));
    if(done && !G.card) nmS(sp, "v2", x0 + Math.max(s * sc * m, 0) / 2, y2 + h / 2, xOf(R.v, R.dec), { fs:u * 1.6, c });
  }
  /* a length cut into pieces of k: every piece is drawn, and the one that isn't whole is dashed */
  function cutS(sp, key, x, y, len, sc, h, kk, a, o){ const n = Math.floor(len / kk + 1e-9), left = r6(len - n * kk), px = kk * sc, show = Math.ceil((n + (left ? 1 : 0)) * a - 1e-9); let s = ""; for(let i = 0; i < Math.min(n, show); i++) s += `<rect x="${f1(x + i * px + .6)}" y="${f1(y)}" width="${f1(Math.max(.4, px - 1.2))}" height="${f1(h)}" rx="${f1(Math.min(4, px * .25))}" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${COL.tealD}" stroke-width="${px < 7 ? .7 : 1.4}"/>`; if(left && show > n) s += `<rect x="${f1(x + n * px + .6)}" y="${f1(y)}" width="${f1(Math.max(.4, left * sc - 1.2))}" height="${f1(h)}" fill="#fee2e2" stroke="${COL.red}" stroke-width="1.4" stroke-dasharray="4 3"/>`; sp.push(rawS(key, s, Object.assign({ z:1 }, o || {}))); return { n, left }; }
  function pDiv(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), s = q.s; if(L) return pLiveB(sp, b, L);
    if(isS(k, "run") || isS(k, "half")){ const t = isS(k, "half") ? 1 : rv(k, "run"), sc = (b.w - u * 9) / s, hi = isS(k, "half"); rows5(sp, b, s, (i, y, h, x0, sc_, a) => { const m = q2(DIV5[i]), v = rD(R.s, m), c = colOf(v.v, s)[1], o = hi && i !== 1 && i !== 3 ? .25 : 1; sumS(sp, "rl" + i, b.x + u * 1.9, y + h / 2, [["t", "÷", COL.muted], ["x", N_(DIV5[i]), COL.ink]], u * 1.15, 9); if(a > 0) cutS(sp, "rb" + i, x0, y, s, sc_, h, m.v, a, { o }); else rectS(sp, "rb0" + i, x0, y, s * sc_, h, "#f8fafc", COL.faint); if(a > .5) nmS(sp, "rv" + i, x0 + s * sc_ + u * 2, y + h / 2, xOf(v), { fs:u * 1.2, c, o:seg(a, .5, 1) * o }); }, t, { sc }); return; }
    if(isS(k, "rule")){ rule2(sp, b, String(s), []); return; }
    const kk = R.k.v, sc = (b.w - u * 1.8) / s, h = Math.min(u * 3.4, b.h * .17), x0 = b.x + u * .8, y1 = b.y + Math.max(u * 2.2, b.h * .16), y2 = y1 + h + u * 3.6, t = pg(k, "see", .1, .95);
    capS(sp, "n1", x0, y1 - u * .6, String(s), { a:"start", c:COL.start, fs:u * 1.15 }); barP(sp, "b1", { x:x0, y:y1, w:sc, h }, { n:s, d:1, W:s });
    capS(sp, "n2", x0, y2 - u * 1.05, "Pieces of", { a:"start", c:COL.tealD, fs:u * 1.05 }); const w = txW("Pieces of", u * 1.05, "ui") + u * .4; nmS(sp, "n2k", x0 + w + nmW(R.K, u * 1.15) / 2, y2 - u * 1.45, R.K, { fs:u * 1.15, c:COL.tealD });
    if(t > 0) cutS(sp, "b2", x0, y2, s, sc, h, kk, t); else { cutS(sp, "b2", x0, y2, kk, sc, h, kk, 1); capS(sp, "q2", x0 + s * sc / 2, y2 + h / 2 + u * .75, "?", { fs:u * 2, c:COL.unk }); }
    if(t > 0 && !G.card){ const n = Math.floor(s / kk * t + 1e-9); if(t >= 1 && R.v.d > 1) sumS(sp, "cntf", x0 + s * sc / 2, y2 + h + u * 2.2, [["x", xOf(R.v, R.dec), COL.tealD], ["t", "pieces", COL.tealD]], u * 1.4, 9); else sp.push(txS("cnt", x0 + s * sc / 2, y2 + h + u * 2, t >= 1 ? `${decT(R.v)} pieces` : `${n}`, { fs:u * 1.5, c:COL.tealD, fix:true, own:true, cls:"ui", cnt:true })); }
  }
  /* × and ÷, side by side. M = [[op, k as written, colour, how much of it is there], …] */
  function rule2(sp, b, s, M, band){
    const u = G.u, gap = Math.min(u * 7.4, b.h * .4), y1 = b.y + b.h * .36, F1 = kF(b, y1), F2 = kF(b, y1 + gap); kLine(sp, F1, "x", { s, band }); kLine(sp, F2, "d", { s, band });
    const at = M.map(z => (z[0] === "x" ? F1 : F2).X(Math.min(q2(z[1]).v, 2.12))), tx = at.slice(), wd = M.map(z => nmW(N_(z[1]), u * 1.1));   // two labels too close together move apart
    M.forEach((z, i) => M.forEach((y, j) => { if(i !== j && z[0] === y[0] && at[i] < at[j]){ const over = (wd[i] + wd[j]) / 2 + u * .5 - (at[j] - at[i]); if(over > 0){ tx[i] -= over / 2; tx[j] += over / 2; } } }));
    M.forEach(([op, z, c, o], i) => { const F = op === "x" ? F1 : F2, x = at[i]; if(o > .01){ sp.push(rawS("mk" + i, `<circle cx="${f1(x)}" cy="${f1(F.y)}" r="${f1(u * .42)}" fill="${c}" stroke="#fff" stroke-width="2"/>`, { z:3, o })); nmS(sp, "mt" + i, tx[i], F.y + u * (N_(z).k === "d" ? 3.1 : 3.5), N_(z), { fs:u * 1.1, c, o }); } });
  }
  function pSort(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k); if(L) return pLiveB(sp, b, L); const s = noDot(nmT(R.S)), M = [], put = (Z, id) => Z.forEach((z, i) => M.push([z[0], z[1], i ? COL.soft : COL.ans, isS(k, id) ? rv(k, id) : 0]));
    if(isS(k, "a")) put(q.A, "a"); if(isS(k, "b")) put(q.B, "b"); rule2(sp, b, s, M, G.card || k < IDX.a ? 0 : k > IDX.a ? 1 : rv(k, "a"));
  }
  /* below zero: how far, and which way */
  function negAx(b, m, y){ return nlF(b.x + G.u * 1.4, b.x + b.w - G.u * 1.4, y, -m, m); }
  function arrow0(sp, key, F, v, y, c, t){ if(Math.abs(v) * t * (F.x1 - F.x0) / (F.b - F.a) > 2) sp.push(linS(key, [F.X(0), y], [F.X(v * t), y], c, { sw:4.4, h0:false })); }
  function pNeg(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLiveB(sp, b, L); const s = q.s, dv = isS(k, "d") || isS(k, "size"), m = (dv ? Math.max(s, R.c.v) : s) * 1.12, F = negAx(b, m, b.y + b.h * .56), st = nice5(m), mu = R.p.v, t = G.card ? 0 : k < IDX.x ? 0 : k > IDX.x ? 1 : rv(k, "x"), t2 = isS(k, "d") ? rv(k, "d") : k > IDX.d ? 1 : 0;
    const big = []; for(let i = Math.ceil(-m / st); i * st <= m; i++) big.push(r6(i * st)); nlS(sp, "ln", F, { big, small:0 }); sp.push(lnS("z", [F.X(0), F.y - u], [F.X(0), F.y + u], COL.ink, { sw:3.4 }));
    arrow0(sp, "a1", F, s, F.y - u * 1.5, COL.start, 1); capS(sp, "a1t", Math.max(F.X(s / 2), F.X(0) + txW(String(s), u * 1.25, "ui") / 2 + u * .4), F.y - u * 2, String(s), { c:COL.start, fs:u * 1.25 });
    const kT = (key, v, tt, y, val, c) => { if(tt <= 0) return; arrow0(sp, key, F, v, y, c, tt); if(tt > .6) nmS(sp, key + "v", clamp(Math.min(F.X(v), F.X(0) - nmW(xOf(rat(-val.n, val.d), R.dec), u * 1.3) / 2 - u * .4), F.x0 + u, F.x1 - u), y - u * 1.3, xOf(rat(-val.n, val.d), R.dec), { fs:u * 1.3, c, o:seg(tt, .6, 1) }); };
    if(isS(k, "x") || dv && isS(k, "size")) kT("a2", -mu, isS(k, "size") ? 1 : t, F.y - u * 1.5, R.p, COL.step); if(dv) kT("a3", -R.c.v, t2, F.y - u * (isS(k, "size") ? 4.2 : 1.5), R.c, COL.times);
  }
  const nice5 = m => { for(const s of [1, 2, 5, 10, 20, 50, 100, 200]) if(m / s <= 6) return s; return 500; };
  /* Explore, for all of tab 1 */
  function pLiveB(sp, b, L){
    const q = S.q, u = G.u, s0 = S.R.s.v, s = noDot(nmT(S.R.S)), k = L.k, neg = q.kind === "neg", yk = b.y + b.h - u * 2.6; G.kF = null;
    if(neg){ const F = nlF(b.x + u * 1.2, b.x + b.w - u * 1.2, yk, -2, 2), v = L.op === "x" ? s0 * k : s0 / k, m = Math.max(s0, Math.min(Math.abs(v), s0 * 10)) * 1.12, A = negAx(b, m, b.y + (b.h - u * 5) * .62), st = nice5(m), big = []; for(let i = Math.ceil(-m / st); i * st <= m; i++) big.push(r6(i * st)); nlS(sp, "ln", A, { big, small:0 }); sp.push(lnS("z", [A.X(0), A.y - u], [A.X(0), A.y + u], COL.ink, { sw:3.4 })); arrow0(sp, "a1", A, s0, A.y - u * 1.3, COL.start, 1); arrow0(sp, "a2", A, clamp(v, -m, m), A.y - u * 3.1, L.op === "x" ? COL.step : COL.times, 1); capS(sp, "a1t", A.X(s0 / 2), A.y - u * 1.75, s, { c:COL.start }); capS(sp, "a2t", clamp(A.X(clamp(v, -m, m) / 2), A.x0 + u * 2, A.x1 - u * 2), A.y - u * 3.6, vs(v, 3), { c:L.op === "x" ? COL.step : COL.times, fs:u * 1.1 }); nlS(sp, "kn", F, { big:[-2, -1, 0, 1, 2], small:.1 }); capS(sp, "kw", F.x0, F.y - u * 1.1, L.op === "x" ? "multiply by" : "divide by", { a:"start", c:COL.line }); sp.push(hdlS("kh", [F.X(k), F.y], COL.live, u * .55)); G.kF = F; return; }
    const F = kF(b, yk, 2.5), x0 = b.x + u * .8, v = L.op === "x" ? s0 * k : s0 / k, room = yk - u * 5.2 - b.y, h = Math.min(u * 3, room * .27), y1 = b.y + u * 1.8, y2 = y1 + h + Math.min(u * 2.4, room * .2), sc = (b.w - u * 1.8) / (s0 * (L.op === "x" ? 2.5 : 1)); kLine(sp, F, L.op, { s, big:[0, 1, 2], tall:true }); sp.push(hdlS("kh", [F.X(k), F.y], COL.live, u * .55)); G.kF = F;
    capS(sp, "n1", x0, y1 - u * .5, s, { a:"start", c:COL.start }); rectS(sp, "b1", x0, y1, s0 * sc, h, F_A, COL.start);
    if(L.op === "x"){ const [f, c] = colOf(v, s0); rectS(sp, "b2", x0, y2, v * sc, h, f, c); capS(sp, "n2", x0, y2 - u * .5, `${s} × ${vs(k)} = ${vs(v, 4)}`, { a:"start", c }); sp.push(lnS("base", [x0 + s0 * sc, y1 - u * .3], [x0 + s0 * sc, y2 + h + u * .4], COL.line, { sw:2, dash:"6 5", z:2 })); }
    else { if(s0 >= 1 && s0 / k <= 130) cutS(sp, "b2", x0, y2, s0, sc, h, k, 1); else rectS(sp, "b2", x0, y2, s0 * sc, h, "#99f6e4", COL.tealD); capS(sp, "n2", x0, y2 - u * .5, `${s} ÷ ${vs(k)} ${isInt(r6(v * 1000)) ? "=" : "≈"} ${vs(v, 3)}`, { a:"start", c:colOf(v, s0)[1] }); }
  }

  /* ---------------- tab 2 ---------------- */
  const PF = [["#bfdbfe", COL.start], ["#fed7aa", COL.step], ["#99f6e4", COL.tealD], ["#ddd6fe", COL.times]];
  /* the rectangle, and how it sits in whole squares. H down and W across are how many whole squares there is room for */
  function rectF(b, H, W, o){ const u = G.u, l = u * 3.4, t = u * 3, bot = u * (o && o.bot || 1), s = Math.min((b.w - l - u) / W, (b.h - t - bot) / H); return { x:b.x + l + Math.max(0, (b.w - l - u - W * s) * .4), y:b.y + t + Math.max(0, (b.h - t - bot - H * s) * .3), s }; }
  function gridS(sp, key, F, a, b_, da, db, t, o){ const px = F.s / db, py = F.s / da; if(t <= .01 || Math.min(px, py) < 3) return; let s = ""; const w = b_ * F.s, h = a * F.s; for(let i = 1; i * py < h - .5; i++) s += `<line x1="${f1(F.x)}" y1="${f1(F.y + i * py)}" x2="${f1(F.x + w * t)}" y2="${f1(F.y + i * py)}"/>`; for(let j = 1; j * px < w - .5; j++) s += `<line x1="${f1(F.x + j * px)}" y1="${f1(F.y)}" x2="${f1(F.x + j * px)}" y2="${f1(F.y + h * t)}"/>`; sp.push(rawS(key, `<g stroke="${(o && o.c) || COL.line}" stroke-width="${Math.min(px, py) < 8 ? .7 : 1.1}" opacity=".6">${s}</g>`, { z:2, o:o && o.o != null ? o.o : 1 })); }
  function sideL(sp, F, PB_, PA_, dec, o){   // the sides, along the top and down the left
    const u = G.u; o = o || {}; let x = F.x; PB_.forEach((p, j) => { const w = p.r.v * F.s; nmS(sp, "sb" + j, x + w / 2, F.y - u * 1.6, xOf(p.r, dec && p.r.d > 1), { fs:Math.min(u * 1.2, Math.max(u * .85, w * .9)), c:COL.ink, o:o.o }); if(PB_.length > 1 || o.br) sp.push(rawS("sbb" + j, `<path d="M${f1(x + 2)} ${f1(F.y - u * .35)}H${f1(x + w - 2)}" stroke="${COL.soft}" stroke-width="2"/>`, { z:1 })); x += w; });
    let y = F.y; PA_.forEach((p, i) => { const h = p.r.v * F.s; nmS(sp, "sa" + i, F.x - u * 1.7, y + h / 2, xOf(p.r, dec && p.r.d > 1), { fs:Math.min(u * 1.2, Math.max(u * .85, h * .7)), c:COL.ink, o:o.o }); if(PA_.length > 1 || o.br) sp.push(rawS("sab" + i, `<path d="M${f1(F.x - u * .35)} ${f1(y + 2)}V${f1(y + h - 2)}" stroke="${COL.soft}" stroke-width="2"/>`, { z:1 })); y += h; });
  }
  function wholesS(sp, F, H, W, o){ let s = ""; for(let i = 0; i < H; i++) for(let j = 0; j < W; j++) s += `<rect x="${f1(F.x + j * F.s)}" y="${f1(F.y + i * F.s)}" width="${f1(F.s)}" height="${f1(F.s)}"/>`; sp.push(rawS("wq", `<g fill="none" stroke="${COL.soft}" stroke-width="1.8" stroke-dasharray="6 5">${s}</g>`, { z:0, o:o == null ? 1 : o })); }
  function pRect(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pRectL(sp, b, L);
    const { np, da, db, na, nb, dec, P } = R, a = R.A.q.v, bb = R.B.q.v, H = Math.ceil(a - 1e-9), W = Math.ceil(bb - 1e-9), F = rectF(b, H, W), tm = isS(k, "tem");
    if(np === 1){
      const row = da === 1, tw = G.card ? 0 : rv(k, "whole"), tc = G.card ? 0 : rv(k, "count"); wholesS(sp, F, H, W);
      rectS(sp, "ar", F.x, F.y, bb * F.s, a * F.s, F_A, COL.start, { r:2, sw:2.6 }); sideL(sp, F, [{ r:R.B.q }], [{ r:R.A.q }], dec, { br:true });
      if(row) for(let i = 0; i < H; i++) gridS(sp, "g" + i, { x:F.x, y:F.y + i * F.s, s:F.s }, 1, 1, 1, db, i ? tc > 0 ? 1 : tw : tw); else gridS(sp, "g", F, 1, 1, da, db, tw);
      if(tc > 0 && !(dec && da === 10 && F.s / 10 < 3)){ gridS(sp, "gc", F, a, bb, da, db, 1, { c:COL.start, o:tc }); }
      return;
    }
    const pc = G.card ? 0 : k < IDX.pcs ? 0 : k > IDX.pcs ? 1 : 1, tp = isS(k, "pcs") ? rv(k, "pcs") : k > IDX.pcs ? 1 : 0, gap = pc * u * .16 * (isS(k, "imp") ? 0 : 1), imp = isS(k, "imp") ? pg(k, "imp", .1, .9) : 0, est = isS(k, "est") && a > 1 ? rv(k, "est") : 0; wholesS(sp, F, H, W, 1);
    if(est > 0){ sp.push(rawS("lo", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(Math.floor(bb) * F.s)}" height="${f1(Math.floor(a) * F.s)}" fill="none" stroke="${COL.ans}" stroke-width="4"/><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(W * F.s)}" height="${f1(H * F.s)}" fill="none" stroke="${COL.unk}" stroke-width="4"/>`, { z:3, o:est })); }
    sideL(sp, F, pc ? R.PB : [{ r:R.B.q }], pc ? R.PA : [{ r:R.A.q }], dec, { br:true });
    if(!pc){ rectS(sp, "ar", F.x, F.y, bb * F.s, a * F.s, F_A, COL.start, { r:2, sw:2.6 }); return; }
    const xs = [0].concat(R.PB.map(p => p.r.v)), ys = [0].concat(R.PA.map(p => p.r.v)); P.forEach((p, i) => { const x = F.x + (p.j ? xs[1] : 0) * F.s, y = F.y + (p.i ? ys[1] : 0) * F.s, w = p.b.v * F.s, h = p.a.v * F.s, c = PF[np === 4 ? i : i ? 3 : 0], last = i === P.length - 1, o = tm && (i === 1 || i === 2) ? .35 : 1; rectS(sp, "p" + i, x + (p.j ? gap : 0), y + (p.i ? gap : 0), w - (p.j ? gap : 0), h - (p.i ? gap : 0), c[0], c[1], { r:2, sw:2.4, o, dash:tm && (i === 1 || i === 2) ? "6 5" : "" });
      if(imp) return; const fs = Math.min(u * 1.5, w * .5, h * .55), xm = x + w / 2, ym = y + h / 2; if(fs > 7 || !last) if(last && tp < 1) capS(sp, "pq", xm, ym + fs * .36, "?", { fs:Math.max(fs * 1.2, u * .9), c:COL.unk, o:1 - tp }); if(!last || tp > 0){ const X = xOf(p.v, dec), big = nmW(X, Math.max(fs, 7)) < w * .95 && fs > u * .66; if(big) nmS(sp, "pv" + i, xm, ym, X, { fs, c:c[1], o:(last ? tp : 1) * o }); else if(p.i && !p.j) nmS(sp, "pv" + i, xm, y + h + u * (X.k === "d" ? 1.1 : 1.6), X, { fs:u * .95, c:c[1], o }); else { const lx = x + w + u * 1.2, fu = u * .95; sp.push(lnS("pl" + i, [x + w * .8, ym], [F.x + bb * F.s + u * .6, ym], c[1], { sw:1.4, o:last ? tp : 1 })); nmS(sp, "pv" + i, Math.min(F.x + bb * F.s + u * .8 + nmW(X, fu) / 2, b.x + b.w - nmW(X, fu) / 2), ym, X, { fs:fu, c:c[1], o:last ? tp : 1 }); } } });
    if(imp) gridS(sp, "gi", F, a, bb, da, db, imp);
  }
  /* how many whole squares there is room for in Explore */
  function rcLim(){ const c = r => Math.ceil(r.q.v - 1e-9), a = c(S.R.A), b = c(S.R.B); return { H:Math.max(a, Math.min(3, a + 1)), W:Math.max(b, Math.min(4, b + 1)) }; }
  function pRectL(sp, b, L){
    const R = S.R, u = G.u, { H:RH, W:RW } = rcLim(), F = rectF(b, RH, RW, { bot:1.4 }), a = L.a / L.da, bb = L.b / L.db, wa = Math.floor(a + 1e-9), wb = Math.floor(bb + 1e-9); wholesS(sp, F, RH, RW);
    const ca = [wa, a - wa], cb = [wb, bb - wb]; let i = 0; [0, 1].forEach(r => [0, 1].forEach(c => { const h = ca[r], w = cb[c]; if(h > 1e-9 && w > 1e-9){ const z = PF[r * 2 + c]; rectS(sp, "p" + i, F.x + (c ? wb : 0) * F.s, F.y + (r ? wa : 0) * F.s, w * F.s, h * F.s, z[0], z[1], { r:2 }); const fs = Math.min(u * 1.3, w * F.s * .4, h * F.s * .5), X = xOf(rat(Math.round(h * L.da) * Math.round(w * L.db), L.da * L.db), R.dec); if(fs > 8 && nmW(X, fs) < w * F.s * .95) nmS(sp, "pv" + i, F.x + ((c ? wb : 0) + w / 2) * F.s, F.y + ((r ? wa : 0) + h / 2) * F.s, X, { fs, c:z[1] }); } i++; }));
    gridS(sp, "gl", F, a, bb, L.da, L.db, 1, { o:.55 });
    nmS(sp, "sb", F.x + bb * F.s / 2, F.y - u * 1.6, xOf(rat(L.b, L.db), R.dec), { fs:u * 1.2 }); nmS(sp, "sa", F.x - u * 1.7, F.y + a * F.s / 2, xOf(rat(L.a, L.da), R.dec), { fs:u * 1.2 }); sp.push(hdlS("cr", [F.x + bb * F.s, F.y + a * F.s], COL.live, u * .55)); G.rF = F;
  }

  /* ---------------- tab 3 ---------------- */
  /* N small parts in the length, M in each piece, L of them make 1 */
  function fitS(sp, b, Z, o){
    const u = G.u, tg = o.tag || "", { N, M, L } = Z, w = Math.floor(N / M), r = N % M, tot = Math.max(N, (w + (r ? 1 : 0)) * M), pw = Math.min((b.w - u * 1.8) / tot, u * 9), x0 = b.x + (b.w - pw * tot) / 2, h = Math.min(u * 3.6, b.h * .18), y1 = b.y + Math.max(u * 2.4, b.h * .15), y2 = y1 + h + u * 3.7, ct = o.cut, F1 = { x:x0, y:y1, w:pw * L, h }, fine = pw < 3.2 ? 10 : 1;
    /* the length, with its whole ones marked */
    let s = `<rect x="${f1(x0)}" y="${f1(y1)}" width="${f1(pw * N)}" height="${f1(h)}" rx="5" fill="${F_A}" stroke="${COL.start}" stroke-width="2.6"/>`; if(ct > 0) for(let i = fine; i < N; i += fine) s += `<line x1="${f1(x0 + i * pw)}" y1="${f1(y1)}" x2="${f1(x0 + i * pw)}" y2="${f1(y1 + h * ct)}" stroke="${COL.start}" stroke-width="${pw < 9 ? .9 : 1.5}" opacity=".75"/>`; for(let i = L; i < N; i += L) s += `<line x1="${f1(x0 + i * pw)}" y1="${f1(y1)}" x2="${f1(x0 + i * pw)}" y2="${f1(y1 + h)}" stroke="${COL.ink}" stroke-width="3"/>`; sp.push(rawS("len" + tg, s, { z:1 }));
    nmS(sp, "la" + tg, x0 + nmW(o.A, u * 1.25) / 2, y1 - u * 1.5, o.A, { fs:u * 1.25, c:COL.start }); if(ct > .5) capS(sp, "na_t" + tg, x0 + pw * N, y1 - u * .55, `${N} ${partN(L, N)}`, { a:"end", c:COL.start, o:seg(ct, .5, 1) * (pw * N > u * 9 ? 1 : 0) });
    /* the pieces */
    const n = o.n == null ? w : o.n, one = (i, a, gh) => { const x = x0 + i * M * pw; let t = gh ? `<rect x="${f1(x + 1)}" y="${f1(y2)}" width="${f1(M * pw - 2)}" height="${f1(h)}" rx="5" fill="#fff" stroke="${COL.unk}" stroke-width="2.2" stroke-dasharray="7 5"/><rect x="${f1(x + 1)}" y="${f1(y2)}" width="${f1(Math.max(1, r * pw - 1))}" height="${f1(h)}" fill="#fbcfe8" stroke="${COL.unk}" stroke-width="1.6"/>` : `<rect x="${f1(x + 1)}" y="${f1(y2)}" width="${f1(M * pw - 2)}" height="${f1(h)}" rx="5" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${COL.tealD}" stroke-width="2.4"/>`; if(ct > 0) for(let j = fine; j < M; j += fine) t += `<line x1="${f1(x + j * pw)}" y1="${f1(y2)}" x2="${f1(x + j * pw)}" y2="${f1(y2 + h * ct)}" stroke="${gh ? COL.unk : COL.tealD}" stroke-width="${pw < 9 ? .8 : 1.3}" opacity=".7"/>`; sp.push(rawS("pc" + tg + (gh ? "g" : i), t, { z:1, o:a })); };
    if(n <= 0 && !o.g) one(0, 1, false); for(let i = 0; i < Math.ceil(n - 1e-9); i++) one(i, clamp(n - i, 0, 1), false); if(r && o.g > 0) one(w, o.g, true);
    capS(sp, "nb_w", x0, y2 - u * 1.05, "One piece:", { a:"start", c:COL.tealD, fs:u * .95 }); nmS(sp, "lb", x0 + txW("One piece:", u * .95, "ui") + u * .4 + nmW(o.B, u * 1.15) / 2, y2 - u * 1.42, o.B, { fs:u * 1.15, c:COL.tealD });
    if(ct > .5){ const t = `${M} ${partN(L, M)}`, xx = x0 + txW("One piece:", u * .95, "ui") + u * 1.1 + nmW(o.B, u * 1.15); if(xx + txW(`= ${t}`, u * .92, "ui") < b.x + b.w) capS(sp, "nb_t" + tg, xx, y2 - u * 1.05, `= ${t}`, { a:"start", c:COL.tealD, o:seg(ct, .5, 1) }); }
    if(o.num) for(let i = 0; i < Math.ceil(n - 1e-9); i++){ const f = Math.min(u * 1.2, M * pw * .6); if(f > 7) sp.push(txS("pn" + tg + i, x0 + (i + .5) * M * pw, y2 + h + u * 1.4, String(i + 1), { fs:f, c:COL.tealD, fix:true, own:true, o:clamp(n - i, 0, 1), cls:"ui" })); }
    if(o.num && r && o.g > .3 && o.part){ const f = u * 1.05; fracS(sp, "pg" + tg, clamp(x0 + (w + .5) * M * pw, x0 + u, b.x + b.w - u), y2 + h + u * 1.9, r, M, { fs:f, c:COL.unk, o:o.part }); }
    return { y:y2 + h, x0, w:pw * tot };
  }
  function pFit(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L){ const Z = { N:L.N, M:L.M, L:R.L }; fitS(sp, b, Z, { A:xOf(rat(L.N, R.L), R.dec), B:xOf(rat(L.M, R.L), R.dec), cut:1, g:1, num:true, part:1 }); return; }
    const ct = G.card ? 0 : IDX.cut == null ? 1 : ST[IDX.cut].ask ? rv(k, "cut") : pg(k, "cut", .1, .9), ft = G.card ? 0 : rv(k, "fit"), tm = isS(k, "tem"), g = R.r ? (IDX.left != null && k >= IDX.left ? 1 : k > IDX.fit ? 1 : 0) : 0, lf = IDX.left == null ? 0 : rv(k, "left");
    const E_ = fitS(sp, b, R, { A:R.A, B:R.B, cut:ct, n:R.w ? R.w * ft : 0, g:R.w ? g : ft > 0 ? 1 : 0, num:k >= IDX.fit, part:lf }); if(G.card) return;
    const V = xOf(R.v, R.dec), done = pg(k, "res", .2, .8), fs = u * 1.6; sumS(sp, "sm", b.x + b.w / 2, Math.min(E_.y + u * 5.2, b.y + b.h - u * 1.7), [["x", R.A, COL.start], ["t", "÷", COL.muted], ["x", R.B, COL.tealD], ["t", "=", COL.muted], done > .5 ? ["x", V, COL.ans] : ["t", "?", COL.unk]], fs, 9);
  }

  /* ---------------- tab 4 ---------------- */
  function pTank(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), n = L ? L.n : q.n, d = L ? L.d : q.d, m = L ? rat(L.m, 1) : R.m, W = Math.max(1, Math.ceil(n / d - 1e-9)), g = u * .9, dec = R.dec && !L, C = R.C, one = rD(m, R1(n)), t1 = G.card ? 0 : L ? 1 : n === 1 ? 1 : rv(k, "one"), t2 = G.card ? 0 : L ? 1 : rv(k, "all");
    const Fw = Math.min((b.w - u * 1.6 - g * (W - 1)) / W, b.w * (W > 1 ? 1 : .86)), h = Math.min(u * 5.4, b.h * .28), y = b.y + Math.max(u * 5, b.h * .26), x0 = b.x + (b.w - Fw * W - g * (W - 1)) / 2, X = i => x0 + Math.floor(i / d) * (Fw + g) + (i % d) * Fw / d, pw = Fw / d;
    for(let i = 0; i < W; i++) barP(sp, "t" + i, { x:x0 + i * (Fw + g), y, w:Fw, h }, { n:clamp(n - i * d, 0, d), d, c:COL.water, f:"#bae6fd" });
    /* what is known: a bracket over the parts that are filled */
    const xa = x0, xb = X(n - 1) + pw, yb = y - u * .9; sp.push(rawS("kb", `<path d="M${f1(xa + 1)} ${f1(yb + u * .4)}V${f1(yb)}H${f1(xb - 1)}V${f1(yb + u * .4)}" fill="none" stroke="${COL.waterD}" stroke-width="2.4"/>`, { z:1 }));
    const lab = L ? DN(String(L.m)) : R.Mx, fx = n > d ? MN(Math.floor(n / d), n % d, d) : FN(n, d), wl = nmW(lab, u * 1.3), wu = txW(` ${C.u}`, u * 1.1, "ui"), cx = (xa + xb) / 2; nmS(sp, "kv", cx - wu / 2, yb - u * 1.3, lab, { fs:u * 1.3, c:COL.waterD }); capS(sp, "ku", cx + wl / 2 - wu / 2 + u * .35, yb - u * .85, C.u, { a:"start", c:COL.waterD, fs:u * 1.1 });
    /* one part, then every part */
    const V1 = xOf(one, dec), f1_ = Math.min(u * 1.25, pw * .62); if(t1 > 0 && f1_ > 6){ for(let i = 0; i < Math.max(n, W > 1 ? n : Math.ceil(lerp(n, d, t2))); i++) nmS(sp, "o" + i, X(i) + pw / 2, y + h / 2, V1, { fs:f1_ * (V1.k === "m" ? .9 : 1), c:i < n ? COL.waterD : COL.unk, o:i < n ? t1 : t2 }); }
    if(t2 > 0){ const y2 = y + h + u * .9; sp.push(rawS("ab", `<path d="M${f1(x0 + 1)} ${f1(y2 - u * .4)}V${f1(y2)}H${f1(x0 + Fw - 1)}V${f1(y2 - u * .4)}" fill="none" stroke="${COL.ans}" stroke-width="2.4"/>`, { z:1, o:t2 })); const v = rM(one, R1(d)), VV = xOf(v, dec), w2 = nmW(VV, u * 1.5), wu2 = txW(` ${C.u}`, u * 1.15, "ui"); nmS(sp, "av", x0 + Fw / 2 - wu2 / 2, y2 + u * 1.7, VV, { fs:u * 1.5, c:COL.ans, o:t2 }); capS(sp, "au", x0 + Fw / 2 + w2 / 2 - wu2 / 2 + u * .35, y2 + u * 2.15, C.u, { a:"start", c:COL.ans, fs:u * 1.15, o:t2 }); capS(sp, "aw", x0 + Fw / 2, y2 + u * 4, `one ${C.x}`, { c:COL.ans, o:t2 }); }
    else if(!G.card) capS(sp, "aw", x0 + Fw / 2, y + h + u * 1.7, `one ${C.x}: ?`, { c:COL.unk, fs:u * 1.05 });
  }
  function pOne(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), n = L ? L.n : q.n, d = L ? L.d : q.d, a = L ? L.a : G.card || k < IDX.sc ? 1 : q.a, big = !L && k >= IDX.sc, Z = { N:a * d, M:n, L:d }, w = Math.floor(Z.N / n), r = Z.N % n, t1 = G.card ? 0 : k < IDX.in1 ? 0 : rv(k, "in1"), t = L ? 1 : big ? rv(k, "sc") : t1, tag = big && !L ? "b" : "";
    const E_ = fitS(sp, b, Z, { A:DN(String(a)), B:FN(n, d), cut:1, n:L ? w : w * t, g:r ? L ? 1 : t >= 1 ? 1 : 0 : 0, num:t > 0, part:t >= 1 ? 1 : 0, tag }); if(G.card) return;
    if(!L && (IDX.rec != null && k >= IDX.rec) && !big) sumS(sp, "sr", b.x + b.w / 2, Math.min(E_.y + u * 5.2, b.y + b.h - u * 1.7), [["f", n, d, COL.tealD], ["t", "×", COL.muted], ["f", d, n, COL.ans], ["t", "=", COL.muted], ["t", "1", COL.ink]], u * 1.5, 9);
    else if(big) sumS(sp, "sm", b.x + b.w / 2, Math.min(E_.y + u * 5.2, b.y + b.h - u * 1.7), [["t", String(a), COL.start], ["t", "÷", COL.muted], ["f", n, d, COL.tealD], ["t", "=", COL.muted], t >= 1 ? ["x", xOf(R.v), COL.ans] : ["t", "?", COL.unk]], u * 1.5, 9);
  }

  /* ---------------- tab 5 ---------------- */
  /* one line with two scales: how many along the top, what that makes along the bottom */
  function pProb(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pGuess(sp, b, L);
    const C = R.C, qv = R.q.v, m = Math.max(1, qv) * 1.12, F = nlF(b.x + u * 2.6, b.x + b.w - u * 2.2, b.y + b.h * .46, 0, m), f = R.f, done = G.card ? 0 : rv(k, "calc"), tkn = (key, v, top, bot, c, un) => { const x = F.X(v); sp.push(lnS(key, [x, F.y - u * 1.2], [x, F.y + u * 1.2], c, { sw:3 })); if(top) lab(key + "a", x, F.y - u * 2.45, top, un === "a", c); if(bot) lab(key + "b", x, F.y + u * 2.9, bot, un === "b", c); };
    const X = (r, src) => src && /\//.test(src) ? N_(src) : R.dec || r.d === 1 ? xOf(r, true) : xOf(r), lab = (key, x, y, z, un, c) => { const [r, src, unit] = z, hid = un && done < 1; if(hid) sp.push(txS(key + "q", x, y + u * .4, "?", { fs:u * 1.9, c:COL.unk, fix:true, own:true, o:1 - seg(done, 0, .5) })); if(!un || done > .5){ const col = un ? COL.ans : c, o = un ? seg(done, .5, 1) : 1; if(unit === "$") capS(sp, key, Math.max(x, F.X(0) + u * .8 + txW(money(Math.round(r.v * 100) / 100), u * 1.15, "ui") / 2), y + u * .3, money(Math.round(r.v * 100) / 100), { c:col, fs:u * 1.15, o }); else { const xr = decOf(r).rep && R.dec ? DN((Math.floor(r.v * 100) / 100).toFixed(2)) : X(r, src), fs = u * 1.2, w = nmW(xr, fs), uu = unit === "h" || unit === "kg" || unit === "km" || unit === "m" || unit === "L" || /m²/.test(unit) ? unit : "", wu = uu ? txW(` ${uu}`, u, "ui") : 0, xc = clamp(x, F.X(0) + u * .8 + (w + wu) / 2, b.x + b.w - (w + wu) / 2 - 2); nmS(sp, key, xc - wu / 2, y, xr, { fs, c:col, o }); if(uu) capS(sp, key + "u", xc + w / 2 - wu / 2 + u * .2, y + u * .38, uu, { a:"start", c:col, fs:u, o }); } } };
    nlS(sp, "ln", F, { big:[0], small:0, lab:() => "" });
    tkn("t0", 0, null, null, COL.line); capS(sp, "z0", F.X(0), F.y - u * 2.1, "0", { c:COL.line, fs:u * 1.1 }); capS(sp, "z1", F.X(0), F.y + u * 3.2, "0", { c:COL.line, fs:u * 1.1 }); tkn("t1", 1, [R1(1), "", ""], [R.r, q.r, C.rU], COL.step, f === "r" ? "b" : ""); tkn("tq", qv, [R.q, q.f === "f" ? "" : q.q, C.qU], [R.t, q.f === "f" ? q.q : "", C.tU], COL.start, f === "q" ? "a" : f === "t" ? "b" : "");
    capS(sp, "wt", F.x0 - u * 1.4, F.y - u * 4.9, { kg:"kilograms", h:"hours" }[C.qU] || C.qU, { a:"start", c:COL.line }); capS(sp, "wb", F.x0 - u * 1.4, F.y + u * 5.4, { $:"cost", m:"metres", L:"litres", km:"kilometres", cups:"cups of flour" }[C.tU] || "square metres", { a:"start", c:COL.line });
  }
  function pTrust(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pGuess(sp, b, L); const shown = G.card ? 0 : k >= IDX.judge ? 1 : 0, jd = isS(k, "judge") ? rv(k, "judge") : k > IDX.judge ? 1 : 0, last = isS(k, "res"), w = Math.min(b.w - u * 3, u * 19), h = u * 4.6, x = b.x + (b.w - w) / 2, y = b.y + Math.max(u * 1.4, b.h * .08);
    sp.push(rawS("cal", `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .7)}" fill="#0f172a"/><rect x="${f1(x + u * .4)}" y="${f1(y + u * .4)}" width="${f1(w - u * .8)}" height="${f1(h - u * .8)}" rx="${f1(u * .5)}" fill="#ecfccb"/>`, { z:1 })); const X = `${q.a} ${XD[q.op]} ${q.b}`; capS(sp, "cx", x + u * 1.1, y + u * 1.75, X, { a:"start", c:"#365314", fs:u * 1.15 }); sp.push(txS("cv", x + w - u * 1.1, y + h - u * .95, last ? shortD(R.v) : shown ? saysT() : "?", { fs:u * 1.9, a:"end", c:shown ? "#1a2e05" : COL.unk, fix:true, own:true, halo:false }));
    if(G.card) return; const e = R.E.e.v, lo = Math.floor(Math.log10(Math.min(e, R.sh.v, R.v.v)) + 1e-9), hi = Math.ceil(Math.log10(Math.max(e, R.sh.v, R.v.v)) - 1e-9), F = nlF(b.x + u * 2, b.x + b.w - u * 2, y + h + Math.min(u * 7.6, (b.h - h) * .55), lo, Math.max(hi, lo + 1)), P = v => F.X(Math.log10(v)), te = rv(k, "est"); const big = []; for(let i = F.a; i <= F.b; i++) big.push(i); nlS(sp, "ln", F, { big, small:0, lab:i => dT(Math.pow(10, i)) }); capS(sp, "lw", (F.x0 + F.x1) / 2, F.y + u * 3.3, "each mark is 10 times the one before", { fs:u * .86 });
    const xs = P(last ? R.v.v : R.sh.v), xe = P(e), mk = (key, v, t, c, o, dy, a) => { if(o <= 0) return; const xx = P(v); sp.push(rawS(key, `<circle cx="${f1(xx)}" cy="${f1(F.y)}" r="${f1(u * .42)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M${f1(xx)} ${f1(F.y - u * .5)}V${f1(F.y - dy + u * .3)}" stroke="${c}" stroke-width="2"/>`, { z:3, o })); const ww = txW(t, u * .98, "ui"); capS(sp, key + "t", a === "end" ? Math.max(xx + u * .3, b.x + ww + 2) : a === "start" ? Math.min(xx - u * .3, b.x + b.w - ww - 2) : a === "right" ? Math.max(xx, xs) + u * .5 + ww < b.x + b.w - 2 ? Math.max(xx, xs) + u * .5 : Math.min(xx, xs) - u * .5 - ww : clamp(xx, b.x + ww / 2 + 2, b.x + b.w - ww / 2 - 2), F.y - dy, t, { c, fs:u * .98, o, a:a === "right" ? "start" : a || "middle" }); };
    mk("me", e, `estimate: ${shortD(R.E.e)}`, COL.ans, te, u * 1.7, shown && Math.abs(xs - xe) < u * 7 ? Math.abs(xs - xe) < u * .7 ? "right" : xs > xe ? "end" : "start" : ""); if(shown) mk(last ? "ma" : "ms", last ? R.v.v : R.sh.v, last ? `answer: ${shortD(R.v)}` : `calculator: ${saysT()}`, last ? COL.start : jd > 0 && q.sl !== 1 ? COL.red : COL.start, 1, u * 3.4);
  }
  /* Explore on tab 5: one calculation after another */
  function pGuess(sp, b, L){
    const u = G.u, Z = L.g, w = Math.min(b.w - u * 3, u * 19), h = u * 5, x = b.x + (b.w - w) / 2, y = b.y + Math.max(u * 1.6, b.h * .16); sp.push(rawS("cal", `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="#fff" stroke="${COL.start}" stroke-width="3"/>`, { z:1 })); sumS(sp, "gx", x + w / 2, y + h / 2, [["x", N_(Z.a), COL.ink], ["t", XD[Z.op], COL.muted], ["x", N_(Z.b), COL.ink]], u * 2.1, 9);
    if(L.pick != null){ capS(sp, "ge", x + w / 2, y + h + u * 2, Z.ex, { c:COL.ans, fs:u * 1.2 }); capS(sp, "gv", x + w / 2, y + h + u * 4, `exactly: ${Z.v}`, { c:COL.start, fs:u * 1.1 }); }
    if(L.n) capS(sp, "gs", x + w / 2, y - u * .6, `${L.ok} right out of ${L.n}`, { c:COL.muted });
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), lin = h => `<span class="eqn">${h}</span>`, s = R.S ? nmH(R.S) : "";
    if(K === "mul") return { t:"Bigger or smaller?", s:"Multiply", slot:lin(ex(s, "x", nmH(R.K))), note:`Will the answer be more than ${s}, or less?` };
    if(K === "div") return { t:"Bigger or smaller?", s:"Divide", slot:lin(ex(s, "d", nmH(R.K))), note:`Will the answer be more than ${s}, or less?` };
    if(K === "sort") return { t:"More or less?", s:"No working out", slot:lin(s), note:`Which calculations make ${s} bigger, and which make it smaller? Look at the numbers, and don’t work them out.` };
    if(K === "neg") return { t:"Below zero", s:"Multiply, then divide", slot:lin(ex(s, "x", `(${MINUS}${nmH(R.K)})`)), note:"Which side of zero? Closer to zero than you started, or further away?" };
    if(K === "rect") return { t:"The area of a rectangle", s:"Multiply", slot:lin(ex(nmH(R.A), "x", nmH(R.B))), fig:fig(380, 200, 12), note:"The sides are the two numbers. The area is the answer." };
    if(K === "fit") return { t:R.C.t, s:"How many fit?", slot:lin(ex(nmH(R.A), "d", nmH(R.B))), fig:fig(460, 150, 12), note:R.C.q(nmH(R.A), nmH(R.B)) };
    if(K === "tank") return { t:R.C.t, s:R.C.h ? "How long is all of it?" : "How much is all of it?", slot:`<div class="prb">${q.n > q.d ? `${nmH(R.fx)} ${R.C.xs} are` : `${nmH(R.fx)} of ${R.C.w} is`} ${nmH(R.Mx)}\u00a0${R.C.u}.</div>`, fig:fig(440, 190, 12), note:`How ${R.C.h || "much"} is ${q.n > q.d ? `one ${R.C.x}` : R.C.w}?` };
    if(K === "one") return { t:"How many fit?", s:"In 1, and then in more", slot:lin(ex(q.a, "d", FR(q.n, q.d))), fig:fig(460, 150, 12), note:`Start with how many ${FR(q.n, q.d)}s fit in 1.` };
    if(K === "prob") return { t:R.C.t, s:"Estimate, then work it out", slot:`<div class="prb">${R.txt}</div>`, note:"About how much will it be? Decide before you calculate." };
    return { t:"Would you trust it?", s:"Estimate, then check", slot:lin(ex(q.a, q.op, q.b)), note:`Someone’s calculator says ${saysT().replace(/([^…])$/, "$1.")} Is that about right?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function mkGuess(l){
    const C = { sweet:[["12", "20", "8", "30", "15"], ["0.48", "0.52", "1.9", "2.1", "0.98"]], mild:[["4.1", "7.9", "19.8", "30.2", "11.9"], ["0.48", "0.51", "0.97", "2.1", "0.26", "4.9"]], med:[["6.1", "39.5", "2.97", "80.4", "0.9"], ["0.49", "0.24", "0.19", "3.1", "0.11", "5.1"]], spicy:[["0.62", "5.94", "48.7", "0.81", "121"], ["0.098", "0.26", "0.48", "0.19", "4.03", "0.052"]] }[l] || [["6.1", "19.8", "4.1"], ["0.48", "0.26", "2.1", "0.97"]];
    for(let i = 0; i < 80; i++){
      const a = pick(C[0]), b = pick(C[1]), op = pick(["x", "d"]), A = q2(a), B = q2(b), E = estOf(A, B, op), v = op === "x" ? rM(A, B) : rD(A, B), alt = (op === "x" ? rD : rM)(E.a, E.b), n2 = x => dT(near(x).v < 1 ? x : near(x).v), opts = [E.e.v]; [alt.v, pick([E.e.v * 10, E.e.v / 10]), E.e.v * 10, E.e.v / 10].forEach(x => { if(opts.length < 3 && x > .01 && opts.every(y => Math.abs(Math.log(x / y)) > Math.log(2)) && Math.abs(Math.log(x / v.v)) > Math.log(1.8)) opts.push(x); });
      if(opts.length === 3 && !decOf(E.e).rep) return { a, b, op, L:shuffle(opts.map((x, j) => [dT(x), j === 0])), ex:`${dT(E.a.v)} ${XD[op]} ${dT(E.b.v)} = ${dT(E.e.v)}`, v:shortD(v), up:v.v > A.v, k:B.v < 1 };
    }
    return { a:"6.1", b:"0.48", op:"d", L:[["12", true], ["3", false], ["120", false]], ex:"6 ÷ 0.5 = 12", v:"12.708…", up:true, k:true };
  }
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind;
    if(K === "mul" || K === "div" || K === "sort") return { op:K === "div" ? "d" : "x", k:clamp(Math.round((K === "sort" ? .75 : R.k.v) * 20) / 20, .05, 2.5), ch:null };
    if(K === "neg") return { op:"x", k:-clamp(Math.round(R.k.v * 20) / 20, .05, 2), ch:null };
    if(K === "rect"){ const da = R.dec ? 10 : R.da > 1 ? R.da : 2, db = R.dec ? 10 : R.db > 1 ? R.db : 2; return { a:Math.max(1, Math.round(R.A.q.v * da)), b:Math.max(1, Math.round(R.B.q.v * db)), da, db, ch:null }; }
    if(K === "fit") return { N:R.N, M:R.M, ch:null };
    if(K === "tank") return { n:q.n, d:q.d, m:Math.max(1, Math.round(R.m.v)), ch:null }; if(K === "one") return { n:q.n, d:q.d, a:q.a, ch:null };
    return { g:mkGuess(q.l), pick:null, ok:0, n:0 };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }

  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const valB = L => (L.op === "x" ? S.R.s.v * L.k : S.R.s.v / L.k);
  const CH = {
    big:[() => { const k = pick([.25, .5, .75, .1, .2, 1.25, 1.5]), v = r6(S.R.s.v * k); return { h:`Make ${vs(v, 4)} by <b>multiplying</b>.`, chk:L => L.op === "x" && Math.abs(valB(L) - v) < 1e-9 }; }, () => { const k = pick([.25, .5, .1, .2, .8, 1.25, 2]), v = r6(S.R.s.v / k); return { h:`Make ${vs(v, 4)} by <b>dividing</b>.`, chk:L => L.op === "d" && Math.abs(valB(L) - v) < 1e-6 }; }, () => ({ h:`Find a number that gives the same answer whether you multiply or divide.`, chk:L => L.k === 1 }), () => ({ h:`Multiply, and end up just a little more than ${noDot(nmT(S.R.S))}.`, chk:L => L.op === "x" && L.k > 1 && L.k <= 1.1 }), () => ({ h:`Divide, and end up just a little less than ${noDot(nmT(S.R.S))}.`, chk:L => L.op === "d" && L.k > 1 && L.k <= 1.1 }), () => ({ h:`Divide, and make it more than 5 times as big.`, chk:L => L.op === "d" && L.k < .2 })],
    neg:[() => ({ h:`Multiply, and land between ${MINUS}${S.q.s} and 0.`, chk:L => L.op === "x" && L.k < 0 && L.k > -1 }), () => ({ h:`Divide, and land to the left of ${MINUS}${S.q.s}.`, chk:L => L.op === "d" && L.k < 0 && L.k > -1 }), () => ({ h:`Divide, and land between 0 and ${S.q.s}.`, chk:L => L.op === "d" && L.k > 1 }), () => ({ h:`Divide, and land between ${MINUS}${S.q.s} and 0.`, chk:L => L.op === "d" && L.k < -1 }), () => ({ h:`Get to exactly ${MINUS}${S.q.s}.`, chk:L => L.k === -1 }), () => { const k = pick([.5, .25, .2]); return { h:`Get to ${MINUS}${vs(r6(S.q.s / k), 3)} by dividing.`, chk:L => L.op === "d" && Math.abs(L.k + k) < 1e-9 }; }],
    rect:[() => { const L = needLive(), Z = rcLim(), a = rnd(1, Z.H * L.da), b = rnd(1, Z.W * L.db), v = a * b; return { h:`Make an area of exactly ${vH(rat(v, L.da * L.db), S.R.dec)}.`, chk:Z => Z.a * Z.b === v }; }, () => ({ h:"Make an area that is less than both sides.", chk:L => L.a < L.da && L.b < L.db }), () => ({ h:"Make an area of exactly 1, with no side of 1.", chk:L => L.a * L.b === L.da * L.db && L.a !== L.da && L.b !== L.db }), () => ({ h:"Make an area that is more than one side and less than the other.", chk:L => (L.a < L.da) !== (L.b < L.db) && L.a !== L.da && L.b !== L.db }), () => ({ h:"Make four pieces, with the smallest one as small as it can be.", chk:L => L.a > L.da && L.b > L.db && L.a % L.da === 1 && L.b % L.db === 1 && L.da > 1 && L.db > 1 })],
    fit:[() => { const j = rnd(2, 6); return { h:`Make exactly ${j} fit.`, chk:L => L.N === j * L.M }; }, () => { const j = rnd(1, 4); return { h:`Make ${j}${FR(1, 2)} fit.`, chk:L => 2 * L.N === (2 * j + 1) * L.M }; }, () => ({ h:"Make less than one whole piece fit.", chk:L => L.N < L.M }), () => ({ h:"Make the answer bigger than the length.", chk:L => L.M < S.R.L }), () => ({ h:"Make the answer smaller than the length.", chk:L => L.M > S.R.L }), () => ({ h:`Make ${FR(2, 3)} of a piece fit.`, chk:L => 3 * L.N === 2 * L.M })],
    tank:[() => ({ h:`Make ${S.R.C.w} exactly twice the amount.`, chk:L => 2 * L.n === L.d }), () => { const d = rnd(3, 6), n = rnd(2, d - 1), j = rnd(2, 5); return { h:`Make ${S.R.C.w} ${d * j} ${S.R.C.u}, starting from ${n * j} ${S.R.C.u}.`, chk:L => L.m === n * j && L.n * d === n * L.d }; }, () => ({ h:`Make ${S.R.C.w} less than the amount.`, chk:L => L.n > L.d }), () => ({ h:`Make ${S.R.C.w} one and a half times the amount.`, chk:L => 3 * L.n === 2 * L.d })],
    one:[() => ({ h:`Make 1${FR(1, 2)} fit in 1.`, chk:L => 3 * L.n === 2 * L.d }), () => { const j = rnd(6, 15); return { h:`Make exactly ${j} fit.`, chk:L => L.a * L.d === j * L.n }; }, () => ({ h:"Make exactly twice as many fit as the length.", chk:L => 2 * L.n === L.d }), () => ({ h:"Find a piece whose reciprocal is a whole number.", chk:L => L.d % L.n === 0 })]
  };
  function can(K, c){   // is there a way? (for the ones with numbers in them)
    if(K === "rect"){ const L = needLive(), Z = rcLim(); for(let a = 1; a <= Z.H * L.da; a++) for(let b = 1; b <= Z.W * L.db; b++) if(c.chk({ a, b, da:L.da, db:L.db })) return true; return false; }
    if(K === "fit"){ const Z = fitLim(); for(let N = Z.st; N <= Z.N; N += Z.st) for(let M = Z.st; M <= Z.M; M += Z.st) if(c.chk({ N, M })) return true; return false; }
    if(K === "one"){ for(let d = 2; d <= 10; d++) for(let n = 1; n < d; n++) for(let a = 1; a <= 6; a++) if(c.chk({ n, d, a }) && a * d <= 48) return true; return false; } return true;
  }
  function newChal(L, K){ for(let i = 0; i < 80; i++){ const c = pick(CH[K])(); if(!c.chk(L) && !(L.ch && L.ch.h === c.h) && can(K, c)) return c; } return null; }
  /* how far the buttons go on tab 3 */
  function fitLim(){ const L = S.R.L, st = L >= 1000 ? 50 : L >= 100 ? 5 : 1; return { st, N:Math.floor(Math.min(5 * L, L < 100 ? Math.max(40, 2 * L) : 5 * L) / st) * st, M:Math.floor(2 * L / st) * st }; }
  const opsT = L => `<div class="ovBtns">${tog("op", L.op === "x", "Multiply").replace('data-act="op"', 'data-act="op" data-v="x"')}${tog("op", L.op === "d", "Divide").replace('data-act="op"', 'data-act="op" data-v="d"')}</div>`;

  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, K = q.kind, c = L.ch, done = c && c.chk(L);
    if(K === "mul" || K === "div" || K === "sort" || K === "neg"){
      const s = nmH(R.S), v = valB(L), neg = K === "neg", kT = L.k < 0 ? `(${vs(L.k)})` : vs(L.k), s0 = R.s.v, a = Math.abs(v), w = neg ? `${a > s0 + 1e-9 ? "Further from zero than" : a < s0 - 1e-9 ? "Closer to zero than" : "As far from zero as"} ${s}${v < 0 ? ", on the other side." : "."}` : v > s0 + 1e-9 ? `More than ${s}.` : v < s0 - 1e-9 ? `Less than ${s}.` : `Still ${s}.`;
      return `${opsT(L)}<div class="bigX">${ex(s, L.op, kT)}</div><div class="bigN" style="text-align:center">${isInt(r6(v * 1e4)) ? "=" : "≈"} ${vs(v, 4)}</div>${vsay(w, "ask")}<div class="ovBtns">${chip("kv", -1, "◂")}${chip("kv", 1, "▸")}${chip("k1", 1, "1", "", L.k === 1)}</div>${chalB(L, c && c.h, done)}`;
    }
    if(K === "rect"){
      const { a, b, da, db } = L, { H:RH, W:RW } = rcLim(), n = a * b, cl = da * db, H = (x, y) => vH(rat(x, y), R.dec); return `${stepr("ra", "Down", H(a, da), a <= 1, a >= RH * da)}${stepr("rb", "Across", H(b, db), b <= 1, b >= RW * db)}<div class="bigN">${ex(H(a, da), "x", H(b, db))} <span class="nw">= ${H(n, cl)}</span></div>${vsay(`${a} × ${b} = ${pN(n, cl)}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    if(K === "fit"){
      const Z = fitLim(), H = x => vH(rat(x, R.L), R.dec), v = rat(L.N, L.M), V = R.dec ? decOf(v).rep || decOf(v).s.length > 4 ? shortD(v) : decT(v) : vH(v); return `${stepr("fn", "Length", H(L.N), L.N <= Z.st, L.N >= Z.N)}${stepr("fm", "One piece", H(L.M), L.M <= Z.st, L.M >= Z.M)}<div class="bigN">${ex(H(L.N), "d", H(L.M))} <span class="nw">${/…/.test(V) ? "≈" : "="} ${V}</span></div>${vsay(`${L.N} ${partN(R.L, L.N)}, with ${L.M} in each piece: ${L.N} ÷ ${L.M}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    if(K === "tank" || K === "one"){
      const tk = K === "tank", { n, d } = L, a = tk ? L.m : L.a, v = rat(a * d, n), fx = n > d && n % d ? mxH(n, d) : n % d === 0 ? String(n / d) : FR(n, d), u = tk ? `\u00a0${R.C.u}` : "";
      return `${stepr("tn", tk ? "Parts filled" : "Parts in a piece", n, n <= 1, tk ? n >= 3 * d : n >= d - 1)}${stepr("td", tk ? `Parts in one ${R.C.x}` : "Parts in 1", d, tk ? d <= 2 : d <= Math.max(2, n + 1), d >= 10 || !tk && a * (d + 1) > 48)}${stepr("tm", tk ? "That is" : "Length", `${a}${u}`, a <= 1, tk ? a >= 60 : a >= 6 || (a + 1) * d > 48)}<div class="bigN">${ex(a, "d", fx)} <span class="nw">= ${vH(v)}${u}</span></div>${vsay(n > 1 ? `${a} × ${d}, then ÷ ${n}: that is ${a} × ${FR(d, n)}.` : tk ? `${d} parts, with ${a}${u} in each.` : `${d} fit in every 1, so ${a} × ${d}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    const g = L.g; return `<div class="vHead">About how much is ${ex(nmH(N_(g.a)), g.op, nmH(N_(g.b)))}?</div><div class="askL two">${g.L.map(([t, ok], i) => chip("gs", i, `<span>${t}</span>`, L.pick == null ? "" : ok ? " ok" : L.pick === i ? " no" : "")).join("")}</div>${L.pick == null ? "" : vsay(g.L[L.pick][1] ? `Yes: ${g.ex}.` : `${g.k ? `${g.b} is less than 1, so ${g.op === "x" ? "×" : "÷"} makes it ${g.up ? "bigger" : "smaller"}.` : ""} Try easy numbers: ${g.ex}.`, g.L[L.pick][1] ? "good" : "bad")}<div class="ovBtns">${chip("gn", 1, "Next one", L.pick == null ? "" : " go")}</div>${L.n ? `<div class="tryL">${L.ok} right out of ${L.n}</div>` : ""}`;
  }

  /* ---------------- hands on the board ---------------- */
  const setK = (L, v) => { const neg = S.q.kind === "neg", r = Math.round(v * 20) / 20; L.k = neg ? clamp(r, -2, 2) : clamp(r, 0, 2.5); if(L.op === "d" && Math.abs(L.k) < .05) L.k = neg && v < 0 ? -.05 : .05; if(Object.is(L.k, -0)) L.k = 0; L.k = r6(L.k); };
  function handDown(p){
    if(!liveOn()) return false; const L = needLive(), K = S.q.kind;
    if(G.kF && ["mul", "div", "sort", "neg"].includes(K)){ const F = G.kF; if(Math.abs(p[1] - F.y) < G.u * 2.2 && p[0] > F.x0 - G.u * 2 && p[0] < F.x1 + G.u * 2){ const x = F.X(L.k); S.drag = { k:true, dx:Math.abs(p[0] - x) < G.u * 1.6 ? x - p[0] : 0 }; setK(L, F.V(p[0] + S.drag.dx)); return true; } return false; }
    if(K === "rect" && G.rF){ const F = G.rF, c = [F.x + L.b / L.db * F.s, F.y + L.a / L.da * F.s]; if(dist(p, c) < Math.max(26, G.u * 1.8)){ S.drag = { c:true, dx:c[0] - p[0], dy:c[1] - p[1] }; return true; } }
    return false;
  }
  function handMove(p){
    const D = S.drag, L = needLive(); if(!D) return; if(D.k){ setK(L, G.kF.V(p[0] + D.dx)); return; }
    const F = G.rF, { H:RH, W:RW } = rcLim(); L.b = clamp(Math.round((p[0] + D.dx - F.x) / F.s * L.db), 1, RW * L.db); L.a = clamp(Math.round((p[1] + D.dy - F.y) / F.s * L.da), 1, RH * L.da);
  }
  function handUp(){}
  function handOver(p){ if(!liveOn()) return ""; const L = needLive(), K = S.q.kind; if(G.kF && ["mul", "div", "sort", "neg"].includes(K)) return Math.abs(p[1] - G.kF.y) < G.u * 2.2 ? "grab" : ""; if(K === "rect" && G.rF) return dist(p, [G.rF.x + L.b / L.db * G.rF.s, G.rF.y + L.a / L.da * G.rF.s]) < Math.max(26, G.u * 1.8) ? "grab" : ""; return ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, K = q.kind, d = +v;
    if(act === "op"){ L.op = v; if(v === "d" && Math.abs(L.k) < .05) L.k = .05; }
    else if(act === "kv"){ let k = L.k + d * .05; if(L.op === "d" && Math.abs(k) < .049) k += d * .05; setK(L, k); } else if(act === "k1") L.k = 1;
    else if(act === "ra") L.a = clamp(L.a + d, 1, rcLim().H * L.da); else if(act === "rb") L.b = clamp(L.b + d, 1, rcLim().W * L.db);
    else if(act === "fn" || act === "fm"){ const Z = fitLim(), k = act === "fn" ? "N" : "M"; L[k] = clamp(Math.round((L[k] + d * Z.st) / Z.st) * Z.st, Z.st, Z[k]); }
    else if(act === "tn") L.n = clamp(L.n + d, 1, K === "tank" ? 3 * L.d : L.d - 1); else if(act === "td"){ L.d = clamp(L.d + d, 2, 10); if(K === "tank") L.n = Math.min(L.n, 3 * L.d); else L.n = Math.min(L.n, L.d - 1); }
    else if(act === "tm"){ if(K === "tank") L.m = clamp(L.m + d, 1, 60); else L.a = clamp(L.a + d, 1, 6); }
    else if(act === "gs"){ if(L.pick == null){ L.pick = d; L.n++; if(L.g.L[d][1]) L.ok++; } } else if(act === "gn"){ let g; do g = mkGuess(q.l); while(g.a === L.g.a && g.b === L.g.b); L.g = g; L.pick = null; }
    else if(act === "chal") L.ch = newChal(L, K === "neg" ? "neg" : K === "rect" ? "rect" : K === "fit" ? "fit" : K === "tank" ? "tank" : K === "one" ? "one" : "big");
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DIV5(){ return DIV5; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get E2(){ return E2; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FITC(){ return FITC; },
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
      get MLS(){ return MLS; },
      get MN(){ return MN; },
      get MUL5(){ return MUL5; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PB(){ return PB; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PF(){ return PF; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get R1(){ return R1; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RULE1(){ return RULE1; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SORT(){ return SORT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TANK(){ return TANK; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get W3(){ return W3; },
      get WL(){ return WL; },
      get XD(){ return XD; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get an(){ return an; },
      get arrow0(){ return arrow0; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get can(){ return can; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colOf(){ return colOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutS(){ return cutS; },
      get dSeg(){ return dSeg; },
      get dT(){ return dT; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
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
      get estOf(){ return estOf; },
      get ex(){ return ex; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fitLim(){ return fitLim; },
      get fitQ(){ return fitQ; },
      get fitS(){ return fitS; },
      get flo(){ return flo; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gridS(){ return gridS; },
      get grows(){ return grows; },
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
      get isS(){ return isS; },
      get kF(){ return kF; },
      get kLine(){ return kLine; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkBig(){ return mkBig; },
      get mkFit(){ return mkFit; },
      get mkGuess(){ return mkGuess; },
      get mkOver(){ return mkOver; },
      get mkProb(){ return mkProb; },
      get mkRect(){ return mkRect; },
      get mkTrust(){ return mkTrust; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get near(){ return near; },
      get neatE(){ return neatE; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negAx(){ return negAx; },
      get newChal(){ return newChal; },
      get nice5(){ return nice5; },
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
      get opsT(){ return opsT; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pDiv(){ return pDiv; },
      get pFit(){ return pFit; },
      get pGuess(){ return pGuess; },
      get pLiveB(){ return pLiveB; },
      get pMul(){ return pMul; },
      get pN(){ return pN; },
      get pNeg(){ return pNeg; },
      get pOne(){ return pOne; },
      get pProb(){ return pProb; },
      get pRect(){ return pRect; },
      get pRectL(){ return pRectL; },
      get pSort(){ return pSort; },
      get pTank(){ return pTank; },
      get pTrust(){ return pTrust; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get q2(){ return q2; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rAdd(){ return rAdd; },
      get rD(){ return rD; },
      get rM(){ return rM; },
      get rSub(){ return rSub; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcLim(){ return rcLim; },
      get readNum(){ return readNum; },
      get rectF(){ return rectF; },
      get rectS(){ return rectS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rows5(){ return rows5; },
      get rule2(){ return rule2; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get saysT(){ return saysT; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setK(){ return setK; },
      get setTab(){ return setTab; },
      get shortD(){ return shortD; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get side1(){ return side1; },
      get sideL(){ return sideL; },
      get signed(){ return signed; },
      get sortQ(){ return sortQ; },
      get stepr(){ return stepr; },
      get stepsDiv(){ return stepsDiv; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsMul(){ return stepsMul; },
      get stepsNeg(){ return stepsNeg; },
      get stepsOne(){ return stepsOne; },
      get stepsProb(){ return stepsProb; },
      get stepsRect(){ return stepsRect; },
      get stepsSort(){ return stepsSort; },
      get stepsTank(){ return stepsTank; },
      get stepsTrust(){ return stepsTrust; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vH(){ return vH; },
      get valB(){ return valB; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get wholesS(){ return wholesS; },
      get why1(){ return why1; },
      get wrongs(){ return wrongs; },
      get xOf(){ return xOf; }
  };
})(HOOK);
ENG.mx = (function(HOOK){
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
     MIXED NUMBERS, AND FROM A WHOLE: settings
     ===================================================================== */
  const STORE = "mmt.addFrac.mixed.v1";
  const TABS = [3, 4];
  const TAG = { 3:"Mixed numbers", 4:"From a whole" };
  const SET0 = { tab:3, lev:"mix", what:true, tem:false };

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
     THE QUESTIONS: numbers are kept the way they are written, "2 1/2"
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const q2 = t => N_(t).q, rAdd = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d), R1 = n => rat(n, 1), flo = r => Math.floor(r.n / r.d);
  const frOf = r => rSub(r, R1(flo(r))), vH = r => nmH(xOf(r));
  const xOf = r => { const w = flo(r), n = r.n - w * r.d; return r.d === 1 ? DN(String(r.n)) : w ? MN(w, n, r.d) : FN(r.n, r.d); };
  const wr = (w, n, d) => n ? w ? `${w} ${n}/${d}` : `${n}/${d}` : String(w);   // the way it is typed
  /* the parts of a number in cuts of 1/L: { w wholes, p parts } */
  const cutBy = (r, L) => { const w = flo(r); return { w, p:Math.round((r.v - w) * L) }; };

  /* stories. Each one says the question for these numbers */
  const ST_ = {
    add:[{ t:"A walk", u:"km", q:(a, b) => `Mia walks ${a} km before lunch and ${b} km after lunch. How far does she walk altogether?` }, { t:"Baking", u:"cups", q:(a, b) => `A recipe uses ${a} cups of flour and ${b} cups of oats. How many cups is that altogether?` }, { t:"Timber", u:"m", q:(a, b) => `Two boards are ${a} m and ${b} m long. How long are they, end to end?` }],
    sub:[{ t:"A plank", u:"m", q:(a, b) => `A plank is ${a} m long. You cut off ${b} m. How much is left?` }, { t:"A jug", u:"L", q:(a, b) => `A jug holds ${a} L of water. You pour out ${b} L. How much is left?` }, { t:"A movie", u:"h", q:(a, b) => `A movie is ${a} hours long. You have watched ${b} hours. How much is left?` }],
    miss:[{ t:"How much more?", u:"km", q:(a, b) => `A track is ${a} km long. Ari has run ${b} km. How much further to the end?` }, { t:"How much more?", u:"L", q:(a, b) => `A bucket holds ${a} L. There are ${b} L in it. How much more will fit?` }]
  };
  const fr = (lo, hi, ok) => { for(;;){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(gcd(n, d) === 1 && (!ok || ok(n, d))) return [n, d]; } };

  /* tab 3. Two mixed numbers, and what the parts are like: how = { same | one (one of the bottoms fits the other) | any }, need: for +, do the parts pass a whole? for −, is there a whole to cut? */
  function pair(op, how, need, big){
    for(let i = 0; i < 4000; i++){
      const x = fr(2, how === "same" ? 8 : 6), y = how === "same" ? fr(x[1], x[1]) : fr(2, how === "one" ? 10 : 6), L = lcm(x[1], y[1]), pa = x[0] * L / x[1], pb = y[0] * L / y[1];
      if(how === "same" ? x[1] < 3 : x[1] === y[1]) continue; if(how === "one" && L !== Math.max(x[1], y[1])) continue; if(how === "any" && L === Math.max(x[1], y[1])) continue; if(L > 12 && !(how === "any" && L <= 20 && big)) continue;
      const wb = rnd(1, 2), wa = op === "add" ? rnd(1, big ? 3 : 2) : wb + rnd(need ? 1 : 0, 2) + (need ? 0 : 1);
      if(wa > 5 || L > 12 && wa > 4) continue;
      if(op === "add" ? need === "one" ? pa + pb !== L : need ? pa + pb <= L : pa + pb >= L : need ? pa >= pb : pa <= pb) continue;
      return [wr(wa, ...x), wr(wb, ...y)];
    }
    return op === "add" ? ["1 3/4", "2 1/2"] : ["3 1/4", "1 1/2"];
  }
  function mkMix(l){
    const add = (how, need, big, c) => { const [a, b] = pair("add", how, need, big); return { kind:"madd", a, b, c:c ? rnd(1, 3) : 0 }; }, sub = (how, need, big, c, f) => { const [a, b] = pair("sub", how, need, big); return Object.assign({ kind:"msub", a, b, c:c ? rnd(1, f ? 2 : 3) : 0 }, f ? { f:"miss" } : {}); }, half = () => Math.random() < .5;
    if(l === "sweet") return pick([() => add("same", false), () => add("same", false), () => add("same", "one"), () => sub("same", false), () => sub("same", false)])();
    if(l === "mild") return pick([() => add("same", true), () => add("one", true), () => add("one", true, false, half()), () => sub("one", false), () => sub("one", false, false, half())])();
    if(l === "med") return pick([() => add("any", true, false, half()), () => sub("same", true), () => sub("one", true), () => sub("one", true, false, half()), () => sub("one", true, false, true)])();
    return pick([() => add("any", true, true, half()), () => sub("any", true, true), () => sub("any", true, true, true), () => sub("any", true, false, half(), true), () => sub("one", true, false, true, true)])();
  }

  /* tab 4. n − b */
  function mkWhole(l){
    const W = (n, b, c, f) => Object.assign({ kind:"whole", n, b, c:c ? rnd(1, f ? 2 : 3) : 0 }, f ? { f:"miss" } : {}), half = () => Math.random() < .5, P = (lo, hi, ok) => wr(0, ...fr(lo, hi, ok));
    if(l === "sweet") return pick([() => W(1, P(3, 10)), () => W(1, P(3, 8)), () => W(2, P(2, 8, n => n === 1)), () => W(2, P(3, 6))])();
    if(l === "mild") return W(rnd(3, 6), P(3, 10), half());
    if(l === "med"){ const w = rnd(1, 3); return W(w + rnd(1, 3), wr(w, ...fr(2, 9)), half()); }
    return pick([() => { const d = rnd(2, 5), w = rnd(1, 2), r = fr(d, d); return W(w + rnd(2, 3), `${w * d + r[0]}/${d}`); }, () => { const w = rnd(1, 3); return W(w + rnd(1, 3), wr(w, ...fr(3, 10)), half(), true); }, () => { const w = rnd(5, 8); return W(w + rnd(1, 2), wr(w, ...fr(4, 12, (n, d) => n > d / 2)), half()); }])();
  }

  let lastL = "", lastK = "";
  const FIRST = {
    3:{ sweet:{ kind:"madd", a:"1 2/5", b:"2 1/5", c:0 }, mild:{ kind:"madd", a:"1 3/4", b:"2 1/2", c:0 }, med:{ kind:"msub", a:"3 1/4", b:"1 1/2", c:0 }, spicy:{ kind:"msub", a:"4 1/2", b:"1 2/3", c:0, f:"miss" } },
    4:{ sweet:{ kind:"whole", n:1, b:"3/8", c:0 }, mild:{ kind:"whole", n:4, b:"2/3", c:0 }, med:{ kind:"whole", n:3, b:"1 2/5", c:0 }, spicy:{ kind:"whole", n:4, b:"7/3", c:0 } }
  };
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; return Object.assign({ tab:t, l }, i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : t === 3 ? mkMix(l) : mkWhole(l)); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(q.kind !== lastK) break; } lastK = q.kind; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 3 ? "mild" : "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.a, q.b, q.n, q.c, q.f]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, add = q.kind === "madd"; R.op = add ? "add" : "sub"; R.whole = q.kind === "whole";
    R.A = R.whole ? DN(String(q.n)) : N_(q.a); const B0 = N_(q.b); R.imp = B0.k === "f" && B0.n > B0.d; R.B0 = B0; R.B = R.imp ? xOf(B0.q) : B0;
    const a = R.A.q, b = R.B.q; R.a = a; R.b = b; R.da = a.d; R.db = b.d; R.L = lcm(a.d, b.d); R.x = cutBy(a, R.L); R.y = cutBy(b, R.L); R.fa = frOf(a); R.fb = frOf(b);
    R.v = add ? rAdd(a, b) : rSub(a, b); R.P = R.x.p + R.y.p; R.W = R.x.w + R.y.w; R.over = add && R.P >= R.L; R.cut = !add && R.x.p < R.y.p;
    /* taking away: what there is to take from, once a whole is cut */
    R.x2 = R.cut ? { w:R.x.w - 1, p:R.x.p + R.L } : R.x; R.left = add ? null : { w:R.x2.w - R.y.w, p:R.x2.p - R.y.p };
    R.M = add ? Math.max(1, Math.ceil(R.v.v - 1e-9)) : Math.ceil(a.v - 1e-9); R.S = q.c ? ST_[q.f === "miss" ? "miss" : add ? "add" : "sub"][q.c - 1] : null; R.u = R.S ? "\u00a0" + R.S.u : "";
    R.hops = add ? [] : hopsOf(b, a); return R;
  }
  /* counting up from b to a: to the next whole, then the wholes, then the rest. [[from, how far], …] */
  function hopsOf(b, a){ const H = [], c = Math.ceil(b.v - 1e-9), f = Math.floor(a.v + 1e-9); if(c > f) return [[b, rSub(a, b)]]; if(c > b.v + 1e-9) H.push([b, rSub(R1(c), b)]); if(f > c) H.push([R1(c), R1(f - c)]); if(a.v > f + 1e-9) H.push([R1(f), rSub(a, R1(f))]); return H; }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["mx", "same", "cnt", "over", "cut", "take", "up", "why", "quick"];
  /* choices that keep their own order: less, exactly, more */
  const askO = (q1, words, ok, why) => ({ q:q1, ms:1300, keep:true, ok:"abc"[ok], opts:words.map((w, i) => ["abc"[i], w]), why:Object.fromEntries(words.map((w, i) => ["abc"[i], why[i]])) }), BX = `<span class="boxQ"></span>`;
  function stepsFor(add0, q, R, set){ ({ madd:stepsAdd, msub:stepsSub, whole:stepsWhole })[q.kind](mixAdd(add0, q), q, R, set); }
  /* the wrong choices, without any that are worth the same as the right one or as each other. L = [[words, reason, value], …] */
  function wrongs(v, L){ const seen = [v]; return L.filter(z => z && isFinite(z[2]) && z[2] >= 0 && !seen.some(x => Math.abs(x - z[2]) < 1e-9) && seen.push(z[2])).map(z => [z[0], z[1]]); }
  const askV = (q1, right, v, L, o) => askD(q1, [right].concat(wrongs(v, L)), o), nwj = (a, op, b) => `<span class="nw">${a} ${op} ${b}</span>`;
  const wp = (w, p, L) => nmH(p ? w ? MN(w, p, L) : FN(p, L) : DN(String(w)));   // 2 5/4, as it is
  const PW = (n, w) => `${n} ${n === 1 ? w : w + "s"}`, LEV = () => ({ tip:"Drag the ends of the bars, or try the challenge.", o:liveD() });

  /* parts of the same size: asked only when the bottoms are different */
  function stepSame(add, R, set){
    const { da, db, L } = R, fa = vH(R.fa), fb = vH(R.fb), ok = d => (R.fa.n * d) % R.fa.d === 0 && (R.fb.n * d) % R.fb.d === 0, no = d => { const [f, g] = (R.fa.n * d) % R.fa.d ? [fa, R.fa] : [fb, R.fb]; return `${f} isn’t a whole number of ${partN(d, 2)}: ${g.v * d < 1 ? "it is less than one of them" : `it is between ${Math.floor(g.v * d)} and ${Math.ceil(g.v * d)} of them`}.`; };
    const C = []; [da + db, Math.min(da, db), Math.max(da, db), L + 1, da * db].forEach(d => { if(d !== L && d > 1 && d <= 60 && !C.includes(d)) C.push(d); }); const bad = C.filter(d => !ok(d)), big = C.filter(ok), use = bad.slice(0, big.length ? 1 : 2).concat(big.slice(0, 1)); if(use.length < 2) use.push(...bad.slice(1, 2));
    const O = askD(`Which parts can you use for both ${fa} and ${fb}?`, [[cap(partN(L, 2)), Yes(`${listAnd([da !== L ? `${fa} is ${FR(R.x.p, L)}` : "", db !== L ? `${fb} is ${FR(R.y.p, L)}` : ""].filter(Boolean))}.`)]].concat(use.map(d => [cap(partN(d, 2)), ok(d) ? `They work, but they are smaller than they need to be. ${cap(partN(L, 2))} are enough.` : no(d)])), { ms:1300 });
    O.also = O.opts.filter((o, i) => i && ok(use[i - 1])).map(o => o[0]);
    add("same", "Parts of the same size", "You can only count parts that are the same size.", { ask:O, w:[[R.fa, da, R.x.p], [R.fb, db, R.y.p]].filter(z => z[1] !== L).map(z => LINE(`${vH(z[0])} = ${FR(z[2], L)}`, { gate:"same" })) });
  }

  /* ---------------- tab 3: adding ---------------- */
  function stepsAdd(add, q, R, set){
    const a = nmH(R.A), b = nmH(R.B), { x, y, L, P, W } = R, fa = vH(R.fa), fb = vH(R.fb), Ls = partN(L, 2), X = nwj(a, "+", b), V = vH(R.v), gap = rSub(R1(1), R.fa), c = cmpQ(R.fb, gap), nd = vH(gap);
    const w3 = ["Less than 1", "Exactly 1", "More than 1"], why = [`${fa} needs ${nd} to make 1, and ${fb} is less than that.`, `${fa} and ${fb} make exactly 1.`, `${fa} needs ${nd} to make 1, and ${fb} is more than that.`], i0 = c + 1;
    add("est", "Look at the parts first", "The wholes are easy. The parts decide what happens.", { ask:askO(`${fa} and ${fb}: how much do the <b>parts</b> make?`, w3, i0, [0, 1, 2].map(i => i === i0 ? Yes(why[i0]) : why[i0])), w:[LINE(X)] });
    if(set.tem){ const n = R.fa.n + R.fb.n, d = R.da + R.db; add("tem", "A tempting mistake", "Add everything: tops with tops, bottoms with bottoms.", { say:`${W}${FR(n, d)} can’t be right. ${cmpQ(R.fa, R.fb) >= 0 ? fa : fb} on its own is ${cmpQ(rat(n, d), cmpQ(R.fa, R.fb) >= 0 ? R.fa : R.fb) < 0 ? "more than" : "already"} ${FR(n, d)}, and there is ${cmpQ(R.fa, R.fb) >= 0 ? fb : fa} to add to it.` }); }
    add("who", "Wholes with wholes", "Put the wholes together. The parts wait.", { dur:1500, say:x.w && y.w ? `${x.w} and ${y.w} make <b>${PW(W, "whole")}</b>.` : `Only one of them has wholes, so there ${W === 1 ? "is" : "are"} <b>${PW(W, "whole")}</b>.`, w:[LINE(`${x.w} + ${y.w} = ${W}`)] });
    if(R.da !== R.db) stepSame(add, R, set);
    const na = R.fa.n, nb = R.fb.n;
    add("cnt", "Count the parts", `They are all ${Ls}${R.da !== R.db ? " now" : ""}.`, { ask:askV(`What is ${nwj(FR(x.p, L), "+", FR(y.p, L))}?`, [FR(P, L), Yes(`${pN(x.p, L)} and ${pN(y.p, L)} are ${pN(P, L)}.`)], P / L, [[FR(P, 2 * L), `You added the bottoms too. They are still ${Ls}, not ${partN(2 * L, 2)}.`, P / L / 2], R.da !== R.db ? [FR(na + nb, L), `Use the new names: ${pN(x.p, L)} and ${pN(y.p, L)}.`, (na + nb) / L] : null, [FR(P + 1, L), `Count again: ${x.p} + ${y.p}.`, (P + 1) / L], [FR(Math.abs(x.p - y.p) || P + 2, L), x.p === y.p ? `Count again: ${x.p} + ${y.p}.` : "That is taking away.", (Math.abs(x.p - y.p) || P + 2) / L]], { ms:1500 }), w:[LINE(`${FR(x.p, L)} + ${FR(y.p, L)} = ${FR(P, L)}`, { gate:"cnt" })] });
    const r = P - L, m = rat(P, L);
    if(R.over) add("over", "Another whole", `${L} ${Ls} make one whole.`, { ask:askV(`How many wholes and ${Ls} is ${FR(P, L)}?`, [wp(1, r, L), Yes(r ? `${L} ${Ls} make 1, and ${pN(r, L)} ${r === 1 ? "is" : "are"} left.` : `${L} ${Ls} make exactly 1.`)], P / L, [r ? [wp(1, r, P), `The parts are still ${Ls}.`, 1 + r / P] : [String(L), `That is ${L} wholes. You have ${L} ${Ls}.`, L], r ? [FR(r, L), `The other ${L} ${Ls} make a whole. Keep it.`, r / L] : ["0", "They don’t disappear. Together they fill a whole.", 0], [String(P), `That is ${P} wholes. You have ${P} ${Ls}.`, P]], { ms:1400 }), w:[LINE(`${FR(P, L)} = ${wp(1, r, L)}`, { gate:"over" })] });
    const pr = R.over ? r : P, ww = R.over ? W + 1 : W, simp = pr && gcd(pr, L) > 1, sum = R.over ? wp(1, r, L) : FR(P, L);
    add("res", "Put them together", R.S ? R.S.q(a, b) : `The bars, end to end, reach ${V}.`, { dur:1500, say:`${W} + ${sum} = ${simp ? `${wp(ww, pr, L)} = ` : ""}<b>${V}</b>${R.u ? R.u + " altogether" : ""}.`, w:[LINE(`${X} = ${simp ? `${wp(ww, pr, L)} = ` : ""}${V}`, { ans:true })] });
    if(set.what) add("why", "Another way to see it", "Move a little, and the total stays the same.", { ask:whyAdd(R) });
    add("live", "Explore", LEV().tip, LEV().o);
  }
  function whyAdd(R){
    const a = R.a, b = R.b, up = rSub(R1(Math.ceil(a.v)), a), ub = rSub(R1(Math.ceil(b.v)), b), first = cmpQ(up, ub) <= 0, [p, q, g] = first ? [a, b, up] : [b, a, ub], P2 = rAdd(p, g), Q2 = rSub(q, g), X = nwj(vH(a), "+", vH(b));
    return askD(`Which one has the same total as ${X}?`, [[nwj(vH(P2), "+", vH(Q2)), Yes(`${vH(g)} moved from one to the other, and it is easier to add.`)], [nwj(vH(P2), "+", vH(q)), `That is ${vH(g)} too much. Take ${vH(g)} from ${vH(q)}.`], [nwj(vH(P2), "+", vH(rAdd(q, g))), `Both numbers went up by ${vH(g)}, so the total did too.`]]);
  }

  /* ---------------- taking away ---------------- */
  /* which calculation finds the missing number? */
  function stepMiss(add, q, R, a, b){ add("op", "What do you need to do?", "The two parts make the whole amount.", { ask:askD(R.S ? "Which calculation finds it?" : `Which calculation finds the missing number?`, [[nwj(a, "−", b), Yes(`take ${b} away, and the missing part is left.`)], [nwj(a, "+", b), `${a} is already the total.`], [nwj(b, "−", a), `${a} is the bigger one. Start with the total.`]]), w:[LINE(R.S ? `${b} + ${BX} = ${a}` : `${BX} + ${b} = ${a}`)] }); }
  function stepUp(add, q, R, a, b, t, tip){
    const H = R.hops, u = R.u, h0 = H[0], to = vH(rAdd(h0[0], h0[1])), v = h0[1], fb = R.fb, n1 = H.length === 1;
    add("up", t, tip, { ask:askV(`Count up from ${b} to ${a}. How far ${n1 ? "is it" : `to ${to} first`}?`, [vH(v), Yes(n1 ? `${b} and ${vH(v)} make ${a}.` : `${b} and ${vH(v)} make ${to}.`)], v.v, [[vH(fb), `${vH(fb)} is already there. How much more makes a whole?`, fb.v], [vH(rAdd(v, R1(1))), `That goes past ${to}, to ${vH(rAdd(rAdd(h0[0], v), R1(1)))}.`, v.v + 1], [vH(rat(v.n + 1, v.d)), `Count the ${partN(v.d, 2)} again.`, (v.n + 1) / v.d], [vH(rat(Math.max(1, v.n - 1), v.d)), `Count the ${partN(v.d, 2)} again.`, Math.max(1, v.n - 1) / v.d]], { ms:1900 }), w:[LINE(n1 ? `${b} + ${vH(v)} = ${a}` : `${H.map(h => vH(h[1])).join(" + ")} = ${vH(R.v)}`, { gate:"up" })] });
  }
  function stepTake(add, R, set, o){
    const { x2, y, L, left } = R, Ls = partN(L, 2), V = vH(R.v), raw = wp(left.w, left.p, L), simp = left.p && gcd(left.p, L) > 1 || !left.w && !left.p, A2 = wp(x2.w, x2.p, L), B2 = wp(y.w, y.p, L);
    add("take", "Take it away", o.tip, { ask:askV(`What is ${nwj(A2, "−", B2)}?`, [raw, Yes(`${y.w ? `${x2.w} − ${y.w} = ${left.w}, and ` : ""}${pN(x2.p, L)} take away ${y.p} ${left.p ? `is ${pN(left.p, L)}` : "leaves none"}.`)], R.v.v, o.bad.concat(!R.cut && y.w ? [[wp(x2.w, left.p, L), `Take the wholes away too: ${x2.w} − ${y.w}.`, x2.w + left.p / L]] : [], [[wp(left.w + 1, left.p, L), R.cut ? x2.w ? `One whole was cut up, so there ${x2.w === 1 ? "is only 1 whole" : `are only ${x2.w} wholes`} to take from.` : "The only whole was cut up, so there are just parts." : `Count the wholes again: ${x2.w} − ${y.w}.`, R.v.v + 1], [wp(left.w, left.p + 1, L), `Count the ${Ls} again: ${x2.p} − ${y.p}.`, R.v.v + 1 / L], [wp(x2.w, left.p, L), `Take the wholes away too: ${x2.w} − ${y.w}.`, x2.w + left.p / L]])), w:[LINE(`${R.cut || R.da !== R.db ? `${A2} − ${B2}` : o.X} = ${raw}${simp && raw !== V ? ` = ${V}` : ""}`, { gate:"take", ans:true })] });
  }
  function stepsSub(add, q, R, set){
    const a = nmH(R.A), b = nmH(R.B), { x, y, L } = R, fa = vH(R.fa), fb = vH(R.fb), X = nwj(a, "−", b), V = vH(R.v), Ls = partN(L, 2), c = cmpQ(R.fa, R.fb);
    if(q.f === "miss") stepMiss(add, q, R, a, b);
    const g = R.da === R.db ? `${R.fa.n} ${partN(R.da, R.fa.n)}` : "", cmpW = R.da === R.db ? `there ${x.p === 1 ? "is" : "are"} ${x.p} ${partN(L, x.p)}, and you need ${y.p}.` : `${fa} is ${c < 0 ? "less" : "more"} than ${fb}.`;
    add("est", "Look at the parts first", "Is there enough to take from?", { ask:askD(`${X}: can you take ${fb} from ${fa}?`, c < 0 ? [["No, there isn’t enough", Yes(cmpW)], ["Yes, there is enough", cap(cmpW)], ["Swap them: take the smaller one away", `You are taking ${b} away, not ${fa}.`]] : [["Yes, there is enough", Yes(cmpW)], ["No, there isn’t enough", cap(cmpW)], ["Swap them: take the smaller one away", "It is the right way round already."]]), w:[LINE(X)] });
    if(set.tem && R.cut){ const w = rAdd(R1(x.w - y.w), rSub(R.fb, R.fa)); add("tem", "A tempting mistake", "Take the smaller part from the bigger one.", { say:`${nwj(x.w, "−", y.w)} = ${x.w - y.w} and ${nwj(fb, "−", fa)} = ${vH(rSub(R.fb, R.fa))}, so ${vH(w)}? Check it: ${nwj(vH(w), "+", b)} is ${vH(rAdd(w, R.b))}, not ${a}.` }); }
    if(R.da !== R.db) stepSame(add, R, set);
    const A1 = wp(x.w, x.p, L); if(R.cut) add("cut", "Cut one whole", `There aren’t enough ${Ls}, but every whole has ${L} in it.`, { ask:askV(`Cut one whole into ${Ls}. ${A1} is ${x.w - 1} and how many ${Ls}?`, [FR(x.p + L, L), Yes(`${L} from the whole, and the ${x.p} that ${x.p === 1 ? "was" : "were"} there.`)], (x.p + L) / L, [[FR(L, L), `You also have the ${pN(x.p, L)} that ${x.p === 1 ? "was" : "were"} there.`, 1], [FR(x.p + 10, L), `One whole is ${L} ${Ls}, not 10.`, (x.p + 10) / L], [FR(x.p, L), "Then a whole has gone missing.", x.p / L]], { ms:1500 }), w:[LINE(`${A1} = ${wp(x.w - 1, x.p + L, L)}`, { gate:"cut" })] });
    stepTake(add, R, set, { X, tip:R.cut ? "Now there are enough." : `Wholes from wholes, ${Ls} from ${Ls}.`, bad:R.cut ? [[wp(x.w - y.w, y.p - x.p, L), `The ${Ls} went the wrong way round. Take ${y.p} from ${x.p + L}.`, x.w - y.w + (y.p - x.p) / L]] : [] });
    stepUp(add, q, R, a, b, "Check: count up", "Taking away finds the gap. So does counting up.");
    add("res", "The answer", R.S ? R.S.q(a, b) : "The gap between the two bars is the answer.", { say:`${q.f === "miss" && !R.S ? `<b>${V}</b> + ${b} = ${a}` : `${X} = <b>${V}</b>${R.u}`}.`, w:[LINE(`${V} + ${b} = ${a}`)] });
    if(set.what) add("why", "Another way to see it", "Slide both numbers the same distance.", { ask:whySub(R) });
    add("live", "Explore", LEV().tip, LEV().o);
  }
  /* add the same to both: the difference stays the same */
  function whySub(R){ const g = rSub(R1(Math.ceil(R.b.v)), R.b), a = vH(R.a), b = vH(R.b), A2 = rAdd(R.a, g), B2 = rAdd(R.b, g); return askD(`Which one has the same answer as ${nwj(a, "−", b)}?`, [[nwj(vH(A2), "−", vH(B2)), Yes(`both went up by ${vH(g)}, so the gap is the same. And it is easier.`)], [nwj(a, "−", vH(B2)), `Only one of them went up. That takes away ${vH(g)} too much.`], [nwj(vH(A2), "−", b), `Only one of them went up. The gap is ${vH(g)} bigger.`]]); }

  /* ---------------- tab 4: from a whole number ---------------- */
  function stepsWhole(add, q, R, set){
    const n = q.n, b = nmH(R.B), a = String(n), { y, L } = R, X = nwj(a, "−", b), V = vH(R.v), Ls = partN(L, 2), fb = vH(R.fb), lo = n - 1 - y.w, hi = lo + 1;
    if(R.imp) add("mx", "How big is it?", "It is more than 1. Find the wholes in it.", { ask:askV(`What is ${nmH(R.B0)} as a mixed number?`, [b, Yes(`${y.w * L} ${Ls} make ${PW(y.w, "whole")}, and ${pN(y.p, L)} ${y.p === 1 ? "is" : "are"} left.`)], R.b.v, [[wp(y.w, L - y.p, L), `Count the ${Ls} left over: ${R.B0.n} − ${y.w * L}.`, y.w + (L - y.p) / L], [wp(y.w + 1, y.p, L), `${y.w + 1} wholes would be ${(y.w + 1) * L} ${Ls}. There are only ${R.B0.n}.`, y.w + 1 + y.p / L], [wp(y.w, y.p, L + 1), `The parts are still ${Ls}.`, y.w + y.p / (L + 1)]]), w:[LINE(`${nmH(R.B0)} = ${b}`, { gate:"mx" })] });
    if(q.f === "miss") stepMiss(add, q, R, a, b);
    if(n === 1){ const c = cmpQ(R.v, rat(1, 2)), O = ["Less than a half", "Exactly a half", "More than a half"]; add("est", "About how much is left?", "Is what you take more than a half, or less?", { ask:askO(`${X}: how much is left?`, O, c + 1, [0, 1, 2].map(i => i === c + 1 ? Yes(c ? `${fb} is ${c > 0 ? "less" : "more"} than a half, so ${c > 0 ? "more" : "less"} than a half is left.` : "you take a half, and a half is left.") : `You take ${fb}. Is that more or less than a half?`)), w:[LINE(X)] }); }
    else { const B2 = i => i === 0 ? "Less than 1" : `Between ${i} and ${i + 1}`; add("est", "About how much is left?", "Between which two whole numbers?", { ask:askD(`${X}: how much is left?`, [[B2(lo), Yes(y.w ? `${n} − ${y.w} = ${hi}, and then ${fb} more comes off.` : `a bit less than ${n}, because ${fb} is less than 1.`)], [B2(hi), y.w ? `${n} − ${y.w} is ${hi}, and there is still ${fb} to take.` : `That is more than you started with.`], [lo > 0 ? B2(lo - 1) : `Exactly ${hi}`, lo > 0 ? `That would be taking more than ${y.w + 1}.` : `There is still ${fb} to take away.`]]), w:[LINE(X)] }); }
    if(set.tem && n > 1){ const w = rAdd(R1(n - y.w), R.fb); add("tem", "A tempting mistake", y.w ? "Take the wholes away, and keep the fraction." : "Take 1 away, and keep the fraction.", { say:y.w ? `${n} − ${y.w} = ${hi}, so ${vH(w)}? But the ${fb} has to come off as well. ${vH(w)} is more than ${hi}, and the answer is less than ${hi}.` : `${n} − 1 = ${n - 1}, so ${vH(rAdd(R1(n - 1), R.fb))}? ${R.fb.v === .5 ? `This time it works, but only because ${FR(1, 2)} and ${FR(1, 2)} make 1.` : `Check it: ${nwj(vH(rAdd(R1(n - 1), R.fb)), "+", fb)} is ${vH(rAdd(rAdd(R1(n - 1), R.fb), R.fb))}, not ${n}.`}` }); }
    const w1 = n - 1; add("cut", "Way 1: cut one whole", `There are no ${Ls} to take from yet.`, { ask:askV(w1 ? `Cut one whole into ${Ls}. ${n} is ${w1} and how many ${Ls}?` : `Cut the whole into ${Ls}. How many ${Ls} is 1?`, [FR(L, L), Yes(`${L} ${Ls} make one whole.`)], 1, [[FR(y.p, L), `That is what you take away. How many ${Ls} make a whole?`, y.p / L], L !== 10 ? [FR(10, L), `One whole is ${L} ${Ls}, not 10.`, 10 / L] : [FR(100, L), "That is 10 wholes.", 10], [FR(1, L), `That is only one of them.`, 1 / L]], { ms:1500 }), w:[LINE(`${n} = ${wp(w1, L, L)}`, { gate:"cut" })] });
    stepTake(add, R, set, { X, tip:`Now there are ${Ls} to take from.`, bad:[[wp(R.left.w, y.p, L), `${L} ${Ls} take away ${y.p}. How many are left?`, R.left.w + y.p / L]] });
    stepUp(add, q, R, a, b, "Way 2: count up", `Start at ${b} and go up to ${n}.`);
    add("res", "Two ways, one answer", "Cutting shows what is left. Counting up finds the gap.", { say:`${q.f === "miss" && !R.S ? `${b} + <b>${V}</b> = ${n}` : `${X} = <b>${V}</b>${R.u}`}, both ways.`, w:[SENT("What is left, and the gap between them, are the same amount.")] });
    if(set.what && n > 1) add("quick", "Which way is quicker?", "Look at how close the two numbers are.", { ask:whichWay(q, R) });
    add("live", "Explore", "Drag the end of the pink bar, or try the challenge.", LEV().o);
  }
  /* two that are close together: counting up. Cutting one whole works too; cutting all of them is work for nothing */
  const quickQ = (q, R) => ({ n:q.n + 6, d:[4, 5, 8, 10][(q.n + R.L) % 4] });
  function whichWay(q, R){
    const { n, d } = quickQ(q, R), b = wr(n - 1, d - 1, d), B = nmH(N_(b)), O = askD(`What is a quick way to do ${nwj(n, "−", B)}?`, [["Count up", Yes(`it is only ${FR(1, d)} from ${B} to ${n}.`)], [`Cut one whole into ${partN(d, 2)}`, `That works too: ${n - 1}${FR(d, d)} take away ${B}. Counting up is quicker here.`], [`Cut all ${n} wholes`, `One is enough. The other ${n - 1} can stay whole.`]]); O.also = O.opts.filter(o => /^Cut one/.test(o[1])).map(o => o[0]); return O;
  }
  /* =====================================================================
     THE PICTURES: lengths along a number line, as in tabs 1 and 2. Purple and blue are added, pink is taken away
     ===================================================================== */
  const CA = ["#ddd6fe", "#6d28d9"], CB = ["#bfdbfe", "#1d4ed8"], CT = ["#fce7f3", "#be185d"], CG = ["#dcfce7", COL.ans];
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); G.ends = []; if(L) pLive(sp, b, L); else if(isS(k, "quick")) pQuick(sp, k, b); else (S.R.op === "add" ? pAdd : pSub)(sp, k, b); return sp; }
  /* where the rows go. M = how many wholes fit across */
  function geo(b, M, rows){
    const u = G.u, lab = u * 3.7, x0 = b.x + lab, sc = (b.w - lab - u * 1.1) / M; if(G.card){ const h = Math.min(u * 2.6, b.h * .3), y1 = b.y + (b.h - 2 * h - u * 1.3) / 2; return { x0, sc, h, y1, y2:y1 + h + u * 1.3, y3:0, yl:0, M }; }
    const f = clamp(b.h / (u * 20), .55, 1.25), h = Math.min(u * 2.6, b.h * .13), g1 = u * 1.5 * f, g2 = u * 2.7 * f, g3 = u * 1.3 * f, tot = 3 * h + g1 + g2 + g3 + u * 4.6, y1 = b.y + u * 1.1 + Math.max(0, b.h - tot - u * 1.1) * .4, y2 = y1 + h + g1, y3 = y2 + h + g2;
    return { x0, sc, h, y1, y2, y3, yl:y3 + h + g3, M };
  }
  const rct = (x, y, w, h, f, c, o) => w > .4 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(4, w * .2))}" fill="${f}" stroke="${c}" stroke-width="${(o && o.sw) || 1.8}"${o && o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>` : "";
  /* wholes, one after another */
  const whG = (x, y, h, sc, n, C) => { let s = ""; for(let i = 0; i < n; i++) s += rct(x + i * sc + 1, y, sc - 2, h, C[0], C[1]); return s; };
  /* n parts of 1/d. Then every part is cut into m, and t says how far the cuts have come */
  function paG(x, y, h, sc, n, d, C, m, t){
    if(!n) return ""; const w = sc / d; let s = rct(x + 1, y, n * w - 1.4, h, C[0], C[1]); const ln = (X, hh, sw) => `<line x1="${f1(X)}" y1="${f1(y)}" x2="${f1(X)}" y2="${f1(y + hh)}" stroke="${C[1]}" stroke-width="${sw}"/>`;
    for(let i = 1; i < n; i++) s += ln(x + i * w, h, w < 7 ? .8 : 1.6); if(m > 1 && t > .01 && w / m > 2.4) for(let i = 0; i < n; i++) for(let j = 1; j < m; j++) s += ln(x + i * w + j * w / m, h * t, w / m < 6 ? .7 : 1.4); return s;
  }
  const hatG = (x, y, w, h, c) => { let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#fce7f3" opacity=".82"/>`; for(let X = x - h; X < x + w; X += 8){ const a = Math.max(X, x), e = Math.min(X + h, x + w); if(e > a) s += `<line x1="${f1(a)}" y1="${f1(y + h - (a - X))}" x2="${f1(e)}" y2="${f1(y + h - (e - X))}" stroke="${c}" stroke-width="1.7"/>`; } return s + `<rect x="${f1(x + 1)}" y="${f1(y)}" width="${f1(Math.max(1, w - 2))}" height="${f1(h)}" rx="4" fill="none" stroke="${c}" stroke-width="2"/>`; };
  const rowL = (sp, key, F, y, x, c, o) => nmS(sp, key, F.x0 - G.u * 1.9, y + F.h / 2, x, { fs:G.u * 1.25, c, o:o == null ? 1 : o });
  const frames = (F, y, n) => { let s = ""; for(let i = 0; i < n; i++) s += rct(F.x0 + i * F.sc + 1, y, F.sc - 2, F.h, "#fff", COL.faint, { dash:"5 4", sw:1.5 }); return s; };
  function lineS(sp, F, o){ const N = nlF(F.x0, F.x0 + F.M * F.sc, F.yl, 0, F.M), big = []; for(let i = 0; i <= F.M; i++) big.push(i); nlS(sp, "nl", N, { big, o }); return N; }
  /* the place where the answer is, under the line */
  function markS(sp, key, N, r, c, o){ if(o < .01) return; const u = G.u, x = N.X(r.v); sp.push(dotS(key, [x, N.y], c, u * .42, { o })); if(r.d > 1) nmS(sp, key + "v", x, N.y + u * 2.9, xOf(r), { fs:u * 1.25, c, o }); }

  /* ---------------- adding ---------------- */
  function pAdd(sp, k, b){
    const R = S.R, u = G.u, { x, y, L, W, P } = R, F = geo(b, R.M), { x0, sc, h, y1, y2, y3 } = F, X = v => x0 + v * sc;
    if(isS(k, "why") || G.card === false && k > (IDX.why == null ? 1e9 : IDX.why)) return pWhyA(sp, k, F);
    const tw = G.card ? 0 : pg(k, "who", .1, .95), ts = R.da === R.db ? 0 : rv(k, "same"), tc = rv(k, "cnt"), to = R.over ? rv(k, "over") : 0, tr = pg(k, "res", .1, .9), e = ease(tw), ec = ease(tc);
    if(tw > 0) sp.push(rawS("gh", frames(F, y1, x.w) + frames(F, y2, y.w), { z:0, o:tw * .8 })); if(tc > 0) sp.push(rawS("gp", rct(X(x.w) + 1, y1, x.p / L * sc - 1.4, h, "#fff", COL.faint, { dash:"5 4", sw:1.5 }) + rct(X(y.w) + 1, y2, y.p / L * sc - 1.4, h, "#fff", COL.faint, { dash:"5 4", sw:1.5 }), { z:0, o:tc * .8 }));
    if(!G.card) sp.push(rawS("fr", frames(F, y3, R.M), { z:0, o:.35 + .4 * tw }));
    sp.push(rawS("aw", whG(x0, lerp(y1, y3, e), h, sc, x.w, CA), { z:1 }), rawS("bw", whG(x0 + lerp(0, x.w, e) * sc, lerp(y2, y3, e), h, sc, y.w, CB), { z:1 }));
    const ga = [R.fa.n, R.da, L / R.da], gb = [R.fb.n, R.db, L / R.db]; sp.push(rawS("ap", paG(X(lerp(x.w, W, ec)), lerp(y1, y3, ec), h, sc, ga[0], ga[1], CA, ga[2], ts), { z:2 }), rawS("bp", paG(X(lerp(y.w, W + x.p / L, ec)), lerp(y2, y3, ec), h, sc, gb[0], gb[1], CB, gb[2], ts), { z:2 }));
    const lab = (key, yy, z, C, w, p) => { const same = L === z.q.d; rowL(sp, key, F, yy, z, C[1], same ? 1 : 1 - ts); if(!same && ts > 0) rowL(sp, key + "2", F, yy, w ? MN(w, p, L) : FN(p, L), C[1], ts); }; lab("la", y1, R.A, CA, x.w, x.p); lab("lb", y2, R.B, CB, y.w, y.p); sp.push(txS("pl", x0 - u * 3.35, (y1 + y2 + h) / 2 + u * .45, "+", { fs:u * 1.5, c:COL.line, fix:true, own:true }));
    if(G.card) return;
    if(tw === 0) sp.push(txS("q", X(R.M / 2), y3 + h / 2 + u * .6, "?", { fs:u * 1.8, c:COL.unk, cls:"ui", fix:true, own:true, halo:false }));
    const N = lineS(sp, F, 1); if(tc > 0) capS(sp, "cn", clamp(X(W + P / L / 2), x0 + u * 3, b.x + b.w - u * 3.4), y3 - u * .55, pN(P, L), { c:COL.line, o:seg(tc, .7, 1) * (1 - seg(to, 0, .4)) * (1 - tr) });
    if(to > 0){ sp.push(rawS("ov", `<rect x="${f1(X(W) - 1)}" y="${f1(y3 - 4)}" width="${f1(sc + 2)}" height="${f1(h + 8)}" rx="6" fill="none" stroke="${COL.ans}" stroke-width="4"/>`, { z:3, o:to * (1 - .5 * tr) })); capS(sp, "ovt", X(W + .5), y3 - u * .75, sc > u * 6 ? "another whole" : "1 more", { c:COL.ans, o:to * (1 - tr) }); }
    if(tr > 0){ const V = R.v; sp.push(rawS("tot", `<path d="M${f1(X(0))} ${f1(y3 - u * .9)}V${f1(y3 - u * .4)}M${f1(X(0))} ${f1(y3 - u * .65)}H${f1(X(V.v * ease(tr)))}M${f1(X(V.v * ease(tr)))} ${f1(y3 - u * .9)}V${f1(y3 - u * .4)}" stroke="${COL.ans}" stroke-width="2.4" fill="none"/>`, { z:3 })); markS(sp, "an", N, V, COL.ans, seg(tr, .7, 1)); rowL(sp, "lv", F, y3, xOf(V), COL.ans, seg(tr, .7, 1)); }
  }
  /* a little moves from one to the other */
  function pWhyA(sp, k, F){
    const R = S.R, u = G.u, { x0, sc, h, y1, y2 } = F, ua = rSub(R1(Math.ceil(R.a.v)), R.a), ub = rSub(R1(Math.ceil(R.b.v)), R.b), fst = cmpQ(ua, ub) <= 0, g = fst ? ua : ub, t = ease(rv(k, "why")), X = v => x0 + v * sc, a = R.a.v, bv = R.b.v;
    const dr = (key, y, v, C) => { const w = Math.floor(v + 1e-9), p = v - w; sp.push(rawS(key, whG(x0, y, h, sc, w, C) + (p > 1e-6 ? rct(X(w) + 1, y, p * sc - 1.4, h, C[0], C[1]) : ""), { z:1 })); }, giv = fst ? bv : a, yg = fst ? y2 : y1, yp = fst ? y1 : y2, pv = fst ? a : bv;
    dr("aw", y1, fst ? a : a - g.v, CA); dr("bw", y2, fst ? bv - g.v : bv, CB); sp.push(rawS("mv", rct(lerp(X(giv - g.v), X(pv), t) + 1, lerp(yg, yp, t), g.v * sc - 1.6, h, CG[0], CG[1], { sw:2.4 }), { z:3 }));
    const A2 = fst ? rAdd(R.a, g) : rSub(R.a, g), B2 = fst ? rSub(R.b, g) : rAdd(R.b, g); rowL(sp, "la", F, y1, xOf(R.a), CA[1], 1 - seg(t, .4, .7)); rowL(sp, "lb", F, y2, xOf(R.b), CB[1], 1 - seg(t, .4, .7)); rowL(sp, "wa", F, y1, xOf(A2), CA[1], seg(t, .6, 1)); rowL(sp, "wb", F, y2, xOf(B2), CB[1], seg(t, .6, 1)); sp.push(txS("pl", x0 - u * 3.35, (y1 + y2 + h) / 2 + u * .45, "+", { fs:u * 1.5, c:COL.line, fix:true, own:true }));
    sp.push(rawS("aw3", rct(X(0) + 1, F.y3, R.v.v * sc - 2, h, CG[0], CG[1]), { z:1 })); rowL(sp, "lv", F, F.y3, xOf(R.v), COL.ans); const N = lineS(sp, F, 1); markS(sp, "an", N, R.v, COL.ans, 1);
  }

  /* ---------------- taking away ---------------- */
  function pSub(sp, k, b){
    const q = S.q, R = S.R, u = G.u, { x, y, L, x2, left } = R, wy = isS(k, "why"), g = rSub(R1(Math.ceil(R.b.v)), R.b), M2 = wy ? lerp(R.M, Math.ceil(R.a.v + g.v - 1e-9), ease(pg(k, "why", 0, .7))) : R.M, F = geo(b, Math.max(R.M, 1)); F.sc *= F.M / M2; const { x0, sc, h, y1, y2, y3 } = F, X = v => x0 + v * sc;
    const mxs = R.imp && !G.card && IDX.mx != null ? rv(k, "mx") : R.imp ? 0 : 1, ts = R.whole || R.da === R.db ? R.whole ? 1 : 0 : rv(k, "same"), tk = R.cut ? rv(k, "cut") : 0, tt = rv(k, "take"), up = IDX.up != null && k >= IDX.up && !G.card, tu = up ? rv(k, "up") : 0, back = isS(k, "up") ? pg(k, "up", .1, .8) : up ? 1 : 0;
    /* the row there is to take from */
    const hat = seg(tt, 0, .4) * (1 - back), go = ease(seg(tt, .4, 1)), off = 1 - back; let s = "";
    if(up) s = whG(x0, y1, h, sc, x.w, CA) + (x.p ? paG(X(x.w), y1, h, sc, R.fa.n, R.da, CA) : ""); else { const nw = R.cut ? x.w - 1 : x.w; s = whG(x0, y1, h, sc, nw, CA); if(R.cut) s += paG(X(nw), y1, h, sc, 1, 1, CA, L, tk); if(x.p) s += paG(X(x.w), y1, h, sc, R.fa.n, R.da, CA, L / R.da, R.da === L ? 0 : ts); }
    sp.push(rawS(up ? "au" : "aw", s, { z:1 }));
    if(hat > 0){ let H = ""; for(let i = left.w; i < x2.w; i++) H += hatG(X(i), y1, sc, h, CT[1]); if(y.p) H += hatG(X(x2.w + left.p / L), y1, y.p / L * sc, h, CT[1]); sp.push(rawS("ht", H, { z:2, o:hat })); }
    /* what is taken away */
    const imp = R.imp && mxs < 1; if(imp) sp.push(rawS("bi", paG(x0, y2, h, sc, R.B0.n, R.db, CT), { z:1, o:1 - mxs }));
    if(mxs > 0) sp.push(rawS(up ? "bu" : "bw", whG(x0, y2, h, sc, y.w, CT) + paG(X(y.w), y2, h, sc, R.fb.n, R.db, CT, L / R.db, up ? 0 : R.whole ? 1 : ts), { z:1, o:mxs }));
    const same = L === R.da && L === R.db;
    if(up || G.card) rowL(sp, "la", F, y1, R.A, CA[1]); else { const o2 = tk, o1 = x.p && L !== R.da ? ts * (1 - o2) : 0; rowL(sp, "la", F, y1, R.A, CA[1], (1 - o2) * (x.p && L !== R.da ? 1 - ts : 1)); if(o1 > 0) rowL(sp, "la1", F, y1, MN(x.w, x.p, L), CA[1], o1); if(o2 > 0) rowL(sp, "la2", F, y1, x2.w ? MN(x2.w, x2.p, L) : FN(x2.p, L), CA[1], o2); }
    const lb2 = !up && !G.card && L !== R.db ? ts : 0; if(imp || G.card) rowL(sp, "lb0", F, y2, R.B0, CT[1], G.card ? 1 : 1 - mxs); if(mxs > 0 && !(G.card && R.imp)) rowL(sp, G.card ? "lbc" : "lb", F, y2, R.B, CT[1], G.card ? R.imp ? 0 : 0 : mxs * (1 - lb2)); if(lb2 > 0) rowL(sp, "lb2", F, y2, y.w ? MN(y.w, y.p, L) : FN(y.p, L), CT[1], lb2);
    sp.push(txS("pl", x0 - u * 3.35, (y1 + y2 + h) / 2 + u * .45, "−", { fs:u * 1.5, c:COL.line, fix:true, own:true })); if(G.card){ if(q.f === "miss") gapS(sp, F, R, 1, "?", COL.unk); return; }
    if(isS(k, "op")) gapS(sp, F, R, 1, "?", COL.unk);
    const N = lineS(sp, F, wy ? 0 : 1);
    if(wy){ const t = ease(rv(k, "why")); sp.push(rawS("ga", rct(X(R.a.v) + 1, y1, g.v * sc * t - 1.4, h, CG[0], CG[1], { sw:2.2 }) + rct(X(R.b.v) + 1, y2, g.v * sc * t - 1.4, h, CG[0], CG[1], { sw:2.2 }), { z:2 })); const xa = X(R.b.v + g.v * t), xb = X(R.a.v + g.v * t); sp.push(rawS("gp", rct(xa + 2, y2, xb - xa - 3, h, "#fff", COL.ans, { dash:"6 4", sw:2.2 }), { z:1 })); nmS(sp, "gpv", (xa + xb) / 2, y2 + h / 2, xOf(R.v), { fs:Math.min(u * 1.25, h * .5), c:COL.ans }); if(t > .6){ capS(sp, "wyt", x0, y2 + h + u * 1.7, "Both a little longer. The gap is the same.", { a:"start", c:COL.line, o:seg(t, .6, 1) }); } return; }
    if(!up){
      sp.push(rawS("fr", frames(F, y3, R.M), { z:0, o:.5 })); if(tt < .02) sp.push(txS("q", X(R.M / 2), y3 + h / 2 + u * .6, "?", { fs:u * 1.8, c:COL.unk, cls:"ui", fix:true, own:true, halo:false }));
      if(go > 0) sp.push(rawS("lf", whG(x0, lerp(y1, y3, go), h, sc, left.w, CG) + paG(X(lerp(x2.w, left.w, go)), lerp(y1, y3, go), h, sc, left.p, L, CG), { z:3, o:seg(go, 0, .3) })); if(tt >= .9){ rowL(sp, "lv", F, y3, xOf(R.v), COL.ans, seg(tt, .9, 1)); markS(sp, "an", N, R.v, COL.ans, seg(tt, .9, 1)); }
    } else {
      /* counting up from one end to the other */
      sp.push(lnS("d1", [X(R.b.v), y2 + h], [X(R.b.v), F.yl], CT[1], { sw:2, dash:"5 5", z:0 }), lnS("d2", [X(R.a.v), y1 + h], [X(R.a.v), F.yl], CA[1], { sw:2, dash:"5 5", z:0 }));
      const mk = (key, r, c) => { sp.push(dotS(key, [X(r.v), F.yl], c, u * .36)); if(r.d > 1) nmS(sp, key + "v", X(r.v), F.yl + u * 2.9, xOf(r), { fs:u * 1.1, c }); }; mk("mb", R.b, CT[1]); mk("ma", R.a, CA[1]); hopsS(sp, F, R.hops, tu, y2 + h + u * .8);
      if(IDX.res != null && k >= IDX.res){ const o = isS(k, "res") ? pg(k, "res", .2, .9) : 1; gapS(sp, F, R, o, null, COL.ans); }
    }
  }
  /* the gap beside the shorter bar */
  function gapS(sp, F, R, o, t, c){ const xa = F.x0 + R.b.v * F.sc, xb = F.x0 + R.a.v * F.sc, h = F.h; sp.push(rawS("gap", rct(xa + 2, F.y2, xb - xa - 3, h, "#fff", c, { dash:"6 4", sw:2.2 }), { z:0, o })); if(t) sp.push(txS("gapq", (xa + xb) / 2, F.y2 + h / 2 + G.u * .5, t, { fs:G.u * 1.5, c, cls:"ui", fix:true, own:true, halo:false, o })); else { const fs = Math.min(G.u * 1.3, h * .5, (xb - xa) / Math.max(1, nmW(xOf(R.v), 1)) * .9); if(fs > 7) nmS(sp, "gapv", (xa + xb) / 2, F.y2 + h / 2, xOf(R.v), { fs, c, o }); } }
  function hopsS(sp, F, H, t, top, b2){
    const u = G.u, X = v => F.x0 + v * F.sc, n = H.length, room = F.yl - top; H.forEach((z, i) => { const a = ease(clamp(t * n - i, 0, 1)); if(a <= 0) return; const xa = X(z[0].v), xb = X(z[0].v + z[1].v), xm = (xa + xb) / 2, hh = Math.min(room * .5, u * 2.6, Math.max(u * 1.1, (xb - xa) * .45)); let d = `M${f1(xa)} ${f1(F.yl)}`; for(let j = 1; j <= 24; j++){ const p = j / 24 * a; d += `L${f1(lerp(xa, xb, p))} ${f1(F.yl - 4 * hh * p * (1 - p))}`; }
      sp.push(rawS("hp" + i, `<path d="${d}" fill="none" stroke="${COL.ans}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2 })); const x = xOf(z[1]), fs = u * 1.12, wd = u * (1.5 + .95 * nmW(x, 1)), nar = xb - xa < wd * 1.25 && b2 !== 0; sumS(sp, "hv" + i, !nar ? xm : i === 0 && (n > 1 || xb + wd + u * .3 > F.x0 + F.M * F.sc + u) ? xa - wd * .5 - u * .3 : xb + wd * .5 + u * .3, F.yl - (nar ? u * 1.75 : hh + u * (x.k === "d" ? .75 : 1.25)), [["t", "+", COL.ans], ["x", x, COL.ans]], fs * .92, 9); if(a < 1) for(let j = sp.length - 1; j >= 0 && /^hv/.test(sp[j].k) && sp[j].k.startsWith("hv" + i); j--) sp[j].o = seg(a, .5, 1); });
  }
  /* two numbers that are close together */
  function pQuick(sp, k, b){
    const u = G.u, { n, d } = quickQ(S.q, S.R), F = { x0:b.x + u * 1.6, sc:(b.w - u * 3.2) / 2, yl:b.y + b.h * .52 }, N = nlF(F.x0, F.x0 + 2 * F.sc, F.yl, n - 2, n), B = rat(n * d - 1, d), t = rv(k, "quick"); nlS(sp, "nq", N, { big:[n - 2, n - 1, n], small:F.sc / d > 7 ? 1 / d : 0 });
    sp.push(dotS("qb", [N.X(B.v), F.yl], CT[1], u * .4), dotS("qa", [N.X(n), F.yl], CA[1], u * .4)); nmS(sp, "qbv", N.X(B.v) - u * .6, F.yl + u * 3.2, xOf(B), { fs:u * 1.3, c:CT[1] }); hopsS(sp, { x0:F.x0 - (n - 2) * F.sc, sc:F.sc, yl:F.yl }, [[B, rat(1, d)]], t, b.y, 0);
  }
  /* Explore */
  function pLive(sp, b, L){
    const R = S.R, u = G.u, add = L.op === "add", A = rat(L.a, L.da), B = rat(L.b, L.db), Q = lcm(L.da, L.db), M = add ? L.MA + L.MB : L.MA, F = geo(b, M), { x0, sc, h, y1, y2, y3 } = F, X = v => x0 + v * sc, v = add ? rAdd(A, B) : rSub(A, B), CC2 = add ? CB : CT, dr = (key, y, r, d, C) => { const w = flo(r), p = Math.round((r.v - w) * d); sp.push(rawS(key, whG(x0, y, h, sc, w, C) + paG(X(w), y, h, sc, p, d, C), { z:1 })); };
    dr("aw", y1, A, L.da, CA); dr("bw", y2, B, L.db, CC2); rowL(sp, "la", F, y1, xOf(A), CA[1]); rowL(sp, "lb", F, y2, xOf(B), CC2[1]); sp.push(txS("pl", x0 - u * 3.35, (y1 + y2 + h) / 2 + u * .45, add ? "+" : "−", { fs:u * 1.5, c:COL.line, fix:true, own:true })); const N = lineS(sp, F, 1);
    G.lF = F; const end = (key, r, y, c) => { const p = [X(r.v), y + h / 2]; sp.push(hdlS(key, p, c, u * .5)); G.ends.push({ k:key, p }); }; if(!S.R.whole) end("ea", A, y1, CA[1]); end("eb", B, y2, CC2[1]);
    if(add){ const x = cutBy(A, Q), y = cutBy(B, Q), W = x.w + y.w; sp.push(rawS("r3", frames(F, y3, M), { z:0, o:.4 }), rawS("s3", whG(x0, y3, h, sc, x.w, CA) + whG(X(x.w), y3, h, sc, y.w, CB) + paG(X(W), y3, h, sc, x.p, Q, CA) + paG(X(W + x.p / Q), y3, h, sc, y.p, Q, CB), { z:1 })); if(x.p + y.p >= Q) sp.push(rawS("ov", `<rect x="${f1(X(W) - 1)}" y="${f1(y3 - 4)}" width="${f1(sc + 2)}" height="${f1(h + 8)}" rx="6" fill="none" stroke="${COL.ans}" stroke-width="3.4"/>`, { z:3 })); rowL(sp, "lv", F, y3, xOf(v), COL.ans); markS(sp, "an", N, v, COL.ans, 1); return; }
    if(v.v > 1e-9){ gapS(sp, F, { a:A, b:B, v }, 1, null, COL.ans); sp.push(lnS("d1", [X(B.v), y2 + h], [X(B.v), F.yl], CT[1], { sw:2, dash:"5 5", z:0 }), lnS("d2", [X(A.v), y1 + h], [X(A.v), F.yl], CA[1], { sw:2, dash:"5 5", z:0 })); hopsS(sp, F, hopsOf(B, A), 1, y2 + h + u * .8); }
    const mk = (key, r, c) => { sp.push(dotS(key, [X(r.v), F.yl], c, u * .32)); }; mk("mb", B, CT[1]); mk("ma", A, CA[1]);
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, lin = h => `<span class="eqn">${h}</span>`, a = nmH(R.A), b = nmH(R.B0), fig = cardFig(460, 150, 12), st = R.S;
    const slot = st ? `<div class="prb">${st.q(a, b)}</div>` : lin(q.f === "miss" ? `${BX} + ${b} = ${a}` : nwj(a, K === "madd" ? "+" : "−", b));
    if(K === "madd") return { t:st ? st.t : "Add mixed numbers", s:"Wholes and parts", slot, fig, note:"Look at the parts first. Will they make another whole?" };
    if(K === "msub") return { t:st ? st.t : q.f === "miss" ? "The missing number" : "Take away a mixed number", s:"Wholes and parts", slot, fig, note:q.f === "miss" ? "What do you need to do to find it?" : "Look at the parts first. Is there enough to take from?" };
    return { t:st ? st.t : q.f === "miss" ? "The missing number" : "From a whole number", s:"Two ways: cut one, or count up", slot, fig, note:q.f === "miss" ? "What do you need to do to find it?" : q.n === 1 ? "Will more than a half be left, or less?" : "About how much will be left?" };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function firstLive(){
    const q = S.q, R = S.R, w = R.whole, add = R.op === "add", up = r => Math.ceil(r.v - 1e-9), L = { op:w ? "sub" : R.op, da:w ? 1 : R.da, db:R.db, a:Math.round(R.a.v * (w ? 1 : R.da)), b:Math.round(R.b.v * R.db), ch:null }; if(add){ L.MA = Math.max(2, up(R.a)); L.MB = Math.max(2, up(R.b)); } else L.MA = Math.max(w ? 3 : 4, up(R.a)); return L;
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const lv = L => { const A = rat(L.a, L.da), B = rat(L.b, L.db); return { A, B, v:L.op === "add" ? rAdd(A, B) : rSub(A, B), Q:lcm(L.da, L.db) }; };
  /* how far each end goes */
  const limA = L => L.MA * L.da, limB = L => L.op === "add" ? L.MB * L.db : Math.ceil(L.a / L.da * L.db - 1e-9) - (Number.isInteger(r6(L.a / L.da * L.db)) ? 0 : 1);
  function setA(L, a){ L.a = clamp(a, 1, limA(L)); L.b = clamp(L.b, 1, Math.max(1, limB(L))); if(L.op === "sub" && L.b / L.db > L.a / L.da + 1e-9) L.a = Math.min(limA(L), Math.ceil(L.b / L.db * L.da - 1e-9)); }
  const setB = (L, b) => { L.b = clamp(b, 1, Math.max(1, limB(L))); };
  const need = L => { const { A, B, Q } = lv(L); return cutBy(A, Q).p < cutBy(B, Q).p; };
  const CH = {
    add:[L => { const n = rnd(2, 5); return { h:`Make the total exactly ${n}, with parts in both numbers.`, chk:L => { const z = lv(L); return eqQ(z.v, R1(n)) && z.A.d > 1 && z.B.d > 1; } }; }, () => ({ h:"Make the <b>parts</b> make exactly one whole.", chk:L => { const z = lv(L), p = cutBy(z.A, z.Q).p + cutBy(z.B, z.Q).p; return p === z.Q; } }), () => ({ h:"Make the parts go past a whole.", chk:L => { const z = lv(L); return cutBy(z.A, z.Q).p + cutBy(z.B, z.Q).p > z.Q; } }), L => { const w = rnd(2, 4); return { h:`Make a total between ${w} and ${w}${FR(1, 2)}.`, chk:L => { const v = lv(L).v.v; return v > w + 1e-9 && v < w + .5 - 1e-9; } }; }],
    sub:[() => ({ h:"Make one where you <b>have to cut a whole</b>, and the answer is more than 1.", chk:L => need(L) && lv(L).v.v > 1 }), () => ({ h:"Make one where there are enough parts, so nothing has to be cut.", chk:L => { const z = lv(L); return !need(L) && z.A.d > 1 && z.B.d > 1; } }), () => ({ h:"Leave exactly 1, with parts in both numbers.", chk:L => { const z = lv(L); return eqQ(z.v, R1(1)) && z.A.d > 1; } }), () => ({ h:`Leave less than ${FR(1, 2)}.`, chk:L => { const v = lv(L).v.v; return v > 1e-9 && v < .5 - 1e-9; } }), () => { const w = rnd(1, 2); return { h:`Leave between ${w} and ${w}${FR(1, 2)}.`, chk:L => { const v = lv(L).v.v; return v > w + 1e-9 && v < w + .5 - 1e-9; } }; }],
    whole:[() => { const d = pick([3, 4, 5, 6, 8]), n = rnd(1, d - 1), w = rnd(0, 1); return { h:`Leave exactly ${vH(rat(w * d + n, d))}.`, chk:L => eqQ(lv(L).v, rat(w * d + n, d)) }; }, () => ({ h:`Leave more than 0 and less than ${FR(1, 4)}.`, chk:L => { const v = lv(L).v.v; return v > 1e-9 && v < .25 - 1e-9; } }), () => ({ h:"Take away more than 1, and leave more than 1.", chk:L => lv(L).B.v > 1 + 1e-9 && lv(L).v.v > 1 + 1e-9 }), () => ({ h:`Make what you take away and what is left the same, and not whole numbers.`, chk:L => { const z = lv(L); return eqQ(z.B, z.v) && z.B.d > 1; } }), () => { const d = pick([5, 6, 7, 9]); return { h:`Leave exactly ${FR(1, d)}.`, chk:L => eqQ(lv(L).v, rat(1, d)) }; }]
  };
  const chK = L => S.R.whole ? "whole" : L.op;
  /* is there a way? Every place the ends can go */
  function can(L, c){ const ds = S.R.whole ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 12] : [L.db]; for(const db of ds) for(let a = 1; a <= limA(L); a++){ const T = Object.assign({}, L, { a, db }); for(let b = 1; b <= limB(T); b++){ T.b = b; if(c.chk(T)) return true; } } return false; }
  function newChal(L){ for(let i = 0; i < 80; i++){ const c = pick(CH[chK(L)])(L); if(!c.chk(L) && !(L.ch && L.ch.h === c.h) && can(L, c)) return c; } return null; }

  function liveCard(){
    const L = needLive(), R = S.R, w = R.whole, { A, B, v, Q } = lv(L), add = L.op === "add", c = L.ch, done = c && c.chk(L), x = cutBy(A, Q), y = cutBy(B, Q), P = x.p + y.p, Ps = partN(Q, 2);
    const say = add ? !P ? "Only wholes." : P >= Q ? `The parts are ${FR(P, Q)}: another whole${P > Q ? `, and ${FR(P - Q, Q)}` : ""}.` : `The parts are ${FR(P, Q)}: less than a whole.` : v.n === 0 ? "They are the same, so nothing is left." : w ? `Count up: <span class="nw">${hopsOf(B, A).map(h => vH(h[1])).join(" + ")}</span>.` : need(L) ? `Not enough ${Ps}: ${wp(x.w, x.p, Q)} is ${wp(x.w - 1, x.p + Q, Q)}.` : "There are enough parts to take from.";
    return `${w ? stepr("ea", "Start with", L.a, L.a <= 1 || L.a - 1 < L.b / L.db, L.a >= limA(L)) : `<div class="ovBtns">${tog("op", add, "Add").replace('data-act="op"', 'data-act="op" data-v="add"')}${tog("op", !add, "Take away").replace('data-act="op"', 'data-act="op" data-v="sub"')}</div>${stepr("ea", "First", vH(A), L.a <= 1 || !add && (L.a - 1) / L.da < L.b / L.db - 1e-9, L.a >= limA(L))}`}${stepr("eb", w || !add ? "Take away" : "Second", vH(B), L.b <= 1, L.b >= limB(L))}${w ? stepr("dn", "Parts in 1", L.db, L.db <= 2, L.db >= 12) : ""}<div class="bigN">${nwj(vH(A), add ? "+" : "−", vH(B))} <span class="nw">= ${vH(v)}</span></div>${vsay(say, "ask")}${chalB(L, c && c.h, done)}`;
  }

  /* ---------------- hands on the board ---------------- */
  const endAt = p => (G.ends || []).map(z => ({ z, d:dist(p, z.p) })).filter(x => x.d < Math.max(26, G.u * 1.9)).sort((a, b) => a.d - b.d).map(x => x.z)[0];
  function handDown(p){ if(!liveOn()) return false; const z = endAt(p); if(!z) return false; S.drag = { k:z.k, dx:z.p[0] - p[0] }; return true; }
  function handMove(p){ const D = S.drag, L = needLive(), F = G.lF; if(!D || !F) return; const v = (p[0] + D.dx - F.x0) / F.sc; if(D.k === "ea"){ const m = L.op === "sub" ? Math.ceil(L.b / L.db * L.da - 1e-9) : 1; L.a = clamp(Math.round(v * L.da), Math.max(1, m), limA(L)); } else setB(L, Math.round(v * L.db)); }
  function handUp(){}
  function handOver(p){ return liveOn() && endAt(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v;
    if(act === "op"){ if(L.op !== v){ L.op = v; L.ch = null; if(v === "add"){ L.MA = Math.max(2, Math.ceil(L.a / L.da)); L.MB = Math.max(2, Math.ceil(L.b / L.db)); } else { L.MA = Math.max(4, Math.ceil(L.a / L.da), Math.ceil(L.b / L.db)); if(L.b / L.db > L.a / L.da) L.a = Math.min(limA(L), Math.ceil(L.b / L.db * L.da - 1e-9)); setB(L, L.b); } } }
    else if(act === "ea"){ const a = L.a + d; if(a >= 1 && a <= limA(L) && (L.op === "add" || a / L.da >= L.b / L.db - 1e-9)) L.a = a; } else if(act === "eb") setB(L, L.b + d);
    else if(act === "dn"){ const w = Math.floor(L.b / L.db), p = L.b - w * L.db, n = clamp(L.db + d, 2, 12); L.db = n; setB(L, w * n + (p ? clamp(p, 1, n - 1) : 0) || 1); }
    else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BX(){ return BX; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEV(){ return LEV; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PW(){ return PW; },
      get R1(){ return R1; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get ST_(){ return ST_; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askO(){ return askO; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get can(){ return can; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chK(){ return chK; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutBy(){ return cutBy; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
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
      get endAt(){ return endAt; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get flo(){ return flo; },
      get fr(){ return fr; },
      get frOf(){ return frOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frames(){ return frames; },
      get gBtn(){ return gBtn; },
      get gapS(){ return gapS; },
      get gcd(){ return gcd; },
      get geo(){ return geo; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hatG(){ return hatG; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hopsOf(){ return hopsOf; },
      get hopsS(){ return hopsS; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limA(){ return limA; },
      get limB(){ return limB; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lv(){ return lv; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get markS(){ return markS; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkMix(){ return mkMix; },
      get mkWhole(){ return mkWhole; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get need(){ return need; },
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
      get nwj(){ return nwj; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pAdd(){ return pAdd; },
      get pLive(){ return pLive; },
      get pN(){ return pN; },
      get pQuick(){ return pQuick; },
      get pSub(){ return pSub; },
      get pWhyA(){ return pWhyA; },
      get paG(){ return paG; },
      get pair(){ return pair; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get q2(){ return q2; },
      get qSig(){ return qSig; },
      get quickQ(){ return quickQ; },
      get r6(){ return r6; },
      get rAdd(){ return rAdd; },
      get rSub(){ return rSub; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rct(){ return rct; },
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
      get rowL(){ return rowL; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setA(){ return setA; },
      get setB(){ return setB; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get stepMiss(){ return stepMiss; },
      get stepSame(){ return stepSame; },
      get stepTake(){ return stepTake; },
      get stepUp(){ return stepUp; },
      get stepr(){ return stepr; },
      get stepsAdd(){ return stepsAdd; },
      get stepsFor(){ return stepsFor; },
      get stepsSub(){ return stepsSub; },
      get stepsWhole(){ return stepsWhole; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vH(){ return vH; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get whG(){ return whG; },
      get whichWay(){ return whichWay; },
      get wholeS(){ return wholeS; },
      get whyAdd(){ return whyAdd; },
      get whySub(){ return whySub; },
      get wp(){ return wp; },
      get wr(){ return wr; },
      get wrongs(){ return wrongs; },
      get xOf(){ return xOf; }
  };
})(HOOK);
ENG.eo = (function(HOOK){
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
     EXACT OR ABOUT? An answer needs to be as close as the job needs. Settings
     ===================================================================== */
  const STORE = "mmt.zoomRound.exact.v1";
  const TABS = [3];
  const TAG = { 3:"Exact or about?" };
  const SET0 = { tab:3, lev:"mix", what:true, tem:false };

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
     NUMBERS WITH A PLACE: N counts pieces of 10^s, so 5.87 is N 587, s −2. Everything is whole-number arithmetic
     ===================================================================== */
  const P10 = k => Math.pow(10, k), val = (N, s) => s >= 0 ? N * P10(s) : N / P10(-s), rnd2 = (N, s, p) => p <= s ? N : Math.round(N / P10(p - s)) * P10(p - s);
  /* written to place p (its zeros stay: 5.90), the thousands in groups */
  function fx(N, s, p){ p = Math.min(p == null ? s : p, 0); const d = -p, neg = N < 0, t = val(Math.abs(N), s).toFixed(d), [a, b] = t.split("."); return (neg ? MINUS : "") + (a.length > 4 ? a.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") : a) + (b ? "." + b : ""); }
  /* a word such as people is said in the story, and then left out */
  const WU = /^(people|students|votes)$/, un = (C, t) => C.u === "$" ? "$" + t : C.u && !WU.test(C.u) ? t + "\u00a0" + C.u : t, UW = (C, h) => WU.test(C.u) ? `<span class="nw">${h}\u00a0${C.u}</span>` : h, W1 = h => `<span class="nw">${h}</span>`, TT = (C, N, p) => un(C, fx(N, C.s, C.u === "$" && p === -1 ? -2 : p)), NN = (C, N, p) => W1(TT(C, N, p));   // money has cents or it doesn’t: never $48.0
  const place = (C, p) => C.u === "$" ? p === 0 ? "the nearest dollar" : p === -1 ? "the nearest 10 cents" : p === -2 ? "the nearest cent" : p === -3 ? "the nearest tenth of a cent" : `the nearest $${fx(1, p, 0)}` : p >= 1 ? `the nearest ${fx(1, p, 0)}` : p === 0 ? "the nearest whole number" : `${-p} decimal place${p === -1 ? "" : "s"}`;
  const nice = r => r.d === 1 ? vs(r.n) : decT(r);

  /* ---------------- how close? One number and a job. p: the place that does the job, tol: how far out it may be (in pieces of 10^s) ---------------- */
  const J_ = {
    crowd:{ t:"The crowd", u:"people", s:0, p:3, tol:1000, P:[2, 3, 4], lo:21000, hi:69000, st:1, q:n => `${n} came to a game. A headline has to be within 1000 people. What will you write?`, need:["About: a headline gives the size of the crowd", "Exact: rounding is always a mistake", "It doesn’t matter: any number will do"], bad:["Rounding is fine when close is enough.", "It has to be within 1000 people."], far:"The headline has to be within 1000 people.", say:"a few hundred people more or less won’t change the picture", other:["The team is paid $2 for every ticket. What does that job need?", 1, "Exact", "every ticket is $2."] },
    drive:{ t:"The drive", u:"km", s:-1, p:1, tol:50, P:[0, 1, 2], lo:1230, hi:4860, st:1, q:n => `A drive is ${n} long. You are telling a friend how far it is, to within 5 km. What will you say?`, need:["About: your friend wants an idea of how far it is", "Exact: 0.1 km could matter", "It doesn’t matter: any distance will do"], bad:["On a long drive, 0.1 km is a few seconds.", "Your friend wants it to within 5 km."], far:"Your friend wants it to within 5 km.", say:"your friend can picture that", other:["The odometer is checked against the map, to 0.1 km. What does that job need?", 1, "As exact as it can be", "0.1 km is what is being checked."] },
    form:{ t:"Height on a form", u:"cm", s:-1, p:0, tol:10, P:[-1, 0, 1], lo:1410, hi:1790, st:1, q:n => `Ava is ${n} tall. A form asks for her height to within 1 cm. What will she write?`, need:["About: to the nearest centimetre is close enough", "Exact: she must write every decimal place", "It doesn’t matter: any number will do"], bad:["The form only asks for it to within 1 cm.", "It has to be within 1 cm."], far:"The form asks for it to within 1 cm.", say:"her height changes a little during the day anyway", other:["A doctor checks how much Ava grows each month. What does that job need?", 1, "Millimetres", "in one month she may only grow a few millimetres."] },
    shelf:{ t:"The shelf", u:"cm", s:-2, p:-1, tol:10, P:[-2, -1, 0], lo:6120, hi:9480, st:1, q:n => `A shelf should be ${n} long. It fits if it is within 0.1 cm. What will you cut?`, need:["About: to the millimetre is close enough", "Exact: a saw can cut to any length", "It doesn’t matter: shelves fit anywhere"], bad:["No saw is that good, and the shelf doesn’t need it.", "It has to be within 0.1 cm."], far:"It has to be within 0.1 cm.", say:"0.1 cm is one millimetre, and a ruler shows millimetres", other:["You are guessing whether the shelf will go in the car. What does that job need?", 0, "About", "to the nearest 10 cm will tell you."] },
    cake:{ t:"The cake", u:"g", s:-1, p:1, tol:50, P:[0, 1, 2], lo:1230, hi:3860, st:1, q:n => `A recipe for one cake is changed to feed more people, and it says ${n} of butter. The cake works if it is within 5 g. How much will you use?`, need:["About: the cake works if it is close", "Exact: the 0.1 g will change the taste", "It doesn’t matter: any amount will do"], bad:["The cake works if the butter is within 5 g.", "It has to be within 5 g."], far:"It has to be within 5 g.", say:"kitchen scales are easy to read to 10 g", other:["A tiny amount of gold is weighed to be sold. What does that job need?", 1, "As exact as it can be", "a tenth of a gram of gold is worth a lot."] },
    pool:{ t:"The pool", u:"°C", s:-2, p:0, tol:50, P:[-1, 0, 1], lo:2210, hi:2890, st:1, q:n => `The water in a pool is ${n}. A sign says how warm it is, to within half a degree. What will it say?`, need:["About: swimmers want to know if it is warm", "Exact: swimmers can feel 0.01 °C", "It doesn’t matter: any temperature will do"], bad:["Nobody can feel 0.01 °C.", "The sign has to be within half a degree."], far:"The sign has to be within half a degree.", say:"swimmers can’t feel the difference", other:["The pool heater turns on when the water falls by 0.2 °C. What does that job need?", 1, "Decimal places", "a change of 0.2 °C has to show."] },
    petrol:{ t:"Petrol", u:"$", s:-4, p:-2, tol:50, P:[-3, -2, -1], lo:423100, hi:918900, st:1, q:n => `The petrol comes to ${n}. You pay by card. What will the screen say?`, need:["To the cent: there is nothing smaller to pay with", "Exact: all four decimal places", "To the dollar: cents don’t matter"], bad:["You can’t pay part of a cent.", "Then the shop, or you, would lose money every time."], far:"You pay to the cent.", say:"a cent is the smallest amount you can pay", other:["You want to know if $100 is enough for the petrol. What does that job need?", 0, "About", "to the nearest $10 will tell you."] }
  };
  /* one number that has to be exact. p: the place that is tried. up / dn: what goes wrong when it is rounded up or down */
  const X_ = {
    beds:{ t:"Beds for a camp", u:"students", s:0, p:1, lo:21, hi:89, q:n => `${n} are going to a camp. The camp asks how many beds to get ready.`, need:["Exact: every student needs a bed", "About: a few more or less won’t matter", "About: big groups are always rounded"], bad:["A student would have no bed, or a bed would be paid for and empty.", "It depends on the job, not on the size of the group."], dn:d => `${d} student${d === 1 ? " has" : "s have"} no bed`, up:d => `${d} bed${d === 1 ? " is" : "s are"} paid for, and empty`, say:"one student out is one too many", look:"people", other:["A friend asks how big the camp is. What does that job need?", 0, "About", "close is enough to picture it."] },
    roll:{ t:"After an excursion", u:"students", s:0, p:1, lo:21, hi:58, q:n => `${n} went on an excursion. The teacher counts them back onto the bus.`, need:["Exact: every student has to be there", "About: most of them is close enough", "About: counting takes too long"], bad:["Then someone could be left behind.", "It takes a minute, and it has to be right."], dn:d => `${d} student${d === 1 ? "" : "s"} could be missing, and nobody would know`, up:d => `the teacher would look for ${d} student${d === 1 ? "" : "s"} who never came`, say:"one student missing matters", look:"people", other:["The teacher tells a friend how big the group was. What does that job need?", 0, "About", "nobody is left behind if it is a few out."] },
    house:{ t:"A house number", u:"", s:0, p:1, lo:111, hi:189, q:n => `A parcel is for house number ${n}.`, need:["Exact: it is the name of one house", "About: the nearest 10 is close enough", "About: big numbers can be rounded"], bad:["That is somebody else’s house.", "This number doesn’t count anything. It says which house."], dn:() => "the parcel goes to a different house", up:() => "the parcel goes to a different house", say:"it isn’t an amount. It says which one", look:"street", alt:[["It gets there, but it is late", "Nobody there is waiting for it."], ["Nothing: it is only a few houses away", "It is still the wrong house."]], other:["Someone asks how long the street is. What does that job need?", 0, "About", "about how many houses there are will do."] },
    change:{ t:"Change", u:"$", s:-2, p:0, lo:215, hi:1885, q:(n, N) => `You pay $20 for something that costs ${W1("$" + fx(2000 - N, -2))}. The change is ${n}.`, need:["Exact: it is your money", "About: to the nearest dollar is close enough", "About: cents can always be left off"], bad:["Then you lose money, or the shop does.", "They add up. A cent is still money."], dn:d => `you lose ${d} cents`, up:d => `the shop loses ${d} cents`, say:"money that is owed is exact", other:["You check in your head that the change looks right. What does that job need?", 0, "About", "$20 take away a whole number of dollars is quick to do."] }
  };
  /* two numbers that are close. p: the place where they look the same. big: the bigger one wins */
  const D_ = {
    jump:{ t:"Long jump", u:"m", s:-2, p:-1, lo:480, hi:690, q:(a, b) => `Two long jumps: Zoe ${a}, Kim ${b}. Who jumped further?`, n:["Zoe", "Kim"], big:1, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other jumper wins" },
    race:{ t:"100 m race", u:"s", s:-2, p:-1, lo:1140, hi:1490, q:(a, b) => `Two times for 100 m: Lee ${a}, Sam ${b}. Who was faster?`, n:["Lee", "Sam"], big:0, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other runner wins" },
    race3:{ t:"Cycling sprint", u:"s", s:-3, p:-1, lo:10120, hi:11880, q:(a, b) => `Two times for a cycling sprint: Lee ${a}, Sam ${b}. Who was faster?`, n:["Lee", "Sam"], big:0, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other rider wins" },
    truck:{ t:"Under the bridge", u:"m", s:-2, p:-1, lo:320, hi:470, q:(a, b) => `A truck is ${a} high. A bridge is ${b} high. Does the truck fit?`, n:["Truck", "Bridge"], big:1, tell:"if it fits", look:"They look the same height, so you can’t tell", same:"Nothing changes: you can still see if it fits", swap:"The other one looks higher" },
    votes:{ t:"Votes", u:"votes", s:0, p:2, lo:1120, hi:4880, q:(a, b) => `Two people want to be captain of a big club: Ana gets ${a}, Ben gets ${b}. Who wins?`, n:["Ana", "Ben"], big:1, tell:"who won", look:"It looks like a tie", same:"Nothing changes: you can still see who won", swap:"The other person wins", other:["Someone writes about how many people voted. What does that job need?", 0, "About", "close is enough to show how big the club is."] }
  };
  /* groups: T shared into groups of g. way: up (how many are needed), dn (how many are full), nr (about how much each) */
  const G_ = {
    cars:{ w:"up", t:"Cars", v:["takes", "take"], T:"people", g:"people", o:"car", os:"cars", look:"dot", G:[4, 5], lo:3, hi:8, q:(T, g) => `${T} people are going by car. Each car takes ${g}. How many cars do they need?`, r:(n, o) => `${n} still need${o ? "s" : ""} a car` },
    boats:{ w:"up", t:"Boats", v:["takes", "take"], T:"students", g:"students", o:"boat", os:"boats", look:"dot", G:[4, 5, 8], lo:3, hi:7, q:(T, g) => `${T} students want to row. Each boat takes ${g}. How many boats do they need?`, r:(n, o) => `${n} still need${o ? "s" : ""} a boat` },
    tables:{ w:"up", t:"Tables", v:["seats", "seat"], T:"guests", g:"guests", o:"table", os:"tables", look:"dot", G:[5, 8, 10], lo:3, hi:7, q:(T, g) => `${T} guests are coming to dinner. Each table seats ${g}. How many tables are needed?`, r:(n, o) => `${n} still need${o ? "s" : ""} a seat` },
    boxes:{ w:"dn", t:"Boxes to sell", ask:"How many full boxes can she sell?", T:"muffins", g:"muffins", o:"full box", os:"full boxes", b:"box", look:"dot", G:[4, 5, 8, 10], lo:3, hi:8, q:(T, g) => `A baker has ${T} muffins. She sells them in full boxes of ${g}. How many boxes can she sell?`, r:(n, o) => `${n} ${o ? "is" : "are"} left, not enough for a box` },
    teams:{ w:"dn", t:"Teams", ask:"How many full teams can they make?", T:"players", g:"players", o:"full team", os:"full teams", b:"team", look:"dot", G:[4, 5, 8], lo:3, hi:7, q:(T, g) => `${T} players make teams of ${g}. How many full teams can they make?`, r:(n, o) => `${n} ${o ? "is" : "are"} left, not enough for a team` },
    tickets:{ w:"dn", t:"Tickets", ask:"How many tickets can you buy?", u:"$", o:"ticket", os:"tickets", b:"ticket", look:"rod", G:[8, 4, 5], lo:3, hi:7, q:(T, g) => `You have $${T}. A ticket costs $${g}. How many tickets can you buy?`, r:n => `$${n} is left, not enough for a ticket` },
    ribbon:{ w:"dn", t:"Ribbon bows", ask:"How many bows can you make?", u:"m", o:"bow", os:"bows", b:"bow", look:"rod", dec:1, G:[.4, .5, .8], lo:3, hi:8, q:(T, g) => `A ribbon is ${T}\u00a0m long. Each bow takes ${g}\u00a0m. How many bows can you make?`, r:n => `${n}\u00a0m is left, not enough for a bow` },
    paint:{ w:"up", t:"Tins of paint", v:["covers", "cover"], u:"m²", o:"tin", os:"tins", look:"rod", dec:1, G:[2.5, 1.6, 2], k:1, lo:3, hi:7, q:(T, g) => `A wall is ${T}\u00a0m². A small tin of paint covers ${g}\u00a0m². How many tins do you need?`, r:n => `${n}\u00a0m² still has no paint` },
    walk:{ w:"nr", t:"A long walk", u:"km", o:"km a day", os:"km a day", look:"line", G:[4, 5, 8], lo:3, hi:9, q:(T, g) => `A walk of ${T}\u00a0km takes ${g} days. About how many km is that each day, to the nearest km?` },
    share:{ w:"nr", t:"Sharing the cost", u:"$", o:"dollars each", os:"dollars each", look:"line", G:[4, 5, 8], lo:3, hi:9, q:(T, g) => `Lunch costs $${T} for ${g} friends. About how much is that each, to the nearest dollar?` }
  };
  /* rounding too early: a fraction, dp decimal places, and how many times it is used */
  const C_ = { laps:{ t:"Laps", u:"km", q:(f, n) => `One lap is ${f}\u00a0km. You run ${n} laps. How far is that?`, one:"One lap", all:"laps" }, jugs:{ t:"Cups of milk", u:"L", q:(f, n) => `A cup holds ${f}\u00a0L of milk. You fill ${n} cups. How much milk is that?`, one:"One cup", all:"cups" }, nails:{ t:"Fence posts", u:"m", q:(f, n) => `The gap between posts is ${f}\u00a0m. A fence has ${n} gaps. How long is it?`, one:"One gap", all:"gaps" } };
  const pickN = (lo, hi, ok) => { for(let i = 0; i < 5000; i++){ const n = rnd(lo, hi); if(!ok || ok(n)) return n; } return lo; };
  const five = (N, s, p) => N % P10(p - s) === P10(p - s) / 2;   // exactly halfway: left for tabs 1 and 2

  function mkUse(id){ const C = J_[id], w = P10(C.p - C.s), W = w * 10; return { kind:"use", c:id, N:pickN(C.lo, C.hi, n => n % 10 && Math.abs(rnd2(n, C.s, C.p) - n) > w * .08 && Math.abs(rnd2(n, C.s, C.p) - n) < w * .46 && Math.abs(rnd2(n, C.s, C.p) - n) <= C.tol && Math.abs(rnd2(n, C.s, C.p + 1) - n) > Math.max(C.tol * 1.4, W * .12) && n % W > W * .12 && n % W < W * .88 && !five(n, C.s, C.p + 1)) }; }
  function mkOne(id){ const C = X_[id], w = P10(C.p - C.s); return { kind:"one", c:id, N:pickN(C.lo, C.hi, n => { const m = n % w; return m && m !== w / 2 && (id !== "change" || m >= 15 && m <= 85 && m % 5 === 0 && n % 100 !== 50); }) }; }
  function mkPair(id){ const C = D_[id], w = P10(C.p - C.s); for(;;){ const a = rnd(C.lo, C.hi), b = rnd(C.lo, C.hi); if(rnd2(a, C.s, C.p) !== rnd2(b, C.s, C.p) || five(a, C.s, C.p) || five(b, C.s, C.p) || a % 10 === 0 || b % 10 === 0) continue; const d = Math.abs(a - b); if(d < w * .36 || d > w * .84) continue; if(P10(C.p - C.s) > 10 && rnd2(a, C.s, C.p - 1) === rnd2(b, C.s, C.p - 1)) continue; if(id === "truck" && a === b) continue; return { kind:"pair", c:id, A:a, B:b }; } }
  /* hard: the closer whole number is the wrong one for this story */
  function mkWay(id, hard){
    const C = G_[id]; for(let i = 0; i < 4000; i++){ const g = pick(C.G), n = rnd(C.lo, C.hi), k = C.dec ? 10 : 1, gi = Math.round(g * k), r = rnd(1, gi - 1), T = n * gi + r, f = r / gi; if(f === .5) continue; if(C.w === "nr"){ if(f < .15 || f > .85) continue; } else if(hard ? (C.w === "up") !== f < .5 : (C.w === "up") === f < .5) continue; if(!C.dec && T > 64) continue; if(C.dec && T % 10 === 0) continue; return { kind:"way", c:id, T, g:gi }; }
    return { kind:"way", c:"cars", T:36, g:5 };
  }
  function mkChain(dp, F){ const [n, d] = pick(F), k = pick([1, 2, 3, 4].filter(z => z * d >= 9 && z * d <= 30).concat([Math.ceil(9 / d)])); return { kind:"chain", c:pick(Object.keys(C_)), n, d, m:k * d, dp }; }

  const LMIX = ["sweet", "sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = { sweet:{ kind:"use", c:"crowd", N:47312 }, mild:{ kind:"way", c:"cars", T:36, g:5 }, med:{ kind:"pair", c:"jump", A:587, B:591 }, spicy:{ kind:"chain", c:"laps", n:2, d:3, m:12, dp:1 } };
  let lastC = "";
  function mk1(l){
    if(l === "sweet") return pick([() => mkUse(pick(["crowd", "drive", "form"])), () => mkOne(pick(["beds", "roll", "house"])), () => mkWay(pick(["cars", "boats", "boxes", "teams"]), false)])();
    if(l === "mild") return pick([() => mkUse(pick(["shelf", "cake", "pool"])), () => mkOne("change"), () => mkWay(pick(["cars", "boats", "tables"]), true), () => mkWay(pick(["boxes", "teams", "tickets"]), true)])();
    if(l === "med") return pick([() => mkPair(pick(["jump", "race", "truck", "votes"])), () => mkPair(pick(["jump", "race", "truck", "votes"])), () => mkUse("petrol"), () => mkWay(pick(["walk", "share"])), () => mkWay(pick(["ribbon", "paint"]), true), () => mkChain(1, [[1, 3], [2, 3]])])();
    return pick([() => mkChain(1, [[1, 3], [2, 3], [1, 6], [5, 6], [4, 9], [5, 9], [2, 9]]), () => mkChain(2, [[1, 3], [2, 3], [1, 6], [5, 6], [4, 9], [7, 9], [3, 7], [5, 7]]), () => mkPair("race3"), () => mkWay(pick(["ribbon", "paint"]), true)])();
  }
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; return Object.assign({ tab:3, l }, i === 0 ? JSON.parse(JSON.stringify(FIRST[l])) : mk1(l)); }
  let lastL = "";
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 9; i++){ q = atLev(3, l); if(q.kind + q.c !== lastC) break; } lastC = q.kind + q.c; return q; }
  const DEFQ = { 3:() => atLev(3, S.set.lev === "mix" ? "sweet" : S.set.lev, 0) };
  const qSig = q => q.kind + JSON.stringify([q.c, q.N, q.A, q.B, q.T, q.g, q.n, q.d, q.m, q.dp, q.s, q.p, q.w]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "use" || K === "one"){ const C = K === "use" ? J_[q.c] : X_[q.c]; Object.assign(R, { C, s:C.s, p:C.p, w:P10(C.p - C.s) }); R.W = K === "use" ? R.w * 10 : R.w; R.L = Math.floor(q.N / R.W) * R.W; R.r = rnd2(q.N, C.s, C.p); R.d = Math.abs(R.r - q.N); R.rc = rnd2(q.N, C.s, C.p + 1); R.dc = Math.abs(R.rc - q.N); }
    else if(K === "pair"){ const C = q.own ? { s:q.s, p:q.p, u:"", n:["First", "Second"], big:1, tell:"which is bigger", look:"They look the same", same:"Nothing changes: you can still see which is bigger", swap:"The other one looks bigger", t:"Two numbers", q:(a, b) => `Two numbers: ${a} and ${b}. Which is bigger?` } : D_[q.c]; Object.assign(R, { C, s:C.s, p:C.p, w:P10(C.p - C.s) }); R.m = rnd2(q.A, C.s, C.p); R.P = [C.p - 2 < C.s ? C.p + 1 : C.p - 2, C.p - 1, C.p].sort((a, b) => a - b); R.best = Math.max(...R.P.filter(p => rnd2(q.A, C.s, p) !== rnd2(q.B, C.s, p))); R.win = (q.A > q.B) === !!C.big ? 0 : 1; R.D = Math.abs(q.A - q.B); }
    else if(K === "way"){ const C = q.own ? G_[q.w === "up" ? "cars" : "boxes"] : G_[q.c]; Object.assign(R, { C, k:C.dec ? 10 : 1 }, waySt(q.T, q.g)); R.ans = C.w === "up" ? (R.rem ? R.n + 1 : R.n) : C.w === "dn" ? R.n : R.nr; }
    else { const C = C_[q.c]; R.C = C; Object.assign(R, chSt(q.n, q.d, q.m, q.dp)); }
    return R;
  }
  /* T shared into groups of g */
  function waySt(T, g){ const n = Math.floor(T / g), rem = T - n * g, Q = rat(T, g); return { n, rem, Q, nr:Math.round(T / g), f:rat(rem, g) }; }
  function chSt(n, d, m, dp){ const F = rat(n, d), p = P10(dp), rr = rat(Math.round(n * p / d), p), g1 = rat(rr.n * d - n * rr.d, rr.d * d); return { F, rr, g1, tot:rat(n * m, d), tr:rat(rr.n * m, rr.d), gap:rat(g1.n * m, g1.d), m, dp }; }
  /* a value as a decimal: exact when it stops within 4 places, else about */
  const exD = r => { const D = decOf(r); return !D.rep && D.s.length <= 4; }, dT = (r, dp) => exD(r) ? vs(r.v, 4) : vs(r.v, dp || 2), eqD = r => (exD(r) ? "= " : "≈ ") + dT(r), absQ = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const small = r => { const a = absQ(r); if(exD(a)) return vs(a.v, 4); const k = Math.max(2, 1 - Math.floor(Math.log10(a.v))); return `about ${vs(a.v, k)}`; };

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["close", "sign", "bad", "way", "gap"];
  function stepsFor(add0, q, R, set){ ({ use:stUse, one:stOne, pair:stPair, way:stWay, chain:stChain })[q.kind](mixAdd(add0, q), q, R, set); }
  const nwj = (...a) => W1(a.join(" ")), live = (add, tip) => add("live", "Explore", tip, liveD());
  /* the same number, another job */
  function stOther(add, O_, set){ if(!set.what || !O_) return; const [q1, ex, right, why] = O_; add("why", "The same number, another job", "Does the job need the same thing?", { ask:askD(q1, [[right, Yes(why)], [ex ? "About, the same as before" : "Exact, the same as before", "The number is the same, but the job has changed."], ["It depends on how big the number is", "It is the same number. What changed is the job."]]) }); }

  function stUse(add, q, R, set){
    const C = R.C, X = NN(C, q.N), r = NN(C, R.r, C.p), rc = NN(C, R.rc, C.p + 1), money4 = C.u === "$", out = (d, p) => W1(TT(C, d));
    add("need", "What does the job need?", "Think about who uses the number, and what for.", { ask:askD("What does this job need?", [[C.need[0], Yes(`${C.say}.`)], [C.need[1], C.bad[0]], [C.need[2], C.bad[1]]]), w:[SENT(C.far)] });
    if(set.tem) add("tem", "A tempting mistake", "Round it as much as you can. Short numbers are easy to say.", { say:`${rc}? That is out by ${out(R.dc)}. ${C.far}` });
    const F_ = C.P[0], rf = rnd2(q.N, C.s, F_);
    add("close", "How close is close enough?", "The shaded part shows what is close enough.", { ask:askD("What is the most you can round it, and still do the job?", [[cap(place(C, C.p)), Yes(`that is ${r}, out by ${out(R.d)}.`)], [cap(place(C, C.p + 1)), `That is ${rc}, out by ${out(R.dc)}. ${C.far}`], [F_ === C.s ? "Don’t round it" : cap(place(C, F_)), `That is close enough, but you can round it more.`]], { ms:1500 }), w:[LINE(`${X} ≈ ${r}`, { gate:"close" })] });
    const z = C.p > 0 ? R.r / P10(C.p - C.s) : null, w3 = z != null ? [nwj(X, "≈", W1(un(C, vs(z)))), `The zeros hold the digits in their places. ${W1(un(C, vs(z)))} is much too small.`] : [nwj(X, "≈", W1(un(C, fx(R.r / P10(Math.max(0, C.p - C.s)), 0) + (C.p === 0 ? "0" : "")))), `That is ${C.p === 0 ? 10 : P10(-C.p)} times as much. Keep the decimal point in its place.`];
    add("sign", "How do you write it?", "One of these signs says “about”.", { ask:askD("Which one is true?", [[nwj(X, "≈", r), Yes("≈ says “is about equal to”.")], [nwj(X, "=", r), `They aren’t equal. They are ${out(R.d)} apart.`], w3]), w:[SENT("≈ means “is approximately equal to”.")] });
    stOther(add, C.other, set); live(add, "Drag the number, and choose how much to round it.");
  }

  function stOne(add, q, R, set){
    const C = R.C, X = NN(C, q.N), Xs = X, r = NN(C, R.r, C.p), down = R.r < q.N, D = C.u === "$" ? R.d : R.d;
    add("need", "What does the job need?", "Think about who uses the number, and what for.", { ask:askD("What does this job need?", [[C.need[0], Yes(`${C.say}.`)], [C.need[1], C.bad[0]], [C.need[2], C.bad[1]]]) });
    const good = cap(down ? C.dn(D) : C.up(D)), dir = `${Xs} rounds ${down ? "down" : "up"} to ${r}.`;
    const L = C.alt ? C.alt.map(z => [z[0], `${dir} ${z[1]}`]) : [[cap(down ? C.up(D) : C.dn(D)), dir + (C.u === "$" ? ` ${down ? "You get less than you should." : "You get more than you should."}` : ` That is ${D} too ${down ? "few" : "many"}.`)], ["Nothing: it is close enough", `${dir} That is out by ${C.u === "$" ? `${D} cents` : D}, and this job needs the exact number.`]];
    add("bad", "Try rounding it", `Round it to ${place(C, C.p)}.`, { ask:askD(`Round ${Xs} to ${place(C, C.p)}. What goes wrong?`, [[good, Yes(dir.replace(/\.$/, "") + ".")]].concat(L), { ms:1600 }), w:[LINE(`${Xs} ≈ ${r}`, { gate:"bad" })] });
    add("res", "Exact", C.u === "" ? "This number is a name, not an amount." : "Close isn’t enough here.", { say:C.u === "" ? `Number ${Xs} is one house. No other number will do.` : `Out by ${C.u === "$" ? `${D} cents` : D} is too far, so keep <b>${X}</b>.`, w:[SENT(C.u === "" ? "Some numbers are names. You can’t round a name." : "Things you count, and money that is owed, can be exact.")] });
    stOther(add, C.other, set); live(add, "Drag the number. When does rounding do no harm?");
  }

  function stPair(add, q, R, set){
    const C = R.C, A = NN(C, q.A), B = NN(C, q.B), m = NN(C, R.m, C.p), D = NN(C, R.D), [n0, n1] = C.n, pl = place(C, C.p), pB = p => p <= C.s ? "Don’t round them" : cap(place(C, p)), two = p => `${NN(C, rnd2(q.A, C.s, p), p)} and ${NN(C, rnd2(q.B, C.s, p), p)}`;
    const T3 = q.c === "truck" ? ["Yes, it fits", "No, it is too high"] : C.n.map((x, i) => q.own ? `The ${x.toLowerCase()}` : x), wi = q.c === "truck" ? (q.A < q.B ? 0 : 1) : R.win, hi = q.A > q.B ? [A, B] : [B, A];
    const rs = `${hi[0]} is ${D} more than ${hi[1]}`;
    add("see", "What do the numbers say?", "Look at the numbers as they are.", { ask:askD(q.c === "truck" ? "Does the truck fit?" : q.c === "votes" ? "Who wins?" : q.c === "jump" ? "Who jumped further?" : q.own ? "Which is bigger?" : "Who was faster?", [[T3[wi], Yes(`${rs}${C.big ? "" : ", and less time is faster"}.`)], [T3[1 - wi], cap(rs) + (C.big ? "." : ". Less time is faster.")], ["You can’t tell", `You can: ${rs}.`]]), w:[LINE(q.A > q.B ? `${A} &gt; ${B}` : `${A} &lt; ${B}`)] });
    add("bad", "Round them both", `Both to ${pl}.`, { ask:askD(`Round both to ${pl}. What happens?`, [[C.look, Yes(`both are ${m}.`)], [C.same, `Round them: ${two(C.p)}.`], [C.swap, `Neither is more than the other now: ${two(C.p)}.`]], { ms:1600 }), w:[LINE(`${A} ≈ ${m}`, { gate:"bad" }), LINE(`${B} ≈ ${m}`, { gate:"bad" })] });
    if(set.tem) add("tem", "A tempting mistake", "Both round to the same number, so call them equal.", { say:`Both are about ${m}, but they aren’t equal. ${cap(rs)}.` });
    const L = R.P.filter(p => p !== R.best).map(p => p < R.best ? [pB(p), `That works, but you can round them more: ${two(R.best)} are still different.`] : [pB(p), `That gives ${two(p)}, so you can’t tell.`]);
    add("close", "How much can you round?", `You still have to be able to tell ${C.tell}.`, { ask:askD(`What is the most you can round them, and still tell ${C.tell}?`, [[pB(R.best), Yes(R.best <= C.s ? "every digit is needed here." : `that is ${two(R.best)}, and they are different.`)]].concat(L), { ms:1500 }), w:[SENT(`The closer two numbers are, the less you can round them.`)] });
    if(C.other) stOther(add, C.other, set); else if(set.what && !q.own) add("why", "Can it be exact?", "How do you find out the number?", { ask:askD("Which of these can be exact?", [["The number of people watching", Yes("you can count people, and get a whole number.")], [q.c === "truck" ? "The height of the bridge" : q.c === "jump" ? "The length of a jump" : "The time for a race", `You measure it, and a measurement is always to the nearest something: here, ${place(C, C.s)}.`], ["The mass of a bag", "A scale always rounds: to the nearest gram, or to the nearest 0.1 kg."]]) });
    live(add, "Drag the two numbers. When do they look the same?");
  }

  const SG = { people:"person", students:"student", guests:"guest", muffins:"muffin", players:"player" }, cntT = (C, z) => `${z} ${z === 1 ? SG[C.T] : C.T}`;
  function stWay(add, q, R, set){
    const C = R.C, k = R.k, V = N => vs(N / k), u = C.u, Tm = t => u === "$" ? "$" + t : u ? t + "\u00a0" + u : t, Q = dT(R.Q, 3), sQ = eqD(R.Q), n = R.n, a = R.ans, f = dT(R.f, 3), X = nwj(V(q.T), "÷", V(q.g)), o = C.b || C.o, ob = z => z === 1 ? C.o : C.os, left = C.r ? C.T ? C.r(cntT(C, R.rem), R.rem === 1) : C.r(V(R.rem)) : "", near = R.nr;
    const sgl = SG, cnt = z => C.T ? cntT(C, z) : Tm(V(z)), XQ = W1(`${V(q.T)} ÷ ${V(q.g)} ${sQ}`);
    if(C.w !== "nr"){
      const dg = String(f).replace("0.", ""), alt = C.T ? cnt(+dg) : Tm(vs(+dg)), w1 = +dg !== R.rem / (C.T ? 1 : k) && dg.length === 1 ? [alt, `0.${dg} of a ${o} isn’t ${alt}. A whole ${o} is ${cnt(q.g)}.`] : [cnt(q.g - R.rem), `That is what is missing. Look at what is left over.`];
      const L = [[C.T ? `${cnt(R.rem)}: ${f} of a ${o}` : `${cnt(R.rem)}: ${f} of a ${o}`, Yes(`${W1(`${f} × ${V(q.g)} = ${V(R.rem)}`)}.`)], w1, C.T ? [`${f} of a ${sgl[C.T]}`, `You can’t have part of a ${sgl[C.T]}. ${X} counts ${C.b ? o + (/x$/.test(o) ? "es" : "s") : C.os}.`] : [`${f}${u === "$" ? " of a dollar" : "\u00a0" + u}`, `${X} counts ${C.b ? C.os : C.os}, so it is ${f} of a ${o}.`]];
      add("mean", "What is left over?", `The calculator says ${Q}.`, { ask:askD(`${XQ}. What does the ${f} mean?`, L), w:[LINE(`${X} ${sQ}`)] });
    } else add("mean", "Which is closer?", "Halfway is marked.", { ask:askD(`${XQ}. Which whole number is closer?`, [[String(near), Yes(`${Q} is ${near > R.Q.v ? "more" : "less"} than halfway from ${n} to ${n + 1}.`)], [String(near === n ? n + 1 : n), `Halfway is ${vs(n + .5)}, and ${Q} is ${near > R.Q.v ? "more" : "less"} than that.`], ["They are the same distance away", `Only ${vs(n + .5)} is halfway.`]]), w:[LINE(`${X} ${sQ}`)] });
    if(set.tem && C.w !== "nr" && near !== a) add("tem", "A tempting mistake", "Round to the nearest whole number, as always.", { say:`${Q} is closer to ${near}. But ${C.w === "up" ? `with ${near} ${ob(near)}, ${left}` : `that would take ${cnt(near * q.g)}, and there ${C.T ? "are" : "is"} only ${cnt(q.T)}`}.` });
    const ask1 = C.w === "nr" ? (u === "$" ? "What will you write, to the nearest dollar?" : "What will you write, to the nearest km?") : C.ask || `How many ${C.os} are needed?`;
    const other = C.w === "up" ? n : n + 1, wO = C.w === "up" ? [`${n}`, `${n} ${ob(n)} ${C.v[n === 1 ? 0 : 1]} ${cnt(n * q.g)}, and ${left}.`] : C.w === "dn" ? [`${n + 1}`, `${n + 1} would need ${cnt((n + 1) * q.g)}. There ${C.T ? "are" : "is"} only ${cnt(q.T)}.`] : [String(near === n ? n + 1 : n), `${Q} is closer to ${near}.`];
    const NRW = z => u === "$" ? "$" + z : `${z}\u00a0km`;
    add("way", C.w === "nr" ? "Write it" : "Up, or down?", C.w === "nr" ? "Say that it is about." : "The story decides, not the decimal.", { ask:C.w === "nr" ? askD(ask1, [[`About ${NRW(near)}`, Yes(`${Q} ≈ ${near}.`)], [`About ${NRW(near === n ? n + 1 : n)}`, `${Q} is closer to ${near}.`], [`Exactly ${NRW(near)}`, `Then the total would be ${cnt(near * q.g)}, not ${cnt(q.T)}.`]], { ms:1300 }) : askD(ask1, [[String(a), Yes(C.w === "up" ? `with ${n} ${ob(n)}, ${left}.` : `${left}.`)], wO, [Q, `You can’t have part of a ${C.w === "up" ? C.o : o} here. It has to be a whole number.`]], { ms:1300 }), w:[LINE(C.w === "nr" ? `${X} ≈ ${NRW(near)}` : `${C.w === "up" ? "Needed" : C.T ? "Full" : cap(C.os)}: ${a}`, { gate:"way", ans:true })] });
    if(set.what) add("why", "The same numbers, another story", "Will the answer be the same?", { ask:stSwap(q, R) });
    live(add, "Change the numbers, and watch the three answers.");
  }
  function stSwap(q, R){
    const C = R.C, T = vs(q.T / R.k), g = vs(q.g / R.k), Q = dT(R.Q, 3), n = R.n, up = C.w !== "up";
    const h = up ? (C.dec ? `A wall is ${T}\u00a0m². A small tin of paint covers ${g}\u00a0m². How many tins are needed?` : `${T} people are going by car, ${g} in each car. How many cars are needed?`) : (C.dec ? `A ribbon is ${T}\u00a0m long. Each bow takes ${g}\u00a0m. How many bows can you make?` : `${T} muffins go into boxes of ${g}. How many boxes are full?`), a = up ? n + 1 : n;
    return askD(h, [[String(a), Yes(up ? `${n} ${n === 1 ? "isn’t" : "aren’t"} enough, so one more is needed.` : C.dec ? "what is left isn’t enough for another bow." : "the ones left over don’t fill a box.")], [String(up ? n : n + 1), up ? `Then ${C.dec ? "some of the wall has no paint" : "some people have no seat"}.` : `There aren’t enough for ${n + 1}.`], [Q, "Here it has to be a whole number."]]);
  }

  function stChain(add, q, R, set){
    const C = R.C, u = C.u, Fh = FR(q.n, q.d), r = fx(Math.round(q.n * P10(q.dp) / q.d), -q.dp), r2 = fx(Math.round(q.n * P10(q.dp + 1) / q.d), -q.dp - 1), U = t => W1(`${t}\u00a0${u}`), tot = vs(R.tot.v, 4), tr = vs(R.tr.v, 4), g = vs(Math.abs(R.gap.v), 4), g1 = small(R.g1), more = R.gap.v > 0, D = W1(dotH(decT(R.F))), rep = decOf(R.F).rep;
    const chk = (t, dp) => `${nwj(q.d, "×", t)} = ${vs(q.d * +t, 4)}, not ${q.n}.`;
    add("ex", "Which one is exact?", `One of these is ${Fh}. The others are close to it.`, { ask:askD(`Which of these is <b>exactly</b> ${Fh}?`, [[D, Yes(rep.length > 1 ? "the dots say that those digits go on for ever." : `the dot says that the ${rep} goes on for ever.`)], [W1(r), chk(r)], [W1(r2), chk(r2)]]), w:[LINE(`${Fh} = ${D}`), LINE(`${Fh} ≈ ${r}`)] });
    if(set.tem) add("tem", "A tempting mistake", "Round first, so the numbers are easy.", { say:`${r} is out by only ${g1} ${u}. But it is used ${q.m} times.` });
    add("gap", `${q.m} ${C.all}`, `One is out by ${g1}\u00a0${u}.`, { ask:askD(`With ${r}, how far out is the total for ${q.m} ${C.all}?`, [[U(g), Yes(`every one adds to the gap, so it is ${q.m} times as big.`)], [cap(`${g1}\u00a0${u}`), `That is for one. Here there are ${q.m}.`], ["Nothing: it is close enough", `${nwj(r, "×", q.m)} = ${tr}, and ${nwj(Fh, "×", q.m)} = ${tot}.`]], { ms:1700 }), w:[LINE(`${Fh} × ${q.m} = ${tot}`, { gate:"gap", ans:true }), LINE(`${r} × ${q.m} = ${tr}`, { gate:"gap" })] });
    add("when", "When do you round?", "Think about what makes the gap grow.", { ask:askD("When is the best time to round?", [["At the end, if the job needs it", Yes("then there is only one small gap.")], ["At the start, so the numbers are easy", `Then the gap grows ${q.m} times.`], ["After every step", "Then every step adds a new gap."]]), w:[SENT("Keep the exact number while you work. Round the answer.")] });
    live(add, "Change how much you round, and how many times it is used.");
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); G.ends = []; ({ use:pUse, one:pOne, pair:pPair, way:pWay, chain:pChain })[S.q.kind](sp, k, b, L); return sp; }
  const BLU = COL.start, UPc = COL.ans, BAD = COL.red;
  const lineAt = (b, f, a, z) => { const m = G.u * (G.card ? 2.4 : 2.6); return nlF(b.x + m, b.x + b.w - m, b.y + b.h * f, a, z); };
  const keepX = (b, x, t, fs) => { const w = txW(noDot(t), fs, "ui") / 2 + 3; return clamp(x, b.x + w, b.x + b.w - w); };
  function endD(sp, key, x, y, c){ sp.push(hdlS(key, [x, y], c, G.u * .5)); G.ends.push({ k:key, p:[x, y] }); }
  /* an arrow along the line's level, from one number to another */
  function goS(sp, key, xa, xb, y, c, t){ if(t <= .02 || Math.abs(xb - xa) < G.u * .45) return; const u = G.u, x = lerp(xa, xb, t), d = Math.sign(xb - xa) || 1, a = Math.min(u * .5, Math.abs(xb - xa) * .5); sp.push(rawS(key, `<path d="M${f1(xa)} ${f1(y - u * .4)}V${f1(y + u * .4)}M${f1(xa)} ${f1(y)}H${f1(x - d * a * .6)}" stroke="${c}" stroke-width="2.6" fill="none"/>${t > .3 ? `<path d="M${f1(x)} ${f1(y)}L${f1(x - d * a)} ${f1(y - a * .62)}V${f1(y + a * .62)}Z" fill="${c}"/>` : ""}`, { z:2 })); }
  /* the number itself, over its place on the line */
  function numS(sp, key, b, F, v, y, t, c, o){ o = o || {}; const u = G.u, fs = u * (o.fs || 1.3), x = F.X(v), up = o.up || 2.5; sp.push(lnS(key + "l", [x, y], [x, y - u * (up - .9)], c, { sw:2, z:1, o:o.o }), dotS(key, [x, y], c, u * .42, { o:o.o })); const tx = keepX(b, x, t, fs); sp.push(txS(key + "t", tx, y - u * up + u * .3, t, { fs, c, fix:true, own:true, o:o.o })); if(o.nm) capS(sp, key + "n", keepX(b, x, o.nm, u * .95), y - u * (up + 1.15), o.nm, { c, fs:u * .95, o:o.o }); }
  const eqS = (sp, x, y, L, fs, t) => { fs = Math.min(fs, fs * G.rc && fs); sumS(sp, "sm", x, y, L, fs, t); };

  /* ---------------- how close is close enough? ---------------- */
  function pUse(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, N = L ? L.N : q.N, p = L ? L.p : R.p, r = rnd2(N, R.s, p), F = lineAt(b, G.card ? .56 : .46, R.L, R.L + R.W), y = F.y, tc = L ? 1 : G.card ? 0 : rv(k, "close"), ok = Math.abs(r - N) <= C.tol, tem = isS(k, "tem"), wy = isS(k, "why");
    nlS(sp, "ln", F, { big:[R.L, R.L + R.W], small:R.w, lab:v => TT(C, v, Math.min(0, C.p)) });
    if(!wy){ const xa = Math.max(F.x0 - u * .4, F.X(N - C.tol)), xb = Math.min(F.x1 + u * .4, F.X(N + C.tol)); sp.push(rawS("bd", `<rect x="${f1(xa)}" y="${f1(y - u * .85)}" width="${f1(xb - xa)}" height="${f1(u * 1.7)}" rx="5" fill="#bbf7d0" opacity=".75"/>`, { z:0 })); if(!G.card) capS(sp, "bdt", keepX(b, (xa + xb) / 2, "close enough", u * .9), y + u * 3.35, "close enough", { c:COL.ans, fs:u * .9 }); }
    numS(sp, "n", b, F, N, y, TT(C, N), BLU); if(G.card) return;
    if(tc > 0 && !wy){
      const x = F.X(r), end = r === R.L || r === R.L + R.W, t = TT(C, r, Math.min(p, 0)), c = ok ? COL.ans : BAD; if(r !== N) sp.push(dotS("r", [x, y], c, u * .42, { o:tc }));
      const wm = (txW(t, u * 1.05) + txW(TT(C, R.L + R.W, Math.min(0, C.p)), u * .92)) / 2 + u * .35; if(!end) sp.push(txS("rt", clamp(x, F.x0 + wm, F.x1 - wm), y + u * 1.75, t, { fs:u * 1.05, c, fix:true, own:true, o:tc }));
      if(L){ if(r !== N){ goS(sp, "g", F.X(N), x, y + u * 5, c, 1); const t2 = `out by ${TT(C, Math.abs(r - N))}`; capS(sp, "gt", keepX(b, (F.X(N) + x) / 2, t2, u * .95), y + u * 6.6, t2, { c, fs:u * .95 }); } }
      else { goS(sp, "g2", F.X(N), F.X(R.rc), y + u * 5, BAD, tc); const t2 = `too far: out by ${TT(C, R.dc)}`; capS(sp, "g2t", keepX(b, (F.X(N) + F.X(R.rc)) / 2, t2, u * .95), y + u * 6.6, t2, { c:BAD, fs:u * .95, o:tc }); }
    }
    if(tem){ goS(sp, "g2", F.X(N), F.X(R.rc), y + u * 5, BAD, pg(k, "tem", .1, .9)); const t2 = `out by ${TT(C, R.dc)}`; capS(sp, "g2t", keepX(b, (F.X(N) + F.X(R.rc)) / 2, t2, u * .95), y + u * 6.6, t2, { c:BAD, fs:u * .95, o:pg(k, "tem", .6, 1) }); }
    const ts = L ? 0 : IDX.sign == null ? 0 : k > IDX.sign ? 1 : rv(k, "sign"); if(L || ts > 0 && !wy){ const a = TT(C, N), z = TT(C, r, Math.min(p, 0)), fs = Math.min(u * 1.5, (b.w - u) / (txW(a + z + " ≈ ", 10) / 10) * .92); sumS(sp, "sm", b.x + b.w / 2, b.y + Math.max(u * 1.6, (y - u * 4.4 - b.y) * .45), [["t", a, BLU], ["t", r === N ? "=" : "≈", COL.muted], ["t", z, L && !ok ? BAD : COL.ans]], fs, 9); }
    if(L){ G.kF = F; endD(sp, "N", F.X(N), y, BLU); }
  }

  /* ---------------- one number that has to be exact ---------------- */
  function pOne(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, N = L ? L.N : q.N, r = rnd2(N, R.s, R.p), tb = L ? 1 : G.card || isS(k, "why") ? 0 : rv(k, "bad"), dn = r < N, d = Math.abs(r - N), P = C.look === "people", St = C.look === "street", F = lineAt(b, G.card ? P ? .8 : .62 : P ? .68 : .56, R.L, R.L + R.W), y = F.y, un_ = u;
    if(St){
      const sc = (F.x1 - F.x0) / 10, w = Math.min(sc * .8, u * 3), h = w * 1.05; let s = `<line x1="${f1(F.x0 - sc * .5)}" y1="${f1(y)}" x2="${f1(F.x1 + sc * .5)}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="3"/>`; const house = (i, f, c, sw) => { const x = F.x0 + i * sc; return `<path d="M${f1(x - w * .42)} ${f1(y)}V${f1(y - h * .62)}L${f1(x)} ${f1(y - h)}L${f1(x + w * .42)} ${f1(y - h * .62)}V${f1(y)}Z" fill="${f}" stroke="${c}" stroke-width="${sw}"/><rect x="${f1(x - w * .1)}" y="${f1(y - h * .36)}" width="${f1(w * .2)}" height="${f1(h * .36)}" fill="${c}" opacity=".55"/>`; };
      for(let i = 0; i <= 10; i++) s += house(i, "#f1f5f9", COL.soft, 1.5); sp.push(rawS("st", s, { z:0 })); sp.push(rawS("hn", house(N - R.L, "#bbf7d0", COL.ans, 2.6), { z:1 })); if(tb > 0 && d) sp.push(rawS("hr", house(r - R.L, "#fecaca", BAD, 2.6), { z:1, o:tb }));
      const fs = Math.min(u * .92, sc / (txW("888", 10) / 10) * .84); for(let i = 0; i <= 10; i++){ const v = R.L + i, me = v === N; sp.push(txS("h" + i, F.x0 + i * sc, y + u * 1.5, String(v), { fs, c:me ? COL.ans : v === r && tb > .5 ? BAD : COL.muted, fix:true, own:true })); }
      if(G.card) return; const x = F.X(N), yt = y - h - u * 1.4; capS(sp, "pc", keepX(b, x, "the parcel", u), yt, "the parcel", { c:COL.ans, fs:u }); if(tb > 0 && d){ goS(sp, "g", x, F.X(r), y + u * 3.2, BAD, tb); const t = `rounded: number ${r}`; capS(sp, "gt", keepX(b, (x + F.X(r)) / 2, t, u * .95), y + u * 4.8, t, { c:BAD, o:tb, fs:u * .95 }); }
      if(L){ G.kF = F; endD(sp, "N", x, y, COL.ans); } return;
    }
    nlS(sp, "ln", F, { big:[R.L, R.L + R.W], small:R.w / 10, lab:v => C.u === "$" ? TT(C, v, 0) : fx(v, R.s, 0) }); const t0 = C.u === "$" ? TT(C, N) : fx(N, R.s); numS(sp, "n", b, F, N, y, t0, BLU, { up:P && !G.card ? 2.2 : 2.5 });
    if(tb > 0 && d){ goS(sp, "g", F.X(N), F.X(r), y + u * 3.1, BAD, tb); const t = C.u === "$" ? `out by ${d} cents` : `out by ${d}`; capS(sp, "gt", keepX(b, (F.X(N) + F.X(r)) / 2, t, u * .95), y + u * 4.7, t, { c:BAD, o:tb, fs:u * .95 }); }
    if(P){
      const y1 = y - u * (G.card ? 3.4 : 3.9), H = y1 - b.y, tot = Math.max(N, r, L ? R.L + R.W : 0), per = b.w > u * 26 ? 20 : 10, rows = Math.ceil(tot / per), s = Math.min((b.w - u * 2) / (per + (per === 20 ? 1 : 0)), H / rows, u * 2.3), x0 = b.x + (b.w - s * (per + (per === 20 ? .8 : 0))) / 2, yT = b.y + (H - s * rows) / 2; let a = "", z = ""; const pt = i => [x0 + (i % per) * s + (i % per >= 10 ? s * .8 : 0) + s / 2, yT + Math.floor(i / per) * s + s / 2], fig = (i, f, c, dsh) => { const [x, yy] = pt(i); return `<circle cx="${f1(x)}" cy="${f1(yy - s * .2)}" r="${f1(s * .17)}" fill="${f}" stroke="${c}" stroke-width="1.6"${dsh}/><path d="M${f1(x - s * .3)} ${f1(yy + s * .38)}a${f1(s * .3)} ${f1(s * .34)} 0 0 1 ${f1(s * .6)} 0Z" fill="${f}" stroke="${c}" stroke-width="1.6"${dsh}/>`; };
      for(let i = 0; i < N; i++) a += fig(i, dn && tb > .5 && i >= r ? "#fecaca" : "#bfdbfe", dn && tb > .5 && i >= r ? BAD : BLU, ""); if(!dn && tb > 0) for(let i = N; i < r; i++) z += fig(i, "#fff", BAD, ` stroke-dasharray="3 3"`); sp.push(rawS("pp", a, { z:1 })); if(z) sp.push(rawS("pg", z, { z:1, o:tb }));
    } else if(tb > 0 && !G.card){ const c = COL.ans, a = TT(C, N), z = TT(C, r, 0), fs = u * 1.5; sumS(sp, "sm", b.x + b.w / 2, b.y + Math.max(u * 1.8, (y - u * 4.4 - b.y) * .5), [["t", a, BLU], ["t", d ? "≈" : "=", COL.muted], ["t", z, d ? BAD : c]], fs, 9); }
    if(L){ G.kF = F; endD(sp, "N", F.X(N), y, BLU); }
  }

  /* ---------------- two numbers that are close ---------------- */
  function pPair(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, A = L ? L.A : q.A, B = L ? L.B : q.B, w = R.w, F = lineAt(b, G.card ? .66 : .5, R.m - w, R.m + w), y = F.y, bad = L ? 0 : G.card ? 0 : k === IDX.bad ? rv(k, "bad") : isS(k, "tem") ? 1 : isS(k, "close") ? 1 - rv(k, "close") : 0, cl = L ? 1 : G.card || IDX.close == null || k < IDX.close ? 0 : k > IDX.close ? 1 : rv(k, "close"), p = L ? L.p : cl > 0 ? R.best : R.p;
    nlS(sp, "ln", F, { big:[R.m - w, R.m, R.m + w], small:w / 10, lab:v => fx(v, R.s, R.p) }); const cA = COL.times, cB = COL.start, tA = fx(A, R.s), tB = fx(B, R.s), xa = F.X(A), xb = F.X(B), wd = Math.max(txW(tA, u * 1.3), txW(C.n[0], u * .95, "ui"), txW(C.n[1], u * .95, "ui")) + u * .6, near = Math.abs(xa - xb) < wd, hiA = near && xa < xb ? 0 : 1;
    numS(sp, "a", b, F, A, y, tA, cA, { nm:C.n[0], up:near && hiA ? 5.6 : 2.5 }); numS(sp, "b", b, F, B, y, tB, cB, { nm:C.n[1], up:near && !hiA ? 5.6 : 2.5 }); if(G.card) return; if(isS(k, "why")) return;
    const xm = F.X(R.m); if(bad > 0){ goS(sp, "ga", xa, xm, y + u * 3, cA, bad); goS(sp, "gb", xb, xm, y + u * 4.2, cB, bad); const t = `both ${TT(C, R.m, C.p)}`; capS(sp, "gt", keepX(b, xm, t, u * 1.15), y + u * 6.2, t, { c:BAD, fs:u * 1.15, o:seg(bad, .5, 1) }); }
    if(cl > 0){
      const ra = rnd2(A, R.s, p), rb = rnd2(B, R.s, p), eq = ra === rb, inF = v => v >= F.a - 1e-9 && v <= F.b + 1e-9, dr = (key, v, x, yy, c, t) => { const X = F.X(clamp(v, F.a, F.b)); if(v !== (key === "ga2" ? A : B)) goS(sp, key, x, X, yy, c, cl); };
      dr("ga2", ra, xa, y + u * 3, cA); dr("gb2", rb, xb, y + u * 4.2, cB); const ta = fx(ra, R.s, p), tb2 = fx(rb, R.s, p), ch = eq ? "=" : ra > rb ? ">" : "<", fs = u * 1.5; sumS(sp, "sm", b.x + b.w / 2, Math.min(y + u * 7.2, b.y + b.h - u * 1.6), [["t", ta, cA], ["t", ch, eq ? BAD : COL.ans], ["t", tb2, cB]], fs, 9); const t = eq ? "They look the same" : p <= R.s ? "Not rounded: they are different" : "Still different"; if(cl > .6) capS(sp, "smt", b.x + b.w / 2, Math.min(y + u * 9.3, b.y + b.h - u * .2), t, { c:eq ? BAD : COL.ans, o:seg(cl, .6, 1) });
    }
    if(L){ G.kF = F; endD(sp, "A", xa, y, cA); endD(sp, "B", xb, y, cB); }
  }

  /* ---------------- groups ---------------- */
  function dotBox(x, y, s, g, fill, c, on, gh){   // a box with room for g, on of them there
    const cols = g <= 4 ? Math.min(g, 2) : g <= 6 ? 3 : g <= 8 ? 4 : 5, rows = Math.ceil(g / cols), w = s * (cols + .5), h = s * (rows + .5); let t = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(s * .35)}" fill="${gh ? "#fff" : fill}" stroke="${c}" stroke-width="2.2"${gh ? ` stroke-dasharray="6 4"` : ""}/>`;
    for(let i = 0; i < g; i++){ const cx = x + s * (.75 + i % cols), cy = y + s * (.75 + Math.floor(i / cols)); t += i < on ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(s * .33)}" fill="${gh ? BAD : c}"/>` : `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(s * .3)}" fill="none" stroke="${COL.faint}" stroke-width="1.4"/>`; } return t;
  }
  const boxDim = g => { const cols = g <= 4 ? Math.min(g, 2) : g <= 6 ? 3 : g <= 8 ? 4 : 5; return [cols + .5, Math.ceil(g / cols) + .5]; };
  function pWay(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, T = L ? L.T : q.T, g = L ? L.g : q.g, Z = L ? waySt(T, g) : R, { n, rem, Q } = Z, tot = n + (rem ? 1 : 0), tw = L ? 1 : G.card || IDX.way == null || k < IDX.way ? 0 : k > IDX.way ? 1 : rv(k, "way"), tm = L ? 1 : G.card ? 0 : IDX.mean == null || k > IDX.mean ? 1 : rv(k, "mean"), wy = isS(k, "why"), cu = wy ? "" : C.u, ln = C.look === "line", top = ln ? b.h * .3 : b.h * (G.card ? .92 : .56), c1 = COL.tealD, f1_ = "#ccfbf1", K = "" + (L ? `L${T}/${g}` : "");
    if(C.look === "dot"){
      const [dw, dh] = boxDim(g), gp = .55; let best = null; for(let per = tot; per >= 1; per--){ const rows = Math.ceil(tot / per), s = Math.min((b.w - u) / (per * dw + (per - 1) * gp), (top - u * 1.2) / (rows * dh + (rows - 1) * gp), u * 1.75); if(!best || s > best.s + 1e-6) best = { s, per, rows }; } const { s, per, rows } = best, W = s * (per * dw + (per - 1) * gp), H = s * (rows * dh + (rows - 1) * gp), x0 = b.x + (b.w - W) / 2, y0 = b.y + (top - H) / 2 + u * .2, at = i => [x0 + (i % per) * s * (dw + gp), y0 + Math.floor(i / per) * s * (dh + gp)]; let a = "", z = "";
      for(let i = 0; i < n; i++) a += dotBox(...at(i), s, g, f1_, c1, g); if(rem) z = dotBox(...at(n), s, g, "#fff", BAD, rem, true); sp.push(rawS("bx", a, { z:1 })); if(z) sp.push(rawS("bz", z, { z:1 }));
    } else if(C.look === "rod"){
      const x0 = b.x + u * .8, W = b.w - u * 1.6, mx = Math.max(T, (n + 1) * g), sc = W / mx, h = Math.min(u * 3, top * .24), y1 = b.y + Math.max(u * 2.2, top * .16), y2 = y1 + h + u * 1.1, tl = cu === "$" ? "$" + vs(T / R.k) : `${vs(T / R.k)}${cu ? "\u00a0" + cu : ""}`; capS(sp, "tl", x0, y1 - u * .6, tl, { a:"start", c:BLU, fs:u * 1.1 }); sp.push(rawS("tb", rectH(x0, y1, T * sc, h, "#bfdbfe", BLU, 2.4), { z:1 })); let a = ""; for(let i = 0; i < n; i++) a += rectH(x0 + i * g * sc + 1, y2, g * sc - 2, h, f1_, c1, 2); sp.push(rawS("bx", a, { z:1 }));
      if(rem) sp.push(rawS("bz", rectH(x0 + n * g * sc + 1, y2, g * sc - 2, h, "#fff", BAD, 2, "6 4") + `<rect x="${f1(x0 + n * g * sc + 2)}" y="${f1(y2 + 1)}" width="${f1(Math.max(1, rem * sc - 3))}" height="${f1(h - 2)}" fill="#fecaca"/>`, { z:1 })); const gl = cu === "$" ? "$" + vs(g / R.k) : vs(g / R.k), fs = Math.min(u, g * sc / (txW(gl, 10, "ui") / 10) * .8); if(fs > 6.5) for(let i = 0; i < n; i++) capS(sp, "gl" + i, x0 + (i + .5) * g * sc, y2 + h / 2 + fs * .36, gl, { fs, c:"#115e59", halo:false }); if(G.card) return;
      if(rem){ const t = `left over: ${cu === "$" ? "$" + vs(rem / R.k) : `${vs(rem / R.k)}${cu ? "\u00a0" + cu : ""}`}`; capS(sp, "lf", keepX(b, x0 + (n * g + rem / 2) * sc, t, u * .92), y2 + h + u * 1.4, t, { c:BAD, o:tm }); }
    } else { const t = cu === "$" ? "$" + T : cu ? `${T}\u00a0${cu}` : String(T); sumS(sp, "sm", b.x + b.w / 2, b.y + b.h * (G.card ? .24 : .2), [["t", t, BLU], ["t", "÷", COL.muted], ["t", String(g), c1]].concat(G.card ? [] : [["t", exD(Q) ? "=" : "≈", COL.muted], ["t", dT(Q, 3), COL.ink]]), u * 1.7, 9); }
    if(G.card && !ln) return;
    /* the answer on the calculator, between two whole numbers */
    const F = lineAt(b, ln ? .56 : .76, n, n + 1), y = F.y; if(wy && !ln) return; nlS(sp, "ln", F, { big:[n, n + 1], small:.1 }); if(G.card) return; if(ln || L) { sp.push(lnS("hf", [F.X(n + .5), y - u * .8], [F.X(n + .5), y + u * .8], COL.times, { sw:2.2, dash:"4 4" })); capS(sp, "hft", F.X(n + .5), y + u * 1.75, "halfway", { c:COL.times, fs:u * .85 }); }
    if(rem) numS(sp, "q", b, F, Q.v, y, dT(Q, 3), COL.ink, { fs:1.25, up:2.4 }); else sp.push(dotS("q", [F.X(n), y], COL.ink, u * .42));
    if(tw > 0 && !L && rem && !wy){ const v = lerp(Q.v, R.ans, ease(tw)), up = R.ans > Q.v; goS(sp, "g", F.X(Q.v), F.X(R.ans), y + u * 3.2, COL.ans, tw); const t = C.w === "nr" ? `about ${R.ans}` : `${R.ans} ${R.ans === 1 ? C.o : C.os}`; capS(sp, "gt", keepX(b, (F.X(Q.v) + F.X(R.ans)) / 2, t, u * 1.1), y + u * 5, t, { c:COL.ans, fs:u * 1.1, o:tw }); sp.push(dotS("an", [F.X(R.ans), y], COL.ans, u * .45, { o:tw })); }
  }
  const rectH = (x, y, w, h, f, c, sw, dash) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(1, w))}" height="${f1(h)}" rx="${f1(Math.min(4, w * .2))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;

  /* ---------------- rounding too early ---------------- */
  function pChain(sp, k, b, L){
    const q = S.q, R = S.R, C = R.C, u = G.u, Z = L ? chSt(FR_[L.i][0], FR_[L.i][1], L.m, L.dp) : R, n = L ? FR_[L.i][0] : q.n, d = L ? FR_[L.i][1] : q.d, { F:Fq, rr, m, dp } = Z, rT = rr.v.toFixed(dp), more = Z.gap.v > 0, first = !L && !G.card && (k <= (IDX.tem == null ? IDX.ex : IDX.tem));
    const zoom = (F, y, a, bv, ta, tb, gt, key, o) => { const xa = F.X(a), xb = F.X(bv), l = Math.min(xa, xb), w = Math.abs(xb - xa); sp.push(rawS(key + "z", `<rect x="${f1(l)}" y="${f1(y - u * .8)}" width="${f1(Math.max(1, w))}" height="${f1(u * 1.6)}" fill="#fecaca" opacity=".8"/>`, { z:0, o })); };
    if(first){
      const p = P10(dp), lo = Math.floor(Fq.v * p) / p, F = lineAt(b, .5, lo, lo + 1 / p), y = F.y; nlS(sp, "ln", F, { big:[lo, lo + 1 / p], small:.1 / p, lab:v => v.toFixed(dp) }); const t = rv(k, "ex"); zoom(F, y, Fq.v, rr.v, "", "", "", "o", t); sp.push(lnS("fl", [F.X(Fq.v), y], [F.X(Fq.v), y - u * 1.6], BLU, { sw:2 }), dotS("f", [F.X(Fq.v), y], BLU, u * .42)); fracS(sp, "ft", F.X(Fq.v), y - u * 3.1, n, d, { fs:u * 1.35, c:BLU });
      if(t > 0){ sp.push(dotS("r", [F.X(rr.v), y], BAD, u * .42, { o:t })); const g = `out by ${small(Z.g1)} ${C.u}`; goS(sp, "g", F.X(Fq.v), F.X(rr.v), y + u * 3.2, BAD, t); capS(sp, "gt", keepX(b, (F.X(Fq.v) + F.X(rr.v)) / 2, g, u), y + u * 4.9, g, { c:BAD, fs:u, o:t }); capS(sp, "zt", b.x + b.w / 2, b.y + u * 1.4, `${C.one}, magnified`, { c:COL.muted }); } return;
    }
    const t = L ? 1 : G.card ? 0 : rv(k, "gap"), mx = Math.max(Z.tot.v, G.card || t > 0 ? Z.tr.v : 0, Z.tot.v), x0 = b.x + u * .8, W = b.w - u * 1.6, sc = W / Math.max(Z.tot.v, Z.tr.v), h = Math.min(u * 2.2, b.h * .12), y1 = b.y + Math.max(u * 2.4, b.h * (G.card ? .36 : .13)), y2 = y1 + h + u * 2.7, row = (key, yy, v, f, c, o) => { const w = v * sc; let s = ""; if(w >= 3.4) for(let i = 0; i < m; i++) s += rectH(x0 + i * w + .8, yy, w - 1.6, h, f, c, w < 8 ? 1 : 1.8); else s = rectH(x0, yy, m * w, h, f, c, 2); sp.push(rawS(key, s, { z:1, o })); };
    const tt = `${m} ${C.all} of`; capS(sp, "l1", x0, y1 - u * .95, tt, { a:"start", c:BLU, fs:u * .95 }); const x1 = x0 + txW(tt, u * .95, "ui") + u * .4; fracS(sp, "l1f", x1, y1 - u * 1.25, n, d, { fs:u * .9, c:BLU, a:"start" }); capS(sp, "l1u", x1 + fracW(n, d, u * .9) + u * .3, y1 - u * .95, C.u, { a:"start", c:BLU, fs:u * .95 }); row("r1", y1, Fq.v, "#bfdbfe", BLU); if(G.card) return;
    if(t > 0){ capS(sp, "l2", x0, y2 - u * .6, `${m} ${C.all} of ${rT}\u00a0${C.u}`, { a:"start", c:BAD, fs:u * .95, o:t }); row("r2", y2, rr.v, "#fee2e2", BAD, t); }
    if(t > 0){ const a = Z.tot.v, z = Z.tr.v, g = Math.abs(z - a), yz = Math.min(y2 + h + u * 6.6, b.y + b.h - u * 4.2), lo = Math.min(a, z) - g * .6, hi = Math.max(a, z) + g * .6, F = { x0:b.x + u * 2.6, x1:b.x + b.w - u * 2.6, y:yz }, X = v => F.x0 + (v - lo) / (hi - lo) * (F.x1 - F.x0), xa = X(a), xz = X(z), ea = x0 + a * sc, ez = x0 + z * sc, yb = y2 + h;
      sp.push(rawS("zm", `<path d="M${f1(Math.min(ea, ez))} ${f1(yb + 2)}L${f1(Math.min(xa, xz))} ${f1(yz - u * .9)}H${f1(Math.max(xa, xz))}L${f1(Math.max(ea, ez))} ${f1(yb + 2)}Z" fill="#fee2e2" opacity=".55"/><rect x="${f1(Math.min(xa, xz))}" y="${f1(yz - u * .8)}" width="${f1(Math.abs(xa - xz))}" height="${f1(u * 1.6)}" fill="#fecaca"/><line x1="${f1(F.x0)}" y1="${f1(yz)}" x2="${f1(F.x1)}" y2="${f1(yz)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`, { z:0, o:t }));
      const ex = r => exD(r) ? vs(r.v, 4) : `about ${vs(r.v, 2)}`, one = (key, xx, v, c) => { sp.push(dotS(key, [xx, yz], c, u * .42, { o:t })); sp.push(txS(key + "t", keepX(b, xx, v, u * 1.15), yz + u * 1.9, v, { fs:u * 1.15, c, fix:true, own:true, o:t })); }; one("ea", xa, ex(Z.tot), BLU); one("ez", xz, ex(Z.tr), BAD); const gt = `the gap: ${exD(Z.gap) ? vs(g, 4) : `about ${vs(g, Math.max(2, 1 - Math.floor(Math.log10(g || 1))))}`}\u00a0${C.u}`; capS(sp, "zg", (xa + xz) / 2, yz + u * 3.6, gt, { c:BAD, fs:u * 1.05, o:t }); }
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, C = R.C, K = q.kind, fig = cardFig(460, K === "way" && C.look === "dot" ? 160 : 140, 12), pr = h => `<div class="prb">${h}</div>`;
    if(K === "use") return { t:C.t, s:"How close is close enough?", slot:pr(C.q(UW(C, NN(C, q.N)))), fig, note:"Exact, or about? What does the job need?" };
    if(K === "one") return { t:C.t, s:"What does the job need?", slot:pr(C.q(UW(C, NN(C, q.N)), q.N)), fig, note:"Exact, or about? What does the job need?" };
    if(K === "pair") return { t:C.t, s:"Two numbers that are close", slot:pr(C.q(UW(C, NN(C, q.A)), UW(C, NN(C, q.B)))), fig, note:"What happens if you round them both?" };
    if(K === "way") return { t:C.t, s:C.w === "nr" ? "About how much?" : "Up, or down?", slot:pr(C.q(vs(q.T / R.k), vs(q.g / R.k))), fig, note:C.w === "nr" ? "It doesn’t come out to a whole number. What will you write?" : "It doesn’t come out to a whole number. Up, or down?" };
    return { t:C.t, s:"Rounding too early", slot:pr(C.q(FR(q.n, q.d), q.m)), fig, note:`Someone uses ${R.rr.v.toFixed(q.dp)} for the fraction. Does it matter?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const FR_ = [[1, 9], [1, 6], [2, 9], [1, 3], [3, 7], [4, 9], [5, 9], [2, 3], [5, 7], [7, 9], [5, 6], [8, 9]];
  const stN = () => { const R = S.R, K = S.q.kind; return K === "use" ? R.w / 10 >= 1 ? R.w / 10 : 1 : K === "one" ? S.q.c === "change" ? 5 : 1 : R.w >= 100 ? 5 : 1; };
  function needLive(){
    if(S.live && S.live.key === qKey) return S.live; const q = S.q, R = S.R, K = q.kind, L = { key:qKey, ch:null };
    if(K === "use"){ const st = stN(); Object.assign(L, { N:q.N, p:R.p }); } else if(K === "one") L.N = q.N; else if(K === "pair") Object.assign(L, { A:q.A, B:q.B, p:R.p }); else if(K === "way") Object.assign(L, { T:q.T, g:q.g }); else { const i = FR_.findIndex(z => z[0] === q.n && z[1] === q.d); if(i < 0) FR_.push([q.n, q.d]); Object.assign(L, { i:i < 0 ? FR_.length - 1 : i, m:q.m, dp:q.dp }); }
    S.live = L; return L;
  }
  const limW = L => { const k = S.R.k; return { gs:k === 1 ? [2, 3, 4, 5, 6, 8, 10] : [4, 5, 8, 10, 16, 20, 25], tm:g => g * 9 + g - 1 }; };
  const CH = {
    use:[() => ({ h:"Round it as much as you can, and still do the job.", chk:L => { const R = S.R, ok = p => Math.abs(rnd2(L.N, R.s, p) - L.N) <= R.C.tol; return L.p === R.p + 1 ? ok(L.p) : L.p === R.p && ok(R.p) && !ok(R.p + 1); }, pre:L => { L.p = S.R.s; } }), () => ({ h:() => `Find a number that you can round to ${place(S.R.C, S.R.p + 1)}, and still do the job.`, chk:L => { const R = S.R; return L.p === R.p + 1 && Math.abs(rnd2(L.N, R.s, L.p) - L.N) <= R.C.tol; } }), () => ({ h:() => `Round to ${place(S.R.C, S.R.p)}. Make it as far out as it can be.`, chk:L => { const R = S.R; return L.p === R.p && Math.abs(rnd2(L.N, R.s, L.p) - L.N) >= R.w / 2 - stN(); } })],
    one:[() => ({ h:"Find a number where rounding changes nothing.", chk:L => rnd2(L.N, S.R.s, S.R.p) === L.N }), () => { const d = S.R.w === 100 ? pick([10, 20, 35, 45]) : pick([1, 2, 4]); return { h:S.R.C.u === "$" ? `Make rounding down cost you exactly ${d} cents.` : S.R.C.look === "street" ? `Send the parcel exactly ${d} house${d === 1 ? "" : "s"} too low.` : `Make rounding lose exactly ${d} student${d === 1 ? "" : "s"}.`, chk:L => L.N - rnd2(L.N, S.R.s, S.R.p) === d }; }, () => { const d = S.R.w === 100 ? pick([10, 25, 40]) : pick([1, 3, 4]); return { h:S.R.C.u === "$" ? `Make rounding up cost the shop exactly ${d} cents.` : S.R.C.look === "street" ? `Send the parcel exactly ${d} house${d === 1 ? "" : "s"} too high.` : `Make rounding count exactly ${d} student${d === 1 ? "" : "s"} too many.`, chk:L => rnd2(L.N, S.R.s, S.R.p) - L.N === d }; }],
    pair:[() => ({ h:() => `Put them as close together as you can, and still see they are different at ${place(S.R.C, S.R.p)}.`, chk:L => L.p === S.R.p && Math.abs(L.A - L.B) === stN() && rnd2(L.A, S.R.s, L.p) !== rnd2(L.B, S.R.s, L.p) }), () => ({ h:() => `Put them as far apart as you can, and make them look the same at ${place(S.R.C, S.R.p)}.`, chk:L => L.p === S.R.p && rnd2(L.A, S.R.s, L.p) === rnd2(L.B, S.R.s, L.p) && Math.abs(L.A - L.B) >= S.R.w - stN() }), () => ({ h:() => `Move one of them, so that they are different at ${place(S.R.C, S.R.p)}.`, chk:L => L.p === S.R.p && rnd2(L.A, S.R.s, L.p) !== rnd2(L.B, S.R.s, L.p) })],
    way:[() => ({ h:"Make all three answers the same.", chk:L => waySt(L.T, L.g).rem === 0 }), () => ({ h:"Make the nearest whole number not enough.", chk:L => { const z = waySt(L.T, L.g); return z.rem > 0 && z.nr === z.n; } }), () => ({ h:"Make the nearest whole number more than you can fill.", chk:L => { const z = waySt(L.T, L.g); return z.rem > 0 && z.nr > z.n; } }), () => ({ h:"Make it only just miss another full one.", chk:L => { const z = waySt(L.T, L.g); return z.rem === L.g - 1; } })],
    chain:[() => ({ h:() => `Keep the gap under 0.01, without changing how many ${S.R.C.all} there are.`, m0:1, chk:(L, c) => L.m === c.m && L.i === c.i && Math.abs(lvC(L).gap.v) < .01 }), () => ({ h:() => `Use 1 decimal place. Make the gap bigger than half a ${{ km:"kilometre", L:"litre", m:"metre" }[S.R.C.u]}.`, chk:L => L.dp === 1 && Math.abs(lvC(L).gap.v) > .5 }), () => ({ h:"Find a fraction where rounding makes the total too small.", chk:L => lvC(L).gap.v < -1e-9 }), () => ({ h:"Find a fraction where rounding makes the total too big.", chk:L => lvC(L).gap.v > 1e-9 })]
  };
  const lvC = L => chSt(FR_[L.i][0], FR_[L.i][1], L.m, L.dp);
  function newChal(L){ const K = S.q.kind; for(let i = 0; i < 60; i++){ const c = pick(CH[K])(); if(typeof c.h === "function") c.h = c.h(); if(c.m0){ c.m = L.m; c.i = L.i; } if(L.ch && L.ch.h === c.h) continue; if(c.pre) c.pre(L); if(!c.chk(L, c)) return c; } return null; }

  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, C = R.C, K = q.kind, c = L.ch, done = c && c.chk(L, c), st = stN(); let h = "";
    if(K === "use" || K === "pair"){
      const P0 = R.s, P1 = R.p + 1, pw = L.p <= R.s ? "not rounded" : place(C, L.p).replace(/^the nearest /, "nearest ");
      if(K === "use"){ const r = rnd2(L.N, R.s, L.p), d = Math.abs(r - L.N), ok = d <= C.tol; h = stepr("N", "Number", NN(C, L.N), L.N - st < R.L, L.N + st > R.L + R.W) + `<div class="taskL">${cap(pw)}</div><div class="ovBtns">${chip("p", 1, "Round more", "", L.p >= P1)}${chip("p", -1, "Round less", "", L.p <= P0)}</div><div class="bigN">${W1(TT(C, r, Math.min(L.p, 0)))}</div>` + vsay(d === 0 ? "Nothing has changed." : ok ? `Out by ${W1(TT(C, d))}: close enough.` : `Out by ${W1(TT(C, d))}: too far. ${C.far}`, d && !ok ? "bad" : ""); }
      else { const a = rnd2(L.A, R.s, L.p), b = rnd2(L.B, R.s, L.p), lo = R.m - R.w, hi = R.m + R.w; h = stepr("A", C.n[0], W1(fx(L.A, R.s)), L.A - st < lo, L.A + st > hi) + stepr("B", C.n[1], W1(fx(L.B, R.s)), L.B - st < lo, L.B + st > hi) + `<div class="taskL">${cap(pw)}</div><div class="ovBtns">${chip("p", 1, "Round more", "", L.p >= P1)}${chip("p", -1, "Round less", "", L.p <= P0)}</div>` + vsay(L.A === L.B ? "They are the same number." : a === b ? `${W1(fx(Math.abs(L.A - L.B), R.s))} apart, but they look the same.` : `${W1(fx(Math.abs(L.A - L.B), R.s))} apart, and they look different.`, L.A !== L.B && a === b ? "bad" : ""); }
    } else if(K === "one"){ const r = rnd2(L.N, R.s, R.p), d = Math.abs(r - L.N), dn = r < L.N, X = N => C.u === "$" ? W1(TT(C, N)) : W1(fx(N, R.s)); h = stepr("N", C.u === "$" ? "Change" : C.look === "street" ? "House" : "Students", X(L.N), L.N - st < R.L, L.N + st > R.L + R.W) + `<div class="taskL">${cap(place(C, R.p))}</div><div class="bigN">${C.u === "$" ? W1(TT(C, r, 0)) : W1(fx(r, R.s))}</div>` + vsay(d === 0 ? "Rounding changes nothing here." : `Out by ${C.u === "$" ? `${d} cents` : d}: ${dn ? C.dn(d) : C.up(d)}.`, d ? "bad" : ""); }
    else if(K === "way"){
      const z = waySt(L.T, L.g), k = R.k, { gs, tm } = limW(L), i = gs.indexOf(L.g), un1 = t => C.u === "$" ? "$" + t : C.u ? `${t}\u00a0${C.u}` : t, need = z.rem ? z.n + 1 : z.n, lab = C.look === "dot" ? "In each" : C.look === "line" ? "Shared by" : "Each"; h = stepr("T", "Total", W1(un1(vs(L.T / k))), L.T <= L.g, L.T >= tm(L.g)) + stepr("g", lab, W1(C.look === "line" ? String(L.g) : un1(vs(L.g / k))), i <= 0, i >= gs.length - 1) + `<div class="bigN"><span class="nw">${vs(L.T / k)} ÷ ${vs(L.g / k)} ${eqD(z.Q)}</span></div>` + `<div class="tiles three"><div><small>needed</small><b class="cG">${need}</b></div><div><small>full</small><b class="cG">${z.n}</b></div><div><small>nearest</small><b class="cG">${z.nr}</b></div></div>`;
    } else { const z = lvC(L), g = absQ(z.gap); h = stepr("i", "Fraction", FR(...FR_[L.i]), L.i <= 0, L.i >= FR_.length - 1) + stepr("m", cap(C.all), L.m, L.m <= 1, L.m >= 40) + stepr("dp", "Decimal places", L.dp, L.dp <= 1, L.dp >= 4) + `<div class="bigN">${W1(z.rr.v.toFixed(L.dp))}</div>` + vsay(`One is out by ${small(z.g1)}\u00a0${C.u}. The total is out by ${small(z.gap)}\u00a0${C.u}.`); }
    return h + chalB(L, c && c.h, done);
  }

  /* ---------------- hands on the board ---------------- */
  const endAt = p => (G.ends || []).map(z => ({ z, d:dist(p, z.p) })).filter(x => x.d < Math.max(28, G.u * 2)).sort((a, b) => a.d - b.d).map(x => x.z)[0];
  const winOf = () => { const R = S.R; return S.q.kind === "pair" ? [R.m - R.w, R.m + R.w] : [R.L, R.L + R.W]; }, snapN = v => { const [a, z] = winOf(), st = stN(); return clamp(Math.round(v / st) * st, a, z); };
  function handDown(p){ if(!liveOn()) return false; const z = endAt(p); if(!z) return false; S.drag = { k:z.k, dx:z.p[0] - p[0] }; return true; }
  function handMove(p){ const D = S.drag, L = needLive(), F = G.kF; if(!D || !F) return; L[D.k] = snapN(F.V(p[0] + D.dx)); }
  function handUp(){}
  function handOver(p){ return liveOn() && endAt(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v, R = S.R;
    if(act === "N" || act === "A" || act === "B"){ const st = stN(), [a, z] = winOf(), x = d > 0 ? Math.floor(L[act] / st) * st + st : Math.ceil(L[act] / st) * st - st; L[act] = clamp(x, a, z); }
    else if(act === "p") L.p = clamp(L.p + d, R.s, R.p + 1); else if(act === "T") L.T = clamp(L.T + d, L.g, limW(L).tm(L.g)); else if(act === "g"){ const { gs, tm } = limW(L), i = clamp(gs.indexOf(L.g) + d, 0, gs.length - 1); L.g = gs[i]; L.T = clamp(L.T, L.g, tm(L.g)); }
    else if(act === "i") L.i = clamp(L.i + d, 0, FR_.length - 1); else if(act === "m") L.m = clamp(L.m + d, 1, 40); else if(act === "dp") L.dp = clamp(L.dp + d, 1, 4); else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAD(){ return BAD; },
      get BLU(){ return BLU; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get C_(){ return C_; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get D_(){ return D_; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FR_(){ return FR_; },
      get G(){ return G; },
      get GR(){ return GR; },
      get G_(){ return G_; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get J_(){ return J_; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NN(){ return NN; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P10(){ return P10; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SG(){ return SG; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TT(){ return TT; },
      get TW(){ return TW; },
      get UPc(){ return UPc; },
      get UW(){ return UW; },
      get VF(){ return VF; },
      get W1(){ return W1; },
      get WL(){ return WL; },
      get WU(){ return WU; },
      get X_(){ return X_; },
      get Yes(){ return Yes; },
      get absQ(){ return absQ; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxDim(){ return boxDim; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chSt(){ return chSt; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntT(){ return cntT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dT(){ return dT; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotBox(){ return dotBox; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endAt(){ return endAt; },
      get endD(){ return endD; },
      get eqD(){ return eqD; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get exD(){ return exD; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get five(){ return five; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get goS(){ return goS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keepX(){ return keepX; },
      get lastC(){ return lastC; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limW(){ return limW; },
      get linS(){ return linS; },
      get lineAt(){ return lineAt; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvC(){ return lvC; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mkChain(){ return mkChain; },
      get mkOne(){ return mkOne; },
      get mkPair(){ return mkPair; },
      get mkUse(){ return mkUse; },
      get mkWay(){ return mkWay; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nice(){ return nice; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numS(){ return numS; },
      get numV(){ return numV; },
      get nwj(){ return nwj; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pChain(){ return pChain; },
      get pN(){ return pN; },
      get pOne(){ return pOne; },
      get pPair(){ return pPair; },
      get pUse(){ return pUse; },
      get pWay(){ return pWay; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickN(){ return pickN; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get rectH(){ return rectH; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rnd2(){ return rnd2; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get small(){ return small; },
      get snapN(){ return snapN; },
      get stChain(){ return stChain; },
      get stN(){ return stN; },
      get stOne(){ return stOne; },
      get stOther(){ return stOther; },
      get stPair(){ return stPair; },
      get stSwap(){ return stSwap; },
      get stUse(){ return stUse; },
      get stWay(){ return stWay; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get un(){ return un; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get val(){ return val; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get waySt(){ return waySt; },
      get wholeS(){ return wholeS; },
      get winOf(){ return winOf; }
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
   MIXED NUMBERS AND FROM A WHOLE (mn) — add and subtract mixed numbers,
   and take a fraction from a whole number: by cutting one whole up, and
   by counting up. From Adding and Subtracting Fractions, its tabs Mixed
   numbers and From a whole. NESA dot points 23 to 25.
   ===================================================================== */
const mnVals = mq => { const a = mq.kind === "whole" ? Rq(mq.n) : qOf(mq.a), b = qOf(mq.b), L = lcm(a.d, b.d); return { a, b, L, v:mq.kind === "madd" ? rAdd(a, b) : rSub(a, b), pa:frcQ(a).v * L, pb:frcQ(b).v * L, wa:floQ(a), wb:floQ(b) }; };
const mxLev = (t, level, ok) => { for(let i = 0; i < 900; i++){ const q = MXE.atLev(t, LVE[level], 1); if(!ok || ok(q)) return q; } return null; };
/* the slips that come up again and again */
function mnSlips(mq){
  const { a, b, L, v, wa, wb } = mnVals(mq), fa = frcQ(a), fb = frcQ(b), P = x => Math.round(x), pa = P(fa.v * L), pb = P(fb.v * L), S = [];
  if(mq.kind === "madd"){ S.push([rAdd(Rq(wa + wb), rat(fa.n + fb.n, fa.d + fb.d)), `Don’t add the bottoms. ${fa.d === fb.d ? `They are still ${partsW(fa.d)}` : "Make the parts the same size first"}.`]); if(pa + pb >= L) S.push([rAdd(Rq(wa + wb), rat(pa + pb - L, L)), `The parts make ${fH(pa + pb, L)}. That is another whole: don’t lose it.`]); S.push([rSub(a, b).n < 0 ? rSub(b, a) : rSub(a, b), "That is taking away."], [rAdd(v, Rq(1)), "Count the wholes again."]); }
  else { if(pb > pa && pa) S.push([rAdd(Rq(wa - wb), rat(pb - pa, L)), `The parts went the wrong way round. You are taking ${fH(fb.n, fb.d)} from ${fH(fa.n, fa.d)}, and there isn’t enough. Cut one whole up.`]); S.push([rAdd(v, Rq(1)), pb > pa ? "One whole was cut up, so there is one whole less to take from." : "Count the wholes again."]); if(mq.kind === "whole") S.push([rAdd(Rq(wa - wb), fb), wb ? `${wa} − ${wb} = ${wa - wb}, but ${fH(fb.n, fb.d)} has to come off as well.` : `That is more than ${wa}.`], [rAdd(Rq(wa - wb - 1), fb), `${fH(fb.n, fb.d)} is what you take away. What is left of the whole you cut?`]); S.push([rAdd(a, b), "That is adding."]); }
  return S.filter(z => z[0].v > 0);
}
const mnWhy = mq => {
  const { a, b, L, v, wa, wb } = mnVals(mq), pa = Math.round(frcQ(a).v * L), pb = Math.round(frcQ(b).v * L), A = vH(a), B = vH(b), V = vH(v), same = a.d !== b.d && a.d > 1 && b.d > 1 ? `In ${partsW(L)}, that is ${wH(wa, pa, L)} and ${wH(wb, pb, L)}. ` : "";
  if(mq.kind === "madd") return `${same}The wholes make ${wa + wb}, and the parts make ${fH(pa + pb, L)}${pa + pb >= L ? ` = ${wH(1, pa + pb - L, L)}` : ""}. So ${j3(A, "+", B)} = ${V}.`;
  const cut = pb > pa; return `${same}${cut ? `Cut one whole into ${partsW(L)}: ${wH(wa, pa, L)} = ${wa - 1 ? wH(wa - 1, pa + L, L) : fH(pa + L, L)}. ` : ""}Take away ${wH(wb, pb, L)}, and ${V} is left. Check: ${j3(V, "+", B)} = ${A}.`;
};
const mnQ = (cat, key, mq, o, f) => NUMQ(Object.assign({ cat, key, q:"What is the answer?", calc:false, why:() => mnWhy(mq), ...mxQ(mq, Object.assign({ view:VIEW.mx }, o, mq.kind === "whole" && /^\d+\/\d+$/.test(mq.b) && qOf(mq.b).v > 1 ? { start:"mx" } : {})) }, o && o.q ? { q:o.q } : {}, o && o.pic ? { pic:o.pic, same:!!o.same } : {}), [Fq(mnVals(mq).v, Object.assign({ slips:mnSlips(mq) }, f || {}))], (o && o.tpl) || `${mq.kind === "whole" ? mq.n : nH(mq.a)} ${mq.kind === "madd" ? "+" : MINUS} ${nH(mq.b)} = @0@`);
const storyQ = (mq, L) => { const S1 = MXE.ST_[mq.f === "miss" ? "miss" : mq.kind === "madd" ? "add" : "sub"][mq.c - 1]; return [S1.q(mq.kind === "whole" ? String(mq.n) : nH(mq.a), nH(mq.b)), S1.u]; };

/* ---------- Sweet ---------- */
function mnOne(level){ const [n, d] = frR(3, 10), mq = { kind:"whole", n:1, b:`${n}/${d}`, l:"sweet" }; return mnQ("mn-whole", "one", mq, { start:"est", stop:"cut", pic:barsQ([{ n, d, c:COLF.b, f:COLF.bF }], { aria:`A bar cut into ${d} parts. ${n} are shaded` }), same:false, q:`The bar is 1. Take away the shaded part. How much is left?` }); }
function mnFill(level){
  const [n, d] = frR(3, 10), w = rnd(0, 2), v = rat(d - n, d);
  return NUMQ({ cat:"mn-miss", key:"fill", q:`What do you add to ${wH(w, n, d)} to make ${w + 1}?`, pic:lineQ({ a:w, b:w + 1, small:1 / d, at:[[w + n / d, w ? MN(w, n, d) : FN(n, d), COLF.a]], aria:`A number line from ${w} to ${w + 1}, cut into ${d} parts` }), calc:false, why:() => `${w + 1} is ${w ? `${w} and ` : ""}${pN(d, d)}. You have ${pN(n, d)} already, so ${pN(d - n, d)} more: ${fH(d - n, d)}.` },
    [Fq(v, { slips:[[rat(n, d), `That is what is there already. How many more ${partsW(d)} to the next whole?`], [rat(d - n + 1, d), "Count the spaces, not the marks."], [rAdd(v, Rq(1)), `That goes past ${w + 1}.`], [Rq(d - n), `${d - n} of the small spaces, yes. How big is each one?`]] })], `${wH(w, n, d)} + @0@ = ${w + 1}`);
}
function mnAddS(level){ const mq = mxLev(3, "sweet", q => q.kind === "madd" && mnVals(q).pa + mnVals(q).pb < mnVals(q).L); return mnQ("mn-add", "addS", mq, { start:"who", stop:"cnt" }); }
function mnSubS(level){ const mq = mxLev(3, "sweet", q => q.kind === "msub"); return mnQ("mn-sub", "subS", mq, { start:"est", stop:"take" }); }
function mnName(level){ const d = rnd(3, 8), w = rnd(1, 4); if(w * d > 28) return null; return NUMQ({ cat:"mn-cut", key:"name", q:`${w === 1 ? "The bar is 1 whole" : `There are ${w} whole bars`}, cut into ${partsW(d)}. What is the missing number?`, pic:barsQ([{ n:w * d, d, W:w }], { h:44, aria:`${w} whole bars, each cut into ${d} parts` }), calc:false, why:() => `Each whole is ${pN(d, d)}. ${w === 1 ? "" : `${w} wholes are ${w} × ${d} = ${w * d} ${partsW(d)}. `}So ${w} = ${fH(w * d, d)}.` }, [Fn(w * d, { al:"The missing number" }, [[w, `${pN(w, d)} is less than ${w}.`], [w + d, `Each of the ${w} wholes is ${pN(d, d)}.`], w > 1 ? [d, `That is 1 whole. There are ${w}.`] : null, [1, "One part is only a piece of the whole."]])], `${w} = ${FRB("@0@", d)}`); }
function mnExact(level){ const mq = (() => { for(;;){ const [n, d] = frR(2, 8); const a = wS(rnd(1, 3), n, d), b = wS(rnd(0, 2), d - n, d); return { kind:"madd", a, b, l:"sweet" }; } })(); return mnQ("mn-add", "exact", mq, { start:"est", stop:"cnt" }); }
function mnParts(level){
  const L = [], T = { l:0, e:0, m:0 }, easy = level === "sweet"; for(let i = 0; i < 600 && L.length < 4; i++){ const d = rnd(3, 10), e = easy ? d : pick([d, d * 2, Math.max(2, Math.round(d / 2))]), a = frR(d, d), b = frR(e, e), s = rAdd(rat(...a), rat(...b)), k = s.v < 1 - 1e-9 ? "l" : s.v > 1 + 1e-9 ? "m" : "e"; if(e > 12 || T[k] >= (k === "e" ? 1 : 2) || !easy && k !== "e" && Math.abs(s.v - 1) < .12 || L.some(z => z[3] === d)) continue; T[k]++; L.push([a, b, k, d, s]); } if(L.length < 4 || !T.l || !T.m) return null;
  return SORTQ({ cat:"mn-est", key:"parts", keep:true, q:`Do these make less than 1, exactly 1 or more than 1?`, nudge:"How much does the first one need to make 1?", why:() => L.map(([a, b, k]) => `${fH(...a)} needs ${vH(rSub(Rq(1), rat(...a)))} to make 1, and ${fH(...b)} is ${k === "e" ? "exactly that" : k === "l" ? "less" : "more"}.`).join(" ") }, L.map(([a, b, k]) => [`${fH(...a)} + ${fH(...b)}`, k]), [["l", "Less"], ["e", "Exactly 1"], ["m", "More"]]);
}
function mnTwo(level){ const [n, d] = frR(2, 8), mq = { kind:"whole", n:2, b:`${n}/${d}`, l:"sweet" }; return mnQ("mn-whole", "two", mq, { start:"est", stop:"cut" }); }
function mnLand(level){
  for(let i = 0; i < 200; i++){ const d = rnd(3, 6), W = 3, a = rnd(1, d + 1), s = rnd(2, d + 1), e = a + s; if(a % d === 0 || e >= W * d || e % d === 0 || !prop(a % d, d)) continue; const A = xq(rat(a, d)), up = s > d ? wH(1, s - d, d) : s === d ? "1" : fH(s, d), v = rat(e, d);
    return BDQ({ cat:"mn-add", key:"land", q:`Start at ${nmH(A)} and go up ${up}. Where do you land? Drag the marker there.`, why:() => `Each space is ${fH(1, d)}. ${up} is ${s} spaces. From ${nmH(A)}, that is ${a} + ${s} = ${e} spaces from 0: ${vH(v)}.` }, { mode:"line", X:[{ k:"t", t:"Here", q:v }, A], fix:{ 1:a / d }, a:0, b:W, small:1 / d, snap:1 / d, whyX:(j, x) => { const n = Math.round(x * d); return n === s ? `Start at ${nmH(A)}, not at 0.` : n < e ? `You went up ${n - a > 0 ? `${n - a} ${n - a === 1 ? "space" : "spaces"}` : "too few spaces"}. Count spaces, not marks.` : `That is ${n - a} spaces from ${nmH(A)}. Count spaces, not marks.`; } }); } return null;
}
function mnProb(level){ const t = level === "sweet" ? 3 : level === "medium" ? pick([3, 4]) : level === "mild" ? pick([3, 3, 4]) : 3; let mq = null; if(level === "sweet"){ mq = mxLev(3, "sweet"); mq = Object.assign({}, mq, { c:rnd(1, 3) }); } else mq = mxLev(t, level, q => q.c > 0); if(!mq) return null;
  /* parts that people use: no sevenths of an hour, and nobody says “2/3 hours” */
  const { a, b } = mnVals(mq), u0 = storyQ(mq)[1], D = u0 === "h" ? [1, 2, 3, 4, 5, 6, 10, 12] : u0 === "cups" ? [1, 2, 3, 4, 8] : [1, 2, 3, 4, 5, 6, 8, 10]; if(!D.includes(a.d) || !D.includes(b.d) || ["h", "cups"].includes(u0) && (a.v < 1 || b.v < 1)) return null; const [txt, u] = storyQ(mq); return mnQ("mn-prob", "prob" + mq.kind + (mq.f || "") + mq.c, mq, { start:mq.kind === "whole" ? "est" : "est", stop:mq.kind === "madd" ? "cnt" : mq.kind === "whole" ? "cut" : "est", q:txt, tpl:"@0@" }, { unit:u }); }

/* ---------- Mild ---------- */
function mnOver(level){
  const mq = mxLev(3, "mild", q => q.kind === "madd" && (level !== "mild" || mnVals(q).a.d === mnVals(q).b.d)), { a, b, L, v } = mnVals(mq), fa = frcQ(a), fb = frcQ(b), s = rAdd(fa, fb), k = s.v < 1 - 1e-9 ? 0 : s.v > 1 + 1e-9 ? 2 : 1, need = rSub(Rq(1), fa);
  return FORMQ({ cat:"mn-est", key:"over", q:`${j3(nH(mq.a), "+", nH(mq.b))}`, ...mxQ(mq, { start:"est", stop:"est", view:VIEW.mx }), why:() => mnWhy(mq) }, [rowOrd(`${vH(fa)} + ${vH(fb)} is`, [["less than 1", `${vH(fa)} needs ${vH(need)} to make 1. Is ${vH(fb)} less or more than that?`], ["exactly 1", `${vH(fa)} needs ${vH(need)} to make 1. Is ${vH(fb)} less or more than that?`], ["more than 1", `${vH(fa)} needs ${vH(need)} to make 1. Is ${vH(fb)} less or more than that?`]], k), rowF("So the answer is", Fq(v, { slips:mnSlips(mq) }))]);
}
function mnAdd(level){ const mq = mxLev(3, level, q => q.kind === "madd"); return mnQ("mn-add", "add", mq, { start:"est", stop:mnVals(mq).a.d === mnVals(mq).b.d ? "who" : "same" }); }
function mnSub(level){ const mq = mxLev(3, level, q => q.kind === "msub"); if(!mq) return null; if(mq.f === "miss" && !mq.c) return mnMissQ(mq, level); const m = Object.assign({}, mq, { c:0 }); delete m.f; const z = mnVals(m); return mnQ("mn-sub", "sub", m, { start:"est", stop:Math.round(z.pb) > Math.round(z.pa) ? "cut" : z.a.d !== z.b.d ? "same" : "est" }); }
function mnWhole(level){ const mq = mxLev(4, level, q => q.kind === "whole" && !/^\d+\/\d+$/.test(q.b) || level !== "medium" && q.kind === "whole"), m = Object.assign({}, mq, { c:0 }); delete m.f; return mnQ("mn-whole", "whole", m, { start:"est", stop:"cut" }); }
function mnCut(level){
  const d = rnd(3, level === "mild" ? 6 : 9), w = rnd(2, 5), n = rnd(level === "mild" ? 0 : 1, d - 1), k = n ? n : 0, A = wH(w, n, d); if(n && !prop(n, d)) return null; const N = n + d;
  return NUMQ({ cat:"mn-cut", key:"cut", q:`Cut one of the ${w} wholes into ${partsW(d)}. What is the missing number?`, pic:barsQ([{ n:w * d + n, d, W:Math.min(6, w + (n ? 1 : 0)), lab:"" }], { h:34, aria:`${A.replace(/<[^>]+>/g, " ")} shown as bars` }), calc:false, why:() => `One whole is ${pN(d, d)}. ${n ? `With the ${pN(n, d)} that ${n === 1 ? "was" : "were"} there, that is ${N}. ` : ""}So ${A} = ${wH(w - 1, N, d)}.` },
    [Fn(N, { al:"The missing number" }, [n ? [d, `Add the ${pN(n, d)} that ${n === 1 ? "was" : "were"} there already.`] : [1, `One whole is ${pN(d, d)}.`], [n + 10, `One whole is ${d} ${partsW(d)}, not 10.`], n ? [n, "Then a whole has gone missing."] : null, [n + 1, `One whole is ${pN(d, d)}, not 1.`]])], `${A} = <span class="nw">${w - 1}${FRB("@0@", d)}</span>`);
}
function mnHops(level){
  const mq = mxLev(4, "medium", q => q.kind === "whole" && q.n - floQ(qOf(q.b)) > 1), { a, b, v, wb } = mnVals(mq), h = rSub(Rq(wb + 1), b), rest = mq.n - wb - 1;
  return FORMQ({ cat:"mn-whole", key:"hops", q:`Count up from ${nH(mq.b)} to ${mq.n}. How far is it?`, pic:lineQ({ a:wb, b:mq.n, at:[[b.v, N_(mq.b), COLF.b]], big:[...Array(mq.n - wb + 1).keys()].map(i => wb + i), aria:`A number line from ${wb} to ${mq.n}` }), why:() => `${vH(h)} takes you to ${wb + 1}, then ${rest} more to ${mq.n}. That is ${vH(v)}. So ${j3(mq.n, MINUS, nH(mq.b))} = ${vH(v)} too.` },
    [rowF(`From ${nH(mq.b)} to ${wb + 1}`, Fq(h, { slips:[[frcQ(b), `${vH(frcQ(b))} is there already. How much more makes a whole?`], [rAdd(h, Rq(1)), `That goes past ${wb + 1}.`]] })), rowF(`From ${wb + 1} to ${mq.n}`, Fn(rest, {}, [[rest + 1, "Count the jumps, not the numbers."]])), rowF("Altogether", Fq(v, { slips:mnSlips(mq) }))]);
}
function mnMissQ(mq, level){
  const { a, b, v } = mnVals(mq), whole = mq.kind === "whole", A = whole ? String(mq.n) : nH(mq.a), B = nH(mq.b), form = pick([0, 1, 2]), tpl = form === 0 ? `@0@ + ${B} = ${A}` : form === 1 ? `${B} + @0@ = ${A}` : `${A} ${MINUS} @0@ = ${B}`;
  return NUMQ({ cat:"mn-miss", key:"miss", q:"What is the missing number?", ...mxQ(Object.assign({}, mq, { f:"miss" }), { after:true, view:VIEW.mx }), calc:false, why:() => `The two parts make ${A}. So the missing one is ${j3(A, MINUS, B)}. ${mnWhy(mq)}` }, [Fq(v, { slips:mnSlips(mq).map(z => z[1] === "That is adding." ? [z[0], form === 2 ? `Test it: ${A} take away that is less than 0.` : `${A} is the total already.`] : z) })], tpl);
}
const mnMiss = level => { const mq = mxLev(level === "mild" ? 4 : pick([3, 4]), level, q => q.kind !== "madd"); return mq ? mnMissQ(Object.assign({}, mq, { c:0 }), level) : null; };
function mnWhich(level){
  const L = [], T = { y:0, n:0 }; for(let i = 0; i < 900 && L.length < 4; i++){ const d = rnd(3, 8), e = level === "mild" ? d : pick([d, 2 * d, rnd(3, 8)]), a = frR(d, d), b = frR(e, e), s = a[0] / a[1] + b[0] / b[1], k = s > 1 + 1e-9 ? "y" : s < 1 - 1e-9 ? "n" : null; if(!k || e > 12 || T[k] >= 2 || Math.abs(s - 1) < .1 || L.some(z => z[4] === d)) continue; T[k]++; L.push([wH(rnd(1, 3), ...a), wH(rnd(1, 4), ...b), k, [a, b], d]); } if(L.length < 4) return null;
  return SORTQ({ cat:"mn-est", key:"which", keep:true, q:"In which of these do the fraction parts make another whole?", nudge:"Leave the wholes out. Do the two fractions make more than 1?", why:() => L.map(([, , k, [a, b]]) => `${fH(...a)} + ${fH(...b)} is ${k === "y" ? "more" : "less"} than 1.`).join(" ") }, L.map(z => [j3(z[0], "+", z[1]), z[2]]), [["y", "Yes"], ["n", "No"]]);
}
const MNMIS = {
  bots:() => { const [x, d] = frR(3, 6), y = rnd(1, d - 1), a = rnd(1, 3), b = rnd(1, 3), t = rat(x, d), u = rat(y, d); if(x + y === d) return null; return { q:`${j3(wH(a, x, d), "+", wH(b, y, d))} = ${wH(a + b, x + y, 2 * d)}`, L:[["The bottoms were added. The parts are still the same size"], ["The wholes should be multiplied", `${a} and ${b} wholes are ${a + b} wholes.`], ["The tops should not be added", "The tops count the parts, so they do add."]], w:`${pN(x, d)} and ${pN(y, d)} are ${pN(x + y, d)}, not ${partsW(2 * d)}. The answer is ${vH(rAdd(rAdd(Rq(a + b), t), u))}.` }; },
  keep:() => { const [n, d] = frR(3, 6, (n, d) => 2 * n !== d), w = rnd(3, 6); return { q:`${j3(w, MINUS, fH(n, d))} = ${wH(w - 1, n, d)}`, L:[[`${fH(n, d)} is what comes off. What is left of that whole is ${fH(d - n, d)}`], [`You can’t take a fraction from a whole number`, `You can: cut one whole into ${partsW(d)}.`], [`The ${w} should stay as it is`, `Then nothing would have been taken from the wholes. ${w} is too much.`]], w:`${w} = ${wH(w - 1, d, d)}. Take away ${fH(n, d)}, and ${wH(w - 1, d - n, d)} is left.` }; },
  swap:() => { for(;;){ const d = rnd(4, 9), x = rnd(1, d - 2), y = rnd(x + 1, d - 1), a = rnd(3, 6), b = rnd(1, a - 1); if(!prop(x, d) || !prop(y, d) || 2 * (y - x) === d) continue; const v = rSub(rat(a * d + x, d), rat(b * d + y, d)); return { q:`${j3(wH(a, x, d), MINUS, wH(b, y, d))} = ${wH(a - b, y - x, d)}`, L:[[`The parts were taken the wrong way round: ${fH(x, d)} is less than ${fH(y, d)}`], ["The bottoms should be taken away as well", `The parts are still ${partsW(d)}.`], ["The wholes were taken the wrong way round", `${a} − ${b} is the right way round.`]], w:`There isn’t enough to take ${fH(y, d)} from ${fH(x, d)}, so cut one whole up: ${wH(a, x, d)} = ${wH(a - 1, x + d, d)}. The answer is ${vH(v)}.` }; } },
  ten:() => { for(;;){ const d = pick([4, 5, 6, 8]), x = rnd(1, d - 2), y = rnd(x + 1, d - 1), a = rnd(3, 6); if(!prop(x, d) || !prop(y, d)) continue; return { q:`To take ${fH(y, d)} from ${wH(a, x, d)}, I changed it to ${wH(a - 1, x + 10, d)}.`, L:[[`One whole is ${d} ${partsW(d)}, not 10`], [`The ${a} should not change`, "One whole is cut up, so there is one whole less."], ["You can only cut up a whole number that is even", "You can cut any whole into as many parts as you like."]], w:`One whole is ${pN(d, d)}. So ${wH(a, x, d)} = ${wH(a - 1, x + d, d)}.` }; } },
  lose:() => { for(;;){ const d = rnd(4, 8), x = rnd(2, d - 1), y = rnd(d - x + 1, d - 1), a = rnd(1, 3), b = rnd(1, 3); if(!prop(x, d) || !prop(y, d) || y >= d) continue; return { q:`${j3(wH(a, x, d), "+", wH(b, y, d))} = ${wH(a + b, x + y - d, d)}`, L:[[`${fH(x, d)} and ${fH(y, d)} make another whole, and it was left out`], [`The parts should be ${partsW(2 * d)}`, "The parts stay the same size when you add them."], ["The wholes should not be added", "The wholes and the parts are both added."]], w:`${fH(x, d)} + ${fH(y, d)} = ${fH(x + y, d)} = ${wH(1, x + y - d, d)}. So the answer is ${wH(a + b + 1, x + y - d, d)}.` }; } },
  bigger:() => { const [n, d] = frR(3, 6), a = rnd(4, 7), b = rnd(1, 2), w = rAdd(Rq(a - b), rat(n, d)); return { q:`${j3(a, MINUS, wH(b, n, d))} = ${vH(w)}`, L:[[`${a} − ${b} is ${a - b}, and then ${fH(n, d)} more has to come off, not go on`], [`${fH(n, d)} can’t be taken from a whole number`, "It can: cut one of the wholes up."], ["The whole numbers should be added", "It is taking away."]], w:`${wH(b, n, d)} is more than ${b}. So the answer is less than ${a - b}: it is ${vH(rSub(Rq(a - b), rat(n, d)))}.` }; }
};
const mnMis = misQ("mn-mis", MNMIS, { mild:["bots", "keep", "lose", "bigger"], medium:["swap", "ten", "bigger", "lose", "swap"], spicy:["swap", "ten", "lose"] });

/* ---------- Medium ---------- */
function mnEnough(level){
  const mq = mxLev(3, "medium", q => q.kind === "msub" && !q.f && Math.round(mnVals(q).pb) > Math.round(mnVals(q).pa)), m = Object.assign({}, mq, { c:0 }), { a, b, L, v, wa } = mnVals(m), pa = Math.round(frcQ(a).v * L), pb = Math.round(frcQ(b).v * L), fa = vH(frcQ(a)), fb = vH(frcQ(b));
  return FORMQ({ cat:"mn-sub", key:"enough", q:`${j3(nH(m.a), MINUS, nH(m.b))}`, ...mxQ(m, { start:"est", stop:a.d === b.d ? "est" : "same", view:VIEW.mx }), why:() => mnWhy(m) }, [rowPick(`Can you take ${fb} from ${fa}?`, [["No. Cut one whole up"], ["Yes, there is enough", `${fa} is less than ${fb}.`], [`No. Take ${fa} from ${fb}`, "That is a different question. It gives a different answer."]]), rowF("The answer", Fq(v, { slips:mnSlips(m) }))]);
}
function mnAbout(level){
  for(let i = 0; i < 400; i++){ const add = half(), e = () => pick([[1, rnd(7, 12), 1], [1, rnd(7, 12), -1]]), A = e(), B = e(), wa = rnd(3, 8), wb = rnd(1, 3), a = rAdd(Rq(wa), rat(A[2], A[1])), b = rAdd(Rq(wb), rat(B[2], B[1])), v = add ? rAdd(a, b) : rSub(a, b), t = add ? wa + wb : wa - wb, D = v.v - t; if(A[1] === B[1] || Math.abs(D) < .04 || (add ? A[2] !== B[2] : A[2] === B[2]) || t < 2) continue; const up = D > 0;
    const say = (x, w, s) => `${vH(x)} is a bit ${s > 0 ? "more" : "less"} than ${w}`; return FORMQ({ cat:"mn-est", key:"about", q:`Without working it out: ${j3(vH(a), add ? "+" : MINUS, vH(b))}`, why:() => `${say(a, wa, A[2])}, and ${say(b, wb, B[2])}. ${add ? `So the total is a bit ${up ? "more" : "less"} than ${t}.` : `${up ? "You start with more and take away less" : "You start with less and take away more"}, so a bit ${up ? "more" : "less"} than ${t} is left.`}` },
      [rowOrd("The answer is", [[`a bit less than ${t}`, `Is each number a bit more or a bit less than a whole number?`], [`exactly ${t}`, "Neither of them is a whole number, so look at the bits."], [`a bit more than ${t}`, `Is each number a bit more or a bit less than a whole number?`]], up ? 2 : 0), rowPick("Because", add ? [[`both numbers are a bit ${up ? "more" : "less"} than a whole number`], [`both numbers are a bit ${up ? "less" : "more"} than a whole number`, `${say(a, wa, A[2])}.`], [`one is a bit more and one is a bit less`, `${cap(say(a, wa, A[2]))}, and ${say(b, wb, B[2])}.`]] : [[up ? "you start with a bit more, and take away a bit less" : "you start with a bit less, and take away a bit more"], [up ? "you start with a bit less, and take away a bit more" : "you start with a bit more, and take away a bit less", `${cap(say(a, wa, A[2]))}, and ${say(b, wb, B[2])}.`], ["both numbers are a bit more than a whole number", `${cap(say(A[2] < 0 ? a : b, A[2] < 0 ? wa : wb, -1))}.`]])]); } return null;
}
function mnEasy(level){
  const add = half(), mq = mxLev(3, "medium", q => q.kind === (add ? "madd" : "msub") && frcQ(qOf(q.b)).n), a = qOf(mq.a), b = qOf(mq.b), g = add ? rSub(Rq(Math.ceil(a.v)), a) : rSub(Rq(Math.ceil(b.v)), b), op = add ? "+" : MINUS, X = j3(vH(a), op, vH(b)), G = vH(g), m0 = Object.assign({}, mq, { c:0 }); if(add && g.v > frcQ(b).v + floQ(b)) return null; delete m0.f;
  const right = add ? j3(vH(rAdd(a, g)), op, vH(rSub(b, g))) : j3(vH(rAdd(a, g)), op, vH(rAdd(b, g)));
  return CH({ cat:"mn-easy", key:"easy" + add, q:`Which one has the same answer as ${X}, and is easier?`, why:() => add ? `Move ${G} from one to the other. One goes up and one goes down, so the total stays the same: ${vH(rAdd(a, b))}.` : `Add ${G} to both. The gap between them stays the same: ${vH(rSub(a, b))}. And taking away a whole number is easier.` }, [[right], add ? [j3(vH(rAdd(a, g)), op, vH(rAdd(b, g))), `Both went up by ${G}, so the total did too.`] : [j3(vH(rAdd(a, g)), op, vH(b)), `Only one of them went up. The gap is ${G} bigger.`], add ? [j3(vH(rAdd(a, g)), op, vH(b)), `That is ${G} too much. Take it from the other number.`] : [j3(vH(a), op, vH(rAdd(b, g))), `Only one of them went up. That takes away ${G} too much.`]]);
}
function mnTwoStep(level){
  for(let i = 0; i < 300; i++){ const W = rnd(4, 8), a = rAdd(Rq(rnd(1, 2)), rat(...frR(2, 4))), b = rAdd(Rq(rnd(level === "medium" ? 0 : 1, 2)), rat(...frR(2, 6))), v = rSub(rSub(Rq(W), a), b); if(v.v < .3 || lcm(a.d, b.d) > 12 || a.d === b.d) continue; const Z = pick([[`A plank is ${W} m long. You cut off ${vH(a)} m, and then ${vH(b)} m. How much is left?`, "m"], [`A bucket holds ${W} L. You pour in ${vH(a)} L, and then ${vH(b)} L. How much more will fit?`, "L"], [`A walk is ${W} km. Mia has walked ${vH(a)} km, had a rest, and walked ${vH(b)} km more. How far is left?`, "km"]]), t = rAdd(a, b);
    return NUMQ({ cat:"mn-prob", key:"two", q:Z[0], calc:false, why:() => `${j3(vH(a), "+", vH(b))} = ${vH(t)}. Then ${j3(W, MINUS, vH(t))} = ${vH(v)} ${Z[1]}.` }, [Fq(v, { unit:Z[1], slips:[[t, `That is what ${Z[1] === "L" ? "is in it" : Z[1] === "km" ? "she has walked" : "you cut off"}. How much is left?`], [rSub(Rq(W), a), `Take away the ${vH(b)} ${Z[1]} as well.`], [rAdd(v, Rq(1)), "Count the wholes again."], [rAdd(rSub(Rq(W), a), b), `The second one has to come off as well, not go on.`]] })], "@0@"); } return null;
}
function mnPyr(level){
  for(let i = 0; i < 900; i++){ const sp = level === "spicy", R = () => { const [n, d] = frR(2, sp ? 6 : 4); return rat(rnd(0, 1) * d + n, d); }, a = R(), b = R(), c = R(), l = rAdd(a, b), r = rAdd(b, c), t = rAdd(l, r); if(Math.max(a.d, b.d, c.d, l.d, r.d, t.d) > 12 || new Set([a.d, b.d, c.d]).size < 2 || t.v > 9 || lcm(lcm(a.d, b.d), c.d) > 12) continue; const X = xq, k = sp ? pick([0, 1]) : 2;
    /* medium: the three at the bottom are there, find the top. Spicy: the top and one side are there, find a brick at the bottom */
    const pic = k === 2 ? pyrQ([["?"], [null, null], [X(a), X(b), X(c)]]) : k === 0 ? pyrQ([[X(t)], [X(l), null], [X(a), null, "?"]]) : pyrQ([[X(t)], [null, X(r)], [null, X(b), null].map((z, j) => j === 0 ? "?" : z)]), v = k === 2 ? t : k === 0 ? c : a;
    return NUMQ({ cat:k === 2 ? "mn-add" : "mn-miss", key:"pyr" + k, q:`Each brick is the sum of the two bricks under it. Which number goes in the pink brick?`, pic, calc:false, why:() => k === 2 ? `The middle row is ${j3(vH(a), "+", vH(b))} = ${vH(l)} and ${j3(vH(b), "+", vH(c))} = ${vH(r)}. The top is ${j3(vH(l), "+", vH(r))} = ${vH(t)}.` : k === 0 ? `Work down. ${j3(vH(l), MINUS, vH(a))} = ${vH(b)}, and ${j3(vH(t), MINUS, vH(l))} = ${vH(r)}. Then ${j3(vH(r), MINUS, vH(b))} = ${vH(c)}.` : `Work down. ${j3(vH(t), MINUS, vH(r))} = ${vH(l)}. Then ${j3(vH(l), MINUS, vH(b))} = ${vH(a)}.` },
      [Fq(v, { slips:k === 2 ? [[rAdd(rAdd(a, b), c), "Fill in the middle row first. The brick in the middle is used twice."], [l, "That is one of the bricks in the middle row."], [r, "That is one of the bricks in the middle row."]] : k === 0 ? [[r, "That is the brick above it."], [b, "That is the brick next to it."], [rSub(t, l), "That is the brick above it."]] : [[l, "That is the brick above it."], [rSub(t, r), "That is the brick above it."]] })], "@0@"); } return null;
}

/* ---------- Spicy ---------- */
function mnMake(level){
  const W = rnd(4, 7), ex = pick([[[1, 1, 2], [W - 2, 2, 4]], [[1, 2, 3], [W - 2, 2, 6]], [[2, 3, 4], [W - 3, 2, 8]], [[1, 1, 5], [W - 2, 8, 10]]]);
  return MAKEQ({ cat:"mn-make", key:"make", q:`Write two mixed numbers that add to ${W}. Their bottom numbers have to be different. There is more than one right answer.`, calc:false, why:() => `One way: ${wH(...ex[0])} + ${wH(...ex[1])} = ${W}. The two fraction parts have to make 1, and ${fH(ex[1][1], ex[1][2])} is another way to write ${vH(rat(ex[1][1], ex[1][2]))}.` }, [F(ex[0][0] + ex[0][1] / ex[0][2], { fr:true, al:"The first number", show:wH(...ex[0]) }), F(ex[1][0] + ex[1][1] / ex[1][2], { fr:true, al:"The second number", show:wH(...ex[1]) })], `@0@ + @1@ = ${W}`, ([p, q]) => {
    if(!p.two || !q.two) return { nudge:"Both have to be mixed numbers: a whole number and a fraction." }; const s = p.x + q.x; if(p.fd === q.fd){ return Math.abs(s - W) < 1e-9 ? { nudge:"They do add up. Now change one of them, so that the bottom numbers are different." } : `Those make ${vH(rAdd(rat(p.fn, p.fd), rat(q.fn, q.fd)))}, not ${W}.`; } return Math.abs(s - W) < 1e-9 || `Those make ${vH(rAdd(rat(p.fn, p.fd), rat(q.fn, q.fd)))}, not ${W}.`; });
}
function mnTime(level){
  for(;;){ const a = pick([[2, 1, 4], [3, 1, 2], [2, 1, 3], [3, 1, 4], [2, 1, 6], [3, 1, 3], [2, 1, 2]]), b = pick([[1, 1, 2], [1, 3, 4], [1, 2, 3], [0, 5, 6], [1, 5, 6]]), A = rAdd(Rq(a[0]), rat(a[1], a[2])), B = rAdd(Rq(b[0]), rat(b[1], b[2])), v = rSub(A, B), m = v.v * 60; if(v.v <= .2 || A.d === B.d || frcQ(A).v > frcQ(B).v) continue; const BW = B.v < 1 ? `${vH(B)} of an hour` : `${vH(B)} hours`, Z = pick([`A concert lasts ${vH(A)} hours. It has been going for ${BW}. How many <b>minutes</b> are left?`, `A trip takes ${vH(A)} hours. You have been going for ${BW}. How many <b>minutes</b> are left?`, `A phone is full in ${vH(A)} hours. It has been charging for ${BW}. How many <b>minutes</b> are left?`]);
    return NUMQ({ cat:"mn-prob", key:"time", q:Z, calc:false, why:() => `${j3(vH(A), MINUS, vH(B))} = ${vH(v)} hours. That is ${Math.round(m)} minutes.` }, [Fn(Math.round(m), { unit:"minutes" }, [[v.v, "That is in hours. How many minutes?"], [v.v * 100, "An hour is 60 minutes, not 100."], [m + 60, "Count the hours again."], [B.v * 60, "That is how long it has been going."]])], "@0@"); }
}
const ASNM = [
  ["Take a fraction between 0 and 1 from 3. The answer is a mixed number between 2 and 3.", "a", "Less than 1 comes off, so the answer is between 2 and 3."], ["Add two mixed numbers (both more than 1). The total is more than 2.", "a", "Each has at least 1 whole and a bit more."], ["Add the same amount to both numbers. The gap between them stays the same.", "a", "Both move the same distance, so the gap doesn’t change."], [`From the same number, taking ${FR(3, 4)} away leaves less than taking ${FR(1, 2)} away.`, "a", "Take more away, and less is left."],
  ["Add two fractions that are both less than 1. The total is less than 1.", "s", `${fH(1, 4)} + ${fH(1, 4)} is less than 1, but ${fH(3, 4)} + ${fH(3, 4)} is more.`], ["Add two mixed numbers. The answer is a whole number.", "s", `${wH(1, 1, 2)} + ${wH(1, 1, 2)} = 3, but ${wH(1, 1, 2)} + ${wH(1, 1, 4)} isn’t.`], ["Take one mixed number from a bigger one. The bigger number has the bigger fraction part.", "s", `It does in ${wH(3, 3, 4)} − ${wH(1, 1, 4)}, but not in ${wH(3, 1, 4)} − ${wH(1, 3, 4)}.`], ["Take a mixed number from a whole number. Less than 1 is left.", "s", `${j3(2, MINUS, wH(1, 1, 2))} leaves less than 1, but ${j3(5, MINUS, wH(1, 1, 2))} doesn’t.`],
  ["Add the tops and add the bottoms of two fractions (both more than 0). That is their total.", "n", `The answer is always between the two fractions, so it is less than the bigger one. ${fH(1, 2)} + ${fH(1, 2)} is not ${fH(2, 4)}.`], ["Take a mixed number from a whole number. The answer is a whole number.", "n", "The fraction part that comes off leaves part of a whole behind."], ["Take a fraction (more than 0) from a whole number. More than you started with is left.", "n", "Something came off, so there is less."], ["Move part of one number to the other. The total gets bigger.", "n", "One goes up and the other goes down by the same amount, so the total stays the same."]
];
const mnAsn = level => asnQ({ cat:"mn-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASNM, 3);
function mnLines(level){
  const mq = mxLev(3, "spicy", q => q.kind === "msub" && Math.round(mnVals(q).pb) > Math.round(mnVals(q).pa)), { a, b, L, wa, wb } = mnVals(mq), pa = Math.round(frcQ(a).v * L), pb = Math.round(frcQ(b).v * L), at = rnd(1, 3), T0 = j3(vH(a), MINUS, vH(b));
  let p2 = pa, l1 = [pa, pb]; if(at === 1){ l1 = [frcQ(a).n, pb]; if(l1[0] === pa || l1[0] >= pb) return null; p2 = l1[0]; } const add = at === 2 ? 10 : L; if(at === 2 && L === 10) return null; const c = p2 + add, w3 = at === 3 ? wa - wb : wa - 1 - wb, r = c - pb; if(r <= 0 || at !== 2 && r >= L) return null;
  const L1 = `= ${j3(wH(wa, l1[0], L), MINUS, wH(wb, l1[1], L))}`, L2 = `= ${j3(wa - 1 ? wH(wa - 1, c, L) : fH(c, L), MINUS, wH(wb, pb, L))}`, L3 = `= ${wH(w3, r, L)}`, V = vH(rSub(a, b));
  const why = at === 1 ? `Line 1: ${vH(frcQ(a))} is ${fH(pa, L)}, not ${fH(l1[0], L)}. The top has to be multiplied as well.` : at === 2 ? `Line 2: one whole is ${pN(L, L)}, not 10. So it should be ${wa - 1 ? wH(wa - 1, pa + L, L) : fH(pa + L, L)}.` : `Line 3: only ${wa - 1} ${wa - 1 === 1 ? "whole was" : "wholes were"} left after one was cut up, so the wholes are ${wa - 1} − ${wb} = ${wa - 1 - wb}.`;
  return MC({ cat:"mn-mis", key:"lines", keep:true, right:at - 1, row:true, q:`${pick(PEOPLE)} works out ${T0}. In which line is the first mistake?<span class="claim work"><span class="cl">Line 1: ${L1}</span><span class="cl">Line 2: ${L2}</span><span class="cl">Line 3: ${L3}</span></span>`, opts:["Line 1", "Line 2", "Line 3"], whys:[at === 1 ? null : "Line 1 is right: only the way the parts are written has changed.", at === 2 ? null : at === 1 ? "Line 2 follows from line 1. Look at line 1." : `Line 2 is right: one whole is ${pN(L, L)}.`, at === 3 ? null : `Line 3 follows from line 2. The mistake comes before it.`], why:() => `${why} The answer is ${V}.` });
}
function mnComp(level){
  for(let i = 0; i < 400; i++){ const a = rAdd(Rq(rnd(5, 9)), rat(...frR(3, 6))), w = rnd(1, 3), d = rnd(3, 7), n = rnd(1, d - 1), e = d + rnd(1, 3); if(!prop(n, d) || !prop(n, e)) continue; const b1 = rAdd(Rq(w), rat(n, d)), b2 = rAdd(Rq(w), rat(n, e)), add = half(), op = add ? "+" : MINUS, X1 = j3(vH(a), op, vH(b1)), X2 = j3(vH(a), op, vH(b2)), big = add ? X1 : X2, sm = add ? X2 : X1, sw = half();
    return FORMQ({ cat:"mn-easy", key:"comp", q:`Without working them out: which is bigger, ${sw ? X1 : X2} or ${sw ? X2 : X1}?`, why:() => `${vH(b2)} is less than ${vH(b1)}, because ${partsW(e)} are smaller than ${partsW(d)}. ${add ? "Adding more gives more." : "Taking less away leaves more."} So ${big} is bigger.` }, [rowPick("The bigger one is", [[big], [sm, `Which is less, ${vH(b1)} or ${vH(b2)}? What does that do to the answer?`]]), rowPick("Because", add ? [[`${vH(b1)} is more than ${vH(b2)}, so more is added`], [`${vH(b2)} is more than ${vH(b1)}, so more is added`, `${cap(partsW(e))} are smaller than ${partsW(d)}.`], ["they both start with the same number, so they are equal", "They start the same, but different amounts are added."]] : [[`${vH(b2)} is less than ${vH(b1)}, so less is taken away`], [`${vH(b1)} is less than ${vH(b2)}, so less is taken away`, `${cap(partsW(d))} are bigger than ${partsW(e)}.`], [`${vH(b1)} is more than ${vH(b2)}, so its answer is bigger`, "Taking more away leaves less."]])]); } return null;
}
function mnThree(level){
  for(let i = 0; i < 400; i++){ const R = () => rat(...frR(2, 6)), a = rAdd(Rq(rnd(1, 2)), R()), b = R(), c = R(), L = lcm(lcm(a.d, b.d), c.d); if(new Set([a.d, b.d, c.d]).size < 3 || L > 12) continue; const v = rAdd(rAdd(a, b), c), p = x => Math.round(frcQ(x).v * L);
    return NUMQ({ cat:"mn-add", key:"three", q:"What is the answer?", calc:false, why:() => `Use ${partsW(L)}: ${wH(floQ(a), p(a), L)} + ${fH(p(b), L)} + ${fH(p(c), L)}. The parts make ${fH(p(a) + p(b) + p(c), L)}, so the total is ${vH(v)}.` }, [Fq(v, { slips:[[rat(floQ(a) * (a.d + b.d + c.d) + frcQ(a).n + b.n + c.n, a.d + b.d + c.d), "Don’t add the bottoms. Make the parts the same size first."], [rAdd(a, b), `Add ${vH(c)} as well.`], [rSub(v, Rq(1)), "The parts make another whole. Don’t lose it."]] })], `${vH(a)} + ${vH(b)} + ${vH(c)} = @0@`); } return null;
}
function mnTri(level){
  for(let i = 0; i < 400; i++){ const a = rAdd(Rq(rnd(2, 4)), rat(...frR(2, 4))), b = rAdd(Rq(rnd(2, 4)), rat(...frR(2, 6))), c = rAdd(Rq(rnd(2, 4)), rat(...frR(2, 6))), P = rAdd(rAdd(a, b), c); if(lcm(lcm(a.d, b.d), c.d) > 12 || a.d === b.d || c.v >= a.v + b.v - .3 || a.v >= b.v + c.v - .3 || b.v >= a.v + c.v - .3) continue;
    /* drawn to scale: the third corner from the three sides */
    const u = 250 / Math.max(a.v, b.v, c.v), x = (c.v * c.v + a.v * a.v - b.v * b.v) / (2 * c.v), y = Math.sqrt(a.v * a.v - x * x), A = [70, 24 + y * u], B = [70 + c.v * u, 24 + y * u], C = [70 + x * u, 24], mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ma = mid(A, C), mb = mid(B, C), pic = svgQ(400, 72 + y * u, `<path d="M${[A, B, C].map(p => p.map(f1n).join(" ")).join("L")}z" fill="#eff6ff" stroke="${COLF.a}" stroke-width="3" stroke-linejoin="round"/>` + numG(ma[0] - 34, ma[1] - 6, xq(a), 21) + numG(mb[0] + 36, mb[1] - 6, xq(b), 21) + txG((A[0] + B[0]) / 2, A[1] + 30, "?", 26, "#db2777"), "triP", "A triangle with two sides labelled"), t = rAdd(a, b);
    return NUMQ({ cat:"mn-prob", key:"tri", q:`The perimeter of this triangle is ${vH(P)} cm. How long is the third side?`, pic, calc:false, why:() => `The two sides make ${j3(vH(a), "+", vH(b))} = ${vH(t)} cm. Then ${j3(vH(P), MINUS, vH(t))} = ${vH(c)} cm.` }, [Fq(c, { unit:"cm", slips:[[t, "That is the two sides together. Take it from the perimeter."], [rSub(P, a), "Take the other side away as well."], [rSub(P, b), "Take the other side away as well."], [rAdd(P, t), "The perimeter is all three sides already."], [rAdd(c, Rq(1)), "Count the wholes again."]] })], "@0@"); } return null;
}
/* =====================================================================
   MULTIPLY AND DIVIDE (md) — more or less than you started with, a
   product as an area, how many fit, why dividing by a fraction is
   multiplying by it turned over, estimates, and problems. From How Many
   Fit? NESA dot points 26 to 31 and 33.
   ===================================================================== */
const hmLev = (t, level, ok) => { for(let i = 0; i < 1500; i++){ const q = HM.atLev(t, LVE[level], 1); if(!ok || ok(q)) return q; } return null; };
const mdR = q => HM.derive(Object.assign({ l:"sweet", tab:1 }, q)), isDec = t => /\./.test(String(t)), numT = (r, dec) => dec ? dH(r) : vH(r), exH = (a, op, b) => j3(a, op === "x" ? "×" : "÷", b);
/* a field for an exact value: a decimal in one box, or a fraction in three. plain: a whole number needs only one */
const valF = (v, dec, o, L) => dec || o && o.plain && v.d === 1 ? Fn(v.v, Object.assign({}, o), (L || []).filter(Boolean).map(z => [typeof z[0] === "number" ? z[0] : z[0].v, z[1]])) : Fq(v, Object.assign({ slips:(L || []).filter(Boolean) }, o));

/* ---------- Sweet ---------- */
function mdHalf(level){
  const q = hmLev(1, level === "sweet" ? "sweet" : "mild", z => z.kind === "mul" || z.kind === "div"), R = mdR(q), x = q.kind === "mul", s = q.s, K = nH(q.k), lt = R.k.v < 1, up = x !== lt, X = exH(s, x ? "x" : "d", K);
  return FORMQ({ cat:"md-size", key:"half" + x + lt, q:`Don’t work it out yet: ${X}`, ...hmQ(q, { after:true, view:VIEW.hm }), why:() => x ? `${X} is ${lt ? `only ${K} of ${s}, so it is less` : `all of ${s} and some more, so it is more`}: ${numT(R.p, R.dec)}.` : `${X} asks how many pieces of ${K} fit in ${s}. ${lt ? `Each piece is less than 1, so more than ${s} of them fit` : `Each piece is more than 1, so fewer than ${s} fit`}: ${numT(R.c, R.dec)}.` },
    [rowOrd("The answer is", [[`less than ${s}`, x ? `How much of ${s} is that?` : `How many pieces of ${K} fit in ${s}?`], [`more than ${s}`, x ? `How much of ${s} is that?` : `How many pieces of ${K} fit in ${s}?`]], up ? 1 : 0), rowPick("Because", x ? [[lt ? `it is only part of ${s}` : `it is more than one lot of ${s}`], [lt ? "multiplying always makes it bigger" : "multiplying always makes it smaller", lt ? "Not when you multiply by less than 1." : "Not when you multiply by more than 1."], [lt ? `it is more than one lot of ${s}` : `it is only part of ${s}`, `Is ${K} more than 1, or less?`]] : [[lt ? "the pieces are smaller than 1, so more of them fit" : "the pieces are bigger than 1, so fewer of them fit"], [lt ? "dividing always makes it smaller" : "dividing always makes it bigger", lt ? "Not when you divide by less than 1." : "Not when you divide by more than 1."], [lt ? "the pieces are bigger than 1, so fewer of them fit" : "the pieces are smaller than 1, so more of them fit", `Is ${K} more than 1, or less?`]])]);
}
function mdFitH(level){
  const d = rnd(2, 5), a = rnd(2, d > 3 ? 4 : 6), N = a * d;
  return NUMQ({ cat:"md-fit", key:"fitH", q:`How many ${partsW(d)} fit in ${a}?`, pic:barsQ([{ n:a * d, d:1, W:a, lab:"" }], { h:46, aria:`${a} whole bars` }), same:false, ...hmQ({ kind:"fit", a:String(a), b:`1/${d}`, c:0 }, { start:"cut", stop:"cut", view:VIEW.hm }), calc:false, why:() => `${d} ${partsW(d)} fit in 1, so ${a} × ${d} = ${N} of them fit in ${a}.` }, [Fn(N, { al:"How many fit" }, [[a / d, `That is ${a} ÷ ${d}: sharing ${a} between ${d}. How many small pieces fit?`], [a + d, `${d} fit in <b>each</b> 1.`], [d, `That is how many fit in 1.`]])], `${exH(a, "d", fH(1, d))} = @0@`);
}
function mdRectD(level){
  const a = rnd(2, 9), b = rnd(2, 9), v = rat(a * b, 100), A = `0.${a}`, B = `0.${b}`;
  return FORMQ({ cat:"md-rect", key:"rectD", q:`The big square is 1 by 1, cut into 100 small squares. The blue rectangle is ${A} by ${B}.`, pic:rectQ({ da:10, db:10, na:a, nb:b, u:205, lab:[DN(A), DN(B)] }), same:false, ...hmQ({ kind:"rect", a:A, b:B, dec:true }, { start:"whole", stop:"count", view:VIEW.hm }), why:() => `${a} rows of ${b} is ${a * b} small squares. Each one is a hundredth, so ${j3(A, "×", B)} = ${dH(v)}.` },
    [rowF("Small squares that are blue", Fn(a * b, {}, [[a + b, `It is ${a} rows <b>of</b> ${b}.`], [100 - a * b, "Those are the ones that aren’t blue."]])), rowF(`${j3(A, "×", B)}`, Fn(v.v, { al:`${A} times ${B}` }, [[a * b / 10, `Each small square is a <b>hundredth</b>, not a tenth.`], [a * b, "Each small square is a hundredth of the whole."], [(a + b) / 10, "That is adding. The area is rows times columns."], [a * b / 1000, "There are 100 small squares in the whole, not 1000."]]))]);
}
function mdRectF(level){
  const [a, b, c, d] = (() => { for(;;){ const x = frR(2, level === "sweet" ? 4 : 6), y = frR(3, level === "sweet" ? 5 : 6); if(x[1] !== y[1] || level !== "sweet") return [...x, ...y]; } })(), v = rat(a * c, b * d);
  return NUMQ({ cat:"md-rect", key:"rectF", q:`What fraction of the square is blue?`, pic:rectQ({ da:b, db:d, na:a, nb:c, u:200, lab:[FN(a, b), FN(c, d)] }), ...hmQ({ kind:"rect", a:`${a}/${b}`, b:`${c}/${d}`, dec:false }, { start:"whole", stop:"count", view:VIEW.hm }), same:false, calc:false, why:() => `The whole square is ${b} rows of ${d}: ${b * d} parts. ${a} ${a === 1 ? "row" : "rows"} of ${c} ${a === 1 ? "is" : "are"} blue: ${a * c} ${a * c === 1 ? "part" : "parts"}. So ${j3(fH(a, b), "×", fH(c, d))} = ${fH(a * c, b * d)}${v.d !== b * d ? ` = ${vH(v)}` : ""}.` },
    [Fq(v, { slips:[[rat(a + c, b + d), "The rows and the columns multiply."], [rat(a * c, b + d), `Count all the parts: ${b} rows of ${d}.`], [rat(a * c, b * d - a * c), "Count all of the parts for the bottom number, blue or not."], [rAdd(rat(a, b), rat(c, d)), "That is adding. Count the blue parts."]] })], `${j3(fH(a, b), "×", fH(c, d))} = @0@`);
}
function mdRows(level){
  const w = rnd(2, 4), [n, d] = frR(3, level === "sweet" ? 5 : 8), N = w * n, v = rat(N, d); if(N === d || N % d === 0 && level !== "sweet") return null;
  return NUMQ({ cat:"md-mul", key:"rows", q:"What is the answer?", pic:barsQ(upTo(w).map(() => ({ n, d })), { h:26, gap:9, aria:`${w} bars, each with ${n} of ${d} parts shaded` }), ...hmQ({ kind:"rect", a:String(w), b:`${n}/${d}`, dec:false }, { start:"whole", stop:"count", view:VIEW.hm }), calc:false, why:() => `${w} lots of ${pN(n, d)} are ${pN(N, d)}: ${fH(N, d)}${N > d ? ` = ${vH(v)}` : ""}.` },
    [Fq(v, { slips:[[rat(N, w * d), `The parts are still ${partsW(d)}. Only the number of them changes.`], [rAdd(Rq(w), rat(n, d)), `That is ${w} + ${n}/${d}.`], [rat(n, w * d), `That is ${n}/${d} shared between ${w}.`], [rat(w + n, d), `${w} lots <b>of</b> ${n}.`]] })], `${w} × ${fH(n, d)} = @0@`);
}
function mdFit(level){
  const q = hmLev(3, level, z => true), R = mdR(Object.assign({}, q, { tab:3 })), a = nH(q.a), b = nH(q.b), dec = R.dec, V = numT(R.v, dec), whole = R.r === 0, C = HM.FITC[q.c];
  const S = [[rDiv(R.B.q, R.A.q), "That is the other way round. How many of the second one fit in the first?"], [rMul(R.A.q, R.B.q), "That is multiplying."]]; if(!whole && R.w) S.unshift([rAdd(Rq(R.w), rat(R.r, R.L)), `${pN(R.r, R.L)} ${isA(R.r)} left over. But how much of a <b>piece</b> is that? A piece is ${pN(R.M, R.L)}.`], [Rq(R.w), `${R.w} whole ones fit, and there is some left. What part of another one is it?`]);
  return NUMQ({ cat:"md-fit", key:"fit" + dec + whole, q:C.q(a, b), ...hmQ(q, { start:"cut", stop:"cut", help:lowL(level) ? ["cut"] : null, view:VIEW.hm }), calc:dec, why:() => `Count both in the same parts: ${a} is ${pN(R.N, R.L)}, and ${b} is ${pN(R.M, R.L)}. ${R.N} ÷ ${R.M} = ${dec ? V : `${whole ? V : `${fH(R.N, R.M)}${plainM(V) === plainM(fH(R.N, R.M)) ? "" : ` = ${V}`}`}`}${whole || !R.w ? "" : `: ${R.w} whole ${R.w === 1 ? "one" : "ones"}, and ${numT(rat(R.r, R.M), dec)} of another`}.` }, [valF(R.v, dec, { al:"The answer", plain:level === "sweet" }, S)], `${exH(a, "d", b)} = @0@`);
}
function mdTank(level){
  const q = hmLev(4, level, z => z.kind === "tank"), R = mdR(Object.assign({}, q, { tab:4 })), C = HM.TANK[q.c], { n, d } = q, dec = R.dec, fx = nmH(R.fx), m = nH(q.m), one = numT(R.one, dec), V = numT(R.v, dec), imp = n > d, T = imp ? { tank:`${fx} full tanks hold ${m} L.`, trip:`${fx} trips take ${m} min.`, roll:`${fx} rolls of tape are ${m} m long.`, bag:`${fx} full bags have a mass of ${m} kg.` }[C.x] : { tank:`${fx} of a full tank is ${m} L.`, trip:`${fx} of a trip takes ${m} min.`, roll:`${fx} of a roll of tape is ${m} m long.`, bag:`${fx} of a full bag of rice is ${m} kg.` }[C.x], ask = { tank:"How much does a full tank hold?", trip:"How long does the whole trip take?", roll:"How long is a full roll?", bag:"What is the mass of a full bag?" }[C.x];
  const S = [[rMul(R.m, R.f), imp ? `${m} is more than one ${C.x}, so one is less than ${m}.` : `${m} ${C.u} is only part of it. The whole ${C.x} is more.`], [R.one, `That is ${pN(1, d)}. How much is ${pN(d, d)}?`], [rDiv(R.m, Rq(d)), `${m} ${C.u} is ${n} ${partN(d, n)}, so share it between ${n}.`], [rMul(R.m, Rq(d)), n > 1 ? `${m} ${C.u} is ${n} ${partN(d, n)}, not one. Find one first.` : ""]].filter(z => z[1]);
  const why = () => `${n > 1 ? `${pN(n, d)} ${isA(2)} ${m} ${C.u}, so one ${partN(d, 1)} is ${m} ÷ ${n} = ${one} ${C.u}. ` : ""}${cap(pN(d, d))} make the whole ${C.x}: ${d} × ${one} = ${V} ${C.u}.`;
  if(level === "mild" && n > 1) return FORMQ({ cat:"md-recip", key:"tank", q:`${T} ${ask}`, ...hmQ(q, { start:"one", stop:"one", view:VIEW.hm }), why }, [rowF(`One ${partN(d, 1)} is`, valF(R.one, dec, { unit:C.u, plain:R.v.d === 1 }, [[rDiv(R.m, Rq(d)), `${m} ${C.u} is ${n} of the parts, so share it between ${n}.`]])), rowF("All of it is", valF(R.v, dec, { unit:C.u, plain:R.one.d === 1 }, S))]);
  return NUMQ({ cat:"md-recip", key:"tank", q:`${T} ${ask}`, ...hmQ(q, { start:n > 1 ? "one" : "all", stop:n > 1 ? "one" : "all", view:VIEW.hm }), calc:false, why }, [valF(R.v, dec, { unit:C.u, al:"The answer", plain:lowL(level) }, S)], "@0@");
}
function mdDrag(level){
  const a = rnd(2, 9), b = (() => { for(;;){ const x = rnd(2, 9); if(x !== a) return x; } })(), v = rat(a * b, 100);
  return BDQ({ cat:"md-rect", key:"drag", q:`The big square is 1 by 1. Drag the corner to show 0.${a} × 0.${b}.`, why:() => `The rectangle is 0.${a} by 0.${b}: ${a} rows of ${b} small squares. That is ${a * b} hundredths, so 0.${a} × 0.${b} = ${dH(v)}.` }, { mode:"rect", da:10, db:10, H:1, V:1, R0:[1, 1], sol:[a, b], chk:(x, y) => x === a && y === b || x === b && y === a || (x * y === a * b ? { nudge:`That has the same area. Now make the sides 0.${a} and 0.${b}.` } : `Yours is ${dH(rat(x, 10))} by ${dH(rat(y, 10))}. Each small square is 0.1 along the side.`) });
}
function mdSort(level){
  const s = level === "sweet" ? pick([10, 20, 12, 30]) : pick([50, 36, 24, 80]), P = level === "sweet" ? { xl:["1/2", "0.9", "1/4", "0.5"], xm:["1.5", "2", "1 1/2", "1.1"], dl:["2", "4", "5"], dm:["1/2", "1/4", "0.5"] } : { xl:["0.98", "2/3", "0.05", "7/8"], xm:["1.02", "5/4", "1 1/3", "1.6"], dl:["1.25", "4/3", "2.5"], dm:["0.8", "3/4", "0.1", "0.95"] }, L = [["x", pick(P.xl), "l"], ["x", pick(P.xm), "m"], ["d", pick(P.dl), "l"], ["d", pick(P.dm), "m"]];
  return SORTQ({ cat:"md-size", key:"sort", q:`Is each answer less than ${s}, or more than ${s}? You don’t need to work them out.`, nudge:"Compare the second number with 1. Then think: part of it, or how many fit?", why:() => `Multiply by less than 1, and it gets smaller. Divide by less than 1, and it gets bigger: more small pieces fit. With numbers bigger than 1, it is the other way round.` }, L.map(([o, k, a]) => [exH(s, o, nH(k)), a]), [["l", "Less"], ["m", "More"]]);
}
function mdProb(level){
  const q = hmLev(5, level, z => z.kind === "prob" && z.f !== "f"), R = mdR(Object.assign({}, q, { tab:5 })), op = R.op, mny = (x, m) => m && !isInt(x.v) ? x.v.toFixed(2) : numT(x, R.dec), $r = R.C.rU === "$", a = mny(R.a, $r), b = mny(R.b, $r && R.f === "q"), V = R.wd(R.v, R.vU), other = op === "x" ? R.a.v / R.b.v : R.a.v * R.b.v, u = R.vU === "$" ? {} : { unit:R.vU }, field = R.dec || level === "sweet" && R.v.d === 1 ? Fn(R.v.v, Object.assign({ al:"The answer" }, u, R.vU === "$" ? { pre:"$" } : {}), [[other, "That is the other calculation. Is the answer about the right size?"], [R.v.v * 10, "Look at the size: it is ten times too big."], [R.v.v / 10, "Look at the size: it is ten times too small."]]) : Fq(R.v, Object.assign({ slips:[[op === "x" ? rDiv(R.a, R.b) : rMul(R.a, R.b), "That is the other calculation. Is the answer about the right size?"]] }, u));
  if(op === "x" && sameQ(rAdd(R.a, R.b), R.v)) return null;      // 1 1/2 + 3 is 1 1/2 × 3: adding would look right
  const X = [exH(a, op, b), exH(a, op === "x" ? "d" : "x", b), op === "d" ? exH(b, "d", a) : null];
  return FORMQ({ cat:"md-prob", key:"prob" + q.c + R.f, calc:R.dec, q:R.txt, ...hmQ(q, { start:"op", stop:"op", after:level !== "sweet" && level !== "mild", view:VIEW.hm }), why:() => `${X[0]} = ${mny(R.v, R.vU === "$")}, so it is ${V}. ${op === "x" ? R.b.v < 1 ? `${b} is less than 1, so the answer is less than ${a}.` : "" : R.b.v < 1 ? `${b} is less than 1, so the answer is more than ${a}.` : ""}` },
    [rowPick("Which calculation?", [[X[0]], [X[1], op === "x" ? "Dividing asks how many fit, or shares it out." : `${R.f === "q" ? "How many of them fit in the total?" : "You know the total. What is one of them?"}`], X[2] ? [X[2], "The total goes first."] : [j3(a, "+", b), "Those two numbers measure different things, so they can’t be added."]]), rowF(R.vU === "$" ? "The answer, in dollars" : "The answer", field)]);
}

/* ---------- Mild ---------- */
function mdWhich(level){
  const q = Object.assign({}, HM.atLev(1, "med", 1)), up = half(), L = up ? q.A : q.B, s = nmH(mdR(q).S), E1 = z => exH(s, z[0], nH(z[1])), W = z => { const k = qOf(z[1]).v, Z = nH(z[1]); return z[0] === "x" ? k < 1 ? `${Z} is less than 1, so that is only part of ${s}: it is less.` : `${Z} is more than 1, so that is more than one lot of ${s}: it is more.` : k < 1 ? `${Z} is less than 1, so more than ${s} pieces fit: it is more.` : `${Z} is more than 1, so fewer than ${s} pieces fit: it is less.`; };
  return CH({ cat:"md-size", key:"which" + up, q:`Which one is <b>${up ? "more" : "less"}</b> than ${s}? You don’t need to work them out.`, ...hmQ(q, { after:true, view:VIEW.hm }), why:() => W(L[0]) }, L.map((z, i) => [E1(z), i ? W(z) : null]));
}
function mdPoint(level){
  const a = rnd(3, 9), b = rnd(3, 9), P = a * b, k = pick([[1, 1], [1, 1], [0, 1], [2, 0], [1, 0], [2, 1]]), f = (x, p) => (x / Math.pow(10, p)).toFixed(p), A = f(a, k[0]), B = f(b, k[1]), p = k[0] + k[1], v = P / Math.pow(10, p), est = k[0] === 1 && k[1] === 1;
  return NUMQ({ cat:"md-mul", key:"point", q:`You know that ${a} × ${b} = ${P}. Use it to find this one.`, ...(est ? hmQ({ kind:"rect", a:A, b:B, dec:true }, { start:"whole", stop:"whole", view:VIEW.hm }) : {}), calc:false, why:() => `${est ? `Tenths of tenths are hundredths: ${P} hundredths is ${vs(v, 4)}.` : k[0] === 2 && k[1] ? `Hundredths times tenths are thousandths: ${P} thousandths is ${vs(v, 4)}.` : `${P} ${k[0] === 2 ? "hundredths" : "tenths"} is ${vs(v, 4)}.`}${k[0] ? ` It is less than ${B}, because ${A} is less than 1.` : ` It is less than ${A}, because ${B} is less than 1.`}` },
    [Fn(r6(v), { al:"The answer" }, [[P / Math.pow(10, p - 1), est ? "Tenths of tenths are hundredths, not tenths. Is it less than each number?" : "Look at the size again. How small are the parts?"], [P, `That is ${a} × ${b}. These numbers are smaller, so the answer is smaller too.`], [P / Math.pow(10, p + 1), "That is ten times too small."], [+A + +B, "That is adding."]])], `${j3(A, "×", B)} = @0@`);
}
function mdMulF(level){
  const [a, b] = frR(3, 7), [c, d] = frR(3, 7), v = rat(a * c, b * d);
  return NUMQ({ cat:"md-mul", key:"mulF", q:`What is ${fH(a, b)} of ${fH(c, d)}?`, ...hmQ({ kind:"rect", a:`${a}/${b}`, b:`${c}/${d}`, dec:false }, { start:"whole", stop:"whole", view:VIEW.hm }), calc:false, why:() => `${fH(a, b)} <b>of</b> ${fH(c, d)} is ${j3(fH(a, b), "×", fH(c, d))}. Multiply the tops and multiply the bottoms: ${fH(a * c, b * d)}${v.d !== b * d ? ` = ${vH(v)}` : ""}. It is less than ${fH(c, d)}, because it is only part of it.` },
    [Fq(v, { slips:[[rat(a + c, b + d), "“Of” means multiply."], [rat(a * d, b * c), "Don’t turn one over. That is for dividing."], [rAdd(rat(a, b), rat(c, d)), "“Of” means multiply, not add."], b === d ? [rat(a * c, b), "Multiply the bottoms as well: the parts are parts of parts."] : null] })], `${j3(fH(a, b), "×", fH(c, d))} = @0@`);
}
function mdMulM(level){
  const w = rnd(2, 5), k = rnd(1, 3), [n, d] = frR(2, 5), b = rAdd(Rq(k), rat(n, d)), v = rMul(Rq(w), b);
  return NUMQ({ cat:"md-mul", key:"mulM", q:"What is the answer?", ...(w <= 3 && k <= 2 ? hmQ({ kind:"rect", a:String(w), b:`${k} ${n}/${d}`, dec:false }, { start:"est", stop:"pcs", view:VIEW.hm }) : {}), calc:false, why:() => `${w} × ${k} = ${w * k}, and ${w} × ${fH(n, d)} = ${fH(w * n, d)}${w * n >= d ? ` = ${vH(rat(w * n, d))}` : ""}. Together that is ${vH(v)}.` },
    [Fq(v, { slips:[[rAdd(Rq(w * k), rat(n, d)), `Multiply the ${n}/${d} as well: there are ${w} lots of it.`], [rAdd(Rq(k), rat(w * n, d)), `Multiply the ${k} as well: there are ${w} lots of it.`], [rAdd(Rq(w * k), rat(w * n, w * d)), `The parts are still ${partsW(d)}. ${w} lots of ${pN(n, d)} are ${pN(w * n, d)}.`], [rAdd(Rq(w), b), "That is adding."]] })], `${w} × ${vH(b)} = @0@`);
}
function mdFitD(level){
  const q = hmLev(3, level, z => isDec(z.a + z.b) && mdR(Object.assign({}, z, { tab:3 })).r === 0), R = mdR(Object.assign({}, q, { tab:3 })), P2 = partsW(R.L), a = nH(q.a), b = nH(q.b);
  return FORMQ({ cat:"md-fit", key:"fitD", q:`${exH(a, "d", b)}: count both in ${P2}.`, ...hmQ(q, { start:"cut", stop:"cut", view:VIEW.hm }), why:() => `${a} is ${pN(R.N, R.L)}, and ${b} is ${pN(R.M, R.L)}. ${R.N} ÷ ${R.M} = ${R.w}, so ${exH(a, "d", b)} = ${R.w}.` },
    [rowF(`${a} is how many ${P2}?`, Fn(R.N, {}, [[R.N / 10, `${pN(R.L, R.L)} make 1.`], [R.N * 10, `${pN(R.L, R.L)} make 1.`]])), rowF(`${b} is how many ${P2}?`, Fn(R.M, {}, [[R.M * 10, `${pN(R.L, R.L)} make 1.`]])), rowF(`So ${exH(a, "d", b)}`, Fn(R.w, {}, [[R.w / 10, "Both are counted in the same parts now, so just divide the counts."], [R.w * 10, "Both are counted in the same parts now, so just divide the counts."], [r6(R.A.q.v * R.B.q.v), "That is multiplying."]]))]);
}
function mdRecip(level){
  const lo = level === "mild", [n, d] = lo ? frR(2, 6, (n, d) => n === 1 || half()) : frR(3, 9, n => n > 1), a = rnd(2, 6), rc = rat(d, n), v = rMul(Rq(a), rc);
  return FORMQ({ cat:"md-recip", key:"recip", q:`${exH(a, "d", fH(n, d))}`, ...hmQ({ kind:"one", n, d, a }, { start:"in1", stop:"in1", view:VIEW.hm }), why:() => `${n === 1 ? `${d} ${partsW(d)}` : `${fH(d, n)}${d % n ? ` = ${vH(rc)}` : ""} pieces of ${fH(n, d)}`} fit in 1. So ${a} times as many fit in ${a}: ${a} × ${vH(rc)} = ${vH(v)}. Dividing by ${fH(n, d)} is the same as multiplying by ${n === 1 ? d : fH(d, n)}.` },
    [rowF(`How many times does ${fH(n, d)} fit in 1?`, Fq(rc, { slips:[[rat(n, d), `${fH(n, d)} is less than 1, so it fits more than once.`], [Rq(d), n > 1 ? `${d} ${partsW(d)} fit in 1. But each piece is ${pN(n, d)}.` : ""], [rat(d - n, d), "That is what is left over. How much of another piece is it?"], [rAdd(Rq(1), rat(d - n, d)), `${pN(d - n, d)} ${isA(d - n)} left over. A whole piece is ${pN(n, d)}, so what part of a piece is that?`]].filter(z => z[1]) })), rowF(`So ${exH(a, "d", fH(n, d))}`, Fq(v, { slips:[[rMul(Rq(a), rat(n, d)), "That is multiplying. Pieces less than 1 long: more of them fit."], [rat(n, a * d), "That is the other way round."], [rAdd(Rq(a), rc), `That many fit in <b>each</b> 1. There are ${a} of them.`]] }))]);
}
function mdEst(level){
  for(let i = 0; i < 400; i++){ const x = half() || level === "mild" && Math.random() < .3, a = x ? rnd(21, 98) + pick([.8, .9, .1, .2]) : 0, b = pick([4.9, 5.1, 9.8, 2.1, 3.9, 0.48, 0.52, 0.9, 1.9, 19.7, 6.1, 0.21]); let A, B = b, op = "x", ea, eb = b < .3 ? .2 : b < .6 ? .5 : b < 1 ? 1 : Math.round(b); if(x){ A = r6(a); ea = Math.round(a / 10) * 10; } else { op = "d"; eb = b < .3 ? .2 : b < .6 ? .5 : b < 1 ? 1 : Math.round(b); const k = pick([20, 30, 40, 50, 60, 80]); ea = r6(k * eb); A = r6(ea * (1 + pick([-1, 1]) * .02)); A = ea < 20 ? r6(Math.round(A * 10) / 10) : r6(Math.round(A * 10) / 10); if(A === ea || A < 4) continue; }
    const E = r6(op === "x" ? ea * eb : ea / eb), v = op === "x" ? A * B : A / B; if(!isInt(E) || E < 5 || Math.abs(v / E - 1) > .16) continue; const L = [E * 10, E / 10, op === "x" ? ea / eb : ea * eb].filter(z => Math.abs(z / E - 1) > .5 && z < 1e5);
    return CH({ cat:"md-est", key:"est" + op, q:`About how much is ${exH(vs(A), op, vs(B))}?`, why:() => `Use numbers that are close and easy: ${exH(vs(ea), op, vs(eb))} = ${vs(E)}.` }, [[`about ${vs(E)}`], [`about ${vs(L[0])}`, `Too big. Try ${exH(vs(ea), op, vs(eb))}.`], [`about ${vs(L[1])}`, `Too small. Try ${exH(vs(ea), op, vs(eb))}.`], L[2] != null ? [`about ${vs(r6(L[2]))}`, op === "x" ? "That is close to dividing." : "That is close to multiplying."] : null], 4); } return null;
}

/* ---------- Medium ---------- */
function mdPieces(level){
  const q = hmLev(2, level, z => { const R = mdR(Object.assign({}, z, { tab:2 })); return R.np === 4; }), R = mdR(Object.assign({}, q, { tab:2 })), dec = R.dec, a = nH(q.a), b = nH(q.b), H = r => numT(r, dec), z = R.P[3], d1 = rAdd(R.P[0].v, z.v), V = H(R.v);
  const S = [[d1, `That is only two of the pieces: ${exH(H(R.P[0].a), "x", H(R.P[0].b))} and ${exH(H(z.a), "x", H(z.b))}. There are four.`], [rAdd(rAdd(R.P[0].v, R.P[1].v), R.P[2].v), "The smallest piece is missing."], [rAdd(R.A.q, R.B.q), "That is adding the sides. An area multiplies them."], dec ? [rMul(R.v, Rq(10)), "That is ten times too big. Compare it with the whole numbers on each side."] : null].filter(Boolean);
  return FORMQ({ cat:"md-rect", key:"pieces" + dec, q:`${exH(a, "x", b)} is the area of this rectangle, cut at the whole numbers.`, pic:rectQ({ da:R.da, db:R.db, na:R.na, nb:R.nb, bare:true, u:Math.min(120, 330 / Math.ceil(R.B.q.v), 210 / Math.ceil(R.A.q.v)), lab:[R.A, R.B], hot:[floQ(R.A.q) * R.da, floQ(R.B.q) * R.db] }), same:false, sideBy:true, ...hmQ(q, { start:"est", stop:"pcs", after:level === "spicy", view:VIEW.hm }), calc:false, why:() => `The pink piece is ${exH(H(z.a), "x", H(z.b))} = ${H(z.v)}. All four: ${R.P.map(p => H(p.v)).join(" + ")} = ${V}.` },
    [rowF("The pink piece", valF(z.v, dec, {}, [[rAdd(z.a, z.b), "That adds its sides. An area multiplies them."], dec ? [rMul(z.v, Rq(10)), "Tenths of tenths are <b>hundredths</b>."] : null, [Rq(1), "Its sides are less than 1."]])), rowF("The whole rectangle", valF(R.v, dec, {}, S))]);
}
function mdOne(level){
  const q = hmLev(4, level, z => z.kind === "one"), { n, d, a } = q, v = rat(a * d, n);
  return NUMQ({ cat:"md-recip", key:"one", q:"What is the answer?", ...hmQ(q, { start:"in1", stop:"in1", view:VIEW.hm }), calc:false, why:() => `${fH(d, n)} pieces of ${fH(n, d)} fit in 1, so ${a} × ${fH(d, n)} = ${fH(a * d, n)}${a * d % n ? "" : ` = ${vH(v)}`} fit in ${a}.${a * d % n && a * d > n ? ` That is ${vH(v)}.` : ""}` }, [Fq(v, { slips:[[rat(a * n, d), `That is ${a} × ${n}/${d}. The pieces are less than 1, so more than ${a} of them fit.`], [rat(n, a * d), "That is the other way round."], [rat(a * n, 1), "Divide as well: how many fit in 1?"], [rat(d, a * n), `Turn over the number you divide by, not ${a}.`]] })], `${exH(a, "d", fH(n, d))} = @0@`);
}
function mdTrust(level){
  const q = hmLev(5, level, z => z.kind === "trust"), R = mdR(Object.assign({}, q, { tab:5 })), op = q.op === "x" ? "x" : "d", X = exH(q.a, op, q.b), sh = vs(r6(R.sh.v), 6), ok = q.sl === 1, E = R.E, eH = v => vs(r6(v), 4), e = E.e.v, up = R.sh.v > R.v.v, ex = R.v.v, L = [[`about ${eH(e)}`], [`about ${eH(e * 10)}`, `Too big. ${exH(numT(E.a, true), op, numT(E.b, true))} is ${eH(e)}.`], [`about ${eH(e / 10)}`, `Too small. ${exH(numT(E.a, true), op, numT(E.b, true))} is ${eH(e)}.`]];
  return FORMQ({ cat:"md-est", key:"trust" + op + q.sl, q:`${pick(PEOPLE)} types ${X}. The calculator shows this. ${calcScr(X, sh)}`, ...hmQ(q, { after:true, view:VIEW.hm }), why:() => `${exH(numT(E.a, true), op, numT(E.b, true))} = ${eH(e)}, so the answer should be about ${eH(e)}. ${ok ? `${sh} is about right.` : `${sh} is ten times too ${up ? "big" : "small"}, so a decimal point went in the wrong place. ${X} = ${vs(r6(ex), 6)}.`}` },
    [rowPick("How big should it be?", L), rowOrd("So the number on the screen is", [["much too small", `Compare ${sh} with your estimate.`], ["about right", `Compare ${sh} with your estimate.`], ["much too big", `Compare ${sh} with your estimate.`]], ok ? 1 : up ? 2 : 0)]);
}
function mdCalc(level){
  for(let i = 0; i < 400; i++){ const op = pick(["x", "d"]), a = rnd(112, 986) / 10, b = pick([rnd(12, 95) / 100, rnd(105, 290) / 100]), v = op === "x" ? a * b : a / b, dp = 2, R2 = rd(v, dp); if(isInt(a) || Math.abs(b - 1) < .06 || isInt(r6(v * 10)) || Math.abs(v * 100 - Math.floor(v * 100) - .5) < .02) continue; const up = v > a, X = exH(vs(a), op, vs(b));
    return FORMQ({ cat:"md-est", key:"calc" + op + (b < 1), calc:true, q:`${X}`, why:() => `${vs(b)} is ${b < 1 ? "less" : "more"} than 1, so ${op === "x" ? "multiplying" : "dividing"} by it makes ${vs(a)} ${up ? "bigger" : "smaller"}. The calculator shows ${vs(r6(v), 5)}${isInt(r6(v * 1e5)) ? "" : "…"}${eqv(v, R2) ? "." : `, which is about ${vs(R2, 2)}.`}` }, [rowOrd(`First: will it be more or less than ${vs(a)}?`, [["less", `${vs(b)} is ${b < 1 ? "less" : "more"} than 1. ${op === "x" ? "Is that part of it, or more than one lot?" : "Are the pieces smaller than 1, or bigger?"}`], ["more", `${vs(b)} is ${b < 1 ? "less" : "more"} than 1. ${op === "x" ? "Is that part of it, or more than one lot?" : "Are the pieces smaller than 1, or bigger?"}`]], up ? 1 : 0), rowF("Then use the calculator: to 2 decimal places", Fn(R2, { dp:2, al:"To 2 decimal places" }, [[rd(op === "x" ? a / b : a * b, 2), "That is the other operation."]]))]); } return null;
}
const MDMIS = {
  tenth:() => { const a = rnd(2, 9), b = rnd(2, 9); if(a * b < 10) return null; const s = vs(a * b / 10); return { q:`0.${a} × 0.${b} = ${s}, because ${a} × ${b} = ${a * b}.`, L:[[`Tenths of tenths are hundredths, so it is ${vs(a * b / 100)}`], [`${a} × ${b} is not ${a * b}`, "That part is right."], ["You can’t multiply two decimals", "You can. It is the area of a rectangle."]], w:`${s} is more than 0.${a} and 0.${b}. But 0.${a} <b>of</b> 0.${b} has to be less than 0.${b}. ${a * b} hundredths is ${vs(a * b / 100)}.` }; },
  small:() => { const s = pick([6, 8, 10, 12]), k = pick(["1/2", "1/4", "0.5", "0.2"]), K = nH(k), v = rDiv(Rq(s), qOf(k)); return { q:`${exH(s, "d", K)} has to be less than ${s}, because dividing makes things smaller.`, L:[[`The pieces are smaller than 1, so more than ${s} of them fit`], [`It is equal to ${s}, because ${K} is close to 1`, `How many pieces of ${K} fit in 1?`], ["Dividing makes things smaller only with even numbers", "It depends on whether you divide by more or less than 1."]], w:`${numT(v)} pieces of ${K} fit in ${s}. Dividing by less than 1 makes the answer bigger.` }; },
  halve:() => { const s = pick([6, 8, 10, 14]); return { q:`${exH(s, "d", fH(1, 2))} = ${s / 2}.`, L:[[`That is half of ${s}. The question asks how many halves fit in ${s}`], [`It should be ${s}${fH(1, 2)}`, `That is ${s} + ${fH(1, 2)}.`], ["You can’t divide by a fraction", "You can: count how many of them fit."]], w:`${s / 2} is ${s} ÷ 2. But ${2 * s} halves fit in ${s}, so ${exH(s, "d", fH(1, 2))} = ${2 * s}.` }; },
  left:() => { const q = hmLev(3, "medium", z => { const R = mdR(Object.assign({}, z, { tab:3 })); return !R.dec && R.r && R.w; }), R = mdR(Object.assign({}, q, { tab:3 })), a = nH(q.a), b = nH(q.b), t = wH(R.w, R.r, R.L); return { q:`${exH(a, "d", b)} = ${t}, because ${R.w} fit and ${pN(R.r, R.L)} ${isA(R.r)} left.`, L:[[`What is left is ${pN(R.r, R.L)} of 1. But it is ${fH(R.r, R.M)} of a piece`], ["What is left over should be thrown away", "The question asks how many fit, and part of one counts."], [`More than ${R.w} whole pieces fit`, `${R.w + 1} pieces would need ${pN((R.w + 1) * R.M, R.L)}. There ${isA(R.N)} only ${R.N}.`]], w:`The answer counts pieces. A piece is ${pN(R.M, R.L)}, and ${pN(R.r, R.L)} ${isA(R.r)} left: ${fH(R.r, R.M)} of a piece. So the answer is ${vH(R.v)}.` }; },
  parts:() => { const a = rnd(1, 3), b = rnd(1, 3), [n, d] = frR(2, 4), [m, e] = frR(2, 5), v = rMul(rAdd(Rq(a), rat(n, d)), rAdd(Rq(b), rat(m, e))); return { q:`${j3(wH(a, n, d), "×", wH(b, m, e))} = ${wH(a * b, n * m, d * e)}. I multiplied the wholes, and then the fractions.`, L:[[`Two of the four pieces were left out: ${j3(a, "×", fH(m, e))} and ${j3(fH(n, d), "×", b)}`], ["The wholes should be added, not multiplied", "An area multiplies its sides."], [`${j3(fH(n, d), "×", fH(m, e))} is not ${fH(n * m, d * e)}`, "It is. That piece is right."]], w:`Draw the rectangle and cut it at the whole numbers: there are four pieces. The answer is ${vH(v)}.` }; },
  first:() => { const [n, d] = frR(3, 6, n => n > 1), a = rnd(2, 5); return { q:`${exH(a, "d", fH(n, d))} = ${j3(FR(1, a), "×", fH(n, d))}.`, L:[[`The wrong number was turned over. It should be ${fH(n, d)}`], ["Both numbers should be turned over", "Only the number that you divide by."], ["Nothing should be turned over", `Dividing by ${fH(n, d)} is the same as multiplying by ${fH(d, n)}.`]], w:`${fH(d, n)} pieces of ${fH(n, d)} fit in 1, so ${exH(a, "d", fH(n, d))} = ${j3(a, "×", fH(d, n))} = ${vH(rat(a * d, n))}.` }; },
  line:() => { const a = pick(["2.5", "1.5", "3.5", "4.5"]), b = pick(["0.5", "0.25"]), c = +a / +b; return { q:`${exH(a, "d", b)} = ${vs(c / 10)}, because decimals make the answer smaller.`, L:[[`Dividing by ${b} asks how many pieces of ${b} fit, and there are more than ${a}`], ["The decimal point should be left out", `Both numbers can be made 10 or 100 times bigger. That gives ${vs(c)}.`], [`It should be ${vs(+a * +b)}`, "That is multiplying."]], w:`${vs(1 / +b)} pieces of ${b} fit in 1, so ${a} × ${vs(1 / +b)} = ${vs(c)} fit in ${a}.` }; }
};
const mdMis = misQ("md-mis", MDMIS, { mild:["tenth", "small", "halve"], medium:["left", "left", "parts", "small", "tenth", "first"], spicy:["left", "parts", "first", "line"] });
function mdSame(level){
  const s = pick([6, 12, 18, 24, 30]), [k, m, w] = pick([["0.25", "4", "four"], ["0.5", "2", "two"], ["0.1", "10", "ten"], ["0.2", "5", "five"], ["0.01", "100", "100"], ["1/3", "3", "three"], ["1/8", "8", "eight"]]), K = nH(k), dv = half();
  return CH({ cat:"md-size", key:"same" + dv, q:`Which one is the same as ${exH(s, dv ? "d" : "x", K)}?`, why:() => dv ? `${cap(w)} pieces of ${K} fit in every 1, so ${m} times ${s} of them fit in ${s}.` : `${K} is one of ${m} equal parts of 1. So ${K} of ${s} is ${s} shared between ${m}.` }, dv ? [[exH(s, "x", m)], [exH(s, "x", K), `That is less than ${s}. Dividing by ${K} makes more.`], [exH(s, "d", m), `That is less than ${s}. Dividing by ${K} makes more.`]] : [[exH(s, "d", m)], [exH(s, "d", K), `That is more than ${s}. Multiplying by ${K} makes less.`], [exH(s, "x", m), `That is more than ${s}. Multiplying by ${K} makes less.`]]);
}
function mdArea(level){
  const P = pick([12, 18, 24, 36, 16, 40, 30, 48, 20]), v = rat(P, 100), S = []; for(let a = 1; a <= 10; a++) if(P % a === 0 && P / a <= 10) S.push([a, P / a]); const z = S[Math.floor(S.length / 2)];
  return BDQ({ cat:"md-rect", key:"area", q:`The big square is 1 by 1. Make a rectangle with an area of ${dH(v)}. There is more than one right answer.`, why:() => `${dH(v)} is ${P} small squares. ${S.length > 1 ? `${cap(listOr(S.filter(p => p[0] <= p[1]).map(p => `${dH(rat(p[0], 10))} by ${dH(rat(p[1], 10))}`)))} works.` : `So make it ${dH(rat(z[0], 10))} by ${dH(rat(z[1], 10))}.`}` }, { mode:"rect", da:10, db:10, H:1, V:1, R0:[2, 2], sol:z, chk:(a, b) => a * b === P || `Yours is ${a} rows of ${b}: ${a * b} small squares, which is ${dH(rat(a * b, 100))}.` });
}
function mdMissF(level){
  const a = rnd(2, 9), b = rnd(2, 9), P = a * b, A = `0.${a}`, dv = half(), v = rat(b, 10); if(a === b) return null;
  return NUMQ({ cat:"md-mul", key:"missF" + dv, q:"What is the missing number?", calc:true, why:() => dv ? `${j3(vs(b / 10), "×", A)} = ${vs(P / 100)}, so ${vs(P / 100)} ÷ ${A} = ${vs(b / 10)}.` : `${P} hundredths ÷ ${a} tenths: ${vs(P / 100)} ÷ ${A} = ${vs(b / 10)}. Check: ${A} × ${vs(b / 10)} = ${vs(P / 100)}.` }, [Fn(v.v, { al:"The missing number" }, [[b, `${A} × ${b} is ${vs(a * b / 10)}, which is too big.`], [b / 100, `${A} × ${vs(b / 100)} is ${vs(a * b / 1000)}, which is too small.`], P > 10 * a ? [r6(P / 100 - a / 10), "That is what you would add. This is multiplying."] : null, [r6(P * a / 1000), "Divide to undo multiplying."]])], dv ? `@0@ × ${A} = ${vs(P / 100)}` : `${A} × @0@ = ${vs(P / 100)}`);
}

/* ---------- Spicy ---------- */
function mdNeg(level){
  const q = hmLev(1, "spicy", z => z.kind === "neg"), R = mdR(q), s = q.s, K = nH(q.k), nk = `<span class="nw">(${MINUS}${K})</span>`, p = rat(-R.p.n, R.p.d), c = rat(-R.c.n, R.c.d), D = r => r.d === 1 ? vs(r.n) : numT(r, true);
  return FORMQ({ cat:"md-size", key:"neg", q:`Multiply and divide ${s} by ${MINUS}${K}.`, ...hmQ(q, { after:true, view:VIEW.hm }), why:() => `The minus sign turns the answer to the other side of 0. Then the size: ${K} of ${s} is ${D(R.p)}, and ${D(R.c)} pieces of ${K} fit in ${s}. So the answers are ${D(p)} and ${D(c)}.` },
    [rowF(exH(s, "x", nk), Fn(p.v, { neg:true }, [[-p.v, "Positive times negative is negative."], [c.v, `That is dividing. ${K} of ${s} is less than ${s}.`]])), rowF(exH(s, "d", nk), Fn(c.v, { neg:true }, [[-c.v, "Positive divided by negative is negative."], [p.v, `That is multiplying. How many pieces of ${K} fit in ${s}?`]])), rowPick("Which answer is further from 0?", [["the one from dividing"], ["the one from multiplying", `${K} is less than 1, so multiplying brings it closer to 0.`], ["they are the same distance", "Compare the two answers without their signs."]])]);
}
function mdSmall(level){
  const q = hmLev(3, "spicy", z => { const R = mdR(Object.assign({}, z, { tab:3 })); return R.N < R.M && !R.dec; }), R = mdR(Object.assign({}, q, { tab:3 })), a = nH(q.a), b = nH(q.b), V = vH(R.v), C = [`A ribbon is ${a} m long. Each bow takes ${b} m. What fraction of a bow can you make?`, `You have ${a} L of juice. A bottle holds ${b} L. What fraction of the bottle can you fill?`, `A lap is ${b} km. You run ${a} km. What fraction of a lap is that?`][q.c];
  return NUMQ({ cat:"md-fit", key:"small", q:C, ...hmQ(q, { after:true, view:VIEW.hm }), calc:false, why:() => `${a} is ${pN(R.N, R.L)}, and ${b} is ${pN(R.M, R.L)}. So it is ${R.N} out of ${R.M}: ${exH(a, "d", b)} = ${V}. Not even one fits, so the answer is less than 1.` }, [Fq(R.v, { slips:[[rDiv(R.B.q, R.A.q), "That is more than 1. Does a whole one fit?"], [rMul(R.A.q, R.B.q), `That is ${plainM(a)} of ${plainM(b)}. The question asks what part of ${plainM(b)} you have.`], [rat(R.N, R.L), `That is how much there is. What part of ${b} is it?`], [rSub(R.B.q, R.A.q), "That is how much is missing."]] })], "@0@");
}
function mdMakeD(level){
  const T = pick([[3, 2, "1/2", "1/3"], [2, 1, "1/2", "1/4"], [3, 1, "3/4", "1/4"], [5, 2, "1/2", "1/5"], [4, 3, "2/3", "1/2"], [4, 1, "1/2", "1/8"]]), t = rat(T[0], T[1]);
  return MAKEQ({ cat:"md-make", key:"makeD", q:`Write two fractions, both less than 1, so that the first divided by the second is ${vH(t)}. There is more than one right answer.`, calc:false, why:() => `Choose the second one, then make the first one ${vH(t)} times as big: ${exH(nH(T[2]), "d", nH(T[3]))} = ${vH(t)}. ${exH(vH(rMul(t, rat(1, 6))), "d", fH(1, 6))} works too.` }, [F(qOf(T[2]).v, { fr:true, noW:true, al:"The first fraction" }), F(qOf(T[3]).v, { fr:true, noW:true, al:"The second fraction" })], `@0@ ÷ @1@ = ${vH(t)}`, ([p, q]) => {
    if(!p.frac || !q.frac) return { invalid:"Write two fractions." }; if(p.x >= 1 || q.x >= 1) return { nudge:"Both fractions have to be less than 1." }; if(!p.x || !q.x) return { nudge:"Don’t use 0." }; const v = rat(p.fn * q.fd, p.fd * q.fn); return Math.abs(v.v - t.v) < 1e-9 || (Math.abs(v.v - 1 / t.v) < 1e-9 ? "Turn them round: the first one has to be the bigger one." : Math.abs(p.x * q.x - t.v) < 1e-9 ? "That is multiplying." : `${exH(fH(p.fn, p.fd), "d", fH(q.fn, q.fd))} is ${vH(v)}.`); });
}
function mdMakeM(level){
  const W = pick([6, 8, 10, 12, 20]);
  return MAKEQ({ cat:"md-make", key:"makeM", q:`Write two numbers that multiply to ${W}. One of them has to be between 0 and 1. There is more than one right answer.`, calc:true, why:() => `Half of ${2 * W} is ${W}: ${fH(1, 2)} × ${2 * W} = ${W}. If one number is less than 1, the other has to be more than ${W}.` }, [F(.5, { fr:true, al:"The first number" }), F(2 * W, { fr:true, al:"The second number" })], `@0@ × @1@ = ${W}`, ([p, q]) => {
    const lo = Math.min(p.x, q.x), P = p.x * q.x; if(lo <= 0 || lo >= 1) return Math.abs(P - W) < 1e-6 ? { nudge:"They do multiply to that. Now change them, so that one is between 0 and 1." } : `One of them has to be between 0 and 1.`; return Math.abs(P - W) < 1e-6 || (Math.abs(P - W) < .02 * W ? { nudge:"Very close. Choose numbers that make it exactly." } : `Those make ${vs(r6(P), 3)}. If one is less than 1, the other has to be ${P < W ? "bigger" : "smaller"}.`); });
}
function mdStory(level){
  const Z = pick([
    () => { const a = rnd(2, 5), b = pick(["1/2", "1/4", "3/4", "2/3"]), B = nH(b); return { x:exH(a, "d", B), r:`A glass holds ${B} L. How many glasses can you fill from ${a} L?`, w:[[`You drink ${B} of a ${a} L bottle. How many litres is that?`, `That is ${B} <b>of</b> ${a}: ${exH(a, "x", B)}.`], [`You have ${a} L and you pour out ${B} L. How much is left?`, `That is ${j3(a, MINUS, B)}.`]], e:`${exH(a, "d", B)} asks how many lots of ${B} fit in ${a}.` }; },
    () => { const a = pick(["1/2", "3/4", "2/3"]), b = pick([6, 8, 12]), A = nH(a); return { x:exH(A, "x", b), r:`${A} of the ${b} km walk is beside a river. How many kilometres is that?`, w:[[`A rope is ${b} m long. How many ${A} m pieces can you cut?`, `That is ${exH(b, "d", A)}.`], [`You have ${b} kg of flour, and you buy ${A} kg more. How much is that altogether?`, `That is ${j3(b, "+", A)}.`]], e:`${exH(A, "x", b)} is ${A} <b>of</b> ${b}.` }; },
    () => { const a = pick(["1/2", "3/4", "1/4"]), b = pick([2, 3, 4]), A = nH(a); return { x:exH(A, "d", b), r:`${b} friends share ${A} of a pizza equally. How much does each one get?`, w:[[`How many pieces of ${A} m can you cut from ${b} m of string?`, `That is ${exH(b, "d", A)}.`], [`${b} friends each eat ${A} of a pizza. How much is that altogether?`, `That is ${exH(b, "x", A)}.`]], e:`${exH(A, "d", b)} shares ${A} between ${b}.` }; },
    () => { const m = pick([6, 9, 12]), f = pick(["3/4", "2/3", "1/2"]), F_ = nH(f); return { x:exH(m, "d", F_), r:`${F_} of a tank is ${m} L. How much does a full tank hold?`, w:[[`A tank holds ${m} L. It is ${F_} full. How much is in it?`, `That is ${F_} <b>of</b> ${m}: ${exH(m, "x", F_)}.`], [`${m} L is in a tank, and ${F_} L is poured in. How much is that?`, `That is ${j3(m, "+", F_)}.`]], e:`${F_} × (a full tank) = ${m}, so a full tank is ${exH(m, "d", F_)}. It is more than ${m} L.` }; }
  ])();
  return CH({ cat:"md-prob", key:"story", q:`Which story does ${Z.x} answer?`, why:() => Z.e }, [[Z.r]].concat(Z.w));
}
const ASND = [
  ["Multiply a number (more than 0) by a fraction between 0 and 1. The answer is less than the number.", "a", "It is only part of the number."], ["Divide a number (more than 0) by a fraction between 0 and 1. The answer is more than the number.", "a", "The pieces are smaller than 1, so more of them fit."], ["Multiply two numbers that are both between 0 and 1. The answer is less than each of them.", "a", "It is part of a part."], ["Make both numbers in a division 10 times bigger. The answer stays the same.", "a", "The pieces and what they are cut from grow together, so the same number fit."],
  ["Multiplying makes a number bigger.", "s", `8 × 2 is more than 8, but 8 × ${FR(1, 2)} is less.`], ["Dividing makes a number smaller.", "s", `8 ÷ 2 is less than 8, but 8 ÷ ${FR(1, 2)} is more.`], ["Divide one fraction by another. The answer is a whole number.", "s", `${FR(3, 4)} ÷ ${FR(1, 4)} = 3, but ${FR(3, 4)} ÷ ${FR(1, 2)} = 1${FR(1, 2)}.`], ["Multiply two fractions. The answer is less than 1.", "s", `${FR(1, 2)} × ${FR(1, 3)} is, but ${FR(3, 2)} × ${FR(5, 3)} isn’t.`],
  ["Multiply a fraction (not 0) by itself turned over. The answer is more than 1.", "n", `It is always exactly 1: ${FR(2, 3)} × ${FR(3, 2)} = 1.`], [`Dividing a number (not 0) by ${FR(1, 2)} is the same as halving it.`, "n", `Dividing by ${FR(1, 2)} doubles it: 6 ÷ ${FR(1, 2)} = 12, and half of 6 is 3.`], ["Multiply two numbers between 0 and 1. The answer is more than 1.", "n", "Part of a part is always less than 1."], ["Multiply a positive number by a negative fraction. The answer is positive.", "n", "Positive times negative is negative."]
];
const mdAsn = level => asnQ({ cat:"md-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASND, 3);
function mdFull(level){
  const q = hmLev(5, "spicy", z => z.kind === "prob" && z.f === "f"), R = mdR(Object.assign({}, q, { tab:5 })), C = R.C, dec = R.dec, a = numT(R.a, dec), b = numT(R.b, dec), w = floQ(R.v), f = frcQ(R.v), one = { shelves:"shelf", glasses:"glass" }[C.wh]; if(!f.n || f.d > 12) return null;
  return FORMQ({ cat:"md-prob", key:"full", q:R.txt, ...hmQ(q, { after:true, view:VIEW.hm }), why:() => `${exH(a, "d", b)} = ${vH(R.v)}. So ${w} full ${C.wh}, and ${vH(f)} of another one.` }, [rowF(`Full ${C.wh}`, Fn(w, {}, [[w + 1, `There isn’t enough for another full ${one}.`]])), rowF(`What fraction of another ${one}?`, Fq(f, { slips:[[rSub(R.a, rMul(Rq(w), R.b)), `That is how much ${C.tU === "L" ? "juice" : "timber"} is left. What fraction of a ${one} is it?`], [rSub(Rq(1), f), `That is what the last ${one} is missing.`]] }))]);
}
function mdBuy(level){
  for(let i = 0; i < 600; i++){ const T = pick([["Rice", "kg", [.75, 1.2, 1.25, 1.5, 2.5, .8]], ["Olive oil", "L", [.75, 1.25, .5, 1.5, .8]], ["Dog food", "kg", [2.5, 1.6, 3.2, 1.25, 4.5]], ["Honey", "kg", [.4, .75, .5, 1.2, .8]]]), [m, n] = shuffle(T[2]), ra = rnd(28, 96) / 10, rb = r6(ra + pick([-1, 1]) * rnd(3, 9) / 10), A = r6(m * ra), B = r6(n * rb), c = x => isInt(r6(x * 100)) && Math.round(x * 100) % 10 === 0; if(!c(A) || !c(B) || A === B || Math.sign(A - B) !== Math.sign(m - n)) continue; const a = ra < rb, $ = x => `$${x.toFixed(2)}`, L = [`${vs(m)} ${T[1]} for ${$(A)}`, `${vs(n)} ${T[1]} for ${$(B)}`], w = a ? 0 : 1, chp = A < B ? 0 : 1;
    return FORMQ({ cat:"md-prob", key:"buy", calc:true, q:`${T[0]} comes in two sizes: ${L[0]}, or ${L[1]}. Which is the better value?`, why:() => `Find what 1 ${T[1]} costs. ${$(A)} ÷ ${vs(m)} = ${$(ra)}, and ${$(B)} ÷ ${vs(n)} = ${$(rb)}. So ${L[w]} is better value.` },
      [rowF(`1 ${T[1]} of the ${vs(m)} ${T[1]} size, in dollars`, Fn(ra, {}, [[r6(m / A), `Divide the price by the ${T[1] === "L" ? "litres" : "kilograms"}.`], [r6(A * m), "That is multiplying. You know the price of all of it, and want the price of 1."]])), rowF(`1 ${T[1]} of the ${vs(n)} ${T[1]} size, in dollars`, Fn(rb, {}, [[r6(n / B), `Divide the price by the ${T[1] === "L" ? "litres" : "kilograms"}.`], [r6(B * n), "That is multiplying. You know the price of all of it, and want the price of 1."]])), rowPick("The better value", [[L[w]], [L[1 - w], chp === 1 - w ? `It costs less, but you get less. Compare the price of 1 ${T[1]}.` : `You get more, but 1 ${T[1]} costs more.`]])]); } return null;
}
/* =====================================================================
   ONLY IN THE MIXED PAPER (mx) — exact or about (from Decimal Zoom
   Rounding: dot point 8, with 6 and 7), and fractions and decimals
   inside other topics: equations, chance, averages, perimeter and area.
   ===================================================================== */
const eoN = (C, N, p) => EOE.NN(C, N, p), eoR = q => EOE.derive(Object.assign({ tab:3, l:"sweet" }, q));
/* what does this job need, and what would you write? */
function mxNeed(level){
  const id = pick({ sweet:["crowd", "drive", "form"], mild:["shelf", "cake", "pool", "form"], medium:["petrol", "shelf", "pool", "cake"], spicy:["petrol", "pool", "shelf"] }[level]), q = EOE.mkUse(id), R = eoR(q), C = R.C, X = eoN(C, q.N), lo = C.P[0], rL = EOE.fx(1, 0, 0) && eoN(C, Math.round(q.N / Math.pow(10, lo - C.s)) * Math.pow(10, lo - C.s), lo);
  return FORMQ({ cat:"mx-abt", key:"need" + id, q:C.q(EOE.TT(C, q.N) && EOE.NN(C, q.N) && (/^(people|students|votes)$/.test(C.u) ? `${X} ${C.u}` : X)), ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `${C.far} ${eoN(C, R.r, C.p)} is close enough, and it is the shortest number that is. ${eoN(C, R.rc, C.p + 1)} would be too far out.` },
    [rowPick("What does the job need?", [[C.need[0]], [C.need[1], C.bad[0]], [C.need[2], C.bad[1]]]), rowPick("The shortest number that does the job", [[`≈ ${eoN(C, R.r, C.p)}`], [`≈ ${eoN(C, R.rc, C.p + 1)}`, `That is too far out. ${C.far}`], lo === C.s ? [`= ${X}`, "That does the job, but a shorter number does it too."] : [`≈ ${rL}`, "That does the job, but a shorter number does it too."]])]);
}
/* a number that has to be exact, and one that doesn’t */
function mxSortJ(level){
  const T = [["How many students are on the bus home", "e", "One student missing matters."], ["Your phone number", "e", "It is a name, not an amount. Every digit matters."], ["The change you get in a shop", "e", "It is your money."], ["The number of tickets sold, when $5 is paid for each", "e", "Every ticket is $5."], ["The score that decides who wins", "e", "One point can decide it."], ["How many beds a camp needs", "e", "Every student needs a bed."],
    ["How far it is to the beach, for a friend", "a", "Your friend wants an idea of how far."], ["How many people live in a city, in a news story", "a", "It changes every day, and close is enough."], ["How long a movie is, to plan your night", "a", "A minute or two won’t change the plan."], ["How warm it is outside, to choose a jacket", "a", "Nobody can feel a tenth of a degree."], ["The mass of a dog, for a friend", "a", "Close is enough to picture it."], ["How much shopping will cost, to check that $50 is enough", "a", "You only need to know if it is under $50."]], L = shuffle(shuffle(T.filter(z => z[1] === "e")).slice(0, 2).concat(shuffle(T.filter(z => z[1] === "a")).slice(0, 2)));
  return SORTQ({ cat:"mx-abt", key:"sortJ", keep:true, q:"Which of these need the exact number, and for which is about close enough?", nudge:"Who uses the number, and what for?", why:() => L.map(z => z[2]).join(" ") }, L.map(z => [z[0], z[1]]), [["e", "Exact"], ["a", "About"]]);
}
/* groups: round up, or down? */
function mxWay(level){
  const ids = { sweet:["cars", "boats", "boxes", "teams"], mild:["cars", "tables", "boxes", "tickets", "boats"], medium:["ribbon", "paint", "tables", "tickets"], spicy:["ribbon", "paint"] }[level], q = EOE.mkWay(pick(ids), level !== "sweet"), R = eoR(q), C = R.C, k = R.k, T = vs(q.T / k), g = vs(q.g / k), up = C.w === "up", w = C.os, ans = R.ans, near = Math.round(q.T / q.g), D = r6(q.T / q.g), one = C.o;
  return FORMQ({ cat:"mx-way", key:"way" + q.c, q:`${C.q(T, g)}<br>${j3(T, "÷", g)} ${isInt(r6(D * 1000)) ? "=" : "≈"} ${vs(D, 3)}`, ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `${R.n} ${R.n === 1 ? one : w} ${up ? (R.n === 1 ? C.v[0] : C.v[1]) : R.n === 1 ? "uses" : "use"} ${vs(R.n * q.g / k)}${C.u === "m" || C.u === "m²" ? ` ${C.u}` : ""}. Then ${C.r(C.u === "$" ? R.rem / k : vs(R.rem / k), R.rem === 1)}. So ${up ? `one more is needed: ${ans}` : `the answer is ${ans}`}.` },
    [rowF("The answer", Fn(ans, {}, [[up ? R.n : R.n + 1, up ? `Then ${C.r(vs(R.rem / k), R.rem === 1)}.` : "There isn’t enough for another full one."], [D, "It has to be a whole number."]])), rowPick("Because", [[up ? "what is left over still needs one, so round up" : "part of one doesn’t count here, so round down"], [up ? "part of one doesn’t count here, so round down" : "what is left over still needs one, so round up", `${cap(C.r(vs(R.rem / k), R.rem === 1))}.`], [`${vs(D, 3)} is closer to ${near}`, near === ans ? `It is, but that isn’t the reason. Think about what is left over.` : "The closest whole number isn’t always the one you need."]])]);
}
/* two numbers that round to the same thing */
function mxPair(level){
  const q = EOE.mkPair(pick(["jump", "race", "votes"].concat(level === "spicy" ? ["race3", "race3"] : []))), R = eoR(q), C = R.C, A = eoN(C, q.A), B = eoN(C, q.B), pl = EOE.place(C, C.p), w = C.n[R.win], l = C.n[1 - R.win], D = eoN(C, R.D);
  return FORMQ({ cat:"mx-abt", key:"pair" + q.c, q:C.q(A, B), ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `${w}: the two are ${D} apart${C.big ? "" : ", and less time is faster"}. Rounded to ${pl}, both are ${eoN(C, R.m, C.p)}, so you can’t tell. The closer two numbers are, the less you can round them.` },
    [rowPick("The answer", [[w], [l, C.big ? "Look at the digits from the left. Where do they first differ?" : "Less time is faster."]]), rowPick(`If both are rounded to ${pl}`, [[C.look.replace(/^./, c => c.toLowerCase())], [C.same.replace(/^./, c => c.toLowerCase()), `Both round to ${eoN(C, R.m, C.p)}.`], [C.swap.replace(/^./, c => c.toLowerCase()), `Both round to ${eoN(C, R.m, C.p)}.`]])]);
}
/* rounding too early */
function mxChain(level){
  const sp = level === "spicy", q = EOE.mkChain(sp ? pick([1, 2]) : 1, sp ? [[1, 3], [2, 3], [1, 6], [5, 6], [4, 9], [5, 9]] : [[1, 3], [2, 3]]), R = eoR(q), C = R.C, f = fH(q.n, q.d), r = vs(R.rr.v, 3), tr = R.tr, tot = R.tot, dT = x => decOK(x, 4) ? vs(x.v, 4) : null; if(!dT(tr) || !decOK(tot, 2) && !sp) return null; if(!decOK(tot, 2)) return null;
  return FORMQ({ cat:"mx-chain", key:"chain" + q.c, calc:true, q:`${C.q(f, q.m)} Work it out exactly. Then see what happens if you round ${f} to ${r} first.`, ...eoQ(q, { after:true, view:VIEW.eo }), why:() => `Exactly: ${f} × ${q.m} = ${dT(tot)} ${C.u}. Rounded first: ${r} × ${q.m} = ${dT(tr)} ${C.u}. A small mistake is multiplied ${q.m} times, so keep the exact number and round at the end.` },
    [rowF(`${f} × ${q.m}`, Fn(tot.v, { unit:C.u }, [[tr.v, `That uses ${r}, which is rounded.`]])), rowF(`${r} × ${q.m}`, Fn(tr.v, { unit:C.u }, [[tot.v, `That is the exact one. Use ${r}.`]])), rowPick("When is the best time to round?", [["at the end, once"], ["at the start", "Then the mistake is multiplied."], ["at every step", "Then the mistakes add up."]])]);
}
/* inside other topics */
function mxEq(level){
  const X = LV("x"), k = level === "sweet" ? 0 : level === "mild" ? pick([0, 1]) : level === "medium" ? pick([1, 2, 3]) : pick([2, 3, 4]);
  if(k < 2){ const mq = mxLev(k ? 3 : 4, LVN[level] < 2 ? level : "medium", q => q.kind === (k ? "msub" : "whole") && !/^\d+\/\d+$/.test(q.b) || q.kind === "whole" && !k && floQ(qOf(q.b)) === 0), z = mnVals(mq), A = vH(z.a), B = vH(z.b); return NUMQ({ cat:"mx-eq", key:"eq" + k, q:`Solve ${j3(X, "+", B)} = ${A}.`, calc:false, why:() => `Take ${B} from both sides: ${X} = ${j3(A, MINUS, B)} = ${vH(z.v)}.` }, [Fq(z.v, { slips:mnSlips(mq).map(y => y[1] === "That is adding." ? [y[0], `Undo the + ${B}: take it away from both sides.`] : y) })], `${X} = @0@`); }
  if(k === 2){ const [n, d] = frR(2, 6, n => n > 0), v = rnd(2, 6) * d, m = v * n / d; return NUMQ({ cat:"mx-eq", key:"eq2", q:`Solve ${j3(FR(n, d), "×", X)} = ${m}.`, calc:false, why:() => `${n > 1 ? `${pN(n, d)} of ${X} are ${m}, so one ${partN(d, 1)} is ${m} ÷ ${n} = ${m / n}. ` : `One ${partN(d, 1)} of ${X} is ${m}. `}All of it is ${d} × ${m / n} = ${v}. That is ${m} ÷ ${fH(n, d)}.` }, [Fn(v, {}, [[m * n / d, `That is ${m} × ${n}/${d}. ${m} is already ${n}/${d} of it.`], [m / n, `That is one ${partN(d, 1)} of it.`], [m * d, n > 1 ? `Divide by ${n} as well.` : ""]].filter(z => z[1]))], `${X} = @0@`); }
  if(k === 3){ const a = pick([.2, .4, .5, .6, .8, .3, 1.5, 2.5, 1.2]), v = pick([1.5, 2.5, 3.5, 4, 6, .5, .7, 12, 4.5]), m = r6(a * v); return NUMQ({ cat:"mx-eq", key:"eq3", q:`Solve ${vs(a)}${X} = ${vs(m)}.`, calc:true, why:() => `Divide both sides by ${vs(a)}: ${X} = ${vs(m)} ÷ ${vs(a)} = ${vs(v)}. Check: ${vs(a)} × ${vs(v)} = ${vs(m)}.` }, [Fn(v, {}, [[r6(m * a), "Undo multiplying by dividing."], [r6(m - a), `${vs(a)}${X} means ${vs(a)} <b>times</b> ${X}.`], [v * 10, "Ten times too big. Check it in the equation."], [v / 10, "Ten times too small. Check it in the equation."]])], `${X} = @0@`); }
  const [n, d] = frR(2, 5), v = rat(...frR(2, 6)), m = rMul(rat(n, d), v); return NUMQ({ cat:"mx-eq", key:"eq4", q:`Solve ${j3(FR(n, d), "×", X)} = ${vH(m)}.`, calc:false, why:() => `Divide both sides by ${fH(n, d)}, which is multiplying by ${n === 1 ? d : fH(d, n)}: ${X} = ${vH(m)} × ${n === 1 ? d : fH(d, n)} = ${vH(v)}.` }, [Fq(v, { slips:[[rMul(m, rat(n, d)), "Undo multiplying by dividing."], [rSub(m, rat(n, d)), `It is ${n}/${d} <b>times</b> ${X}.`], [rDiv(rat(n, d), m), "That is the other way round."]] })], `${X} = @0@`);
}
function mxChance(level){
  const dec = level !== "sweet" && half(), Z = pick([["It rains tomorrow", "it does not rain"], ["The bus is late", "the bus is not late"], ["A spinner lands on red", "it does not land on red"], ["Mia wins the game", "Mia does not win"]]);
  if(level === "spicy" || level === "medium" && half()){ for(;;){ const a = rat(...frR(2, 6)), b = rat(...frR(3, 8)), s = rAdd(a, b), v = rSub(Rq(1), s); if(v.v < .05 || lcm(a.d, b.d) > 24 || a.d === b.d) continue; return NUMQ({ cat:"mx-chance", key:"ch3", q:`A spinner has only red, blue and green on it. The probability of red is ${vH(a)}, and of blue is ${vH(b)}. What is the probability of green?`, calc:false, why:() => `The three probabilities add to 1. ${j3(vH(a), "+", vH(b))} = ${vH(s)}, and ${j3(1, MINUS, vH(s))} = ${vH(v)}.` }, [Fq(v, { slips:[[s, "That is red or blue. Something has to come up, so all three add to 1."], [rSub(Rq(1), a), "Take blue away as well."], [rSub(Rq(1), b), "Take red away as well."], [rSub(Rq(1), rat(a.n + b.n, a.d + b.d)), "Don’t add the bottoms. Make the parts the same size first."]] })], "@0@"); } }
  if(dec){ const p = rnd(5, 95) / 100, v = r6(1 - p); return NUMQ({ cat:"mx-chance", key:"chd", q:`${Z[0]}: the probability is ${vs(p)}. What is the probability that ${Z[1]}?`, calc:false, why:() => `The two add to 1, because one of them has to happen. 1 − ${vs(p)} = ${vs(v)}.` }, [Fn(v, {}, [[p, "That is the probability that it happens."], [r6(10 - p * 10) / 10 === v ? NaN : r6(1.1 - p), "Check it: the two have to add to 1."], [r6(v + .1), "Check it: the two have to add to 1."]])], "@0@"); }
  const [n, d] = frR(3, 10), v = rat(d - n, d); return NUMQ({ cat:"mx-chance", key:"chf", q:`${Z[0]}: the probability is ${fH(n, d)}. What is the probability that ${Z[1]}?`, calc:false, why:() => `The two add to 1, because one of them has to happen. ${j3(1, MINUS, fH(n, d))} = ${fH(d - n, d)}.` }, [Fq(v, { slips:[[rat(n, d), "That is the probability that it happens."], [rat(d, n), "A probability is never more than 1."]] })], "@0@");
}
function mxMean(level){
  if(level === "medium" || level === "mild"){ for(;;){ const k = pick([3, 4, 5]), L = [...Array(k)].map(() => rnd(12, 88) / 10), s = r6(L.reduce((a, b) => a + b, 0)), m = r6(s / k); if(!isInt(r6(m * 100)) || L.some(isInt)) continue; const lo = Math.min(...L), hi = Math.max(...L); return NUMQ({ cat:"mx-mean", key:"meanD", q:`These are the lengths of ${wordN(k)} leaves, in centimetres: ${listAnd(L.map(x => vs(x)))}. What is their mean?`, calc:level === "medium", why:() => `They add to ${vs(s)}. ${vs(s)} ÷ ${k} = ${vs(m)} cm. It is between the shortest and the longest, as it should be.` }, [Fn(m, { unit:"cm" }, [[s, `That is the total. Share it between the ${wordN(k)} leaves.`], [r6((lo + hi) / 2), "Use all of them, not only the shortest and the longest."], [m * 10, `The mean has to be between ${vs(lo)} and ${vs(hi)}.`], [m / 10, `The mean has to be between ${vs(lo)} and ${vs(hi)}.`]])], "@0@"); } }
  for(;;){ const a = rat(...frR(2, 4)), b = rat(...frR(2, 6)), v = rat(a.n * b.d + b.n * a.d, 2 * a.d * b.d); if(sameQ(a, b) || a.d === b.d && level === "spicy" || v.d > 24) continue; return NUMQ({ cat:"mx-mean", key:"meanF", q:`What number is exactly half-way between ${vH(a)} and ${vH(b)}?`, calc:false, why:() => `It is their mean. ${j3(vH(a), "+", vH(b))} = ${vH(rAdd(a, b))}, and half of that is ${vH(v)}.` }, [Fq(v, { slips:[[rAdd(a, b), "That is the total. Now halve it."], [rSub(a, b).v > 0 ? rSub(a, b) : rSub(b, a), "That is how far apart they are."], [rat(a.n + b.n, a.d + b.d), "Adding the tops and the bottoms gives a number between them, but not the middle one."]] })], "@0@"); }
}
function mxArea(level){
  for(let i = 0; i < 400; i++){ const dec = level === "mild" || level === "medium" && half(), a = dec ? rat(rnd(12, 48), 10) : rAdd(Rq(rnd(1, 2)), rat(...frR(2, 4))), b = dec ? rat(rnd(12, 38), 10) : rAdd(Rq(rnd(1, 3)), rat(...frR(2, 4))); if(sameQ(a, b) || a.d === 1 || b.d === 1 || a.v < b.v) continue; const P = rMul(Rq(2), rAdd(a, b)), A = rMul(a, b), H = r => numT(r, dec), u = Math.min(230 / a.v, 120 / b.v), w = a.v * u, h = b.v * u, z = x => dec ? DN(decT(x)) : xq(x);
    const pic = svgQ(w + 100, h + 58, `<rect x="16" y="14" width="${f1n(w)}" height="${f1n(h)}" fill="#eff6ff" stroke="${COLF.a}" stroke-width="3"/>` + numG(16 + w / 2, h + 38, z(a), 21) + numG(16 + w + 34, 14 + h / 2, z(b), 21), "areaP", "A rectangle with its sides labelled");
    return FORMQ({ cat:"mx-area", key:"area" + dec, calc:dec, q:`The sides of this rectangle are in metres.`, pic, why:() => `Perimeter: ${j3(H(a), "+", H(b))} = ${H(rAdd(a, b))}, and twice that is ${H(P)} m. Area: ${j3(H(a), "×", H(b))} = ${H(A)} m².` }, [rowF("Its perimeter", valF(P, dec, { unit:"m" }, [[rAdd(a, b), "That is two of the sides. There are four."], [A, "That is the area."]])), rowF("Its area", valF(A, dec, { unit:"m²" }, [[P, "That is the perimeter."], [rAdd(Rq(floQ(a) * floQ(b)), rMul(frcQ(a), frcQ(b))), "Two of the four pieces are missing. Draw it, cut at the whole numbers."], [rMul(A, Rq(10)), "Ten times too big. Compare it with the whole numbers on each side."]]))]); } return null;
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
