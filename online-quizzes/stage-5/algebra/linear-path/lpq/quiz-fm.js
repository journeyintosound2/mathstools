/* =====================================================================
   LINEAR RELATIONSHIPS C (PATH) — STUDENT QUIZZES (2026-12-25)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/linear-path-quiz/parts/*.js, the card, the marking and
   the page of the linear family (tools/linear-quiz/parts), the form and
   the moving grid of the non-linear and functions families, and the
   engines of the teaching tools One Triangle, Three Questions (ENG.ot),
   Any Point, Any Form (ENG.af), Is It Really? (ENG.ir) and Slide, Flip,
   Turn (ENG.sf), cut and wrapped by engines.py. Fix an engine in its
   tool (or in tools/relate), then re-run tools/linear-path-quiz/build.py.

   Five pages, one engine (window.LPQ.scope): Formulas on the Plane (fp) ·
   Any Form (fm) · Shapes and Proofs (sp) · Moves and Symmetry (ms) ·
   Mixed (mix). Each runs Sweet to Spicy, ten questions. Stage 5 (Path):
   MA5-LIN-P-01, all 19 of NESA's dot points (C1 to C19).

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   JEFF'S DECISIONS (25 Dec 2026): at Sweet and Mild students place the
   whole image themselves (drag it, turn it, flip it over); from Medium
   they give the coordinates of P′. Any equation of the right line is
   accepted, with one free nudge if it isn't in the form asked for;
   where changing the form IS the question, the form has to be right.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"linear-path-mixed-student-quiz", title:"Linear Path: Mixed", short:"Mixed", mastery:"linear-path-mixed" }, window.LPQ || {});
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
const SETQ = { pred:false, what:true, hard:false, lev:"mix" };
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
ENG.af = (function(HOOK){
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

  /* ================= relate/stories.js: the story bank (shared by the Linear and Non-linear series) =================
     After util.js. Two lists so far; Phase 9 brings the stories of Walk the Graph in as well.
       EVERY   y = mx: "for every"        START   y = mx + c: a start and a step (up, or down)
     sub the subject · t the name on the card · say(m, c) the story in words · x, y { n the quantity, u its unit (many), one the unit (one), s the unit written after a number, $ money }
     m, c numbers to choose from · X how far along the graph goes · per what the gradient's unit is · joined can x be anything in between? (why: the reason)
     zero what it means when y is 0 · stop where the story stops making sense · tool a tool on this site that shows the same relationship
     Made-up numbers are made up. Facts: 100 cm in a metre; π ≈ 3.14; the air is on average about 6.5 °C colder for each km up (Penn State METEO 3). */
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const EVERY = [
    { id:"pay", sub:"Work", t:"A casual job", say:m => `A casual job pays $${m} an hour.`, x:{ n:"hours worked", u:"hours", one:"hour" }, y:{ n:"pay", $:1 }, m:[24, 25, 26, 28, 30], X:6, per:"dollars per hour", tool:["Earning Money", TL("stage-5/number/earning-money")] },
    { id:"ohm", sub:"Science", t:"A resistor", say:m => `A resistor needs ${m} volts for every amp of current.`, x:{ n:"current", u:"amps", one:"amp" }, y:{ n:"voltage", u:"volts", s:"V" }, m:[4, 5, 6], X:6, per:"volts per amp" },
    { id:"map", sub:"Geography", t:"A map", say:m => `On this map, 1 cm stands for ${m} km.`, x:{ n:"distance on the map", u:"cm", one:"cm" }, y:{ n:"distance on the ground", u:"km", s:"km" }, m:[2, 4, 5], X:6, per:"kilometres per centimetre" },
    { id:"run", sub:"PDHPE", t:"A steady run", say:m => `A runner goes ${m} metres every second.`, x:{ n:"time", u:"seconds", one:"second" }, y:{ n:"distance", u:"metres", s:"m" }, m:[3, 4, 5], X:6, per:"metres per second" },
    { id:"tempo", sub:"Music", t:"A song", say:m => `A song has ${m} beats every minute.`, x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"beats", u:"beats" }, m:[60, 90, 120], X:5, per:"beats per minute" },
    { id:"flour", sub:"Food technology", t:"A recipe", say:m => `A recipe needs ${m} g of flour for every serve.`, x:{ n:"serves", u:"serves", one:"serve" }, y:{ n:"flour", u:"grams", s:"g" }, m:[50, 60, 75], X:6, per:"grams per serve" },
    { id:"unit", sub:"Measurement", t:"Metres and centimetres", say:() => `Every metre is 100 centimetres.`, x:{ n:"length in metres", u:"metres", one:"metre" }, y:{ n:"length in centimetres", u:"centimetres", s:"cm" }, m:[100], X:5, per:"centimetres per metre", tool:["Unit Conversion", TL("stage-4/measurement-space/unit-conversion-number-line")] },
    { id:"pi", sub:"Measurement", t:"Circles", say:() => `Every circle is about 3.14 times as far around as it is across.`, x:{ n:"diameter", u:"cm", one:"cm" }, y:{ n:"circumference", u:"cm", s:"cm" }, m:[3.14], X:5, per:"cm around for each cm across: that is π", tool:["Circumference of a Circle", TL("stage-4/measurement-space/circumference-of-a-circle")] },
    { id:"dive", sub:"PDHPE", t:"A scuba dive", say:m => `A diver goes down ${Math.abs(m)} metres every minute.`, x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"height above the surface", a:"height", u:"metres", s:"m" }, m:[-6, -8, -10], X:4, per:"metres per minute" }
  ];
  const START = [
    { id:"taxi", sub:"Everyday", t:"A taxi", say:(m, c) => `A taxi costs $${c} to get in, then $${m} for every kilometre.`, x:{ n:"distance", u:"kilometres", one:"kilometre" }, y:{ n:"cost", $:1 }, m:[2, 3], c:[4, 5, 6], X:10, per:"dollars per kilometre", start:"the cost before you have gone anywhere", joined:true, why:"A trip can be 2½ km long, so the points in between count too: join them.", stop:"It works for any trip the taxi will take.", tool:["Commission and retainers", TL("stage-5/number/commission-piecework-royalties")] },
    { id:"plant", sub:"Science", t:"A seedling", say:(m, c) => `A seedling is ${c} cm tall. It grows ${m} cm every week.`, x:{ n:"time", u:"weeks", one:"week" }, y:{ n:"height", u:"cm", s:"cm" }, m:[2, 3], c:[4, 5, 6], X:8, per:"centimetres per week", start:"its height on the first day", joined:true, why:"It is growing all the time, so the points in between count too: join them.", stop:"It won’t keep growing like this for ever." },
    { id:"shirt", sub:"Design and technology", t:"Printing T-shirts", say:(m, c) => `Printing T-shirts costs $${c} to set up, then $${m} a shirt.`, x:{ n:"shirts", u:"shirts", one:"shirt" }, y:{ n:"cost", $:1 }, m:[5, 6, 8], c:[20, 30], X:10, per:"dollars per shirt", start:"the cost of setting up, before any shirts", joined:false, why:"You can’t print half a shirt, so only the dots are real. A faint line shows that they line up.", stop:"Only whole numbers of shirts make sense." },
    { id:"save", sub:"Commerce", t:"Saving up", say:(m, c) => `You have $${c} and save $${m} every week.`, x:{ n:"time", u:"weeks", one:"week" }, y:{ n:"savings", $:1 }, m:[10, 15, 20], c:[30, 40, 50], X:8, per:"dollars per week", start:"what you have now", joined:false, why:"The money goes in once a week and nothing happens in between, so only the dots are real. A faint line shows that they line up.", stop:"It works for as long as you keep saving.", tool:["Paying Over Time", TL("stage-5/number/paying-over-time")] },
    { id:"candle", down:true, sub:"Science", t:"A candle", say:(m, c) => `A candle is ${c} cm tall. It burns down ${Math.abs(m)} cm every hour.`, x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"height", u:"cm", s:"cm" }, mc:[[-2, 16], [-2, 12], [-3, 24], [-3, 18]], per:"centimetres per hour", start:"its height when it is lit", joined:true, why:"It is burning all the time, so the points in between count too: join them.", zero:"the candle has burned away", stop:"After that the line would go below 0, but a candle can’t. The model stops there." },
    { id:"tank", down:true, sub:"Geography", t:"A rainwater tank in a drought", say:(m, c) => `A tank holds ${vs(c)} litres. The garden uses ${vs(Math.abs(m))} litres a day, and there is no rain.`, x:{ n:"time", u:"days", one:"day" }, y:{ n:"water left", u:"litres", s:"L" }, mc:[[-200, 1200], [-200, 1600], [-250, 1500], [-250, 2000]], per:"litres per day", start:"the water in the tank at first", joined:true, why:"Water can be used at any time, so the points in between count too: join them.", zero:"the tank is empty", stop:"After that the line would go below 0, but a tank can’t. The model stops there." },
    { id:"phone", down:true, sub:"Technology", t:"A phone battery", say:(m, c) => `A phone starts the day at ${c}%. It uses ${Math.abs(m)}% every hour.`, x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"battery left", u:"%", s:"%" }, mc:[[-10, 80], [-10, 100], [-15, 90], [-20, 100]], per:"per cent per hour", start:"the charge at the start of the day", joined:true, why:"It is running down all the time, so the points in between count too: join them.", zero:"the battery is flat", stop:"After that the line would go below 0%, but a battery can’t. The model stops there." },
    { id:"novel", down:true, sub:"English", t:"Reading a novel", say:(m, c) => `A novel has ${c} pages. You read ${Math.abs(m)} pages every night.`, x:{ n:"nights", u:"nights", one:"night" }, y:{ n:"pages left", u:"pages" }, mc:[[-30, 240], [-40, 240], [-25, 200], [-40, 320]], per:"pages per night", start:"the length of the novel", joined:false, why:"You read once a night, so only the dots are real. A faint line shows that they line up.", zero:"you have finished the novel", stop:"After that the line would go below 0 pages. The model stops there." },
    { id:"climb", down:true, below:true, sub:"Geography", t:"Climbing a mountain", say:(m, c) => `It is ${c} °C at the bottom of a mountain. The air is about ${Math.abs(m)} °C colder for every kilometre you climb.`, x:{ n:"height climbed", u:"kilometres", one:"kilometre" }, y:{ n:"temperature", u:"°C", s:"°C" }, mc:[[-6, 12], [-6, 18], [-6, 24]], per:"degrees per kilometre", start:"the temperature at the bottom", joined:true, why:"You pass through every height on the way up, so the points in between count too: join them.", zero:"water starts to freeze", stop:"Higher up it is below 0 °C, and that does make sense: the line goes on." }
  ];


  /* ================= relate/cases.js: a story seen part of the way through, and totals made of two things (shared by the Linear and Non-linear series) =================
     After stories.js.
       PHOTO   a story from START seen in one photo (one) or two (two): no start is given.  one: [[m, c, x]], two: [[m, c, x1, x2]] · see(M, x, y), see2(x, y, x2, y2) the words · ask0 the question about the start · ph the caption of a photo
       MIX     two kinds of thing that make a total exactly: a each for x, b each for y, T the totals.  v(n) the total with its unit · each(1 or 2) what one of them is worth
     Made-up numbers are made up. Facts: an AFL goal is 6 points and a behind is 1; a minim lasts 2 beats and a crotchet 1; basketball baskets from the field are worth 2 or 3. */
  const Hs = (n, one, many) => `${vs(n)} ${n === 1 ? one : many}`;
  const PHOTO = [
    { id:"candle", one:[[-2, 20, 3], [-3, 24, 4], [-2, 16, 5], [-2, 18, 4]], two:[[-2, 20, 3, 7], [-3, 24, 2, 6], [-2, 16, 2, 5]], see:(M, x, y) => `A candle burns down ${M} cm every hour. This photo was taken when it had been burning for ${Hs(x, "hour", "hours")}. It is ${y} cm tall.`, see2:(x, y, X, Y) => `Two photos of the same candle. After ${Hs(x, "hour", "hours")} it is ${y} cm tall. After ${Hs(X, "hour", "hours")} it is ${Y} cm tall. It burns at a steady rate.`, ask0:"How tall was it when it was lit?" },
    { id:"plant", one:[[3, 5, 4], [2, 6, 5], [3, 4, 3]], two:[[3, 5, 2, 5], [2, 6, 3, 7], [3, 4, 1, 5]], see:(M, x, y) => `A seedling grows ${M} cm every week. This photo was taken after ${Hs(x, "week", "weeks")}. It is ${y} cm tall.`, see2:(x, y, X, Y) => `Two photos of the same seedling. After ${Hs(x, "week", "weeks")} it is ${y} cm tall. After ${Hs(X, "week", "weeks")} it is ${Y} cm tall. It grows at a steady rate.`, ask0:"How tall was it at the start?" },
    { id:"taxi", one:[[3, 4, 6], [2, 6, 7], [3, 5, 4]], two:[[3, 4, 3, 7], [2, 6, 4, 9], [3, 5, 2, 6]], see:(M, x, y) => `A taxi charges $${M} for every kilometre, plus an amount to get in. A ${x} km trip cost $${y}.`, see2:(x, y, X, Y) => `Two trips in the same taxi. A ${x} km trip cost $${y}. A ${X} km trip cost $${Y}. Every kilometre costs the same.`, ask0:"How much is it just to get in?" },
    { id:"phone", one:[[-10, 80, 3], [-15, 90, 2], [-20, 100, 3]], two:[[-10, 80, 3, 5], [-15, 90, 1, 4], [-10, 100, 2, 6]], see:(M, x, y) => `A phone uses ${M}% of its battery every hour. ${cap(Hs(x, "hour", "hours"))} into the day it is at ${y}%.`, see2:(x, y, X, Y) => `${cap(Hs(x, "hour", "hours"))} into the day, a phone is at ${y}%. ${cap(Hs(X, "hour", "hours"))} into the day, it is at ${Y}%. It runs down at a steady rate.`, ask0:"What was it at when the day began?" },
    { id:"tank", one:[[-200, 1200, 2], [-250, 2000, 4], [-200, 1600, 5]], two:[[-200, 1200, 2, 5], [-250, 2000, 2, 6], [-200, 1600, 3, 7]], see:(M, x, y) => `There is no rain, and a garden uses ${vs(M)} litres a day from a tank. After ${Hs(x, "day", "days")} there are ${vs(y)} litres left.`, see2:(x, y, X, Y) => `There is no rain, and a garden uses the same amount from a tank every day. After ${Hs(x, "day", "days")} there are ${vs(y)} litres left. After ${Hs(X, "day", "days")} there are ${vs(Y)} litres.`, ask0:"How much was in the tank to begin with?" },
    { id:"climb", one:[[-6, 18, 2], [-6, 24, 3], [-6, 12, 1]], two:[[-6, 18, 1, 3], [-6, 24, 1, 3], [-6, 12, 1, 3]], see:(M, x, y) => `The air is about ${M} °C colder for every kilometre you climb. When you have climbed ${x} km, it is ${y} °C.`, see2:(x, y, X, Y) => `On the way up a mountain, it is ${vs(y)} °C when you have climbed ${x} km, and ${vs(Y)} °C when you have climbed ${X} km. It gets colder at a steady rate.`, ask0:"What is the temperature at the bottom?" }
  ].map(p => Object.assign(p, { s:START.find(s => s.id === p.id) }));
  const MIX = [
    { id:"pies", sub:"Commerce", t:"At the canteen", x:{ n:"pies", one:"pie" }, y:{ n:"drinks", one:"drink" }, a:3, b:2, T:[24, 18, 30], v:n => `$${vs(n)}`, say:T => `Pies are $3 and drinks are $2. Spend exactly $${T}.`, do:"spend", each:i => i === 1 ? "$3 for each pie" : "$2 for each drink" },
    { id:"notes", sub:"Music", t:"Filling the beats", x:{ n:"minims", one:"minim" }, y:{ n:"crotchets", one:"crotchet" }, a:2, b:1, T:[8, 12, 10], v:n => Hs(n, "beat", "beats"), say:T => `A minim lasts 2 beats and a crotchet lasts 1 beat. Fill exactly ${T} beats.`, do:"fill", each:i => i === 1 ? "2 beats for each minim" : "1 beat for each crotchet" },
    { id:"hoops", sub:"PDHPE", t:"Basketball", x:{ n:"2-pointers", one:"2-pointer" }, y:{ n:"3-pointers", one:"3-pointer" }, a:2, b:3, T:[24, 18, 30], v:n => Hs(n, "point", "points"), say:T => `A basket is worth 2 points or 3 points. Score exactly ${T} points.`, do:"score", each:i => i === 1 ? "2 points for each 2-pointer" : "3 points for each 3-pointer" },
    { id:"cash", sub:"Commerce", t:"The right money", x:{ n:"$5 notes", one:"$5 note" }, y:{ n:"$2 coins", one:"$2 coin" }, a:5, b:2, T:[30, 20, 40], v:n => `$${vs(n)}`, say:T => `You have plenty of $5 notes and $2 coins. Pay exactly $${T}.`, do:"pay", each:i => i === 1 ? "$5 for each note" : "$2 for each coin" },
    { id:"fence", sub:"Design and technology", t:"A fence", x:{ n:"3 m panels", one:"3 m panel" }, y:{ n:"4 m panels", one:"4 m panel" }, a:3, b:4, T:[24, 36], v:n => `${vs(n)} m`, say:T => `Fence panels are 3 m or 4 m long. Make a fence exactly ${T} m long.`, do:"cover", each:i => i === 1 ? "3 m for each short panel" : "4 m for each long panel" },
    { id:"seats", sub:"Food technology", t:"A school dinner", x:{ n:"square tables", one:"square table" }, y:{ n:"round tables", one:"round table" }, a:4, b:5, T:[40, 60], v:n => Hs(n, "seat", "seats"), say:T => `Square tables seat 4 and round tables seat 5. Seat exactly ${T} people.`, do:"fill", each:i => i === 1 ? "4 seats for each square table" : "5 seats for each round table" },
    { id:"afl", sub:"PDHPE", t:"An AFL score", x:{ n:"goals", one:"goal" }, y:{ n:"behinds", one:"behind" }, a:6, b:1, T:[30, 24, 36], v:n => Hs(n, "point", "points"), say:T => `A goal is 6 points and a behind is 1 point. Score exactly ${T} points.`, do:"score", each:i => i === 1 ? "6 points for each goal" : "1 point for each behind" }
  ];
  /* the whole-number pairs that make the total */
  const pairsOf = (a, b, T) => { const P = []; for(let x = 0; x * a <= T; x++) if((T - a * x) % b === 0) P.push([x, (T - a * x) / b]); return P; };


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const STORE = "mmt.anyPointAnyForm.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"From any point", 2:"Two points", 3:"General form", 4:"Which form?", 5:"Two lines" };
  const SET0 = { tab:1, lvl:"a", k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", form:"frac", pred:true, find:true, what:true };
  const LVN = { a:"Sweet", b:"Mild", c:"Medium", d:"Spicy" }, LVL = () => S.set.lvl;
  const REVEAL = ["other", "start", "grad", "xi", "yi", "ends", "eq", "swap", "tidy"];

  /* ---------------- the numbers for each level ---------------- */
  /* Sweet: whole-number gradients · Mild: the same, with negative numbers everywhere · Medium: fractions · Spicy: fractions, and working backwards */
  const GW = [[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1]], GF = [[1, 2], [-1, 2], [3, 2], [-3, 2], [1, 3], [-1, 3], [2, 3], [-2, 3], [4, 3], [-4, 3], [3, 4], [-3, 4]];
  const gradL = l => rat(...pick(l === "a" || l === "b" ? GW : GF)), inWin = p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 6, isP = p => isInt(p[0]) && isInt(p[1]);
  const perpOf = m => perpR(m), mix = (k, l) => k === "mix" ? pick(l) : k;
  /* the grid points of a line that are on the plane */
  const gridOf = (L, X, Y) => { const a = []; for(let x = -(X || 7); x <= (X || 7); x++){ const y = yOf(L, x); if(isInt(y) && Math.abs(y) <= (Y || 6)) a.push([x, Math.round(y)]); } return a; };
  /* a point and a gradient: the point is never on an axis, and Mild has a negative number in it */
  function makePt(l){
    for(let i = 0; i < 600; i++){
      const m = gradL(l), P = l === "a" ? [rnd(1, 5), rnd(1, 5)] : [rnd(-5, 5), rnd(-5, 5)]; if(!P[0] || !P[1] || P[0] === P[1] || P[0] === -P[1]) continue; if(l !== "a" && P[0] > 0 && P[1] > 0) continue;
      const L = thruL(m, P), g = gridOf(L); if(Math.abs(L.c.v) > 9 || L.c.n === 0 || l !== "d" && !isInt(L.c.v) || g.length < 3 && l !== "d") continue; if(l === "a" && Math.abs(L.c.v) > 8) continue; return { m, P };
    }
    return { m:rat(2, 1), P:[-2, 1] };
  }
  function makeTwo(l){
    for(let i = 0; i < 800; i++){
      const { m, P } = makePt(l), k = pick([2, 3, -2, -3, 4, 1]) * m.d, Q = [P[0] + k, r6(P[1] + m.v * k)]; if(!inWin(Q) || !isP(Q) || Math.abs(k) < 2 || Q[0] === 0 || Q[1] === 0) continue; if(l === "a" && (Q[0] < 0 || Q[1] < 0)) continue; const L = thruL(m, P); if(!isInt(L.c.v) && l !== "d") continue;
      return P[0] < Q[0] ? { A:P, B:Q } : { A:Q, B:P };
    }
    return { A:[-2, 1], B:[2, 5] };
  }
  /* A is known, the second point is (x, k): find k */
  function makeBack(l){ for(let i = 0; i < 600; i++){ const { m, P } = makePt(l === "a" ? "b" : l), n = pick([2, 3, -2, -3, 4]) * m.d, B = [P[0] + n, r6(P[1] + m.v * n)]; if(!inWin(B) || !isP(B) || Math.abs(n) < 2 || Math.abs(n) > 6 || Math.abs(B[1]) < 1) continue; return { A:P, x:B[0], m }; } return { A:[-1, -2], x:3, m:rat(2, 1) }; }
  /* a general form whose intercepts are on the plane; whole numbers for Sweet and Mild */
  function makeGen(l){
    for(let i = 0; i < 900; i++){
      const wh = l === "a" || l === "b", a = rnd(1, wh ? 4 : 6), b = rnd(1, wh ? 4 : 6) * (Math.random() < .5 ? 1 : -1), c = wh ? pick([1, 2, 3, 4]) * a / gcd(a, b) * Math.abs(b) * (Math.random() < .5 ? 1 : -1) : rnd(2, 15) * (Math.random() < .5 ? 1 : -1);
      if(gcd(gcd(a, b), c) !== 1 || a === Math.abs(b)) continue; const xi = -c / a, yi = -c / b; if(Math.abs(xi) > 6.5 || Math.abs(yi) > 5.6 || Math.abs(xi) < 1 || Math.abs(yi) < 1 || Math.abs(xi) === Math.abs(yi) && wh) continue;
      if(wh && !(isInt(xi) && isInt(yi)) || !wh && (!(isInt(xi) || isInt(yi)) || l === "c" && !isInt(xi * 2) || !isInt(yi * 12) || Math.abs(b) > 5)) continue; if(l === "a" && !(xi > 0 && yi > 0)) continue; return { g:{ a, b, c } };
    }
    return { g:{ a:3, b:-2, c:6 } };
  }
  /* y = mx + c to be written in general form */
  function makeTo(l){
    for(let i = 0; i < 600; i++){ const m = l === "a" || l === "b" ? rat(...pick(l === "a" ? GW : GF.slice(0, 8))) : rat(...pick(GF)), c = l === "d" ? rat(pick([-5, -3, -1, 1, 3, 5]), pick([2, 3, 4])) : toR(rnd(-5, 5)); if(!c.n || Math.abs(c.v) > 5 || l === "a" && Math.abs(m.v) === 1) continue; const L = { m, c }, g = genOf(L); if(g.a > 12 || Math.abs(g.b) > 12) continue; return { L }; }
    return { L:LN(rat(2, 3), -1) };
  }
  const FORMS = ["gi", "pg", "gen"];
  /* a point to write the point–gradient form from: a grid point off the axes */
  const ptFor = (L, not) => { const g = gridOf(L, 6, 5).filter(p => p[0] && p[1] && p[0] !== p[1] && !(not && eqP(p, not))); return g.length ? pick(g) : null; };
  /* the three ways of writing one line; sometimes one of them has a slip in it and is another line */
  function makeCoats(l){
    for(let i = 0; i < 900; i++){
      const L = l === "a" ? { m:gradL("a"), c:toR(rnd(-5, 5)) } : Object.assign({}, lineOf(makeGen(l === "d" ? "c" : "b").g)); if(!L.c.n || Math.abs(L.m.v) > 3 || !isInt(L.c.v) && l !== "d") continue; const P = ptFor(L), xi = xIntOf(L); if(!P || Math.abs(xi.v) > 6.8 || Math.abs(L.c.v) > 5.8) continue;
      const odd = l === "a" ? Math.random() < .3 : Math.random() < .45, w = odd ? pick(["pg", "gen"]) : "", g = genOf(L), X = w === "pg" ? thruL(L.m, [-P[0], P[1]]) : w === "gen" ? lineOf({ a:g.a, b:-g.b, c:g.c }) : null; if(X && (Math.abs(X.c.v) > 8 || sameL(X, L))) continue; return { L, P, odd:w };
    }
    return { L:LN(-2, 4), P:[3, -2], odd:"" };
  }
  function makeDraw(l){
    for(let i = 0; i < 900; i++){
      const f = pick(l === "a" ? ["gi", "gi", "gen", "pg"] : ["pg", "gen", "gen", "gi"]), L = f === "gen" ? lineOf(makeGen(l).g) : f === "pg" ? (z => thruL(z.m, z.P))(makePt(l === "a" ? "a" : l)) : { m:gradL(l), c:toR(rnd(-4, 5)) }; if(gridOf(L).length < 3 || Math.abs(L.m.v) > 4) continue; const P = f === "pg" ? ptFor(L) : null; if(f === "pg" && !P) continue; const q = { L, f, P }; if(easyOf(q).length < 2) continue; return q;
    }
    return { L:lineOf({ a:2, b:3, c:-6 }), f:"gen", P:null };
  }
  /* the easy points of a line for the form it is written in: what the equation shows you first */
  function easyOf(q){
    const L = q.L, G1 = gridOf(L), ok = p => p && isP(p) && inWin(p), step = p => [1, -1].map(s => [p[0] + s * L.m.d, r6(p[1] + s * L.m.n)]).find(ok);
    if(q.f === "gi"){ const S0 = [0, L.c.v], a = isInt(L.c.v) ? S0 : null; if(!a) return G1.slice(0, 2); const b = step(a); return b ? [a, b] : G1.slice(0, 2); }
    if(q.f === "pg"){ const b = step(q.P); return b ? [q.P, b] : G1.slice(0, 2); }
    const x = xIntOf(L), a = [r6(x.v), 0], b = [0, r6(L.c.v)], I = [a, b].filter(ok); if(I.length === 2 && !eqP(a, b)) return [b, a]; const near = G1.filter(p => !I.some(z => eqP(z, p))).sort((p, r) => Math.abs(p[0]) - Math.abs(r[0])); return I.concat(near).slice(0, 2);
  }

  /* ---------------- two lines ---------------- */
  /* a line written in one of the forms: { L, f, P } */
  const wr = (L, f) => { if(L.k) return { L, f:"gen" }; const P = f === "pg" ? ptFor(L) : null; return { L, f:f === "pg" && !P ? "gi" : f, P }; };
  const fH = (z, o) => formH(z.f, z.L, z.P, o), fT = (z, o) => formT(z.f, z.L, z.P, o);
  const FP = { a:[["gi", "gi"], ["gi", "pg"], ["pg", "gi"]], b:[["gi", "gen"], ["gen", "gi"], ["pg", "gi"]], c:[["gen", "gen"], ["gen", "pg"], ["pg", "gen"], ["gen", "gi"]], d:[["gen", "gen"], ["gen", "pg"], ["pg", "gen"]] };
  function relOf(A, B){ if(sameL(A, B)) return "same"; if(A.k || B.k) return A.k && B.k ? "par" : (A.k ? B : A).m.n === 0 ? "perp" : "no"; return eqR(A.m, B.m) ? "par" : A.m.n && B.m.n && eqR(B.m, perpOf(A.m)) ? "perp" : "no"; }
  function makeSay(l){
    for(let i = 0; i < 900; i++){
      const t = pick(l === "a" ? ["par", "perp", "minus", "flip"] : ["par", "perp", "perp", "flip", "minus", "same", "lu"]);
      if(t === "lu"){ const A = UP(pick([-4, -3, 2, 3, 4, 5])), B = LN(0, pick([-3, -2, 2, 3, 4])), W = [{ L:A, f:"gi" }, { L:B, f:"gi" }].map(z => l === "c" || l === "d" ? Object.assign(z, { f:"gen" }) : z), s = Math.random() < .5; return { t, A:W[s ? 0 : 1], B:W[s ? 1 : 0] }; }
      const m = rat(...pick(l === "a" ? GW.concat([[1, 2], [-1, 2]]) : GW.slice(1, 3).concat(GF))), m2 = t === "par" || t === "same" ? m : t === "perp" ? perpOf(m) : t === "flip" ? rat(m.d, m.n) : rat(-m.n, m.d); if(Math.abs(m2.v) > 4 || Math.abs(m.v) > 4 || (t === "flip" || t === "minus") && Math.abs(m.v) === 1) continue;
      const c1 = rnd(-4, 4), c2 = t === "same" ? c1 : rnd(-4, 4); if(t !== "same" && c1 === c2) continue; const A = LN(m, c1), B = LN(m2, c2), F2 = pick(FP[l]), za = wr(A, F2[0]), zb = wr(B, F2[1]); if(t === "same" && za.f === zb.f) continue; const X = crossOf(A, B); if(X && (Math.abs(X[0]) > 5.5 || Math.abs(X[1]) > 4.6)) continue; return { t, A:za, B:zb };
    }
    return { t:"perp", A:{ L:lineOf({ a:2, b:3, c:-6 }), f:"gen" }, B:{ L:LN(rat(3, 2), -4), f:"pg", P:[4, 2] } };
  }
  function makeFind(l){
    for(let i = 0; i < 900; i++){
      const rel = pick(["par", "perp"]), f = pick(l === "a" ? ["gi"] : l === "b" ? ["gi", "gen"] : ["gen", "pg", "gen"]), m = rat(...pick(l === "a" || l === "b" ? GW : GF.concat(GW.slice(1, 3)))), A = LN(m, rnd(-4, 4)), w = rel === "par" ? m : perpOf(m); if(Math.abs(w.v) > 3.1) continue;
      const P = [pick([-5, -4, -3, -2, 2, 3, 4, 5]), pick([-4, -3, -2, 2, 3, 4])], B = thruL(w, P); if(Math.abs(B.c.v) > 6 || B.c.n === 0 || l !== "d" && !isInt(B.c.v) || Math.abs(yOf(A, P[0]) - P[1]) < 1e-9 || P[0] === P[1] || l === "a" && P[0] < 0) continue; const X = crossOf(A, B); if(X && (Math.abs(X[0]) > 6 || Math.abs(X[1]) > 5)) continue; return { rel, A:wr(A, f), P };
    }
    return { rel:"perp", A:{ L:lineOf({ a:2, b:3, c:-6 }), f:"gen" }, P:[4, 1] };
  }
  /* kx + by + c = 0 has to be parallel or perpendicular to a line: find k */
  function makeK(l){
    for(let i = 0; i < 600; i++){
      const rel = pick(["par", "perp"]), m = rat(...pick(GW.concat(GF))), w = rel === "par" ? m : perpOf(m), b = pick([2, 3, 4, -2, -3]), k = -b * w.v, y0 = pick([-3, -2, 1, 2, 3]); if(!isInt(k) || k === 0 || Math.abs(k) > 9 || Math.abs(w.v) > 4 || Math.abs(m.v) > 4) continue; const A = LN(m, rnd(-3, 3)); if(A.c.v === y0) continue; return { rel, A:wr(A, l === "a" || l === "b" ? "gi" : pick(["gi", "gen"])), b, c:-b * y0, k:Math.round(k) };
    }
    return { rel:"perp", A:{ L:LN(2, 1), f:"gi" }, b:2, c:-6, k:1 };
  }

  /* ---------------- the first question on each tab, and new ones ---------------- */
  const FIRST = t => ({
    1:() => ({ tab:1, kind:"photo", id:"candle", m:-2, c:20, x:3 }), 2:() => ({ tab:2, kind:"photo2", id:"candle", m:-2, c:20, x:3, X:7 }), 3:() => ({ tab:3, kind:"spend", id:"pies", T:24 }),
    4:() => ({ tab:4, kind:"coats", L:LN(-2, 4), P:[3, -2], odd:"" }), 5:() => ({ tab:5, kind:"say", t:"perp", A:{ L:LN(2, -1), f:"gi" }, B:{ L:LN(rat(-1, 2), 2), f:"pg", P:[-2, 3] } })
  })[t]();
  /* Sweet opens on the first story of the tab; the other levels on a question of their own */
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => LVL() === "a" ? Object.assign(FIRST(t), { lvl:"a" }) : makeQ(t, S.set); });
  let lastId = "";
  const fresh = (list, id) => { const a = list.filter(s => s.id !== lastId && s.id !== id), s = pick(a.length ? a : list); lastId = s.id; return s; };
  const BY = {
    1:{ a:["photo", "photo", "pt"], b:["pt", "pt", "read", "photo"], c:["pt", "read"], d:["pt", "read"] }, 2:{ a:["photo2", "two"], b:["two", "two", "photo2"], c:["two", "two", "back"], d:["two", "back"] },
    3:{ a:["spend"], b:["spend", "gen", "gen", "to"], c:["gen", "to"], d:["gen", "to"] }, 4:{ a:["coats", "draw"], b:["coats", "draw"], c:["coats", "draw"], d:["coats", "draw"] }, 5:{ a:["say", "say", "find"], b:["say", "say", "find"], c:["say", "find"], d:["say", "find", "k"] }
  };
  function makeQ(t, set){
    const l = set.lvl, K = mix(set["k" + t], BY[t][l]); let q;
    if(K === "photo"){ const p = fresh(PHOTO, S.q && S.q.id), z = pick(p.one); q = { id:p.id, m:z[0], c:z[1], x:z[2] }; }
    else if(K === "photo2"){ const p = fresh(PHOTO, S.q && S.q.id), z = pick(p.two); q = { id:p.id, m:z[0], c:z[1], x:z[2], X:z[3] }; }
    else if(K === "spend"){ const p = fresh(MIX, S.q && S.q.id); q = { id:p.id, T:pick(p.T) }; }
    else q = ({ pt:makePt, read:makePt, two:makeTwo, back:makeBack, gen:makeGen, to:makeTo, coats:makeCoats, draw:makeDraw, say:makeSay, find:makeFind, k:makeK })[K](K === "gen" && l === "a" ? "b" : l);
    return Object.assign(q, { tab:t, kind:K, lvl:l });
  }
  const isStory = q => q.kind === "photo" || q.kind === "photo2";
  /* everything a question needs that can be worked out from it */
  function derive(q){
    const K = q.kind;
    if(isStory(q)){
      const ph = PHOTO.find(p => p.id === q.id), s = ph.s, L = LN(q.m, q.c), z = q.m < 0 ? -q.c / q.m : null, X = z != null ? Math.ceil(z) + (s.below ? 2 : 1) : Math.max(s.X, q.X || 0), y = r6(q.m * q.x + q.c), top = Math.max(q.c, q.c + q.m * X), lo = Math.min(0, q.c + q.m * X), R = { ph, s, L, m:q.m, c:q.c, x:q.x, y, P:[q.x, y], X, z, end:z != null && !s.below ? z : X, hi:top * (q.m > 0 ? 1.1 : 1.14), lo:lo < 0 && s.below ? lo * 1.08 : 0 };
      if(K === "photo2"){ R.x2 = q.X; R.y2 = r6(q.m * q.X + q.c); R.Q = [R.x2, R.y2]; } else { const f = d => { const v = r6(y + q.m * d); return q.x + d <= X - .5 && (s.below || v > 0); }, d = [4, 3, 2].find(f) || 2; R.d = d; R.x2 = q.x + d; R.y2 = r6(y + q.m * d); R.Q = [R.x2, R.y2]; }
      return R;
    }
    if(K === "pt" || K === "read"){ const L = thruL(q.m, q.P), m = q.m, s = inWin([q.P[0] + m.d, q.P[1] + m.n]) ? 1 : -1, C = [3, -3, 4, -4, 2, -2, 5, -5, 6, -6].map(d => [q.P[0] + d, r6(q.P[1] + m.v * d)]).filter(inWin).sort((a, b) => { const w = z => Math.min(Math.abs(z[0] - q.P[0]), 4) + Math.min(Math.abs(z[1] - q.P[1]), 3) * 1.1 - (Math.abs(z[0]) < 1 ? 1 : 0); return w(b) - w(a); }); return { L, m, P:q.P, s, Q:C[0] || [q.P[0] + 2, r6(q.P[1] + 2 * m.v)] }; }
    if(K === "two"){ const m = rat(q.B[1] - q.A[1], q.B[0] - q.A[0]), L = thruL(m, q.A); return { L, m, A:q.A, B:q.B, dx:q.B[0] - q.A[0], dy:q.B[1] - q.A[1] }; }
    if(K === "back"){ const run = q.x - q.A[0], rise = r6(q.m.v * run), k = q.A[1] + rise; return { L:thruL(q.m, q.A), m:q.m, A:q.A, B:[q.x, k], run, rise, k }; }
    if(K === "spend"){ const z = MIX.find(p => p.id === q.id), g = { a:z.a, b:z.b, c:-q.T }, L = lineOf(g), pr = pairsOf(z.a, z.b, q.T), xi = q.T / z.a, yi = q.T / z.b; return { z, g, L, pr, xi, yi, uneq:yi / xi > 2.6, dx:pr[1][0] - pr[0][0], dy:pr[1][1] - pr[0][1] }; }
    if(K === "gen"){ const L = lineOf(q.g); return { g:q.g, L, xi:xIntOf(L), yi:L.c }; }
    if(K === "to"){ const g = genOf(q.L); return { L:q.L, g, D:lcm(q.L.m.d, q.L.c.d), P:gridOf(q.L)[0] }; }
    if(K === "coats"){ const g = genOf(q.L), F2 = FORMS.map(f => { const L = q.odd === f ? (f === "pg" ? thruL(q.L.m, [-q.P[0], q.P[1]]) : lineOf({ a:g.a, b:-g.b, c:g.c })) : q.L; return { f, L, P:f === "pg" ? (q.odd === "pg" ? [-q.P[0], q.P[1]] : q.P) : null }; }); return { F:F2, L:q.L, n:q.odd ? 2 : 1 }; }
    if(K === "draw"){ const E = easyOf(q), far = gridOf(q.L).filter(p => !E.some(z => eqP(z, p))).sort((a, b) => Math.min(...E.map(e => dist(e, b))) - Math.min(...E.map(e => dist(e, a))))[0]; return { L:q.L, E, far:far || E[1] }; }
    if(K === "say"){ const A = q.A.L, B = q.B.L, ok = relOf(A, B); return { A, B, ok, X:crossOf(A, B), p:A.k || B.k ? null : mulR(A.m, B.m), lu:!!(A.k || B.k) }; }
    if(K === "find"){ const A = q.A.L, w = q.rel === "par" ? A.m : perpOf(A.m), B = thruL(w, q.P); return { A, B, w, X:crossOf(A, B), P:q.P }; }
    if(K === "k"){ const A = q.A.L, w = q.rel === "par" ? A.m : perpOf(A.m), B = lineOf({ a:q.k, b:q.b, c:q.c }); return { A, B, w, X:crossOf(A, B), y0:r6(-q.c / q.b) }; }
    return {};
  }
  function okQ(q){
    const Ls = [q.L, q.g && lineOf(q.g), q.A && q.A.L, q.B && q.B.L, q.m && q.P && thruL(q.m, q.P)].filter(Boolean);
    if(Ls.some(L => !L.k && (Math.abs(L.m.v) > 10 || Math.abs(L.c.v) > 20) || L.k && Math.abs(L.k.v) > 12)) return { ok:false, msg:"That line would go off the plane. Use a gradient from −10 to 10 and a y-intercept from −20 to 20." };
    return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){
    const A = "MA5-LIN-P-01", t = q.tab;
    return [A, t === 1 ? "Path: find the equation of a line from its gradient and any point on it" : t === 2 ? "Path: find the equation of a line that goes through two points" : t === 3 ? "Path: the general form ax + by + c = 0, and changing between forms" : t === 4 ? "Path: graph lines from equations in any form" : q.kind === "say" ? "Path: decide whether lines are parallel, perpendicular or neither, and justify it" : "Path: parallel and perpendicular lines, from equations in any form", true];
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
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; ~x~ italic */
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
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/\^\{[^}]*\}/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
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
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it. */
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
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000;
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
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : 2; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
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


  /* ================= relate/forms.js: a straight line in any form (shared by the Linear and Non-linear series) =================
     After lines.js. A line is { m, c } or { k }, as in lines.js; a general form is { a, b, c } for ax + by + c = 0, in whole numbers.
       sumH / sumT([[number, "x"], [number, "y"], [number, ""]])   a sum written properly: 3x − 2y + 5 (HTML, or for the board)
       genOf(L) → { a, b, c } with no common factor and a positive x-term (a positive y-term when there is no x)   lineOf(g) → the line   scaleG(g, k)
       genH / genT(g, { eq:true })   3x + 2y − 24 = 0, or with eq 3x + 2y = 24
       pgH / pgT(m, p, { raw, col })   the point–gradient form y − 14 = −2(x − 3).  raw keeps the brackets round a negative: y − (−2) = 3(x − (−1)).  col: the point purple, the gradient orange
       formH / formT(f, L, p, o)   the line in form f: "gi" y = mx + c, "pg" point–gradient from p, "gen" general
       tidyRows(m, p)   from the point–gradient form to y = mx + c, a line of working at a time (HTML)
       toGenRows(L)   from y = mx + c to general form · fromGenRows(g) from general form to y = mx + c
       perpR(m) the perpendicular gradient · thruL(m, p) the line through p · xIntOf(L), cR(L) its intercepts as fractions, or null
       readAny("3x + 2y = 24") → { L, g } or { err }   any form, brackets and fractions too: y − 1 = 2/3(x + 4), x = 3, (y − 1)/2 = x */
  /* on the board a fraction is one small slanted fraction, never a mixed number in front of x: ³⁄₂x, not 1½x */
  const SUPD = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079", digW = (n, S) => String(n).split("").map(d => S ? S[+d] : String.fromCharCode(0x2080 + +d)).join("");
  WT.n = r => r.d === 1 || r.d > 12 || asDec(r) ? numT(r) : VF[Math.abs(r.n) + "/" + r.d] || digW(Math.abs(r.n), SUPD) + "\u2044" + digW(r.d);
  const fracT = r => (r.n < 0 ? MINUS : "") + WT.n(absR(r));
  const mulR = (a, b) => rat(a.n * b.n, a.d * b.d), addR = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), negR = a => rat(-a.n, a.d), subR = (a, b) => addR(a, negR(b));
  const perpR = m => m.n === 0 ? null : rat(-m.d, m.n), thruL = (m, p) => ({ m, c:subR(toR(p[1]), mulR(m, toR(p[0]))) });
  const xIntOf = L => L.k ? L.k : L.m.n === 0 ? null : rat(-L.c.n * L.m.d, L.c.d * L.m.n), cR = L => L.k ? null : L.c;
  function sumW(T, W, o){
    o = o || {}; let h = "";
    T.forEach(([v, x], i) => { const r = toR(v); if(r.n === 0) return; const a = absR(r), t = (x && a.v === 1 ? "" : W.n(a)) + (x ? W.v(x) : ""), s = o.wrap && o.wrap[i] ? o.wrap[i](t) : t; h += h ? ` ${r.n < 0 ? MINUS : "+"} ${s}` : (r.n < 0 ? MINUS : "") + s; });
    return h || "0";
  }
  const nwE = h => `<span class="nw eqn">${h}</span>`, sumH = (T, o) => sumW(T, WH, o), sumT = (T, o) => sumW(T, WT, o);
  const lcm = (a, b) => a / gcd(a, b) * b;
  function genOf(L){
    let g; if(L.k) g = [L.k.d, 0, -L.k.n]; else { const D = lcm(L.m.d, L.c.d); g = [L.m.n * D / L.m.d, -D, L.c.n * D / L.c.d]; }
    const z = gcd(gcd(Math.abs(g[0]), Math.abs(g[1])), Math.abs(g[2])) || 1, s = g[0] < 0 || g[0] === 0 && g[1] < 0 ? -1 : 1, q = g.map(v => { const w = s * v / z; return w === 0 ? 0 : w; }); return { a:q[0], b:q[1], c:q[2] };
  }
  const lineOf = g => g.b === 0 ? { k:rat(-g.c, g.a) } : { m:rat(-g.a, g.b), c:rat(-g.c, g.b) }, scaleG = (g, k) => ({ a:g.a * k, b:g.b * k, c:g.c * k });
  const genW = (g, o, W) => o && o.eq ? sumW([[g.a, "x"], [g.b, "y"]], W) + " = " + ((-g.c < 0 ? MINUS : "") + W.n(absR(toR(g.c)))) : sumW([[g.a, "x"], [g.b, "y"], [g.c, ""]], W) + " = 0";
  const genH = (g, o) => nwE(genW(g, o, WH)), genT = (g, o) => genW(g, o, WT);
  /* the point–gradient form. P is the wrapper for the point's numbers (purple) */
  function pgW(m, p, o, W, P){
    o = o || {}; const pu = s => o.col ? P(s) : s, st = s => o.col ? W.step(s) : s, neg = m.n < 0, a = absR(m), X = W.v("x"), Y = W.v("y");
    const sh = (v, t) => { const r = toR(v); if(r.n === 0 && !o.raw) return t; return o.raw && r.n < 0 ? `${t} ${MINUS} (${pu(MINUS + W.n(absR(r)))})` : `${t} ${r.n < 0 ? "+" : MINUS} ${pu(W.n(absR(r)))}`; };
    const l = sh(p[1], Y), r = sh(p[0], X); if(m.n === 0) return `${l} = 0`; const k = a.v === 1 ? (neg ? st(MINUS) : "") : st((neg ? MINUS : "") + W.n(a));
    return `${l} = ${k}${r === X || !k ? r : `(${r})`}`;
  }
  const PWH = s => `<span class="cTimes">${s}</span>`, PWT = s => `[p]${s}[/]`, pgH = (m, p, o) => nwE(pgW(m, p, o, WH, PWH)), pgT = (m, p, o) => pgW(m, p, o, WT, PWT);
  const formH = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqH(L, o) : f === "pg" ? pgH(L.m, p, o) : genH(genOf(L), o), formT = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqT(L, o) : f === "pg" ? pgT(L.m, p, o) : genT(genOf(L), o);
  function tidyRows(m, p, o){
    const L = thruL(m, p), y0 = toR(p[1]), mx = negR(mulR(m, toR(p[0]))), R = [pgH(m, p, o)], left = sumH([[1, "y"], [negR(y0), ""]]);
    if(m.n !== 0 && y0.n !== 0 && mx.n !== 0 && Math.abs(m.v) !== 1 || m.v === -1 && y0.n !== 0 && mx.n !== 0) R.push(nwE(`${left} = ${sumH([[m, "x"], [mx, ""]])}`));
    R.push(eqH(L, { col:o && o.end })); return R;
  }
  function toGenRows(L){
    const g = genOf(L), R = [eqH(L)]; if(L.k){ R.push(genH(g)); return R; } const D = lcm(L.m.d, L.c.d); if(D > 1) R.push(nwE(`${sumH([[D, "y"]])} = ${sumH([[L.m.n * D / L.m.d, "x"], [L.c.n * D / L.c.d, ""]])}`)); R.push(genH(g)); return R;
  }
  function fromGenRows(g){
    const R = [genH(g)], s = g.b < 0 ? 1 : -1, b = Math.abs(g.b); if(!g.b){ R.push(eqH(lineOf(g))); return R; } if(b > 1) R.push(nwE(`${sumH([[b, "y"]])} = ${sumH([[s * g.a, "x"], [s * g.c, ""]])}`)); R.push(eqH(lineOf(g))); return R;
  }
  /* an equation typed by hand, in any form: each side becomes a·x + b·y + c */
  function readAny(t){
    const bad = { err:"Type an equation such as 3x + 2y = 24, or y − 1 = 2(x − 3)." }, pw = { err:"Use x and y only, with no powers." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")");
    if(/\d\s+\d/.test(s)) return bad; s = s.replace(/\s+/g, ""); if(!s) return bad; if(/[a-wz]|\^|²/.test(s)) return pw; if(!s.includes("=")){ if(s.includes("y")) return { err:"There is no = sign. Type an equation such as 3x + 2y = 24." }; s = "y=" + s; } const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    let powErr = false;
    const parse = src => {
      const K = src.match(/\d+\.?\d*|\.\d+|[xy()+\-*/]/g); if(!K || K.join("") !== src) return null; let i = 0;
      const expr = () => { let sg = 1; while(K[i] === "+" || K[i] === "-"){ if(K[i] === "-") sg = -sg; i++; } let v = term(); if(!v) return null; v = v.map(z => z * sg); while(K[i] === "+" || K[i] === "-"){ const o = K[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = v.map((z, j) => z + o * w[j]); } return v; };
      const term = () => { let v = fac(); if(!v) return null; while(i < K.length && K[i] !== "+" && K[i] !== "-" && K[i] !== ")"){ let op = "*"; if(K[i] === "*" || K[i] === "/") op = K[i++]; const w = fac(); if(!w) return null; const kc = z => !z[0] && !z[1]; if(op === "/"){ if(!kc(w)){ powErr = true; return null; } if(!w[2]) return null; v = v.map(z => z / w[2]); } else if(kc(w)) v = v.map(z => z * w[2]); else if(kc(v)){ const q = v[2]; v = w.map(z => z * q); } else { powErr = true; return null; } } return v; };
      const fac = () => { const t = K[i]; if(t == null) return null; if(t === "-"){ i++; const v = fac(); return v && v.map(z => -z); } if(t === "("){ i++; const v = expr(); if(!v || K[i] !== ")") return null; i++; return v; } if(t === "x" || t === "y"){ i++; return t === "x" ? [1, 0, 0] : [0, 1, 0]; } if(/^[\d.]/.test(t)){ i++; return [0, 0, +t]; } return null; };
      const v = expr(); return v && i === K.length ? v : null;
    };
    const A = parse(two[0]), B = parse(two[1]); if(!A || !B) return powErr ? pw : bad;
    const a = r6(A[0] - B[0]), b = r6(A[1] - B[1]), c = r6(A[2] - B[2]), fx = v => { for(let d = 1; d <= 120; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-4 / 60 * d + 1e-9) return rat(Math.round(v * d), d); return rat(Math.round(v * 1000), 1000); };
    if(Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return { err:"That has no x and no y left in it. Type the equation of a line." };
    const L = Math.abs(b) < 1e-9 ? { k:fx(-(A[2] - B[2]) / (A[0] - B[0])) } : { m:fx(-(A[0] - B[0]) / (A[1] - B[1])), c:fx(-(A[2] - B[2]) / (A[1] - B[1])) };
    return { L, g:{ a, b, c } };
  }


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


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const PG0 = `<span class="nw eqn">${LV("y")} ${MINUS} ${LV("y")}<sub>1</sub> = ${LV("m")}(${LV("x")} ${MINUS} ${LV("x")}<sub>1</sub>)</span>`, GEN0 = `<span class="nw eqn">${LV("a")}${LV("x")} + ${LV("b")}${LV("y")} + ${LV("c")} = 0</span>`, GI0 = `<span class="nw eqn">${LV("y")} = ${LV("m")}${LV("x")} + ${LV("c")}</span>`;
  const NM = { gi:"y = mx + c", pg:"point–gradient form", gen:"general form" };
  function stepsFor(add0, q, R, set){
    /* the right answer isn't always first: mixed up, but in the same order every time for the same question */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    ({ photo:stepsPhoto, photo2:stepsPhoto2, pt:stepsPt, read:stepsPt, two:stepsTwo, back:stepsBack, spend:stepsSpend, gen:stepsGen, to:stepsTo, coats:stepsCoats, draw:stepsDraw, say:stepsSay, find:stepsFind, k:stepsK })[q.kind](add, q, R, set);
  }
  const BL = x => `<b class="cStart">${x}</b>`, x_ = LV("x"), y_ = LV("y"), m_ = LV("m"), c_ = LV("c"), ups = v => v < 0 ? "down" : "up", eq = h => `<span class="nw eqn">${h}</span>`;
  const YV = (s, v) => s && s.y.$ ? money(v) : vs(v), YU = (s, v) => s.y.$ ? money(v) : vs(v) + (s.y.s === "%" ? "%" : " " + (s.y.s || s.y.u)), XU = (s, x) => `${vs(x)} ${x === 1 ? s.x.one : s.x.u}`, unH = z => `${z.n}${z.$ ? " ($)" : z.u && z.u !== z.n && !z.n.includes(z.u) ? ` (${z.u})` : ""}`;
  /* the usual slips with a point and a gradient, and never one that is the same line after all (when the gradient is −1, swapping the numbers is) */
  const pgOpts = (m, P) => { const L = thruL(m, P); return uniq([["a", pgH(m, P)]].concat([["b", [-P[0], -P[1]]], ["c", [P[1], P[0]]], ["d", [-P[0], P[1]]], ["e", [P[0], -P[1]]]].filter(z => !sameL(thruL(m, z[1]), L)).map(z => [z[0], pgH(m, z[1])]))).slice(0, 3); };
  const pgWhy = P => ({ d:`Put ${PB(P)} in: is the right side 0? Check the sign in the brackets.`, e:`Put ${PB(P)} in: is the left side 0? Check the sign with ${y_}.` });
  const uniq = o => o.filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i), Pt = p => `<b class="nw cTimes">${PT(p)}</b>`;
  /* a point in a sentence: never split over two lines */
  const PB = p => PT(p).replace(", ", ",\u00a0"), PNB = (n, p) => PN(n, p).replace(", ", ",\u00a0");
  /* a sum with the point's numbers put in: 3 × (−2) + 7 */
  const mul = (m, d) => `${ratH(m)} × ${d < 0 ? `(${vs(d)})` : vs(d)}`;
  const mulH = (a, b) => `${ratH(a)} × ${b.n < 0 ? `(${ratH(b)})` : ratH(b)}`;
  const rowsOf = (rows, o) => rows.map((h, i) => Object.assign({ h }, o || {}, i === rows.length - 1 && !(o && o.noAns) ? { ans:true } : {}));

  /* what the numbers along the bottom are in each story: a time, a distance, a height */
  const wayOf = id => id === "taxi" ? { n:"distance", on:"further than" } : id === "climb" ? { n:"height", on:"higher than" } : { n:"time", on:"after" };
  /* ---------------- tab 1: a story, seen in one photo ---------------- */
  function stepsPhoto(add, q, R, set){
    const { s, ph, m, c, x, y, x2, y2, d, L } = R, P = [x, y], W = wayOf(q.id), M = Math.abs(m), F = v => YU(s, v), pg = pgH(L.m, P, { col:true });
    add("pt", "The photo is a point", `Let ${x_} be the ${s.x.n} and ${y_} the ${s.y.n}. The photo says that ${x_} = ${vs(x)} and ${y_} = ${vs(y)}, so the line goes through ${PB(P)}. Nobody has told us the start.`, { dur:2400, say:`One photo, one point:<br>${Pt(P)}`, w:[{ h:`${Pt(P)} &nbsp;${m_} = ${O(vs(m))}` }] });
    add("other", `Another ${W.n}`, `Go on from the photo, not from the start.`, { dur:1500, ask:{ ms:1500, q:`What is it at ${XU(s, x2)}?`, ok:"a", opts:uniq([["a", F(y2)], ["b", F(r6(y + m * x2))], ["c", F(r6(y + m))], ["d", F(r6(y - m * d))]]).slice(0, 3), why:{ a:`Yes: ${XU(s, x2)} is ${XU(s, d)} ${W.on} the photo, so that is ${vs(d)} steps of ${YV(s, m)} from ${F(y)}.`, b:`That takes ${vs(x2)} steps from the photo. The photo was already at ${vs(x)}, so it is only ${vs(d)} more.`, c:`That is one step on. From ${vs(x)} to ${vs(x2)} is ${vs(d)} steps.`, d:`That goes ${ups(-m)}. This one goes ${ups(m)}.` } }, w:[{ h:eq(`${vs(y2)} ${MINUS} ${PU(vs(y))} = ${O(vs(m))}(${vs(x2)} ${MINUS} ${PU(vs(x))})`), gate:"other", until:"any" }] });
    add("any", `Any ${W.n} at all`, `Now let ${x_} be any ${W.n}, and ${y_} the ${s.y.n} ${W.n === "time" ? "then" : W.n === "height" ? "there" : "for it"}. From the photo, the change across is ${eq(`${x_} ${MINUS} ${vs(x)}`)} and the change ${ups(m)} is ${eq(`${y_} ${MINUS} ${vs(y)}`)}.`, { dur:2600, ask:{ q:"Which equation says it?", ok:"a", opts:[["a", pgH(L.m, P)], ["b", pgH(L.m, [y, x])], ["c", pgH(L.m, [-x, -y])]], why:{ a:`Yes: the change in ${y_} is always the step times the change in ${x_}.`, b:`The two numbers have swapped places. ${F(y)} is ${({ taxi:"a cost", tank:"an amount of water", phone:"a battery level", climb:"a temperature" })[q.id] || "a height"}, so it goes with ${y_}.`, c:`Put the photo in: ${vs(y)} + ${vs(y)} isn’t 0. The change is measured from the photo, so take its numbers away.` } }, w:[{ h:pg, gate:"any" }] });
    add("name", "Point–gradient form", `It is the gradient formula with one of its two points free to move, so (${x_}, ${y_}) can be any point on the line. The point ${PB(P)} is called ${eq(`(${LV("x")}<sub>1</sub>, ${LV("y")}<sub>1</sub>)`)}.`, { dur:1700, say:`${FR(`${LV("y")} ${MINUS} ${vs(y)}`, `${LV("x")} ${MINUS} ${vs(x)}`)} = ${O(vs(m))}<br>is the same as<br>${pg}`, w:[{ h:PG0 }] });
    add("start", "Slide back to the start", `The equation is true for every ${W.n}, so it is true at the start too. Put ${x_} = 0.`, { dur:900, ask:{ ms:2400, q:ph.ask0, ok:"a", opts:uniq([["a", F(c)], ["b", F(y)], ["c", F(r6(y + m * x))], ["d", F(r6(c + m))]]).slice(0, 3), why:{ a:`Yes: go back ${XU(s, x)} from the photo. Going back undoes ${vs(x)} steps of ${YV(s, m)}, so it is ${YV(s, y)} ${m < 0 ? "+" : MINUS} ${YV(s, M * x)}.`, b:`That is the photo, at ${XU(s, x)}. The start is ${vs(x)} steps before it.`, c:`That goes ${vs(x)} steps on. The start is ${vs(x)} steps back.`, d:`That is one step after the start.` } }, w:[{ h:eq(`${x_} = 0: ${y_} = ${BL(vs(c))}`), gate:"start" }] });
    const rows = tidyRows(L.m, P, { col:true, end:true }).slice(1);
    add("tidy", "Tidy it up", `Expand the brackets, then collect the numbers. It is the same line, told from the start: ${eqH(L)}.`, { dur:1500, say:`${pg}<br>tidies up to<br>${eqH(L, { col:true })}`, w:rowsOf(rows) });
    add("live", "Explore", `Drag the photo along the line. What happens to the equation? What never changes?`, { side:slideCard, sideKey:"live" });
  }

  /* ---------------- tab 1: a point and a gradient; or read them from the equation ---------------- */
  function stepsPt(add, q, R, set){
    const { L, m, P } = R, [a, b] = P, col = { col:true }, read = q.kind === "read", nw = v => vs(v), hasN = a < 0 || b < 0;
    const optP = [["a", PT(P)], ["b", PT([-a, -b])], ["c", PT([b, a])]], raw = pgH(m, P, { raw:true, col:true });
    if(read){
      add("see", "Find the point in it", `Compare it with ${PG0}.`, { ask:{ q:"Which point can you see in it?", ok:"a", opts:optP, why:{ a:`Yes: put ${PB(P)} in and both sides are 0, so it is on the line.`, b:`Put it in: is each side 0? ${eq(sumH([[1, "x"], [-a, ""]]))} is 0 when ${x_} = ${nw(a)}.`, c:`The number in the brackets goes with ${x_}, and the other one goes with ${y_}.` } }, w:[{ h:pgH(m, P) }, { h:raw, gate:"see" }] });
      add("grad", "Find the gradient", `The gradient is what the change in ${x_} is multiplied by.`, { ask:{ q:"What is the gradient?", ok:"a", opts:uniq([["a", ratH(m)], ["b", ratH(negR(m))], ["c", nw(-a)], ["d", nw(b)]]).slice(0, 3), why:{ a:`Yes: the number in front of the brackets.`, b:`Check its sign: what is in front of the brackets?`, c:`That is part of the change in ${x_}.`, d:`That belongs to the point.` } }, w:[{ h:eq(`${Pt(P)} &nbsp;${m_} = ${O(ratH(m))}`), gate:"grad" }] });
      add("line", "Draw it", `Start at the point. Then use the gradient to find another one, and draw the line.`, { dur:2600, say:`Start at ${Pt(P)}<br>${m.d === 1 ? `1 across, ${nw(Math.abs(m.n))} ${ups(m.n)}` : `${nw(m.d)} across, ${nw(Math.abs(m.n))} ${ups(m.n)}`}` });
    } else {
      add("pt", "One point, one gradient", `Put in ${PB(P)}. From there, go ${m.d === 1 ? "1" : nw(m.d)} across and ${nw(Math.abs(m.n))} ${ups(m.n)}. There is only one line that does both.`, { dur:2600, say:`${Pt(P)}<br>${m_} = ${O(ratH(m))}`, w:[{ h:eq(`${Pt(P)} &nbsp;${m_} = ${O(ratH(m))}`) }] });
      add("form", "Its equation, from that point", `Let (${x_}, ${y_}) be any other point on the line. ${hasN ? `Taking away a negative number is adding.` : `Look at the changes from ${PB(P)}.`}`, { dur:1800, ask:{ q:"Which equation is it?", ok:"a", opts:pgOpts(m, P), why:{ ...pgWhy(P), a:`Yes: put ${PB(P)} in and both sides are 0.${hasN ? ` ${raw} is the same thing.` : ""}`, b:`Put ${PB(P)} in: are both sides 0? ${eq(sumH([[1, "x"], [a, ""]]))} is ${nw(2 * a)} there.`, c:`The numbers have swapped places: ${nw(a)} goes with ${x_} and ${nw(b)} goes with ${y_}.` } }, w:(hasN ? [{ h:raw, gate:"form" }] : []).concat([{ h:pgH(m, P, col), gate:"form" }]) });
    }
    const cB = addR(toR(b), mulR(m, toR(a))), cC = toR(b - a), w = LN(m, cB), pt2 = LN(m, cC), test = l => { const v = subR(toR(b), toR(0)), z = addR(mulR(m, toR(a)), l.c); return `Check with ${PB(P)}: ${subH(l, a)} is ${ratH(z)}, not ${ratH(v)}.`; }, rows = tidyRows(m, P, { col:true, end:true }).slice(1);
    const opts = [["a", eqH(L)], ["b", eqH(w)], ["c", eqH(pt2)], ["d", eqH(LN(negR(m), L.c))]].filter((o, i, A) => i === 0 || !sameL([L, w, pt2, LN(negR(m), L.c)][i], L) && A.findIndex(z => z[1] === o[1]) === i).slice(0, 3);
    add("tidy", "Tidy it up", `Expand the brackets, then get ${y_} on its own.`, { dur:900, ask:{ ms:1900, q:`Write it as ${GI0}.`, ok:"a", opts, why:{ a:`Yes. Check with ${PB(P)}: ${subH(L, a)} = ${nw(b)} ✓`, b:test(w), c:`${test(pt2)} Everything in the brackets is multiplied by ${ratH(m)}.`, d:`Look at the gradient again. Is it ${ratH(m)}?` } }, w:rowsOf(rows, { gate:"tidy" }) });
    add("live", "Explore", `Slide the point along the line, or take the line with it. When does the equation change its look, and when is it a new line?`, { side:ptCard, sideKey:"live" });
  }

  /* ---------------- tab 2: two photos, or two points ---------------- */
  const ONEOF = f => ({ f:`the ${f ? "first photo" : "first point"}`, s:`the ${f ? "second photo" : "second point"}`, e:"either one" });
  function stepsTwoAny(add, q, R, set, st){
    const s = st ? R.s : null, A = st ? R.P : R.A, B = st ? R.Q : R.B, L = R.L, m = L.m, dx = B[0] - A[0], dy = r6(B[1] - A[1]), noun = st ? "photo" : "point", w = ONEOF(st), inv = rat(dx, dy), ng = negR(m);
    if(st) add("pt", "Two photos, two points", `Let ${x_} be the ${s.x.n} and ${y_} the ${s.y.n}. Each photo is one point on the line.`, { dur:2400, say:`${Pt(A)}<br>${Pt(B)}` });
    if(set.pred) add("pred", "Predict", `A line needs a gradient and one point. We have two points.`, { ask:{ keep:true, hold:true, q:`Which ${noun} should we use in the equation?`, ok:"e", opts:[["f", cap(w.f)], ["s", cap(w.s)], ["e", cap(w.e)]] } });
    add("grad", "The gradient first", st ? `From the first photo to the second: how far across, and how far ${ups(dy)}?` : `From A to B: how far across, and how far ${ups(dy)}?`, { dur:1600, ask:{ ms:1700, q:st ? `How much does it change for every ${s.x.one}?` : "What is the gradient?", ok:"a", opts:uniq([["a", st ? YV(s, m.v) : ratH(m)], ["b", st && s.y.$ ? `$${ratH(inv)}` : ratH(inv)], ["c", st ? YV(s, ng.v) : ratH(ng)]].concat(Math.abs(m.v) === 1 ? [["d", vs(dy)]] : [])), why:{ a:`Yes: ${FR(`${vs(B[1])} ${MINUS} ${neg(A[1])}`, `${vs(B[0])} ${MINUS} ${neg(A[0])}`)} = ${FR(vs(dy), vs(dx))} = ${ratH(m)}.`, b:`That is run ÷ rise. The gradient is rise ÷ run: the change in ${y_} for every 1 across.`, c:`Take the points in the same order, top and bottom. Going across, does it go up or down?`, d:`That is for ${vs(dx)} across. The gradient is for every 1 across.` } }, w:[{ h:`${m_} = ${FR(`${vs(B[1])} ${MINUS} ${neg(A[1])}`, `${vs(B[0])} ${MINUS} ${neg(A[0])}`)} = ${O(ratH(m))}`, gate:"grad" }] });
    add("one", `From the first ${noun}`, `Use ${PB(A)} and the gradient. Then tidy it up.`, { dur:1700, say:`${pgH(m, A, { col:true })}<br>tidies up to<br>${eqH(L, { col:true })}`, w:[{ h:() => twoT(1), tab:true, until:"both" }] });
    const other = LN(m, r6(L.c.v + (B[1] - A[1] || 1)));
    add("both", `From the second ${noun}`, "", { dur:900, tipNow:() => `Now use ${PB(B)} instead.${set.pred && S.votes.both != null ? verdict("pred", w, "e") : ""}`, ask:{ keep:true, q:`What does ${pgH(m, B)} tidy up to?`, ok:"a", opts:shufBy(q, [["a", `${eqH(L)}<small>the same line</small>`], ["b", `${eqH(other)}<small>another line, just as steep</small>`]], "both"), why:{ a:`Yes: both ${noun}s are on the one line, so either of them gives its equation.`, b:`Check the first ${noun}: ${subH(other, A[0])} isn’t ${vs(A[1])}. The line has to go through both.` } }, w:[{ h:() => twoT(told("both") ? 2 : 1), tab:true }] });
    add("chk", "Check it", `We used one ${noun} to write the equation, so check with the other one.`, { dur:1500, say:`${PB(B)}<br>${subH(L, B[0])} = ${GR(vs(B[1]))} ✓`, w:[{ h:eqH(L, { col:true }), ans:true }] });
    add("live", "Explore", st ? `Drag either point. The gradient and the start change, but there is only ever one line through two points.` : `Drag A or B. Find two points with a level line, and two with an upright line. What happens to the equation?`, { side:twoCard, sideKey:"live" });
  }
  const stepsPhoto2 = (add, q, R, set) => stepsTwoAny(add, q, R, set, true), stepsTwo = (add, q, R, set) => stepsTwoAny(add, q, R, set, false);
  /* the two ways of writing it, side by side */
  let twoN = 0;
  function twoT(n){ if(n !== twoN){ twoN = n; workFit = ""; } const q = S.q, R = S.R, A = q.kind === "two" ? R.A : R.P, B = q.kind === "two" ? R.B : R.Q, m = R.L.m, a = tidyRows(m, A), b = tidyRows(m, B), k = Math.max(a.length, b.length), pad = r => r.length < k ? [r[0]].concat(Array(k - r.length).fill(""), r.slice(1)) : r, ra = pad(a), rb = pad(b);
    /* long numbers: one under the other, so that both can still be read */
    if(n > 1 && txW(pgT(m, A), 1) + txW(pgT(m, B), 1) > 16.4){ const part = (r, c, P) => `<tr><th${c ? ` class="${c}"` : ""}>from ${PB(P)}</th></tr>${r.map((h, i) => `<tr${i === r.length - 1 ? ' class="on"' : ""}><td${c ? ` class="${c}"` : ' style="color:var(--ink)"'}>${h}</td></tr>`).join("")}`; return `<table class="cmp pair">${part(a, "", A)}${part(b, "cTimes", B)}</table>`; }
    return `<table class="cmp pair"><tr><th>from ${PB(A)}</th>${n > 1 ? `<th class="cTimes">from ${PB(B)}</th>` : ""}</tr>${ra.map((h, i) => `<tr${i === k - 1 ? ' class="on"' : ""}><td style="color:var(--ink)">${h}</td>${n > 1 ? `<td class="cTimes">${rb[i]}</td>` : ""}</tr>`).join("")}</table>`; }

  /* ---------------- tab 2: find the missing number ---------------- */
  function stepsBack(add, q, R, set){
    const { A, B, m, run, rise, k, L } = R, k_ = LV("k"), x2 = q.x;
    add("run", "Where can B be?", `B is ${vs(x2)} along, so it is somewhere on this upright line. From A it is ${vs(Math.abs(run))} ${run > 0 ? "across to the right" : "back to the left"}.`, { dur:1900, say:`run = ${vs(x2)} ${MINUS} ${neg(A[0])} = ${vs(run)}`, w:[{ h:eq(`${FR(`${k_} ${MINUS} ${neg(A[1])}`, `${vs(x2)} ${MINUS} ${neg(A[0])}`)} = ${O(ratH(m))}`) }] });
    add("grad", "How far up or down?", `The gradient is ${ratH(m)} for every 1 across, and the run is ${vs(run)}.`, { dur:900, ask:{ ms:1500, q:"What is the rise from A to B?", ok:"a", opts:uniq([["a", vs(rise)], ["b", vs(-rise)], ["c", ratH(rat(run, m.v))], ["d", ratH(m)]]).slice(0, 3), why:{ a:`Yes: ${mul(m, run)} = ${vs(rise)}.`, b:`Check the signs: ${mul(m, run)}.`, c:`That divides by the gradient. The rise is the gradient times the run.`, d:`That is the rise for 1 across. The run is ${vs(run)}.` } }, w:[{ h:eq(`${sumH([[1, "k"], [-A[1], ""]])} = ${vs(rise)}`), gate:"grad" }] });
    add("k", "So what is k?", `${k_} is how high B is, measured from the x-axis. The rise is measured from A.`, { ask:{ q:`What is ${k_}?`, ok:"a", opts:uniq([["a", vs(k)], ["b", vs(rise)], ["c", vs(A[1] - rise)], ["d", vs(-k)]]).slice(0, 3), why:{ a:`Yes: A is at ${vs(A[1])}, and ${vs(A[1])} + ${neg(rise)} = ${vs(k)}.`, b:`That is the rise from A. A is already at ${vs(A[1])}.`, c:`The rise is ${vs(rise)}, so add it to ${vs(A[1])}.`, d:`Check its sign: where is B on the plane?` } }, w:[{ h:eq(`${k_} = ${GR(vs(k))}`), ans:true, gate:"k" }] });
    add("chk", "Check it, and its equation", `Use the gradient formula with ${PNB("B", B)}. Then either point gives the equation of the line.`, { dur:1500, say:`${FR(`${vs(k)} ${MINUS} ${neg(A[1])}`, `${vs(x2)} ${MINUS} ${neg(A[0])}`)} = ${FR(vs(rise), vs(run))} = ${O(ratH(m))} ✓`, w:[{ h:pgH(m, A, { col:true }) }, { h:eqH(L, { col:true }) }] });
    add("live", "Explore", `Drag B up and down its line. How does the gradient change each time ${k_} goes up by 1?`, { side:backCard, sideKey:"live" });
  }

  /* ---------------- tab 3: a total made of two things ---------------- */
  /* a term covered up: g the equation, w which term */
  const covH = (g, w) => { const c1 = t => `<span class="cov">${t}</span>`; return nwE(sumH([[g.a, "x"], [g.b, "y"]], { wrap:w === "x" ? [c1, null] : [null, c1] }) + ` = ${vs(-g.c)}`); };
  const covG = (g, w) => { const c1 = t => `<span class="cov">${t}</span>`; return nwE(sumH([[g.a, "x"], [g.b, "y"], [g.c, ""]], { wrap:w === "x" ? [c1] : [null, c1] }) + " = 0"); };
  function stepsSpend(add, q, R, set){
    const { z, g, L, pr, xi, yi, dx, dy } = R, T = q.T, E = genH(g, { eq:true }), G0 = genH(g), r = rat(z.a, z.b), Hx = n => Hs(n, z.x.one, z.x.n), Hy = n => Hs(n, z.y.one, z.y.n);
    if(set.find) add("find", "Find the ways", `Click a point: ${z.x.n} along, ${z.y.n} up. How many ways are there to ${z.do} exactly ${z.v(T)}? Next shows them all.`, { side:findCard, sideKey:"find", spot:"find" });
    add("all", "All the ways", `Every point is one way to ${z.do} exactly ${z.v(T)}. From each one to the next: ${vs(dx)} more ${dx === 1 ? z.x.one : z.x.n}, ${vs(-dy)} fewer ${dy === -1 ? z.y.one : z.y.n}.`, { dur:1900, say:`${pr.length} ways to ${z.do}<br>exactly ${z.v(T)}`, w:[{ h:recTable(pr, { hx:z.x.n, hy:z.y.n, st:(a, b) => ({ h:`${MINUS} ${vs(b[1] - a[1])}`, z:false }) }), tab:true, until:"swap" }] });
    const bad = pr.length > 2 ? pr[1] : pr[0], sw = z.b * bad[0] + z.a * bad[1];
    add("eq", "The rule", `Let ${x_} be the number of ${z.x.n} and ${y_} the number of ${z.y.n}.`, { dur:900, ask:{ ms:1500, q:"Which equation says it?", ok:"a", opts:[["a", E], ["b", genH({ a:z.b, b:z.a, c:-T }, { eq:true })], ["c", genH({ a:1, b:1, c:-T }, { eq:true })]], why:{ a:`Yes: ${z.each(1)} and ${z.each(2)}, and the total is always ${vs(T)}. All its points are in a line.`, b:`Try ${Hx(bad[0])} and ${Hy(bad[1])}: ${vs(z.b)} × ${vs(bad[0])} + ${vs(z.a)} × ${vs(bad[1])} = ${vs(sw)}. The ${vs(z.a)} goes with the ${z.x.n}.`, c:`That says there are ${vs(T)} things altogether. The total is ${z.v(T)}.` } }, w:[{ h:E, gate:"eq" }] });
    add("ends", "All of one kind", `On the x-axis ${y_} is 0, so the ${y_} term is worth nothing. Cover it up and read what is left. On the y-axis, cover up the ${x_} term.`, { dur:1000, ask:{ ms:2600, q:`Only ${z.x.n}, no ${z.y.n}: how many?`, ok:"a", opts:uniq([["a", vs(xi)], ["b", vs(yi)], ["c", vs(T)], ["d", vs(xi + 1)]]).slice(0, 3), why:{ a:`Yes: cover up the ${y_} term, and ${eq(`${sumH([[z.a, "x"]])} = ${vs(T)}`)}. The other way round, ${eq(`${sumH([[z.b, "y"]])} = ${vs(T)}`)}, so ${Hy(yi)}.`, b:`That is how many ${z.y.n} there are with no ${z.x.n}.`, c:`That is the total. Each ${z.x.one} is worth ${vs(z.a)}.`, d:`${vs(z.a)} × ${vs(xi + 1)} is more than ${vs(T)}.` } }, w:[{ h:`${covH(g, "y")}: ${eq(`${x_} = ${vs(xi)}`)}`, gate:"ends" }, { h:`${covH(g, "x")}: ${eq(`${y_} = ${BL(vs(yi))}`)}`, gate:"ends" }] });
    const less = `${ratT(r)} fewer`, sm = z.a < z.b;
    add("swap", "One more, so how many fewer?", `The total has to stay at ${z.v(T)}. ${cap(z.each(1))}, and ${z.each(2)}.`, { dur:1000, ask:{ ms:1500, q:`One more ${z.x.one}. What happens to the ${z.y.n}?`, ok:"a", opts:uniq([["a", less], ["b", `${vs(z.a)} fewer`], ["c", `${ratT(rat(z.b, z.a))} fewer`], ["d", "1 fewer"]]).slice(0, 3), why:{ a:`Yes: one ${z.x.one} is worth ${ratT(r)} ${r.v === 1 ? z.y.one : z.y.n}, because ${vs(z.a)} ÷ ${vs(z.b)} = ${ratT(r)}. So the gradient is ${ratH(L.m)}.`, b:`One more ${z.x.one} adds ${vs(z.a)} to the total. How many ${z.y.n} are worth ${vs(z.a)}?`, c:`That is the other way round: how many ${z.x.n} one ${z.y.one} is worth.`, d:`That takes ${vs(z.b)} off the total, but one more ${z.x.one} added ${vs(z.a)}.` } }, w:[{ h:eq(`${m_} = ${O(ratH(L.m))}`), gate:"swap" }] });
    add("gen", "General form", `Take ${vs(T)} from both sides. Now everything is on one side, with 0 on the other: ${GEN0}. Any straight line can be written like this.`, { dur:1500, ask:{ q:`Where does ${G0} cross the <span class="nw">y-axis</span>?`, ok:"a", opts:uniq([["a", PT([0, yi])], ["b", PT([0, -T])], ["c", PT([0, z.b])], ["d", PT([0, T])]]).slice(0, 3), why:{ a:`Yes, still there: it is the same line. Put in ${x_} = 0 to see it.`, b:`In general form the number on its own is <b>not</b> the y-intercept. Put in ${x_} = 0: ${eq(`${sumH([[z.b, "y"], [-T, ""]])} = 0`)}.`, c:`That is the number with ${y_}. Put in ${x_} = 0: ${eq(`${sumH([[z.b, "y"], [-T, ""]])} = 0`)}.`, d:`Put in ${x_} = 0: ${eq(`${sumH([[z.b, "y"], [-T, ""]])} = 0`)}. What is ${y_}?` } }, w:[{ h:G0 }] });
    ySubj(add, q, L, g, E);
    if(set.what) add("what", "What if…?", `Everything in the rule is doubled.`, { ask:{ q:`What does ${genH(scaleG(g, 2), { eq:true })} look like?`, ok:"a", opts:[["a", "The same line"], ["b", "A line twice as steep"], ["c", "A line further out"]], why:{ a:`Yes: every pair that made ${vs(T)} before makes ${vs(2 * T)} now. So we use the smallest whole numbers we can.`, b:`Try a point of the first line, ${PB(pr[1])}: ${vs(2 * z.a)} × ${vs(pr[1][0])} + ${vs(2 * z.b)} × ${vs(pr[1][1])} = ${vs(2 * T)}. It still fits.`, c:`Try a point of the first line, ${PB(pr[1])}: ${vs(2 * z.a)} × ${vs(pr[1][0])} + ${vs(2 * z.b)} × ${vs(pr[1][1])} = ${vs(2 * T)}. It still fits.` } } });
    add("live", "Explore", `Drag the purple point. Then change what each one is worth. Which number moves the line, and which numbers turn it?`, { side:spendCard, sideKey:"live" });
  }
  /* general form back to y = mx + c: each move is made on both sides */
  function ySubj(add, q, L, g, first){
    const b = Math.abs(g.b), s = g.b < 0 ? 1 : -1, slip = LN(L.m, rat(s * g.c, 1)), sign = LN(negR(L.m), L.c), half = LN(rat(s * g.a, 1), L.c), rows = fromGenRows(g).slice(1), wh = b === 1, O2 = uniq([["a", eqH(L)], wh ? ["d", eqH(LN(L.m, negR(L.c)))] : ["b", eqH(slip)], ["c", eqH(sign)], ["e", eqH(half)]]).slice(0, 3), xc = eq(sumH([[Math.abs(g.a), "x"]]));
    if(rows.length) rows[rows.length - 1] = eqH(L, { col:true });
    add("yis", `Back to y = mx + c`, `Get ${y_} on its own. Whatever you do to one side, do to the other.`, { dur:900, ask:{ q:`Make ${y_} the subject.`, ok:"a", opts:O2, why:{ a:`Yes: move ${xc} first${wh ? "" : `, then divide every term by ${vs(b)}`}. It is the same line in another form.`, b:`Only one of the terms was divided by ${vs(b)}. The number on its own has to be divided as well.`, c:`${xc} changes sides, so it changes sign${g.b < 0 ? ", and so does everything when you multiply by −1" : ""}.`, d:`Check the number on its own: put in ${x_} = 0.`, e:`The ${x_} term has to be divided by ${vs(b)} as well.` } }, w:rowsOf(rows, { gate:"yis" }) });
  }

  /* ---------------- tab 3: draw it from general form ---------------- */
  function stepsGen(add, q, R, set){
    const { g, L, xi, yi } = R, G0 = genH(g), T = r => ratH(r), X = [["a", T(xi)], ["b", T(negR(xi))], ["c", vs(g.c)], ["d", T(yi)]], Y = [["a", T(yi)], ["c", vs(g.c)], ["b", T(negR(yi))], ["d", T(xi)]], u2 = O => uniq(O).slice(0, 3);
    add("xi", `Cover up the ${LV("y")} term`, `On the x-axis ${y_} is 0, so the ${y_} term is worth nothing. Cover it up and solve what is left.`, { dur:900, ask:{ ms:1500, q:`Where does it cross the <span class="nw">x-axis</span>?`, ok:"a", opts:u2(X).map(([k, t]) => [k, `${x_} = ${t}`]), why:{ a:`Yes: ${eq(`${sumH([[g.a, "x"], [g.c, ""]])} = 0`)}, so ${x_} = ${T(xi)}.`, b:`Check its sign: ${eq(`${sumH([[g.a, "x"], [g.c, ""]])}`)} has to be 0.`, c:`That is the number on its own. Solve ${eq(`${sumH([[g.a, "x"], [g.c, ""]])} = 0`)}.`, d:`That is where it crosses the y-axis.` } }, w:[{ h:covG(g, "y") }, { h:eq(`${x_} = ${ratH(xi)}`), gate:"xi" }] });
    add("yi", `Cover up the ${LV("x")} term`, `On the y-axis ${x_} is 0. Cover up the ${x_} term.`, { dur:900, ask:{ ms:1500, q:`Where does it cross the <span class="nw">y-axis</span>?`, ok:"a", opts:u2(Y).map(([k, t]) => [k, `${y_} = ${t}`]), why:{ a:`Yes: ${eq(`${sumH([[g.b, "y"], [g.c, ""]])} = 0`)}, so ${y_} = ${T(yi)}.`, c:`In general form the number on its own is <b>not</b> the y-intercept. Solve ${eq(`${sumH([[g.b, "y"], [g.c, ""]])} = 0`)}.`, b:`Check its sign: ${eq(`${sumH([[g.b, "y"], [g.c, ""]])}`)} has to be 0.`, d:`That is where it crosses the x-axis.` } }, w:[{ h:covG(g, "x") }, { h:eq(`${y_} = ${BL(ratH(yi))}`), gate:"yi" }] });
    add("line", "Two points are enough", `Join them up. From one intercept to the other shows the gradient: ${ratT(absR(yi))} ${ups(L.m.v)} for ${ratT(absR(xi))} across, so ${m_} = ${ratH(L.m)}.`, { dur:2200, say:`${G0}<br>${m_} = ${O(ratH(L.m))}` });
    ySubj(add, q, L, g);
    if(set.what){ const u = lineOf({ a:g.a, b:0, c:g.c }); add("what", "What if…?", `Take the ${y_} term out of the equation altogether.`, { dur:1000, ask:{ q:`What is ${genH({ a:g.a, b:0, c:g.c })}?`, ok:"a", opts:[["a", "An upright line"], ["b", "A level line"], ["c", "Not a line at all"]], why:{ a:`Yes: ${eqH(u)}, whatever ${y_} is. It has a general form but no ${GI0}, because an upright line has no gradient.`, b:`${x_} is always ${ratH(u.k)}, and ${y_} can be anything. Which way does that go?`, c:`Lots of points fit: ${x_} is always ${ratH(u.k)}, and ${y_} can be anything.` } } }); }
    add("live", "Explore", `Change ${LV("a")}, ${LV("b")} and ${LV("c")} one at a time. Which one only slides the line? What happens when ${LV("b")} is 0?`, { side:genCard, sideKey:"live" });
  }

  /* ---------------- tab 3: write it in general form ---------------- */
  function stepsTo(add, q, R, set){
    const { L, g, D } = R, m = L.m, c = L.c, M = rat(m.n * D / m.d, 1), C = rat(c.n * D / c.d, 1), E = (l, a, b) => nwE(`${sumH([[l, "y"]])} = ${sumH([[a, "x"], [b, ""]])}`), neg1 = m.n < 0;
    if(D > 1) add("clr", "Clear the fractions", `General form uses whole numbers. Multiply both sides by ${vs(D)}, and that means every term.`, { ask:{ q:`Multiply ${eqH(L)} by ${vs(D)}.`, ok:"a", opts:uniq([["a", E(D, M, C)], ["b", E(D, M, c)], ["c", E(1, M, C)], ["d", E(D, m, C)]]).slice(0, 3), why:{ a:`Yes: all three terms have been multiplied by ${vs(D)}.`, b:`The number on its own has to be multiplied by ${vs(D)} as well.`, c:`The left side has to be multiplied by ${vs(D)} as well.`, d:`The ${x_} term has to be multiplied by ${vs(D)} as well.` } }, w:[{ h:eqH(L) }, { h:E(D, M, C), gate:"clr" }] });
    const A = genH(g), bad = genH({ a:g.a, b:-g.b, c:g.c }), bad2 = genH({ a:g.a, b:g.b, c:-g.c });
    add("one", "Everything on one side", `Collect everything on the side where the ${x_} term is positive, with 0 on the other side.`, { ask:{ q:"Which is right?", ok:"a", opts:[["a", A], ["b", bad], ["c", bad2]], why:{ a:`Yes: a term that changes sides changes its sign.`, b:`Look at the ${y_} term. Which side did it start on? Check with ${eqP2(L)}.`, c:`Look at the number on its own. Check with ${eqP2(L)}.` } }, w:(D > 1 ? [] : [{ h:eqH(L) }]).concat([{ h:A, ans:true, gate:"one" }]) });
    add("same", "Is it the same line?", `Draw ${eqH(L)} from its start and its step. Then check the intercepts of the general form.`, { dur:2800, say:`${A}<br>${LV("y")} = 0: ${x_} = ${ratH(xIntOf(L))}<br>${LV("x")} = 0: ${y_} = ${BL(ratH(c))}`, w:[SENT(`${genH(scaleG(g, 2))} is the same line too. We use the smallest whole numbers.`)] });
    add("live", "Explore", `Change ${LV("a")}, ${LV("b")} and ${LV("c")} one at a time. Which one only slides the line? What happens when ${LV("b")} is 0?`, { side:genCard, sideKey:"live" });
  }
  /* a point of the line, as words: (0, −1) */
  const eqP2 = L => { const p = gridOf(L)[0] || [0, L.c.v]; return PT(p).replace(/\.\d+/, s => s); };

  /* ---------------- tab 4: which form? ---------------- */
  const FC = { gi:"#0d9488", pg:"#7c3aed", gen:"#fbbf24" };
  function stepsCoats(add, q, R, set){
    const F = {}; R.F.forEach(z => { F[z.f] = z; }); const n = R.n, L = q.L, sayN = { 1:"one line", 2:"two lines", 3:"three lines" }, g = genOf(F.gen.L), xi = xIntOf(F.gen.L), yi = cR(F.gen.L), Pp = F.pg.P, H = f => fH(F[f]);
    if(set.pred) add("pred", "How many lines?", `Look at the three equations. Decide before they are drawn.`, { side:null, ask:{ keep:true, hold:true, q:`${R.F.map(z => fH(z)).join("<br>")}<br>How many different lines?`, ok:String(n), opts:[["1", "One"], ["2", "Two"], ["3", "Three"]] } });
    add("gi", "Draw the first", `${H("gi")} shows the start, ${vs(L.c.v)}, and the step, ${ratH(L.m)}.`, { dur:1900, say:`${H("gi")}<br>start ${BL(ratH(L.c))}, step ${O(ratH(L.m))}` });
    add("pg", "Draw the second", `${H("pg")} shows the point ${PB(Pp)} and the gradient ${ratH(F.pg.L.m)}.`, { dur:1900, say:`${H("pg")}<br>through ${Pt(Pp)}, gradient ${O(ratH(F.pg.L.m))}` });
    add("gen", "Draw the third", "", { dur:1900, tipNow:() => `${H("gen")} shows the two intercepts when you cover up a term. ${n === 1 ? "All three equations are the same line, written in three ways." : "One of the equations is a different line."}${verdict("pred", sayN, String(n))}`, say:`${H("gen")}<br>crosses at ${x_} = ${ratH(xi)}<br>and ${y_} = ${ratH(yi)}` });
    const slip = q.odd === "pg" ? `${eq(sumH([[1, "x"], [-Pp[0], ""]]))} should be ${eq(sumH([[1, "x"], [-q.P[0], ""]]))}.` : q.odd === "gen" ? `The ${y_} term has the wrong sign.` : "";
    add("why", "Without drawing", n === 1 ? `Tidy each one up. The same line always gives the same ${GI0}, so that is a test you can trust.` : `Tidy each one up. The one that doesn’t match is a different line. ${slip}`, { dur:1300, say:`${n === 1 ? "All three tidy up to" : "Two of them tidy up to"}<br>${eqH(L, { col:true })}`, w:[{ h:coatsT(R), tab:true }] });
    const three = () => FORMS.map(f => [f, H(f)]);
    const Wx = { gi:`${H("gi")} shows it straight away: put in ${x_} = 0 and only the ${vs(L.c.v)} is left.`, gen:`You would have to solve for ${y_}. The number on its own isn’t the y-intercept here.`, pg:`You would have to expand the brackets first.` };
    add("w1", "Which one shows it?", `Every form is useful for something.`, { ask:{ keep:true, q:`You want the <b>y-intercept</b>. Which form shows it straight away?`, ok:"gi", opts:three(), why:{ gi:`Yes. ${Wx.gi}`, gen:Wx.gen, pg:Wx.pg } } });
    add("w2", "Which one is easiest to start with?", `Every form is useful for something.`, { ask:{ keep:true, q:`You know the <b>gradient and one point</b> that isn’t on the y-axis. Which form can you write down first?`, ok:"pg", opts:three(), why:{ pg:`Yes: put the point and the gradient straight in. Tidy it up afterwards if you need to.`, gi:`You would have to work out the start first.`, gen:`This form doesn’t show the gradient or the point.` } } });
    add("w3", "Which one gives a quick sketch?", `Every form is useful for something.`, { ask:{ keep:true, q:`You want <b>both intercepts</b> for a quick sketch. Which form?`, ok:"gen", opts:three(), why:{ gen:`Yes: cover up one term, then the other. Two points are enough for a line.`, gi:`This one shows the y-intercept. You would still have to solve for the other.`, pg:`This one shows a point and the gradient, but neither intercept.` } }, w:[{ h:formsT(), tab:true, gate:"w3" }] });
    add("live", "Explore", `Drag the two points. One line, always three equations. Hide two of them, and ask the class to write them.`, { side:formsCard, sideKey:"live" });
  }
  const coatsT = R => `<table class="cmp pair">${R.F.map(z => `<tr class="${sameL(z.L, S.q.L) ? "" : "on"}"><td style="color:var(--ink)">${fH(z)}</td><td>${eqH(z.L)} ${sameL(z.L, S.q.L) ? "✓" : "✗"}</td></tr>`).join("")}</table>`;
  const formsT = () => `<table class="cmp pair"><tr><th>form</th><th>shows</th></tr>${[[GI0, "start, gradient"], [PG0, "a point, gradient"], [GEN0, "both intercepts"]].map(r => `<tr><td style="color:var(--ink)">${r[0]}</td><td style="font:800 .8em/1.3 var(--uiFont)">${r[1]}</td></tr>`).join("")}</table>`;

  /* ---------------- tab 4: draw it, whatever form it is in ---------------- */
  function stepsDraw(add, q, R, set){
    const { L, E, far } = R, H = fH(q), f = q.f, tip1 = f === "gi" ? `It shows the start: where ${x_} = 0.` : f === "pg" ? `It shows a point on the line: where both sides are 0.` : `Cover up one of the terms, or try a few numbers for ${x_}.`;
    const onL = p => p && Math.abs(yOf(L, p[0]) - p[1]) < 1e-9, sayP = p => onL(p) ? `Your point ${PB(p)} is on the line ✓` : `Your point ${PB(p)} isn’t on it: at ${x_} = ${vs(p[0])} the line is at ${ratH(rat(L.m.n * p[0] * L.c.d + L.c.n * L.m.d, L.m.d * L.c.d))}.`;
    add("p1", "One easy point", `${tip1} Click the point.`, { side:() => clickCard(1), sideKey:"p1", spot:"p1", w:[{ h:H }] });
    add("p2", "And another", "", { tipNow:() => `${S.votes.p1 ? sayP(S.votes.p1) + " " : ""}${f === "gen" ? "Now cover up the other term, or try another number." : "Now use the gradient from there."} Click another point.`, side:() => clickCard(2), sideKey:"p2", spot:"p2" });
    const how = f === "gi" ? `The start is ${vs(L.c.v)} and the step is ${ratH(L.m)}: ${vs(L.m.d)} across, ${vs(Math.abs(L.m.n))} ${ups(L.m.n)}.` : f === "pg" ? `It goes through ${PB(q.P)} with a gradient of ${ratH(L.m)}: ${vs(L.m.d)} across, ${vs(Math.abs(L.m.n))} ${ups(L.m.n)}.` : `Two easy points are ${PB(E[0])} and ${PB(E[1])}.`;
    add("line", "Draw the line", "", { dur:2400, tipNow:() => `${how}${S.votes.p2 && !eqP(S.votes.p2, S.votes.p1 || [99, 99]) ? " " + sayP(S.votes.p2) : ""}`, say:`${H}<br>through ${PB(E[0])}<br>and ${PB(E[1])}`, w:[SENT(`Easy points: ${PB(E[0])} and ${PB(E[1])}`)] });
    add("chk", "Check with a third", `Two points always make a line, even when one of them is wrong. A third point shows whether it is the right line.`, { dur:1500, say:`${PB(far)}<br>${chkH(q, far)} ✓`, w:[SENT(`Check with ${PB(far)}:`), { h:`${chkH(q, far)} ✓`, ans:true }] });
    add("live", "Make this line", `Drag the two points until your line is the one in the card.`, { side:drawCard, sideKey:"live" });
  }
  /* a point put into an equation, in the form it is written in */
  function chkH(z, p){
    const L = z.L; if(z.f === "gi") return `${subH(L, p[0])} = ${GR(vs(p[1]))}`; if(z.f === "pg"){ const l = r6(p[1] - z.P[1]), d = r6(p[0] - z.P[0]); return `${eq(`${vs(p[1])} ${MINUS} ${neg(z.P[1])} = ${mul(L.m, d)}`)}, both ${GR(vs(l))}`; }
    const g = genOf(L), t = (n, v) => `${vs(Math.abs(n))} × ${neg(v)}`; const nq = h => `<span class="eqn">${h}</span>`; if(!g.a || !g.b) return eq(`${g.a ? t(g.a, p[0]) : t(g.b, p[1])} ${g.c < 0 ? MINUS : "+"} ${vs(Math.abs(g.c))} = ${GR(0)}`); return nq(`<span class="nw">${t(g.a, p[0])}</span> <span class="nw">${g.b < 0 ? MINUS : "+"} ${t(g.b, p[1])}</span> <span class="nw">${g.c < 0 ? MINUS : "+"} ${vs(Math.abs(g.c))} = ${GR(0)}</span>`);
  }

  /* ---------------- tab 5: parallel, perpendicular or neither? ---------------- */
  const KW = { par:"parallel", perp:"perpendicular", no:"neither", same:"the same line" };
  /* the gradient of a line written in any form: a question with the slips that go with that form */
  function askGrad(add, q, id, z, nm, c, o){
    const L = z.L, m = L.m, H = fH(z), M = `${m_}<sub>${nm}</sub>`;
    if(L.k || m.n === 0){ const up = !!L.k; add(id, `The gradient of line ${nm}`, `${H} is ${eqH(L)}. Which way does it go?`, { ask:{ q:`What is the gradient of ${eqH(L)}?`, ok:"a", opts:up ? [["a", "It has none"], ["b", "0"], ["c", vs(L.k.v)]] : [["a", "0"], ["b", "It has none"], ["c", vs(L.c.v)]], why:up ? { a:`Yes: it is upright. There is no run, and we can’t divide by 0.`, b:`A gradient of 0 is a level line. ${eqH(L)} is upright.`, c:`That is where it crosses the x-axis.` } : { a:`Yes: it is level. It goes up 0 for every 1 across.`, b:`An upright line has no gradient. ${eqH(L)} is level.`, c:`That is how high it is.` } }, w:[{ h:eqH(L), }, { h:up ? "no gradient" : eq(`${M} = 0`), gate:id }] }); return; }
    const g = genOf(L), Op = z.f === "gi" ? [["a", ratH(m)], ["b", ratH(L.c)], ["c", ratH(negR(m))]] : z.f === "pg" ? [["a", ratH(m)], ["b", vs(-z.P[0])], ["c", ratH(negR(m))], ["d", vs(z.P[1])]] : [["a", ratH(m)], ["b", vs(g.a)], ["c", ratH(negR(m))], ["d", ratH(rat(1, m.v))]];
    const O3 = uniq(Op).slice(0, 3); if(O3.length < 3 && Math.abs(m.v) !== 1) O3.push(["e", ratH(rat(m.d, m.n))]);
    add(id, `The gradient of line ${nm}`, z.f === "gi" ? `${H} is ready to read.` : z.f === "pg" ? `${H} shows its gradient as well: in front of the brackets.` : `General form hides the gradient. Make ${y_} the subject first.`, { ask:{ q:`What is the gradient of ${H}?`, ok:"a", opts:O3, why:{ a:z.f === "gen" ? `Yes: ${eqH(L)}.` : `Yes: the number ${z.f === "gi" ? `with ${x_}` : "in front of the brackets"}.`, b:z.f === "gi" ? `That is where it crosses the y-axis.` : z.f === "pg" ? `That is part of the change in ${x_}.` : `In general form, ${vs(g.a)} is <b>not</b> the gradient. Make ${y_} the subject.`, c:z.f === "gen" ? `Check the sign when the ${x_} term changes sides.` : `Check its sign.`, d:z.f === "gen" ? `Upside down: divide by the number with ${y_}.` : `That belongs to the point.`, e:`That one is upside down.` } }, w:(z.f === "gen" ? fromGenRows(g).map(h => ({ h, gate:id, until:o && o.until })) : [{ h:H, until:o && o.until }]).concat([{ h:eq(`${M} = ${O(ratH(m))}`), gate:id }]) });
  }
  function stepsSay(add, q, R, set){
    const { A, B, ok, p, lu } = R, za = q.A, zb = q.B, M1 = `${m_}<sub>1</sub>`, M2 = `${m_}<sub>2</sub>`, sm = (t, s) => `${t}<small>${s}</small>`, same = ok === "par" || ok === "same";
    if(set.pred) add("pred", "Predict", `Decide before anything is worked out.`, { ask:{ keep:true, hold:true, q:`${fH(za)}<br>${fH(zb)}`, ok, opts:[["par", "Parallel"], ["perp", "Perpendicular"], ["same", "The same line"], ["no", "None of these"]] } });
    askGrad(add, q, "m1", za, 1, "A", { until:"test" }); askGrad(add, q, "m2", zb, 2, "B", { until:"test" });
    const pT = p && ratH(p), prod = p && eq(`${M1}${M2} = ${mulH(A.m, B.m)} = ${ratH(p)}`);
    let ask, w;
    if(lu){ ask = { opts:[["a", sm("Perpendicular", "one is level and the other is upright")], ["b", sm("Neither", "there is no gradient to multiply")], ["c", sm("Parallel", "neither of them slopes")]], why:{ a:`Yes: level and upright lines meet at a right angle. The test ${eq(`${M1}${M2} = ${MINUS}1`)} can’t be used here, because an upright line has no gradient.`, b:`It is true that the test can’t be used. But look at them: which way does each one go?`, c:`One goes across and the other goes up, so they meet.` } }; w = [SENT("One line is level and the other is upright. So the lines are perpendicular.", { ans:true, gate:"test" })]; }
    else if(same){ const pr = ok === "par"; ask = { opts:[["a", pr ? sm("Parallel", "equal gradients, different y-intercepts") : sm("The same line", "equal gradients, same y-intercept")], ["b", pr ? sm("The same line", "equal gradients") : sm("Parallel", "equal gradients")], ["c", sm("Perpendicular", "equal gradients")]], why:{ a:pr ? `Yes: they go the same way and they aren’t the same line, so they never meet.` : `Yes: ${eqH(A)} both times. Two equations, but only one line.`, b:pr ? `They go the same way, but do they cross the y-axis at the same place?` : `Equal gradients aren’t enough. Tidy both up: ${eqH(A)} and ${eqH(B)}.`, c:`Lines with equal gradients go the same way.` } }; w = [{ h:eq(`${M1} = ${M2}`), gate:"test" }, { h:`${eqH(A)} and ${eqH(B)}`, gate:"test" }, SENT(pr ? "Equal gradients, different y-intercepts. So the lines are parallel." : "The same gradient and the same y-intercept. So they are the same line.", { ans:true, gate:"test" })]; }
    else if(ok === "perp"){ ask = { opts:[["a", sm("Perpendicular", `the gradients multiply to −1`)], ["b", sm("Perpendicular", "one goes up and the other goes down")], ["c", sm("Neither", "the gradients aren’t equal")]], why:{ a:`Yes: ${prod}. That is a quarter turn, whatever the gradients are.`, b:`They are perpendicular, but that isn’t the reason. Gradients of 2 and −3 also go up and down, and they aren’t at right angles.`, c:`That shows they aren’t parallel. Now multiply them.` } }; w = [{ h:prod, gate:"test" }, SENT("So the lines are perpendicular.", { ans:true, gate:"test" })]; }
    else { const fl = Math.abs(p.v - 1) < 1e-9, opp = eqR(B.m, negR(A.m)); ask = { opts:[["a", sm("Neither", `not equal, and they multiply to <span class="nw">${pT}</span>, not −1`)], ["b", sm("Perpendicular", fl ? "one gradient is the other turned upside down" : opp ? "one gradient is the negative of the other" : "one is steep and the other isn’t")], ["c", sm("Parallel", fl || A.m.v * B.m.v > 0 ? `both go ${ups(A.m.v)}` : "they have the same numbers in them")]], why:{ a:`Yes: ${prod}. They meet, but not at a right angle.`, b:`Test it: ${prod}. It has to be −1. Perpendicular means turned upside down <b>and</b> the other sign.`, c:`Parallel lines need exactly equal gradients.` } }; w = [{ h:prod, gate:"test" }, SENT("Not equal, and the product isn’t −1. So the lines are neither parallel nor perpendicular.", { ans:true, gate:"test" })]; }
    add("test", "Say it, and say why", lu ? `The gradient tests are for lines that both have a gradient. Look at which way they go.` : `Compare the gradients. Equal: they go the same way. Multiply to −1: a quarter turn.`, { ask:Object.assign({ q:"What can you conclude, and why?", ok:"a" }, ask), w });
    add("see", "See it", "", { dur:2400, tipNow:() => `${ok === "par" ? "They keep the same distance apart for ever." : ok === "perp" ? "They meet at a right angle." : ok === "same" ? "The second line lands on top of the first." : `They ${R.X ? "meet" : "cross"}, but not at a right angle.`}${verdict("pred", { par:"parallel", perp:"perpendicular", same:"the same line", no:"none of these" }, ok)}`, say:`${fH(za)}<br>${fH(zb)}<br><b>${cap(KW[ok] === "neither" ? "neither" : KW[ok])}</b>` });
    add("live", "Explore", `Drag the purple line’s two points. Can you make the lines parallel? Perpendicular? The same line? Watch the gradients.`, { side:sayCard, sideKey:"live" });
  }

  /* ---------------- tab 5: the line through P ---------------- */
  function stepsFind(add, q, R, set){
    const { A, B, w, P } = R, par = q.rel === "par", rel = par ? "parallel" : "perpendicular", inv = rat(A.m.d, A.m.n), M2 = `${m_}<sub>2</sub>`, rows = tidyRows(w, P, { col:true, end:true }).slice(1), gB = genOf(B);
    askGrad(add, q, "m1", q.A, 1, "A", { until:"pg" });
    add("m2", "The gradient we need", par ? `Parallel lines go the same way.` : `A quarter turn swaps the rise and the run, and changes the sign.`, { ask:{ q:`What is the gradient of the ${rel} line?`, ok:"a", opts:uniq([["a", ratH(w)], ["b", ratH(par ? perpOf(A.m) : negR(A.m))], ["c", ratH(par ? negR(A.m) : inv)], ["d", ratH(A.m)]]).slice(0, 3), why:par ? { a:`Yes: equal gradients.`, b:`That is for a perpendicular line.`, c:`Check its sign. Parallel lines both go up, or both go down.`, d:"" } : { a:`Yes: ${mulH(A.m, w)} = −1.`, b:`Only the sign has changed. Turn it upside down as well.`, c:`It is upside down, but its sign has to change too.`, d:`That is for a parallel line.` } }, w:[{ h:eq(`${M2} = ${O(ratH(w))}`), gate:"m2" }] });
    add("pg", "Use the point", `We have a gradient and a point, so point–gradient form is ready to use.`, { ask:{ q:"Which equation?", ok:"a", opts:pgOpts(w, P), why:{ ...pgWhy(P), a:`Yes: put ${PB(P)} in and both sides are 0.`, b:`Put ${PB(P)} in: are both sides 0?`, c:`The numbers have swapped places: ${vs(P[0])} goes with ${x_}.` } }, w:[{ h:pgH(w, P, { col:true }), gate:"pg" }] });
    add("tidy", "In the other forms", `Tidy it up. Then, if you are asked for general form, put everything on one side.`, { dur:1500, say:`${pgH(w, P)}<br>${eqH(B)}<br>${genH(gB)}`, w:rowsOf(rows.concat([genH(gB)])) });
    add("see", "See it", `${par ? "It goes the same way as the first line" : "It meets the first line at a right angle"}, and it goes through P.`, { dur:2400, say:`${PNB("P", P)}<br>${subH(B, P[0])} = ${GR(vs(P[1]))} ✓` });
    add("live", "Explore", `Drag P. What stays the same in the equation, and what changes?`, { side:findPCard, sideKey:"live" });
  }

  /* ---------------- tab 5: find k ---------------- */
  const gK = (q, k) => ({ a:k, b:q.b, c:q.c }), kEq = q => nwE(`${LV("k")}${LV("x")} ${q.b < 0 ? MINUS : "+"} ${sumH([[Math.abs(q.b), "y"], [q.c, ""]])} = 0`);
  function stepsK(add, q, R, set){
    const { A, B, w } = R, rel = q.rel === "par" ? "parallel" : "perpendicular", k_ = LV("k"), b = Math.abs(q.b), kb = q.b < 0 ? 1 : -1, mk = (s, d) => `${s < 0 ? MINUS : ""}${d === 1 ? k_ : FR(k_, vs(d))}`, c0 = rat(-q.c, q.b);
    askGrad(add, q, "m1", q.A, 1, "A", { until:"solve" });
    add("m2", "The gradient we need", q.rel === "par" ? `Parallel lines have equal gradients.` : `Perpendicular lines have gradients that multiply to −1.`, { ask:{ q:`The other line has to be ${rel}. What is its gradient?`, ok:"a", opts:uniq([["a", ratH(w)], ["b", ratH(negR(w))], ["c", ratH(rat(w.d, w.n))], ["d", vs(-q.b)]]).slice(0, 3), why:{ a:`Yes${q.rel === "par" ? ": the same as the first line." : `: ${mulH(A.m, w)} = −1.`}`, b:"Check its sign.", c:"That one is upside down.", d:`That is a number from the equation with ${k_}.` } }, w:[{ h:eq(`${m_}<sub>2</sub> = ${O(ratH(w))}`), gate:"m2" }] });
    add("mk", `The line with ${k_} in it`, `Make ${y_} the subject, and keep ${k_} as it is.`, { ask:{ q:`What is the gradient of ${kEq(q)}?`, ok:"a", opts:[["a", eq(mk(kb, b))], ["b", eq(k_)], ["c", eq(mk(-kb, b))]].filter((o, i, Z) => Z.findIndex(z => z[1] === o[1]) === i), why:{ a:`Yes: ${nwE(`${LV("y")} = ${mk(kb, b)}${LV("x")} ${c0.n < 0 ? MINUS : "+"} ${ratH(absR(c0))}`)}.`, b:`${k_} is the number with ${x_}, but in general form that is not the gradient.`, c:`Check the sign when ${eq(`${k_}${x_}`)} changes sides.` } }, w:[{ h:kEq(q) }, { h:nwE(`${LV("y")} = ${mk(kb, b)}${LV("x")} ${c0.n < 0 ? MINUS : "+"} ${ratH(absR(c0))}`), gate:"mk" }] });
    add("solve", "So what is k?", `The two gradients have to be the same number.`, { ask:{ q:`Solve ${eq(`${mk(kb, b)} = ${ratH(w)}`)}.`, ok:"a", opts:uniq([["a", vs(q.k)], ["b", vs(-q.k)], ["c", ratH(w)], ["d", vs(q.k + q.b)]]).slice(0, 3).map(([v, t]) => [v, `${k_} = ${t}`]), why:{ a:`Yes: the line is ${genH(gK(q, q.k))}.`, b:"Check its sign.", c:`That is the gradient. What does ${k_} have to be?`, d:`Put it in: is the gradient ${ratH(w)}?` } }, w:[{ h:eq(`${mk(kb, b)} = ${ratH(w)}`) }, { h:eq(`${k_} = ${GR(vs(q.k))}`), ans:true, gate:"solve" }] });
    add("see", "See it", `Put ${k_} = ${vs(q.k)} in and draw both lines.`, { dur:2400, say:`${fH(q.A)}<br>${genH(gK(q, q.k))}<br><b>${cap(rel)}</b> ✓` });
    add("live", "Explore", `Change ${k_}. The line turns, but one of its points never moves. Which one, and why?`, { side:kCard, sideKey:"live" });
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CA = COL.tealD, CB = COL.times, CS = COL.start, CO = COL.step, CG = COL.ans, AMB = "#fbbf24";
  const spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot), HR = () => clamp(G.u * .55, 9, 15);
  const ROAM = { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 };
  function winFor(k){
    const q = S.q, R = S.R, id = idAt(k);
    if(q.kind === "spend"){ const z = id === "live" ? 1.3 : 1; return { x0:-R.xi * .1 - .3, x1:R.xi * z + Math.max(1, R.xi * .16), y0:-R.yi * .08 - .3, y1:R.yi * z + Math.max(1, R.yi * .12), ax:0, ay:0 }; }
    /* anything further out than the usual plane makes it bigger */
    const far = [6].concat([R.L, R.A && R.A.m || R.A && R.A.k ? R.A : null, R.B && (R.B.m || R.B.k) ? R.B : null, ...(R.F || []).map(z => z.L)].filter(l => l && !l.k).map(l => Math.abs(l.c.v) + .4), [q.P, Array.isArray(R.A) ? R.A : null, Array.isArray(R.B) ? R.B : null].filter(Boolean).flatMap(p => [Math.abs(p[0]) - .8, Math.abs(p[1]) + .4]), q.kind === "gen" || q.kind === "to" || q.kind === "coats" ? (z => z ? [Math.abs(z.v) - .8] : [])(xIntOf(R.L)) : []), c = Math.max(...far);
    return c <= 6 ? ROAM : { x0:-c - 1.6, x1:c + 1.6, y0:-c - .5, y1:c + .7 };
  }
  function planeNow(k){
    const u = G.u, at = j => { const b = boxAt(j), w = winFor(j); if(!(S.R.uneq || S.q.kind === "spend" && !G.wide && idAt(j) === "live")) return planeF(b, w); const F = plotF({ x:b.x, y:b.y, w:b.w, h:b.h }, w); F.s = F.sx; return F; }; let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ease(seg(G.e, 0, .7))); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  /* a story's graph: each quantity has a scale of its own */
  function storyF(k){
    const R = S.R, s = R.s, u = G.u, fs = u * .82;
    const at = j => { const B = boxAt(j), st = stepFor(1 / (R.hi - R.lo) * (B.h - u * 5), fs * 1.9), l = Math.max(sideW(R.lo, R.hi, st, v => YV(s, v), fs) + u * 1.1, txW(YV(s, R.c), u * .92, "ui") + u * 1.6), F = plotF({ x:B.x + l, y:B.y + u * 2.3, w:B.w - l - u * 1.9, h:B.h - u * 2.3 - (R.lo < 0 ? u * 2.2 : u * 3) }, { x0:0, x1:R.X, y0:R.lo, y1:R.hi }); F.yl = st; F.s = F.sx; return F; }; let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x - F.x) + Math.abs(A.y - F.y) + Math.abs(A.w - F.w) + Math.abs(A.h - F.h) > .5){ const yl = F.yl; F = mixF(A, F, ease(seg(G.e, 0, .4))); F.yl = yl; F.s = F.sx; } }
    { const B = boxAt(k); G.rc = { x0:0, x1:B.x + B.w + u * .4, y0:0, y1:G.H }; } return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = isStory(S.q) ? storyF(k) : planeNow(k); G.e = e; return F; }

  /* ---------------- a photo ---------------- */
  const SHU = { hours:"h", kilometres:"km" }, capPh = (s, x, y) => `${vs(x)} ${SHU[s.x.u] || (x === 1 ? s.x.one : s.x.u)} · ${s.y.$ ? money(y) : vs(y) + (s.y.s === "%" ? "%" : " " + (s.y.s || ""))}`;
  /* what is in it: f how much there is now (0 to 1), g how far along the story is (0 to 1); drawn in a box 100 wide and 92 high */
  const ART = {
    candle:f => { const h = 60 * f, t = 82 - h; return `<rect width="100" height="92" fill="#fff7ed"/><rect y="82" width="100" height="10" fill="#d6b48a"/>${f > .01 ? `<circle cx="50" cy="${t - 9}" r="17" fill="#fde68a" opacity=".55"/><path d="M50 ${t - 18}c6 8 6 12 0 16c-6-4-6-8 0-16z" fill="#f97316"/>` : ""}<rect x="40" y="${t}" width="20" height="${h}" rx="2.5" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><path d="M50 ${t}v-3" stroke="#334155" stroke-width="2"/>`; },
    plant:f => { const h = 52 * f, t = 66 - h; return `<rect width="100" height="92" fill="#ecfdf5"/><path d="M50 66V${t}" stroke="#15803d" stroke-width="3.4" fill="none" stroke-linecap="round"/>${[.35, .65, .95].filter(z => h * z > 4).map((z, i) => { const y = 66 - h * z, d = i % 2 ? 1 : -1; return `<path d="M50 ${y + 3}c${d * 6} -9 ${d * 15} -9 ${d * 19} -5c${-d * 3} 7 ${-d * 12} 9 ${-d * 19} 5z" fill="#22c55e"/>`; }).join("")}<path d="M34 66h32l-4 20H38z" fill="#c2410c"/><rect x="32" y="63" width="36" height="6" rx="2" fill="#9a3412"/>`; },
    taxi:(f, g) => { const x = 4 + 52 * clamp(g, 0, 1); return `<rect width="100" height="92" fill="#e0f2fe"/><rect y="66" width="100" height="26" fill="#64748b"/><path d="M4 79h14M28 79h14M52 79h14M76 79h14" stroke="#fff" stroke-width="2.4"/><g transform="translate(${x} 0)"><path d="M2 68v-9c0-3 2-4 5-4l5-9c1-2 3-3 5-3h9c3 0 4 1 6 3l6 9c4 0 6 2 6 5v8z" fill="#facc15" stroke="#a16207" stroke-width="1.6"/><path d="M14 54l4-7h6v7zM27 54v-7h2l5 7z" fill="#e0f2fe"/><rect x="17" y="36" width="12" height="6" rx="1.5" fill="#334155"/><circle cx="12" cy="69" r="5" fill="#0f172a"/><circle cx="34" cy="69" r="5" fill="#0f172a"/></g>`; },
    phone:f => `<rect width="100" height="92" fill="#f1f5f9"/><rect x="31" y="6" width="38" height="80" rx="7" fill="#0f172a"/><rect x="35" y="12" width="30" height="66" rx="3" fill="#e2e8f0"/><rect x="35" y="${12 + 66 * (1 - f)}" width="30" height="${66 * f}" rx="3" fill="${f > .35 ? "#22c55e" : f > .15 ? "#f59e0b" : "#dc2626"}"/><path d="M52 34l-9 14h6l-3 12l10-15h-6z" fill="#fff"/>`,
    tank:f => `<rect width="100" height="92" fill="#fef3c7"/><rect y="82" width="100" height="10" fill="#d6b48a"/><rect x="24" y="16" width="52" height="66" rx="4" fill="#e2e8f0"/><rect x="24" y="${16 + 66 * (1 - f)}" width="52" height="${66 * f}" rx="3" fill="#38bdf8"/><rect x="24" y="16" width="52" height="66" rx="4" fill="none" stroke="#475569" stroke-width="2.6"/><path d="M24 32h52M24 48h52M24 64h52" stroke="#475569" stroke-width="1.1" opacity=".55"/><path d="M76 74h7v5" stroke="#475569" stroke-width="3" fill="none"/>`,
    climb:(f, g) => { const t = clamp(g, 0, 1), x = 12 + 44 * t, y = 84 - 66 * t; return `<rect width="100" height="92" fill="#dbeafe"/><path d="M4 88L56 14l40 74z" fill="#64748b"/><path d="M56 14l14 26l-8-4l-6 7l-7-7l-7 3z" fill="#fff"/><path d="M${x} ${y}v-15" stroke="#0f172a" stroke-width="2"/><path d="M${x} ${y - 15}l12 4l-12 4z" fill="#dc2626"/>`; }
  };
  const PHH = 1.2;   /* how much taller a photo is than it is wide */
  function photoS(sp, key, c, w, x, y, o){
    const R = S.R, s = R.s, H = w * PHH, top = Math.max(R.c, R.c + R.m * R.X), a = w * .9, x0 = c[0] - w / 2, y0 = c[1] - H / 2, t = capPh(s, x, y); let fs = w * .135; const tw = txW(t, fs, "ui"); if(tw > a) fs *= a / tw;
    sp.push(rawS(key, `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(H)}" rx="${f1(w * .04)}" fill="#fff" stroke="#cbd5e1" stroke-width="1.4" filter="drop-shadow(0 ${f1(w * .02)}px ${f1(w * .04)}px rgba(15,23,42,.28))"/><svg x="${f1(x0 + w * .05)}" y="${f1(y0 + w * .05)}" width="${f1(a)}" height="${f1(a * .92)}" viewBox="0 0 100 92">${ART[s.id](clamp(y / top, 0, 1), x / R.X)}</svg><text x="${f1(c[0])}" y="${f1(y0 + H - w * .09)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(t)}</text>`, Object.assign({ z:3, keep:{ x0:x0, x1:x0 + w, y0:y0, y1:y0 + H } }, o || {})));
  }
  /* where a photo goes: beside its point, on the side of the line that is free */
  function phAt(F, p, w, other){
    const P = F.P(p), L = S.R.L, H = w * PHH, dn = S.R.m < 0 !== !!other, g = G.u * .5, y = clamp(P[1] + (dn ? -1 : 1) * H * .62, F.y + H / 2 - G.u * .3, F.B - H / 2 - 4);
    /* the other side of the line: for the second of two photos, so that it isn't on top of the rise */
    if(other){ const e = y + (dn ? H / 2 + g : -H / 2 - g), at = F.X((F.iy(e) - L.c.v) / L.m.v) - w / 2 - g; return [clamp(Math.min(P[0] - w * .6, at), F.x + w / 2 + 4, F.R - w / 2), y]; }
    const edge = y + (dn ? H / 2 + g : -H / 2 - g), free = F.X((F.iy(edge) - L.c.v) / L.m.v) + w / 2;
    return [clamp(Math.max(P[0] + w * .78, free), F.x + w / 2 + 4, F.R - w / 2), y];
  }
  const phW = F => clamp(Math.min(F.w * .2, F.h * .25), 54, 150);

  /* ---------------- small things on the plane ---------------- */
  function startS(sp, F, c, o){ o = o || {}; const v = typeof c === "object" ? c : toR(c); ptS(sp, o.key || "S", F, [0, v.v], { h:o.h === false ? null : o.h || fracT(v), c:CS, off:o.off || [-1, -.35], r:G.u * .4, o:o.o == null ? 1 : o.o, z:4, pri:7 }); }
  const stepTri = (sp, key, F, L, x0, o) => { const m = L.m, s = (o && o.s) || 1, a = [x0, yOf(L, x0)], b = [r6(x0 + s * m.d), r6(yOf(L, x0) + s * m.n)], [p, r] = s > 0 ? [a, b] : [b, a]; triS(sp, key, F, p, r, Object.assign({ ax:vs(m.d), ay:vs(m.n), pri:6 }, o || {})); };
  const cornerS = (sp, F, P, m, o) => { const a = F.P(P), v = unit2(a, F.P([P[0] + 1, P[1] + m])), n = [v[1], -v[0]], z = G.u * .8; sp.push(plS("ra", [[a[0] + v[0] * z, a[1] + v[1] * z], [a[0] + (v[0] + n[0]) * z, a[1] + (v[1] + n[1]) * z], [a[0] + n[0] * z, a[1] + n[1] * z]], CG, Object.assign({ sw:Math.max(2.4, G.u * .15), z:3, soft:true }, o || {}))); };
  function chkS(sp, F, L, p, e){ const u = G.u, { ay } = axAt(F), X = F.X(p[0]), P = F.P(p), a = seg(e, .1, .5), s = { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] }; if(a > 0) sp.push(plS("cu", [[X, ay], lerp2([X, ay], P, a)], CG, s)); ptS(sp, "C", F, p, { h:PT(p), c:CG, off:[L.k || L.m.v > 0 ? 1 : -1, .7], r:u * .42, o:seg(e, .5, .8), pri:8 }); }
  function spotS(sp, F, key, p, ok){ if(!p) return; const P = F.P(p), u = G.u; sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:u * .62, c:ok == null ? COL.unk : ok ? CG : COL.red, sw:3, z:4, o:1 }); if(ok != null) sp.push(txS(key + "t", P[0] + u * 1.15, P[1] - u * .5, ok ? "✓" : "✗", { cls:"ui", fs:u * 1.1, c:ok ? CG : COL.red, pri:2, z:4, alts:[{ x:P[0] - u * 1.15, y:P[1] - u * .5 }, { x:P[0] + u * 1.15, y:P[1] + u * 1.2 }] })); }
  const askS = (sp, key, P, o) => sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:G.u * .6, c:COL.unk, sw:3, z:3, o:o == null ? 1 : o }, txS(key + "q", P[0] + G.u * 1.15, P[1] - G.u * .4, "?", { fs:G.u * 1.25, c:COL.unk, pri:6, o:o == null ? 1 : o, alts:[{ x:P[0] - G.u * 1.15, y:P[1] - G.u * .4 }, { x:P[0] + G.u * 1.15, y:P[1] + G.u * 1.2 }] }));
  /* a point that can be dragged, with its name */
  function handS(sp, key, F, p, h, c, off){ const P = F.P(p), u = G.u, fs = u * 1.02, C = roundP(P, txW(h, fs), fs, HR() + u * .1, off || [1, -1]); sp.push(hdlS(key, P, c, HR()), txS(key + "t", C[0].x, C[0].y, h, { fs, c, pri:8, alts:C.slice(1), z:4 })); }
  const offOf = L => [1, L && !L.k && L.m.v > 0 ? .8 : -1];

  /* the equation with one of its terms covered up, on a small card on the board: w which term, t how much of the cover is on */
  function covS(sp, F, g, eq0, w, res, o, z){
    const u = G.u, fs = u * 1.32 * (z || 1), tk = [], t1 = (v, x) => (Math.abs(v) === 1 ? "" : vs(Math.abs(v))) + `~${x}~`; tk.push([(g.a < 0 ? MINUS : "") + t1(g.a, "x"), "x"], [g.b < 0 ? ` ${MINUS} ` : " + ", ""], [t1(g.b, "y"), "y"]); if(eq0) tk.push([g.c < 0 ? ` ${MINUS} ` : " + ", ""], [vs(Math.abs(g.c)), ""], [" = ", ""], ["0", ""]); else tk.push([" = ", ""], [vs(-g.c), ""]);
    const sp0 = fs * .26, gap = t => /^ .* $/.test(t) ? sp0 * 2 : 0, wid = tk.map((t, i) => txW(t[0].trim(), fs) + gap(t[0]) + (t[1] ? fs * .12 : 0)), tot = wid.reduce((a, b) => a + b, 0), pw = Math.max(tot, txW(res, fs)) + u * 1.6, ph = fs * 3.3, L = lineOf(g), rt = L.m.v < 0, room = (rt ? F.R - F.X(0) : F.X(0) - F.x) - u * 1.9, x0 = rt ? F.R - pw - u * .8 : F.x + u * .8, y0 = F.y + u * .9, op = o == null ? 1 : o;
    /* not over the axis: a smaller card if there isn't the room */
    if(!z && pw > room && room > u * 6) return covS(sp, F, g, eq0, w, res, o, room / pw);
    let x = x0 + (pw - tot) / 2, h = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(u * .7)}" fill="#fff" stroke="#cbd5e1" stroke-width="1.6"/>`, cv = "";
    tk.forEach((t, i) => { sp.push(txS("cv" + i, x + wid[i] / 2, y0 + fs * 1.35, t[0].trim(), { fs, own:true, fix:true, z:4, o:op })); if(t[1] === w) cv = `<rect x="${f1(x - fs * .06)}" y="${f1(y0 + fs * .42)}" width="${f1(wid[i] + fs * .12)}" height="${f1(fs * 1.32)}" rx="${f1(fs * .22)}" fill="${AMB}"/>`; x += wid[i]; });
    sp.push(rawS("cvp", h, { z:3, o:op, keep:{ x0, x1:x0 + pw, y0, y1:y0 + ph } }), Object.assign(txS("cvr", x0 + pw / 2, y0 + fs * 2.72, res, { fs, c:CG, own:true, fix:true, z:4, o:op }))); COVER = { cv, o:op };
  }
  let COVER = null;

  /* ---------------- tabs 1 and 2: a story ---------------- */
  const segL = (sp, key, F, L, x0, x1, c, o) => { if(x1 - x0 > 1e-6) sp.push(plS(key, [F.P([x0, yOf(L, x0)]), F.P([x1, yOf(L, x1)])], c, Object.assign({ sw:lw() * 1.1, z:2 }, o || {}))); };
  function sceneStory(k){
    const q = S.q, R = S.R, s = R.s, id = idAt(k), sp = [], u = G.u, e = G.e, L = R.L, two = q.kind === "photo2", v = S.votes[id], live = id === "live", big = (n, i) => { const w = Math.min(G.card ? G.H * .76 : boxAt(0).h * .62, (G.card ? G.W : boxAt(0).w) * (n > 1 ? .38 : .5)) , b = G.card ? { x:0, y:0, w:G.W, h:G.H } : boxAt(0); return { c:[b.x + b.w * (n > 1 ? (i ? .72 : .28) : .5), b.y + b.h / 2], w }; };
    const Ps = two ? [R.P, R.Q] : [R.P];
    if(id === "card"){ Ps.forEach((p, i) => { const B = big(Ps.length, i); photoS(sp, "ph" + i, B.c, B.w, p[0], p[1]); }); return sp; }
    const F = storyF(k), yl = F.yl, w = phW(F), up = L.m.v > 0, end = R.end, gx = Math.max(1, stepFor(F.sx, txW("10", u * .82) * 1.6));
    axesS(sp, F, { xg:1, yg:yl, xl:gx, yl, yf:z => YV(s, z), xt:unH(s.x), yt:unH(s.y), ytx:Math.max(u * .4, F.x - u * 2.6), key:"s", o:id === "pt" ? seg(e, .15, .6) : 1 }); if(R.lo < 0) sp.push(rawS("axo", "", { lines:[{ x1:F.x, y1:F.Y(0), x2:F.R, y2:F.Y(0) }] }));
    const pt = (p, i, o) => ptS(sp, "P" + i, F, p, Object.assign({ h:PT(p), c:CB, r:u * .42, off:up ? [-1, -1] : [-1, 1], pri:8 }, o || {})), Gd = (p, o) => { const a = F.P([p[0], 0]), b = F.P(p), c = F.P([0, p[1]]); sp.push(plS("gd" + p[0], [a, b, c], CB, { sw:1.8, dash:"4 5", z:1, soft:true, o })); }, still = (ps) => ps.forEach((p, i) => photoS(sp, "ph" + i, phAt(F, p, w, i === 1), w, p[0], p[1])), XS = n => SHU[s.x.u] ? `${vs(n)} ${SHU[s.x.u]}` : XU(s, n);
    if(id === "pt"){ const t = ease(seg(e, .05, .7)); Ps.forEach((p, i) => { const B = big(Ps.length, i), c = phAt(F, p, w, i === 1); photoS(sp, "ph" + i, lerp2(B.c, c, t), lerp(B.w, w, t), p[0], p[1]); Gd(p, seg(e, .7, .9) * .8); pt(p, i, { o:seg(e, .7, .85) }); }); return sp; }
    if(live){
      const l = needLive();
      if(two){
        const A = l.A, B = l.B, m = rat(B[1] - A[1], B[0] - A[0]), z = thruL(m, A), a0 = clamp(m.v ? -z.c.v / m.v : 0, 0, R.X), x0 = m.v > 0 && z.c.v < 0 ? Math.max(0, r6(-z.c.v / m.v)) : m.v < 0 && z.c.v > R.hi ? (R.hi - z.c.v) / m.v : 0, x1 = m.v < 0 && !s.below ? Math.min(R.X, -z.c.v / m.v) : m.v > 0 ? Math.min(R.X, (R.hi - z.c.v) / m.v) : m.v < 0 ? Math.min(R.X, (R.lo - z.c.v) / m.v) : R.X; segL(sp, "line", F, z, Math.max(0, x0), x1, CA); triS(sp, "T", F, A, B, { ax:vs(r6(B[0] - A[0])), ay:vs(r6(B[1] - A[1])), mark:false });
        if(z.c.v >= F.y0 && z.c.v <= F.y1) sp.push(dotS("S", F.P([0, z.c.v]), CS, u * .4, { z:4 })); handS(sp, "hA", F, A, PT(A), CB, m.v > 0 ? [-1, -1] : [-1, 1]); handS(sp, "hB", F, B, PT(B), CB, m.v > 0 ? [-1, -1] : [1, -1]); return sp;
      }
      const x = l.x, X = Math.round(x), y = yOf(L, x); segL(sp, "line", F, L, 0, end, CA); if(X + 1 <= end + 1e-9) triS(sp, "T", F, [X, yOf(L, X)], [X + 1, yOf(L, X + 1)], { ax:"1", ay:vs(R.m), mark:false }); sp.push(dotS("S", F.P([0, R.c]), CS, u * .4, { z:3 })); photoS(sp, "ph0", phAt(F, [x, y], w), w, X, yOf(L, X)); handS(sp, "hx", F, [x, y], PT([X, yOf(L, X)]), CB, up ? [-1, -1] : [-1, 1]); return sp;
    }
    if(!two){
      const { x, y, x2, y2, P, Q } = R, xm = r6(Math.min(end - .4, x + (end - x) * .72)), M0 = [xm, yOf(L, xm)];
      if(id !== "start" && id !== "tidy") still([P]); pt(P, 0);
      if(id === "other"){ const t = rv(k, "other"); if(t <= 0){ const a = F.P([x2, y]), b = F.P([x2, y2]); sp.push(plS("tx", [F.P(P), a], CO, { sw:Math.max(2.6, u * .17), z:2, soft:true, o:seg(e, .3, .8) }), plS("tv", [F.P([x2, R.lo]), F.P([x2, R.hi])], COL.unk, { sw:2, dash:"5 6", z:1, soft:true, o:seg(e, .5, .9) }), txS("txt", (F.P(P)[0] + a[0]) / 2, a[1] + (up ? u * 1.05 : -u * .45), XS(R.d), { fs:u * .95, c:CO, pri:6, o:seg(e, .5, .9), alts:[{ x:(F.P(P)[0] + a[0]) / 2, y:a[1] + (up ? -u * .45 : u * 1.05), pen:2 }, { x:lerp(F.P(P)[0], a[0], .7), y:a[1] + (up ? u * 1.05 : -u * .45), pen:3 }] })); sp.push(txS("tq", b[0] + u * .9, (a[1] + b[1]) / 2 + u * .4, "?", { fs:u * 1.5, c:COL.unk, pri:8, o:seg(e, .6, 1) })); } else { triS(sp, "T", F, P, Q, { ax:XS(R.d), ay:`${vs(r6(y2 - y))}${s.y.$ ? "" : " " + (s.y.s || "")}`, t, mark:false }); if(t >= 1) ptS(sp, "Q", F, Q, { h:PT(Q), c:CG, r:u * .4, off:up ? [-1, -1] : [1, 1], pri:7 }); } return sp; }
      const grow = id === "any" ? seg(e, .1, .75) : 1; segL(sp, "line", F, L, lerp(x, 0, grow), lerp(x, end, grow), CA);
      if(id === "any" || id === "name"){ const z = id === "any" ? ease(seg(e, .1, .95)) : 1, xz = lerp(x2, xm, z), Z = [xz, yOf(L, xz)]; triS(sp, "T", F, P, Z, { ax:sumT([[1, "x"], [-x, ""]]), ay:sumT([[1, "y"], [-y, ""]]), c:CB, mark:false, pri:7 }); ptS(sp, "Q", F, Z, { h:"(~x~, ~y~)", c:COL.ink, r:u * .4, off:up ? [-1, -1] : [1, .4], pri:7 }); return sp; }
      if(id === "start"){ const t = rv(k, "start"), xs = lerp(x, 0, t), Z = [xs, yOf(L, xs)]; photoS(sp, "ph0", phAt(F, Z, w), w, Math.round(xs), yOf(L, Math.round(xs))); if(t > 0 && t < 1) sp.push(dotS("mv", F.P(Z), CS, u * .4, { z:4 })); if(t >= 1){ ynumS(sp, F, R.c, YV(s, R.c), CS, {}); sp.push(dotS("mv", F.P([0, R.c]), CS, u * .44, { z:4 })); } else if(t <= 0) askS(sp, "aS", F.P([0, R.c]), seg(e, .5, 1)); return sp; }
      if(id === "tidy"){ ynumS(sp, F, R.c, YV(s, R.c), CS, {}); sp.push(dotS("mv", F.P([0, R.c]), CS, u * .44, { z:4 })); photoS(sp, "ph0", phAt(F, [0, R.c], w), w, 0, R.c); eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:[.72, .6, .84, .5], side:up ? 1 : 1, pri:6 }); return sp; }
      return sp;
    }
    const { P, Q } = R; still([P, Q]); pt(P, 0); ptS(sp, "P1", F, Q, { h:PT(Q), c:CB, r:u * .42, off:up ? [-1, -1] : [-1, 1], pri:8 });
    const dT = { ax:XS(r6(Q[0] - P[0])), ay:`${vs(r6(Q[1] - P[1]))}${s.y.$ ? "" : " " + (s.y.s || "")}` };
    if(id === "pred") return sp;
    if(id === "grad"){ const t = rv(k, "grad"); triS(sp, "T", F, P, Q, Object.assign({ mark:false, t:v == null ? 1 : t }, v == null ? { o:.55 * seg(e, .3, .9), dash:"5 5", fill:false } : dT)); return sp; }
    segL(sp, "line", F, L, id === "one" ? lerp(P[0], 0, seg(e, .15, .9)) : 0, id === "one" ? lerp(P[0], end, seg(e, .15, .9)) : end, CA); if(id !== "chk") triS(sp, "T", F, P, Q, Object.assign({ mark:false, o:.6 }, dT));
    ynumS(sp, F, R.c, YV(s, R.c), CS, { o:id === "one" ? seg(e, .85, 1) : 1 }); sp.push(dotS("S", F.P([0, R.c]), CS, u * .44, { z:4, o:id === "one" ? seg(e, .85, 1) : 1 })); if(id === "both") sp.push({ t:"cir", k:"rg", x:F.P(Q)[0], y:F.P(Q)[1], r:u * .8, c:CB, sw:3, z:3, o:seg(e, .4, .9) }); if(id === "chk"){ eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:[.86, .8, .92, .3, .2, .5], pri:6 }); const a = F.P([Q[0], Math.max(R.lo, 0)]); sp.push(plS("cu", [a, lerp2(a, F.P(Q), seg(e, .1, .6))], CG, { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] })); }
    return sp;
  }

  /* ---------------- tab 1: a point and a gradient ---------------- */
  function scenePt(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { L, m, P, Q, s } = R, v = S.votes[id], read = q.kind === "read"; planeS(sp, F);
    const pP = o => ptS(sp, "P", F, P, Object.assign({ h:PT(P), c:CB, r:u * .42, off:[-1, m.v > 0 ? -1 : 1], pri:8 }, o || {}));
    if(id === "live"){ const l = needLive(), Z = l.L, p = l.P; lineS(sp, "line", F, Z, CA, {}); if(!Z.k && Z.m.n){ const s2 = [1, -1].find(z => inWin([p[0] + z * Z.m.d, p[1] + z * Z.m.n])); if(s2) stepTri(sp, "T", F, Z, p[0], { s:s2, mark:false }); } if(Math.abs(Z.c.v) < 6.3 && p[0] !== 0) startS(sp, F, Z.c); handS(sp, "hP", F, p, PT(p), CB, [-1, Z.m.v > 0 ? -1 : 1]); return sp; }
    if(id === "card"){ if(!read) pP(); return sp; }
    if(id === "see"){ if(v != null) pP(); return sp; }
    if(id === "grad"){ pP(); if(v != null) stepTri(sp, "T", F, L, P[0], { s }); return sp; }
    if(id === "pt" || id === "line"){ pP(); stepTri(sp, "T", F, L, P[0], { s, t:seg(e, .05, .55) }); lineS(sp, "line", F, L, CA, { t:seg(e, .55, 1), from:P[0] }); return sp; }
    lineS(sp, "line", F, L, CA, {});
    if(id === "form"){ pP(); const t = ease(seg(e, .05, .8)), Z = lerp2([P[0] + s * m.d, P[1] + s * m.n], Q, t); triS(sp, "G", F, P, Z, { ax:sumT([[1, "x"], [-P[0], ""]]), ay:sumT([[1, "y"], [-P[1], ""]]), c:CB, mark:false, pri:7 }); ptS(sp, "Q", F, Z, { h:"(~x~, ~y~)", c:COL.ink, r:u * .4, off:[Q[0] > P[0] ? 1 : -1, m.v > 0 === Q[0] > P[0] ? -1 : 1], pri:7 }); return sp; }
    if(id === "tidy"){ const t = rv(k, "tidy"); pP(); if(t > 0){ const xz = lerp(P[0], 0, t); if(t < 1) sp.push(dotS("mv", F.P([xz, yOf(L, xz)]), CS, u * .4, { z:4 })); else { startS(sp, F, L.c, {}); eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); } } return sp; }
    return sp;
  }

  /* ---------------- tab 2: two points, and the missing number ---------------- */
  function sceneTwo(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id]; planeS(sp, F);
    const nm = (key, n, p, off, o) => ptS(sp, key, F, p, Object.assign({ h:PN(n, p), c:CB, r:u * .42, off, pri:8 }, o || {}));
    if(id === "live"){ const { A, B } = needLive(), up = A[0] === B[0], L = up ? UP(A[0]) : thruL(rat(B[1] - A[1], B[0] - A[0]), A); lineS(sp, "line", F, L, CA, {}); if(!up && A[1] !== B[1]){ const [a, b] = A[0] < B[0] ? [A, B] : [B, A]; triS(sp, "T", F, a, b, { ax:vs(b[0] - a[0]), ay:vs(b[1] - a[1]), mark:false }); } if(!up && Math.abs(L.c.v) < 6.3 && A[0] && B[0]) startS(sp, F, L.c); const s = !up && L.m.v > 0; handS(sp, "hA", F, A, PN("A", A), CB, [-1, s ? -1 : 1]); handS(sp, "hB", F, B, PN("B", B), CB, [1, s ? 1 : -1]); return sp; }
    const { A, B, L, m } = R, up = m.v > 0, oA = [-1, up ? -1 : 1], oB = [1, up ? 1 : -1], T = o => triS(sp, "T", F, A, B, Object.assign({ mark:false, ax:vs(R.dx), ay:vs(R.dy) }, o || {}));
    nm("A", "A", A, oA); nm("B", "B", B, oB); if(id === "card" || id === "pred") return sp;
    if(id === "grad"){ T(v == null ? { ax:null, ay:null, dash:"5 5", fill:false, o:.55 * seg(e, .3, .9) } : { t:rv(k, "grad") }); return sp; }
    lineS(sp, "line", F, L, CA, { t:id === "one" ? seg(e, .15, .95) : 1, from:A[0] }); if(id === "one" || id === "both") T({ o:.6 }); const so = id === "one" ? seg(e, .85, 1) : 1; if(Math.abs(L.c.v) < F.y1 - .3 && A[0] && B[0]) startS(sp, F, L.c, { o:so });
    if(id === "both") sp.push({ t:"cir", k:"rg", x:F.P(B)[0], y:F.P(B)[1], r:u * .8, c:CB, sw:3, z:3, o:seg(e, .4, .9) });
    if(id === "chk"){ eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); const { ay } = axAt(F), a = [F.X(B[0]), ay], b = F.P(B); sp.push(plS("cu", [a, lerp2(a, b, seg(e, .1, .6))], CG, { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] })); }
    return sp;
  }
  function sceneBack(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { A, B, m, L, run, rise } = R, live = id === "live", v = S.votes[id]; planeS(sp, F);
    const oA = [run > 0 ? -1 : 1, m.v * run > 0 ? 1 : -1], X = F.X(q.x); if(id !== "card") sp.push(plS("vb", [[X, F.B - 4], [X, F.y + 4]], COL.unk, { sw:2.2, dash:"5 6", z:1, soft:true, o:id === "run" ? seg(e, .1, .5) : 1 }));
    if(live){ const k2 = needLive().k, P = [q.x, k2], M = rat(k2 - A[1], run), Z = thruL(M, A), ok = eqR(M, m); lineS(sp, "line", F, Z, ok ? CG : CA, {}); if(k2 !== A[1]){ const [a, b] = run > 0 ? [A, P] : [P, A]; triS(sp, "T", F, a, b, { ax:vs(Math.abs(run)), ay:vs(b[1] - a[1]), mark:false }); } ptS(sp, "A", F, A, { h:PN("A", A), c:CB, r:u * .42, off:oA, pri:8 }); handS(sp, "hK", F, P, PN("B", P), ok ? CG : CB, [run > 0 ? 1 : -1, -1]); return sp; }
    ptS(sp, "A", F, A, { h:PN("A", A), c:CB, r:u * .42, off:oA, pri:8 }); if(id === "card") return sp;
    const t = atS(k, "k") ? 1 : id === "grad" ? rv(k, "grad") : 0, C = [q.x, A[1]], a = F.P(A), c = F.P(C), b = F.P(B), sw = Math.max(2.6, u * .17);
    if(atS(k, "chk")) lineS(sp, "line", F, L, CA, { t:id === "chk" ? seg(e, .1, .9) : 1, from:A[0] });
    sp.push(plS("rx", [a, lerp2(a, c, id === "run" ? seg(e, .45, .9) : 1)], CO, { sw, z:2, soft:true, fi:[0, .01] })); if(e > .8 || id !== "run") sp.push(txS("rxt", (a[0] + c[0]) / 2, a[1] + (rise * 1 > 0 ? u * 1.05 : -u * .45), vs(run), { fs:u * .98, c:CO, pri:6, alts:[{ x:(a[0] + c[0]) / 2, y:a[1] + (rise > 0 ? -u * .45 : u * 1.05), pen:3 }, { x:(a[0] + c[0]) / 2, y:a[1] + (rise > 0 ? u * 2 : -u * 1.5), pen:4 }, { x:lerp(a[0], c[0], .8), y:a[1] + (rise > 0 ? u * 1.05 : -u * .45), pen:4 }, { x:lerp(a[0], c[0], .8), y:a[1] + (rise > 0 ? -u * .45 : u * 1.05), pen:5 }, { x:(a[0] + c[0]) / 2, y:a[1] + (rise > 0 ? -u * 1.6 : u * 2.1), pen:6 }] }));
    if(t > 0) sp.push(plS("ry", [c, lerp2(c, b, t)], CO, { sw, z:2, soft:true, fi:[0, .01] })); if(t >= 1) sp.push(txS("ryt", c[0] + (run > 0 ? 1 : -1) * u * 1.1, (b[1] + c[1]) / 2 + u * .34, vs(rise), { fs:u * .98, c:CO, pri:6, alts:[{ x:c[0] - (run > 0 ? 1 : -1) * u * 1.1, y:(b[1] + c[1]) / 2 + u * .34 }] }));
    if(t >= 1) ptS(sp, "B", F, B, { h:atS(k, "k") && (id !== "k" || v != null) ? PN("B", B) : `B(${vs(q.x)}, ~k~)`, c:CB, r:u * .42, off:[run > 0 ? 1 : -1, rise > 0 ? -1 : 1], pri:8 }); else sp.push(txS("Bq", X + u * 2.6, F.y + u * 1.5, `B(${vs(q.x)}, ~k~)`, { fs:u * 1.02, c:COL.unk, pri:7, o:id === "run" ? seg(e, .3, .7) : 1, alts:[{ x:X - u * 2.8, y:F.y + u * 1.5 }, { x:X + u * 2.6, y:F.B - u * 1 }, { x:X - u * 2.8, y:F.B - u * 1 }] }));
    return sp;
  }

  /* ---------------- tab 3 ---------------- */
  function axTitles(sp, F, x, y){ const u = G.u, { ax, ay, fs } = axAt(F), f = clamp(fs * 1.05, 11, 20); sp.push(txS("tx", F.R - u * .5, ay - u * .55, x, { fs:f, c:COL.line, cls:"ui", a:"end", fix:true, z:2 }), txS("ty", ax + u * .6, F.y + f * 1.05, y, { fs:f, c:COL.line, cls:"ui", a:"start", fix:true, z:2 })); }
  function sceneSpend(k){
    const q = S.q, R = S.R, { z, g, L, pr, xi, yi } = R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], big = Math.min(u * .42, F.sx * .32); planeS(sp, F, { uneq:R.uneq, names:false }); axTitles(sp, F, z.x.n, z.y.n);
    if(id === "card") return sp;
    if(id === "live"){
      const l = needLive(), Z = lineOf({ a:l.a, b:l.b, c:-l.T }), p = l.P, tot = l.a * p[0] + l.b * p[1], ok = tot === l.T, X = l.T / l.a, Y = l.T / l.b; const xa = Y > F.y1 ? (F.y1 - Y) / Z.m.v : 0, xb = Math.min(X, F.x1); if(xb > xa) sp.push(plS("line", [F.P([xa, yOf(Z, xa)]), F.P([xb, Math.max(0, yOf(Z, xb))])], CA, { sw:lw(), z:2 }));
      pairsOf(l.a, l.b, l.T).forEach((t, i) => { if(t[0] < F.x1 && t[1] < F.y1) sp.push(dotS("w" + i, F.P(t), CA, big * .8, { z:3 })); }); handS(sp, "hP", F, p, `${PT(p)}: ${z.v(tot)}`, ok ? CG : tot > l.T ? COL.red : CB, [1, -1]); return sp;
    }
    if(id === "find"){ const f = S.votes.find || { got:[] }; f.got.forEach((p, i) => sp.push(dotS("f" + p, F.P(p), CG, big, { z:3 }))); if(f.last && !f.got.some(p => eqP(p, f.last))){ const t = z.a * f.last[0] + z.b * f.last[1]; ptS(sp, "fl", F, f.last, { h:z.v(t), c:t > q.T ? COL.red : COL.unk, r:big, off:[1, -1] }); } else if(f.last) ptS(sp, "fk", F, f.last, { h:z.v(q.T) + " ✓", c:CG, r:big, off:[1, -1] }); return sp; }
    const nP = pr.length, eqOn = atS(k, "eq") ? rv(k, "eq") : 0;
    if(eqOn > 0){ const a = F.P([0, yi]), b = F.P([xi, 0]); sp.push(plS("line", [a, lerp2(a, b, eqOn)], CA, { sw:lw(), z:2, fi:[0, .01] })); }
    pr.forEach((p, i) => { const t = id === "all" ? seg(e, i / nP * .8, i / nP * .8 + .12) : 1; sp.push(dotS("w" + i, F.P(p), atS(k, "ends") && (p[0] === 0 || p[1] === 0) ? CS : CA, big, { z:3, o:t })); });
    if(id === "all" || id === "eq"){ const a = pr[0], b = pr[1]; triS(sp, "T", F, a, b, { ax:`+${vs(R.dx)}`, ay:`${MINUS}${vs(-R.dy)}`, mark:false, t:id === "all" ? seg(e, .8, 1) : 1, o:id === "eq" && eqOn > 0 ? .5 : 1 }); if(id === "all") pr.slice(1, 4).forEach((p, i) => ptS(sp, "wl" + i, F, p, { h:PT(p), c:CA, r:big, off:[1, -1], o:seg(e, .85, 1), pri:5 })); }
    if(id === "ends"){ const t = rv(k, "ends"), w = t < .5 ? "y" : "x"; covS(sp, F, g, false, w, v == null ? "~x~ = ?" : t < .5 ? `~x~ = ${vs(xi)}` : t >= 1 ? `~x~ = ${vs(xi)}, ~y~ = ${vs(yi)}` : `~y~ = ${vs(yi)}`); if(v == null) askS(sp, "aX", F.P([xi, 0]), seg(e, .4, .9)); else { ptS(sp, "I1", F, [xi, 0], { h:PT([xi, 0]), c:CS, r:big * 1.15, off:[.4, -1], pri:8 }); if(t > .55) ptS(sp, "I2", F, [0, yi], { h:PT([0, yi]), c:CS, r:big * 1.15, off:[1, -.2], pri:8 }); } return sp; }
    if(id === "swap"){ const t = rv(k, "swap"), p = pr.find(p => p[0] + 1 <= xi && p[0] > 0) || pr[0], Z = [p[0] + 1, yOf(L, p[0] + 1)]; if(v == null){ const a = F.P(p), b = F.P([p[0] + 1, p[1]]); sp.push(plS("sw1", [a, lerp2(a, b, seg(e, .3, .8))], CO, { sw:Math.max(2.6, u * .17), z:3, soft:true, fi:[0, .01] }), txS("swq", b[0] + u * .8, b[1] + u * 1.4, "?", { fs:u * 1.4, c:COL.unk, pri:7, o:seg(e, .6, 1) }), txS("sw1t", (a[0] + b[0]) / 2, a[1] - u * .5, "+1", { fs:u * .95, c:CO, pri:7, o:seg(e, .6, 1) })); } else { triS(sp, "T", F, p, Z, { ax:"+1", ay:MINUS + fracT(absR(L.m)), t, mark:false, pri:8 }); if(t >= 1) sp.push(dotS("sz", F.P(Z), CO, big * .8, { z:4 })); } ptS(sp, "sp", F, p, { h:PT(p), c:CA, r:big, off:[-1, .8], pri:6 }); return sp; }
    if(atS(k, "gen")){ const wide = { at:[.55, .45, .65, .35, .75, .25] }; if(id === "what" && v != null) sp.push(plS("line2", [F.P([0, yi]), F.P([xi, 0])], AMB, { sw:lw() * .55, z:3 })); [[xi, 0], [0, yi]].forEach((p, i) => ptS(sp, "I" + (i + 1), F, p, { h:id === "gen" && i && v == null ? null : PT(p), c:CS, r:big * 1.15, off:i ? [1, -.2] : [.4, -1], pri:7 })); eqLabS(sp, "lab", F, L, id === "gen" ? genT(g) : id === "yis" ? (v == null ? genT(g) : eqT(L)) : genT(g, { eq:true }), CA, wide); if(id === "what" && v != null) eqLabS(sp, "lab2", F, L, genT(scaleG(g, 2), { eq:true }), "#b45309", { at:[.3, .22, .4, .15], pri:5 }); }
    return sp;
  }
  function sceneGen(k){
    const q = S.q, R = S.R, { g, L } = R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], xi = xIntOf(L), yi = L.c, to = q.kind === "to"; planeS(sp, F);
    if(id === "live"){
      const l = needLive(), gg = { a:l.a, b:l.b, c:l.c }; if(!l.a && !l.b) return sp; const Z = lineOf(gg); lineS(sp, "line", F, Z, CA, {}); if(!Z.k && Math.abs(Z.c.v) < 6.6) ptS(sp, "Y", F, [0, Z.c.v], { h:Z.c.n ? fracT(Z.c) : null, c:CS, r:u * .4, off:[-1, -.4], pri:7 }); const x = xIntOf(Z); if(x && Math.abs(x.v) < 7.8 && (x.n || Z.k)) ptS(sp, "X", F, [x.v, 0], { h:fracT(x), c:CS, r:u * .4, off:[.5, 1], pri:7 }); eqLabS(sp, "lab", F, Z, genT(gg), CA, {}); return sp;
    }
    const X = [xi.v, 0], Y = [0, yi.v], ptX = o => ptS(sp, "X", F, X, Object.assign({ h:fracT(xi), c:CS, r:u * .42, off:[Math.sign(xi.v) || .5, L.m.v > 0 === xi.v > 0 ? 1 : -.8], pri:8 }, o || {})), ptY = o => ptS(sp, "Y", F, Y, Object.assign({ h:fracT(yi), c:CS, r:u * .42, off:[-1, -.4], pri:8 }, o || {}));
    if(id === "card") return sp;
    if(to){
      if(id !== "same"){ lineS(sp, "line", F, L, CA, { t:S.step === 1 && k === 1 ? e : 1, from:0 }); if(!(k === 1 && e < 1)) eqLabS(sp, "lab", F, L, eqT(L), CA, {}); return sp; }
      startS(sp, F, L.c, { key:"Y" }); stepTri(sp, "T", F, L, 0, { t:seg(e, 0, .35), s:inWin([L.m.d, L.c.v + L.m.n]) ? 1 : -1 }); lineS(sp, "line", F, L, CA, {}); lineS(sp, "line2", F, L, AMB, { t:seg(e, .4, .95), from:0, sw:lw() * .5, z:3 }); ptX({ o:seg(e, .85, 1) }); eqLabS(sp, "lab", F, L, genT(g), "#b45309", {}); return sp;
    }
    if(id === "xi"){ const t = rv(k, "xi"); covS(sp, F, g, true, "y", v == null ? "~x~ = ?" : `~x~ = ${fracT(xi)}`); if(v != null) ptX({ o:seg(t, .3, .8) }); return sp; }
    if(id === "yi"){ const t = rv(k, "yi"); ptX(); covS(sp, F, g, true, "x", v == null ? "~y~ = ?" : `~y~ = ${fracT(yi)}`); if(v != null) ptY({ o:seg(t, .3, .8) }); return sp; }
    const [a, b] = xi.v < 0 ? [X, Y] : [Y, X]; ptX(); ptY(); lineS(sp, "line", F, L, CA, { t:id === "line" ? seg(e, .05, .6) : 1, from:0 });
    if(id === "line") triS(sp, "T", F, a, b, { ax:fracT(absR(xi)), ay:(L.m.v < 0 ? MINUS : "") + fracT(absR(yi)), t:seg(e, .55, 1), mark:false });
    if(id === "yis" || id === "line") eqLabS(sp, "lab", F, L, id === "yis" && v != null ? eqT(L) : genT(g), CA, {});
    if(id === "what"){ eqLabS(sp, "lab", F, L, genT(g), COL.muted, { pri:4 }); if(v != null){ const z = lineOf({ a:g.a, b:0, c:g.c }); lineS(sp, "up", F, z, AMB, {}); eqLabS(sp, "labu", F, z, eqT(z), "#b45309", { at:[.88, .12, .78, .22], pri:8 }); } }
    return sp;
  }

  /* ---------------- tab 4 ---------------- */
  const SHOW = { gi:3.3, pg:1.75, gen:.6 }, COAT = { gi:"#7dd3c8", pg:"#7c3aed", gen:"#fcd34d" };   /* three coats of one line: a wide one, a narrower one on top, and a thin one on top of that */
  function coatS(sp, F, f, L, t, from){ lineS(sp, "c" + f, F, L, COAT[f], { t, from, sw:lw() * SHOW[f], z:f === "gi" ? 1 : f === "pg" ? 2 : 3 }); }
  function sceneCoats(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], Z = {}; R.F.forEach(z => { Z[z.f] = z; }); planeS(sp, F); if(id === "card" || id === "pred") return sp;
    if(id === "live"){ const L = liveAB(); FORMS.forEach(f => coatS(sp, F, f, L, 1, 0)); const { A, B } = needLive(); handS(sp, "hA", F, A, PT(A), CB, [-1, !L.k && L.m.v > 0 ? -1 : 1]); handS(sp, "hB", F, B, PT(B), CB, [1, !L.k && L.m.v > 0 ? 1 : -1]); return sp; }
    const on = f => atS(k, f), T = f => isS(k, f) ? e : 1, L = q.L, Pp = Z.pg.P, dim = f => !["gi", "pg", "gen"].includes(id) || id === f;
    if(on("gi")){ coatS(sp, F, "gi", Z.gi.L, seg(T("gi"), .5, 1), 0); if(id === "gi"){ startS(sp, F, L.c, {}); stepTri(sp, "T", F, L, 0, { t:seg(e, .05, .5), s:inWin([L.m.d, L.c.v + L.m.n]) ? 1 : -1 }); } }
    if(on("pg")){ coatS(sp, F, "pg", Z.pg.L, seg(T("pg"), .5, 1), Pp[0]); if(id === "pg"){ ptS(sp, "P", F, Pp, { h:PT(Pp), c:CB, r:u * .42, off:[1, -1], pri:8 }); stepTri(sp, "T2", F, Z.pg.L, Pp[0], { t:seg(e, .05, .5), s:inWin([Pp[0] + L.m.d, Pp[1] + L.m.n]) ? 1 : -1 }); } }
    if(on("gen")){ const l = Z.gen.L, xi = xIntOf(l); coatS(sp, F, "gen", l, seg(T("gen"), .5, 1), 0); if(id === "gen"){ ptS(sp, "gx", F, [xi.v, 0], { h:fracT(xi), c:"#b45309", r:u * .4, off:[.4, 1], pri:8, o:seg(e, .05, .25) }); ptS(sp, "gy", F, [0, l.c.v], { h:fracT(l.c), c:"#b45309", r:u * .4, off:[-1, -.4], pri:8, o:seg(e, .25, .45) }); } }
    if(id === "w1" && v != null) startS(sp, F, L.c, {}); if(id === "w2" && v != null){ ptS(sp, "P", F, q.P, { h:PT(q.P), c:CB, r:u * .42, off:[1, -1], pri:8 }); stepTri(sp, "T2", F, L, q.P[0], { s:inWin([q.P[0] + L.m.d, q.P[1] + L.m.n]) ? 1 : -1 }); }
    if(id === "w3" && v != null){ const xi = xIntOf(L); ptS(sp, "gx", F, [xi.v, 0], { h:fracT(xi), c:"#b45309", r:u * .42, off:[.4, 1], pri:8 }); ptS(sp, "gy", F, [0, L.c.v], { h:fracT(L.c), c:"#b45309", r:u * .42, off:[-1, -.4], pri:8 }); }
    if(id === "why" && R.n === 2){ const z = Z[q.odd]; eqLabS(sp, "lo", F, z.L, eqT(z.L), FC[q.odd] === AMB ? "#b45309" : FC[q.odd], { pri:7 }); eqLabS(sp, "la", F, L, eqT(L), CA, { pri:6 }); }
    return sp;
  }
  function sceneDraw(k){
    const q = S.q, R = S.R, { L, E, far } = R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), a = S.votes.p1, b = S.votes.p2, on = p => Math.abs(yOf(L, p[0]) - p[1]) < 1e-9; planeS(sp, F); if(id === "card") return sp;
    if(id === "live"){ const l = needLive(), Z = liveAB(), ok = sameL(Z, l.goal.L); lineS(sp, "line", F, Z, ok ? CG : CA, { sw:lw() * (ok ? 1.3 : 1) }); handS(sp, "hA", F, l.A, PT(l.A), ok ? CG : CB, [-1, !Z.k && Z.m.v > 0 ? -1 : 1]); handS(sp, "hB", F, l.B, PT(l.B), ok ? CG : CB, [1, !Z.k && Z.m.v > 0 ? 1 : -1]); return sp; }
    if(id === "p1"){ spotS(sp, F, "g1", a); return sp; } if(id === "p2"){ spotS(sp, F, "g1", a, a && on(a)); spotS(sp, F, "g2", b); return sp; }
    const pE = (i, o) => ptS(sp, "E" + i, F, E[i], Object.assign({ h:PT(E[i]), c:CS, r:u * .42, off:i ? [1, L.m.v > 0 ? 1 : -1] : [-1, L.m.v > 0 ? -1 : 1], pri:8 }, o || {}));
    pE(0, { o:id === "line" ? seg(e, .02, .2) : .75 }); pE(1, { o:id === "line" ? seg(e, .25, .45) : .75 }); lineS(sp, "line", F, L, CA, { t:id === "line" ? seg(e, .48, 1) : 1, from:E[0][0] });
    if(id === "line"){ if(q.f !== "gen") triS(sp, "T", F, ...(E[0][0] < E[1][0] ? [E[0], E[1]] : [E[1], E[0]]), { ax:vs(L.m.d), ay:vs(L.m.n), t:seg(e, .2, .5), mark:false }); if(a) spotS(sp, F, "g1", a, on(a)); if(b && !(a && eqP(a, b))) spotS(sp, F, "g2", b, on(b)); }
    if(id === "chk") chkS(sp, F, L, far, e); if(id === "chk") eqLabS(sp, "lab", F, L, fT(q), CA, {});
    return sp;
  }

  /* ---------------- tab 5 ---------------- */
  /* before anything is drawn, the board is the page the reasons are written on */
  function sheetS(sp, k){
    const q = S.q, R = S.R, u = G.u, e = G.e, id = idAt(k), B = G.card ? { x:8, y:8, w:G.W - 16, h:G.H - 16 } : boxAt(k), side = B.w > B.h * 1.05, gp = u * 1.1, n = 2, pw = side ? (B.w - gp) / 2 : B.w, tH = Math.min(B.h * .26, u * 5.6), ph = Math.min(side ? B.h - tH - gp : (B.h - tH - 2 * gp) / 2, u * 11), y0 = B.y + (B.h - (side ? ph : 2 * ph + gp) - gp - tH) / 2;
    G.rc = null; const Z = [q.A, q.B], M = ["m1", "m2"], col = [CA, CB], bg = ["#f0fdfa", "#f5f3ff"], bc = ["#99f6e4", "#ddd6fe"];
    Z.forEach((z, i) => {
      const x = B.x + (side ? i * (pw + gp) : 0), y = y0 + (side ? 0 : i * (ph + gp)), L = z.L, known = atS(k, M[i]) && (!isS(k, M[i]) || S.votes[M[i]] != null), now = isS(k, M[i]), h = fT(z), fs = Math.min(u * 2, ph * .24, (pw - u * 1.6) / txW(h, 1)), up = !!L.k, mt = up ? "no gradient" : fracT(L.m), cx = x + pw / 2;
      sp.push(rawS("sh" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(u * 1.1)}" fill="${bg[i]}" stroke="${now ? COL.unk : bc[i]}" stroke-width="${now ? 3 : 2}"/>`, { z:0 }));
      sp.push(txS("shn" + i, cx, y + ph * .2, `Line ${i + 1}`, { fs:Math.min(u * .95, ph * .12), cls:"ui", c:col[i], own:true, fix:true, z:2 }), txS("she" + i, cx, y + ph * .5, h, { fs, c:COL.ink, own:true, fix:true, z:2 }));
      if(atS(k, "m1") || id === "test") sp.push(txS("shm" + i, cx, y + ph * .84, known ? (up ? mt : `gradient ${mt}`) : "gradient ?", { fs:Math.min(u * 1.35, ph * .18), c:known ? CO : COL.unk, cls:"mt", own:true, fix:true, z:2, o:known || now ? 1 : .45 }));
    });
    const yb = y0 + (side ? ph : 2 * ph + gp) + gp; if(G.card) return;
    if(!atS(k, "test")){ sp.push(rawS("sht0", `<rect x="${f1(B.x)}" y="${f1(yb)}" width="${f1(B.w)}" height="${f1(tH)}" rx="${f1(u * 1.1)}" fill="#fff" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="7 7"/>`, { z:0 }), txS("shq", B.x + B.w / 2, yb + tH / 2 + u * .35, "parallel, perpendicular or neither?", { fs:Math.min(u * 1.05, (B.w - u * 2) / txW("parallel, perpendicular or neither?", 1, "ui")), cls:"ui", c:COL.muted, own:true, fix:true, z:2 })); return; }
    const v = S.votes.test, tx = R.lu ? "one level, one upright" : R.ok === "par" || R.ok === "same" ? `${fracT(R.A.m)} = ${fracT(R.B.m)}` : `${fracT(R.A.m)} × ${R.B.m.n < 0 ? `(${fracT(R.B.m)})` : fracT(R.B.m)} = ${v == null ? "?" : fracT(R.p)}`, end = { par:"parallel", perp:"perpendicular", no:"neither", same:"the same line" }[R.ok], o = seg(e, .2, .8);
    sp.push(rawS("sht", `<rect x="${f1(B.x)}" y="${f1(yb)}" width="${f1(B.w)}" height="${f1(tH)}" rx="${f1(u * 1.1)}" fill="${v == null ? "#fff" : "#f0fdf4"}" stroke="${v == null ? COL.unk : "#86efac"}" stroke-width="2.4"/>`, { z:0, o }), txS("sh1", B.x + B.w / 2, yb + tH * (v == null ? .6 : .42), tx, { fs:Math.min(u * 1.7, tH * .32, (B.w - u * 2) / txW(tx, 1)), c:CO, own:true, fix:true, z:2, o }));
    if(v != null) sp.push(txS("sh2", B.x + B.w / 2, yb + tH * .82, cap(end), { fs:Math.min(u * 1.5, tH * .28), cls:"ui", c:CG, own:true, fix:true, z:2 }));
  }
  function levUp(sp, F, X){ const z = G.u * .85, p = F.P(X); sp.push(plS("ra", [[p[0] + z, p[1]], [p[0] + z, p[1] - z], [p[0], p[1] - z]], CG, { sw:Math.max(2.4, G.u * .15), z:3, soft:true, o:seg(G.e, .8, 1) })); }
  function sceneSay(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e; if(id !== "see" && id !== "live"){ sheetS(sp, k); return sp; }
    const F = planeNow(k); planeS(sp, F); const A = R.A;
    if(id === "live"){ const Z = liveAB(), rl = relOf(A, Z), X = crossOf(A, Z), l = needLive(); lineS(sp, "A", F, A, CA, { sw:rl === "same" ? lw() * 1.9 : lw() }); lineS(sp, "B", F, Z, CB, {}); if(rl !== "same") eqLabS(sp, "la", F, A, fT(q.A), CA, { pri:5 }); if(X && rl === "perp" && inWin(X)){ if(A.k || Z.k) levUp(sp, F, X); else cornerS(sp, F, X, A.m.v); } [["hA", l.A], ["hB", l.B]].forEach(([h, p], i) => handS(sp, h, F, p, PT(p), CB, [i ? 1 : -1, !Z.k && Z.m.v > 0 === !!i ? 1 : -1])); return sp; }
    const same = R.ok === "same"; lineS(sp, "A", F, A, CA, { t:seg(e, .05, .5), from:0, sw:same ? lw() * 2 : lw() }); lineS(sp, "B", F, R.B, CB, { t:seg(e, .45, .9), from:0, sw:same ? lw() * .8 : lw(), z:3 }); eqLabS(sp, "la", F, A, fT(q.A), CA, { at:[.93, .84, .74, .1, .2, .62], pri:6 }); eqLabS(sp, "lb", F, R.B, fT(q.B), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1, pri:6 });
    if(R.ok === "perp" && R.X){ if(R.lu) levUp(sp, F, R.X); else cornerS(sp, F, R.X, A.m.v, { o:seg(e, .85, 1) }); }
    return sp;
  }
  function sceneFind(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { A, w } = R, live = id === "live", P = live ? needLive().P : R.P, B = live ? thruL(w, P) : R.B; planeS(sp, F); lineS(sp, "A", F, A, CA, {}); eqLabS(sp, "la", F, A, fT(q.A), CA, { pri:5 });
    const nP = PN("P", P), pP = () => ptS(sp, "P", F, P, { h:nP, c:CB, r:u * .42, off:[P[0] > 0 ? 1 : -1, -1], pri:8 }), sq = o => { if(q.rel === "perp"){ const X = crossOf(A, B); if(X && inWin(X)) cornerS(sp, F, X, A.m.v, o); } };
    if(live){ lineS(sp, "B", F, B, CB, {}); if(Math.abs(B.c.v) < 6.3 && P[0]) startS(sp, F, B.c); sq(); handS(sp, "hP", F, P, nP, CB, [P[0] > 0 ? 1 : -1, -1]); return sp; }
    pP(); if(id === "m2" && S.votes.m2 != null || id === "pg") stepTri(sp, "T", F, B, P[0], { s:inWin([P[0] + w.d, P[1] + w.n]) ? 1 : -1, c:CB, mark:false });
    if(id === "see"){ lineS(sp, "B", F, B, CB, { t:seg(e, .05, .8), from:P[0] }); eqLabS(sp, "lb", F, B, eqT(B), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1, pri:6 }); sq({ o:seg(e, .85, 1) }); }
    return sp;
  }
  function sceneK(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { A, w } = R, live = id === "live"; planeS(sp, F); lineS(sp, "A", F, A, CA, {}); eqLabS(sp, "la", F, A, fT(q.A), CA, { pri:5 }); if(id === "card") return sp;
    const kk = live ? needLive().k : q.k, B = lineOf(gK(q, kk)), Y = [0, R.y0], rl = relOf(A, B), ok = rl === q.rel;
    if(live || id === "see"){ lineS(sp, "B", F, B, live && ok ? CG : CB, { t:live ? 1 : seg(e, .05, .8), from:0 }); eqLabS(sp, "lb", F, B, genT(gK(q, kk)), live && ok ? CG : CB, { at:[.1, .2, .3, .9, .8, .7], side:-1, pri:6 }); if(live) ptS(sp, "Y", F, Y, { h:vs(R.y0), c:CS, r:u * .42, off:[-1, -.4], pri:7 }); const X = crossOf(A, B); if(rl === "perp" && X && inWin(X)){ if(B.m && !B.m.n) return sp; cornerS(sp, F, X, A.m.v, { o:live ? 1 : seg(e, .85, 1) }); } }
    return sp;
  }

  /* ---------------- the scene of a step, and the question card ---------------- */
  function sceneRaw(k){
    const K = S.q.kind; G.hits = []; COVER = null;
    const sp = isStory(S.q) ? sceneStory(k) : ({ pt:scenePt, read:scenePt, two:sceneTwo, back:sceneBack, spend:sceneSpend, gen:sceneGen, to:sceneGen, coats:sceneCoats, draw:sceneDraw, say:sceneSay, find:sceneFind, k:sceneK })[K](k);
    /* the cover goes over the words, so it is drawn last */
    if(COVER && COVER.cv) sp.push(rawS("cvc", COVER.cv, { z:4, o:COVER.o }));
    return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const T_SST = ["Start and Step", TL("stage-5/algebra/start-and-step"), "the start and the step"], T_OTT = ["One Triangle, Three Questions", TL("stage-5/algebra/one-triangle-three-questions"), "gradient from two points"], T_KIT = ["Keep It True", TL("stage-5/algebra/keep-it-true"), "the same move on both sides"], T_TLP = ["Two Lines, One Point", TL("stage-5/algebra/two-lines-one-point"), "where two lines meet"];
  /* the gradients to choose from */
  const GLIST = [[-4, 1], [-3, 1], [-2, 1], [-3, 2], [-1, 1], [-2, 3], [-1, 2], [-1, 3], [0, 1], [1, 3], [1, 2], [2, 3], [1, 1], [3, 2], [2, 1], [3, 1], [4, 1]].map(p => rat(...p));
  /* two grid points of a line, well apart, for its handles */
  function twoOn(L){ if(L.k) return [[L.k.v, -2], [L.k.v, 3]]; const g = gridOf(L, 6, 5); if(g.length > 1){ const i = Math.max(0, Math.floor(g.length / 2) - 2), a = g[Math.min(i, g.length - 2)], b = g[Math.min(g.length - 1, i + 3)]; return eqP(a, b) ? [g[0], g[g.length - 1]] : [a, b]; } return [[0, Math.round(clamp(L.c.v, -5, 5))], [3, Math.round(clamp(L.c.v + 3 * L.m.v, -5, 5))]]; }
  /* the three forms: from the point in the question, so that the point-gradient form isn't written from the start */
  function coatsAB(L, P){ const T = twoOn(L), g = gridOf(L, 6, 5).filter(p => p[0] && !eqP(p, P)), B = g.sort((a, b) => Math.abs(dist(a, P) - 4) - Math.abs(dist(b, P) - 4))[0] || T.find(p => !eqP(p, P)); return { A:P.slice(), B:B.slice() }; }
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R, K = q.kind, two = L => { const [A, B] = twoOn(L); return { A:A.slice(), B:B.slice() }; };
    return S.live = K === "photo" ? { x:R.x, hide:false } : K === "photo2" ? { A:R.P.slice(), B:R.Q.slice() } : K === "pt" || K === "read" ? { L:R.L, P:R.P.slice(), take:false }
      : K === "two" ? { A:R.A.slice(), B:R.B.slice() } : K === "back" ? { k:R.k } : K === "spend" ? { a:R.z.a, b:R.z.b, T:q.T, P:[Math.max(1, Math.round(R.xi * .3)), Math.max(1, Math.round(R.yi * .4))] }
      : K === "gen" || K === "to" ? { a:R.g.a, b:R.g.b, c:R.g.c, was:"" } : K === "coats" ? Object.assign(coatsAB(R.L || q.L, q.P), { hide:{} }) : K === "draw" ? { A:[-1, -1], B:[2, 2], goal:q, done:0 }
      : K === "say" ? two(R.B) : K === "find" ? { P:R.P.slice() } : { k:q.k };
  }
  const liveAB = () => { const { A, B } = needLive(); return A[0] === B[0] ? UP(A[0]) : thruL(rat(B[1] - A[1], B[0] - A[0]), A); };
  const gs = v => String(v), rg = r => r.d === 1 ? gs(r.n) : `(${r.n}/${r.d})`, gG = g => `${g.a ? `${g.a === 1 ? "" : g.a === -1 ? "-" : g.a}x` : ""}${g.b ? `${g.b < 0 ? " - " : g.a ? " + " : ""}${Math.abs(g.b) === 1 ? "" : Math.abs(g.b)}y` : ""}`, genG = g => `${gG(g)}${g.c ? ` ${g.c < 0 ? "-" : "+"} ${Math.abs(g.c)}` : ""} = 0`, giG = L => L.k ? `x = ${rg(L.k)}` : L.m.n === 0 ? `y = ${rg(L.c)}` : `y = ${L.m.v === 1 ? "" : L.m.v === -1 ? "-" : (L.m.n < 0 ? "-" : "") + rg(absR(L.m))}x${L.c.n ? ` ${L.c.n < 0 ? "-" : "+"} ${rg(absR(L.c))}` : ""}`, pgG = (m, p) => `y ${p[1] < 0 ? "+" : "-"} ${Math.abs(p[1])} = ${m.v === 1 ? "" : m.v === -1 ? "-" : (m.n < 0 ? "-" : "") + rg(absR(m))}(x ${p[0] < 0 ? "+" : "-"} ${Math.abs(p[0])})`, frG = z => z.f === "gi" || z.L.k ? giG(z.L) : z.f === "pg" ? pgG(z.L.m, z.P) : genG(genOf(z.L));
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, R = S.R, l = needLive(), K = q.kind, E = (t, c) => ["e", t, c || 0, 0, {}], P = (n, p, c) => ["e", `${n}(${p[0]}, ${p[1]})`, c || 2, 0]; let rows = [], w = { a:10, b:10 };
    if(K === "photo"){ const X = Math.round(l.x); rows = [E(pgG(R.L.m, [X, yOf(R.L, X)])), E(giG(R.L), 1)]; w = { x:R.X * .45, y:R.hi * .45, a:R.X * .68, b:R.hi * .68, q:0 }; }
    else if(K === "photo2"){ const L = liveAB(); rows = [E(giG(L)), P("A", l.A), P("B", l.B)]; w = { x:R.X * .45, y:R.hi * .45, a:R.X * .68, b:R.hi * .68, q:0 }; }
    else if(K === "pt" || K === "read") rows = [E(pgG(l.L.m, l.P)), P("P", l.P)];
    else if(K === "two") { const L = liveAB(); rows = [E(giG(L)), P("A", l.A), P("B", l.B)]; }
    else if(K === "back") rows = [E(giG(thruL(rat(l.k - R.A[1], R.run), R.A))), P("A", R.A), P("B", [q.x, l.k])];
    else if(K === "spend"){ rows = [E(`${l.a === 1 ? "" : l.a}x + ${l.b === 1 ? "" : l.b}y = ${l.T}`)]; const m = Math.max(l.T / l.a, l.T / l.b); w = { x:m * .45, y:m * .45, a:m * .68, b:m * .68, q:0 }; }
    else if(K === "gen" || K === "to") rows = [E(genG(l))];
    else if(K === "coats"){ const L = liveAB(); rows = [E(giG(L))].concat(L.k ? [] : [E(pgG(L.m, l.A), 1)], [E(genG(genOf(L)), 2)]); }
    else if(K === "draw") rows = [E(frG(l.goal))];
    else if(K === "say") rows = [E(frG(q.A)), E(giG(liveAB()), 1)];
    else if(K === "find") rows = [E(frG(q.A)), E(giG(thruL(R.w, l.P)), 1), P("P", l.P)];
    else rows = [E(frG(q.A)), E(genG(gK(q, l.k)), 1)];
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- the cards ---------------- */
  /* the total as a bar: x of one kind and y of the other, end to end, against the total */
  const KX = ["#fed7aa", "#c2410c"], KY = ["#bae6fd", "#0369a1"];
  function barH(a, b, T, x, y, v){
    const t = a * x + b * y, W = 300, k = (W - 8) / Math.max(T * 1.12, t), X = n => 4 + n * k; let h = "", at = 0;
    const blk = (w, c) => { h += `<rect x="${X(at).toFixed(1)}" y="16" width="${(w * k).toFixed(1)}" height="24" rx="2.5" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.3"/>${w * k > 11 ? `<text x="${(X(at) + w * k / 2).toFixed(1)}" y="32.5" font-size="11.5" text-anchor="middle" fill="${c[1]}">${w}</text>` : ""}`; at += w; };
    h += `<rect x="4" y="16" width="${(T * k).toFixed(1)}" height="24" rx="2.5" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2"/>`; for(let i = 0; i < x; i++) blk(a, KX); for(let i = 0; i < y; i++) blk(b, KY);
    return `<svg class="barT" viewBox="0 0 ${W} 46" role="img" aria-label="${v(t)} of ${v(T)}">${h}<path d="M${X(T).toFixed(1)} 13v31" stroke="${t === T ? "#15803d" : "#0f172a"}" stroke-width="2.4"/><text x="${Math.min(X(T), W - 22).toFixed(1)}" y="10.500" font-size="11.500" text-anchor="middle" fill="${t === T ? "#15803d" : "#0f172a"}">${v(T)}</text></svg>`;
  }
  /* on the question card: the total to fill, and one of each kind to the same scale */
  function barCard(z, T){
    const W = 520, k = (W - 20) / T, one = (x, w, c, n, val) => `<rect x="${x}" y="70" width="${(w * k).toFixed(1)}" height="34" rx="4" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.8"/><text x="${(x + w * k + 10).toFixed(1)}" y="92.5" font-size="17" fill="${c[1]}">${n}: ${val}</text>`; let tk = ""; for(let i = 1; i < T; i++) tk += `M${(10 + i * k).toFixed(1)} 26v${i % 5 ? 6 : 12}`;
    return `<svg class="qBar" viewBox="0 0 ${W} 112" role="img" aria-label="A bar for ${z.v(T)}, and one of each kind to the same scale"><rect x="10" y="26" width="${W - 20}" height="34" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="2"/><path d="${tk}" stroke="#94a3b8" stroke-width="1.2"/><text x="${W / 2}" y="17" font-size="17" text-anchor="middle" fill="#0f172a">${z.v(T)}</text>${one(10, z.a, KX, z.x.one, z.v(z.a))}${one(W / 2 + 16, z.b, KY, z.y.one, z.v(z.b))}</svg>`;
  }
  const Q3 = `<div class="vHead">What is the equation from here?</div>`;
  function findCard(){
    const f = S.votes.find || { got:[] }, { z, pr } = S.R, T = S.q.T, l = f.last, t = l ? z.a * l[0] + z.b * l[1] : 0, n = f.got.length;
    return `<div class="vHead">${z.t}: ${z.v(T)}</div><div class="bigN">${n} <small>${n === 1 ? "way" : "ways"} found</small></div>${l ? barH(z.a, z.b, T, l[0], l[1], z.v) + vsay(`${Hs(l[0], z.x.one, z.x.n)} and ${Hs(l[1], z.y.one, z.y.n)}:<br>${vs(z.a)} × ${vs(l[0])} + ${vs(z.b)} × ${vs(l[1])} = ${vs(t)} ${t === T ? "✓" : ""}${t === T ? "" : `<br>${z.v(Math.abs(T - t))} ${t < T ? "to go" : "too much"}`}`, t === T ? "good" : "bad") : vsay("Click a point on the grid.", "ask")}${n >= 2 && n < pr.length ? vsay("What do you notice?", "ask") : ""}`;
  }
  function slideCard(){
    const l = needLive(), R = S.R, X = Math.round(l.x), Y = yOf(R.L, X), s = R.s;
    return `<div class="tryL" style="margin-top:0">The photo at ${XU(s, X)}</div>${l.hide ? Q3 : `<div class="bigN sm">${pgH(R.L.m, [X, Y], { col:true })}</div>`}${l.hide ? "" : vsay(X === 0 ? `From the start there is nothing to take away from ${x_}. Move the ${vs(Y)} across, and it is ${eqH(R.L)}.` : `Tidied up: ${eqH(R.L, { col:true })}`, "good")}${vsay(`The change in ${y_} is always ${O(vs(R.m))} times the change in ${x_}.`)}<div class="ovBtns">${chip("go", 1, "Slide it along", " go")}${chip("hide", 1, l.hide ? "Show the equation" : "Hide the equation")}${gBtn}</div>${met(T_SST)}`;
  }
  function ptCard(){
    const l = needLive(), L = l.L, i = GLIST.findIndex(r => eqR(r, L.m)), same = sameL(L, S.R.L), lo = i < 0 ? GLIST.filter(r => r.v < L.m.v).length === 0 : i <= 0, hi = i < 0 ? GLIST.filter(r => r.v > L.m.v).length === 0 : i >= GLIST.length - 1;
    return `<div class="bigN sm">${pgH(L.m, l.P, { col:true })}</div><div class="lines"><div>${eqH(L, { col:true })}</div></div>${stepr("grad", "gradient", ratH(L.m), lo, hi)}<div class="ovBtns" role="group" aria-label="What the point does">${chip("take", 0, "Slide along the line", l.take ? "" : " on")}${chip("take", 1, "Take the line with it", l.take ? " on" : "")}</div>${vsay(l.take ? `Another point, so another line. The gradient is still ${ratH(L.m)}.` : same ? "The same line. Only the point we wrote it from is different." : `Every point on this line tidies up to ${eqH(L)}.`, l.take ? "ask" : "good")}<div class="ovBtns">${gBtn}</div>${met(T_SST)}`;
  }
  function twoCard(){
    const l = needLive(), { A, B } = l, st = S.q.kind === "photo2", dx = r6(B[0] - A[0]), dy = r6(B[1] - A[1]);
    if(dx === 0) return `<div class="bigN sm">${eqH(UP(A[0]))}</div>${vsay(`An upright line. There is no run, so it has no gradient: no ${GI0}, and no point–gradient form.`, "ask")}<div class="ovBtns">${gBtn}</div>`;
    const L = liveAB(); return `<div class="lines"><div>${m_} = ${FR(vs(dy), vs(dx))}${dx === 1 ? "" : ` = ${O(ratH(L.m))}`}</div></div><div class="bigN sm">${eqH(L, { col:true })}</div>${dy === 0 ? vsay("A level line: its gradient is 0.", "ask") : `<div class="from"><div><small>from ${PB(A)}</small>${pgH(L.m, A)}</div><div><small>from ${PB(B)}</small>${pgH(L.m, B)}</div></div>`}${st ? vsay(`The start is ${YV(S.R.s, L.c.v)}${isInt(L.c.v * 100) ? "" : " (rounded)"}.`) : ""}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(T_OTT)}`;
  }
  function backCard(){ const l = needLive(), R = S.R, M = rat(l.k - R.A[1], R.run), ok = eqR(M, R.m); return `${stepr("kk", LV("k"), vs(l.k), l.k <= -6, l.k >= 6)}<div class="lines"><div>${FR(`${vs(l.k)} ${MINUS} ${neg(R.A[1])}`, vs(R.run))} = ${ok ? GR(ratH(M)) : O(ratH(M))}</div></div>${vsay(ok ? `That is the gradient we want ✓` : `We want ${ratH(R.m)}. ${M.v < R.m.v === R.run > 0 ? "B has to go up." : "B has to go down."}`, ok ? "good" : "ask")}${vsay(`When ${LV("k")} goes up by 1, the gradient ${R.run > 0 ? "goes up" : "goes down"} by ${ratT(rat(1, Math.abs(R.run)))}, because the run is ${vs(R.run)}.`)}<div class="ovBtns">${gBtn}</div>${met(T_OTT)}`; }
  function spendCard(){
    const l = needLive(), { z } = S.R, [x, y] = l.P, t = l.a * x + l.b * y, d = l.T - t, n = pairsOf(l.a, l.b, l.T).length, g = { a:l.a, b:l.b, c:-l.T };
    return `<div class="bigN sm">${genH(g, { eq:true })}</div>${barH(l.a, l.b, l.T, x, y, z.v)}${vsay(`${Hs(x, z.x.one, z.x.n)} and ${Hs(y, z.y.one, z.y.n)}: ${z.v(t)}<br>${d === 0 ? "exactly right ✓" : `${z.v(Math.abs(d))} ${d > 0 ? "to go" : "too much"}`}`, d === 0 ? "good" : d > 0 ? "ask" : "bad")}${stepr("sa", `each ${z.x.one}`, vs(l.a), l.a <= 1, l.a >= 9)}${stepr("sb", `each ${z.y.one}`, vs(l.b), l.b <= 1, l.b >= 9)}${stepr("sT", "total", vs(l.T), l.T <= 6, l.T >= S.q.T * 1.5)}<div class="met">${n} whole-number ${n === 1 ? "pair" : "pairs"} on the line</div><div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>`;
  }
  function genCard(){
    const l = needLive(), g = { a:l.a, b:l.b, c:l.c }, z = gcd(gcd(Math.abs(g.a), Math.abs(g.b)), Math.abs(g.c)) || 1, ok = g.a || g.b, L = ok && lineOf(g);
    if(!ok) return `<div class="bigN sm">${eq(`${vs(g.c)} = 0`)}</div>${vsay("No x and no y, so there is no line.", "ask")}${gSt(l)}`;
    const w = l.was === "c" ? "The line slides. Its gradient is the same." : l.was === "x2" ? "Every term is doubled. It is the same line." : L.k ? `An upright line. It has a general form but no ${GI0}.` : L.m.n === 0 ? "A level line: its gradient is 0." : l.was === "a" || l.was === "b" ? "The line turns: the gradient has changed." : "The same line in two forms.";
    return `<div class="bigN sm">${genH(g)}</div><div class="lines"><div>${eqH(L, { col:!L.k })}</div></div>${vsay(w, l.was === "x2" || l.was === "" ? "good" : "ask")}${gSt(l)}<div class="ovBtns">${z > 1 ? chip("sm", 1, `Divide by ${z}`) : chip("x2", 1, "Double everything", "", Math.max(Math.abs(g.a), Math.abs(g.b), Math.abs(g.c)) > 24)}${chip("back0", 1, "Back to the question")}${gBtn}</div>`;
  }
  const gSt = l => ["a", "b", "c"].map(k => stepr("g" + k, LV(k), vs(l[k]), l[k] <= (k === "c" ? -24 : -9), l[k] >= (k === "c" ? 24 : 9))).join("");
  function formsCard(){
    const l = needLive(), L = liveAB(), h = l.hide, up = !!L.k, row = (f, t, e) => `<button type="button" class="fm3${h[f] ? " off" : ""}" data-act="hf" data-v="${f}" aria-pressed="${!h[f]}" style="--c:${FC[f]}" title="${h[f] ? "Show it" : "Hide it"}"><i></i><span><small>${t}${h[f] ? ": click to show" : ""}</small>${e}</span></button>`, none = `<span class="eqn">none: it is upright</span>`;
    return `<div class="tryL" style="margin:0 0 .4em">One line, three forms. Click one to hide it.</div><div class="forms">${row("gi", "start and step", up ? none : eqH(L))}${row("pg", `from ${PB(l.A)}`, up ? none : pgH(L.m, l.A))}${row("gen", "general form", genH(genOf(L)))}</div><div class="ovBtns">${chip("hall", 1, Object.values(h).some(Boolean) ? "Show all three" : "Hide two of them")}${gBtn}</div>${met(T_SST)}`;
  }
  function clickCard(n){ const q = S.q, p = S.votes["p" + n]; return `<div class="vHead">${fH(q)}</div>${vsay(p ? `Your point: <b class="cUnk">${PB(p)}</b>` : n === 1 ? "Click a point on the line." : "Click another point on the line.", "ask")}`; }
  function drawCard(){
    const l = needLive(), Z = liveAB(), g = l.goal, L = g.L, ok = sameL(Z, L), on = p => !L.k && Math.abs(yOf(L, p[0]) - p[1]) < 1e-9, a = on(l.A), b = on(l.B), ms = !Z.k && eqR(Z.m, L.m);
    return `<div class="tryL" style="margin-top:0">Make this line</div><div class="bigN sm">${fH(g)}</div>${vsay(ok ? "That’s it ✓" : a || b ? `${PB(a ? l.A : l.B)} is on it ✓ Now the other point: ${PB(a ? l.B : l.A)} isn’t.` : ms ? "The gradient is right. Now put one point on the line." : "Start with one easy point.", ok ? "good" : a || b || ms ? "" : "ask")}<div class="ovBtns">${chip("goal", 1, "Another one", ok ? " go" : "")}${ok ? gBtn : ""}</div>${l.done ? `<div class="met">${l.done} made</div>` : ""}`;
  }
  function sayCard(){
    const q = S.q, A = S.R.A, Z = liveAB(), rl = relOf(A, Z), p = A.k || Z.k ? null : mulR(A.m, Z.m), gT = L => L.k ? "none" : ratH(L.m), w = { par:"Parallel: equal gradients, and not the same line ✓", perp:p ? "Perpendicular: the gradients multiply to −1 ✓" : "Perpendicular: one is level and one is upright ✓", same:"The same line: equal gradients, same y-intercept ✓", no:p && !p.n && !(A.m.n && Z.m.n) ? "Neither. One of them is level." : "Neither parallel nor perpendicular." }[rl];
    return `<div class="lines"><div class="cT">${fH(q.A)}</div><div class="cTimes">${eqH(Z)}</div><div class="cTimes">${genH(genOf(Z))}</div></div>${tiles([tile("gradients", `${gT(A)}, ${gT(Z)}`), tile("product", p ? ratH(p) : "–", p && p.v === -1 ? "cG" : "")])}${vsay(w, rl === "no" ? "ask" : "good")}<div class="ovBtns">${chip("make", "par", "Make it parallel")}${chip("make", "perp", "Make it perpendicular")}${gBtn}</div>${met(T_TLP)}`;
  }
  function findPCard(){
    const l = needLive(), q = S.q, R = S.R, B = thruL(R.w, l.P), on = !R.A.k && Math.abs(yOf(R.A, l.P[0]) - l.P[1]) < 1e-9;
    return `<div class="lines"><div class="cT">${fH(q.A)}</div></div><div class="bigN sm">${pgH(R.w, l.P, { col:true })}</div><div class="lines"><div>${eqH(B, { col:true })}</div><div>${genH(genOf(B))}</div></div>${vsay(q.rel === "par" && on ? "P is on the first line, so this is the same line." : `The gradient is always ${ratH(R.w)}. Only the y-intercept changes, so in general form only the number on its own changes.`, "ask")}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>`;
  }
  function kCard(){
    const l = needLive(), q = S.q, R = S.R, B = lineOf(gK(q, l.k)), rl = relOf(R.A, B), ok = rl === q.rel;
    return `${stepr("kk", LV("k"), vs(l.k), l.k <= -9, l.k >= 9)}<div class="bigN sm">${genH(gK(q, l.k))}</div><div class="lines"><div>gradient ${ok ? GR(ratH(B.m)) : O(ratH(B.m))}</div></div>${vsay(ok ? `${cap(KW[q.rel])} ✓` : rl === "no" ? `Not ${KW[q.rel]} yet: we want ${ratH(R.w)}.` : `Now they are ${KW[rl]}.`, ok ? "good" : "ask")}${vsay(`${PB([0, R.y0])} never moves: when ${x_} = 0, ${eq(LV("k") + x_)} is 0 whatever ${LV("k")} is.`)}<div class="ovBtns">${gBtn}</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B;
  function snapG(F, p){ const z = snapP(F, p, 1); return [clamp(z[0], Math.ceil(F.x0 + .3), Math.floor(F.x1 - .3)), clamp(z[1], Math.ceil(F.y0 + .3), Math.floor(F.y1 - .3))]; }
  function handDown(p){
    if(spotOn()){
      const F = planeAt(S.step), id = ST[S.step].spot; if(!inBox(F, p)) return false;
      if(id === "find"){ const z = snapG(F, p), f = S.votes.find || { got:[] }; if(z[0] < 0 || z[1] < 0) return false; const ok = S.R.pr.some(w => eqP(w, z)); S.votes.find = { got:ok && !f.got.some(g => eqP(g, z)) ? f.got.concat([z]) : f.got, last:z }; REST.clear(); S.drag = { k:"none" }; return true; }
      S.drag = { k:"spot", id }; handMove(p); return true;
    }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  /* how finely a photo can be moved up and down */
  const stepY = () => { const s = S.R.s; return { taxi:1, candle:1, plant:1, phone:5, tank:100, climb:1 }[s.id] || 1; };
  function handMove(p){
    const D = S.drag, k = D && D.k, q = S.q, R = S.R; if(!k || k === "none") return; const F = planeAt(S.step);
    if(k === "spot"){ S.votes[D.id] = snapG(F, p); REST.clear(); hintKey = ""; return; }
    const l = needLive(), K = q.kind;
    if(k === "hx"){ l.x = clamp(Math.round(F.ix(p[0])), 0, Math.floor(R.end + 1e-9)); return; }
    if(K === "photo2"){ const st = stepY(), x = clamp(Math.round(F.ix(p[0])), 0, Math.floor(R.X)), y = r6(clamp(Math.round(F.iy(p[1]) / st) * st, Math.ceil(R.lo / st) * st, Math.floor(R.hi / st) * st)); if(k === "hA" && x < l.B[0]) l.A = [x, y]; else if(k === "hB" && x > l.A[0]) l.B = [x, y]; return; }
    if(k === "hK"){ l.k = clamp(Math.round(F.iy(p[1])), -6, 6); return; }
    const z = snapG(F, p);
    if(K === "spend"){ l.P = [Math.max(0, z[0]), Math.max(0, z[1])]; return; }
    if(K === "pt" || K === "read"){ if(l.take){ const n = thruL(l.L.m, z); if(Math.abs(n.c.v) > 30) return; l.P = z; l.L = n; } else { const pts = gridOf(l.L, Math.floor(F.x1 - .3), Math.floor(F.y1 - .3)), P = F.P; if(!pts.length) return; l.P = pts.reduce((a, b) => dist(P(b), p) < dist(P(a), p) ? b : a); } return; }
    if(K === "find"){ const n = thruL(R.w, z); if(Math.abs(n.c.v) > 30) return; l.P = z; return; }
    const o = k === "hA" ? l.B : l.A; if(eqP(z, o)) return; if(K === "draw" && z[0] === o[0]) return; if(k === "hA") l.A = z; else l.B = z;
  }
  function handUp(){ const l = S.live, q = S.q; if(!l) return; if(q.kind === "draw" && sameL(liveAB(), l.goal.L) && !l.hit){ l.hit = true; l.done++; } }
  function handOver(p){ if(spotOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; return hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const l = needLive(), q = S.q, R = S.R, K = q.kind;
    if(act === "grapher"){ toGrapher(); return; }
    if(act === "go"){ const end = Math.floor(R.end + 1e-9); if(l.x > .01) goLive({ x:0 }, 900, () => { goLive({ x:end }, 5200); }); else goLive({ x:end }, 5200); return; }
    if(act === "hide") l.hide = !l.hide;
    else if(act === "take") l.take = v === "1";
    else if(act === "grad"){ const up = GLIST.filter(r => r.v > l.L.m.v + 1e-9), dn = GLIST.filter(r => r.v < l.L.m.v - 1e-9), n = +v > 0 ? up[0] : dn[dn.length - 1]; if(n) l.L = thruL(n, l.P); }
    else if(act === "back0") S.live = null;
    else if(act === "kk"){ const n = l.k + +v; l.k = clamp(K === "k" && n === 0 ? n + +v : n, K === "k" ? -9 : -6, K === "k" ? 9 : 6); }
    else if(act === "sa") l.a = clamp(l.a + +v, 1, 9); else if(act === "sb") l.b = clamp(l.b + +v, 1, 9); else if(act === "sT") l.T = clamp(l.T + +v, 6, Math.floor(q.T * 1.5));
    else if(act === "ga" || act === "gb" || act === "gc"){ const c = act[1]; l[c] = clamp(l[c] + +v, c === "c" ? -24 : -9, c === "c" ? 24 : 9); l.was = c; }
    else if(act === "x2"){ ["a", "b", "c"].forEach(c => { l[c] *= 2; }); l.was = "x2"; } else if(act === "sm"){ const z = gcd(gcd(Math.abs(l.a), Math.abs(l.b)), Math.abs(l.c)) || 1; ["a", "b", "c"].forEach(c => { l[c] = l[c] / z || 0; }); l.was = ""; }
    else if(act === "hf") l.hide[v] = !l.hide[v]; else if(act === "hall"){ const any = Object.values(l.hide).some(Boolean); if(any) l.hide = {}; else { const keep = pick(FORMS); l.hide = {}; FORMS.forEach(f => { if(f !== keep) l.hide[f] = true; }); } }
    else if(act === "goal"){ const was = l.goal; for(let i = 0; i < 40; i++){ l.goal = makeDraw(q.lvl || LVL()); if(!sameL(l.goal.L, was.L) && !sameL(l.goal.L, liveAB())) break; } l.hit = false; }
    else if(act === "make"){ const A = R.A, m = v === "par" ? A.m : A.k ? rat(0, 1) : A.m.n ? perpOf(A.m) : null, P = l.A; const c = m && thruL(m, P); let L = A.k ? (v === "par" ? UP(P[0] === A.k.v ? P[0] + 2 : P[0]) : thruL(m, P)) : m ? c : UP(P[0]); if(v === "par" && sameL(L, A)) L = LN(A.m, A.c.v > 0 ? A.c.v - 3 : A.c.v + 3); const T = twoOn(L); l.A = T[0].slice(); l.B = T[1].slice(); }
    draw();
  }
  function dynText(){ return null; }
  /* ↑ and ↓ change the number that matters most */
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const K = S.q.kind, l = needLive();
    if(K === "photo"){ l.x = clamp(Math.round(l.x) + d, 0, Math.floor(S.R.end + 1e-9)); draw(); return true; }
    const a = { pt:"grad", read:"grad", back:"kk", k:"kk", spend:"sT", gen:"gc", to:"gc" }[K]; if(!a) return false; onAct(a, d); return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (H, u) => cardFig(560, Math.round(H * clamp((innerHeight - 560) / 208, .72, 1)), u || 15), L3 = a => `<div class="qForms">${a.map(([h, c]) => `<div style="--c:${c}">${h}</div>`).join("")}</div>`, N = t => t + lvlH();
    if(K === "photo") return { t:R.s.t, s:R.s.sub, slot:R.ph.see(Math.abs(q.m), q.x, R.y), fig:fig(218), note:N("What is its equation? Nobody has told us the start.") };
    if(K === "photo2") return { t:R.s.t, s:R.s.sub, slot:R.ph.see2(q.x, R.y, q.X, R.y2), fig:fig(218), note:N("What is its equation?") };
    if(K === "pt") return { t:"A point and a gradient", s:"One point, any point", slot:`A line goes through ${PB(q.P)} and its gradient is ${ratH(q.m)}. What is its equation?`, fig:fig(270), note:N("Is there more than one line like that?") };
    if(K === "read") return { t:"Read the equation", s:"Point–gradient form", slot:`What can you say about the line ${pgH(q.m, q.P)} without doing any working?`, note:N("Which point is it written from? How steep is it?") };
    if(K === "two") return { t:"Two points", s:"From two points to an equation", slot:`Find the equation of the line through ${PNB("A", q.A)} and ${PNB("B", q.B)}.`, fig:fig(270), note:N("What do you need to know before you can write it?") };
    if(K === "back") return { t:"Find the missing number", s:"Working backwards", slot:`The line through ${PNB("A", q.A)} and B(${vs(q.x)}, ${LV("k")}) has a gradient of ${ratH(q.m)}. Find ${LV("k")}.`, fig:fig(270), note:N("Where could B be?") };
    if(K === "spend") return { t:R.z.t, s:R.z.sub, slot:R.z.say(q.T), fig:barCard(R.z, q.T), note:N("How many ways are there? What would they look like on a graph?") };
    if(K === "gen") return { t:"Draw it", s:"From general form", slot:`Draw ${genH(q.g)}.`, note:N("Two points are enough. Which two are the easiest to find?") };
    if(K === "to") return { t:"Write it in general form", s:"Whole numbers, and 0 on one side", slot:`Write ${eqH(q.L)} in general form.`, note:N(`General form is ${GEN0}.`) };
    if(K === "coats") return { t:"How many lines?", s:"Three equations", slot:"Three equations. How many different lines?", fig:L3(R.F.map(z => [fH(z), FC[z.f]])), note:N("How could you be sure without drawing them?") };
    if(K === "draw") return { t:"Draw it", s:"From any form", slot:`Draw ${fH(q)}.`, note:N("What does the equation show you straight away?") };
    if(K === "say") return { t:"Two lines", s:"Say it, and say why", slot:"Parallel, perpendicular, or neither?", fig:L3([[fH(q.A), CA], [fH(q.B), CB]]), note:N("Which form would make it easy to tell?") };
    if(K === "find") return { t:"Find the equation", s:q.rel === "par" ? "A parallel line" : "A perpendicular line", slot:`Find the line through ${PNB("P", q.P)} that is ${q.rel === "par" ? "parallel" : "perpendicular"} to ${fH(q.A)}.`, fig:fig(260), note:N("A gradient and a point: which do we have already?") };
    return { t:"Find the missing number", s:"Working backwards", slot:`Find ${LV("k")} so that ${kEq(q)} is ${q.rel === "par" ? "parallel" : "perpendicular"} to ${fH(q.A)}.`, fig:fig(250), note:N(`What does ${LV("k")} change about the line?`) };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AMB(){ return AMB; },
      get ART(){ return ART; },
      get BL(){ return BL; },
      get BY(){ return BY; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CO(){ return CO; },
      get COAT(){ return COAT; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COVER(){ return COVER; },
      get CS(){ return CS; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EVERY(){ return EVERY; },
      get FC(){ return FC; },
      get FIRST(){ return FIRST; },
      get FONTS(){ return FONTS; },
      get FORMS(){ return FORMS; },
      get FP(){ return FP; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GEN0(){ return GEN0; },
      get GF(){ return GF; },
      get GI0(){ return GI0; },
      get GLIST(){ return GLIST; },
      get GR(){ return GR; },
      get GW(){ return GW; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get Hs(){ return Hs; },
      get IDX(){ return IDX; },
      get KW(){ return KW; },
      get KX(){ return KX; },
      get KY(){ return KY; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIX(){ return MIX; },
      get NB(){ return NB; },
      get NM(){ return NM; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ONEOF(){ return ONEOF; },
      get OVS(){ return OVS; },
      get PB(){ return PB; },
      get PG0(){ return PG0; },
      get PHH(){ return PHH; },
      get PHOTO(){ return PHOTO; },
      get PN(){ return PN; },
      get PNB(){ return PNB; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWH(){ return PWH; },
      get PWT(){ return PWT; },
      get Pt(){ return Pt; },
      get Q3(){ return Q3; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get ROAM(){ return ROAM; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHOW(){ return SHOW; },
      get SHU(){ return SHU; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get SUPD(){ return SUPD; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get T_KIT(){ return T_KIT; },
      get T_OTT(){ return T_OTT; },
      get T_SST(){ return T_SST; },
      get T_TLP(){ return T_TLP; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get XU(){ return XU; },
      get YU(){ return YU; },
      get YV(){ return YV; },
      get absR(){ return absR; },
      get addR(){ return addR; },
      get alongF(){ return alongF; },
      get asDec(){ return asDec; },
      get askGrad(){ return askGrad; },
      get askS(){ return askS; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axTitles(){ return axTitles; },
      get axesS(){ return axesS; },
      get backCard(){ return backCard; },
      get barCard(){ return barCard; },
      get barH(){ return barH; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cR(){ return cR; },
      get c_(){ return c_; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capPh(){ return capPh; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkH(){ return chkH; },
      get chkS(){ return chkS; },
      get clamp(){ return clamp; },
      get clickCard(){ return clickCard; },
      get clipL(){ return clipL; },
      get cmpT(){ return cmpT; },
      get coatS(){ return coatS; },
      get coatsAB(){ return coatsAB; },
      get coatsT(){ return coatsT; },
      get cornerS(){ return cornerS; },
      get covG(){ return covG; },
      get covH(){ return covH; },
      get covS(){ return covS; },
      get crossOf(){ return crossOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get digW(){ return digW; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get drawCard(){ return drawCard; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get easyOf(){ return easyOf; },
      get eq(){ return eq; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqP2(){ return eqP2; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get fT(){ return fT; },
      get findCard(){ return findCard; },
      get findPCard(){ return findPCard; },
      get formH(){ return formH; },
      get formT(){ return formT; },
      get formsCard(){ return formsCard; },
      get formsT(){ return formsT; },
      get frG(){ return frG; },
      get fracT(){ return fracT; },
      get frame(){ return frame; },
      get fresh(){ return fresh; },
      get fromGenRows(){ return fromGenRows; },
      get gBtn(){ return gBtn; },
      get gG(){ return gG; },
      get gK(){ return gK; },
      get gSt(){ return gSt; },
      get gcd(){ return gcd; },
      get genCard(){ return genCard; },
      get genG(){ return genG; },
      get genH(){ return genH; },
      get genOf(){ return genOf; },
      get genT(){ return genT; },
      get genW(){ return genW; },
      get giG(){ return giG; },
      get gradL(){ return gradL; },
      get gridOf(){ return gridOf; },
      get grows(){ return grows; },
      get gs(){ return gs; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handS(){ return handS; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inBox(){ return inBox; },
      get inWin(){ return inWin; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP(){ return isP; },
      get isS(){ return isS; },
      get isStory(){ return isStory; },
      get kCard(){ return kCard; },
      get kEq(){ return kEq; },
      get lastId(){ return lastId; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levUp(){ return levUp; },
      get linS(){ return linS; },
      get lineOf(){ return lineOf; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveAB(){ return liveAB; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get m_(){ return m_; },
      get makeBack(){ return makeBack; },
      get makeCoats(){ return makeCoats; },
      get makeDraw(){ return makeDraw; },
      get makeFind(){ return makeFind; },
      get makeGen(){ return makeGen; },
      get makeK(){ return makeK; },
      get makePt(){ return makePt; },
      get makeQ(){ return makeQ; },
      get makeSay(){ return makeSay; },
      get makeTo(){ return makeTo; },
      get makeTwo(){ return makeTwo; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mix(){ return mix; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mul(){ return mul; },
      get mulH(){ return mulH; },
      get mulR(){ return mulR; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negR(){ return negR; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get nwE(){ return nwE; },
      get offOf(){ return offOf; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pairsOf(){ return pairsOf; },
      get perpOf(){ return perpOf; },
      get perpR(){ return perpR; },
      get pgG(){ return pgG; },
      get pgH(){ return pgH; },
      get pgOpts(){ return pgOpts; },
      get pgS(){ return pgS; },
      get pgT(){ return pgT; },
      get pgW(){ return pgW; },
      get pgWhy(){ return pgWhy; },
      get phAt(){ return phAt; },
      get phW(){ return phW; },
      get photoS(){ return photoS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get ptCard(){ return ptCard; },
      get ptFor(){ return ptFor; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readAny(){ return readAny; },
      get readL(){ return readL; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get relOf(){ return relOf; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rg(){ return rg; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roundP(){ return roundP; },
      get rowsOf(){ return rowsOf; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayCard(){ return sayCard; },
      get sayIt(){ return sayIt; },
      get scaleG(){ return scaleG; },
      get sceneAt(){ return sceneAt; },
      get sceneBack(){ return sceneBack; },
      get sceneCoats(){ return sceneCoats; },
      get sceneDraw(){ return sceneDraw; },
      get sceneFind(){ return sceneFind; },
      get sceneGen(){ return sceneGen; },
      get sceneK(){ return sceneK; },
      get scenePt(){ return scenePt; },
      get sceneRaw(){ return sceneRaw; },
      get sceneSay(){ return sceneSay; },
      get sceneSpend(){ return sceneSpend; },
      get sceneStory(){ return sceneStory; },
      get sceneTwo(){ return sceneTwo; },
      get seg(){ return seg; },
      get segL(){ return segL; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sheetS(){ return sheetS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get slideCard(){ return slideCard; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get spendCard(){ return spendCard; },
      get spotOn(){ return spotOn; },
      get spotS(){ return spotS; },
      get stairS(){ return stairS; },
      get startS(){ return startS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepTri(){ return stepTri; },
      get stepY(){ return stepY; },
      get stepr(){ return stepr; },
      get stepsBack(){ return stepsBack; },
      get stepsCoats(){ return stepsCoats; },
      get stepsDraw(){ return stepsDraw; },
      get stepsFind(){ return stepsFind; },
      get stepsFor(){ return stepsFor; },
      get stepsGen(){ return stepsGen; },
      get stepsK(){ return stepsK; },
      get stepsPhoto(){ return stepsPhoto; },
      get stepsPhoto2(){ return stepsPhoto2; },
      get stepsPt(){ return stepsPt; },
      get stepsSay(){ return stepsSay; },
      get stepsSpend(){ return stepsSpend; },
      get stepsTo(){ return stepsTo; },
      get stepsTwo(){ return stepsTwo; },
      get stepsTwoAny(){ return stepsTwoAny; },
      get stopLive(){ return stopLive; },
      get storyF(){ return storyF; },
      get subH(){ return subH; },
      get subR(){ return subR; },
      get sumH(){ return sumH; },
      get sumT(){ return sumT; },
      get sumW(){ return sumW; },
      get tabX(){ return tabX; },
      get thruL(){ return thruL; },
      get ticks(){ return ticks; },
      get tidyRows(){ return tidyRows; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGenRows(){ return toGenRows; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get twoCard(){ return twoCard; },
      get twoN(){ return twoN; },
      get twoOn(){ return twoOn; },
      get twoT(){ return twoT; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unH(){ return unH; },
      get uni(){ return uni; },
      get uniq(){ return uniq; },
      get unit2(){ return unit2; },
      get ups(){ return ups; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayOf(){ return wayOf; },
      get winFor(){ return winFor; },
      get winOf(){ return winOf; },
      get wr(){ return wr; },
      get xIntOf(){ return xIntOf; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get ySubj(){ return ySubj; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const OTE = ENG.ot, AF = ENG.af, IR = ENG.ir, SF = ENG.sf;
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
  } catch(e){ if(window.__LPQ_DEBUG__) console.error(e); out = ""; }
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 2x + 1.", pad:"Move something on the grid first." };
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
   WHAT THE FIVE PAPERS SHARE: points, formulas and roots in words, and
   pictures on a grid (points, lines, shapes, flags) with labels that keep
   clear of the axes, the lines and each other.
   ===================================================================== */
const LI = AF || IR, SH = IR || SF;
const EQ0 = h => `<span class="nw eqn">${h}</span>`, ptN = p => `(${vs(p[0])},\u00a0${vs(p[1])})`, PTH = p => `<span class="nw eqn">${ptN(p)}</span>`, PNH = (n, p) => `<span class="nw eqn">${n}${ptN(p)}</span>`, NMP = n => `<span class="eqn">${n}</span>`;
const XS = i => `${X_}<sub>${i}</sub>`, YS = i => `${Y_}<sub>${i}</sub>`, nP = v => v < 0 ? `(${vs(v)})` : vs(v), near0 = (a, b) => Math.abs(a - b) < 1e-7, eqPt = (p, q) => near0(p[0], q[0]) && near0(p[1], q[1]);
const cB = t => `<b class="cStart">${t}</b>`, cO = t => `<b class="cStep">${t}</b>`, cP = t => `<b class="cTimes">${t}</b>`, cGn = t => `<b class="cG">${t}</b>`;
const minusH = (a, b) => `${vs(a)} − ${nP(b)}`, plusH = (a, b) => `${vs(a)} + ${nP(b)}`;
const FG = EQ0(`${M_} = ${FR(`${YS(2)} − ${YS(1)}`, `${XS(2)} − ${XS(1)}`)}`), FMID = EQ0(`M = (${FR(`${XS(1)} + ${XS(2)}`, "2")}, ${FR(`${YS(1)} + ${YS(2)}`, "2")})`), FD = EQ0(`${LV("d")} = ${RAD(`(${XS(2)} − ${XS(1)})<sup>2</sup> + (${YS(2)} − ${YS(1)})<sup>2</sup>`)}`);
/* roots: 52 is 2√13 */
const sqWhole = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : 0; }, simpS = n => { let k = 1, m = n; for(let i = Math.floor(Math.sqrt(n)); i > 1; i--) if(n % (i * i) === 0){ k = i; m = n / (i * i); break; } return [k, m]; };
const rootH = n => sqWhole(n) ? vs(sqWhole(n)) : RAD(vs(n)), root2H = n => { const [k, m] = simpS(n); return m === 1 ? vs(k) : (k > 1 ? vs(k) : "") + RAD(vs(m)); }, rootB = n => { const [k, m] = simpS(n); return m === 1 || k === 1 ? root2H(n) : `${RAD(vs(n))}, which is also ${root2H(n)}`; };
const d2Q = (P, Q) => r6((Q[0] - P[0]) ** 2 + (Q[1] - P[1]) ** 2), midQ = (P, Q) => [r6((P[0] + Q[0]) / 2), r6((P[1] + Q[1]) / 2)], gradQ = (P, Q) => rat(r6(Q[1] - P[1]), r6(Q[0] - P[0]));
/* the working, as it is written down: with the numbers put in */
const workG = (P, Q, nm) => { const g = gradQ(P, Q), dx = r6(Q[0] - P[0]), dy = r6(Q[1] - P[1]), r = g.d === dx || dx === 1 ? "" : ` = ${ratH(g)}`; return EQ0(`${nm || M_} = ${FR(minusH(Q[1], P[1]), minusH(Q[0], P[0]))} = ${dx === 0 ? `${FR(vs(dy), "0")}` : dx === 1 ? ratH(g) : FR(vs(dy), vs(dx)) + r}`); };
const workMd = (P, Q, nm) => EQ0(`${nm || "M"} = (${FR(plusH(P[0], Q[0]), "2")}, ${FR(plusH(P[1], Q[1]), "2")}) = ${ptN(midQ(P, Q))}`);
const workD = (P, Q, nm) => { const a = r6(Q[0] - P[0]), b = r6(Q[1] - P[1]), n = d2Q(P, Q); return EQ0(`${nm || LV("d")} = ${RAD(`${nP(a)}<sup>2</sup> + ${nP(b)}<sup>2</sup>`)} = ${RAD(vs(n))}${sqWhole(n) ? ` = ${vs(sqWhole(n))}` : ""}`); };
const gName = s => `${M_}<sub>${s}</sub>`;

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
const segsOf = (z, win) => z.poly ? z.poly.map((p, i) => [p, z.poly[(i + 1) % z.poly.length]]).slice(0, z.open ? -1 : undefined) : z.L ? (P => P ? [P] : [])(clipLine(z.L, win)) : z.flag ? [[z.flag.P, z.flag.Q], [z.flag.Q, z.flag.R], [z.flag.R, z.flag.S]] : [];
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
  const segs = layers.flatMap(z => segsOf(z, win)), boxes = [], dots = layers.flatMap(z => z.dots || (z.flag ? [z.flag.P] : [])); let h = "", labs = [];
  layers.forEach(z => {
    const d = z.dash ? ` stroke-dasharray="${z.dash}"` : "", c = z.c || FCOL.f;
    if(z.poly) h += `<${z.open ? "polyline" : "polygon"} points="${xyP(g, z.poly)}" fill="${z.open || z.fill === 0 ? "none" : c}" fill-opacity="${z.fill == null ? .14 : z.fill}" stroke="${c}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${d}/>`;
    else if(z.L){ const P = clipLine(z.L, win); if(P) h += `<path d="M${P.map(p => `${f1q(g.X(p[0]))} ${f1q(g.Y(p[1]))}`).join("L")}" stroke="${c}" stroke-width="${z.sw || 3}" fill="none"${d}/>`; }
    else if(z.fn) fnRuns(z, win).forEach(P => { h += `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}" stroke-linejoin="round" stroke-linecap="round"${d}/>`; });
    else if(z.ring) h += `<circle cx="${f1q(g.X(0))}" cy="${f1q(g.Y(0))}" r="${f1q(z.ring * g.s / g.xg)}" fill="none" stroke="${c}" stroke-width="${z.sw || 3}"${d}/>`;
    else if(z.flag){ h += flagS(g, z.flag, z); if(z.nm) labs.push([z.flag.P, z.nm, c, [z.flag.P[0] - z.flag.Q[0], z.flag.P[1] - z.flag.Q[1]]]); }
    else if(z.dots){ h += z.dots.map(p => endQ(g.X(p[0]), g.Y(p[1]), z.hollow ? "o" : "c", c, z.r || 4.6)).join(""); const m = z.dots.reduce((a, p) => [a[0] + p[0] / z.dots.length, a[1] + p[1] / z.dots.length], [0, 0]); (z.names || []).forEach((n, i) => { if(n) labs.push([z.dots[i], n, z.nc || c, z.dirs && z.dirs[i] || (z.dots.length > 1 ? [z.dots[i][0] - m[0] || .01, z.dots[i][1] - m[1]] : null)]); }); }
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
/* the picture now: pic2, a function, takes over once the question is settled */
const picNow = it => it.settled && it.pic2 ? it.pic2() : it.pic;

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
/* the tools' boards */
const OTQ = (mq, o) => Object.assign({ eng:"ot", mq }, o), AFQ = (mq, o) => Object.assign({ eng:"af", mq }, o), IRQ = (mq, o) => Object.assign({ eng:"ir", mq }, o), SFQ = (mq, o) => Object.assign({ eng:"sf", mq }, o);
const ckP = n => plur(n, "square", "squares"), upD = v => v < 0 ? "down" : "up", rtL = v => v < 0 ? "left" : "right";
/* ---------- two points ---------- */
/* two points: Sweet in the first quadrant, from left to right; the other levels anywhere, with a negative number in them. The four numbers are all different, so a mix-up shows */
function pair2(level, ok, n){
  const a = level === "sweet", X = a ? [1, 11] : [-7, 7], Y = a ? [1, 8] : [-6, 6];
  return tryQ(() => [[rnd(...X), rnd(...Y)], [rnd(...X), rnd(...Y)]], ([A, B]) => { const dx = B[0] - A[0], dy = B[1] - A[1]; return Math.abs(dx) > 1 && dy !== 0 && Math.abs(dx) + Math.abs(dy) > 4 && (!a || dx > 0) && new Set(A.concat(B).map(Math.abs)).size === 4 && !A.concat(B).includes(0) && (a || A.concat(B).some(v => v < 0)) && ok(A, B, dx, dy); }, n || 5000);
}
const cB4 = (al, o) => Object.assign({ w:"co", neg:true }, { al }, o);
const signSay = (v, V, nm) => { const i = v.findIndex((x, j) => x === -V[j] && V[j] < 0); return i < 0 ? "" : `Keep the minus sign: that coordinate is ${vs(V[i])}.`; };
const inR = p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 6;
const dist0 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), sqs = (A, B) => { const a = B[0] - A[0], b = B[1] - A[1]; return `${nP(a)}<sup>2</sup> + ${nP(b)}<sup>2</sup>`; };
const crossI = (A, B, C, D) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(A, B, C) !== o(A, B, D) && o(C, D, A) !== o(C, D, B); };
const isTrip = (a, b) => !!sqWhole(a * a + b * b);
const ABw = (A, B) => `${PNH("A", A)} and ${PNH("B", B)}`;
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
  return `<g class="mkH" tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${D !== "x" ? A(0, -1) + A(0, 1) : ""}${D !== "y" ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const padBtns = s => (s.btns ? s.btns(s.st, s) : []).map(b => `<div class="pbR" role="group" aria-label="${esc(plainT(b.lab))}"><span class="pbL">${b.lab}</span><span class="pbB">${b.opts.map(([v, w]) => { const on = s.st[b.k] === v, r = isDone(s) && s.ans && s.ans[b.k] === v && !(b.mute && b.mute(s)); return `<button type="button" class="cfB${on ? " on" : ""}${isDone(s) ? r ? " right" : on ? " wrong" : "" : ""}" data-pb="${b.k}|${v}" aria-pressed="${on}"${isDone(s) ? " disabled" : ""}><span>${w}</span></button>`; }).join("")}</span></div>`).join("");
const padMsg = s => s.tell ? s.tell(s.st) : "";
function padHTML(s){
  const done = isDone(s), pl = Object.assign({}, s.plane, { cls:"plotS mkS" + (s.tap ? " tapS" : ""), svgA:' id="plotS"', aria:s.plane.aria || "A grid. Drag what is on it, or choose it with the Tab key and move it with the arrow keys." });
  return `<div class="plotQ mk pad${done ? " done" : ""}">${gridF(pl, s.lay, `<g id="plotG">${padInner(s)}</g><g id="plotH">${padHands(s)}</g>`)}<div class="pbS" id="padB">${padBtns(s)}</div>` + (done ? "" : `<div class="plotF"><span id="plotM" aria-live="polite">${padMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`;
}
function bindPad(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = padInner(s); (s.hs || []).forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = padAt(s, H); if(!e) return; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = padMsg(s); $("plotX").disabled = !s.moved; $("padB").innerHTML = padBtns(s); bindB(); if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const bindB = () => $("padB").querySelectorAll("[data-pb]").forEach(b => b.addEventListener("click", () => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v) : Object.assign(cl(s.st), { [k]:v }); s.moved = true; redraw(); const n = $("padB").querySelector(`[data-pb="${k}|${v}"]`); if(n) n.focus({ preventScroll:true }); }));
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return [(e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z]; };
  const move = (i, x, y) => { const n = s.hs[i].put(cl(s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (X, Y) => { const D = (s.hs || []).map((H, i) => { const p = H.at(s.st), o = H.off || [0, 0]; return [Math.min(Math.hypot(g.X(clamp(p[0], x0, x1)) + o[0] - X, g.Y(clamp(p[1], y0, y1)) + o[1] - Y), H.near ? H.near(s.st, X, Y, g) + 6 : 1e9), i]; }).sort((a, b) => a[0] - b[0]); return D.length && D[0][0] <= (s.tap ? 24 : 34) ? D[0][1] : -1; };
  svg.addEventListener("pointerdown", e => {
    const [X, Y] = px(e), i = grab(X, Y); if(i < 0){ dr = { tap:true, X, Y }; return; }
    e.preventDefault(); const p = s.hs[i].at(s.st), [x, y] = g.un(X, Y); dr = { i, dx:p[0] - x, dy:p[1] - y, X, Y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  /* a finger on something that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && grab(...px(t)) >= 0) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || dr.tap) return; const [X, Y] = px(e), [x, y] = g.un(X, Y); if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i); });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; svg.classList.remove("drag"); if(!d || !d.tap || !s.tap) return; const [X, Y] = px(e); if(Math.hypot(X - d.X, Y - d.Y) > 9) return; const [x, y] = g.un(X, Y); if(x < x0 - .3 || x > x1 + .3 || y < y0 - .3 || y > y1 + .3) return; const n = s.tap(cl(s.st), x, y); if(n){ s.st = n; s.moved = true; redraw(); } });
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


/* =====================================================================
   FOUR MORE KINDS OF ANSWER
     eqn    the equation of a line in ANY form: marked by the line it is,
            then by the form that was asked for (one free nudge).
     root   a field for an exact length: √52, 2√13 or sqrt 52.
     flag   a flag to put where it lands: drag it, turn it, flip it over.
     mirror a line to drag to where a shape or a graph folds onto itself.
     ev     the checks you would make: choose the fewest that prove it.
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */
const withS = (it, x) => { Object.assign(it.steps[0], x); return it; };
const KEYQ = { "−":["minus", "−"], "(":["open bracket", "("], ")":["close bracket", ")"], "/":["divided by, for a fraction", "a/b"], "√":["square root", "√"] };
const keyRow = (keys, say, hint) => `<div class="eqKeys"><span class="ekB">${keys.map(k => `<button type="button" class="ek" data-ek="${esc(k)}" aria-label="${KEYQ[k][0]}" title="${KEYQ[k][0]}"><span>${KEYQ[k][1]}</span></button>`).join("")}</span>${say == null ? "" : `<span class="ekS" id="ekS" aria-live="polite">${say}</span>`}</div>${hint ? `<div class="typeHint">${hint}</div>` : ""}`;
/* the keys type into the box that was used last */
function bindKeys(s){
  const card = $("qCard"); card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && document.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); }); });
}

/* ---------- the equation of a line, in any form ---------- */
/* spec: want "gi" | "pg" | "gen" the form that was asked for · strict changing the form is the question · slips [[line, message]] · m, thru what the line has to do, for a message when it does only half of it */
const ANYQ = (o, L, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ L, want:null, strict:false, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:["−", "/", "(", ")"] }, spec || {})));
const FNAME = { gi:`${EQ0(`${Y_} = ${M_}${X_} + ${C_}`)}`, pg:`${EQ0(`${Y_} − ${YS(1)} = ${M_}(${X_} − ${XS(1)})`)}`, gen:`${EQ0(`${LV("a")}${X_} + ${LV("b")}${Y_} + ${LV("c")} = 0`)}` };
const lowT = raw => String(raw == null ? "" : raw).toLowerCase().replace(CLEAN_MINUS, "-").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
const N_ = "(?:\\d+(?:\\.\\d+)?(?:/\\d+)?|\\(-?\\d+(?:\\.\\d+)?(?:/\\d+)?\\))", XT_ = `(?:${N_}\\*?)?x(?:/\\d+)?`, RG_ = new RegExp(`^(?:-|\\+)?(?:${XT_}(?:[+-]${N_})?|${N_}[+-]${XT_}|${N_})$`), RY_ = new RegExp(`^\\(?y(?:[+-]${N_})?\\)?$`), RP_ = new RegExp(`^-?(?:${N_}|-)?\\*?\\(x[+-]${N_}\\)$`), RX_ = new RegExp(`^-?${XT_}$`);
/* which forms is it written in? */
function formsOfT(raw){
  const p = lowT(raw).split("="); if(p.length !== 2) return {}; const two = f => f(p[0], p[1]) || f(p[1], p[0]), out = {};
  out.gi = two((a, b) => a === "y" && RG_.test(b)); out.pg = two((a, b) => RY_.test(a) && (RP_.test(b) || RX_.test(b) && a !== "y"));
  const terms = t => t.match(/[+-]?[^+-]+/g) || [], G = t => { const K = terms(t), n = { x:0, y:0, k:0 }; if(K.join("") !== t) return false; return K.every(z => { const q = z.match(/^[+-]?(\d*)([xy]?)$/); if(!q || !q[1] && !q[2]) return false; n[q[2] || "k"]++; return true; }) && n.x < 2 && n.y < 2 && n.k < 2 && n.x + n.y > 0; };
  out.gen = two((a, b) => b === "0" && G(a)); out.eq = !out.gen && two((a, b) => /^-?\d+$/.test(b) && G(a) && /x/.test(a) && /y/.test(a)); out.frac = /\/|\./.test(lowT(raw)); return out;
}
const prettyT = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, "−").replace(/</g, "").replace(/\(?(\d+)\s*\/\s*(\d+)\)?/g, (m, a, b) => FR(a, b)).replace(/x/gi, X_).replace(/(^|[^a-z<="/])y/gi, (m, a) => a + Y_).replace(/\s*([=])\s*/g, " $1 ").replace(/([^\s(=−])\s*([+−])\s*/g, "$1 $2 "));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = LI.readAny(s.vals[0]); return r.err ? "" : `That reads ${prettyT(s.vals[0])}`; };
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `${s.want ? `Asked for: ${FNAME[s.want]}. ` : "Any equation of this line is right. "}Type a fraction as ${NW("2/3x")}.`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, n = v.replace(/-/g, "−"); if(n !== v){ inp.value = n; try{ inp.setSelectionRange(p, p); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
const onLineQ = (L, p) => L.k ? near0(L.k.v, p[0]) : near0(L.m.v * p[0] + L.c.v, p[1]);
function markEqn(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = LI.readAny(raw); if(r.err) return { invalid:r.err };
  const A = s.L, B = r.L; if(LI.sameL(A, B)){
    if(!s.want) return { ok:true, marks:[true] }; const f = formsOfT(raw); if(f[s.want]) return { ok:true, marks:[true] };
    const w = s.want === "gen" ? f.eq ? "take the number to the other side as well, so that one side is 0" : f.frac ? "the numbers have to be whole numbers, with 0 on one side" : `it needs ${X_}, ${Y_} and the number on one side, and 0 on the other` : s.want === "gi" ? `it needs ${Y_} on its own on one side` : `it needs a point on the line, and the gradient in front of the brackets`;
    if(s.strict || !s.nudged){ s.nudged = true; return { nudge:`That is the right line. ${s.strict ? "Now change its form" : `It isn’t in the form ${FNAME[s.want]} yet`}: ${w}.${s.strict ? "" : " Change it, or press Check again to keep it as it is."}` }; }
    return { ok:true, marks:[true] };
  }
  if(!A.k && !B.k && !(eqv(A.m.v, B.m.v) && eqv(A.c.v, B.c.v)) && Math.abs(A.m.v - B.m.v) < .012 && Math.abs(A.c.v - B.c.v) < .012) return { nudge:"That has been rounded. Use a fraction, like 2/3, to be exact." };
  const sl = s.slips.find(([L]) => L && LI.sameL(L, B)); let msg = sl ? sl[1] : "";
  if(!msg){ const P = s.thru || [], miss = P.find(p => !onLineQ(B, p)), hit = P.filter(p => onLineQ(B, p)), g = !A.k && !B.k && eqv(A.m.v, B.m.v), val = p => B.k ? `your line is upright, at ${EQ0(`${X_} = ${vs(B.k.v)}`)}` : `at ${EQ0(`${X_} = ${vs(p[0])}`)}, your line has ${EQ0(`${Y_} = ${ratH(rat(r6(B.m.n * p[0] * B.c.d + B.c.n * B.m.d), B.m.d * B.c.d))}`)}`;
    msg = g && miss ? `The gradient is right, but the line doesn’t go through ${PTH(miss)}: ${val(miss)}.` : hit.length && miss ? `It goes through ${PTH(hit[0])}, but not ${PTH(miss)}: ${val(miss)}.` : hit.length && P.length === 1 ? `It goes through ${PTH(hit[0])}. Check its gradient.` : miss ? `Try ${PTH(miss)}: ${val(miss)}.` : g ? "The gradient is right. Check where it crosses the y-axis." : ""; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}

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
  if(near0(r.x, f.root)) return { ok:false, why:`${vs(f.root)} is the square of the distance. The distance is its square root.` };
  const sl = (f.slips || []).find(z => Math.abs(z.x - r.x) <= (r.r ? 1e-6 : .5 * Math.pow(10, -r.dpW) * (r.dpW ? 1 : 0) + 1e-6)); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
/* (only when there is a root to type: Sweet and Mild lengths are whole numbers) */
const numKeys = s => s.fields.some(f => f.root && !sqWhole(f.root)) ? keyRow(["√"], null, `An exact length can have a root in it. Type it with the √ key, like ${NW(RAD("52"))}.`) : "";

/* ---------- a flag to put where it lands ---------- */
/* o: orientation 0 to 7 (from 4 it is back to front); turning and flipping it happens on the spot, about its foot */
const turnOr = (o, d) => (o >= 4 ? 4 : 0) + (((o % 4) + d) % 4 + 4) % 4, overOr = o => (o >= 4 ? 0 : 4) + (4 - o % 4) % 4;
const flagEq = (a, b) => ["P", "Q", "R", "S"].every(n => eqPt(a[n], b[n])), mapZ = (z, M) => { const o = {}; Object.keys(z).forEach(n => { o[n] = SF.mAt(M, z[n]); }); return o; }, orOf = (z, h) => { for(let o = 0; o < 8; o++) if(flagEq(SF.flagOf({ P:z.P, o, h }), z)) return o; return 0; };
const segD = (X, Y, a, b) => { const w = [b[0] - a[0], b[1] - a[1]], L = w[0] * w[0] + w[1] * w[1], t = L ? clamp(((X - a[0]) * w[0] + (Y - a[1]) * w[1]) / L, 0, 1) : 0; return Math.hypot(X - a[0] - t * w[0], Y - a[1] - t * w[1]); };
const FLW = [-7, 7, -7, 7];
/* f the flag { P, o, h } · M the move (a table of numbers) · spec: lay more to draw, slips [[M, message]], nm the name of the image */
function flagQ(o, f, M, spec){
  spec = spec || {}; const z = SF.flagOf(f), T = mapZ(z, M), ans = { P:T.P, o:orOf(T, f.h) }, at = s => SF.flagOf({ P:s.P, o:s.o, h:f.h }), win = spec.win || FLW, nm = spec.nm || "P′", col = { "":FCOL.g, ok:FCOL.ok, bad:FCOL.bad, ans:FCOL.ok }, same = s => eqPt(s.P, f.P) && s.o === f.o;
  return PADQ(o, { plane:PLQ(win, { aria:"A grid with a flag on it. Drag the purple flag, or choose its foot with the Tab key and move it with the arrow keys." }), lay:(spec.lay || []).concat([{ flag:z, c:FCOL.f, nm:"P" }]), st:{ P:f.P.slice(), o:f.o }, ans,
    hs:[{ name:"The foot of the purple flag", dir:"xy", at:s => s.P, put:(s, x, y) => { s.P = [snapQ(x, 1, win[0], win[1]), snapQ(y, 1, win[2], win[3])]; return s; }, near:(s, X, Y, g) => { const w = at(s), p = n => [g.X(w[n][0]), g.Y(w[n][1])], q = p("Q"), r = p("R"), e = p("S"), c = [(q[0] + r[0] + e[0]) / 3, (q[1] + r[1] + e[1]) / 3]; return Math.min(segD(X, Y, p("P"), q), segD(X, Y, q, r), segD(X, Y, r, e), Math.max(0, Math.hypot(X - c[0], Y - c[1]) - 12)); } }],
    draw:(s, g, how) => !how && same(s) ? flagS(g, at(s), { c:FCOL.g, fill:.16, sw:7 }) + flagS(g, z, { c:FCOL.f }) : layersS(g, win, [{ flag:at(s), c:col[how], dash:how === "ans" ? "7 5" : null, nm:how === "bad" ? null : nm }]),
    btns:(s, st) => st && isDone(st) ? [] : [{ lab:"Your flag", k:"act", opts:[["l", "↺ Quarter turn"], ["r", "↻ Quarter turn"], ["f", "⇄ Flip it over"]] }], set:(s, k, v) => { s.o = v === "f" ? overOr(s.o) : turnOr(s.o, v === "l" ? 1 : -1); return s; },
    tell:s => same(s) ? "Drag the purple flag. Turn it or flip it over if you need to." : `Its foot is at ${PTH(s.P)}.`,
    chk:s => { const w = at(s); if(flagEq(w, T)) return true; const sl = (spec.slips || []).find(([m]) => flagEq(w, mapZ(z, m))); if(sl) return sl[1]; const place = eqPt(s.P, T.P), way = s.o === ans.o;
      return place ? `${nm} is in the right place. Look at which way the flag points${s.o >= 4 === ans.o >= 4 ? "" : ", and whether it is back to front"}.` : way ? "It is the right way round, but it isn’t in the right place." : (s.o >= 4) !== (ans.o >= 4) ? (ans.o >= 4) !== (f.o >= 4) ? "A flip turns the flag back to front." : "This move doesn’t turn the flag back to front." : ""; } });
}

/* ---------- a mirror to drag ---------- */
/* lay the shape or the graph · on(p) is this point on it? · pts points to test, in the order of how well they show it · ans [{ ax, k }] · snap */
function mirQ(o, win, lay, spec){
  const d = spec.snap || 1, st = spec.start || { ax:"y", k:spec.ans.some(m => m.ax === "y" && m.k === win[0] + 2) ? win[0] + 3 : win[0] + 2 }, eq = (a, b) => a.ax === b.ax && near0(a.k, b.k), mid = [(win[0] + win[1]) / 2, (win[2] + win[3]) / 2];
  return PADQ(o, { plane:PLQ(win, { aria:"A grid with a line on it to drag" }), lay, st, ans:spec.ans[0],
    hs:[{ name:"The mirror line", dir:"xy", c:FCOL.pink, step:[d, d], at:s => s.ax === "y" ? [s.k, win[2] + .6] : [win[0] + .6, s.k], put:(s, x, y) => { s.k = s.ax === "y" ? snapQ(x, d, win[0], win[1]) : snapQ(y, d, win[2], win[3]); return s; }, near:(s, X, Y, g) => s.ax === "y" ? Math.abs(X - g.X(s.k)) : Math.abs(Y - g.Y(s.k)), say:s => mirW(s) }],
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.pink, da = how === "ans" ? "7 6" : "11 5"; return s.ax === "y" ? `<path d="M${f1q(g.X(s.k))} ${f1q(g.Y(win[2]))}V${f1q(g.Y(win[3]))}" stroke="${c}" stroke-width="3.2" stroke-dasharray="${da}"/>` : `<path d="M${f1q(g.X(win[0]))} ${f1q(g.Y(s.k))}H${f1q(g.X(win[1]))}" stroke="${c}" stroke-width="3.2" stroke-dasharray="${da}"/>`; },
    btns:(s, z) => [{ lab:"The mirror", k:"ax", opts:[["y", "Upright"], ["x", "Level"]] }], set:(s, k, v) => { if(s.ax !== v){ s.ax = v; const lo = v === "y" ? win[0] : win[2], hi = v === "y" ? win[1] : win[3], k0 = lo + 2; s.k = spec.ans.some(m => m.ax === v && m.k === k0) ? k0 + 1 : k0; } return s; },
    tell:s => `The mirror is ${EQ0(mirW(s, 1))}.`,
    chk:s => { if(spec.ans.some(m => eq(m, s))) return true; const m = SF.FL(s.ax, s.k), p = (spec.pts || []).find(q => !spec.on(SF.moAt(m, q))); return p ? `Flip ${PTH(p)} in that line and it lands on ${PTH(SF.moAt(m, p))}, which isn’t ${spec.no || "on the graph"}.` : ""; } });
}
const mirW = (s, h) => h ? s.k === 0 ? `the ${s.ax === "y" ? Y_ : X_}-axis` : `${s.ax === "y" ? X_ : Y_} = ${vs(s.k)}` : s.k === 0 ? `the ${s.ax}-axis` : `${s.ax === "y" ? "x" : "y"} = ${vs(s.k)}`;

/* ---------- which checks? ---------- */
/* z the shape · goal a name to prove · cols the intervals · rows the kinds ("g" gradient, "l" length, "m" midpoint) */
const EVN = { g:"Gradient of", l:"Length of", m:"Midpoint of" };
const EVQ = (o, z, goal, spec) => itemOf(o, stepOf(o.cat, "ev", Object.assign({ z, goal, cols:["AB", "BC", "DC", "AD", "AC", "BD"], rows:["g", "l", "m"], ev:[], why:o.why }, spec)));
const evHas = (s, r, c) => r !== "m" || c === "AC" || c === "BD";
function evHTML(s){
  const done = isDone(s), G = done && !s.last ? s.best : [];
  return `<div class="evQ${done ? " done" : ""}" style="--n:${s.cols.length}">${s.rows.map(r => `<div class="evR" role="group" aria-label="${EVN[r]}"><span class="evL">${EVN[r]}</span>${s.cols.map(c => { const id = r + c, on = s.ev.includes(id); return evHas(s, r, c) ? `<button type="button" class="cfB evB${on ? " on" : ""}${done ? G.includes(id) || s.last && on ? " right" : on ? " wrong" : "" : ""}" data-ev="${id}" aria-pressed="${on}"${done ? " disabled" : ""}>${c}</button>` : `<span class="evN"></span>`; }).join("")}</div>`).join("")}${done ? "" : `<div class="typeHint" id="evM">${evMsg(s)}</div>`}</div>`;
}
const evMsg = s => s.ev.length ? `${plur(s.ev.length, "check", "checks")} chosen. Click one again to take it out.` : "Choose what you would work out. Nothing is worked out yet.";
function bindEv(s){ const card = $("qCard"); card.querySelectorAll("[data-ev]").forEach(b => b.addEventListener("click", () => { const id = b.dataset.ev, i = s.ev.indexOf(id); if(i < 0) s.ev.push(id); else s.ev.splice(i, 1); b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", i < 0); $("evM").innerHTML = evMsg(s); })); }
const aN = n => `${/^[aeiou]/.test(n) ? "an" : "a"} ${n}`;
function markEv(it, s){
  if(!s.ev.length) return { invalid:"Choose at least one thing to work out." };
  const I = SH.infer(s.z, s.ev); if(I.yes[s.goal]){ if(s.ev.length <= s.min) return { ok:true }; if(!s.nudged){ s.nudged = true; return { nudge:`That proves it. But ${wordN(s.ev.length)} checks is more than you need. Can you take some out?` }; } return { ok:false, fix:`Your ${wordN(s.ev.length)} checks do prove it, but ${wordN(s.min)} are enough. ${s.why()}` }; }
  const got = SH.special(Object.keys(I.yes)), k = s.ev.every(x => x[0] === "l") ? "Lengths" : s.ev.every(x => x[0] === "g") ? "Gradients" : "Those checks"; return { ok:false, fix:`${got ? `Those checks only show that it is ${aN(got)}.` : `Those checks don’t prove it yet.`} ${s.why()}` };
}

/* ---------- a line to draw: two points on it ---------- */
/* hint(p) says what is wrong with a point that isn't on the line */
const lineP = (L, win) => { const P = []; for(let x = win[0]; x <= win[1]; x++){ if(L.k) break; const y = r6(L.m.v * x + L.c.v); if(isInt(y) && y >= win[2] && y <= win[3]) P.push([x, y]); } return L.k ? [[L.k.v, 0], [L.k.v, 2]] : P; };
function drawLQ(o, L, spec){
  spec = spec || {}; const win = spec.win || [-7, 7, -6, 6], A = spec.ans || lineP(L, win).slice(0, 2);
  return PLOTQ(o, PLQ(win, { snap:[1, 1], aria:"A grid to click on. Click two points, and the line is drawn through them. Or use the arrow keys and Enter." }), 2, P => { const b = P.find(p => !onLineQ(L, p)); return b ? (spec.hint ? spec.hint(b, P) : "") || `${PTH(b)} isn’t on the line.` : true; }, A, { join:"line", lay:spec.lay || [], ansDraw:(g, line) => { const z = clipLine(L, win); return z ? line(z, PLN.green, "8 6") : ""; } });
}
/* =====================================================================
   EQUATIONS OF LINES: ANY FORM (C6 to C10) — any point will do, and any
   form will do. One line has many equations, and each one shows you
   something different. An equation of the right line is always accepted;
   the form matters only when changing it is the question.
   ===================================================================== */
const LNA = (m, c) => AF.LN(m, c), eqA = (L, o) => AF.eqH(L, o), geA = (L, o) => AF.genH(AF.genOf(L), o), pgA = (L, p, o) => AF.pgH(L.m, p, o), LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" };
const afQ = (tab, kind, make, level, ok) => tryQ(() => Object.assign(make(LVA[level]), { tab, kind, lvl:LVA[level] }), ok || (() => true), 900);
const TPA = { pt:["One point, one gradient", "How far across and how far up is it from this point to any other one?"], form:["Its equation, from that point", ""] };
const GP = (L, p) => `${EQ0(`${M_} = ${ratH(L.m)}`)} through ${PTH(p)}`;
const LMt = (L, p) => AF.tidyRows(L.m, p).join(" → ");
/* the usual slips when a point is used: the point's y taken as the start, the two numbers swapped, a sign lost */
const ptSlips = (m, P) => [[AF.LN(m, P[1]), `${vs(P[1])} is the height at ${EQ0(`${X_} = ${vs(P[0])}`)}, not at ${EQ0(`${X_} = 0`)}.`], [AF.thruL(m, [P[1], P[0]]), `The two numbers are the wrong way round: ${EQ0(`${X_} = ${vs(P[0])}`)} and ${EQ0(`${Y_} = ${vs(P[1])}`)} there.`], [AF.thruL(m, [-P[0], P[1]]), `Check the sign with ${X_}: from ${vs(P[0])}, the change is ${EQ0(`${X_} − ${nP(P[0])}`)}.`], [AF.thruL(m, [P[0], -P[1]]), `Check the sign with ${Y_}: from ${vs(P[1])}, the change is ${EQ0(`${Y_} − ${nP(P[1])}`)}.`], [AF.thruL(AF.negR(m), P), "Check the sign of the gradient."]];
const cleanS = (L, S0) => { const seen = [L]; return S0.filter(([l]) => { if(!l || seen.some(z => AF.sameL(z, l))) return false; seen.push(l); return true; }); };

/* ---------- one photo: no start is given ---------- */
const uY = (s, v) => s.y.$ ? `$${vs(v)}` : `${vs(v)}${s.y.s ? (/^[%°]/.test(s.y.s) ? "" : " ") + s.y.s : ` ${s.y.u}`}`, uYu = s => s.y.s || s.y.u || "";
function fmPhoto(level){
  const late = level === "sweet", q = tryQ(() => { const p = pick(AF.PHOTO), z = pick(p.one); return { tab:1, kind:"photo", id:p.id, m:z[0], c:z[1], x:z[2] }; }, () => true), ph = AF.PHOTO.find(p => p.id === q.id), s = ph.s, R = AF.derive(q), dn = q.m < 0, y = R.y, X = R.x2, d = X - q.x, Y = R.y2, w = `${Math.abs(d)} ${Math.abs(d) === 1 ? s.x.one : s.x.u || s.x.n}`, f = v => s.y.$ ? { ans:v } : { ans:v };
  if(late) return NUMQ(AFQ(q, { cat:"fm-photo", key:"ph" + q.id, start:"pt", stop:"pt", only:["pt"], only2:["pt", "other", "any", "tidy"], view:"One photo", q:`${ph.see(Math.abs(q.m), q.x, y)} ${q.id === "taxi" ? `What does ${X === 8 || X === 11 ? "an" : "a"} ${X} km trip cost?` : q.id === "climb" ? `What is it when you have climbed ${X} km?` : q.id === "phone" ? `What is it at ${X} hours into the day?` : q.id === "tank" ? `How many litres are left after ${X} days?` : `How tall is it after ${X} ${s.x.u}?`}`, why:() => `Go on from what you know: ${w} more, at ${uY(s, Math.abs(q.m))} each. ${NW(`${uY(s, y)} ${dn ? "−" : "+"} ${Math.abs(d)} × ${uY(s, Math.abs(q.m))} = ${uY(s, Y)}`)}. Nobody needs the start for that.` }), [F(Y, { neg:true, unit:s.y.$ ? "" : uYu(s), slips:slipL(Y, [[y + (dn ? 1 : -1) * Math.abs(q.m * d), dn ? "It is going down, not up." : "It is going up, not down."], [Math.abs(q.m) * d, "That is the change. What did it change from?"], [r6(y + q.m * X), `That counts all ${X}. The photo was already at ${q.x}, so how many more is it?`], [y + q.m, "That is one more. How many more is it?"]]) })], s.y.$ ? "$ @0@" : "@0@");
  return NUMQ(AFQ(q, { cat:"fm-photo", key:"ph0" + q.id, start:"pt", stop:"pt", only:["pt"], only2:["pt", "any", "start", "tidy"], view:"One photo", q:`${ph.see(Math.abs(q.m), q.x, y)} ${ph.ask0}`, why:() => `Go back ${plur(q.x, s.x.one, s.x.u || s.x.n)}: ${NW(`${uY(s, y)} ${dn ? "+" : "−"} ${q.x} × ${uY(s, Math.abs(q.m))} = ${uY(s, q.c)}`)}. ${dn ? "It has been going down, so there was more at the start." : "It has been going up, so there was less at the start."}` }), [F(q.c, { neg:true, unit:s.y.$ ? "" : uYu(s), slips:slipL(q.c, [[y + q.m * q.x, "That goes further on. Go back to the start instead."], [Math.abs(q.m) * q.x, "That is the change since the start. Now use what it is in the photo."], [y, "That is what it is in the photo."], [y - q.m, "That goes back one. How many is it back to the start?"]]) })], s.y.$ ? "$ @0@" : "@0@");
}

/* ---------- point–gradient form: put the numbers in ---------- */
function fmPg(level){
  const q = afQ(1, "pt", AF.makePt, level, q => level === "sweet" ? q.m.n > 0 && q.m.v !== 1 && q.m.v !== q.P[0] && q.m.v !== q.P[1] : q.P[0] < 0 && q.m.v !== -1), m = q.m.v, P = q.P, L = AF.thruL(q.m, P);
  return withS(NUMQ(AFQ(q, { cat:"fm-pg", key:"pg", calc:false, start:"pt", stop:"pt", only:["pt"], only2:["pt", "form", "tidy"], view:"A point and a gradient", stepT:TPA, q:`A line goes through ${PTH(P)} with a gradient of ${ratH(q.m)}. Put the numbers into the point–gradient form.`, why:() => `The point is ${EQ0(`(${XS(1)}, ${YS(1)}) = ${ptN(P)}`)}, so it is ${pgA(L, P, { raw:true })}${P[0] < 0 || P[1] < 0 ? `, which tidies to ${pgA(L, P)}` : ""}.` }), [F(P[1], cB4("The number taken from y")), F(m, cB4("The gradient")), F(P[0], cB4("The number taken from x"))], `${Y_} − @0@ = @1@(${X_} − @2@)`),
    { say:v => v[0] === P[0] && v[2] === P[1] ? `The ${Y_} of the point goes with ${Y_}, and the ${X_} goes with ${X_}.` : v[0] === -P[1] && P[1] < 0 || v[2] === -P[0] && P[0] < 0 ? `Put the coordinate in as it is, with its minus sign: ${NW(`${X_} − (${vs(P[0])})`)}.` : v[1] === P[0] || v[1] === P[1] ? "The number in front of the brackets is the gradient." : "" });
}

/* ---------- the equation, from a point and a gradient ---------- */
function fmEq(level){
  const q = afQ(1, "pt", AF.makePt, level, q => Math.abs(q.m.v) !== 1 && (level !== "medium" || q.m.d > 1)), P = q.P, L = AF.thruL(q.m, P);
  return ANYQ(AFQ(q, { cat:"fm-eq", key:"eq", after:LVN[level] > 1, start:"pt", stop:"pt", only:LVN[level] > 1 ? ["pt", "form", "tidy"] : ["pt"], only2:["pt", "form", "tidy"], view:"A point and a gradient", stepT:TPA, q:`What is the equation of the line through ${PTH(P)} with a gradient of ${ratH(q.m)}?`, why:() => `Start from the point: ${pgA(L, P)}. That is an equation of the line already. Tidied up, it is ${eqA(L)}.` }), L, { slips:cleanS(L, ptSlips(q.m, P)), thru:[P] });
}

/* ---------- read it ---------- */
function fmRead(level){
  const q = afQ(1, "read", AF.makePt, level === "sweet" ? "sweet" : "mild", q => Math.abs(q.m.v) !== 1 && Math.abs(q.P[0]) !== Math.abs(q.P[1])), P = q.P, L = AF.thruL(q.m, P), pts = [[PTH(P)], [PTH([-P[0], -P[1]]), `Compare it with ${FNAME.pg}: it takes away the coordinates, so the signs are the other way.`], [PTH([P[1], P[0]]), `The number with ${X_} is the ${X_}-coordinate.`]].concat(level === "sweet" ? [] : [[PTH([-P[0], P[1]]), `Put ${EQ0(`${X_} = ${vs(-P[0])}`)} into the brackets. Are they 0?`]]);
  return FORMQ(AFQ(q, { cat:"fm-read", key:"read", start:"see", stop:"see", after:level !== "sweet", only:["see"], only2:["see", "grad", "line"], view:"The line", stepT:{ see:["Read it", `Which value of ${X_} makes the brackets 0? What is ${Y_} then?`] }, q:`Read this line without changing it: ${pgA(L, P)}`, why:() => `When ${EQ0(`${X_} = ${vs(P[0])}`)}, the brackets are 0, and then ${EQ0(`${Y_} = ${vs(P[1])}`)}. The gradient is in front of the brackets: ${ratH(q.m)}.` }), [rowPick("It goes through", pts), rowNum("Its gradient is", q.m.v, { neg:true, frac:q.m.d > 1, slips:slipL(q.m.v, [[-q.m.v, "Look at its sign."], [P[0], "The gradient is in front of the brackets."], [P[1], "The gradient is in front of the brackets."], [-P[0], "The gradient is in front of the brackets."], [-P[1], "The gradient is in front of the brackets."]]) })]);
}

/* ---------- through two points ---------- */
const twoSlips = (A, B, L) => { const dx = B[0] - A[0], dy = B[1] - A[1], m = L.m; return cleanS(L, [[AF.thruL(AF.rat(dx, dy), A), `The gradient is upside down. It is ${NW(`rise ÷ run = ${FR(vs(dy), vs(dx))}`)}.`], [AF.LN(m, A[1]), `${vs(A[1])} is the height at ${EQ0(`${X_} = ${vs(A[0])}`)}, not at ${EQ0(`${X_} = 0`)}.`], [AF.LN(m, B[1]), `${vs(B[1])} is the height at ${EQ0(`${X_} = ${vs(B[0])}`)}, not at ${EQ0(`${X_} = 0`)}.`]].concat(ptSlips(m, A).slice(1, 4), ptSlips(m, B).slice(1, 4))); };
function fmTwo(level){
  const q = afQ(2, "two", AF.makeTwo, level, q => { const g = AF.rat(q.B[1] - q.A[1], q.B[0] - q.A[0]); return q.B[1] !== q.A[1] && (level !== "medium" || g.d > 1) && Math.abs(g.v) !== 1; }), { A, B } = q, L = AF.derive(q).L;
  return ANYQ(AFQ(q, { cat:"fm-two", key:"two", start:"grad", stop:"grad", only:["grad"], only2:["grad", "one", "both", "chk"], view:"Two points", stepT:{ grad:["The gradient first", "From A to B: how far across, and how far up or down?"] }, q:`What is the equation of the line through ${ABw(A, B)}?`, why:() => `The gradient first: ${workG(A, B)}. Then use either point: ${pgA(L, A)}. Tidied up, it is ${eqA(L)}. Check with B: ${NW(`${vs(B[1])} = ${AF.subH ? `${ratH(L.m)} × ${nP(B[0])} ${L.c.n < 0 ? "−" : "+"} ${ratH(AF.rat(Math.abs(L.c.n), L.c.d))}` : ""}`)} ✓` }), L, { slips:twoSlips(A, B, L), thru:[A, B] });
}

/* ---------- change the form ---------- */
function fmTidy(level){
  if(level === "sweet"){ const q = afQ(1, "pt", AF.makePt, "sweet", q => Math.abs(q.m.v) !== 1), L = AF.thruL(q.m, q.P), P = q.P, m = q.m; return ANYQ({ cat:"fm-tidy", key:"tidypg", q:`Write ${pgA(L, P)} in the form ${FNAME.gi}.`, why:() => `Expand, then get ${Y_} on its own: ${LMt(L, P)}.` }, L, { want:"gi", strict:true, slips:cleanS(L, [[AF.LN(m, P[1] - P[0]), `Multiply both parts of the brackets by ${ratH(m)}.`], [AF.LN(m, -m.v * P[0]), `${NW(`${Y_} − ${vs(P[1])}`)} is on the left. Add ${vs(P[1])} to both sides.`], [AF.LN(m, r6(-m.v * P[0] - P[1])), `Add ${vs(P[1])} to both sides, to take away the − ${vs(P[1])}.`], [AF.LN(m, r6(m.v * P[0] + P[1])), `${NW(`${ratH(m)} × (−${vs(P[0])})`)} is ${vs(r6(-m.v * P[0]))}.`]]), thru:[P] }); }
  if(level === "mild"){ const q = tryQ(() => AF.makeGen("b"), q => Math.abs(q.g.b) > 1 && Math.abs(q.g.a) % Math.abs(q.g.b) !== 0 ? Math.random() < .3 : Math.abs(q.g.b) > 1), g = q.g, L = AF.lineOf(g), k = AF.rat(-g.c, g.b), m = L.m; return ANYQ({ cat:"fm-tidy", key:"tidygen", q:`Write ${AF.genH(g)} in the form ${FNAME.gi}.`, why:() => `Get ${Y_} on its own, doing the same to both sides: ${AF.fromGenRows(g).join(" → ")}.` }, L, { want:"gi", strict:true, slips:cleanS(L, [[{ m:AF.rat(g.a, g.b), c:L.c }, `Moving the ${X_} term to the other side changes its sign.`], [{ m, c:AF.rat(g.c, g.b) }, "Moving the number to the other side changes its sign."], [AF.LN(-g.a * Math.sign(g.b), -g.c * Math.sign(g.b)), `That is ${NW(`${vs(Math.abs(g.b))}${Y_}`)}. Divide every term by ${vs(Math.abs(g.b))}.`], [{ m, c:AF.toR(-g.c * Math.sign(g.b)) }, `Divide every term by ${vs(Math.abs(g.b))}, the number as well.`], [{ m:AF.toR(-g.a * Math.sign(g.b)), c:k }, `Divide every term by ${vs(Math.abs(g.b))}, the ${X_} term as well.`]]), thru:[] }); }
  const pgf = level === "spicy" && Math.random() < .5, q = tryQ(() => pgf ? (z => ({ L:AF.thruL(z.m, z.P), P:z.P }))(AF.makePt("c")) : AF.makeTo(level === "medium" ? "c" : "d"), q => q.L.m.d > 1 && q.L.c.n !== 0), L = q.L, g = AF.genOf(L), D = -g.b * Math.sign(-g.b) || 1, from = pgf ? pgA(L, q.P) : eqA(L), D0 = Math.abs(g.b);
  return ANYQ({ cat:"fm-tidy", key:"tidyto" + pgf, q:`Write ${from} in the form ${FNAME.gen}, with whole numbers.`, why:() => `${pgf ? `Multiply both sides by ${vs(L.m.d)}, expand, then collect everything on one side` : `Multiply every term by ${vs(D0)}, then collect everything on one side`}: ${pgf ? `${EQ0(`${vs(L.m.d)}(${AF.sumH([[1, "y"], [-q.P[1], ""]])}) = ${L.m.n === 1 ? "" : L.m.n === -1 ? "−" : vs(L.m.n)}(${AF.sumH([[1, "x"], [-q.P[0], ""]])})`)} → ${AF.genH(g)}` : AF.toGenRows(L).join(" → ")}. Any multiple of it is the same line.` }, L, { want:"gen", strict:true, slips:cleanS(L, [[{ m:L.m, c:AF.rat(L.c.n, L.c.d * L.m.d) }, `Multiply every term by ${vs(L.m.d)}, the number as well.`], [{ m:AF.negR(L.m), c:L.c }, `Check the sign of the ${X_} term.`], [{ m:L.m, c:AF.negR(L.c) }, "Moving the number to the other side changes its sign."]]), thru:[] });
}

/* ---------- both intercepts ---------- */
function fmInt(level){
  if(level === "sweet"){ const z = pick(AF.MIX.filter(z => z.id !== "afl")), T = pick(z.T.filter(T => T % z.a === 0 && T % z.b === 0)) || z.T[0], xi = T / z.a, yi = T / z.b, q = { tab:3, kind:"spend", id:z.id, T, lvl:"a" }; return NUMQ(AFQ(q, { cat:"fm-int", key:"int" + z.id, calc:false, start:"all", stop:"eq", only:["all", "eq"], only2:["all", "eq", "ends"], scn:{ say:{ } }, after:true, view:z.t, q:`${z.say(T)} With ${X_} ${z.x.n} and ${Y_} ${z.y.n}, that is ${AF.genH({ a:z.a, b:z.b, c:-T }, { eq:true })}. Where does the line cross each axis?`, why:() => `On the ${X_}-axis there are no ${z.y.n}, so ${EQ0(`${Y_} = 0`)}: ${NW(`${vs(z.a)}${X_} = ${T}`)}, and ${EQ0(`${X_} = ${xi}`)}. On the ${Y_}-axis there are no ${z.x.n}: ${z.b === 1 ? "" : `${NW(`${vs(z.b)}${Y_} = ${T}`)}, and `}${EQ0(`${Y_} = ${yi}`)}. All ${z.x.n}, or all ${z.y.n}.` }), [F(xi, { w:"co", al:"x-intercept", slips:slipL(xi, [[yi, `On the ${X_}-axis, ${EQ0(`${Y_} = 0`)}. Cover up the ${Y_} term.`], [z.a, `That is the number with ${X_}. What does ${X_} have to be when ${EQ0(`${Y_} = 0`)}?`], [T, "That is the total."]]) }), F(yi, { w:"co", al:"y-intercept", slips:slipL(yi, [[xi, `On the ${Y_}-axis, ${EQ0(`${X_} = 0`)}. Cover up the ${X_} term.`], [z.b, `That is the number with ${Y_}. What does ${Y_} have to be when ${EQ0(`${X_} = 0`)}?`], [T, "That is the total."]]) })], `(@0@, 0) &nbsp;<span class="bw">and</span>&nbsp; (0, @1@)`); }
  const f = level === "mild" ? "gen" : level === "medium" ? pick(["pg", "gen"]) : pick(["pg", "gen", "gi"]), q = tryQ(() => { const z = f === "gen" ? { L:AF.lineOf(AF.makeGen(LVA[level]).g) } : (p => ({ L:AF.thruL(p.m, p.P), P:p.P }))(AF.makePt(level === "medium" ? "b" : "d")); z.xi = AF.xIntOf(z.L); z.yi = z.L.c; return z; }, z => Math.abs(z.L.m.v) !== 1 && Math.abs(z.xi.v) <= 9 && Math.abs(z.yi.v) <= 9 && z.xi.n && z.yi.n && z.xi.d <= 4 && z.yi.d <= 4 && (level !== "spicy" || z.xi.d > 1 || z.yi.d > 1) && (level !== "medium" || z.xi.d === 1)), L = q.L, g = AF.genOf(L), xi = q.xi.v, yi = q.yi.v, e = f === "gen" ? AF.genH(g) : f === "pg" ? pgA(L, q.P) : eqA(L), fr = q.xi.d > 1 || q.yi.d > 1;
  const mq = { tab:3, kind:"gen", g, lvl:LVA[level] };
  return NUMQ(AFQ(mq, { cat:"fm-int", key:"int" + f, calc:false, after:true, only:["xi", "yi", "line"], view:"Both intercepts", q:`Where does ${e} cross each axis?`, why:() => `Put ${EQ0(`${Y_} = 0`)} to find where it crosses the ${X_}-axis, and ${EQ0(`${X_} = 0`)} for the ${Y_}-axis. ${f === "gen" ? `Cover up a term: ${NW(`${AF.sumH([[g.a, "x"], [g.c, ""]])} = 0`)} gives ${EQ0(`${X_} = ${ratH(q.xi)}`)}, and ${NW(`${AF.sumH([[g.b, "y"], [g.c, ""]])} = 0`)} gives ${EQ0(`${Y_} = ${ratH(q.yi)}`)}.` : `That gives ${PNH("", [0, 0]).replace(ptN([0, 0]), `(${ratH(q.xi)}, 0)`)} and ${EQ0(`(0, ${ratH(q.yi)})`)}.`}` }), [F(xi, { w:"co", neg:true, frac:fr, al:"x-intercept", slips:slipL(xi, [[-xi, "Check the sign: put it back into the equation."], [yi, `On the ${X_}-axis, ${EQ0(`${Y_} = 0`)}.`], [g.c, `${EQ0(LV("c"))} in general form isn’t an intercept. Put ${EQ0(`${Y_} = 0`)} and solve.`], [g.a, `Put ${EQ0(`${Y_} = 0`)} and solve for ${X_}.`]]) }), F(yi, { w:"co", neg:true, frac:fr, al:"y-intercept", slips:slipL(yi, [[-yi, "Check the sign: put it back into the equation."], [xi, `On the ${Y_}-axis, ${EQ0(`${X_} = 0`)}.`], [g.c, f === "gen" ? `${EQ0(LV("c"))} in general form isn’t the ${Y_}-intercept. Put ${EQ0(`${X_} = 0`)} and solve.` : `Put ${EQ0(`${X_} = 0`)} and solve.`], [q.P ? q.P[1] : null, `That is the height at ${EQ0(`${X_} = ${vs(q.P ? q.P[0] : 0)}`)}.`]]) })], `(@0@, 0) &nbsp;<span class="bw">and</span>&nbsp; (0, @1@)`);
}

/* ---------- draw it, from any form ---------- */
function fmDraw(level){
  const f0 = { sweet:["gi", "pg"], mild:["gen", "pg"], medium:["gen", "pg", "gi"], spicy:["gen", "gen", "pg"] }[level], q = afQ(4, "draw", AF.makeDraw, level, q => f0.includes(q.f) && Math.abs(q.L.m.v) !== 1 && (level !== "medium" || q.L.m.d > 1) && AF.easyOf(q).every(inR)), L = q.L, e = AF.formH(q.f, L, q.P), E2 = AF.easyOf(q), g = AF.genOf(L), F0 = q.f;
  const test = p => F0 === "gen" ? `${AF.sumH([[g.a, "x"], [g.b, "y"], [g.c, ""]])} is ${vs(g.a * p[0] + g.b * p[1] + g.c)} there, not 0` : `at ${EQ0(`${X_} = ${vs(p[0])}`)}, the line has ${EQ0(`${Y_} = ${ratH(AF.addR(AF.mulR(L.m, AF.toR(p[0])), L.c))}`)}`;
  return drawLQ({ cat:"fm-draw", key:"draw" + F0, q:`Draw the line ${e}. Click two points on it.`, why:() => F0 === "gen" ? `Cover up a term to find a point on an axis, or try a few numbers: ${PTH(E2[0])} and ${PTH(E2[1])} are both on it.` : F0 === "pg" ? `${PTH(E2[0])} is in the equation. From there, ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}, or the other way.` : `It starts at ${PTH([0, L.c.v])}. From there, ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}.` }, L, { ans:E2, hint:p => `${PTH(p)} isn’t on it: ${test(p)}.${F0 === "pg" && q.P && eqPt(p, [-q.P[0], -q.P[1]]) ? " The signs in the brackets are the other way round." : ""}` });
}

/* ---------- which one is another line? ---------- */
function fmCoats(level){
  const q = tryQ(() => AF.makeCoats(LVA[level === "medium" ? "mild" : level]), q => Math.abs(q.L.m.v) !== 1 && Math.abs(q.P[0]) > 0), L = q.L, P = q.P, g = AF.genOf(L), P2 = AF.gridOf(L, 8, 8).filter(p => p[0] && p[1] && !eqPt(p, P) && Math.abs(p[0]) !== Math.abs(p[1])), gs = AF.scaleG(g, pick([2, 3])), good = shuffle([eqA(L), pgA(L, P), AF.genH(g), AF.genH(gs)].concat(P2.length ? [pgA(L, P2[0])] : [])).slice(0, 3), bad = shuffle([[AF.genH({ a:g.a, b:-g.b, c:g.c }), { a:g.a, b:-g.b, c:g.c }], [pgA(L, [-P[0], P[1]]), AF.genOf(AF.thruL(L.m, [-P[0], P[1]]))], [AF.genH({ a:gs.a, b:gs.b, c:g.c }), { a:gs.a, b:gs.b, c:g.c }]].filter(z => !AF.sameL(AF.lineOf(z[1]), L)))[0], B = AF.lineOf(bad[1]);
  return MC({ cat:"fm-coats", key:"coats", q:"Three of these equations are the same line, written in different forms. Which one is another line?", opts:[bad[0]].concat(good), whys:[null].concat(good.map(h => `That one tidies up to ${eqA(L)}, and so do two of the others.`)), two:true, why:() => `Tidy each one up. ${bad[0]} becomes ${eqA(B)}. The others are all ${eqA(L)}.` });
}

/* ---------- what does each form show? ---------- */
const SHOWF = [["gi", "The y-intercept, without any working"], ["gi", "The gradient is the number in front of x"], ["pg", "A point that isn’t on an axis"], ["pg", "The easiest to write, from any point and a gradient"], ["gen", "An upright line can be written like this"], ["gen", "Only whole numbers, even when the gradient is a fraction"], ["gen", "One side is 0"]];
function fmWhich(level){
  const R = ["gi", "pg", "gen"].map(k => pick(SHOWF.filter(z => z[0] === k && (level !== "sweet" || !/upright/.test(z[1]))))).concat(level === "sweet" ? [] : [pick(SHOWF)]), rows = [...new Set(R)].map(z => [z[1].replace("y-intercept", `${Y_}-intercept`).replace("front of x", `front of ${X_}`), z[0]]);
  return SORTQ({ cat:"fm-which", key:"which", q:"Which form is each one about?", nudge:"Look at what is in each form.", why:() => `${FNAME.gi} shows the gradient and where it starts. ${FNAME.pg} shows the gradient and any point. ${FNAME.gen} is for every line, upright ones too, in whole numbers.` }, rows, [["gi", FNAME.gi], ["pg", FNAME.pg], ["gen", FNAME.gen]]);
}

/* ---------- upright and level lines ---------- */
function fmUp(level){
  const up = Math.random() < .5, v = pick([-5, -4, -3, -2, 2, 3, 4, 5]), a = tryQ(() => rnd(-5, 5), a => a && a !== v), b = tryQ(() => rnd(-5, 5), b => b && b !== v && Math.abs(b - a) > 2), A = up ? [v, a] : [a, v], B = up ? [v, b] : [b, v], L = up ? AF.UP(v) : AF.LN(0, v), O = up ? AF.LN(0, v) : AF.UP(v);
  return ANYQ({ cat:"fm-up", key:"up" + up, q:`What is the equation of the line through ${ABw(A, B)}?`, why:() => `Every point on it has ${EQ0(`${up ? X_ : Y_} = ${vs(v)}`)}, so that is its equation. ${up ? `The run is 0, so it has no gradient and can’t be written as ${FNAME.gi}, but it does have a general form: ${AF.genH(AF.genOf(L))}.` : "The rise is 0, so its gradient is 0."}` }, L, { slips:[[O, `${EQ0(`${up ? Y_ : X_} = ${vs(v)}`)} is ${up ? "a level" : "an upright"} line. Which number is the same at both points?`]], thru:[A, B] });
}

/* ---------- what do they share? ---------- */
function fmFam(level){
  const P = tryQ(() => [rnd(-5, 5), rnd(-5, 5)], p => p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1])), g = shuffle([[2, 1], [-1, 1], [1, 2], [-3, 1], [3, 1], [-2, 3]]).slice(0, 3).map(z => AF.rat(...z)), par = Math.random() < .35;
  if(par){ const m = g.find(z => Math.abs(z.v) !== 1) || g[0], Q = tryQ(() => [P, [rnd(-5, 5), rnd(1, 5)], [rnd(-5, 5), rnd(-5, -1)]], z => z.every(p => p[0] && p[1]) && new Set(z.map(p => r6(p[1] - m.v * p[0]))).size === 3); return MC({ cat:"fm-fam", key:"famp", q:`What do these three lines have in common?${SOL(...Q.map(p => AF.pgH(m, p)))}`, opts:["They are parallel", "They go through the same point", `They cross the ${Y_}-axis at the same place`, "They are the same line"], whys:[null, "Read the point in each one. Are they the same?", `Put ${EQ0(`${X_} = 0`)} into each one.`, "Tidy two of them up and compare."], two:true, why:() => `Each one has ${ratH(m)} in front of the brackets, so they are all just as steep. The points are different, and so are the lines.` }); }
  return MC({ cat:"fm-fam", key:"famq", q:`What do these three lines have in common?${SOL(...g.map(m => AF.pgH(m, P)))}`, opts:[`They all go through ${PTH(P)}`, "They are parallel", `They all go through ${PTH([-P[0], -P[1]])}`, "They are the same line"], whys:[null, "The numbers in front of the brackets are different.", "The form takes away the coordinates, so the signs are the other way round.", "Their gradients are different."], two:true, why:() => `Put ${EQ0(`${X_} = ${vs(P[0])}`)} into any of them: the brackets are 0, so ${EQ0(`${Y_} = ${vs(P[1])}`)}. The point is the same in all three, and only the gradient changes.` });
}

/* ---------- two photos ---------- */
function fmStory(level){
  const q = tryQ(() => { const p = pick(AF.PHOTO), z = pick(p.two); return { tab:2, kind:"photo2", id:p.id, m:z[0], c:z[1], x:z[2], X:z[3] }; }, () => true), ph = AF.PHOTO.find(p => p.id === q.id), s = ph.s, R = AF.derive(q), A = R.P, B = R.Q, L = R.L;
  if(level === "spicy") return NUMQ(AFQ(q, { cat:"fm-story", key:"st" + q.id, after:true, only:["pt", "grad", "one", "chk"], view:"Two photos", q:`${ph.see2(A[0], A[1], B[0], B[1])} ${ph.ask0}`, why:() => `The gradient first: ${workG(A, B)}. Then go back from the first one: ${NW(`${vs(A[1])} ${q.m < 0 ? "+" : "−"} ${A[0]} × ${Math.abs(q.m)} = ${vs(q.c)}`)}.` }), [F(q.c, { neg:true, unit:s.y.$ ? "" : uYu(s), slips:slipL(q.c, [[A[1], "That is what it was the first time you looked."], [A[1] + q.m * A[0], "That goes further on. Go back to the start."], [A[1] - q.m, "That goes back one. How many is it back to the start?"]]) })], s.y.$ ? "$ @0@" : "@0@");
  return ANYQ(AFQ(q, { cat:"fm-story", key:"st" + q.id, after:true, only:["pt", "grad", "one", "chk"], view:"Two photos", q:`${ph.see2(A[0], A[1], B[0], B[1])} Let ${X_} be the ${s.x.n === "time" ? s.x.u : s.x.n === "distance" ? "distance in kilometres" : `${s.x.n} in kilometres`} and ${Y_} the ${s.y.$ ? "cost in dollars" : s.y.n}. What is the equation?`, why:() => `Each one is a point: ${PTH(A)} and ${PTH(B)}. The gradient is ${workG(A, B)}. Then ${pgA(L, A)}, which is ${eqA(L)}.` }), L, { slips:twoSlips(A, B, L), thru:[A, B] });
}

/* ---------- find what is missing ---------- */
function fmUnk(level){
  const K = LV("k");
  if(Math.random() < .5){ const q = tryQ(() => { const P = [rnd(-5, 5), rnd(-5, 5)], a = rnd(1, 6), b = rnd(-5, 5), c = -(a * P[0] + b * P[1]); return { P, a, b, c }; }, z => z.P[0] && Math.abs(z.P[1]) > 1 && z.b && Math.abs(z.b) > 1 && z.c && Math.abs(z.c) <= 24 && Math.abs(z.P[0]) !== Math.abs(z.P[1])), { P, a, b, c } = q; return NUMQ({ cat:"fm-unk", key:"unkb", calc:false, q:`The line ${EQ0(`${a === 1 ? "" : a}${X_} + ${K}${Y_} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0`)} goes through ${PTH(P)}. What is ${K}?`, why:() => `The point makes the equation true, so put it in: ${NW(`${a} × ${nP(P[0])} + ${nP(P[1])}${K} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0`)}. Then ${NW(`${vs(P[1])}${K} = ${vs(-c - a * P[0])}`)}, so ${EQ0(`${K} = ${vs(b)}`)}.` }, [F(b, { neg:true, slips:slipL(b, [[-b, "Check the signs as you move terms across."], [r6((-c - a * P[1]) / P[0]), `Put ${vs(P[0])} in for ${X_} and ${vs(P[1])} in for ${Y_}.`], [r6(-c - a * P[0]), `That is ${vs(P[1])} lots of ${K}.`]]) })], `${K} = @0@`); }
  const q = tryQ(() => AF.makeGen("b"), z => AF.gridOf(AF.lineOf(z.g), 7, 7).some(p => p[0] && p[1])), g = q.g, P = pick(AF.gridOf(AF.lineOf(g), 7, 7).filter(p => p[0] && p[1])), inX2 = Math.random() < .5, k = P[inX2 ? 0 : 1], o = P[inX2 ? 1 : 0], rest = inX2 ? g.b * o + g.c : g.a * o + g.c, co = inX2 ? g.a : g.b;
  return NUMQ({ cat:"fm-unk", key:"unkp", calc:false, q:`${EQ0(inX2 ? `(${K}, ${vs(o)})` : `(${vs(o)}, ${K})`)} is on the line ${AF.genH(g)}. What is ${K}?`, why:() => `Put ${EQ0(`${inX2 ? Y_ : X_} = ${vs(o)}`)} into the equation: ${NW(`${co === 1 ? "" : co === -1 ? "−" : vs(co)}${K} ${rest < 0 ? "−" : "+"} ${vs(Math.abs(rest))} = 0`)}, so ${EQ0(`${K} = ${vs(k)}`)}.` }, [F(k, { neg:true, slips:slipL(k, [[-k, "Check the sign: put it back into the equation."], [-rest, co === 1 ? "Check the signs." : `That is ${vs(co)} lots of ${K}.`], [r6(-(inX2 ? g.a * o + g.c : g.b * o + g.c) / (inX2 ? g.b : g.a)), `${vs(o)} is the ${inX2 ? Y_ : X_}-coordinate, so it goes in for ${inX2 ? Y_ : X_}.`]]) })], `${K} = @0@`);
}

/* ---------- spot the mistake ---------- */
function fmMis(level){
  const who = pick(PEOPLE), K = pick({ sweet:["exp", "start"], mild:["sign", "exp", "move"], medium:["clear", "gen0", "genm", "sign"], spicy:["clear", "move", "genm", "same"] }[level]);
  const mk = (q, lines, right, wr, why) => MC({ cat:"fm-mis", key:"mis" + K, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  if(K === "exp"){ const q = afQ(1, "pt", AF.makePt, "sweet", q => Math.abs(q.m.v) !== 1 && q.P[0] > 0 && q.P[1] > 0), P = q.P, m = q.m, L = AF.thruL(m, P); return mk(`${who} tidies up a line.`, [pgA(L, P), EQ0(`${AF.sumH([[1, "y"], [-P[1], ""]])} = ${AF.sumH([[m, "x"], [-P[0], ""]])}`), eqA(AF.LN(m, P[1] - P[0]))], `Only the ${X_} was multiplied by ${ratH(m)}`, [[`${vs(P[1])} was taken away, not added`, `${NW(`${vs(P[1])} − ${vs(P[0])}`)} is right for the line above it.`], ["The gradient has changed", `It is still ${ratH(m)}.`], ["Nothing", `Put ${EQ0(`${X_} = ${vs(P[0])}`)} into the first line and the last. Do they agree?`]], () => `Everything in the brackets is multiplied: ${LMt(L, P)}.`); }
  if(K === "start"){ const q = afQ(1, "pt", AF.makePt, "sweet", q => q.m.n > 0 && q.m.v !== 1), P = q.P, L = AF.thruL(q.m, P); return mk(`A line goes through ${PTH(P)} with a gradient of ${ratH(q.m)}. ${who} writes:`, [eqA(AF.LN(q.m, P[1]))], `${vs(P[1])} is the height at ${EQ0(`${X_} = ${vs(P[0])}`)}, not where the line crosses the ${Y_}-axis`, [["The gradient should be negative", "The line goes up from left to right."], [`${vs(P[0])} should be the last number`, `${vs(P[0])} is how far across the point is.`], ["Nothing", `Put ${EQ0(`${X_} = ${vs(P[0])}`)} in. Do you get ${vs(P[1])}?`]], () => `Start from the point you know: ${pgA(L, P)}, which is ${eqA(L)}.`); }
  if(K === "sign"){ const q = afQ(1, "pt", AF.makePt, "mild", q => q.P[0] < 0 && q.P[1] > 0 && Math.abs(q.m.v) !== 1), P = q.P, L = AF.thruL(q.m, P); return mk(`A line goes through ${PTH(P)} with a gradient of ${ratH(q.m)}. ${who} writes:`, [pgA(L, [-P[0], P[1]])], `${NW(`${X_} − (${vs(P[0])})`)} is ${NW(`${X_} + ${vs(-P[0])}`)}`, [[`${vs(P[1])} should be added, not taken away`, `The change in ${Y_} is ${NW(`${Y_} − ${vs(P[1])}`)}.`], ["The two coordinates are the wrong way round", `${vs(P[1])} is with ${Y_}, as it should be.`], ["Nothing", `Which value of ${X_} makes the brackets 0?`]], () => `Taking away a negative number is adding, so it is ${pgA(L, P)}. The brackets have to be 0 at ${EQ0(`${X_} = ${vs(P[0])}`)}.`); }
  if(K === "move"){ const q = tryQ(() => AF.makeGen("b"), q => q.g.b > 1 && q.g.c < 0), g = q.g, L = AF.lineOf(g), W = { m:AF.negR(L.m), c:L.c }; return mk(`${who} makes ${Y_} the subject.`, [AF.genH(g), EQ0(`${vs(g.b)}${Y_} = ${AF.sumH([[g.a, "x"], [-g.c, ""]])}`), eqA(W)], `The ${X_} term moved across and kept its sign`, [["The number moved across and changed its sign", "It should: the same is added to both sides."], [`Only one term was divided by ${vs(g.b)}`, "Both of them were."], ["Nothing", `Put in ${EQ0(`${X_} = 1`)}. Do the first line and the last agree?`]], () => `Take ${NW(`${g.a === 1 ? "" : vs(g.a)}${X_}`)} from both sides: ${AF.fromGenRows(g).join(" → ")}.`); }
  if(K === "clear"){ const q = tryQ(() => AF.makeTo("c"), q => q.L.m.d > 1 && q.L.c.d === 1 && Math.abs(q.L.c.v) > 1), L = q.L, d = L.m.d; return mk(`${who} clears the fraction.`, [eqA(L), EQ0(`${vs(d)}${Y_} = ${AF.sumH([[L.m.n, "x"], [L.c.v, ""]])}`)], `${vs(L.c.v)} wasn’t multiplied by ${vs(d)}`, [[`${Y_} shouldn’t be multiplied`, "Whatever you do to one side, do to the other."], [`${ratH(L.m)} was multiplied wrongly`, `${NW(`${vs(d)} × ${ratH(L.m)} = ${vs(L.m.n)}`)}.`], ["Nothing", `Put ${EQ0(`${X_} = 0`)} into both. Do they agree?`]], () => `Multiply every term: ${AF.toGenRows(L).join(" → ")}.`); }
  if(K === "gen0"){ const q = tryQ(() => AF.makeGen("b"), q => q.g.b !== 1 && q.g.b !== -1), g = q.g, L = AF.lineOf(g); return mk(`${who} looks at a line.`, [AF.genH(g), `“It crosses the ${Y_}-axis at ${vs(g.c)}.”`], `The number on its own is only the ${Y_}-intercept when ${Y_} is the subject`, [[`That is where it crosses the ${X_}-axis`, `Put ${EQ0(`${Y_} = 0`)}: it crosses at ${EQ0(`${X_} = ${ratH(AF.xIntOf(L))}`)}.`], [`It should be ${vs(-g.c)}`, `Put ${EQ0(`${X_} = 0`)} and solve for ${Y_}. There is a number with ${Y_} as well.`], ["Nothing", `Put ${EQ0(`${X_} = 0`)} into the equation.`]], () => `Put ${EQ0(`${X_} = 0`)}: ${NW(`${AF.sumH([[g.b, "y"], [g.c, ""]])} = 0`)}, so ${EQ0(`${Y_} = ${ratH(L.c)}`)}. The letter ${LV("c")} is used in both forms, but it isn’t the same number.`); }
  if(K === "genm"){ const q = tryQ(() => AF.makeGen("b"), q => Math.abs(q.g.b) > 1 && q.g.a > 1), g = q.g, L = AF.lineOf(g); return mk(`${who} looks at a line.`, [AF.genH(g), `“The number with ${X_} is ${vs(g.a)}, so the gradient is ${vs(g.a)}.”`], `That is only true when ${Y_} is on its own`, [[`The gradient is ${vs(g.b)}, the number with ${Y_}`, `Make ${Y_} the subject first.`], [`The gradient is ${vs(-g.a)}`, `${Y_} still has a number with it.`], ["Nothing", `Make ${Y_} the subject. What is the number with ${X_} then?`]], () => `Make ${Y_} the subject: ${AF.fromGenRows(g).join(" → ")}. The gradient is ${ratH(L.m)}.`); }
  const q = afQ(2, "two", AF.makeTwo, "mild", q => q.A[1] !== q.B[1] && Math.abs(q.B[1] - q.A[1]) !== Math.abs(q.B[0] - q.A[0])), L = AF.derive(q).L, { A, B } = q, w2 = pick(PEOPLE.filter(z => z !== who));
  return MC({ cat:"fm-mis", key:"missame", q:`A line goes through ${ABw(A, B)}. ${who} writes ${pgA(L, A)}. ${w2} writes ${pgA(L, B)}. Who is right?`, opts:["Both of them", `Only ${who}`, `Only ${w2}`, "Neither of them"], whys:[null, `Is ${PTH(A)} on ${w2}’s line? Put it in.`, `Is ${PTH(B)} on ${who}’s line? Put it in.`, "The gradient is right in both, and each one has a point that is on the line."], row:true, why:() => `Either point can be used. Both tidy up to ${eqA(L)}, so they are the same line.` });
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, do it
   without the steps, and give the reason; Spicy, work backwards, two
   ideas at once, and the places where a shortcut fails.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof fpWhich === "function") PLANS_Q.fp = {
  sweet:[fpWhich, fpSubG, fpGrad, fpSubM, fpMid, fpSubD, fpDist, fpWhy, fpReal, fpMis],
  mild:[fpSubG, fpGrad, fpMid, fpSubD, fpDist, fpWhich, fpWhy, fpZero, fpReal, fpMis],
  medium:[fpWhich, fpGrad, fpDist, fpMid, fpEnd, fpCmp, fpUnk, fpWhy, fpReal, fpMis],
  spicy:[fpWhich, fpUnk, fpDist, fpEnd, fpCmp, fpWhy, fpUnk2, fpChange, fpReal, fpMis]
};
if(typeof fmPhoto === "function") PLANS_Q.fm = {
  sweet:[fmPhoto, fmPg, fmEq, fmRead, fmTwo, fmInt, fmDraw, fmTidy, fmWhich, fmMis],
  mild:[fmPhoto, fmPg, fmEq, fmTwo, fmRead, fmTidy, fmInt, fmDraw, fmCoats, fmMis],
  medium:[fmStory, fmEq, fmTwo, fmTidy, fmInt, fmDraw, ANY(fmWhich, fmFam), fmCoats, fmUp, fmMis],
  spicy:[fmEq, fmTwo, fmTidy, fmInt, fmDraw, fmUnk, fmStory, fmFam, fmCoats, fmMis]
};
if(typeof spSay === "function") PLANS_Q.sp = {
  sweet:[spSay, spPar, spIs, spProve, spFew, sp4, spLine, spNear, spTri, spMis],
  mild:[spSay, spPar, spIs, spProve, spPlan, sp4, spLine, spBis, spTri, spMis],
  medium:[spSay, spPar, spIs, spProve, spFew, spSq, spKl, spBis, ANY(spTri, spNear), spMis],
  spicy:[spSay, spK, spIs, spProve, spFew, ANY(sp4, spSq), spKra, spBis, spPlan, spMis]
};
if(typeof msSlide === "function") PLANS_Q.ms = {
  sweet:[msSlide, msFlip, msTurn, msRule, msName, msSym, msMir, msGr, msTab, msMis],
  mild:[msSlide, msFlip, msTurn, msRule, msName, msSym, msMir, msGr, msOne, msMis],
  medium:[msSlide, msFlip, msTurn, msName, msBack, msTwo, msSym, msGr, ANY(msMir, msRule), msPerp],
  spicy:[msTurn, msBack, msTwo, msRule, msName, msOrd, msSym, msGr, msPerp, ANY(msMis, msMir, msTab)]
};
if(typeof mxWhich === "function") PLANS_Q.mx = { sweet:[mxWhich, ANY(mxSlide, mxCirc)], mild:[ANY(mxWhich, mxCirc), ANY(mxSlide, mxFlip)], medium:[ANY(mxSlide, mxFlip), ANY(mxCirc, mxArea), mxTri], spicy:[mxTurn, ANY(mxArea, mxTri), mxMir, ANY(mxFlip, mxSlide)] };
const MIXPAT = { sweet:["fp", "ms", "fm", "mx", "sp", "ms", "fp", "fm", "mx", "sp"], mild:["fm", "ms", "fp", "mx", "sp", "fm", "ms", "sp", "mx", "fp"], medium:["fm", "ms", "mx", "sp", "fp", "mx", "ms", "fm", "mx", "sp"], spicy:["mx", "sp", "fm", "mx", "ms", "fp", "mx", "sp", "mx", "ms"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__LPQ_DEBUG__) console.error(e); } } return last; };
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
const DROPS = new Set(["pred", "live", "look", "guess", "eye", "choose", "swap", "try", "which"]);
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
  if(s.t === "form") return markForm(it, s);
  if(s.t === "pad") return markPad(it, s);
  if(s.t === "ev") return markEv(it, s);
  if(s.t === "eqn") return markEqn(it, s);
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
  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");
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
  return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, { cls:"plotS", svgA:` id="plotS" tabindex="${done ? -1 : 0}"`, aria:s.plane.aria || "A grid to click on. Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">${plotInner(s)}</g>`)}`
    + (done ? "" : `<div class="plotF"><span id="plotM">${plotMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.pts.length ? "" : " disabled"}>Clear</button></div>`) + `</div>`;
}
const plotMsg = s => { const k = s.pts.length, at = s.names ? s.names[k] : null; return k >= s.n ? "Click a point again to take it away." : at ? `Click ${at}.` : s.n === 1 ? "Click your point." : `Click point ${k + 1} of ${s.n}.`; };
function answerHTML(it, s){
  const lock = isDone(s);
  if(s.t === "plot") return plotHTML(s);
  if(s.t === "pad") return padHTML(s);
  if(s.t === "ev") return evHTML(s);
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
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "") + rk;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "pad" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${picNow(it) ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(picNow(it)) h += `<div class="qPic">${picNow(it)}</div>`;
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
  if(s.t === "ev" && !isDone(s)) bindEv(s);
  if((s.t === "eqn" || s.t === "num") && !isDone(s)) bindKeys(s);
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
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "fp-which":"Which formula?", "fp-sub":"Put the numbers in", "fp-grad":"The gradient formula", "fp-mid":"The midpoint formula", "fp-dist":"The distance formula, exactly", "fp-why":"Where the formulas come from", "fp-zero":"Level and upright intervals", "fp-end":"Find the other end", "fp-unk":"Find a missing coordinate", "fp-cmp":"Which is longer?", "fp-change":"What changes when points move?", "fp-real":"Formulas in a story", "fp-mis":"Spot the mistake (formulas)",
  "fm-photo":"One photo, no start", "fm-pg":"Point–gradient form", "fm-eq":"From a point and a gradient", "fm-read":"Read the form", "fm-two":"Through two points", "fm-tidy":"Change the form", "fm-int":"Both intercepts", "fm-draw":"Draw the line, from any form", "fm-coats":"Which one is another line?", "fm-which":"What each form shows", "fm-up":"Level and upright lines", "fm-fam":"What do these lines share?", "fm-story":"Two readings, one line", "fm-unk":"Find the missing number", "fm-mis":"Spot the mistake (equations)",
  "sp-say":"Parallel, perpendicular or neither, and why", "sp-par":"Parallel or perpendicular, through a point", "sp-k":"Find k to make lines parallel or perpendicular", "sp-is":"What is it really?", "sp-prove":"A reason for every line", "sp-few":"The fewest checks", "sp-plan":"Is it enough to prove it?", "sp-4":"The missing corner", "sp-sq":"Finish the square", "sp-line":"Three points in line", "sp-kra":"Find k to make a right angle", "sp-tri":"What sort of triangle?", "sp-near":"Which one is closer?", "sp-bis":"Equally far from two points", "sp-mis":"Spot the mistake (proofs)",
  "ms-slide":"Slide (translate)", "ms-flip":"Flip (reflect)", "ms-turn":"Turn (rotate)", "ms-rule":"The rule for a move", "ms-name":"Which move was it?", "ms-back":"Where did it start?", "ms-two":"Two moves in one", "ms-ord":"Does the order matter?", "ms-one":"One point isn’t enough", "ms-sym":"The symmetry of a shape", "ms-mir":"Find the line of symmetry", "ms-gr":"The symmetry of a graph", "ms-tab":"The other half of a graph", "ms-perp":"A quarter turn and the gradient", "ms-mis":"Spot the mistake (moves)",
  "mx-which":"Which idea settles it?", "mx-line":"A line that is moved", "mx-circ":"A circle on its diameter", "mx-area":"Area from exact lengths", "mx-tri":"A line in a triangle", "mx-mir":"Find the mirror"
};
const DESC = {
  fp:{ sweet:"Put the numbers into each formula, then use it. The teaching tool’s board is beside some of them.",
    mild:"The same, with negative coordinates, and the first mistakes.",
    medium:"Halves, fractions and exact lengths with a √, and the reason for each formula. The steps on request.",
    spicy:"Work backwards from a midpoint, a gradient or a distance. The steps come only after you check." },
  fm:{ sweet:"From one photo to an equation: start from any point. The teaching tool’s board is beside some of them.",
    mild:"Negative numbers in the brackets, general form, and both intercepts.",
    medium:"Fractions, changing the form, and drawing a line from the form you are given. The steps on request.",
    spicy:"Work backwards, clear fractions, and see the same line in different forms. The steps come only after you check." }, sp:{ sweet:"Two lines, a shape, three points: guess by eye, then settle it with numbers. The teaching tool’s board is beside some of them.",
    mild:"Negative coordinates, near misses, and a reason for every line.",
    medium:"General form, exact lengths, and the fewest checks that prove it. The steps on request.",
    spicy:"The most special name, every possible corner, and finding k. The steps come only after you check." }, ms:{ sweet:"Drag the flag to where it lands, and drag a line until the shape folds. Whole numbers, first quadrant to start.",
    mild:"All four quadrants, turns either way, and rules in x and y.",
    medium:"Now the numbers: where does a point land, where did it start, and which one move does the job of two?",
    spicy:"More than a full turn, moves in the other order, and symmetry from the equation alone." }, mix:{ sweet:"Two questions on each idea, and two that ask which idea to use. The teaching tools’ boards are beside some of them.",
    mild:"Any order, negative coordinates, and lines that are moved.",
    medium:"Choose the idea yourself: a circle, a triangle, a line on the move. The steps on request.",
    spicy:"Two ideas at once: find the mirror, turn a line, prove it with the fewest checks." }
};
const SUB = { fp:"Ten questions about three formulas: how steep, where halfway is, and how far.", fm:"Ten questions about equations of lines: any point will do, and any form will do.", sp:"Ten questions about proving it: the eye makes a guess, and the numbers settle it.", ms:"Ten questions about slides, flips and turns, and the shapes and graphs they leave the same.", mix:"Ten questions from the whole of linear relationships on the plane." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.linearPathQuiz.calc";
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__LPQ__ = { formsOfT, readRoot, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
