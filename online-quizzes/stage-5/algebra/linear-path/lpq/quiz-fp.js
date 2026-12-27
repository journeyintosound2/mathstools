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
ENG.ot = (function(HOOK){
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
     THE MATHS: two points, one triangle, three questions
     ===================================================================== */
  /* everything about two points. L is the left-hand one (the lower one if they are in line), N the other */
  function intFacts(A, B){
    const lr = A[0] < B[0] || A[0] === B[0] && A[1] <= B[1], L = lr ? A : B, N = lr ? B : A, run = r6(N[0] - L[0]), rise = r6(N[1] - L[1]);
    return { A, B, L, N, ln:lr ? "A" : "B", rn:lr ? "B" : "A", run, rise, w:Math.abs(run), h:Math.abs(rise), up:run === 0, lev:rise === 0, m:rat(rise, run), M:[r6((A[0] + B[0]) / 2), r6((A[1] + B[1]) / 2)], d2:r6(run * run + rise * rise), d:Math.hypot(run, rise) };
  }
  const whole = d2 => isInt(Math.sqrt(d2) * 2);
  const dH = d2 => whole(d2) ? vs(Math.sqrt(d2)) : `${RAD(vs(d2))} ≈ ${vs(Math.sqrt(d2), 1)}`, dT = d2 => whole(d2) ? vs(Math.sqrt(d2)) : "about " + vs(Math.sqrt(d2), 1);

  /* ---------------- making questions ---------------- */
  const GDEN = [1, 2, 3, 4, 5, 6, 8], TRIP = [[4, 3], [3, 4], [8, 6], [6, 8], [12, 5]];
  const okM = r => GDEN.includes(r.d) && Math.abs(r.v) >= 1 / 6 - 1e-9 && Math.abs(r.v) <= 4;
  /* where the left-hand point can be */
  function place(run, rise){
    const q1 = S.set.quad === "first", X = q1 ? [0, 12] : [-7, 7], Y = q1 ? [0, 9] : [-6, 6], x = [X[0], X[1] - Math.max(0, run)], y = [Y[0] + Math.max(0, -rise), Y[1] - Math.max(0, rise)];
    if(x[1] < x[0] || y[1] < y[0]) return null; const L = [rnd(x[0], x[1]), rnd(y[0], y[1])], N = [L[0] + run, L[1] + rise];
    /* most of the time the interval crosses an axis, so negative numbers have to be counted through zero */
    if(!q1 && Math.random() < .6 && !(L[0] < 0 && N[0] > 0 || L[1] * N[1] < 0)) return null; return Math.random() < .78 ? [L, N] : [N, L];
  }
  function makeInt(o){
    for(let i = 0; i < 6000; i++){
      let run = rnd(2, 9), rise = rnd(1, 8); if(o.trip) [run, rise] = pick(TRIP); if(o.even){ run = 2 * rnd(1, 5); rise = 2 * rnd(1, 4); } if(o.odd && run % 2 === 0 && rise % 2 === 0) continue;
      if(o.grad && (!okM(rat(rise, run)) || run + rise < 5)) continue; if(o.root && (whole(run * run + rise * rise) || run === rise || run + rise < 6 || Math.min(run, rise) < 2)) continue; if(run + rise < 5) continue;
      if(o.sign === "up" || o.sign !== "down" && Math.random() < .55){} else rise = -rise;
      const P = place(run, rise); if(P) return { A:P[0], B:P[1] };
    }
    return { A:[-2, 1], B:[6, 7] };
  }
  function makeLevel(o){ for(let i = 0; i < 2000; i++){ const d = o.odd ? 2 * rnd(1, 4) + 1 : 2 * rnd(2, 5), lev = Math.random() < .55, P = place(lev ? d : 0, lev ? 0 : d); if(P && (lev || d <= 8)) return { A:P[0], B:P[1] }; } return { A:[-5, 2], B:[3, 2] }; }
  /* two ramps: [across, up]. tall: the taller one isn't the steeper one · diff: up is the same amount less than across in both · same: just as steep */
  const TWO = { tall:[[[4, 3], [8, 5]], [[2, 2], [8, 4]], [[3, 2], [8, 4]], [[5, 4], [9, 6]], [[2, 1], [8, 3]], [[3, 3], [8, 6]]], diff:[[[3, 1], [6, 4]], [[4, 2], [8, 6]], [[2, 1], [5, 4]], [[5, 3], [8, 6]], [[4, 1], [8, 5]]],
    same:[[[3, 2], [6, 4]], [[4, 3], [8, 6]], [[2, 1], [8, 4]], [[5, 2], [10, 4]], [[2, 2], [5, 5]]], plain:[[[6, 2], [5, 4]], [[4, 3], [8, 3]], [[6, 3], [6, 5]]] };
  /* A is the one with the smaller numbers in lowest terms, so there are other ramps just as steep to find at the end */
  function makeTwo(){ const t = pick(["tall", "tall", "diff", "diff", "same", "plain"]), p = pick(TWO[t]); return { kind:"two", type:t, a:p[0], b:p[1] }; }
  function makeFlat(){ const A = S.set.quad === "first" ? [rnd(1, 3), rnd(2, 3)] : [rnd(-4, 0), rnd(-2, 0)]; return Object.assign({ kind:"flat", A }, pick([{ R:6, lo:3, hi:6, runs:[6, 3, 2, 1, .5] }, { R:4, lo:2, hi:4, runs:[4, 2, 1, .5] }])); }
  /* five intervals, each in its own part of the plane: one level, one upright, and three that slope */
  function makeSort(){
    const q1 = S.set.quad === "first", X = q1 ? [[1, 4], [5, 8], [9, 12]] : [[-7, -4], [-2, 2], [4, 7]], Y = q1 ? [[5, 8], [1, 4]] : [[2, 5], [-5, -2]], cells = shuffle([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]).slice(0, 5);
    const T = shuffle(["zero", "und", "pos", "neg", pick(["pos", "neg"])]), L = cells.map(([i, j], n) => {
      const t = T[n], [a, b] = X[i], [c, d] = Y[j], w = b - a;
      if(t === "zero"){ const y = rnd(c, d); return { t, p:[a, y], q:[b, y] }; }
      if(t === "und"){ const x = i === 1 && !q1 ? pick([-1, 1, 2, -2]) : rnd(a, b); return { t, p:[x, c], q:[x, d] }; }
      const run = rnd(Math.min(2, w), w), rise = rnd(1, d - c), x = rnd(a, b - run), y = rnd(c, d - rise); return t === "pos" ? { t, p:[x, y], q:[x + run, y + rise] } : { t, p:[x, y + rise], q:[x + run, y] };
    });
    return { kind:"sort", list:L.sort((a, b) => (a.p[0] + a.q[0]) - (b.p[0] + b.q[0])) };
  }
  /* an access ramp: rise and run in metres, always 1 in a whole number (or a half) */
  function makeRamp(){ return Object.assign({ kind:"ramp" }, pick([[.5, 4], [.5, 5], [.5, 7], [.5, 8], [.4, 4], [.4, 2.4], [.4, 6], [.3, 3], [.3, 4.8], [.6, 6], [.6, 4.8], [.6, 9], [.2, 2], [.2, 3]].map(([rise, run]) => ({ rise, run })))); }
  function makeRoof(){ return Object.assign({ kind:"roof" }, pick([[10, 3], [8, 3], [8, 4], [6, 2], [12, 4], [10, 2], [12, 3], [8, 2]].map(([w, h]) => ({ w, h })))); }
  /* a hill on a map: squares are 100 m, contours every 20 m. ups = how far apart the contours are, from A to B */
  function makeMap(){
    const [n, run] = pick([[3, 3], [3, 6], [4, 4], [4, 8], [5, 4], [5, 5], [5, 5]]), hA = pick([40, 60, 80]), p = pick([.62, 1.7, "s"]), g = t => p === "s" ? t + Math.sin(t * 2 * Math.PI) * .13 : Math.pow(t, p);
    return { kind:"map", hA, n, run, x0:1.4 + (8 - run) * .28, at:Array.from({ length:n + 1 }, (_, i) => r6(run * g(i / n))), sh:p === "s" ? "mid" : p < 1 ? "high" : "low", seed:rnd(1, 9) };
  }
  const CITY = [["the station", "the library"], ["the school", "the pool"], ["the bus stop", "the museum"], ["the market", "the park"]];
  /* two points and home: which is closer? Adding across and up, or looking at the bigger number, often says the wrong one */
  const WHICH = [[[5, 5], [7, 1]], [[4, 4], [6, 0]], [[3, 4], [5, 1]], [[2, 6], [5, 4]], [[6, 3], [7, 0]], [[4, 5], [6, 2]], [[5, 5], [7, 2]], [[3, 6], [7, 0]], [[1, 6], [4, 4]]];
  function makeWhich(){ const [a, b] = pick(WHICH), q1 = S.set.quad === "first", f = p => { let z = Math.random() < .5 ? [p[0], p[1]] : [p[1], p[0]]; return q1 ? z : [z[0] * pick([1, -1]), z[1] * pick([1, -1])]; }; for(let i = 0; i < 60; i++){ const P = f(a), Q = f(b); if(Math.hypot(P[0] - Q[0], P[1] - Q[1]) > 3 && Math.abs(P[1]) < 7 && Math.abs(Q[1]) < 7) return Object.assign({ kind:"which" }, Math.random() < .5 ? { P, Q } : { P:Q, Q:P }); } return { kind:"which", P:a, Q:[b[1], b[0]] }; }

  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.oneTriangle.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"How steep?", 2:"Halfway", 3:"How far?", 4:"With formulas" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"all", quad:"all", sign:"mix", half:true, form:"frac", pred:true, what:true, sq:true };
  /* the kinds that are two points on the plane: they can be taken from tab to tab */
  const TWOP = ["one", "any", "level", "dist", "all", "m", "M", "d"], twoP = q => !!q && TWOP.includes(q.kind);
  const ON_TAB = { 1:"one", 2:"any", 3:"dist", 4:"all" };
  /* the same two points, another question: what is on the board goes with you to the next tab */
  function carry(t){
    const q = S.q; if(!twoP(q) || q.tab === t) return null; const L = S.live, A = L && L.A || q.A, B = L && L.B || q.B, k = t === 4 && ["m", "M", "d"].includes(S.set.k4) ? S.set.k4 : ON_TAB[t];
    return { tab:t, kind:t === 2 && (A[0] === B[0] || A[1] === B[1]) ? "level" : k, A:A.slice(), B:B.slice(), same:true, own:q.own };
  }
  const START = t => ({ tab:t, kind:ON_TAB[t], A:[-2, 1], B:[6, 7] });
  const DEFQ = { 1:() => carry(1) || START(1), 2:() => carry(2) || START(2), 3:() => carry(3) || START(3), 4:() => carry(4) || START(4) };
  function derive(q){
    if(twoP(q)) return intFacts(q.A, q.B);
    if(q.kind === "back"){ const B = [r6(2 * q.M[0] - q.A[0]), r6(2 * q.M[1] - q.A[1])]; return intFacts(q.A, B); }
    if(q.kind === "city") return Object.assign(intFacts(q.A, q.B), { city:true });
    if(q.kind === "two"){ const a = rat(q.a[1], q.a[0]), b = rat(q.b[1], q.b[0]); return { a, b, ok:Math.abs(a.v - b.v) < 1e-9 ? "s" : a.v > b.v ? "a" : "b" }; }
    if(q.kind === "flat") return { A:q.A, at:(run, rise) => [q.A[0] + run, q.A[1] + rise] };
    if(q.kind === "sort") return { list:q.list };
    if(q.kind === "ramp"){ const n = r6(q.run / q.rise); return { n, m:rat(q.rise, q.run), ok:n >= 14 - 1e-9 || q.run <= 1.9, need:r6(q.rise * 14) }; }
    if(q.kind === "roof") return { m:rat(q.h, q.w / 2) };
    if(q.kind === "map"){ const rise = q.n * 20; return { rise, run:q.run * 100, hB:q.hA + rise, m:rat(rise, q.run * 100) }; }
    if(q.kind === "which"){ const p = q.P[0] ** 2 + q.P[1] ** 2, r = q.Q[0] ** 2 + q.Q[1] ** 2; return { p, r, ok:p === r ? "s" : p < r ? "P" : "Q" }; }
    return {};
  }
  function makeQ(t, set){
    const m = (k, l) => k === "mix" ? pick(l) : k; let q;
    if(t === 1){ const k = m(set.k1, ["one", "one", "one", "two", "two", "flat", "sort", "ramp", "roof", "map"]); q = k === "one" ? Object.assign({ kind:"one" }, makeInt({ grad:true, sign:set.sign })) : k === "two" ? makeTwo() : k === "flat" ? makeFlat() : k === "sort" ? makeSort() : k === "ramp" ? makeRamp() : k === "roof" ? makeRoof() : makeMap(); }
    else if(t === 2){
      const k = m(set.k2, ["any", "any", "any", "level", "back"]), odd = set.half && Math.random() < .35;
      if(k === "level") q = Object.assign({ kind:"level" }, makeLevel({ odd }));
      else { q = Object.assign({ kind:"any" }, makeInt(odd ? { odd:true } : { even:true })); if(k === "back") q = { kind:"back", A:q.A, M:intFacts(q.A, q.B).M }; }
    }
    else if(t === 3){
      const k = m(set.k3, ["trip", "trip", "root", "root", "city", "which"]);
      if(k === "which") q = makeWhich();
      else if(k === "city"){ const [run, rise] = pick(TRIP.concat([[5, 4], [6, 3], [7, 4]])), up = Math.random() < .6; q = { kind:"city", A:[0, up ? 0 : rise], B:[run, up ? rise : 0], at:pick(CITY) }; }
      else q = Object.assign({ kind:"dist" }, makeInt(k === "trip" ? { trip:true } : { root:true }));
    }
    else { const k = m(set.k4, ["m", "M", "d"]); q = Object.assign({ kind:k }, makeInt(k === "m" ? { grad:true, sign:"mix" } : k === "M" ? { even:Math.random() < .6 } : k === "d" ? (Math.random() < .5 ? { trip:true } : { root:true }) : Math.random() < .6 ? { trip:true, even:false } : { grad:true })); }
    return Object.assign(q, { tab:t });
  }
  function okQ(q){
    if(!twoP(q)) return { ok:true }; if(eqP(q.A, q.B)) return { ok:false, msg:"Use two different points." };
    if([...q.A, ...q.B].some(v => Math.abs(v) > 40)) return { ok:false, msg:"Use numbers from −40 to 40." }; return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { same:0, own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){
    if(q.tab === 4) return ["MA5-LIN-P-01", "Path: apply formulas for the gradient, midpoint and distance", true];
    return ["MA5-LIN-C-01", q.tab === 3 ? "Core: find the distance between 2 points on the Cartesian plane" : "Core: find the midpoint and gradient of an interval on the Cartesian plane"];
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


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  function stepsFor(add, q, R, set){
    if(q.kind === "one") stepsOne(add, q, R, set);
    else if(q.kind === "two") stepsTwo(add, q, R, set);
    else if(q.kind === "flat") stepsFlat(add, q, R, set);
    else if(q.kind === "sort") stepsSort(add, q, R, set);
    else if(q.kind === "ramp") stepsRamp(add, q, R, set);
    else if(q.kind === "roof") stepsRoof(add, q, R, set);
    else if(q.kind === "map") stepsMap(add, q, R, set);
    else if(q.kind === "back") stepsBack(add, q, R, set);
    else if(q.tab === 2) stepsMid(add, q, R, set);
    else if(q.kind === "which") stepsWhich(add, q, R, set);
    else if(q.tab === 3) stepsDist(add, q, R, set);
    else stepsForm(add, q, R, set);
  }
  const coW = (n, p) => `<b class="${n === "A" ? "cStart" : "cT"}">${n}</b>: ${p[0] ? `${vs(Math.abs(p[0]))} ${p[0] < 0 ? "left" : "right"}` : "0 across"}, ${p[1] ? `${vs(Math.abs(p[1]))} ${p[1] < 0 ? "down" : "up"}` : "0 up"}`;
  /* from −2 to 6: 2 to reach zero, then 6 more */
  const spanW = (a, b) => `from ${vs(a)} to ${vs(b)}` + (a * b < 0 ? ` (${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more)` : "");
  const plotStep = (add, R) => add("plot", "Plot and join", "The first number says how far along, the second how far up or down. Join the two points: that is the interval AB.", { dur:3600, lin:.04, say:`${coW("A", R.A)}<br>${coW("B", R.B)}` });
  const wayOf = R => R.rise < 0 ? "down" : "up";

  /* ---------------- tab 1: one interval ---------------- */
  function stepsOne(add, q, R, set){
    const P = R.ln, N = R.rn, dn = R.rise < 0, way = wayOf(R), run = vs(R.run), rise = vs(R.rise), h = vs(R.h), am = absR(R.m), gT = ratT(am), a = am.v;
    plotStep(add, R);
    if(R.lev || R.up){
      add("tri", R.lev ? "Across, then up" : "Across, then up", R.lev ? `Go across from ${P} until you are under ${N}. You are already there: there is no going up.` : `${N} is straight above ${P}. There is no going across.`, { dur:1800, say:R.lev ? `The run is ${O(run)}.<br>The rise is ${O(0)}.` : `The run is ${O(0)}.<br>The rise is ${O(rise)}.`, w:[`run = ${run}`, `rise = ${rise}`] });
      add("name", "The gradient", R.lev ? `Up 0 for every 1 across: a level interval has a gradient of 0.` : `Up how much for every 1 across? It never goes across, so there is no answer.`, { say:R.lev ? `gradient = ${FR("rise", "run")} = 0` : `gradient = ${FR("rise", "run")}<br>We can’t divide by 0.`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)}${R.lev ? " = 0" : ""}`, ans:R.lev }].concat(R.up ? [SENT("The gradient is undefined.", { ans:true })] : []) });
      add("live", "Explore", `Drag A and B. When is the gradient negative? When is it 0? When is there no gradient?`, { side:liveOne, sideKey:"live" });
      return;
    }
    add("dir", "Up or down?", "Read an interval from left to right, the way we read a line of writing.", { dur:1500, ask:{ q:"From left to right, the interval goes…", ok:way, opts:[["up", "up"], ["down", "down"]], why:{ [way]:`Yes: ${way}, so the gradient will be <b>${dn ? "negative" : "positive"}</b>.`, [dn ? "up" : "down"]:`Start at the left-hand end, ${P}, and follow it to the right.` } }, w:[SENT(`${cap(way)} from left to right: the gradient is ${dn ? "negative" : "positive"}.`, { gate:"dir" })] });
    if(set.pred) add("pred", "How steep, roughly?", `The dashed line goes ${way} 1 for every 1 across.`, { ask:{ q:"Is AB steeper than the dashed line?", hold:true, ok:Math.abs(a - 1) < 1e-9 ? "same" : a > 1 ? "more" : "less", opts:[["more", "Yes, steeper"], ["less", "No, not as steep"], ["same", "Just as steep"]] } });
    add("tri", `Across, then ${way}`, `From ${P}, go across until you are ${dn ? "above" : "under"} ${N}, then straight ${way}. The interval is the longest side of a right-angled triangle.`, { dur:2400, say:() => G.wide ? `The <b>run</b> is ${O(run)}: ${spanW(R.L[0], R.N[0])}.<br>The <b>rise</b> is ${O(rise)}: ${spanW(R.L[1], R.N[1])}${dn ? ". Going down, the rise is negative" : ""}.` : `run ${O(run)}, rise ${O(rise)}`, w:[`run = ${run}`, `rise = ${rise}`] });
    add("one", "For every 1 across", `Take the run 1 at a time. Every step goes ${way} by the same amount: ${h} ÷ ${run}.`, { dur:2800, say:`${cap(way)} ${O(gT)}<br>for every 1 across`, w:[{ h:tabX([[`${run} across`, `${h} ${way}`, `÷ ${run}`], ["1 across", `${gT} ${way}`]]), until:"what" }] });
    add("name", "The gradient", "", { tipNow:() => { const v = S.votes.pred, w = { more:"steeper than the dashed line", less:"not as steep as the dashed line", same:"just as steep as the dashed line" }[v], ok = v === (Math.abs(a - 1) < 1e-9 ? "same" : a > 1 ? "more" : "less"); return `The rise for every 1 of run is the gradient, m.${v ? ` You said ${w}. ${ok ? "Yes: " : "Look again: "}${gT} is ${Math.abs(a - 1) < 1e-9 ? "exactly" : a > 1 ? "more than" : "less than"} 1.` : ""}`; }, say:`gradient = ${FR("rise", "run")}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)}${R.m.d === R.run ? "" : ` = ${ratH(R.m)}`}`, ans:true }] });
    add("any", "Any triangle on the line", "Drag the two purple points along the line to make other triangles. What changes? What stays the same?", { side:anyCard, sideKey:"any", w:[SENT(`Every triangle on this line has the same shape, so rise ÷ run is always ${ratT(R.m)}.`, { end:true, until:"live" })] });
    if(set.what){
      const m2 = rat(R.h + 2, R.run + 2), ok = Math.abs(m2.v - a) < 1e-9 ? "same" : m2.v > a ? "more" : "less", need = ratT({ n:am.n * 2 / gcd(am.n * 2, am.d), d:am.d / gcd(am.n * 2, am.d), v:a * 2 }), f = FR(vs(R.h + 2), vs(R.run + 2)), stay = `To stay on the line, 2 more across needs ${need} more ${way}`;
      add("what", "What if…?", `${N} moves 2 more across and 2 more ${way}. Decide first, then check with the triangles.`, { ask:{ q:"Is the new interval just as steep?", ok, opts:[["same", "Yes: 2 more each way"], ["more", "No, it’s steeper"], ["less", "No, not as steep"]], why:{ same:ok === "same" ? `Yes, this time. The gradient is 1, so 2 more across goes with 2 more ${way}.` : `${stay}, not 2. Steepness compares by dividing, not by adding.`, more:ok === "more" ? `Yes: ${f} is more than ${FR(h, run)}. ${stay}.` : `${stay}. This one goes ${2 > a * 2 ? "further" : "only"} 2.`, less:ok === "less" ? `Yes: ${f} is less than ${FR(h, run)}. ${stay}.` : `${stay}. This one goes ${2 > a * 2 ? "further: " : "only "}2.` } }, w:[{ h:`${FR(vs(R.h + 2), vs(R.run + 2))} ${decE(m2.v)} &nbsp; ${FR(h, run)} ${decE(a)}`, gate:"what", until:"live" }] });
    }
    add("live", "Explore", `Drag A and B. When is the gradient negative? When is it 0? When is there no gradient?`, { side:liveOne, sideKey:"live" });
  }

  /* ---------------- tab 1: which is steeper? ---------------- */
  function stepsTwo(add, q, R, set){
    const [ar, au] = q.a, [br, bu] = q.b, nm = { a:"ramp A", b:"ramp B", s:"just as steep" }, tall = au > bu ? "a" : bu > au ? "b" : null, FA = FR(au, ar), FB = FR(bu, br);
    const why = v => v === R.ok ? "" : v === "s" ? ` You said just as steep. ${ar - au === br - bu ? `Both go up ${vs(ar - au)} less than they go across, but steepness compares by dividing.` : ""}` : ` You said ${nm[v]}.${v === tall ? ` It is taller, but it also goes further across.` : ""}`;
    add("pred", "Which is steeper?", "Every square is 1 metre. Decide before anything is worked out.", { ask:{ q:"Which ramp is steeper?", hold:true, ok:R.ok, opts:[["a", "Ramp A"], ["b", "Ramp B"], ["s", "They are just as steep"]] }, w:[{ h:tabX([["A", `${ar} m across, ${au} m up`], ["B", `${br} m across, ${bu} m up`]]) }] });
    add("cut", "For every 1 metre across", "Cut each ramp into slices 1 m wide. How far does each one go up in the first metre?", { dur:2400, say:`<b class="cT">A</b> goes up ${O(ratT(R.a) + " m")}<br><b class="cTimes">B</b> goes up ${O(ratT(R.b) + " m")}<br>for every 1 m across`, w:[{ h:`A: ${FA} ${decE(R.a.v)}` }, { h:`B: ${FB} ${decE(R.b.v)}` }] });
    add("over", "From the same corner", "", { dur:2200, tipNow:() => `Slide B across so that both start at the same corner. ${R.ok === "s" ? "One ramp lies along the other: they are just as steep." : `Ramp ${R.ok.toUpperCase()} is above the other all the way: it is steeper.`}${S.votes.pred ? why(S.votes.pred) : ""}`, say:R.ok === "s" ? "One lies along the other." : `Ramp ${R.ok.toUpperCase()} is steeper.`, w:[SENT(R.ok === "s" ? `Just as steep: rise ÷ run is ${ratT(R.a)} for both.` : `${R.ok === "a" ? decS(R.a.v) + " is more than " + decS(R.b.v) : decS(R.b.v) + " is more than " + decS(R.a.v)}, so ramp ${R.ok.toUpperCase()} is steeper.`, { ans:true })] });
    add("live", "Make them just as steep", "Drag the top of the purple ramp to make it just as steep as the other one. How many ways can you find? What do you notice about them?", { side:matchCard, sideKey:"live" });
  }

  /* ---------------- tab 1: level and upright ---------------- */
  const flatT = rows => `<table class="tb"><tr><th>rise</th><th>run</th><th>rise ÷ run</th></tr>${rows.map(r => `<tr class="${r[3] || ""}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`;
  function stepsFlat(add, q, R, set){
    const r = q.R, rows1 = [], row = (rise, run) => [vs(rise), run === .5 ? "½" : vs(run), run === 0 ? "?" : ratT(rat(rise, run))];
    for(let y = q.lo; y >= -1; y--) rows1.push(row(y, r));
    const T1 = n => ({ h:() => { const a = rows1.slice(0, n).map(x => x.slice()); if(n === q.lo + 1 && S.step === IDX.level && S.votes.level == null) a[n - 1][2] = "?"; a[n - 1][3] = "on"; return flatT(a); }, tab:true, live:true }), rows2 = q.runs.map(x => row(q.hi, x));
    add("start", "An ordinary interval", `Up ${q.lo} for a run of ${r}. Now watch what happens when B comes down.`, { say:`gradient = ${FR(q.lo, r)}`, w:[Object.assign(T1(1), { until:"level" })] });
    add("level", "Bring B down until it is level", `The run stays ${r}. The rise gets smaller and smaller.`, { dur:3000, lin:.04, ask:{ q:"Now the rise is 0. What is the gradient?", ok:"0", opts:[["0", "0"], ["1", "1"], [String(r), vs(r)], ["u", "undefined"]], why:{ 0:`Yes: 0 ÷ ${r} = 0. It goes up 0 for every 1 across.`, 1:`A gradient of 1 goes up 1 for every 1 across. This doesn’t go up at all.`, [String(r)]:`${r} is the run. The gradient is rise ÷ run: 0 ÷ ${r}.`, u:`We can work out 0 ÷ ${r}: nothing shared into ${r} equal parts is 0 each.` } }, w:[Object.assign(T1(q.lo + 1), { until:"below" })] });
    add("below", "Keep going", `Below level, the rise is negative, so the gradient is negative too. A gradient of 0 sits between the positive and the negative ones.`, { dur:1600, say:`Level is ${GR(0)}:<br>not going up, not going down.`, w:[Object.assign(T1(q.lo + 2), { until:"stand" })] });
    add("stand", "Now stand it up", `Keep the rise at ${q.hi} and make the run smaller and smaller: ${q.runs.map(x => x === .5 ? "½" : x).join(", ")}…`, { dur:4600, lin:.04, ask:{ q:"The run keeps shrinking. What happens to the gradient?", ok:"big", opts:[["big", "It gets bigger and bigger"], ["zero", "It gets closer to 0"], ["hi", `It gets closer to ${q.hi}`]], why:{ big:`Yes: ${q.hi} ÷ ½ = ${q.hi * 2}, ${q.hi} ÷ 0.1 = ${q.hi * 10}, ${q.hi} ÷ 0.01 = ${q.hi * 100}. It never settles on a number.`, zero:"Look at the table: every new gradient is larger than the last.", hi:`It goes past ${q.hi}: ${q.hi} ÷ ½ = ${q.hi * 2}.` } }, w:[{ h:flatT(rows2.map((x, i) => i === rows2.length - 1 ? x.concat(["on"]) : x)), tab:true, until:"upr" }] });
    add("upr", "Straight up", `B is directly above A. The run is 0. The gradient is how far up for every 1 across, but it never goes across.`, { dur:1300, ask:{ q:`The gradient would be ${q.hi} ÷ 0. How many 0s make ${q.hi}?`, ok:"none", opts:[["0", "0"], [String(q.hi), vs(q.hi)], ["none", "No number of 0s makes " + q.hi]], why:{ none:"Yes: it can’t be done, so an upright interval has no gradient. We say it is <b>undefined</b>.", 0:`No 0s at all is still 0, not ${q.hi}.`, [String(q.hi)]:`${q.hi} lots of 0 is 0, not ${q.hi}.` } }, w:[{ h:flatT(rows2.concat([[vs(q.hi), "0", "–", "on"]])), tab:true }, SENT(`Level: the gradient is 0. Upright: it is undefined.`, { gate:"upr", ans:true })] });
    add("live", "Turn it round", "Drag B round A. Where is the gradient 0? Where is it 1? Where is there no gradient? What happens just past there?", { side:dialCard, sideKey:"live" });
  }

  /* ---------------- tab 1: positive, negative, zero or undefined ---------------- */
  const TYPE = { pos:["positive", "goes up"], neg:["negative", "goes down"], zero:["zero", "is level"], und:["undefined", "is upright"] };
  function stepsSort(add, q, R, set){
    R.list.forEach((x, i) => { const L = "PQRST"[i], w = { pos:"It goes up from left to right.", neg:"It goes down from left to right.", zero:"It is level: the rise is 0.", und:"It is upright: the run is 0, and we can’t divide by 0." }[x.t];
      add("s" + i, `Interval ${L}`, "Read it from left to right. Is the rise positive, negative or 0? Is the run 0?", { at:i, dur:900, ask:{ q:`The gradient of interval ${L} is…`, ok:x.t, opts:Object.keys(TYPE).map(k => [k, TYPE[k][0]]), why:Object.fromEntries(Object.keys(TYPE).map(k => [k, (k === x.t ? "Yes. " : "") + w])) }, w:[SENT(`${L}: ${TYPE[x.t][0]}`, { gate:"s" + i })] }); });
    add("live", "All five", "Which one is the steepest? Which two would you find hardest to tell apart, and how did you decide?", { say:`<b>Up</b>: positive<br><b>Down</b>: negative<br><b>Level</b>: 0<br><b>Upright</b>: undefined` });
  }

  /* ---------------- tab 1: real gradients ---------------- */
  /* the same steepness, written the way different people write it */
  const waysT = (r, o) => { const n = 1 / Math.abs(r.v); return `<table class="ways"><tr><th>Maths</th><td>${ratH(absR(r), "frac")}</td></tr><tr><th>${o.n || "Builders"}</th><td>1 in ${vs(n, 1)}</td></tr><tr><th>Maps</th><td>1 : ${vs(n, 1)}</td></tr><tr><th>Road signs</th><td>${vs(Math.abs(r.v) * 100, 1)}%</td></tr></table>`; };
  function stepsRamp(add, q, R, set){
    const n = vs(R.n), ok = R.ok, need = vs(R.need), d1 = vs(r6(q.run + 1)), d2 = vs(r6(q.rise + 14));
    add("scene", "A ramp to the door", `The doorway is ${vs(q.rise)} m above the path. The ramp covers ${vs(q.run)} m of ground.`, { dur:2600, say:"A true picture: 1 metre across is drawn the same length as 1 metre up." });
    add("tri", "The run and the rise", "The run is measured along the ground, not along the ramp.", { say:`run ${O(vs(q.run) + " m")}<br>rise ${O(vs(q.rise) + " m")}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(vs(q.rise), vs(q.run))} = ${ratH(R.m, "frac")}` }] });
    add("in", `1 in ${n}`, `How far across for every 1 up? ${vs(q.run)} ÷ ${vs(q.rise)} = ${n}. Builders call this a slope of 1 in ${n}.`, { say:`Up ${O(1)} for every ${O(n)} across`, w:[SENT(`1 in ${n}: up 1 for every ${n} across.`)] });
    add("rule", "Is it allowed?", "The Australian Standard for access (AS 1428.1): a ramp longer than 1.9 m can be no steeper than 1 in 14.", { ask:{ q:`This ramp is 1 in ${n}. Is it too steep?`, ok:ok ? "ok" : "no", opts:[["no", "Too steep"], ["ok", "It’s allowed"]], why:ok ? { ok:`Yes: 1 in ${n} ${R.n > 14 ? "is gentler than" : "is exactly"} 1 in 14.`, no:`It takes ${n} m to go up 1 m. 1 in 14 takes only 14 m, so 1 in 14 is ${R.n > 14 ? "steeper" : "the same"}.` } : { no:`Yes: it goes up 1 in only ${n} across. It needs at least 14 across for every 1 up.`, ok:`A bigger number means a gentler slope: 1 in 14 goes 14 across to climb 1. This one goes only ${n}.` } } });
    add("fix", ok ? "How short could it be?" : "How long does it need to be?", `1 in 14: 14 across for every 1 up. The ramp has to go up ${vs(q.rise)} m.`, { dur:2200, ask:{ q:"How far across for a slope of 1 in 14?", ok:"y", opts:shuffle([["y", `14 × ${vs(q.rise)} = ${need} m`], ["n", `14 ÷ ${vs(q.rise)} = ${vs(14 / q.rise, 1)} m`], ["a", `14 + ${vs(q.rise)} = ${d2} m`]]), why:{ y:`Yes: ${vs(q.rise)} lots of 14 is ${need} m.`, n:"That is far too long. For 1 m up it is 14 m, so for less than 1 m up it is less than 14 m.", a:`The run is 14 times the rise, not 14 more.` } }, w:[{ h:`run = 14 × ${vs(q.rise)} = ${need} m`, gate:"fix", ans:true }] });
    add("live", "Move the foot of the ramp", "Drag the foot of the ramp. What does the gradient do as the ramp gets longer?", { side:rampCard, sideKey:"live" });
  }
  function stepsRoof(add, q, R, set){
    const h = vs(q.h), w2 = vs(q.w / 2), mh = ratH(R.m), mt = ratT(R.m), inv = ratH(rat(q.w / 2, q.h));
    add("scene", "A roof from the end", `The walls are ${vs(q.w)} m apart. The ridge is in the middle, ${h} m higher than the tops of the walls.`, { dur:2600, say:"The two sides of the roof lean against each other." });
    add("left", "The left-hand side", `From the top of the wall to the ridge: across to the middle, then up.`, { say:`run ${O(w2 + " m")}<br>rise ${O(h + " m")}`, w:[{ h:`left: ${LV("m")} = ${FR(h, w2)}${R.m.d === q.w / 2 ? "" : ` = ${mh}`}` }] });
    add("right", "The right-hand side", "Keep reading from left to right: start at the ridge.", { ask:{ q:"What is the gradient of the right-hand side?", ok:"n", opts:shuffle([["n", MINUS + mt], ["p", mt], ["i", MINUS + ratT(rat(q.w / 2, q.h))]]), why:{ n:`Yes: ${w2} across and ${h} down. The rise is ${MINUS}${h}.`, p:"From left to right this side goes down, so its rise is negative.", i:`That is run ÷ rise. The gradient is rise ÷ run: ${MINUS}${h} ÷ ${w2}.` } }, w:[{ h:`right: ${LV("m")} = ${FR(MINUS + h, w2)}${R.m.d === q.w / 2 ? "" : ` = ${ratH(rat(-q.h, q.w / 2))}`}`, gate:"right" }] });
    add("same", "Which side is steeper?", `Fold one side over onto the other.`, { dur:2200, ask:{ q:"Which side is steeper?", ok:"s", opts:[["l", "The left"], ["r", "The right"], ["s", "Just as steep"]], why:{ s:`Yes: up ${mt} or down ${mt} for every 1 across. The sign only says which way.`, l:`${MINUS}${mt} is a smaller number than ${mt}, but it is just as steep: it goes down by the same amount.`, r:"Both are the same distance across and the same distance up or down." } }, w:[SENT("The size says how steep. The sign says up or down.", { gate:"same", ans:true })] });
    add("live", "Move the ridge", "Drag the ridge up, down or to one side. Can you make one side twice as steep as the other?", { side:roofCard, sideKey:"live" });
  }
  function stepsMap(add, q, R, set){
    const run = vs(R.run), rise = vs(R.rise), n = r6(R.run / R.rise), hs = shuffle([R.hB, R.hB - 20, R.hB + 20]).sort((a, b) => a - b), wh = { low:"near A", mid:"in the middle", high:"near B" }[q.sh];
    add("map", "A hill on a map", "A contour line joins places that are the same height above sea level. On this map there is a line for every 20 m of height.", { dur:3000, lin:.04, ask:{ q:"How high is B?", ok:String(R.hB), opts:hs.map(v => [String(v), `${v} m`]), why:Object.fromEntries(hs.map(v => [String(v), v === R.hB ? `Yes: A is at ${q.hA} m, and B is ${q.n} lines higher.` : `Start at ${q.hA} m and count up in 20s, one for each line, until you reach B.`])) } });
    add("close", "Where is it steepest?", "Between one line and the next the ground always rises 20 m. How far across does that take?", { ask:{ q:"Going from A to B, where is the hill steepest?", ok:"c", opts:[["c", "where the lines are closest"], ["f", "where the lines are furthest apart"], ["e", "it’s the same all the way"]], why:{ c:`Yes, ${wh}: up 20 m in the shortest distance across.`, f:"There the ground takes a long way to rise 20 m, so it is gentler.", e:"The rise is 20 m every time, but the run between the lines changes." } } });
    add("side", "Turn the hill side on", "Drop each contour down to its height. This is the same hill from the side, with 100 m drawn the same length up and across.", { dur:3200, lin:.04, say:`Close lines on the map: a steep part of the hill.` });
    add("tri", "From A to B", `The map gives the run: ${vs(q.run)} squares of 100 m. The contours give the rise: ${R.hB} ${MINUS} ${q.hA}.`, { say:`run ${O(run + " m")}<br>rise ${O(rise + " m")}`, w:[`run = ${vs(q.run)} × 100 = ${run} m`, `rise = ${R.hB} ${MINUS} ${q.hA} = ${rise} m`] });
    add("name", "The gradient", `Up 1 m for every ${vs(n)} m across. Geography, road signs and builders each have their own way to write it.`, { say:waysT(R.m, {}), w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)} = ${ratH(R.m, "frac")}`, ans:true }] });
    add("live", "Walk along the hill", "Drag A and B along the ground. Where is the steepest 100 m of the hill? How does the map show it?", { side:mapCard, sideKey:"live" });
  }

  /* ---------------- tab 2: halfway ---------------- */
  const meanH = (a, b) => `${FR(`${vs(a)} + ${neg(b)}`, 2)} = ${vs(r6((a + b) / 2))}`;
  function stepsMid(add, q, R, set){
    const run = vs(R.run), rise = vs(R.rise), M = R.M, hr = vs(r6(R.run / 2)), hh = vs(r6(R.h / 2)), P = R.ln, dn = R.rise < 0, way = wayOf(R), L = R.L, N = R.N, sg = (a, b) => `${vs(a)} ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}`;
    plotStep(add, R);
    if(set.pred) add("spot", "Where is halfway?", "Click the place you think is halfway between A and B. You can move it.", { spot:true, side:spotCard, sideKey:"spot" });
    const gs = () => { const g = S.votes.spot; if(!g) return ""; const d = dist(g, M); return d < .01 ? " Your guess was exactly right." : d < 1.01 ? ` Your guess, ${PT(g)}, was very close.` : ` Your guess was ${PT(g)}.`; };
    if(R.lev || R.up){
      const i = R.lev ? 0 : 1, a = L[i], b = N[i], D = R.lev ? R.run : R.h, W1 = Math.abs(Math.abs(b) - Math.abs(a)), W2 = Math.abs(a) + Math.abs(b), o = [...new Set([D, W1 === D || W1 === 0 ? W2 : W1, D === W2 ? r6(D + 1) : W2 === W1 ? D + 1 : W2])].slice(0, 3), c = a * b < 0;
      while(o.length < 3) o.push(r6(Math.max(...o) + 1));
      add("len", "How long is it?", `Count along the ${R.lev ? "x" : "y"}-axis from ${vs(a)} to ${vs(b)}.`, { ask:{ q:`How far is it from ${vs(a)} to ${vs(b)}?`, ok:String(D), opts:o.sort((x, y) => x - y).map(v => [String(v), vs(v)]), why:Object.fromEntries(o.map(v => [String(v), v === D ? `Yes: ${c ? `${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more` : `${vs(b)} ${MINUS} ${neg(a)} = ${vs(D)}`}.` : c ? `${vs(a)} and ${vs(b)} are on opposite sides of zero: ${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more.` : `Both are on the same side of zero. Count from one to the other.`])) }, w:[SENT(`${vs(D)} units long`, { gate:"len" })] });
      add("half", "Half from each end", "", { dur:2000, tipNow:() => `Half of ${vs(D)} is ${vs(D / 2)}. Go ${vs(D / 2)} from either end and you reach the same place.${gs()}`, say:`${O(vs(D / 2))} from each end`, w:[`half of ${vs(D)} = ${vs(D / 2)}`] });
      add(i ? "shy" : "shx", "The mean", `Add the two numbers and halve: halfway between two numbers is their mean. ${R.lev ? `Every point on this interval has ${LV("y")} = ${vs(L[1])}` : `Every point on this interval has ${LV("x")} = ${vs(L[0])}`}, so that number stays.`, { dur:2200, say:`Halfway is the <b>mean</b>.`, w:[{ h:`${LV(R.lev ? "x" : "y")}: ${meanH(a, b)}` }, { h:PN("M", M), ans:true }] });
    } else {
      add("tri", "One triangle", `The same triangle as before: across, then ${way}.`, { dur:1800, say:`run ${O(run)}<br>rise ${O(rise)}`, w:[`run = ${run}`, `rise = ${rise}`] });
      add("half", "Half the run, half the rise", "", { dur:2600, tipNow:() => `From ${P}, go half the way across and half the way ${way}. The same step again lands on ${R.rn}, so that point is halfway.${gs()}`, say:`Two equal steps:<br>${O(hr)} across, ${O(hh)} ${way}`, w:[{ h:`M = (${sg(L[0], r6(R.run / 2))}, ${sg(L[1], r6(R.rise / 2))})` }, { h:`M = ${PT(M)}` }] });
      add("shx", "A quicker way: the x’s", `Look straight ${N[1] > 0 && L[1] > 0 ? "down" : "across"} at the x-axis. Walk in from ${vs(L[0])} and ${vs(N[0])} at the same speed. Where do you meet?`, { dur:2400, say:"Halfway between two numbers is their <b>mean</b>: add them, then halve.", w:[{ h:`${LV("x")}: ${meanH(L[0], N[0])}` }] });
      add("shy", "Then the y’s", `The same on the y-axis: walk in from ${vs(L[1])} and ${vs(N[1])}.`, { dur:2400, say:`The midpoint is the mean of the ${LV("x")}’s and the mean of the ${LV("y")}’s.`, w:[{ h:`${LV("y")}: ${meanH(L[1], N[1])}` }, { h:PN("M", M), ans:true }] });
    }
    if(set.what){ const rt = R.B[0] >= R.A[0], d = rt ? "right" : "left"; add("what", "What if…?", `B moves 4 to the ${d}. A stays where it is.`, { mv:rt ? 4 : -4, ask:{ q:"What happens to the midpoint?", ok:"2", opts:[["4", `It moves 4 to the ${d}`], ["2", `It moves 2 to the ${d}`], ["0", "It stays where it is"]], why:{ 2:"Yes: only one end moved, so halfway moves half as far.", 4:"It would move 4 if both ends moved 4. Only one of them did.", 0:"Then it wouldn’t be halfway any more: it would be closer to A." } } }); }
    add("live", "Explore", "Drag A or B. Keep M in one place: how do A and B have to move?", { side:liveMid, sideKey:"live" });
  }
  function stepsBack(add, q, R, set){
    const A = q.A, M = q.M, B = R.B, dx = r6(M[0] - A[0]), dy = r6(M[1] - A[1]), st = `${vs(Math.abs(dx))} ${dx < 0 ? "left" : "right"}, ${vs(Math.abs(dy))} ${dy < 0 ? "down" : "up"}`, sg = (a, b) => `${vs(a)} ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}`;
    add("plot", "One end and the middle", `M is halfway from A to B. We know A and M, but not B.`, { dur:2600, lin:.04, say:`${coW("A", A)}<br><b class="cG">M</b>: the midpoint of AB` });
    if(set.pred) add("spot", "Where is B?", "Click the place where you think B is. You can move it.", { spot:true, side:spotCard, sideKey:"spot" });
    add("half", "From A to M", "How do you get from A to M? Go across, then up or down.", { dur:1800, say:`${O(st)}`, w:[SENT(`From A to M: ${st}`)] });
    add("again", "The same step again", "", { dur:2200, tipNow:() => { const g = S.votes.spot, d = g ? dist(g, B) : 0; return `M is halfway, so the second half is the same as the first.${g ? d < .01 ? " Your guess was exactly right." : ` Your guess was ${PT(g)}.` : ""}`; }, say:`Do it once more, from M.`, w:[{ h:`B = (${sg(M[0], dx)}, ${sg(M[1], dy)})` }, { h:PN("B", B), ans:true }] });
    add("shx", "Check with the mean", `The mean of A’s and B’s numbers has to give M.`, { dur:2000, both:true, say:"The mean of the two ends is M ✓", w:[{ h:`${LV("x")}: ${meanH(A[0], B[0])} ✓` }, { h:`${LV("y")}: ${meanH(A[1], B[1])} ✓` }] });
    add("live", "Explore", "M stays still. Drag A: what does B do?", { side:liveBack, sideKey:"live" });
  }

  /* ---------------- tab 3: how far? ---------------- */
  function stepsDist(add, q, R, set){
    const c = !!q.at, U = c ? "blocks" : "units", w = vs(R.w), h = vs(R.h), sum = r6(R.w + R.h), mx = Math.max(R.w, R.h), d = Math.sqrt(R.d2), wh = whole(R.d2), way = wayOf(R), P = R.ln;
    if(c) add("plot", "A map of the streets", `${cap(q.at[1])} is ${w} blocks east and ${h} blocks ${R.B[1] > R.A[1] ? "north" : "south"} of ${q.at[0]}.`, { dur:2600, lin:.04, say:`Walk along the streets, or fly straight there?` }); else plotStep(add, R);
    if(R.lev || R.up){
      const i = R.lev ? 0 : 1, a = R.L[i], b = R.N[i];
      add("dist", "Count along", `The interval is ${R.lev ? "level" : "upright"}, so there is no triangle to make. Count from ${vs(a)} to ${vs(b)}.`, { dur:1800, say:`${cap(spanW(a, b))}`, w:[{ h:`${vs(b)} ${MINUS} ${neg(a)} = ${vs(d)} ${U}`, ans:true }] });
      add("live", "Explore", "Drag B. When do you need a triangle, and when can you just count?", { side:liveDist, sideKey:"live" }); return;
    }
    if(set.pred) add("pred", c ? "How far does a drone fly?" : "How far, roughly?", c ? "A drone flies in a straight line. Decide before we work it out." : "Go in a straight line from A to B. Decide before we work it out.", { ask:{ q:c ? "How far does the drone fly?" : "How far is it from A to B?", hold:true, ok:"mid", opts:[["max", `${vs(mx)} ${U}`], ["mid", `more than ${vs(mx)}, less than ${vs(sum)}`], ["sum", `${vs(sum)} ${U}`]] } });
    const vd = () => { const v = S.votes.pred; return !v ? "" : v === "mid" ? " Yes: longer than either side, shorter than both together." : v === "sum" ? ` ${w} + ${h} = ${vs(sum)} is the way round two sides. The straight line is shorter.` : ` ${vs(mx)} is only as far as you go ${R.w >= R.h ? "across" : way}. You also go ${R.w >= R.h ? way : "across"} ${vs(Math.min(R.w, R.h))}, so it must be longer.`; };
    if(c) add("tri", "Along the streets", "", { dur:4200, lin:.04, tipNow:() => `Any way along the streets, without going back, is ${w} + ${h} = ${vs(sum)} blocks. Zigzagging doesn’t save anything.${vd()}`, say:`Both walks: ${O(vs(sum) + " blocks")}`, w:[SENT(`Walking: ${w} + ${h} = ${vs(sum)} blocks`)] });
    else add("tri", "One triangle", "", { dur:2200, tipNow:() => `Across, then ${way}. The interval is the longest side of the triangle.${vd()}`, say:() => G.wide ? `Across ${O(w)}: ${spanW(R.L[0], R.N[0])}.<br>${cap(way)} ${O(h)}: ${spanW(R.L[1], R.N[1])}.` : `across ${O(w)}, ${way} ${O(h)}`, w:[SENT(`Across ${w}, ${way} ${h}`)] });
    if(set.sq) add("sq", "Squares on the sides", "Build a square on each side. The two smaller squares together are as big as the largest one.", { dur:3000, say:`${O(vs(R.w * R.w))} + ${O(vs(R.h * R.h))} = ${GR(vs(R.d2))}`, w:[] });
    add("dist", "Pythagoras’ theorem", set.sq ? `The largest square has an area of ${vs(R.d2)}, so its side is the square root of ${vs(R.d2)}.` : "The square of the longest side is the sum of the squares of the other two.", { dur:1400, say:`${c ? "The drone flies" : "AB is"}<br>${GR(wh ? vs(d) : "about " + vs(d, 1))} ${U}`, w:[{ h:`${SQ(LV("d"))} = ${SQ(w)} + ${SQ(h)}` }, { h:`${SQ(LV("d"))} = ${vs(R.w * R.w)} + ${vs(R.h * R.h)} = ${vs(R.d2)}` }, { h:`${LV("d")} = ${wh ? `${RAD(vs(R.d2))} = ${vs(d)}` : dH(R.d2)}`, ans:true }] });
    add("swing", "Check it flat", `Swing the interval round ${c ? "its left-hand end" : P} until it is level. Now it can be measured along the grid.`, { dur:3400, say:wh ? `${GR(vs(d) + " " + U)} ✓` : `Between ${Math.floor(d)} and ${Math.ceil(d)}: ${GR("about " + vs(d, 1))} ✓`, w:c ? [SENT(`The drone saves ${wh ? vs(sum - d) : "about " + vs(sum - d, 1)} blocks.`)] : [] });
    if(set.what && !c){
      if(R.w !== R.h) add("what", "What if…?", `Swap them: go ${h} across and ${w} ${way}.`, { ask:{ q:"How far is it now?", ok:"s", opts:[["f", "further"], ["s", "the same distance"], ["l", "not as far"]], why:{ s:`Yes: the same two squares, ${vs(R.h * R.h)} + ${vs(R.w * R.w)}. The distance is the same, but the interval is ${R.h > R.w ? "less steep" : "steeper"}.`, f:`${SQ(h)} + ${SQ(w)} is still ${vs(R.d2)}.`, l:`${SQ(h)} + ${SQ(w)} is still ${vs(R.d2)}.` } } });
    }
    add("live", "Explore", c ? "Drag the two places. When does flying save the most?" : "Drag B. Can you find other points exactly as far from A?", { side:liveDist, sideKey:"live" });
  }
  function stepsWhich(add, q, R, set){
    const s = p => `${SQ(vs(Math.abs(p[0])))} + ${SQ(vs(Math.abs(p[1])))} = ${vs(p[0] ** 2 + p[1] ** 2)}`, cw = p => Math.abs(p[0]) + Math.abs(p[1]), nm = { P:"P", Q:"Q", s:"the same" };
    const vd = () => { const v = S.votes.pred; if(!v) return ""; if(v === R.ok) return " You were right."; return v === "s" ? " They aren’t quite the same." : cw(q[v]) < cw(q[v === "P" ? "Q" : "P"]) ? ` You said ${v}. It is fewer steps across and up, but that is the long way round.` : ` You said ${v}.`; };
    add("plot", "Two points and zero", "Which one is closer to the origin, O, in a straight line?", { dur:2600, lin:.04, say:`P${PT(q.P)}<br>Q${PT(q.Q)}` });
    if(set.pred) add("pred", "Which is closer?", "Decide before we work it out.", { ask:{ q:"Which point is closer to O?", hold:true, ok:R.ok, opts:[["P", "P"], ["Q", "Q"], ["s", "They are the same distance away"]] } });
    add("tri", "A triangle each", "The straight line to each point is the longest side of a right-angled triangle.", { dur:2000, say:`P: ${O(vs(Math.abs(q.P[0])))} across, ${O(vs(Math.abs(q.P[1])))} ${q.P[1] < 0 ? "down" : "up"}<br>Q: ${O(vs(Math.abs(q.Q[0])))} across, ${O(vs(Math.abs(q.Q[1])))} ${q.Q[1] < 0 ? "down" : "up"}` });
    add("dist", "Compare the squares", "The larger the square, the longer its side. So there is no need for the square roots.", { dur:1200, say:R.ok === "s" ? `Both squares are ${GR(vs(R.p))}.` : `${GR(vs(Math.min(R.p, R.r)))} is less than ${vs(Math.max(R.p, R.r))}.`, w:[{ h:`OP: ${s(q.P)}` }, { h:`OQ: ${s(q.Q)}` }, SENT(R.ok === "s" ? "The same distance from O." : `${R.ok} is closer to O.`, { ans:true })] });
    add("circ", "Check with a circle", "", { dur:2800, tipNow:() => `Every point on this circle is as far from O as P is. ${R.ok === "s" ? "Q is on it too." : R.ok === "P" ? "Q is outside it." : "Q is inside it."}${vd()}`, say:R.ok === "s" ? "Q is on the same circle ✓" : R.ok === "P" ? "Q is outside, so P is closer ✓" : "Q is inside, so Q is closer ✓" });
    add("live", "Explore", "Drag P or Q. Can you put them in different places, the same distance from O?", { side:whichCard, sideKey:"live" });
  }

  /* ---------------- tab 4: with formulas ---------------- */
  const X1 = `${LV("x")}<sub>1</sub>`, X2 = `${LV("x")}<sub>2</sub>`, Y1 = `${LV("y")}<sub>1</sub>`, Y2 = `${LV("y")}<sub>2</sub>`, C1 = x => `<span class="cStart">${x}</span>`, C2 = x => `<span class="cT">${x}</span>`;
  const FORM = { m:FR(`${C2(Y2)} ${MINUS} ${C1(Y1)}`, `${C2(X2)} ${MINUS} ${C1(X1)}`), M:`<span class="nw">(${FR(`${C1(X1)} + ${C2(X2)}`, 2)}, ${FR(`${C1(Y1)} + ${C2(Y2)}`, 2)})</span>`, d:RAD(`(${C2(X2)} ${MINUS} ${C1(X1)})<sup>2</sup> + (${C2(Y2)} ${MINUS} ${C1(Y1)})<sup>2</sup>`) };
  function stepsForm(add, q, R, set){
    const A = q.A, B = q.B, K = q.kind === "all" ? ["m", "M", "d"] : [q.kind], run = r6(B[0] - A[0]), rise = r6(B[1] - A[1]), has = x => K.includes(x), a1 = C1(vs(A[0])), n1 = C1(neg(A[0])), b1 = C1(vs(A[1])), nb1 = C1(neg(A[1])), a2 = C2(vs(B[0])), b2 = C2(vs(B[1])), m = rat(rise, run), d = Math.sqrt(R.d2), wh = whole(R.d2);
    plotStep(add, R);
    add("name", "Name the numbers", "The small number is only a label: x₁ belongs to the first point and x₂ to the second. It isn’t a power.", { dur:1600, say:`${C1("A")} is (${C1(X1)}, ${C1(Y1)})<br>${C2("B")} is (${C2(X2)}, ${C2(Y2)})`, w:[{ h:`(${C1(X1)}, ${C1(Y1)}) = (${a1}, ${b1})` }, { h:`(${C2(X2)}, ${C2(Y2)}) = (${a2}, ${b2})` }] });
    if(K.length === 1) add("choose", "Which formula?", "Think about the triangle. What does each formula do with the numbers?", { ask:{ q:{ m:"Which one gives the <b>gradient</b>?", M:"Which one gives the <b>midpoint</b>?", d:"Which one gives the <b>distance</b>?" }[K[0]], ok:K[0], opts:[["m", FORM.m], ["M", FORM.M], ["d", FORM.d]], why:{ m:K[0] === "m" ? "Yes: up divided by across, rise ÷ run." : "This divides the rise by the run: how steep.", M:K[0] === "M" ? `Yes: add and halve, the mean of the ${LV("x")}’s and the mean of the ${LV("y")}’s.` : "This adds and halves: the middle.", d:K[0] === "d" ? "Yes: square the two sides, add, then take the square root." : "This squares and adds: Pythagoras’ theorem, for how far." } } });
    if(has("m") || has("d")){
      const s1 = r6(A[0] + B[0]), D = Math.abs(run), op = [["d", `${X2} ${MINUS} ${X1}`], ["s", `${X1} + ${X2}`], ["x", X2]];
      add("sides", "The sides of the triangle", "How far from one number to the other? End take away start.", { dur:2000, ask:{ q:`How do we get the run from ${X1} and ${X2}?`, ok:"d", opts:op, why:{ d:`Yes: ${a2} ${MINUS} ${n1} = ${vs(run)}${run < 0 ? ". The minus sign says B is to the left of A" : A[0] < 0 && B[0] > 0 ? `. Taking away ${vs(A[0])} adds the ${vs(-A[0])} on the other side of zero` : ""}.`, s:`${a1} + ${neg(B[0])} = ${vs(s1)}. Count along the axis from ${vs(A[0])} to ${vs(B[0])}: it is ${vs(D)}.`, x:`${X2} is how far B is from zero, not from A.` } }, w:[{ h:`run = ${C2(X2)} ${MINUS} ${C1(X1)} = ${a2} ${MINUS} ${n1} = ${vs(run)}`, gate:"sides" }, { h:`rise = ${C2(Y2)} ${MINUS} ${C1(Y1)} = ${b2} ${MINUS} ${nb1} = ${vs(rise)}`, gate:"sides" }] });
    }
    const red = m.d === Math.abs(run) && run > 0 ? "" : ` = ${ratH(m)}`;
    if(has("m")) add("grad", "Gradient: rise ÷ run", run === 0 ? "The run is 0, and we can’t divide by 0." : "Put the two sides into rise ÷ run.", { dur:1200, say:`${LV("m")} = ${FORM.m}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FORM.m}`, until:K.length > 1 ? "mid" : null }, run === 0 ? SENT("The gradient is undefined.", { ans:true }) : { h:`${LV("m")} = ${FR(`${b2} ${MINUS} ${nb1}`, `${a2} ${MINUS} ${n1}`)} = ${FR(vs(rise), vs(run))}${red}`, ans:true }] });
    if(has("M")) add("mid", "Midpoint: the two means", "The sides were how far between, so we took away. The midpoint is a place in the middle.", { dur:2200, ask:{ q:`Halfway between ${X1} and ${X2}: what do we do?`, ok:"a", opts:[["a", "add them, then halve"], ["t", "take away, then halve"]], why:{ a:`Yes, the mean: <span class="nw">(${a1} + ${neg(B[0])}) ÷ 2</span> = ${vs(R.M[0])}.`, t:`<span class="nw">(${a2} ${MINUS} ${n1}) ÷ 2</span> = ${vs(run / 2)} is half the run: how far to go from A, not where you end up.` } }, w:[{ h:`M = ${FORM.M}`, gate:"mid", until:K.length > 1 ? "dist" : null }, { h:`M = <span class="nw">(${FR(`${a1} + ${C2(neg(B[0]))}`, 2)}, ${FR(`${b1} + ${C2(neg(B[1]))}`, 2)})</span> = ${PT(R.M)}`, gate:"mid", ans:true }] });
    if(has("d")) add("dist", "Distance: Pythagoras", "The two sides, squared and added. The distance is the square root.", { dur:1400, say:`${LV("d")} = ${FORM.d}`, w:[{ h:`${LV("d")} = ${FORM.d}` }, { h:`${LV("d")} = ${RAD(`${SQ(neg(run))} + ${SQ(neg(rise))}`)} = ${wh ? `${RAD(vs(R.d2))} = ${vs(d)}` : dH(R.d2)}`, ans:true }] });
    if(set.what) add("swap", "Which point is number 1?", "Now call B the first point and A the second.", { dur:1800, ask:{ q:`What changes in the answer${K.length > 1 ? "s" : ""}?`, ok:"n", opts:K[0] === "M" && K.length === 1 ? [["n", "Nothing"], ["s", "Both numbers change sign"], ["w", "The two numbers swap"]] : [["n", "Nothing"], ["s", K.includes("m") ? "The gradient changes sign" : "The distance is negative"], ["w", K.length > 1 ? "Everything changes" : "It’s a different number"]], why:(() => {
        const y = has("m") && run !== 0 ? `${FR(vs(-rise), vs(-run))} is still ${ratT(m)}: both sides changed sign.` : has("d") ? "Both differences change sign, but their squares don’t." : "Adding in the other order gives the same total."; return { n:"Yes. " + y, s:y, w:y }; })() } });
    add("live", "Explore", "Drag A and B, on any side of each other. The formulas always follow the triangle.", { side:liveForm, sideKey:"live" });
  }

  /* =====================================================================
     TWO POINTS ON THE PLANE (every tab)
     ===================================================================== */
  const CA = COL.start, CB = COL.tealD, CM = COL.ans, SUB = ["", "₁", "₂"];
  const LIVE = ["live", "any"];
  function liveOn(){ return !!(S.q && atRest() && LIVE.includes(curId()) && ST[S.step].side); }
  const inPlane = q => twoP(q) || q.kind === "back" || q.kind === "city" || q.kind === "which" || q.kind === "flat" || q.kind === "sort";
  const roamW = P => { const q1 = S.set.quad === "first" && P.every(p => p[0] >= 0 && p[1] >= 0); return q1 ? { x0:-1.5, x1:12.5, y0:-1.5, y1:9.5 } : { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 }; };
  const cornerOf = I => [I.N[0], I.L[1]];
  /* the squares on the three sides, all outside the triangle */
  function squaresOf(I){
    const { L, N, run, h } = I, C = cornerOf(I), s = I.rise >= 0 ? 1 : -1, n = [-h, s * run];
    return { run:[L, C, [C[0], C[1] - s * run], [L[0], L[1] - s * run]], rise:[C, N, [N[0] + h, N[1]], [C[0] + h, C[1]]], hyp:[L, N, [N[0] + n[0], N[1] + n[1]], [L[0] + n[0], L[1] + n[1]]] };
  }
  const flatEnd = I => [I.L[0] + I.d, I.L[1]], turnEnd = I => [I.L[0] + I.h, I.L[1] + (I.rise >= 0 ? 1 : -1) * I.run], moreEnd = I => [I.N[0] + 2, I.N[1] + (I.rise >= 0 ? 2 : -2)], moved = (q, R, k) => { const st = ST.find(s => s.mv); return st ? [R.B[0] + st.mv, R.B[1]] : R.B; };
  function winInt(k){
    const q = S.q, R = S.R, id = idAt(k), z = q.at ? { zero:false, pad:1.15 } : { side:[txW(q.tab === 4 && id !== "plot" ? "A(~x~₁, ~y~₁)" : PN("A", R.A), G.u * 1.02) + G.u * .75, boxAt(k).w] }, base = [R.A, R.B];
    if(id === "live") return q.at ? winOf(base.concat([[R.A[0] + 9, R.L[1] + 6]]), z) : zoomNow();
    if(q.tab === 1) return winOf(IDX.what != null ? base.concat([moreEnd(R)]) : base, z);
    if(q.tab === 2) return winOf(IDX.what != null ? base.concat([moved(q, R)]) : base, z);
    if(id === "sq" || id === "dist" && IDX.sq != null){ const Q = squaresOf(R); return winOf([].concat(Q.run, Q.rise, Q.hyp), { zero:false, pad:.8 }); }
    if(id === "swing") return winOf(base.concat([flatEnd(R), [R.L[0] - 1.6, R.L[1]]]), z); if(id === "what") return winOf(base.concat([turnEnd(R)]), z);
    return winOf(q.tab === 4 ? base.concat([[R.B[0] + (R.B[0] >= R.A[0] ? 1.2 : -1.2), R.M[1]]]) : base, z);
  }
  /* the plane of an Explore step: room to drag in. A circle that needs more room gets it: the plane glides out to hold it, and back */
  const roomFor = P => { const b = winOf(P, {}); return Math.max(b.x1 - b.x0, b.y1 - b.y0) > 24 ? { x0:b.x0 * 1.12 - .5, x1:b.x1 * 1.12 + .5, y0:b.y0 * 1.12 - .5, y1:b.y1 * 1.12 + .5 } : uni(b, roamW(P)); };
  function zoomNow(){ const L = S.live, R = S.R; return L && L.w1 ? mixW(L.w0, L.w1, L.zf) : roomFor([R.A, R.B]); }
  function zoomTo(){
    const L = needLive(), I = liveI(), c = S.q.tab === 2 ? I.M : I.A, r = (S.q.tab === 2 ? I.d / 2 : I.d) + .5, D = uni(roomFor([S.R.A, S.R.B]), winOf([I.A, I.B], { zero:false, pad:1 })), T = L.circ ? uni(D, { x0:c[0] - r, x1:c[0] + r, y0:c[1] - r, y1:c[1] + r }) : D, N = zoomNow();
    if(Math.abs(T.x0 - N.x0) + Math.abs(T.x1 - N.x1) + Math.abs(T.y0 - N.y0) + Math.abs(T.y1 - N.y1) < .05) return; L.w0 = N; L.w1 = T; L.zf = 0; goLive({ zf:1 }, 700);
  }
  const winFor = k => { const q = S.q; return q.kind === "two" ? winTwo(k) : q.kind === "flat" ? winFlat(k) : q.kind === "sort" ? winSort(k) : q.kind === "which" ? winWhich(k) : q.kind === "ramp" ? winRamp(k) : q.kind === "roof" ? winRoof(k) : winInt(k); };
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1), e = ST[k].lin ? ease(seg(G.e, 0, .12)) : G.e; if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, e); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  /* the plane at rest on this step, for a hand on the board */
  function planeAt(k){ const e = G.e; G.e = 1; const F = planeNow(k); G.e = e; return F; }

  /* which side of each end its name goes: away from the interval, and from the triangle under it */
  function offs(F, I){ const a = F.P(I.L), b = F.P(I.N), c = F.P(cornerOf(I)), f = (p, q) => { const v = unit2(p, q), w = dist(p, c) < 2 ? v : unit2(p, c); return [-(v[0] + w[0]), -(v[1] + w[1])]; }, l = f(a, b), n = f(b, a); return I.ln === "A" ? { A:l, B:n } : { A:n, B:l }; }
  function endsS(sp, F, I, o){
    o = o || {}; const z = offs(F, I), lab = o.lab || PN;
    ptS(sp, "A", F, I.A, { h:lab("A", I.A), c:CA, off:o.oA || z.A, o:o.a, lo:o.la, gap:o.gap }); ptS(sp, "B", F, I.B, { h:lab("B", I.B), c:CB, off:o.oB || z.B, o:o.b, lo:o.lb, gap:o.gap });
  }
  /* plot the points one after the other: along the x-axis first, then up or down; then join them */
  function plotS(sp, F, P, e, o){
    const { ax, ay } = axAt(F), n = P.length, w = .74 / n;
    P.forEach((p, i) => {
      const t = .03 + i * w, a = seg(e, t, t + w * .42), b = seg(e, t + w * .42, t + w * .8), Q = F.P(p.p), X = lerp(ax, Q[0], a), Y = lerp(ay, Q[1], b), fade = e >= 1 ? .45 : 1;
      if(a > 0){ sp.push(plS(p.k + "g", b > 0 ? [[ax, ay], [X, ay], [X, Y]] : [[ax, ay], [X, ay]], p.c, { sw:Math.max(2.4, G.u * .15), dash:"4 5", o:fade, z:1, soft:true, fi:[0, .01] })); if(b < 1) sp.push(Object.assign(dotS(p.k + "w", [X, Y], p.c, G.u * .26, { z:4 }), { fi:[0, .01] })); }
      if(b >= 1) ptS(sp, p.k, F, p.p, { h:p.h, c:p.c, off:p.off, o:1, lo:seg(e, t + w * .8, t + w * .98) });
    });
    const j = seg(e, .8, .98); if(j > 0 && o.join) sp.push(Object.assign(plS("AB", [F.P(o.join[0]), F.P(lerp2(o.join[0], o.join[1], j))], COL.line, { sw:Math.max(3.6, G.u * .24), z:2 }), { fi:[0, .01] }));
  }
  /* 1 across at a time, all along the interval */
  function cutS(sp, F, I, t, op){ const n = Math.floor(I.run + 1e-9), m = I.m.v, L = I.L; for(let i = 0; i < n; i++){ const o = seg(t, i / (n + 3), (i + 3) / (n + 3)); if(o > 0) sp.push(Object.assign(plS("cut" + i, [F.P([L[0] + i, L[1] + m * i]), F.P([L[0] + i + 1, L[1] + m * i]), F.P([L[0] + i + 1, L[1] + m * (i + 1)])], COL.step, { sw:Math.max(2, G.u * .13), o:o * op, z:2, soft:true }), { fi:[0, .01] })); } }
  /* where a dotted line from P to an axis stops: before the number there, when it comes from the number's side */
  function shortOf(F, P, i, v){ const { ax, ay, fs } = axAt(F), u = G.u; return i ? [P[0] < ax ? Math.max(P[0], ax - txW(vs(v), fs) - u * .7) : ax, P[1]] : [P[0], P[1] > ay ? Math.min(P[1], ay + fs * 1.45) : ay]; }
  /* the two ends seen on one axis: walk in from both at the same speed, and meet at the mean; then across to M */
  function meetS(sp, F, I, i, t, o){
    o = o || {}; const { ax, ay } = axAt(F), u = G.u, V = v => i ? [ax, F.Y(v)] : [F.X(v), ay], E = (P, v) => o.let ? shortOf(F, P, i, v) : V(v), a = I.A[i], b = I.B[i], m = I.M[i], K = i ? "y" : "x", PA = F.P(I.A), PB = F.P(I.B), d = seg(t, 0, .22), w = ease(seg(t, .25, .72)), z = seg(t, .74, .96), fx = { fi:[0, .01] }, dots = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true, ...fx }, half = vs(Math.abs(r6(m - a))), aw = (v, w) => (w < v ? 1 : -1) * (i ? -1 : 1);
    if(a !== b){
      sp.push(plS(K + "da", [PA, lerp2(PA, E(PA, a), d)], CA, dots), plS(K + "db", [PB, lerp2(PB, E(PB, b), d)], CB, dots));
      if(w > 0){ const A = V(a), B = V(b), Ma = lerp2(A, V(m), w), Mb = lerp2(B, V(m), w), sw = Math.max(4, u * .28); sp.push(plS(K + "sa", [A, Ma], COL.step, { sw, z:2, ...fx, soft:true }), plS(K + "sb", [B, Mb], "#fb923c", { sw, z:2, ...fx, soft:true })); if(w < 1) sp.push(dotS(K + "wa", Ma, CA, u * .3, { z:4, ...fx }), dotS(K + "wb", Mb, CB, u * .3, { z:4, ...fx }));
        if(!o.plain && w >= 1){ const f = u * .86, tx = (key, p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, wd = txW(half, f) / 2 + u * .5; sp.push(txS(key, i ? x + wd : x, i ? y + f * .34 : y - u * .5, half, { fs:f, c:COL.step, pri:4, alts:[{ x:i ? x + wd : x + (q[0] - p[0]) * .24, y:i ? y + (q[1] - p[1]) * .24 + f * .34 : y - u * .5, pen:2 }, { x:i ? x + wd : x - (q[0] - p[0]) * .24, y:i ? y - (q[1] - p[1]) * .24 + f * .34 : y - u * .5, pen:2 }, { x:i ? x + wd : x, y:i ? y - f : y - u * 1.5, pen:3 }, { x:i ? x - wd - u * 1.2 : x, y:i ? y + f * .34 : y + u * 2.5, pen:5 }, { x:i ? x + wd + u * 1.9 : x, y:i ? y + f * .34 : y - u * 2.4, pen:8 }, { x:i ? x + wd + u * 1.9 : x, y:i ? y + f * 1.1 : y + u * 3.5, pen:11 }], z:3, o:z, ...fx })); }; tx(K + "ha", A, V(m)); tx(K + "hb", B, V(m)); } }
      if(d >= 1){ const s = { s:{ ...fx } }; chipS(sp, K + "ca", F, i, a, o.let ? `~${K}~${SUB[1]}` : vs(a), CA, { opp:o.let, away:aw(a, b), ...s }); chipS(sp, K + "cb", F, i, b, o.let ? `~${K}~${SUB[2]}` : vs(b), CB, { opp:o.let, away:aw(b, a), ...s }); }
    }
    if(z > 0 || a === b){ const Mx = V(m), PM = F.P(I.M); if(a !== b){ sp.push(dotS(K + "m", Mx, CM, u * .3, { z:4, o:z, ...fx }), plS(K + "dm", [Mx, lerp2(Mx, PM, z)], CM, dots)); } chipS(sp, K + "cm", F, i, m, vs(m), CM, { s:{ o:a === b ? 1 : z, ...fx } }); }
  }

  /* ---------------- streets from above ---------------- */
  function streetsS(sp, F){
    let h = `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(G.u * .5)}" fill="#fff"/>`; const s = F.s, g = s * .13;
    for(let i = Math.floor(F.x0); i < F.x1; i++) for(let j = Math.floor(F.y0); j < F.y1; j++){
      const x0 = Math.max(F.x, F.X(i) + g), x1 = Math.min(F.R, F.X(i + 1) - g), y0 = Math.max(F.y, F.Y(j + 1) + g), y1 = Math.min(F.B, F.Y(j) - g); if(x1 - x0 < 2 || y1 - y0 < 2) continue;
      const z = Math.abs((i * 37 + j * 91 + i * j * 13) % 11), c = z === 3 ? "#cdeccf" : z === 7 ? "#d8f0da" : z % 2 ? "#e6ebf2" : "#edf1f6"; h += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" rx="${f1(s * .08)}" fill="${c}"/>`;
      if((z === 3 || z === 7) && x1 - x0 > s * .6 && y1 - y0 > s * .6) h += [[.3, .32], [.66, .42], [.42, .72]].map(([a, b]) => `<circle cx="${f1(lerp(x0, x1, a))}" cy="${f1(lerp(y0, y1, b))}" r="${f1(s * .085)}" fill="#86c98b"/>`).join("");
    }
    const nx = S.R.rise < 0 ? F.R - G.u * 1.4 : F.x + G.u * 1.4, ny = F.y + G.u * 2.4, z = G.u;
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(G.u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/><g><circle cx="${f1(nx)}" cy="${f1(ny - z * .55)}" r="${f1(z * 1.05)}" fill="#fff" opacity=".9"/><path d="M${f1(nx)} ${f1(ny - z * 1.05)}l${f1(z * .3)} ${f1(z * .95)}l${f1(-z * .3)} ${f1(-z * .24)}l${f1(-z * .3)} ${f1(z * .24)}z" fill="#334155"/><text x="${f1(nx)}" y="${f1(ny - z * 1.12)}" font-size="${f1(z * .62)}" text-anchor="middle" class="ui" fill="#334155">N</text></g>`;
    sp.push(rawS("streets", h, { z:0 }));
  }
  /* a way along the streets, one block at a time, turning as often as it can */
  function zigOf(I){ const C = [[...I.L]], s = I.rise >= 0 ? 1 : -1; let x = 0, y = 0; while(x < I.w || y < I.h){ if(x < I.w && (y >= I.h || (x + 1) / I.w <= (y + 1) / I.h + 1e-9)) x++; else y++; C.push([I.L[0] + x, I.L[1] + s * y]); } return C; }
  const partLine = (P, t) => { const D = P.slice(1).map((p, i) => dist(P[i], p)), T = D.reduce((a, b) => a + b, 0) * t; let s = 0; const out = [P[0]]; for(let i = 0; i < D.length; i++){ if(s + D[i] >= T){ out.push(lerp2(P[i], P[i + 1], D[i] ? (T - s) / D[i] : 0)); return out; } out.push(P[i + 1]); s += D[i]; } return out; };

  /* ---------------- the scene ---------------- */
  function sceneInt(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), city = !!q.at, live = id === "live", v = S.votes[id], form = q.tab === 4, I = live ? liveI() : R, t1 = q.tab === 1, t2 = q.tab === 2, t3 = q.tab === 3, lw = Math.max(3.6, u * .24), w = vs(I.w), h = vs(I.h), Pl = p => F.P(p);
    if(city) streetsS(sp, F); else planeS(sp, F);
    const nice = n => cap(q.at[n].replace(/^the /, "")), z = offs(F, I);
    if(id === "card"){ if(G.card){ sp.push(plS("AB", [Pl(R.A), Pl(R.B)], COL.line, { sw:lw, z:2, dash:city ? "10 7" : null })); endsS(sp, F, R, city ? { lab:n => nice(n === "A" ? 0 : 1) } : {}); } return sp; }
    if(id === "plot"){
      if(city){ const a = seg(e, .1, .2), b = seg(e, .4, .5); endsS(sp, F, I, { lab:n => nice(n === "A" ? 0 : 1), a, la:seg(e, .15, .3), b, lb:seg(e, .45, .6) }); return sp; }
      plotS(sp, F, [{ k:"A", p:R.A, c:CA, h:PN("A", R.A), off:z.A }, { k:"B", p:R.B, c:CB, h:PN("B", R.B), off:z.B }], e, { join:[R.A, R.B] }); return sp;
    }
    /* the names of the two ends: their numbers, or (x₁, y₁) and (x₂, y₂) */
    const flip = form && IDX.swap != null && k >= IDX.swap && !live, letters = form && !live && atS(k, "name"), nm = (n, p) => city ? nice(n === "A" ? 0 : 1) : letters ? (x => `${n}(~x~${SUB[x]}, ~y~${SUB[x]})`)((n === "A") !== flip ? 1 : 2) : PN(n, p);
    const T = o => triS(sp, "T", F, form ? I.A : I.L, form ? I.B : I.N, Object.assign({ ax:t1 || t2 ? `run ${vs(I.run)}` : w, ay:t1 || t2 ? `rise ${vs(I.rise)}` : h }, form ? (live ? { ax:vs(r6(I.B[0] - I.A[0])), ay:vs(r6(I.B[1] - I.A[1])) } : flip ? { ax:"[t]~x~₂[/] − [b]~x~₁", ay:"[t]~y~₂[/] − [b]~y~₁" } : { ax:"[t]~x~₂[/] − [b]~x~₁", ay:"[t]~y~₂[/] − [b]~y~₁" }) : {}, o || {}));
    const quiet = { ax:null, ay:null, o:.42, mark:false };
    let ab = COL.line, dash = null;

    if(t1){
      /* read it from left to right: an arrow beside the interval */
      if(id === "dir"){ const a = Pl(I.L), b = Pl(I.N), d = unit2(a, b), g = midOff(F, I), t = ease(seg(e, .15, .95)), s0 = [a[0] + g[0] * u * 1.1 + d[0] * u, a[1] + g[1] * u * 1.1 + d[1] * u], s1 = [b[0] + g[0] * u * 1.1 - d[0] * u * .6, b[1] + g[1] * u * 1.1 - d[1] * u * .6]; if(t > 0) sp.push(Object.assign(linS("read", s0, lerp2(s0, s1, t), COL.teal, { sw:Math.max(3, u * .2), z:3 }), { fi:[0, .01] })); }
      if(id === "pred" || id === "name" && IDX.pred != null){ const m = I.rise < 0 ? -1 : 1, E = rayEnd(F, I.L, m, 1); sp.push(plS("yard", [Pl(I.L), Pl(E)], COL.muted, { dash:"9 7", sw:Math.max(2.4, u * .16), z:1, soft:true, o:id === "pred" ? 1 : .7 })); }
      if(id === "tri") T({ t:e }); if(id === "name") T(); if(id === "one"){ T(quiet); cutS(sp, F, I, e, 1); triS(sp, "one", F, I.L, [I.L[0] + 1, I.L[1] + I.m.v], { ax:"1", ay:ratT(absR(I.m)), mark:false, o:seg(e, .6, .9), pri:8, sw:Math.max(3, u * .2) }); }
      if(id === "any"){
        const L = needLive(), [x1, x2] = L.tri, y = x => r6(I.L[1] + I.m.v * (x - I.L[0])), a = [Math.min(x1, x2), y(Math.min(x1, x2))], b = [Math.max(x1, x2), y(Math.max(x1, x2))], E0 = rayEnd(F, I.L, I.m.v, -1), E1 = rayEnd(F, I.L, I.m.v, 1);
        sp.push(plS("ext", [Pl(E0), Pl(E1)], COL.soft, { sw:lw * .6, dash:"8 7", z:1, soft:true })); T(Object.assign({}, quiet, { o:.3 })); triS(sp, "P", F, a, b, { ax:decS(r6(b[0] - a[0])), ay:decS(r6(b[1] - a[1])), c:COL.times, pri:8 }); sp.push(hdlS("h1", Pl([x1, y(x1)]), COL.times, clamp(u * .55, 9, 15)), hdlS("h2", Pl([x2, y(x2)]), COL.times, clamp(u * .55, 9, 15)));
      }
      if(id === "what"){ const N2 = moreEnd(I), a = ratT({ n:0, d:1, v:0 }), t = seg(e, .1, .75), y2 = I.N[1] + I.m.v * 2; T(Object.assign({}, quiet, { o:.5 })); sp.push(plS("ext", [Pl(I.N), Pl([N2[0], y2])], COL.soft, { sw:lw * .7, dash:"8 6", z:2, soft:true })); triS(sp, "M2", F, I.N, N2, { ax:"2", ay:"2", c:COL.times, t }); if(t >= 1){ sp.push(Object.assign(dotS("N2", Pl(N2), COL.times, u * .34, { z:4 }), { fi:[.6, .7] }), Object.assign(plS("new", [Pl(I.L), Pl(lerp2(I.L, N2, seg(e, .75, 1)))], COL.times, { sw:lw * .8, z:2, soft:true }), { fi:[.6, .7] })); if(v != null && Math.abs(y2 - N2[1]) > .05) sp.push(dotS("on", Pl([N2[0], y2]), COL.soft, u * .24, { z:3 })); } }
      if(live){ const L = S.live || needLive(); if(!I.up) T(); else T({ ax:null }); if(L.ref){ const r = REFS[L.ref], E = rayEnd(F, I.L, r.m, 1), p = Pl(E), a = Pl(I.L); sp.push(plS("ref", [a, p], COL.times, { sw:lw * .85, dash:"10 7", z:2, soft:true })); const tx = r.s, W = txW(tx, u * .9, "ui"), mid = lerp2(a, p, .62); sp.push(txS("reft", mid[0], mid[1] - u * .8, tx, { fs:u * .9, cls:"ui", c:COL.times, pri:9, bg:"#f5f3ff", alts:[{ x:mid[0] + W / 2 + u, y:mid[1] + u * .3 }, { x:mid[0] - W / 2 - u, y:mid[1] + u * .3 }, { x:mid[0], y:mid[1] + u * 1.6 }] })); } }
    }
    if(t2){
      const g = S.votes.spot; if(id === "tri") T({ t:e });
      if(id === "len"){ const i = I.lev ? 0 : 1, { ax, ay } = axAt(F), V = x => i ? [ax, F.Y(x)] : [F.X(x), ay], a = I.L[i], b = I.N[i], s = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true }; sp.push(plS("xda", [Pl(I.L), V(a)], I.ln === "A" ? CA : CB, s), plS("xdb", [Pl(I.N), V(b)], I.ln === "A" ? CB : CA, s)); const segs = a * b < 0 ? [[a, 0], [0, b]] : [[a, b]]; segs.forEach(([p, r], n) => { const A = V(p), B = V(r), tx = vs(Math.abs(r - p)), f = u * .95; sp.push(linS("ls" + n, A, B, n ? "#ea580c" : COL.step, { h0:true, sw:Math.max(3, u * .2), z:3 })); if(v != null) sp.push(txS("lt" + n, i ? A[0] + u * .9 : (A[0] + B[0]) / 2, i ? (A[1] + B[1]) / 2 + f * .34 : A[1] - u * .6, tx, { fs:f, c:COL.step, pri:9, bg:"#fff7ed", alts:[{ x:i ? A[0] + u * .9 : (A[0] + B[0]) / 2, y:i ? (A[1] + B[1]) / 2 - f : A[1] - u * 1.8 }] })); }); }
      if(id === "half"){
        const M = I.M, a = seg(e, 0, .46), b = seg(e, .5, .96), one = { ax:I.run ? vs(r6(I.run / 2)) : null, ay:I.rise ? vs(r6(I.h / 2)) : null, pri:6 };
        if(!I.lev && !I.up){ T(quiet); triS(sp, "H1", F, I.L, M, Object.assign({ t:a }, one)); if(b > 0) triS(sp, "H2", F, M, I.N, Object.assign({ t:b, fillc:"#ffedd5" }, one)); }
        else { const i = I.lev ? 0 : 1, f = u, tx = vs(r6((I.run + I.rise) / 2)); [[I.L, "H1"], [I.N, "H2"]].forEach(([p, key], n) => { const A = Pl(p), B = Pl(M), Z = lerp2(A, B, a), y0 = (A[1] + B[1]) / 2, x0 = (A[0] + B[0]) / 2; sp.push(Object.assign(linS(key, A, Z, n ? "#ea580c" : COL.step, { sw:lw * 1.25, z:3 }), { fi:[0, .01] }), Object.assign(txS(key + "t", i ? x0 + u : x0, i ? y0 + f * .34 : y0 - u * .7, tx, { fs:f, c:COL.step, pri:6, o:seg(e, .4, .6), alts:[{ x:i ? x0 - u : x0, y:i ? y0 + f * .34 : y0 + u * 1.5 }, { x:i ? x0 + u : lerp(A[0], B[0], .28), y:i ? lerp(A[1], B[1], .28) + f * .34 : y0 - u * .7, pen:2 }, { x:i ? x0 - u : lerp(A[0], B[0], .28), y:i ? lerp(A[1], B[1], .28) + f * .34 : y0 + u * 1.5, pen:3 }] }), { fi:[0, .01] })); }); }
        if(a >= 1) ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I), r:u * .4, o:1, lo:seg(e, .5, .7) });
      }
      if(id === "shx" || id === "shy"){ if(id === "shy" && IDX.shx != null && !I.up){ const { ax, ay } = axAt(F); chipS(sp, "xcm", F, 0, I.M[0], vs(I.M[0]), CM); sp.push(plS("xdm", [[F.X(I.M[0]), ay], Pl(I.M)], CM, { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true })); } meetS(sp, F, I, id === "shx" ? 0 : 1, e); }
      if(["shx", "shy", "what"].includes(id)) ptS(sp, "M", F, I.M, id === "what" && v != null ? { h:PT(I.M), c:COL.soft, off:[-Math.sign(ST[k].mv), midOff(F, I)[1] || -1], r:u * .3 } : { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4 });
      if(id === "what"){ const mv = ST[k].mv, t = seg(e, .1, .8), B2 = [I.B[0] + mv * t, I.B[1]], M2 = [I.M[0] + mv / 2 * t, I.M[1]], A0 = Pl(I.B), A1 = Pl(B2); sp.push(plS("old", [Pl(I.A), Pl(I.B)], COL.faint, { sw:lw * .8, z:1, soft:true }), linS("mvB", A0, A1, COL.times, { sw:Math.max(3, u * .2), z:3 }), txS("mvt", (A0[0] + A1[0]) / 2, A0[1] - u * .6, "4", { c:COL.times, pri:6, alts:[{ x:(A0[0] + A1[0]) / 2, y:A0[1] + u * 1.4 }] })); if(v != null){ const m0 = Pl(I.M), m1 = Pl(M2); sp.push(linS("mvM", m0, m1, COL.times, { sw:Math.max(3, u * .2), z:3 }), txS("mvu", (m0[0] + m1[0]) / 2, m0[1] - u * .6, "2", { c:COL.times, pri:6, alts:[{ x:(m0[0] + m1[0]) / 2, y:m0[1] + u * 1.4 }, { x:(m0[0] + m1[0]) / 2, y:m0[1] - u * 1.7, pen:3 }, { x:(m0[0] + m1[0]) / 2, y:m0[1] + u * 2.4, pen:4 }] }), Object.assign({}, dotS("M2", m1, CM, u * .4, { z:4 }))); if(t >= 1) ptS(sp, "M2", F, [r6(I.M[0] + mv / 2), I.M[1]], { h:PN("M", [r6(I.M[0] + mv / 2), I.M[1]]), c:CM, off:[Math.sign(mv), .6], r:u * .4 }); } }
      if(live){ const L = needLive(); if(!I.lev && !I.up){ triS(sp, "H1", F, I.L, I.M, { mark:false, o:.75 }); triS(sp, "H2", F, I.M, I.N, { mark:false, o:.75 }); } if(L.circ){ const c = Pl(I.M), C = Pl(cornerOf(I)); ringS(sp, "round", F, I.M, I.d / 2, CM); if(!I.lev && !I.up) sp.push(plS("mc", [c, C], CM, { sw:2.4, dash:"3 5", z:2, soft:true }), dotS("C", C, COL.step, u * .3, { z:4 })); } ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4 }); }
      if(g && ["spot", "half"].includes(id)) guessS(sp, F, g);
    }
    if(t3){
      const unitT = vs(I.d, 1);
      if(id === "pred") dash = city ? "10 7" : null; if(id === "tri" && !city) T({ t:e });
      if(id === "tri" && city){
        const Lp = [I.L, cornerOf(I), I.N].map(p => Pl(p)), Zp = zigOf(I).map(p => Pl(p)), a = seg(e, .04, .46), b = seg(e, .5, .96), sw = Math.max(4.5, u * .32), A = partLine(Lp, a), B = partLine(Zp, b), fx = { fi:[0, .01] }; dash = "10 7";
        sp.push(Object.assign(plS("way1", A, COL.step, { sw, z:2, soft:true }), fx)); if(b > 0) sp.push(Object.assign(plS("way2", B, COL.times, { sw, z:2, soft:true }), fx)); if(a > 0 && a < 1) sp.push(Object.assign(dotS("wk", A[A.length - 1], COL.step, u * .42, { z:4 }), fx)); if(b > 0 && b < 1) sp.push(Object.assign(dotS("wk", B[B.length - 1], COL.times, u * .42, { z:4 }), fx));
      }
      if(id === "sq" || id === "dist" && IDX.sq != null){
        const Q = squaresOf(I), g = (id === "sq" ? e : 1), box = (key, P, t, c, f, tx) => { if(t <= 0) return; const [a, b, c1, d] = P, C = lerp2(b, c1, t), D = lerp2(a, d, t), mid = lerp2(a, c1, .5), s = Math.min(dist(Pl(a), Pl(b)) * .36, u * 1.7); sp.push(Object.assign(pgS(key, [a, b, C, D].map(p => Pl(p)), { fill:f, c, sw:2.4, z:1, o:1 }), { fi:[0, .01] }), Object.assign(txS(key + "t", Pl(mid)[0], Pl(mid)[1] + s * .35, tx, { fs:s, c, o:seg(t, .8, 1), pri:8, z:3 }), { fi:[0, .01] })); };
        box("sr", Q.run, seg(g, 0, .38), COL.step, "rgba(249,115,22,.17)", vs(I.w * I.w)); box("su", Q.rise, seg(g, .22, .6), "#b45309", "rgba(245,158,11,.2)", vs(I.h * I.h)); box("sh", Q.hyp, seg(g, .56, .98), COL.ans, "rgba(34,197,94,.17)", vs(I.d2)); T({ fillc:"#fff" });
      }
      if(id === "dist"){ if(IDX.sq == null) T(); const a = Pl(I.L), b = Pl(I.N), n = midOff(F, I), m = lerp2(a, b, .5), f = u * 1.12, tx = whole(I.d2) ? unitT : unitT, W = txW(tx, f); sp.push(txS("dt", m[0] + n[0] * (W / 2 + u * .7), m[1] + n[1] * u * 1.05 + f * .34, tx, { fs:f, c:CM, bg:"#fff", bc:"#86efac", pri:9, alts:[{ x:m[0], y:m[1] + f * .34 }, { x:lerp(a[0], b[0], .35), y:lerp(a[1], b[1], .35) + f * .34 }], z:4 })); ab = CM; }
      if(id === "swing"){
        const th = Math.atan2(I.rise, I.run), t = ease(seg(e, .06, .72)), a = th * (1 - t), P0 = I.L, end = [P0[0] + I.d * Math.cos(a), P0[1] + I.d * Math.sin(a)], A = Pl(P0), sw = Math.max(6, u * .44), n = Math.floor(I.d + 1e-6), done = seg(e, .74, .95), fx = { fi:[0, .01] };
        T(Object.assign({}, quiet)); const arc = []; for(let i = 0; i <= 24; i++){ const x = th * (1 - t * i / 24); arc.push(Pl([P0[0] + I.d * Math.cos(x), P0[1] + I.d * Math.sin(x)])); } sp.push(Object.assign(plS("arc", arc, CM, { sw:2.2, dash:"3 6", z:1, soft:true }), fx), Object.assign(plS("strip", [A, Pl(end)], CM, { sw, z:2, soft:true }), fx)); let h2 = ""; for(let i = 1; i <= n; i++){ const p = Pl([P0[0] + i * Math.cos(a), P0[1] + i * Math.sin(a)]), nx = -Math.sin(-a) * sw * .5, ny = Math.cos(-a) * sw * .5; h2 += `<path d="M${f1(p[0] - nx)} ${f1(p[1] - ny)}L${f1(p[0] + nx)} ${f1(p[1] + ny)}" stroke="#fff" stroke-width="1.8"/>`; if(done > 0 && F.s > u * 1.5) h2 += `<text x="${f1(p[0])}" y="${f1(p[1] + (I.rise >= 0 ? sw * .5 + u * .86 : -sw * .5 - u * .3))}" font-size="${f1(u * .74)}" text-anchor="middle" class="mt halo" fill="${CM}" opacity="${done.toFixed(2)}">${i}</text>`; }
        sp.push(Object.assign(rawS("marks", h2, { z:3 }), fx)); if(done > 0){ const E = Pl(flatEnd(I)), f = u * 1.12; sp.push(Object.assign(txS("dt", E[0], E[1] - u * .9, unitT, { fs:f, c:CM, bg:"#fff", bc:"#86efac", pri:9, o:done, alts:[{ x:E[0] - u, y:E[1] - u * .9 }, { x:E[0], y:E[1] + u * 2.4 }], z:4 }), fx)); }
      }
      if(id === "what"){ const N2 = turnEnd(I), t = seg(e, .05, .7), th0 = Math.atan2(I.rise, I.run), th1 = Math.atan2(N2[1] - I.L[1], N2[0] - I.L[0]); T(Object.assign({}, quiet, { o:.6, ax:w, ay:h })); triS(sp, "M2", F, I.L, N2, { ax:h, ay:w, c:COL.times, t }); if(t >= 1){ sp.push(Object.assign(plS("new", [Pl(I.L), Pl(lerp2(I.L, N2, seg(e, .7, .95)))], COL.times, { sw:lw, z:2 }), { fi:[.6, .7] }), Object.assign(dotS("N2", Pl(N2), COL.times, u * .34, { z:4 }), { fi:[.6, .7] })); if(v != null){ const arc = []; for(let i = 0; i <= 24; i++){ const x = lerp(th0, th1, i / 24); arc.push(Pl([I.L[0] + I.d * Math.cos(x), I.L[1] + I.d * Math.sin(x)])); } sp.push(plS("arc", arc, CM, { sw:2.6, dash:"4 6", z:1, soft:true })); } } }
      if(live){ const L = needLive(); if(!I.lev && !I.up) T(); if(L.circ && !city){ const f = () => { const o = []; for(let x = -Math.ceil(I.d); x <= I.d; x++) for(let y = -Math.ceil(I.d); y <= I.d; y++) if(Math.abs(x * x + y * y - I.d2) < 1e-6) o.push([I.A[0] + x, I.A[1] + y]); return o; }; ringS(sp, "round", F, I.A, I.d, CM); f().forEach((p, i) => { const z = Pl(p); if(z[0] > F.x + 4 && z[0] < F.R - 4 && z[1] > F.y + 4 && z[1] < F.B - 4) sp.push(dotS("lp" + i, z, CM, u * .24, { z:3 })); }); } }
    }
    if(form){
      if(letters && ["name", "choose"].includes(id)) nameChips(sp, F, I, flip, id === "name" ? e : 1);
      if(["sides", "grad", "dist", "swap"].includes(id) && (q.kind !== "M")){ T(id === "sides" ? { t:e } : {}); nameChips(sp, F, I, flip, 1, .9); }
      if(id === "swap" && q.kind === "M") nameChips(sp, F, I, flip, 1);
      if(id === "mid"){ const J = { A:I.A, B:I.B, M:I.M }; meetS(sp, F, J, 0, seg(e, 0, .62), { let:true, plain:true }); meetS(sp, F, J, 1, seg(e, .36, 1), { let:true, plain:true }); }
      if(id === "mid" || q.kind === "M" && id === "swap") ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4, o:id === "mid" ? seg(e, .8, .95) : 1 });
      if(id === "dist") ab = CM; if(live){ T(); const L = needLive(); ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .34 }); }
    }
    sp.push(plS("AB", [Pl(I.A), Pl(id === "what" && t2 ? [I.B[0] + ST[k].mv * seg(e, .1, .8), I.B[1]] : I.B)], ab, { sw:lw, z:2, dash }));
    if(id === "what" && t2){ const mv = ST[k].mv, t = seg(e, .1, .8), B2 = [r6(I.B[0] + mv), I.B[1]]; ptS(sp, "A", F, I.A, { h:PN("A", I.A), c:CA, off:z.A }); ptS(sp, "B", F, [I.B[0] + mv * t, I.B[1]], { h:t >= 1 ? PN("B", B2) : "B", c:CB, off:[Math.sign(mv), z.B[1]] }); }
    else { const more = id === "what" && t1, z2 = I.rise >= 0 ? [-1, -1] : [0, -1]; endsS(sp, F, I, { lab:more ? n => n : nm, gap:live || id === "any" || more ? u * .5 : 0, oA:more && I.rn === "A" ? z2 : null, oB:more && I.rn === "B" ? z2 : null }); }
    if(live) [["hA", I.A, CA], ["hB", I.B, CB]].forEach(([key, p, c]) => { if(!(city && key === "hA")) sp.push(hdlS(key, Pl(p), c, clamp(u * .58, 10, 16))); });
    return sp;
  }
  /* M's name goes on the other side of the interval from the triangle */
  function midOff(F, I){ const a = F.P(I.L), b = F.P(I.N), c = F.P(cornerOf(I)), v = unit2(a, b), n = [-v[1], v[0]], s = (c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1]; return Math.abs(s) < 1 ? (Math.abs(v[0]) > .5 ? [0, -1] : [1, 0]) : s > 0 ? [-n[0], -n[1]] : n; }
  function guessS(sp, F, g){ const p = F.P(g), r = G.u * .42; sp.push(rawS("guess", `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#fdf2f8" fill-opacity=".85" stroke="${COL.unk}" stroke-width="2.6"/><path d="M${f1(p[0] - r * 1.7)} ${f1(p[1])}H${f1(p[0] + r * 1.7)}M${f1(p[0])} ${f1(p[1] - r * 1.7)}V${f1(p[1] + r * 1.7)}" stroke="${COL.unk}" stroke-width="2" stroke-linecap="round"/>`, { z:4, keep:{ x0:p[0] - r * 1.3, x1:p[0] + r * 1.3, y0:p[1] - r * 1.3, y1:p[1] + r * 1.3 } })); }
  /* x₁, x₂ on the x-axis and y₁, y₂ on the y-axis, across from their numbers */
  function nameChips(sp, F, I, flip, e, op){
    const { ax, ay } = axAt(F), u = G.u, a = flip ? 2 : 1, b = flip ? 1 : 2, o = op == null ? 1 : op, s = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true, o:o * .8 };
    [["A", I.A, CA, a], ["B", I.B, CB, b]].forEach(([n, p, c, i]) => { const P = F.P(p); sp.push(plS(n + "dx", [P, shortOf(F, P, 0, p[0])], c, s), plS(n + "dy", [P, shortOf(F, P, 1, p[1])], c, s)); const same = n === "B" && I.A[0] === I.B[0], samey = n === "B" && I.A[1] === I.B[1]; if(!same) chipS(sp, n + "cx", F, 0, p[0], `~x~${SUB[i]}`, c, { opp:true, s:{ o } }); if(!samey) chipS(sp, n + "cy", F, 1, p[1], `~y~${SUB[i]}`, c, { opp:true, s:{ o } }); });
  }

  /* ---------------- one end and the middle: find the other end ---------------- */
  function sceneBack(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", I = live ? liveI() : R, M = I.M, Pl = p => F.P(p), lw = Math.max(3.6, u * .24), z = offs(F, I), g = S.votes.spot;
    planeS(sp, F); if(id === "card"){ if(G.card){ sp.push(plS("AB", [Pl(R.A), Pl(M)], COL.line, { sw:lw, z:2 })); ptS(sp, "A", F, R.A, { h:PN("A", R.A), c:CA, off:z.A }); ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I) }); } return sp; }
    if(id === "plot"){ plotS(sp, F, [{ k:"A", p:R.A, c:CA, h:PN("A", R.A), off:z.A }, { k:"M", p:M, c:CM, h:PN("M", M), off:midOff(F, I) }], e, { join:[R.A, M] }); return sp; }
    const know = atS(k, "again"), dx = vs(Math.abs(r6(M[0] - I.A[0]))), dy = vs(Math.abs(r6(M[1] - I.A[1]))), lab = { ax:M[0] === I.A[0] ? null : dx, ay:M[1] === I.A[1] ? null : dy };
    if(["half", "again", "live"].includes(id)) triS(sp, "H1", F, I.A, M, Object.assign({ t:id === "half" ? e : 1 }, lab)); if(id === "again" || live) triS(sp, "H2", F, M, I.B, Object.assign({ t:id === "again" ? seg(e, 0, .85) : 1 }, lab));
    if(id === "shx"){ meetS(sp, F, I, 0, seg(e, 0, .8)); meetS(sp, F, I, 1, seg(e, .2, 1)); }
    const j = id === "again" ? seg(e, .7, .95) : know || live ? 1 : 0; sp.push(plS("AB", [Pl(I.A), Pl(M)], COL.line, { sw:lw, z:2 })); if(j > 0) sp.push(Object.assign(plS("MB", [Pl(M), Pl(lerp2(M, I.B, j))], COL.line, { sw:lw, z:2 }), { fi:[0, .01] }));
    ptS(sp, "A", F, I.A, { h:PN("A", I.A), c:CA, off:z.A }); ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I), r:u * .4 }); if(j >= 1) ptS(sp, "B", F, I.B, { h:PN("B", I.B), c:CB, off:z.B });
    if(g && ["spot", "half", "again"].includes(id)) guessS(sp, F, g); if(live) sp.push(hdlS("hA", Pl(I.A), CA, clamp(u * .58, 10, 16)));
    return sp;
  }

  /* ---------------- which is closer to O? ---------------- */
  function winWhich(k){ const q = S.q, id = idAt(k), r = Math.sqrt(S.R.p) + .3, b = winOf([q.P, q.Q], { pad:1.3 }); return id === "circ" ? uni(b, { x0:-r, x1:r, y0:-r, y1:r }) : id === "live" ? uni(b, { x0:-8.2, x1:8.2, y0:-7.4, y1:7.4 }) : b; }
  function sceneWhich(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : q, P = L.P, Q = L.Q, Pl = p => F.P(p), O = [0, 0], lw = Math.max(3.4, u * .22), aw = p => { const n = Math.hypot(p[0], p[1]) || 1; return [p[0] / n, -p[1] / n]; }, CP = COL.start, CQ = COL.times;
    planeS(sp, F); if(id === "card"){ if(G.card){ sp.push(dotS("O", Pl(O), COL.ink, u * .3, { z:4 })); ptS(sp, "P", F, P, { h:PN("P", P), c:CP, off:aw(P) }); ptS(sp, "Q", F, Q, { h:PN("Q", Q), c:CQ, off:aw(Q) }); } return sp; }
    if(id === "plot"){ plotS(sp, F, [{ k:"P", p:P, c:CP, h:PN("P", P), off:aw(P) }, { k:"Q", p:Q, c:CQ, h:PN("Q", Q), off:aw(Q) }], e, {}); return sp; }
    const T = (key, p, c, o) => { if(p[0] && p[1]) triS(sp, key, F, O, p, Object.assign({ ax:vs(Math.abs(p[0])), ay:vs(Math.abs(p[1])), c, fillc:c + "1c", sw:Math.max(2.2, u * .14) }, o || {})); };
    if(id === "tri" || id === "dist" || live){ const s = id === "tri" ? { t:e } : {}; T("TP", P, CP, s); T("TQ", Q, CQ, s); }
    if(id === "circ" || live){ const r2 = P[0] ** 2 + P[1] ** 2, t = live ? 1 : ease(seg(e, .05, .85)), r = Math.sqrt(r2), th = Math.atan2(P[1], P[0]), arc = []; for(let i = 0; i <= 90; i++){ const a = th + 2 * Math.PI * t * i / 90; arc.push(Pl([r * Math.cos(a), r * Math.sin(a)])); } sp.push(Object.assign(plS("ring", arc, CP, { sw:Math.max(2.6, u * .17), dash:"8 6", z:1, soft:true, o:.9 }), { fi:[0, .01] })); if(t < 1) sp.push(Object.assign(dotS("pen", arc[90], CP, u * .3, { z:4 }), { fi:[0, .01] })); }
    sp.push(plS("OP", [Pl(O), Pl(P)], CP, { sw:lw, z:2 }), plS("OQ", [Pl(O), Pl(Q)], CQ, { sw:lw, z:2 }), dotS("O", Pl(O), COL.ink, u * .3, { z:4 }));
    ptS(sp, "P", F, P, { h:PN("P", P), c:CP, off:aw(P) }); ptS(sp, "Q", F, Q, { h:PN("Q", Q), c:CQ, off:aw(Q) });
    if(live) sp.push(hdlS("hP", Pl(P), CP, clamp(u * .58, 10, 16)), hdlS("hQ", Pl(Q), CQ, clamp(u * .58, 10, 16)));
    return sp;
  }

  /* =====================================================================
     WHICH IS STEEPER? · LEVEL AND UPRIGHT · POSITIVE, NEGATIVE, ZERO, UNDEFINED
     ===================================================================== */
  const groundS = (sp, F, key) => { const y = F.Y(0); if(y < F.B) sp.push(rawS(key || "ground", `<path d="M${f1(F.x + 1)} ${f1(y)}H${f1(F.R - 1)}V${f1(F.B - G.u * .5)}q0 ${f1(G.u * .5)} ${f1(-G.u * .5)} ${f1(G.u * .5)}H${f1(F.x + 1 + G.u * .5)}q${f1(-G.u * .5)} 0 ${f1(-G.u * .5)} ${f1(-G.u * .5)}z" fill="#dff0dc"/><path d="M${f1(F.x + 1)} ${f1(y)}H${f1(F.R - 1)}" stroke="#5b8a57" stroke-width="2.4"/>`, { z:0 })); };
  const cA2 = COL.teal, cB2 = COL.times, GAP = 1.7, MAXR = [10, 8];
  function winTwo(k){ const q = S.q, id = idAt(k), [ar, au] = q.a, [br, bu] = q.b, t = Math.max(au, bu) + 1.2; return id === "live" ? { x0:-1, x1:MAXR[0] + 1.2, y0:-1.3, y1:MAXR[1] + .8, ay:.2 } : id === "over" ? { x0:-1, x1:Math.max(ar, br) + 1.3, y0:-1.3, y1:t, ay:.25 } : { x0:-1, x1:ar + GAP + br + 1.2, y0:-1.3, y1:t, ay:.25 }; }
  /* a ramp from the side: o = { cut 0 to 1, run and rise words, name, o } */
  function rampS(sp, key, F, x0, run, rise, c, o){
    const u = G.u, P = F.P([x0, 0]), Q = F.P([x0 + run, 0]), T = F.P([x0 + run, rise]), op = o.o == null ? 1 : o.o, fs = u * .98;
    sp.push(pgS(key + "f", [P, Q, T], { fill:c + "2b", o:op, z:1 }), plS(key + "e", [P, Q, T], c, { sw:Math.max(2, u * .12), o:op * .8, z:1, soft:true }), plS(key + "r", [P, T], c, { sw:Math.max(4.4, u * .3), o:op, z:2 }));
    if(o.cut > 0) for(let i = 1; i <= run - 1e-9; i++){ const a = seg(o.cut, (i - 1) / (run + 2), (i + 1) / (run + 2)); if(a > 0 && i < run) sp.push(Object.assign(lnS(key + "c" + i, F.P([x0 + i, 0]), F.P([x0 + i, rise / run * i]), c, { sw:1.8, o:a * op, z:1, dash:null }), { fi:[0, .01] })); }
    if(o.one) sp.push(Object.assign(pgS(key + "1", [P, F.P([x0 + 1, 0]), F.P([x0 + 1, rise / run])], { fill:"rgba(249,115,22,.42)", c:COL.step, sw:2.2, o:o.one, z:2 }), { fi:[0, .01] }), Object.assign(txS(key + "1t", F.X(x0 + 1) - txW(o.oneT, fs) / 2 - u * .1, F.Y(rise / run) - u * 1.1, o.oneT, { fs, c:COL.step, o:o.one, pri:9, bg:"#fff7ed", alts:[{ x:F.X(x0 + .5), y:F.Y(rise / run) - u * 1.9 }, { x:F.X(x0) - u * .4, y:F.Y(rise / run) - u * .9 }] }), { fi:[0, .01] }));
    if(o.words !== false){ const a = `${vs(run)} m`, b = `${vs(rise)} m`; sp.push(txS(key + "a", (P[0] + Q[0]) / 2, P[1] + u * (o.low ? 2.2 : 1.12), a, { fs, c:o.wc || COL.step, o:op, pri:5, alts:[{ x:(P[0] + Q[0]) / 2, y:P[1] + u * 2.2 }] }), txS(key + "b", Q[0] + txW(b, fs) / 2 + u * .4, (Q[1] + T[1]) / 2 + fs * .34, b, { fs, c:o.wc || COL.step, o:op, pri:5, alts:[{ x:Q[0] - txW(b, fs) / 2 - u * .4, y:(Q[1] + T[1]) / 2 + fs * .34, pen:3 }] })); }
    if(o.name) sp.push(txS(key + "n", T[0], T[1] - u * .55, o.name, { fs:u * 1.3, c, cls:"ui", o:op, pri:8, alts:[{ x:T[0] + u, y:T[1] }, { x:T[0] - u, y:T[1] - u * .5 }] }));
  }
  function sceneTwo(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), [ar, au] = q.a, [br, bu] = q.b, xB = ar + GAP, Pl = p => F.P(p);
    planeS(sp, F, { axes:false, paper:"#f8fcff" }); groundS(sp, F);
    if(id === "card" || id === "pred" || id === "cut"){
      const c = id === "cut" ? e : 0, o1 = id === "cut" ? seg(e, .72, .95) : 0, t = r => ({ cut:c, one:o1, oneT:`${ratT(r)} m` });
      rampS(sp, "A", F, 0, ar, au, cA2, Object.assign({ name:"A" }, t(R.a))); rampS(sp, "B", F, xB, br, bu, cB2, Object.assign({ name:"B" }, t(R.b))); return sp;
    }
    if(id === "over"){
      const x = lerp(xB, 0, ease(seg(e, .05, .75))), done = seg(e, .78, 1), big = ar >= br ? "a" : "b", m = big === "a" ? R.b.v : R.a.v, r0 = big === "a" ? br : ar, r1 = big === "a" ? ar : br;
      const B = () => rampS(sp, "B", F, x, br, bu, cB2, { words:false, name:"" }), A = () => rampS(sp, "A", F, 0, ar, au, cA2, { words:false, name:"" }); if(big === "a"){ A(); B(); } else { B(); A(); }
      if(done > 0 && r1 > r0 && R.ok !== "s") sp.push(Object.assign(plS("on", [Pl([r0, m * r0]), Pl([r1, m * r1])], big === "a" ? cB2 : cA2, { sw:Math.max(2.4, u * .16), dash:"7 7", o:done, z:2, soft:true }), { fi:[0, .01] }));
      const TA = Pl([ar, au]), TB = Pl([x + br, bu]), f = u * 1.3; sp.push(txS("An", TA[0], TA[1] - u * .55, "A", { fs:f, cls:"ui", c:cA2, pri:8, alts:[{ x:TA[0] + u, y:TA[1] }, { x:TA[0] - u, y:TA[1] - u * .5 }] }), txS("Bn", TB[0], TB[1] - u * .55, "B", { fs:f, cls:"ui", c:cB2, pri:7, alts:[{ x:TB[0] + u, y:TB[1] }, { x:TB[0] - u, y:TB[1] - u * .5 }, { x:TB[0] + u, y:TB[1] + u * 1.2 }] })); return sp;
    }
    const L = needLive(), [r, h] = L.top, T = Pl([ar, au]), all = twinsOf(q.a), hit = Math.abs(h / r - au / ar) < 1e-9;
    rampS(sp, "A", F, 0, ar, au, cA2, { words:false, name:"" }); rampS(sp, "B", F, 0, r, h, cB2, { name:"", wc:COL.step });
    if(L.found.length + 1 >= 3 || L.all){ const E = rayEnd(F, [0, 0], au / ar, 1); sp.push(plS("on", [Pl([0, 0]), Pl(E)], CM, { sw:Math.max(2.4, u * .15), dash:"7 7", z:2 })); }
    (L.all ? all : L.found).forEach((p, i) => sp.push(dotS("f" + p.join("_"), Pl(p), CM, u * .36, { z:4 })));
    sp.push(dotS("At", T, cA2, u * .32, { z:4 }), txS("An", T[0], T[1] - u * .6, "A", { fs:u * 1.25, cls:"ui", c:cA2, pri:8, alts:[{ x:T[0] + u, y:T[1] }, { x:T[0] - u, y:T[1] - u * .5 }, { x:T[0] - u * 1.2, y:T[1] + u * .3 }] }), hdlS("top", Pl([r, h]), hit ? CM : cB2, clamp(u * .58, 10, 16)));
    return sp;
  }
  /* the other ramps on whole metres that are just as steep */
  const twinsOf = a => { const g = gcd(a[0], a[1]), d = [a[0] / g, a[1] / g], o = []; for(let i = 1; d[0] * i <= MAXR[0] && d[1] * i <= MAXR[1]; i++) if(i !== g) o.push([d[0] * i, d[1] * i]); return o; };

  /* ---------------- level, then upright ---------------- */
  const DIAL = 5;
  function winFlat(k){ const q = S.q, A = q.A; if(idAt(k) === "live") return { x0:A[0] - DIAL - 1.3, x1:A[0] + DIAL + 1.3, y0:A[1] - DIAL - 1, y1:A[1] + DIAL + 1 }; return winOf([A, [A[0] + q.R, A[1] - 1], [A[0], A[1] + q.hi]], { pad:1.4 }); }
  /* where B is, as [run, rise] from A, and the last place it stopped */
  function flatAt(id, e){
    const q = S.q, hop = (L, t) => { const n = L.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return n < 1 ? { v:L[0], i:0 } : { v:lerp(L[i], L[i + 1], ease(seg(x - i, 0, .62))), i:x - i > .62 || t >= 1 ? i + 1 : i }; };
    if(id === "level"){ const L = Array.from({ length:q.lo + 1 }, (_, i) => q.lo - i), z = hop(L, seg(e, .04, .96)); return { p:[q.R, z.v], at:[q.R, L[z.i]] }; }
    if(id === "below"){ const v = -ease(seg(e, .1, .8)); return { p:[q.R, v], at:[q.R, v <= -.999 ? -1 : 0] }; }
    if(id === "stand"){ if(e < .22) return { p:[q.R, lerp(-1, q.hi, ease(seg(e, 0, .2)))], at:null }; const z = hop(q.runs, seg(e, .24, .97)); return { p:[z.v, q.hi], at:[q.runs[z.i], q.hi] }; }
    if(id === "upr"){ const v = lerp(q.runs[q.runs.length - 1], 0, ease(seg(e, .1, .8))); return { p:[v, q.hi], at:v < .001 ? [0, q.hi] : [q.runs[q.runs.length - 1], q.hi] }; }
    return { p:[q.R, q.lo], at:[q.R, q.lo] };
  }
  function sceneFlat(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), A = q.A, Pl = p => F.P(p), live = id === "live", v = S.votes[id], lw = Math.max(3.6, u * .24); planeS(sp, F);
    if(id === "card"){ if(G.card) [["l", [A[0] + 1, A[1]], [A[0] + q.R, A[1]], "level", CA], ["u", [A[0], A[1] + 1], [A[0], A[1] + q.hi], "upright", CB]].forEach(([key, a, b, w, c], i) => { const P = Pl(a), Q = Pl(b); sp.push(plS(key, [P, Q], c, { sw:lw, z:2 }), dotS(key + "a", P, c, u * .3, { z:3 }), dotS(key + "b", Q, c, u * .3, { z:3 }), txS(key + "t", i ? P[0] + txW(w, u * 1.05, "ui") / 2 + u * .7 : (P[0] + Q[0]) / 2, i ? (P[1] + Q[1]) / 2 + u * .35 : P[1] - u * .7, w, { fs:u * 1.05, cls:"ui", c, fix:true, z:4 })); }); return sp; }
    let p, at, tx, B;
    if(live){ const L = needLive(), a = L.th * Math.PI / 180; p = [DIAL * Math.cos(a), DIAL * Math.sin(a)].map(r6); at = p; const c = Pl(A); sp.push({ t:"cir", k:"ring", x:c[0], y:c[1], r:DIAL * F.s, c:COL.faint, sw:2, dash:"5 6", o:1, z:1 }); }
    else { const z = flatAt(id, e); p = z.p; at = z.at; }
    B = [A[0] + p[0], A[1] + p[1]]; const I = intFacts(A, B), up = Math.abs(p[0]) < 1e-6, m = up ? NaN : I.m.v, on = Math.abs(p[1]) < 1e-6;
    if(!up && !on || !live) triS(sp, "T", F, I.L, I.N, { ax:up ? null : live ? decS(r6(I.run)) : `run ${p[0] === .5 ? "½" : vs(r6(p[0]), 1)}`, ay:on ? null : live ? decS(r6(I.rise)) : `rise ${vs(r6(p[1]), 0)}`, mark:!up, pri:7 });
    const ask = !live && v == null && (id === "level" && at && at[1] === 0 || id === "upr" && at && at[0] === 0); tx = live ? (up ? "undefined" : Math.abs(m) > 99 ? "" : decS(r6(m))) : !at ? "" : ask ? "?" : at[0] === 0 ? "undefined" : ratT(rat(at[1], at[0]));
    const a = Pl(A), b = Pl(B), mid = lerp2(a, b, .56), n = midOff(F, I), W = txW(tx, u * 1.15);
    if(tx) sp.push(txS("m", mid[0] + n[0] * (W / 2 + u * .8), mid[1] + n[1] * u * 1.1 + u * .4, tx, { fs:u * 1.15, c:ask ? COL.unk : at && at[0] === 0 || up ? COL.unk : CM, bg:"#fff", bc:ask || up ? "#f9a8d4" : "#86efac", pri:9, cnt:true, alts:[{ x:mid[0] + n[0] * (W / 2 + u * 1.7), y:mid[1] + n[1] * u * 2 + u * .4 }, { x:mid[0] - n[0] * (W / 2 + u * .8), y:mid[1] - n[1] * u * 1.1 + u * .4, pen:3 }], z:4 }));
    sp.push(plS("AB", [a, b], COL.line, { sw:lw, z:2 })); ptS(sp, "A", F, A, { n:"A", c:CA, off:[-1, 1] }); ptS(sp, "B", F, B, { n:"B", c:CB, off:up ? [-1, -.6] : [p[0] >= 0 ? 1 : -1, p[1] >= 0 ? -1 : 1] });
    if(live) sp.push(hdlS("hB", b, CB, clamp(u * .58, 10, 16))); return sp;
  }

  /* ---------------- five intervals ---------------- */
  const TCOL = { pos:"#0f766e", neg:"#c2410c", zero:"#1d4ed8", und:"#be185d" };
  const winSort = () => S.set.quad === "first" ? { x0:-1, x1:13, y0:-1, y1:9.3 } : { x0:-8, x1:8, y0:-6, y1:6.2 };
  function sceneSort(k){
    const q = S.q, sp = [], u = G.u, e = G.e, F = planeNow(k), at = ST[k].at, end = idAt(k) === "live"; planeS(sp, F);
    q.list.forEach((x, i) => {
      const a = F.P(x.p), b = F.P(x.q), now = at === i && !end, shown = end || i < (at == null ? -1 : at) || now && S.votes["s" + i] != null, c = shown ? TCOL[x.t] : now ? COL.ink : "#94a3b8", d = unit2(a, b), n = [d[1], -d[0]], m = lerp2(a, b, .5), w = shown ? (x.t === "und" ? "undefined" : TYPE[x.t][0]) : "", sw = Math.max(now ? 5 : 3.8, u * (now ? .34 : .24));
      if(now) sp.push(plS("glow", [a, b], "#fde68a", { sw:sw * 3, z:1, soft:true }));
      if(now && x.t !== "und"){ const t = ease(seg(e, .1, .95)), z = lerp2(a, b, t); sp.push(plS("i" + i, [a, b], c, { sw, z:2 })); if(t < 1) sp.push(Object.assign(dotS("roll", z, COL.step, u * .4, { z:4 }), { fi:[0, .01] })); else { const h = u * .85; sp.push(Object.assign(pgS("tip", [[b[0] + d[0] * h * .55, b[1] + d[1] * h * .55], [b[0] - d[0] * h * .5 + n[0] * h * .5, b[1] - d[1] * h * .5 + n[1] * h * .5], [b[0] - d[0] * h * .5 - n[0] * h * .5, b[1] - d[1] * h * .5 - n[1] * h * .5]], { fill:c, z:3 }), { fi:[0, .01] })); } }
      else sp.push(plS("i" + i, [a, b], c, { sw, z:2 }));
      sp.push(dotS("p" + i, a, c, u * .24, { z:3 })); if(!now || x.t === "und") sp.push(dotS("q" + i, b, c, u * .24, { z:3 }));
      const f = u * 1.15, L = "PQRST"[i], tx = w ? `${L} ${w}` : L, W = txW(tx, f, "ui"), off = s => ({ x:m[0] + n[0] * s * (W / 2 * Math.abs(n[0]) + u * .75) , y:m[1] + n[1] * s * u * 1.05 + f * .34 });
      sp.push(txS("l" + i, off(1).x, off(1).y, tx, { fs:f, cls:"ui", c, pri:now ? 9 : 5, alts:[Object.assign(off(-1), { pen:2 }), { x:b[0] + W / 2 + u * .5, y:b[1] + f * .3, pen:3 }, { x:a[0] - W / 2 - u * .5, y:a[1] + f * .3, pen:3 }, { x:m[0], y:Math.min(a[1], b[1]) - u * .7, pen:4 }, { x:m[0], y:Math.max(a[1], b[1]) + u * 1.3, pen:4 }] }));
    });
    return sp;
  }

  /* =====================================================================
     REAL GRADIENTS: a ramp to a door · a roof · a hill on a map. Always drawn with the same scale up and across
     ===================================================================== */
  const LAND = 1.9;
  function winRamp(k){ const q = S.q, R = S.R, live = idAt(k) === "live"; return { x0:-(live ? 10.7 : Math.max(q.run, atS(k, "fix") || IDX.fix != null ? R.need : 0) + .8), x1:LAND + .35, y0:-Math.max(.95, q.rise + .35), y1:3.5, ay:.3 }; }
  /* somebody in a wheelchair, from the side: s = pixels for a metre, a = the slope in degrees */
  const chairSvg = (p, s, a) => `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${(-a).toFixed(2)}) scale(${(s / 100).toFixed(4)})"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="-8" cy="-31" r="30" stroke="#334155" stroke-width="5"/><circle cx="-8" cy="-31" r="21" stroke="#94a3b8" stroke-width="2"/><circle cx="42" cy="-10" r="9" stroke="#334155" stroke-width="5"/><path d="M-24 -88V-52H30L42 -12" stroke="#334155" stroke-width="6"/><path d="M-22 -92l-12 -4" stroke="#334155" stroke-width="6"/><path d="M-10 -60H26L36 -22h14" stroke="#1d4ed8" stroke-width="15"/><path d="M-10 -62L-8 -98" stroke="#0d9488" stroke-width="22"/><path d="M-6 -96L10 -72L2 -58" stroke="#0f766e" stroke-width="9"/></g><circle cx="-4" cy="-124" r="14" fill="#e0ac7e"/><path d="M-18 -126a14 14 0 0 1 26 -7q-10 3 -14 -2q-4 6 -12 9z" fill="#4b3621"/></g>`;
  function sceneRamp(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : q, run = L.run, rise = L.rise, s = F.s, X = x => F.X(x), Y = y => F.Y(y), Pl = p => F.P(p), v = S.votes[id];
    planeS(sp, F, { axes:false, paper:"#f3f9ff", grid:"#e3ecf6" });
    const bx = Math.max(X(-2.4), F.x + 2), by = Math.max(Y(3.05), F.y + u * .6), rr = F.R - 2, br = (x, y) => `<path d="M${f1(x)} ${f1(y)}h${f1(s * .28)}" stroke="#e3c3a2" stroke-width="1.5"/>`; let h = `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(rr - bx)}" height="${f1(Y(0) - by)}" fill="#f6e3cf" stroke="#d9b993" stroke-width="1.6"/>`;
    for(let i = 0; i < 26; i++){ const x = bx + ((i * 73) % 97) / 97 * (rr - bx - s * .4) + s * .06, y = by + ((i * 41) % 89) / 89 * (Y(0) - by - s * .2) + s * .1; h += br(x, y); }
    h += `<rect x="${f1(bx - s * .12)}" y="${f1(by - s * .1)}" width="${f1(rr - bx + s * .12)}" height="${f1(s * .14)}" fill="#b98a5e"/>`;
    const wx = X(-1.75), wy = Y(rise + 1.95); if(wx > bx + s * .1) h += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(s * 1.05)}" height="${f1(s * .85)}" fill="#cfe8fb" stroke="#8b6a47" stroke-width="2"/><path d="M${f1(wx + s * .525)} ${f1(wy)}v${f1(s * .85)}M${f1(wx)} ${f1(wy + s * .42)}h${f1(s * 1.05)}" stroke="#8b6a47" stroke-width="1.6"/>`;
    h += `<rect x="${f1(X(.45))}" y="${f1(Y(rise + 2.05))}" width="${f1(s)}" height="${f1(s * 2.05)}" fill="#2f7f79" stroke="#1f5a56" stroke-width="2"/><circle cx="${f1(X(1.28))}" cy="${f1(Y(rise + 1))}" r="${f1(s * .045)}" fill="#fde68a"/><rect x="${f1(X(.62))}" y="${f1(Y(rise + 1.85))}" width="${f1(s * .66)}" height="${f1(s * .6)}" fill="#bfe3f5" opacity=".9"/>`;
    sp.push(rawS("house", h, { z:0 })); groundS(sp, F, "path");
    const foot = [-run, 0], top = [0, rise], a = Math.atan2(rise, run) * 180 / Math.PI, conc = "#cbd5e1";
    sp.push(pgS("slab", [Pl(foot), Pl([0, 0]), Pl([LAND, 0]), Pl([LAND, rise]), Pl(top)], { fill:conc, c:"#64748b", sw:1.8, z:1 }), plS("deck", [Pl(foot), Pl(top)], cA2, { sw:Math.max(4, u * .26), z:2 }));
    /* the handrail, as high as a real one */
    const rail = []; for(let i = 0; i <= Math.max(2, Math.round(run / 1.3)); i++){ const t = i / Math.max(2, Math.round(run / 1.3)), p = Pl([-run * (1 - t), rise * t]); rail.push(`M${f1(p[0])} ${f1(p[1])}V${f1(p[1] - s * .92)}`); }
    sp.push(rawS("rail", `<path d="${rail.join("")}M${f1(X(-run) - s * .2)} ${f1(Y(0) - s * .92)}H${f1(X(-run))}L${f1(X(0))} ${f1(Y(rise) - s * .92)}H${f1(X(.3))}" fill="none" stroke="#64748b" stroke-width="${f1(Math.max(1.8, s * .035))}" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`, { z:1 }));
    const w = id === "scene" ? lerp(-.12, .56, ease(e)) : id === "card" ? -.12 : .56, wp = w < 0 ? [-run + w * run, 0] : [-run * (1 - w), rise * w]; if(!live) { const c = Pl(wp); sp.push(rawS("chair", chairSvg(c, s, w < 0 ? 0 : a), { z:2, keep:{ x0:c[0] - s * .42, x1:c[0] + s * .6, y0:c[1] - s * 1.45, y1:c[1] - s * .1 } })); }
    if(id === "card" || id === "scene") return sp;
    const lab = { ax:`${vs(run)} m`, ay:`${vs(rise)} m`, mark:false, pri:7 };
    if(id === "tri" || id === "in") triS(sp, "T", F, foot, top, id === "in" ? Object.assign({}, lab, { ax:null, ay:null }) : lab);
    if(id === "in"){ const n = Math.round(R.n), t = seg(e, .1, .95); let g = ""; for(let i = 0; i < n; i++){ const o = seg(t, i / (n + 2), (i + 2) / (n + 2)); if(o <= 0) continue; const x = X(-(i + 1) * rise), z = rise * s; g += `<rect x="${f1(x)}" y="${f1(Y(0))}" width="${f1(z)}" height="${f1(z)}" fill="${i % 2 ? "#fed7aa" : "#ffedd5"}" stroke="${COL.step}" stroke-width="1.5" opacity="${o.toFixed(2)}"/>` + (z > u * .95 ? `<text x="${f1(x + z / 2)}" y="${f1(Y(0) + z / 2 + u * .28)}" font-size="${f1(Math.min(u * .8, z * .5))}" text-anchor="middle" class="mt" fill="${COL.step}" opacity="${o.toFixed(2)}">${i + 1}</text>` : ""); } const z = rise * s; g += `<rect x="${f1(X(0))}" y="${f1(Y(rise))}" width="${f1(z)}" height="${f1(z)}" fill="#fdba74" stroke="${COL.step}" stroke-width="1.8" opacity="${seg(t, 0, .1).toFixed(2)}"/>` + (z > u * .95 ? `<text x="${f1(X(0) + z / 2)}" y="${f1(Y(rise) + z / 2 + u * .28)}" font-size="${f1(Math.min(u * .8, z * .5))}" text-anchor="middle" class="mt" fill="#7c2d12">1</text>` : ""); sp.push(Object.assign(rawS("blocks", g, { z:3 }), { fi:[0, .01] })); }
    const legal = (o, tx) => { const f = [-r6(rise * 14), 0]; sp.push(plS("legal", [Pl(f), Pl(top)], CM, { sw:Math.max(3, u * .2), dash:"9 6", z:3, o })); if(tx) sp.push(txS("legt", X(f[0] / 2), Y(0) + u * 1.15, tx, { c:CM, pri:8, bg:"#f0fdf4", bc:"#86efac", o, alts:[{ x:X(f[0] / 2), y:Y(0) + u * 2.3 }, { x:X(f[0]) + u * 2.4, y:Y(0) + u * 1.15 }] })); };
    if(id === "rule"){ if(v != null) legal(1, "1 in 14"); sp.push(txS("nowt", X(-run * .86), Y(rise * .14) - s * .92 - u * .7, `1 in ${vs(R.n)}`, { c:COL.tealD, bg:"#fff", bc:"#99f6e4", pri:8, alts:[{ x:X(-run) - u * 1.4, y:Y(0) - s * .92 - u * .7 }, { x:X(-run) - u * 2.6, y:Y(0) - s * .55 }, { x:X(-run * .2), y:Y(rise * .8) - s * .92 - u * .9 }] })); }
    if(id === "fix"){ if(v != null) legal(1, `1 in 14: ${vs(R.need)} m`); else triS(sp, "T", F, foot, top, Object.assign({}, lab, { ax:null })); }
    if(live){
      const x14 = -rise * 14, zone = (a, b, c) => { const p = Math.max(F.x + 2, X(a)), q2 = Math.min(F.R - 2, X(b)); if(q2 > p) sp.push(rawS("z" + c, `<rect x="${f1(p)}" y="${f1(Y(0) + 2)}" width="${f1(q2 - p)}" height="${f1(u * .42)}" fill="${c}"/>`, { z:1 })); }; zone(-99, x14, "#86efac"); zone(x14, 0, "#fca5a5");
      triS(sp, "T", F, foot, top, Object.assign({}, lab, { ax:null })); sp.push(txS("runt", X(-run / 2), Y(0) + u * 1.55, `${vs(run)} m`, { c:COL.step, pri:8, alts:[{ x:X(-run / 2), y:Y(0) + u * 2.6 }] }), txS("m14", clamp(X(x14), F.x + u * 2, F.R), Y(0) + u * 2.9, "1 in 14", { c:CM, fs:u * .86, pri:5, alts:[{ x:clamp(X(x14), F.x + u * 2, F.R), y:Y(0) + u * 3.9 }] }), lnS("m14l", [X(x14), Y(0)], [X(x14), Y(0) + u * 2.1], CM, { sw:2, dash:"4 4", z:2 }), hdlS("foot", Pl(foot), cA2, clamp(u * .6, 11, 17)));
    }
    return sp;
  }

  /* ---------------- a roof ---------------- */
  const WALL = 2.4;
  function winRoof(k){ const q = S.q, live = idAt(k) === "live"; return { x0:-1.7, x1:q.w + 2.1, y0:-.7, y1:WALL + (live ? Math.max(q.h, 5) : q.h) + 1.2, ay:.2 }; }
  function sceneRoof(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : { x:q.w / 2, h:q.h }, s = F.s, Pl = p => F.P(p), W = q.w, T = [L.x, WALL + L.h], A = [0, WALL], B = [W, WALL], lw = Math.max(5, u * .34), v = S.votes[id];
    planeS(sp, F, { axes:false, paper:"#f3f9ff", grid:"#e3ecf6" }); groundS(sp, F);
    const o = .32, ov = p => lerp2(T, p, 1 + o / (dist(T, p) || 1)), g = seg(id === "scene" ? e : 1, .3, .95), top = [T[0], WALL + L.h * g], r = (x, y, w, h, f, c) => `<rect x="${f1(F.X(x))}" y="${f1(F.Y(y + h))}" width="${f1(w * s)}" height="${f1(h * s)}" fill="${f}" stroke="${c}" stroke-width="1.8"/>`, win = x => r(x, .7, 1.1, .9, "#cfe8fb", "#8b6a47") + `<path d="M${f1(F.X(x + .55))} ${f1(F.Y(1.6))}V${f1(F.Y(.7))}M${f1(F.X(x))} ${f1(F.Y(1.15))}h${f1(1.1 * s)}" stroke="#8b6a47" stroke-width="1.5"/>`;
    sp.push(rawS("walls", r(0, 0, W, WALL, "#fdf3e4", "#c8a97e") + win(W * .13) + win(W * .87 - 1.1) + r(W / 2 - .42, 0, .84, 1.75, "#2f7f79", "#1f5a56"), { z:0 }));
    sp.push(pgS("gable", [Pl(A), Pl(B), Pl(top)], { fill:"#fbe4d3", c:"none", z:0 }), plS("ra", [Pl(id === "scene" ? A : ov(A)), Pl(top)], "#b4532a", { sw:lw, z:2 }), plS("rb", [Pl(id === "scene" ? B : ov(B)), Pl(top)], "#b4532a", { sw:lw, z:2 }));
    if(id === "card" || id === "scene") return sp;
    const R1 = o2 => triS(sp, "L", F, A, T, Object.assign({ ax:`${vs(L.x)} m`, ay:`${vs(L.h)} m`, pri:7 }, o2 || {})), R2 = o2 => triS(sp, "R", F, T, B, Object.assign({ ax:`${vs(r6(W - L.x))} m`, ay:`${MINUS}${vs(L.h)} m`, c:COL.times, pri:7 }, o2 || {})), a = absR(rat(L.h, L.x)), b = absR(rat(L.h, W - L.x));
    const tag = (key, p, t, tx, c, dir) => { const m = lerp2(Pl(p), Pl(t), .5), f = u * 1.12, wd = txW(tx, f); sp.push(txS(key, m[0] + dir * (wd / 2 + u * 1.1), m[1] - u * .55, tx, { fs:f, c, bg:"#fff", bc:c + "66", pri:8, alts:[{ x:m[0] + dir * (wd / 2 + u * 1.9), y:m[1] - u * 1.3 }, { x:m[0] + dir * (wd / 2 + u * 2.6), y:m[1] + u * .3 }], z:4 })); };
    if(id === "left") R1({ t:e }); if(id === "right"){ R1({ ax:null, ay:null, o:.5 }); R2({ t:e, ay:v != null ? `${MINUS}${vs(L.h)} m` : `${vs(L.h)} m` }); }
    if(id === "right" || id === "same") tag("lt", A, T, ratT(a), COL.step, -1); if(id === "right" && v != null || id === "same") tag("rt", B, T, MINUS + ratT(b), COL.times, 1);
    if(id === "same"){ const c = Math.cos(Math.PI * ease(seg(e, .05, .9))), z = [T[0] + (W - T[0]) * c, WALL]; sp.push(plS("fold", [Pl(T), Pl(z)], COL.times, { sw:lw * .62, z:3 })); }
    if(live){ if(L.x > 0) R1({ mark:false }); if(L.x < W) R2({ mark:false }); tag("lt", A, T, L.x ? ratT(rat(L.h, L.x)) : "undefined", COL.step, L.x ? -1 : 1); tag("rt", B, T, L.x < W ? ratT(rat(-L.h, W - L.x)) : "undefined", COL.times, L.x < W ? 1 : -1); sp.push(hdlS("ridge", Pl(T), "#b4532a", clamp(u * .6, 11, 17))); }
    return sp;
  }

  /* ---------------- a hill on a map, and the same hill from the side ---------------- */
  /* a smooth curve through points that never overshoots them */
  function mono(P){
    const n = P.length, d = [], m = []; for(let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); m.push(d[0]); for(let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]);
    return x => { if(x <= P[0][0]) return P[0][1]; if(x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while(x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t * (3 - 2 * t), b = t * (1 - t) * (1 - t), c = t * t * (t - 1); return P[i][1] * (1 - a) + P[i + 1][1] * a + h * (b * m[i] + c * m[i + 1]); };
  }
  let HILL = null;
  function hillOf(q){
    const sig = qSig(q); if(HILL && HILL.sig === sig) return HILL; const xB = q.x0 + q.run, W = xB + 3.3, n = q.n, C = [], l1 = xB + .5, r1 = l1 + .95, d = (W - .35 - r1) / (n + 2);
    for(let i = -1; i <= n + 1; i++){ const l = i < 0 ? Math.max(.35, q.x0 - 1.05) : i > n ? l1 : q.x0 + q.at[i], r = r1 + (n + 1 - i) * d; C.push({ i, h:q.hA + 20 * i, l, r }); }
    const w0 = C[0].r - C[0].l; C.forEach(c => { c.ry = 1.72 * Math.pow((c.r - c.l) / w0, .82); });
    const top = (l1 + r1) / 2, P = [[-.6, q.hA - 34]].concat(C.map(c => [c.l, c.h]), [[top, q.hA + 20 * (n + 1) + 8]], C.slice().reverse().map(c => [c.r, c.h]), [[W + .6, q.hA - 34]]);
    return HILL = { sig, W, xB, C, g:mono(P), H:q.hA + 20 * (n + 1) + 8 };
  }
  const MAPH = 4.15;
  function mapLay(k){
    const q = S.q, H = hillOf(q), b = boxAt(k), u = G.u, sec = H.H / 100 + .25, gap = u * 1.5, U = Math.min(b.w / H.W, G.card ? b.h / MAPH : (b.h - gap - u * 1.7) / (MAPH + sec)), w = U * H.W, x = b.x + (b.w - w) / 2, all = U * (MAPH + sec) + gap + u * 1.7, y0 = b.y + Math.max(0, (b.h - all) / 2), solo = b.y + Math.max(0, (b.h - U * MAPH) / 2), z = atS(k, "side") ? 1 : 0;
    const at = z => { const y = lerp(solo, y0, z); return { M:plotF({ x, y, w, h:U * MAPH }, { x0:0, x1:H.W, y0:-MAPH / 2, y1:MAPH / 2 }), F:plotF({ x, y:y + U * MAPH + gap, w, h:U * sec }, { x0:0, x1:H.W, y0:0, y1:sec }), U }; };
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; if(G.e < 1 && idAt(k) === "side") return at(ease(seg(G.e, 0, .22))); return at(z);
  }
  function sceneMap(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, H = hillOf(q), { M, F, U } = mapLay(k), live = id === "live", L = live ? needLive() : { a:q.x0, b:H.xB }, seen = atS(k, "side"), v = S.votes[id];
    /* the map */
    const ringPt = (c, t) => [(c.l + c.r) / 2 + (c.r - c.l) / 2 * Math.cos(t) + .1 * Math.sin(t) * Math.sin(t) * Math.cos(t + q.seed), c.ry * Math.sin(t) * (1 + .1 * Math.sin(2 * t + q.seed) - .05 * Math.cos(3 * t))];
    const ring = c => { let p = ""; for(let i = 0; i <= 72; i++) p += (i ? "L" : "M") + M.P(ringPt(c, i / 72 * 2 * Math.PI)).map(f1).join(" "); return p + "Z"; };
    let h = `<rect x="${f1(M.x)}" y="${f1(M.y)}" width="${f1(M.w)}" height="${f1(M.h)}" rx="${f1(u * .4)}" fill="#f3f7e4"/>`; const grow = id === "map" ? e : 1, FL = ["#e9f1cf", "#e0ebbd", "#d6e3ab", "#ccda99", "#c6d08c", "#c6c484", "#c9ba80", "#cdb081"];
    H.C.forEach((c, i) => { const o = seg(grow, i / (H.C.length + 2), (i + 2) / (H.C.length + 2)); if(o > 0) h += `<path d="${ring(c)}" fill="${FL[i]}" stroke="#a16207" stroke-width="${f1(Math.max(1.4, u * .1))}" opacity="${o.toFixed(2)}"/>`; });
    let gl = ""; for(let x = 0; x <= H.W; x++) gl += `M${f1(M.X(x))} ${f1(M.y)}V${f1(M.B)}`; for(let y = -2; y <= 2; y++) gl += `M${f1(M.x)} ${f1(M.Y(y))}H${f1(M.R)}`; h += `<path d="${gl}" stroke="#64748b" stroke-width="1" opacity=".22" fill="none"/><path d="M${f1(M.x + 3)} ${f1(M.Y(0))}H${f1(M.R - 3)}" stroke="#334155" stroke-width="1.6" stroke-dasharray="6 5" opacity=".6"/><rect x="${f1(M.x)}" y="${f1(M.y)}" width="${f1(M.w)}" height="${f1(M.h)}" rx="${f1(u * .4)}" fill="none" stroke="#a3b18a" stroke-width="2"/>`;
    const bx = M.x + u * .7, bw = U; h += `<g><rect x="${f1(bx - u * .35)}" y="${f1(M.B - u * 2.05)}" width="${f1(bw + u * .7)}" height="${f1(u * 1.75)}" rx="${f1(u * .3)}" fill="#fff" opacity=".88"/><path d="M${f1(bx)} ${f1(M.B - u * .95)}v${f1(u * .3)}h${f1(bw)}v${f1(-u * .3)}" fill="none" stroke="#334155" stroke-width="2"/><text x="${f1(bx + bw / 2)}" y="${f1(M.B - u * 1.08)}" font-size="${f1(u * .74)}" text-anchor="middle" class="ui" fill="#334155">100 m</text></g>`;
    sp.push(rawS("map", h, { z:0, keep:{ x0:bx - u * .3, x1:bx + bw + u * .3, y0:M.B - u * 2, y1:M.B - u * .3 } }));
    /* each contour's height, written on it near the top of the map; B's own height isn't given away */
    if(grow >= 1){ const used = [[M.X(L.a), `A ${q.hA} m`], [M.X(L.b), `B ${R.hB} m`]].map(([x, t]) => { const w = txW(t, u) / 2 + u * .3; return { x0:x - w, x1:x + w, y0:M.Y(0) - u * .4, y1:M.Y(0) + u * 1.75 }; }); H.C.forEach((c, i) => { if(id === "map" && v == null && c.h >= R.hB - 20) return; const w = txW(String(c.h), u * .74) / 2 + u * .22; for(const a of [.58, .64, .52, .7, .46, .76, .4, .82, .34, .88, 1.36, 1.44, 1.52]){ const p = M.P(ringPt(c, Math.PI * a)), b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - u * .5, y1:p[1] + u * .5 }; if(b.y0 < M.y + 2 || b.y1 > M.B - 2 || used.some(z => hitB(z, b))) continue; used.push(b); sp.push(txS("c" + i, p[0], p[1] + u * .26, String(c.h), { fs:u * .74, c:"#854d0e", bg:FL[i], fix:true, pri:2, z:2, own:true })); break; } }); }
    const PM = x => [M.X(x), M.Y(0)], hA = H.g(L.a), hB = H.g(L.b), pa = PM(L.a), pb = PM(L.b);
    if(id === "close" && v != null){ let best = 0; for(let i = 1; i < q.n; i++) if(q.at[i + 1] - q.at[i] < q.at[best + 1] - q.at[best]) best = i; const a = PM(q.x0 + q.at[best]), b = PM(q.x0 + q.at[best + 1]); sp.push(rawS("tight", `<rect x="${f1(a[0] - 3)}" y="${f1(M.Y(.55))}" width="${f1(b[0] - a[0] + 6)}" height="${f1(U * 1.1)}" rx="6" fill="rgba(249,115,22,.28)" stroke="${COL.step}" stroke-width="2.4"/>`, { z:1 })); }
    /* the hill from the side */
    if(seen){
      const t = id === "side" ? e : 1, X1 = lerp(0, H.W, seg(t, .3, .98)), P = []; let s = `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" fill="#f8fbff"/>`, gr = ""; for(let x = 0; x <= H.W; x++) gr += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; for(let y = 0; y <= F.y1; y++) gr += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; s += `<path d="${gr}" stroke="#dbe3ee" stroke-width="1" fill="none"/>`;
      for(let i = 0; i <= 120; i++){ const x = X1 * i / 120; P.push([F.X(x), F.Y(H.g(x) / 100)]); } if(X1 > .02) s += `<path d="M${f1(F.x)} ${f1(F.B)}L${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}V${f1(F.B)}Z" fill="#cfe3b0"/><path d="M${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="#5b8a3a" stroke-width="${f1(Math.max(2.6, u * .17))}"/>`;
      s += `<path d="M${f1(F.x)} ${f1(F.B)}H${f1(F.R)}" stroke="#334155" stroke-width="2"/><text x="${f1(F.x + u * .3)}" y="${f1(F.B + u * .95)}" font-size="${f1(u * .74)}" class="ui" fill="#64748b">sea level</text>` + (F.y1 > 1 ? `<text x="${f1(F.x + u * .3)}" y="${f1(F.Y(1) - u * .25)}" font-size="${f1(u * .74)}" class="ui" fill="#64748b">100 m up</text>` : "");
      sp.push(rawS("side", s, { z:0, o:id === "side" ? seg(e, .12, .25) : 1 })); if(id === "side" || id === "tri") H.C.slice(1, q.n + 2).forEach((c, i) => { const o = id === "side" ? seg(e, .3 + .6 * c.l / H.W, .36 + .6 * c.l / H.W) : .5; if(o > 0) sp.push(Object.assign(lnS("dr" + i, PM(c.l), F.P([c.l, c.h / 100]), "#a16207", { sw:1.6, dash:"3 4", z:1, o, soft:true }), { fi:[0, .01] })); });
      const A = F.P([L.a, hA / 100]), B = F.P([L.b, hB / 100]), o = id === "side" ? seg(e, .9, 1) : 1; if(!live && id !== "side" || live){ const I = intFacts([L.a, r6(hA / 100)], [L.b, r6(hB / 100)]), rr = (Math.round(hB) - Math.round(hA)) * (L.b < L.a ? -1 : 1); if(I.run > .02) triS(sp, "T", F, I.L, I.N, { t:id === "tri" ? e : 1, ax:`${vs(Math.round(I.run * 100))} m`, ay:rr ? `${vs(rr)} m` : null, mark:false, pri:8, fs:u * .92 }); sp.push(plS("AB", [A, B], COL.line, { sw:Math.max(3.2, u * .22), z:2 })); }
      sp.push(dotS("A2", A, CA, u * .32, { z:4, o }), dotS("B2", B, CB, u * .32, { z:4, o }), txS("A2t", A[0] - u * .7, A[1] - u * .3, "A", { c:CA, pri:6, o, alts:[{ x:A[0], y:A[1] - u * .6 }, { x:A[0] - u * .8, y:A[1] + u * .8 }] }), txS("B2t", B[0] + u * .2, B[1] - u * .6, "B", { c:CB, pri:6, o, alts:[{ x:B[0] - u * .8, y:B[1] - u * .2 }, { x:B[0] + u * .8, y:B[1] }] }));
      if(live) sp.push(lnS("la", pa, A, CA, { sw:1.8, dash:"4 4", z:1, soft:true }), lnS("lb", pb, B, CB, { sw:1.8, dash:"4 4", z:1, soft:true }), hdlS("sa", pa, CA, clamp(u * .56, 10, 16)), hdlS("sb", pb, CB, clamp(u * .56, 10, 16)));
    }
    const nt = grow < 1 ? seg(grow, .8, 1) : 1; sp.push(dotS("A", pa, CA, u * .36, { z:4, o:nt }), dotS("B", pb, CB, u * .36, { z:4, o:nt }), txS("At", pa[0], pa[1] + u * 1.35, id === "map" || id === "close" ? `A ${q.hA} m` : "A", { c:CA, pri:7, bg:"#ffffffd9", o:nt, alts:[{ x:pa[0], y:pa[1] - u * .7 }] }), txS("Bt", pb[0], pb[1] + u * 1.35, id === "map" && v != null || id === "close" ? `B ${R.hB} m` : "B", { c:CB, pri:7, bg:"#ffffffd9", o:nt, alts:[{ x:pb[0], y:pb[1] - u * .7 }] }));
    return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  /* real gradients to compare with: the ramp is AS 1428.1; the street is Guinness World Records' (34.8%); the railway is 52° (tan 52° = 1.28); the ladder is SafeWork NSW's 4 up for 1 out */
  const REFS = {
    ramp:{ m:1 / 14, s:"access ramp, 1 in 14", t:"An access ramp", d:"Up 1 for every 14 across: the steepest allowed for an access ramp longer than 1.9 m (AS 1428.1)." },
    street:{ m:.348, s:"Baldwin Street, 0.35", t:"The steepest street", d:"Baldwin Street in Dunedin, New Zealand. Its gradient is 34.8% at the steepest part, says Guinness World Records." },
    rail:{ m:1.28, s:"Scenic Railway, 1.28", t:"The Scenic Railway", d:"The railway at Katoomba goes down at 52°. That is a gradient of about 1.28: steeper than 1 for every 1." },
    ladder:{ m:4, s:"ladder, 4", t:"A ladder", d:"SafeWork NSW: the foot goes 1 m out for every 4 m of height. A gradient can be more than 1." }
  };
  /* round the dial, stop where run and rise are whole numbers, and halfway between the axes */
  const STOPS = [0, Math.atan2(3, 4), Math.PI / 4, Math.atan2(4, 3), Math.PI / 2].flatMap((a, i) => [0, 1, 2, 3].map(n => a + n * Math.PI / 2)).map(a => r6(a * 180 / Math.PI)).filter((a, i, z) => a < 359.9 && z.indexOf(a) === i).sort((a, b) => a - b);
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    return S.live = twoP(q) || q.kind === "city" ? { A:R.A.slice(), B:R.B.slice(), tri:[R.L[0], r6(R.L[0] + Math.max(1, Math.round(R.run / 2)))], made:[], ref:null, circ:false, app:false }
      : q.kind === "back" ? { A:q.A.slice(), app:false } : q.kind === "two" ? { top:q.b.slice(), found:[], all:false } : q.kind === "flat" ? { th:STOPS[1] } : q.kind === "ramp" ? { run:q.run, rise:q.rise } : q.kind === "roof" ? { x:q.w / 2, h:q.h }
      : q.kind === "map" ? { a:q.x0, b:r6(q.x0 + q.run) } : q.kind === "which" ? { P:q.P.slice(), Q:q.Q.slice() } : {};
  }
  function liveI(){ const L = needLive(), q = S.q; if(q.kind === "back") return intFacts(L.A, [r6(2 * q.M[0] - L.A[0]), r6(2 * q.M[1] - L.A[1])]); return intFacts(L.A, L.B); }

  /* the same two points, another question; and the same thing in a graphing app */
  const nextQ = t => `<div class="tryL">The same two points</div><div class="ovBtns">${[[1, "How steep?"], [2, "Halfway"], [3, "How far?"]].filter(x => x[0] !== t).map(([n, w]) => chip("tab", n, w + " ▸")).join("")}${chip("app", 1, "On a grapher")}</div>`;
  function appCard(I, t){
    const p = a => `(${a[0]},${a[1]})`, n = v => v < 0 ? `(${v})` : v, row = (c, r) => `<div class="cd"><code>${c}</code><span>${r}</span></div>`, G1 = row(`(${I.B[1]}-${n(I.A[1])})/(${I.B[0]}-${n(I.A[0])})`, I.up ? "undefined" : decE(I.m.v)), M1 = row("midpoint(A,B)", PT(I.M)), D1 = row("distance(A,B)", decE(I.d));
    return `<div class="vHead">Check it on a grapher</div><div class="ovBtns"><button type="button" class="ovChip go" data-act="ours" data-v="${t}">Our grapher ▸</button></div><div class="tryL">Or type these into Desmos</div>${row(`A=${p(I.A)}`, "")}${row(`B=${p(I.B)}`, "")}${t === 1 || t === 4 ? G1 + M1 + D1 : t === 2 ? M1 + G1 + D1 : D1 + M1 + G1}<div class="ovBtns"><a class="ovChip" href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Open Desmos ↗</a>${chip("app", 0, "Back")}</div>`;
  }
  /* the same two points in our own grapher, opened beside the tool, with the part this tab is about switched on */
  function toGrapher(I, t){
    const m = Math.max(10, ...[...I.A, ...I.B].map(v => Math.abs(v) * 1.15)), pt = (n, a) => ["e", `${n}(${a[0]}, ${a[1]})`, 0, 0], rows = [pt("A", I.A), pt("B", I.B), ["e", "AB", 1, 0, t === 4 ? { rr:1, md:1, le:1 } : t === 1 ? { rr:1 } : t === 2 ? { md:1 } : { rr:1, le:1 }]];
    if(window.MMTBeside) MMTBeside.open("grapher", rows, { a:m, b:m });
  }
  function spotCard(){ const g = S.votes.spot, b = S.q.kind === "back" ? "B" : "halfway"; return `<div class="vHead">${b === "B" ? "Where is B?" : "Where is halfway?"}</div>${vsay(g ? `Your guess: <b class="cUnk">${PT(g)}</b>` : "Click on the board.", "ask")}`; }
  function anyCard(){
    const L = needLive(), R = S.R, w = r6(Math.abs(L.tri[1] - L.tri[0])), h = r6(R.m.v * w), rows = L.made.slice(-4);
    return tiles([tile("run", decS(w), "cTimes"), tile("rise", decS(h), "cTimes"), tile("gradient", ratT(R.m), "cG")]) + (rows.length ? `<table class="tb"><tr><th>run</th><th>rise</th><th>rise ÷ run</th></tr>${rows.map(([a, b]) => `<tr><td>${decS(a)}</td><td>${decS(b)}</td><td>${ratT(R.m)}</td></tr>`).join("")}</table>` : vsay("Drag either purple point along the line.")) + (L.made.length > 1 ? vsay("The triangle grows and shrinks. The gradient stays the same.", "good") : "");
  }
  function liveOne(){
    const L = needLive(), I = liveI(); if(L.app) return appCard(I, 1); const r = L.ref ? REFS[L.ref] : null;
    const m = I.up ? `${FR(vs(I.rise), 0)} <span class="cUnk">undefined</span>` : `${FR(vs(I.rise), vs(I.run))} = ${I.lev ? "0" : ratH(I.m)}${!I.lev && I.m.d !== 1 && S.set.form !== "dec" ? ` <small>${decE(I.m.v)}</small>` : ""}`, w = I.up ? "Upright: it never goes across." : I.lev ? "Level: up 0 for every 1 across." : `${I.rise > 0 ? "Up" : "Down"} ${ratT(absR(I.m))} for every 1 across.`;
    return `<div class="bigN">${m}</div>${vsay(r ? r.d : w)}<div class="tryL">How steep is…</div><div class="ovBtns">${Object.keys(REFS).map(k => `<button type="button" class="ovChip${L.ref === k ? " on" : ""}" data-act="ref" data-v="${k}">${REFS[k].t}</button>`).join("")}</div>${nextQ(1)}`;
  }
  function matchCard(){
    const L = needLive(), R = S.R, [r, h] = L.top, m = rat(h, r), same = Math.abs(m.v - R.a.v) < 1e-9, all = twinsOf(S.q.a), n = L.found.length;
    return tiles([tile("ramp A", ratH(R.a), "cT"), tile("purple ramp", `${ratH(m)}`, same ? "cG" : "cTimes")]) + vsay(same ? "Just as steep ✓" : `${m.v > R.a.v ? "Steeper" : "Not as steep"}: ${decS(m.v)} is ${m.v > R.a.v ? "more" : "less"} than ${decS(R.a.v)}.`, same ? "good" : "") + `<div class="tryL">Found: ${n} of ${all.length}</div><div class="fnd">${L.found.map(p => `<span>${p[0]} across, ${p[1]} up</span>`).join("") || "<i>none yet</i>"}</div>${n >= 2 || L.all ? vsay("Look at the tops of the ramps. They are all on one straight line.", "ask") : ""}<div class="ovBtns">${chip("all", 1, L.all ? "Hide them" : "Show them all")}</div>`;
  }
  function dialCard(){
    const L = needLive(), a = L.th, x = r6(DIAL * Math.cos(a * Math.PI / 180)), y = r6(DIAL * Math.sin(a * Math.PI / 180)), up = Math.abs(x) < 1e-6, s = x < 0 ? -1 : 1, run = Math.abs(x), rise = y * s, m = up ? NaN : rise / run, t = ((a % 180) + 180) % 180;
    const w = up ? "Upright: the run is 0, so there is no gradient." : Math.abs(m) < 1e-6 ? "Level: a gradient of 0." : t === 45 ? "1 up for every 1 across." : t === 135 ? "1 down for every 1 across." : t > 80 && t < 90 ? "Nearly upright: a very large gradient." : t > 90 && t < 100 ? "Just past upright: a very large negative gradient. So there is no one number the upright one could have." : m > 0 ? "Going up from left to right." : "Going down from left to right.";
    return tiles([tile("run", decS(run), "cStep"), tile("rise", decS(rise), "cStep"), tile("gradient", up ? "–" : decS(m), up ? "cUnk" : "cG")]) + vsay(w, up ? "ask" : "") + `<div class="tryL">Turn to</div><div class="ovBtns">${[[0, "level"], [45, "1 for 1"], [84, "nearly up"], [90, "upright"], [96, "just past"], [135, "−1"]].map(([v, t2]) => chip("dial", v, t2, a === v ? " on" : "")).join("")}</div>`;
  }
  function rampCard(){
    const L = needLive(), n = L.run / L.rise, ok = n >= 14 - 1e-9;
    return tiles([tile("rise", vs(L.rise) + " m", "cStep"), tile("run", vs(L.run, 1) + " m", "cStep"), tile("1 in …", vs(n, 1), ok ? "cG" : "cM")]) + vsay(ok ? "No steeper than 1 in 14 ✓" : `Too steep. For a rise of ${vs(L.rise)} m the run has to be at least ${vs(r6(L.rise * 14), 1)} m.`, ok ? "good" : "bad") + waysT(rat(L.rise, L.run), {}) + `<div class="ovBtns">${chip("rise", -.1, "Lower the door", "", L.rise <= .2)}${chip("rise", .1, "Raise the door", "", L.rise >= .7)}</div>`;
  }
  function roofCard(){
    const L = needLive(), W = S.q.w, a = L.x ? L.h / L.x : NaN, b = L.x < W ? L.h / (W - L.x) : NaN, k = a / b, f = (h, w, s) => w ? `${FR((s < 0 ? MINUS : "") + vs(h), vs(w))}` : "–";
    return tiles([tile("left side", f(L.h, L.x, 1), "cStep"), tile("right side", f(L.h, r6(W - L.x), -1), "cTimes")]) + `<table class="tb"><tr><td>${isFinite(a) ? decS(a) : "undefined"}</td><td>${isFinite(b) ? MINUS + decS(b) : "undefined"}</td></tr></table>` + vsay(!isFinite(k) || k === 0 ? "One side is a wall: straight up." : Math.abs(k - 1) < 1e-9 ? "Just as steep, in opposite directions." : `The ${k > 1 ? "left" : "right"} side is ${vs(k > 1 ? k : 1 / k, 1)} times as steep.`, Math.abs(k - 2) < 1e-9 || Math.abs(k - .5) < 1e-9 ? "good" : "");
  }
  function mapCard(){
    const L = needLive(), H = hillOf(S.q), x0 = Math.min(L.a, L.b), x1 = Math.max(L.a, L.b), h0 = Math.round(H.g(x0)), h1 = Math.round(H.g(x1)), run = Math.round((x1 - x0) * 100), rise = h1 - h0;
    return tiles([tile("run", run + " m", "cStep"), tile("rise", (rise < 0 ? MINUS : "") + Math.abs(rise) + " m", "cStep"), tile("gradient", run ? decS(r6(rise / run)) : "–", "cG")]) + vsay(run && rise ? `${rise > 0 ? "Up" : "Down"} 1 m for every ${vs(run / Math.abs(rise), 1)} m across.` : "The same height at both ends.") + (run && rise ? waysT(rat(rise, run), {}).replace(/<tr><th>Maths.*?<\/tr>/, "") : "") + `<div class="ovBtns">${chip("hill", 0, "Steepest 100 m")}${chip("hill", 1, "A to B again")}</div>`;
  }
  function liveMid(){
    const L = needLive(), I = liveI(); if(L.app) return appCard(I, 2); const c = L.circ, ln = I.lev || I.up;
    return `<div class="lines"><div>${LV("x")}: ${meanH(I.A[0], I.B[0])}</div><div>${LV("y")}: ${meanH(I.A[1], I.B[1])}</div></div><div class="bigN cG">M${PT(I.M)}</div>${c ? vsay(ln ? "M is the centre of the circle and AB is a diameter." : "The circle goes through the corner of the triangle too: M is the same distance from all three.") : ""}<div class="ovBtns">${tog("circ", c, "Circle through A and B")}</div>${nextQ(2)}`;
  }
  function liveBack(){ const I = liveI(), M = I.M, dx = r6(M[0] - I.A[0]), dy = r6(M[1] - I.A[1]); return `<div class="lines"><div><b class="cStart">A</b>${PT(I.A)}</div><div><b class="cG">M</b>${PT(M)}</div><div><b class="cT">B</b>${PT(I.B)}</div></div>${vsay(`From A to M: ${vs(Math.abs(dx))} ${dx < 0 ? "left" : "right"}, ${vs(Math.abs(dy))} ${dy < 0 ? "down" : "up"}. From M to B: the same again.`)}${vsay("When A goes one way, B goes the opposite way.", "ask")}`; }
  function liveDist(){
    const L = needLive(), I = liveI(), q = S.q; if(L.app) return appCard(I, 3); const wh = whole(I.d2);
    if(q.at){ const sum = r6(I.w + I.h), sv = sum - I.d; return tiles([tile("walking", vs(sum), "cStep"), tile("flying", vs(I.d, 1), "cG"), tile("saves", vs(sv, 1), "cTimes")]) + vsay(I.lev || I.up ? "Along one street: flying is no shorter." : `${SQ(vs(I.w))} + ${SQ(vs(I.h))} = ${vs(I.d2)}, so the drone flies ${wh ? "" : "about "}${vs(I.d, 1)} blocks. That is ${Math.round(sv / sum * 100)}% less.`); }
    const n = L.circ ? (() => { let c = 0; for(let x = -Math.floor(I.d); x <= I.d; x++) for(let y = -Math.floor(I.d); y <= I.d; y++) if(Math.abs(x * x + y * y - I.d2) < 1e-6) c++; return c; })() : 0;
    return `<div class="lines"><div>${SQ(LV("d"))} = ${SQ(vs(I.w))} + ${SQ(vs(I.h))} = ${vs(I.d2)}</div></div><div class="bigN cG">${LV("d")} = ${dH(I.d2)}</div>${L.circ ? vsay(`Every point on the circle is this far from A. ${n} of them are where grid lines cross.`) : ""}<div class="ovBtns">${tog("circ", L.circ, "Everywhere this far from A")}</div>${nextQ(3)}`;
  }
  function whichCard(){ const L = needLive(), p = L.P[0] ** 2 + L.P[1] ** 2, r = L.Q[0] ** 2 + L.Q[1] ** 2, s = z => `${SQ(vs(Math.abs(z[0])))} + ${SQ(vs(Math.abs(z[1])))}`; return `<div class="lines"><div><b class="cStart">P</b>: ${s(L.P)} = ${vs(p)}</div><div><b class="cTimes">Q</b>: ${s(L.Q)} = ${vs(r)}</div></div>${vsay(p === r ? (eqP(L.P, L.Q) ? "They are the same point." : "The same distance from O ✓") : `${p < r ? "P" : "Q"} is closer to O.`, p === r && !eqP(L.P, L.Q) ? "good" : "")}`; }
  function liveForm(){
    const L = needLive(), I = liveI(), A = I.A, B = I.B; if(L.app) return appCard(I, 4); const run = r6(B[0] - A[0]), rise = r6(B[1] - A[1]), a = i => C1(neg(A[i])), b = i => C2(vs(B[i])), m = rat(rise, run);
    return `<div class="lines fm"><div>${LV("m")} = ${FR(`${b(1)} ${MINUS} ${a(1)}`, `${b(0)} ${MINUS} ${a(0)}`)} = <span class="cG">${run === 0 ? `<span class="cUnk">undefined</span>` : ratH(m)}</span></div><div>M = <span class="nw">(${FR(`${C1(vs(A[0]))} + ${C2(neg(B[0]))}`, 2)}, ${FR(`${C1(vs(A[1]))} + ${C2(neg(B[1]))}`, 2)})</span><br><span class="eq2">= <span class="cG">${PT(I.M)}</span></span></div><div>${LV("d")} = ${RAD(`${SQ(neg(run))} + ${SQ(neg(rise))}`)} = <span class="cG">${dH(I.d2)}</span></div></div><div class="ovBtns">${chip("swap", 1, "Swap A and B")}${chip("app", 1, "On a grapher")}</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const spotOn = () => !!(S.q && ST[S.step] && ST[S.step].spot);
  function handDown(p){
    if(spotOn()){ const F = planeAt(S.step); if(p[0] < F.x || p[0] > F.R || p[1] < F.y || p[1] > F.B) return false; S.drag = { k:"spot" }; handMove(p); return true; }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const k = S.drag && S.drag.k; if(!k) return;
    if(k === "sa" || k === "sb"){ const L = needLive(), { M } = mapLay(S.step), x = r6(clamp(Math.round(M.ix(p[0]) * 20) / 20, .3, hillOf(S.q).W - .3)); if(k === "sa") L.a = x; else L.b = x; return; }
    const F = planeAt(S.step);
    if(k === "spot"){ const g = snapP(F, p, .5); g[0] = clamp(g[0], Math.ceil(F.x0 * 2) / 2, Math.floor(F.x1 * 2) / 2); g[1] = clamp(g[1], Math.ceil(F.y0 * 2) / 2, Math.floor(F.y1 * 2) / 2); S.votes.spot = g; REST.clear(); hintKey = ""; return; }
    const L = needLive(), q = S.q, lo = S.set.quad === "first" || q.at ? 0 : -99, z = snapP(F, p, 1), at = [clamp(z[0], Math.max(lo, Math.ceil(F.x0 + .4)), Math.floor(F.x1 - .4)), clamp(z[1], Math.max(lo, Math.ceil(F.y0 + .4)), Math.floor(F.y1 - .4))];
    if(k === "hA"){ if(q.kind === "back"){ const b = [2 * q.M[0] - at[0], 2 * q.M[1] - at[1]]; if(!eqP(at, q.M) && b[0] > F.x0 && b[0] < F.x1 && b[1] > F.y0 && b[1] < F.y1) L.A = at; } else if(!eqP(at, L.B)) L.A = at; }
    else if(k === "hB"){ if(q.kind === "flat"){ let a = Math.atan2(F.iy(p[1]) - q.A[1], F.ix(p[0]) - q.A[0]) * 180 / Math.PI; a = (a + 360) % 360; const n = STOPS.concat([360]).reduce((p, x) => Math.abs(x - a) < Math.abs(p - a) ? x : p); L.th = Math.abs(a - n) < 2 ? n % 360 : Math.round(a); } else if(!eqP(at, L.A)) L.B = at; }
    else if(k === "h1" || k === "h2"){ const i = k === "h1" ? 0 : 1, I = S.R, a = rayEnd(F, I.L, I.m.v, -1), b = rayEnd(F, I.L, I.m.v, 1), x = clamp(Math.round(F.ix(p[0]) * 2) / 2, Math.ceil(a[0] * 2) / 2, Math.floor(b[0] * 2) / 2); if(Math.abs(x - L.tri[1 - i]) > .4) L.tri[i] = x; }
    else if(k === "top"){ L.top = [clamp(z[0], 1, MAXR[0]), clamp(z[1], 1, MAXR[1])]; }
    else if(k === "foot") L.run = r6(clamp(Math.round(-F.ix(p[0]) * 10) / 10, .4, 10.2));
    else if(k === "ridge"){ L.x = clamp(Math.round(F.ix(p[0]) * 2) / 2, 0, q.w); L.h = clamp(Math.round((F.iy(p[1]) - WALL) * 2) / 2, .5, 5); }
    else if(k === "hP" || k === "hQ"){ if(!eqP(at, [0, 0])) L[k[1]] = at; }
  }
  function handUp(){
    const L = S.live, k = S.drag && S.drag.k; if(!L) return;
    if(k === "h1" || k === "h2"){ const w = r6(Math.abs(L.tri[1] - L.tri[0])), z = L.made[L.made.length - 1]; if(!z || z[0] !== w) L.made.push([w, r6(S.R.m.v * w)]); }
    if((k === "hA" || k === "hB") && L.w1 && S.q.kind !== "flat") zoomTo();
    if(k === "top"){ const [r, h] = L.top, a = S.q.a; if(h * a[0] === r * a[1] && !eqP(L.top, a) && !L.found.some(p => eqP(p, L.top))) L.found.push(L.top.slice()); }
  }
  function handOver(p){ return spotOn() ? "cross" : liveOn() && hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(act === "tab"){ setMode(+v); return; } if(!liveOn()) return; const L = needLive(), q = S.q;
    if(act === "ref") L.ref = L.ref === v ? null : v; else if(act === "app") L.app = v === "1"; else if(act === "ours"){ toGrapher(liveI(), +v); return; } else if(act === "circ"){ L.circ = !L.circ; zoomTo(); } else if(act === "all") L.all = !L.all;
    else if(act === "dial"){ goLive({ th:+v }, 600); return; } else if(act === "rise") L.rise = r6(clamp(L.rise + +v, .2, .7)); else if(act === "swap"){ const a = L.A; L.A = L.B; L.B = a; }
    else if(act === "hill"){ const H = hillOf(q); let a = q.x0, b = r6(q.x0 + q.run); if(v === "0"){ let best = -1; for(let x = .3; x + 1 <= H.W - .3; x += .05){ const m = Math.abs(H.g(x + 1) - H.g(x)); if(m > best + 1e-9){ best = m; a = r6(Math.round(x * 20) / 20); } } b = r6(a + 1); } goLive({ a, b }, 800); return; }
    draw();
  }
  function dynText(){ return null; }
  function runStep(){ return false; }
  function liveKey(e){ if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d || S.q.kind !== "flat") return false; const L = needLive(); L.th = (Math.round(L.th) + d * 3 + 360) % 360; draw(); return true; }

  /* ---------------- the scene of a step, and the question card ---------------- */
  function sceneRaw(k){
    const q = S.q; G.hits = [];
    return q.kind === "two" ? sceneTwo(k) : q.kind === "flat" ? sceneFlat(k) : q.kind === "sort" ? sceneSort(k) : q.kind === "ramp" ? sceneRamp(k) : q.kind === "roof" ? sceneRoof(k) : q.kind === "map" ? sceneMap(k) : q.kind === "which" ? sceneWhich(k) : q.kind === "back" ? sceneBack(k) : sceneInt(k);
  }
  function cardParts(){
    const q = S.q, R = S.R, AB = twoP(q) || q.kind === "city" ? `${PN("A", R.A)} to ${PN("B", R.B)}` : "", nw = s => `<span class="nw">${s}</span>`, two = AB && `${nw(PN("A", R.A))} and ${nw(PN("B", R.B))}`, s = q.same ? "The same two points" : null, wide = innerWidth > 700, fig = (H, u) => cardFig(560, H, u || 15);
    if(q.kind === "one") return { t:"How steep?", s:s || "One interval", slot:`How steep is the interval from ${nw(PN("A", R.A))} to ${nw(PN("B", R.B))}?`, fig:fig(290), note:"How far up or down does it go for every 1 across?" };
    if(q.kind === "two") return { t:"Which is steeper?", s:"Two ramps", slot:`Ramp A goes ${vs(q.a[0])} m across and ${vs(q.a[1])} m up. Ramp B goes ${vs(q.b[0])} m across and ${vs(q.b[1])} m up.`, fig:fig(230), note:"Which one is steeper? How could you be sure?" };
    if(q.kind === "flat") return { t:"Level and upright", s:"Two special intervals", slot:"What is the gradient of a level interval? What about an upright one?", fig:fig(270), note:"Watch what happens to rise ÷ run on the way there." };
    if(q.kind === "sort") return { t:"What kind of gradient?", s:"Five intervals", slot:"Positive, negative, zero or undefined?", fig:fig(300, 14), note:"Read each one from left to right." };
    if(q.kind === "ramp") return { t:"An access ramp", s:"In real life", slot:`A doorway is ${vs(q.rise)} m above the path. A ramp with a run of ${vs(q.run)} m goes up to it.`, fig:fig(230, 14), note:"Is the ramp too steep?" };
    if(q.kind === "roof") return { t:"A roof", s:"In real life", slot:`The walls of a house are ${vs(q.w)} m apart. The ridge of the roof is ${vs(q.h)} m higher than the walls.`, fig:fig(250, 14), note:"What is the gradient of each side of the roof?" };
    if(q.kind === "map") return { t:"A hill on a map", s:"In real life", slot:"How steep is the hill from A to B?", fig:fig(250, 14), note:"The map shows the hill from above. The lines show its height." };
    if(q.kind === "back") return { t:"The other end", s:"Work backwards", slot:`${nw(PN("M", q.M))} is the midpoint of AB. One end is ${nw(PN("A", q.A))}. Where is B?`, fig:fig(290), note:"What does halfway tell you about the two halves?" };
    if(q.tab === 2) return { t:"Halfway", s:s || (q.kind === "level" ? "One interval" : "One interval"), slot:`Which point is halfway between ${two}?`, fig:fig(290), note:"Could you find it without measuring?" };
    if(q.kind === "city") return { t:"Streets and drones", s:"Seen from above", slot:`${cap(q.at[1])} is ${vs(R.w)} blocks east and ${vs(R.h)} blocks ${q.B[1] > q.A[1] ? "north" : "south"} of ${q.at[0]}.`, fig:fig(280, 14), note:"How far is it to walk? How far for a drone that flies straight there?" };
    if(q.kind === "which") return { t:"Which is closer?", s:"To the origin", slot:`Which is closer to the origin: ${nw(PN("P", q.P))} or ${nw(PN("Q", q.Q))}?`, fig:fig(290), note:"In a straight line, not along the grid." };
    if(q.tab === 3) return { t:"How far?", s:s || "One interval", slot:`How far is it from ${nw(PN("A", R.A))} to ${nw(PN("B", R.B))}, in a straight line?`, fig:fig(290), note:"Longer than going across? Longer than going up? Longer than both together?" };
    const w = { all:`For ${two}, find the gradient, the midpoint and the distance.`, m:`Find the gradient of the interval joining ${two}.`, M:`Find the midpoint of the interval joining ${two}.`, d:`Find the distance between ${two}.` }[q.kind];
    return { t:"With formulas", s:s || { all:"One triangle, three questions", m:"Gradient", M:"Midpoint", d:"Distance" }[q.kind], slot:w, fig:fig(280), note:"The same triangle, with letters for the numbers." };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get C1(){ return C1; },
      get C2(){ return C2; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CITY(){ return CITY; },
      get CM(){ return CM; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DIAL(){ return DIAL; },
      get DIR8(){ return DIR8; },
      get FONTS(){ return FONTS; },
      get FORM(){ return FORM; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GAP(){ return GAP; },
      get GDEN(){ return GDEN; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HILL(){ return HILL; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LAND(){ return LAND; },
      get LIVE(){ return LIVE; },
      get LV(){ return LV; },
      get MAPH(){ return MAPH; },
      get MAXR(){ return MAXR; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ON_TAB(){ return ON_TAB; },
      get OVS(){ return OVS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REFS(){ return REFS; },
      get REST(){ return REST; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STOPS(){ return STOPS; },
      get STORE(){ return STORE; },
      get SUB(){ return SUB; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TCOL(){ return TCOL; },
      get TRIP(){ return TRIP; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get TWOP(){ return TWOP; },
      get TYPE(){ return TYPE; },
      get VF(){ return VF; },
      get WALL(){ return WALL; },
      get WHICH(){ return WHICH; },
      get WL(){ return WL; },
      get X1(){ return X1; },
      get X2(){ return X2; },
      get Y1(){ return Y1; },
      get Y2(){ return Y2; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get anyCard(){ return anyCard; },
      get appCard(){ return appCard; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cA2(){ return cA2; },
      get cB2(){ return cB2; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get carry(){ return carry; },
      get chairSvg(){ return chairSvg; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get coW(){ return coW; },
      get cornerOf(){ return cornerOf; },
      get curId(){ return curId; },
      get cutS(){ return cutS; },
      get dH(){ return dH; },
      get dSeg(){ return dSeg; },
      get dT(){ return dT; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dialCard(){ return dialCard; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsS(){ return endsS; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get flatAt(){ return flatAt; },
      get flatEnd(){ return flatEnd; },
      get flatT(){ return flatT; },
      get frame(){ return frame; },
      get gcd(){ return gcd; },
      get groundS(){ return groundS; },
      get guessS(){ return guessS; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hillOf(){ return hillOf; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inPlane(){ return inPlane; },
      get inp(){ return inp; },
      get intFacts(){ return intFacts; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveBack(){ return liveBack; },
      get liveDist(){ return liveDist; },
      get liveForm(){ return liveForm; },
      get liveI(){ return liveI; },
      get liveKey(){ return liveKey; },
      get liveMid(){ return liveMid; },
      get liveOn(){ return liveOn; },
      get liveOne(){ return liveOne; },
      get lnS(){ return lnS; },
      get makeFlat(){ return makeFlat; },
      get makeInt(){ return makeInt; },
      get makeLevel(){ return makeLevel; },
      get makeMap(){ return makeMap; },
      get makeQ(){ return makeQ; },
      get makeRamp(){ return makeRamp; },
      get makeRoof(){ return makeRoof; },
      get makeSort(){ return makeSort; },
      get makeTwo(){ return makeTwo; },
      get makeWhich(){ return makeWhich; },
      get mapCard(){ return mapCard; },
      get mapLay(){ return mapLay; },
      get matchCard(){ return matchCard; },
      get meanH(){ return meanH; },
      get meetS(){ return meetS; },
      get midOff(){ return midOff; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mono(){ return mono; },
      get moreEnd(){ return moreEnd; },
      get moved(){ return moved; },
      get nameChips(){ return nameChips; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nextQ(){ return nextQ; },
      get numV(){ return numV; },
      get offs(){ return offs; },
      get okM(){ return okM; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get partLine(){ return partLine; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotF(){ return plotF; },
      get plotS(){ return plotS; },
      get plotStep(){ return plotStep; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rampCard(){ return rampCard; },
      get rampS(){ return rampS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roamW(){ return roamW; },
      get roofCard(){ return roofCard; },
      get roomFor(){ return roomFor; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneBack(){ return sceneBack; },
      get sceneFlat(){ return sceneFlat; },
      get sceneInt(){ return sceneInt; },
      get sceneMap(){ return sceneMap; },
      get sceneRamp(){ return sceneRamp; },
      get sceneRaw(){ return sceneRaw; },
      get sceneRoof(){ return sceneRoof; },
      get sceneSort(){ return sceneSort; },
      get sceneTwo(){ return sceneTwo; },
      get sceneWhich(){ return sceneWhich; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shortOf(){ return shortOf; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get snapP(){ return snapP; },
      get spanW(){ return spanW; },
      get spotCard(){ return spotCard; },
      get spotOn(){ return spotOn; },
      get squaresOf(){ return squaresOf; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepsBack(){ return stepsBack; },
      get stepsDist(){ return stepsDist; },
      get stepsFlat(){ return stepsFlat; },
      get stepsFor(){ return stepsFor; },
      get stepsForm(){ return stepsForm; },
      get stepsMap(){ return stepsMap; },
      get stepsMid(){ return stepsMid; },
      get stepsOne(){ return stepsOne; },
      get stepsRamp(){ return stepsRamp; },
      get stepsRoof(){ return stepsRoof; },
      get stepsSort(){ return stepsSort; },
      get stepsTwo(){ return stepsTwo; },
      get stepsWhich(){ return stepsWhich; },
      get stopLive(){ return stopLive; },
      get streetsS(){ return streetsS; },
      get tabX(){ return tabX; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get turnEnd(){ return turnEnd; },
      get twinsOf(){ return twinsOf; },
      get twoP(){ return twoP; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayOf(){ return wayOf; },
      get waysT(){ return waysT; },
      get whichCard(){ return whichCard; },
      get whole(){ return whole; },
      get winFlat(){ return winFlat; },
      get winFor(){ return winFor; },
      get winInt(){ return winInt; },
      get winOf(){ return winOf; },
      get winRamp(){ return winRamp; },
      get winRoof(){ return winRoof; },
      get winSort(){ return winSort; },
      get winTwo(){ return winTwo; },
      get winWhich(){ return winWhich; },
      get ynumS(){ return ynumS; },
      get zigOf(){ return zigOf; },
      get zoomNow(){ return zoomNow; },
      get zoomTo(){ return zoomTo; }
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
   FORMULAS ON THE PLANE (C1 to C5) — one triangle, three questions, and
   the three formulas that say the same things. The numbers are there to
   put in; most of the thinking is order, signs, and what each formula is
   for.
   ===================================================================== */
const OTI = (kind, A, B, o) => OTQ({ tab:4, kind, A, B }, Object.assign({ start:"plot", view:"Two points", calc:false }, o));
const TPQ = { plot:["Two points", "The numbers in the brackets are how far across, then how far up."] };
/* the slips of a gradient */
const gSlips = (A, B) => { const g = gradQ(A, B), dx = B[0] - A[0], dy = B[1] - A[1], sx = A[0] + B[0], sy = A[1] + B[1], z = []; z.push([-g.v, "Take the two points in the same order, on the top and on the bottom."], [dx / dy, `That is run ÷ rise. The change in ${Y_} goes on top.`]); if(sx) z.push([sy / sx, "Those numbers were added. How far from one point to the other? Take away."]); if(sx) z.push([dy / sx, `Taking away a negative number is the same as adding: ${NW(`${minusH(B[0], A[0])} = ${vs(dx)}`)}.`]); z.push([sy / dx, `Taking away a negative number is the same as adding: ${NW(`${minusH(B[1], A[1])} = ${vs(dy)}`)}.`]); return slipL(g.v, z); };

/* ---------- which formula? ---------- */
const WHICHF = [
  ["m", 0, "How steep is the path from A to B?"], ["M", 0, "Where is halfway between A and B?"], ["d", 0, "How far is it from A to B in a straight line?"], ["d", 0, "How long is the fence from A to B?"], ["M", 0, "Two friends meet in the middle. Where?"], ["m", 0, "How much does the ramp go up for every metre across?"],
  ["m", 1, "Does the line go up or down from left to right, and how fast?"], ["d", 1, "Is the point within 5 units of A?"], ["M", 1, "Which point cuts the interval into two equal parts?"], ["d", 1, "Which of two shops is closer to home?"],
  ["m", 2, "Are two sides of a shape parallel?"], ["d", 2, "Are two sides of a shape the same length?"], ["M", 2, "Do two diagonals cut each other in half?"], ["d", 2, "What is the radius of a circle, from its centre and a point on it?"], ["M", 2, "Where is the centre of a circle, from the two ends of a diameter?"], ["m", 2, "Do two sides meet at a right angle?"],
  ["m", 3, "Are three points in line?"], ["d", 3, "Is a triangle isosceles?"], ["M", 3, "Where does the perpendicular bisector of an interval cross it?"], ["d", 3, "What is the perimeter of a triangle?"], ["m", 3, "What is the equation of the line through two points?"], ["M", 3, "The ends of a diameter are given. What point is every point of the circle the same distance from?"]
];
function fpWhich(level){
  const l = LVN[level], P = WHICHF.filter(z => l < 2 ? z[1] <= l : z[1] >= l - 1 && z[1] <= l), R = ["m", "M", "d"].map(k => pick(P.filter(z => z[0] === k))).concat(l ? [pick(P.filter(z => 1))] : []), rows = [...new Set(R)].map(z => [z[2], z[0]]);
  return SORTQ({ cat:"fp-which", key:"which", q:"You know the coordinates of the points. Which formula answers each question?", nudge:"Gradient: how steep. Midpoint: where halfway is. Distance: how far.", why:() => "Gradient says how steep, so it also settles parallel, perpendicular and in line. Midpoint says where halfway is. Distance says how far, so it settles equal sides." }, rows, [["m", "Gradient"], ["M", "Midpoint"], ["d", "Distance"]]);
}

/* ---------- put the numbers in ---------- */
function fpSubG(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => Math.abs(dx) !== Math.abs(dy) && gradQ(A, B).d <= 4), V = [B[1], A[1], B[0], A[0]], fs = (P, Q) => [F(Q[1], cB4("The first number on top")), F(P[1], cB4("The second number on top")), F(Q[0], cB4("The first number underneath")), F(P[0], cB4("The second number underneath"))];
  return withS(NUMQ(OTI("m", A, B, { cat:"fp-sub", key:"subg", stop:level === "sweet" ? "name" : "plot", only:["plot", "name"], only2:["plot", "name", "sides", "grad"], stepT:TPQ, q:`${ABw(A, B)}. Put the numbers into the gradient formula. Don’t work it out.`, why:() => `The change in ${Y_} goes on top and the change in ${X_} goes underneath, both from A to B: ${workG(A, B)}. Starting from B is fine as well, as long as it is B on both.` }), fs(A, B), `${M_} = ${FR("@0@ − @1@", "@2@ − @3@")}`),
    { alts:[fs(B, A)], say:v => { const e = (a, b) => a.every((x, i) => x === b[i]); if(e(v, [B[1], A[1], A[0], B[0]]) || e(v, [A[1], B[1], B[0], A[0]])) return "The top goes from one point to the other, but the bottom goes back again. Use the same order on both."; if(e(v, [B[0], A[0], B[1], A[1]]) || e(v, [A[0], B[0], A[1], B[1]])) return `That is run over rise. The ${Y_}’s go on top.`; if(v[0] === A[0] && v[1] === A[1] || v[0] === B[0] && v[1] === B[1]) return `The top has both numbers of one point. It needs the two ${Y_}’s.`; return signSay(v, V) || signSay(v, [A[1], B[1], A[0], B[0]]); } });
}
function fpSubM(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => level === "sweet" ? dx % 2 === 0 && dy % 2 === 0 : true), n = ["The first x", "The second x", "The first y", "The second y"], fs = (P, Q, R, T) => [F(P[0], cB4(n[0])), F(Q[0], cB4(n[1])), F(R[1], cB4(n[2])), F(T[1], cB4(n[3]))];
  return withS(NUMQ(OTI("M", A, B, { cat:"fp-sub", key:"subm", stop:"name", only:["plot", "name"], only2:["plot", "name", "mid"], stepT:TPQ, q:`${ABw(A, B)}. Put the numbers into the midpoint formula. Don’t work it out.`, why:() => `Add the two ${X_}’s and halve, then add the two ${Y_}’s and halve: ${workMd(A, B)}. It is the mean of the two ends.` }), fs(A, B, A, B), `M = (${FR("@0@ + @1@", "2")}, ${FR("@2@ + @3@", "2")})`),
    { alts:[fs(B, A, B, A), fs(A, B, B, A), fs(B, A, A, B)], say:v => v[0] === A[0] && v[1] === A[1] || v[0] === B[0] && v[1] === B[1] ? `The first bracket is the two ${X_}’s: one from A and one from B.` : v[0] === A[1] && v[1] === B[1] ? `The ${X_}’s go first and the ${Y_}’s go second, as in any point.` : signSay(v, [A[0], B[0], A[1], B[1]]) || signSay(v, [B[0], A[0], B[1], A[1]]) });
}
function fpSubD(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => level === "sweet" ? isTrip(dx, dy) : Math.abs(dx) !== Math.abs(dy)), n = ["The first number in the first bracket", "The second number in the first bracket", "The first number in the second bracket", "The second number in the second bracket"], fs = v => v.map((x, i) => F(x, cB4(n[i]))), x1 = [B[0], A[0]], y1 = [B[1], A[1]], r = z => [z[1], z[0]], all = [[x1, y1], [r(x1), y1], [x1, r(y1)], [r(x1), r(y1)]].flatMap(([p, q]) => [p.concat(q), q.concat(p)]);
  return withS(NUMQ(OTI("d", A, B, { cat:"fp-sub", key:"subd", stop:"name", only:["plot", "name"], only2:["plot", "name", "sides", "dist"], stepT:TPQ, q:`${ABw(A, B)}. Put the numbers into the distance formula. Don’t work it out.`, why:() => `One bracket is the change in ${X_} and the other is the change in ${Y_}: ${NW(`(${minusH(B[0], A[0])})<sup>2</sup> + (${minusH(B[1], A[1])})<sup>2</sup>`)}. They are the two sides of the triangle, squared and added.` }), fs(all[0]), `${LV("d")} = ${RAD(`(@0@ − @1@)<sup>2</sup> + (@2@ − @3@)<sup>2</sup>`)}`),
    { alts:all.slice(1).map(fs), say:v => [A, B].some(P => v[0] === P[0] && v[1] === P[1] || v[0] === P[1] && v[1] === P[0]) ? `Each bracket is a side of the triangle: ${X_} take away ${X_}, and ${Y_} take away ${Y_}.` : signSay(v, all[0]) || signSay(v, all[3]) });
}

/* ---------- work them out ---------- */
function fpGrad(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => { const g = gradQ(A, B); return Math.abs(dx) !== Math.abs(dy) && Math.abs(g.v) <= 4 && (level === "sweet" ? g.d === 1 && g.n > 0 : level === "mild" ? g.d <= 2 && g.n < 0 : g.d > 1 && Math.abs(g.n) > 1 && g.d <= 5); }), g = gradQ(A, B);
  return NUMQ(OTI("m", A, B, { cat:"fp-grad", key:"grad", stop:"sides", only:["plot", "name", "sides"], only2:["plot", "name", "sides", "grad"], stepT:TPQ, q:`${ABw(A, B)}. What is the gradient of AB?`, why:() => `Rise ÷ run: ${workG(A, B)}.` }), [F(g.v, { frac:g.d > 1, simp:g.d > 1, neg:true, slips:gSlips(A, B) })], `${M_} = @0@`);
}
function fpMid(level){
  const [A, B] = pair2(level, (A, B, dx, dy) => level === "sweet" || level === "mild" ? dx % 2 === 0 && dy % 2 === 0 : dx % 2 !== 0), Mi = midQ(A, B), sl = (a, b, L) => slipL((a + b) / 2, [[(b - a) / 2, `That is half the difference: how far to go from one end, not where you end up. Add, then halve.`], [(a - b) / 2, "That is half the difference. Add the two numbers, then halve."], [a + b, "That is the total. Now halve it."], [a < 0 || b < 0 ? (Math.abs(a) + Math.abs(b)) / 2 : null, "One of those numbers is negative. Count from it, through zero."]]);
  return NUMQ(OTI("M", A, B, { cat:"fp-mid", key:"mid", stop:"name", only:["plot", "name"], only2:["plot", "name", "mid"], stepT:TPQ, q:`${ABw(A, B)}. What is the midpoint of AB?`, why:() => `Add the two ends and halve, for ${X_} and then for ${Y_}: ${workMd(A, B)}.` }), [F(Mi[0], { w:"co", neg:true, al:"x", slips:sl(A[0], B[0]) }), F(Mi[1], { w:"co", neg:true, al:"y", slips:sl(A[1], B[1]) })], `(@0@, @1@)`);
}
const dSlips = (A, B) => { const a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return slipL(Math.hypot(a, b), [[a + b, `That is across and then up. In a straight line it is shorter: square both sides of the triangle and add.`], [Math.sqrt(Math.abs(a * a - b * b)), "Those squares were taken away. The long side is across from the right angle, so add them."], [Math.sqrt(a + b), "Square each side before you add."], [Math.hypot(A[0] + B[0], A[1] + B[1]), "The coordinates were added. The sides of the triangle are the differences."]]); };
function fpDist(level){
  const e = level === "sweet" || level === "mild", [A, B] = pair2(level, (A, B, dx, dy) => { const n = dx * dx + dy * dy; return e ? isTrip(dx, dy) : !isTrip(dx, dy) && Math.abs(dx) !== Math.abs(dy) && (level !== "spicy" || simpS(n)[0] > 1); }), n = d2Q(A, B);
  return NUMQ(OTI("d", A, B, { cat:"fp-dist", key:"dist", stop:"sides", only:["plot", "name", "sides"], only2:["plot", "name", "sides", "dist"], stepT:TPQ, q:`${ABw(A, B)}. How long is AB${e ? "" : ", exactly"}?`, why:() => `The sides of the triangle are ${vs(Math.abs(B[0] - A[0]))} and ${vs(Math.abs(B[1] - A[1]))}: ${workD(A, B)}${sqWhole(n) ? "" : simpS(n)[0] > 1 ? `, which is also ${root2H(n)}. That is about ${vs(rd(Math.sqrt(n), 1))}` : `, about ${vs(rd(Math.sqrt(n), 1))}`}.` }), [RT(n, { slips:dSlips(A, B) })], `${LV("d")} = @0@`);
}

/* ---------- where the formulas come from ---------- */
/* the triangle with letters: no numbers at all */
function picLet(o){
  o = o || {}; const p = [56, 168], q = [300, 48], t = (x, y, h, c, a) => `<text class="halo" x="${x}" y="${y}" font-size="16" text-anchor="${a || "middle"}" fill="${c || FCOL.ink}">${h}</text>`, su = (l, i) => `<tspan font-style="italic">${l}</tspan><tspan font-size="11" dy="4">${i}</tspan><tspan dy="-4" font-size="16">\u200a</tspan>`;
  return `<svg class="pcPic plnS" viewBox="0 0 372 216" role="img" aria-label="An interval from A to B, with the level and upright sides of its triangle"><path d="M${p}H${q[0]}V${q[1]}" fill="none" stroke="#94a3b8" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M${p}L${q}" stroke="${FCOL.f}" stroke-width="3.6"/><path d="M${q[0] - 13} ${p[1]}v-13h13" fill="none" stroke="#94a3b8" stroke-width="1.8"/>${endQ(...p, "c", FCOL.in, 5.5)}${endQ(...q, "c", FCOL.out, 5.5)}${t(p[0] - 4, p[1] + 25, `A(${su("x", 1)}, ${su("y", 1)})`, FCOL.in)}${t(q[0] + 4, q[1] - 14, `B(${su("x", 2)}, ${su("y", 2)})`, FCOL.out)}${t(182, 188, "run", "#475569").replace("text ", 'text data-u="1" ')}${t(q[0] + 12, 114, "rise", "#475569", "start")}${o.d ? t(164, 92, `<tspan font-style="italic">d</tspan>`, FCOL.f, "end") : ""}</svg>`;
}
function fpWhy(level){
  const dX = NW(`${XS(2)} − ${XS(1)}`), dY = NW(`${YS(2)} − ${YS(1)}`), sX = NW(`${XS(1)} + ${XS(2)}`);
  if(level === "sweet") return FORMQ({ cat:"fp-why", key:"whyg", pic:picLet(), q:"Where does the gradient formula come from? Choose what each part is.", why:() => `From A to B, the run is ${dX} and the rise is ${dY}. Gradient is rise ÷ run, so ${FG}.` }, [rowPick("How far across is it from A to B?", [[dX], [sX, "Adding doesn’t give how far it is from one number to the other."], [NW(XS(2)), `${XS(2)} is how far B is from zero, not from A.`]]), rowPick("How far up?", [[dY], [NW(`${YS(1)} + ${YS(2)}`), "Adding doesn’t give how far it is from one number to the other."], [NW(YS(2)), `${YS(2)} is how high B is above zero, not above A.`]]), rowPick("So the gradient is", [[EQ0(FR(`${YS(2)} − ${YS(1)}`, `${XS(2)} − ${XS(1)}`))], [EQ0(FR(`${XS(2)} − ${XS(1)}`, `${YS(2)} − ${YS(1)}`)), "That is run ÷ rise."], [EQ0(FR(`${XS(1)} + ${XS(2)}`, "2")), "That one gives halfway across."]])]);
  if(level === "mild") return FORMQ({ cat:"fp-why", key:"whym", pic:picLet(), q:`Where does the midpoint formula come from? Take the ${X_}-coordinates first.`, why:() => `Halfway between two numbers is their mean: ${NW(`${EQ0(FR(`${XS(1)} + ${XS(2)}`, "2"))}`)}. Starting at ${XS(1)} and going half of the way to ${XS(2)} gives the same number.` }, [rowPick("From A, how far across do you go to be halfway?", [[EQ0(FR(`${XS(2)} − ${XS(1)}`, "2"))], [EQ0(`${XS(2)} − ${XS(1)}`), "That takes you all the way to B."], [EQ0(FR(XS(2), "2")), "That is halfway from zero to B, not from A to B."]]), rowPick(`You started at ${XS(1)}. So where are you now?`, [[EQ0(`${XS(1)} + ${FR(`${XS(2)} − ${XS(1)}`, "2")}`)], [EQ0(FR(`${XS(2)} − ${XS(1)}`, "2")), "That is how far you went. Where did you start?"], [EQ0(`${XS(2)} + ${FR(`${XS(2)} − ${XS(1)}`, "2")}`), "That starts from B and keeps going."]]), rowPick("That is the same as", [[EQ0(FR(`${XS(1)} + ${XS(2)}`, "2"))], [EQ0(FR(`${XS(2)} − ${XS(1)}`, "2")), `Put numbers in: from 4 to 10, halfway is 7, not 3.`], [EQ0(`${XS(1)} + ${XS(2)}`), "Put numbers in: from 4 to 10, halfway is 7, not 14."]])]);
  if(level === "medium") return FORMQ({ cat:"fp-why", key:"whyd", pic:picLet({ d:1 }), q:"Where does the distance formula come from? Choose what each part is.", why:() => `The run and the rise meet at a right angle, so Pythagoras’ theorem gives ${NW(`${LV("d")}<sup>2</sup> = (${dX})<sup>2</sup> + (${dY})<sup>2</sup>`)}. The formula is that, with a square root.` }, [rowPick("The two short sides are", [[`${dX}, ${dY}`], [`${NW(XS(2))}, ${NW(YS(2))}`, "Those are B’s distances from the axes, not from A."], [`${sX}, ${NW(`${YS(1)} + ${YS(2)}`)}`, "Adding doesn’t give how far it is from one point to the other."]]), rowPick("Square them and add. Why?", [["Right angle"], ["It’s the mean", "The mean gives the midpoint."], ["It’s the total", "Going across and then up is always further than straight there."]]), rowPick(`Why doesn’t the sign of ${dX} matter?`, [["It is squared"], [`${XS(2)} is bigger`, `Either point can be called B, so ${XS(2)} can be the smaller one.`], ["The √ undoes it", "The squares are never negative in the first place."]])]);
  const swap = Math.random() < .5; return FORMQ({ cat:"fp-why", key:"whys", pic:picLet({ d:1 }), q:"Call A the second point and B the first. What happens in each formula?", why:() => `In the gradient, the top and the bottom both change sign, and a negative ÷ a negative is the same as before. In the distance, both differences are squared. Adding doesn’t mind the order, so the midpoint stays the same too.` }, [rowPick("The top of the gradient formula", [["changes sign"], ["stays the same", `${NW("7 − 3 = 4")}, but ${NW("3 − 7 = −4")}.`]]), rowPick("The gradient", [["stays the same"], ["changes sign", "The bottom changes sign as well, and a negative divided by a negative is positive."], ["turns upside down", `The ${Y_}’s are still on top.`]]), swap ? rowPick("The distance", [["stays the same"], ["changes sign", "A distance is never negative: the differences are squared."]]) : rowPick("The midpoint", [["stays the same"], ["moves to the other side of A", `${NW("3 + 7")} and ${NW("7 + 3")} are the same.`]])]);
}

/* ---------- level and upright ---------- */
function fpZero(level){
  const up = Math.random() < .5, v = pick([-4, -3, 2, 3, 5]), a = pick([-5, -4, -2]), b = pick([1, 2, 4, 6]), A = up ? [v, a] : [a, v], B = up ? [v, b] : [b, v], n = b - a;
  return FORMQ({ cat:"fp-zero", key:"zero" + up, pic:picF(winF([A, B]), [{ poly:[A, B], open:true, c:FCOL.f }, { dots:[A, B], names:["A", "B"], c:FCOL.f }], "Two points on a grid"), q:`${ABw(A, B)}.`, why:() => up ? `The run is ${NW(`${minusH(v, v)} = 0`)}, and nothing can be divided by 0, so the gradient is undefined. The length is just the change in ${Y_}: ${vs(n)}.` : `The rise is ${NW(`${minusH(v, v)} = 0`)}, and 0 ÷ ${vs(n)} = 0, so the gradient is 0. The length is just the change in ${X_}: ${vs(n)}.` },
    [rowKeep("The gradient of AB is", up ? "u" : "0", [["0", "0", "The rise isn’t 0. What is the run?"], ["1", vs(n), "That is the length. Gradient is rise ÷ run."], ["u", "undefined", "The run isn’t 0, so it can be divided."]]), rowNum("The length of AB is", n, { slips:slipL(n, [[Math.abs(Math.abs(a) - Math.abs(b)), `From ${vs(a)} to ${vs(b)} goes through zero: count both parts.`]]) })]);
}

/* ---------- work backwards ---------- */
function fpEnd(level){
  const h = level === "spicy", q = tryQ(() => { const A = [rnd(-7, 7), rnd(-6, 6)], M0 = [rnd(-4, 4) + (h ? pick([0, .5]) : 0), rnd(-4, 4) + (h ? pick([0, .5]) : 0)]; return { A, M:M0, B:[r6(2 * M0[0] - A[0]), r6(2 * M0[1] - A[1])] }; }, q => inR(q.B) && Math.abs(q.B[0] - q.A[0]) > 3 && Math.abs(q.B[1] - q.A[1]) > 1 && !q.A.concat(q.M, q.B).includes(0) && new Set(q.A.concat(q.M)).size === 4), { A, M:Mi, B } = q, sl = i => slipL(B[i], [[(A[i] + Mi[i]) / 2, "That is halfway from A to M. B is on the other side of M, just as far again."], [Mi[i] - A[i], "That is how far it is from A to M. Go that far again, from M."], [2 * A[i] - Mi[i], "That goes the wrong way: M is the middle, not A."], [A[i] + Mi[i], "Go from A to M, then the same again."]]);
  return NUMQ(OTQ({ tab:2, kind:"back", A, M:Mi }, { cat:"fp-end", start:"plot", stop:"half", only:["plot", "half"], only2:["plot", "half", "again"], view:"Two points", key:"end", q:`${PNH("M", Mi)} is the midpoint of AB, and A is ${PTH(A)}. Where is B?`, why:() => `From A to M is ${NW(`${vs(Math.abs(r6(Mi[0] - A[0])))} ${rtL(Mi[0] - A[0])}`)} and ${NW(`${vs(Math.abs(r6(Mi[1] - A[1])))} ${upD(Mi[1] - A[1])}`)}. The same again from M gives ${PTH(B)}. Check: ${workMd(A, B)}.`, stepT:{ plot:["One end and the middle", "B is on the other side of M."] } }), [F(B[0], { w:"co", neg:true, al:"x", slips:sl(0) }), F(B[1], { w:"co", neg:true, al:"y", slips:sl(1) })], `B = (@0@, @1@)`);
}
/* a missing coordinate, from the gradient */
function fpUnk(level){
  const q = tryQ(() => { const g = level === "medium" ? rat(pick([2, 3, -2, -3]), 1) : rat(pick([1, -1, 2, -2, 3, -3]), pick([2, 3, 4])), t = rnd(1, 3) * pick([1, -1]), A = [rnd(-5, 5), rnd(-5, 5)], B = [A[0] + g.d * t, A[1] + g.n * t], up = Math.random() < .5; return { g, A, B, up }; }, q => inR(q.B) && !q.A.concat(q.B).includes(0) && Math.abs(q.B[0] - q.A[0]) + Math.abs(q.B[1] - q.A[1]) > 3 && (level === "medium" || q.g.d > 1)), { g, A, B, up } = q, K = LV("k"), k = B[up ? 1 : 0], dx = B[0] - A[0], dy = B[1] - A[1], Bk = up ? `(${vs(B[0])}, ${K})` : `(${K}, ${vs(B[1])})`;
  return NUMQ({ cat:"fp-unk", key:"unkg", q:`The line through ${PNH("A", A)} and ${EQ0(`B${Bk}`)} has a gradient of ${ratH(g)}. What is ${K}?`, why:() => up ? `The run is ${NW(`${minusH(B[0], A[0])} = ${vs(dx)}`)}, so the rise is ${NW(`${ratH(g)} × ${nP(dx)} = ${vs(dy)}`)}. Then ${NW(`${K} = ${plusH(A[1], dy)} = ${vs(k)}`)}.` : `The rise is ${NW(`${minusH(B[1], A[1])} = ${vs(dy)}`)}. The run is the rise ÷ the gradient: ${NW(`${vs(dy)} ÷ ${g.n < 0 || g.d > 1 ? `(${ratH(g)})` : ratH(g)} = ${vs(dx)}`)}. Then ${NW(`${K} = ${plusH(A[0], dx)} = ${vs(k)}`)}.` },
    [F(k, { neg:true, slips:slipL(k, up ? [[dy, `That is the rise. Start from A’s height, ${vs(A[1])}.`], [A[1] - dy, "That goes the wrong way from A."], [A[1] + g.v, `That is for a run of 1. The run is ${vs(dx)}.`]] : [[dx, `That is the run. Start from A, which is at ${vs(A[0])}.`], [A[0] - dx, "That goes the wrong way from A."], [r6(A[0] + dy * g.v), "Gradient = rise ÷ run, so the run is the rise divided by the gradient."]]) })], `${K} = @0@`);
}
/* a missing coordinate, from the distance: there are two */
function fpUnk2(level){
  const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), A = [pick([-4, -3, -2, 1, 2, 3, 5]), pick([-5, -3, -2, 1, 2, 4])], s = pick([1, -1]), y = A[1] + b * s, K = LV("k"), lo = A[0] - a, hi = A[0] + a;
  return NUMQ({ cat:"fp-unk", key:"unkd", unord:true, q:`${EQ0(`(${K}, ${vs(y)})`)} is ${c} units from ${PTH(A)}. There are two possible values of ${K}. What are they?`, why:() => `Up or down it is ${vs(b)}, so across it is ${NW(`${RAD(`${c}<sup>2</sup> − ${b}<sup>2</sup>`)} = ${RAD(vs(a * a))} = ${a}`)}. That can be ${a} to the left or ${a} to the right of ${vs(A[0])}: ${NW(`${K} = ${vs(lo)}`)} or ${NW(`${K} = ${vs(hi)}`)}.` },
    [F(lo, { neg:true, w:"co", al:"One value" , slips:slipL(lo, [[a, `${a} is how far across. Start from ${vs(A[0])}.`], [-a, `${a} is how far across. Start from ${vs(A[0])}.`], [A[0] - c, `${c} is the slanted distance. How far is it straight across?`]]) }), F(hi, { neg:true, w:"co", al:"The other value", slips:slipL(hi, [[a, `${a} is how far across. Start from ${vs(A[0])}.`], [-a, `${a} is how far across. Start from ${vs(A[0])}.`], [A[0] + c, `${c} is the slanted distance. How far is it straight across?`]]) })], `${K} = @0@ &nbsp;<span class="bw">or</span>&nbsp; ${K} = @1@`);
}

/* ---------- which is longer? compare the squares ---------- */
function fpCmp(level){
  const same = Math.random() < .3, q = tryQ(() => { const p = () => [rnd(-6, 6), rnd(-5, 5)]; return { A:p(), B:p(), C:p(), D:p() }; }, q => { const a = d2Q(q.A, q.B), b = d2Q(q.C, q.D), sg = [Math.abs(q.A[0] - q.B[0]), Math.abs(q.A[1] - q.B[1])], th = [Math.abs(q.C[0] - q.D[0]), Math.abs(q.C[1] - q.D[1])]; return a >= 20 && b >= 20 && a < 90 && b < 90 && !sqWhole(a) && !sqWhole(b) && (same ? a === b && sg[0] !== th[0] && sg[0] !== th[1] || a === b && sg[0] === th[1] && sg[0] !== sg[1] : a !== b && Math.abs(Math.sqrt(a) - Math.sqrt(b)) < .45) && Math.min(...sg, ...th) > 0 && Math.min(dist0(q.A, q.C), dist0(q.A, q.D), dist0(q.B, q.C), dist0(q.B, q.D)) > 2.2 && !crossI(q.A, q.B, q.C, q.D); }, 40000);
  if(!q) return null; const { A, B, C, D } = q, a = d2Q(A, B), b = d2Q(C, D);
  return FORMQ({ cat:"fp-cmp", key:"cmp", pic:picF(winF([A, B, C, D]), [{ poly:[A, B], open:true, c:FCOL.in }, { poly:[C, D], open:true, c:FCOL.out }, { dots:[A, B], names:["A", "B"], c:FCOL.in }, { dots:[C, D], names:["C", "D"], c:FCOL.out }], "Two intervals on a grid"), q:`${NW(`A${PTH(A)}`)}, ${NW(`B${PTH(B)}`)}, ${NW(`C${PTH(C)}`)} and ${NW(`D${PTH(D)}`)}. Which interval is longer? Compare the squares of their lengths.`, why:() => `${NW(`AB<sup>2</sup> = ${sqs(A, B)} = ${a}`)} and ${NW(`CD<sup>2</sup> = ${sqs(C, D)} = ${b}`)}. ${a === b ? `They are the same length: ${rootH(a)}.` : `${a > b ? "AB" : "CD"} is longer: ${rootH(Math.max(a, b))} against ${rootH(Math.min(a, b))}.`} Comparing the squares means there is nothing to round.` },
    [rowNum(NW("AB<sup>2</sup> ="), a, { al:"AB squared", slips:slipL(a, [[Math.sqrt(a), "That is AB. This box is its square."]]) }), rowNum(NW("CD<sup>2</sup> ="), b, { al:"CD squared" }), rowKeep("So", a === b ? "s" : a > b ? "a" : "c", [["a", "AB is longer", "Compare the two squares."], ["c", "CD is longer", "Compare the two squares."], ["s", "They are the same", "The two squares are different, so the lengths are too."]])]);
}

/* ---------- what changes when the points move? ---------- */
function fpChange(level){
  const K = level === "spicy" ? pick(["twice", "neg"]) : pick(["slide", "slide", "twice"]), v = [pick([2, 3, 4, 5]), pick([1, 2, 3, 6])];
  const Z = { slide:[`A and B both slide ${v[0]} right and ${v[1]} up.`, { m:"s", M:"c", d:"s" }, `Both changes, across and up, stay the same, so the gradient and the distance do too. The midpoint slides with them, ${v[0]} right and ${v[1]} up.`], twice:["Every coordinate of A and B is doubled.", { m:"s", M:"c", d:"c" }, "Both changes double. The gradient is one ÷ the other, so it stays the same. The distance doubles, and so does each coordinate of the midpoint."], neg:[`Only the ${Y_}-coordinates of A and B change sign (none of them is 0).`, { m:"c", M:"c", d:"s" }, "The rise changes sign and the run doesn’t, so the gradient changes sign. The rise is squared in the distance, so that stays the same. The midpoint flips to the other side of the x-axis."] }[K];
  return SORTQ({ cat:"fp-change", key:"chg" + K, keep:true, q:`${Z[0]} AB isn’t level or upright, and its midpoint isn’t on an axis. What happens to each of these?`, nudge:"Try it with two points of your own.", why:() => Z[2] }, [["The gradient of AB", Z[1].m], ["The midpoint of AB", Z[1].M], ["The length of AB", Z[1].d]], [["s", "Stays the same"], ["c", "Changes"]]);
}

/* ---------- in a story ---------- */
const MAPS = [["the school", "the pool"], ["the station", "the library"], ["a lighthouse", "a boat"], ["base camp", "a hut"], ["the bus stop", "the park"]];
function fpReal(level){
  const [p, q] = pick(MAPS), T = level === "sweet" ? "d" : level === "mild" ? "M" : level === "medium" ? "more" : "circ", unit = "On this map, 1 unit is 1 km.", lay = (A, B, o) => picF(winF([A, B], { q1:level === "sweet" }), [{ poly:[A, B], open:true, c:FCOL.f, dash:o ? null : "7 6" }, { dots:[A, B], names:[o ? "A" : cap(p.replace(/^(the|a) /, "")), o ? "B" : cap(q.replace(/^(the|a) /, ""))], c:FCOL.f, nc:FCOL.ink }], "Two places on a grid");
  if(T === "d"){ const [A, B] = pair2("sweet", (A, B, dx, dy) => isTrip(dx, dy)), n = d2Q(A, B); return NUMQ({ cat:"fp-real", key:"reald", pic:lay(A, B), q:`${unit} ${cap(p)} is at ${PTH(A)} and ${q} is at ${PTH(B)}. How far apart are they, in a straight line?`, why:() => `Across is ${B[0] - A[0]} km and up or down is ${Math.abs(B[1] - A[1])} km: ${workD(A, B)}.` }, [RT(n, { unit:"km", slips:dSlips(A, B) })]); }
  if(T === "M"){ const [A, B] = pair2("mild", (A, B, dx, dy) => dx % 2 === 0 && dy % 2 === 0), Mi = midQ(A, B); return NUMQ({ cat:"fp-real", key:"realm", pic:lay(A, B), q:`${unit} ${cap(p)} is at ${PTH(A)} and ${q} is at ${PTH(B)}. Two friends walk straight towards each other from there, just as fast as each other. Where do they meet?`, why:() => `They meet halfway: ${workMd(A, B)}.` }, [F(Mi[0], { w:"co", neg:true, al:"x", slips:slipL(Mi[0], [[(B[0] - A[0]) / 2, "That is how far each one walks across. Where do they end up?"], [A[0] + B[0], "Now halve it."]]) }), F(Mi[1], { w:"co", neg:true, al:"y", slips:slipL(Mi[1], [[(B[1] - A[1]) / 2, "That is how far each one walks up or down. Where do they end up?"], [A[1] + B[1], "Now halve it."]]) })], `(@0@, @1@)`); }
  if(T === "more"){ const [A, B] = pair2("medium", (A, B, dx, dy) => isTrip(dx, dy) && Math.abs(dx) + Math.abs(dy) > 7), n = d2Q(A, B), w = sqWhole(n), a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return NUMQ({ cat:"fp-real", key:"realx", pic:lay(A, B), q:`${unit} The roads only go across and up, along the grid. How much shorter is it to fly from ${p} at ${PTH(A)} to ${q} at ${PTH(B)} than to drive?`, why:() => `By road it is ${NW(`${a} + ${b} = ${a + b} km`)}. Straight there it is ${NW(`${RAD(`${a}<sup>2</sup> + ${b}<sup>2</sup>`)} = ${w} km`)}. That is ${a + b - w} km shorter.` }, [F(a + b - w, { unit:"km", slips:slipL(a + b - w, [[w, "That is how far it is to fly. How much further is it by road?"], [a + b, "That is how far it is by road. How far is it to fly?"]]) })]); }
  const [A, B] = pair2("spicy", (A, B, dx, dy) => dx % 2 === 0 && dy % 2 === 0 && !isTrip(dx, dy) && Math.abs(dx) !== Math.abs(dy)), Mi = midQ(A, B), n = d2Q(A, B) / 4;
  return NUMQ({ cat:"fp-real", key:"realc", pic:picF(winF([A, B, [Mi[0] + Math.sqrt(n), Mi[1] + Math.sqrt(n)], [Mi[0] - Math.sqrt(n), Mi[1] - Math.sqrt(n)]], { pad:.3 }), [{ raw:g => `<circle cx="${f1q(g.X(Mi[0]))}" cy="${f1q(g.Y(Mi[1]))}" r="${f1q(Math.sqrt(n) * g.s)}" fill="none" stroke="${FCOL.slate}" stroke-width="2.4"/>` }, { poly:[A, B], open:true, c:FCOL.f }, { dots:[A, B], names:["A", "B"], c:FCOL.f }], "A circle with diameter AB on a grid"), q:`AB is a diameter of the circle. ${ABw(A, B)}. Where is the centre, and how long is the radius, exactly?`, why:() => `The centre is halfway: ${workMd(A, B, "O")}. The radius is the distance from there to A: ${workD(Mi, A, LV("r"))}.` },
    [F(Mi[0], { w:"co", neg:true, al:"The centre’s x" }), F(Mi[1], { w:"co", neg:true, al:"The centre’s y" }), RT(n, { al:"The radius", slips:slipL(Math.sqrt(n), [[Math.sqrt(4 * n), "That is the diameter. The radius is half as long."], [2 * n / 1, "Halve the length of AB, not the number under the root."], [Math.sqrt(2 * n), "Halving a length divides its square by 4, not by 2."]]) })], `Centre (@0@, @1@)|Radius @2@`);
}

/* ---------- spot the mistake ---------- */
function fpMis(level){
  const who = pick(PEOPLE), K = pick(level === "sweet" ? ["rr", "sub", "sum"] : level === "mild" ? ["mix", "neg", "sub"] : level === "medium" ? ["mix", "negsq", "root", "neg"] : ["root", "half", "negsq", "same"]);
  const mk = (kind, A, B, lines, right, wr, why) => MC({ cat:"fp-mis", key:"mis" + K, q:`${ABw(A, B)}. ${who} wants the ${kind}.<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  const dw = "Look again at the line where it first goes wrong.";
  if(K === "rr"){ const [A, B] = pair2(level, (A, B, dx, dy) => Math.abs(dx) !== Math.abs(dy) && gradQ(A, B).d <= 4); return mk("gradient", A, B, [EQ0(`${M_} = ${FR(minusH(B[0], A[0]), minusH(B[1], A[1]))} = ${ratH(rat(B[0] - A[0], B[1] - A[1]))}`)], `The ${X_}’s are on top. The ${Y_}’s should be`, [["The points are in different orders on the top and the bottom", "Both go from A to B."], ["The numbers should be added", "How far from one number to the other? Take away."], ["Nothing", "Is it rise ÷ run, or run ÷ rise?"]], () => `Gradient is rise ÷ run: ${workG(A, B)}.`); }
  if(K === "sub"){ const [A, B] = pair2(level, (A, B, dx, dy) => dx % 2 === 0 && dy % 2 === 0); return mk("midpoint", A, B, [EQ0(`M = (${FR(minusH(B[0], A[0]), "2")}, ${FR(minusH(B[1], A[1]), "2")}) = ${ptN([(B[0] - A[0]) / 2, (B[1] - A[1]) / 2])}`)], "The numbers were taken away. They should be added", [["Nobody halved them", "Both are divided by 2."], [`The ${X_} and the ${Y_} are in the wrong order`, `The ${X_}’s are first, as they should be.`], ["Nothing", "Is that point between A and B?"]], () => `Halfway is the mean, so add and halve: ${workMd(A, B)}. Half the difference is how far to go from A, not where you end up.`); }
  if(K === "sum"){ const [A, B] = pair2(level, (A, B, dx, dy) => isTrip(dx, dy)), a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return mk("distance", A, B, [EQ0(`${a} + ${b} = ${a + b}`)], "That is across and then up, not straight there", [["The sides are the wrong length", `Across is ${a} and up or down is ${b}.`], ["The numbers should be taken away", "Then two different sides of 5 would give a distance of 0."], ["Nothing", "Is the straight line as long as the two sides together?"]], () => `Square the sides, add, then take the square root: ${workD(A, B)}.`); }
  if(K === "mix"){ const [A, B] = pair2(level, (A, B, dx, dy) => Math.abs(dx) !== Math.abs(dy) && gradQ(A, B).d <= 5), g = gradQ(A, B); return mk("gradient", A, B, [EQ0(`${M_} = ${FR(minusH(B[1], A[1]), minusH(A[0], B[0]))} = ${ratH(rat(-g.n, g.d))}`)], "The top starts from B and the bottom starts from A", [[`The ${X_}’s should be on top`, "That would be run ÷ rise."], ["The numbers should be added", "How far from one number to the other? Take away."], ["Nothing", `Does the line go ${g.n > 0 ? "down" : "up"} from left to right?`]], () => `Use the same order on both: ${workG(A, B)}. B first or A first, but not one of each.`); }
  if(K === "neg"){ const [A, B] = pair2(level, (A, B, dx, dy) => A[0] < 0 && B[0] > 0 && A[1] > 0 && B[1] > 0 && B[0] + A[0] !== 0 && gradQ(A, B).d <= 9), s = B[0] + A[0], dy = B[1] - A[1]; return mk("gradient", A, B, [EQ0(`${M_} = ${FR(minusH(B[1], A[1]), `${vs(B[0])} − ${vs(-A[0])}`)} = ${ratH(rat(dy, s))}`)], `The ${X_} of A is ${vs(A[0])}, and the minus sign was left out`, [["The points are in different orders", "Both start from B."], [`The ${X_}’s should be on top`, "That would be run ÷ rise."], ["Nothing", `How far is it from ${vs(A[0])} to ${vs(B[0])}?`]], () => `From ${vs(A[0])} to ${vs(B[0])} is ${NW(`${minusH(B[0], A[0])} = ${vs(B[0] - A[0])}`)}: ${workG(A, B)}.`); }
  if(K === "negsq"){ const [A, B] = pair2(level, (A, B, dx, dy) => dx < 0 && dy > Math.abs(dx) && !sqWhole(dy * dy - dx * dx)), a = B[0] - A[0], b = B[1] - A[1]; return mk("distance", A, B, [EQ0(`${LV("d")} = ${RAD(`${nP(a)}<sup>2</sup> + ${nP(b)}<sup>2</sup>`)}`), EQ0(`= ${RAD(`${vs(-a * a)} + ${vs(b * b)}`)} = ${RAD(vs(b * b - a * a))}`)], `${NW(`${nP(a)}<sup>2</sup>`)} is ${vs(a * a)}, not ${vs(-a * a)}`, [["The differences are wrong", `${NW(`${minusH(B[0], A[0])} = ${vs(a)}`)}, and ${NW(`${minusH(B[1], A[1])} = ${vs(b)}`)}.`], ["The squares should be taken away", "The interval is the longest side of the triangle, so the squares are added."], ["Nothing", dw]], () => `A negative number times itself is positive: ${workD(A, B)}.`); }
  if(K === "root"){ const [A, B] = pair2(level, (A, B, dx, dy) => isTrip(dx, dy)), a = Math.abs(B[0] - A[0]), b = Math.abs(B[1] - A[1]); return mk("distance", A, B, [EQ0(`${LV("d")} = ${RAD(`${a * a} + ${b * b}`)}`), EQ0(`= ${a} + ${b} = ${a + b}`)], "The square root was taken before adding", [["The squares are wrong", `${a}<sup>2</sup> = ${a * a} and ${b}<sup>2</sup> = ${b * b}.`], ["The squares should be taken away", "The interval is the longest side of the triangle, so the squares are added."], ["Nothing", "Is the straight line as long as the two sides together?"]], () => `Add first, then take the root: ${workD(A, B)}.`); }
  if(K === "half"){ const q = tryQ(() => ({ A:[rnd(-6, 6), rnd(-5, 5)], M:[rnd(-3, 3), rnd(-3, 3)] }), q => inR([2 * q.M[0] - q.A[0], 2 * q.M[1] - q.A[1]]) && (q.A[0] + q.M[0]) % 2 === 0 && (q.A[1] + q.M[1]) % 2 === 0 && Math.abs(q.A[0] - q.M[0]) > 1 && Math.abs(q.A[1] - q.M[1]) > 1), { A, M:Mi } = q, B = [2 * Mi[0] - A[0], 2 * Mi[1] - A[1]]; return MC({ cat:"fp-mis", key:"mishalf", q:`${PNH("M", Mi)} is the midpoint of AB, and A is ${PTH(A)}. ${who} looks for B.<span class="claim work"><span class="cl">${EQ0(`B = (${FR(plusH(A[0], Mi[0]), "2")}, ${FR(plusH(A[1], Mi[1]), "2")}) = ${ptN(midQ(A, Mi))}`)}</span></span>What went wrong?`, opts:["That is the midpoint of AM, not B", "The numbers should be taken away, then halved", "The midpoint formula was used the wrong way up", "Nothing"], whys:[null, "Half of a difference isn’t a place at all.", "The formula is right for halfway between two points. Which two points?", "Is M halfway between A and that point?"], why:() => `M is in the middle, so B is as far past M as A is before it: ${PTH(B)}. Check: ${workMd(A, B)}.` }); }
  const [A, B] = pair2("spicy", (A, B, dx, dy) => gradQ(A, B).d <= 4 && Math.abs(dx) !== Math.abs(dy)); return MC({ cat:"fp-mis", key:"missame", q:`${ABw(A, B)}. ${who} works out the gradient with A first, and gets ${NW(`${FR(minusH(A[1], B[1]), minusH(A[0], B[0]))}`)}. Everyone else has B first: ${NW(`${FR(minusH(B[1], A[1]), minusH(B[0], A[0]))}`)}. Who is right?`, opts:["Both. The top and the bottom have both changed sign", `Only the ones with B first, because B is point 2`, `Only ${who}, because A comes before B`, "Neither"], whys:[null, "Point 2 is only a name. Either point can have it.", "The letters are only names.", dw], why:() => `Both give ${ratH(gradQ(A, B))}. Taking the points in the other order changes the sign of the top and of the bottom, and that leaves the gradient as it was.` });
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
