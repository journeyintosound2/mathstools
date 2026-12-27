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
