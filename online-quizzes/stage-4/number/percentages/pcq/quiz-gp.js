/* =====================================================================
   PERCENTAGES — STUDENT QUIZZES (2026-12-26)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/percentages-quiz/parts/*.js on the Fractions and
   Decimals family's parts (tools/fractions-quiz), which are on the linear
   family's (tools/linear-quiz), and the engine of the teaching tool
   100% of What? (ENG.pw), cut and wrapped by engines.py. The Mixed quiz
   has that family's questions and engines too. Fix an engine in its tool
   (or in tools/relate), then re-run tools/percentages-quiz/build.py.

   Four pages, one engine (window.PCQ.scope): Parts and Percentages (pp) ·
   Up, Down and Back to the Start (ud) · GST, Profit and Loss (gp) ·
   Mixed (mix), which is the whole outcome. Each runs Sweet to Spicy, ten
   questions. Stage 4: MA4-FRC-C-01.

   Some answers are MADE: a bar is shaded, the end of a bar is dragged,
   amounts are put in order, or two numbers are found that fit. Any right
   answer is right: it is tested, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question. Before checking
   it stops short of the answer; after checking the whole story unlocks.
   Sweet and Mild: beside the question. Medium: the figure alone, and the
   steps on request (recorded). Spicy: the steps only after checking.

   THE CALCULATOR IS THE SITE'S OWN: the MMT-100AU (calculator/), docked.
   It is there from Medium, on the questions that need one (it.calc). Once
   the question is checked, ▶ presses its keys (it.keys).

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, dragged
   or shaded is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"percentages-mixed-student-quiz", title:"Fractions, Decimals and Percentages: Mixed", short:"Mixed", mastery:"percentages-mixed" }, window.PCQ || {});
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
ENG.pw = (function(HOOK){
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
     100% OF WHAT?: settings
     ===================================================================== */
  const STORE = "mmt.percentOfWhat.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Part of what?", 2:"A percentage of it", 3:"Up and down", 4:"Back to the start", 5:"Profit and loss" };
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


  /* ================= relate/pct.js: a percentage of what? (the Fractions, Decimals and Percentages series) =================
     After stage.js, bits.js, steps.js and parts.js.
       the picture  a bar of an amount (amtF, amtS) with a percentage ruler beside it (rulS). The 100% of the ruler is pinned to the end of the whole; when the whole changes, the ruler stretches
                    amtS(sp, key, F, [[from, to, fill, edge, { dash, hat, o }] …], o) · rulS(sp, key, F, W, o) W is where 100% goes, o = { y, h, max, up, marks:[[percentage, words, colour, how much of it]], dec: decimals on it, with 1 where 100% was, nums the ones to write: when nothing is said, every 10%, 20%, 25% or 50%, whichever fits } · labsS amounts under (or over) a bar, kept apart · eqS a row, made to fit
       amounts      amH(7.5, "$") as HTML, amT on the board · UN the units and how many of the smallest one they hold · sameU(a, ua, b, ub) both in the smaller unit · readAmt("45 min") reads one that was typed
       percentages  pT(37.5) 37.5%, thirds as 33⅓%, others to one decimal place (pX says whether it is exact) · mT(37.5) its decimal, 0.375 · planP(35) the easy percentages it is made from: [[10, 3], [5, 1]]
       questions    askV(q, [words, reason], value, [[words, reason, value] …]) leaves out a wrong choice that is worth the same as the right one or as another; with { u:unit } no half students are offered · holdA a choice that is judged later
     ================= */
  const UN = { s:["t", 1], min:["t", 60], h:["t", 3600], days:["t", 86400], weeks:["t", 604800], mm:["l", 1], cm:["l", 10], m:["l", 1000], km:["l", 1e6], g:["m", 1], kg:["m", 1000], t:["m", 1e6], mL:["v", 1], L:["v", 1000], c:["$", 1], $:["$", 100] };
  const UW = { s:"seconds", min:"minutes", h:"hours", days:"days", weeks:"weeks", mm:"millimetres", cm:"centimetres", m:"metres", km:"kilometres", g:"grams", kg:"kilograms", t:"tonnes", mL:"millilitres", L:"litres", c:"cents", $:"dollars" }, uW = (u, n) => { const w = UW[u] || u; return n === 1 ? w.replace(/s$/, "") : w; };
  const amT = (v, u) => u === "$" ? money(v) : u === "c" ? `${vs(v, 2)}c` : !u ? vs(v, 3) : `${vs(v, 3)}\u00a0${v === 1 && !UN[u] || v === 1 && (u === "days" || u === "weeks") ? u.replace(/s$/, "") : u}`, amH = (v, u) => `<span class="nw">${amT(v, u)}</span>`;
  const amX = (v, u) => isInt(r6(v * (u === "$" ? 100 : 1000)));   // written exactly?
  /* the same with more decimal places: for a small part that will be multiplied */
  const amLT = (v, u) => amX(v, u) ? amT(v, u) : u === "$" ? `$${vs(v, 5)}` : amT(+v.toFixed(5), u).replace(/^[\d.\u202F]+/, vs(v, 5)), amL = (v, u) => `<span class="nw">${amLT(v, u)}</span>`, amXL = v => isInt(r6(v * 1e5));
  function sameU(a, ua, b, ub){ const x = UN[ua], y = UN[ub]; if(ua === ub || !x || !y || x[0] !== y[0]) return { a, b, u:ub, f:1 }; const s = Math.min(x[1], y[1]); return { a:r6(a * x[1] / s), b:r6(b * y[1] / s), u:x[1] < y[1] ? ua : ub, f:Math.max(x[1], y[1]) / s }; }
  /* what someone typed: $45, 45 min, 2 h, 1.2kg, 60c, 24 students */
  function readAmt(t){
    let s = String(t).trim().replace(/[,\s]+(?=\d{3}(\D|$))/g, "").replace(/\s+/g, " "), m; if(!s) return { err:"Type an amount, such as $60, 45 min or 2 h." }; if(/^[-\u2212]/.test(s)) return { err:"Use amounts bigger than 0." };
    if(m = /^\$ ?(\d{1,6}(?:\.\d{1,2})?|\.\d{1,2})$/.exec(s)) return { v:+m[1], u:"$" };
    if(!(m = /^(\d{1,6}(?:\.\d{1,3})?|\.\d{1,3}) ?([a-zA-Z$]{0,14})$/.exec(s))) return { err:`I can’t read “${esc(s)}”. Type a number and its unit, such as $60, 45 min or 2 h.` };
    const w = m[2], k = { sec:"s", secs:"s", second:"s", seconds:"s", mins:"min", minute:"min", minutes:"min", hr:"h", hrs:"h", hour:"h", hours:"h", day:"days", week:"weeks", metre:"m", metres:"m", litre:"L", litres:"L", l:"L", ml:"mL", gram:"g", grams:"g", kgs:"kg", cent:"c", cents:"c", dollars:"$", H:"h", KM:"km", Kg:"kg", KG:"kg", CM:"cm", ML:"mL" }[w] || w; return { v:+m[1], u:k };
  }
  /* a percentage, as it is written */
  const TH = { 1:"⅓", 2:"⅔" };
  function pT(p){ if(isInt(r6(p * 1000))) return `${vs(p, 3)}%`; const t = Math.round(p * 3); if(Math.abs(p * 3 - t) < 1e-6) return `${Math.floor(t / 3) ? vs(Math.floor(t / 3)) : ""}${TH[t % 3]}%`; return `${vs(p, 1)}%`; }
  const pX = p => isInt(r6(p * 1000)) || Math.abs(p * 3 - Math.round(p * 3)) < 1e-6, pH = p => `<span class="nw">${pT(p)}</span>`, pE = p => pX(p) ? "=" : "≈", mT = p => vs(p / 100, 4);
  /* the easy percentages one is made from */
  function planP(p){
    if([50, 25, 20, 10, 1].includes(p)) return [[p, 1]]; if(p === 75) return [[25, 3]]; const L = []; let r = p;
    for(const b of [100, 10, 5, 2.5, 1, .5]){ if(b === 2.5 && isInt(r)) continue; const n = Math.floor(r / b + 1e-9); if(n){ L.push([b, n]); r = r6(r - n * b); } } return L;
  }

  /* ---------------- on the board ---------------- */
  const PC_ = { ink:"#6d28d9", pale:"#ede9fe", mid:"#c4b5fd", part:"#93c5fd", whole:"#eff6ff", up:"#fed7aa", down:"#fce7f3", ok:"#bbf7d0" };
  const amtF = (x, s, y, h) => ({ x, s, y, h, X:v => x + v * s, V:px => (px - x) / s });
  /* centres of labels kept apart: L = [[x, width], …] in order, between x0 and x1 */
  function spreadX(L, x0, x1, gap){
    const c = L.map(z => clamp(z[0], x0 + z[1] / 2, x1 - z[1] / 2)); for(let i = 0; i < 60; i++){ let mv = 0; for(let j = 1; j < c.length; j++){ const o = (L[j][1] + L[j - 1][1]) / 2 + gap - (c[j] - c[j - 1]); if(o > .2){ mv = 1; const a = c[j - 1] - o / 2 < x0 + L[j - 1][1] / 2 ? 0 : c[j] + o / 2 > x1 - L[j][1] / 2 ? o : o / 2; c[j - 1] -= a; c[j] += o - a; } } L.forEach((z, j) => { c[j] = clamp(c[j], x0 + z[1] / 2, x1 - z[1] / 2); }); if(!mv) break; }
    return c;
  }
  function amtS(sp, key, F, L, o){
    o = o || {}; let s = ""; const id = `am${key}${qKey}${G.card ? "c" : ""}`;
    L.forEach(([a, b, f, c, z], i) => {
      z = z || {}; const x = F.X(a), w = (b - a) * F.s, op = z.o == null ? 1 : z.o; if(w < .4 || op < .01) return; const r = Math.min(6, F.h * .14, w * .3); s += `<g opacity="${op.toFixed(2)}"><rect x="${f1(x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h)}" rx="${f1(r)}" fill="${f}" stroke="${c}" stroke-width="${z.sw || 2.2}"${z.dash ? ` stroke-dasharray="7 5"` : ""}/>`;
      if(z.hat){ s += `<clipPath id="${id}${i}"><rect x="${f1(x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h)}" rx="${f1(r)}"/></clipPath><g clip-path="url(#${id}${i})">`; for(let q = x - F.h; q < x + w; q += 10) s += `<line x1="${f1(q)}" y1="${f1(F.y + F.h)}" x2="${f1(q + F.h)}" y2="${f1(F.y)}" stroke="${c}" stroke-width="1.3" opacity=".5"/>`; s += "</g>"; }
      s += "</g>";
    });
    /* cuts: [size of a part, from, to, colour, how much of it] */
    (o.cuts || []).forEach(([z, a, b, c, t]) => { if(t < .01 || z * F.s < 2.4) return; for(let v = a + z; v < b - z * .01; v += z) s += `<line x1="${f1(F.X(v))}" y1="${f1(F.y)}" x2="${f1(F.X(v))}" y2="${f1(F.y + F.h * t)}" stroke="${c}" stroke-width="${z * F.s < 7 ? .8 : 1.6}" opacity=".8"/>`; });
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o }));
  }
  /* words in the parts of a bar, all the same size. They are left out when they wouldn't be easy to read (all of them, or with each:true only the ones that don't fit) */
  function inS(sp, key, F, L, o){
    o = o || {}; let fs = o.fs || G.u * 1.15; const min = Math.max(9, G.u * .68), fit = z => (z[1] - z[0]) * F.s * .86 / Math.max(.01, txW(z[2], 1, "ui")); if(o.each) L = L.filter(z => fit(z) >= min); L.forEach(z => { fs = Math.min(fs, fit(z)); }); fs = Math.min(fs, F.h * .5); if(fs < min || !L.length) return false;
    L.forEach(([a, b, t, c, op], i) => { if(op == null || op > .01) sp.push(txS(key + i, F.X((a + b) / 2), F.y + F.h / 2 + fs * .35, t, { fs, c:c || COL.ink, cls:"ui", fix:true, own:true, halo:false, o:op == null ? 1 : op })); }); return true;
  }
  /* amounts beside a bar, with a little line to where each one is. L = [[value, words, colour, how much of it, size] …]; up: above the bar */
  function labsS(sp, key, F, L, o){
    o = o || {}; const u = G.u, up = !!o.up, y0 = up ? F.y : F.y + F.h, d = up ? -1 : 1, A = L.map((z, i) => ({ z, i, x:F.X(z[0]), fs:(z[4] || 1.15) * u })).filter(a => (a.z[3] == null ? 1 : a.z[3]) > .01).sort((a, b) => a.x - b.x || a.i - b.i), rc = G.rc, c = spreadX(A.map(a => [a.x, txW(a.z[1], a.fs, "ui")]), (rc ? rc.x0 : 0) + 2, (rc ? rc.x1 : G.W) - 2, u * .55), far = o.far == null ? 1 : o.far;
    A.forEach((a, j) => { const [, t, col, op] = a.z, q = op == null ? 1 : op; sp.push(rawS(`${key}l${a.i}`, `<path d="M${f1(a.x)} ${f1(y0)}L${f1(a.x)} ${f1(y0 + d * u * .32)}L${f1(c[j])} ${f1(y0 + d * u * .72)}" fill="none" stroke="${col || COL.line}" stroke-width="2"/>`, { z:1, o:q })); capS(sp, `${key}t${a.i}`, c[j], y0 + d * (u * .85 * far) + (up ? 0 : a.fs * .8), t, { c:col || COL.line, fs:a.fs, o:q }); });
  }
  /* the percentage ruler. W: the amount that is 100%. o = { y, h, max the percentage it goes to, up: its numbers are above it, marks, o, band:[from, to, colour] a part of it picked out, pin:[y, y] a line down through the end of the whole, nums } */
  function rulS(sp, key, F, W, o){
    const u = G.u, op = o.o == null ? 1 : o.o, h = o.h || u * .95, y = o.y, mx = o.max || 100, X = p => F.X(W * p / 100), up = o.up !== false, px = W * F.s / 100, col = PC_.ink, id = `ru${key}${qKey}${G.card ? "c" : ""}`; if(op < .01) return;
    let s = `<rect x="${f1(X(0))}" y="${f1(y)}" width="${f1(Math.max(1, X(Math.min(100, mx)) - X(0)))}" height="${f1(h)}" rx="3" fill="${PC_.pale}" stroke="${col}" stroke-width="1.8"/>`; if(mx > 100) s += `<rect x="${f1(X(100))}" y="${f1(y)}" width="${f1(X(mx) - X(100))}" height="${f1(h)}" rx="3" fill="#faf5ff" stroke="${col}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    const st = px * 10 >= 5 ? px >= 7 ? 1 : px * 5 >= 6 ? 5 : 10 : 50; for(let p = st; p < mx - 1e-6; p += st){ const k = p % 50 === 0 ? .82 : p % 10 === 0 ? .56 : p % 5 === 0 ? .4 : .24; s += `<line x1="${f1(X(p))}" y1="${f1(up ? y : y + h)}" x2="${f1(X(p))}" y2="${f1(up ? y + h * k : y + h - h * k)}" stroke="${col}" stroke-width="${p % 10 ? 1 : 1.5}" opacity=".85"/>`; }
    if(o.band && Math.abs(o.band[1] - o.band[0]) > 1e-6){ const [p0, p1, bc] = o.band; s += `<rect x="${f1(X(p0))}" y="${f1(y)}" width="${f1(X(p1) - X(p0))}" height="${f1(h)}" fill="${bc}" opacity=".32"/><rect x="${f1(X(p0))}" y="${f1(y)}" width="${f1(X(p1) - X(p0))}" height="${f1(h)}" fill="none" stroke="${bc}" stroke-width="2.4"/>`; }
    if(o.pin) s += `<line x1="${f1(X(100))}" y1="${f1(o.pin[0])}" x2="${f1(X(100))}" y2="${f1(o.pin[1])}" stroke="${col}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    sp.push(rawS(key, s, { z:o.pin ? 2 : 1, o:op }));
    /* its numbers: the pill for 100% and the marks first, then the easy ones that still have room */
    const fs = u * 1.02, ly = up ? y - u * .5 : y + h + u * 1.28, M = [[100, o.dec ? "1" : "100%", "pin", 1]].concat((o.marks || []).filter(m => m[3] == null || m[3] > .01)).map((m, i) => ({ m, i, w:txW(m[1], fs, "ui") + u * .62 })).sort((a, b) => a.m[0] - b.m[0] || a.i - b.i), rc = G.rc, x0 = (rc ? rc.x0 : 0) + 2, x1 = (rc ? rc.x1 : G.W) - 2, c = spreadX(M.map(a => [X(a.m[0]), a.w]), x0, x1, u * .22), B = M.map((a, j) => [c[j] - a.w / 2, c[j] + a.w / 2]);
    M.forEach((a, j) => { const [p, t, cc, q] = a.m, pin = cc === "pin", k = pin ? "P" : a.i, xx = X(p), oo = op * (q == null ? 1 : q); sp.push(rawS(`${key}m${k}`, `<path d="M${f1(xx)} ${f1(up ? y + h * .5 : y + h * .5)}L${f1(xx)} ${f1(up ? y - u * .1 : y + h + u * .1)}L${f1(c[j])} ${f1(up ? ly + u * .3 : ly - u * .9)}" fill="none" stroke="${pin ? col : cc}" stroke-width="2.4"/><rect x="${f1(c[j] - a.w / 2)}" y="${f1(ly - fs * .98)}" width="${f1(a.w)}" height="${f1(fs * 1.36)}" rx="${f1(fs * .42)}" fill="${pin ? col : "#fff"}" stroke="${pin ? col : cc}" stroke-width="2"/>`, { z:2, o:oo })); sp.push(txS(`${key}n${k}`, c[j], ly, t, { fs, c:pin ? "#fff" : cc, cls:"ui", fix:true, own:true, halo:false, z:3, o:oo })); });
    const every = [10, 20, 25, 50].find(z => px * z >= txW(o.dec ? "0.25" : "150%", fs * .84, "ui") + u * .5) || 100, L = o.nums ? o.nums.slice() : []; if(!o.nums) for(let p = 0; p <= mx + 1e-6; p += every) L.push(p);
    L.forEach(p => { if(p > mx + 1e-6) return; const t = o.dec ? vs(p / 100, 2) : p ? `${p}%` : "0%", w = txW(t, fs * .84, "ui") + u * .5, x = clamp(X(p), x0 + w / 2, x1 - w / 2); if(B.some(b => Math.min(b[1], x + w / 2) - Math.max(b[0], x - w / 2) > 0)) return; B.push([x - w / 2, x + w / 2]); sp.push(txS(`${key}s${p}`, x, ly, t, { fs:fs * .84, c:"#8b5cf6", cls:"ui", fix:true, own:true, z:2, o:op })); });
  }
  /* a row of numbers and signs (as sumS), made smaller when it is too wide */
  function eqS(sp, key, x, y, L, fs, maxW, o){ if(o != null && o < .01) return 0; const g = z => { let w = 0; L.forEach(a => { w += a[0] === "f" ? fracW(a[1], a[2], z) : a[0] === "x" ? nmW(a[1], z * 1.1) : txW(a[1], z * 1.05) + (a[1].length < 2 ? z * .5 : z * .24); }); return w; }, f = Math.min(fs, fs * maxW / Math.max(1, g(fs))), n = sp.length; sumS(sp, key, x, y, L, f, 9); if(o != null && o < 1) for(let i = n; i < sp.length; i++) sp[i].o *= o; return f; }

  /* ---------------- questions ---------------- */
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function wrongs(v, L){ const seen = [v]; return L.filter(z => z && isFinite(z[2]) && !seen.some(x => Math.abs(x - z[2]) < 1e-6 * Math.max(1, Math.abs(x))) && seen.push(z[2])).map(z => [z[0], z[1]]); }
  const askV = (q1, right, v, L, o) => { let W = wrongs(v, L); if(o && o.u && !UN[o.u] && isInt(v)){ const I = wrongs(v, L.filter(z => z && isInt(r6(z[2])))); if(I.length > 1) W = I; } return askD(q1, [right].concat(W), o && o.ms ? { ms:o.ms } : null); };


  /* =====================================================================
     THE QUESTIONS. Every number in them is made up
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], NQ = t => N_(t).q, R1 = n => rat(n, 1);
  const T3 = 100 / 3, near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  /* a or an: an $80 ticket, an 11 km ride */
  const aN = h => `${/^(8|11(?!\d)|18(?!\d))/.test(String(h).replace(/<[^>]+>/g, "").replace("$", "")) ? "an" : "a"} ${h}`, AN = h => cap(aN(h));
  /* is it a tidy amount: cents, or no more than two decimal places; whole for things that are counted */
  const tidy = (v, u) => isInt(r6(v * (!UN[u] ? 1 : u === "$" ? 100 : u === "c" || u === "min" || u === "mL" || u === "g" || u === "cm" ? 1 : 10)));
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };

  /* ---------------- tab 1: part of what? a is the part, in ua; b is the whole, in ub ---------------- */
  const PT1 = {
    shots:{ t:"Shots", ua:"shots", ub:"shots", q:(a, b) => `Ava takes ${b} shots, and ${a} go in.`, ask:"What percentage go in?", w:"all of her shots", b:[10, 20, 25, 40, 50] },
    test:{ t:"A quiz", ua:"marks", ub:"marks", q:(a, b) => `Leo gets ${a} out of ${b} in a quiz.`, ask:"What percentage is that?", w:"all of the marks", b:[10, 20, 25, 40, 50] },
    seats:{ t:"On the bus", ua:"seats", ub:"seats", q:(a, b) => `${a} of the ${b} seats on a bus are taken.`, ask:"What percentage are taken?", w:"all of the seats", b:[20, 40, 50] },
    save:{ t:"Saving up", ua:"$", ub:"$", q:(a, b) => `You have saved ${a} of the ${b} you need.`, ask:"What percentage have you saved?", w:"all that you need", b:[20, 40, 50, 80, 60] },
    film:{ t:"A film", ua:"min", ub:"h", q:(a, b) => `You have watched ${a} of a film that is ${b} long.`, ask:"What percentage have you watched?", w:"the whole film", b:[1.5, 2, 2, 2.5, 3] },
    rib:{ t:"Ribbon", ua:"cm", ub:"m", q:(a, b) => `${a} is cut off a ${b} roll of ribbon.`, ask:"What percentage is cut off?", w:"the whole roll", b:[2, 3, 4, 5] },
    bot:{ t:"Water", ua:"mL", ub:"L", q:(a, b) => `${a} is gone from a ${b} bottle of water.`, ask:"What percentage is gone?", w:"the whole bottle", b:[1, 2, 3] },
    flo:{ t:"Flour", ua:"g", ub:"kg", q:(a, b) => `You use ${a} of flour from a ${b} bag.`, ask:"What percentage do you use?", w:"the whole bag", b:[1, 2, 5] },
    run:{ t:"A fun run", ua:"m", ub:"km", q:(a, b) => `You have run ${a} of a ${b} race.`, ask:"What percentage have you run?", w:"the whole race", b:[2, 3, 4, 5] },
    coin:{ t:"Pocket money", ua:"c", ub:"$", q:(a, b) => `You spend ${a} of your ${b}.`, ask:"What percentage do you spend?", w:"all of your money", b:[2, 4, 5], lim:99 },
    pool:{ t:"The pool", ua:"h", ub:"days", q:a => `The pool is open for ${a} a day.`, ask:"What percentage of the day is that?", w:"the whole day", b:[1], lim:18 },
    plant:{ t:"A sunflower", ua:"m", ub:"cm", over:1, q:(a, b) => `A sunflower was ${b} tall. Now it is ${a} tall.`, ask:"What percentage of its old height is it now?", w:"its old height", n:"its height now", d:[[1.1, 40], [1.2, 50], [1.4, 80], [1.5, 60], [1.5, 40]] },
    pup:{ t:"A puppy", ua:"kg", ub:"g", over:1, q:(a, b) => `A puppy had a mass of ${b}. Now it is ${a}.`, ask:"What percentage of its old mass is it now?", w:"its old mass", n:"its mass now", d:[[2, 800], [1.2, 800], [1.6, 500], [1.5, 400]] },
    prac:{ t:"Guitar practice", ua:"h", ub:"min", over:1, q:(a, b) => `Mia practised for ${b} on Monday and ${a} on Tuesday.`, ask:"What percentage of Monday’s time is Tuesday’s?", w:"Monday’s time", n:"Tuesday’s time", d:[[1, 40], [1.5, 40], [1, 48], [1.5, 60]] },
    goal:{ t:"A goal", ua:"$", ub:"$", over:1, q:(a, b) => `Sam wanted to save ${b}. He saved ${a}.`, ask:"What percentage of his goal did he save?", w:"his goal", n:"what he saved", d:[[50, 40], [60, 50], [100, 80], [90, 60], [70, 40]] },
    own:{ t:"Your own", q:(a, b) => `${a} out of ${b}.`, ask:"What percentage is that?", w:"the whole" }, ownO:{ t:"Your own", over:1, q:(a, b) => `Compare ${a} with ${b}.`, ask:"What percentage of it is that?", w:"what you compare with", n:"what you have" }
  };
  /* two parts, and the whole isn’t given */
  const MX1 = {
    mar:{ t:"Marbles", q:(a, b) => `A bag has ${a} red marbles and ${b} blue marbles.`, ask:"What percentage are red?", ask2:"What percentage are blue?", a:"red", b:"blue", w:"all of the marbles", u:"marbles" },
    pet:{ t:"A shelter", q:(a, b) => `An animal shelter has ${a} dogs and ${b} cats.`, ask:"What percentage are dogs?", ask2:"What percentage are cats?", a:"dogs", b:"cats", w:"all of the animals", u:"animals" },
    win:{ t:"A season", q:(a, b) => `A team wins ${a} games and loses ${b}.`, ask:"What percentage does it win?", ask2:"What percentage does it lose?", a:"won", b:"lost", w:"all of the games", u:"games" },
    dri:{ t:"A drink", q:(a, b) => `A drink is ${a}\u00a0mL of juice and ${b}\u00a0mL of water.`, ask:"What percentage is juice?", ask2:"What percentage is water?", a:"juice", b:"water", w:"the whole drink", u:"mL", k:10 }
  };
  const mixQ = L => { const c = pick(["mar", "pet", "win", "dri"]), [a, b] = pick(L), k = MX1[c].k || 1; return { kind:"mix", c, a:a * k, b:b * k }; };
  function mkPart(l){
    const go = (cs, ps, ok) => until(() => { const c = pick(cs), C = PT1[c], b = pick(C.b), p = pick(ps), f = UN[C.ub] && C.ua !== C.ub ? UN[C.ub][1] / UN[C.ua][1] : 1, a = r6(b * f * p / 100); return { kind:"part", c, a, b, f, p }; }, q => tidy(q.a, PT1[q.c].ua) && (PT1[q.c].ua !== "$" || isInt(q.a)) && q.a > 0 && q.a <= (PT1[q.c].lim || 1e9) && (!ok || ok(q)), { kind:"part", c:"film", a:45, b:2 }), cl = q => ({ kind:q.kind, c:q.c, a:q.a, b:q.b }), CT = ["shots", "test", "seats", "save"], UT = ["film", "rib", "bot", "flo", "run", "coin"];
    if(l === "sweet") return cl(go(CT, [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]));
    if(l === "mild") return Math.random() < .25 ? cl(go(CT, [15, 35, 45, 55, 65, 85, 95, 5, 12, 24, 36, 48])) : cl(go(UT.concat("pool"), [5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65, 75, 80, 85]));
    if(l === "med") return Math.random() < .42 ? mixQ([[8, 12], [6, 14], [9, 16], [3, 9], [12, 28], [18, 32], [7, 13], [4, 16], [15, 35], [12, 8], [28, 12]]) : cl(go(UT.concat("pool"), [12.5, 37.5, 62.5, 87.5, 2.5, 7.5, 22.5, T3, 2 * T3, 17.5]));
    if(Math.random() < .3) return mixQ([[15, 25], [10, 6], [5, 35], [10, 20], [21, 35], [25, 15], [40, 20]]);
    const c = pick(["plant", "pup", "prac", "goal"]), z = pick(PT1[c].d); return { kind:"part", c, a:z[0], b:z[1] };
  }

  /* ---------------- tab 2: p of A. p is written as a percentage, a fraction or a decimal ---------------- */
  const CT2 = {
    bike:{ t:"A deposit", u:"$", q:(p, A) => `The deposit on ${aN(A)} bike is ${p} of the price.`, ask:"How much is the deposit?", A:[120, 160, 200, 240, 360, 400, 480, 600] },
    pay:{ t:"Saving", u:"$", q:(p, A) => `You save ${p} of the ${A} you earn.`, ask:"How much do you save?", A:[40, 60, 80, 90, 120, 140, 160] },
    snack:{ t:"A snack", u:"g", pc:1, q:(p, A) => `${AN(A)} snack is ${p} sugar.`, ask:"How much sugar is that?", A:[40, 60, 80, 120, 200, 250] },
    camp:{ t:"Camp", u:"students", q:(p, A) => `${p} of the ${A} at a camp are new.`, ask:"How many are new?", A:[40, 60, 80, 120, 160, 200] },
    ride:{ t:"A bike ride", u:"km", q:(p, A) => `You have done ${p} of ${aN(A)} ride.`, ask:"How far is that?", A:[20, 40, 50, 60, 80, 90] },
    tank:{ t:"A water tank", u:"L", q:(p, A) => `${AN(A)} tank is ${p} full.`, ask:"How much water is in it?", A:[40, 60, 80, 120, 200, 240, 300] },
    fence:{ t:"A fence", u:"m", q:(p, A) => `You have painted ${p} of ${aN(A)} fence.`, ask:"How much is painted?", A:[20, 24, 30, 40, 50, 60] },
    own:{ t:"Your own", u:"", q:(p, A) => `${p} of ${A}.`, ask:"How much is that?" }
  };
  const CM2 = { med:[[40, 60, 25, 100], [50, 30, 20, 80], [30, 50, 20, 80], [60, 20, 10, 150], [75, 40, 50, 70], [25, 80, 15, 120], [40, 50, 30, 60], [10, 90, 5, 200]], spicy:[[30, 80, 80, 30], [15, 60, 60, 15], [35, 20, 20, 35], [12, 50, 50, 12], [64, 25, 25, 64], [12.5, 80, 5, 220], [45, 40, 15, 120], [2.5, 200, 8, 60], [36, 75, 75, 36]] };
  function mkOf(l){
    const P = { sweet:[50, 25, 10, 20], mild:[5, 1, 30, 75, 40, 70, 60, 5], med:[35, 15, 45, 12, 65, 85, 21, 6, 55], spicy:[2.5, 12.5, 17.5, .5, 22.5, 7.5, 37.5, 8] }[l], F = { sweet:["1/2", "1/4", "1/5", "1/3"], mild:["3/4", "2/5", "2/3", "3/5"], med:["3/8", "5/8", "5/6", "7/10", "4/5"], spicy:["7/8", "5/12", "4/9", "3/8"] }[l], D = { sweet:["0.5", "0.1"], mild:["0.3", "0.7", "0.9", "0.2"], med:["0.35", "0.45", "0.15", "0.85", "0.6"], spicy:["0.05", "0.125", "0.75", "0.95"] }[l];
    if((l === "med" || l === "spicy") && Math.random() < .3){ const z = pick(CM2[l]); return Math.random() < .5 ? { kind:"cmp", p:z[0], A:z[1], r:z[2], B:z[3] } : { kind:"cmp", p:z[2], A:z[3], r:z[0], B:z[1] }; }
    const pc = Math.random() < .55;
    return until(() => { const c = pick(["bike", "pay", "snack", "camp", "ride", "tank", "fence"]), p = pc ? `${pick(P)}%` : pick(Math.random() < .6 ? F : D); return { kind:"of", c, p, A:pick(CT2[c].A) }; }, q => {
      const C = CT2[q.c], v = NQ(q.p), x = q.A * v.n / v.d; if(C.pc && !/%/.test(q.p) || !tidy(x, C.u) || !isInt(r6(x * 100))) return false; if(l === "sweet" && !isInt(x)) return false;
      if(C.u !== "$" && C.u !== "km" && C.u !== "m" && !isInt(x)) return false; return /%/.test(q.p) ? true : isInt(r6(q.A / v.d * 100));
    }, { kind:"of", c:"pay", p:"30%", A:80 });
  }

  /* ---------------- tab 3: up and down ---------------- */
  const CT3 = {
    gst:{ t:"Adding GST", u:"$", up:1, fix:10, q:A => `A plumber charges ${A}. GST adds 10%.`, ask:"What do you pay?", nw:"the price with GST", A:[60, 80, 120, 150, 240] },
    tick:{ t:"A ticket", u:"$", up:1, q:(A, p) => `${AN(A)} ticket goes up by ${p}.`, ask:"What does it cost now?", nw:"the new price", A:[20, 40, 60, 80, 120] },
    club:{ t:"A club", u:"members", up:1, q:(A, p) => `A club had ${A}. This year it has ${p} more.`, ask:"How many does it have now?", nw:"the number now", nq:"So how many are there now?", A:[40, 60, 80, 120, 200] },
    cer:{ t:"A bigger box", u:"g", up:1, q:(A, p) => `${AN(A)} box of cereal now has ${p} more in it.`, ask:"How much is in it now?", nw:"the amount now", nq:"So how much is in it now?", A:[200, 250, 400, 500] },
    pay:{ t:"A pay rise", u:"$", up:1, q:(A, p) => `Ava earns ${A} a week. She gets a ${p} rise.`, ask:"What does she earn now?", nw:"her new pay", A:[80, 120, 160, 200, 240] },
    sale:{ t:"A sale", u:"$", q:(A, p) => `${AN(A)} jumper has ${p} off.`, ask:"What does it cost now?", nw:"the sale price", A:[20, 40, 60, 80, 120] },
    tank:{ t:"A water tank", u:"L", q:(A, p) => `A tank has ${A} of water in it. ${cap(p)} of it is used.`, ask:"How much is left?", nw:"what is left", nq:"So how much is left?", A:[60, 80, 120, 200, 400] },
    bill:{ t:"A phone bill", u:"$", q:(A, p) => `${AN(A)} phone bill goes down by ${p}.`, ask:"How much is it now?", nw:"the new bill", A:[40, 60, 80] },
    ownU:{ t:"Your own", u:"", up:1, q:(A, p) => `${A} goes up by ${p}.`, ask:"What is it now?", nw:"the new amount" }, ownD:{ t:"Your own", u:"", q:(A, p) => `${A} goes down by ${p}.`, ask:"What is it now?", nw:"the new amount" }
  };
  const CP3 = {
    game:{ t:"A game", u:"$", q:(a, b) => `A game goes from ${a} to ${b}.`, w:"the first price", n:"the price now" },
    pla:{ t:"A plant", u:"cm", up:1, q:(a, b) => `A plant grows from ${a} to ${b}.`, w:"its first height", n:"its height now" },
    clu:{ t:"A club", u:"members", q:(a, b) => `A club goes from ${a} to ${b}.`, w:"the first number", n:"the number now" },
    own:{ t:"Your own", u:"", q:(a, b) => `It goes from ${a} to ${b}.`, w:"the first amount", n:"the amount now" }
  };
  const PC3 = { mild:[[40, 50], [20, 25], [50, 60], [80, 100], [50, 75], [40, 60], [50, 40], [100, 80], [80, 60], [40, 30], [20, 30]], med:[[60, 75], [25, 30], [200, 250], [80, 92], [40, 46], [60, 72], [60, 45], [120, 90], [50, 35], [75, 60], [40, 34], [80, 68]], spicy:[[80, 90], [40, 45], [24, 27], [80, 70], [40, 35], [60, 80], [90, 120], [30, 20], [24, 15]] };
  const TW3 = [[100, 20, -20], [200, 10, -10], [50, 20, -20], [80, 25, -25], [100, 50, -50], [100, -20, -10], [200, -10, -10], [100, 10, 10], [80, -50, 50], [40, 25, -20], [100, -20, 25], [200, -25, -20], [400, 5, -5], [50, 20, 20], [60, -50, -50], [80, -25, 25]];
  function mkChg(l){
    const P = { sweet:[10, 50, 25, 20], mild:[20, 5, 30, 75, 40], med:[15, 35, 12, 8, 45, 60, 2.5], spicy:[12.5, 7.5, 17.5, 65, 22.5] }[l], x = Math.random();
    if(l === "spicy" && x < .6){ const z = pick(TW3); return { kind:"two", A:z[0], p:z[1], r:z[2] }; }
    if(l !== "sweet" && x > .55){ const z = pick(PC3[l]); let c; do c = pick(["game", "pla", "clu"]); while(CP3[c].up && z[1] < z[0]); return { kind:"pch", c, a:z[0], b:z[1] }; }
    return until(() => { const c = pick(["gst", "tick", "club", "cer", "pay", "sale", "sale", "tank", "bill"]), C = CT3[c]; return { kind:"chg", c, A:pick(C.A), p:C.fix || pick(P) }; }, q => { const C = CT3[q.c], v = q.A * q.p / 100; return tidy(v, C.u) && (C.u === "$" || isInt(v)) && (l !== "sweet" || isInt(v)); }, { kind:"chg", c:"tick", A:60, p:20 });
  }

  /* ---------------- tab 4: back to the start. k: the percentage that is known, v: how much that is ---------------- */
  const CT4 = {
    sch:{ t:"Walking to school", u:"students", q:(k, v) => `${k} of a year group walk to school. That is ${v}.`, ask:"How many are in the year group?", w:"the whole year group", lo:"The ones who walk", A:[40, 60, 80, 120, 200] },
    tank:{ t:"A water tank", u:"L", q:(k, v) => `A tank is ${k} full. It has ${v} in it.`, ask:"How much does a full tank hold?", w:"a full tank", lo:"The water in it now", A:[40, 60, 80, 120, 200, 300] },
    save:{ t:"Saving up", u:"$", q:(k, v) => `You have saved ${v}. That is ${k} of what you need.`, ask:"How much do you need?", w:"all that you need", lo:"What you have saved", A:[40, 60, 75, 80, 120, 150, 200] },
    ride:{ t:"A bike ride", u:"km", q:(k, v) => `You have ridden ${v}. That is ${k} of the way.`, ask:"How long is the whole ride?", w:"the whole ride", lo:"What you have ridden", A:[20, 30, 40, 50, 60, 80] },
    sale:{ t:"A sale", u:"$", ch:-1, q:(k, v, d) => `After ${d} off, a jacket costs ${v}.`, ask:"What did it cost before?", w:"the price before", lo:"The sale price", A:[40, 50, 60, 75, 80, 90, 120, 200] },
    val:{ t:"A used phone", u:"$", ch:-1, q:(k, v, d) => `A phone has lost ${d} of its value. Now it is worth ${v}.`, ask:"What was it worth when it was new?", w:"its value when it was new", lo:"Its value now", A:[200, 300, 400, 500, 600, 800] },
    rise:{ t:"A ticket", u:"$", ch:1, q:(k, v, d) => `After going up by ${d}, a ticket costs ${v}.`, ask:"What did it cost before?", w:"the price before", lo:"The price now", A:[20, 40, 50, 60, 80, 120] },
    pup:{ t:"A puppy", u:"kg", ch:1, q:(k, v, d) => `A puppy’s mass has gone up by ${d}. Now it is ${v}.`, ask:"What was it before?", w:"its mass before", lo:"Its mass now", A:[2, 4, 5, 8, 10] },
    own:{ t:"Your own", u:"", q:(k, v) => `${v} is ${k} of it.`, ask:"How much is all of it?", w:"all of it", lo:"The amount you know" }, ownD:{ t:"Your own", u:"", ch:-1, q:(k, v, d) => `After ${d} off, it is ${v}.`, ask:"How much was it before?", w:"the amount before", lo:"The amount now" }, ownU:{ t:"Your own", u:"", ch:1, q:(k, v, d) => `After going up by ${d}, it is ${v}.`, ask:"How much was it before?", w:"the amount before", lo:"The amount now" }
  };
  /* the size of the parts to go back by: the easy ones, or 1% */
  const blockOf = k => k >= 5 && isInt(100 / k) ? k : k % 25 === 0 ? 25 : k % 10 === 0 ? 10 : 1;
  const GSTX = ["pair of shoes", "meal", "haircut", "football", "backpack", "taxi ride"];
  function mkBack(l){
    const G_ = { mild:[110, 220, 330, 440, 55], med:[22, 33, 44, 66, 88, 132, 165, 275], spicy:[38.5, 71.5, 49.5, 27.5, 5.5, 93.5] }[l]; if(G_ && Math.random() < .3) return { kind:"gst", T:pick(G_), c:rnd(0, 5) };
    const pt = ["sch", "tank", "save", "ride"], dn = ["sale", "val"], up = ["rise", "pup"];
    return until(() => {
      let c, k; if(l === "sweet"){ c = pick(pt); k = pick([50, 25, 20, 10]); } else if(l === "mild"){ c = pick(pt); k = pick([75, 30, 40, 80, 60, 70, 90]); }
      else if(l === "med"){ c = pick(dn.concat(up)); k = c === "sale" || c === "val" ? 100 - pick([20, 10, 25, 30, 40]) : 100 + pick([10, 20, 25, 50, 30]); } else { c = pick(pt.concat(dn, up)); k = CT4[c].ch === -1 ? 100 - pick([15, 35, 5, 12]) : CT4[c].ch === 1 ? 100 + pick([15, 5, 12, 35]) : pick([85, 35, 64, 45, 12, 65]); }
      const A = pick(CT4[c].A); return { kind:"rev", c, k, v:r6(A * k / 100), A };
    }, q => { const u = CT4[q.c].u, g = blockOf(q.k); return tidy(q.v, u) && (l === "spicy" || u === "$" || u === "kg" || isInt(q.v)) && (UN[u] || isInt(r6(q.A * g / 100))) && isInt(r6(q.A * g)) && (l !== "sweet" || isInt(q.v)); }, { kind:"rev", c:"save", k:80, v:60, A:75 });
  }

  /* ---------------- tab 5: profit and loss ---------------- */
  const CT5 = [["Sam", "a bike", "He"], ["Ava", "a guitar", "She"], ["Leo", "a skateboard", "He"], ["Mia", "a jacket", "She"], ["A shop", "a lamp", "It"], ["A market stall", "a rug", "It"]];
  const PL5 = { sweet:[[40, 50], [50, 100], [20, 25], [80, 100], [40, 80], [50, 40], [100, 80], [100, 50], [60, 120]], mild:[[60, 80], [30, 40], [50, 75], [75, 100], [80, 64], [60, 75], [120, 150], [90, 120], [100, 125], [25, 20], [80, 60], [120, 90]], med:[[32, 40], [64, 80], [48, 60], [60, 96], [50, 80], [40, 64], [80, 50], [96, 60], [50, 200], [40, 100], [20, 50], [100, 40], [75, 120], [36, 60], [60, 36]] };
  const PC5 = [[60, 20], [50, 25], [100, 25], [120, 20], [150, 50], [60, 50], [30, 20], [110, 10], [90, 50], [200, 25], [240, 20], [220, 10]];
  function mkProf(l){
    const c = rnd(0, 5), x = Math.random(), pl = L => { const z = pick(L); return { kind:"pl", c, a:z[0], b:z[1] }; };
    if(l === "sweet" || l === "mild") return pl(PL5[l]);
    if(l === "med") return x < .55 ? pl(PL5.med) : until(() => ({ kind:"price", c, A:pick([40, 60, 80, 120, 200, 160]), p:pick([15, 30, 35, 45, 60, 20, -10, -15, -30, -45]) }), q => isInt(q.A * q.p / 100), { kind:"price", c, A:80, p:35 });
    if(x < .7){ const z = pick(PC5); return { kind:"pco", c, S:z[0], p:z[1] }; } return pl(PL5.med);
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"part", c:"shots", a:12, b:20 }, mild:{ kind:"part", c:"film", a:30, b:2 }, med:{ kind:"part", c:"film", a:45, b:2 }, spicy:{ kind:"part", c:"plant", a:1.1, b:40 } },
    2:{ sweet:{ kind:"of", c:"pay", p:"25%", A:80 }, mild:{ kind:"of", c:"pay", p:"30%", A:80 }, med:{ kind:"of", c:"pay", p:"35%", A:80 }, spicy:{ kind:"cmp", p:30, A:80, r:80, B:30 } },
    3:{ sweet:{ kind:"chg", c:"sale", A:40, p:25 }, mild:{ kind:"chg", c:"tick", A:60, p:20 }, med:{ kind:"pch", c:"game", a:40, b:46 }, spicy:{ kind:"two", A:100, p:20, r:-20 } },
    4:{ sweet:{ kind:"rev", c:"tank", k:25, v:15, A:60 }, mild:{ kind:"rev", c:"save", k:80, v:60, A:75 }, med:{ kind:"rev", c:"sale", k:80, v:60, A:75 }, spicy:{ kind:"rev", c:"sale", k:85, v:68, A:80 } },
    5:{ sweet:{ kind:"pl", c:0, a:40, b:50 }, mild:{ kind:"pl", c:1, a:60, b:80 }, med:{ kind:"pl", c:2, a:50, b:80 }, spicy:{ kind:"pco", c:3, S:60, p:20 } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mkPart, mkOf, mkChg, mkBack, mkProf][t - 1](l);
    return Object.assign({ tab:t, l }, q);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(q.kind !== lastK) break; } lastK = q.kind; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 5 ? "sweet" : "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.c, q.a, q.b, q.p, q.A, q.r, q.B, q.k, q.v, q.T, q.S, q.ua, q.ub, q.u]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-FRC-C-01", "Represents and operates with fractions, decimals and percentages to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "part"){
      const C = R.C = PT1[q.c], ua = R.ua = q.ua || C.ua, ub = R.ub = q.ub || C.ub, z = sameU(q.a, ua, q.b, ub); Object.assign(R, { A:z.a, B:z.b, u:z.u, f:z.f, dif:ua !== ub, over:z.a > z.b }); R.r = rat(R.A, R.B); R.p = R.A / R.B * 100; const cnt = !UN[ub];
      R.aH = amH(q.a, ua); R.bH = amH(q.b, ub); R.AH = amH(R.A, R.u); R.BH = amH(R.B, R.u); R.txt = C.q(cnt ? vs(q.a) : R.aH, cnt ? vs(q.b) : R.bH);
      const dn = R.p <= 50 && (UN[ub] || isInt(R.B / 2)); R.B2 = dn ? R.B / 2 : R.B * 2; R.b2H = amH(dn ? q.b / 2 : q.b * 2, ub); R.p2 = R.A / R.B2 * 100; R.dn = dn; return R;
    }
    if(K === "mix"){ const C = R.C = MX1[q.c]; R.A = q.a; R.O = q.b; R.B = q.a + q.b; R.u = C.u; R.r = rat(R.A, R.B); R.p = R.A / R.B * 100; R.txt = C.q(vs(q.a), vs(q.b)); return R; }
    if(K === "of"){
      const C = R.C = CT2[q.c]; R.u = q.u != null ? q.u : C.u; R.A = q.A; R.P = N_(q.p); R.p = R.P.q.n / R.P.q.d * 100; R.v = q.A * R.P.q.n / R.P.q.d; R.pc = R.P.k === "p"; R.fd = !R.pc && !(R.P.k === "d" && R.P.dp !== 1 || R.P.k === "m"); R.PH = nmH(R.P); R.AH = amH(q.A, R.u); R.vH = amH(R.v, R.u); R.n = R.P.k === "f" ? R.P.n : Math.round(R.P.q.v * 10); R.d = R.P.k === "f" ? R.P.d : 10; R.txt = C.q(R.PH, R.AH);
      R.pl = planP(R.p); if(Math.abs(R.pl.reduce((s, z) => s + z[0] * z[1], 0) - R.p) > 1e-6 || R.pl.length > 3){ R.pl = [[1, R.p]]; R.odd = true; } R.sg = R.pl.length === 1 && R.pl[0][1] === 1 && R.pl[0][0] !== 5 && R.pl[0][0] !== 2.5 && R.pl[0][0] !== .5 && isInt(100 / R.pl[0][0]); R.base = R.sg || R.pl[0][0] === 25 ? R.pl[0][0] : R.pl[0][0] >= 2.5 ? 10 : 1; return R;
    }
    if(K === "cmp"){ R.v = q.A * q.p / 100; R.w = q.B * q.r / 100; R.s = near0(R.v, R.w) ? "s" : R.v > R.w ? "a" : "b"; R.u = "$"; return R; }
    if(K === "chg"){ const C = R.C = CT3[q.c]; R.u = q.u != null ? q.u : C.u; R.up = !!C.up; R.A = q.A; R.c = q.A * q.p / 100; R.N = R.up ? q.A + R.c : q.A - R.c; R.k = R.up ? 100 + q.p : 100 - q.p; R.AH = amH(q.A, R.u); R.cH = amH(R.c, R.u); R.NH = amH(R.N, R.u); R.txt = C.q(R.AH, pH(q.p)); return R; }
    if(K === "pch"){ const C = R.C = CP3[q.c]; R.u = q.u != null ? q.u : C.u; R.up = q.b > q.a; R.A = q.a; R.N = q.b; R.c = Math.abs(q.b - q.a); R.p = R.c / q.a * 100; R.p2 = R.c / q.b * 100; R.k = q.b / q.a * 100; R.AH = amH(q.a, R.u); R.NH = amH(q.b, R.u); R.cH = amH(R.c, R.u); R.txt = C.q(R.AH, R.NH); return R; }
    if(K === "two"){ R.u = q.u != null ? q.u : "$"; R.m1 = 1 + q.p / 100; R.m2 = 1 + q.r / 100; R.A = q.A; R.B = q.A * R.m1; R.N = R.B * R.m2; R.k = R.m1 * R.m2 * 100; R.opp = q.p * q.r < 0; R.s = near0(R.k, 100) ? "s" : R.k > 100 ? "m" : "l"; R.sum = 100 + q.p + q.r; R.AH = amH(R.A, R.u); R.BH = amH(R.B, R.u); R.NH = amH(R.N, R.u); return R; }
    if(K === "rev"){ const C = R.C = CT4[q.c]; R.u = q.u != null ? q.u : C.u; R.k = q.k; R.v = q.v; R.A = q.v / q.k * 100; R.ch = C.ch || 0; R.d = Math.abs(100 - q.k); R.g = blockOf(q.k); R.n = q.k / R.g; R.m = 100 / R.g; R.one = q.v / R.n; R.vH = amH(q.v, R.u); R.AH = amH(R.A, R.u); R.oH = amH(R.one, R.u); R.txt = C.q(pH(q.k), R.vH, pH(R.d)); return R; }
    if(K === "gst"){ R.T = q.T; R.u = "$"; R.g = q.T / 11; R.A = q.T - R.g; R.x = GSTX[q.c || 0]; R.TH = amH(q.T, "$"); R.gH = amH(R.g, "$"); R.AH = amH(R.A, "$"); R.txt = `A ${R.x} costs ${R.TH}. The price includes GST.`; return R; }
    const [who, what, He] = CT5[q.c || 0]; R.who = who; R.what = what; R.He = He; R.u = "$";
    if(K === "pl"){ R.a = q.a; R.b = q.b; R.up = q.b > q.a; R.c = Math.abs(q.b - q.a); R.p = R.c / q.a * 100; R.p2 = R.c / q.b * 100; R.w = R.up ? "profit" : "loss"; R.aH = amH(q.a, "$"); R.bH = amH(q.b, "$"); R.cH = amH(R.c, "$"); R.txt = `${who} buys ${what} for ${R.aH} and sells it for ${R.bH}.`; return R; }
    if(K === "price"){ R.a = q.A; R.up = q.p > 0; R.pp = Math.abs(q.p); R.c = q.A * R.pp / 100; R.b = q.A + (R.up ? R.c : -R.c); R.k = 100 + q.p; R.w = R.up ? "profit" : "loss"; R.aH = amH(q.A, "$"); R.cH = amH(R.c, "$"); R.bH = amH(R.b, "$"); R.txt = `${who} buys ${what} for ${R.aH}, and sells it at a ${R.w} of ${pH(R.pp)} of the cost.`; return R; }
    R.b = q.S; R.p = q.p; R.a1 = q.S / (1 + q.p / 100); R.a2 = q.S * (1 - q.p / 100); R.c1 = q.S - R.a1; R.c2 = q.S - R.a2; R.bH = amH(q.S, "$"); R.txt = `${who} sells ${what} for ${R.bH}. The profit is ${pH(q.p)}.`; return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["whole", "unit", "frac", "pct", "same", "rest", "one", "build", "sum", "all", "pc", "mul", "a", "b", "chg", "add", "back", "whole2", "is", "und", "bef", "pr", "cost", "sell", "c1", "c2", "c3"];
  const STEPS = { part:stepsPart, mix:stepsMix, of:stepsOf, cmp:stepsCmp, chg:stepsChg, pch:stepsPch, two:stepsTwo, rev:stepsRev, gst:stepsGst, pl:stepsPl, price:stepsPrice, pco:stepsPco };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const nw = t => `<span class="nw">${t}</span>`, PP = p => `<b class="cTimes">${pH(p)}</b>`, frH = r => r.d === 1 ? vs(r.n) : FR(vs(r.n), vs(r.d)), about = p => pX(p) ? "" : "about ";
  const isnt = (p, v, u) => near0(p, v) ? null : [amH(p, u), `${pH(p)} isn’t ${amH(p, u)}. It is ${vs(p, 2)} out of every 100.`, p];

  /* ---------------- tab 1: part of what? ---------------- */
  /* a fraction as a percentage, and how */
  const howP = (r, p) => r.d === 1 ? `${vs(r.n)} ${r.n === 1 ? "whole" : "wholes"}, and each one is 100%.` : 100 % r.d === 0 && r.d < 100 ? `${frH(r)} = ${FR(vs(r.n * 100 / r.d), 100)}.` : r.d === 100 ? "it is already out of 100." : isInt(r6(r.v * 1e5)) ? `${vs(r.n)} ÷ ${vs(r.d)} = ${vs(r.v, 5)}, and × 100.` : `${vs(r.n)} ÷ ${vs(r.d)} = ${vs(Math.floor(r.v * 1000 + 1e-9) / 1000, 3)}…, and × 100.`;
  const lnF = (A, B, r) => near0(A, r.n) && near0(B, r.d) ? `${vs(A)} out of ${vs(B)}: ${FR(vs(A), vs(B))}` : `${FR(vs(A), vs(B))} = ${frH(r)}`;
  const lnP = (A, B, r, p) => `${FR(vs(A), vs(B))}${near0(A, r.n) && near0(B, r.d) ? "" : ` = ${frH(r)}`} ${pE(p)} ${pT(p)}`;
  const UE = { s:"a minute", min:"an hour", cm:"a metre", g:"a kilogram", mL:"a litre", m:"a kilometre", c:"a dollar", h:"a day", days:"a week", mm:"a centimetre", kg:"a tonne" };
  function stepsPart(add, q, R, set){
    const { C, A, B, u, p, r, aH, bH, AH, BH, over } = R, big = UN[R.ua] && UN[R.ub] && UN[R.ua][1] > UN[R.ub][1], cv = big ? q.a : q.b, cu = big ? R.ua : R.ub, N = big ? A : B, f = R.f, are = !UN[R.ua] && R.ua && q.a !== 1 ? "are" : "is";
    add("whole", "What is 100%?", over ? "Which one are you comparing with?" : "Which amount is the part measured against?", { ask:askD(`${C.ask} What is <b>100%</b> here?`, over ? [[`${cap(C.w)}, ${bH}`, Yes(`that is what you compare with.`)], [`${cap(C.n)}, ${aH}`, `The question asks for a percentage of ${C.w}.`], [`Both together`, "One is compared with the other. They aren’t two parts of one thing."]]
      : [[`${cap(C.w)}: ${bH}`, Yes(`the ${aH} ${are} part of that.`)], [`The part: ${aH}`, "That is the part. What is it part of?"], [`Both together: ${bH} and ${aH}`, `The ${aH} ${are} already inside the ${bH}. Don’t count it twice.`]]) });
    if(R.dif) add("unit", "The same units first", `You can’t compare ${uW(R.ua, 2)} with ${uW(R.ub, 2)} until they match.`, { ask:askV(`How many ${uW(u, 2)} are in ${amH(cv, cu)}?`, [amH(N, u), Yes(f === 1000 || f === 100 || f === 60 || f === 24 || f === 10 || f === 7 ? `there are ${vs(f)} ${uW(u, 2)} in ${UE[u] || amH(1, cu)}.` : `${vs(cv)} × ${vs(f)}.`)], N, f === 60 ? [[amH(cv * 100, u), "There are 60 minutes in an hour, not 100.", cv * 100], [amH(cv * 60 + 20 > 0 && cv !== 1 ? 60 : 24, u), cv !== 1 ? "That is one hour." : "That is how many hours are in a day.", cv !== 1 ? 60 : 24], [amH(cv * 10, u), "There are 60 minutes in an hour, not 10.", cv * 10]]
      : f === 7 ? [[amH(cv * 5, u), "A week has 7 days, not 5.", cv * 5], [amH(cv * 10, u), "A week has 7 days, not 10.", cv * 10]] : f === 24 ? [[amH(cv * 12, u), "A day has 24 hours: day and night.", cv * 12], [amH(cv * 60, u), "That is how many minutes are in an hour.", cv * 60]] : [[amH(r6(cv * f / 10), u), `There are ${vs(f)} ${uW(u, 2)} in ${UE[u] || amH(1, cu)}, not ${vs(f / 10)}.`, cv * f / 10], [amH(cv * f * 10, u), `There are ${vs(f)} ${uW(u, 2)} in ${UE[u] || amH(1, cu)}, not ${vs(f * 10)}.`, cv * f * 10]]), w:[LINE(`${amH(cv, cu)} = ${amH(N, u)}`, { gate:"unit" })] });
    add("frac", "As a fraction", "The whole goes on the bottom.", { ask:askV(over ? `What is ${AH} as a fraction of ${BH}?` : `What fraction of ${BH} is ${AH}?`, [FR(vs(A), vs(B)), Yes(over ? "more than 1, because it is more than the whole." : `${vs(A)} of the ${vs(B)}.`)], A / B, [R.dif ? [FR(vs(q.a), vs(q.b)), `That puts ${uW(R.ua, 2)} over ${uW(R.ub, 2)}. Use the same unit.`, q.a / q.b] : null, [FR(vs(B), vs(A)), "That is upside down. The whole goes on the bottom.", B / A], over ? [FR(vs(r6(A - B)), vs(B)), "That is only how much more it is.", (A - B) / B] : [FR(vs(r6(B - A)), vs(B)), "That is the part that is left.", (B - A) / B], [FR(vs(A), vs(r6(A + B))), "The part is already inside the whole.", A / (A + B)]]), w:[LINE(lnF(A, B, r), { gate:"frac" })] });
    add("pct", "As a percentage", "Per cent means out of 100.", { ask:askV(`What is ${frH(r)} as a percentage?`, [`${about(p)}${pH(p)}`, Yes(howP(r, p))], p, [r.d !== 1 ? [pH(r6(r.v)), r.v < 1 ? "That is less than 1 out of 100. Multiply by 100." : "Even 1 whole is 100%. Multiply by 100.", r.v] : null, r.d === 1 ? [pH(r.n * 10), `1 whole is 100%.`, r.n * 10] : null, A < 1000 ? [pH(A), `${vs(A)} is ${u ? `how many ${uW(u, 2)}` : "the amount"}. Per cent is out of 100.`, A] : null, over ? [`${about(p)}${pH(p - 100)}`, "That is only how much <b>more</b> it is.", p - 100] : [`${about(p)}${pH(100 - p)}`, "That is the part that is left.", 100 - p]]), w:[LINE(`${frH(r)}${r.d > 1 && isInt(r6(r.v * 1e5)) ? ` = ${vs(r.v, 5)}` : ""} ${pE(p)} ${pT(p)}`, { gate:"pct", ans:true })] });
    if(over) add("mean", "More than 100%?", `100% is ${C.w}.`, { ask:askD("How can it be more than 100%?", [["It is more than what it is compared with", Yes(`${AH} is more than ${BH}, and ${BH} is 100%.`)], ["It can’t. 100% is the most there is", "You can’t eat 120% of a pizza. But a plant can grow to 120% of its old height."], ["Something was added up wrongly", `Check it: ${pH(p)} of ${BH} is ${AH}.`]]) });
    else if(set.what) add("same", "Change the whole", `Still ${aH}.`, { ask:askD(`Keep the ${aH}. Make the whole <b>${R.b2H}</b>. What happens to the percentage?`, R.dn ? [[`It doubles, to ${about(R.p2)}${pH(R.p2)}`, Yes("the same part is twice as much of a whole half the size.")], [`It halves, to ${about(p / 2)}${pH(p / 2)}`, "The whole is smaller, so the same part is more of it."], ["It stays the same", `The ${aH} ${are} the same, but 100% has moved.`]] : [[`It halves, to ${about(R.p2)}${pH(R.p2)}`, Yes("the same part is half as much of a whole twice the size.")], [`It doubles, to ${about(p * 2)}${pH(p * 2)}`, `That is more than 100%. Is ${aH} more than ${R.b2H}?`], ["It stays the same", `The ${aH} ${are} the same, but 100% has moved.`]].map((z, i) => i === 1 && p * 2 <= 100 ? [z[0], "The whole is bigger, so the same part is less of it."] : z), { ms:1700 }), w:[LINE(`${aH} of ${R.b2H}: ${about(R.p2)}${pT(R.p2)}`, { gate:"same" })] });
    add("live", "Explore", "Drag the end of the part, or the end of the whole.", liveD());
  }
  function stepsMix(add, q, R, set){
    const { C, A, O:Z, B, p, r, u } = R, kd = u === "mL" ? "" : ` ${u}`, N = v => u === "mL" ? amH(v, u) : vs(v);
    add("whole", "What is 100%?", "Is the whole in the question?", { ask:askD(`${C.ask} What is <b>100%</b> here?`, [[`${cap(C.w)}: ${amH(B, u)}`, Yes(`${vs(A)} + ${vs(Z)}.`)], [`The ${C.b} only: ${N(Z)}`, `That compares ${C.a} with ${C.b}. The question is about ${C.w}.`], [`The ${C.a} only: ${N(A)}`, "That is the part. What is it part of?"]]), w:[LINE(`${vs(A)} + ${vs(Z)} = ${amH(B, u)}`, { gate:"whole" })] });
    add("frac", "As a fraction", "The whole goes on the bottom.", { ask:askV(`What fraction is ${C.a}?`, [FR(vs(A), vs(B)), Yes(`${vs(A)} of all ${vs(B)}.`)], A / B, [[FR(vs(A), vs(Z)), `That is ${C.a} over ${C.b}. The whole is ${vs(B)}.`, A / Z], [FR(vs(Z), vs(B)), `That is the fraction that is ${C.b}.`, Z / B], [FR(vs(B), vs(A)), "That is upside down.", B / A]]), w:[LINE(lnF(A, B, r), { gate:"frac" })] });
    add("pct", "As a percentage", "Per cent means out of 100.", { ask:askV(`What is ${frH(r)} as a percentage?`, [`${about(p)}${pH(p)}`, Yes(howP(r, p))], p, [[pH(r6(r.v)), "That is less than 1 out of 100. Multiply by 100.", r.v], A < 400 ? [pH(A), `${vs(A)} is how many there are. Per cent is out of 100.`, A] : null, [`${about(p)}${pH(100 - p)}`, `That is the ${C.b}.`, 100 - p]]), w:[LINE(`${frH(r)}${r.d > 1 && isInt(r6(r.v * 1e5)) ? ` = ${vs(r.v, 5)}` : ""} ${pE(p)} ${pT(p)}`, { gate:"pct", ans:true })] });
    if(set.what) add("rest", "The rest", "Together they make 100%.", { ask:askV(C.ask2, [`${about(p)}${pH(100 - p)}`, Yes(`100% − ${pT(p)}.`)], 100 - p, [[`${about(p)}${pH(p)}`, `That is the ${C.a}.`, p], [`${about(A / Z * 100)}${pH(A / Z * 100)}`, `That is ${vs(A)} out of ${vs(Z)}. The whole is ${vs(B)}.`, A / Z * 100], [pH(Z), `${vs(Z)} is how many there are. Per cent is out of 100.`, Z]]), w:[LINE(`100% − ${pT(p)} = ${pT(100 - p)}`, { gate:"rest" })] });
    add("live", "Explore", "Drag the end of the part, or the end of the whole.", liveD());
  }

  /* ---------------- tab 2: a percentage, a fraction or a decimal of it ---------------- */
  const EASY = { 100:"100%", 5:"half of 10%", 2.5:"a quarter of 10%", .5:"half of 1%" };
  const lots = (n, t) => n === 1 ? t : `${vs(n)} lots of ${t}`;
  function planH(R){ return R.pl.map(([b, n]) => EASY[b] && b !== 100 ? EASY[b] : lots(n, `${vs(b)}%`)); }
  /* the calculation in one step, and what could be pressed instead */
  function mulQ(add, p, A, u, v, o){
    const m = mT(p), X = t => nw(t), a = vs(A, 3); o = o || {}; if(!isInt(r6(p * 100))) return;
    add("mul", o.t || "One multiplication", o.tip || `100% is 1 lot of it. ${pT(p)} is ${m} of it.`, { ask:askV(`Which <b>one</b> calculation gives ${amH(v, u)}?`, [X(`${m} × ${a}`), Yes(`${pT(p)} is ${vs(p, 2)} out of 100, which is ${m}.`)], p / 100 * A, [p < 10 && p >= 1 ? [X(`${mT(p * 10)} × ${a}`), `That is ${pT(p * 10)} of it.`, p / 10 * A] : null, [X(`${vs(p, 2)} × ${a}`), p === 1 ? "That is all of it." : p > 1 ? `That is ${vs(p, 2)} lots of <b>all</b> of it.` : `${vs(p, 2)} is ${pT(p * 100)}. That is much more.`, p * A], [X(`${a} ÷ ${vs(p, 2)}`), isInt(p) ? `That shares it into ${vs(p)} equal parts.` : "Dividing by that isn’t the same as taking a percentage.", A / p], [X(`${mT(p / 10)} × ${a}`), `That is ${pT(p / 10)} of it.`, p / 1000 * A]]), w:[LINE(`${m} × ${amH(A, u)} ${amX(v, u) ? "=" : "≈"} ${amH(v, u)}`, { gate:"mul", ans:true })] });
  }
  function stepsOf(add, q, R, set){
    const { C, A, u, v, p, P, PH, AH, vH, base } = R, left = [amH(A - v, u), "That is what is left.", A - v], bv = A * base / 100, bH = amL(bv, u), dec = P.k === "d" && !R.fd;
    if(R.fd){
      const { n, d } = R, on = A / d, oH = amH(on, u), ox = amX(on, u), F1_ = P.k === "f" ? FR(1, d) : "0.1", many = n > 1;
      add("one", many ? "One part first" : "One of the parts", P.k === "f" ? `The bottom number says how many equal parts: ${d}.` : `0.1 is 1 tenth, and 10 tenths make 1.`, { ask:askV(`What is ${F1_} of ${AH}?`, [oH, Yes(`${vs(A)} ÷ ${d}.`)], on, [many ? [amH(A / n, u), P.k === "f" ? `That cuts it into ${n} parts. The bottom number says ${d}.` : `That cuts it into ${n} parts. Tenths are 10 parts.`, A / n] : null, [amH(A - on, u), "That is all of it except that part.", A - on], [amH(d, u), `${d} is how many parts there are, not how big one is.`, d], [amH(A / 100, u), "That is 1 hundredth of it.", A / 100], [amH(on / 2, u), "That is only half of one part.", on / 2]], { u }), w:[LINE(`${F1_} of ${AH} = ${amH(A, u)} ÷ ${d} ${ox ? "=" : "≈"} ${oH}`, { gate:"one", ans:!many })] });
      if(many) add("all", `Now ${n} of them`, `${PH} is ${pN(n, d)}.`, { ask:askV(`So what is ${PH} of ${AH}?`, [vH, Yes(ox ? `${n} × ${oH}.` : `${n} of those parts.`)], v, [left, [oH, "That is only one part.", on], [amH(A * d / n, u), "That is more than all of it.", A * d / n], [amH(v + on, u), `Count the parts again: ${n}.`, v + on]], { u }), w:[LINE(ox ? `${n} × ${oH} = ${vH}` : `${amH(A, u)} ÷ ${d} × ${n} ${amX(v, u) ? "=" : "≈"} ${vH}`, { gate:"all", ans:true })] });
      if(isInt(r6(p * 100)) || pX(p)) add("pc", "Three ways to say it", `${PH} of it.`, { ask:askV(`What percentage of ${AH} is that?`, [pH(p), Yes(P.k === "f" ? howP(P.q, p) : `${pN(n, 10)} is ${pN(n * 10, 100)}.`)], p, [P.k === "f" ? [pH(+`${n}${d}`), "The digits of the fraction aren’t the percentage. Cut 100% into parts instead.", +`${n}${d}`] : [pH(n), `${n} hundredths would be 0.0${n}.`, n], [pH(100 - p), "That is what is left.", 100 - p], [pH(p / 100), "That is less than 1 out of 100.", p / 100]]), w:[LINE(`${PH} = ${P.k === "f" && isInt(r6(p * 100)) ? `${mT(p)} = ` : ""}${pT(p)}`, { gate:"pc" })] });
      if(isInt(r6(p * 100))) mulQ(add, p, A, u, v, { tip:`${pT(p)} is ${mT(p)}.` });
    } else {
      if(dec || P.k === "m") add("pc", "Which percentage?", `Out of 100, how many is ${PH}?`, { ask:askV(`What is ${PH} as a percentage?`, [pH(p), Yes(`${PH} is ${vs(p, 2)} out of 100.`)], p, [[pH(p / 10), `That is ${mT(p / 10)}.`, p / 10], [pH(p / 100), "That is less than 1 out of 100.", p / 100], [pH(p * 10), `That is ${mT(p * 10)}.`, p * 10]]), w:[LINE(`${PH} = ${pT(p)}`, { gate:"pc" })] });
      add("one", R.sg ? "Equal parts" : "Start with an easy one", base === 10 ? "10 lots of 10% make 100%." : base === 1 ? "100 lots of 1% make 100%." : `${vs(100 / base)} lots of ${base}% make 100%.`, { ask:askV(`What is <b>${base}%</b> of ${AH}?`, [bH, Yes(`${vs(A)} ÷ ${vs(100 / base)}.`)], bv, [isnt(base, bv, u), [amH(A / base, u), `That is ${vs(A)} ÷ ${base}. How many lots of ${base}% make 100%?`, A / base], [amH(bv * 10, u), base === 10 ? "That is 100%." : `That is ${base * 10}%.`, bv * 10], [amH(bv / 10, u), `That is ${vs(base / 10)}%.`, bv / 10], [amH(A - bv, u), `That is what is left.`, A - bv]], { u }), w:[LINE(`${base}% of ${AH}: ${amH(A, u)} ÷ ${vs(100 / base)} ${amXL(bv, u) ? "=" : "≈"} ${bH}`, { gate:"one", ans:R.sg })] });
      if(!R.sg){
        const L = planH(R), rem = r6(p - (R.pl[0][0] === 100 ? 100 : base >= 10 && p >= 10 ? 10 : 0)), one1 = R.pl.some(z => z[0] === 1) && base === 10, bits = R.pl.map(([b, n]) => n > 1 ? `${vs(n)} × ${amL(A * b / 100, u)}` : amL(A * b / 100, u));
        if(!R.odd) add("build", "Build it from easy ones", `Which easy pieces make ${pT(p)}?`, { ask:askD(`How can you make <b>${pT(p)}</b>?`, [[cap(listAnd(L)), Yes(p === 5 ? "half of 10% is 5%." : p === 2.5 ? "half of 10% is 5%, and half again is 2.5%." : p === .5 ? "half of 1% is 0.5%." : `${R.pl.map(([b, n]) => n > 1 ? `${vs(n)} × ${vs(b)}%` : `${vs(b)}%`).join(" + ")} = ${pT(p)}.${one1 ? ` 1% is ${amH(A / 100, u)}.` : ""}`)],
          p < 1 ? ["Half of 10%", "That is 5%."] : [`${vs(p, 2)} lots of 10%`, `That is ${vs(p * 10)}%.`],
          p >= 11 && !near0(A, 100) && rem > 0 ? [`10%, then ${amH(rem, u)} more`, `${vs(rem, 2)}% isn’t ${amH(rem, u)}. It depends what 100% is.`] : null,
          p >= 1 && !isInt(100 / p) || p === 5 || p === 2.5 ? [`10% ÷ ${vs(p, 2)}`, `That is only ${pX(10 / p) ? "" : "about "}${pT(10 / p)}.`] : ["1% of 10%", "That is 0.1%."], [`100% ÷ ${vs(p, 2)}`, `That is ${pX(100 / p) ? "" : "about "}${pT(100 / p)}.`]]) });
        add("sum", R.odd ? "From 1%" : "Put them together", R.odd ? `${pT(p)} is ${vs(p, 2)} lots of 1%.` : `The pieces make ${pT(p)}.`, { ask:askV(`So what is ${pT(p)} of ${AH}?`, [vH, Yes(R.odd ? `${vs(p, 2)} × ${amL(bv, u)}.` : R.pl.length > 1 || R.pl[0][1] > 1 ? `${bits.join(" + ")}.` : p === 5 ? `half of ${bH}.` : p === 2.5 ? `a quarter of ${bH}.` : `half of ${bH}.`)], v, [isnt(p, v, u), R.pl.length > 1 ? [amH(R.pl[0][0] * R.pl[0][1] * A / 100, u), `That is only ${vs(R.pl[0][0] * R.pl[0][1])}%.`, R.pl[0][0] * R.pl[0][1] * A / 100] : null, left, [amH(v * 10, u), `That is ${vs(p * 10)}%.`, v * 10]], { u }), w:[LINE(`${pT(p)}: ${R.odd ? `${vs(p, 2)} × ${amL(bv, u)}` : R.pl.length === 1 && R.pl[0][1] === 1 ? `${bH} ÷ ${p === 2.5 ? 4 : 2}` : bits.join(" + ")} ${amX(v, u) ? "=" : "≈"} ${vH}`, { gate:"sum", ans:true })] });
      }
      mulQ(add, p, A, u, v);
      if(set.what && isInt(A) && isInt(p) && A <= 100 && !near0(A, p) && q.l !== "sweet" && p !== 1) add("swap", "Turn it round", `${vs(p)}% of ${vs(A)}, or ${vs(A)}% of ${vs(p)}?`, { ask:askD(`Is ${nw(`${vs(A)}% of ${vs(p)}`)} the same as ${nw(`${vs(p)}% of ${vs(A)}`)}?`, [["Yes, always", Yes(`both are ${vs(p)} × ${vs(A)} ÷ 100. Do the easier one.`)], ["No, the whole is different", `The whole is different, but so is the percentage. ${vs(A)}% of ${vs(p)} is ${vs(v, 2)} too.`], ["Only for these numbers", "Try 10% of 50, and 50% of 10."]]), w:[LINE(`${vs(A)}% of ${vs(p)} = ${vs(p)}% of ${vs(A)}`, { gate:"swap" })] });
    }
    add("live", "Explore", "Drag the end of the shading, or put pieces together.", liveD());
  }
  function stepsCmp(add, q, R, set){
    const { p, A, r, B } = q, { v, w, s } = R, T = (x, y) => nw(`${pT(x)} of ${amT(y, "$")}`), W = { a:T(p, A), b:T(r, B), s:"they are the same" }, how = (x, y, z) => { const L = planP(x); return `${mT(x)} × ${vs(y)}.`; }, Q = (id, x, y, z) => add(id, `${T(x, y)}`, `100% is ${amT(y, "$")}.`, { ask:askV(`What is ${T(x, y)}?`, [amH(z, "$"), Yes(how(x, y, z))], z, [isnt(x, z, "$"), [amH(y - z, "$"), "That is what is left.", y - z], [amH(z * 10, "$"), `That is ${pT(x * 10)}.`, z * 10], [amH(z / 10, "$"), `That is ${pT(x / 10)}.`, z / 10]]), w:[LINE(`${T(x, y)} = ${mT(x)} × ${vs(y)} = ${amH(z, "$")}`, { gate:id })] });
    add("vote", "Decide first", "No working yet. What do you think?", { ask:holdA("Which is more money?", [["a", T(p, A)], ["b", T(r, B)], ["s", "They are the same"]]) });
    Q("a", p, A, v); Q("b", r, B, w);
    const hi = p > r ? "a" : "b", X = Math.max(p, r), Y = Math.min(p, r), AX = p > r ? A : B, AY = p > r ? B : A;
    add("res", "Which is more?", "", { say:s === "s" ? `They are the same: <b>${amH(v, "$")}</b>.` : `${s === "a" ? T(p, A) : T(r, B)} is more: <b>${amH(Math.max(v, w), "$")}</b>, not ${amH(Math.min(v, w), "$")}.`, tipNow:() => (s === "s" ? "The same amount of money." : "Compare the money, not the percentages.") + verdict("vote", W, s), w:[LINE(s === "s" ? `${amH(v, "$")} = ${amH(w, "$")}` : `${amH(Math.max(v, w), "$")} &gt; ${amH(Math.min(v, w), "$")}`, { ans:true })] });
    if(s === "s") add("why", "Why are they the same?", "Look at the two calculations.", { ask:askD("Why do they come to the same?", [[`Both are ${vs(p)} × ${vs(A)} ÷ 100`, Yes(near0(p, B) ? "you can always swap the two numbers. Do the easier one." : "the order you multiply in doesn’t matter.")], ["It is luck", "Try 10% of 50, and 50% of 10."], ["Two percentages always come to the same", "Try 10% of 50, and 20% of 50."]]) });
    else if(s !== hi) add("why", "A smaller percentage, but more money?", `${pT(Y)} is less than ${pT(X)}.`, { ask:askD(`How can ${pT(Y)} be more money than ${pT(X)}?`, [["It is a percentage of a bigger whole", Yes(`100% is ${amH(AY, "$")}, not ${amH(AX, "$")}.`)], ["It can’t. One of them is wrong", `Check them: ${mT(X)} × ${vs(AX)}, and ${mT(Y)} × ${vs(AY)}.`], ["Small percentages are always more", `${pT(Y)} of ${amH(AX, "$")} is less than ${pT(X)} of ${amH(AX, "$")}.`]]) });
    else add("why", "Is that always true?", `${pT(X)} was more money this time.`, { ask:askD("Does the bigger percentage always mean more money?", [["No. It depends what it is a percentage of", Yes(`${pT(X)} of $1 is less than ${pT(Y)} of ${amH(AY, "$")}.`)], ["Yes, always", `What about ${pT(X)} of $1?`], ["Yes, if it is more than 10%", `What about ${pT(X)} of $1?`]]) });
    add("live", "Explore", "Drag the end of the shading, or put pieces together.", liveD());
  }

  /* ---------------- tab 3: up and down ---------------- */
  function stepsChg(add, q, R, set){
    const { C, A, N, c, u, up, k, AH, NH, cH } = R, p = q.p, d = up ? "up" : "down", eqv = v => amX(v, u) ? "=" : "≈";
    add("chg", "Find the change", `100% is ${AH}.`, { ask:askV(`What is ${pH(p)} of ${AH}?`, [cH, Yes(planP(p).length === 1 && planP(p)[0][1] === 1 && isInt(100 / p) ? `${vs(A)} ÷ ${vs(100 / p)}.` : `${mT(p)} × ${vs(A)}.`)], c, [isnt(p, c, u), [amH(A / p, u), `That is ${vs(A)} ÷ ${vs(p, 2)}. How many lots of ${pT(p)} make 100%?`, A / p], [amH(c * 10, u), `That is ${vs(p * 10)}%.`, c * 10], [amH(c / 10, u), `That is ${vs(p / 10, 3)}%.`, c / 10], [amH(A - c, u), "That is what is left when you take it off.", A - c]], { u }), w:[LINE(`${pT(p)} of ${AH} ${eqv(c)} ${cH}`, { gate:"chg" })] });
    add("add", up ? "Then add it" : "Then take it off", up ? "It goes up, so there is more." : "It goes down, so there is less.", { ask:askV(`${C.nq || `So what is ${C.nw}?`}`, [NH, Yes(`${amT(A, u)} ${up ? "+" : MINUS} ${amT(c, u)}.`)], N, [[cH, "That is only the change.", c], near0(p, c) ? null : [amH(up ? A + p : A - p, u), `${pT(p)} isn’t ${amH(p, u)}. It is ${cH}.`, up ? A + p : A - p], [amH(up ? A - c : A + c, u), `That goes ${up ? "down" : "up"}.`, up ? A - c : A + c], [AH, "That is what it was before.", A]].filter(z => z && z[2] > 0)), w:[LINE(`${amT(A, u)} ${up ? "+" : MINUS} ${amT(c, u)} ${eqv(N)} ${NH}`, { gate:"add", ans:true })] });
    add("pc", "What percentage is that?", `${AH} is 100%.`, { ask:askV(`What percentage of ${AH} is ${NH}?`, [pH(k), Yes(up ? `100%, and ${pT(p)} more.` : `100%, with ${pT(p)} taken off.`)], k, [[pH(p), "That is only the change.", p], [pH(up ? 100 - p : 100 + p), up ? "That is less than 100%, but it went up." : "That is more than 100%, but it went down.", up ? 100 - p : 100 + p], N < 1000 ? [pH(N), `${vs(N, 2)} is the amount. Per cent is out of 100.`, N] : null].filter(z => z && z[2] > 0)) });
    add("mul", "The quicker way", `${pT(k)} is ${mT(k)}.`, { ask:askV(`Which <b>one</b> calculation takes ${AH} to ${NH}?`, [nw(`${vs(A)} × ${mT(k)}`), Yes(`${pT(k)} of it, in one step.`)], N, [[nw(`${vs(A)} × ${mT(p)}`), "That finds only the change.", c], p < 10 && p >= 1 ? [nw(`${vs(A)} × ${up ? mT(100 + p * 10) : mT(100 - p * 10)}`), `That goes ${d} by ${pT(p * 10)}.`, A * (up ? 100 + p * 10 : 100 - p * 10) / 100] : [nw(`${vs(A)} × ${up ? mT(100 + p / 10) : mT(100 - p / 10)}`), `That goes ${d} by only ${pT(p / 10)}.`, A * (up ? 100 + p / 10 : 100 - p / 10) / 100], [nw(`${vs(A)} × ${mT(up ? 100 - p : 100 + p)}`), `That goes ${up ? "down" : "up"}.`, A * (up ? 100 - p : 100 + p) / 100]]), w:[LINE(`${AH} × ${mT(k)} ${eqv(N)} ${NH}`, { gate:"mul", ans:true })] });
    add("live", "Explore", "Two changes, one after the other.", liveD());
  }
  function stepsPch(add, q, R, set){
    const { C, A, N, c, u, up, p, p2, k, AH, NH, cH } = R, W = up ? "increase" : "decrease", r = rat(c, A), r2 = rat(c, N);
    add("whole", "What is 100%?", "A change is measured from where it started.", { ask:askD(`${R.txt} What percentage ${W} is that? What is <b>100%</b>?`, [[`${cap(C.w)}, ${AH}`, Yes("the change is measured from where it started.")], [`${cap(C.n)}, ${NH}`, "That is where it ended up."], [`The change, ${cH}`, "That is the part. What is it part of?"]]) });
    add("frac", "The change, as a fraction", `It changed by ${cH}.`, { ask:askV(`What fraction of ${AH} is the change?`, [FR(vs(c), vs(A)), Yes(`the change is ${u === "$" ? up ? `${amT(N, u)} − ${amT(A, u)}` : `${amT(A, u)} − ${amT(N, u)}` : up ? `${vs(N, 3)} − ${vs(A, 3)}` : `${vs(A, 3)} − ${vs(N, 3)}`} = ${cH}.`)], c / A, [[FR(vs(c), vs(N)), "That is out of where it ended up.", c / N], [FR(vs(N), vs(A)), "That is all of the new amount, not just the change.", N / A], [FR(vs(A), vs(N)), "That is all of the first amount, not just the change.", A / N]]), w:[LINE(`The change: ${up ? `${amT(N, u)} − ${amT(A, u)}` : `${amT(A, u)} − ${amT(N, u)}`} = ${cH}`, { gate:"frac" })] });
    add("pct", "The percentage change", "Measured from the start.", { ask:askV(`So what percentage ${W} is it?`, [`${about(p)}${pH(p)}`, Yes(howP(r, p))], p, [[pH(c), `The change is ${cH}, but out of ${amT(A, u)}, not out of 100.`, c], [`${about(p2)}${pH(p2)}`, `That is ${FR(vs(c), vs(N))}. The whole is ${AH}.`, p2], [`${about(k)}${pH(k)}`, `That is ${NH} as a percentage of ${AH}. How much of it is the change?`, k]]), w:[LINE(lnP(c, A, r, p), { gate:"pct", ans:true })].concat(isInt(r6(k * 100)) ? [LINE(`Check: ${AH} × ${mT(k)} = ${NH}`, { gate:"pct" })] : []) });
    if(set.what) add("back", "Now go back", `The same ${cH}, the other way.`, { ask:askV(`Now it goes back from ${NH} to ${AH}. What percentage ${up ? "decrease" : "increase"} is that?`, [`${about(p2)}${pH(p2)}`, Yes(`100% is ${NH} now: ${FR(vs(c), vs(N))}.`)], p2, [[`${about(p)}${pH(p)}`, `It is the same ${cH}, but it starts from ${NH} now.`, p], [pH(c), `The change is ${cH}, but out of ${amT(N, u)}, not out of 100.`, c], [`${about(100 - p2)}${pH(100 - p2)}`, "That is what is left, not the change.", 100 - p2], [pH(100), `${cH} isn’t all of ${NH}.`, 100]], { ms:1800 }), w:[LINE(`Back again: ${lnP(c, N, r2, p2)}`, { gate:"back" })] });
    add("live", "Explore", "Two changes, one after the other.", liveD());
  }
  const dirT = p => `${p > 0 ? "up" : "down"} ${pT(Math.abs(p))}`;
  function stepsTwo(add, q, R, set){
    const { A, B, N, k, s, opp, u, AH, BH, NH, sum } = R, { p, r } = q, c2 = Math.abs(B * r / 100), cA = Math.abs(A * r / 100), eqv = v => amX(v, u) ? "=" : "≈", net = Math.abs(k - 100), dn = p < 0, Ws = opp ? { s:`back at ${amT(A, u)}`, m:`more than ${amT(A, u)}`, l:`less than ${amT(A, u)}` } : { s:"it was the same", m:"by more", l:"by less" }, S2 = opp ? s : near0(net, Math.abs(p + r)) ? "s" : net > Math.abs(p + r) ? "m" : "l";
    add("vote", "Decide first", "No working yet. What do you think?", { ask:opp ? holdA(`${cap(dirT(p))}, then ${dirT(r)}. Where does ${AH} end up?`, [["s", `Exactly back at ${amT(A, u)}`], ["m", `More than ${amT(A, u)}`], ["l", `Less than ${amT(A, u)}`]]) : holdA(`${cap(dirT(p))}, then ${dirT(r)}. Is that the same as ${dirT(p + r)}?`, [["s", "Yes, the same"], ["m", `No, it goes ${dn ? "down" : "up"} by more`], ["l", `No, it goes ${dn ? "down" : "up"} by less`]]) });
    add("a", "The first change", `100% is ${AH}.`, { ask:askV(`What is ${AH} after it goes ${dirT(p)}?`, [BH, Yes(`${amT(A, u)} × ${mT(100 + p)}.`)], B, [near0(A + p, B) ? null : [amH(A + p, u), `${pT(Math.abs(p))} of ${AH} isn’t ${amH(Math.abs(p), u)}.`, A + p], [amH(Math.abs(A * p / 100), u), "That is only the change.", Math.abs(A * p / 100)], [amH(A - A * p / 100, u), `That goes ${dn ? "up" : "down"}.`, A - A * p / 100], [amH(A * (1 + p / 1000), u), `That goes ${dirT(p / 10)}.`, A * (1 + p / 1000)]].filter(z => z && z[2] > 0)), w:[LINE(`${AH} × ${mT(100 + p)} ${eqv(B)} ${BH}`, { gate:"a" })] });
    add("whole2", "What is 100% now?", "The second change starts from here.", { ask:askD(`The second change is ${pT(Math.abs(r))} <b>of what?</b>`, [[`The amount now, ${BH}`, Yes("100% has moved.")], [`The first amount, ${AH}`, "That was 100% for the first change. The second one starts from where it is now."], ["The first change", `It is a percentage of the whole amount, ${BH}.`]], { ms:1700 }) });
    add("b", "The second change", `100% is ${BH} now.`, { ask:askV(`So what is ${BH} after it goes ${dirT(r)}?`, [NH, Yes(`${pT(Math.abs(r))} of ${BH} is ${amH(c2, u)}.`)], N, [[amH(B + (r > 0 ? cA : -cA), u), `That uses ${pT(Math.abs(r))} of ${AH}. It is ${pT(Math.abs(r))} of ${BH} now.`, B + (r > 0 ? cA : -cA)], [amH(c2, u), "That is only the change.", c2], [amH(B - B * r / 100, u), `That goes ${r > 0 ? "down" : "up"}.`, B - B * r / 100], [amH(B * (1 + r / 1000), u), `That goes ${dirT(r / 10)}.`, B * (1 + r / 1000)]].filter(z => z[2] > 0)), w:[LINE(`${BH} × ${mT(100 + r)} ${eqv(N)} ${NH}`, { gate:"b", ans:true })] });
    add("res", "Where did it end up?", "", { say:opp ? s === "s" ? `Back at <b>${NH}</b>, exactly. ${pT(Math.abs(r))} of ${BH} is the same amount as ${pT(Math.abs(p))} of ${AH}.` : `<b>${NH}</b>, not ${AH}. ${pT(Math.abs(r))} of ${BH} is ${amH(c2, u)}, and ${pT(Math.abs(p))} of ${AH} is ${amH(Math.abs(A * p / 100), u)}.` : `<b>${NH}</b>. That is ${dn ? "down" : "up"} ${pH(net)}, not ${pH(Math.abs(p + r))}.`, tipNow:() => `The two changes are percentages of different amounts.${verdict("vote", Ws, S2)}` });
    if(isInt(r6(k * 100))) add("mul", "Both in one step", "Multiply the two multipliers.", { ask:askV(`Which <b>one</b> calculation does both?`, [nw(`${vs(A)} × ${mT(k)}`), Yes(`${mT(100 + p)} × ${mT(100 + r)} is ${mT(k)}.`)], N, [[nw(`${vs(A)} × ${mT(sum)}`), `That adds the percentages, but they are of different amounts.`, A * sum / 100], [nw(`${vs(A)} × ${vs(R.m1 + R.m2, 4)}`), `That adds ${mT(100 + p)} and ${mT(100 + r)}. Doing one after the other is multiplying.`, A * (R.m1 + R.m2)], [nw(`${vs(A)} × ${mT(net)}`), "That is only the change.", A * net / 100]]), w:[LINE(`${mT(100 + p)} × ${mT(100 + r)} = ${mT(k)}`, { gate:"mul" }), LINE(near0(net, 0) ? "No change altogether" : `Altogether: ${k > 100 ? "up" : "down"} ${pT(net)}`, { gate:"mul", ans:true })] });
    if(set.what) add("ord", "Does the order matter?", `${cap(dirT(r))} first, then ${dirT(p)}?`, { ask:askD("What if the two changes were the other way round?", [["It ends up at the same amount", Yes(`${mT(100 + r)} × ${mT(100 + p)} is the same as ${mT(100 + p)} × ${mT(100 + r)}.`)], ["It ends up higher", `Try it: ${amT(A, u)} × ${mT(100 + r)} × ${mT(100 + p)}.`], ["It ends up lower", `Try it: ${amT(A, u)} × ${mT(100 + r)} × ${mT(100 + p)}.`]]) });
    if(set.tem && opp && near0(sum, 100)) add("tem", "A tempting mistake", "+ and − the same number", { ask:askD(`Someone says: “${p > 0 ? "+" : MINUS}${Math.abs(p)}% and ${r > 0 ? "+" : MINUS}${Math.abs(r)}% cancel out, so nothing changes.” What went wrong?`, [["The two percentages are of different amounts", Yes(`one is of ${AH}, and the other is of ${BH}.`)], ["Nothing. They do cancel out", `${NH} isn’t ${AH}.`], ["You can’t have a percentage of money", "You can. The question is: of how much money?"]]) });
    add("live", "Explore", "Two changes, one after the other.", liveD());
  }

  /* ---------------- tab 4: back to the start ---------------- */
  function stepsRev(add, q, R, set){
    const { C, k, v, A, u, ch, d, g, n, m, one, vH, AH } = R, sg = k === g && k < 100, eqv = x => amX(x, u) ? "=" : "≈", oL = amL(one, u), wrong = v * (ch < 0 ? 100 + d : 100 - d) / 100;
    add("whole", "What is 100%?", "Look for the amount that the percentage is <b>of</b>.", { ask:askD(`${C.ask} What is <b>100%</b> here?`, [[cap(C.w), Yes(ch ? `the ${pT(d)} was ${pT(d)} of that. We don’t know it yet.` : "we don’t know it yet.")], [`${C.lo}: ${vH}`, ch ? `${vH} is what it became. The ${pT(d)} was a percentage of what it was <b>before</b>.` : `That is ${k < 100 ? "only" : "already"} ${pT(k)} of it.`], [ch ? ch < 0 ? `The ${pT(d)} that came off` : `The ${pT(d)} that was added` : k < 100 ? "What is left over" : "The extra", "That is only part of it."]]) });
    if(ch) add("is", `What percentage is ${vH}?`, ch < 0 ? `It started at 100%, and ${pT(d)} came off.` : `It started at 100%, and ${pT(d)} was added.`, { ask:askV(`So ${vH} is what percentage of ${C.w}?`, [pH(k), Yes(ch < 0 ? `100% − ${pT(d)}.` : `100% + ${pT(d)}.`)], k, [[pH(d), ch < 0 ? "That is what came off." : "That is only what was added.", d], [pH(100), "That is what it was before.", 100], [pH(200 - k), ch < 0 ? "That would be more than before." : "That would be less than before.", 200 - k]]), w:[LINE(`${pT(k)} is ${vH}`, { gate:"is" })] });
    if(!sg) add("one", g === 1 ? "Go back to 1%" : `Go back to ${g}%`, g === 1 ? `1% is the size of part that always works.` : `${pT(k)} is ${vs(n)} lots of ${g}%.`, { ask:askV(`${pT(k)} is ${vH}. What is <b>${g}%</b>?`, [oL, Yes(`${vs(v, 2)} ÷ ${vs(n)}.`)], one, [[amL(v * g / 100, u), `That is ${g}% <b>of ${vH}</b>. But ${vH} is ${pT(k)}, not 100%.`, v * g / 100], g !== 1 ? [amL(v / k, u), "That is 1%.", v / k] : [amL(v / k * 10, u), "That is 10%.", v / k * 10], [amH(one * 2, u), `${vs(n)} lots of that would be more than ${vH}.`, one * 2]], { u }), w:[LINE(`${g}%: ${amT(v, u)} ÷ ${vs(n)} ${amXL(one, u) ? "=" : "≈"} ${oL}`, { gate:"one" })] });
    add("all", "Up to 100%", sg ? `${m} lots of ${pT(k)} make 100%.` : `${vs(m)} lots of ${g}% make 100%.`, { ask:askV(`So how much is <b>100%</b>?`, [AH, Yes(sg ? `${vs(m)} lots of ${pT(k)} make 100%: ${vs(m)} × ${amT(v, u)}.` : `${vs(m)} × ${oL}.`)], A, [ch ? [amH(wrong, u), `That is ${pT(d)} of ${vH}. The ${pT(d)} was of ${C.w}.`, wrong] : [amH(v * k / 100, u), k < 100 ? `That is less than ${vH}, and ${vH} is only part of it.` : `That is ${pT(k)} of ${vH}, going the wrong way.`, v * k / 100], A - v > 0 ? [amH(A - v, u), near0(A - v, v) ? `That is the ${pT(k)} you know already.` : "That is only the rest of it.", A - v] : [vH, `That is ${pT(k)}.`, v], [amH(A - one, u), "Count the parts again.", A - one], [amH(A + one, u), "Count the parts again.", A + one]].filter(z => z[2] > 0), { u }), w:[LINE(`100%: ${sg ? amT(v, u) : oL} × ${vs(m)} ${eqv(A)} ${AH}`, { gate:"all", ans:true }), LINE(`Check: ${pT(k)} of ${AH} ${eqv(A)} ${vH}`, { gate:"all" })] });
    if(q.l !== "sweet") add("und", "One step back", `Forwards: ? × ${mT(k)} = ${amT(v, u)}`, { ask:askV(`To find ${pT(k)} you × ${mT(k)}. Which calculation goes back?`, [nw(`${vs(v, 2)} ÷ ${mT(k)}`), Yes(`dividing undoes multiplying: it is ${amX(A, u) ? "" : "about "}${AH} again.`)], A, [ch ? [nw(`${vs(v, 2)} × ${mT(200 - k)}`), `That is ${amH(wrong, u)}. It uses ${pT(d)} of ${vH}, not of ${C.w}.`, wrong] : null, [nw(`${vs(v, 2)} × ${mT(k)}`), "That goes forwards again.", v * k / 100], k !== 100 ? [nw(`${vs(v, 2)} ÷ ${mT(d)}`), `${mT(d)} is ${k < 100 ? "the part that is missing" : "only the extra"}.`, v / d * 100] : null, [nw(`${vs(v, 2)} ÷ ${vs(k)}`), "That is only 1%.", v / k]]), w:[LINE(`${amT(v, u)} ÷ ${mT(k)} ${eqv(A)} ${AH}`, { gate:"und" })] });
    if(set.what && g !== 1 && !sg) add("any", "Does it always work?", `What if it were ${k < 100 ? 83 : 117}%?`, { ask:askD(`10% isn’t easy to find from ${k < 100 ? 83 : 117}%. What always works?`, [["Go back to 1%, then × 100", Yes(`divide by ${k < 100 ? 83 : 117}, then multiply by 100.`)], ["Round it to 10s first", "That only gives an answer that is about right."], [`Take ${k < 100 ? 83 : 117}% of it again`, "That goes further away from 100%."]]) });
    if(set.tem && ch && d !== 50) add("tem", "A tempting mistake", ch < 0 ? `${pT(d)} came off, so put ${pT(d)} back?` : `${pT(d)} was added, so take ${pT(d)} off?`, { ask:askD(`Someone ${ch < 0 ? `adds ${pT(d)} to` : `takes ${pT(d)} off`} ${vH} and gets ${amH(wrong, u)}. What went wrong?`, [[`They used ${pT(d)} of ${vH}, not of ${C.w}`, Yes(`${pT(d)} of a different amount is a different amount.`)], ["Nothing. That is right", `Check it: ${amT(wrong, u)} × ${mT(k)} ${eqv(wrong * k / 100)} ${amH(wrong * k / 100, u)}, not ${vH}.`], [ch < 0 ? `They should have taken ${pT(d)} off` : `They should have added ${pT(d)}`, ch < 0 ? `It was more than ${vH} before.` : `It was less than ${vH} before.`]]) });
    add("live", "Explore", "Drag the end of the part you know.", liveD());
  }
  function stepsGst(add, q, R, set){
    const { T, g, A, TH, gH, AH } = R, w9 = T * .9, ge = amX(g, "$") ? "=" : "≈";
    add("whole", "What is 100%?", "GST is 10% <b>of</b> something. Of what?", { ask:askD("How much of the price is GST? What is <b>100%</b>?", [["The price before GST", Yes("GST is 10% of that, and it is added on.")], [`The price with GST, ${TH}`, `${TH} has GST in it already, so it is more than 100%.`], ["The GST", "That is only the 10%."]]) });
    add("pc", `What percentage is ${TH}?`, "100%, and then the GST.", { ask:askV(`So ${TH} is what percentage of the price before?`, [pH(110), Yes("100%, and 10% more.")], 110, [[pH(100), "That is the price before GST.", 100], [pH(90), "GST makes the price more, not less.", 90]]), w:[LINE(`110% is ${TH}`, { gate:"pc" })] });
    add("one", "11 parts of 10%", "Count the parts in 110%.", { ask:askV(`110% is 11 lots of 10%. So how much is <b>10%</b>?`, [gH, Yes(`${vs(T, 2)} ÷ 11. That 10% is the <b>GST</b>.`)], g, [[amH(T / 10, "$"), `That is 10% of ${TH}. There are 11 parts, not 10.`, T / 10], [amH(T / 110, "$"), "That is only 1%.", T / 110], [amH(T - g, "$"), "That is the other 10 parts.", T - g]]), w:[LINE(`GST: ${TH} ÷ 11 ${ge} ${gH}`, { gate:"one", ans:true })] });
    add("bef", "Before GST", "10 of the 11 parts.", { ask:askV("What was the price before GST?", [AH, Yes(`${amT(T, "$")} − ${amT(g, "$")}.`)], A, [[amH(w9, "$"), `That takes 10% off ${TH}. But ${TH} is 110%.`, w9], [amH(T + g, "$"), "That adds GST again.", T + g], [amH(T - 10, "$"), "10% isn’t $10 here.", T - 10]].filter(z => z[2] > 0)), w:[LINE(`Before GST: ${amT(T, "$")} − ${amT(g, "$")} = ${AH}`, { gate:"bef" }), LINE(`Check: ${amT(A, "$")} × 1.1 ${ge} ${TH}`, { gate:"bef" })] });
    if(set.what) add("why", "Why ÷ 11?", "Look at the bar.", { ask:askD("GST is 10%, so why do we divide by 11 and not by 10?", [["The price has 11 parts of 10%, and one of them is GST", Yes("10 parts are the price before, and 1 part is added.")], ["Because GST is 11%", "GST is 10%. Count the parts."], ["It makes the answer smaller", "It does, but why is that right? Count the parts."]]) });
    if(set.tem) add("tem", "A tempting mistake", "GST is 10%, so take 10% off?", { ask:askD(`Someone takes 10% off ${TH} and gets ${amH(w9, "$")}. What went wrong?`, [[`They took 10% of ${TH}, not of the price before`, Yes(`10% of ${TH} is ${amH(T / 10, "$")}. The GST is only ${ge === "=" ? "" : "about "}${gH}.`)], ["Nothing. That is right", `Check it: ${amT(w9, "$")} × 1.1 ${amX(w9 * 1.1, "$") ? "=" : "≈"} ${amH(w9 * 1.1, "$")}, not ${TH}.`], ["GST isn’t 10%", "It is 10%. But 10% of what?"]]) });
    add("live", "Explore", "Drag the end of the part you know.", liveD());
  }

  /* ---------------- tab 5: profit and loss ---------------- */
  function stepsPl(add, q, R, set){
    const { a, b, c, p, p2, up, w, aH, bH, cH } = R, r = rat(c, a), r2 = rat(c, b);
    add("pr", "Profit or loss?", "Compare what came in with what it cost.", { ask:askD(`${R.txt} Is that a profit or a loss?`, [[`A ${w} of ${cH}`, Yes(up ? `${amT(b, "$")} − ${amT(a, "$")}.` : `${amT(a, "$")} − ${amT(b, "$")}.`)], [`A ${up ? "loss" : "profit"} of ${cH}`, up ? "It sold for more than it cost." : "It sold for less than it cost."], near0(c, b) && !up ? [`A loss of ${aH}`, `It cost ${aH}, but ${bH} of that came back.`] : [`A profit of ${bH}`, `That is all the money that came in. It cost ${aH} first.`]]), w:[LINE(`${cap(w)}: ${up ? `${amT(b, "$")} − ${amT(a, "$")}` : `${amT(a, "$")} − ${amT(b, "$")}`} = ${cH}`, { gate:"pr" })] });
    add("cost", "Out of the cost", `100% is ${aH}.`, { ask:askV(`What is the ${w} as a percentage of the <b>cost</b>?`, [`${about(p)}${pH(p)}`, Yes(`${cH} out of ${aH} is ${frH(r)}.`)], p, [[`${about(p2)}${pH(p2)}`, `That is out of ${bH}, the selling price.`, p2], [pH(c), `The ${w} is ${cH}, but out of ${amT(a, "$")}, not out of 100.`, c], [`${about(b / a * 100)}${pH(b / a * 100)}`, `That is the selling price as a percentage of the cost.`, b / a * 100], [`${about(a / b * 100)}${pH(a / b * 100)}`, "That is the cost as a percentage of the selling price.", a / b * 100], [pH(50), `Half of ${aH} is ${amH(a / 2, "$")}.`, 50]]), w:[LINE(`Of the cost: ${lnP(c, a, r, p)}`, { gate:"cost", ans:true })] });
    add("sell", "Out of the selling price", `100% is ${bH} now.`, { ask:askV(`The same ${cH}. What is it as a percentage of the <b>selling price</b>?`, [`${about(p2)}${pH(p2)}`, Yes(`${cH} out of ${bH} is ${frH(r2)}.`)], p2, [[`${about(p)}${pH(p)}`, `That was out of the cost, ${aH}. 100% is ${bH} now.`, p], [pH(c), `The ${w} is ${cH}, but out of ${amT(b, "$")}, not out of 100.`, c], [`${about(a / b * 100)}${pH(a / b * 100)}`, "That is the cost as a percentage of the selling price.", a / b * 100], [`${about(b / a * 100)}${pH(b / a * 100)}`, "That is the selling price as a percentage of the cost.", b / a * 100], [pH(50), `Half of ${bH} is ${amH(b / 2, "$")}.`, 50]], { ms:1800 }), w:[LINE(`Of the selling price: ${lnP(c, b, r2, p2)}`, { gate:"sell", ans:true })] });
    add("why", "Same money, two percentages", `The ${w} is ${cH} both times.`, { ask:askD(`Why are the two percentages different?`, [["100% is a different amount each time", Yes(`${aH}, then ${bH}.`)], ["One of them is wrong", "Both are right. They answer different questions."], [`The ${w} changed`, `It is still ${cH}.`]]) });
    if(set.what) add("big", "Which is bigger?", `Think about which whole is smaller.`, { ask:askD(`When there is a <b>${w}</b>, which percentage is always bigger?`, up ? [["The one out of the cost", Yes("the cost is the smaller whole, so the same money is more of it.")], ["The one out of the selling price", "With a profit, the selling price is the bigger whole, so the same money is less of it."], ["It depends on the numbers", "With a profit, the cost is always less than the selling price."]] : [["The one out of the selling price", Yes("with a loss, the selling price is the smaller whole.")], ["The one out of the cost", "With a loss, the cost is the bigger whole, so the same money is less of it."], ["It depends on the numbers", "With a loss, the selling price is always less than the cost."]]) });
    add("live", "Explore", "Drag the end of the cost, or the end of the selling price.", liveD());
  }
  function stepsPrice(add, q, R, set){
    const { a, b, c, k, up, pp, w, aH, bH, cH } = R;
    add("whole", "What is 100%?", `A ${w} of ${pT(pp)} <b>of</b> what?`, { ask:askD(`${R.txt} What is <b>100%</b>?`, [[`The cost, ${aH}`, Yes("the question says “of the cost”.")], ["The selling price", "It says a percentage <b>of the cost</b>."], [`The ${w}`, `That is the ${pT(pp)}.`]]) });
    add("pc", "The selling price, as a percentage", up ? "The cost, and then the profit." : "The cost, with the loss taken off.", { ask:askV("What percentage of the cost is the selling price?", [pH(k), Yes(up ? `100% + ${pT(pp)}.` : `100% − ${pT(pp)}.`)], k, [[pH(pp), `That is only the ${w}.`, pp], [pH(200 - k), up ? "That would be a loss." : "That would be a profit.", 200 - k], [pH(100), "That is what it cost.", 100]]) });
    add("sell", "The selling price", `${pT(k)} is ${mT(k)}.`, { ask:askV("So what did it sell for?", [bH, Yes(`${amT(a, "$")} × ${mT(k)}.`)], b, [[cH, `That is only the ${w}.`, c], near0(pp, c) ? null : [amH(up ? a + pp : a - pp, "$"), `${pT(pp)} isn’t ${amH(pp, "$")} here. It is ${cH}.`, up ? a + pp : a - pp], [amH(up ? a - c : a + c, "$"), up ? "That is a loss." : "That is a profit.", up ? a - c : a + c]].filter(z => z && z[2] > 0)), w:[LINE(`${aH} × ${mT(k)} = ${bH}`, { gate:"sell", ans:true }), LINE(`Or: ${pT(pp)} of ${aH} = ${cH}, and ${amT(a, "$")} ${up ? "+" : MINUS} ${amT(c, "$")} = ${bH}`, { gate:"sell" })] });
    if(set.what) add("oth", "Out of the selling price?", `Still ${cH}.`, { ask:askD(`As a percentage of the <b>selling price</b>, would the ${w} be ${pT(pp)} too?`, up ? [[`No, less than ${pT(pp)}`, Yes(`the selling price is a bigger whole: ${cH} out of ${bH} is ${about(c / b * 100)}${pT(c / b * 100)}.`)], [`No, more than ${pT(pp)}`, `The selling price is more than the cost, so ${cH} is less of it.`], ["Yes, the same", "The money is the same, but 100% isn’t."]] : [[`No, more than ${pT(pp)}`, Yes(`the selling price is a smaller whole: ${cH} out of ${bH} is ${about(c / b * 100)}${pT(c / b * 100)}.`)], [`No, less than ${pT(pp)}`, `The selling price is less than the cost, so ${cH} is more of it.`], ["Yes, the same", "The money is the same, but 100% isn’t."]]) });
    add("live", "Explore", "Drag the end of the cost, or the end of the selling price.", liveD());
  }
  function stepsPco(add, q, R, set){
    const { b, p, a1, a2, c1, c2, bH } = R, P = pT(p), a1H = amH(a1, "$"), a2H = amH(a2, "$");
    add("what", `${P} of what?`, "Read the question again.", { ask:askD(`${R.txt} ${P} <b>of what?</b>`, [["It doesn’t say. It could be the cost or the selling price", Yes("so there are two answers. Let’s find both.")], [`Of the profit`, `The profit <b>is</b> the ${P}.`], ["It doesn’t matter", "Is 10% of $5 the same as 10% of $500?"]]) });
    add("c1", "If it is of the cost", "100% is the cost.", { ask:askV(`If it is ${P} of the <b>cost</b>, what percentage is ${bH}?`, [pH(100 + p), Yes(`the cost, and ${P} more.`)], 100 + p, [[pH(100), "100% is the cost, and it sold for more than that.", 100], [pH(100 - p), "It sold for more than it cost.", 100 - p]]), w:[LINE(`Of the cost: ${pT(100 + p)} is ${bH}`, { gate:"c1" })] });
    add("c2", "So what did it cost?", `Go back from ${pT(100 + p)} to 100%.`, { ask:askV(`${pT(100 + p)} is ${bH}. What is 100%?`, [a1H, Yes(`${vs(b)} ÷ ${mT(100 + p)}.`)], a1, [[a2H, `That takes ${P} of ${bH} off. But 100% is the cost.`, a2], [amH(b * (1 + p / 100), "$"), `That adds the ${P} again.`, b * (1 + p / 100)], [amH(c1, "$"), "That is the profit.", c1]]), w:[LINE(`Cost: ${amT(b, "$")} ÷ ${mT(100 + p)} = ${a1H}`, { gate:"c2", ans:true })] });
    add("c3", "If it is of the selling price", `100% is ${bH} now.`, { ask:askV(`If it is ${P} of the <b>selling price</b>, what did it cost?`, [a2H, Yes(`the profit is ${P} of ${bH}, which is ${amH(c2, "$")}.`)], a2, [[a1H, `That is for ${P} of the cost. 100% is ${bH} now.`, a1], [amH(c2, "$"), "That is the profit.", c2], [amH(b + c2, "$"), "It sold for more than it cost.", b + c2]], { ms:1800 }), w:[LINE(`Of the selling price: ${amT(b, "$")} × ${mT(100 - p)} = ${a2H}`, { gate:"c3", ans:true })] });
    add("res", "The same words, two answers", "", { say:`“${P} profit” could mean a cost of <b>${a1H}</b> or <b>${a2H}</b>. Always ask: ${P} <b>of what?</b>`, tipNow:() => "A percentage means nothing until you know what 100% is." });
    add("live", "Explore", "Drag the end of the cost, or the end of the selling price.", liveD());
  }

  /* =====================================================================
     THE PICTURES: a bar of the amount, and a percentage ruler with its 100% pinned to the end of the whole
     ===================================================================== */
  const DRAWP = { part:pPart, mix:pMix, of:pOf, cmp:pCmp, chg:pChg, pch:pPch, two:pTwo, rev:pRev, gst:pGst, pl:pPl, price:pPl, pco:pPl };
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); G.hd = null; (L ? LIVEP[S.set.tab] : DRAWP[S.q.kind])(sp, k, b, L); return sp; }
  const PF = "#93c5fd", PE = COL.start, WF = "#eff6ff", UPF = "#fed7aa", DNF = "#fce7f3";
  /* rows of things, one under the other, in the middle of the room: H their heights in units of the text → where each one starts */
  function rows(b, H, k){ const u = G.u, tot = H.reduce((a, h) => a + h, 0) * u, z = Math.min(1.6, Math.max(.6, b.h / tot)), g = Math.max(0, b.h - tot * z) * (k == null ? .36 : k); let y = b.y + g; return H.map(h => { const t = y; y += h * u * z; return t; }).concat([z]); }
  const inset = b => [b.x + G.u * 1.1, b.w - G.u * 2.2];
  const qv = (t, v) => t < .5 ? "?" : v;
  /* the bottom line, all in one row */
  const foot = (sp, b, y, L, o) => eqS(sp, "eq", b.x + b.w / 2, Math.min(y, b.y + b.h - G.u * 1.5), L, G.u * 1.65, b.w - G.u, o);
  const tS = (t, c) => ["t", t, c || COL.muted];

  /* ---------------- tab 1 ---------------- */
  function pPart(sp, k, b){
    const R = S.R, q = S.q, u = G.u, { A, B, r, p, over, dif } = R, [x0, w] = inset(b), sm = IDX.same != null ? pg(k, "same", 0, .7) : 0, st = IDX.same != null ? rv(k, "same") : 0, W = sm > 0 && isS(k, "same") ? lerp(B, R.B2, st) : B, m0 = Math.max(A, B), m1 = Math.max(A, B, R.B2), s = w / (isS(k, "same") ? lerp(m0, m1, R.dn ? 0 : sm) : m0), Y = rows(b, [2.1, 1.2, .35, 3.6, 2.6, 3]), F = amtF(x0, s, Y[3], 3.5 * u * Y[6]);
    const wh = G.card ? 0 : rv(k, "whole"), un = dif ? G.card ? 0 : rv(k, "unit") : 1, fr = G.card ? 0 : rv(k, "frac"), pc = G.card ? 0 : rv(k, "pct"), S1 = isS(k, "same"), WR = W > 20 ? Math.round(W) : Math.round(W * 10) / 10, over2 = A > W + 1e-9;
    amtS(sp, "bar", F, over2 ? [[0, W, WF, COL.line], [0, W, PF, PE, { o:1 }], [W, A, UPF, COL.step]] : [[0, W, WF, COL.line], [0, A, PF, PE]], { cuts:!S1 && fr > 0 && r.d <= 60 && B / r.d * s > 5 ? [[B / r.d, 0, over ? A : B, COL.line, fr]] : [] });
    if(wh > 0) rulS(sp, "ru", F, W, { y:Y[1], h:u * .95 * Y[6], max:Math.max(100, A / W * 100), o:wh, pin:[Y[1], F.y + F.h], marks:[[A / W * 100, S1 ? st > .02 && st < .98 ? pT(Math.round(A / WR * 1000) / 10) : st >= .98 ? `${pX(R.p2) ? "" : "≈ "}${pT(R.p2)}` : `${pX(p) ? "" : "≈ "}${pT(p)}` : pc >= .5 ? `${pX(p) ? "" : "≈ "}${pT(p)}` : "?", pc >= .5 ? COL.ans : COL.unk, k > IDX.whole ? 1 : wh]] });
    const small = un >= .5, ta = small ? amT(A, R.u) : amT(q.a, R.ua), tb = S1 && st >= .98 ? amT(R.dn ? q.b / 2 : q.b * 2, R.ub) : S1 ? st > .02 ? amT(WR, R.u) : amT(q.b, R.ub) : small ? amT(B, R.u) : amT(q.b, R.ub); labsS(sp, "am", F, [[A, S1 ? amT(q.a, R.ua) : ta, over ? COL.step : PE], [W, tb, COL.ink]]);
    if(!G.card && !S1 && fr > 0) foot(sp, b, Y[5] + u * 1.1, [["f", vs(A), vs(B), COL.ink]].concat(near0(A, r.n) && near0(B, r.d) ? [] : [tS("="), r.d === 1 ? tS(vs(r.n), COL.ink) : ["f", vs(r.n), vs(r.d), COL.ink]], [tS(pc < .5 || pX(p) ? "=" : "≈"), tS(pc < .5 ? "?" : pT(p), pc < .5 ? COL.unk : COL.ans)]), fr);
  }
  function pMix(sp, k, b){
    const R = S.R, u = G.u, { A, B, O:Z, C, p, r } = R, [x0, w] = inset(b), s = w / B, Y = rows(b, [2.1, 1.2, .35, 3.6, 2.6, 3]), F = amtF(x0, s, Y[3], 3.5 * u * Y[6]), wh = G.card ? 0 : rv(k, "whole"), fr = G.card ? 0 : rv(k, "frac"), pc = G.card ? 0 : rv(k, "pct"), rs = IDX.rest == null ? 0 : G.card ? 0 : rv(k, "rest");
    amtS(sp, "bar", F, [[0, A, "#fecaca", COL.red], [A, B, "#bfdbfe", PE]], { cuts:fr > 0 && s > 4 && r.d <= 60 ? [[B / r.d, 0, B, COL.line, fr * .26]] : [] }); rs > .5 && inS(sp, "in", F, [[0, A, `${vs(A)} ${C.a}: ${pT(p)}`, "#991b1b"], [A, B, `${vs(Z)} ${C.b}: ${pT(100 - p)}`, "#1e3a8a"]], { fs:u * 1.2 }) || inS(sp, "in", F, [[0, A, `${vs(A)} ${C.a}`, "#991b1b"], [A, B, `${vs(Z)} ${C.b}`, "#1e3a8a"]], { fs:u * 1.2 }) || inS(sp, "in", F, [[0, A, vs(A), "#991b1b"], [A, B, vs(Z), "#1e3a8a"]], { fs:u * 1.2 });
    if(wh > 0){ rulS(sp, "ru", F, B, { y:Y[1], h:u * .95 * Y[6], o:wh, pin:[Y[1], F.y + F.h], marks:[[p, pc >= .5 ? `${pX(p) ? "" : "≈ "}${pT(p)}` : "?", pc >= .5 ? COL.ans : COL.unk]] }); labsS(sp, "am", F, [[B, amT(B, R.u), COL.ink, wh]]); }
    if(!G.card && fr > 0) foot(sp, b, Y[5] + u * 1.1, [["f", vs(A), vs(B), COL.ink]].concat(near0(A, r.n) ? [] : [tS("="), ["f", vs(r.n), vs(r.d), COL.ink]], [tS(pc < .5 || pX(p) ? "=" : "≈"), tS(pc < .5 ? "?" : pT(p), pc < .5 ? COL.unk : COL.ans)]), fr);
  }

  /* ---------------- tab 2 ---------------- */
  const PC2 = ["#93c5fd", "#bfdbfe"];
  function pOf(sp, k, b){
    const R = S.R, u = G.u, { A, v, p, pl, sg, base, n, d } = R, un = R.u, [x0, w] = inset(b), mx = Math.max(1, p / 100), s = w / (A * mx), Y = rows(b, [2.1, 1.2, .35, 3.6, 2.6, 3]), F = amtF(x0, s, Y[3], 3.5 * u * Y[6]), one = G.card ? 0 : rv(k, "one"), seg_ = [], ins = [], eq = x => amX(x, un) ? "" : "≈ ";
    const has = id => IDX[id] == null ? null : rv(k, id), done = G.card ? 0 : R.fd ? n > 1 ? rv(k, "all") : one : sg ? one : rv(k, "sum"), bd = G.card || R.fd ? 0 : sg ? one : R.odd ? rv(k, "sum") : rv(k, "build"), ml = has("mul") || 0, cuts = [];
    seg_.push([0, A, WF, COL.line]); if(mx > 1) seg_.push([A, A * mx, "#faf5ff", PC_.mid, { dash:1 }]);
    if(R.fd){
      const z = A / d, al = n > 1 ? G.card ? 0 : rv(k, "all") : one, c = G.card ? 0 : k > 0 ? 1 : 0; for(let i = 0; i < n; i++){ const t = i ? clamp(al * (n - 1) - (i - 1), 0, 1) : one; if(t > 0) seg_.push([i * z, i * z + z, PC2[i % 2], PE, { o:t }]); if(z * s > 8) ins.push([i * z, i * z + z, eq(z) + amT(z, un), PE, t]); } if(G.card || k > 0) cuts.push([z, 0, A, COL.soft, 1]);
    } else if(R.odd){ if(bd > 0) seg_.push([0, v * bd, PC2[0], PE]); } else {
      let at = 0; pl.forEach(([z, m], i) => { for(let j = 0; j < m; j++){ const t = clamp(bd * R.pl.reduce((a, y) => a + y[1], 0) - (pl.slice(0, i).reduce((a, y) => a + y[1], 0) + j), 0, 1), a = at * A / 100; at = r6(at + z); if(t > 0) seg_.push([a, at * A / 100, PC2[(i + j) % 2], PE, { o:t }]); ins.push([a, at * A / 100, eq(z * A / 100) + amT(z * A / 100, un), PE, t]); } });
      if(one > 0 && !sg && bd < 1 && base * s * A / 100 > 2) seg_.push([0, base * A / 100, "#dbeafe", PE, { o:one * (1 - bd), dash:1 }]); if(one > 0 && base >= 10) cuts.push([A * base / 100, 0, A, COL.soft, one]);
    }
    amtS(sp, "bar", F, seg_, { cuts }); const okIn = inS(sp, "in", F, ins.filter(z => z[4] > 0), { fs:u * 1.05 });
    const rul = G.card ? !R.fd : R.fd ? IDX.pc == null ? 0 : rv(k, "pc") : IDX.pc == null ? 1 : k < IDX.pc ? 0 : 1, dc = isS(k, "mul") && ml >= .5, pcD = IDX.pc == null ? 1 : G.card ? 0 : rv(k, "pc"); if(rul > 0) rulS(sp, "ru", F, A, { y:Y[1], h:u * .95 * Y[6], max:mx * 100, o:+rul, dec:dc, pin:[Y[1], F.y + F.h], marks:near0(p, 100) ? [] : [[p, dc ? mT(p) : R.fd || pcD >= .5 || R.pc ? pT(p) : "?", COL.ans]] });
    const L = [[A, amT(A, un), COL.ink]], open = G.card || done < .5; L.push([v, open ? "?" : eq(v) + amT(v, un), open ? COL.unk : COL.ans]); if(one > 0 && !sg && !R.fd && done < .5 && !(k > IDX.one && okIn && bd > .5)) L.push([A * base / 100, eq(A * base / 100) + amT(A * base / 100, un), PE, one]); if(R.fd && n > 1 && one > 0 && done < .5 && !okIn) L.push([A / d, amT(A / d, un), PE, one]); labsS(sp, "am", F, L);
    if(!G.card && k > 0){ const E1 = ml >= .5 ? [tS(mT(p), PC_.ink), tS("×"), tS(vs(A, 3), COL.ink), tS(eq(v) ? "≈" : "="), tS(amT(v, un), COL.ans)] : [["x", R.P, R.pc ? PC_.ink : COL.ink], tS("\u00a0of"), tS(amT(A, un), COL.ink), tS(done >= .5 && eq(v) ? "≈" : "="), tS(done < .5 ? "?" : amT(v, un), done < .5 ? COL.unk : COL.ans)]; if(isS(k, "swap") || IDX.swap != null && k > IDX.swap) foot(sp, b, Y[5] + u * 1.1, [tS(`${pT(p)} of ${vs(A)}`, COL.ink), tS("="), tS(`${vs(A)}% of ${vs(p)}`, COL.ink), tS("="), tS(vs(v, 2), COL.ans)], has("swap")); else foot(sp, b, Y[5] + u * 1.1, E1); }
  }
  function pCmp(sp, k, b){
    const q = S.q, R = S.R, u = G.u, [x0, w] = inset(b), s = w / Math.max(q.A, q.B), Y = rows(b, [2.1, 1, .25, 2.7, 2.7, 1.9, 1, .25, 2.7, 2.7]), z = Y[10], ta = G.card ? 0 : rv(k, "a"), tb = G.card ? 0 : rv(k, "b"), one = (tag, p, A, v, t, yr, yb) => { const F = amtF(x0, s, yb, 2.6 * u * z); amtS(sp, "bar" + tag, F, [[0, A, WF, COL.line], [0, v * t, PF, PE]]); rulS(sp, "ru" + tag, F, A, { y:yr, h:u * .8 * z, pin:[yr, yb + 2.6 * u * z], marks:[[p, pT(p), COL.step]], nums:[0, 50] }); labsS(sp, "am" + tag, F, [[A, amT(A, "$"), COL.ink], [v, t < .5 ? "?" : amT(v, "$"), t < .5 ? COL.unk : COL.ans]]); return F; };
    one("a", q.p, q.A, R.v, ta, Y[1], Y[3]); const F = one("b", q.r, q.B, R.w, tb, Y[6], Y[8]); if(!G.card && k >= IDX.res){ const m = Math.max(R.v, R.w); [Y[3], Y[8]].forEach((y, i) => sp.push(lnS("cmp" + i, [F.X(m), y - u * .05], [F.X(m), y + 2.6 * u * z], COL.ans, { sw:3, dash:"6 5", z:2, o:pg(k, "res", .1, .7) }))); }
  }

  /* ---------------- tab 3 ---------------- */
  /* two bars: before, and now. The ruler is on the first one */
  function pChg(sp, k, b){
    const R = S.R, q = S.q, u = G.u, un = R.u, { A, N, c, up, k:kp } = R, [x0, w] = inset(b), s = w / Math.max(A, N), Y = rows(b, [2.1, 1.1, .3, 2.8, .8, 2.8, 2.7, 2.8]), z = Y[8], F = amtF(x0, s, Y[3], 2.7 * u * z), D = amtF(x0, s, Y[5], 2.7 * u * z), eq = x => amX(x, un) ? "" : "≈ ", ch = G.card ? 0 : rv(k, "chg"), ad = G.card ? 0 : rv(k, "add"), pc = G.card ? 0 : rv(k, "pc"), ml = G.card ? 0 : rv(k, "mul"), lo = Math.min(A, N), hi = Math.max(A, N);
    amtS(sp, "b1", F, [[0, A, PF, PE]]); inS(sp, "i1", F, [[0, A, `before: ${amT(A, un)}`, "#1e3a8a"]], { fs:u * 1.15 });
    const cc = up ? COL.step : COL.unk; rulS(sp, "ru", F, A, { y:Y[1], h:u * .95 * z, max:up ? kp : 100, pin:[Y[1], D.y + D.h], dec:isS(k, "mul") && ml >= .5, band:[Math.min(kp, 100), Math.max(kp, 100), cc], marks:[pc >= .5 ? [kp, isS(k, "mul") && ml >= .5 ? mT(kp) : pT(kp), COL.ans] : [(kp + 100) / 2, `${up ? "+" : MINUS}${pT(q.p)}`, cc]] });
    amtS(sp, "b2", D, up ? [[0, A, PF, PE], [A, N, UPF, COL.step, { dash:ad < 1 ? 1 : 0 }]] : [[0, N, PF, PE], [N, A, DNF, COL.unk, { dash:1, hat:1 }]]);
    const t = ch < .5 ? "?" : `${up ? "+" : MINUS}${eq(c)}${amT(c, un)}`, inn = inS(sp, "i2", D, [[lo, hi, t, ch < .5 ? COL.unk : up ? COL.step : COL.unk]], { fs:u * 1.15 }); inS(sp, "i3", D, [[0, lo, "now", "#1e3a8a"]], { fs:u * 1.05 });
    labsS(sp, "am", D, [[N, G.card || ad < .5 ? "?" : eq(N) + amT(N, un), G.card || ad < .5 ? COL.unk : COL.ans]].concat(inn ? [] : [[(lo + hi) / 2, ch < .5 ? "?" : t, COL.step]]).filter((m, i) => i === 0 || !G.card));
    if(!G.card && k >= IDX.add && ad > 0) foot(sp, b, Y[7] + u * 1.1, ml >= .5 ? [tS(amT(A, un), PE), tS("×"), tS(mT(kp), PC_.ink), tS(eq(N) ? "≈" : "="), tS(amT(N, un), COL.ans)] : [tS(amT(A, un), PE), tS(up ? "+" : MINUS), tS(amT(c, un), COL.step), tS(eq(N) ? "≈" : "="), tS(amT(N, un), COL.ans)], ad);
  }
  function pPch(sp, k, b){
    const R = S.R, u = G.u, un = R.u, { A, N, c, up, p, p2 } = R, [x0, w] = inset(b), s = w / Math.max(A, N), Y = rows(b, [2.1, 1.1, .3, 2.8, .8, 2.8, 2.7, 2.8]), z = Y[8], F = amtF(x0, s, Y[3], 2.7 * u * z), D = amtF(x0, s, Y[5], 2.7 * u * z), wh = G.card ? 0 : rv(k, "whole"), fr = G.card ? 0 : rv(k, "frac"), pc = G.card ? 0 : rv(k, "pct"), bk = IDX.back == null || G.card ? 0 : isS(k, "back") ? rv(k, "back") : 0, g = IDX.back != null && isS(k, "back") ? pg(k, "back", 0, .8) : 0, W = lerp(A, N, g), lo = Math.min(A, N), hi = Math.max(A, N), mark = (t, v, c_) => [t, v, c_];
    amtS(sp, "b1", F, [[0, A, PF, PE]], { cuts:fr > 0 && !g && isInt(r6(A / c)) && c * s > 8 ? [[c, 0, A, COL.step, fr * .3]] : [] }); inS(sp, "i1", F, [[0, A, `${g > .5 ? "back to" : "before:"} ${amT(A, un)}`, "#1e3a8a"]], { fs:u * 1.15 });
    amtS(sp, "b2", D, up ? [[0, A, PF, PE], [A, N, UPF, COL.step]] : [[0, N, PF, PE], [N, A, DNF, COL.unk, { dash:1, hat:1 }]], { cuts:bk > 0 && isInt(r6(N / c)) && c * s > 8 ? [[c, 0, N, COL.step, bk * .3]] : [] }); inS(sp, "i3", D, [[0, lo, g > .5 ? `from ${amT(N, un)}` : "now", "#1e3a8a"]], { fs:u * 1.05 }); const sgn = up === g < .5 ? "+" : MINUS, inn = inS(sp, "i2", D, [[lo, hi, `${sgn}${amT(c, un)}`, up ? COL.step : COL.unk]], { fs:u * 1.15 });
    if(wh > 0){ const cc = up ? COL.step : COL.unk, v = g > .5 ? bk : pc, P = g > .5 ? p2 : p, pa = lo / W * 100, pb = hi / W * 100; rulS(sp, "ru", F, W, { y:Y[1], h:u * .95 * z, max:Math.max(100, pb), o:wh, pin:[Y[1], D.y + D.h], band:[pa, pb, cc], marks:g > 0 && g < 1 ? [] : [[(pa + pb) / 2, v >= .5 ? `${sgn}${pX(P) ? "" : "≈ "}${pT(P)}` : "?", v >= .5 ? COL.ans : COL.unk]] }); }
    labsS(sp, "am", D, [[N, amT(N, un), COL.ink]].concat(inn ? [] : [[(lo + hi) / 2, `${sgn}${amT(c, un)}`, COL.step]]));
    if(!G.card && fr > 0){ const r = rat(c, W), bb = g > .5; foot(sp, b, Y[7] + u * 1.1, [["f", vs(c), vs(bb ? N : A), COL.ink], tS((bb ? bk : pc) < .5 || pX(bb ? p2 : p) ? "=" : "≈"), tS((bb ? bk : pc) < .5 ? "?" : pT(bb ? p2 : p), (bb ? bk : pc) < .5 ? COL.unk : COL.ans)], g > 0 && g < 1 ? Math.abs(g - .5) * 2 : fr); }
  }
  /* three bars, and one ruler that moves down when 100% changes */
  function tri3(sp, b, Z){
    const { A, B, N, un, h1, h2, at, o1, o2, mark, max, eqn, W, M } = Z, u = G.u, [x0, w] = inset(b), s = w / (M || Math.max(A, B, N)), Y = rows(b, [2.1, 1, .25, 2.4].concat(Z.tight ? [.2, .2, .1] : [2.35, 1, .25], [2.4, .5, 2.4, 2.6, eqn ? 2.6 : .2])), z = Y[12], h = 2.3 * u * z, F1_ = amtF(x0, s, Y[3], h), F2 = amtF(x0, s, Y[7], h), F3 = amtF(x0, s, Y[9], h), eq = x => amX(x, un) ? "" : "≈ ";
    const bar = (tag, F, a, c, o, t0, ts) => { const lo = Math.min(a, c), hi = Math.max(a, c); if(o < .01) return; amtS(sp, "b" + tag, F, c > a ? [[0, a, PF, PE], [a, c, UPF, COL.step]] : c < a ? [[0, c, PF, PE], [c, a, DNF, COL.unk, { dash:1, hat:1 }]] : [[0, a, PF, PE]], { o }); };
    amtS(sp, "b1", F1_, [[0, A, PF, PE]]); inS(sp, "i1", F1_, [[0, A, `start: ${amT(A, un)}`, "#1e3a8a"]], { fs:u * 1.1 });
    bar("2", F2, A, B, o1); if(o1 < 1){ amtS(sp, "b2q", F2, [[0, A, "#fff", COL.unk, { dash:1 }]], { o:1 - o1 }); inS(sp, "i2q", F2, [[0, A, "?", COL.unk, 1 - o1]], { fs:u * 1.3 }); } inS(sp, "i2", F2, [[0, Math.min(A, B), Z.t2 || "", "#1e3a8a", o1]], { fs:u * 1.1 }) || inS(sp, "i2", F2, [[0, Math.min(A, B), Z.t2s || "", "#1e3a8a", o1]], { fs:u * 1.1 });
    bar("3", F3, B, N, o2); if(o2 < 1){ const e = lerp(A, B, o1); amtS(sp, "b3q", F3, [[0, e, "#fff", COL.unk, { dash:1 }]], { o:1 - o2 }); inS(sp, "i3q", F3, [[0, e, "?", COL.unk, 1 - o2]], { fs:u * 1.3 }); } inS(sp, "i3", F3, [[0, Math.min(B, N), Z.t3 || "", "#14532d", o2]], { fs:u * 1.1 }) || inS(sp, "i3", F3, [[0, Math.min(B, N), Z.t3s || "", "#14532d", o2]], { fs:u * 1.1 });
    const y = lerp(Y[1], Y[5], at); rulS(sp, "ru", F1_, W, { y, h:u * .85 * z, max, pin:[y, at > .5 ? F3.y + h : F2.y + h * (o2 >= 1 ? 2.2 : 1)], marks:mark ? [mark] : [], nums:at > 0 && at < 1 ? [] : [0, 50] });
    if(o2 > 0) labsS(sp, "am", F3, [[N, eq(N) + amT(N, un), COL.ans, o2]]); if(eqn) foot(sp, b, Y[11] + u * .9, eqn, Z.eo); return { F1:F1_, F2, F3, h };
  }
  function pTwo(sp, k, b){
    const R = S.R, q = S.q, { A, B, N, k:kp } = R, un = R.u, o1 = G.card ? 0 : rv(k, "a"), o2 = G.card ? 0 : rv(k, "b"), mv = G.card ? 0 : rv(k, "whole2"), bk = IDX.res != null && k >= IDX.res ? pg(k, "res", 0, .8) : 0, at = mv * (1 - bk), W = lerp(A, B, at), sg = x => `${x > 0 ? "+" : MINUS}${pT(Math.abs(x))}`, eq = x => amX(x, un) ? "" : "≈ ";
    const mark = at > 0 && at < 1 ? null : bk > .5 ? near0(kp, 100) ? null : [kp, `${pX(kp) ? "" : "≈ "}${pT(kp)}`, COL.ans] : at > .5 ? [100 + q.r, sg(q.r), COL.step] : [100 + q.p, sg(q.p), COL.step], hi = Math.max(A, B, N) / W * 100, ml = IDX.mul == null || G.card ? 0 : rv(k, "mul");
    tri3(sp, b, { A, B, N, un, at, W, o1, o2, mark, max:Math.max(100, Math.min(hi, 400)), t2:`after ${sg(q.p)}: ${eq(B)}${amT(B, un)}`, t2s:eq(B) + amT(B, un), t3:`after ${sg(q.r)}: ${eq(N)}${amT(N, un)}`, t3s:eq(N) + amT(N, un), eo:isS(k, "a") ? o1 : 1, eqn:G.card || k < IDX.a ? null : k < IDX.b ? [tS(amT(A, un), PE), tS("×"), tS(mT(100 + q.p), PC_.ink), tS(eq(B) ? "≈" : "="), tS(amT(B, un), COL.ink)] : isS(k, "b") ? [tS(amT(B, un), COL.ink), tS("×"), tS(mT(100 + q.r), PC_.ink), tS(o2 >= .5 && eq(N) ? "≈" : "="), tS(o2 < .5 ? "?" : amT(N, un), o2 < .5 ? COL.unk : COL.ans)] : ml >= .5 || IDX.mul != null && k > IDX.mul ? [tS(amT(A, un), PE), tS("×"), tS(mT(kp), PC_.ink), tS(eq(N) ? "≈" : "="), tS(amT(N, un), COL.ans)] : [tS(amT(A, un), PE), tS("×"), tS(mT(100 + q.p), PC_.ink), tS("×"), tS(mT(100 + q.r), PC_.ink), tS(eq(N) ? "≈" : "="), tS(amT(N, un), COL.ans)] });
  }

  /* ---------------- tab 4: the bar is cut into equal parts; the known amount fills some of them ---------------- */
  function back4(sp, b, Z){
    const { k, g, v, A, un, wh, one, all, ch, d, show, eqn, max, sA, mark } = Z, u = G.u, [x0, w] = inset(b), mx = max || Math.max(100, k), px = w / mx, Y = rows(b, [2.1, 1.2, .35, 3.6, 2.6, 3]), z = Y[6], F = amtF(x0, px, Y[3], 3.5 * u * z), n = Math.round(k / g), m = Math.round(100 / g), eq = x => amX(x, un) ? "" : "≈ ", lo = Math.min(k, 100), hi = Math.max(k, 100);
    const L = k <= 100 ? [[0, k, PF, PE], [k, 100, ch ? DNF : "#fff", ch ? COL.unk : COL.soft, { dash:1, hat:ch ? 1 : 0 }]] : [[0, 100, PF, PE], [100, k, UPF, COL.step]]; if(all > 0 && k < 100) L.push([k, k + (100 - k) * all, "#dcfce7", COL.ans]); amtS(sp, "bar", F, L, { cuts:one > 0 && g * px > 4 ? [[g, 0, hi, COL.line, one]] : [] });
    if(one > .3 && g > 1){ const t = eq(v / n) + amT(v / n, un), I = []; for(let i = 0; i < hi / g - 1e-9; i++) I.push([i * g, i * g + g, t, i * g < k - 1e-9 ? i * g >= 100 - 1e-9 ? COL.step : PE : COL.ans, i * g < k - 1e-9 ? seg(one, .3, 1) : seg(all, .3, 1)]); inS(sp, "in", F, I, { fs:u * 1.1 }); }
    if(ch && one < .3 && d) inS(sp, "ch", F, [[lo, hi, `${ch < 0 ? MINUS : "+"}${pT(d)}`, ch < 0 ? COL.unk : COL.step]], { fs:u * 1.1 });
    if(wh > 0) rulS(sp, "ru", F, 100, { y:Y[1], h:u * .95 * z, max:mx, o:wh, dec:Z.dec, pin:[Y[1], F.y + F.h], marks:near0(k, 100) ? [] : [mark || [k, show ? Z.dec ? mT(k) : pT(k) : "?", show ? COL.step : COL.unk]] });
    labsS(sp, "am", F, [[k, amT(v, un), COL.start], [100, all < .5 ? "?" : eq(A) + amT(A, un), all < .5 ? COL.unk : COL.ans]].concat(g === 1 && one > .3 && all < .5 ? [[1, eq(v / n) + amT(v / n, un), PE, seg(one, .3, 1)]] : []).slice(near0(k, 100) ? 1 : 0)); if(eqn) foot(sp, b, Y[5] + u * 1.1, eqn, Z.eo); return F;
  }
  function pRev(sp, k, b){
    const R = S.R, q = S.q, un = R.u, { k:kp, g, v, A, ch, d, n, m, one:o1 } = R, wh = G.card ? 0 : rv(k, "whole"), is = ch ? G.card ? 0 : rv(k, "is") : 1, sg = IDX.one == null, on = G.card ? 0 : sg ? rv(k, "all") : rv(k, "one"), al = G.card ? 0 : rv(k, "all"), un2 = IDX.und == null || G.card ? 0 : rv(k, "und"), eq = x => amX(x, un) ? "=" : "≈";
    const eqn = G.card || k < (sg ? IDX.all : IDX.one) ? null : un2 >= .5 || IDX.und != null && k > IDX.und ? [tS(amT(v, un), PE), tS("÷"), tS(mT(kp), PC_.ink), tS(eq(A)), tS(amT(A, un), COL.ans)] : !sg && k === IDX.one ? [tS(amT(v, un), PE), tS("÷"), tS(vs(n), COL.ink), tS(amXL(o1, un) ? "=" : "≈"), tS(amLT(o1, un), COL.ink)] : [tS(sg ? amT(v, un) : amLT(o1, un), PE), tS("×"), tS(vs(m), COL.ink), tS(eq(A)), tS(amT(A, un), COL.ans)], eo = !sg && k === IDX.one ? on : k === IDX.all ? al : 1;
    back4(sp, b, { k:kp, g, v, A, un, wh, one:on, all:al, ch, d, show:is >= .5, eqn, eo, dec:isS(k, "und") && un2 >= .5 });
  }
  function pGst(sp, k, b){
    const R = S.R, { T, g, A } = R, wh = G.card ? 0 : rv(k, "whole"), pc = G.card ? 0 : rv(k, "pc"), one = G.card ? 0 : rv(k, "one"), al = G.card ? 0 : rv(k, "bef"); back4(sp, b, { k:110, g:10, v:T, A, un:"$", wh, one:G.card ? 0 : Math.max(pc * .29, one), all:al, ch:1, d:0, show:pc >= .5, eqn:G.card || k < IDX.one ? null : [tS(amT(T, "$"), PE), tS("÷"), tS("11", COL.ink), tS(amX(g, "$") ? "=" : "≈"), tS(amT(g, "$"), COL.step), tS("GST", COL.step)], eo:one });
    if(!G.card && one < .3 && wh > 0){ const [x0, w] = inset(b), Y = rows(b, [2.1, 1.2, .35, 3.6, 2.6, 3]), F = amtF(x0, w / 110, Y[3], 3.5 * G.u * Y[6]); inS(sp, "gs", F, [[100, 110, "GST", COL.step, wh]], { fs:G.u }); inS(sp, "gb", F, [[0, 100, "price before GST", "#1e3a8a", wh]], { fs:G.u * 1.1 }); }
  }

  /* ---------------- tab 5: the ruler sits between the cost and the selling price, and stretches to the one that is 100% ---------------- */
  function duo5(sp, b, Z){
    const { a, b:sl, W, o, marks, M, ta, diff, eqn, max } = Z, u = G.u, [x0, w] = inset(b), s = w / (M || Math.max(a, sl)), Y = rows(b, [1.6, 2.9, .3, 1.1, 2.1, .3, 2.9, 2.5, 3]), z = Y[9], h = 2.8 * u * z, F = amtF(x0, s, Y[1], h), D = amtF(x0, s, Y[6], h), up = sl >= a, lo = Math.min(a, sl), hi = Math.max(a, sl);
    amtS(sp, "b1", F, [[0, a, PF, PE]]); amtS(sp, "b2", D, up ? [[0, a, "#d1fae5", COL.tealD], [a, sl, UPF, COL.step]] : [[0, sl, "#d1fae5", COL.tealD], [sl, a, DNF, COL.unk, { dash:1, hat:1 }]], { o:Z.o2 == null ? 1 : Z.o2 });
    inS(sp, "i1", F, [[0, a, ta, "#1e3a8a"]], { fs:u * 1.15 }); const s1 = up ? inS(sp, "i2", D, [[0, lo, "covers the cost", "#115e59"]], { fs:u * 1.1 }) : 0, dn = diff && hi - lo > 1e-9 ? inS(sp, "i3", D, [[lo + (Z.hr || 0) / s, hi - (Z.hr || 0) / s, diff, up ? COL.step : COL.unk]], { fs:u * 1.1 }) : true;
    if(o > 0) rulS(sp, "ru", F, W, { y:Y[3], h:u * .95 * z, up:false, max:max || Math.max(100, hi / W * 100), o, pin:[F.y, D.y + D.h], marks:marks || (hi - lo < 1e-9 ? [] : [[(lo + hi) / W * 50, Z.mt, Z.mc || COL.ans]]), band:[lo / W * 100, hi / W * 100, up ? COL.step : COL.unk], nums:[0, 50] });
    labsS(sp, "am", D, [[sl, Z.lab, COL.tealD]].concat(dn ? [] : [[(lo + hi) / 2, diff, up ? COL.step : COL.unk]])); if(eqn) foot(sp, b, Y[8] + u * 1.1, eqn, Z.eo); return { F, D, h };
  }
  function pPl(sp, k, b){
    const q = S.q, R = S.R, K = q.kind, u = G.u;
    if(K === "pl"){
      const { a, b:sl, c, p, p2, up, w } = R, pr = G.card ? 0 : rv(k, "pr"), co = G.card ? 0 : rv(k, "cost"), se = G.card ? 0 : rv(k, "sell"), g = k >= IDX.sell ? pg(k, "sell", 0, .75) : 0, W = lerp(a, sl, g), at2 = g > .5, val = at2 ? se : co, P = at2 ? p2 : p, onR = k > IDX.pr ? isS(k, "cost") ? pg(k, "cost", .1, .8) : 1 : 0;
      duo5(sp, b, { a, b:sl, W, o:onR, marks:g > 0 && g < 1 ? [] : null, mt:val >= .5 ? `${pX(P) ? "" : "≈ "}${pT(P)}` : "?", mc:val >= .5 ? COL.ans : COL.unk, ta:`cost ${amT(a, "$")}`, lab:`sold for ${amT(sl, "$")}`, diff:pr < .5 ? "?" : `${w} ${amT(c, "$")}`, eo:val, eqn:onR > 0 ? [["f", vs(c), vs(at2 ? sl : a), COL.ink], tS(pX(P) ? "=" : "≈"), tS(pT(P), COL.ans), tS(at2 ? "of the selling price" : "of the cost")] : null }); return;
    }
    if(K === "price"){
      const { a, b:sl, c, k:kp, up, w, pp } = R, wh = G.card ? 0 : rv(k, "whole"), pc = G.card ? 0 : rv(k, "pc"), se = G.card ? 0 : rv(k, "sell"); duo5(sp, b, { a, b:sl, W:a, o:wh, marks:[[kp, pc >= .5 ? pT(kp) : "?", pc >= .5 ? COL.step : COL.unk]], ta:`cost ${amT(a, "$")}`, eo:se, lab:se < .5 ? "sold for ?" : `sold for ${amT(sl, "$")}`, diff:se < .5 ? `${w} ${pT(pp)}` : `${w} ${amT(c, "$")}`, eqn:G.card || k < IDX.sell ? null : [tS(amT(a, "$"), PE), tS("×"), tS(mT(kp), PC_.ink), tS("="), tS(amT(sl, "$"), COL.ans)] }); return;
    }
    const { b:sl, p, a1, a2 } = R, x1 = G.card ? 0 : rv(k, "c1"), x2 = G.card ? 0 : rv(k, "c2"), g = k >= IDX.c3 ? pg(k, "c3", 0, .75) : 0, x3 = G.card ? 0 : rv(k, "c3"), a = lerp(a1, a2, IDX.c3 != null && k > IDX.c3 ? 1 : x3), W = lerp(a1, sl, g), on = G.card || k < IDX.c1 ? 0 : isS(k, "c1") ? pg(k, "c1", .1, .8) : 1, at2 = g > .5, kn = at2 ? x3 >= .9 : x2 >= .5, now = at2 ? a2 : a1;
    duo5(sp, b, { a, b:sl, W, o:on, marks:g > 0 && g < 1 ? [] : at2 ? [[a / sl * 100, x3 >= .9 ? pT(100 - p) : "?", x3 >= .9 ? COL.step : COL.unk]] : [[100 + p, x1 >= .5 ? pT(100 + p) : "?", x1 >= .5 ? COL.step : COL.unk]], eo:at2 ? x3 : x2, ta:kn ? `cost ${amT(now, "$")}` : "cost ?", lab:`sold for ${amT(sl, "$")}`, diff:G.card || k < IDX.c1 ? "profit" : kn ? `profit ${amT(sl - now, "$")}` : `profit ${pT(p)}`, eqn:G.card || k < IDX.c2 ? null : at2 ? [tS(amT(sl, "$"), COL.tealD), tS("×"), tS(mT(100 - p), PC_.ink), tS("="), tS(amT(a2, "$"), COL.ans)] : [tS(amT(sl, "$"), COL.tealD), tS("÷"), tS(mT(100 + p), PC_.ink), tS("="), tS(amT(a1, "$"), COL.ans)] });
  }

  /* ---------------- Explore ---------------- */
  const hd = (sp, key, x, y, c) => { G.hd = G.hd || {}; G.hd[key] = [x, y]; if(liveOn() || S.step === IDX.live) sp.push(hdlS(key, [x, y], c, G.u * .55)); };
  const LIVEP = {
    1:(sp, k, b, L) => {
      const u = G.u, [x0, w] = inset(b), s = w / L.M, Y = rows(b, [2.1, 1.2, .35, 3.6, 2.6, 1.6]), F = amtF(x0, s, Y[3], 3.5 * u * Y[6]), { a, W } = L, p = a / W * 100, ov = a > W, y = F.y + F.h / 2; G.F = F;
      amtS(sp, "bar", F, ov ? [[0, W, PF, PE], [W, a, UPF, COL.step]] : [[0, W, WF, COL.line], [0, a, PF, PE]]); rulS(sp, "ru", F, W, { y:Y[1], h:u * .95 * Y[6], max:Math.max(100, Math.min(L.M / W * 100, ov ? p : 100)), pin:[Y[1], F.y + F.h], marks:near0(p, 100) ? [] : [[p, `${pX(p) ? "" : "≈ "}${pT(p)}`, COL.ans]] });
      labsS(sp, "am", F, near0(a, W) ? [[W, amT(W, L.u), COL.ink]] : [[a, amT(a, L.u), PE], [W, amT(W, L.u), COL.ink]]); const close = Math.abs(a - W) * s < u * 1.4; hd(sp, "a", F.X(a), close ? F.y + F.h * .27 : y, PE); hd(sp, "W", F.X(W), close ? F.y + F.h * .73 : y, PC_.ink);
    },
    2:(sp, k, b, L) => {
      const u = G.u, [x0, w] = inset(b), A = L.A, s = w / A, Y = rows(b, [2.1, 1.2, .35, 3.6, 2.6, 3]), F = amtF(x0, s, Y[3], 3.5 * u * Y[6]), un = L.u, p = r6(L.P.reduce((a, z) => a + z, 0)), v = A * p / 100, eq = x => amX(x, un) ? "" : "≈ ", sg = [[0, A, WF, COL.line]], ins = []; let at = 0; L.P.forEach((z, i) => { sg.push([at * A / 100, (at + z) * A / 100, PC2[i % 2], PE]); ins.push([at * A / 100, (at + z) * A / 100, pT(z), "#1e3a8a"]); at += z; }); G.F = F; if(ins.length) ins[ins.length - 1][1] -= u * .95 / s;
      amtS(sp, "bar", F, sg); if(ins.length) inS(sp, "in", F, ins, { fs:u * 1.05, each:true }); rulS(sp, "ru", F, A, { y:Y[1], h:u * .95 * Y[6], pin:[Y[1], F.y + F.h], marks:p && !near0(p, 100) ? [[p, pT(p), COL.ans]] : [] }); labsS(sp, "am", F, near0(p, 100) ? [[A, amT(A, un), COL.ink]] : [[A, amT(A, un), COL.ink], [v, eq(v) + amT(v, un), COL.ans]]); hd(sp, "p", F.X(v), F.y + F.h * .5, COL.ans);
      foot(sp, b, Y[5] + u * 1.1, [tS(mT(p), PC_.ink), tS("×"), tS(vs(A, 3), COL.ink), tS(eq(v) ? "≈" : "="), tS(amT(v, un), COL.ans)]);
    },
    3:(sp, k, b, L) => {
      const A = L.A, B = A * (1 + L.p / 100), N = B * (1 + L.r / 100), un = L.u, kp = N / A * 100, sg = x => `${x >= 0 ? "+" : MINUS}${pT(Math.abs(x))}`, eq = x => amX(x, un) ? "" : "≈ ", Z = tri3(sp, b, { A, B, N, un, at:0, W:A, o1:1, o2:1, tight:1, M:A * 2.05, mark:near0(kp, 100) ? null : [kp, `${pX(kp) ? "" : "≈ "}${pT(kp)}`, COL.ans], max:200, t2:`${sg(L.p)}: ${eq(B)}${amT(B, un)}`, t2s:eq(B) + amT(B, un), t3:`${sg(L.r)}: ${eq(N)}${amT(N, un)}`, t3s:eq(N) + amT(N, un) }); G.F = Z.F1; hd(sp, "p", Z.F2.X(B), Z.F2.y + Z.h / 2, COL.step); hd(sp, "r", Z.F3.X(N), Z.F3.y + Z.h / 2, COL.ans);
    },
    4:(sp, k, b, L) => { const g = blockOf(L.k), A = L.v / L.k * 100, F = back4(sp, b, { k:L.k, g, v:L.v, A, un:L.u, wh:1, one:1, all:1, ch:0, d:0, show:true, max:200, eqn:[tS(amT(L.v, L.u), PE), tS("÷"), tS(mT(L.k), PC_.ink), tS(amX(A, L.u) ? "=" : "≈"), tS(amT(A, L.u), COL.ans)] }); G.F = F; hd(sp, "k", F.X(L.k), F.y + F.h / 2, PE); },
    5:(sp, k, b, L) => { const { a, s:sl } = L, up = sl >= a, W = L.w === "c" ? a : sl, c = Math.abs(sl - a), p = c / W * 100, Z = duo5(sp, b, { a, b:sl, W, o:1, M:L.M, hr:G.u * .7, max:Math.max(100, Math.max(a, sl) / W * 100), mt:`${pX(p) ? "" : "≈ "}${pT(p)}`, ta:`cost ${amT(a, "$")}`, lab:`sold for ${amT(sl, "$")}`, diff:c ? `${up ? "profit" : "loss"} ${amT(c, "$")}` : "" }); G.F = Z.F; hd(sp, "a", Z.F.X(a), Z.F.y + Z.h / 2, PE); hd(sp, "s", Z.D.X(sl), Z.D.y + Z.h / 2, COL.tealD); }
  };

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), prb = h => `<div class="prb">${h}</div>`, T = R.C ? R.C.t : "";
    if(K === "part") return { t:T, s:R.over ? "Compare two amounts" : "Part of what?", slot:prb(R.txt), fig:fig(440, 130, 12), note:R.C.ask };
    if(K === "mix") return { t:T, s:"Part of what?", slot:prb(R.txt), fig:fig(440, 120, 12), note:R.C.ask };
    if(K === "of") return { t:T, s:R.pc ? "A percentage of it" : R.P.k === "f" ? "A fraction of it" : "A decimal of it", slot:prb(cap(R.txt)), fig:fig(440, 150, 12), note:R.C.ask };
    if(K === "cmp") return { t:"Which is more money?", s:"Two percentages, two wholes", slot:`<span class="eqn">${pH(q.p)} of ${amH(q.A, "$")}</span> <span class="vs">or</span> <span class="eqn">${pH(q.r)} of ${amH(q.B, "$")}</span>`, fig:fig(440, 210, 11), note:"Decide before you work anything out." };
    if(K === "chg") return { t:T, s:R.up ? "Going up" : "Going down", slot:prb(R.txt), fig:fig(440, 190, 12), note:R.C.ask };
    if(K === "pch") return { t:T, s:"By what percentage?", slot:prb(R.txt), fig:fig(440, 130, 12), note:`What percentage ${R.up ? "increase" : "decrease"} is that?` };
    if(K === "two") return { t:"Two changes", s:"One after the other", slot:prb(`${amH(q.A, R.u)} goes ${dirT(q.p)}. Then it goes ${dirT(q.r)}.`), note:R.opp ? `Is it back at ${amH(q.A, R.u)}?` : `Is that the same as ${dirT(q.p + q.r)}?` };
    if(K === "rev") return { t:T, s:"Back to 100%", slot:prb(R.txt), fig:fig(440, 120, 12), note:R.C.ask };
    if(K === "gst") return { t:"GST is in the price", s:"Goods and services tax: 10%", slot:prb(R.txt), note:"How much of it is GST? What was the price before?" };
    if(K === "pl") return { t:R.up ? "Bought and sold" : "Bought and sold", s:"Percentage of what?", slot:prb(R.txt), fig:fig(440, 150, 12), note:`What is the ${R.w} as a percentage of the cost? And of the selling price?` };
    if(K === "price") return { t:"Setting a price", s:`A ${R.w}, as a percentage of the cost`, slot:prb(R.txt), note:"What does it sell for?" };
    return { t:"A profit of what?", s:"Read it carefully", slot:prb(R.txt), note:`What did ${R.what.replace(/^an? /, "the ")} cost?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const NICE = [.1, .2, .5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000];
  const stepOf = (M, vals, u) => { const L = NICE.filter(z => (z >= 1 || UN[u] && u !== "min" && u !== "c") && vals.every(v => isInt(r6(v / z)))), ok = L.filter(z => z <= M / 24); return ok.length ? ok[ok.length - 1] : L[0] || 1; };
  const topOf = m => { const p = Math.pow(10, Math.floor(Math.log10(m))), f = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(z => z * p >= m - 1e-9); return r6(f * p); };
  const pcs = L => r6(L.P.reduce((a, z) => a + z, 0)), EZ = [50, 25, 10, 5, 1];
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind, t = S.set.tab;
    if(t === 1){ const M = topOf(1.4 * Math.max(R.A, R.B)), st = stepOf(M, [R.A, R.B], R.u); return { a:R.A, W:R.B, u:R.u, M, st, a0:R.A, ch:null }; }
    if(t === 2){ const A = K === "cmp" ? q.A : R.A, p = K === "cmp" ? q.p : R.p; let r = p > 100 ? 100 : p; const P = []; if(isInt(r6(p * 2)) && p <= 100){ for(const z of EZ) while(r >= z - 1e-9){ P.push(z); r = r6(r - z); } if(r > 0) P.push(r); } else P.push(50); return { P, A, u:K === "cmp" ? "$" : R.u, st:A >= 1000 ? 100 : A >= 100 ? 20 : A >= 50 ? 10 : 5, ch:null }; }
    if(t === 3){ const c = z => clamp(Math.round(z / 5) * 5, -50, 100), p = c(K === "two" ? q.p : K === "chg" ? (R.up ? q.p : -q.p) : R.k - 100) || 20; return { A:R.A, u:R.u, p, r:K === "two" ? c(q.r) : -clamp(p, -100, 50), ch:null }; }
    if(t === 4){ const k = K === "gst" ? 110 : clamp(Math.round(R.k / 5) * 5, 5, 200), v = K === "gst" ? R.T : k === R.k ? R.v : r6(R.A * k / 100), u = R.u; return { k, v, u, st:stepOf(v * 2.4, [Math.round(v)], u), ch:null }; }
    const a = K === "pco" ? R.a1 : R.a, s = R.b, M = topOf(1.4 * Math.max(a, s)); return { a, s, M, st:stepOf(M, [a, s], "$"), w:"c", ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }

  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const eqN = (a, b) => near0(a, b), pA = L => L.a / L.W * 100, N3 = L => (1 + L.p / 100) * (1 + L.r / 100), A4 = L => L.v / L.k * 100, pc5 = L => (L.s - L.a) / L.a * 100, ps5 = L => (L.s - L.a) / L.s * 100;
  const CH = {
    1:[() => { const p = pick([10, 20, 25, 30, 40, 60, 75, 80]); return { h:`Make the part exactly <b>${p}%</b>.`, chk:L => eqN(pA(L), p) }; }, () => { const L0 = needLive(), p = pick([25, 40, 50, 60, 75, 80]); return { h:`Keep the part at ${amH(L0.a0, L0.u)}, and make it <b>${p}%</b>.`, chk:L => eqN(L.a, L0.a0) && eqN(pA(L), p) }; }, () => { const p = pick([125, 150, 200]); return { h:`Make it <b>${p}%</b> of the whole.`, chk:L => eqN(pA(L), p) }; }, () => ({ h:"Make a percentage with a third in it, such as 33⅓%.", chk:L => pX(pA(L)) && !isInt(r6(pA(L) * 100)) }), () => ({ h:"Make a percentage that ends in a half, such as 37.5%.", chk:L => isInt(r6(pA(L) * 2)) && !isInt(r6(pA(L))) })],
    2:[() => { const [t, n] = pick([[35, 2], [65, 3], [85, 3], [40, 3], [60, 2], [75, 2], [16, 3], [30, 2], [80, 3], [90, 4], [61, 3], [26, 2], [76, 3], [45, 3], [70, 3]]); return { h:`Build <b>${t}%</b> from exactly ${wN(n)} easy pieces.`, chk:L => pcs(L) === t && L.P.length === n && L.P.every(z => EZ.includes(z)) }; }, () => { const L0 = needLive(), t = pick([15, 35, 45, 60, 65, 85, 95, 5]); return { h:`Make exactly <b>${amH(L0.A * t / 100, L0.u)}</b> of the ${amH(L0.A, L0.u)}.`, chk:L => eqN(L.A * pcs(L) / 100, L0.A * t / 100) && eqN(L.A, L0.A) }; }, () => { const L0 = needLive(), t = pick([20, 25, 40, 50, 75]), v = r6(L0.A * t / 100); return { h:`Make ${amH(v, L0.u)} again, but with a different whole.`, chk:L => !eqN(L.A, L0.A) && eqN(L.A * pcs(L) / 100, v) }; }, () => ({ h:"Make three equal pieces that come to more than half.", chk:L => L.P.length === 3 && L.P.every(z => z === L.P[0]) && pcs(L) > 50 })],
    3:[() => { const [p, r] = pick([[25, -20], [-20, 25], [-50, 100], [100, -50]]); return { h:`Go <b>${dirT(p)}</b>. Then find the change that takes it back to the start.`, chk:L => L.p === p && L.r === r }; }, () => { const p = pick([10, 20, 30, 50]); return { h:`Go up and down by the <b>same</b> percentage, and lose exactly ${pT(p * p / 100)}.`, chk:L => L.p === -L.r && Math.abs(L.p) === p }; }, () => { const p = pick([10, 20, 30, 50]), t = 100 - (100 - p) * (100 - p) / 100; return { h:`Take the same percentage off twice, and lose exactly ${pT(t)}.`, chk:L => L.p === -p && L.r === -p }; }, () => ({ h:"Double it, with two rises.", chk:L => L.p > 0 && L.r > 0 && eqN(N3(L), 2) }), () => ({ h:"Go up 20% altogether, but not with 20%.", chk:L => eqN(N3(L), 1.2) && L.p !== 20 && L.r !== 20 && L.p !== 0 && L.r !== 0 }), () => ({ h:"Go up, then down by less, and still lose.", chk:L => L.p > 0 && L.r < 0 && -L.r < L.p && N3(L) < 1 - 1e-9 })],
    4:[() => { const L0 = needLive(), t = pick([40, 50, 60, 80, 100, 120, 200]); return { h:`Make 100% exactly <b>${amH(t, L0.u)}</b>, from a part that isn’t 100% or 50%.`, chk:L => eqN(A4(L), t) && L.k !== 100 && L.k !== 50 }; }, () => ({ h:"Make 100% <b>less</b> than the amount you know.", chk:L => L.k > 100 }), () => { const n = pick([4, 5, 10]); return { h:`Make 100% exactly ${wN(n)} times the amount you know.`, chk:L => eqN(L.k * n, 100) }; }, () => { const L0 = needLive(), t = pick([3, 6, 7, 8, 9, 12]); return { h:`Make 10% come to <b>${amH(t, L0.u)}</b>, with more than 20% known.`, chk:L => eqN(A4(L) / 10, t) && L.k > 20 }; }],
    5:[() => { const p = pick([25, 50, 10, 20]); return { h:`Make a profit of <b>${p}%</b> of the cost.`, chk:L => eqN(pc5(L), p) }; }, () => { const p = pick([25, 50, 20, 40]); return { h:`Make a profit of <b>${p}%</b> of the selling price.`, chk:L => eqN(ps5(L), p) }; }, () => { const p = pick([10, 20, 25, 50]); return { h:`Make a loss of <b>${p}%</b> of the cost.`, chk:L => eqN(pc5(L), -p) }; }, () => ({ h:"Make a profit that is more than 100% of the cost.", chk:L => pc5(L) > 100 + 1e-9 }), () => ({ h:"Find a profit where one percentage is exactly double the other.", chk:L => L.s > L.a && eqN(pc5(L), 2 * ps5(L)) }), () => { const L0 = needLive(); return { h:`Keep the selling price at ${amH(L0.s, "$")}, and make a loss.`, chk:L => eqN(L.s, L0.s) && L.a > L.s }; }]
  };
  const LIM = { v:L => [L.st, Math.max(400, L.v)] };
  function can(t, c){   // is there a way with these buttons?
    const L = needLive(), ok = z => c.chk(Object.assign({}, L, z)); if(t === 1){ const n = Math.round(L.M / L.st); for(let a = 1; a <= n; a++) for(let w = 1; w <= n; w++) if(ok({ a:r6(a * L.st), W:r6(w * L.st) })) return true; return false; }
    if(t === 2){ for(let A = Math.max(L.st, L.A - 6 * L.st); A <= L.A + 6 * L.st; A += L.st) for(let p = 1; p <= 100; p++) if(ok({ A, P:[p] })) return true; return /pieces/.test(c.h); }
    if(t === 3){ for(let p = -50; p <= 100; p += 5) for(let r = -60; r <= 100; r += 5) if((1 + p / 100) * (1 + r / 100) <= 2 + 1e-9 && ok({ p, r })) return true; return false; }
    if(t === 4){ for(let k = 5; k <= 200; k += 5) for(let i = -60; i <= 60; i++){ const v = r6(L.v + i * L.st); if(v > 0 && ok({ k, v })) return true; } return false; }
    const n = Math.round(L.M / L.st); for(let a = 1; a <= n; a++) for(let s = 1; s <= n; s++) if(ok({ a:r6(a * L.st), s:r6(s * L.st) })) return true; return false;
  }
  function newChal(L, t){ for(let i = 0; i < 80; i++){ const c = pick(CH[t])(); if(!c.chk(L) && !(L.ch && L.ch.h === c.h) && can(t, c)) return c; } return null; }

  const sT = (v, u) => UN[u] ? amT(v, u) : vs(v, 3), xpT = p => `${pX(p) ? "" : "≈ "}${pT(p)}`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = c && c.chk(L), chal = chalB(L, c && c.h, done);
    if(t === 1){ const p = pA(L); return `${stepr("sa", "Part", sT(L.a, L.u), L.a <= L.st + 1e-9, L.a >= L.M - 1e-9)}${stepr("sw", "Whole", sT(L.W, L.u), L.W <= L.st + 1e-9, L.W >= L.M - 1e-9)}<div class="bigN">${FR(vs(L.a), vs(L.W))} ${isInt(r6(p * 10)) && p % 100 ? `<span class="nw">= ${vs(p / 100, 3)}</span> ` : ""}<span class="nw">${pX(p) ? "=" : "≈"} ${pT(p)}</span></div>${vsay(p > 100 + 1e-9 ? "More than the whole, so more than 100%." : near0(p, 100) ? "All of it: 100%." : `The rest is ${xpT(100 - p)}.`, "ask")}${chal}`; }
    if(t === 2){ const p = pcs(L), v = L.A * p / 100; return `<div class="goL"><small>Add</small>${EZ.map(z => chip("pp", z, `${z}%`, "", p + z > 100)).join("")}</div><div class="ovBtns">${chip("pm", 1, "Take one off", "", !L.P.length)}${chip("pz", 1, "Clear", "", !L.P.length)}</div>${stepr("sA", "Whole", sT(L.A, L.u), L.A <= L.st, L.A >= 5000)}${vsay(p ? `${L.P.map(z => pT(z)).join(" + ")}${L.P.length > 1 ? ` = ${pT(p)}` : ""}<br>${amX(v, L.u) ? "" : "about "}<b>${amH(v, L.u)}</b>` : "Nothing yet. Put some pieces together.", "ask")}${chal}`; }
    if(t === 3){ const k = N3(L) * 100, s = x => `${x > 0 ? "+" : x < 0 ? MINUS : ""}${Math.abs(x)}%`; return `${stepr("sp", "First", s(L.p), L.p <= -50, L.p >= 100)}${stepr("sr", "Then", s(L.r), L.r <= -60, L.r >= maxR(L.p))}<div class="bigN"><span class="nw">${mT(100 + L.p)} × ${mT(100 + L.r)}</span> <span class="nw">= ${mT(k)}</span></div>${vsay(near0(k, 100) ? "Back at the start, exactly." : `Altogether: ${k > 100 ? "up" : "down"} ${xpT(Math.abs(k - 100))}.`, "ask")}${chal}`; }
    if(t === 4){ const A = A4(L); return `${stepr("sk", "You know", `${L.k}%`, L.k <= 5, L.k >= 200)}${stepr("sv", "That is", sT(L.v, L.u), L.v <= L.st + 1e-9, L.v >= 100000)}<div class="bigN"><small>100% ${amX(A, L.u) ? "=" : "≈"}</small> ${amH(A, L.u)}</div>${vsay(L.k === 100 ? "You know all of it already." : `1% is ${amX(L.v / L.k, L.u) ? "" : "about "}${amT(L.v / L.k, L.u)}, and 100% is 100 times that.`, "ask")}${chal}`; }
    const d = L.s - L.a, w = d > 0 ? "profit" : "loss"; return `<div class="ovBtns" style="margin-top:0">${tog("w", L.w === "c", "100% is the cost").replace('data-act="w"', 'data-act="w" data-v="c"')}${tog("w", L.w === "s", "100% is the selling price").replace('data-act="w"', 'data-act="w" data-v="s"')}</div>${stepr("ca", "Cost", amT(L.a, "$"), L.a <= L.st + 1e-9, L.a >= L.M - 1e-9)}${stepr("cs", "Sold for", amT(L.s, "$"), L.s <= L.st + 1e-9, L.s >= L.M - 1e-9)}${vsay(near0(d, 0) ? "No profit and no loss." : `A ${w} of ${amT(Math.abs(d), "$")}:<br><b>${xpT(Math.abs(pc5(L)))}</b> of the cost<br><b>${xpT(Math.abs(ps5(L)))}</b> of the selling price`, "ask")}${chal}`;
  }

  /* ---------------- hands on the board ---------------- */
  const snap = (v, st, lo, hi) => clamp(r6(Math.round(v / st) * st), lo, hi), reach = () => Math.max(27, G.u * 1.9), maxR = p => Math.min(100, Math.floor((2 / (1 + p / 100) - 1) * 20 + 1e-6) * 5);
  const nearH = p => G.hd ? Object.keys(G.hd).map(k => [k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  function handDown(p){ if(!liveOn()) return false; needLive(); const h = nearH(p); if(!h) return false; S.drag = { k:h[0], dx:G.hd[h[0]][0] - p[0] }; return true; }
  function handMove(p){
    const D = S.drag, L = needLive(), t = S.set.tab; if(!D || !G.F) return; const v = G.F.V(p[0] + D.dx);
    if(t === 1) L[D.k === "a" ? "a" : "W"] = snap(v, L.st, L.st, L.M); else if(t === 2){ const z = clamp(Math.round(v / L.A * 100), 0, 100); L.P = z ? [z] : []; }
    else if(t === 3){ if(D.k === "p"){ L.p = snap((v / L.A - 1) * 100, 5, -50, 100); L.r = Math.min(L.r, maxR(L.p)); } else L.r = snap((v / (L.A * (1 + L.p / 100)) - 1) * 100, 5, -60, maxR(L.p)); }
    else if(t === 4) L.k = snap(v, 5, 5, 200); else L[D.k] = snap(v, L.st, L.st, L.M);
  }
  function handUp(){}
  function handOver(p){ return liveOn() && nearH(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), t = S.set.tab, d = +v;
    if(act === "sa") L.a = snap(L.a + d * L.st, L.st, L.st, L.M); else if(act === "sw") L.W = snap(L.W + d * L.st, L.st, L.st, L.M);
    else if(act === "pp"){ if(pcs(L) + d <= 100) L.P = L.P.concat(d); } else if(act === "pm") L.P = L.P.slice(0, -1); else if(act === "pz") L.P = [];
    else if(act === "sA") L.A = clamp(d > 0 ? Math.floor(L.A / L.st + 1e-9) * L.st + L.st : Math.ceil(L.A / L.st - 1e-9) * L.st - L.st, L.st, 5000);
    else if(act === "sp"){ L.p = clamp(L.p + 5 * d, -50, 100); L.r = Math.min(L.r, maxR(L.p)); } else if(act === "sr") L.r = clamp(L.r + 5 * d, -60, maxR(L.p));
    else if(act === "sk") L.k = clamp(L.k + 5 * d, 5, 200); else if(act === "sv") L.v = Math.max(L.st, r6(d > 0 ? Math.floor(L.v / L.st + 1e-9) * L.st + L.st : Math.ceil(L.v / L.st - 1e-9) * L.st - L.st));
    else if(act === "ca") L.a = snap(L.a + d * L.st, L.st, L.st, L.M); else if(act === "cs") L.s = snap(L.s + d * L.st, L.st, L.st, L.M); else if(act === "w") L.w = v;
    else if(act === "chal") L.ch = newChal(L, t);
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get A4(){ return A4; },
      get AN(){ return AN; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CM2(){ return CM2; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP3(){ return CP3; },
      get CT2(){ return CT2; },
      get CT3(){ return CT3; },
      get CT4(){ return CT4; },
      get CT5(){ return CT5; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DNF(){ return DNF; },
      get DOT(){ return DOT; },
      get DRAWP(){ return DRAWP; },
      get EASY(){ return EASY; },
      get EQ(){ return EQ; },
      get EZ(){ return EZ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GSTX(){ return GSTX; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LIM(){ return LIM; },
      get LINE(){ return LINE; },
      get LIVEP(){ return LIVEP; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MX1(){ return MX1; },
      get N3(){ return N3; },
      get NB(){ return NB; },
      get NICE(){ return NICE; },
      get NQ(){ return NQ; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PC2(){ return PC2; },
      get PC3(){ return PC3; },
      get PC5(){ return PC5; },
      get PCN(){ return PCN; },
      get PC_(){ return PC_; },
      get PE(){ return PE; },
      get PF(){ return PF; },
      get PL5(){ return PL5; },
      get PN(){ return PN; },
      get PP(){ return PP; },
      get PT(){ return PT; },
      get PT1(){ return PT1; },
      get PU(){ return PU; },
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
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get T3(){ return T3; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TW(){ return TW; },
      get TW3(){ return TW3; },
      get UE(){ return UE; },
      get UN(){ return UN; },
      get UPF(){ return UPF; },
      get UW(){ return UW; },
      get VF(){ return VF; },
      get WF(){ return WF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get aN(){ return aN; },
      get about(){ return about; },
      get absR(){ return absR; },
      get amH(){ return amH; },
      get amL(){ return amL; },
      get amLT(){ return amLT; },
      get amT(){ return amT; },
      get amX(){ return amX; },
      get amXL(){ return amXL; },
      get amtF(){ return amtF; },
      get amtS(){ return amtS; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get back4(){ return back4; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get blockOf(){ return blockOf; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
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
      get dirT(){ return dirT; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get duo5(){ return duo5; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqN(){ return eqN; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get foot(){ return foot; },
      get frH(){ return frH; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hd(){ return hd; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get howP(){ return howP; },
      get idAt(){ return idAt; },
      get inS(){ return inS; },
      get inp(){ return inp; },
      get inset(){ return inset; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isnt(){ return isnt; },
      get labsS(){ return labsS; },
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
      get lnF(){ return lnF; },
      get lnP(){ return lnP; },
      get lnS(){ return lnS; },
      get lots(){ return lots; },
      get lw(){ return lw; },
      get mT(){ return mT; },
      get makeQ(){ return makeQ; },
      get maxR(){ return maxR; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixQ(){ return mixQ; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkBack(){ return mkBack; },
      get mkChg(){ return mkChg; },
      get mkOf(){ return mkOf; },
      get mkPart(){ return mkPart; },
      get mkProf(){ return mkProf; },
      get money(){ return money; },
      get mulQ(){ return mulQ; },
      get mxH(){ return mxH; },
      get near0(){ return near0; },
      get nearH(){ return nearH; },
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
      get nw(){ return nw; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pA(){ return pA; },
      get pChg(){ return pChg; },
      get pCmp(){ return pCmp; },
      get pE(){ return pE; },
      get pGst(){ return pGst; },
      get pH(){ return pH; },
      get pMix(){ return pMix; },
      get pN(){ return pN; },
      get pOf(){ return pOf; },
      get pPart(){ return pPart; },
      get pPch(){ return pPch; },
      get pPl(){ return pPl; },
      get pRev(){ return pRev; },
      get pT(){ return pT; },
      get pTwo(){ return pTwo; },
      get pX(){ return pX; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pc5(){ return pc5; },
      get pcs(){ return pcs; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planH(){ return planH; },
      get planP(){ return planP; },
      get plotAt(){ return plotAt; },
      get ps5(){ return ps5; },
      get qSig(){ return qSig; },
      get qv(){ return qv; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get reach(){ return reach; },
      get readAmt(){ return readAmt; },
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
      get rows(){ return rows; },
      get rulS(){ return rulS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sT(){ return sT; },
      get sameU(){ return sameU; },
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
      get snap(){ return snap; },
      get spreadX(){ return spreadX; },
      get stepOf(){ return stepOf; },
      get stepr(){ return stepr; },
      get stepsChg(){ return stepsChg; },
      get stepsCmp(){ return stepsCmp; },
      get stepsFor(){ return stepsFor; },
      get stepsGst(){ return stepsGst; },
      get stepsMix(){ return stepsMix; },
      get stepsOf(){ return stepsOf; },
      get stepsPart(){ return stepsPart; },
      get stepsPch(){ return stepsPch; },
      get stepsPco(){ return stepsPco; },
      get stepsPl(){ return stepsPl; },
      get stepsPrice(){ return stepsPrice; },
      get stepsRev(){ return stepsRev; },
      get stepsTwo(){ return stepsTwo; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tS(){ return tS; },
      get tabX(){ return tabX; },
      get tidy(){ return tidy; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topOf(){ return topOf; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tri3(){ return tri3; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uW(){ return uW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get wrongs(){ return wrongs; },
      get xpT(){ return xpT; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WB = ENG.wb, HM = ENG.hm, MXE = ENG.mx, EOE = ENG.eo, PW = ENG.pw;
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
  } catch(e){ if(window.__PCQ_DEBUG__) console.error(e); out = ""; }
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, keys:o.keys || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
const FX = WB || HM || MXE || EOE || PW;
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
const cdH = z => z.k === "t" ? z.t : nmH(z);
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].q.v - s.L[b].q.v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(plainT(cdH(s.L[i])))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${cdH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${cdH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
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
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(`${cdH(sq[k - 1])} isn’t less than ${cdH(sq[k])}.`); }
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
   PERCENTAGES: what the papers share. The numbers, the units and the
   words are those of the teaching tool 100% of What? (ENG.pw).
   ===================================================================== */
const { PT1, MX1, CT2, CT3, CP3, CT4, CT5, GSTX, PL5, PC5, UN, uW, amH, amT, amX, amL, sameU, pT, pH, pE, pX, mT, planP, spreadX, aN, AN } = PW;
VIEW.pw = "100% of What?";
const TABQ = { part:1, mix:1, of:2, cmp:2, chg:3, pch:3, two:3, rev:4, gst:4, pl:5, price:5, pco:5 };
const pwR = q => PW.derive(Object.assign({ l:"sweet", tab:TABQ[q.kind] }, q));
const pwLev = (t, level, ok) => { for(let i = 0; i < 3000; i++){ const q = PW.atLev(t, LVE[level] || level, 1); if(!ok || ok(q, pwR(q))) return q; } return null; };
const pwQ = (q, o) => mqOf("pw", Object.assign({ l:"sweet", tab:TABQ[q.kind] }, q), Object.assign({ view:VIEW.pw }, o));
const n_ = h => `<span class="nw">${h}</span>`, cnt = u => !!u && !UN[u], own1 = (L, ok) => { for(let i = 0; i < 600; i++){ const x = pick(L); if(!ok || ok(x)) return x; } return null; };
/* an amount to type. Not whole cents: to 2 decimal places */
const amF = (v, u, L, o) => { const ex = amX(v, u); return Fn(ex ? r6(v) : rd(v, 2), Object.assign({ al:"The answer" }, u && u !== "$" ? { unit:u } : {}, ex ? {} : { dp:2 }, o || {}), (L || []).filter(z => z && isFinite(z[0]) && z[0] > 0 && z[1])); };
const PRE$ = { pre:() => "$" }, rowA = (lab, v, u, L, o) => rowF(lab, amF(v, u, L, o), u === "$" ? PRE$ : {}), tplA = (u, a, z) => `${a || ""}${u === "$" ? "$" : ""}@0@${z || ""}`;
/* a percentage to type. 0.35 for 35% is a nudge, which is free */
const pcF = (p, L, o) => { const ex = isInt(r6(p * 100)), one = isInt(r6(p * 10)), nu = p > 1 ? [{ x:r6(p / 100), msg:"That is the decimal. Write it as a percentage: how many out of 100?" }] : []; return Fn(ex ? r6(p) : rd(p, 1), Object.assign({ al:"The percentage", unit:"%", nudges:nu }, ex && (one || !(o || {}).dp) ? {} : { dp:1 }, o || {}), (L || []).filter(z => z && isFinite(z[0]) && z[0] > 0 && z[1] && Math.abs(z[0] - p / 100) > 1e-9)); };
const rowPc = (lab, p, L, o) => rowF(lab, pcF(p, L, o));
/* the tool's own question at one of its steps, as a choice here */
const askOf = (q, id, set) => toolSteps("pw", Object.assign({ l:"sweet", tab:TABQ[q.kind] }, q), set).get(id);
const cleanA = h => String(h).replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase());

/* ---------- how it is worked out, in words ---------- */
/* p% of A, from easy percentages */
function howOf(p, A, u){
  const e = z => amL(A * z / 100, u), V = amH(A * p / 100, u), eq = amX(A * p / 100, u) ? "=" : "≈";
  if(p === 50) return `50% is half: ${n_(`${vs(A)} ÷ 2`)} ${eq} ${V}.`; if([25, 20, 10, 1].includes(p)) return `${vs(100 / p)} lots of ${p}% make 100%, so ${p}% is ${n_(`${vs(A)} ÷ ${vs(100 / p)}`)} ${eq} ${V}.`;
  if(p === 75) return `25% is ${e(25)}, and 75% is 3 lots of that: ${V}.`; if(p === 5) return `10% is ${e(10)}, and 5% is half of that: ${V}.`; if(p === 2.5) return `10% is ${e(10)}, 5% is half of that, and 2.5% is half again: ${V}.`; if(p === .5) return `1% is ${e(1)}, and 0.5% is half of that: ${V}.`;
  const L = planP(p); if(Math.abs(L.reduce((s, z) => s + z[0] * z[1], 0) - p) > 1e-6 || L.length > 3) return `1% is ${e(1)}, and ${pT(p)} is ${vs(p, 2)} lots of that: ${V}.`;
  const say = ([b, n], i) => b === 10 ? n === 1 ? `10% is ${e(10)}` : `10% is ${e(10)}, so ${n * 10}% is ${e(10 * n)}` : b === 5 ? `5% is half of 10%: ${e(5)}` : b === 2.5 ? `2.5% is half of 5%: ${e(2.5)}` : b === 1 ? n === 1 ? `1% is ${e(1)}` : `1% is ${e(1)}, so ${n}% is ${e(n)}` : b === .5 ? `0.5% is ${e(.5)}` : `100% is ${amH(A, u)}`;
  return `${L.map(say).join(". ")}. ${L.length > 1 ? `Together that is ${V}.` : ""}`.trim();
}
/* with the calculator: a ÷ b × 100, rounded */
const CALP = (a, b) => isInt(r6(a / b * 1000)) ? `${n_(`${vs(a)} ÷ ${vs(b)} × 100`)} = ${vs(a / b * 100)}, which is ${n_(vs(a / b * 100) + "%")}` : `${n_(`${vs(a)} ÷ ${vs(b)} × 100`)} ≈ ${rd(a / b * 100, 1).toFixed(1)}, which is about ${n_(rd(a / b * 100, 1).toFixed(1) + "%")}`;
/* a out of b as a percentage */
function howPc(a, b){
  const r = rat(Math.round(a * 1000), Math.round(b * 1000)), p = a / b * 100, f = FR(vs(a), vs(b)), e = pX(p) ? "=" : "≈"; if(!(isInt(a) && isInt(b)) || 100 % r.d) { const d = a / b; return `${n_(`${vs(a)} ÷ ${vs(b)}`)} ${isInt(r6(d * 1e4)) ? `= ${vs(d, 4)}` : `= ${vs(Math.floor(d * 1e4) / 1e4, 4)}…`}, and × 100 gives ${isInt(r6(p * 100)) ? pH(p) : `about ${pH(rd(p, 1))}`}.`; }
  if(r.d === 1) return `${f} = ${vs(r.n)}, which is ${pH(p)}.`; if(b === 100) return `${f} is ${pH(p)}.`; if(100 % b === 0) return `${f} = ${FR(a * 100 / b, 100)} = ${pH(p)}.`; return `${f}${r.n === a ? "" : ` = ${FR(r.n, r.d)}`}${r.d === 100 ? "" : ` = ${FR(r.n * 100 / r.d, 100)}`} ${e} ${pH(p)}.`;
}

/* =====================================================================
   THE PICTURE: bars of an amount, one under the other, on one scale, and
   a percentage ruler with its 100% at the end of the whole.
     B   [{ segs:[[from, to, fill, edge, "d" dashed | "h" hatched]], cuts:[size, up to], in:[[from, to, words, colour]], at:[[value, words, colour]], name }]
     o   { max: the amount at the right-hand end, rul:{ W: the amount that is 100%, max: up to which percentage, marks:[[p, words, colour]], nums, bare: no numbers }, h, W }
   ===================================================================== */
const PF_ = { p:["#93c5fd", "#1d4ed8"], w:["#eff6ff", "#334155"], u:["#fed7aa", "#c2410c"], d:["#fce7f3", "#be185d"], g:["#fde68a", "#b45309"], ok:["#bbf7d0", "#15803d"], bad:["#fecaca", "#dc2626"], n:["#fff", "#94a3b8"] }, PINK = "#be185d", VIO = "#6d28d9";
let HATN = 0;
function pctG(B, o){
  const W = o.W || 460, x0 = o.x0 || 12, x1 = W - (o.r || 14), X = v => x0 + v / o.max * (x1 - x0), V = x => (x - x0) / (x1 - x0) * o.max, h = o.h || (B.length > 1 ? 38 : 50), row = []; let y = 5, s = "";
  const pill = (cx, yy, t, c, solid) => { const w = chW(t, 15) + 13; return `<rect x="${f1n(cx - w / 2)}" y="${f1n(yy - 16)}" width="${f1n(w)}" height="21" rx="6.5" fill="${solid ? c : "#fff"}" stroke="${c}" stroke-width="1.8"/>` + txG(cx, yy, t, 15, solid ? "#fff" : c, "middle", "ui"); };
  let pin = null;
  if(o.rul){
    const R = o.rul, top = R.max || 100, XP = p => X(R.W * p / 100), px = XP(10) - XP(0), ry = y + 25, M = (R.no100 ? [] : [[100, "100%", VIO, 1]]).concat(R.marks || []).map(m => ({ m, w:chW(m[1], 15) + 15 })).sort((a, b) => a.m[0] - b.m[0]), c = spreadX(M.map(a => [XP(a.m[0]), a.w]), 1, W - 1, 4), used = M.map((a, i) => [c[i] - a.w / 2, c[i] + a.w / 2]);
    s += `<rect x="${f1n(XP(0))}" y="${f1n(ry)}" width="${f1n(XP(Math.min(100, top)) - XP(0))}" height="12" rx="2.5" fill="#ede9fe" stroke="${VIO}" stroke-width="1.6"/>`; if(top > 100) s += `<rect x="${f1n(XP(100))}" y="${f1n(ry)}" width="${f1n(XP(top) - XP(100))}" height="12" rx="2.5" fill="#faf5ff" stroke="${VIO}" stroke-width="1.4" stroke-dasharray="5 4"/>`;
    for(let p = R.tick || 10; p < top - 1e-6; p += R.tick || 10) s += `<line x1="${f1n(XP(p))}" x2="${f1n(XP(p))}" y1="${f1n(ry)}" y2="${f1n(ry + (p % 50 ? 6 : 9))}" stroke="${VIO}" stroke-width="1.4"/>`;
    M.forEach((a, i) => { const xx = XP(a.m[0]); s += `<path d="M${f1n(xx)} ${f1n(ry + 6)}V${f1n(ry - 1)}L${f1n(c[i])} ${f1n(ry - 4)}" fill="none" stroke="${a.m[2]}" stroke-width="2.2"/>` + pill(c[i], ry - 9, a.m[1], a.m[2], a.m[3]); });
    const ev = R.every || [10, 20, 25, 50].find(z => px * z / 10 >= chW("100%", 12.5) + (top >= 200 ? 14 : 8)) || 50; if(!R.bare) for(let p = 0; p <= top + 1e-6; p += ev){ const t = p + "%", w = chW(t, 12.5) + 8, cx = clamp(XP(p), w / 2 - 2, W - w / 2 + 2); if(used.some(z => Math.min(z[1], cx + w / 2) > Math.max(z[0], cx - w / 2))) continue; used.push([cx - w / 2, cx + w / 2]); s += txG(cx, ry - 6, t, 12.5, "#7c3aed", "middle", "ui"); }
    pin = [XP(100), ry + 12]; y = ry + 12 + 7;
  }
  B.forEach((b, i) => {
    if(b.name && o.side) s += txG(x0 - 8, y + h / 2 + 5, b.name, 14, COLF.mut, "end", "ui"); else if(b.name) { s += txG(x0, y + 13, b.name, 14, COLF.mut, "start", "ui"); y += 19; }
    row.push(y); b.segs.forEach(([a, z, k, st]) => { const w = X(z) - X(a), f = PF_[k]; if(w < .5) return; s += `<rect x="${f1n(X(a))}" y="${f1n(y)}" width="${f1n(w)}" height="${h}" fill="${f[0]}" stroke="${f[1]}" stroke-width="2.1"${st ? ` stroke-dasharray="7 5"` : ""}/>`;
      if(st === "h"){ const id = "hz" + (++HATN); s += `<clipPath id="${id}"><rect x="${f1n(X(a))}" y="${f1n(y)}" width="${f1n(w)}" height="${h}"/></clipPath><g clip-path="url(#${id})">`; for(let q = X(a) - h; q < X(z); q += 10) s += `<line x1="${f1n(q)}" y1="${f1n(y + h)}" x2="${f1n(q + h)}" y2="${f1n(y)}" stroke="${f[1]}" stroke-width="1.2" opacity=".45"/>`; s += "</g>"; } });
    if(b.cuts){ const [z, to, from] = b.cuts; for(let v = (from || 0) + z; v < to - z * .01; v += z) s += `<line x1="${f1n(X(v))}" x2="${f1n(X(v))}" y1="${f1n(y)}" y2="${f1n(y + h)}" stroke="#475569" stroke-width="1.3"/>`; }
    (b.in || []).forEach(([a, z, t, c]) => { const w = (X(z) - X(a)) * .92, fs = Math.min(15.5, w / Math.max(.01, chW(t, 1))); if(fs >= 9.5) s += txG((X(a) + X(z)) / 2, y + h / 2 + fs * .36, t, fs, c || COLF.ink, "middle", "ui"); });
    if(pin && b.pin !== false) s += `<line x1="${f1n(pin[0])}" x2="${f1n(pin[0])}" y1="${f1n(pin[1])}" y2="${f1n(y + h)}" stroke="${VIO}" stroke-width="2" stroke-dasharray="5 4"/>`;
    y += h; const L = (b.at || []).slice().sort((p, q) => p[0] - q[0]); if(L.length){ const c = spreadX(L.map(z => [X(z[0]), chW(z[1], 17) + 2]), 1, W - 1, 8); L.forEach((z, j) => { s += `<path d="M${f1n(X(z[0]))} ${f1n(y)}v5L${f1n(c[j])} ${f1n(y + 9)}" fill="none" stroke="${z[2] || COLF.line}" stroke-width="1.8"/>` + txG(c[j], y + 24, z[1], 17, z[2] || COLF.ink, "middle", "ui"); }); y += 28; }
    y += i < B.length - 1 ? 9 : 5;
  });
  return { s, W, H:y, X, V, row, h };
}
const pctP = (B, o) => { const g = pctG(B, o); return svgQ(g.W, g.H, g.s, "pctP", o.aria || "A bar with a percentage ruler"); };
/* p% of A, with the part shaded. o: cuts: every how many per cent; q: which number is asked for: "v" the part, "p" the percentage, "" none */
const ofP = (p, A, u, o) => { o = o || {}; const v = A * p / 100, m = Math.max(100, p); return pctP([{ segs:[[0, A, "w"]].concat([[0, Math.min(v, A), "p"]], v > A ? [[A, v, "u"]] : []), cuts:o.cuts ? [A * o.cuts / 100, Math.max(A, v)] : null, at:[[v, o.q === "v" ? "?" : amT(v, u), o.q === "v" ? PINK : COLF.a], [A, amT(A, u)]] }], { max:A * m / 100, rul:o.noR ? null : { W:A, max:m, marks:[[p, o.q === "p" ? "?" : pT(p), o.q === "p" ? PINK : COLF.a]] }, aria:o.aria || `A bar for ${amT(A, u)}, with part of it shaded` }); };
/* before and now. q: "n" the new amount, "c" the change, "p" the percentage */
function chgP(A, N, u, o){
  o = o || {}; const up = N > A, lo = Math.min(A, N), hi = Math.max(A, N), k = N / A * 100, d = Math.abs(k - 100), cc = up ? COLF.b : PINK, c = `${up ? "+" : MINUS}${o.q === "c" || o.q === "n" || o.hc ? "?" : amT(Math.abs(N - A), u)}`;
  return pctP([{ segs:[[0, A, "p"]], cuts:o.cuts ? [A * o.cuts / 100, A] : null, in:o.cuts ? null : [[0, A, `before: ${o.hid === "A" ? "?" : amT(A, u)}`, "#1e3a8a"]], name:o.cuts ? `before: ${amT(A, u)}` : null }, { segs:up ? [[0, A, "p"], [A, N, "u"]] : [[0, N, "p"], [N, A, "d", "h"]], in:[[lo, hi, c, cc], [0, lo, "now", "#1e3a8a"]], at:[[N, o.q === "n" || o.q === "c" ? "?" : amT(N, u), o.q === "n" || o.q === "c" ? PINK : COLF.ink]] }], { max:hi, rul:{ W:A, max:up ? k : 100, marks:[[(100 + k) / 2, o.q === "p" ? "?" : `${up ? "+" : MINUS}${pT(d)}`, o.q === "p" ? PINK : cc]] }, aria:"Two bars: before, and now" });
}
/* the known part, and the whole that isn’t known. g: the size of the equal parts */
function backP(k, v, u, o){
  o = o || {}; const up = k > 100, ch = !!o.ch, m = Math.max(100, k); return pctP([{ segs:up ? [[0, 100, "p"], [100, k, "u"]] : [[0, k, "p"], [k, 100, ch ? "d" : "n", ch ? "h" : "d"]], cuts:o.g ? [o.g, m] : null, at:[[k, amT(v, u), COLF.a], [100, "?", PINK]] }], { max:m, rul:{ W:100, max:m, marks:[[k, o.hidK ? "?" : pT(k), o.hidK ? PINK : up ? COLF.b : COLF.a]] }, aria:`A bar. ${o.hidK ? "Part" : pT(k)} of it is ${amT(v, u)}` });
}
/* the price with GST, as 11 equal parts */
const gstP = (T, o) => { o = o || {}; return pctP([{ segs:[[0, 100, "p"], [100, 110, "g"]], cuts:[10, 110], at:[[110, o.t || amT(T, "$"), COLF.ink]].concat(o.b ? [[100, o.b, o.b === "?" ? PINK : COLF.a]] : []), in:o.g ? [[100, 110, o.g, "#92400e"]] : null }], { max:110, rul:{ W:100, max:110, marks:[[110, o.hidK ? "?" : "110%", o.hidK ? PINK : COLF.b]], nums:null, every:50 }, aria:"The price with GST, cut into 11 equal parts" }); };
/* what it cost, and what it sold for */
function plP(a, b, o){ o = o || {}; const up = b > a, lo = Math.min(a, b), hi = Math.max(a, b), c = Math.abs(b - a); return pctP([{ segs:[[0, a, "p"]], in:[[0, a, `cost ${o.hid === "a" ? "?" : amT(a, "$")}`, "#1e3a8a"]] }, { segs:up ? [[0, a, "p"], [a, b, "ok"]] : [[0, b, "p"], [b, a, "d", "h"]], in:[[0, lo, up ? "covers the cost" : `sold for ${o.hid === "b" ? "?" : amT(b, "$")}`, "#1e3a8a"], [lo, hi, o.q === "c" || o.hid ? "?" : `${up ? "profit" : "loss"} ${amT(c, "$")}`, up ? "#166534" : PINK]], at:up ? [[b, `sold for ${o.hid === "b" ? "?" : amT(b, "$")}`, "#0f766e"]] : null }], { max:hi, h:40, rul:o.of ? { W:o.of === "s" ? b : a, max:Math.max(100, hi / (o.of === "s" ? b : a) * 100), marks:o.p === false ? [] : [[(lo + hi) / 2 / (o.of === "s" ? b : a) * 100, "?", PINK]] } : null, aria:`It cost ${amT(a, "$")} and sold for ${amT(b, "$")}` }); }
/* a receipt. L: [words, amount or "?", bold] */
function recQ(L, title){ const W = 300, rh = 31; let y = 40, s = `<path d="M6 6H${W - 6}V${y + L.length * rh + 14}l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7H6z" fill="#fff" stroke="#94a3b8" stroke-width="1.8" stroke-linejoin="round"/>` + txG(W / 2, 28, title || "Receipt", 15, COLF.mut, "middle", "ui"); L.forEach(([a, b, bold]) => { if(bold) s += `<line x1="20" x2="${W - 20}" y1="${y + 3}" y2="${y + 3}" stroke="#475569" stroke-width="1.6"/>`; s += txG(22, y + 23, a, bold ? 16.5 : 15.5, bold ? COLF.ink : COLF.mut, "start", "ui"); if(b === "?") s += `<rect x="${W - 82}" y="${y + 6}" width="60" height="23" rx="6" fill="#fdf2f8" stroke="${PINK}" stroke-width="2"/>` + txG(W - 52, y + 23, "?", 17, PINK, "middle", "ui"); else s += txG(W - 22, y + 23, b, bold ? 18 : 17, COLF.ink, "end"); y += rh; }); return svgQ(W, y + 16, s, "recP", "A receipt: " + L.map(z => `${z[0]} ${z[1]}`).join(", ")); }
const $2 = v => `$${v.toFixed(2)}`;

/* =====================================================================
   AN ANSWER THAT IS DRAGGED (end): the end of a bar, to where it goes.
   z: { mk(v, st) → [bars, how] for pctG, with v where the end is, i: which bar, max, v0, sol, tol, snap, step, chk(v) → a message, say }
   What is dragged is never saved.
   ===================================================================== */
const ENDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "end", Object.assign({ why:o.why, i:0, v:null, tol:1e-6, snap:0, step:1 }, z))); it.calc = false; return it; };
const endV = s => isDone(s) && !s.last ? s.sol : s.v == null ? s.v0 : s.v;
function endG(s){
  const done = isDone(s), st = done ? "ok" : s.mk0 ? "bad" : "open", v = endV(s), g = pctG(...s.mk(v, st)), c = done ? COLF.ok : st === "bad" ? COLF.bad : COLF.a, x = g.X(v * s.u), y = g.row[s.i]; s.g = g;
  return g.s + (done ? "" : `<g class="bdH" data-h="0" tabindex="0" role="slider" aria-label="The end of the bar. Use the arrow keys." aria-valuenow="${Math.round(v)}"><rect x="${f1n(x - 4)}" y="${f1n(y - 5)}" width="8" height="${g.h + 10}" rx="4" fill="${c}"/><circle cx="${f1n(x)}" cy="${f1n(y + g.h / 2)}" r="13" fill="${c}" stroke="#fff" stroke-width="3"/><path d="M${f1n(x - 3)} ${f1n(y + g.h / 2 - 5)}l-5 5l5 5M${f1n(x + 3)} ${f1n(y + g.h / 2 - 5)}l5 5l-5 5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`);
}
function endHTML(it, s){ const done = isDone(s), h = endG(s), g = s.g; return `<div class="plotQ bdQ m-end${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="endS" viewBox="0 0 ${g.W} ${f1n(g.H)}" role="group" aria-label="A bar. Drag its end, or use the arrow keys."><g id="endG">${h}</g>${done ? "" : `<rect id="endHit" width="${g.W}" height="${f1n(g.H)}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${s.v == null ? s.say || "Drag the end of the bar." : "Drag it again to change it."}</span></div>`}</div>`; }
function bindEnd(s){
  const svg = $("endS"), G1 = $("endG"); let D = null;
  const draw = f => { G1.innerHTML = endG(s); $("bdM").textContent = "Drag it again to change it."; if(f){ const e = G1.querySelector("[data-h]"); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.g.W, r.height / s.g.H); return [(e.clientX - r.left - (r.width - s.g.W * z) / 2) / z, (e.clientY - r.top - (r.height - s.g.H * z) / 2) / z]; };
  const near = p => { const y = s.g.row[s.i]; return p[1] > y - 22 && p[1] < y + s.g.h + 22 && p[0] > -4 && p[0] < s.g.W + 4; };
  const set = x => { let v = clamp(s.g.V(x) / s.u, s.min || 0, s.max); if(s.snap) v = Math.round(v / s.snap) * s.snap; v = r6(clamp(v, s.min || 0, s.max)); if(v !== s.v){ s.v = v; s.mk0 = 0; draw(); } };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); if(!near(p)) return; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} const x = s.g.X(endV(s) * s.u); D = { dx:Math.abs(p[0] - x) < 22 ? x - p[0] : 0 }; svg.classList.add("drag"); if(!D.dx) set(p[0]); });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = near(p) ? "grab" : ""; return; } set(p[0] + D.dx); });
  const up = () => { D = null; svg.classList.remove("drag"); }; svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && near(at(e.touches[0]))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const d = { ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1 }[e.key]; if(!d) return; e.preventDefault(); const z = s.snap || s.step; s.v = r6(clamp(endV(s) + d * z, s.min || 0, s.max)); s.mk0 = 0; draw(true); });
}
function markEnd(it, s){
  if(s.v == null) return { invalid:"Drag the end of the bar first." }; if(Math.abs(s.v - s.sol) <= s.tol + 1e-9) return { ok:true };
  s.mk0 = 1; const m = s.chk ? s.chk(s.v) : ""; return { ok:false, fix:`${m ? m + " " : ""}${s.why()}` };
}
/* a number that is close to it, for a message: “about 40%” */
const abP = v => `${vs(Math.round(v))}%`;
/* =====================================================================
   GST, PROFIT AND LOSS (gp) — GST is 10% added on, so a price with GST
   is 11 parts of 10%; a profit or a loss as a percentage of the cost, or
   of the selling price; setting a price; what is the percentage of?
   From tabs 4 and 5 of 100% of What? NESA dot points 36 and 40.
   ===================================================================== */
const plOf = L => { const z = pick(L); return { kind:"pl", c:rnd(0, 5), a:z[0], b:z[1] }; };
const GTH = [["backpack", 0], ["haircut", 0], ["pair of shoes", 0], ["taxi ride", 0], ["football", 0], ["phone case", 0], ["desk lamp", 0], ["school bag", 0]].map(z => z[0]);
const slipPl = (c, a, b, sell) => sell ? [[c / a * 100, `That is out of $${vs(a)}, the cost. The question asks about the selling price.`], [c, `That is the dollars. What percentage of $${vs(b)} is it?`], [a / b * 100, "That is the cost as a percentage of the selling price."], [b / a * 100, "That is the selling price as a percentage of the cost."]] : [[c / b * 100, `That is out of $${vs(b)}, the selling price. The question asks about the cost.`], [c, `That is the dollars. What percentage of $${vs(a)} is it?`], [b / a * 100, "That is the selling price as a percentage of the cost. How much of it is the change?"], [a / b * 100, "That is the cost as a percentage of the selling price."]];
const rcp = (A, h, t) => recQ([["Before GST", h === "A" ? "?" : $2(A)], ["GST (10%)", h === "A" || h === "g" ? "?" : $2(A / 10)], ["Total", h === "T" || t ? "?" : $2(A * 1.1), 1]]);

/* ---------- Sweet ---------- */
function gpAdd(level){
  const A = pick(level === "sweet" ? [20, 40, 60, 80, 50, 90, 120, 70] : level === "mild" ? [85, 45, 12, 36, 64, 125, 98, 150] : [28.5, 47.3, 119.9, 64.2, 235.6]), T = r6(A * 1.1), x = pick(GTH);
  return FORMQ({ cat:"gp-gst", key:"add", calc:level === "medium", keys:`${A}*1.1=`, q:`A ${x} costs ${amT(A, "$")} before GST. GST adds 10%.`, pic:recQ([["Before GST", $2(A)], ["GST (10%)", "?"], ["Total", "?", 1]]), why:() => `GST: ${n_(`${amT(A, "$")} ÷ 10`)} = ${amH(A / 10, "$")}. Total: ${n_(`${amT(A, "$")} + ${amT(A / 10, "$")}`)} = ${amH(T, "$")}. In one step: ${n_(`${vs(A)} × 1.1`)}.` },
    [rowA("The GST", A / 10, "$", [[10, `10% isn’t $10. It is 10% <b>of</b> ${amT(A, "$")}.`], [A / 100, "That is 1%."], [A / 11, "÷ 11 works when the price has GST in it already."], [T, "That is the total."]]), rowA("The total", T, "$", [[A + 10, "10% isn’t $10 here."], [A * .9, "GST is added on, so the total is more."], [A + A / 100, "That adds 1%."]])]);
}
function gpSort(level){
  const mk = k => { const a = pick(level === "sweet" ? [20, 40, 50, 60, 80] : [35, 48, 65, 72, 90]), d = pick([5, 10, 15, 8, 12]); return k === "p" ? [a, a + d] : k === "l" ? [a, a - d] : [a, a]; }, seen = new Set(), K = shuffle(["p", "p", "l", "l", "n"]).map(k => { let z; do z = mk(k); while(seen.has(String(z.slice().sort((x, y) => x - y)))); seen.add(String(z.slice().sort((x, y) => x - y))); return [z, k]; });
  return SORTQ({ cat:"gp-pl", key:"sort", keep:true, q:"Is each one a profit, a loss or neither?", nudge:"Did more money come in than it cost?", why:() => "It is a profit when it sells for more than it cost, and a loss when it sells for less." }, K.map(([[a, b], k], i) => [i % 2 ? `Sold for $${b}, bought for $${a}` : `Bought for $${a}, sold for $${b}`, k]), [["p", "Profit"], ["l", "Loss"], ["n", "Neither"]]);
}
/* out of the cost */
function gpCost(level){
  const q = plOf(PL5F(level, (a, b) => isInt(r6(Math.abs(b - a) / a * 1000)))), R = pwR(q), { a, b } = q, c = R.c, S = slipPl(c, a, b, false), pic = plP(a, b, { of:"c", q:level === "sweet" ? "" : "c" }), hw = `The ${R.w} is ${R.cH}. The cost is 100%, and it is ${R.aH}. ${howPc(c, a)}`;
  if(level === "sweet") return NUMQ({ cat:"gp-cost", key:"cost" + R.up, q:`${R.txt} What is the ${R.w} as a percentage of the <b>cost</b>?`, pic, ...pwQ(q, { start:"pr", stop:"pr", help:["pr"], land:"cost" }), same:false, calc:false, why:() => hw }, [pcF(R.p, S)], "@0@");
  return FORMQ({ cat:"gp-cost", key:"cost" + R.up, q:R.txt, pic, ...pwQ(q, { after:true, land:"cost" }), same:false, calc:false, why:() => hw }, [rowOrd("It is", [["a profit", "Compare the two prices."], ["a loss", "Compare the two prices."]], R.up ? 0 : 1), rowA("How much?", c, "$", [[a, "That is the cost."], [b, "That is all the money that came in. It cost something first."], [a + b, "Take one from the other."]]), rowPc("As a percentage of the <b>cost</b>", R.p, S)]);
}
const PL5F = (level, ok) => { const L = PL5[level === "sweet" ? "sweet" : level === "mild" ? "mild" : "med"].filter(z => ok(z[0], z[1])); return L; };
/* 11 parts of 10% */
function gpEleven(level){
  const T = pick([110, 220, 330, 55, 440, 22, 33, 44, 66, 88]), g = T / 11, x = pick(GTH);
  return FORMQ({ cat:"gp-gstb", key:"eleven", q:`A ${x} costs ${amT(T, "$")} with GST. The bar is cut into parts of 10%, and the yellow part is the GST. How much is each one?`, pic:gstP(T, { b:"?" }), ...pwQ({ kind:"gst", T, c:0 }, { after:true, land:"bef" }), same:false, calc:false, why:() => `There are 11 equal parts, so each one is ${n_(`${amT(T, "$")} ÷ 11`)} = ${amH(g, "$")}. That is the GST. The other 10 parts are ${amH(T - g, "$")}, the price before GST.` },
    [rowA("The GST (1 part)", g, "$", [[T / 10, "Count the parts in the bar. There are 11, not 10."], [10, "10% isn’t $10 here."], [T - g, "That is the other 10 parts."]]), rowA("The price before GST (10 parts)", T - g, "$", [[T * .9, `That takes 10% off ${amT(T, "$")}. Take off the yellow part.`], [T + g, "It is less before the GST is added."]])]);
}
/* a price to sell it for */
function gpSet(level){
  const up = level === "sweet" || Math.random() < .65, p = pick(level === "sweet" ? [50, 25, 20, 10, 100] : level === "mild" ? [30, 40, 60, 75, 20, 15] : [35, 45, 65, 12, 85]), A = own1(level === "sweet" ? [20, 40, 60, 80] : [40, 60, 80, 120, 200, 160], a => isInt(a * p / 100)), q = { kind:"price", c:rnd(0, 5), A, p:up ? p : -p }, R = pwR(q);
  return FORMQ({ cat:"gp-set", key:"set" + up, q:R.txt, pic:plP(A, R.b, { hid:"b", of:"c", p:false }), ...pwQ(q, { after:true, land:"sell" }), same:false, calc:level === "medium", why:() => `The cost is 100%. ${howOf(p, A, "$")} ${up ? "A profit is added" : "A loss comes off"}: ${n_(`$${A} ${up ? "+" : MINUS} ${amT(R.c, "$")}`)} = ${R.bH}. In one step: ${n_(`${A} × ${mT(R.k)}`)}.` },
    [rowA(`The ${R.w}`, R.c, "$", [[p, `${pT(p)} isn’t $${p}. It is ${pT(p)} <b>of</b> $${A}.`], [R.b, "That is the selling price."], p === 100 ? null : [A / p, `How many lots of ${pT(p)} make 100%?`]]), rowA("The selling price", R.b, "$", [[R.c, `That is only the ${R.w}.`], [up ? A - R.c : A + R.c, up ? "A profit means it sells for more than it cost." : "A loss means it sells for less than it cost."], [up ? A + p : A - p, `${pT(p)} isn’t $${p} here.`]])]);
}
/* what is 100%? */
function gpWhole(level){
  const k = level === "sweet" ? pick(["gst", "price"]) : pick(["gst", "price", "gst"]), q = k === "gst" ? { kind:"gst", T:pick([110, 220, 55, 330, 88]), c:rnd(0, 5) } : { kind:"price", c:rnd(0, 5), A:pick([40, 60, 80, 120]), p:pick([20, 30, 25, -10, 50]) }, R = pwR(q), s = askOf(q, "whole");
  return fromAsk({ cat:"gp-what", key:"whole" + k, q:k === "gst" ? `${R.txt} How much of the price is GST?<br><b>First: what is 100% here?</b>` : `${R.txt} What is the selling price?<br><b>First: what is 100% here?</b>`, ...pwQ(q, { after:true, land:k === "gst" ? "bef" : "sell" }), why:() => k === "gst" ? `GST is 10% of the price before GST. That is 100%, so ${R.TH} is 110%.` : `It is a percentage of the cost, so the cost, ${R.aH}, is 100%.` }, s);
}
/* which bar shows the GST? */
function gpPicQ(level){
  const T = pick([110, 220, 55]), A = T / 1.1, t = amT(T, "$"), B = (segs, cuts, max, a) => pctP([{ segs, cuts, at:[[max, t]] }], { W:440, x0:44, max:112, h:34, aria:a }), o = [[B([[0, 100, "p"], [100, 110, "g"]], [10, 110], 110, "10 blue parts and 1 yellow part"), null, "10 blue parts and 1 yellow part"], [B([[0, 99, "p"], [99, 110, "g"]], [11, 110], 110, "9 blue parts and 1 yellow part"), `There the GST is a tenth of ${t}. But GST is a tenth of the price <b>before</b> it was added.`, "9 blue parts and 1 yellow part"], [B([[0, 55, "p"], [55, 110, "g"]], [55, 110], 110, "one blue part and one yellow part"), "There the GST is as much as the price. That is 100%, not 10%.", "1 blue part and 1 yellow part"]];
  return MC({ cat:"gp-gstb", key:"pic", gph:true, q:`A price is <b>${t}</b> with GST. Which bar shows the price before (blue) and the GST (yellow)?`, opts:o.map(z => ({ svg:z[0], name:z[2] })), whys:o.map(z => z[1]), why:() => `Before GST it is 100%, which is 10 parts of 10%. GST is 1 more part of the same size. So ${t} is 11 parts, and the GST is ${n_(`${t} ÷ 11`)} = ${amH(T / 11, "$")}.` });
}
function gpDrag(level){
  const lo = level === "sweet", k = lo ? pick([["GST", 110], ["a profit of 20% of the cost", 120], ["a loss of 30% of the cost", 70], ["a profit of 50% of the cost", 150], ["a loss of 10% of the cost", 90]]) : pick([["a profit of 25% of the cost", 125], ["a loss of 35% of the cost", 65], ["a profit of 45% of the cost", 145], ["a loss of 15% of the cost", 85]]), A = pick([40, 60, 80, 100, 200]), g = k[0] === "GST", N = A * k[1] / 100, up = k[1] > 100;
  return ENDQ({ cat:g ? "gp-gst" : "gp-set", key:"drag" + g, q:g ? `A price is ${amT(A, "$")} before GST. Drag the end of the second bar to show the price <b>with GST</b>.` : `It cost ${amT(A, "$")}. Drag the end of the second bar to show the selling price, for <b>${k[0]}</b>.${lo ? "" : " Close is good enough."}`, why:() => g ? `GST is 10%, which is one more part. ${amT(A, "$")} + ${amT(A / 10, "$")} = ${amH(N, "$")}.` : `The cost is 100%, so it is ${pT(k[1])}: ${n_(`${A} × ${mT(k[1])}`)} = ${amH(N, "$")}.` }, { u:A / 100, i:1, min:10, max:160, v0:100, sol:k[1], tol:lo ? 0 : 3, snap:lo ? 10 : 0, say:"Drag the end of the second bar.",
    chk:x => lo ? `Yours is ${abP(x)} of the first bar. Each part is 10%.` : `Yours is about ${abP(x)} of the cost. ${x > k[1] ? "Too long." : "Too short."}`,
    mk:(x, st) => { const c = st === "ok" ? "ok" : st === "bad" ? "bad" : 0; return [[{ name:g ? "before GST" : "cost", segs:[[0, A, "w"]], cuts:lo ? [A / 10, A] : null, in:lo ? null : [[0, A, amT(A, "$")]], pin:false }, { name:g ? "with GST" : "selling price", segs:x > 100 ? [[0, A, c || "p"], [A, A * x / 100, c || (g ? "g" : "u")]] : [[0, A * x / 100, c || "p"]], cuts:lo ? [A / 10, A * x / 100] : null, at:[[A * x / 100, st === "ok" ? amT(N, "$") : "?", st === "ok" ? COLF.ok : PINK]] }], { max:A * 1.6, h:42, rul:st === "ok" ? { W:A, max:Math.max(100, k[1]), marks:[[k[1], pT(k[1]), COLF.ok]] } : null }]; } });
}
/* a stall: many of them */
function gpStall(level){
  const Z = pick([["badges", 1, 2], ["plants", 3, 5], ["cards", 2, 3], ["candles", 4, 6], ["mugs", 5, 8], ["posters", 2, 5]]), n = pick(level === "sweet" ? [10, 20] : [20, 30, 40, 50]), cost = n * Z[1], inn = n * Z[2], c = inn - cost, p = c / cost * 100;
  if(level === "sweet") return FORMQ({ cat:"gp-pl", key:"stall", q:`A stall buys ${n} ${Z[0]} for $${Z[1]} each, and sells them all for $${Z[2]} each.`, calc:false, why:() => `They cost ${n} × $${Z[1]} = $${cost}. The money that comes in is ${n} × $${Z[2]} = $${inn}. The profit is $${inn} − $${cost} = $${c}.` }, [rowA(`What did all ${n} cost?`, cost, "$", [[inn, "That is the money that comes in."], [Z[1], "That is one of them."]]), rowA("How much money comes in?", inn, "$", [[c, "That is the profit. How much money comes in altogether?"]]), rowA("What is the profit?", c, "$", [[inn, "That is all the money that comes in. Take off what they cost."], [Z[2] - Z[1], "That is the profit on one of them."]])]);
  if(!isInt(r6(p * 10))) return null;
  return FORMQ({ cat:"gp-cost", key:"stall", q:`A stall buys ${n} ${Z[0]} for $${cost} altogether, and sells them all for $${Z[2]} each.`, calc:false, why:() => `The money that comes in is ${n} × $${Z[2]} = $${inn}, so the profit is $${inn} − $${cost} = $${c}. ${howPc(c, cost)}` }, [rowA("What is the profit?", c, "$", [[inn, "That is all the money that comes in. Take off what they cost."], [Math.abs(cost - Z[2]), `They sell for $${Z[2]} <b>each</b>.`]]), rowPc("As a percentage of the <b>cost</b>", p, [[c / inn * 100, "That is out of the money that came in. The cost is 100%."], [c, "That is the dollars."], [inn / cost * 100, "That is all the money that came in, as a percentage of the cost."]])]);
}

/* ---------- Mild ---------- */
/* one step */
function gpStep(level){
  const A = pick([80, 45, 120, 65, 250, 36]), X = m => n_(`$${A} × ${m}`);
  return CH({ cat:"gp-gst", key:"step", q:`A plumber’s bill is $${A} before GST. Which <b>one</b> calculation gives the total with GST?`, why:() => `The bill is 100%, and GST is 10% more, so the total is 110% of it: ${X("1.1")} = ${amH(A * 1.1, "$")}.` }, [[X("1.1")], [X("0.1"), `That is only the GST, ${amH(A / 10, "$")}.`], [X("1.01"), "That adds 1%."], [`$${A} + 10`, "That adds $10. GST is 10% <b>of</b> the bill."]], 4);
}
/* back from the total */
function gpBack(level){
  const T = pick(level === "mild" ? [110, 55, 220, 77, 165, 330, 99] : [132, 275, 385, 38.5, 71.5, 49.5, 27.5]), g = T / 11, x = pick(GTH), A = T - g;
  return FORMQ({ cat:"gp-gstb", key:"back", q:`A ${x} costs ${amT(T, "$")}. The price includes GST.`, pic:recQ([["Before GST", "?"], ["GST (10%)", "?"], ["Total", $2(T), 1]]), ...pwQ({ kind:"gst", T, c:0 }, { after:true, land:"bef" }), same:false, calc:level !== "mild", keys:`${T}/11=`, why:() => `The total is 110%, which is 11 parts of 10%. The GST is one of them: ${n_(`${amT(T, "$")} ÷ 11`)} = ${amH(g, "$")}. Before GST: ${n_(`${amT(T, "$")} − ${amT(g, "$")}`)} = ${amH(A, "$")}.` },
    [rowA("How much is the GST?", g, "$", [[T / 10, `That is 10% of ${amT(T, "$")}. But GST is 10% of the price <b>before</b>, and the total is 110% of that.`], [10, "10% isn’t $10 here."], [A, "That is the price before GST."]]), rowA("What was it before GST?", A, "$", [[T * .9, `That takes off 10% of ${amT(T, "$")}. The GST is a bit less than that.`], [T * 1.1, "That adds GST again."], [T - 10, "10% isn’t $10 here."]])]);
}
/* out of the selling price */
function gpSell(level){
  const q = plOf(PL5F(level, (a, b) => isInt(r6(Math.abs(b - a) / b * 1000)))), R = pwR(q), { a, b } = q;
  return FORMQ({ cat:"gp-sell", key:"sell" + R.up, q:R.txt, pic:plP(a, b, { of:"s", q:"c" }), ...pwQ(q, { after:true, land:"sell" }), same:false, calc:false, why:() => `The ${R.w} is ${R.cH}. This time the selling price is 100%, and it is ${R.bH}. ${howPc(R.c, b)}` }, [rowA(`How much is the ${R.w}?`, R.c, "$", [[a, "That is the cost."], [b, "That is the selling price."], [a + b, "Take one from the other."]]), rowPc("As a percentage of the <b>selling price</b>", R.p2, slipPl(R.c, a, b, true))]);
}
/* the same money, two percentages */
function gpBoth(level){
  const L = PL5F(level, (a, b) => { const c = Math.abs(b - a); return isInt(r6(c / a * 1000)) && isInt(r6(c / b * 1000)); }), q = plOf(L), R = pwR(q), { a, b } = q;
  return FORMQ({ cat:"gp-what", key:"both" + R.up, q:`${R.txt} That is a ${R.w} of ${R.cH}.`, pic:plP(a, b, {}), ...pwQ(q, { after:true, land:"sell" }), same:false, calc:false, why:() => `The ${R.w} is ${R.cH} both times, but 100% changes. Out of the cost: ${howPc(R.c, a)} Out of the selling price: ${howPc(R.c, b)}` }, [rowPc("As a percentage of the <b>cost</b>", R.p, slipPl(R.c, a, b, false)), rowPc("As a percentage of the <b>selling price</b>", R.p2, slipPl(R.c, a, b, true))]);
}
const GPMIS = {
  tenth:level => { const T = pick([110, 220, 55, 330]), w = T / 10; return { q:`This costs $${T} with GST. GST is 10%, so the GST is ${amT(w, "$")}, and it was ${amT(T - w, "$")} before.`, L:[[`GST is 10% of the price before GST, not of $${T}`], ["GST isn’t 10%", "It is 10%. But 10% of what?"], [`10% of $${T} isn’t ${amT(w, "$")}`, "That part is right."]], w:`$${T} is 110%, which is 11 parts of 10%. The GST is ${n_(`$${T} ÷ 11`)} = ${amH(T / 11, "$")}, and it was ${amH(T - T / 11, "$")} before. Check: ${n_(`${vs(T - T / 11)} × 1.1`)} = $${T}.` }; },
  sold:level => { const [a, b] = pick([[40, 50], [60, 75], [80, 100], [75, 100], [40, 80], [100, 125]]), c = b - a; return { q:`It cost $${a} and sold for $${b}. The profit is $${c}, and ${n_(`${c} ÷ ${b} × 100`)} is ${vs(c / b * 100)}. So the profit is ${pT(c / b * 100)} of the cost.`, L:[[`That is out of the selling price. The cost is $${a}`], [`The profit isn’t $${c}`, "That part is right."], [`It should be ${n_(`${b} ÷ ${a} × 100`)}`, "That is the whole selling price, not the profit."]], w:`100% is the cost, $${a}. ${howPc(c, a)}` }; },
  all:level => { const [a, b] = pick([[30, 50], [20, 45], [60, 90], [45, 60]]); return { q:`It cost $${a} and sold for $${b}, so the profit is $${b}.`, L:[[`It cost $${a} first, so only $${b - a} of that is profit`], [`It should be $${a + b}`, "Take the cost off. Don’t add it."], ["It is a loss", "It sold for more than it cost."]], w:`$${b} came in, and $${a} of it pays for what it cost. The profit is $${b} − $${a} = $${b - a}.` }; },
  dol:level => { const p = pick([20, 30, 40, 25]), A = own1([80, 120, 60, 200], a => isInt(a * p / 100)); return { q:`It cost $${A}. A profit of ${p}% of the cost means it sells for $${A + p}.`, L:[[`${p}% isn’t $${p}. It is ${p}% of $${A}`], [`It should be $${A - p}`, "A profit means it sells for more."], [`It should be ${amT(A * p / 100, "$")}`, "That is the profit, not the selling price."]], w:`${p}% of $${A} is ${amH(A * p / 100, "$")}, so it sells for ${amH(A * (1 + p / 100), "$")}.` }; },
  hund:level => { const [a, b] = pick([[20, 50], [40, 100], [50, 120], [30, 75]]), x = (b - a) / a * 100; return { q:`It cost $${a} and sold for $${b}. The profit can’t be ${pT(x)} of the cost, because nothing can be more than 100%.`, L:[[`It can: the profit, $${b - a}, is more than the cost, $${a}`], [`The profit isn’t $${b - a}`, "That part is right."], [`It is ${pT((b - a) / b * 100)} of the cost`, "That is out of the selling price."]], w:`100% of the cost is $${a}. The profit is $${b - a}, which is more than that. ${howPc(b - a, a)}` }; },
  mark:level => { const [a, p] = pick([[40, 50], [80, 25], [60, 50], [100, 20], [50, 40]]), b = a * (1 + p / 100), S = b * (1 - p / 100); return { q:`It cost the shop $${a}. The price is ${p}% more than that. Then there is a sale with ${p}% off, so it sells for $${a}, and there is no profit and no loss.`, L:[[`The ${p}% off is of $${b}, so more comes off than went on`], ["The shop still makes a profit", `Work it out: ${p}% of $${b} is more than ${p}% of $${a}.`], [`The shop can’t take ${p}% off`, "It can. The question is: of what?"]], w:`${n_(`${a} × ${mT(100 + p)}`)} = $${b}, and ${n_(`${b} × ${mT(100 - p)}`)} = ${amH(S, "$")}. That is a loss of ${amH(a - S, "$")}.` }; },
  both:level => { const [a, b] = pick([[40, 50], [60, 75], [80, 120], [50, 80], [60, 100]]), c = b - a; return { q:`It cost $${a} and sold for $${b}. The profit is ${pT(c / a * 100)} of the cost, so it is ${pT(c / a * 100)} of the selling price too, because it is the same $${c}.`, L:[["The same money is a smaller part of a bigger amount"], [`The profit isn’t ${pT(c / a * 100)} of the cost`, "That part is right."], ["It is a bigger percentage of the selling price", "The selling price is the bigger amount, so the profit is less of it."]], w:`Out of the selling price: ${howPc(c, b)}` }; },
  add:level => { const [a, p] = pick([[50, 40], [40, 50], [80, 25], [200, 20]]), r = a * (1 + p / 100) * 1.1; return { q:`A shop pays $${a}. It adds ${p}% for its profit, and then 10% GST. That is ${p + 10}%, so the price is ${amT(a * (110 + p) / 100, "$")}.`, L:[[`The GST is 10% of the new price, not of $${a}`], ["GST isn’t added to a price like this", "It is: 10% of the price before GST."], [`It should be ${n_(`$${a} + ${p} + 10`)}`, "Percentages aren’t dollars."]], w:`${n_(`${a} × ${mT(100 + p)}`)} = ${amH(a * (1 + p / 100), "$")}, and then ${n_(`× 1.1`)} is ${amH(r, "$")}.` }; },
  off:level => { const [A, p, S] = pick([[50, 20, 60], [80, 25, 100], [40, 50, 60], [100, 10, 110]]); return { q:`It sells for $${S} at a profit of ${p}% of the cost. ${p}% of $${S} is ${amT(S * p / 100, "$")}, so it cost ${amT(S * (1 - p / 100), "$")}.`, L:[[`The ${p}% is of the cost, not of $${S}`], [`${p}% of $${S} isn’t ${amT(S * p / 100, "$")}`, "That part is right."], [`It cost ${amT(S * (1 + p / 100), "$")}`, "It sold for more than it cost."]], w:`$${S} is ${100 + p}% of the cost, so the cost is ${n_(`${S} ÷ ${mT(100 + p)}`)} = $${A}. Check: ${p}% of $${A} is $${S - A}.` }; }
};
const gpMis = misQ("gp-mis", GPMIS, { mild:["tenth", "sold", "all", "dol"], medium:["tenth", "sold", "hund", "off"], spicy:["off", "mark", "both", "add"] });
/* a receipt with things on it: one number is missing */
function gpRec(level){
  const P = [["Haircut", 40], ["Football", 25], ["T-shirt", 30], ["Phone case", 15], ["Desk lamp", 45], ["Backpack", 60], ["Water bottle", 20], ["Umbrella", 35], ["Cap", 18], ["Poster", 12]], L = shuffle(P).slice(0, level === "mild" ? 2 : 3).map(z => [z[0], level === "mild" ? z[1] : z[1] + pick([.5, 0, .9])]), A = r6(L.reduce((s, z) => s + z[1], 0)), g = A / 10, T = A * 1.1; if(!amX(g, "$") || !amX(T, "$")) return null;
  return FORMQ({ cat:"gp-gst", key:"rec", calc:level !== "mild", keys:`${A}*1.1=`, q:"The prices on this receipt are before GST. Fill in what is missing.", pic:recQ(L.map(z => [z[0], $2(z[1])]).concat([["GST (10%)", "?"], ["Total", "?", 1]])), why:() => `They add to ${amH(A, "$")}. 10% of that is ${amH(g, "$")}, so the total is ${amH(T, "$")}.` }, [rowA("The GST", g, "$", [[L[0][1] / 10, "GST is 10% of all of them together."], [A, "That is the prices before GST."], [T / 10, "Find 10% of the prices before GST."]]), rowA("The total", T, "$", [[A, "Add the GST as well."], [A + 10, "10% isn’t $10 here."]])]);
}

/* ---------- Medium ---------- */
function gpBackC(level){
  const T = pick([49.95, 129, 74.95, 18.5, 265, 89.9, 34.95, 499]), g = rd(T / 11, 2), A = r6(T - g), x = pick(GTH.concat(["pair of headphones", "restaurant meal"]));
  return FORMQ({ cat:"gp-gstb", key:"backC", calc:true, keys:`${T}/11=`, q:`A ${x} costs ${amT(T, "$")}, and that includes GST. Round to the nearest cent.`, pic:gstP(T, {}), why:() => `The total is 11 parts of 10%. ${n_(`${vs(T, 2)} ÷ 11`)} ≈ ${amH(g, "$")}, which is the GST. Before GST it was ${n_(`${amT(T, "$")} − ${amT(g, "$")}`)} = ${amH(A, "$")}.` },
    [rowA("The GST", g, "$", [[rd(T / 10, 2), `That is 10% of ${amT(T, "$")}, but the total is 110%.`], [A, "That is the price before GST."], [rd(T * .1 / 1.1 * 10, 2), "That is 10 of the parts. The GST is only 1."]], { dp:2 }), rowA("The price before GST", A, "$", [[rd(T * .9, 2), `That takes off 10% of ${amT(T, "$")}. The GST is a bit less than that.`], [rd(T * 1.1, 2), "That adds GST again."]], { dp:2 })]);
}
/* true or false: what is it 10% of? */
function gpTrue(level){
  const T = [["Before GST it is $100. The GST is $10.", 1, ""], ["With GST it is $110. The GST is $10.", 1, ""], ["With GST it is $100. The GST is $10.", 0, "$100 ÷ 11 is about $9.09."], ["With GST it is $220. Before GST it was $198.", 0, "$220 ÷ 11 = $20, so it was $200."], ["The price with GST is 110% of the price before.", 1, ""], ["To find the GST in a total, divide the total by 11.", 1, ""], ["To find the GST in a total, divide the total by 10.", 0, "A total has 11 parts of 10% in it."], ["To take the GST out of a total, find 90% of it.", 0, "That takes off 10% of the total, which is too much."], ["The GST is less than 10% of the total.", 1, "The GST is 1 part of 11 in the total, and 1 out of 11 is less than 1 out of 10."]], L = shuffle(shuffle(T.filter(z => z[1])).slice(0, 2).concat(shuffle(T.filter(z => !z[1])).slice(0, 2)));
  return SORTQ({ cat:"gp-gstb", key:"true", keep:true, q:"True or false?", nudge:"The price before GST is 100%, and the total is 110%.", why:() => `The price before is 10 parts of 10%, and the GST is 1 more. ${L.map(z => z[2]).filter(Boolean).join(" ")}` }, L.map(z => [z[0], z[1] ? "t" : "f"]), [["t", "True"], ["f", "False"]]);
}
function gpCostC(level){
  for(let i = 0; i < 300; i++){ const a = pick([35, 48, 65, 72, 85, 96, 130, 145]), b = Math.round(a * pick([1.34, 1.47, .82, 1.62, .71, 1.28, .88])), c = Math.abs(b - a), p = c / a * 100, sell = level === "spicy" || half(), P = sell ? c / b * 100 : p, R = pwR({ kind:"pl", c:rnd(0, 5), a, b }), w = sell ? "selling price" : "cost", W = sell ? b : a; if(isInt(r6(P * 10)) || Math.abs(P * 10 % 1 - .5) < .05) continue;
    return FORMQ({ cat:sell ? "gp-sell" : "gp-cost", key:"costC" + sell, calc:true, keys:`${c}/${W}*100=`, q:`${R.txt} Round the percentage to 1 decimal place.`, why:() => `The ${R.w} is ${R.cH}. The ${w} is 100%: ${CALP(c, W)}.` }, [rowA(`How much is the ${R.w}?`, c, "$", [[a + b, "Take one from the other."]]), rowPc(`As a percentage of the <b>${w}</b>`, rd(P, 1), slipPl(c, a, b, sell), { dp:1 })]); } return null;
}
/* which percentage is bigger? No working */
function gpBigger(level){
  const up = half(), a = pick([40, 60, 80, 50]), b = up ? a + pick([20, 30, 10]) : a - pick([20, 10, 15]), R = pwR({ kind:"pl", c:rnd(0, 5), a, b }), w = R.w;
  return FORMQ({ cat:"gp-what", key:"bigger" + up, q:`Don’t work it out yet. ${R.txt} Which is the bigger percentage?`, pic:plP(a, b, {}), ...pwQ({ kind:"pl", c:0, a, b }, { after:true, land:"sell" }), same:false, calc:false, why:() => `It is the same ${R.cH} both times. Out of the smaller amount, ${up ? `the cost (${R.aH})` : `the selling price (${R.bH})`}, it is a bigger part: ${pX(R.p) ? "" : "about "}${pH(pX(R.p) ? R.p : rd(R.p, 1))} of the cost, and ${pX(R.p2) ? "" : "about "}${pH(pX(R.p2) ? R.p2 : rd(R.p2, 1))} of the selling price.` },
    [rowOrd("The bigger percentage is", [[`the ${w} out of the cost`, "Which whole is smaller?"], [`the ${w} out of the selling price`, "Which whole is smaller?"]], up ? 0 : 1), rowPick("Because", [[`the ${up ? "cost" : "selling price"} is less, so the same money is more of it`], [`the ${up ? "selling price" : "cost"} is more, so the same money is more of it`, "The same money is <b>less</b> of a bigger amount."], ["a percentage of the cost is always bigger", up ? "It is this time, but it isn’t always. Try a loss." : "Not when there is a loss."]])]);
}
/* what did it cost? */
function gpFind(level){
  const lo = level === "medium", up = lo ? Math.random() < .7 : half(), p = pick(lo ? [20, 25, 50, 10, 60] : [15, 35, 40, 12, 5, 30]), A = own1([40, 50, 60, 80, 120, 200, 150], a => isInt(r6(a * p / 50))), S = r6(up ? A * (1 + p / 100) : A * (1 - p / 100)), k = up ? 100 + p : 100 - p, R0 = CT5[rnd(0, 5)], w = up ? "profit" : "loss";
  return FORMQ({ cat:"gp-set", key:"find" + up, calc:true, keys:`${S}/${k / 100}=`, q:`${R0[0]} sells ${R0[1]} for ${amT(S, "$")}. That is a ${w} of ${pT(p)} <b>of the cost</b>.`, pic:pctP([{ segs:up ? [[0, 100, "p"], [100, k, "ok"]] : [[0, k, "p"], [k, 100, "d", "h"]], at:[[100, "cost ?", PINK], [k, amT(S, "$"), COLF.a]] }], { max:Math.max(100, k), rul:{ W:100, max:Math.max(100, k), marks:[[k, "?", PINK]] } }), why:() => `The cost is 100%, and the ${w} ${up ? "is added" : "comes off"}, so ${amT(S, "$")} is ${pT(k)} of the cost. ${n_(`${vs(S)} ÷ ${mT(k)}`)} = ${amH(A, "$")}.` },
    [rowPc(`What percentage of the cost is ${amT(S, "$")}?`, k, [[p, `That is only the ${w}.`], [200 - k, up ? "It sold for more than it cost." : "It sold for less than it cost."], [100, "100% is the cost."]]), rowA("What did it cost?", A, "$", [[S * (200 - k) / 100, `That uses ${pT(p)} of ${amT(S, "$")}. The ${pT(p)} is of the cost.`], [S * k / 100, `${amT(S, "$")} is ${pT(k)} already. Go back to 100%.`], [up ? S - p : S + p, `${pT(p)} isn’t $${p}.`]])]);
}
function gpStallC(level){
  for(let i = 0; i < 300; i++){ const Z = pick([["drinks", 2.5], ["sausages", 3], ["plants", 4.5], ["cupcakes", 3.5], ["raffle tickets", 2]]), n = pick([48, 60, 75, 85, 120, 36]), cost = pick([64, 82.5, 95, 110, 58.4, 120, 145]), inn = n * Z[1], c = r6(inn - cost), p = c / cost * 100; if(c < 15 || p > 180 || isInt(r6(p * 10)) || Math.abs(p * 10 % 1 - .5) < .05) continue;
    return FORMQ({ cat:"gp-cost", key:"stallC", calc:true, keys:`(${n}*${Z[1]}-${cost})/${cost}*100=`, q:`A school stall spends ${amT(cost, "$")} on ${n} ${Z[0]}. It sells all of them for ${amT(Z[1], "$")} each. Round the percentage to 1 decimal place.`, why:() => `The money that comes in is ${n_(`${n} × ${amT(Z[1], "$")}`)} = ${amH(inn, "$")}. The profit is ${amH(c, "$")}, and ${CALP(c, cost)}.` },
      [rowA("What is the profit?", c, "$", [[inn, "That is all the money that comes in. Take off what they cost."], [Math.abs(cost - Z[1]), `They sell for ${amT(Z[1], "$")} <b>each</b>.`]]), rowPc("As a percentage of the <b>cost</b>", rd(p, 1), [[c / inn * 100, "That is out of the money that came in. The cost is 100%."], [inn / cost * 100, "That is all the money that came in, not the profit."]], { dp:1 })]); } return null;
}

/* ---------- Spicy ---------- */
/* it doesn't say what the percentage is of */
function gpPco(level){
  const [S, p] = pick(PC5.filter(z => amX(z[0] / (1 + z[1] / 100), "$") && amX(z[0] * (1 - z[1] / 100), "$"))), q = { kind:"pco", c:rnd(0, 5), S, p }, R = pwR(q);
  return FORMQ({ cat:"gp-what", key:"pco", calc:true, keys:`${S}/${(100 + p) / 100}=`, q:`${R.txt} It doesn’t say what the ${pT(p)} is a percentage <b>of</b>. Find the cost each way.`, ...pwQ(q, { after:true, land:"c3" }), why:() => `Of the cost: ${R.bH} is ${pT(100 + p)}, so the cost is ${n_(`${S} ÷ ${mT(100 + p)}`)} = ${amH(R.a1, "$")}. Of the selling price: ${R.bH} is 100%, and the cost is ${pT(100 - p)} of it: ${n_(`${S} × ${mT(100 - p)}`)} = ${amH(R.a2, "$")}.` },
    [rowA(`The cost, if it is ${pT(p)} of the <b>cost</b>`, R.a1, "$", [[R.a2, `That is ${pT(p)} of the selling price. Here ${amT(S, "$")} is ${pT(100 + p)}.`], [R.c1, "That is the profit."], [S * (1 + p / 100), "It sold for more than it cost."]]), rowA(`The cost, if it is ${pT(p)} of the <b>selling price</b>`, R.a2, "$", [[R.a1, `That is ${pT(p)} of the cost. Here ${amT(S, "$")} is 100%.`], [R.c2, "That is the profit."], [S * (1 + p / 100), "It sold for more than it cost."]])]);
}
function gpMakePL(level){
  const sell = level === "spicy" && half(), p = pick([25, 40, 60, 30, 75]), w = sell ? "selling price" : "cost", eg = sell ? [100 - p, 100] : [100, 100 + p], e2 = sell ? [(100 - p) / 5, 20] : [20, 20 + p / 5];
  return MAKEQ({ cat:"gp-make", key:"makePL" + sell, q:`Find a cost and a selling price, so that the profit is <b>${pT(p)} of the ${w}</b>. Don’t use $100 for either one. There is more than one right answer.`, calc:true, why:() => sell ? `Choose the selling price first. For ${amT(e2[1], "$")}, the profit is ${amH(e2[1] * p / 100, "$")}, so the cost is ${amH(e2[0], "$")}.` : `Choose the cost first. For ${amT(e2[0], "$")}, the profit is ${amH(e2[0] * p / 100, "$")}, so it sells for ${amH(e2[1], "$")}.` }, [F(e2[0], { al:"The cost in dollars" }), F(e2[1], { al:"The selling price in dollars" })], "cost $@0@, sells for $@1@", ([a, b]) => {
    if(a.x <= 0 || b.x <= 0) return { nudge:"Use amounts bigger than 0." }; const c = b.x - a.x, P = c / (sell ? b.x : a.x) * 100, O = c / (sell ? a.x : b.x) * 100, ok = Math.abs(P - p) < 1e-6; if(ok && (a.x === 100 || b.x === 100)) return { nudge:"That works. Now do it without $100." };
    return ok || (c <= 0 ? "Those numbers don’t make a profit. It has to sell for more than it cost." : Math.abs(P - p) < .3 ? { nudge:"Very close. Choose numbers that make it exactly." } : Math.abs(O - p) < 1e-6 ? `Your profit is ${pT(p)} of the ${sell ? "cost" : "selling price"}. Here 100% is the ${w}.` : `Your profit is ${amT(rd(c, 2), "$")}, which is about ${vs(rd(P, 1))}% of the ${w}.`); });
}
const ASNG = [
  ["The GST in a total is the total ÷ 11.", "a", "A total is 11 parts of 10%, and one of them is GST."], ["If something sells for twice what it cost, the profit is 100% of the cost.", "a", "Selling for twice the cost makes a profit as big as the cost."], ["When there is a profit, it is a bigger percentage of the cost than of the selling price.", "a", "With a profit, the cost is the smaller whole, so the profit is more of it."], ["Adding GST is the same as multiplying by 1.1.", "a", "Adding GST makes 110%, which is × 1.1."],
  ["A bigger profit in dollars is a bigger percentage of the cost.", "s", "A $10 profit on a $20 cost is 50%, but a $15 profit on a $100 cost is only 15%."], ["A profit is less than 100% of the cost.", "s", "Buy for $20 and sell for $50: the profit is 150% of the cost."], ["The GST on something is more than $5.", "s", "The GST is more than $5 only when the price before GST is more than $50."], ["A 20% profit means that it cost 80% of the selling price.", "s", "If the 20% is of the selling price, it cost 80% of that. If it is of the cost, it didn’t."],
  ["Take 10% off a total to get the price before GST.", "n", "To take the GST out of a total, divide by 1.1: it was 10% of a smaller amount."], ["A loss can be more than 100% of the cost.", "n", "A shop can’t lose more than all of what it paid."], ["The profit is all the money that comes in.", "n", "The cost comes off the money that comes in before there is any profit."], ["If the profit is 100% of the cost, it sells for the same as it cost.", "n", "A profit of 100% of the cost means that it sells for twice what it cost."]
];
const gpAsn = level => asnQ({ cat:"gp-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASNG, 3);
/* cost, profit, GST */
function gpChain(level){
  const [a, p] = pick([[40, 50], [80, 25], [60, 50], [50, 40], [120, 25], [200, 30], [60, 100]]), b = a * (1 + p / 100), T = r6(b * 1.1), back = half(), x = pick(["pair of boots", "tennis racquet", "desk", "tent"]);
  if(back) return FORMQ({ cat:"gp-set", key:"chainB", calc:true, keys:`${T}/1.1=`, q:`The price tag on a ${x} says ${amT(T, "$")}, with GST. The shop paid $${a} for it, before GST.`, why:() => `Before GST the price is ${n_(`${vs(T)} ÷ 1.1`)} = ${amH(b, "$")}. The profit is $${b} − $${a} = $${b - a}. ${howPc(b - a, a)}` }, [rowA("What is the price before GST?", b, "$", [[T * .9, `That takes off 10% of ${amT(T, "$")}. Divide by 1.1.`], [T / 11, "That is the GST."]]), rowPc("What is the profit, as a percentage of what the shop paid?", p, [[(T - a) / a * 100, "The GST isn’t profit: the shop passes it on. Take it out first."], [(b - a) / b * 100, "That is out of the selling price."], [b - a, "That is the dollars."]])]);
  return FORMQ({ cat:"gp-set", key:"chain", calc:true, keys:`${a}*${1 + p / 100}*1.1=`, q:`A shop pays $${a} for a ${x}, before GST. It adds a profit of ${pT(p)} of that, and then GST of 10%.`, why:() => `${n_(`${a} × ${mT(100 + p)}`)} = ${amH(b, "$")} before GST. Then ${n_(`${vs(b)} × 1.1`)} = ${amH(T, "$")}.` }, [rowA("The price before GST", b, "$", [[a * p / 100, "That is only the profit."], [a + p, `${pT(p)} isn’t $${p}.`]]), rowA("The price on the tag, with GST", T, "$", [[a * (110 + p) / 100, `GST is 10% of the new price, not of $${a}. The two percentages can’t be added.`], [b + 10, "10% isn’t $10 here."], [b / 10, "That is only the GST."]])]);
}
/* marked up, then a sale: still a profit? */
function gpSale(level){
  const [a, p, r] = pick([[50, 40, 20], [80, 50, 40], [100, 30, 25], [40, 50, 20], [60, 25, 20], [200, 20, 20], [50, 60, 40], [80, 75, 20]]), b = a * (1 + p / 100), S = r6(b * (1 - r / 100)), c = r6(S - a);
  return FORMQ({ cat:"gp-pl", key:"sale", calc:true, keys:`${a}*${1 + p / 100}*${1 - r / 100}=`, q:`A shop buys a jacket for $${a}, and adds ${pT(p)} to get its price. In a sale, it takes ${pT(r)} off that price.`, why:() => `The price is ${n_(`${a} × ${mT(100 + p)}`)} = ${amH(b, "$")}. In the sale it is ${n_(`${vs(b)} × ${mT(100 - r)}`)} = ${amH(S, "$")}. ${c === 0 ? "That is exactly what it cost." : `That is ${amH(Math.abs(c), "$")} ${c > 0 ? "more" : "less"} than it cost.`}` },
    [rowA("What is the sale price?", S, "$", [[a * (100 + p - r) / 100, `The ${pT(r)} comes off the new price, not off $${a}.`], [b, `Take ${pT(r)} off as well.`], [b * r / 100, "That is what comes off."]]), rowOrd("The shop makes", [["a profit", `It cost $${a}, and it sells for ${amT(S, "$")}.`], ["a loss", `It cost $${a}, and it sells for ${amT(S, "$")}.`], ["neither", `It cost $${a}, and it sells for ${amT(S, "$")}.`]], c > 0 ? 0 : c < 0 ? 1 : 2)]);
}
/* some sell, some don't */
function gpHalf(level){
  for(let i = 0; i < 300; i++){ const n = pick([50, 40, 80, 60]), a = pick([6, 8, 12, 15]), m = pick([20, 25, 30, 35, 45]), hi = r6(a * pick([1.5, 2, 1.75, 1.25])), lo = r6(a * pick([.5, .25, .75])); if(m >= n || !amX(hi, "$") || !amX(lo, "$")) continue; const cost = n * a, inn = r6(m * hi + (n - m) * lo), c = r6(inn - cost), p = Math.abs(c) / cost * 100; if(Math.abs(c) < 5 || !isInt(r6(p * 10))) continue;
    return FORMQ({ cat:"gp-cost", key:"half", calc:true, keys:`${m}*${hi}+${n - m}*${lo}-${cost}=`, q:`A shop buys ${n} T-shirts for $${a} each. It sells ${m} of them for ${amT(hi, "$")} each, and the rest for ${amT(lo, "$")} each.`, why:() => `They cost ${n} × $${a} = ${amH(cost, "$")}. The money that comes in is ${n_(`${m} × ${amT(hi, "$")}`)} + ${n_(`${n - m} × ${amT(lo, "$")}`)} = ${amH(inn, "$")}. That is a ${c > 0 ? "profit" : "loss"} of ${amH(Math.abs(c), "$")}. ${howPc(Math.abs(c), cost)}` },
      [rowOrd("The shop makes", [["a profit", "Compare the money that comes in with what they all cost."], ["a loss", "Compare the money that comes in with what they all cost."]], c > 0 ? 0 : 1), rowA("How much?", Math.abs(c), "$", [[inn, "That is all the money that comes in. Compare it with what they cost."], [cost, "That is what they all cost."], [Math.abs(m * hi - cost), `And the other ${n - m}, for ${amT(lo, "$")} each.`]]), rowPc("As a percentage of the <b>cost</b>", p, [[Math.abs(c) / inn * 100, "That is out of the money that came in."], [Math.abs(c), "That is the dollars."]])]); } return null;
}
/* profit or loss, and how much */
function gpHow(level){
  const q = plOf(PL5F(level, () => true)), R = pwR(q), { a, b } = q;
  return FORMQ({ cat:"gp-pl", key:"how" + R.up, q:R.txt, pic:plP(a, b, { q:"c" }), ...pwQ(q, { after:true, land:"pr" }), same:false, calc:false, why:() => `It ${R.up ? "sold for more" : "sold for less"} than it cost, so it is a ${R.w}: ${n_(R.up ? `$${b} − $${a}` : `$${a} − $${b}`)} = ${R.cH}.` }, [rowOrd("Is it a profit or a loss?", [["a profit", "Did it sell for more than it cost?"], ["a loss", "Did it sell for more than it cost?"]], R.up ? 0 : 1), rowA("How much?", R.c, "$", [[a + b, "Take one from the other."], [b, "That is all the money that came in. It cost something first."], [a, "That is what it cost."]])]);
}
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it. Medium:
   say why first. Spicy: make one, or explain one.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = Object.assign(typeof PLANS_F === "undefined" ? {} : PLANS_F, {
  pp:typeof ppWhole === "undefined" ? null : {
    sweet:[ppWhole, ppTens, ppShade, ppPart, ppFrac, ppSame, ppDrag, ppEasy, ppRead, ppLeft],
    mild:[ppBuild, ppUnit, ppOf, ppFrac, ppLeft, ppCalcW, ppPart, or2(ppDrag, ppShade), ppMis, ppThree],
    medium:[ppCmp, ppMix, ppSwap, ppCalcP, ppPartC, ppPlan, ppUnit, ppMis, ppScale, ppPofP],
    spicy:[ppOver, ppMakeP, ppRest, ppAsn, ppOrd, ppLabel, ppMis, ppAdd, or2(ppOdd, ppSwap), ppUnitC] },
  ud:typeof udChg === "undefined" ? null : {
    sweet:[udOff, udDrag, udPay, udPch, udBack, udHund, udSort, udPicQ, udWhole, udChg],
    mild:[udChg, udPay, udMul, udPch, udWhole, udBack, udMis, udHund, udTab, udDrag],
    medium:[udBefore, udThere, udTwo, udMulC, udPchC, udBackC, udMis, udUndo, udSort, udTab],
    spicy:[udOne, udMakeTwo, udBefore, udAsn, udTwoBack, udMis, udOrder, udMakeS, udBig, udThere] },
  gp:typeof gpAdd === "undefined" ? null : {
    sweet:[gpAdd, gpSort, gpCost, gpEleven, gpSet, gpWhole, gpPicQ, gpDrag, gpStall, gpHow],
    mild:[gpAdd, gpStep, gpBack, gpCost, gpSell, gpBoth, gpSet, gpMis, gpRec, gpStall],
    medium:[gpBackC, gpTrue, gpCostC, gpBigger, gpSet, gpFind, gpMis, gpRec, gpStallC, or2(gpSell, gpBoth)],
    spicy:[gpPco, gpMakePL, gpAsn, gpChain, gpSale, gpMis, gpHalf, gpFind, gpCostC, gpBackC] },
  px:typeof pxChance === "undefined" ? null : { sweet:[pxChance, pxArea, pxData], mild:[pxData, pxChance, pxArea], medium:[pxArea, pxEq, pxData, pxChance], spicy:[pxEq, pxArea, pxData] }
});
/* Mixed: the whole outcome. About half percentages, half fractions and decimals (cm, mn, md, eo and mx are that family's papers) */
const MIXPAT = { sweet:["pp", "cm", "ud", "md", "gp", "mn", "px", "pp", "eo", "ud"], mild:["ud", "mn", "pp", "cm", "gp", "md", "px", "ud", "eo", "pp"], medium:["pp", "md", "ud", "cm", "gp", "mx", "px", "mn", "ud", "gp"], spicy:["ud", "cm", "gp", "md", "pp", "px", "mn", "ud", "eo", "gp"] };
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "") + "|" + (it.steps[0].t === "end" ? String(it.steps[0].sol) : it.steps[0].mode ? JSON.stringify([it.steps[0].L, it.steps[0].X, it.steps[0].d, it.steps[0].sol]) : (it.steps[0].tpl || "") + (it.steps[0].rows || []).map(r => r.lab || r.h).join("/")) + "|" + (it.pic || "").length;
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__PCQ_DEBUG__) console.error(e); } } return last; };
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
  if(s.t === "end") return markEnd(it, s);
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
  if(s.t === "end") return endHTML(it, s);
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "bd" || s.t === "end" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : s.t === "end" ? " isBd m-end" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + (it.keys && it.calc && isDone(s) && Calc.atLevel() ? `<button class="calcInline keysB" type="button" data-keys="${keyList(it.keys)}" title="Watch the MMT-100AU press these keys">${CALC_ICO}<span>Press <b>${keyShow(it.keys)}</b></span></button>` : "") + `</div>`;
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
  if(s.t === "end" && !isDone(s)) bindEnd(s);
  card.querySelectorAll("[data-keys]").forEach(b => b.addEventListener("click", () => Calc.play(b.dataset.keys.split(","))));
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
const CAT_NAMES = Object.assign(typeof CAT_F === "undefined" ? {} : CAT_F, {
  "pp-whole":"What is 100%?", "pp-of":"A percentage of an amount", "pp-frac":"Fractions and decimals of an amount", "pp-part":"One amount as a percentage of another", "pp-unit":"The same units first", "pp-way":"Choosing the calculation", "pp-cmp":"Comparing percentages", "pp-make":"Making amounts that fit", "pp-mis":"Explaining what is true and what isn’t",
  "ud-chg":"Percentage increase and decrease", "ud-mult":"A change as one multiplication", "ud-pch":"Finding the percentage change", "ud-back":"Back to 100%", "ud-two":"Two changes in a row", "ud-make":"Making changes that fit", "ud-mis":"Explaining mistakes with changes",
  "gp-gst":"Adding GST", "gp-gstb":"Finding the GST in a price", "gp-pl":"Profit or loss?", "gp-cost":"Profit and loss out of the cost", "gp-sell":"Profit and loss out of the selling price", "gp-set":"Setting a price", "gp-what":"A percentage of what?", "gp-make":"Making prices that fit", "gp-mis":"Explaining mistakes with prices",
  "px-chance":"Percentages in probability", "px-data":"Percentages from a graph", "px-area":"Percentages in area", "px-eq":"Percentages in equations"
});
const SUB = {
  pp:"Ten questions on parts of an amount: what 100% is, a percentage of it, and one amount as a percentage of another.",
  ud:"Ten questions on percentage change: up, down, two changes in a row, and back to where it started.",
  gp:"Ten questions on GST, profit and loss. Each time, ask: a percentage of what?",
  mix:"Ten questions from the whole topic: fractions, decimals, percentages, GST and profit."
};
const DESC = {
  pp:{ sweet:"Shade bars, read a percentage ruler, and use 10%.", mild:"Build a percentage from easy ones. The same units first.", medium:"Say what 100% is, compare, and use the calculator.", spicy:"More than 100%, make amounts that fit, and say what is always true." },
  ud:{ sweet:"See the change on a bar, and find where 100% is.", mild:"Find the change, then do it in one multiplication.", medium:"What was it before? Two changes, and the calculator.", spicy:"One number for two changes, and ways to get back to the start." },
  gp:{ sweet:"Read receipts and bars. Is it a profit or a loss?", mild:"Out of the cost, or out of the selling price?", medium:"Take the GST out of a price, and find what something cost.", spicy:"When it doesn’t say of what, and prices of your own." },
  mix:{ sweet:"Bars, rulers and pictures from the whole topic.", mild:"Count in the same parts, and find changes.", medium:"Say why first, with a calculator for some.", spicy:"Work backwards, compare and explain." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/=/g, " =");
const CALC_KEY = "mmt.percentagesQuiz.calc";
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
  /* a question's keys, pressed on this calculator; an answer that comes out as a fraction is then turned into a decimal with S⇔D */
  function play(keys){ if(!allowed || !may) return; if(!open) toggle(true); let n = 0; const go = () => { const c = api(); if(c){ Promise.resolve(c.play(keys, { clear:true, gap:380 })).then(ok => { if(!ok) return; let f = ''; try{ f = frame().contentDocument.getElementById('stHint').textContent; } catch(e){} if(f.includes('S⇔D for')) c.play(['sd'], { clear:false, delay:600, gap:380 }); }); return; } if(++n < 60) setTimeout(go, 100); }; go(); }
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
  return { build, toggle, paint, play, allowed, sync, atLevel, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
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
window.__PCQ__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, endV, howOf, howPc, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
