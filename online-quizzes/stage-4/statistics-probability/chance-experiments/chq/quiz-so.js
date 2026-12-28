/* =====================================================================
   CHANCE EXPERIMENTS — STUDENT QUIZZES (2026-12-28)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/chance-quiz/parts/*.js, the card, the marking and the page
   of the Multistage Probability family (tools/probability-a-quiz, which
   has them from tools/fractions-quiz and tools/linear-quiz), the shared
   calculator (tools/quiz-frame/calc), and the engines of the teaching
   tools Are You In? (ENG.ai), Which Bag? (ENG.wg), Everyone Else (ENG.ee)
   and Count It or Try It? (ENG.ct), cut and wrapped by engines.py. Fix an
   engine in its tool (or in tools/chance or tools/relate), then re-run
   tools/chance-quiz/build.py.

   Five pages, one engine (window.CHQ.scope): Sample Space and Chance (ss)
   · Sharing Out 1 (so) · Complementary Events (ce) · Expected and Observed
   (eo) · Mixed (mix). Each runs Sweet to Spicy, ten questions.
   Stage 4: MA4-PRO-C-01.

   Many answers are MADE: people are tapped, a wheel is painted, a bag or a
   call is chosen so that it fits. Any right answer is right: the answer is
   tested, never compared with ours.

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
const CFG = Object.assign({ scope:"mix", tool:"chance-experiments-mixed-student-quiz", title:"Chance Experiments: Mixed", short:"Mixed", mastery:"chance-experiments-mixed" }, window.CHQ || {});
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
const SETQ = { form:"f", lvl:"b", cmp:false };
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
ENG.wg = (function(HOOK){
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
  const STORE = "mmt.whichbag.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Comparing chances", 2:"Making a chance", 3:"The chances add up to 1", 4:"Checking chances" };
  const SET0 = { tab:1, lvl:"a", form:"f" };
  const IC = {
    bag:`<path d="M9 7C5 10 3.500 14 4.500 18Q5 21 12 21Q19 21 19.500 18C20.500 14 19 10 15 7Z"/><path d="M8.500 3.500Q12 5 15.500 3.500L15 7H9Z"/><circle cx="10" cy="15.500" r="1.600"/><circle cx="14.500" cy="15.500" r="1.600"/>`,
    fix:`<path d="M4 9h8M8 5v8"/><path d="M14 17h7"/><circle cx="17.500" cy="7" r="3"/><circle cx="7" cy="18.500" r="2.500"/>`,
    whl:`<circle cx="12" cy="12" r="9"/><path d="M12 12V3M12 12L19.800 16.500M12 12L5 17.700"/>`,
    tab:`<rect x="3.500" y="4" width="17" height="16" rx="2"/><path d="M3.500 9.300h17M3.500 14.700h17M14 4v16"/>`
  };
  const LVW = { a:"Getting started", b:"Core", c:"Going further" };
  const outcomeOf = () => ["MA4-PRO-C-01", "Solves problems involving the probabilities of simple chance experiments"];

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


  /* ================= chance/say.js: what is said, and words in a small place (the Stage 4 Probability series) =================
     After chance.js. The same small helpers are in venn.js, twopics.js and andor.js, for the tools that need all of those: include this file or those, not both.
       bubS(sp, key, box, words, o) the announcer and what is said, in one or two lines · bubH(box) the room it needs (always the same, so nothing under it moves)
       fitW(words, width, size) one line or two, smaller if they have to be → { L, fs, w } · linesS(W, x, y, colour) draws them · lineUp two lines about as long as each other
       inR(r, p, more) is the point in the box? · midY() on a tall narrow board a picture sits nearer the question than the bottom
     ================= */
  function lineUp(t, w1, fs){ const all = txW(t, fs, "ui"); if(all <= w1) return [t]; const W = t.split(" "); let best = null; for(let i = 1; i < W.length; i++){ const a = W.slice(0, i).join(" "), b = W.slice(i).join(" "), m = Math.max(txW(a, fs, "ui"), txW(b, fs, "ui")); if((a.match(/~/g) || []).length % 2) continue; if(!best || m < best[0]) best = [m, [a, b]]; } return best ? best[1] : [t]; }
  const midY = () => G.wide || G.card ? .5 : .2;
  function fitW(t, w, fs, min){ let f = fs, L = lineUp(t, w, f), m = Math.max(...L.map(z => txW(z, f, "ui"))); if(m > w){ f = Math.max(min || (G.card ? 6 : 9.6), f * w / m); L = lineUp(t, w, f); } return { L, fs:f, w:Math.max(...L.map(z => txW(z, f, "ui"))) }; }
  const linesS = (W, x, y, c) => W.L.map((t, j) => oneText(x, y + W.fs * .35 + (j - (W.L.length - 1) / 2) * W.fs * 1.18, t, W.fs, "middle", "ui", c, 1, false)).join("");
  const midR = r => [r.x + r.w / 2, r.y + r.h / 2], inR = (r, p, m) => p[0] >= r.x - (m || 0) && p[0] <= r.x + r.w + (m || 0) && p[1] >= r.y - (m || 0) && p[1] <= r.y + r.h + (m || 0);
  const bubH = b => G.u * (b.w < G.u * 26 ? 4.5 : 3.7);
  function bubS(sp, key, b, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, H = o.h || bubH(b), mw = u * 3.1, x = b.x + mw, w = b.w - mw - 2, y = b.y + u * .2, h = H - u * .4, my = y + h * .56, s = u / 16; let fs = ft(1.6), L = lineUp(t, w - u * 1.6, fs), m = Math.max(...L.map(z => txW(z, fs, "ui")));
    while((m > w - u * 1.4 || L.length * fs * 1.25 > h - u * .3) && fs > 9){ fs *= .96; L = lineUp(t, w - u * 1.6, fs); m = Math.max(...L.map(z => txW(z, fs, "ui"))); }
    sp.push(rawS(key + "b", `<path d="M${f1(x + u * .2)} ${f1(my - u * .5)}L${f1(x - u * .55)} ${f1(my)}L${f1(x + u * .2)} ${f1(my + u * .5)}Z" fill="#7c3aed"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="#fff" stroke="#7c3aed" stroke-width="2.6"/><path d="M${f1(x + 1.4)} ${f1(my - u * .42)}V${f1(my + u * .42)}" stroke="#fff" stroke-width="3.4"/>
      <g transform="translate(${f1(b.x + u * 1.2)} ${f1(my)}) scale(${(s * 1.12).toFixed(3)})"><path d="M-13 -5H-6L9 -14V14L-6 5H-13Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M-11 6L-8.500 15H-4L-6 6" fill="#a78bfa" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 -6Q16 0 13 6" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/></g>`, { z:2, o:op }));
    for(let i = 0; i < 2; i++){ const z = L[i]; if(z) sp.push(txS(`${key}t${i}_${t}`, x + w / 2, y + h / 2 + fs * .35 + (L.length > 1 ? (i - .5) * fs * 1.24 : 0), z || "", { cls:"ui", fs, c:COL.ink, fix:true, own:true, halo:false, o:op, fo:[0, .3], fi:[.35, .8] })); }
    return H;
  }


  /* ================= chance/onebar.js: one bar from 0 to 1, shared by all the outcomes (the Stage 4 Probability series) =================
     After chance.js and say.js. Every outcome has a part of the bar, and all the parts together make 1. Slide the parts that are in to the front, and where they end is the chance.
       barF(box, n, o) a bar cut into n equal parts, at the bottom of its box: o = { top: room above it for the chance, h: how thick, bot: room for 0 and 1 under it } (all in units of the text) → F, with X(v) where a chance is
       barS(sp, key, F, P, o) the parts: P = [{ at: place 0 to n − 1 (between two places while it moves), f: colour, c: edge, v: what it says, up: how far it is lifted, z }] · endsB the 0 and 1 under it, impossible and certain
       packB(L) the places when those that are in go first (L = [true, false, …]); the order stays the same otherwise
       markB(sp, key, F, n, d, o) the chance n out of d, above the end of the parts that are in · tgtB a dashed line at a chance to aim for
       ropeF(box) a rope from 0 to 1 to peg cards on · ropeS draws it · pegsS(sp, key, F, C, o) the cards: C = [{ v: where on the rope, w: words, sub: words under them, c: colour, on: picked up }] → the box of each card
     ================= */
  const PBC = { o:["#fef9c3", "#ca8a04"], g:["#4ade80", "#166534"], p:["#c4b5fd", "#6d28d9"], t:["#5eead4", "#0f766e"], d:["#f9a8d4", "#be185d"], w:["#ffffff", "#94a3b8"] };
  function barF(b, n, o){ o = o || {}; const u = G.u, pad = u * .7, h = u * (o.h || 2), y = b.y + b.h - u * (o.bot == null ? 1.7 : o.bot) - h, x = b.x + pad, w = b.w - 2 * pad; return { x, y, w, h, n, pw:w / n, X:v => x + v * w, b }; }
  const barR = o => (o && o.top != null ? o.top : 3) + (o && o.h || 2) + (o && o.bot != null ? o.bot : 1.7);   /* the room a bar needs, in units of the text */
  function packB(L){ const a = []; let i = 0; L.forEach((v, j) => { if(v) a[j] = i++; }); L.forEach((v, j) => { if(!v) a[j] = i++; }); return a; }
  function barS(sp, key, F, P, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const fs = Math.min(F.h * .62, F.pw * .62), tx = !G.card && fs >= 8.6 && o.tx !== false, r = Math.min(4, F.pw * .2), one = (p, i) => { const x = F.x + p.at * F.pw, y = F.y - (p.up || 0) * F.h; void i; return `<rect x="${f1(x + .6)}" y="${f1(y)}" width="${f1(Math.max(1, F.pw - 1.2))}" height="${f1(F.h)}" rx="${f1(r)}" fill="${p.f || PBC.o[0]}" stroke="${p.c || PBC.o[1]}" stroke-width="1.3"/>${tx && p.v != null ? `<text x="${f1(x + F.pw / 2)}" y="${f1(y + F.h / 2 + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(String(p.v))}</text>` : ""}`; };
    sp.push(rawS(key, P.slice().sort((a, z) => (a.z || 0) - (z.z || 0)).map(one).join(""), { z:1, o:op }));
  }
  /* 0 and 1 are always written as numbers, whatever the other chances are written as */
  function endsB(sp, key, F, o){
    o = o || {}; const u = G.u, y = F.y + F.h + u * 1.35, fs = ft(1.02), op = o.o == null ? 1 : o.o, f2 = ft(.88), T = { fix:true, own:true, halo:false, o:op }, H = S.set.form === "p" ? ["0%", "100%"] : ["0", "1"], w0 = txW(H[0], fs), w1 = txW(H[1], fs);
    sp.push(rawS(key + "l", `<path d="M${f1(F.x)} ${f1(F.y + F.h)}v${f1(u * .42)}M${f1(F.x + F.w)} ${f1(F.y + F.h)}v${f1(u * .42)}" stroke="${COL.line}" stroke-width="2"/>`, { z:1, o:op }));
    sp.push(txS(key + "0", F.x - u * .3, y, H[0], Object.assign({ a:"start", fs, c:COL.line }, T)), txS(key + "1", F.x + F.w + u * .3, y, H[1], Object.assign({ a:"end", fs, c:COL.line }, T)));
    if(o.words !== false) sp.push(txS(key + "a", F.x + w0 + u * .15, y, "impossible", Object.assign({ cls:"ui", a:"start", fs:f2, c:COL.muted }, T)), txS(key + "b", F.x + F.w - w1 - u * .15, y, "certain", Object.assign({ cls:"ui", a:"end", fs:f2, c:COL.muted }, T)));
  }
  /* n out of d as it is counted, and its shorter name: 7/28 = 1/4, or 7/28 = 25%. Its middle at (x, y), kept between lo and hi */
  function chancS(sp, key, x, y, n, d, o){
    o = o || {}; const fs = o.fs || ft(1.12), c = o.c || COL.ink, op = o.o == null ? 1 : o.o, q = rat(n, d), e = S.set.form !== "f" && ends10(q) ? cT(q) : q.d === 1 || q.d === d ? (q.d === 1 ? String(q.n) : null) : q, W1 = fracW(n, d, fs), we = e == null ? 0 : txW(" = ", fs) + (typeof e === "string" ? txW(e, fs * 1.08) : fracW(e.n, e.d, fs)), W = W1 + (o.short ? 0 : we), X0 = clamp(x - W / 2, o.lo == null ? -1e9 : o.lo, (o.hi == null ? 1e9 : o.hi) - W); if(op <= .003) return { x0:X0, x1:X0 + W, w:W };
    sp.push(rawS(key + "bg", `<rect x="${f1(X0 - fs * .25)}" y="${f1(y - fs * 1.12)}" width="${f1(W + fs * .5)}" height="${f1(fs * 2.24)}" rx="${f1(fs * .35)}" fill="#fff" opacity=".9"/>`, { z:2, o:op })); fracS(sp, `${key}f${n}_${d}`, X0 + W1 / 2, y, n, d, { fs, c, o:op, halo:false });
    if(e != null && !o.short){ const xe = X0 + W1 + txW(" = ", fs) / 2; sp.push(txS(key + "e", xe, y + fs * .35, "=", { fs, c, fix:true, own:true, halo:false, o:op })); if(typeof e === "string") sp.push(txS(key + "s" + e, X0 + W, y + fs * .37, e, { a:"end", fs:fs * 1.08, c, fix:true, own:true, halo:false, o:op })); else fracS(sp, `${key}g${e.n}_${e.d}`, X0 + W - fracW(e.n, e.d, fs) / 2, y, e.n, e.d, { fs, c, o:op, halo:false }); }
    return { x0:X0, x1:X0 + W, w:W };
  }
  function markB(sp, key, F, n, d, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .003) return; const c = o.c || "#166534", x = F.X(o.v == null ? n / d : o.v), y0 = F.y - u * .15, y1 = F.y - u * .75;
    sp.push(rawS(key + "p", `<path d="M${f1(x)} ${f1(F.y + F.h)}V${f1(y1)}" stroke="${c}" stroke-width="3"/><path d="M${f1(x - u * .42)} ${f1(y1 - u * .1)}H${f1(x + u * .42)}L${f1(x)} ${f1(y0)}Z" fill="${c}"/>`, { z:2, o:op })); if(o.num !== false) chancS(sp, key, x, F.y - u * 2, n, d, { c, o:op * (o.no == null ? 1 : o.no), lo:F.x - u * .3, hi:F.x + F.w + u * .3, fs:o.fs });
  }
  function tgtB(sp, key, x, y0, y1, o){ o = o || {}; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(y1)}" stroke="${o.c || "#db2777"}" stroke-width="3.4" stroke-dasharray="7 5"/>`, { z:3, o:o.o })); }

  /* ---------------- a rope, and cards pegged to it ---------------- */
  function ropeF(b, o){ o = o || {}; const u = G.u, pad = u * 1.2, x = b.x + pad, w = b.w - 2 * pad, y = b.y + u * (o.top == null ? 1 : o.top); return { x, w, y, b, X:v => x + v * w, V:px => clamp((px - x) / w, 0, 1), sag:u * .5 }; }
  const ropeY = (F, v) => F.y + F.sag * 4 * v * (1 - v);
  function ropeS(sp, key, F, o){
    o = o || {}; const u = G.u, x0 = F.x - u * .9, x1 = F.x + F.w + u * .9, P = []; for(let i = 0; i <= 24; i++) P.push(`${f1(F.X(i / 24))} ${f1(ropeY(F, i / 24))}`); let t = ""; if(o.n) for(let i = 0; i <= o.n; i++){ const v = i / o.n; t += `M${f1(F.X(v))} ${f1(ropeY(F, v) - u * .28)}v${f1(u * .56)}`; }
    sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(F.y - u * .35)}L${P.join("L")}L${f1(x1)} ${f1(F.y - u * .35)}" fill="none" stroke="#b45309" stroke-width="${f1(Math.max(3, u * .24))}" stroke-linecap="round" stroke-linejoin="round"/>${t ? `<path d="${t}" stroke="#92400e" stroke-width="1.8" opacity="${(o.no == null ? 1 : o.no).toFixed(2)}"/>` : ""}<circle cx="${f1(x0)}" cy="${f1(F.y - u * .35)}" r="${f1(u * .3)}" fill="#475569"/><circle cx="${f1(x1)}" cy="${f1(F.y - u * .35)}" r="${f1(u * .3)}" fill="#475569"/>`, { z:1 }));
  }
  /* the ends and the middle of the rope, written above it */
  function ropeE(sp, key, F){ const u = G.u, fs = ft(1.05), f2 = ft(.88), y = F.y - u * .95, T = { fix:true, own:true, halo:false }, H = S.set.form === "p" ? ["0%", "50%", "100%"] : S.set.form === "d" ? ["0", "0.5", "1"] : ["0", "½", "1"]; sp.push(txS(key + "0", F.x - u * .5, y, H[0], Object.assign({ a:"start", fs, c:COL.line }, T)), txS(key + "a", F.x - u * .5 + txW(H[0], fs) + u * .4, y, "impossible", Object.assign({ a:"start", cls:"ui", fs:f2, c:COL.muted }, T)), txS(key + "h", F.X(.5), y + F.sag * .6, H[1], Object.assign({ fs, c:COL.line }, T)), txS(key + "1", F.x + F.w + u * .5, y, H[2], Object.assign({ a:"end", fs, c:COL.line }, T)), txS(key + "b", F.x + F.w + u * .5 - txW(H[2], fs) - u * .4, y, "certain", Object.assign({ a:"end", cls:"ui", fs:f2, c:COL.muted }, T))); }
  /* how big a card is: all of them the same height. o = { w: the widest it may be, sub: is there a line under the words? } */
  function cardZ(C, o){ const u = G.u, fs = ft(.98), mw = o.w, W = C.map(c => fitW(c.w, mw - u * .8, fs)), f = Math.min(...W.map(z => z.fs)); W.forEach(z => { z.fs = f; z.w = Math.max(...z.L.map(t => txW(t, f, "ui"))); }); const n = Math.max(...W.map(z => z.L.length)); return { W, h:n * f * 1.18 + u * .7 + (o.sub ? ft(.95) * 1.3 : 0), ws:W.map((z, i) => Math.max(z.w, C[i].sub ? txW(C[i].sub, ft(.95), "ui") : 0) + u * .95), fs:f }; }
  function cardH2(x, y, w, h, W, o){ const u = G.u, c = PBC[o.c || "w"], sb = o.sub ? ft(.95) * 1.3 : 0, cy = y + (h - sb) / 2; return `<g${o.o != null && o.o < 1 ? ` opacity="${o.o.toFixed(2)}"` : ""}><rect x="${f1(x - w / 2)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .4)}" fill="${c[0]}" stroke="${o.on ? "#db2777" : c[1]}" stroke-width="${o.on ? 4 : 2}"/>${linesS(W, x, cy, COL.ink)}${o.sub ? oneText(x, y + h - u * .42, o.sub, ft(.95), "middle", "ui", o.sc || COL.muted, 1, false) : ""}</g>`; }
  /* cards on the rope: one that would cover another hangs lower. C: { v, w, sub, c, on, o, free: [x, y] while it is being carried } */
  function pegsS(sp, key, F, C, o){
    o = o || {}; const u = G.u, Z = cardZ(C, { w:o.w || Math.min(u * 8.4, F.b.w * .3), sub:o.sub }), lo = F.b.x + 2, hi = F.b.x + F.b.w - 2, B = [], ord = C.map((c, i) => i).filter(i => C[i].v != null && !C[i].free).sort((a, z) => C[a].v - C[z].v), lv = [], done = [];
    ord.forEach(i => { const w = Z.ws[i], x = clamp(F.X(C[i].v), lo + w / 2, hi - w / 2); let l = 0; while(done.some(d => d.l === l && Math.abs(d.x - x) < (d.w + w) / 2 + u * .25) && l < 5) l++; done.push({ x, w, l }); lv[i] = l; const y = F.y + F.sag + u * .85 + l * (Z.h + u * .35); B[i] = { x:x - w / 2, y, w, h:Z.h }; });
    let s = ""; ord.slice().sort((a, z) => lv[z] - lv[a]).forEach(i => { const c = C[i], x = F.X(c.v), yr = ropeY(F, c.v), b = B[i], xc = b.x + b.w / 2, e = PBC[c.c || "w"][1]; s += `<path d="M${f1(x)} ${f1(yr)}L${f1(clamp(x, b.x + u * .4, b.x + b.w - u * .4))} ${f1(b.y + 2)}" stroke="${e}" stroke-width="1.8" opacity="${(c.o == null ? 1 : c.o).toFixed(2)}"/>`; void xc; });
    ord.forEach(i => { const c = C[i], b = B[i]; s += cardH2(b.x + b.w / 2, b.y, b.w, b.h, Z.W[i], { c:c.c, sub:c.sub, on:c.on, o:c.o, sc:c.sc }) + `<rect x="${f1(F.X(c.v) - u * .2)}" y="${f1(ropeY(F, c.v) - u * .5)}" width="${f1(u * .4)}" height="${f1(u * 1.05)}" rx="${f1(u * .12)}" fill="#fcd34d" stroke="#92400e" stroke-width="1.6" opacity="${(c.o == null ? 1 : c.o).toFixed(2)}"/>`; });
    C.forEach((c, i) => { if(c.free){ const w = Z.ws[i]; B[i] = { x:c.free[0] - w / 2, y:c.free[1], w, h:Z.h }; s += cardH2(c.free[0], c.free[1], w, Z.h, Z.W[i], { c:c.c, on:c.on }); } }); sp.push(rawS(key, s, { z:2 })); return { B, Z };
  }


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


  /* ================= chance/stage4.js: small things that every tool in the Stage 4 Probability series uses =================
     After chance.js, play.js, share.js and say.js. (Are You In? was built first and has its own copies, so don't include this file there.)
       sw(L, id, d) what a hands-on step keeps for this question · idC(k) the step the board shows, with the first step behind the question card
       cE(n, d) a chance as it is counted, and its other name: 3/8 = 37.5% · pL(what, n, d, o) a line of working, P(red) = 3/8 · tQ(q) a chance in a sentence on the board (½, 0.5 or 50%), hQ(q) the same as HTML
       askF a question whose choices are chances, no two worth the same · askZ whole numbers, smallest first, nought allowed · askK choices that keep their order: askK(q, [[words, reason], …], which is right, o)
       TEAM, TMK, TMC, tmT(points), tmN(i) the two teams · low, uw a first letter in lower or upper case
       seedR(…), pkR(r, list), shR(r, list) a random number maker that is the same for the same words, a pick and a shuffle · aboveB(box, top, bottom) what is left of a box
     ================= */
  const sw = (L, id, d) => L.P[id] || (L.P[id] = Object.assign({ on:[], ok:0, msg:"", good:0, tries:0 }, d || {}));
  const idC = k => k < 1 && ST[1] ? ST[1].id : idAt(k);
  const cE = (n, d) => { const q = rat(n, d), f = S.set.form; return `${FR(n, d)}${f !== "f" && ends10(q) ? ` = ${cT(q)}` : q.d === 1 ? ` = ${q.n}` : q.d < d ? ` = ${FR(q.n, q.d)}` : ""}`; };
  const pL = (what, n, d, o) => LINE(`P(${what}) = ${cE(n, d)}`, o), low = s => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s, uw = s => s.charAt(0).toUpperCase() + s.slice(1);
  const tQ = q => formOf(q) === "f" ? VF[`${q.n}/${q.d}`] || cT(q, "f") : cT(q), hQ = q => cH(q);
  /* the value of a choice (a fraction, a decimal or a percentage), so that 6/12 and 1/2 are never both there */
  const valH = h => { const t = String(h).replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, "$1/$2").replace(/<[^>]+>/g, "").split("=")[0].trim(); let m = t.match(/^([\d.]+)\/([\d.]+)$/); if(m) return +m[1] / +m[2]; m = t.match(/^([\d.]+)(%?)$/); return m ? +m[1] / (m[2] ? 100 : 1) : null; };
  const askF = (q, L, o) => { const V = []; return askD(q, L.filter(z => { if(!z) return false; const v = valH(z[0]); if(v == null) return true; if(!isFinite(v) || V.some(w => Math.abs(w - v) < 1e-9)) return false; V.push(v); return true; }), o); };
  function askZ(q, L, o){ const seen = [], keep = []; L.forEach(z => { if(!z || z[0] < 0 || !isInt(z[0]) || seen.includes(z[0]) || keep.length >= 3) return; seen.push(z[0]); keep.push(z); }); const s = keep.slice().sort((a, b) => a[0] - b[0]), why = {}; s.forEach((z, i) => { why["abc"[i]] = z[1]; }); return Object.assign({ q, opts:s.map((z, i) => ["abc"[i], vs(z[0])]), ok:"abc"[s.indexOf(keep[0])], why, keep:true, ms:1700 }, o || {}); }
  const askK = (q, L, i, o) => { const why = {}; L.forEach((z, j) => { why["abc"[j]] = z[1]; }); return Object.assign({ q, opts:L.map((z, j) => ["abc"[j], z[0]]), ok:"abc"[i], why, keep:true, ms:1300 }, o || {}); };
  const TEAM = ["Team Star", "Team Moon"], TMK = ["★", "☾"], TMC = ["p", "t"], tmT = P => `<div class="tiles">${tile(`${TMK[0]} Star`, P[0], "tm0")}${tile(`${TMK[1]} Moon`, P[1], "tm1")}</div>`, tmN = i => `<b class="tm${i}" style="white-space:nowrap">${TMK[i]} ${TEAM[i].slice(5)}</b>`;
  const aboveB = (b, H, up) => ({ x:b.x, y:b.y + H, w:b.w, h:Math.max(30, b.h - H - up) });
  const seedR = (...a) => sRng(hashS(a.join("|"))), pkR = (r, a) => a[Math.floor(r() * a.length)], shR = (r, a) => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };


  /* ================= chance/shares.js: parts of different sizes that share 1 (the Stage 4 Probability series) =================
     After onebar.js, bag.js (cntS, cntW) and stage4.js. A wheel, a bar and a table are three ways to show the same chances.
       a chance as it is written: { n, d } counted, so it follows the setting (3/10, 0.3 or 30%) · { t:"0.3" } always these words · { f:[1, 2] } always a fraction → chH as HTML, chW its width, chS on the board, chV its value as a rat
       SHC colours for parts, [fill, edge]
       wheelF(box, bar) the wheel and the bar it unrolls into · wheelS(sp, key, F, P, t, o) t = 0 a wheel, 1 a bar: the rim is cut at the bottom, and the top stays where it is. P = [{ v: how much of 1, c: colour, h: chance, w: words, q: covered }], o = { D: marks for D equal small parts, turn }
       partB(sp, key, F, P, o) the parts end to end on a bar from barF; past 1 they are striped · legS(sp, key, box, P, o) a list: colour, words, chance
       gotS(sp, key, F, k, n, o) what we got: a thin bar under the other one, k out of n · longB(box, top) a bar with room past 1
     ================= */
  const SHC = { r:["#fca5a5", "#b91c1c"], b:["#93c5fd", "#1d4ed8"], y:["#fde047", "#a16207"], g:["#86efac", "#15803d"], p:["#d8b4fe", "#7e22ce"], n:["#e2e8f0", "#475569"] };
  const chV = h => h.t != null ? readNum(h.t.replace(/\u2212/g, "-")).x.q : h.f ? rat(h.f[0], h.f[1]) : rat(h.n, h.d);
  const chH = h => h.t != null ? `<span class="nw">${h.t}</span>` : h.f ? fH(h.f[0], h.f[1]) : S.set.form === "f" || !ends10(rat(h.n, h.d)) ? (h.n === 0 ? "0" : h.n === h.d ? "1" : fH(h.n, h.d)) : cH(rat(h.n, h.d));
  const chF = h => h.t == null && (h.f || S.set.form === "f" && h.n !== 0 && h.n !== h.d || !ends10(rat(h.n, h.d))), chN = h => h.f ? h.f : [h.n, h.d];
  function chW(h, fs){ if(!chF(h)) return txW(h.t != null ? h.t : cT(rat(h.n, h.d)), fs); const [n, d] = chN(h); return fracW(vs(Math.abs(n)), vs(d), fs * .9) + (n < 0 ? txW(MINUS, fs) : 0); }
  function chS(sp, key, x, y, h, o){ o = o || {}; const fs = o.fs || ft(1), c = o.c || COL.ink, op = o.o == null ? 1 : o.o, z = o.z == null ? 3 : o.z; if(!chF(h)){ const t = h.t != null ? h.t : cT(rat(h.n, h.d)); sp.push(txS(`${key}t${t}`, x, y + fs * .36, t, { fs, c, o:op, z, fix:true, own:true, halo:false })); return; } const [n, d] = chN(h), W = chW(h, fs), m = n < 0 ? txW(MINUS, fs) : 0; if(m) sp.push(txS(key + "m", x - W / 2, y + fs * .36, MINUS, { a:"start", fs, c, o:op, z, fix:true, own:true, halo:false })); fracS(sp, `${key}f${n}_${d}`, x + m / 2, y, vs(Math.abs(n)), vs(d), { fs:fs * .9, c, o:op, z, halo:false }); }

  /* ---------------- a wheel that unrolls ---------------- */
  function wheelF(b, B, o){ o = o || {}; const u = G.u, r = Math.min(b.w, b.h) / 2 - u * (o.pad == null ? .7 : o.pad); return { x:o.x == null ? b.x + b.w / 2 : o.x, y:b.y + b.h / 2 + u * .25, r, th:Math.min(r * .42, u * 2.4), B }; }
  function wheelS(sp, key, F, P, t, o){
    o = o || {}; const { r, th, B } = F, op = o.o == null ? 1 : o.o; if(op <= .003) return; const a = ease(seg(t, 0, .22)), e = ease(seg(t, .2, 1)), rm = r - th / 2, L = lerp(2 * Math.PI * rm, B ? B.w : 1, e), Th = 2 * Math.PI * (1 - e), flat = Th < .004, R = flat ? 0 : L / Th, h = lerp(th, B ? B.h : th, e), tx = lerp(F.x, B ? B.x + B.w / 2 : 0, e), ty = lerp(F.y - rm, B ? B.y + B.h / 2 : 0, e), di = lerp(-rm, -h / 2, a);
    const at = (s, d) => { if(flat) return [tx + (s - .5) * L, ty - d]; const f = (s - .5) * Th; return [tx + (R + d) * Math.sin(f), ty + R - (R + d) * Math.cos(f)]; }, sw2 = Math.max(1.6, G.u * .1); let s0 = 0, g = "", tk = ""; const mid = [];
    P.forEach((p, i) => { const s1 = s0 + p.v, n = Math.max(2, Math.ceil(p.v * 64)), o1 = [], i1 = []; for(let j = 0; j <= n; j++){ const s = lerp(s0, s1, j / n); o1.push(at(s, h / 2)); i1.unshift(at(s, di)); } if(p.v > 1e-6) g += `<path d="M${o1.concat(i1).map(z => `${f1(z[0])} ${f1(z[1])}`).join("L")}Z" fill="${p.q ? "#f1f5f9" : SHC[p.c][0]}" stroke="${p.q ? "#94a3b8" : SHC[p.c][1]}" stroke-width="${f1(sw2)}" stroke-linejoin="round"${p.q ? ` stroke-dasharray="6 4"` : ""}/>`; mid.push([at((s0 + s1) / 2, lerp(-rm * .32, 0, a)), p.v]); s0 = s1; });
    if(o.D && o.dt !== 0) for(let i = 0; i < o.D; i++){ const p = at(i / o.D, h / 2), q = at(i / o.D, lerp(h / 2 - th * .42, h / 2 - h * .3, e)); tk += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
    sp.push(rawS(key, g + (tk ? `<path d="${tk}" stroke="#334155" stroke-width="1.6" opacity="${((o.dt == null ? 1 : o.dt) * .75).toFixed(2)}"/>` : "") + (a < 1 ? `<circle cx="${f1(F.x)}" cy="${f1(F.y)}" r="${f1(r * .09 * (1 - a))}" fill="#0f172a"/>` : ""), { z:o.z == null ? 1 : o.z, o:op }));
    if(!G.card && o.ptr !== false && a < 1) sp.push(rawS(key + "p", `<path d="M${f1(F.x - G.u * .55)} ${f1(F.y - r - G.u * .75)}H${f1(F.x + G.u * .55)}L${f1(F.x)} ${f1(F.y - r + G.u * .35)}Z" fill="#0f172a" stroke="#fff" stroke-width="1.6"/>`, { z:3, o:op * (1 - a) }));
    /* the chance of each part, where there is room for it */
    P.forEach((p, i) => { if(!p.h || p.q || o.nums === false) return; const f = Math.min(ft(1.05), th * .8), w = chW(p.h, f), room = lerp(p.v * 2 * Math.PI * r * .66, p.v * (B ? B.w : 1), e) * .9; if(w < room && p.v > .045) chS(sp, `${key}n${i}`, mid[i][0][0], mid[i][0][1], p.h, { fs:f, o:op, z:3 }); });
    return { at, mid };
  }

  /* ---------------- the parts, end to end ---------------- */
  /* where the chance of a part goes, and the room for it: not under the post at 1 */
  const clr1 = (X, a, b) => { if(a >= 1 - 1e-9 || b <= 1 + 1e-9) return [(X(a) + X(b)) / 2, X(b) - X(a)]; const l = X(1) - X(a), r = X(b) - X(1); return l >= r ? [(X(a) + X(1)) / 2, l - 2] : [(X(1) + X(b)) / 2, r - 2]; };
  const longB = (b, top, end) => { const u = G.u, pad = u * .7, h = u * 2.5, w = (b.w - 2 * pad) / (end || 1.35), y = b.y + b.h - u * 1.7 - h, x = b.x + pad; void top; return { x, y, w, h, n:1, pw:w, X:v => x + v * w, b }; };
  function partB(sp, key, F, P, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return []; const u = G.u; let s = "", at = o.from || 0; const M = [], id = `st${key}${qKey}${G.card ? "c" : ""}`; s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="4" fill="#fff" stroke="${COL.line}" stroke-width="2.2"${o.base === false ? ` opacity="0"` : ""}/>`;
    P.forEach((p, i) => { const e = p.e == null ? 1 : p.e, v = p.v, x0 = F.X(at), x1 = F.X(at + v); M.push([(x0 + x1) / 2, F.y + F.h / 2, x1 - x0, at, at + v]); at += v; if(e <= 0 || v <= 0) return; const y = F.y - (1 - e) * u * 2.4, c = p.q ? ["#f8fafc", "#db2777"] : SHC[p.c]; s += `<g opacity="${Math.min(1, e * 1.6).toFixed(2)}"><rect x="${f1(x0 + .8)}" y="${f1(y + .8)}" width="${f1(Math.max(1, x1 - x0 - 1.6))}" height="${f1(F.h - 1.6)}" rx="3" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"${p.q ? ` stroke-dasharray="6 4"` : ""}/></g>`; });
    if(at > 1 + 1e-9 && P.every(p => p.e == null || p.e >= 1)){ const x0 = F.X(1), x1 = F.X(at); let l = ""; for(let x = x0 - F.h; x < x1; x += 8){ const a = Math.max(x, x0), b = Math.min(x + F.h, x1); if(b > a) l += `M${f1(a)} ${f1(F.y + F.h - (a - x))}L${f1(b)} ${f1(F.y + F.h - (b - x))}`; } s += `<path id="${id}" d="${l}" stroke="#dc2626" stroke-width="2.2" opacity=".75"/><rect x="${f1(x0)}" y="${f1(F.y)}" width="${f1(x1 - x0)}" height="${f1(F.h)}" fill="none" stroke="#dc2626" stroke-width="3"/>`; }
    sp.push(rawS(key, s, { z:1, o:op })); P.forEach((p, i) => { if(!p.h || p.e != null && p.e < .98) return; const f = Math.min(ft(1.05), F.h * (chF(p.h) ? .47 : .62)), w = p.q ? txW("?", f * 1.2) : chW(p.h, f); const [x1, sp1] = clr1(F.X, M[i][3], M[i][4]); if(w < sp1 - 3){ M[i][0] = x1; if(p.q) sp.push(txS(`${key}q${i}`, M[i][0], M[i][1] + f * .42, "?", { fs:f * 1.2, c:"#be185d", fix:true, own:true, halo:false, o:op })); else chS(sp, `${key}h${i}`, M[i][0], M[i][1], p.h, { fs:f, o:op }); } }); return M;
  }
  /* a list of the parts: a square of colour, the words, and the chance at the end. o.hide(i): its chance is a question mark */
  function legS(sp, key, b, P, o){
    o = o || {}; const u = G.u, n = P.length, rh = Math.min(b.h / n, u * (o.rh || 2.7)), y0 = b.y + (b.h - rh * n) / 2, fs0 = Math.min(ft(1.15), rh * .5), cw = Math.max(...P.map(p => chW(p.h, fs0)), txW("?", fs0)) + u * .3, ww = b.w - u * 2 - cw, fs = Math.min(fs0, ...P.map(p => ww / txW(p.w, 1, "ui"))), R = [];
    P.forEach((p, i) => { const y = y0 + (i + .5) * rh, op = (o.o == null ? 1 : o.o) * (o.on && !o.on(i) ? .35 : 1); R.push({ x:b.x, y:y - rh / 2, w:b.w, h:rh }); sp.push(rawS(`${key}r${i}`, `<rect x="${f1(b.x)}" y="${f1(y - u * .55)}" width="${f1(u * 1.1)}" height="${f1(u * 1.1)}" rx="3" fill="${SHC[p.c][0]}" stroke="${SHC[p.c][1]}" stroke-width="2"/>${i ? `<path d="M${f1(b.x)} ${f1(y - rh / 2)}H${f1(b.x + b.w)}" stroke="#e2e8f0" stroke-width="1.4"/>` : ""}${o.bad && o.bad(i) ? `<rect x="${f1(b.x + b.w - cw - u * .15)}" y="${f1(y - rh * .46)}" width="${f1(cw + u * .3)}" height="${f1(rh * .92)}" rx="5" fill="#fee2e2" stroke="#dc2626" stroke-width="2.2"/>` : ""}`, { z:1, o:op }), txS(`${key}w${i}${p.w}`, b.x + u * 1.6, y + fs * .36, p.w, { a:"start", cls:"ui", fs, c:COL.ink, fix:true, own:true, halo:false, o:op })); if(o.nums !== false){ const xc = b.x + b.w - cw / 2; if(o.hide && o.hide(i)) sp.push(txS(`${key}q${i}`, xc, y + fs0 * .42, "?", { fs:fs0 * 1.25, c:"#be185d", fix:true, own:true, halo:false, o:op })); else chS(sp, `${key}c${i}`, xc, y, p.h, { fs:fs0, o:op * (o.no == null ? 1 : o.no) }); } }); return R;
  }
  /* what we got: a thin bar under the other one */
  function gotS(sp, key, F, k, n, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .003 || !n) return; const y = F.y + F.h + u * .16, h = u * (o.h || .82), v = k / n, c = o.c || SHC.r, x1 = F.X(v), fs = ft(.86), t = o.t || `${kn(k)} of ${kn(n)}`, w = txW(t, fs, "ui"), out = x1 + u * .4 + w < F.x + F.w; let l = ""; for(let x = F.x - h; x < x1; x += 6){ const a = Math.max(x, F.x), b = Math.min(x + h, x1); if(b > a) l += `M${f1(a)} ${f1(y + h - (a - x))}L${f1(b)} ${f1(y + h - (b - x))}`; }
    sp.push(rawS(key, `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(h)}" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.3"/><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(.5, x1 - F.x))}" height="${f1(h)}" rx="2" fill="#fff1f2" stroke="${c[1]}" stroke-width="1.6"/><path d="${l}" stroke="${c[1]}" stroke-width="1.7" opacity=".8"/>`, { z:1, o:op }));
    sp.push(txS(key + "t", out ? x1 + u * .4 : x1 - u * .3, y + h / 2 + fs * .36, t, { a:out ? "start" : "end", cls:"ui", fs, c:c[1], fix:true, own:true, halo:!out, cnt:true, o:op }));
  }


  /* larger text: the bags, the bars and the words share one board, so the text grows only as far as the board has room for */
  { const lb = layoutBoard; layoutBoard = () => { lb(); G.u = Math.max(G.u / G.fz, Math.min(G.u, G.H / 21)); }; }
  /* ================= a bag is [red, blue] ================= */
  const RB = { r:["#ef4444", "#991b1b"], b:["#bfdbfe", "#2563eb"] }, AB = ["A", "B"];
  const tB = z => z[0] + z[1], pR = z => rat(z[0], z[0] + z[1]), nOf = (n, d) => `<span class="nw">${vs(n)} of ${vs(d)}</span>`, isA = n => n === 1 ? "is" : "are", rW = (n, c) => `${n} ${c}`, bagT = z => `${z[0]} red, ${z[1]} blue`;
  /* 3 of 8, and what that is in decimals or percentages if that is how chances are written */
  const cntT = (n, d) => { const q = rat(n, d), f = S.set.form; return `${n} of ${d}${f === "f" ? "" : ends10(q) ? ` = ${cT(q)}` : ` ≈ ${f === "p" ? p0n(q) : vs(q.v, 2)}`}`; };
  /* the exact chance of 0, 1, … n reds in n draws (with logarithms, so that 1,000 draws don’t round to nothing), and the chance that one bag is ahead of another */
  const LFA = [0], lnF = n => { for(let i = LFA.length; i <= n; i++) LFA[i] = LFA[i - 1] + Math.log(i); return LFA[n]; };
  const pmf = (n, p) => { const o = [], a = Math.log(p), b = Math.log(1 - p); for(let k = 0; k <= n; k++) o.push(Math.exp(lnF(n) - lnF(k) - lnF(n - k) + k * a + (n - k) * b)); return o; };
  const ahead = (n, p, q) => { const a = pmf(n, p), b = pmf(n, q); let c = 0, s = 0; for(let k = 0; k <= n; k++){ s += a[k] * c; c += b[k]; } return s; };
  const hun = v => v >= .995 ? "almost every time" : v <= .005 ? "almost never" : `about ${Math.round(v * 100)} times in 100`;

  /* ---------------- on the board: a bag, and its bar ---------------- */
  /* the counters sit at the bottom of the bag, never bigger than mx */
  function bgF(b, n, mx){ const I = HOLD_.bag.in(b), F = blockIn(I, Math.max(1, n), { max:mx || 1e9 }); F.y = I.y + I.h - F.h; return Object.assign(F, { at:i => { const s = seat(F, i); return { x:s.x, y:s.y, s:F.p * .92, h:F.p * .92 }; } }); }
  function bgS(sp, key, b, F, L, o){
    o = o || {}; const u = G.u; sp.push(rawS(key + "h", HOLD_.bag.h(b), { z:0, o:o.o }), rawS(key + "i", L.map((c, i) => { if(o.skip && o.skip(i)) return ""; const p = F.at(i); return counterH(p.x, p.y, p.s, c, null, o.oi ? o.oi(i) : null); }).join(""), { z:1, o:o.o }));
    if(o.tag){ const w = u * 1.9, x = b.x + b.w * .06 + w / 2, y = b.y + u * 1.05; sp.push(rawS(key + "g", `<rect x="${f1(x - w / 2)}" y="${f1(y - u * .95)}" width="${f1(w)}" height="${f1(u * 1.9)}" rx="${f1(u * .45)}" fill="${o.win ? "#16a34a" : "#7c2d12"}"/>`, { z:2, o:o.o }), txS(key + "t", x, y + u * .5, o.tag, { cls:"ui", fs:u * 1.35, c:"#fff", fix:true, own:true, halo:false, z:3, o:o.o })); }
  }
  /* where the counters lie on the bar before the reds slide together: any order, but never with all the reds first */
  function mixP(z, r){ const n = tB(z), a = shR(r, [...Array(n).keys()]); if(z[0] < n && a.slice(0, z[0]).every(v => v < z[0])) a.push(a.shift()); return a; }
  const RH = 3.35, SH = 1.05;   /* the room for one bar and its words, and for what we got under it (in units of the text) */
  /* one bar with its words above it. o = { in: how many counters have landed, e: how far the reds have slid together, M, mt: cut again into M parts, num: the words at the end, got:[k, n], win } → the bar */
  function rowR(sp, key, b, nm, z, mp, o){
    o = o || {}; const u = G.u, B = barF({ x:b.x, y:b.y, w:b.w, h:RH * u }, 1, { h:1.6, bot:0 }), T = tB(z), pw = B.w / T, inn = o.in == null ? 1 : o.in, e = o.e || 0, fs = ft(1.02), ty = B.y - u * .5, line = pw > 5.4; let s = `<rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="4" fill="#fff" stroke="${COL.line}" stroke-width="2"/>`;
    const n = [...Array(T).keys()], A = i => inn >= 1 ? 1 : late(inn, mp[i], T, .55) >= 1 ? 1 : 0; if(e >= 1 && inn >= 1){ const x1 = B.X(z[0] / T), mt = o.mt || 0; let c1 = "", c2 = ""; s += `<rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="4" fill="${RB.b[0]}"/><path d="M${f1(x1)} ${f1(B.y)}H${f1(B.x + 4)}a4 4 0 0 0 -4 4V${f1(B.y + B.h - 4)}a4 4 0 0 0 4 4H${f1(x1)}Z" fill="${RB.r[0]}"/>`; for(let i = 1; i < T; i++) c1 += `M${f1(B.X(i / T))} ${f1(B.y)}v${f1(B.h)}`; if(o.M) for(let i = 1; i < o.M; i++) c2 += `M${f1(B.X(i / o.M))} ${f1(B.y)}v${f1(B.h)}`; s += `<path d="${c1}" stroke="#fff" stroke-width="${line ? 2 : 1}" opacity="${(1 - mt).toFixed(2)}"/>${o.M && mt > 0 ? `<path d="${c2}" stroke="#fff" stroke-width="${B.w / o.M > 9 ? 2 : 1.2}" opacity="${mt.toFixed(2)}"/>` : ""}<rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="4" fill="none" stroke="${COL.line}" stroke-width="2"/>`; }
    else s += n.sort((i, j) => (i < z[0] ? 1 : 0) - (j < z[0] ? 1 : 0)).map(i => { if(!A(i)) return ""; const at = lerp(mp[i], i, e), c = i < z[0] ? RB.r : RB.b, up = i < z[0] && e > 0 && e < 1 ? Math.sin(e * Math.PI) * .42 * B.h : 0; return `<rect x="${f1(B.x + at * pw + .7)}" y="${f1(B.y - up + .7)}" width="${f1(Math.max(1, pw - 1.4))}" height="${f1(B.h - 1.4)}" rx="${f1(Math.min(3, pw * .2))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.2"/>`; }).join("");
    if(e >= 1) s += `<path d="M${f1(B.X(z[0] / T))} ${f1(B.y - u * .3)}V${f1(B.y + B.h + u * .16)}" stroke="#0f172a" stroke-width="3"/>`; sp.push(rawS(key, s, { z:1, o:o.o }));
    const nw = o.num ? txW(o.num, fs, "ui") + u : 0, f2 = Math.min(fs, (B.w - nw) / txW(nm, 1, "ui")); sp.push(txS(`${key}n${nm}`, B.x, ty, nm, { a:"start", cls:"ui", fs:f2, c:o.win ? "#15803d" : COL.ink, fix:true, own:true, halo:false, o:o.o })); if(o.num) sp.push(txS(`${key}k${o.num}`, B.x + B.w, ty, o.num, { a:"end", cls:"ui", fs, c:o.win ? "#15803d" : COL.ink, fix:true, own:true, halo:false, o:(o.o == null ? 1 : o.o) * (o.no == null ? 1 : o.no) }));
    if(o.got && o.got[1]) gotS(sp, key + "g", B, o.got[0], o.got[1], { t:o.gt, o:o.go }); return B;
  }
  /* the room on the board, but on a tall screen never taller than r times its width: the picture stays together, near the question */
  const roomB = (k, r) => { const b = roomK(k); return b.h > b.w * r ? Object.assign({}, b, { h:b.w * r }) : b; };
  const tmsW = m => m === 2 ? "twice" : `${vs(m, 2)} times`;

  /* ================= tab 1: which bag? ================= */
  const L1 = { a:[{ A:[3, 2], B:[4, 6] }, { A:[1, 2], B:[4, 4] }, { A:[1, 3], B:[2, 6] }], b:[{ A:[3, 5], B:[4, 8] }, { A:[2, 4], B:[6, 9] }, { A:[4, 6], B:[6, 9] }], c:[{ A:[12, 18], B:[9, 11] }, { A:[5, 7], B:[8, 12] }, { A:[8, 12], B:[12, 18] }] };
  /* which wrong rule would choose the worse bag: more reds · fewer blues · a smaller gap · the same chance */
  function trap1(A, B){ const c = cmpQ(pR(A), pR(B)); if(!c) return { k:"same", K:tB(A) <= tB(B) ? 0 : 1 }; const Z = [A, B], K = c > 0 ? 0 : 1, a = Z[K], w = Z[1 - K], g = z => z[1] - z[0]; return { k:w[0] > a[0] ? "more" : w[1] < a[1] ? g(w) > 0 && g(w) < g(a) ? "gap" : "blues" : "none", K }; }
  const LIM = { a:{ T:[3, 10], d:[.09, .4], M:1e9, k:["more", "more", "blues", "same"] }, b:{ T:[5, 16], d:[.035, .15], M:60, k:["more", "more", "blues", "gap", "same"] }, c:{ T:[10, 30], d:[.015, .08], M:60, k:["more", "blues", "gap", "same"] } }, PRS = {};
  function pairs1(l){
    if(PRS[l]) return PRS[l]; const D = LIM[l], O2 = { more:[], blues:[], gap:[], same:[] }, Z = []; for(let t = D.T[0]; t <= D.T[1]; t++) for(let r = 1; r < t; r++) Z.push([r, t - r]);
    Z.forEach(A => Z.forEach(B => { const ta = tB(A), tb = tB(B); if(ta === tb || lcm(ta, tb) > D.M) return; const d = Math.abs(A[0] / ta - B[0] / tb), t = trap1(A, B); if(t.k === "none" || t.k !== "same" && (d < D.d[0] || d > D.d[1])) return; if(l === "a" && t.k !== "same" && (A[0] / ta - .5) * (B[0] / tb - .5) > 0) return; if(l !== "a" && (A[0] === 1 || B[0] === 1)) return; O2[t.k].push([A, B]); })); return PRS[l] = O2;
  }
  const mk1 = (l, r) => { const P = pairs1(l), k = pkR(r, LIM[l].k), a = pkR(r, P[k]); return { A:a[0].slice(), B:a[1].slice() }; };
  function derive1(q){
    const Z = [q.A, q.B], T = Z.map(tB), p = Z.map(pR), t = trap1(q.A, q.B), K = t.K, W = 1 - K, best = t.k === "same" ? -1 : K, r = seedR("d1", q.A, q.B), M = lcm(T[0], T[1]), e = i => 10 * p[i].v, kw = clamp(Math.round(e(W)) + 1, 1, 10), kk = Math.max(0, Math.min(Math.round(e(K)) - 1, kw - 1)), X = []; X[W] = kw; X[K] = kk;
    const one = i => Math.round(1000 * p[i].v + (r() + r() - 1) * 1.6 * Math.sqrt(1000 * p[i].v * (1 - p[i].v))); let Y = [one(0), one(1)]; for(let i = 0; i < 40 && (best >= 0 ? Y[K] <= Y[W] : Y[0] === Y[1]); i++) Y = [one(0), one(1)]; if(best >= 0 && Y[K] <= Y[W]) Y = [0, 1].map(i => Math.round(1000 * p[i].v));
    const C = [12, 15, 16, 18, 20, 24, 25, 30].filter(n => n !== T[K] && (n * Z[K][0]) % T[K] && Math.floor(n * p[K].v) + 1 < n && Math.floor(n * p[K].v) >= 1), nC = C.length ? pkR(r, C) : 0;
    return { q, Z, T, p, K, W, best, k:t.k, M, mp:Z.map(z => mixP(z, r)), X, Y, a10:best < 0 ? null : ahead(10, p[K].v, p[W].v), a1k:best < 0 ? null : ahead(1000, p[K].v, p[W].v), nC, fC:nC ? Math.floor(nC * p[K].v) + 1 : 0 };
  }
  const half1 = z => 2 * z[0] > tB(z) ? "more than half" : 2 * z[0] === tB(z) ? "exactly half" : "less than half";
  const chQ = (z, o) => { const [r, b] = z, t = r + b; return askF(o, [[cU(r, t), Yes(`${r} of the ${t} counters ${isA(r)} red.`)], [cU(r, b), "That compares the reds with the blues. Compare the reds with all the counters."], r === b ? null : [cU(1, 2), "There are two colours, but not the same number of each."], [cU(1, t), `That is the chance of one counter. ${r} of them are red.`], [cU(b, t), "That is the chance of blue."]]); };
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), { Z, T, K, W, best, M } = R, k = AB[K], w = AB[W], a = Z[K], z = Z[W], WD = { a:"bag A", b:"bag B", c:"they’re the same" }, ok = best < 0 ? "c" : "ab"[best], N = `Bag ${AB[0]}`;
    add("look", "Choose a bag", "You win if you take out a red counter without looking. Point to your bag, or move to its side of the room.", { dur:700, ask:askK("Which bag gives you the better chance of red?", [[N, ""], ["Bag B", ""], ["They’re the same", ""]], "abc".indexOf(ok), { hold:true, why:null, words:WD }) });
    [0, 1].forEach(i => add("ab"[i], `Bag ${AB[i]}`, "Every counter gets an equal part of the bar.", { dur:1900, ask:chQ(Z[i], `What is the chance of red in bag ${AB[i]}?`), w:[i ? null : SENT("Every counter is equally likely.", { gate:"a" }), LINE(`Bag ${AB[i]}: P(red) = ${cE(Z[i][0], T[i])}`, { gate:"ab"[i] })].filter(Boolean) }));
    const hf = [0, 1].map(i => half1(Z[i])), far = best < 0 ? "The reds reach the same place on both bars." : q.l === "a" && hf[0] !== hf[1] ? `In bag A, ${nOf(Z[0][0], T[0])} is ${hf[0]}. In bag B, ${nOf(Z[1][0], T[1])} is ${hf[1]}.` : `Bag ${k}’s reds reach further along the bar.`;
    add("cmp", "Which is better?", "Both bars are 1 long. How far do the reds reach?", { dur:600, back:calledBack("look", WD, ok), tipNow:() => told("cmp") ? `${best < 0 ? "They’re the same." : `Bag ${k} is better.`}${verdict("look", WD, ok)}` : "Both bars are 1 long. How far do the reds reach?", tip:"Bag B is better. You said they’re the same. Look again.", ask:askK("So which bag gives red the better chance?", [[N, best === 0 ? Yes(low(far)) : far], ["Bag B", best === 1 ? Yes(low(far)) : far], ["They’re the same", best < 0 ? Yes(low(far)) : far]], "abc".indexOf(ok)), w:[SENT(best < 0 ? "The two bags give red the same chance." : `Bag ${k} gives red the better chance.`, { gate:"cmp" })] });
    const sz = `Size doesn’t matter. With ${2 * a[0]} red and ${2 * a[1]} blue, bag ${k} would be twice as big and just as good.`, f = rat(z[0], a[0]), tm = f.v === 2 ? "twice" : `${ratT(f)} times`, only = z[1] - z[0], gk = a[1] - a[0], share = [`Its reds are a ${R.k === "gap" ? "bigger" : "smaller"} share of the bag`, Yes(R.k === "gap" ? `${nOf(a[0], T[K])} is a bigger share than ${nOf(z[0], T[W])}.` : `${nOf(z[0], T[W])} is a smaller share than ${nOf(a[0], T[K])}.`)];
    add("why", R.k === "same" ? "More reds, but no better" : "Why not the other one?", { more:`Bag ${w} has more reds: ${z[0]}, not ${a[0]}.`, blues:`Bag ${w} has fewer blues: ${z[1]}, not ${a[1]}.`, gap:`Bag ${w} has ${only} more blue than red. Bag ${k} has ${gk} more.`, same:`Bag ${w} has more reds: ${z[0]}, not ${a[0]}.` }[R.k] || "", { dur:500, ask:askD({ more:`Bag ${w} has more reds. Why isn’t it the better bag?`, blues:`Bag ${w} has fewer blues. Why isn’t it the better bag?`, gap:`In bag ${w} the reds are only ${only} behind. Why is bag ${k} better?`, same:`Bag ${w} has more reds. Why isn’t it a better bag?` }[R.k] || "Why?",
      R.k === "same" ? [["It has more blues too: the reds are the same share", Yes(`${tm} as many reds, and ${tm} as many blues.`)], ["It is better: more reds is better", `Only if the blues stay the same. Here there are ${tm} as many blues as well.`], ["You can’t compare bags of different sizes", "You can: compare how much of each bag is red."]]
      : [share, R.k === "more" ? ["It is: more reds is always better", `${z[0]} reds in a bag of 100 would be a very bad bag. It depends on the share.`] : R.k === "blues" ? ["It is: fewer blues is always better", "A bag with 1 blue and no reds has hardly any blues, and you could never win."] : ["It isn’t: the closer bag is better", `${only} behind in a bag of ${T[W]} is a bigger part of the bag than ${gk} behind in a bag of ${T[K]}.`], [R.k === "more" ? "It’s too big a bag" : R.k === "gap" ? "It has more counters" : "It’s too small a bag", sz]]), w:[SENT("What counts is the share of the bag that is red, not how many reds.", { gate:"why" })] });
    if(q.l !== "a" && M <= 60){ const i = T[0] === M ? 1 : 0, y = Z[i], m = M / T[i]; add("num", "Bags of the same size", `${M} counters in each bag, and the same chances as before.`, { dur:500, ask:askZ(`Bag ${AB[i]} has the same chance, but ${M} counters. How many are red?`, [[y[0] * m, Yes(`${tmsW(m)} as many counters, so ${tmsW(m)} as many reds.`)], [y[0] + M - T[i], `That puts in ${M - T[i]} reds and no blues, so the chance goes up.`], [y[0], `There are ${tmsW(m)} as many counters now, so there must be more reds.`], [m, `That is how many times bigger the bag is.`]]), w:[0, 1].map(j => LINE(`${AB[j]}: ${M === T[j] ? "" : `${FR(Z[j][0], T[j])} = `}${FR(Z[j][0] * M / T[j], M)}`, { gate:"num" })) }); }
    if(q.l === "c" && R.nC){ const n = R.nC, fc = R.fC, x = n * a[0] / T[K]; add("beat", "Beat it", `A new bag, bag C, will have ${n} counters.`, { dur:600, ask:askZ(`What is the fewest reds that gives bag C a better chance than bag ${k}?`, [[fc, Yes(`${nOf(a[0], T[K])} is the same share as ${decS(x)} of ${n}, so ${fc} is the first whole number past it.`)], [fc - 1, `Close, but ${nOf(fc - 1, n)} is a little less than ${nOf(a[0], T[K])}.`], [a[0] + 1 === fc ? fc + 1 : a[0] + 1, a[0] + 1 === fc ? "That beats it, but one fewer would beat it too." : a[0] + 1 > fc ? "That beats it, but it isn’t the fewest." : `One more red than bag ${k}, but bag C has ${n} counters. Compare the shares.`], [fc + 1, "That beats it, but one fewer would beat it too."]]), w:[LINE(`${FR(a[0], T[K])} × ${n} ${decE(x)}`, { gate:"beat" }), SENT(`${nOf(fc, n)} beats bag ${k}, and ${nOf(fc - 1, n)} doesn’t.`, { gate:"beat" })] }); }
    const X = R.X, two = `10 draws each, putting the counter back every time. Bag A: ${X[0]} red. Bag B: ${X[1]} red.`;
    add("ten", "Try it", two, { dur:1700, ask:best >= 0 ? askD(`After 10 draws each, bag ${w} is ahead. So was bag ${k} the wrong choice?`, [["No: 10 draws can’t tell us", Yes(`with 10 draws each, bag ${k} is ahead ${hun(R.a10)}. With 1,000 each, ${hun(R.a1k)}.`)], [`Yes: bag ${w} got more reds`, `This time it did. That was luck: bag ${k} still has the better chance on every draw.`], ["Yes: the chances must have changed", "Every counter goes back, so every draw is just like the first one."]], { ms:2600 }) : askD(`After 10 draws each, bag ${w} is ahead. So does it have the better chance?`, [["No: that was luck", Yes("the chances are the same. Next time, the other bag could be ahead.")], ["Yes: it got more reds", "This time it did. With equal chances, one bag is usually ahead of the other."], ["Yes: it has more counters", "It has more of both colours, so the share that is red is the same."]], { ms:2600 }), w:[SENT(best >= 0 ? `1,000 draws each: bag ${k} is ahead ${hun(R.a1k)}.` : "Equal chances: either bag can be ahead.", { gate:"ten" })] });
    add("live", "Set a trap", "One team makes two bags. The other team chooses the better one.", liveD());
  }
  const live1 = () => ({ P:{}, ph:0, Z:[[2, 3], [2, 3]], s:0, call:null, obs:null, pt:[0, 0], rd:1 });
  const stR = (act, i, c, v, lo, hi) => `<div class="stepr ${c ? "blS" : "rdS"}"><span>${c ? "blue" : "red"}</span><button type="button" data-act="${act}" data-v="${i}${c}-" aria-label="one ${c ? "blue" : "red"} fewer"${v <= lo ? " disabled" : ""}>−</button><b>${v}</b><button type="button" data-act="${act}" data-v="${i}${c}+" aria-label="one ${c ? "blue" : "red"} more"${v >= hi ? " disabled" : ""}>+</button></div>`;
  function live1Card(){
    const L = needLive(), T = tmT(L.pt), s = L.s, o = 1 - s, Z = L.Z; if(L.ph === 0) return `${T}<div class="vHead">Round ${L.rd}: ${tmN(s)} sets a trap</div>${vsay("Make the worse bag look better, or make them the same.")}${[0, 1].map(i => `<div class="bgH">Bag ${AB[i]}</div>${stR("tr", i, 0, Z[i][0], 1, 15)}${stR("tr", i, 1, Z[i][1], 1, 15)}`).join("")}<div class="ovBtns">${chip("set1", 1, "Set it", " go")}${chip("cpu1", 1, "Set one for us")}</div>`;
    if(L.ph === 1) return `${T}<div class="vHead">${tmN(o)}, which bag gives the better chance of red?</div><div class="thr3">${chip("cal1", 0, "Bag A", " go")}${chip("cal1", 1, "Bag B", " go")}${chip("cal1", 2, "The same", " go")}</div>${vsay("Talk about it first. Everyone needs a reason.")}`;
    const t = trap1(Z[0], Z[1]), b = t.k === "same" ? 2 : t.K, right = L.call === b, ks = AB[t.K], run = runOf("dr"), O2 = L.obs, tr = { more:"A real trap: the better bag has fewer reds.", blues:"A real trap: the better bag has more blues.", gap:"A real trap: the better bag has more blues, and is further behind.", same:tB(Z[0]) === tB(Z[1]) ? "They are the same bag!" : "A clever trap: different bags, the same chance.", none:`Not much of a trap: bag ${ks} has at least as many reds, and no more blues.` }[t.k];
    return `${T}${vsay(`${b === 2 ? "They’re the same." : `Bag ${ks} is better.`} ${tmN(right ? o : s)} ${right ? "was right, and gets the point." : "gets the point: the trap worked."}`, right ? "good" : "bad")}${vsay(tr)}${O2 && !run ? vsay(`${kn(O2.n)} draws each: bag A got ${kn(O2.k[0])} red, and bag B got ${kn(O2.k[1])}.`) : O2 ? vsay(`${kn(O2.n)} draws each…`) : ""}<div class="ovBtns">${chip("dr", 10, "10 draws each")}${chip("dr", 1000, "1,000 draws each")}${chip("nx1", 1, "Next round", " go")}</div>`;
  }
  const ACT1 = {
    tr:(L, v) => { if(L.ph) return; const i = +v[0], c = +v[1], z = L.Z[i]; z[c] = clamp(z[c] + (v[2] === "+" ? 1 : -1), 1, 15); }, set1:L => { if(!L.ph) L.ph = 1; }, cpu1:L => { if(L.ph) return; const p = mk1(S.set.lvl, Math.random); L.Z = [p.A, p.B]; L.ph = 1; },
    cal1:(L, v) => { if(L.ph !== 1) return; L.call = +v; L.ph = 2; const t = trap1(L.Z[0], L.Z[1]), b = t.k === "same" ? 2 : t.K; L.pt[L.call === b ? 1 - L.s : L.s]++; goRun("sh", 0, 1, { one:1500 }); },
    dr:(L, v) => { if(L.ph !== 2) return; const n = +v, m = Math.min(n, 50), C = L.Z.map(z => { const p = pR(z).v, a = [0]; for(let i = 0; i < m; i++) a.push(a[i] + tally(n / m, p)); return a; }); L.obs = { n, m, C, k:C.map(a => a[m]) }; goRun("dr", 0, 1, { one:n > 10 ? 2600 : 2000 }); }, nx1:L => { L.ph = 0; L.s = 1 - L.s; L.rd++; L.Z = [[2, 3], [2, 3]]; L.call = null; L.obs = null; }
  };
  const HAND1 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  const bags2 = b => { const g = G.u * .9, w = (b.w - g) / 2, hw = Math.min(w, b.h * 1.25), h = Math.min(b.h, w * 1.3); return [0, 1].map(i => ({ x:b.x + i * (w + g) + (w - hw) / 2, y:b.y + (b.h - h) * .5, w:hw, h })); };
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const X = bags2({ x:G.W * .04, y:4, w:G.W * .92, h:G.H - 8 }), F = X.map((x, i) => bgF(x, tB(R.Z[i]))), m = Math.min(...F.map(f => f.p)); X.forEach((x, i) => bgS(sp, "g" + i, x, bgF(x, tB(R.Z[i]), m), [...Array(tB(R.Z[i])).keys()].map(j => j < R.Z[i][0] ? "R" : "B"), { tag:AB[i] })); return sp; }
    const b = roomB(k, 1.25), id = idC(k), L = needLive(), H = bubH(b), live = id === "live", Z = live ? L.Z : R.Z, gap = u * .3, rh = (RH + SH) * u, foot = u * 1.9, bh = 2 * rh + gap + foot, X = bags2(aboveB(b, H + u * .15, bh + u * .35)), F0 = X.map((x, i) => bgF(x, tB(Z[i]))), m = Math.min(...F0.map(f => f.p)), F = X.map((x, i) => bgF(x, tB(Z[i]), m)), g = i => got(k, i);
    const run = live && k === S.step ? runOf("sh") : null, rt = run ? clamp(run.t / run.len, 0, 1) : 1, dr = live && k === S.step ? runOf("dr") : null, dt = dr ? clamp(dr.t / dr.len, 0, 1) : 1, t = live ? trap1(Z[0], Z[1]) : null, best = live ? t.k === "same" ? -1 : t.K : R.best, shown = live ? L.ph === 2 && rt >= 1 : atS(k, "why") || id === "cmp" && g("cmp") > .5;
    const say = live ? L.ph === 0 ? `${TEAM[L.s]}, set a trap for ${TEAM[1 - L.s]}!` : L.ph === 1 ? `${TEAM[1 - L.s]}, choose the better bag!` : best < 0 ? "The same chance" : `Bag ${AB[best]} is better` : id === "beat" ? `Bag C: ${R.nC} counters. How many reds?` : id === "num" ? `What if both bags had ${R.M} counters?` : id === "ten" ? "Take one out, look, put it back, shake" : "You win if you take out a red counter"; bubS(sp, "b", b, say);
    X.forEach((x, i) => bgS(sp, "g" + i, x, F[i], [...Array(tB(Z[i])).keys()].map(j => j < Z[i][0] ? "R" : "B"), { tag:AB[i], win:shown && best === i }));
    const y0 = b.y + b.h - bh, mpL = live ? Z.map((z, i) => mixP(z, seedR("lv", z, i))) : R.mp; let last = null; [0, 1].forEach(i => {
      const z = Z[i], T = tB(z), y = y0 + i * (rh + gap), sid = "ab"[i], beat = !live && id === "beat" && i === R.W; let o; if(live) o = L.ph < 2 ? { o:L.ph ? 1 : 1, in:0 } : { in:1, e:ease(seg(rt, .1 + .1 * i, .8 + .2 * i)), num:rt > .85 ? cntT(z[0], T) : "", win:shown && best === i, got:L.obs ? [Math.round(L.obs.C[i][Math.floor(dt * L.obs.m)]), Math.max(1, Math.round(Math.floor(dt * L.obs.m) * L.obs.n / L.obs.m))] : null };
      else { const inn = atS(k, sid) ? k === IDX[sid] ? seg(G.e, .1, 1) : 1 : 0, e = ease(g(sid)), mt = id === "num" ? ease(g("num")) : 0, t10 = id === "ten"; o = { in:inn, e, num:mt > .5 ? cntT(z[0] * R.M / T, R.M) : e > 0 ? cntT(z[0], T) : "", no:mt > 0 ? Math.abs(2 * mt - 1) : seg(e, .6, 1), M:R.M, mt, win:shown && best === i }; if(t10){ const v = g("ten"), s = seg(G.e, .25, 1), n10 = Math.max(1, Math.round(10 * s)), kk = Math.round(R.X[i] * n10 / 10); if(s > 0) o.got = [kk, n10]; if(v > 0){ const n = Math.round(lerp(10, 1000, v)); o.got = [Math.round(n * lerp(R.X[i] / 10, R.Y[i] / 1000, v)), n]; } } }
      const bx = { x:b.x, y, w:b.w, h:RH * u }, nm = beat ? `Bag C: ${g("beat") > 0 ? `${R.fC} red, ${R.nC - R.fC} blue` : `${R.nC} counters`}` : `Bag ${AB[i]}: ${bagT(z)}`; let B; if(beat){ const v = g("beat"); B = rowR(sp, "rc", bx, nm, [R.fC, R.nC - R.fC], [...Array(R.nC).keys()], { in:1, e:1, num:v > 0 ? cntT(R.fC, R.nC) : "?" }); if(v <= 0) sp.push(rawS("rcv", `<rect x="${f1(B.x)}" y="${f1(B.y - u * .34)}" width="${f1(B.w)}" height="${f1(B.h + u * .54)}" fill="#fff"/><rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>${[...Array(R.nC - 1).keys()].map(j => `<path d="M${f1(B.X((j + 1) / R.nC))} ${f1(B.y)}v${f1(B.h)}" stroke="#cbd5e1" stroke-width="1.4"/>`).join("")}`, { z:2 })); }
      else B = rowR(sp, "r" + i, bx, nm, z, mpL[i], o); last = B;
      /* a copy of each counter goes from the bag to its own part of the bar */
      if(!live && id === sid && G.e < 1){ const s = seg(G.e, .1, 1), pw = B.w / T; sp.push(rawS("fly" + i, [...Array(T).keys()].map(j => { const e = late(s, R.mp[i][j], T, .55); if(e <= 0 || e >= 1) return ""; const a = F[i].at(j), p = walk(a, { x:B.x + (R.mp[i][j] + .5) * pw, y:B.y + B.h / 2, h:Math.min(pw, B.h) }, e); return counterH(p.x, p.y, p.h, j < z[0] ? "R" : "B"); }).join(""), { z:3 })); }
    });
    const low1 = Object.assign({}, last, { h:last.h + u * .92 }); endsB(sp, "en", low1); if(!live && q.l === "a" || live && S.set.lvl === "a"){ const x = last.X(.5), ya = y0 + RH * u - 1.6 * u, H2 = S.set.form === "p" ? "50%" : S.set.form === "d" ? "0.5" : "half"; tgtB(sp, "hf", x, ya - u * .15, last.y + last.h + u * (SH + .1), { c:"#475569", o:.8 }); sp.push(txS("hft", x, low1.y + low1.h + u * 1.35, H2, { cls:"ui", fs:ft(.9), c:COL.line, fix:true, own:true, halo:false })); }
    if(!live && best >= 0 && (id === "cmp" && g("cmp") > 0 || id === "why")){ const x = last.X(R.p[best].v), ya = y0 + RH * u - 1.6 * u; tgtB(sp, "rch", x, ya - u * .2, last.y + last.h + u * .2, { c:"#15803d", o:id === "cmp" ? g("cmp") : 1 }); }
    return sp;
  }

  /* ================= tab 2: fix the bag ================= */
  const L2 = { a:[{ z:[3, 5], t:[1, 2] }, { z:[1, 7], t:[1, 4] }, { z:[6, 2], t:[1, 2] }], b:[{ z:[3, 5], t:[3, 4] }, { z:[2, 10], t:[1, 3] }, { z:[4, 8], t:[1, 4] }], c:[{ z:[5, 7], t:[2, 3] }, { z:[4, 12], t:[3, 8] }, { z:[6, 9], t:[3, 5] }] };
  const T2 = { a:[[1, 2], [1, 2], [1, 4], [3, 4]], b:[[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]], c:[[2, 5], [3, 5], [2, 3], [3, 8], [5, 8], [3, 10], [1, 6]] }, S2 = { a:[6, 10, 2, 4], b:[8, 14, 2, 5], c:[10, 20, 3, 7] }, MAXC = 30;
  /* every bag that makes the target, and how many moves it takes (one counter in or out is one move), fewest first */
  function ways2(z, t){ const q = rat(t[0], t[1]), O2 = []; for(let m = 1; m * q.d <= MAXC; m++){ const r = m * q.n, b = m * (q.d - q.n); O2.push({ r, b, m:Math.abs(r - z[0]) + Math.abs(b - z[1]) }); } return O2.sort((a, c) => a.m - c.m || (a.r + a.b) - (c.r + c.b)); }
  const one2 = (v, c) => v > 0 ? `put in ${v} ${c}` : `take out ${-v} ${c}`, chg = (dr, db) => dr && db ? dr > 0 === db > 0 ? `${dr > 0 ? "put in" : "take out"} ${Math.abs(dr)} red and ${Math.abs(db)} blue` : `${one2(dr, "red")} and ${one2(db, "blue")}` : dr ? one2(dr, "red") : db ? one2(db, "blue") : "change nothing", mvW = n => `${n} move${n === 1 ? "" : "s"}`;
  const ok2 = (z, t, l) => { const T = tB(z), q = rat(t[0], t[1]), k = T * q.n / q.d; if(!isInt(k) || k === z[0] || k < 1 || k >= T) return false; const m = ways2(z, t)[0].m, D = S2[l]; return !D || m >= D[2] && m <= D[3] && T >= D[0] && T <= D[1]; };
  function mk2(l, r){ for(let i = 0; i < 4000; i++){ const T = S2[l][0] + Math.floor(r() * (S2[l][1] - S2[l][0] + 1)), a = 1 + Math.floor(r() * (T - 1)), q = { z:[a, T - a], t:pkR(r, T2[l]).slice() }; if(ok2(q.z, q.t, l)) return q; } return { z:[3, 5], t:[1, 2] }; }
  function derive2(q){
    const z = q.z, T = tB(z), tq = rat(q.t[0], q.t[1]), k = T * tq.n / tq.d, W = ways2(z, q.t), best = W[0].m, r = seedR("d2", z, q.t), P = W.filter(w => w !== W[0] && w.m <= Math.max(best + 8, 14)), w2 = P.find(w => w.m === best) || P.find(w => (w.r === z[0]) !== (w.b === z[1])) || P[0] || W[0], V = w => w[0] / (w[0] + w[1]);
    /* wrong changes that a student might try, each with what it really makes */
    const D = [w2.r - z[0], w2.b - z[1]], C = shR(r, [[D[1], D[0]], [D[0] + Math.sign(D[0] || 1), D[1]], [D[0], D[1] + Math.sign(D[1] || 1)], [Math.sign(D[0] || 1) * best, 0], [1, 1], [2, 2], [k - z[0], 0]]).map(d => [d, [z[0] + d[0], z[1] + d[1]]]).filter(([d, n]) => (d[0] || d[1]) && n[0] >= 1 && n[1] >= 0 && tB(n) <= MAXC && Math.abs(V(n) - tq.v) > 1e-9), seen = [], X = C.filter(([d]) => { const s = d.join(); if(seen.includes(s)) return false; seen.push(s); return true; }).slice(0, 2);
    return { q, z, T, tq, k, up:k > z[0], idea:[k, z[1]], W, best, w1:W[0], w2, X };
  }
  const bagL = z => "R".repeat(z[0]) + "B".repeat(z[1]), cntL = s => [[...s].filter(c => c === "R").length, [...s].filter(c => c === "B").length];
  function steps2(add0, q, R){
    const add = mixAdd(add0, q), { z, T, tq, k, W, best, w1, w2 } = R, t = hQ(tq), I = R.idea, TI = tB(I), say = `‘${t} of ${T} is ${k}, so ${R.up ? "put in" : "take out"} ${Math.abs(k - z[0])} red.’`;
    add("now", "The bag now", `${uw(bagT(z))}. We want the chance of red to be ${t}.`, { dur:1700, ask:chQ(z, "What is the chance of red now?"), w:[LINE(`Now: P(red) = ${cE(z[0], T)}`, { gate:"now" })] });
    add("idea", "An idea", say, { dur:600, ask:askD(`Does that make the chance ${t}?`, [[`No: it makes ${nOf(I[0], TI)}`, Yes(`there are ${TI} counters now, not ${T}. The total changed as well.`)], [`Yes: ${k} is ${t} of ${T}`, `It was ${T}. Count again: there are ${TI} counters in the bag now.`], [`No: it makes ${nOf(I[0], T)}`, `The reds are right, but count the whole bag again: there are ${TI} counters now.`]], { ms:1900 }), w:[SENT("Put one in or take one out, and the total changes too.", { gate:"idea" })] });
    add("fix", "Your turn", `Make the chance of red ${t}, in as few moves as you can. One counter in or out is one move.`, { dur:700, side:fix2Card, sideKey:"fix", hands:true, w:[LINE(() => fix2Done() ? `P(red) = ${cE(w1.r, w1.r + w1.b)}` : "", { live:true, ans:true }), SENT(() => fix2Done() ? `${uw(chg(w1.r - z[0], w1.b - z[1]))}: ${mvW(best)}.` : "", { live:true })] });
    if(R.X.length === 2) add("way", "Another way", `Start again with ${bagT(z)}.`, { dur:600, ask:askD(`Which of these also makes ${t}?`, [[uw(chg(w2.r - z[0], w2.b - z[1])), Yes(`that makes ${nOf(w2.r, w2.r + w2.b)}. It takes ${mvW(w2.m)}.`)], ...R.X.map(([d, n]) => [uw(chg(d[0], d[1])), `That makes ${nOf(n[0], tB(n))}.`])], { ms:1700 }), w:[SENT(`${uw(chg(w2.r - z[0], w2.b - z[1]))} works too: ${mvW(w2.m)}.`, { gate:"way" })] });
    if(q.l !== "a") add("keep", "Change it, but keep the chance", `Back to ${bagT(z)}. This time the chance has to stay at ${cU(z[0], T)}.`, { dur:600, ask:askD(`Which change keeps the chance at ${cU(z[0], T)}?`, [[`Put in ${z[0]} red and ${z[1]} blue`, Yes(`everything doubles, and ${nOf(2 * z[0], 2 * T)} is the same as ${nOf(z[0], T)}.`)], z[0] === z[1] ? ["Put in 1 red", `That makes ${nOf(z[0] + 1, T + 1)}: a bigger share.`] : ["Put in 1 red and 1 blue", `That makes ${nOf(z[0] + 1, T + 2)}. One more of each isn’t the same share.`], ["Put in 1 blue", `That makes ${nOf(z[0], T + 1)}: the same reds, but a smaller share.`]], { ms:1700 }), w:[LINE(`${FR(2 * z[0], 2 * T)} = ${FR(z[0], T)}`, { gate:"keep" })] });
    if(q.l === "c") add("sure", "Can it get to 1?", "Keep putting in reds, and never take anything out.", { dur:600, ask:askD("Can the chance of red ever get to 1?", [["No: blue can still come out", Yes(`even with 100 more reds it is ${nOf(z[0] + 100, T + 100)}. Close to 1, but not certain.`)], ["Yes, if you put in enough", `There will always be ${z[1]} blue in the bag, so blue can always come out.`], ["Yes, when there are 100 reds", `Then blue still comes out ${z[1]} times in every ${100 + z[1]}, on average.`]]), w:[SENT("Red is certain only when there are no blues.", { gate:"sure" })] });
    add("live", "We can do it in…", "Teams bid for the fewest moves. The lowest bid has to prove it.", liveD());
  }
  const st2 = L => L.P.fix || (L.P.fix = { s:bagL(S.R.z), ok:0, msg:"", good:0, chk:0 }), fix2Done = () => { const L = S.live && S.live.key === qKey ? S.live : null; return S.step > IDX.fix || !!(L && L.P.fix && L.P.fix.ok === 2); };
  const mov2 = (s, z) => { const c = cntL(s); return Math.abs(c[0] - z[0]) + Math.abs(c[1] - z[1]); }, st2R = (act, s, z) => { const c = cntL(s), T = tB(c); return [0, 1].map(i => `<div class="stepr ${i ? "blS" : "rdS"}"><span>${i ? "blue" : "red"}${c[i] !== z[i] ? `: ${c[i] > z[i] ? `${c[i] - z[i]} in` : `${z[i] - c[i]} out`}` : ""}</span><button type="button" data-act="${act}" data-v="${i}-" aria-label="take out one ${i ? "blue" : "red"}"${c[i] <= 0 || T <= 1 ? " disabled" : ""}>−</button><b>${c[i]}</b><button type="button" data-act="${act}" data-v="${i}+" aria-label="put in one ${i ? "blue" : "red"}"${T >= MAXC ? " disabled" : ""}>+</button></div>`).join(""); };
  function fix2Card(){
    const L = needLive(), P = st2(L), R = S.R, m = mov2(P.s, R.z), easy = S.q.l === "a"; const T = tiles([tile("Moves", m), tile("Target", hQ(R.tq))]);
    if(P.ok === 2) return `${T}${vsay(P.msg, "good")}${vsay("Nobody can do it in fewer moves.")}<div class="ovBtns">${chip("re2", 1, "Start again")}</div>`;
    return `${T}${st2R("mv2", P.s, R.z)}${vsay(P.msg || (easy ? "Press a counter in the bag to take it out. Press a pile to put one in." : "Work it out first. The bar stays covered until you check."), P.msg ? P.good ? "good" : "bad" : "")}<div class="ovBtns">${easy ? "" : chip("ck2", 1, "Check", m ? " go" : "", !m)}${chip("re2", 1, "Start again", "", !m)}${chip("sh2", 1, "Show me")}</div>`;
  }
  /* one counter in or out; it goes to the end of the bag, so the others stay where they are */
  function put2(s, i, up, at){ const c = i ? "B" : "R"; if(up) return s.length >= MAXC ? s : s + c; const j = at == null ? s.lastIndexOf(c) : at; if(j < 0 || s.length <= 1) return s; const a = [...s], last = a.pop(); if(j < a.length) a[j] = last; return a.join(""); }
  function judge2(L, chk){ const P = st2(L), R = S.R, c = cntL(P.s), T = tB(c), m = mov2(P.s, R.z), hit = Math.abs(c[0] / T - R.tq.v) < 1e-9; if(chk) P.chk = 1; if(!hit){ P.ok = 0; if(chk){ P.msg = `That’s ${nOf(c[0], T)}: ${c[0] / T > R.tq.v ? "too high" : "too low"}.`; P.good = 0; } else P.msg = ""; return; } P.good = 1; if(m <= R.best){ P.ok = 2; P.msg = `That’s ${hQ(R.tq)}, in ${mvW(m)}.`; } else { P.ok = 1; P.msg = `That’s ${hQ(R.tq)}, in ${mvW(m)}. Can you do it in fewer?`; } }
  const live2 = () => { const D = L2[S.set.lvl], q = S.q.own ? S.q : D.find(x => x.z.join() !== S.q.z.join()) || D[0]; return { P:{}, z:q.z.slice(), t:q.t.slice(), ph:0, bid:8, nb:8, tn:0, who:0, s:bagL(q.z), pt:[0, 0], rd:1, f:0, msg:"" }; };
  function live2Card(){
    const L = needLive(), T = tmT(L.pt), t = hQ(rat(L.t[0], L.t[1])), i = L.tn; if(L.ph === 0) return `${T}<div class="vHead">Round ${L.rd}: make red ${t}</div><div class="said">${tmN(i)}: in how many moves?</div>${stepr("nb2", "We can do it in…", L.nb, L.nb <= 1, L.nb >= 20)}<div class="ovBtns">${chip("bid2", 1, `We can do it in ${L.nb}`, " go")}</div>`;
    if(L.ph === 1) return `${T}<div class="vHead">Make red ${t}</div>${vsay(`${tmN(1 - i)} can do it in ${L.bid}.`)}<div class="said">${tmN(i)}: can you do it in fewer?</div>${L.bid > 1 ? stepr("nb2", "We can do it in…", L.nb, L.nb <= 1, L.nb >= L.bid - 1) : ""}<div class="ovBtns">${L.bid > 1 ? chip("bid2", 1, `We can do it in ${L.nb}`, " go") : ""}${chip("prv2", 1, "Prove it!")}</div>`;
    const m = mov2(L.s, L.z), w = L.who; if(L.ph === 2) return `${T}<div class="vHead">${tmN(w)}, prove it: ${t} in ${mvW(L.bid)}</div>${tiles([tile("Moves", `${m} of ${L.bid}`), tile("Target", t)])}${st2R("mv2", L.s, L.z)}<div class="ovBtns">${chip("chk2", 1, "That’s it", m ? " go" : "", !m)}${chip("gup2", 1, "We can’t do it")}</div>`;
    const b = L.W[0]; return `${T}${vsay(L.msg, L.good ? "good" : "bad")}${vsay(`The fewest is ${mvW(b.m)}: ${chg(b.r - L.z[0], b.b - L.z[1])}.`)}<div class="ovBtns">${L.shw || L.good && L.m === b.m ? "" : chip("few2", 1, "Show the fewest")}${chip("nx2", 1, "Next bag", " go")}</div>`;
  }
  function end2(L, gave){ const R2 = rat(L.t[0], L.t[1]), c = cntL(L.s), T = tB(c), m = mov2(L.s, L.z), hit = Math.abs(c[0] / T - R2.v) < 1e-9, w = L.who; L.W = ways2(L.z, L.t); L.m = m; L.good = !gave && hit && m <= L.bid; L.ph = 3; L.pt[L.good ? w : 1 - w]++; const p = `${tmN(L.good ? w : 1 - w)} gets the point.`; L.msg = L.good ? `Proved: ${nOf(c[0], T)}, in ${mvW(m)}. ${p}` : gave ? `${tmN(w)} can’t do it. ${p}` : hit ? `That is ${hQ(R2)}, but it took ${mvW(m)}, not ${L.bid}. ${p}` : `That is ${nOf(c[0], T)}, not ${hQ(R2)}. ${p}`; goRun("sh", 0, 1, { one:1200 }); }
  const mvB = (L, i, up, at) => { const P = curId() === "fix" ? st2(L) : L; if(curId() === "fix" ? P.ok === 2 : L.ph !== 2) return; P.s = put2(P.s, i, up, at); if(curId() === "fix"){ P.chk = 0; P.msg = ""; if(S.q.l === "a") judge2(L); } };
  const ACT2 = {
    mv2:(L, v) => mvB(L, +v[0], v[1] === "+"), ck2:L => judge2(L, 1), re2:L => { L.P.fix = null; st2(L); }, sh2:L => { const P = st2(L), w = S.R.w1; P.s = bagL([w.r, w.b]); P.chk = 1; judge2(L); P.msg = `${uw(chg(w.r - S.R.z[0], w.b - S.R.z[1]))}: ${mvW(w.m)}.`; },
    nb2:(L, d) => { L.nb = clamp(L.nb + (+d), 1, L.ph ? L.bid - 1 : 20); }, bid2:L => { if(L.ph > 1) return; L.bid = L.nb; L.who = L.tn; L.tn = 1 - L.tn; L.ph = 1; L.nb = Math.max(1, L.bid - 1); }, prv2:L => { if(L.ph === 1){ L.ph = 2; L.s = bagL(L.z); } }, chk2:L => { if(L.ph === 2) end2(L); }, gup2:L => { if(L.ph === 2) end2(L, 1); }, few2:L => { const w = L.W[0]; L.s = bagL([w.r, w.b]); L.shw = 1; },
    nx2:L => { let q; for(let i = 0; i < 40; i++){ q = mk2(S.set.lvl, Math.random); if(q.z.join() !== L.z.join()) break; } Object.assign(L, { z:q.z, t:q.t, ph:0, bid:8, nb:8, f:1 - L.f, s:bagL(q.z), rd:L.rd + 1, msg:"", shw:0 }); L.tn = L.f; }
  };
  const HAND2 = {
    at:p => { const V = G.vw, L = needLive(), id = curId(); if(!V || !V.F || id === "live" && L.ph !== 2 || id === "fix" && st2(L).ok === 2) return null; const j = V.tubs.findIndex(t => inR(t, p, 4)); if(j >= 0) return V.s.length >= MAXC ? null : { add:j }; for(let i = 0; i < V.s.length; i++){ const a = V.F.at(i); if(dist(p, [a.x, a.y]) <= a.s * .55) return V.s.length > 1 ? { rm:i, c:V.s[i] === "B" ? 1 : 0 } : null; } return null; },
    down:(z, L) => { if(z.add != null) mvB(L, z.add, true); else mvB(L, z.c, false, z.rm); return false; }, move:() => {}, up:() => {}
  };
  /* two piles of counters to take from */
  function tubS(sp, key, t, i, on){ const u = G.u, c = i ? "B" : "R", s = Math.min(t.w * .3, (t.h - u * 1.7) / 2.1, u * 1.7), cx = t.x + t.w / 2, cy = t.y + (t.h - u * 1.4) / 2 - s * .07; let h = `<rect x="${f1(t.x)}" y="${f1(t.y)}" width="${f1(t.w)}" height="${f1(t.h)}" rx="${f1(u * .5)}" fill="${on ? "#fff" : "#f8fafc"}" stroke="${on ? CL[c][0] : "#cbd5e1"}" stroke-width="${on ? 2.6 : 1.8}" stroke-dasharray="${on ? "" : "6 4"}"/>`; [[-1, .5], [0, .5], [1, .5], [-.5, -.36], [.5, -.36]].forEach(([a, b]) => { h += counterH(cx + a * s * .98, cy + b * s, s, c, null); }); sp.push(rawS(key, h, { z:1, o:on ? 1 : .55 })); const w = `+ ${i ? "blue" : "red"}`; sp.push(txS(key + "t", cx, t.y + t.h - u * .5, w, { cls:"ui", fs:Math.min(ft(1.05), t.w * .9 / txW(w, 1, "ui")), c:CL[c][1], fix:true, own:true, halo:false, o:on ? 1 : .6 })); }
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const x = { x:G.W * .3, y:4, w:G.W * .4, h:G.H - 8 }; bgS(sp, "g", x, bgF(x, R.T), [...bagL(R.z)], {}); return sp; }
    const b = roomB(k, 1.3), id = idC(k), L = needLive(), H = bubH(b), live = id === "live", fix = id === "fix", g = i => got(k, i), rh = RH * u, foot = u * 2.9, z0 = live ? L.z : R.z, tq = live ? rat(L.t[0], L.t[1]) : R.tq, area = aboveB(b, H + u * .15, rh + foot + u * .4), hot = (fix && st2(L).ok !== 2 || live && L.ph === 2) && k === S.step;
    let s = bagL(z0), cov = false, ghost = null, e = 1, inn = 1, num = true; const P = fix && k === S.step ? st2(L) : null;
    if(P){ s = P.s; cov = q.l !== "a" && !P.chk && P.ok !== 2 && s !== bagL(R.z); } else if(live){ s = L.s; cov = L.ph === 2; } else if(id === "now"){ inn = seg(G.e, .1, 1); e = ease(g("now")); num = e > 0; } else if(id === "idea"){ const v = g("idea"); if(v > 0){ ghost = [R.z, R.idea, v]; } } else if(id === "way"){ const v = g("way"); if(v > 0) ghost = [R.z, [R.w2.r, R.w2.b], v]; } else if(id === "keep"){ const v = g("keep"); if(v > 0) ghost = [R.z, [2 * R.z[0], 2 * R.z[1]], v]; } else if(id === "sure"){ const v = g("sure"); if(v > 0) ghost = [R.z, [Math.min(MAXC - R.z[1], R.z[0] + 12), R.z[1]], v]; }
    /* the counters that go in or come out, on their way */
    const tall = area.w < u * 27 || area.h > area.w * .8, tw = tall ? Math.min(area.w * .4, u * 11) : Math.min(area.w * .24, u * 7.4), gp = u * .8, bw = tall ? Math.min(area.w * .8, area.h * .9) : Math.min(area.w - 2 * (tw + gp), area.h * 1.3), th = tall ? Math.min(Math.max(area.h * .26, u * 4.6), u * 7) : Math.min(area.h * .8, tw * 1.05), bhh = tall ? Math.min(area.h - th - u, bw * 1.05) : area.h, y00 = tall ? area.y + (area.h - bhh - th - u) / 2 : area.y, tubs = [0, 1].map(i => ({ x:tall ? area.x + area.w / 2 + (i ? u * .5 : -u * .5 - tw) : i ? area.x + area.w - tw : area.x, y:tall ? y00 + bhh + u : area.y + (area.h - th) / 2, w:tw, h:th })), bx = { x:area.x + (area.w - bw) / 2, y:y00, w:bw, h:bhh };
    if(ghost){ const [a, c, v] = ghost, dr = c[0] - a[0], db = c[1] - a[1], S0 = [...bagL(a)], out = []; let nR = dr < 0 ? -dr : 0, nB = db < 0 ? -db : 0; /* the last ones go, so that the others stay close together */ const keep = S0.map(() => true); for(let i = S0.length - 1; i >= 0; i--){ if(S0[i] === "R" && nR > 0){ nR--; keep[i] = false; out.push(1); } else if(S0[i] === "B" && nB > 0){ nB--; keep[i] = false; out.push(1); } } const add = "R".repeat(Math.max(0, dr)) + "B".repeat(Math.max(0, db)), n = Math.max(S0.length + add.length, S0.length), F = bgF(bx, n), M = out.length + add.length; let j = 0; const fly = []; bgS(sp, "g", bx, F, S0.concat([...add]), { skip:i => { const mv = i >= S0.length || !keep[i]; if(!mv) return false; const t = late(v, j++, M, .5), p = F.at(i), c2 = i < S0.length ? S0[i] : add[i - S0.length], tb = tubs[c2 === "B" ? 1 : 0], T = { x:tb.x + tb.w / 2, y:tb.y + tb.h * .4, h:p.s }, w = i < S0.length ? walk(p, T, t) : walk(T, p, t); if(!(i < S0.length ? t >= 1 : t <= 0)) fly.push(counterH(w.x, w.y, w.h, c2, null)); return true; } }); if(fly.length) sp.push(rawS("fly", fly.join(""), { z:3 })); s = v > .6 ? bagL(c) : bagL(a); }
    else bgS(sp, "g", bx, bgF(bx, s.length, Math.min(bx.w, bx.h) * .2), [...s], {});
    tubs.forEach((t, i) => tubS(sp, "tb" + i, t, i, hot)); if(hot && liveOn()) G.vw = { F:bgF(bx, s.length, Math.min(bx.w, bx.h) * .2), s, tubs };
    const tx = tQ(tq); bubS(sp, "b", b, live && L.ph < 2 ? `Who can make red ${tx} in the fewest moves?` : live && L.ph === 2 ? `${TEAM[L.who]}: ${tx}, in ${mvW(L.bid)}` : id === "keep" ? `Change it, but keep it at ${R.z[0]} of ${R.T}` : id === "sure" ? "More and more reds. Is red certain yet?" : id === "idea" ? `‘${R.up ? "Put in" : "Take out"} ${Math.abs(R.k - R.z[0])} red. That makes ${tx}!’` : `Make the chance of red ${tx}`);
    const c = cntL(s), T = tB(c), y = b.y + b.h - foot - rh, B = rowR(sp, "r", { x:b.x, y, w:b.w, h:rh }, cov ? "What is the chance now?" : bagT(c).replace(/^./, x => x.toUpperCase()), c[0] ? c : [0, c[1]], mixP(z0, seedR("mx", z0)), { in:inn, e, num:num && !cov ? cntT(c[0], T) : "", no:id === "now" ? seg(e, .6, 1) : 1, win:!cov && Math.abs(c[0] / T - tq.v) < 1e-9 });
    if(cov) sp.push(rawS("cv", `<rect x="${f1(B.x - 1)}" y="${f1(B.y - u * .34)}" width="${f1(B.w + 2)}" height="${f1(B.h + u * .54)}" fill="#fff"/><rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>`, { z:2 }));
    const X = B.X(tq.v), yb = B.y + B.h; if(!(id === "keep" || id === "sure")){ tgtB(sp, "tg", X, B.y - u * .25, yb + u * .45); const fs = ft(1.05), l = "target ", wl = txW(l, fs, "ui"), W = wl + txW(tx, fs * 1.12), x0 = clamp(X - W / 2, B.x + u * 1.6, B.x + B.w - u * 1.6 - W); sp.push(txS("tl", x0, yb + u * 1.6, l, { a:"start", cls:"ui", fs, c:"#be185d", fix:true, own:true, halo:false }), txS("tv" + tx, x0 + wl + fs * .1, yb + u * 1.6, tx, { a:"start", fs:fs * 1.12, c:"#be185d", fix:true, own:true, halo:false })); }
    endsB(sp, "en", Object.assign({}, B, { h:B.h + u * .1 }), { words:b.w > u * 30 && (id === "keep" || id === "sure") || id === "sure" }); return sp;
  }

  /* ================= tab 3: share out 1 ================= */
  const CX = { fair:{ nm:"The prize wheel", w:["big prize", "small prize", "no prize"], c:["y", "b", "n"] }, warm:{ nm:"The warm-up wheel", w:["tag", "relay", "dance"], c:["r", "g", "p"] }, jobs:{ nm:"The jobs wheel", w:["sweep", "wipe tables", "bins", "free time"], c:["b", "g", "r", "y"] }, song:{ nm:"The music wheel", w:["pop", "rock", "country", "hip hop"], c:["r", "b", "y", "g"] }, col:{ nm:"The secret wheel", w:["red", "blue", "yellow", "green"], c:["r", "b", "y", "g"] } };
  const L3 = { a:[{ x:"fair", D:10, P:[1, 3, 6], m:2 }, { x:"warm", D:8, P:[1, 2, 5], m:1 }, { x:"fair", D:10, P:[2, 3, 5], m:0 }], b:[{ x:"fair", D:20, P:[1, 5, 14], m:2 }, { x:"jobs", D:20, P:[4, 6, 8, 2], m:2 }, { x:"warm", D:12, P:[2, 3, 7], m:0 }], c:[{ x:"song", D:20, P:[5, 6, 7, 2], m:3 }, { x:"jobs", D:20, P:[3, 5, 8, 4], m:1 }, { x:"song", D:20, P:[9, 5, 2, 4], m:0 }] };
  /* how a chance is written at each level: as it is counted · in its simplest form · in mixed forms */
  const wr3 = (n, D, l, i) => { if(l === "a" || l === "own") return { n, d:D }; const q = rat(n, D); if(l === "b") return { n:q.n, d:q.d }; const j = (i || 0) % 3; return j === 0 ? { f:[q.n, q.d] } : j === 1 && ends10(q) ? { t:vs(q.v, 4) } : ends10(q) ? { t:vs(q.v * 100, 4) + "%" } : { f:[q.n, q.d] }; };
  /* a chance on its own (a sum, or what is left): decimals when the forms are mixed */
  const an3 = (n, D, l) => { const q = rat(n, D); return l === "c" ? ends10(q) ? { t:vs(q.v, 4) } : { f:[q.n, q.d] } : l === "b" ? { n:q.n, d:q.d } : { n, d:D }; };
  const parts3 = (x, P, D, l) => P.map((n, i) => ({ v:n / D, c:CX[x].c[i], w:CX[x].w[i], h:wr3(n, D, l, i) }));
  /* clues: [kind, …]: v one chance · e equally likely · t times as likely · s together · m more than. ru3 says it, ts3 tests it, rw3 is its row in the table of equations */
  const nq = (x, j, up) => { const w = CX[x].w[j]; return x === "col" ? up ? uw(w) : w : `‘${up ? uw(w) : w}’`; };
  const ru3 = (r, x, D, l, i) => { const w = j => nq(x, j), W = j => nq(x, j, 1), h = n => chH(wr3(n, D, l, i)); const P = j => `P(${CX[x].w[j]})`; return r[0] === "v" ? `The chance of ${w(r[1])} is ${h(r[2])}.` : r[0] === "e" ? `${W(r[1])} and ${w(r[2])} are equally likely.` : r[0] === "t" ? `${W(r[1])} is ${r[3] === 2 ? "twice" : `${wN(r[3])} times`} as likely as ${w(r[2])}.` : r[0] === "s" ? `${P(r[1])} + ${P(r[2])} = ${h(r[3])}` : `${P(r[1])} = ${P(r[2])} + ${h(r[3])}`; };
  const ts3 = (r, S3) => { const a = S3[r[1]], b = S3[r[2]]; return r[0] === "v" ? a === r[2] : r[0] === "e" ? a === b : r[0] === "t" ? a === r[3] * b : r[0] === "s" ? a + b === r[3] : a - b === r[3]; };
  const rw3 = (r, n) => { const v = Array(n + 1).fill(0); v[r[1]] = 1; if(r[0] === "v") v[n] = r[2]; else if(r[0] === "e") v[r[2]] = -1; else if(r[0] === "t") v[r[2]] = -r[3]; else if(r[0] === "s"){ v[r[2]] = 1; v[n] = r[3]; } else { v[r[2]] = -1; v[n] = r[3]; } return v; };
  /* what the clues settle, with “they all add up to 1”: rank, and which chances are known */
  function kn3(L, n, D){ const M = [Array(n).fill(1).concat([D]), ...L.map(r => rw3(r, n))]; let r = 0; const pv = []; for(let c = 0; c < n && r < M.length; c++){ let p = r; for(let i = r; i < M.length; i++) if(Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if(Math.abs(M[p][c]) < 1e-9) continue; [M[p], M[r]] = [M[r], M[p]]; const d = M[r][c]; M[r] = M[r].map(v => v / d); M.forEach((R2, i) => { if(i !== r && Math.abs(R2[c]) > 1e-12){ const f = R2[c]; M[i] = R2.map((v, j) => v - f * M[r][j]); } }); pv.push(c); r++; } const K = Array(n).fill(false); pv.forEach((c, i) => { K[c] = M[i].slice(0, n).every((v, j) => j === c || Math.abs(v) < 1e-9); }); return { r, K }; }
  const all3 = (S3, T) => { const n = S3.length, O2 = []; for(let i = 0; i < n; i++){ if(T.includes("v")) O2.push(["v", i, S3[i]]); for(let j = 0; j < n; j++){ if(i === j) continue; if(i < j && S3[i] === S3[j] && T.includes("e")) O2.push(["e", i, j]); const k = S3[i] / S3[j]; if(isInt(k) && k >= 2 && k <= 4 && T.includes("t")) O2.push(["t", i, j, k]); if(i < j && T.includes("s")) O2.push(["s", i, j, S3[i] + S3[j]]); if(S3[i] > S3[j] && T.includes("m")) O2.push(["m", i, j, S3[i] - S3[j]]); } } return O2; };
  const comp3 = (r, n, D, lo) => { for(;;){ const c = shR(r, toN3(D - 1)).slice(0, n - 1).sort((a, b) => a - b), P = [...c, D].map((v, i) => v - (i ? c[i - 1] : 0)); if(P.every(v => v >= lo)) return P; } }, toN3 = n => [...Array(n).keys()].map(i => i + 1);
  /* the wheel to build: two rules that leave only one answer */
  const G3 = { a:[["v", "e"], ["v", "t"]], b:[["v", "t"], ["v", "m"]], c:[["t", "t"], ["t", "e"], ["s", "t"]] };
  const GR3 = {}, grid3 = (n, D) => { const k = n + "," + D; if(GR3[k]) return GR3[k]; const O2 = [], go = (P, s) => { if(P.length === n - 1){ if(s < D) O2.push(P.concat([D - s])); return; } for(let v = 1; s + v < D; v++) go(P.concat([v]), s + v); }; go([], 0); return GR3[k] = O2; };
  function goal3(r, l, D){ for(let i = 0; i < 6000; i++){ const S3 = comp3(r, 3, D, 1), T = pkR(r, G3[l] || G3.a), A = all3(S3, T.slice(0, 1)), B = all3(S3, T.slice(1)); if(!A.length || !B.length) continue; const L = [pkR(r, A), pkR(r, B)]; if(L[0].join() === L[1].join() || new Set(S3).size === 1) continue; if(kn3(L, 3, D).K.every(Boolean) && L.every(z => grid3(3, D).filter(P => ts3(z, P)).length > 1)) return { S:S3, L, D }; } return { S:[1, 3, 6].map(v => v * D / 10), L:[["v", 0, D / 10], ["t", 2, 1, 2]], D }; }
  function mk3(l, r){ const x = l === "a" ? pkR(r, ["fair", "warm"]) : l === "b" ? pkR(r, ["fair", "warm", "jobs"]) : pkR(r, ["song", "jobs"]), n = CX[x].w.length, D = l === "a" ? pkR(r, [8, 10, 10]) : l === "b" ? pkR(r, [12, 20, 20]) : 20; for(;;){ const P = comp3(r, n, D, 1); if(new Set(P).size > 1 && Math.max(...P) >= 2 * Math.min(...P)) return { x, D, P, m:Math.floor(r() * n) }; } }
  function derive3(q){
    const { x, D, P, l } = q, n = P.length, r = seedR("d3", x, D, P, q.m), T = parts3(x, P, D, l), big = P.indexOf(Math.max(...P)), sml = P.indexOf(Math.min(...P)); let Q = q.own ? P : null; for(let i = 0; !Q || i < 60 && !q.own && (Q.join() === P.join() || rat(Q[q.m], D).v === 1 / n || D - Q[q.m] === Q[q.m]); i++) Q = comp3(r, n, D, 1);
    /* the smallest part grows, and the biggest gives it away */
    const up = sml, room = P[big] - 1, g = Math.max(1, Math.min(l === "a" ? 2 : 3, Math.floor(room / 2) || 1)), P2 = P.slice(); P2[up] += g; P2[big] -= g; const gl = goal3(r, l === "own" ? "a" : l, l === "a" || l === "own" ? 10 : 20);
    return { q, n, D, T, big, sml, Q, TQ:parts3(x, Q, D, l), m:q.m, rest:D - Q[q.m], up, g, P2, T2:parts3(x, P2, D, l), gl, X:CX[x] };
  }
  const plus3 = L => L.map(chH).join(" + "), ONE = () => S.set.form === "p" ? "100%" : "1";
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), { n, D, T, X, big, sml, Q, m, rest, up, g } = R, l = q.l, a3 = v => chH(an3(v, D, l)), one = l === "c" ? "1" : ONE(), P = q.P, U = v => `${v} of the ${D} small parts`, wo = wN(n);
    add("eq", X.nm, `${uw(wo)} things can happen: ${listAnd(X.w.slice(0, n))}.`, { dur:900, ask:askD(`${uw(wo)} things can happen. Does each one have a chance of ${cU(1, n)}?`, [["No: the parts aren’t the same size", Yes(`${nq(q.x, big)} has ${U(P[big])}, and ${nq(q.x, sml)} has only ${P[sml]}.`)], [`Yes: there are ${wo} of them`, "Only if the parts were all the same size. How much of the wheel does each one have?"], ["You can’t tell until you spin it", "You can: look at how much of the wheel each one has."]]), w:[SENT("The chance is how much of the wheel it has.", { gate:"eq" }), ...T.map(p => LINE(`P(${p.w}) = ${chH(p.h)}`, { gate:"eq" }))] });
    add("one", "Unroll the wheel", "The edge of the wheel rolls out into a bar.", { dur:3000, ask:askD("What do all the chances add up to?", [[one, Yes(`the wheel always stops on one of them, so together they are certain.`)], [String(n), `There are ${wo} things, but they share one wheel.`], ["It’s different for every wheel", "Every wheel is one whole wheel, however you share it out."]]), w:[LINE(`${plus3(T.map(p => p.h))} = ${one}`, { gate:"one" }), SENT("All the outcomes share 1.", { gate:"one" })] });
    const ot = Q.map((v, i) => i).filter(i => i !== m), hv = R.TQ[m].w; add("mis", "One is missing", "A new wheel, with one part covered.", { dur:900, ask:askF(`What is the chance of ${hv}?`, [[a3(Q[m]), Yes(`the others make ${a3(rest)}, and ${a3(Q[m])} is left.`)], [a3(rest), `That is the ${n === 3 ? "other two" : "others"} together. How much of the wheel is left?`], [cU(1, n), "Only if all the parts were the same size."], [a3(Math.max(1, Q[m] - 1)), `Then they would add up to ${a3(D - 1)}.`], [a3(Q[m] + 1), `Then they would add up to ${a3(D + 1)}.`]]), w:[LINE(`${one} − (${plus3(ot.map(i => R.TQ[i].h))}) = ${a3(Q[m])}`, { gate:"mis", ans:true })] });
    const wn = nq(q.x, up), ds = a3(g); add("big", "Make one bigger", `Back to the first wheel. ${nq(q.x, up, 1)} is going from ${chH(T[up].h)} to ${chH(R.T2[up].h)}.`, { dur:900, ask:askD(`${nq(q.x, up, 1)} gains ${ds}. What has to happen to the others?`, [[`Together, they lose ${ds}`, Yes(`it is still one wheel. What ${wn} gains, the others lose.`)], ["Nothing: they stay the same", `Then the chances would add up to ${a3(D + g)}. There is only one wheel to share.`], [`Each one loses ${ds}`, `Then they would add up to only ${a3(D - g * (n - 2))}.`]], { ms:1700 }), w:[LINE(`${plus3(R.T2.map(p => p.h))} = ${one}`, { gate:"big" })] });
    add("bld", "Build a wheel", "Drag the edges on the bar until both rules are true.", { dur:900, side:bld3Card, sideKey:"bld", hands:true, w:[LINE(() => bld3Done() ? `${plus3(R.gl.S.map(v => an3(v, R.gl.D, l === "own" ? "a" : l)))} = ${one}` : "", { live:true, ans:true })] });
    add("live", "The secret wheel", "One clue at a time. Take another clue, and the other team gets the next turn.", liveD());
  }
  const st3 = L => L.P.bld || (L.P.bld = { S:strt3(S.R.gl), ok:0, msg:"", good:0, chk:0 }), bld3Done = () => { const L = S.live && S.live.key === qKey ? S.live : null; return S.step > IDX.bld || !!(L && L.P.bld && L.P.bld.ok); };
  /* where the building starts: about equal parts, but never already right */
  const strt3 = g => { const D = g.D, a = Math.round(D / 3), P = [a, a, D - 2 * a]; return g.L.every(r => ts3(r, P)) ? [a + 1, a, D - 2 * a - 1] : P; };
  const bx3 = q => q.l === "c" || q.x === "jobs" || q.x === "song" ? "fair" : q.x;   /* the wheel to build has three parts */
  function bld3Card(){
    const L = needLive(), P = st3(L), R = S.R, g = R.gl, q = S.q, l = q.l === "own" ? "a" : q.l, x = bx3(q), rl = g.L.map((r, i) => `<li class="${P.chk ? ts3(r, P.S) ? "y" : "n" : ""}">${NB(ru3(r, x, g.D, l, i))}</li>`).join(""); const st = [0, 1].map(i => stepr("sz" + i, CX[x].w[i], chH(an3(P.S[i], g.D, l)), P.S[i] <= 1, P.S[2] <= 1)).join("");
    if(P.ok) return `<ul class="rul">${rl}</ul>${vsay(P.msg, "good")}<div class="ovBtns">${chip("re3", 1, "Start again")}</div>`; return `<div class="vHead">Make both of these true</div><ul class="rul">${rl}</ul>${st}<div class="vRow"><span>${nq(x, 2)} gets the rest</span><span>${chH(an3(P.S[2], g.D, l))}</span></div>${P.msg ? vsay(P.msg, "bad") : ""}<div class="ovBtns">${chip("ck3", 1, "Check", " go")}${chip("sh3", 1, "Show me")}</div>`;
  }
  /* ---------------- the game: a covered wheel and some clues ---------------- */
  const K3 = { a:{ n:3, D:10, T:["v", "e", "t"], v:1, p:0 }, b:{ n:4, D:20, T:["v", "e", "t", "s"], v:1, p:1 }, c:{ n:4, D:20, T:["v", "e", "t", "s", "m"], v:1, p:2 } };
  function clue3(l, r){
    const C = K3[l]; for(let i = 0; i < 4000; i++){ const S3 = comp3(r, C.n, C.D, 1), t = Math.floor(r() * C.n), A = shR(r, all3(S3, C.T)).filter(z => !(z[0] === "v" && z[1] === t)); if(new Set(S3).size < 2) continue; const L = []; let nv = 0, rk = 1; for(const z of A){ if(z[0] === "v" && nv >= C.v) continue; if("sm".includes(z[0]) && L.filter(y => "sm".includes(y[0])).length >= C.p) continue; const k = kn3(L.concat([z]), C.n, C.D); if(k.r <= rk) continue; L.push(z); rk = k.r; if(z[0] === "v") nv++; if(k.K[t]) break; } if(!kn3(L, C.n, C.D).K[t] || L.length < 2 || L.length > C.n - 1 || !L.some(z => z[0] !== "v")) continue; let e = L.length; for(let j = 1; j <= L.length; j++) if(kn3(L.slice(0, j), C.n, C.D).K[t]){ e = j; break; } if(e < 2) continue; const F = grid3(C.n, C.D).filter(P => L.slice(0, e - 1).every(z => ts3(z, P))); if(new Set(F.map(P => P[t])).size < 2) continue;   /* even somebody who knows that every part is a whole number of small parts can’t tell before clue e */
      const used = L.filter(z => z[0] === "v").map(z => z[1]), ex = shR(r, toN3(C.n).map(v => v - 1).filter(v => v !== t && !used.includes(v)))[0]; if(ex != null) L.push(["v", ex, S3[ex]]); return { S:S3, D:C.D, L, t, e }; }
    return { S:[2, 3, 5], D:10, L:[["v", 0, 2], ["m", 2, 1, 2], ["v", 1, 3]], t:2, e:2 };
  }
  const live3 = () => Object.assign({ P:{}, pt:[0, 0], rd:1, f:0 }, new3(S.set.lvl, 0, seedR("c3", S.set.lvl))), new3 = (l, f, r) => Object.assign(clue3(l, r), { l, sh:1, tn:f, ph:0, a:null, good:0 });
  function live3Card(){
    const L = needLive(), T = tmT(L.pt), i = L.tn, w = CX.col.w[L.t], all = L.sh >= L.L.length; if(L.ph === 0) return `${T}<div class="vHead">Round ${L.rd}: what is the chance of ${w}?</div><div class="said">${tmN(i)}, your turn.</div>${vsay(all ? "That was the last clue, so work it out." : "Do you know enough? If you take a clue, the other team goes next.")}<div class="ovBtns">${chip("kno3", 1, "We know it!", " go")}${chip("clu3", 1, "Another clue", "", all)}</div>`;
    if(L.ph === 1) return `${T}<div class="vHead">${tmN(i)}: the chance of ${w} is…</div>${stepr("an3", `P(${w})`, chH(an3(L.a, L.D, L.l)), L.a <= 1, L.a >= L.D - 1)}<div class="ovBtns">${chip("lk3", 1, "Lock it in", " go")}</div>`;
    return `${T}${vsay(`${L.good ? "Yes" : "No"}: ${w} is ${chH(an3(L.S[L.t], L.D, L.l))}. ${tmN(L.good ? i : 1 - i)} gets the point.`, L.good ? "good" : "bad")}${vsay(L.sh < L.e ? L.good ? "A lucky guess: there weren’t enough clues yet." : "There weren’t enough clues yet to be sure." : L.sh > L.e ? `You had enough after clue ${L.e}.` : `Clue ${L.e} was the one you needed.`)}<div class="ovBtns">${chip("nx3", 1, "Next wheel", " go")}</div>`;
  }
  const siz3 = (P, i, d) => { const D = +d; if(P.ok || P.S[i] + D < 1 || P.S[2] - D < 1) return; P.S[i] += D; P.S[2] -= D; P.chk = 0; P.msg = ""; };
  const ACT3 = {
    sz0:(L, d) => siz3(st3(L), 0, d), sz1:(L, d) => siz3(st3(L), 1, d), ck3:L => { const P = st3(L), g = S.R.gl, B = g.L.filter(r => !ts3(r, P.S)); P.chk = 1; P.ok = B.length ? 0 : 1; P.msg = P.ok ? "Both rules are true, and the parts still share 1." : B.length === 2 ? "Neither rule is true yet." : "One rule is true. Keep it true while you fix the other."; }, sh3:L => { const P = st3(L); P.S = S.R.gl.S.slice(); P.chk = 1; P.ok = 1; P.msg = "This is the only way to make both rules true."; }, re3:L => { L.P.bld = null; st3(L); },
    clu3:L => { if(L.ph || L.sh >= L.L.length) return; L.sh++; L.tn = 1 - L.tn; }, kno3:L => { if(L.ph) return; L.ph = 1; L.a = Math.round(L.D / 4); }, an3:(L, d) => { L.a = clamp(L.a + (+d), 1, L.D - 1); }, lk3:L => { if(L.ph !== 1) return; L.good = L.a === L.S[L.t] ? 1 : 0; L.pt[L.good ? L.tn : 1 - L.tn]++; L.ph = 2; goRun("rv", 0, 1, { one:2600 }); }, nx3:L => { const f = 1 - L.f; Object.assign(L, new3(S.set.lvl, f, Math.random), { f, rd:L.rd + 1 }); }
  };
  const HAND3 = {
    at:p => { const V = G.vw, L = needLive(); if(!V || !V.E || curId() !== "bld" || st3(L).ok) return null; const j = V.E.map((x, i) => [Math.abs(p[0] - x), i]).sort((a, b) => a[0] - b[0])[0]; return j[0] < Math.max(22, G.u * 1.3) && p[1] > V.y - G.u * 1.4 && p[1] < V.y + V.h + G.u * 1.4 ? { e:j[1], drag:true, V } : null; },
    down:() => true, move:(p, D, L) => { const P = st3(L), n = Math.round((p[0] - D.V.x) / D.V.w * S.R.gl.D), T = S.R.gl.D; if(D.e === 0){ const s = P.S[0] + P.S[1], a = clamp(n, 1, s - 1); P.S[0] = a; P.S[1] = s - a; } else { const e = clamp(n, P.S[0] + 1, T - 1); P.S[1] = e - P.S[0]; P.S[2] = T - e; } P.chk = 0; P.msg = ""; }, up:() => {}
  };
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const F = wheelF({ x:G.W * .06, y:0, w:G.W * .4, h:G.H }, null, { pad:.2 }); wheelS(sp, "w", F, R.T, 0, { D:R.D, nums:false }); legS(sp, "l", { x:G.W * .54, y:4, w:G.W * .4, h:G.H - 8 }, R.T, { nums:false }); return sp; }
    const b = roomB(k, idC(k) === "live" ? 1.05 : .95), id = idC(k), L = needLive(), H = bubH(b), live = id === "live", g = i => got(k, i), B = barF(b, 1, { h:2.6, bot:1.7 }), ar = aboveB(b, H + u * .2, barR({ top:live ? 2.3 : .7, h:2.6 }) * u), nar = ar.w < u * 27, wb = { x:ar.x, y:ar.y, w:ar.w * (nar ? .46 : .5), h:ar.h }, F = wheelF(wb, B), lg = { x:ar.x + ar.w * (nar ? .5 : .54), y:ar.y + u * .4, w:ar.w * (nar ? .49 : .44), h:ar.h - u * .8 };
    if(live){
      const run = k === S.step ? runOf("rv") : null, rt = run ? clamp(run.t / run.len, 0, 1) : 1, P = parts3("col", L.S, L.D, L.l), done = L.ph === 2, t = done ? ease(seg(rt, .25, 1)) : 0, C = L.L.slice(0, L.sh), W0 = CX.col.w.slice(0, L.S.length); bubS(sp, "b", b, `What is the chance of ${CX.col.w[L.t]}?`);
      if(!done){ sp.push(rawS("w", `<circle cx="${f1(F.x)}" cy="${f1(F.y)}" r="${f1(F.r)}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2.4" stroke-dasharray="7 5"/>`, { z:1 }), txS("wq", F.x, F.y + F.r * .36, "?", { fs:F.r * 1.05, c:"#94a3b8", fix:true, own:true, halo:false })); sp.push(rawS("br", `<rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>`, { z:1 })); } else { if(rt >= 1) partB(sp, "br", B, P, {}); wheelS(sp, "w", F, P, 0, { D:L.D, o:rt < 1 ? .35 : 1, nums:rt >= 1 }); if(rt < 1) wheelS(sp, "w2", F, P, t, { ptr:false }); }
      /* the colours on the wheel, in small, under the clues; and the clues, one under another */
      const ch = Math.min(u * 3.1, lg.h / Math.max(3, L.L.length)), x0 = nar ? lg.x - ar.w * .02 : lg.x - ar.w * .03, cw = ar.x + ar.w - x0; C.forEach((r, i) => { const y = lg.y + i * ch, t2 = ru3(r, "col", L.D, L.l, i), nw2 = i === L.sh - 1 && !done; cluS(sp, "c" + i, { x:x0, y, w:cw, h:ch - u * .35 }, i + 1, t2, nw2); });
      const cs = u * 1.05, kg = u * .35, sg = u * 1.3, tw1 = W0.reduce((a, w) => a + txW(w, 1, "ui"), 0), k0 = W0.length * (cs + kg) + (W0.length - 1) * sg, fk = Math.min(ft(1.05), (B.w - k0) / tw1), yk = B.y - u * .75; let xk = B.x + (B.w - k0 - fk * tw1) / 2; W0.forEach((w, i) => { sp.push(rawS("k" + i, `<rect x="${f1(xk)}" y="${f1(yk - cs * .87)}" width="${f1(cs)}" height="${f1(cs)}" rx="3" fill="${SHC[CX.col.c[i]][0]}" stroke="${SHC[CX.col.c[i]][1]}" stroke-width="${i === L.t ? 3.4 : 2}"/>`, { z:1 }), txS("kw" + i, xk + cs + kg, yk, w, { a:"start", cls:"ui", fs:fk, c:i === L.t ? "#be185d" : COL.line, fix:true, own:true, halo:false })); xk += cs + kg + txW(w, fk, "ui") + sg; });
      endsB(sp, "en", B, { words:!nar }); return sp;
    }
    const nm = R.X.nm; if(id === "bld"){ const x = bx3(q), l = q.l === "own" ? "a" : q.l, Pp = k === S.step ? st3(L) : { S:strt3(R.gl) }, P = parts3(x, Pp.S, R.gl.D, "a").map((p, i) => Object.assign(p, { h:an3(Pp.S[i], R.gl.D, l) })); bubS(sp, "b", b, "Share out the wheel so that both rules are true"); wheelS(sp, "w", F, P, 0, { D:R.gl.D }); legS(sp, "l", lg, P, {}); partB(sp, "br", B, P, {}); const E = [B.X(P[0].v), B.X(P[0].v + P[1].v)]; if(!Pp.ok) E.forEach((X, i) => sp.push(rawS("eg" + i, `<path d="M${f1(X)} ${f1(B.y - u * .5)}V${f1(B.y + B.h + u * .3)}" stroke="#0f172a" stroke-width="3"/>`, { z:2 }), hdlS("eh" + i, [X, B.y - u * .55], "#0f172a", u * .5))); if(k === S.step && liveOn()) G.vw = { E, y:B.y, h:B.h, x:B.x, w:B.w }; endsB(sp, "en", B, { words:!nar }); return sp; }
    const mis = id === "mis", bg = id === "big", v = mis ? g("mis") : bg ? g("big") : 0, P = mis ? R.TQ.map((p, i) => i === R.m && v <= .5 ? Object.assign({}, p, { q:1 }) : p) : bg ? R.T.map((p, i) => Object.assign({}, p, { v:lerp(p.v, R.T2[i].v, v), h:v > .5 ? R.T2[i].h : p.h })) : R.T;
    bubS(sp, "b", b, id === "eq" ? `${nm}: is each one equally likely?` : id === "one" ? "What do all the chances add up to?" : mis ? `${R.TQ[R.m].w}: how much of the wheel is left?`.replace(/^./, c => c.toUpperCase()) : `Make ${nq(q.x, R.up)} bigger`);
    const un = id === "one", t = un ? G.e : 0; if(un){ sp.push(rawS("gh", `<circle cx="${f1(F.x)}" cy="${f1(F.y)}" r="${f1(F.r)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 5"/>`, { z:0, o:seg(t, .2, .5) })); if(t >= 1) partB(sp, "br", B, P, {}); else wheelS(sp, "w", F, P, t, { D:R.D, dt:1 - seg(t, .5, .9) }); if(t >= 1) wheelS(sp, "w", F, P, 0, { D:R.D, nums:false, o:.38, ptr:false }); }
    else { wheelS(sp, "w", F, P, 0, { D:mis && v <= .5 && q.l !== "a" ? 0 : R.D, nums:id !== "eq" || g("eq") > .5 }); if(id !== "eq") partB(sp, "br", B, P, {}); }
    legS(sp, "l", lg, P, { hide:mis && v <= .5 ? i => i === R.m : id === "eq" && g("eq") <= .5 ? () => true : null }); endsB(sp, "en", B, { words:!nar, o:id === "eq" ? .35 : 1 }); if(id === "eq") sp.push(rawS("eb", `<rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="4" fill="#fff" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 5"/>`, { z:0 })); return sp;
  }
  /* a clue on a card. The words can have a fraction in them, so they are drawn as HTML words would be: plain on the board */
  function cluS(sp, key, b, n, h, on){ const u = G.u, t = plT(h), W = fitW(t, b.w - u * 2.5, ft(1.02), 8.4); if(W.L.length * W.fs * 1.18 > b.h - u * .25) W.fs = Math.max(8, (b.h - u * .25) / W.L.length / 1.18); sp.push(rawS(key, `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" rx="${f1(u * .45)}" fill="${on ? "#fefce8" : "#fff"}" stroke="${on ? "#ca8a04" : "#cbd5e1"}" stroke-width="${on ? 2.6 : 1.8}"/><circle cx="${f1(b.x + u * 1.1)}" cy="${f1(b.y + b.h / 2)}" r="${f1(u * .72)}" fill="${on ? "#ca8a04" : "#64748b"}"/>${oneText(b.x + u * 1.1, b.y + b.h / 2 + u * .34, String(n), u * .95, "middle", "ui", "#fff", 1, false)}${linesS(W, b.x + u * 2 + (b.w - u * 2.3) / 2, b.y + b.h / 2, COL.ink)}`, { z:2 })); }
  /* HTML words as plain ones for the board: a stacked fraction becomes ¼ or 3/20 */
  const plT = h => String(h).replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, (z, a, c) => VF[`${a}/${c}`] || `${a}/${c}`).replace(/<[^>]+>/g, "").replace(/\u00a0/g, " ");

  /* ================= tab 4: can it be right? ================= */
  /* each one: nm what the table is about · R what could happen, and nothing else can, unless both: then two of them can happen together · how: how you would find out */
  const TB = { bus:{ nm:"When does the bus come?", s:"The bus", R:["early", "on time", "late", "not at all"], how:"watch the bus on many days" }, kick:{ nm:"A penalty kick", s:"Penalty kick", R:["goal", "saved", "missed"], how:"take many kicks" }, game:{ nm:"Our next game", s:"Next game", R:["win", "draw", "lose"], how:"play many games" }, lights:{ nm:"The traffic lights when we get there", s:"Traffic lights", R:["green", "yellow", "red"], c:"gyr", how:"write down the colour many times" }, cup:{ nm:"How does a paper cup land?", s:"Paper cup", R:["on its base", "upside down", "on its side"], how:"drop the cup many times" }, dip:{ nm:"The lucky dip", s:"Lucky dip", R:["toy", "sticker", "pencil", "lolly"], how:"take out many prizes, putting each one back" }, rain:{ nm:"Tomorrow’s weather", s:"Tomorrow", R:["it rains", "it’s windy"], both:"it can rain and be windy on the same day" }, full:{ nm:"The next bus", s:"Next bus", R:["it’s late", "it’s full"], both:"a bus can be late and full" } }, TK = ["bus", "kick", "game", "lights", "cup", "dip"];
  const L4 = { a:[{ x:"bus", D:10, V:[1, 7, 3] }, { x:"game", D:10, V:[5, 2, 2] }, { x:"lights", D:10, V:[5, -1, 6] }], b:[{ x:"cup", D:20, V:[3, 5, 14] }, { x:"dip", D:20, V:[5, 11, 2] }, { x:"kick", D:20, V:[15, 4, 1] }], c:[{ x:"dip", D:20, V:[5, 6, 8, 3] }, { x:"bus", D:20, V:[1, 14, 3, 2] }, { x:"dip", D:20, V:[10, 4, 3, 1] }] };
  const wr4 = (n, D, l, i) => l === "own" ? { n, d:D } : wr3(n, D, l, i), sumA = a => a.reduce((x, y) => x + y, 0);
  const ty4 = (V, D, x) => V.some(v => v < 0) ? "neg" : V.some(v => v > D) ? "big" : TB[x] && TB[x].both ? "both" : sumA(V) > D ? "over" : sumA(V) < D ? "under" : "ok";
  /* the fewest chances to change so that it could be right */
  const min4 = (V, D) => { const bad = V.filter(v => v < 0 || v > D).length, one = i => { const o = D - (sumA(V) - V[i]); return o >= 0 && o <= D && V.every((v, j) => j === i || v >= 0 && v <= D); }; return bad === 0 && sumA(V) === D ? 0 : V.some((v, i) => one(i)) ? 1 : 2; };
  function mk4(l, r, ty, x){ const D = l === "a" ? 10 : 20; for(let i = 0; i < 4000; i++){ const X = x || pkR(r, TK), n = l === "c" && TB[X].R.length > 3 ? 4 : 3, T = ty || pkR(r, l === "a" ? ["over", "over", "under", "neg", "ok"] : ["over", "under", "under", "ok", "big"]), V = comp3(r, n, D, 1); const j = Math.floor(r() * n), d = 1 + Math.floor(r() * (l === "a" ? 2 : 3)); if(T === "over") V[j] += d; else if(T === "under"){ if(V[j] - d < 1) continue; V[j] -= d; } else if(T === "neg"){ const m = (j + 1) % n; V[m] += V[j] + d; V[j] = -d; } else if(T === "big"){ V[j] = D + 1 + Math.floor(r() * 4); } if(ty4(V, D, X) !== T || V.some((v, a) => T !== "big" && T !== "neg" && v >= D) || new Set(V).size < 2) continue; if(T === "neg" && V.some(v => v > D)) continue; return { x:X, D, V }; } return { x:"bus", D:10, V:[1, 7, 3] }; }
  const both4 = r => { const x = pkR(r, ["rain", "full"]), D = 10, a = 5 + Math.floor(r() * 4), b = 11 - a + 1 + Math.floor(r() * 2); return { x, D, V:[a, clamp(b, 4, 9)] }; };
  const rows4 = (z, l) => z.W ? z.W.map((w, i) => ({ w, h:z.H[i], u:z.V[i], v:z.V[i] / z.D, c:"rbyg"[i] })) : z.V.map((n, i) => ({ w:TB[z.x].R[i], h:wr4(n, z.D, l, i), u:n, v:n / z.D, c:(TB[z.x].c || "rbyg")[i] }));
  function derive4(q){ const r = seedR("d4", q.x, q.V, q.D), l = q.l, T = rows4(q, l), ty = q.W ? ty4(q.V, q.D, "own") : ty4(q.V, q.D, q.x), t2 = l === "c" && ty !== "ok" ? both4(r) : mk4(l === "own" ? "a" : l, r, ty === "ok" ? pkR(r, ["over", "under"]) : "ok", pkR(r, TK.filter(x => x !== q.x && x !== "bus"))), l2 = t2.x === "rain" || t2.x === "full" ? "a" : l === "own" ? "a" : l; return { q, T, ty, sum:sumA(q.V), D:q.D, bad:q.V.findIndex(v => v < 0 || v > q.D), nf:min4(q.V, q.D), t2, l2, T2:rows4(t2, l2), y2:ty4(t2.V, t2.D, t2.x), nm:q.W ? "Your own table" : TB[q.x].nm, how:q.W ? "try it many times" : TB[q.x].how }; }
  const say4 = (T, D, l) => a => chH(an3(a, D, l === "own" ? "a" : l));
  /* the verdict on one table: right first */
  function ver4(ty, s, D, l, x, T){ const h = say4(0, D, l), one = l === "c" ? "1" : ONE(), sh = "It could be right", no = "It can’t be right"; return ty === "ok" ? [[`${sh}: they share exactly ${one}`, Yes("every chance is from 0 to 1, and together they make one whole.")], [`${no}: the chances aren’t equal`, "They don’t have to be equal. They only have to share one whole."], [`${no}: ${one} means it always happens`, "Something from the list always happens. That’s why they add up to one whole."]] : ty === "over" ? [[`${no}: together they are more than ${one}`, Yes(`they add up to ${h(s)}. There is only one whole to share.`)], [`${sh}: each one is less than ${one}`, `Each one is fine on its own, but together they make ${h(s)}.`], [`${sh}: they are only estimates`, "Estimates have to share one whole too."]] : ty === "under" ? [[`${no}: together they are less than ${one}`, Yes(`they only add up to ${h(s)}. Either a chance is too small, or something isn’t on the list.`)], [`${sh}: they don’t go past ${one}`, `Something always happens, so they have to make exactly ${one}. These only make ${h(s)}.`], [`${sh}: ${h(s)} is close enough`, "Close isn’t enough. Something always happens, so the whole bar has to be filled."]] : ty === "neg" ? [[`${no}: a chance can’t be less than 0`, Yes("0 is impossible, and nothing is less likely than that.")], [`${sh}: it’s just very unlikely`, "Impossible is 0. Nothing can be less likely than that."], [`${sh}: ${s === D ? `they add up to ${one}` : "the others are fine"}`, "Each chance has to be from 0 to 1 as well."]] : ty === "big" ? [[`${no}: a chance can’t be more than ${one}`, Yes(`${one} is certain, and nothing is more likely than that.`)], [`${sh}: it’s just very likely`, `Certain is ${one}. Nothing can be more likely than that.`], [`${sh}: the others are fine`, "Each chance has to be from 0 to 1."]] : [[`${sh}: both can happen`, Yes(`${TB[x].both}, so they don’t have to share one whole.`)], [`${no}: they add up to ${h(s)}`, `That only matters when just one of them can happen. Here, ${TB[x].both}.`], [`${no}: ${h(D - T[0].u)} is left for the other one`, `Not here: ${TB[x].both}.`]]; }
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { T, ty, D, sum, bad } = R, l = q.l, h = say4(0, D, l), one = l === "c" ? "1" : ONE(), okc = ty === "ok" || ty === "both", W = { a:"it could be right", b:"it can’t be right" }, sm = T.reduce((a, t) => t.v < a.v ? t : a), bg = T.reduce((a, t) => t.v > a.v ? t : a), gd = bad < 0 ? null : T.find((t, i) => i !== bad);
    add("call", "A table of chances", `Somebody made this table. It has everything that could happen.`, { dur:700, ask:askK("Could these chances be right?", [["It could be right", ""], ["It can’t be right", ""]], okc ? 0 : 1, { hold:true, why:null, words:W }) });
    add("each", "One at a time", "First, look at each chance on its own.", { dur:500, ask:bad < 0 ? askD("Is there a chance here that can’t be right on its own?", [["No: each one is from 0 to 1", Yes("each one is possible on its own. Now look at them together.")], [`Yes: ${chH(sm.h)} is too small`, "Any chance from 0 to 1 is possible, even a very small one."], [`Yes: ${chH(bg.h)} is too big`, `It is less than ${one}, so it’s possible on its own.`]]) : askD("Is there a chance here that can’t be right on its own?", [[`Yes: ${chH(T[bad].h)}`, Yes(T[bad].u < 0 ? "no chance is less than 0." : `no chance is more than ${one}.`)], [sum === D ? `No: they add up to ${one}` : "No: they’re all possible", `${sum === D ? "They do, but e" : "E"}ach chance also has to be from 0 to ${one}.`], [`Yes: ${chH(gd.h)}`, `${chH(gd.h)} is from 0 to ${one}, so it’s possible.`]]), w:[SENT(`Every chance is from 0 to ${one}.`, { gate:"each" })] });
    if(bad < 0) add("sum", "All together", "Now put them end to end on the bar.", { dur:600, ask:askF("What do they add up to?", [[h(sum), Yes(l === "c" ? `as decimals, ${T.map(t => decS(t.v)).join(" + ")}.` : D === 10 || D === 20 ? `${q.V.join(" + ")} = ${sum} ${D === 10 ? "tenths" : "twentieths"}.` : `${T.map(t => chH(t.h)).join(" + ")}.`)], sum !== D ? [one, "Add them again. Don’t just expect them to make 1."] : null, [h(sum + 1), "Add them again."], [h(sum - 1), "Add them again."]], { ms:2600 }), w:[LINE(`${T.map(t => chH(t.h)).join(" + ")} = ${sum === D ? one : h(sum)}`, { gate:"sum" })] });
    add("so", "So, could it be right?", okc ? "Every chance is possible. Together?" : "Think about each one, and all of them together.", { dur:500, back:calledBack("call", W, okc ? "a" : "b"), tipNow:() => told("so") ? `${uw(W[okc ? "a" : "b"])}.${verdict("call", W, okc ? "a" : "b")}` : "Think about each one, and all of them together.", tip:"It can’t be right. You said it could be right. Look again.", ask:askD("What do you say?", ver4(ty, sum, D, l, q.x, T)), w:[SENT({ ok:`It could be right: they share exactly ${one}.`, over:`It can’t be right: together they are more than ${one}.`, under:`It can’t be right: together they are less than ${one}.`, neg:"It can’t be right: a chance is less than 0.", big:`It can’t be right: a chance is more than ${one}.`, both:"It could be right." }[ty], { gate:"so" })] });
    if(ty === "ok") add("must", "Could be, or must be?", `They add up to ${one}.`, { dur:500, ask:askD("Does that prove the table is right?", [["No: it only shows that it could be", Yes(`other numbers add up to ${one} too. To find out, you’d have to ${R.how}.`)], [`Yes: the chances add up to ${one}`, `So would lots of other tables, and they can’t all be right.`], ["Yes: somebody worked it out", "They could still be wrong. Test it."]]), w:[SENT(`Adding up to ${one} doesn’t prove it. Test it.`, { gate:"must" })] });
    else if(R.nf && D <= 100) add("fix", "Fix it", `Change ${R.nf === 1 ? "one chance" : "two chances"} so that it could be right.`, { dur:600, side:fix4Card, sideKey:"fix", hands:true, w:[LINE(() => fix4Done() ? `${fixV4().map(v => h(v)).join(" + ")} = ${one}` : "", { live:true, ans:true })] });
    add("two", "One more table", R.y2 === "both" ? "A different table: two things that could happen." : "A different table. It has everything that could happen.", { dur:800, ask:askD("Could this one be right?", ver4(R.y2, sumA(R.t2.V), R.t2.D, R.l2, R.t2.x, R.T2), { ms:2400 }), w:[SENT(R.y2 === "both" ? "If both can happen, the chances don’t have to share 1." : R.y2 === "ok" ? "The second table could be right." : "The second table can’t be right.", { gate:"two" })] });
    add("live", "Spot the fake", "Three tables. Two could be right, and one can’t. Find it.", liveD());
  }
  const st4 = L => L.P.fix || (L.P.fix = { V:S.q.V.slice(), ch:[], ok:0, msg:"" }), fix4Done = () => { const L = S.live && S.live.key === qKey ? S.live : null; return S.step > IDX.fix || !!(L && L.P.fix && L.P.fix.ok); };
  const sol4 = () => { const R = S.R, D = R.D, V = S.q.V.slice(); if(R.nf === 1){ const i = V.map((v, j) => j).filter(j => { const o = D - (sumA(V) - V[j]); return o >= 0 && o <= D && V.every((v, a) => a === j || v >= 0 && v <= D); }).sort((a, b) => V[b] - V[a]).sort((a, b) => (V[a] >= 0 && V[a] <= D ? 1 : 0) - (V[b] >= 0 && V[b] <= D ? 1 : 0))[0]; V[i] = D - (sumA(V) - V[i]); return V; } const b = R.bad; V[b] = V[b] < 0 ? 1 : 1; const o = sumA(V) - D, j = V.indexOf(Math.max(...V)); V[j] -= o; return V; }, fixV4 = () => { const L = S.live && S.live.key === qKey ? S.live : null; return L && L.P.fix && L.P.fix.ok ? L.P.fix.V : sol4(); };
  function fix4Card(){
    const L = needLive(), P = st4(L), R = S.R, h = say4(0, R.D, S.q.l); if(P.ok) return `<div class="vHead">Now it could be right</div>${vsay(P.msg, "good")}<div class="ovBtns">${chip("re4", 1, "Start again")}</div>`;
    return `<div class="vHead">Change ${R.nf === 1 ? "one of them" : "two of them"}</div>${R.T.map((t, i) => stepr("ch" + i, esc(t.w), P.ch.includes(i) ? h(P.V[i]) : chH(t.h), P.V[i] <= Math.min(0, S.q.V[i]), P.V[i] >= Math.max(R.D, S.q.V[i]))).join("")}${P.msg ? vsay(P.msg, "bad") : ""}<div class="ovBtns">${chip("ck4", 1, "Check", P.ch.length ? " go" : "", !P.ch.length)}${chip("re4", 1, "Start again", "", !P.ch.length)}${chip("sh4", 1, "Show me")}</div>`;
  }
  const chg4 = (L, i, d) => { const P = st4(L), R = S.R; if(P.ok || !P.V || i >= P.V.length) return; if(!P.ch.includes(i)){ if(P.ch.length >= R.nf){ P.msg = `Only ${R.nf === 1 ? "one" : "two"} may change. Press ‘Start again’ to change a different one.`; return; } P.ch.push(i); } P.V[i] += d; P.msg = ""; if(P.V[i] === S.q.V[i]) P.ch = P.ch.filter(j => j !== i); };
  /* ---------------- the game: spot the fake ---------------- */
  function new4(l, r){ const X = shR(r, TK).slice(0, 3), k = Math.floor(r() * 3), ty = pkR(r, l === "a" ? ["over", "over", "under", "neg"] : ["over", "under", "over", "under", "big"]); return { T:X.map((x, i) => { const z = mk4(l === "c" ? "c3" : l, r, i === k ? ty : "ok", x); return Object.assign(z, { R:rows4(z, l) }); }), k, ty, pick:null, ph:0 }; }
  const live4 = () => Object.assign({ P:{}, pt:[0, 0], rd:1, tn:0 }, new4(S.set.lvl, seedR("f4", S.set.lvl)));
  function live4Card(){
    const L = needLive(), T = tmT(L.pt), i = L.tn, l = S.set.lvl; if(!L.ph) return `${T}<div class="vHead">Round ${L.rd}</div><div class="said">${tmN(i)}: which table can’t be right?</div><div class="thr3">${[0, 1, 2].map(j => chip("pk4", j, `Table ${j + 1}`, " go")).join("")}</div>${vsay("In each table, nothing else can happen.")}`;
    const f = L.T[L.k], s = sumA(f.V), h = v => chH(an3(v, f.D, l)), good = L.pick === L.k; return `${T}${vsay(`${good ? "Yes" : "No"}: table ${L.k + 1} is the fake. ${tmN(good ? i : 1 - i)} gets the point.`, good ? "good" : "bad")}${vsay(L.ty === "over" ? `It adds up to ${h(s)}: too much.` : L.ty === "under" ? `It adds up to ${h(s)}: not enough.` : L.ty === "neg" ? "A chance can’t be less than 0." : `A chance can’t be more than ${l === "c" ? "1" : ONE()}.`)}<div class="ovBtns">${chip("nx4", 1, "Next three", " go")}</div>`;
  }
  const ACT4 = {
    ch0:(L, d) => chg4(L, 0, +d), ch1:(L, d) => chg4(L, 1, +d), ch2:(L, d) => chg4(L, 2, +d), ch3:(L, d) => chg4(L, 3, +d), re4:L => { L.P.fix = null; st4(L); }, sh4:L => { const P = st4(L); P.V = sol4(); P.ch = P.V.map((v, i) => i).filter(i => P.V[i] !== S.q.V[i]); P.ok = 1; P.msg = "One way to do it. There are others."; },
    ck4:L => { const P = st4(L), R = S.R, D = R.D, h = say4(0, D, S.q.l), s = sumA(P.V), b = P.V.find(v => v < 0 || v > D); if(b != null){ P.msg = `${h(b)} can’t be right on its own.`; return; } if(s !== D){ P.msg = `Now they add up to ${h(s)}.`; return; } P.ok = 1; P.msg = `Every chance is possible, and together they make ${S.q.l === "c" ? "1" : ONE()}.`; },
    pk4:(L, v) => { if(L.ph) return; L.pick = +v; L.ph = 1; L.pt[L.pick === L.k ? L.tn : 1 - L.tn]++; goRun("fk", 0, 1, { one:2600 }); }, nx4:L => { Object.assign(L, new4(S.set.lvl, Math.random)); L.tn = 1 - L.tn; L.rd++; }
  };
  const HAND4 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  /* 0 and 1 under a bar that has room past 1, and the post at 1 */
  function post4(sp, key, F, o){ const u = G.u, fs = ft(1.02), y = F.y + F.h + u * 1.3, H2 = S.set.form === "p" ? ["0%", "100%"] : ["0", "1"], op = o && o.o != null ? o.o : 1; sp.push(rawS(key, `<path d="M${f1(F.x)} ${f1(F.y + F.h)}v${f1(u * .42)}" stroke="${COL.line}" stroke-width="2"/><path d="M${f1(F.X(1))} ${f1(F.y - u * .7)}V${f1(F.y + F.h + u * .42)}" stroke="#0f172a" stroke-width="3.6"/>`, { z:2, o:op }), txS(key + "0", F.x, y, H2[0], { fs, c:COL.line, fix:true, own:true, halo:false, o:op }), txS(key + "1", F.X(1), y, H2[1], { fs, c:COL.line, fix:true, own:true, halo:false, o:op })); }
  function scene4(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ legS(sp, "l", { x:G.W * .2, y:4, w:G.W * .6, h:G.H - 8 }, R.T, {}); return sp; }
    const b = roomB(k, idC(k) === "live" ? 1.05 : .95), id = idC(k), L = needLive(), H = bubH(b), live = id === "live", g = i => got(k, i);
    if(live){
      const run = k === S.step ? runOf("fk") : null, rt = run ? clamp(run.t / run.len, 0, 1) : L.ph ? 1 : 0, e = L.ph ? ease(seg(rt, .05, .55)) : 0, ar = aboveB(b, H + u * .1, 0), rh = ar.h / 3, top4 = Math.max(1.32, ...L.T.map(z => z.R.reduce((a, t) => a + Math.max(0, t.v), 0) + (z.R.some(t => t.u < 0) ? .26 : .04))); bubS(sp, "b", b, "Two could be right. Which one can’t?");
      L.T.forEach((z, j) => { const y = ar.y + j * rh, T = z.R, n = T.length, fs = ft(1.05), bh = Math.min(rh - u * 2.6, u * 3.4), y1 = y + u * 1.45, x0 = b.x + u * .4, W = b.w - u * .8, unit = W / top4, fk = j === L.k, sh = L.ph && rt > .6, ttl = `Table ${j + 1}: ${TB[z.x].s}`, vd = sh ? fk ? "can’t be right" : "could be right" : ""; let at = 0, s = "", nm4 = ""; sp.push(txS("tt" + j + ttl, x0, y + u * 1.05, ttl, { a:"start", cls:"ui", fs, c:sh ? fk ? "#b91c1c" : "#15803d" : COL.ink, fix:true, own:true, halo:false })); if(vd) sp.push(txS("tv" + j, b.x + b.w - u * .4, y + u * 1.05, vd, { a:"end", cls:"ui", fs, c:fk ? "#b91c1c" : "#15803d", fix:true, own:true, halo:false }));
        T.forEach((t, i) => { const v = Math.max(0, t.v), xa = lerp(x0 + i * W / n, x0 + at * unit, e), wa = lerp(W / n - u * .3, v * unit, e), c = SHC[t.c], bad = sh && (t.u < 0 || t.u > z.D); at += v; const cf = Math.min(ft(1.25), chF(t.h) ? bh * .42 : bh * .6), cw = chW(t.h, cf), cy = y1 + bh / 2, neg = t.u < 0, pc = clr1(v2 => x0 + v2 * unit, at - v, at), cx = lerp(xa + wa - cw / 2 - u * .45, neg ? x0 + W - u * 1.6 : pc[0], e), nw = W / n - u * 1.35 - cw, nf = fitW(t.w, nw, ft(1), 8.6); s += `<rect x="${f1(xa + .6)}" y="${f1(y1)}" width="${f1(Math.max(1.5, wa - 1.2))}" height="${f1(bh)}" rx="5" fill="${e > 0 ? mixC("#ffffff", c[0], e) : "#ffffff"}" stroke="${bad ? "#dc2626" : mixC("#94a3b8", c[1], e)}" stroke-width="${bad ? 3.4 : 2}"/>`; if(e < .5) nm4 += `<g opacity="${(1 - 2 * e).toFixed(2)}">${linesS(nf, xa + u * .4 + Math.max(...nf.L.map(w => txW(w, nf.fs, "ui"))) / 2, cy, COL.line)}</g>`; if(e < .5 || neg || cw < Math.min(wa, e >= 1 ? pc[1] : 1e9) - 3) chS(sp, `nc${j}_${i}`, cx, cy, t.h, { fs:cf, c:bad ? "#b91c1c" : COL.ink }); });
        sp.push(rawS("bx" + j, s + nm4, { z:1 })); if(e > 0) sp.push(rawS("ps" + j, `<path d="M${f1(x0 + unit)} ${f1(y1 - u * .3)}v${f1(bh + u * .6)}" stroke="#0f172a" stroke-width="3.6"/>`, { z:3, o:e }), txS("p1" + j, x0 + unit, y1 + bh + u * 1.2, S.set.form === "p" && S.set.lvl !== "c" ? "100%" : "1", { fs:ft(.95), c:COL.line, fix:true, own:true, halo:false, o:e })); });
      return sp;
    }
    const two = id === "two", fix = id === "fix", l = two ? R.l2 : q.l, Pf = fix && k === S.step ? st4(L) : null, D = two ? R.t2.D : R.D, T = two ? R.T2 : Pf ? R.T.map((t, i) => Pf.ch.includes(i) ? Object.assign({}, t, { u:Pf.V[i], v:Pf.V[i] / D, h:an3(Pf.V[i], D, l === "own" ? "a" : l) }) : t) : R.T, tot = T.reduce((a, t) => a + Math.max(0, t.v), 0), ty = two ? R.y2 : R.ty, B = longB(b, 0, Math.max(1.35, tot + .06, R.sum / R.D + .06)), nm = two ? TB[R.t2.x].nm : R.nm; bubS(sp, "b", b, nm);
    const ar = aboveB(b, H + u * .3, b.y + b.h - B.y + u * 1.5 + (two && ty === "both" ? B.h : 0)), tw = Math.min(ar.w - u, u * 25), tb = { x:ar.x + (ar.w - tw) / 2, y:ar.y, w:tw, h:ar.h }, rn = T.length, bh2 = Math.min(tb.h, rn * u * 3.1 + u * .8), y0 = tb.y + (tb.h - bh2) / 2; sp.push(rawS("tbx", `<rect x="${f1(tb.x)}" y="${f1(y0)}" width="${f1(tb.w)}" height="${f1(bh2)}" rx="${f1(u * .6)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/>`, { z:0 }));
    const sB = id === "each" ? g("each") > .5 : atS(k, "each") && !two && !(Pf && Pf.ch.length), v = two ? g("two") : id === "sum" ? g("sum") : R.bad >= 0 ? id === "so" ? g("so") : atS(k, "so") ? 1 : 0 : atS(k, "sum") ? 1 : 0; legS(sp, "l", { x:tb.x + u * .8, y:y0 + u * .3, w:tb.w - u * 1.6, h:bh2 - u * .6 }, T, { rh:3.1, bad:sB ? i => T[i].u < 0 || T[i].u > D : null });
    const n = T.length, P = T.map((t, i) => Object.assign({}, t, { v:Math.max(0, t.v), e:v >= 1 ? 1 : ease(clamp(v * (n + .6) - i, 0, 1)) })); if(two && ty === "both"){ /* two things that can both happen each have a bar of their own */ const h2 = B.h; if(v > 0) P.forEach((p, i) => { const F = Object.assign({}, B, { y:B.y - h2 - u * .35 + i * (h2 + u * .35) }); partB(sp, "br" + i, F, [p], {}); }); else partB(sp, "br", B, [], {}); post4(sp, "ps", v > 0 ? Object.assign({}, B, { y:B.y - h2 - u * .35, h:2 * h2 + u * .35 }) : B); }
    else { partB(sp, "br", B, P, {}); post4(sp, "ps", B); if(v >= 1 && ty === "under" && !(Pf && Pf.ch.length) || v >= 1 && tot < 1 - 1e-9){ const X = (B.X(tot) + B.X(1)) / 2; if(B.X(1) - B.X(tot) > u * .9) sp.push(txS("gp", X, B.y + B.h / 2 + u * .5, "?", { fs:Math.min(u * 1.6, (B.X(1) - B.X(tot)) * .9), c:"#be185d", fix:true, own:true, halo:false })); } }
    return sp;
  }

  /* ---------------- the four tabs, side by side ---------------- */
  const REVEAL = ["a", "b", "cmp", "num", "beat", "ten", "now", "idea", "way", "keep", "sure", "eq", "mis", "big", "each", "sum", "so", "two"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  const okQ = q => ({ ok:q.tab === 1 ? q.own || trap1(q.A, q.B).k !== "none" : q.tab === 2 ? q.own || ok2(q.z, q.t, "") : q.tab === 3 ? sumA(q.P) === q.D : q.own || ty4(q.V, q.D, q.x) !== "both" });
  const listOf = (t, l) => ({ 1:L1, 2:L2, 3:L3, 4:L4 }[t][l]).map(o => () => Object.assign({ tab:t, l }, JSON.parse(JSON.stringify(o))));
  const gen0 = (t, l, r) => t === 1 ? mk1(l, r) : t === 2 ? mk2(l, r) : t === 3 ? mk3(l, r) : mk4(l, r);
  function makeQ(t, set){ return Object.assign({ tab:t, l:set.lvl }, gen0(t, set.lvl, Math.random)); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  function qSig(q){ return JSON.stringify([q.tab, q.l, q.A, q.B, q.z, q.t, q.x, q.D, q.P, q.m, q.V, q.W]); }

  /* ---------------- the question card ---------------- */
  const CP = {
    1:(q, R) => ({ t:"Which bag?", s:"A counter from a bag", ic:"bag", slot:`You win if you take out a <b class="cRd">red</b> counter without looking.<br>Which bag would you choose?`, note:"", H:190, R }),
    2:(q, R) => ({ t:"Fix the bag", s:"Change the chance", ic:"fix", slot:`Make the chance of red ${hQ(R.tq)}.<br>Use as few moves as you can: one counter in or out is one move.`, note:"", H:170 }),
    3:(q, R) => ({ t:"Share out 1", s:R.X.nm, ic:"whl", slot:`${uw(wN(R.n))} things can happen. How do they share the wheel?`, note:"", H:200 }),
    4:(q, R) => ({ t:"Can it be right?", s:R.nm, ic:"tab", slot:"Somebody made this table.<br>It has everything that could happen.", note:"", H:R.T.length > 3 ? 190 : 160 })
  };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  function cardParts(){ const o = CP[S.q.tab](S.q, S.R); return { t:o.t, s:o.s, slot:o.slot, fig:cardFig(o.W || 520, o.H || 160, 16), note:`${o.note ? o.note + "<br>" : ""}${lvlH()}`, ic:IC[o.ic] }; }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- buttons and hands ---------------- */
  function onAct(act, v){ if(!atRest()) return; topSig = ""; const f = ACT[S.q.tab][act]; if(!f) return; if(!(S.run && S.run.rv)) stopRun(); f(needLive(), v); workFit = ""; REST.clear(); draw(); }
  const HANDS = p => { const h = HAND[S.q.tab]; return h && liveOn() ? h.at(p) : null; };
  function handDown(p){ const z = HANDS(p); if(z == null) return false; stopRun(); if(HAND[S.q.tab].down(z, needLive())){ S.drag = z; return true; } topSig = ""; workFit = ""; REST.clear(); draw(); return false; }
  function handMove(p){ const D = S.drag; if(D){ HAND[S.q.tab].move(p, D, needLive()); REST.clear(); } }
  function handUp(){ const D = S.drag; if(!D) return; HAND[S.q.tab].up(D); S.drag = null; workFit = ""; topSig = ""; REST.clear(); }
  function handOver(p){ const z = HANDS(p); return z == null ? "" : z.drag ? "grab" : "pointer"; }
  function dynText(){ return null; }

  /* ---------------- your own: two bags, a bag and a target, a wheel, or a table ---------------- */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AB(){ return AB; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CL(){ return CL; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CX(){ return CX; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get G3(){ return G3; },
      get GR(){ return GR; },
      get GR3(){ return GR3; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
      get HAND2(){ return HAND2; },
      get HAND3(){ return HAND3; },
      get HAND4(){ return HAND4; },
      get HANDS(){ return HANDS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOLD_(){ return HOLD_; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get K3(){ return K3; },
      get KEPT(){ return KEPT; },
      get L1(){ return L1; },
      get L2(){ return L2; },
      get L3(){ return L3; },
      get L4(){ return L4; },
      get LASTR(){ return LASTR; },
      get LFA(){ return LFA; },
      get LIM(){ return LIM; },
      get LINE(){ return LINE; },
      get LIVE0(){ return LIVE0; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get MAXC(){ return MAXC; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ONE(){ return ONE; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PBC(){ return PBC; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PN(){ return PN; },
      get PRS(){ return PRS; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get RB(){ return RB; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RH(){ return RH; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S2(){ return S2; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SH(){ return SH; },
      get SHC(){ return SHC; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get T2(){ return T2; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TB(){ return TB; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get THING(){ return THING; },
      get TK(){ return TK; },
      get TMC(){ return TMC; },
      get TMK(){ return TMK; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get aboveB(){ return aboveB; },
      get absR(){ return absR; },
      get ahead(){ return ahead; },
      get all3(){ return all3; },
      get an(){ return an; },
      get an3(){ return an3; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askF(){ return askF; },
      get askK(){ return askK; },
      get askN(){ return askN; },
      get askZ(){ return askZ; },
      get atLeast(){ return atLeast; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesG(){ return axesG; },
      get bagF(){ return bagF; },
      get bagL(){ return bagL; },
      get bagOf(){ return bagOf; },
      get bagS(){ return bagS; },
      get bagT(){ return bagT; },
      get bags2(){ return bags2; },
      get barF(){ return barF; },
      get barP(){ return barP; },
      get barR(){ return barR; },
      get barS(){ return barS; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get bgF(){ return bgF; },
      get bgS(){ return bgS; },
      get binP(){ return binP; },
      get bld3Card(){ return bld3Card; },
      get bld3Done(){ return bld3Done; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get both4(){ return both4; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get bubH(){ return bubH; },
      get bubS(){ return bubS; },
      get buildSteps(){ return buildSteps; },
      get bx3(){ return bx3; },
      get cE(){ return cE; },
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
      get cardFig(){ return cardFig; },
      get cardH2(){ return cardH2; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cardZ(){ return cardZ; },
      get chF(){ return chF; },
      get chH(){ return chH; },
      get chN(){ return chN; },
      get chQ(){ return chQ; },
      get chS(){ return chS; },
      get chV(){ return chV; },
      get chW(){ return chW; },
      get chalB(){ return chalB; },
      get chancS(){ return chancS; },
      get chg(){ return chg; },
      get chg4(){ return chg4; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clr1(){ return clr1; },
      get cluS(){ return cluS; },
      get clue3(){ return clue3; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntL(){ return cntL; },
      get cntS(){ return cntS; },
      get cntT(){ return cntT; },
      get cntW(){ return cntW; },
      get comp3(){ return comp3; },
      get countM(){ return countM; },
      get counterH(){ return counterH; },
      get crowdS(){ return crowdS; },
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
      get end2(){ return end2; },
      get ends10(){ return ends10; },
      get endsB(){ return endsB; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get figH(){ return figH; },
      get fitW(){ return fitW; },
      get fix2Card(){ return fix2Card; },
      get fix2Done(){ return fix2Done; },
      get fix4Card(){ return fix4Card; },
      get fix4Done(){ return fix4Done; },
      get fixV4(){ return fixV4; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gO(){ return gO; },
      get gcd(){ return gcd; },
      get gen0(){ return gen0; },
      get goRun(){ return goRun; },
      get goal3(){ return goal3; },
      get goesW(){ return goesW; },
      get goneH(){ return goneH; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get gotS(){ return gotS; },
      get grid3(){ return grid3; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get hQ(){ return hQ; },
      get half1(){ return half1; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hun(){ return hun; },
      get idAt(){ return idAt; },
      get idC(){ return idC; },
      get in100(){ return in100; },
      get inP(){ return inP; },
      get inR(){ return inR; },
      get inp(){ return inp; },
      get isA(){ return isA; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get judge2(){ return judge2; },
      get kOf(){ return kOf; },
      get kept(){ return kept; },
      get kn(){ return kn; },
      get kn3(){ return kn3; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get legS(){ return legS; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineG(){ return lineG; },
      get lineUp(){ return lineUp; },
      get linesS(){ return linesS; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
      get live1(){ return live1; },
      get live1Card(){ return live1Card; },
      get live2(){ return live2; },
      get live2Card(){ return live2Card; },
      get live3(){ return live3; },
      get live3Card(){ return live3Card; },
      get live4(){ return live4; },
      get live4Card(){ return live4Card; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnF(){ return lnF; },
      get lnS(){ return lnS; },
      get lollyH(){ return lollyH; },
      get longB(){ return longB; },
      get look(){ return look; },
      get lookC(){ return lookC; },
      get low(){ return low; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get markB(){ return markB; },
      get meanL(){ return meanL; },
      get met(){ return met; },
      get midB(){ return midB; },
      get midR(){ return midR; },
      get midY(){ return midY; },
      get min4(){ return min4; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixP(){ return mixP; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get mov2(){ return mov2; },
      get mvB(){ return mvB; },
      get mvW(){ return mvW; },
      get mxH(){ return mxH; },
      get nOf(){ return nOf; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get new3(){ return new3; },
      get new4(){ return new4; },
      get nextCh(){ return nextCh; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nq(){ return nq; },
      get numV(){ return numV; },
      get ofN(){ return ofN; },
      get ok2(){ return ok2; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get one2(){ return one2; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pL(){ return pL; },
      get pN(){ return pN; },
      get pR(){ return pR; },
      get packB(){ return packB; },
      get pairF(){ return pairF; },
      get pairG(){ return pairG; },
      get pairH(){ return pairH; },
      get pairs1(){ return pairs1; },
      get partB(){ return partB; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get parts3(){ return parts3; },
      get pctT(){ return pctT; },
      get pegsS(){ return pegsS; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get pinS2(){ return pinS2; },
      get pkR(){ return pkR; },
      get plS(){ return plS; },
      get plT(){ return plT; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get plus3(){ return plus3; },
      get pmf(){ return pmf; },
      get post4(){ return post4; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get put2(){ return put2; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rW(){ return rW; },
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
      get roomB(){ return roomB; },
      get roomK(){ return roomK; },
      get ropeE(){ return ropeE; },
      get ropeF(){ return ropeF; },
      get ropeS(){ return ropeS; },
      get ropeY(){ return ropeY; },
      get rowR(){ return rowR; },
      get rows4(){ return rows4; },
      get ru3(){ return ru3; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rw3(){ return rw3; },
      get sRng(){ return sRng; },
      get save(){ return save; },
      get say4(){ return say4; },
      get sayIt(){ return sayIt; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seat(){ return seat; },
      get seedR(){ return seedR; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shR(){ return shR; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get siz3(){ return siz3; },
      get sockH(){ return sockH; },
      get sol4(){ return sol4; },
      get squareG(){ return squareG; },
      get st2(){ return st2; },
      get st2R(){ return st2R; },
      get st3(){ return st3; },
      get st4(){ return st4; },
      get stR(){ return stR; },
      get stepF(){ return stepF; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get strt3(){ return strt3; },
      get sumA(){ return sumA; },
      get sumS(){ return sumS; },
      get sw(){ return sw; },
      get tB(){ return tB; },
      get tQ(){ return tQ; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get tgtB(){ return tgtB; },
      get thingH(){ return thingH; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tmN(){ return tmN; },
      get tmT(){ return tmT; },
      get tmsW(){ return tmsW; },
      get toN3(){ return toN3; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trap1(){ return trap1; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get ts3(){ return ts3; },
      get tsp(){ return tsp; },
      get tubS(){ return tubS; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get ty4(){ return ty4; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get uw(){ return uw; },
      get valH(){ return valH; },
      get ver4(){ return ver4; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get ways2(){ return ways2; },
      get wheelF(){ return wheelF; },
      get wheelS(){ return wheelS; },
      get wholeS(){ return wholeS; },
      get wr3(){ return wr3; },
      get wr4(){ return wr4; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const AIY = ENG.ai, WBG = ENG.wg, EVE = ENG.ee, CIT = ENG.ct, CHX = EVE || AIY || WBG || CIT;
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
  } catch(e){ if(window.__CHQ_DEBUG__) console.error(e); out = ""; }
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
  const nmH = z => z.k === "t" ? `<span class="oW">${z.t}</span>` : FX.nmH(z), nmT = nT; return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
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
    const tol = s.tol || 1e-6, mk = s.X.map((z, i) => Math.abs(s.at[i] - z.q.v) <= tol + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; const z = s.X[w], v = s.at[w]; return bad(s.whyX && s.whyX(w, v) || `${z.k === "t" ? `‘${z.t}’` : nmH(z)} is further to the ${v < z.q.v ? "right" : "left"}.`); }
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:"Click every card, the smallest first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); const NH = z => z.k === "t" ? `‘${z.t}’` : nmH(z); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${NH(sq[k - 1])} isn’t less than ${NH(sq[k])}.`); }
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
   WHAT THE FIVE PAPERS SHARE. All the outcomes share 1. In is green;
   everyone else is blue. What we expect is solid, and what we got is
   striped, as in the teaching tools.
   ===================================================================== */
const CLX = EVE || AIY, SL4 = { sweet:"a", mild:"b", medium:"c", spicy:"c" }, R0 = Math.random;
Object.assign(VIEW, { ai:"Are You In?", wg:"Which Bag?", ee:"Everyone Else", ct:"Count It or Try It?" });
const aiQ = (mq, o) => mqOf("ai", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.ai }, o)), wgQ = (mq, o) => mqOf("wg", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.wg }, o)), eeQ = (mq, o) => mqOf("ee", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.ee }, o)), ctQ = (mq, o) => mqOf("ct", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.ct }, o));
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const lowF = t => /^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1), wdN = n => n <= 10 ? wordN(n) : String(n), oneOf = n => n === 1 ? "is" : "are", ppl = n => `${n} ${n === 1 ? "person" : "people"}`;
const plS = t => String(t).replace(/<[^>]+>/g, "");
/* ---------- a chance as it is counted: [ ] out of [ ]. The same chance in smaller numbers is a nudge, which is free ---------- */
const OUTQ = (o, n, d, slips, W) => { W = W || ["outcomes", "outcome"]; const it = MAKEQ(o, [Fn(n, { al:"How many fit", w:"sm" }), Fn(d, { al:"How many altogether", w:"sm" })], `@0@ <span class="uw">out of</span> @1@`, ([a, b]) => {
  if(a.x === n && b.x === d) return true; if(b.x > 0 && a.x > b.x) return a.x === d && b.x === n ? "The other way round: the ones that fit go first." : "There can’t be more that fit than there are altogether."; if(b.x > 0 && Math.abs(a.x / b.x - n / d) < 1e-9) return { nudge:`That is the same chance. Now count it as it is: how many ${W[0]} are there altogether?` };
  if(b.x === d){ const s = (slips || []).find(z => z[0] === a.x); return s ? s[1] : a.x === d - n ? "That is how many don’t fit." : ""; } if(a.x === n && b.x === d - n) return `Compare with <b>all</b> of the ${W[0]}, not only the ones that don’t fit.`; if(a.x === n) return `Count all of the ${W[0]} again.`; return ""; }); it.calc = false; return it; };
/* ---------- a class: everyone has a number from 1 to N ---------- */
const CLASS = N => `A class has ${N} people. Everyone has a number from 1 to ${N}, and one number is drawn.`, clsW = N => N <= 20 ? 5 : N <= 25 ? 5 : N <= 28 ? 7 : N <= 30 ? 6 : 8;
const rowW = N => N <= 12 ? 6 : N <= 20 ? 10 : N % 7 === 0 ? 7 : N <= 24 ? 8 : 10;
const clsPk = (N, o) => rowPk(upTo(N).map(i => String(i + 1)), Object.assign({ w:42, h:40, g:5, per:rowW(N), fs:19 }, o));
/* the same cards to look at. on: which are in (they stand out) */
function clsQ(N, on, o){ o = o || {}; const w = 38, h = 36, g = 5, per = o.per || rowW(N), R = Math.ceil(N / per), S = new Set(on || []); let s = ""; for(let i = 0; i < N; i++){ const m = Math.floor(i / per), last = m === R - 1 && N % per ? (per - N % per) * (w + g) / 2 : 0, x = 5 + (i % per) * (w + g) + last, y = 5 + m * (h + g), z = S.has(i + 1), c = z ? KOK : [ "#94a3b8", "#fff"]; s += `<rect x="${f1n(x)}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c[1]}" stroke="${c[0]}" stroke-width="${z ? 2.6 : 1.5}"/>${txG(x + w / 2, y + h / 2 + 6.500, i + 1, 18, z ? c[0] : COLF.ink)}`; } return svgQ(per * (w + g) + 5, R * (h + g) + 5, s, "clsP", `Number cards from 1 to ${N}${on && on.length ? `. These stand out: ${on.join(", ")}` : ""}`); }
/* letters, numbers or words on cards: to look at (tileQ) or to tap (wordPk) */
const tileW = (T, fs) => Math.max(...T.map(t => chW(t, fs))) + fs * .95;
function tileQ(T, o){ o = o || {}; const fs = o.fs || 25, w = Math.max(o.w || 42, tileW(T, fs)), h = o.h || 48, g = 7, per = o.per || Math.min(T.length, 11), R = Math.ceil(T.length / per); let s = ""; T.forEach((t, i) => { const m = Math.floor(i / per), last = m === R - 1 && T.length % per ? (per - T.length % per) * (w + g) / 2 : 0, x = 5 + (i % per) * (w + g) + last, y = 5 + m * (h + g), on = o.on && o.on(t, i), c = on ? KOK : ["#a16207", "#fef9c3"]; s += `<rect x="${f1n(x)}" y="${y}" width="${f1n(w)}" height="${h}" rx="8" fill="${c[1]}" stroke="${c[0]}" stroke-width="2"/>${txG(x + w / 2, y + h / 2 + fs * .35, t, fs, on ? c[0] : COLF.ink, "middle", o.ui === false ? "" : "ui")}`; }); return svgQ(per * (w + g) + 3, R * (h + g) + 3, s, "tileP", o.aria || `Cards: ${T.join(", ")}`); }
const wordPk = (T, o) => { o = Object.assign({ fs:18 }, o); const w = Math.max(o.w || 0, tileW(T, o.fs) + 6); return rowPk(T, { w, h:o.h || 46, g:9, per:o.per || Math.max(1, Math.min(T.length, Math.floor(470 / (w + 9)))), art:(x, y, i) => { const m = /^(\d+)\/(\d+)$/.exec(T[i]), k = o.fs * .86; return m ? `${txG(x, y - 4, m[1], k, COLF.ink, "middle", "ui")}<path d="M${f1n(x - k * .8)} ${f1n(y + .5)}H${f1n(x + k * .8)}" stroke="${COLF.ink}" stroke-width="2"/>${txG(x, y + k * .8 + 3, m[2], k, COLF.ink, "middle", "ui")}` : txG(x, y + o.fs * .35, T[i], o.fs, COLF.ink, "middle", "ui"); } }); };
/* ---------- a table of chances. L = [[words, chance or "?" or null for a box]], as in chT ---------- */
const chTab = (H, L, o) => `<table class="chTb${o && o.cls ? " " + o.cls : ""}"><thead><tr>${H.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${L.map(r => `<tr>${r.map((c, i) => i ? `<td>${c === "?" ? '<span class="qm">?</span>' : c}</td>` : `<th scope="row">${c}</th>`).join("")}</tr>`).join("")}</tbody></table>`;
/* the same table lying down: what could happen along the top, and its chance under it */
const chRow = (L, h1, h2) => `<table class="chTb flat"><tbody><tr><th scope="row">${h1}</th>${L.map(z => `<th scope="col">${z[0]}</th>`).join("")}</tr><tr><th scope="row">${h2 || "chance"}</th>${L.map(z => `<td>${z[1] === "?" ? '<span class="qm">?</span>' : z[1]}</td>`).join("")}</tr></tbody></table>`;
/* ---------- one bar from 0 to 1, shared out. P = [[words, size, colours, the chance in words or "?"]] ---------- */
const KSH = [KRED, KBLU, KYEL, KGRN, ["#6d28d9", "#ddd6fe"]];
function shrQ(P, o){ o = o || {}; const x = 12, w = o.W || 430, y = 34, h = 46, T = P.reduce((a, z) => a + z[1], 0); let a = 0, s = ""; P.forEach((z, i) => { const x0 = x + a / T * w, x1 = x + (a + z[1]) / T * w, K = z[2] || KSH[i % 5], m = (x0 + x1) / 2, q = z[3] === "?"; s += `<rect x="${f1n(x0)}" y="${y}" width="${f1n(x1 - x0)}" height="${h}" fill="${q ? "#fff" : K[1]}" stroke="${q ? "#db2777" : K[0]}" stroke-width="2.2"${q ? ' stroke-dasharray="6 4"' : ""}/>${txG(m, y + h / 2 + 7, z[3] == null ? "" : z[3], q ? 25 : 18, q ? "#db2777" : K[0])}${txG(m, y - 9, z[0], fitT(z[0], 15, Math.max(30, x1 - x0 + 8)), COLF.ink, "middle", "ui")}`; a += z[1]; }); s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>${txG(x, y + h + 21, "0", 17, COLF.line)}${txG(x + w, y + h + 21, "1", 17, COLF.line)}`; return svgQ(w + 24, y + h + 30, s, "shrP", o.aria || `One bar from 0 to 1, shared by ${listAnd(P.map(z => z[0]))}`); }
const fitT = (t, fs, w) => Math.min(fs, fs * w / Math.max(1, chW(plS(t), fs)));
/* a die, for a card (not every tool brings one) */
const PIPS = { 1:[[0, 0]], 2:[[-1, -1], [1, 1]], 3:[[-1, -1], [0, 0], [1, 1]], 4:[[-1, -1], [1, -1], [-1, 1], [1, 1]], 5:[[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6:[[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const dieP = (x, y, s, n, c) => `<g transform="translate(${f1n(x)} ${f1n(y)})"><rect x="${f1n(-s / 2)}" y="${f1n(-s / 2)}" width="${f1n(s)}" height="${f1n(s)}" rx="${f1n(s * .2)}" fill="${c ? c[1] : "#fff"}" stroke="${c ? c[0] : COLF.line}" stroke-width="2.4"/>${PIPS[n].map(p => `<circle cx="${f1n(p[0] * s * .26)}" cy="${f1n(p[1] * s * .26)}" r="${f1n(s * .092)}" fill="${c ? c[0] : COLF.line}"/>`).join("")}</g>`;
const diceQ = on => svgQ(6 * 54 + 8, 60, D6.map((v, i) => dieP(31 + i * 54, 30, 44, v, on && on(v) ? KOK : null)).join(""), "diceP", "The six faces of a die");
/* ---------- results: a line of small tiles, or striped bars ---------- */
const resH = (L, on) => `<span class="resL">${L.map(t => `<i${on && on(t) ? ' class="on"' : ""}>${t}</i>`).join("")}</span>`;
/* a chance written as f, d or p, kept as it is: { q:rat, as, D: the bottom to write it with } */
const hC = (q, as, D) => as === "p" ? `<span class="nw">${pcT(q)}</span>` : as === "d" ? `<span class="nw">${vs(r6(q.v), 4)}</span>` : D ? FR(q.n * D / q.d, D) : q.d === 1 ? String(q.n) : FR(q.n, q.d), tC = (q, as) => as === "p" ? pcT(q) : as === "d" ? String(vs(r6(q.v), 4)) : `${q.n}/${q.d}`;
const plusL = L => NW(L.join(" + ")), P_ = t => `P(${t})`;
/* cards of words on a line from 0 to 1, or in order: each knows its chance */
const wCard = (t, q) => ({ k:"t", t, q }), LINE01 = { a:0, b:1, small:.1, big:.5, lab:v => v === 0 ? "0" : v === 1 ? "1" : "½" };
/* people who play at the fair */
const nmA = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
/* the calls a level uses, for a class of N */
const { CL, inC, cnC, slips, lsT } = CLX || {};
const CALLB = { sweet:N => ["ev", "od", "m:5", "m:10", "m:4", `g:${N - 5}`, "l:7", "l:4"], mild:() => ["m:3", "m:4", "m:6", "f:12", "f:20", "sq", "f:18", "m:7"], medium:() => ["pr", "sq", "f:24", "h:1", "h:2", "m:7", "f:30", "m:8"], spicy:() => ["r:4", "d:3", "d:4", "s:5", "f:36", "r:5", "h:1", "pr"] };
const okC = (id, N) => { const n = cnC(id, N); return n >= 2 && n <= N - 2; };
const callOf = (level, N, not) => pick(CALLB[level](N).filter(id => okC(id, N) && !(not || []).includes(id)));
const lowC = id => lowF(CL(id).lab), NCL = { sweet:[20, 24, 25], mild:[24, 28, 30], medium:[25, 28, 30], spicy:[28, 30] };
/* “a multiple of 4”: what the number drawn could be */
const evC = id => { const c = CL(id); return { ev:"an even number", od:"an odd number", pr:"a prime number", sq:"a square number", cu:"a cube number", d2:"a number with two digits", m:`a multiple of ${c.k}`, f:`a factor of ${c.k}`, g:`a number more than ${c.k}`, l:`a number less than ${c.k}`, h:`a number with a ${c.k} in it`, e:`a number that ends in ${c.k}`, s:`a number whose digits add up to ${c.k}`, r:`a number that leaves 1 over when you divide by ${c.k}`, d:`a number with exactly ${c.k} factors` }[c.a]; };
const slC = (id, N) => slips(id, N).map(z => [z[0], z[1]]);
/* ---------- one event, five pictures: a list, a bar, a wheel, a circle in a box, a table. X = { L: what could happen, on: [is it in?], lab, nlab } ---------- */
const KIN = ["#15803d", "#86efac"], KOUT = ["#1d4ed8", "#bfdbfe"];
function evPic(kind, X, o){
  o = o || {}; const n = X.L.length, k = X.on.filter(Boolean).length, od = X.L.map((v, i) => i).sort((a, b) => (X.on[b] ? 1 : 0) - (X.on[a] ? 1 : 0) || a - b), W = o.W || 210, H = o.H || 132, K = v => v ? KIN : KOUT, tk = (x, y, s, t, v) => `<rect x="${f1n(x - s / 2)}" y="${f1n(y - s / 2)}" width="${f1n(s)}" height="${f1n(s)}" rx="${f1n(s * .2)}" fill="${K(v)[1]}" stroke="${K(v)[0]}" stroke-width="1.8"/>${txG(x, y + s * (String(t).length > 2 ? .13 : .2), t, s * (String(t).length > 2 ? .4 : .58), COLF.ink, "middle", "ui")}`; let s = "", nm = "";
  if(kind === "ls"){ let c = Math.min(n, n > 8 ? Math.ceil(n / 3) : Math.ceil(n / 2)); if(n <= 5) c = n; const r = Math.ceil(n / c), p = Math.min((W - 12) / c, (H - 12) / r, 46); X.L.forEach((t, i) => { const m = Math.floor(i / c), q = m === r - 1 ? n - m * c : c; s += tk(W / 2 + (i % c - (q - 1) / 2) * p, H / 2 + (m - (r - 1) / 2) * p, p * .86, t, X.on[i]); }); nm = `A list: ${X.L.filter((t, i) => X.on[i]).join(", ")} in green`; }
  if(kind === "bar"){ const x = 8, w = W - 16, y = H / 2 - 24, h = 44, pw = w / n; od.forEach((i, j) => { s += `<rect x="${f1n(x + j * pw)}" y="${y}" width="${f1n(pw)}" height="${h}" fill="${K(X.on[i])[1]}" stroke="${K(X.on[i])[0]}" stroke-width="1.6"/>${pw > 14 ? txG(x + (j + .5) * pw, y + h / 2 + 6, X.L[i], Math.min(16, pw * (String(X.L[i]).length > 2 ? .42 : .62)), COLF.ink, "middle", "ui") : ""}`; }); s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>${txG(x, y + h + 18, "0", 15, COLF.line)}${txG(x + w, y + h + 18, "1", 15, COLF.line)}`; nm = `A bar: ${k} of ${n} parts green`; }
  if(kind === "whl"){ const r = H / 2 - 6, x = W / 2, y = H / 2; od.forEach((i, j) => { const a = (j / n * 2 - .5) * Math.PI, b = ((j + 1) / n * 2 - .5) * Math.PI, m = (a + b) / 2; s += `<path d="M${f1n(x)} ${f1n(y)}L${f1n(x + r * Math.cos(a))} ${f1n(y + r * Math.sin(a))}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1n(x + r * Math.cos(b))} ${f1n(y + r * Math.sin(b))}Z" fill="${K(X.on[i])[1]}" stroke="#334155" stroke-width="1.5"/>${txG(x + r * .7 * Math.cos(m), y + r * .7 * Math.sin(m) + 5, X.L[i], n > 8 ? 12 : String(X.L[i]).length > 2 ? 11 : 15, COLF.ink, "middle", "ui")}`; }); nm = `A wheel: ${k} of ${n} parts green`; }
  if(kind === "cir"){ const r = H * .43, cx = r + 14, cy = H / 2, bx = [3, 3, W - 6, H - 6], put = (I, x0, y0, w, h) => { const m = I.length; if(!m) return; let c = 1, p = 0; for(let q = 1; q <= m; q++){ const z = Math.min(w / q, h / Math.ceil(m / q)); if(z > p + .01){ p = z; c = q; } } p = Math.min(p, 27); const rr = Math.ceil(m / c); I.forEach((i, j) => { const a = Math.floor(j / c), q = a === rr - 1 ? m - a * c : c; s += tk(x0 + w / 2 + (j % c - (q - 1) / 2) * p, y0 + h / 2 + (a - (rr - 1) / 2) * p, p * .84, X.L[i], X.on[i]); }); }; s += `<rect x="${bx[0]}" y="${bx[1]}" width="${bx[2]}" height="${bx[3]}" rx="8" fill="#eff6ff" stroke="${KOUT[0]}" stroke-width="2"/><circle cx="${f1n(cx)}" cy="${cy}" r="${f1n(r)}" fill="#f0fdf4" stroke="${KIN[0]}" stroke-width="2.4"/>`; put(od.filter(i => X.on[i]), cx - r * .7, cy - r * .7, r * 1.4, r * 1.4); put(od.filter(i => !X.on[i]), cx + r + 6, 8, W - cx - r - 16, H - 16); nm = `A circle in a box: ${k} in the circle and ${n - k} outside it`; }
  if(kind === "tab"){ const R = [["", "how many", "chance"], ["event", k, `${k}/${n}`], ["the rest", o.bad ? o.bad[0] : n - k, o.bad ? o.bad[1] : `${n - k}/${n}`]], cw = [W * .36, W * .34, W * .3], rh = (H - 20) / 3; R.forEach((r, i) => { let x = 0; r.forEach((t, j) => { s += `<rect x="${f1n(x + .8)}" y="${f1n(10 + i * rh)}" width="${f1n(cw[j] - .4)}" height="${f1n(rh)}" fill="${i === 0 ? "#eef2ff" : i === 1 ? "#dcfce7" : "#dbeafe"}" stroke="#94a3b8" stroke-width="1.5"/>${txG(x + cw[j] / 2, 10 + i * rh + rh / 2 + 5, t, 14.500, i ? [KIN, KOUT][i - 1][0] : "#1e3a8a", "middle", "ui")}`; x += cw[j]; }); }); nm = `A table: the event ${k}, the rest ${n - k}`; }
  return svgQ(W, H, s, "evP" + (o.mini ? " mini" : ""), nm);
}
/* =====================================================================
   SHARING OUT 1 (so) — every outcome has a part of one bar. The parts can
   be different sizes, but together they fill it, and there is nothing
   left over. So the last chance is what the others leave.
   ===================================================================== */
const bgW = z => `${z[0]} red and ${z[1]} blue`, tB2 = z => z[0] + z[1], pB = z => rat(z[0], z[0] + z[1]);
/* two bags, side by side */
const bags2 = (A, B) => { const a = bagP([[A[0]], [A[1]]]), b = bagP([[B[0]], [B[1]]]), H = Math.max(a.h, b.h), g = 44; return svgQ(a.w + b.w + g, H + 24, `${txG(a.w / 2, 16, "A", 18, COLF.ink, "middle", "ui")}<g transform="translate(0 ${f1n(20 + H - a.h)})">${a.s}</g>${txG(a.w + g + b.w / 2, 16, "B", 18, COLF.ink, "middle", "ui")}<g transform="translate(${f1n(a.w + g)} ${f1n(20 + H - b.h)})">${b.s}</g>`, "bagQ two", `Bag A: ${bgW(A)}. Bag B: ${bgW(B)}`); };
/* ---------- which bag? ---------- */
function soBag(level){
  const l = level === "spicy" ? "c" : { sweet:"a", mild:"a", medium:"b" }[level], z = WBG.mk1(l, Math.random), { A, B } = z, c = cmpQ(pB(A), pB(B)), w = c > 0 ? 0 : c < 0 ? 1 : 2, N1 = ["Bag A", "Bag B", "They’re the same"], Z = [A, B], more = A[0] === B[0] ? -1 : A[0] > B[0] ? 0 : 1, few = A[1] === B[1] ? -1 : A[1] < B[1] ? 0 : 1, Lc = lcm(tB2(A), tB2(B)), sm = i => `Bag ${"AB"[i]} has ${FR(Z[i][0], tB2(Z[i]))} red`, why = i => i === 2 ? `${sm(0)}, and ${sm(1).toLowerCase().replace("bag b", "bag B")}. Those aren’t the same share.` : i === more ? `Bag ${"AB"[i]} has more reds, but it has more counters too. What share is red?` : i === few ? `Bag ${"AB"[i]} has fewer blues, but what share of it is red?` : "Compare the share that is red, not the number of reds.";
  return MC({ cat:"so-bag", key:"bag", q:`You win if you take out a <b>red</b> counter without looking. Bag A has ${bgW(A)}. Bag B has ${bgW(B)}. Which bag gives you the better chance?`, keep:true, right:w, opts:N1, whys:[0, 1, 2].map(why), ...wgQ({ tab:1, l, A, B }, { start:"look", stop:level === "sweet" ? "b" : "look", only:["look", "a", "b", "cmp"], land:"cmp" }), why:() => `P(red) is ${cntF(A[0], tB2(A))} for bag A and ${cntF(B[0], tB2(B))} for bag B.${w === 2 ? " They are the same." : ` ${Lc <= 200 ? `Out of ${Lc}, that’s ${A[0] * Lc / tB2(A)} and ${B[0] * Lc / tB2(B)}.` : `As percentages, that’s ${eqP(pB(A).v).replace(/^[=≈] /, "about ")} and ${eqP(pB(B).v).replace(/^[=≈] /, "about ")}.`} Bag ${"AB"[w]} is better.`}` });
}
/* ---------- a bag with the same chance ---------- */
function soTwin(level){
  const [r, b] = pick(level === "sweet" ? [[1, 2], [1, 3], [2, 1], [1, 4]] : level === "mild" ? [[2, 3], [3, 1], [3, 2], [2, 5], [3, 4]] : [[4, 6], [6, 9], [3, 5], [8, 12], [6, 4]]), g = gcdF(r, b), hard = level === "medium" || level === "spicy", m = hard ? pick([3, 5].map(k => k / g).filter(k => k > 1)) || 3 : pick([2, 3, 4]), R = Math.round(r * m), Bl = Math.round(b * m), T = R + Bl;
  if(level === "sweet" || half()) return CH({ cat:"so-bag", key:"tw1", q:`A bag has ${bgW([r, b])}. Which bag gives the <b>same</b> chance of red?`, pic:level === "sweet" ? bagQ([[r], [b]]) : "", why:() => `${cntF(r, r + b)} of the first bag is red, and ${cntF(R, T)} of a bag with ${bgW([R, Bl])}.` }, [[cap(bgW([R, Bl]))], [cap(bgW([r + m, b + m])), `Putting in the same number of each changes the share: ${FR(r + m, r + b + 2 * m)}.`], [cap(bgW([Bl, R])), "That is the chance of blue in the first bag."], [cap(bgW([R, b])), `More reds with the same number of blues is a better chance: ${FR(R, R + b)}.`], [cap(bgW([r, Bl])), `${FR(r, r + Bl)} is smaller.`]], 4);
  return NUMQ({ cat:"so-bag", key:"tw2", q:`Bag A has ${bgW([r, b])}. Bag B has ${T} counters, and the same chance of red. How many red counters does bag B have?`, calc:false, why:() => `${cntF(r, r + b)} of the counters are red. ${chT(rat(r, r + b))} of ${T} is ${R}.` }, [Fn(R, { al:"How many red" }, [[r, `${r} out of ${T} is a smaller share than ${r} out of ${r + b}.`], [r + T - (r + b), "Adding the same number doesn’t keep the share."], [Bl, "That is how many are blue."], [T / 2, "That would be an even chance."]])], "@0@ red");
}
/* ---------- just enough to beat it ---------- */
function soBeat(level){
  const [r, t, n] = pick(level === "medium" ? [[2, 5, 12], [3, 8, 20], [1, 3, 20], [3, 5, 16], [1, 4, 18], [2, 3, 20]] : [[3, 7, 20], [5, 12, 30], [4, 9, 25], [5, 8, 30], [7, 12, 40], [3, 11, 24]]), x = n * r / t, a = Math.floor(x) + 1;
  return NUMQ({ cat:"so-bag", key:"beat", q:`${cap(FR(r, t))} of the counters in bag A are red. Bag B will have ${n} counters. What is the <b>fewest</b> reds that gives bag B a better chance than bag A?`, calc:true, why:() => `${FR(r, t)} of ${n} is ${isInt(x) ? x : `about ${vs(rd(x, 1), 1)}`}. ${isInt(x) ? `${x} reds would be the same, so` : `So ${Math.floor(x)} isn’t enough, and`} it takes ${a}.` }, [Fn(a, { al:"The fewest reds" }, [[a - 1, isInt(x) ? "That makes the chances equal, not better." : `${FR(a - 1, n)} is a bit less than ${FR(r, t)}.`], [r + 1, `${FR(r + 1, n)} is less: bag B has more counters.`], [r + n - t, "Compare the shares, not how many are blue."]])], "@0@ red");
}
/* ---------- change a bag to fit a chance ---------- */
const chgW = (d, c) => `${Math.abs(d)} ${c}`;
function soFix(level){
  const l = { sweet:"a", mild:"b", medium:"b", spicy:"c" }[level];
  if(level === "sweet" || level === "mild"){ const P = []; (level === "sweet" ? [[1, 2]] : [[1, 2], [2, 3], [3, 4], [1, 3]]).forEach(t => { for(let r = 1; r <= 6; r++) for(let b = 2; b <= 9; b++){ const R = b * t[0] / (t[1] - t[0]); if(isInt(R) && R > r && R - r >= 2 && R - r <= 8 && r + b <= 12 && R + b <= 20 && (level === "sweet" || r + b > 4)) P.push([r, b, t, R]); } }); const [r, b, t, R] = pick(P), a = R - r, k = (r + b) * t[0] / t[1];
    return NUMQ({ cat:"so-fix", key:"fx1", q:`A bag has ${bgW([r, b])}. You want the chance of red to be ${FR(...t)}. You can only put in <b>red</b> counters. How many do you put in?`, calc:false, ...wgQ({ tab:2, l, z:[r, b], t }, { start:"now", stop:"now", only:["now"] }), why:() => `Put in ${a}, and there are ${R} red and ${b} blue: ${cntF(R, R + b)}.` }, [Fn(a, { al:"How many red counters" }, [[k > r && isInt(k) ? k - r : null, `That makes ${k} red. But now there are ${r + b + k - r} counters, not ${r + b}, so it’s ${FR(k, b + k)}.`], [R, "That is how many red counters there are at the end."], [a + 1, `That makes ${R + 1} red out of ${R + b + 1}.`], [a - 1, `That makes ${R - 1} red out of ${R + b - 1}.`]])], "@0@ red"); }
  const q = WBG.mk2(l, Math.random), z = q.z, t = q.t, W = WBG.ways2(z, t), best = W[0].m, tq = rat(...t);
  return MAKEQ({ cat:"so-fix", key:"fx2", q:`A bag has ${bgW(z)}. Make the chance of red exactly ${chT(tq)}. You can put counters in and take counters out, but use as <b>few moves</b> as you can: one counter in or out is one move. What is in the bag now?`, calc:false, ...wgQ({ tab:2, l, z, t }, { start:"now", stop:"now", only:["now"] }), why:() => `${cap(WBG.ways2 ? movW(z, [W[0].r, W[0].b]) : "")}. That makes ${bgW([W[0].r, W[0].b])}: ${cntF(W[0].r, W[0].r + W[0].b)}, in ${best} move${best === 1 ? "" : "s"}.` }, [Fn(W[0].r, { al:"How many red", w:"sm" }), Fn(W[0].b, { al:"How many blue", w:"sm" })], "@0@ red @1@ blue", ([r, b]) => {
    if(!isInt(r.x) || !isInt(b.x) || r.x < 0 || b.x < 0) return { nudge:"Counters come in whole numbers." }; if(r.x + b.x === 0) return { nudge:"Leave some counters in the bag." }; const m = Math.abs(r.x - z[0]) + Math.abs(b.x - z[1]), v = rat(r.x, r.x + b.x); if(cmpQ(v, tq) !== 0) return r.x + b.x === tB2(z) || r.x === tB2(z) * tq.v ? `That makes ${FR(r.x, r.x + b.x)}. Count all of the counters again: the total changes too.` : `That makes the chance of red ${FR(r.x, r.x + b.x)}.`; return m === best || { nudge:`That does make ${chT(tq)}, in ${m} moves. It can be done in fewer.` }; });
}
const movW = (a, c) => { const L = [[c[0] - a[0], "red"], [c[1] - a[1], "blue"]].filter(z => z[0]), up = L.filter(z => z[0] > 0), dn = L.filter(z => z[0] < 0), f = K => listAnd(K.map(z => chgW(...z))); return [up.length ? `put in ${f(up)}` : "", dn.length ? `take out ${f(dn)}` : ""].filter(Boolean).join(", and ") || "change nothing"; };
/* ---------- which change keeps the chance? ---------- */
function soKeep(level){
  const [r, b] = pick([[2, 3], [1, 2], [3, 5], [2, 4], [3, 2], [1, 3]]), n = r + b, k = pick([1, 2]);
  return CH({ cat:"so-fix", key:"keep", q:`A bag has ${bgW([r, b])}. Which change keeps the chance of red the <b>same</b>?`, pic:bagQ([[r], [b]]), why:() => `Everything doubles: ${bgW([2 * r, 2 * b])} is ${cntF(2 * r, 2 * n)}, and ${FR(r, n)} is the same share.` }, [[`Put in ${r} red and ${b} blue`], [`Put in ${k} red and ${k} blue`, `That makes ${FR(r + k, n + 2 * k)}. It isn’t the same share.`], [`Put in ${b} red and ${r} blue`, `That makes ${bgW([n, n])}: an even chance.`], [`Take out 1 red and 1 blue`, r > 1 ? `That makes ${FR(r - 1, n - 2)}.` : "Then there are no reds left."], ["Put in 10 of each colour", `That makes ${FR(r + 10, n + 20)}, which is much closer to a half.`]], 4);
}
/* ---------- a wheel: read it ---------- */
const WHL = [["big prize", "small prize", "no prize"], ["tag", "relay", "dance"], ["pop", "rock", "country"], ["sweep", "bins", "free time"]], partsL = (n, D, lo) => { for(;;){ const c = shuffle(upTo(D - 1).map(i => i + 1)).slice(0, n - 1).sort((a, b) => a - b), P = [...c, D].map((v, i) => v - (i ? c[i - 1] : 0)); if(P.every(v => v >= (lo || 1)) && new Set(P).size === n) return P; } };
function soWheel(level){
  const W = pick(WHL), D = pick(level === "sweet" ? [8, 10, 10] : level === "mild" ? [8, 10, 12] : [10, 20, 20]), P = partsL(3, D), T = W.map((w, i) => [w, P[i], KSH[i]]), as = level === "sweet" ? null : level === "mild" ? "f" : pick(["d", "p"]);
  const pic = spinQ2([T.map(z => [z[0].split(" ")[0], z[1], z[2]])], { cut:true, fs:15 });
  if(as === null) return FORMQ({ cat:"so-wheel", key:"wh", q:`This wheel has equal parts. Count the parts for each one.`, pic, why:() => `${cap(T.map(z => `${z[0]}: ${z[1]}`).join(", "))}. Together they are all ${D} parts, so the chances share 1.` }, T.map(z => rowF(cap(z[0]), Fn(z[1], { w:"sm", unit:`out of ${D}` }))).concat([rowF("All together", Fn(D, { w:"sm", unit:`out of ${D}` }, [[3, "Count the parts, not the colours."]]))]));
  return FORMQ({ cat:"so-wheel", key:"wh", q:`This wheel has ${D} equal parts. Write the chance of each one${as === "f" ? "" : as === "d" ? " as a decimal" : " as a percentage"}.`, pic, calc:as !== "f", why:() => `${cap(T.map(z => `${z[0]} ${cntF(z[1], D)}${as === "f" ? "" : ` = ${chT(rat(z[1], D), as)}`}`).join(", "))}. Together they make ${as === "p" ? "100%" : "1"}.` }, T.map(z => rowCh(cap(z[0]), rat(z[1], D), as, [[rat(1, 3), "There are three colours, but the parts aren’t the same size."], [rat(z[1], D - z[1]), `Compare with all ${D} parts.`], [rat(1, D), z[1] > 1 ? `It has ${z[1]} parts, not one.` : null]].filter(s => s[1]))));
}
/* ---------- a wheel: paint it ---------- */
function soPaint(level){
  const Z = { sweet:[[8, 3, null], [10, 4, null], [6, 1, null], [8, 2, null], [10, 7, null]], mild:[[12, 3, "¼"], [12, 4, "⅓"], [10, 4, "⅖"], [12, 9, "¾"], [8, 4, "½"], [12, 8, "⅔"]], medium:[[20, 7, "35%"], [20, 3, "0.15"], [10, 6, "0.6"], [20, 9, "45%"], [20, 13, "0.65"], [16, 6, "0.375"]], spicy:[[12, 8, "twice"], [12, 9, "3 times"], [15, 3, "¼ as"], [20, 16, "4 times"], [16, 4, "⅓ as"]] }[level], [n, k, t] = pick(Z), p = rat(k, n), q = level === "sweet" ? `Paint the wheel so that the chance of green is <b>${k} out of ${n}</b>.` : level === "spicy" ? `Paint the wheel so that green is <b>${t.includes("as") ? t : `${t} as`} likely</b> as not green.` : `Paint the wheel so that the chance of green is <b>${t}</b>.`, m = n - k;
  return PKQ({ cat:"so-wheel", key:"pt", q, why:() => level === "spicy" ? `${k > m ? `${k / m} parts green for every 1 that isn’t makes ${k / m + 1} equal shares` : `1 part green for every ${m / k} that aren’t makes ${m / k + 1} equal shares`}. ${n} ÷ ${(k > m ? k / m : m / k) + 1} = ${Math.min(k, m)}. So ${k} are green and ${m} aren’t.` : `${level === "sweet" ? `${k} of the ${n} parts are green.` : `${t} of ${n} is ${k} parts.`} It doesn’t matter which ones.` }, { G:spinPk(n), sol:upTo(k), what:["part", "parts"], how:"Tap a part to paint it.", uniq:false, chk:on => on.length === k || (level === "spicy" ? on.length ? `That is ${on.length} green and ${n - on.length} not green.` : "" : `That paints ${on.length} of the ${n} parts: ${chT(rat(on.length, n), /%/.test(t || "") ? "p" : /\./.test(t || "") ? "d" : "f")}.`) });
}
/* ---------- the missing chance ---------- */
const MSW = [["The bus is…", ["early", "on time", "late"]], ["A penalty kick is…", ["a goal", "saved", "missed"]], ["The prize is…", ["a toy", "a sticker", "a pencil"]], ["The weather is…", ["sunny", "cloudy", "raining"]], ["Our next game is…", ["a win", "a draw", "a loss"]]], MSW4 = [["The song is…", ["pop", "rock", "country", "hip hop"]], ["The counter is…", ["red", "blue", "yellow", "green"]], ["The job is…", ["sweeping", "wiping", "bins", "windows"]]];
function soMiss(level){
  const four = level === "medium" || level === "spicy" ? half() : false, [H, W] = pick(four ? MSW4 : MSW), n = W.length, D = level === "sweet" ? 10 : level === "mild" ? pick([8, 10, 12, 20]) : level === "medium" ? pick([20, 100]) : pick([20, 100, 200]); let P = partsL(n, D, D === 200 ? 3 : 1); if(level === "spicy" && D === 200 && P.every(v => v % 2 === 0)) P = partsL(n, D, 3);
  const m = rnd(0, n - 1), Q1 = P.map(v => rat(v, D)), as = level === "sweet" ? null : level === "mild" ? "f" : pick(["d", "p"]), h = i => as === null ? FR(P[i], D) : as === "f" ? level === "mild" ? FR(P[i], D) : chT(Q1[i]) : level === "spicy" && i % 2 === (m % 2) ? chT(Q1[i], as === "d" ? "p" : "d") : chT(Q1[i], as), ot = P.filter((v, i) => i !== m), rest = rat(D - P[m], D), pic = shrQ(W.map((w, i) => [w, P[i], KSH[i], i === m ? "?" : ""])), pic2 = shrQ(W.map((w, i) => [w, P[i], KSH[i], P[i] / D > .09 ? as === null || as === "f" ? `${P[i]}/${D}` : tC(Q1[i], as) : ""]));
  const q = `One chance is missing. ${chRow(W.map((w, i) => [w, i === m ? "?" : h(i)]), H)} Nothing else can happen. What is it?`, why = () => `The others make ${as === null || as === "f" ? cntF(D - P[m], D) : chT(rest, as)}, and all of them share 1. So it’s ${NW(`1 − ${as === null || as === "f" ? FR(D - P[m], D) : chT(rest, "d")}`)} = ${as === null || as === "f" ? cntF(P[m], D) : `${chT(Q1[m], "d")} = ${chT(Q1[m], "p")}`}.`, F1 = as === null || as === "f" ? "f" : as;
  const sl = [[rest, `That is ${n === 3 ? "the other two" : "the others"} together. How much of 1 is left?`], [rat(1, n), "The chances don’t have to be equal. They only have to share 1."], [Q1[(m + 1) % n], "Nothing says that two of them are equal."]];
  if(level === "sweet"){ const it = OUTQ({ cat:"so-miss", key:"ms", q, pic, why }, P[m], D, [[D - P[m], "That is the other two together. How much of 1 is left?"]], ["tenths", "tenth"]); it.pic2 = pic2; return it; }
  const it = NUMQ({ cat:"so-miss", key:"ms", q, pic, calc:F1 !== "f", why }, [chF(Q1[m], F1, sl)], "@0@"); it.pic2 = pic2; return it;
}
/* ---------- two missing, and a clue ---------- */
function soClue(level){
  const k = level === "mild" ? pick(["eq", "two"]) : level === "medium" ? pick(["eq", "tms", "two"]) : pick(["tms", "mor", "tms3"]), as = level === "mild" ? "f" : pick(["d", "p"]), h = q => as === "f" ? FR(q.n * 10 / q.d, 10) : chT(q, as), one = as === "p" ? "100%" : "1"; let q, A, w, pics, slp = [];
  if(k === "two"){ const m = pick([2, 3, 4]), T = m + 1; q = `A game can only be won or lost. Losing is <b>${m === 2 ? "twice" : `${m} times`} as likely</b> as winning. What is the chance of winning?`; A = rat(1, T); w = `1 part for winning and ${m} for losing make ${T} equal parts, and they share 1.`; pics = [["win", 1], ["lose", m]]; slp = [[rat(1, m), `Count the winning part as well: ${T} equal parts altogether.`], [rat(m, T), "That is the chance of losing."]]; return Object.assign(NUMQ({ cat:"so-back", key:"cl" + k, q, calc:false, why:() => `${w} So P(win) = ${chT(A)}.` }, [chF(A, "f", slp)], "@0@"), { pic2:shrQ(pics.map((z, i) => [z[0], z[1], KSH[i + 1], ""])) }); }
  if(k === "eq"){ const a = pick(as === "f" ? [2, 4, 6] : [.2, .3, .1, .5, .24, .36].map(v => v * 10)), qa = rat(Math.round(a * 10), 100), left = nQ(qa); A = rMul(left, rat(1, 2)); q = `A spinner stops on red, blue or green. ${P_("red")} = ${h(qa)}. Blue and green are <b>equally likely</b>. What is ${P_("blue")}?`; w = `Red takes ${h(qa)}, so ${h(left)} is left. Half of that is ${h(A)}.`; pics = [["red", qa.v], ["blue", A.v], ["green", A.v]]; slp = [[left, "Blue and green share that between them."], [rat(1, 3), "Blue and green are equal, but red isn’t the same."], [rMul(qa, rat(1, 2)), "Halve what is left, not red’s chance."]]; }
  if(k === "tms" || k === "tms3"){ const m = k === "tms3" ? pick([3, 4]) : 2, u = pick(m === 2 ? [.1, .2, .15, .25, .05] : m === 3 ? [.1, .15, .2, .05] : [.1, .15, .05]), qu = rat(Math.round(u * 100), 100), qa = rSub(P1, rMul(qu, rat(m + 1, 1))), big = half(); A = big ? rMul(qu, rat(m, 1)) : qu; q = `A spinner stops on red, blue or green. ${P_("red")} = ${h(qa)}. Blue is <b>${m === 2 ? "twice" : `${m} times`} as likely</b> as green. What is ${P_(big ? "blue" : "green")}?`; const left = nQ(qa); w = `Red takes ${h(qa)}, so ${h(left)} is left. Blue has ${m} parts of it and green has 1, so each part is ${h(left)} ÷ ${m + 1} = ${h(qu)}.${big ? ` Blue is ${m} × ${h(qu)} = ${h(A)}.` : ""}`; pics = [["red", qa.v], ["blue", m * qu.v], ["green", qu.v]]; slp = [[left, "Blue and green share that between them."], [rMul(left, rat(1, 2)), "Blue and green aren’t equally likely."], [rMul(left, rat(1, m)), `There are ${m + 1} equal parts to share: ${m} for blue and 1 for green.`], [big ? qu : rMul(qu, rat(m, 1)), `That is ${P_(big ? "green" : "blue")}.`]]; }
  if(k === "mor"){ const [a, d] = pick([[.2, .1], [.3, .2], [.1, .3], [.4, .1], [.24, .16], [.15, .25]]), qa = rat(Math.round(a * 100), 100), qd = rat(Math.round(d * 100), 100), left = nQ(qa), g = rMul(rSub(left, qd), rat(1, 2)); A = rAdd(g, qd); q = `A spinner stops on red, blue or green. ${P_("red")} = ${h(qa)}, and ${P_("blue")} is ${h(qd)} <b>more than</b> ${P_("green")}. What is ${P_("blue")}?`; w = `Red takes ${h(qa)}, so ${h(left)} is left. Take off the extra ${h(qd)}, and ${h(rSub(left, qd))} is shared equally: ${h(g)} each. Blue has ${h(g)} + ${h(qd)} = ${h(A)}.`; pics = [["red", qa.v], ["blue", A.v], ["green", g.v]]; slp = [[g, `That is ${P_("green")}.`], [rAdd(rMul(left, rat(1, 2)), qd), `Then green would be ${h(rMul(left, rat(1, 2)))}, and together they’d be more than ${one}.`], [rMul(left, rat(1, 2)), "Blue and green aren’t equally likely."], [rSub(left, qd), "That still has to be shared by blue and green."]]; }
  const it = NUMQ({ cat:"so-back", key:"cl" + k, q, calc:as !== "f", why:() => w }, [chF(A, as, slp)], "@0@"); it.pic2 = shrQ(pics.map((z, i) => [z[0], z[1], [KRED, KBLU, KGRN][i], z[1] > .09 ? tC(rat(Math.round(z[1] * 1000), 1000), as === "f" ? "d" : as) : ""])); return it;
}
/* ---------- could the table be right? ---------- */
function soCan(level){
  const l = { sweet:"a", mild:"b", medium:"c", spicy:"c" }[level], z = WBG.mk4(l, Math.random), { x, D, V } = z, ty = WBG.ty4(V, D, x), T = WBG.TB[x], sum = V.reduce((a, b) => a + b, 0), h = i => l === "a" ? V[i] < 0 ? `−${FR(-V[i], D)}` : FR(V[i], D) : l === "b" ? V[i] > D ? `${FR(rat(V[i], D).n, rat(V[i], D).d)}` : chT(rat(V[i], D)) : i % 3 === 0 ? chT(rat(V[i], D)) : i % 3 === 1 ? chT(rat(V[i], D), "d") : chT(rat(V[i], D), "p"), sT = cntF(sum, D);
  const R1 = { ok:["They share exactly 1", ""], over:["Together they are more than 1", ""], under:["Together they are less than 1", ""], neg:["One of them is less than 0", ""], big:["One of them is more than 1", ""] }, right = R1[ty], WY = { ok:`Every chance is from 0 to 1. Together they make ${sT}.`, over:`Together they make ${sT}. There is only 1 to share.`, under:`Together they only make ${sT}. One of them has to happen, so they should fill 1.`, neg:"A chance can’t be less than 0: that is impossible already.", big:"A chance can’t be more than 1: that is certain already." };
  const oth = { ok:[["They aren’t all equal", "Chances don’t have to be equal."], ["Together they are less than 1", `Add them again: ${sT}.`]], over:[["They share exactly 1", `Add them again: ${sT}.`], ["Together they are less than 1", `Add them again: ${sT}.`]], under:[["They share exactly 1", `Add them again: ${sT}.`], ["Together they are more than 1", `Add them again: ${sT}.`]], neg:[["They share exactly 1", "They may add up to 1, but look at each chance on its own."], ["Together they are more than 1", "Look at each chance on its own first."]], big:[["They share exactly 1", "Look at each chance on its own first."], ["Together they are less than 1", "One of them is more than 1 on its own."]] }[ty];
  return FORMQ({ cat:"so-can", key:"can" + ty, q:`Somebody made this table. It has everything that could happen. ${chRow(V.map((v, i) => [T.R[i], h(i)]), T.nm.replace(/\?$/, "…").replace(/^(When does the bus come|How does a paper cup land)…$/, (a, b) => b[0] === "W" ? "The bus" : "The cup lands"))}`, ...wgQ({ tab:4, l, x, D, V }, { after:true, only:["each", "sum", "so"], land:"so" }), why:() => WY[ty] }, [rowYN("Could it be right?", ty === "ok", null, "It could be", "It can’t be"), rowPick("Why?", [right].concat(oth))]);
}
/* ---------- several at once ---------- */
function soSort(level){
  const mk = () => { const as = level === "medium" ? "d" : pick(["d", "p", "f"]), D = as === "f" ? pick([8, 12]) : as === "p" ? 100 : 20, n = 3, P = partsL(n, D), t = pick(["y", "y", "o", "u", "g"]); let V = P.slice(); const j = rnd(0, n - 1), d = as === "p" ? pick([5, 10]) : 1; if(t === "o") V[j] += d; if(t === "u"){ if(V[j] - d < 1) return null; V[j] -= d; } if(t === "g"){ const e = (j + 1) % n; V[e] += V[j] + d; V[j] = -d; if(V[e] > D) return null; } const s = V.reduce((a, b) => a + b, 0), f = v => v < 0 ? `−${chT(rat(-v, D), as)}` : chT(rat(v, D), as); return [V.map(f).join(", "), t === "y" ? "y" : "n", t === "y" ? `They make ${as === "p" ? "100%" : "1"}.` : t === "g" ? "A chance can’t be less than 0." : `They make ${chT(rat(s, D), as)}, not ${as === "p" ? "100%" : "1"}.`]; };
  const L = []; let g = 0; while(L.length < (level === "medium" ? 3 : 4) && g++ < 200){ const z = mk(); if(z && !L.some(w => w[0] === z[0]) && L.filter(w => w[1] === z[1]).length < 2) L.push(z); }
  return SORTQ({ cat:"so-can", key:"srt", q:"Three things can happen, and nothing else. Could these be their chances?", keep:true, nudge:"Check that each one is from 0 to 1. Then add them.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "Could be"], ["n", "Can’t be"]]);
}
/* ---------- a table of your own ---------- */
function soMake(level){
  const as = level === "spicy" ? pick(["d", "p"]) : level === "medium" ? "d" : "f", k = level === "mild" ? "any" : level === "medium" ? "less" : "tw", u = as === "p" ? "%" : "", W = pick([["win", "draw", "lose"], ["red", "blue", "green"]]), ru = { any:`<b>${cap(W[0])}</b> has to be the most likely, and the other two can’t be equal.`, less:`<b>${cap(W[0])}</b> has to be less likely than <b>${W[1]}</b>, and <b>${W[1]}</b> less likely than <b>${W[2]}</b>.`, tw:`<b>${cap(W[0])}</b> has to be twice as likely as <b>${W[1]}</b>, and <b>${W[2]}</b> the least likely.` }[k], ex = { any:[rat(1, 2), rat(3, 10), rat(1, 5)], less:[rat(1, 5), rat(3, 10), rat(1, 2)], tw:[rat(3, 5), rat(3, 10), rat(1, 10)] }[k];
  const fl = i => as === "f" ? Fq(ex[i], { noW:true, al:`The chance of ${W[i]}` }) : Object.assign(Fn(as === "p" ? ex[i].v * 100 : ex[i].v, { al:`The chance of ${W[i]}` }), as === "p" ? { unit:"%" } : {});
  return MAKEQ({ cat:"so-wheel", key:"mk" + k, q:`Three things can happen: ${listAnd(W)}. Make up their chances. ${ru} There are many right answers.`, calc:as !== "f", why:() => `One way is ${W.map((w, i) => `${w} ${chT(ex[i], as)}`).join(", ")}. They follow the rule, and they share ${as === "p" ? "100%" : "1"}.` }, [0, 1, 2].map(fl), W.map((w, i) => `<span class="uw">${w}</span> @${i}@`).join(as === "f" ? " " : " "), R => {
    const v = R.map(r => as === "p" ? (/%/.test(r.raw) || r.frac ? r.x : r.x / 100) : r.x), s = v.reduce((a, b) => a + b, 0), [a, b, c] = v; if(v.some(x => x < 0)) return "A chance can’t be less than 0."; if(v.some(x => x === 0)) return { nudge:"0 is impossible, and all three can happen. Give each one some of the bar." }; if(as === "p" && v.every(x => x <= .011) && s < .02) return { nudge:"Type them as percentages: 30, not 0.3." };
    if(Math.abs(s - 1) > 1e-9) return `Yours add up to ${as === "p" ? `${vs(r6(s * 100), 2)}%` : as === "d" ? vs(r6(s), 4) : sumFr(R)}, not ${as === "p" ? "100%" : "1"}.`; const e = 1e-9, ok = k === "any" ? a > b + e && a > c + e && Math.abs(b - c) > e : k === "less" ? a < b - e && b < c - e : Math.abs(a - 2 * b) < e && c < b - e; return ok || { nudge:"They share 1, but they don’t follow the rule yet." }; });
}
const sumFr = R => { const q = R.reduce((a, r) => rAdd(a, r.frac ? rat(r.fn, r.fd) : rat(Math.round(r.x * 1000), 1000)), rat(0, 1)); return q.d === 1 ? String(q.n) : FR(q.n, q.d); };
/* ---------- one grows, and the others shrink ---------- */
function soGain(level){
  const W = pick(WHL), as = level === "mild" ? "f" : pick(["d", "p"]), P = partsL(3, 10), i = P.indexOf(Math.min(...P)), g = pick([1, 2]), h = v => as === "f" ? FR(v, 10) : chT(rat(v, 10), as);
  return CH({ cat:"so-miss", key:"gn", q:`On a wheel, the chance of <b>${W[i]}</b> is ${h(P[i])}. The wheel is painted again, and now it’s ${h(P[i] + g)}. What has to happen to the other two?`, why:() => `It is still one wheel. ‘${cap(W[i])}’ gains ${h(g)}, so the other two lose ${h(g)} between them.` }, [[`Together they lose ${h(g)}`], [`Each one loses ${h(g)}`, `Then they’d lose ${h(2 * g)} altogether, and part of the wheel would be missing.`], ["Nothing: they stay the same", `Then the chances would make more than ${as === "p" ? "100%" : "1"}.`], [`Together they gain ${h(g)}`, "There is only one wheel to share. If one part grows, the rest gets smaller."]], 4);
}
/* ---------- how many of each? ---------- */
function soCount(level){
  const N = pick(level === "mild" ? [12, 20, 24] : [20, 40, 50, 60]), D = N === 12 ? 12 : N === 24 ? 12 : 20, P = partsL(3, D, 2), as = level === "mild" ? "f" : pick(["d", "p"]), [a, b, c] = P, h = v => chT(rat(v, D), as), k = c * N / D; if(!isInt(k) || as !== "f" && !exP(a / D)) return null;
  return NUMQ({ cat:"so-back", key:"ct", q:`A bag has ${N} counters. Each one is red, blue or green. ${P_("red")} = ${h(a)} and ${P_("blue")} = ${h(b)}. How many counters are <b>green</b>?`, calc:as !== "f", why:() => `Green has what is left: ${NW(`1 − ${as === "f" ? cntF(a + b, D).split(" = ")[0] : chT(rat(a + b, D), "d")}`)} = ${as === "f" ? cntF(c, D) : chT(rat(c, D), "d")}. That share of ${N} is ${k}.` }, [Fn(k, { al:"How many green" }, [[N - k, "That is the reds and the blues together."], [a * N / D, "That is how many are red."], [b * N / D, "That is how many are blue."], [N / 3, "The colours aren’t equally likely."]])], "@0@ green");
}
/* ---------- when both can happen ---------- */
function soBoth(level){
  const z = pick([["it rains", "it’s windy", .7, .5, "It can rain and be windy on the same day"], ["the bus is late", "the bus is full", .6, .5, "A bus can be late and full"], ["the next song is pop", "the next song is Australian", .6, .7, "A song can be pop and Australian"], ["Kai is early", "Kai has his hat", .8, .4, "Kai can be early and have his hat"]]), as = pick(["d", "p"]), h = v => chT(rat(Math.round(v * 100), 100), as), s = z[2] + z[3];
  return CH({ cat:"so-can", key:"both", q:`The chance that ${z[0]} is ${h(z[2])}. The chance that ${z[1]} is ${h(z[3])}. ${CLAIM(nmA(), `That’s ${h(s)} altogether, so they can’t both be right.`)}Is that true?`, why:() => `${z[4]}. Only chances that share <b>one list</b>, where just one of them happens, have to add up to ${as === "p" ? "100%" : "1"}.` }, [["No. They can both happen, so they don’t have to share 1"], ["Yes. Chances always add up to 1", "Only when just one of them can happen, and nothing is missing."], ["Yes. One of them is too big", `Each one is less than ${as === "p" ? "100%" : "1"}, so each one is fine.`], ["No. It’s close enough to 1", "It doesn’t have to be near 1 at all."]], 4);
}
/* ---------- adding up to 1 is not a proof ---------- */
function soProof(level){
  const z = pick([["how a paper cup lands", "up 0.2, upside down 0.3, on its side 0.5", "drop the cup many times"], ["how the bus runs", "early 0.1, on time 0.7, late 0.2", "watch the bus on many days"], ["a penalty kick", "goal 0.7, saved 0.2, missed 0.1", "take many kicks"]]), who = nmA();
  return CH({ cat:"so-can", key:"prf", q:`${who} makes up some chances for ${z[0]}: ${z[1]}. They add up to 1. Does that show they are right?`, why:() => `Lots of other numbers add up to 1 too. To find out, you’d have to ${z[2]}.` }, [["No. It shows they could be right"], ["Yes. Chances that add up to 1 are right", "0.4, 0.4 and 0.2 add up to 1 as well. They can’t all be right."], ["No. They aren’t equal, so they are wrong", "Chances don’t have to be equal."], ["No. Made-up chances never add up to 1", "These do. Try it."]], 4);
}
/* ---------- what went wrong? ---------- */
const SOM = {
  more:() => { const [A, B] = pick([[[3, 2], [4, 6]], [[2, 1], [3, 5]], [[3, 1], [5, 5]], [[4, 2], [6, 9]]]); return { q:`Bag A has ${bgW(A)}. Bag B has ${bgW(B)}. Bag B has more reds, so it’s the better bag.`, pic:bags2(A, B), w:`Bag A is ${cntF(A[0], tB2(A))} red, and bag B is only ${cntF(B[0], tB2(B))}.`, L:[["Compare the share that is red, not the number of reds"], ["The bag with fewer counters is always better", `Not always: a small bag could have no reds at all.`], ["Count the blues instead. More blues is better", "You want red, so blues don’t help."], ["The bags are equally good, because both have red and blue", "Both have two colours, but not the same share of red."]] }; },
  tot:() => { const [r, b] = pick([[3, 5], [2, 6], [1, 7], [3, 7]]), n = r + b, k = n / 2 - r; return { q:`The bag has ${bgW([r, b])}. Half of ${n} is ${n / 2}, so I put in ${k} red. Now the chance of red is ½.`, w:`There are ${n + k} counters now, and ${n / 2} are red: ${FR(n / 2, n + k)}.`, L:[["The total changed as well"], [`Half of ${n} isn’t ${n / 2}`, "That part was right."], ["Putting in reds makes the chance smaller", "More reds makes it bigger, but not big enough yet."], ["You can’t change a chance", "Changing the bag changes the chance."]] }; },
  third:() => { const [a, b, c] = pick([["win", "draw", "lose"], ["red", "blue", "green"], ["early", "on time", "late"]]); return { q:`There are three things that can happen: ${a}, ${b} or ${c}. So each one has a chance of ⅓.`, w:"Three chances share 1, but they don’t have to be equal shares.", L:[["They might not be equally likely"], ["It should be ½, because it happens or it doesn’t", "Those two aren’t equally likely either."], ["Three chances of ⅓ are more than 1", "⅓ + ⅓ + ⅓ = 1. But are they equal?"], ["You need to count all three", "All three are there. The trouble is with the size of each share."]] }; },
  part:() => { const [r, b] = pick([[3, 5], [2, 3], [4, 5], [3, 7]]); return { q:`The bag has ${bgW([r, b])}, so the chance of red is ${FR(r, b)}.`, pic:bagQ([[r], [b]]), w:`There are ${r + b} counters, so it’s ${FR(r, r + b)}.`, L:[["Compare the reds with all the counters"], ["Put the blues on the top", "The reds are the ones that fit, so they go on the top."], ["It should be ½, because there are two colours", "The two colours aren’t equally likely."], [`It should be ${FR(1, r + b)}`, `That is the chance of one counter. ${r} of them ${oneOf(r)} red.`]] }; },
  near:() => ({ q:"Win 0.5, draw 0.3, lose 0.3. Together that’s 1.1. It’s nearly 1, so the chances are right.", w:"One of the three has to happen, so together they must be exactly 1.", L:[["They must share exactly 1"], ["They must be equal", "0.5, 0.3 and 0.2 would be fine, and they aren’t equal."], ["0.5 is too big for a chance", "Any number from 0 to 1 can be a chance."], ["They have to be fractions", "Decimals are fine."]] }),
  left:() => { const n = pick([.35, .45, .62, .28]), m = r6(1 - n), x = r6(m + .1); return { q:`The bag has red and blue counters. P(red) is ${n}, so P(blue) is ${x}.`, w:`${n} + ${m} = 1, so P(blue) = ${m}.`, L:[[`${n} and ${x} make 1.1, not 1`], ["Red and blue should be equal", "Only if both were 0.5."], [`${x} is too big for a chance`, "Any number from 0 to 1 can be a chance."], ["You can’t find P(blue) without counting", "The two of them share 1, so you can."]] }; }
};
const soMis = misQ("so-mis", SOM, { sweet:["more", "part"], mild:["tot", "part", "third"], medium:["third", "near", "left"], spicy:["tot", "third", "near"] });
const SOAB = [["The chances of everything that could happen add up to 1.", "a", "One of them has to happen, so together they fill 1."], ["If one chance on a wheel gets bigger, the others together get smaller.", "a", "It is still one wheel."], ["If you double the reds and double the blues, the chance of red stays the same.", "a", "The share doesn’t change."],
  ["If three things can happen, each has a chance of ⅓.", "s", "Only if they are equally likely."], ["The bag with more reds has the better chance of red.", "s", "It depends on how many counters there are altogether."], ["If the chances in a table add up to 1, the table is right.", "s", "It could be right, but other numbers add up to 1 too."],
  ["Two chances from the same list add up to more than 1.", "n", "All of them together only make 1."], ["If you put in one red and one blue, the chance of red stays exactly the same when it was ¼.", "n", "The chance moves towards a half."]];
const soAsn = level => asnQ({ cat:"so-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Make up a bag or a wheel, and try it." }, SOAB, 3);
const SO_PLAN = () => ({
  sweet:[soBag, soWheel, soMiss, soPaint, soTwin, soCan, soFix, soMiss, soMis, soBag],
  mild:[soBag, soMiss, soFix, soWheel, soCan, soPaint, soTwin, or2(soClue, soCount), soKeep, or2(soMis, soGain)],
  medium:[soMiss, soFix, soCan, soClue, soBag, soPaint, or2(soWheel, soGain), or2(soSort, soCount), soMake, or2(soMis, soBeat)],
  spicy:[soClue, soFix, soMiss, soMake, soBeat, soSort, soCount, soPaint, or2(soBoth, soProof), or2(soAsn, soMis)] });
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, and count. Mild: write
   it as a fraction. Medium: decimals and percentages, and what is
   missing. Spicy: work backwards, make one, and say what is always true.
   ===================================================================== */
const or2 = (f, g) => Object.assign(level => (half() ? f(level) || g(level) : g(level) || f(level)), { two:[f, g] });
const PLANS_Q = {
  ss:typeof ssTapS === "undefined" ? null : {
    sweet:[ssTapS, ssIn, ssThing, ssMost, ssWord, ssP, ssHow, ssPeg, or2(ssOrd, ssCant), ssMis],
    mild:[ssTapS, ssP, ssEq, ssPeg, ssThing, ssIn, ssMake, or2(ssList, ssHow), ssTar, or2(ssMis, ssLuck)],
    medium:[ssForm, ssTapS, ssEq, ssPeg, ssThing, ssCant, ssMake, ssSame, ssTar, or2(ssMis, ssBack)],
    spicy:[ssMake, ssTapS, ssBack, ssPeg, ssAsn, ssIn, ssTar, ssOrd, ssHow, or2(ssMis, ssSame)] },
  so:typeof SO_PLAN === "undefined" ? null : SO_PLAN(),
  ce:typeof CE_PLAN === "undefined" ? null : CE_PLAN(),
  eo:typeof EO_PLAN === "undefined" ? null : EO_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["ss", "so", "ce", "eo", "ss", "ce", "eo", "so", "mx", "ss"], mild:["ss", "so", "ce", "eo", "mx", "ss", "ce", "so", "eo", "mx"], medium:["so", "ce", "eo", "mx", "ss", "so", "ce", "eo", "mx", "ss"], spicy:["ce", "so", "eo", "mx", "ss", "mx", "ce", "eo", "so", "mx"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__CHQ_DEBUG__) console.error(e); } } return last; };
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
const DROPS = new Set(["call", "live", "in", "str", "lst", "fix", "bld", "who", "ev", "sort", "key", "quick", "pick", "look"]);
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "bd" || s.t === "pk" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : s.t === "pk" ? " isBd m-pk" : s.over ? " isOv" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic || it.settled && it.pic2 ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic || it.settled && it.pic2) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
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
  "ss-list":"The sample space", "ss-eq":"Are they equally likely?", "ss-in":"Who is in?", "ss-ch":"The chance of an event", "ss-line":"From impossible to certain", "ss-call":"Making a call", "ss-back":"Working back from a chance", "ss-mis":"Explaining mistakes with chance",
  "so-bag":"Which bag is better?", "so-fix":"Changing a bag to fit a chance", "so-wheel":"Reading and making a wheel", "so-miss":"Finding a missing chance", "so-can":"Could the table be right?", "so-back":"Working back from a clue", "so-mis":"Explaining how chances share 1",
  "ce-name":"Everyone else: the complement", "ce-pair":"Are they complementary?", "ce-one":"Taking a chance from 1", "ce-pic":"One event in different pictures", "ce-back":"Working back from the complement", "ce-mis":"Explaining what complementary means",
  "eo-way":"Count it or try it?", "eo-exp":"What we expect", "eo-obs":"What we got", "eo-tog":"Putting results together", "eo-fair":"Fair or biased?", "eo-long":"More goes, better estimates", "eo-rand":"Random numbers", "eo-mis":"Explaining expected and observed",
  "mx-way":"Choosing the way in", "mx-alg":"Algebra with chances", "mx-day":"A stall with several steps"
};
const SUB = {
  ss:"Ten questions on what could happen. None missed, and none twice.",
  so:"Ten questions on sharing out 1. All the chances together make 1.",
  ce:"Ten questions on an event and everyone else. The two chances make 1.",
  eo:"Ten questions on what we expect, and what we got.",
  mix:"Ten questions from the whole topic: sample spaces, chances that share 1, complements, and results."
};
const DESC = {
  ss:{ sweet:"What could happen? Who is in? Count them.", mild:"Write a chance as a fraction. Are they equally likely?", medium:"Decimals and percentages, and a call that fits.", spicy:"Work backwards, and say what is always true." },
  so:{ sweet:"Two bags. Which one gives you the better chance?", mild:"Change a bag, read a wheel, and find what is missing.", medium:"Decimals and percentages. Could the table be right?", spicy:"Use the clues to find every chance." },
  ce:{ sweet:"Who is in, and who is everyone else?", mild:"Take a chance from 1. Is everyone in exactly one of them?", medium:"Decimals and percentages. Which side is quicker to count?", spicy:"Work backwards, and explain why a pair isn’t complementary." },
  eo:{ sweet:"Can we count it, or do we have to try it?", mild:"What do we expect? What did we get?", medium:"Put the results together. Is it fair?", spicy:"How many goes? How sure can we be?" },
  mix:{ sweet:"Bags, classes, wheels and cups.", mild:"Fractions, everyone else, and what we expect.", medium:"Choose the way in. Decimals and percentages.", spicy:"Work backwards, use algebra, and judge a result." }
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
window.__CHQ__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, chF, rowPk, gridPk, spinPk, clsPk, wordPk, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
