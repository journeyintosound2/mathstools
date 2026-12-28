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
ENG.ee = (function(HOOK){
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
  const STORE = "mmt.everyoneelse.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"The complement", 2:"1 take away the rest", 3:"Two parts that share 1", 4:"The same event, five ways" };
  /* the size of the class: this tool’s own, or the one from Are You In? */
  const NLO = 15, NHI = 32, N0 = (() => { try{ const v = JSON.parse(NOMEM.getItem("mmt.areyouin.v1") || "{}"), n = +((v.set || v).N); return n >= NLO && n <= NHI ? n : 28; }catch(e){ return 28; } })();
  const SET0 = { tab:1, lvl:"a", form:"f", N:N0 };
  const IC = {
    two:`<circle cx="8" cy="7" r="2.600"/><path d="M3.500 17c0-3.500 2-5.500 4.500-5.500s4.500 2 4.500 5.500"/><circle cx="16.500" cy="7" r="2.600" stroke-dasharray="2.200 2"/><path d="M14.500 12c3-1.300 6 1 6 5" stroke-dasharray="2.200 2"/>`,
    rst:`<rect x="3" y="9" width="18" height="6" rx="1.500"/><path d="M8 9v6"/><path d="M11.500 12h6"/>`,
    cut:`<path d="M12 3v18" stroke-dasharray="3 2.600"/><circle cx="6" cy="9" r="2"/><circle cx="6" cy="15" r="2"/><circle cx="17.500" cy="7" r="2"/><circle cx="17.500" cy="12" r="2"/><circle cx="17.500" cy="17" r="2"/>`,
    five:`<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="9.500" cy="12" r="4"/><path d="M16.500 10v4"/>`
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


  /* ================= chance/calls.js: a class with number cards, and the calls that say who is in (the Stage 4 Probability series) =================
     After chance.js and crowd.js. Everyone holds a card with one of the numbers 1 to N, so the class is the sample space and a call is an event: the people whose numbers fit are in.
       CL(id) → { id, vp “is a multiple of 4”, lab “Multiple of 4”, pl “multiples of 4”, t(v) is v in?, y(v) and n(v) why it is, or why it isn’t }
              ids: ev od pr sq cu d2 (two digits) · m:4 multiple · f:24 factor · g:20 more than · l:8 less than · h:2 has a 2 in it · e:5 ends in 5 · s:5 its digits add up to 5 · r:4 leaves 1 over when divided by 4 · d:3 exactly 3 factors · wh any whole number · fi a factor of itself (both are certain)
       inC(id, N) the numbers that are in · cnC how many · lsT(list) a list in words, with … in a long one · slips(id, N) wrong counts, each with its reason
       pictures   kidH(x, y, h, v, o) one person with card v: o = { up: 0 sitting to 1 standing, c: a colour from KC, c2: another colour for the right half, ring: a colour, dim }
                  classF(box, N, max) a block of the class, F.at(i) the middle of person i (0 to N − 1), F.hit(point) who is there · classS(sp, key, F, o(i)) all of them
     ================= */
  const facL = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; }, dgS = v => String(v).split("").reduce((a, c) => a + +c, 0), rootI = (v, p) => Math.round(Math.pow(v, 1 / p)), powI = (v, p) => Math.pow(rootI(v, p), p) === v;
  const CLD = {
    ev:{ vp:"is even", lab:"Even", pl:"even numbers", t:v => v % 2 === 0, y:v => `${v} = 2 × ${v / 2}`, n:v => `${v} is odd` },
    od:{ vp:"is odd", lab:"Odd", pl:"odd numbers", t:v => v % 2 === 1, y:v => `${v} ÷ 2 leaves 1 over`, n:v => `${v} is even` },
    pr:{ vp:"is prime", lab:"Prime", pl:"prime numbers", t:v => facL(v).length === 2, y:v => `${v} has exactly two factors, 1 and ${v}`, n:v => v === 1 ? "1 has only one factor" : `${v} = ${facL(v)[1]} × ${v / facL(v)[1]}` },
    sq:{ vp:"is a square number", lab:"Square number", pl:"square numbers", t:v => powI(v, 2), y:v => `${v} = ${rootI(v, 2)} × ${rootI(v, 2)}`, n:v => { const r = Math.floor(Math.sqrt(v)); return `${v} is between ${r} × ${r} and ${r + 1} × ${r + 1}`; } },
    cu:{ vp:"is a cube number", lab:"Cube number", pl:"cube numbers", t:v => powI(v, 3), y:v => { const r = rootI(v, 3); return `${v} = ${r} × ${r} × ${r}`; }, n:v => { const r = Math.floor(Math.cbrt(v) + 1e-9), z = r + 1; return `${v} is between ${r} × ${r} × ${r} and ${z} × ${z} × ${z}`; } },
    d2:{ vp:"has two digits", lab:"Two digits", pl:"numbers with two digits", t:v => v > 9, y:v => `${v} has two digits`, n:v => `${v} has one digit` },
    wh:{ vp:"is a whole number", lab:"Whole number", pl:"whole numbers", t:() => true, y:v => `${v} is a whole number`, n:() => "" },
    fi:{ vp:"is a factor of itself", lab:"Factor of itself", pl:"numbers that are factors of themselves", t:() => true, y:v => `${v} = ${v} × 1`, n:() => "" },
    m:k => ({ vp:`is a multiple of ${k}`, lab:`Multiple of ${k}`, pl:`multiples of ${k}`, t:v => v % k === 0, y:v => `${v} = ${k} × ${v / k}`, n:v => v < k ? `${v} is less than ${k}` : `${v} ÷ ${k} leaves ${v % k} over` }),
    f:k => ({ vp:`is a factor of ${k}`, lab:`Factor of ${k}`, pl:`factors of ${k}`, t:v => k % v === 0, y:v => `${k} = ${v} × ${k / v}`, n:v => v > k ? `${v} is bigger than ${k}` : `${k} ÷ ${v} leaves ${k % v} over` }),
    g:k => ({ vp:`is more than ${k}`, lab:`More than ${k}`, pl:`numbers more than ${k}`, t:v => v > k, y:v => `${v} is more than ${k}`, n:v => v === k ? `${k} isn’t more than ${k}` : `${v} is less than ${k}` }),
    l:k => ({ vp:`is less than ${k}`, lab:`Less than ${k}`, pl:`numbers less than ${k}`, t:v => v < k, y:v => `${v} is less than ${k}`, n:v => v === k ? `${k} isn’t less than ${k}` : `${v} is more than ${k}` }),
    h:k => ({ vp:`has a ${k} in it`, lab:`Has a ${k} in it`, pl:`numbers with a ${k} in them`, t:v => String(v).includes(k), y:v => `there is a ${k} in ${v}`, n:v => `there is no ${k} in ${v}` }),
    e:k => ({ vp:`ends in ${k}`, lab:`Ends in ${k}`, pl:`numbers that end in ${k}`, t:v => v % 10 === k, y:v => `${v} ends in ${k}`, n:v => `${v} ends in ${v % 10}` }),
    s:k => ({ vp:`has digits that add up to ${k}`, lab:`Digits add up to ${k}`, pl:`numbers with digits that add up to ${k}`, t:v => dgS(v) === k, y:v => v < 10 ? `its only digit is ${v}` : `${String(v).split("").join(" + ")} = ${k}`, n:v => v < 10 ? `its only digit is ${v}` : `${String(v).split("").join(" + ")} = ${dgS(v)}` }),
    r:k => ({ vp:`leaves 1 over when you divide by ${k}`, lab:`Leaves 1 over after ÷ ${k}`, pl:`numbers that leave 1 over when you divide by ${k}`, t:v => v % k === 1, y:v => `${v} ÷ ${k} is ${Math.floor(v / k)}, and 1 over`, n:v => v % k ? `${v} ÷ ${k} leaves ${v % k} over` : `${v} ÷ ${k} leaves nothing over` }),
    d:k => ({ vp:`has exactly ${k} factors`, lab:`Exactly ${k} factors`, pl:`numbers with exactly ${k} factors`, t:v => facL(v).length === k, y:v => `the factors of ${v} are ${listAnd(facL(v))}`, n:v => { const F = facL(v); return F.length === 1 ? "1 has only one factor" : `${v} has ${F.length} factors: ${listAnd(F)}`; } })
  };
  const CLC = new Map(), CL = id => { let c = CLC.get(id); if(!c){ const [a, k] = id.split(":"), z = k == null ? CLD[a] : CLD[a](+k, id); c = Object.assign({ id, a, k:+k }, z); CLC.set(id, c); } return c; };
  const toN = N => [...Array(N).keys()].map(i => i + 1), inC = (id, N) => toN(N).filter(CL(id).t), cnC = (id, N) => inC(id, N).length;
  const lsT = (L, m) => L.length <= (m || 6) ? listAnd(L) : `${L.slice(0, 3).join(", ")}, …, ${L[L.length - 1]}`, lsC = L => L.length <= 6 ? L.join(", ") : `${L.slice(0, 3).join(", ")}, …, ${L[L.length - 1]}`;
  /* wrong counts, the likely ones first. Each has a reason that is true for this call and this class */
  function slips(id, N){
    const c = CL(id), { a, k } = c, M = inC(id, N), n = M.length, last = M[n - 1], o = [], put = (v, why) => { if(v >= 0 && v <= N && v !== n && !o.some(z => z[0] === v)) o.push([v, why]); }, all = `They are ${lsT(M, 12)}. Count again.`;
    if(a === "m"){ put(n + 1, `The next one is ${last + k}, and that’s more than ${N}.`); put(n - 1, last === N ? `Don’t leave out ${N}: it’s ${k} × ${n}.` : all); put(k, "That’s the number we count up by. How many of them are there?"); }
    if(a === "ev") N % 2 ? put(n + 1, `That’s the odd numbers. Both 1 and ${N} are odd.`) : put(n - 1, `Don’t leave out ${N}: it’s even.`);
    if(a === "od") N % 2 ? put(n - 1, `That’s the even numbers. Both 1 and ${N} are odd.`) : put(n - 1, "Don’t leave out 1: it’s odd.");
    if(a === "pr"){ put(n + 1, "1 isn’t prime: it has only one factor."); put(n - 1, "2 is prime as well. It’s the only even one."); put(Math.ceil(N / 2) - 1, "9 is odd, but it isn’t prime: it’s 3 × 3."); }
    if(a === "sq"){ put(n - 1, "1 is a square number too: 1 × 1."); put(n + 1, `${n + 1} × ${n + 1} = ${(n + 1) * (n + 1)}, and that’s more than ${N}.`); }
    if(a === "cu"){ put(n - 1, "1 is a cube number too: 1 × 1 × 1."); put(n + 1, `${n + 1} × ${n + 1} × ${n + 1} = ${Math.pow(n + 1, 3)}, and that’s more than ${N}.`); }
    if(a === "f"){ const F = facL(k), out = F.filter(v => v > N); if(out.length) put(F.length, `Nobody has ${listAnd(out)}: the numbers stop at ${N}.`); else put(n - 1, `${k} is a factor of itself.`); put(out.length ? n - 1 : n - 2, out.length ? `1 is a factor of ${k} too.` : `1 and ${k} are factors too.`); put(n + 1, all); }
    if(a === "g"){ put(n + 1, `${k} isn’t more than ${k}.`); put(n - 1, `Don’t leave out ${N}.`); }
    if(a === "l"){ put(n + 1, `${k} isn’t less than ${k}.`); put(n - 1, "Don’t leave out 1."); }
    if(a === "h"){ const e = M.filter(v => v % 10 === k), t = M.filter(v => Math.floor(v / 10) === k), x = t.filter(v => v % 10 !== k); if(x.length) put(e.length, `There’s a ${k} at the front of ${lsT(x, 4)} as well.`); if(t.includes(11 * k)) put(n + 1, `${11 * k} has two of them, but it’s only one person.`); put(n - 1, all); }
    if(a === "e"){ put(n + 1, `The next one is ${last + 10}, and that’s more than ${N}.`); put(n - 1, k ? `Don’t leave out ${k}.` : all); }
    if(a === "s"){ if(k < 10) put(n - 1, `${k} on its own counts too.`); put(n + 1, all); }
    if(a === "r"){ put(n - 1, `1 ÷ ${k} is 0, and 1 over. So 1 is in.`); put(Math.floor(N / k), `That’s how many multiples of ${k} there are.`); put(n + 1, all); }
    if(a === "d2"){ put(n - 1, "10 has two digits too."); put(9, "Those are the numbers with one digit."); }
    put(n + 1, all); put(n - 1, all); put(N - n, "That’s how many are out."); return o;
  }

  /* ---------------- the class ---------------- */
  const KC = { s:["#dbe3ee", "#8796ab"], g:["#4ade80", "#166534"], p:["#c4b5fd", "#6d28d9"], t:["#5eead4", "#0f766e"], d:["#f9a8d4", "#be185d"] };
  function kidH(x, y, h, v, o){
    o = o || {}; const up = o.up || 0, c = KC[o.c || "g"], c2 = o.c2 ? KC[o.c2] : c, f = mixC(KC.s[0], c[0], up), e = mixC(KC.s[1], c[1], up), f2 = mixC(KC.s[0], c2[0], up), e2 = mixC(KC.s[1], c2[1], up), two = o.c2 && up > 0;
    return `<g transform="translate(${f1(x)} ${f1(y - h * .12 * up)}) scale(${(h / 100).toFixed(4)})"${o.dim ? ` opacity="${(1 - o.dim).toFixed(2)}"` : ""}>${o.ring ? `<rect x="-44" y="-55" width="88" height="111" rx="17" fill="#fdf2f8" stroke="${o.ring}" stroke-width="7"/>` : ""}${two ? `<use href="#fg2_0" fill="${f}" stroke="${e}" stroke-width="5"/><use href="#fg2_1" fill="${f2}" stroke="${e2}" stroke-width="5"/>` : `<use href="#fg1_0" fill="${f}" stroke="${e}" stroke-width="5"/>`}<rect x="-28" y="3" width="56" height="41" rx="6" fill="#fff" stroke="${e}" stroke-width="4"/><text x="0" y="35" font-size="32" text-anchor="middle" class="ui" fill="${COL.ink}">${v}</text></g>`;
  }
  const CLF = new Map();
  function classF(b, N, max, o){
    const key = [b.x, b.y, b.w, b.h].map(v => v.toFixed(1)).join() + "|" + N + "|" + max + (G.card ? "c" : ""); let F = CLF.get(key); if(F) return F; const k = .86, q = blockIn({ x:0, y:0, w:b.w / k, h:b.h * .985 }, N, { max:max || G.u * 6 }), p = q.p, x0 = b.x + (b.w - q.cols * p * k) / 2, y0 = b.y + b.h * .015 + (b.h * .985 - q.rows * p) * ((o && o.top) != null ? o.top : midY());
    F = { cols:q.cols, rows:q.rows, p, h:p * .87, x:x0, y:y0, w:q.cols * p * k, H:q.rows * p, at:i => [x0 + (i % q.cols + .5) * p * k, y0 + (Math.floor(i / q.cols) + .54) * p], hit:pt => { const c = Math.floor((pt[0] - x0) / (p * k)), r = Math.floor((pt[1] - y0) / p), i = r * q.cols + c; return c >= 0 && c < q.cols && r >= 0 && i < N ? i : null; } }; if(CLF.size > 60) CLF.clear(); CLF.set(key, F); return F;
  }
  const classS = (sp, key, F, N, o, z) => sp.push(rawS(key, toN(N).map((v, i) => { const [x, y] = F.at(i); return kidH(x, y, F.h, v, o ? o(v, i) : null); }).join(""), z || { z:2 }));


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


  /* ================= chance/rest.js: an event and everyone else (the Stage 4 Probability series) =================
     After calls.js, onebar.js, bag.js, stage4.js and shares.js. The complement of an event is every outcome that isn’t in it. In is green, everyone else is blue.
       more calls, for CL(id) ge:10 “10 or more” · le:10 “10 or less” · al:10 “at least 10” · am:10 “at most 10” · be:8_15 “from 8 to 15” · ou:8_15 “less than 8 or more than 15” · no:m:4 “not a multiple of 4” (no: goes in front of any call)
       nvp(id) “isn’t a multiple of 4” · resC(id) the complement of a call, said as simply as it can be: more than 10 → 10 or less, even → odd · slipR(id, N) wrong counts, each with its reason
       twoC(A, B, N) two calls: who is in neither (none) and who is in both, how many each has (na, nb), and k: ok · gap somebody is left out · dbl somebody is in twice · mix both faults · one both faults, though the chances add up to 1
       whyC(v, A, B) why v is in both, one or neither, in a sentence
       sidesF(box, [n0, n1], o) two groups of people, everybody the same size: F[i].at(j) · kidsS people who walk from one place to another
       a chance written the way it is asked for: hF(q, F), F = "." a decimal, "%" a percentage, 10 a fraction with that bottom, "n" as it is counted (it follows the setting) · valR(l, r) a chance that suits the level · makes(q, h) wrong answers for 1 − q
       five pictures of one event: picF(kind, box, X) with kind ls a list · bar · whl a wheel · cir a circle in a box · tab a table; X = { L: what could happen, on: [is it in?], lab, nlab }. F.at(i) where outcome i goes, F.s how big it is; picS draws the picture, tokS the outcomes on it. fiveF the places for all five
     ================= */
  KC.b = ["#93c5fd", "#1d4ed8"]; PBC.b = KC.b; SHC.t = KC.t; SHC.p = KC.p; SHC.s = ["#e2e8f0", "#64748b"];
  Object.assign(CLD, {
    ge:k => ({ vp:`is ${k} or more`, lab:`${k} or more`, pl:`numbers that are ${k} or more`, t:v => v >= k, y:v => v === k ? `‘${k} or more’ has ${k} in it` : `${v} is more than ${k}`, n:v => `${v} is less than ${k}` }),
    le:k => ({ vp:`is ${k} or less`, lab:`${k} or less`, pl:`numbers that are ${k} or less`, t:v => v <= k, y:v => v === k ? `‘${k} or less’ has ${k} in it` : `${v} is less than ${k}`, n:v => `${v} is more than ${k}` }),
    al:k => ({ vp:`is at least ${k}`, lab:`At least ${k}`, pl:`numbers that are at least ${k}`, t:v => v >= k, y:v => v === k ? `‘at least ${k}’ means ${k} or more` : `${v} is more than ${k}`, n:v => `${v} is less than ${k}` }),
    am:k => ({ vp:`is at most ${k}`, lab:`At most ${k}`, pl:`numbers that are at most ${k}`, t:v => v <= k, y:v => v === k ? `‘at most ${k}’ means ${k} or less` : `${v} is less than ${k}`, n:v => `${v} is more than ${k}` }),
    be:(x, id) => { const [a, b] = id.slice(3).split("_").map(Number); return { p:[a, b], vp:`is from ${a} to ${b}`, lab:`From ${a} to ${b}`, pl:`numbers from ${a} to ${b}`, t:v => v >= a && v <= b, y:v => v === a || v === b ? `‘from ${a} to ${b}’ has ${v} in it` : `${v} is between ${a} and ${b}`, n:v => v < a ? `${v} is less than ${a}` : `${v} is more than ${b}` }; },
    ou:(x, id) => { const [a, b] = id.slice(3).split("_").map(Number); return { p:[a, b], vp:`is less than ${a} or more than ${b}`, lab:`Less than ${a} or more than ${b}`, pl:`numbers less than ${a} or more than ${b}`, t:v => v < a || v > b, y:v => v < a ? `${v} is less than ${a}` : `${v} is more than ${b}`, n:v => v === a ? `${a} isn’t less than ${a}` : v === b ? `${b} isn’t more than ${b}` : `${v} is between ${a} and ${b}` }; },
    no:(x, id) => { const c = CL(id.slice(3)); return { of:c, vp:nvp(c.id), lab:nlb(c.id), pl:`numbers that ${nvp(c.id).replace(/^isn’t /, "aren’t ").replace(/^doesn’t /, "don’t ")}`, t:v => !c.t(v), y:c.n, n:c.y }; }
  });
  /* said the other way round */
  function nvp(id){ const c = CL(id); return c.a === "no" ? c.of.vp : c.a === "ou" ? `is from ${c.p[0]} to ${c.p[1]}` : c.vp.replace(/^is /, "isn’t ").replace(/^has /, "doesn’t have ").replace(/^ends /, "doesn’t end ").replace(/^leaves /, "doesn’t leave "); }
  function nlb(id){ const c = CL(id); return c.a === "no" ? c.of.lab : c.a === "h" ? `No ${c.k} in it` : c.a === "e" ? `Doesn’t end in ${c.k}` : c.a === "s" ? `Digits don’t add up to ${c.k}` : c.a === "d" ? `Not exactly ${c.k} factors` : c.a === "r" ? `Doesn’t leave 1 over after ÷ ${c.k}` : `Not ${/^(m|f|sq|cu)$/.test(c.a) ? "a " : ""}${low(c.lab)}`; }
  /* every call has one complement, and it works both ways */
  const resC = id => { const c = CL(id), { a, k } = c; return a === "g" ? `le:${k}` : a === "l" ? `ge:${k}` : a === "ge" || a === "al" ? `l:${k}` : a === "le" || a === "am" ? `g:${k}` : a === "ev" ? "od" : a === "od" ? "ev" : a === "d2" ? "l:10" : a === "be" ? `ou:${c.p.join("_")}` : a === "ou" ? `be:${c.p.join("_")}` : a === "no" ? c.of.id : `no:${id}`; };
  const slipR = (id, N) => { const c = CL(id), k = c.k, n = cnC(id, N), o = []; if(/^(ge|al|le|am)$/.test(c.a)) o.push([n - 1, `${c.a === "ge" || c.a === "le" ? `‘${low(c.lab)}’` : uw(`‘${low(c.lab)}’`)} has ${k} in it too.`]); if(c.a === "be") o.push([c.p[1] - c.p[0], `Count both ends: ${c.p[0]} and ${c.p[1]} are in it.`]); return o.concat(slips(id, N)); };
  function twoC(A, B, N){ const a = CL(A).t, b = CL(B).t, none = [], both = []; toN(N).forEach(v => { const x = a(v), y = b(v); if(x && y) both.push(v); else if(!x && !y) none.push(v); }); const na = cnC(A, N), nb = cnC(B, N); return { none, both, bad:none.concat(both).sort((x, y) => x - y), na, nb, k:!none.length && !both.length ? "ok" : !both.length ? "gap" : !none.length ? "dbl" : na + nb === N ? "one" : "mix" }; }
  const whyC = (v, A, B) => { const a = CL(A).t(v), b = CL(B).t(v); return `${v} ${a ? CL(A).vp : nvp(A)}, and it ${b ? CL(B).vp : nvp(B)}`; };

  /* ---------------- two groups of people ---------------- */
  const KW = .86;
  function manP(w, h, n, max){ let p = 0; for(let c = 1; c <= Math.max(1, n); c++) p = Math.max(p, Math.min(w / (c * KW), h / Math.ceil(Math.max(1, n) / c))); return Math.min(p, max); }
  /* o = { hd: room for a heading, tall: one above the other, max } */
  function sidesF(b, n, o){
    o = o || {}; const u = G.u, tall = o.tall == null ? b.w < b.h * .9 : o.tall, g = u * .6, hd = u * (o.hd == null ? 2.1 : o.hd), W = tall ? b.w : b.w - g, H = tall ? b.h - g : b.h, s = clamp(n[0] / Math.max(1, n[0] + n[1]), .34, .66), bx = tall ? [{ x:b.x, y:b.y, w:b.w, h:H * s }, { x:b.x, y:b.y + H * s + g, w:b.w, h:H * (1 - s) }] : [{ x:b.x, y:b.y, w:W * s, h:b.h }, { x:b.x + W * s + g, y:b.y, w:W * (1 - s), h:b.h }], inn = bx.map(z => ({ x:z.x + u * .4, y:z.y + hd, w:z.w - u * .8, h:z.h - hd - u * .35 })), p = Math.min(...inn.map((z, i) => manP(z.w, z.h, n[i], o.max || u * 6)));
    return bx.map((z, i) => { const I = inn[i], cols = Math.max(1, Math.min(Math.max(1, n[i]), Math.floor(I.w / (p * KW) + 1e-6))), rows = Math.ceil(Math.max(1, n[i]) / cols), x0 = I.x + (I.w - cols * p * KW) / 2, y0 = I.y + (I.h - rows * p) / 2; return Object.assign({}, z, { h0:z.h, p, h:p * .87, cols, rows, n:n[i], hd, at:j => [x0 + (j % cols + .5) * p * KW, y0 + (Math.floor(j / cols) + .54) * p] }); });
  }
  const kidsS = (sp, key, L, z) => sp.push(rawS(key, L.map(k => kidH(k.x, k.y, k.h, k.v, k)).join(""), z || { z:2 }));

  /* ---------------- chances, and what is left of 1 ---------------- */
  const hF = (q, F) => F === "%" ? { t:`${vs(q.v * 100, 4)}%` } : F === "." ? { t:vs(q.v, 5) } : F === "n" ? { n:q.n * 10 / q.d, d:10 } : { f:[q.n * F / q.d, F] };
  const VR = { a:r => [rat(pkR(r, [1, 2, 3, 4, 6, 7, 8, 9]), 10), "n"], b:r => { const k = r(); return k < .4 ? [rat(pkR(r, [15, 25, 35, 45, 55, 65, 75, 85, 24, 36, 38, 62, 64, 82, 73, 27]), 100), "."] : k < .75 ? [rat(pkR(r, [15, 35, 45, 65, 85, 12, 24, 38, 62, 74, 81, 92]), 100), "%"] : (() => { const d = pkR(r, [8, 12, 15, 20]), n = pkR(r, toN(d - 1).filter(v => gcd(v, d) === 1 && 2 * v !== d && v > 1 && v < d - 1)); return [rat(n, d), d]; })(); }, c:r => { const k = r(); return k < .5 ? [rat(pkR(r, [70, 30, 80, 40, 125, 375, 875, 45, 965, 995, 625, 905]), 1000), "."] : k < .8 ? [rat(pkR(r, [25, 75, 125, 375, 5, 995, 985, 875, 70, 955]), 1000), "%"] : (() => { const d = pkR(r, [7, 9, 11, 16]), n = pkR(r, toN(d - 1).filter(v => gcd(v, d) === 1 && 2 * v !== d && v > 1 && v < d - 1)); return [rat(n, d), d]; })(); } };
  const valR = (l, r) => { const [q, F] = (VR[l] || VR.a)(r); return { q, F, h:hF(q, F), g:hF(qn(q), F) }; };
  /* wrong answers for 1 − q, written the same way: [chance, why it is wrong]. Each is what a usual slip gives */
  function makes(q, F){
    const w = qn(q), h = v => chH(hF(v, F)), O2 = [], put = (v, why) => { if(v.v <= 0 || v.v >= 1 || cmpQ(v, w) === 0 || O2.some(z => cmpQ(z[0], v) === 0)) return; O2.push([v, why || `${h(q)} + ${h(v)} = ${h(qp(q, v))}, not ${F === "%" ? "100%" : chH(hF(rat(1, 1), F === "%" ? "%" : "."))}.`]); };
    if(F === "." || F === "%"){ const k = F === "." ? 100 : 100, n = q.v * k; if(isInt(r6(n)) && Math.round(n) % 10 && n > 10) put(qp(w, rat(1, 10))); if(q.v < .1) put(rat(Math.round(10 - q.v * 100), F === "." ? 10 : 100), F === "." ? null : null); if(!isInt(r6(n))) put(qp(w, rat(1, 100))); }
    else if(F === "n") put(q.v < .5 ? qp(w, rat(-1, 10)) : qp(w, rat(1, 10))); else put(qp(w, rat(1, F)), null); put(q, "Only if the two were equally likely. Together they have to make one whole."); const sp1 = typeof F === "number" ? F : 10; put(qp(w, rat(-1, sp1))); put(qp(w, rat(1, sp1))); return O2;
  }

  /* ================= one event, five pictures ================= */
  const PK = ["ls", "tab", "whl", "bar", "cir"], PKN = { ls:"the list", tab:"the table", whl:"the wheel", bar:"the bar", cir:"the circle in a box" };
  /* a block as big as it can be; of two that are the same size, the one that is wider than it is tall */
  const blkW = (b, n, o) => { let F = blockIn(b, n, o); for(let c = F.cols + 1; c <= n && F.rows > F.cols * .8; c++){ const z = blockIn(b, n, Object.assign({}, o, { cols:c })); if(z.p < F.p - 1e-6) break; F = z; } return F; };
  const grdF = (b, n, o) => { const F = blkW(b, n, o); return { s:F.p * (o && o.k || .86), at:i => { const m = Math.floor(i / F.cols), last = m === F.rows - 1 ? n - m * F.cols : F.cols; return { x:F.x + (i % F.cols + .5 + (F.cols - last) / 2) * F.p, y:F.y + (m + .5) * F.p }; }, F }; };
  function picF(kind, b, X, o){
    o = o || {}; const u = G.u, D = X.L.length, k = X.on.filter(Boolean).length, od = packB(X.on), mini = o.mini, mx = o.max || u * 3.2; if(kind === "ls"){ const g = grdF({ x:b.x + u * .3, y:b.y + u * .3, w:b.w - u * .6, h:b.h - u * .6 }, D, { max:mx, k:o.k }); return { kind, b, s:g.s, at:i => g.at(i) }; }
    if(kind === "bar"){ const B = barF({ x:b.x, y:b.y, w:b.w, h:mini ? b.h * .5 + u * 1.6 : b.h }, D, { h:mini ? Math.min(2.4, b.h / u * .42) : 2.8, bot:mini ? 1.5 : 1.7 }); if(!mini) B.y = b.y + Math.max(u * 3.2, b.h * .42), B.b = b; return { kind, b, B, s:Math.min(B.pw * .84, B.h * .8), at:i => ({ x:B.X((od[i] + .5) / D), y:B.y + B.h / 2 }) }; }
    if(kind === "whl"){ const W = wheelF(b, o.B || null, { pad:mini ? .1 : .9 }); if(mini) W.y = b.y + b.h / 2; const R2 = W.r * .7; return { kind, b, W, s:Math.min(W.r * .42, 2 * Math.PI * R2 / D * .74), at:i => { const f = ((od[i] + .5) / D - .5) * 2 * Math.PI; return { x:W.x + R2 * Math.sin(f), y:W.y - R2 * Math.cos(f) }; } }; }
    if(kind === "cir"){ const pad = u * (mini ? .1 : .3), B = { x:b.x + pad, y:b.y + pad, w:b.w - 2 * pad, h:b.h - 2 * pad }, wide = B.w > B.h * 1.1, r = wide ? Math.min(B.h * (mini ? .47 : .44), B.w * (mini ? .31 : .27)) : Math.min(B.w * (mini ? .45 : .4), B.h * (mini ? .31 : .27)), cx = wide ? B.x + r + Math.min(B.h * .06, B.w * .04) + u * .2 : B.x + B.w / 2, cy = wide ? B.y + B.h / 2 : B.y + r + B.h * .03 + u * .2, LW = mini ? null : fitW(X.lab, r * 1.1, ft(.95), 8.4), yT = mini ? cy - r * .68 : cy - r * .82 + LW.L.length * LW.fs * 1.18 + u * .3, yB = cy + r * .69, qw = 2 * Math.sqrt(Math.max(.1, r * r - Math.pow(Math.max(cy - yT, yB - cy), 2))) * .95, inn = { x:cx - qw / 2, y:yT, w:qw, h:yB - yT }, out = wide ? { x:cx + r + u * .2, y:B.y + u * .2, w:B.x + B.w - cx - r - u * .4, h:B.h - u * .4 } : { x:B.x + u * .3, y:cy + r + u * .3, w:B.w - u * .6, h:B.y + B.h - cy - r - u * .6 };
      const NW = mini ? null : fitW(X.nlab, out.w - u * .4, ft(.95), 8.4), lb = mini ? 0 : NW.L.length * NW.fs * 1.18 + u * .6, A = grdF(inn, Math.max(1, k), { max:mx, k:o.k }), C = grdF({ x:out.x, y:out.y + lb, w:out.w, h:out.h - lb }, Math.max(1, D - k), { max:mx, k:o.k }), s = Math.min(A.s, C.s); return { kind, b, box:B, cx, cy, r, inn, out, lb, LW, NW, s, at:i => X.on[i] ? A.at(od[i]) : C.at(od[i] - k) }; }
    /* a table: what · how many · the chance */
    const hd = mini ? 0 : u * 1.9, ft2 = mini ? 0 : u * 2.5, w = Math.min(b.w - 2, u * (mini ? 99 : 34)), h = mini ? b.h : Math.min(b.h, u * 15.5), x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) * (mini ? .5 : midY()), c1 = w * (mini ? .5 : .56), c2 = w * (mini ? .22 : .2), rh = (h - hd - ft2) / 2, rw = j => ({ x:x + u * .5, y:y + hd + j * rh, w:c1 - u, h:rh }), lb = mini ? 0 : u * 1.6, A = [0, 1].map(j => { const z = rw(j); return grdF({ x:z.x, y:z.y + lb, w:z.w, h:z.h - lb - u * .3 }, Math.max(1, j ? D - k : k), { max:Math.min(mx, u * 2.3) }); }), s = Math.min(A[0].s, A[1].s);
    return { kind, b, x, y, w, h, hd, rh, ft2, c1, c2, c3:w - c1 - c2, rw, s, at:i => X.on[i] ? A[0].at(od[i]) : A[1].at(od[i] - k) };
  }
  /* the picture itself, without the outcomes on it. o = { o, mini, nums: show the chances, cnt: false no counts in the table, tot: 0 to 1 the last row of the table, t: 1 the wheel is still a bar } */
  function picS(sp, key, F, X, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, D = X.L.length, k = X.on.filter(Boolean).length, mini = o.mini; if(op <= .003) return; const P = X.on.map((v, i) => i).sort((a, b) => packB(X.on)[a] - packB(X.on)[b]).map(i => X.on[i]); const T = { fix:true, own:true, halo:false, o:op }, col = v => v ? SHC.g : SHC.b, nm = o.nums !== false;
    if(F.kind === "bar"){ barS(sp, key, F.B, P.map((v, i) => ({ at:i, f:col(v)[0], c:col(v)[1] })), { tx:false, o:op }); endsB(sp, key + "e", F.B, { words:!mini && F.B.w > u * 24, o:op }); if(!mini && nm) [[0, k, SHC.g[1]], [k, D, SHC.b[1]]].forEach(([a, z, c], i) => brcU(sp, key + "c" + i, F.B, a / D, z / D, i ? X.nlab : X.lab, z - a, D, c, op, o)); }
    else if(F.kind === "whl") wheelS(sp, key, F.W, P.map(v => ({ v:1 / D, c:v ? "g" : "b" })), o.t || 0, { nums:false, o:op, ptr:!mini });
    else if(F.kind === "cir"){ const B = F.box; sp.push(rawS(key, `<rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="${f1(u * .5)}" fill="#dbeafe" stroke="${SHC.b[1]}" stroke-width="2.4"/><circle cx="${f1(F.cx)}" cy="${f1(F.cy)}" r="${f1(F.r)}" fill="#dcfce7" stroke="${SHC.g[1]}" stroke-width="2.8"/>`, { z:0, o:op })); if(!mini && o.labs !== false){ const a = F.LW, z = F.NW; sp.push(rawS(key + "l", linesS(a, F.cx, F.cy - F.r * .82 + a.L.length * a.fs * .59, SHC.g[1]) + (o.nl === false ? "" : linesS(z, F.out.x + F.out.w / 2, F.out.y + u * .2 + z.L.length * z.fs * .59, SHC.b[1])), { z:2, o:op })); } }
    else if(F.kind === "tab"){
      const { x, y, w, h, hd, rh, ft2, c1, c2, c3 } = F, x1 = x + c1, x2 = x1 + c2, yb = y + hd + 2 * rh, tt = o.tot == null ? 1 : o.tot, fs = Math.min(ft(1.1), rh * (nm ? .44 : .8), (w - c1 - c2) * .4), fl = ft(.95); let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .5)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/><rect x="${f1(x + 1.5)}" y="${f1(y + hd + (hd ? 0 : 1.5))}" width="${f1(w - 3)}" height="${f1(rh - (hd ? 0 : 1.5))}" fill="#dcfce7"/><rect x="${f1(x + 1.5)}" y="${f1(y + hd + rh)}" width="${f1(w - 3)}" height="${f1(rh - (ft2 ? 0 : 1.5))}" fill="#dbeafe"/><path d="M${f1(x1)} ${f1(y)}V${f1(y + h)}M${f1(x2)} ${f1(y)}V${f1(y + h)}M${f1(x)} ${f1(y + hd + rh)}H${f1(x + w)}${hd ? `M${f1(x)} ${f1(y + hd)}H${f1(x + w)}M${f1(x)} ${f1(yb)}H${f1(x + w)}` : ""}" stroke="#94a3b8" stroke-width="1.6"/>`; sp.push(rawS(key, s, { z:0, o:op }));
      if(hd){ const fh = Math.min(ft(.88), (c2 - u * .4) / txW("how many", 1, "ui")); [["what", x + c1 / 2], ["how many", x1 + c2 / 2], ["chance", x2 + c3 / 2]].forEach(([t, X2], i) => sp.push(txS(key + "h" + i, X2, y + hd / 2 + fh * .36, t, Object.assign({ cls:"ui", fs:fh, c:COL.muted }, T)))); }
      [[X.lab, k, SHC.g[1]], [X.nlab, D - k, SHC.b[1]]].forEach(([t, n, c], j) => { const yc = y + hd + (j + .5) * rh; if(!mini){ const f = Math.min(fl, (c1 - u) / txW(t, 1, "ui")); sp.push(txS(key + "l" + j + t, x + u * .5, y + hd + j * rh + u * 1.2, t, Object.assign({ a:"start", cls:"ui", fs:f, c }, T))); } else if(o.cnt){ const t2 = j ? "the rest" : "event", f = Math.min(ft(1), (c1 - u * .6) / txW("the rest", 1, "ui")); sp.push(txS(key + "l" + j, x + c1 / 2, yc + f * .36, t2, Object.assign({ cls:"ui", fs:f, c }, T))); } if(o.cnt !== false) sp.push(txS(`${key}n${j}_${n}`, x1 + c2 / 2, yc + fs * .4, vs(n), Object.assign({ fs:fs * 1.15, c:COL.ink }, T))); if(nm) chS(sp, `${key}c${j}`, x2 + c3 / 2, yc, { n, d:D }, { fs, o:op }); });
      if(ft2 && tt > 0){ const O3 = Object.assign({}, T, { o:op * tt }), yt = yb + ft2 / 2; sp.push(txS(key + "t0", x + u * .5, yt + fl * .36, "all together", Object.assign({ a:"start", cls:"ui", fs:Math.min(fl, (c1 - u) / txW("all together", 1, "ui")), c:COL.ink }, O3)), txS(key + "t1", x1 + c2 / 2, yt + fs * .4, vs(D), Object.assign({ fs:fs * 1.15, c:COL.ink }, O3)), txS(key + "t2", x2 + c3 / 2, yt + fs * .4, S.set.form === "p" ? "100%" : "1", Object.assign({ fs:fs * 1.15, c:COL.ink }, O3))); } if(ft2 && tt < 1 && o.ask) sp.push(txS(key + "tq", x2 + c3 / 2, yt3(yb, ft2, fs), "?", Object.assign({}, T, { fs:fs * 1.3, c:"#be185d", o:op * (1 - tt) })));
    }
  }
  const yt3 = (yb, f, fs) => yb + f / 2 + fs * .45;
  /* a bracket above part of a bar, with the words and the chance on it */
  function brcU(sp, key, B, a, z, t, n, d, c, op, o){ const u = G.u, x0 = B.X(a) + 2, x1 = B.X(z) - 2, y = B.y - u * .35, w = x1 - x0, xc = (x0 + x1) / 2; sp.push(rawS(key + "b", `<path d="M${f1(x0)} ${f1(y)}v${f1(-u * .45)}H${f1(x1)}v${f1(u * .45)}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`, { z:1, o:op })); const lim = a <= 0 ? B.X(Math.max(z, .42)) - x0 : x1 - B.X(Math.min(a, .58)), W = fitW(t, Math.max(w, lim * .92), ft(.95), 8.2), xl = clamp(xc, B.x + W.w / 2, B.x + B.w - W.w / 2), hq = o && o.hide && o.hide(a > 0); sp.push(rawS(key + "t", linesS(W, xl, y - u * 1.1 - (W.L.length > 1 ? W.fs * .55 : 0), c), { z:2, o:op })); const yb = B.y + B.h / 2; void yb; const fq = ft(1.1); if(hq) sp.push(txS(key + "q", xl, y - u * 1.75 - W.L.length * W.fs * 1.15, "?", { fs:fq * 1.3, c:"#be185d", fix:true, own:true, halo:false, o:op })); else chS(sp, key + "h", xl, y - u * 1.75 - W.L.length * W.fs * 1.15 - fq * .1, { n, d }, { fs:fq, c, o:op }); }
  /* the outcomes: T = [{ x, y, s, v: its name, c: "g" in, "b" everyone else, "w" not sorted yet, ring, m: 1 bigger words for its size, nt: no words }] */
  const tokS = (sp, key, T, o) => sp.push(rawS(key, T.map(t => { const c = t.c === "w" ? ["#ffffff", "#64748b"] : SHC[t.c], s = t.s, L = String(t.v), f = s * (L.length > 3 ? .33 : L.length > 2 ? .4 : L.length > 1 ? .5 : .58) * (1 + .26 * (t.m || 0)); return `<rect x="${f1(t.x - s / 2)}" y="${f1(t.y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .2)}" fill="${c[0]}" stroke="${t.ring || c[1]}" stroke-width="${t.ring ? 4 : 2}"/>${s > 11 && !t.nt ? `<text x="${f1(t.x)}" y="${f1(t.y + f * .36)}" font-size="${f1(f)}" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(L)}</text>` : ""}`; }).join(""), o || { z:3 }));
  /* the places for five small pictures */
  function fiveF(b){ const u = G.u, g = u * .6, sz = c => Math.min((b.w - g * (c - 1)) / c, (b.h - g * (Math.ceil(5 / c) - 1)) / Math.ceil(5 / c) * 1.15), c = sz(3) > sz(2) ? 3 : 2, r = Math.ceil(5 / c), w = (b.w - g * (c - 1)) / c, h = (b.h - g * (r - 1)) / r; return [0, 1, 2, 3, 4].map(i => { const m = Math.floor(i / c), n = m === r - 1 ? 5 - m * c : c; return { x:b.x + (i % c) * (w + g) + (c - n) * (w + g) / 2, y:b.y + m * (h + g), w, h }; }); }


  /* larger text: the class, the bar and the words share one board, so the text grows only as far as the board has room for */
  { const lb = layoutBoard; layoutBoard = () => { lb(); G.u = Math.max(G.u / G.fz, Math.min(G.u, G.H / 20.5)); }; }
  /* ================= small things every tab uses ================= */
  const clN = () => clamp(+S.set.N || 28, NLO, NHI), nP = n => `${vs(n)} ${n === 1 ? "person" : "people"}`, isN = n => `${vs(n)} ${n === 1 ? "is" : "are"}`, nm = id => low(CL(id).lab), qn1 = id => `‘${nm(id)}’`, sayC = id => `You’re in if your number ${CL(id).vp}.`;
  const roomB = (k, r) => { const b = roomK(k); return b.h > b.w * r ? Object.assign({}, b, { h:b.w * r }) : b; };
  const ONE = () => S.set.form === "p" ? "100%" : "1", QE = (n, d) => cE(n, d), ends3 = L => L.length <= 3 ? listAnd(L) : `${L.slice(0, 2).join(", ")} and ${L.length - 2} others`;
  /* 7 of 28, and what that is in decimals or percentages if that is how chances are written */
  const cntT = (n, d) => { const q = rat(n, d), f = S.set.form; return `${n} of ${d}${f === "f" || !ends10(q) ? "" : ` = ${cT(q)}`}`; };
  /* 0 and 1 under a bar that has room past 1, and the post at 1 */
  function postS(sp, key, F, o){ const u = G.u, fs = ft(1.02), y = F.y + F.h + u * 1.3, H2 = S.set.form === "p" ? ["0%", "100%"] : ["0", "1"], op = o && o.o != null ? o.o : 1; sp.push(rawS(key, `<path d="M${f1(F.x)} ${f1(F.y + F.h)}v${f1(u * .42)}" stroke="${COL.line}" stroke-width="2"/><path d="M${f1(F.X(1))} ${f1(F.y - u * .7)}V${f1(F.y + F.h + u * .42)}" stroke="#0f172a" stroke-width="3.6"/>`, { z:2, o:op }), txS(key + "0", F.x, y, H2[0], { fs, c:COL.line, fix:true, own:true, halo:false, o:op }), txS(key + "1", F.X(1), y, H2[1], { fs, c:COL.line, fix:true, own:true, halo:false, o:op })); }

  /* ---------------- a call, made from two choices, and a number or two ---------------- */
  const KNA = { m:"Multiple of", f:"Factor of", pr:"Prime", sq:"Square", cu:"Cube", ev:"Even", od:"Odd", h:"Has a digit", e:"Ends in", s:"Digits add up to", r:"1 over after ÷", g:"More than", l:"Less than", ge:"…or more", le:"…or less", al:"At least", am:"At most", be:"From … to …", ou:"Outside" }, KN0 = { m:3, f:24, h:2, e:5, s:5, r:3, g:15, l:15, ge:15, le:15, al:15, am:15, be:8, ou:8 }, KLO = { m:2, f:4, h:0, e:0, s:1, r:2, g:1, l:2, ge:2, le:1, al:2, am:1, be:2, ou:2 }, KHI = N => ({ m:12, f:60, h:9, e:9, s:11, r:9, g:N - 1, l:N, ge:N, le:N - 1, al:N, am:N - 1, be:N - 2, ou:N - 2 });
  const newB = (a, k) => ({ a, k:Object.assign({}, KN0, k || {}), z:15 }), idB = b => b.a === "be" || b.a === "ou" ? `${b.a}:${b.k[b.a]}_${b.z}` : KN0[b.a] == null ? b.a : `${b.a}:${b.k[b.a]}`;
  function bldH(b, kinds){ const N = S.R.N, K = KHI(N), two = b.a === "be" || b.a === "ou", v = b.k[b.a]; return `<div class="bldG">${kinds.map(a => chip("bk", a, KNA[a], b.a === a ? " on" : "")).join("")}</div>${KN0[b.a] == null ? "" : two ? stepr("bn", b.a === "be" ? "From" : "Less than", v, v <= KLO[b.a], v >= b.z - 1) + stepr("bz", b.a === "be" ? "to" : "or more than", b.z, b.z <= v + 1, b.z >= N - 1) : stepr("bn", b.a === "h" ? "Which digit?" : b.a === "ge" || b.a === "le" ? KNA[b.a] : KNA[b.a] + "…", v, v <= KLO[b.a], v >= K[b.a])}`; }
  const bkA = (b, v) => { b.a = v; if((v === "be" || v === "ou") && b.z <= b.k[v]) b.z = b.k[v] + 1; }, bnA = (b, d) => { const K = KHI(S.R.N); b.k[b.a] = clamp(b.k[b.a] + (+d), KLO[b.a], b.a === "be" || b.a === "ou" ? b.z - 1 : K[b.a]); }, bzA = (b, d) => { b.z = clamp(b.z + (+d), b.k[b.a] + 1, S.R.N - 1); };
  /* ================= tab 1: everyone else ================= */
  /* two calls: is everybody in exactly one of them? ty: ok · gap somebody is left out · dbl somebody is in twice · mix both · one both, though the chances add up to 1 */
  const L1 = N => ({ a:[["g:10", "l:10"], ["ev", "od"], ["ge:8", "le:8"]], b:[["ev", "pr"], ["al:12", "l:12"], N % 2 ? ["ev", `l:${N - (N >> 1) + 1}`] : ["od", `g:${N / 2}`]], c:[["at", "at"], N % 2 ? ["od", `g:${(N + 1) / 2}`] : ["ev", `l:${N / 2 + 1}`], ["be:6_12", "ou:6_12"]].map(z => z[0] === "at" ? ["al:10", "am:10"] : z) });
  const W1 = { a:["ok", "gap", "dbl", "ok", "gap"], b:["ok", "gap", "dbl", "mix", "one"], c:["ok", "gap", "dbl", "mix", "one", "one"] };
  function gen1(l, N, r){
    const K = () => 5 + Math.floor(r() * (N - 9)), E = N >> 1, O = N - E, ty = pkR(r, W1[l]), k = K(), P = {
      a:{ ok:[[`g:${k}`, `le:${k}`], [`ge:${k}`, `l:${k}`], [`le:${k}`, `g:${k}`], [`l:${k}`, `ge:${k}`], ["od", "ev"], ["d2", "l:10"]], gap:[[`g:${k}`, `l:${k}`], [`l:${k}`, `g:${k}`], [`g:${k + 1}`, `l:${k}`]], dbl:[[`ge:${k}`, `le:${k}`], [`le:${k}`, `ge:${k}`], ["d2", "l:12"], [`ge:${k}`, `l:${k + 2}`]] },
      b:{ ok:[[`al:${k}`, `l:${k}`], [`am:${k}`, `g:${k}`], ["m:3", "no:m:3"], ["pr", "no:pr"], [`g:${k}`, `am:${k}`]], gap:[[`al:${k + 1}`, `l:${k}`], [`g:${k}`, `l:${k}`], ["m:4", "od"]], dbl:[[`al:${k}`, `le:${k}`], ["m:3", "l:N"], ["no:m:4", "ev"], [`am:${k}`, `ge:${k}`]], mix:[["ev", "pr"], ["m:3", "ev"], ["sq", "od"], ["pr", "od"]], one:[["ev", `l:${O + 1}`], ["od", `g:${O}`], ["od", `l:${E + 1}`]] },
      c:{ ok:[[`be:${6}_${k + 5 > N - 2 ? N - 3 : k + 5}`, 0], [`am:${k}`, `g:${k}`], ["no:f:24", "f:24"], [`al:${k}`, `l:${k}`], ["h:1", "no:h:1"]], gap:[[`al:${k + 1}`, `am:${k - 1}`], [`be:7_${Math.min(N - 3, 14)}`, "x"], ["m:6", "od"]], dbl:[[`al:${k}`, `am:${k}`], ["no:m:6", "ev"], ["no:sq", "od"]], mix:[["pr", "od"], ["m:3", "m:5"], ["f:24", "ev"], ["h:2", "ev"]], one:[["ev", `l:${O + 1}`], ["od", `g:${O}`], ["ev", `g:${E}`], ["od", `le:${E}`]] }
    }[l][ty]; let [a, b] = pkR(r, P); if(b === 0) b = resC(a); if(b === "x"){ const [x, y] = CL(a).p; b = `ou:${x - 1}_${y + 1}`; } if(b === "l:N") b = `l:${N - 2}`; if(b === "l:N" || a === "m:3" && /^l:/.test(b)){ a = "no:m:5"; b = "od"; } return { A:a, B:b };
  }
  /* both have somebody in and somebody out, the fault is one the level is ready for, and there aren’t too many people to blame */
  function ok1(q){ const { N, A, B, l } = q, na = cnC(A, N), nb = cnC(B, N); if(na < 2 || nb < 2 || na > N - 2 || nb > N - 2 || inC(A, N).join() === inC(B, N).join()) return false; const F = twoC(A, B, N); return na + nb <= N * 1.45 && na + nb >= N * .45 && (l !== "a" || F.bad.length <= 2) && (l === "own" || W1[l].includes(F.k)); }
  function mk1(l, N, r){ for(let i = 0; i < 400; i++){ const z = gen1(l, N, r); if(ok1(Object.assign({ N, l }, z))) return z; } return { A:"g:10", B:"l:10" }; }
  /* everyday pairs: O what could happen · e which of them is the event · ev, ok, bad in words */
  const OPP = {
    game:{ nm:"Our next game", O:["win", "draw", "lose"], e:[0], ev:"we win", ok:"we draw or lose", bad:[["we lose", "What about a draw? That would be left out."], ["we draw", "What about losing? That would be left out."]] },
    bus:{ nm:"The next bus", O:["early", "on time", "late"], e:[0], ev:"the bus is early", ok:"the bus is on time or late", bad:[["the bus is late", "What if it’s on time? That would be left out."], ["the bus is on time", "What if it’s late? That would be left out."]] },
    lights:{ nm:"The traffic lights", O:["red", "yellow", "green"], e:[0], ev:"the light is red", ok:"the light is yellow or green", bad:[["the light is green", "What if it’s yellow? That would be left out."], ["the light is yellow", "What if it’s green? That would be left out."]] },
    dip:{ nm:"The lucky dip", O:["toy", "sticker", "pencil"], e:[0], ev:"you get a toy", ok:"you get a sticker or a pencil", bad:[["you get a sticker", "You could get a pencil. That would be left out."], ["you get nothing", "Everyone gets something: a toy, a sticker or a pencil."]] },
    hot:{ nm:"Tomorrow", O:["hotter than today", "the same as today", "cooler than today"], e:[0], ev:"tomorrow is hotter than today", ok:"tomorrow is the same or cooler", bad:[["tomorrow is cooler than today", "What if it’s exactly the same? That would be left out."], ["tomorrow is cold", "It could be cooler than today and still be warm. That would be left out."]] },
    race:{ nm:"The race", O:["first", "in between", "last"], e:[0], ev:"you come first", ok:"you don’t come first", bad:[["you come last", "What about coming second? That would be left out."], ["you come second", "What about coming third? That would be left out."]] },
    pen:{ nm:"A pencil", O:["shorter than 15 cm", "exactly 15 cm", "longer than 15 cm"], e:[2], ev:"it is longer than 15 cm", ok:"it is 15 cm or shorter", bad:[["it is shorter than 15 cm", "What if it’s exactly 15 cm? That would be left out."], ["it is 15 cm or longer", "A pencil that is 20 cm long would be in both."]] },
    goal:{ nm:"Goals we score", O:["none", "1 goal", "2 goals", "3 or more"], e:[1, 2, 3], ev:"we score at least 1 goal", ok:"we score no goals", bad:[["we score at most 1 goal", "Exactly 1 goal would be in both."], ["we score 1 goal", "Exactly 1 goal would be in both, and no goals would be left out."]] },
    mark:{ nm:"A quiz out of 10", O:["0 to 6", "7", "8 to 10"], e:[1, 2], ev:"you get at least 7", ok:"you get less than 7", bad:[["you get at most 7", "Exactly 7 would be in both."], ["you get less than 6", "Exactly 6 would be left out."]] }
  };
  const OPL = { a:["game", "bus", "lights", "dip"], b:["hot", "race", "game", "bus"], c:["pen", "goal", "mark", "hot"], own:["game", "race"] };
  /* near misses for “the complement of this call”: each is really tested, so its reason is always true */
  function near1(id, N, r){ const c = CL(id), k = c.k, R0 = resC(id), P = { g:[`l:${k}`, `le:${k - 1}`, `le:${k + 1}`], l:[`g:${k}`, `ge:${k + 1}`, `ge:${k - 1}`], ge:[`le:${k}`, `l:${k - 1}`, `g:${k}`], le:[`ge:${k}`, `g:${k + 1}`, `l:${k}`], al:[`am:${k}`, `l:${k - 1}`, `l:${k + 1}`], am:[`al:${k}`, `g:${k + 1}`, `l:${k}`], ev:["pr", "m:3", "d2"], od:["m:4", "pr", "m:3"], d2:["le:10", "l:9", "ev"], pr:["ev", "od", "sq"], sq:["ev", "pr", "od"] }[c.a] || (c.a === "be" ? [`ou:${c.p[0] + 1}_${c.p[1] - 1}`, `l:${c.p[0]}`, `g:${c.p[1]}`] : c.a === "ou" ? [`be:${c.p[0] + 1}_${c.p[1] - 1}`, `g:${c.p[0]}`, `l:${c.p[1]}`] : c.a === "no" ? ["ev", "od", "pr"] : ["od", "ev", "pr"]); const D = [...new Set(P)].filter(z => { const n = cnC(z, N); if(CL(z).k < 1 || n < 1 || n >= N) return false; return twoC(id, z, N).k !== "ok"; }); void r; return { R:R0, D:D.slice(0, 2) }; }
  const flt = (A, B, N) => { const F = twoC(A, B, N), v = F.none[0] != null ? F.none[0] : F.both[0]; return `${F.none.length ? `${ends3(F.none)} would be left out` : ""}${F.none.length && F.both.length ? ", and " : ""}${F.both.length ? `${ends3(F.both)} would be in both` : ""}.${v == null ? "" : ""}`; };
  function derive1(q){ const { N, A, B } = q, F = twoC(A, B, N), r = seedR("d1", A, B, N), id = F.k === "ok" ? B : A; return { q, N, A:CL(A), B:CL(B), F, tot:F.na + F.nb, id, near:near1(id, N, r), o:OPP[pkR(r, OPL[q.l] || OPL.a)] }; }
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), { N, A, B, F, tot, id, near, o } = R, a = qn1(q.A), b = qn1(q.B), W = { a:"everyone", b:"not everyone" }, ok = F.k === "ok" ? "a" : "b", v0 = F.none[0], w0 = F.both[0], fr = (n, d) => cU(n, d);
    add("call", "Two calls", `Star calls ${a}. Moon calls ${b}.`, { dur:700, ask:askK("Will everyone be in for one of them, and only one?", [["Yes, everyone", ""], ["No, not everyone", ""]], ok === "a" ? 0 : 1, { hold:true, why:null, words:W }) });
    add("who", "One person is enough", "Look for somebody who is left out, or in twice.", { dur:500, side:who1Card, sideKey:"who", hands:true, w:[SENT(() => { const L = S.live && S.live.key === qKey ? S.live : null; return S.step > IDX.who || L && L.P.who && L.P.who.ok ? F.k === "ok" ? "Everyone is in for exactly one of them." : `${F.none.length ? `Left out: ${lsC(F.none)}` : ""}${F.none.length && F.both.length ? ". " : ""}${F.both.length ? `In twice: ${lsC(F.both)}` : ""}` : ""; }, { live:true })] });
    add("add", "The two chances", "Put the two parts end to end. The bar is 1 long.", { dur:800, ask:askF("What do the two chances add up to?", [[tot === N ? ONE() : fr(tot, N), Yes(`${F.na} + ${F.nb} = ${tot}${tot === N ? `, and that’s the whole class of ${N}.` : `, out of a class of ${N}.`}`)], tot === N ? [fr(N - 1, N), `Add them again: ${F.na} + ${F.nb}.`] : [ONE(), `Don’t expect it: add them. ${F.na} + ${F.nb} = ${tot}.`], [fr(tot, 2 * N), `Don’t add the bottoms. It’s one class of ${N}, not two.`], [fr(tot + 1, N), `Add them again: ${F.na} + ${F.nb}.`]], { ms:1900 }), w:[pL(nm(q.A), F.na, N, { gate:"add" }), pL(nm(q.B), F.nb, N, { gate:"add" }), LINE(`${FR(F.na, N)} + ${FR(F.nb, N)} = ${tot === N ? "1" : FR(tot, N)}`, { gate:"add" })] });
    const eq = F.na === F.nb, so = { ok:[["Yes: everyone is in exactly one of them", Yes("nobody is left out, and nobody is in twice.")], [`No: some people aren’t in for ${a}`, `They are in for ${b}. That’s what ‘everyone else’ means.`], eq ? ["Only because the two sides are equal", "Equal sides don’t matter. What matters is that everyone is in exactly one of them."] : ["No: the two sides aren’t equal", "They don’t have to be equal. They only have to share the whole class."]],
      gap:[[`No: ${ends3(F.none)} ${F.none.length === 1 ? "is" : "are"} left out`, Yes(`${whyC(v0, q.A, q.B)}.`)], ["Yes: they are opposites", `They may sound like opposites, but ${v0} is in neither of them.`], ["Yes: nobody is in twice", `That’s true, but it isn’t enough: ${v0} is in neither of them.`]],
      dbl:[[`No: ${ends3(F.both)} ${F.both.length === 1 ? "is" : "are"} in both`, Yes(`${whyC(w0, q.A, q.B)}.`)], ["Yes: they are opposites", `They may sound like opposites, but ${w0} is in both of them.`], ["Yes: nobody is left out", `That’s true, but it isn’t enough: ${w0} is in both of them.`]],
      mix:[[`No: ${v0} is left out, and ${w0} is in both`, Yes("one person is enough to show it, and here there are both kinds.")], ["Yes: they are different calls", `Different isn’t enough. ${v0} is in neither of them.`], ["Yes: some people are in each one", `That isn’t enough. ${v0} is in neither, and ${w0} is in both.`]],
      one:[[`No: ${v0} is left out, and ${w0} is in both`, Yes(`the chances add up to ${ONE()}, but only by accident.`)], [`Yes: the chances add up to ${ONE()}`, `They do, but look at the people: ${v0} is in neither, and ${w0} is in both.`], eq ? ["Yes: each one is half the class", `Half and half isn’t enough: ${w0} is in both halves.`] : ["Yes: they are different calls", `Different isn’t enough. ${v0} is in neither of them.`]] }[F.k];
    add("so", "Complementary?", "Two events are complementary if every outcome is in exactly one of them.", { dur:500, back:calledBack("call", W, ok), tipNow:() => told("so") ? `${F.k === "ok" ? "They are complementary." : "They aren’t complementary."}${verdict("call", W, ok)}` : "Two events are complementary if every outcome is in exactly one of them.", tip:"They aren’t complementary. You said yes. Look again, everyone.", ask:askD("Are these two complementary?", so), w:[SENT("The complement of an event is every outcome that isn’t in it.", { gate:"so" })] });
    const own = CL(id), rn = near.R, wd = `‘${low(own.lab)}’`; add("mend", F.k === "ok" ? "The other way round" : "Say it so that it works", F.k === "ok" ? `The complement of ${a} is ${b}.` : `Star’s call was ${a}. What should Moon have called?`, { dur:900, ask:askD(`What is the complement of ${wd}?`, [[CL(F.k === "ok" ? q.A : rn).lab, Yes(F.k === "ok" ? "it works both ways. Each one is everyone else for the other." : "everyone who isn’t in for Star is in for Moon.")], ...near.D.map(z => [CL(z).lab, flt(id, z, N)])]), w:[LINE(`P(${low(own.lab)}) + P(${low(CL(F.k === "ok" ? q.A : rn).lab)}) = 1`, { gate:"mend", ans:true })] });
    add("opp", o.nm, `The event: ${o.ev}.`, { dur:900, ask:askD(`What is the complement of ‘${o.ev}’?`, [[uw(o.ok), Yes("it is everything else that could happen.")], ...o.bad.map(z => [uw(z[0]), z[1]])]), w:[SENT("The complement is everything else, not just the opposite.", { gate:"opp" })] });
    add("live", "Catch me out", "One team makes the complement. The other team looks for somebody who spoils it.", liveD());
  }
  const who1 = L => sw(L, "who", { v:null });
  function who1Card(){
    const L = needLive(), R = S.R, P = who1(L), F = R.F; if(P.ok) return `<div class="vHead">${F.k === "ok" ? "Exactly once each" : "One is enough"}</div>${vsay(P.msg, "good")}<div class="ovBtns">${chip("w1r", 1, "Start again")}</div>`;
    return `<div class="vHead">Who spoils it?</div>${vsay(P.msg || "Press a person, or say that nobody does.", P.msg ? "bad" : "")}<div class="ovBtns">${chip("w1n", 1, "Nobody does")}${chip("w1s", 1, "Show me")}</div>`;
  }
  const why1 = (v, A, B, N) => { const F = twoC(A, B, N); void F; const a = CL(A).t(v), b = CL(B).t(v); return a && b ? `${whyC(v, A, B)}. So ${v} is in twice.` : a || b ? `${whyC(v, A, B)}. So ${v} is in once, and that’s fine.` : `${whyC(v, A, B)}. So ${v} is left out.`; };
  const press1 = (L, v) => { const P = who1(L), R = S.R, q = S.q; if(P.ok) return; P.v = v; P.msg = why1(v, q.A, q.B, R.N); if(R.F.bad.includes(v)){ P.ok = 1; } else P.tries++; };
  /* ---------------- the game: catch me out ---------------- */
  const K1 = { a:["g", "l", "ge", "le", "ev", "od"], b:["g", "l", "ge", "le", "al", "am", "ev", "od"], c:["g", "l", "ge", "le", "al", "am", "be", "ou", "ev", "od"] };
  function call1(l, N, r, was){ for(let i = 0; i < 60; i++){ const k = 5 + Math.floor(r() * (N - 9)), a = 3 + Math.floor(r() * 6), id = pkR(r, { a:[`g:${k}`, `l:${k}`, `g:${k}`, `l:${k}`, "ev", "od"], b:[`g:${k}`, `ge:${k}`, `le:${k}`, `al:${k}`, `l:${k}`, "d2"], c:[`al:${k}`, `am:${k}`, `am:${k}`, `be:${a}_${a + 3 + Math.floor(r() * 7)}`, `ou:${a + 2}_${a + 6 + Math.floor(r() * 6)}`] }[l]), n = cnC(id, N); if(id !== was && n > 1 && n < N - 1 && !(CL(id).p && CL(id).p[1] > N - 2)) return id; } return "g:10"; }
  const live1 = () => ({ P:{}, pt:[0, 0], rd:1, s:0, ph:0, id:call1(S.set.lvl, S.R.N, seedR("g1", S.set.lvl, S.R.N)), b:newB("od"), c:null, v:null, nb:0, msg:"" });
  function live1Card(){
    const L = needLive(), N = S.R.N, T = tmT(L.pt), s = L.s, o = 1 - s; if(L.ph === 0) return `${T}<div class="vHead">Round ${L.rd}. The call is ${qn1(L.id)}.</div><div class="key2">${tmN(s)}, make the complement:</div>${bldH(L.b, K1[S.set.lvl])}${L.msg ? vsay(L.msg, "bad") : ""}<div class="ovBtns">${chip("lk1", 1, `Lock in: ${nm(idB(L.b))}`, " go")}</div>`;
    if(L.ph === 1) return `${T}<div class="vHead">${tmN(o)}, can you catch them out?</div>${vsay(`${uw(nm(L.id))}, and ${nm(L.c)}. Press somebody who is left out or in twice.`)}<div class="ovBtns">${chip("ok1", 1, "Nobody: it works", " go")}</div>`;
    const F = twoC(L.id, L.c, N), good = F.k === "ok", ju = L.v == null ? good : F.bad.includes(L.v); return `${T}${vsay(good ? `It works: everyone is in exactly once. A point for ${tmN(s)}.` : `It isn’t the complement: ${flt(L.id, L.c, N).replace(/ would be left out/, F.none.length === 1 ? " is left out" : " are left out").replace(/ would be in both/, F.both.length === 1 ? " is in both" : " are in both")}`, good ? "good" : "bad")}${vsay(L.v == null ? ju ? `${tmN(o)} said so too. A point for them as well.` : `${tmN(o)} missed it. No points.` : ju ? `${tmN(o)} found ${L.v}. A point for them.` : `${why1(L.v, L.id, L.c, N)} No point for ${tmN(o)}.`, ju ? "good" : "")}${good ? "" : vsay(`It could have been ${qn1(resC(L.id))}.`)}<div class="ovBtns">${chip("nx1", 1, "Next round", " go")}</div>`;
  }
  const end1 = (L, v) => { const N = S.R.N, F = twoC(L.id, L.c, N), good = F.k === "ok"; L.v = v; L.ph = 2; if(good) L.pt[L.s]++; if(v == null ? good : F.bad.includes(v)) L.pt[1 - L.s]++; goRun("up", 0, 1, { one:1300 }); };
  const ACT1 = {
    w1n:L => { const P = who1(L), F = S.R.F; if(P.ok) return; if(F.k === "ok"){ P.ok = 1; P.v = null; P.msg = "Nobody is left out, and nobody is in twice."; return; } P.tries++; P.v = null; P.msg = P.tries > 2 ? `Somebody does. Try ${F.bad[0]}.` : P.tries > 1 ? "Somebody does. Try the numbers in the calls, and the ones next to them." : "Somebody does. Keep looking."; }, w1s:L => { const P = who1(L), q = S.q, F = S.R.F; P.ok = 1; P.v = F.k === "ok" ? null : F.bad[0]; P.msg = F.k === "ok" ? "Nobody is left out, and nobody is in twice." : why1(F.bad[0], q.A, q.B, S.R.N); }, w1r:L => { L.P.who = null; who1(L); },
    bk:(L, v) => { L.msg = ""; bkA(L.b, v); }, bn:(L, v) => { L.msg = ""; bnA(L.b, v); }, bz:(L, v) => { L.msg = ""; bzA(L.b, v); }, lk1:L => { if(L.ph) return; const id = idB(L.b), N = S.R.N, n = cnC(id, N); if(n === 0 || n === N){ L.msg = n ? "Everybody is in for that one. Try another." : "Nobody is in for that one. Try another."; return; } if(inC(id, N).join() === inC(L.id, N).join()){ L.msg = "That’s the same people as the call. Who is left?"; return; } L.c = id; L.ph = 1; }, ok1:L => { if(L.ph === 1) end1(L, null); }, nx1:L => { L.id = call1(S.set.lvl, S.R.N, Math.random, L.id); L.b = newB(CL(L.id).a === "g" ? "l" : "g"); L.c = null; L.v = null; L.ph = 0; L.s = 1 - L.s; L.rd++; }
  };
  const HAND1 = { at:p => { const V = G.vw; if(!V || !V.F) return null; const i = V.F.hit(p); return i == null ? null : { v:i + 1 }; }, down:(z, L) => { if(curId() === "who") press1(L, z.v); else if(L.ph === 1) end1(L, z.v); return false; }, move:() => {}, up:() => {} };
  /* who is in for Star is purple, who is in for Moon is teal, in both is half and half, and in neither stays grey */
  const col1 = (v, A, B, ta, tb) => { const a = CL(A).t(v) ? ta : 0, b = CL(B).t(v) ? tb : 0; return a > 0 && b > 0 ? { up:Math.max(a, b), c:"p", c2:"t" } : a > 0 ? { up:a, c:"p" } : b > 0 ? { up:b, c:"t" } : { up:0 }; };
  /* do both names fit above the bar itself? */
  const tightB = (a, z, B, e) => txW(a, ft(1), "ui") + txW(z, ft(1), "ui") + G.u * .8 < B.w * e;
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R, N = R.N; if(G.card){ const F = classF({ x:6, y:4, w:G.W - 12, h:G.H - 8 }, N, u * 4.6); classS(sp, "c", F, N, null); return sp; }
    const b = roomB(k, 1.45), id = idC(k), L = needLive(), H = bubH(b), live = id === "live", g = i => got(k, i), P = L.P.who;
    if(id === "opp") return opp1(sp, k, b, H, R.o, g("opp"));
    const A = live ? L.id : id === "mend" ? R.id : q.A, B = live ? L.c : id === "mend" ? resC(R.id) : q.B, swp = id === "mend" && R.F.k === "ok", bh = u * (2.5 + 1.7 + 2.3), F = classF(aboveB(b, H + u * .2, bh), N), F2 = twoC(A, B || A, N), run = live && k === S.step ? runOf("up") : null, rt = run ? clamp(run.t / run.len, 0, 1) : 1, end = live ? L.ph === 2 : id === "who" ? k < S.step || !!(P && P.ok) : atS(k, "add"); if(k === S.step && liveOn() && (id === "who" || live && L.ph === 1)) G.vw = { F };
    const early = !live && id === "who" && q.l === "a", ta = v => live ? L.ph === 2 ? late(rt, v, N, .4) : 0 : id === "call" ? 0 : end ? 1 : early ? seg(G.e, .1, .5) : 0, tb = v => live ? L.ph === 2 ? late(rt, v, N, .4) : 0 : id === "call" ? 0 : id === "mend" ? 1 : end ? 1 : early ? seg(G.e, .5, .9) : 0, mv = id === "mend" ? g("mend") : 1;
    const say = live ? L.ph ? `${uw(nm(A))}, and ${nm(B).length < 20 ? nm(B).replace(/ /g, "\u00a0") : nm(B)}: is it everyone, once?` : `${TEAM[L.s]}, make the complement of ${qn1(L.id)}` : id === "mend" ? `Who is everyone else for ${qn1(R.id)}?` : id === "so" ? "Is everyone in exactly one of them?" : `Star: ${nm(q.A)}. Moon: ${nm(q.B)}.`; bubS(sp, "b", b, say);
    classS(sp, "c", F, N, v => { const z = id === "mend" ? (CL(R.id).t(v) ? { up:1, c:swp ? "t" : "p" } : { up:mv, c:swp ? "p" : "t" }) : col1(v, A, B || A, ta(v), B ? tb(v) : 0), bad = (end && (!live || rt >= 1) && id !== "mend" && F2.bad.includes(v) && (F2.bad.length < 8 || v === F2.none[0] || v === F2.both[0])) || (id === "who" && P && P.v === v && !P.ok) || live && L.v === v && L.ph === 2; return Object.assign(z, { ring:bad ? "#db2777" : null }); });
    /* the two parts, end to end */
    const X = id === "mend" ? [cnC(R.id, N), N - cnC(R.id, N)] : [cnC(A, N), B ? cnC(B, N) : 0], tot = (X[0] + X[1]) / N, BB = longB(b, 0, Math.max(1.35, tot + .06, live ? 1.35 : R.tot / N + .06)), e = live ? L.ph === 2 ? rt : 0 : id === "add" ? got(k, "add") : id === "so" ? 1 : id === "mend" ? 1 : 0, c1 = swp ? "t" : "p", c2 = swp ? "p" : "t";
    const PP = [{ v:X[0] / N, c:c1, h:{ n:X[0], d:N }, e:id === "add" ? ease(seg(e, 0, .5)) : live ? ease(seg(e, .2, .6)) : e }, { v:X[1] / N, c:c2, h:{ n:X[1], d:N }, e:id === "add" ? ease(seg(e, .45, 1)) : live ? ease(seg(e, .55, 1)) : id === "mend" ? mv : e }].map(p => Object.assign(p, { e:p.e >= 1 ? 1 : p.e })); if(e > 0) partB(sp, "br", BB, PP, {}); else partB(sp, "br", BB, [], {}); postS(sp, "ps", BB);
    if(e >= 1 && tot < 1 - 1e-9 && mv >= 1){ const x0 = BB.X(tot), x1 = BB.X(1); if(x1 - x0 > u * .9) sp.push(txS("gp", (x0 + x1) / 2, BB.y + BB.h / 2 + u * .5, "?", { fs:Math.min(u * 1.6, (x1 - x0) * .9), c:"#be185d", fix:true, own:true, halo:false })); }
    const lb = (key, t, x, a, c, o) => { const fs = Math.min(ft(1), BB.w * .62 / txW(t, 1, "ui")); if(o > 0) sp.push(txS(key + t, x, BB.y - u * .55, t, { a, cls:"ui", fs, c, fix:true, own:true, halo:false, o })); }; const lA = live ? nm(A) : id === "mend" ? nm(R.id) : nm(q.A), lB = live ? B ? nm(B) : "" : id === "mend" ? nm(swp ? q.A : resC(R.id)) : nm(q.B), sh = live ? L.ph === 2 : atS(k, "add"); if(sh){ lb("la", lA, BB.x, "start", KC[c1][1], 1); lb("lb", lB, tightB(lA, lB, BB, Math.max(1, tot)) ? BB.X(Math.max(1, tot)) - (tot < 1.02 ? u * .4 : 0) : BB.X(1.33), "end", KC[c2][1], id === "mend" ? mv : 1); } return sp;
  }
  /* everyday words: a card for each thing that could happen */
  function opp1(sp, k, b, H, o, v){
    const u = G.u, ar = aboveB(b, H + u * .6, u * .4), n = o.O.length, tall = ar.w < u * 27, g = u * .7, w = tall ? Math.min(ar.w, u * 20) : (ar.w - g * (n - 1)) / n, h = tall ? Math.min(u * 4.4, (ar.h - g * (n - 1) - u * 4) / n) : Math.min(u * 5, ar.h * .34), y0 = ar.y + (ar.h - (tall ? n * h + (n - 1) * g : h)) * (G.wide ? .4 : .12); bubS(sp, "b", b, `The event: ${o.ev}`);
    const R2 = o.O.map((t, i) => tall ? { x:ar.x + (ar.w - w) / 2 + (o.e.includes(i) ? -1 : 1) * u * 1.1 * 0, y:y0 + i * (h + g), w, h } : { x:ar.x + i * (w + g), y:y0, w, h }), Z = o.O.map((t, i) => fitW(t, w - u, ft(1.35))), fs = Math.min(...Z.map(z => z.fs)); let s = ""; R2.forEach((r, i) => { const e = o.e.includes(i), c = e ? KC.p : [mixC("#ffffff", KC.t[0], v), mixC("#94a3b8", KC.t[1], v)]; Z[i].fs = fs; s += `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}" rx="${f1(u * .6)}" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.6"/>${linesS(Z[i], r.x + r.w / 2, r.y + r.h / 2, COL.ink)}`; }); sp.push(rawS("oc", s, { z:1 }));
    /* a bracket round the event, and one round everything else */
    const grp = (L, c, t, key, op) => { if(op <= .003 || !L.length) return; const a = R2[L[0]], z = R2[L[L.length - 1]]; if(tall){ const y = z.y + z.h, x1 = a.x + a.w; void y; sp.push(rawS(key, `<path d="M${f1(x1 + u * .25)} ${f1(a.y + 3)}h${f1(u * .45)}V${f1(z.y + z.h - 3)}h${f1(-u * .45)}" fill="none" stroke="${c}" stroke-width="2.6"/>`, { z:1, o:op })); return; } const x0 = a.x, x1 = z.x + z.w, y = a.y + a.h + u * .35, W = fitW(t, x1 - x0, ft(1.1)); sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(y)}v${f1(u * .5)}H${f1(x1)}v${f1(-u * .5)}" fill="none" stroke="${c}" stroke-width="2.6"/>${linesS(W, (x0 + x1) / 2, y + u * 1.35 + (W.L.length > 1 ? W.fs * .5 : 0), c)}`, { z:1, o:op })); };
    const E = o.e, C = o.O.map((t, i) => i).filter(i => !E.includes(i)); grp(E, KC.p[1], "the event", "g0", 1); const split = C.some((c, i) => i && c !== C[i - 1] + 1); void split; grp(C, KC.t[1], C.length * 2 > n ? "the complement: everything else" : "the complement", "g1", v); if(tall){ const y = R2[n - 1].y + h + u * 1.7; sp.push(txS("tk0", ar.x + ar.w / 2, y, "purple: the event", { cls:"ui", fs:ft(1), c:KC.p[1], fix:true, own:true, halo:false })); if(v > 0) sp.push(txS("tk1", ar.x + ar.w / 2, y + ft(1) * 1.5, "teal: the complement, everything else", { cls:"ui", fs:Math.min(ft(1), ar.w / txW("teal: the complement, everything else", 1, "ui")), c:KC.t[1], fix:true, own:true, halo:false, o:v })); }
    return sp;
  }
  /* ================= tab 2: count the rest ================= */
  const L2 = N => ({ a:[{ id:"g:4" }, { id:`l:${N - 2}` }, { id:"m:7" }], b:[{ id:"no:sq" }, { id:"al:4" }, { id:"no:m:6" }], c:[{ id:N < 18 ? "no:f:6" : "no:f:12" }, { id:`ou:${10}_${12}` }, { id:"cu" }] });
  function gen2(l, N, r){ const k = 2 + Math.floor(r() * 5), big = { a:[`g:${k}`, `ge:${k + 1}`, `l:${N - k + 1}`, `le:${N - k}`, "d2"], b:["no:sq", "no:m:5", "no:m:6", "no:m:7", "no:m:8", `al:${k + 1}`, `am:${N - k}`, "no:e:3", "no:e:8", "no:h:3"], c:["no:f:12", "no:f:18", "no:f:20", "no:s:4", "no:s:6", "no:cu", `ou:${7 + k}_${8 + 2 * k - 2}`, `al:${k + 1}`, "no:d:3", "no:r:6"] }[l], sm = { a:[`l:${k + 1}`, `g:${N - k}`, "m:5", "m:6", "m:7"], b:["sq", "m:8", "m:6", "e:3", `am:${k}`], c:["cu", "f:12", "s:4", "s:6", "d:3", `be:${7 + k}_${9 + 2 * k - 2}`] }[l]; return { id:pkR(r, r() < .72 ? big : sm) }; }
  const ok2 = q => { const c = CL(q.id), n = cnC(q.id, q.N), s = Math.min(n, q.N - n); return s >= 2 && s <= Math.max(5, q.N * .34) && !(c.p && c.p[1] >= q.N) && 2 * n !== q.N; };
  function mk2(l, N, r){ for(let i = 0; i < 300; i++){ const z = gen2(l, N, r); if(ok2(Object.assign({ N }, z))) return z; } return { id:"g:4" }; }
  /* chances somebody tells us: ev and not, and how likely it can sensibly be */
  const CX2 = [{ ic:"rain", ev:"it rains tomorrow", no:"it doesn’t rain tomorrow", lo:.05, hi:.95 }, { ev:"the bus is late", no:"the bus isn’t late", lo:.03, hi:.7 }, { ev:"our team wins", no:"our team doesn’t win", lo:.1, hi:.9 }, { ev:"the light is green", no:"the light isn’t green", lo:.2, hi:.75 }, { ev:"a seed grows", no:"a seed doesn’t grow", lo:.5, hi:.99 }, { ev:"the train is on time", no:"the train isn’t on time", lo:.6, hi:.999 }, { ev:"a light bulb is faulty", no:"a light bulb isn’t faulty", lo:.001, hi:.13 }, { ev:"the shot goes in", no:"the shot doesn’t go in", lo:.1, hi:.95 }];
  const CF2 = [{ ev:"the spinner stops on red", no:"the spinner doesn’t stop on red" }, { ev:"your ticket wins", no:"your ticket doesn’t win" }, { ev:"the counter is red", no:"the counter isn’t red" }], cx2 = (F, v, r) => pkR(r, typeof F === "number" ? CF2 : CX2.filter(c => v >= c.lo && v <= c.hi));
  const num2 = (l, r) => { const z = valR(l, r); return Object.assign(z, { cx:cx2(z.F, z.q.v, r) }); };
  const TR2 = [{ t:"A bag of counters", a:"red", b:"blue", e:"every counter is red or blue", o:"other colours" }, { t:"Our next game", a:"win", b:"lose", e:"we can’t draw", o:"a draw" }, { t:"The traffic lights", a:"red", b:"green", e:"the light is never yellow", o:"yellow" }, { t:"The lucky dip", a:"toy", b:"sticker", e:"every prize is a toy or a sticker", o:"other prizes" }];
  /* the other way: from the chance of ‘not’, find how many, or the chance itself */
  function bk2(l, r){ if(l !== "c"){ const T = l === "b" ? pkR(r, [20, 30, 40, 50]) : 10, n = pkR(r, [2, 3, 4, 6, 7, 8]); return { k:"cnt", T, q:rat(10 - n, 10), red:n * T / 10, n }; } if(r() < .55){ const m = pkR(r, [2, 3, 4, 7, 9]); return { k:"tms", m }; } const d = pkR(r, [2, 4, 6]); return { k:"dif", d }; }
  function derive2(q){ const { N, id } = q, r = seedR("d2", id, N), l = q.l === "own" ? "b" : q.l, n = cnC(id, N), sm = 2 * n < N, small = sm ? id : resC(id), s = Math.min(n, N - n); return { q, N, C:CL(id), n, sm, small, s, M:inC(small, N), num:q.v ? Object.assign({ cx:pkR(r, CF2) }, own2(q.v)) : num2(l, r), tr:pkR(r, TR2), t3:rat(pkR(r, l === "a" ? [2, 3, 4] : [15, 25, 35, 45, 30]), l === "a" ? 10 : 100), bk:bk2(l, r), l }; }
  const own2 = v => { const q = rat(v.n, v.d), F = v.F; return { q, F, h:hF(q, F), g:hF(qn(q), F) }; };
  function steps2(add0, q, R){
    const add = mixAdd(add0, q), { N, id, C, n, sm, small, s, M } = Object.assign({ id:q.id }, R), me = qn1(q.id), Z = CL(small), oth = N - s, e = R.num, h = v => chH(v), one1 = e.F === "%" ? "100%" : "1";
    add("quick", "The quicker side", `We want the chance that a card’s number ${C.vp}.`, { dur:700, ask:askK("Which is quicker to count?", [["The people who are in", sm ? Yes(`there are only ${s} of them.`) : `There are ${n} of them. Everyone else is only ${s}.`], ["Everyone else", sm ? `Everyone else is ${N - n} people. Only ${n} are in.` : Yes(`there are only ${s} of them.`)]], sm ? 0 : 1) });
    add("cnt", sm ? "Who is in?" : "Who isn’t in?", `The quicker side: ${nm(small)}.`, { dur:700, ask:askZ(`How many of the ${N} people is that?`, [[s, Yes(`${listAnd(M)}.`)], ...slipR(small, N).slice(0, 4)]), w:[pL(nm(small), s, N, { gate:"cnt" })] });
    add("rest", "Take it from 1", sm ? "Now, what about everyone else?" : "Now, what about the people who are in?", { dur:700, ask:askF(`So what is the chance ${sm ? "of everyone else" : `of ${me}`}?`, [[cU(oth, N), Yes(`${N} − ${s} = ${oth}. The two sides share the whole class.`)], [cU(s, N), sm ? "That’s the chance of the people who are in." : "That’s the chance of everyone else."], [cU(oth - 1, N), `${s} + ${oth - 1} = ${N - 1}. Somebody is missing.`], [cU(oth + 1, N), `${s} + ${oth + 1} = ${N + 1}. That’s one too many.`]]), w:[LINE(`P(${sm ? `${nvp(q.id)}` : low(C.lab)}) = 1 − ${cU(s, N)} = ${cU(oth, N)}`, { gate:"rest", ans:true })] });
    add("num", "Without a class", `The chance that ${e.cx.ev} is ${h(e.h)}.`, { dur:700, ask:askF(`What is the chance that ${e.cx.no}?`, [[h(e.g), Yes(`${h(e.h)} + ${h(e.g)} = ${one1}.`)], ...makes(e.q, e.F).slice(0, 4).map(z => [h(hF(z[0], e.F)), z[1]])]), w:[LINE(`P(${e.cx.no}) = ${one1} − ${h(e.h)} = ${h(e.g)}`, { gate:"num" })] });
    const t = R.tr, p = cH(R.t3), p2 = cH(qn(R.t3)); add("trap", t.t, `P(${t.a}) = ${p}. Kim says, “So P(${t.b}) is ${p2}.”`, { dur:700, ask:askD("Is Kim right?", [[`Only if ${t.e}`, Yes(`‘${t.b}’ is the complement of ‘${t.a}’ only when nothing else can happen.`)], [`Yes: ${p} + ${p2} = ${ONE()}`, `${p2} is the chance of ‘not ${t.a}’. That could be ${t.o} too.`], [`No: P(${t.b}) is ${p} too`, "They would be equal only if they were equally likely. We don’t know that."]]), w:[LINE(`P(not ${t.a}) = ${p2}`, { gate:"trap" })] });
    const b = R.bk; if(b.k === "cnt"){ const no = b.T - b.red; add("back", "The other way", `A bag has ${b.T} counters. P(not red) = ${cU(10 - b.n, 10)}.`, { dur:700, ask:askZ("How many are red?", [[b.red, Yes(`P(red) = ${cU(b.n, 10)}, and that’s ${b.red} of ${b.T}.`)], [no, "That’s how many aren’t red."], b.T > 10 ? [b.n, `That would be ${b.n} of 10. This bag has ${b.T}.`] : [b.T, "Then every counter would be red."], [b.red + 1, "Count again: take the chance of ‘not red’ from 1 first."]]), w:[LINE(`P(red) = ${ONE()} − ${cU(10 - b.n, 10)} = ${cU(b.n, 10)}`, { gate:"back" })] }); }
    else if(b.k === "tms"){ const T = b.m + 1; add("back", "The other way", `Not winning is ${b.m === 2 ? "twice" : `${b.m} times`} as likely as winning.`, { dur:700, ask:askF("What is the chance of winning?", [[cH(rat(1, T)), Yes(`1 part for winning and ${b.m} for not winning make ${T} equal parts.`)], [cH(rat(1, b.m)), `Then not winning would be ${b.m - 1} parts, not ${b.m}. There are ${T} parts in all.`], [cH(rat(b.m, T)), "That’s the chance of not winning."], [cH(rat(1, T + 1)), `Count the parts: 1 and ${b.m}.`]]), w:[LINE(`P(win) = ${cH(rat(1, T))}, P(not win) = ${cH(rat(b.m, T))}`, { gate:"back" })] }); }
    else { const a = rat(10 + b.d, 20), z = qn(a); add("back", "The other way", `P(win) is ${cH(rat(b.d, 10))} more than P(not win).`, { dur:700, ask:askF("What is P(win)?", [[cH(a), Yes(`${cH(a)} + ${cH(z)} = ${ONE()}, and they are ${cH(rat(b.d, 10))} apart.`)], b.d >= 5 ? null : [cH(qp(rat(1, 2), rat(b.d, 10))), `Then P(not win) would be ${cH(qn(qp(rat(1, 2), rat(b.d, 10))))}, and they’d be ${cH(rat(2 * b.d, 10))} apart.`], [cH(z), "That’s the smaller one, P(not win)."], [cH(rat(10 - b.d, 10)), `Then P(not win) would be ${cH(rat(b.d, 10))}. Are they ${cH(rat(b.d, 10))} apart?`]]), w:[LINE(`P(win) = ${cH(a)}, P(not win) = ${cH(z)}`, { gate:"back" })] }); }
    void Z; add("live", "Make 1", "Find two chances that make 1. Some cards have no partner.", liveD());
  }
  /* ---------------- the game: make 1. Twelve cards, 4 or 5 pairs that make 1, and some with no partner ---------------- */
  const PL2 = { a:[["f", 1, 4], ["f", 3, 8], ["f", 1, 8], ["f", 2, 5], ["f", 1, 3], ["f", 1, 6], ["f", 2, 7], ["f", 3, 7], ["f", 4, 9], ["f", 1, 9], [".", 10], [".", 30]], b:[[".", 35], [".", 15], [".", 45], ["%", 24], ["%", 38], ["%", 5], ["f", 3, 8], ["f", 2, 7], ["f", 5, 12], ["m", 40], ["m", 25], ["m", 85], ["m", 62], ["m", 10]], c:[["t", 125], ["t", 70], ["t", 45], ["t", 375], ["t", 995], ["m", 8], ["m", 64], ["m", 3], ["x", 3, 4], ["x", 2, 5], ["x", 7, 20], ["x", 1, 8], ["x", 3, 10], ["f", 4, 11], ["f", 5, 9]] };
  /* a pair as two written chances: f fractions with the same bottom · . decimals · % percentages · m a decimal and a percentage · t thousandths · x a fraction and a decimal or percentage */
  function pr2(z, r){ const [k, a, d] = z; if(k === "f") return [{ f:[a, d] }, { f:[d - a, d] }]; if(k === "x"){ const w = qn(rat(a, d)); return [{ f:[a, d] }, hF(w, r() < .5 ? "." : "%")]; } const q = rat(a, k === "t" ? 1000 : 100), w = qn(q); return k === "." ? [hF(q, "."), hF(w, ".")] : k === "%" ? [hF(q, "%"), hF(w, "%")] : k === "m" ? [hF(q, "."), hF(w, "%")] : r() < .5 ? [hF(q, "."), hF(w, ".")] : [hF(q, "."), hF(w, "%")]; }
  function deck2(l, r){ for(let t = 0; t < 200; t++){ const P = shR(r, PL2[l]), np = r() < .5 ? 5 : 4, V = [], K = [], has = v => V.some(w => Math.abs(w - v) < 1e-9); P.forEach((z, i) => { if(K.length >= 12) return; const p = pr2(z, r); if(i < np){ p.forEach(h => K.push(h)); p.forEach(h => V.push(chV(h).v)); } else { const h = p[r() < .5 ? 0 : 1], v = chV(h).v; if(has(v) || has(1 - v)) return; K.push(h); V.push(v); } }); if(K.length === 12 && new Set(V.map(v => v.toFixed(6))).size === 12) { let c = 0; V.forEach((v, i) => V.forEach((w, j) => { if(j > i && Math.abs(v + w - 1) < 1e-9) c++; })); if(c === np) return { K:shR(r, K), np }; } } return { K:[], np:0 }; }
  const live2 = () => Object.assign({ P:{}, pt:[0, 0], rd:1, tn:0, own:Array(12).fill(null), on:[], last:null, msg:"", good:0, end:0 }, deck2(S.set.lvl, seedR("m2", S.set.lvl)));
  const left2 = L => { let c = 0; L.K.forEach((a, i) => L.K.forEach((b, j) => { if(j > i && L.own[i] == null && L.own[j] == null && Math.abs(chV(a).v + chV(b).v - 1) < 1e-9) c++; })); return c; };
  /* what two of the cards make: written like them, or as a fraction if it has no exact decimal */
  const sum2 = (a, b) => { const s = qp(chV(a), chV(b)), F = a.t ? a.t.includes("%") ? "%" : "." : b.t ? b.t.includes("%") ? "%" : "." : ends10(s) ? "." : null; return s.v === 1 ? "1" : F && ends10(s) ? chH(hF(s, F)) : fH(s.n, s.d); };
  function live2Card(){ const L = needLive(), T = tmT(L.pt); if(L.end) return `${T}<div class="vHead">${L.pt[0] === L.pt[1] ? "A draw" : `${tmN(L.pt[0] > L.pt[1] ? 0 : 1)} is ahead`}</div>${vsay(L.msg, L.good ? "good" : "bad")}<div class="ovBtns">${chip("nx2", 1, "New cards", " go")}</div>`; return `${T}<div class="said">${tmN(L.tn)}: press two cards that make 1.</div>${L.msg ? vsay(L.msg, L.good ? "good" : "bad") : vsay("One point for a pair. Two for spotting that there are none left.")}<div class="ovBtns">${chip("no2", 1, "No pairs left")}</div>`; }
  const tap2 = (L, i) => { if(L.end || L.own[i] != null) return; if(L.on.includes(i)){ L.on = L.on.filter(j => j !== i); return; } L.on.push(i); L.last = null; if(L.on.length < 2){ L.msg = ""; return; } const [a, b] = L.on.map(j => L.K[j]), ok = Math.abs(chV(a).v + chV(b).v - 1) < 1e-9; L.msg = `${chH(a)} + ${chH(b)} = ${sum2(a, b)}${ok ? "." : ", not 1."} ${ok ? `A point for ${tmN(L.tn)}.` : `Over to ${tmN(1 - L.tn)}.`}`; L.good = ok; if(ok){ L.pt[L.tn]++; L.on.forEach(j => { L.own[j] = L.tn; }); } else L.last = L.on.slice(); L.on = []; L.tn = 1 - L.tn; };
  const ACT2 = { no2:L => { if(L.end) return; const c = left2(L), t = L.tn; if(!c){ L.pt[t] += 2; L.end = 1; L.good = 1; L.msg = `No pairs left. Two points for ${tmN(t)}.`; } else { L.good = 0; L.msg = `There ${c === 1 ? "is still one pair" : "are still some pairs"}. Over to ${tmN(1 - t)}.`; L.tn = 1 - t; } L.on = []; L.last = null; }, nx2:L => { Object.assign(L, deck2(S.set.lvl, Math.random), { own:Array(12).fill(null), on:[], last:null, msg:"", end:0 }); L.rd++; L.tn = (L.rd - 1) % 2; } };
  const HAND2 = { at:p => { const V = G.vw; if(!V || !V.C) return null; const i = V.C.findIndex(r => inR(r, p, 1)); return i < 0 || needLive().own[i] != null ? null : { i }; }, down:(z, L) => { tap2(L, z.i); return false; }, move:() => {}, up:() => {} };
  /* a bar in two parts, big enough to read, with words above each part */
  function twoS(sp, key, b, P, W, o){
    o = o || {}; const u = G.u, B = { x:b.x + u * .8, w:b.w - u * 1.6, h:Math.min(u * 4.2, b.h * .2), n:1, X:v => b.x + u * .8 + v * (b.w - u * 1.6) }; B.y = b.y + Math.max(u * 4.2, b.h * (G.wide ? .42 : .3)); partB(sp, key, B, P, {}); endsB(sp, key + "e", B, { words:false }); let at = 0; const Z = [], gp = u * .7; P.forEach((p, i) => { const a = at, z = a + p.v, t = W[i]; at = z; if(!t) return; const w = Math.max((z - a) * B.w, B.w * (P.length > 2 ? .3 : .47)), f = fitW(t, w - u * .3, ft(1.15)); Z.push({ i, f, c:p.q ? "#be185d" : SHC[p.c][1], x:clamp((B.X(a) + B.X(z)) / 2, B.x + f.w / 2, B.x + B.w - f.w / 2) }); });
    if(Z.length === 2){ const over = Z[0].f.w + Z[1].f.w + gp - B.w; if(over > 0){ const z = Z[0].f.w > Z[1].f.w ? Z[0] : Z[1]; z.f = fitW(W[z.i], z.f.w - over, ft(1.15)); z.x = clamp(z.x, B.x + z.f.w / 2, B.x + B.w - z.f.w / 2); } }
    /* two names never meet: the first one moves left, or the next one right */
    for(let n = 0; n < 6; n++) for(let i = 1; i < Z.length; i++){ const l = Z[i - 1], r = Z[i], d = l.x + l.f.w / 2 + gp - (r.x - r.f.w / 2); if(d > 0){ const a = Math.min(d, Math.max(0, l.x - l.f.w / 2 - (i > 1 ? Z[i - 2].x + Z[i - 2].f.w / 2 + gp : B.x))); l.x -= a; r.x = Math.min(r.x + d - a, B.x + B.w - r.f.w / 2); } }
    const mL = Math.max(...Z.map(z => z.f.L.length)); Z.forEach(z => sp.push(rawS(key + "w" + z.i, linesS(z.f, z.x, B.y - u * .9 - (z.f.L.length > 1 ? z.f.fs * .6 : 0), z.c), { z:2 }))); void mL; void o; return B;
  }
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R, N = R.N; if(G.card){ const F = classF({ x:6, y:4, w:G.W - 12, h:G.H - 8 }, N, u * 4.6); classS(sp, "c", F, N, null); return sp; }
    const id = idC(k), b = roomB(k, id === "live" ? 1.25 : 1.45), L = needLive(), H = bubH(b), g = i => got(k, i);
    if(id === "live") return make2(sp, k, b, H, L);
    if(id === "num"){ const e = R.num, v = g("num"); bubS(sp, "b", b, `The chance that ${e.cx.ev}`); twoS(sp, "t", aboveB(b, H, 0), [{ v:e.q.v, c:"g", h:e.h }, { v:1 - e.q.v, c:"b", h:e.g, q:v < .5 }], [e.cx.ev, e.cx.no]); return sp; }
    if(id === "trap"){ const t = R.tr, v = g("trap"), p = R.t3.v, m = (1 - p) * .62; bubS(sp, "b", b, `${t.t}: ${t.a}, or not ${t.a}?`); const X = t.a === "red" ? "r" : "g"; twoS(sp, "t", aboveB(b, H, 0), v < .5 ? [{ v:p, c:X, h:{ t:cT(R.t3) } }, { v:1 - p, c:"n", q:true }] : [{ v:p, c:X, h:formOf(R.t3) === "f" ? { f:[R.t3.n, R.t3.d] } : { t:cT(R.t3) } }, { v:m, c:"b", q:true }, { v:1 - p - m, c:"n", q:true }], v < .5 ? [t.a, `not ${t.a}`] : [t.a, `${t.b}?`, `${t.o}?`]); return sp; }
    if(id === "back"){ const z = R.bk, v = g("back"); if(z.k === "cnt"){ bubS(sp, "b", b, `${z.T} counters: how many are red?`); twoS(sp, "t", aboveB(b, H, 0), [{ v:z.n / 10, c:"r", h:{ n:z.n, d:10 }, q:v < .5 }, { v:1 - z.n / 10, c:"n", h:{ n:10 - z.n, d:10 } }], [v < .5 ? "red" : `red: ${z.red} of ${z.T}`, "not red"]); return sp; } if(z.k === "tms"){ const T = z.m + 1; bubS(sp, "b", b, `Not winning: ${z.m === 2 ? "twice" : `${z.m} times`} as likely`); const B = twoS(sp, "t", aboveB(b, H, 0), [{ v:1 / T, c:"g", h:{ f:[1, T] }, q:v < .5 }, ...[...Array(z.m)].map(() => ({ v:1 / T, c:"b" }))], ["win"]), f = fitW(`not win: ${z.m} parts like that one`, B.w * (1 - 1 / T) - u, ft(1.15)); sp.push(rawS("nw", linesS(f, B.X((1 + 1 / T) / 2) + u * .4, B.y - u * .9 - (f.L.length > 1 ? f.fs * .6 : 0), KC.b[1]), { z:2 })); return sp; } const a = (10 + z.d) / 20; bubS(sp, "b", b, "How do the two share 1?"); twoS(sp, "t", aboveB(b, H, 0), v < .5 ? [{ v:a, c:"g", q:true }, { v:1 - a, c:"b", q:true }] : [{ v:a, c:"g", h:fm2(rat(10 + z.d, 20)) }, { v:1 - a, c:"b", h:fm2(rat(10 - z.d, 20)) }], ["win", "not win"]); return sp; }
    const bh = u * 6.4, F = classF(aboveB(b, H + u * .2, bh), N), e1 = g("cnt"), e2 = g("rest"), sm = R.sm, s0 = id === "quick" ? g("quick") * .001 : e1, tin = v => CL(q.id).t(v), cs = sm ? "g" : "b", co = sm ? "b" : "g"; bubS(sp, "b", b, `${sayC(q.id)}`);
    classS(sp, "c", F, N, v => { const S1 = tin(v) === sm; return { up:S1 ? s0 : e2, c:S1 ? cs : co }; });
    const B = barF(b, 1, { h:2.5, bot:1.7 }), P = sm ? [{ v:R.s / N, c:"g", h:{ n:R.s, d:N }, q:e1 < 1 }, { v:1 - R.s / N, c:"b", h:{ n:N - R.s, d:N }, q:e2 < 1 }] : [{ v:1 - R.s / N, c:"g", h:{ n:N - R.s, d:N }, q:e2 < 1 }, { v:R.s / N, c:"b", h:{ n:R.s, d:N }, q:e1 < 1 }]; if(id === "quick") partB(sp, "br", B, [], {}); else partB(sp, "br", B, P, {}); endsB(sp, "be", B, { words:false }); if(id !== "quick") lab2(sp, "lb", B, nm(q.id), nm(resC(q.id)), 1);
    return sp;
  }
  const fm2 = q => formOf(q) === "f" ? { f:[q.n, q.d] } : { t:cT(q) };
  /* words above the two ends of a bar: the event on the left, everyone else on the right */
  function lab2(sp, key, B, a, z, o){ const u = G.u, w = B.w * .5 - u * .3, fs = Math.min(ft(1), w / txW(a, 1, "ui"), w / txW(z, 1, "ui")), T = { cls:"ui", fix:true, own:true, halo:false, o }; sp.push(txS(key + "a" + a, B.x, B.y - u * .55, a, Object.assign({ a:"start", fs, c:SHC.g[1] }, T)), txS(key + "z" + z, B.x + B.w, B.y - u * .55, z, Object.assign({ a:"end", fs, c:SHC.b[1] }, T))); }
  function make2(sp, k, b, H, L){
    const u = G.u, ar = aboveB(b, H + u * .3, u * .2), c = ar.w > ar.h * 1.05 ? 4 : 3, r = 12 / c, g = u * .55, w = (ar.w - g * (c - 1)) / c, h = Math.min((ar.h - g * (r - 1)) / r, w * .8), y0 = ar.y + (ar.h - r * h - (r - 1) * g) * midY(), C = L.K.map((z, i) => ({ x:ar.x + (i % c) * (w + g), y:y0 + Math.floor(i / c) * (h + g), w, h })); bubS(sp, "b", b, L.end ? "Every pair that makes 1 is gone" : `${TEAM[L.tn]}, which two make 1?`); if(k === S.step && liveOn() && !L.end) G.vw = { C };
    const fs = Math.min(h * .42, w * .27); let s = ""; C.forEach((z, i) => { const o = L.own[i], on = L.on.includes(i), bad = L.last && L.last.includes(i), c1 = o != null ? PBC[TMC[o]] : ["#ffffff", "#64748b"]; s += `<rect x="${f1(z.x + 1.5)}" y="${f1(z.y + 1.5)}" width="${f1(w - 3)}" height="${f1(h - 3)}" rx="${f1(u * .6)}" fill="${on ? "#fef9c3" : c1[0]}" stroke="${on || bad ? "#db2777" : c1[1]}" stroke-width="${on || bad ? 4 : 2}"${o != null ? ` opacity=".45"` : ""}/>${o != null ? oneText(z.x + w - u * .8, z.y + u * 1.25, TMK[o], ft(1), "middle", "ui", PBC[TMC[o]][1], 1, false) : ""}`; }); sp.push(rawS("mk", s, { z:1 })); C.forEach((z, i) => chS(sp, "mc" + i, z.x + w / 2, z.y + h / 2, L.K[i], { fs, o:L.own[i] != null ? .5 : 1 })); return sp;
  }
  /* ================= tab 3: I cut, you choose ================= */
  const L3 = N => ({ a:[{ id:"g:10" }, { id:"m:3" }, { id:"h:1" }], b:[{ id:"pr" }, { id:"h:2" }, { id:"no:m:3" }], c:[{ id:"f:24" }, { id:"r:3" }, { id:N % 2 ? "ev" : "h:1" }] });
  const CT3 = { a:N => ["ev", "od", "m:3", "m:4", "m:5", "h:1", "h:2", "sq", "d2", ...[6, 8, 10, 12, 16, 18, 20].filter(k => k < N - 3).map(k => `g:${k}`), ...[7, 9, 13, 17, 20].filter(k => k < N - 2).map(k => `l:${k}`)], b:() => ["pr", "sq", "ev", "od", "m:3", "m:4", "h:1", "h:2", "no:m:3", "no:pr", "f:24", "f:20", "d2"], c:N => ["f:24", "f:30", "pr", "r:3", "r:4", "h:1", "h:2", "no:f:24", "no:pr", "s:5", "ev", "od", `be:6_${Math.min(N - 3, 19)}`] };
  const mk3 = (l, N, r) => { const P = CT3[l](N).filter(id => { const n = cnC(id, N); return n >= 3 && n <= N - 3; }); return { id:pkR(r, P) }; };
  /* three cuts, no two as fair as each other: the fairest first */
  function fair3(l, N, r, was){ const gap = id => Math.abs(N - 2 * cnC(id, N)), P = shR(r, [...new Set([].concat(...["a", "b", "c"].slice(0, l === "a" ? 1 : l === "b" ? 2 : 3).map(z => CT3[z](N))))].filter(id => id !== was && resC(id) !== was && cnC(id, N) > 1 && cnC(id, N) < N - 1 && !/^no:/.test(id) && (l === "a" || !/^(ev|od|d2|g:|l:)/.test(id)))), o = []; P.forEach(id => { if(o.length < 3 && !o.some(z => Math.abs(gap(z) - gap(id)) < 2)) o.push(id); }); return o.sort((a, b) => gap(a) - gap(b)); }
  function derive3(q){ const { N, id } = q, r = seedR("d3", id, N), n = cnC(id, N), m = N - n; return { q, N, C:CL(id), n, m, eq:n === m, bg:n > m ? "a" : n < m ? "b" : "c", f:fair3(q.l === "own" ? "b" : q.l, N, r, id) }; }
  const spl = (id, N) => { const n = cnC(id, N); return `${n} and ${N - n}`; };
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), { N, C, n, m, eq, bg, f } = R, me = qn1(q.id), hf = cU(1, 2), W = { a:"the people who are in", b:"everyone else", c:"both the same" }, H1 = Math.max(n, m);
    add("pick", "One cuts, one chooses", `The cut is ${me}. The bigger side wins.`, { dur:700, ask:askK("You choose. Which side do you want?", [["The people who are in", ""], ["Everyone else", ""], ["It doesn’t matter: they’re equal", ""]], "abc".indexOf(bg), { hold:true, why:null, words:W }) });
    add("cnt", "Count one side", `Who is in for ${me}?`, { dur:1500, ask:askZ("How many people are in?", [[n, Yes(`${lsT(inC(q.id, N), 14)}.`)], ...slipR(q.id, N).slice(0, 5)]), w:[pL(nm(q.id), n, N, { gate:"cnt" })] });
    add("rest", "The other side", "You don’t have to count the other side.", { dur:700, back:calledBack("pick", W, bg), tipNow:() => told("rest") ? `${eq ? "The two sides are equal." : `${uw(W[bg])}: that’s the bigger side.`}${verdict("pick", W, bg)}` : "You don’t have to count the other side.", tip:`${uw(W.a)}: that’s the bigger side. You said they were both the same. Look again.`, ask:askF("What is the chance of everyone else?", [[cU(m, N), Yes(`${N} − ${n} = ${m}.`)], eq ? null : [cU(n, N), "That’s the chance of the people who are in."], [cU(m + 1, N), `${n} + ${m + 1} = ${N + 1}. That’s one too many.`], [cU(m - 1, N), `${n} + ${m - 1} = ${N - 1}. Somebody is missing.`]]), w:[LINE(`1 − ${cU(n, N)} = ${cU(m, N)}`, { gate:"rest" })] });
    add("why", "Half is what matters", eq ? `Each side is ${cU(n, N)} of the class.` : `The bigger side is ${cU(H1, N)} of the class.`, { dur:500, ask:askD(eq ? "One side is exactly half. What does that tell you about the other side?" : "You counted only one side. How do you know which side is bigger?", eq ? [["It’s half too, so neither is better", Yes("the two sides share 1. If one has half of it, half is left.")], ["Nothing: you have to count it", "You don’t have to. The two sides share the whole class."], ["It has bigger numbers, so it’s better", "Big numbers don’t count for more. Each person counts once."]] : [[`${n > m ? "It’s more than half, so the other side is less" : "It’s less than half, so the other side is more"}`, Yes("the two sides share 1, so they can’t both be more than half.")], ["You can’t: you have to count them both", "You don’t have to. The two sides share the whole class."], ["The bigger side has the bigger numbers", "Big numbers don’t count for more. Each person counts once."]]), w:[SENT("If one side is more than half, the other is less than half.", { gate:"why" })] });
    if(f.length === 3) add("fair", "Now you cut", "The other team chooses, and they’ll take the bigger side.", { dur:700, ask:askD("Which cut is the best one for you?", [[CL(f[0]).lab, Yes(`it makes ${spl(f[0], N)}. That’s the closest to half.`)], ...f.slice(1).map(id => [CL(id).lab, `It makes ${spl(id, N)}. They would take the ${Math.max(cnC(id, N), N - cnC(id, N))}.`])]), w:[SENT("The fairest cut is the best one for the cutter.", { gate:"fair" })] });
    if(q.l !== "a"){ const od = N % 2, h2 = N >> 1; add("half", "As fair as it can be", `There are ${N} people in the class.`, { dur:500, ask:askD("Can a cut ever be exactly fair here?", od ? [["No: one side always has at least 1 more", Yes(`${N} is odd. The best you can do is ${h2} and ${h2 + 1}.`)], ["Yes: cut it into even and odd", `That makes ${h2} and ${h2 + 1}.`], [`Yes: ‘more than ${h2}’`, `That makes ${N - h2} and ${h2}.`]] : [[`Yes: ${h2} and ${h2}`, Yes(`even and odd would do it.`)], ["No: one side is always bigger", `Not always. Even and odd make ${h2} and ${h2}.`], ["Only if you leave somebody out", "Then it isn’t the whole class. Everyone has to be on a side."]]), w:[SENT(od ? `The fairest cut of ${N} is ${h2} and ${h2 + 1}.` : `The fairest cut of ${N} is ${h2} and ${h2}.`, { gate:"half" })] }); }
    add("live", "I cut, you choose", "One team cuts the class. The other team chooses a side.", liveD());
  }
  /* ---------------- the game: I cut, you choose. No luck: each team scores the people on its side ---------------- */
  const K3 = { a:["m", "f", "h", "pr", "sq"], b:["m", "f", "h", "e", "pr", "sq", "s"], c:["m", "f", "h", "e", "pr", "sq", "cu", "s", "r"] };
  const all3 = (l, N) => { const o = [], K = KHI(N); K3[l].forEach(a => { if(KN0[a] == null) o.push(a); else for(let k = a === "m" ? 3 : KLO[a]; k <= K[a]; k++) o.push(`${a}:${k}`); }); return o.filter(id => { const n = cnC(id, N); return n > 0 && n < N; }); };
  const best3 = (l, N, used) => all3(l, N).filter(id => !used.includes(id)).sort((a, b) => Math.abs(N - 2 * cnC(a, N)) - Math.abs(N - 2 * cnC(b, N)))[0];
  const live3 = () => ({ P:{}, pt:[0, 0], rd:1, c:0, ph:0, b:newB("m", { m:4 }), id:null, side:null, used:[], bs:null, msg:"" });
  function live3Card(){
    const L = needLive(), N = S.R.N, T = tmT(L.pt), c = L.c, o = 1 - c; if(L.ph === 0) return `${T}<div class="vHead">Round ${L.rd}</div><div class="key2">${tmN(c)}, cut the class as fairly as you can:</div>${bldH(L.b, K3[S.set.lvl]).replace(/data-act="bn" data-v="-1"/, m => L.b.a === "m" && L.b.k.m <= 3 ? m + " disabled" : m)}${L.msg ? vsay(L.msg, "bad") : ""}<div class="ovBtns">${chip("cut3", 1, `Cut: ${nm(idB(L.b))}`, " go")}</div>`;
    if(L.ph === 1) return `${T}<div class="vHead">The cut is ${qn1(L.id)}.</div><div class="said">${tmN(o)}, which side do you want?</div><div class="ovBtns">${chip("sd3", "in", "In", " go")}${chip("sd3", "else", "Everyone else", " go")}</div>${vsay("You score 1 point for each person on your side.")}`;
    const n = cnC(L.id, N), a = L.side === "in" ? n : N - n, z = N - a; return `${T}${vsay(`${tmN(o)} took ${L.side === "in" ? "the people who are in" : "everyone else"}: ${a} points. ${tmN(c)} gets the other ${z}.`, a > z ? "good" : "")}${vsay(`${a} + ${z} = ${N}. The two sides always share the class.`)}${vsay(L.bs && Math.abs(N - 2 * n) > Math.abs(N - 2 * cnC(L.bs, N)) ? `A fairer cut was ${qn1(L.bs)}: ${spl(L.bs, N)}.` : "Nothing on the list was fairer than that.")}<div class="ovBtns">${chip("nx3", 1, "Next round", " go")}</div>`;
  }
  const ACT3 = {
    bk:(L, v) => { L.msg = ""; bkA(L.b, v); }, bn:(L, v) => { L.msg = ""; bnA(L.b, v); if(L.b.k.m < 3) L.b.k.m = 3; }, bz:() => {}, cut3:L => { if(L.ph) return; const id = idB(L.b), N = S.R.N, n = cnC(id, N); if(!n || n === N){ L.msg = n ? "Everybody is in for that one. Try another." : "Nobody is in for that one. Try another."; return; } if(L.used.includes(id)){ L.msg = "That cut has been used. Find another one."; return; } L.bs = best3(S.set.lvl, N, L.used); L.id = id; L.used.push(id); L.ph = 1; }, sd3:(L, v) => { if(L.ph !== 1) return; const N = S.R.N, n = cnC(L.id, N), a = v === "in" ? n : N - n; L.side = v; L.ph = 2; L.pt[1 - L.c] += a; L.pt[L.c] += N - a; goRun("ct", 0, 1, { one:1700 }); }, nx3:L => { L.ph = 0; L.side = null; L.id = null; L.c = 1 - L.c; L.rd++; }
  };
  const HAND3 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R, N = R.N; if(G.card){ const F = sidesF({ x:6, y:4, w:G.W - 12, h:G.H - 8 }, [R.N >> 1, N - (N >> 1)], { hd:.3, tall:false, max:u * 4 }); F.forEach((f, i) => sp.push(rawS("cb" + i, `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h0)}" rx="8" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>`, { z:0 }))); classS(sp, "c", classF({ x:16, y:8, w:G.W - 32, h:G.H - 16 }, N, u * 4), N, null); return sp; }
    const id = idC(k), b = roomB(k, 1.45), L = needLive(), H = bubH(b), live = id === "live", g = i => got(k, i), run = live && k === S.step ? runOf("ct") : null, cid = live ? L.id : id === "half" ? N % 2 ? "ev" : "ev" : id === "fair" && R.f[0] ? R.f[0] : q.id, e = live ? L.ph === 2 ? run ? clamp(run.t / run.len, 0, 1) : 1 : 0 : id === "half" ? g("half") : id === "fair" ? g("fair") : g("cnt");
    const bh = u * 6.2, ar = aboveB(b, H + u * .3, bh), n = cid ? cnC(cid, N) : 0, F0 = classF(ar, N), tin = v => cid && CL(cid).t(v), I = toN(N).filter(tin), O2 = toN(N).filter(v => !tin(v)), F = sidesF(ar, [n, N - n], {}), tm = live && L.ph === 2 ? [L.side === "in" ? 1 - L.c : L.c, L.side === "in" ? L.c : 1 - L.c] : null, ct = tm ? tm.map(t => TMC[t]) : ["g", "b"];
    bubS(sp, "b", b, live ? L.ph === 0 ? `${TEAM[L.c]}, how will you cut the class?` : L.ph === 1 ? sayC(L.id) : `${uw(nm(L.id))}: ${n} in, and ${N - n} not` : id === "half" ? `${N} people. How fair can it be?` : id === "fair" ? e > .5 ? sayC(cid) : "How will you cut the class?" : sayC(q.id));
    if(e > 0){ F.forEach((f, i) => { const c = KC[ct[i]], w = tm ? `${TEAM[tm[i]]}: ${i ? N - n : n}` : `${i ? "Everyone else" : "In"}: ${i ? N - n : n}`, hide = !live && id === "cnt" && i || !live && id === "rest" && i && g("rest") < .5, t = hide ? i ? "Everyone else" : "In" : w, fs = Math.min(ft(1.15), (f.w - u) / txW(t, 1, "ui")); sp.push(rawS("sd" + i, `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(sideH(ar, F, i))}" rx="${f1(u * .6)}" fill="${mixC("#ffffff", c[0], .22)}" stroke="${c[1]}" stroke-width="2.4"/>`, { z:0, o:ease(seg(e, 0, .5)) }), txS("sh" + i + t, f.x + f.w / 2, f.y + u * 1.5, t, { cls:"ui", fs, c:c[1], fix:true, own:true, halo:false, o:ease(seg(e, .5, 1)) })); }); }
    kidsS(sp, "c", toN(N).map((v, i) => { const [x, y] = F0.at(i); if(e <= 0) return { x, y, h:F0.h, v, up:0 }; const a = tin(v), j = a ? I.indexOf(v) : O2.indexOf(v), f = F[a ? 0 : 1], t = late(e, i, N, .4), z = f.at(j), w = walk({ x, y, h:F0.h }, { x:z[0], y:z[1], h:f.h }, t); return { x:w.x, y:w.y, h:w.h, v, up:t, c:ct[a ? 0 : 1] }; }));
    const B = barF(b, 1, { h:2.5, bot:1.7 }), sh = e >= 1, hid = !live && (id === "cnt" || id === "rest" && g("rest") < .5); partB(sp, "br", B, sh ? [{ v:n / N, c:tm ? TMC[tm[0]] : "g", h:{ n, d:N } }, { v:1 - n / N, c:tm ? TMC[tm[1]] : "b", h:{ n:N - n, d:N }, q:hid }] : [], {}); endsB(sp, "be", B, { words:false }); const xh = B.X(.5), hh = S.set.form === "p" ? "50%" : S.set.form === "d" ? "0.5" : "½"; sp.push(rawS("hf", `<path d="M${f1(xh)} ${f1(B.y - u * .75)}V${f1(B.y + B.h + u * .4)}" stroke="#0f172a" stroke-width="2.4" stroke-dasharray="6 4"/>`, { z:2 }), txS("ht", xh, B.y + B.h + u * 1.35, hh, { fs:ft(1.02), c:COL.line, fix:true, own:true, halo:false })); if(cid && !(live && L.ph === 0) && !(id === "fair" && e < .5) && !(id === "half" && e < .5)) lab3(sp, "lb", B, nm(cid), tm ? tm.map(t => PBC[TMC[t]][1]) : null); return sp;
  }
  const sideH = (ar, F, i) => F[i].x === F[1 - i].x ? F[i].h0 : ar.h;
  function lab3(sp, key, B, a, C){ const u = G.u, w = B.w * .47, fs = Math.min(ft(1), w / txW(a, 1, "ui")), T = { cls:"ui", fix:true, own:true, halo:false }; sp.push(txS(key + a, B.x, B.y - u * .55, a, Object.assign({ a:"start", fs, c:C ? C[0] : SHC.g[1] }, T)), txS(key + "z", B.x + B.w, B.y - u * .55, "everyone else", Object.assign({ a:"end", fs:Math.min(ft(1), w / txW("everyone else", 1, "ui")), c:C ? C[1] : SHC.b[1] }, T))); }
  /* ================= tab 4: one event, five pictures ================= */
  const DY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], WD = ["KOALA", "WOMBAT", "BANANA", "ECHIDNA", "WARATAH", "PLATEAU", "SANDPIT", "LORIKEET"], VW = "AEIOU";
  /* what is done: do4 in words, and what could happen. An event is a rule with a name, and a name for everything else */
  const X4 = {
    die:{ nm:"Roll a die", L:toN(6), ev:[["more than 4", v => v > 4, "4 or less"], ["a 6", v => v === 6, "not a 6"], ["less than 6", v => v < 6, "not less than 6"], ["a multiple of 3", v => v % 3 === 0, "not a multiple of 3"], ["at least 3", v => v >= 3, "less than 3"], ["a factor of 6", v => 6 % v === 0, "not a factor of 6"]] },
    days:{ nm:"Choose a day of the week", L:DY, ev:[["at the weekend", v => /^S/.test(v), "not at the weekend"], ["starts with T", v => /^T/.test(v), "doesn’t start with T"], ["a school day", v => !/^S/.test(v), "not a school day"], ["starts with M", v => /^M/.test(v), "doesn’t start with M"]] }
  };
  const nm4 = x => x[0] === "n" ? `Choose a card from 1 to ${x.slice(1)}` : x[0] === "w" ? `Choose a letter tile from ${x.slice(2)}` : x === "own" ? "Your own" : X4[x].nm, out4 = q => q.O ? q.O : q.x[0] === "n" ? toN(+q.x.slice(1)) : q.x[0] === "w" ? q.x.slice(2).split("") : X4[q.x].L;
  const ev4 = q => { if(q.O) return { on:q.on, lab:q.nm, nlab:`not ${q.nm}` }; const L = out4(q); if(q.x[0] === "n"){ const c = CL(q.e); return { on:L.map(v => c.t(v)), lab:low(c.lab), nlab:low(CL(resC(q.e)).lab) }; } if(q.x[0] === "w") return q.e === "v" ? { on:L.map(v => VW.includes(v)), lab:"a vowel", nlab:"a consonant" } : q.e === "c" ? { on:L.map(v => !VW.includes(v)), lab:"a consonant", nlab:"a vowel" } : { on:L.map(v => v === q.e), lab:`the letter ${q.e}`, nlab:`not the letter ${q.e}` }; const z = X4[q.x].ev[q.e]; return { on:L.map(z[1]), lab:z[0], nlab:z[2] }; };
  const L4 = { a:[{ x:"die", e:0 }, { x:"n8", e:"m:3" }, { x:"n10", e:"l:8" }], b:[{ x:"w:KOALA", e:"A" }, { x:"n10", e:"m:3" }, { x:"days", e:1 }], c:[{ x:"n12", e:"pr" }, { x:"n12", e:"no:m:5" }, { x:"w:ECHIDNA", e:"v" }] };
  function mk4(l, r){ for(let i = 0; i < 300; i++){ const k = r(), x = { a:k < .45 ? "die" : k < .75 ? "n8" : "n10", b:k < .25 ? "days" : k < .6 ? `w:${pkR(r, WD)}` : pkR(r, ["n8", "n10", "n12"]), c:k < .3 ? `w:${pkR(r, WD)}` : pkR(r, ["n12", "n12", "n10"]) }[l], K = x[0] === "n" ? +x.slice(1) : 0; let e = 0; if(x === "die") e = Math.floor(r() * X4.die.ev.length); else if(x === "days") e = Math.floor(r() * X4.days.ev.length); else if(x[0] === "w") e = l === "b" && r() < .5 ? pkR(r, x.slice(2).split("")) : pkR(r, ["v", "c"]); else e = pkR(r, { a:[`g:${2 + Math.floor(r() * (K - 4))}`, `l:${3 + Math.floor(r() * (K - 4))}`, "ev", "od", "m:3"], b:["pr", "m:3", `f:${K}`, "sq", `al:${3 + Math.floor(r() * (K - 5))}`, `am:${3 + Math.floor(r() * (K - 5))}`, "no:m:3"], c:["f:12", "pr", "no:pr", "no:f:12", "no:sq", "no:m:5", `be:3_${K - 3}`, `ou:4_${K - 3}`, "m:5"] }[l]); const q = { x, e }, E = ev4(q), n = E.on.filter(Boolean).length; if(n > 0 && n < E.on.length && n * 2 !== E.on.length) return q; } return { x:"die", e:0 }; }
  /* the last question: a circle in a box with only two numbers on it */
  const G4 = [{ t:"A class of # people", a:"plays sport", b:"doesn’t play sport" }, { t:"A bag of # counters", a:"red", b:"not red" }, { t:"A shelf of # books", a:"has pictures", b:"has no pictures" }, { t:"A car park with # cars", a:"white", b:"not white" }];
  function gap4(l, r){ const c = pkR(r, G4), T = pkR(r, l === "a" ? [10, 20] : l === "b" ? [20, 25, 30, 40] : [25, 40, 50, 60]), n = 2 + Math.floor(r() * (T - 4)); return 2 * n === T || gcd(n, T) === T ? gap4(l, r) : { c, T, n, out:l === "a" ? 1 : 0 }; }
  function derive4(q){ const r = seedR("d4", q.x, q.e, q.O || "", q.on || ""), L = out4(q), E = ev4(q), k = E.on.filter(Boolean).length; return { q, L, E, X:Object.assign({ L }, E), D:L.length, k, m:L.length - k, nm:q.O ? "Your own" : nm4(q.x), gp:gap4(q.l === "own" ? "b" : q.l, r), l:q.l === "own" ? "b" : q.l }; }
  const degZ = z => Object.assign(z, { opts:z.opts.map(([i, t]) => [i, t + "°"]) });
  const wL = L => L.length <= 6 ? listAnd(L) : lsT(L, 6);
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { L, E, D, k, m, nm:t, gp, l } = R, e = `‘${E.lab}’`, on = L.filter((v, i) => E.on[i]), off = L.filter((v, i) => !E.on[i]);
    add("ev", "A list", `${t}. The event is ${e}.`, { dur:700, side:ev4Card, sideKey:"ev", hands:true, w:[LINE(() => S.step > IDX.ev || (() => { const z = S.live && S.live.key === qKey ? S.live : null; return z && z.P.ev && z.P.ev.ok; })() ? `P(${E.lab}) = ${cE(k, D)}` : "", { live:true })] });
    add("bar", "A bar", "Put the outcomes in a row. The event goes first.", { dur:1400, ask:askF("What is the chance of the complement?", [[cU(m, D), Yes(`${m} of the ${D} outcomes ${m === 1 ? "isn’t" : "aren’t"} in the event.`)], [cU(k, D), "That’s the chance of the event."], [cH(rat(Math.min(k, m), Math.max(k, m))), `That compares ${Math.min(k, m)} with ${Math.max(k, m)}. Compare it with all ${D}.`], [cU(m > 1 ? m - 1 : m + 1, D), "Count them again."]]), w:[LINE(`P(${E.nlab}) = ${ONE()} − ${cU(k, D)} = ${cU(m, D)}`, { gate:"bar" })] });
    const deg = 360 / D; if(l === "c" && isInt(deg)) add("whl", "A wheel", "Roll the bar up into a wheel.", { dur:1500, ask:degZ(askZ("What is the angle at the middle for the complement?", [[deg * m, Yes(`each part is ${deg}°, and ${m} × ${deg}° = ${deg * m}°.`)], [deg * k, "That’s the angle for the event."], [m * 10, `Each part is 360° ÷ ${D} = ${deg}°.`], [180, "Only if it were half the wheel."]])), w:[SENT("The event and its complement fill the whole wheel.", { gate:"whl" })] });
    else add("whl", "A wheel", "Roll the bar up into a wheel.", { dur:1500, ask:askD("Where is the complement on the wheel?", [["All the rest of the wheel", Yes("it’s every part that isn’t in the event.")], ["Only the part opposite the event", "The complement isn’t what’s opposite. It’s everything that isn’t in the event."], ["A part the same size as the event", "Only if the event were half the wheel."]]), w:[SENT("The event and its complement fill the whole wheel.", { gate:"whl" })] });
    add("cir", "A circle in a box", "The box is everything that could happen. The circle is the event.", { dur:1500, ask:askD(`${off[0]} is in the box, but outside the circle. What does that tell us?`, [["It’s in the complement", Yes(`${off[0]} could happen, but it isn’t in the event.`)], ["It can’t happen", "Everything in the box could happen."], ["It’s in the event", `The event is inside the circle: ${wL(on)}.`]]), w:[SENT("In the circle: the event. Outside it: the complement.", { gate:"cir" })] });
    add("tab", "A table", "Count each group, and write its chance.", { dur:1500, ask:askD("What goes at the bottom of the chance column?", [[ONE(), Yes("the event and its complement share one whole.")], [String(D), `That’s how many outcomes there are. The chances share ${ONE()}.`], [cU(Math.max(k, m), D), `That’s only the chance of ‘${k > m ? E.lab : E.nlab}’.`]]), w:[LINE(`${cU(k, D)} + ${cU(m, D)} = ${ONE()}`, { gate:"tab", ans:true })] });
    const o = gp.T - gp.n, c = gp.c; add("gap", "Now read one", gp.out ? `${c.t.replace("#", gp.T)}. The circle is ‘${c.a}’.` : `${c.t.replace("#", gp.T)}. The circle is ‘${c.a}’. Only one number is filled in.`, { dur:900, ask:askF(`What is the chance of ‘${c.b}’?`, [[cU(o, gp.T), Yes(gp.out ? `${o} of the ${gp.T} are outside the circle.` : `${gp.T} − ${gp.n} = ${o} are outside the circle.`)], [cU(gp.n, gp.T), `That’s the chance of ‘${c.a}’.`], gp.out ? [cH(rat(Math.min(gp.n, o), Math.max(gp.n, o))), `Compare with everything in the box: ${gp.T}.`] : [cU(gp.T, gp.T + gp.n), `${gp.T} is the whole box, and the ${gp.n} are part of it.`], [cU(o + 1, gp.T), `Check it: ${gp.n} + ${o + 1} = ${gp.T + 1}.`]]), w:[LINE(`P(${c.b}) = ${cU(o, gp.T)}`, { gate:"gap" })] });
    add("live", "One is lying", "Five pictures of the same event. One of them is wrong. Find it.", liveD());
  }
  const ev4L = L => sw(L, "ev", { on:[] });
  function ev4Card(){ const L = needLive(), P = ev4L(L), R = S.R, n = P.on.length; if(P.ok) return `<div class="vHead">The event</div>${vsay(P.msg, "good")}<div class="ovBtns">${chip("re4", 1, "Start again")}</div>`; return `<div class="vHead">Which are in the event?</div>${vsay(P.msg || "Press every one that is in it.", P.msg ? "bad" : "")}<div class="ovBtns">${chip("ck4", 1, "Check", n ? " go" : "", !n)}${chip("sh4", 1, "Show me")}</div>`; }
  const word4 = i => { const R = S.R; return R.q.x && R.q.x[0] === "n" ? (z => z.t(R.L[i]) ? z.y(R.L[i]) : z.n(R.L[i]))(CL(R.q.e)) : `The event is ‘${R.E.lab}’`; };
  const chk4 = L => { const P = ev4L(L), R = S.R, E = R.E.on, x = P.on.find(i => !E[i]), y = E.findIndex((v, i) => v && !P.on.includes(i)); if(x == null && y < 0){ P.ok = 1; P.msg = `Yes: ${R.k} of the ${R.D} outcomes. The other ${R.m === 1 ? "one is" : `${R.m} are`} the complement.`; return; } P.tries++; P.msg = x != null ? `Look at ${R.L[x]}. ${uw(word4(x))}.` : P.tries > 1 ? `Look at ${R.L[y]} too. ${uw(word4(y))}.` : "Those are right, but there’s more."; };
  /* ---------------- the game: one is lying ---------------- */
  const P5 = ["ls", "tab", "bar", "whl", "cir"];
  function new5(l, r){ for(let t = 0; t < 200; t++){ const z = Object.assign({ tab:4, l }, mk4(l, r)), E = ev4(z), L = out4(z), D = L.length, k = E.on.filter(Boolean).length; if(new Set(L).size < D && l === "a") continue; const ty = pkR(r, l === "a" ? ["size", "swap"] : l === "b" ? ["size", "size", "swap"] : ["size", "who", "swap"]); if(ty === "swap" && Math.abs(D - 2 * k) < 1) continue; const p = ty === "who" ? pkR(r, ["ls", "cir"]) : pkR(r, P5), i = L.map((v, j) => j), yes = i.filter(j => E.on[j]), no = i.filter(j => !E.on[j]), F = E.on.slice(); if(ty === "size"){ const up = k + 1 < D && (k < 2 || r() < .5); if(!up && k < 2) continue; F[up ? pkR(r, no) : pkR(r, yes)] = up; } else if(ty === "swap") F.forEach((v, j) => { F[j] = !v; }); else { const a = pkR(r, yes), c = pkR(r, no); if(L[a] === L[c]) continue; F[a] = false; F[c] = true; } return { z, L, E, F, ty, p, ord:shR(r, P5), pick:null, ph:0 }; } return null; }
  const live4 = () => Object.assign({ P:{}, pt:[0, 0], rd:1, tn:0 }, new5(S.set.lvl, seedR("o5", S.set.lvl)));
  function why5(L){ const n = L.F.filter(Boolean).length, k = L.E.on.filter(Boolean).length, D = L.L.length, j = L.F.findIndex((v, i) => v !== L.E.on[i]); return L.ty === "swap" ? `It shows ‘${L.E.nlab}’ in green. That’s the complement.` : L.ty === "size" ? L.p === "ls" || L.p === "cir" ? `${L.L[j]} is ${L.F[j] ? "in green, but it isn’t in the event" : "in blue, but it’s in the event"}.` : `It shows ${n} of ${D}. The event has ${k}.` : `It has the right number, but not the right ones: ${L.L.filter((v, i) => L.F[i] && !L.E.on[i])[0]} isn’t in the event.`; }
  function live4Card(){ const L = needLive(), T = tmT(L.pt), i = L.tn; if(!L.ph) return `${T}<div class="vHead">Round ${L.rd}</div><div class="said">${tmN(i)}: which picture is lying?</div>${vsay(`The event is ‘${L.E.lab}’. Green is the event, and blue is everything else.`)}<div class="ovBtns">${L.ord.map((p, j) => chip("pk4", j, String(j + 1), " go")).join("")}</div>`; const good = L.ord[L.pick] === L.p; return `${T}${vsay(`${good ? "Yes" : "No"}: it’s ${PKN[L.p]}, number ${L.ord.indexOf(L.p) + 1}. ${tmN(good ? i : 1 - i)} gets the point.`, good ? "good" : "bad")}${vsay(why5(L))}<div class="ovBtns">${chip("nx4", 1, "Next five", " go")}</div>`; }
  const pick5 = (L, j) => { if(L.ph) return; L.pick = +j; L.ph = 1; L.pt[L.ord[L.pick] === L.p ? L.tn : 1 - L.tn]++; goRun("lie", 0, 1, { one:900 }); };
  const ACT4 = { ck4:L => chk4(L), re4:L => { L.P.ev = null; ev4L(L); }, sh4:L => { const P = ev4L(L), R = S.R; P.on = R.L.map((v, i) => i).filter(i => R.E.on[i]); P.ok = 1; P.msg = `${R.k} of the ${R.D} outcomes. The other ${R.m === 1 ? "one is" : `${R.m} are`} the complement.`; }, pk4:(L, v) => pick5(L, v), nx4:L => { Object.assign(L, new5(S.set.lvl, Math.random)); L.tn = 1 - L.tn; L.rd++; } };
  const HAND4 = { at:p => { const V = G.vw; if(!V) return null; if(V.T){ const i = V.T.findIndex(t => Math.abs(p[0] - t.x) <= t.s * .58 && Math.abs(p[1] - t.y) <= t.s * .58); return i < 0 ? null : { i }; } if(V.C){ const j = V.C.findIndex(r => inR(r, p, 1)); return j < 0 ? null : { j }; } return null; }, down:(z, L) => { if(z.j != null){ pick5(L, z.j); return false; } const P = ev4L(L); if(P.ok) return false; P.msg = ""; P.on = P.on.includes(z.i) ? P.on.filter(i => i !== z.i) : P.on.concat(z.i); return false; }, move:() => {}, up:() => {} };
  const ORD4 = ["ev", "bar", "whl", "cir", "tab"], KD4 = { ev:"ls", bar:"bar", whl:"whl", cir:"cir", tab:"tab" };
  function scene4(k){
    const sp = [], u = G.u, q = S.q, R = S.R, X = R.X, D = R.D; if(G.card){ const F = picF("ls", { x:6, y:4, w:G.W - 12, h:G.H - 8 }, X, { max:u * 4.6 }); tokS(sp, "t", X.L.map((v, i) => Object.assign({ v, c:"w", s:F.s }, F.at(i)))); return sp; }
    const id = idC(k), b = roomB(k, id === "live" ? 1.5 : 1.35), L = needLive(), H = bubH(b), g = i => got(k, i);
    if(id === "live") return five4(sp, k, b, H, L);
    if(id === "gap"){ const z = R.gp, v = g("gap"), o = z.T - z.n; bubS(sp, "b", b, z.c.t.replace("#", z.T)); const ar = aboveB(b, H + u * .4, u * .2), hh = Math.min(ar.h, ar.w * .8), bx = { x:ar.x, y:ar.y + (ar.h - hh) * midY(), w:ar.w, h:hh }, X2 = { L:[1, 2], on:[true, false], lab:z.c.a, nlab:z.c.b }, F = picF("cir", bx, X2, {}), fs = Math.min(F.r * .62, u * 3.4); picS(sp, "gc", F, X2, { nl:v < .5 && !z.out ? true : true }); const T = { fix:true, own:true, halo:false, z:3 }; sp.push(txS("g0", F.cx, F.cy + fs * .42, String(z.n), Object.assign({ fs, c:SHC.g[1] }, T))); const ox = F.out.x + F.out.w / 2, oy = F.out.y + F.lb + (F.out.h - F.lb) / 2 + fs * .3; if(z.out || v >= .5) sp.push(txS("g1", ox, oy, String(o), Object.assign({ fs, c:SHC.b[1] }, T))); else sp.push(txS("gq", ox, oy, "?", Object.assign({ fs:fs * 1.1, c:"#be185d" }, T))); return sp; }
    /* the picture for this step, coming from the one before it. The strip at the bottom keeps the ones that are done */
    const i0 = ORD4.indexOf(id), sh = u * (b.w < u * 27 ? 5.6 : 6.6), ar = aboveB(b, H + u * .5, sh + u * .9), hc = Math.min(ar.h, ar.w * .72), A = { x:ar.x, y:ar.y + (ar.h - hc) * midY(), w:ar.w, h:hc }, t = i0 === 0 ? 1 : k === S.step ? ease(seg(G.e, .05, .95)) : 1, PF = kd => picF(kd, A, X, kd === "whl" ? { B:picF("bar", A, X).B } : {}), F1 = PF(KD4[id]), F0 = i0 > 0 ? PF(KD4[ORD4[i0 - 1]]) : null, P = L.P.ev, done = i0 > 0 || k < S.step || !!(P && P.ok), hid = { bar:g("bar") < .5, tab:g("tab") }; bubS(sp, "b", b, `${R.nm}: ${X.lab}`);
    if(i0 === 0){ sp.push(rawS("lf", `<rect x="${f1(A.x)}" y="${f1(A.y)}" width="${f1(A.w)}" height="${f1(A.h)}" rx="${f1(u * .6)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>`, { z:0 })); const T = X.L.map((v, i) => Object.assign({ v, s:F1.s, c:done ? X.on[i] ? "g" : "b" : P && P.on.includes(i) ? "g" : "w" }, F1.at(i))); tokS(sp, "t", T); if(k === S.step && liveOn() && !done) G.vw = { T }; return strip4(sp, b, sh, i0, X, done); }
    const roll = id === "whl"; if(t < 1 && !roll) picS(sp, "p" + KD4[ORD4[i0 - 1]], F0, X, { o:1 - seg(t, 0, .4), nums:true, tot:1 }); const op = roll ? 1 : seg(t, .55, 1); let W = null;
    if(roll){ W = wheelS(sp, "pwhl", F1.W, packO(X).map(i => ({ v:1 / D, c:X.on[i] ? "g" : "b" })), 1 - t, { nums:false }); }
    else picS(sp, "p" + KD4[id], F1, X, { o:op, nums:true, tot:id === "tab" ? hid.tab >= .5 ? 1 : 0 : 1, ask:true, hide:z => id === "bar" && hid.bar && z });
    const od = packB(X.on), T = X.L.map((v, i) => { let p, s; if(roll){ const f = (od[i] + .5) / D, z = W.at(f, lerp(F1.W.r * .7 - (F1.W.r - F1.W.th / 2), 0, 1 - t)); p = { x:z[0], y:z[1] }; s = lerp(F0.s, F1.s, t); } else { const a = F0.at(i), c = F1.at(i); p = { x:lerp(a.x, c.x, t), y:lerp(a.y, c.y, t) }; s = lerp(F0.s, F1.s, t); } return Object.assign({ v, s, m:id === "tab" || roll ? t : id === "cir" ? 1 - t : 0, c:X.on[i] ? "g" : "b" }, p); }); tokS(sp, "t", T);
    if(roll && t >= 1 && F1.W.x - F1.W.r - b.x > u * 5) sideL(sp, F1.W, b, X, R, g("whl") < .5); return strip4(sp, b, sh, i0, X, t >= 1 && got(k, id) >= 1);
  }
  const packO = X => { const od = packB(X.on); return X.on.map((v, i) => i).sort((a, c) => od[a] - od[c]); };
  /* the two names beside the wheel, where there is room */
  function sideL(sp, W, b, X, R, hd){ const u = G.u, w = W.x - W.r - b.x - u * .8; [[X.nlab, "b", R.m, b.x + b.w - w / 2 - u * .1], [X.lab, "g", R.k, b.x + w / 2 + u * .1]].forEach(([t, c, n, x], i) => { const f = fitW(t, w, ft(1.1)); if(f.fs < ft(.9)) return; if(hd && c === "b"){ sp.push(txS("wq", x, W.y + u * .8, "?", { fs:ft(2), c:"#be185d", fix:true, own:true, halo:false })); return; } sp.push(rawS("wl" + i, linesS(f, x, W.y - u * .8, SHC[c][1]), { z:2 })); chS(sp, "wc" + i, x, W.y + u * 1.4, { n, d:R.D }, { fs:ft(1.15), c:SHC[c][1] }); }); }
  /* the five pictures so far, small, along the bottom */
  function strip4(sp, b, h, i0, X, dn){ const u = G.u, g = u * .4, w = Math.min((b.w - 4 * g) / 5, u * 8), x0 = b.x + (b.w - 5 * w - 4 * g) / 2, y = b.y + b.h - h, lb = u * 1.35, nm2 = ["list", "bar", "wheel", "circle", "table"]; ORD4.forEach((id, i) => { const x = x0 + i * (w + g), now = i === i0, on = i < i0 || now && dn; sp.push(rawS("st" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h - lb)}" rx="${f1(u * .4)}" fill="${now ? "#fef9c3" : "#fff"}" stroke="${now ? "#ca8a04" : "#cbd5e1"}" stroke-width="${now ? 2.4 : 1.5}"${i > i0 ? ` stroke-dasharray="5 4"` : ""}/>`, { z:0 }), txS("sn" + i, x + w / 2, b.y + b.h - u * .2, nm2[i], { cls:"ui", fs:Math.min(ft(.88), w / txW("circle", 1, "ui")), c:now ? "#854d0e" : COL.muted, fix:true, own:true, halo:false })); if(on) mini4(sp, "sm" + i, KD4[id], { x:x + u * .3, y:y + u * .3, w:w - u * .6, h:h - lb - u * .6 }, X, {}); }); return sp; }
  /* one small picture. o.big: with the outcomes and the numbers on it, for the game */
  function mini4(sp, key, kd, r, X, o){ const F = picF(kd, r, X, { mini:true, max:G.u * (o.big ? 2.6 : 1.4), k:.93 }); picS(sp, key, F, X, { mini:true, labs:false, nums:!!o.big && kd === "tab", cnt:!!o.big }); if(kd === "ls" || kd === "cir") tokS(sp, key + "t", X.L.map((v, i) => Object.assign({ v:/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/.test(v) ? v.slice(0, 2) : v, s:F.s, m:/^[MTWFS]/.test(v) && String(v).length > 2 ? .3 : 1, nt:!o.big, c:X.on[i] ? "g" : "b" }, F.at(i)))); return F; }
  function five4(sp, k, b, H, L){
    const u = G.u, ar = aboveB(b, H + u * .3, u * .2), C = fiveF(ar), run = k === S.step ? runOf("lie") : null, t = L.ph ? run ? clamp(run.t / run.len, 0, 1) : 1 : 0; bubS(sp, "b", b, `${nm4(L.z.x)}: ${L.E.lab}`); if(k === S.step && liveOn() && !L.ph) G.vw = { C };
    C.forEach((r, j) => { const kd = L.ord[j], lie = kd === L.p, X = { L:L.L, on:lie ? L.F : L.E.on, lab:L.E.lab, nlab:L.E.nlab }, m = L.ph && t > .3, c = m ? lie ? "#dc2626" : "#16a34a" : "#94a3b8", nh = u * 1.7; sp.push(rawS("fv" + j, `<rect x="${f1(r.x + 1.5)}" y="${f1(r.y + 1.5)}" width="${f1(r.w - 3)}" height="${f1(r.h - 3)}" rx="${f1(u * .6)}" fill="${m && lie ? "#fef2f2" : "#fff"}" stroke="${c}" stroke-width="${m && lie ? 4.4 : 2}"/><circle cx="${f1(r.x + u * 1.15)}" cy="${f1(r.y + u * 1.1)}" r="${f1(u * .78)}" fill="${m && lie ? "#dc2626" : "#334155"}"/>${oneText(r.x + u * 1.15, r.y + u * 1.1 + ft(.95) * .36, String(j + 1), ft(.95), "middle", "ui", "#fff", 1, false)}`, { z:0 })); if(m) sp.push(txS("fw" + j, r.x + r.w / 2 + u * .6, r.y + u * 1.45, lie ? "lying" : "true", { cls:"ui", fs:ft(1), c, fix:true, own:true, halo:false })); mini4(sp, "fm" + j, kd, { x:r.x + u * .45, y:r.y + nh + u * .3, w:r.w - u * .9, h:r.h - nh - u * .75 }, X, { big:true }); }); return sp;
  }

  /* ---------------- the four tabs, side by side ---------------- */
  const REVEAL = ["who", "add", "so", "mend", "opp", "quick", "cnt", "rest", "num", "trap", "back", "why", "fair", "half", "ev", "bar", "whl", "cir", "tab", "gap"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  const okQ = q => ({ ok:q.own ? true : q.tab === 1 ? ok1(q) : q.tab === 2 ? ok2(q) : q.tab === 3 ? cnC(q.id, q.N) > 1 && cnC(q.id, q.N) < q.N - 1 : true });
  const listOf = (t, l) => { const N = clN(); return ({ 1:L1, 2:L2, 3:L3 }[t] ? ({ 1:L1, 2:L2, 3:L3 }[t])(N)[l] : L4[l]).map(o => () => Object.assign({ tab:t, l, N }, t === 1 ? { A:o[0], B:o[1] } : JSON.parse(JSON.stringify(o)))); };
  const gen0 = (t, l, r) => t === 1 ? mk1(l, clN(), r) : t === 2 ? mk2(l, clN(), r) : t === 3 ? mk3(l, clN(), r) : mk4(l, r);
  function makeQ(t, set){ return Object.assign({ tab:t, l:set.lvl, N:clN() }, gen0(t, set.lvl, Math.random)); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  function qSig(q){ return JSON.stringify([q.tab, q.l, q.N, q.A, q.B, q.id, q.v, q.x, q.e, q.O, q.on, q.nm]); }

  /* ---------------- the question card ---------------- */
  const CP = {
    1:(q, R) => ({ t:"Everyone else", s:`A class of ${q.N}`, ic:"two", slot:`Star calls <b class="tm0">${nm(q.A)}</b>.<br>Moon calls <b class="tm1">${nm(q.B)}</b>.<br>Is everyone in for one of them, and only one?`, note:`Everyone holds a number from 1 to ${q.N}.`, H:q.N > 24 ? 190 : 160, R }),
    2:(q, R) => ({ t:"Count the rest", s:`A class of ${q.N}`, ic:"rst", slot:`The call: <b>${nm(q.id)}</b>.<br>What is the quickest way to find the chance?`, note:`Everyone holds a number from 1 to ${q.N}.`, H:q.N > 24 ? 190 : 160, R }),
    3:(q, R) => ({ t:"I cut, you choose", s:`A class of ${q.N}`, ic:"cut", slot:`The cut: <b>${nm(q.id)}</b>.<br>You choose: the people who are in, or everyone else?`, note:`Everyone holds a number from 1 to ${q.N}.`, H:q.N > 24 ? 190 : 160, R }),
    4:(q, R) => ({ t:"One event, five pictures", s:R.nm, ic:"five", slot:`The event: <b>${R.E.lab}</b>.<br>A list, a bar, a wheel, a circle and a table can all show it.`, note:"", H:R.D > 8 ? 130 : 90 })
  };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`, clsH = () => `<span class="lvlRow">People in your class <span class="clsS" role="group" aria-label="People in your class"><button type="button" data-cls="-1" aria-label="one fewer"${clN() <= NLO ? " disabled" : ""}>−</button><b>${clN()}</b><button type="button" data-cls="1" aria-label="one more"${clN() >= NHI ? " disabled" : ""}>+</button></span></span>`;
  function cardParts(){ const o = CP[S.q.tab](S.q, S.R); return { t:o.t, s:o.s, slot:o.slot, fig:cardFig(o.W || 520, o.H || 160, 16), note:`${o.note ? o.note + "<br>" : ""}${lvlH()}${S.q.tab === 4 ? "" : clsH()}`, ic:IC[o.ic] }; }
  const setSel = (id, v, foc) => { const el = $(id); el.value = String(v); el.dispatchEvent(new Event("change")); const n = document.querySelector(foc); if(n && !n.disabled) n.focus({ preventScroll:true }); };
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"), c = e.target.closest("[data-cls]"); if(b) setSel("lvlSel", b.dataset.lvl, `[data-lvl="${b.dataset.lvl}"]`); if(c && !c.disabled) setSel("clsSel", clamp(clN() + +c.dataset.cls, NLO, NHI), `[data-cls="${c.dataset.cls}"]`); });

  /* ---------------- buttons and hands ---------------- */
  function onAct(act, v){ if(!atRest()) return; topSig = ""; const f = ACT[S.q.tab][act]; if(!f) return; if(!(S.run && S.run.rv)) stopRun(); f(needLive(), v); workFit = ""; REST.clear(); draw(); }
  const HANDS = p => { const h = HAND[S.q.tab]; return h && liveOn() ? h.at(p) : null; };
  function handDown(p){ const z = HANDS(p); if(z == null) return false; stopRun(); if(HAND[S.q.tab].down(z, needLive())){ S.drag = z; return true; } topSig = ""; workFit = ""; REST.clear(); draw(); return false; }
  function handMove(p){ const D = S.drag; if(D){ HAND[S.q.tab].move(p, D, needLive()); REST.clear(); } }
  function handUp(){ const D = S.drag; if(!D) return; HAND[S.q.tab].up(D); S.drag = null; workFit = ""; topSig = ""; REST.clear(); }
  function handOver(p){ const z = HANDS(p); return z == null ? "" : z.drag ? "grab" : "pointer"; }
  function dynText(){ return null; }

  /* ---------------- your own: two calls, a call and a chance, a cut, or your own outcomes ---------------- */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CF2(){ return CF2; },
      get CL(){ return CL; },
      get CLC(){ return CLC; },
      get CLD(){ return CLD; },
      get CLF(){ return CLF; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CT3(){ return CT3; },
      get CX2(){ return CX2; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DY(){ return DY; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get G4(){ return G4; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
      get HAND2(){ return HAND2; },
      get HAND3(){ return HAND3; },
      get HAND4(){ return HAND4; },
      get HANDS(){ return HANDS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get K1(){ return K1; },
      get K3(){ return K3; },
      get KC(){ return KC; },
      get KD4(){ return KD4; },
      get KEPT(){ return KEPT; },
      get KHI(){ return KHI; },
      get KLO(){ return KLO; },
      get KN0(){ return KN0; },
      get KNA(){ return KNA; },
      get KW(){ return KW; },
      get L1(){ return L1; },
      get L2(){ return L2; },
      get L3(){ return L3; },
      get L4(){ return L4; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LIVE0(){ return LIVE0; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get N0(){ return N0; },
      get NB(){ return NB; },
      get NHI(){ return NHI; },
      get NLO(){ return NLO; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ONE(){ return ONE; },
      get OPL(){ return OPL; },
      get OPP(){ return OPP; },
      get ORD(){ return ORD; },
      get ORD4(){ return ORD4; },
      get OVS(){ return OVS; },
      get P5(){ return P5; },
      get PBC(){ return PBC; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PK(){ return PK; },
      get PKN(){ return PKN; },
      get PL2(){ return PL2; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get QE(){ return QE; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHC(){ return SHC; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TMC(){ return TMC; },
      get TMK(){ return TMK; },
      get TR2(){ return TR2; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VR(){ return VR; },
      get VW(){ return VW; },
      get W1(){ return W1; },
      get WD(){ return WD; },
      get WL(){ return WL; },
      get X4(){ return X4; },
      get Yes(){ return Yes; },
      get aboveB(){ return aboveB; },
      get absR(){ return absR; },
      get all3(){ return all3; },
      get an(){ return an; },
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
      get barF(){ return barF; },
      get barP(){ return barP; },
      get barR(){ return barR; },
      get barS(){ return barS; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get best3(){ return best3; },
      get binP(){ return binP; },
      get bk2(){ return bk2; },
      get bkA(){ return bkA; },
      get bldH(){ return bldH; },
      get blend(){ return blend; },
      get blkW(){ return blkW; },
      get blockIn(){ return blockIn; },
      get bnA(){ return bnA; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get brcU(){ return brcU; },
      get bubH(){ return bubH; },
      get bubS(){ return bubS; },
      get buildSteps(){ return buildSteps; },
      get bzA(){ return bzA; },
      get cE(){ return cE; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cP(){ return cP; },
      get cS(){ return cS; },
      get cT(){ return cT; },
      get cU(){ return cU; },
      get call1(){ return call1; },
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
      get chS(){ return chS; },
      get chV(){ return chV; },
      get chW(){ return chW; },
      get chalB(){ return chalB; },
      get chancS(){ return chancS; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chk4(){ return chk4; },
      get clN(){ return clN; },
      get clamp(){ return clamp; },
      get classF(){ return classF; },
      get classS(){ return classS; },
      get clr1(){ return clr1; },
      get clsH(){ return clsH; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnC(){ return cnC; },
      get cntT(){ return cntT; },
      get col1(){ return col1; },
      get countM(){ return countM; },
      get crowdS(){ return crowdS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cx2(){ return cx2; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get deck2(){ return deck2; },
      get declutter(){ return declutter; },
      get degZ(){ return degZ; },
      get derive(){ return derive; },
      get derive1(){ return derive1; },
      get derive2(){ return derive2; },
      get derive3(){ return derive3; },
      get derive4(){ return derive4; },
      get dgS(){ return dgS; },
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
      get end1(){ return end1; },
      get ends10(){ return ends10; },
      get ends3(){ return ends3; },
      get endsB(){ return endsB; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get ev4(){ return ev4; },
      get ev4Card(){ return ev4Card; },
      get ev4L(){ return ev4L; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facL(){ return facL; },
      get facs(){ return facs; },
      get fair3(){ return fair3; },
      get farW(){ return farW; },
      get figH(){ return figH; },
      get fitW(){ return fitW; },
      get five4(){ return five4; },
      get fiveF(){ return fiveF; },
      get flt(){ return flt; },
      get fm2(){ return fm2; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gap4(){ return gap4; },
      get gcd(){ return gcd; },
      get gen0(){ return gen0; },
      get gen1(){ return gen1; },
      get gen2(){ return gen2; },
      get goRun(){ return goRun; },
      get goesW(){ return goesW; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get gotS(){ return gotS; },
      get grdF(){ return grdF; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get hF(){ return hF; },
      get hQ(){ return hQ; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get idB(){ return idB; },
      get idC(){ return idC; },
      get in100(){ return in100; },
      get inC(){ return inC; },
      get inP(){ return inP; },
      get inR(){ return inR; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isN(){ return isN; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get kept(){ return kept; },
      get kidH(){ return kidH; },
      get kidsS(){ return kidsS; },
      get kn(){ return kn; },
      get lab2(){ return lab2; },
      get lab3(){ return lab3; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get left2(){ return left2; },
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
      get lnS(){ return lnS; },
      get longB(){ return longB; },
      get look(){ return look; },
      get low(){ return low; },
      get lsC(){ return lsC; },
      get lsT(){ return lsT; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get make2(){ return make2; },
      get makeQ(){ return makeQ; },
      get makes(){ return makes; },
      get manP(){ return manP; },
      get markB(){ return markB; },
      get meanL(){ return meanL; },
      get met(){ return met; },
      get midB(){ return midB; },
      get midR(){ return midR; },
      get midY(){ return midY; },
      get mini4(){ return mini4; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nP(){ return nP; },
      get near1(){ return near1; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get new5(){ return new5; },
      get newB(){ return newB; },
      get nextCh(){ return nextCh; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nlb(){ return nlb; },
      get nm(){ return nm; },
      get nm4(){ return nm4; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get num2(){ return num2; },
      get numV(){ return numV; },
      get nvp(){ return nvp; },
      get ofN(){ return ofN; },
      get ok1(){ return ok1; },
      get ok2(){ return ok2; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opp1(){ return opp1; },
      get optsL(){ return optsL; },
      get out4(){ return out4; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get own2(){ return own2; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pL(){ return pL; },
      get pN(){ return pN; },
      get packB(){ return packB; },
      get packO(){ return packO; },
      get partB(){ return partB; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pegsS(){ return pegsS; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get picF(){ return picF; },
      get picS(){ return picS; },
      get pick(){ return pick; },
      get pick5(){ return pick5; },
      get pillS(){ return pillS; },
      get pinS2(){ return pinS2; },
      get pkR(){ return pkR; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get postS(){ return postS; },
      get powH(){ return powH; },
      get powI(){ return powI; },
      get ppl(){ return ppl; },
      get pr2(){ return pr2; },
      get press1(){ return press1; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qn1(){ return qn1; },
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
      get resC(){ return resC; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomB(){ return roomB; },
      get roomK(){ return roomK; },
      get rootI(){ return rootI; },
      get ropeE(){ return ropeE; },
      get ropeF(){ return ropeF; },
      get ropeS(){ return ropeS; },
      get ropeY(){ return ropeY; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get save(){ return save; },
      get sayC(){ return sayC; },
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
      get setSel(){ return setSel; },
      get setTab(){ return setTab; },
      get shR(){ return shR; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideH(){ return sideH; },
      get sideL(){ return sideL; },
      get sidesF(){ return sidesF; },
      get signed(){ return signed; },
      get slipR(){ return slipR; },
      get slips(){ return slips; },
      get spl(){ return spl; },
      get squareG(){ return squareG; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get strip4(){ return strip4; },
      get sum2(){ return sum2; },
      get sumS(){ return sumS; },
      get sw(){ return sw; },
      get tQ(){ return tQ; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get tap2(){ return tap2; },
      get tgtB(){ return tgtB; },
      get tightB(){ return tightB; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tmN(){ return tmN; },
      get tmT(){ return tmT; },
      get toN(){ return toN; },
      get tog(){ return tog; },
      get tokS(){ return tokS; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get tsp(){ return tsp; },
      get twoC(){ return twoC; },
      get twoS(){ return twoS; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get uw(){ return uw; },
      get valH(){ return valH; },
      get valR(){ return valR; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wL(){ return wL; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get wheelF(){ return wheelF; },
      get wheelS(){ return wheelS; },
      get who1(){ return who1; },
      get who1Card(){ return who1Card; },
      get wholeS(){ return wholeS; },
      get why1(){ return why1; },
      get why5(){ return why5; },
      get whyC(){ return whyC; },
      get word4(){ return word4; },
      get yt3(){ return yt3; }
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
   COMPLEMENTARY EVENTS (ce) — an event and everyone else. Every outcome
   is in exactly one of the two: nobody is left out, and nobody is in
   both. So their chances share 1.
   ===================================================================== */
const { resC, twoC, near1, flt, nvp, whyC, valR, makes, OPP, OPL } = EVE, qQ = id => `‘${lowF(CL(id).lab)}’`, SLC = { sweet:"a", mild:"b", medium:"b", spicy:"c" };
const CEN = { sweet:[20], mild:[20, 24], medium:[24, 28], spicy:[28, 30] };
/* an event a level is ready for */
const ceEv = (level, N) => { const k = rnd(5, N - 6); return pick({ sweet:[`g:${k}`, `l:${k}`, `ge:${k}`, "ev", "od", "m:5"], mild:[`g:${k}`, `ge:${k}`, `le:${k}`, "m:4", "pr", "d2"], medium:[`al:${k}`, `am:${k}`, "pr", "sq", "m:6", `g:${k}`], spicy:[`be:${rnd(4, 8)}_${rnd(12, 17)}`, `al:${k}`, `am:${k}`, "f:24", "no:m:4", `ou:${rnd(6, 9)}_${rnd(14, 18)}`] }[level]); };
/* ---------- what is the complement? ---------- */
function ceName(level){
  const N = pick(CEN[level]), id = ceEv(level, N), z = near1(id, N, R0), D = z.D.slice(); if(!z.R || !D.length) return null; const more = ["ev", "od", "pr", "m:3"].filter(v => v !== id && v !== z.R && !D.includes(v) && twoC(id, v, N).k !== "ok"); while(D.length < 3 && more.length) D.push(more.shift()); const cl = i => cap(lowF(CL(i).lab));
  return CH({ cat:"ce-name", key:"nm" + CL(id).a, q:`${CLASS(N)} The event is <b>${qQ(id)}</b>. What is its complement?`, ...eeQ({ tab:1, l:SLC[level], N, A:id, B:z.R }, { after:true, only:["add", "so"], land:"so" }), why:() => `The complement is everyone else: everybody who isn’t in the event, and nobody who is. That’s ${qQ(z.R)}.` }, [[cl(z.R)]].concat(D.map(d => [cl(d), cap(flt(id, d, N))])), 4);
}
/* ---------- tap everyone else ---------- */
function ceTap(level){
  const N = pick(level === "sweet" ? [20] : level === "mild" ? [20, 24] : [28]); let id = null; for(let i = 0; i < 60; i++){ const z = ceEv(level, N), m = N - cnC(z, N); if(m >= 3 && m <= 14){ id = z; break; } } if(!id) return null; const c = CL(id), M = upTo(N).map(i => i + 1).filter(v => !c.t(v));
  return PKQ({ cat:"ce-name", key:"tp" + c.a, q:`Everyone has a number from 1 to ${N}. The event is <b>${qQ(id)}</b>. Tap everyone in its <b>complement</b>.`, ...eeQ({ tab:1, l:SLC[level], N, A:id, B:resC(id) }, { after:true, only:["so"], land:"so" }), why:() => `The complement is everyone who isn’t in: ${lsT(M, 14)}. That’s ${M.length} people.` }, { G:clsPk(N), sol:M.map(v => v - 1), what:["person", "people"], how:"Tap everyone who isn’t in the event.", chk:on => { const V = on.map(i => i + 1), x = V.find(v => c.t(v)), y = M.find(v => !V.includes(v)); if(x != null && V.every(v => c.t(v)) && V.length === N - M.length) return "Those are the people in the event. The complement is everyone else."; if(x != null) return `${cap(c.y(x))}, so ${x} is in the event, not in its complement.`; return y == null ? true : `Somebody is missing: ${c.n(y)}.`; } });
}
/* ---------- who spoils it? ---------- */
function ceSpoil(level){
  const l = SLC[level], N = pick(level === "sweet" ? [20] : [20, 24, 28]); let z = null, F1 = null; for(let i = 0; i < 80; i++){ z = EVE.mk1(l, N, R0); F1 = twoC(z.A, z.B, N); if(F1.k !== "ok" && F1.bad.length <= (level === "sweet" ? 2 : 8)) break; F1 = null; } if(!F1) return null; const a = CL(z.A).t, b = CL(z.B).t;
  return PKQ({ cat:"ce-pair", key:"sp" + F1.k, q:`Everyone has a number from 1 to ${N}. Team Star calls <b>${qQ(z.A)}</b>. Team Moon calls <b>${qQ(z.B)}</b>. They aren’t complementary. Tap <b>everyone</b> who spoils it: the people who are left out, or in for both.`, ...eeQ({ tab:1, l, N, A:z.A, B:z.B }, { after:true, only:["add", "so"], land:"so" }), why:() => cap([F1.none.length ? `${listAnd(F1.none)} ${F1.none.length === 1 ? "is" : "are"} left out` : "", F1.both.length ? `${listAnd(F1.both)} ${F1.both.length === 1 ? "is" : "are"} in for both` : ""].filter(Boolean).join(", and ")) + "." }, { G:clsPk(N), sol:F1.bad.map(v => v - 1), what:["person", "people"], how:"Tap everyone who spoils it.", chk:on => { const V = on.map(i => i + 1), x = V.find(v => a(v) !== b(v)); if(x != null) return `${whyC(x, z.A, z.B).replace(", and it ", ", but it ")}. So ${x} is in for just one of them.`; return V.length === F1.bad.length || (F1.bad.length - V.length === 1 ? "There is one more." : `There are ${wordN(F1.bad.length - V.length)} more.`); } });
}
/* ---------- complementary, or not? and why ---------- */
function ceWhy(level){
  const l = SLC[level], N = pick(CEN[level]), z = EVE.mk1(l, N, R0), F1 = twoC(z.A, z.B, N), k = F1.k, one = L => L.length <= 4 ? listAnd(L) : `${L.length} people`;
  const R1 = { ok:"Everyone is in for exactly one of them", none:"Somebody is left out", both:"Somebody is in for both", mix:"Some are left out, and some are in for both" }, r = k === "ok" ? "ok" : k === "gap" ? "none" : k === "dbl" ? "both" : "mix", WH = { ok:`${F1.none[0] != null ? `${F1.none[0]} is left out` : `${F1.both[0]} is in for both`}.`, none:`Nobody is left out. Look for somebody in both.`, both:`Nobody is in both. Look for somebody who is left out.`, mix:F1.none.length ? "Nobody is in both." : "Nobody is left out." };
  const L = Object.keys(R1).filter(q => q !== r && (level === "sweet" ? q !== "mix" : true)).map(q => [R1[q], r === "ok" ? "Try a few numbers. Everyone is in for one of them, and only one." : q === "ok" ? WH.ok : r === "mix" ? "That’s part of it. Look again." : WH[q]]);
  return FORMQ({ cat:"ce-pair", key:"wy" + k, q:`Everyone has a number from 1 to ${N}. Team Star calls <b>${qQ(z.A)}</b>. Team Moon calls <b>${qQ(z.B)}</b>.`, ...eeQ({ tab:1, l, N, A:z.A, B:z.B }, { start:"call", stop:"call", only:["call", "add", "so"], land:"so", stepT:{ call:["Two calls", "Will everyone be in for one of them, and only one?"] } }), why:() => k === "ok" ? `Pick any number: it’s in for one of them, and only one. ${F1.na} + ${F1.nb} = ${N}.` : `${[F1.none.length ? `Left out: ${one(F1.none)}.` : "", F1.both.length ? `In for both: ${one(F1.both)}.` : ""].filter(Boolean).join(" ")}${k === "one" ? ` The chances add up to 1, but that isn’t enough.` : ""}` }, [rowYN("Are the two calls complementary?", k === "ok", null, "Yes", "No"), rowPick("Why?", [[R1[r]]].concat(L))]);
}
/* ---------- pairs to sort ---------- */
const CPR = {
  sweet:[["A die: odd, even", "y", "Every face is odd or even, and none is both."], ["A die: a 6, not a 6", "y", "Every face is a 6 or it isn’t."], ["A coin: heads, tails", "y", "It lands on one of the two, and never both."], ["A die: less than 4, more than 3", "y", "1, 2, 3 are in one, and 4, 5, 6 are in the other."], ["A die: more than 3, less than 3", "n", "3 is left out."], ["A die: a 1, a 6", "n", "2, 3, 4 and 5 are left out."], ["A die: less than 5, more than 2", "n", "3 and 4 are in both."]],
  mild:[["1 to 20: 10 or more, less than 10", "y", "10 is in the first one, and everything smaller is in the other."], ["1 to 20: a multiple of 3, not a multiple of 3", "y", "Every number is one or the other."], ["A day: a weekday, the weekend", "y", "Every day is one or the other, and none is both."], ["A tile from KOALA: a vowel, a consonant", "y", "O, A and A are vowels, and K and L are consonants."], ["1 to 20: 10 or more, 10 or less", "n", "10 is in both."], ["A soccer game: win, lose", "n", "A draw is left out."], ["1 to 20: prime, even", "n", "2 is in both, and 1, 9 and 15 are left out."], ["Traffic lights: red, green", "n", "Yellow is left out."]],
  medium:[["1 to 20: at least 8, less than 8", "y", "8 is in ‘at least 8’, and everything smaller is in the other."], ["Goals: no goals, at least 1 goal", "y", "We score some or we don’t."], ["1 to 20: at least 8, at most 7", "y", "8 and up, then 7 and down. Nothing is in between."], ["1 to 20: at least 8, at most 8", "n", "8 is in both."], ["A die: prime, odd", "n", "Each is ½, but 3 and 5 are in both, and 4 and 6 are left out."], ["Goals: at most 1 goal, at least 1 goal", "n", "Exactly 1 goal is in both."], ["A quiz out of 10: more than 5, less than 5", "n", "5 is left out."]],
  spicy:[["A die: a factor of 6, a 4 or a 5", "y", "1, 2, 3, 6 and then 4, 5."], ["1 to 20: from 5 to 15, less than 5 or more than 15", "y", "5 and 15 are in the first, and all the rest are in the other."], ["1 to 20: more than 8, at most 8", "y", "8 is in ‘at most 8’."], ["1 to 20: even, less than 11", "n", "Each is ½, but 2, 4, 6, 8 and 10 are in both."], ["A pencil: longer than 15 cm, shorter than 15 cm", "n", "Exactly 15 cm is left out."], ["1 to 20: a multiple of 2, a multiple of 3", "n", "6 is in both, and 1 is left out."], ["1 to 20: at least 12, at most 12", "n", "12 is in both."]]
};
function cePair(level){
  const B = CPR[level].concat(level === "medium" ? CPR.mild.slice(1, 3) : []), n = level === "sweet" ? 3 : 4, Y = shuffle(B.filter(z => z[1] === "y")), X = shuffle(B.filter(z => z[1] === "n")), k = n === 3 ? pick([1, 2]) : 2, L = shuffle(Y.slice(0, k).concat(X.slice(0, n - k)));
  return SORTQ({ cat:"ce-pair", key:"pr", q:"Are the two events <b>complementary</b>?", keep:true, nudge:"Is anything left out? Is anything in both?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "Complementary"], ["n", "Not"]]);
}
/* ---------- in everyday words ---------- */
function ceDay(level){
  const o = OPP[pick(OPL[SLC[level]].concat(level === "medium" ? ["mark", "goal"] : []))], pics = o.O.map(cap);
  return CH({ cat:"ce-name", key:"dy" + o.nm, q:`${o.nm}. What could happen: ${listOr(o.O)}. What is the complement of <b>‘${o.ev}’</b>?`, why:() => `It’s everything else that could happen: ${listOr(o.O.filter((t, i) => !o.e.includes(i)))}.` }, [[cap(o.ok)]].concat(o.bad.map(b => [cap(b[0]), b[1]])).concat([[`${cap(o.ev)}, or not`, "That is everything that could happen. Take the event out of it."]]), 4);
}
/* ---------- finish the complement ---------- */
function ceFin(level){
  const k = rnd(5, 16), Z = { mild:[[`more than ${k}`, "@0@ or less", k, [[k - 1, `Then ${k} would be left out.`], [k + 1, `Then ${k + 1} would be in both.`]], `‘More than ${k}’ starts at ${k + 1}, so everything up to ${k} is in the complement.`], [`${k} or more`, "less than @0@", k, [[k - 1, `Then ${k - 1} would be left out.`], [k + 1, `Then ${k} would be in both.`]], `‘${k} or more’ has ${k} in it, so the complement is everything below ${k}.`], [`less than ${k}`, "@0@ or more", k, [[k + 1, `Then ${k} would be left out.`], [k - 1, `Then ${k - 1} would be in both.`]], `‘Less than ${k}’ stops at ${k - 1}, so ${k} is the first one in the complement.`]],
    medium:[[`at least ${k}`, "at most @0@", k - 1, [[k, `Then ${k} would be in both.`], [k + 1, `Then ${k} and ${k + 1} would be in both.`], [k - 2, `Then ${k - 1} would be left out.`]], `‘At least ${k}’ starts at ${k}, so the complement stops at ${k - 1}.`], [`at most ${k}`, "at least @0@", k + 1, [[k, `Then ${k} would be in both.`], [k - 1, `Then ${k - 1} and ${k} would be in both.`], [k + 2, `Then ${k + 1} would be left out.`]], `‘At most ${k}’ stops at ${k}, so the complement starts at ${k + 1}.`], [`at least ${k}`, "less than @0@", k, [[k - 1, `Then ${k - 1} would be left out.`], [k + 1, `Then ${k} would be in both.`]], `‘At least ${k}’ has ${k} in it, so the complement is everything below ${k}.`]] }, B = Z[level === "spicy" ? "medium" : level] || Z.mild;
  if(level === "spicy"){ const a = rnd(4, 8), b = rnd(12, 17), sw = half(); return NUMQ({ cat:"ce-name", key:"fn2", q:`These events are about a whole number from 1 to 20. Finish the complement of <b>‘${sw ? `less than ${a} or more than ${b}` : `from ${a} to ${b}`}’</b>.`, calc:false, why:() => sw ? `${a} and ${b} aren’t in the event, so they are in the complement: from ${a} to ${b}.` : `${a} and ${b} are both in the event. So the complement is less than ${a} or more than ${b}.` }, [Fn(a, { al:"The first number", w:"sm" }, [[a - 1, `${sw ? `Then ${a - 1} would be in both.` : `Then ${a - 1} would be left out.`}`], [a + 1, `${sw ? `Then ${a} would be left out.` : `Then ${a} would be in both.`}`]]), Fn(b, { al:"The second number", w:"sm" }, [[b + 1, `${sw ? `Then ${b + 1} would be in both.` : `Then ${b + 1} would be left out.`}`], [b - 1, `${sw ? `Then ${b} would be left out.` : `Then ${b} would be in both.`}`]])], sw ? "from @0@ to @1@" : "less than @0@ or more than @1@"); }
  const [ev, tpl, ans, sl, w] = pick(B); return NUMQ({ cat:"ce-name", key:"fn1", q:`These events are about a whole number from 1 to 20. Finish the complement of <b>‘${ev}’</b>.`, calc:false, why:() => w }, [Fn(ans, { al:"The missing number" }, sl)], tpl);
}
/* ---------- take it from 1 ---------- */
const CEX = [["it rains", "it doesn’t rain", .05, .95], ["the bus is late", "the bus isn’t late", .03, .7], ["our team wins", "our team doesn’t win", .1, .9], ["the light is green", "the light isn’t green", .2, .75], ["a seed grows", "a seed doesn’t grow", .5, .99], ["a train is on time", "a train isn’t on time", .6, .999], ["a light bulb is faulty", "a light bulb isn’t faulty", .001, .13]], CEF = [["the wheel stops on red", "the wheel doesn’t stop on red"], ["a ticket wins", "a ticket doesn’t win"], ["a counter is red", "a counter isn’t red"]];
function ceOne(level){
  if(level === "sweet"){ const D = pick([10, 10, 20, 12]), n = pick(upTo(D - 1).map(i => i + 1).filter(v => 2 * v !== D)), c = pick(CEF), P1b = [["", n, KIN, n], ["", D - n, KOUT, "?"]]; return Object.assign(OUTQ({ cat:"ce-one", key:"one", q:`The chance that ${c[0]} is <b>${n} out of ${D}</b>. What is the chance that ${c[1]}?`, pic:shrQ(P1b, { aria:`A bar: ${n} of ${D} parts in green, and the rest unknown` }), why:() => `${D} − ${n} = ${D - n}. The two sides share all ${D}.` }, D - n, D, [[n, "That is the chance of the event itself."]], ["parts", "part"]), { pic2:shrQ([["", n, KIN, n], ["", D - n, KOUT, D - n]]) }); }
  const l = level === "mild" ? pick(["a", "f"]) : level === "medium" ? "b" : "c"; let q1, F1; if(l === "f"){ const d = pick([8, 12, 5, 7, 15]), n = pick(upTo(d - 1).map(i => i + 1).filter(v => gcdF(v, d) === 1 && 2 * v !== d)); q1 = rat(n, d); F1 = d; } else [q1, F1] = (z => [z.q, z.F])(valR(l, R0)); const as = F1 === "%" ? "p" : F1 === "." ? "d" : "f", w = nQ(q1), H = v => as === "f" ? FR(v.n * (F1 === "n" ? 10 : F1) / v.d, F1 === "n" ? 10 : F1) : chT(v, as), c = as === "f" ? pick(CEF) : pick(CEX.filter(z => q1.v >= z[2] && q1.v <= z[3])) || pick(CEF);
  const sl = makes(q1, F1).map(z => [z[0], z[1]]).concat([[q1, "That is the chance of the event itself."]]);
  return NUMQ({ cat:"ce-one", key:"one", q:`The chance that ${c[0]} is ${H(q1)}. What is the chance that ${c[1]}?`, calc:as !== "f", why:() => `${NW(`${as === "p" ? "100%" : "1"} − ${H(q1)}`)} = ${H(w)}. Together they make ${as === "p" ? "100%" : "1"}.` }, [chF(w, as, sl)], "@0@");
}
/* ---------- count the quicker side ---------- */
function ceQuick(level){
  const N = pick(level === "mild" ? [20, 24] : level === "medium" ? [20, 25] : [28, 30]), l = SLC[level], z = EVE.gen2 ? null : null; void z; let id = null; for(let i = 0; i < 200; i++){ const y = EVE.mk2(l, N, R0).id; if(2 * cnC(y, N) > N && N - cnC(y, N) >= 2){ id = y; break; } } if(!id) return null; const n = cnC(id, N), m = N - n, R1 = resC(id), c = CL(id), out = inC(R1, N), as = level === "medium" ? pick(["d", "p"]) : "f", p = rat(n, N);
  return FORMQ({ cat:"ce-one", key:"qk", q:`${CLASS(N)} What is the chance that it <b>${c.vp}</b>? Count the quicker side first.`, calc:as !== "f", ...eeQ({ tab:2, l, N, id }, { start:"cnt", stop:"cnt", only:["cnt", "rest"], land:"rest", after:level !== "mild", set:{ form:as } }), why:() => `Not in: ${listAnd(out)}. That’s only ${m}, so ${N} − ${m} = ${n} are in: ${cntF(n, N)}${as === "f" ? "" : ` = ${chT(p, as)}`}.` }, [rowF("How many are <b>not</b> in", Fn(m, { w:"sm" }, slC(R1, N).slice(0, 5).concat([[n, "That is how many are in."]]))), rowCh("The chance of the event", p, as, [[rat(m, N), "That is the chance that it isn’t. Take it from 1."], [rat(m, n), "Compare with everyone."]])]);
}
/* ---------- two that make 1 ---------- */
const sho = t => t.includes("/") ? FR(...t.split("/")) : t;
function ceTwo(level){
  const as = level === "sweet" ? "t" : level === "mild" ? "f" : level === "medium" ? "d" : "m", n = level === "sweet" ? 5 : 6; let L = [], sol = null; const bad = (V, v) => V.some(w => Math.abs(w + v - 1) < 1e-9 || Math.abs(w - v) < 1e-9);
  for(let t = 0; t < 200 && !sol; t++){ const D = as === "t" ? 10 : as === "f" ? pick([8, 12, 9]) : as === "d" ? 100 : 100, a = as === "d" || as === "m" ? pick([15, 25, 35, 45, 5, 8, 24, 36, 38, 62, 73, 85]) : rnd(1, D - 1); if(2 * a === D) continue; const V = [a / D, 1 - a / D], X = [rat(a, D), rat(D - a, D)]; let g = 0; while(X.length < n && g++ < 99){ const near = as === "d" || as === "m" ? pick([a + 10, 110 - a, 90 - a, 100 - a + 5, pick([20, 40, 60, 30, 70])]) : rnd(1, D - 1), v = near / D; if(near < 1 || near >= D || Math.abs(v - .5) < 1e-9 || bad(V, v)) continue; V.push(v); X.push(rat(near, D)); } if(X.length < n) continue; const w = shuffle(X.map((q, i) => i)); L = w.map(i => ({ q:X[i], D, i })); sol = [w.indexOf(0), w.indexOf(1)]; }
  if(!sol) return null; const T = L.map((z, i) => as === "t" ? `${z.q.n * 10 / z.q.d}/10` : as === "f" ? `${z.q.n * z.D / z.q.d}/${z.D}` : as === "d" ? vs(z.q.v) : (z.i + (L[0].i % 2)) % 2 ? vs(z.q.v) : `${vs(r6(z.q.v * 100))}%`);
  return PKQ({ cat:"ce-one", key:"two", q:"Two of these belong to an event and its complement. Tap the two.", why:() => `${sho(T[sol[0]])} and ${sho(T[sol[1]])} make 1.` }, { G:wordPk(T, { fs:22, w:88, per:3, h:54 }), sol:sol.slice().sort((a, b) => a - b), what:["chance", "chances"], how:"Tap two chances.", chk:on => on.length !== 2 ? { nudge:"Tap exactly two." } : (s => Math.abs(s - 1) < 1e-9 || `${sho(T[on[0]])} and ${sho(T[on[1]])} make ${as === "t" || as === "f" ? (q => q.d === 1 ? q.n : FR(q.n * L[0].D / q.d, L[0].D))(rAdd(L[on[0]].q, L[on[1]].q)) : as === "d" ? vs(r6(s)) : `${vs(r6(s * 100))}%`}, not 1.`)(L[on[0]].q.v + L[on[1]].q.v) });
}
/* ---------- a circle in a box ---------- */
const CBX = [["people in a class", "plays sport", "doesn’t play sport", "person"], ["counters in a bag", "is red", "isn’t red", "counter"], ["books on a shelf", "has pictures", "has no pictures", "book"], ["cars in a car park", "is white", "isn’t white", "car"]];
function cirP(a, b, la, o){ const W = 330, H = 170; return svgQ(W, H, `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="10" fill="${KOUT[1]}" fill-opacity=".45" stroke="${KOUT[0]}" stroke-width="2.4"/><circle cx="112" cy="${H / 2 + 6}" r="66" fill="#dcfce7" stroke="${KIN[0]}" stroke-width="2.8"/>${txG(112, 52, la, fitT(la, 17, 104), KIN[0], "middle", "ui")}${txG(112, H / 2 + 22, a, a === "?" ? 32 : 28, a === "?" ? "#db2777" : COLF.ink)}${txG(254, H / 2 + 22, b, b === "?" ? 32 : 28, b === "?" ? "#db2777" : COLF.ink)}${o && o.tot ? txG(W - 14, 25, o.tot, 16, KOUT[0], "end", "ui") : ""}`, "cirP", `A circle in a box: ${a} in the circle, ${b} outside it`); }
function ceCir(level){
  const [w, a, b, one] = pick(CBX), T = pick(level === "sweet" ? [10, 20] : level === "mild" ? [20, 24, 30] : [20, 25, 40, 50]), n = pick(upTo(T - 3).map(i => i + 2).filter(v => 2 * v !== T)), m = T - n, as = level === "sweet" ? null : level === "mild" ? "f" : pick(["d", "p"]), out = level === "sweet", q = `There are ${T} ${w}. The circle is ‘${a}’. One ${one} is picked. What is the chance that it <b>${b}</b>?`.replace("person is picked. What is the chance that it", "person is picked. What is the chance that this person"), pic = cirP(n, out ? m : "?", a, { tot:`${T} altogether` }), pic2 = cirP(n, m, a, { tot:`${T} altogether` }), why = () => `${out ? "" : `${T} − ${n} = ${m} are outside the circle. `}${m} of the ${T} are in the complement: ${cntF(m, T)}${as === "d" || as === "p" ? ` = ${chT(rat(m, T), as)}` : ""}.`;
  if(!as) return Object.assign(OUTQ({ cat:"ce-pic", key:"cr", q, pic, why }, m, T, [[n, "That is how many are in the circle."]], [w.split(" ")[0], one]), { pic2 });
  return Object.assign(NUMQ({ cat:"ce-pic", key:"cr", q, pic, calc:as !== "f", why }, [chF(rat(m, T), as, [[rat(n, T), "That is the event. The complement is outside the circle."], [rat(m, n), "Compare with all of them, not with the circle."], [rat(1, 2), "Inside and outside aren’t equally likely."]])], "@0@"), { pic2 });
}
/* ---------- one of the pictures is wrong ---------- */
const PKND = { ls:"the list", bar:"the bar", whl:"the wheel", cir:"the circle in a box", tab:"the table" };
function cePic(level){
  const l = SLC[level]; let z = null, X = null; for(let i = 0; i < 80; i++){ z = EVE.mk4(l, R0); const E1 = EVE.ev4(z), L = EVE.out4(z); X = { L, on:E1.on, lab:E1.lab, nlab:E1.nlab }; const k = X.on.filter(Boolean).length; if(L.length <= 10 && k >= 1 && L.length - k >= 1) break; }
  const ks = shuffle(["ls", "bar", "whl", "cir", "tab"]).slice(0, level === "sweet" ? 3 : 4), bad = pick(ks.filter(k => k !== "tab" || level !== "sweet")), n = X.L.length, k = X.on.filter(Boolean).length, on2 = X.on.slice(), y = X.on.map((v, i) => i).filter(i => X.on[i]), x = X.on.map((v, i) => i).filter(i => !X.on[i]); let say; if((half() && x.length > 1) || y.length < 2){ const i = pick(x); on2[i] = true; say = `${X.L[i]} isn’t ${X.lab === "a vowel" || X.lab === "a consonant" ? X.lab : `in ‘${X.lab}’`}, but ${PKND[bad]} has it in the event.`; } else { const i = pick(y); on2[i] = false; say = `${X.L[i]} is in ‘${X.lab}’, but ${PKND[bad]} leaves it out.`; } if(bad === "tab") say = `The table should say ${k} for the event and ${n - k} for the rest: the two rows make ${n}.`;
  const nmX = z.x === "die" ? "A die is rolled." : z.x === "days" ? "A day of the week is picked." : z.x[0] === "n" ? `A card from 1 to ${z.x.slice(1)} is picked.` : `One tile is picked from ${z.x.slice(2)}.`, P = (kd, on, b) => ({ svg:evPic(kd, Object.assign({}, X, { on }), { mini:1, bad:b }), name:PKND[kd] }), TB2 = [n - k + 1, `${n - k + 1}/${n}`];
  return MC({ cat:"ce-pic", key:"lie", q:`${nmX} The event is <b>‘${X.lab}’</b>: green is in, and blue is the complement. One of the pictures is wrong. Which one?`, gph:true, two:true, right:ks.indexOf(bad), opts:ks.map(kd => kd === bad ? kd === "tab" ? P(kd, X.on, TB2) : P(kd, on2) : P(kd, X.on)), whys:ks.map(kd => kd === bad ? null : `${cap(PKND[kd])} is right: ${k} of the ${n} are in the event.`), why:() => say });
}
/* ---------- win and lose ---------- */
function ceTrap(level){
  const t = pick(EVE.TR2), v = pick([.3, .6, .2, .45, .35, .15]), as = pick(["d", "p"]), p = rat(Math.round(v * 100), 100), w = nQ(p), who = nmA();
  return CH({ cat:"ce-mis", key:"trap", q:`${t.t}: P(${t.a}) = ${chT(p, as)}. ${CLAIM(who, `So P(${t.b}) = ${chT(w, as)}.`)}Is that right?`, why:() => `${chT(w, as)} is the chance of ‘not ${t.a}’. That’s the same as ‘${t.b}’ only when nothing else can happen.` }, [[`Only if ${t.e}`], [`Yes: ${chT(p, as)} and ${chT(w, as)} make ${as === "p" ? "100%" : "1"}`, `They do. But is ‘${t.b}’ everything that isn’t ‘${t.a}’? What about ${t.o}?`], [`No: P(${t.b}) is ${chT(p, as)} as well`, "Nothing says that they are equally likely."], ["No: you can never find one from the other", `You can, when nothing else can happen.`]], 4);
}
/* ---------- the other way round ---------- */
function ceBack(level){
  if(level !== "spicy" || half()){ const T = pick(level === "mild" ? [10, 20] : [20, 40, 50]), as = level === "mild" ? "f" : pick(["d", "p"]), no = pick(upTo(T / 5 * 4).map(i => i + 1).filter(v => v > 1 && 2 * v !== T && (level === "mild" || exP(v / T)))), p = rat(no, T), r = T - no; return NUMQ({ cat:"ce-back", key:"b1", q:`A bag has ${T} counters. The chance of taking out one that is <b>not</b> red is ${level === "mild" ? FR(no, T) : chT(p, as)}. How many counters are red?`, calc:as !== "f", why:() => `${level === "mild" ? "" : `${chT(p, as)} of ${T} is ${no}. `}${no} counters aren’t red, so ${T} − ${no} = ${r} are.` }, [Fn(r, { al:"How many red" }, [[no, "That is how many aren’t red."], [T, "That is all of the counters."]])], "@0@ red"); }
  if(half()){ const m = pick([3, 4, 9]), T = m + 1, big = half(), A = big ? rat(m, T) : rat(1, T); return Object.assign(NUMQ({ cat:"ce-back", key:"b2", q:`An event is <b>${m} times as likely</b> to happen as not to happen. What is the chance that it ${big ? "happens" : "doesn’t happen"}?`, calc:false, why:() => `${m} parts for ‘happens’ and 1 for ‘doesn’t’ make ${T} equal parts, and they share 1. So it’s ${chT(A)}.` }, [chF(A, "f", [[rat(1, m), `There are ${T} equal parts altogether, not ${m}.`], [nQ(A), `That is the chance that it ${big ? "doesn’t happen" : "happens"}.`]])], "@0@"), { pic2:shrQ([["happens", m, KIN, ""], ["doesn’t", 1, KOUT, ""]]) }); }
  const d = pick([.2, .4, .3, .1, .5]), a = r6((1 + d) / 2), as = pick(["d", "p"]), h = v => chT(rat(Math.round(v * 1000), 1000), as); return NUMQ({ cat:"ce-back", key:"b3", q:`The chance that an event happens is ${h(d)} <b>more than</b> the chance that it doesn’t. What is the chance that it happens?`, calc:true, why:() => `Take off the extra ${h(d)}: ${h(1 - d)} is shared equally, ${h(r6((1 - d) / 2))} each. Then put the extra back: ${h(a)}. Check: ${h(a)} + ${h(r6(1 - a))} = ${as === "p" ? "100%" : "1"}.` }, [chF(rat(Math.round(a * 1000), 1000), as, [[rat(Math.round((1 - a) * 1000), 1000), "That is the chance that it doesn’t happen."], [rat(Math.round((.5 + d) * 1000), 1000), `Then the other would be ${h(.5)}, and together they’d be more than ${as === "p" ? "100%" : "1"}.`], [rat(Math.round((1 - d) * 1000), 1000), "That still has to be shared."]])], "@0@");
}
/* ---------- which is more likely, the event or its complement? ---------- */
function ceHalf(level){
  const B = level === "medium" ? [["0.48", "c"], ["0.6", "e"], ["35%", "c"], ["52%", "e"], ["50%", "s"], ["0.5", "s"], ["0.09", "c"], ["0.501", "e"]] : [["5/9", "e"], ["3/7", "c"], ["6/12", "s"], ["0.499", "c"], ["7/15", "c"], ["8/15", "e"], ["50.5%", "e"], ["11/22", "s"]], L = shuffle(["e", "c", "s"].map(k => pick(B.filter(z => z[1] === k)))), v = t => /%/.test(t) ? parseFloat(t) / 100 : /\//.test(t) ? t.split("/")[0] / t.split("/")[1] : +t;
  return SORTQ({ cat:"ce-one", key:"hf", q:"Each one is the chance of an event. Which is more likely, the <b>event</b> or its <b>complement</b>?", keep:true, nudge:"Compare it with a half.", why:() => whyN(L.map(z => `${z[0]} is ${v(z[0]) > .5 ? "more than" : v(z[0]) < .5 ? "less than" : "exactly"} a half.`)) }, L.map(z => [z[0].includes("/") ? FR(...z[0].split("/")) : z[0], z[1]]), [["e", "The event"], ["c", "Its complement"], ["s", "The same"]]);
}
/* ---------- a table to finish ---------- */
function ceTab(level){
  const N = pick(level === "sweet" ? [10, 12, 20] : level === "mild" ? [20, 24, 28] : [20, 25, 50]), n = pick(upTo(N - 3).map(i => i + 2).filter(v => 2 * v !== N)), m = N - n, [w, a, b] = pick(CBX), as = level === "sweet" || level === "mild" ? "f" : pick(["d", "p"]), h = v => as === "f" ? FR(v, N) : chT(rat(v, N), as);
  return FORMQ({ cat:"ce-one", key:"tb", q:`There are ${N} ${w}, and one is picked. Finish the table. ${chTab(["", "how many", "chance"], [[a, n, h(n)], [b, "?", "?"], ["altogether", N, "?"]])}`, calc:as !== "f", why:() => `${N} − ${n} = ${m}, and that’s ${h(m)}. The two chances share ${as === "p" ? "100%" : "1"}.` }, [rowF(cap(b), Fn(m, { w:"sm" }, [[n, "That is the first row."]])), rowCh("Its chance", rat(m, N), as, [[rat(n, N), "That is the first row."], [rat(m, n), `Compare with all ${N}.`]]), rowF("The chances altogether", Fn(as === "p" ? 100 : 1, as === "p" ? { w:"sm", unit:"%" } : { w:"sm" }, [[N, "That is how many there are. The chances share 1."], [100, as === "p" ? null : "As a fraction or a decimal, everything is 1."]].filter(z => z[1])))]);
}
/* ---------- what went wrong? ---------- */
const CEM = {
  gap:() => { const k = rnd(6, 14); return { q:`The event is ‘more than ${k}’, so its complement is ‘less than ${k}’.`, w:`${k} isn’t more than ${k}, and it isn’t less than ${k}. The complement is ‘${k} or less’.`, L:[[`${k} is left out`], [`${k} is in both`, `Is ${k} more than ${k}? Is it less than ${k}?`], ["The complement should be ‘equal to’", `Then all the numbers below ${k} would be left out.`], ["Nothing with ‘more than’ has a complement", "Every event has one: everyone else."]] }; },
  add:() => ({ q:"On a die, P(prime) = ½ and P(odd) = ½. They add up to 1, so ‘prime’ and ‘odd’ are complementary.", w:"3 and 5 are prime and odd, and 4 and 6 are neither.", L:[["Some numbers are in both, and some are in neither"], ["P(prime) isn’t ½", "2, 3 and 5: that’s three of the six."], ["½ + ½ isn’t 1", "It is. But that isn’t enough."], ["A die has no complementary events", "It has plenty: odd and even, for example."]] }),
  lose:() => { const p = pick([.6, .5, .7]); return { q:`P(win) is ${p}, so P(lose) is ${r6(1 - p)}.`, w:`${r6(1 - p)} is the chance of not winning. That’s a loss or a draw.`, L:[["There could be a draw"], [`${p} and ${r6(1 - p)} don’t make 1`, "They do. But are win and lose everything that could happen?"], ["Losing is always as likely as winning", "Not always: one team can be stronger."], ["You can’t have a chance for a game", "You can estimate one from many games."]] }; },
  sub:() => { const p = pick([.35, .45, .25, .65]), w = r6(1 - p), x = r6(w + .1); return { q:`The chance of rain is ${p}, so the chance of no rain is ${x}.`, w:`${p} + ${w} = 1, so it’s ${w}.`, L:[[`${p} and ${x} make 1.1, not 1`], [`${x} is too big to be a chance`, "Any number from 0 to 1 can be a chance."], ["No rain isn’t the complement of rain", "It is: it rains or it doesn’t."], ["Both chances should be 0.5", "Only if they were equally likely."]] }; },
  tiny:() => { const a = pick([2, 3, 4, 8]), p = a / 100; return { q:`The chance that a bulb is faulty is ${p}. So the chance that it isn’t is 0.${10 - a}.`, w:`${p} is ${a} hundredths, and ${100 - a} hundredths are left: ${r6(1 - p)}.`, L:[[`${p} is hundredths, not tenths`], ["The bulb is faulty or it isn’t, so both are 0.5", "Those two aren’t equally likely."], [`It should be ${p} as well`, `Together they have to make 1.`], ["Faulty and not faulty aren’t complementary", "They are: every bulb is one or the other."]] }; },
  half:() => ({ q:"An event happens or it doesn’t. There are only two, so each one has a chance of ½.", w:"An event and its complement share 1, but the shares can be any size.", L:[["The two don’t have to be equally likely"], ["There are more than two", "It happens or it doesn’t: that’s two."], ["The two chances should make ½", "Together they make 1."], ["The event is always more likely", "Sometimes the complement is."]] }),
  opp:() => { const [a, b, c] = pick([["we win the game", "we lose the game", "a draw"], ["the light is red", "the light is green", "yellow"], ["today is hot", "today is cold", "a warm day or a mild day"]]); return { q:`The complement of ‘${a}’ is ‘${b}’.`, w:`The complement is everything else, not only the opposite.`, L:[[`It leaves out ${c}`], ["It has some things in both", `Can both be true at once? No. But is anything left out?`], ["It should be a number", "An event is something that happens. Its chance is a number."], ["That event has no complement", `Every event has one: ‘not’ that event.`]] }; }
};
const ceMis = misQ("ce-mis", CEM, { sweet:["opp", "gap", "half"], mild:["gap", "opp", "sub", "half"], medium:["add", "lose", "sub", "tiny"], spicy:["add", "tiny", "lose"] });
const CEAB = [["The chances of an event and its complement add up to 1.", "a", "Every outcome is in exactly one of the two, so together they are everything."], ["If an event has a chance of less than ½, its complement has a chance of more than ½.", "a", "The two of them share 1."], ["The complement of the complement is the event you started with.", "a", "Everyone who isn’t in ‘everyone else’ is in the event."],
  ["If two chances add up to 1, the events are complementary.", "s", "On a die, ‘prime’ and ‘odd’ are ½ and ½, but they aren’t complementary."], ["The complement is more likely than the event.", "s", "Only when the event has a chance of less than ½."], ["The complement of an event has only one outcome in it.", "s", "On a die, that’s true for ‘less than 6’, but not for ‘a 6’."],
  ["An outcome is in an event and in its complement.", "n", "The complement is everything that isn’t in the event."], ["An event and its complement both have a chance of 0.6.", "n", "Then they would make 1.2."], ["The complement of a certain event is certain too.", "n", "It’s impossible: nothing is left."]];
const ceAsn = level => asnQ({ cat:"ce-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Try some events on a die." }, CEAB, 3);
const CE_PLAN = () => ({
  sweet:[ceName, ceOne, ceTap, ceCir, cePair, ceTwo, ceWhy, or2(ceDay, ceTab), cePic, ceMis],
  mild:[ceWhy, ceOne, ceSpoil, ceDay, ceCir, ceQuick, cePair, or2(ceTwo, ceFin), cePic, or2(ceMis, ceBack)],
  medium:[ceOne, ceFin, ceSpoil, ceBack, ceQuick, cePair, or2(ceName, ceDay), ceTwo, ceTrap, or2(ceMis, or2(ceHalf, ceTab))],
  spicy:[ceBack, ceSpoil, ceAsn, ceQuick, ceFin, ceOne, ceWhy, or2(ceHalf, ceTwo), or2(ceTrap, ceMis), or2(cePic, cePair)] });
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
