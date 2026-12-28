/* =====================================================================
   VARIATION AND RATES OF CHANGE B (PATH): RATES OF CHANGE — STUDENT
   QUIZZES (2026-12-26)                    built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/rates-quiz/parts/*.js, the card, the marking, the form
   and the moving grid of the Direct and Inverse Variation family, and the
   engine of the teaching tool How Is It Changing? (ENG.hc), cut and
   wrapped by engines.py. Fix the engine in its tool (or in tools/relate),
   then re-run tools/rates-quiz/build.py.

   Three pages, one engine (window.ROC.scope): How Is It Changing? (hc) ·
   Draw the Change (dc) · Variation and Rates of Change: Mixed (mix). Each
   runs Sweet to Spicy, ten questions. Stage 5 (Path): MA5-RAT-P-02, and in
   Mixed MA5-RAT-P-01 too.

   Two questions make the name. Which way does it go: up or down? What do
   its steps do: get bigger, get smaller, or stay the same? "Rate" means
   the size of the step, as in NESA's "increasing at a decreasing rate".

   At Sweet and Mild the steps are drawn beside the graph. From Medium the
   graph stands alone, and the steps come on request (recorded); at Spicy
   they come only after checking (Jeff, 26 Dec 2026).

   A curve that is drawn is marked on three things only: where it starts,
   which way it goes, and where it is steepest (Jeff, 25 and 26 Dec 2026).
   When the words say where it ends (the ground, zero), that is looked at too.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"hc", tool:"rates-how-is-it-changing-student-quiz", title:"How Is It Changing?", short:"How Is It Changing?", mastery:"rates-how-is-it-changing" }, window.ROC || {});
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
/* what every teaching tool is told before one of its questions is loaded: no predictions (nothing on the board waits for a class), and nothing that goes further */
const SETQ = { pred:false, pre:false, real:false, what:true, tryi:false, form:"frac", lvl:"b" };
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
ENG.hc = (function(HOOK){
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
     THE TOOL: its stories, levels, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const LVN = { a:"Getting started", b:"Core", c:"Going further" }, LVL = () => S.set.lvl;
  const STORE = "mmt.howIsItChanging.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Constant rates", 2:"Name the change", 3:"Take a trip", 4:"10 more", 5:"Draw it from words" };
  const SET0 = { tab:1, lvl:"b", c1:"mix", c2:"mix", c3:"mix", c4:"mix", c5:"mix", pre:true, real:true };
  const NBS = "\u00a0", THIN = "\u202F";

  /* ---------------- the names ----------------
     Two questions give the full name. d: is it going up (1) or down (−1)? t: are the steps getting bigger (1), smaller (−1), or staying the same (0)?
     "Rate" is the size of the step, as in NESA's "increasing at a decreasing rate". */
  const DW = d => d > 0 ? "increasing" : "decreasing", RW = t => t > 0 ? "an increasing rate" : t < 0 ? "a decreasing rate" : "a constant rate";
  const NM = (d, t) => `${DW(d)} at ${RW(t)}`, NMH = (d, t) => `<span class="nm"><b class="d">${DW(d)}</b> at <b class="r">${RW(t)}</b></span>`;
  /* the steps of a list of values, and what they do */
  const difs = ys => ys.slice(1).map((y, i) => r6(y - ys[i]));
  const kindD = D => { const d = Math.sign(D.reduce((a, b) => a + b, 0)), A = D.map(Math.abs), up = A.slice(1).every((v, i) => v > A[i] - 1e-9), dn = A.slice(1).every((v, i) => v < A[i] + 1e-9); return { d, t:up && dn ? 0 : up ? 1 : dn ? -1 : null }; };

  /* ---------------- values and units ----------------
     u is written after a number (%, cm); $ makes it money; k: thousands of dollars */
  const val = (C, v, dp) => C.$ ? money(v) : C.k === true ? `$${vs(v, dp)}${NBS}000` : vs(v, dp == null ? 3 : dp) + (C.u ? (C.u === "%" ? "" : NBS) + C.u : "");
  const sgn = (C, v, dp) => (v < 0 ? MINUS : "+") + val(C, Math.abs(v), dp);
  const per = (C, v) => `${val(C, Math.abs(v))} per ${C.x1}`;
  const xW = (C, x) => `${vs(x)}${NBS}${C.xs || (x === 1 ? C.x1 : C.xn)}`, wide = C => xW(C, C.dx);

  /* ---------------- tab 1: constant rates ----------------
     from c, m more for each x1, up to X, in steps of dx. real: what would change the rate, what would only change the start, and what would only change the steps you look at */
  const CON = [
    { id:"pay20", lv:"a", t:"Paid by the hour", s:"Money", th:"coins", say:"Kai earns $20 for every hour of work.", xn:"hours", x1:"hour", dx:1, X:6, $:true, c:0, m:20, it:"his pay", ax:"Pay ($)", Y:140, bend:["After 4 hours he is paid extra", "He is given $50 before he starts", "You look at it every half hour"], c2:50, k2:1.6, bw:"He is paid more for each hour, so the line gets steeper." },
    { id:"bath", lv:"a", t:"Filling a bath", s:"Volume", th:"tap", say:"A tap fills a bath at the same rate all the time.", xn:"minutes", x1:"minute", dx:1, X:8, u:"L", c:0, m:12, it:"the water", ax:"Water (L)", Y:100, bend:["Someone turns the tap down", "There is already 20 L in the bath", "You look at it every 2 minutes"], c2:20, k2:.4, bw:"Less water comes out each minute, so the line gets less steep." },
    { id:"candle", lv:"a", t:"A candle burns down", s:"Length", th:"candle", say:"A candle is 20 cm tall. It burns down by the same amount every hour.", xn:"hours", x1:"hour", dx:1, X:10, u:"cm", c:20, m:-2, it:"its height", ax:"Height (cm)", Y:26, bend:["The candle gets wider lower down", "The candle is 25 cm tall to begin with", "You measure it every 2 hours"], c2:25, k2:.45, bw:"There is more wax to burn, so it goes down more slowly." },
    { id:"pay28", lv:"b", t:"Paid by the hour", s:"Money", th:"coins", say:"Kai earns $28 for every hour of work.", xn:"hours", x1:"hour", dx:1, X:6, $:true, c:0, m:28, it:"his pay", ax:"Pay ($)", Y:180, bend:["After 4 hours he is paid extra", "He is given $50 before he starts", "You look at it every half hour"], c2:50, k2:1.6, bw:"He is paid more for each hour, so the line gets steeper." },
    { id:"batt", lv:"b", t:"A phone goes flat", s:"Science", th:"batt", say:"A phone is fully charged. It plays music all day.", xn:"hours", x1:"hour", dx:2, X:12, u:"%", c:100, m:-8, it:"the charge", ax:"Charge (%)", Y:110, bend:["Someone watches a video on it", "It is only half charged to begin with", "You look at it every hour"], c2:50, k2:1.7, bw:"The screen uses more charge each hour, so the line gets steeper." },
    { id:"save", lv:"b", t:"Saving up", s:"Money", th:"coins", say:"Ruby has $60. She saves the same amount every week.", xn:"weeks", x1:"week", dx:2, X:10, $:true, c:60, m:15, it:"the total", ax:"Total ($)", Y:240, bend:["She gets a job, and saves more each week", "She has $100 to begin with", "You look at it every week"], c2:100, k2:1.9, bw:"She saves more each week, so the line gets steeper." },
    { id:"candle2", lv:"b", t:"A candle burns down", s:"Length", th:"candle", say:"A candle is 24 cm tall. It burns down by the same amount every hour.", xn:"hours", x1:"hour", dx:2, X:16, u:"cm", c:24, m:-1.5, it:"its height", ax:"Height (cm)", Y:31, bend:["The candle gets wider lower down", "The candle is 30 cm tall to begin with", "You measure it every hour"], c2:30, k2:.45, bw:"There is more wax to burn, so it goes down more slowly." },
    { id:"air", lv:"c", t:"Up a mountain", s:"Geography", th:"air", say:"It is 26 °C at the beach. As you climb, the air gets colder: about 6.5 °C for every kilometre.", xn:"kilometres", xs:"km", x1:"kilometre", dx:1, X:4, u:"°C", c:26, m:-6.5, it:"the temperature", ax:"Temperature (°C)", xt:"Height above the sea (km)", Y:31, bend:["You climb up into thick cloud", "It is 30 °C at the beach", "You measure it every 500 m"], c2:30, k2:.6, bw:"Inside a cloud the air usually cools more slowly as you climb." },
    { id:"fuel", lv:"c", t:"A long drive", s:"Volume", th:"fuel", say:"A car sets off with 52 L of fuel. On the highway it uses 6.5 L for every 100 km.", xn:"kilometres", xs:"km", x1:"kilometre", dx:100, X:800, u:"L", c:52, m:-.065, it:"the fuel left", ax:"Fuel left (L)", xt:"Distance (km)", Y:56, bend:["It leaves the highway, and gets stuck in traffic", "It sets off with 40 L", "The driver looks every 50 km"], c2:40, k2:1.7, bw:"It uses more fuel for every kilometre, so the line gets steeper." },
    { id:"bamboo", lv:"c", t:"Watch it grow", s:"Science", th:"bamboo", say:"One kind of bamboo can grow about 90 cm in a day. This one is 120 cm tall.", xn:"hours", x1:"hour", dx:4, X:24, u:"cm", c:120, m:3.75, it:"its height", ax:"Height (cm)", Y:240, bend:["The nights are colder, and it grows less", "It is 150 cm tall to begin with", "You measure it every hour"], c2:150, k2:.35, bw:"It grows less each hour, so the line gets less steep." }
  ];

  /* ---------------- tab 2: name how it is changing ----------------
     ys the values, dx apart. go what it keeps doing · mean [what the name means, two that are wrong] · part where one part changes to the next, in a story with two parts · opp the other way of telling it (how far it has fallen) */
  const VAR = [
    { id:"tank", lv:"a", t:"A tank with a hole", s:"Science", th:"hole", say:"There is a hole near the bottom of a tank. The water is 36 cm deep, and it runs out.", xn:"minutes", x1:"minute", dx:1, ys:[36, 25, 16, 9, 4, 1, 0], u:"cm", it:"the depth", ax:"Depth (cm)", Y:39, sq:t => (6 - t) * (6 - t), verb:"drop",
      mean:["It keeps emptying, more and more slowly", "It empties faster and faster", "It starts to fill up again"] },
    { id:"tower", lv:"a c", t:"Dropped from a tower", s:"Science", th:"ball", say:"A ball is dropped from the top of a tower. It is 80 m up.", xn:"seconds", x1:"second", dx:1, ys:[80, 75, 60, 35, 0], u:"m", ab:true, it:"its height", ax:"Height (m)", Y:88, sq:t => 80 - 5 * t * t, verb:"drop",
      mean:["It falls faster and faster", "It falls more and more slowly", "It goes back up"], opp:{ q:"how far it has fallen", ax:"Distance fallen (m)", it:"the distance fallen" } },
    { id:"views", lv:"a", t:"A video goes viral", s:"Digital", th:"views", say:"50 people have seen a video. Every hour, the total doubles.", xn:"hours", x1:"hour", dx:1, ys:[50, 100, 200, 400, 800], u:"", it:"the total", ax:"People who have seen it", Y:860, sq:t => 50 * Math.pow(2, t), verb:"grow",
      mean:["More new people see it every hour than the hour before", "The same number of new people see it every hour", "Fewer new people see it every hour"] },
    { id:"charge", lv:"a b", t:"Charging a phone", s:"Science", th:"bolt", say:"A flat phone is plugged in. Someone looks at it every 20 minutes.", xn:"minutes", x1:"minute", dx:20, ys:[0, 40, 64, 80, 90, 96], u:"%", ab:true, it:"the charge", ax:"Charge (%)", Y:108, verb:"grow",
      mean:["It keeps charging, more and more slowly", "It charges faster and faster", "It is losing charge"] },
    { id:"tea", lv:"b", t:"A cup of tea cools", s:"Science", th:"tea", say:"A cup of tea is made with hot water. The room is at 22 °C.", xn:"minutes", x1:"minute", dx:10, ys:[90, 71, 57, 47, 40, 35], u:"°C", ab:true, it:"the temperature", ax:"Temperature (°C)", Y:98, verb:"drop",
      mean:["It keeps cooling, more and more slowly", "It cools faster and faster", "It starts to warm up again"] },
    { id:"cold", lv:"b", t:"Out of the fridge", s:"Science", th:"can", say:"A cold drink is taken out of the fridge. The room is at 26 °C.", xn:"minutes", x1:"minute", dx:10, ys:[4, 11, 16, 19, 21], u:"°C", ab:true, it:"the temperature", ax:"Temperature (°C)", Y:25, verb:"grow",
      mean:["It keeps getting warmer, more and more slowly", "It gets warmer, faster and faster", "It is getting colder"] },
    { id:"car", lv:"b", t:"Away from the lights", s:"Speed", th:"car", say:"The lights turn green, and an electric car pulls away.", xn:"seconds", x1:"second", dx:1, ys:[0, 2, 8, 18, 32, 50], u:"m", it:"the distance", ax:"Distance (m)", Y:55, sq:t => 2 * t * t, verb:"grow",
      mean:["It goes further every second than the second before", "It goes the same distance every second", "It goes less far every second"] },
    { id:"vase", lv:"b", t:"A vase with straight sides", s:"Volume", th:"tap", say:"A steady tap fills a vase with straight sides.", xn:"seconds", x1:"second", dx:2, ys:[0, 5, 10, 15, 20, 25], u:"cm", it:"the depth", ax:"Depth (cm)", Y:28, sq:t => 2.5 * t, verb:"grow",
      mean:["The depth goes up by the same amount every time", "The depth stays the same", "It fills faster and faster"] },
    { id:"loan", lv:"b c", t:"Paying off a home", s:"Money", th:"loan", say:"A family borrows $500 000 to buy a home. They pay the same amount every month for 30 years.", note:"The interest is 6% a year.", xn:"years", x1:"year", dx:5, ys:[500, 465, 418, 355, 270, 155, 0], k:true, ab:true, it:"the amount they owe", hd:"Owing", ax:"Still owing ($ thousands)", Y:540, verb:"drop",
      mean:["They pay it off slowly at first, and then faster and faster", "They pay it off quickly at first, and then more and more slowly", "They owe more and more"], opp:{ q:"how much they have paid off", ax:"Paid off ($ thousands)", it:"what they have paid off" } },
    { id:"sun", lv:"c", t:"A sunflower grows", s:"Science", th:"sun", say:"Scientists measured sunflowers as they grew. These heights are 14 days apart.", note:"Real data, from Reed and Holland, 1919. Day 0 is their first measurement.", xn:"days", x1:"day", dx:14, ys:[18, 68, 131, 206, 247, 254], u:"cm", it:"its height", ax:"Height (cm)", Y:275, verb:"grow", part:{ at:35, n:3, k:[[1, 1], [1, -1]], opts:["Between day 28 and day 42, where it is steepest", "At day 70, where it is tallest", "It is all one part"], why:["Yes. Up to there the steps get bigger. After it, they get smaller.", "That is the end. Look for where the steps stop getting bigger.", "The steps get bigger, and then they get smaller."] },
      when:{ hl:[28, 42], q:"When is it growing fastest?", opts:["In the middle, where the graph is steepest", "At the end, where the graph is highest", "At the start"], why:["Yes. Steepest is fastest: about 75 cm in 14 days.", "It is tallest then. But it only grew 7 cm in the last 14 days.", "It grew 50 cm in the first 14 days. Look for the biggest step."] } },
    { id:"tide", lv:"c", t:"The tide comes in", s:"Geography", th:"tide", say:"It is low tide at a jetty. The water rises for 6 hours, until high tide.", tipS:"Sailors estimate it like this. It is called the rule of twelfths: 1, 2, 3, 3, 2 and 1 twelfths of the rise.", xn:"hours", x1:"hour", dx:1, ys:[.4, .5, .7, 1, 1.3, 1.5, 1.6], u:"m", ab:true, it:"the depth", ax:"Depth (m)", Y:1.8, verb:"grow", part:{ at:3, n:3, k:[[1, 1], [1, -1]], opts:["After 3 hours, where it is steepest", "After 6 hours, at high tide", "It is all one part"], why:["Yes. Up to there the steps get bigger. After it, they get smaller.", "That is the end. Look for where the steps stop getting bigger.", "The steps get bigger, and then they get smaller."] },
      when:{ hl:[2, 4], q:"When does the water rise fastest?", opts:["Halfway between low tide and high tide", "At high tide", "At low tide"], why:["Yes. That is where the graph is steepest: 0.3 m in an hour.", "The water is deepest then. But it has almost stopped rising.", "It has only just started to rise: 0.1 m in the first hour."] } },
    { id:"hit", lv:"c", t:"Straight up", s:"Science", th:"up", say:"A ball is hit straight up. It goes up, and it comes back down.", xn:"seconds", x1:"second", dx:1, ys:[0, 25, 40, 45, 40, 25, 0], u:"m", ab:true, it:"its height", ax:"Height (m)", Y:50, sq:t => 30 * t - 5 * t * t, verb:"change", part:{ at:3, n:3, k:[[1, -1], [-1, 1]], opts:["After 3 seconds, at the top", "After 1 second, on the way up", "After 6 seconds, when it lands"], why:["Yes. It stops going up, and starts to come down.", "It is still going up after 1 second.", "That is the end. Look for where it stops going up."] },
      when:{ hl:[2, 4], q:"When is it moving slowest?", opts:["Near the top, where the graph is nearly flat", "Just before it lands", "Just after it is hit"], why:["Yes. The smallest steps are at the top.", "Its height is low then. But the steps are the biggest there, so it is going fast.", "The first step is one of the biggest: it is going fast."] } }
  ];

  /* ---------------- tab 3: trips ----------------
     parts [seconds, speed at the start, speed at the end, which way (1 away, −1 back)]. The speed changes evenly in a part, so a part where it changes is a curve and every other part is straight */
  const TRIP = [
    { id:"bus", lv:"a", t:"From stop to stop", s:"Distance", th:"bus", who:"The bus", he:"it", say:"A bus drives from one stop to the next.", from:"the first stop", ax:"Distance from the first stop (m)", d0:0, parts:[[20, 0, 15, 1], [30, 15, 15, 1], [20, 15, 0, 1]], X:80, Y:800, yg:100, xg:10 },
    { id:"lift", lv:"a b", t:"Up and down in the lift", s:"Height", th:"lift", who:"The lift", he:"it", say:"A lift goes up, waits with its doors open, and comes down again.", from:"the ground", ax:"Height above the ground (m)", up:true, d0:0, parts:[[2, 0, 3, 1], [6, 3, 3, 1], [2, 3, 0, 1], [6, 0, 0, 0], [2, 0, 3, -1], [6, 3, 3, -1], [2, 3, 0, -1]], X:28, Y:28, yg:4, xg:2 },
    { id:"post", lv:"b", t:"To the post box and back", s:"Distance", th:"bike", who:"Mia", he:"she", say:"Mia rides from home to the post box, posts a letter and rides home.", from:"home", ax:"Distance from home (m)", d0:0, parts:[[10, 0, 6, 1], [40, 6, 6, 1], [10, 6, 0, 1], [20, 0, 0, 0], [10, 0, 7.5, -1], [30, 7.5, 7.5, -1], [10, 7.5, 0, -1]], X:140, Y:350, yg:50, xg:10 },
    { id:"jog", lv:"c", t:"Home from training", s:"Distance", th:"run", who:"Leo", he:"he", say:"Leo is at training, 600 m from home. He jogs, then slows down and walks.", from:"home", ax:"Distance from home (m)", d0:600, parts:[[10, 0, 3, -1], [100, 3, 3, -1], [10, 3, 1.5, -1], [170, 1.5, 1.5, -1], [10, 1.5, 0, -1]], X:320, Y:700, yg:100, xg:20 },
    { id:"train", lv:"c", t:"Slow down for the works", s:"Distance", th:"train", who:"The train", he:"it", say:"A train leaves a station. It has to go slowly past some track works.", from:"the station", ax:"Distance from the station (m)", d0:0, parts:[[20, 0, 20, 1], [20, 20, 20, 1], [10, 20, 10, 1], [20, 10, 10, 1], [10, 10, 20, 1], [10, 20, 20, 1], [20, 20, 0, 1]], X:120, Y:1600, yg:200, xg:10 }
  ];

  /* ---------------- tab 4: the same amount more, in inverse variation (y = k ÷ x) and in direct variation (y = m x) ---------------- */
  const HMS = m => { const s = Math.round(m * 60), a = Math.floor(s / 60), b = s % 60; return (a ? `${a}${NBS}min` : "") + (a && b ? NBS : "") + (b || !a ? `${b}${NBS}s` : ""); };
  const INV = [
    { id:"drive", lv:"a b c", t:"Which saves more time?", s:"Speed", say:"A trip is 10 km long.", k:600, dx:10, P:[[50, 60], [100, 110]], X:120, Y1:14, Y2:66, x0:10, xu:"km/h", xq:"speed", yq:"time", f:HMS, ax:"Time for 10 km (min)", xt:"Speed (km/h)", sign:true, more:"10 km/h more", gain:"saves", vq:"Which saves more time?", why50:"Yes. 50 km/h is 50 km in 60 minutes, so 10 km takes 60 ÷ 5.",
      bad:[[5, "50 ÷ 10 is how many trips you could do in an hour. How long is each one?"], [50, "In 50 minutes you would go much further. In 60 minutes you go 50 km."]], dir:{ m:1, q:"Now drive for 1 hour. How much further do you go for every 10 km/h more?", ok:"10 km further, every time", w1:"Less and less far", w2:"Further and further", ax:"Distance in 1 hour (km)", Y:125, u:"km", say:"In 1 hour, 10 km/h more is always 10 km further." }, left:"At 100 km/h the whole trip only takes 6 minutes, so there isn’t much time left to save.", leftQ:"Why does the same 10 km/h save less time at high speed?", leftW:["There is not much time left to save", "The car is using more fuel", "The trip gets longer"] },
    { id:"bill", lv:"a b", t:"Sharing a bill", s:"Money", say:"Some friends share a $60 bill equally. Then one more friend comes.", k:60, dx:1, P:[[2, 3], [5, 6]], X:8.6, Y1:36, Y2:66, x0:1, xu:"people", xq:"number of people", yq:"share", $:true, ax:"Each person pays ($)", xt:"Number of people", more:"1 more person", gain:"saves", vq:"Which saves each person more?", whole:true, why50:"Yes. $60 shared by 2 people is 60 ÷ 2.",
      bad:[[120, "That is 60 × 2. Sharing means that you divide."], [58, "That takes 2 off. Share the $60 between 2 people."]], dir:{ m:12, q:"Now everyone orders a $12 meal. How much more is the bill for every person who comes?", ok:"$12 more, every time", w1:"Less and less more", w2:"More and more", ax:"The whole bill ($)", Y:105, u:"$", say:"At $12 a meal, 1 more person is always $12 more." }, left:"With 5 people, each pays only $12, so there isn’t much left to save.", leftQ:"Why does 1 more person save less when there are more people?", leftW:["There is not much of each share left to save", "The bill gets bigger", "Some people don’t pay"] },
    { id:"econ", lv:"c", t:"Which change saves more fuel?", s:"Money", say:"Two families change their cars. Each new car goes 5 km further on every litre.", k:100, dx:5, P:[[5, 10], [15, 20]], X:27, Y1:23, Y2:23, x0:5, xu:"km per litre", xq:"distance on 1 litre", yq:"fuel", u:"L", ax:"Fuel for 100 km (L)", xt:"Distance on 1 litre (km)", more:"5 km more on a litre", gain:"saves", vq:"Which saves more fuel over 100 km?", why50:"Yes. 100 km ÷ 5 km for each litre is 20 L.",
      bad:[[500, "That is 100 × 5. Every litre takes the car 5 km, so divide."], [5, "That is how far it goes on 1 litre. How many litres for 100 km?"]], dir:{ m:40, q:"Now put 40 L in the tank. How much further does it go for every 5 km more on a litre?", ok:"200 km further, every time", w1:"Less and less far", w2:"Further and further", ax:"Distance on 40 L (km)", Y:1120, u:"km", say:"On 40 L, 5 km more on a litre is always 200 km further." }, left:"A car that does 15 km on a litre only needs 6.7 L for 100 km, so there isn’t much left to save.", leftQ:"Why does the same change save less for the second family?", leftW:["Their old car didn’t use much fuel to begin with", "Their new car is heavier", "They drive further"] }
  ];

  /* ---------------- tab 5: draw it from words ----------------
     parts [until, which way, how the steps change]; st the start: [lowest, highest] it can be, as parts of the scale; en the end, if the words say it. f a graph that works */
  const EXPO = (a, b, L) => t => Math.abs(L) < 1e-6 ? a + (b - a) * t : a + (b - a) * (Math.exp(L * t) - 1) / (Math.exp(L) - 1);
  const DRAW = [
    { id:"soup", lv:"a", t:"Hot soup", s:"Temperature", w:"A bowl of hot soup is left on the bench. It cools quickly at first, and then more and more slowly.", ax:"Temperature", xt:"Time", X:6, p:[[6, -1, -1]], st:[.55, 1, "hot, near the top"], v:[.92, .3] },
    { id:"skate", lv:"a", t:"Down the ramp", s:"Distance", w:"A skater starts from rest at the top of a ramp. She rolls faster and faster. Draw how far she has gone.", ax:"Distance gone", xt:"Time", X:6, p:[[6, 1, 1]], st:[0, .1, "at 0: she hasn’t gone anywhere yet"], v:[0, .92] },
    { id:"pool", lv:"a", t:"Filling a pool", s:"Volume", w:"A pool is empty. A pump fills it, and the pump never speeds up or slows down. Draw how much water is in the pool.", ax:"Water in the pool", xt:"Time", X:6, p:[[6, 1, 0]], st:[0, .1, "at 0: the pool is empty"], v:[0, .88] },
    { id:"balloon", lv:"a", t:"Let the air out", s:"Volume", w:"A blow-up mattress is full of air. When the plug is pulled out, the air rushes out at first, and then it comes out more and more slowly.", ax:"Air in the mattress", xt:"Time", X:6, p:[[6, -1, -1]], st:[.55, 1, "full, near the top"], v:[.94, .08] },
    { id:"vase2", lv:"b", t:"A vase", s:"Depth", w:"A vase already has some water in it. The depth <b>increases at a decreasing rate</b>.", ax:"Depth of the water", xt:"Time", X:6, p:[[6, 1, -1]], st:[.08, .5, "above 0: there is already some water"], v:[.22, .9] },
    { id:"drop2", lv:"b", t:"Dropped from a bridge", s:"Height", w:"A stone is dropped from a bridge. Its height above the river <b>decreases at an increasing rate</b>, until it hits the water.", ax:"Height above the river", xt:"Time", X:6, p:[[6, -1, 1]], st:[.55, 1, "high up, on the bridge"], en:[0, .1, "It has to end at 0: it hits the water."], v:[.92, 0] },
    { id:"ice", lv:"b", t:"Ice in a drink", s:"Mass", w:"Some ice is put in a drink. The mass of the ice <b>decreases at a decreasing rate</b>.", ax:"Mass of the ice", xt:"Time", X:6, p:[[6, -1, -1]], st:[.45, 1, "near the top: the ice hasn’t melted yet"], v:[.9, .1] },
    { id:"rumour", lv:"b", t:"A rumour", s:"People", w:"A few people know a rumour. The number who know it <b>increases at an increasing rate</b>.", ax:"People who know it", xt:"Time", X:6, p:[[6, 1, 1]], st:[0, .2, "near 0: only a few people know it"], v:[.05, .94] },
    { id:"tram", lv:"c", t:"A tram", s:"Distance", w:"A tram leaves a stop. Its distance from the stop <b>increases at an increasing rate</b>, then <b>at a constant rate</b>, then <b>at a decreasing rate</b> until it stops.", ax:"Distance from the stop", xt:"Time", X:6, p:[[2, 1, 1], [4, 1, 0], [6, 1, -1]], st:[0, .1, "at 0: it is at the stop"], v:[0, .2, .72, .92], L:[2.4, 0, -2.4] },
    { id:"rocket", lv:"c", t:"A toy rocket", s:"Height", w:"The fuel in a toy rocket runs out, and it is already above the ground. Its height <b>increases at a decreasing rate</b>, then <b>decreases at an increasing rate</b> until it lands.", ax:"Height above the ground", xt:"Time", X:6, p:[[2, 1, -1], [6, -1, 1]], st:[.1, .78, "above 0: it is already in the air"], en:[0, .1, "It has to end at 0: it lands."], v:[.69, .92, 0], L:[-2.2, 2.4], F:x => .92 - .0575 * (x - 2) * (x - 2) },
    { id:"bean", lv:"c", t:"A bean plant", s:"Height", w:"A bean plant has just come up. Its height <b>increases at an increasing rate</b>, and then <b>at a decreasing rate</b>.", ax:"Height of the plant", xt:"Time", X:6, p:[[3, 1, 1], [6, 1, -1]], st:[0, .15, "near 0: it has just come up"], v:[.04, .48, .92], L:[2.2, -2.2] },
    { id:"tank2", lv:"c", t:"A water tank", s:"Volume", w:"A tank is full. The water in it <b>decreases at a constant rate</b>, <b>stays the same</b> while nobody is using it, and then <b>increases at a decreasing rate</b>.", ax:"Water in the tank", xt:"Time", X:6, p:[[2, -1, 0], [4, 0, 0], [6, 1, -1]], st:[.6, 1, "near the top: the tank is full"], v:[.92, .32, .32, .86], L:[0, 0, -2.6] }
  ];
  const LISTS = { 1:CON, 2:VAR, 3:TRIP, 4:INV, 5:DRAW }, ctxOf = (t, id) => LISTS[t].find(z => z.id === id), onLv = (z, l) => z.lv.split(" ").includes(l);

  /* ---------------- a smooth curve through values that are the same distance apart ---------------- */
  function smooth(ys, dx){
    const n = ys.length - 1, D = difs(ys).map(v => v / dx), m = [];
    for(let i = 0; i <= n; i++) m[i] = i === 0 ? n > 1 ? 1.5 * D[0] - .5 * D[1] : D[0] : i === n ? n > 1 ? 1.5 * D[n - 1] - .5 * D[n - 2] : D[n - 1] : (D[i - 1] + D[i]) / 2;
    /* a value that only goes one way stays that way between the dots */
    for(let i = 0; i < n; i++){ if(D[i] === 0){ m[i] = m[i + 1] = 0; continue; } if(m[i] * D[i] < 0) m[i] = 0; if(m[i + 1] * D[i] < 0) m[i + 1] = 0; const a = m[i] / D[i], b = m[i + 1] / D[i], r = Math.hypot(a, b); if(r > 3){ m[i] = 3 * a / r * D[i]; m[i + 1] = 3 * b / r * D[i]; } }
    return x => { const i = clamp(Math.floor(x / dx + 1e-9), 0, n - 1), t = clamp(x / dx - i, 0, 1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * dx * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * dx * m[i + 1]; };
  }

  /* ---------------- questions ---------------- */
  const FIRST = { 1:{ a:"pay20", b:"pay28", c:"air" }, 2:{ a:"tank", b:"tea", c:"sun" }, 3:{ a:"bus", b:"post", c:"train" }, 4:{ a:"drive", b:"drive", c:"drive" }, 5:{ a:"soup", b:"vase2", c:"tram" } };
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const id = S.set["c" + t]; return { tab:t, kind:"q", id:id !== "mix" && ctxOf(t, id) ? id : FIRST[t][LVL()], lvl:LVL() }; }; });
  const lastIds = {};
  function makeQ(t, set){
    const one = set["c" + t], L = LISTS[t].filter(z => one !== "mix" ? z.id === one : onLv(z, set.lvl)), old = lastIds[t] || [], F = L.filter(z => !old.includes(z.id)), z = pick(F.length ? F : L);
    lastIds[t] = [z.id].concat(old).slice(0, Math.max(0, Math.min(L.length - 1, 3))); return { tab:t, kind:"q", id:z.id, lvl:set.lvl, n:one !== "mix" ? rnd(1, 1e6) : 0 };
  }
  /* a friendly step with at most n of them */
  const NICE = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6], niceN = (top, n) => NICE.find(z => top / z <= n + 1e-9) || 1e6;
  function derive(q){
    if(q.tab === 1){ const C = q.own ? ownLine(q.o) : ctxOf(1, q.id), n = Math.round(C.X / C.dx), xs = Array.from({ length:n + 1 }, (_, i) => r6(i * C.dx)), f = x => C.c + C.m * x, ys = xs.map(x => r6(f(x))); return { C, n, xs, ys, f, d:Math.sign(C.m), t:0, st:r6(C.m * C.dx), D:difs(ys), X:C.X, Y:C.Y, yg:niceN(C.Y, 10), direct:C.c === 0 }; }
    if(q.tab === 2){ const C = q.own ? ownList(q.o) : ctxOf(2, q.id), n = C.ys.length - 1, xs = C.ys.map((_, i) => r6(i * C.dx)), D = difs(C.ys), K = C.part ? null : C.own ? C.kd : kindD(D); return { C, n, xs, ys:C.ys, f:C.sq || smooth(C.ys, C.dx), D, d:K ? K.d : C.part.k[0][0], t:K ? K.t : null, two:C.part || null, X:r6(n * C.dx), Y:C.Y, yg:niceN(C.Y, 10) }; }
    if(q.tab === 3){ const C = ctxOf(3, q.id), P = []; let t = 0, d = C.d0; C.parts.forEach(([dt, a, b, dir], i) => { const dd = r6(dir * (a + b) / 2 * dt); P.push({ i, n:"ABCDEFGH"[i], t0:t, t1:r6(t + dt), dt, a, b, dir, d0:d, d1:r6(d + dd), dd, k:dir === 0 ? "stop" : a === b ? "steady" : b > a ? "faster" : "slower" }); t = r6(t + dt); d = r6(d + dd); });
      const at = x => P.find(p => x < p.t1 - 1e-9) || P[P.length - 1], f = x => { const p = at(clamp(x, 0, t)), s = clamp(x, p.t0, p.t1) - p.t0; return p.d0 + p.dir * (p.a * s + (p.b - p.a) * s * s / (2 * p.dt)); }, v = x => { const p = at(clamp(x, 0, t)), s = clamp(x, p.t0, p.t1) - p.t0; return p.dir ? p.a + (p.b - p.a) * s / p.dt : 0; };
      return { C, P, T:t, f, v, at, vm:Math.max(...P.map(p => Math.max(p.a, p.b))), X:C.X, Y:C.Y, yg:C.yg, end:d }; }
    if(q.tab === 4){ const C = q.own ? ownTrip(q.o) : ctxOf(4, q.id), f = x => C.k / x, [p1, p2] = C.P, s1 = f(p1[0]) - f(p1[1]), s2 = f(p2[0]) - f(p2[1]), xs = []; for(let x = C.x0; x <= C.X + 1e-9; x = r6(x + C.dx)) xs.push(x); return { C, f, s1, s2, xs, ys:xs.map(f), n:xs.length - 1, X:C.X, d:-1, t:-1 }; }
    const C = ctxOf(5, q.id), P = []; let a = 0; C.p.forEach(([b, d, t], i) => { P.push({ i, a, b, d, t, y0:C.v[i], y1:C.v[i + 1], L:C.L ? C.L[i] : t * 2.4 }); a = b; }); const g = P.map(p => EXPO(p.y0, p.y1, p.d ? p.L : 0)); return { C, P, X:C.X, f:C.F || (x => { const p = P.find(z => x <= z.b + 1e-9) || P[P.length - 1]; return g[p.i](clamp((x - p.a) / (p.b - p.a), 0, 1)); }), n:6 };
  }
  function okQ(){ return { ok:true }; }
  const qSig = q => JSON.stringify([q.tab, q.id, q.o || 0, q.n || 0]);
  function outcomeOf(q){ return ["MA5-RAT-P-02", ["", "Path: analyse graphs that are increasing or decreasing at a constant rate", "Path: describe the rate of change of a graph, such as increasing at a decreasing rate", "Path: interpret distance–time graphs when the speed is variable", "Path: describe the rate of change in direct and inverse variation", "Path: draw a graph from a description of a variable rate of change"][q.tab] || "", true]; }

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


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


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


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["step", "row", "name", "rate", "direct", "bend", "zero", "way", "size", "part", "nameA", "nameB", "opp", "when", "ends", "straight", "one", "pairB", "dir", "zoe", "fast"].concat("ABCDEFGH".split("").map(x => "p" + x));
  const mark = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${[].concat(ok).includes(v) ? "Yes." : "Look again."}`; };
  /* the four names, as choices: a is the right one */
  const NAMEW = (d, t, D, d2, t2) => (d2 !== d ? `It goes ${d > 0 ? "up" : "down"}, so the first word is <b>${DW(d)}</b>. ` : "") + (t2 !== t ? t === 0 ? "The steps are all the same size, so the rate is <b>constant</b>." : `The steps get ${t > 0 ? "bigger" : "smaller"}${D ? `: ${D}` : ""}. So it is at <b>${RW(t)}</b>.` : "");
  function nameOpts(d, t, D){
    const o = t === 0 ? [[d, 0], [-d, 0], [d, d], [d, -d]] : [[d, t], [d, -t], [-d, t], [-d, -t]], L = "abcd";
    return { opts:o.map(([x, y], i) => [L[i], cap(NM(x, y))]), why:Object.assign({ a:`Yes: it goes ${d > 0 ? "up" : "down"}, and the steps ${t === 0 ? "stay the same" : `get ${t > 0 ? "bigger" : "smaller"}`}.` }, Object.fromEntries(o.slice(1).map(([x, y], i) => [L[i + 1], NAMEW(d, t, D, x, y)]))) };
  }
  function stepsFor(add0, q, R, set){
    const add = (id, t, tip, o) => {
      if(o && o.ask && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id);
      if(o && o.ask) o.ask.q = NB(o.ask.q);
      if(o && o.ask && o.w) o.w = o.w.map(x => Object.assign(typeof x === "string" ? { h:x } : x, x.gate === false ? {} : { gate:id }));
      add0(id, t, tip, o);
    };
    [null, stepsCon, stepsVar, stepsTrip, stepsMore, stepsDraw][q.tab](add, q, R, set);
  }
  /* the table in the record: the steps are written between the rows once the class has met them */
  const heads = C => ({ hx:C.own && !/^[a-z ]{4,}$/.test(C.xn) ? C.xn : cap(C.xn), hy:C.hd || cap(C.it.replace(/^(its|his|her|the|what) /, "").replace(/^they /, "")) + (C.k === true ? "<small>$ thousands</small>" : C.u && !C.$ ? `<small>${C.u}</small>` : C.$ ? "<small>$</small>" : "") });
  const tabV = v => vs(v, 2);
  function tableR(R, id){
    const C = R.C, H = heads(C), on = id && told(id) || id && S.step > IDX[id];
    return recTable(R.xs.map((x, i) => [x, R.ys[i]]), Object.assign(H, { st:(r, p) => on ? { h:(r[1] >= p[1] ? "+" : MINUS) + tabV(Math.abs(r6(r[1] - p[1]))), z:r[1] === p[1] } : null }));
  }
  const listD = D => D.map(v => tabV(Math.abs(v))).join(", ");
  const everyT = C => C.dx === 1 ? `every ${C.x1}` : `every ${wide(C)}`;
  const nameL = (d, t, pre) => ({ h:`${pre ? `<small class="nmP">${pre}</small>` : ""}${NMH(d, t)}`, ans:true });

  /* ---------------- tab 1: the same every time ---------------- */
  function stepsCon(add, q, R, set){
    const C = R.C, lv = q.lvl || "b", up = R.d > 0, It = cap(C.it), st = val(C, Math.abs(R.st)), ev = everyT(C), go = up ? "up" : "down", rate = per(C, C.m), zero = C.c === 0;
    add("draw", "Watch it change", `A dot is marked ${ev}.`, { dur:3000, lin:.12, w:[{ h:() => tableR(R, "step"), tab:true }] });
    const y1 = R.ys[1], y2 = R.ys[2], seen = zero ? y2 : y1, sx = zero ? 2 * C.dx : C.dx;
    add("step", "Look at the steps", `Go across ${wide(C)}, then ${go} to the next dot.`, { ask:{ ms:1900, q:`How much does ${C.it} change ${ev}?`, ok:"a", opts:[["a", `It goes ${go} by ${st}`], ["b", "By a different amount each time"], ["c", `It goes ${go} by ${val(C, seen)}`]],
      why:{ a:"Yes: by the same amount, every time.", b:`Look at any two dots that are next to each other. It always goes ${go} by ${st}.`, c:`${val(C, seen)} is where it is after ${xW(C, sx)}. How far is it from one dot to the next?` } } });
    const rowW = up ? { a:"Yes. It is the same step every time, so it is a <b>constant rate</b>.", b:`It is ${C.it} that gets bigger. Every step is ${st}.`, c:`Every step is ${st}.` } : { a:"Yes. It is the same step every time, so it is a <b>constant rate</b>.", b:`Every step is ${st}.`, c:`It is ${C.it} that gets smaller. Every step is ${st}.` };
    if(set.pre) add("row", "Put the steps in a row", "Slide every step straight down, so that they all stand on the axis.", { ask:{ ms:2300, q:"What will the row look like?", ok:"a", opts:[["a", "The steps are all the same size"], ["b", "The steps get bigger"], ["c", "The steps get smaller"]], why:rowW }, w:[SENT("The same step every time: a <b>constant rate</b>.")] });
    else add("row", "Put the steps in a row", "They are all the same size. The same step every time is a <b>constant rate</b>.", { dur:2600, w:[SENT("The same step every time: a <b>constant rate</b>.")] });
    const nm = up ? { opts:[["a", "Increasing at a constant rate"], ["b", "Increasing at an increasing rate"], ["c", "It is constant"], ["d", "Decreasing at a constant rate"]], why:{ a:`Yes: ${C.it} goes up, and the step stays the same.`, b:`${It} increases. But the step doesn’t get any bigger, so the rate doesn’t increase.`, c:"If it were constant, the graph would be flat. It is the <b>rate</b> that is constant.", d:"The rate is constant. But it goes up, so it is increasing." } }
      : { opts:[["a", "Decreasing at a constant rate"], ["b", "Decreasing at a decreasing rate"], ["c", "It is constant"], ["d", "Increasing at a constant rate"]], why:{ a:`Yes: ${C.it} goes down, and the step stays the same.`, b:`${It} decreases. But the step doesn’t get any smaller, so the rate doesn’t decrease.`, c:"If it were constant, the graph would be flat. It is the <b>rate</b> that is constant.", d:"The rate is constant. But it goes down, so it is decreasing." } };
    if(lv === "a") nm.opts = nm.opts.slice(0, 3);
    add("name", "Give it its name", "Two things to say: which way it goes, and what the step does.", { ask:{ q:`How is ${C.it} changing?`, ok:"a", opts:nm.opts, why:nm.why }, w:[nameL(R.d, 0)] });
    const m = vs(C.m, 4), each = `${val(C, Math.abs(C.m))} every ${C.x1}`, bad = C.dx !== 1 ? [`${vs(R.st)}: it goes ${go} by ${val(C, Math.abs(R.st))} every ${C.x1}`, `${st} is for ${wide(C)}. Divide by ${vs(C.dx)} to get the change for 1 ${C.x1}.`]
      : up ? [`${vs(R.ys[R.n])}: that is where it ends`, `The gradient isn’t a height. It is the step up for every 1 across.`] : [`${vs(-C.m)}: it goes up by ${each}`, "The line goes down from left to right, so its gradient is negative."];
    const bad2 = zero ? ["0: it starts at 0", "That is where the line starts, not how steep it is."] : [`${vs(C.c)}: it starts at ${val(C, C.c)}`, "That is where the line starts, not how steep it is."];
    add("rate", "The gradient is the rate", "Gradient is the step up (or down), divided by the step across.", { ask:{ ms:1000, q:"What is the gradient, and what does it tell you?", ok:"a", opts:[["a", `${m}: it goes ${go} by ${each}`], ["b", bad[0]], ["c", bad2[0]]], why:{ a:`Yes. The gradient of the line is the <b>rate of change</b>: ${rate}${up ? "" : ", going down"}.`, b:bad[1], c:bad2[1] } },
      w:[{ h:EQ(`gradient = ${C.dx === 1 ? m : `${FR(vs(R.st), vs(C.dx))} = ${m}`}`) }, SENT(`${up ? "It increases" : "It decreases"} at <b>${rate}</b>.`)] });
    const st0 = val(C, C.c);
    add("direct", "Is it direct variation?", "Direct variation has a constant rate too. What else does it need?", { ask:{ ms:900, q:`Is ${C.it} in direct variation with the number of ${C.xn}?`, ok:"a", opts:zero ? [["a", "Yes: a straight line through (0, 0)"], ["b", "No: direct variation is a curve"], ["c", "No: its rate is constant"]] : [["a", `No: it doesn’t start at 0`], ["b", "Yes: it is a straight line"], ["c", "Yes: its rate is constant"]],
      why:zero ? { a:`Yes. So direct variation always <b>increases at a constant rate</b>, and ${LV("k")} is the rate.`, b:`Direct variation, ${EQ(`${LV("y")} = ${LV("k")}${LV("x")}`)}, is a straight line. Inverse variation is the curve.`, c:"Direct variation always has a constant rate. That rate is " + LV("k") + "." } : { a:`Yes: it starts at ${st0}. The rate is constant, but it isn’t direct variation.`, b:`That isn’t enough. The line has to go through (0, 0), and this one starts at ${st0}.`, c:`That isn’t enough. It has to start at 0 as well, and this one starts at ${st0}.` } },
      w:[SENT(zero ? "<b>Direct variation</b> increases at a constant rate, from (0, 0)." : "A constant rate, but not direct variation: it doesn’t start at 0.")] });
    if(lv === "c" && !C.own){
      const zx = up ? null : r6(-C.c / C.m), t = up ? r6(2 * C.X) : zx, y = up ? r6(C.c + C.m * t) : 0;
      add("zero", "If it keeps going", "At a constant rate, you can work out what comes next. In real life, check that the rate would stay the same.", { ask:{ ms:900, q:up ? `At this rate, what is ${C.it} after ${xW(C, t)}?` : `At this rate, when does ${C.it} get to ${val(C, 0)}?`, ok:"a", opts:up ? [["a", val(C, y)], ["b", val(C, r6(2 * R.ys[R.n]))], ["c", val(C, r6(C.m * t))]] : [["a", `At ${xW(C, t)}`], ["b", `At ${xW(C, r6(t / 2))}`], ["c", "Never"]],
        why:up ? { a:`Yes: ${val(C, C.c)} + ${vs(C.m)} × ${vs(t)}.`, b:`That doubles the ${val(C, C.c)} it started with as well. Only the change doubles.`, c:`That is how much it changes. It started at ${val(C, C.c)}.` } : { a:`Yes: ${vs(C.c)} ÷ ${vs(-C.m, 4)} = ${vs(t)}.`, b:`At that point it is still ${val(C, r6(C.c / 2))}.`, c:"A straight line that goes down gets to the axis. Read it from the graph, or divide." } }, w:[{ h:NUM(up ? `${vs(C.c)} + ${vs(C.m)} × ${vs(t)} = ${vs(y)}` : `${vs(C.c)} ÷ ${vs(-C.m, 4)} = ${vs(t)}`) }] });
    }
    if(set.real && C.bend) add("bend", "What would bend it?", "A constant rate is a straight line. Something changes, so choose one and watch the line.", { ask:{ ms:1500, q:"Which of these would bend the graph?", ok:"a", opts:["a", "b", "c"].map((x, i) => [x, C.bend[i]]), why:{ a:`Yes. ${C.bw}`, b:"That changes where the line starts. The rate is the same, so the line is just as steep, and just as straight.", c:"Then the dots are closer together or further apart. But they are on the same line: the rate hasn’t changed." } }, w:[SENT("If the rate changes, the graph bends.")] });
    add("live", "Explore", "Drag the two ends of the line. When is it direct variation?", { dur:900, side:conCard, sideKey:"live" });
  }

  /* ---------------- tab 2: two questions, one name ---------------- */
  const PLACE = { a:"at the start", b:"at the end", c:"the same all the way", d:"in the middle" };
  const mostOf = R => { const C = R.C; if(R.two) return C.id === "hit" ? ["a", "b"] : ["d"]; return R.t === 0 ? ["c"] : R.t > 0 ? ["b"] : ["a"]; };
  /* things that were measured are only ever about the same */
  const aboutO = N => (Object.keys(N.why).forEach(k => { N.why[k] = N.why[k].replace("steps stay the same", "steps stay about the same").replace("are all the same size", "are all about the same size"); }), N);
  function stepsVar(add, q, R, set){
    const nameO = (d, t, D) => R.C.own && (R.C.part || R.C.kd && R.C.kd.rough) ? aboutO(nameOpts(d, t, D)) : nameOpts(d, t, D), C = R.C, lv = q.lvl || "b", two = R.two, ev = everyT(C), It = cap(C.it), own = !!C.own, D = listD(R.D), go = R.d > 0 ? "up" : "down", most = mostOf(R), clear = R.t != null;
    if(set.pre && !own) add("most", "Predict first", `${It} starts at ${val(C, R.ys[0])}.`, { ask:{ hold:true, keep:true, q:`When do you think ${C.it} will change the most?`, ok:most[0], also:most, opts:[["a", "At the start"]].concat(two ? [["d", "In the middle"]] : [], [["b", "At the end"], ["c", "The same all the way"]]) } });
    add("draw", "Watch it change", `A dot is marked ${ev}.`, { dur:4200, lin:.1, tipNow:() => `A dot is marked ${ev}.${mark("most", { a:"it changes the most " + PLACE.a, b:"it changes the most " + PLACE.b, c:"it changes the same all the way", d:"it changes the most " + PLACE.d }, most)}`, w:[{ h:() => tableR(R, IDX.steps != null ? "steps" : "size"), tab:true }] });
    if(two){
      const P = C.part;
      add("part", "Find where it changes", "This graph has two parts. Something is different in the second one.", { ask:{ ms:900, q:"Where does one part change to the next?", ok:"a", opts:["a", "b", "c"].map((x, i) => [x, P.opts[i]]), why:{ a:P.why[0], b:P.why[1], c:P.why[2] } } });
      add("steps", "Look at the steps", `Go across ${wide(C)}, then ${P.k[1][0] !== P.k[0][0] ? "up or down" : "up"} to the next dot.${C.tipS ? " " + C.tipS : ""}`, { dur:2200 });
      [["nameA", 0, "The first part", R.D.slice(0, P.n)], ["nameB", 1, "The second part", R.D.slice(P.n2 != null ? P.n2 : P.n)]].forEach(([id, i, t, Z]) => { const [d, tt] = P.k[i], N = nameO(d, tt, listD(Z)); add(id, t, "Which way does it go? What do the steps do?", { ask:{ ms:2200, q:i ? "How is it changing after that?" : "How is it changing up to there?", ok:"a", opts:N.opts, why:N.why }, w:[nameL(d, tt, i ? "Then" : "At first")] }); });
      const W = C.when; if(W) add("when", "Read the whole graph", "How high it is, and how fast it is changing, are two different things.", { ask:{ ms:900, q:W.q, ok:"a", opts:["a", "b", "c"].map((x, i) => [x, W.opts[i]]), why:{ a:W.why[0], b:W.why[1], c:W.why[2] } }, w:[SENT("Fastest is where the graph is <b>steepest</b>, not where it is highest.")] });
      add("live", "Explore", "Drag the middle of the curve to bend it. Or choose one of the six.", { dur:900, side:bendCard, sideKey:"live" }); return;
    }
    add("way", "First question", "Read the graph from left to right.", { ask:{ ms:700, keep:true, q:"Is it going up or down?", ok:R.d > 0 ? "a" : "b", opts:[["a", "Up: it is increasing"], ["b", "Down: it is decreasing"]], why:{ a:R.d > 0 ? "Yes. That is the first word of its name." : "Read from left to right: it gets lower.", b:R.d < 0 ? "Yes. That is the first word of its name." : "Read from left to right: it gets higher." } } });
    if(!clear){
      add("steps", "Look at the steps", `Go across ${wide(C)}, then ${go} to the next dot.`, { dur:2200 });
      add("row", "Put the steps in a row", "Slide every step straight down, so that they all stand on the axis.", { dur:2600, say:"Where do the steps get bigger? Where do they get smaller, or stay about the same?" });
      add("live", "Explore", "Drag the middle of the curve to bend it. Or choose one of the six.", { dur:900, side:bendCard, sideKey:"live" }); return;
    }
    const rough = own && C.kd.rough ? " Measuring is never exact, so look at the whole row." : "";
    const wrongS = { b:`Look at the row: ${D}. The steps get ${R.t > 0 ? "bigger" : "smaller"}.`, s:`Look at the row: ${D}. The steps stay ${rough ? "about " : ""}the same.` }, sOK = R.t > 0 ? "a" : R.t < 0 ? "b" : "c";
    const why = {}; ["a", "b", "c"].forEach(x => { why[x] = x === sOK ? `Yes: ${D}.${rough}` : R.t === 0 ? wrongS.s : R.d < 0 && x === "b" ? `It is ${C.it} that gets smaller. Look at the row: the steps get bigger.` : R.d > 0 && x === "a" ? `It is ${C.it} that gets bigger. Look at the row: the steps get smaller.` : wrongS.b; });
    if(lv === "a" || own){
      add("steps", "Look at the steps", `Go across ${wide(C)}, then ${go} to the next dot.`, { dur:2200 });
      add("size", "Second question", "Slide every step straight down, so that they all stand on the axis.", { ask:{ ms:2600, keep:true, q:"What happens to the size of the steps?", ok:sOK, opts:[["a", "They get bigger"], ["b", "They get smaller"], ["c", `They stay ${rough ? "about " : ""}the same`]], why } });
    }
    else add("size", "Second question", "The steps will show you. Say what you think first.", { ask:{ ms:4200, keep:true, q:"Is the graph getting steeper or flatter?", ok:sOK, opts:[["a", "Steeper: the steps get bigger"], ["b", "Flatter: the steps get smaller"], ["c", "Neither: the steps stay the same"]], why } });
    const N = nameO(R.d, R.t, D);
    add("name", "One name", "Put your two answers together: the way it goes, then what the steps do.", { ask:{ ms:900, q:`How is ${C.it} changing?`, ok:"a", opts:lv === "a" ? N.opts.slice(0, 3) : N.opts, why:N.why }, w:[nameL(R.d, R.t), { h:six(R.d, R.t), tab:true }] });
    if(C.mean){
      const small = `The steps get ${R.t > 0 ? "bigger" : "smaller"}: ${D}.`, dirW = `It keeps going ${go}. Only the steps get ${R.t > 0 ? "bigger" : "smaller"}.`, mw = R.t === 0 ? ["It isn’t the depth that stays the same. It is the step.", "The steps are all the same size, so it never speeds up."] : R.t > 0 && R.d > 0 ? [small, small] : [small, dirW];
      add("mean", "What does it mean?", "The name is about the graph. Now say what is happening in the story.", { ask:{ q:"What does that tell you?", ok:"a", opts:["a", "b", "c"].map((x, i) => [x, C.mean[i]]), why:{ a:R.t === 0 ? "Yes: the same step, every time." : `Yes: every step is ${R.t > 0 ? "bigger" : "smaller"} than the one before.`, b:mw[0], c:mw[1] } }, w:[SENT(`${C.mean[0]}.`)] });
    }
    if(lv === "c" && C.opp){ const O2 = nameO(-R.d, R.t, D); add("opp", "The other way of telling it", "It is the same story. This time the graph shows the other side of it.", { ask:{ ms:2200, q:`Now graph ${C.opp.q} instead. What is its name?`, ok:"a", opts:O2.opts, why:Object.assign(O2.why, { a:`Yes. Now it goes ${R.d > 0 ? "down" : "up"}, so the first word changes. The steps are the same size as before.` }) }, w:[nameL(-R.d, R.t, cap(C.opp.it))] }); }
    add("live", "Explore", "Drag the middle of the curve to bend it. Or choose one of the six.", { dur:900, side:bendCard, sideKey:"live" });
  }

  /* ---------------- tab 3: a trip with straight and curved parts ---------------- */
  const KW = { faster:"Speeding up", slower:"Slowing down", steady:"Going at a steady speed", stop:"Not moving" };
  const kindP = p => p.k === "stop" ? null : [p.dir, p.k === "faster" ? 1 : p.k === "slower" ? -1 : 0];
  const farW = (C, d) => d === 0 ? C.up ? "on the ground" : `at ${C.from}` : C.up ? `${vs(d)}${NBS}m up` : `${vs(d)}${NBS}m from ${/^the /.test(C.from) ? "it" : C.from}`;
  function stepsTrip(add, q, R, set){
    const C = R.C, lv = q.lvl || "b", P = R.P, who = C.who, he = C.he, D = C.up ? "height" : "distance", top = Math.max(...P.map(p => Math.max(p.d0, p.d1))), end = R.end, by = n => P[n];
    const play = first => add("play", first ? "Watch the trip" : "Now watch it", first ? "Watch the graph, the road and the speedometer." : "Check your answers against the speedometer.", { dur:9000, lin:.06, side:(k, e) => dialCard(R.T * (k === S.step ? e : 1)), sideKey:"dial" });
    if(lv === "a") play(true);
    const E = [[C.d0, end]], alt = [[C.d0, C.d0 === 0 && end === 0 ? top : 0], [top, 0], [0, top], [0, 0]]; alt.forEach(z => { if(E.length < 3 && !E.some(y => y[0] === z[0] && y[1] === z[1])) E.push(z); });
    const eW = z => z[0] === z[1] ? `Both ${farW(C, z[0])}` : z[0] === 0 ? `Starts ${farW(C, z[0])}, finishes ${farW(C, z[1])}` : `Starts ${C.up || !/^the /.test(C.from) ? farW(C, z[0]) : `${vs(z[0])}${NBS}m from ${C.from}`}, finishes ${farW(C, z[1])}`;
    add("ends", "Start and finish", "Read the height of the graph at each end.", { ask:{ ms:900, q:`Where does ${who === "Mia" || who === "Leo" ? who : who.toLowerCase()} start and finish?`, ok:"a", opts:E.map((z, i) => ["abc"[i], eW(z)]), why:{ a:"Yes. Read it from the two ends of the graph.", b:`Look at the ${E[1][0] !== C.d0 ? "first" : "last"} point. How high is it?`, c:`Look at the ${E[2][0] !== C.d0 ? "first" : "last"} point. How high is it?` } }, w:[SENT(`Start: ${vs(C.d0)} m. Finish: ${vs(end)} m.`)] });
    const st = P.find(p => p.k === "steady"), sub = who === "Mia" || who === "Leo" ? who : who.toLowerCase();
    const ask = (p, q1, o) => add("p" + p.n, `Part ${p.n}`, o.tip, Object.assign({ ask:{ ms:1700, q:q1, ok:"a", opts:o.opts, why:o.why } }, o.w ? { w:o.w } : {}));
    const recP = p => { const k = kindP(p); return [{ h:`<small class="nmP">Part ${p.n}: ${KW[p.k].toLowerCase()}</small>${k ? NMH(k[0], k[1]) : `<span class="nm"><b class="d">not changing</b></span>`}` }]; };
    const straight = (p, w) => ask(p, `Part ${p.n} is a straight line. What is ${sub} doing?`, { tip:"A straight part has the same step every time.", opts:[["a", "Going at a steady speed"], ["b", "Not moving"], ["c", C.up ? "Speeding up" : "Going along a straight road"]], why:{ a:`Yes. The same ${D} every second: a constant rate.`, b:`If ${he} had stopped, the line would be flat. Here the ${D} keeps changing.`, c:C.up ? "Then the line would get steeper. A straight line has the same step every time." : `The graph isn’t a map: it doesn’t show the bends in the road. A straight line means a steady speed.` }, w:recP(p) });
    const curve = (p, more) => { const f = p.k === "faster", nm = NM(p.dir, f ? 1 : -1); ask(p, `Part ${p.n} is a curve. What is ${sub} doing?`, { tip:"On a curved part the steps change, so the speed is changing.", opts:[["a", KW[p.k]], ["b", KW[f ? "slower" : "faster"]], ["c", p.dir > 0 && !C.up ? "Going up a hill" : "Going at a steady speed"]], why:{ a:`Yes. The steps get ${f ? "bigger" : "smaller"}, so the ${D} is <b>${nm}</b>.`, b:`Look at the steps. They get ${f ? "bigger" : "smaller"}, so the graph gets ${f ? "steeper" : "flatter"}.`, c:p.dir > 0 && !C.up ? "The graph isn’t a picture of the road. It shows how far, and when." : "A steady speed is a straight line. This part is curved." }, w:recP(p) }); };
    const named = p => { const N = nameOpts(p.dir, p.k === "faster" ? 1 : p.k === "slower" ? -1 : 0); ask(p, `How is the ${D} ${C.up ? "" : `from ${C.from} `}changing in part ${p.n}?`, { tip:p.dir < 0 ? "It is getting closer, so the graph goes down." : "Which way does it go? What do the steps do?", opts:N.opts, why:N.why, w:recP(p) }); };
    if(C.id === "bus"){ straight(by(1)); curve(by(0)); curve(by(2)); }
    else if(C.id === "lift" || C.id === "post"){ curve(by(0)); straight(by(1)); if(lv !== "a") curve(by(2)); const f = by(3); ask(f, `Part ${f.n} is flat. What is ${sub} doing?`, { tip:"A flat part has no step at all.", opts:[["a", "Not moving"], ["b", "Going at a steady speed"], ["c", C.up ? "Going back down" : "Riding on a flat road"]], why:{ a:`Yes. The ${D} doesn’t change, so ${he} has stopped.`, b:`At a steady speed the ${D} would keep changing. Here it stays at ${vs(f.d0)} m.`, c:C.up ? "Then the graph would go down." : `If she were riding, the distance would change. Here it stays at ${vs(f.d0)} m.` }, w:recP(f) }); if(lv === "a") straightBack(by(5)); else { named(by(4)); named(by(6)); } }
    else if(C.id === "jog"){ named(by(0)); ask(by(3), "Parts B and D are both straight. How are they different?", { tip:"A straight part has the same step every time. How big is the step?", opts:[["a", "He goes more slowly in part D"], ["b", "He goes faster in part D"], ["c", "He goes at the same speed in both"]], why:{ a:"Yes. Both are constant rates. Part D is less steep, so the rate is smaller.", b:"Part D takes more time. Look at how steep it is.", c:"Two straight lines, but not equally steep. Look at the steps." }, w:recP(by(3)) }); named(by(4)); }
    else { named(by(0)); named(by(2)); named(by(4)); }
    function straightBack(p){ ask(p, `Now part ${p.n}. What is ${sub} doing?`, { tip:`The graph goes down, so the ${D} is getting smaller.`, opts:[["a", C.up ? "Going down at a steady speed" : "Coming back at a steady speed"], ["b", "Slowing down"], ["c", C.up ? "Going up at a steady speed" : "Going away at a steady speed"]], why:{ a:`Yes. It is a straight line, going down: <b>decreasing at a constant rate</b>.`, b:"If it were slowing down, the graph would get flatter. This part is a straight line.", c:`The graph goes down, so the ${D} is getting smaller.` }, w:recP(p) }); }
    const vm = R.vm, F = P.filter(p => p.k === "steady" && Math.abs(p.a - vm) < 1e-9), hi = P.filter(p => p.k !== "steady"), top1 = P.reduce((a, p) => p.d1 > a.d1 ? p : a, P[0]), fw = `In part${F.length > 1 ? "s" : ""} ${listAnd(F.map(p => p.n))}, where it is steepest`, pk = C.id === "bus" || C.id === "train" ? "At the end, where it is highest" : C.id === "jog" ? "At the start, where it is highest" : `In part ${P.find(p => p.k === "stop").n}, where it is highest`;
    add("fast", "When is it fastest?", "Speed is the step: how far in each second.", { ask:{ ms:900, q:`When is ${sub} going fastest?`, ok:"a", opts:[["a", fw], ["b", pk], ["c", `In part ${P.find(p => p.k === "faster").n}, where it is a curve`]], why:{ a:`Yes. ${C.id === "post" ? "She rides home a little faster than she rode there." : "The steepest part has the biggest steps."}`, b:`Highest is furthest ${C.up ? "up" : "away"}, not fastest. Look for the biggest steps.`, c:`There ${he} is still speeding up. ${cap(he)} gets to top speed at the end of it.` } }, w:[SENT("Fastest is where the graph is <b>steepest</b>, not where it is highest.")] });
    if(lv !== "a") play(false);
    add("live", "Explore", "Drag along the graph. What does the speedometer do on a curve?", { dur:900, side:tripCard, sideKey:"live" });
  }

  /* ---------------- tab 4: the same amount more ---------------- */
  const yT = (C, v, dp) => C.f ? C.f(v) : val(C, v, dp == null ? 1 : dp), exT = (C, v) => C.f ? isInt(r6(v * 60)) : isInt(r6(v * 10)), abY = (C, v) => (exT(C, v) ? "" : "about ") + yT(C, v), xT = (C, v) => `${vs(v)}${NBS}${C.xu}`;
  function saveT(R){
    const C = R.C, r = (p, s) => `<tr><td>${vs(p[0])} → ${vs(p[1])}</td><td>${yT(C, R.f(p[0]))} → ${yT(C, R.f(p[1]))}</td><td class="sv">${yT(C, s)}</td></tr>`;
    return `<table class="svT"><tr><th>${C.xu}</th><th>${C.yq}</th><th>${C.gain}</th></tr>${r(C.P[0], R.s1)}${told("pairB") ? r(C.P[1], R.s2) : ""}</table>`;
  }
  function stepsMore(add, q, R, set){
    const C = R.C, lv = q.lvl || "b", [p1, p2] = C.P, f = R.f, t1 = f(p1[0]), pW = p => `${vs(p[0])} to ${vs(p[1])} ${C.xu}`, vw = { a:`${vs(p1[0])} to ${vs(p1[1])}`, b:`${vs(p2[0])} to ${vs(p2[1])}`, c:"both the same" };
    const third = r6(Math.round(R.s1 / 2 * 60) / 60);
    if(set.pre) add("vote", "Vote first", "There is no need to work it out yet. Which do you think?", { ask:{ hold:true, keep:true, q:`${C.say} ${C.vq}`, ok:"a", opts:[["a", `From ${pW(p1)}`], ["b", `From ${pW(p2)}`], ["c", "They save the same"]] } });
    add("one", `Start at ${xT(C, p1[0])}`, C.f ? `${vs(p1[0])} km/h is ${vs(p1[0])} km in every 60 minutes.` : C.id === "econ" ? "Every litre takes the car 5 km." : "Share it equally.", { ask:{ ms:900, q:C.f ? `How long does ${vs(C.k / 60)} km take at ${xT(C, p1[0])}?` : C.id === "econ" ? `How much fuel does it need for 100 km, at ${xT(C, p1[0])}?` : `How much does each person pay, with ${xT(C, p1[0])}?`, ok:"a", opts:[["a", yT(C, t1)], ["b", yT(C, C.bad[0][0])], ["c", yT(C, C.bad[1][0])]], why:{ a:C.why50, b:C.bad[0][1], c:C.bad[1][1] } } });
    add("pairA", `${vs(p1[0])} to ${vs(p1[1])}`, `${yT(C, t1)} becomes ${abY(C, f(p1[1]))}. That ${C.gain} <b>${yT(C, R.s1)}</b>.`, { dur:1800, w:[{ h:() => saveT(R), tab:true }] });
    const wB = lv === "a" || C.id !== "drive" ? yT(C, third) : yT(C, 1);
    add("pairB", `${vs(p2[0])} to ${vs(p2[1])}`, `It is ${C.more} again.`, { tipNow:() => `It is ${C.more} again.${mark("vote", vw, "a")}`, ask:{ ms:1500, q:`How much does ${C.more} save this time?`, ok:"a", opts:[["a", cap(abY(C, R.s2))], ["b", `${yT(C, R.s1)} again`], ["c", wB]], why:{ a:`Yes: from ${abY(C, f(p2[0]))} to ${abY(C, f(p2[1]))}. ${C.left}`, b:`The change along the bottom is the same. But look at the step down: it is much smaller.`, c:`Work out both: ${abY(C, f(p2[0]))}, then ${abY(C, f(p2[1]))}.` } }, w:[SENT(`${cap(C.more)} each time, but a much smaller saving.`)] });
    add("row", "Every step", `Now see the whole graph, and every step of ${C.more}.`, { ask:{ ms:5200, keep:true, q:"What happens to the steps?", ok:"b", opts:[["a", "They get bigger"], ["b", "They get smaller"], ["c", "They stay the same"]], why:{ a:`It is the ${C.xq} that gets bigger. Look at the row: the steps get smaller.`, b:`Yes. Each time, ${C.more} takes off less than it did before.`, c:`Each step across is the same. Look at the row: the steps down get smaller.` } } });
    const N = nameOpts(-1, -1);
    add("name", "Name it", `This is <b>inverse variation</b>: the ${C.xq} goes up, and the ${C.yq} goes down.`, { ask:{ q:`How does the ${C.yq} change as the ${C.xq} goes up?`, ok:"a", opts:lv === "a" ? N.opts.slice(0, 3) : N.opts, why:Object.assign(N.why, { a:"Yes. Inverse variation always <b>decreases at a decreasing rate</b>." }) }, w:[SENT("<b>Inverse variation</b>"), nameL(-1, -1)] });
    if(lv !== "a") add("why", "Why does that happen?", "Think about how much there is left to save.", { ask:{ q:C.leftQ, ok:"a", opts:["a", "b", "c"].map((x, i) => [x, C.leftW[i]]), why:{ a:`Yes. ${C.left}`, b:C.f ? "It might be. But that doesn’t change the time." : C.id === "bill" ? "The bill is still $60." : "Nothing in the story says that.", c:C.f ? "It is 10 km every time." : C.id === "bill" ? "They all pay the same." : "Both families drive 100 km." } } });
    const Z = C.dir; add("dir", "And direct variation?", "The same change along the bottom, but a different question.", { ask:{ ms:2600, q:Z.q, ok:"a", opts:[["a", Z.ok], ["b", Z.w1], ["c", Z.w2]], why:{ a:`Yes. Direct variation has the <b>same step every time</b>.`, b:`That was inverse variation. Look at the row now: every step is the same.`, c:"Look at the row: every step is the same." } }, w:[SENT("<b>Direct variation</b>"), nameL(1, 0)] });
    add("live", "Explore", `Drag along the graph. How much does ${C.more} change it there?`, { dur:900, side:moreCard, sideKey:"live" });
  }

  /* ---------------- tab 5: draw it from words ---------------- */
  const PN5 = ["first", "second", "third"];
  function stepsDraw(add, q, R, set){
    const C = R.C, P = R.P, n = P.length, z = Math.max(0, P.findIndex(p => p.t !== 0)), p = P[z], zt = p.t === 0 ? 1 : -p.t, N = nameOpts(p.d, zt);
    add("draw", "Draw it", n > 1 ? "Draw one curve, from left to right. The dotted lines show where one part changes to the next." : "Draw one curve, from the left side to the right.", { dur:900, side:handCard, sideKey:"hand", hands:true });
    add("row", "Your steps", "Go across in equal steps. The steps stand in a row on the axis.", { dur:4200, w:[{ h:() => handName(), tab:true }] });
    add("zoe", "Zoe’s graph", `Zoe drew this from the same words.`, { ask:{ ms:2400, q:n > 1 ? `What does Zoe’s graph say about the ${PN5[z]} part?` : "What does Zoe’s graph say?", ok:"a", opts:N.opts, why:Object.assign(N.why, { a:`Yes. Her steps get ${zt > 0 ? "bigger" : "smaller"}. The words say that they ${p.t === 0 ? "stay the same" : `get ${p.t > 0 ? "bigger" : "smaller"}`}.` }) } });
    add("live", "Explore", "Draw any graph that goes one way. The tool gives it its name.", { dur:900, side:freeCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CT = COL.teal, CTD = COL.tealD, CO = COL.step, CP = COL.times, CS = COL.start;
  /* how far step id has got, on step k: a plain step plays, a question moves when it has been answered */
  const st = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : ST[i].ask ? rv(k, id) : G.e; };
  const thW = () => clamp(G.W * .1, G.u * 2.9, G.u * 4.6);
  /* a step for the numbers on an axis: a multiple of the grid, with room between them */
  const thinN = (g, per, need) => { for(const z of [1, 2, 3, 4, 5, 6, 8, 10, 20, 50, 100, 1000]) if(g * z * per >= need) return r6(g * z); return g * 1e4; };
  /* the frame: numbers up the side, and a column at the left for the thing itself. W = { x0, X, y0, Y, xg, yg, xt, yt }; o = { th room for the thing (0 = none), pad, yo how strong the upright title is } */
  function frameG(sp, k, W, o){
    o = o || {}; const u = G.u, fs = u * .84, y0 = W.y0 || 0, x0 = W.x0 || 0, nw = o.nw != null ? o.nw : sideW(y0, W.Y, W.yg, null, fs), th = o.th == null ? thW() + u * .5 : o.th, l = nw + u * .95 + th;
    const F = plotAt(k, { x0, x1:x0 + (W.X - x0) * (o.pad || 1.05), y0, y1:W.Y }, { l, top:G.card ? 1.95 : 2.4, bot:G.card ? 2.7 : 3.15, box:o.box });
    const xl = thinN(W.xg, F.sx, txW(vs(W.X), fs) + u * .75), yl = thinN(W.yg, F.sy, fs * 1.5);
    axesS(sp, F, { xg:W.xg, yg:W.yg, xl:o.bare ? 0 : xl, yl:o.bare ? 0 : yl, xt:W.xt, yt:o.yo === 0 ? null : W.yt, ytx:F.x - l + u * .3, fs:o.bare ? u * .3 : fs, ts:Math.min(u * .84, 17), o:o.o, key:o.key, x0off:o.bare });
    F.l = l; F.cx = F.x - l + u * .25 + (th - u * .5) / 2; F.tw = th - u * .5; return F;
  }
  /* the steps: across, then up or down; and then (s) straight down, to stand in a row on the axis. g(i) how much of a step is there, s(i) how far it has gone, lab(i) its number */
  function barsS(sp, key, F, xs, ys, o){
    const u = G.u, n = xs.length - 1, v = f1, base = F.y0;
    for(let i = 0; i < n; i++){
      const g = o.g ? o.g(i) : 1; if(g <= .002) continue; const s = o.s ? o.s(i) : 0, a = ys[i], b = ys[i + 1], up = o.dir ? o.dir(i) > 0 : b > a, H = Math.abs(b - a), lo = Math.min(a, b), X0 = F.X(xs[i]), X1 = F.X(xs[i + 1]), w = X1 - X0, bw = o.bw || lerp(clamp(w * .16, 3, u * .62), clamp(w * .42, 3, u * 1.55), s), g1 = seg(g, 0, .45), g2 = seg(g, .4, 1), c = o.c || CO;
      if(s < 1) sp.push(lnS(`${key}x${i}`, [X0, F.Y(a)], [lerp(X0, X1, g1), F.Y(a)], c, { sw:2, dash:"5 4", o:(1 - seg(s, 0, .45)) * (o.o == null ? 1 : o.o), z:2, own:true }));
      const y1 = (b > a ? a : a - H * g2) - (lo - base) * s, y2 = y1 + H * g2, T = F.Y(y2), B = F.Y(y1), h = B - T, m = X1 - bw / 2, t = o.lab ? o.lab(i) : null, fz = u * .86, w1 = t == null ? 1 : txW(t, 1), fs = Math.min(fz, Math.max(w * .96, bw) / w1);
      /* its number goes above it; but where the graph runs through that place, it goes inside */
      const cut = s >= 1 && o.f && t != null && h > fs * 2.6 && w1 * fs < bw * 1.02 && [-.5, 0, .5].some(z => { const yy = F.Y(o.f(F.ix(m + z * w1 * fs))); return yy > T - fs * 1.35 && yy < T + 2; });
      if(g2 > 0 && h > .15){ const hd = Math.min(bw * .42, h * .42, u * .42), ln = h > u * .85; let q = `<rect x="${v(X1 - bw)}" y="${v(T)}" width="${v(bw)}" height="${v(Math.max(h, 1.6))}" rx="${v(Math.min(3, h / 3))}" fill="#fed7aa" stroke="${c}" stroke-width="${h > 5 ? 1.8 : 1.2}"/>`;
        const T0 = cut ? T + fs * 1.15 : T; if(ln) q += up ? `<path d="M${v(m)} ${v(B - u * .22)}V${v(T0 + u * .22 + hd)}" stroke="${c}" stroke-width="2.2"/><path d="M${v(m)} ${v(T0 + u * .16)}l${v(hd)} ${v(hd * 1.35)}h${v(-2 * hd)}z" fill="${c}"/>` : `<path d="M${v(m)} ${v(T0 + u * .22)}V${v(B - u * .22 - hd)}" stroke="${c}" stroke-width="2.2"/><path d="M${v(m)} ${v(B - u * .16)}l${v(hd)} ${v(-hd * 1.35)}h${v(-2 * hd)}z" fill="${c}"/>`;
        sp.push(rawS(`${key}b${i}`, q, { z:s > 0 ? 2 : 1, o:o.o, fi:[0, .05] })); }
      if(t == null) continue; const op = seg(g, .75, 1) * (o.o == null ? 1 : o.o); if(fs < u * .5) continue;
      const xR = X1 + u * .3 + w1 * fz / 2, yR = up || h > fz * 1.3 ? (T + B) / 2 + fz * .34 : T + fz * .1, yT = cut ? T + fs * 1.1 : T - fs * .38;
      if(s <= 0) sp.push(txS(`${key}t${i}`, xR, yR, t, { fs:fz, c, o:op, pri:3.5, alts:[{ x:X1 - bw - u * .3 - w1 * fz / 2, y:yR }, { x:m, y:T - fz * .4 }, { x:m, y:B + fz * 1.05 }], z:3 }));
      else sp.push(txS(`${key}t${i}`, lerp(xR, m, s), lerp(yR, yT, s), t, { fs:lerp(fz, fs, s), c, o:op, pri:3.5, own:true, halo:!cut, fix:s >= 1, z:3 }));
    }
  }
  const stag = (t, i, n, w) => { const d = (1 - (w || .34)) / Math.max(1, n - 1 || 1); return seg(t, i * d, i * d + (w || .34)); };
  const graphS = (sp, key, F, f, a, b, o) => { const n = 90, P = []; a = Math.max(a, F.x0); b = Math.min(b, F.x1); for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n), y = f(x); if(y <= F.y1 + (F.y1 - F.y0) * .004 && y >= F.y0 - (F.y1 - F.y0) * .004) P.push(F.P([x, y])); } if(P.length > 1) sp.push(plS(key, P, (o && o.c) || CT, Object.assign({ sw:lw() * 1.12, z:2 }, o || {}))); };
  /* the thing itself is level with its place on the graph */
  const levelS = (sp, F, p, o) => { if(p[1] < F.y0 + (F.y1 - F.y0) * .004) return; const x = F.cx + F.tw * .5, q = F.P(p); const s = { sw:1.6, dash:"3 5", o:o == null ? .75 : o, z:1, own:true }; if(q[0] - F.x > 4) sp.push(lnS("lev", [F.x, q[1]], q, CTD, s)); const e = F.cx + F.tw * .5 + G.u * .5; if(e < F.x) sp.push(lnS("lev0", [x, q[1]], [e, q[1]], CTD, s)); };
  const markS = (sp, F, p, o) => sp.push(dotS("mk", F.P(p), CP, G.u * .42, { z:4, o:o == null ? 1 : o }));

  /* ---------------- the things: each is as high as its value, on the same scale as the graph ---------------- */
  const wave = (x0, x1, y, a) => { const n = 4, w = (x1 - x0) / n; let d = `M${f1(x0)} ${f1(y)}`; for(let i = 0; i < n; i++) d += `q${f1(w / 4)} ${f1(-a)} ${f1(w / 2)} 0t${f1(w / 2)} 0`; return d; };
  const carA = (x, y, s, c, d) => { const v = f1; return `<g transform="translate(${v(x)} ${v(y)}) rotate(-90)"><rect x="${v(-s * 1.15)}" y="${v(-s * .58)}" width="${v(s * 2.3)}" height="${v(s * 1.16)}" rx="${v(s * .34)}" fill="${c}" stroke="${d}" stroke-width="1.6"/><path d="M${v(s * .28)} ${v(-s * .46)}L${v(s * .6)} ${v(-s * .38)}V${v(s * .38)}L${v(s * .28)} ${v(s * .46)}ZM${v(-s * .62)} ${v(-s * .42)}L${v(-s * .84)} ${v(-s * .34)}V${v(s * .34)}L${v(-s * .62)} ${v(s * .42)}Z" fill="#1e293b" opacity=".8"/></g>`; };
  function thingSvg(C, F, y, t){
    const u = G.u, v = f1, x = F.cx, w = F.tw, B = F.B, T = F.y, Y = clamp(F.Y(y), T - u, B), h = B - Y, L = x - w / 2, Rr = x + w / 2, gl = "#5b7494"; let s = "";
    const water = (a, b, c) => h > .5 ? `<rect x="${v(a)}" y="${v(Y)}" width="${v(b - a)}" height="${v(h)}" fill="${c || "#7cc4f0"}"/><path d="M${v(a)} ${v(Y)}H${v(b)}" stroke="${COL.waterD}" stroke-width="2"/>` : "", ground = `<path d="M${v(L)} ${v(B)}H${v(Rr)}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`;
    switch(C.th){
      case "candle": { const a = w * .2; s = ground + (h > 1 ? `<rect x="${v(x - a)}" y="${v(Y)}" width="${v(a * 2)}" height="${v(h)}" rx="${v(Math.min(a * .3, h / 2))}" fill="#fde9b8" stroke="#d4a94c" stroke-width="1.6"/>` : "") + `<path d="M${v(x)} ${v(Y)}v${v(-u * .35)}" stroke="#475569" stroke-width="2"/><path d="M${v(x)} ${v(Y - u * 1.5)}q${v(u * .62)} ${v(u * .75)} 0 ${v(u * 1.22)}q${v(-u * .62)} ${v(-u * .47)} 0 ${v(-u * 1.22)}z" fill="#f59e0b"/><path d="M${v(x)} ${v(Y - u * .95)}q${v(u * .3)} ${v(u * .4)} 0 ${v(u * .62)}q${v(-u * .3)} ${v(-u * .22)} 0 ${v(-u * .62)}z" fill="#fef3c7"/>`; break; }
      case "tap": { const a = w * (C.id === "vase" ? .24 : .43), top = T + u * .2, z = u * .5; s = `<rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" fill="#f3f9fd"/>` + (t < 1 ? `<rect x="${v(x - u * .13)}" y="${v(top - u * .5)}" width="${v(u * .26)}" height="${v(Y - top + u * .5)}" fill="#55b3ea"/>` : "") + water(x - a, x + a) + `<path d="M${v(x - a)} ${v(top)}V${v(B)}H${v(x + a)}V${v(top)}" fill="none" stroke="${gl}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M${v(x - z * 1.9)} ${v(top - u * 1.3)}h${v(z * 1.6)}q${v(z * .8)} 0 ${v(z * .8)} ${v(u * .8)}h${v(-z)}q0 ${v(-u * .3)} ${v(-z * .5)} ${v(-u * .3)}h${v(-z * .9)}z" fill="#94a3b8" stroke="#64748b" stroke-width="1.3"/>`; break; }
      case "hole": { const a = w * .36, xl = x - a + w * .12, xr = x + a + w * .12, top = T + u * .1, r = Math.sqrt(Math.max(0, y) / C.ys[0]) * w * .36; s = `<rect x="${v(xl)}" y="${v(top)}" width="${v(xr - xl)}" height="${v(B - top)}" fill="#f3f9fd"/>` + water(xl, xr) + (h > u * .3 ? `<path d="M${v(xl)} ${v(B - u * .55)}q${v(-r)} 0 ${v(-r)} ${v(u * 1.7)}" fill="none" stroke="#55b3ea" stroke-width="${v(u * .24)}" stroke-linecap="round"/>` : "") + `<path d="M${v(xl)} ${v(top)}V${v(B - u * .78)}M${v(xl)} ${v(B - u * .32)}V${v(B)}H${v(xr)}V${v(top)}" fill="none" stroke="${gl}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`; break; }
      case "batt": case "bolt": { const a = w * .3, top = F.Y(100), c = y > 20 ? "#4ade80" : "#f87171"; s = `<rect x="${v(x - a * .4)}" y="${v(top - u * .42)}" width="${v(a * .8)}" height="${v(u * .42)}" rx="2" fill="#475569"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .3)}" fill="#fff"/>` + (h > 1 ? `<rect x="${v(x - a + 2)}" y="${v(Y)}" width="${v(a * 2 - 4)}" height="${v(Math.max(0, h - 2))}" rx="${v(Math.min(u * .2, h / 3))}" fill="${c}"/>` : "") + `<rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .3)}" fill="none" stroke="#475569" stroke-width="3"/>`; if(C.th === "bolt"){ const m = (top + B) / 2, z = u * .55; s += `<path d="M${v(x + z * .3)} ${v(m - z * 1.7)}L${v(x - z)} ${v(m + z * .25)}H${v(x)}L${v(x - z * .3)} ${v(m + z * 1.7)}L${v(x + z)} ${v(m - z * .25)}H${v(x)}Z" fill="#fff" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/>`; } break; }
      case "coins": { const a = w * .32, d = u * .5, n = Math.floor(h / d + 1e-6); s = ground; for(let i = 0; i < n; i++){ const yy = B - i * d - d; s += `<rect x="${v(x - a + (i % 3 - 1) * 1.2)}" y="${v(yy)}" width="${v(a * 2)}" height="${v(d - 1)}" rx="${v(d * .4)}" fill="${i % 2 ? "#fcd34d" : "#fbbf24"}" stroke="#b7791f" stroke-width="1"/>`; } if(h - n * d > 1.5) s += `<rect x="${v(x - a)}" y="${v(Y)}" width="${v(a * 2)}" height="${v(h - n * d)}" rx="2" fill="#fde68a" stroke="#b7791f" stroke-width="1"/>`; break; }
      case "air": case "tea": case "can": { const a = u * .34, bt = B + u * .15; s = `<rect x="${v(x - a)}" y="${v(T)}" width="${v(a * 2)}" height="${v(B - T)}" rx="${v(a)}" fill="#fff" stroke="#64748b" stroke-width="2"/><circle cx="${v(x)}" cy="${v(bt)}" r="${v(u * .72)}" fill="#ef4444" stroke="#64748b" stroke-width="2"/><rect x="${v(x - a * .5)}" y="${v(Y)}" width="${v(a)}" height="${v(bt - Y)}" fill="#ef4444"/>`; const c = B + u * .95, z = w * .36;
        if(C.th === "tea") s = `<path d="M${v(x + z)} ${v(c - u * 1.9)}q${v(z * .62)} ${v(u * .1)} ${v(z * .1)} ${v(u * 1.2)}" fill="none" stroke="#64748b" stroke-width="3"/>` + s + `<path d="M${v(x - z)} ${v(c - u * 2.1)}h${v(z * 2)}l${v(-z * .24)} ${v(u * 2.1)}h${v(-z * 1.52)}z" fill="#b45309" fill-opacity=".5" stroke="#64748b" stroke-width="2" stroke-linejoin="round"/>`;
        if(C.th === "can") s += `<rect x="${v(x - z * .82)}" y="${v(c - u * 2.3)}" width="${v(z * 1.64)}" height="${v(u * 2.3)}" rx="${v(u * .28)}" fill="#38bdf8" fill-opacity=".5" stroke="#0369a1" stroke-width="2"/>`;
        if(C.th === "air") s = `<path d="M${v(L - u * .1)} ${v(c - u * .2)}L${v(x - w * .12)} ${v(c - u * 3.6)}L${v(x + w * .08)} ${v(c - u * 2.4)}L${v(x + w * .2)} ${v(c - u * 3)}L${v(Rr)} ${v(c - u * .2)}Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.5" stroke-linejoin="round"/>` + s; break; }
      case "fuel": { const a = w * .36, top = F.Y(C.c); s = `<rect x="${v(x + a * .25)}" y="${v(top - u * .55)}" width="${v(a * .5)}" height="${v(u * .55)}" fill="#475569"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .25)}" fill="#fff"/>` + (h > 1 ? `<rect x="${v(x - a + 2)}" y="${v(Y)}" width="${v(a * 2 - 4)}" height="${v(Math.max(0, h - 2))}" fill="#fbbf24"/><path d="M${v(x - a + 2)} ${v(Y)}h${v(a * 2 - 4)}" stroke="#b45309" stroke-width="2"/>` : "") + `<rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" rx="${v(u * .25)}" fill="none" stroke="#475569" stroke-width="3"/>`; break; }
      case "bamboo": { const a = w * .13, d = u * 1.5, n = Math.ceil(h / d); s = ground; for(let i = 0; i < n; i++){ const y2 = B - i * d, y1 = Math.max(Y, y2 - d); s += `<rect x="${v(x - a)}" y="${v(y1)}" width="${v(a * 2)}" height="${v(y2 - y1)}" fill="${i % 2 ? "#86c96b" : "#74bb58"}" stroke="#3f7d2c" stroke-width="1.3"/>`; } [[-1, .1], [1, .5], [-1, 1.05]].forEach(([d, k]) => { const yy = Y + u * k; if(yy < B) s += `<path d="M${v(x)} ${v(yy)}q${v(d * w * .22)} ${v(-u * .9)} ${v(d * w * .46)} ${v(-u * .15)}q${v(-d * w * .22)} ${v(u * .4)} ${v(-d * w * .46)} ${v(u * .15)}z" fill="#4c9a35"/>`; }); break; }
      case "sun": { const p = clamp(y / 254, 0, 1), rr = lerp(u * .18, u * 1.12, p); s = ground + `<path d="M${v(x)} ${v(B)}V${v(Y)}" stroke="#4c9a35" stroke-width="${v(lerp(2, u * .3, p))}" stroke-linecap="round"/>`; [.3, .52, .74].forEach((k, i) => { const yy = B - h * k, d = i % 2 ? 1 : -1, z = w * .4 * p; if(z > 3) s += `<path d="M${v(x)} ${v(yy)}q${v(d * z * .5)} ${v(-u * .9 * p)} ${v(d * z)} ${v(-u * .2 * p)}q${v(-d * z * .4)} ${v(u * .6 * p)} ${v(-d * z)} ${v(u * .2 * p)}z" fill="#5fae45"/>`; }); let pet = ""; for(let i = 0; i < 12; i++) pet += `<ellipse cx="${v(x)}" cy="${v(Y - rr * .82)}" rx="${v(rr * .24)}" ry="${v(rr * .46)}" fill="#fbbf24" stroke="#d97706" stroke-width=".8" transform="rotate(${i * 30} ${v(x)} ${v(Y)})"/>`; s += pet + `<circle cx="${v(x)}" cy="${v(Y)}" r="${v(rr * .58)}" fill="#7c4a1e"/>`; break; }
      case "ball": case "up": { const r = u * .5, tw = C.th === "ball"; s = ground + (tw ? `<path d="M${v(L)} ${v(B)}V${v(F.Y(C.ys[0]))}H${v(x - r * 1.1)}" fill="none" stroke="#94a3b8" stroke-width="3"/><path d="M${v(L)} ${v(F.Y(C.ys[0]))}V${v(B)}h${v(w * .14)}V${v(F.Y(C.ys[0]))}z" fill="#e2e8f0"/>` : "") + `<circle cx="${v(x + (tw ? u * .25 : 0))}" cy="${v(Y - r)}" r="${v(r)}" fill="#f97316" stroke="#9a3412" stroke-width="1.6"/>`; break; }
      case "views": { const d = u * .62, c = 3, n = Math.max(1, Math.round(h / d * c)), g = w * .27; s = ground; for(let i = 0; i < Math.min(n, 150); i++){ const cx = x + (i % c - 1) * g, cy = B - Math.floor(i / c) * d - d * .5; s += `<circle cx="${v(cx)}" cy="${v(cy - d * .1)}" r="${v(d * .24)}" fill="#6366f1"/><path d="M${v(cx - d * .36)} ${v(cy + d * .46)}a${v(d * .36)} ${v(d * .32)} 0 0 1 ${v(d * .72)} 0z" fill="#818cf8"/>`; } break; }
      case "car": { const a = w * .3, z = clamp(w * .24, 8, 17); s = `<rect x="${v(x - a)}" y="${v(T - u * .4)}" width="${v(a * 2)}" height="${v(B - T + u * .4 + z * 2.4)}" fill="#94a3b8"/><path d="M${v(x)} ${v(T)}V${v(B)}" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/><path d="M${v(x - a)} ${v(B)}h${v(a * 2)}" stroke="#fff" stroke-width="4"/>` + carA(x, Y + z * 1.15, z, "#14b8a6", "#0f766e"); break; }
      case "loan": { const a = w * .4, top = F.Y(C.ys[0]), rf = Math.min(u * 1.5, top - T + u * .8); s = `<path d="M${v(x - a * 1.18)} ${v(top)}L${v(x)} ${v(top - rf)}L${v(x + a * 1.18)} ${v(top)}Z" fill="#94a3b8" stroke="#475569" stroke-width="2" stroke-linejoin="round"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" fill="#bbf7d0"/>` + (h > 1 ? `<rect x="${v(x - a)}" y="${v(Y)}" width="${v(a * 2)}" height="${v(h)}" fill="#fecaca"/><path d="M${v(x - a)} ${v(Y)}h${v(a * 2)}" stroke="#b91c1c" stroke-width="2"/>` : "") + `<rect x="${v(x - a * .24)}" y="${v(B - u * 1.7)}" width="${v(a * .48)}" height="${v(u * 1.7)}" fill="#fff" stroke="#475569" stroke-width="1.5"/><rect x="${v(x - a)}" y="${v(top)}" width="${v(a * 2)}" height="${v(B - top)}" fill="none" stroke="#475569" stroke-width="2.4"/>`; break; }
      case "tide": { const top = T + u * .1; s = `<path d="M${v(L + w * .14)} ${v(top + u * .5)}V${v(B)}M${v(L + w * .5)} ${v(top + u * .5)}V${v(B)}" stroke="#92694a" stroke-width="${v(u * .32)}"/><rect x="${v(L)}" y="${v(top)}" width="${v(w * .66)}" height="${v(u * .5)}" rx="2" fill="#b98a5e" stroke="#6f4d31" stroke-width="1.3"/><path d="${wave(L, Rr, Y, u * .16)}V${v(B)}H${v(L)}Z" fill="#7cc4f0" fill-opacity=".72"/><path d="${wave(L, Rr, Y, u * .16)}" fill="none" stroke="${COL.waterD}" stroke-width="2"/>` + ground; break; }
      default: s = ground + (h > 1 ? `<rect x="${v(x - w * .22)}" y="${v(Y)}" width="${v(w * .44)}" height="${v(h)}" rx="3" fill="#99f6e4" stroke="${CTD}" stroke-width="1.8"/>` : "");
    }
    return s;
  }
  const thingS = (sp, C, F, y, t, o) => sp.push(rawS("thing", thingSvg(C, F, y, t), { z:1, o:o == null ? 1 : o, fi:[0, .02] }));

  /* =====================================================================
     TAB 1
     ===================================================================== */
  function scCon(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", L = live ? k === S.step && G.e >= 1 ? needLive() : S.live && S.live.c1 != null ? S.live : { c1:C.c, e1:r6(C.c + C.m * C.X) } : null, n = R.n;
    const F = frameG(sp, k, { X:C.X, Y:C.Y, xg:C.dx, yg:R.yg, xt:C.xt || cap(C.xn), yt:C.ax });
    const c = L ? L.c1 : C.c, m = L ? (L.e1 - L.c1) / C.X : C.m, f = x => c + m * x, ys = R.xs.map(x => r6(f(x))), dp = k === 0 ? (G.card ? 0 : 0) : st(k, "draw"), X = C.X * dp;
    if(k > 0 || G.card) sp.push(dotS("c0", F.P([0, c]), CS, u * .36, { z:3 }));
    if(X > 0) graphS(sp, "cv", F, f, 0, X);
    R.xs.forEach((x, i) => { if(i && x <= X + 1e-9) sp.push(dotS("d" + i, F.P([x, ys[i]]), CTD, u * .32, { z:3 })); });
    const gs = st(k, "step"), sl = live ? 1 : st(k, "row"), lab = i => tabV(Math.abs(r6(ys[i + 1] - ys[i])));
    if(gs > 0) barsS(sp, "s", F, R.xs, ys, { f, g:i => stag(gs, i, n), s:i => ease(stag(sl, i, n, .5)), lab:live ? null : i => sl > .5 ? lab(i) : (ys[i + 1] > ys[i] ? "+" : MINUS) + lab(i) });
    if(sl > .85 && Math.abs(m) > 1e-9){ const y = Math.abs(m * C.dx); if(y < F.y1) sp.push(lnS("eq", [F.x, F.Y(y)], [F.X(C.X), F.Y(y)], CO, { sw:2.2, dash:"7 5", o:seg(sl, .85, 1) * .8, z:3, own:true })); }
    if(id === "rate"){ const t = rv(k, "rate"); if(t > 0){ const j = C.m > 0 ? Math.min(n - 1, C.c ? 0 : 2) : 0; stepS(sp, "rt", F, [R.xs[j], ys[j]], [R.xs[j + 1], ys[j + 1]], { ax:ys[j] > 0 && txW(wide(C), u * .9) < (F.X(C.dx) - F.X(0)) * .96 ? wide(C) : null, ay:(C.m < 0 ? MINUS : "+") + val(C, Math.abs(R.st)), c:CP, o:t }); } }
    if(id === "direct"){ const t = rv(k, "direct"); if(t > 0){ const p = F.P([0, C.c]); sp.push(txS("o0", p[0] + u * .6, R.direct ? Math.min(p[1] - u * 2.6, F.Y(Math.abs(C.m * C.dx)) - u * 1.7) : p[1] - u * .7, R.direct ? "(0, 0)" : `starts at ${val(C, C.c)}`, { a:"start", fs:u * .95, c:CS, o:t, z:4, cls:R.direct ? "mt" : "ui", bg:"#fff" })); } }
    if(id === "zero" && C.m < 0){ const t = rv(k, "zero"), x = -C.c / C.m; if(t > 0 && x <= F.x1){ const p = F.P([x, 0]); sp.push(dotS("zz", p, COL.ans, u * .5, { o:t, z:4 }), txS("zt", p[0], Math.min(p[1] - u * 1.05, F.Y(Math.abs(C.m * C.dx)) - u * 1.75), xW(C, x), { fs:u, c:COL.ans, cls:"ui", o:t, z:4, bg:"#fff" })); } }
    if(id === "bend"){ const t = rv(k, "bend"), v = S.votes.bend, h = C.X * .4; if(t > 0 && v === "a") graphS(sp, "b2", F, x => Math.max(0, f(h) + C.m * C.k2 * (x - h)), h, lerp(h, C.X, t), { c:CP, dash:"9 6", z:3 }); if(t > 0 && v === "b") graphS(sp, "b2", F, x => lerp(C.c, C.c2, t) + C.m * x, 0, C.X, { c:CP, dash:"9 6", z:3 }); if(t > 0 && v === "c"){ const d2 = C.dx === 1 || C.id === "fuel" ? C.dx / 2 : 1; for(let x = 0; x <= C.X + 1e-9; x = r6(x + (C.bend[2].includes("every 2") ? 2 : d2))) sp.push(dotS("e" + x, F.P([x, f(x)]), CP, u * .4, { o:t, z:4 })); } }
    if(k > 0){ const x = live ? C.X : X; thingS(sp, C, F, clamp(f(x), 0, C.Y), dp); if(id === "draw" && dp < 1 || id === "draw"){ levelS(sp, F, [x, f(x)]); markS(sp, F, [x, f(x)]); } }
    else if(G.card) thingS(sp, C, F, C.c, 0);
    if(live) sp.push(hdlS("hc", F.P([0, c]), CS, u * .52), hdlS("he", F.P([C.X, L.e1]), CP, u * .52));
    G.F = F;
  }

  /* =====================================================================
     TAB 2
     ===================================================================== */
  function scVar(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", n = R.n, on = live && k === S.step && G.e >= 1, L = live ? on ? needLive() : S.live && S.live.bL != null ? S.live : live0() : null, op = live ? 0 : st(k, "opp"), inv = op > .5 && C.opp;
    const F = frameG(sp, k, { X:R.X, Y:C.Y, xg:C.dx, yg:R.yg, xt:C.xt || cap(C.xn), yt:C.ax }, { yo:C.opp && !live ? 0 : 1 });
    if(C.opp && !live) sp.push(txS("yt", F.x - F.l + u * .3, F.y - u * .95, inv ? C.opp.ax : C.ax, { cls:"ui", fs:Math.min(u * .84, 17), a:"start", c:COL.line, o:Math.abs(1 - 2 * op), fix:true, z:2 }));
    if(live){
      const f = x => EXPO(L.a, L.b, L.bL)(x / R.X), N = 6, xs = Array.from({ length:N + 1 }, (_, i) => R.X * i / N), ys = xs.map(f); graphS(sp, "cv", F, f, 0, R.X); xs.forEach((x, i) => sp.push(dotS("d" + i, F.P([x, ys[i]]), i ? CTD : CS, u * .3, { z:3 })));
      barsS(sp, "s", F, xs, ys, { s:() => 1 }); const mid = F.P([R.X / 2, f(R.X / 2)]); thingS(sp, C, F, f(L.x), 1); levelS(sp, F, [L.x, f(L.x)]); markS(sp, F, [L.x, f(L.x)]); sp.push(hdlS("hb", mid, CO, u * .55)); pillS(sp, "px", F.X(L.x), F.B, `${vs(L.x, 1)} ${Math.round(L.x * 10) / 10 === 1 ? C.x1 : C.xn}`, CP); G.F = F; return;
    }
    const dp = st(k, "draw"), X = R.X * dp, y0 = C.ys[0], f = x => op > 0 ? lerp(R.f(x), y0 - R.f(x), ease(op)) : R.f(x), ys = C.ys.map(y => op > 0 ? lerp(y, y0 - y, ease(op)) : y);
    if(id === "when" && C.when.hl){ const t = rv(k, "when"); if(t > 0) sp.push(rawS("hl", `<rect x="${f1(F.X(C.when.hl[0]))}" y="${f1(F.y)}" width="${f1(F.X(C.when.hl[1]) - F.X(C.when.hl[0]))}" height="${f1(F.h)}" fill="#fef08a" opacity="${(.6 * t).toFixed(2)}"/>`, { z:0 })); }
    sp.push(dotS("d0", F.P([0, ys[0]]), CS, u * .36, { z:3 }));
    if(X > 0) graphS(sp, "cv", F, f, 0, X);
    R.xs.forEach((x, i) => { if(i && x <= X + 1e-9) sp.push(dotS("d" + i, F.P([x, ys[i]]), CTD, u * .32, { z:3 })); });
    const zs = rv(k, "size"), has = IDX.steps != null, g = has ? st(k, "steps") : seg(zs, 0, .45), sl = R.two ? null : IDX.row != null ? st(k, "row") : has ? zs : seg(zs, .5, 1), P = C.part, tA = st(k, "nameA"), tB = st(k, "nameB");
    const sI = i => ease(R.two ? i < P.n ? stag(tA, i, P.n, .5) : stag(tB, i - P.n, n - P.n, .5) : stag(sl, i, n, .5));
    if(g > 0){ const y = C.ys; barsS(sp, "s", F, R.xs, op > .5 ? y.map(z => y0 - z) : y, { f, g:i => stag(g, i, n), s:i => op > 0 ? 1 : sI(i), lab:i => op > 0 && op < 1 ? null : (sI(i) > .5 ? "" : R.D[i] < 0 ? MINUS : "+") + tabV(Math.abs(R.D[i])) }); }
    if(P){ const t = st(k, "part"); if(t > 0){ const x = F.X(P.at); sp.push(lnS("pl", [x, F.B], [x, lerp(F.B, F.y - u * .3, t)], CP, { sw:2.6, dash:"3 6", z:2, own:true })); const fs = u * .84, w1 = txW("first part", fs, "ui"), sm = x - F.x < w1 + u, a = sm ? "first" : "first part", b = txW("second part", fs, "ui") + u * .4 > F.X(R.X) - x ? txW("second", fs, "ui") + u * .4 > F.X(R.X) - x ? "then" : "second" : sm ? "second" : "second part"; sp.push(txS("p1", (F.x + x) / 2, F.y + u * .5, a, { fs, cls:"ui", c:CP, o:t, z:3, alts:[{ x:(F.x + x) / 2, y:F.y + u * 1.8 }] }), txS("p2", (x + F.X(R.X)) / 2, F.y + u * .5, b, { fs, cls:"ui", c:CP, o:t, z:3, alts:[{ x:(x + F.X(R.X)) / 2, y:F.y + u * 1.8 }, { x:(x + F.X(R.X)) / 2, y:F.y + F.h * .5 }] })); } }
    if(!C.own || C.th){ thingS(sp, C, F, R.f(X), dp, 1 - op); if(k > 0 && (id === "draw" || id === "most")){ levelS(sp, F, [X, R.f(X)]); if(id === "draw") markS(sp, F, [X, R.f(X)]); } }
    else if(k > 0) thingS(sp, C, F, R.f(X), dp);
    G.F = F;
  }

  /* =====================================================================
     TAB 3: the road, the graph and the speedometer
     ===================================================================== */
  const askP = k => { const id = idAt(k); return /^p[A-H]$/.test(id) ? S.R.P.find(p => p.n === id[1]) : null; };
  function winT(k){
    const R = S.R, C = R.C, p = askP(k), full = { x0:0, x1:C.X, y0:0, y1:C.Y }; if(!p || p.k === "steady" || p.k === "stop") return full;
    const dt = p.dt * .5, lo = Math.min(p.d0, p.d1), hi = Math.max(p.d0, p.d1), a = Math.max(0, p.t0 - dt), b = Math.min(C.X, p.t1 + dt), ya = Math.min(R.f(a), R.f(b), lo), yb = Math.max(R.f(a), R.f(b), hi), d = (yb - ya) * .1; return { x0:a, x1:b, y0:Math.max(0, ya - d * 1.4), y1:yb + d };
  }
  const sameW = (a, b) => a.x0 === b.x0 && a.x1 === b.x1 && a.y0 === b.y0;
  function vehS(C, x, y, z, dir, t, v){
    const f = f1, dn = dir < 0;
    if(C.th === "lift"){ const w = z * 1.15, h = z * 1.7, open = v < 1e-6 && t > 1 ? .5 : .06; return `<path d="M${f(x)} ${f(y - h)}V-20" stroke="#64748b" stroke-width="2"/><rect x="${f(x - w)}" y="${f(y - h)}" width="${f(w * 2)}" height="${f(h)}" rx="3" fill="#fef9c3" stroke="#475569" stroke-width="2.4"/><rect x="${f(x - w + 2)}" y="${f(y - h + 3)}" width="${f((w - 2) * (1 - open))}" height="${f(h - 5)}" fill="#cbd5e1" stroke="#64748b"/><rect x="${f(x + (w - 2) * open)}" y="${f(y - h + 3)}" width="${f((w - 2) * (1 - open))}" height="${f(h - 5)}" fill="#cbd5e1" stroke="#64748b"/>`; }
    const g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${dn ? 90 : -90})">`;
    if(C.th === "bus") return g + `<rect x="${f(-z * 2.6)}" y="${f(-z * .62)}" width="${f(z * 2.6)}" height="${f(z * 1.24)}" rx="${f(z * .2)}" fill="#3b82f6" stroke="#1e40af" stroke-width="1.8"/><rect x="${f(-z * .42)}" y="${f(-z * .48)}" width="${f(z * .24)}" height="${f(z * .96)}" fill="#1e293b" opacity=".8"/><path d="M${f(-z * 2.1)} ${f(-z * .3)}h${f(z * 1.35)}M${f(-z * 2.1)} ${f(z * .3)}h${f(z * 1.35)}" stroke="#dbeafe" stroke-width="${f(z * .13)}"/></g>`;
    if(C.th === "train") return g + [0, 1].map(i => `<rect x="${f(-z * (1.95 + i * 2.1))}" y="${f(-z * .55)}" width="${f(z * 1.95)}" height="${f(z * 1.1)}" rx="${f(z * (i ? .12 : .34))}" fill="${i ? "#94a3b8" : "#f59e0b"}" stroke="#475569" stroke-width="1.6"/><path d="M${f(-z * (1.6 + i * 2.1))} 0h${f(z * 1.2)}" stroke="#475569" stroke-width="${f(z * .12)}"/>`).join("") + "</g>";
    if(C.th === "bike") return g + `<rect x="${f(-z * 1.15)}" y="${f(-z * .09)}" width="${f(z * .85)}" height="${f(z * .18)}" rx="3" fill="#1e293b"/><rect x="${f(z * .35)}" y="${f(-z * .09)}" width="${f(z * .85)}" height="${f(z * .18)}" rx="3" fill="#1e293b"/><path d="M${f(-z * .5)} 0H${f(z * .6)}" stroke="#475569" stroke-width="${f(z * .13)}"/><path d="M${f(z * .58)} ${f(-z * .5)}V${f(z * .5)}" stroke="#334155" stroke-width="${f(z * .13)}" stroke-linecap="round"/><ellipse cx="${f(-z * .08)}" cy="0" rx="${f(z * .33)}" ry="${f(z * .52)}" fill="#14b8a6" stroke="#0f766e" stroke-width="1.4"/><ellipse cx="${f(z * .1)}" cy="0" rx="${f(z * .34)}" ry="${f(z * .27)}" fill="#fff" stroke="#0f766e" stroke-width="1.5"/></g>`;
    const sw = v > 1e-6 ? Math.sin(t * 5) * z * .34 : 0; return g + `<ellipse cx="${f(sw)}" cy="${f(-z * .24)}" rx="${f(z * .3)}" ry="${f(z * .15)}" fill="#334155"/><ellipse cx="${f(-sw)}" cy="${f(z * .24)}" rx="${f(z * .3)}" ry="${f(z * .15)}" fill="#334155"/><ellipse cx="0" cy="0" rx="${f(z * .32)}" ry="${f(z * .62)}" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/><circle cx="${f(z * .05)}" cy="0" r="${f(z * .3)}" fill="#f1c7a0" stroke="#5b21b6" stroke-width="1.5"/></g>`;
  }
  function roadS(sp, C, R, F, t){
    const u = G.u, f = f1, x = F.cx, w = F.tw * .62, T = F.y - u * .5, B = F.B + u * 2.5, clip = `rc${G.card ? "c" : "b"}`; let h = `<clipPath id="${clip}"><rect x="${f(x - F.tw * .6)}" y="${f(T)}" width="${f(F.tw * 1.2)}" height="${f(B - T)}"/></clipPath><g clip-path="url(#${clip})">`;
    if(C.th === "lift"){ h += `<rect x="${f(x - w * .72)}" y="${f(T)}" width="${f(w * 1.44)}" height="${f(B - T)}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>`; ticks(0, F.y1, C.yg).forEach(y => { h += `<path d="M${f(x - w * .72)} ${f(F.Y(y))}h${f(w * 1.44)}" stroke="#cbd5e1" stroke-width="2"/>`; }); }
    else { const c = { bus:"#94a3b8", bike:"#d5dbe5", run:"#e9dcc3", train:"#d6d3d1" }[C.th]; h += `<rect x="${f(x - F.tw / 2)}" y="${f(T)}" width="${f(F.tw)}" height="${f(B - T)}" fill="#dcf5e3"/><rect x="${f(x - w / 2)}" y="${f(T)}" width="${f(w)}" height="${f(B - T)}" fill="${c}"/>`;
      if(C.th === "train"){ for(let y = T; y < B; y += u * .62) h += `<path d="M${f(x - w * .4)} ${f(y)}h${f(w * .8)}" stroke="#a8a29e" stroke-width="${f(u * .16)}"/>`; h += `<path d="M${f(x - w * .24)} ${f(T)}V${f(B)}M${f(x + w * .24)} ${f(T)}V${f(B)}" stroke="#57534e" stroke-width="2.2"/>`; } else if(C.th !== "run") h += `<path d="M${f(x)} ${f(T)}V${f(B)}" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/>`;
      const post = (y, c) => `<path d="M${f(x + w * .5)} ${f(F.Y(y))}h${f(F.tw * .16)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${f(x - w / 2)} ${f(F.Y(y))}h${f(w)}" stroke="${c}" stroke-width="2" opacity=".75"/>`; h += post(0, CS); const far = Math.max(...R.P.map(p => Math.max(p.d0, p.d1))); h += post(far, "#f59e0b"); }
    const p = R.at(t), dir = p.dir || (R.P.slice(0, p.i).reverse().find(z => z.dir) || { dir:1 }).dir, z = clamp(F.tw * .25, 8, 18); h += vehS(C, x, F.Y(R.f(t)), z, dir, t, R.v(t)) + "</g>"; sp.push(rawS("road", h, { z:1, fi:[0, .02] }));
  }
  function scTrip(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", p = askP(k), fw = { x0:0, x1:C.X, y0:0, y1:C.Y }, A = k > 0 ? winT(k - 1) : fw, B = winT(k), e = k === S.step && G.e < 1 ? ease(seg(G.e, 0, .85)) : 1, W = e < 1 ? mixW(A, B, e) : B, z = !sameW(W, fw), xs1 = W.x1 - W.x0, ys1 = W.y1 - W.y0;
    const F = frameG(sp, k, { x0:W.x0, X:W.x1, y0:W.y0, Y:W.y1, xg:z ? niceN(xs1, 14) : C.xg, yg:z ? niceN(ys1, 9) : C.yg, xt:"Time (seconds)", yt:C.ax }, { pad:1.02, nw:sideW(0, C.Y, C.yg, null, u * .84) });
    const t = live ? (k === S.step && G.e >= 1 ? needLive().t : S.live && S.live.t != null ? S.live.t : 0) : id === "play" ? R.T * (k === S.step ? G.e : 1) : p ? lerp(p.t0, p.t1, rv(k, "p" + p.n)) : id === "ends" ? R.T * rv(k, "ends") : 0;
    const vis = q => q.t1 > W.x0 + 1e-9 && q.t0 < W.x1 - 1e-9;
    /* the parts, and the one that is asked about */
    let g = ""; R.P.forEach(q => { if(q.i && q.t0 > W.x0 && q.t0 < W.x1) g += `<path d="M${f1(F.X(q.t0))} ${f1(F.y - u * .2)}V${f1(F.B)}" stroke="#a5b4fc" stroke-width="1.6" stroke-dasharray="2 5"/>`; });
    if(p) g = `<rect x="${f1(F.X(Math.max(p.t0, W.x0)))}" y="${f1(F.y - u * .2)}" width="${f1(F.X(Math.min(p.t1, W.x1)) - F.X(Math.max(p.t0, W.x0)))}" height="${f1(F.B - F.y + u * .2)}" fill="#fef9c3"/>` + g; if(id !== "play" || G.card) sp.push(rawS("parts", g, { z:0, fi:[.2, .8] }));
    if(!G.card && id !== "ends") R.P.filter(vis).forEach(q => { const a = Math.max(q.t0, W.x0), b = Math.min(q.t1, W.x1), x = F.X((a + b) / 2), on = p === q, r = u * .56, y = F.y + u * .12; sp.push(rawS("lt" + q.n, `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${on ? CP : "#eef2ff"}" stroke="${on ? CP : "#a5b4fc"}" stroke-width="1.4"/><text x="${f1(x)}" y="${f1(y + u * .27)}" font-size="${f1(u * .78)}" text-anchor="middle" class="ui" fill="${on ? "#fff" : "#4338ca"}">${q.n}</text>`, { z:3 })); });
    graphS(sp, "cv", F, R.f, 0, R.T, { n:200 });
    if(p && p.k !== "stop"){ const v = rv(k, "p" + p.n), two = C.id === "jog" && p.n === "D", N = two ? 8 : 5, xs = Array.from({ length:N + 1 }, (_, i) => p.t0 + (two ? 20 * i : p.dt * i / N)), xb = [0, 1, 2, 3, 4, 5].map(i => 10 + 20 * i); if(v > 0 && two) barsS(sp, "r", F, xb, xb.map(R.f), { g:i => stag(seg(v, 0, .55), i, 5), s:i => ease(stag(seg(v, .55, 1), i, 5, .5)) }); if(v > 0) barsS(sp, "s", F, xs, xs.map(R.f), { g:i => stag(seg(v, 0, .55), i, N), s:i => ease(stag(seg(v, .55, 1), i, N, .5)) }); }
    if(id === "ends"){ const v = rv(k, "ends"); if(v > 0) [["e0", 0, C.d0], ["e1", R.T, R.end]].forEach(([key, x, d], i) => { const q = F.P([x, d]); sp.push(dotS(key, q, i ? COL.ans : CS, u * .5, { o:i ? seg(v, .8, 1) : seg(v, 0, .2), z:4 }), txS(key + "t", q[0] + (i ? 0 : u * .7), q[1] - u * .85, `${vs(d)} m`, { fs:u, c:i ? COL.ans : CS, a:i ? "middle" : "start", cls:"ui", o:i ? seg(v, .8, 1) : seg(v, 0, .2), z:4, bg:"#fff", alts:[{ x:q[0] - u * .4, y:q[1] - u * 2 }, { x:q[0] - u * 2, y:q[1] - u * .7 }] })); }); }
    if(id === "fast"){ const v = rv(k, "fast"); if(v > 0) R.P.filter(q => q.k === "steady" && Math.abs(q.a - R.vm) < 1e-9).forEach(q => { const P = [F.P([q.t0, q.d0]), F.P([q.t1, q.d1])]; sp.push(plS("fs" + q.n, [P[0], lerp2(P[0], P[1], v)], COL.ans, { sw:lw() * 2, z:3 })); }); }
    roadS(sp, C, R, F, t); if(k > 0 && !(id === "fast")){ const q = [t, R.f(t)]; levelS(sp, F, q); if(id !== "ends" || rv(k, "ends") < 1) markS(sp, F, q); if(live) pillS(sp, "px", F.X(t), F.B, `${vs(t, 0)} s`, CP); }
    if(z && e >= 1 && !G.card) sp.push(txS("zm", F.R, F.B - u * .5, "zoomed in", { fs:u * .8, cls:"ui", a:"end", c:COL.muted, z:2, fix:true }));
    G.F = F;
  }

  /* =====================================================================
     TAB 4: inverse variation, and direct variation
     ===================================================================== */
  function scMore(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", on = live && k === S.step && G.e >= 1, L = live ? on ? needLive() : S.live && S.live.v != null ? S.live : { v:C.P[0][0], m:0 } : null, z = k === 0 || k < IDX.row ? 0 : st(k, "row"), zw = ease(seg(z, 0, .3)), Z = C.dir, dr = live ? L.m : k === IDX.dir ? rv(k, "dir") : 0;
    const Y = lerp(C.Y1, C.Y2, zw), yg = niceN(zw < .5 ? C.Y1 : C.Y2, 9), inO = 1 - seg(dr, 0, .4), diO = seg(dr, .3, .7), nw = Math.max(sideW(0, C.Y2, niceN(C.Y2, 9), null, u * .84), sideW(0, Z.Y, niceN(Z.Y, 9), null, u * .84)), xg = C.dx, W = { X:C.X, xg, xt:C.xt };
    let F = null, D = null; if(inO > 0) F = frameG(sp, k, Object.assign({ Y, yg, yt:C.ax }, W), { th:0, nw, o:inO, key:"i", pad:1.04 }); if(diO > 0) D = frameG(sp, k, Object.assign({ Y:Z.Y, yg:niceN(Z.Y, 9), yt:Z.ax }, W), { th:0, nw, o:diO, key:"d", pad:1.04 });
    const n = R.n, small = i => Math.abs(R.ys[i + 1] - R.ys[i]);
    if(F){
      const f = R.f, x0 = Math.max(C.x0, C.k / F.y1), a = st(k, "pairA"), b = st(k, "pairB"), full = z > 0; const vt = id === "vote" || k === 0; if(vt){ C.P.forEach((p, i) => { const y = F.B - u * .55, c = i ? COL.times : CT; sp.push(lnS("vs" + i, [F.X(p[0]), y], [F.X(p[1]), y], c, { sw:u * .42, z:3, own:true }), txS("vt" + i, F.X((p[0] + p[1]) / 2), y - u * .75, `+${vs(C.dx)}`, { fs:u * .95, c, z:3 })); }); if(!G.card) sp.push(txS("vq", F.x + F.w / 2, F.y + F.h * .5, "?", { fs:u * 4, c:"#cbd5e1", cls:"ui", z:1 })); } else graphS(sp, "cv", F, f, x0, C.X, { o:inO });
      if(k > 0 && !live){ const o1 = st(k, "one"); if(o1 > 0) sp.push(dotS("q1", F.P([C.P[0][0], f(C.P[0][0])]), CS, u * .4, { o:o1 * inO, z:4 })); if(id === "one" && o1 > 0){ const q = F.P([C.P[0][0], f(C.P[0][0])]); sp.push(txS("q1t", q[0] + u * .5, q[1] - u * .7, yT(C, f(C.P[0][0])), { a:"start", fs:u, c:CS, cls:"ui", o:o1, z:4, bg:"#fff" })); } }
      const pr = (key, P, t, s) => { if(t <= 0 || full && z >= .35) return; barsS(sp, key, F, P, P.map(f), { bw:u * .72, g:() => t, lab:() => yT(C, s), o:inO * (1 - seg(z, 0, .3)) }); P.forEach((x, i) => sp.push(dotS(key + "d" + i, F.P([x, f(x)]), CTD, u * .34, { o:(i ? seg(t, .7, 1) : 1) * inO, z:3 }))); };
      if(!live){ pr("A", C.P[0], a, R.s1); pr("B", C.P[1], b, R.s2); }
      if(!live && z > .3){ R.xs.forEach((x, i) => sp.push(dotS("d" + i, F.P([x, R.ys[i]]), CTD, u * .28, { o:seg(z, .3, .4) * inO, z:3 }))); barsS(sp, "s", F, R.xs, R.ys, { f, g:i => stag(seg(z, .32, .62), i, n), s:i => ease(stag(seg(z, .68, 1), i, n, .5)), o:inO, lab:i => small(i) * F.sy > u * .5 || i < 6 ? (z > .84 ? "" : MINUS) + vs(small(i), 1) : null }); }
      if(live){ const xs = R.xs, v = L.v; barsS(sp, "s", F, xs, R.ys, { s:() => 1, o:inO * .55 }); barsS(sp, "A", F, [v, r6(v + C.dx)], [f(v), f(v + C.dx)], { o:inO }); [v, r6(v + C.dx)].forEach((x, i) => sp.push(i ? dotS("lv1", F.P([x, f(x)]), CTD, u * .4, { o:inO, z:4 }) : Object.assign(hdlS("hv", F.P([x, f(x)]), CP, u * .52), { o:inO }))); }
    }
    if(D){
      const f = x => Z.m * x, ys = R.xs.map(f); graphS(sp, "cd", D, f, 0, C.X, { o:diO, c:CP }); const t = live ? 1 : dr; barsS(sp, "t", D, R.xs, ys, { f, g:i => stag(seg(t, .4, .75), i, n), s:i => ease(stag(seg(t, .75, 1), i, n, .5)), o:diO * (live ? .55 : 1), lab:live ? null : i => vs(Z.m * C.dx) }); R.xs.forEach((x, i) => sp.push(dotS("e" + i, D.P([x, ys[i]]), COL.times, u * .28, { o:diO * (live ? .5 : 1), z:3 })));
      if(live){ const v = L.v; barsS(sp, "U", D, [v, r6(v + C.dx)], [f(v), f(v + C.dx)], { o:diO }); sp.push(Object.assign(hdlS("hw", D.P([v, f(v)]), CP, u * .52), { o:diO }), dotS("lw1", D.P([v + C.dx, f(v + C.dx)]), CTD, u * .4, { o:diO, z:4 })); }
    }
    G.F = F || D;
    if(live && L) pillS(sp, "px", G.F.X(L.v), G.F.B, `${vs(L.v)} ${C.xu}`, CP);
  }

  /* =====================================================================
     TAB 5: the curve that the class draws
     ===================================================================== */
  const HN = 240, HAND = { key:"", H:null, free:null };
  const handOf = w => { const key = qKey + ""; if(HAND.key !== key){ HAND.key = key; HAND.H = Array(HN + 1).fill(null); HAND.free = Array(HN + 1).fill(null); HAND.done = false; HAND.show = false; } return HAND[w || "H"]; };
  const fullH = H => H.every(v => v != null), hAt = (H, x, X) => { const i = clamp(x / X * HN, 0, HN), a = Math.floor(i), b = Math.min(HN, a + 1); return H[a] == null || H[b] == null ? null : lerp(H[a], H[b], i - a); };
  function handCurve(sp, key, F, H, X, c, o){ let P = [], j = 0; const out = () => { if(P.length > 1) sp.push(plS(key + j++, P, c, Object.assign({ sw:lw() * 1.12, z:2 }, o || {}))); P = []; }; for(let i = 0; i <= HN; i++){ if(H[i] == null){ out(); continue; } P.push(F.P([X * i / HN, H[i]])); } out(); }
  function scDraw(sp, k){
    const R = S.R, C = R.C, u = G.u, id = idAt(k), live = id === "live", X = C.X, H = handOf(live ? "free" : "H"), F = frameG(sp, k, { X, Y:1.06, xg:1, yg:.2, xt:C.xt, yt:live ? "The amount" : C.ax }, { th:0, nw:u * .3, bare:true, pad:1.03 }), n = !live && R.P.length > 1 ? 12 : 6, xs = Array.from({ length:n + 1 }, (_, i) => X * i / n);
    if(!live && R.P.length > 1) R.P.slice(1).forEach((p, i) => sp.push(lnS("pt" + i, [F.X(p.a), F.y - u * .2], [F.X(p.a), F.B], "#a5b4fc", { sw:2.2, dash:"2 6", z:1, own:true })));
    if(k === 0 || G.card){ G.F = F; if(G.card) sp.push(txS("qm", F.x + F.w / 2, F.y + F.h * .58, "?", { fs:u * 4, c:"#cbd5e1", cls:"ui", z:1 })); return; }
    const full = fullH(H), mine = x => full ? hAt(H, x, X) : R.f(x);
    if(live || id === "draw" || full) handCurve(sp, "h", F, H, X, CT, id === "zoe" ? { o:.35 } : null); else graphS(sp, "h0", F, R.f, 0, X, id === "zoe" ? { o:.35 } : null);
    if(id === "draw"){ const E = !H.some(v => v != null); if(E) sp.push(txS("hint", F.x + F.w / 2, F.y + F.h * .5, "Draw here, from left to right", { fs:u * 1.1, cls:"ui", c:COL.soft, z:1 })); if(HAND.show) graphS(sp, "sh", F, R.f, 0, X, { c:COL.ans, dash:"9 6", z:3 }); }
    if(live && full || id === "row"){ const ys = xs.map(mine), t = live ? 1 : G.e; barsS(sp, "s", F, xs, ys, { g:i => live ? 1 : stag(seg(t, 0, .5), i, n), s:i => live ? 1 : ease(stag(seg(t, .55, 1), i, n, .5)) }); }
    if(live && !H.some(v => v != null)) sp.push(txS("hint", F.x + F.w / 2, F.y + F.h * .5, "Draw any graph that goes one way", { fs:Math.min(u * 1.1, F.w * .9 / txW("Draw any graph that goes one way", 1, "ui")), cls:"ui", c:COL.soft, z:1 }));
    if(id === "zoe"){ const z = Math.max(0, R.P.findIndex(p => p.t !== 0)), g = zoeF(R, z), t = rv(k, "zoe"), p = R.P[z]; graphS(sp, "z", F, g, 0, X, { c:COL.unk }); if(t > 0){ const N = R.P.length > 1 ? 4 : 6, xz = Array.from({ length:N + 1 }, (_, i) => lerp(p.a, p.b, i / N)); barsS(sp, "s", F, xz, xz.map(g), { g:i => stag(seg(t, 0, .5), i, N), s:i => ease(stag(seg(t, .55, 1), i, N, .5)) }); } }
    G.F = F;
  }
  function zoeF(R, z){ return x => { const p = R.P[z]; if(x < p.a || x > p.b) return R.f(x); return EXPO(p.y0, p.y1, p.t === 0 ? 2.4 : -p.L)((x - p.a) / (p.b - p.a)); }; }

  function sceneRaw(k){ const sp = []; [null, scCon, scVar, scTrip, scMore, scDraw][S.q.tab](sp, k); return sp; }

  /* =====================================================================
     THE CARDS BESIDE THE BOARD
     ===================================================================== */
  /* the six names as six small graphs: down the side, which way it goes; across, what the steps do. act: they are buttons */
  const SIXT = [1, 0, -1], sixG = (d, t) => { const f = EXPO(d > 0 ? 25 : 5, d > 0 ? 5 : 25, t * 2.8), P = []; for(let i = 0; i <= 18; i++) P.push(`${(5 + i / 18 * 36).toFixed(1)},${f(i / 18).toFixed(1)}`); return `<svg viewBox="0 0 46 30" aria-hidden="true"><path d="M3 2V28H44" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${P.join(" ")}" fill="none" stroke="${COL.teal}" stroke-width="2.8" stroke-linecap="round"/></svg>`; };
  function six(d, t, act){
    return `<div class="six"><i></i><i>steps get bigger</i><i>steps stay the same</i><i>steps get smaller</i>${[1, -1].map(y => `<i class="sd">${y > 0 ? "up" : "down"}</i>` + SIXT.map(x => { const on = y === d && x === t ? " class=\"on\"" : ""; return act ? `<button type="button"${on} data-act="six" data-v="${y},${x}" aria-label="${NM(y, x)}" aria-pressed="${!!on}">${sixG(y, x)}</button>` : `<span${on}>${sixG(y, x)}</span>`; }).join("")).join("")}</div>`;
  }
  const tOf = L => Math.abs(L) < .2 ? 0 : L > 0 ? 1 : -1;
  function live0(){ const R = S.R, lo = Math.min(...R.ys), hi = Math.max(...R.ys), d = R.two ? 1 : R.d, t = R.two ? -1 : R.t || 0; return { a:d > 0 ? lo : hi, b:d > 0 ? hi : lo, bL:t * 2.4, x:r6(R.X * .75) }; }
  const stepN = (v, n) => { const k = Math.pow(10, Math.floor(Math.log10(v / n))); return r6([1, 2, 5, 10].map(z => z * k).find(z => v / z <= n + 1e-9)); };
  /* on tab 1 the rate moves in friendly steps, and so does the start */
  const mSt = () => { const C = S.R.C; return C.id === "air" || C.id === "candle2" ? .5 : C.id === "fuel" ? .005 : C.id === "bamboo" ? .25 : C.id === "save" ? 5 : C.id === "batt" ? 1 : C.id === "candle" ? .5 : C.id === "bath" ? 1 : C.id === "pay20" ? 5 : C.id === "pay28" ? 2 : stepN(C.Y / C.X, 20); }, cSt = () => { const C = S.R.C; return C.id === "pay28" ? 10 : C.id === "pay20" ? 10 : stepN(C.Y, 28); };
  const snp = (v, s) => r6(Math.round(v / s) * s);
  function needLive(){
    if(S.live && S.live.tab === S.q.tab) return S.live; const q = S.q, R = S.R, C = R.C;
    S.live = Object.assign({ tab:q.tab }, q.tab === 1 ? { c1:C.c, e1:r6(C.c + C.m * C.X) } : q.tab === 2 ? live0() : q.tab === 3 ? { t:0 } : q.tab === 4 ? { v:C.P[0][0], m:0 } : { goal:null });
    return S.live;
  }
  function conCard(){
    const L = needLive(), C = S.R.C, m = r6((L.e1 - L.c1) / C.X), mm = Math.round(m * 1e4) / 1e4, d = Math.sign(mm), dv = d > 0 && Math.abs(L.c1) < 1e-9, w = val(C, Math.abs(mm));
    return `<div class="nmBig">${d ? NMH(d, 0) : `<span class="nm"><b class="d">not changing</b></span>`}</div>` + tiles([tile("start", C.own ? val(C, L.c1).replace(NBS, " ") : val(C, L.c1), "cS"), tile("rate", d ? `${d < 0 ? MINUS : ""}${vs(Math.abs(mm), 3)}` : "0", "cTimes")]) .replace('class="tiles"', 'class="tiles" style="margin-top:.55em"')
      + vsay(d ? `The gradient is ${vs(mm, 3)}: ${w} ${d > 0 ? "more" : "less"} for every ${C.x1}.` : "A flat line: the gradient is 0.", "ln2") + vsay(dv ? `It starts at 0. This is <b>direct variation</b>.` : d > 0 ? `It starts at ${val(C, L.c1)}, so it isn’t direct variation.` : "It doesn’t increase, so it isn’t direct variation.", dv ? "good ln2" : "ln2")
      + `<div class="ovBtns">${chip("back1", 1, "Back to the story")}</div>`;
  }
  function bendCard(){
    const L = needLive(), d = L.b > L.a ? 1 : -1, t = tOf(L.bL);
    return `<div class="nmBig">${NMH(d, t)}<small>${t === 0 ? "The steps stay the same." : `The steps get ${t > 0 ? "bigger" : "smaller"}.`}</small></div>${six(d, t, true)}`;
  }
  const DW3 = { faster:["Speeding up", "The graph gets steeper."], slower:["Slowing down", "The graph gets flatter."], steady:["Steady speed", "The graph is a straight line."], stop:["Stopped", "The graph is flat."] };
  function dialSvg(z){
    const a = -80 + 160 * clamp(z, 0, 1), r = 46, P = (g, q) => { const t = (g - 90) * Math.PI / 180; return [60 + Math.cos(t) * q, 58 + Math.sin(t) * q]; }, arc = (g0, g1, c, w) => { const p = P(g0, r), q = P(g1, r); return `<path d="M${f1(p[0])} ${f1(p[1])}A${r} ${r} 0 0 1 ${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; }, n = P(a, 38);
    let tk = ""; for(let i = 0; i <= 8; i++){ const g = -80 + i * 20, p = P(g, 40), q = P(g, 35); tk += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
    return `<svg viewBox="0 0 120 78" role="img" aria-label="A speedometer">${arc(-80, 80, "#e2e8f0", 9)}${z > .005 ? arc(-80, a, COL.teal, 9) : ""}<path d="${tk}" stroke="#94a3b8" stroke-width="1.6"/><path d="M60 58L${f1(n[0])} ${f1(n[1])}" stroke="${COL.red}" stroke-width="3.4" stroke-linecap="round"/><circle cx="60" cy="58" r="5" fill="#334155"/><text x="14" y="75" font-size="10.5" text-anchor="middle" fill="#64748b" style="font-family:var(--uiFont);font-weight:850">slow</text><text x="106" y="75" font-size="10.5" text-anchor="middle" fill="#64748b" style="font-family:var(--uiFont);font-weight:850">fast</text></svg>`;
  }
  const dialH = t => { const R = S.R, p = R.at(Math.min(t, R.T)), done = t >= R.T - 1e-6, D = done ? ["Stopped", "The trip is over."] : DW3[p.k], w = !done && p.dir < 0 && p.k !== "stop" ? (S.R.C.up ? "On the way down. " : "On the way back. ") : ""; return `<div class="dial">${dialSvg(R.v(t) / R.vm)}<b>${D[0]}</b><small>${w}${D[1]}</small></div>`; };
  const dialCard = t => dialH(t);
  function tripCard(){ const L = needLive(), R = S.R, k = kindP(R.at(Math.min(L.t, R.T))), d = R.C.up ? "height" : "distance"; return dialH(L.t) + vsay(k ? `The ${d} is ${NMH(k[0], k[1])}.` : `The ${d} is not changing.`, "ln2") + `<div class="ovBtns">${chip("play", 1, S.run && S.run.play ? "Pause" : L.t >= R.T ? "Play again" : "Play", " go")}</div>`; }
  function moreCard(){
    const L = needLive(), R = S.R, C = R.C, Z = C.dir, inv = L.m < .5, v = L.v, w = r6(v + C.dx), f = inv ? R.f : x => Z.m * x, y = inv ? x => yT(C, f(x)) : x => Z.u === "$" ? money(f(x)) : `${vs(f(x), 1)}${NBS}${Z.u}`, d = inv ? yT(C, f(v) - f(w)) : Z.u === "$" ? money(Z.m * C.dx) : `${vs(Z.m * C.dx, 1)}${NBS}${Z.u}`;
    return `<div class="ovBtns" style="margin:0 0 .55em">${tog("inv", inv, "Inverse")}${tog("dir", !inv, "Direct")}</div>` + cmpT([[C.xu, ""], [inv ? C.yq : C.id === "bill" ? "the whole bill" : "distance", "cT"]], [[vs(v), y(v)], [vs(w), y(w)]]) + `<div class="vSay"><b class="cStep">${inv ? "Down" : "Up"} by ${d}</b> for ${C.more}</div>` + vsay(inv ? "Drag to the right: the step gets smaller." : "Drag to the right: the step stays the same.");
  }

  /* ---------------- reading what was drawn ----------------
     One part of a drawing: which way it goes (d), and whether it is steeper at the end (t = 1) or at the start (−1). It is steepest at the end when the drawing sags below the straight line between its ends (or, going down, when it is above it) */
  function readP(H, X, a, b){
    const N = 40, y = Array.from({ length:N + 1 }, (_, i) => hAt(H, lerp(a, b, i / N), X)); if(y.some(v => v == null)) return null; const y0 = (y[0] + y[1]) / 2, y1 = (y[N] + y[N - 1]) / 2, D = y1 - y0, rg = Math.max(...y) - Math.min(...y); if(rg < .07) return { d:0, t:0, y0, y1 };
    const d = Math.sign(D); let back = 0; for(let i = 1; i <= N; i++) if((y[i] - y[i - 1]) * d < 0) back += Math.abs(y[i] - y[i - 1]); if(back > rg * .16 || Math.abs(D) < .05) return { mixed:true, y0, y1 };
    const dev = (i0, i1) => { let s = 0; for(let i = i0; i <= i1; i++) s += y[i] - lerp(y[i0], y[i1], (i - i0) / (i1 - i0)); return s / (i1 - i0 + 1) * d / Math.abs(D); }, c = dev(0, N), c1 = dev(0, N / 2), c2 = dev(N / 2, N);
    return { d, t:Math.abs(c) < .055 ? 0 : c < 0 ? 1 : -1, c, two:c1 * c2 < 0 && Math.min(Math.abs(c1), Math.abs(c2)) > .035, y0, y1 };
  }
  const WAYT = { "-1":"it changes quickly at first, and then slowly", 1:"it changes slowly at first, and then quickly", 0:"it changes by the same amount all the time" }, STP = { "-1":"steepest at the start", 1:"steepest at the end", 0:"straight" };
  function judge(){
    const R = S.R, C = R.C, H = handOf("H"), out = []; let ok = true; const add = (y, t) => { out.push([y, t]); if(!y) ok = false; };
    R.P.forEach((p, i) => {
      const r = readP(H, C.X, p.a, p.b), pre = R.P.length > 1 ? `${cap(PN5[i])} part: ` : "", lc = pre ? x => x : cap; if(!r) return;
      if(i === 0){ const y = r.y0 >= C.st[0] - .05 && r.y0 <= C.st[1] + .06; add(y, y ? "It starts in the right place." : `It should start ${C.st[2]}.`); }
      if(p.d === 0) add(r.d === 0 && !r.mixed, r.d === 0 && !r.mixed ? pre + "flat, because it stays the same." : pre + "the words say that it stays the same, so it should be flat.");
      else if(r.mixed) add(false, pre + lc(`yours goes up and down. The words say that it only goes ${p.d > 0 ? "up" : "down"}.`));
      else if(r.d === 0) add(false, pre + lc(`yours is flat. The words say that it goes ${p.d > 0 ? "up" : "down"}.`));
      else if(r.d !== p.d) add(false, pre + lc(`yours goes ${r.d > 0 ? "up" : "down"}. The words say that it goes ${p.d > 0 ? "up" : "down"}.`));
      else {
        if(!pre) add(true, `It goes ${p.d > 0 ? "up" : "down"}.`);
        if(r.two) add(false, pre + lc("yours bends one way and then the other. Use one bend."));
        else add(r.t === p.t, r.t === p.t ? pre + lc(`${pre ? DW(p.d) + ", and " : "it is "}${STP[p.t]}.`) : pre + lc(`yours is ${STP[r.t]}. The words say that ${WAYT[p.t]}.`));
      }
      if(C.en && i === R.P.length - 1){ const y = r.y1 <= C.en[1] + .05; add(y, y ? "It ends in the right place." : C.en[2]); }
    });
    return { ok, out };
  }
  /* the card doesn’t change while a graph is being drawn: on a phone that would move the graph under the finger */
  let CARD5 = ""; const still = f => S.drag && S.drag.ink && CARD5 ? `<div style="opacity:.4">${CARD5}</div>` : (CARD5 = f());
  const handCard = () => still(handCardH), freeCard = () => still(freeCardH);
  function handCardH(){
    const C = S.R.C, H = handOf("H"), full = fullH(H), any = H.some(v => v != null), J = HAND.done && full ? judge() : null;
    return `<div class="words">${C.w}</div>` + (J ? (J.ok ? `<div class="vSay good">That graph fits the words.</div>` : "") + `<ul class="chk">${J.out.map(([y, t]) => `<li class="${y ? "y" : ""}">${t}</li>`).join("")}</ul>` : any && !full && !S.drag ? `<div class="vSay ask">Carry on to the ${H[HN] == null ? "right" : "left"} side.</div>` : "") + `<div class="ovBtns">${chip("check", 1, "Check it", " go", !full || HAND.done)}${chip("clear", 1, "Clear", "", !any)}${chip("show5", 1, HAND.show ? "Hide it" : "Show me one")}</div>`;
  }
  const nameP = r => !r ? "" : r.mixed || r.d === 0 ? `<span class="nm"><b class="d">${r.mixed ? "going up and down" : "staying the same"}</b></span>` : NMH(r.d, r.t);
  function handName(){ const R = S.R, H = handOf("H"), full = fullH(H), N = R.P.map((p, i) => { const r = full ? readP(H, R.X, p.a, p.b) : { d:p.d, t:p.t }; return `<div class="nmL">${R.P.length > 1 ? `<small class="nmP">${cap(PN5[i])} part</small>` : ""}${nameP(r)}</div>`; }); return `<div><small class="nmP">${full ? "Your graph is" : "This graph is"}</small>${N.join("")}</div>`; }
  const GOALS = [[1, 1], [1, 0], [1, -1], [-1, 1], [-1, 0], [-1, -1]];
  function freeCardH(){
    const L = needLive(), H = handOf("free"), full = fullH(H), r = full ? readP(H, S.R.X, 0, S.R.X) : null, g = L.goal, one = r && !r.mixed && !r.two && r.d, hit = one && g && r.d === g[0] && r.t === g[1];
    return (g ? `<div class="vHead">Draw one that is</div><div class="nmBig">${NMH(g[0], g[1])}</div>` : `<div class="vHead">${full ? "Yours is" : "Draw a graph"}</div>`) + (r ? r.mixed ? vsay("It goes up and down. Give each part its own name.") : r.d === 0 ? vsay("It stays the same.") : r.two ? vsay("It bends one way and then the other: it has two parts.") : g ? vsay(hit ? "That’s it." : `Yours is ${NMH(r.d, r.t)}.`, hit ? "good" : "") : `<div class="nmBig">${NMH(r.d, r.t)}</div>` : "") + (g ? "" : six(one ? r.d : 9, one ? r.t : 9)) + `<div class="ovBtns">${chip("goal", 1, g ? "Another name" : "Give me a name", " go")}${chip("clear", 1, "Clear", "", !H.some(v => v != null))}</div>`;
  }

  /* =====================================================================
     EXPLORE, AND THE HANDS ON THE BOARD
     ===================================================================== */
  const inF = (p, F) => F && p[0] > F.x - G.u * 1.2 && p[0] < F.R + G.u * 1.6 && p[1] > F.y - G.u * 1.2 && p[1] < F.B + G.u * 3;
  function setE(y){ const L = needLive(), C = S.R.C, s = mSt(), m = snp((clamp(y, 0, C.Y) - L.c1) / C.X, s), e = r6(L.c1 + m * C.X); if(e >= -1e-9 && e <= C.Y + 1e-9) L.e1 = Math.max(0, e); }
  function setC1(y){ const L = needLive(), C = S.R.C, s = mSt(), m = (L.e1 - L.c1) / C.X, c = clamp(snp(y, cSt()), 0, r6(Math.floor(C.Y / cSt() + 1e-9) * cSt())); let e = r6(c + m * C.X); if(e < 0 || e > C.Y){ const z = (clamp(e, 0, C.Y) - c) / C.X; e = r6(c + Math.trunc(z / s + (z > 0 ? 1e-9 : -1e-9)) * s * C.X); } L.c1 = c; L.e1 = Math.max(0, e); }
  function setBend(y){ const L = needLive(), m = clamp((y - L.a) / (L.b - L.a), .05, .95), v = clamp(2 * Math.log(1 / m - 1), -5.5, 5.5); L.bL = Math.abs(v) < .3 ? 0 : v; }
  const vSt = () => { const C = S.R.C; return C.dx === 10 ? 5 : 1; }, setV = v => { const L = needLive(), C = S.R.C; L.v = clamp(snp(v, vSt()), C.x0, r6(C.X - C.dx)); };
  /* drawing: one height for each place across, so it is always a graph */
  function inkTo(p){
    const D = S.drag, F = G.F, H = handOf(curId() === "live" ? "free" : "H"), X = S.R.X, q = [clamp(F.ix(p[0]) / X * HN, 0, HN), clamp(F.iy(p[1]), 0, 1)], o = D.last || q, a = Math.min(o[0], q[0]), b = Math.max(o[0], q[0]);
    for(let i = Math.ceil(a - .001); i <= Math.floor(b + .001); i++) H[i] = Math.abs(q[0] - o[0]) < 1e-9 ? q[1] : lerp(o[1], q[1], (i - o[0]) / (q[0] - o[0])); D.last = q;
  }
  function inkEnd(){
    const H = handOf(curId() === "live" ? "free" : "H"), n = H.filter(v => v != null).length; if(!n) return; const a = H.findIndex(v => v != null), b = HN - H.slice().reverse().findIndex(v => v != null);
    /* the ends that were nearly reached carry on the way they were going, and small gaps are filled in */
    const g = 12, on = (i, s, n) => { if(b - a < g * 2) return H[i]; const m = (H[i + s * g] - H[i]) / g; return clamp(H[i] - m * n, 0, 1); }, A = [], Z = []; if(a <= HN * .06) for(let i = 0; i < a; i++) A[i] = on(a, 1, a - i); if(b >= HN * .94) for(let i = b + 1; i <= HN; i++) Z[i] = on(b, -1, i - b); A.forEach((v, i) => H[i] = v); Z.forEach((v, i) => H[i] = v);
    let i = 0; while(i <= HN){ if(H[i] != null){ i++; continue; } let j = i; while(j <= HN && H[j] == null) j++; if(i > 0 && j <= HN && j - i <= HN * .08) for(let k = i; k < j; k++) H[k] = lerp(H[i - 1], H[j], (k - i + 1) / (j - i + 1)); i = j; }
    /* a wobble in the hand is smoothed; the two ends stay where they are */
    for(let r = 0; r < 3; r++){ const c = H.slice(); for(let k = 0; k <= HN; k++){ if(c[k] == null) continue; let s = 0, m = 0; const w = Math.min(4, k, HN - k); for(let j = -w; j <= w; j++) if(c[k + j] != null){ s += c[k + j]; m++; } H[k] = s / m; } }
    REST.clear(); workFit = ""; topSig = "";
  }
  function handDown(p){
    if(!liveOn()) return false; const F = G.F, q = S.q, L = needLive(), h = hitHandle(p); if(!inF(p, F)) return false; S.run = null;
    if(q.tab === 5){ if(p[0] < F.x - G.u * 1.2 || p[1] > F.B + G.u * 1.4) return false; HAND.done = false; S.drag = { ink:true }; inkTo(p); return true; }
    if(q.tab === 1){ const a = h ? h.k : p[0] < F.x + F.w * .3 ? "hc" : "he", y = a === "hc" ? L.c1 : L.e1; S.drag = { k:a, d:h ? p[1] - F.Y(y) : 0 }; if(!h) handMove(p); return true; }
    if(q.tab === 2 && h && h.k === "hb" && p[1] < F.B){ S.drag = { k:"hb", d:p[1] - h.y }; return true; }
    const x0 = q.tab === 2 ? L.x : q.tab === 3 ? L.t : L.v, near = Math.abs(p[0] - F.X(x0)) < 34; S.drag = { k:"x", d:near ? p[0] - F.X(x0) : 0 }; if(!near) handMove(p); return true;
  }
  function handMove(p){
    const D = S.drag, F = G.F, L = needLive(); if(!D || !F) return; if(D.ink){ inkTo(p); return; }
    if(D.k === "hc"){ setC1(F.iy(p[1] - D.d)); return; } if(D.k === "he"){ setE(F.iy(p[1] - D.d)); return; } if(D.k === "hb"){ setBend(F.iy(p[1] - D.d)); return; }
    const x = F.ix(p[0] - D.d); if(S.q.tab === 2) L.x = clamp(r6(Math.round(x / (S.R.X / 200)) * (S.R.X / 200)), 0, S.R.X); else if(S.q.tab === 3) L.t = clamp(x, 0, S.R.T); else setV(x);
  }
  function handUp(){ if(S.drag && S.drag.ink) inkEnd(); }
  const handOver = p => liveOn() && inF(p, G.F) ? S.q.tab === 5 ? "cross" : "grab" : "";
  const rs0 = runStep;
  runStep = dt => { if(!(S.run && S.run.play)) return rs0(dt); const L = needLive(), T = S.R.T; L.t = Math.min(T, L.t + dt / 9000 * T); return L.t < T; };
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), R = S.R, C = R.C;
    if(act === "back1"){ goLive({ c1:C.c, e1:r6(C.c + C.m * C.X) }, 600); return; }
    if(act === "six"){ const [d, t] = v.split(",").map(Number), lo = Math.min(L.a, L.b), hi = Math.max(L.a, L.b); goLive({ a:d > 0 ? lo : hi, b:d > 0 ? hi : lo, bL:t * 2.6 }, 800); return; }
    if(act === "play"){ if(S.run && S.run.play){ S.run = null; draw(); return; } if(L.t >= R.T) L.t = 0; S.run = { play:true }; wake(); return; }
    if(act === "inv" || act === "dir"){ goLive({ m:act === "dir" ? 1 : 0 }, 700); return; }
    if(act === "check"){ HAND.done = true; topSig = ""; draw(); return; }
    if(act === "clear"){ handOf().length; const w = curId() === "live" ? "free" : "H"; HAND[w] = Array(HN + 1).fill(null); HAND.done = false; REST.clear(); workFit = ""; draw(); return; }
    if(act === "show5"){ HAND.show = !HAND.show; draw(); return; }
    if(act === "goal"){ const old = L.goal; let g = old; while(g === old) g = pick(GOALS); L.goal = g; HAND.free = Array(HN + 1).fill(null); draw(); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(), t = S.q.tab, R = S.R, C = R.C; S.run = null;
    if(t === 1){ const e1 = r6(L.e1 + d * mSt() * C.X); if(e1 >= -1e-9 && e1 <= C.Y + 1e-9) L.e1 = Math.max(0, e1); } else if(t === 2){ const v = clamp(L.bL * Math.sign(L.b - L.a) - d * .4, -5.5, 5.5) * Math.sign(L.b - L.a); L.bL = Math.abs(v) < .3 ? (Math.abs(L.bL) < .05 ? Math.sign(v) * .4 : 0) : v; } else if(t === 3) L.t = clamp(L.t + d * R.T / 60, 0, R.T); else if(t === 4) setV(L.v + d * vSt()); else return false;
    draw(); return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; S.set["c" + S.set.tab] = "mix"; delete urlKeep.lvl; delete urlKeep["c" + S.set.tab]; save(); $("lvlSel").value = S.set.lvl; paintRows(S.set.tab); newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, C = R.C, fig = (w, h) => cardFig(w || 460, h || 232, 13), o = { t:C.t, s:C.s };
    if(q.tab === 1) return Object.assign(o, { slot:C.say, fig:fig(), note:`What will the graph look like?` + lvlH() });
    if(q.tab === 2) return Object.assign(o, { slot:C.say, fig:fig(), note:(C.note ? C.note + " " : "") + (C.own ? "How is it changing?" : "What will the graph look like?") + lvlH() });
    if(q.tab === 3) return Object.assign(o, { slot:C.say, fig:fig(460, 240), note:"What does each part of the graph say?" + lvlH() });
    if(q.tab === 4) return Object.assign(o, { slot:`${C.say} ${C.vq}`, fig:voteFig(C), note:"Vote before you work anything out." + lvlH() });
    return Object.assign(o, { slot:C.w, fig:"", note:"What does the graph look like? Try it on paper first." + lvlH() });
  }
  function voteFig(C){ const b = (p, c) => `<div style="flex:1;border:2px solid ${c};border-radius:16px;padding:.5em .4em;font-weight:900;font-size:clamp(1rem,2vw,1.3rem);line-height:1.3;color:var(--ink)">${vs(p[0])} <span style="color:${c}">→</span> ${vs(p[1])}<small style="display:block;font-weight:800;font-size:.68em;color:var(--muted)">${C.xu}</small></div>`; return `<div style="display:flex;gap:12px;width:min(420px,96%);margin:16px auto 0;text-align:center">${b(C.P[0], COL.teal)}${b(C.P[1], COL.times)}</div>`; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CARD5(){ return CARD5; },
      get CC(){ return CC; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CON(){ return CON; },
      get CP(){ return CP; },
      get CS(){ return CS; },
      get CT(){ return CT; },
      get CTD(){ return CTD; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DRAW(){ return DRAW; },
      get DW(){ return DW; },
      get DW3(){ return DW3; },
      get EQ(){ return EQ; },
      get EXPO(){ return EXPO; },
      get FIRST(){ return FIRST; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GOALS(){ return GOALS; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HIDE(){ return HIDE; },
      get HMS(){ return HMS; },
      get HN(){ return HN; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get KW(){ return KW; },
      get LISTS(){ return LISTS; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEW(){ return NAMEW; },
      get NB(){ return NB; },
      get NBS(){ return NBS; },
      get NICE(){ return NICE; },
      get NM(){ return NM; },
      get NMH(){ return NMH; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PLACE(){ return PLACE; },
      get PN(){ return PN; },
      get PN5(){ return PN5; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get RW(){ return RW; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIXT(){ return SIXT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get THIN(){ return THIN; },
      get TRIP(){ return TRIP; },
      get TW(){ return TW; },
      get VAR(){ return VAR; },
      get VF(){ return VF; },
      get WAYT(){ return WAYT; },
      get WL(){ return WL; },
      get abY(){ return abY; },
      get aboutO(){ return aboutO; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get asDec(){ return asDec; },
      get askP(){ return askP; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesS(){ return axesS; },
      get barsS(){ return barsS; },
      get bendCard(){ return bendCard; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cSt(){ return cSt; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get carA(){ return carA; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get conCard(){ return conCard; },
      get ctxOf(){ return ctxOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dialCard(){ return dialCard; },
      get dialH(){ return dialH; },
      get dialSvg(){ return dialSvg; },
      get difs(){ return difs; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get everyT(){ return everyT; },
      get exT(){ return exT; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get farW(){ return farW; },
      get frame(){ return frame; },
      get frameG(){ return frameG; },
      get freeCard(){ return freeCard; },
      get freeCardH(){ return freeCardH; },
      get fullH(){ return fullH; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get graphS(){ return graphS; },
      get grows(){ return grows; },
      get hAt(){ return hAt; },
      get handCard(){ return handCard; },
      get handCardH(){ return handCardH; },
      get handCurve(){ return handCurve; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handName(){ return handName; },
      get handOf(){ return handOf; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get heads(){ return heads; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inF(){ return inF; },
      get inkEnd(){ return inkEnd; },
      get inkTo(){ return inkTo; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get judge(){ return judge; },
      get kindD(){ return kindD; },
      get kindP(){ return kindP; },
      get lastIds(){ return lastIds; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levelS(){ return levelS; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listD(){ return listD; },
      get live0(){ return live0; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get mSt(){ return mSt; },
      get makeQ(){ return makeQ; },
      get mark(){ return mark; },
      get markS(){ return markS; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get moreCard(){ return moreCard; },
      get mostOf(){ return mostOf; },
      get nameL(){ return nameL; },
      get nameOpts(){ return nameOpts; },
      get nameP(){ return nameP; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get niceN(){ return niceN; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onLv(){ return onLv; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get per(){ return per; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readP(){ return readP; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get roadS(){ return roadS; },
      get rs0(){ return rs0; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameW(){ return sameW; },
      get save(){ return save; },
      get saveT(){ return saveT; },
      get sayIt(){ return sayIt; },
      get scCon(){ return scCon; },
      get scDraw(){ return scDraw; },
      get scMore(){ return scMore; },
      get scTrip(){ return scTrip; },
      get scVar(){ return scVar; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setBend(){ return setBend; },
      get setC1(){ return setC1; },
      get setChips(){ return setChips; },
      get setE(){ return setE; },
      get setTab(){ return setTab; },
      get setV(){ return setV; },
      get sgn(){ return sgn; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get six(){ return six; },
      get sixG(){ return sixG; },
      get smooth(){ return smooth; },
      get snp(){ return snp; },
      get st(){ return st; },
      get stag(){ return stag; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepN(){ return stepN; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsCon(){ return stepsCon; },
      get stepsDraw(){ return stepsDraw; },
      get stepsFor(){ return stepsFor; },
      get stepsMore(){ return stepsMore; },
      get stepsTrip(){ return stepsTrip; },
      get stepsVar(){ return stepsVar; },
      get stopLive(){ return stopLive; },
      get tOf(){ return tOf; },
      get tabV(){ return tabV; },
      get tabX(){ return tabX; },
      get tableR(){ return tableR; },
      get thW(){ return thW; },
      get thinN(){ return thinN; },
      get thingS(){ return thingS; },
      get thingSvg(){ return thingSvg; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tripCard(){ return tripCard; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vSt(){ return vSt; },
      get val(){ return val; },
      get vehS(){ return vehS; },
      get verdict(){ return verdict; },
      get voteFig(){ return voteFig; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wave(){ return wave; },
      get wide(){ return wide; },
      get winT(){ return winT; },
      get xT(){ return xT; },
      get xW(){ return xW; },
      get yT(){ return yT; },
      get ynumS(){ return ynumS; },
      get zoeF(){ return zoeF; }
  };
})(HOOK);
ENG.sg = (function(HOOK){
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


  /* ================= relate/grow.js: relationships that add and relationships that multiply (shared by the Linear and Non-linear series) =================
     After util.js and bits.js. A relationship is ADD(start, step) or MUL(start, multiplier): y = c + mx, y = c × aˣ. Values are worked out from the start, never from a rounded value.
       valG(r, x) its value · gT a multiplier as written (½, 1.1) · powH, powT a power as HTML or on the board · eqGH, eqGT its equation, start first (blue, then orange or purple); dec:true on a relationship keeps its multiplier a decimal (percentages)
       mulW(a) what × a does in words · sg(v) a value as written (exact when it is short, else 3 figures) with apx(v) true when that is rounded · YG(y, v) with the unit of a story
       crossN(A, B) the first whole x where B has gone past A and stays there */
  const ADD = (c, m) => ({ t:"add", c, m }), MUL = (c, a) => ({ t:"mul", c, a });
  const valG = (r, x) => r.t === "add" ? r6(r.c + r.m * x) : (v => Math.abs(v) >= 1 ? Math.round(v * 1e7) / 1e7 : +v.toPrecision(10))(r.c * Math.pow(r.a, x));
  const FRA = [[.5, "½", 1, 2], [.25, "¼", 1, 4], [.75, "¾", 3, 4], [1 / 3, "⅓", 1, 3], [2 / 3, "⅔", 2, 3], [.125, "⅛", 1, 8]], fraOf = a => FRA.find(f => Math.abs(f[0] - a) < 1e-9);
  const gT = a => { const f = fraOf(a); return f ? f[1] : vs(a, 4); }, gH = a => { const f = fraOf(a); return f ? FR(f[2], f[3]) : vs(a, 4); };
  const powH = (a, e) => `${fraOf(a) || a < 0 ? `(${gT(a)})` : vs(a, 4)}<sup>${e}</sup>`, powT = (a, e) => `${fraOf(a) || a < 0 ? `(${gT(a)})` : vs(a, 4)}^{${e}}`;
  const eqGH = (r, o) => { const col = o && o.col, S1 = t => col ? `<b class="cStart">${t}</b>` : t, S2 = t => col ? `<b class="${r.t === "add" ? "cStep" : "cTimes"}">${t}</b>` : t, x = LV("x"), y = LV("y"), M = r.t === "add" ? Math.abs(r.m) : 0;
    return `<span class="nw eqn">${y} = ` + (r.t === "add" ? (r.c === 0 ? `${r.m < 0 ? MINUS : ""}${S2(M === 1 ? "" : vs(M, 4))}${x}` : `${S1(vs(r.c, 4))} ${r.m < 0 ? MINUS : "+"} ${S2(M === 1 ? "" : vs(M, 4))}${x}`) : `${r.c === 1 ? "" : `${S1(vs(r.c, 4))} × `}${S2(fraOf(r.a) && !r.dec ? `(${gT(r.a)})` : vs(r.a, 4))}<sup>${x}</sup>`) + `</span>`; };
  const eqGT = r => { const M = r.t === "add" ? Math.abs(r.m) : 0; return "~y~ = " + (r.t === "add" ? (r.c === 0 ? `${r.m < 0 ? MINUS : ""}${M === 1 ? "" : vs(M, 4)}~x~` : `${vs(r.c, 4)} ${r.m < 0 ? MINUS : "+"} ${M === 1 ? "" : vs(M, 4)}~x~`) : `${r.c === 1 ? "" : `${vs(r.c, 4)} × `}${fraOf(r.a) && !r.dec ? `(${gT(r.a)})` : vs(r.a, 4)}~^{x}~`); };
  const pctOf = a => r6(Math.abs(a - 1) * 100), mulW = a => a === 2 ? "doubles" : a === 3 ? "is multiplied by 3" : a === .5 ? "halves" : a > 1 ? `goes up ${vs(pctOf(a))}%` : `goes down ${vs(pctOf(a))}%`;
  /* the new part of a bar, compared with what was there: "as much again", "half as much again", "10% of what was there" */
  const partW = a => a === 2 ? "as much again" : a === 3 ? "twice as much again" : a === 1.5 ? "half as much again" : `${vs(pctOf(a))}% of what was there`;
  const sgDp = v => { const a = Math.abs(v); if(a < 1e-12) return 0; if(a < 1000 && isInt(r6(a * 1000))) return 3; if(a >= 100) return 0; return Math.max(0, 2 - Math.floor(Math.log10(a))); };
  const sg = v => vs(v, sgDp(v)), apx = v => Math.abs(+v.toFixed(sgDp(v)) - v) > 1e-7 * Math.max(1, Math.abs(v));
  const YG = (y, v) => y.$ ? money(y.r ? Math.round(v) : v) : y.dp != null ? vs(v, y.dp) + (y.s ? (y.s === "%" ? "%" : " " + y.s) : "") : sg(v) + (y.s ? (y.s === "%" ? "%" : " " + y.s) : ""), YN = (y, v) => y.$ ? money(y.r ? Math.round(v) : v) : y.dp != null ? vs(v, y.dp) : sg(v);
  const crossN = (A, B, top) => { for(let n = 1; n <= (top || 400); n++) if(valG(B, n) > valG(A, n) + 1e-9 && valG(B, n - 1) <= valG(A, n - 1) + 1e-9 && valG(B, n + 1) > valG(A, n + 1)) return n; return null; };


  /* ================= relate/kinds.js: the five kinds of relationship, and where each one turns up (shared by the Linear and Non-linear series) =================
     After util.js, bits.js and grow.js. A kind is named by what stays the same: y ÷ x, the step, the change in the step, the multiplier, or the product.
       KINDS  id, name, same (what stays the same), test (how to check), c and b its colours, f the shape of its small graph · kindBy(id)
       DECK   story cards from other subjects (one for each kind in each subject) · MINE the same relationships in the tools on this site (tool: where)
              { k kind, sub subject or strand, t name, say the story, x, y { n the quantity, $ money, s the unit after a number }, xs, ys the first numbers, eq the equation as HTML, w what stays the same in this story's words }
       kMini(id) the small graph of a kind · numsMini(card) the card's own numbers as a graph · whatSame(xs, ys) → the kind of a list of numbers, or null · proofH(card, kind) the check for a kind, worked with the card's numbers
     Made-up numbers are made up. Facts used: the air is on average about 6.5 °C colder for each km up (Penn State METEO 3), here about 6; an octave doubles the number of vibrations (A is 110, 220, 440, 880 a second);
     the half-life of iodine-131 is about 8 days (ANSTO) and of carbon-14 about 5700 years; wavelength × frequency = speed (NESA Science 7–10 Data Book); a ball falls about 5t² m in t seconds.
     **Add a card here and it appears in the sorting deck and on the wall.** */
  const KINDS = [
    { id:"every", name:"For every", eq:"y = mx", same:"y ÷ x", test:"y ÷ x is always the same", dbl:"Double x, and y doubles.", c:"#0f766e", b:"#ccfbf1", f:x => x, tool:"/interactive-tools/stage-5/algebra/start-and-step/?tab=1" },
    { id:"start", name:"A start and a step", eq:"y = c + mx", same:"the step", test:"The step is always the same", dbl:"Double x, and y does not double: the start is there only once.", c:"#c2410c", b:"#ffedd5", f:x => .34 + .6 * x, tool:"/interactive-tools/stage-5/algebra/start-and-step/?tab=2" },
    { id:"quad", name:"Growing steps", eq:"y = kx²", same:"the change in the step", test:"The change in the step is always the same", dbl:"Double x, and y is 4 times as big.", c:"#854d0e", b:"#fef3c7", f:x => x * x, tool:"/interactive-tools/stage-5/algebra/growing-steps/" },
    { id:"mul", name:"Multiply", eq:"y = c × aˣ", same:"the multiplier", test:"The multiplier is always the same", dbl:"Add 1 to x, and y is multiplied.", c:"#6d28d9", b:"#ede9fe", f:x => .06 * Math.pow(16, x), tool:"/interactive-tools/stage-5/algebra/add-or-multiply/" },
    { id:"share", name:"Share", eq:"y = k ÷ x", same:"x × y", test:"x × y is always the same", dbl:"Double x, and y is half as big.", c:"#0369a1", b:"#e0f2fe", f:x => .13 / x, path:true }
  ];
  const kindBy = id => KINDS.find(k => k.id === id);
  const kE = t => `<span class="nw eqn">${t}</span>`, kX = LV("x"), kY = LV("y"), kF = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const C_ = (k, sub, t, say, x, y, xs, ys, eq, w) => ({ k, sub, t, say, x, y, xs, ys, eq:kE(`${kY} = ${eq}`), w });
  const X4 = [0, 1, 2, 3], X1 = [1, 2, 3, 4];
  const DECK = [
    C_("every", "Science", "A resistor", "A resistor needs 5 volts for every amp of current.", { n:"current (amps)" }, { n:"voltage", s:"V" }, X4, [0, 5, 10, 15], `5${kX}`, "It is always 5 volts for every amp."),
    C_("start", "Science", "A candle", "A candle is 12 cm tall. It burns down 2 cm every hour.", { n:"time (hours)" }, { n:"height", s:"cm" }, X4, [12, 10, 8, 6], `12 ${MINUS} 2${kX}`, "It loses the same 2 cm every hour."),
    C_("quad", "Science", "A falling ball", "Let go of a ball. It falls about 5 m in the first second, and it keeps getting faster.", { n:"time (seconds)" }, { n:"distance fallen", s:"m" }, X4, [0, 5, 20, 45], `5${kX}<sup>2</sup>`, "Each second it falls 10 m further than in the second before."),
    C_("mul", "Science", "A medical isotope", "Iodine-131 is used in hospitals. About every 8 days, half of what is left is gone.", { n:"8-day periods" }, { n:"amount left", s:"mg" }, X4, [80, 40, 20, 10], `80 × (½)<sup>${kX}</sup>`, "Every 8 days, what is left is multiplied by ½."),
    C_("share", "Science", "Ripples", "Ripples cross a pond at 12 cm a second. More ripples each second means they are closer together.", { n:"ripples a second" }, { n:"distance between them", s:"cm" }, X1, [12, 6, 4, 3], kF(12, kX), "How many × how far apart is always 12 cm a second."),
    C_("every", "Geography", "A map", "On a map, every centimetre stands for 2 km on the ground.", { n:"on the map (cm)" }, { n:"on the ground", s:"km" }, X4, [0, 2, 4, 6], `2${kX}`, "It is always 2 km for every centimetre."),
    C_("start", "Geography", "Up a mountain", "It is 18 °C at the bottom of a mountain. The air is about 6 °C colder for every kilometre up.", { n:"kilometres up" }, { n:"temperature", s:"°C" }, X4, [18, 12, 6, 0], `18 ${MINUS} 6${kX}`, "It loses the same 6 °C every kilometre."),
    C_("quad", "Geography", "Land on a map", "On a map, every centimetre stands for 2 km. Draw a square on the map. How much land is inside it?", { n:"side of the square (cm)" }, { n:"area of land", s:"km²" }, X4, [0, 4, 16, 36], `4${kX}<sup>2</sup>`, "Each centimetre wider adds 8 km² more than the last one did."),
    C_("mul", "Geography", "A growing town", "A town has 1000 people. Every 10 years there are 20% more.", { n:"decades" }, { n:"people" }, X4, [1000, 1200, 1440, 1728], `1000 × 1.2<sup>${kX}</sup>`, "Every 10 years the number is multiplied by 1.2."),
    C_("share", "Geography", "How crowded?", "600 people live on an island. How crowded would it be if the island were bigger or smaller?", { n:"area (km²)" }, { n:"people in each km²" }, X1, [600, 300, 200, 150], kF(600, kX), "Area × people in each km² is always 600 people."),
    C_("every", "PDHPE", "A steady run", "A runner goes 4 metres every second.", { n:"time (seconds)" }, { n:"distance", s:"m" }, X4, [0, 4, 8, 12], `4${kX}`, "It is always 4 metres for every second."),
    C_("start", "PDHPE", "Getting fitter", "You start by running for 10 minutes a day. Every week you make it 5 minutes longer.", { n:"weeks" }, { n:"running", s:"min" }, X4, [10, 15, 20, 25], `10 + 5${kX}`, "It goes up by the same 5 minutes every week."),
    C_("quad", "PDHPE", "Everyone plays everyone", "In a competition, every team plays every other team once.", { n:"teams" }, { n:"games" }, X1, [0, 1, 3, 6], `½${kX}(${kX} ${MINUS} 1)`, "Each new team adds 1 more game than the last new team did."),
    C_("mul", "PDHPE", "A knock-out", "64 players enter a knock-out. Half of them go out in every round.", { n:"rounds played" }, { n:"players left" }, X4, [64, 32, 16, 8], `64 × (½)<sup>${kX}</sup>`, "Every round, the number left is multiplied by ½."),
    C_("share", "PDHPE", "A bike ride", "You ride 24 km. The faster you go, the less time it takes.", { n:"speed (km/h)" }, { n:"time", s:"h" }, [6, 8, 12, 24], [4, 3, 2, 1], kF(24, kX), "Speed × time is always 24 km."),
    C_("every", "Technology", "A recipe", "A recipe needs 60 g of flour for every serve.", { n:"serves" }, { n:"flour", s:"g" }, X4, [0, 60, 120, 180], `60${kX}`, "It is always 60 g for every serve."),
    C_("start", "Technology", "Printing T-shirts", "It costs $20 to set up the printer, then $6 for every T-shirt.", { n:"T-shirts" }, { n:"cost", $:1 }, X4, [20, 26, 32, 38], `20 + 6${kX}`, "Every T-shirt adds the same $6."),
    C_("quad", "Technology", "A square courtyard", "You pave a square courtyard with square tiles.", { n:"tiles wide" }, { n:"tiles in all" }, X4, [0, 1, 4, 9], `${kX}<sup>2</sup>`, "Each border needs 2 more tiles than the one before."),
    C_("mul", "Technology", "Folding paper", "Fold a sheet of paper in half. Fold it again, and again. How many layers are there?", { n:"folds" }, { n:"layers" }, X4, [1, 2, 4, 8], `2<sup>${kX}</sup>`, "Every fold multiplies the layers by 2."),
    C_("share", "Technology", "Bike gears", "The front gear of a bike has 48 teeth. A smaller back gear makes the back wheel turn more times.", { n:"teeth on the back gear" }, { n:"back wheel turns" }, [12, 16, 24, 32], [4, 3, 2, 1.5], kF(48, kX), "Teeth × turns is always 48."),
    C_("every", "Commerce", "A casual job", "A casual job pays $25 an hour.", { n:"hours" }, { n:"pay", $:1 }, X4, [0, 25, 50, 75], `25${kX}`, "It is always $25 for every hour."),
    C_("start", "Commerce", "A taxi", "A taxi costs $5 to get in, then $2 for every kilometre.", { n:"distance (km)" }, { n:"cost", $:1 }, X4, [5, 7, 9, 11], `5 + 2${kX}`, "Every kilometre adds the same $2."),
    C_("quad", "Commerce", "A cake stall", "At $1 you would sell 36 cakes. Every dollar more on the price, and you sell 4 fewer. How much money do you take?", { n:"price ($)" }, { n:"money taken", $:1 }, X1, [36, 64, 84, 96], `40${kX} ${MINUS} 4${kX}<sup>2</sup>`, "Each dollar on the price brings in $8 less than the last one did."),
    C_("mul", "Commerce", "Savings", "You put $500 in a savings account that grows by 10% every year.", { n:"years" }, { n:"savings", $:1 }, X4, [500, 550, 605, 665.5], `500 × 1.1<sup>${kX}</sup>`, "Every year the savings are multiplied by 1.1."),
    C_("share", "Commerce", "A holiday house", "A holiday house costs $1200. Friends share the cost equally.", { n:"friends" }, { n:"each one pays", $:1 }, X1, [1200, 600, 400, 300], kF("$1200", kX), "Friends × what each one pays is always $1200."),
    C_("every", "Creative arts", "A song", "A song has 90 beats every minute.", { n:"minutes" }, { n:"beats" }, X4, [0, 90, 180, 270], `90${kX}`, "It is always 90 beats for every minute."),
    C_("start", "Creative arts", "Hanging pictures", "You leave 30 cm at the end of a wall. Then every picture takes up 50 cm.", { n:"pictures" }, { n:"wall used", s:"cm" }, X4, [30, 80, 130, 180], `30 + 50${kX}`, "Every picture adds the same 50 cm."),
    C_("quad", "Creative arts", "A bigger poster", "A small poster uses 3 mL of ink. Make it twice as wide and twice as high, then 3 times, then 4 times.", { n:"times as wide and high" }, { n:"ink", s:"mL" }, X1, [3, 12, 27, 48], `3${kX}<sup>2</sup>`, "Each time, it needs 6 mL more extra ink than the time before."),
    C_("mul", "Creative arts", "Up an octave", "A low A is 110 vibrations a second. Every octave higher, there are twice as many.", { n:"octaves up" }, { n:"vibrations a second" }, X4, [110, 220, 440, 880], `110 × 2<sup>${kX}</sup>`, "Every octave multiplies the vibrations by 2."),
    C_("share", "Creative arts", "A guitar string", "Press a guitar string so that only part of it moves. A shorter string vibrates faster.", { n:"length that moves (cm)" }, { n:"vibrations a second" }, [15, 20, 30, 60], [800, 600, 400, 200], kF("12\u202F000", kX), "Length × vibrations is always 12\u202F000."),
    C_("every", "English and History", "A timeline", "On a timeline, every centimetre stands for 50 years.", { n:"length (cm)" }, { n:"time", s:"years" }, X4, [0, 50, 100, 150], `50${kX}`, "It is always 50 years for every centimetre."),
    C_("start", "English and History", "Reading a novel", "A novel has 240 pages. You read 30 pages every night.", { n:"nights" }, { n:"pages left" }, X4, [240, 210, 180, 150], `240 ${MINUS} 30${kX}`, "It loses the same 30 pages every night."),
    C_("quad", "English and History", "Letters", "In a group, every student writes a letter to every other student.", { n:"students" }, { n:"letters" }, X1, [0, 2, 6, 12], `${kX}(${kX} ${MINUS} 1)`, "Each new student adds 2 more letters than the last new student did."),
    C_("mul", "English and History", "Your family tree", "You have 2 parents. Each of them has 2 parents, and so on.", { n:"generations back" }, { n:"people in that generation" }, X1, [2, 4, 8, 16], `2<sup>${kX}</sup>`, "Every generation back, the number is multiplied by 2."),
    C_("share", "English and History", "Typing an essay", "You have 1200 words to type. The faster you type, the less time it takes.", { n:"words a minute" }, { n:"time", s:"min" }, [10, 20, 30, 40], [120, 60, 40, 30], kF(1200, kX), "Words a minute × minutes is always 1200 words.")
  ];
  const M_ = (k, sub, t, url, say, x, y, xs, ys, eq, w) => Object.assign(C_(k, sub, t, say, x, y, xs, ys, eq, w), { tool:"/interactive-tools/" + url }), T5 = "stage-5/algebra/", N5 = "stage-5/number/", M4 = "stage-4/measurement-space/", M5 = "stage-5/measurement-space/";
  const MINE = [
    M_("every", "Money", "Earning Money", N5 + "earning-money/", "A job pays $26 for every hour of work.", { n:"hours" }, { n:"pay", $:1 }, X4, [0, 26, 52, 78], `26${kX}`, "It is always $26 for every hour."),
    M_("start", "Money", "Commission", N5 + "commission-piecework-royalties/", "A shop pays you $200 a week, and $15 more for every phone you sell.", { n:"phones sold" }, { n:"pay", $:1 }, X4, [200, 215, 230, 245], `200 + 15${kX}`, "Every phone adds the same $15."),
    M_("start", "Money", "Simple Interest", N5 + "simple-interest/", "You invest $1000. It earns $50 every year, always on the $1000.", { n:"years" }, { n:"total", $:1 }, X4, [1000, 1050, 1100, 1150], `1000 + 50${kX}`, "Every year adds the same $50."),
    M_("mul", "Money", "Compound Interest", N5 + "compound-interest/", "You invest $1000. Every year it earns 10% of everything that is there.", { n:"years" }, { n:"total", $:1 }, X4, [1000, 1100, 1210, 1331], `1000 × 1.1<sup>${kX}</sup>`, "Every year the total is multiplied by 1.1."),
    M_("mul", "Money", "Depreciation", N5 + "compound-interest/", "A $10 000 car loses 20% of its value every year.", { n:"years" }, { n:"value", $:1 }, X4, [10000, 8000, 6400, 5120], `10\u202F000 × 0.8<sup>${kX}</sup>`, "Every year the value is multiplied by 0.8."),
    M_("every", "Number", "Unit Conversion", M4 + "unit-conversion-number-line/", "Every metre is 100 centimetres.", { n:"metres" }, { n:"centimetres" }, X4, [0, 100, 200, 300], `100${kX}`, "It is always 100 cm for every metre."),
    M_("start", "Number", "Counting Strategies", "stage-4/algebra/counting-strategies-linear/", "Start at 5 and count up by 3s.", { n:"jumps" }, { n:"number reached" }, X4, [5, 8, 11, 14], `5 + 3${kX}`, "Every jump adds the same 3."),
    M_("quad", "Number", "Times Table Chart", "stage-3/number/timestable-chart/", "Go down the diagonal of the times table chart: 1 × 1, 2 × 2, 3 × 3 …", { n:"number" }, { n:"number × itself" }, X1, [1, 4, 9, 16], `${kX}<sup>2</sup>`, "Each step along the diagonal is 2 more than the one before."),
    M_("mul", "Number", "The Powers Ladder", N5 + "powers-ladder/", "Go up the ladder of powers: every rung is 10 times the one below.", { n:"index" }, { n:"power of 10" }, X4, [1, 10, 100, 1000], `10<sup>${kX}</sup>`, "Every rung multiplies by 10."),
    M_("every", "Algebra", "Walk the Graph", T5 + "walk-the-graph/", "Someone walks away from the door at 2 metres every second.", { n:"time (seconds)" }, { n:"distance", s:"m" }, X4, [0, 2, 4, 6], `2${kX}`, "It is always 2 metres for every second."),
    M_("start", "Algebra", "Visual Patterns", "stage-4/algebra/visual-patterns/", "Make a row of squares from matchsticks. Each new square needs 3 more.", { n:"squares" }, { n:"matchsticks" }, X1, [4, 7, 10, 13], `1 + 3${kX}`, "Every new square adds the same 3."),
    M_("quad", "Algebra", "Growing Steps", T5 + "growing-steps/", "Grow a square of tiles, one border at a time.", { n:"tiles wide" }, { n:"tiles" }, X4, [0, 1, 4, 9], `${kX}<sup>2</sup>`, "Each border needs 2 more tiles than the one before."),
    M_("mul", "Algebra", "Outbreak", T5 + "outbreak/", "Every day, each person who has it passes it on to 1 more.", { n:"days" }, { n:"people" }, X4, [1, 2, 4, 8], `2<sup>${kX}</sup>`, "Every day the number is multiplied by 2."),
    M_("share", "Algebra", "Variation (this tool)", T5 + "same-graph-different-story/?tab=4", "A garden bed has an area of 24 m². Make it wider, and it gets shorter.", { n:"width (m)" }, { n:"length", s:"m" }, X1, [24, 12, 8, 6], kF(24, kX), "Width × length is always 24 m²."),
    M_("every", "Measurement", "Circumference", M4 + "circumference-of-a-circle/", "Every circle is about 3.14 times as far around as it is across.", { n:"diameter (cm)" }, { n:"around", s:"cm" }, X4, [0, 3.14, 6.28, 9.42], `3.14${kX}`, "Around ÷ across is always π, about 3.14."),
    M_("quad", "Measurement", "Area of a Circle", M4 + "area-of-a-circle/", "Make the radius of a circle longer, one centimetre at a time. Use π ≈ 3.14.", { n:"radius (cm)" }, { n:"area", s:"cm²" }, X4, [0, 3.14, 12.56, 28.26], `3.14${kX}<sup>2</sup>`, "Each centimetre adds 6.28 cm² more than the last one did."),
    M_("quad", "Measurement", "Same Shape, Any Size", M5 + "same-shape-any-size/", "Enlarge a photo with an area of 6 cm². Make its sides 2, 3, then 4 times as long.", { n:"scale factor" }, { n:"area", s:"cm²" }, X1, [6, 24, 54, 96], `6${kX}<sup>2</sup>`, "Each time, it adds 12 cm² more than the time before."),
    M_("share", "Measurement", "Same Product", M5 + "same-product/", "Two chords cross at the same point inside a circle. Turn one: when one part gets longer, the other gets shorter.", { n:"one part (cm)" }, { n:"other part", s:"cm" }, [2, 3, 4, 6], [6, 4, 3, 2], kF(12, kX), "One part × the other part is always 12."),
    M_("start", "Data and chance", "Two Variables", "stage-5/statistics-probability/two-variables/", "A line of best fit through some data goes up 2 for every 1 across, from 10.", { n:"first variable" }, { n:"second variable" }, X4, [10, 12, 14, 16], `10 + 2${kX}`, "The line goes up the same 2 every time."),
    M_("mul", "Data and chance", "Coin Flip", "stage-5/statistics-probability/coin-flip/", "Flip a coin again and again. What is the chance that every flip is heads?", { n:"flips" }, { n:"chance", s:"%" }, X4, [100, 50, 25, 12.5], `100 × (½)<sup>${kX}</sup>`, "Every flip multiplies the chance by ½.")
  ];
  DECK.forEach((c, i) => { c.id = "d" + i; }); MINE.forEach((c, i) => { c.id = "m" + i; c.mine = true; });
  const SUBS = ["Science", "Geography", "PDHPE", "Technology", "Commerce", "Creative arts", "English and History"], STRANDS = ["Money", "Number", "Algebra", "Measurement", "Data and chance"];
  /* a value of a card, with its unit */
  const cv_ = (y, v) => y.$ ? money(v) : vs(v) + (y.s ? (y.s === "%" ? "%" : " " + y.s) : "");
  /* what stays the same in a list of numbers? The first test that works, strongest first */
  function whatSame(xs, ys){
    const eq = a => a.every(v => Math.abs(v - a[0]) < 1e-6 * Math.max(1, Math.abs(a[0]))), n = xs.length, dx = xs.slice(1).map((x, i) => x - xs[i]), even = eq(dx);
    const st = ys.slice(1).map((y, i) => y - ys[i]), nz = xs.map((x, i) => [x, ys[i]]).filter(p => p[0] !== 0);
    if(even && eq(st)) return Math.abs(ys[0] - st[0] / dx[0] * xs[0]) < 1e-6 && Math.abs(st[0]) > 1e-9 ? "every" : "start";
    if(!even && nz.length > 1 && eq(nz.map(p => p[1] / p[0])) && xs.every((x, i) => x !== 0 || ys[i] === 0)) return "every";
    if(n > 2 && xs.every(x => x !== 0) && eq(xs.map((x, i) => x * ys[i])) && Math.abs(ys[0]) > 1e-9) return "share";
    if(even && ys.every(y => Math.abs(y) > 1e-9) && eq(ys.slice(1).map((y, i) => y / ys[i]))) return "mul";
    if(even && n > 3 && eq(st.slice(1).map((s, i) => s - st[i]))) return "quad";
    return null;
  }
  /* the small graph of a kind */
  function kMini(id, o){
    o = o || {}; const K = kindBy(id), W = 100, H = 66, X = x => 12 + 80 * x, Y = y => 57 - 48 * y, P = []; for(let i = 0; i <= 40; i++){ const x = i / 40, y = K.f(x); if(y <= 1.0001) P.push(X(x).toFixed(1) + "," + Y(y).toFixed(1)); }
    return `<svg class="mg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M12 5V57H96" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${P.join(" ")}" fill="none" stroke="${K.c}" stroke-width="${o.sw || 4}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  /* the numbers of a card as a graph: its points, and a curve through them when that is asked for */
  function numsMini(c, o){
    o = o || {}; const W = 150, H = 100, hi = Math.max(...c.ys), xh = Math.max(...c.xs), X = x => 14 + 124 * x / (xh * 1.06), Y = y => 88 - 76 * y / (hi * 1.06), K = kindBy(c.k), fx = curveOf(c); let h = `<path d="M14 6V88H144" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(fx && o.line !== false){ const P = []; for(let i = 0; i <= 60; i++){ const x = xh * 1.04 * i / 60; if(c.k === "share" && x < c.xs[0] * .96) continue; const y = fx(x); if(y <= hi * 1.06 && y >= -1e-9) P.push(X(x).toFixed(1) + "," + Y(y).toFixed(1)); } h += `<polyline points="${P.join(" ")}" fill="none" stroke="${K.c}" stroke-width="3" opacity=".45" stroke-linecap="round" stroke-linejoin="round"/>`; }
    c.xs.forEach((x, i) => { h += `<circle cx="${X(x).toFixed(1)}" cy="${Y(c.ys[i]).toFixed(1)}" r="4.6" fill="${o.plain ? "#334155" : K.c}"/>`; });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The first numbers as points on a graph">${h}</svg>`;
  }
  /* the rule that goes through a card's numbers */
  function curveOf(c){
    const [x0, x1, x2] = c.xs, [y0, y1, y2] = c.ys;
    if(c.k === "every" || c.k === "start"){ const m = (y1 - y0) / (x1 - x0); return x => y0 + m * (x - x0); }
    if(c.k === "mul"){ const a = Math.pow(y1 / y0, 1 / (x1 - x0)); return x => y0 * Math.pow(a, x - x0); }
    if(c.k === "share") return x => x0 * y0 / x;
    const A = (y2 - 2 * y1 + y0) / 2, B = y1 - y0 - A; return x => { const t = x - x0; return y0 + B * t + A * t * t; };
  }
  /* one test, worked with the card's own numbers: what you get each time */
  function proofH(c, k){
    const n = c.xs.length, v = z => vs(z, 2), st = c.ys.slice(1).map((y, i) => y - c.ys[i]), sgn = z => (z < 0 ? MINUS : "+") + v(Math.abs(z)), rt = c.ys.slice(1).map((y, i) => c.ys[i] ? y / c.ys[i] : NaN), fr = r => { const f = FRA.find(q => Math.abs(q[0] - r) < 1e-6); return f ? f[1] : (Math.abs(r * 100 - Math.round(r * 100)) < 1e-6 ? "" : "about ") + v(r); }, L = a => a.join(", ");
    if(k === "every") return `<span class="mth">${c.xs.map((x, i) => x ? `${v(c.ys[i])} ÷ ${v(x)} = ${v(c.ys[i] / x)}` : null).filter(Boolean).slice(0, 3).join(" &nbsp; ")}</span>`;
    if(k === "start") return `The steps are <span class="mth">${L(st.map(sgn))}</span>`;
    if(k === "quad") return `The steps are <span class="mth">${L(st.map(sgn))}</span>, and they change by <span class="mth">${L(st.slice(1).map((s, i) => sgn(s - st[i])))}</span>`;
    if(k === "mul") return `The multipliers are <span class="mth">${L(rt.map(r => isFinite(r) ? "× " + fr(r) : "none (you can’t multiply 0 to get there)"))}</span>`;
    return `<span class="mth">${c.xs.map((x, i) => `${v(x)} × ${v(c.ys[i])} = ${v(x * c.ys[i])}`).slice(0, 3).join(" &nbsp; ")}</span>`;
  }


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.sameGraph.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Same graph", 2:"Same story", 3:"Sort them", 4:"Variation", 5:"The wall" };
  const SET0 = { tab:1, lvl:"b", k1:"mix", k2:"mix", k3:"mix", k4:"mix", idea:true, pred:true, view:"sub" };
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const x_ = LV("x"), y_ = LV("y"), k_ = LV("k"), BL = x => `<b class="cStart">${x}</b>`;
  const LVN = { a:"Getting started", b:"Core", c:"Going further" }, LVL = () => S.set.lvl;

  /* ---------------- tab 1: one graph, three stories ----------------
     A set is one relationship. Its three stories use the same numbers, so only the words and the units change. One of the three only has dots.
       st: { id its picture, sub, t, say, xt, yt the words on the axes, $ money up the side, at(x, y) what a point says, g what the step (or the multiplier) says: [right, the wrong way round, not the step], j joined, w why }
       odd: two more stories with this graph and one without · all of the numbers are made up, apart from those in relate/kinds.js */
  const pl = (n, one, many) => `${vs(n)} ${n === 1 ? one : many || one + "s"}`;
  const T1 = {
    every:{ X:6, nums:[[4], [5], [3], [6]], r:m => ADD(0, m), st:[
      { id:"ohm", sub:"Science", t:"A resistor", say:m => `This resistor needs ${m} volts for every amp of current.`, xt:"Current (amps)", yt:"Voltage (volts)", at:(x, y) => `A current of ${pl(x, "amp")} needs ${pl(y, "volt")}.`, g:m => [`Every extra amp needs ${m} more volts.`, `Every extra volt gives ${m} more amps.`, `The current is ${m} amps at the start.`], j:1, w:"The current can be 2½ amps, so the points in between count too." },
      { id:"map", sub:"Geography", t:"A map", say:m => `On this map, 1 cm stands for ${m} km.`, xt:"On the map (cm)", yt:"On the ground (km)", at:(x, y) => `${vs(x)} cm on the map is ${vs(y)} km on the ground.`, g:m => [`Every centimetre stands for ${m} km.`, `Every kilometre is ${m} cm on the map.`, `The map is ${m} cm wide.`], j:1, w:"You can measure 2½ cm on a map, so the points in between count too." },
      { id:"tix", sub:"Commerce", t:"Raffle tickets", say:m => `Raffle tickets cost $${m} each.`, xt:"Tickets", yt:"Cost ($)", $:1, no:"half a ticket", at:(x, y) => `${pl(x, "ticket")} ${x === 1 ? "costs" : "cost"} ${money(y)}.`, g:m => [`Every ticket costs $${m} more.`, `Every dollar buys ${m} tickets.`, `The first ticket is ${m} times as dear.`], j:0, w:"You can’t buy half a ticket, so only the dots are real." }],
      odd:m => [`A runner goes ${m} metres every second.`, `Every cake needs ${m} eggs.`, `A taxi costs $${m} to get in, then $${m} a kilometre.`, `With 0 km you have already paid $${m}, so this graph starts at ${m}, not at 0.`] },
    start:{ X:8, nums:[[2, 5], [3, 4], [2, 6], [3, 5]], r:(m, c) => ADD(c, m), st:[
      { id:"taxi", sub:"Commerce", t:"A taxi", say:(m, c) => `A taxi costs $${c} to get in, then $${m} for every kilometre.`, xt:"Distance (km)", yt:"Cost ($)", $:1, at:(x, y) => `A trip of ${vs(x)} km costs ${money(y)}.`, g:m => [`Every kilometre adds $${m}.`, `Every dollar takes you ${m} km.`, `It costs $${m} to get in.`], s:c => `It costs $${c} before you have gone anywhere.`, j:1, w:"A trip can be 2½ km long, so the points in between count too." },
      { id:"plant", sub:"Science", t:"A seedling", say:(m, c) => `A seedling is ${c} cm tall. It grows ${m} cm every week.`, xt:"Time (weeks)", yt:"Height (cm)", at:(x, y) => `After ${pl(x, "week")}, it is ${vs(y)} cm tall.`, g:m => [`It grows ${m} cm every week.`, `It takes ${m} weeks to grow 1 cm.`, `It is ${m} cm tall at the start.`], s:c => `It is ${c} cm tall at the start.`, j:1, w:"It is growing all the time, so the points in between count too." },
      { id:"chap", sub:"English", t:"A novel", say:(m, c) => `You have read ${c} chapters of a novel. You read ${m} more every night.`, xt:"Nights", yt:"Chapters read", no:"half a night’s reading", at:(x, y) => `After ${pl(x, "night")}, you have read ${vs(y)} chapters.`, g:m => [`You read ${m} more chapters every night.`, `Every chapter takes ${m} nights.`, `You have read ${m} chapters already.`], s:c => `You have already read ${c} chapters.`, j:0, w:"You read once a night and nothing happens in between, so only the dots are real." }],
      odd:(m, c) => [`A cyclist is going at ${c} m/s. Every second, she goes ${m} m/s faster.`, `It is ${c} °C at sunrise. It gets ${m} °C warmer every hour.`, `A club costs $${m} to join, then $${c} a visit.`, `That starts at ${m} and goes up by ${c}. The two numbers have swapped jobs.`] },
    down:{ X:6, nums:[[-2, 12], [-3, 18], [-4, 24]], r:(m, c) => ADD(c, m), st:[
      { id:"candle", sub:"Science", t:"A candle", say:(m, c) => `A candle is ${c} cm tall. It burns down ${-m} cm every hour.`, xt:"Time (hours)", yt:"Height (cm)", at:(x, y) => `After ${pl(x, "hour")}, it is ${vs(y)} cm tall.`, g:m => [`It loses ${-m} cm every hour.`, `It takes ${-m} hours to lose 1 cm.`, `It is ${-m} cm tall at the start.`], s:c => `It is ${c} cm tall when it is lit.`, j:1, w:"It is burning all the time, so the points in between count too.", z:"the candle has burned away" },
      { id:"temp", sub:"Geography", t:"After sunset", say:(m, c) => `It is ${c} °C at sunset. It gets ${-m} °C colder every hour.`, xt:"Time (hours)", yt:"Temperature (°C)", at:(x, y) => `After ${pl(x, "hour")}, it is ${vs(y)} °C.`, g:m => [`It gets ${-m} °C colder every hour.`, `It takes ${-m} hours to get 1 °C colder.`, `It is ${-m} °C at sunset.`], s:c => `It is ${c} °C at sunset.`, j:1, w:"The temperature changes all the time, so the points in between count too.", z:"it is 0 °C" },
      { id:"chapL", sub:"English", t:"A novel", say:(m, c) => `You have ${c} chapters of a novel left. You read ${-m} every night.`, xt:"Nights", yt:"Chapters left", no:"half a night’s reading", at:(x, y) => `After ${pl(x, "night")}, there are ${vs(y)} chapters left.`, g:m => [`There are ${-m} fewer chapters left every night.`, `Every chapter takes ${-m} nights.`, `There are ${-m} chapters left at the start.`], s:c => `There are ${c} chapters left at the start.`, j:0, w:"You read once a night and nothing happens in between, so only the dots are real.", z:"you have finished" }],
      odd:(m, c) => [`A tank holds ${c} litres. It leaks ${-m} litres every hour.`, `You have ${c} songs to learn. You learn ${-m} every week.`, `You have $${c}. Every week you spend half of what is left.`, `Half of ${c} is ${c / 2}, and half of that is ${vs(c / 4)}. The steps get smaller, so this graph is a curve.`] },
    quad:{ X:5, nums:[[4], [9]], r:k => ({ t:"quad", k }), st:[
      { id:"land", sub:"Geography", t:"Land on a map", say:k => `On a map, 1 cm stands for ${Math.sqrt(k)} km. You draw a square on the map.`, xt:"Side of the square (cm)", yt:"Area of land (km²)", at:(x, y) => `A square ${vs(x)} cm wide on the map is ${vs(y)} km² of land.`, g:() => ["There is 4 times as much land.", "There is twice as much land.", "There is 2 km² more land."], q:"Draw the square twice as wide. What happens to the land inside it?", j:1, w:"A square can be 2½ cm wide, so the points in between count too." },
      { id:"trol", sub:"Science", t:"A ball on a ramp", say:k => `A ball rolls down a ramp, faster and faster. It rolls ${k} cm in the first second.`, xt:"Time (seconds)", yt:"Distance (cm)", at:(x, y) => `After ${pl(x, "second")}, it has rolled ${vs(y)} cm.`, g:() => ["It rolls 4 times as far.", "It rolls twice as far.", "It rolls 2 cm further."], q:"The ball rolls for twice as long. How far does it get?", j:1, w:"The ball is rolling all the time, so the points in between count too." },
      { id:"mos", sub:"Creative arts", t:"A mosaic", say:k => `A mosaic has ${k} square panels, all the same size. Each one is made of square tiles.`, xt:"Tiles across each panel", yt:"Tiles in all", no:"half a tile", at:(x, y) => `With ${pl(x, "tile")} across each panel, it needs ${pl(y, "tile")}.`, g:() => ["It needs 4 times as many tiles.", "It needs twice as many tiles.", "It needs 2 more tiles."], q:"Make every panel twice as many tiles across. How many tiles does it need?", j:0, w:"You can’t have half a tile, so only the dots are real." }],
      odd:k => [`A badge uses ${k} mL of ink. You print it ${x_} times as wide and ${x_} times as high. How much ink?`, `A farm has ${k} square paddocks, each ${x_} km wide. How much land?`, `A square garden is ${x_} m wide. How much fence goes around it?`, `The fence is 4${x_}. It goes up by 4 every time, so this graph is a straight line. (The <b>area</b> of the garden would be a curve.)`] },
    grow:{ X:5, nums:[[2, 1], [2, 3]], r:(a, c) => MUL(c, a), st:[
      { id:"alg", sub:"Science", t:"Algae on a pond", say:(a, c) => `Algae covers ${c} m² of a pond. Every week, it covers twice as much.`, xt:"Time (weeks)", yt:"Area covered (m²)", at:(x, y) => `After ${pl(x, "week")}, it covers ${near(y)} m².`, g:() => ["It covers twice as much every week.", "It covers 2 m² more every week.", "It takes 2 weeks to cover twice as much."], j:1, w:"It is growing all the time, so the points in between count too." },
      { id:"oct", sub:"Creative arts", t:"Up an octave", say:(a, c) => `A note has ${c}00 vibrations a second. Every octave higher, there are twice as many.`, xt:"Octaves up", yt:"Vibrations (hundreds a second)", at:(x, y) => `${pl(x, "octave")} up, there are ${isInt(y) ? vs(y * 100) : `about ${vs(y * 100, 0)}`} vibrations a second.`, g:() => ["Every octave, there are twice as many.", "Every octave, there are 200 more.", "It takes 2 octaves to have twice as many."], j:1, w:"There are other notes inside every octave, so the points in between count too." },
      { id:"pap", sub:"Technology", t:"Folding paper", say:(a, c) => `You fold ${c === 1 ? "a sheet" : `a stack of ${c} sheets`} of paper in half, again and again.`, xt:"Folds", yt:"Layers of paper", no:"half a fold", at:(x, y) => `After ${pl(x, "fold")}, there ${y === 1 ? "is" : "are"} ${pl(y, "layer")}.`, g:() => ["Every fold makes twice as many layers.", "Every fold makes 2 more layers.", "Every layer needs 2 folds."], j:0, w:"You can’t fold it half a time, so only the dots are real." }],
      odd:(a, c) => [`${c === 1 ? "One cell divides" : `${c} cells divide`} in two every hour. How many cells?`, `${c === 1 ? "One person has" : `${c} people have`} heard some news. Every day, twice as many people have heard it.`, `A plant is ${c} cm tall. It grows 2 cm every week.`, `That <b>adds</b> 2 every week: ${c}, ${c + 2}, ${c + 4}, ${c + 6}. Its graph is a straight line.`] },
    half:{ X:6, nums:[[.5, 64], [.5, 32]], r:(a, c) => MUL(c, a), st:[
      { id:"iod", sub:"Science", t:"A medical isotope", say:(a, c) => `There are ${c} mg of iodine-131. About every 8 days, half of what is left is gone.`, xt:"Time (8-day periods)", yt:"Amount left (mg)", at:(x, y) => `After ${vs(8 * x)} days, there ${near(y) === "1" ? "is" : "are"} ${near(y)} mg left.`, g:() => ["Half of what is left goes in each period.", "Half a milligram goes in each period.", "It is all gone after 2 periods."], j:1, w:"It is changing all the time, so the points in between count too." },
      { id:"pipe", sub:"Creative arts", t:"Organ pipes", say:(a, c) => `An organ pipe is ${c} cm long. For a note one octave higher, the pipe is half as long.`, xt:"Octaves up", yt:"Length of the pipe (cm)", at:(x, y) => `${pl(x, "octave")} up, the pipe is ${near(y)} cm long.`, g:() => ["Every octave up, the pipe is half as long.", "Every octave up, the pipe is ½ cm shorter.", "Half a pipe is one octave long."], j:1, w:"There is a pipe for every note inside the octave, so the points in between count too." },
      { id:"team", sub:"PDHPE", t:"A knock-out", say:(a, c) => `${c} players enter a knock-out. Half of them go out in every round.`, xt:"Rounds played", yt:"Players left", no:"half a round", at:(x, y) => `After ${pl(x, "round")}, there ${y === 1 ? "is" : "are"} ${pl(y, "player")} left.`, g:() => ["Half of the players go out in every round.", "Half a player goes out in every round.", "The knock-out lasts half a round."], j:0, w:"A round is played or it isn’t, so only the dots are real." }],
      odd:(a, c) => [`You cut a strip of paper ${c} cm long in half, and in half again. How long is each piece?`, `A poster is ${c} cm wide. A copier makes it half as wide, again and again.`, `A tank holds ${c} litres. It loses ${c / 2} litres every hour.`, `That loses the <b>same</b> ${c / 2} litres every hour, so it is empty after 2 hours. Its graph is a straight line.`] }
  };
  const near = v => isInt(r6(v * 100)) ? vs(v) : "about " + vs(v, v < 10 ? 1 : 0);
  const val1 = (r, x) => r.t === "quad" ? r6(r.k * x * x) : valG(r, x);
  const eq1H = (r, col) => r.t === "quad" ? `<span class="nw eqn">${y_} = ${col ? PU(vs(r.k)) : vs(r.k)}${x_}<sup>2</sup></span>` : eqGH(r, { col });
  const eq1T = r => r.t === "quad" ? `~y~ = ${vs(r.k)}~x~^{2}` : eqGT(r);
  const KOF = { every:"every", start:"start", down:"start", quad:"quad", grow:"mul", half:"mul" };

  /* ---------------- tab 2: one story, more than one graph ---------------- */
  const SHP = { up:x => .92 * x, down:x => .92 - .92 * x, curve:x => .92 * x * x, dcurve:x => .92 - .92 * x * x, hill:x => 3.6 * x * (1 - x), flat:() => .55 };
  const shp = (id, c) => miniGraph({ win:[1.06, 1], lines:[{ f:SHP[id], a:0, b:1, c:c || "#334155", sw:4 }] });
  const thenM = q => [15, 25, 35].slice(0, Math.round(Math.sqrt(q.h / 5)) - 1).map(v => v + " m").join(", then ");
  const T2 = {
    candle:q => ({ t:"A candle", s:"Science", say:`A candle is ${q.h} cm tall. It burns down ${q.r} cm every hour.`, xt:"Hours", hi:q.h / q.r, st:.25, w:[
      { id:"A", t:"Height left (cm)", f:x => q.h - q.r * x, k:"start", eq:ADD(q.h, -q.r), ok:"down", why:{ down:"", up:"That candle would be growing.", flat:"That candle isn’t burning.", dcurve:"That one burns slowly at first, then faster and faster." }, q:"You measure the height that is <b>left</b>. Which graph?", tip:`It starts at ${q.h} and loses ${q.r} every hour: a straight line down.` },
      { id:"B", t:"Amount burned (cm)", f:x => q.r * x, k:"every", eq:ADD(0, q.r), ok:"up", why:{ up:"", down:`That starts at ${q.h}. Nothing has burned away yet.`, flat:"That says nothing burns away.", curve:"That burns away faster and faster." }, q:"Now you measure how much has <b>burned away</b>. Which graph?", tip:`It is the same candle, and now the graph goes up. It starts at 0 and gains ${q.r} every hour.` }],
      ask:["sum", "Both together", `At any time, add the two heights. What do you get?`, [["a", `Always ${q.h} cm`], ["b", "It gets smaller"], ["c", "It gets bigger"]], { a:`Yes: what is left and what has burned make the whole candle.`, b:"One gets smaller, but the other gets bigger by just as much.", c:"One gets bigger, but the other gets smaller by just as much." }, `Height left + amount burned = ${q.h} cm, all the time.`] }),
    ball:q => ({ t:"A falling ball", s:"Science", say:`A ball is let go from ${q.h} m up.`, xt:"Seconds", hi:Math.sqrt(q.h / 5), st:.1, w:[
      { id:"A", t:"Height above the ground (m)", f:x => q.h - 5 * x * x, k:"quad", eq:null, eqh:`<span class="nw eqn">${y_} = ${q.h} ${MINUS} 5${x_}<sup>2</sup></span>`, ok:"dcurve", why:{ dcurve:"", down:"That comes down the same distance every second. This ball gets faster and faster.", curve:"That one starts on the ground and goes up.", hill:"That is a ball someone throws up." }, q:"You measure its <b>height above the ground</b>. Which graph?", tip:"It comes down slowly at first, then faster and faster. The graph is not a picture of the path: the ball falls straight down." },
      { id:"B", t:"Distance fallen (m)", f:x => 5 * x * x, k:"quad", eq:{ t:"quad", k:5 }, ok:"curve", why:{ curve:"", up:"That falls the same distance every second. This ball gets faster and faster.", flat:"That ball doesn’t fall at all.", hill:"That ball would have to come back." }, q:"Now you measure how far it has <b>fallen</b>. Which graph?", tip:`It falls about 5 m in the first second, then ${thenM(q)}. It is the first graph, turned over.` },
      { id:"C", t:"Speed (m/s)", f:x => 10 * x, k:"every", eq:ADD(0, 10), ok:"up", why:{ up:"", curve:"Its speed goes up by the same amount every second.", flat:"That is a steady speed. This ball gets faster.", down:"That ball starts fast and slows down." }, q:"Now you measure its <b>speed</b>. Which graph?", tip:"Every second it goes about 10 m/s faster: the same step every time. The speed makes a straight line." }],
      ask:["sum", "Which one is a straight line?", `The ball gets faster and faster. Why is its <b>speed</b> graph a straight line?`, [["a", "It gains the same speed every second"], ["b", "It falls the same distance every second"], ["c", "It falls straight down"]], { a:"Yes: about 10 m/s more, every second.", b:`The distances grow: 5 m, then ${thenM(q)}. It is the speed that has equal steps.`, c:"The graph is not a picture of the path. It shows how the speed changes." }, "The speed has equal steps. The distance has steps that grow."] }),
    fence:q => ({ t:"A garden bed", s:"Design and Technology", say:`You have ${q.L} m of fence to go around a rectangular garden bed.`, xt:"Width (m)", hi:q.L / 2, st:.5, w:[
      { id:"A", t:"Length (m)", f:x => q.L / 2 - x, k:"start", eq:ADD(q.L / 2, -1), ok:"down", why:{ down:"", up:"Wider beds use more fence for the width. That leaves less for the length.", flat:"The length can’t stay the same: there is only so much fence.", curve:"Wider beds are shorter, not longer." }, q:"You make the bed wider. What happens to its <b>length</b>?", tip:`Width + length is always ${q.L / 2} m, half of the fence. Every metre wider is 1 metre shorter.` },
      { id:"B", t:"Area (m²)", f:x => x * (q.L / 2 - x), k:"quad", eq:null, eqh:`<span class="nw eqn">${y_} = ${x_}(${q.L / 2} ${MINUS} ${x_})</span>`, ok:"hill", why:{ hill:"", up:`A bed ${q.L / 2} m wide has no length left, so its area is 0.`, flat:"The fence stays the same. The space inside it doesn’t.", down:"A bed 0 m wide has no area at all." }, q:"What happens to its <b>area</b>?", tip:`Very thin and very wide beds have almost no area. The biggest is in the middle: ${vs(q.L / 4)} by ${vs(q.L / 4)}, a square.` },
      { id:"C", t:"Fence used (m)", f:() => q.L, k:null, eq:null, eqh:`<span class="nw eqn">${y_} = ${q.L}</span>`, ok:"flat", why:{ flat:"", up:`There is only ${q.L} m of fence, however wide the bed is.`, hill:`That is the area. The fence is ${q.L} m every time.`, down:`All ${q.L} m of the fence is always used.` }, q:"What happens to the <b>fence</b> it uses?", tip:`It uses all ${q.L} m every time: a level line. The step is 0.` }],
      ask:["sum", "The most room", `Which bed has the most room inside it?`, [["a", `${vs(q.L / 4)} m by ${vs(q.L / 4)} m`], ["b", `${vs(q.L / 4 - 2)} m by ${vs(q.L / 4 + 2)} m`], ["c", "They are all the same"]], { a:`Yes: ${vs(q.L * q.L / 16)} m². For a rectangle, the square always wins.`, b:`That has an area of ${vs((q.L / 4 - 2) * (q.L / 4 + 2))} m². Can you beat it?`, c:"They have the same <b>fence</b>. Look at the area graph." }, `The area is greatest when the bed is a square, ${vs(q.L / 4)} m by ${vs(q.L / 4)} m.`] }),
    cube:q => ({ t:"A growing cube", s:"Technology", say:"You make cubes out of wire, card and clay. Each cube is bigger than the last.", xt:"Length of an edge (cm)", hi:4, st:.25, w:[
      { id:"A", t:"Wire for the edges (cm)", f:x => 12 * x, k:"every", eq:ADD(0, 12), ok:"up", why:{ up:"", curve:"Every edge gets 1 cm longer, and there are always 12 edges. That adds 12 every time.", flat:"A bigger cube needs more wire.", hill:"A bigger cube never needs less wire." }, q:"How much <b>wire</b> do the edges need?", tip:"A cube has 12 edges. Every centimetre longer adds 12 cm of wire: a straight line." },
      { id:"B", t:"Card for the faces (cm²)", f:x => 6 * x * x, k:"quad", eq:{ t:"quad", k:6 }, ok:"curve", why:{ curve:"", up:"Each face gets wider and higher, so the steps grow.", flat:"A bigger cube needs more card.", dcurve:"A bigger cube never needs less card." }, q:"How much <b>card</b> do the faces need?", tip:"A cube has 6 square faces. The steps grow, so the graph curves." },
      { id:"C", t:"Clay to fill it (cm³)", f:x => x * x * x, k:null, eq:null, eqh:`<span class="nw eqn">${y_} = ${x_}<sup>3</sup></span>`, ok:"curve", noask:true, tip:"The clay is the edge × the edge × the edge. It grows slowly at first, then faster than the others. This is a <b>cubic</b> relationship: it isn’t one of the five kinds in this tool." }],
      ask:["sum", "Twice the edge", `Make the edge twice as long. How many times as much <b>clay</b> does it need?`, [["a", "8 times"], ["b", "4 times"], ["c", "2 times"]], { a:"Yes: 2 × 2 × 2 = 8.", b:"That is for the card: 2 × 2 = 4. The clay goes up in three directions.", c:"That is for the wire. The clay goes up in three directions." }, "Double the edge: twice the wire, 4 times the card, 8 times the clay."] })
  };

  /* ---------------- tab 4: direct and inverse variation. First, sharing: x × y is always k ---------------- */
  const T4 = {
    garden:{ t:"A garden bed", s:"Design and Technology", ks:[24, 36, 12], say:k => `A garden bed is a rectangle. Its area has to be ${k} m².`, xt:"Width (m)", yt:"Length (m)", xn:"width", yn:"length", kn:"area", un:"m²", x:v => `${vs(v)} m wide`, y:v => `${vs(v)} m long`, xu:"m", yu:"m", eqs:true, big:"wide", other:"trip", zq:"Can the length ever be 0?", zn:"however wide the bed is, it needs some length to have an area", tw:"Make the bed twice as wide. What happens to the length?", tr:["It is half as long.", "It is twice as long.", "It is 2 m shorter."] },
    trip:{ t:"A bike ride", s:"PDHPE", ks:[24, 36, 48], say:k => `You ride ${k} km on a bike. How long it takes depends on how fast you go.`, xt:"Speed (km/h)", yt:"Time (hours)", xn:"speed", yn:"time", kn:"distance", un:"km", x:v => `${vs(v)} km/h`, y:v => `${vs(v)} h`, xu:"km/h", yu:"h", other:"garden", zq:"Can the time ever be 0?", zn:"however fast you go, it takes some time", tw:"Go twice as fast. What happens to the time?", tr:["It takes half as long.", "It takes twice as long.", "It takes 2 hours less."] },
    house:{ t:"A holiday house", s:"Commerce", ks:[1200, 600, 2400], say:k => `A holiday house costs ${money(k)}. Friends share the cost equally.`, xt:"Friends", yt:"Each one pays ($)", $:1, xn:"number of friends", yn:"cost each", kn:"total cost", un:"", x:v => pl(v, "friend"), y:v => `${money(v)} each`, xu:"", yu:"", dots:true, other:"garden", zq:"Can the cost for each one ever be $0?", zn:"however many friends there are, each one still pays something", tw:"Twice as many friends come. What does each one pay?", tr:["Each one pays half as much.", "Each one pays twice as much.", "Each one pays $2 less."] },
    wave:{ t:"Ripples", s:"Science", ks:[12, 24, 18], say:k => `Ripples cross a pond at ${k} cm a second. How far apart they are depends on how many there are each second.`, xt:"Ripples a second", yt:"Distance between them (cm)", xn:"ripples a second", yn:"distance between them", kn:"speed", un:"cm/s", x:v => `${vs(v)} a second`, y:v => `${vs(v)} cm apart`, xu:"", yu:"cm", other:"trip", zq:"Can the distance between them ever be 0?", zn:"however many ripples there are, there is some distance between them", tw:"Make twice as many ripples a second. How far apart are they?", tr:["They are half as far apart.", "They are twice as far apart.", "They are 2 cm closer."] }
  };
  /* direct or inverse? One pair of values, then another to find. N: the pairs it can start from, [x, y, the x to find].
     Everything that depends on the numbers is a function of w = { x0, y0, x1, y1, k } (whichOf puts them in). km says what k is in the story */
  const TMS = v => v === 1 ? "once" : v === 2 ? "twice" : `${vs(v)} times`;
  const T4W = [
    { id:"paint", N:[[3, 8, 4], [2, 12, 6], [6, 4, 8], [4, 9, 6], [5, 6, 3]], m:"More painters, less time.", mf:"Fewer painters, more time.", t:"Painting a hall", s:"Commerce", inv:1, say:w => `${w.x0} painters take ${w.y0} hours to paint a hall. They all work at the same speed.`, xt:"Painters", yt:"Time (hours)", xn:"number of painters", yn:"time", dots:1, tw:"Twice as many painters come. How long does it take?", X:v => pl(v, "painter"), y:v => pl(v, "hour"), f:v => `How long would ${v} painters take?`, g:v => `How many painters would finish it in ${pl(v, "hour")}?`, km:k => `One painter alone would take ${pl(k, "hour")}.` },
    { id:"cover", sn:["area covered", "amount of paint"], N:[[5, 60, 8], [2, 28, 5], [4, 50, 10], [3, 36, 7]], m:"More paint covers more wall.", mf:"Less paint covers less wall.", t:"A tin of paint", s:"Technology", inv:0, say:w => `${w.x0} litres of paint cover ${w.y0} m² of wall.`, xt:"Paint (litres)", yt:"Wall covered (m²)", xn:"amount of paint", yn:"area it covers", tw:"You buy twice as much paint. How much wall does it cover?", X:v => pl(v, "litre"), y:v => `${vs(v)} m²`, f:v => `How much wall would ${v} litres cover?`, g:v => `How much paint covers ${vs(v)} m²?`, km:k => `Each litre covers ${vs(k)} m².` },
    { id:"tap", N:[[4, 6, 3], [2, 9, 6], [5, 4, 2], [3, 10, 5]], m:"More taps, less time.", mf:"Fewer taps, more time.", t:"Filling a pool", s:"Science", inv:1, say:w => `${w.x0} taps fill a pool in ${w.y0} hours. Every tap runs at the same speed.`, xt:"Taps", yt:"Time (hours)", xn:"number of taps", yn:"time", dots:1, tw:"Turn on twice as many taps. How long does it take?", X:v => pl(v, "tap"), y:v => pl(v, "hour"), f:v => `How long would ${v} taps take?`, g:v => `How many taps would fill it in ${pl(v, "hour")}?`, km:k => `One tap alone would take ${pl(k, "hour")}.` },
    { id:"pay", sn:["pay", "number of hours"], N:[[6, 150, 8], [4, 112, 9], [5, 130, 7], [3, 84, 8]], m:"More hours, more pay.", mf:"Fewer hours, less pay.", t:"A casual job", s:"Commerce", inv:0, say:w => `${w.x0} hours of work pays ${money(w.y0)}.`, xt:"Hours", yt:"Pay ($)", $:1, xn:"hours worked", yn:"pay", tw:"You work for twice as long. What are you paid?", X:v => pl(v, "hour"), y:v => money(v), f:v => `What would ${v} hours pay?`, g:v => `How many hours pay ${money(v)}?`, km:k => `Each hour pays ${money(k)}.` },
    { id:"hen", N:[[6, 10, 4], [8, 15, 10], [5, 12, 6], [12, 5, 10]], m:"More hens, and the bag lasts for less time.", mf:"With fewer hens, the bag lasts longer.", t:"A bag of feed", s:"Agricultural Technology", inv:1, say:w => `A bag of feed lasts ${w.x0} hens for ${w.y0} days. Every hen eats the same amount.`, xt:"Hens", yt:"Time (days)", xn:"number of hens", yn:"time it lasts", dots:1, tw:"You get twice as many hens. How long does the bag last?", X:v => pl(v, "hen"), y:v => pl(v, "day"), f:v => `How long would the bag last ${v} hens?`, g:v => `How many hens would it last for ${pl(v, "day")}?`, km:k => `The bag would last one hen for ${pl(k, "day")}.` },
    { id:"volt", N:[[2, 10, 3], [3, 24, 5], [2, 12, 7], [4, 18, 6]], m:"More current needs more voltage.", mf:"Less current needs less voltage.", t:"A resistor", s:"Science", inv:0, say:w => `In this resistor, a current of ${w.x0} amps needs ${w.y0} volts.`, xt:"Current (amps)", yt:"Voltage (volts)", xn:"current", yn:"voltage", tw:"You want twice the current. What voltage do you need?", X:v => pl(v, "amp"), y:v => pl(v, "volt"), f:v => `What voltage does a current of ${v} amps need?`, g:v => `What current needs ${vs(v)} volts?`, km:k => `Every amp needs ${pl(k, "volt")}.` },
    { id:"train", N:[[60, 4, 80], [100, 6, 120], [80, 3, 60], [90, 4, 120], [50, 3, 75]], m:"More speed, less time.", mf:"Less speed, more time.", t:"A train trip", s:"Geography", inv:1, say:w => `A trip takes ${w.y0} hours at ${w.x0} km/h.`, xt:"Speed (km/h)", yt:"Time (hours)", xn:"speed", yn:"time", tw:"The train goes twice as fast. How long does it take?", X:v => `${vs(v)} km/h`, y:v => pl(v, "hour"), f:v => `How long would it take at ${v} km/h?`, g:v => `What speed gets you there in ${pl(v, "hour")}?`, km:k => `The trip is ${vs(k)} km long.` },
    { id:"cook", sn:["amount of flour", "number of serves"], N:[[4, 300, 6], [6, 480, 9], [2, 150, 7], [5, 400, 8]], m:"More serves need more flour.", mf:"Fewer serves need less flour.", t:"A recipe", s:"Technology", inv:0, say:w => `${w.x0} serves of pancakes need ${w.y0} g of flour.`, xt:"Serves", yt:"Flour (g)", xn:"number of serves", yn:"flour", tw:"You make twice as many serves. How much flour do you need?", X:v => pl(v, "serve"), y:v => `${vs(v)} g`, f:v => `How much flour do ${v} serves need?`, g:v => `How many serves can you make with ${vs(v)} g of flour?`, km:k => `Each serve needs ${vs(k)} g.` },
    { id:"prize", sn:["share", "number of winners"], N:[[4, 90, 6], [3, 120, 8], [6, 50, 4], [5, 72, 9]], m:"More winners, and each one gets less.", mf:"Fewer winners, and each one gets more.", t:"Sharing a prize", s:"Commerce", inv:1, say:w => `A prize is shared equally. With ${w.x0} winners, each one gets ${money(w.y0)}.`, xt:"Winners", yt:"Each one gets ($)", $:1, xn:"number of winners", yn:"amount for each one", dots:1, tw:"There are twice as many winners. What does each one get?", X:v => pl(v, "winner"), y:v => money(v), f:v => `What would each of ${v} winners get?`, g:v => `How many winners are there if each one gets ${money(v)}?`, km:k => `The whole prize is ${money(k)}.` },
    { id:"gear", sn:["number of turns", "number of teeth"], N:[[24, 2, 16], [12, 4, 16], [32, 1.5, 24]], m:"More teeth, fewer turns.", mf:"Fewer teeth, more turns.", t:"The gears of a bike", s:"Technology", inv:1, say:w => `Turn the front gear of a bike once. A back gear with ${w.x0} teeth turns ${TMS(w.y0)}.`, xt:"Teeth on the back gear", yt:"Turns of the back wheel", xn:"teeth on the back gear", yn:"turns", dots:1, tw:"Use a back gear with twice as many teeth. How many times does it turn?", X:v => pl(v, "tooth", "teeth"), y:v => TMS(v), f:v => `How many times would a back gear with ${v} teeth turn?`, g:v => `How many teeth are on a back gear that turns ${TMS(v)}?`, km:k => `The front gear has ${vs(k)} teeth.` },
    { id:"map", sn:["real distance", "map distance"], N:[[4, 10, 6], [2, 5, 7], [5, 20, 8], [4, 6, 10]], m:"Longer on the map, longer on the ground.", mf:"Shorter on the map, shorter on the ground.", t:"A map", s:"Geography", inv:0, say:w => `On a map, ${w.x0} cm stands for ${w.y0} km.`, xt:"On the map (cm)", yt:"On the ground (km)", xn:"distance on the map", yn:"distance on the ground", tw:"Measure twice as far on the map. How far is it on the ground?", X:v => `${vs(v)} cm`, y:v => `${vs(v)} km`, f:v => `How far on the ground is ${v} cm on the map?`, g:v => `How far on the map is ${vs(v)} km on the ground?`, km:k => `Each centimetre stands for ${vs(k)} km.` },
    { id:"step", sn:["number of steps", "time"], N:[[20, 2400, 30], [5, 600, 12], [10, 1100, 25]], m:"More minutes, more steps.", mf:"Fewer minutes, fewer steps.", t:"Counting steps", s:"PDHPE", inv:0, say:w => `In ${w.x0} minutes of walking, you take ${w.y0} steps.`, xt:"Time (minutes)", yt:"Steps", xn:"time", yn:"number of steps", tw:"You walk for twice as long. How many steps do you take?", X:v => pl(v, "minute"), y:v => pl(v, "step"), f:v => `How many steps do you take in ${v} minutes?`, g:v => `How long do ${vs(v)} steps take?`, km:k => `That is ${vs(k)} steps every minute.` }
  ];
  function whichOf(id, n){ const z = T4W.find(q => q.id === id), [x0, y0, x1] = n || z.N[0], k = z.inv ? x0 * y0 : y0 / x0, w = Object.assign({}, z, { x0, y0, x1, y1:r6(z.inv ? k / x1 : k * x1), k:r6(k) }); w.say = z.say(w); w.m2 = x1 > x0 ? z.m : z.mf; w.v = z.inv ? x => k / x : x => k * x; return w; }
  /* direct, inverse or neither? Four pairs, two of them x and twice x (a and 2a). Doubling one pair is a clue; y ÷ x or x × y has to stay the same for ALL of them.
     gh: the graph it could be taken for. eq: the equation of the ones that are neither. gr: the same for the grapher */
  const T4N = [
    { id:"taxi", kd:"no", t:"A taxi", s:"Commerce", say:"A taxi costs $6 to start, then $3 for every kilometre.", xt:"Distance (km)", yt:"Cost ($)", $:1, xs:[1, 2, 3, 6], a:3, v:x => 6 + 3 * x, X:v => `${vs(v)} km`, dq:"Go twice as far. What happens to the cost?", yn:"cost", eq:`${y_} = 6 + 3${x_}`, gr:"y = 6 + 3x", gh:"dir", why:"The cost goes up by the same amount each time, and the graph is a straight line. But it starts at $6, not at 0." },
    { id:"age", kd:"no", t:"Two cousins", s:"In a family", say:"Ana is 6 years older than Ben.", xt:"Ben’s age", yt:"Ana’s age", xs:[1, 2, 3, 6], a:3, v:x => x + 6, X:v => pl(v, "year"), dq:"Ben gets twice as old. What happens to Ana’s age?", yn:"Ana’s age", eq:`${y_} = ${x_} + 6`, gr:"y = x + 6", gh:"dir", why:"Ana’s age is always 6 <b>more</b>, not a number of times as much. The line doesn’t start at (0, 0)." },
    { id:"candle", kd:"no", t:"A candle", s:"Science", say:"A candle is 20 cm tall. It burns 2 cm every hour.", xt:"Time (hours)", yt:"Height (cm)", xs:[1, 2, 4, 5], a:2, v:x => 20 - 2 * x, X:v => pl(v, "hour"), dq:"Let it burn for twice as long. What happens to its height?", yn:"height", eq:`${y_} = 20 ${MINUS} 2${x_}`, gr:"y = 20 - 2x", gh:"inv", why:"As one goes up, the other goes down. That isn’t enough to be inverse. This graph is a straight line, and it reaches 0." },
    { id:"song", kd:"no", t:"A song", s:"Creative arts", say:"It takes 6 singers 3 minutes to sing a song.", xt:"Singers", yt:"Time (minutes)", xs:[1, 2, 3, 6], a:3, v:() => 3, X:v => pl(v, "singer"), dq:"Twice as many people sing it. What happens to the time?", yn:"time", eq:`${y_} = 3`, gr:"y = 3", dots:1, why:"More singers don’t make a song any shorter. The time doesn’t depend on how many are singing." },
    { id:"sq", kd:"no", t:"A square garden", s:"Design and Technology", say:"A garden is a square. Its area depends on how long its sides are.", xt:"Side (m)", yt:"Area (m²)", xs:[1, 2, 3, 6], a:3, v:x => x * x, X:v => `${vs(v)} m`, dq:"Make each side twice as long. What happens to the area?", yn:"area", eq:`${y_} = ${x_}<sup>2</sup>`, gr:"y = x^2", gh:"dir", why:"Twice the side gives <b>4 times</b> the area, not twice. The graph goes through (0, 0), but it isn’t a straight line." },
    { id:"med", kd:"no", t:"A medicine", s:"Science", say:"There are 80 mg of a medicine in the blood. Every hour, half of it is used up.", xt:"Time (hours)", yt:"Medicine left (mg)", xs:[1, 2, 3, 4], a:2, v:x => 80 * Math.pow(.5, x), X:v => pl(v, "hour"), dq:"Go from 2 hours to 4 hours. What happens to the amount left?", yn:"amount left", eq:`${y_} = 80 × 0.5<sup>${x_}</sup>`, gr:"y = 80*0.5^x", gh:"inv", why:"The first two products are both 40, and the others aren’t. One or two pairs are not enough: test them all." },
    { id:"fruit", kd:"dir", t:"Mandarins", s:"Commerce", say:"Mandarins cost $4 a kilogram.", xt:"Mass (kg)", yt:"Cost ($)", $:1, xs:[1, 2, 3, 6], a:3, k:4, X:v => `${vs(v)} kg`, dq:"Buy twice as much. What happens to the cost?", yn:"cost" },
    { id:"pump", kd:"dir", t:"A water pump", s:"Agricultural Technology", say:"A pump moves 15 litres of water every minute.", xt:"Time (minutes)", yt:"Water (litres)", xs:[2, 4, 5, 10], a:5, k:15, X:v => pl(v, "minute"), dq:"Run it for twice as long. What happens to the amount of water?", yn:"amount of water" },
    { id:"cake", kd:"inv", t:"Sharing a cake", s:"Technology", say:"A cake has a mass of 600 g. It is shared equally.", xt:"People", yt:"Each piece (g)", xs:[2, 4, 6, 12], a:2, k:600, X:v => pl(v, "person", "people"), dq:"Twice as many people come. What happens to each piece?", yn:"mass of each piece", dots:1 },
    { id:"walk", kd:"inv", t:"A walk to the lookout", s:"PDHPE", say:"A lookout is 12 km away. How long the walk takes depends on how fast you go.", xt:"Speed (km/h)", yt:"Time (hours)", xs:[2, 3, 4, 6], a:2, k:12, X:v => `${vs(v)} km/h`, dq:"Walk twice as fast. What happens to the time?", yn:"time" }
  ];
  T4N.forEach(z => { if(z.kd === "dir") z.v = x => z.k * x; if(z.kd === "inv") z.v = x => z.k / x; });
  const T4NL = { a:["taxi", "candle", "song", "fruit", "cake"], b:["taxi", "age", "candle", "song", "pump", "cake", "walk"], c:["age", "candle", "sq", "sq", "med", "med", "walk", "pump"] };

  /* ---------------- a question for each tab ---------------- */
  const BY = { 1:{ a:["every", "start", "down"], b:["start", "every", "down", "quad", "grow", "half"], c:["start", "down", "quad", "quad", "grow", "half"] }, 2:{ a:["candle", "candle", "fence"], b:["candle", "fence", "ball"], c:["fence", "ball", "cube"] }, 4:{ a:["garden", "trip", "test"], b:["garden", "trip", "house", "wave", "which", "test"], c:["wave", "house", "which", "which", "test", "test"] } };
  /* the groups on the sorting table, and how many cards */
  const GRPS = { a:["step", "quad", "mul"], b:["every", "start", "quad", "mul"], c:["every", "start", "quad", "mul", "share"] }, HOW = { a:6, b:8, c:10 };
  const grpOf = (c, lvl) => lvl === "a" && (c.k === "every" || c.k === "start") ? "step" : c.k;
  function dealQ(set){
    const lvl = set.lvl, f = set.k3, P = (f === "tools" ? MINE : f === "mix" ? DECK : DECK.filter(c => c.sub === f)).filter(c => GRPS[lvl].includes(grpOf(c, lvl))), by = {}; shuffle(P).forEach(c => { const g = grpOf(c, lvl); (by[g] = by[g] || []).push(c); });
    /* one for every group first, then whatever is left, so that no group stays empty */
    const out = [], G2 = shuffle(Object.keys(by)); for(let r = 0; out.length < HOW[lvl] && r < 40; r++) G2.forEach(g => { if(by[g][r] && out.length < HOW[lvl]) out.push(by[g][r].id); });
    return { tab:3, kind:"deck", lvl, ids:shuffle(out) };
  }
  function makeQ(t, set){
    const w = set["k" + t], mix = a => w === "mix" ? pick(a) : w;
    if(t === 1){ const K = mix(BY[1][set.lvl]); return { tab:1, kind:K, n:pick(T1[K].nums), lvl:set.lvl }; }
    if(t === 2){ const K = mix(BY[2][set.lvl]); return Object.assign({ tab:2, kind:K, lvl:set.lvl }, { candle:() => pick([{ h:12, r:2 }, { h:18, r:3 }, { h:16, r:2 }, { h:20, r:4 }]), ball:() => ({ h:pick([45, 80, 20]) }), fence:() => ({ L:pick([20, 24, 40, 16]) }), cube:() => ({}) }[K]()); }
    if(t === 3) return dealQ(set);
    if(t === 4){ const K = mix(BY[4][set.lvl]); if(K === "test") return { tab:4, kind:K, id:pick(T4NL[set.lvl]), lvl:set.lvl }; if(K === "which"){ const z = pick(T4W); return { tab:4, kind:K, id:z.id, n:pick(z.N), lvl:set.lvl }; } return { tab:4, kind:K, k:pick(T4[K].ks), lvl:set.lvl }; }
    return { tab:5, kind:"wall", view:set.view };
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"start", n:[2, 5], lvl:S.set.lvl }), 2:() => ({ tab:2, kind:"candle", h:12, r:2, lvl:S.set.lvl }), 3:() => dealQ(S.set), 4:() => ({ tab:4, kind:"garden", k:24, lvl:S.set.lvl }), 5:() => ({ tab:5, kind:"wall", view:S.set.view })
  };
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.n, q.h, q.r, q.L, q.k, q.id, q.ids, q.view, q.lvl, q.extra && q.extra.t]);
  function outcomeOf(q){
    const N1 = ["MA5-NLI-C-01", "Core: examine the connection between algebraic and graphical representations of quadratics and exponentials"], N2 = ["MA5-NLI-C-02", "Core: distinguish between linear, quadratic and exponential relationships by examining their graphical representations"];
    if(q.tab === 1) return ["quad", "grow", "half"].includes(q.kind) ? N1 : ["MA5-LIN-C-02", "Core: examine the gradient/slope-intercept form"];
    if(q.tab === 2) return q.kind === "candle" ? ["MA5-LIN-C-02", "Core: examine the gradient/slope-intercept form"] : N2;
    if(q.tab === 4) return ["MA5-RAT-P-01", "Path: identify, describe and solve problems involving direct and inverse variation, and their graphs", true];
    return N2;
  }
  function derive(q){
    if(q.tab === 1){ const s = T1[q.kind], r = s.r(...q.n); return { s, r, st:s.st, v:x => val1(r, x), X:q.X || s.X, at:q.kind === "half" ? 2 : q.kind === "down" ? [2, 3, 4, 1].find(a => { const y = val1(r, a); return y > 0 && y !== a && y !== -r.m * a; }) || 1 : 3 }; }
    if(q.tab === 2) return T2[q.kind](q);
    if(q.tab === 4){ if(q.kind === "which"){ const w = whichOf(q.id, q.n); return { w, k:w.k, v:w.v }; } if(q.kind === "test"){ const w = T4N.find(z => z.id === q.id); return { w, k:w.k, v:w.v }; } const c = T4[q.kind]; return { c, k:q.k, v:x => q.k / x }; }
    return {};
  }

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


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


  /* ================= relate/bars.js: bars that stand side by side until their tops make a graph (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js and grow.js. Every bar is built from its start (blue) and its steps. Its last step is darker: always the same size when the relationship adds,
     and always the same part of everything under it when it multiplies.
       nice(per, px) the smallest 1, 2 or 5 (× 10, × 100 …) whose numbers stand px apart · axB the axes for bars: the upright one at the left edge, o.id: a different set of axes, that fades in instead of moving; numbers that fade in and out while the scale glides
       barsS the bars of a relationship up to x (part of a bar while it is being made: o.how "copy" shows the bar before sliding across and then growing) · geoW between two windows: the height glides by multiplying */
  const nice = (per, px) => { let k = Math.pow(10, Math.floor(Math.log10(px / per) - 1e-9)); for(let i = 0; i < 9; i++) for(const s of [1, 2, 5]) { const v = s * k * Math.pow(10, i); if(v * per >= px - 1e-9) return v; } return k; };
  const nTicks = (hi, st) => { const a = []; for(let i = 0; i * st <= hi * (1 + 1e-9) && i < 400; i++) a.push(+(i * st).toPrecision(10)); return a; };
  const BAR = { start:"#93c5fd", add:["#fed7aa", "#fb923c", "#c2410c"], mul:["#ddd6fe", "#a78bfa", "#6d28d9"], grey:["#cbd5e1", "#94a3b8", "#334155"], teal:["#99f6e4", "#2dd4bf", "#0f766e"] };
  const geoW = (a, b, t) => ({ x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:0, y1:Math.exp(lerp(Math.log(a.y1), Math.log(b.y1), t)) });
  /* o = { xs steps allowed for the numbers along the bottom, xf, yf number → words, xt, yt titles, o opacity, at0 the upright axis goes through x = 0 when that is in the window, vg upright grid lines, xty the bottom title further down (a marker sits between) } */
  function axB(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, op = o.o == null ? 1 : o.o, id = o.id || "", L1 = [], L2 = [], yf = o.yf || (v => sg(v)), hY = Math.max(30, u * 2.3), bx = o.at0 && F.x0 < -1e-9 ? Math.min(F.X(0), F.R) : F.x, by = F.y0 < -1e-9 ? F.Y(0) : F.B, inY = bx > F.x + 1; let h = "", h2 = "";
    if(op <= .003) return;
    const st = nice(F.sy, hY), prv = st / 2, m1 = +(prv / Math.pow(10, Math.floor(Math.log10(prv) + 1e-9))).toFixed(6), near = (m1 === 1 || m1 === 5) && G.e < 1 ? seg(prv * F.sy, hY * .72, hY) * seg(1 - G.e, 0, .08) * seg(G.e, 0, .05) : 0;
    nTicks(F.y1, st).forEach(y => { if(y > 0) h += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(y > 0 || !(o.y0off || inY)) L1.push({ x:bx - u * .42, y:F.Y(y) + fs * .34, a:"end", h:yf(y), halo:true }); });
    if(near > .02) nTicks(F.y1, prv).forEach(y => { if(Math.abs(y / st - Math.round(y / st)) < 1e-6) return; h2 += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; L2.push({ x:bx - u * .42, y:F.Y(y) + fs * .34, a:"end", h:yf(y), halo:true }); });
    const xf = o.xf || (v => vs(v)), X = (o.xs || [1, 2, 5, 10, 20, 50, 100]), wide = s => txW(xf(Math.floor(F.x1 / s + 1e-9) * s), fs) + u * .75, xl = X.find(s => s * F.sx >= wide(s)) || X[X.length - 1], xa = [];
    for(let i = Math.ceil(F.x0 / xl - 1e-9); i * xl <= F.x1 + 1e-9; i++){ const x = r6(i * xl), px = F.X(x); if(inY && x === 0) continue; if(px > F.x + 1 && px < F.R + 1) xa.push({ x:px, y:by + fs * 1.25, a:"middle", h:xf(x), halo:by < F.B - 1 }); }
    if(o.vg) for(let i = Math.ceil(F.x0 / xl - 1e-9); i * xl <= F.x1 + 1e-9; i++) h += `M${f1(F.X(i * xl))} ${f1(F.y)}V${f1(F.B)}`;
    sp.push(rawS("axG" + id, `<path d="${h}" stroke="${COL.grid}" stroke-width="1" fill="none"/>${h2 ? `<path d="${h2}" stroke="${COL.grid}" stroke-width="1" fill="none" opacity="${near.toFixed(2)}"/>` : ""}`, { z:0, o:op }));
    sp.push(rawS("axL", `<path d="M${f1(bx)} ${f1(F.y - u * .3)}V${f1(F.B)}M${f1(F.x)} ${f1(by)}H${f1(F.R + u * .4)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}zM${f1(F.R + u * .72)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`, { z:2, o:op }));
    sp.push({ t:"nums", k:"nY" + id, list:L1, fs, o:op, z:0 }, { t:"nums", k:"nX" + id, list:xa, fs, o:op, z:0 }); if(L2.length) sp.push({ t:"nums", k:"nY2" + id, list:L2, fs, o:op * near, z:0 });
    const ts = Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + id, (F.x + F.R) / 2, F.B + (by < F.B - 1 ? fs * .5 : fs * 1.25) + ts * 1.5 + (o.xty || 0), o.xt, { cls:"ui", fs:ts, c:COL.line, o:op, fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + id, o.ytx == null ? bx - u * .3 : o.ytx, F.y - u * .98, o.yt, { cls:"ui", fs:ts, c:COL.line, a:"start", o:op, fix:true, z:2 }));
  }
  const rcB = (x, y, w, h, fill, ex) => h < .35 ? "" : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${h.toFixed(2)}" fill="${fill}"${ex || ""}/>`;
  /* one finished bar: v(j) its height after j steps */
  function barH(F, v, i, x, w, C, o){
    const Y = y => Math.max(F.Y(y), F.y - 3), B = F.B, vi = v(i), top = Y(vi); let h = "";
    if(i > (o.i0 || 0) && (vi < v(i - 1) - 1e-12 || vi < v(o.i0 || 0) - 1e-12)){   /* it went down: what was there, dashed */
      const t0 = Y(v(i - 1)); h = rcB(x, top, w, B - top, C[0]); if(o.lost !== false && top - t0 > 2) h += `<rect x="${f1(x + 1)}" y="${f1(t0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(top - t0 - 1)}" fill="${C[1]}" fill-opacity=".16" stroke="${C[1]}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
      return h;
    }
    const s0 = o.start === false ? 0 : v(o.i0 || 0), ys = Y(s0), lp = i > (o.i0 || 0) ? Y(v(i - 1)) : ys;
    if(s0 > 0) h += rcB(x, ys, w, B - ys, BAR.start);
    if(i > (o.i0 || 0)){ if(ys - lp > .3) h += rcB(x, lp, w, ys - lp, C[0]); h += rcB(x, top, w, lp - top, C[1]); let m = ""; for(let j = (o.i0 || 0); j < i; j++){ const y = Y(v(j)), y2 = Y(v(j + 1)); if(y - y2 > 5 && y < B - 1) m += `M${f1(x)} ${f1(y)}h${f1(w)}`; } if(m) h += `<path d="${m}" stroke="#fff" stroke-width="1.5"/>`; }
    return h;
  }
  /* o = { v(j) heights, i0 first bar, at(j) where bar j stands (x), dx to one side (parts of a gap), w width (parts of a gap), gap (1), C colours, how, start, lost, i1 the last bar there is } */
  function barsS(sp, key, F, n, o){
    const gap = (o.gap || 1) * F.sx, w = clamp(gap * o.w, 1.6, o.wm || 60), off = (o.dx || 0) * gap, at = o.at || (j => j), v = o.v, i0 = o.i0 || 0, m = Math.floor(n + 1e-6), t = n - m, px = j => F.X(at(j)) + off - w / 2; let h = "";
    for(let i = i0; i <= m; i++) if(px(i) + w > F.x - 1 && px(i) < F.R + w) h += barH(F, v, i, px(i), w, o.C, o);
    if(t > 1e-6 && (o.i1 == null || m < o.i1)){
      const a = v(m), b = v(m + 1), y0 = F.Y(a), y1 = F.Y(b);
      if(o.how === "copy"){
        const s = ease(seg(t, 0, .42)), g = ease(seg(t, .46, .92)), x = lerp(px(m), px(m + 1), s);
        if(b < a){ h += rcB(x, lerp(y0, y1, g), w, F.B - lerp(y0, y1, g), o.C[0]); if(g > .02) h += `<rect x="${f1(x + 1)}" y="${f1(y0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(Math.max(0, (y1 - y0) * g - 1))}" fill="${o.C[1]}" fill-opacity=".16" stroke="${o.C[1]}" stroke-width="1.4" stroke-dasharray="4 3"/>`; }
        else {
          const z = y0 - y1, half = o.mul && z <= F.B - y0 + .5; h += barH(F, v, m, x, w, o.C, o);
          if(g > .01) h += half ? rcB(x, y0 - z * g, w, z, o.C[1], ` fill-opacity="${(.55 + .45 * g).toFixed(2)}" stroke="#fff" stroke-width="1"`) : o.mul ? rcB(x, y0 - z * g, w, z * g, o.C[1]) : rcB(x, y1 - (1 - g) * G.u * 2.2, w, z, o.C[1], ` fill-opacity="${g.toFixed(2)}"`);
        }
      } else { const g = ease(t); h += `<g opacity="${seg(t, 0, .4).toFixed(2)}">` + rcB(px(m + 1), F.B - (F.B - y1) * g, w, (F.B - y1) * g, o.C[1]) + `</g>`; }
    }
    sp.push(rawS(key, h, { z:1, o:o.o == null ? 1 : o.o }));
    return { w, off };
  }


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


  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  /* questions whose answer moves in on the board */
  const REVEAL = ["ax", "odd", "dots", "zero", "sum", "same", "dbl", "never", "rule", "w", "kk", "use", "test"];
  /* a word in a sentence starts small; a sentence in a list has no full stop */
  const low = s => /^(A|An|The|On|In|You|It|This|Raffle|There|Every) /.test(s) ? s[0].toLowerCase() + s.slice(1) : s, bare = s => s.replace(/\.$/, "");
  const ideaOK = () => S.ideas && S.ideas.length;
  function stepsFor(add0, q, R, set){
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    [null, stepsSame, stepsStory, stepsSort, q.kind === "which" ? stepsWhich : q.kind === "test" ? stepsTest : stepsShare, stepsWall][q.tab](add, q, R, set);
  }

  /* ---------------- tab 1: the same graph ---------------- */
  function stepsSame(add, q, R, set){
    const { s, r, st, v, at } = R, K = q.kind, lv = q.lvl || "b", lin = r.t === "add", nm = i => `<b>${st[i].t}</b>`, y = v(at), dotI = st.findIndex(z => !z.j), A = st[0], B = st[1], C = st[2];
    if(set.idea) add("look", "What could it be about?", K === "down" || K === "half" ? "What goes down like this? Think of something from another subject." : "What goes up like this? Think of something from another subject.", { dur:900, side:ideaCard, sideKey:"idea" });
    const S1 = (i, id) => add(id, `Story ${i + 1}: ${st[i].t.toLowerCase()}`, "", { dur:3600, lin:.05, tipNow:() => i ? `The words and the units are different. The ${lin ? "line" : "curve"} has not moved.` : `Now the graph has words and units. ${lin ? "Follow the point along the line." : "Follow the point along the curve."}`, side:(k, e) => storyCard(i, e), sideKey:"story" + i, w:[SENT(`<b>${st[i].t}</b>: ${low1(st[i].xt)} and ${low1(st[i].yt)}`)] });
    S1(0, "s1");
    /* what a point says */
    const bad = lin ? (q.n[1] ? Math.abs(r.m) * at : r.m) : r.t === "quad" ? r.k * at : r.a > 1 ? r.c * r.a * at : val1(r, at - 1), inv = [y, at];
    add("pt", "Read one point", `Read across first, then up.`, { ask:{ q:`What does the point <span class="nw">(${vs(at)}, ${vs(y)})</span> say?`, ok:"a", opts:[["a", A.at(at, y)], ["b", A.at(inv[0], inv[1])], ["c", A.at(at, bad)]],
      why:{ a:"Yes: the first number is along the bottom, and the second is up the side.", b:"That has the two numbers the wrong way round. The first one is along the bottom.", c:K === "down" ? `That is how much has gone. The graph shows how much is left.` : K === "half" ? "That is one step too early." : lin && q.n[1] ? `That leaves out the start. At 0, the graph is already at ${vs(r.c)}.` : `Read up from ${vs(at)} to the graph, then across to the side: ${vs(y)}.` } } });
    if(lv === "c") add("ax", "Which way round?", `Story 2: ${low(B.say(...q.n))}`, { ask:{ ms:900, q:`The graph can’t move. What goes along the bottom?`, ok:"a", opts:[["a", B.xt], ["b", B.yt], ["c", "It can be either"]], why:{ a:`Yes: ${axWhy(r, B, q)}`, b:`Test it with a point: (${vs(at)}, ${vs(y)}) would say “${bare(B.at(y, at))}”. That is the wrong way round.`, c:`Swap them, and the numbers on the graph would be wrong. Test the point (${vs(at)}, ${vs(y)}).` } } });
    S1(1, "s2");
    /* what the step, or the multiplier, means in the second story */
    if(lv !== "a"){
      const G3 = B.g(...q.n), sz = lin ? vs(Math.abs(r.m)) : "", Q = B.q || (lin ? `The graph goes ${r.m < 0 ? "down" : "up"} ${sz} for every 1 across. What does that mean here?` : r.t === "mul" ? `Every 1 across, the graph ${r.a > 1 ? "doubles" : "halves"}. What does that mean here?` : "");
      add("grad", lin ? "What does the step mean?" : r.t === "mul" ? "What does the multiplier mean?" : "Twice as much?", lin ? `The step has a unit of its own: ${low(B.yt.replace(/ \(.*/, ""))} for each ${unitX(B)}.` : r.t === "mul" ? "Look at how the heights change, one step at a time." : `Look at the heights for 2 and for 4.`, { ask:{ q:Q, ok:"a", opts:[["a", G3[0]], ["b", G3[1]], ["c", G3[2]]],
        why:{ a:lin ? `Yes: the gradient is ${vs(r.m)}, and that is what it means in this story.` : r.t === "mul" ? "Yes: the multiplier is the same every time, whatever the story is." : `Yes: ${v(2)} becomes ${v(4)}. Twice as far across is 4 times as high.`, b:lin ? "That turns it upside down. It is up the side for each 1 along the bottom." : r.t === "mul" ? "That is adding. The steps on this graph are not all the same size." : `${v(2)} becomes ${v(4)}. That is more than twice as much.`, c:lin ? (q.n[1] ? "That is the start. The step is how much it changes by, each time." : "That would be the start. This graph starts at 0.") : r.t === "mul" ? (r.a > 1 ? "It takes only 1. Look at the heights for 0 and 1." : "Half of what is left goes, each time. There is always some left.") : `${v(2)} becomes ${v(4)}. Compare them by dividing.` } }, w:[SENT(G3[0], { gate:"grad" })] });
    }
    S1(2, "s3");
    if(K === "down" && lv !== "a") add("zero", "Below 0?", "The graph gets to 0. Think about what comes after that in each story.", { ask:{ ms:1500, q:"In which story can the line keep going below 0?", ok:"b", keep:true, opts:[["a", A.t], ["b", B.t], ["c", C.t]], why:{ b:"Yes: a temperature can be below 0 °C. The other two stop at 0.", a:"Then the candle has burned away. It can’t be shorter than 0 cm.", c:"Then you have finished the novel. You can’t have fewer than 0 chapters left." } }, w:[SENT("The same line, but the stories stop in different places.", { gate:"zero" })] });
    add("dots", "Join the dots, or not?", "Could the number along the bottom be 2½?", { ask:{ ms:900, q:"In which story are only the dots real?", ok:"abc"[dotI], keep:true, opts:st.map((z, i) => ["abc"[i], z.t]), why:Object.fromEntries(st.map((z, i) => ["abc"[i], (z.j ? "" : "Yes. ") + z.w])) }, w:[SENT(`${nm(dotI)}: only the dots. The other two: join them.`, { gate:"dots" })] });
    if(lv !== "a"){ const D = s.odd(...q.n); add("odd", "The odd one out", "Work out the first few numbers for each one.", { ask:{ ms:1500, q:"Here are three more stories. Which one does <b>not</b> have this graph?", ok:"c", opts:[["a", D[0]], ["b", D[1]], ["c", D[2]]], why:{ c:`Yes. ${D[3]}`, a:`This one fits: ${eq1H(r)}. Try the first few numbers.`, b:`This one fits: ${eq1H(r)}. Try the first few numbers.` } } }); }
    add("same", "What stayed the same?", `Different subjects, different words, different units. ${lin ? "The start and the step" : r.t === "quad" ? "The way the steps grow" : "The start and the multiplier"} stayed the same, so the graph did too.`, { dur:1400, say:`One equation. Three stories.<ul class="mean">${st.map(z => `<li><small>${z.sub}</small>${z.g(...q.n)[0]}</li>`).join("")}</ul>`, w:[{ h:() => eq1H(r, true), ans:true }] });
    add("live", "Explore", `Drag the marker. The three stories change together. Click a story to put its words on the graph.`, { dur:900, side:exCard, sideKey:"live" });
  }
  const unitX = z => ({ ohm:"amp", map:"centimetre", tix:"ticket", taxi:"kilometre", plant:"week", chap:"night", candle:"hour", temp:"hour", chapL:"night" })[z.id] || "step";
  const axWhy = (r, z, q) => r.t === "add" ? `the graph goes ${r.m < 0 ? "down" : "up"} ${vs(Math.abs(r.m))} for every 1 across, and ${low(bare(z.g(...q.n)[0]))}.` : `test the point: ${low(z.at(2, val1(r, 2)))}`;

  /* ---------------- tab 2: the same story ---------------- */
  function stepsStory(add, q, R, set){
    const W = R.w, n = W.length, A = R.ask, hd = [`<i class="lv">${q.kind === "fence" ? "width" : q.kind === "cube" ? "edge" : q.kind === "ball" ? "s" : "h"}</i>`], xs = q.kind === "ball" ? Array.from({ length:Math.round(R.hi) + 1 }, (_, i) => i) : q.kind === "fence" ? Array.from({ length:5 }, (_, i) => R.hi * i / 4) : q.kind === "cube" ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4].filter(x => x <= R.hi), sh = { candle:["left", "burned"], ball:["height", "fallen", "speed"], fence:["length", "area", "fence"], cube:["wire", "card", "clay"] }[q.kind], CC3 = ["q0", "q1", "q2"];
    const T = () => { const m = W.filter((w, i) => told2(i)).length; return cmpT([[{ fence:"width", cube:"edge", ball:"seconds", candle:"hours" }[q.kind]]].concat(sh.slice(0, m).map((h, i) => [h, CC3[i]])), xs.map(x => [vs(x)].concat(W.slice(0, m).map(w => vs(w.f(x)))))); };
    const told2 = i => S.step > IDX["g" + i] || S.step === IDX["g" + i] && S.pr >= .97;
    add("play", "Watch first", { candle:"Watch the candle. What can you measure?", ball:"Watch the ball. What can you measure?", fence:"Make the bed wider. The fence stays the same length. What can you measure?", cube:"Make the cube bigger. What can you measure?" }[q.kind], { dur:4200, lin:.04 });
    W.forEach((w, i) => {
      const P = {}; if(w.why) Object.keys(w.why).forEach(z => { P[z] = "the " + ({ up:"line that goes up", down:"line that goes down", curve:"curve that gets steeper", dcurve:"curve that goes down", hill:"curve that goes up and comes down", flat:"level line" })[z]; });
      if(set.pred && !w.noask) add("p" + i, `Predict: ${low1(w.t.replace(/ \(.*/, ""))}`, "Say why before you choose. We will check it with the graph.", { dur:800, ask:{ hold:true, ok:w.ok, q:w.q, opts:Object.keys(w.why).map(z => [z, "The " + P[z].slice(4), shp(z)]) } });
      add("g" + i, w.t.replace(/ \(.*/, ""), "", { dur:4200, lin:.04, tipNow:() => { const v = S.votes["p" + i], bad = v != null && v !== w.ok; return `${w.tip}${v == null ? "" : bad ? ` You chose ${P[v]}. ${w.why[v]}` : " Your prediction was right."}`; }, say:w.eq ? `${w.t.replace(/ \(.*/, "")}:<br>${w.eq.t === "quad" ? eq1H(w.eq) : eqGH(w.eq)}` : `${w.t.replace(/ \(.*/, "")}:<br>${w.eqh}`, w:i ? [] : [{ h:() => T(), tab:true }] });
    });
    add("sum", A[1], "Look at the graphs together.", { ask:{ ms:900, q:A[2], ok:"a", opts:A[3], why:A[4] }, w:[SENT(A[5], { gate:"sum" })] });
    const kinds = W.map((w, i) => w.k ? `${cap(sh[i])}: ${low1(({ every:"<b>for every</b>", start:"<b>a start and a step</b>", quad:"<b>growing steps</b>" })[w.k])}` : q.kind === "fence" ? `${cap(sh[i])}: <b>always the same</b>` : `${cap(sh[i])}: <b>a cubic</b>`);
    add("live", "Explore", { candle:"Drag along a graph. The candle and both graphs move together.", ball:"Drag along a graph. The ball and all three graphs move together.", fence:"Drag along a graph. Can you make the area bigger with the same fence?", cube:"Drag along a graph. Which one wins when the cube is small? Which one wins when it is big?" }[q.kind], { dur:900, side:storyLive, sideKey:"live", w:[SENT(kinds.join("<br>"))] });
  }
  const low1 = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;

  /* ---------------- tabs 3 and 5: the table and the wall are laid over the board ---------------- */
  const kindsT = lvl => () => `<table class="kinds">${(lvl === "a" ? [["step", "Same step"], ["quad", "Growing steps"], ["mul", "Multiply"]] : KINDS.filter(k => lvl === "c" || !k.path).map(k => [k.id, k.name])).map(([id, t]) => { const K = GK(id); return `<tr style="--c:${K.c}"><td><b>${t}</b>${cap1(K.long)}</td><td>${K.eqs}</td></tr>`; }).join("")}</table>`;
  const EQK = { every:`${y_} = ${LV("m")}${x_}`, start:`${y_} = ${LV("c")} + ${LV("m")}${x_}`, quad:`${y_} = ${k_}${x_}<sup>2</sup>`, mul:`${y_} = ${LV("c")} × ${LV("a")}<sup>${x_}</sup>`, share:`${y_} = ${kF(k_, x_)}` }, cap1 = s => /^[a-z]/.test(s) ? cap(s) : s;
  const GK = id => id === "step" ? { id, name:"Same step", head:"The step", long:"the step stays the same", eqs:kE(EQK.start), c:"#c2410c", b:"#ffedd5", mini:"start" } : (k => Object.assign({}, k, { head:k.id === "every" ? `${y_} ÷ ${x_}` : k.id === "share" ? `${x_} × ${y_}` : cap(k.same), long:`${k.same.replace("y ÷ x", `${y_} ÷ ${x_}`).replace("x × y", `${x_} × ${y_}`)} stays the same`, eqs:kE(EQK[id]), mini:id }))(kindBy(id));
  function stepsSort(add, q, R, set){
    add("live", "Sort them", "Drag each card to the group it belongs to, or click the group. Ask: what stays the same?", { dur:700, side:() => "", sideKey:"live", w:[{ h:kindsT(q.lvl), tab:true }] });
  }
  function stepsWall(add, q, R, set){
    add("live", "The wall", "Read down: one relationship, in every subject. Read across: one subject has all of them. Click a card to open it.", { dur:700, side:() => "", sideKey:"live", w:[{ h:kindsT("c"), tab:true }] });
  }

  /* ---------------- tab 4: share ---------------- */
  function stepsShare(add, q, R, set){
    const { c, k } = R, X = xsOf(q), a = X.a, b = X.b, d = X.d, KU = c.$ ? money(k) : `${vs(k)}${c.un ? " " + c.un : ""}`, yv = v => c.$ ? money(v) : vs(v), T = () => { const n = S.step > IDX.more || doneS("more") ? X.all : [a]; return cmpT([[c.xt.replace(/ \(.*/, "")], [c.yt.replace(/ \(.*/, "").replace("Distance between them", "Apart")], [`${x_} × ${y_}`, "cT"]], n.map(x => [vs(x), yv(k / x), told("same") ? yv(k) : "?"]), S.step === IDX.dbl ? n.indexOf(b) : null); };
    add("one", "Start with one", `${cap(c.x(a))}: ${c.y(k / a)}. ${q.kind === "garden" ? `${vs(a)} × ${vs(k / a)} = ${vs(k)}.` : ""}`, { dur:1400, w:[{ h:T, tab:true }] });
    add("more", "More of them", { garden:"Every bed starts in the same corner. Watch the opposite corner.", trip:"Every speed has its own time. Each rectangle is speed × time.", house:"Every number of friends has its own cost. Each rectangle is friends × cost.", wave:"Each rectangle is ripples a second × the distance between them." }[q.kind], { dur:4600, lin:.05 });
    const s1 = r6(a + k / a), wa = k / b;
    add("same", "What stays the same?", "Look at two of the rectangles. Compare their sides, and then their areas.", { ask:{ ms:900, q:"What is the same for every one of them?", ok:"p", opts:[["s", `${cap(c.xn)} + ${c.yn}`], ["d", `${cap(c.xn)} ${MINUS} ${c.yn}`], ["p", `${cap(c.xn)} × ${c.yn}`]], why:{ p:`Yes: it is always the ${c.kn}, ${KU}.`, s:`${vs(a)} + ${vs(k / a)} = ${vs(s1)}, but ${vs(b)} + ${vs(wa)} = ${vs(b + wa)}.`, d:`Compare two of them: the differences are not the same.` } }, w:[SENT(`${cap(c.xn)} × ${c.yn} = <b>${KU}</b>, always.`, { gate:"same" })] });
    add("dbl", c.tw.includes("friends") ? "Twice as many" : "Twice as much", `Go from ${vs(a)} to ${vs(2 * a)}.`, { ask:{ ms:1300, q:c.tw, ok:"a", opts:c.tr.map((t, i) => ["abc"[i], t]), why:{ a:`Yes: ${vs(a)} × ${yv(k / a)} and ${vs(2 * a)} × ${yv(k / a / 2)} are both ${yv(k)}.`, b:`Then ${vs(2 * a)} × ${yv(2 * k / a)} would be ${yv(4 * k)}. That is too much.`, c:`Check it: ${vs(2 * a)} × ${yv(k / a - 2)} = ${yv(2 * a * (k / a - 2))}, not ${yv(k)}.` } }, w:[SENT(`Double one, and the other is <b>halved</b>.`, { gate:"dbl" })] });
    add("curve", c.dots ? "Its graph" : "Join the corners", c.dots ? "You can’t have 2½ friends, so only the dots are real. The curve shows the pattern." : "Every point on this curve is the corner of a rectangle with the same area. It is called a <b>hyperbola</b>.", { dur:2600, lin:.06, say:"The rectangles change.<br>Their area doesn’t." });
    if(q.lvl !== "a") add("never", "Does it touch the axis?", "Imagine going much further across.", { ask:{ ms:2600, q:c.zq, ok:"n", keep:true, opts:[["n", "No"], ["y", `Yes, when the ${c.xn} is ${vs(k)}`], ["z", "Yes, in the end"]], why:{ n:`Right: ${c.zn}. 0 times anything is 0, not ${yv(k)}.`, y:`Then ${c.yn} is ${yv(1)}, because ${vs(k)} × ${yv(1)} = ${yv(k)}.`, z:`0 times anything is 0. It can never be ${yv(k)}.` } }, w:[SENT("The curve gets closer and closer to each axis. It never touches it. A line like that is called an <b>asymptote</b>.", { gate:"never" })] });
    const kH = PU(c.$ ? money(k) : vs(k));
    add("rule", "The equation", `${x_} × ${y_} = ${yv(k)}. Now write it as ${y_} = …`, { ask:{ ms:500, q:"Which equation fits?", ok:"a", opts:[["a", EQ(`${y_} = ${kF(yv(k), x_)}`)], ["b", EQ(`${y_} = ${vs(k)}${x_}`)], ["c", EQ(`${y_} = ${vs(k)} ${MINUS} ${x_}`)]], why:{ a:`Yes: divide the ${c.kn} by the ${c.xn}.`, b:`Try ${x_} = ${vs(a)}: that gives ${vs(k * a)}. The product should be ${vs(k)}.`, c:`Try ${x_} = ${vs(a)}: that gives ${vs(k - a)}, not ${vs(k / a)}.` } }, w:[{ h:EQ(`${y_} = ${kF(kH, x_)}`), ans:true, gate:"rule" }, SENT(`${y_} <b>varies inversely as</b> ${x_}: ${EQ(`${y_} ∝ ${kF(1, x_)}`)}. The number that never changes, ${yv(k)}, is the <b>constant of variation</b>.`, { gate:"rule" })] });
    const o = T4[c.other], ok = q.kind === "house" ? null : k;
    if(ok) add("other", "The same graph, another story", `${o.say(k)} The curve has not moved.`, { dur:1800, say:`${cap(o.xn)} × ${o.yn}<br>= ${vs(k)} ${o.un}` });
    add("live", "Explore", `Drag the corner along the curve. Then change the ${c.kn}.`, { dur:900, side:shareCard, sideKey:"live" });
  }
  /* the numbers for a share question: a first width, its double, and a few more, all with whole-number partners when there are some */
  function xsOf(q){
    const k = q.k; if(q.kind === "house") return { a:4, b:8, d:2, all:[2, 3, 4, 6, 8, 12], X:13, Y:k / 2 * 1.12, x0:1 };
    const F = [], H = 13.4; for(let i = 1; i <= k; i++) if(k % i === 0) F.push(i);
    const near2 = A => A.slice().sort((p, q2) => Math.abs(p - Math.sqrt(k / 2)) - Math.abs(q2 - Math.sqrt(k / 2)))[0], a = near2(F.filter(f => k % (2 * f) === 0 && k / f <= 12 && 2 * f <= 12)) || near2(F.filter(f => k / f <= 12)) || k / 6, all = [...new Set(F.filter(x => x <= 12 && k / x <= 12).concat([a, 2 * a]))].sort((p, q2) => p - q2);
    return { a, b:2 * a, d:a / 2, all, X:H, Y:H, x0:1 };
  }
  function stepsWhich(add, q, R, set){
    const { w, k } = R, inv = !!w.inv, yw = w.y, xn = w.xt.replace(/ \(.*/, "").toLowerCase(), yn = w.yt.replace(/ \(.*/, "").toLowerCase(), T = () => cmpT([[w.xt], [w.yt], ...(told("kk") ? [[inv ? `${x_} × ${y_}` : `${y_} ÷ ${x_}`, "cT"]] : [])], [[w.x0, w.y0]].concat(told("use") ? [[w.x1, w.y1]] : []).map(p => [vs(p[0]), w.$ ? money(p[1]) : vs(p[1])].concat(told("kk") ? [w.$ ? money(k) : vs(k)] : [])));
    add("fact", "What we know", "One pair of numbers is enough, if you know which kind of relationship it is.", { dur:900, w:[{ h:T, tab:true }] });
    add("w", "Direct or inverse?", "Test it: make one twice as big. What happens to the other?", { ask:{ ms:1300, q:w.tw, ok:inv ? "h" : "d", keep:true, opts:[["d", cap(yw(2 * w.y0))], ["h", cap(yw(w.y0 / 2))], ["s", cap(yw(w.y0))]], why:{ d:inv ? w.m : `Yes: twice as much. That is <b>direct variation</b>.`, h:inv ? `Yes: half as much. That is <b>inverse variation</b>.` : w.m, s:`It does change. ${w.m}` } }, w:[SENT(inv ? `<b>Inverse</b> variation: ${EQ(`${y_} ∝ ${kF(1, x_)}`)}, so ${EQ(`${y_} = ${kF(k_, x_)}`)}` : `<b>Direct</b> variation: ${EQ(`${y_} ∝ ${x_}`)}, so ${EQ(`${y_} = ${k_}${x_}`)}`, { gate:"w" })] });
    const [sy, sx] = w.sn || [w.yn, w.xn], way = v => `<span class="wayS">${v}</span>`, r3 = inv ? "proportional to the reciprocal of" : "proportional to";
    add("say", "Three ways to say it", `There is more than one way to say this in words.${inv ? " Inverse variation is also called <b>indirect</b> variation." : ""}`, Object.assign({ dur:700, w:[{ h:`<div class="ways">The ${sy}${way(inv ? "varies inversely as" : "varies directly as")}${way(inv ? "is inversely proportional to" : "is directly proportional to")}${way("is " + r3)}the ${sx}.</div>`, tab:true, gate:q.lvl === "a" ? null : "say" }] },
      q.lvl === "a" ? {} : { ask:{ ms:400, q:`The ${sy} varies ${inv ? "inversely" : "directly"} as the ${sx}. Which one says the same thing?`, ok:"r", opts:[["r", `The ${sy} is ${r3} the ${sx}.`], ["o", `The ${sy} is ${inv ? "proportional to" : "proportional to the reciprocal of"} the ${sx}.`], ["g", `When one goes up, the other goes ${inv ? "down" : "up"}.`]], why:{ r:inv ? `Yes. The reciprocal of ${vs(w.x0)} is ${kF(1, vs(w.x0))}. Double ${vs(w.x0)}, and its reciprocal is halved.` : `Yes: multiply one by any number, and the other is multiplied by it too.`, o:inv ? `Then twice one would give twice the other. That is direct variation.` : `Then twice one would give half of the other. That is inverse variation.`, g:`That is true, but it doesn’t say enough. ${inv ? "A candle gets shorter as time goes up, and that isn’t inverse variation." : "A taxi with a start fee costs more when you go further, and that isn’t direct variation."}` } } }));
    add("kk", `Find ${k_}`, inv ? `In an inverse variation, the product never changes. It is ${k_}, the <b>constant of variation</b>.` : `In a direct variation, ${y_} ÷ ${x_} never changes. It is ${k_}, the <b>constant of variation</b>.`, { ask:{ ms:700, q:`Use ${x_} = ${vs(w.x0)} and ${y_} = ${vs(w.y0)}. What is ${k_}?`, ok:"a", opts:[["a", `${inv ? `${vs(w.x0)} × ${vs(w.y0)}` : `${vs(w.y0)} ÷ ${vs(w.x0)}`} = ${vs(k)}`], ["b", inv ? `${vs(w.y0)} ÷ ${vs(w.x0)} ${isInt(r6(w.y0 / w.x0 * 100)) ? "=" : "≈"} ${vs(w.y0 / w.x0)}` : `${vs(w.x0)} × ${vs(w.y0)} = ${vs(w.x0 * w.y0)}`], ["c", `${vs(w.x0)} + ${vs(w.y0)} = ${vs(w.x0 + w.y0)}`]], why:{ a:`Yes. ${w.km(k)}`, b:inv ? `That is for direct variation. Here it is the product that stays the same.` : `That is for inverse variation. Here it is ${y_} ÷ ${x_} that stays the same.`, c:`Adding them doesn’t help: nothing stays the same when you add them.` } }, w:[{ h:EQ(inv ? `${y_} = ${kF(PU(vs(k)), x_)}` : `${y_} = ${PU(vs(k))}${x_}`), ans:true, gate:"kk" }] });
    const far = Math.abs(w.x1 - w.x0) > w.y0 * 1.5 && inv, ad = r6(w.y0 + (inv ? w.x0 - w.x1 : w.x1 - w.x0)), bad2 = !far && ad > 0 && ad !== w.y1 ? ad : w.x1 > w.x0 ? r6(w.y0 / 2) : r6(w.y0 * 2), added = bad2 === ad, alt = inv ? w.y0 * w.x1 / w.x0 : w.y0 * w.x0 / w.x1;
    add("use", "Use it", `Put ${x_} = ${vs(w.x1)} into the equation.`, { ask:{ ms:1200, q:w.f(vs(w.x1)), ok:"a", opts:[["a", cap(yw(w.y1))], ["b", cap(apxW(yw, alt))], ["c", cap(yw(bad2))]], why:{ a:`Yes: ${inv ? `${vs(k)} ÷ ${vs(w.x1)}` : `${vs(k)} × ${vs(w.x1)}`} = ${vs(w.y1)}.`, b:`That would be right for ${inv ? "direct" : "inverse"} variation. ${w.m2}`, c:added ? `That ${inv ? "adds to one and takes away from the other" : "adds the same number to both"}. ${inv ? "The product" : `${y_} ÷ ${x_}`} has to stay ${vs(k)}.` : `${x_} isn’t ${w.x1 > w.x0 ? "twice" : "half"} of ${vs(w.x0)}. Use the product: it has to stay ${vs(k)}.` } } });
    add("live", "Explore", `Drag the point along the graph. What stays the same?`, { dur:900, side:whichCard, sideKey:"live" });
  }
  /* four pairs: is it direct, inverse, or neither? */
  const KD = { dir:"Direct variation", inv:"Inverse variation", no:"Neither" }, q2 = v => `${isInt(r6(v * 100)) ? "" : "≈ "}${vs(v)}`;
  function stepsTest(add, q, R, set){
    const { w, v, k } = R, yv = y => w.$ ? money(y) : vs(y), a = w.a, A = v(a), B = v(2 * a), rat = r6(B / A), Qs = w.xs.map(x => q2(v(x) / x)).join(", "), Ps = w.xs.map(x => q2(v(x) * x)).join(", "), kd = w.kd;
    const T = () => cmpT([[w.xt], [w.yt], ...(told("test") ? [[`${y_} ÷ ${x_}`, kd === "dir" ? "cT" : ""], [`${x_} × ${y_}`, kd === "inv" ? "cT" : ""]] : [])], w.xs.map(x => [vs(x), yv(v(x))].concat(told("test") ? [q2(v(x) / x), q2(v(x) * x)] : [])), S.step === IDX.dbl ? w.xs.indexOf(2 * a) : null);
    add("pts", "Four pairs", "Each pair is a point on the graph.", { dur:1700, w:[{ h:T, tab:true }] });
    add("dbl", "Make one twice as big", `Go from ${w.X(a)} to ${w.X(2 * a)}. Read the two values.`, { ask:{ ms:1300, q:w.dq, ok:rat === 2 ? "d" : rat === .5 ? "h" : "n", keep:true, opts:[["d", "It doubles"], ["h", "It halves"], ["n", "Something else"]], why:{ d:rat === 2 ? `Yes: ${yv(A)} becomes ${yv(B)}.` : `Twice ${yv(A)} is ${yv(2 * A)}. It ${rat === 1 ? "stays at" : "becomes"} ${yv(B)}.`, h:rat === .5 ? `Yes: ${yv(A)} becomes ${yv(B)}.` : `Half of ${yv(A)} is ${yv(A / 2)}. It ${rat === 1 ? "stays at" : "becomes"} ${yv(B)}.`, n:rat === 2 || rat === .5 ? `Look again: ${yv(A)} becomes ${yv(B)}.` : `Yes: ${yv(A)} ${rat === 1 ? "stays the same" : `becomes ${yv(B)}, not ${yv(2 * A)} and not ${yv(A / 2)}`}.` } } });
    add("test", "Test every pair", rat === 2 || rat === .5 ? `That is a clue, from two pairs. Now test all four.` : `That already says a lot. Now test all four pairs.`, { ask:{ ms:1300, q:"What is the same for all four pairs?", ok:kd === "dir" ? "q" : kd === "inv" ? "p" : "n", keep:true, opts:[["q", EQ(`${y_} ÷ ${x_}`)], ["p", EQ(`${x_} × ${y_}`)], ["n", "Neither of them"]], why:{ q:`${kd === "dir" ? "Yes. " : ""}${y_} ÷ ${x_}: ${Qs}.`, p:`${kd === "inv" ? "Yes. " : ""}${x_} × ${y_}: ${Ps}.`, n:kd === "no" ? `Right. ${y_} ÷ ${x_}: ${Qs}. ${x_} × ${y_}: ${Ps}.` : `Work them out: ${kd === "dir" ? `${y_} ÷ ${x_} is ${Qs}` : `${x_} × ${y_} is ${Ps}`}.` } } });
    const eq = kd === "dir" ? `${y_} = ${PU(vs(k))}${x_}` : kd === "inv" ? `${y_} = ${kF(PU(vs(k)), x_)}` : w.eq;
    add("is", KD[kd], kd === "dir" ? `${y_} ÷ ${x_} is always ${vs(k)}. The graph is a straight line that starts at (0, 0).` : kd === "inv" ? `${x_} × ${y_} is always ${vs(k)}. The graph is a <b>hyperbola</b>: it gets closer and closer to each axis, and never touches it.` : w.why, { dur:2400, lin:.06, w:[{ h:EQ(eq), ans:true }, SENT(kd === "dir" ? `${y_} <b>varies directly as</b> ${x_}: ${EQ(`${y_} ∝ ${x_}`)}. The constant of variation is ${vs(k)}.` : kd === "inv" ? `${y_} <b>varies inversely as</b> ${x_}: ${EQ(`${y_} ∝ ${kF(1, x_)}`)}. The constant of variation is ${vs(k)}.` : `<b>Neither</b> direct nor inverse.`)] });
    add("live", "Explore", `Drag the point along the graph. Watch ${y_} ÷ ${x_} and ${x_} × ${y_}.`, { dur:900, side:testCard, sideKey:"live" });
  }
  const apxW = (yw, v) => { const t = Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 ? yw(v) : "about " + yw(Math.round(v)); return t; };

  /* =====================================================================
     THE PICTURES of the three stories: x is how far along, y the value there. 150 by 92.
     ===================================================================== */
  const R_ = (x, y, w, h, f, ex) => `<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="${f}"${ex || ""}/>`, P_ = (d, c, w, ex) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"${ex || ""}/>`, T_ = (x, y, t, s, c, a) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" font-size="${s || 12}" text-anchor="${a || "middle"}" fill="${c || "#334155"}" font-weight="850"${s > 13.5 ? ' class="bt"' : ""}>${t}</text>`;
  const many = (n, max, f) => { let h = ""; for(let i = 0; i < Math.min(max, n); i++) h += f(i); return h; };
  const PIC = {
    ohm:(x, y, hi) => { const g = (cx, v, t, m) => { const a = Math.PI * (1.18 - 1.36 * clamp(v / m, 0, 1)), r = 17; return `<circle cx="${cx}" cy="40" r="25" fill="#fff" stroke="#0f766e" stroke-width="3"/>` + P_(`M${cx} 46L${(cx + r * Math.cos(a)).toFixed(1)} ${(46 - r * Math.sin(a)).toFixed(1)}`, "#c2410c", 3) + T_(cx, 60, t, 9) + T_(cx, 84, `${vs(v, 1)} ${t === "A" ? "amps" : "volts"}`, 12.5, "#0f172a"); }; return P_("M56 40H94M8 40H6V8H144V40H142", "#94a3b8", 2.5) + `<path d="M62 8l4-5 6 10 6-10 6 10 4-5" fill="#fff" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>` + g(33, x, "A", hi.x) + g(117, y, "V", hi.y); },
    map:(x, y, hi) => { const w = 122 * x / hi.x; return R_(4, 4, 142, 62, "#dcfce7", ' rx="6" stroke="#86efac" stroke-width="1.5"') + P_("M4 48C40 30 60 62 146 34", "#7dd3fc", 7) + P_("M4 20C50 34 90 6 146 18", "#fbbf24", 3) + `<circle cx="12" cy="40" r="4" fill="#dc2626"/><circle cx="${(12 + w).toFixed(1)}" cy="40" r="4" fill="#dc2626"/>` + P_(`M12 40H${(12 + w).toFixed(1)}`, "#dc2626", 2, ' stroke-dasharray="4 3"') + R_(4, 70, 142, 13, "#fef9c3", ' stroke="#ca8a04" stroke-width="1.2"') + P_(Array.from({ length:hi.x + 1 }, (_, i) => `M${(12 + 122 * i / hi.x).toFixed(1)} 70v6`).join(""), "#a16207", 1.4) + T_(clamp(12 + w / 2, 30, 116), 34, `${vs(y, 1)} km`, 12.5, "#0f172a"); },
    tix:(x, y) => many(Math.floor(x + 1e-6), 8, i => `<g transform="translate(${8 + i * 21} ${26 + (i % 2) * 10}) rotate(-7)"><path d="M0 0h34v8a4 4 0 0 0 0 8v8H0v-8a4 4 0 0 0 0-8z" fill="${["#fecaca", "#fde68a", "#bbf7d0", "#bfdbfe", "#ddd6fe", "#fbcfe8", "#fed7aa", "#99f6e4"][i]}" stroke="#64748b" stroke-width="1.2"/></g>`) + T_(75, 86, `${vs(Math.floor(x + 1e-6))} ${Math.floor(x + 1e-6) === 1 ? "ticket" : "tickets"}: ${money(y)}`, 12.5, "#0f172a"),
    taxi:(x, y, hi) => { const X = 10 + 104 * x / hi.x; return R_(42, 2, 66, 30, "#0f172a", ' rx="6"') + T_(75, 23, money(y), 18, "#fde047") + P_("M4 82H146", "#94a3b8", 3) + P_("M10 76v6M114 76v6", "#94a3b8", 2) + `<g transform="translate(${X.toFixed(1)} 58)"><path d="M0 20v-9l5-2 5-8h13l6 8 5 2v9z" fill="#facc15" stroke="#334155" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9l3-5h7l4 5z" fill="#e0f2fe"/><circle cx="8" cy="20" r="4" fill="#334155"/><circle cx="26" cy="20" r="4" fill="#334155"/></g>` + T_(140, 54, `${vs(x, 1)} km`, 11, "#64748b", "end"); },
    plant:(x, y, hi) => { const H = 62 * y / hi.y, by = 74; let lv = ""; for(let i = 1; i * 11 < H; i++){ const s = i % 2 ? 1 : -1, yy = by - i * 11; lv += `<path d="M75 ${yy}q${s * 9} ${-9} ${s * 17} ${-3}q${-s * 7} ${8} ${-s * 17} ${3}z" fill="#22c55e"/>`; } return P_(`M75 ${by}V${(by - H).toFixed(1)}`, "#16a34a", 4) + lv + `<circle cx="75" cy="${(by - H).toFixed(1)}" r="4" fill="#4ade80"/>` + `<path d="M61 ${by}h28l-4 16H65z" fill="#c2703d"/>` + P_(`M112 ${by}V${by - 62}`, "#94a3b8", 2) + P_(`M108 ${(by - H).toFixed(1)}h8`, "#c2410c", 3) + T_(120, clamp(by - H + 4, 12, 78), `${vs(y, 1)} cm`, 12.5, "#0f172a", "start"); },
    chap:(x, y, hi) => { const n = Math.round(hi.y), w = Math.min(13, 138 / Math.ceil(n / 2)), k = Math.ceil(n / 2), y1 = Math.round(y); return Array.from({ length:n }, (_, i) => R_(75 - k * w / 2 + (i % k) * w, 14 + Math.floor(i / k) * 27, w - 2.5, 22, i < y1 ? "#8b5cf6" : "#ede9fe", ' rx="2" stroke="#7c3aed" stroke-width=".8"')).join("") + T_(75, 86, `${vs(y1)} read`, 12.5, "#0f172a"); },
    candle:(x, y, hi) => { const H = 58 * y / hi.y, by = 82; return P_(`M36 ${by}H114`, "#94a3b8", 3) + R_(62, by - 58, 26, 58, "none", ' stroke="#fdba74" stroke-dasharray="3 3"') + R_(62, by - H, 26, H, "#fef3c7", ' stroke="#d97706" stroke-width="1.8" rx="2"') + (y > .01 ? P_(`M75 ${(by - H).toFixed(1)}v-5`, "#334155", 2) + `<path d="M75 ${(by - H - 18).toFixed(1)}c6 7 5 13 0 13s-6-6 0-13z" fill="#f97316"/>` : "") + T_(98, clamp(by - H / 2 + 4, 20, 80), `${vs(y, 1)} cm`, 12.5, "#0f172a", "start"); },
    temp:(x, y, hi) => { const lo = Math.min(0, hi.lo || 0), H = v => 64 - 52 * (v - lo) / (hi.y - lo); return R_(0, 0, 150, 92, mixC("#fed7aa", "#312e81", clamp(x / hi.x, 0, 1)), ' rx="8" opacity=".28"') + R_(66, 6, 18, 66, "#fff", ' rx="9" stroke="#64748b" stroke-width="2"') + `<circle cx="75" cy="76" r="12" fill="#dc2626" stroke="#64748b" stroke-width="2"/>` + R_(71, H(y), 8, 76 - H(y), "#dc2626", ' rx="3"') + P_(`M86 ${H(0).toFixed(1)}h6`, "#334155", 2) + T_(96, H(0) + 4, "0", 10, "#334155", "start") + T_(56, 42, `${vs(y, 1)} °C`, 14, "#0f172a", "end"); },
    chapL:(x, y, hi) => { const n = Math.round(hi.y), k = Math.ceil(n / 2), w = Math.min(13, 138 / k), y1 = Math.round(y); return Array.from({ length:n }, (_, i) => R_(75 - k * w / 2 + (i % k) * w, 14 + Math.floor(i / k) * 27, w - 2.5, 22, i >= n - y1 ? "#8b5cf6" : "#fff", ' rx="2" stroke="#c4b5fd" stroke-width=".9"')).join("") + T_(75, 86, `${vs(y1)} left`, 12.5, "#0f172a"); },
    land:(x, y, hi) => { const s = 66 * x / hi.x, n = Math.max(1, Math.floor(x + 1e-6)); let g = ""; for(let i = 1; i < n + 1 && i < x; i++){ const p = s * i / x; g += `M${(42 + p).toFixed(1)} ${(74 - s).toFixed(1)}v${s.toFixed(1)}M42 ${(74 - p).toFixed(1)}h${s.toFixed(1)}`; } return R_(4, 4, 142, 74, "#dcfce7", ' rx="6" stroke="#86efac" stroke-width="1.5"') + P_("M4 60C40 42 80 70 146 38", "#7dd3fc", 6) + R_(42, 74 - s, s, s, "#0d9488", ' fill-opacity=".45" stroke="#0f766e" stroke-width="2"') + P_(g, "#0f766e", 1) + T_(75, 90, `${vs(x, 1)} cm wide: ${vs(y, 1)} km²`, 12, "#0f172a"); },
    trol:(x, y, hi) => { const L = 128 * y / hi.y, px = 10 + L * .97, py = 12 + L * .42; let d = ""; const st = Math.floor(x + 1e-6); for(let i = 0; i <= st; i++){ const l = 128 * i * i / (hi.x * hi.x); d += `<circle cx="${(10 + l * .97 + 3).toFixed(1)}" cy="${(12 + l * .42 - 4).toFixed(1)}" r="5" fill="#fdba74" opacity=".6"/>`; } return `<path d="M6 14L140 72H6z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round"/>` + d + `<circle cx="${(px + 3).toFixed(1)}" cy="${(py - 4).toFixed(1)}" r="6.5" fill="#c2410c"/>` + T_(50, 88, `${vs(x, 1)} s: ${vs(y, 1)} cm`, 12.5, "#0f172a"); },
    mos:(x, y, hi, r) => { const p = r.k, side = Math.round(Math.sqrt(p)), n = Math.floor(x + 1e-6), s = (side === 2 ? 34 : 23), gp = 3, C4 = ["#fca5a5", "#93c5fd", "#fde68a", "#86efac", "#c4b5fd", "#fdba74", "#67e8f9", "#f9a8d4", "#a7f3d0"]; let h = ""; for(let i = 0; i < p; i++){ const X = 75 - (side * (s + gp)) / 2 + (i % side) * (s + gp), Y = 2 + Math.floor(i / side) * (s + gp); h += R_(X, Y, s, s, n ? C4[i] : "#f8fafc", ' stroke="#64748b" stroke-width="1.2"'); if(n > 1){ let d = ""; for(let j = 1; j < n; j++) d += `M${(X + s * j / n).toFixed(1)} ${Y}v${s}M${X.toFixed(1)} ${(Y + s * j / n).toFixed(1)}h${s}`; h += P_(d, "#64748b", .9); } } return h + T_(75, 89, `${vs(n)} across: ${vs(y)} tiles`, 12, "#0f172a"); },
    alg:(x, y, hi) => { const f = Math.sqrt(clamp(y / hi.y, 0, 1)); return `<ellipse cx="75" cy="38" rx="68" ry="34" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><ellipse cx="75" cy="38" rx="${(66 * f).toFixed(1)}" ry="${(32 * f).toFixed(1)}" fill="#22c55e" fill-opacity=".85"/>` + T_(75, 88, `${near(r6(y))} m²`, 12.5, "#0f172a"); },
    oct:(x, y, hi, r) => { let d = "M6 38", w = 1.2 * y / r.c; for(let i = 1; i <= 276; i++){ const X = 6 + i / 2; d += `L${X.toFixed(1)} ${(38 - 24 * Math.sin(2 * Math.PI * w * i / 276)).toFixed(1)}`; } return P_("M6 38H144", "#e2e8f0", 2) + P_(d, "#0f766e", 2.4) + T_(75, 86, `${isInt(r6(y)) ? vs(y * 100) : "about " + vs(y * 100, 0)} a second`, 12.5, "#0f172a"); },
    pap:(x, y, hi, r) => { const n = Math.floor(x + 1e-6), w = 118 / Math.pow(2, n / 2), t = clamp(y * 1.6, 1.6, 52); return R_(75 - w / 2, 66 - t, w, t, "#fff", ' stroke="#334155" stroke-width="1.6"') + (y > 1 && t / y > 1.2 ? P_(Array.from({ length:Math.round(y) - 1 }, (_, i) => `M${(75 - w / 2).toFixed(1)} ${(66 - t * (i + 1) / y).toFixed(1)}h${w.toFixed(1)}`).join(""), "#94a3b8", .8) : R_(75 - w / 2 + 1, 66 - t + 1, w - 2, t - 2, "#e2e8f0")) + P_("M10 68H140", "#94a3b8", 2) + T_(75, 86, `${pl(Math.round(y), "layer")}`, 12.5, "#0f172a"); },
    iod:(x, y, hi) => { const n = hi.y, k = 16, on = Math.round(y); return Array.from({ length:n }, (_, i) => { const j = (i * 37) % n; return `<circle cx="${(15 + (i % k) * 8).toFixed(1)}" cy="${10 + Math.floor(i / k) * 15}" r="3.4" fill="${j < on ? "#7c3aed" : "#e2e8f0"}"/>`; }).join("") + T_(75, 86, `${near(r6(y))} mg left`, 12.5, "#0f172a"); },
    pipe:(x, y, hi) => { const L = 68 * y / hi.y, pp = (X, H, o) => `<g opacity="${o}">` + R_(X, 72 - H, 12, H, "#fcd34d", ' stroke="#a16207" stroke-width="1.4" rx="2"') + `<path d="M${X + 2} 72l4 10 4-10z" fill="#d97706"/>` + (H > 14 ? R_(X + 2.5, 64, 7, 3, "#78350f") : "") + `</g>`; let h = ""; for(let i = 0; i <= Math.floor(x + 1e-6); i++) h += pp(8 + i * 14, 68 * Math.pow(.5, i), .45); return h + pp(8 + x * 14, L, 1) + T_(144, 40, `${near(r6(y))} cm`, 12.5, "#0f172a", "end"); },
    team:(x, y, hi) => { const n = hi.y, k = 16, on = Math.round(y); return Array.from({ length:n }, (_, i) => R_(11.5 + (i % k) * 8, 7 + Math.floor(i / k) * 15, 6.4, 11, (Math.floor(i % k) * Math.ceil(n / k) + Math.floor(i / k)) < on ? "#c2410c" : "#f1f5f9", ' rx="2"')).join("") + T_(75, 86, `${pl(on, "player")} left`, 12.5, "#0f172a"); }
  };
  const picOf = (z, r, x, hi) => { const X = z.j ? x : Math.floor(x + 1e-6); return `<svg class="pcS" viewBox="0 0 150 92" aria-hidden="true">${PIC[z.id](X, val1(r, X), hi, r)}</svg>`; };

  /* =====================================================================
     TAB 1: the graph that never moves
     ===================================================================== */
  const CLN = "#0f766e", CS = COL.step;
  const top1 = (r, X) => 1.1 * Math.max(val1(r, 0), val1(r, X)), stI = k => { let i = -1; ["s1", "s2", "s3"].forEach((s, j) => { if(IDX[s] != null && k >= IDX[s]) i = j; }); return i; };
  /* the words on the axes at step k: [across, up, are they money, colour] */
  function wordsAt(k){
    const { st } = S.R, id = idAt(k), Q = ["?", "?", false, COL.unk]; if(k === 0) return Q;
    if(id === "look"){ const s = S.ideaSel != null && S.ideas ? S.ideas[S.ideaSel] : null; return s ? [cap(s[0]), cap(s[1]), false, COL.times] : Q; }
    if(id === "live"){ const L = needLive(); if(L.i === "o"){ const s = S.ideas && S.ideas[S.ideaSel] || ["", ""]; return [cap(s[0]), cap(s[1]), false, COL.times]; } const z = st[L.i]; return [z.xt, z.yt, z.$, null]; }
    if(id === "ax") return rv(k, "ax") > .5 ? [st[1].xt, st[1].yt, st[1].$, null] : Q; if(id === "odd") return Q;
    if(id === "same") return [st.map(z => z.xt.replace(/ \(.*/, "")).join(" · "), st.map(z => z.yt.replace(/ \(.*/, "")).join(" · "), false, null];
    if(id === "dots" && rv(k, "dots") > 0){ const z = st.find(q => !q.j); return [z.xt, z.yt, z.$, null]; }
    if(id === "zero" && rv(k, "zero") > 0) return [st[1].xt, st[1].yt, false, null];
    const z = st[Math.max(0, stI(k))]; return [z.xt, z.yt, z.$, null];
  }
  const ODDF = { every:(q, x) => q.n[0] * (1 + x), start:(q, x) => q.n[0] + q.n[1] * x, down:(q, x) => q.n[1] * Math.pow(.5, x), quad:(q, x) => 4 * x, grow:(q, x) => q.n[1] + 2 * x, half:(q, x) => q.n[1] * (1 - x / 2) };
  function scSame(sp, k){
    const q = S.q, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn() && id === "live", L = live ? needLive() : null, r = live ? relL(L) : S.R.r, X = S.R.X, v = x => val1(r, x), W = wordsAt(k), lv = q.lvl || "b", bareG = (id === "look" || k === 0) && lv !== "a";
    const zr = id === "zero" ? ease(rv(k, "zero")) : 0, y1 = live && L.top ? L.top : top1(r, X), win = { x0:0, x1:X + .4 + zr * 1.7, y0:-zr * Math.abs(r.m || 0) * 1.9, y1 };
    const yf = bareG ? () => "" : W[2] ? money : (z => sg(z)), l = leftM([top1(S.R.r, X), live ? y1 : top1(S.R.r, X)], v2 => "$" + sg(v2), live ? "L" + Math.round(y1) : "") + u * .2, F = plotAt(k, win, { l, top:k === 0 ? 1.7 : 2.3, bot:live ? 4.9 : 3.1 });
    axB(sp, F, { xs:[1, 2, 5], xf:bareG ? () => "" : null, yf, vg:true });
    const ts = Math.min(u * 1.02, 20), fit = (t, w) => Math.min(ts, w / Math.max(1, txW(t, 1, "ui"))), wc = W[3] || COL.line, big = W[0] === "?";
    sp.push(txS("xt", (F.x + F.R) / 2, big ? Math.min(F.B + u * 2.2, G.H - 5) : F.B + u * (live ? 4.35 : 2.55), W[0], { cls:"ui", fs:big ? Math.min(u * 1.5, 24) : fit(W[0], id === "same" ? F.w * .8 : F.w + l * .6), c:wc, fix:true, z:2 }), txS("yt", F.x - l + u * .4, F.y - u * 1.02, W[1], { cls:"ui", a:"start", fs:big ? u * 1.5 : fit(W[1], F.w * (id === "same" ? .78 : .96)), c:wc, fix:true, z:2 }));
    /* the line, or only the dots */
    const dd = id === "dots" ? ease(rv(k, "dots")) : live && L.i !== "o" && !S.R.st[L.i].j ? 1 : 0, xe = zr > 0 ? X + 2 * zr : X, draw0 = k === 1 && IDX.look === 1 ? 1 : 1;
    curveS(sp, "cv", F, v, 0, Math.min(xe, X + .4), CLN, { sw:lw() * 1.15, o:(1 - .72 * dd) * draw0, dash:dd > .5 ? "3 8" : null });
    if(zr > 0){ sp.push(lnS("zx", [F.x, F.Y(0)], [F.R, F.Y(0)], COL.line, { sw:2, z:1 })); if(zr > .05) sp.push(plS("z2", [F.P([X, 0]), F.P([X + 1.7 * zr, r.m * 1.7 * zr])], COL.unk, { sw:lw() * 1.15, z:3, soft:true }), txS("z3", F.X(X + .85) - u * .6, F.Y(r.m * 1.15), "below 0 °C", { cls:"ui", a:"end", fs:u * 1.02, c:COL.unk, fix:true, o:seg(zr, .7, 1), z:4 })); }
    if(dd > 0) for(let x = 0; x <= X; x++) if(v(x) > -1e-9) sp.push(dotS("dt" + x, F.P([x, v(x)]), CLN, u * .42, { o:dd, z:3 }));
    /* a point, with the way to it from both axes */
    const guide = (x, words, c, o) => { const y = v(x), P = F.P([x, y]); sp.push(lnS("gx", [P[0], F.B], P, c, { sw:2.2, dash:"6 5", o, z:2 }), lnS("gy", [F.x, P[1]], P, c, { sw:2.2, dash:"6 5", o, z:2 }), dotS("gp", P, c, u * .46, { o, z:4 })); if(words){ const w = txW(words, u * 1.1), rt = P[0] + w + u * 1.3 < F.R; sp.push(txS("gt", rt ? P[0] + u * .7 : P[0] - u * .7, P[1] + (r.t === "add" && r.m < 0 ? -u * .5 : rt ? u * 1.15 : -u * .5), words, { a:rt ? "start" : "end", fs:u * 1.1, c, o, z:4, fix:true, cnt:true })); } };
    if(/^s\d$/.test(id)){ const z = S.R.st[+id[1] - 1], x0 = X * (e < 1 ? ease(seg(e, .1, .92)) : 1), x = z.j || true ? x0 : Math.floor(x0); guide(x, "", CS, seg(e, .06, .14)); }
    else if(id === "pt") guide(S.R.at, `(${vs(S.R.at)}, ${vs(v(S.R.at))})`, CS, 1);
    else if(id === "ax"){ const x = S.R.at; guide(x, `(${vs(x)}, ${vs(v(x))})`, CS, 1); }
    else if(id === "grad"){
      if(r.t === "add"){ const n = 3; for(let i = 0; i < n; i++) stepS(sp, "st" + i, F, [i + 1, v(i + 1)], [i + 2, v(i + 2)], { ax:i === 1 ? "1" : null, ay:i === 1 ? `${r.m < 0 ? MINUS : "+"} ${vs(Math.abs(r.m))}` : null, o:i === 1 ? 1 : .45, fs:u * 1.1 }); }
      else { const xs = r.t === "quad" ? [2, 4] : [0, 1, 2, 3]; xs.forEach((x, i) => { const P = F.P([x, v(x)]); sp.push(lnS("hb" + i, [P[0], F.B], P, COL.times, { sw:u * .42, o:.35, z:1 }), dotS("hd" + i, P, COL.times, u * .4, { z:4 }), txS("ht" + i, P[0] + (r.c && r.a < 1 || r.t === "quad" && i ? u * .6 : -u * .55), P[1] - u * .45, W[2] ? money(v(x)) : vs(v(x)), { a:r.c && r.a < 1 ? "start" : "end", fs:u * 1.08, c:"#5b21b6", fix:true, z:4 })); }); }
    }
    else if(id === "odd"){ const t = ease(rv(k, "odd")); if(t > 0){ curveS(sp, "ov", F, x => ODDF[q.kind](q, x), 0, X * t, COL.mis || "#dc2626", { sw:lw() * .95, z:3 }); } }
    else if(id === "same"){ [0, S.R.at].forEach((x, i) => sp.push(dotS("sd" + i, F.P([x, v(x)]), i ? CS : COL.start, u * .42, { z:4 }))); sp.push(txS("eq", F.X(X * (r.t === "add" && r.m > 0 || r.t === "quad" || r.a > 1 ? .36 : .62)), F.Y(y1 * .8), eq1T(r), { fs:u * 1.7, c:CLN, fix:true, z:4 })); }
    if(live){
      const x = L.x, z = L.i === "o" ? null : S.R.st[L.i], y = v(x); sp.push(lnS("gx", [F.X(x), F.B], F.P([x, y]), CS, { sw:2.2, dash:"6 5", z:2 }), lnS("gy", [F.x, F.Y(y)], F.P([x, y]), CS, { sw:2.2, dash:"6 5", z:2 }), dotS("gp", F.P([x, y]), CS, u * .48, { z:4 }));
      if(r.t === "add" || r.t === "mul") sp.push(dotS("s0", F.P([0, v(0)]), COL.start, u * .42, { z:3 }));
      sp.push(txS("eq", F.X(X * (r.t === "add" && r.m > 0 || r.t === "quad" || r.a > 1 ? .34 : .64)), F.y + u * 1.5, eq1T(r), { fs:u * 1.5, c:CLN, fix:true, z:4 }));
      pillS(sp, "tm", F.X(x), F.B + u * 1.25, vs(x), "#c2410c");
    }
    G.F = F;
  }
  /* the relationship with the numbers of the live step */
  const relL = L => S.R.r.t === "add" ? ADD(L.c, L.m) : S.R.r.t === "quad" ? { t:"quad", k:L.k } : MUL(L.c, S.R.r.a);
  const hiOf = (r, X) => ({ x:X, y:Math.max(val1(r, 0), val1(r, X)) });
  const storyCard = (i, e) => { const z = S.R.st[i], r = S.R.r, x = S.R.X * (e >= 1 ? 1 : ease(seg(e, .1, .92))), xs = e >= 1 ? S.R.X : z.j ? Math.round(x * 2) / 2 : Math.floor(x), y = val1(r, xs); return `<div class="stS">${z.sub}</div><div class="vHead">${z.t}</div>${picOf(z, r, z.j ? x : xs, hiOf(r, S.R.X))}<div class="stT">${NB(z.say(...S.q.n))}</div>${vsay(z.at(xs, y))}`; };
  function ideaCard(){
    const K = S.q.kind, r = S.R.r, T = [r.t === "quad" || K === "every" ? "Does it start at 0?" : "Does it start above 0?", { every:"Does it change by the same amount each time?", start:"Does it change by the same amount each time?", down:"Does it go down by the same amount each time?", quad:"Do the steps get bigger?", grow:"Do the steps get bigger?", half:"Does it slow down, but never get to 0?" }[K], "Could the number be 2½?"];
    return `<div class="vHead">Your story</div><div class="idea"><label>What goes across?<input id="idX" maxlength="34" autocomplete="off" placeholder="such as time (hours)"></label><label>What goes up the side?<input id="idY" maxlength="34" autocomplete="off" placeholder="such as height (cm)"></label></div><div class="ovBtns">${chip("idea", "add", "Put it on the graph", " go")}</div>${ideaOK() ? `<div class="ideas">${S.ideas.map((s, i) => `<button type="button" class="ovChip${S.ideaSel === i ? " on" : ""}" data-act="ideasel" data-v="${i}">${esc(cap(s[1]))} and ${esc(s[0])}</button>`).join("")}</div>` : ""}<div class="vSay ask">Test it:<br>${T.map(t => "• " + t).join("<br>")}</div>`;
  }
  function exCard(){
    const L = needLive(), r = relL(L), st = S.R.st, X = S.R.X, hi = hiOf(r, X), t = r.t, K = S.q.kind, xs = r6(L.x);
    const rows = st.map((z, i) => { const no = !z.j && !isInt(xs); return `<button type="button" class="sayB${L.i === i ? " on" : ""}" data-act="pick" data-v="${i}">${G.wide ? picOf(z, r, xs, hi) : ""}<span><small>${z.sub}</small>${NB(no ? `There is no such thing as ${z.no}.` : z.at(xs, val1(r, xs)))}</span></button>`; });
    const o = ideaOK() ? S.ideas[S.ideaSel == null ? S.ideas.length - 1 : S.ideaSel] : null; if(o) rows.push(`<button type="button" class="sayB${L.i === "o" ? " on" : ""}" data-act="pick" data-v="o"><span><small>Our story</small>${esc(cap(o[0]))}: ${vs(xs)}. ${esc(cap(o[1]))}: ${near(val1(r, xs))}.</span></button>`);
    const q = S.q, C = t === "add" ? (K === "every" ? stepr("m", "for every 1", vs(L.m), L.m <= 1, L.m >= 9) : K === "start" ? stepr("c", "start", vs(L.c), L.c <= 0, L.c >= 12) + stepr("m", "step", `+ ${vs(L.m)}`, L.m <= 1, L.m >= 6) : stepr("c", "start", vs(L.c), L.c <= 6, L.c >= 30) + stepr("m", "step", `${MINUS} ${vs(-L.m)}`, L.m <= -5, L.m >= -1)) : t === "quad" ? stepr("k", `${k_}`, vs(L.k), L.k <= 1, L.k >= 16) : stepr("c", "start", vs(L.c), L.c <= (r.a > 1 ? 1 : 16), L.c >= (r.a > 1 ? 6 : 64));
    return `<div class="sayL">${rows.join("")}</div>${C}<div class="ovBtns">${gBtn}</div>`;
  }

  /* =====================================================================
     TAB 2: one story, more than one graph
     ===================================================================== */
  function cellsOf(k){
    const b = boxAt(k), u = G.u, n = S.R.w.length, g = u * .5; if(n === 2){ const w = b.w * .33; return { pic:{ x:b.x, y:b.y, w, h:b.h }, g:[0, 1].map(i => ({ x:b.x + w + g, y:b.y + i * b.h / 2, w:b.w - w - g, h:b.h / 2 })) }; }
    const w = (b.w - g) / 2, h = b.h / 2; return { pic:{ x:b.x, y:b.y, w, h }, g:[{ x:b.x + w + g, y:b.y, w, h }, { x:b.x, y:b.y + h, w, h }, { x:b.x + w + g, y:b.y + h, w, h }] };
  }
  const CV2 = ["#0f766e", "#c2410c", "#6d28d9"];
  function plotC(i, c){
    const R = S.R, w = R.w[i], u = G.u, fs = Math.min(u * .78, 15), M = Math.max(w.f(0), w.f(R.hi), w.f(R.hi / 2)), y1 = M * 1.12, bot = u * 2.5, tp = u * 2, h = c.h - bot - tp, yl = stepMax(M, h > u * 9 ? 6 : 4), l = Math.max(...R.w.map((z, j) => { if(R.w.length === 3 && j === 1 !== (i === 1)) return 0; const m = Math.max(z.f(0), z.f(R.hi), z.f(R.hi / 2)); return txW(vs(Math.floor(m / stepMax(m, 4)) * stepMax(m, 4)), fs); })) + u * .9;
    return Object.assign(plotF({ x:c.x + l, y:c.y + tp, w:c.w - l - u * 1, h }, { x0:0, x1:R.hi * 1.05, y0:0, y1 }), { l, yl, fs, cell:c });
  }
  function scStory(sp, k){
    const R = S.R, q = S.q, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, C = k === 0 ? null : cellsOf(k), hi = R.hi;
    const x = live ? L.x : id === "play" || /^g\d/.test(id) ? hi * (e >= 1 ? (id === "play" && q.kind === "fence" ? .4 : 1) : ease(seg(e, .06, .94))) : id === "sum" ? hi * .5 : q.kind === "candle" || q.kind === "ball" ? hi * .5 : hi * .4;
    if(k === 0){ PIC2[q.kind](sp, { x:u, y:u, w:G.W - 2 * u, h:G.H - 2 * u }, hi * (q.kind === "candle" ? .35 : q.kind === "ball" ? .6 : .4), null); return; }
    const b = boxAt(k); G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const Fs = C.g.map((c, i) => plotC(i, c)); G.Fs = Fs; G.F = Fs[Fs.length - 1];
    PIC2[q.kind](sp, C.pic, x, Fs);
    R.w.forEach((w, i) => {
      const F = Fs[i], iG = IDX["g" + i], on = k > iG ? 1 : k === iG ? 1 : 0, ip = IDX["p" + i] == null ? iG : IDX["p" + i], sh = k >= ip, xst = stepMax(hi, 5), col = CV2[i];
      axesS(sp, F, { key:"w" + i, xg:xst, yg:F.yl, xl:xst, yl:F.yl, fs:F.fs, o:sh ? 1 : .32 });
      sp.push(txS("wt" + i, F.x - F.l + u * .3, F.y - u * .78, w.t, { cls:"ui", a:"start", fs:Math.min(u * .92, 17, (F.cell.w - u * .4) / txW(w.t, 1, "ui")), c:sh ? col : COL.soft, fix:true, z:2 }));
      if(i === R.w.length - 1 || R.w.length === 3 && i === 1) sp.push(txS("wx" + i, (F.x + F.R) / 2, F.B + u * 2.15, R.xt, { cls:"ui", fs:Math.min(u * .82, 15), c:COL.line, fix:true, z:2, o:live && i === pillAt() ? 0 : 1 }));
      if(!on){ if(k === ip) sp.push(txS("wq", (F.x + F.R) / 2, (F.y + F.B) / 2 + u * .6, "?", { fs:u * 2.6, c:COL.unk, fix:true, z:4 })); return; }
      const xe = k === iG && e < 1 ? x : hi; curveS(sp, "wc" + i, F, w.f, 0, xe, col, { sw:lw() * 1.05 });
      const show = live || k === iG || id === "sum"; if(show){ const y = w.f(x), P = F.P([x, y]), tx = vs(y, y < 10 ? 1 : 0), sl = w.f(Math.min(hi, x + hi * .02)) - w.f(Math.max(0, x - hi * .02)), rt = sl <= 1e-9 ? x < hi * .9 || sl < 0 : x < hi * .14; sp.push(lnS("wl" + i, [P[0], F.B], P, col, { sw:2, dash:"5 4", z:2, o:.7 }), dotS("wd" + i, P, col, u * .4, { z:4 }), txS("wv" + i, P[0] + (rt ? u * .55 : -u * .5), clamp(P[1] - u * (rt && sl > 0 ? 1 : .5), F.y + u * .5, F.B - u * .3), tx, { a:rt ? "start" : "end", fs:u * 1.05, c:col, fix:true, z:4, cnt:true })); }
    });
    if(id === "sum" && rv(k, "sum") > 0) sumMark(sp, k, Fs, rv(k, "sum"));
    if(live){ const F = Fs[pillAt()]; pillS(sp, "tm", F.X(x), F.B + u * 1.02, `${vs(x, 2)} ${{ candle:"h", ball:"s", fence:"m wide", cube:"cm" }[q.kind]}`, "#334155"); }
  }
  const pillAt = () => 1;
  /* what the last question is about, on the graphs */
  function sumMark(sp, k, Fs, r){
    const R = S.R, u = G.u, o = seg(r, .2, 1), K = S.q.kind;
    if(K === "fence"){ const F = Fs[1], x = R.hi / 2, y = R.w[1].f(x); sp.push(dotS("sm", F.P([x, y]), COL.ans, u * .55, { o, z:4 })); }
    else if(K === "cube"){ R.w.forEach((w, i) => [2, 4].forEach(x => sp.push(dotS("sm" + i + x, Fs[i].P([x, w.f(x)]), COL.ans, u * .42, { o, z:4 })))); }
  }
  /* the pictures: the candle, the bed and the ball stand level with the graph beside them */
  const PIC2 = {
    candle(sp, b, x, Fs){
      const q = S.q, u = G.u, y = Math.max(0, q.h - q.r * x), F = Fs && Fs[0], F2 = Fs && Fs[1], by = F ? F.B : b.y + b.h - u, H = v => F ? F.B - F.Y(v) : (b.h - u * 4) * v / q.h, w = Math.min(b.w * .34, u * 3.4), cx = b.x + b.w * .42, h = H(y), H0 = H(q.h), fl = y > .02 ? `<path d="M${f1(cx)} ${f1(by - h)}v${f1(-u * .5)}" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/><path d="M${f1(cx)} ${f1(by - h - u * 2)}c${f1(u * .7)} ${f1(u * .8)} ${f1(u * .55)} ${f1(u * 1.5)} 0 ${f1(u * 1.5)}s${f1(-u * .7)} ${f1(-u * .7)} 0 ${f1(-u * 1.5)}z" fill="#f97316"/><path d="M${f1(cx)} ${f1(by - h - u * 1.3)}c${f1(u * .3)} ${f1(u * .35)} ${f1(u * .25)} ${f1(u * .75)} 0 ${f1(u * .75)}s${f1(-u * .3)} ${f1(-u * .35)} 0 ${f1(-u * .75)}z" fill="#fde047"/>` : "";
      sp.push(rawS("cd", `<rect x="${f1(cx - w / 2)}" y="${f1(by - H0)}" width="${f1(w)}" height="${f1(H0)}" fill="#fff7ed" stroke="#fdba74" stroke-width="1.6" stroke-dasharray="5 4"/>` + rcB(cx - w / 2, by - h, w, h, "#fde68a", ' stroke="#d97706" stroke-width="2"') + `<path d="M${f1(cx - w)} ${f1(by)}h${f1(2 * w)}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>` + fl, { z:1 }));
      if(F) sp.push(lnS("cdl", [cx + w / 2 + u * .3, by - h], [F.x - F.l * 1.02, by - h], "#d97706", { sw:1.8, dash:"4 4", o:.7, z:1 }));
      if(F2 && S.step >= (IDX.p1 == null ? IDX.g1 : IDX.p1)){ const g = F2.B - F2.Y(q.r * x); sp.push(rawS("cb", rcB(cx - w / 2, F2.B - g, w, g, "#fdba74", ' stroke="#c2410c" stroke-width="1.6" stroke-dasharray="5 4"') + `<path d="M${f1(cx - w)} ${f1(F2.B)}h${f1(2 * w)}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`, { z:1 }), txS("cbt", cx, F2.B + u * 1.3, "burned away", { cls:"ui", fs:Math.min(u * .84, b.w / txW("burned away", 1, "ui") * .96), c:"#9a3412", fix:true, z:2 })); }
      else if(Fs) sp.push(txS("cbt", b.x + b.w * .42, by + u * 1.4, "", { fs:u, fix:true }));
    },
    ball(sp, b, x, Fs){
      const q = S.q, u = G.u, F = Fs && Fs[0], by = F ? F.B : b.y + b.h - u, H = v => F ? F.B - F.Y(v) : (b.h - u * 3.4) * v / q.h, y = Math.max(0, q.h - 5 * x * x), tw = Math.min(u * 4, b.w * .3), tx = b.x + u * .6, bx = tx + tw + u * 1.7, T = Math.round(S.R.hi); let h = `<rect x="${f1(tx)}" y="${f1(by - H(q.h))}" width="${f1(tw)}" height="${f1(H(q.h))}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>`;
      const nW = Math.max(2, Math.floor(H(q.h) / (u * 1.9))); for(let i = 0; i < nW; i++) for(let j = 0; j < 2; j++) h += rcB(tx + tw * (.18 + j * .4), by - H(q.h) + (i + .28) * H(q.h) / nW, tw * .22, H(q.h) / nW * .44, "#bae6fd"); h += `<path d="M${f1(b.x)} ${f1(by)}H${f1(b.x + b.w * .92)}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/><path d="M${f1(tx + tw)} ${f1(by - H(q.h))}h${f1(u * 1.2)}" stroke="#94a3b8" stroke-width="4"/>`;
      for(let t = 0; t <= Math.min(T, Math.floor(x + 1e-6)); t++){ const yy = by - H(Math.max(0, q.h - 5 * t * t)); h += `<circle cx="${f1(bx)}" cy="${f1(yy - u * .1)}" r="${f1(u * .5)}" fill="#fdba74" opacity=".55"/>`; }
      h += `<circle cx="${f1(bx)}" cy="${f1(by - H(y) - u * .1)}" r="${f1(u * .62)}" fill="#c2410c"/>`; sp.push(rawS("bl", h, { z:1 }));
      for(let t = 0, lt = 1e9; t <= Math.min(T, Math.floor(x + 1e-6)); t++){ const yy = by - H(Math.max(0, q.h - 5 * t * t)), ok = Math.abs(yy - lt) > u * 1.12; if(ok) lt = yy; if(t < T) sp.push(txS("bt" + t, bx + u * 1, yy + u * .25, `${t} s`, { a:"start", cls:"ui", fs:Math.min(u * .84, 15), c:COL.muted, fix:true, z:2, o:ok ? 1 : 0 })); }
      if(F) sp.push(lnS("bll", [bx + u * .9 + (Number.isInteger(r6(x)) ? u * 2 : 0), by - H(y)], [F.x - F.l * 1.02, by - H(y)], "#c2410c", { sw:1.8, dash:"4 4", o:.55, z:1 }));
    },
    fence(sp, b, x, Fs){
      const q = S.q, u = G.u, F = Fs && Fs[0], M = q.L / 2, by = F ? F.B : b.y + b.h - u * 1.4, l = M - x, sy = F ? F.sy : (b.h - u * 3) / M, lw0 = txW(`${vs(M + .5)} m`, Math.min(u * .95, 17)) + u * .6, sx = Math.min(sy, (b.w - lw0 - u) / M), x0 = F ? b.x + lw0 : b.x + (b.w - x * sx) / 2, w = x * sx, h = l * sy, dot = "#a16207"; let s = rcB(x0, by - h, w, h, "#bbf7d0");
      s += `<rect x="${f1(x0)}" y="${f1(by - h)}" width="${f1(Math.max(1, w))}" height="${f1(Math.max(1, h))}" fill="none" stroke="${dot}" stroke-width="3.4" stroke-linejoin="round"/>`; const post = (X, Y) => { s += `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(u * .2)}" fill="#78350f"/>`; }; const nx = Math.max(1, Math.round(x / 2)), ny = Math.max(1, Math.round(l / 2)); for(let i = 0; i <= nx; i++){ post(x0 + w * i / nx, by); post(x0 + w * i / nx, by - h); } for(let j = 0; j <= ny; j++){ post(x0, by - h * j / ny); post(x0 + w, by - h * j / ny); }
      sp.push(rawS("fc", s, { z:1 })); const ts = Math.min(u * .95, 17); sp.push(txS("fw", x0 + w / 2, by + u * 1.25, `${vs(x, 1)} m`, { fs:ts, c:COL.ink, fix:true, z:3, cnt:true }), txS("fl", x0 - u * .5, by - h / 2 + u * .35, `${vs(l, 1)} m`, { a:"end", fs:ts, c:"#0f766e", fix:true, z:3, cnt:true }));
      if(w > u * 3.4 && h > u * 1.6) sp.push(txS("fa", x0 + w / 2, by - h / 2 + u * .36, `${vs(x * l, 1)} m²`, { fs:Math.min(u * 1.1, w * .8 / txW(`${vs(x * l, 1)} m²`, 1)), c:"#166534", fix:true, halo:false, z:3, cnt:true }));
      if(F && l > .3) sp.push(lnS("fdl", [x0 + w + u * .4, by - h], [F.x - F.l * 1.02, by - h], "#0f766e", { sw:1.8, dash:"4 4", o:.6, z:1 }));
    },
    cube(sp, b, x){
      const u = G.u, s0 = Math.min(b.w * .62, (b.h - u * 2.6) * .7) / 4, s = Math.max(.02, x) * s0, d = s * .42, X = b.x + (b.w - 4 * s0 * 1.42) / 2, Y = b.y + b.h - u * 1.9, p = a => a.map(z => f1(z[0]) + " " + f1(z[1])).join("L"); let g = "";
      const n = Math.floor(x + 1e-6); if(n > 1 && Math.abs(x - n) < .02) for(let i = 1; i < n; i++){ const t = s * i / n, z = d * i / n; g += `M${f1(X + t)} ${f1(Y)}V${f1(Y - s)}l${f1(d)} ${f1(-d)}M${f1(X)} ${f1(Y - t)}H${f1(X + s)}l${f1(d)} ${f1(-d)}M${f1(X + z)} ${f1(Y - s - z)}h${f1(s)}v${f1(s)}`; }
      sp.push(rawS("cu", `<path d="M${p([[X, Y], [X + s, Y], [X + s, Y - s], [X, Y - s]])}z" fill="#c7d2fe"/><path d="M${p([[X, Y - s], [X + s, Y - s], [X + s + d, Y - s - d], [X + d, Y - s - d]])}z" fill="#e0e7ff"/><path d="M${p([[X + s, Y], [X + s + d, Y - d], [X + s + d, Y - s - d], [X + s, Y - s]])}z" fill="#a5b4fc"/><path d="${g}" fill="none" stroke="#818cf8" stroke-width="1"/><path d="M${p([[X, Y], [X + s, Y], [X + s, Y - s], [X, Y - s]])}zM${f1(X)} ${f1(Y - s)}l${f1(d)} ${f1(-d)}h${f1(s)}v${f1(s)}l${f1(-d)} ${f1(d)}M${f1(X + s)} ${f1(Y - s)}l${f1(d)} ${f1(-d)}" fill="none" stroke="#3730a3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`, { z:1 }), txS("cut", X + s / 2, Y + u * 1.25, `${vs(x, 1)} cm`, { fs:Math.min(u, 18), c:COL.ink, fix:true, z:3, cnt:true }));
    }
  };
  function storyLive(){
    const L = needLive(), R = S.R, q = S.q, x = L.x, V = R.w.map(w => w.f(x)), un = { candle:["cm left", "cm burned"], ball:["m up", "m fallen", "m/s"], fence:["m long", "m² of space", "m of fence"], cube:["cm of wire", "cm² of card", "cm³ of clay"] }[q.kind], cl = ["cT", "cStep", "cTimes"];
    const say = { candle:() => `${vs(V[0], 1)} + ${vs(V[1], 1)} = ${vs(q.h)}: the whole candle.`, ball:() => `${vs(V[0], 1)} + ${vs(V[1], 1)} = ${vs(q.h)}: what is left and what it has fallen.`, fence:() => Math.abs(x - q.L / 4) < 1e-6 ? `A square: the most room this fence can hold.` : `${vs(x)} + ${vs(V[0])} = ${vs(q.L / 2)}: half of the fence, every time.`, cube:() => x <= 0 ? "No cube yet." : `At an edge of 6 cm, the card and the clay have the same number: 216. After that, the clay wins.` }[q.kind]();
    const good = q.kind === "fence" && Math.abs(x - q.L / 4) < 1e-6, C = q.kind === "fence" ? stepr("L", "fence", `${vs(q.L)} m`, q.L <= 8, q.L >= 60) : q.kind === "candle" ? stepr("h", "tall", `${vs(q.h)} cm`, q.h <= 2 * q.r, q.h >= 30) : q.kind === "ball" ? stepr("h", "let go from", `${vs(q.h)} m`, q.h <= 5, q.h >= 125) : "";
    return `${tiles(V.map((v, i) => tile(un[i], vs(v, v < 10 ? 2 : 1), cl[i])))}${vsay(say, good ? "good" : "")}${C}<div class="ovBtns">${gBtn}</div>${q.kind === "fence" ? met(["Zero Product", TL("stage-5/algebra/zero-product")]) : q.kind === "ball" ? met(["Growing Steps", TL("stage-5/algebra/growing-steps")]) : q.kind === "cube" ? met(["Same Shape, Any Size", TL("stage-5/measurement-space/same-shape-any-size")]) : met(["Start and Step", TL("stage-5/algebra/start-and-step")])}`;
  }

  /* =====================================================================
     TAB 4: rectangles that share one area, and the curve through their corners
     ===================================================================== */
  const CSH = "#0369a1";
  function scShare(sp, k){
    const q = S.q, R = S.R, X = xsOf(q), u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, K = live ? L.k : R.k, c = id === "other" ? T4[R.c.other] : R.c, vf = x => K / x, dots = !!R.c.dots, m$ = R.c.$, yT = v => m$ ? money(v) : sg(v);
    const nv = id === "never" ? rv(k, "never") : 0, Y1 = X.Y * (q.kind === "house" && live ? K / R.k : 1), base = b => { const w = Math.max(60, b.w - u * 5), h = Math.max(60, b.h - u * 5.4), Yv = Y1; return q.kind === "house" ? { x1:X.X, y1:Y1 } : { x1:Yv * w / h, y1:Yv }; };
    const b = boxAt(k), B0 = base(b), far = q.kind === "house" ? 130 : 10 * R.k, t = nv > 0 ? ease(seg(nv, 0, .85)) : 0, win = { x0:0, x1:Math.exp(lerp(Math.log(B0.x1), Math.log(far * 1.08), t)), y0:0, y1:B0.y1 }, F = plotAt(k, win, { l:leftM([win.y1], yT, "s" + (live ? Math.round(K) : "")) + u * .2, top:k === 0 ? 1.7 : 2.2, bot:live ? 3.1 : 3.1 }); G.F = F;
    axB(sp, F, { xs:[1, 2, 5, 10, 20, 50, 100, 200, 500], yf:yT, vg:true }); const ts = Math.min(u * 1.02, 20), fit = (s, w) => Math.min(ts, w / Math.max(1, txW(s, 1, "ui")));
    sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 2.6, c.xt, { cls:"ui", fs:fit(c.xt, F.w), c:COL.line, fix:true, z:2 }), txS("yt", b.x + u * .2, F.y - u * 1, c.yt, { cls:"ui", a:"start", fs:fit(c.yt, F.w), c:COL.line, fix:true, z:2 }));
    const rect = (key, x, o, words, hi, at) => { const P = F.P([x, vf(x)]); if(P[1] < F.y - 2 || P[0] > F.R + 2) return; sp.push(pgS(key, [[F.x, F.B], [P[0], F.B], P, [F.x, P[1]]], { fill:hi ? "rgba(14,165,233,.26)" : "rgba(14,165,233,.09)", c:hi ? CSH : "#7dd3fc", sw:hi ? 2.6 : 1.4, o, z:1 }), dotS(key + "d", P, CSH, u * (hi ? .46 : .34), { o, z:4 })); if(words){ let s = m$ ? money(K) : `${vs(K)}${c.un ? " " + c.un : ""}`; const X0 = at === "r" ? F.X(X.a) : F.x, B1 = at === "t" ? F.Y(vf(X.b)) : F.B, w = P[0] - X0, h = B1 - P[1], fz = z => Math.min(u * 1.25, w * .84 / txW(z, 1), h * .6); if(fz(s) < u * .8 && !m$) s = vs(K); const fs = fz(s); if(fs > Math.max(8.6, u * .66)) sp.push(txS(key + "t", X0 + w / 2, B1 - h / 2 + fs * .34, s, { fs, c:"#075985", fix:true, halo:false, o, z:3, cnt:true })); } };
    const co = (key, x, o, c2, dn) => { const s = `(${vs(x)}, ${m$ ? money(vf(x)) : vs(vf(x), 2)})`, P = F.P([x, vf(x)]), w = txW(s, u); sp.push(txS(key, P[0] + u * .6 + (P[0] + w + u > F.R ? -w - u * 1.2 : 0), P[1] - u * .5, s, { a:"start", fs:u, c:c2 || CSH, o, z:4, pri:6, alts:[{ x:P[0] + u * .6, y:P[1] + u * 1.2 }, { x:P[0] + u * 1, y:P[1] + u * .3 }] })); };
    const cur = (o, a0, b0, ex) => curveS(sp, "hy", F, vf, a0, b0, CSH, Object.assign({ sw:lw() * 1.1, o }, ex || {})), xl = Math.max(vf(F.y1), .001);
    const cIdx = IDX.curve, on = k > cIdx ? 1 : 0;
    if(live){ if(dots){ cur(.28, xl, F.x1, { dash:"3 8" }); for(let i = 1; i <= F.x1; i++) if(vf(i) <= F.y1) sp.push(dotS("hd" + i, F.P([i, vf(i)]), CSH, u * .3, { z:3, o:.7 })); } else cur(1, xl, F.x1); rect("rl", L.x, 1, true, true); sp.push(hdlS("hc", F.P([L.x, vf(L.x)]), "#c2410c")); const s = `(${vs(L.x)}, ${m$ ? money(vf(L.x)) : vs(vf(L.x), 2)})`; const P = F.P([L.x, vf(L.x)]), rt = P[0] + txW(s, u * 1.05) + u * 2 < F.R; sp.push(txS("hct", P[0] + (rt ? u * 1.1 : -u * .3), P[1] - u * (rt ? .4 : 1.3), s, { a:rt ? "start" : "end", fs:u * 1.05, c:"#9a3412", fix:true, z:4, cnt:true })); return; }
    if(k === 0){ rect("r0", X.a, 1, false, true); sp.push(txS("rq", F.X(X.a / 2), F.Y(vf(X.a) / 2) + u * .4, m$ ? money(K) : `${vs(K)}${c.un ? " " + c.un : ""}`, { fs:Math.min(u * 1.2, (F.X(X.a) - F.x) * .8 / txW(m$ ? money(K) : `${vs(K)} ${c.un}`, 1)), c:"#075985", fix:true, halo:false, z:3 })); return; }
    if(id === "one"){ rect("r" + X.a, X.a, seg(e, .1, .6), true, true); co("c1", X.a, seg(e, .5, .9)); return; }
    if(id === "more"){ X.all.forEach((x, i) => { const n = X.all.length, o = x === X.a ? 1 : seg(e, .06 + .8 * i / n, .14 + .8 * i / n), cu = e < 1 && x === X.all[clamp(Math.floor((e - .06) / .8 * n), 0, n - 1)]; if(o > 0) rect("r" + x, x, o, cu || e >= 1 && x === X.a, cu || e >= 1 && x === X.a); }); return; }
    if(id === "same"){ const r = rv(k, "same"); X.all.forEach(x => rect("r" + x, x, 1, r > .4 && (x === X.a || x === X.b), x === X.a || x === X.b, x === X.a ? "t" : "r")); co("c1", X.a, 1); co("c2", X.b, 1); return; }
    if(id === "dbl"){ const r = rv(k, "dbl"), x = lerp(X.a, X.b, ease(r)); rect("rA", X.a, .7, false, false); if(r > 0) rect("rB", x, 1, true, true); else sp.push(lnS("dq", [F.X(X.b), F.B], [F.X(X.b), F.y], COL.unk, { sw:2.4, dash:"7 6", z:2 }), txS("dqt", F.X(X.b) + u * .6, F.Y(vf(X.a)) + u * .4, "?", { a:"start", fs:u * 1.9, c:COL.unk, fix:true, z:4 })); co("c1", X.a, 1); if(r > .9) co("c2", X.b, seg(r, .9, 1)); return; }
    if(id === "curve"){ X.all.forEach(x => { rect("r" + x, x, lerp(1, .5, e), false, false); }); const x1 = lerp(xl, F.x1, ease(seg(e, .1, .95))); if(x1 > xl) cur(dots ? .4 : 1, xl, x1, dots ? { dash:"4 7" } : {}); return; }
    /* after that: the curve is there */
    if(id === "never"){ if(nv <= 0) X.all.forEach(x => sp.push(dotS("r" + x + "d", F.P([x, vf(x)]), CSH, u * .32, { z:4 }))); cur(dots ? .55 : 1, xl, F.x1); if(nv > .85){ const x = far, o = seg(nv, .85, 1), s = `(${vs(x)}, ${m$ ? money(vf(x)) : vs(vf(x), 2)})`; sp.push(dotS("fp", F.P([x, vf(x)]), COL.ans, u * .42, { o, z:4 }), txS("fpt", F.X(x), F.Y(vf(x)) - u * 1, s, { a:"end", fs:u * 1.12, c:COL.ans, fix:true, o, z:4 })); } return; }
    cur(dots ? .4 : 1, xl, F.x1, dots ? { dash:"4 7" } : {}); (id === "rule" ? [X.a, X.b] : X.all).forEach(x => rect("r" + x, x, id === "rule" ? 1 : .55, id === "rule" && rv(k, "rule") > .5, id === "rule", x === X.a ? "t" : "r")); if(id === "rule"){ co("c1", X.a, 1); co("c2", X.b, 1); }
  }
  function scWhich2(sp, k){
    const { w, k:K, v } = S.R, u = G.u, id = idAt(k), live = k === S.step && liveOn(), L = live ? needLive() : null, inv = !!w.inv, big = Math.max(2 * w.x0, w.x1), X1 = big * (inv ? 1.35 : 1.15), Y1 = inv ? Math.max(w.y0, w.y1) * 1.75 : 2.3 * w.y0 * Math.max(1, w.x1 / (2 * w.x0)), yT = z => w.$ ? money(z) : sg(z), F = plotAt(k, { x0:0, x1:X1, y0:0, y1:Y1 }, { l:leftM([Y1], yT, "w") + u * .2, top:2.2, bot:3.1 }); G.F = F;
    axB(sp, F, { xs:[1, 2, 5, 10, 20, 50], yf:yT, vg:true }); const ts = Math.min(u * 1.02, 20), b = boxAt(k); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 2.6, w.xt, { cls:"ui", fs:ts, c:COL.line, fix:true, z:2 }), txS("yt", b.x + u * .2, F.y - u * 1, w.yt, { cls:"ui", a:"start", fs:ts, c:COL.line, fix:true, z:2 }));
    const c = inv ? CSH : CLN, on = IDX.kk, r = k > on ? 1 : k === on ? rv(k, "kk") : 0, pt = (key, x, y, c2, o, words) => { sp.push(dotS(key, F.P([x, y]), c2, u * .46, { o, z:4 })); const s = words || `(${vs(x)}, ${w.$ ? money(y) : vs(y, 2)})`, P = F.P([x, y]), W2 = txW(s, u * 1.05), rt = P[0] + W2 + u < F.R; sp.push(txS(key + "t", P[0] + (rt ? u * .7 : -u * .7), P[1] + (inv ? -u * .5 : rt ? u * 1.1 : -u * .4), s, { a:rt ? "start" : "end", fs:u * 1.05, c:c2, o, fix:true, z:4, cnt:true })); };
    if(r > 0) curveS(sp, "hy", F, v, inv ? K / Y1 : 0, inv ? lerp(K / Y1, X1, ease(r)) : X1 * ease(r), c, { sw:lw() * 1.1, o:w.dots ? .35 : 1, dash:w.dots ? "4 7" : null });
    if(live){ const x = L.x, y = v(x); if(inv) sp.push(pgS("wr", [[F.x, F.B], [F.X(x), F.B], F.P([x, y]), [F.x, F.Y(y)]], { fill:"rgba(14,165,233,.16)", c:CSH, sw:1.8, z:1 })); else sp.push(pgS("wr", [[F.x, F.B], [F.X(x), F.B], F.P([x, y])], { fill:"rgba(20,184,166,.14)", c:CLN, sw:1.8, z:1 })); if(w.dots) for(let i = 1; i <= X1; i++) if(v(i) <= Y1) sp.push(dotS("wd" + i, F.P([i, v(i)]), c, u * .28, { z:3, o:.7 })); sp.push(hdlS("hc", F.P([x, y]), "#c2410c")); const s = `(${vs(x)}, ${w.$ ? money(y) : vs(y, 2)})`, P = F.P([x, y]), rt = P[0] + txW(s, u * 1.05) + u * 2 < F.R; sp.push(txS("hct", P[0] + (rt ? u * 1.1 : -u * .9), P[1] - u * (inv ? .4 : rt ? -1 : .5), s, { a:rt ? "start" : "end", fs:u * 1.05, c:"#9a3412", fix:true, z:4, cnt:true })); return; }
    pt("p0", w.x0, w.y0, COL.ink, 1);
    if(id === "w"){ const t = rv(k, "w"), y = inv ? w.y0 / 2 : 2 * w.y0; if(t <= 0) sp.push(lnS("dq", [F.X(2 * w.x0), F.B], [F.X(2 * w.x0), F.y + u], COL.unk, { sw:2.4, dash:"7 6", z:2 }), txS("dqt", F.X(2 * w.x0) - u * .6, F.y + u * 2.4, "?", { a:"end", fs:u * 1.9, c:COL.unk, fix:true, z:4 })); else { const x = lerp(w.x0, 2 * w.x0, ease(t)), yy = inv ? K / x : K * x; sp.push(dotS("p2", F.P([x, yy]), c, u * .46, { z:4 })); if(t > .9) pt("p3", 2 * w.x0, y, c, seg(t, .9, 1)); } }
    if(atS(k, "w") && k > IDX.w && k <= IDX.kk) pt("p3", 2 * w.x0, inv ? w.y0 / 2 : 2 * w.y0, c, .8);
    if(id === "use"){ const t = rv(k, "use"); sp.push(lnS("ua", [F.X(w.x1), F.B], F.P([w.x1, t > 0 ? w.y1 * clamp(t * 1.8, 0, 1) : w.y1 * .001 + Y1 * .9]), t > 0 ? COL.ans : COL.unk, { sw:2.4, dash:"6 5", z:2 })); if(t <= 0) sp.push(txS("uq", F.X(w.x1) + u * .5, F.y + u * 2.2, "?", { a:"start", fs:u * 1.9, c:COL.unk, fix:true, z:4 })); else { if(t > .5) sp.push(lnS("ub", F.P([w.x1, w.y1]), [lerp(F.X(w.x1), F.x, seg(t, .5, 1)), F.Y(w.y1)], COL.ans, { sw:2.4, dash:"6 5", z:2 })); if(t > .4) pt("pu", w.x1, w.y1, COL.ans, seg(t, .4, .7)); } }
  }
  /* four pairs, and what tests them: a ray from (0, 0) for y ÷ x, a rectangle for x × y */
  function scTest(sp, k){
    const { w, v } = S.R, u = G.u, id = idAt(k), live = k === S.step && liveOn(), L = live ? needLive() : null, inv = w.kd === "inv", mx = Math.max(...w.xs), top = Math.max(...w.xs.map(v), w.gh === "inv" && w.id !== "med" ? v(0) : 0, w.kd === "dir" ? 0 : id === "" ? 0 : 0), X1 = mx * 1.24, Y1 = top * (w.id === "song" ? 2.4 : 1.3), yT = z => w.$ ? money(z) : sg(z), F = plotAt(k, { x0:0, x1:X1, y0:0, y1:Y1 }, { l:leftM([Y1], yT, "t") + u * .2, top:2.2, bot:3.1 }); G.F = F;
    axB(sp, F, { xs:[1, 2, 5, 10, 20, 50], yf:yT, vg:true }); const ts = Math.min(u * 1.02, 20), b = boxAt(k); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 2.6, w.xt, { cls:"ui", fs:ts, c:COL.line, fix:true, z:2 }), txS("yt", b.x + u * .2, F.y - u * 1, w.yt, { cls:"ui", a:"start", fs:ts, c:COL.line, fix:true, z:2 }));
    if(k === 0) return; const c = w.kd === "inv" ? CSH : w.kd === "dir" ? CLN : "#6d28d9", up = v(2 * w.a) > v(w.a), yv = y => w.$ ? money(y) : vs(y, 2);
    const pt = (key, x, y, c2, o, big) => { const P = F.P([x, y]), s = `(${vs(x)}, ${yv(y)})`, W2 = txW(s, u), D = up ? [[u * .6, u * 1.15, "start"], [-u * .6, -u * .45, "end"]] : [[u * .5, -u * .5, "start"], [-u * .4, u * 1.3, "end"]], z = P[0] + W2 + u < F.R ? D[0] : D[1]; sp.push(dotS(key, P, c2, u * (big ? .5 : .4), { o, z:5 })); if(o > .3) sp.push(txS(key + "t", P[0] + z[0], P[1] + z[1], s, { a:z[2], fs:u, c:c2, o, z:4, pri:big ? 9 : 6, alts:D.concat([[0, -u * .9, "middle"], [0, u * 1.6, "middle"]]).filter(q => P[0] + (q[2] === "end" ? q[0] - W2 : q[2] === "middle" ? -W2 / 2 : 0) > F.x + u * .3).map(q => ({ x:P[0] + (q[2] === "middle" ? -W2 / 2 : q[2] === "end" ? q[0] - W2 : q[0]) + (z[2] === "end" ? W2 : 0), y:P[1] + q[1] })) })); };
    const g = id === "is" ? ease(seg(G.e, .05, .7)) : k > IDX.is ? 1 : 0, x0 = inv ? w.k / Y1 : 0;
    if(g > 0){
      if(w.gh && !live){ const o = k > IDX.is ? 1 : seg(G.e, .72, .95), p = w.gh === "dir" ? mx : w.xs[0], K = w.gh === "dir" ? v(p) / p : v(p) * p, f = w.gh === "dir" ? x => K * x : x => K / x; if(o > 0){ curveS(sp, "gh", F, f, w.gh === "dir" ? 0 : K / Y1, X1, COL.unk, { sw:lw() * .7, o:o * .8, dash:"7 6" }); const gx = w.gh === "dir" ? mx * .5 : mx * .9, P = F.P([gx, f(gx)]); sp.push(txS("ght", P[0], P[1] + (w.gh === "dir" ? u * 1.5 : -u * .8), w.gh === "dir" ? "direct" : "inverse", { cls:"ui", a:w.gh === "dir" ? "start" : "middle", fs:u * .95, c:COL.unk, o, z:3, pri:5, alts:[{ x:P[0], y:P[1] - u * 1.2 }, { x:P[0], y:P[1] + u * 2.4 }] })); } }
      curveS(sp, "hy", F, v, x0, lerp(x0, X1, g), c, { sw:lw() * 1.1, o:w.dots ? .4 : 1, dash:w.dots ? "4 7" : null });
    }
    if(live){ const x = L.x, y = v(x), P = F.P([x, y]); sp.push(pgS("wr", [[F.x, F.B], [F.X(x), F.B], P, [F.x, F.Y(y)]], { fill:"rgba(14,165,233,.14)", c:CSH, sw:1.6, z:1 }), lnS("ry", [F.x, F.B], P, CLN, { sw:2.4, z:2 })); w.xs.forEach(z => sp.push(dotS("p" + z, F.P([z, v(z)]), c, u * .32, { z:3, o:.75 }))); sp.push(hdlS("hc", P, "#c2410c")); const s = `(${vs(x)}, ${yv(y)})`, rt = P[0] + txW(s, u * 1.05) + u * 2 < F.R; sp.push(txS("hct", P[0] + (rt ? u * 1.1 : -u * .9), P[1] - u * (up && !rt ? .7 : up ? -.9 : .5), s, { a:rt ? "start" : "end", fs:u * 1.05, c:"#9a3412", fix:true, z:4, cnt:true })); return; }
    const n = w.xs.length, t = rv(k, "test"), d = rv(k, "dbl"), A = w.a;
    if(id === "test" && t > 0) w.xs.forEach((x, i) => { const o = seg(t, i / n * .8, i / n * .8 + .2); if(o <= 0) return; const P = F.P([x, v(x)]); if(inv) sp.push(pgS("tr" + x, [[F.x, F.B], [P[0], F.B], P, [F.x, P[1]]], { fill:"rgba(14,165,233,.10)", c:CSH, sw:1.8, o, z:1 })); else sp.push(lnS("ty" + x, [F.x, F.B], [lerp(F.x, P[0], o), lerp(F.B, P[1], o)], CLN, { sw:2.4, z:1, dash:w.kd === "dir" ? null : "8 5" })); });
    if(id === "dbl"){ const PA = F.P([A, v(A)]), xB = F.X(2 * A); sp.push(lnS("dq", [xB, F.B], [xB, F.y + u], COL.unk, { sw:2, dash:"7 6", z:1 })); if(d > 0) [["dT", 2 * v(A), "twice"], ["dH", v(A) / 2, "half"]].forEach(([key, y, s]) => { if(y > Y1) return; const same = Math.abs(y - v(2 * A)) < 1e-6, Yp = F.Y(y); sp.push(lnS(key, [xB - u * .8, Yp], [xB + u * .8, Yp], same ? COL.ans : COL.unk, { sw:3, o:d, z:3 }), txS(key + "t", xB - u * 1.1, Yp + u * .34, `${s}: ${yv(y)}`, { cls:"ui", a:"end", fs:u * .92, c:same ? COL.ans : "#475569", o:d, z:4, pri:7, alts:[{ x:xB - u * 1.1, y:Yp - u * .7 }, { x:xB - u * 1.1, y:Yp + u * 1.3 }] })); }); }
    w.xs.forEach((x, i) => { const o = id === "pts" ? seg(G.e, i / n * .85, i / n * .85 + .16) : 1; if(o <= 0) return; const hi = id === "dbl" && (x === A || x === 2 * A); pt("p" + x, x, v(x), hi ? COL.ans : c, id === "dbl" && !hi ? .3 : o, hi); });
  }
  function shareCard(){
    const L = needLive(), q = S.q, c = S.R.c, y = L.k / L.x, nice3 = isInt(r6(y * 100)), KU = c.$ ? money(L.k) : `${vs(L.k)}${c.un ? " " + c.un : ""}`, st = q.kind === "house" ? 100 : 1, o = T4[c.other];
    return `${tiles([tile(q.kind === "wave" ? "a second" : c.xn, `${vs(L.x)}${c.xu ? " " + c.xu : ""}`, "cTimes"), tile(q.kind === "wave" ? "apart" : c.yn, c.$ ? money(y) : `${nice3 ? "" : "≈ "}${vs(y)} ${c.yu}`, "cT")])}${vsay(`${vs(L.x)} × ${c.$ ? money(y) : vs(y, nice3 ? 2 : 2)} ${nice3 ? "=" : "≈"} <b>${KU}</b>`)}${stepr("k", c.kn, KU, L.k <= (q.kind === "house" ? 200 : 6), L.k >= (q.kind === "house" ? 3000 : 48))}<div class="ovBtns">${chip("half", 1, "Double " + (q.kind === "wave" ? "them" : "it"), "", L.x * 2 > maxX())}${chip("half", -1, "Halve it", "", (q.kind === "house" && L.x % 2) || L.x / 2 < limX()[0] - 1e-9)}${gBtn}</div>${met(["Same Product", TL("stage-5/measurement-space/same-product")], ["Area model", TL("stage-4/measurement-space/perimeter-area-rectangle")])}`;
  }
  function whichCard(){
    const L = needLive(), { w, k, v } = S.R, y = v(L.x), ex = isInt(r6(y * 100)), eqs = ex ? "=" : "≈", inv = !!w.inv, yv = z => w.$ ? money(z) : vs(z);
    return `${tiles([tile(w.xt, vs(L.x), "cTimes"), tile(w.yt, `${ex ? "" : "≈ "}${yv(y)}`, "cT")])}${vsay(inv ? `${vs(L.x)} × ${yv(y)} ${eqs} <b>${yv(k)}</b>: the product stays the same.` : L.x ? `${yv(y)} ÷ ${vs(L.x)} = <b>${yv(k)}</b>: the quotient stays the same.` : "0 of one gives 0 of the other.")}${vsay(inv ? `The curve never touches the axes.` : `The line goes through (0, 0).`, "ask")}<div class="ovBtns">${gBtn}</div>`;
  }
  function testCard(){
    const L = needLive(), { w, v } = S.R, x = L.x, y = v(x), yv = z => w.$ ? money(z) : near(r6(z)), QQ = x ? q2(y / x) : "none", PP = q2(x * y), kd = w.kd;
    return `${tiles([tile(w.xt, vs(x)), tile(w.yt, yv(y)), tile(`${y_} ÷ ${x_}`, QQ, kd === "dir" ? "cT" : ""), tile(`${x_} × ${y_}`, PP, kd === "inv" ? "cT" : "")])}${vsay(kd === "dir" ? `${y_} ÷ ${x_} is always <b>${vs(w.k)}</b>. ${x_} × ${y_} isn’t.` : kd === "inv" ? `${x_} × ${y_} is always <b>${vs(w.k)}</b>. ${y_} ÷ ${x_} isn’t.` : "Both of them change as you move.")}<div class="ovBtns">${gBtn}</div>`;
  }
  const maxX = () => S.q.tab === 4 && G.F ? Math.floor(G.F.x1) : 26;

  /* ---------------- which scene ---------------- */
  function sceneRaw(k){
    const sp = []; if(!S.q) return sp; if(k > 0) G.rc = null;
    if(S.q.tab === 1) scSame(sp, k); else if(S.q.tab === 2) scStory(sp, k); else if(S.q.tab === 4) (S.q.kind === "which" ? scWhich2 : S.q.kind === "test" ? scTest : scShare)(sp, k);
    return sp;
  }

  /* =====================================================================
     TABS 3 AND 5: the sorting table and the wall, laid over the board
     ===================================================================== */
  const LAY = document.createElement("div"); LAY.className = "lay"; LAY.id = "lay"; $("boardWrap").appendChild(LAY);
  let laySig = "", SO = null, WP = null;
  const allCards = () => DECK.concat(MINE, S.q && S.q.extra ? [S.q.extra] : []), cardBy = id => allCards().find(c => c.id === id);
  /* stage.js calls this each time the board is drawn */
  function onDraw(){
    const on = S.q.tab === 3 || S.q.tab === 5; $("boardWrap").classList.toggle("hasLay", on); LAY.classList.toggle("on", on); if(!on){ laySig = ""; return; }
    const sig = [qKey, G.W | 0, G.H | 0, $("app").dataset.fsz].join("|"); if(sig === laySig) return;
    if(S.q.tab === 3 && (!SO || SO.key !== qKey)) SO = { key:qKey, i:0, done:[], tries:0, clue:0, msg:null }; if(S.q.tab === 5) WP = null;
    laySig = sig; paintLay();
  }
  function paintLay(){ const f = document.activeElement, was = f && f.dataset && f.dataset.lay && LAY.contains(f) ? `[data-lay="${f.dataset.lay}"][data-v="${f.dataset.v}"]` : ""; LAY.innerHTML = S.q.tab === 3 ? sortH() : wallH(); fitLay(); if(S.q.tab === 3) wireDrag(); if(was){ const n = LAY.querySelector(was); if(n) n.focus({ preventScroll:true }); } }
  /* smaller letters until everything is on the table */
  function fitLay(){ LAY.style.setProperty("--z", 1); if(innerWidth <= 980) return; for(let i = 0, z = 1; i < 14; i++){ const bad = S.q.tab === 3 ? [...LAY.querySelectorAll(".bin,.sMsg,.sCard")].some(b => b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 2) || LAY.scrollHeight > LAY.clientHeight + 2 : LAY.querySelector(".wall").scrollHeight > LAY.querySelector(".wall").clientHeight + 1; if(!bad) break; z *= .95; if(z < (S.q.tab === 3 ? .66 : .74)) break; LAY.style.setProperty("--z", z.toFixed(3)); } }
  const pairsT = c => `<table class="pairs"><tr><th>${c.x.n}</th>${c.xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${c.y.n}</th>${c.ys.map(y => `<td>${c.y.$ ? money(y) : vs(y)}</td>`).join("")}</tr></table>`;
  const pill_ = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-lay="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  function sortH(){
    const q = S.q, ids = q.ids, end = SO.i >= ids.length, c = end ? null : cardBy(ids[SO.i]), first = SO.done.filter(d => d.first).length, lvl = q.lvl, clue = lvl === "a" ? Math.max(1, SO.clue) : SO.clue, m = SO.msg;
    const bins = GRPS[lvl].map(g => { const K = GK(g); return `<button type="button" class="bin${SO.glow === g ? " glow" : ""}" data-lay="bin" data-v="${g}" style="--c:${K.c};--b:${K.b}" aria-label="${plain(K.head.replace(/<[^>]+>/g, ""))} stays the same">${kMini(K.mini)}<b>${K.head}</b><small>stays the same</small><span class="in">${SO.done.filter(d => d.g === g).map(d => `<i data-card="${d.id}">${cardBy(d.id).t}</i>`).join("")}</span></button>`; }).join("");
    const card = end ? `<div class="sMsg good" style="font-size:1.1em"><b>All ${ids.length} sorted.</b><span>${first} of ${ids.length} went to the right group first time. Click a card in a group to read it again. What do the cards in one group have in common? What is different?</span></div>`
      : `<div class="sCard" id="sCard"><div class="sH"><b>${c.t}</b><span>${c.sub}</span></div><div class="sB">${NB(c.say)}</div>${clue >= 1 ? `<div style="display:flex;gap:.8em;align-items:center;flex-wrap:wrap">${pairsT(c)}${clue >= 2 ? `<span style="flex:0 0 7.4em">${numsMini(c, { plain:true, line:false })}</span>` : ""}</div>` : `<div class="sX">Along the bottom: <i>${c.x.n}</i>. Up the side: <i>${c.y.n}</i>.</div>`}</div>`;
    const msg = `<div class="sMsg${m ? " " + m.k : ""}" aria-live="polite">${m ? m.h : "<span>What stays the same as you go along? Drag the card to its group.</span>"}</div>`;
    const btns = end ? pill_("more", 1, "Sort more", " go") + pill_("wall", 1, "See the wall") : (clue < 1 ? pill_("clue", 1, "Show the first numbers") : clue < 2 ? pill_("clue", 2, "Show them as points") : "");
    return `<div class="deck">${card}<div class="sSide">${msg}<div class="sBtns">${btns}<span class="sc">${end ? "" : `Card ${SO.i + 1} of ${ids.length}`}</span></div></div></div><div class="bins">${bins}</div>`;
  }
  const good_ = c => `<b>${c.t} ✓</b><span>${NB(c.w)}</span><span>${c.eq}${c.tool ? ` &nbsp; <a href="${c.tool}" target="_blank" rel="noopener">Open the tool</a>` : ""}</span>`;
  const gKind = g => g === "step" ? "start" : g;
  function place(g){
    const q = S.q; if(SO.i >= q.ids.length || SO.busy || curId() !== "live") return; const c = cardBy(q.ids[SO.i]), ok = grpOf(c, q.lvl) === g; SO.glow = null;
    if(ok){
      SO.done.push({ id:c.id, g, first:!SO.tries && !SO.near }); SO.msg = { k:"good", h:good_(c) }; const el = $("sCard"), bin = LAY.querySelector(`[data-lay="bin"][data-v="${g}"]`), go = () => { SO.busy = false; SO.i++; SO.tries = 0; SO.near = false; SO.clue = 0; paintLay(); const n = $("sCard"); if(n && !reduceMotion && !S.noAnim) n.animate([{ opacity:0, transform:"translateY(-14px) scale(.97)" }, { opacity:1, transform:"none" }], { duration:260, easing:"ease-out" }); };
      if(reduceMotion || S.noAnim || !el || !bin || !el.animate){ go(); return; }
      SO.busy = true; const a = el.getBoundingClientRect(), b = bin.getBoundingClientRect(), t0 = el.style.transform || "none"; el.animate([{ transform:t0, opacity:1 }, { transform:`${t0 === "none" ? "" : t0} translate(${(b.left + b.width / 2 - a.left - a.width / 2).toFixed(0)}px,${(b.top + b.height * .72 - a.top - a.height / 2).toFixed(0)}px) scale(.16)`, opacity:.35 }], { duration:430, easing:"cubic-bezier(.4,0,.6,1)", fill:"forwards" }).finished.then(go, go); return;
    }
    /* y ÷ x is a stronger test than the step: the step does stay the same, but there is more to say */
    if(c.k === "every" && g === "start"){ SO.near = true; SO.msg = { k:"near", h:`<b>That is true, and there is more.</b><span>${proofH(c, "start")}. But this one starts at 0, so another group fits it better.</span>` }; }
    else {
      SO.tries++; const K = GK(g); let h = `<b>Look again.</b><span>${proofH(c, gKind(g))}. ${cap(K.long.replace(/^(.*) stays the same$/, "$1"))} does <b>not</b> stay the same.</span>`;
      if(SO.tries >= 2) h += `<span>Try this: ${proofH(c, c.k)}.</span>`; SO.msg = { k:"no", h }; if(SO.tries >= 3) SO.glow = grpOf(c, q.lvl); if(SO.clue < 1) SO.clue = 1;
    }
    paintLay(); const el = $("sCard"); if(el && !reduceMotion && SO.msg.k === "no"){ el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 460); }
  }
  /* the card follows the finger, and the group underneath it lights up */
  function wireDrag(){
    const el = $("sCard"); if(!el) return; let D = null; const bins = () => [...LAY.querySelectorAll(".bin")], over = (x, y) => bins().find(b => { const r = b.getBoundingClientRect(); return x > r.left - 4 && x < r.right + 4 && y > r.top - 4 && y < r.bottom + 4; });
    el.addEventListener("pointerdown", e => { if(SO.busy || curId() !== "live") return; const r = el.getBoundingClientRect(); D = { x:e.clientX, y:e.clientY, s:1, r }; try { el.setPointerCapture(e.pointerId); } catch(x){} el.classList.add("drag"); e.preventDefault(); });
    el.addEventListener("pointermove", e => { if(!D) return; const dx = e.clientX - D.x, dy = e.clientY - D.y, z = 1 - .32 * seg(Math.hypot(dx, dy), 20, 160); el.style.transformOrigin = `${(D.x - D.r.left).toFixed(0)}px ${(D.y - D.r.top).toFixed(0)}px`; el.style.transform = `translate(${dx.toFixed(0)}px,${dy.toFixed(0)}px) scale(${z.toFixed(3)})`; const b = over(e.clientX, e.clientY); bins().forEach(o => o.classList.toggle("over", o === b)); });
    const up = e => { if(!D) return; D = null; el.classList.remove("drag"); const b = e.type === "pointerup" ? over(e.clientX, e.clientY) : null; bins().forEach(o => o.classList.remove("over")); if(b){ const right = grpOf(cardBy(S.q.ids[SO.i]), S.q.lvl) === b.dataset.v; if(!right) el.style.transform = ""; place(b.dataset.v); return; } if(!reduceMotion && el.style.transform) el.animate([{ transform:el.style.transform }, { transform:"none" }], { duration:220, easing:"ease-out" }); el.style.transform = ""; };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }

  function wallH(){
    const mine = S.set.view === "mine", rows = mine ? STRANDS : SUBS, P = mine ? MINE : DECK, cov = S.cover;
    const head = `<tr><th class="s"></th>${KINDS.map(k => { const K = GK(k.id); return `<th style="--c:${K.c}">${cov ? `<svg viewBox="0 0 100 66"></svg>?<small>what stays the same?</small>` : `${kMini(k.id)}${K.name}<small>${K.head} stays the same</small>`}</th>`; }).join("")}</tr>`;
    const body = rows.map(s => `<tr><td class="s">${s}</td>${KINDS.map(k => { const K = GK(k.id); return `<td style="--c:${K.c};--b:${K.b}">${P.filter(c => c.sub === s && c.k === k.id).map(c => `<button type="button" class="wt${WP === c.id ? " on" : ""}" data-lay="open" data-v="${c.id}">${c.t}</button>`).join("")}</td>`; }).join("")}</tr>`).join("");
    const bar = `<div class="wBar">${pill_("view", "sub", "Other subjects", mine ? "" : " on")}${pill_("view", "mine", "Our own tools", mine ? " on" : "")}${pill_("cover", 1, cov ? "Show the headings" : "Cover the headings")}<span class="grow"></span><span class="wPr">To print:</span>${[["science", "Science"], ["geography", "Geography"], ["ask", "Any faculty"]].map(p => `<a class="ovChip" href="subject-cards.html#${p[0]}" target="_blank" rel="noopener">${p[1]}</a>`).join("")}</div>`;
    return bar + `<div class="wall"><table>${head}${body}</table></div>` + (WP ? wPopH(cardBy(WP)) : "");
  }
  function wPopH(c){
    const K = GK(c.k), P = S.set.view === "mine" ? MINE : DECK, same = P.filter(z => z.k === c.k), j = same.indexOf(c), nx = same[(j + 1) % same.length];
    return `<div class="wDim" data-lay="shut" data-v="1"></div><div class="wPop" role="dialog" aria-label="${esc(c.t)}" style="--c:${K.c};--b:${K.b}"><button type="button" class="x" data-lay="shut" data-v="1" aria-label="Close">&times;</button><div class="k">${c.sub}${S.cover ? "" : ` · ${K.name}`}</div><h3>${c.t}</h3><p>${NB(c.say)}</p><div class="fx"><div>${pairsT(c)}</div>${numsMini(c)}</div>${S.cover ? `<p class="same">What stays the same?</p><div class="ovBtns">${pill_("cover", 1, "Show the answer", " go")}</div>` : `<p class="same">${NB(c.w)}<br>${proofH(c, c.k)}<br>${c.eq}</p>`}<div class="ovBtns">${pill_("open", nx.id, `Same graph: ${nx.t}`)}${c.tool ? `<a class="ovChip go" style="text-decoration:none" href="${c.tool}" target="_blank" rel="noopener">Open the tool</a>` : ""}</div></div>`;
  }
  LAY.addEventListener("click", e => {
    const i = e.target.closest("i[data-card]"); if(i && S.q.tab === 3){ SO.msg = { k:"good", h:good_(cardBy(i.dataset.card)) }; paintLay(); e.stopPropagation(); return; }
    const b = e.target.closest("[data-lay]"); if(!b || b.disabled) return; const v = b.dataset.v; e.stopPropagation(); closeOwn();
    const act = b.dataset.lay; if(act === "bin"){ const bn = v; place(bn); const n = LAY.querySelector(`[data-lay="bin"][data-v="${bn}"]`); if(n && e.detail === 0) n.focus(); }
    else if(act === "clue"){ SO.clue = +v; paintLay(); } else if(act === "more") newQ(); else if(act === "wall") setMode(5);
    else if(act === "view"){ S.set.view = v; delete urlKeep.view; save(); WP = null; paintLay(); } else if(act === "cover"){ S.cover = !S.cover; paintLay(); } else if(act === "open"){ WP = v; paintLay(); const x = LAY.querySelector(".wPop .x"); if(x && e.detail === 0) x.focus(); } else if(act === "shut"){ const was = WP; WP = null; paintLay(); const t = LAY.querySelector(`[data-lay="open"][data-v="${was}"]`); if(t && e.detail === 0) t.focus(); }
  });
  LAY.addEventListener("pointerdown", e => e.stopPropagation());
  HOOK.on("keydown", e => { if(e.key === "Escape" && WP && S.q.tab === 5){ e.stopPropagation(); e.preventDefault(); WP = null; paintLay(); } }, true);

  /* =====================================================================
     EXPLORE: what is on the live step, the hands on the board, the buttons
     ===================================================================== */
  const COES = 0;
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    if(q.tab === 1){ const r = R.r; return S.live = { x:R.at, c:r.c || 0, m:r.m || 0, k:r.k || 0, i:0, top:top1(r, R.X) }; }
    if(q.tab === 2) return S.live = { x:r6(R.hi * (q.kind === "fence" ? .3 : q.kind === "cube" ? .75 : 1 / 3)) };
    if(q.tab === 4) return S.live = q.kind === "which" ? { x:R.w.x0, k:R.k } : q.kind === "test" ? { x:R.w.a } : { x:xsOf(q).a, k:R.k };
    return S.live = {};
  }
  const rnd1 = (v, s) => r6(Math.round(v / s) * s);
  /* how far along the marker can go */
  function limX(){
    const q = S.q, L = needLive(), R = S.R; if(q.tab === 1) return [0, L.m < 0 ? Math.min(R.X, Math.floor(L.c / -L.m * 2) / 2) : R.X, .5]; if(q.tab === 2) return [0, R.hi, R.st || R.hi / 20];
    const F = G.F, k = L.k, W = q.kind === "which"; if(q.kind === "test"){ const w = R.w, st = w.dots ? 1 : .5; return [w.kd === "inv" ? Math.max(st, Math.ceil(w.k / F.y1 / st) * st) : w.id === "med" ? 1 : 0, Math.floor(Math.min(F.x1, w.id === "candle" ? 10 : 99) / st) * st, st]; } if(W){ const w = R.w, st = w.dots ? 1 : w.x0 >= 20 ? 5 : .5; return [w.inv ? Math.max(st, Math.ceil(k / F.y1 / st) * st) : 0, Math.floor((w.inv ? F.x1 : Math.min(F.x1, F.y1 / k)) / st) * st, st]; }
    const st = q.kind === "house" ? 1 : .5; return [Math.max(st, Math.ceil(k / F.y1 / st - 1e-9) * st), Math.floor(Math.min(F.x1, 60) / st) * st, st];
  }
  const setX = v => { const [a, b, s] = limX(); needLive().x = r6(clamp(rnd1(v, s), a, b)); };
  function fAt(p){ if(S.q.tab !== 2) return G.F; return (G.Fs || []).find(F => p[0] > F.x - G.u && p[0] < F.R + G.u && p[1] > F.y - G.u && p[1] < F.B + G.u * 2.6) || null; }
  const inF = (p, F) => F && p[0] > F.x - G.u && p[0] < F.R + G.u * 1.4 && p[1] > F.y - G.u && p[1] < F.B + G.u * 3.4;
  function handDown(p){
    if(!liveOn() || S.q.tab === 3 || S.q.tab === 5) return false; const F = fAt(p); if(!inF(p, F)) return false; const L = needLive();
    if(S.q.tab === 4){ const h = hitHandle(p), P = F.P([L.x, S.q.kind !== "which" && S.q.kind !== "test" ? L.k / L.x : S.R.v(L.x)]); S.drag = { F, d:h ? p[0] - P[0] : 0 }; if(!h) handMove(p); return true; }
    const at = F.X(L.x), nr = Math.abs(p[0] - at) < 40; S.drag = { F, d:nr ? p[0] - at : 0 }; if(!nr) handMove(p); return true;
  }
  function handMove(p){ const D = S.drag; if(D && D.F) setX(D.F.ix(p[0] - D.d)); }
  function handUp(){}
  const handOver = p => liveOn() && S.q.tab !== 3 && S.q.tab !== 5 && inF(p, fAt(p)) ? "grab" : "";
  function addIdea(){
    const a = $("idX"), b = $("idY"); if(!a) return; const x = a.value.trim(), y = b.value.trim(); if(!x || !y){ (x ? b : a).focus(); return; }
    S.ideas = (S.ideas || []).filter(s => s[0] !== x || s[1] !== y).concat([[x, y]]).slice(-4); S.ideaSel = S.ideas.length - 1; REST.clear(); draw(); const n = $("idX"); if(n) n.focus({ preventScroll:true });
  }
  $("bOv").addEventListener("keydown", e => { if(e.target.tagName === "INPUT"){ e.stopPropagation(); if(e.key === "Enter"){ e.preventDefault(); addIdea(); } else if(e.key === "Escape") e.target.blur(); } });
  function onAct(act, v){
    if(act === "idea"){ addIdea(); return; } if(act === "ideasel"){ S.ideaSel = S.ideaSel === +v ? null : +v; REST.clear(); draw(); return; }
    if(!liveOn()) return; const L = needLive(), q = S.q, R = S.R, d = +v;
    if(act === "grapher"){ toGrapher(); return; }
    if(q.tab === 1){
      if(act === "pick"){ L.i = v === "o" ? "o" : +v; if(L.i === "o" && S.ideaSel == null) S.ideaSel = S.ideas.length - 1; draw(); return; }
      const to = {}; if(act === "m") to.m = clamp(Math.round(L.m) + (L.m < 0 ? -d : d), L.m < 0 ? -5 : 1, L.m < 0 ? -1 : 9); if(act === "c"){ if(R.r.t === "mul" && R.r.a < 1){ const A = [16, 32, 64], i = A.indexOf(Math.round(L.c)); to.c = A[clamp(i + d, 0, 2)]; } else to.c = clamp(Math.round(L.c) + d, R.r.t === "mul" ? 1 : L.m < 0 ? 6 : 0, R.r.t === "mul" ? 6 : 30); } if(act === "k"){ const A = [1, 4, 9, 16], i = A.indexOf(Math.round(L.k)); to.k = A[clamp(i + d, 0, 3)]; }
      const r = relL(Object.assign({}, L, to)); to.top = Math.max(top1(r, R.X), 4); if(r.t === "add" && r.m < 0) to.x = Math.min(L.x, Math.floor(r.c / -r.m * 2) / 2); goLive(to, 480); return;
    }
    if(q.tab === 2){
      if(act === "L") q.L = clamp(q.L + 4 * d, 8, 60); if(act === "h") q.h = q.kind === "ball" ? (A => A[clamp(A.indexOf(q.h) + d, 0, 4)])([5, 20, 45, 80, 125]) : clamp(q.h + q.r * d, 2 * q.r, 30);
      S.R = derive(q); REST.clear(); L.x = Math.min(L.x, S.R.hi); draw(); return;
    }
    if(q.tab === 4){
      if(act === "k"){ const H = q.kind === "house"; let k = L.k; if(H) k = clamp(k + 120 * d, 120, 3000); else { const A = [6, 8, 12, 18, 24, 30, 36, 48]; k = A[clamp(A.findIndex(z => z >= L.k) + d, 0, A.length - 1)]; } goLive({ k, x:clamp(L.x, Math.max(1, Math.ceil(k / G.F.y1 * 2) / 2), 26) }, 520); return; }
      if(act === "half"){ const [a, b] = limX(), x = d > 0 ? L.x * 2 : L.x / 2; if(x > a - 1e-9 && x < b + 1e-9) goLive({ x }, 620); return; }
    }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn() || S.q.tab === 3 || S.q.tab === 5) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; setX(needLive().x + d * limX()[2]); draw(); return true;
  }
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(), n4 = v => +(+v).toPrecision(8), tb = (f, n) => ({ tb:{ f:String(f), s:"1", n, m:"++" } }), E = (s, i, o) => ["e", s, i, 0, o || {}], q1 = (X, Y) => ({ x:X * .46, y:Y * .46, a:X * .62, b:Y * .62, q:0 }); let rows, w;
    const eqs = r => r.t === "add" ? `y = ${r.m ? `${r.m === 1 ? "" : r.m === -1 ? "-" : n4(r.m)}x` : ""}${r.c ? ` ${r.m ? (r.c < 0 ? "- " : "+ ") : ""}${n4(r.m ? Math.abs(r.c) : r.c)}` : ""}` : r.t === "quad" ? `y = ${r.k === 1 ? "" : n4(r.k)}x^2` : `y = ${n4(r.c)}*${n4(r.a)}^x`;
    if(q.tab === 1){ const r = relL(L); rows = [E(eqs(r), 3, tb(0, 7))]; w = q1(S.R.X * 1.1, L.top * 1.05); }
    else if(q.tab === 2){ const M = q.L / 2; rows = { candle:() => [eqs(ADD(q.h, -q.r)), eqs(ADD(0, q.r))], ball:() => [`y = ${q.h} - 5x^2`, "y = 5x^2", "y = 10x"], fence:() => [`y = ${M} - x`, `y = x(${M} - x)`, `y = ${q.L}`], cube:() => ["y = 12x", "y = 6x^2", "y = x^3"] }[q.kind]().map((s, i) => E(s, [3, 1, 4][i])); w = q1(S.R.hi * 1.1, Math.max(...S.R.w.map(z => Math.max(z.f(0), z.f(S.R.hi), z.f(S.R.hi / 2)))) * 1.08); }
    else if(q.kind === "test"){ const z = S.R.w; rows = [E(z.kd === "dir" ? `y = ${z.k}x` : z.kd === "inv" ? `y = ${z.k}/x` : z.gr, 3)]; w = q1(G.F.x1, G.F.y1); }
    else { const W = q.kind === "which", inv = !W || S.R.w.inv; rows = [E(inv ? `y = ${n4(L.k)}/x` : `y = ${n4(L.k)}x`, 3)]; w = q1(G.F.x1, G.F.y1); }
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  const minis = ids => `<svg class="qFig" viewBox="0 0 ${ids.length * 112} 70" role="img" aria-label="Small graphs of the relationships" style="width:min(${ids.length * 118}px,96%)">${ids.map((id, i) => `<g transform="translate(${i * 112 + 6} 2)">${kMini(id).replace(/<svg[^>]*>|<\/svg>/g, "")}</g>`).join("")}</svg>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R; if(q.tab === 1) return { t:"What could it be?", s:"One graph, no labels", slot:"This graph has lost its labels. What could it be about?", fig:cardFig(460, 236, 13), note:"Think of your other subjects, not only maths." + lvlH() };
    if(q.tab === 2) return { t:R.t, s:R.s, slot:R.say, fig:cardFig(460, q.kind === "candle" || q.kind === "ball" ? 230 : 200, 13), note:"One story, more than one graph. It depends on what you measure." + lvlH() };
    if(q.tab === 3){ const g = GRPS[q.lvl]; return { t:"Sort the stories", s:S.set.k3 === "mix" ? "From every subject" : S.set.k3 === "tools" ? "From our own tools" : S.set.k3, slot:"What stays the same?", fig:minis(g.map(x => gKind(x))), note:`${q.ids.length} stories and ${g.length} groups. ${q.lvl === "a" ? "Each card has its first numbers." : "You can ask for the numbers if you need them."}` + lvlH() }; }
    if(q.tab === 4){ if(q.kind === "test") return { t:R.w.t, s:R.w.s, slot:R.w.say, note:"Direct, inverse or neither?" + lvlH() }; if(q.kind === "which") return { t:R.w.t, s:R.w.s, slot:R.w.say, note:R.w.f(vs(R.w.x1)) + lvlH() }; return { t:R.c.t, s:R.c.s, slot:R.c.say(R.k), fig:cardFig(460, 236, 13), note:"What happens to one when the other gets bigger?" + lvlH() }; }
    return { t:"The wall", s:"The same five graphs, everywhere", slot:"Five relationships. Where else do you use them?", fig:minis(KINDS.map(k => k.id)), note:"Seven subjects from school, and the tools on this site." };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ADD(){ return ADD; },
      get BAR(){ return BAR; },
      get BL(){ return BL; },
      get BY(){ return BY; },
      get CC(){ return CC; },
      get CLN(){ return CLN; },
      get CODE(){ return CODE; },
      get COES(){ return COES; },
      get COL(){ return COL; },
      get CS(){ return CS; },
      get CSH(){ return CSH; },
      get CV2(){ return CV2; },
      get C_(){ return C_; },
      get DECK(){ return DECK; },
      get DEFQ(){ return DEFQ; },
      get EQ(){ return EQ; },
      get EQK(){ return EQK; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRA(){ return FRA; },
      get G(){ return G; },
      get GK(){ return GK; },
      get GR(){ return GR; },
      get GRPS(){ return GRPS; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOW(){ return HOW; },
      get IDX(){ return IDX; },
      get KD(){ return KD; },
      get KINDS(){ return KINDS; },
      get KOF(){ return KOF; },
      get LAY(){ return LAY; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get M4(){ return M4; },
      get M5(){ return M5; },
      get MC(){ return MC; },
      get MINE(){ return MINE; },
      get MINUS(){ return MINUS; },
      get MUL(){ return MUL; },
      get M_(){ return M_; },
      get N5(){ return N5; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ODDF(){ return ODDF; },
      get OVS(){ return OVS; },
      get PIC(){ return PIC; },
      get PIC2(){ return PIC2; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get P_(){ return P_; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get R_(){ return R_; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHP(){ return SHP; },
      get SO(){ return SO; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get STRANDS(){ return STRANDS; },
      get SUBS(){ return SUBS; },
      get T1(){ return T1; },
      get T2(){ return T2; },
      get T4(){ return T4; },
      get T4N(){ return T4N; },
      get T4NL(){ return T4NL; },
      get T4W(){ return T4W; },
      get T5(){ return T5; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TMS(){ return TMS; },
      get TW(){ return TW; },
      get T_(){ return T_; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WP(){ return WP; },
      get X1(){ return X1; },
      get X4(){ return X4; },
      get YG(){ return YG; },
      get YN(){ return YN; },
      get absR(){ return absR; },
      get addIdea(){ return addIdea; },
      get allCards(){ return allCards; },
      get alongF(){ return alongF; },
      get apx(){ return apx; },
      get apxW(){ return apxW; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axB(){ return axB; },
      get axWhy(){ return axWhy; },
      get axesS(){ return axesS; },
      get barH(){ return barH; },
      get bare(){ return bare; },
      get barsS(){ return barsS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get cardBy(){ return cardBy; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellsOf(){ return cellsOf; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get crossN(){ return crossN; },
      get curId(){ return curId; },
      get curveOf(){ return curveOf; },
      get curveS(){ return curveS; },
      get cv_(){ return cv_; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dealQ(){ return dealQ; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eq1H(){ return eq1H; },
      get eq1T(){ return eq1T; },
      get eqGH(){ return eqGH; },
      get eqGT(){ return eqGT; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exCard(){ return exCard; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fAt(){ return fAt; },
      get fitLay(){ return fitLay; },
      get fraOf(){ return fraOf; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gH(){ return gH; },
      get gKind(){ return gKind; },
      get gT(){ return gT; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get good_(){ return good_; },
      get grows(){ return grows; },
      get grpOf(){ return grpOf; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiOf(){ return hiOf; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get ideaCard(){ return ideaCard; },
      get ideaOK(){ return ideaOK; },
      get inF(){ return inF; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kE(){ return kE; },
      get kF(){ return kF; },
      get kMini(){ return kMini; },
      get kX(){ return kX; },
      get kY(){ return kY; },
      get k_(){ return k_; },
      get kindBy(){ return kindBy; },
      get kindsT(){ return kindsT; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get laySig(){ return laySig; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limX(){ return limX; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get low(){ return low; },
      get low1(){ return low1; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get many(){ return many; },
      get maxX(){ return maxX; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get minis(){ return minis; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mulW(){ return mulW; },
      get nTicks(){ return nTicks; },
      get near(){ return near; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nice(){ return nice; },
      get numV(){ return numV; },
      get numsMini(){ return numsMini; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get paintLay(){ return paintLay; },
      get pairsT(){ return pairsT; },
      get partW(){ return partW; },
      get pctOf(){ return pctOf; },
      get pgS(){ return pgS; },
      get picOf(){ return picOf; },
      get pick(){ return pick; },
      get pillAt(){ return pillAt; },
      get pillS(){ return pillS; },
      get pill_(){ return pill_; },
      get pl(){ return pl; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plotC(){ return plotC; },
      get plotF(){ return plotF; },
      get powH(){ return powH; },
      get powT(){ return powT; },
      get proofH(){ return proofH; },
      get q2(){ return q2; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcB(){ return rcB; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get relL(){ return relL; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rnd1(){ return rnd1; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scSame(){ return scSame; },
      get scShare(){ return scShare; },
      get scStory(){ return scStory; },
      get scTest(){ return scTest; },
      get scWhich2(){ return scWhich2; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setX(){ return setX; },
      get sg(){ return sg; },
      get sgDp(){ return sgDp; },
      get shareCard(){ return shareCard; },
      get shp(){ return shp; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get sortH(){ return sortH; },
      get stI(){ return stI; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stepsSame(){ return stepsSame; },
      get stepsShare(){ return stepsShare; },
      get stepsSort(){ return stepsSort; },
      get stepsStory(){ return stepsStory; },
      get stepsTest(){ return stepsTest; },
      get stepsWall(){ return stepsWall; },
      get stepsWhich(){ return stepsWhich; },
      get stopLive(){ return stopLive; },
      get storyCard(){ return storyCard; },
      get storyLive(){ return storyLive; },
      get sumMark(){ return sumMark; },
      get tabX(){ return tabX; },
      get testCard(){ return testCard; },
      get thenM(){ return thenM; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get told(){ return told; },
      get top1(){ return top1; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitX(){ return unitX; },
      get val1(){ return val1; },
      get valG(){ return valG; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wPopH(){ return wPopH; },
      get wake(){ return wake; },
      get wallH(){ return wallH; },
      get whatSame(){ return whatSame; },
      get whichCard(){ return whichCard; },
      get whichOf(){ return whichOf; },
      get wireDrag(){ return wireDrag; },
      get wordsAt(){ return wordsAt; },
      get x_(){ return x_; },
      get xsOf(){ return xsOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);
ENG.ol = (function(HOOK){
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
     THE TOOL: its units, levels, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const LVN = { a:"Getting started", b:"Core", c:"Going further" }, LVL = () => S.set.lvl;
  const STORE = "mmt.oneLineTwoUnits.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Make the graph", 2:"Read it both ways", 3:"Off the edge", 4:"Does it start at zero?", 5:"Swap the axes" };
  const SET0 = { tab:1, lvl:"b", k1:"mix", u:"mix", k4:"mix", hand:true, est:true };

  /* ---------------- units ----------------
     n the name (more than one), one the name of a single one, s the symbol, when there is one */
  const U = (n, one, s) => ({ n, one, s:s || "" });
  const UN = {
    mile:U("miles", "mile"), km:U("kilometres", "kilometre", "km"), inch:U("inches", "inch"), cm:U("centimetres", "centimetre", "cm"), hand:U("hands", "hand"), foot:U("feet", "foot"), m:U("metres", "metre", "m"),
    cup:U("cups", "cup"), mL:U("millilitres", "millilitre", "mL"), tbsp:U("tablespoons", "tablespoon"), gal:U("US gallons", "US gallon"), L:U("litres", "litre", "L"),
    kg:U("kilograms", "kilogram", "kg"), lb:U("pounds", "pound"), acre:U("acres", "acre"), ha:U("hectares", "hectare", "ha"),
    ms:U("metres per second", "metre per second", "m/s"), kmh:U("kilometres per hour", "kilometre per hour", "km/h"), knot:U("knots", "knot"), psi:U("psi", "psi", "psi"), kPa:U("kilopascals", "kilopascal", "kPa"),
    C:U("degrees Celsius", "degree Celsius", "°C"), F:U("degrees Fahrenheit", "degree Fahrenheit", "°F"), K:U("kelvins", "kelvin", "K")
  };
  const NBS = "\u00a0";
  /* an amount with its unit; it never breaks across lines */
  const uv = (u, v, dp) => `${vs(v, dp)}${NBS}${(u.s || (Math.abs(v) === 1 ? u.one : u.n)).replace(/ /g, NBS)}`;
  const uS = u => u.s || u.n;                                  /* on the board, where there is little room */
  const axT = u => cap(u.n) + (u.s && u.s !== u.n ? ` (${u.s})` : "");

  /* ---------------- pairs of units: every one goes through (0, 0) ----------------
     f the one fact [a, b]; ex true when it is exact (the others are rounded, and say "about"); q what is measured; cmp the words for a unit that is less and one that is more
     gx, gy the scale [numbers every, small squares every]; Y the top of the graph (the right-hand end is always 10 times the fact)
     go what to read from a to b, ret from b back to a: [number, sentence]; off numbers past the edge: { v, base, mult, say }, two a number made of pieces */
  const PAIRS = [
    { id:"cup", lv:"a", a:UN.cup, b:UN.mL, t:"In the kitchen", s:"Volume", ex:true, f:[1, 250], q:"volume", none:"nothing in the jug", cmp:["smaller", "bigger"], gx:[1, 1], gy:[500, 100], Y:2500,
      go:[[6, "A soup needs 6 cups of stock."], [3, "A recipe needs 3 cups of milk."]], ret:[[2000, "You have 2 litres of milk: that is 2000 mL."], [1500, "A bottle holds 1500 mL."]], off:[{ v:60, base:6, mult:10, say:"A school fair makes 60 cups of lemonade." }], two:[14, [10, 4]] },
    { id:"inch", lv:"a", a:UN.inch, b:UN.cm, t:"On the ruler", s:"Length", f:[2, 5], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[2, 1], gy:[10, 5], Y:50,
      go:[[12, "An old ruler is 12 inches long."], [16, "A pizza is 16 inches across."]], ret:[[45, "A shelf is 45 cm deep."], [35, "A box is 35 cm wide."]], off:[{ v:60, base:6, mult:10, say:"A roll of tape is 60 inches long." }], two:[32, [20, 12]] },
    { id:"hand", lv:"a", a:UN.hand, b:UN.cm, t:"How tall is the horse?", s:"Length", f:[2, 20], q:"height", none:"no height at all", cmp:["shorter", "longer"], gx:[2, 1], gy:[20, 10], Y:200, whole:true,
      go:[[15, "A horse is 15 hands high."], [17, "A Clydesdale is 17 hands high."]], ret:[[120, "A pony is 120 cm high."], [130, "A pony is 130 cm high."]] },
    { id:"tbsp", lv:"a", a:UN.tbsp, b:UN.mL, t:"In the kitchen", s:"Volume", ex:true, f:[1, 20], q:"volume", none:"nothing in the jug", cmp:["smaller", "bigger"], gx:[1, 1], gy:[20, 10], Y:200, note:"An Australian tablespoon is 20 mL. In most other countries it is 15 mL.",
      go:[[4, "A cake needs 4 tablespoons of oil."], [6, "A curry needs 6 tablespoons of stock."]], ret:[[140, "A small tin holds 140 mL of coconut milk."], [160, "A glass holds 160 mL."]], off:[{ v:50, base:5, mult:10, say:"A camp kitchen uses 50 tablespoons of oil." }], two:[13, [10, 3]] },
    { id:"mile", lv:"b", a:UN.mile, b:UN.km, t:"A road trip in the USA", s:"Distance", f:[5, 8], q:"distance", none:"no distance at all", cmp:["shorter", "longer"], gx:[10, 2], gy:[10, 2], Y:80,
      go:[[30, "A sign says it is 30 miles to the next town."], [35, "A sign says 35 miles to the lake."]], ret:[[42, "A marathon is about 42 km."], [70, "You have driven 70 km."]], off:[{ v:300, base:30, mult:10, say:"The next city is 300 miles away." }, { v:400, base:40, mult:10, say:"The coast is 400 miles away." }], two:[130, [50, 50, 30]] },
    { id:"kg", lv:"b", a:UN.kg, b:UN.lb, t:"How heavy is it?", s:"Mass", f:[5, 11], q:"mass", none:"no mass at all", cmp:["lighter", "heavier"], gx:[10, 2], gy:[20, 5], Y:120,
      go:[[20, "A bag of dog food has a mass of 20 kg."], [30, "A dog has a mass of 30 kg."]], ret:[[50, "Many airlines in the USA have a limit of 50 pounds for a bag."], [80, "A crate is marked 80 pounds."]], off:[{ v:500, base:50, mult:10, say:"A horse has a mass of 500 kg." }], two:[120, [50, 50, 20]] },
    { id:"foot", lv:"b", a:UN.foot, b:UN.m, t:"Feet and metres", s:"Length", f:[10, 3], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[20, 5], gy:[5, 1], Y:30,
      go:[[60, "A yacht is 60 feet long."], [40, "A bus is 40 feet long."]], ret:[[25, "A pool is 25 m long."], [15, "A shed is 15 m long."]], off:[{ v:30000, base:30, mult:1000, say:"A plane is flying at 30 000 feet." }], two:[130, [100, 30]] },
    { id:"acre", lv:"b", a:UN.acre, b:UN.ha, t:"On the farm", s:"Area", f:[5, 2], q:"area", none:"no land at all", cmp:["smaller", "bigger"], gx:[10, 2], gy:[5, 1], Y:20,
      go:[[30, "A horse property is 30 acres."], [40, "An orchard is 40 acres."]], ret:[[14, "A vineyard is 14 hectares."], [6, "A paddock is 6 hectares."]], off:[{ v:400, base:40, mult:10, say:"An old map says a farm is 400 acres." }], two:[80, [50, 30]] },
    { id:"speed", lv:"b", a:UN.ms, b:UN.kmh, t:"How fast is that?", s:"Speed", ex:true, f:[5, 18], q:"speed", none:"standing still", cmp:["slower", "faster"], gx:[10, 2], gy:[20, 5], Y:180,
      go:[[10, "A very fast sprinter runs at about 10 m/s."], [30, "A bird dives at 30 m/s."]], ret:[[60, "The speed limit is 60 km/h."], [100, "The speed limit is 100 km/h."]], off:[{ v:250, base:25, mult:10, say:"A passenger plane flies at about 250 m/s." }], two:[80, [50, 30]] },
    { id:"screen", lv:"c", a:UN.inch, b:UN.cm, t:"Inches and centimetres", s:"Length", ex:true, f:[10, 25.4], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[10, 2], gy:[50, 10], Y:260,
      go:[[55, "A TV screen is 55 inches from corner to corner."], [32, "A monitor is 32 inches from corner to corner."]], ret:[[180, "A surfboard is 180 cm long."], [204, "A door is 204 cm high."]], off:[{ v:4000, base:40, mult:100, say:"A string of lights is 4000 inches long." }], two:[120, [100, 20]] },
    { id:"knot", lv:"c", a:UN.knot, b:UN.kmh, t:"Wind at sea", s:"Speed", f:[10, 18.5], q:"speed", none:"no wind at all", cmp:["slower", "faster"], gx:[10, 2], gy:[20, 5], Y:200,
      go:[[34, "A gale is a wind of 34 knots or more."], [26, "A strong wind warning starts at 26 knots."]], ret:[[100, "The wind gusts to 100 km/h."], [80, "The wind gusts to 80 km/h."]], off:[{ v:480, base:48, mult:10, say:"A plane is flying at 480 knots." }], two:[130, [100, 30]] },
    { id:"gallon", lv:"c", a:UN.gal, b:UN.L, t:"Filling up in the USA", s:"Volume", f:[5, 19], q:"volume", none:"an empty tank", cmp:["smaller", "bigger"], gx:[10, 2], gy:[20, 5], Y:200,
      go:[[14, "A car’s tank holds 14 US gallons."], [26, "A truck’s tank holds 26 US gallons."]], ret:[[100, "A fish tank holds 100 L."], [50, "A car’s tank holds 50 L."]], off:[{ v:300, base:30, mult:10, say:"A rainwater tank holds 300 US gallons." }], two:[65, [50, 15]] },
    { id:"tyre", lv:"c", a:UN.psi, b:UN.kPa, t:"At the tyre pump", s:"Pressure", f:[10, 69], q:"pressure", none:"no pressure at all", cmp:["less", "more"], gx:[10, 2], gy:[100, 20], Y:700,
      go:[[33, "The gauge on a tyre pump says 33 psi."], [65, "A bike tyre is pumped up to 65 psi."]], ret:[[250, "A sticker on the car says 250 kPa."], [300, "A scooter tyre needs 300 kPa."]], off:[{ v:3000, base:30, mult:100, say:"A diver’s tank is filled to 3000 psi." }], two:[130, [100, 30]] }
  ];
  const pairBy = id => PAIRS.find(p => p.id === id);

  /* ---------------- pairs that don't start at zero ---------------- */
  const ZERO = {
    temp:{ id:"temp", a:UN.C, b:UN.F, m:rat(9, 5), c:32, Xw:[0, 50], Y:140, gx:[10, 5], gy:[20, 10], t:"°C and °F", s:"Temperature", ex:true, freeze:"Water freezes at 0 °C, and that is 32 °F.", oth:"kelvin", othT:"°C and kelvins", othW:"0 °C is about 273 K, so the zeros don’t line up there either.",
      v:[[20, 200, "An oven is set to 200 °C.", "A nice spring day is 20 °C."], [10, 100, "Water boils at 100 °C.", "A cool morning is 10 °C."]] },
    kelvin:{ id:"kelvin", a:UN.C, b:UN.K, m:rat(1, 1), c:273, Xw:[0, 50], Y:400, gx:[10, 5], gy:[50, 10], t:"°C and kelvins", s:"Temperature", ex:false, freeze:"Scientists use kelvins. Water freezes at 0 °C, and that is about 273 K.", oth:"temp", othT:"°C and °F", othW:"0 °C is 32 °F, so the zeros don’t line up there either.",
      v:[[20, 200, "An oven is set to 200 °C.", "A nice spring day is 20 °C."], [10, 100, "Water boils at 100 °C.", "A cool morning is 10 °C."]] }
  };

  /* ---------------- equations to draw: y = kx ---------------- */
  const EQK = { a:[[2, 1], [3, 1], [5, 1], [4, 1]], b:[[5, 2], [3, 2], [1, 2], [6, 5], [5, 1], [12, 1]], c:[[3, 4], [2, 3], [18, 5], [8, 5], [5, 4], [2, 5]] };

  /* ---------------- a scale for any graph: numbers every M, small squares every m ---------------- */
  const NICE = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6];
  const lead = M => +String(M).replace(/[0.]/g, "")[0], small = M => r6(M / (lead(M) === 2 ? 4 : 5));
  function gridOf(top, n){ const M = NICE.find(z => top / z <= (n || 8) + 1e-9) || 1e6; return [M, small(M)]; }
  const upTo = (v, M) => r6(Math.ceil(v / M - 1e-9) * M);

  /* ---------------- questions ---------------- */
  const DEFQ = {
    1:() => ({ tab:1, kind:"fact", id:"mile", lvl:LVL() }), 2:() => ({ tab:2, kind:"pair", id:"mile", i:0, j:0, lvl:LVL() }), 3:() => ({ tab:3, kind:"pair", id:"mile", i:0, lvl:LVL() }),
    4:() => ({ tab:4, kind:"temp", i:0, lvl:LVL() }), 5:() => ({ tab:5, kind:"pair", id:"mile", lvl:LVL() })
  };
  [1, 2, 3, 5].forEach(t => { const f = DEFQ[t]; DEFQ[t] = () => { const q = f(), P = S.set.u !== "mix" && pairBy(S.set.u); q.id = P && (t !== 3 || P.off) ? P.id : { a:"cup", b:"mile", c:t === 2 ? "knot" : "gallon" }[LVL()]; return q; }; });
  let lastIds = [];
  function makeQ(t, set){
    const lvl = set.lvl, m = (k, l) => k === "mix" ? pick(l) : k;
    if(t === 4) return { tab:4, kind:m(set.k4, ["temp", "temp", "kelvin"]), i:rnd(0, 1), lvl };
    if(t === 1 && m(set.k1, ["fact", "fact", "eq"]) === "eq") return { tab:1, kind:"eq", k:pick(EQK[lvl]), lvl };
    let L = PAIRS.filter(p => (set.u === "mix" ? p.lv === lvl : p.id === set.u) && (t !== 3 || p.off)); if(!L.length) L = PAIRS.filter(p => p.lv === lvl && p.off);
    const F = L.filter(p => !lastIds.includes(p.id)), P = pick(F.length ? F : L); lastIds = [P.id].concat(lastIds).slice(0, L.length > 2 ? 2 : 1);
    return { tab:t, kind:t === 1 ? "fact" : "pair", id:P.id, i:rnd(0, 1), j:rnd(0, 1), lvl };
  }
  /* the name of one of them: dollars → dollar, inches → inch */
  const one1 = n => n === "feet" ? "foot" : /(ch|sh|x|ss)es$/i.test(n) ? n.slice(0, -2) : /[^s]s$/i.test(n) ? n.slice(0, -1) : n;
  /* a pair the class typed: a scale is made for it */
  function ownPair(o){
    const [A, B] = o.f, X = r6(10 * A), y1 = r6(10 * B), gx = gridOf(X), gy = gridOf(y1);
    return { id:"own", a:U(o.a, one1(o.a)), b:U(o.b, one1(o.b)), t:"Your own", s:`${cap(o.a)} and ${o.b}`, f:o.f, ex:true, own:true, q:"amount", none:"nothing at all", cmp:["worth less", "worth more"], gx, gy, Y:upTo(y1, gy[0]),
      go:[[r6(6 * A), ""], [r6(4 * A), ""]], ret:[[r6(7 * B), ""], [r6(3 * B), ""]], off:[{ v:r6(60 * A), base:r6(6 * A), mult:10, say:"" }], two:[r6(13 * A), [r6(10 * A), r6(3 * A)]] };
  }
  /* everything a question needs that can be worked out from it */
  function derive(q){
    if(q.kind === "eq"){ const k = rat(q.k[0], q.k[1]), X = k.d === 3 || k.d === 4 ? 12 : 10, y1 = r6(k.v * X), gy = gridOf(y1), Y = upTo(y1, gy[0]); return { eq:true, k, kv:k.v, X, Y, gx:[k.d === 3 || k.d === 4 ? 2 : 1, k.d === 3 || k.d === 4 ? 1 : 1], gy, far:[X, y1] }; }
    if(q.tab === 4){ if(q.kind === "own4" || q.o){ const o = q.o, X = 50, y1 = o.c + o.m * X, gy = gridOf(y1, 7); return { z:true, P:{ id:"own4", a:U(o.a, one1(o.a)), b:U(o.b, one1(o.b)), own:true, ex:true, t:"Your own", s:`${cap(o.a)} and ${o.b}` }, m:rat(o.m, 1), c:o.c, X, Y:upTo(y1, gy[0]), gx:[10, 5], gy, v:20, v2:200, say:"", say0:"" }; }
      const Z = ZERO[q.kind], v = Z.v[q.i || 0]; return { z:true, P:Z, m:Z.m, c:Z.c, X:Z.Xw[1], Y:Z.Y, gx:Z.gx, gy:Z.gy, v:v[0], v2:v[1], say:v[2], say0:v[3] }; }
    const P = q.own ? ownPair(q.o) : pairBy(q.id), k = rat(P.f[1], P.f[0]), X = r6(10 * P.f[0]), R = { P, k, kv:P.f[1] / P.f[0], X, Y:P.Y, gx:P.gx, gy:P.gy, far:[X, r6(10 * P.f[1])] };
    if(q.tab === 2) Object.assign(R, { go:P.go[q.i || 0], ret:P.ret[q.j || 0] }); if(q.tab === 3) Object.assign(R, { off:P.off[(q.i || 0) % P.off.length], two:P.two }); return R;
  }
  function okQ(){ return { ok:true }; }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0, lvl:0 }));
  function outcomeOf(q){
    return ["MA5-RAT-P-01", q.kind === "eq" ? "Path: graph equations representing direct variation" : q.tab === 4 ? "Path: linear conversion graphs, and which ones are direct variation" : q.tab === 1 ? "Path: make a linear conversion graph, and graph direct variation" : "Path: use linear conversion graphs to convert from one unit to another", true];
  }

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


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


  /* ================= relate/plane.js: the number plane, 1 unit the same length both ways (shared by the Linear and Non-linear series) =================
     After util.js, stage.js and graph.js.
       winOf(points, o)          a window that holds the points and, when it can, zero.  o = { pad, zero:false, min:[w, h], side:[w, W] room at the left and right for a name w pixels wide on a board W wide }
       planeF(box, win)          a plot (graph.js) whose window is widened to fill the box, so a square is square; F.s = pixels for 1
       planeMix(A, B, e)         between two of them
       planeS(sp, F, o)          the grid, the axes, their numbers and names.  o = { key, o, min smallest step, uneq the two axes may have different scales, axes:false, nums:false, chips }
       ptS(sp, key, F, p, o)     a point and its name, the words on the side given by o.off.  o = { n, h words, c, r, gap, off:[x, y], fs, o, pri, z }
       triS(sp, key, F, p, q, o) across from p, then up to q: the right-angled triangle.  o = { ax, ay words, c, fill, sw, fs, o, pri, mark:false, t 0 to 1 draws it }
       intS(sp, key, F, p, q, o) the interval from p to q
       chipS(sp, key, F, i, v, words, c, o)  something marked on an axis · axAt(F) where the axes are · rayEnd(F, p, m, dir) a line as far as the edge
       snapP(F, px, g)           the point of the grid nearest a place on the board
       ringS(sp, key, F, c, r, col, o)  a circle, only the part of it that is on the plane */
  function winOf(P, o){
    o = o || {}; const pad = o.pad == null ? 1.5 : o.pad, xs = P.map(p => p[0]), ys = P.map(p => p[1]), mn = o.min || [6, 5];
    const ax = a => { let lo = Math.min(...a), hi = Math.max(...a); if(o.zero !== false){ const l0 = Math.min(lo, 0), h0 = Math.max(hi, 0); if(h0 - l0 <= Math.max(13, 2.2 * (hi - lo))){ lo = l0; hi = h0; } } return [lo - pad, hi + pad]; };
    const X = ax(xs), Y = ax(ys), side = o.side ? (() => { const r = X[1] - X[0] - 2 * pad, bw = o.side[1]; return clamp(o.side[0] * r / Math.max(bw * .3, bw - 2 * o.side[0]), pad, 3.4) - pad; })() : 0, g = (a, m) => { const d = m - (a[1] - a[0]); if(d > 0){ a[0] -= d / 2; a[1] += d / 2; } }; X[0] -= side; X[1] += side; g(X, mn[0]); g(Y, mn[1]);
    return { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] };
  }
  function planeF(box, w){
    const s = Math.min(box.w / (w.x1 - w.x0), box.h / (w.y1 - w.y0)), ex = box.w / s - (w.x1 - w.x0), ey = box.h / s - (w.y1 - w.y0), ax = w.ax == null ? .5 : w.ax, ay = w.ay == null ? .5 : w.ay;
    const F = plotF(box, { x0:w.x0 - ex * ax, x1:w.x1 + ex * (1 - ax), y0:w.y0 - ey * ay, y1:w.y1 + ey * (1 - ay) }); F.s = F.sx; return F;
  }
  const planeMix = (A, B, e) => { const F = mixF(A, B, e); F.s = F.sx; return F; };
  /* where the axes are drawn: at 0, or along the edge when 0 is off the plane */
  function axAt(F, fs){
    const u = G.u; fs = fs || clamp(u * .8, 10.5, 21); const wide = Math.max(...[F.x0, F.x1, F.y0, F.y1].map(v => txW(vs(Math.round(v)), fs))) + fs * .75;
    return { fs, wide, ay:clamp(F.Y(0), F.y + fs * .5, F.B - fs * 1.5), ax:clamp(F.X(0), F.x + wide + u * .1, F.R - fs * .5) };
  }
  function planeS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", { fs, wide, ax, ay } = axAt(F, o.fs), op = o.o == null ? 1 : o.o, s = F.sx, L = STEPL.filter(z => z >= (o.min == null ? 1 : o.min) - 1e-9), gOf = s => L.find(z => z * s >= 12.5) || L[L.length - 1], g = gOf(s);
    /* the two axes may have different scales (uneq): then each has its own steps. With one scale they always share them */
    const nOf = (s, g) => L.find(z => z >= g && z * s >= Math.max(wide, fs * 1.75)) || g, n = nOf(s, g), sy = F.sy, uq = o.uneq && Math.abs(sy / s - 1) > 1e-6, gy = uq ? gOf(sy) : g, ny = uq ? nOf(sy, gy) : n, inX = F.y0 < 0 && F.y1 > 0, inY = F.x0 < 0 && F.x1 > 0;
    const z = u * .24; let m = "", M = "", h = "";
    ticks(F.x0, F.x1, g).forEach(x => { const d = `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; if(g > 1 || Math.abs(x / 5 - Math.round(x / 5)) > 1e-6 || s > 26) m += d; else M += d; });
    ticks(F.y0, F.y1, gy).forEach(y => { const d = `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(gy > 1 || Math.abs(y / 5 - Math.round(y / 5)) > 1e-6 || sy > 26) m += d; else M += d; });
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="${o.paper || "#fff"}"/><path d="${m}" stroke="${o.grid || COL.grid}" stroke-width="1" fill="none"/>${M ? `<path d="${M}" stroke="#cbd5e1" stroke-width="1" fill="none"/>` : ""}<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/>`;
    if(o.axes !== false){
      const hd = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22;
      h += `<path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${f1(clamp(u * .11, 1.6, 2.6))}" fill="none"/>` + hd(F.R - i, ay, 1, 0) + hd(ax, F.y + i, 0, -1) + (inY ? hd(F.x + i, ay, -1, 0) : "") + (inX ? hd(ax, F.B - i, 0, 1) : "");
    }
    /* names keep off the axes when they can (lines: see declutter in stage.js) */
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:o.axes === false ? null : [{ x1:F.x, y1:ay, x2:F.R, y2:ay }, { x1:ax, y1:F.y, x2:ax, y2:F.B }] }));
    if(o.axes === false) return;
    if(o.nums !== false){
      const list = [], num = (x, y, a, t) => list.push({ x, y, a, h:t, halo:true }), e = u * .75;
      ticks(F.x0, F.x1, n).forEach(x => { const p = F.X(x); if(Math.abs(x) > 1e-9 && p > F.x + e && p < F.R - e * 1.5) num(p, ay + fs * 1.18, "middle", vs(x)); });
      ticks(F.y0, F.y1, ny).forEach(y => { const p = F.Y(y); if(Math.abs(y) > 1e-9 && p > F.y + e * 1.3 && p < F.B - e * .7) num(ax - u * .34, p + fs * .35, "end", vs(y)); });
      if(inX && inY) num(ax - u * .3, ay + fs * 1.18, "end", "0");
      sp.push({ t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    }
    if(o.names !== false) sp.push(txS("axx" + key, F.R - u * .62, ay - u * .5, "x", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }), txS("axy" + key, ax + u * .62, F.y + u * .95, "y", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }));
  }
  /* the places round a point for its name, the side away from the picture first */
  const DIR8 = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]].map(d => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; });
  function roundP(P, w, fs, r, off){
    const l = Math.hypot(off[0], off[1]) || 1, a = [off[0] / l, off[1] / l], g0 = r + fs * .24;
    /* the second time round is one row further out: only for a place where every near one is taken */
    return [0, 1].flatMap(k => DIR8.map(d => { const g = g0 + k * fs * 1.1; return { x:P[0] + d[0] * (Math.abs(d[0]) > .9 ? 1 : Math.abs(d[0]) > .1 ? 1.2 : 0) * g + Math.sign(Math.abs(d[0]) > .1 ? d[0] : 0) * w / 2, y:P[1] + d[1] * (Math.abs(d[1]) > .9 ? 1 : 1.2) * (g + fs * .42) + fs * .34, pen:(1 - d[0] * a[0] - d[1] * a[1]) * 5 + k * 30 }; })).sort((p, q) => p.pen - q.pen);
  }
  function ptS(sp, key, F, p, o){
    o = o || {}; const u = G.u, P = F.P(p), r = o.r || u * .34, fs = o.fs || u * 1.02, op = o.o == null ? 1 : o.o, h = o.h != null ? o.h : o.n;
    sp.push(dotS(key, P, o.c || COL.ink, r, { z:o.z || 4, o:op }));
    if(h){ const C = roundP(P, txW(h, fs, o.cls), fs, r + (o.gap || 0), o.off || [0, -1]), t = Object.assign({ fs, c:o.c || COL.ink, o:op * (o.lo == null ? 1 : o.lo), pri:o.pri || 7, alts:C.slice(1), z:4 }, o.cls ? { cls:o.cls } : {}); sp.push(txS(key + "t", C[0].x, C[0].y, h, t)); }
  }
  const intS = (sp, key, F, p, q, o) => sp.push(plS(key, [F.P(p), F.P(q)], (o && o.c) || COL.line, Object.assign({ sw:Math.max(3.6, G.u * .24), z:2 }, o || {})));
  function triS(sp, key, F, p, q, o){
    o = o || {}; const u = G.u, A = F.P(p), B = F.P(q), C = F.P([q[0], p[1]]), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .98, sw = o.sw || Math.max(2.6, u * .17), w = Math.abs(C[0] - A[0]), h = Math.abs(C[1] - B[1]), oy = C[1] >= B[1] ? 1 : -1, ox = C[0] >= A[0] ? 1 : -1, pri = o.pri || 6, m = Math.min(u * .58, w * .26, h * .26), t = o.t == null ? 1 : o.t, tx = clamp(t / .5, 0, 1), ty = clamp((t - .46) / .46, 0, 1), fx = t < 1 ? { fi:[0, .01] } : {}, lo = (a, b) => op * (t < 1 ? seg(t, a, b) : 1);
    if(o.fill !== false && w > 1 && h > 1) sp.push(Object.assign(pgS(key + "f", [A, C, B], { fill:o.fillc || (c === COL.step ? COL.stepF : c + "20"), o:lo(.85, 1), z:1 }), fx));
    if(w > .5 && tx > 0) sp.push(lnS(key + "x", A, lerp2(A, C, tx), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:Math.min(A[0], C[0]), x1:Math.max(A[0], C[0]), y0:C[1] - 3, y1:C[1] + 3 } }, fx))); if(h > .5 && ty > 0) sp.push(lnS(key + "y", C, lerp2(C, B, ty), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:C[0] - 3, x1:C[0] + 3, y0:Math.min(C[1], B[1]), y1:Math.max(C[1], B[1]) } }, fx)));
    if(o.mark !== false && m > 3) sp.push(plS(key + "m", [[C[0] - ox * m, C[1]], [C[0] - ox * m, C[1] - oy * m], [C[0], C[1] - oy * m]], c, Object.assign({ sw:1.8, o:lo(.85, 1), z:2, soft:true }, fx)));
    if(o.ax && w > 1){ const x = (A[0] + C[0]) / 2, y0 = C[1] + fs * .34, y = t => y0 + oy * fs * t; sp.push(txS(key + "a", x, y(.78), o.ax, { ...fx, fs, c, o:lo(.34, .5), pri, alts:[{ x, y:y(-.78), pen:4 }, { x, y:y(1.75), pen:3 }, { x:x - ox * w * .25, y:y(.78), pen:3 }, { x:x + ox * w * .25, y:y(.78), pen:3 }, { x, y:y(-1.7), pen:7 }] })); }
    if(o.ay && h > 1){ const W = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34, x = t => C[0] + ox * (W / 2 + fs * t); sp.push(txS(key + "b", x(.42), y, o.ay, { ...fx, fs, c, o:lo(.8, .95), pri, alts:[{ x:x(.42), y:y - fs * 1.1, pen:2 }, { x:x(.42), y:y + fs * 1.1, pen:2 }, { x:C[0] - ox * (W / 2 + fs * .42), y, pen:4 }, { x:x(1.3), y, pen:3 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + oy * fs * 1.1, pen:6 }, { x:x(.42), y:y - fs * 2.2, pen:5 }, { x:x(.42), y:y + fs * 2.2, pen:5 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y - fs * 2.2, pen:7 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + fs * 2.2, pen:7 }, { x:C[0], y:B[1] - oy * fs * .9 + fs * .34, pen:8 }] })); }
  }
  /* something marked on an axis, on a small coloured label: i = 0 the x-axis, 1 the y-axis; opp = on the other side from the numbers; away = which way to step (1 right or down, -1) */
  function chipS(sp, key, F, i, v, tx, c, o){
    o = o || {}; const u = G.u, { ax, ay, fs } = axAt(F), f = fs * 1.06, w = txW(tx, f), P = i ? F.Y(v) : F.X(v);
    if(v === 0){ const z = (F.zero || (F.zero = {})), k = tx + c; if(z[k] && z[k] !== key) return; z[k] = key; }   // both are the origin: one mark is enough
    /* beside the other axis, or where another mark is already, it steps to one side */
    const near = Math.abs(P - (i ? ay : ax)) < u * .9, n = o.away || (o.opp ? -1 : 1), st = i ? u * .7 : w / 2 + u * .32, X = i ? ax + (o.opp ? 1 : -1) * (u * .46 + w / 2) : P, Y = i ? P + f * .35 : o.opp ? ay - u * .52 : ay + fs * 1.2, used = F.used || (F.used = {});
    const at = (near ? [n, -n, 2 * n, -2 * n] : [0, n, -n, 2 * n]).map(z => ({ x:i ? X : X + z * st, y:i ? Y + z * st : Y })).concat([{ x:i ? 2 * ax - X : X, y:i ? Y : o.opp ? ay + fs * 1.2 : ay - u * .52 }]), bx = p => ({ x0:p.x - w / 2 - f * .3, x1:p.x + w / 2 + f * .3, y0:p.y - f * .95, y1:p.y + f * .3 }), c0 = at.find(p => !Object.keys(used).some(q => q !== key && hitB(used[q], bx(p)))) || at[0]; used[key] = bx(c0);
    sp.push(txS(key, c0.x, c0.y, tx, Object.assign({ fs:f, c:"#fff", bg:c, own:true, fix:true, z:4 }, o.s || {})));
  }
  /* the end of a line of gradient m from p, going right (dir 1) or left, at the edge of the plane */
  function rayEnd(F, p, m, dir, pad){
    pad = (pad == null ? G.u * .5 : pad) / F.s; const x = dir > 0 ? F.x1 - pad : F.x0 + pad; let t = Math.abs(x - p[0]); const dy = m * dir, lim = dy > 0 ? F.y1 - pad - p[1] : p[1] - F.y0 - pad; if(Math.abs(dy) > 1e-9) t = Math.min(t, lim / Math.abs(dy)); return [p[0] + dir * t, p[1] + dy * t];
  }
  /* a circle, only the part of it that is on the plane: c the centre, r in units */
  function ringS(sp, key, F, c, r, col, o){
    const N = 180; let h = "", on = false; for(let i = 0; i <= N; i++){ const a = i / N * 2 * Math.PI, x = F.X(c[0] + r * Math.cos(a)), y = F.Y(c[1] + r * Math.sin(a)), z = x > F.x + 2 && x < F.R - 2 && y > F.y + 2 && y < F.B - 2; if(z) h += `${on ? "L" : "M"}${f1(x)} ${f1(y)}`; on = z; }
    if(h) sp.push(rawS(key, `<path d="${h}" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="7 6"/>`, Object.assign({ z:1 }, o || {})));
  }
  const snapP = (F, p, g) => { g = g || 1; return [r6(Math.round(F.ix(p[0]) / g) * g), r6(Math.round(F.iy(p[1]) / g) * g)]; };


  /* ================= relate/lines.js: straight lines, their equations and their steps (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js and plane.js.
     A line is { m, c } for y = mx + c, or { k } for the upright line x = k. m, c and k are fractions from rat().
       LN(m, c) · UP(k) · yOf(L, x) · toR(v) a number as a fraction · sameL(A, B)
       eqH(L, o) its equation as HTML, eqT(L, o) the same for the board.  o = { col: start blue and step orange, flip: c + mx, y:"F", x:"C" }
       subH(L, x) the equation with a number put in for x: 2 × 3 + 1
       readL("y = 2x − 3") → { L } or { err }   also y = 5 − 2x, y = 2/3 x + 1, x = 4, x + y = 10
       clipL(F, L, pad) its two ends on the plot (board points) · lineS(sp, key, F, L, c, o) draws it.  o = { t: how much, from: the x it grows from, x1: the x it stops at, sw, dash, o }
       eqLabS(sp, key, F, L, words, c, o) its equation beside it · stairS(sp, key, F, L, x0, n, o) n steps from x0: across dx, then up.  o = { dx, t, ax, ay words, all: a label on every step }
       crossOf(A, B) where two lines meet, or null */
  const toR = v => typeof v === "object" ? v : rat(v, 1);
  const LN = (m, c) => ({ m:toR(m), c:toR(c) }), UP = k => ({ k:toR(k) });
  const yOf = (L, x) => r6(L.m.v * x + L.c.v), eqR = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
  const sameL = (A, B) => A.k || B.k ? eqR(A.k, B.k) : eqR(A.m, B.m) && eqR(A.c, B.c);
  const numH = r => r.d === 1 || r.d > 12 || asDec(r) ? decS(Math.abs(r.v)) : FR(vs(Math.abs(r.n)), vs(r.d)), numT = r => ratT(absR(r));
  /* the parts of an equation, written for the board or as HTML */
  function eqParts(L, o, W){
    o = o || {}; const X = W.v(o.x || "x"), Y = W.v(o.y || "y"), st = s => o.col ? W.start(s) : s, sp = s => o.col ? W.step(s) : s, eq = o.eq || " = ";
    if(L.k) return X + eq + st((L.k.n < 0 ? MINUS : "") + W.n(L.k)); const m = L.m, c = L.c, neg = m.n < 0, a = absR(m), mx = (s => a.v === 1 ? s + X : sp(W.n(a)) + X);
    if(m.n === 0) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c));
    const M1 = a.v === 1 ? (o.col && neg ? W.step(MINUS) : neg ? MINUS : "") + X : (o.col ? W.step((neg ? MINUS : "") + W.n(a)) : (neg ? MINUS : "") + W.n(a)) + X;
    if(c.n === 0) return Y + eq + M1;
    if(o.flip) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c)) + ` ${neg ? MINUS : "+"} ` + mx("");
    return Y + eq + M1 + (o.col ? W.start(` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`) : ` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`);
  }
  const WH = { v:t => LV(t), n:numH, start:s => `<span class="cStart">${s}</span>`, step:s => `<span class="cStep">${s}</span>` }, WT = { v:t => `~${t}~`, n:numT, start:s => `[b]${s}[/]`, step:s => `[o]${s}[/]` };
  const eqH = (L, o) => `<span class="nw eqn">${eqParts(L, o, WH)}</span>`, eqT = (L, o) => eqParts(L, o, WT);
  const subH = (L, x, o) => { const v = vs(x), t = x < 0 ? `(${v})` : v, m = L.m, c = L.c; return `<span class="nw">${m.n === 0 ? "" : `${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n < 0 && x < 0 ? t : Math.abs(m.v) === 1 ? v : t}`}${c.n === 0 ? "" : ` ${c.n < 0 ? MINUS : "+"} ${numH(c)}`}</span>`; };
  /* an equation typed by hand: both sides are turned into a·x + b·y + c */
  function readL(t){
    const bad = { err:"Type an equation such as y = 2x − 3." }; let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·*]/g, "").replace(/÷/g, "/").replace(/\s+/g, "").replace(/½/g, "1/2").replace(/¼/g, "1/4").replace(/¾/g, "3/4").replace(/⅓/g, "1/3").replace(/⅔/g, "2/3");
    if(!/[=]/.test(s)) s = "y=" + s; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    const side = z => { const T = z.replace(/\(([^()]*)\)/g, "$1").match(/[+-]?[^+-]+/g); if(!T || T.join("") !== z.replace(/[()]/g, "")) return null; const r = [0, 0, 0]; for(const q of T){ const m = q.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d+))?([xy]?)(?:\/(\d+))?$/); if(!m || (!m[2] && !m[4]) || m[2] === "." || (m[3] && !m[2])) return null; const den = (m[3] ? +m[3] : 1) * (m[5] ? +m[5] : 1); if(!den) return null; r[m[4] === "x" ? 0 : m[4] === "y" ? 1 : 2] += (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1) / den; } return r; };
    const A = side(two[0]), B = side(two[1]); if(!A || !B) return /[a-wz]|\^|²/.test(s) ? { err:"Use x and y only, with no powers." } : bad; const a = A[0] - B[0], b = A[1] - B[1], c = A[2] - B[2], fx = v => { for(let d = 1; d <= 60; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return rat(Math.round(v * d), d); return rat(r6(v), 1); };
    if(Math.abs(b) < 1e-12) return Math.abs(a) < 1e-12 ? bad : { L:{ k:fx(-c / a) } }; return { L:{ m:fx(-a / b), c:fx(-c / b) } };
  }
  function clipL(F, L, pad){
    const p = pad == null ? 4 : pad, x0 = F.x + p, x1 = F.R - p, y0 = F.y + p, y1 = F.B - p;
    if(L.k){ const X = F.X(L.k.v); return X < x0 || X > x1 ? null : [[X, y1], [X, y0]]; }
    const A = [F.X(F.x0), F.Y(L.m.v * F.x0 + L.c.v)], B = [F.X(F.x1), F.Y(L.m.v * F.x1 + L.c.v)], dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1;
    for(const [d, q, lo, hi] of [[dx, A[0], x0, x1], [dy, A[1], y0, y1]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); if(a >= b) return null; }
    return [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]];
  }
  function lineS(sp, key, F, L, c, o){
    o = o || {}; const E = clipL(F, L, o.pad); if(!E) return null; let [p, q] = E; if(o.x1 != null && F.X(o.x1) < Math.max(p[0], q[0])){ const z = F.P([o.x1, yOf(L, o.x1)]); if(q[0] >= p[0]) q = z; else p = z; } const t = o.t == null ? 1 : o.t; if(t <= 0) return E;
    if(t < 1){ const x = o.from == null ? 0 : o.from, m = L.k ? [F.X(L.k.v), F.Y(x)] : F.P([x, L.m.v * x + L.c.v]), g = L.k ? 1 : 0, z = clamp((m[g] - p[g]) / ((q[g] - p[g]) || 1), 0, 1), M = lerp2(p, q, z); p = lerp2(M, p, t); q = lerp2(M, q, t); }
    sp.push(Object.assign(plS(key, [p, q], c || COL.teal, { sw:o.sw || Math.max(3.4, G.u * .23), z:o.z || 2, dash:o.dash, o:o.o == null ? 1 : o.o, soft:o.soft }), t < 1 ? { fi:[0, .01] } : {})); return E;
  }
  /* the words beside a line: near one of its ends first, then further along, on either side of it */
  function eqLabS(sp, key, F, L, h, c, o){
    o = o || {}; const E = clipL(F, L, o.pad == null ? 4 : o.pad); if(!E) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(h, fs), d = dist(E[0], E[1]) || 1, v = [(E[1][0] - E[0][0]) / d, (E[1][1] - E[0][1]) / d], n = [v[1], -v[0]], at = o.at || [.93, .84, .74, .1, .2, .62, .32, .5], C = [];
    at.forEach((z, i) => [1, -1].forEach(s => { const r = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .5 + u * .42, P = lerp2(E[0], E[1], z), x = P[0] + n[0] * s * r, y = P[1] + n[1] * s * r + fs * .33; C.push({ x, y, pen:i * 1.6 + (s === (o.side || 1) ? 0 : .7) + (x - w / 2 < F.x + 4 || x + w / 2 > F.R - 4 || y - fs < F.y || y > F.B - 3 ? 60 : 0) }); }));
    C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  function stairS(sp, key, F, L, x0, n, o){
    o = o || {}; const u = G.u, dx = o.dx || 1, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, c = o.c || COL.step, sw = o.sw || Math.max(2.2, u * .15), fs = o.fs || u * .92, m = L.m.v, w = 1 / n, fx = t < 1 ? { fi:[0, .01] } : {};
    for(let i = 0; i < n; i++){
      const z = clamp((t - i * w) / w, 0, 1); if(z <= 0) break; const a = x0 + i * dx, y = m * a + L.c.v, P = F.P([a, y]), Q = F.P([a + dx, y]), R = F.P([a + dx, y + m * dx]), p1 = seg(z, 0, .45), p2 = seg(z, .45, .9);
      sp.push(Object.assign(plS(key + i, p2 > 0 ? [P, Q, lerp2(Q, R, p2)] : [P, lerp2(P, Q, p1)], c, { sw, o:op, z:2, soft:true }), fx));
      const up = R[1] <= Q[1], room = Math.abs(R[1] - Q[1]), on = o.all || i === (o.on == null ? 0 : o.on);
      if(on && o.ay && z >= .9){ const W = txW(o.ay, fs), y0 = (Q[1] + R[1]) / 2 + fs * .34, sx = Math.sign(dx) || 1; if(!o.all || room > fs * .8 || i === 0) sp.push(txS(key + "b" + i, Q[0] + sx * (W / 2 + fs * .34), y0, o.ay, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:Q[0] + sx * (W / 2 + fs * .34), y:y0 + (up ? 1 : -1) * fs * .8, pen:2 }, { x:Q[0] - sx * (W / 2 + fs * .34), y:y0, pen:6 }, { x:Q[0] + sx * (W / 2 + fs * .9), y:y0 + (up ? 1 : -1) * fs * 1.3, pen:4 }, { x:Q[0] + sx * (W / 2 + fs * .34), y:y0 - (up ? 1 : -1) * fs, pen:5 }] }, fx))); }
      if(on && o.ax && z >= .45 && (!o.all || i === 0)) sp.push(txS(key + "a" + i, (P[0] + Q[0]) / 2, up ? P[1] + fs * 1.02 : P[1] - fs * .42, o.ax, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:(P[0] + Q[0]) / 2, y:up ? P[1] - fs * .4 : P[1] + fs * 1.02, pen:3 }, { x:(P[0] + Q[0]) / 2, y:up ? P[1] + fs * 2 : P[1] - fs * 1.5, pen:4 }] }, fx)));
    }
  }
  function crossOf(A, B){ if(A.k && B.k) return null; if(A.k) return [A.k.v, yOf(B, A.k.v)]; if(B.k) return [B.k.v, yOf(A, B.k.v)]; if(Math.abs(A.m.v - B.m.v) < 1e-12) return null; const x = (B.c.v - A.c.v) / (A.m.v - B.m.v); return [r6(x), r6(A.m.v * x + A.c.v)]; }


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


  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  /* questions whose answer moves in on the board */
  const REVEAL = ["zero", "more", "scale", "far", "check", "eq", "grad", "est", "read", "back", "stuck", "zoom", "two", "why", "try", "start", "change", "two5", "prod"];
  const x_ = LV("x"), y_ = LV("y"), an = u => `one ${u.one}`, abt = P => P.ex ? "" : "about ", ea = P => P.ex ? "=" : "≈";
  /* a number to 3 figures, and whether that is all of it */
  const sf3 = v => { const a = Math.abs(v); return a === 0 ? 0 : clamp(2 - Math.floor(Math.log10(a) + 1e-9), 0, 6); }, n3 = v => isInt(r6(v * 100)) || Math.abs(v) >= 100 && isInt(r6(v * 10)) ? vs(v) : vs(v, sf3(v)), ex3 = v => Math.abs(+(v.toFixed(Math.max(2, sf3(v)))) - v) < 1e-9, eq3 = v => (ex3(v) ? "= " : "≈ ") + n3(v);
  /* what can be read from the graph: to about half of a small square */
  /* hands are whole numbers here: 15.2 hands means 15 hands and 2 inches, not a decimal */
  const rdS = s => s === 1 && S.R && S.R.P && S.R.P.whole ? 1 : lead(s) === 5 ? s / 5 : s / 2, onG = (v, s) => isInt(r6(v / rdS(s))), rdV = (v, s) => onG(v, s) ? v : r6(Math.round(v / rdS(s)) * rdS(s));
  const rdT = (P, u, v, s) => (P.ex && onG(v, s) ? "" : "about ") + uv(u, rdV(v, s));
  /* a number in front of x: thirds and quarters stay fractions, the others are decimals */
  const frc = r => r.d === 3 || r.d === 4 || r.d === 6, qH = r => frc(r) ? FR(vs(r.n), vs(r.d)) : n3(r.v), qT = r => frc(r) ? ratT(r) : n3(r.v);
  const kH = R => R.eq ? qH(R.k) : ex3(R.kv) ? n3(R.kv) : FR(vs(R.P.f[1]), vs(R.P.f[0])), kT = R => R.eq ? qT(R.k) : n3(R.kv);
  const eqK = R => EQ(`${y_} = ${PU(kH(R))}${x_}`), factT = P => `${uv(P.a, P.f[0])} is ${abt(P)}${uv(P.b, P.f[1])}`;
  const PTT = (a, b) => `<span class="nw">(${vs(a)}, ${vs(b)})</span>`;
  /* two more choices that are not the answer, nor close to it. L = [[value, why] …] in the order they are wanted */
  const others = (ok, gap, L, f, more) => { const out = [], ok1 = v => v > 0 && isFinite(v) && Math.abs(v - ok) >= gap - 1e-9 && f(v) !== f(ok) && !out.some(z => Math.abs(z[0] - v) < gap - 1e-9 || f(z[0]) === f(v)); for(const [v, why] of L) if(out.length < 2 && ok1(v)) out.push([v, why]); for(const m of [2, -2, 3, -3, 4, 5, 6]) if(out.length < 2 && ok1(r6(ok + m * gap))) out.push([r6(ok + m * gap), more]); return out; };
  function stepsFor(add0, q, R, set){
    const add = (id, t, tip, o) => {
      if(o && o.ask && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id);
      if(o && o.ask) o.ask.q = NB(o.ask.q);
      /* what an answer gives away goes in the record once it has been answered */
      if(o && o.ask && o.w) o.w = o.w.map(x => Object.assign(typeof x === "string" ? { h:x } : x, x.gate === false ? {} : { gate:id }));
      add0(id, t, tip, o);
    };
    [null, q.kind === "eq" ? stepsEq : stepsMake, stepsRead, stepsEdge, stepsZero, stepsSwap][q.tab](add, q, R, set);
  }
  const ratioT = (P, rows, ops) => `<table class="rtp"><tr><th>${cap(P.a.n)}</th><th>${cap(P.b.n)}</th></tr>${rows.map((r, i) => `${i && ops && ops[i - 1] ? `<tr><td class="op">${ops[i - 1]}</td><td class="op">${ops[i - 1]}</td></tr>` : ""}<tr class="${r[2] || ""}"><td>${r[0]}</td><td class="cT">${r[1]}</td></tr>`).join("")}</table>`;

  /* the pairs so far, and what the fact was multiplied by to get each one */
  function pairsT(){
    const [A, B] = S.R.P.f, L = [[1, ""], [0, "zero"], [2, "more"], [10, "far"], [4, "check"]].filter(z => !z[1] || IDX[z[1]] != null && (ST[IDX[z[1]]].ask ? told(z[1]) : doneS(z[1])));
    return `<table class="rtp prs"><tr><th>${cap(S.R.P.a.n)}</th><th>${cap(S.R.P.b.n)}</th><th></th></tr>${L.map(([n, id]) => `<tr${id ? "" : ' class="fct"'}><td>${vs(n * A)}</td><td class="cT">${vs(n * B)}</td><td class="op">${n > 1 ? `the fact × ${n}` : n ? "the fact" : ""}</td></tr>`).join("")}</table>`;
  }

  /* ---------------- tab 1: one fact draws the whole graph ---------------- */
  function drawStep(add, set, far, w){
    if(set.hand) add("draw", "Draw the line", "", { dur:900, hands:true, sideKey:"draw", side:drawCard, tipNow:() => S.live && S.live.dok ? "It goes through (0, 0) and the far point: that is the whole graph." : "Turn the line about (0, 0): drag its end until it goes through the far point.", w });
    else add("draw", "Draw the line", "Put the ruler on (0, 0) and on the far point. That is the whole graph.", { dur:1600, w });
  }
  function stepsMake(add, q, R, set){
    const P = R.P, [A, B] = P.f, a = P.a, b = P.b, lv = q.lvl || "b", d = r6(B - A), up = d > 0, far = R.far, xq = r6(4 * A), yq = r6(4 * B);
    add("zero", "Start with 0", `You know one pair. There is another that you always know.`, { ask:{ ms:900, q:`What is 0 ${a.n} in ${b.n}?`, ok:"a", opts:[["a", `0 ${uS(b)}`], ["b", `${vs(up ? d : B)} ${uS(b)}`], ["c", "You can’t tell"]], why:{ a:`Yes: ${P.none} is 0 in any unit.`, b:`0 ${a.n} is ${P.none}. That is 0 in any unit.`, c:`You can: 0 ${a.n} is ${P.none}, and that is 0 in any unit.` } }, w:[{ h:pairsT, tab:true, gate:false }] });
    add("more", "Make another pair", `Look at how you get from ${vs(A)} to ${vs(2 * A)}.`, { ask:{ ms:1100, q:`What goes with ${uv(a, 2 * A)}?`, ok:"a", opts:[["a", uv(b, 2 * B)], ["b", uv(b, r6(A + B))], ["c", uv(b, 4 * B)]], why:{ a:`Yes: twice as many ${a.n}, so twice as many ${b.n}.`, b:`That adds ${vs(A)} to both. But every extra ${A === 1 ? a.one : `${vs(A)} ${a.n}`} is another ${uv(b, B)}.`, c:`That is ${vs(B)} × 4. ${vs(2 * A)} is only ${vs(A)} × 2.` } } });
    add("swing", "Stand one scale up", `Watch the pairs. Go up from the ${a.n} and across from the ${b.n}: every pair becomes a point.`, { dur:3600, w:[SENT("Every pair is a point on the graph.")] });
    if(lv === "c" && R.gy[0] !== B && R.gy[0] > 1 && B > 1){ const M = R.gy[0]; add("scale", "Choose a scale", `The numbers up the side have to go as far as ${vs(R.Y)}.`, { ask:{ ms:900, q:"What should the numbers up the side go up in?", ok:"a", opts:[["a", `${vs(M)}s`], ["b", `${vs(B)}s`], ["c", "1s"]], why:{ a:`Yes: they fit, and it is easy to read between them.`, b:`Then ${vs(B)}, ${vs(2 * B)} and ${vs(3 * B)} are easy to plot. Try to find ${vs(M * 2)}, and it is hard.`, c:`That is ${vs(R.Y)} numbers up the side. They won’t fit.` } } }); }
    if(lv === "a") add("far", "One more point, far away", `10 times the fact: ${uv(a, far[0])} is ${abt(P)}${uv(b, far[1])}. A point far from (0, 0) makes a better line.`, { dur:1500 });
    else add("far", "Which point helps most?", "Imagine you plot each point a tiny bit too high.", { ask:{ ms:1300, q:"You have (0, 0). Which second point makes the best line?", ok:"a", opts:[["a", PTT(...far)], ["b", PTT(A, B)], ["c", "It makes no difference"]], why:{ a:"Yes. Far from (0, 0), a small slip hardly moves the line.", b:`It is on the line. But plot it 1 mm too high, and the line is 10 mm too high at ${vs(far[0])}.`, c:"They are both on the line. Look at what a small slip does to each one." } } });
    drawStep(add, set, far);
    const cw = others(yq, Math.max(1e-6, B * .3), [[r6(xq + d), `That is ${up ? `${vs(d)} more` : `${vs(-d)} less`} than ${vs(xq)}. The difference doesn’t stay the same: it is ${vs(2 * Math.abs(d))} at ${uv(a, 2 * A)}.`], [r6(3 * B), `That is ${vs(B)} × 3. ${vs(xq)} is ${vs(A)} × 4.`], [r6(5 * B), `That is ${vs(B)} × 5. ${vs(xq)} is ${vs(A)} × 4.`]], v => uv(b, v), `Start from the fact: ${uv(b, B)} × 4.`);
    add("check", "Check it", `Use the fact again, not the graph.`, { ask:{ ms:1000, q:`Work out a third pair: what is ${uv(a, xq)}?`, ok:"a", opts:[["a", uv(b, yq)], ["b", uv(b, cw[0][0])], ["c", uv(b, cw[1][0])]], why:{ a:`And ${PTT(xq, yq)} is on the line. A third point off the line would tell you that something is wrong.`, b:cw[0][1], c:cw[1][1] } } });
    if(lv !== "a") add("eq", "Write the equation", `Let ${x_} be the number of ${a.n} and ${y_} the number of ${b.n}.`, { ask:{ ms:1100, q:"Which equation is it?", ok:"a", opts:[["a", eqK(R)], ["b", EQ(`${x_} = ${kH(R)}${y_}`)], ["c", EQ(`${y_} = ${x_} ${up ? "+" : MINUS} ${vs(Math.abs(d))}`)]], why:{ a:`Yes: ${vs(B)} ÷ ${vs(A)} ${eq3(R.kv)}. That is the ${b.n} for every ${a.one}.`, b:`Test it: when ${y_} is ${vs(B)}, that makes ${x_} equal to ${n3(R.kv * B)}. It has to be ${vs(A)}.`, c:`Test it with ${vs(2 * A)} ${a.n}: that makes ${vs(2 * A + d)}, not ${vs(2 * B)}.` } }, w:[{ h:eqK(R), ans:true }, SENT(`${cap(kT(R))} is the gradient. It is also the <b>constant of variation</b>.`)] });
    add("live", "Explore", `Drag along the graph. Then change the fact: the line turns, and it always starts at (0, 0).`, { dur:900, side:makeCard, sideKey:"live", w:lv === "a" ? [{ h:EQ(`1 ${a.one} ${ea(P)} ${uv(b, +n3(R.kv).replace(/\u202F/g, ""))}`), ans:true }] : [] });
  }
  /* from an equation: y = kx */
  function eqX(R){ const k = R.k; return k.d > 2 && k.d < 7 ? k.d : R.X === 10 ? 4 : 6; }
  function stepsEq(add, q, R, set){
    const k = R.k, lv = q.lvl || "b", far = R.far, y1 = k.v, xm = eqX(R), ym = r6(k.v * xm), kh = kH(R), E = eqK(R), whole = isInt(y1);
    add("zero", "Start with 0", `Put ${x_} = 0 into the equation.`, { ask:{ ms:900, q:`${E}. What is ${y_} when ${x_} = 0?`, ok:"a", opts:[["a", "0"], ["b", kh], ["c", "There isn’t one"]], why:{ a:`Yes: ${kh} × 0 = 0. Every graph like this starts at (0, 0).`, b:`That is ${y_} when ${x_} = 1. Put in 0: ${kh} × 0 = 0.`, c:`You can put in 0: ${kh} × 0 = 0.` } }, w:[{ h:E }, { h:`${x_} = 0: ${NUM(`${kh} × 0 = 0`)}` }] });
    add("far", "Which point helps most?", "Two points are enough for a line. Choose the second one well.", { ask:{ ms:1300, q:"You have (0, 0). Which other point would you plot?", ok:"a", opts:[["a", PTT(...far)], ["b", `<span class="nw">(1, ${qT(k)})</span>`], ["c", PTT(far[1], far[0])]], why:{ a:`Yes. Its numbers are ${whole ? "easy" : "whole"}, and it is far from (0, 0): a small slip hardly moves the line.`, b:`It is on the line. But ${whole ? "" : `${qT(k)} is hard to plot, and `}it is close to (0, 0): a small slip there is a big one at the end.`, c:`Those are the wrong way round. ${x_} comes first: when ${x_} = ${vs(far[0])}, ${y_} = ${vs(far[1])}.` } }, w:[{ h:`${x_} = ${vs(far[0])}: ${NUM(`${kh} × ${vs(far[0])} = ${vs(far[1])}`)}` }] });
    drawStep(add, set, far);
    const cw = others(ym, Math.max(.4, R.gy[1] * .5), [[r6(xm + k.v), `That adds ${qT(k)}. ${kh}${x_} means ${kh} <b>×</b> ${x_}.`], [r6(ym + k.v), `That is ${y_} when ${x_} = ${xm + 1}.`], [r6(ym * 2), `That is ${y_} when ${x_} = ${2 * xm}.`]], v => vs(v), `Work it out: ${kh} × ${xm}.`);
    add("check", "Check it", "Choose another value, and see if its point is on the line.", { ask:{ ms:1000, q:`Work out a third point: what is ${y_} when ${x_} = ${xm}?`, ok:"a", opts:[["a", vs(ym)], ["b", vs(cw[0][0])], ["c", vs(cw[1][0])]], why:{ a:`And ${PTT(xm, ym)} is on the line. A third point off the line would tell you that something is wrong.`, b:cw[0][1], c:cw[1][1] } }, w:[{ h:`${x_} = ${xm}: ${NUM(`${kh} × ${xm} = ${vs(ym)}`)}` }] });
    const inv = rat(k.d, k.n), bad = Math.abs(far[1] - k.v) > 1e-9;
    add("grad", "The gradient", `From (0, 0) to ${PTT(...far)}: how far up, and how far across?`, { ask:{ ms:1000, q:`What is the gradient of ${E}?`, ok:"a", opts:[["a", kh], ["b", qH(inv)], ["c", vs(far[1])]], why:{ a:`Yes: ${vs(far[1])} up ÷ ${vs(far[0])} across ${eq3(k.v)}. It is the number in front of ${x_}.`, b:`That is across ÷ up. Gradient is up ÷ across: ${vs(far[1])} ÷ ${vs(far[0])}.`, c:`That is how far up it goes. Divide by how far across: ${vs(far[1])} ÷ ${vs(far[0])}.` } }, w:[{ h:`gradient = ${FR(vs(far[1]), vs(far[0]))} = ${PU(kh)}`, ans:true }, SENT(`${y_} <b>varies directly as</b> ${x_}. ${qT(k)} is the constant of variation.`)] });
    add("live", "Explore", `Change the number in front of ${x_}. The line turns about (0, 0).`, { dur:900, side:makeCard, sideKey:"live" });
  }

  /* ---------------- tab 2: read it both ways ---------------- */
  const sayN = (s, u, v, w) => s || `You have ${uv(u, v)}.`;
  function stepsRead(add, q, R, set){
    const P = R.P, a = P.a, b = P.b, lv = q.lvl || "b", [v, say] = R.go, [w, say2] = R.ret, k = R.kv, y = r6(k * v), x = r6(w / k), more = k > 1, [sm, big] = P.cmp, sy = R.gy[1], My = R.gy[0], sx = R.gx[1], Mx = R.gx[0], fx = z => rdT(P, a, z, sx),
      /* all the choices say "about", or none of them do: or that would give the answer away */
      say3 = (u, ok, s) => z => (P.ex && onG(ok, s) ? "" : "about ") + uv(u, rdV(z, s)), fy = say3(b, y, sy), fxo = say3(a, x, sx);
    if(set.est) add("est", "More or less?", `Think about the size of ${an(a)} and ${an(b)}.`, { ask:{ ms:1200, q:`${sayN(say, a, v)} Will the number of ${b.n} be more than ${vs(v)}, or less?`, ok:more ? "a" : "b", keep:true, opts:[["a", `More than ${vs(v)}`], ["b", `Less than ${vs(v)}`], ["c", `${vs(v)} as well`]], why:(() => { const W = P.own ? `Each ${a.one} is ${n3(k)} ${b.n}, so the number is ${more ? "bigger" : "smaller"}.` : `${cap(an(b))} is ${more ? sm : big} than ${an(a)}, so you need ${more ? "more" : "fewer"} of them.`; return { a:more ? `Yes. ${W}` : W, b:more ? W : `Yes. ${W}`, c:W }; })() } });
    /* what goes wrong: a small square that is counted as 1, the wrong axis, the same amount added */
    const jy = r6((y % My) / sy), rw = others(y, sy * 1.4, [[sy !== 1 && isInt(jy) && jy >= 2 ? r6(y - y % My + jy) : -1, `Each small square is ${vs(sy)}, not 1. Count up from ${vs(y - y % My)} again.`], [r6(v / k) >= sy * .9 ? r6(v / k) : -1, `That starts on the wrong axis. The ${a.n} are along the bottom: find ${vs(v)} there, and go up first.`], [r6(v + P.f[1] - P.f[0]), `That is the same amount ${more ? "more" : "less"} every time. The line gets further away.`], [r6(y + My), `Look at the numbers up the side again: that is one too far.`], [r6(y - My), `Look at the numbers up the side again: that is not far enough.`]], fy, `Look at the numbers up the side again, and at the small squares.`);
    add("read", `${cap(a.n)} to ${b.n}`, `Go up to the line, then across. Each small square up the side is ${uv(b, sy)}.`, { ask:{ ms:1300, q:`What is ${uv(a, v)} in ${b.n}?`, ok:"a", opts:[["a", cap(fy(y))], ["b", cap(fy(rw[0][0]))], ["c", cap(fy(rw[1][0]))]], why:{ a:`Yes: up to the line, then across.`, b:rw[0][1], c:rw[1][1] } }, w:[{ h:EQ(`${uv(a, v)} ${P.ex && onG(y, sy) ? "=" : "≈"} ${uv(b, rdV(y, sy))}`), ans:true }] });
    const jx = r6(Math.round((x % Mx) / sx)), bw = others(x, sx * (sx === Mx ? 1 : 1.4), [[r6(w * k) <= R.X * 3 ? r6(w * k) : -1, `That multiplies by ${n3(k)} again. This time you start with ${b.n}: go across first, then down.`], [sx !== 1 && jx >= 2 ? r6(x - x % Mx + jx) : -1, `Each small square along the bottom is ${vs(sx)}, not 1. Count on from ${vs(x - x % Mx)} again.`], [r6(x + Mx), "Look at the numbers along the bottom again: that is one too far."], [r6(x - Mx), "Look at the numbers along the bottom again: that is not far enough."], [r6(x + Mx / 2), "Look at the numbers along the bottom again: that is too far."]], fxo, "Look at the numbers along the bottom again, and at the small squares.");
    add("back", `${cap(b.n)} to ${a.n}`, `Start on the other axis: across to the line, then down.`, { ask:{ ms:1300, q:`${sayN(say2, b, w)} What is that in ${a.n}?`, ok:"a", opts:[["a", cap(fxo(x))], ["b", cap(fxo(bw[0][0]))], ["c", cap(fxo(bw[1][0]))]], why:{ a:`Yes: across to the line, then down. The same line works both ways.`, b:bw[0][1], c:bw[1][1] } }, w:[{ h:EQ(`${uv(b, w)} ${P.ex && onG(x, sx) ? "=" : "≈"} ${uv(a, rdV(x, sx))}`), ans:true }] });
    if(lv !== "a"){
      const c = `${vs(w)} ÷ ${n3(k)} ${eq3(x)}`, same = onG(x, sx);
      if(!P.ex && !same) add("exact", "How exact is it?", `The equation is ${eqK(R)}, so going back you divide by ${n3(k)}.`, { ask:{ q:`A calculator says ${c}. So is it ${n3(x)} ${a.n}?`, ok:"a", opts:[["a", `${cap(fx(x))}: the fact was rounded`], ["b", `Exactly ${n3(x)} ${a.n}`], ["c", "The calculator is wrong"]], why:{ a:`Yes. We only know that ${factT(P)}. The extra digits don’t tell you any more.`, b:`We only know that ${factT(P)}. That is rounded, so the extra digits don’t mean anything.`, c:"The calculation is right. But it starts from a fact that was rounded." } }, w:[{ h:EQ(c) }, SENT(`We only know that ${factT(P)}. So ${fx(x)}.`)] });
      else add("exact", "Read it, or work it out?", P.ex ? `The equation is ${eqK(R)}, so going back you divide by ${n3(k)}.` : `The equation is ${eqK(R)}. Going back, you divide.`, { ask:{ q:`When would you use the equation, and not the graph?`, ok:"a", opts:[["a", P.ex ? "When you need a closer answer" : "When the number isn’t on the graph"], ["b", "Never: the graph is always exact"], ["c", "Always: the graph is wrong"]], why:{ a:P.ex ? `Yes. From the graph: ${fx(x)}. From the equation: ${c}.` : `Yes: the graph stops at ${vs(R.X)} ${a.n}. The equation doesn’t stop.`, b:`You can only read a graph to about half a small square: here, that is ${uv(a, sx / 2)}.`, c:"The graph isn’t wrong. It is quick, and close enough for a trip or a recipe." } }, w:[{ h:EQ(c) }] });
    }
    add("live", "Explore", `Drag along either axis. Or cover the answer, and ask the class.`, { dur:900, side:readCard, sideKey:"live" });
  }

  /* ---------------- tab 3: off the edge of the graph ---------------- */
  function stepsEdge(add, q, R, set){
    const P = R.P, a = P.a, b = P.b, lv = q.lvl || "b", { v, base, mult, say } = R.off, k = R.kv, y0 = r6(k * base), y = r6(k * v), X = R.X, n2 = r6(v / X), alt = base !== X && isInt(n2) && n2 <= 20, yX = r6(k * X), [t, parts] = R.two, ty = r6(k * t);
    const T = (z, u) => vs(z);
    add("stuck", "Off the edge", `The graph stops at ${uv(a, X)}.`, { ask:{ ms:1500, q:`How can this graph still help with ${uv(a, v)}?`, ok:"a", also:alt ? ["c"] : null, opts:[["a", `Read ${vs(base)}, then × ${vs(mult)}`], ["b", `Read ${vs(X)}, then add ${vs(v - X)}`], ["c", alt ? `Read ${vs(X)}, then × ${vs(n2)}` : "It can’t: it stops too soon"]],
      why:{ a:`Yes: ${uv(a, base)} is ${abt(P)}${uv(b, y0)}. So ${uv(a, v)} is ${abt(P)}${vs(y0)} × ${vs(mult)} = ${uv(b, y)}.`, b:`${vs(v - X)} what? Those are ${a.n}, and you can’t add them to ${b.n}. Multiply both by the same number.`, c:alt ? `That works too: ${vs(yX)} × ${vs(n2)} = ${uv(b, y)}.` : `It can. Find a number on the graph that you can multiply to make ${vs(v)}.` } }, w:[{ h:ratioT(P, [[vs(base), vs(y0)], [vs(v), vs(y), "sum"]], [`× ${vs(mult)}`]), tab:true }] });
    if(lv === "a") add("zoom", "Make the graph longer", `Make both axes ${vs(mult)} times as long. The line looks just the same, and ${vs(v)} is on it.`, { dur:3200, w:[SENT(`${cap(vs(mult))} times as far along the line is ${vs(mult)} times as high.`)] });
    else add("zoom", "Make the graph longer", `Both axes go ${vs(mult)} times as far: to ${vs(X * mult)} ${a.n} and ${vs(R.Y * mult)} ${b.n}.`, { ask:{ ms:2600, q:`Make both axes ${vs(mult)} times as long. How does the line look?`, ok:"a", opts:[["a", "Just the same"], ["b", "Steeper"], ["c", "Less steep"]], why:{ a:`Yes. ${PTT(base, y0)} is now ${PTT(v, y)}: ${vs(mult)} times as far across, and ${vs(mult)} times as high.`, b:`Both axes changed by the same amount. ${vs(mult)} times as far across is ${vs(mult)} times as high.`, c:`Both axes changed by the same amount. ${vs(mult)} times as far across is ${vs(mult)} times as high.` } }, w:[SENT(`${vs(mult)} times as far across is ${vs(mult)} times as high.`)] });
    if(lv !== "a"){
      const ys = parts.map(p => r6(k * p)), left = r6(ty - ys[0]), wr = others(ty, R.gy[1], [[left, `That leaves out one of the ${vs(parts[0])}s: ${parts.map(p => vs(p)).join(" + ")} = ${vs(t)}.`], [r6(ys[0] + t - parts[0]), `That adds ${vs(t - parts[0])} ${a.n} to ${b.n}. Read the other parts from the graph first.`], [r6(ty + ys[0]), `That is one ${vs(parts[0])} too many.`]], z => uv(b, z), "Read each part from the graph again, then add them.");
      const p0 = parts.length === 2; if(p0) wr[0][1] = Math.abs(wr[0][0] - left) < 1e-9 ? `That is only the ${vs(parts[1])}. Add the ${vs(parts[0])} as well.` : wr[0][1];
      add("two", "Break it into parts", `${vs(t)} isn’t on the first graph. But ${parts.map(p => vs(p)).join(" + ")} = ${vs(t)}, and those are.`, { ask:{ ms:1800, q:`What is ${uv(a, t)} in ${b.n}?`, ok:"a", opts:[["a", cap(abt(P)) + uv(b, ty)], ["b", cap(abt(P)) + uv(b, wr[0][0])], ["c", cap(abt(P)) + uv(b, wr[1][0])]], why:{ a:`Yes: ${ys.map(z => vs(z)).join(" + ")} = ${vs(ty)}.`, b:wr[0][1], c:wr[1][1] } }, w:[{ h:`<table class="rtp">${parts.map((p, i) => `<tr><td>${vs(p)}</td><td class="cT">${vs(ys[i])}</td></tr>`).join("")}<tr class="sum"><td>${vs(t)}</td><td>${vs(ty)}</td></tr></table>`, tab:true }] });
    }
    add("why", "Why does that work?", "Not every straight line lets you do this.", { ask:{ ms:1000, q:"What lets you multiply both numbers?", ok:"a", opts:[["a", "It is a straight line that goes through (0, 0)"], ["b", "It is a straight line"], ["c", `${cap(b.n)} and ${a.n} are different sizes`]], why:{ a:"Yes: it is direct variation. Twice as far along is always twice as high.", b:"That isn’t enough. °C and °F make a straight line too, and there it doesn’t work: see the next tab.", c:"Units are always different sizes. It is the shape of the graph that matters, and where it starts." } }, w:[SENT("<b>Direct variation</b>: a straight line through (0, 0). Multiply one number, and you multiply the other by the same.")] });
    add("live", "Explore", `Drag along the graph, then choose what to multiply by.`, { dur:900, side:edgeCard, sideKey:"live" });
  }

  /* ---------------- tab 4: does it start at zero? ---------------- */
  const zY = (R, x, c, m) => r6((m == null ? R.m.v : m) * x + (c == null ? R.c : c));
  function stepsZero(add, q, R, set){
    const P = R.P, a = P.a, b = P.b, lv = q.lvl || "b", v = R.v, v2 = R.v2, n = r6(v2 / v), c = R.c, m = R.m.v, y1 = zY(R, v), y2 = zY(R, v2), st = r6(y1 - c), ab = abt(P), temp = q.kind !== "own4", say = R.say || `Now go to ${uv(a, v2)}.`;
    add("read", `Read ${uv(a, v)}`, `${R.say0 ? R.say0 + " " : ""}The graph says ${ab}${uv(b, y1)}.`, { dur:1600, lin:.1, w:[{ h:EQ(`${uv(a, v)} ${ea(P)} ${uv(b, y1)}`) }] });
    add("try", `Now try × ${vs(n)}`, `${say} That is ${vs(n)} × ${uv(a, v)}.`, { ask:{ ms:2600, q:`Is it ${vs(n)} × ${vs(y1)} = ${uv(b, r6(n * y1))}?`, ok:"a", keep:true, opts:[["y", "Yes"], ["a", `No: less than ${vs(r6(n * y1))}`], ["c", `No: more than ${vs(r6(n * y1))}`]], why:{ y:`Look at the longer graph. At ${uv(a, v2)} the line is at ${ab}${uv(b, y2)}.`, a:`Yes. At ${uv(a, v2)} the line is at ${ab}${uv(b, y2)}, a long way below ${vs(r6(n * y1))}.`, c:`Look at the longer graph. At ${uv(a, v2)} the line is only at ${ab}${uv(b, y2)}.` } }, w:[{ h:EQ(`${uv(a, v2)} ${ea(P)} ${uv(b, y2)}`) }, SENT(`Not ${vs(n)} × ${vs(y1)} = ${vs(r6(n * y1))}.`)] });
    const T4 = `<table class="rtp"><tr><th>${uS(a)}</th><th></th><th>${uS(b)}</th></tr><tr><td>${vs(v)}</td><td><span class="cS">${vs(c)}</span> + <span class="cO">${vs(st)}</span></td><td>${vs(y1)}</td></tr><tr class="sum"><td>${vs(v2)}</td><td><span class="cS">${vs(c)}</span> + <span class="cO">${vs(st)} × ${vs(n)}</span></td><td>${vs(y2)}</td></tr></table>`;
    if(lv === "a") add("start", "What went wrong?", `${vs(y1)} is ${vs(c)} + ${vs(st)}. The ${vs(c)} is there from the start: only the ${vs(st)} gets ${vs(n)} times as big.`, { dur:2200, w:[{ h:T4, tab:true }] });
    else add("start", "What went wrong?", `At 0 ${uS(a)} it is already ${uv(b, c)}. So ${vs(y1)} is ${vs(c)} + ${vs(st)}.`, { ask:{ ms:1300, q:`Which part gets ${vs(n)} times as big?`, ok:"a", opts:[["a", `Only the ${vs(st)}`], ["b", `Only the ${vs(c)}`], ["c", "Both parts"]], why:{ a:`Yes: ${vs(c)} + ${vs(st)} × ${vs(n)} = ${vs(y2)}. The ${vs(c)} is only there once.`, b:`The ${vs(c)} is where it starts, at 0 ${uS(a)}. It is only there once.`, c:`That is what went wrong: ${vs(n)} × ${vs(y1)} counts the ${vs(c)} ${n === 10 ? "ten" : vs(n)} times. It is only there once.` } }, w:[{ h:T4, tab:true }] });
    add("name", "Is it direct variation?", `Look at where the line starts.`, { ask:{ q:`Is ${temp ? `°C to ${q.kind === "temp" ? "°F" : b.n}` : `${a.n} to ${b.n}`} direct variation?`, ok:"a", opts:[["a", "No: it doesn’t go through (0, 0)"], ["b", "Yes: it is a straight line"], ["c", "No: it isn’t a straight line"]], why:{ a:`Yes. It is <b>linear</b>, and you can still read it both ways. But you can’t multiply both numbers.`, b:"It is a straight line. Direct variation needs more than that: the line has to go through (0, 0).", c:"It is a straight line. The trouble is where it starts." } }, w:[{ h:EQ(`${y_} = ${O(numH(R.m) === "1" ? "" : numH(R.m))}${x_} + <span class="cStart">${vs(c)}</span>`), ans:true }, SENT("<b>Linear</b>, but not direct variation.")] });
    if(lv !== "a") add("test", "Which other one?", "Ask yourself: do the two zeros line up?", { ask:{ q:`Which of these doesn’t start at (0, 0) either?`, ok:"a", opts:[["a", temp ? P.othT : "°C and °F"], ["b", "Kilograms and pounds"], ["c", "Miles and kilometres"]], why:{ a:`Yes. ${temp ? P.othW : "0 °C is 32 °F, so the zeros don’t line up."}`, b:"No mass at all is 0 kg, and 0 pounds. The zeros line up.", c:"No distance at all is 0 miles, and 0 km. The zeros line up." } } });
    if(lv === "c"){ const g = 10, rise = r6(m * g), ow = others(rise, .5, [[zY(R, g), `That is the reading at ${uv(a, g)}. A <b>change</b> doesn’t have the ${vs(c)} in it.`], [g, temp ? `One degree Fahrenheit is smaller than one degree Celsius, so you need more of them.` : `Go 10 across on the graph. How far up is it?`], [r6(rise * 2), "Go 10 across on the graph. How far up is it?"]], z => vs(z), "Go 10 across on the graph. How far up is it?");
      add("change", temp ? "It gets warmer" : "10 more", temp ? "This time it is a change, not a temperature." : "This time it is a change.", { ask:{ ms:1200, q:temp ? `It gets 10 °C warmer. How much warmer is that in ${b.n}?` : `Go up by 10 ${a.n}. How much more is that in ${b.n}?`, ok:"a", opts:[["a", `${uv(b, rise)}`], ["b", `${uv(b, ow[0][0])}`], ["c", `${uv(b, ow[1][0])}`]], why:{ a:`Yes: 10 across is ${vs(rise)} up. A change doesn’t include the ${vs(c)}, so here you <b>can</b> multiply.`, b:ow[0][1], c:ow[1][1] } }, w:[{ h:NUM(`10 × ${numH(R.m)} = ${vs(rise)}`) }, SENT(temp ? `10 °C warmer is ${uv(b, rise)} warmer.` : `10 more ${a.n} is ${uv(b, rise)} more.`)] }); }
    add("live", "Explore", `Drag the start up and down. When does twice as many ${uS(a) === a.n ? a.n : a.n} give twice as many ${b.n}?`, { dur:900, side:zeroCard, sideKey:"live" });
  }

  /* ---------------- tab 5: swap the axes ---------------- */
  function stepsSwap(add, q, R, set){
    const P = R.P, [A, B] = P.f, a = P.a, b = P.b, lv = q.lvl || "b", k = R.kv, r = 1 / k, g1 = FR(vs(B), vs(A)), g2 = FR(vs(A), vs(B));
    add("two5", "Who is right?", "This is Ana’s graph. They both used the same fact.", { ask:{ ms:2600, q:`Ana puts ${a.n} along the bottom. Ben puts ${b.n} there. Who is right?`, ok:"a", keep:true, opts:[["b", "Ana"], ["c", "Ben"], ["a", "They both are"]], why:{ a:`Yes: both graphs hold the same pairs. Watch one turn into the other.`, b:`Hers is right. But Ben’s holds the same pairs, the other way round.`, c:`His is right. But Ana’s holds the same pairs, the other way round.` } }, w:[SENT(`${PTT(A, B)} on one graph is ${PTT(B, A)} on the other.`)] });
    add("grad", "Look at the gradient", `It was ${vs(B)} up for ${vs(A)} across.`, { ask:{ ms:1200, q:`The gradient was ${g1}. What is it now?`, ok:"a", opts:[["a", g2], ["b", `${MINUS}${g1}`], ["c", `${g1} still`]], why:{ a:`Yes: ${vs(A)} up for ${vs(B)} across. Up and across have changed places: it is the <b>reciprocal</b>.`, b:"The line still goes up from left to right, so the gradient isn’t negative.", c:`Now it is ${vs(A)} up for ${vs(B)} across.` } }, w:[{ h:`${g1} ${eq3(k)}` }, { h:`${g2} ${eq3(r)}`, ans:true }] });
    if(lv !== "a") add("mean", `What does ${n3(r)} mean?`, `Read it from the graph: 1 across, and how far up?`, { ask:{ q:`What does ${n3(r)} tell you?`, ok:"a", opts:[["a", `${cap(ex3(r) ? "" : "about ")}${n3(r)} ${a.n} for every ${b.one}`], ["b", `${cap(ex3(r) ? "" : "about ")}${n3(r)} ${b.n} for every ${a.one}`], ["c", `${cap(b.n)} are ${n3(r)} ${r < 1 ? "smaller" : "bigger"}`]], why:{ a:`Yes: the ${b.n} are along the bottom now, so it is for every ${b.one}.`, b:`For every ${a.one} it is ${n3(k)} ${b.n}. That was the first graph.`, c:"A gradient isn’t a difference. It is how much for every 1." } }, w:[{ h:EQ(`1 ${b.one} ${ex3(r) && P.ex ? "=" : "≈"} ${n3(r)} ${a.n}`) }] });
    if(lv === "c") add("prod", "There and back", `Change to ${b.n}, and then back to ${a.n}.`, { ask:{ ms:1000, q:`What do you multiply by altogether?<br><span class="nw">${g1} × ${g2}</span>`, ok:"a", opts:[["a", "1"], ["b", "0"], ["c", `${n3(k + r)}`]], why:{ a:`Yes: you are back where you started. A number times its reciprocal is 1.`, b:"Multiplying by 0 would leave you with nothing. You end up where you started.", c:`That adds them. Do one, and then the other: multiply.` } }, w:[{ h:`${g1} × ${g2} = 1` }] });
    add("live", "Explore", "Swap the axes back and forth. The pairs never change.", { dur:900, side:swapCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CLN = "#0f766e", CP = COL.live, CG = COL.ans, CS = COL.start, CO = COL.step, CX = COL.unk, PAD = 1.05;
  const geo = (a, b, t) => a === b ? b : Math.exp(lerp(Math.log(a), Math.log(b), t));
  /* ---------------- how much of the graph is on the board ---------------- */
  const isP10 = f => Math.abs(Math.log10(f) - Math.round(Math.log10(f))) < 1e-9;
  const specF = (R, f) => ({ X:r6(R.X * f), Y:r6(R.Y * f), gx:isP10(f) ? R.gx.map(z => r6(z * f)) : gridOf(R.X * f, 7), gy:isP10(f) ? R.gy.map(z => r6(z * f)) : gridOf(R.Y * f, 8) });
  const f2Of = R => Math.ceil(R.two[0] / R.X - 1e-9);
  function bigZ(R){ const n = R.v2 / R.v, X = R.v2 * 1.12, Y = n * zY(R, R.v) * 1.1; return { X, Y, gx:gridOf(X, 6), gy:gridOf(Y, 8) }; }
  function specR(k){
    const q = S.q, R = S.R, id = idAt(k), one = specF(R, 1);
    if(q.tab === 3) return id === "zoom" && (ST[k].ask ? rv(k, "zoom") > 0 : true) ? specF(R, R.off.mult) : id === "two" ? specF(R, f2Of(R)) : one;
    if(q.tab === 4) return id === "try" && rv(k, "try") > 0 || id === "start" ? bigZ(R) : one;
    return one;
  }
  /* between two of them: a, b and how far along (t) */
  function viewAt(k){
    const id = idAt(k), z = (id === "zoom" || id === "try") && ST[k].ask ? rv(k, id) : 1, one = specF(S.R, 1), b = specR(k);
    if(G.e < 1 && k > 0) return { a:specR(k - 1), b, t:ease(seg(G.e, 0, idAt(k) === "zoom" ? .8 : .7)) };
    return z > 0 && z < 1 ? { a:one, b, t:z } : { a:b, b, t:1 };
  }
  const allSpecs = () => { const q = S.q, R = S.R, one = specF(R, 1); return q.tab === 3 ? [one, specF(R, R.off.mult), specF(R, f2Of(R))] : q.tab === 4 ? [one, bigZ(R)] : [one]; };
  /* room for the numbers up the side: the same on every step, so the graph never moves sideways */
  const LW = new Map();
  function leftW(){ const u = G.u, key = [qKey, u.toFixed(2), G.card].join("|"); let v = LW.get(key); if(v == null){ v = Math.max(...allSpecs().map(s => Math.max(txW(vs(Math.floor(s.Y / s.gy[0]) * s.gy[0]), u * .9, "ui"), txW(vs(s.gy[0]), u * .9)))) + u * 1.5; if(LW.size > 60) LW.clear(); LW.set(key, v); } return v; }
  const BOT = () => G.card ? 2.9 : 3.9;
  function plotK(k, V){ const X = geo(V.a.X, V.b.X, V.t), Y = geo(V.a.Y, V.b.Y, V.t); return plotAt(k, { x0:0, x1:X * PAD, y0:0, y1:Y * PAD }, { l:leftW(), top:2.1, bot:BOT() }); }
  /* ---------------- axes: big squares with numbers, small squares between ---------------- */
  const thin = (M, per, need) => { for(const z of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4]) if(M * z * per >= need) return r6(M * z); return M * 1e5; };
  function axU(sp, F, V, o){
    o = o || {}; const u = G.u, fs = u * .84, key = o.key || "", op = o.o == null ? 1 : o.o, gO = op * (o.g == null ? 1 : o.g), xO = op * (o.nx == null ? 1 : o.nx), yO = op * (o.ny == null ? 1 : o.ny); if(op <= .003) return; let m = "", M = "";
    if(V.gx[1] * F.sx >= 4.4) ticks(F.x0, F.x1, V.gx[1]).forEach(x => { m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; }); if(V.gy[1] * F.sy >= 4.4) ticks(F.y0, F.y1, V.gy[1]).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; });
    if(V.gx[0] * F.sx >= 5) ticks(F.x0, F.x1, V.gx[0]).forEach(x => { M += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; }); if(V.gy[0] * F.sy >= 5) ticks(F.y0, F.y1, V.gy[0]).forEach(y => { M += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; });
    if(gO > .003) sp.push(rawS("grid" + key, `<path d="${m}" stroke="#e6ecf3" stroke-width="1" fill="none"/><path d="${M}" stroke="#c3cedc" stroke-width="1.2" fill="none"/>`, { z:0, o:gO }));
    const wx = txW(vs(Math.floor(F.x1 / V.gx[0]) * V.gx[0]), fs), nx = thin(V.gx[0], F.sx, wx + u * .7), ny = thin(V.gy[0], F.sy, fs * 1.5);
    if(xO > .003 && V.gx[0] * F.sx >= 2) sp.push({ t:"nums", k:"nx" + key, fs, o:xO, z:0, list:ticks(0, F.x1, nx).map(x => ({ x:F.X(x), y:F.B + fs * 1.3, a:"middle", h:vs(x) })) });
    if(yO > .003 && V.gy[0] * F.sy >= 2) sp.push({ t:"nums", k:"ny" + key, fs, o:yO, z:0, list:ticks(0, F.y1, ny).map(y => ({ x:F.x - u * .42, y:F.Y(y) + fs * .34, a:"end", h:vs(y) })) });
  }
  const arrow = (x, y, dx, dy, z) => `M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}Z`;
  const axisS = (sp, key, p, d, L, c, o) => { const u = G.u, z = u * .24, e = u * .62, q = [p[0] + d[0] * (L + e), p[1] + d[1] * (L + e)]; sp.push(rawS(key, `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0] - d[0] * z)} ${f1(q[1] - d[1] * z)}" stroke="${c}" stroke-width="${f1(clamp(u * .13, 1.8, 3))}" stroke-linecap="round" fill="none"/><path d="${arrow(q[0], q[1], d[0], d[1], z)}" fill="${c}"/>`, Object.assign({ z:1, lines:[{ x1:p[0], y1:p[1], x2:q[0], y2:q[1] }] }, o || {}))); };
  const axesL = (sp, F) => { axisS(sp, "ax0", [F.x, F.B], [1, 0], F.w, COL.line); axisS(sp, "ay0", [F.x, F.B], [0, -1], F.h, COL.line); };
  const tSz = (t, w) => { const u = G.u; return Math.min(u * .98, 19, w / Math.max(1, txW(t, 1, "ui"))); };
  /* the names of the units: along the bottom, and at the top of the side */
  function titles(sp, F, tx, ty, o){
    o = o || {}; const u = G.u, l = leftW(); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * (G.card ? 2.3 : 3.15), tx, { cls:"ui", fs:tSz(tx, F.w * .98), c:o.xc || COL.ink, fix:true, z:2 }), txS("yt", F.x - l + u * .4, F.y - u * .95, ty, { cls:"ui", a:"start", fs:tSz(ty, F.w + l * .5), c:o.yc || COL.tealD, fix:true, z:2 }));
  }
  const axes2 = (sp, F, V, o) => { if(V.t < 1 && V.a.X !== V.b.X){ axU(sp, F, V.a, Object.assign({}, o, { key:"a", o:1 - seg(V.t, .25, .62) })); axU(sp, F, V.b, Object.assign({}, o, { key:"b", o:seg(V.t, .3, .7) })); } else axU(sp, F, V.b, o); };
  /* a value marked on an axis, on a small label */
  /* the numbers on the axis make a little more room for a label than its own box, so none is half covered */
  const roomy = (x0, x1, y, fs) => ({ x0:x0 - fs * .45, x1:x1 + fs * .45, y0:y - fs * 1.2, y1:y + fs * .6 });
  const xPill = (sp, key, F, x, tx, c, o) => { const u = G.u, fs = u * .92, w = txW(tx, fs, "ui"), Y = F.B + u * 1.22; sp.push(lnS(key + "l", [F.X(x), F.B - u * .24], [F.X(x), F.B + u * .3], c, Object.assign({ sw:3, z:3 }, o || {})), txS(key, F.X(x), Y, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui", hide:roomy(F.X(x) - w / 2, F.X(x) + w / 2, Y, fs) }, o || {}))); };
  const yPill = (sp, key, F, y, tx, c, o) => { const u = G.u, fs = u * .92, w = txW(tx, fs, "ui"), X = F.x - u * .74, Y = F.Y(y) + fs * .35; sp.push(lnS(key + "l", [F.x - u * .3, F.Y(y)], [F.x + u * .24, F.Y(y)], c, Object.assign({ sw:3, z:3 }, o || {})), txS(key, X - w / 2, Y, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui", hide:roomy(X - w, X, Y, fs) }, o || {}))); };
  /* a path with an arrow at its end: which way to read */
  function pathS(sp, key, P, t, c, o){
    if(t <= 0) return; const D = P.slice(1).map((p, i) => dist(p, P[i])), T = D.reduce((a, b) => a + b, 0), out = [P[0]]; let go = T * t, i = 0, d = [1, 0]; for(; i < D.length && go > 1e-6; i++){ const z = Math.min(1, go / (D[i] || 1)); if(D[i] > .5) d = unit2(P[i], P[i + 1]); out.push(lerp2(P[i], P[i + 1], z)); go -= D[i]; }
    const u = G.u, e = out[out.length - 1], z = u * .3, tip = o && o.tip === false ? "" : `<path d="${arrow(e[0], e[1], d[0], d[1], z)}" fill="${c}"/>`;
    sp.push(rawS(key, `<polyline points="${out.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="none" stroke="${c}" stroke-width="${f1(Math.max(2.4, u * .16))}" stroke-dasharray="${f1(u * .5)} ${f1(u * .34)}"/>${tip}`, Object.assign({ z:2, fi:[0, .02] }, o || {})));
  }
  const Lk = (m, c) => ({ m:{ v:m }, c:{ v:c || 0 } });
  const graphL = (sp, F, m, c, o) => lineS(sp, "line", F, Lk(m, c), CLN, Object.assign({ pad:-1, sw:lw() * 1.12 }, o || {}));
  const pt = (sp, key, F, p, c, o) => ptS(sp, key, F, p, Object.assign({ c, r:G.u * .38 }, o || {}));
  const ptx = (a, b) => `(${vs(a)}, ${vs(b)})`;

  /* =====================================================================
     TAB 1: a double number line (one line, two scales), and then a graph
     ===================================================================== */
  function scMake(sp, k){
    const q = S.q, R = S.R, P = R.P, [A, B] = P.f, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), hasSc = IDX.scale != null, sd = Math.sin, isw = IDX.swing;
    const sw = k < isw ? 0 : k > isw ? 1 : e, th = ease(seg(sw, .2, .9)) * Math.PI / 2, drop = ease(seg(sw, 0, .42)), H = F.h, gap0 = 0, yb = F.y + H * .5 + gap0 * .5, Y0 = lerp(yb, F.B, drop), gap = gap0 * (1 - ease(seg(sw, .1, .62))), C = Math.abs(Math.cos(th)) < 1e-9 ? 0 : Math.cos(th), Z = sd(th), z2 = Z * Z, uy = lerp(F.sx * A / B, F.sy, z2), Oy = Y0 - gap, ym = y => [F.x + y * uy * C, Oy - y * uy * Z], up = [-Z, -C], pxy = (x, y) => [F.X(x), ym(y)[1]], fs0 = u * .98, fs = Math.max(9, fs0 * Math.min(1, A * F.sx * .9 / Math.max(txW(vs(2 * A), fs0), txW(vs(2 * B), fs0) * (1 - Z)))) ;
    const ny = hasSc ? (k < IDX.scale ? 0 : rv(k, "scale")) : seg(sw, .86, 1), nx = seg(sw, .8, 1), gr = hasSc ? Math.min(nx, ny) : nx, dn = 1 - seg(sw, .5, .85), dy = 1 - ny, live = id === "live" && k === S.step && liveOn();
    if(gr > 0 || nx > 0) axU(sp, F, V.b, { g:gr, nx, ny });
    axisS(sp, "ax0", [F.x, Y0], [1, 0], F.w, COL.line); axisS(sp, "ay0", [F.x, Oy], [C, -Z], lerp(F.w, F.h, z2), mixC(COL.line, COL.tealD, Math.min(1, Z * C * 2)));
    /* titles: with the line, and then with the axes */
    const tx = axT(P.a), ty = axT(P.b), ex = (a, b) => lerp(a, b, ease(seg(sw, .05, .75))), sx = tSz(tx, F.w * .98), sy = tSz(ty, F.w + leftW() * .5), wx = txW(tx, sx, "ui");
    sp.push(txS("xt", ex(F.R - wx / 2, (F.x + F.R) / 2), Y0 + u * ex(2.75, G.card ? 2.3 : 3.15), tx, { cls:"ui", fs:sx, c:COL.ink, fix:true, own:true, z:2 }), txS("yt", ex(F.R - txW(ty, sy, "ui"), F.x - leftW() + u * .4), ex(yb - u * 2.35, F.y - u * .95), ty, { cls:"ui", a:"start", fs:sy, c:COL.tealD, fix:true, own:true, z:2 }));
    /* the marks, every fact along */
    let tk = ""; const xs = Array.from({ length:11 }, (_, i) => i), wL = txW(vs(10 * A), u * .84), every = Math.ceil((wL + u * .5) / (A * F.sx)), told0 = rv(k, "zero"), told2 = rv(k, "more"), hz = id === "zero", hm = id === "more", showD = k >= isw || told2 > 0 || hm;
    xs.forEach(i => { const p = [F.X(i * A), Y0], g = u * .34, y = ym(i * B); tk += `M${f1(p[0])} ${f1(p[1] - g * .7)}v${f1(g * 1.4)}`; tk += `M${f1(y[0] + up[0] * g * .7)} ${f1(y[1] + up[1] * g * .7)}L${f1(y[0] - up[0] * g * .7)} ${f1(y[1] - up[1] * g * .7)}`; });
    const tkO = Math.max(dn, dy * .8); if(tkO > .003) sp.push(rawS("tk", `<path d="${tk}" stroke="${COL.muted}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`, { z:1, o:tkO }));
    if(dn > .003) xs.forEach(i => { const main = i === 0 && k > 0 || i === 1 || i === 2 && showD; if(!main && (i % every || i < 3 && every > 1)) return; sp.push(txS("dx" + i, F.X(i * A), Y0 + u * 1.32, vs(i * A), { fs:main ? fs : u * .84, c:main ? COL.ink : COL.soft, o:dn, own:true, fix:true, z:3 })); });
    const yl = (i, h, c, o) => { if(o <= .003) return; const p = ym(i * B), w = txW(h, fs), of = u * .62, x = p[0] + up[0] * (of + w / 2), y = p[1] + up[1] * (of + fs * .3) + fs * .34 * Z - fs * .06 * C; sp.push(txS("dy" + i, x, y, h, { fs, c, o, own:true, fix:true, cnt:true, z:3 })); };
    if(k > 0) yl(0, told0 > .5 ? "0" : "?", told0 > .5 ? COL.tealD : CX, dy * (hz && told0 <= 0 ? seg(e, .3, .8) : 1)); yl(1, vs(B), COL.tealD, dy); if(showD) yl(2, told2 > .5 ? vs(2 * B) : "?", told2 > .5 ? COL.tealD : CX, dy * (hm && told2 <= 0 ? seg(e, .3, .8) : 1));
    /* the pairs: joined to both scales all the way */
    const past = IDX.far != null && k >= IDX.far, link = past ? 0 : k > isw ? .55 : 1; [[0, told0], [1, 1], [2, showD ? told2 : 0]].forEach(([i, o]) => {
      if(o <= .003) return; const p = pxy(i * A, i * B), a = [F.X(i * A), Y0], b = ym(i * B), lo = o * (past ? id === "far" && G.e < 1 ? 1 - seg(e, 0, .4) : 0 : link);
      if(lo > .003 && dist(a, p) > 1) sp.push(lnS("lv" + i, a, p, CP, { sw:2.2, dash:"6 5", o:lo, z:1 })); if(lo > .003 && dist(b, p) > 1) sp.push(lnS("lh" + i, b, p, CP, { sw:2.2, dash:"6 5", o:lo, z:1 }));
      const keep = !past || i === 0 || i === 1 && ["far", "draw"].includes(id); if(!keep) return; sp.push(dotS("p" + i, p, i ? CP : CS, u * (past && i === 1 ? .3 : .4), { o, z:4 }));
      if(sw > .9 && i === 2 && !past) ptS(sp, "q" + i, F, [i * A, i * B], { c:CP, r:.01, h:ptx(i * A, i * B), off:[1, .6], gap:u * .4, o:seg(sw, .92, 1) });
    });
    /* twice as far below the line, twice as far above it */
    if(hm){ const arc = (key, y, s, o, t) => { if(o <= .003) return; const a = F.X(A), b = F.X(2 * A), h = Math.min(u * 1.2, (b - a) * .5), m = (a + b) / 2; sp.push(rawS(key, `<path d="M${f1(a)} ${f1(y)}Q${f1(m)} ${f1(y + s * h * 1.7)} ${f1(b)} ${f1(y)}" fill="none" stroke="${COL.times}" stroke-width="2.6"/><path d="${arrow(b, y, .5, -s * .86, u * .24)}" fill="${COL.times}"/>`, { o, z:2 }), txS(key + "t", m, y + s * (h * .92 + fs * .55) + fs * .34, "× 2", { fs, c:COL.times, o, own:true, fix:true, z:3 })); }; arc("ar1", Y0 + u * 1.95, 1, seg(e, .4, .9)); arc("ar2", Oy - u * 2, -1, told2); }
    makeAfter(sp, k, F, R, A, B);
    G.F = F;
  }
  /* once there is a graph: the far point, the line, the check, the equation */
  function makeAfter(sp, k, F, R, A, B){
    const id = idAt(k), u = G.u, e = G.e, far = R.far, K = R.kv, eq = R.eq, n = i => IDX[i] != null && k >= IDX[i]; if(!n("far")) return;
    const fr = ST[IDX.far].ask ? rv(k, "far") : id === "far" ? ease(seg(e, .2, .9)) : 1, L = S.live, atDraw = id === "draw", mD = atDraw || id === "check" ? L && L.dm != null ? L.dm : K * .52 : K;
    /* what a small slip does: 1 mm at the near point, 1 mm at the far point */
    if(id === "far" && ST[k].ask && fr > 0){
      const O = F.P([0, 0]), near = [A, B], sl = u * .34, wedge = (key, p, c, t) => { const Pp = F.P(p), hi = [Pp[0], Pp[1] - sl], end = q => { const d = [q[0] - O[0], q[1] - O[1]], z = Math.min((F.R - O[0]) / Math.max(1e-6, d[0]), (O[1] - F.y) / Math.max(1e-6, -d[1])) * t; return [O[0] + d[0] * z, O[1] + d[1] * z]; }, a = end(Pp), b = end(hi); sp.push(pgS(key, [O, a, b], { fill:c + "33", z:1 }), plS(key + "l", [O, b], c, { sw:2.4, z:2, soft:true, dash:"7 5" }), plS(key + "k", [O, a], CLN, { sw:lw() * .7, z:2, soft:true, o:.8 }), { t:"cir", k:key + "c", x:hi[0], y:hi[1], r:u * .3, c, fill:"#fff", sw:2.6, z:4 }); };
      wedge("wn", near, CX, fr); wedge("wf", far, CG, fr);
    }
    if(id === "far" || atDraw || id === "check" || id === "grad"){ const o = atDraw || id === "check" || id === "grad" ? 1 : ST[k].ask ? 1 : fr; pt(sp, "far", F, far, id === "far" && ST[k].ask && fr < .5 ? CP : CG, { o, h:ptx(...far), off:id === "far" && fr < .5 ? [-1, .1] : [-.1, 1], gap:id === "far" && fr < .5 ? 0 : u * .5, z:4 }); if(id === "far" && ST[k].ask) ptS(sp, "nr", F, [A, B], { c:CP, r:u * .32, h:eq ? `(1, ${qT(R.k)})` : ptx(A, B), off:[1, .5] }); }
    if(eq || n("draw")) sp.push(dotS("p0", F.P([0, 0]), CS, u * .4, { z:4 }));
    if(n("draw")){
      if(atDraw){ const m = S.set.hand ? mD : K, t = S.set.hand ? 1 : ease(seg(e, .1, .9)), ok = L && L.dok; graphL(sp, F, m, 0, { t, from:0, sw:lw() * 1.05 }); if(S.set.hand && k === S.step && G.e >= 1 && !ok) sp.push(hdlS("dh", dhAt(F, m), CP, u * .62)); }
      else { const m = id === "check" ? lerp(S.set.hand && G.e < 1 ? mD : K, K, ease(seg(e, 0, .35))) : id === "live" ? liveK() : K; graphL(sp, F, m, 0); }
    }
    if(id === "check"){ const x = eq ? eqX(R) : r6(4 * A), y = r6(K * x), t = rv(k, "check"); xPill(sp, "cx", F, x, vs(x), CP, { o:seg(e, .4, .9) }); if(t < 1) sp.push(lnS("cv", F.P([x, 0]), [F.X(x), F.y], CX, { sw:2.4, dash:"3 6", o:seg(e, .4, .9) * (1 - t), z:2 })); if(t > 0){ pathS(sp, "cg", [[F.x, F.Y(y)], F.P([x, y])], t, CP, { o:.9 }); yPill(sp, "cy", F, y, vs(y), CP, { o:t }); pt(sp, "ck", F, [x, y], CG, { o:seg(t, .7, 1), h:ptx(x, y), off:[1, .7] }); } }
    if(id === "eq"){ const t = rv(k, "eq"); if(t > 0){ const m = 7; triS(sp, "tr", F, [(m - 1) * A, (m - 1) * B], [m * A, m * B], { ax:vs(A), ay:vs(B), o:t, mark:false }); eqLabS(sp, "el", F, Lk(K), `~y~ = [p]${kT(R)}[/]~x~`, CLN, { o:t, fs:u * 1.35, at:[.5, .42, .58, .34, .66], side:1, pri:8 }); } }
    if(id === "grad"){ const t = rv(k, "grad"); triS(sp, "tr", F, [0, 0], far, { ay:vs(far[1]), mark:false, o:1 }); sp.push(txS("tra", F.X(far[0] * .66), F.B - u * .5, vs(far[0]), { fs:u * .98, c:CO, own:true, fix:true, z:4 })); if(t > 0) eqLabS(sp, "el", F, Lk(K), eqTk(R.k), CLN, { o:t, fs:u * 1.35, at:[.5, .42, .58, .34, .66], side:1, pri:8 }); }
    if(id === "live") liveMark(sp, k, F, liveK());
  }
  const eqTk = k => `~y~ = ${k.v === 1 ? "" : `[p]${qT(k)}[/]`}~x~`;
  /* where the handle is on the line the class is turning */
  const dhAt = (F, m) => { const X = F.x1 / PAD, Y = F.y1 / PAD, x = Math.min(X * .8, Y * .92 / m); return F.P([x, m * x]); };
  function scEq(sp, k){
    const R = S.R, u = G.u, e = G.e, id = idAt(k), F = plotK(k, viewAt(k)), z = rv(k, "zero"); axU(sp, F, specF(R, 1)); axesL(sp, F); titles(sp, F, "~x~", "~y~", { yc:COL.ink });
    sp.forEach(s => { if(s.k === "xt" || s.k === "yt"){ s.cls = "mt"; s.fs = u * 1.35; } }); sp.find(s => s.k === "yt").x = F.x - u * .3;
    if(k <= IDX.far) sp.push(txS("eqb", F.X(R.X * .36), F.Y(R.Y * .78), eqTk(R.k), { fs:u * (k === 0 ? 2.2 : 1.6), c:CLN, fix:true, z:3 }));
    if(id === "zero"){ if(z < 1) sp.push({ t:"cir", k:"zc", x:F.x, y:F.B, r:u * .7, c:CX, sw:3, z:4, o:seg(e, .3, .8) * (1 - z) }); if(z > 0) sp.push(dotS("p0", F.P([0, 0]), CS, u * .4, { z:4, o:z })); if(z > 0) ptS(sp, "p0t", F, [0, 0], { c:CS, r:.01, h:"(0, 0)", off:[1, -.8], gap:u * .4, o:z }); }
    makeAfter(sp, k, F, R, 1, R.k.v); G.F = F;
  }
  const liveK = () => { const L = S.live, R = S.R; return L && L.fb != null ? L.fb / R.P.f[0] : L && L.ek != null ? L.ek : R.kv; };
  /* a point on the line that can be dragged, and the way to it from both axes */
  function liveMark(sp, k, F, m){
    const L = k === S.step && G.e >= 1 ? needLive() : S.live || { x:r6(F.x1 / PAD * .6) }, x = L.x, y = r6(m * x), u = G.u, off = y > F.y1; if(off) return;
    pathS(sp, "g1", [[F.X(x), F.B], F.P([x, y]), [F.x, F.Y(y)]], 1, CP); sp.push(hdlS("mk", F.P([x, y]), CP, u * .5)); pillS(sp, "mp", F.X(x), F.B + u * .1, vs(x), CP); yPill(sp, "my", F, y, n3(y), CG);
  }

  /* =====================================================================
     TAB 2: read it both ways
     ===================================================================== */
  function scRead(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), K = R.kv, sx = R.gx[1], sy = R.gy[1]; axU(sp, F, V.b); axesL(sp, F); titles(sp, F, axT(P.a), axT(P.b)); graphL(sp, F, K, 0); sp.push(dotS("p0", F.P([0, 0]), CS, u * .34, { z:3 })); G.F = F;
    const v = R.go[0], y = r6(K * v), w = R.ret[0], x = r6(w / K);
    if(id === "est"){ xPill(sp, "gx", F, v, vs(v), CP, { o:seg(e, .3, .8) }); unitBars(sp, F, rv(k, "est")); }
    if(id === "read"){ const t = rv(k, "read"), a = [F.X(v), F.B], b = F.P([v, y]), c = [F.x, F.Y(y)]; xPill(sp, "gx", F, v, vs(v), CP); pathS(sp, "g1", [a, b], ease(seg(e, .25, .95)), CP); pathS(sp, "g2", [b, c], t, CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(e, .8, 1), z:4 })); if(t < 1) sp.push(txS("gq", F.x - u * 1.1, F.Y(y) + u * .4, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4, o:seg(e, .7, 1) * (1 - seg(t, .6, .9)) })); yPill(sp, "gy", F, y, vs(rdV(y, sy)), CG, { o:seg(t, .85, 1) }); }
    if(id === "back"){ const t = rv(k, "back"), a = [F.x, F.Y(w)], b = F.P([x, w]), c = [F.X(x), F.B]; yPill(sp, "gy", F, w, vs(w), CP); pathS(sp, "g1", [a, b], ease(seg(e, .25, .95)), CP); pathS(sp, "g2", [b, c], t, CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(e, .8, 1), z:4 })); if(t < 1) sp.push(txS("gq", F.X(x), F.B + u * 1.25, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4, o:seg(e, .7, 1) * (1 - seg(t, .6, .9)) })); xPill(sp, "gx", F, x, vs(rdV(x, sx)), CG, { o:seg(t, .85, 1) }); }
    if(id === "exact"){ const a = [F.x, F.Y(w)], b = F.P([x, w]), c = [F.X(x), F.B], h = sx / 2, bx = z => F.X(z); sp.push(pgS("bd", [[bx(rdV(x, sx) - h / 2), F.B], [bx(rdV(x, sx) + h / 2), F.B], [bx(rdV(x, sx) + h / 2), F.y], [bx(rdV(x, sx) - h / 2), F.y]], { fill:"#ddd6fe", o:.75 * seg(e, .3, .9), z:0 })); yPill(sp, "gy", F, w, vs(w), CP); pathS(sp, "g1", [a, b, c], 1, CP); sp.push(dotS("gd", b, CP, u * .36, { z:4 })); xPill(sp, "gx", F, x, vs(rdV(x, sx)), CG); eqLabS(sp, "el", F, Lk(K), `~y~ = [p]${kT(R)}[/]~x~`, CLN, { fs:u * 1.3, at:[.86, .8, .74, .3], side:1, pri:6 }); }
    if(id === "live"){ const L = k === S.step && G.e >= 1 ? needLive() : S.live || { x:v, from:"a", hide:0 }, X = L.x, Y = r6(K * X), A = [F.X(X), F.B], M = F.P([X, Y]), B = [F.x, F.Y(Y)], ab = L.from !== "b", hid = !!L.hide; pathS(sp, "g1", ab ? hid ? [A, M] : [A, M, B] : hid ? [B, M] : [B, M, A], 1, CP); sp.push(hdlS("mk", M, CP, u * .5));
      if(ab){ pillS(sp, "mp", A[0], F.B + u * .1, vs(X), CP); hid ? sp.push(txS("gq", F.x - u * 1.1, B[1] + u * .4, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4 })) : yPill(sp, "my", F, Y, vs(rdV(Y, sy)), CG); }
      else { yPill(sp, "my", F, Y, vs(Y), CP); hid ? sp.push(txS("gq", A[0], F.B + u * 1.25, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4 })) : xPill(sp, "gx", F, X, vs(rdV(X, sx)), CG); } }
  }
  /* one of each, drawn to the same scale: how many of the small one make the big one */
  function unitBars(sp, F, t){
    const R = S.R, P = R.P, k = R.kv, u = G.u, big = Math.max(k, 1 / k); if(t <= 0 || big > 12 || P.own) return; const A = `1 ${uS(P.a) === P.a.n ? P.a.one : P.a.s}`, B = `1 ${uS(P.b) === P.b.n ? P.b.one : P.b.s}`, fs = u * .9, w = Math.min(F.w * .5, u * 13), h = u * 1.1, x0 = F.x + F.w * .06, y0 = F.y + F.h * .06 + fs, more = k > 1, [T1, T2] = more ? [A, B] : [B, A], c1 = more ? COL.ink : COL.tealD, c2 = more ? COL.tealD : COL.ink, sw = w / big; let g = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="${c1}" opacity=".85"/>`;
    for(let i = 0; i < Math.ceil(big - 1e-9); i++){ const W = Math.min(sw, w - i * sw); g += `<rect x="${f1(x0 + i * sw)}" y="${f1(y0 + h * 1.35)}" width="${f1(Math.max(1, W - 1.5))}" height="${f1(h)}" rx="3" fill="${c2}" opacity="${i ? .28 : .85}"/>`; }
    sp.push(rawS("ub0", `<rect x="${f1(x0 - u * .5)}" y="${f1(y0 - fs * 1.5)}" width="${f1(w + u)}" height="${f1(h * 2.35 + fs * 3)}" rx="${f1(u * .5)}" fill="#fff" stroke="#e2e8f0" stroke-width="1.5"/>${g}`, { z:3, o:t }), txS("ub1", x0, y0 - fs * .38, T1, { cls:"ui", a:"start", fs, c:c1, o:t, own:true, fix:true, z:4 }), txS("ub2", x0, y0 + h * 2.35 + fs * 1.05, T2, { cls:"ui", a:"start", fs, c:c2, o:t, own:true, fix:true, z:4 }));
  }

  /* =====================================================================
     TAB 3: off the edge
     ===================================================================== */
  function scEdge(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), K = R.kv, { v, base, mult } = R.off, y0 = r6(K * base), y = r6(K * v); axes2(sp, F, V); axesL(sp, F); titles(sp, F, axT(P.a), axT(P.b)); graphL(sp, F, K, 0); sp.push(dotS("p0", F.P([0, 0]), CS, u * .36, { z:4 })); G.F = F;
    const zo = V.b.X / R.X > 1 || V.a.X / R.X > 1;
    /* the first graph, as a corner of the longer one */
    if(zo && k > 0){ const a = F.P([R.X * PAD, R.Y * PAD]), o = id === "why" ? 1 - seg(e, .5, .9) : id === "zoom" ? 1 : .8, big = a[0] - F.x > 3; if(big && o > .01) sp.push(pgS("old", [[F.x, F.B], [a[0], F.B], a, [F.x, a[1]]], { fill:"#ede9fe", c:CP, sw:2.2, dash:"6 5", o:o * .75 * seg(V.t < 1 ? V.t : 1, .02, .2), z:0 })); }
    if(id === "stuck"){ const t = rv(k, "stuck"), a = [F.X(base), F.B], b = F.P([base, y0]), c = [F.x, F.Y(y0)]; if(t < 1) sp.push(linS("off", [F.R - u * 1.2, F.B - u * 1.1], [F.R + u * .9, F.B - u * 1.1], CX, { sw:3, z:3, o:seg(e, .3, .8) * (1 - t) }), txS("offt", F.R - u * 1.5, F.B - u * .78, uv(P.a, v), { a:"end", fs:u * 1.1, c:CX, own:true, fix:true, z:3, o:seg(e, .3, .8) * (1 - t) })); if(t > 0){ xPill(sp, "gx", F, base, vs(base), CP, { o:seg(t, 0, .2) }); pathS(sp, "g1", [a, b, c], seg(t, .1, .8), CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(t, .4, .6), z:4 })); yPill(sp, "gy", F, y0, vs(y0), CG, { o:seg(t, .8, 1) }); } }
    if(id === "zoom"){ const z = ST[k].ask ? rv(k, "zoom") : e; pt(sp, "b1", F, [base, y0], CP, { h:F.X(base) - F.x > u * 3 ? ptx(base, y0) : "", off:[1, .5], r:u * .34 }); if(z > .5) pt(sp, "b2", F, [v, y], CG, { o:seg(z, .75, 1), h:ptx(v, y), off:[1, .5] }); }
    if(id === "two"){ const [t, parts] = R.two, z = rv(k, "two"), n = parts.length; let a = 0, i = 0; parts.forEach((p, j) => { const b = r6(a + p), tt = seg(z, j / n, (j + 1) / n); if(tt > 0) triS(sp, "tr" + j, F, [a, r6(K * a)], [b, r6(K * b)], { ax:vs(p), ay:vs(r6(K * p)), t:tt, mark:false }); a = b; i++; }); xPill(sp, "gx", F, t, vs(t), CP, { o:seg(e, .5, .95) }); if(z > .9) pt(sp, "b2", F, [t, r6(K * t)], CG, { o:seg(z, .9, 1), h:ptx(t, r6(K * t)), off:[-1, -.3] }); }
    if(id === "why"){ const z = rv(k, "why"); if(z > 0){ ptS(sp, "oo", F, [0, 0], { c:CS, r:.01, h:"(0, 0)", off:[1, -.55], gap:u * .5, o:z }); sp.push({ t:"cir", k:"oc", x:F.x, y:F.B, r:u * .8, c:CS, sw:3, z:4, o:z }); const b = [base, y0]; pt(sp, "b1", F, b, CP, { o:z, h:ptx(...b), off:[1, .5], r:u * .34 }); pt(sp, "bh", F, [r6(base / 2), r6(y0 / 2)], CP, { o:z, h:ptx(r6(base / 2), r6(y0 / 2)), off:[1, .5], r:u * .34 }); } }
    if(id === "live") liveMark(sp, k, F, K);
  }

  /* =====================================================================
     TAB 4: does it start at zero?
     ===================================================================== */
  function scZero(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), m = R.m.v, live = id === "live", L = live ? k === S.step && G.e >= 1 ? needLive() : S.live || { x:R.v <= 20 ? R.v : 20, c:R.c } : null, c = live ? L.c : R.c, f = x => r6(m * x + c), v = R.v, v2 = R.v2, n = v2 / v; axes2(sp, F, V); axesL(sp, F); titles(sp, F, axT(P.a), axT(P.b)); G.F = F;
    graphL(sp, F, m, c); const cT = vs(r6(c)), hollow = o => sp.push({ t:"cir", k:"o0", x:F.x, y:F.B, r:u * .42, c:CX, fill:"#fff", sw:2.8, z:4, o });
    const s0 = (o) => { sp.push(dotS("c0", F.P([0, c]), CS, u * .4, { z:4, o:o == null ? 1 : o })); };
    if(k > 0 && !live && id !== "read") yPill(sp, "yc", F, c, cT, CS, { o:F.Y(0) - F.Y(c) > u * 1.1 ? 1 : 0 });
    if(!live && id !== "read" && k > 0) s0();
    if(id === "read"){ const y = f(v), a = [F.X(v), F.B], b = F.P([v, y]), z = [F.x, F.Y(y)], t = seg(e, .1, .9); xPill(sp, "gx", F, v, vs(v), CP); pathS(sp, "g1", [a, b, z], t, CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(t, .4, .6), z:4 })); yPill(sp, "gy", F, y, vs(y), CG, { o:seg(t, .9, 1) }); }
    if(id === "try" || id === "start"){
      const t = id === "start" ? 1 : rv(k, "try"), y = f(v), Y = f(v2), z = r6(n * y);
      pt(sp, "b1", F, [v, y], CP, { r:u * .34, h:t < .3 || id === "start" ? "" : ptx(v, y), off:[-.4, -1] });
      if(id === "try" && t > 0){ const w = seg(t, .55, .95), inn = seg(F.R - F.X(v2), 0, u * 2); if(w > 0){ sp.push(plS("ray", [F.P([0, 0]), lerp2(F.P([0, 0]), F.P([v2, z]), w)], CX, { sw:lw() * .8, dash:"8 6", z:2, soft:true })); pt(sp, "bad", F, [v2, z], CX, { o:seg(t, .85, 1), h:`${vs(n)} × ${vs(y)} = ${vs(z)}`, off:[-1, 0] }); } xPill(sp, "gx", F, v2, vs(v2), CP, { o:seg(t, .6, .9) * inn }); pt(sp, "b2", F, [v2, Y], CG, { o:seg(t, .7, 1) * inn, h:vs(Y), off:[0, 1] }); }
      if(id === "start"){ const a = ST[k].ask ? rv(k, "start") : seg(e, .3, 1), w = clamp(F.w * .045, 9, u * 1.7), bar = (key, x, y0, y1, fill, o) => { const p = F.P([x, y0]), q0 = F.P([x, y1]); if(o > .01 && p[1] - q0[1] > .5) sp.push(pgS(key, [[p[0] - w / 2, p[1]], [p[0] + w / 2, p[1]], [p[0] + w / 2, q0[1]], [p[0] - w / 2, q0[1]]], { fill, c:"#fff", sw:1.4, o, z:3 })); };
        const o0 = seg(e, .3, .8); bar("s1", v, 0, c, "#1d4ed8", o0); bar("t1", v, c, y, "#f97316", o0); bar("s2", v2, 0, c, "#1d4ed8", o0); bar("t2", v2, c, lerp(c, Y, ST[k].ask ? a : a), "#f97316", o0); xPill(sp, "gx", F, v2, vs(v2), CP); xPill(sp, "gx0", F, v, vs(v), CP);
        const lab = (key, x, y, h, col, o, d) => { const fs = u * 1.02, W = txW(h, fs), px = F.X(x) + d * (w / 2 + W / 2 + u * .45); sp.push(txS(key, px, F.Y(y) + fs * .34, h, { fs, c:col, o, own:true, fix:true, z:4, bg:"#ffffff" })); }; const lift = Math.max(0, u * 1.5 - (F.Y(c / 2) - F.Y((c + Y) / 2))) / F.sy; lab("l2", v2, (c + Y) / 2 + lift, ST[k].ask && a < .5 ? "?" : `${vs(r6(y - c))} × ${vs(n)} = ${vs(r6(Y - c))}`, ST[k].ask && a < .5 ? CX : CO, o0, -1); if(F.Y(0) - F.Y(c) > u * .7) lab("l1", v2, c / 2, cT, CS, o0, -1);
        if(a > .8) pt(sp, "b2", F, [v2, Y], CG, { o:seg(a, .8, 1), h:vs(Y), off:[-.6, -1] }); }
    }
    if(id === "name" || id === "test"){ hollow(seg(e, .4, .9)); }
    if(id === "change"){ const t = rv(k, "change"), x0 = 20, x1 = 30; triS(sp, "tr", F, [x0, f(x0)], [x1, f(x1)], { ax:"+ 10", ay:t > .5 ? `+ ${vs(r6(10 * m))}` : "?", o:seg(e, .3, .9), mark:false }); }
    if(live){
      const x = L.x, y = f(x), Y = f(2 * x), z = r6(2 * y), same = Math.abs(c) < 1e-9; if(!same) hollow(1);
      sp.push(plS("ray", [F.P([0, 0]), F.P([2 * x, z])].map((p, i) => i && p[1] < F.y ? lerp2(F.P([0, 0]), p, (F.B - F.y) / (F.B - p[1])) : p), same ? CG : CX, { sw:lw() * .75, dash:"8 6", z:2, soft:true }));
      if(z <= F.y1) pt(sp, "bad", F, [2 * x, z], same ? CG : CX, { h:same ? "" : `2 × ${vs(y)} = ${vs(z)}`, off:[-1, -.3] }); pt(sp, "b2", F, [2 * x, Y], CG, { h:vs(Y), off:[.8, .8] });
      sp.push(hdlS("mk", F.P([x, y]), CP, u * .5), hdlS("hc", F.P([0, c]), CS, u * .52)); sp.push(lnS("gv", F.P([x, y]), [F.X(x), F.B], CP, { sw:2.2, dash:"6 5", z:1 }), lnS("gv2", F.P([2 * x, Math.min(z, F.y1)]), [F.X(2 * x), F.B], COL.soft, { sw:2, dash:"4 5", z:1 })); pillS(sp, "mp", F.X(x), F.B + u * .1, vs(x), CP); xPill(sp, "gx", F, 2 * x, vs(2 * x), COL.muted); yPill(sp, "yc", F, c, cT, CS);
    }
  }

  /* =====================================================================
     TAB 5: swap the axes. The graph turns over its diagonal: (x, y) becomes (y, x)
     ===================================================================== */
  function scSwap(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), live = id === "live", L = live ? k === S.step && G.e >= 1 ? needLive() : S.live || { x:r6(R.X * .6), fl:1 } : null, z = live ? L.fl : id === "two5" ? rv(k, "two5") : k > 0 ? 1 : 0, l = leftS(), b = boxAt(k), top = u * 2.1, bot = u * BOT(), sd = Math.max(70, Math.min(b.w - l - u * 1.6, b.h - top - bot)), x0 = b.x + l + Math.max(0, (b.w - l - u * 1.6 - sd) / 2), y1 = b.y + top + Math.max(0, (b.h - top - bot - sd) / 2), B = y1 + sd, Xw = R.X * PAD, Yw = R.Y * PAD, C = Math.cos(Math.PI * z), K = R.kv;
    G.rc = { x0:x0 - l, x1:x0 + sd + u * 1.4, y0:b.y, y1:b.y + b.h }; const T = (p, q) => { const s = (p + q) / 2, d = (p - q) / 2 * C; return [x0 + (s + d) * sd, B - (s - d) * sd]; }, D = (p, q) => { const s = (p + q) / 2, d = (p - q) / 2 * C; return [s + d, -(s - d)]; };
    let m = "", M = ""; const ln = (a, c, w) => `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`; const small = R.gx[1] / Xw * sd >= 4.2, smY = R.gy[1] / Yw * sd >= 4.2;
    if(small) ticks(0, Xw, R.gx[1]).forEach(x => { m += ln(T(x / Xw, 0), T(x / Xw, 1)); }); if(smY) ticks(0, Yw, R.gy[1]).forEach(y => { m += ln(T(0, y / Yw), T(1, y / Yw)); }); ticks(0, Xw, R.gx[0]).forEach(x => { M += ln(T(x / Xw, 0), T(x / Xw, 1)); }); ticks(0, Yw, R.gy[0]).forEach(y => { M += ln(T(0, y / Yw), T(1, y / Yw)); });
    sp.push(rawS("grid", `<path d="${m}" stroke="#e6ecf3" stroke-width="1" fill="none"/><path d="${M}" stroke="#c3cedc" stroke-width="1.2" fill="none"/>`, { z:0 }));
    const O = [x0, B], ua = unit2(T(0, 0), Math.abs(C) < 1e-6 ? T(1, 1) : T(1, 0)), ub = unit2(T(0, 0), Math.abs(C) < 1e-6 ? T(1, 1) : T(0, 1)); axisS(sp, "ax0", O, ua, dist(T(0, 0), T(1, 0)), COL.ink); axisS(sp, "ay0", O, ub, dist(T(0, 0), T(0, 1)), COL.tealD);
    /* a number gives way to the label of the point that is being moved */
    const mv = live && (z < .02 || z > .98) ? T(L.x / Xw, K * L.x / Yw) : null, under = (p, side, w) => !!mv && (Math.abs(p[0] - x0) < 2 && (z < .5) === (side === 1) ? Math.abs(p[1] - mv[1]) < u * 1.15 : Math.abs(p[1] - B) < 2 && Math.abs(p[0] - mv[0]) < w / 2 + u * 2.1);
    const fs = u * .84, on = seg(Math.abs(C), .45, .85), num = (v, M0, W, side, key) => { const st = thin(M0, sd / W, Math.max(fs * 1.5, txW(vs(Math.floor(W / M0) * M0), fs) + u * .6)); ticks(0, W, st).forEach((x, i) => { const p = side ? T(0, x / W) : T(x / W, 0), d = side ? D(-1, 0) : D(0, -1), h = vs(x), w = txW(h, fs); if(on > .003 && !under(p, side ? 1 : 0, w)) sp.push(txS(key + i, p[0] + d[0] * (w / 2 + u * .42), p[1] + d[1] * u * .82 + fs * .34, h, { fs, c:side ? COL.tealD : COL.ink, o:on, own:true, fix:true, halo:false, z:1 })); }); };
    num(0, R.gx[0], Xw, 0, "na"); num(0, R.gy[0], Yw, 1, "nb");
    const tA = axT(P.a), tB = axT(P.b), bott = z < .5; const lo = seg(Math.abs(C), .3, .8); sp.push(txS("xt", x0 + sd / 2, B + u * (G.card ? 2.3 : 3.15), bott ? tA : tB, { cls:"ui", fs:tSz(bott ? tA : tB, sd + l * .5), c:bott ? COL.ink : COL.tealD, o:lo, own:true, fix:true, z:2 }), txS("yt", x0 - l + u * .4, y1 - u * .95, bott ? tB : tA, { cls:"ui", a:"start", fs:tSz(bott ? tB : tA, sd + l * .5), c:bott ? COL.tealD : COL.ink, o:lo, own:true, fix:true, z:2 }));
    const e1 = Math.min(1, Yw / K / Xw), pE = T(e1, e1 * Xw * K / Yw); sp.push(plS("line", [O, pE], CLN, { sw:lw() * 1.12, z:2, soft:true }), dotS("p0", O, CS, u * .36, { z:4 })); if(z > 0 && z < 1) sp.push(plS("dg", [O, [x0 + sd, y1]], COL.soft, { sw:1.8, dash:"5 6", z:1, soft:true }));
    G.F = z < .5 ? plotF({ x:x0, y:y1, w:sd, h:sd }, { x0:0, x1:Xw, y0:0, y1:Yw }) : plotF({ x:x0, y:y1, w:sd, h:sd }, { x0:0, x1:Yw, y0:0, y1:Xw }); const F = G.F;
    if(!live && id !== "grad" && id !== "mean"){ const x = r6(P.f[0] * 6), y = r6(P.f[1] * 6), p = T(x / Xw, y / Yw); sp.push(dotS("pp", p, CP, u * .4, { z:4 })); const h = bott ? ptx(x, y) : ptx(y, x), w = txW(h, u * 1.05); sp.push(txS("ppt", p[0] + w / 2 + u * .7, p[1] + u * .9, h, { fs:u * 1.05, c:CP, o:lo, own:true, fix:true, cnt:true, z:4 })); }
    if(id === "grad" || id === "mean"){ const [A, Bv] = P.f, j = 6; triS(sp, "tr", F, [j * Bv, j * A], [(j + 1) * Bv, (j + 1) * A], { ax:vs(Bv), ay:vs(A), o:seg(e, .3, .9), mark:false }); }
    if(live){ const p = bott ? L.x : r6(K * L.x), y = bott ? r6(K * L.x) : L.x; if(z < .02 || z > .98){ pathS(sp, "g1", [[F.X(p), F.B], F.P([p, y]), [F.x, F.Y(y)]], 1, CP); pillS(sp, "mp", F.X(p), F.B + u * .1, n3(p), CP); yPill(sp, "my", F, y, n3(y), CG); } sp.push(hdlS("mk", T(L.x / Xw, K * L.x / Yw), CP, u * .5)); }
  }
  function leftS(){ const u = G.u, R = S.R, fs = u * .9; return Math.max(...[[R.X, R.gx[0]], [R.Y, R.gy[0]]].map(([X, M]) => txW(vs(Math.floor(X / M + 1e-9) * M), fs, "ui"))) + u * 1.5; }

  function sceneRaw(k){
    const sp = [], q = S.q; [null, q.kind === "eq" ? scEq : scMake, scRead, scEdge, scZero, scSwap][q.tab](sp, k); return sp;
  }

  /* =====================================================================
     THE CARDS BESIDE THE BOARD
     ===================================================================== */
  const cv = (v, u, c) => `<b class="${c || ""}">${v} <small>${uS(u)}</small></b>`;
  const convH = (a, mid, b) => `<div class="conv${G.wide ? "" : " row"}">${a}<i>${mid}</i>${b}</div>`;
  const SHOWB = `<div class="ovBtns">${chip("done", 1, "Show me", " go")}</div>`;
  /* a sum is kept on one line, but not when it is longer than its card (a typed unit can have a long name): then it breaks before =, then at the other signs, then between any two words */
  let cardsH = "";
  const LOOSE = [[/\u00a0([=≈])\u00a0/g, " $1\u00a0"], [/\u00a0([×÷])\u00a0/g, " $1\u00a0"], [/\u00a0(?![\d(])/g, " "]];
  function onDraw(){
    const o = $("bOv"); let ch = false; if(o.innerHTML === cardsH) return;
    o.querySelectorAll(".ovCard").forEach(c => { for(const [re, to] of LOOSE){ if(c.scrollWidth <= c.clientWidth + 1) break; const w = document.createTreeWalker(c, 4); for(let n = w.nextNode(); n; n = w.nextNode()) { const t = n.data.replace(re, to); if(t !== n.data){ n.data = t; ch = true; } } } });
    if(ch) renderOverlay();                                    /* a card that is now taller is fitted to the board again */
    cardsH = o.innerHTML;
  }
  function drawCard(){
    const L = needLive(), far = S.R.far; return L.dok ? `<div class="vHead">That’s it</div>${vsay(`The line goes through (0, 0) and ${PTT(...far)}.`, "good")}` : `<div class="vHead">Turn the line</div><div class="vSay ask">Drag its end. It has to go through (0, 0) and ${PTT(...far)}.</div>${SHOWB}`;
  }
  /* the numbers the class can change: the second half of the fact, or the k of y = kx */
  const KS = [[1, 10], [1, 5], [1, 4], [1, 3], [2, 5], [1, 2], [3, 5], [2, 3], [3, 4], [4, 5], [1, 1], [6, 5], [5, 4], [3, 2], [8, 5], [2, 1], [5, 2], [3, 1], [18, 5], [4, 1], [5, 1], [6, 1], [8, 1], [10, 1], [12, 1], [15, 1], [20, 1]].map(z => rat(...z));
  const fbS = B => B >= 100 ? 50 : B >= 40 ? 5 : B >= 5 ? 1 : B >= 1.5 ? .5 : .1;
  function makeCard(){
    const L = needLive(), R = S.R, x = L.x, m = liveK(), y = r6(m * x);
    if(R.eq){ const k = L.kr, i = KS.findIndex(z => z.v > k.v - 1e-9); return `<div class="conv row"><b>${x_} = ${vs(x)}</b><b class="y">${y_} = ${n3(y)}</b></div>${vsay(`${qH(k)} × ${vs(x)} ${eq3(y)}`)}${stepr("ek", EQ(`${y_} = `) + "", PU(k.v === 1 ? "1" : qH(k)) + x_, i <= 0, k.v >= KS[KS.length - 1].v - 1e-9)}${vsay(`The gradient is ${qH(k)}: ${k.v > 1 ? `every 1 across is ${n3(k.v)} up` : k.v === 1 ? "every 1 across is 1 up" : `every ${k.d} across is ${k.n} up`}.`)}<div class="ovBtns">${gBtn}</div>`; }
    const P = R.P, [A, B] = P.f, ch = Math.abs(L.fb - B) > 1e-9, s = fbS(B);
    return convH(cv(vs(x), P.a), ch ? "would be" : P.ex && ex3(y) ? "is" : "is about", cv(n3(y), P.b, "y")) + stepr("fb", `${uv(P.a, A)} ${ch ? "would be" : "is" + (P.ex ? "" : " about")}`, uv(P.b, r6(L.fb)).replace(/\u00a0(?!\d)/g, " "), L.fb - s < B * .3, L.fb + s > B * 1.7).replace('"stepr"', '"stepr two"') + vsay(ch ? P.own ? `Gradient: ${vs(r6(L.fb))} ÷ ${vs(A)} ${eq3(m)}. The line turns, but it still starts at (0, 0).` : `That isn’t true of ${P.a.n}. But the line still starts at (0, 0).` : `Gradient: ${vs(B)} ÷ ${vs(A)} ${eq3(m)}. That is the ${P.b.n} for every ${P.a.one}.`) + `<div class="ovBtns">${ch ? chip("fact", 1, "The real fact", " go") : ""}${gBtn}</div>`;
  }
  function readCard(){
    const L = needLive(), R = S.R, P = R.P, K = R.kv, x = L.x, y = r6(K * x), ab = L.from !== "b", h = L.hide, sx = R.gx[1], sy = R.gy[1], q = `<b class="u">? <small>${uS(ab ? P.b : P.a)}</small></b>`;
    const near = !(P.ex && onG(ab ? y : x, ab ? sy : sx)), ans = ab ? cv(vs(rdV(y, sy)), P.b, "y") : cv(vs(rdV(x, sx)), P.a);
    return convH(ab ? cv(vs(x), P.a) : cv(vs(y), P.b, "y"), h || !near ? "is" : "is about", h ? q : ans) + (h ? `<div class="vSay ask">${ab ? "Up to the line, then across." : "Across to the line, then down."}</div>` : vsay(ab ? `${vs(x)} × ${n3(K)} ${eq3(y)}` : `${vs(y)} ÷ ${n3(K)} ${eq3(x)}`)) + `<div class="ovBtns">${h ? chip("show", 1, "Show", " go") : chip("next1", 1, "Ask another", " go")}${h ? chip("next1", 1, "Another") : chip("cover", 1, "Cover it")}</div>`;
  }
  const NS = [2, 3, 5, 10, 100, 1000];
  function edgeCard(){
    const L = needLive(), R = S.R, P = R.P, y = r6(R.kv * L.x), n = L.n, sm = !G.wide;
    return ratioT(P, [[vs(L.x), n3(y)], [vs(r6(L.x * n)), n3(r6(y * n)), "sum"]], [`× ${vs(n)}`]) + `<div class="ovBtns">${NS.map(z => chip("n", z, `× ${vs(z)}`, n === z ? " on" : "")).join("")}</div>` + (sm ? "" : vsay(L.x * n > R.X ? `${uv(P.a, r6(L.x * n))} is off the graph. You can still work it out.` : `${uv(P.a, r6(L.x * n))} is on the graph too. Check it.`));
  }
  function zeroCard(){
    const L = needLive(), R = S.R, P = R.P, c = r6(L.c), f = v => r6(R.m.v * v + c), x = L.x, y = f(x), Y = f(2 * x), same = Math.abs(c) < 1e-9;
    return `<table class="rtp"><tr><th>${uS(P.a)}</th><th>${uS(P.b)}</th></tr><tr><td>${vs(x)}</td><td class="cT">${vs(y)}</td></tr><tr class="sum"><td>${vs(2 * x)}</td><td>${vs(Y)}</td></tr></table>` + vsay(same ? `Twice ${vs(y)} is ${vs(2 * y)}. Now you can multiply: this is direct variation.` : `Twice ${vs(y)} is ${vs(2 * y)}, but the line is at ${vs(Y)}.`, same ? "good" : "") + stepr("c", "start", vs(c), c <= 0, c >= cMax()) + (Math.abs(c - R.c) > 1e-6 ? `<div class="ovBtns">${chip("c0", 1, `Back to ${vs(R.c)}`)}</div>` : "");
  }
  function swapCard(){
    const L = needLive(), R = S.R, P = R.P, [A, B] = P.f, sw = L.fl > .5, K = R.kv, y = r6(K * L.x), a = cv(n3(L.x), P.a), b = cv(n3(y), P.b, "y"), g = sw ? FR(vs(A), vs(B)) : FR(vs(B), vs(A));
    return convH(sw ? b : a, P.ex && ex3(y) ? "is" : "is about", sw ? a : b) + `<div class="ovBtns">${chip("swap", 1, "Swap the axes", " go")}</div>` + vsay(`Gradient: ${g} ${eq3(sw ? 1 / K : K)}<br>That is the ${sw ? P.a.n : P.b.n} for every ${sw ? P.b.one : P.a.one}.`);
  }

  /* =====================================================================
     EXPLORE, AND THE HANDS ON THE BOARD
     ===================================================================== */
  const cMax = () => { const R = S.R; return R.P.own ? r6(R.c * 1.25) : R.c === 32 ? 48 : r6(R.c * 1.2); }, cStep = () => { const R = S.R; return R.c === 32 ? 4 : R.c === 273 ? 21 : r6(R.c / 8); };
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    if(q.tab === 1) return S.live = Object.assign({ x:r6(R.eq ? R.X * .4 : R.P.f[0] * 6), dm:R.kv * .52, dok:false }, R.eq ? { ek:R.k.v, kr:R.k } : { fb:R.P.f[1] });
    if(q.tab === 2) return S.live = { x:R.go[0], from:"a", hide:0 };
    if(q.tab === 3) return S.live = { x:R.off.base, n:NS.includes(R.off.mult) ? R.off.mult : 10 };
    if(q.tab === 4) return S.live = { x:R.v <= R.X / 2 ? R.v : r6(R.X * .4), c:R.c };
    return S.live = { x:r6(R.P.f[0] * 6), fl:1 };
  }
  const sn = (v, s) => r6(Math.round(v / s) * s);
  /* how far along the marker can go, and in what steps */
  function limX(){
    const q = S.q, R = S.R, sx = R.gx[1]; if(q.tab === 4) return [sx, r6(Math.floor(R.X / 2 / sx + 1e-9) * sx), sx];
    const m = q.tab === 1 ? liveK() : R.kv, hi = Math.min(R.X, R.Y * PAD / m), st = R.eq ? .5 : rdS(sx); return [0, r6(Math.floor(hi / st + 1e-9) * st), st];
  }
  const setX = v => { const [a, b, s] = limX(); needLive().x = r6(clamp(sn(v, s), a, b)); };
  const setY = y => { const R = S.R, s = rdS(R.gy[1]), L = needLive(); L.x = clamp(sn(y, s), 0, Math.min(R.Y, r6(R.kv * R.X))) / R.kv; };
  const setC = c => { const L = needLive(), s = cStep(); L.c = r6(clamp(sn(c, s), 0, cMax())); if(Math.abs(L.c - S.R.c) < s * .5) L.c = S.R.c; };
  const inF = (p, F) => F && p[0] > F.x - leftW() && p[0] < F.R + G.u * 1.4 && p[1] > F.y - G.u && p[1] < F.B + G.u * 3;
  /* turning the line: when it is close enough to the far point it clicks into place */
  function turnTo(m){
    const L = needLive(), R = S.R, K = R.kv, F = G.F; if(L.dok) return; L.dm = clamp(m, K * .12, K * 6);
    const O = F.P([0, 0]), P = F.P(R.far), d = unit2(O, F.P([1, L.dm])), c = Math.abs((P[0] - O[0]) * d[1] - (P[1] - O[1]) * d[0]); if(c < G.u * .6) doneDraw();
  }
  function doneDraw(){ const L = needLive(); L.dm = S.R.kv; L.dok = true; hintKey = ""; topSig = ""; workFit = ""; REST.clear(); }
  function handDown(p){
    if(!liveOn()) return false; const F = G.F, q = S.q, L = needLive(); if(!inF(p, F)) return false;
    if(curId() === "draw"){ if(L.dok) return false; S.drag = { turn:true }; handMove(p); return true; }
    if(q.tab === 4){ const h = hitHandle(p); if(h && h.k === "hc" || !h && p[0] < F.x + G.u * .6){ S.drag = { c:true, d:h ? p[1] - F.Y(L.c) : 0 }; if(!h) handMove(p); return true; } }
    if(q.tab === 2){ const y = S.R.kv * L.x, M = F.P([L.x, y]), near = dist(p, M) < G.u * 1.6, side = p[0] < F.x + G.u * .6 || !near && L.from === "b" && Math.abs(p[1] - M[1]) < 16 && p[0] < M[0]; if(near) S.drag = { x:L.from !== "b", y:L.from === "b", d:L.from === "b" ? p[1] - M[1] : p[0] - M[0] }; else { L.from = side ? "b" : "a"; S.drag = { x:!side, y:side, d:0 }; handMove(p); } return true; }
    const at = q.tab === 5 && L.fl > .5 ? F.X(S.R.kv * L.x) : F.X(L.x), nr = Math.abs(p[0] - at) < 40; S.drag = { x:true, d:nr ? p[0] - at : 0 }; if(!nr) handMove(p); return true;
  }
  function handMove(p){
    const D = S.drag, F = G.F, L = needLive(); if(!D || !F) return;
    if(D.turn){ const x = Math.max(F.ix(p[0]), F.x1 * .02), y = Math.max(F.iy(p[1]), 0); if(dist(p, [F.x, F.B]) > G.u * 1.5) turnTo(y / x); return; }
    if(D.c){ setC(F.iy(p[1] - D.d)); return; } if(D.y){ setY(F.iy(p[1] - D.d)); return; }
    const v = F.ix(p[0] - D.d); setX(S.q.tab === 5 && L.fl > .5 ? v / S.R.kv : v);
  }
  function handUp(){}
  const handOver = p => liveOn() && inF(p, G.F) && !(curId() === "draw" && S.live && S.live.dok) ? "grab" : "";
  function ask1(){
    const L = needLive(), R = S.R, ab = Math.random() < .5; let x = L.x; for(let i = 0; i < 40; i++){ x = ab ? r6(rnd(2, Math.round(R.X / R.gx[1])) * R.gx[1]) : rnd(2, Math.round(Math.min(R.Y, R.kv * R.X) / R.gy[1])) * R.gy[1] / R.kv; if(Math.abs(x - L.x) > R.X * .12 && x <= R.X + 1e-9 && x > R.X * .12) break; }
    L.from = ab ? "a" : "b"; L.hide = 1; goLive({ x }, 600);
  }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, R = S.R, d = +v;
    if(act === "grapher"){ toGrapher(); return; }
    if(act === "done"){ goLive({ dm:R.kv }, 700, doneDraw); return; }
    if(act === "fb" || act === "fact"){ const B = R.P.f[1], s = fbS(B), t = act === "fact" ? B : (z => Math.abs(z - B) < s * .5 ? B : r6(z))(L.fb + d * s), m = t / R.P.f[0], hi = Math.min(R.X, R.Y * PAD / m), st = rdS(R.gx[1]); goLive({ fb:t, x:Math.min(L.x, r6(Math.floor(hi / st + 1e-9) * st)) }, 480); return; }
    if(act === "ek"){ const k = L.kr.v, i = d > 0 ? KS.findIndex(z => z.v > k + 1e-9) : KS.map(z => z.v < k - 1e-9).lastIndexOf(true); if(i < 0) return; L.kr = KS[i]; const m = KS[i].v, hi = Math.min(R.X, R.Y * PAD / m); goLive({ ek:m, x:Math.min(L.x, r6(Math.floor(hi * 2 + 1e-9) / 2)) }, 480); return; }
    if(act === "show"){ L.hide = 0; draw(); return; } if(act === "cover"){ L.hide = 1; draw(); return; } if(act === "next1"){ ask1(); return; }
    if(act === "n"){ L.n = +v; draw(); return; }
    if(act === "c" || act === "c0"){ const s = cStep(), t = act === "c0" ? R.c : clamp(sn(L.c + d * s, s), 0, cMax()); goLive({ c:Math.abs(t - R.c) < s * .5 ? R.c : t }, 480); return; }
    if(act === "swap"){ goLive({ fl:L.fl > .5 ? 0 : 1 }, 1700); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(), q = S.q;
    if(curId() === "draw"){ turnTo(L.dm + d * S.R.kv * .04); draw(); return true; }
    if(q.tab === 4){ setC(L.c + d * cStep()); draw(); return true; }
    if(q.tab === 2 && L.from === "b") setY(S.R.kv * L.x + d * rdS(S.R.gy[1])); else setX(L.x + d * limX()[2]); draw(); return true;
  }
  function toGrapher(){
    if(!window.MMTBeside) return; const R = S.R, m = liveK(), n4 = v => +(+v).toPrecision(8), L = needLive(), k = R.eq ? L.kr.d === 1 ? n4(L.kr.n) : `${L.kr.n}/${L.kr.d}` : n4(m), t = r6(R.gx[0]);
    window.MMTBeside.open("grapher", [["e", `y = ${k === 1 ? "" : k}x`, 3, 0, { tb:{ f:"0", s:String(t), n:6, m:"++" } }]], { x:R.X * .46, y:R.Y * .46, a:R.X * .62, b:R.Y * .62, q:0 });
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, P = R.P, fig = (w, h) => cardFig(w || 460, h || 236, 13);
    if(R.eq) return { t:"Graph an equation", s:"Direct variation", slot:eqK(R), fig:fig(), note:"How many points do you need?" + lvlH() };
    if(q.tab === 1) return { t:P.t, s:P.s, slot:`${cap(factT(P))}.`, fig:fig(460, 200), note:(P.note ? P.note + " " : "") + "Is one fact enough to draw the whole graph?" + lvlH() };
    if(q.tab === 2) return { t:P.t, s:P.s, slot:`${sayN(R.go[1], P.a, R.go[0])} How many ${P.b.n} is that?`, fig:fig(), note:`The graph is made from one fact: ${factT(P)}.` + lvlH() };
    if(q.tab === 3) return { t:P.t, s:P.s, slot:sayN(R.off.say, P.a, R.off.v), fig:fig(), note:`How many ${P.b.n} is that? The graph stops at ${uv(P.a, R.X)}.` + lvlH() };
    if(q.tab === 4) return { t:P.t, s:P.s, slot:R.say ? `${R.say} What is that in ${P.b.n}?` : `At 0 ${P.a.n}, it is already ${uv(P.b, R.c)}. Then it goes up by ${uv(P.b, R.m.v)} for each ${P.a.one}.`, fig:fig(), note:(P.freeze ? P.freeze + " " : "") + "Can you still multiply?" + lvlH() };
    return { t:"Which way round?", s:P.s, slot:`${cap(factT(P))}.`, fig:fig(460, 260), note:"Which unit goes along the bottom?" + lvlH() };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BOT(){ return BOT; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CLN(){ return CLN; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CS(){ return CS; },
      get CX(){ return CX; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EQK(){ return EQK; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KS(){ return KS; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LOOSE(){ return LOOSE; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get LW(){ return LW; },
      get Lk(){ return Lk; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NBS(){ return NBS; },
      get NICE(){ return NICE; },
      get NS(){ return NS; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PAD(){ return PAD; },
      get PAIRS(){ return PAIRS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTT(){ return PTT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHOWB(){ return SHOWB; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TW(){ return TW; },
      get U(){ return U; },
      get UN(){ return UN; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get ZERO(){ return ZERO; },
      get absR(){ return absR; },
      get abt(){ return abt; },
      get allSpecs(){ return allSpecs; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get arrow(){ return arrow; },
      get asDec(){ return asDec; },
      get ask1(){ return ask1; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axT(){ return axT; },
      get axU(){ return axU; },
      get axes2(){ return axes2; },
      get axesL(){ return axesL; },
      get axesS(){ return axesS; },
      get axisS(){ return axisS; },
      get bigZ(){ return bigZ; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cMax(){ return cMax; },
      get cStep(){ return cStep; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cardsH(){ return cardsH; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clipL(){ return clipL; },
      get cmpT(){ return cmpT; },
      get convH(){ return convH; },
      get crossOf(){ return crossOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cv(){ return cv; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dhAt(){ return dhAt; },
      get dist(){ return dist; },
      get doneDraw(){ return doneDraw; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get drawCard(){ return drawCard; },
      get drawStep(){ return drawStep; },
      get dynText(){ return dynText; },
      get ea(){ return ea; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edgeCard(){ return edgeCard; },
      get eq3(){ return eq3; },
      get eqH(){ return eqH; },
      get eqK(){ return eqK; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get eqTk(){ return eqTk; },
      get eqX(){ return eqX; },
      get esc(){ return esc; },
      get ex3(){ return ex3; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get f2Of(){ return f2Of; },
      get factT(){ return factT; },
      get fbS(){ return fbS; },
      get frame(){ return frame; },
      get frc(){ return frc; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get geo(){ return geo; },
      get graphL(){ return graphL; },
      get gridOf(){ return gridOf; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inF(){ return inF; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP10(){ return isP10; },
      get isS(){ return isS; },
      get kH(){ return kH; },
      get kT(){ return kT; },
      get lastIds(){ return lastIds; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lead(){ return lead; },
      get leftM(){ return leftM; },
      get leftS(){ return leftS; },
      get leftW(){ return leftW; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limX(){ return limX; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveK(){ return liveK; },
      get liveKey(){ return liveKey; },
      get liveMark(){ return liveMark; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeAfter(){ return makeAfter; },
      get makeCard(){ return makeCard; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get n3(){ return n3; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onG(){ return onG; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get one1(){ return one1; },
      get oneText(){ return oneText; },
      get others(){ return others; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownPair(){ return ownPair; },
      get pairBy(){ return pairBy; },
      get pairsT(){ return pairsT; },
      get pathS(){ return pathS; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get plotK(){ return plotK; },
      get pt(){ return pt; },
      get ptS(){ return ptS; },
      get ptx(){ return ptx; },
      get qH(){ return qH; },
      get qSig(){ return qSig; },
      get qT(){ return qT; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get ratioT(){ return ratioT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rdS(){ return rdS; },
      get rdT(){ return rdT; },
      get rdV(){ return rdV; },
      get readCard(){ return readCard; },
      get readL(){ return readL; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roomy(){ return roomy; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayN(){ return sayN; },
      get scEdge(){ return scEdge; },
      get scEq(){ return scEq; },
      get scMake(){ return scMake; },
      get scRead(){ return scRead; },
      get scSwap(){ return scSwap; },
      get scZero(){ return scZero; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setC(){ return setC; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setX(){ return setX; },
      get setY(){ return setY; },
      get sf3(){ return sf3; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get small(){ return small; },
      get sn(){ return sn; },
      get snapP(){ return snapP; },
      get specF(){ return specF; },
      get specR(){ return specR; },
      get stairS(){ return stairS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsEdge(){ return stepsEdge; },
      get stepsEq(){ return stepsEq; },
      get stepsFor(){ return stepsFor; },
      get stepsMake(){ return stepsMake; },
      get stepsRead(){ return stepsRead; },
      get stepsSwap(){ return stepsSwap; },
      get stepsZero(){ return stepsZero; },
      get stopLive(){ return stopLive; },
      get subH(){ return subH; },
      get swapCard(){ return swapCard; },
      get tSz(){ return tSz; },
      get tabX(){ return tabX; },
      get thin(){ return thin; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get titles(){ return titles; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get turnTo(){ return turnTo; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uS(){ return uS; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitBars(){ return unitBars; },
      get upTo(){ return upTo; },
      get uv(){ return uv; },
      get verdict(){ return verdict; },
      get viewAt(){ return viewAt; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get winOf(){ return winOf; },
      get xPill(){ return xPill; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get yPill(){ return yPill; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get zY(){ return zY; },
      get zeroCard(){ return zeroCard; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const SG = ENG.sg, OL = ENG.ol, HC = ENG.hc;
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
  } catch(e){ if(window.__ROC_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|L|people|units?|miles?|inch(?:es)?|feet|foot|pounds?|lb|hectares?|ha|acres?|cups?|hands?|tablespoons?|(?:US )?gallons?|psi|kPa|knots?|kelvins?|(?:New Zealand |Singapore |Fijian |US |Australian )?dollars?|euros?|(?:British )?pounds?|(?:Japanese )?yen|(?:Chinese )?yuan|(?:Thai )?baht|(?:Indian )?rupees?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 2x + 1.", pad:"Drag something on the graph first." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", pic2:o.pic2 || null, steps:[step],
    view:o.view || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, picB:o.picB || null, open:o.open || null, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
   WHAT THE TWO PAPERS SHARE: a variation and its equation, a story from
   the teaching tool, a table, and a graph with its own scales. The
   pictures on a grid and the rows of a form come from the Linear Path
   family.
   ===================================================================== */
const { T4W, T4N, whichOf } = SG || {};
const K_ = LV("k"), xAx = `${X_}-axis`, yAx = `${Y_}-axis`;
/* this family has no curves of the Non-linear Path kind on its grids */
const segK = () => [], curveSv = () => "";
const EQ0 = h => `<span class="nw eqn">${h}</span>`, ptN = p => `(${vs(p[0])},\u00a0${vs(p[1])})`, PTH = p => `<span class="nw eqn">${ptN(p)}</span>`, PNH = (n, p) => `<span class="nw eqn">${n}${ptN(p)}</span>`, NMP = n => `<span class="eqn">${n}</span>`;
const XS = i => `${X_}<sub>${i}</sub>`, YS = i => `${Y_}<sub>${i}</sub>`, nP = v => v < 0 ? `(${vs(v)})` : vs(v), near0 = (a, b) => Math.abs(a - b) < 1e-7, eqPt = (p, q) => near0(p[0], q[0]) && near0(p[1], q[1]);
const cB = t => `<b class="cStart">${t}</b>`, cO = t => `<b class="cStep">${t}</b>`, cP = t => `<b class="cTimes">${t}</b>`, cGn = t => `<b class="cG">${t}</b>`;
const minusH = (a, b) => `${vs(a)} − ${nP(b)}`, plusH = (a, b) => `${vs(a)} + ${nP(b)}`;
const FG = EQ0(`${M_} = ${FR(`${YS(2)} − ${YS(1)}`, `${XS(2)} − ${XS(1)}`)}`), FMID = EQ0(`M = (${FR(`${XS(1)} + ${XS(2)}`, "2")}, ${FR(`${YS(1)} + ${YS(2)}`, "2")})`), FD = EQ0(`${LV("d")} = ${RAD(`(${XS(2)} − ${XS(1)})<sup>2</sup> + (${YS(2)} − ${YS(1)})<sup>2</sup>`)}`);
/* roots: 52 is 2√13 */
const sqWhole = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : 0; }, simpS = n => { let k = 1, m = n; for(let i = Math.floor(Math.sqrt(n)); i > 1; i--) if(n % (i * i) === 0){ k = i; m = n / (i * i); break; } return [k, m]; };
const rootH = n => sqWhole(n) ? vs(sqWhole(n)) : RAD(vs(n)), root2H = n => { const [k, m] = simpS(n); return m === 1 ? vs(k) : (k > 1 ? vs(k) : "") + RAD(vs(m)); }, rootB = n => { const [k, m] = simpS(n); return m === 1 || k === 1 ? root2H(n) : `${RAD(vs(n))}, which is also ${root2H(n)}`; };
const d2Q = (P, Q) => r6((Q[0] - P[0]) ** 2 + (Q[1] - P[1]) ** 2), midQ = (P, Q) => [r6((P[0] + Q[0]) / 2), r6((P[1] + Q[1]) / 2)], gradQ = (P, Q) => rat(r6(Q[1] - P[1]), r6(Q[0] - P[0]));
/* ---------- on a grid ----------
   a layer: { poly:[[x, y]], c, fill, sw, dash, open:true } a shape · { L a line, c, sw, dash } · { fn:x => y, from, to, c, gaps:[x] } a graph · { dots:[[x, y]], names:[…], c, r, hollow } · { flag:z, c, fill, dash, nm } · { raw:g => svg } */
const FCOL = { f:"#0f766e", g:"#6d28d9", ok:"#15803d", bad:"#dc2626", ink:"#0f172a", in:"#1d4ed8", out:"#c2410c", pink:"#db2777", slate:"#475569" };
const f1q = v => v.toFixed(1);
function headQ(P, Q, c, s){ const d = [Q[0] - P[0], Q[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q[0])} ${f1q(Q[1])}L${f1q(Q[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
const endQ = (x, y, m, c, r) => `<circle cx="${f1q(x)}" cy="${f1q(y)}" r="${r || 5}" fill="${m === "c" ? c : "#fff"}" stroke="${c}" stroke-width="2.4"/>`;
const xyP = (g, P) => P.map(p => `${f1q(g.X(p[0]))},${f1q(g.Y(p[1]))}`).join(" ");
/* a graph, cut where it leaves the window or where it has a gap */
function fnRuns(z, win){
  const [x0, x1, y0, y1] = win, a = z.from == null ? x0 : z.from, b = z.to == null ? x1 : z.to, n = 240, R = []; let P = [], was = null;
  for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, gap = (z.gaps || []).some(k => was != null && was < k && x >= k || Math.abs(x - k) < 1e-9), y = z.fn(x), ok = isFinite(y) && y >= y0 - 1e-9 && y <= y1 + 1e-9; if(gap && P.length){ R.push(P); P = []; } if(ok && !(Math.abs(x - (z.gaps || [NaN])[0]) < 1e-9)) P.push([x, y]); else if(P.length){ if(was != null && isFinite(y) && !gap){ /* up to the edge of the grid */ const q = P[P.length - 1], e = y > y1 ? y1 : y0, t = (e - q[1]) / (y - q[1]); P.push([q[0] + (x - q[0]) * t, e]); } R.push(P); P = []; } if(ok && P.length === 1 && was != null && !gap){ const w = z.fn(was); if(isFinite(w) && (w < y0 || w > y1)){ const e = w > y1 ? y1 : y0, t = (e - w) / (y - w); P.unshift([was + (x - was) * t, e]); } } was = x; }
  if(P.length) R.push(P); return R.filter(r => r.length > 1);
}
const flagS = (g, z, o) => { const c = o.c || FCOL.f, d = o.dash ? ` stroke-dasharray="${o.dash}"` : ""; return `<polygon points="${xyP(g, [z.Q, z.R, z.S])}" fill="${c}" fill-opacity="${o.fill == null ? .28 : o.fill}" stroke="${c}" stroke-width="${o.sw || 2.6}" stroke-linejoin="round"${d}/><path d="M${f1q(g.X(z.P[0]))} ${f1q(g.Y(z.P[1]))}L${f1q(g.X(z.Q[0]))} ${f1q(g.Y(z.Q[1]))}" stroke="${c}" stroke-width="${(o.sw || 2.6) + 1.4}" stroke-linecap="round"${d}/><circle cx="${f1q(g.X(z.P[0]))}" cy="${f1q(g.Y(z.P[1]))}" r="4.8" fill="${c}" stroke="#fff" stroke-width="1.5"/>`; };
const segsOf = (z, win) => z.K ? segK(z, win) : z.poly ? z.poly.map((p, i) => [p, z.poly[(i + 1) % z.poly.length]]).slice(0, z.open ? -1 : undefined) : z.L ? (P => P ? [P] : [])(clipLine(z.L, win)) : z.flag ? [[z.flag.P, z.flag.Q], [z.flag.Q, z.flag.R], [z.flag.R, z.flag.S]] : [];
/* where a label goes: twelve places round its point, the first that is clear of the numbers on the axes, the lines and the other labels */
function labSpot(g, win, p, t, o){
  const fs = o.fs || g.f + 3, w = plainT(t).length * fs * .56 + 4, h = fs * 1.02, X = g.X(p[0]), Y = g.Y(p[1]), oy = g.X(clamp(0, win[0], win[1])), ox = g.Y(clamp(0, win[2], win[3])), d0 = o.dir || [.7, .7], L0 = Math.hypot(...d0) || 1, C = [];
  for(let r = 0; r < 3; r++) for(let i = 0; i < 16; i++){
    const a = i * Math.PI / 8, u = [Math.cos(a), Math.sin(a)], R = 8 + r * 7, cx = X + u[0] * (R + w / 2 * Math.abs(u[0])), cy = Y - u[1] * (R + h / 2 * Math.abs(u[1])), b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
    let pen = (1 - (u[0] * d0[0] + u[1] * d0[1]) / L0) * 5 + r * 3.4; const hit = (q, m) => b[0] < q[2] + m && b[2] > q[0] - m && b[1] < q[3] + m && b[3] > q[1] - m;
    if(b[0] < g.l - 8 || b[2] > g.W - 3 || b[1] < 1 || b[3] > g.H - 1) pen += 60;
    for(let x = Math.ceil(win[0]); x <= win[1]; x++) if(x && hit([g.X(x) - 5, ox + 2, g.X(x) + 5, ox + g.f * 1.3], 0)) pen += 7; for(let y = Math.ceil(win[2]); y <= win[3]; y++) if(y && hit([oy - 5 - g.f * .9, g.Y(y) - g.f * .5, oy - 4, g.Y(y) + g.f * .5], 0)) pen += 7;
    if(b[1] < ox && b[3] > ox) pen += 2.4; if(b[0] < oy && b[2] > oy) pen += 2.4;
    (o.segs || []).forEach(([P, Q]) => { const x1 = g.X(P[0]), y1 = g.Y(P[1]), x2 = g.X(Q[0]), y2 = g.Y(Q[1]); let n = 0; for(let k = 0; k <= 24; k++){ const x = x1 + (x2 - x1) * k / 24, y = y1 + (y2 - y1) * k / 24; if(x > b[0] - 1 && x < b[2] + 1 && y > b[1] - 1 && y < b[3] + 1) n++; } if(n) pen += 6 + n; });
    (o.boxes || []).forEach(q => { if(hit(q, 1)) pen += 40; }); (o.dots || []).forEach(q => { if(q !== p && hit([g.X(q[0]) - 5, g.Y(q[1]) - 5, g.X(q[0]) + 5, g.Y(q[1]) + 5], 0)) pen += 20; });
    C.push([pen, cx, cy + fs * .35, b]);
  }
  C.sort((a, b) => a[0] - b[0]); if(o.boxes) o.boxes.push(C[0][3]); return C[0];
}
function layersS(g, win, layers){
  const segs = layers.flatMap(z => segsOf(z, win)), boxes = [], dots = layers.flatMap(z => z.dots || []); let h = "", labs = [];
  layers.forEach(z => {
    const d = z.dash ? ` stroke-dasharray="${z.dash}"` : "", c = z.c || FCOL.f;
    if(z.poly) h += `<${z.open ? "polyline" : "polygon"} points="${xyP(g, z.poly)}" fill="${z.open || z.fill === 0 ? "none" : c}" fill-opacity="${z.fill == null ? .14 : z.fill}" stroke="${c}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${d}/>`;
    else if(z.L){ const P = clipLine(z.L, win); if(P) h += `<path d="M${P.map(p => `${f1q(g.X(p[0]))} ${f1q(g.Y(p[1]))}`).join("L")}" stroke="${c}" stroke-width="${z.sw || 3}" fill="none"${d}/>`; }
    else if(z.fn) fnRuns(z, win).forEach(P => { h += `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}" stroke-linejoin="round" stroke-linecap="round"${d}/>`; });
    else if(z.ring) h += `<circle cx="${f1q(g.X(0))}" cy="${f1q(g.Y(0))}" r="${f1q(z.ring * g.s / g.xg)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}"${d}/>`;
    else if(z.flag){ h += flagS(g, z.flag, z); if(z.nm) labs.push([z.flag.P, z.nm, c, [z.flag.P[0] - z.flag.Q[0], z.flag.P[1] - z.flag.Q[1]]]); }
    else if(z.dots){ h += z.dots.map(p => endQ(g.X(p[0]), g.Y(p[1]), z.hollow ? "o" : "c", c, z.r || 4.6)).join(""); const m = z.dots.reduce((a, p) => [a[0] + p[0] / z.dots.length, a[1] + p[1] / z.dots.length], [0, 0]); (z.names || []).forEach((n, i) => { if(n) labs.push([z.dots[i], n, z.nc || c, z.dirs && z.dirs[i] || (z.dots.length > 1 ? [z.dots[i][0] - m[0] || .01, z.dots[i][1] - m[1]] : null)]); }); }
    else if(z.K) h += curveSv(g, win, z);
    else if(z.raw) h += z.raw(g);
  });
  labs.forEach(([p, t, c, dir]) => { const s = labSpot(g, win, p, t, { dir, segs, boxes, dots }), o = `x="${f1q(s[1])}" y="${f1q(s[2])}" font-size="${g.f + 3}" text-anchor="middle"`; h += `<text ${o} class="halo" fill="${c}">${t}</text>`; });
  return h;
}
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, layersS(g, plane.win, layers || []) + (inner || "")); };
const PLQ = (win, o) => { const w = win[1] - win[0], h = win[3] - win[2]; return Object.assign({ win, sq:Math.min(34, 340 / w, 330 / h), fs:12 }, o || {}); };
/* a window that holds these points and the origin, with a margin */
const winF = (P, o) => { o = o || {}; const m = o.pad == null ? 1 : o.pad, X = P.map(p => p[0]).concat(0), Y = P.map(p => p[1]).concat(0), w = [Math.floor(Math.min(...X) - m), Math.ceil(Math.max(...X) + m), Math.floor(Math.min(...Y) - m), Math.ceil(Math.max(...Y) + m)], [mw, mh] = o.min || [9, 8]; if(o.q1){ w[0] = Math.max(w[0], 0); w[2] = Math.max(w[2], 0); while(w[1] - w[0] < mw) w[1]++; while(w[3] - w[2] < mh) w[3]++; return w; } while(w[1] - w[0] < mw) Math.abs(w[0]) < Math.abs(w[1]) ? w[0]-- : w[1]++; while(w[3] - w[2] < mh) Math.abs(w[2]) < Math.abs(w[3]) ? w[2]-- : w[3]++; return w; };
const picF = (win, layers, aria, o) => gridF(PLQ(win, Object.assign({ aria }, o || {})), layers);
/* a small one to choose from: axes, a faint grid, no numbers */
function miniF(win, layers, o){
  o = o || {}; const W = 156, H = o.H || 112, s = Math.min((W - 8) / (win[1] - win[0]), (H - 8) / (win[3] - win[2])), cx = (win[0] + win[1]) / 2, cy = (win[2] + win[3]) / 2, w = [cx - (W - 8) / 2 / s, cx + (W - 8) / 2 / s, cy - (H - 8) / 2 / s, cy + (H - 8) / 2 / s], g = { X:x => 4 + (x - w[0]) * s, Y:y => H - 4 - (y - w[2]) * s, f:10, l:4, W, H, s, xg:1 }; let d = "";
  for(let x = Math.ceil(w[0]); x <= w[1]; x++) d += `M${f1q(g.X(x))} 4V${H - 4}`; for(let y = Math.ceil(w[2]); y <= w[3]; y++) d += `M4 ${f1q(g.Y(y))}H${W - 4}`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d}" stroke="#e2e8f0" stroke-width="1" fill="none"/><path d="M4 ${f1q(clamp(g.Y(0), 4, H - 4))}H${W - 4}M${f1q(clamp(g.X(0), 4, W - 4))} ${H - 4}V4" stroke="#94a3b8" stroke-width="1.6" fill="none"/>${layersS(g, w, layers)}</svg>`;
}
const GOPT = (svg, name) => ({ svg, name });
/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* a choice in the order given: [key, words, why not] */
const rowKeep = (lab, ans, list) => ({ lab, opts:list.map(z => [z[0], z[1]]), ans, whys:Object.fromEntries(list.map(z => [z[0], z[2] || null])) });
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab) }, o || {})) }, r || {});
const SAYS = (who, h) => `${who} says: “${h}”`;
const tabQ = (rows) => `<table class="tq">${rows.map(r => `<tr><th>${r[0]}</th>${r.slice(1).map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;
/* the first of a list that is different from the ones before it */
const optsD = (L, n) => { const seen = new Set(), out = []; L.forEach(z => { if(!z) return; const k = plainT(typeof z[0] === "string" ? z[0] : z[0].svg); if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const cB4 = (al, o) => Object.assign({ w:"co", neg:true }, { al }, o);


const picNow = it => it.settled && it.pic2 ? it.pic2() : it.pic, partsOf = s => [[s.cat, s.first === true]];
const LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" }, same1 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a; };
/* a number as it is written: a decimal that ends soon, or a fraction */
const kN = v => { if(Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-7) return vs(v, 3); for(let d = 2; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-7) return ratH(rat(n, d)); } return vs(v, 3); };
/* two decimal places, and ≈ when that isn't all of it */
const isR2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const q2V = v => `${isR2(v) ? "" : "≈ "}${vs(v, 2)}`;
/* a question that is a drawing itself has the whole card: no board beside it */
const alone = o => Object.assign({}, o, { mq:null });
/* the board waits for the answer, and the question has a picture: on a wide screen the picture has the board's place, large */
const inPanel = it => !!(it.mq && it.after && !it.same && picNow(it)), hasPanelPic = it => !!(it.mq && it.after && !it.same && it.pic);
function gatePic(it, g){
  let e = $("gatePic"); if(!e){ e = document.createElement("div"); e.id = "gatePic"; e.className = "gatePic"; $("gate").appendChild(e); }
  const show = g && inPanel(it), sig = show ? `${Q.i}|${it.q}` : ""; $("gate").classList.toggle("hasPic", !!show);
  if(e.dataset.sig !== sig){ e.dataset.sig = sig; e.innerHTML = show ? picNow(it).replace(/\bid="([^"]+)"/g, 'id="$1P"').replace(/url\(#([^)]+)\)/g, "url(#$1P)") : ""; }
  const w = "Check your answer first. Then the model from the teaching tool shows why."; if($("gateP").textContent !== w) $("gateP").textContent = w;
}
/* the words between two boxes stay together */
const SEGW = L => /class="(?:bw|tq bw)"/.test(L) ? L : L.split(/(@\d@)/).map(t => /^@\d@$/.test(t) || !t.trim() ? t : `<span class="seg">${t.trim()}</span>`).join("");

/* ---------- a variation: y = k × xᵖ ---------- */
const VR = (p, k) => ({ p, k }), vrV = (R, x) => R.k * Math.pow(x, R.p), DIRV = k => VR(1, k), INVV = k => VR(-1, k);
/* its right-hand side with k written as h (a number, or the letter k); X another letter */
const vrR = (p, h, X) => { X = X || X_; const q = `${X}<sup>2</sup>`, one = h === "1"; return p === 1 ? `${one ? "" : h}${X}` : p === 2 ? `${one ? "" : h}${q}` : FR(h, p === -1 ? X : q); };
const vrH = (R, X, Y) => EQ0(`${Y || Y_} = ${vrR(R.p, kN(R.k), X)}`), vrG = (p, X, Y) => EQ0(`${Y || Y_} = ${vrR(p, K_, X)}`), propH = (p, X, Y) => EQ0(`${Y || Y_} ∝ ${vrR(p, "1", X)}`);
/* the three ways to say each kind, in NESA's words. They mean the same thing */
const SAYW = { 1:["varies directly as", "is directly proportional to", "is proportional to"], "-1":["varies inversely as", "is inversely proportional to", "is proportional to the reciprocal of"] };
const sayW = (p, level) => pick(level === "sweet" ? SAYW[p].slice(0, 2) : SAYW[p]);
const DIVH = EQ0(`${Y_} ÷ ${X_}`), MULH = EQ0(`${X_} × ${Y_}`);
const KDW = { dir:"direct", inv:"inverse", no:"neither" }, KDN = { dir:"direct variation", inv:"inverse variation", no:"neither" };
/* the choice of a kind, the same three words in the same order every time */
const kindRow = (kd, why, two) => rowKeep("So it is", kd, (two ? ["dir", "inv"] : ["dir", "inv", "no"]).map(q => [q, cap(KDW[q]), q === kd ? null : why]));
const testRow = (kd, why, lab) => rowKeep(lab || "The same for every pair", kd, [["dir", DIVH, kd === "dir" ? null : why], ["inv", MULH, kd === "inv" ? null : why], ["no", "Neither of them", kd === "no" ? null : why]]);
/* the two rows of a form have to agree */
const agree = it => withS(it, { also:p => p[0] != null && p[1] != null && p[0] !== p[1] ? `Those two don’t go together: ${DIVH} stays the same in a direct variation, and ${MULH} in an inverse one.` : "" });

/* ---------- the tool's board for a story ---------- */
const SGQ = (mq, o) => Object.assign({ eng:"sg", mq }, o);
const whichQ = (w, o) => SGQ({ tab:4, kind:"which", id:w.id, n:[w.x0, w.y0, w.x1], lvl:"b" }, Object.assign({ start:"fact", stop:"fact", view:"Same Graph, Different Story" }, o));
const testQ = (w, o) => SGQ({ tab:4, kind:"test", id:w.id, lvl:"b" }, Object.assign({ start:"pts", stop:"pts", view:"Direct, inverse or neither?" }, o));

/* ---------- a table ---------- */
/* w: a story (or null: x and y) · more: rows to add once it is checked: "div", "mul" */
function tabV(w, xs, ys, o){
  o = o || {}; const m = w && w.$ ? money : v => kN(v), R = [[w ? w.xt : X_].concat(xs.map(x => vs(x))), [w ? w.yt : Y_].concat(ys.map(m))];
  if(o.div) R.push([DIVH].concat(xs.map((x, i) => q2V(ys[i] / x)))); if(o.mul) R.push([MULH].concat(xs.map((x, i) => q2V(ys[i] * x))));
  return tabQ(R).replace('class="tq"', `class="tq${o.cls ? " " + o.cls : ""}${o.div || o.mul ? " more" : ""}"`);
}

/* ---------- a graph with its own scales, first quadrant ---------- */
const stepG = (r, n) => [.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(s => r / s <= n + 1e-9) || 10000;
function plV(w, X, Y, o){
  const xg = stepG(X, 8), yg = stepG(Y, 7), nx = Math.ceil(X / xg - 1e-9), ny = Math.ceil(Y / yg - 1e-9);
  return Object.assign({ win:[0, nx * xg, 0, ny * yg], xg, yg, sq:clamp(300 / nx, 26, 60), sqy:clamp(214 / ny, 24, 44), fs:12.5, xt:w ? w.xt : null, yt:w ? w.yt : null, yf:w && w.$ ? money : null, xf:null }, o || {});
}
/* a point with its name beside it; at: "r" right and above (as it stands), "l" to the left, "b" below */
const PTV = (p, c, o) => { o = o || {}; const t = o.t == null ? `(${vs(p[0])}, ${o.$ ? money(p[1]) : kN(p[1])})` : o.t; return { raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), w = plainT(t).length * g.f * .62 + 10, at = o.at || (x + w > g.W ? "l" : "r"), q = at === "l" ? [x - 9, y - 8, "end"] : at === "b" ? [x + 8, y + g.f * 1.5, "start"] : [x + 9, y - 8, "start"]; return endQ(x, y, "c", c || FCOL.ink, 4.8) + (t ? `<text x="${f1q(q[0])}" y="${f1q(q[1])}" font-size="${g.f + 2.5}" text-anchor="${q[2]}" class="halo" fill="${c || FCOL.ink}">${t}</text>` : ""); } }; };
/* the graph of a story or a rule: a curve, or dots when only whole numbers make sense */
const curV = (f, w, win, c, o) => w && w.dots ? [Object.assign({ fn:f, c, sw:2.2, dash:"2 7" }, o || {}), { dots:rngV(1, win[1]).map(x => [x, f(x)]).filter(p => p[1] <= win[3] + 1e-9), c, r:3.6 }] : [Object.assign({ fn:f, c }, o || {})];
const rngV = (a, b) => Array.from({ length:Math.floor(b) - a + 1 }, (_, i) => a + i);
const COLV = { dir:"#0f766e", inv:"#0369a1", no:"#6d28d9" };
const picV = (pl, layers, aria) => gridF(Object.assign({ aria:aria || "A graph" }, pl), layers);
/* the first letter small, unless it is a name */
const lc1 = s => /^(Ben|Ana)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1), axW = w => `<span class="axW">Across: <b>${lc1(w.xt)}</b>. Up: <b>${lc1(w.yt)}</b>.</span>`;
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
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 18 : 26);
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


/* ---------- pad ----------
   spec: { plane, lay the layers that are always there, st the start,
     hs:[{ name, short, at:(st) => [x, y], put:(st, x, y) => st, dir "x" | "y" | "xy", c, step:[sx, sy], near:(st, X, Y, g) => px (to drag a whole graph), off:[px, px] }],
     draw:(st, g, how) => svg    how: "" | "ok" | "bad" | "ans"
     tap:(st, x, y) => st or null · btns:(st) => [{ lab, k, opts:[[value, words]] }] · set:(st, k, v) => st
     need:(st) => what is still missing, or "" · chk:(st) → true, a message or { nudge } · ans the state of a right one · tell:(st) => words under the grid } */
const cl = o => JSON.parse(JSON.stringify(o));
const PADQ = (o, spec) => itemOf(o, stepOf(o.cat, "pad", Object.assign({}, spec, { st:cl(spec.st), st0:cl(spec.st), moved:false, why:o.why })));
const padHow = s => s.last ? "ok" : s.first !== null ? "bad" : "";
function padInner(s){
  const g = planeGeo(s.plane), done = isDone(s); let h = "";
  if(done && !s.last && s.ans) h += s.draw(s.ans, g, "ans");
  return h + s.draw(s.st, g, padHow(s));
}
/* a handle that is being dragged is never taken away and drawn again (a finger would lose it): it only moves */
const padAt = (s, H) => { const g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win, p = H.at(s.st), o = H.off || [0, 0]; return { tr:`translate(${f1q(g.X(clamp(p[0], x0, x1)) + o[0])} ${f1q(g.Y(clamp(p[1], y0, y1)) + o[1])})`, say:H.say ? H.say(s.st) : plainT(PTH(p)), now:r6(p[H.dir === "x" ? 0 : 1]) }; };
const padHands = s => isDone(s) ? "" : (s.hs || []).map((H, i) => { const z = padAt(s, H), k = H.c || PLN.purple, D = H.dir || "xy", A = (dx, dy) => `<path d="M${dx * 15.5} ${dy * 15.5}l${dx ? `${-dx * 5} -5v10z` : `-5 ${-dy * 5}h10z`}" fill="${k}"/>`;
  return `<g class="mkH"${H.show && !H.show(s.st) ? ' style="display:none"' : ""} tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${D !== "x" ? A(0, -1) + A(0, 1) : ""}${D !== "y" ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const padBtns = s => (s.btns ? s.btns(s.st, s) : []).map(b => `<div class="pbR${b.hold ? " hold" : ""}" role="group" aria-label="${esc(plainT(b.lab))}"><span class="pbL">${b.lab}</span><span class="pbB">${b.opts.map(([v, w]) => { const on = s.st[b.k] != null && String(s.st[b.k]) === v && !b.act, r = isDone(s) && s.ans && !b.act && String(s.ans[b.k]) === v && !(b.mute && b.mute(s)); return `<button type="button" class="cfB${on ? " on" : ""}${b.cls ? b.cls(v) : ""}${isDone(s) ? r ? " right" : on ? " wrong" : "" : ""}" data-pb="${b.k}|${v}" aria-pressed="${on}"${isDone(s) ? " disabled" : ""}><span>${w}</span></button>`; }).join("")}</span></div>`).join("");
const padMsg = s => s.tell ? s.tell(s.st) : "";
function padHTML(s){
  const done = isDone(s), pl = Object.assign({}, s.plane, { cls:"plotS mkS" + (s.tap ? " tapS" : ""), svgA:' id="plotS"', aria:s.plane.aria || "A grid. Drag what is on it, or choose it with the Tab key and move it with the arrow keys." });
  return `<div class="plotQ mk pad${done ? " done" : ""}">${gridF(pl, s.lay, `<g id="plotG">${padInner(s)}</g><g id="plotH">${padHands(s)}</g>`)}<div class="pbS" id="padB">${padBtns(s)}</div>` + (done ? "" : `<div class="plotF"><span id="plotM" aria-live="polite">${padMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`;
}
function bindPad(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = padInner(s); (s.hs || []).forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = padAt(s, H); if(!e) return; e.style.display = H.show && !H.show(s.st) ? "none" : ""; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = padMsg(s); $("plotX").disabled = !s.moved; $("padB").innerHTML = padBtns(s); bindB(); if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const bindB = () => $("padB").querySelectorAll("[data-pb]").forEach(b => b.addEventListener("click", e => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v, e.detail === 0) : Object.assign(cl(s.st), { [k]:v }); s.moved = true; redraw(); const n = $("padB").querySelector(`[data-pb="${k}|${v}"]`); if(n) n.focus({ preventScroll:true }); }));
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return [(e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z]; };
  const move = (i, x, y) => { const n = s.hs[i].put(cl(s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (X, Y) => { const D = (s.hs || []).map((H, i) => { if(H.show && !H.show(s.st)) return [1e9, i]; const p = H.at(s.st), o = H.off || [0, 0]; return [Math.min(Math.hypot(g.X(clamp(p[0], x0, x1)) + o[0] - X, g.Y(clamp(p[1], y0, y1)) + o[1] - Y), H.near ? H.near(s.st, X, Y, g) + 6 : 1e9), i]; }).sort((a, b) => a[0] - b[0]); return D.length && D[0][0] <= (s.tap ? 24 : 34) ? D[0][1] : -1; };
  svg.addEventListener("pointerdown", e => {
    const [X, Y] = px(e), i = grab(X, Y); if(i < 0){ dr = { tap:true, X, Y }; return; }
    e.preventDefault(); const p = s.hs[i].at(s.st), [x, y] = g.un(X, Y); dr = { i, dx:p[0] - x, dy:p[1] - y, X, Y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  /* a finger on something that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && grab(...px(t)) >= 0) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || dr.tap) return; const [X, Y] = px(e), [x, y] = g.un(X, Y); if(move(dr.i, x + dr.dx, y + dr.dy)){ dr.mv = true; redraw(dr.i); } });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; svg.classList.remove("drag"); if(!d || !s.tap || d.mv || !d.tap && !(s.pend && s.pend(s.st))) return; const [X, Y] = px(e); if(Math.hypot(X - d.X, Y - d.Y) > 9) return; const [x, y] = g.un(X, Y); if(x < x0 - .3 || x > x1 + .3 || y < y0 - .3 || y > y1 + .3) return; const n = s.tap(cl(s.st), x, y); if(n){ s.st = n; s.moved = true; redraw(); } });
  svg.addEventListener("pointercancel", () => { dr = null; svg.classList.remove("drag"); });
  svg.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest(".mkH"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !d) return; e.preventDefault();
    const i = +h.dataset.h, p = s.hs[i].at(s.st), [sx, sy] = s.hs[i].step || s.plane.snap || [g.xg, g.yg]; move(i, p[0] + d[0] * sx, p[1] + d[1] * sy); redraw(i);
  });
  $("plotX").addEventListener("click", () => { s.st = cl(s.st0); s.moved = false; redraw(); });
  bindB();
}
function markPad(it, s){
  const n = s.need ? s.need(s.st) : ""; if(n) return { invalid:n };
  if(!s.moved && s.first === null) return { invalid:PARSE_MSG.pad };
  const c = s.chk(s.st); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
const snapQ = (v, d, a, b) => r6(clamp(Math.round(v / d) * d, a, b));


const withS = (it, x) => { Object.assign(it.steps[0], x); return it; };
const KEYQ = { "−":["minus", "−"], "(":["open bracket", "("], ")":["close bracket", ")"], "/":["divided by, for a fraction", "a/b"], "√":["square root", "√"], "²":["squared", "x²"], "³":["cubed", "x³"], "⁴":["to the power of 4", "x⁴"] };
const keyRow = (keys, say, hint) => `<div class="eqKeys"><span class="ekB">${keys.map(k => `<button type="button" class="ek" data-ek="${esc(k)}" aria-label="${KEYQ[k][0]}" title="${KEYQ[k][0]}"><span>${KEYQ[k][1]}</span></button>`).join("")}</span>${say == null ? "" : `<span class="ekS" id="ekS" aria-live="polite">${say}</span>`}</div>${hint ? `<div class="typeHint">${hint}</div>` : ""}`;
/* the keys type into the box that was used last */
function bindKeys(s){
  const card = $("qCard"); card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && document.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); }); });
}

const lowT = raw => String(raw == null ? "" : raw).toLowerCase().replace(CLEAN_MINUS, "-").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
/* ---------- an exact length ---------- */
/* a field with root:n wants √n. A whole number is a whole number; √52 and 2√13 are the same; a rounded decimal gets a free nudge */
const RT = (n, o) => Object.assign(F(Math.sqrt(n), o), { root:n });
function readRoot(raw){
  const t = lowT(raw).replace(/^(?:≈|=|[a-z]\s*=)/, "").replace(/sqrt|root/g, "√").replace(/(?:units?|km|cm|mm|m)$/, ""), q = t.match(/^(\d*)\*?√\(?(\d+(?:\.\d+)?)\)?$/); if(q) return { x:(q[1] ? +q[1] : 1) * Math.sqrt(+q[2]), r:true }; if(/√/.test(t)) return { err:"root" }; const r = readNum(raw); return r.err ? r : { x:r.x, dpW:r.dpW || 0, frac:r.frac };
}
function markRoot(f, raw){
  const r = readRoot(raw); if(r.err) return { invalid:r.err === "empty" ? PARSE_MSG.empty : `Type a number, or a root like ${NW("√52")}.` };
  const w = sqWhole(f.root); if(eqv(r.x, f.ans)) return w && r.r ? { nudge:`That is right. Now work out the root: ${vs(f.root)} is a square number.` } : { ok:true };
  if(!w && !r.r && Math.abs(r.x - f.ans) <= .51 * Math.pow(10, -r.dpW)) return { nudge:"That has been rounded. The exact length has a √ in it: leave it as a root." };
  if(near0(r.x, f.root)) return { ok:false, why:f.sq || `${vs(f.root)} is the square of the distance. The distance is its square root.` };
  const sl = (f.slips || []).find(z => Math.abs(z.x - r.x) <= (r.r ? 1e-6 : .5 * Math.pow(10, -r.dpW) * (r.dpW ? 1 : 0) + 1e-6)); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
/* (only when there is a root to type: Sweet and Mild lengths are whole numbers) */
const numKeys = s => s.fields.some(f => f.root && !sqWhole(f.root)) ? keyRow(["√"], null, `An exact length can have a root in it. Type it with the √ key, like ${NW(RAD("52"))}.`) : "";

const segD = (X, Y, a, b) => { const w = [b[0] - a[0], b[1] - a[1]], L = w[0] * w[0] + w[1] * w[1], t = L ? clamp(((X - a[0]) * w[0] + (Y - a[1]) * w[1]) / L, 0, 1) : 0; return Math.hypot(X - a[0] - t * w[0], Y - a[1] - t * w[1]); };
/* =====================================================================
   ONE MORE KIND OF ANSWER
     eqn    the equation of a variation, any way round: y = 24/x, xy = 24
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */
/* reads an equation in x and y: { F:(x, y) => left − right, big:(x, y) => how big the sides are } or { err } */
function readV(raw){
  const t = lowT(raw).replace(/²/g, "^2").replace(/\$/g, "").replace(/\)\(/g, ")*(");
  if(!t) return { err:PARSE_MSG.empty };
  if(/∝/.test(t)) return { err:"That says how they vary. Now write the equation: an equals sign, and the number in place of k." };
  if(!t.includes("=")) return { err:/[xy]/.test(t) ? "An equation has an equals sign, with something on each side." : PARSE_MSG.eqn };
  const S = t.split("="); if(S.length !== 2 || !S[0] || !S[1]) return { err:"Write one equals sign, with something on each side." };
  if(/k/.test(t)) return { err:"Put the number in place of k." };
  if(/[^xy\d.+\-*/^()=]/.test(t)) return { err:PARSE_MSG.eqn };
  if(!/x/.test(t) || !/y/.test(t)) return { err:"It needs both x and y." };
  const P = str => { let i = 0; const at = () => str[i], fail = () => { throw 1; };
    const expr = () => { let a = term(); while(at() === "+" || at() === "-"){ const s = str[i++], b = term(), l = a; a = s === "+" ? (x, y) => l(x, y) + b(x, y) : (x, y) => l(x, y) - b(x, y); } return a; };
    const term = () => { let a = fac(); while(at() != null && /[*/xy\d(.]/.test(at())){ const s = at() === "*" || at() === "/" ? str[i++] : "*", b = fac(), l = a; a = s === "*" ? (x, y) => l(x, y) * b(x, y) : (x, y) => l(x, y) / b(x, y); } return a; };
    const fac = () => { if(at() === "-"){ i++; const a = fac(); return (x, y) => -a(x, y); } if(at() === "+"){ i++; return fac(); } const a = base(); if(at() === "^"){ i++; const e = at() === "-" ? fac() : base(); return (x, y) => Math.pow(a(x, y), e(x, y)); } return a; };
    const base = () => { const c = at(); if(c === "x"){ i++; return x => x; } if(c === "y"){ i++; return (x, y) => y; } if(c === "("){ i++; const a = expr(); if(str[i++] !== ")") fail(); return a; } const m = str.slice(i).match(/^(?:\d+\.?\d*|\.\d+)/); if(!m) fail(); i += m[0].length; const v = +m[0]; return () => v; };
    const r = expr(); if(i < str.length) fail(); return r; };
  try { const L = P(S[0]), R = P(S[1]); return { F:(x, y) => L(x, y) - R(x, y), big:(x, y) => Math.max(1e-3, Math.abs(L(x, y)), Math.abs(R(x, y))) }; } catch(e){ return { err:"I can’t read that. " + PARSE_MSG.eqn }; }
}
/* is it true for every point of y = f(x), and false for the others? */
const XSV = [.5, 1, 1.7, 2, 3, 4.4, 6, 9, 15];
const sameV = (r, f) => XSV.every(x => { const y = f(x), a = r.F(x, y), b = r.F(x, y * 1.3 + 1); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(x, y) && !(Math.abs(b) < 1e-6 * r.big(x, y * 1.3 + 1)); });
const onV = (r, p) => { const a = r.F(p[0], p[1]); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(p[0], p[1]); };
/* R the variation · thru a point it has to go through · slips [[f, message]] */
const VARQ = (o, R, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ R, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:Math.abs(R.p) === 2 ? ["/", "²"] : ["/"], thru:null }, spec || {})));
const prettyV = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, MINUS).replace(/</g, "").replace(/\^2|²/g, "⟦2⟧").replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?|\(?[xy](?:⟦2⟧)?\)?)/gi, (m, a, b) => FR(a, b.replace(/[()]/g, ""))).replace(/([xy])\s*\/\s*([xy])/gi, (m, a, b) => FR(a, b)).replace(/\*/g, " × ").replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/\s*=\s*/g, " = ").replace(/([\w>)])\s*([+−])\s*(?=[\w(<])/g, "$1 $2 ").replace(/⟦2⟧/g, "<sup>2</sup>"));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readV(s.vals[0]); return r.err ? "" : `That reads ${prettyV(s.vals[0])}`; };
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `Any way round is right. Type / to divide.`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^2(?!\d)/g, "²").replace(/-/g, MINUS), n = f(v); if(n !== v){ const q = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(q, q); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
function markCurve(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readV(raw); if(r.err) return { invalid:r.err };
  const { R, thru:T } = s, is = f => sameV(r, f); if(is(x => vrV(R, x))) return { ok:true, marks:[true] };
  const sl = s.slips.find(([f]) => is(f)); let msg = sl ? sl[1] : "";
  if(!msg && T){ const a = T[0], b = T[1];
    const L = [[x => a / b * x, R.p === 1 ? `${K_} is ${NW(`${Y_} ÷ ${X_}`)}, not ${NW(`${X_} ÷ ${Y_}`)}.` : `That is a direct variation. Here ${MULH} stays the same.`], [x => b / a * x, `That is a direct variation. ${R.p === -1 ? `Here ${MULH} stays the same.` : ""}`], [x => a * b / x, `That is an inverse variation. ${R.p === 1 ? `Here ${DIVH} stays the same.` : ""}`], [x => a * b * x, R.p === 1 ? `Divide: ${K_} is ${NW(`${Y_} ÷ ${X_}`)}.` : `The number is right. In an inverse variation it is divided by ${X_}.`], [x => b / a / x, R.p === -1 ? `Multiply: ${K_} is ${NW(`${X_} × ${Y_}`)}.` : `The number is right. In a direct variation it is multiplied by ${X_}.`], [x => a / b / x, `Check how you worked out ${K_}.`], [x => x + b - a, `That adds the same number every time. In a variation you multiply or divide.`]];
    const z = L.find(([f]) => is(f)); msg = z ? z[1] : onV(r, T) ? `Yours goes through ${PTH(T)}, but it isn’t ${R.p < 0 ? "an inverse" : "a direct"} variation.` : `Try ${EQ0(`${X_} = ${vs(a)}`)} in yours: ${Y_} should be ${kN(b)}.`; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* this family has no line that meets a curve */
const mtHTML = () => "", bindMt = () => {}, mtCount = () => {}, markMt = () => ({ ok:false }), mtSays = () => false;
/* boxes in a table. cells: values, or F(…) where there is a box; one row of boxes, or both rows */
function TABQ(o, w, xs, ys, spec){
  const fields = [], cell = v => { if(v && typeof v === "object"){ fields.push(v); return `@${fields.length - 1}@`; } return null; }, m = w && w.$ ? money : kN;
  const row = (h, L, f) => `<tr><th>${h}</th>${L.map(v => `<td>${cell(v) || f(v)}</td>`).join("")}</tr>`, h = `<table class="tq bw">${row(w ? w.xt : X_, xs, v => vs(v))}${row(w ? w.yt : Y_, ys, m)}</table>`;
  const it = NUMQ(o, fields, `${(spec || {}).pre ? spec.pre(cell) + "|" : ""}${h}`); it.wideTab = true; return it;
}
/* =====================================================================
   THE WORDS THAT GO WITH THE TOOL'S STORIES. The stories, their numbers
   and their questions are in the tool (T4W, T4N). Here: what k is in each
   one, and sentences with a box for a number.
   ===================================================================== */
/* K: before and after the box for k · U: the same for y at another x · R: what k means · W: what it doesn't mean */
const KSAY = {
  paint:{ K:["One painter alone takes", "hours"], U:x => [`${x} painters would take`, "hours"], R:"the hours one painter alone would take", W:["the hours each painter works", "how many painters there are"] },
  cover:{ K:["Each litre covers", "m²"], U:x => [`${x} litres cover`, "m²"], R:"the area one litre covers", W:["the litres each square metre needs", "the area of the whole wall"] },
  tap:{ K:["One tap alone takes", "hours"], U:x => [`${x} taps would take`, "hours"], R:"the hours one tap alone would take", W:["the hours each tap runs", "how many taps there are"] },
  pay:{ K:["Each hour pays $", ""], U:x => [`${x} hours pay $`, ""], R:"the pay for one hour", W:["the hours for one dollar", "the pay for one week"] },
  hen:{ K:["One hen would have feed for", "days"], U:x => [`${x} hens would have feed for`, "days"], R:"the days the bag would last one hen", W:["how many hens there are", "how much one hen eats in a day"] },
  volt:{ K:["Each amp needs", "volts"], U:x => [`${x} amps need`, "volts"], R:"the volts for one amp", W:["the amps for one volt", "the volts when there is no current"] },
  train:{ K:["The trip is", "km long"], U:x => [`At ${x} km/h it takes`, "hours"], R:"the length of the trip in kilometres", W:["the kilometres it goes in one hour", "the hours for one kilometre"] },
  cook:{ K:["One serve needs", "g"], U:x => [`${x} serves need`, "g"], R:"the grams of flour in one serve", W:["the serves you get from 1 gram", "the grams of flour in the bag"] },
  prize:{ K:["The whole prize is $", ""], U:x => [`With ${x} winners, each one gets $`, ""], R:"the whole prize", W:["what one winner gets", "how many winners there are"] },
  gear:{ K:["The front gear has", "teeth"], U:x => [`A back gear with ${x} teeth turns`, "times"], R:"the teeth on the front gear", W:["the teeth on the back gear", "how many gears the bike has"] },
  map:{ K:["Each centimetre stands for", "km"], U:x => [`${x} cm stands for`, "km"], R:"the kilometres that 1 cm stands for", W:["the centimetres for 1 km", "how wide the map is"] },
  step:{ K:["In one minute you take", "steps"], U:x => [`In ${x} minutes you take`, "steps"], R:"the steps in one minute", W:["the minutes for one step", "the steps in one hour"] }
};
/* short names for the two amounts, for "winners × amount each" */
const NMW = { cover:["litres", "area"], prize:["winners", "amount each"], gear:["back teeth", "turns"], map:["cm on the map", "km on the ground"], train:["speed", "time"], hen:["hens", "days"], step:["minutes", "steps"] };
const nmX = w => NMW[w.id] ? NMW[w.id][0] : lc1(w.xt.replace(/ \(.*/, "")), nmY = w => NMW[w.id] ? NMW[w.id][1] : lc1(w.yt.replace(/ \(.*/, ""));
/* names that take "is", for "the number of teeth is doubled" */
const ONEN = { gear:{ xn:"number of teeth on the back gear", yn:"number of turns" }, pay:{ xn:"number of hours" } };
/* the two amounts as a sentence names them, "The time varies inversely as the number of painters": the tool's own names */
const SNW = w => w.sn || [w.yn, w.xn], theS = s => /^the /i.test(s) ? s : `the ${s}`;
/* a job that changes part way: [who, the job, how many, hours, hours done, how many stop] */
const LEAVE = [["painters", "paint a hall", 6, 8, 2, 2], ["painters", "paint a hall", 8, 6, 3, 2], ["people", "pick a paddock of pumpkins", 10, 6, 2, 2], ["people", "clean up a beach", 12, 4, 1, 3], ["people", "plant a row of trees", 6, 10, 4, 3], ["machines", "print a set of books", 5, 12, 4, 1], ["volunteers", "sort a truck of food", 10, 4, 1, 4], ["students", "paint a mural", 6, 8, 3, 1], ["machines", "pack the orders", 8, 5, 2, 2]];
const leaveW = ([who, job, p, h, t, g]) => { const m = who === "machines", tot = p * h, left = tot - p * t, q = p - g; return { who, p, h, t, g, tot, left, q, ans:left / q, say:`${p} ${who} would take ${h} hours to ${job}. After ${t} ${t === 1 ? "hour" : "hours"}, ${g} of them ${m ? (g === 1 ? "breaks down" : "break down") : g === 1 ? "leaves" : "leave"}. How much longer ${m ? "does the job take" : "do the others need"}?` }; };
const stW = (ok, i) => { const L = T4W.flatMap(z => z.N.map((n, j) => [z, n, j])).filter(([z, n]) => !ok || ok(z, n, whichOf(z.id, n))); if(!L.length) return null; const ids = [...new Set(L.map(z => z[0].id))], id = pick(ids), [z, n] = pick(L.filter(q => q[0].id === id)); return Object.assign({}, whichOf(z.id, n), ONEN[z.id] || {}); };
const unitW = (w, o) => { const u = KSAY[w.id].U(1); return Object.assign(w.$ ? {} : {}, o || {}); };
/* the working for a story: 3 × 8 = 24, then 24 ÷ 4 = 6 */
const kWork = w => w.inv ? NW(`${vs(w.x0)} × ${vs(w.y0)} = ${vs(w.k)}`) : NW(`${vs(w.y0)} ÷ ${vs(w.x0)} = ${vs(w.k)}`), uWork = w => w.inv ? NW(`${vs(w.k)} ÷ ${vs(w.x1)} = ${vs(w.y1)}`) : NW(`${vs(w.k)} × ${vs(w.x1)} = ${vs(w.y1)}`);
const whyKd = w => w.inv ? `The product stays the same, so this is inverse variation.` : `${cap(w.yn)} ÷ ${w.xn} stays the same, so this is direct variation.`;

/* one-line stories to sort: [words, why] */
const LINES = {
  dir:[["The mass of mandarins you buy, and the cost at $4 a kilogram", "twice the mass, twice the cost"], ["How long a tap runs at a steady rate, and the water that comes out", "twice the time, twice the water"], ["The number of identical books in a pile, and the height of the pile", "twice the books, twice the height"], ["A distance on a map, and the real distance", "twice as far on the map, twice as far on the ground"], ["Hours worked at $25 an hour, and the pay", "twice the hours, twice the pay"], ["The side of a square, and its perimeter", "the perimeter is always 4 times the side"], ["The diameter of a circle, and its circumference", "the circumference is always π times the diameter"]],
  inv:[["The speed of a car, and the time it takes to go 100 km", "speed × time is always 100"], ["The number of people sharing a 2 kg cake equally, and the size of each piece", "people × size is always 2 kg"], ["The length and the width of a rectangle with an area of 36 m²", "length × width is always 36"], ["The number of taps filling a pool at the same rate, and the time it takes", "twice the taps, half the time"], ["The number of equal parts a ribbon is cut into, and the length of each part", "parts × length is always the whole ribbon"], ["The number of friends sharing a $1200 holiday house equally, and what each one pays", "friends × payment is always $1200"]],
  no:[["The distance of a taxi ride, and its cost with $6 to start", "0 km doesn’t cost $0"], ["Your age, and the age of a cousin who is 5 years older", "the cousin is always 5 more, not a number of times as old"], ["How long a candle has burned, and its height", "it goes down by the same amount every hour, and it gets to 0"], ["The number of singers, and how long the song takes", "more singers don’t change the time"], ["The side of a square, and its area", "twice the side gives 4 times the area"], ["The length and the width of a rectangle with a perimeter of 36 m", "they add up to 18: it is the sum that stays the same, not the product"], ["A temperature in °C, and the same temperature in °F", "0 °C is 32 °F, not 0 °F"]]
};
/* small graphs to choose from */
const MGV = { dir:{ nm:"A straight line up from (0, 0)", f:x => .92 * x, a:0, b:10 }, start:{ nm:"A straight line up that doesn’t start at (0, 0)", f:x => 3.6 + .56 * x, a:0, b:10 }, inv:{ nm:"A curve that goes down and gets closer and closer to each axis", f:x => 9 / x, a:.95, b:10 }, down:{ nm:"A straight line down to the horizontal axis", f:x => 9 - x, a:0, b:9 }, up:{ nm:"A curve from (0, 0) that gets steeper", f:x => .092 * x * x, a:0, b:10 }, flat:{ nm:"A level line", f:() => 5, a:0, b:10 } };
const mgV = t => GOPT(SG.miniGraph({ win:[10.6, 10], lines:[{ f:MGV[t].f, a:MGV[t].a, b:MGV[t].b, c:"#334155" }] }), MGV[t].nm);
/* someone's working, and what went wrong with it */
const MISV = (cat, key, q, lines, right, wr, why, o) => MC(Object.assign({ cat, key:"mis" + key, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why }, o || {}));
/* =====================================================================
   RATES OF CHANGE — the stories, and the pictures: a graph with its
   steps, a trip with lettered parts, a container that fills. The stories
   are the teaching tool's own (HC.VAR, HC.CON) with more of the same kind
   added to its lists, so that its board can show any of them.
   A kind is [d, t]: d up (1) or down (−1); t the steps get bigger (1),
   get smaller (−1), or stay the same (0).
   ===================================================================== */
const DNR = { 1:"increasing", "-1":"decreasing" }, RNR = { 1:"an increasing rate", "-1":"a decreasing rate", 0:"a constant rate" };
const nmR = (d, t) => `${DNR[d]} at ${RNR[t]}`, nmRB = (d, t) => `<b>${nmR(d, t)}</b>`, stR = t => t > 0 ? "get bigger" : t < 0 ? "get smaller" : "stay the same", upR = d => d > 0 ? "up" : "down";
const KINDS = [[1, 1], [1, -1], [-1, 1], [-1, -1]], CONK = [[1, 0], [-1, 0]], sameK = (a, b) => a[0] === b[0] && a[1] === b[1];
const NBR = "\u00a0", ORA = "#c2410c", TEA = "#0f766e", PURR = "#6d28d9", BLUR = "#1d4ed8", INKR = "#334155", GRNR = "#15803d";
/* a value with its unit */
const valR = (C, v) => C.$ ? money(v) : C.k === true ? `$${vs(v)}${NBR}000` : vs(v, 3) + (C.u ? (C.u === "%" ? "" : NBR) + C.u : "");
const xwR = (C, x) => `${vs(x)}${NBR}${C.xs || (x === 1 ? C.x1 : C.xn)}`, everyR = C => C.dx === 1 ? `every ${C.x1}` : `every ${xwR(C, C.dx)}`;
const listR = D => D.map(v => vs(Math.abs(v), 2)).join(", ");

/* ---------- more stories that change at a rate that isn't constant ----------
   each one makes itself with friendly numbers. fam its name (one story once on a paper) · mean [what its name means, two that are wrong] · opp the other side of the same story */
const HALF4 = n => [n, n / 2, n / 4, n / 8, n / 16];
const MORE_V = [
  { fam:"savemore", K:[1, 1], mk:() => { const a = pick([2, 4, 5, 10]); return { say:`Ruby saves $${a} in the first week, $${2 * a} in the second week, $${3 * a} in the third week, and so on.`, t:"Saving more each week", th:"coins", xn:"weeks", x1:"week", dx:1, ys:[0, 1, 3, 6, 10, 15].map(v => v * a), $:true, it:"her total", ax:"Total ($)", mean:["She saves more each week than the week before", "She saves the same amount every week", "She saves less each week than the week before"] }; } },
  { fam:"ramp", K:[1, 1], mk:() => { const a = pick([4, 5, 10, 20]); return { say:"A ball rolls down a long ramp. Someone measures how far it has gone every second.", t:"Down a ramp", xn:"seconds", x1:"second", dx:1, ys:[0, 1, 4, 9, 16, 25].map(v => v * a), sq:x => a * x * x, u:"cm", it:"the distance", ax:"Distance (cm)", mean:["It goes further every second than the second before", "It goes the same distance every second", "It goes less far every second"] }; } },
  { fam:"germs", K:[1, 1], mk:() => { const c = pick([5, 10, 20, 25]); return { say:`There are ${c} bacteria in a dish. Every hour, the number doubles.`, t:"Bacteria", xn:"hours", x1:"hour", dx:1, ys:[1, 2, 4, 8, 16].map(v => v * c), sq:x => c * Math.pow(2, x), u:"", it:"the number of bacteria", ax:"Number of bacteria", mean:["More new bacteria appear every hour than the hour before", "The same number of new bacteria appear every hour", "Fewer new bacteria appear every hour"] }; } },
  { fam:"rocket", K:[1, 1], mk:() => ({ say:"A rocket lifts off. Its height is measured every second.", t:"Lift-off", xn:"seconds", x1:"second", dx:1, ys:[0, 5, 20, 45, 80, 125], sq:x => 5 * x * x, u:"m", it:"its height", ax:"Height (m)", mean:["It rises further every second than the second before", "It rises the same distance every second", "It rises less far every second"] }) },
  { fam:"brake", K:[1, -1], mk:() => { const a = pick([1, 2, 3]); return { say:"A driver brakes, and the car comes to a stop. The graph shows how far it goes while it is stopping.", t:"Braking", xn:"seconds", x1:"second", dx:1, ys:[0, 7, 12, 15, 16].map(v => v * a), sq:x => a * (8 * x - x * x), u:"m", it:"the distance", ax:"Distance (m)", mean:["It goes less far every second than the second before", "It goes further every second than the second before", "It goes backwards"] }; } },
  { fam:"typing", K:[1, -1], mk:() => { const s = pick([10, 12, 15]), D = pick([[8, 6, 4, 2], [9, 6, 3, 1], [10, 6, 4, 2]]); return { say:"Tom is learning to type. Every week, he counts how many words he can type in a minute.", t:"Learning to type", xn:"weeks", x1:"week", dx:1, ys:D.reduce((a, v) => a.concat(a[a.length - 1] + v), [s]), u:"", it:"his speed", ax:"Words a minute", mean:["He keeps getting faster, but by less each week", "He gets faster by more each week", "He gets slower each week"] }; } },
  { fam:"widen", K:[1, -1], mk:() => ({ say:"A steady tap fills a vase that gets wider and wider towards the top.", t:"A vase that gets wider", xn:"seconds", x1:"second", dx:5, ys:pick([[0, 9, 15, 19, 22], [0, 8, 13, 16, 18], [0, 6, 10, 13, 15]]), u:"cm", it:"the depth", ax:"Depth (cm)", mean:["It keeps filling, and the depth goes up by less each time", "It keeps filling, and the depth goes up by more each time", "Water is leaking out"] }) },
  { fam:"cliff", K:[-1, 1], mk:() => { const n = pick([3, 4, 5]), H = 5 * n * n; return { say:`A stone is dropped from a cliff that is ${H} m high.`, t:"Dropped from a cliff", xn:"seconds", x1:"second", dx:1, ys:Array.from({ length:n + 1 }, (_, i) => H - 5 * i * i), sq:x => H - 5 * x * x, u:"m", it:"its height", ax:"Height (m)", mean:["It falls faster and faster", "It falls more and more slowly", "It goes back up"] }; } },
  { fam:"pages", K:[-1, 1], mk:() => { const [N, a] = pick([[75, 5], [150, 10], [200, 10]]); return { say:`A book has ${N} pages. Ella reads ${a} pages on the first day, ${2 * a} on the second day, ${3 * a} on the third day, and so on.`, t:"Reading a book", xn:"days", x1:"day", dx:1, ys:[0, 1, 3, 6, 10, 15].map(v => N - v * a), u:"", it:"the number of pages left", ax:"Pages left", mean:["She reads more pages each day than the day before", "She reads the same number of pages every day", "She reads fewer pages each day than the day before"] }; } },
  { fam:"lolly", K:[-1, -1], mk:() => { const n = pick([48, 64, 80, 96]); return { say:`A jar has ${n} lollies in it. Every day, half of the lollies that are left get eaten.`, t:"A jar of lollies", xn:"days", x1:"day", dx:1, ys:HALF4(n), sq:x => n * Math.pow(.5, x), u:"", it:"the number of lollies left", ax:"Lollies left", mean:["Fewer lollies get eaten each day than the day before", "The same number of lollies get eaten every day", "More lollies get eaten each day than the day before"] }; } },
  { fam:"med", K:[-1, -1], mk:() => { const n = pick([40, 80, 160]); return { say:`A patient is given ${n} mg of a medicine. Every 4 hours, half of what is left in the body is used up.`, t:"Medicine", xn:"hours", x1:"hour", dx:4, ys:HALF4(n), sq:x => n * Math.pow(.5, x / 4), u:"mg", it:"the amount left", ax:"Amount left (mg)", mean:["It keeps going down, by less each time", "It keeps going down, by more each time", "It goes down, and then back up"] }; } },
  { fam:"pie", K:[-1, -1], mk:() => ({ say:"A hot pie is left on the bench. The room is at 20 °C.", t:"A hot pie", xn:"minutes", x1:"minute", dx:10, ys:pick([[80, 56, 42, 33, 28], [90, 62, 45, 35, 29]]), u:"°C", it:"its temperature", ax:"Temperature (°C)", mean:["It keeps cooling, more and more slowly", "It cools faster and faster", "It starts to warm up again"] }) }
];
/* the tool's own stories (not the ones in two parts), and the other side of a story */
const TOOL_V = HC ? HC.VAR.filter(z => !z.part && z.id !== "vase").map(z => { const D = HC.difs(z.ys), k = HC.kindD(D); return { fam:z.id, K:[k.d, k.t], tool:true, mk:() => z }; }) : [];
const ALL_V = MORE_V.concat(TOOL_V);
let nR = 0; const seenR = [];
/* the top of an axis for these numbers, and a step for its grid */
const topR = (m, n) => { const g = HC.niceN(m * 1.02, n || 8); return [r6(Math.ceil(m * 1.02 / g - 1e-9) * g), g]; };
function addV(z){ const C = z.mk(); if(C.id) return Object.assign(C, { K:z.K, fam:z.fam, tl:true }); C.id = `q${++nR}${z.fam}`; C.lv = ""; C.s = ""; C.verb = "change"; C.K = z.K; C.fam = z.fam; C.Y = topR(Math.max(...C.ys), 9)[0]; HC.VAR.push(C); return C; }
/* a story of this kind, one that hasn't just been used */
function storyR(K, ok){
  const L = ALL_V.filter(z => sameK(z.K, K) && (!ok || ok(z))), F1 = L.filter(z => !seenR.includes(z.fam)), z = pick(F1.length ? F1 : L.length ? L : ALL_V.filter(z => sameK(z.K, K)));
  seenR.push(z.fam); if(seenR.length > 7) seenR.shift(); return addV(z);
}
/* the four names in turn, so that a paper has all of them */
const bagR = {}; const turnR = (key, L) => { const B = bagR[key] = bagR[key] && bagR[key].length ? bagR[key] : shuffle(L); return B.pop(); };
const kindR = (key, con) => turnR(key, con ? KINDS.concat(CONK) : KINDS);

/* ---------- constant rates: the tool's own, and some more ---------- */
const MORE_C = [
  { fam:"plane", mk:() => ({ say:"A plane comes in to land. It is 900 m up, and it comes down by the same amount every minute.", t:"Coming in to land", xn:"minutes", x1:"minute", dx:1, X:6, u:"m", c:900, m:-150, it:"its height", ax:"Height (m)" }) },
  { fam:"walkC", mk:() => { const m = pick([60, 70, 80]); return { say:"Ana walks along a straight path from her front gate. She never speeds up or slows down.", t:"A steady walk", xn:"minutes", x1:"minute", dx:1, X:6, u:"m", c:0, m, it:"her distance from the gate", ax:"Distance (m)" }; } },
  { fam:"book", mk:() => { const m = pick([20, 30, 40]); return { say:`Sam has ${m * 7} pages left to read. He reads the same number every night.`, t:"A few pages a night", xn:"nights", x1:"night", dx:1, X:6, u:"pages", c:m * 7, m:-m, it:"the number of pages left", ax:"Pages left" }; } },
  { fam:"printer", mk:() => { const m = pick([15, 20, 25]); return { say:"A printer prints at the same rate all the time.", t:"Printing", xn:"minutes", x1:"minute", dx:1, X:6, u:"pages", c:0, m, it:"the number of pages", ax:"Pages printed" }; } },
  { fam:"pump", mk:() => { const c = pick([40, 50, 60]), m = pick([12, 15, 25]); return { say:`There is already some water in a tank. A pump adds more at the same rate all the time.`, t:"Filling a tank", xn:"minutes", x1:"minute", dx:2, X:10, u:"L", c, m, it:"the water in the tank", ax:"Water (L)" }; } },
  { fam:"drain", mk:() => { const m = pick([15, 20, 25]); return { say:"A pump empties a pool at the same rate all the time.", t:"Emptying a pool", xn:"hours", x1:"hour", dx:2, X:10, u:"kL", c:m * 12, m:-m, it:"the water in the pool", ax:"Water (kL)" }; } }
];
const ALL_C = MORE_C.concat(HC ? HC.CON.map(z => ({ fam:z.id, tool:true, mk:() => z })) : []);
function conR(ok){
  const L = ALL_C.map(z => [z, z.mk()]).filter(([z, C]) => !ok || ok(C, z)), F1 = L.filter(([z]) => !seenR.includes(z.fam)), [z, C] = pick(F1.length ? F1 : L); seenR.push(z.fam); if(seenR.length > 7) seenR.shift();
  C.fam = z.fam; if(!C.id){ C.id = `c${++nR}${z.fam}`; C.lv = ""; C.s = ""; C.Y = topR(Math.max(C.c, C.c + C.m * C.X), 9)[0]; HC.CON.push(C); } return C;
}

/* ---------- the tool's board for a story ---------- */
const hcQ = (mq, o) => Object.assign({ eng:"hc", mq }, o), tab2 = C => ({ tab:2, kind:"q", id:C.id, lvl:"a" }), tab1 = C => ({ tab:1, kind:"q", id:C.id, lvl:"b" });
/* Sweet and Mild: the steps are drawn. Medium: the graph alone, its steps on request. Spicy: after checking */
const boardV = (C, level, o) => { const s = early(level); return hcQ(tab2(C), Object.assign({ start:s ? "steps" : "draw", stop:"steps", view:"How Is It Changing?", pic:ePic("hc", tab2(C), s ? "steps" : "draw", { scn:{ skip:["lev", "lev0", "mk"] }, aria:s ? "The graph of the story, with its steps" : "The graph of the story" }), scn:{ skip:["lev", "lev0", "mk"] }, only2:["draw", "steps", "size", "name"] }, o || {})); };

/* the same for a constant rate. nums: the steps say how big they are */
const NOLAB = Array.from({ length:12 }, (_, i) => "st" + i), boardC = (C, level, nums, o) => { const s = early(level), scn = { skip:["lev", "lev0", "mk"].concat(nums ? [] : NOLAB) }; return hcQ(tab1(C), Object.assign({ start:s ? "step" : "draw", stop:"step", open:["step"], view:"How Is It Changing?", pic:ePic("hc", tab1(C), s ? "step" : "draw", { votes:{ step:"a" }, scn, aria:s ? "The graph of the story, a straight line, with its steps" : "The graph of the story, a straight line" }), scn, only2:["draw", "step", "row", "name"] }, o || {})); };

/* ---------- a graph with its steps, on a grid ---------- */
function plR(C, R, o){ const [Y, yg] = topR(Math.max(...R.ys), 8), nx = Math.round(R.X / C.dx), ny = Math.round(Y / yg); return Object.assign({ win:[0, R.X, 0, Y], xg:C.dx, yg, sq:clamp(330 / nx, 34, 74), sqy:clamp(214 / ny, 24, 44), fs:12.5, xt:C.xt || cap(C.xn), yt:C.ax, yf:C.$ ? money : null }, o || {}); }
const derR = C => HC.derive(C.ys ? tab2(C) : tab1(C));
/* the steps: across, then up or down (how "at"), or standing in a row on the axis ("row") */
const stepsR = (xs, ys, how, o) => ({ raw:g => { o = o || {}; let h = ""; const c = o.c || ORA, bw = clamp((g.X(xs[1]) - g.X(xs[0])) * .34, 6, 24);
  for(let i = 0; i < xs.length - 1; i++){ const a = ys[i], b = ys[i + 1], x0 = g.X(xs[i]), x1 = g.X(xs[i + 1]), D = Math.abs(b - a); if(D < 1e-9 && how === "row") continue;
    if(how === "row"){ const y0 = g.Y(0), y1 = g.Y(D); h += `<rect x="${f1q(x1 - bw)}" y="${f1q(y1)}" width="${f1q(bw)}" height="${f1q(Math.max(y0 - y1, 1))}" rx="2" fill="#fed7aa" fill-opacity=".85" stroke="${c}" stroke-width="1.6"/>`; if(o.lab) h += `<text x="${f1q(x1 - bw / 2)}" y="${f1q(y1 - 4)}" font-size="${g.f}" text-anchor="middle" class="halo ui" fill="${c}">${vs(D, 2)}</text>`; continue; }
    const ya = g.Y(a), yb = g.Y(b); h += `<path d="M${f1q(x0)} ${f1q(ya)}H${f1q(x1)}" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>`; if(D > 1e-9) h += `<path d="M${f1q(x1)} ${f1q(ya)}V${f1q(yb)}" stroke="${c}" stroke-width="4" fill="none"/>`;
    if(o.lab){ const m = (ya + yb) / 2 + g.f * .35; h += `<text x="${f1q(x1 + 5)}" y="${f1q(Math.abs(ya - yb) < g.f * 1.2 ? (b > a ? ya - 3 : ya - 3) : m)}" font-size="${g.f}" class="halo ui" fill="${c}">${b > a ? "+" : "−"}${vs(D, 2)}</text>`; } }
  return h; } });
const picR = (C, how, o) => { const R = derR(C), L = [{ fn:R.f, from:0, to:R.X, c:TEA, sw:3.2 }, { dots:R.xs.map((x, i) => [x, R.ys[i]]), c:TEA, r:4.2 }]; if(how) L.unshift(stepsR(R.xs, R.ys, how, { lab:true })); const g = plR(C, R, o); g.win = [0, r6(R.X + C.dx), g.win[2], g.win[3]]; g.sq = clamp(330 / Math.round(g.win[1] / C.dx), 34, 74); /* one more column, so that the last step has room for its number */ return gridF(Object.assign({ aria:`The graph of ${plainT(C.ax).toLowerCase()} against ${C.xn}` }, g), L); };
/* a table: along, then up; more: a row of steps */
const tabR = (C, xs, ys, o) => { const D = HC.difs(ys); return tabQ([[cap(C.xn)].concat(xs.map(x => vs(x))), [C.ax].concat(ys.map(y => vs(y, 3)))].concat(o && o.steps ? [["Step", ""].concat(D.map(v => (v > 0 ? "+" : "−") + vs(Math.abs(v), 2)))] : [])); };

const inQR = h => h.replace('class="tq"', 'class="tq inQ"');
/* ---------- small graphs to choose from, one for each kind ---------- */
const EXR = (a, b, L) => HC.EXPO(a, b, L), MGK = k => { const [d, t] = k, a = d > 0 ? .4 : 9.2, b = d > 0 ? 9.2 : .4, g = EXR(a, b, t * 3); return x => g(x / 10); };
const NMG = { "1,1":"A graph that goes up and gets steeper", "1,-1":"A graph that goes up and gets flatter", "1,0":"A straight line that goes up", "-1,1":"A graph that goes down and gets steeper", "-1,-1":"A graph that goes down and gets flatter", "-1,0":"A straight line that goes down" };
const mgR = k => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f:MGK(k), a:0, b:10, c:INKR }] }), NMG[k.join()]), mgF = (f, nm) => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f, a:0, b:10, c:INKR }] }), nm);
/* why a graph of kind k is wrong when the right one is a */
const whyK = (k, a, it) => k[0] !== a[0] ? `That one goes ${upR(k[0])}. ${cap(it)} goes ${upR(a[0])}.` : k[1] === 0 ? "That one is straight, so every step would be the same." : a[1] === 0 ? `That one gets ${k[1] > 0 ? "steeper" : "flatter"}. Here every step is the same.` : `That one gets ${k[1] > 0 ? "steeper" : "flatter"}, so its steps ${stR(k[1])}. Here they ${stR(a[1])}.`;

/* ---------- the two rows that make a name ---------- */
const rowWay = (d, it, lab) => rowKeep(lab || `${cap(it)} is`, d > 0 ? "u" : "d", [["u", "increasing", d > 0 ? null : "Read it from left to right."], ["d", "decreasing", d < 0 ? null : "Read it from left to right."]]);
function rowRate(d, t, it, D, lab){
  /* the usual mix-up: what gets bigger or smaller is the amount, not its steps. (The steps themselves are in the explanation that follows) */
  const say = "Look at how big each step is.", up = d > 0 ? `It is ${it} that gets bigger, not the steps.` : say, dn = d < 0 ? `It is ${it} that gets smaller, not the steps.` : say;
  return rowKeep(lab || "at", t > 0 ? "i" : t < 0 ? "s" : "c", [["i", "an increasing rate", t > 0 ? null : up], ["s", "a decreasing rate", t < 0 ? null : dn], ["c", "a constant rate", t === 0 ? null : say]]);
}

/* ---------- trips ----------
   parts [seconds, speed at the start, speed at the end, which way]. A part where the speed changes is a curve; every other part is straight */
const WHO = [["Mia", "she", "her", "home", "rides", "ride"], ["Leo", "he", "his", "home", "jogs", "jog"], ["Zara", "she", "her", "home", "rides", "ride"], ["Noah", "he", "his", "home", "rides", "ride"]];
const VEH = [["A bus", "it", "its", "the first stop", "drives", "drive"], ["A tram", "it", "its", "the depot", "goes", "go"], ["A train", "it", "its", "the station", "goes", "go"]];
/* the shapes of a trip, as [kind, way, slow]: f faster, s steady, d slowing down, w waiting */
const TSH = {
  a:[["f1", "s1", "d1"], ["s1", "d1", "w"], ["f1", "s1", "w"]],
  b:[["f1", "s1", "d1", "w"], ["f1", "d1", "w", "s-1"], ["s1", "d1", "w", "f1"]],
  c:[["f1", "s1", "d1", "w", "s-1"], ["s-1", "d-1", "w", "f1"], ["f1", "d1", "w", "f-1", "s-1"]],
  d:[["f1", "s1", "d1", "w", "f-1", "d-1"], ["f-1", "s-1", "d-1", "w", "f1"], ["f1", "s1", "D1", "o1", "d1"]]
};
function tripR(li, pickS){
  const sh = pickS || pick(TSH["abcd"[li]]), away = sh[0].endsWith("-1"), ped = Math.random() < .6 || away || sh.some(z => z.endsWith("-1")), W = pick(ped ? WHO : VEH), jog = W[4] === "jogs", V = ped ? jog ? 3 : pick([5, 6]) : pick([10, 15]), P = [];
  /* f and d: from 0 to V. If the part next to one of them isn't steady, it is still smooth where it can be */
  sh.forEach(z => { const k = z[0], d = z.endsWith("-1") ? -1 : 1, T = 20; if(k === "f") P.push([T, 0, V, d]); else if(k === "d") P.push([T, V, 0, d]); else if(k === "s") P.push([pick([20, 30]), V, V, d]); else if(k === "w") P.push([pick([10, 20]), 0, 0, 0]); else if(k === "D") P.push([T, V, V / 2, d]); else if(k === "o") P.push([30, V / 2, V / 2, d]); });
  /* the last part of a trip that slows down after a slower part starts from the slower speed */
  for(let i = 1; i < P.length; i++) if(sh[i][0] === "d" && sh[i - 1][0] === "o") P[i][1] = V / 2;
  const dd = p => p[3] * (p[1] + p[2]) / 2 * p[0]; let d0 = 0, z = 0, lo = 0; P.forEach(p => { z += dd(p); lo = Math.min(lo, z); }); if(lo < -1e-9) d0 = -lo + (away && Math.random() < .5 ? 0 : 0);
  let m = d0, q = d0; P.forEach(p => { q += dd(p); m = Math.max(m, q); }); const [Y0, yg] = topR(m, 7), Y = m > Y0 - yg * .9 ? r6(Y0 + yg) : Y0, X = P.reduce((a, p) => a + p[0], 0), C = { id:`t${++nR}`, lv:"", t:"", who:W[0], he:W[1], his:W[2], from:W[3], verb:W[4], vb:W[5], ped, d0, parts:P, sh, X, Y, yg, xg:10, ax:`Distance from ${W[3]} (m)`, say:"" };
  HC.TRIP.push(C); const R = HC.derive({ tab:3, id:C.id }); HC.TRIP.pop(); R.X = X; R.xg = 10; return R;
}
const KWR = { faster:"speeding up", slower:"slowing down", steady:"going at a steady speed", stop:"not moving" }, kpR = p => p.k === "stop" ? null : [p.dir, p.k === "faster" ? 1 : p.k === "slower" ? -1 : 0];
/* its graph: the parts have letters, and a dotted line where one part changes to the next. col: curved parts in purple (once it is checked) */
function tripPic(R, col, o){
  const C = R.C, X = R.X, pl = Object.assign({ win:[0, X, 0, C.Y], xg:10, yg:C.yg, xe:X > 100 ? 2 : 1, sq:clamp(420 / (X / 10), 26, 60), sqy:clamp(220 / (C.Y / C.yg), 24, 44), fs:12.5, xt:"Time (s)", yt:C.ax, aria:"A distance–time graph with lettered parts" }, o || {});
  const L = o && o.steps ? [stepsR(Array.from({ length:X / 10 + 1 }, (_, i) => i * 10), Array.from({ length:X / 10 + 1 }, (_, i) => r6(R.f(i * 10))), "at")] : []; L.push(...R.P.flatMap(p => { const cur = p.k === "faster" || p.k === "slower"; return [{ fn:R.f, from:p.t0, to:p.t1, c:col && cur ? PURR : TEA, sw:3.4 }]; }));
  L.push({ raw:g => R.P.map((p, i) => `${i ? `<path d="M${f1q(g.X(p.t0))} ${f1q(g.Y(0))}V${f1q(g.Y(C.Y))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5" fill="none"/>` : ""}<text x="${f1q(g.X((p.t0 + p.t1) / 2))}" y="${f1q(g.Y(C.Y) + g.f * 1.35)}" font-size="${g.f + 3}" font-weight="800" text-anchor="middle" class="halo ui" fill="${BLUR}">${p.n}</text>`).join("") });
  L.push({ dots:R.P.map(p => [p.t0, p.d0]).concat([[R.T, R.end]]), c:INKR, r:3.4 });
  return gridF(pl, L);
}

/* ---------- containers that a steady tap fills ----------
   r the inside radius at each height (0 the bottom, 1 the top) · k its kind, or two kinds with where one changes to the other */
const JARS = {
  straight:{ nm:"a glass with straight sides", r:() => .62, k:[[1, 0]] },
  tall:{ nm:"a narrow glass with straight sides", r:() => .36, k:[[1, 0]] },
  cone:{ nm:"a jar that gets narrower towards the top", r:h => .94 - .72 * h, k:[[1, 1]] },
  wide:{ nm:"a glass that gets wider towards the top", r:h => .22 + .72 * h, k:[[1, -1]] },
  bottle:{ nm:"a bottle with straight sides and a narrow neck", r:h => h < .58 ? .6 : .6 - .44 * (1 - Math.cos((h - .58) / .5 * Math.PI)) / 2, k:[[1, 0], [1, 1]] },
  round:{ nm:"a round vase", r:h => .3 + .58 * Math.sin(Math.PI * clamp(h * .94 + .03, 0, 1)), k:[[1, -1], [1, 1]] },
  waist:{ nm:"a vase with a narrow middle", r:h => .86 - .56 * Math.sin(Math.PI * h), k:[[1, 1], [1, -1]] }
};
/* the depth as it fills: time from 0 to 1, depth from 0 to 1 */
function fillR(id){ const J = JARS[id]; if(J.f) return J.f; const n = 240, V = [0]; for(let i = 1; i <= n; i++){ const r = J.r((i - .5) / n); V.push(V[i - 1] + r * r / n); } const T = V[n]; J.f = t => { const v = clamp(t, 0, 1) * T; let i = 1; while(i < n && V[i] < v) i++; return (i - 1 + (v - V[i - 1]) / (V[i] - V[i - 1])) / n; }; return J.f; }
/* where it changes from one kind to the other, as a time */
const turnJ = id => { const J = JARS[id], h = id === "bottle" ? .58 : .5, f = fillR(id); let a = 0, b = 1; for(let i = 0; i < 40; i++){ const m = (a + b) / 2; f(m) < h ? a = m : b = m; } return a; };
function jarS(id, o){
  o = o || {}; const J = JARS[id], H = 118, W = 122, tp = 20, y = h => tp + H * (1 - h), x = r => W / 2 + r * 46, n = 36, P = Array.from({ length:n + 1 }, (_, i) => i / n), fl = o.fill == null ? .3 : o.fill;
  const side = (a, b) => P.filter(h => h >= a - 1e-9 && h <= b + 1e-9), q = (L, s) => L.map(h => `${f1q(x(s * J.r(h)))} ${f1q(y(h))}`).join("L"), wl = side(0, fl);
  return `<svg class="pcPic jarS" viewBox="0 0 ${W} ${H + tp + 8}" role="img" aria-label="${esc(cap(J.nm))}">${fl ? `<path d="M${q(wl, 1)}L${q(wl.slice().reverse(), -1)}Z" fill="#7cc4f0"/>` : ""}<path d="M${q(P.slice().reverse(), -1)}L${q(P, 1)}" fill="none" stroke="#475569" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M${W / 2 - 17} ${3}h13q6 0 6 7v5h-6v-4q0-2-3-2h-10z" fill="#94a3b8"/>${fl ? `<path d="M${W / 2 - 1} 15V${f1q(y(fl))}" stroke="#55b3ea" stroke-width="3"/>` : ""}</svg>`;
}
/* =====================================================================
   TWO MORE KINDS OF ANSWER
     ord    sentences to put in order: tap what happens in part A, then
            what happens in part B, and so on
     (pad)  a graph to draw from words: drag where it starts and where each
            part ends, then drag the middle of a part to bend it
   ===================================================================== */
/* L: one for each part of the graph, in order: { h the sentence, k:[d, t] or null for not moving }. more: sentences that are left over */
const LETR = "ABCDEFGH";
/* never in the right order to begin with */
const mixUp = L => { for(let t = 0; t < 30; t++){ const S = shuffle(L), P = S.filter(z => z.i >= 0); if(P.filter((z, j) => z.i === j).length < Math.min(2, P.length - 1) && S[0].i !== 0) return S; } return shuffle(L); };
const ORDQ = (o, L, more, spec) => itemOf(o, stepOf(o.cat, "ord", Object.assign({ n:L.length, list:mixUp(L.map((z, i) => Object.assign({ i }, z)).concat((more || []).map(z => Object.assign({ i:-1 }, z)))), at:{}, why:o.why, miss:() => "" }, spec || {})));
/* at: the letter each sentence has now. The next letter is the first one that is free */
const freeR = s => { const U = Object.values(s.at); for(let i = 0; i < s.n; i++) if(!U.includes(i)) return i; return -1; };
const ordMsg = s => { const f = freeR(s), x = s.list.length - s.n; return f < 0 ? x ? "One sentence is left over. Tap one again to take its letter away." : "Tap one again to take its letter away." : `Tap what happens in part <b>${LETR[f]}</b>.`; };
function ordHTML(it, s){
  const lock = isDone(s);
  return `<div class="ordQ${lock ? " done" : ""}">${s.list.map((z, j) => { const a = s.at[j], on = a != null, m = s.marks && s.marks[j] != null ? s.marks[j] ? " right" : " wrong" : "", L = lock && !s.last ? z.i >= 0 ? LETR[z.i] : "" : on ? LETR[a] : "", ok = lock && z.i >= 0 && !s.last ? " right" : "";
    return `<button type="button" class="ordB${on ? " on" : ""}${lock ? ok || m : m}" data-ord="${j}" aria-pressed="${on}"${lock ? " disabled" : ""} aria-label="${esc((L ? `Part ${L}. ` : "") + plainT(z.h))}"><span class="ordK">${L || "&nbsp;"}</span><span class="ordW">${NB(z.h)}</span></button>`; }).join("")}</div>` + (lock ? "" : `<div class="plotF ordF"><span id="ordM" aria-live="polite">${ordMsg(s)}</span><button type="button" class="plotX" id="ordX"${Object.keys(s.at).length ? "" : " disabled"}>Clear</button></div>`);
}
function bindOrd(s){
  const card = $("qCard"), B = () => card.querySelectorAll("[data-ord]");
  const re = () => { B().forEach(b => { const j = +b.dataset.ord, a = s.at[j], on = a != null; b.classList.toggle("on", on); b.classList.remove("right", "wrong"); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? `Part ${LETR[a]}. ` : "") + plainT(s.list[j].h)); b.querySelector(".ordK").innerHTML = on ? LETR[a] : "&nbsp;"; }); $("ordM").innerHTML = ordMsg(s); $("ordX").disabled = !Object.keys(s.at).length; s.marks = null; };
  B().forEach(b => b.addEventListener("click", () => { const j = b.dataset.ord; if(s.at[j] != null) delete s.at[j]; else { const f = freeR(s); if(f < 0) return; s.at[j] = f; } re(); }));
  $("ordX").addEventListener("click", () => { s.at = {}; re(); });
}
function markOrd(it, s){
  const f = freeR(s); if(f >= 0) return { invalid:Object.keys(s.at).length ? `Part ${LETR[f]} has no sentence yet.` : "Tap the sentences in the order they happen." };
  /* two sentences that say the same thing about their parts can change places */
  const P = Array.from({ length:s.n }, (_, i) => s.list.find(z => z.i === i)), same = (a, b) => a.h === b.h, ok = j => { const z = s.list[j], a = s.at[j]; return a == null ? null : z.i === a || same(z, P[a]); };
  const marks = s.list.map((z, j) => ok(j)), all = marks.every(m => m !== false); if(all) return { ok:true, marks };
  const bad = s.list.map((z, j) => j).filter(j => marks[j] === false).sort((a, b) => s.at[a] - s.at[b]), j = bad[0], a = s.at[j];
  return { ok:false, marks, fix:`Look at part ${LETR[a]} again. ${s.miss(a, s.list[j])} ${s.why()}` };
}

/* ---------- a graph to draw ----------
   D: { X, ts:[0, …, X] where the parts begin and end, k:[[d, t], …] what the words say about each part, y0:[a, b, words] where it may start,
        en:[a, b, words] where it has to end (only if the words say so), fix:true (the ends are given, only the bends are asked for), ans:{ y, L }, st:{ y, L } or null,
        steps:true (the steps show while you draw), n steps in a part, xt, yt, it, pn names of the parts, f0:{ a graph that is there already }, one:i only this part can be moved, xn numbers along the axis } */
const CVS = .05, bendL = f => { const L = 2 * Math.log(1 / clamp(f, .1, .9) - 1); return Math.abs(L) < .55 ? 0 : Math.round(L * 100) / 100; }, midF = L => 1 / (Math.exp(L / 2) + 1);
const partF = (D, st, i) => { const a = D.ts[i], b = D.ts[i + 1], g = EXR(st.y[i], st.y[i + 1], st.L[i]); return x => g(clamp((x - a) / (b - a), 0, 1)); };
const cvF = (D, st) => x => { let i = D.ts.findIndex((t, j) => j && x <= t + 1e-9) - 1; if(i < 0) i = D.k.length - 1; return partF(D, st, i)(x); };
const PARTW = n => n === 2 ? ["first", "second"] : n === 3 ? ["first", "middle", "last"] : ["first", "second", "third", "last"], STW = { 1:"its steps get bigger", "-1":"its steps get smaller", 0:"its steps stay the same" };
/* what the words say about one part: "goes up, and its steps get smaller" */
const sayK = ([d, t]) => d === 0 ? "stays flat" : `goes ${upR(d)}, and ${STW[t]}`, steepAt = ([d, t]) => t > 0 ? "steepest at the end" : t < 0 ? "steepest at the start" : "a straight line";
/* look at a drawing: what is wrong with it (the first two things), or a nudge when it isn't clear yet */
function judgeCv(D, st){
  const out = [], n = D.k.length, pw = i => n > 1 ? `the ${PARTW(n)[i]} part` : "", nud = []; const put = t => out.push(t);
  if(D.y0 && !D.fix && (D.one == null || D.one === 0)){ const v = st.y[0]; if(v < D.y0[0] - .026 || v > D.y0[1] + .026) put(`It should start ${D.y0[2]}.`); }
  D.k.forEach(([d, t], i) => {
    if(D.one != null && D.one !== i) return; const a = st.y[i], b = st.y[i + 1], L = st.L[i], df = b - a, dd = Math.abs(df) < .026 ? 0 : Math.sign(df), Yr = n > 1 ? `In ${pw(i)}, yours` : "Yours", wd = n > 1 ? "The words say that it" : `But ${D.it}`;
    if(d === 0){ if(dd === 0) return; if(Math.abs(df) < .076) nud.push(`${n > 1 ? cap(pw(i)) + " is" : "It is"} nearly flat. Make it level.`); else put(`${Yr} goes ${upR(dd)}. The words say that it stays the same, so it should be flat.`); return; }
    if(dd === 0){ put(`${Yr} is flat. ${wd} goes ${upR(d)}.`); return; } if(dd !== d){ put(`${Yr} goes ${upR(dd)}. ${wd} goes ${upR(d)}.`); return; }
    const tt = Math.sign(L);
    if(tt !== t){ if(t === 0 && Math.abs(L) < .9) nud.push(`${n > 1 ? cap(pw(i)) + " is" : "It is"} nearly straight. Make it straight.`); else put(tt === 0 ? `${Yr} is straight, so every step is the same. It should bend: ${STW[t]}.` : t === 0 ? `${Yr} bends. Its steps stay the same, so it should be straight.` : `${Yr} bends the other way: it is ${steepAt([d, tt])}. It should be ${steepAt([d, t])}, because ${STW[t]}.`); return; }
    if(Math.abs(df) < .176) nud.push(`${n > 1 ? cap(pw(i)) + " goes" : "It goes"} the right way. Make it go further ${upR(d)}, so that the graph is clear.`); else if(t !== 0 && Math.abs(L) < 1) nud.push(`${n > 1 ? cap(pw(i)) + " bends" : "It bends"} the right way. Bend it a little more, so that it is clear.`);
  });
  if(D.en && !D.fix && (D.one == null || D.one === n - 1)){ const v = st.y[n]; if(v < D.en[0] - .026 || v > D.en[1] + .026) put(D.en[2]); }
  return out.length ? out.slice(0, 2).join(" ") : nud.length ? { nudge:nud[0] } : true;
}
/* the steps of a drawing, standing on the axis */
const cvSteps = (D, st, c, only) => ({ raw:g => { let h = ""; const n = D.n || (D.k.length > 1 ? 4 : 6); D.k.forEach((_, i) => { if(only != null && only !== i) return; const a = D.ts[i], b = D.ts[i + 1], f = partF(D, st, i), w = (g.X(b) - g.X(a)) / n, bw = clamp(w * .34, 5, 22); for(let j = 0; j < n; j++){ const x1 = a + (b - a) * (j + 1) / n, v = Math.abs(f(x1) - f(a + (b - a) * j / n)); if(v < .004) continue; const y1 = g.Y(v), y0 = g.Y(0); h += `<rect x="${f1q(g.X(x1) - bw - 2)}" y="${f1q(y1)}" width="${f1q(bw)}" height="${f1q(Math.max(1, y0 - y1))}" rx="2" fill="#fed7aa" fill-opacity=".8" stroke="${c || ORA}" stroke-width="1.4"/>`; } }); return h; } });
const cvLine = (D, st, g, c, o) => { o = o || {}; let h = ""; D.k.forEach((_, i) => { if(o.only != null && o.only !== i) return; const a = D.ts[i], b = D.ts[i + 1], f = partF(D, st, i), P = Array.from({ length:41 }, (_, j) => { const x = a + (b - a) * j / 40; return `${f1q(g.X(x))},${f1q(g.Y(f(x)))}`; }); h += `<polyline points="${P.join(" ")}" fill="none" stroke="${c}" stroke-width="${o.sw || 3.6}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`; }); return h; };
/* the empty axes of a drawing: squares to judge heights with, a dotted line where one part ends */
const cvPlane = D => Object.assign({ win:[0, D.X, 0, 1], xg:D.X / 6, yg:.2, sq:66, sqy:46, fs:13, xt:D.xt || "Time", yt:D.yt, xf:() => "", yf:() => "", aria:`Axes to draw on: ${plainT(D.yt)} up the side, ${plainT(D.xt || "time").toLowerCase()} along the bottom` }, D.pl || {});
const cvEdges = D => ({ raw:g => D.ts.slice(1, -1).map(t => `<path d="M${f1q(g.X(t))} ${f1q(g.Y(0))}V${f1q(g.Y(1))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5" fill="none"/>`).join("") });
/* a finished drawing, as a picture */
const cvPic = (D, st, o) => { o = o || {}; return gridF(Object.assign(cvPlane(D), o.pl || {}), [cvEdges(D)].concat(o.steps ? [cvSteps(D, st)] : [], [{ raw:g => cvLine(D, st, g, o.c || TEA) }, { dots:D.ts.map((t, i) => [t, st.y[i]]), c:o.c || TEA, r:4.2 }], o.more || [])); };
/* a small picture that belongs to the words of the question */
const withP = (it, svg) => { it.q += `<span class="qSm">${svg}</span>`; return it; };
function CURVQ(o, D){
  const n = D.k.length, st = D.st || { y:D.ts.map(() => .5), L:D.k.map(() => 0) }, hs = [], mine = i => D.one == null || i === D.one || i === D.one + 1, wd = i => i === 0 ? "Where it starts" : i === n ? "Where it ends" : `Where the ${PARTW(n)[i - 1]} part ends`;
  if(!D.fix) D.ts.forEach((t, i) => { if(D.one != null && !(i === D.one + 1)) return; hs.push({ name:wd(i), at:s => [t, s.y[i]], put:(s, x, y) => { s.y[i] = snapQ(y, CVS, 0, 1); return s; }, dir:"y", c:i === 0 ? BLUR : TEA, step:[1, CVS], say:s => `${Math.round(s.y[i] * 100)}% of the way up` }); });
  D.k.forEach((_, i) => { if(D.one != null && D.one !== i) return; const a = D.ts[i], b = D.ts[i + 1], m = (a + b) / 2; hs.push({ name:n > 1 ? `The bend of the ${PARTW(n)[i]} part` : "The bend", at:s => [m, partF(D, s, i)(m)], put:(s, x, y) => { const d = s.y[i + 1] - s.y[i]; if(Math.abs(d) < .026) return null; s.L[i] = bendL((y - s.y[i]) / d); return s; }, dir:"y", c:PURR, step:[1, .04], show:s => Math.abs(s.y[i + 1] - s.y[i]) >= .026, say:s => s.L[i] === 0 ? "straight" : s.L[i] > 0 ? "flatter at first, then steeper" : "steeper at first, then flatter" }); });
  const line = (s, g, how) => how === "ans" ? `${cvSteps(D, s, GRNR, D.one).raw(g)}${cvLine(D, s, g, GRNR, { only:D.one })}` : `${D.steps && how !== "bad" || how === "ok" ? cvSteps(D, s, null, D.one).raw(g) : ""}${cvLine(D, s, g, how === "ok" ? GRNR : how === "bad" ? "#64748b" : TEA, { only:D.one, dash:how === "bad" ? "7 6" : null })}`;
  const lay = [cvEdges(D)]; if(D.one != null) lay.push({ raw:g => D.k.map((_, i) => i === D.one ? "" : cvLine(D, D.ans, g, INKR, { only:i })).join("") });
  const tell = s => { const flat = D.k.every((_, i) => D.one != null && D.one !== i || Math.abs(s.y[i + 1] - s.y[i]) < .026), bent = s.L.some((v, i) => (D.one == null || D.one === i) && v); return D.fix ? "Drag the purple dot to bend it, or leave it straight." : flat ? D.one != null ? "Drag the end of this part up or down." : n > 1 ? "Drag the dots: the start, and the end of each part." : "Drag each end up or down." : bent ? D.one != null ? "Check the way it goes, and where it is steepest." : "Check the start, the way it goes, and where it is steepest." : `Drag ${n > 1 && D.one == null ? "a purple dot to bend that part" : "the purple dot to bend it"}, or leave it straight.`; };
  const it = PADQ(o, { plane:cvPlane(D), lay, st, hs, draw:(s, g, how) => line(s, g, how), chk:null, ans:D.ans, tell }), S0 = it.steps[0], w = S0.why; it.cv = D;
  /* what is wrong with it says enough: the whole explanation comes when it is right, or skipped */
  S0.chk = s => { const r = judgeCv(D, s); S0.off = typeof r === "string"; return r; }; S0.why = () => S0.off && !S0.skipped ? "" : w(); return it;
}
/* =====================================================================
   DIRECT, INVERSE OR NEITHER? — double one and see what happens to the
   other; test every pair; read the graph; say what stays the same and what
   it means. The trap all the way through: "one goes up and the other goes
   down" is not enough, and neither is one pair of numbers.
   ===================================================================== */
const TIMESW = { 2:["doubles", "halves"], .5:["halves", "doubles"] };

/* two of a kind on one paper: the second one is the other kind */
const lastV = {}, turnV = (k, v) => lastV[k] !== v, setV = (k, v) => { lastV[k] = v; };

/* ---------- change one: what happens to the other? ---------- */
function kdDouble(level){
  const w = stW(z => (level !== "sweet" || !["volt", "gear"].includes(z.id)) && turnV("d", !z.inv)), dir = !w.inv, m = level === "medium" ? pick([3, 5, 10]) : level === "spicy" ? pick([.5, 1.5, 4].filter(m => !w.dots || Number.isInteger(w.x0 * m))) : 2, T = TIMESW[m], X = `The ${w.xn}`, Y = `the ${w.yn}`;
  const why0 = `Think of the numbers: ${w.say.replace(/\. .*$/, ".")} ${dir ? w.m : w.m}`, same = "It does change. " + w.m;
  const r1 = T ? rowKeep(`${X} ${T[0]}. So ${Y}`, dir ? "u" : "d", [["u", T[0], dir ? null : w.m], ["d", T[1], dir ? w.m : null], ["s", "stays the same", same]]) : rowKeep(`${X} is multiplied by ${vs(m)}. So ${Y} is`, dir ? "u" : "d", [["u", `multiplied by ${vs(m)}`, dir ? null : w.m], ["d", `divided by ${vs(m)}`, dir ? w.m : null], ["s", dir ? `${vs(m)} more` : `${vs(m)} less`, `Try it with the numbers: ${dir ? `${w.y(w.y0)} for ${w.X(w.x0)}` : `${w.X(w.x0)}, ${w.y(w.y0)}`}. It is multiplying, not adding.`]]);
  const nx = r6(w.x0 * m), ny = r6(dir ? w.y0 * m : w.y0 / m); setV("d", dir);
  return FORMQ(whichQ(w, { cat:"kd-double", key:w.id, start:"fact", stop:"w", q:w.say, why:() => `${NW(`${vs(w.x0)} ${m < 1 ? `÷ ${1 / m}` : `× ${vs(m)}`} = ${vs(nx)}`)}, and ${NW(`${vs(w.y0)} ${(m < 1) === dir ? `÷ ${vs(m < 1 ? 1 / m : m)}` : `× ${vs(m < 1 ? 1 / m : m)}`} ${isR2(ny) ? "=" : "≈"} ${vs(ny, 2)}`)}. ${dir ? `Both change by the same multiplier: that is direct variation.` : `One is multiplied and the other is divided by the same number: that is inverse variation.`}`, only2:["fact", "w", "kk"] }), [r1, kindRow(dir ? "dir" : "inv", dir ? "In a direct variation, both are multiplied by the same number." : "In an inverse variation, one is multiplied and the other is divided by the same number.", level === "sweet")]);
}

/* ---------- a table to test ---------- */
const genXS = [[1, 2, 4], [2, 3, 6], [2, 4, 8], [3, 4, 6], [2, 5, 10], [1, 3, 6], [4, 5, 10], [3, 6, 12], [2, 3, 4, 6], [1, 2, 3, 6], [2, 4, 5, 10]];
/* a table with no story. t: dir, inv, or one of the near misses */
function genT(t){
  const xs = pick(t === "inv" || t === "sum" || t === "two" ? genXS.filter(z => z.length > 3 || t !== "two") : genXS), L = xs.reduce((a, b) => a * b / gcdN(a, b), 1), mx = Math.max(...xs), mn = Math.min(...xs);
  if(t === "dir"){ const k = pick([3, 4, 5, 6, 1.5, 2.5]); return { kd:"dir", k, xs, ys:xs.map(x => r6(k * x)) }; }
  if(t === "inv"){ const k = L * pick(L > 40 ? [1] : L > 20 ? [1, 2] : [2, 3, 4]); return { kd:"inv", k, xs, ys:xs.map(x => k / x) }; }
  if(t === "start"){ const m = pick([2, 3, 4]), c = pick([2, 3, 4, 6].filter(c => c !== m)); return { kd:"no", t, xs, ys:xs.map(x => m * x + c), ws:`${Y_} goes up by the same amount each time ${X_} goes up by 1. But at ${EQ0(`${X_} = 0`)} it would be ${c}, not 0.` }; }
  if(t === "add"){ const c = pick([3, 4, 5, 7]); return { kd:"no", t, xs, ys:xs.map(x => x + c), ws:`${Y_} is always ${c} more than ${X_}. Adding the same number is not the same as multiplying.` }; }
  if(t === "sum"){ const s = mx + pick([2, 3, 4, 6]); return { kd:"no", t, xs, ys:xs.map(x => s - x), ws:`${EQ0(`${X_} + ${Y_}`)} is always ${s}: the sum stays the same, not the product.` }; }
  if(t === "sq"){ const k = pick([1, 2, 3]); return { kd:"no", t, k, xs, ys:xs.map(x => k * x * x), ws:`${DIVH} changes. Twice ${X_} makes ${Y_} 4 times as big, not twice as big.` }; }
  if(t === "two"){ const k = L * pick(L > 20 ? [1, 2] : [2, 3, 4]), ys = xs.map(x => k / x), i = xs.length - 1; ys[i] = ys[i] - pick([1, 2].filter(d => ys[i] - d > 0)) || ys[i] + 1; return { kd:"no", t, xs, ys, ws:`${wordN(i).replace(/^./, m => m.toUpperCase())} of the products are ${vs(k)}. The last one isn’t. One pair that doesn’t fit is enough.` }; }
}
const testWhy = (xs, ys, kd) => `${DIVH}: ${xs.map((x, i) => q2V(ys[i] / x)).join(", ")}. ${MULH}: ${xs.map((x, i) => q2V(ys[i] * x)).join(", ")}.`;
const T4L = { sweet:["fruit", "pump", "cake", "walk"], mild:["taxi", "age", "candle", "song", "fruit", "pump", "cake", "walk"], medium:["sq", "med", "candle", "age"] };
function kdTable(level){
  if(level === "spicy" || level === "medium" && Math.random() < .6){
    const t = pick(level === "medium" ? ["dir", "inv", "start", "sum", "add"] : ["dir", "inv", "sq", "two", "two", "sum", "start"]), G = genT(t);
    return agree(FORMQ({ cat:"kd-table", key:"g" + t, calc:true, q:`Test every pair in this table.`, pic:tabV(null, G.xs, G.ys), pic2:() => tabV(null, G.xs, G.ys, { div:true, mul:true }), why:() => `${testWhy(G.xs, G.ys)} ${G.kd === "no" ? G.ws : `So ${G.kd === "dir" ? DIVH : MULH} stays the same, and it is ${KDN[G.kd]}: ${vrH(VR(G.kd === "dir" ? 1 : -1, G.k))}.`}` }, [testRow(G.kd, "Work out both for every pair."), kindRow(G.kd)]));
  }
  const L0 = T4L[level].filter(z => turnV("t", T4N.find(q => q.id === z).kd)), id = pick(L0.length ? L0 : T4L[level]), w = T4N.find(z => z.id === id), ys = w.xs.map(w.v), two = level === "sweet"; setV("t", w.kd);
  const r1 = testRow(w.kd, "Work out both for every pair."); if(two) r1.opts = r1.opts.slice(0, 2);
  return agree(FORMQ(testQ(w, { cat:"kd-table", key:w.id, start:"pts", stop:"dbl", calc:true, q:w.say, pic:tabV(w, w.xs, ys), pic2:() => tabV(w, w.xs, ys, { div:true, mul:true }), same:false, why:() => `${testWhy(w.xs, ys)} ${w.kd === "no" ? w.why : `So it is ${KDN[w.kd]}, and ${vrH(VR(w.kd === "dir" ? 1 : -1, w.k))}.`}` }), [r1, kindRow(w.kd, null, two)]));
}

/* ---------- stories to sort ---------- */
function kdSort(level){
  const n = { sweet:[3, 2, 0], mild:[2, 1, 2], medium:[1, 2, 2], spicy:[1, 2, 2] }[level], hard = level === "medium" || level === "spicy", P = { dir:hard ? LINES.dir.slice(2) : LINES.dir.slice(0, 6), inv:hard ? LINES.inv : LINES.inv.filter((z, i) => i !== 4), no:level === "mild" ? LINES.no.slice(0, 4) : LINES.no.slice(1) };
  if(level === "sweet" && Math.random() < .5){ n[0] = 2; n[1] = 3; }
  const R = ["dir", "inv", "no"].flatMap((k, i) => shuffle(P[k]).slice(0, n[i]).map(z => [z[0], k, z[1]]));
  if(hard) { const sq = [LINES.no[4], LINES.no[5]], has = R.filter(z => z[1] === "no"); if(!has.some(z => sq.some(q => q[0] === z[0]))) R[R.indexOf(has[0])] = [pick(sq)].map(z => [z[0], "no", z[1]])[0]; }
  const tell = R.filter(z => z[1] === (level === "sweet" ? "inv" : "no"));
  return SORTQ({ cat:"kd-sort", key:"sort", q:level === "sweet" ? "Each line has two amounts. Do they vary directly or inversely?" : "Each line has two amounts. Do they vary directly, inversely, or neither?", nudge:"Double the first one. What happens to the second?", why:() => tell.map(z => `${z[0]}: ${z[2]}.`).join(" ") }, R.map(z => [z[0], z[1]]), level === "sweet" ? [["dir", "Direct"], ["inv", "Inverse"]] : [["dir", "Direct"], ["inv", "Inverse"], ["no", "Neither"]]);
}

/* ---------- which graph shows the story? ---------- */
function kdGraph(level){
  const bad = level === "medium" || level === "spicy", kd = level === "sweet" ? pick(["dir", "inv"]) : pick(["dir", "inv", "inv", "no"]);
  if(kd === "no"){
    const Z = { taxi:["start", "That one starts at $0. This taxi costs $6 before it goes anywhere."], candle:["down", "A candle gets shorter by the same amount every hour."], song:["flat", "More singers don’t change how long the song takes."], sq:["up", "Twice the side gives 4 times the area, so the graph gets steeper."] }, id = pick(bad ? ["candle", "sq", "song"] : ["taxi", "candle", "song"]), w = T4N.find(z => z.id === id), ok = Z[id][0], wr = shuffle(["dir", "inv", "start", "down", "up", "flat"].filter(z => z !== ok)).sort((a, b) => (({ taxi:["dir"], candle:["inv"], song:["dir", "inv"], sq:["dir", "start"] })[id].includes(b) ? 1 : 0) - (({ taxi:["dir"], candle:["inv"], song:["dir", "inv"], sq:["dir", "start"] })[id].includes(a) ? 1 : 0)).slice(0, 3);
    const yy = { dir:id === "taxi" ? Z.taxi[1] : `That is direct variation: 0 of one gives 0 of the other, and ${DIVH} stays the same.`, inv:id === "candle" ? `That curve never gets to 0. This candle burns right down.` : `That one goes down.`, start:"That one goes up by the same amount each time, from a start that isn’t 0.", down:"That one goes down.", up:"That one gets steeper and steeper.", flat:"That one never changes." };
    return MC(testQ(w, { cat:"kd-graph", key:w.id, gph:true, after:true, q:`${w.say} Which graph shows it? ${axW(w)}`, opts:[ok].concat(wr).map(mgV), whys:[null].concat(wr.map(z => yy[z])), why:() => `${w.why} It is neither direct nor inverse.`, only2:["pts", "is"] }));
  }
  const w = stW(z => !!z.inv === (kd === "inv") && !["volt", "gear", "map"].includes(z.id)), wr = kd === "dir" ? ["inv", "start", pick(["up", "flat"])] : ["down", "dir", pick(["flat", "start"])];
  const yy = kd === "dir" ? { inv:`That one goes down. ${w.m}`, start:`That one doesn’t start at (0, 0). When the ${w.xn} is 0, the ${w.yn} is 0.`, up:`That one gets steeper, so ${DIVH} doesn’t stay the same.`, flat:`That one never changes. ${w.m}` } : { down:`That straight line gets to 0. Here the product stays the same, and 0 times anything is 0.`, dir:`That one goes up. ${w.m}`, flat:`That one never changes. ${w.m}`, start:`That one goes up. ${w.m}` };
  return MC(whichQ(w, { cat:"kd-graph", key:w.id, gph:true, after:true, q:`${w.say} Which graph shows it? ${axW(w)}`, opts:[kd].concat(wr).map(mgV), whys:[null].concat(wr.map(z => yy[z])), why:() => kd === "dir" ? `This is direct variation, so the graph is a straight line from ${PTH([0, 0])}.` : `This is inverse variation. The product is always ${vs(w.k)}, so the curve gets closer and closer to each axis and never touches it.`, only2:["fact", "kk"] }));
}

/* ---------- read it from its graph ---------- */
function kdRead(level){
  const t = pick({ sweet:["dir", "inv"], mild:["dir", "inv", "start", "down"], medium:["inv", "start", "down", "sq"], spicy:["inv", "exp", "exp", "downP", "sq"] }[level]);
  const Z = { dir:() => { const [k, P] = pick([[2, [2, 5]], [1.5, [2, 6]], [3, [1, 3]], [2.5, [2, 4]], [.5, [4, 10]]]); return { kd:"dir", k, f:x => k * x, P }; },
    inv:() => { const [k, P] = pick(level === "spicy" ? [[24, [3, 4, 8]], [36, [4, 6, 9]], [12, [2, 3, 6]]] : [[12, [2, 6]], [24, [3, 8]], [18, [2, 6]], [20, [4, 5]], [30, [5, 6]], [36, [4, 9]]]); return { kd:"inv", k, f:x => k / x, P }; },
    start:() => { const [m, c, P] = pick([[1, 3, [3, 6]], [2, 2, [1, 4]], [.5, 4, [4, 8]], [1, 5, [1, 5]]]); return { kd:"no", f:x => m * x + c, P, ws:`It is a straight line, but it starts at ${c} on the ${yAx}, not at 0.` }; },
    down:() => { const [s, m, P] = pick([[12, 1, [3, 6]], [10, 1, [2, 6]], [12, 2, [1, 4]]]); return { kd:"no", f:x => s - m * x, P, ws:`It goes down, but in a straight line, and it reaches the ${xAx}.` }; },
    sq:() => { const [k, P] = pick([[1, [1, 3]], [.5, [2, 4]], [.25, [2, 6]]]); return { kd:"no", f:x => k * x * x, P, ws:`It starts at ${PTH([0, 0])}, but it isn’t straight.` }; },
    exp:() => { const c = pick([24, 16]); return { kd:"no", f:x => c * Math.pow(.5, x), P:[1, 2, 3], ws:`It looks like an inverse variation, and the first two products are both ${c / 2}. The third is ${3 * c / 8}. This curve halves every time instead.` }; },
    downP:() => { const [s, a, b, c] = pick([[10, 4, 6, 8], [9, 3, 6, 8], [12, 5, 7, 10], [12, 4, 8, 10]]); return { kd:"no", f:x => s - x, P:[a, b, c], ws:`The first two products are both ${a * b}. The third is ${c * (s - c)}. One that doesn’t fit is enough, and the graph is a straight line.` }; } }[t]();
  const P = Z.P.map(x => [x, r6(Z.f(x))]), mx = Math.max(...Z.P), Y = Math.max(...P.map(p => p[1]), t === "start" || t === "down" || t === "downP" ? Z.f(0) : 0), pl = plV(null, mx * 1.35, Y * 1.2), c = "#334155", pic = k => picV(pl, [{ fn:Z.f, c:k ? COLV[Z.kd] : c, sw:3 }].concat(P.map(p => PTV(p, k ? COLV[Z.kd] : FCOL.ink, { at:!["dir", "start", "sq"].includes(t) ? null : p[1] < Y * .16 ? "l" : "b" }))), "A graph with some of its points marked");
  const V = P.map(p => q2V(p[1] / p[0])).join(", "), M = P.map(p => q2V(p[1] * p[0])).join(", "), say = `${DIVH}: ${V}. ${MULH}: ${M}.`, two = level === "sweet", r1 = testRow(Z.kd, "Work them out at each marked point.", "The same at every marked point"); if(two) r1.opts = r1.opts.slice(0, 2);
  return agree(FORMQ({ cat:"kd-read", key:"rd" + t, calc:true, q:`Is this graph ${two ? "direct variation or inverse variation" : "direct variation, inverse variation, or neither"}? Test the marked points.`, pic:pic(0), pic2:() => pic(1), why:() => `${say} ${Z.kd === "no" ? Z.ws : Z.kd === "dir" ? `It is a straight line from ${PTH([0, 0])}, and ${vrH(DIRV(Z.k))}.` : `The curve is ${vrH(INVV(Z.k))}: it gets closer and closer to each axis and never touches it.`}` }, [r1, kindRow(Z.kd, null, two)]));
}

/* ---------- what stays the same, and what it means ---------- */
function kdConst(level){
  const w = stW(z => level === "sweet" ? !["volt", "gear", "map"].includes(z.id) : true), S_ = KSAY[w.id], inv = !!w.inv, xn = nmX(w), yn = nmY(w), a = `${yn} ÷ ${xn}`, b = `${xn} × ${yn}`;
  const rows = [rowKeep("What stays the same?", inv ? "b" : "a", [["a", cap(a), inv ? `That is for direct variation. ${w.m}` : null], ["b", cap(b), inv ? null : `That is for inverse variation. ${w.m}`]]),
    rowNum("It is always", w.k, { w:"wide", al:"It is always", pre:w.$ && inv ? "$" : "", slips:slipL(w.k, [[inv ? w.y0 / w.x0 : w.x0 * w.y0, inv ? "In an inverse variation it is the product that stays the same." : "In a direct variation it is the quotient that stays the same."], [inv ? w.x0 / w.y0 : w.x0 / w.y0, inv ? "In an inverse variation it is the product that stays the same." : `That is upside down: ${a}.`], [w.x0 + w.y0, "Multiply or divide. Adding doesn’t stay the same."]]) }),
    rowPick("What it means here", [[S_.R]].concat(S_.W.map(z => [z, `${w.km(w.k)}`])))];
  return FORMQ(whichQ(w, { cat:"kd-const", key:w.id, start:"fact", stop:"w", calc:true, q:w.say, why:() => `${kWork(w)}. ${w.km(w.k)}`, only2:["fact", "w", "kk"] }), rows);
}

/* ---------- the story, said in words: NESA's sentences ---------- */
function kdSay(level){
  const w = stW(z => (level !== "sweet" || !["volt", "gear", "map"].includes(z.id)) && turnV("s", !z.inv)), p = w.inv ? -1 : 1, [sy, sx] = SNW(w).map(theS), S1 = (a, h, b) => `${cap(a)} ${h} ${b}`; setV("s", !w.inv);
  const why = () => `${w.m} ${kWork(w)}, and that stays the same${w.inv ? " when you multiply" : " when you divide"}. So ${S1(sy, SAYW[p][0], sx).replace(/^The/, "the")}.`;
  if(level === "sweet"){
    const i = rnd(0, 1); return MC(whichQ(w, { cat:"kd-say", key:w.id, start:"fact", stop:"w", q:`${w.say} Which sentence is true?`, opts:[S1(sy, SAYW[p][i], sx), S1(sy, SAYW[-p][i], sx), `${cap(sy)} doesn’t depend on ${sx}`], whys:[null, `${w.m} Double one. What happens to the other?`, w.m], why, only2:["fact", "w", "kk"] }));
  }
  /* true or false: the same thing said in different ways, and at Spicy the other way round */
  const T = [[S1(sy, pick(SAYW[p].slice(0, 2)), sx), "t"], [S1(sy, SAYW[p][2], sx), "t"]], N = [[S1(sy, pick(SAYW[-p].slice(0, 2)), sx), "f"], [S1(sy, SAYW[-p][2], sx), "f"]], back = [[S1(sx, pick(SAYW[p]), sy), "t"], [S1(sx, pick(SAYW[-p]), sy), "f"]];
  const R = level === "spicy" ? T.concat(N, [pick(back)]) : T.concat(N, [pick([[S1(sy, SAYW[p].slice(0, 2).find(h => !T[0][0].includes(h)), sx), "t"], [S1(sy, SAYW[-p].slice(0, 2).find(h => !N[0][0].includes(h)), sx), "f"]])]);
  return SORTQ(whichQ(w, { cat:"kd-say", key:w.id, start:"fact", stop:"w", q:`${w.say} Which of these sentences are true?`, nudge:"Double one. What happens to the other?", why:() => `${why()} ${level === "spicy" ? "It works the other way round as well." : p === 1 ? "“Varies directly as”, “is directly proportional to” and “is proportional to” all mean the same thing." : "“Varies inversely as”, “is inversely proportional to” and “is proportional to the reciprocal of” all mean the same thing."}`, only2:["fact", "w", "kk"] }), R, [["t", "True"], ["f", "False"]]);
}

/* ---------- words and symbols ---------- */
function kdWords(level){
  if(level === "sweet" || level === "mild"){
    const p = pick([1, -1]), sym = level === "mild" && Math.random() < .3, s = sym ? `“${propH(p)}”` : `“${Y_} ${level === "mild" ? pick(SAYW[p].slice(1)) : sayW(p, level)} ${X_}”`, all = { 1:vrG(1), "-1":vrG(-1), a:EQ0(`${Y_} = ${X_} + ${K_}`), b:EQ0(`${Y_} = ${K_} − ${X_}`) };
    const W = p === 1 ? [["-1", `There ${MULH} is always ${K_}: that is inverse variation.`], ["a", `That adds ${K_} every time. Twice ${X_} doesn’t give twice ${Y_}.`], ["b", `That goes down in a straight line.`]] : [["1", `There ${DIVH} is always ${K_}: that is direct variation.`], ["b", `That goes down, but in a straight line. ${MULH} doesn’t stay the same.`], ["a", `That one goes up.`]];
    return MC({ cat:"kd-words", key:"wd" + p, two:true, q:`Which equation says that ${s}? ${K_} is the <b>constant of variation</b>: a number that stays the same.`, opts:[all[p]].concat(W.map(z => all[z[0]])), whys:[null].concat(W.map(z => z[1])), why:() => p === 1 ? `${NW(`${Y_} ÷ ${X_} = ${K_}`)} says the same as ${vrG(1)}. ${sym ? "" : `In symbols: ${propH(1)}.`}` : `${s.includes("reciprocal") ? `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, and ${K_} times that is ${EQ0(FR(K_, X_))}. ` : ""}${NW(`${X_} × ${Y_} = ${K_}`)} says the same as ${vrG(-1)}. ${sym ? "" : `In symbols: ${propH(-1)}.`}` });
  }
  const A = { 1:SAYW[1].slice(0, 2).map(h => `${Y_} ${h}\u00a0${X_}`).concat([propH(1), `${DIVH} is always the same`, `Double ${X_}, and ${Y_} doubles, every time`]), "-1":SAYW[-1].slice(0, 2).map(h => `${Y_} ${h}\u00a0${X_}`).concat([propH(-1), `${MULH} is always the same`, `Double ${X_}, and ${Y_} halves, every time`]), n:[`${Y_} goes up when ${X_} goes up`, `${Y_} goes down when ${X_} goes up`, `${Y_} is always 3 more than ${X_}`, `${EQ0(`${X_} + ${Y_}`)} is always the same`] };
  const R = [[`${Y_} ${SAYW[1][2]}\u00a0${X_}`, "1"], [`${Y_} ${SAYW[-1][2]}\u00a0${X_}`, "-1"]], sp = level === "spicy", add = (k, n) => shuffle(A[k]).slice(0, n).forEach(h => R.push([h, k])); if(sp){ add("1", 1); add("-1", 1); add("n", 2); } else { const a = rnd(1, 2); add("1", a); add("-1", 3 - a); }
  return SORTQ({ cat:"kd-words", key:"wds", q:`Which equation goes with each one? ${K_} is the constant of variation.${sp ? " Choose “Neither” if the words don’t give you one of them." : ""}`, nudge:`Try ${NW(`${K_} = 12`)}, with ${EQ0(`${X_} = 1`)} and then ${EQ0(`${X_} = 2`)}.`, why:() => `“Proportional to ${X_}” is ${K_} times ${X_}. “Proportional to the reciprocal of ${X_}” is ${K_} times ${EQ0(FR("1", X_))}, which is the same as ${K_} divided by ${X_}.${sp ? " “Goes up” and “goes down” don’t say enough: the multiplying has to match." : ""}` }, R, [["1", vrG(1)], ["-1", vrG(-1)]].concat(sp ? [["n", "Neither"]] : []));
}

/* ---------- one value is wrong ---------- */
function kdOdd(level){
  const kd = pick(["dir", "inv", "inv"]), G = tryQ(() => { const g = genT(kd); return g; }, g => g.xs.length > 3 && g.ys.every(v => Number.isInteger(v * 2)) && Math.max(...g.ys) < 100, 400), i = rnd(0, G.xs.length - 1), good = G.ys[i], ys = G.ys.slice();
  const near = [i && i < G.ys.length - 1 ? (G.ys[i - 1] + G.ys[i + 1]) / 2 : null, good + 1, good - 1, good + 2, good - 2].filter(v => v != null && v > 0 && Math.abs(v - good) > .4 && Number.isInteger(v * 2) && !G.ys.includes(v)); ys[i] = pick(near); const k = G.k;
  return FORMQ({ cat:"kd-odd", key:"odd" + kd, calc:true, q:`${Y_} ${sayW(kd === "dir" ? 1 : -1, level)} ${X_}. One value of ${Y_} in this table is wrong. Which one, and what should it be?`, pic:tabV(null, G.xs, ys), pic2:() => tabV(null, G.xs, G.ys, kd === "dir" ? { div:true } : { mul:true }), why:() => `${kd === "dir" ? DIVH : MULH} is ${vs(k)} in all the other columns. So at ${EQ0(`${X_} = ${G.xs[i]}`)}, ${kd === "dir" ? NW(`${Y_} = ${vs(k)} × ${G.xs[i]} = ${vs(good)}`) : NW(`${Y_} = ${vs(k)} ÷ ${G.xs[i]} = ${vs(good)}`)}.` },
    [rowKeep("The wrong one is at", "abcdef"[i], G.xs.map((x, j) => ["abcdef"[j], EQ0(`${X_} = ${x}`), j === i ? null : `The one at ${EQ0(`${X_} = ${x}`)} fits.`])), rowNum(`${Y_} should be`, good, { w:"co", al:"y should be", slips:slipL(good, [[ys[i], "That is the value that is there already."], [kd === "dir" ? k / G.xs[i] : k * G.xs[i], kd === "dir" ? "In a direct variation, multiply by the number that stays the same." : "In an inverse variation, divide by x."]]) })]);
}

/* ---------- true or false ---------- */
const TFV = [
  [`If ${Y_} varies directly as ${X_}, then doubling ${X_} doubles ${Y_}`, 1], [`If ${Y_} is proportional to the reciprocal of ${X_}, then doubling ${X_} halves ${Y_}`, 1], [`“Varies directly as” and “is proportional to” mean the same thing`, 1], [`Indirect variation is another name for inverse variation`, 1], [`The graph of a direct variation goes through ${PTH([0, 0])}`, 1], [`In an inverse variation, ${MULH} is always the same`, 1], [`In an inverse variation, ${X_} can’t be 0`, 1], [`If ${propH(-1)}, then halving ${X_} doubles ${Y_}`, 1], [`In ${vrG(1)}, the constant of variation is the gradient of the graph`, 1], [`In both kinds, the constant of variation is the value of ${Y_} when ${EQ0(`${X_} = 1`)}`, 1],
  [`If ${Y_} goes up when ${X_} goes up, it has to be direct variation`, 0, "A taxi with a start fee goes up too, but twice as far doesn’t cost twice as much."], [`If ${Y_} goes down when ${X_} goes up, it has to be inverse variation`, 0, "A burning candle gets shorter by the same amount every hour. Its graph is a straight line that reaches 0."], [`“${Y_} is proportional to the reciprocal of ${X_}” means ${vrG(1)}`, 0, `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, so it means ${vrG(-1)}.`], [`In ${vrG(-1)}, the constant of variation is ${X_}`, 0, `The constant is ${K_}. ${X_} is the one that changes.`], [`Every straight line is the graph of a direct variation`, 0, `Only the straight lines through ${PTH([0, 0])} are.`], [`If ${propH(1)}, then adding 2 to ${X_} adds 2 to ${Y_}`, 0, `In ${propH(1)}, adding 2 to ${X_} adds ${NW(`2 × ${K_}`)} to ${Y_}.`], [`The graph of an inverse variation reaches the ${xAx} if you go far enough`, 0, `An inverse variation never reaches the ${xAx}: ${Y_} would be 0, and so would the product.`], [`The graph of an inverse variation is a straight line that goes down`, 0, `An inverse variation is a curve.`], [`Two pairs of numbers with the same product are enough to be sure it is inverse variation`, 0, "Every pair has to have the same product. Two of them are not enough."]
];
function kdTF(level){
  const nT = pick([2, 3]), R = shuffle(TFV.filter(z => z[1])).slice(0, nT).concat(shuffle(TFV.filter(z => !z[1])).slice(0, 5 - nT));
  return SORTQ({ cat:"kd-true", key:"tf", q:"True or false?", nudge:"Try some numbers.", why:() => R.filter(z => !z[1]).map(z => z[2]).join(" ") }, R.map(z => [z[0], z[1] ? "t" : "f"]), [["t", "True"], ["f", "False"]]);
}

/* ---------- spot the mistake ---------- */
function kdMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["swap", "first", "div"], mild:["down", "up", "first"], medium:["up", "zero", "line", "add"], spicy:["recip", "sum", "pct", "zero"] }[level]), Z = (q, L, r, w, y, o) => MISV("kd-mis", W0, q, L, r, w, y, o);
  if(W0 === "swap"){ const [a, h] = pick([[2, 9], [3, 8], [4, 6]]); return Z(`${pl2(a, "tap")} fill a pool in ${h} hours. ${who} works out the time for ${2 * a} taps.`, [`${NW(`${2 * a}`)} is twice ${a}`, NW(`${h} × 2 = ${2 * h} hours`)], "More taps take less time, so it should be halved", [[`It should be ${NW(`${h} + ${a} = ${h + a}`)} hours`, "Would more taps take more time?"], [`It should be ${NW(`${h} − ${a} = ${h - a}`)} hours`, `Try the product: ${NW(`${a} × ${h} = ${a * h}`)}, but ${NW(`${2 * a} × ${h - a} = ${2 * a * (h - a)}`)}.`], ["Nothing", `Would twice as many taps take ${2 * h} hours?`]], () => `Twice as many taps take half the time: ${NW(`${h} ÷ 2 = ${h / 2}`)} hours. Check the product: ${NW(`${a} × ${h} = ${a * h}`)} and ${NW(`${2 * a} × ${kN(h / 2)} = ${a * h}`)}.`); }
  if(W0 === "first"){ const G = pick([{ xs:[2, 3, 4], ys:[12, 9, 6] }, { xs:[2, 4, 5], ys:[10, 5, 3] }, { xs:[1, 3, 4], ys:[12, 4, 2] }]), k = G.xs[0] * G.ys[0], j = G.xs.findIndex((x, i) => x * G.ys[i] !== k); return Z(`${who} tests this table.${tabV(null, G.xs, G.ys, { cls:"inQ" })}`, [NW(`${G.xs[0]} × ${G.ys[0]} = ${k}`), `So it is inverse variation, and ${NW(`${K_} = ${k}`)}`], "Only one pair was tested, and the others don’t all fit", [[`It should be ${NW(`${G.ys[0]} ÷ ${G.xs[0]} = ${kN(G.ys[0] / G.xs[0])}`)}, so it is direct`, `Does ${DIVH} stay the same?`], [`${NW(`${G.xs[0]} × ${G.ys[0]}`)} isn’t ${k}`, "It is. Look at the other pairs."], ["Nothing", "Work out the product for every pair."]], () => `${MULH}: ${G.xs.map((x, i) => x * G.ys[i]).join(", ")}. They aren’t all the same, so it isn’t inverse variation. ${DIVH} changes as well, so it is neither.`); }
  if(W0 === "div"){ const [l, a] = pick([[3, 36], [5, 60], [4, 48]]); return Z(`${l} litres of paint cover ${a} m². ${who} finds what stays the same.`, [NW(`${l} × ${a} = ${l * a}`), `So paint × area is always ${l * a}`], "It should be area ÷ paint: twice the paint covers twice the area", [["The two numbers should be added", "Twice the paint covers twice the area. Which sum stays the same then?"], ["It should be paint ÷ paint", "That is always 1, whatever happens."], ["Nothing", `Then 1 litre would cover ${l * a} m².`]], () => `${NW(`${a} ÷ ${l} = ${a / l}`)}: each litre covers ${a / l} m², however much paint there is. This is direct variation.`); }
  if(W0 === "down") return Z(`A candle is 20 cm tall, and it burns 2 cm every hour. ${who} writes:`, ["As the time goes up, the height goes down", "So the height varies inversely as the time"], "Going down isn’t enough: time × height has to stay the same", [["It varies directly as the time", "Twice the time doesn’t give twice the height."], ["The height goes up", "It burns, so it gets shorter."], ["Nothing", "Work out time × height after 1 hour, and after 2 hours."]], () => `After 1 hour, ${NW("1 × 18 = 18")}. After 2 hours, ${NW("2 × 16 = 32")}. The product changes, so it isn’t inverse. It is a straight line, and it reaches 0.`, testQ(T4N.find(z => z.id === "candle"), { start:"pts", stop:"pts" }));
  if(W0 === "up") return Z(`A taxi costs $6 to start, then $3 for every kilometre. ${who} writes:`, ["Every kilometre adds the same amount", "So the cost varies directly as the distance"], "The $6 start: twice the distance isn’t twice the cost", [["It varies inversely as the distance", "The cost goes up with the distance."], ["Every kilometre adds a different amount", "It is always $3."], ["Nothing", "Compare the cost of 2 km with the cost of 4 km."]], () => `2 km costs ${NW("$6 + $6 = $12")} and 4 km costs ${NW("$6 + $12 = $18")}, not $24. The graph is a straight line that starts at 6, not at ${PTH([0, 0])}.`, testQ(T4N.find(z => z.id === "taxi"), { start:"pts", stop:"pts" }));
  if(W0 === "zero"){ const k = pick([12, 24, 36]); return Z(`${who} sketches ${vrH(INVV(k))}.`, [`At ${EQ0(`${X_} = 0`)}, ${NW(`${k} ÷ 0 = 0`)}`, `So the graph starts at ${PTH([0, 0])}`], `You can’t divide by 0, so there is no point at ${EQ0(`${X_} = 0`)}`, [[`At ${EQ0(`${X_} = 0`)}, ${Y_} is ${k}`, `Then ${MULH} would be ${NW(`0 × ${k} = 0`)}, not ${k}.`], [`It starts at ${PTH([0, k])} instead`, `The product there is 0, not ${k}.`], ["Nothing", `At ${PTH([0, 0])}, is ${MULH} equal to ${k}?`]], () => `${MULH} is always ${k}, and 0 times anything is 0. Close to ${EQ0(`${X_} = 0`)}, ${Y_} is very big: the curve gets closer and closer to the ${yAx} and never touches it.`); }
  if(W0 === "line"){ const c = pick([2, 3, 4]); return Z(`${who} looks at the graph of ${EQ0(`${Y_} = 2${X_} + ${c}`)}.`, ["It is a straight line that goes up", `So ${Y_} varies directly as ${X_}`], `It doesn’t go through ${PTH([0, 0])}`, [["It isn’t a straight line", "It is one, with a gradient of 2."], [`It should be ${Y_} varies inversely as ${X_}`, `Then ${MULH} would stay the same.`], ["Nothing", `Compare ${Y_} at ${EQ0(`${X_} = 1`)} and at ${EQ0(`${X_} = 2`)}. Does it double?`]], () => `At ${EQ0(`${X_} = 1`)}, ${NW(`${Y_} = ${2 + c}`)}. At ${EQ0(`${X_} = 2`)}, ${NW(`${Y_} = ${4 + c}`)}, which isn’t twice as much. In a direct variation the line starts at ${PTH([0, 0])}.`); }
  if(W0 === "add"){ const [p, h] = pick([[3, 8], [4, 6], [6, 4]]), q = p + (p === 3 ? 1 : p === 4 ? 2 : 2), t = p * h / q; return Z(`${p} painters take ${h} hours. ${who} works out the time for ${q} painters.`, [`${wordN(q - p).replace(/^./, m => m.toUpperCase())} more ${q - p === 1 ? "painter" : "painters"}`, `So ${wordN(q - p)} ${q - p === 1 ? "hour" : "hours"} less: ${NW(`${h} − ${q - p} = ${h - q + p}`)} hours`], "The product stays the same, not the sum", [[`It should be ${wordN(q - p)} ${q - p === 1 ? "hour" : "hours"} more`, "More painters don’t take longer."], ["Each painter works for fewer hours, so nothing can be worked out", `It can: the whole job is ${NW(`${p} × ${h} = ${p * h}`)} hours of work.`], ["Nothing", `Is ${NW(`${q} × ${h - q + p}`)} the same as ${NW(`${p} × ${h}`)}?`]], () => `The whole job is ${NW(`${p} × ${h} = ${p * h}`)} hours of work. ${cap(wordN(q))} painters share it: ${NW(`${p * h} ÷ ${q} = ${vs(t)}`)} hours.`); }
  if(W0 === "recip") return Z(`${who} reads “${Y_} is proportional to the reciprocal of ${X_}”, and writes:`, ["“Proportional to” means direct variation", `So ${vrG(1)}`], `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, so it is ${vrG(-1)}`, [["“Proportional to” always means inverse variation", `“${Y_} is proportional to ${X_}” is direct variation.`], [`It should be ${EQ0(`${Y_} = ${K_} − ${X_}`)}`, "A reciprocal comes from dividing, not from taking away."], ["Nothing", `Double ${X_}. What happens to its reciprocal?`]], () => `${Y_} is ${K_} times the reciprocal: ${EQ0(`${Y_} = ${K_} × ${FR("1", X_)} = ${FR(K_, X_)}`)}. It is inverse variation, said in another way.`);
  if(W0 === "sum"){ const [s, a, b] = pick([[12, 3, 6], [10, 2, 5], [14, 4, 7]]); return Z(`A fence of ${2 * s} m goes round a rectangle, so its length and width add up to ${s} m. ${who} writes:`, ["A longer rectangle is narrower", "So the width varies inversely as the length"], "The sum stays the same here, not the product", [["The width varies directly as the length", "A longer rectangle is narrower."], ["The width doesn’t change", "It gets smaller as the length gets bigger."], ["Nothing", `Work out length × width for lengths of ${a} m and ${b} m.`]], () => `${NW(`${a} × ${s - a} = ${a * (s - a)}`)}, but ${NW(`${b} × ${s - b} = ${b * (s - b)}`)}. The product changes. If the <b>area</b> stayed the same instead, it would be inverse variation.`); }
  /* pct */
  return Z(`A trip takes 6 hours at 60 km/h. The speed goes up by 20%. ${who} writes:`, ["Speed up by 20%, so time down by 20%", NW("20% of 6 is 1.2, and 6 − 1.2 = 4.8 hours")], "The time has to be divided by 1.2, not made 20% less", [["The time goes up by 20%", "Going faster takes less time."], ["The time doesn’t change", "Going faster takes less time."], ["Nothing", `Is ${NW("72 × 4.8")} the same as ${NW("60 × 6")}?`]], () => `The new speed is ${NW("60 × 1.2 = 72")} km/h, and the trip is ${NW("60 × 6 = 360")} km. So the time is ${NW("360 ÷ 72 = 5")} hours: ${NW("6 ÷ 1.2 = 5")}.`);
}
const pl2 = (n, one) => `${n} ${one}s`;
/* =====================================================================
   FIND k, THEN USE IT — one pair of values is enough, once you know which
   kind of variation it is: it gives k, and k gives every other pair.
   ===================================================================== */
/* two of a kind in a row on one paper: the next one is the other kind */
let lastI = null;
const kindF = () => { const v = lastI == null ? Math.random() < .5 : !lastI; lastI = v; return v; };
const stK = (level, inv, ok) => stW((z, n, w) => !!z.inv === inv && (level !== "sweet" || !["volt", "gear", "map"].includes(z.id) && Number.isInteger(w.k)) && (level === "sweet" || level === "mild" || !["pay", "cook"].includes(z.id)) && (!ok || ok(w)));
/* the usual slips for y at x1 */
const slipY = w => slipL(w.y1, [[w.inv ? w.y0 * w.x1 / w.x0 : w.y0 * w.x0 / w.x1, `That is right for ${w.inv ? "direct" : "inverse"} variation. ${w.m2}`], [w.inv ? w.y0 + w.x0 - w.x1 : w.y0 + w.x1 - w.x0, w.inv ? "That adds to one and takes away from the other. The product has to stay the same." : "That adds the same number to both. It is multiplying that stays the same."], [w.k, `That is ${K_}. Now use it: ${w.inv ? "divide" : "multiply"}.`], [w.y0, "That is the value you were given."], [w.x0 * w.y0 * w.x1, `Find ${K_} first, then ${w.inv ? "divide" : "multiply"}.`]]);
const slipK = w => slipL(w.k, [[w.inv ? w.y0 / w.x0 : w.x0 * w.y0, w.inv ? "Inverse: the product stays the same. Multiply." : "Direct: the quotient stays the same. Divide."], [w.x0 / w.y0, w.inv ? "Inverse: the product stays the same. Multiply." : "That is upside down."], [w.x0 + w.y0, w.inv ? "Multiply, don’t add." : "Divide, don’t add."]]);
const cls = v => String(Math.abs(v)).length > 3 ? "wide" : "co";

/* ---------- k, then one more pair, in the story's own words ---------- */
function fkK(level){
  const w = stK(level, kindF()), S_ = KSAY[w.id], U = S_.U(w.x1);
  return NUMQ(whichQ(w, { cat:"fk-k", key:w.id, q:`${w.say} ${w.f(w.x1)}`, why:() => `${kWork(w)}: ${lc1(w.km(w.k))} Then ${uWork(w)}.`, start:"fact", stop:"w", only2:["fact", "w", "kk", "use"] }), [F(w.k, { w:cls(w.k), al:plainT(S_.K.join(" … ")), slips:slipK(w) }), F(w.y1, { w:cls(w.y1), al:plainT(U.join(" … ")), slips:slipY(w) })], `${S_.K[0]}${S_.K[0].endsWith("$") ? "" : " "}@0@ ${S_.K[1]}|${U[0]}${U[0].endsWith("$") ? "" : " "}@1@ ${U[1]}`);
}

/* ---------- straight to the other pair ---------- */
function fkUse(level){
  const w = stK(level, kindF(), level === "medium" ? w => w.x1 !== 2 * w.x0 : null), U = KSAY[w.id].U(w.x1);
  return NUMQ(whichQ(w, { cat:"fk-use", key:w.id, q:`${w.say} ${w.f(w.x1)}`, why:() => `${w.inv ? "The product stays the same" : `${cap(w.yn)} ÷ ${w.xn} stays the same`}: ${kWork(w)}, and ${uWork(w)}.`, start:"fact", stop:"w", only2:["fact", "w", "kk", "use"] }), [F(w.y1, { w:cls(w.y1), al:plainT(U.join(" … ")), slips:slipY(w) })], `${U[0]}${U[0].endsWith("$") ? "" : " "}@0@ ${U[1]}`);
}

/* ---------- the other way round: find x ---------- */
const BACKU = { paint:["", "painters"], cover:["", "litres"], tap:["", "taps"], pay:["", "hours"], hen:["", "hens"], volt:["", "amps"], train:["", "km/h"], cook:["", "serves"], prize:["", "winners"], gear:["", "teeth"], map:["", "cm"], step:["", "minutes"] };
function fkBack(level){
  const w = stK(level, kindF()), inv = !!w.inv, x = w.x1, y = w.y1;
  return NUMQ(whichQ(w, { cat:"fk-back", key:w.id, q:`${w.say} ${w.g(y)}`, why:() => `${kWork(w)}. ${inv ? `So ${nmX(w)} × ${vs(y)} has to be ${vs(w.k)}: ${NW(`${vs(w.k)} ÷ ${vs(y)} = ${vs(x)}`)}.` : `So ${NW(`${vs(w.k)} × ? = ${vs(y)}`)}, and ${NW(`${vs(y)} ÷ ${vs(w.k)} = ${vs(x)}`)}.`}`, start:"fact", stop:"w", only2:["fact", "w", "kk", "use"] }), [F(x, { w:"co", al:BACKU[w.id][1], slips:slipL(x, [[inv ? w.x0 * y / w.y0 : w.x0 * w.y0 / y, `That is right for ${inv ? "direct" : "inverse"} variation. ${w.m}`], [inv ? null : w.k * y, `${K_} × the number has to be ${vs(y)}. So divide.`], [w.x0 + w.y0 - y, "That adds and takes away. Find what stays the same first."], [y - w.y0 + w.x0, "That adds and takes away. Find what stays the same first."], [w.x0, "That is the value you were given."]]) })], `@0@ ${BACKU[w.id][1]}`);
}

/* ---------- with x and y ---------- */
const PAIRS = {
  dir:{ mild:[[4, 12, 7], [5, 20, 8], [3, 18, 5], [6, 24, 10], [2, 14, 9]], medium:[[4, 10, 6], [6, 9, 10], [8, 12, 14], [5, 12, 20], [4, 14, 10], [6, 27, 8]], spicy:[[6, 4, 15], [9, 12, 6], [8, 6, 20], [10, 4, 35], [12, 9, 20], [6, 5, 18]] },
  inv:{ mild:[[3, 8, 4], [2, 15, 5], [6, 5, 3], [4, 10, 8], [5, 12, 3]], medium:[[4, 9, 6], [8, 3, 5], [10, 6, 4], [5, 7, 2], [12, 5, 8], [6, 7, 4]], spicy:[[4, 5, 6], [2.5, 8, 6], [1.5, 12, 4], [6, 4, 9], [8, 2.5, 3], [10, 1.2, 8]] }
};
const PSET = (level, inv) => pick(PAIRS[inv ? "inv" : "dir"][level === "sweet" ? "mild" : level]);
function fkAbs(level){
  const inv = kindF(), [a, b, x] = PSET(level, inv), k = inv ? a * b : b / a, y = inv ? k / x : k * x, R = VR(inv ? -1 : 1, k), v = SAYW[inv ? -1 : 1], frac = !isR2(k) || !isR2(y);
  const w = { inv, x0:a, y0:b, x1:x, y1:y, k, m2:inv ? `When ${X_} gets bigger, ${Y_} gets smaller.` : `When ${X_} gets bigger, ${Y_} gets bigger.` }, sl = slipY(w);
  const f = [F(k, { w:"co", al:"k", frac:!isR2(k), slips:slipK(w) }), F(y, { w:"co", al:"y", frac:!isR2(y), slips:sl })], q = `${Y_} ${pick(v)} ${X_}. When ${EQ0(`${X_} = ${vs(a)}`)}, ${EQ0(`${Y_} = ${vs(b)}`)}.`, why = () => `${EQ0(`${K_} = ${inv ? `${vs(a)} × ${vs(b)}` : FR(vs(b), vs(a))} = ${kN(k)}`)}, so ${vrH(R)}. At ${EQ0(`${X_} = ${vs(x)}`)}, ${EQ0(`${Y_} = ${inv ? FR(kN(k), vs(x)) : `${kN(k)} × ${vs(x)}`} = ${kN(y)}`)}.${frac ? " Fractions are exact." : ""}`;
  return NUMQ({ cat:"fk-abs", key:"abs" + (inv ? "i" : "d"), q:`${q} Find ${K_}, the constant of variation. Then find ${Y_} when ${EQ0(`${X_} = ${vs(x)}`)}.`, why, pic2:() => gAbs(R, [[a, b], [x, y]]) }, f, `${K_} = @0@|${Y_} = @1@`);
}
/* the graph of a variation, with its points */
const gAbs = (R, P, o) => { const mx = Math.max(...P.map(p => p[0])) * 1.3, my = Math.max(...P.map(p => p[1])) * 1.25, c = COLV[R.p < 0 ? "inv" : "dir"]; return picV(plV(null, mx, my), [{ fn:x => vrV(R, x), c, sw:3 }].concat(P.map((p, i) => PTV(p, c, { t:`(${vs(p[0])}, ${isR2(p[1]) ? vs(p[1]) : "≈ " + vs(p[1], 1)})`, at:R.p > 0 ? p[1] < my * .16 ? "l" : "b" : null }))), "The graph of this variation"); };

/* ---------- write the equation ---------- */
function fkEq(level){
  const inv = kindF();
  if(level === "sweet" || level === "medium" && Math.random() < .5){
    const w = stK(level, inv, w => isR2(w.k) && w.k < 1000 && !["step", "train"].includes(w.id)), R = VR(inv ? -1 : 1, w.k), un = [lc1(w.xt), lc1(w.yt)];
    return VARQ(whichQ(w, { cat:"fk-eq", key:w.id, q:`${w.say} Write an equation, with ${X_} for the ${w.xn} and ${Y_} for the ${w.yn}.`, why:() => `${kWork(w)}, and that never changes. So ${vrH(R)}.`, start:"fact", stop:"w", only2:["fact", "w", "kk"] }), R, { thru:[w.x0, w.y0] });
  }
  const [a, b] = PSET(level, inv), p = inv ? -1 : 1, Z = [a, b], k = Z[1] / Math.pow(Z[0], p), R = VR(p, k), X = vs(Z[0]);
  return VARQ({ cat:"fk-eq", key:"eq" + p, calc:true, q:`${Y_} ${sayW(p)} ${X_}. When ${EQ0(`${X_} = ${vs(Z[0])}`)}, ${EQ0(`${Y_} = ${vs(Z[1])}`)}. Write the equation.`, why:() => `Start with ${vrG(p)}. ${K_} is ${EQ0(p < 0 ? `${vs(Z[1])} × ${X} = ${kN(k)}` : `${FR(vs(Z[1]), X)} = ${kN(k)}`)}. So ${vrH(R)}.`, pic2:() => gAbs(R, [Z]) }, R, { thru:Z });
}

/* ---------- a table to finish ---------- */
function fkTab(level){
  const inv = kindF(), st = level === "sweet" || level === "mild";
  if(st){
    const w = stK(level, inv, w => isR2(w.k) && w.k < 700 && !["volt", "step", "gear", "train"].includes(w.id)), K0 = w.k, X = tryQ(() => shuffle(inv ? rngV(1, 24).filter(d => isR2(K0 / d * 10) && Number.isInteger(K0 / d * 2)) : rngV(1, 12)).slice(0, 3).concat(w.x0).sort((a, b) => a - b), L => new Set(L).size === 4 && L.some(x => x === 2 * w.x0 || 2 * x === w.x0), 400) || [1, 2, 3, w.x0], y = x => inv ? K0 / x : K0 * x;
    const v1 = x => F(r6(y(x)), { w:"co", al:`at ${x}`, slips:slipL(y(x), [[inv ? w.y0 * x / w.x0 : w.y0 * w.x0 / x, `That is right for ${inv ? "direct" : "inverse"} variation. ${w.m}`], [w.y0 + (inv ? w.x0 - x : x - w.x0), `The steps aren’t adding. ${inv ? "The product" : "The quotient"} stays the same.`]]) });
    return TABQ(whichQ(w, { cat:"fk-tab", key:w.id, q:`${w.say} Finish the table.`, why:() => `${kWork(w)}. ${inv ? `So every pair multiplies to ${vs(K0)}: divide ${vs(K0)} by each number in the top row.` : `So multiply each number in the top row by ${vs(K0)}.`}`, start:"fact", stop:"w", only2:["fact", "w", "kk"] }), w, X, X.map(x => x === w.x0 ? w.y0 : v1(x)));
  }
  /* both rows have gaps */
  const G = tryQ(() => genF(inv, level), g => g.ys.every(v => isR2(v)) && new Set(g.ys.concat(g.xs)).size > 6, 600), g = pick([1, 2]), i1 = pick([0, 1, 2, 3].filter(i => i !== g)), k = G.k, xb = G.xs.map((x, i) => i === i1 ? F(x, { w:"co", al:"x", slips:slipL(x, [[inv ? null : k * G.ys[i], `${NW(`${K_} × ${X_} = ${Y_}`)}, so divide to find ${X_}.`], [inv ? G.ys[i] / k : null, `${MULH} is ${vs(k)}, so ${NW(`${X_} = ${vs(k)} ÷ ${vs(G.ys[i])}`)}.`]]) }) : x), yb = G.ys.map((y, i) => i === g || i === i1 ? y : F(y, { w:"co", al:"y", slips:slipL(y, [[inv ? k * G.xs[i] : G.xs[i] / k, inv ? "Divide by x." : "Multiply by x."]]) }));
  return TABQ({ cat:"fk-tab", key:"tab" + (inv ? "i" : "d"), q:`${Y_} ${sayW(inv ? -1 : 1, level)} ${X_}. Finish the table.`, why:() => `The full column gives ${EQ0(`${K_} = ${inv ? `${vs(G.xs[g])} × ${vs(G.ys[g])}` : `${vs(G.ys[g])} ÷ ${vs(G.xs[g])}`} = ${vs(k)}`)}, so ${vrH(VR(inv ? -1 : 1, k))}. ${inv ? `Every pair multiplies to ${vs(k)}.` : `To go up from ${Y_} to ${X_}, divide by ${vs(k)}.`}`, pic2:() => tabV(null, G.xs, G.ys, inv ? { mul:true } : { div:true }) }, null, xb, yb);
}
const genF = (inv, level) => { const k = inv ? pick([24, 36, 40, 60, 72]) : pick(level === "medium" ? [1.5, 2.5, 3.5, 4] : [.5, .75, 1.25, 1.5, 2.25]), xs = shuffle(inv ? [1, 2, 3, 4, 5, 6, 8, 10, 12, 15] : [2, 4, 6, 8, 10, 12, 16, 20]).slice(0, 4).sort((a, b) => a - b); return { k, xs, ys:xs.map(x => r6(inv ? k / x : k * x)) }; };

/* ---------- k from a graph ---------- */
function fkGraph(level){
  const inv = kindF(), st = level === "sweet";
  const [a, b, x] = pick(inv ? { sweet:[[2, 6, 3], [3, 4, 2], [2, 9, 6], [4, 5, 2]], mild:[[4, 6, 12], [3, 10, 5], [5, 8, 10], [6, 6, 4]], medium:[[4, 9, 24], [5, 6, 20], [8, 5, 25], [6, 10, 40]], spicy:[[3, 4, 100], [2.5, 6, 60], [4, 3, 0.5], [1.5, 8, 0.1]] }[level] : { sweet:[[2, 6, 5], [4, 8, 7], [3, 9, 10], [2, 10, 6]], mild:[[4, 6, 10], [2, 5, 8], [6, 9, 20], [5, 8, 15]], medium:[[8, 6, 20], [4, 3, 12], [6, 15, 30], [8, 10, 24]], spicy:[[6, 4, 45], [9, 6, 60], [6, 8, 0.6], [8, 5, 100]] }[level]), k = inv ? a * b : b / a, y = r6(inv ? k / x : k * x), R = VR(inv ? -1 : 1, k), far = x > 2 * a, w = { inv, x0:a, y0:b, x1:x, y1:y, k, m2:`Look at which way the graph goes.` };
  const pl = plV(null, a * 2.4, b * 2), pic = z => picV(pl, [{ fn:q => vrV(R, q), c:z ? COLV[inv ? "inv" : "dir"] : "#334155", sw:3 }, PTV([a, b], z ? COLV[inv ? "inv" : "dir"] : FCOL.ink, { at:inv ? null : "b" })], `The graph of ${inv ? "an inverse" : "a direct"} variation through one marked point`);
  return NUMQ({ cat:"fk-graph", key:"gr" + (inv ? "i" : "d"), q:`This is the graph of ${inv ? "an inverse" : "a direct"} variation. What is ${K_}? What is ${Y_} when ${EQ0(`${X_} = ${vs(x)}`)}?${far && !st ? " It is off the graph." : ""}`, pic:pic(0), pic2:() => pic(1), why:() => `It goes through ${PTH([a, b])}, so ${EQ0(`${K_} = ${inv ? `${vs(a)} × ${vs(b)}` : `${vs(b)} ÷ ${vs(a)}`} = ${kN(k)}`)}${inv ? "" : ", which is the gradient of the line"}. So ${vrH(R)}, and at ${EQ0(`${X_} = ${vs(x)}`)}, ${EQ0(`${Y_} = ${inv ? `${vs(k)} ÷ ${vs(x)}` : `${kN(k)} × ${vs(x)}`} = ${kN(y)}`)}.` }, [F(k, { w:"co", al:"k", frac:!isR2(k), slips:slipK(w) }), F(y, { w:"co", al:"y", frac:!isR2(y), slips:slipY(w) })], `${K_} = @0@|${Y_} = @1@`);
}

/* ---------- multiply x: no need for k ---------- */
function fkFact(level){
  const p = kindF() ? -1 : 1, m = pick(level === "mild" ? [2, 3, 4] : level === "medium" ? [3, 5, .5, 10] : [1.5, 2.5, .2, 1.25]), f = Math.pow(m, p), y0 = tryQ(() => pick([6, 8, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 80, 90, 100, 180, 200]), y => isR2(y * f) && y * f < 5000 && y * f >= 1, 300) || 100, y1 = r6(y0 * f), D = m < 1, n = r6(1 / m);
  const say = D ? n === 2 ? "is halved" : `is divided by ${vs(n)}` : m === 2 ? "is doubled" : `is multiplied by ${vs(m)}`, fw = p === 1 ? `the same: ${Y_} ${say} as well` : `the opposite: ${Y_} is ${D ? `multiplied by ${vs(n)}` : `divided by ${vs(m)}`}`;
  return NUMQ({ cat:"fk-fact", key:"fa" + p, q:`${Y_} ${sayW(p, level)} ${X_}, and ${EQ0(`${Y_} = ${vs(y0)}`)}. Then ${X_} ${say}. What is ${Y_} now?`, why:() => `You don’t need ${K_}. What happens to ${Y_} is ${fw}. ${NW(`${vs(y0)} ${(p > 0) !== D ? "×" : "÷"} ${vs(D ? n : m)} = ${vs(y1)}`)}.` }, [F(y1, { w:"wide", al:"y", slips:slipL(y1, [[y0 / f, `That goes the wrong way. ${p > 0 ? `When ${X_} gets bigger, ${Y_} gets bigger.` : `When ${X_} gets bigger, ${Y_} gets smaller.`}`], [y0 + m, "It is multiplied, not added to."], [y0 - m, "It is divided, not taken away from."], [y0, `${Y_} changes when ${X_} does.`]]) })], `${Y_} = @0@`);
}

/* ---------- two graphs, two values of k ---------- */
function fkTwo(level){
  const inv = kindF(), [k1, k2] = pick(inv ? [[12, 24], [8, 24], [6, 18], [12, 36]] : [[.5, 2], [1, 3], [.5, 1.5], [1, 2.5]]), sw = Math.random() < .5, kA = sw ? k2 : k1, kB = sw ? k1 : k2, big = kA > kB ? "a" : "b", R = k => VR(inv ? -1 : 1, k), at = inv ? { 12:[4, 3], 24:[4, 6], 8:[2, 4], 6:[2, 3], 18:[3, 6], 36:[6, 6] } : { .5:[6, 3], 2:[3, 6], 1:[5, 5], 3:[2, 6], 1.5:[4, 6], 2.5:[2, 5] };
  const pl = plV(null, 9, 9), pic = () => picV(pl, [["A", kA, "#6d28d9"], ["B", kB, "#c2410c"]].flatMap(([n, k, c]) => [{ fn:x => vrV(R(k), x), c, sw:3 }, PTV(at[k], c, { t:"", at:"r" }), { raw:g => { const x = inv ? 8.7 : k >= 1 ? 8.6 / k : 8.8, X = Math.min(x, 8.8), y = vrV(R(k), X); return `<text x="${f1q(g.X(X) + (inv ? 0 : k > 1 ? 14 : 4))}" y="${f1q(g.Y(y) - (inv ? 9 : k > 1 ? -4 : 9))}" font-size="17" text-anchor="middle" class="halo ui" fill="${c}">${n}</text>`; } }]), "Two graphs, A and B, on one grid");
  return FORMQ({ cat:"fk-two", key:"two" + (inv ? "i" : "d"), calc:true, q:`Both graphs are ${inv ? "inverse" : "direct"} variations. One point on each is marked.`, pic:pic(), why:() => `A goes through ${PTH(at[kA])}, so ${EQ0(`${K_} = ${inv ? `${at[kA][0]} × ${at[kA][1]}` : `${at[kA][1]} ÷ ${at[kA][0]}`} = ${vs(kA)}`)}. B goes through ${PTH(at[kB])}, so ${EQ0(`${K_} = ${inv ? `${at[kB][0]} × ${at[kB][1]}` : `${at[kB][1]} ÷ ${at[kB][0]}`} = ${vs(kB)}`)}. ${inv ? "The bigger k is, the further the curve is from the axes." : "The bigger k is, the steeper the line is."}`.replace("bigger k", `bigger ${K_}`) },
    [rowNum(`${K_} for A`, kA, { w:"co", al:"k for A", slips:slipL(kA, [[kB, "That is for B."], [inv ? at[kA][1] / at[kA][0] : at[kA][0] * at[kA][1], inv ? "Inverse: multiply." : "Direct: divide."], [inv ? null : at[kA][0] / at[kA][1], "That is upside down."]]) }), rowNum(`${K_} for B`, kB, { w:"co", al:"k for B", slips:slipL(kB, [[kA, "That is for A."], [inv ? at[kB][1] / at[kB][0] : at[kB][0] * at[kB][1], inv ? "Inverse: multiply." : "Direct: divide."], [inv ? null : at[kB][0] / at[kB][1], "That is upside down."]]) }),
      rowPick(`A bigger ${K_} means`, inv ? [["a curve further from the axes"], ["a curve closer to the axes", `At ${EQ0(`${X_} = 1`)}, ${Y_} is ${K_}. Which curve is higher there?`]] : [["a steeper line"], ["a line that starts higher up", `Both lines start at ${PTH([0, 0])}.`]])]);
}

/* ---------- make the graph ---------- */
function fkMake(level){
  const inv = level === "mild" ? kindF() : Math.random() < .7, D = pick(inv ? { mild:[[2, 6, 4], [3, 4, 6], [2, 8, 4], [6, 3, 3]], medium:[[4, 5, 2], [8, 3, 4], [3, 8, 6], [9, 2, 3]], spicy:[[8, 2.5, 4], [5, 4, 8], [10, 1.6, 4], [6, 3, 4]] }[level] : { mild:[[2, 4, 5], [4, 6, 8], [6, 3, 10], [3, 6, 4]], medium:[[4, 3, 8], [6, 9, 4], [10, 4, 5]], spicy:[[6, 5, 9], [8, 6, 6], [9, 6, 6]] }[level]), [a, b, h] = D, k = inv ? a * b : b / a, yh = r6(inv ? k / h : k * h), kd = inv ? "inv" : "dir", win = [0, 12, 0, 12], st = level === "spicy" ? .5 : level === "medium" ? .5 : 1;
  const PL = PLQ(win, { sq:26, aria:"A grid. Choose the kind of graph, then drag its point, or choose the point with the Tab key and move it with the arrow keys." });
  const fOf = s => s.kd === "dir" ? x => s.y / h * x : x => s.y * h / x;
  return PADQ({ cat:"fk-make", key:"mk" + kd, q:`${Y_} ${sayW(inv ? -1 : 1, level)} ${X_}, and ${EQ0(`${Y_} = ${vs(b)}`)} when ${EQ0(`${X_} = ${vs(a)}`)}. Choose the kind of graph. Then drag its point, at ${EQ0(`${X_} = ${h}`)}, to the right height.`, why:() => `${EQ0(`${K_} = ${inv ? `${vs(a)} × ${vs(b)}` : `${vs(b)} ÷ ${vs(a)}`} = ${kN(k)}`)}. At ${EQ0(`${X_} = ${h}`)}, ${EQ0(`${Y_} = ${inv ? `${vs(k)} ÷ ${h}` : `${kN(k)} × ${h}`} = ${kN(yh)}`)}. ${inv ? "An inverse variation is a curve that never touches the axes." : `A direct variation is a straight line from ${PTH([0, 0])}.`}` },
    { plane:PL, st:{ kd:null, y:yh === 9 ? 7 : 9 }, ans:{ kd, y:yh }, btns:() => [{ lab:"The graph is", k:"kd", opts:shuffleOnce(PL, [["dir", "a straight line"], ["inv", "a curve"]]) }],
      hs:[{ name:`The point where x is ${h}`, c:FCOL.g, dir:"y", at:s => [h, s.y], put:(s, x, y) => { s.y = snapQ(y, st, st, 12); return s; }, step:[1, st] }],
      need:s => s.kd ? "" : "Choose the kind of graph first.",
      draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, d = how === "ans" ? ' stroke-dasharray="8 6"' : ""; return (s.kd ? fnRuns({ fn:fOf(s) }, win).map(P => `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"${d}/>`).join("") : "") + (how && how !== "ans" ? endQ(g.X(h), g.Y(s.y), "c", c, 5.4) : "") + (how === "ans" || how === "bad" || how === "ok" ? endQ(g.X(a), g.Y(b), "c", FCOL.ink, 4.4) : ""); },
      tell:s => s.kd ? `${s.kd === "dir" ? "A straight line" : "A curve"} through ${PTH([h, s.y])}.` : "A straight line, or a curve?",
      chk:s => { if(s.kd !== kd) return `${same1(s.y, yh) ? "The point is right, but the" : "The"} graph of ${inv ? "an inverse variation is a curve" : "a direct variation is a straight line"}.`; if(same1(s.y, yh)) return true; if(same1(s.y, inv ? k * h > 12 ? -1 : k * h : b)) return "Check that value."; return same1(s.y, inv ? b * h / a : b * a / h) ? `The kind is right. That height is for ${inv ? "direct" : "inverse"} variation.` : `The kind of graph is right. Does yours go through ${PTH([a, b])}?`; } });
}
const SHO = new WeakMap(), shuffleOnce = (key, a) => { if(!SHO.has(key)) SHO.set(key, shuffle(a)); return SHO.get(key); };

/* ---------- a rule given in words: the sentence says which kind it is ---------- */
/* s: the two amounts · q: one pair · f: find y · g: find x · u: the unit of y, and of x. All of them are real laws, and the numbers fit them */
const RULEW = [
  { id:"spring", inv:0, s:["the distance a spring stretches", "the mass hung on it"], N:[[4, 10, 6], [2, 5, 9], [6, 9, 10], [5, 8, 12]], q:(a, b) => `A mass of ${a} kg stretches it ${b} cm.`, f:x => `How far does ${x} kg stretch it?`, g:y => `What mass stretches it ${y} cm?`, u:["cm", "kg"] },
  { id:"shadow", inv:0, pre:"At one time of day, ", s:["the length of a shadow", "the height of the object"], N:[[2, 3, 8], [4, 5, 12], [3, 2, 9], [2, 2.5, 7]], q:(a, b) => `A post ${a} m tall has a shadow ${b} m long.`, f:x => `How long is the shadow of a tree ${x} m tall?`, g:y => `How tall is a tree with a shadow ${y} m long?`, u:["m", "m"] },
  { id:"ohm", inv:1, pre:"With the same battery, ", s:["the current in a circuit", "its resistance"], N:[[4, 3, 6], [6, 2, 8], [8, 1.5, 3], [5, 2.4, 4]], q:(a, b) => `With ${a} ohms, the current is ${b} amps.`, f:x => `What is the current with ${x} ohms?`, g:y => `What resistance gives ${y} amps?`, u:["amps", "ohms"] },
  { id:"gas", inv:1, pre:"If its temperature doesn’t change, ", s:["the pressure of the air in a syringe", "its volume"], N:[[60, 100, 40], [40, 150, 50], [50, 120, 30], [60, 100, 80]], q:(a, b) => `At ${a} mL, the pressure is ${b} kPa.`, f:x => `What is the pressure at ${x} mL?`, g:y => `At what volume is the pressure ${y} kPa?`, u:["kPa", "mL"] },
  { id:"string", inv:1, s:["the frequency of a guitar string", "its length"], N:[[60, 220, 40], [64, 330, 48], [66, 200, 55], [60, 220, 50]], q:(a, b) => `A length of ${a} cm gives ${b} Hz.`, f:x => `What frequency does ${x} cm give?`, g:y => `What length gives ${y} Hz?`, u:["Hz", "cm"] },
  { id:"radio", inv:1, s:["the wavelength of a radio wave", "its frequency"], N:[[100, 3, 120], [150, 2, 60], [75, 4, 100], [120, 2.5, 80]], q:(a, b) => `At ${a} MHz, the wavelength is ${b} m.`, f:x => `What is the wavelength at ${x} MHz?`, g:y => `What frequency has a wavelength of ${y} m?`, u:["m", "MHz"] },
  { id:"beam", inv:1, pre:"To balance a beam, ", s:["the distance of a weight from the middle", "its mass"], N:[[300, 20, 400], [200, 24, 300], [150, 20, 250], [100, 30, 120]], q:(a, b) => `A weight of ${a} g has to be ${b} cm from the middle.`, f:x => `How far from the middle does a weight of ${x} g have to be?`, g:y => `What mass has to be ${y} cm from the middle?`, u:["cm", "g"] }
];
function fkRule(level){
  const inv = kindF(), S0 = pick(RULEW.filter(z => !!z.inv === inv)), [a, b, x] = pick(S0.N), k = r6(inv ? a * b : b / a), y = r6(inv ? k / x : k * x), back = level === "spicy" && Math.random() < .5, p = inv ? -1 : 1, w = { inv, x0:a, y0:b, x1:x, y1:y, k, m2:`Read the first sentence again: it is ${inv ? "inverse" : "direct"}.` }, V = back ? x : y;
  const sl = back ? slipL(x, [[inv ? a * y / b : a * b / y, `That is right for ${inv ? "direct" : "inverse"} variation. ${w.m2}`], [inv ? null : k * y, `${K_} × the number has to be ${vs(y)}. So divide.`], [a, "That is the value you were given."]]) : slipY(w);
  return NUMQ({ cat:"fk-rule", key:"ru" + S0.id, q:`${cap(`${S0.pre || ""}${S0.s[0]}`)} ${sayW(p, level)} ${S0.s[1]}. ${S0.q(vs(a), vs(b))} Find ${K_}, the constant of variation. ${back ? S0.g(vs(y)) : S0.f(vs(x))}`, why:() => `${inv ? `Inverse, so ${EQ0(`${K_} = ${vs(a)} × ${vs(b)} = ${kN(k)}`)}` : `Direct, so ${EQ0(`${K_} = ${vs(b)} ÷ ${vs(a)} = ${kN(k)}`)}`}, and ${vrH(VR(p, k))}. ${back ? inv ? NW(`${vs(k)} ÷ ${vs(y)} = ${vs(x)}`) : `${NW(`${kN(k)} × ? = ${vs(y)}`)}, so it is ${vs(x)}` : inv ? NW(`${vs(k)} ÷ ${vs(x)} = ${vs(y)}`) : NW(`${kN(k)} × ${vs(x)} = ${vs(y)}`)} ${S0.u[back ? 1 : 0]}.`, pic2:() => gAbs(VR(p, k), [[a, b], [x, y]]) },
    [F(k, { w:cls(k), al:"k", frac:!isR2(k), slips:slipK(w) }), F(V, { w:cls(V), al:back ? "the other value" : "the value", slips:sl })], `${K_} = @0@|@1@ ${S0.u[back ? 1 : 0]}`);
}

/* ---------- a job that changes part way ---------- */
function fkLeave(level){
  const L = leaveW(pick(LEAVE)), h2 = v => `${vs(v)} ${v === 1 ? "hour" : "hours"}`;
  return NUMQ({ cat:"fk-left", key:"lv" + L.p + L.h + L.t, q:L.say, why:() => `The whole job is ${NW(`${L.p} × ${L.h} = ${L.tot}`)} hours of work. ${NW(`${L.p} × ${L.t} = ${L.p * L.t}`)} are done, so ${L.left} are left. ${cap(wordN(L.q))} ${L.who} do them in ${NW(`${L.left} ÷ ${L.q} = ${vs(L.ans)}`)} hours.` }, [F(L.ans, { w:"co", al:"hours", slips:slipL(L.ans, [[L.tot / L.q, "That is for the whole job. Some of it is done already."], [L.h - L.t, `That is how long all ${L.p} of them would need. Only ${L.q} are left.`], [L.tot / L.q - L.t, `The first ${h2(L.t)} had all ${L.p} of them working, so more than that is done. Count the hours of work.`], [L.left, "That is the hours of work that are left. They share it."]]) })], `@0@ hours`);
}

/* ---------- spot the mistake ---------- */
function fkMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["add", "kdiv", "stop"], mild:["add", "kdiv", "flip", "eqd"], medium:["flip", "eqd", "back", "unit"], spicy:["recip", "back", "leave", "unit"] }[level]), Z = (q, L, r, w, y, o) => MISV("fk-mis", W0, q, L, r, w, y, o);
  if(W0 === "add"){ const [l, a, x] = pick([[4, 300, 6], [2, 150, 5], [5, 400, 8]]); return Z(`${l} serves of pancakes need ${a} g of flour. ${who} works it out for ${x} serves.`, [`${x} is ${x - l} more than ${l}`, NW(`${a} + ${x - l} = ${a + x - l} g`)], "The flour is multiplied, not added to", [[`It should be ${NW(`${a} − ${x - l} = ${a - x + l} g`)}`, "More serves need more flour."], [`It should be ${NW(`${a} × ${x} = ${a * x} g`)}`, `${a} g is for ${l} serves, not for 1.`], ["Nothing", `Is ${x - l} g enough flour for ${x - l} more serves?`]], () => `One serve needs ${NW(`${a} ÷ ${l} = ${a / l} g`)}, so ${x} serves need ${NW(`${a / l} × ${x} = ${a / l * x} g`)}.`); }
  if(W0 === "kdiv"){ const [p, h, q] = pick([[4, 6, 3], [6, 4, 8], [2, 12, 6]]); return Z(`${p} taps fill a pool in ${h} hours. ${who} finds ${K_}.`, [NW(`${K_} = ${h} ÷ ${p} = ${kN(h / p)}`)], `More taps take less time, so it is inverse: ${K_} is the product`, [[`It should be ${NW(`${p} ÷ ${h}`)}`, "That stays the same only if both go up together."], [`It should be ${NW(`${Math.max(h, p)} − ${Math.min(h, p)} = ${Math.abs(h - p)}`)}`, "Twice the taps take half the time. What stays the same?"], ["Nothing", `Then ${q} taps would take ${NW(`${kN(h / p)} × ${q} = ${kN(h / p * q)}`)} hours. Does that make sense?`]], () => `${NW(`${K_} = ${p} × ${h} = ${p * h}`)}: one tap alone would take ${p * h} hours. So ${q} taps take ${NW(`${p * h} ÷ ${q} = ${vs(p * h / q)}`)} hours.`); }
  if(W0 === "stop"){ const [p, h, q] = pick([[3, 8, 4], [4, 9, 6], [2, 12, 8]]); return Z(`${p} painters take ${h} hours to paint a hall. ${who} works out the time for ${q} painters.`, [NW(`${p} × ${h} = ${p * h}`), `So ${q} painters take ${p * h} hours`], `${p * h} hours is for one painter. It still has to be divided by ${q}`, [["The numbers should be added", "The whole job is painters × hours."], [`${NW(`${p} × ${h}`)} isn’t ${p * h}`, "It is. What does that number mean?"], ["Nothing", `Would ${q} painters take longer than ${p}?`]], () => `One painter alone would take ${p * h} hours. ${cap(wordN(q))} painters share the job: ${NW(`${p * h} ÷ ${q} = ${vs(p * h / q)}`)} hours.`); }
  if(W0 === "flip"){ const [a, b] = pick([[4, 10], [6, 15], [5, 12]]); return Z(`${Y_} varies directly as ${X_}, and ${EQ0(`${Y_} = ${b}`)} when ${EQ0(`${X_} = ${a}`)}. ${who} finds ${K_}.`, [EQ0(`${K_} = ${FR(a, b)}`), EQ0(`${Y_} = ${FR(a, b)}${X_}`)], `It is upside down: ${K_} is ${NW(`${Y_} ÷ ${X_}`)}`, [[`It should be ${NW(`${K_} = ${a} × ${b}`)}`, "That is for inverse variation."], [`It should be ${NW(`${K_} = ${b} − ${a}`)}`, "In a direct variation you multiply, so the way back is to divide."], ["Nothing", `Put ${EQ0(`${X_} = ${a}`)} in. Do you get ${b}?`]], () => `From ${vrG(1)}, ${EQ0(`${K_} = ${FR(Y_, X_)} = ${FR(b, a)} = ${kN(b / a)}`)}. Check: ${NW(`${kN(b / a)} × ${a} = ${b}`)}.`); }
  if(W0 === "eqd"){ const [a, b] = pick([[3, 8], [4, 9], [5, 6]]), k = a * b; return Z(`${Y_} varies inversely as ${X_}, and ${EQ0(`${Y_} = ${b}`)} when ${EQ0(`${X_} = ${a}`)}. ${who} writes:`, [EQ0(`${K_} = ${a} × ${b} = ${k}`), EQ0(`${Y_} = ${k}${X_}`)], `${K_} is right, but it has to be divided by ${X_}`, [[`${K_} should be ${NW(`${b} ÷ ${a}`)}`, "That is for direct variation."], [`It should be ${EQ0(`${Y_} = ${X_} + ${k}`)}`, `Put ${EQ0(`${X_} = ${a}`)} in: is that ${b}?`], ["Nothing", `Put ${EQ0(`${X_} = ${a}`)} in. Do you get ${b}?`]], () => `${NW(`${X_} × ${Y_} = ${k}`)}, so ${vrH(INVV(k))}. Check: ${NW(`${k} ÷ ${a} = ${b}`)}.`); }
  if(W0 === "back"){ const [k, y] = pick([[24, 3], [36, 4], [60, 5], [48, 6]]); return Z(`${vrH(INVV(k))}. ${who} finds ${X_} when ${EQ0(`${Y_} = ${y}`)}.`, [EQ0(`${X_} = ${k} × ${y} = ${k * y}`)], `${NW(`${X_} × ${y} = ${k}`)}, so it should be ${NW(`${k} ÷ ${y}`)}`, [[`It should be ${NW(`${y} ÷ ${k}`)}`, `Check it: is ${NW(`${k} ÷ (${y} ÷ ${k})`)} equal to ${y}?`], [`It should be ${NW(`${k} − ${y} = ${k - y}`)}`, `Check it: is ${NW(`${k} ÷ ${k - y}`)} equal to ${y}?`], ["Nothing", `Check it: is ${NW(`${k} ÷ ${k * y}`)} equal to ${y}?`]], () => `${MULH} is always ${k}, so ${EQ0(`${X_} = ${k} ÷ ${y} = ${k / y}`)}. In an inverse variation, you find ${X_} the same way as ${Y_}.`); }
  if(W0 === "unit") return Z(`A trip takes 4 hours at 60 km/h. ${who} works out the time at 90 km/h.`, [NW("90 ÷ 60 = 1.5"), NW("4 × 1.5 = 6 hours")], "The speed is multiplied by 1.5, so the time is divided by 1.5", [["The speed is 30 more, so the time is 30 less", "A time can’t be 30 hours less than 4 hours."], ["The speeds should be added", "Compare them: how many times as fast is it?"], ["Nothing", "Does a faster train take longer?"]], () => `${NW("4 ÷ 1.5 = 2")} hours and 40 minutes. Check with the distance: ${NW("60 × 4 = 240")} km, and ${NW("240 ÷ 90")} is ${FR(8, 3)} hours, which is 2 hours and 40 minutes.`.replace(`${NW("4 ÷ 1.5 = 2")} hours and 40 minutes`, `${NW("4 ÷ 1.5")} is ${FR(8, 3)} hours, or 2 hours and 40 minutes`).replace(/ Check with.*$/, ` Check with the distance: ${NW("60 × 4 = 240")} km, and ${NW("240 ÷ 90")} is ${FR(8, 3)} as well.`));
  if(W0 === "recip"){ const [a, b] = pick([[4, 6], [2, 9], [5, 10], [4, 10]]), k = b / a; return Z(`${Y_} is proportional to the reciprocal of ${X_}, and ${EQ0(`${Y_} = ${b}`)} when ${EQ0(`${X_} = ${a}`)}. ${who} writes:`, [EQ0(`${K_} = ${b} ÷ ${a} = ${kN(k)}`), EQ0(`${Y_} = ${kN(k)}${X_}`)], `The reciprocal of ${X_} is ${EQ0(FR("1", X_))}, so it is inverse variation: ${K_} is the product`, [[`${K_} should be ${NW(`${a} ÷ ${b}`)}`, `Then ${Y_} would still go up with ${X_}.`], [`It should be ${EQ0(`${Y_} = ${X_} + ${b - a}`)}`, "Nothing here says that one is always the same amount more."], ["Nothing", `Double ${X_}. What happens to its reciprocal, and so to ${Y_}?`]], () => `${NW(`${K_} = ${a} × ${b} = ${a * b}`)}, so ${vrH(INVV(a * b))}. Check: ${NW(`${a * b} ÷ ${a} = ${b}`)}.`); }
  /* leave */
  const [p, h, t] = pick([[8, 6, 2], [6, 8, 2], [4, 10, 4], [10, 5, 1]]), q = p / 2, left = h - t;
  return Z(`${p} people would take ${h} hours to clean up a park. After ${t} ${t === 1 ? "hour" : "hours"}, half of them leave. ${who} works out how much longer the others need.`, ["Half the people, so twice the time", NW(`${h} × 2 = ${2 * h} hours`)], `Only the work that is left takes twice as long: ${left} hours of it`, [["Half the people take half the time", "Fewer people take longer."], [`It should be ${NW(`${h} + ${t} = ${h + t}`)} hours`, `Work out the hours of work in the whole job: ${NW(`${p} × ${h}`)}.`], ["Nothing", `Would they need ${2 * h} hours if they had to start again from the beginning?`]], () => `All ${p} of them would need ${left} more hours. ${cap(wordN(q))} people take twice as long: ${NW(`${left} × 2 = ${2 * left}`)} hours. Check: ${NW(`${p} × ${h} = ${p * h}`)}, and ${NW(`${p} × ${t} + ${q} × ${2 * left} = ${p * t + q * 2 * left}`)}.`);
}
/* =====================================================================
   CONVERSION GRAPHS. The pairs of units, their scales and the sentences
   come from the teaching tool One Line, Two Units (its PAIRS, ZERO, UN).
   Here: money (the rate is always in the question, so it never goes out of
   date), a grid with big and small squares, and a guide line to read with.
   ===================================================================== */
const { PAIRS:UPR, ZERO:UZ, UN:UU, uv:uvC } = OL || ENG.old;
const AUD = { n:"Australian dollars", one:"Australian dollar", s:"" };
/* [the money, one of them, what 100 Australian dollars bought, up the side: numbers every, small squares every, the top] */
const CURS = [["euros", "euro", 60, 100, 20, 600], ["US dollars", "US dollar", 65, 100, 20, 700], ["British pounds", "British pound", 50, 100, 20, 500], ["New Zealand dollars", "New Zealand dollar", 110, 200, 50, 1200], ["Singapore dollars", "Singapore dollar", 90, 200, 50, 1000], ["Fijian dollars", "Fijian dollar", 150, 200, 50, 1600], ["Japanese yen", "Japanese yen", 9000, 20000, 5000, 100000], ["Chinese yuan", "Chinese yuan", 500, 1000, 200, 5000], ["Thai baht", "Thai baht", 2400, 5000, 1000, 25000], ["Indian rupees", "Indian rupee", 5500, 10000, 2000, 60000]];
const curP = z => ({ id:"cur" + z[2], $:true, own:true, ex:true, a:AUD, b:{ n:z[0], one:z[1], s:"" }, f:[100, z[2]], gx:[200, 50], gy:[z[3], z[4]], Y:z[5] });
const CPR = CURS.map(curP), curBy = n => CPR.find(P => P.b.n === n);
const kC = P => P.f[1] / P.f[0], XC = P => 10 * P.f[0], onSq = (v, s) => Math.abs(v / s - Math.round(v / s)) < 1e-6;
/* an amount in a sentence, and the one fact a graph is made from */
const amC = (u, v, dp) => uvC(u, v, dp), abC = P => P.ex ? "" : "about ", factC = P => P.$ ? `On one day, ${amC(P.a, P.f[0])} bought ${amC(P.b, P.f[1])}` : `${amC(P.a, P.f[0])} is ${abC(P)}${amC(P.b, P.f[1])}`;
const axC = u => cap(u.n) + (u.s && u.s !== u.n ? ` (${u.s})` : "");
/* the grid: numbers on the big squares. gx, gy [numbers every, small squares every] */
function plC(P, o){
  o = o || {}; const X = o.X || XC(P), Y = o.Y || P.Y, [GX, sx] = o.gx || P.gx, [GY, sy] = o.gy || P.gy, big = [], c = "#aebccd";
  for(let x = GX; x <= X + 1e-6; x += GX) if(GX > sx) big.push({ pts:[[x, 0], [x, Y]], c, sw:1.1 }); for(let y = GY; y <= Y + 1e-6; y += GY) if(GY > sy) big.push({ pts:[[0, y], [X, y]], c, sw:1.1 });
  /* its name goes beside the axis, clear of the arrow */
  const xt = o.xt === undefined ? axC(P.a) : o.xt; if(xt) big.push({ pts:[[X / 2, 0], [X / 2, 0]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${xt}</tspan>`, a:"middle", dx:0, dy:32 });
  const yt = o.yt === undefined ? axC(P.b) : o.yt; if(yt) big.push({ pts:[[0, Y], [0, Y]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${yt}</tspan>`, a:"start", dx:10, dy:-11 });
  return Object.assign({ win:[0, X, 0, Y], xg:sx, yg:sy, xe:Math.round(GX / sx), ye:Math.round(GY / sy), sq:(o.W || 470) / (X / sx), sqy:(o.H || 320) / (Y / sy), fs:13.5, xt:xt ? "\u00a0" : null, yt:yt ? "\u00a0" : null, lines:big }, o.x || {});
}
const CTEA = "#0f766e", CORA = "#c2410c", CPUR = "#6d28d9", CGRN = "#15803d";
const lnC = (m, c, col, o) => Object.assign({ fn:x => (c || 0) + m * x, c:col || CTEA, sw:3 }, o || {});
/* a reading drawn on the graph: from one axis to the line, and on to the other one */
const rdC = (p, back, col) => ({ raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), x0 = g.X(0), y0 = g.Y(0), c = col || CORA, L = back ? [[x0, y], [x, y], [x, y0]] : [[x, y0], [x, y], [x0, y]], H = back ? [x, y0, 0, 1] : [x0, y, -1, 0]; return `<path d="M${L.map(q => `${f1q(q[0])} ${f1q(q[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="2.4" stroke-dasharray="7 5"/><path d="M${f1q(H[0])} ${f1q(H[1])}l${H[2] ? "9 -5v10z" : "-5 -9h10z"}" fill="${c}"/>${endQ(x, y, "c", c, 4.6)}`; } });
/* ---------- a guide line to read with ----------
   Point at the graph (or touch it) and a line goes from one axis to the graph and on to the other axis, like a ruler on paper. Under the
   graph it starts from the bottom axis; above it, from the side. It never says a number. It works on the card and in the panel: one
   listener for the page. L: the lines on the graph, [gradient, start, colour] */
const GDT = "Point at the graph for a guide line";
function gdPic(P, pl, layers, L, aria){
  const g = planeGeo(pl), [x0, x1, y0, y1] = pl.win, D = { l:g.l, t:g.t, w:g.w, h:g.h, x0, x1, y0, y1, sx:pl.xg / 2, sy:pl.yg / 2, L };
  const tx = `<text class="ui gdT" x="${f1q(g.W - 14)}" y="${f1q(g.t - 12)}" text-anchor="end" font-size="${g.f - 1}" fill="#64748b">${GDT}</text><g class="gdG"></g>`;
  return planeSVG(Object.assign({}, pl, { cls:"gdP", aria:aria || "A conversion graph", svgA:` tabindex="0" data-gd="${esc(JSON.stringify(D))}"` }), layersS(g, pl.win, layers) + tx);
}
function gdDraw(svg, D, x, y, L, back){
  const X = v => D.l + (v - D.x0) / (D.x1 - D.x0) * D.w, Y = v => D.t + D.h - (v - D.y0) / (D.y1 - D.y0) * D.h, a = X(x), b = Y(y), x0 = X(D.x0), y0 = Y(D.y0), c = L[2] || CORA;
  const P = back ? [[x0, b], [a, b], [a, y0]] : [[a, y0], [a, b], [x0, b]], h = back ? `M${f1q(a)} ${f1q(y0)}l-5 -9h10z` : `M${f1q(x0)} ${f1q(b)}l9 -5v10z`;
  svg.querySelector(".gdG").innerHTML = `<path d="M${P.map(p => p.map(f1q).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="2.2"/><path d="${h}" fill="${c}"/><circle cx="${f1q(a)}" cy="${f1q(b)}" r="5" fill="${c}" stroke="#fff" stroke-width="1.8"/>`;
  svg.gdS = { x, y, L, back }; const t = svg.querySelector(".gdT"); if(t) t.style.display = "none";
}
/* the nearest line; then from the axis on the side of the line that the pointer is on */
function gdAt(svg, px, py){
  const D = JSON.parse(svg.dataset.gd), u = [D.x0 + (px - D.l) / D.w * (D.x1 - D.x0), D.y0 + (D.t + D.h - py) / D.h * (D.y1 - D.y0)], kx = D.w / (D.x1 - D.x0), ky = D.h / (D.y1 - D.y0);
  if(px < D.l - 34 || px > D.l + D.w + 12 || py < D.t - 6 || py > D.t + D.h + 30) return;
  const far = L => Math.abs(u[1] - L[1] - L[0] * u[0]) * ky / Math.hypot(1, L[0] * ky / kx), L = D.L.slice().sort((a, b) => far(a) - far(b))[0], back = u[1] > L[1] + L[0] * u[0];
  gdSet(svg, D, L, back, back ? u[1] : u[0]);
}
function gdSet(svg, D, L, back, v){
  const top = Math.min(D.y1, L[1] + L[0] * D.x1), x9 = Math.min(D.x1, (D.y1 - L[1]) / L[0]), s = back ? D.sy : D.sx, t = Math.round(v / s) * s;
  if(back){ const y = clamp(t, Math.max(D.y0, L[1]), top); gdDraw(svg, D, (y - L[1]) / L[0], y, L, true); } else { const x = clamp(t, D.x0, x9); gdDraw(svg, D, x, L[1] + L[0] * x, L, false); }
}
if(typeof document !== "undefined" && document.addEventListener){
  const at = e => { const s = e.target.closest && e.target.closest("svg.gdP"); if(!s) return; const r = s.getBoundingClientRect(), vb = s.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); gdAt(s, (e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z); };
  document.addEventListener("pointerdown", at); document.addEventListener("pointermove", at);
  document.addEventListener("keydown", e => {
    const s = e.target.closest && e.target.closest("svg.gdP"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!s || !d) return; e.preventDefault(); e.stopPropagation();
    const D = JSON.parse(s.dataset.gd), G = s.gdS || { x:0, y:D.L[0][1], L:D.L[0] }; if(d[0]) gdSet(s, D, G.L, false, G.x + d[0] * D.sx); else gdSet(s, D, G.L, true, G.y + d[1] * D.sy);
  }, true);
}
/* =====================================================================
   CONVERSION GRAPHS — one fact and (0, 0) make the whole graph. Read it
   both ways, go past its edge, draw it, write its equation. Then the ones
   that don't start at (0, 0): still a straight line, but not a direct
   variation, so doubling doesn't work.
   A reading is right within half a small square.
   ===================================================================== */
/* ---------- the pairs, dealt in turn so that a paper has many of them ---------- */
const POOLC = { sweet:UPR.filter(P => P.lv === "a"), mild:UPR.filter(P => P.lv === "b" || ["inch", "cup"].includes(P.id)), medium:UPR.filter(P => P.lv !== "a"), spicy:UPR.filter(P => P.lv !== "a") };
const DECKC = {}, prC = (level, ok, name) => { const k = level + (name || ""), L = POOLC[level].filter(P => !ok || ok(P)); let D = DECKC[k] || []; if(!D.some(P => L.includes(P))) D = D.concat(shuffle(L)); const i = D.findIndex(P => L.includes(P)), P = D[i]; D.splice(i, 1); DECKC[k] = D; return P; };
/* the graph of the question takes the panel until it is checked; then the tool's own board comes, with its steps */
const OLQ = (mq, o) => Object.assign({ eng:"ol", mq, same:false }, o);
const tipR = (P, v) => `Go up from ${vs(v)} to the line, then across. Each small square up the side is ${uvC(P.b, P.gy[1])}.`, tipB = (P, v) => `Go across from ${vs(v)} to the line, then down. Each small square along the bottom is ${uvC(P.a, P.gx[1])}.`;
const mqC = (P, tab, i, j) => Object.assign({ tab, kind:tab === 1 ? "fact" : "pair", i:i || 0, j:j || 0, lvl:"b" }, P.$ ? { own:true, o:{ a:P.a.n, b:P.b.n, f:P.f } } : { id:P.id });
/* a converted number, as a sentence gives it */
const cvN = (P, v) => P.ex && isR2(v) ? r6(v) : +v.toFixed(v >= 20 ? 0 : 1), cv = (P, v) => vs(cvN(P, v), 3), cvU = (P, u, v) => `${P.ex && isR2(v) ? "" : "about "}${uvC(u, cvN(P, v), 3)}`;
/* a number and its unit stay together */
const nbC = t => t.replace(/(\d) (?=[°a-zA-Z])/g, "$1\u00a0");
const wdC = v => String(v >= 20 ? Math.round(v) : Math.round(v * 10) / 10).length > 3 ? "wide" : "co", hm = u => `How many ${u.n} is that?`;
/* a slip in a reading is near a number, not on it */
const slipR = (ans, tol, list) => { const out = [], ok = x => Math.abs(x - ans) > tol + 1e-9; list.forEach(([x, msg]) => { if(x == null || !isFinite(x)) return; (Math.abs(x) < 2 ? [x] : [x, Math.round(x), Math.floor(x), Math.ceil(x), r6(Math.round(x * 10) / 10)]).forEach(y => { if(ok(y) && !out.some(z => Math.abs(z.x - y) < 1e-9)) out.push({ x:y, msg }); }); }); return out; };
/* small squares counted as 1 each: [the answer, numbers every, small squares every] */
const ones = (v, [M, m]) => { const n = Math.floor(v / M + 1e-9), k = Math.round((v - n * M) / m); return m !== 1 && k > 0 ? n * M + k : null; };
const sqW = (u, m) => `Each small square is ${uvC(u, m)}, not 1.`;
/* a reading from a to b (go), or back from b to a: the box, and what to say */
function boxC(P, v, back, o){
  const k = kC(P), a = r6(back ? v / k : v * k), g = back ? P.gx : P.gy, u = back ? P.a : P.b, from = back ? P.b : P.a, tol = g[1] / 2;
  return F(a, Object.assign({ w:wdC(a), tol, unit:P.$ ? u.n : u.s || u.n, al:`the number of ${u.n}`, slips:slipR(a, tol, [[ones(a, g), sqW(u, g[1])], [back ? v * k : v / k, `That starts on the wrong axis. ${vs(v)} is a number of ${from.n}, so start at ${vs(v)} on the ${from.n} axis.`], [v, `${vs(v)} is the number you started with.`]]) }, o || {}));
}
const wayC = (P, v, back) => { const k = kC(P), a = r6(back ? v / k : v * k); return back ? `Start at ${vs(v)} up the side, go across to the line, then down: ${cvU(P, P.a, a)}.` : `Start at ${vs(v)} along the bottom, go up to the line, then across: ${cvU(P, P.b, a)}.`; };
const readPic = (P, o) => gdPic(P, plC(P, o), [lnC(kC(P))], [[kC(P), 0]], `A conversion graph, a straight line from (0, 0): ${P.a.n} along the bottom, ${P.b.n} up the side`);
/* what to read: [number, sentence, which of the tool's own it is] */
const HOTEL = P => [[7 * P.f[1], `A plane ticket costs ${uvC(P.b, 7 * P.f[1])}.`, 0], [3 * P.f[1], `A hotel room costs ${uvC(P.b, 3 * P.f[1])} a night.`, 1]];
const goL = P => P.$ ? [600, 400].map((v, i) => [v, `${pick(PEOPLE)} changes ${uvC(P.a, v)}.`, i]) : P.go.map((z, i) => [z[0], nbC(z[1]), i]), retL = P => P.$ ? HOTEL(P) : P.ret.map((z, i) => [z[0], nbC(z[1]), i]);
const rateC = P => P.$ ? `${factC(P)}. This graph uses that rate. ` : "";

/* ---------- more, or fewer? ---------- */
function cgMore(level){
  const P = prC(level), back = Math.random() < .5, [v, say, i] = pick(back ? retL(P) : goL(P)), k = kC(P), A = back ? P.b : P.a, B = back ? P.a : P.b, r = back ? 1 / k : k, big = r > 1, c = big ? [P.cmp[1], P.cmp[0]] : [P.cmp[0], P.cmp[1]];
  const n = r6(v * r), aB = `One ${A.one} is`;
  return withS(FORMQ(OLQ(mqC(P, 2, back ? 0 : i, back ? i : 0), { cat:"cg-more", key:"mo" + P.id, after:true, only2:back ? ["back"] : ["read"], tips:{ read:tipR(P, v), back:tipB(P, v) }, view:"One Line, Two Units", q:`${say} You want to know that in ${B.n}. ${cap(factC(P))}.`, why:() => `${cap(factC(P))}. So one ${A.one} is ${c[0]} than one ${B.one}, and it takes ${big ? "more" : "fewer"} ${B.n}: ${cvU(P, B, n)}.` }),
    [rowPick(aB, [[`${c[0]} than one ${B.one}`], [`${c[1]} than one ${B.one}`, `${cap(factC(P))}: which one do you need fewer of?`]]), rowPick(`The number of ${B.n} is`, [[big ? `more than ${vs(v)}` : `less than ${vs(v)}`], [big ? `less than ${vs(v)}` : `more than ${vs(v)}`, `One ${A.one} is ${c[0]} than one ${B.one}. So do you need more ${B.n}, or fewer?`]])]), { also:p => p[0] !== p[1] && p[0] != null && p[1] != null ? `Those two don’t go together. If each one is ${P.cmp[1]}, you need fewer of them.` : "" });
}

/* ---------- which line shows the fact? ---------- */
function cgLine(level){
  const P = prC(level), k = kC(P), X = XC(P), Y = k * X, c0 = Y * pick([.3, .36]), m3 = k * pick([.55, .6]), L = shuffle([["ok", k, 0], ["up", (Y - c0) / X, c0], ["low", m3, 0]]), col = ["#6d28d9", "#c2410c", "#0369a1"], at = [.62, .8, .46], pl = plC(P);
  const lab = (n, m, c, q, cl, w) => ({ raw:g => { const x = X * q, y = c + m * x; return `<text x="${f1q(g.X(x) + (w === "low" ? 9 : -9))}" y="${f1q(g.Y(y) + (w === "low" ? 19 : -8))}" text-anchor="${w === "low" ? "start" : "end"}" font-size="19" class="halo ui" fill="${cl}">${n}</text>`; } });
  const pic = s => picV(pl, L.flatMap(([w, m, c], i) => [lnC(m, c, s && w !== "ok" ? "#94a3b8" : s ? CGRN : col[i], { sw:s && w !== "ok" ? 2 : 3 }), lab("ABC"[i], m, c, w === "low" ? .72 : w === "up" ? .3 : .55, s && w !== "ok" ? "#64748b" : s ? CGRN : col[i], w)]).concat(s ? [PTV([X, Y], CGRN, { t:"", at:"l" }), PTV([0, 0], CGRN, { t:"" })] : []), "Three lines, A, B and C, on one grid"), o = L.findIndex(z => z[0] === "ok");
  const w = { up:`At 0 ${P.a.n}, that line isn’t at 0. But 0 ${P.a.n} is 0 ${P.b.n}.`, low:`Try ${uvC(P.a, X)}. It should be ${abC(P)}${uvC(P.b, r6(Y))}.` };
  return MC(OLQ(mqC(P, 1), { cat:"cg-line", key:"li" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. Which line shows that?`, pic:pic(0), pic2:() => pic(1), opts:L.map((z, i) => `Line ${"ABC"[i]}`), right:o, keep:true, row:true, whys:L.map(z => w[z[0]] || null), why:() => `It has to go through ${PTH([0, 0])}, because 0 ${P.a.n} is 0 ${P.b.n}. And ${uvC(P.a, X)} has to be ${abC(P)}${uvC(P.b, r6(Y))}: ten times the fact. Only line ${"ABC"[o]} does both.` }));
}

/* ---------- what is one small square worth? ---------- */
function cgScale(level){
  const P = prC(level, P => P.gy[1] !== 1 || P.gx[1] !== 1, "s"), box = (u, [M, m]) => F(m, { w:wdC(m), unit:u.s || u.n, al:`one small square, in ${u.n}`, slips:slipL(m, [[M, `That is from one number to the next. How many small squares does it take?`], [M / m, `That is how many small squares there are from 0 to ${vs(M)}. Share the ${vs(M)} between them.`], [m === 1 ? null : 1, `Count: there are ${wordN(M / m)} small squares from 0 to ${vs(M)}.`]]) });
  const w = (u, [M, m], t) => M === m ? `${t}, every line has its own number, so a small square is ${uvC(u, m)}` : `${t}, ${wordN(M / m)} small squares make ${vs(M)}, and ${NW(`${vs(M)} ÷ ${M / m} = ${vs(m)}`)}`;
  return NUMQ({ cat:"cg-scale", key:"sc" + P.id, q:`Here is a graph to change ${P.a.n} to ${P.b.n}. How much is one small square worth?`, pic:picV(plC(P), [lnC(kC(P))], "A conversion graph with big and small squares"), why:() => `${w(P.a, P.gx, "Along the bottom")}. ${w(P.b, P.gy, "Up the side")}.` }, [box(P.a, P.gx), box(P.b, P.gy)], "Along the bottom: @0@|Up the side: @1@");
}

/* ---------- read it: one way, back the other way, or both ---------- */
const chkL = (P, v, back) => onSq(back ? v / kC(P) : v * kC(P), (back ? P.gx : P.gy)[1]);
function cgRead(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(goL(P));
  return NUMQ(OLQ(mqC(P, 2, i, 0), { cat:P.$ ? "cg-cur" : "cg-read", key:"re" + P.id, after:true, calc:false, only2:["read"], tips:{ read:tipR(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.b)}`, pic:readPic(P), why:() => wayC(P, v, false) }), [boxC(P, v, false)], "@0@");
}
function cgBack(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(retL(P));
  return NUMQ(OLQ(mqC(P, 2, 0, i), { cat:P.$ ? "cg-cur" : "cg-back", key:"ba" + P.id, after:true, calc:false, only2:["back"], tips:{ back:tipB(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.a)}`, pic:readPic(P), why:() => wayC(P, v, true) }), [boxC(P, v, true)], "@0@");
}
function cgBoth(level){
  const P = prC(level, P => level !== "spicy" || P.lv === "c"), [v, s1, i] = pick(goL(P)), [u, s2, j] = pick(retL(P)), A = uvC(P.a, v), B = uvC(P.b, u), f = [boxC(P, v, false), boxC(P, u, true)], sw = Math.random() < .5;
  return NUMQ(OLQ(mqC(P, 2, i, j), { cat:"cg-read", key:"bo" + P.id, after:true, calc:false, only2:["read", "back"], tips:{ read:tipR(P, v), back:tipB(P, u) }, view:"One Line, Two Units", q:sw ? `${s2} ${s1} Read the graph both ways.` : `${s1} ${s2} Read the graph both ways.`, pic:readPic(P), why:() => `${wayC(P, v, false)} ${wayC(P, u, true)}` }), f, sw ? `${B} is @1@|${A} is @0@` : `${A} is @0@|${B} is @1@`);
}
/* money: the rate is in the question */
function cgCur(level){ const P = pick(CPR.filter(P => level !== "mild" || ![110, 5500].includes(P.f[1]))); return Math.random() < .35 ? cgRead(level, P) : cgBack(level, P); }

/* ---------- draw the graph from one fact ---------- */
const gradS = s => s.y / s.x, sayE = (P, X, y) => `Your line says ${uvC(P.a, X)} is ${uvC(P.b, r6(+y.toPrecision(4)))}.`;
function lineS(g, win, m, c, col, d){ const [x0, x1, , y1] = win, xe = Math.min(x1, m > 0 ? (y1 - c) / m : x1); return `<path d="M${f1q(g.X(x0))} ${f1q(g.Y(c))}L${f1q(g.X(xe))} ${f1q(g.Y(c + m * xe))}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"${d ? ' stroke-dasharray="8 6"' : ""}/>`; }
const howC = how => how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f;
function cgDraw(level){
  const free = level !== "sweet", P = level === "medium" && Math.random() < .4 ? pick(CPR.filter(P => P.f[1] < 200)) : prC(level), k = kC(P), X = XC(P), Y1 = r6(k * X), pl = plC(P, { W:520, H:330 }), [sx, sy] = [P.gx[1], P.gy[1]], tol = sy / 2;
  const st0 = free ? { x:r6(Math.round(X * .5 / sx) * sx), y:r6(Math.round((k < P.Y / X * .6 ? .85 : .25) * P.Y / sy) * sy) } : { x:X, y:r6(Math.round((Math.random() < .5 ? .4 : .62) * Y1 / sy) * sy) };
  pl.aria = `A grid: ${P.a.n} along the bottom, ${P.b.n} up the side. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.`;
  return PADQ({ cat:"cg-draw", key:"dr" + P.id, q:`${cap(factC(P))}. ${free ? "Draw the conversion graph: drag the point until the line is right." : `Draw the conversion graph: drag the end of the line to the right height.`}`, why:() => `The line starts at ${PTH([0, 0])}. Ten times the fact gives a point at the other end: ${uvC(P.a, X)} is ${abC(P)}${uvC(P.b, Y1)}.` },
    { plane:pl, st:st0, ans:{ x:X, y:Y1 },
      hs:[{ name:free ? "The point on the line" : "The end of the line", c:FCOL.g, dir:free ? "xy" : "y", at:s => [s.x, s.y], put:(s, x, y) => { if(free) s.x = snapQ(x, sx / 2, sx, X); s.y = snapQ(y, sy / 2, sy / 2, P.Y); return s; }, step:[sx / 2, sy / 2], say:s => `${uvC(P.a, s.x)}, ${uvC(P.b, s.y)}` }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => free ? P.$ ? `The point is ${vs(s.x)} along and ${vs(s.y)} up.` : `The point is at ${uvC(P.a, s.x)} and ${uvC(P.b, s.y)}.` : sayE(P, X, s.y),
      chk:s => {
        const e = gradS(s) * X, d = Math.abs(e - Y1); if(d <= tol + 1e-6) return true;
        if(Math.abs(s.y - k * s.x) <= tol + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` };
        if(Math.abs(e - X / k) < tol * 3) return `That is the graph of ${uvC(P.a, P.f[1])} for ${uvC(P.b, P.f[0])}. Which number goes along the bottom?`;
        if(Math.abs(e - (X + P.f[1] - P.f[0])) < tol) return "That adds the same amount every time. It is multiplying that stays the same.";
        return e > Y1 ? `Too steep: your line says ${uvC(P.a, P.f[0])} is more than ${uvC(P.b, P.f[1])}.` : `Not steep enough: your line says ${uvC(P.a, P.f[0])} is less than ${uvC(P.b, P.f[1])}.`;
      } });
}
/* a graph from y = kx, with a fraction */
function cgDrawEq(level){
  const [n, d, X, Y, gx, gy] = pick([[3, 4, 12, 10, [2, 1], [2, 1]], [2, 3, 12, 10, [2, 1], [2, 1]], [5, 4, 12, 16, [2, 1], [2, 1]], [8, 5, 10, 16, [2, 1], [2, 1]], [2, 5, 20, 10, [5, 1], [2, 1]], [4, 3, 12, 16, [2, 1], [2, 1]], [5, 2, 10, 25, [2, 1], [5, 1]], [5, 6, 12, 10, [2, 1], [2, 1]]]), k = n / d, P = { a:{ n:"x" }, b:{ n:"y" }, gx, gy, Y }, pl = plC(P, { X, W:500, H:330, xt:null, yt:null }), E = vrH(DIRV(k)).replace(kN(k), FR(vs(n), vs(d))), sl = "Try a number for x that is easy to work with";
  pl.aria = "A grid. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.";
  return PADQ({ cat:"cg-draw", key:"deq" + n + d, q:`Draw the graph of ${E}. Drag the point until the line is right.`, why:() => `Choose a number for ${X_} that ${d} goes into. When ${EQ0(`${X_} = ${X}`)}, ${EQ0(`${Y_} = ${FR(vs(n), vs(d))} × ${X} = ${vs(k * X)}`)}. The gradient is ${FR(vs(n), vs(d))}: ${n} up for every ${d} across.` },
    { plane:pl, st:{ x:Math.round(X / 2), y:r6(Math.round((k < Y / X * .75 ? .8 : .3) * Y)) }, ans:{ x:X, y:r6(k * X) }, hs:[{ name:"The point on the line", c:FCOL.g, dir:"xy", at:s => [s.x, s.y], put:(s, x, y) => { s.x = snapQ(x, .5, 1, X); s.y = snapQ(y, .5, .5, Y); return s; }, step:[.5, .5] }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => `The line goes through ${PTH([0, 0])} and ${PTH([s.x, s.y])}.`,
      chk:s => { const e = gradS(s) * X, d1 = Math.abs(e - k * X); if(d1 <= .5 + 1e-6) return true; if(Math.abs(s.y - k * s.x) <= .5 + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` }; return Math.abs(gradS(s) - d / n) < .06 ? `That is upside down: ${d} up for every ${n} across. The top number is the up.` : e > k * X ? "Too steep." : "Not steep enough."; } });
}
/* °C to °F, or to kelvins: the line doesn't start at (0, 0) */
function cgDrawT(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), F_ = Z.id === "temp", X = 50, m = Z.m.v, y1 = Z.c + m * X, P = { a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, pl = plC(P, { X, W:520, H:330 }), sy = Z.gy[1], tol = sy / 2;
  pl.aria = `A grid: ${Z.a.n} along the bottom, ${Z.b.n} up the side. Drag each end of the line, or choose an end with the Tab key and move it with the up and down arrow keys.`;
  return PADQ({ cat:"cg-lin", key:"dt" + Z.id, q:`${uvC(Z.a, 0)} is ${F_ ? "" : "about "}${uvC(Z.b, Z.c)}. ${F_ ? `Every ${uvC(Z.a, 5)} more is another ${uvC(Z.b, 9)}.` : `Every ${uvC(Z.a, 1)} more is another ${uvC(Z.b, 1)}.`} Draw the conversion graph: drag each end of the line.`, why:() => `At ${uvC(Z.a, 0)} the line is at ${vs(Z.c)}. At ${uvC(Z.a, X)} it is ${F_ ? NW(`${vs(Z.c)} + 10 × 9 = ${vs(y1)}`) : NW(`${vs(Z.c)} + 50 = ${vs(y1)}`)}. It is a straight line, but it doesn’t start at ${PTH([0, 0])}, so it isn’t a direct variation.` },
    { plane:pl, st:{ a:0, b:r6(sy * Math.round(Z.Y * .55 / sy)) }, ans:{ a:Z.c, b:y1 }, hs:[{ name:`The line at ${uvC(Z.a, 0)}`, c:CORA, dir:"y", at:s => [0, s.a], put:(s, x, y) => { s.a = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }, { name:`The line at ${uvC(Z.a, X)}`, c:FCOL.g, dir:"y", at:s => [X, s.b], put:(s, x, y) => { s.b = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }],
      draw:(s, g, how) => `<path d="M${f1q(g.X(0))} ${f1q(g.Y(s.a))}L${f1q(g.X(X))} ${f1q(g.Y(s.b))}" fill="none" stroke="${howC(how)}" stroke-width="3.2" stroke-linecap="round"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/>` + (how ? endQ(g.X(0), g.Y(s.a), "c", howC(how), 5) + endQ(g.X(X), g.Y(s.b), "c", howC(how), 5) : ""),
      tell:s => `${uvC(Z.a, 0)} is ${uvC(Z.b, s.a)}, and ${uvC(Z.a, X)} is ${uvC(Z.b, s.b)}.`,
      chk:s => { const A = Math.abs(s.a - Z.c) <= tol + 1e-6, B = Math.abs(s.b - y1) <= tol + 1e-6; if(A && B) return true; if(!A && s.a < tol) return `At ${uvC(Z.a, 0)} the line isn’t at 0. Read the first sentence again.`; if(A && Math.abs(s.b - m * X) <= tol) return `The other end is ${vs(m * X)} more than the start, so add the ${vs(Z.c)}.`; return A ? "The start is right. Check the other end." : B ? "The far end is right. Check the start." : "Check both ends."; } });
}

/* ---------- which scale fits? ---------- */
function cgFit(level){
  const P = prC(level, P => P.gy[0] / P.gy[1] > 1 || true, "f"), X = XC(P), y1 = r6(kC(P) * X), M = P.gy[0], n = P.Y / M, u = P.b, top = m => uvC(u, r6(m * n));
  return MC(OLQ(mqC(P, 1), { cat:"cg-fit", key:"fi" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. You are making a graph for up to ${uvC(P.a, X)}. Your grid has ${wordN(n)} big squares up the side. How much should each one be worth?`, opts:[M, M / 2, M * 2, M * 10].map(m => uvC(u, r6(m))), whys:[null, `Then the side stops at ${top(M / 2)}, and the line goes off the top.`, `It fits, but the side goes up to ${top(M * 2)}, so the line only uses about half of the grid. It is harder to read.`, `Then the side goes up to ${top(M * 10)}, and the line is squashed along the bottom.`], why:() => `${uvC(P.a, X)} is ${abC(P)}${uvC(u, y1)}, so the side has to go up to at least that. ${cap(wordN(n))} big squares of ${uvC(u, M)} make ${uvC(u, P.Y)}. The line fits, and it uses most of the grid.` }));
}

/* ---------- past the edge ---------- */
function cgEdge(level){
  const sp = level === "spicy", md = level === "medium", P = prC(level, P => P.off && (!sp || P.id !== "screen"), "e"), k = kC(P), i = rnd(0, P.off.length - 1), z = P.off[i], tol = P.gy[1] / 2, E = uvC(P.a, XC(P)), Eb = uvC(P.b, P.Y);
  const mq = tab => mqC(P, 3, i), O = o => OLQ(mq(), Object.assign({ cat:"cg-edge", after:true, only2:["stuck", "zoom", "two", "why"], view:"Off the edge", pic:readPic(P) }, o));
  if(level === "sweet" || level === "mild"){
    const y0 = r6(k * z.base), y1 = r6(k * z.v), b1 = boxC(P, z.base, false), f2 = F(y1, { w:"wide", tol:tol * z.mult, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(y1, tol * z.mult, [[y0, `That is for ${uvC(P.a, z.base)}. ${vs(z.v)} is ${vs(z.mult)} times as much.`], [y0 + z.v - z.base, `Going from ${vs(z.base)} to ${vs(z.v)} is multiplying by ${vs(z.mult)}, not adding.`], [y0 * z.mult / 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`], [y0 * z.mult * 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`]]) });
    const why = () => `${NW(`${vs(z.base)} × ${vs(z.mult)} = ${vs(z.v)}`)}. ${cap(uvC(P.a, z.base))} is ${cvU(P, P.b, y0)}, so ${uvC(P.a, z.v)} is ${abC(P)}${NW(`${cv(P, y0)} × ${vs(z.mult)} = ${vs(r6(cvN(P, y0) * z.mult))}`)}. That works because the graph starts at ${PTH([0, 0])}.`;
    return level === "sweet" ? NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [b1, f2], `${uvC(P.a, z.base)} is @0@|${uvC(P.a, z.v)} is @1@`) : NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [f2], `@0@`);
  }
  const [tot, parts] = P.two, yt = r6(k * tot);
  if(sp){ /* the other way: start from the side, past the top */
    const B = r6(k * z.v), A = z.v, t = P.gx[1] / 2 * z.mult, b0 = r6(B / z.mult);
    return NUMQ(O({ key:"eb" + P.id, q:`The side of this graph stops at ${Eb}. How many ${P.a.n} is ${uvC(P.b, B)}?`, why:() => `${NW(`${vs(b0)} × ${vs(z.mult)} = ${vs(B)}`)}. ${uvC(P.b, b0)} is ${abC(P)}${uvC(P.a, z.base)}, so it is ${abC(P)}${uvC(P.a, A)}. The graph starts at ${PTH([0, 0])}, so multiplying works on both axes.` }), [F(A, { w:"wide", tol:t, unit:P.a.s || P.a.n, al:`the number of ${P.a.n}`, slips:slipR(A, t, [[B * k, `That multiplies. Going from ${P.b.n} back to ${P.a.n}, start on the other axis.`], [z.base, `That is for ${uvC(P.b, b0)}. Now multiply by ${vs(z.mult)}.`]]) })], "@0@");
  }
  const say = parts.map(v => vs(v)).join(" + ");
  return NUMQ(O({ key:"et" + P.id, q:`The graph stops at ${E}. How many ${P.b.n} is ${uvC(P.a, tot)}?`, only2:["stuck", "zoom", "two", "why"], why:() => `Break it up: ${NW(`${say} = ${vs(tot)}`)}. Reading each part gives ${NW(`${parts.map(v => cv(P, r6(k * v))).join(" + ")}`)}, which is ${cvU(P, P.b, yt)}. The graph starts at ${PTH([0, 0])}, so the parts add up.` }), [F(yt, { w:"wide", tol:tol * parts.length, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(yt, tol * parts.length, [[tot / k, `That goes the wrong way. ${vs(tot)} is a number of ${P.a.n}.`], [k * XC(P), `That is for ${E}. There is more to add.`], [k * XC(P) + tot - XC(P), `${uvC(P.a, tot - XC(P))} more isn’t ${uvC(P.b, tot - XC(P))} more. Read that part from the graph as well.`]]) })], "@0@");
}

/* ---------- the equation ---------- */
const EQP = { mild:["inch", "mile", "acre", "speed"], medium:["mile", "kg", "foot", "acre", "speed", "knot", "gallon", "tyre"], spicy:["mile", "kg", "foot", "speed", "acre"] };
function cgEq(level){
  const rev = level === "spicy", P = pairOf(pick(EQP[level])), k = kC(P), A = rev ? P.b : P.a, B = rev ? P.a : P.b, r = rev ? rat(P.f[0], P.f[1]).v : k, R = VR(1, r), [a, b] = rev ? [P.f[1], P.f[0]] : P.f, ask = `${cap(factC(P))}. ${X_} is the number of ${A.n}, and ${Y_} is the number of ${B.n}.`;
  const o = OLQ(mqC(P, rev ? 5 : 1), { cat:"cg-eq", key:"eq" + P.id, after:true, only2:rev ? ["two5", "grad", "mean", "prod"] : ["zero", "far", "draw", "check", "eq"], set:{ lvl:"c" }, view:rev ? "Swap the axes" : "Make the graph", q:`${ask} ${level === "mild" ? "Which equation is right?" : "Write the equation of the graph."}`, why:() => `The graph starts at ${PTH([0, 0])}, so ${vrG(1)}. ${K_} is the number of ${B.n} for one ${A.one}: ${EQ0(`${FR(vs(b), vs(a))}${kN(r) === ratH(rat(b, a)) ? "" : ` = ${kN(r)}`}`)}. So ${vrH(R)}.` });
  if(level === "mild") return MC(Object.assign(o, { opts:[vrH(R), vrH(DIRV(1 / r)), EQ0(`${Y_} = ${X_} ${b > a ? "+" : "−"} ${vs(Math.abs(b - a))}`), vrH(DIRV(b))], whys:[null, `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`, `That works for ${uvC(A, a)}, but at ${EQ0(`${X_} = 0`)} it doesn’t give 0.`, `${vs(b)} is for ${uvC(A, a)}, not for 1.`] }));
  return VARQ(o, R, { thru:[a, b], slips:[[x => a / b * x, rev ? `That changes ${B.n} to ${A.n}. Here ${X_} is the number of ${A.n}.` : `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`], [x => b * x, `${vs(b)} is for ${uvC(A, a)}. ${K_} is for one ${A.one}.`]] });
}
const pairOf = id => UPR.find(P => P.id === id);

/* ---------- swap the axes ---------- */
function cgSwap(level){
  const P = level === "spicy" ? pick([curBy("British pounds"), curBy("Fijian dollars"), curBy("euros")]) : pairOf(pick(["inch", "hand", "mile", "acre", "tbsp", "speed"])), k = kC(P), q = rat(P.f[0], P.f[1]).v;
  return withS(FORMQ(OLQ(mqC(P, 5), { cat:"cg-swap", key:"sw" + P.id, after:true, only2:["two5", "grad", "mean", "prod"], view:"Swap the axes", q:`${cap(factC(P))}. This is the graph. Then it is drawn again with ${P.b.n} along the bottom.`, pic:picV(plC(P), [lnC(k), PTV([XC(P), r6(k * XC(P))], CTEA, { t:`(${vs(XC(P))}, ${vs(r6(k * XC(P)))})`, at:"l" })], "A conversion graph with one point marked"), why:() => `Gradient is up ÷ across: ${NW(`${vs(r6(k * XC(P)))} ÷ ${vs(XC(P))} = ${kN(k)}`)}, the number of ${P.b.n} for one ${P.a.one}. With the axes swapped it is ${NW(`${vs(XC(P))} ÷ ${vs(r6(k * XC(P)))} = ${kN(q)}`)}, the number of ${P.a.n} for one ${P.b.one}. Each gradient is the reciprocal of the other.` }),
    [rowNum("The gradient of this graph is", k, { w:"co", frac:!isR2(k), al:"the gradient", slips:slipL(k, [[q, "That is across ÷ up. Gradient is up ÷ across."]]) }), rowPick("It is the number of", [[`${P.b.n} for one ${P.a.one}`], [`${P.a.n} for one ${P.b.one}`, `Go 1 across: that is one ${P.a.one}. How far up does the line go?`]]), rowNum("Drawn again, the gradient is", q, { w:"co", frac:!isR2(q * 10), al:"the gradient with the axes swapped", slips:slipL(q, [[k, `It changes: now one step across is one ${P.b.one}.`], [-k, "Swapping the axes doesn’t make the line go down."], [-q, "Swapping the axes doesn’t make the line go down."]]) })]), {});
}

/* ---------- two currencies on one graph ---------- */
/* [one, the other, dollars] that read on the small squares */
const DUO = [["New Zealand dollars", "euros"], ["Singapore dollars", "British pounds"], ["New Zealand dollars", "British pounds"], ["Fijian dollars", "euros"]];
function duoC(){ const [P, R] = pick(DUO).map(curBy), Y = P.Y, G = { a:AUD, b:{ n:"what you get", s:"" }, gx:[200, 50], gy:[200, 50], Y, f:P.f }, pl = plC(G, { X:1000, yt:"What you get", W:470, H:330 }), L = [[P, CPUR], [R, CORA]];
  const nm = (Q, c, up) => ({ raw:g => { const x = up ? 690 : 610, y = kC(Q) * x; return `<text x="${f1q(g.X(x) + (up ? -14 : 8))}" y="${f1q(g.Y(y) + (up ? -4 : 20))}" text-anchor="${up ? "end" : "start"}" font-size="14.5" class="halo ui" fill="${c}">${cap(Q.b.n)}</text>`; } });
  return { P, R, G, pic:ex => { const lay = [lnC(kC(P), 0, CPUR), lnC(kC(R), 0, CORA), nm(P, CPUR, true), nm(R, CORA, false)].concat(ex || []); return ex ? picV(pl, lay, "Two conversion graphs on one grid") : gdPic(G, pl, lay, [[kC(P), 0, CPUR], [kC(R), 0, CORA]], `Two conversion graphs on one grid, both from (0, 0): Australian dollars along the bottom, ${P.b.n} and ${R.b.n} up the side`); } };
}
const ratesC = (P, R) => `On one day, ${uvC(AUD, 100)} bought ${uvC(P.b, P.f[1])}, or ${uvC(R.b, R.f[1])}.`;
function cgTwo(level){
  const D = duoC(), { P, R } = D, v = pick([500, 500, 750, 250].filter(v => [P, R].every(Q => onSq(kC(Q) * v, 25)))), box = Q => { const a = r6(kC(Q) * v), O = Q === P ? R : P; return { w:"wide", tol:25, al:`the number of ${Q.b.n}`, slips:slipR(a, 25, [[kC(O) * v, `That is from the ${O.b.n} line.`], [ones(a, [200, 50]), "Each small square is 50, not 1."]]) }; };
  return FORMQ({ cat:"cg-cur", key:"tw" + P.f[1] + R.f[1], q:`${ratesC(P, R)} You have ${uvC(AUD, v)}.`, pic:D.pic(), pic2:() => D.pic([rdC([v, kC(P) * v], false, CPUR), rdC([v, kC(R) * v], false, CORA)]), why:() => `Up from ${vs(v)}, one line gives ${uvC(P.b, r6(kC(P) * v))} and the other gives ${uvC(R.b, r6(kC(R) * v))}. You get more ${P.b.n} for the same money, so each one is worth less.` },
    [rowNum(`${cap(P.b.n)}`, r6(kC(P) * v), box(P)), rowNum(`${cap(R.b.n)}`, r6(kC(R) * v), box(R)), rowPick(`So one ${R.b.one} is worth`, [[`more than one ${P.b.one}`], [`less than one ${P.b.one}`, `You get more ${P.b.n} for the same money. So is each one worth more, or less?`]])]);
}
function cgChain(level){
  const D = duoC(), up = Math.random() < .5, [S, T] = up ? [D.R, D.P] : [D.P, D.R], v = pick([250, 500, 750].filter(v => onSq(kC(S) * v, 50))), a = r6(kC(S) * v), b = r6(kC(T) * v), who = pick(PEOPLE);
  return NUMQ({ cat:"cg-chain", key:"ch" + S.f[1] + T.f[1], calc:false, q:`${ratesC(D.P, D.R)} ${who} comes home with ${uvC(S.b, a)}. How many ${T.b.n} is that worth?`, pic:D.pic(), pic2:() => D.pic([rdC([v, a], true, S === D.P ? CPUR : CORA), rdC([v, b], false, T === D.P ? CPUR : CORA)]), why:() => `Start at ${vs(a)} up the side, go across to the ${S.b.n} line and down: ${uvC(AUD, v)}. Then go from there to the ${T.b.n} line: ${uvC(T.b, b)}. The two lines share the Australian dollars.` },
    [F(b, { w:"wide", tol:50, unit:T.b.n, al:`the number of ${T.b.n}`, slips:slipR(b, 50, [[v, `That is the number of Australian dollars. Now go to the ${T.b.n} line.`], [kC(T) * a, `${vs(a)} is a number of ${S.b.n}. Find the Australian dollars first.`]]) })], "@0@");
}

/* ---------- linear, but is it a direct variation? ---------- */
const tPlane = (Z, o) => plC({ a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, Object.assign({ X:50 }, o || {}));
const tPic = Z => { const pl = tPlane(Z); return gdPic(null, pl, [lnC(Z.m.v, Z.c)], [[Z.m.v, Z.c]], `A straight line that starts at ${Z.c} on the side axis: ${Z.a.n} along the bottom, ${Z.b.n} up the side`); };
const tmq = Z => ({ tab:4, kind:Z.id, i:0, lvl:"b" });
function cgZero(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), v = pick([10, 20]), f = x => r6(Z.c + Z.m.v * x), ab = Z.ex ? "" : "about ";
  return withS(FORMQ(OLQ(tmq(Z), { cat:"cg-lin", key:"ze" + Z.id, after:true, only2:["read", "try", "start", "name"], view:"Does it start at zero?", q:`This graph changes ${uvC(Z.a, 0).replace(/^0\s*/, "")} to ${Z.b.s}. ${uvC(Z.a, v)} is ${ab}${uvC(Z.b, f(v))}.`, pic:tPic(Z), why:() => `${uvC(Z.a, 0)} is ${ab}${uvC(Z.b, Z.c)}, so the line doesn’t start at ${PTH([0, 0])}. ${uvC(Z.a, 2 * v)} is ${ab}${uvC(Z.b, f(2 * v))}, not ${vs(2 * f(v))}. It is a straight line, but it isn’t a direct variation: doubling doesn’t work.` }),
    [rowNum(`${uvC(Z.a, 0)} is ${ab}`.trim(), Z.c, { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`0 degrees Celsius in ${Z.b.n}`, slips:slipR(Z.c, Z.gy[1] / 2, [[0, "Look where the line starts, on the side."]]) }), rowNum(`${uvC(Z.a, 2 * v)} is ${ab}`.trim(), f(2 * v), { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`${2 * v} degrees Celsius in ${Z.b.n}`, slips:slipR(f(2 * v), Z.gy[1] / 2, [[2 * f(v), "That doubles the first one. Read the graph and see."]]) }), rowPick("The graph is", [["linear, but not a direct variation"], ["linear, and a direct variation", `A direct variation starts at (0, 0), and doubling works.`], ["not linear", "Linear means that it is a straight line."]])]), {});
}
function cgTemp(level){
  const Z = UZ.temp, f = x => r6(Z.c + Z.m.v * x), [v, s1] = pick([[25, "It is 25 °C at the beach."], [15, "A cold drink is 15 °C."], [35, "A hot day is 35 °C."], [40, "A heatwave gets to 40 °C."]]), [w, s2] = pick([[104, "A thermometer from the USA says 104 °F."], [86, "The water in a pool is 86 °F."], [50, "A fridge in the USA is at 50 °F, which is too warm."], [68, "A room in New York is at 68 °F."]].filter(z => (z[0] - 32) / 1.8 !== v)), x = r6((w - 32) / 1.8);
  return NUMQ({ cat:"cg-lin", key:"te", calc:false, q:nbC(`${s1} ${s2} Read the graph both ways.`), pic:tPic(Z), pic2:() => picV(tPlane(Z), [lnC(Z.m.v, Z.c), rdC([v, f(v)], false, CORA), rdC([x, w], true, CPUR)], "The graph with both readings drawn on it"), why:() => `${uvC(Z.a, v)} is ${uvC(Z.b, f(v))}, and ${uvC(Z.b, w)} is ${uvC(Z.a, x)}. You read it the same way as any other conversion graph, but it starts at 32 on the side, not at 0.` },
    [F(f(v), { w:"co", tol:5, unit:"°F", al:"degrees Fahrenheit", slips:slipR(f(v), 5, [[1.8 * v, "Don’t forget the start: 0 °C is 32 °F."], [ones(f(v), Z.gy), "Each small square up the side is 10, not 1."]]) }), F(x, { w:"co", tol:2.5, unit:"°C", al:"degrees Celsius", slips:slipR(x, 2.5, [[w / 1.8, "Don’t forget the start: 0 °C is 32 °F."], [f(w), "That starts on the wrong axis. Start on the side, at the °F."]]) })], `${uvC(Z.a, v)} is @0@|${uvC(Z.b, w)} is @1@`);
}
/* an exchange office that takes a fee first */
const FEES = [[10, "euros", .6], [10, "British pounds", .5], [20, "British pounds", .5], [5, "euros", .6], [10, "Singapore dollars", .9], [20, "US dollars", .65]];
function cgFee(level){
  const [fee, cur, r] = pick(FEES), P = curBy(cur), a = 100, y1 = r6(r * (a - fee)), y2 = r6(r * (2 * a - fee));
  return withS(FORMQ({ cat:"cg-lin", key:"fe" + fee + cur, calc:true, q:`An exchange office takes a fee of $${fee}. Then you get ${r} ${cur} for every Australian dollar that is left.`, pic2:() => picV(plC({ a:AUD, b:P.b, gx:[50, 10], gy:[50, 10], Y:Math.ceil(r * 250 / 50) * 50 }, { X:250, W:430, H:260 }), [{ fn:x => r * (x - fee), from:fee, c:CTEA, sw:3 }, PTV([a, y1], CORA, { t:`(${a}, ${vs(y1)})`, at:"b" }), PTV([2 * a, y2], CORA, { t:`(${2 * a}, ${vs(y2)})`, at:"b" }), PTV([fee, 0], CPUR, { t:"" })], "The graph of what you get: a straight line that starts to the right of zero"), why:() => `${NW(`(${a} − ${fee}) × ${r} = ${vs(y1)}`)}, and ${NW(`(${2 * a} − ${fee}) × ${r} = ${vs(y2)}`)}. Twice the dollars gives more than twice the ${cur}, because you only pay the fee once. The graph is a straight line, but it doesn’t start at ${PTH([0, 0])}.` },
    [rowNum(`For $${a} you get`, y1, { w:"co", unit:cur, al:`the number of ${cur} for $${a}`, slips:slipL(y1, [[r * a, "Take the fee off first."], [r * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowNum(`For $${2 * a} you get`, y2, { w:"co", unit:cur, al:`the number of ${cur} for $${2 * a}`, slips:slipL(y2, [[2 * y1, "That doubles the first one. You only pay the fee once: work it out."], [r * 2 * a, "Take the fee off first."], [r * 2 * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowPick("Is it a direct variation?", [["No"], ["Yes", "Twice the dollars has to give exactly twice as much."]])]), {});
}
const LINEARS = { dir:[["Miles and kilometres", "0 miles is 0 km"], ["Kilograms and pounds", "0 kg is 0 pounds"], ["Kilometres and metres", "0 km is 0 m"], ["Australian dollars and euros, with no fee", "$0 is 0 euros"], ["US gallons and litres", "0 gallons is 0 L"], ["Hours and minutes", "0 hours is 0 minutes"], ["Hectares and square metres", "0 ha is 0 m²"]], lin:[["Degrees Celsius and degrees Fahrenheit", "0 °C is 32 °F"], ["Degrees Celsius and kelvins", "0 °C is about 273 K"], ["Australian dollars and euros, when a $10 fee is taken first", "$10 is 0 euros, so $0 isn’t on it"], ["Kilometres in a taxi and the fare, with $6 to start", "0 km is $6"]] };
function cgSort(level){
  const R = shuffle(LINEARS.dir).slice(0, 3).map(z => z.concat("dir")).concat([LINEARS.lin[0]].concat(shuffle(LINEARS.lin.slice(1)).slice(0, 1)).map(z => z.concat("lin")));
  return SORTQ({ cat:"cg-lin", key:"so", q:"Each pair makes a straight-line graph. Which ones are direct variations?", nudge:"If one is 0, is the other one 0?", why:() => `A direct variation starts at ${PTH([0, 0])}. These don’t: ${R.filter(z => z[2] === "lin").map(z => `${lc(z[0])} (${z[1]})`).join("; ")}.` }, R.map(z => [z[0], z[2]]), [["dir", "Direct"], ["lin", "Not direct"]]);
}

/* ---------- compare two amounts in different units ---------- */
/* id, a number of a, a number of b, the story, the line, [right, wrong] when a is more, and when b is more */
const COMP = [
  { id:"inch", v:14, w:40, q:"One shelf is 14 inches deep. Another is 40 cm deep.", r:"The deeper shelf is the", o:["14 inch one", "40 cm one"] },
  { id:"cup", v:7, w:2000, q:"One jug holds 7 cups. Another holds 2000 mL.", r:"The jug that holds more is the", o:["7 cup one", "2000 mL one"] },
  { id:"tbsp", v:7, w:120, q:"One bottle holds 7 tablespoons. Another holds 120 mL.", r:"The bottle that holds more is the", o:["7 tablespoon one", "120 mL one"] },
  { id:"hand", v:16, w:150, q:"One horse is 16 hands high. Another is 150 cm high.", r:"The taller horse is the", o:["16 hand one", "150 cm one"] },
  { id:"mile", v:45, w:60, q:"A car in the USA goes 45 miles in an hour. A car in Australia goes 60 km in an hour.", r:"The faster car is", o:["in the USA", "in Australia"] },
  { id:"kg", v:25, w:50, q:"An airline lets each bag have a mass of 50 pounds. Ana’s bag has a mass of 25 kg.", r:"Ana’s bag is", o:["over the limit", "under the limit"] },
  { id:"foot", v:60, w:20, q:"A yacht is 60 feet long. A mooring takes boats up to 20 m long.", r:"The yacht", o:["is too long", "fits"] },
  { id:"acre", v:40, w:14, q:"One farm is 40 acres. Another is 14 hectares.", r:"The bigger farm is the", o:["40 acre one", "14 hectare one"] },
  { id:"speed", v:25, w:80, q:"A motorbike is going at 25 m/s. The speed limit is 80 km/h.", r:"The motorbike is", o:["over the limit", "under the limit"] },
  { id:"screen", v:60, w:140, q:"One TV is 60 inches from corner to corner. Another is 140 cm.", r:"The bigger TV is the", o:["60 inch one", "140 cm one"] },
  { id:"knot", v:40, w:65, q:"The wind at one beach is 40 knots. At another it is 65 km/h.", r:"The stronger wind is", o:["40 knots", "65 km/h"] },
  { id:"gallon", v:20, w:85, q:"One fish tank holds 20 US gallons. Another holds 85 L.", r:"The tank that holds more is the", o:["20 gallon one", "85 L one"] },
  { id:"tyre", v:32, w:250, q:"The sticker on a car says 250 kPa. The gauge on the tyre pump says 32 psi.", r:"The tyre needs", o:["less air", "more air"] }
];
/* past the edge of the graph: a number in tens, hundreds or thousands of what it shows */
const COMPX = [
  { id:"mile", v:240, w:350, m:10, q:"A road trip in the USA is 240 miles. One in Australia is 350 km.", r:"The longer trip is", o:["in the USA", "in Australia"] },
  { id:"knot", v:460, w:800, m:10, q:"One plane flies at 460 knots. Another flies at 800 km/h.", r:"The faster plane flies at", o:["460 knots", "800 km/h"] },
  { id:"kg", v:480, w:1200, m:10, q:"A horse has a mass of 480 kg. A float can carry up to 1200 pounds.", r:"The horse is", o:["over the limit", "under the limit"] },
  { id:"foot", v:38000, w:10000, m:1000, q:"One plane flies at 38 000 feet. Another flies at 10 000 m.", r:"The higher plane is at", o:["38 000 feet", "10 000 m"] },
  { id:"gallon", v:15000, w:50000, m:1000, q:"A pool in the USA holds 15 000 US gallons. A pool in Australia holds 50 000 L.", r:"The pool that holds more is", o:["in the USA", "in Australia"] },
  { id:"speed", v:240, w:800, m:10, q:"One plane flies at 240 m/s. Another flies at 800 km/h.", r:"The faster plane flies at", o:["240 m/s", "800 km/h"] },
  { id:"acre", v:450, w:200, m:10, q:"One farm is 450 acres. Another is 200 hectares.", r:"The bigger farm is the", o:["450 acre one", "200 hectare one"] }
];
const compBy = level => { const L = (level === "spicy" ? COMPX : COMP).filter(z => POOLC[level].some(P => P.id === z.id)), P = prC(level, P => L.some(z => z.id === P.id), "c"); return L.find(z => z.id === P.id); };
function cgComp(level){
  const z = compBy(level), P = pairOf(z.id), k = kC(P), y = r6(k * z.v), m = z.m || 1, tol = P.gy[1] / 2 * m, A = y > z.w, o = A ? z.o : [z.o[1], z.o[0]], base = r6(z.v / m);
  return withS(FORMQ({ cat:"cg-comp", key:"co" + z.id, calc:m > 1, q:nbC(z.q), pic:readPic(P), pic2:() => picV(plC(P), [lnC(k), rdC([base, r6(k * base)], false)], "The graph, with the reading drawn on it"), why:() => `${z.m ? `Read ${uvC(P.a, base)}: ${cvU(P, P.b, r6(k * base))}. So ` : ""}${uvC(P.a, z.v)} is ${m > 1 ? `${abC(P)}${uvC(P.b, r6(cvN(P, r6(k * base)) * m))}` : cvU(P, P.b, y)}. That is ${A ? "more" : "less"} than ${uvC(P.b, z.w)}.` },
    [rowNum(`${uvC(P.a, z.v)} is ${abC(P)}`.trim(), y, { w:wdC(y), tol, unit:P.b.s || P.b.n, al:`${plainT(uvC(P.a, z.v))} in ${P.b.n}`, slips:slipR(y, tol, [[z.v / k, `That starts on the wrong axis. ${vs(z.v)} is a number of ${P.a.n}.`], [m === 1 ? ones(y, P.gy) : null, sqW(P.b, P.gy[1])], [m > 1 ? k * base : null, `That is for ${uvC(P.a, base)}. ${vs(z.v)} is ${vs(m)} times as much.`]]) }), rowPick(z.r, [[o[0]], [o[1], `Compare them in the same unit: is ${cv(P, y)} more than ${vs(z.w)}?`]])]), {});
}

/* ---------- spot the mistake ---------- */
function cgMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["short", "add", "sq"], mild:["sq", "axis", "one", "add"], medium:["back", "temp", "zero", "one"], spicy:["worth", "neg", "zero", "temp", "back"] }[level]), Z = (q, L, r, w, y, o) => MISV("cg-mis", W0, q, L, r, w, y, o);
  if(W0 === "short") return Z(`${who} is changing 12 inches to centimetres.`, ["A centimetre is shorter than an inch", "So there will be fewer than 12 centimetres"], "The first line is right. But shorter ones mean that you need more of them", [["An inch is shorter than a centimetre", "2 inches is about 5 cm. Which one do you need fewer of?"], ["It has to be exactly 12 centimetres", "That is only true if they are the same length."], ["Nothing", "Would 12 centimetres reach as far as 12 inches?"]], () => `2 inches is about 5 cm, so 12 inches is about 30 cm. The smaller the unit, the more of them you need.`);
  if(W0 === "add"){ const [a, b, x, u, w] = pick(level === "sweet" ? [[2, 5, 20, "inches", "cm"], [2, 5, 16, "inches", "cm"]] : [[5, 8, 50, "miles", "km"], [5, 11, 40, "kg", "pounds"]]); return Z(`${a} ${u} is about ${b} ${w}. ${who} works out ${x} ${u}.`, [`${b} is ${b - a} more than ${a}`, `So ${x} ${u} is about ${x + b - a} ${w}`], "The fact has to be multiplied, not added to", [[`It should be ${x - b + a} ${w}`, `${a} ${u} is about ${b} ${w}, so the second number is bigger.`], [`${b} isn’t ${b - a} more than ${a}`, "It is. But does that stay the same?"], ["Nothing", `0 ${u} would be ${b - a} ${w}. Does that make sense?`]], () => `${x} is ${NW(`${a} × ${x / a}`)}, so it is about ${NW(`${b} × ${x / a} = ${b * x / a}`)} ${w}. Adding ${b - a} would mean that 0 ${u} is ${b - a} ${w}.`); }
  if(W0 === "sq"){ const P = pairOf(pick(level === "sweet" ? ["inch", "hand"] : ["mile", "kg"])), v = { inch:14, hand:17, mile:30, kg:20 }[P.id], y = r6(kC(P) * v), [M, m] = P.gy, n = Math.floor(y / M + 1e-9) * M, q = Math.round((y - n) / m), U = P.b.s || P.b.n; return Z(`${who} reads ${uvC(P.a, v)} from the graph.`, [`The point is ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, `So it is ${n + q} ${U}`], `Each small square is ${m} ${U}, not 1`, [[`The point isn’t ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, "Count them: it is. How much is each one worth?"], ["It should start on the other axis", `${v} is a number of ${P.a.n}, so it starts along the bottom.`], ["Nothing", `How many small squares are there from ${n} to ${n + M}?`]], () => `${M / m} small squares make ${M}, so each one is ${m}. ${NW(`${n} + ${q === 1 ? m : `${q} × ${m}`} = ${n + q * m}`)}, so it is ${P.ex ? "" : "about "}${n + q * m} ${U}.`, { pic:picV(plC(P), [lnC(kC(P)), rdC([v, y], false)], "The graph, with the reading drawn on it") }); }
  if(W0 === "axis"){ const P = pairOf(pick(["mile", "kg"])), w = P.id === "mile" ? 40 : 33, x = r6(w / kC(P)), y = Math.round(w * kC(P)); return Z(`A sign says ${uvC(P.b, w)}. ${who} wants it in ${P.a.n}.`, [`Start at ${w} along the bottom`, "Go up to the line, then across", `It is about ${y} ${P.a.n}`], `${w} is a number of ${P.b.n}, so start up the side`, [["Go down to the line, not up", "The line is above the bottom axis."], [`It should be ${NW(`${w} × 2 = ${w * 2}`)} ${P.a.n}`, "Where does the 2 come from?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should there be more ${P.a.n}, or fewer?`]], () => `Start at ${w} up the side, go across to the line, then down: about ${vs(x)} ${P.a.n}. One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}, so there are fewer of them.`); }
  if(W0 === "one"){ const P = prC(level, P => !P.ex, "m"); return Z(`${who} knows one fact: ${factC(P)}.`, ["A line needs two points", "I only have one, so I can’t draw the graph"], `There is another point: 0 ${P.a.n} is 0 ${P.b.n}`, [["A line only needs one point", "Many lines go through one point."], ["A conversion graph needs at least five points", "Two points are enough for a straight line. More are a good check."], ["Nothing", `What is 0 ${P.a.n} in ${P.b.n}?`]], () => `The line goes from ${PTH([0, 0])} through ${PTH(P.f)}. It helps to use a point further along: ${uvC(P.a, XC(P))} is about ${uvC(P.b, r6(kC(P) * XC(P)))}.`); }
  if(W0 === "back"){ const [P, w] = pick([["mile", 80], ["kg", 44], ["speed", 90], ["gallon", 76]].map(z => [pairOf(z[0]), z[1]])), k = kC(P), x = r6(w / k); return Z(`${vrH(DIRV(k))} changes ${P.a.n} (${X_}) to ${P.b.n} (${Y_}). ${who} changes ${uvC(P.b, w)} to ${P.a.n}.`, [NW(`${w} × ${vs(k)} = ${vs(r6(w * k))}`), `So it is ${abC(P)}${vs(r6(w * k))} ${P.a.n}`], `${w} is ${Y_}, not ${X_}, so divide by ${vs(k)}`, [[`It should be ${NW(`${w} + ${vs(k)}`)}`, "The equation multiplies. Going back undoes that."], [`${NW(`${w} × ${vs(k)}`)} isn’t ${vs(r6(w * k))}`, "It is. But is it the right thing to do?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should the number get bigger, or smaller?`]], () => `${EQ0(`${w} = ${vs(k)}${X_}`)}, so ${EQ0(`${X_} = ${w} ÷ ${vs(k)} = ${vs(x)}`)}. It is ${abC(P)}${uvC(P.a, x)}.`); }
  if(W0 === "temp"){ const v = pick([10, 15, 20]), y = r6(32 + 1.8 * v); return Z(`${uvC(UU.C, v)} is ${uvC(UU.F, y)}. ${who} works out ${uvC(UU.C, 2 * v)}.`, [`${2 * v} is twice ${v}`, NW(`2 × ${y} = ${2 * y}`), `So ${uvC(UU.C, 2 * v)} is ${uvC(UU.F, 2 * y)}`], `Doubling only works if the graph starts at (0, 0). ${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}`, [[`It should be ${NW(`${y} + ${v} = ${y + v}`)}`, "One degree Celsius isn’t the same step as one degree Fahrenheit."], ["The graph isn’t a straight line", "It is: every 5 °C more is another 9 °F."], ["Nothing", `Then 0 °C would be 0 °F. Is it?`]], () => `Every 5 °C more is another 9 °F. From ${v} to ${2 * v} is ${wordN(v / 5)} lots of 5, so add ${NW(`${v / 5} × 9 = ${v / 5 * 9}`)}: ${NW(`${y} + ${v / 5 * 9} = ${r6(32 + 3.6 * v)}`)}. It is ${uvC(UU.F, r6(32 + 3.6 * v))}.`); }
  if(W0 === "zero") return Z(`${uvC(UU.C, 20)} is ${uvC(UU.F, 68)}. ${who} draws the graph.`, [`One point is ${PTH([20, 68])}`, `Every conversion graph starts at ${PTH([0, 0])}`, "Join them with a straight line"], `${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}, so this one starts at 32`, [["The graph should be a curve", "Every 5 °C more is another 9 °F, so it is a straight line."], [`The point should be ${PTH([68, 20])}`, "That is right only if °F go along the bottom."], ["Nothing", "Water freezes at 0 °C. What is that in °F?"]], () => `The line goes through ${PTH([0, 32])} and ${PTH([20, 68])}. A conversion graph starts at ${PTH([0, 0])} only when 0 of one unit is 0 of the other.`);
  if(W0 === "worth") return Z("On one day, 100 Australian dollars bought 9000 Japanese yen, or 60 euros.", ["9000 is much more than 60", "So one yen is worth more than one euro"], "You get more yen for the same money, so each yen is worth less", [["9000 isn’t more than 60", "It is. What does that say about one yen?"], ["One yen and one euro are worth the same", "Then you would get the same number of each."], ["Nothing", "Which would you rather have: 1 yen or 1 euro?"]], () => `One Australian dollar buys 90 yen, but only 0.6 of a euro. The more you get for a dollar, the less each one is worth.`);
  return Z(`On a graph with inches along the bottom and centimetres up the side, the gradient is 2.5. ${who} swaps the axes.`, ["The axes go the other way round", "So the gradient is −2.5"], "The gradient is the reciprocal, 0.4: more centimetres is still more inches", [["The gradient is still 2.5", "One step across is now 1 cm. Is that 2.5 inches?"], ["The gradient is 0", "Then every length would be 0 inches."], ["Nothing", "A negative gradient means that one goes down as the other goes up."]], () => `Now one step across is 1 cm, and that is ${NW("1 ÷ 2.5 = 0.4")} of an inch. The line still goes up.`);
}
/* =====================================================================
   HOW IS IT CHANGING? — two questions make the name. Which way does it
   go? What do its steps do? Constant rates with their units, names and
   what they mean, trips with straight and curved parts, and the rate of
   change of direct and inverse variation.
   ===================================================================== */
const STEPW = "The orange lines are the steps: how much it changes each time.";
const factS = C => C.it.replace(/^./, m => m.toUpperCase());
/* why a name is right: the way, then the steps */
const whyNm = (C, D) => { const [d, t] = C.K || [Math.sign(C.m), 0]; return `${factS(C)} goes ${upR(d)}. Its steps ${stR(t)}${D ? `: ${listR(D)}` : ""}. So it is ${nmRB(d, t)}.`; };
const ptW = (C, o) => boardV(C, o.level, Object.assign({ key:C.fam }, o));

/* ---------- which way, and what the steps do (Sweet) ---------- */
function hcWay(level){
  const C = storyR(kindR("way" + level)), D = HC.difs(C.ys), [d, t] = C.K;
  return FORMQ(ptW(C, { level, cat:"hc-way", q:`${C.say} ${STEPW}`, why:() => whyNm(C, D) }), [
    rowKeep(`${factS(C)} goes`, d > 0 ? "u" : "d", [["u", "up", "Read the graph from left to right."], ["d", "down", "Read the graph from left to right."]]),
    rowKeep("Its steps", t > 0 ? "b" : "s", [["b", "get bigger", "Read the steps in order, from left to right."], ["s", "get smaller", "Read the steps in order, from left to right."], ["c", "stay the same", "Read the steps in order, from left to right."]])]);
}
/* ---------- the name: from the graph with its steps, or (from Medium) the graph alone ---------- */
function hcName(level){
  const K = kindR("nm" + level, true), con = K[1] === 0, C = con ? conR(c => Math.sign(c.m) === K[0]) : storyR(K), R = derR(C), D = R.D, [d, t] = K; if(con) C.K = K;
  const o = { cat:"hc-name", key:C.fam, q:`${C.say} How is ${C.it} changing?`, why:() => whyNm(C, D) }, mk = con ? boardC(C, level, true, o) : ptW(C, Object.assign({ level }, o));
  return FORMQ(mk, [rowWay(d, C.it), rowRate(d, t, C.it, D)]);
}
/* ---------- the name, from a table: work the steps out first ---------- */
function hcTab(level){
  const gap = level === "spicy" && Math.random() < .35, K = gap ? pick(CONK) : kindR("tb" + level, true), C = K[1] === 0 ? conR(c => Math.sign(c.m) === K[0]) : storyR(K), R = derR(C), [d, t] = K; let xs = R.xs, ys = R.ys; C.K = K;
  /* near miss: the values along the top aren't the same distance apart */
  if(gap){ const I = [0, 1, 2, 4, 6].filter(i => i < xs.length); xs = I.map(i => xs[i]); ys = I.map(i => ys[i]); const D = HC.difs(ys);
    return FORMQ({ cat:"hc-name", key:C.fam, q:`${inQR(tabR(C, xs, ys))}How is ${C.it} changing?`, why:() => `Look along the top first: ${xs.slice(0, 3).map(x => vs(x)).join(", ")}, and then ${xs.slice(3).map(x => vs(x)).join(", ")}. The later steps are for twice as long. ${cap(everyR(C))}, ${C.it} changes by the same amount: ${valR(C, Math.abs(r6(C.m * C.dx)))}. So it is ${nmRB(d, 0)}.` },
      [rowWay(d, C.it), rowKeep("at", "c", [["i", "an increasing rate", `The steps are ${listR(D)}. But look along the top: is every step for the same length of time?`], ["s", "a decreasing rate", `The steps are ${listR(D)}. But look along the top: is every step for the same length of time?`], ["c", "a constant rate", null]])]); }
  const D = HC.difs(ys), v = K[1] === 0 ? hcQ(tab1(C), { start:"draw", stop:"draw", only2:["draw", "step", "row", "name"] }) : hcQ(tab2(C), { start:"draw", stop:"draw", only2:["draw", "steps", "size", "name"] });
  return FORMQ(Object.assign(v, { after:true, view:"How Is It Changing?", cat:"hc-name", key:C.fam, same:false, q:`${C.say}${inQR(tabR(C, xs, ys))}How is ${C.it} changing?`, why:() => whyNm(C, D) }), [rowWay(d, C.it), rowRate(d, t, C.it, D)]);
}

/* ---------- a constant rate: how much, in which units, which way ---------- */
const uC = C => C.$ ? "dollars" : C.u === "%" ? "%" : C.u;
function hcRate(level){
  const li = LVN[level], sw = level === "sweet", C = conR((c, z) => z.fam !== "air" && (sw ? c.dx === 1 && isInt(c.m) : !/^pay/.test(z.fam) && (level === "mild" ? c.dx > 1 && isInt(c.m) || z.fam === "candle2" : level === "medium" ? !["fuel"].includes(z.fam) && c.dx > 1 : ["fuel", "bamboo", "candle2", "drain", "pump", "batt"].includes(z.fam)))), R = derR(C), a = Math.abs(C.m), st = Math.abs(r6(C.m * C.dx)), d = Math.sign(C.m), U = uC(C), one = C.x1, sayA = `${C.$ ? money(a) : vs(a, 3) + (C.u === "%" ? "%" : NBR + C.u)} every ${one}`;
  const F1 = F(a, { w:"co", neg:true, frac:false, al:"the size of the rate", slips:slipL(a, [C.dx === 1 ? null : [st, `That is how much it changes ${everyR(C)}, not every ${one}.`], C.c ? [C.c, `That is where it starts. How much does it change every ${one}?`] : null, R.ys[R.n] === 0 ? null : [Math.abs(R.ys[R.n]), `That is the last value. How much does it change every ${one}?`], [r6(st * C.dx), `Divide by ${vs(C.dx)}, not multiply.`], C.dx === 1 ? null : [r6(1 / a), `Divide the other way round: ${vs(st)} ÷ ${vs(C.dx)}.`]].filter(Boolean)), nudges:[{ x:-a, msg:"The minus sign says that it goes down. Type only the size of the rate here, and choose “decreasing” below." }] });
  const why = () => `${C.dx === 1 ? `Every ${one}, it goes ${upR(d)} by ${valR(C, a)}` : `${cap(everyR(C))}, it goes ${upR(d)} by ${valR(C, st)}, and ${NW(`${vs(st)} ÷ ${vs(C.dx)} = ${vs(a, 3)}`)}`}. ${factS(C)} is ${DNR[d]} at a constant rate of ${NW(sayA)}.`;
  const per = `${C.$ ? "dollars" : C.u === "%" ? "% of the charge" : C.u} every ${one}`, wr = `${C.xn} for every ${C.$ ? "dollar" : C.u === "%" ? "1%" : { cm:"centimetre", m:"metre", L:"litre", kL:"kilolitre", "°C":"degree", pages:"page" }[C.u] || C.u}`, ex = `${C.$ ? "dollars" : C.u === "%" ? "% of the charge" : C.u} in total`;
  const rows = [Object.assign({}, rowNum("The rate is", a, null), { field:Object.assign(F1, sw ? { unit:C.$ ? `dollars every ${one}` : `${C.u}${C.u === "%" ? "" : ""} every ${one}` } : {}) })];
  if(!sw) rows.push(rowPick("measured in", [[per], [wr, `That turns the rate upside down. ${factS(C)} is up the side, so its unit comes first.`], [ex, `A rate compares two amounts: how much for every ${one}.`]]));
  rows.push(rowWay(d, C.it));
  const n = Math.min(R.n, 4) + 1;
  return FORMQ(boardC(C, level, false, { cat:"hc-rate", key:C.fam, calc:true, only2:["draw", "step", "row", "rate"], q:`${C.say}${inQR(tabR(C, R.xs.slice(0, n), R.ys.slice(0, n)))}At what rate is ${C.it} changing?`, why }), rows);
}

/* ---------- steps in a table: fill them in ---------- */
function hcSteps(level){
  const K = kindR("st" + level), C = storyR(K, z => !["loan", "views"].includes(z.fam)), D = HC.difs(C.ys), n = Math.min(C.ys.length, 6), xs = C.ys.slice(0, n).map((_, i) => r6(i * C.dx)), ys = C.ys.slice(0, n), [d, t] = C.K, sw = level === "sweet", fields = [];
  const box = (ans, o) => { fields.push(F(ans, Object.assign({ w:"co", neg:true }, o))); return `@${fields.length - 1}@`; };
  /* Sweet: the steps. Mild: one step and one value are missing as well */
  const hideV = sw ? -1 : rnd(2, n - 2), stepB = i => { const a = Math.abs(D[i]); return box(a, { al:`the step from ${vs(xs[i])} to ${vs(xs[i + 1])}`, slips:slipL(a, [[ys[i + 1], "That is the value. The step is how much it changes from the one before."], [r6(ys[i] + ys[i + 1]), "Subtract: how far is it from one value to the next?"]]), nudges:[{ x:-a, msg:"Type how big the step is, without the minus sign." }] }); };
  const T = `<table class="tq bw stT"><tr><th>${cap(C.xn)}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${C.ax}</th>${ys.map((y, i) => `<td>${i === hideV ? box(y, { al:`the value at ${vs(xs[i])}`, slips:slipL(y, [[r6(ys[i - 1] - (ys[i] - ys[i - 1])), `${factS(C)} goes ${upR(d)}, so ${d > 0 ? "add" : "take away"} the step.`], [Math.abs(D[i - 1]), "That is the step. Use it to find the next value."]]) }) : vs(y)}</td>`).join("")}</tr><tr class="stR"><th>Step</th><td class="no"></td>${ys.slice(1).map((_, i) => `<td>${!sw && (i === hideV - 1 || i !== hideV && i % 2) ? vs(Math.abs(D[i])) : stepB(i)}</td>`).join("")}</tr></table>`;
  const it = NUMQ(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, view:"How Is It Changing?", only2:["draw", "steps", "size", "name"], cat:"hc-steps", key:C.fam, q:`${C.say} Fill in the table. A step is how much it changes from one value to the next.`, why:() => whyNm(C, D.slice(0, n - 1)) }), fields, T); it.wideTab = true; return it;
}

/* ---------- constant, or not? lists of numbers ---------- */
function hcConst(level){
  const mild = level !== "sweet", mk = { up:() => { const a = rnd(2, 9), s = pick([3, 4, 5, 6, 8]); return [0, 1, 2, 3, 4].map(i => a + s * i); }, dn:() => { const s = pick([3, 4, 5, 7]), a = s * 5 + rnd(0, 9); return [0, 1, 2, 3, 4].map(i => a - s * i); }, dbl:() => { const a = pick([2, 3, 5]); return [1, 2, 4, 8, 16].map(v => v * a); }, grow:() => { const a = rnd(1, 6), s = rnd(1, 3); let v = a; return [v].concat([1, 2, 3, 4].map(i => v += s * i)); }, slow:() => { const a = rnd(0, 9); let v = a; return [v].concat([12, 8, 4, 2].map(i => v += i)); }, half:() => { const a = pick([48, 80, 64]); return [1, 2, 4, 8, 16].map(i => a / i); }, drop:() => { let v = rnd(60, 80); return [v].concat([3, 6, 9, 12].map(i => v -= i)); } };
  const L = z => z.map(v => vs(v)).join(", "), a = o => Math.abs(o);
  if(!mild){ const rows = [[L(mk.up()), "c"], [L(mk.dn()), "c"], [L(mk.dbl()), "n"], [L(mk[pick(["slow", "half"])]()), "n"]]; return SORTQ({ cat:"hc-sort", key:"con", q:"These were measured once a minute. Is each one changing at a constant rate?", why:() => "A constant rate means that every step is the same. Find the steps between the numbers. Going down by the same amount each time is a constant rate too.", nudge:"Find the step from each number to the next." }, rows, [["c", "constant"], ["n", "not constant"]]); }
  const rows = [[L(mk[pick(["up", "dn"])]()), "c"], [L(mk.grow()), "i"], [L(mk.drop()), "i"], [L(mk.slow()), "s"], [L(mk.half()), "s"]].slice(0, 5); return SORTQ({ cat:"hc-sort", key:"con", q:"These were measured once a minute. What is the rate of change of each one?", why:() => "Look at how big the steps are, not at which way the numbers go. Steps that get bigger are an increasing rate, even when the numbers go down.", nudge:"Find the steps first. Are they getting bigger, or smaller?" }, rows, [["i", "increasing"], ["s", "decreasing"], ["c", "constant"]]);
}

/* ---------- which graph shows the story? ---------- */
function hcGraph(level){
  const con = Math.random() < .25, K = con ? pick(CONK) : kindR("gr" + level), C = con ? conR(c => Math.sign(c.m) === K[0]) : storyR(K, z => !z.tool || !["loan"].includes(z.fam)); C.K = K;
  const W = con ? [[K[0], 1], [K[0], -1], [-K[0], 0]] : [[K[0], -K[1]], [-K[0], K[1]], Math.random() < .5 ? [K[0], 0] : [-K[0], -K[1]]], sayD = con ? "" : C.tl || ["ramp", "rocket", "typing", "brake", "pie", "widen"].includes(C.fam) ? level === "sweet" ? ` ${factS(C)} goes ${upR(K[0])}, and its steps ${stR(K[1])}.` : ` ${factS(C)} is ${nmRB(...K)}.` : "";
  const v = con ? hcQ(tab1(C), { start:"draw", stop:"draw", only2:["draw", "step", "name"] }) : hcQ(tab2(C), { start:"draw", stop:"draw", only2:["draw", "steps", "name"] });
  return MC(Object.assign(v, { after:true, view:"How Is It Changing?", cat:"hc-graph", key:C.fam, gph:true, q:`${C.say}${sayD} Which graph could show ${C.it}?`, opts:[mgR(K)].concat(W.map(mgR)), whys:[null].concat(W.map(k => whyK(k, K, C.it))), why:() => whyNm(C) }));
}
/* ---------- what does the name mean? ---------- */
function hcMean(level){
  const C = storyR(kindR("mn" + level), z => { const c = z.tool ? z.mk() : 1; return c === 1 || !!c.mean; }), D = HC.difs(C.ys), [d, t] = C.K, M4 = d < 0 && t < 0 || d > 0 && t < 0 ? null : null;
  return MC(ptW(C, { level, cat:"hc-mean", q:`${C.say} ${factS(C)} is ${nmRB(d, t)}. What does that mean?`, opts:[C.mean[0], C.mean[1], C.mean[2]], whys:[null, `The steps ${stR(t)}: ${listR(D)}.`, d > 0 ? t < 0 ? `“A decreasing rate” is about the steps. ${factS(C)} still goes up, by less each time.` : `The steps ${stR(t)}: ${listR(D)}.` : `The first word says which way it goes: ${DNR[d]}.`], why:() => `“${cap(DNR[d])}”: ${C.it} goes ${upR(d)}. “At ${RNR[t]}”: its steps ${stR(t)}.` }));
}

/* ---------- where does it change fastest? ---------- */
/* S: an S-shaped story, or a curve that only bends one way; four places on it */
function hcFast(level){
  const C = level === "sweet" ? storyR(kindR("fs")) : pick([HC.VAR.find(z => z.id === "sun"), HC.VAR.find(z => z.id === "tide"), null]) || storyR(kindR("fs" + level)), R = derR(C), n = R.n, f = R.f, X = R.X, S = C.part, e = X * .015, sl = x => Math.abs(f(Math.min(x + e, X)) - f(Math.max(x - e, 0)));
  const at = S ? C.id === "sun" ? [.1, .5, .8, .97] : [.07, .5, .78, .97] : [.05, .36, .68, .95], xs = at.map(q => q * X), sp = xs.map(sl), best = sp.indexOf(Math.max(...sp)), hi = xs.map(f).indexOf(Math.max(...xs.map(f))), lt = i => "ABCD"[i];
  const [Yt, yg] = topR(Math.max(...R.ys) * 1.06, 8), pl = plR(C, R, { win:[0, X, 0, Yt], yg, xt:C.xt || cap(C.xn) }), LB = c => ({ raw:g => xs.map((x, i) => { const up = i && f(x) > f(xs[Math.max(0, i - 1)]) ? 1 : 0, r = i === best && c; return `<circle cx="${f1q(g.X(x))}" cy="${f1q(g.Y(f(x)))}" r="6" fill="${r ? GRNR : INKR}" stroke="#fff" stroke-width="2"/><text x="${f1q(g.X(x) + (R.d > 0 ? -11 : 11))}" y="${f1q(g.Y(f(x)) - 9)}" font-size="19" font-weight="800" text-anchor="${R.d > 0 ? "end" : "start"}" class="halo ui" fill="${r ? GRNR : INKR}">${lt(i)}</text>`; }).join("") });
  const pic = c => gridF(Object.assign({ aria:"The graph of the story, with four places marked A, B, C and D" }, pl), [early(level) || c ? stepsR(R.xs, R.ys, "at") : null, { fn:f, from:0, to:X, c:TEA, sw:3.2 }, LB(c)].filter(Boolean));
  const low = sp.indexOf(Math.min(...sp));
  return withS(MC({ cat:"hc-fast", key:"f" + C.id, row:true, keep:true, q:`${C.say} Where is ${C.id === "sun" ? "the height" : C.it} changing fastest?`, pic:pic(false), pic2:() => pic(true), opts:["A", "B", "C", "D"], right:best, whys:xs.map((x, i) => i === best ? null : i === hi && R.d > 0 ? `That is where the graph is highest. Look for where it is steepest.` : i === hi ? `That is where ${C.it} is biggest. But the graph isn’t steepest there.` : i === low ? "The graph is flattest there, so the steps are smallest." : "The graph is steeper somewhere else."), why:() => `Fastest means steepest: the steps are biggest near ${lt(best)}. How high the graph is doesn’t matter.` }), { lowI:low });
}

/* ---------- trips ---------- */
const S3 = (R, o) => Object.assign({ eng:null, mq:null, pic:tripPic(R, false, { steps:o.steps }), pic2:() => tripPic(R, true, { steps:true }) }, o);
const sayP = p => p.k === "stop" ? `Part ${p.n} is flat: the distance doesn’t change` : p.k === "steady" ? `Part ${p.n} is a straight line, so the speed is steady` : `Part ${p.n} is a curve that gets ${p.k === "faster" ? "steeper" : "flatter"}`;
function hcTrip(level){
  const li = LVN[level], R = tripR(li), C = R.C, W = R.P.map(p => p.k), sp = { faster:"f", steady:"s", slower:"d", stop:"w" };
  return SORTQ(S3(R, { steps:early(level), keep:true, cat:"hc-trip", key:C.sh.join(""), q:`The graph shows a trip. What is ${C.who.replace(/^A /, "the ")} doing in each part?`, nudge:"Straight, or curved? Then: does it get steeper, or flatter?", why:() => "Straight is a steady speed. A curve that gets steeper is speeding up, and one that gets flatter is slowing down. Flat is not moving." }), R.P.map(p => [`Part ${p.n}`, sp[p.k]]), [["f", "speeding up"], ["s", "steady speed"], ["d", "slowing down"], ["w", "not moving"]]);
}
/* the sentence for a part */
function sentT(R, i){
  const p = R.P[i], C = R.C, he = C.he, He = cap(he), h = C.from, v = C.ped, first = i === 0, last = i === R.P.length - 1, z = C.sh[i][0], nxt = R.P[i + 1], away = p.dir > 0, ends = !nxt || nxt.k === "stop", V = C.verb;
  if(p.k === "stop") return `${He} stops for a while.`;
  if(z === "D") return `${He} slows down, but ${he} doesn’t stop.`;
  if(z === "o") return `${He} goes on at a slower, steady speed.`;
  if(p.k === "faster") return `${first ? `${He} sets off` : `${He} starts moving again`}${away ? `, away from ${h}` : v ? `, back towards ${h}` : ""}, and gets faster and faster.`;
  if(p.k === "steady") return `${He} ${V} ${away ? `away from ${h}` : `towards ${h}`} at a steady speed.`;
  return away ? `${He} slows down${ends ? " and stops" : ""}, still going away from ${h}.` : `${He} slows down${ends ? " and stops" : ""} as ${he} comes towards ${h}.`;
}
const missT = R => (a, z) => { const p = R.P[a]; return z.hill ? "The graph isn’t a picture of the road. It shows how far away " + R.C.he + " is." : `${sayP(p)}${p.k === "stop" ? "" : p.dir > 0 ? `. It goes up, so ${R.C.he} is getting further from ${R.C.from}` : `. It goes down, so ${R.C.he} is coming back towards ${R.C.from}`}.`; };
function hcStory(level){
  const li = LVN[level], R = tripR(li), C = R.C, L = R.P.map((p, i) => ({ h:sentT(R, i), k:kpR(p) })), He = cap(C.he), more = li < 2 ? [] : [{ h:C.ped ? `${He} ${C.verb} up a steep hill.` : `${He} ${C.verb} up a steep hill.`, hill:true }];
  return ORDQ(S3(R, { steps:early(level), cat:"hc-story", key:"o" + C.sh.join(""), q:`This is a trip. Put its story in order: what happens in part A, then in part B, and so on?${li < 2 ? "" : " One sentence doesn’t belong."}`, why:() => `Read one part at a time. Does it go up (away), down (coming back) or stay flat? Is it straight, or does it bend?` }), L, more, { miss:missT(R) });
}

/* ---------- 10 km/h more: inverse variation changes by less and less ---------- */
const DRV = [[10, 20], [20, 30], [30, 40], [30, 50], [40, 60], [50, 60], [50, 100], [60, 100], [60, 120], [20, 40]], INVS = [
  { id:"drive", k:600, say:"A trip is 10 km long.", x:v => `${v} km/h`, X:"Speed (km/h)", Y:"Time (min)", u:"min", it:"the time", more:"10 km/h more", pairs:[[[10, 20], [50, 60]], [[20, 30], [50, 60]], [[10, 20], [30, 40]], [[20, 30], [30, 40]]], win:[0, 120, 0, 60], xg:10, yg:10, how:([a, b]) => `From ${a} km/h to ${b} km/h` },
  { id:"bill", k:60, say:"Some friends share a $60 bill equally.", x:v => plur(v, "person", "people"), X:"Number of people", Y:"Each pays ($)", $:true, it:"what each person pays", more:"1 more person", pairs:[[[2, 3], [5, 6]], [[2, 3], [4, 5]], [[3, 4], [5, 6]], [[1, 2], [4, 5]]], win:[0, 12, 0, 60], xg:1, yg:10, how:([a, b]) => `From ${a} ${a === 1 ? "person" : "people"} to ${b}` },
  { id:"hall", k:240, say:"Volunteers put out 240 chairs. They share the work equally.", x:v => plur(v, "volunteer", "volunteers"), X:"Number of volunteers", Y:"Chairs each", u:"chairs", it:"the number of chairs each", more:"1 more volunteer", pairs:[[[2, 3], [5, 6]], [[3, 4], [5, 6]], [[2, 3], [4, 5]], [[1, 2], [4, 5]]], win:[0, 12, 0, 240], xg:1, yg:40, how:([a, b]) => `From ${a} ${a === 1 ? "volunteer" : "volunteers"} to ${b}` }
];
function hcTen(level){
  const Z = pick(level === "mild" ? INVS.slice(0, 2) : INVS), P = pick(Z.pairs), f = x => Z.k / x, s = P.map(([a, b]) => r6(f(a) - f(b))), m = v => Z.$ ? money(v) : `${vs(v)}${NBR}${Z.u}`, g = early(level);
  const pl = { win:Z.win, xg:Z.xg, yg:Z.yg, sq:Z.xg === 10 ? 34 : 34, sqy:34, fs:12.5, xt:Z.X, yt:Z.Y, yf:Z.$ ? money : null, xe:Z.xg === 10 ? 2 : 1 }, bars = () => ({ raw:gg => P.map(([a, b]) => `<path d="M${f1q(gg.X(a))} ${f1q(gg.Y(f(a)))}H${f1q(gg.X(b))}" stroke="${ORA}" stroke-width="1.8" stroke-dasharray="4 4" fill="none"/><path d="M${f1q(gg.X(b))} ${f1q(gg.Y(f(a)))}V${f1q(gg.Y(f(b)))}" stroke="${ORA}" stroke-width="4.6" fill="none"/>`).join("") }), pic = b => gridF(Object.assign({ aria:`The graph of an inverse variation: ${Z.Y} against ${Z.X}` }, pl), [{ fn:f, from:Z.k / Z.win[3], to:Z.win[1], c:"#0369a1", sw:3.2 }, b ? bars() : null, { dots:P.flat().map(x => [x, f(x)]), c:"#0369a1", r:4.6 }].filter(Boolean));
  const fld = i => rowNum(`${Z.how(P[i])} ${Z.id === "hall" ? "is" : "saves"}`, s[i], { w:"co", unit:Z.$ ? null : Z.id === "hall" ? "fewer chairs each" : Z.u, post:"", slips:slipL(s[i], [[f(P[i][1]), `That is the new amount. How much less is it than ${m(f(P[i][0]))}?`], [f(P[i][0]), `That is the amount before. How much less is it after?`], [P[i][1] - P[i][0], `That is how far it goes along the bottom. Find the change up the side.`]]) }, Z.$ ? { pre:() => "$" } : {});
  const o = Object.assign(Z.id === "hall" ? { mq:null } : hcQ({ tab:4, kind:"q", id:Z.id, lvl:"b" }, { start:"one", stop:"one", after:true, same:false, only2:["one", "pairA", "pairB", "row", "name", "why"] }), { view:"How Is It Changing?", cat:"hc-ten", key:Z.id, calc:true, pic:level === "spicy" ? "" : pic(g), pic2:level === "spicy" ? null : () => pic(true), q:`${Z.say}${level === "spicy" ? Z.id === "drive" ? " At 10 km/h it takes 60 minutes. The time varies inversely as the speed." : "" : ` The graph shows ${Z.it}.`} Is ${Z.more} always worth the same?`, why:() => `${m(f(P[0][0]))} to ${m(f(P[0][1]))} is ${m(s[0])}. ${m(f(P[1][0]))} to ${m(f(P[1][1]))} is only ${m(s[1])}. This is an inverse variation: ${Z.it} is ${nmRB(-1, -1)}, so the same change along the bottom matters less and less.` });
  return FORMQ(o, [fld(0), fld(1), rowRate(-1, -1, Z.it, null, `So ${Z.it} is decreasing at`)]);
}

/* ---------- direct and inverse variation: the rate of change of each ---------- */
function hcVs(level){
  const k = pick([12, 24, 36, 60]), m = pick([2, 3, 4, 5]), xs = [1, 2, 3, 4], D = xs.map(x => m * x), I = xs.map(x => k / x), T = tabQ([[X_].concat(xs.map(x => vs(x))), [vrH(DIRV(m))].concat(D.map(v => vs(v))), [vrH(INVV(k))].concat(I.map(v => vs(v)))]), dI = HC.difs(I);
  return FORMQ({ cat:"hc-vs", key:"vs", q:`One of these is a direct variation, and one is an inverse variation. How does each one change as ${X_} goes up by 1?`, pic:T, why:() => `Direct: ${m}, ${m}, ${m}, always the same step up. Inverse: ${listR(dI)}, a smaller step down each time. That is true for every direct variation and every inverse variation where ${K_} is positive.` }, [
    rowKeep(`${vrH(DIRV(m))} is`, "a", [["a", "increasing at a constant rate"], ["b", "increasing at an increasing rate", `The values get bigger, but the step is ${m} every time.`], ["c", "decreasing at a decreasing rate", "Read its row from left to right: it goes up."]]),
    rowKeep(`${vrH(INVV(k))} is`, "c", [["a", "decreasing at a constant rate", `Its steps are ${listR(dI)}. They aren’t the same.`], ["b", "decreasing at an increasing rate", `Its steps are ${listR(dI)}. They get smaller.`], ["c", "decreasing at a decreasing rate"]])]);
}

/* ---------- which number could come next? ---------- */
function hcNext(level){
  const C = storyR(kindR("nx" + level), z => ["tea", "cold", "typing", "widen", "pie", "charge", "pages", "savemore", "cliff", "ramp", "car", "germs", "lolly"].includes(z.fam)), n = Math.min(4, C.ys.length - 2), ys = C.ys.slice(0, n + 1), D = HC.difs(ys), [d, t] = C.K, last = Math.abs(D[n - 1]), a = Math.abs(D[0]), g = Math.max(1, Math.round(Math.abs(Math.abs(D[n - 1]) - Math.abs(D[n - 2])))), y = ys[n];
  const ok = r6(y + d * Math.max(t > 0 ? last + g : last - g > .4 ? last - g : last * .5, .5)), same = r6(y + d * last), wr = r6(y + d * (t > 0 ? Math.max(last - g * 1, last / 2) : last + 2 * g)), op = r6(y - d * Math.max(last * .8, 1)), rn = v => isInt(ys[0]) && isInt(D[0]) ? Math.round(v) : r6(Math.round(v * 10) / 10), O = [ok, same, wr, op].map(rn); if(new Set(O).size < 4 || O.some(v => v < 0 || C.u === "%" && v > 100)) return null; const stp = v => Math.abs(r6(v - y)); if((t > 0 ? stp(O[0]) <= last : stp(O[0]) >= last) || (t > 0 ? stp(O[2]) >= last : stp(O[2]) <= last)) return null;
  const xs = ys.map((_, i) => r6(i * C.dx)), T = `<table class="tq"><tr><th>${cap(C.xn)}</th>${xs.concat(r6((n + 1) * C.dx)).map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${C.ax}</th>${ys.map(v => `<td>${vs(v)}</td>`).join("")}<td class="ask">?</td></tr></table>`, U = v => valR(C, v);
  return MC(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, same:false, only2:["draw", "steps", "size", "name"], view:"How Is It Changing?", cat:"hc-next", key:C.fam, row:true, q:`${factS(C)} is ${nmRB(d, t)}.${inQR(T)}Which number could come next?`, opts:O.map(U), whys:[null, `That is a step of ${vs(stp(O[1]))}, the same as the one before. The steps ${stR(t)}.`, `That is a step of ${vs(stp(O[2]))}, and the one before was ${vs(last)}. The steps should ${stR(t)}.`, `It goes the wrong way. ${factS(C)} is ${DNR[d]}.`], why:() => `The steps so far are ${listR(D)}. The next one has to be ${t > 0 ? "bigger" : "smaller"} than ${vs(last)}, going ${upR(d)}. ${U(O[0])} is a step of ${vs(stp(O[0]))}.` }));
}

/* ---------- a graph in two parts ---------- */
const nmOpt = (k, a) => [k.join("/"), cap(nmR(...k)), sameK(k, a) ? null : k[0] !== a[0] ? `It goes ${upR(a[0])} in that part.` : `In that part it gets ${a[1] > 0 ? "steeper" : a[1] < 0 ? "flatter" : "neither steeper nor flatter"}.`];
function rowNm(lab, a, o3){ const L = o3 || [a, [a[0], -a[1] || 1], [-a[0], a[1]]], S = L.slice().sort((x, y) => y[0] - x[0] || y[1] - x[1]); return rowKeep(lab, a.join("/"), S.map(k => nmOpt(k, a))); }
function hcTwo(level){
  const jar = Math.random() < .55;
  if(!jar){ const C = pick(["sun", "tide", "hit"].map(id => HC.VAR.find(z => z.id === id))), k = C.part.k; return FORMQ(hcQ({ tab:2, kind:"q", id:C.id, lvl:"c" }, { start:"draw", stop:"steps", view:"How Is It Changing?", only2:["draw", "steps", "nameA", "nameB", "when"], cat:"hc-two", key:C.id, pic:ePic("hc", { tab:2, kind:"q", id:C.id, lvl:"c" }, "draw", { aria:"The graph of the story, in two parts" }), q:`${C.say} The graph has two parts, and the second starts after ${xwR({ x1:C.x1, xn:C.xn }, C.part.at)}.`, why:() => `First ${C.it} is ${nmRB(...k[0])}. Then it is ${nmRB(...k[1])}.` }), [rowNm("In the first part it is", k[0]), rowNm("In the second part it is", k[1])]); }
  const id = pick(["bottle", "round", "waist"]), J = JARS[id], f = fillR(id), k = J.k, tn = turnJ(id), pl = { win:[0, 10, 0, 10], xg:1, yg:1, sq:28, sqy:22, fs:12, xf:() => "", yf:() => "", xt:"Time", yt:"Depth of the water", aria:"The depth of the water against time" }, sp = level === "spicy", ln = c => [{ raw:g => `<path d="M${f1q(g.X(tn * 10))} ${f1q(g.Y(0))}V${f1q(g.Y(10))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5"/>` }, c ? stepsR([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => f(x / 10) * 9.4), "at") : null, { fn:x => f(x / 10) * 9.4, from:0, to:10, c:TEA, sw:3.2 }].filter(Boolean), pic = c => `<div class="jarG">${jarS(id)}${sp && !c ? "" : gridF(pl, ln(c))}</div>`;
  return FORMQ({ cat:"hc-two", key:id, q:`A steady tap fills ${J.nm}. ${sp ? "Think about the depth of the water, from empty to full." : "The graph shows the depth of the water."}`, pic:pic(false), pic2:() => pic(true), why:() => `${{ bottle:"The sides are straight at first, so the depth goes up by the same amount each time. In the neck there is less space, so it goes up faster and faster.", round:"It gets wider up to the middle, so the depth goes up more and more slowly. Then it gets narrower, so the depth goes up faster and faster.", waist:"It gets narrower up to the middle, so the depth goes up faster and faster. Then it gets wider, so the depth goes up more and more slowly." }[id]}` },
    [[0, "At first the depth is"], [1, "Then the depth is"]].map(([i, l]) => rowNm(l, k[i], [[1, 1], [1, 0], [1, -1]])));
}
/* ---------- the same story, told the other way ---------- */
const OPPS = { tower:["how far it has fallen", "The distance fallen"], cliff:["how far it has fallen", "The distance fallen"], loan:["how much they have paid off", "What they have paid off"], lolly:["how many lollies have been eaten", "The number eaten"], pages:["how many pages she has read", "The number of pages read"], tank:["how much the depth has dropped", "The drop"], med:["how much of the medicine has been used up", "The amount used up"] };
function hcOpp(level){
  const C = storyR(pick([[-1, 1], [-1, -1]]), z => !!OPPS[z.fam]), [q, W] = OPPS[C.fam], D = HC.difs(C.ys), [, t] = C.K, O = C.ys.map(y => r6(C.ys[0] - y)), DO = HC.difs(O), xs = C.ys.map((_, i) => r6(i * C.dx)), T = tabQ([[cap(C.xn)].concat(xs.map(x => vs(x))), [C.ax].concat(C.ys.map(y => vs(y)))]);
  return FORMQ(hcQ(tab2(C), { start:"draw", stop:"draw", after:true, same:false, only2:["draw", "steps", "name"], view:"How Is It Changing?", cat:"hc-opp", key:C.fam, q:`${C.say}${inQR(T)}${factS(C)} is ${nmRB(-1, t)}. Now think about ${q}. How does that change?`, why:() => `${W}: ${O.map(v => vs(v)).join(", ")}. That goes up, by ${listR(DO)}. The steps are the same size as before, so the rate is the same. Only the way it goes is different: it is ${nmRB(1, t)}.` }), [
    rowKeep(`${W} is`, "u", [["u", "increasing", null], ["d", "decreasing", `It starts at 0, and it gets bigger as time goes on.`]]), rowRate(1, t, W.toLowerCase(), DO)]);
}

/* ---------- what went wrong? ---------- */
/* what somebody said, inside the box of a mistake */
const SAYM = (who, t) => `<span class="sayM"><b>${who}:</b> ${t}</span>`;
function hcMis(level){
  const w = pick(PEOPLE), t = pick({ sweet:["flat", "line"], mild:["high", "units", "flat"], medium:["down", "slow", "high"], spicy:["down", "slow", "both"] }[level]);
  if(t === "flat"){ const R = tripR(Math.max(1, LVN[level])), i = R.P.findIndex(p => p.k === "stop"), p = R.P[i], C = R.C; if(i < 0) return null; return MISV("hc-mis", "flat", "The graph shows a trip.", [SAYM(w, `“Part ${p.n} is a straight line, so ${C.who.replace(/^A /, "the ")} is going at a steady speed.”`)], "In a flat part the distance doesn’t change, so there is no movement", [["A straight line means getting faster", "Getting faster makes a curve that gets steeper."], [`Part ${p.n} shows a flat road`, "The graph isn’t a picture of the road. It shows the distance."], ["Nothing went wrong", "How far does it go in that part?"]], () => `A steady speed is a straight line that slopes. In part ${p.n} the distance stays at ${NW(`${vs(p.d0)} m`)}, so ${C.he} isn’t moving.`, { pic:tripPic(R, false), pic2:() => tripPic(R, true) }); }
  if(t === "line"){ const C = conR(c => isInt(c.m) && c.dx === 1), R = derR(C); return MISV("hc-mis", "line", C.say, [SAYM(w, `“It is a constant rate, so ${C.it} stays the same.”`)], `The rate stays the same, but ${C.it} changes by that much every ${C.x1}`, [[`It isn’t a constant rate`, `Every step is ${valR(C, Math.abs(C.m))}. That is a constant rate.`], ["A constant rate means that it goes up", `It can go up or down. What matters is that the steps are the same.`], ["Nothing went wrong", `${factS(C)} goes from ${valR(C, R.ys[0])} to ${valR(C, R.ys[1])} in the first ${C.x1}.`]], () => `A constant rate means the same change every time: here ${valR(C, Math.abs(C.m))} every ${C.x1}.`, { pic:picR(C, "at") }); }
  if(t === "units"){ const C = conR(c => c.dx === 2 && isInt(c.m)), st = Math.abs(C.m * C.dx), U = valR(C, st); return MISV("hc-mis", "units", C.say, [SAYM(w, `“${factS(C)} changes at a rate of ${U} every ${C.x1}.”`)], `That is the change for 2 ${C.xn}. For 1 ${C.x1} it is half as much`, [[`It should be ${C.xn} for every ${C.$ ? "dollar" : "1 " + C.u}`, `The question is how much it changes every ${C.x1}.`], ["The rate isn’t constant", "Every step on the graph is the same."], ["Nothing went wrong", `Look along the bottom: how many ${C.xn} is one step?`]], () => `One step on the graph is 2 ${C.xn}: ${U}. So it is ${NW(`${vs(st)} ÷ 2 = ${vs(Math.abs(C.m))}`)}, or ${valR(C, Math.abs(C.m))} every ${C.x1}.`, { pic:picR(C, "at") }); }
  if(t === "high"){ const C = pick(["sun", "tide"].map(id => HC.VAR.find(z => z.id === id))), sun = C.id === "sun", R = derR(C); return MISV("hc-mis", "high" + C.id, C.say, [SAYM(w, sun ? "“It is growing fastest at the end, because that is where the graph is highest.”" : "“The water is rising fastest at high tide, because that is where the graph is highest.”")], sun ? "Highest is tallest. Fastest is where the graph is steepest, in the middle" : "Highest is deepest. Fastest is where the graph is steepest, in the middle", [[sun ? "It grows fastest at the start, where the graph is lowest" : "It rises fastest at the start, where the graph is lowest", "The first step is small. Look for the biggest step."], [sun ? "It grows at the same rate all the time" : "It rises at the same rate all the time", "Then the graph would be a straight line."], ["Nothing went wrong", "How big are the steps near the end?"]], () => `The steps are ${listR(HC.difs(C.ys))}. The biggest ones are in the middle, where the graph is steepest.`, { pic:picR(C, early(level) ? "at" : null), pic2:() => picR(C, "at") }); }
  if(t === "down"){ const C = storyR([-1, 1]), D = HC.difs(C.ys); return MISV("hc-mis", "down" + C.fam, `${C.say} ${factS(C)} is measured: ${NW(C.ys.slice(0, 5).map(v => vs(v)).join(", "))}${C.ys.length > 5 ? " …" : ""}`, [SAYM(w, "“The numbers go down, so it is decreasing at a decreasing rate.”")], "The numbers go down, but the steps get bigger: it is an increasing rate", [["It should be increasing at a decreasing rate", `${factS(C)} goes down, so “decreasing” comes first.`], ["The numbers go down, so there isn’t a rate", "A rate can go with something that goes down."], ["Nothing went wrong", `Work out the steps: ${NW(`${vs(C.ys[0])} − ${vs(C.ys[1])}`)}, then ${NW(`${vs(C.ys[1])} − ${vs(C.ys[2])}`)}.`]], () => `The steps are ${listR(D)}. ${factS(C)} is ${nmRB(-1, 1)}. The first word is about ${C.it}, and the second is about its steps.`); }
  if(t === "slow"){ const C = storyR([1, -1]), D = HC.difs(C.ys), y = C.ys; return MISV("hc-mis", "slow" + C.fam, `${C.say} ${factS(C)} is increasing at a decreasing rate.`, [SAYM(w, `“The rate is decreasing, so ${C.it} is getting smaller.”`)], `${factS(C)} still goes up. It goes up by less each time`, [["It should say “an increasing rate”, because the numbers go up", `The steps are ${listR(D)}. They get smaller.`], ["It isn’t changing any more", `It still goes up, from ${valR(C, y[y.length - 2])} to ${valR(C, y[y.length - 1])}.`], ["Nothing went wrong", `The values are ${NW(y.slice(0, 4).map(v => vs(v)).join(", "))} …`]], () => `The steps are ${listR(D)}. They get smaller, but every one of them is a step up.`); }
  /* both: a straight line isn't an increasing rate, even when it is steep */
  const C = conR(c => c.m > 0 && isInt(c.m)), R = derR(C); return MISV("hc-mis", "both", C.say, [SAYM(w, `“The graph goes up steeply, so ${C.it} is increasing at an increasing rate.”`)], "It is steep all the way, but it never gets steeper, so the rate is constant", [["It should be “increasing at a decreasing rate”", "Then the graph would get flatter."], ["A steep graph can’t have a rate", "Every graph like this has a rate: how much for every 1 along the bottom."], ["Nothing went wrong", `The steps are ${listR(R.D.slice(0, 4))}. Do they get bigger?`]], () => `The steps are ${listR(R.D.slice(0, 4))}: always the same. Steep means a big rate. Getting steeper means an increasing rate.`, { pic:picR(C, null), pic2:() => picR(C, "at") });
}
/* =====================================================================
   DRAW THE CHANGE — from words to a graph. The plan is the same every
   time: where does it start, which way does it go, and where is it
   steepest? The heights and the numbers don't matter, only the shape.
   ===================================================================== */
/* one part. s what is going on · p what happens, in plain words · it what the graph shows · K · st where it may start [from, to, words], c its class: 0 at 0, 1 a little above, 2 near the top · en where it has to end */
const TOPS = w => [.35, 1, `near the top: ${w}`], ZERO = w => [0, .1, `at 0: ${w}`], LOWS = w => [.05, .75, `above 0: ${w}`];
const DST = [
  { id:"soup", K:[-1, -1], c:2, s:"A bowl of hot soup is left on the bench.", p:"It cools quickly at first, and then more and more slowly.", it:"the temperature of the soup", ax:"Temperature", st:TOPS("the soup is hot"), v:[.92, .3] },
  { id:"matt", K:[-1, -1], c:2, s:"A blow-up mattress is full of air, and the plug is pulled out.", p:"The air rushes out at first, and then it comes out more and more slowly.", it:"the air in the mattress", ax:"Air in the mattress", st:TOPS("the mattress is full"), v:[.94, .08] },
  { id:"ice", K:[-1, -1], c:2, s:"Some ice is put in a drink.", p:"It melts quickly at first, and then more and more slowly.", it:"the mass of the ice", ax:"Mass of the ice", st:TOPS("the ice hasn’t melted yet"), v:[.9, .1] },
  { id:"med", K:[-1, -1], c:2, s:"A patient is given some medicine.", p:"Every hour, half of what is left in the body is used up.", it:"the medicine left in the body", ax:"Medicine left", st:TOPS("none of it has been used up yet"), v:[.92, .1] },
  { id:"bridge", K:[-1, 1], c:2, s:"A stone is dropped from a bridge.", p:"It falls faster and faster until it hits the water.", it:"its height above the river", ax:"Height above the river", st:TOPS("the stone is up on the bridge"), en:[0, .1, "It has to end at 0: the stone hits the water."], until:"until it hits the water", v:[.92, 0] },
  { id:"book", K:[-1, 1], c:2, s:"Ella starts to read a long book.", p:"She reads a few pages on the first day, and more pages every day after that, until she finishes it.", it:"the number of pages left", ax:"Pages left", st:TOPS("she hasn’t read any pages yet"), en:[0, .1, "It has to end at 0: she finishes the book."], until:"until she finishes it", v:[.92, 0] },
  { id:"skate", K:[1, 1], c:0, s:"A skater starts from rest at the top of a ramp.", p:"She rolls faster and faster.", it:"the distance she has gone", ax:"Distance gone", st:ZERO("she hasn’t gone anywhere yet"), v:[0, .92] },
  { id:"secret", K:[1, 1], c:1, s:"A few people know a secret.", p:"Every hour, more people hear it than in the hour before.", it:"the number of people who know it", ax:"People who know it", st:[.02, .5, "a little above 0: a few people know it already"], v:[.18, .94] },
  { id:"germ", K:[1, 1], c:1, s:"There are a few bacteria in a dish.", p:"The number doubles every hour.", it:"the number of bacteria", ax:"Number of bacteria", st:[.02, .5, "a little above 0: there are a few already"], v:[.18, .94] },
  { id:"song", K:[1, -1], c:0, s:"Lily starts to learn the words of a new song.", p:"She learns a lot in the first hour, and less every hour after that.", it:"the number of words she knows", ax:"Words she knows", st:ZERO("she doesn’t know any words yet"), v:[0, .9] },
  { id:"brake", K:[1, -1], c:0, s:"A driver brakes, and the car comes to a stop.", p:"It goes a long way in the first second, and less far every second after that.", it:"the distance it goes while stopping", ax:"Distance", st:ZERO("it has only just started to brake"), v:[0, .88] },
  { id:"vase", K:[1, -1], c:1, s:"A vase already has some water in it. A steady tap fills it.", p:"The vase gets wider and wider towards the top.", it:"the depth of the water", ax:"Depth of the water", st:LOWS("there is already some water"), v:[.22, .9] },
  { id:"batt", K:[1, -1], c:0, s:"A phone is completely flat, and it is plugged in.", p:"It charges quickly at first, and then more and more slowly.", it:"its charge", ax:"Charge", st:ZERO("the phone is flat"), v:[0, .94] },
  { id:"pool", K:[1, 0], c:0, s:"A pump starts to fill an empty pool.", p:"The pump never speeds up or slows down.", it:"the water in the pool", ax:"Water in the pool", st:ZERO("the pool is empty"), v:[0, .88] },
  { id:"save", K:[1, 0], c:1, s:"Ruby already has some money in the bank.", p:"She puts in the same amount every week.", it:"the money in the bank", ax:"Money in the bank", st:LOWS("she already has some money"), v:[.25, .9] },
  { id:"candle", K:[-1, 0], c:2, s:"A tall candle is lit.", p:"It burns down by the same amount every hour.", it:"the height of the candle", ax:"Height of the candle", st:TOPS("it has only just been lit"), v:[.9, .2] },
  { id:"plane", K:[-1, 0], c:2, s:"A plane is coming in to land.", p:"It comes down by the same amount every minute until it lands.", it:"its height above the ground", ax:"Height above the ground", st:TOPS("the plane is still in the air"), en:[0, .1, "It has to end at 0: the plane lands."], until:"until it lands", v:[.92, 0] }
];
const VBR = { 1:"increases", "-1":"decreases" }, vbN = (k, bold) => k[0] === 0 ? "<b>stays the same</b>" : `<b>${VBR[k[0]]} at ${RNR[k[1]]}</b>`;
const seenD = []; const dstR = (K, ok) => { const L = DST.filter(z => (!K || sameK(z.K, K)) && (!ok || ok(z))), F1 = L.filter(z => !seenD.includes(z.id)), z = pick(F1.length ? F1 : L.length ? L : DST); seenD.push(z.id); if(seenD.length > 9) seenD.shift(); return z; };
const kindD5 = key => turnR(key, KINDS.concat(KINDS, [pick(CONK)]));
/* the words of a story: plain, or with its NESA name */
const wordsD = (Z, named) => named ? `${Z.s} ${cap(Z.it)} ${vbN(Z.K)}${Z.until ? ` ${Z.until}` : ""}.` : `${Z.s} ${Z.p}`;
const DofS = (Z, o) => Object.assign({ X:6, ts:[0, 6], k:[Z.K], y0:Z.st, en:Z.en, it:Z.it, yt:Z.ax, xt:"Time", ans:{ y:Z.v, L:[Z.K[1] * 2.6] } }, o || {});
const PLANW = D => D.k.length > 1 ? "" : `It starts ${D.y0 ? D.y0[2].replace(/:.*/, "") : "there"}, ${D.k[0][0] > 0 ? "goes up" : "goes down"}, and is ${D.k[0][1] ? steepAt(D.k[0]) : "straight all the way"}: ${STW[D.k[0][1]]}.`;

/* ---------- plan it ---------- */
const CLS = ["at 0", "a little above 0", "near the top"];
function dcPlan(level){
  const Z = dstR(kindD5("pl" + level)), named = level === "medium" || level === "mild" && Math.random() < .5, [d, t] = Z.K, w = `It should start ${Z.st[2]}.`;
  return FORMQ({ cat:"dc-plan", key:Z.id, q:`${wordsD(Z, named)} You are going to draw ${Z.it}. Plan the graph first.`, pic2:() => cvPic(DofS(Z), { y:Z.v, L:[t * 2.6] }, { c:GRNR, steps:true }), why:() => PLANW(DofS(Z)) }, [
    rowKeep("It starts", "abc"[Z.c], CLS.map((c, i) => ["abc"[i], c, i === Z.c ? null : w])),
    rowKeep("It goes", d > 0 ? "u" : "d", [["u", "up", `${cap(Z.it)} gets smaller, so the graph goes down.`], ["d", "down", `${cap(Z.it)} gets bigger, so the graph goes up.`]]),
    rowKeep("It is steepest", t > 0 ? "e" : t < 0 ? "s" : "n", [["s", "at the start", t > 0 ? "It changes by more and more, so the biggest steps are at the end." : "It changes by the same amount all the time, so no part is steeper."], ["e", "at the end", t < 0 ? "It changes most at the start, so the biggest steps come first." : "It changes by the same amount all the time, so no part is steeper."], ["n", "nowhere: straight", `It doesn’t change by the same amount all the time: ${STW[t]}.`]])]);
}

/* ---------- draw one part ---------- */
function dcDraw(level){
  const Z = dstR(kindD5("dr" + level)), named = level === "medium" || level === "spicy" || level === "mild" && Math.random() < .6, D = DofS(Z, { steps:early(level) });
  return CURVQ({ cat:"dc-draw", key:Z.id, q:`${wordsD(Z, named)} Draw ${Z.it}.`, why:() => PLANW(D) }, D);
}
/* only the bend: the ends are there already */
function dcBend(level){
  const Z = dstR(kindD5("be" + level)), named = level !== "sweet", [d, t] = Z.K, D = DofS(Z, { fix:true, steps:early(level), st:{ y:Z.v.slice(), L:[t ? pick([0, -t * 2]) : pick([2, -2])] } });
  return CURVQ({ cat:"dc-bend", key:Z.id, q:`${wordsD(Z, named)} The graph starts and ends in the right places. Give it the right bend.`, why:() => t ? `${cap(STW[t].replace("its", "the"))}, so it is ${steepAt(Z.K)}.` : `The steps stay the same, so it is straight.` }, D);
}

/* ---------- which graph? each wrong one fails one of the three checks ---------- */
const descD = (D, st) => D.k.map((_, i) => { const a = st.y[i], b = st.y[i + 1], L = st.L[i]; return Math.abs(b - a) < .03 ? "is flat" : `goes ${b > a ? "up" : "down"}${L > 0 ? " and gets steeper" : L < 0 ? " and gets flatter" : " in a straight line"}`; }).join(", then "), hiW = v => v < .04 ? "at 0" : v < .5 ? "a little above 0" : "near the top";
const mgD = (D, st) => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f:x => .15 + 9.4 * cvF(D, st)(x * D.X / 10), a:0, b:10, c:INKR }] }), `A graph that starts ${hiW(st.y[0])}, and ${descD(D, st)}`);
/* a graph with one thing wrong. w: "start" | "way" | "bend" | "line". The axis has no numbers, so a graph that comes down can start at any height: only a start at 0, or one that should be at 0, can be wrong */
function wrongD(Z, w){
  const [d, t] = Z.K, y = Z.v, L = t * 2.6;
  if(w === "bend") return { y, L:[t ? -L : 2.6 * pick([1, -1])] }; if(w === "line") return t ? { y, L:[0] } : null;
  if(w === "way") return { y:[y[1], y[0]], L:[L] };
  return Z.c === 2 ? null : { y:Z.c === 0 ? [.4, .95] : [0, .9], L:[L] };
}
const whyW = (Z, w) => ({ start:`Check the start. It should start ${Z.st[2]}.`, way:`Check which way it goes. ${cap(Z.it)} gets ${Z.K[0] > 0 ? "bigger" : "smaller"}, so the graph goes ${upR(Z.K[0])}.`, bend:Z.K[1] ? `Check where it is steepest. ${cap(STW[Z.K[1]].replace("its", "the"))}, so it should be ${steepAt(Z.K)}.` : "Check the steps. They stay the same, so it should be straight.", line:`That one is straight. ${cap(STW[Z.K[1]].replace("its", "the"))}, so it should bend.` })[w];
function dcPick(level){
  if(level === "spicy") return dcPickM(level);
  const Z = dstR(kindD5("pi" + level)), D = DofS(Z), v = { y:Z.v, L:D.ans.L }, W = ["bend", "way", Z.c === 2 ? "line" : "start"].map(w => [wrongD(Z, w), whyW(Z, w)]); if(Z.c === 2 && !Z.K[1]){ const L0 = W[0][0].L[0]; W[2] = [{ y:Z.v, L:[-L0] }, whyW(Z, "bend")]; }
  return MC({ cat:"dc-pick", key:Z.id, gph:true, q:`${wordsD(Z, level === "medium")} Which graph shows ${Z.it}?`, opts:[mgD(D, v)].concat(W.map(w => mgD(D, w[0]))), whys:[null].concat(W.map(w => w[1])), why:() => PLANW(D) });
}

/* ---------- two parts, or three ---------- */
/* w with NESA's names · p in plain words */
const MLT = [
  { id:"tram", s:"A tram leaves a stop.", it:"its distance from the stop", ax:"Distance from the stop", k:[[1, 1], [1, 0], [1, -1]], st:ZERO("it is at the stop"), v:[0, .2, .72, .92], end:" until it stops", p:"It speeds up, goes along at a steady speed, and then slows down until it stops." },
  { id:"ball", s:"A ball is hit straight up.", it:"its height above the ground", ax:"Height above the ground", k:[[1, -1], [-1, 1]], st:[0, .3, "near 0: it is hit close to the ground"], en:[0, .1, "It has to end at 0: the ball lands."], v:[.05, .92, 0], end:" until it lands", p:"It goes up more and more slowly. Then it falls faster and faster until it lands." },
  { id:"bean", s:"A bean plant has just come up.", it:"its height", ax:"Height of the plant", k:[[1, 1], [1, -1]], st:[0, .15, "near 0: it has just come up"], v:[.04, .48, .92], p:"It grows more every day than the day before. After a few weeks, it grows less every day." },
  { id:"tank", s:"A water tank is full.", it:"the water in the tank", ax:"Water in the tank", k:[[-1, 0], [0, 0], [1, -1]], st:TOPS("the tank is full"), v:[.92, .32, .32, .86], p:"Water runs out at a steady rate. Then nobody uses any. Then it is filled again: quickly at first, and then more and more slowly." },
  { id:"oven", s:"An oven is at room temperature when it is turned on.", it:"the temperature", ax:"Temperature", k:[[1, -1], [0, 0], [-1, -1]], st:LOWS("the oven is at room temperature"), v:[.12, .85, .85, .25], p:"It heats up quickly at first, and then more and more slowly. It stays hot while a cake bakes. When it is turned off, it cools quickly at first, and then more and more slowly." },
  { id:"video", s:"A few people have seen a video.", it:"the total number of people who have seen it", ax:"People who have seen it", k:[[1, 1], [1, -1]], st:[0, .3, "near 0: only a few people have seen it"], v:[.05, .5, .94], p:"At first, more new people see it every day. After a week, fewer new people see it every day." },
  { id:"bath", s:"An empty bath is filled.", it:"the depth of the water", ax:"Depth of the water", k:[[1, 0], [0, 0], [-1, -1]], st:ZERO("the bath is empty"), en:[0, .1, "It has to end at 0: the bath is empty again."], v:[0, .85, .85, 0], end:" until it is empty", p:"The tap runs at a steady rate. The tap is turned off, and someone has a bath. Then the plug is pulled out: the water runs out quickly at first, and then more and more slowly, until it is empty." },
  { id:"dive", s:"A scuba diver is at the surface.", it:"her depth under the water", ax:"Depth under the water", k:[[1, 0], [0, 0], [-1, 0]], st:ZERO("she is at the surface"), en:[0, .1, "It has to end at 0: she is back at the surface."], v:[0, .85, .85, 0], end:" until she is back at the surface", p:"She goes down by the same amount every minute. She stays at one depth for a while. Then she comes back up to the surface by the same amount every minute." }
];
const namedM = Z => `${Z.s} ${cap(Z.it)} ${Z.k.map((k, i) => { const P = Z.k[i - 1], t = P && P[0] === k[0] && k[0] ? `<b>at ${RNR[k[1]]}</b>` : vbN(k); return `${i ? i === Z.k.length - 1 ? " and then " : " then " : ""}${t}`; }).join(",")}${Z.end || ""}.`;
const DofM = (Z, o) => { const n = Z.k.length; return Object.assign({ X:6, ts:Array.from({ length:n + 1 }, (_, i) => 6 * i / n), k:Z.k, y0:Z.st, en:Z.en, it:Z.it, yt:Z.ax, xt:"Time", ans:{ y:Z.v, L:Z.k.map(k => k[0] ? k[1] * 2.4 : 0) } }, o || {}); };
const seenM = []; const mltR = ok => { const L = MLT.filter(z => !ok || ok(z)), F1 = L.filter(z => !seenM.includes(z.id)), z = pick(F1.length ? F1 : L); seenM.push(z.id); if(seenM.length > 5) seenM.shift(); return z; };
const WHYM = Z => `${cap(PARTW(Z.k.length)[0])} part: ${sayK(Z.k[0])}. ${Z.k.slice(1).map((k, i) => `${cap(PARTW(Z.k.length)[i + 1])} part: ${sayK(k)}.`).join(" ")}`;
function dcMulti(level){
  const Z = mltR(z => level === "medium" ? true : z.id !== "dive"), D = DofM(Z);
  return CURVQ({ cat:"dc-multi", key:Z.id, q:`${level === "medium" ? namedM(Z) : `${Z.s} ${Z.p}`} Draw ${Z.it}.`, why:() => WHYM(Z) }, D);
}
/* the last part of a graph */
function dcPart(level){
  const Z = mltR(z => z.k[z.k.length - 1][1] !== 0), n = Z.k.length, D = DofM(Z, { one:n - 1, steps:early(level) }), y = Z.v.slice(); D.st = { y:y.slice(0, n).concat([y[n - 1]]), L:D.ans.L.slice(0, n - 1).concat([0]) }; if(Z.k[n - 1][0] < 0 && y[n - 1] < .3) return null;
  return CURVQ({ cat:"dc-part", key:Z.id, q:`${level === "spicy" ? `${Z.s} ${Z.p}` : namedM(Z)} The graph has been started. Draw the last part.`, why:() => `The last part ${sayK(Z.k[n - 1])}, so it is ${steepAt(Z.k[n - 1])}.` }, D);
}
function dcPickM(level){
  const Z = mltR(), D = DofM(Z), n = Z.k.length, A = D.ans, b = Z.k.map((k, i) => k[1] ? i : -1).filter(i => i >= 0), fl = i => ({ y:A.y, L:A.L.map((v, j) => j === i ? -v : v) }), O = [];
  if(b.length) O.push([fl(b[0]), `Look at the ${PARTW(n)[b[0]]} part: it should be ${steepAt(Z.k[b[0]])}.`]); if(b.length > 1) O.push([fl(b[1]), `Look at the ${PARTW(n)[b[1]]} part: it should be ${steepAt(Z.k[b[1]])}.`], [{ y:A.y, L:A.L.map(v => -v) }, `Every curved part bends the wrong way. Think about the size of the steps.`]);
  if(O.length < 3 && b.length) O.push([{ y:A.y, L:A.L.map(() => 0) }, `Not every part is straight. In the ${PARTW(n)[b[0]]} part, ${STW[Z.k[b[0]][1]]}.`]); if(O.length < 3){ const i = Z.k.findIndex(k => k[1] === 0 && k[0]); O.push([{ y:A.y, L:A.L.map((v, j) => j === i ? 2.4 : v) }, `The ${PARTW(n)[i]} part changes at a steady rate, so it should be straight.`]); } if(O.length < 3) return null;
  return MC({ cat:"dc-pick", key:Z.id, gph:true, q:`${Z.s} ${Z.p} Which graph shows ${Z.it}?`, opts:[mgD(D, A)].concat(O.slice(0, 3).map(z => mgD(D, z[0]))), whys:[null].concat(O.slice(0, 3).map(z => z[1])), why:() => WHYM(Z) });
}

/* ---------- points from steps ---------- */
const STP5 = [
  { K:[1, -1], y0:0, D:[8, 6, 4, 2], w:"A tank is empty. Water runs in: 8 L in the first minute, then 6 L, then 4 L, then 2 L.", it:"Water (L)", x:"Minutes" }, { K:[1, 1], y0:0, D:[2, 4, 6, 8], w:"A cyclist rolls down a hill. She goes 2 m in the first second, then 4 m, then 6 m, then 8 m.", it:"Distance (m)", x:"Seconds" },
  { K:[-1, -1], y0:20, D:[8, 6, 4, 2], w:"A tank has 20 L in it. Water runs out: 8 L in the first minute, then 6 L, then 4 L, then 2 L.", it:"Water left (L)", x:"Minutes" }, { K:[-1, 1], y0:20, D:[2, 4, 6, 8], w:"A drone is 20 m up. It comes down 2 m in the first second, then 4 m, then 6 m, then 8 m.", it:"Height (m)", x:"Seconds" },
  { K:[1, 0], y0:4, D:[4, 4, 4, 4], w:"A plant is 4 cm tall. It grows 4 cm every week.", it:"Height (cm)", x:"Weeks" }, { K:[1, 1], y0:2, D:[2, 4, 8], w:"There are 2 people at a bus stop. The number doubles every minute.", it:"People", x:"Minutes" }, { K:[-1, -1], y0:16, D:[8, 4, 2], w:"A jar has 16 lollies in it. Every day, half of them get eaten.", it:"Lollies left", x:"Days" }
];
function dcPlot(level){
  const Z = turnR("pt" + level, level === "sweet" ? STP5.slice(0, 5) : STP5), [d, t] = Z.K, ys = Z.D.reduce((a, v) => a.concat(a[a.length - 1] + d * v), [Z.y0]), P = ys.map((y, x) => [x, y]), n = P.length;
  const chk = pts => { const has = p => pts.some(q => eqPt(p, q)), miss = P.find(p => !has(p)); if(!miss) return true; const at = pts.find(q => q[0] === miss[0]), i = miss[0]; if(!at) return `Put one point at each time, from 0 to ${n - 1}.`; if(i === 0) return `It starts at ${vs(Z.y0)}.`; if(at[1] === Z.D[i - 1]) return `${vs(Z.D[i - 1])} is the step. Start from the point before: ${vs(ys[i - 1])} ${d > 0 ? "+" : "−"} ${vs(Z.D[i - 1])} = ${vs(ys[i])}.`; return `At ${vs(i)}, it is ${vs(ys[i - 1])} ${d > 0 ? "+" : "−"} ${vs(Z.D[i - 1])} = ${vs(ys[i])}.`; };
  const pl = { win:[0, n - 1, 0, 20], xg:1, yg:2, sq:62, sqy:25, snap:[1, 2], fs:12.5, xt:Z.x, yt:Z.it, aria:"Axes to plot points on. Use the arrow keys and Enter to place a point." };
  return PLOTQ({ cat:"dc-plot", key:"p" + Z.K.join("") + Z.y0, q:`${Z.w} Plot ${wordN(n)} points, starting at 0 ${Z.x.toLowerCase()}.`, why:() => `The heights are ${ys.map(v => vs(v)).join(", ")}. ${t ? `The steps ${stR(t)}, so the graph gets ${t > 0 ? "steeper" : "flatter"}` : "The steps stay the same, so the points are in a straight line"}: it is ${nmRB(d, t)}.` }, pl, n, chk, P, { join:"path", ansDraw:(g, line) => line(P, GRNR) });
}

/* ---------- containers ---------- */
const JW = { straight:["is a straight line", "is the same width all the way up"], cone:["gets steeper", "gets narrower towards the top"], wide:["gets flatter", "gets wider towards the top"], bottle:["is straight, and then gets steeper", "is the same width at first, and then gets narrower"], round:["gets flatter, and then steeper", "gets wider, and then narrower"], waist:["gets steeper, and then flatter", "gets narrower, and then wider"] };
const whyJ = a => a === "straight" ? "It is the same width all the way up, so the depth goes up by the same amount each time. The graph is a straight line." : `It ${JW[a][1]}. Where it is narrow, the depth goes up quickly. So the graph ${JW[a][0]}.`;
const mgJ = id => mgF(x => .15 + 9.4 * fillR(id)(x / 10), `A graph that ${JW[id][0]}`), jarO = id => GOPT(jarS(id, { fill:0 }), cap(JARS[id].nm));
const jarsR = (level, n) => { const one = ["straight", "cone", "wide"], two = ["bottle", "round", "waist"], a = level === "sweet" ? turnR("ja", one) : level === "mild" ? turnR("jb", one.concat(two)) : turnR("jc", two), O = level === "sweet" ? one.filter(z => z !== a).concat(pick(two)) : shuffle(one.concat(two).filter(z => z !== a)); return [a].concat(O.slice(0, n)); };
function dcJar(level){
  const L = jarsR(level, 3), a = L[0], back = level !== "sweet" && Math.random() < .5, J = JARS[a];
  if(back) return MC({ cat:"dc-jar", key:"b" + a, gph:true, q:"A steady tap fills one of these containers. The graph shows the depth of the water as it fills. Which container is it?", pic:gridF({ win:[0, 10, 0, 10], xg:1, yg:1, sq:30, sqy:20, fs:12.5, xf:() => "", yf:() => "", xt:"Time", yt:"Depth of the water", aria:`The depth against time: a graph that ${JW[a][0]}` }, [{ fn:x => 9.4 * fillR(a)(x / 10), from:0, to:10, c:TEA, sw:3.4 }]), opts:L.map(jarO), whys:[null].concat(L.slice(1).map(z => `That one ${JW[z][1]}, so its graph ${JW[z][0]}.`)), why:() => `The graph ${JW[a][0]}. So the container ${JW[a][1]}.${a === "straight" ? "" : " Where it is narrow, the depth goes up quickly."}` });
  return MC({ cat:"dc-jar", key:"j" + a, gph:true, q:`A steady tap fills ${J.nm}. Which graph shows the depth of the water as it fills?`, pic:jarS(a), opts:L.map(mgJ), whys:[null].concat(L.slice(1).map(z => `That graph ${JW[z][0]}. The container would be one that ${JW[z][1]}.`)), why:() => whyJ(a) });
}
function dcJarD(level){
  const a = turnR("jd" + level, level === "medium" ? ["cone", "wide", "bottle", "straight"] : ["bottle", "round", "waist"]), J = JARS[a], k = J.k, f = fillR(a), n = k.length, tn = n > 1 ? turnJ(a) : 1, hm = n > 1 ? f(tn) : 1;
  const D = { X:6, ts:n > 1 ? [0, 3, 6] : [0, 6], k, y0:ZERO("it is empty"), it:"the depth", yt:"Depth of the water", xt:"Time", ans:{ y:n > 1 ? [0, a === "bottle" ? .5 : .46, .92] : [0, .92], L:k.map(z => z[1] * 2.2) }, pl:{ sq:58, sqy:40 } };
  return withP(CURVQ({ cat:"dc-jar", key:"d" + a, q:`A steady tap fills ${J.nm}, from empty to full. Draw the depth of the water.`, why:() => whyJ(a) }, D), jarS(a));
}

/* ---------- a trip ---------- */
const TRD = [
  { id:"bus", s:"A bus is at its first stop.", it:"its distance from the first stop", k:[[1, 1], [1, 0], [1, -1]], v:[0, .2, .72, .92], st:ZERO("it is at the first stop"), p:"It sets off and speeds up. Then it drives at a steady speed. Then it slows down until it stops at the next stop." },
  { id:"jog", s:"Leo is at training, a long way from home.", it:"his distance from home", ax:"Distance from home", k:[[-1, 0], [-1, -1]], v:[.92, .4, 0], st:TOPS("he is a long way from home"), en:[0, .1, "It has to end at 0: he gets home."], p:"He jogs home at a steady speed. Near the end he gets tired, and slows down until he gets home." },
  { id:"shop", s:"Mia is at home.", it:"her distance from home", ax:"Distance from home", k:[[1, 0], [0, 0], [-1, 0]], v:[0, .8, .8, 0], st:ZERO("she is at home"), en:[0, .1, "It has to end at 0: she gets home."], p:"She walks to the shops at a steady speed. She spends some time there. Then she walks home at a steady speed." },
  { id:"ride", s:"Zara is at home with her bike.", it:"her distance from home", ax:"Distance from home", k:[[1, 1], [1, 0], [0, 0]], v:[0, .25, .85, .85], st:ZERO("she is at home"), p:"She sets off and speeds up. Then she rides at a steady speed. Then she stops to talk to a friend." },
  { id:"back", s:"Noah is at the beach, a long way from home.", it:"his distance from home", ax:"Distance from home", k:[[0, 0], [-1, 1], [-1, 0]], v:[.9, .9, .62, 0], st:TOPS("he is a long way from home"), en:[0, .1, "It has to end at 0: he gets home."], p:"He waits for a while. Then he sets off for home on his scooter, and speeds up. Then he goes at a steady speed until he gets home." },
  { id:"tr4", s:"A train is at a station.", it:"its distance from the station", k:[[1, 1], [1, 0], [1, -1], [0, 0]], v:[0, .2, .62, .85, .85], st:ZERO("it is at the station"), p:"It sets off and speeds up. It goes at a steady speed. It slows down until it stops. Then it waits.", sp:true },
  { id:"out4", s:"Ava is at home.", it:"her distance from home", ax:"Distance from home", k:[[1, 1], [1, -1], [0, 0], [-1, 0]], v:[0, .45, .85, .85, 0], st:ZERO("she is at home"), en:[0, .1, "It has to end at 0: she gets home."], p:"She sets off on her bike and speeds up. She slows down until she stops at the park. She stays there. Then she rides home at a steady speed.", sp:true }
];
function dcTrip(level){
  const Z = turnR("td" + level, level === "spicy" ? TRD.filter(z => z.sp || ["ride", "back"].includes(z.id)) : TRD.filter(z => !z.sp)), D = DofM(Object.assign({ ax:cap(Z.it.replace(/^(its|her|his) /, "")) }, Z));
  return CURVQ({ cat:"dc-trip", key:Z.id, q:`${Z.s} ${Z.p} Draw ${Z.it}.`, why:() => `${WHYM(Z)} Speeding up gets steeper, slowing down gets flatter, and a steady speed is straight.` }, D);
}

/* ---------- somebody's graph: which check does it fail? ---------- */
const CHK3 = ["It starts in the wrong place", "It goes the wrong way", "It is steepest in the wrong place", "Nothing is wrong"];
function dcLook(level){
  const w = turnR("lk", ["start", "bend", "bend", "way", null]), Z = dstR(null, z => w === "way" ? z.c === 1 : w === "bend" ? z.K[1] !== 0 : w === "start" ? z.c < 2 : true), D = DofS(Z), who = pick(PEOPLE), st = w === "way" ? { y:[.45, .06], L:D.ans.L } : w ? wrongD(Z, w) : { y:Z.v, L:D.ans.L }, right = w === "start" ? 0 : w === "way" ? 1 : w === "bend" ? 2 : 3, named = !early(level), why = w ? whyW(Z, w) : `${PLANW(D)} That is what ${who}’s graph does.`;
  const wn = i => i === right ? null : i === 3 ? why : i === 0 ? `It starts ${hiW(st.y[0])}, and that is right.` : i === 1 ? `It goes ${upR(Math.sign(st.y[1] - st.y[0]))}, and that is right.` : `It is ${Z.K[1] ? steepAt(Z.K) : "a straight line"}, and that is right.`;
  return MC({ cat:"dc-look", key:"l" + Z.id, keep:true, right, q:`${wordsD(Z, named)} ${who} drew ${Z.it}. Is anything wrong with the graph?`, pic:cvPic(D, st, { pl:{ sq:54, sqy:38 }, steps:early(level) }), pic2:w ? () => cvPic(D, D.ans, { pl:{ sq:54, sqy:38 }, steps:true, c:GRNR }) : null, opts:CHK3, whys:CHK3.map((_, i) => wn(i)), why:() => why });
}

/* ---------- what does the graph say? ---------- */
const SAYG = [
  { it:"the water in a tank", ax:"Water in the tank", up:"It fills", dn:"It empties", x:"minute" }, { it:"the number of people in a hall", ax:"People in the hall", up:"People come in", dn:"People leave", x:"minute" }, { it:"the temperature of an oven", ax:"Temperature", up:"It heats up", dn:"It cools down", x:"minute" }, { it:"how far a cyclist is from home", ax:"Distance from home", up:"She rides away", dn:"She comes back", x:"minute" }
];
const sayG = (Z, [d, t]) => `${d > 0 ? Z.up : Z.dn} ${t > 0 ? "slowly at first, and then faster and faster" : t < 0 ? "quickly at first, and then more and more slowly" : `at the same rate all the time`}`;
function dcSay(level){
  const Z = turnR("sy", SAYG), two = level === "spicy", k = two ? pick([[[1, 1], [1, -1]], [[1, -1], [-1, 1]], [[-1, -1], [1, 1]], [[1, 0], [-1, -1]], [[-1, 1], [1, 0]]]) : [kindD5("say")];
  const y = { "1,1/1,-1":[.05, .5, .94], "1,-1/-1,1":[.05, .92, .05], "-1,-1/1,1":[.92, .15, .92], "1,0/-1,-1":[.05, .92, .15], "-1,1/1,0":[.92, .15, .92] }[k.map(z => z.join()).join("/")] || (k[0][0] > 0 ? [.05, .92] : [.92, .08]), D = { X:6, ts:two ? [0, 3, 6] : [0, 6], k, yt:Z.ax, xt:"Time", ans:{ y, L:k.map(z => z[1] * 2.4) } };
  const fl = a => a[1] ? [a[0], -a[1]] : [a[0], pick([1, -1])], hw = t => t > 0 ? "slowly at first, then fast" : t < 0 ? "fast at first, then slowly" : "at the same rate all the time", vb = z => z[0] > 0 ? Z.up : Z.dn, T = K => two ? `${vb(K[0])}: ${hw(K[0][1])}. Then ${lc(vb(K[1]))}: ${hw(K[1][1])}` : sayG(Z, K[0]), O = two ? [[fl(k[0]), k[1]], [k[0], fl(k[1])], [fl(k[0]), fl(k[1])]] : [[fl(k[0])], [[-k[0][0], k[0][1]]], [k[0][1] ? [k[0][0], 0] : [k[0][0], -1]]];
  const wy = K => { const i = K.findIndex((z, j) => !sameK(z, k[j])), a = k[i], b = K[i], pr = two ? `In the ${PARTW(2)[i]} part, the` : "The"; return a[0] !== b[0] ? `The graph goes ${upR(a[0])}.` : `${pr} graph ${a[1] > 0 ? "gets steeper, so the change is faster and faster" : a[1] < 0 ? "gets flatter, so the change is slower and slower" : "is straight, so the rate stays the same"}.`; };
  const u = optsD([[T(k)]].concat(O.map(K => [T(K), wy(K)])), 4);
  return MC({ cat:"dc-say", key:"s" + Z.ax, q:`This graph shows ${Z.it}. What does it say?`, pic:cvPic(D, D.ans, { pl:{ sq:54, sqy:38 } }), pic2:() => cvPic(D, D.ans, { pl:{ sq:54, sqy:38 }, steps:true }), opts:u.opts, whys:u.whys, why:() => two ? k.map((z, i) => `${cap(PARTW(2)[i])} part: ${sayK(z)}.`).join(" ") : `The graph ${sayK(k[0])}.` });
}

/* ---------- draw the other side of the story ---------- */
const OTHD = { bridge:["how far the stone has fallen", "Distance fallen", "it hasn’t fallen yet"], book:["how many pages Ella has read", "Pages read", "she hasn’t read any yet"], soup:["how much the soup has cooled", "Drop in temperature", "it hasn’t cooled yet"], med:["how much medicine has been used up", "Medicine used up", "none has been used up yet"], ice:["how much ice has melted", "Ice melted", "none has melted yet"], matt:["how much air has come out", "Air that has come out", "none has come out yet"] };
function dcOther(level){
  const Z = dstR(pick([[-1, 1], [-1, -1]]), z => !!OTHD[z.id]), [q, ax, w0] = OTHD[Z.id], [, t] = Z.K, D = DofS(Z, { k:[[1, t]], y0:ZERO(w0), en:null, it:q, yt:ax, ans:{ y:[0, r6(Z.v[0] - Z.v[1])], L:[t * 2.6] }, pl:{ sq:54, sqy:36 } });
  return withP(CURVQ({ cat:"dc-other", key:Z.id, q:`${Z.s} The small graph shows ${Z.it}. Now draw ${q}.`, why:() => `It starts at 0 and goes up. The steps are the same size as in the first graph, so they ${stR(t)} here too.` }, D), cvPic(DofS(Z), { y:Z.v, L:[t * 2.6] }, { pl:{ sq:30, sqy:24, fs:12 } }));
}
/* =====================================================================
   MIXED: questions that need two ideas at once — which kind of variation
   it is, and how it changes
   ===================================================================== */
/* a story: direct or inverse, and so how it changes */
const RXS = [
  { d:1, s:"Kai is paid by the hour.", x:"the time he works", y:"his pay" }, { d:1, s:"A tap runs at the same rate all the time.", x:"the time it runs", y:"the water that comes out" }, { d:1, s:"Mandarins cost $4 a kilogram.", x:"the mass you buy", y:"the cost" }, { d:1, s:"A recipe is made for more and more people.", x:"the number of serves", y:"the flour you need" },
  { d:-1, s:"A trip is 100 km long.", x:"the speed", y:"the time it takes" }, { d:-1, s:"Friends share a $60 bill equally.", x:"the number of friends", y:"what each one pays" }, { d:-1, s:"A team paints a hall, and everyone works at the same rate.", x:"the number of painters", y:"the time it takes" }, { d:-1, s:"A bag of hen feed is shared equally.", x:"the number of hens", y:"the time it lasts" }
];
function rxStory(level){
  const Z = turnR("rx", RXS), v = Z.d > 0 ? "dir" : "inv", why = Z.d > 0 ? `Twice as much of ${Z.x} means twice ${Z.y}.` : `Twice as much of ${Z.x} means half ${Z.y}.`;
  return FORMQ({ cat:"rx-both", key:"rx" + Z.y, q:`${Z.s} Think about how ${Z.y} depends on ${Z.x}.`, why:() => Z.d > 0 ? `${why.replace("Twice as much of ", "Twice ")} So it is a direct variation: a straight line up from (0, 0), and the same step every time.` : `${why.replace("Twice as much of ", "Twice ")} So it is an inverse variation: it goes down, by less and less each time.` }, [
    rowKeep("It is", v, [["dir", "a direct variation"], ["inv", "an inverse variation"]]),
    rowKeep(`As ${Z.x} increases, ${Z.y} is`, Z.d > 0 ? "a" : "c", [["a", "increasing at a constant rate", "It goes down, not up."], ["b", "decreasing at a constant rate", Z.d > 0 ? "It goes up, not down." : "It goes down by a lot at first, and then by less and less."], ["c", "decreasing at a decreasing rate", "It goes up, not down."]])]);
}
/* always, sometimes or never: about every direct or inverse variation (k positive) */
const RXT = [["Direct variation increases at a constant rate.", true, "The graph of a direct variation is a straight line, so every step is the same."], ["Inverse variation decreases at a constant rate.", false, "The graph of an inverse variation bends: its steps get smaller and smaller."], ["Inverse variation decreases at a decreasing rate.", true, `Try an inverse variation with ${EQ0(`${K_} = 24`)}: 24, 12, 8. The steps are 12, then 4.`], ["If something decreases at a constant rate, it is an inverse variation.", false, "A candle burns down at a constant rate, but that isn’t an inverse variation: its graph is a straight line."], ["If something increases at a constant rate, it is a direct variation.", false, "The cost of a taxi that charges $5 to start increases at a constant rate, but it isn’t a direct variation: it doesn’t start at 0."], ["The constant rate of a direct variation is its value of " + K_ + ".", true, `In ${vrH(DIRV(3))}, ${Y_} goes up by 3 for every 1 along.`], ["Inverse variation gets to 0 in the end.", false, "An inverse variation gets closer and closer to 0. But 24 divided by any number is never 0."]];
function rxTrue(level){
  const L = shuffle(RXT), a = L.filter(z => z[1]).slice(0, 2), b = L.filter(z => !z[1]).slice(0, 2), R = shuffle(a.concat(b));
  return SORTQ({ cat:"rx-true", key:"rxt", q:`Are these true for every variation where ${K_} is positive?`, why:() => R.map((z, i) => z[2]).join(" "), nudge:"Try some numbers, or think about the graph." }, R.map(z => [z[0], z[1] ? "t" : "f"]), [["t", "true"], ["f", "false"]]);
}
/* find k, then the change: y = k/x from one pair, how much does y drop from x1 to x2? */
function rxDrop(level){
  const k = pick([60, 120, 240]), x0 = pick([2, 4, 5]), y0 = k / x0, a = pick([1, 2, 3]), b = a + 1, c = pick([4, 5]), e = c + 1, f = x => k / x, s1 = r6(f(a) - f(b)), s2 = r6(f(c) - f(e));
  return FORMQ({ cat:"rx-drop", key:"rxd", calc:true, q:`${Y_} varies inversely as ${X_}. When ${EQ0(`${X_} = ${vs(x0)}`)}, ${EQ0(`${Y_} = ${vs(y0)}`)}. How much does ${Y_} drop?`, why:() => `${K_} is ${NW(`${vs(x0)} × ${vs(y0)} = ${vs(k)}`)}. From ${vs(f(a))} to ${vs(f(b))} is ${vs(s1)}, and from ${vs(f(c))} to ${vs(f(e))} is only ${vs(s2)}: ${Y_} is ${nmRB(-1, -1)}.` }, [
    rowNum(`From ${EQ0(`${X_} = ${a}`)} to ${EQ0(`${X_} = ${b}`)}`, s1, { w:"co", slips:slipL(s1, [[f(b), `That is the new value of ${Y_}. How much less is it than ${vs(f(a))}?`], [f(a), `That is ${Y_} when ${X_} is ${a}.`]]) }), rowNum(`From ${EQ0(`${X_} = ${c}`)} to ${EQ0(`${X_} = ${e}`)}`, s2, { w:"co", slips:slipL(s2, [[f(e), `That is the new value of ${Y_}. How much less is it than ${vs(f(c))}?`], [s1, `The drops aren’t the same: work out both values of ${Y_}.`]]) }), rowRate(-1, -1, "it", null, `So ${Y_} is decreasing at`)]);
}
/* a graph that isn't a direct variation, but is still constant */
function rxLine(level){
  const m = pick([2, 3, 4, 5]), c = pick([4, 5, 6, 8]), xs = [0, 1, 2, 3, 4], start = Math.random() < .5, ys = xs.map(x => m * x + (start ? c : 0)), T = tabQ([[X_].concat(xs.map(x => vs(x))), [Y_].concat(ys.map(v => vs(v)))]);
  return FORMQ({ cat:"rx-both", key:"rxl", q:"Look at the pairs in the table.", pic:T, why:() => `Every step is ${m}, so the rate is constant. ${start ? `But when ${X_} is 0, ${Y_} is ${c}, so doubling doesn’t work: it isn’t a direct variation.` : `And it starts at 0, so it is a direct variation with ${EQ0(`${K_} = ${m}`)}.`}` }, [
    rowKeep(`${Y_} is increasing at`, "c", [["i", "an increasing rate", "Look at how big each step is."], ["s", "a decreasing rate", "Look at how big each step is."], ["c", "a constant rate"]]), rowYN("Is it a direct variation?", !start, start ? `Double ${X_} from 1 to 2: ${Y_} goes from ${ys[1]} to ${ys[2]}. That isn’t double.` : `Double ${X_} from 1 to 2: ${Y_} goes from ${ys[1]} to ${ys[2]}, which is double.`)]);
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed: Sweet, two kinds and a story for each; Mild, some
   are neither; Medium, no story to help, and the reason; Spicy, near
   misses, sentences that don't say enough, jobs that change part way, and
   any multiplier.
   ===================================================================== */
const PLANS_Q = {}, MIXPAT = {};
if(typeof kdDouble === "function") PLANS_Q.kd = {
  sweet:[kdDouble, kdTable, kdSort, kdGraph, kdSay, kdDouble, kdConst, kdRead, kdWords, kdMis],
  mild:[kdDouble, kdTable, kdSort, kdRead, kdSay, kdGraph, kdConst, kdWords, kdOdd, kdMis],
  medium:[kdTable, kdSort, kdRead, kdConst, kdTF, kdGraph, kdDouble, kdWords, kdOdd, kdMis],
  spicy:[kdTable, kdRead, kdTF, kdDouble, kdSort, kdSay, kdWords, kdOdd, kdRead, kdMis]
};
if(typeof fkK === "function") PLANS_Q.fk = {
  sweet:[fkK, fkUse, fkTab, fkGraph, fkK, fkEq, fkUse, fkTwo, fkBack, fkMis],
  mild:[fkK, fkAbs, fkTab, fkEq, fkBack, fkGraph, fkFact, fkUse, fkMake, fkMis],
  medium:[fkAbs, fkBack, fkEq, fkMake, fkRule, fkTab, fkFact, fkGraph, fkTwo, fkMis],
  spicy:[fkAbs, fkFact, fkRule, fkEq, fkBack, fkMake, fkTab, fkLeave, fkGraph, fkMis]
};
/* conversion graphs. Sweet: units you know, and what a small square is worth. Mild: draw it, choose its scale, go past its edge. Medium:
   both ways at once, the equation, a graph that doesn't start at zero. Spicy: two steps, and not every line is a direct variation */
if(typeof cgRead === "function") PLANS_Q.cg = {
  sweet:[cgMore, cgLine, cgScale, cgRead, cgBack, cgDraw, cgRead, cgEdge, cgComp, cgMis],
  mild:[cgMore, cgRead, cgDraw, cgBack, cgFit, cgEdge, cgEq, cgCur, cgComp, cgMis],
  medium:[cgBoth, cgDraw, cgEdge, cgZero, cgEq, cgTwo, cgTemp, cgSwap, cgComp, cgMis],
  spicy:[cgBoth, cgDrawEq, cgEdge, cgDrawT, cgChain, cgFee, cgEq, cgSort, cgComp, cgMis]
};
/* =====================================================================
   THIS FAMILY'S PAPERS — ten a level, in the order of the lesson.
   How Is It Changing? Sweet: which way, and what the steps do; constant
   rates; short trips. Mild: the names, steps that aren't 1 apart, 10 km/h
   more. Medium: the graph alone, two parts, trips that come back, what
   could come next. Spicy: tables that aren't evenly spaced, the same story
   told the other way, direct against inverse, no graph for the 10 km/h.
   Draw the Change. Sweet: plan it, bend it, one part with its steps
   showing. Mild: the names, and the last part of a graph. Medium: no steps
   to help, two or three parts, containers and trips. Spicy: longer trips,
   the other side of a story, and a graph that says something else.
   ===================================================================== */
if(typeof hcWay === "function") PLANS_Q.hc = {
  sweet:[hcWay, hcRate, hcSteps, hcName, hcConst, hcTrip, hcGraph, hcFast, hcStory, hcMis],
  mild:[hcName, hcRate, hcSteps, hcMean, hcConst, hcTrip, hcTen, hcFast, hcStory, hcMis],
  medium:[hcName, hcRate, hcTab, hcMean, hcTrip, hcTwo, hcTen, hcNext, hcStory, hcMis],
  spicy:[hcTab, hcRate, hcTwo, hcOpp, hcTrip, hcVs, hcTen, hcNext, hcStory, hcMis]
};
if(typeof dcPlan === "function") PLANS_Q.dc = {
  sweet:[dcPlan, dcBend, dcPick, dcDraw, dcPlot, dcJar, dcBend, dcDraw, dcLook, dcDraw],
  mild:[dcPlan, dcBend, dcDraw, dcPick, dcPlot, dcJar, dcDraw, dcPart, dcLook, dcDraw],
  medium:[dcPlan, dcDraw, dcPick, dcPart, dcJarD, dcMulti, dcSay, dcTrip, dcLook, dcMulti],
  spicy:[dcPick, dcMulti, dcJarD, dcTrip, dcOther, dcSay, dcMulti, dcPart, dcLook, dcTrip]
};
/* Mixed: both outcomes in turn, then questions that need the two ideas together */
if(typeof rxStory === "function"){
  PLANS_Q.mx = { sweet:[rxStory, rxLine], mild:[rxStory, rxTrue, rxLine], medium:[rxStory, rxTrue, rxDrop], spicy:[rxDrop, rxTrue, rxLine] };
  Object.assign(MIXPAT, { sweet:["kd", "hc", "fk", "dc", "cg", "hc", "kd", "dc", "mx", "mx"], mild:["kd", "hc", "fk", "dc", "cg", "hc", "mx", "dc", "fk", "mx"], medium:["fk", "hc", "cg", "dc", "kd", "mx", "hc", "dc", "mx", "mx"], spicy:["fk", "hc", "cg", "dc", "kd", "mx", "hc", "dc", "mx", "mx"] });
}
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "");
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__ROC_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = k === "mx" ? PLANS_Q.mx[level].slice() : shuffle(PLANS_Q[k][level]); });
    MIXPAT[level].forEach(k => {
      const used = new Set(items.map(x => x.cat)); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (used.has(got.cat) && !used.has(it.cat))) got = Object.assign(it, { _j:j }); if(!used.has(it.cat)) break; }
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
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  if(figOnly(MQ)) return startIdx(MQ);
  const i = E.IDX[MQ.stop]; return i == null || i < 1 ? 1 : Math.max(i, startIdx(MQ));
}
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* a helper step before the check? */
const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };
const DROPS = new Set(["pred", "vote", "live", "what", "lift", "try", "sweep", "slide", "ver"]);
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
  E.buildSteps(); (it.open || []).forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });
  if(it.extra) it.extra.forEach(x => { E.IDX[x.id] = E.ST.length; E.ST.push(Object.assign({ w:[], tip:"", dur:1500 }, x)); });
  /* once it is checked, the tool's own questions are answered */
  if(it.settled) E.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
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
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase())}`;
  return [s.t, tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, "")];
}
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; if(!s) return ""; const [t, tip] = wordsOf(s); return `<span><b>${i}. ${t}</b> ${tip}${i >= lim && !MQ.settled && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK : ""}</span>`; };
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
  const locked = k >= lim && !MQ.settled && !MS.tw;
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
  $("gate").hidden = !g; $("boardCard").classList.toggle("isGated", g); gatePic(it, g);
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
  if(f.root) return markRoot(f, raw);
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
  if(s.t === "num"){
    const n = s.fields.length;
    if(s.vals.some(empty)) return { invalid:n > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    let res = s.fields.map((f, i) => markNum(f, s.vals[i]));
    /* another full set of answers: the two points taken the other way round */
    (s.alts || []).forEach(FS => { const r = FS.map((f, i) => markNum(f, s.vals[i])); if(r.filter(z => z.ok).length > res.filter(z => z.ok).length) res = r; });
    /* two answers in either order */
    if(s.unord && !res.every(r => r.ok)){ const sw = s.fields.map((f, i) => markNum(f, s.vals[n - 1 - i])); if(sw.every(r => r.ok)) res = sw; }
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const ok = res.every(r => r.ok), wr = res.find(r => !r.ok && !r.nudge), nu = res.find(r => r.nudge);
    if(!wr && nu) return { nudge:nu.nudge };
    const why = !ok && s.say && s.say(s.vals.map(v => { const z = readNum(v); return z.err ? NaN : z.x; })) || (res.find(r => r.why) || {}).why, half = !ok && res.some(r => r.ok) ? (k => k === 1 ? "One of the boxes is right. " : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven"][k] || k} of the boxes are right. `)(res.filter(r => r.ok).length) : "";
    return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || half}${why || half ? " " : ""}${s.why()}` };
  }
  if(s.t === "ord") return markOrd(it, s);
  if(s.t === "form") return markForm(it, s);
  if(s.t === "pad") return markPad(it, s);
  if(s.t === "mt") return markMt(it, s);
  if(s.t === "eqn") return markCurve(it, s);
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
  if(s.t === "mt" && mtSays(it, s, arrow)) return;
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || it.after || figOnly(it) || !E || !hasHelp(it)) return setPrompt("", "");
    return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> goes one step at a time.</span>`, "hint");
  }
  const why = NB(s.why());
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${why}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${why}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>`, "fixed");
  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");
}
const isDone = s => s.last || s.skipped;
/* ---------- a grid to click on ---------- */
function plotInner(s){
  const g = planeGeo(s.plane), done = isDone(s), bad = s.first !== null && !s.last; let h = "";
  const line = (P, c, d) => `<polyline points="${P.map(p => g.X(p[0]).toFixed(1) + "," + g.Y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  const through = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 ? { k:rat(p[0], 1) } : { m:rat(q[1] - p[1], q[0] - p[0]), c:{ v:p[1] - (q[1] - p[1]) / (q[0] - p[0]) * p[0] } };
  const c = s.last ? PLN.green : bad ? PLN.red : PLN.purple, from = s.from ? [s.from] : [];
  if(done && s.after) h += s.after(g);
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
  return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, { cls:"plotS", svgA:` id="plotS" tabindex="${done ? -1 : 0}"`, aria:s.plane.aria || "A grid to click on. Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">${plotInner(s)}</g>`)}`
    + (done ? "" : `<div class="plotF"><span id="plotM">${plotMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.pts.length ? "" : " disabled"}>Clear</button></div>`) + `</div>`;
}
const plotMsg = s => { const k = s.pts.length, at = s.names ? s.names[k] : null; return k >= s.n ? "Click a point again to take it away." : at ? `Click ${at}.` : s.n === 1 ? "Click your point." : `Click point ${k + 1} of ${s.n}.`; };
function answerHTML(it, s){
  const lock = isDone(s);
  if(s.t === "plot") return plotHTML(s);
  if(s.t === "pad") return padHTML(s);
  if(s.t === "mt") return mtHTML(it, s);
  if(s.t === "ord") return ordHTML(it, s);
  if(s.t === "form") return formHTML(it, s);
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
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.root || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `${eqnKeys(s)}`);
  const nf = s.fields.some(f => f.frac) && !lock, rk = lock ? "" : numKeys(s);
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(SEGW(L)).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "") + rk;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "pad" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${picNow(it) ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(picNow(it) && !(inPanel(it) && it.settled)) h += `<div class="qPic${inPanel(it) ? " toPanel" : ""}">${picNow(it)}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  if(body0) for(let z = .97; z >= .845 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);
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
  fitTabs();
}
function fitTabs(){
  $("qCard").querySelectorAll("table.tq").forEach(t => {
    const box = t.closest(".eqLine, .qText, .qPic, .mcOpt") || t.parentElement, C = getComputedStyle(box), over = () => t.offsetWidth > box.clientWidth - parseFloat(C.paddingLeft) - parseFloat(C.paddingRight) + 1;
    t.classList.remove("slim"); t.style.fontSize = ""; if(!t.offsetWidth || !over()) return;
    t.classList.add("slim"); let f = parseFloat(getComputedStyle(t).fontSize); const low = Math.max(12.5, f * .78);
    while(over() && f > low){ f -= .5; t.style.fontSize = f + "px"; }
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  if(s.t === "pad" && !isDone(s)) bindPad(s);
  if(s.t === "ord" && !isDone(s)) bindOrd(s);
  if(s.t === "mt" && !isDone(s)) bindMt(it, s);
  if((s.t === "eqn" || s.t === "num" || s.t === "mt") && !isDone(s)) bindKeys(s);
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
  const it = cur(), s = it.steps[0]; if(s.t !== "mc" && !(s.mc && s.stage === 2) || isDone(s)) return;
  s.sel = i; $("qCard").querySelectorAll(".mcOpt").forEach(x => { x.classList.toggle("on", +x.dataset.opt === i); x.classList.remove("wrong"); });
}
function focusAnswer(){ const el = $("qCard").querySelector("input[data-v]:not([readonly])"); if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true }); }
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step; loadModel(it, true);
  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }
  else if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0]; if(isDone(s)) return;
  if(s.t === "mt" && s.stage === 1) return mtCount(it, s);
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; setPrompt(NB(res.nudge), "warn"); return; }
  s.nudgeText = null; s.tries = (s.tries || 0) + 1; s.marks = res.marks || null; s.last = res.ok; s.fixText = res.fix; s.curP = null;
  if(s.first === null){ s.first = res.ok; const all = res.ok && s.cOk !== false; settle(it, all); if(all) confetti(1); }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function skipStep(s){ if(s.first === null){ s.first = false; s.last = false; s.skipped = true; if(s.t === "mt"){ s.stage = 2; if(s.cOk == null) s.cOk = false; } } }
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
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "kd-double":"Double one: what happens to the other?", "kd-table":"Test a table", "kd-sort":"Sort the stories", "kd-graph":"Which graph shows the story?", "kd-read":"Direct or inverse, from a graph", "kd-const":"What stays the same, and what it means", "kd-say":"Say it in words", "kd-words":"From words to an equation", "kd-odd":"The value that doesn’t fit", "kd-true":"True or false?", "kd-mis":"Spot the mistake (which kind?)",
  "fk-k":"Find k from a story", "fk-use":"Use one pair to find another", "fk-back":"Work backwards", "fk-abs":"Find k, with x and y", "fk-eq":"Write the equation", "fk-tab":"Finish the table", "fk-graph":"Find k from a graph", "fk-fact":"Multiply x: what happens to y?", "fk-two":"Two graphs, two values of k", "fk-make":"Make the graph", "fk-rule":"A rule given in words", "fk-left":"A job that changes part way", "fk-mis":"Spot the mistake (finding k)",
  "cg-more":"More, or fewer?", "cg-line":"Which line shows the fact?", "cg-scale":"What is a small square worth?", "cg-read":"Read the graph", "cg-back":"Read it back the other way", "cg-draw":"Draw the line", "cg-fit":"Choose a scale", "cg-edge":"Past the edge of the graph", "cg-eq":"Write the equation", "cg-swap":"Swap the axes", "cg-cur":"Currency", "cg-chain":"Two currencies, one graph", "cg-lin":"Linear, but is it direct?", "cg-comp":"Compare two amounts", "cg-mis":"Spot the mistake (conversion graphs)"
};
const DESC = {
  kd:{ sweet:"Two kinds only. Double one amount and see what happens to the other. The teaching tool’s board is beside some questions.",
    mild:"Some are neither: a taxi with a start fee, a candle burning down. Test every pair before you decide.",
    medium:"Tables with no story, graphs that go down but aren’t inverse, and what the number means. The steps on request.",
    spicy:"Near misses: the first two pairs fit and the third doesn’t, and sentences that don’t say enough. The steps come only after you check." },
  fk:{ sweet:"One pair of values gives you k. Then use it. The teaching tool’s board is beside some questions.",
    mild:"Both kinds mixed, tables to finish, and the equation from one pair of values.",
    medium:"Work backwards, read k from a graph, and make the graph yourself. The steps on request.",
    spicy:"Change by any multiplier, values of k that are fractions, and a job that changes part way through. The steps come only after you check." },
  cg:{ sweet:"Units you know: cups, inches, tablespoons. What a small square is worth, reading the graph both ways, and one line to draw.",
    mild:"Miles, pounds, acres and money. Draw the graph from one fact, choose a scale, and go past its edge.",
    medium:"Read both ways at once, write the equation, compare two currencies, and meet a graph that doesn’t start at zero.",
    spicy:"From one currency to another through the graph, back from past the edge, a graph from y = kx with a fraction, and an exchange office with a fee." }
};
const SUB = { kd:"Ten questions on one idea: what stays the same?", fk:"Ten questions on solving problems with direct and inverse variation: find k, then use it.", cg:"Ten questions on conversion graphs: read them both ways, draw them, and know when doubling works." };
/* =====================================================================
   THIS FAMILY'S WORDS
   ===================================================================== */
Object.assign(CAT_NAMES, {
  "hc-way":"Which way, and what the steps do", "hc-name":"Name how it is changing", "hc-rate":"A constant rate, with its units", "hc-steps":"Steps in a table", "hc-sort":"Constant or not?", "hc-graph":"Which graph shows the story?", "hc-mean":"What the name means", "hc-fast":"Where is it changing fastest?", "hc-trip":"What each part of a trip shows", "hc-story":"Put the story of a trip in order", "hc-ten":"The same change more (inverse variation)", "hc-vs":"How direct and inverse variation change", "hc-next":"Which number could come next?", "hc-two":"A graph in two parts", "hc-opp":"The same story, the other way round", "hc-mis":"Spot the mistake (rates of change)",
  "dc-plan":"Plan a graph from words", "dc-pick":"Which graph fits the words?", "dc-bend":"Give the graph its bend", "dc-draw":"Draw one part", "dc-plot":"Plot it from its steps", "dc-jar":"Containers that fill", "dc-part":"Finish the graph", "dc-multi":"Draw two or three parts", "dc-trip":"Draw a trip", "dc-look":"What is wrong with the graph?", "dc-say":"What does the graph say?", "dc-other":"Draw the other side of the story",
  "rx-both":"Which variation, and how it changes", "rx-true":"True for every variation?", "rx-drop":"Find k, then compare two changes"
});
Object.assign(DESC, {
  hc:{ sweet:"Is it going up or down? Do the steps get bigger or smaller? The steps are drawn on the graph.",
    mild:"Give the change its name, such as increasing at a decreasing rate. The steps are drawn on the graph.",
    medium:"The graph on its own, graphs in two parts, and trips that come back. The steps on request.",
    spicy:"From a table, the same story told the other way round, and how direct and inverse variation change. The steps come only after you check." },
  dc:{ sweet:"Plan the graph, then drag it into place. Its steps move as you draw.",
    mild:"The words use names, such as decreasing at an increasing rate. The steps still move as you draw.",
    medium:"Two or three parts, containers that fill, and trips. No steps to help.",
    spicy:"Longer trips, the other side of a story, and graphs that say something they shouldn’t." },
  mix:{ sweet:"Which kind of variation is it? How is it changing? One idea at a time, and two that join them.",
    mild:"Find k, read a conversion graph, name how something changes, and draw it.",
    medium:"Equations, graphs and stories from both topics, and how each kind of variation changes.",
    spicy:"Every kind of question from both topics. Some need two ideas at once." }
});
Object.assign(SUB, { hc:"Ten questions on rates of change: which way does it go, and what do its steps do?", dc:"Ten questions on drawing a graph from words. Only three things are marked: where it starts, which way it goes, and where it is steepest.", mix:"Ten questions on direct and inverse variation, conversion graphs and rates of change." });
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.ratesQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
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
  function toggle(on, quiet){
    if(!allowed) return;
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
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items, score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length, cats = {};
  counted.forEach(it => it.steps.forEach(s => partsOf(s).forEach(([c, ok]) => { cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(ok) cats[c][0]++; })));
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"ratios-rates", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__ROC__ = { readRoot, readV, sameV, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
