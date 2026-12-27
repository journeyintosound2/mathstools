/* =====================================================================
   NON-LINEAR RELATIONSHIPS C (PATH) — STUDENT QUIZZES (2026-12-25)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/nonlinear-path-quiz/parts/*.js, the card, the marking and
   the page of the linear family (tools/linear-quiz/parts), the form, the
   moving grid and the pictures on a grid of the non-linear, functions and
   Linear Path families, and the engines of the teaching tools Read It,
   Sketch It (ENG.rs) and Does It Fit? (ENG.df), cut and wrapped by
   engines.py. Fix an engine in its tool (or in tools/relate), then re-run
   tools/nonlinear-path-quiz/build.py.

   Four pages, one engine (window.NLQ.scope): Sketch a Parabola (sk) ·
   Circles and Other Curves (cc) · Lines Meet Curves (mt) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions. Stage 5 (Path): MA5-NLI-P-01,
   dot points F2 to F5 and F9 to F19. (F1 and F6 to F8, graphs that move,
   are in the Moving Graphs quiz.)

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   JEFF'S DECISIONS (25 Dec 2026): in a sketch, the curve goes through
   whatever points a student has placed, even wrong ones, so they can see
   the mistake for themselves. For a line and a curve, how many times they
   meet is asked and marked before any algebra, at every level. Any
   equation of the right curve is accepted, in any form.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"nonlinear-path-mixed-student-quiz", title:"Non-linear Path: Mixed", short:"Mixed", mastery:"nonlinear-path-mixed" }, window.NLQ || {});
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
const SETQ = { pred:false, what:true, tryi:false, form:"frac", lvl:"b" };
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
ENG.rs = (function(HOOK){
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


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const STORE = "mmt.readItSketchIt.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Two lines multiplied", 2:"Halfway", 3:"The vertex", 4:"Sketch it", 5:"Use it" };
  const SET0 = { tab:1, lvl:"a", k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", form:"frac", pred:true, tryi:true, what:true };
  const LVN = { a:"Sweet", b:"Mild", c:"Medium", d:"Spicy" }, LVL = () => S.set.lvl;
  /* questions whose answer moves in on the board */
  const REVEAL = ["side", "graph", "zero", "half", "sign", "yint", "turn", "top", "far", "zeros", "axis", "mir", "match", "lift", "b", "x", "y", "sq", "mm", "vx", "cnt", "yi", "xi", "vxx", "vxy", "over", "vk", "n"];

  /* ---------------- the parabolas to choose from, by level ---------------- */
  /* every y = ax² + bx + c with whole-number b and c, a vertex on halves or quarters, and everything worth finding on the plane */
  let POOL = null;
  function pool(){
    if(POOL) return POOL; POOL = [];
    for(const a of [1, -1, 2, -2, .5, -.5, 4]) for(let h2 = -10; h2 <= 10; h2++) for(let c = -9; c <= 10; c++){
      const h = h2 / 2, b = -2 * a * h, k = c - a * h * h; if(!isInt(b) || Math.abs(k) > 9 || Math.abs(2 * h) > 9) continue; const p = PQ(a, b, c), z = zerP(p); if(z.n === 2 && (z.v[0] < -7.5 || z.v[1] > 7.5)) continue;
      POOL.push({ q:[a, b, c], a, h, k, c, hi:isInt(h), n:z.n, z:z.v, nice:!!z.r, whole:!!z.r && z.v.every(isInt) });
    }
    return POOL;
  }
  const P12 = s => Math.abs(s.a) !== 1, LVF = {
    /* two x-intercepts to find the middle of */
    mid:{ a:s => s.a === 1 && s.hi && s.whole && s.n === 2 && s.z[0] > 0, b:s => Math.abs(s.a) === 1 && s.hi && s.whole && s.n === 2 && s.z[0] < 0 && s.h && s.c, c:s => s.a !== 4 && s.whole && s.n === 2 && s.h && s.c && (P12(s) || !s.hi), d:s => s.nice && s.n === 2 && s.h && s.c && (s.a === 4 && !s.whole || Math.abs(s.a) === 2 && !s.hi) },
    form:{ a:s => s.a === 1 && s.hi && s.h > 0 && s.c > 0, b:s => s.a === 1 && s.hi && s.h && s.c, c:s => (P12(s) || s.a === -1) && s.a !== 4 && s.hi && s.h && s.c, d:s => !s.hi && s.c && s.a !== 4 },
    back:{ a:s => s.a === 1 && s.hi && s.h > 0 && s.c, b:s => s.a === 1 && s.hi && s.h && s.c, c:s => s.a !== 4 && s.a !== 1 && s.hi && s.h && s.c, d:s => s.a !== 4 && s.a !== 1 && s.h && s.c },
    ways:{ a:s => s.a === 1 && s.hi && s.whole && s.n === 2 && s.z[0] > 0, b:s => s.a === 1 && s.hi && s.h && s.c && s.k, c:s => (P12(s) || s.a === -1) && s.a !== 4 && s.hi && s.h && s.c && s.k, d:s => s.a !== 4 && s.h && s.c && s.k && (!s.hi || s.n !== 2 || !s.nice) && (Math.abs(s.a) === 1 || !s.hi || s.n === 0) },
    read:{ a:s => s.a === 1 && s.hi && s.h > 0 && s.k, b:s => Math.abs(s.a) === 1 && s.hi && s.h && s.k && (s.h < 0 || s.a < 0), c:s => P12(s) && s.a !== 4 && s.hi && s.h && s.k, d:s => s.a !== 4 && s.h && s.k && !s.hi },
    forms:{ a:s => s.a === 1 && s.hi && s.whole && s.n === 2 && s.z[0] > 0, b:s => s.a === 1 && s.hi && s.whole && s.n === 2 && s.h && s.c && s.z[0] < 0, c:s => (P12(s) || s.a === -1) && s.a !== 4 && s.hi && s.whole && s.n === 2 && s.h && s.c, d:s => s.a !== 4 && !s.hi && s.whole && s.n === 2 && s.h && s.c },
    sketch:{ a:s => s.a === 1 && s.hi && s.whole && s.n === 2 && s.z[0] > 0, b:s => Math.abs(s.a) === 1 && s.hi && s.whole && s.n === 2 && s.h && s.c && s.z[0] < 0, c:s => s.a !== 4 && (P12(s) || s.a === -1) && s.hi && s.whole && s.n > 0 && s.h && s.c, d:s => s.a !== 4 && s.hi && s.h && s.c && s.k && (s.n === 0 || !s.nice) },
    count:{ a:s => s.a === 1 && s.hi && s.h > 0, b:s => Math.abs(s.a) === 1 && s.hi && s.h, c:s => s.a !== 4 && P12(s) && s.hi && s.h && s.c, d:s => s.a !== 4 && s.h && s.c && !s.hi }
  };
  /* a flat curve, or one that is hard to tell from its axis, is left out */
  const fits = (K, l) => pool().filter(s => LVF[K][l](s) && !(K === "sketch" && Math.abs(s.k) > 9) && Math.abs(2 * s.h) <= 8);
  function makeP(K, l){
    let L = fits(K, l); if(K === "count"){ const n = pick([0, 0, 1, 2, 2]), M = L.filter(s => s.n === n); if(M.length) L = M; } if(K === "ways" && l === "b" && Math.random() < .55) L = L.filter(s => s.whole && s.n === 2);
    return { p:pick(L).q };
  }
  /* two lines to multiply. Sweet: both zeros positive · Mild: one is negative · Medium: one of the lines goes down · Spicy: 2x in a bracket */
  let PRL = {};
  function makeProd(l){
    if(!PRL[l]){
      const L = PRL[l] = [], M = l === "d" ? [[2, 1], [2, -1], [2, 2], [2, -2]] : l === "c" ? [[1, -1]] : [[1, 1]];
      M.forEach(([m, u]) => { for(let n = -7; n <= 7; n++) for(let v = -7; v <= 7; v++){ const f = FT(1, [m, n], [u, v]), z = zerF(f).map(r => r.v), D = Math.abs(z[0] - z[1]), h = (z[0] + z[1]) / 2, k = (m * h + n) * (u * h + v), c = n * v; if(D < 1.4 || D > 6 || !c || Math.abs(c) > 9 || Math.abs(k) > 9 || !isInt(2 * h) || !isInt(4 * k) || Math.abs(h) > 5) continue;
        if((l === "a" || l === "b") && (!isInt(h) || z[0] > z[1])) continue; if(l === "a" && z[0] < 1) continue; if(l === "b" && z[0] > 0) continue; if(l === "d" && z.every(isInt) && Math.abs(u) === 2) continue; if(l === "d" && n % 2 === 0 && v % 2 === 0 && Math.abs(u) === 2) continue; L.push([[m, n], [u, v]]); } });
    }
    return { f:pick(PRL[l]) };
  }
  function makeSketch(l){
    const q = makeP("sketch", l), s = pool().find(z => z.q === q.p), F = l === "a" ? ["fac", "fac", "gen"] : l === "b" ? ["gen", "fac", "gen"] : l === "c" ? ["gen", "ver", "fac"] : ["gen", "ver", "gen"]; q.fm = pick(F); if(q.fm === "fac" && !s.nice) q.fm = "gen"; return q;
  }
  /* how it is written when the question is how many x-intercepts */
  const makeCount = l => Object.assign(makeP("count", l), { fm:l === "a" ? "ver" : l === "b" ? pick(["ver", "gen"]) : "gen" });
  function makeForms(l){
    const q = makeP("forms", l), [a, b, c] = q.p, h = -b / (2 * a); q.odd = Math.random() < (l === "a" ? .3 : .45) ? (Math.abs(h) > .1 ? "ver" : "") : ""; return q;
  }

  /* ---------------- the first question on each tab, and new ones ---------------- */
  const FIRST = t => ({
    1:() => ({ tab:1, kind:"story", id:"fence", i:0 }), 2:() => ({ tab:2, kind:"twin", id:"ball", i:0 }), 3:() => ({ tab:3, kind:"ways", p:[1, -6, 5] }), 4:() => ({ tab:4, kind:"sketch", p:[1, -6, 8], fm:"fac" }), 5:() => ({ tab:5, kind:"throw", i:0 })
  })[t]();
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => LVL() === "a" ? Object.assign(FIRST(t), { lvl:"a" }) : makeQ(t, S.set); });
  const BY = {
    1:{ a:["story"], b:["story", "prod", "prod"], c:["story", "prod", "prod"], d:["prod"] }, 2:{ a:["twin", "twin", "mid"], b:["mid", "form", "form"], c:["mid", "form", "form"], d:["form", "form", "mid", "back", "back"] },
    3:{ a:["ways", "ways", "read"], b:["ways", "read", "forms"], c:["ways", "read", "forms"], d:["ways", "read", "forms"] }, 4:{ a:["sketch", "sketch", "count"], b:["sketch", "sketch", "count"], c:["sketch", "sketch", "count"], d:["sketch", "sketch", "count"] },
    5:{ a:["throw", "spout"], b:["throw", "spout", "shirts", "dive"], c:["shirts", "dive", "arch", "throw"], d:["shirts", "dive", "arch", "throw", "spout"] }
  };
  const mix = (k, l) => k === "mix" ? pick(l) : k; let lastId = "";
  const isUse = K => USES.some(u => u.id === K);
  function makeQ(t, set){
    const l = set.lvl, K = mix(set["k" + t], BY[t][l]); let q;
    if(K === "story"){ const L = PRODS.filter(s => s.lv.includes(l === "d" ? "c" : l)), A = L.filter(s => s.id !== lastId), s = pick(A.length ? A : L); lastId = s.id; q = { id:s.id, i:rnd(0, s.v.length - 1) }; }
    else if(K === "twin"){ const L = TWINS.filter(s => s.id !== lastId), s = pick(L.length ? L : TWINS); lastId = s.id; q = { id:s.id, i:rnd(0, s.v.length - 1) }; }
    else if(isUse(K)){ const s = USES.find(u => u.id === K), W = s.v.map((v, i) => i).filter(i => { const p = PQ(...s.v[i]), w = isInt(hxP(p).v) && zerP(p).v.every(isInt); return l === "a" || l === "b" ? w : l === "d" ? !w || s.v.every(v => isInt(hxP(PQ(...v)).v)) : true; }); q = { i:pick(W.length ? W : s.v.map((v, i) => i)) }; }
    else q = K === "prod" ? makeProd(l) : K === "sketch" ? makeSketch(l) : K === "count" ? makeCount(l) : K === "forms" ? makeForms(l) : makeP(K, l);
    return Object.assign(q, { tab:t, kind:K, lvl:l });
  }
  /* everything a question needs that can be worked out from it */
  function derive(q){
    const K = q.kind;
    if(K === "story"){
      const s = PRODS.find(z => z.id === q.id), v = q.v != null ? q.v : s.v[q.i], f = s.f(v), p = mulF(f), z = zerF(f).map(r => r.v), [m, M] = vtP(p).map(r => r.v), A = x => r6(f.f[0][0] * x + f.f[0][1]), B = x => r6(f.f[1][0] * x + f.f[1][1]);
      /* a garden to start from, and two that match, one each side of the middle */
      const w = z[1] - z[0], d = Math.max(1, Math.round(w * .2)), x0 = r6(z[0] < 0 ? 0 : 2), t1 = z[0] < 0 ? Math.max(0, m - d) : m - d, t2 = 2 * m - t1; return { s, v, f, p, z, m, M, A, B, w, x0, t1, t2, Am:A(z[1]), Bm:B(z[0]) };
    }
    if(K === "prod"){ const f = FT(1, ...q.f), p = mulF(f), zr = zerF(f), z = zr.map(r => r.v), [hR, kR] = vtP(p), up = p.a.n > 0, L = f.f.map(([m, n]) => LN(m, n)), so = zr.slice().sort((a, b) => a.v - b.v), X = crossOf(L[0], L[1]); return { f, p, L, zr, z, so, hR, kR, h:hR.v, k:kR.v, up, c:p.c, X, win:winP(p, L.flatMap(l => [[0, l.c.v], [hR.v, yOf(l, hR.v) + 1.6]])) }; }
    if(K === "twin"){ const s = TWINS.find(z => z.id === q.id), v = s.v[q.i], h = v.h.v, d = v.d.v, k = v.k != null ? v.k : r6(-v.a * h * h), p = PQ(v.a, r6(-2 * v.a * h), r6(v.a * h * h + k)), x1 = r6(h - d), x2 = r6(h + d), y = r6(v.a * d * d + k), Y = v.a < 0 ? k : r6(v.a * h * h + k); return { s, p, h, d, k, x1, x2, y, y0:r6(v.a * h * h + k), X:2 * h, top:Y, up:v.a > 0, hR:v.h }; }
    if(isUse(K)){ const s = USES.find(u => u.id === K), p = PQ(...(q.v || s.v[q.i])), z = zerP(p), [hR, kR] = vtP(p), f = facP(p), h = hR.v, k = kR.v; return Object.assign({ s, p, z, f, hR, kR, h, k, c:p.c.v, up:p.a.n > 0, last:z.v[1] }, overOf(s, p, h, k)); }
    const p = PQ(...q.p), z = zerP(p), [hR, kR] = vtP(p), h = hR.v, k = kR.v; if(K === "forms"){ const g = q.odd === "ver" ? mulV(p.a, negR(hR), kR) : p; return { p, z, f:facP(p), hR, kR, h, k, c:p.c, up:p.a.n > 0, V:g, n:q.odd ? 2 : 1, win:winP(p, q.odd ? [[-h, k]] : null) }; }
    let ch = null; if(K === "sketch"){ /* one more x to check: not one that has been used already, and on the plane */
      const W = winP(p), tw = 2 * h, ok = d => { const x = r6(h + d), y = numP(p, x); return Math.abs(x) > 1e-9 && Math.abs(x - tw) > 1e-9 && !z.v.some(r => Math.abs(r - x) < 1e-9) ? { x, y, on:y < W.y1 - .4 && y > W.y0 + .4 } : null; }, C = [1, -1, 2, -2, 3, -3, .5, -.5].map(ok).filter(Boolean); ch = C.find(c => c.on) || C[0]; if(Math.abs(p.a.v) <= 1){ const w = C.find(c => !c.on && isInt(c.x) && Math.abs(c.y - k) <= 9); if(w && !isInt(ch.x)) ch = w; } }
    return { p, z, f:facP(p), hR, kR, h, k, c:p.c, up:p.a.n > 0, chk:ch && toR(ch.x), win:winP(p, ch ? [[ch.x, ch.y]] : null) };
  }
  /* a(x − h)² + k multiplied out */
  const mulV = (a, h, k) => ({ a, b:mulR(toR(-2), mulR(a, h)), c:addR(mulR(a, mulR(h, h)), k) });
  /* a height that is passed twice, at friendly places: for "how long is it above …?" */
  function overOf(s, p, h, k){
    if(!s.over) return {}; const a = p.a.v, C = []; for(const d of [1, 2, 3, 4, .5, 1.5, 2.5, 3.5, 5]){ const x1 = r6(h - d), y = r6(k + a * d * d); if(!isInt(x1) || x1 < 0 || !isInt(y * 2) || y <= 0 || Math.abs(y - p.c.v) < 1e-9) continue; C.push({ d, x1, x2:r6(h + d), y }); }
    return C.length ? { ov:C.find(c => isInt(c.y)) || C[0] } : {};
  }
  /* the window that holds everything worth finding on a parabola */
  function winP(p, more){
    const z = zerP(p), [h, k] = vtP(p).map(r => r.v), c = p.c.v, up = p.a.v > 0 ? 1 : -1, P = [[0, 0], [h, k], [0, c], [2 * h, c]].concat(z.v.map(x => [x, 0]), more || []), top = Math.max(...P.map(q => q[1] * up)); P.push([h, up * (top + 1.4)]); P.push([h, k - up * .8]); return winOf(P, { pad:1.1, min:[10, 9] });
  }
  function okQ(q){
    if(q.kind === "story" || q.kind === "twin" || isUse(q.kind)) return { ok:true }; const p = q.f ? mulF(FT(1, ...q.f)) : PQ(...q.p), [h, k] = vtP(p); if(Math.abs(h.v) > 9 || Math.abs(k.v) > 24 || Math.abs(p.c.v) > 40) return { ok:false, msg:"That parabola goes a long way off the plane. Use smaller numbers." }; return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){ return ["MA5-NLI-P-01", q.tab === 1 ? "Path: find the x- and y-intercepts of a parabola from its equation" : q.tab === 2 ? "Path: the axis of symmetry, from the midpoint of the x-intercepts or x = −b/2a" : q.tab === 3 ? "Path: find the vertex of a parabola in different ways" : q.tab === 4 ? "Path: graph y = ax² + bx + c by finding its features, without graphing software" : "Path: use the features of a parabola to answer questions", true]; }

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


  /* ================= relate/para.js: any parabola, y = ax² + bx + c, exact and in three forms (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js, plane.js, lines.js, forms.js and steps.js. (quad.js is only for y = kx² + c.)
     A parabola is PQ(a, b, c), three fractions from rat(). A product of two lines is { k, f:[[m, n], [m, n]] } for k(mx + n)(mx + n); sf:true writes 5 + x, not x + 5.
       valP(p, x) its height as a fraction · numP(p, x) as a number · hxP(p) the axis, x = −b/2a · vtP(p) the vertex [x, y], two fractions
       zerP(p) where it meets the x-axis: { n: 0, 1 or 2, r:[fractions] or null, v:[numbers], sd: the surd (h ± s√m)/d }
       mulF(f) multiplies a product out · facP(p) the product, whole numbers in the brackets, or null · zerF(f) where each bracket is 0
       gpH/gpT(p, o) y = ax² + bx + c · fpH/fpT(f, o) the product · vpH/vpT(p, o) y = a(x − h)² + k     H as HTML, T for the board
            o = { y, x other letters, col colours: c blue, the two brackets purple and orange, a and the vertex purple; bare: only what y is equal to }
       brH(f, i) one bracket's line without its brackets: 10 − x · surdH(sd) 3 ± √5, one of them with a sign
       subP(p, x) the equation with a number put in: 2 × 3² − 6 × 3 + 5 · subW(p, x, end, first) the same, able to wrap between its terms · subF(f, x) (3 − 1)(3 − 5)
       ptR([x, y]) a point of fractions as HTML, ptRT for the board
       readP("y = 2(x − 3)² − 4") → { p, form:"gen" "fac" or "ver", f } or { err }   any form
       cupS(sp, key, F, p, c, o) draws it on a plot, only the part on the plot.  o = { a, b from where to where, t 0 to 1 grows from o.from, sw, dash, o, z }
       cupLab(sp, key, F, p, words, c, o) its equation beside one arm · axisS(sp, key, F, h, o) the axis of symmetry with its equation
       halfS(sp, key, F, x1, x2, y, o) two equal arrows from the middle out to x1 and x2 */
  const PQ = (a, b, c) => ({ a:toR(a), b:toR(b), c:toR(c) });
  const valP = (p, x) => { const X = toR(x); return addR(mulR(addR(mulR(p.a, X), p.b), X), p.c); }, numP = (p, x) => r6((p.a.v * x + p.b.v) * x + p.c.v);
  const divR = (a, b) => rat(a.n * b.d, a.d * b.n), hxP = p => divR(negR(p.b), mulR(toR(2), p.a)), vtP = p => { const h = hxP(p); return [h, valP(p, h)]; };
  const eqPar = (p, q) => eqR(p.a, q.a) && eqR(p.b, q.b) && eqR(p.c, q.c), wholeP = p => { const D = lcm(lcm(p.a.d, p.b.d), p.c.d); return [p.a, p.b, p.c].map(r => r.n * D / r.d); };
  const discP = p => subR(mulR(p.b, p.b), mulR(toR(4), mulR(p.a, p.c)));
  function zerP(p){
    const [a, b, c] = wholeP(p), D = b * b - 4 * a * c; if(D < 0) return { n:0, r:[], v:[] }; if(D === 0){ const h = rat(-b, 2 * a); return { n:1, r:[h], v:[h.v] }; }
    const q = Math.round(Math.sqrt(D)); if(q * q === D){ const r = [rat(-b - q, 2 * a), rat(-b + q, 2 * a)].sort((x, y) => x.v - y.v); return { n:2, r, v:r.map(z => z.v) }; }
    let s = 1, m = D; for(let i = 2; i * i <= m; i++) while(m % (i * i) === 0){ m /= i * i; s *= i; } const d = 2 * Math.abs(a), h = a < 0 ? b : -b, g = gcd(gcd(Math.abs(h), s), d) || 1, sd = { h:h / g, s:s / g, m, d:d / g }, z = Math.sqrt(m) * sd.s; return { n:2, r:null, v:[(sd.h - z) / sd.d, (sd.h + z) / sd.d], sd };
  }
  const surdH = (z, sg) => { const g = sg == null ? "±" : sg > 0 ? "+" : MINUS, t = (z.h ? `${vs(z.h)} ${g} ` : sg == null ? "±" : sg > 0 ? "" : MINUS) + (z.s === 1 ? "" : vs(z.s)) + RAD(vs(z.m)); return `<span class="nw eqn">${z.d === 1 ? t : FR(t, vs(z.d))}</span>`; };
  const mulF = f => { const [[m, n], [u, v]] = f.f, k = f.k; return { a:mulR(k, toR(m * u)), b:mulR(k, toR(m * v + n * u)), c:mulR(k, toR(n * v)) }; };
  const FT = (k, a, b) => ({ k:toR(k), f:[a, b] }), zerF = f => f.f.map(([m, n]) => rat(-n, m));
  function facP(p){ const z = zerP(p); if(!z.n || !z.r) return null; const r = z.n === 1 ? [z.r[0], z.r[0]] : z.r, F = r.map(q => q.n === 0 ? [1, 0] : [q.d, -q.n]); return { k:divR(p.a, toR(F[0][0] * F[1][0])), f:F }; }

  /* ---------------- writing it ---------------- */
  const PWr = { H:{ W:WH, s:h => `<sup>${h}</sup>`, pu:s => `<span class="cTimes">${s}</span>`, or:s => `<span class="cStep">${s}</span>`, bl:s => `<span class="cStart">${s}</span>` }, T:{ W:WT, s:h => `^{${h}}`, pu:s => `[p]${s}[/]`, or:s => `[o]${s}[/]`, bl:s => `[b]${s}[/]` } };
  const coeW = (r, W) => r.v === 1 ? "" : r.v === -1 ? MINUS : (r.n < 0 ? MINUS : "") + W.n(absR(r));
  function gpW(p, o, K){
    o = o || {}; const { W } = PWr[K], X = W.v(o.x || "x"), P = PWr[K], T = [[p.a, X + P.s("2")], [p.b, X], [p.c, ""]]; let h = "";
    T.forEach(([r, x], i) => { if(r.n === 0) return; const a = absR(r), t = (x && a.v === 1 ? "" : W.n(a)) + x, sg = h ? ` ${r.n < 0 ? MINUS : "+"} ` : r.n < 0 ? MINUS : ""; h += o.col && i === 2 ? P.bl(sg + t) : sg + t; }); return h || "0";
  }
  /* a line on its own: 10 − x is written that way round, not −x + 10 */
  const brW = (m, n, X, W, sf) => { const mx = coeW(toR(m), W) + X; return n === 0 ? mx : sf && m > 0 && n > 0 ? `${W.n(toR(n))} + ${mx}` : m < 0 && n > 0 ? `${W.n(toR(n))} ${MINUS} ${coeW(toR(-m), W)}${X}` : `${mx} ${n < 0 ? MINUS : "+"} ${W.n(absR(toR(n)))}`; };
  function fpW(f, o, K){
    o = o || {}; const { W, s, pu, or } = PWr[K], X = W.v(o.x || "x"), [A, B] = f.f, k = coeW(f.k, W), one = z => z[1] === 0 && z[0] > 0, br = z => one(z) ? brW(z[0], z[1], X, W) : `(${brW(z[0], z[1], X, W, f.sf)})`, cp = o.col ? pu : z => z, co = o.col ? or : z => z;
    if(A[0] === B[0] && A[1] === B[1]) return A[1] === 0 ? `${coeW(mulR(f.k, toR(A[0] * A[0])), W)}${X}${s("2")}` : `${k}${br(A)}${s("2")}`; if(one(B) && !one(A)) return k + co(br(B)) + cp(br(A)); return k + cp(br(A)) + co(br(B));
  }
  function vpW(p, o, K){
    o = o || {}; const { W, s, pu } = PWr[K], X = W.v(o.x || "x"), [h, k] = vtP(p), c = o.col ? pu : z => z, a = coeW(p.a, W), t = (h.n === 0 ? X : `(${X} ${h.n < 0 ? "+" : MINUS} ${c(W.n(absR(h)))})`) + s("2"); return a + t + (k.n === 0 ? "" : ` ${c(`${k.n < 0 ? MINUS : "+"} ${W.n(absR(k))}`)}`);
  }
  const wrP = (body, K, o) => { const y = o && o.bare ? "" : PWr[K].W.v(o && o.y || "y") + " = "; return K === "H" ? nwE(y + body) : y + body; };
  const gpH = (p, o) => wrP(gpW(p, o, "H"), "H", o), gpT = (p, o) => wrP(gpW(p, o, "T"), "T", o), fpH = (f, o) => wrP(fpW(f, o, "H"), "H", o), fpT = (f, o) => wrP(fpW(f, o, "T"), "T", o), vpH = (p, o) => wrP(vpW(p, o, "H"), "H", o), vpT = (p, o) => wrP(vpW(p, o, "T"), "T", o);
  const brH = (f, i, x) => nwE(brW(f.f[i][0], f.f[i][1], LV(x || "x"), WH, f.sf)), brT = (f, i, x) => brW(f.f[i][0], f.f[i][1], `~${x || "x"}~`, WT, f.sf);
  /* a number put in place of x: in brackets when it is negative or a fraction */
  const numIn = r => r.n < 0 || r.d !== 1 && !asDec(r) ? `(${ratH(r)})` : ratH(r);
  function subT(p, x){
    const X = toR(x), t = numIn(X), co = (r, z) => { const a = absR(r); return a.v === 1 ? z : `${ratH(a)} × ${z}`; }, T = [(p.a.n < 0 ? MINUS : "") + co(p.a, (p.a.v === -1 && X.n >= 0 ? `(${ratH(X)})` : t) + "<sup>2</sup>")];
    if(p.b.n) T.push(`${p.b.n < 0 ? MINUS : "+"} ${co(p.b, t)}`); if(p.c.n) T.push(`${p.c.n < 0 ? MINUS : "+"} ${ratH(absR(p.c))}`); return T;
  }
  const subP = (p, x) => `<span class="eqn">${subT(p, x).join(" ")}</span>`;
  /* the same on a narrow card: it can only wrap between terms. `end` is what comes after it, "= 5." */
  const subW = (p, x, end, first) => (first ? [first] : []).concat(subT(p, x), end ? [end] : []).map((t, i, A) => nwE(first && i === 0 ? `${t} ${A[1]}` : t)).filter((t, i) => !(first && i === 1)).join(" ");
  function subBr(z, x){ const [m, n] = z, r = toR(x), a = Math.abs(m), t = a === 1 ? (m < 0 && r.n < 0 ? `(${ratH(r)})` : ratH(r)) : `${vs(a)} × ${numIn(r)}`; return n === 0 ? (m < 0 ? MINUS : "") + t : m < 0 ? n > 0 ? `${vs(n)} ${MINUS} ${t}` : `${MINUS}${t} ${MINUS} ${vs(-n)}` : `${t} ${n < 0 ? MINUS : "+"} ${vs(Math.abs(n))}`; }
  const subF = (f, x) => nwE(`${coeW(f.k, WH)}(${subBr(f.f[0], x)})(${subBr(f.f[1], x)})`), brAt = (f, i, x) => addR(mulR(toR(f.f[i][0]), toR(x)), toR(f.f[i][1]));
  const ptR = q => `<span class="nw">(${ratT(q[0])},\u00a0${ratT(q[1])})</span>`, ptRT = q => `(${ratT(q[0])}, ${ratT(q[1])})`, nP = q => [q[0].v, q[1].v];

  /* ---------------- reading one that has been typed ---------------- */
  function readP(t){
    const bad = { err:"Type an equation such as y = x² − 6x + 5, y = (x − 1)(x − 5) or y = (x − 3)² − 4." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, "").replace(/^y=/, "").replace(/=y$/, "");
    if(!s) return bad; if(/[a-wyz]/.test(s)) return { err:"Use x and y only, with y on its own on one side." }; if(/=/.test(s)) return { err:"Type it as y = …, with y on its own." };
    const K = s.match(/\d+\.?\d*|\.\d+|[x()+\-*/^]/g); if(!K || K.join("") !== s) return bad; let i = 0, big = false; const Z = [toR(0), toR(0), toR(0)], add = (u, v, g) => u.map((r, j) => addR(r, g < 0 ? negR(v[j]) : v[j]));
    const mul = (u, v) => { const o = [0, 0, 0, 0, 0].map(() => toR(0)); u.forEach((r, a) => v.forEach((q, b) => { o[a + b] = addR(o[a + b], mulR(r, q)); })); if(o[3].n || o[4].n){ big = true; return null; } return o.slice(0, 3); }, dec = n => { const d = (n.split(".")[1] || "").length; return d > 3 ? null : rat(+n, 1); };
    const expr = () => { let g = 1; while(K[i] === "+" || K[i] === "-"){ if(K[i] === "-") g = -g; i++; } let v = term(); if(!v) return null; if(g < 0) v = add(Z, v, -1); while(K[i] === "+" || K[i] === "-"){ const o = K[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = add(v, w, o); } return v; };
    const term = () => { let v = pow(); if(!v) return null; while(i < K.length && !"+-)".includes(K[i])){ let op = "*"; if(K[i] === "*" || K[i] === "/") op = K[i++]; const w = pow(); if(!w) return null; if(op === "/"){ if(w[1].n || w[2].n || !w[0].n) return null; v = v.map(r => divR(r, w[0])); } else v = mul(v, w); if(!v) return null; } return v; };
    const pow = () => { let v = atom(); if(!v) return null; if(K[i] === "^"){ i++; const n = K[i++]; if(n === "1") return v; if(n !== "2"){ big = big || /^\d+$/.test(n || ""); return null; } v = mul(v, v); } return v; };
    const atom = () => { const t = K[i]; if(t == null) return null; if(t === "-"){ i++; const v = pow(); return v && add(Z, v, -1); } if(t === "("){ i++; const v = expr(); if(!v || K[i] !== ")") return null; i++; return v; } if(t === "x"){ i++; return [toR(0), toR(1), toR(0)]; } if(/^[\d.]/.test(t)){ const r = dec(t); if(!r) return null; i++; return [r, toR(0), toR(0)]; } return null; };
    const v = expr(); if(!v || i !== K.length) return big ? { err:"That has a power bigger than 2. A parabola has x² and nothing higher." } : bad; if(!v[2].n) return { err:"There is no x² in that, so it isn’t a parabola." };
    const p = { a:v[2], b:v[1], c:v[0] }, two = (s.match(/\(/g) || []).length, form = /\)\^2/.test(s) ? "ver" : /x\(|\)\(|\)\*\(|\)x|\)\*x|x\*\(/.test(s) ? "fac" : "gen"; return { p, form, f:form === "fac" ? facP(p) : null, two };
  }

  /* ---------------- drawing it ---------------- */
  /* the parts of it that are on the plot: [[x, x], …] */
  function cupOn(F, p, a0, b0){
    const h = -p.b.v / (2 * p.a.v), k = p.c.v - p.b.v * p.b.v / (4 * p.a.v), at = y => { const z = (y - k) / p.a.v; return z < 0 ? null : Math.sqrt(z); }, far = at(p.a.v > 0 ? F.y1 : F.y0), near = at(p.a.v > 0 ? F.y0 : F.y1), a = Math.max(F.x0, a0 == null ? -1e9 : a0), b = Math.min(F.x1, b0 == null ? 1e9 : b0); if(far == null) return [];
    return (near ? [[h - far, h - near], [h + near, h + far]] : [[h - far, h + far]]).map(z => [Math.max(z[0], a), Math.min(z[1], b)]).filter(z => z[1] - z[0] > 1e-9);
  }
  function cupS(sp, key, F, p, c, o){
    o = o || {}; const t = o.t == null ? 1 : o.t; if(t <= 0) return; const h = o.from == null ? hxP(p).v : o.from, w = Object.assign({}, o); ["t", "a", "b", "from", "keepOff"].forEach(k => delete w[k]);
    cupOn(F, p, o.a, o.b).forEach(([a, b], j) => {
      if(t < 1){ const m = clamp(h, a, b); a = lerp(m, a, t); b = lerp(m, b, t); } if(b - a < 1e-9) return; const n = 90, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push([F.X(x), F.Y((p.a.v * x + p.b.v) * x + p.c.v)]); }
      sp.push(plS(j ? key + "r" : key, P, c, Object.assign({ sw:lw(), z:2, soft:true, lines:o.keepOff === false ? null : P.filter((q, i) => i % 6 === 0).map((q, i, A) => i ? { x1:A[i - 1][0], y1:A[i - 1][1], x2:q[0], y2:q[1] } : null).filter(Boolean) }, w)));
    });
  }
  function cupLab(sp, key, F, p, h, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.1, w = txW(h, fs), Z = cupOn(F, p, o.a, o.b); if(!Z.length) return; const L = Z[0], R = Z[Z.length - 1], m = hxP(p).v, ends = [[R[1], 1], [L[0], -1]], C = [], up = p.a.v > 0 ? 1 : -1;
    if(o.side < 0) ends.reverse(); ends.forEach(([x1, s], j) => [.96, .86, .74, .6, .46].forEach((z, i) => { const x = lerp(m, x1, z), y = (p.a.v * x + p.b.v) * x + p.c.v, Y = F.Y(y), X = F.X(x) + s * (u * .55 + w / 2), yy = Y + fs * .34, pen = j * 1.2 + i * 1.6 + (X - w / 2 < F.x + 3 || X + w / 2 > F.R - 3 || yy - fs < F.y || yy > F.B - 3 ? 60 : 0); C.push({ x:X, y:yy, pen }, { x:F.X(x) - s * (u * .7 + w / 2), y:yy, pen:pen + 5 }); }));
    /* or over the turn of the curve, on its outside */
    const vy = numP(p, m), V = F.P([m, vy]); C.push({ x:V[0], y:V[1] + up * u * 1.7 + fs * .3, pen:9 + (vy < F.y0 || vy > F.y1 ? 90 : 0) }); C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  const axisS = (sp, key, F, h, o) => { o = o || {}; const L = UP(typeof h === "number" ? rat(h, 1) : h), c = o.c || COL.times; lineS(sp, key, F, L, c, { dash:"8 6", sw:Math.max(2.4, G.u * .15), t:o.t, from:o.from == null ? 0 : o.from, o:o.o, z:1 }); if(o.lab !== false && (o.t == null || o.t >= .9)) eqLabS(sp, key + "l", F, L, o.lab || `~${o.x || "x"}~ = ${ratT(L.k)}`, c, { at:o.at || [.95, .05, .86, .14, .74, .26], pri:o.pri || 7, o:o.o }); };
  function halfS(sp, key, F, x1, x2, y, o){
    /* a number under the x-axis would look like one of the axis numbers, so on the axis it always goes above */
    o = o || {}; if(y === 0 && !o.dy) o = Object.assign({}, o, { up:true }); const u = G.u, c = o.c || COL.times, m = (x1 + x2) / 2, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, dy = (o.dy || 0) * u, Y = F.Y(y) + dy, M = F.X(m), w = Math.abs(F.X(x2) - F.X(x1)) / 2, fs = o.fs || u * .98, d = o.h == null ? null : o.h; if(t <= 0 || w < 3) return;
    [-1, 1].forEach((s, i) => { sp.push(linS(key + i, [M, Y], [M + s * w * t, Y], c, { sw:Math.max(2.2, u * .14), o:op, h0:false, h1:w * t > u * .8, z:3 })); if(d && t >= .9 && w > txW(d, fs) + u * .7){ const x = M + s * w / 2, up = o.up ? -1 : 1, W = txW(d, fs); sp.push(txS(key + "t" + i, x, Y + (up > 0 ? fs * 1.05 : -fs * .42), d, { fs, c, o:op * seg(t, .9, 1), pri:6, alts:[{ x, y:Y + (up > 0 ? -fs * .42 : fs * 1.05), pen:y === 0 && !o.dy ? 9 : 2 }, { x, y:Y + (up > 0 ? fs * 2 : -fs * 1.4), pen:4 }, { x:x + s * W * .6, y:Y + (up > 0 ? fs * 1.05 : -fs * .42), pen:4 }] })); } });
  }


  /* ================= relate/cups.js: stories that are parabolas (shared by the Linear and Non-linear series) =================
     After para.js. Every business and person is made up.
       PRODS  something worked out by multiplying two changing amounts: a rectangle's sides, a price and how many are sold.
              { id, lv levels, t, sub, v:[choices of numbers], f(v) the two lines, A and B the two amounts { n, u, $ }, P what they multiply to, x { n, u, one }, slot(v), vote(v) → { q, opts, ok }, side(v) → { q, opts, ok, why }, z(v) what each zero means, best(v, x, y) → a sentence, dial: the number that can be changed in Explore (i: which one of v) }
       TWINS  the same height at two different moments or places. { id, t, sub, x, y, v:[{ p, d }], slot(z), top "highest" or "lowest", ask, ask2 }
       USES   a rule for a story, and three questions about it: { id, lv, t, sub, x, y, v:[parabolas], slot(p), q:{ yi, xi, vx } each { q, a(…) } } */
  const rR = (n, d) => rat(n, d || 1), mm = v => vs(v), SF = (k, a, b) => Object.assign(FT(k, a, b), { sf:true });
  const PRODS = [
    { id:"fence", dial:{ step:4, lo:12, hi:28, w:"metres of fence" }, lv:"ab", t:"A garden and a roll of fence", sub:"Agriculture: the most room", v:[20, 16, 24, 28], f:N => SF(1, [1, 0], [-1, N / 2]),
      x:{ n:"width", u:"m", one:"m" }, A:{ n:"width", th:"the width", u:"m" }, B:{ n:"other side", th:"the other side", u:"m" }, P:{ n:"area", u:"m²" }, sq:true,
      slot:N => `You have ${N} m of fence for a rectangular garden. How wide should it be for the most room?`, card:N => [[2, N / 2 - 2], [N / 4 - 1, N / 4 + 1], [N / 2 - 3, 3]],
      vote:N => ({ q:"Which garden has the most room?", ok:"b", opts:[["a", "One 2 m wide"], ["b", `One ${mm(N / 4)} m wide`], ["c", `One ${mm(N / 2 - 2)} m wide`], ["d", `They all have the same: it’s ${N} m of fence each time`]] }),
      side:N => ({ q:"If the width is x, what is the other side?", ok:"a", opts:[["a", `${N / 2} ${MINUS} x`], ["b", `${N} ${MINUS} x`], ["c", `${N} ${MINUS} 2x`]], why:{ a:`Yes: a width and the side next to it use half of the fence, ${N / 2} m.`, b:`That is all of the fence except one side. There are four sides.`, c:`That is what is left for <b>both</b> of the other sides.` } }),
      z:N => [`There is no width, so there is no garden.`, `The two widths use up all ${N} m, so the other side is 0.`], twin:(a, b) => `${mm(a)} m by ${mm(b)} m and ${mm(b)} m by ${mm(a)} m are the same garden, turned round.`,
      best:(N, m, M) => `The most room is ${mm(M)} m², when it is ${mm(m)} m by ${mm(m)} m: a square.` },
    { id:"wall", dial:{ step:4, lo:12, hi:28, w:"metres of fence" }, lv:"ab", t:"A pen against a wall", sub:"Agriculture: the most room", v:[20, 24, 16, 28], f:N => SF(1, [1, 0], [-2, N]),
      x:{ n:"distance out from the wall", u:"m", one:"m" }, A:{ n:"out from the wall", th:"the distance out from the wall", u:"m" }, B:{ n:"along the wall", th:"the length along the wall", u:"m" }, P:{ n:"area", u:"m²" },
      slot:N => `A wall is one side of a rectangular pen. You have ${N} m of fence for the other three sides. How far out from the wall should it go?`, card:N => [[2, N - 4], [N / 4 - 1, N / 2 + 2], [N / 2 - 2, 4]],
      vote:N => ({ q:"Which pen has the most room?", ok:"b", opts:[["a", "One 2 m out from the wall"], ["b", `One ${mm(N / 4)} m out`], ["c", `One ${mm(N / 2 - 2)} m out`], ["d", `They all have the same: it’s ${N} m of fence each time`]] }),
      side:N => ({ q:"If it goes out x, how long is it along the wall?", ok:"a", opts:[["a", `${N} ${MINUS} 2x`], ["b", `${N} ${MINUS} x`], ["c", `${N / 2} ${MINUS} x`]], why:{ a:`Yes: the two sides that go out from the wall use 2x of the fence.`, b:`Two sides go out from the wall, one at each end.`, c:`That is for a fence on all four sides. The wall is one of these.` } }),
      z:N => [`It doesn’t go out from the wall at all, so there is no pen.`, `The two sides going out use up all ${N} m, so there is none left to go along the wall.`],
      best:(N, m, M) => `The most room is ${mm(M)} m²: ${mm(m)} m out and ${mm(N - 2 * m)} m along the wall.` },
    { id:"stall", dial:{ i:2, step:1, lo:1, hi:5, w:"fewer sold for each $1" }, lv:"bc", t:"A cupcake stall", sub:"Commerce: price and how many sell", v:[[5, 30, 2], [6, 24, 2], [4, 40, 4], [3, 45, 5]], f:z => SF(1, [1, z[0]], [-z[2], z[1]]),
      x:{ n:"price rise", u:"dollars", one:"dollar", $:true }, A:{ n:"price", th:"the price", u:"", $:true }, B:{ n:"number sold", th:"the number sold", u:"sold" }, P:{ n:"takings", w:"money", u:"", $:true }, then:At => `Then the price is ${At} dollars.`,
      slot:z => `Cupcakes at $${z[0]} each: ${z[1]} are sold. For every $1 the price goes up, ${z[2]} fewer are sold. Which price takes the most money?`, rows:z => [0, 1, 2].map(i => [money(z[0] + i), `${z[1] - z[2] * i} sold`]),
      vote:(z, m) => ({ q:"Which price takes the most money?", ok:"b", opts:[["a", `$${z[0]}: it sells the most`], ["b", `$${z[0] + m}`], ["c", `$${z[0] + z[1] / z[2] - 1}: the highest price that still sells`]] }),
      side:z => ({ q:"The price goes up by x dollars. How many are sold?", ok:"a", opts:[["a", `${z[1]} ${MINUS} ${z[2]}x`], ["b", `${z[1]} + ${z[2]}x`], ["c", `${z[1]} ${MINUS} x`]], why:{ a:`Yes: ${z[2]} fewer for each dollar, so ${z[2]}x fewer for x dollars.`, b:`The price goes up, so do more people buy one, or fewer?`, c:`Each dollar takes off ${z[2]}, not 1.` } }),
      z:z => [`A price rise of ${MINUS}$${z[0]} makes them free, so no money comes in.`, `The price is so high that nobody buys one.`],
      best:(z, m, M) => `The most money is ${money(M)}: ${z[1] - z[2] * m} cupcakes at $${z[0] + m} each.` },
    { id:"bus", dial:{ i:0, step:10, lo:10, hi:40, w:"people to start with" }, lv:"bc", t:"A bus trip", sub:"Commerce: more people, lower fares", v:[[20, 30], [10, 30], [20, 40], [30, 40]], f:z => SF(1, [1, z[0]], [-1, z[1]]),
      x:{ n:"extra people", le:"number of extra people", u:"people", one:"person" }, A:{ n:"people", th:"the number of people", u:"" }, B:{ n:"fare", th:"the fare", u:"", $:true }, P:{ n:"money", u:"", $:true }, then:At => `Then there are ${At} people.`,
      slot:z => `${z[0]} people are going on a bus trip for $${z[1]} each. Every extra person makes the fare $1 less for everyone. How many extra people bring in the most money?`, rows:z => [0, 1, 2].map(i => [`${z[0] + i} people`, `${money(z[1] - i)} each`]),
      vote:(z, m) => ({ q:"How many extra people bring in the most money?", ok:"b", opts:[["a", "None: keep the fare high"], ["b", `${m} extra`], ["c", `${z[1] - 5} extra: the more the better`]] }),
      side:z => ({ q:"There are x extra people. What is the fare?", ok:"a", opts:[["a", `${z[1]} ${MINUS} x`], ["b", `${z[1]} + x`], ["c", `${z[1]} ${MINUS} ${z[0]}x`]], why:{ a:`Yes: $1 less for each extra person, so x dollars less.`, b:`More people make the fare lower.`, c:`Each extra person takes $1 off the fare, so x of them take off x dollars.` } }),
      z:z => [`${MINUS}${z[0]} extra people means ${z[0]} fewer, so nobody is on the bus.`, `With ${z[1]} extra people the fare is $0.`],
      best:(z, m, M) => `The most money is ${money(M)}: ${z[0] + m} people at ${money(z[1] - m)} each.` },
    { id:"trees", dial:{ i:2, step:1, lo:1, hi:3, w:"kg less for each extra tree" }, lv:"bc", t:"An orchard", sub:"Agriculture: how many trees?", v:[[20, 60, 2], [30, 40, 1], [10, 50, 1]], f:z => SF(1, [1, z[0]], [-z[2], z[1]]),
      x:{ n:"extra trees", le:"number of extra trees", u:"trees", one:"tree" }, A:{ n:"trees", th:"the number of trees", u:"" }, B:{ n:"kg from each tree", th:"the fruit from each tree", u:"kg" }, P:{ n:"fruit", u:"kg" }, then:At => `Then there are ${At} trees.`,
      slot:z => `${z[0]} trees in an orchard give ${z[1]} kg of fruit each. Every extra tree crowds the others, and each tree gives ${z[2]} kg less. How many extra trees give the most fruit?`, rows:z => [0, 1, 2].map(i => [`${z[0] + i} trees`, `${z[1] - z[2] * i} kg each`]),
      vote:(z, m) => ({ q:"How many extra trees give the most fruit?", ok:"b", opts:[["a", "None: don’t crowd them"], ["b", `${m} extra`], ["c", `${z[1] / z[2] - 5} extra: the more trees the better`]] }),
      side:z => ({ q:"There are x extra trees. What does each tree give?", ok:"a", opts:[["a", `${z[1]} ${MINUS} ${z[2] === 1 ? "" : z[2]}x`], ["b", `${z[1]} + ${z[2] === 1 ? "" : z[2]}x`], ["c", `${z[1]} ${MINUS} ${z[0]}x`]], why:{ a:`Yes: ${z[2]} kg less for each extra tree.`, b:`Crowding makes each tree give less.`, c:`Each extra tree takes off ${z[2]} kg, not ${z[0]}.` } }),
      z:z => [`${MINUS}${z[0]} extra trees means ${z[0]} fewer, so there are no trees left.`, `With ${mm(z[1] / z[2])} extra trees it is so crowded that nothing grows.`],
      best:(z, m, M) => `The most fruit is ${vs(M)} kg: ${z[0] + m} trees giving ${vs(z[1] - z[2] * m)} kg each.` }
  ];
  /* the same height twice. h the axis, a and k the parabola a(x − h)² + k, d how far each side of the axis the two sightings are */
  const TWINS = [
    { id:"ball", t:"A ball goes past a window", sub:"Science: up and down again", top:"highest", ac:"the time", mt:"It comes down the same way it went up", x:{ n:"time", u:"seconds", one:"second", s:"s" }, y:{ n:"height", u:"m", s:"m" }, v:[{ a:-5, h:rR(5, 2), d:rR(3, 2) }, { a:-5, h:rR(3), d:rR(1) }, { a:-5, h:rR(5, 2), d:rR(1, 2) }],
      slot:(x1, x2, y) => `A ball is thrown up from the ground. It goes past a window ${mm(y)} m up after ${mm(x1)} ${x1 === 1 ? "second" : "seconds"}, and again after ${mm(x2)} seconds. When was it at its highest?`, ask:"When was the ball at its highest?", ask2:"It left the ground at 0 seconds. When does it land?", at0:"when it left the ground", far:"it lands" },
    { id:"jet", t:"Water from a hose", sub:"Science: the path of a jet of water", top:"highest", ac:"the distance from the hose", mt:"The water comes down the same way it went up", x:{ n:"distance", u:"metres", one:"metre", s:"m" }, y:{ n:"height", u:"m", s:"m" }, v:[{ a:-.5, h:rR(3), d:rR(2) }, { a:-.25, h:rR(4), d:rR(3) }, { a:-.5, h:rR(3), d:rR(1) }, { a:-.25, h:rR(5), d:rR(3) }],
      slot:(x1, x2, y) => `Water from a hose lying on the ground is ${mm(y)} m high when it is ${mm(x1)} m away, and ${mm(y)} m high again when it is ${mm(x2)} m away. Where is it highest?`, ask:"How far away is the highest point?", ask2:"The hose is at 0 m. How far away does the water land?", at0:"at the hose", far:"the water lands" },
    { id:"bowl", t:"A skate bowl", sub:"Design and technology: where is the bottom?", top:"lowest", ac:"the distance across the bowl", mt:"It goes up again the same way it came down", x:{ n:"distance across", u:"metres", one:"metre", s:"m" }, y:{ n:"height", u:"m", s:"m" }, v:[{ a:.125, h:rR(4), d:rR(3), k:0 }, { a:.125, h:rR(6), d:rR(4), k:0 }, { a:.25, h:rR(4), d:rR(2), k:0 }],
      slot:(x1, x2, y) => `A skate bowl has the shape of a parabola. It is ${mm(y)} m above its lowest point at ${mm(x1)} m across, and again at ${mm(x2)} m across. Where is the bottom?`, ask:"How far across is the bottom?", ask2:"One rim is at 0 m. Where is the other rim, at the same height?", at0:"at the first rim", far:"the other rim is" }
  ];
  const secs = x => `${x} ${x === "1" ? "second" : "seconds"}`;
  /* a rule and three questions about it. dial: how much b and c change by in Explore */
  const USES = [
    { id:"throw", dial:{ b:5, c:5 }, lv:"ab", t:"A ball thrown upwards", sub:"Science: height and time", x:{ l:"t", n:"time", u:"seconds", one:"second", s:"s" }, y:{ l:"h", n:"height", u:"m", s:"m" }, v:[[-5, 20, 25], [-5, 10, 15], [-5, 15, 20], [-5, 25, 30], [-5, 10, 40], [-5, 20, 60]], ab:[1, 0],
      slot:(E, p) => `A ball is thrown up from a balcony. Its height after t seconds is ${E} metres.`, q:{ yi:{ q:"How high is the balcony?", a:v => `The balcony is ${v} m high.` }, xi:{ q:"When does it land?", a:v => `It lands after ${secs(v)}.`, no:"is before it was thrown" }, vx:{ q:"How high does it go?", a:(x, y) => `It goes ${y} m high, ${secs(x)} after it was thrown.`, x:"When is it at its highest?" } }, top:"highest", over:{ q:y => `For how long is it more than ${y} m high?`, a:(y, w) => `It is more than ${y} m high for ${w} seconds.` } },
    { id:"spout", dial:{ b:1, c:1 }, lv:"ab", t:"Water from a tower", sub:"Science: the path of the water", x:{ l:"x", n:"distance", u:"metres", one:"metre", s:"m" }, y:{ l:"y", n:"height", u:"m", s:"m" }, v:[[-1, 4, 5], [-1, 2, 8], [-1, 2, 3], [-1, 3, 4], [-1, 5, 6]],
      slot:(E, p) => `Water shoots out of a spout on a tower. When it is x metres from the tower, its height is ${E} metres.`, q:{ yi:{ q:"How high is the spout?", a:v => `The spout is ${v} m high.` }, xi:{ q:"How far away does the water land?", a:v => `It lands ${v} m from the tower.`, no:"is behind the tower" }, vx:{ q:"How high does the water go?", a:(x, y) => `It goes ${y} m high, ${x} m from the tower.`, x:"How far away is its highest point?" } }, top:"highest", over:{ q:y => `Over what distance is it more than ${y} m high?`, a:(y, w) => `It is more than ${y} m high for ${w} m.` } },
    { id:"shirts", dial:{ b:20, c:100 }, lv:"bcd", t:"Selling T-shirts", sub:"Commerce: profit and loss", x:{ l:"p", n:"price", u:"dollars", one:"dollar", s:"", $:true }, y:{ l:"P", n:"profit", u:"", s:"", $:true }, v:[[-10, 200, -750], [-10, 160, -550], [-10, 240, -800], [-5, 150, -625], [-10, 220, -960]],
      slot:(E, p) => `A school sells T-shirts at p dollars each. The profit is ${E} dollars.`, q:{ yi:{ q:"What happens if they give them away?", a:v => `If they are free, the school loses ${v}.` }, xi:{ q:"Which prices only just break even?", a:(v, w) => `It breaks even at ${v} and at ${w}.` }, vx:{ q:"What is the most profit it can make?", a:(x, y) => `The most profit is ${y}, at ${x} each.`, x:"Which price makes the most profit?" } }, top:"highest", over:{ q:y => `Between which prices is the profit more than ${y}?`, a:(y, w, a, b) => `The profit is more than ${y} between ${a} and ${b}.` } },
    { id:"dive", dial:{ b:1, c:1 }, lv:"bcd", t:"A seabird dives", sub:"Science: above and below the water", x:{ l:"t", n:"time", u:"seconds", one:"second", s:"s" }, y:{ l:"h", n:"height", u:"m", s:"m" }, v:[[2, -12, 10], [1, -6, 5], [2, -8, 6], [1, -8, 7], [1, -5, 4], [2, -10, 8]],
      slot:(E, p) => `A seabird dives for a fish. Its height above the water after t seconds is ${E} metres.`, q:{ yi:{ q:"How high was it when it started to dive?", a:v => `It started ${v} m above the water.` }, xi:{ q:"When does it go into the water, and when does it come out?", a:(v, w) => `It goes in after ${secs(v)} and comes out after ${secs(w)}.` }, vx:{ q:"How deep does it go?", a:(x, y) => `It goes ${y} m under the water, ${secs(x)} into the dive.`, x:"When is it at its deepest?" } }, top:"lowest" },
    { id:"arch", dial:{ b:.5, c:1 }, lv:"cd", t:"An arch over a road", sub:"Design and technology: will it fit?", x:{ l:"x", n:"distance across", u:"metres", one:"metre", s:"m" }, y:{ l:"y", n:"height", u:"m", s:"m" }, v:[[-.5, 4, 0], [-.25, 3, 0], [-.5, 5, 0], [-.25, 2, 0], [-.5, 3, 0]],
      slot:(E, p) => `An arch goes over a road. At x metres from one side, it is ${E} metres high.`, q:{ yi:null, xi:{ q:"How wide is the arch at road level?", a:(v, w) => `The arch is ${w} m wide.`, wide:true }, vx:{ q:"How high is the arch?", a:(x, y) => `The arch is ${y} m high, ${x} m from the side.`, x:"How far from the side is its highest point?" } }, top:"highest", over:{ q:y => `How wide is it ${y} m above the road?`, a:(y, w) => `${y} m above the road it is ${w} m wide.` } }
  ];


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const x_ = LV("x"), y_ = LV("y"), a_ = LV("a"), b_ = LV("b"), c_ = LV("c"), eq = h => `<span class="nw eqn">${h}</span>`, BL = x => `<b class="cStart">${x}</b>`, X2 = `${x_}<sup>2</sup>`;
  const GEN = eq(`${y_} = ${a_}${X2} + ${b_}${x_} + ${c_}`), AXR = eq(`${x_} = ${FR(MINUS + b_, "2" + a_)}`);
  /* the letters in a plain sentence, set as maths */
  const IV = (s, l) => String(s).replace(new RegExp(`(^|[^A-Za-z<\\/])${l || "x"}(?![A-Za-z])`, "g"), (m, a) => a + LV(l || "x"));
  const nT = v => ratT(toR(v)), xE = (v, l) => eq(`${LV(l || "x")} = ${nT(v)}`), yE = (v, l) => eq(`${LV(l || "y")} = ${nT(v)}`), PH = (a, b) => ptR([toR(a), toR(b)]), PB = (a, b) => `<b class="nw">${ptR([toR(a), toR(b)])}</b>`;
  const uniq = o => o.filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i), three = o => uniq(o).slice(0, 3), sg = r => { const z = toR(r); return ` ${z.n < 0 ? MINUS : "+"} ${numH(absR(z))}`; }, ups = v => v < 0 ? "down" : "up", pl = (n, one, many) => `${vs(n)} ${n === 1 ? one : many}`;
  function stepsFor(add0, q, R, set){
    /* the right answer isn't always first: mixed up, but in the same order every time for the same question */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    (isUse(q.kind) ? stepsUse : { story:stepsStory, prod:stepsProd, twin:stepsTwin, mid:stepsMid, form:stepsForm, back:stepsBack, ways:stepsWays, read:stepsRead, forms:stepsForms, sketch:stepsSketch, count:stepsCount }[q.kind])(add, q, R, set);
  }
  const fmQ = (z, v) => z.$ ? money(v) : vs(v) + (z.u && z.u !== z.n ? " " + z.u : ""), mU = z => z.u === "m" || z.u === "kg" ? " " + z.u : "", fmP = (z, v) => z.u === "sold" ? vs(v) : fmQ(z, v), lnE = f => eq(`${y_} = ${f}`);

  /* ---------------- tab 1: a story ---------------- */
  function stepsStory(add, q, R, set){
    const { s, v, f, p, z, m, M, A, B, t1, t2 } = R, V = s.vote(v, m), sd = s.side(v), At = brH(f, 0), Bt = brH(f, 1), Y = fpH(f), P = x => fmQ(s.P, r6(A(x) * B(x))), z0 = z[0] === 0, d = -f.f[1][0];
    if(set.pred) add("vote", "Make a guess", s.sq || s.id === "wall" ? `Every one of these uses all of the fence.` : guessTip(s), { ask:{ keep:true, hold:true, q:V.q, ok:V.ok, opts:V.opts } });
    add("side", `Call it ${x_}`, `Let ${x_} be the ${s.x.le || s.x.n}.${s.then ? ` ${s.then(At)}` : ""}`, { dur:1000, ask:{ ms:900, q:IV(sd.q), ok:sd.ok, opts:sd.opts.map(o => [o[0], eq(IV(o[1]))]), why:Object.fromEntries(Object.entries(sd.why).map(([k, t]) => [k, IV(t)])) }, w:[SENT(`${cap(s.A.n)}: ${PU(At)}`), SENT(`${cap(s.B.n)}: ${O(Bt)}`, { gate:"side" })] });
    if(set.tryi) add("try", "Try some", `${s.sq || s.id === "wall" ? "Drag the corner." : `The sides of this rectangle are ${s.A.th} and ${s.B.th}, so its area is the ${s.P.n}. Drag the corner.`} Every place you stop leaves a dot on the graph.`, { dur:1100, side:tryCard, sideKey:"try", hands:true });
    add("graph", "What shape is it?", `${cap(s.A.th)} goes up by ${s.A.$ ? "$1" : `1${mU(s.A)}`} each time, and ${s.B.th} goes down by ${s.B.$ ? money(d) : vs(d) + mU(s.B)}. Both of them are straight lines.`, { dur:900, ask:{ ms:2200, q:`What will the graph of the ${s.P.n} look like?`, ok:"a", opts:[["a", "It goes up, turns and comes down"], ["b", "A straight line: it is made from two lines"], ["c", "It goes up faster and faster"]], why:{ a:`Yes. Near one end the first side is close to 0, and near the other end the second one is. Multiply by something close to 0 and there isn’t much.`, b:`Adding two lines makes a line. Multiplying them doesn’t: look at the dots.`, c:`${cap(s.B.th)} gets closer and closer to 0. What does that do to the ${s.P.n}?` } }, w:[SENT(`Multiply them. Call the ${s.P.n} ${y_}.`, { gate:"graph" }), { h:Y, gate:"graph" }] });
    const flip = z0 ? ["b", `only when ${xE(z[1])}`] : ["b", `when ${xE(-z[0])} and when ${xE(-z[1])}`], rd = z0 ? ["c", `when ${xE(0)} and when ${xE(s.id === "fence" ? v : f.f[1][1])}`] : ["c", `when ${xE(f.f[0][1])} and when ${xE(f.f[1][1])}`];
    add("zero", "Where is there nothing?", `If two numbers multiply to 0, one of them has to be 0.`, { dur:900, ask:{ ms:1500, q:`When is there no ${s.P.w || s.P.n}?`, ok:"a", opts:uniq([["a", `when ${xE(z[0])} and when ${xE(z[1])}`], flip, rd]), why:{ a:`Yes. ${xE(z[0])}: ${s.z(v)[0].charAt(0).toLowerCase() + s.z(v)[0].slice(1)} ${xE(z[1])}: ${s.z(v)[1].charAt(0).toLowerCase() + s.z(v)[1].slice(1)}`, b:z0 ? `What if the ${s.x.n} is 0?` : `Put ${xE(-z[0])} in: ${s.A.th} is ${fmQ(s.A, A(-z[0]))}, not 0.`, c:z0 ? `At ${xE(s.id === "fence" ? v : f.f[1][1])} ${s.B.th} would be less than nothing. When is it exactly 0?` : `Those are the numbers in the brackets. When is ${At} equal to 0?` } }, w:[{ h:eq(`${At} = 0 &nbsp;or&nbsp; ${Bt} = 0`), gate:"zero" }, { h:eq(`${x_} = ${nT(z[0])} &nbsp;or&nbsp; ${x_} = ${nT(z[1])}`), gate:"zero" }] });
    const hd = r6((z[1] - z[0]) / 2), tw = s.twin ? s.twin(t1, r6(B(t1))) : `At ${xE(t1)}: ${fmQ(s.A, A(t1))} × ${fmP(s.B, B(t1))} = ${P(t1)}. At ${xE(t2)}: ${fmQ(s.A, A(t2))} × ${fmP(s.B, B(t2))} = ${P(t2)}.`;
    add("half", "Two the same", `${tw} The graph matches on both sides.`, { dur:1500, ask:{ ms:1500, q:`So which ${x_} gives the most ${s.P.w || s.P.n}?`, ok:"a", opts:three([["a", xE(m)]].concat(z0 ? [["b", xE(r6(m / 2))], ["d", xE(z[1])]] : [["c", xE(hd)], ["d", xE(z[1])], ["b", xE(0)]])), why:{ a:`Yes: halfway between ${nT(z[0])} and ${nT(z[1])}, because ${eq(`${FR(`${nT(z[0])} + ${nT(z[1])}`, 2)} = ${nT(m)}`)}. The two zeros match, so the turn is in the middle of them.`, b:z0 ? `That is only a quarter of the way along. What is halfway between 0 and ${nT(z[1])}?` : `That is where it is now. Halfway between ${nT(z[0])} and ${nT(z[1])} is somewhere else.`, c:`That is half of the distance between them. It has to be halfway between ${nT(z[0])} and ${nT(z[1])}.`, d:`There is no ${s.P.w || s.P.n} there.` } }, w:[{ h:eq(`${x_} = ${FR(`${nT(z[0])} + ${nT(z[1])}`, 2)} = ${PU(nT(m))}`), gate:"half" }] });
    add("best", "The answer", "", { dur:1500, tipNow:() => `${s.best(v, m, M)}${set.pred && S.votes.vote != null ? verdictV(V) : ""}`, say:`${xE(m)}<br>${eq(`${y_} = ${PU(fmQ(s.A, A(m)))} × ${O(fmP(s.B, B(m)))}`)}<br>${eq(`${y_} = ${GR(fmQ(s.P, M))}`)}`, w:[{ h:eq(`${y_} = ${vs(A(m))} × ${vs(B(m))} = ${GR(vs(M))}`), ans:true }, { h:() => tblS(), tab:true }] });
    add("live", "Explore", `Drag the corner, or change the story. What moves the zeros? Where is the turn, every time?`, { side:storyCard, sideKey:"live" });
  }
  const guessTip = s => s.id === "stall" ? "Think about both ends: nearly free, and so dear that hardly anyone buys one." : s.id === "bus" ? "More people, but each of them pays less." : "More trees, but each of them gives less.";
  const verdictV = V => { const v = S.votes.vote; return v == null ? "" : v === V.ok ? " Your guess was right." : " Is that what you guessed?"; };
  function tblS(){ const { s, z, m, t1, t2, A, B } = S.R, X = [z[0], t1, m, t2, z[1]]; return cmpT([[x_], [s.A.n, "cTimes"], [s.B.n, "cStep"], [s.P.n, "cT"]], X.map(x => [nT(x), s.A.$ ? money(A(x)) : vs(A(x)), s.B.$ ? money(B(x)) : vs(B(x)), s.P.$ ? money(r6(A(x) * B(x))) : vs(r6(A(x) * B(x)))]), 2); }

  /* ---------------- tab 1: two lines on the plane ---------------- */
  function stepsProd(add, q, R, set){
    const { f, p, L, zr, so, h, k, hR, kR, up, c, X } = R, n1 = f.f[0][1], n2 = f.f[1][1], At = brH(f, 0), Bt = brH(f, 1), Y = fpH(f, { col:true }), T = r => ratT(r), at = x => [brAt(f, 0, x), brAt(f, 1, x)], pr = x => { const [u, v] = at(x); return `${ratT(u)} × ${v.n < 0 ? `(${ratT(v)})` : ratT(v)}`; }, two = (a, b) => `at ${xE(a)} and at ${xE(b)}`, [mA, mB] = at(hR);
    add("lines", "Two lines", `Each bracket is a line. One of them is ${eq(`${y_} = ${At}`)}, and the other is ${eq(`${y_} = ${Bt}`)}. We are going to multiply their heights.`, { dur:2200, say:`${PU(eq(`${y_} = ${At}`))}<br>${O(eq(`${y_} = ${Bt}`))}`, w:[{ h:Y }] });
    const cr = X && isInt(X[0] * 4) && !zr.some(r => Math.abs(r.v - X[0]) < 1e-9);
    add("zero", "Where is it 0?", `If two numbers multiply to 0, one of them has to be 0.`, { dur:900, ask:{ ms:1300, q:"Where is the product 0?", ok:"a", opts:three([["a", cap(two(so[0], so[1]))], eqR(so[0], negR(so[1])) ? ["e", `Only at ${xE(so[1])}`] : ["b", cap(two(negR(so[0]), negR(so[1])))]].concat(cr ? [["c", `At ${xE(X[0])}, where the lines cross`]] : !X ? [["c", "Nowhere: the lines never cross"]] : [["c", `Only at ${xE(so[1])}`]])), why:{ a:`Yes: that is where one of the lines crosses the <span class="nw">x-axis</span>. Its height is 0 there, and 0 times anything is 0.`, b:`Put ${xE(negR(so[0]))} in: ${eq(`${pr(negR(so[0]))} = ${T(valP(p, negR(so[0])))}`)}. Check the signs.`, c:cr ? `The lines have the same height there, ${T(at(X[0])[0])}, and ${eq(`${pr(X[0])} = ${T(valP(p, X[0]))}`)}.` : `Where is one of the lines at a height of 0?`, e:`That is where one of them is 0. Where is the other line at a height of 0?` } }, w:[{ h:eq(`${At} = 0 &nbsp;or&nbsp; ${Bt} = 0`), gate:"zero" }, { h:eq(`${x_} = ${T(zr[0])} &nbsp;or&nbsp; ${x_} = ${T(zr[1])}`), gate:"zero" }] });
    const sA = mA.v > 0, sB = mB.v > 0, ok = sA !== sB ? "below" : sA ? "pos" : "neg";
    add("sign", "In between", `Between ${T(so[0])} and ${T(so[1])}, is each line above the <span class="nw">x-axis</span> or below it?`, { dur:900, ask:{ ms:1100, q:"Where is the product, between the two zeros?", ok, opts:[["below", "Below the axis: one line is positive and one is negative"], ["pos", "Above the axis: both lines are positive"], ["neg", "Above the axis: both lines are negative"]], why:{ [ok]:`Yes. At ${xE(hR)} the lines are at ${T(mA)} and ${T(mB)}, and ${eq(`${pr(hR)} = ${T(kR)}`)}.`, ...Object.fromEntries(["below", "pos", "neg"].filter(z => z !== ok).map(z => [z, `Look between the zeros: the purple line is ${sA ? "above" : "below"} the axis. Where is the orange one?`])) } } });
    add("yint", `Where ${x_} = 0`, `On the <span class="nw">y-axis</span> ${x_} is 0. How high is each line there?`, { dur:900, ask:{ ms:1100, q:`Where does it cross the <span class="nw">y-axis</span>?`, ok:"a", opts:three([["a", yE(c)], ["b", yE(n1 + n2)], ["c", yE(negR(c))], ["d", yE(n2)], ["e", yE(n1)]]), why:{ a:`Yes: the lines are at ${nT(n1)} and ${nT(n2)}, and ${eq(`${nT(n1)} × ${neg(n2)} = ${T(c)}`)}.`, b:`That adds the two heights. We are multiplying them.`, c:`Check the signs: ${eq(`${nT(n1)} × ${neg(n2)}`)}.`, d:`That is only one of the lines. Multiply it by the other one.`, e:`That is only one of the lines. Multiply it by the other one.` } }, w:[{ h:eq(`${x_} = 0: ${y_} = ${nT(n1)} × ${neg(n2)} = ${BL(T(c))}`), gate:"yint" }] });
    add("sweep", "Multiply all the way along", `At every ${x_}, multiply the two heights. The answer is the height of the curve.`, { dur:5600, lin:true, say:`Purple height<br>× orange height<br>= height of the curve` });
    const hd = divR(subR(so[1], so[0]), toR(2));
    add("turn", "Where does it turn?", `The two zeros match each other, so the curve is the same on both sides of the middle.`, { dur:1100, ask:{ ms:1300, q:"Where does it turn?", ok:"a", opts:three([["a", xE(hR)], ["b", xE(hd)], ["c", xE(0)], ["d", xE(addR(so[0], so[1]))]].filter((o, i, A) => i === 0 || o[1] !== A[0][1])), why:{ a:`Yes: halfway between ${T(so[0])} and ${T(so[1])}. The height there is ${eq(`${pr(hR)} = ${T(kR)}`)}, so it turns at ${PH(hR, kR)}.`, b:`That is half of the distance between them. It has to be halfway between ${T(so[0])} and ${T(so[1])}.`, c:`That is where it crosses the <span class="nw">y-axis</span>.`, d:`That adds them up. Halve it to get the middle.` } }, w:[{ h:eq(`${x_} = ${FR(`${T(so[0])} + ${so[1].n < 0 ? `(${T(so[1])})` : T(so[1])}`, 2)} = ${PU(T(hR))}`), gate:"turn" }, { h:`${eq("turns at")} ${GR(PH(hR, kR))}`, ans:true, gate:"turn" }] });
    add("exp", "Multiply out the brackets", `It is a parabola, and this is its equation in general form. The number at the end is where it crosses the <span class="nw">y-axis</span>.`, { dur:1300, say:`${Y}<br>is the same as<br>${gpH(p, { col:true })}`, w:[{ h:gpH(p, { col:true }) }] });
    add("live", "Explore", `Drag each zero along the <span class="nw">x-axis</span>. When does the parabola only touch the axis? What turns it upside down?`, { side:prodCard, sideKey:"live" });
  }

  /* ---------------- tab 2: the same height twice ---------------- */
  function stepsTwin(add, q, R, set){
    const { s, h, x1, x2, y, X, k } = R, d = r6(x2 - x1), xu = v => pl(v, s.x.one, s.x.u), yu = v => `${vs(v)} ${s.y.s}`, half = eq(`${FR(`${vs(x1)} + ${vs(x2)}`, 2)} = ${PU(vs(h))}`);
    add("two", "Two points at the same height", `Across is ${s.ac}, and up is the ${s.y.n}. The two points are level with each other.`, { dur:1500, say:`${eq(`(${vs(x1)}, ${vs(y)})`)}<br>${eq(`(${vs(x2)}, ${vs(y)})`)}` });
    add("top", `Find the ${s.top === "highest" ? "top" : "bottom"}`, `${s.mt}, so the two sides match.`, { dur:900, ask:{ ms:1300, q:s.ask, ok:"a", opts:three([["a", xu(h)], ["b", xu(d)], ["c", xu(r6(d / 2))], ["d", xu(x2)]]), why:{ a:`Yes: halfway between ${vs(x1)} and ${vs(x2)}, because ${half}.`, b:`That is how far apart they are. Which number is in the middle of ${vs(x1)} and ${vs(x2)}?`, c:`That is half of the distance between them. Start from ${vs(x1)} and go that far.`, d:`That is the second time it is at that height. The ${s.top === "highest" ? "top" : "bottom"} is between them.` } }, w:[{ h:eq(`${x_} = ${FR(`${vs(x1)} + ${vs(x2)}`, 2)} = ${PU(vs(h))}`), gate:"top" }] });
    add("fold", "Fold it there", `Fold the graph along ${xE(h)} and one half lands on the other. A line like that is called the axis of symmetry.`, { dur:3000, say:`Axis of symmetry:<br>${PU(xE(h))}`, w:[SENT("The axis of symmetry"), { h:PU(xE(h)) }] });
    const no = [r6(x2 + d), r6(h + x1), r6(x2 + h)].filter(v => Math.abs(v - X) > 1e-9);
    add("far", "Another matching pair", `Every point on one side has a match on the other side, just as far from the axis.`, { dur:900, ask:{ ms:1500, q:s.ask2, ok:"a", opts:uniq([["a", `at ${xu(X)}`], ["b", `at ${xu(no[0])}`], ["c", `at ${xu(no[1])}`]]), why:{ a:`Yes: 0 is ${vs(h)} before the axis, so its match is ${vs(h)} after it.`, b:`How far is 0 from the axis? Its match is the same distance on the other side.`, c:`How far is 0 from the axis? Its match is the same distance on the other side.` } }, w:[{ h:eq(`${vs(h)} + ${vs(h)} = ${GR(vs(X))}`), ans:true, gate:"far" }] });
    add("live", "Explore", `Drag the level line up and down. The two points move. What doesn’t?`, { side:twinCard, sideKey:"live" });
  }

  /* ---------------- tab 2: the axis from the x-intercepts ---------------- */
  function stepsMid(add, q, R, set){
    const { p, f, z, hR, kR, c } = R, [r1, r2] = z.r, T = ratT, E = fpH(f), hd = divR(subR(r2, r1), toR(2)), two = (a, b) => `${xE(a)} and ${xE(b)}`, m2 = mulR(toR(2), hR), br = r => r.n < 0 ? `(${T(r)})` : T(r);
    add("zeros", "The x-intercepts", `On the <span class="nw">x-axis</span> ${y_} is 0, so one of the brackets is 0.`, { dur:900, ask:{ ms:1200, q:`Where does it cross the <span class="nw">x-axis</span>?`, ok:"a", opts:uniq([["a", two(r1, r2)], ["b", two(negR(r2), negR(r1))], ["c", f.f.some(b => b[0] !== 1) ? two(...f.f.map(b => toR(-b[1])).sort((a, b) => a.v - b.v)) : two(toR(0), r2)]]).slice(0, 3), why:{ a:`Yes: put either of them in and one of the brackets is 0.`, b:`Put ${xE(negR(r2))} in: is one of the brackets 0?`, c:f.f.some(b => b[0] !== 1) ? `Solve each one: ${eq(`${brH(f, f.f.findIndex(b => b[0] !== 1))} = 0`)}.` : `Put ${xE(0)} in: is one of the brackets 0?` } }, w:[{ h:E }, { h:eq(`${x_} = ${T(r1)} &nbsp;or&nbsp; ${x_} = ${T(r2)}`), gate:"zeros" }] });
    add("axis", "The axis of symmetry", `The two <span class="nw">x-intercepts</span> are at the same height, so they match.`, { dur:900, ask:{ ms:1200, q:"What is the axis of symmetry?", ok:"a", opts:uniq([["a", xE(hR)], ["b", yE(hR)], ["c", xE(hd)], ["d", xE(m2)]]).slice(0, 3), why:{ a:`Yes: halfway between them, because ${eq(`${FR(`${T(r1)} + ${br(r2)}`, 2)} = ${T(hR)}`)}. It is a line, so it needs an equation.`, b:`${yE(hR)} is a level line. The fold goes straight up and down.`, c:`That is half of the distance between them. It has to be halfway between ${T(r1)} and ${T(r2)}.`, d:`That adds them up. Halve it to get the middle.` } }, w:[{ h:eq(`${x_} = ${FR(`${T(r1)} + ${br(r2)}`, 2)}`), gate:"axis" }, { h:PU(xE(hR)), gate:"axis" }] });
    add("mir", "A point for free", `It crosses the <span class="nw">y-axis</span> at ${PH(0, c)}. Fold it over the axis.`, { dur:1000, ask:{ ms:1300, q:`Which point matches ${PH(0, c)}?`, ok:"a", opts:three([["a", PH(m2, c)], ["b", PH(hR, c)], ["c", PH(m2, negR(c))], ["d", PH(negR(m2), c)]]), why:{ a:`Yes: 0 is ${T(absR(hR))} from the axis, and so is ${T(m2)}. The height is the same.`, b:`That is on the axis. Go the same distance again to the other side.`, c:`A match is at the same height.`, d:`That is a fold along the <span class="nw">y-axis</span>. Fold along ${xE(hR)}.` } }, w:[{ h:`${PH(0, c)} &nbsp;${arrLR}&nbsp; ${PH(m2, c)}`, gate:"mir" }] });
    add("draw", "Same on both sides", `The vertex is on the axis too: put ${xE(hR)} in and ${yE(kR)}.`, { dur:2300, say:`Axis of symmetry:<br>${PU(xE(hR))}<br>Vertex: ${PH(hR, kR)}`, w:[{ h:`vertex ${GR(PH(hR, kR))}`, ans:true }] });
    add("live", "Explore", `Drag one of the <span class="nw">x-intercepts</span>. How far does the axis move? Does the number in front change it?`, { side:midCard, sideKey:"live" });
  }
  const arrLR = "\u2194";

  /* ---------------- tab 2: the axis from ax² + bx + c ---------------- */
  const pullH = p => { const k = p.a.v === 1 ? "" : p.a.v === -1 ? MINUS : (p.a.n < 0 ? MINUS : "") + numH(absR(p.a)), s = p.a.n < 0 || p.a.v !== 1 ? sumH([[p.a, "x"], [p.b, ""]]) : sumH([[1, "x"], [p.b, ""]]); return `${x_}(${s})`; };
  function stepsForm(add, q, R, set){
    const { p, hR, kR, c, up, win } = R, T = ratT, E = gpH(p), E2 = eq(sumP([[p.a, 2], [p.b, 1]])), tw = mulR(toR(2), hR), b1 = negR(p.b), wrongA = mulR(divR(negR(p.b), toR(2)), p.a), ax1 = eq(`${x_} = ${FR(MINUS + neg(p.b.v), `2 × ${neg1(p.a)}`)}`);
    add("yi", "One easy point", `Put ${xE(0)} in. Only the number at the end is left, so it crosses the <span class="nw">y-axis</span> at ${PH(0, c)}.`, { dur:1300, say:`${xE(0)}<br>${eq(`${y_} = ${BL(T(c))}`)}`, w:[{ h:gpH(p, { col:true }) }, { h:eq(`${x_} = 0: ${y_} = ${BL(T(c))}`) }] });
    add("match", "Where else is it that high?", `It is ${T(c)} again when the rest of it, ${E2}, is 0. Take out ${x_}: ${eq(`${pullH(p)} = 0`)}.`, { dur:900, ask:{ ms:1400, q:`Where else is the height ${T(c)}?`, ok:"a", opts:three([["a", xE(tw)], ["b", xE(negR(tw))], ...(p.a.v === 1 ? [] : [["d", xE(b1)]]), ["c", xE(c)], ["e", xE(hR)]]), why:{ a:`Yes: ${eq(`${sumH([[p.a, "x"], [p.b, ""]])} = 0`)} when ${xE(tw)}.`, b:`Check its sign: ${eq(`${sumH([[p.a, "x"], [p.b, ""]])}`)} has to be 0.`, c:`${T(c)} is the height. Which ${x_} makes ${eq(sumH([[p.a, "x"], [p.b, ""]]))} equal to 0?`, d:`Divide by ${T(p.a)} as well: solve ${eq(`${sumH([[p.a, "x"], [p.b, ""]])} = 0`)}.`, e:`That is only halfway there. Solve ${eq(`${sumH([[p.a, "x"], [p.b, ""]])} = 0`)}.` } }, w:[{ h:eq(`${pullH(p)} = 0`), gate:"match" }, { h:eq(`${x_} = 0 &nbsp;or&nbsp; ${x_} = ${T(tw)}`), gate:"match" }] });
    add("axis", "Halfway between them", `Two points at the same height: ${PH(0, c)} and ${PH(tw, c)}.`, { dur:900, ask:{ ms:1200, q:"What is the axis of symmetry?", ok:"a", opts:three([["a", xE(hR)], ["b", xE(tw)], ["c", yE(c)], ["d", xE(negR(hR))]]), why:{ a:`Yes: halfway between 0 and ${T(tw)}.`, b:`That is the matching point. The axis is halfway to it.`, c:`That is the level line through both points. The fold goes straight up and down.`, d:`Halfway between 0 and ${T(tw)}: check its sign.` } }, w:[{ h:PU(xE(hR)), gate:"axis" }] });
    add("rule", "It works every time", `${GEN} is at the height ${c_} when ${xE(0)} and again when ${eq(`${x_} = ${FR(MINUS + b_, a_)}`)}. The axis is halfway, so there is a rule. It works even if there are no <span class="nw">x-intercepts</span>.`, { dur:1700, say:`${AXR}<br>Here: ${ax1} = ${PU(T(hR))}`, w:[{ h:AXR }, { h:`${ax1} = ${PU(T(hR))}`, ans:true }] });
    if(set.what){ const d = [3, 2, -2, -3].find(z => { const k2 = kR.v + z, c2 = c.v + z; return k2 >= win.y0 + .6 && k2 <= win.y1 - .6 && c2 >= win.y0 + .6 && c2 <= win.y1 - .6; }) || 2; R.dl = d; const p2 = PQ(p.a, p.b, addR(c, toR(d))); R.p2 = p2;
      add("lift", "What if…?", `Change the ${T(c)} to ${T(p2.c)}.`, { dur:900, ask:{ ms:1500, q:"What happens to the axis of symmetry?", ok:"a", opts:[["a", `Nothing: the parabola goes ${ups(d)} ${vs(Math.abs(d))}, and the axis stays`], ["b", `It moves ${d > 0 ? "right" : "left"} ${vs(Math.abs(d))}`], (w => ["c", `It becomes ${xE(eqR(w, hR) ? addR(hR, toR(d)) : w)}`])(divR(negR(p2.b), mulR(toR(2), p2.c.n ? p2.c : toR(1))))], why:{ a:`Yes: there is no ${c_} in ${AXR}.`, b:`${eq(`${y_} = ${T(p2.c)}`)} when ${xE(0)}. Is that a move across, or ${ups(d)}?`, c:`Which letter in ${AXR} has changed?` } } }); }
    add("live", "Explore", `Change ${a_}, ${b_} and ${c_} one at a time. Which of them move the axis?`, { side:abcCard, sideKey:"live" });
  }
  const neg1 = r => r.n < 0 ? `(${ratT(r)})` : ratT(r);
  /* terms with powers, tidy: [[number, power], …] */
  const sumP = T => { let h = ""; T.forEach(([v, n]) => { const r = toR(v); if(!r.n) return; const a = absR(r), X = n === 2 ? X2 : n ? x_ : "", t = (n && a.v === 1 ? "" : numH(a)) + X; h += h ? ` ${r.n < 0 ? MINUS : "+"} ${t}` : (r.n < 0 ? MINUS : "") + t; }); return h || "0"; };
  const bUnk = p => eq(`${y_} = ${sumP([[p.a, 2]])} + ${b_}${x_}${p.c.n ? sg(p.c) : ""}`);
  function stepsBack(add, q, R, set){
    const { p, hR, c } = R, T = ratT, a2 = mulR(toR(2), p.a), b = p.b, tw = mulR(toR(2), hR), sgA = a2.n < 0;
    add("rule", "What do we know?", `The axis is ${AXR}. Here ${eq(`${a_} = ${T(p.a)}`)}, and the axis is ${xE(hR)}.`, { dur:1700, say:`${eq(`${FR(MINUS + b_, `2 × ${neg1(p.a)}`)} = ${PU(T(hR))}`)}`, w:[{ h:AXR }, { h:eq(`${FR(MINUS + b_, T(a2))} = ${PU(T(hR))}`) }] });
    add("b", `Solve it for ${b_}`, `Multiply both sides by ${T(a2)}. Then change the sign.`, { dur:900, ask:{ ms:1500, q:`What is ${b_}?`, ok:"a", opts:three([["a", T(b)], ["b", T(negR(b))], ["c", T(negR(mulR(p.a, hR)))], ["d", T(negR(hR))], ["e", T(tw)]].filter((o, i, A) => i === 0 || o[1] !== A[0][1])), why:{ a:`Yes: ${eq(`${MINUS}${b_} = ${T(hR)} × ${neg1(a2)} = ${T(mulR(hR, a2))}`)}.`, b:`That is ${eq(MINUS + b_)}. The rule starts with a minus.`, c:`It is 2${a_} underneath, not ${a_}.`, d:`Put it back in: is ${AXR} equal to ${T(hR)}?`, e:`Put it back in: is ${AXR} equal to ${T(hR)}?` } }, w:[{ h:eq(`${MINUS}${b_} = ${T(mulR(hR, a2))}`), gate:"b" }, { h:eq(`${b_} = ${GR(T(b))}`), ans:true, gate:"b" }] });
    add("chk", "Check it with a pair", `At ${xE(0)} the height is ${T(c)}. Its match is at ${xE(tw)}, so that should be ${T(c)} too.`, { dur:2300, say:`${gpH(p)}<br>${xE(tw)}:<br>${subW(p, tw, `= ${GR(T(c))} ✓`)}`, w:[{ h:gpH(p) }] });
    add("live", "Explore", `Change ${b_} and leave the others alone. Which way does the axis go? Which point never moves?`, { side:abcCard, sideKey:"live" });
  }

  /* ---------------- tab 3: find the vertex, three ways ---------------- */
  function sqRows(p){
    const h = hxP(p), h2 = mulR(h, h), a = p.a, S1 = `(${x_}${sg(negR(h))})<sup>2</sup>`, k0 = a.v === 1 ? "" : a.v === -1 ? MINUS : (a.n < 0 ? MINUS : "") + numH(absR(a)), R = [gpH(p)]; if(a.v === 1) R.push(eq(`${y_} = ${S1}${sg(negR(h2))}${p.c.n ? sg(p.c) : ""}`)); else { R.push(eq(`${y_} = ${k0}[${S1}${sg(negR(h2))}]${p.c.n ? sg(p.c) : ""}`)); R.push(eq(`${y_} = ${k0}${S1}${sg(negR(mulR(a, h2)))}${p.c.n ? sg(p.c) : ""}`)); } R.push(vpH(p, { col:true })); return R;
  }
  function stepsWays(add, q, R, set){
    const { p, f, z, hR, kR, h, k, c, up } = R, T = ratT, tw = mulR(toR(2), hR), V = PH(hR, kR), frm = `${eq(`${x_} = ${FR(MINUS + neg(p.b.v), `2 × ${neg1(p.a)}`)}`)}`;
    add("x", "How far across?", `The vertex is where it turns. It is on the axis of symmetry, so find that first: ${AXR}.`, { dur:900, ask:{ ms:1200, q:`What is ${x_} at the vertex?`, ok:"a", opts:three([["a", xE(hR)], ["b", xE(negR(hR))], ["c", xE(p.a.v === 1 ? tw : mulR(divR(negR(p.b), toR(2)), p.a))], ["d", xE(c)]]), why:{ a:`Yes: ${frm} = ${T(hR)}.`, b:`Check the sign: ${eq(`${b_} = ${T(p.b)}`)}, so ${eq(`${MINUS}${b_} = ${T(negR(p.b))}`)}.`, c:p.a.v === 1 ? `That is ${eq(MINUS + b_)}. Divide it by 2${a_} as well.` : `Both the 2 and the ${T(p.a)} are underneath, so divide by ${T(mulR(toR(2), p.a))}.`, d:`That is where it crosses the <span class="nw">y-axis</span>.` } }, w:[{ h:gpH(p) }, { h:`${frm} = ${PU(T(hR))}`, gate:"x" }] });
    add("y", "How high?", `A vertex is a point, so it needs a ${y_} as well. Put ${xE(hR)} into the equation.`, { dur:900, ask:{ ms:1300, q:`What is ${y_} there?`, ok:"a", opts:three([["a", yE(kR)], ["b", yE(0)], ["c", yE(c)], ["d", yE(negR(kR))]]), why:{ a:`Yes: ${subW(p, hR, `= ${T(kR)}.`)} The vertex is ${V}.`, b:`That is the height of the <span class="nw">x-axis</span>. Put ${xE(hR)} in.`, c:`That is the height at ${xE(0)}. Put ${xE(hR)} in.`, d:`Check the signs: ${subP(p, hR)}.` } }, w:[{ h:`${eq(`${y_} =`)} ${subP(p, hR)}`, gate:"y" }, { h:`vertex ${GR(V)}`, ans:true, gate:"y" }] });
    const rows = sqRows(p);
    add("sq", "Another way: complete the square", `Halve the number with ${x_}${p.a.v === 1 ? "" : ` (after taking out ${T(p.a)})`}: ${eq(`(${x_}${sg(negR(hR))})<sup>2</sup>`)} makes the ${X2} and the ${x_}, and ${T(mulR(hR, hR))} too much, so take that away.`, { dur:1300, ask:{ ms:1200, q:`When is ${eq(`(${x_}${sg(negR(hR))})<sup>2</sup>`)} as small as it can be?`, ok:"a", opts:[["a", `When ${xE(hR)}: then it is 0`], ["b", `When ${xE(negR(hR))}`], ["c", `When ${xE(0)}`]], why:{ a:`Yes: a square is never less than 0. That leaves ${yE(kR)}, so the vertex is ${V} again.`, b:`Put it in: ${eq(`(${T(negR(hR))}${sg(negR(hR))})<sup>2</sup> = ${T(mulR(tw, tw))}`)}. Can it be smaller?`, c:`Put it in: ${eq(`(0${sg(negR(hR))})<sup>2</sup> = ${T(mulR(hR, hR))}`)}. Can it be smaller?` } }, w:rows.slice(1).map((r, i, A) => ({ h:r })) });
    if(z.r && z.n === 2) add("zw", "A third way: the x-intercepts", `This one factorises, so you can also go halfway between the <span class="nw">x-intercepts</span>.`, { dur:1500, say:`${fpH(f)}<br>${eq(`${FR(`${T(z.r[0])} + ${neg1(z.r[1])}`, 2)} = ${PU(T(hR))}`)}`, w:[{ h:fpH(f) }] });
    else add("zw", "Not this time", z.n === 0 ? `It has no <span class="nw">x-intercepts</span>, so there is nothing to go halfway between. The other two ways still work.` : z.n === 1 ? `It only touches the <span class="nw">x-axis</span>, and that is the vertex.` : `Its <span class="nw">x-intercepts</span> aren’t whole numbers, so going halfway between them is hard work. The other two ways are quicker.`, { dur:1200, say:z.n === 0 ? `No <span class="nw">x-intercepts</span>` : z.n === 1 ? `One <span class="nw">x-intercept</span>:<br>${xE(hR)}` : `${eq(`${x_} =`)} ${surdH(z.sd)}` });
    add("mm", "Highest or lowest?", `Look at the number in front of ${X2}.`, { dur:900, ask:{ ms:2200, keep:true, q:"Is the vertex the highest point or the lowest?", ok:up ? "lo" : "hi", opts:[["lo", `The lowest: ${a_} is positive, so it opens up`], ["hi", `The highest: ${a_} is negative, so it opens down`]], why:{ lo:up ? `Yes. ${yE(kR)} is as low as it goes.` : `${eq(`${a_} = ${T(p.a)}`)}. Is that positive?`, hi:up ? `${eq(`${a_} = ${T(p.a)}`)}. Is that negative?` : `Yes. ${yE(kR)} is as high as it goes.` } } });
    add("live", "Explore", `Drag the vertex. Watch all three forms of the equation. Which one shows the vertex without any working?`, { side:formsCard, sideKey:"live" });
  }

  /* ---------------- how many x-intercepts, from the vertex and which way it opens ---------------- */
  const whereV = k => k > 1e-9 ? "above" : k < -1e-9 ? "below" : "on", CNT = [["2", "Two"], ["1", "One"], ["0", "None"]];
  function cntAsk(R, more){
    const { up, k, z, kR } = R, w = whereV(k), op = up ? "opens up" : "opens down", yes = z.n === 2 ? `Yes: the vertex is ${w} the <span class="nw">x-axis</span> and it ${op}, so it crosses twice.` : z.n === 1 ? `Yes: the vertex is on the <span class="nw">x-axis</span>, so it only touches it.` : `Yes: the vertex is ${w} the <span class="nw">x-axis</span> and it ${op}, away from the axis.`;
    return Object.assign({ keep:true, q:`How many <span class="nw">x-intercepts</span> does it have?`, ok:String(z.n), opts:CNT, why:Object.fromEntries(CNT.map(([v]) => [v, v === String(z.n) ? yes : `The vertex is ${w === "on" ? "on" : `at a height of ${ratT(kR)}, ${w}`} the <span class="nw">x-axis</span>, and it ${op}.`])) }, more || {});
  }

  /* ---------------- tab 3: read a(x − h)² + k ---------------- */
  const subV0 = p => { const [h, k] = vtP(p), a = p.a, c = a.v === 1 ? "" : a.v === -1 ? MINUS : `${(a.n < 0 ? MINUS : "") + numH(absR(a))} × `; return eq(`${c}(0${sg(negR(h))})<sup>2</sup>${k.n ? sg(k) : ""}`); };
  function stepsRead(add, q, R, set){
    const { p, hR, kR, c, up } = R, T = ratT, V = PH(hR, kR), E = vpH(p), in0 = eq(`(${x_}${sg(negR(hR))})<sup>2</sup>`), wr = addR(negR(mulR(hR, hR)), kR);
    add("vx", "Read the vertex", `${in0} is a square, so it is never less than 0. When is it exactly 0?`, { dur:900, ask:{ ms:1300, q:"Where is the vertex?", ok:"a", opts:three([["a", V], ["b", PH(negR(hR), kR)], ["c", PH(kR, hR)], ["d", PH(negR(hR), negR(kR))]]), why:{ a:`Yes: ${in0} is 0 when ${xE(hR)}, and that leaves ${yE(kR)}.`, b:`Put ${xE(negR(hR))} in: is ${in0} equal to 0?`, c:`${x_} goes first: which ${x_} makes ${in0} equal to 0?`, d:`Put ${xE(negR(hR))} in: is ${in0} equal to 0?` } }, w:[{ h:vpH(p, { col:true }) }, { h:`vertex ${PU(V)}`, gate:"vx" }, { h:`axis ${PU(xE(hR))}`, gate:"vx" }] });
    add("cnt", "Which way does it open?", `The number in front is ${T(p.a)}, so it opens ${up ? "up" : "down"} from ${V}.`, { dur:1300, ask:cntAsk(R, { ms:1000 }) });
    add("yi", "The y-intercept", `Put ${xE(0)} in. In this form the number at the end is <b>not</b> the <span class="nw">y-intercept</span>.`, { dur:900, ask:{ ms:1200, q:`Where does it cross the <span class="nw">y-axis</span>?`, ok:"a", opts:three([["a", yE(c)], ["b", yE(kR)], ["c", yE(addR(negR(mulR(p.a, mulR(hR, hR))), kR))], ["d", yE(wr)], ["e", yE(negR(c))]].filter((o, i, A) => i === 0 || o[1] !== A[0][1])), why:{ a:`Yes: ${eq(`${subV0(p)} = ${T(c)}`)}.`, b:`That is the height of the vertex, at ${xE(hR)}. Put ${xE(0)} in.`, c:`Squaring always gives a positive number: ${eq(`(${T(negR(hR))})<sup>2</sup> = ${T(mulR(hR, hR))}`)}.`, d:`Squaring always gives a positive number: ${eq(`(${T(negR(hR))})<sup>2</sup> = ${T(mulR(hR, hR))}`)}.`, e:`Check the signs: ${subV0(p)}.` } }, w:[{ h:eq(`${x_} = 0: ${y_} = ${BL(T(c))}`), gate:"yi" }] });
    add("draw", "Draw it", `The vertex, the <span class="nw">y-intercept</span> and its match on the other side of the axis are enough.`, { dur:2500, say:`Vertex ${V}<br>${PH(0, c)} and ${PH(mulR(toR(2), hR), c)}`, w:[{ h:gpH(p), ans:true }] });
    add("live", "Explore", `Drag the vertex. What do you notice about the signs in ${eq(`${a_}(${x_} ${MINUS} ${LV("h")})<sup>2</sup> + ${LV("k")}`)}?`, { side:formsCard, sideKey:"live" });
  }

  /* ---------------- tab 3: one parabola, three forms ---------------- */
  const FCP = { gen:"#1d4ed8", fac:"#ea580c", ver:"#7c3aed" }, FNM = { gen:"expanded", fac:"factorised", ver:"completed square" };
  function stepsForms(add, q, R, set){
    const { p, f, V, hR, kR, c, z, n, up } = R, T = ratT, G0 = gpH(p), F0 = fpH(f), V0 = vpH(V), opts = [["gen", G0], ["fac", F0], ["ver", V0]], nN = ["", "One", "Two", "Three"], zz = `${xE(z.r[0])} and ${xE(z.r[1])}`, vh = hxP(V);
    if(set.pred) add("pred", "Predict", `Three equations. Could some of them be the same parabola?`, { ask:{ keep:true, hold:true, q:"How many different parabolas are there?", ok:String(n), opts:[["1", "One"], ["2", "Two"], ["3", "Three"]] } });
    add("gen", "Draw the first one", `${G0} shows where it crosses the <span class="nw">y-axis</span>: at ${T(c)}.`, { dur:1900, say:G0 });
    add("fac", "Draw the second one", `${F0} shows where it crosses the <span class="nw">x-axis</span>: at ${zz}.`, { dur:1900, say:F0 });
    add("ver", "Draw the third one", `${V0} shows the vertex: ${PH(vh, kR)}.`, { dur:1900, say:V0 });
    const two = (a, b, m) => `${nwE(a)} ${nwE(`= ${b} ${m}`)}`, mult = two(fpW(f, { bare:true }, "H"), gpW(p, {}, "H"), "✓"), vm = two(vpW(V, {}, "H"), gpW(V, {}, "H"), n === 1 ? "✓" : "✗");
    add("why", n === 1 ? "The same parabola three times" : "One of them is different", "", { dur:1300, tipNow:() => `${n === 1 ? "Multiply out the other two, and they both turn into the first one." : `Multiply out the third one: it isn’t the first one. A sign in the bracket is different, so it is somewhere else. It should be ${vpH(p)}.`}${set.pred && S.votes.pred != null ? verdict("pred", { 1:"one", 2:"two", 3:"three" }, String(n)) : ""}`, say:`${mult}<br>${vm}`, w:[{ h:G0 }, { h:mult }, { h:vm }] });
    const W = (id, t, qn, ok, y) => add(id, t, "", { dur:900, tipNow:() => n === 1 ? "Look at the three forms. Don’t do any working." : "Look at the three forms. Don’t do any working.", ask:{ keep:true, q:qn, ok, opts:[["gen", `Expanded<small>${gpH(p, {})}</small>`], ["fac", `Factorised<small>${F0}</small>`], ["ver", `Completed square<small>${vpH(p)}</small>`]], why:{ [ok]:y, ...Object.fromEntries(["gen", "fac", "ver"].filter(k => k !== ok).map(k => [k, `You would have to work it out from that one. Is there one that shows it?`])) } } });
    W("w1", "Which one is quickest?", `Which form shows the <span class="nw">y-intercept</span>?`, "gen", `Yes: put ${xE(0)} in and only the ${T(c)} is left.`);
    W("w2", "And this?", `Which form shows the <span class="nw">x-intercepts</span>?`, "fac", `Yes: each bracket is 0 at one of them, ${zz}.`);
    W("w3", "And this?", `Which form shows how ${up ? "low" : "high"} it goes?`, "ver", `Yes: the square is never less than 0, so ${yE(kR)} is as ${up ? "low" : "high"} as it goes.`);
    add("live", "Explore", `Hide one of the forms. Can you say what it is before you show it again?`, { side:formsCard, sideKey:"live" });
  }

  /* ---------------- tab 4: sketch it ---------------- */
  const eqForm = (q, R) => q.fm === "fac" ? fpH(R.f) : q.fm === "ver" ? vpH(R.p) : gpH(R.p);
  const near = (a, b) => a && Math.abs(a[0] - b[0]) < .26 && Math.abs(a[1] - b[1]) < .26;
  function stepsSketch(add, q, R, set){
    const { p, f, z, hR, kR, h, k, c, up } = R, T = ratT, fm = q.fm, E = eqForm(q, R), V = PH(hR, kR), tw = mulR(toR(2), hR), zok = z.r && z.n > 0, N = z.n, yp = [0, c.v], vp = [h, k], mp = [tw.v, c.v];
    /* what the class clicked last, judged as the next thing is asked */
    const J = (id, what, pts) => () => { const g = S.votes[id]; if(g == null) return ""; const L = Array.isArray(g[0]) ? g : [g], ok = L.length === pts.length && pts.every(t => L.some(a => near(a, t))), nm = listAnd(pts.map(t => PH(t[0], t[1]))); return ok ? `${nm}: yes ✓ ` : `The ${what} ${pts.length > 1 ? "are" : "is"} ${nm}. `; };
    let prev = null; const spot = (id, t, tip, what, pts, w) => { const pj = prev; add(id, t, "", { dur:900, tipNow:() => (pj ? pj() : "") + tip, side:() => clickCard(id, pts.length), sideKey:id, spot:id, w }); prev = J(id, what, pts); };
    const DO = {
      yi:() => spot("yi", "The y-intercept", fm === "gen" ? `Put ${xE(0)} in: what is left? Click the point.` : fm === "fac" ? `Put ${xE(0)} into both brackets and multiply. Click the point.` : `Put ${xE(0)} in. It isn’t the number at the end. Click the point.`, "y-intercept", [yp], [{ h:E }]),
      zi:() => { if(zok){ spot("zi", "The x-intercepts", `${fm === "fac" ? `Where is each bracket 0?` : fm === "gen" ? `Put ${eq(`${y_} = 0`)} and factorise.` : `Put ${eq(`${y_} = 0`)} and solve it.`} ${N === 2 ? "Click both points." : "Click the point."}`, N === 2 ? "x-intercepts" : "x-intercept", z.v.map(v => [v, 0]), [{ h:fpH(f) }]); return; }
        const pj = prev; add("cnt", "The x-intercepts", "", { dur:900, tipNow:() => (pj ? pj() : "") + `Look at how high the vertex is, and which way it opens.`, ask:cntAsk(R, { ms:1300 }), w:N ? [{ h:`${eq(`${x_} =`)} ${surdH(z.sd)}`, gate:"cnt" }, SENT(`About ${vs(z.v[0], 1)} and ${vs(z.v[1], 1)}`, { gate:"cnt" })] : [SENT(`No <span class="nw">x-intercepts</span>`, { gate:"cnt" })] }); prev = null; },
      vx:() => spot("vx", "The vertex", fm === "ver" ? `When is the bracket 0, and what is left then? Click the point.` : fm === "fac" ? `Go halfway between the <span class="nw">x-intercepts</span>, then put that ${x_} in. Click the point.` : `Use ${AXR}, then put that ${x_} in. Click the point.`, "vertex", [vp], []),
      mir:() => { if(!hR.n) return; spot("mir", "One more for free", `Fold ${PH(0, c)} over the axis, ${xE(hR)}. Click where it lands.`, "matching point", [mp], [SENT(`Axis: ${xE(hR)}`)]); }
    };
    ({ gen:["yi", "vx", "mir", "zi"], fac:["zi", "yi", "vx", "mir"], ver:["vx", "yi", "mir", "zi"] })[fm].forEach(z => DO[z]());
    const pj = prev; add("draw", "Draw it", "", { dur:2700, tipNow:() => (pj ? pj() : "") + `${up ? "It opens up" : "It opens down"}, because ${a_} is ${up ? "positive" : "negative"}. One smooth curve, not a V, and it keeps going at both ends.`, say:`${E}<br>vertex ${V}`, w:[SENT(`y-intercept ${PH(0, c)}${hR.n ? `, matching ${PH(tw, c)}` : ""}`), { h:`vertex ${V}` }, SENT(N === 0 ? "No x-intercepts" : zok ? `${N === 2 ? "x-intercepts" : "x-intercept"} ${listAnd(z.r.map(T))}` : `x-intercepts about ${vs(z.v[0], 1)} and ${vs(z.v[1], 1)}`)] });
    const ch = R.chk, cy = valP(p, ch);
    add("chk", "Check one more", `Try a number you haven’t used, such as ${xE(ch)}, and see if the curve goes through that point.`, { dur:1700, say:`${xE(ch)}<br>${fm === "fac" ? eq(`${y_} = ${subF(f, ch)}`) : subW(p, ch, "", `${y_} =`)}<br>${eq(`${y_} = ${GR(T(cy))} ✓`)}`, w:[{ h:`${PH(ch, cy)} ✓`, ans:true }] }); R.ch = [ch.v, cy.v];
    add("live", "Make this parabola", `Drag the vertex and the other point until your parabola is the one in the card.`, { side:goalCard, sideKey:"live" });
  }

  /* ---------------- tab 4: how many x-intercepts? ---------------- */
  function stepsCount(add, q, R, set){
    const { p, hR, kR, k, c, up, z } = R, T = ratT, E = eqForm(q, R), V = PH(hR, kR), D = discP(p);
    add("open", "Which way does it open?", `Look at the number in front.`, { dur:900, ask:{ keep:true, q:"Does it open up or down?", ok:up ? "u" : "d", opts:[["u", `Up: ${a_} is positive`], ["d", `Down: ${a_} is negative`]], why:{ u:up ? `Yes: ${eq(`${a_} = ${T(p.a)}`)}.` : `${eq(`${a_} = ${T(p.a)}`)}. Is that positive?`, d:up ? `${eq(`${a_} = ${T(p.a)}`)}. Is that negative?` : `Yes: ${eq(`${a_} = ${T(p.a)}`)}.` } }, w:[{ h:E }] });
    add("vk", "Where is the vertex?", q.fm === "ver" ? `Read it: when is the bracket 0, and what is left?` : `Use ${AXR}, then put that ${x_} in.`, { dur:900, ask:{ ms:1200, keep:true, q:`Is the vertex above the <span class="nw">x-axis</span>, below it, or on it?`, ok:whereV(k), opts:[["above", "Above"], ["on", "On it"], ["below", "Below"]], why:Object.fromEntries(["above", "on", "below"].map(w => [w, w === whereV(k) ? `Yes: the vertex is ${V}.` : q.fm === "ver" ? `The bracket is 0 when ${xE(hR)}. What is left?` : `The vertex is on ${xE(hR)}. Work out ${y_} there: ${subW(p, hR)}.`])) }, w:[{ h:`vertex ${PU(V)}`, gate:"vk" }] });
    add("n", "How many?", `Start at the vertex and go the way it opens. Do you have to cross the <span class="nw">x-axis</span>?`, { dur:900, ask:cntAsk(R, { ms:1700 }), w:[SENT(z.n === 2 ? "Two x-intercepts" : z.n === 1 ? "One x-intercept" : "No x-intercepts", { ans:true, gate:"n" })] });
    add("same", "Solve it and see", `The <span class="nw">x-intercepts</span> are the solutions of ${eq(`${gpW(p, {}, "H")} = 0`)}, and the part under the root in the quadratic formula is ${eq(`${b_}<sup>2</sup> ${MINUS} 4${a_}${c_}`)}.`, { dur:1300, say:`${eq(`${b_}<sup>2</sup> ${MINUS} 4${a_}${c_} = ${T(D)}`)}<br>${z.n === 2 ? "positive: two solutions" : z.n === 1 ? "zero: one solution" : "negative: no solutions"}`, w:[{ h:eq(`${b_}<sup>2</sup> ${MINUS} 4${a_}${c_} = ${T(D)}`) }] });
    add("live", "Explore", `Drag the vertex up and down. When does the number of <span class="nw">x-intercepts</span> change?`, { side:countCard, sideKey:"live" });
  }

  /* ---------------- tab 5: use it ---------------- */
  function stepsUse(add, q, R, set){
    const { s, p, z, f, hR, kR, h, k, c, up, last, ov } = R, lx = s.x.l, ly = s.y.l, L = { x:lx, y:ly }, LX = LV(lx), XF = v => s.x.$ ? money(v) : pl(v, s.x.one, s.x.u), YF = v => s.y.$ ? money(v) : `${vs(v)} ${s.y.s}`, xq = v => eq(`${LX} = ${vs(v)}`), Q = s.q, E = gpH(p, L), z1 = z.v[0], z2 = z.v[1], neg0 = z1 < -1e-9, arch = !Q.yi, mag = v => s.y.$ ? money(Math.abs(v)) : vs(Math.abs(v)), bx = v => s.x.$ ? money(v) : vs(v);
    const qs = [Q.yi && ["yi", Q.yi.q], ["xi", Q.xi.q], ["vx", Q.vx.q], arch && ["vh", Q.vx.x]].filter(Boolean);
    add("read", "What does it ask?", `Each question is about one part of the parabola: where it crosses an axis, or where it turns.`, { ask:{ q:`Which question is about where it crosses the <span class="nw">${s.x.n.split(" ")[0]} axis</span>?`, ok:"xi", opts:qs, why:{ xi:`Yes: ${s.y.$ ? "the profit is 0" : "the height is 0"} there.`, yi:`That is where ${xq(0)}, on the other axis.`, vx:`That is about the vertex, where it turns.`, vh:`That is about the vertex, where it turns.` } }, w:[{ h:E }] });
    if(Q.yi) add("yi", Q.yi.q, `Put ${xq(0)} in.`, { dur:900, ask:{ ms:1200, q:Q.yi.q, ok:"a", opts:three([["a", s.id === "shirts" ? `They lose ${mag(c)}` : YF(c)], ["b", s.id === "shirts" ? `They make ${money(p.b.v)}` : YF(Math.abs(p.b.v))], ["c", s.id === "shirts" ? "Nothing: the profit is $0" : YF(s.id === "dive" ? Math.abs(k) + 1 : Math.abs(p.a.v) === c ? c + 5 : Math.abs(p.a.v))]]), why:{ a:`Yes: only the number at the end is left when ${xq(0)}.`, b:`That is the number with ${LX}. Put ${xq(0)} in and it is multiplied by 0.`, c:s.id === "shirts" ? `The price is $0. Is the profit $0 as well?` : `Put ${xq(0)} in. What is left?` } }, w:[{ h:eq(`${LX} = 0: ${LV(ly)} = ${BL(vs(c))}`), gate:"yi" }] });
    const FE = fpH(f, L), pair = (a, b) => s.id === "dive" ? `in after ${vs(a)} s and out after ${vs(b)} s` : `at ${bx(a)} and at ${bx(b)}`;
    const zo = arch ? [["a", YF(z2)], ["b", YF(h)], ["c", YF(k)], ["d", YF(2 * z2)]] : neg0 ? [["a", s.id === "throw" ? `after ${XF(z2)}` : XF(z2)], ["b", s.id === "throw" ? `after ${XF(-z1)}` : XF(-z1)], ["c", s.id === "throw" ? `after ${vs(z1)} seconds and after ${XF(z2)}` : `${vs(z1)} m and ${vs(z2)} m`], ["d", XF(z2 - z1)]] : [["a", pair(z1, z2)], ["b", s.id === "dive" ? `in after ${vs(h)} s` : `at ${bx(h)}`], ["c", pair(-z2, -z1)]];
    add("xi", Q.xi.q, `Put ${eq(`${LV(ly)} = 0`)} and factorise: ${eq(`${fpW(f, L, "H")} = 0`)}.`, { dur:900, ask:{ ms:1400, q:Q.xi.q, ok:"a", opts:three(zo), why:{ a:neg0 ? `Yes. The other answer, ${xq(z1)}, ${Q.xi.no}.` : arch ? `Yes: it is at road level at ${LX} = 0 and at ${xq(z2)}.` : `Yes: each bracket is 0 at one of them.`, b:arch ? `That is halfway across.` : neg0 ? `Check the signs: put ${xq(-z1)} in. Is it 0?` : `That is halfway between them. Is ${LV(ly)} equal to 0 there?`, c:arch ? `That is how high it is.` : neg0 ? `They are both solutions of the equation. Do they both make sense here?` : `Check the signs: when is each bracket 0?`, d:arch ? `Each side is at one of the zeros. How far apart are they?` : `How far is it from ${LX} = 0?` } }, w:[{ h:eq(`${fpW(f, L, "H")} = 0`) }, { h:eq(`${LX} = ${vs(z1)} &nbsp;or&nbsp; ${LX} = ${vs(z2)}`), gate:"xi" }] });
    const hw = neg0 ? r6(z2 / 2) : r6((z2 - z1) / 2), hv = eq(`${FR(`${vs(z1)} + ${vs(z2)}`, 2)} = ${PU(vs(h))}`);
    add("vxx", Q.vx.x, `It turns halfway between the two zeros, ${vs(z1)} and ${vs(z2)}.${neg0 ? " The negative one still counts here." : ""}`, { dur:900, ask:{ ms:1200, q:Q.vx.x, ok:"a", opts:three([["a", XF(h)], ["b", XF(hw)], ["c", XF(z2)], ["d", XF(r6(h + 1))], ["e", XF(r6(Math.max(h - 1, .5)))]].filter((o, i, A) => i === 0 || o[1] !== A[0][1])), why:{ a:`Yes: ${hv}.`, b:neg0 ? `That is halfway from 0 to ${vs(z2)}. The parabola starts from ${vs(z1)}.` : `That is half of the distance between them. Start from ${vs(z1)}.`, c:`It is at 0 there, not turning.`, d:`Work it out: ${eq(FR(`${vs(z1)} + ${vs(z2)}`, 2))}.`, e:`Work it out: ${eq(FR(`${vs(z1)} + ${vs(z2)}`, 2))}.` } }, w:[{ h:eq(`${LX} = ${FR(`${vs(z1)} + ${vs(z2)}`, 2)} = ${PU(vs(h))}`), gate:"vxx" }] });
    const YA = v => s.id === "dive" ? `${vs(Math.abs(v))} m under the water` : YF(v);
    add("vxy", Q.vx.q, `Now put ${xq(h)} into the rule.`, { dur:900, ask:{ ms:1300, q:Q.vx.q, ok:"a", opts:three([["a", YA(k)], ["b", s.id === "dive" ? `${vs(h)} m under the water` : YF(h)], ["c", s.id === "dive" ? `${vs(c)} m under the water` : YF(c > 0 && c !== k ? c : r6(k / 2))], ["d", YA(r6(Math.abs(k) + 5))]].filter((o, i, A) => i === 0 || o[1] !== A[0][1])), why:{ a:`Yes: ${subW(p, hR, `= ${vs(k)}.`)}`, b:`That is ${s.x.n === "time" ? "when" : s.x.$ ? "the price" : "how far across"}, not how ${up ? "deep" : s.y.$ ? "much" : "high"}. Put it into the rule.`, c:c > 0 && c !== k ? `That is where it starts, at ${xq(0)}. Put ${xq(h)} in.` : `Put ${xq(h)} into the rule: ${subW(p, hR)}.`, d:`Put ${xq(h)} into the rule: ${subW(p, hR)}.` } }, w:[{ h:`vertex ${eq(`(${vs(h)}, ${vs(k)})`)}`, gate:"vxy" }] });
    if(ov && (set.what || q.lvl === "d")){ const wd = r6(ov.x2 - ov.x1), rng = s.id === "shirts"; add("over", s.over.q(rng ? money(ov.y) : vs(ov.y)), `It is exactly ${YF(ov.y)} at ${xq(ov.x1)}. The matching point is just as far on the other side of ${xq(h)}.`, { dur:900, ask:{ ms:1500, q:s.over.q(rng ? money(ov.y) : vs(ov.y)), ok:"a", opts:three(rng ? [["a", `between ${money(ov.x1)} and ${money(ov.x2)}`], ["b", `between ${money(ov.x1)} and ${money(h)}`], ["c", `between ${money(z1)} and ${money(z2)}`]] : [["a", XF(wd)], ["b", XF(r6(wd / 2))], ["c", XF(ov.x2)], ["d", XF(r6(wd + 1))]].filter((o, i, A) => i === 0 || o[1] !== A[0][1])), why:{ a:`Yes: from ${xq(ov.x1)} to ${xq(ov.x2)}.`, b:`That is only one side of the ${s.top} point.`, c:rng ? `That is where the profit is more than $0.` : `That is where it ends. Where did it start?`, d:`From ${xq(ov.x1)} to where?` } }, w:[{ h:eq(`${LX} = ${vs(ov.x1)} &nbsp;to&nbsp; ${LX} = ${vs(ov.x2)}`), gate:"over" }] }); }
    const F1 = [Q.yi && Q.yi.a(mag(c)), Q.xi.a(...(arch ? [bx(z1), bx(z2)] : neg0 ? [bx(z2)] : [bx(z1), bx(z2)])), Q.vx.a(bx(h), mag(k))].filter(Boolean);
    add("sum", "The answers", `Check that each answer makes sense in the story, and has its units.`, { dur:1300, say:`<div class="fin">${F1.map(t => `<div>${t}</div>`).join("")}</div>`, w:F1.map(t => SENT(t)) });
    add("live", "Explore", `Drag the point along the graph. Then change the numbers in the rule. Which part of the graph does each one change?`, { side:useCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CT = COL.tealD, CA = COL.times, CB = COL.step, CS = COL.start, CG = COL.ans, TINT = "rgba(13,148,136,.13)";
  const spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot), HR = () => clamp(G.u * .55, 9, 15), rD = () => G.u * .42;
  const v1 = v => vs(Math.abs(v) < .05 ? 0 : v, 1);

  /* ---------------- tab 1: a rectangle beside its graph ---------------- */
  /* the numbers of the story as they are now: in Explore one of them can be changed */
  function nowS(){ const R = S.R; if(!liveOn() || curId() !== "live") return R; const l = needLive(); if(l.v === R.v || JSON.stringify(l.v) === JSON.stringify(R.v)) return R; if(l.R && l.sig === JSON.stringify(l.v)) return l.R; l.sig = JSON.stringify(l.v); return l.R = derive({ kind:"story", id:S.q.id, v:l.v }); }
  const dialV = (s, v, n) => { if(s.dial.i == null) return n; const w = v.slice(); w[s.dial.i] = n; return w; };
  /* how big the two pictures have to be: Explore holds every value the number can take, so a bigger garden looks bigger */
  function sizeS(k){
    const R = S.R, s = R.s; if(idAt(k) !== "live") return { Am:R.Am, Bm:R.Bm, z0:R.z[0], z1:R.z[1], M:R.M };
    if(R.big) return R.big; const D = s.dial, all = []; for(let n = D.lo; n <= D.hi; n += D.step) all.push(derive({ kind:"story", id:s.id, v:dialV(s, R.v, n) })); all.push(R); return R.big = { Am:Math.max(...all.map(r => r.Am)), Bm:Math.max(...all.map(r => r.Bm)), z0:Math.min(...all.map(r => r.z[0])), z1:Math.max(...all.map(r => r.z[1])), M:Math.max(...all.map(r => r.M)) };
  }
  const unitT = z => z.$ ? `${z.n} ($)` : z.u && z.u !== z.n && !z.n.includes(z.u) ? `${z.n} (${z.u})` : z.n;
  function roomsAt(k){
    const s = S.R.s, u = G.u, fs = u * .82, b = boxAt(k), Z = sizeS(k), tall = b.h > b.w * 1.1, gap = u * 1.2, m = .1 * (Z.z1 - Z.z0), box = (x, y, w, h, W, nums) => plotF({ x:x + nums, y:y + u * 2.2, w:Math.max(40, w - nums - u * 1.1), h:Math.max(40, h - u * 2.2 - u * 2.7) }, W), nW = (hi, $) => { const st = stepFor(1 / hi * (b.h * (tall ? .5 : 1) - u * 5), fs * 1.8); return { st, w:sideW(0, hi, st, v => $ ? money(v) : vs(v), fs) + u * .9 }; };
    const r1 = Z.Am * 1.1, r2 = Z.Bm * 1.1, NR = nW(r2, s.B.$), g2 = Z.M * 1.16, NG = nW(g2, s.P.$), alone = !(atS(k, "try") || atS(k, "graph")), wL = tall ? b.w : alone ? Math.min(b.w, b.h * 1.25) : clamp(b.w * .43, u * 11, b.w * .46), hL = tall ? (alone ? b.h * .8 : b.h * .47) : b.h;
    /* until the graph arrives the rectangle has the board to itself */
    let A = box(b.x + (alone ? (b.w - wL) / 2 : 0), b.y, wL, hL, { x0:0, x1:r1, y0:0, y1:r2 }, NR.w); if(s.sq){ const e = Math.min(A.sx, A.sy), w = e * r1, h = e * r2; A = plotF({ x:A.x + (tall || alone ? (A.w - w) / 2 : 0), y:A.y + (A.h - h) * (tall || alone ? 1 : .5), w, h }, { x0:0, x1:r1, y0:0, y1:r2 }); }
    const F = tall ? box(b.x, b.y + hL, b.w, b.h - hL, { x0:Z.z0 - (Z.z0 < 0 ? m : 0), x1:Z.z1 + m * .6, y0:0, y1:g2 }, Z.z0 < 0 ? u * .8 : NG.w) : (w => box(b.x + w + gap, b.y, b.w - w - gap, b.h, { x0:Z.z0 - (Z.z0 < 0 ? m : 0), x1:Z.z1 + m * .6, y0:0, y1:g2 }, Z.z0 < 0 ? u * .8 : NG.w))(clamp(b.w * .43, u * 11, b.w * .46));
    A.yl = stepFor(A.sy, fs * 1.8); F.yl = stepFor(F.sy, fs * 1.9); return { A, F, b };
  }
  function roomS(k){
    let Z = roomsAt(k); if(G.e < 1 && k > 0){ const W = roomsAt(k - 1), t = ease(seg(G.e, 0, .5)), mx = (p, q) => { if(Math.abs(p.x - q.x) + Math.abs(p.w - q.w) + Math.abs(p.h - q.h) + Math.abs(p.y - q.y) + Math.abs(p.x1 - q.x1) + Math.abs(p.y1 - q.y1) < .5) return q; const r = mixF(p, q, t); r.yl = q.yl; return r; }; Z = { A:mx(W.A, Z.A), F:mx(W.F, Z.F), b:Z.b }; } G.rc = { x0:0, x1:Z.b.x + Z.b.w + G.u * .4, y0:0, y1:G.H }; return Z;
  }
  G.numGap = -2;
  const XSTEP = [1, 2, 5, 10, 20, 50];
  function axisN(sp, F, o){ const u = G.u, fs = u * .82, xl = stepFor(F.sx, Math.max(txW(vs(Math.round(F.x1)), fs), txW(vs(Math.round(F.x0)), fs)) + fs * 1.1, XSTEP); axesS(sp, F, Object.assign({ xg:xl, yg:F.yl, xl, yl:F.yl }, o)); /* names keep off the two axes when they can */ sp.push(rawS("axk" + (o.key || ""), "", { z:0, lines:[{ x1:F.x, y1:F.y0 < -1e-9 ? F.Y(0) : F.B, x2:F.R, y2:F.y0 < -1e-9 ? F.Y(0) : F.B }, { x1:F.x0 < -1e-9 ? F.X(0) : F.x, y1:F.y, x2:F.x0 < -1e-9 ? F.X(0) : F.x, y2:F.B }] })); }
  /* the rectangle for x: its two sides are the two amounts, so its area is what they multiply to */
  function rectS(sp, F, R, x, o){
    o = o || {}; const u = G.u, a = R.A(x), b = R.B(x), P = [[0, 0], [a, 0], [a, b], [0, b]].map(F.P), op = o.o == null ? 1 : o.o, sw = Math.max(3, u * .22), fs = u * 1.02, key = o.key || "R";
    sp.push(pgS(key, P, { fill:o.ghost ? "none" : TINT, c:o.ghost ? CT : "none", sw:2.2, dash:o.ghost ? "7 5" : null, o:op, z:1 })); if(o.ghost) return;
    if(a > 0) sp.push(lnS(key + "a", P[0], P[1], CA, { sw, o:op, z:2 }), lnS(key + "a2", P[3], P[2], CA, { sw:sw * .5, o:op * .5, z:1 })); if(b > 0) sp.push(lnS(key + "b", P[1], P[2], CB, { sw, o:op, z:2 }), lnS(key + "b2", P[0], P[3], CB, { sw:sw * .5, o:op * .5, z:1 }));
    const mx = (P[0][0] + P[1][0]) / 2, my = (P[1][1] + P[2][1]) / 2, w = txW(o.bh || "", fs), wa = txW(o.ah || "", fs);
    if(o.ah) sp.push(txS(key + "at", mx, P[3][1] - fs * .5, o.ah, { fs, c:CA, o:op, pri:6, alts:[{ x:mx - u * .7, y:P[3][1] - fs * .5, pen:1 }, { x:mx, y:P[0][1] - fs * .45, pen:44 }, { x:P[2][0] + wa * .6, y:P[2][1] - fs * .5, pen:3 }, { x:P[2][0] + wa * .7 + u, y:P[2][1] - fs * .7, pen:4 }] }));
    const by = P[0][1] - P[3][1] < fs * 1.5 ? P[3][1] - fs * .5 : my + fs * .34; if(o.bh) sp.push(txS(key + "bt", P[1][0] + w / 2 + fs * .5, by, o.bh, { fs, c:CB, o:op, pri:6, alts:[{ x:P[1][0] + w / 2 + fs * .5, y:my + fs * 1.5, pen:1 }, { x:P[1][0] + w / 2 + fs * .5, y:my - fs * .9, pen:2 }, { x:P[1][0] + w / 2 + fs * .5, y:P[0][1] - fs * .5, pen:3 }, { x:P[0][0] + w / 2 + fs * .5, y:P[3][1] + fs * 1.2, pen:46 }] }));
    if(o.ph && P[1][0] - P[0][0] > txW(o.ph, fs * 1.08) + u * .8 && P[0][1] - P[3][1] > fs * (P[1][0] + w + fs * .6 > F.R || P[3][1] - F.y < fs * 1.6 ? 3.6 : 2)) sp.push(txS(key + "pt", mx, my + fs * .34, o.ph, { fs:fs * 1.08, c:CT, o:op, pri:5, alts:[{ x:mx, y:P[3][1] + fs * 1.25, pen:2 }, { x:mx, y:P[0][1] - fs * .5, pen:3 }] }));
  }
  function sceneStory(k){
    const q = S.q, id = idAt(k), live = id === "live" && liveOn() && k === S.step, R = live ? nowS() : S.R, { s, z, m, M, A, B, t1, t2 } = R, sp = [], u = G.u, e = G.e, v = S.votes[id], card = G.card, on = i => atS(k, i), { A:RF, F } = roomS(k), a1 = on("try") || on("graph"), fst = id === "try" || id === "graph" && IDX.try == null, first = isS(k, IDX.try != null ? "try" : "graph"), Pn = x => r6(A(x) * B(x)), fA = x => fmQ(s.A, Math.round(A(x) * 100) / 100), fB = x => fmQ(s.B, Math.round(B(x) * 100) / 100), fP = x => fmQ(s.P, Math.round(Pn(x) * 100) / 100), /* on the graph the axis already says the units, and near the axis there isn't room for them */ gP = x => s.P.$ ? fP(x) : nT(Math.round(Pn(x) * 100) / 100);
    axisN(sp, RF, { key:"r", xt:unitT(s.A), yt:unitT(s.B), ytx:Math.max(4, RF.x - u * 1.9), xc:CA, yc:CB, y0off:true, yf:s.B.$ ? money : null, xf:s.A.$ ? money : null, ts:Math.min(u * .8, 16) });
    /* where the graph will be: empty until it starts */
    const go = first ? seg(e, .1, .7) : a1 ? 1 : 0; if(go > 0) axisN(sp, F, { key:"g", xt:`${s.x.n}, x${s.x.$ ? " ($)" : s.x.u !== s.x.n && !s.x.n.includes(s.x.u) ? ` (${s.x.u})` : ""}`, yt:unitT(s.P), ytx:F.x0 < 0 ? F.x : Math.max(4, F.x - u * 1.9), yc:CT, yf:s.P.$ ? money : null, o:go, y0off:F.x0 < 0, ts:Math.min(u * .8, 16) });
    /* the line the corner slides along */
    if(a1) sp.push(lnS("path", RF.P([A(z[0]), B(z[0])]), RF.P([A(z[1]), B(z[1])]), COL.soft, { sw:2.4, dash:"7 6", o:go, z:1 }));
    const dots = xs => xs.forEach(x => { if(x >= z[0] - 1e-9 && x <= z[1] + 1e-9) sp.push(dotS("d" + r6(x), F.P([x, Pn(x)]), CT, u * .28, { z:3 })); });
    const cur = (x, o) => { o = o || {}; const P = F.P([x, Pn(x)]); if(go > 0){ sp.push(lnS("gx", [P[0], F.B], P, CT, { sw:2, dash:"4 4", o:.7 * go, z:1 })); sp.push(dotS("gp", P, CT, rD(), { z:4, o:go })); } };
    const curve = t => { if(t > 0) cupS(sp, "cup", F, R.p, CT, { a:z[0], b:lerp(z[0], z[1], t) }); };
    if(id === "live" || id === "try" && liveOn() && k === S.step){
      const l = needLive(), x = clamp(l.x, z[0], z[1]), C = RF.P([A(x), B(x)]); rectS(sp, RF, R, x, { ah:fA(x), bh:fB(x), ph:fP(x) }); if(id === "live"){ curve(1); axisS(sp, "ax", F, r6(m), { lab:false, o:.75 }); } else dots(l.xs); cur(x); sp.push(hdlS("hC", C, CT, HR())); ptLabel(sp, "gl", F.P([x, Pn(x)]), gP(x), CT, u, [x > m ? 1 : -1, -1]); if(id === "live") z.forEach((r, i) => ptS(sp, "z" + i, F, [r, 0], { h:nT(Math.round(r * 100) / 100), c:CB, r:rD(), off:[i ? 1 : -1, -1], pri:6 })); return sp;
    }
    const xs = (S.votes.tried || []), std = [t1, t2, r6((z[0] + t1) / 2), r6((z[1] + t2) / 2), r6((t1 + m) / 2), r6((t2 + m) / 2)];
    if(id === "card" || id === "vote"){ rectS(sp, RF, R, R.x0, { ah:fA(R.x0), bh:fB(R.x0), ph:fP(R.x0) }); return sp; }
    if(id === "side"){ rectS(sp, RF, R, R.x0, { ah:brT(R.f, 0), bh:v == null ? "?" : brT(R.f, 1) }); return sp; }
    if(id === "try"){ rectS(sp, RF, R, R.x0, { ah:fA(R.x0), bh:fB(R.x0), ph:fP(R.x0) }); dots(xs); cur(R.x0); return sp; }
    if(id === "graph"){ const t = rv(k, "graph"), x = v == null ? R.x0 : lerp(z[0], z[1], t < 1 ? t : 0) , X = v == null || t >= 1 ? t1 : x; rectS(sp, RF, R, X, { ah:fA(X), bh:fB(X), ph:fP(X) }); dots(xs.length > 2 ? xs : std.concat(xs)); curve(t); if(t < 1 && v != null || v == null) cur(X); return sp; }
    curve(1);
    if(id === "zero"){ const t = rv(k, "zero"), X = lerp(t1, z[1], ease(t)); rectS(sp, RF, R, X, { ah:fA(X), bh:fB(X), ph:fP(X) }); cur(X); if(t > 0) z.forEach((r, i) => ptS(sp, "z" + i, F, [r, 0], { h:nT(r), c:CB, r:rD(), off:[i ? 1 : -1, -1], o:t, pri:8 })); return sp; }
    z.forEach((r, i) => ptS(sp, "z" + i, F, [r, 0], { h:nT(r), c:CB, r:rD(), off:[i ? 1 : -1, -1], pri:8 }));
    if(id === "half"){ const t = rv(k, "half"), n = t < 1; const X = lerp(t1, m, ease(t)); rectS(sp, RF, R, X, { ah:fA(X), bh:fB(X), ph:fP(X) }); if(n) rectS(sp, RF, R, t2, { ghost:true, key:"R2", o:1 - t }); const Y = F.Y(Pn(t1)); sp.push(lnS("lev", [F.X(t1), Y], [F.X(t2), Y], COL.soft, { sw:2, dash:"6 5", z:1, o:1 - .6 * t })); [t1, t2].forEach((x, i) => ptS(sp, "tw" + i, F, [x, Pn(x)], { h:t < .5 ? gP(x) : null, c:CT, r:rD(), off:[i ? 1 : -1, -.6], pri:7 })); if(t > 0){ axisS(sp, "ax", F, r6(m), { t:ease(seg(t, 0, .6)), from:0 }); halfS(sp, "hf", F, z[0], z[1], 0, { t:seg(t, .4, 1), h:nT(r6(m - z[0])), up:true, dy:-.9 }); } return sp; }
    rectS(sp, RF, R, m, { ah:fA(m), bh:fB(m), ph:fP(m) }); axisS(sp, "ax", F, r6(m), {}); ptS(sp, "V", F, [m, M], { h:fP(m), c:CG, r:u * .5, off:[1, -1], pri:9 }); return sp;
  }
  function ptLabel(sp, key, P, h, c, fs, off){ const C = roundP(P, txW(h, fs), fs, rD(), off); sp.push(txS(key, C[0].x, C[0].y, h, { fs, c, pri:7, alts:C.slice(1), z:4 })); }

  /* ---------------- tab 2: the same height twice, and tab 5: a story's graph ---------------- */
  function plotNow(k, winf, $y){
    const u = G.u, fs = u * .82, at = j => { const b = boxAt(j), W = winf(j), st = stepFor(1 / (W.y1 - W.y0) * (b.h - u * 5), fs * 1.9), neg = W.x0 < -1e-9, l = neg ? u * .8 : sideW(W.y0, W.y1, st, v => $y ? money(v) : vs(v), fs) + u * 1; const F = plotF({ x:b.x + l, y:b.y + u * 2.2, w:Math.max(60, b.w - l - u * 1.6), h:Math.max(60, b.h - u * 2.2 - (W.y0 < 0 ? u * 1.7 : u * 2.7)) }, W); F.yl = st; return F; };
    let F = at(k); if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x - F.x) + Math.abs(A.w - F.w) + Math.abs(A.h - F.h) + Math.abs(A.x1 - F.x1) + Math.abs(A.y1 - F.y1) + Math.abs(A.y0 - F.y0) > .5){ const yl = F.yl; F = mixF(A, F, ease(seg(G.e, 0, .5))); F.yl = yl; } } const b = boxAt(k); G.rc = { x0:0, x1:b.x + b.w + u * .4, y0:0, y1:G.H }; return F;
  }
  function sceneTwin(k){
    const { s, p, h, x1, x2, y, X, top, up, y0 } = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, v = S.votes[id], hi = up ? Math.max(y0, y) : top, F = plotNow(k, () => ({ x0:0, x1:X * 1.12, y0:0, y1:hi * 1.22 })), live = id === "live", yu = a => `${vs(a)} ${s.y.s}`, pt = (key, x, Y, o) => ptS(sp, key, F, [x, Y], Object.assign({ c:CT, r:rD(), pri:7 }, o || {}));
    axisN(sp, F, { xt:`${s.x.n}, x (${s.x.u})`, yt:unitT(s.y), ytx:F.x - u * 1.9, y0off:false });
    const lev = (Y, a, b, o) => sp.push(lnS("lev", [F.X(a), F.Y(Y)], [F.X(b), F.Y(Y)], COL.soft, { sw:2.2, dash:"6 5", z:1, o }));
    if(live){ G.UF = F; const l = needLive(), dd = Math.sqrt(Math.max(0, (l.y - S.R.k) / p.a.v)), a = h - dd, b = h + dd; cupS(sp, "cup", F, p, CT, { a:0, b:X }); axisS(sp, "ax", F, h, {}); lev(l.y, F.x0, F.x1, 1); halfS(sp, "hf", F, a, b, l.y, { h:v1(dd), up:!up }); pt("P1", a, l.y, { h:v1(a), off:[-1, up ? 1 : -1] }); pt("P2", b, l.y, { h:v1(b), off:[1, up ? 1 : -1] }); sp.push(hdlS("hY", [F.X(F.x1) - HR() * 1.6, F.Y(l.y)], CA, HR())); return sp; }
    if(id === "card" || id === "two"){ const o = id === "card" ? 1 : seg(e, .1, .5); pt("P1", x1, y, { h:`(${vs(x1)}, ${vs(y)})`, off:[-1, up ? 1 : -1], o }); pt("P2", x2, y, { h:`(${vs(x2)}, ${vs(y)})`, off:[1, up ? 1 : -1], o }); lev(y, x1, x2, id === "card" ? .8 : seg(e, .5, 1)); return sp; }
    pt("P1", x1, y, { h:vs(x1), off:[-1, up ? 1 : -1] }); pt("P2", x2, y, { h:vs(x2), off:[1, up ? 1 : -1] }); lev(y, x1, x2, .8);
    if(id === "top"){ const t = rv(k, "top"); if(t > 0){ halfS(sp, "hf", F, x1, x2, y, { t:seg(t, 0, .6), h:vs(r6((x2 - x1) / 2)), up:!up }); axisS(sp, "ax", F, h, { t:ease(seg(t, .4, 1)), from:y, lab:t > .9 ? null : false }); } return sp; }
    axisS(sp, "ax", F, h, {}); halfS(sp, "hf", F, x1, x2, y, { h:vs(r6((x2 - x1) / 2)), up:!up });
    const half = (key, sc, o) => { const P = []; for(let i = 0; i <= 50; i++){ const x = lerp(0, h, i / 50); P.push(F.P([h + (x - h) * sc, numP(p, x)])); } sp.push(plS(key, P, CT, Object.assign({ sw:lw(), z:2, soft:true }, o || {}))); };
    if(id === "fold"){ const a = seg(e, 0, .35), b = ease(seg(e, .4, .95)); if(e < 1){ cupS(sp, "cup", F, p, CT, { a:0, b:lerp(0, h, a), fi:[0, .01] }); if(b > 0) half("cupf", lerp(1, -1, b), { fi:[0, .01] }); } else cupS(sp, "cup", F, p, CT, { a:0, b:X }); if(e >= 1 || b > .9) ptS(sp, "V", F, [h, S.R.k], { c:CA, r:rD(), o:seg(e, .9, 1), pri:6 }); return sp; }
    cupS(sp, "cup", F, p, CT, { a:0, b:X }); ptS(sp, "V", F, [h, S.R.k], { c:CA, r:rD(), pri:6 });
    if(id === "far"){ const t = rv(k, "far"); pt("O", 0, y0, { h:"0", c:CB, off:[1, up ? 1 : -1] }); if(t > 0){ halfS(sp, "hg", F, 0, X, y0, { t:seg(t, 0, .8), h:vs(h), c:CB, up:!up, dy:up ? 0 : -.7 }); pt("E", X, y0, { h:vs(X), c:CG, r:u * .5, off:[-1, up ? 1 : -1], o:seg(t, .7, 1), pri:9 }); } } return sp;
  }

  /* ---------------- the plane ---------------- */
  const ROAM = { x0:-8.4, x1:8.4, y0:-9.4, y1:9.4 };
  function winFor(k){ const R = S.R, id = idAt(k); if(id === "live" || !R.win) return R.win ? uni(R.win, ROAM) : ROAM; return R.win; }
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k); if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ease(seg(G.e, 0, .7))); } G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = planeNow(k); G.e = e; return F; }
  const pyS = (sp, F, c, o) => ptS(sp, "Y", F, [0, c.v], Object.assign({ h:ratT(c), c:CS, r:rD(), off:[-1, -.4], pri:8 }, o || {}));
  const inP = (F, x, y) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1;
  const zsS = (sp, F, z, up, o) => z.v.forEach((v, i) => inP(F, v, 0) && ptS(sp, "z" + i, F, [v, 0], Object.assign({ h:z.r ? ratT(z.r[Math.min(i, z.r.length - 1)]) : v1(v), c:CB, r:rD(), off:[z.n === 1 ? .8 : i ? (F.R - F.X(v) < G.u * 2.4 ? -.6 : 1) : F.X(v) - F.x < G.u * 2.4 ? .6 : -1, up ? 1 : -1], pri:8 }, o || {})));
  const vtS = (sp, F, h, k, up, o) => inP(F, h.v, k.v) && ptS(sp, "V", F, [h.v, k.v], Object.assign({ h:okPt([h, k]) ? ptRT([h, k]) : null, c:CA, r:u5(), off:[.25, up ? 1 : -1], pri:9 }, o || {}));
  const u5 = () => G.u * .48;
  /* the match of the y-intercept, with a level line between them */
  function matS(sp, F, c, tw, t, o){ o = o || {}; const a = F.P([0, c.v]), b = F.P([tw.v, c.v]); if(t <= 0) return; sp.push(lnS("lev", a, lerp2(a, b, seg(t, 0, .7)), COL.soft, { sw:2.2, dash:"6 5", z:1, o:.9, fi:[0, .01] })); if(t > .6) ptS(sp, "M", F, [tw.v, c.v], Object.assign({ h:ptRT([tw, c]), c:CS, r:rD(), off:[Math.sign(tw.v) || 1, -.4], pri:7, o:seg(t, .6, .95) }, o)); }

  /* ---------------- tab 1: two lines and what they multiply to ---------------- */
  function bandS(sp, F, R, t){
    const [a, b] = R.so.map(r => r.v), Y0 = F.Y(0), up = R.up, box = (x0, x1, above) => { const X = F.X(Math.max(x0, F.x0)), W = F.X(Math.min(x1, F.x1)) - X; return `<rect x="${f1(X)}" y="${f1(above ? F.y + 2 : Y0)}" width="${f1(W)}" height="${f1(above ? Y0 - F.y - 2 : F.B - Y0 - 2)}" fill="${COL.teal}" opacity=".12"/>`; }; sp.push(rawS("band", box(F.x0, a, up) + box(a, b, !up) + box(b, F.x1, up), { z:0, o:t }));
  }
  /* the two heights at x, and the height they multiply to */
  function barsAt(sp, F, R, x, o){
    o = o || {}; const u = G.u, sw = Math.max(5, u * .42), X = F.X(x), Y0 = F.Y(0), [ya, yb] = R.L.map(L => yOf(L, x)), yp = numP(R.p, x), fs = u * .98, cl = y => clamp(F.Y(y), F.y + 3, F.B - 3), op = o.o == null ? 1 : o.o, num = v => o.x ? ratT(toR(r6(v))) : vs(r6(v), 2), g = sw * .62;
    sp.push(lnS("ba", [X - g, Y0], [X - g, cl(ya)], CA, { sw, z:2, o:op * .85, fi:[0, .01] }), lnS("bb", [X + g, Y0], [X + g, cl(yb)], CB, { sw, z:2, o:op * .85, fi:[0, .01] })); if(yp <= F.y1 && yp >= F.y0) sp.push(dotS("bp", [X, F.Y(yp)], CT, u * .5, { z:4, o:op, fi:[0, .01] }));
    /* while it slides, the numbers are for the nearest half, so what is printed is always exactly true */
    const x0 = o.x ? x : Math.round(x * 2) / 2, [na, nb] = R.L.map(L => yOf(L, x0)), np = numP(R.p, x0), h = `[p]${num(na)}[/] × [o]${nb < 0 ? `(${num(nb)})` : num(nb)}[/] = [t]${num(np)}[/]`, w = txW(h, fs * 1.12) / 2 + u * .5; const bx = clamp(X, F.x + w, F.R - w), yl = axAt(F).ax + u * .62, dip = ease(clamp((w + u * 1.7 - Math.abs(bx - yl)) / (u * 1.1), 0, 1)); sp.push(txS("bt", bx, F.y + u * (1.35 + 1.15 * dip), h, { fs:fs * 1.12, bg:"#fff", bc:"#cbd5e1", own:true, fix:true, z:4, o:op, fi:[0, .01] }));
  }
  function sceneProd(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { f, p, L, zr, c, hR, kR, up } = R; planeS(sp, F);
    const lnA = (t, D) => [CA, CB].forEach((C, i) => { lineS(sp, "l" + i, F, (D || L)[i], C, { t, from:0 }); }), lbA = D => [CA, CB].forEach((C, i) => eqLabS(sp, "lt" + i, F, (D || L)[i], `~y~ = ${brT(f, i)}`, C, { pri:6, o:id === "sweep" ? 1 - seg(e, 0, .06) + seg(e, .95, 1) : 1 }));
    if(id === "live"){
      const l = needLive(), ff = liveF(l), pp = mulF(ff), LL = ff.f.map(([m, n]) => LN(m, n)); [CA, CB].forEach((C, i) => { lineS(sp, "l" + i, F, LL[i], C, { sw:lw() * .8 }); eqLabS(sp, "lt" + i, F, LL[i], `~y~ = ${brT(ff, i)}`, C, { pri:5 }); }); cupS(sp, "cup", F, pp, CT, { sw:lw() * 1.25 }); const [h, y] = vtP(pp); if(Math.abs(y.v) < F.y1) vtS(sp, F, h, y, pp.a.n > 0, { c:CT, r:rD() }); sp.push(hdlS("hA", F.P([l.p, 0]), CA, HR()), hdlS("hB", F.P([l.q, 0]), CB, HR())); return sp;
    }
    if(id === "card"){ lnA(1); return sp; }
    lnA(id === "lines" ? seg(e, .05, .8) : 1); if(!(id === "lines" && e < .8)) lbA(); if(id === "lines") return sp;
    const zp = t => zr.forEach((r, i) => ptS(sp, "z" + i, F, [r.v, 0], { h:ratT(r), c:i ? CB : CA, r:rD(), off:[r.v <= zr[1 - i].v ? -1 : 1, 1], o:t, pri:8 }));
    if(id === "zero"){ const t = rv(k, "zero"); if(t > 0) zp(t); return sp; } zp(1);
    if(id === "sign"){ const t = rv(k, "sign"); if(t > 0) bandS(sp, F, R, t); if(v != null) barsAt(sp, F, R, R.h, { x:true, o:t }); return sp; }
    const done = atS(k, "turn"); if(!done) bandS(sp, F, R, id === "sweep" ? 1 - .7 * seg(e, .8, 1) : 1);
    if(id === "yint"){ const t = rv(k, "yint"); L.forEach((l, i) => sp.push(dotS("n" + i, F.P([0, l.c.v]), i ? CB : CA, u * .34, { z:4, o:1 }))); if(t > 0) pyS(sp, F, c, { o:t, c:CS }); return sp; }
    pyS(sp, F, c, id === "sweep" && e < .97 ? { h:null } : {});
    if(id === "sweep"){ const Z = cupOn(F, p), a = Z[0][0], b = Z[Z.length - 1][1], x = lerp(a, b, clamp(e / .97, 0, 1)); cupS(sp, "cup", F, p, CT, { b:e >= 1 ? null : x, sw:lw() * 1.25, fi:[0, .01] }); if(e < .985) barsAt(sp, F, R, x, { o:1 - seg(e, .95, .985) }); return sp; }
    cupS(sp, "cup", F, p, CT, { sw:lw() * 1.25 });
    if(id === "turn"){ const t = rv(k, "turn"); if(t > 0){ halfS(sp, "hf", F, R.so[0].v, R.so[1].v, 0, { t:seg(t, 0, .6), h:ratT(divR(subR(R.so[1], R.so[0]), toR(2))), up:up }); vtS(sp, F, hR, kR, up, { o:seg(t, .5, 1), c:CG }); } return sp; }
    vtS(sp, F, hR, kR, up, { c:CG }); cupLab(sp, "lab", F, p, gpT(p), CT, {}); return sp;
  }

  /* ---------------- tab 2 on the plane ---------------- */
  function sceneMid(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { p, z, hR, kR, c, up } = R, tw = mulR(toR(2), hR); planeS(sp, F); if(id === "card") return sp;
    if(id === "live"){ const l = needLive(), pp = mulF(FT(l.k, [1, -l.p], [1, -l.q])), [h, y] = vtP(pp); cupS(sp, "cup", F, pp, CT, {}); axisS(sp, "ax", F, h, {}); if(l.p !== l.q) halfS(sp, "hf", F, l.p, l.q, 0, { h:ratT(toR(Math.abs(l.q - l.p) / 2)), up:pp.a.n > 0 }); if(Math.abs(y.v) < F.y1 - .3) vtS(sp, F, h, y, pp.a.n > 0, { r:rD() }); sp.push(hdlS("hA", F.P([l.p, 0]), CB, HR()), hdlS("hB", F.P([l.q, 0]), CB, HR())); return sp; }
    if(id === "zeros"){ const t = rv(k, "zeros"); if(t > 0) zsS(sp, F, z, up, { o:t }); return sp; } zsS(sp, F, z, up);
    const ax = t => { halfS(sp, "hf", F, z.v[0], z.v[1], 0, { t:seg(t, 0, .6), h:ratT(divR(subR(z.r[1], z.r[0]), toR(2))), up:up }); axisS(sp, "ax", F, hR, { t:ease(seg(t, .4, 1)), from:0 }); };
    if(id === "axis"){ const t = rv(k, "axis"); if(t > 0) ax(t); return sp; } ax(1); pyS(sp, F, c, { h:ptRT([toR(0), c]) });
    if(id === "mir"){ matS(sp, F, c, tw, rv(k, "mir")); return sp; } matS(sp, F, c, tw, 1); cupS(sp, "cup", F, p, CT, { t:seg(e, .15, .95) }); vtS(sp, F, hR, kR, up, { o:seg(e, .02, .2) }); return sp;
  }
  function sceneForm(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { p, hR, kR, c, up } = R, tw = mulR(toR(2), hR), back = q.kind === "back"; planeS(sp, F); if(id === "card") return sp;
    if(id === "live"){ const l = needLive(), pp = PQ(l.a, l.b, l.c); if(!pp.a.n) return sp; const [h, y] = vtP(pp); cupS(sp, "was", F, p, COL.faint, { sw:lw() * .8, z:1, keepOff:false }); cupS(sp, "cup", F, pp, CT, {}); if(Math.abs(h.v) < F.x1) axisS(sp, "ax", F, h, {}); if(Math.abs(l.c) < F.y1) pyS(sp, F, pp.c, {}); if(Math.abs(y.v) < F.y1 - .3 && Math.abs(h.v) < F.x1) vtS(sp, F, h, y, pp.a.n > 0, { r:rD() }); return sp; }
    if(back){
      pyS(sp, F, c, { h:ptRT([toR(0), c]), o:id === "rule" ? seg(e, .6, 1) : 1 }); axisS(sp, "ax", F, hR, { t:id === "rule" ? seg(e, 0, .6) : 1, from:0 }); if(id === "rule") return sp;
      if(id === "b"){ const t = rv(k, "b"); if(t > 0){ cupS(sp, "cup", F, p, CT, { t }); cupLab(sp, "lab", F, p, gpT(p), CT, { o:seg(t, .7, 1) }); } return sp; } cupS(sp, "cup", F, p, CT, {}); vtS(sp, F, hR, kR, up); matS(sp, F, c, tw, seg(e, .05, .8)); return sp;
    }
    pyS(sp, F, c, { h:ptRT([toR(0), c]), o:id === "yi" ? seg(e, .3, .8) : 1 }); if(id === "yi") return sp;
    if(id === "match"){ matS(sp, F, c, tw, rv(k, "match")); return sp; } matS(sp, F, c, tw, 1);
    const ax = t => { halfS(sp, "hf", F, 0, tw.v, c.v, { t:seg(t, 0, .6), h:ratT(absR(hR)), up:up }); axisS(sp, "ax", F, hR, { t:ease(seg(t, .4, 1)), from:c.v }); };
    if(id === "axis"){ const t = rv(k, "axis"); if(t > 0) ax(t); return sp; } ax(1);
    if(id === "rule"){ cupS(sp, "cup", F, p, CT, { t:seg(e, .1, .95) }); return sp; }
    cupS(sp, "cup", F, p, CT, {}); if(id === "lift"){ const t = rv(k, "lift"); if(t > 0){ const d = R.dl * ease(t); cupS(sp, "cup2", F, PQ(p.a, p.b, rat(c.v + d, 1)), CG, { fi:[0, .01] }); if(t >= 1) cupLab(sp, "lab2", F, R.p2, gpT(R.p2), CG, {}); } } return sp;
  }

  /* ---------------- tab 3 ---------------- */
  /* the side of a level line where the parabola never goes */
  function neverS(sp, F, y, up, t){ const Y = F.Y(y); sp.push(rawS("nev", `<rect x="${f1(F.x + 2)}" y="${f1(up ? Y : F.y + 2)}" width="${f1(F.w - 4)}" height="${f1(up ? F.B - Y - 2 : Y - F.y - 2)}" fill="#94a3b8" opacity=".2"/>`, { z:0, o:t }), lnS("nevl", [F.x + 4, Y], [F.R - 4, Y], CA, { sw:2, dash:"4 5", o:.8 * t, z:1 })); }
  function sceneWays(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { p, z, hR, kR, c, up } = R; planeS(sp, F); if(id === "card") return sp;
    if(id === "live") return sceneV(sp, F);
    if(id === "x"){ const t = rv(k, "x"); if(t > 0) axisS(sp, "ax", F, hR, { t:ease(t), from:0 }); return sp; } axisS(sp, "ax", F, hR, {});
    if(id === "y"){ const t = rv(k, "y"); if(t > 0){ const P0 = [hR.v, 0], P1 = [hR.v, kR.v]; sp.push(dotS("mv", F.P(lerp2(P0, P1, ease(t))), CA, u5(), { z:4, o:t < 1 ? 1 : 0 })); if(t >= 1) vtS(sp, F, hR, kR, up); } return sp; } vtS(sp, F, hR, kR, up);
    if(id === "sq"){ const t = rv(k, "sq"); if(t > 0) neverS(sp, F, kR.v, up, t); return sp; }
    if(z.r && z.n === 2 && !(id === "mm" && false)){ const t = id === "zw" ? seg(e, .1, .5) : 1; zsS(sp, F, z, up, { o:t }); halfS(sp, "hf", F, z.v[0], z.v[1], 0, { t:id === "zw" ? seg(e, .5, 1) : 1, h:ratT(divR(subR(z.r[1], z.r[0]), toR(2))), c:CB, up:up }); }
    if(id === "mm"){ const t = rv(k, "mm"); if(t > 0) cupS(sp, "cup", F, p, CT, { t }); } return sp;
  }
  /* a vertex that can be dragged */
  function sceneV(sp, F){ const l = needLive(), pp = liveP(l), up = l.a > 0; axisS(sp, "ax", F, rat(l.h, 1), {}); cupS(sp, "cup", F, pp, CT, {}); const z = zerP(pp); if(z.n) zsS(sp, F, z, up, z.n === 1 ? { h:null } : {}); if(Math.abs(pp.c.v) < F.y1 - .2 && l.h) pyS(sp, F, pp.c); const P = F.P([l.h, l.k]), h = ptRT([toR(l.h), toR(l.k)]), C = roundP(P, txW(h, G.u), G.u, HR(), [.3, up ? 1 : -1]); sp.push(hdlS("hV", P, CA, HR()), txS("hVt", C[0].x, C[0].y, h, { fs:G.u, c:CA, pri:9, alts:C.slice(1), z:4 })); return sp; }
  function armsS(sp, F, p, w, t){ const h = hxP(p).v; cupS(sp, "cup", F, p, CT, { a:h - w * t, b:h + w * t }); }
  const reach = R => R.z.n === 2 ? (R.z.v[1] - R.z.v[0]) / 2 + .45 : 1.1 / Math.sqrt(Math.abs(R.p.a.v));
  function sceneRead(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { p, z, hR, kR, c, up } = R, tw = mulR(toR(2), hR); planeS(sp, F); if(id === "card") return sp; if(id === "live") return sceneV(sp, F);
    if(id === "vx"){ const t = rv(k, "vx"); if(t > 0){ axisS(sp, "ax", F, hR, { t, from:0 }); vtS(sp, F, hR, kR, up, { o:seg(t, .5, 1) }); } return sp; } axisS(sp, "ax", F, hR, {}); vtS(sp, F, hR, kR, up);
    const w0 = .55 / Math.sqrt(Math.abs(p.a.v)); if(id === "cnt"){ const t = rv(k, "cnt"); armsS(sp, F, p, lerp(w0, reach(R), t), v == null ? seg(e, .3, .9) : 1); if(t > .8 && z.n) zsS(sp, F, z, up, { o:seg(t, .8, 1), h:null }); return sp; }
    if(z.n) zsS(sp, F, z, up, { h:id === "draw" && z.r ? undefined : null }); if(id === "yi"){ armsS(sp, F, p, reach(R), 1); const t = rv(k, "yi"); if(t > 0) pyS(sp, F, c, { h:ptRT([toR(0), c]), o:t }); return sp; }
    pyS(sp, F, c, { h:ptRT([toR(0), c]) }); matS(sp, F, c, tw, seg(e, 0, .5)); { const far = 9, r0 = reach(R), t = seg(e, .45, 1); if(t < 1) armsS(sp, F, p, lerp(r0, far, t * t), 1); else cupS(sp, "cup", F, p, CT, {}); } return sp;
  }
  const COATP = { gen:3.6, fac:2, ver:.7 }, COATC = { gen:"#93c5fd", fac:"#fb923c", ver:"#6d28d9" };
  function sceneForms(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { p, V, z, hR, kR, c, up, n } = R, on = f => atS(k, f), T = f => isS(k, f) ? seg(e, .35, 1) : 1; planeS(sp, F); if(id === "card" || id === "pred") return sp; if(id === "live") return sceneV(sp, F);
    const coat = (f, pp) => cupS(sp, "c" + f, F, pp, COATC[f], { t:T(f), sw:lw() * COATP[f], z:f === "gen" ? 1 : f === "fac" ? 2 : 3, keepOff:f === "gen" });
    if(on("gen")) coat("gen", p); if(on("fac")) coat("fac", p); if(on("ver")) coat("ver", V); const vh = hxP(V), w = id[0] === "w" && id !== "why";
    if(id === "gen" || w && id === "w1" && v != null) pyS(sp, F, c, { o:id === "gen" ? seg(e, .05, .3) : 1 }); if(id === "fac" || id === "w2" && v != null) zsS(sp, F, z, up, { o:id === "fac" ? seg(e, .05, .3) : 1 }); if(id === "ver") vtS(sp, F, vh, kR, up, { o:seg(e, .05, .3) }); if(id === "w3" && v != null) vtS(sp, F, hR, kR, up);
    if(id === "why"){ cupLab(sp, "la", F, p, gpT(p), COL.start, { pri:6 }); if(n === 2) cupLab(sp, "lb", F, V, gpT(V), CA, { pri:7, side:-1 }); } return sp;
  }

  /* ---------------- tab 4 ---------------- */
  function markS(sp, F, key, p, ok){ if(!p) return; const P = F.P(p), u = G.u; sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:u * .66, c:ok == null ? COL.unk : ok ? CG : COL.red, sw:3.2, z:4, o:1 }); if(ok != null) sp.push(txS(key + "t", P[0] + u * 1.2, P[1] - u * .55, ok ? "✓" : "✗", { cls:"ui", fs:u * 1.1, c:ok ? CG : COL.red, pri:3, z:4, alts:[{ x:P[0] - u * 1.2, y:P[1] - u * .55 }, { x:P[0] + u * 1.2, y:P[1] + u * 1.3 }, { x:P[0] - u * 1.2, y:P[1] + u * 1.3 }] })); }
  function sceneSketch(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { p, z, hR, kR, c, up } = R, tw = mulR(toR(2), hR), past = i => IDX[i] != null && k > IDX[i], here = i => isS(k, i); planeS(sp, F); if(id === "card") return sp;
    if(id === "live"){ const l = needLive(), pp = liveP(l), ok = eqPar(pp, l.goal.p); cupS(sp, "cup", F, pp, ok ? CG : CT, { sw:lw() * (ok ? 1.3 : 1) }); axisS(sp, "ax", F, rat(l.h, 1), { o:.7, lab:false }); const P = F.P([l.h, l.k]), Q = F.P([l.h + 1, l.k + l.a]), h = ptRT([toR(l.h), toR(l.k)]), C = roundP(P, txW(h, u), u, HR(), [-.6, l.a > 0 ? 1 : -1]); sp.push(hdlS("hV", P, ok ? CG : CA, HR()), hdlS("hP", Q, ok ? CG : CB, HR()), txS("hVt", C[0].x, C[0].y, h, { fs:u, c:ok ? CG : CA, pri:9, alts:C.slice(1), z:4 })); return sp; }
    const T = { yi:[[0, c.v]], vx:[[hR.v, kR.v]], mir:[[tw.v, c.v]], zi:z.v.map(a => [a, 0]) }, clicks = i => { const g = S.votes[i]; return g == null ? [] : Array.isArray(g[0]) ? g : [g]; };
    /* a click stays on the board for one more step, marked */
    Object.keys(T).forEach(i => { if(here(i)) clicks(i).forEach((g, j) => markS(sp, F, "g" + i + j, g)); else if(past(i) && k === IDX[i] + 1) clicks(i).forEach((g, j) => markS(sp, F, "g" + i + j, g, T[i].some(t => near(g, t)))); });
    if(past("yi")) pyS(sp, F, c, { h:ptRT([toR(0), c]) }); if(past("vx")){ vtS(sp, F, hR, kR, up); axisS(sp, "ax", F, hR, { o:.8 }); } if(past("mir")) ptS(sp, "M", F, [tw.v, c.v], { h:ptRT([tw, c]), c:CS, r:rD(), off:[Math.sign(tw.v) || 1, -.4], pri:7 }); if(past("zi")) zsS(sp, F, z, up);
    if(here("cnt")){ const t = rv(k, "cnt"), w0 = .6 / Math.sqrt(Math.abs(p.a.v)); armsS(sp, F, p, lerp(w0, reach(R), t), v == null ? seg(e, .3, .9) : 1); if(z.n && t > .8) zsS(sp, F, z, up, { o:seg(t, .8, 1) }); } if(past("cnt") && z.n) zsS(sp, F, z, up);
    if(id === "draw" || id === "chk"){ cupS(sp, "cup", F, p, CT, { t:id === "draw" ? seg(e, .1, .95) : 1 }); if(id === "chk"){ const { ay } = axAt(F), a = [F.X(R.ch[0]), ay], b = F.P(R.ch); sp.push(plS("cu", [a, lerp2(a, b, seg(e, .1, .5))], CG, { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] })); ptS(sp, "C", F, R.ch, { h:PT(R.ch).replace(/\(([^,]+), ([^)]+)\)/, () => ptRT([toR(R.ch[0]), toR(R.ch[1])])), c:CG, r:rD(), off:[R.ch[0] > hR.v ? 1 : -1, -.3], o:seg(e, .5, .8), pri:8 }); cupLab(sp, "lab", F, p, gpT(p), CT, { pri:4 }); } } return sp;
  }
  function sceneCount(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), v = S.votes[id], { p, z, hR, kR, up } = R; planeS(sp, F); if(id === "card") return sp;
    if(id === "live"){ const l = needLive(), pp = mulV(p.a, hR, toR(l.k)), z2 = zerP(pp); axisS(sp, "ax", F, hR, { o:.7 }); cupS(sp, "cup", F, pp, CT, {}); if(z2.n) zsS(sp, F, z2, up); const P = F.P([hR.v, l.k]); sp.push(hdlS("hK", P, CA, HR())); return sp; }
    if(id === "open"){ if(v != null){ const w = u * 2.4, x = F.x + u * 3.4, y = F.y + u * 3, s = up ? 1 : -1, P = []; for(let i = 0; i <= 24; i++){ const t = i / 12 - 1; P.push([x + t * w * .75, y + s * (.5 - t * t) * w * .9]); } const bx = w * 1.15; sp.push(rawS("ibx", `<rect x="${f1(x - bx)}" y="${f1(y - w * .66)}" width="${f1(bx * 2)}" height="${f1(w * 1.32)}" rx="${f1(u * .5)}" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>`, { z:2 })); sp.push(plS("ic", P, CT, { sw:lw() * 1.2, z:3, soft:true })); } return sp; }
    if(id === "vk"){ const t = rv(k, "vk"); if(t > 0){ axisS(sp, "ax", F, hR, { t, from:0 }); vtS(sp, F, hR, kR, up, { o:seg(t, .5, 1) }); } return sp; } axisS(sp, "ax", F, hR, { o:.8 }); vtS(sp, F, hR, kR, up);
    if(id === "n"){ const t = rv(k, "n"); if(t < 1) armsS(sp, F, p, lerp(.6 / Math.sqrt(Math.abs(p.a.v)), 8, t * t), v == null ? seg(e, .3, .9) : 1); else cupS(sp, "cup", F, p, CT, {}); if(z.n && t > .8) zsS(sp, F, z, up, { o:seg(t, .8, 1) }); return sp; }
    cupS(sp, "cup", F, p, CT, {}); if(z.n) zsS(sp, F, z, up); cupLab(sp, "lab", F, p, gpT(p), CT, { pri:4 }); return sp;
  }

  /* ---------------- tab 5 ---------------- */
  function winUse(k){
    const R = S.R, s = R.s, one = p => { const z = zerP(p), [h, y] = vtP(p).map(r => r.v), c = p.c.v; return { x0:Math.min(0, z.n ? z.v[0] : 0), x1:z.n ? z.v[z.v.length - 1] : 2 * h, y0:Math.min(0, y, c), y1:Math.max(0, y, c) }; };
    let W = one(R.p); if(idAt(k) === "live"){ if(R.bigW) W = R.bigW; else { dialsU(R).forEach(p => { W = uni(W, one(p)); }); R.bigW = W; } } const w = W.x1 - W.x0, h = W.y1 - W.y0; return { x0:W.x0 < -1e-9 ? W.x0 - w * .06 : 0, x1:W.x1 + w * .08, y0:W.y0 < -1e-9 ? W.y0 - h * .13 : 0, y1:W.y1 + h * .17 };
  }
  /* every rule the two dials can make */
  function dialsU(R){ const D = R.s.dial, L = []; for(let i = -2; i <= 2; i++) for(let j = -2; j <= 2; j++){ const p = PQ(R.p.a, r6(R.p.b.v + i * D.b), r6(R.p.c.v + j * D.c)); if(okU(R, p)) L.push(p); } return L; }
  const okU = (R, p) => { const s = R.s, z = zerP(p); if(z.n !== 2 || z.v[1] <= 0) return false; if((s.id === "throw" || s.id === "spout" || s.id === "arch") && (p.c.v < 0 || p.b.v < 0)) return false; if((s.id === "shirts" || s.id === "dive") && z.v[0] < 0) return false; return true; };
  function sceneUse(k){
    const R = S.R, { s, z, hR, kR, h, c, ov } = R, id = idAt(k), sp = [], u = G.u, e = G.e, v = S.votes[id], F = plotNow(k, winUse, s.y.$), live = id === "live", l = live ? needLive() : null, p = live ? PQ(R.p.a, l.b, l.c) : R.p, up = R.up, past = i => IDX[i] != null && k > IDX[i], Yt = y => s.y.$ ? money(y) : `${vs(y)} ${s.y.s}`, Xt = x => s.x.$ ? money(x) : `${vs(x)} ${s.x.s}`;
    axisN(sp, F, { xt:`${s.x.n}, ${s.x.l}${s.x.$ ? " ($)" : ` (${s.x.u})`}`, yt:unitT(s.y), ytx:F.x0 < 0 ? F.x : Math.max(4, F.x - u * 1.9), yf:s.y.$ ? money : null, xf:s.x.$ ? money : null, y0off:F.x0 < 0 });
    if(F.y0 < 0 && (s.id === "dive")) sp.push(rawS("sea", `<rect x="${f1(F.x)}" y="${f1(F.Y(0))}" width="${f1(F.w)}" height="${f1(F.B - F.Y(0))}" fill="#38bdf8" opacity=".14"/>`, { z:0 }));
    const cup = t => { const zz = zerP(p), a = Math.max(0, F.x0), b = s.y.$ ? F.x1 : s.id === "dive" ? Math.min(F.x1, zz.v[1] + (zz.v[1] - zz.v[0]) * .12) : zz.n ? zz.v[1] : F.x1; cupS(sp, "cup", F, p, CT, { t, a, b, from:h }); if(zz.n && zz.v[0] < -1e-9) cupS(sp, "cupb", F, p, COL.soft, { t, a:zz.v[0], b:0, from:h, dash:"6 6", sw:lw() * .7, keepOff:false }); };
    if(live){ G.UF = F; G.us = s.id === "shirts" ? .5 : .1; const gap = Math.max(0, HR() * 1.25 - rD()); /* room for the handle when it is on one of them */ const zz = zerP(p), [hh, kk] = vtP(p).map(r => r.v), x = clamp(l.x, 0, zz.v[1]), y = numP(p, x); cup(1); if(l.c) ptS(sp, "Y", F, [0, l.c], { c:CS, r:rD(), gap, h:Yt(l.c), off:[1, up ? -1 : l.c < 0 ? 1 : -.2], pri:6 }); zz.v.forEach((a, i) => { if(a > 1e-9) ptS(sp, "z" + i, F, [a, 0], { c:CB, r:rD(), gap, h:Xt(Math.round(a * 100) / 100), off:[(i ? 1 : -1) * (up ? -1 : 1), -1], pri:6 }); }); ptS(sp, "V", F, [hh, kk], { c:CA, r:rD(), gap, h:Yt(Math.round(kk * 100) / 100), off:[0, up ? 1 : -1], pri:6 }); sp.push(hdlS("hX", F.P([x, y]), CT, HR())); return sp; }
    if(id === "card") { cup(1); return sp; } if(id === "read") return sp;
    if(past("yi")) ptS(sp, "Y", F, [0, c], { h:Yt(c), c:CS, r:rD(), off:[1, up ? -1 : c < 0 ? 1 : -.2], pri:8 }); if(id === "yi"){ const t = rv(k, "yi"); if(t > 0) ptS(sp, "Y", F, [0, c], { h:Yt(c), c:CS, r:rD(), off:[1, up ? -1 : c < 0 ? 1 : -.2], pri:8, o:t }); return sp; }
    const zz = t => z.v.forEach((a, i) => { const no = a < -1e-9; ptS(sp, "z" + i, F, [a, 0], { h:no ? `${vs(a)} ✗` : a < 1e-9 ? null : Xt(a), c:no ? COL.soft : CB, r:rD(), off:[i ? 1 : -1, -1], pri:8, o:t }); }); if(id === "xi"){ const t = rv(k, "xi"); if(t > 0) zz(t); return sp; } zz(1);
    const mid = t => { halfS(sp, "hf", F, z.v[0], z.v[1], 0, { t:seg(t, 0, .6), h:vs(r6((z.v[1] - z.v[0]) / 2)), up:up, dy:up ? 0 : 0 }); axisS(sp, "ax", F, h, { t:ease(seg(t, .4, 1)), from:0, x:s.x.l }); };
    if(id === "vxx"){ const t = rv(k, "vxx"); if(t > 0) mid(t); return sp; } mid(1); const V = o => ptS(sp, "V", F, [h, kR.v], Object.assign({ h:`(${vs(h)}, ${vs(kR.v)})`, c:CA, r:u5(), off:[.3, up ? 1 : -1], pri:9 }, o || {}));
    if(id === "vxy"){ const t = rv(k, "vxy"); if(t > 0){ V({ o:seg(t, 0, .3) }); cup(seg(t, .25, 1)); } return sp; } cup(1); V();
    if(id === "over"){ const t = rv(k, "over"), Y = F.Y(ov.y); sp.push(lnS("lev", [F.x, Y], [F.R, Y], CG, { sw:2.2, dash:"6 5", z:1, o:id === "over" ? .8 : 0 }), txS("levt", F.R - u * 1.6, Y - u * .45, Yt(ov.y), { fs:u * .95, c:CG, pri:7, alts:[{ x:F.R - u * 1.6, y:Y + u * 1.1 }, { x:F.x + u * 2.2, y:Y - u * .45 }] })); ptS(sp, "o1", F, [ov.x1, ov.y], { h:Xt(ov.x1), c:CG, r:rD(), off:[-1, -.6], pri:7 }); if(t > 0){ { const hw = vs(r6((ov.x2 - ov.x1) / 2)); halfS(sp, "ho", F, ov.x1, ov.x2, ov.y, { t:seg(t, 0, .7), h:(F.X(ov.x2) - F.X(ov.x1)) / 2 > txW(hw, u) + u * 1.5 ? hw : null, c:CG, up:false }); } ptS(sp, "o2", F, [ov.x2, ov.y], { h:Xt(ov.x2), c:CG, r:rD(), off:[1, -.6], pri:7, o:seg(t, .6, 1) }); cupS(sp, "cupo", F, p, CG, { a:ov.x1, b:lerp(ov.x1, ov.x2, t), sw:lw() * 1.5, z:3 }); } } return sp;
  }

  /* ---------------- the scene of a step ---------------- */
  function sceneRaw(k){
    const K = S.q.kind; G.hits = []; return (isUse(K) ? sceneUse : { story:sceneStory, prod:sceneProd, twin:sceneTwin, mid:sceneMid, form:sceneForm, back:sceneForm, ways:sceneWays, read:sceneRead, forms:sceneForms, sketch:sceneSketch, count:sceneCount }[K])(k);
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const T_ = (n, slug, w) => [n, TL("stage-5/algebra/" + slug), w], T_GS = T_("Growing Steps", "growing-steps", "why it curves"), T_ZP = T_("Zero Product", "zero-product", "solving with brackets"), T_CS = T_("Complete the Square", "complete-the-square", "with tiles"), T_FA = T_("Factorising", "factorising", "putting it into brackets"), T_MG = T_("Move the Graph", "move-the-graph", "h and k as moves"), T_WM = T_("Where the Two Sides Meet", "where-the-two-sides-meet", "the discriminant"), T_SG = T_("Same Graph, Different Story", "same-graph-different-story", "more areas and paths");
  const AL = [-2, -1, -.5, .5, 1, 2], stepA = (v, d) => { const i = AL.indexOf(v); return i < 0 ? (d > 0 ? AL.find(z => z > v) : AL.slice().reverse().find(z => z < v)) || v : AL[clamp(i + d, 0, AL.length - 1)]; };
  const liveP = l => mulV(toR(l.a), toR(l.h), toR(l.k)), liveF = l => FT(1, [l.ma, r6(-l.ma * l.p) || 0], [l.mb, r6(-l.mb * l.q) || 0]);
  const goalOk = s => isInt(s.a) && s.a !== 4 && s.hi && isInt(s.k) && Math.abs(s.h) <= 5 && Math.abs(s.k) <= 7 && Math.abs(s.k + s.a) <= 8;
  function newGoal(l, not){ const L = pool().filter(s => goalOk(s) && LVF.sketch[l] && (l === "a" ? s.a === 1 && s.whole : l === "b" ? Math.abs(s.a) === 1 && s.whole : l === "c" ? s.whole : true) && s.h && s.c), M = L.filter(s => s.q !== not), s = pick(M.length ? M : L); return { p:PQ(...s.q), src:s.q, fm:pick(s.nice && s.n ? ["fac", "gen", "ver"] : ["gen", "ver"]) }; }
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R, K = q.kind;
    if(isUse(K)) return S.live = { x:0, b:R.p.b.v, c:R.p.c.v }; if(K === "story") return S.live = { x:R.x0, xs:[R.x0], v:R.v }; if(K === "prod") return S.live = { p:R.zr[0].v, q:R.zr[1].v, ma:R.f.f[0][0], mb:R.f.f[1][0] };
    if(K === "twin") return S.live = { y:R.y }; if(K === "mid") return S.live = { p:R.z.v[0], q:R.z.v[1], k:R.p.a.v }; if(K === "form" || K === "back") return S.live = { a:R.p.a.v, b:R.p.b.v, c:R.p.c.v, was:"" };
    if(K === "sketch"){ const s = pool().find(z => String(z.q) === String(q.p)), g = s && goalOk(s) ? { p:R.p, src:s.q, fm:q.fm === "fac" && !R.f ? "gen" : q.fm } : newGoal(q.lvl || LVL()); return S.live = { h:0, k:0, a:1, goal:g, done:0 }; }
    if(K === "count") return S.live = { k:R.k }; return S.live = { h:R.h, k:R.k, a:R.p.a.v, hide:{} };
  }
  const gN = v => String(+(+v).toPrecision(8)), gQ = (p, x, y) => { const T = [[p.a.v, `${x}^2`], [p.b.v, x], [p.c.v, ""]]; let h = ""; T.forEach(([v, t]) => { if(!v) return; const a = Math.abs(v), n = t && a === 1 ? "" : gN(a); h += (h ? (v < 0 ? " - " : " + ") : v < 0 ? "-" : "") + n + t; }); return `${y || "y"} = ${h || 0}`; };
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, R = S.R, l = needLive(), K = q.kind, E = (t, c) => ["e", t, c || 0, 0, {}]; let rows = [], w = { a:10, b:10 }; const fit = (x0, x1, y0, y1) => ({ x:(x0 + x1) / 2, y:(y0 + y1) / 2, a:(x1 - x0) * .62, b:(y1 - y0) * .62, q:0 });
    if(K === "story"){ const n = nowS(); rows = [E(gQ(n.p, "x"))]; w = fit(n.z[0], n.z[1], 0, n.M); } else if(isUse(K)){ const p = PQ(R.p.a, l.b, l.c), z = zerP(p), k = vtP(p)[1].v; rows = [E(gQ(p, "x"))]; w = fit(Math.min(0, z.v[0]), z.v[1], Math.min(0, k, l.c), Math.max(k, l.c, 0)); }
    else if(K === "twin"){ rows = [E(gQ(R.p, "x")), E(`y = ${gN(l.y)}`, 1)]; w = fit(0, R.X, 0, Math.max(R.top, R.y0)); } else if(K === "prod"){ const f = liveF(l); rows = f.f.map(([m, n], i) => E(`y = ${m === 1 ? "" : m === -1 ? "-" : m}x${n ? ` ${n < 0 ? "-" : "+"} ${gN(Math.abs(n))}` : ""}`, i + 1)).concat([E(gQ(mulF(f), "x"))]); }
    else if(K === "mid") rows = [E(gQ(mulF(FT(l.k, [1, -l.p], [1, -l.q])), "x"))]; else if(K === "form" || K === "back") rows = [E(gQ(PQ(l.a, l.b, l.c), "x")), E(gQ(R.p, "x"), 1)]; else if(K === "sketch") rows = [E(gQ(l.goal.p, "x"))]; else if(K === "count") rows = [E(gQ(mulV(R.p.a, R.hR, toR(l.k)), "x"))]; else rows = [E(gQ(liveP(l), "x"))];
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- the cards ---------------- */
  function prodLine(R, x){ const { s, A, B } = R; return `${PU(s.A.$ ? money(A(x)) : vs(A(x)))} × ${O(s.B.$ ? money(B(x)) : vs(B(x)))} = <b class="cT">${s.P.$ ? money(r6(A(x) * B(x))) : vs(r6(A(x) * B(x)))}</b>`; }
  function tryCard(){
    const l = needLive(), R = S.R, x = l.x, n = l.xs.length; return `<div class="vHead">${xE(x)}</div><div class="bigN sm">${prodLine(R, x)}</div>${vsay(n < 4 ? `${n} ${n === 1 ? "dot" : "dots"} so far. Try both ends, and the middle.` : `${n} dots. What does the corner slide along? What do the dots do?`, "ask")}<div class="ovBtns">${chip("run", 1, "Slide it along", " go")}</div>`;
  }
  function storyCard(){
    const l = needLive(), R = nowS(), { s, z, m, M } = R, D = s.dial, n = D.i == null ? l.v : l.v[D.i], x = clamp(l.x, z[0], z[1]), top = Math.abs(x - m) < .26;
    return `<div class="vHead">${fpH(R.f)}</div><div class="bigN sm">${prodLine(R, x)}</div>${vsay(top ? topSay(s, l.v, m, M) : `Zeros at ${nT2(z[0])} and ${nT2(z[1])}. The turn is halfway, at ${nT2(m)}.`, top ? "good" : "")}${stepr("dial", D.w, vs(n), dialTo(l, -1) == null, dialTo(l, 1) == null)}<div class="ovBtns">${chip("top", 1, "Go to the most", " go")}${chip("run", 1, "Slide it along")}${gBtn}</div>${met(T_SG)}`;
  }
  /* a rounded number says so */
  const abt = (v, d, f) => (Math.abs(+v.toFixed(d) - v) > 1e-9 ? "about " : "") + f(+v.toFixed(d)), nT2 = v => abt(v, 2, z => vs(z, 2));
  /* the next number the dial can go to: one that puts the turn on a whole number or a half */
  function dialTo(l, d){ const s = S.R.s, D = s.dial, now = D.i == null ? l.v : l.v[D.i]; for(let n = now + d * D.step; n >= D.lo && n <= D.hi; n += d * D.step){ const z = zerF(s.f(dialV(s, l.v, n))).map(r => r.v); if(Math.abs(z[0] + z[1] - Math.round(z[0] + z[1])) < 1e-9) return n; } return null; }
  const topSay = (s, v, m, M) => isInt(m * 2) ? s.best(v, m, M) : `The turn is at ${nT2(m)}, halfway between the zeros. It is ${s.P.$ ? abt(M, 2, money) : `${nT2(M)} ${s.P.u}`} there.`;
  function prodCard(){
    const l = needLive(), f = liveF(l), p = mulF(f), z = zerP(p), up = p.a.n > 0, [h, k] = vtP(p);
    return `<div class="bigN sm">${fpH(f, { col:true })}</div><div class="lines"><div>${gpH(p)}</div></div>${vsay(z.n === 1 ? `Both lines are 0 at the same place, so the parabola only <b>touches</b> the <span class="nw">x-axis</span>.` : `Halfway between ${ratT(z.r[0])} and ${ratT(z.r[1])} is ${ratT(h)}. It turns at ${ptR([h, k])}.`, z.n === 1 ? "good" : "")}${vsay(up ? "Both lines slope the same way, so it opens up." : "One line goes up and the other goes down, so it opens down.")}<div class="ovBtns">${chip("over", 1, "Turn the orange line over")}${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(T_ZP)}`;
  }
  function twinCard(){
    const l = needLive(), R = S.R, { s, h } = R, dd = r6(Math.sqrt(Math.max(0, (l.y - R.k) / R.p.a.v))), a = r6(h - dd), b = r6(h + dd);
    return `<div class="tryL" style="margin-top:0">${cap(s.y.n)}: ${vs(l.y)} ${s.y.s}</div><div class="bigN sm">${eq(`${FR(`${vs(a)} + ${vs(b)}`, 2)} = ${PU(vs(h))}`)}</div>${dd < .01 ? vsay(`The two points have come together. That is the ${s.top === "highest" ? "top" : "bottom"}: the vertex.`, "good") : vsay(`At ${vs(a)} and at ${vs(b)}: each is ${vs(dd)} from the axis.`)}<div class="ovBtns">${gBtn}</div>${met(T_GS)}`;
  }
  const okPt = q => q.every(r => r.d <= 8), vtAb = q => okPt(q) ? ptR(q) : `about <span class="nw">(${abt(q[0].v, 2, z => vs(z, 2)).replace("about ", "")},\u00a0${vs(+q[1].v.toFixed(2), 2)})</span>`;
  function midCard(){
    const l = needLive(), f = FT(l.k, [1, -l.p || 0], [1, -l.q || 0]), p = mulF(f), h = hxP(p), kr = toR(l.k);
    return `<div class="bigN sm">${fpH(f)}</div><div class="lines"><div>axis ${PU(xE(h))}</div><div>vertex ${vtAb(vtP(p))}</div></div>${vsay(l.p === l.q ? `The two <span class="nw">x-intercepts</span> have come together, on the axis.` : `Move one <span class="nw">x-intercept</span> 2 across and the axis moves 1.`, l.p === l.q ? "good" : "")}${stepr("mk", "number in front", ratT(kr), l.k <= AL[0], l.k >= AL[AL.length - 1])}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(T_ZP)}`;
  }
  const cMx = () => Math.max(8, Math.ceil(Math.abs(S.R.p.c.v)));
  function abcCard(){
    const l = needLive(), p = PQ(l.a, l.b, l.c), h = hxP(p), bk = S.q.kind === "back", w = l.was;
    return `<div class="bigN sm">${gpH(p, { col:true })}</div><div class="lines"><div>${eq(`${x_} = ${FR(MINUS + neg(l.b), `2 × ${neg1(p.a)}`)} = ${PU(ratT(h))}`)}</div></div>${vsay(w === "c" ? `Only up or down. The axis stays where it is.` : w === "b" ? `The axis moves, but ${ptR([toR(0), p.c])} doesn’t: ${b_} is multiplied by 0 there.` : w === "a" ? (l.b ? `${a_} is in the rule, so the axis moves. ${ptR([toR(0), p.c])} doesn’t.` : `With ${eq(`${b_} = 0`)} the axis is always ${xE(0)}.`) : bk ? `Try ${b_} first.` : `The grey one is the parabola in the question.`, w === "c" ? "good" : "ask")}${stepr("pa", a_, ratT(p.a), l.a <= AL[0], l.a >= AL[AL.length - 1])}${stepr("pb", b_, vs(l.b), l.b <= -12, l.b >= 12)}${stepr("pc", c_, vs(l.c), l.c <= -cMx(), l.c >= cMx())}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>`;
  }
  function formsCard(){
    const l = needLive(), p = liveP(l), h = l.hide || (l.hide = {}), z = zerP(p), f = facP(p), row = (k, t, e) => `<button type="button" class="fm3${h[k] ? " off" : ""}" data-act="hf" data-v="${k}" aria-pressed="${!h[k]}" style="--c:${FCP[k]}" title="${h[k] ? "Show it" : "Hide it"}"><i></i><span><small>${t}${h[k] ? ": click to show" : ""}</small>${e}</span></button>`;
    return `<div class="forms">${row("ver", "completed square: the vertex", vpH(p))}${row("gen", "expanded: the y-intercept", gpH(p))}${row("fac", "factorised: the x-intercepts", f ? fpH(f) : z.n ? `<span class="eqn">${x_} = ${surdH(z.sd)}</span>` : `<span class="eqn">none: it never gets to 0</span>`)}</div>${stepr("va", a_, ratT(p.a), l.a <= AL[0], l.a >= AL[AL.length - 1])}<div class="ovBtns">${chip("hall", 1, Object.values(h).some(Boolean) ? "Show all three" : "Hide two of them")}${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(S.q.kind === "read" ? T_MG : S.q.kind === "ways" ? T_CS : T_FA)}`;
  }
  function clickCard(id, n){ const g = S.votes[id], L = g == null ? [] : Array.isArray(g[0]) ? g : [g], E = eqForm(S.q, S.R); return `<div class="vHead">${E}</div>${vsay(L.length ? `Your ${L.length > 1 ? "points" : "point"}: ${L.map(p => `<b class="cUnk">${PH(p[0], p[1])}</b>`).join(" and ")}` : n > 1 ? "Click both points on the plane." : "Click the point on the plane.", "ask")}${n > 1 && L.length === 1 ? vsay("One more to find.", "ask") : ""}`; }
  function goalCard(){
    const l = needLive(), p = liveP(l), g = l.goal, ok = eqPar(p, g.p), [h, k] = vtP(g.p).map(r => r.v), vOk = l.h === h && l.k === k, aOk = l.a === g.p.a.v;
    return `<div class="tryL" style="margin-top:0">Make this parabola</div><div class="bigN sm">${eqForm({ fm:g.fm }, { p:g.p, f:facP(g.p) })}</div>${vsay(ok ? "That’s it ✓" : vOk ? `The vertex is right ✓ Now the shape: 1 across from the vertex, how far ${g.p.a.n > 0 ? "up" : "down"}?` : aOk && l.done + l.k + l.h ? "The shape is right. Is the vertex in the right place?" : "Start with the vertex. Halfway between which two points?", ok ? "good" : vOk ? "" : "ask")}<div class="ovBtns">${chip("goal", 1, "Another one", ok ? " go" : "")}${ok ? gBtn : ""}</div>${l.done ? `<div class="met">${l.done} made</div>` : ""}`;
  }
  function countCard(){
    const l = needLive(), R = S.R, p = mulV(R.p.a, R.hR, toR(l.k)), z = zerP(p), D = discP(p);
    return `<div class="bigN sm">${vpH(p)}</div><div class="lines"><div>${gpH(p)}</div><div>${eq(`${b_}<sup>2</sup> ${MINUS} 4${a_}${c_} = ${ratT(D)}`)}</div></div>${vsay(z.n === 2 ? "Two x-intercepts" : z.n === 1 ? "One x-intercept: the vertex is on the axis" : "No x-intercepts", z.n === 1 ? "good" : "")}<div class="ovBtns">${chip("touch", 1, "Make it touch")}${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(T_WM)}`;
  }
  function useCard(){
    const l = needLive(), R = S.R, s = R.s, D = s.dial, p = PQ(R.p.a, l.b, l.c), z = zerP(p), [h, k] = vtP(p).map(r => r.v), x = clamp(l.x, 0, z.v[1]), y = numP(p, x), L = { x:s.x.l, y:s.y.l }, Y = v => s.y.$ ? money(Math.round(v)) : `${vs(v, 1)} ${s.y.s}`, X = v => s.x.$ ? money(Math.round(v * 100) / 100) : `${vs(v, 2)} ${s.x.s}`, can = (b, c) => okU(R, PQ(R.p.a, b, c)) && Math.abs(b - R.p.b.v) <= 2 * D.b + 1e-9 && Math.abs(c - R.p.c.v) <= 2 * D.c + 1e-9;
    return `<div class="bigN sm">${gpH(p, L)}</div>${tiles([tile(s.x.n, X(x)), tile(s.y.n, Y(y), "cT")])}${vsay(`Starts at ${Y(l.c)}. ${cap(s.top)}: ${abt(k, s.y.$ ? 0 : 1, Y)} at ${abt(h, 2, X)}.<br>Zero at ${z.v.filter(v => v > -1e-9).map(v => abt(Math.abs(v) < 1e-9 ? 0 : v, 2, X)).join(" and ")}.`)}<div class="tryL">Change the rule</div>${stepr("ub", eq(LV("b")), vs(l.b), !can(r6(l.b - D.b), l.c), !can(r6(l.b + D.b), l.c))}${stepr("uc", eq(LV("c")), vs(l.c), !can(l.b, r6(l.c - D.c)), !can(l.b, r6(l.c + D.c)))}<div class="ovBtns">${chip("run", 1, s.x.n === "time" ? "Play it" : "Move it along", " go")}${chip("back0", 1, "Back to the question")}${gBtn}</div><div class="met">Made-up numbers.${/^(throw|spout|dive)$/.test(R.kind || S.q.kind) ? " The wind and the air are left out." : ""}</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B;
  /* clicks land on whole numbers, or on halves when something in this question is on a half */
  const gridS = R => [R.h, R.k, R.c.v].concat(R.z.r ? R.z.v : []).every(isInt) ? 1 : .5;
  function snapG(F, p, g){ g = g || 1; const z = snapP(F, p, g); return [clamp(z[0], Math.ceil((F.x0 + .3) / g) * g, Math.floor((F.x1 - .3) / g) * g), clamp(z[1], Math.ceil((F.y0 + .3) / g) * g, Math.floor((F.y1 - .3) / g) * g)].map(v => v === 0 ? 0 : v); }
  function handDown(p){
    if(spotOn()){
      const F = planeAt(S.step), id = ST[S.step].spot; if(!inBox(F, p)) return false;
      if(id === "zi" && S.R.z.n > 1){ const z = snapG(F, p, gridS(S.R)), g = S.votes.zi || [], i = g.findIndex(w => eqP(w, z)); S.votes.zi = i >= 0 ? g.filter((w, j) => j !== i) : g.length > 1 ? [g[1], z] : g.concat([z]); if(!S.votes.zi.length) delete S.votes.zi; REST.clear(); hintKey = ""; S.drag = { k:"none" }; return true; }
      S.drag = { k:"spot", id }; handMove(p); return true;
    }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const D = S.drag, k = D && D.k, q = S.q, R = S.R; if(!k || k === "none") return;
    if(k === "spot"){ S.votes[D.id] = snapG(planeAt(S.step), p, gridS(R)); REST.clear(); hintKey = ""; return; }
    const l = needLive(), K = q.kind;
    if(k === "hC"){ const N = nowS(), RF = roomS(S.step).A, [m, n] = N.f.f[0], [m2, n2] = N.f.f[1], ax = (RF.ix(p[0]) - n) / m, bx = (RF.iy(p[1]) - n2) / m2, wx = Math.abs(m * RF.sx), wy = Math.abs(m2 * RF.sy), x = (ax * wx * wx + bx * wy * wy) / (wx * wx + wy * wy); setX(clamp(Math.round(x), Math.ceil(N.z[0]), Math.floor(N.z[1] + 1e-9))); return; }
    if(k === "hX"){ const F = G.UF; l.x = clamp(Math.round(F.ix(p[0]) / G.us) * G.us, 0, zerP(PQ(R.p.a, l.b, l.c)).v[1]); return; }
    if(k === "hY"){ const F = G.UF, a = R.p.a.v, mx = R.h, dd = clamp(Math.round(Math.sqrt(Math.max(0, (F.iy(p[1]) - R.k) / a)) * 2) / 2, 0, mx); l.y = r6(R.k + a * dd * dd); return; }
    const F = planeAt(S.step), g = snapG(F, p, 1);
    if(K === "prod"){ const m = Math.abs(k === "hA" ? l.ma : l.mb) === 2 ? .5 : 1, x = clamp(snapP(F, p, m)[0], -6, 6) || 0; if(k === "hA") l.p = x; else l.q = x; return; }
    if(K === "mid"){ const x = clamp(g[0], -7, 7); if(k === "hA") l.p = x; else l.q = x; return; }
    if(k === "hK"){ l.k = clamp(snapP(F, p, isInt(R.k) ? 1 : .25)[1], -8, 8) || 0; if(!isInt(R.k)){ const z = R.k - Math.round(R.k); l.k = r6(clamp(Math.round(snapP(F, p, 1)[1] - z) + z, -8, 8)); } return; }
    if(k === "hP"){ const a = clamp(Math.round(F.iy(p[1]) - l.k), -3, 3); if(a) l.a = a; return; }
    if(k === "hV"){ l.h = clamp(g[0], -6, 6); l.k = clamp(g[1], -8, 8); }
  }
  function setX(x){ const l = needLive(); l.x = x === 0 ? 0 : x; if(curId() === "try" && !l.xs.includes(l.x)){ l.xs = l.xs.concat([l.x]); S.votes.tried = l.xs; REST.clear(); } }
  function handUp(){ const l = S.live, q = S.q; if(!l) return; if(q.kind === "sketch" && l.goal && eqPar(liveP(l), l.goal.p) && !l.hit){ l.hit = true; l.done++; } }
  function handOver(p){ if(spotOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; return hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const l = needLive(), q = S.q, R = S.R, K = q.kind;
    if(act === "grapher"){ toGrapher(); return; }
    if(act === "run"){
      if(K === "story"){ const N = nowS(), a = Math.ceil(N.z[0]), b = Math.floor(N.z[1] + 1e-9), go = () => { S.run = { sl:true, x:a, a, b, wait:0 }; setX(a); wake(); }; go(); return; }
      const e = zerP(PQ(R.p.a, l.b, l.c)).v[1]; l.x = 0; goLive({ x:e }, 4600); return;
    }
    if(act === "top"){ goLive({ x:nowS().m }, 1100); return; } if(act === "back0") S.live = null;
    else if(act === "dial"){ const n = dialTo(l, +v); if(n == null) return; l.v = dialV(R.s, l.v, n); const N = nowS(); l.x = clamp(l.x, N.z[0], N.z[1]); }
    else if(act === "over"){ l.mb = -l.mb; } else if(act === "mk") l.k = stepA(l.k, +v); else if(act === "va") l.a = stepA(l.a, +v);
    else if(act === "pa"){ l.a = stepA(l.a, +v); l.was = "a"; } else if(act === "pb"){ l.b = clamp(l.b + +v, -12, 12); l.was = "b"; } else if(act === "pc"){ l.c = clamp(l.c + +v, -cMx(), cMx()); l.was = "c"; }
    else if(act === "hf") l.hide[v] = !l.hide[v]; else if(act === "hall"){ const any = Object.values(l.hide).some(Boolean); l.hide = {}; if(!any){ const keep = pick(["gen", "fac", "ver"]); ["gen", "fac", "ver"].forEach(f => { if(f !== keep) l.hide[f] = true; }); } }
    else if(act === "goal"){ l.goal = newGoal(q.lvl || LVL(), l.goal.src); for(let i = 0; i < 20 && eqPar(liveP(l), l.goal.p); i++) l.goal = newGoal(q.lvl || LVL(), l.goal.src); l.hit = false; } else if(act === "touch"){ goLive({ k:0 }, 700); return; }
    else if(act === "ub") l.b = r6(l.b + R.s.dial.b * +v); else if(act === "uc") l.c = r6(l.c + R.s.dial.c * +v);
    draw();
  }
  function dynText(){ return null; }
  /* ↑ and ↓ change the number that matters most */
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const K = S.q.kind, l = needLive();
    if(K === "story"){ const N = nowS(); setX(clamp(Math.round(l.x) + d, Math.ceil(N.z[0]), Math.floor(N.z[1] + 1e-9))); draw(); return true; } if(K === "count"){ l.k = clamp(l.k + d, -8, 8); draw(); return true; } if(isUse(K)){ l.x = clamp(r6(l.x + d * G.us), 0, zerP(PQ(S.R.p.a, l.b, l.c)).v[1]); draw(); return true; }
    if(K === "twin"){ const R = S.R, dd = clamp(Math.round(Math.sqrt(Math.max(0, (l.y - R.k) / R.p.a.v)) * 2) / 2 + (R.up ? d : -d) * .5, 0, R.h); l.y = r6(R.k + R.p.a.v * dd * dd); draw(); return true; }
    const a = { mid:"mk", form:"pc", back:"pb", ways:"va", read:"va", forms:"va" }[K]; if(!a) return false; onAct(a, d); return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  /* three gardens made with the same fence, to the same scale */
  function gardens(R){
    const wall = R.s.id === "wall", G3 = R.s.card(R.v), W = 520, H = 196, mw = G3.reduce((a, g) => a + (wall ? g[1] : g[0]), 0), mh = Math.max(...G3.map(g => wall ? g[0] : g[1])), sc = Math.min((W - 170) / mw, (H - 66) / mh), n = v => v.toFixed(1); let x = 0, h = ""; const tot = mw * sc + 2 * 62; x = (W - tot) / 2;
    G3.forEach(g => { const [a, b] = wall ? [g[1], g[0]] : g, w = a * sc, t = b * sc, y = wall ? 34 : H - 34 - t; h += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(t)}" fill="#dcfce7"/>`; h += wall ? `<path d="M${n(x)} ${n(y)}v${n(t)}h${n(w)}v${n(-t)}" fill="none" stroke="#b45309" stroke-width="4" stroke-linejoin="round"/><rect x="${n(x - 14)}" y="${n(y - 13)}" width="${n(w + 28)}" height="12" rx="2" fill="#94a3b8"/><path d="${[...Array(Math.floor((w + 20) / 14))].map((_, i) => `M${n(x - 8 + i * 14)} ${n(y - 1)}l8 -11`).join("")}" stroke="#e2e8f0" stroke-width="2"/>` : `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(t)}" fill="none" stroke="#b45309" stroke-width="4" stroke-linejoin="round"/>`;
      const wd = wall ? a : a, ht = b; h += `<text x="${n(x + w / 2)}" y="${n(y + t + 21)}" text-anchor="middle" font-size="16" fill="${wall ? COL.step : COL.times}">${vs(wd)} m</text><text x="${n(x + w + 9)}" y="${n(y + t / 2 + 5)}" font-size="16" fill="${wall ? COL.times : COL.step}">${vs(ht)} m</text>`; x += w + 62; });
    return `<svg class="qFig sc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Three rectangles made with the same length of fence">${h}</svg>`;
  }
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (H, u) => cardFig(560, Math.round(H * clamp((innerHeight - 560) / 208, .72, 1)), u || 15), N = t => t + lvlH();
    if(K === "story") return { t:R.s.t, s:R.s.sub, slot:NB(R.s.slot(R.v)), fig:R.s.rows ? `<div class="qRows">${R.s.rows(R.v).map(r => `<div><span>${r[0]}</span><i>→</i><b>${r[1]}</b></div>`).join("")}</div>` : gardens(R), note:N(R.s.rows ? "What happens if you keep going?" : "They all use the same fence. Do they all have the same room?") };
    if(K === "prod") return { t:"Two lines", s:"Multiply them", slot:`One line is ${eq(`${y_} = ${brH(R.f, 0)}`)} and the other is ${eq(`${y_} = ${brH(R.f, 1)}`)}. What does ${fpH(R.f)} look like?`, fig:fig(250), note:N("At every x, multiply the two heights. Where will the answer be 0?") };
    if(K === "twin") return { t:R.s.t, s:R.s.sub, slot:R.s.slot(R.x1, R.x2, R.y), fig:fig(224), note:N("Do you need an equation to find out?") };
    if(K === "mid") return { t:"The axis of symmetry", s:"From the x-intercepts", slot:`Find the axis of symmetry of ${fpH(R.f)}.`, note:N("Which two points on it are easy to find?") };
    if(K === "form") return { t:"The axis of symmetry", s:"Without the x-intercepts", slot:`Find the axis of symmetry of ${gpH(R.p)}.`, note:N("You don’t need to factorise it. Which point is easy to find?") };
    if(K === "back") return { t:"Find the missing number", s:"Working backwards", slot:`The axis of symmetry of ${bUnk(R.p)} is ${xE(R.hR)}. Find ${b_}.`, note:N("What does the rule for the axis tell you?") };
    if(K === "ways") return { t:"Find the vertex", s:"More than one way", slot:`Where is the vertex of ${gpH(R.p)}?`, note:N("How many ways can you find it?") };
    if(K === "read") return { t:"Read the equation", s:"A square, and a number", slot:`What can you say about ${vpH(R.p)} without multiplying it out?`, note:N("When is the square as small as it can be?") };
    if(K === "forms") return { t:"How many parabolas?", s:"Three equations", slot:"Three equations. How many different parabolas?", fig:`<div class="qForms">${[["gen", gpH(R.p)], ["fac", fpH(R.f)], ["ver", vpH(R.V)]].map(([k, h]) => `<div style="--c:${FCP[k]}">${h}</div>`).join("")}</div>`, note:N("How could you be sure without drawing them?") };
    if(K === "sketch") return { t:"Sketch it", s:"No graphing software", slot:`Sketch ${eqForm(q, R)}.`, note:N("What does the equation show you straight away?") };
    if(K === "count") return { t:"How many x-intercepts?", s:"Without drawing it first", slot:`How many times does ${eqForm(q, R)} meet the x\u2011axis?`, note:N("Two things decide it. What are they?") };
    const s = R.s, E = gpH(R.p, { bare:true, x:s.x.l }); return { t:s.t, s:s.sub, slot:IV(s.slot("\u0001", R.p), s.x.l).replace("\u0001", E), fig:`<div class="qForms">${[s.q.yi && s.q.yi.q, s.q.xi.q, s.q.vx.q].filter(Boolean).map((t, i) => `<div style="--c:${[COL.start, "#ea580c", COL.times][s.q.yi ? i : i + 1]};font-family:var(--uiFont);font-size:1.02rem;font-weight:800">${t}</div>`).join("")}</div>`, note:N("Which part of the graph answers each question?") };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AL(){ return AL; },
      get AXR(){ return AXR; },
      get BAR(){ return BAR; },
      get BL(){ return BL; },
      get BY(){ return BY; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CNT(){ return CNT; },
      get COATC(){ return COATC; },
      get COATP(){ return COATP; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CS(){ return CS; },
      get CT(){ return CT; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EVERY(){ return EVERY; },
      get FCP(){ return FCP; },
      get FIRST(){ return FIRST; },
      get FNM(){ return FNM; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FT(){ return FT; },
      get G(){ return G; },
      get GEN(){ return GEN; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get IDX(){ return IDX; },
      get IV(){ return IV; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get LVF(){ return LVF; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get P12(){ return P12; },
      get PB(){ return PB; },
      get PH(){ return PH; },
      get PN(){ return PN; },
      get POOL(){ return POOL; },
      get PQ(){ return PQ; },
      get PRL(){ return PRL; },
      get PRODS(){ return PRODS; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWH(){ return PWH; },
      get PWT(){ return PWT; },
      get PWr(){ return PWr; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get ROAM(){ return ROAM; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SF(){ return SF; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get SUPD(){ return SUPD; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TINT(){ return TINT; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get TWINS(){ return TWINS; },
      get T_(){ return T_; },
      get T_CS(){ return T_CS; },
      get T_FA(){ return T_FA; },
      get T_GS(){ return T_GS; },
      get T_MG(){ return T_MG; },
      get T_SG(){ return T_SG; },
      get T_WM(){ return T_WM; },
      get T_ZP(){ return T_ZP; },
      get UP(){ return UP; },
      get USES(){ return USES; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get X2(){ return X2; },
      get XSTEP(){ return XSTEP; },
      get a_(){ return a_; },
      get abcCard(){ return abcCard; },
      get absR(){ return absR; },
      get abt(){ return abt; },
      get addR(){ return addR; },
      get alongF(){ return alongF; },
      get armsS(){ return armsS; },
      get arrLR(){ return arrLR; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axB(){ return axB; },
      get axesS(){ return axesS; },
      get axisN(){ return axisN; },
      get axisS(){ return axisS; },
      get bUnk(){ return bUnk; },
      get b_(){ return b_; },
      get bandS(){ return bandS; },
      get barH(){ return barH; },
      get barsAt(){ return barsAt; },
      get barsS(){ return barsS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get brAt(){ return brAt; },
      get brH(){ return brH; },
      get brT(){ return brT; },
      get brW(){ return brW; },
      get buildSteps(){ return buildSteps; },
      get cMx(){ return cMx; },
      get cR(){ return cR; },
      get c_(){ return c_; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clickCard(){ return clickCard; },
      get clipL(){ return clipL; },
      get cmpT(){ return cmpT; },
      get cntAsk(){ return cntAsk; },
      get coeW(){ return coeW; },
      get countCard(){ return countCard; },
      get crossOf(){ return crossOf; },
      get cupLab(){ return cupLab; },
      get cupOn(){ return cupOn; },
      get cupS(){ return cupS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dialTo(){ return dialTo; },
      get dialV(){ return dialV; },
      get dialsU(){ return dialsU; },
      get digW(){ return digW; },
      get discP(){ return discP; },
      get dist(){ return dist; },
      get divR(){ return divR; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eq(){ return eq; },
      get eqForm(){ return eqForm; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqPar(){ return eqPar; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get facP(){ return facP; },
      get fits(){ return fits; },
      get fmP(){ return fmP; },
      get fmQ(){ return fmQ; },
      get formH(){ return formH; },
      get formT(){ return formT; },
      get formsCard(){ return formsCard; },
      get fpH(){ return fpH; },
      get fpT(){ return fpT; },
      get fpW(){ return fpW; },
      get fracT(){ return fracT; },
      get frame(){ return frame; },
      get fromGenRows(){ return fromGenRows; },
      get gBtn(){ return gBtn; },
      get gN(){ return gN; },
      get gQ(){ return gQ; },
      get gardens(){ return gardens; },
      get gcd(){ return gcd; },
      get genH(){ return genH; },
      get genOf(){ return genOf; },
      get genT(){ return genT; },
      get genW(){ return genW; },
      get geoW(){ return geoW; },
      get goalCard(){ return goalCard; },
      get goalOk(){ return goalOk; },
      get gpH(){ return gpH; },
      get gpT(){ return gpT; },
      get gpW(){ return gpW; },
      get gridS(){ return gridS; },
      get grows(){ return grows; },
      get guessTip(){ return guessTip; },
      get halfS(){ return halfS; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hxP(){ return hxP; },
      get idAt(){ return idAt; },
      get inBox(){ return inBox; },
      get inP(){ return inP; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isUse(){ return isUse; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineOf(){ return lineOf; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveF(){ return liveF; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get liveP(){ return liveP; },
      get lnE(){ return lnE; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get mU(){ return mU; },
      get makeCount(){ return makeCount; },
      get makeForms(){ return makeForms; },
      get makeP(){ return makeP; },
      get makeProd(){ return makeProd; },
      get makeQ(){ return makeQ; },
      get makeSketch(){ return makeSketch; },
      get markS(){ return markS; },
      get matS(){ return matS; },
      get met(){ return met; },
      get midCard(){ return midCard; },
      get miniGraph(){ return miniGraph; },
      get mix(){ return mix; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mm(){ return mm; },
      get money(){ return money; },
      get mulF(){ return mulF; },
      get mulR(){ return mulR; },
      get mulV(){ return mulV; },
      get nP(){ return nP; },
      get nT(){ return nT; },
      get nT2(){ return nT2; },
      get nTicks(){ return nTicks; },
      get near(){ return near; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get neg1(){ return neg1; },
      get negR(){ return negR; },
      get neverS(){ return neverS; },
      get newGoal(){ return newGoal; },
      get nice(){ return nice; },
      get nowS(){ return nowS; },
      get numH(){ return numH; },
      get numIn(){ return numIn; },
      get numP(){ return numP; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get nwE(){ return nwE; },
      get okPt(){ return okPt; },
      get okQ(){ return okQ; },
      get okU(){ return okU; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get overOf(){ return overOf; },
      get perpR(){ return perpR; },
      get pgH(){ return pgH; },
      get pgS(){ return pgS; },
      get pgT(){ return pgT; },
      get pgW(){ return pgW; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get pl(){ return pl; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get plotNow(){ return plotNow; },
      get pool(){ return pool; },
      get prodCard(){ return prodCard; },
      get prodLine(){ return prodLine; },
      get ptLabel(){ return ptLabel; },
      get ptR(){ return ptR; },
      get ptRT(){ return ptRT; },
      get ptS(){ return ptS; },
      get pullH(){ return pullH; },
      get pyS(){ return pyS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rD(){ return rD; },
      get rR(){ return rR; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcB(){ return rcB; },
      get reach(){ return reach; },
      get readAny(){ return readAny; },
      get readL(){ return readL; },
      get readP(){ return readP; },
      get recTable(){ return recTable; },
      get rectS(){ return rectS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roomS(){ return roomS; },
      get roomsAt(){ return roomsAt; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scaleG(){ return scaleG; },
      get sceneAt(){ return sceneAt; },
      get sceneCount(){ return sceneCount; },
      get sceneForm(){ return sceneForm; },
      get sceneForms(){ return sceneForms; },
      get sceneMid(){ return sceneMid; },
      get sceneProd(){ return sceneProd; },
      get sceneRaw(){ return sceneRaw; },
      get sceneRead(){ return sceneRead; },
      get sceneSketch(){ return sceneSketch; },
      get sceneStory(){ return sceneStory; },
      get sceneTwin(){ return sceneTwin; },
      get sceneUse(){ return sceneUse; },
      get sceneV(){ return sceneV; },
      get sceneWays(){ return sceneWays; },
      get secs(){ return secs; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setX(){ return setX; },
      get sg(){ return sg; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get sizeS(){ return sizeS; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get spotOn(){ return spotOn; },
      get sqRows(){ return sqRows; },
      get stairS(){ return stairS; },
      get stepA(){ return stepA; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBack(){ return stepsBack; },
      get stepsCount(){ return stepsCount; },
      get stepsFor(){ return stepsFor; },
      get stepsForm(){ return stepsForm; },
      get stepsForms(){ return stepsForms; },
      get stepsMid(){ return stepsMid; },
      get stepsProd(){ return stepsProd; },
      get stepsRead(){ return stepsRead; },
      get stepsSketch(){ return stepsSketch; },
      get stepsStory(){ return stepsStory; },
      get stepsTwin(){ return stepsTwin; },
      get stepsUse(){ return stepsUse; },
      get stepsWays(){ return stepsWays; },
      get stopLive(){ return stopLive; },
      get storyCard(){ return storyCard; },
      get subBr(){ return subBr; },
      get subF(){ return subF; },
      get subH(){ return subH; },
      get subP(){ return subP; },
      get subR(){ return subR; },
      get subT(){ return subT; },
      get subV0(){ return subV0; },
      get subW(){ return subW; },
      get sumH(){ return sumH; },
      get sumP(){ return sumP; },
      get sumT(){ return sumT; },
      get sumW(){ return sumW; },
      get surdH(){ return surdH; },
      get tabX(){ return tabX; },
      get tblS(){ return tblS; },
      get three(){ return three; },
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
      get topSay(){ return topSay; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tryCard(){ return tryCard; },
      get tsp(){ return tsp; },
      get twinCard(){ return twinCard; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get u5(){ return u5; },
      get uni(){ return uni; },
      get uniq(){ return uniq; },
      get unit2(){ return unit2; },
      get unitT(){ return unitT; },
      get ups(){ return ups; },
      get useCard(){ return useCard; },
      get v1(){ return v1; },
      get valP(){ return valP; },
      get verdict(){ return verdict; },
      get verdictV(){ return verdictV; },
      get vpH(){ return vpH; },
      get vpT(){ return vpT; },
      get vpW(){ return vpW; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get vtAb(){ return vtAb; },
      get vtP(){ return vtP; },
      get vtS(){ return vtS; },
      get wake(){ return wake; },
      get whereV(){ return whereV; },
      get wholeP(){ return wholeP; },
      get winFor(){ return winFor; },
      get winOf(){ return winOf; },
      get winP(){ return winP; },
      get winUse(){ return winUse; },
      get wrP(){ return wrP; },
      get xE(){ return xE; },
      get xIntOf(){ return xIntOf; },
      get x_(){ return x_; },
      get yE(){ return yE; },
      get yOf(){ return yOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get zerF(){ return zerF; },
      get zerP(){ return zerP; },
      get zsS(){ return zsS; }
  };
})(HOOK);
ENG.df = (function(HOOK){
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
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const STORE = "mmt.doesItFit.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Circles", 2:"Move the centre", 3:"Powers", 4:"Which equation?", 5:"A line meets a curve" };
  const SET0 = { tab:1, lvl:"a", k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", form:"frac", what:true };
  const LVN = { a:"Sweet", b:"Mild", c:"Medium", d:"Spicy" }, LVL = () => S.set.lvl;
  const TL = p => "../../../../interactive-tools/" + p + "/";
  /* questions whose answer moves in on the board */
  const REVEAL = ["same", "two", "in", "what", "r", "sum", "sym", "mid", "rad", "way", "eq", "c", "axis", "cr", "half", "odd", "m0", "m1", "m2", "xi", "yi", "x0", "y0", "far", "sk", "sol", "pts"];

  /* ---------------- tab 1: stories about one distance ----------------
     a story gives the distance ({ r }), or says "exactly as far as" a place ({ at }), and then the distance is usually a surd */
  const FAR = {
    tower:{ t:"A phone tower", at:"the tower", slot:r => `A phone tower reaches ${r} km in every direction. Which places are exactly ${r} km from it?`, note:"The ground is flat and nothing is in the way.", ask:p => `There is a house at ${p}. Is it covered?`, o:["Yes: it is inside the circle", "Only just: it is on the circle", "No: it is outside the circle"], dbl:r => `What if the tower reached ${r} km?`,
      pl:"the farm", as:p => `A phone tower only just reaches the farm at ${p}. Which other places are exactly as far from the tower?`, dblAs:"What if the tower reached twice as far?" },
    quake:{ t:"An earthquake", at:"the station", slot:r => `A station can tell that an earthquake was ${r} km away, but not in which direction. Where could it have been?`, note:"One station gives a distance and no direction.", ask:p => `Could the earthquake have been at ${p}?`, o:["No: that is inside the circle, so it is too close", "Yes: that is on the circle", "No: that is outside the circle, so it is too far away"], dbl:r => `What if the earthquake was ${r} km away?`,
      pl:"the town", as:p => `A station works out that an earthquake was exactly as far away as the town at ${p}, but not in which direction. Where could it have been?`, dblAs:"What if the earthquake was twice as far away?" },
    light:{ t:"A lighthouse", at:"the lighthouse", slot:r => `A lighthouse can be seen from up to ${r} km away. Which places are exactly ${r} km from it?`, note:"It stands on a small island, with the sea all round it.", ask:p => `There is a boat at ${p}. Can the crew see the light?`, o:["Yes: it is inside the circle", "Only just: it is on the circle", "No: it is outside the circle"], dbl:r => `What if it could be seen from ${r} km away?`,
      pl:"the jetty", as:p => `A lighthouse can only just be seen from the jetty at ${p}. Which other places are exactly as far from it?`, dblAs:"What if it could be seen from twice as far away?" }
  };
  const NEARP = { 5:[[-2, 4], [4, 4], [-4, 2], [3, -5], [-3, -3], [5, -2], [2, 5]], 10:[[-7, 7], [8, -7], [-5, 8], [9, 5], [7, -6], [-6, -9]], 13:[[-9, 9], [10, -9], [-5, 12], [8, -10], [-12, 6], [11, 7], [-3, -13]] };
  /* the distances: 5 km; then longer; then a surd, from a place; then a decimal, or a surd with sixteen places */
  const FARS = { a:[{ r:5 }], b:[{ r:10 }, { r:13 }], c:[[3, 2], [2, 3], [4, 1], [1, 5], [5, 2], [3, 5], [5, 4], [2, 6], [4, 6], [7, 1]].map(at => ({ at })), d:[{ r:2.5 }, { r:6.5 }, { r:7.5 }, { at:[4, 7] }, { at:[8, 1] }, { at:[9, 2] }, { at:[6, 7] }] };
  /* x and y whole numbers, for a circle that goes through a point */
  const THRU = { b:[[3, 4], [-4, 3], [6, -8], [-3, -4], [-8, 6], [4, -3]], c:[[-3, 2], [1, -4], [-2, -5], [4, 1], [-1, 3], [5, -3], [2, 1], [-4, -2]], d:[[1.5, 2], [-2, 1.5], [2.5, -6], [-6, -2.5], [-.5, 1.5], [3.5, -.5], [-4.5, 6]] };
  const READ = { a:[4, 9, 16, 25, 36, 49].map(r2 => ({ r2, fm:"std" })), b:[1, 36, 64, 81, 100, 2.25, 6.25, 12.25].map(r2 => ({ r2, fm:"std" })).concat([16, 49, 81].map(r2 => ({ r2, fm:"swap" }))), c:[5, 8, 10, 12, 13, 18, 20, 27, 45, 50].map(r2 => ({ r2, fm:"std" })), d:[{ r2:9, fm:"k", k:4 }, { r2:25, fm:"k", k:2 }, { r2:12, fm:"k", k:3 }, { r2:49, fm:"y2" }, { r2:36, fm:"y2" }, { r2:20, fm:"z0" }, { r2:18, fm:"y2" }, { r2:4, fm:"k", k:5 }, { r2:64, fm:"z0" }, { r2:5, fm:"k", k:2 }] };
  /* a whole-number point near a circle about (0, 0), but not on it */
  function nearP(r2){ const r = Math.sqrt(r2), L = []; for(let x = -11; x <= 11; x++) for(let y = -11; y <= 11; y++){ const v = x * x + y * y; if(x && y && Math.abs(x) !== Math.abs(y) && v !== r2 && Math.abs(Math.sqrt(v) - r) < Math.max(.75, r * .13)) L.push([x, y]); } return L.length ? pick(L) : [1, 2]; }

  /* ---------------- tab 2 ---------------- */
  let P2 = {};
  const OFF2 = { 25:[[3, 4], [4, 3], [5, 0]], 4:[[2, 0]], 9:[[3, 0]], 16:[[4, 0]], 13:[[2, 3], [3, 2]], 10:[[1, 3], [3, 1]], 5:[[1, 2], [2, 1]], 8:[[2, 2]], 17:[[1, 4], [4, 1]], 20:[[2, 4], [4, 2]], 18:[[3, 3]], 36:[[6, 0]], 1:[[1, 0]], 2:[[1, 1]] }, isSq = v => isInt(Math.sqrt(v));
  function pool2(K, l){
    const key = K + l; if(P2[key]) return P2[key]; const L = [], add = o => L.push(o), R2 = Object.keys(OFF2).map(Number);
    for(let a = -5; a <= 5; a++) for(let b = -5; b <= 5; b++) for(const r2 of R2){
      const sg = (a < 0 ? 1 : 0) + (b < 0 ? 1 : 0), z = (a ? 0 : 1) + (b ? 0 : 1), sq = isSq(r2), r = Math.sqrt(r2); if(a === b || a === -b && l !== "d" || z > 1 || Math.abs(a) + r > 8.2 || Math.abs(b) + r > 8.2) continue;
      if(K === "cen"){ if(l === "a" && !sg && !z && sq && r2 > 1 && r2 < 36) add({ a, b, r2, give:"cr" }); if(l === "b" && (sg || z) && sq && r2 > 1 && r2 < 36) add({ a, b, r2, give:"cr" }); if((l === "c" || l === "d") && !sq && !z) OFF2[r2].forEach(([u, v]) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([s, t]) => { const P = [a + s * u, b + t * v], Q = [a - s * u, b - t * v]; if(l === "c") add({ a, b, r2, give:"cp", P }); else add({ a, b, r2, give:"di", P, Q }); })); }
      if(K === "rcen"){ if(l === "a" && !sg && !z && sq && r2 > 1) add({ a, b, r2 }); if(l === "b" && (sg || z) && sq && r2 > 1) add({ a, b, r2 }); if(l === "c" && (sg || z) && !sq) add({ a, b, r2 }); }
      if(K === "gen"){ const F = a * a + b * b - r2; if(l === "a" && !b && sq && F && r2 > 1) add({ a, b, r2 }); if(l === "b" && !z && sq && F && r2 > 1 && Math.abs(F) < 34) add({ a, b, r2 }); if(l === "c" && !z && !sq && F) add({ a, b, r2 }); }
    }
    if(l === "a" && K === "gen") L.push(...[[0, 3, 16], [0, 2, 9], [0, 4, 9], [0, 3, 4]].map(([a, b, r2]) => ({ a, b, r2 })));
    if(l === "d" && K === "rcen") L.push(...[[1.5, -2, 9], [-2.5, 1, 4], [2, -.5, 9], [-3, 2.5, 5], [.5, 3, 4]].map(([a, b, r2]) => ({ a, b, r2 })), ...[[1, -2, 16, 2], [-3, 1, 9, 3], [2, 3, 4, 5], [-1, -4, 5, 2]].map(([a, b, r2, k]) => ({ a, b, r2, k })));
    if(l === "d" && K === "gen") L.push(...[[1.5, -2, 9], [-2.5, 1, 4], [2, -.5, 9], [-1.5, 3, 9], [.5, 2, 4]].map(([a, b, r2]) => ({ a, b, r2 })), ...[[3, -2, 0], [-1, 4, 0], [2, -3, -4], [-3, 1, -2], [1, 4, -8], [-2, -2, -5]].map(([a, b, r2]) => ({ a, b, r2 })));
    return P2[key] = L;
  }

  /* ---------------- tab 3 ---------------- */
  const HAND = { a:[[3, 1, 2], [4, 1, 2], [3, 1, 2], [2, 1, 3]], b:[[5, 1, 3], [4, 1, 3], [6, 1, 4], [3, 1, 4], [5, 1, 4]], c:[[3, 2, 4], [4, 2, 3], [3, -1, 2], [4, -1, 2], [5, 3, 4], [5, -1, 3]], d:[[4, -2, 3], [5, -2, 4], [6, .5, 3], [7, -3, 4], [3, -.5, 4], [6, -1, 5]] };
  const POWS = { a:[1, 2, -1, -2, 3].map(c => [1, 3, 0, c]).concat([[1, 4, 0, 1], [1, 4, 0, -2]]), b:[[1, 3, 2, 0], [1, 3, -1, 0], [-1, 3, 0, 1], [1, 4, 3, 0], [1, 4, -2, 0], [-1, 4, 0, 3], [1, 3, 3, 0], [-1, 3, 0, 8], [1, 3, 0, 8], [1, 3, 0, -8]], c:[[2, 3, 0, 1], [2, 3, 0, -2], [-2, 3, 0, 2], [2, 3, 1, 0], [-1, 3, 2, 0], [-1, 4, 3, 0], [2, 4, -2, 0], [-2, 4, 0, 5], [3, 3, 0, -3], [2, 3, 0, -2]], d:[[.5, 3, 0, 4], [-.5, 4, 3, 0], [-2, 5, -1, 0], [2, 5, 0, -2], [-3, 3, -2, 0], [.5, 5, 0, -3], [-2, 3, 4, 0], [.5, 4, -3, 0], [-3, 3, 0, 3]] };

  /* ---------------- tab 4: four equations that are easy to mix up ---------------- */
  /* each set shares a point, so one point is not always enough. Any of the four can be the one on the board */
  const SETS = {
    a:[["y = x²", "y = 2x", "y = 2^x", "y = x³"], ["x + y = 5", "x² + y² = 25", "y = 5/x", "y = x² − 5"], ["y = 6/x", "y = 6x", "y = 6 − x", "y = x² + 5"], ["y = x + 4", "y = 4/x", "x² + y² = 16", "y = x² + 4"]],
    b:[["y = 3^x", "y = 3x", "y = x³", "y = 3x²"], ["y = x² − 4", "y = 4 − x²", "x² + y² = 4", "y = x³ − 4"], ["y = 4/x", "y = 4x", "y = 4x²", "y = 4^x"], ["y = x³", "y = −x³", "y = x²", "y = −x²"], ["x² + y² = 9", "y = 9 − x²", "y = 3 − x", "y = 3/x"]],
    c:[["y = (x − 2)²", "y = (x + 2)²", "y = x² + 2", "y = x² − 2"], ["y = 6/x", "y = −6/x", "y = −6x", "y = −x² − 5"], ["(x − 3)² + (y − 4)² = 25", "(x + 3)² + (y + 4)² = 25", "x² + y² = 25", "(x − 3)² + (y + 4)² = 25"], ["y = x³ + 1", "y = (x + 1)³", "y = x² + 1", "y = 2^x"], ["y = 8/x", "y = x²", "y = 2^x", "y = 6 − x"], ["y = 2^x", "y = 2^-x", "y = 1 − x", "y = 1 − x²"]],
    d:[["y = 6/(x − 1)", "y = 6/(x + 1)", "y = 6/x + 1", "y = 6/x − 1"], ["y = 4 − x²", "y = 4 − x³", "y = 4 − x", "y = 4 × 2^-x"], ["y = 2^x − 1", "y = x³", "y = x²", "y = x"], ["y = 2(x − 1)³", "y = 2x³ − 2", "y = 2x² − 2", "y = 2(x + 1)³"], ["(x − 2)² + (y + 1)² = 9", "(x + 2)² + (y − 1)² = 9", "(x − 2)² + (y + 1)² = 3", "x² + y² = 9"], ["y = 3^x − 3", "y = 3x³ − 3", "y = 3(x − 1)³", "y = 3x² − 3"]]
  };
  const FEAT = {
    a:["y = x² − 4", "y = x + 3", "x² + y² = 16", "y = 4 − x²", "x² + y² = 9", "y = 2^x", "y = 2x − 4"],
    b:["y = 6/x", "y = 2^x", "y = x³", "y = 4 − x²", "y = 3^x", "y = −4/x", "y = x³ + 1", "x² + y² = 20"],
    c:["y = x³ − 8", "y = 2^-x", "(x − 3)² + y² = 25", "y = (x + 1)³", "y = −6/x", "y = 1 − x³", "y = (x − 2)⁴", "y = 3 × 2^x", "x² + (y − 2)² = 4"],
    d:["y = 2^x − 4", "y = 6/x + 2", "y = 4/(x − 2)", "y = 1 − x⁴", "(x − 3)² + (y − 4)² = 16", "y = −2(x − 1)³", "y = 3^-x − 1", "(x + 4)² + (y − 3)² = 25", "y = 6/x − 3"]
  };
  /* an equation written as text, read once */
  const KS = new Map(), KQ = s => { let k = KS.get(s); if(!k){ const r = readK(s); k = r.K || null; if(k && k.t === "lin" && /x [+−] y/.test(s)) k.pg = true; if(k && (k.t === "pow" || k.t === "par") && /=\s*\d+\s*[−-]/.test(s)) k.cf = true; KS.set(s, k); } return k; };

  /* ---------------- tab 5: a line and a curve, with friendly crossings ---------------- */
  const KF = C => C[0] === "cir" ? CIR(C[1], C[2], C[3]) : C[0] === "hyp" ? HYP(C[1]) : PAR(PQ(C[1], C[2], C[3]));
  let P5 = {};
  function pool5(K, l){
    const key = K + l; if(P5[key]) return P5[key]; const L = [], N = K === "radar" ? 11 : 9;
    const tryIt = (C, m, c, tag) => { const M = meetK(KF(C), LN(m, c)); if(M.n && (!M.r || M.pts.some(p => !isInt(p[0]) || !isInt(p[1]) || Math.abs(p[0]) > (K === "radar" ? 10 : 6) || Math.abs(p[1]) > (K === "radar" ? 10 : 8)))) return; if(M.n === 2 && Math.abs(M.v[0] - M.v[1]) < 1.5) return; L.push({ C, m, c, n:M.n, tag }); };
    if(K === "radar"){
      for(const r of l === "a" ? [5] : [5, 10]) for(const m of l === "a" ? [0, 1] : l === "b" ? [1, -1] : l === "c" ? [1, -1, 2, -2] : [2, -2, 3, -3, .5, -.5]) for(let c = -N; c <= N; c++){ const C = ["cir", 0, 0, r * r]; if(!c && l !== "a" || l === "a" && m === 0 && !c) continue; const M = meetK(KF(C), LN(m, c)); if(M.n === 0 && (l === "a" || Math.abs(c) / Math.sqrt(1 + m * m) < r * 1.12 || Math.abs(c) > r * 1.8)) continue; if(M.n === 1 && l === "a") continue; tryIt(C, m, c); }
      if(l === "c") [5, -5].forEach(c => L.push({ C:["cir", 0, 0, 25], m:0, c, n:1 })); if(l === "d") [[-.75, 6.25, 5], [.75, -6.25, 5], [-.75, 12.5, 10], [.75, -12.5, 10], [.75, 6.25, 5]].forEach(([m, c, r]) => L.push({ C:["cir", 0, 0, r * r], m, c, n:1 }));
    } else {
      const PA = []; if(l === "a") PA.push([1, 0, 0]); else for(const a of l === "d" ? [1, -1] : [1, -1]) for(let h = -3; h <= 3; h++) for(let k = -6; k <= 6; k++){ const b = -2 * a * h, c = a * h * h + k; if(Math.abs(c) > 9 || (l === "b" ? !(a === 1) : !h && !k) || l === "b" && !h && !k) continue; PA.push([a, b, c]); }
      if(l !== "c" || true) PA.forEach(p => { for(const m of l === "a" ? [0, 1, -1, 2] : l === "b" ? [0, 1, -1, 2] : [1, -1, 2, -2, 3]) for(let c = -9; c <= 9; c++){ if(!m && !c) continue; const M = meetK(PAR(PQ(...p)), LN(m, c)), D = M.D.v; if(M.n === 0 && (D > -7 || D < -24)) continue; if(l === "a" && M.n === 0 && m !== 0 && m !== 1) continue; if(l === "b" && M.n !== 2 && (p[1] && Math.abs(p[1]) > 4)) continue; tryIt(["par", ...p], m, c, "par"); } });
      if(l === "c" || l === "d") for(const k of [2, 3, 4, 6, 8, -4, -6, 12]) for(const m of [1, -1, 2, -2]) for(let c = -9; c <= 9; c++){ if(l === "c" && Math.abs(m) !== 1) continue; const M = meetK(HYP(k), LN(m, c)); if(M.n === 0 && (l === "c" || Math.abs(c) > 3)) continue; if(M.n === 1 && l === "c") continue; tryIt(["hyp", k], m, c, "hyp"); }
      if(l === "d") for(const [a, b, r2] of [[1, 2, 25], [2, -1, 25], [-2, 1, 25], [0, 2, 25], [1, 0, 25], [2, 1, 10], [-1, 2, 5]]) for(const m of [1, -1]) for(let c = -9; c <= 9; c++){ const M = meetK(CIR(a, b, r2), LN(m, c)); if(M.n !== 2) continue; tryIt(["cir", a, b, r2], m, c, "cir"); }
    }
    return P5[key] = L;
  }
  function pick5(K, l){
    const L = pool5(K, l), n = l === "a" ? pick([2, 2, 2, 2, 0]) : l === "b" ? pick([2, 2, 2, 1, 0]) : pick([2, 2, 1, 0]); let M = L.filter(z => z.n === n); if(!M.length) M = L.filter(z => z.n === 2);
    /* the kinds of curve take turns, however many of each there are */
    const T = [...new Set(M.map(z => z.tag))], t = pick(T); M = M.filter(z => z.tag === t); const z = pick(M); return { C:z.C, m:z.m, c:z.c };
  }

  /* ---------------- the first question on each tab, and new ones ---------------- */
  const FIRST = t => ({
    1:() => ({ tab:1, kind:"tower", id:"tower", r:5, p:[-2, 4] }), 2:() => ({ tab:2, kind:"cen", a:3, b:2, r2:25, give:"cr" }), 3:() => ({ tab:3, kind:"hand", n:3, k:1, m:2 }), 4:() => ({ tab:4, kind:"find", s:"a0", i:0 }), 5:() => ({ tab:5, kind:"radar", C:["cir", 0, 0, 25], m:1, c:1 })
  })[t]();
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => LVL() === "a" ? Object.assign(FIRST(t), { lvl:"a" }) : makeQ(t, S.set); });
  const BY = {
    1:{ a:["tower", "tower", "read"], b:["tower", "read", "thru"], c:["tower", "read", "thru"], d:["tower", "read", "thru"] }, 2:{ a:["cen", "cen", "rcen", "gen"], b:["cen", "rcen", "gen"], c:["cen", "rcen", "gen", "gen"], d:["cen", "rcen", "gen", "gen"] },
    3:{ a:["hand", "hand", "pow"], b:["hand", "pow"], c:["hand", "pow"], d:["hand", "pow"] }, 4:{ a:["find", "find", "feat"], b:["find", "feat"], c:["find", "feat"], d:["find", "feat"] }, 5:{ a:["radar", "meet"], b:["radar", "meet"], c:["radar", "meet", "meet"], d:["radar", "meet", "meet"] }
  };
  const mix = (k, l) => k === "mix" ? pick(l) : k; let lastId = "", lastF = "";
  function makeQ(t, set){
    const l = set.lvl, K = mix(set["k" + t], BY[t][l]); let q;
    if(K === "tower"){ const ids = Object.keys(FAR).filter(i => i !== lastId), id = pick(ids), F = pick(FARS[l].filter(f => FARS[l].length < 2 || JSON.stringify(f) !== lastF)); lastId = id; lastF = JSON.stringify(F); q = Object.assign({ id }, F, { p:NEARP[F.r] ? pick(NEARP[F.r]) : nearP(farR2(F)) }); }
    else if(K === "read"){ q = Object.assign({}, pick(READ[l])); q.p = nearP(q.r2); }
    else if(K === "thru") q = { p:pick(THRU[l === "a" ? "b" : l]) };
    else if(t === 2) q = Object.assign({}, pick(pool2(K, l)));
    else if(K === "hand"){ const z = pick(HAND[l]); q = { n:z[0], k:z[1], m:z[2] }; }
    else if(K === "pow"){ const z = pick(POWS[l]); q = { k:z[0], n:z[1], b:z[2], c:z[3] }; }
    else if(K === "find"){ const j = rnd(0, SETS[l].length - 1); q = { s:l + j, i:rnd(0, 3) }; while(gridOn(KQ(SETS[l][j][q.i]), { x0:-8.4, x1:8.4, y0:-8.4, y1:8.4 }).length < 2) q.i = rnd(0, 3); }
    else if(K === "feat") q = { e:pick(FEAT[l]) };
    else q = pick5(K, l);
    return Object.assign(q, { tab:t, kind:K, lvl:l });
  }
  /* everything a question needs that can be worked out from it */
  const farR2 = q => q.at ? q.at[0] * q.at[0] + q.at[1] * q.at[1] : r6(q.r * q.r);
  const box2 = (a, b, r, pad) => [[a - r - pad, b - r - pad], [a + r + pad, b + r + pad]];
  function derive(q){
    const K = q.kind;
    if(K === "tower" || K === "read" || K === "thru"){
      const r2 = K === "tower" ? farR2(q) : K === "read" ? q.r2 : r6(q.p[0] * q.p[0] + q.p[1] * q.p[1]), r = Math.sqrt(r2), C = CIR(0, 0, r2), w = r + Math.max(.9, r * .16), g1 = K === "tower" && !isInt(r2) ? .5 : 1, all = g1 === 1 ? gridOn(C, { x0:-r - 1, x1:r + 1, y0:-r - 1, y1:r + 1 }) : gridOn(CIR(0, 0, r6(r2 * 4)), { x0:-2 * r - 1, x1:2 * r + 1, y0:-2 * r - 1, y1:2 * r + 1 }).map(p => [p[0] / 2, p[1] / 2]), tri = K === "thru" ? q.p : q.at ? q.at : all.filter(p => p[0] && p[1]).sort((a, b) => b[0] + b[1] - a[0] - a[1] || a[0] - b[0])[0];
      /* a whole number across, about halfway out, where the height is a surd */
      const g = K === "tower" ? { x:Array.from({ length:Math.floor(r) }, (_, i) => i + 1).filter(x => r2 - x * x > .5 && !niceR(r6(r2 - x * x))).sort((a, b) => Math.abs(a - r / 2) - Math.abs(b - r / 2) || b - a)[0] } : null, pv = K === "thru" ? null : r6(q.p[0] * q.p[0] + q.p[1] * q.p[1]); return { K:C, r2, r, all, tri, g1, x2:g && g.x, y2:g && r6(r2 - g.x * g.x), pv, win:{ x0:-w, x1:w, y0:-w, y1:w } };
    }
    if(q.tab === 2){
      const C = CIR(q.a, q.b, q.r2), r = Math.sqrt(Math.max(0, q.r2)), off = OFF2[q.r2] ? OFF2[q.r2][0] : isSq(q.r2) && q.r2 ? [Math.sqrt(q.r2), 0] : [0, 0], ch = isInt(q.a) || !off[1] ? [r6(q.a + off[0]), r6(q.b + off[1])] : [r6(q.a + off[0]), r6(q.b + off[1])]; return { K:C, r2:q.r2, r, ch:q.r2 > 0 ? ch : null, g:genD(C), win:winOf(box2(q.a, q.b, Math.max(r, 1.2), .5).concat([[0, 0]], q.P ? [q.P] : []), { pad:.7, min:[9, 8] }) };
    }
    if(K === "hand"){ const C = POW(q.k, q.n), M = Math.max(2, Math.abs(q.k)), T = [-1, 0, 1].map(x => [x, valK(C, x)]); return { K:C, T, even:q.n % 2 === 0, C2:POW(q.k, q.m), hi:POW(1, Math.max(q.n, q.m)), lo:POW(1, Math.min(q.n, q.m)), win:{ x0:-M - 1.2, x1:M + 1.2, y0:-M - 1.1, y1:M + 1.1 }, zoom:{ x0:-.35, x1:1.5, y0:-.25, y1:1.35 } }; }
    if(K === "pow"){ const C = POW(q.k, q.n, q.b, q.c), B = POW(1, q.n), T0 = [-1, 0, 1].map(x => [x, valK(B, x)]), T = T0.map(([x, y]) => [x + q.b, r6(q.k * y + q.c)]), z = -q.c / q.k, rt = z < 0 && q.n % 2 === 0 ? null : r6(Math.sign(z) * Math.pow(Math.abs(z), 1 / q.n) + q.b); return { K:C, B, T0, T, even:q.n % 2 === 0, xi:rt != null && isInt(rt * 2) && q.c ? rt : null, win:winOf(T.concat(T0, rt != null && Math.abs(rt) < 7 ? [[rt, 0]] : []), { pad:1.2, min:[8, 7] }) }; }
    if(K === "find"){ const E = SETS[q.s[0]][+q.s.slice(1)], L = E.map(KQ), C = L[q.i], W = { x0:-8.4, x1:8.4, y0:-8.4, y1:8.4 }; return { K:C, E, L, win:W, kinds:[...new Set(L.map(kindK))] }; }
    if(K === "feat"){ const C = KQ(q.e), W = { x0:-8.4, x1:8.4, y0:-8.4, y1:8.4 }; return Object.assign({ K:C, win:W }, featOf(C)); }
    const C = KF(q.C), L = LN(q.m, q.c), M = meetK(C, L), P = M.pts.concat([[0, 0]]); let W;
    if(C.t === "cir") W = winOf(box2(C.a, C.b, Math.sqrt(C.r2), .4).concat(P), { pad:.8 }); else if(C.t === "hyp") W = winOf(P.concat([[Math.sqrt(Math.abs(C.k)), Math.sqrt(Math.abs(C.k))], [-Math.sqrt(Math.abs(C.k)), -Math.sqrt(Math.abs(C.k))], [0, q.c]]), { pad:1.6, min:[13, 12] }); else { const v = vtP(C.p).map(z => z.v), up = C.p.a.v > 0 ? 1 : -1; W = winOf(P.concat([v, [v[0] + 2, v[1] + 4 * C.p.a.v], [v[0] - 2, v[1] + 4 * C.p.a.v], [0, q.c]]), { pad:1.2, min:[10, 9] }); }
    return { K:C, L, M, n:M.n, win:W };
  }
  /* what there is to say about a graph: where it crosses, what happens far away */
  function featOf(K){
    const kd = kindK(K), y0 = K.t === "cir" ? (v => v < 0 ? [] : v < 1e-9 ? [K.b] : [K.b + Math.sqrt(v), K.b - Math.sqrt(v)])(K.r2 - K.a * K.a) : [valK(K, 0)].filter(isFinite); let x0;
    if(K.t === "cir"){ const v = K.r2 - K.b * K.b; x0 = v < 0 ? [] : v < 1e-9 ? [K.a] : [K.a - Math.sqrt(v), K.a + Math.sqrt(v)]; } else if(K.t === "par") x0 = zerP(K.p).v; else if(K.t === "lin") x0 = K.L.m.n ? [-K.L.c.v / K.L.m.v] : []; else if(K.t === "hyp") x0 = K.c ? [K.b - K.k / K.c] : []; else if(K.t === "exp"){ const z = -K.c / K.k; x0 = z > 0 ? [(K.back ? -1 : 1) * Math.log(z) / Math.log(K.a)] : []; } else { const z = -K.c / K.k; x0 = z < 0 && K.n % 2 === 0 ? [] : (r => K.n % 2 === 0 && r ? [K.b - r, K.b + r] : [K.b + Math.sign(z) * r])(Math.pow(Math.abs(z), 1 / K.n)); }
    const far = kd === "circle" ? "stop" : kd === "line" ? "same" : kd === "hyperbola" ? "near" : kd === "exponential" ? ((K.a > 1) === !K.back ? (K.k > 0 ? "up" : "down") : "near") : K.t === "par" ? (K.p.a.v > 0 ? "up" : "down") : K.k > 0 ? "up" : "down";
    return { kd, y0:y0.map(r6).map(v => v === 0 ? 0 : v), x0:x0.map(r6).map(v => v === 0 ? 0 : v), far };
  }
  function okQ(q){
    if(q.tab === 2 && (Math.abs(q.a) > 9 || Math.abs(q.b) > 9 || q.r2 > 100)) return { ok:false, msg:"That circle goes a long way off the plane. Use a centre from −9 to 9 and a radius up to 10." };
    if(q.kind === "find" && gridOn(KQ(SETS[q.s[0]][+q.s.slice(1)][q.i]), { x0:-8.4, x1:8.4, y0:-8.4, y1:8.4 }).length < 2) return { ok:false, msg:"There are no points to test on that one." }; return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){ return ["MA5-NLI-P-01", q.tab === 1 ? "Path: the equation x² + y² = r², from the distance formula" : q.tab === 2 ? "Path: circles with centre (a, b), and completing the square to find the centre and radius" : q.tab === 3 ? "Path: y = kxⁿ, y = kxⁿ + c and y = k(x − b)ⁿ, and the effect of odd and even n" : q.tab === 4 ? "Path: features of graphs from their equations, and a possible equation from a graph" : "Path: where a line meets a parabola, a hyperbola or a circle", true]; }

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


  /* ================= relate/para.js: any parabola, y = ax² + bx + c, exact and in three forms (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js, plane.js, lines.js, forms.js and steps.js. (quad.js is only for y = kx² + c.)
     A parabola is PQ(a, b, c), three fractions from rat(). A product of two lines is { k, f:[[m, n], [m, n]] } for k(mx + n)(mx + n); sf:true writes 5 + x, not x + 5.
       valP(p, x) its height as a fraction · numP(p, x) as a number · hxP(p) the axis, x = −b/2a · vtP(p) the vertex [x, y], two fractions
       zerP(p) where it meets the x-axis: { n: 0, 1 or 2, r:[fractions] or null, v:[numbers], sd: the surd (h ± s√m)/d }
       mulF(f) multiplies a product out · facP(p) the product, whole numbers in the brackets, or null · zerF(f) where each bracket is 0
       gpH/gpT(p, o) y = ax² + bx + c · fpH/fpT(f, o) the product · vpH/vpT(p, o) y = a(x − h)² + k     H as HTML, T for the board
            o = { y, x other letters, col colours: c blue, the two brackets purple and orange, a and the vertex purple; bare: only what y is equal to }
       brH(f, i) one bracket's line without its brackets: 10 − x · surdH(sd) 3 ± √5, one of them with a sign
       subP(p, x) the equation with a number put in: 2 × 3² − 6 × 3 + 5 · subW(p, x, end, first) the same, able to wrap between its terms · subF(f, x) (3 − 1)(3 − 5)
       ptR([x, y]) a point of fractions as HTML, ptRT for the board
       readP("y = 2(x − 3)² − 4") → { p, form:"gen" "fac" or "ver", f } or { err }   any form
       cupS(sp, key, F, p, c, o) draws it on a plot, only the part on the plot.  o = { a, b from where to where, t 0 to 1 grows from o.from, sw, dash, o, z }
       cupLab(sp, key, F, p, words, c, o) its equation beside one arm · axisS(sp, key, F, h, o) the axis of symmetry with its equation
       halfS(sp, key, F, x1, x2, y, o) two equal arrows from the middle out to x1 and x2 */
  const PQ = (a, b, c) => ({ a:toR(a), b:toR(b), c:toR(c) });
  const valP = (p, x) => { const X = toR(x); return addR(mulR(addR(mulR(p.a, X), p.b), X), p.c); }, numP = (p, x) => r6((p.a.v * x + p.b.v) * x + p.c.v);
  const divR = (a, b) => rat(a.n * b.d, a.d * b.n), hxP = p => divR(negR(p.b), mulR(toR(2), p.a)), vtP = p => { const h = hxP(p); return [h, valP(p, h)]; };
  const eqPar = (p, q) => eqR(p.a, q.a) && eqR(p.b, q.b) && eqR(p.c, q.c), wholeP = p => { const D = lcm(lcm(p.a.d, p.b.d), p.c.d); return [p.a, p.b, p.c].map(r => r.n * D / r.d); };
  const discP = p => subR(mulR(p.b, p.b), mulR(toR(4), mulR(p.a, p.c)));
  function zerP(p){
    const [a, b, c] = wholeP(p), D = b * b - 4 * a * c; if(D < 0) return { n:0, r:[], v:[] }; if(D === 0){ const h = rat(-b, 2 * a); return { n:1, r:[h], v:[h.v] }; }
    const q = Math.round(Math.sqrt(D)); if(q * q === D){ const r = [rat(-b - q, 2 * a), rat(-b + q, 2 * a)].sort((x, y) => x.v - y.v); return { n:2, r, v:r.map(z => z.v) }; }
    let s = 1, m = D; for(let i = 2; i * i <= m; i++) while(m % (i * i) === 0){ m /= i * i; s *= i; } const d = 2 * Math.abs(a), h = a < 0 ? b : -b, g = gcd(gcd(Math.abs(h), s), d) || 1, sd = { h:h / g, s:s / g, m, d:d / g }, z = Math.sqrt(m) * sd.s; return { n:2, r:null, v:[(sd.h - z) / sd.d, (sd.h + z) / sd.d], sd };
  }
  const surdH = (z, sg) => { const g = sg == null ? "±" : sg > 0 ? "+" : MINUS, t = (z.h ? `${vs(z.h)} ${g} ` : sg == null ? "±" : sg > 0 ? "" : MINUS) + (z.s === 1 ? "" : vs(z.s)) + RAD(vs(z.m)); return `<span class="nw eqn">${z.d === 1 ? t : FR(t, vs(z.d))}</span>`; };
  const mulF = f => { const [[m, n], [u, v]] = f.f, k = f.k; return { a:mulR(k, toR(m * u)), b:mulR(k, toR(m * v + n * u)), c:mulR(k, toR(n * v)) }; };
  const FT = (k, a, b) => ({ k:toR(k), f:[a, b] }), zerF = f => f.f.map(([m, n]) => rat(-n, m));
  function facP(p){ const z = zerP(p); if(!z.n || !z.r) return null; const r = z.n === 1 ? [z.r[0], z.r[0]] : z.r, F = r.map(q => q.n === 0 ? [1, 0] : [q.d, -q.n]); return { k:divR(p.a, toR(F[0][0] * F[1][0])), f:F }; }

  /* ---------------- writing it ---------------- */
  const PWr = { H:{ W:WH, s:h => `<sup>${h}</sup>`, pu:s => `<span class="cTimes">${s}</span>`, or:s => `<span class="cStep">${s}</span>`, bl:s => `<span class="cStart">${s}</span>` }, T:{ W:WT, s:h => `^{${h}}`, pu:s => `[p]${s}[/]`, or:s => `[o]${s}[/]`, bl:s => `[b]${s}[/]` } };
  const coeW = (r, W) => r.v === 1 ? "" : r.v === -1 ? MINUS : (r.n < 0 ? MINUS : "") + W.n(absR(r));
  function gpW(p, o, K){
    o = o || {}; const { W } = PWr[K], X = W.v(o.x || "x"), P = PWr[K], T = [[p.a, X + P.s("2")], [p.b, X], [p.c, ""]]; let h = "";
    T.forEach(([r, x], i) => { if(r.n === 0) return; const a = absR(r), t = (x && a.v === 1 ? "" : W.n(a)) + x, sg = h ? ` ${r.n < 0 ? MINUS : "+"} ` : r.n < 0 ? MINUS : ""; h += o.col && i === 2 ? P.bl(sg + t) : sg + t; }); return h || "0";
  }
  /* a line on its own: 10 − x is written that way round, not −x + 10 */
  const brW = (m, n, X, W, sf) => { const mx = coeW(toR(m), W) + X; return n === 0 ? mx : sf && m > 0 && n > 0 ? `${W.n(toR(n))} + ${mx}` : m < 0 && n > 0 ? `${W.n(toR(n))} ${MINUS} ${coeW(toR(-m), W)}${X}` : `${mx} ${n < 0 ? MINUS : "+"} ${W.n(absR(toR(n)))}`; };
  function fpW(f, o, K){
    o = o || {}; const { W, s, pu, or } = PWr[K], X = W.v(o.x || "x"), [A, B] = f.f, k = coeW(f.k, W), one = z => z[1] === 0 && z[0] > 0, br = z => one(z) ? brW(z[0], z[1], X, W) : `(${brW(z[0], z[1], X, W, f.sf)})`, cp = o.col ? pu : z => z, co = o.col ? or : z => z;
    if(A[0] === B[0] && A[1] === B[1]) return A[1] === 0 ? `${coeW(mulR(f.k, toR(A[0] * A[0])), W)}${X}${s("2")}` : `${k}${br(A)}${s("2")}`; if(one(B) && !one(A)) return k + co(br(B)) + cp(br(A)); return k + cp(br(A)) + co(br(B));
  }
  function vpW(p, o, K){
    o = o || {}; const { W, s, pu } = PWr[K], X = W.v(o.x || "x"), [h, k] = vtP(p), c = o.col ? pu : z => z, a = coeW(p.a, W), t = (h.n === 0 ? X : `(${X} ${h.n < 0 ? "+" : MINUS} ${c(W.n(absR(h)))})`) + s("2"); return a + t + (k.n === 0 ? "" : ` ${c(`${k.n < 0 ? MINUS : "+"} ${W.n(absR(k))}`)}`);
  }
  const wrP = (body, K, o) => { const y = o && o.bare ? "" : PWr[K].W.v(o && o.y || "y") + " = "; return K === "H" ? nwE(y + body) : y + body; };
  const gpH = (p, o) => wrP(gpW(p, o, "H"), "H", o), gpT = (p, o) => wrP(gpW(p, o, "T"), "T", o), fpH = (f, o) => wrP(fpW(f, o, "H"), "H", o), fpT = (f, o) => wrP(fpW(f, o, "T"), "T", o), vpH = (p, o) => wrP(vpW(p, o, "H"), "H", o), vpT = (p, o) => wrP(vpW(p, o, "T"), "T", o);
  const brH = (f, i, x) => nwE(brW(f.f[i][0], f.f[i][1], LV(x || "x"), WH, f.sf)), brT = (f, i, x) => brW(f.f[i][0], f.f[i][1], `~${x || "x"}~`, WT, f.sf);
  /* a number put in place of x: in brackets when it is negative or a fraction */
  const numIn = r => r.n < 0 || r.d !== 1 && !asDec(r) ? `(${ratH(r)})` : ratH(r);
  function subT(p, x){
    const X = toR(x), t = numIn(X), co = (r, z) => { const a = absR(r); return a.v === 1 ? z : `${ratH(a)} × ${z}`; }, T = [(p.a.n < 0 ? MINUS : "") + co(p.a, (p.a.v === -1 && X.n >= 0 ? `(${ratH(X)})` : t) + "<sup>2</sup>")];
    if(p.b.n) T.push(`${p.b.n < 0 ? MINUS : "+"} ${co(p.b, t)}`); if(p.c.n) T.push(`${p.c.n < 0 ? MINUS : "+"} ${ratH(absR(p.c))}`); return T;
  }
  const subP = (p, x) => `<span class="eqn">${subT(p, x).join(" ")}</span>`;
  /* the same on a narrow card: it can only wrap between terms. `end` is what comes after it, "= 5." */
  const subW = (p, x, end, first) => (first ? [first] : []).concat(subT(p, x), end ? [end] : []).map((t, i, A) => nwE(first && i === 0 ? `${t} ${A[1]}` : t)).filter((t, i) => !(first && i === 1)).join(" ");
  function subBr(z, x){ const [m, n] = z, r = toR(x), a = Math.abs(m), t = a === 1 ? (m < 0 && r.n < 0 ? `(${ratH(r)})` : ratH(r)) : `${vs(a)} × ${numIn(r)}`; return n === 0 ? (m < 0 ? MINUS : "") + t : m < 0 ? n > 0 ? `${vs(n)} ${MINUS} ${t}` : `${MINUS}${t} ${MINUS} ${vs(-n)}` : `${t} ${n < 0 ? MINUS : "+"} ${vs(Math.abs(n))}`; }
  const subF = (f, x) => nwE(`${coeW(f.k, WH)}(${subBr(f.f[0], x)})(${subBr(f.f[1], x)})`), brAt = (f, i, x) => addR(mulR(toR(f.f[i][0]), toR(x)), toR(f.f[i][1]));
  const ptR = q => `<span class="nw">(${ratT(q[0])},\u00a0${ratT(q[1])})</span>`, ptRT = q => `(${ratT(q[0])}, ${ratT(q[1])})`, nP = q => [q[0].v, q[1].v];

  /* ---------------- reading one that has been typed ---------------- */
  function readP(t){
    const bad = { err:"Type an equation such as y = x² − 6x + 5, y = (x − 1)(x − 5) or y = (x − 3)² − 4." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, "").replace(/^y=/, "").replace(/=y$/, "");
    if(!s) return bad; if(/[a-wyz]/.test(s)) return { err:"Use x and y only, with y on its own on one side." }; if(/=/.test(s)) return { err:"Type it as y = …, with y on its own." };
    const K = s.match(/\d+\.?\d*|\.\d+|[x()+\-*/^]/g); if(!K || K.join("") !== s) return bad; let i = 0, big = false; const Z = [toR(0), toR(0), toR(0)], add = (u, v, g) => u.map((r, j) => addR(r, g < 0 ? negR(v[j]) : v[j]));
    const mul = (u, v) => { const o = [0, 0, 0, 0, 0].map(() => toR(0)); u.forEach((r, a) => v.forEach((q, b) => { o[a + b] = addR(o[a + b], mulR(r, q)); })); if(o[3].n || o[4].n){ big = true; return null; } return o.slice(0, 3); }, dec = n => { const d = (n.split(".")[1] || "").length; return d > 3 ? null : rat(+n, 1); };
    const expr = () => { let g = 1; while(K[i] === "+" || K[i] === "-"){ if(K[i] === "-") g = -g; i++; } let v = term(); if(!v) return null; if(g < 0) v = add(Z, v, -1); while(K[i] === "+" || K[i] === "-"){ const o = K[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = add(v, w, o); } return v; };
    const term = () => { let v = pow(); if(!v) return null; while(i < K.length && !"+-)".includes(K[i])){ let op = "*"; if(K[i] === "*" || K[i] === "/") op = K[i++]; const w = pow(); if(!w) return null; if(op === "/"){ if(w[1].n || w[2].n || !w[0].n) return null; v = v.map(r => divR(r, w[0])); } else v = mul(v, w); if(!v) return null; } return v; };
    const pow = () => { let v = atom(); if(!v) return null; if(K[i] === "^"){ i++; const n = K[i++]; if(n === "1") return v; if(n !== "2"){ big = big || /^\d+$/.test(n || ""); return null; } v = mul(v, v); } return v; };
    const atom = () => { const t = K[i]; if(t == null) return null; if(t === "-"){ i++; const v = pow(); return v && add(Z, v, -1); } if(t === "("){ i++; const v = expr(); if(!v || K[i] !== ")") return null; i++; return v; } if(t === "x"){ i++; return [toR(0), toR(1), toR(0)]; } if(/^[\d.]/.test(t)){ const r = dec(t); if(!r) return null; i++; return [r, toR(0), toR(0)]; } return null; };
    const v = expr(); if(!v || i !== K.length) return big ? { err:"That has a power bigger than 2. A parabola has x² and nothing higher." } : bad; if(!v[2].n) return { err:"There is no x² in that, so it isn’t a parabola." };
    const p = { a:v[2], b:v[1], c:v[0] }, two = (s.match(/\(/g) || []).length, form = /\)\^2/.test(s) ? "ver" : /x\(|\)\(|\)\*\(|\)x|\)\*x|x\*\(/.test(s) ? "fac" : "gen"; return { p, form, f:form === "fac" ? facP(p) : null, two };
  }

  /* ---------------- drawing it ---------------- */
  /* the parts of it that are on the plot: [[x, x], …] */
  function cupOn(F, p, a0, b0){
    const h = -p.b.v / (2 * p.a.v), k = p.c.v - p.b.v * p.b.v / (4 * p.a.v), at = y => { const z = (y - k) / p.a.v; return z < 0 ? null : Math.sqrt(z); }, far = at(p.a.v > 0 ? F.y1 : F.y0), near = at(p.a.v > 0 ? F.y0 : F.y1), a = Math.max(F.x0, a0 == null ? -1e9 : a0), b = Math.min(F.x1, b0 == null ? 1e9 : b0); if(far == null) return [];
    return (near ? [[h - far, h - near], [h + near, h + far]] : [[h - far, h + far]]).map(z => [Math.max(z[0], a), Math.min(z[1], b)]).filter(z => z[1] - z[0] > 1e-9);
  }
  function cupS(sp, key, F, p, c, o){
    o = o || {}; const t = o.t == null ? 1 : o.t; if(t <= 0) return; const h = o.from == null ? hxP(p).v : o.from, w = Object.assign({}, o); ["t", "a", "b", "from", "keepOff"].forEach(k => delete w[k]);
    cupOn(F, p, o.a, o.b).forEach(([a, b], j) => {
      if(t < 1){ const m = clamp(h, a, b); a = lerp(m, a, t); b = lerp(m, b, t); } if(b - a < 1e-9) return; const n = 90, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push([F.X(x), F.Y((p.a.v * x + p.b.v) * x + p.c.v)]); }
      sp.push(plS(j ? key + "r" : key, P, c, Object.assign({ sw:lw(), z:2, soft:true, lines:o.keepOff === false ? null : P.filter((q, i) => i % 6 === 0).map((q, i, A) => i ? { x1:A[i - 1][0], y1:A[i - 1][1], x2:q[0], y2:q[1] } : null).filter(Boolean) }, w)));
    });
  }
  function cupLab(sp, key, F, p, h, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.1, w = txW(h, fs), Z = cupOn(F, p, o.a, o.b); if(!Z.length) return; const L = Z[0], R = Z[Z.length - 1], m = hxP(p).v, ends = [[R[1], 1], [L[0], -1]], C = [], up = p.a.v > 0 ? 1 : -1;
    if(o.side < 0) ends.reverse(); ends.forEach(([x1, s], j) => [.96, .86, .74, .6, .46].forEach((z, i) => { const x = lerp(m, x1, z), y = (p.a.v * x + p.b.v) * x + p.c.v, Y = F.Y(y), X = F.X(x) + s * (u * .55 + w / 2), yy = Y + fs * .34, pen = j * 1.2 + i * 1.6 + (X - w / 2 < F.x + 3 || X + w / 2 > F.R - 3 || yy - fs < F.y || yy > F.B - 3 ? 60 : 0); C.push({ x:X, y:yy, pen }, { x:F.X(x) - s * (u * .7 + w / 2), y:yy, pen:pen + 5 }); }));
    /* or over the turn of the curve, on its outside */
    const vy = numP(p, m), V = F.P([m, vy]); C.push({ x:V[0], y:V[1] + up * u * 1.7 + fs * .3, pen:9 + (vy < F.y0 || vy > F.y1 ? 90 : 0) }); C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  const axisS = (sp, key, F, h, o) => { o = o || {}; const L = UP(typeof h === "number" ? rat(h, 1) : h), c = o.c || COL.times; lineS(sp, key, F, L, c, { dash:"8 6", sw:Math.max(2.4, G.u * .15), t:o.t, from:o.from == null ? 0 : o.from, o:o.o, z:1 }); if(o.lab !== false && (o.t == null || o.t >= .9)) eqLabS(sp, key + "l", F, L, o.lab || `~${o.x || "x"}~ = ${ratT(L.k)}`, c, { at:o.at || [.95, .05, .86, .14, .74, .26], pri:o.pri || 7, o:o.o }); };
  function halfS(sp, key, F, x1, x2, y, o){
    /* a number under the x-axis would look like one of the axis numbers, so on the axis it always goes above */
    o = o || {}; if(y === 0 && !o.dy) o = Object.assign({}, o, { up:true }); const u = G.u, c = o.c || COL.times, m = (x1 + x2) / 2, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, dy = (o.dy || 0) * u, Y = F.Y(y) + dy, M = F.X(m), w = Math.abs(F.X(x2) - F.X(x1)) / 2, fs = o.fs || u * .98, d = o.h == null ? null : o.h; if(t <= 0 || w < 3) return;
    [-1, 1].forEach((s, i) => { sp.push(linS(key + i, [M, Y], [M + s * w * t, Y], c, { sw:Math.max(2.2, u * .14), o:op, h0:false, h1:w * t > u * .8, z:3 })); if(d && t >= .9 && w > txW(d, fs) + u * .7){ const x = M + s * w / 2, up = o.up ? -1 : 1, W = txW(d, fs); sp.push(txS(key + "t" + i, x, Y + (up > 0 ? fs * 1.05 : -fs * .42), d, { fs, c, o:op * seg(t, .9, 1), pri:6, alts:[{ x, y:Y + (up > 0 ? -fs * .42 : fs * 1.05), pen:y === 0 && !o.dy ? 9 : 2 }, { x, y:Y + (up > 0 ? fs * 2 : -fs * 1.4), pen:4 }, { x:x + s * W * .6, y:Y + (up > 0 ? fs * 1.05 : -fs * .42), pen:4 }] })); } });
  }


  /* ================= relate/rings.js: circles, powers, hyperbolas and exponentials, and where a line meets a curve, exactly (Linear and Non-linear series, 25 Dec 2026) =================
     After util.js, bits.js, stage.js, graph.js, plane.js, lines.js, forms.js, steps.js and para.js.
     A curve is one of
       CIR(a, b, r2)      (x − a)² + (y − b)² = r2        POW(k, n, b, c)   y = k(x − b)ⁿ + c, n from 2
       HYP(k, b, c)       y = k/(x − b) + c                EXP(a, k, c, back) y = k × aˣ + c, or a⁻ˣ when back is true
       PAR(p)             a parabola from PQ in para.js    LIN(L)            a line from lines.js
     and
       valK(K, x) its height there (NaN when there is none) · fitsK(K, [x, y]) is the point on it · sumK(K, p) the left side of a circle's equation at a point
       cvH(K, o), cvT(K, o) its equation as HTML and for the board.  o = { col: centre blue, r² teal, k purple, c orange; flip: 5 − x; bare: only what y is equal to; pg:true x + y = 5 for a line; cf:true 4 − x² (or K.cf) }
       genCH(K), genCT(K) a circle multiplied out: x² + y² − 6x + 4y − 3 = 0, cirOf(D, E, F) back again
       rootH(n), rootT(n) the root of a number, simplest: 5, 2√5, √13 · rootW(n) "2√5, about 4.5"
       kindK(K) "circle" "parabola" "cubic" "power" "hyperbola" "exponential" "line" · KINDW its words · inBr(html) tall brackets round a fraction (needs the CSS for .bb)
       gridOn(K, w) its whole-number points in a window
       meetK(K, L) where a line meets a circle, parabola or hyperbola: { p the equation in x as PQ, n how many, r the x values or null, v as numbers, pts, sd }
       readK("(x − 3)² + (y + 2)² = 16") → { K } or { err }: circles (either form), lines, powers, parabolas, k/x and aˣ
     Drawing (F from planeF)
       curveK(sp, key, F, K, colour, o) only the part on the plane.  o = { t 0 to 1 how much is drawn, from: the x (or the angle, in turns) it grows from, a, b from where to where, sw, dash, o, z, off:true labels may cross it }
       labK(sp, key, F, K, words, colour, o) its equation beside it, where it covers no curve (o.avoid: other curves to keep off; it is left out when there is no clean place) · miniK(K, o) a small plane with the curve on it, as svg, to choose from */
  const nm_ = v => typeof v === "object" ? v.v : v;
  const CIR = (a, b, r2) => ({ t:"cir", a:nm_(a), b:nm_(b), r2:nm_(r2) }), POW = (k, n, b, c) => ({ t:"pow", k, n, b:b || 0, c:c || 0 }), HYP = (k, b, c) => ({ t:"hyp", k, b:b || 0, c:c || 0 }), EXP = (a, k, c, back) => ({ t:"exp", a, k:k == null ? 1 : k, c:c || 0, back:!!back }), PAR = p => ({ t:"par", p }), LIN = L => ({ t:"lin", L });
  const sameK = (A, B) => cvH(A) === cvH(B);
  function valK(K, x){
    switch(K.t){ case "pow": return r6(K.k * Math.pow(x - K.b, K.n) + K.c); case "hyp": return Math.abs(x - K.b) < 1e-12 ? NaN : r6(K.k / (x - K.b) + K.c); case "exp": return r6(K.k * Math.pow(K.a, K.back ? -x : x) + K.c); case "par": return numP(K.p, x); case "lin": return K.L.k ? NaN : yOf(K.L, x); } return NaN;
  }
  const sumK = (K, p) => r6((p[0] - K.a) * (p[0] - K.a) + (p[1] - K.b) * (p[1] - K.b)), fitsK = (K, p) => K.t === "cir" ? Math.abs(sumK(K, p) - K.r2) < 1e-6 : K.t === "lin" && K.L.k ? Math.abs(p[0] - K.L.k.v) < 1e-9 : K.t === "exp" ? Math.abs(K.k * Math.pow(K.a, K.back ? -p[0] : p[0]) + K.c - p[1]) < 1e-9 : Math.abs(valK(K, p[0]) - p[1]) < 1e-5;
  const kindK = K => K.t === "cir" ? "circle" : K.t === "par" ? "parabola" : K.t === "hyp" ? "hyperbola" : K.t === "exp" ? "exponential" : K.t === "lin" ? "line" : K.n === 2 ? "parabola" : K.n === 3 ? "cubic" : "power";
  const KINDW = { circle:"a circle", parabola:"a parabola", cubic:"a cubic curve", power:"a power curve", hyperbola:"a hyperbola", exponential:"an exponential curve", line:"a straight line" };

  /* ---------------- writing them ---------------- */
  PWr.H.te = s => `<span class="cT">${s}</span>`; PWr.T.te = s => `[t]${s}[/]`;
  /* brackets as tall as what is in them (the page needs .bb) */
  const inBr = h => /class="fr"/.test(h) ? `<span class="bb">(</span>${h}<span class="bb">)</span>` : `(${h})`;
  function cvW(K, o, key){
    o = o || {}; const { W, s, pu, or, bl, te } = PWr[key], H = key === "H", id = z => z, cp = o.col ? pu : id, co = o.col ? or : id, cb = o.col ? bl : id, ct = o.col ? te : id, X = W.v(o.x || "x"), Y = W.v(o.y || "y"), N = v => W.n(absR(toR(v))), S = v => v < 0 ? MINUS : "+", tail = (v, f) => v ? ` ${f(`${S(v)} ${N(v)}`)}` : "";
    const br = (V, a, f) => a ? inBr(`${V} ${a < 0 ? "+" : MINUS} ${f(N(a))}`) : V, y = z => o.bare ? z : `${Y} = ${z}`;
    if(K.t === "cir") return `${br(X, K.a, cb)}${s("2")} + ${br(Y, K.b, cb)}${s("2")} = ${ct((K.r2 < 0 ? MINUS : "") + N(K.r2))}`;
    if(K.t === "lin") return (o.pg || K.pg) && !K.L.k && Math.abs(K.L.m.v) === 1 ? `${X} ${K.L.m.v < 0 ? "+" : MINUS} ${Y} = ${(z => (z < 0 ? MINUS : "") + N(z))(K.L.m.v < 0 ? K.L.c.v : -K.L.c.v)}` : (z => o.bare ? z.slice(z.indexOf(" = ") + 3) : z)(eqParts(K.L, Object.assign({ flip:K.L.m && K.L.m.v < 0 && K.L.c.v > 0 }, o), W));
    const cf = (o.cf || K.cf) && (K.t === "par" ? K.p.a.n < 0 && !K.p.b.n && K.p.c.n > 0 : K.t === "pow" && K.k < 0 && K.c > 0 && !K.b), bk = v => Math.abs(v) === 1 ? "" : N(v);
    if(cf) return y(K.t === "par" ? `${N(K.p.c.v)} ${MINUS} ${bk(K.p.a.v)}${X}${s("2")}` : `${N(K.c)} ${MINUS} ${bk(K.k)}${X}${s(String(K.n))}`);
    if(K.t === "par") return y(gpW(K.p, o, key));
    if(K.t === "pow") return y(cp(coeW(toR(K.k), W)) + br(X, K.b, cb) + s(String(K.n)) + tail(K.c, co));
    if(K.t === "hyp"){ const d = br(X, K.b, cb).replace(/^(?:<span class="bb">)?\((?:<\/span>)?(.*?)(?:<span class="bb">)?\)(?:<\/span>)?$/, H ? "$1" : "($1)"), n = N(K.k); return y((K.k < 0 ? MINUS : "") + (H ? FR(cp(n), d) : `${cp(n)}/${d}`) + tail(K.c, co)); }
    const p = s((K.back ? MINUS : "") + (H ? X : (o.x || "x"))); return y((K.k === 1 ? "" : K.k === -1 ? MINUS : (K.k < 0 ? MINUS : "") + cp(N(K.k)) + " × ") + (toR(K.a).d === 1 ? N(K.a) : `(${N(K.a)})`) + p + tail(K.c, co));
  }
  const cvH = (K, o) => nwE(cvW(K, o, "H")), cvT = (K, o) => cvW(K, o, "T");
  /* a circle multiplied out, and back */
  const genD = K => [r6(-2 * K.a), r6(-2 * K.b), r6(K.a * K.a + K.b * K.b - K.r2)], cirOf = (D, E, F) => CIR(r6(-D / 2), r6(-E / 2), r6(D * D / 4 + E * E / 4 - F));
  function genKW(K, key, o){ o = o || {}; const { W, s } = PWr[key], [D, E, F] = genD(K), N = v => W.n(absR(toR(v))), X = W.v("x"), Y = W.v("y"), t = (v, z) => v ? ` ${v < 0 ? MINUS : "+"} ${z && Math.abs(v) === 1 ? "" : N(v)}${z}` : ""; return o.grp ? `${X}${s("2")}${t(D, X)} + ${Y}${s("2")}${t(E, Y)}${o.lhs ? "" : ` = ${F > 0 ? MINUS : ""}${N(F)}`}` : `${X}${s("2")} + ${Y}${s("2")}${t(D, X)}${t(E, Y)}${t(F, "")} = 0`; }
  const genCH = (K, o) => nwE(genKW(K, "H", o)), genCT = K => genKW(K, "T");
  /* a root in its simplest form */
  function rootP(n){ const r = toR(n), k = Math.round(Math.sqrt(r.n)), q = Math.round(Math.sqrt(r.d)); if(k * k === r.n && q * q === r.d) return { v:rat(k, q) }; if(q * q !== r.d) return { raw:r }; let s = 1, m = r.n; for(let i = 2; i * i <= m; i++) while(m % (i * i) === 0){ m /= i * i; s *= i; } return { s, m, d:q }; }
  const rootH = n => { const z = rootP(n); return z.v ? ratH(z.v) : z.raw ? RAD(ratT(z.raw)) : (t => z.d === 1 ? t : FR(t, z.d))((z.s === 1 ? "" : vs(z.s)) + RAD(vs(z.m))); };
  const rootT = n => { const z = rootP(n); return z.v ? ratT(z.v) : z.raw ? `√{${ratT(z.raw)}}` : (z.s === 1 ? "" : vs(z.s)) + `√{${vs(z.m)}}` + (z.d === 1 ? "" : "/" + z.d); }, niceR = n => !!rootP(n).v, aboutR = (n, d) => vs(Math.sqrt(nm_(n)), d == null ? 1 : d), rootW = n => niceR(n) ? rootH(n) : `${rootH(n)}, about ${aboutR(n)}`;
  /* whole-number points on it */
  function gridOn(K, w){
    const L = [], x0 = Math.ceil(w.x0), x1 = Math.floor(w.x1), y0 = Math.ceil(w.y0), y1 = Math.floor(w.y1); for(let x = x0; x <= x1; x++){ if(K.t === "cir"){ for(let y = y0; y <= y1; y++) if(fitsK(K, [x, y])) L.push([x, y]); } else { const y = valK(K, x); if(isFinite(y) && isInt(y) && fitsK(K, [x, Math.round(y)]) && y >= y0 && y <= y1) L.push([x, Math.round(y)]); } } return L;
  }

  /* ---------------- where a line meets it ---------------- */
  function meetK(K, L){
    const m = L.m, c = L.c, T = toR; let p; if(K.t === "cir"){ const a = T(K.a), d = subR(c, T(K.b)); p = { a:addR(T(1), mulR(m, m)), b:mulR(T(2), subR(mulR(m, d), a)), c:subR(addR(mulR(a, a), mulR(d, d)), T(K.r2)) }; } else if(K.t === "hyp") p = { a:m, b:c, c:T(-K.k) }; else { const q = K.t === "par" ? K.p : PQ(K.k, -2 * K.k * K.b, K.k * K.b * K.b + K.c); p = { a:q.a, b:subR(q.b, m), c:subR(q.c, c) }; }
    const z = zerP(p); return { p, n:z.n, r:z.r, v:z.v, sd:z.sd, pts:z.v.map(x => [r6(x), r6(m.v * x + c.v)]), D:discP(p) };
  }

  /* ---------------- reading one that has been typed ---------------- */
  function readK(t){
    const bad = { err:"Type an equation, such as x² + y² = 25, (x − 3)² + (y + 2)² = 16 or y = 2x³ − 1." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, d => "^" + [...d].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")).replace(/⁻ˣ/g, "^-x").replace(/ˣ/g, "^x").replace(/½/g, "(1/2)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/⅓/g, "(1/3)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, ""); if(!s) return bad;
    if(/[a-wz]/.test(s)) return { err:"Use x and y only." }; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return { err:"It needs an equals sign, such as x² + y² = 25." }; if(two[1] === "y"){ two.reverse(); s = two.join("="); }
    let m = s.match(/^y=(-?)(?:(\d+(?:\.\d+)?)(?:\*|(?=\()))?(\d+(?:\.\d+)?|\((?:1\/\d+|\d+(?:\.\d+)?)\))\^\(?(-?)x\)?([+-]\d+(?:\.\d+)?)?$/); if(m){ const z = m[3].replace(/[()]/g, "").split("/"), a = z[1] ? +z[0] / +z[1] : +z[0], k = (m[1] ? -1 : 1) * (m[2] == null ? 1 : +m[2]); return a > 0 && a !== 1 && k ? { K:EXP(a, k, m[5] ? +m[5] : 0, !!m[4]) } : { err:"The base has to be positive, and not 1." }; }
    m = s.match(/^y=(-?\d+(?:\.\d+)?)\/(?:x|\(x([+-]\d+(?:\.\d+)?)\))([+-]\d+(?:\.\d+)?)?$/); if(m) return +m[1] ? { K:HYP(+m[1], m[2] ? -m[2] : 0, m[3] ? +m[3] : 0) } : bad; m = s.match(/^(?:x\*?y|y\*?x)=(-?\d+(?:\.\d+)?)$/); if(m && +m[1]) return { K:HYP(+m[1]) };
    if(/\/\(?-?x|\/\(\d*x/.test(s)) return { err:"Type it as y = 6/x, y = 6/(x − 2) or y = 6/x + 1." };
    /* anything else is multiplied out: { "2,0": 1, "0,2": 1, "0,0": −25 } */
    let big = false; const mk = (v, k) => new Map([[k || "0,0", v]]), add = (A, B, g) => { const R = new Map(A); B.forEach((v, k) => R.set(k, addR(R.get(k) || toR(0), g < 0 ? negR(v) : v))); return R; }, mul = (A, B) => { const R = new Map(); A.forEach((v, k) => B.forEach((w, j) => { const [a, b] = k.split(",").map(Number), [c, d] = j.split(",").map(Number); if(a + c > 9 || b + d > 2) big = true; const z = [a + c, b + d].join(); R.set(z, addR(R.get(z) || toR(0), mulR(v, w))); })); return R; };
    const side = src => {
      const Q = src.match(/\d+\.?\d*|\.\d+|[xy()+\-*/^]/g); if(!Q || Q.join("") !== src) return null; let i = 0; const cst = M => [...M].every(([k, v]) => k === "0,0" || !v.n) ? M.get("0,0") || toR(0) : null;
      const expr = () => { let g = 1; while(Q[i] === "+" || Q[i] === "-"){ if(Q[i] === "-") g = -g; i++; } let v = term(); if(!v) return null; if(g < 0) v = add(new Map(), v, -1); while(Q[i] === "+" || Q[i] === "-"){ const o = Q[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = add(v, w, o); } return v; };
      const term = () => { let v = pow(); if(!v) return null; while(i < Q.length && !"+-)".includes(Q[i])){ let op = "*"; if(Q[i] === "*" || Q[i] === "/") op = Q[i++]; const w = pow(); if(!w) return null; if(op === "/"){ const d = cst(w); if(!d || !d.n) return null; v = mul(v, mk(rat(d.d, d.n))); } else v = mul(v, w); if(big) return null; } return v; };
      const pow = () => { let v = atom(); if(!v) return null; if(Q[i] === "^"){ i++; const n = +Q[i++]; if(!isInt(n) || n < 1 || n > 9) { big = big || n > 9; return null; } const b = v; for(let j = 1; j < n; j++){ v = mul(v, b); if(big) return null; } } return v; };
      const atom = () => { const t = Q[i]; if(t == null) return null; if(t === "-"){ i++; const v = pow(); return v && add(new Map(), v, -1); } if(t === "("){ i++; const v = expr(); if(!v || Q[i] !== ")") return null; i++; return v; } if(t === "x" || t === "y"){ i++; return mk(toR(1), t === "x" ? "1,0" : "0,1"); } if(/^[\d.]/.test(t)){ i++; if((t.split(".")[1] || "").length > 3) return null; return mk(rat(+t, 1)); } return null; };
      const v = expr(); return v && i === Q.length ? v : null;
    };
    const A = side(two[0]), B = A && side(two[1]); if(!A || !B) return big ? { err:"That goes past the powers this tool draws: up to x⁹, and up to y²." } : bad;
    const M = add(A, B, -1), g = (a, b) => M.get([a, b].join()) || toR(0), on = [...M].filter(([k, v]) => v.n).map(([k]) => k); if(!on.some(k => k !== "0,0")) return bad;
    if(g(0, 2).n){
      if(on.some(k => !["2,0", "0,2", "1,0", "0,1", "0,0"].includes(k))) return { err:"That has y² in it but it isn’t a circle: a circle has only x², y², x, y and a number." };
      if(!eqR(g(2, 0), g(0, 2))) return { err:"That isn’t a circle: x² and y² need the same number in front, with the same sign." };
      const k = g(0, 2), d = r => divR(r, k).v; return { K:cirOf(d(g(1, 0)), d(g(0, 1)), d(g(0, 0))), gen:/\(/.test(s) ? false : !!(g(1, 0).n || g(0, 1).n) };
    }
    if(on.some(k => k.endsWith(",1") && k !== "0,1")) return { err:"That has x and y multiplied together. Try y = 6/x." }; const k = g(0, 1); if(!k.n){ if(on.every(z => z === "1,0" || z === "0,0")) return { K:LIN(UP(negR(divR(g(0, 0), g(1, 0))))) }; return { err:"There is no y in that." }; }
    const c = [...Array(10).keys()].map(i => negR(divR(g(i, 0), k))), n = c.reduce((a, r, i) => r.n ? i : a, 0); if(n < 2) return { K:LIN({ m:c[1], c:c[0] }) }; if(n === 2 && !(c[1].n === 0) && !/\^2/.test(s.replace(/x\^2/g, ""))) return { K:PAR({ a:c[2], b:c[1], c:c[0] }) };
    /* is it k(x − b)ⁿ + c? */
    const K0 = c[n].v, b = -c[n - 1].v / (n * K0), q = POW(K0, n, r6(b), 0); q.c = r6(c[0].v - valK(q, 0)); if([-3, -2, -1, .5, 1, 2, 3].every(x => Math.abs(valK(q, x) - c.reduce((a, r, i) => a + r.v * Math.pow(x, i), 0)) < 1e-4)) return { K:q }; return n === 2 ? { K:PAR({ a:c[2], b:c[1], c:c[0] }) } : { err:"This tool draws powers such as y = 2x³ − 1 and y = (x − 2)⁴, but not a mixture of powers." };
  }

  /* ---------------- drawing them ---------------- */
  /* the parts of a curve that are on the plane, each a list of points [x, y] */
  function runsK(F, K, a0, b0, n){
    n = n || 96; if(K.t === "cir"){ const r = Math.sqrt(Math.max(0, K.r2)), N = n * 2, out = []; let cur = null; if(!r) return []; const s = a0 == null ? 0 : a0, e = b0 == null ? 1 : b0; for(let i = 0; i <= N; i++){ const w = lerp(s, e, i / N) * 2 * Math.PI, p = [K.a + r * Math.cos(w), K.b + r * Math.sin(w)]; if(p[0] > F.x0 && p[0] < F.x1 && p[1] > F.y0 && p[1] < F.y1){ if(!cur) out.push(cur = []); cur.push(p); } else cur = null; } return out.filter(c => c.length > 1); }
    if(K.t === "lin" && K.L.k){ const x = K.L.k.v; return x > F.x0 && x < F.x1 ? [[[x, F.y0], [x, F.y1]]] : []; }
    const f = x => valK(K, x), a = Math.max(F.x0, a0 == null ? -1e9 : a0), b = Math.min(F.x1, b0 == null ? 1e9 : b0), D = K.t === "hyp" && K.b > a && K.b < b ? [[a, K.b - 1e-6], [K.b + 1e-6, b]] : [[a, b]], ok = x => { const y = f(x); return isFinite(y) && y <= F.y1 && y >= F.y0; }, out = [];
    D.forEach(([p, q]) => { if(q - p < 1e-9) return; const N = 260, X = [...Array(N + 1).keys()].map(i => lerp(p, q, i / N)); let s = null; const edge = (i, o) => { let u = i, v = o; for(let j = 0; j < 30; j++){ const m = (u + v) / 2; if(ok(m)) u = m; else v = m; } return u; };
      for(let i = 0; i <= N; i++){ const y = ok(X[i]); if(y && s == null) s = i ? edge(X[i], X[i - 1]) : X[0]; if(s != null && (!y || i === N)){ const e = y ? X[i] : edge(X[i - 1], X[i]); if(e - s > 1e-9){ const P = []; for(let j = 0; j <= n; j++){ const x = lerp(s, e, j / n); P.push([x, f(x)]); } out.push(P); } s = null; } } });
    return out;
  }
  function curveK(sp, key, F, K, c, o){
    o = o || {}; const t = o.t == null ? 1 : o.t; if(t <= 0) return; const w = Object.assign({}, o); ["t", "a", "b", "from", "off"].forEach(k => delete w[k]); let a = o.a, b = o.b;
    if(t < 1){ if(K.t === "cir"){ a = o.from || 0; b = a + t; } else { const m = clamp(o.from == null ? 0 : o.from, F.x0, F.x1); a = lerp(m, Math.max(F.x0, a == null ? -1e9 : a), t); b = lerp(m, Math.min(F.x1, b == null ? 1e9 : b), t); } }
    runsK(F, K, a, b).forEach((R, j) => { const P = R.map(p => F.P(p)); sp.push(plS(j ? key + "~" + j : key, P, c, Object.assign({ sw:lw(), z:2, soft:true, lines:o.off ? null : P.filter((q, i) => i % 6 === 0 || i === P.length - 1).map((q, i, A) => i ? { x1:A[i - 1][0], y1:A[i - 1][1], x2:q[0], y2:q[1] } : null).filter(Boolean) }, t < 1 ? { fi:[0, .01] } : {}, w))); });
  }
  /* the equation goes where it covers no curve (o.avoid: other curves to keep off). If there is no such place it is left out: the card and the working have it. */
  function labK(sp, key, F, K, h, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.08, w = txW(h, fs), R = runsK(F, K, o.a, o.b), C = []; if(!R.length) return; const cir = K.t === "cir", cc = cir && F.P([K.a, K.b]), { ax, ay } = axAt(F), Q = R.concat(...(o.avoid || []).map(k => runsK(F, k))).map(L => L.map(p => F.P(p))), g = u * .28;
    const hits = (x, y) => { const a = x - w / 2 - g, b = x + w / 2 + g, t = y - fs * .86 - g, d = y + fs * .26 + g; return Q.some(L => { for(let i = 1; i < L.length; i++){ const n = Math.max(1, Math.ceil(dist(L[i - 1], L[i]) / 6)); for(let k = 0; k <= n; k++){ const px = lerp(L[i - 1][0], L[i][0], k / n), py = lerp(L[i - 1][1], L[i][1], k / n); if(px > a && px < b && py > t && py < d) return true; } } return false; }); };
    R.forEach((L, j) => (cir ? [.12, .38, .88, .62, .2, .3, .7, .8, .04, .46, .16, .34, .84, .66, .92, .58] : [.94, .06, .84, .16, .72, .28, .6, .4, .89, .11, .78, .22]).forEach((z, i) => { const n = L.length - 1, k = clamp(Math.round(z * n), 1, n - 1), P = F.P(L[k]), A = F.P(L[k - 1]), B = F.P(L[k + 1]), d = dist(A, B) || 1, N = [-(B[1] - A[1]) / d, (B[0] - A[0]) / d];
      [1, -1].forEach(s => [0, .9].forEach(m => { const q = [N[0] * s, N[1] * s], r = Math.abs(q[0]) * w / 2 + Math.abs(q[1]) * fs * .45 + u * (.6 + m), x = P[0] + q[0] * r, y = P[1] + q[1] * r + fs * .33, inn = cir && dist([x, y], cc) < dist(P, cc); if(x - w / 2 < F.x + 3 || x + w / 2 > F.R - 3 || y - fs < F.y || y > F.B - 3 || hits(x, y)) return; C.push({ x, y, pen:i * 1.2 + j * 1.2 + m * 2 + (inn ? 5 : 0) + (ax > x - w / 2 - 2 && ax < x + w / 2 + 2 ? 4 : 0) + (ay > y - fs && ay < y + fs * 1.3 ? 4 : 0) }); })); }));
    if(!C.length) return; C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1, 14), z:3, drop:true }, o.fx || {})));
  }
  /* a small plane to choose from */
  function miniK(K, o){
    o = o || {}; const W = 150, H = 112, w = o.win || { x0:-6.7, x1:6.7, y0:-5, y1:5 }, F = plotF({ x:0, y:0, w:W, h:H }, w), n = v => v.toFixed(1); let g = ""; for(let x = Math.ceil(w.x0); x <= w.x1; x++) g += `M${n(F.X(x))} 0V${H}`; for(let y = Math.ceil(w.y0); y <= w.y1; y++) g += `M0 ${n(F.Y(y))}H${W}`;
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" fill="#fff"/><path d="${g}" stroke="#eef2f7" stroke-width="1"/><path d="M0 ${n(F.Y(0))}H${W}M${n(F.X(0))} 0V${H}" stroke="${COL.soft}" stroke-width="1.4"/>${runsK(F, K, null, null, 60).map(R => `<path d="${R.map((p, i) => `${i ? "L" : "M"}${n(F.X(p[0]))} ${n(F.Y(p[1]))}`).join("")}" fill="none" stroke="${o.c || COL.tealD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</svg>`;
  }


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const x_ = LV("x"), y_ = LV("y"), n_ = LV("n"), k_ = LV("k"), b_ = LV("b"), c_ = LV("c"), eq = h => `<span class="nw eqn">${h}</span>`, TE = x => `<b class="cT">${x}</b>`, BL = x => `<b class="cStart">${x}</b>`, X2 = `${x_}<sup>2</sup>`, Y2 = `${y_}<sup>2</sup>`, OX = `${O(X2)}`, SUM = `${X2} + ${Y2}`;
  const N_ = v => ratH(toR(v)), T_ = v => ratT(toR(v)), xE = v => eq(`${x_} = ${T_(v)}`), yE = v => eq(`${y_} = ${T_(v)}`), PH = (a, b) => ptR([toR(a), toR(b)]), PP = p => PH(p[0], p[1]);
  const uniq = o => o.filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i), three = o => uniq(o).slice(0, 3), pl = (n, one, many) => `${vs(n)} ${n === 1 ? one : many}`, axX = `<span class="nw">x-axis</span>`, axY = `<span class="nw">y-axis</span>`, NUMW = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen"];
  /* a number put in and squared: (−3)² + 2² */
  const sq1 = v => `${numIn(toR(v))}<sup>2</sup>`, sqs = p => `${sq1(p[0])} + ${sq1(p[1])}`, near = (a, b) => a && Math.abs(a[0] - b[0]) < .26 && Math.abs(a[1] - b[1]) < .26;
  const cE = r2 => eq(`${SUM} = ${N_(r2)}`), rW = r2 => niceR(r2) ? N_(Math.sqrt(r2)) : `${rootH(r2)}, about ${aboutR(r2)}`;
  function stepsFor(add0, q, R, set){
    /* the right answer isn't always first: mixed up, but in the same order every time for the same question */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    ({ tower:stepsFar, read:stepsRead, thru:stepsThru, cen:stepsCen, rcen:stepsRcen, gen:stepsGen, hand:stepsHand, pow:stepsPow, find:stepsFind, feat:stepsFeat, radar:stepsMeet, meet:stepsMeet }[q.kind])(add, q, R, set);
  }

  /* ---------------- tab 1: one distance ---------------- */
  /* is it inside, on or outside? The number on the left is compared with the number on the right */
  function inAsk(p, r2, W, ms){ const v = r6(p[0] * p[0] + p[1] * p[1]), ok = Math.abs(v - r2) < 1e-9 ? "on" : v < r2 ? "in" : "out", yes = `${eq(`${sqs(p)} = ${T_(v)}`)}, which is ${ok === "on" ? `exactly ${T_(r2)}` : ok === "in" ? `less than ${T_(r2)}` : `more than ${T_(r2)}`}. It is ${isInt(Math.sqrt(v)) ? "" : "about "}${aboutR(v)} from the centre.`, no = `Work out ${eq(sqs(p))} and compare it with ${T_(r2)}.`; return { ms:ms || 900, keep:true, ok, opts:[["in", W[0]], ["on", W[1]], ["out", W[2]]], why:Object.fromEntries(["in", "on", "out"].map(k => [k, k === ok ? yes : no])) }; }
  const IOO = ["Inside the circle", "On the circle", "Outside the circle"];
  function whatStep(add, r2, q, t){ const big = r2 !== 100, n2 = big ? r6(r2 * 4) : r2 / 4, bad = big ? r6(r2 * 2) : r2 / 2, rt = Math.sqrt(n2); add("what", "What if…?", big ? `The distance is twice as far.` : `The distance is half as far.`, { dur:900, ask:{ ms:1500, q:t, ok:"a", opts:three([["a", cE(n2)], ["b", cE(bad)], isInt(rt * 2) ? ["c", cE(rt)] : ["d", cE(r6(r2 + 2))]]), why:{ a:big ? `Yes: the radius is squared, so twice the radius makes that number 4 times as big.` : `Yes: the radius is squared, so half the radius makes that number a quarter of what it was.`, b:big ? `That doubles the number on the right, but the radius is squared. What is ${eq(`(2${LV("r")})<sup>2</sup>`)}?` : `That halves the number on the right, but the radius is squared.`, c:`That is the radius. The number on the right is the radius squared.`, d:`Square the new radius.` } }, w:[{ h:cE(n2), gate:"what" }] }); }
  function stepsFar(add, q, R, set){
    const s = FAR[q.id], { r2, all, tri:t, x2, y2 } = R, r = q.r, at = q.at, half = R.g1 < 1, rk = at ? `${eq(rootH(r2))} km` : `${T_(r)} km`, o2 = all.find(z => r6(z[0] + z[1]) !== r6(t[0] + t[1])), E = cE(r2), n = all.length, m = all.find(p => p[0] < 0 && p[1] > 0 && Math.abs(p[0]) !== t[0]) || all.find(p => p[0] < 0 && p[1] > 0);
    add("try", "Find some", at ? `Click a place that is exactly as far from ${s.at} as ${s.pl} is. ${cap(s.pl)} is at ${PP(at)}. Where else?` : half ? `Click a place that is exactly ${T_(r)} km from ${s.at}. Each click goes to the nearest half.` : `Click a place that is exactly ${T_(r)} km from ${s.at}. Some of them are easy. Are there any others?`, { dur:900, side:tryCard, sideKey:"try", hands:true });
    add("same", "What do they share?", `${at ? `${cap(s.pl)} is at` : "One of them is"} ${PP(t)}: go ${T_(t[0])} across and ${T_(t[1])} up, and there is a right-angled triangle.`, { dur:1000, ask:{ ms:1500, q:`Which one is true at all ${NUMW[n] || n} of these places?`, ok:"a", opts:[["a", E], ["b", eq(`${x_} + ${y_} = ${N_(r6(t[0] + t[1]))}`)], ["c", at ? eq(`${SUM} = ${rootH(r2)}`) : cE(r)]], why:{ a:`Yes: ${eq(`${sqs(t)} = ${N_(r2)}`)}, and ${eq(`${sqs(m)} = ${N_(r2)}`)} too. It is Pythagoras’ theorem, with the distance as the longest side.${at ? ` So the distance is ${eq(rootH(r2))} km, about ${aboutR(r2)} km.` : ""}`, b:`It is true at ${PP(t)}. Try ${PP(at || half ? o2 : [r, 0])}.`, c:`${eq(`${sqs(t)}`)} is ${N_(r2)}. The distance is ${eq(at ? rootH(r2) : N_(r))}, and its square is ${N_(r2)}.` } }, w:[{ h:eq(at ? `${sqs(t)} = ${N_(r2)}` : `${sqs(t)} = ${sq1(r)}`), gate:"same" }, { h:E, gate:"same" }] });
    add("ring", "And all the others", `They don’t have to be whole numbers. Every point ${rk} away fits the equation, and all of them together make the circle.`, { dur:4200, lin:true, say:`${eq(`${O(X2)} + ${PU(Y2)} = ${TE(N_(r2))}`)}<br><small>centre (0, 0), radius ${at ? eq(rootH(r2)) : T_(r)}</small>`, w:[SENT(`A circle: centre (0, 0), radius ${at ? rW(r2) : T_(r)}`)] });
    add("two", `Go to ${xE(x2)}`, `Put ${xE(x2)} into the equation: ${eq(`${x2}<sup>2</sup> + ${Y2} = ${N_(r2)}`)}.`, { dur:900, ask:{ ms:1300, keep:true, q:`How many places on the circle have ${xE(x2)}?`, ok:"2", opts:[["2", "Two"], ["1", "One"], ["0", "None"]], why:{ 2:`Yes: ${eq(`${Y2} = ${N_(y2)}`)}, so ${y_} is ${eq(`${rootH(y2)}`)} or ${eq(MINUS + rootH(y2))}: about ${aboutR(y2)} up, and about ${aboutR(y2)} down.`, 1:`Look below the ${axX} too. A negative number squared is positive.`, 0:`${eq(`${Y2} = ${N_(y2)}`)}. The numbers aren’t whole, but the places are there.` } }, w:[{ h:eq(`${Y2} = ${N_(y2)}`), gate:"two" }, { h:eq(`${y_} = ±${rootH(y2)}`), gate:"two" }] });
    add("in", "Inside or outside?", `Every point has its own ${eq(SUM)}. Work it out for this one.`, { dur:900, ask:Object.assign({ q:s.ask(PP(q.p)) }, inAsk(q.p, r2, s.o)), w:[{ h:eq(`${sqs(q.p)} = ${R.pv}`), gate:"in" }] });
    if(set.what) whatStep(add, r2, q, `${at ? s.dblAs : s.dbl(T_(r === 10 ? 5 : r * 2))} What is the equation?`);
    add("live", "Explore", `Drag the point. What does ${eq(SUM)} do as it gets further from the centre? Which numbers on the right have whole-number places?`, { side:discCard, sideKey:"live" });
  }
  /* the equation the way the question gives it */
  function readE(q){ const r2 = q.r2; return q.fm === "swap" ? eq(`${N_(r2)} = ${SUM}`) : q.fm === "k" ? eq(`${q.k}${X2} + ${q.k}${Y2} = ${N_(r6(q.k * r2))}`) : q.fm === "y2" ? eq(`${Y2} = ${N_(r2)} ${MINUS} ${X2}`) : q.fm === "z0" ? eq(`${SUM} ${MINUS} ${N_(r2)} = 0`) : cE(r2); }
  function stepsRead(add, q, R, set){
    const { r2, r } = R, E = readE(q), raw = q.fm === "k" ? r6(q.k * r2) : r2, rr = niceR(r2), P4 = rr ? [[r, 0], [-r, 0], [0, r], [0, -r]].map(PP).join(", ") : `${rootH(r2)} along each axis, both ways`;
    if(["k", "y2", "z0"].includes(q.fm)) add("tidy", "Write it the usual way", q.fm === "k" ? `${X2} and ${Y2} have the same number in front, so divide both sides by ${q.k}.` : q.fm === "y2" ? `Add ${X2} to both sides.` : `Add ${N_(r2)} to both sides.`, { dur:1000, say:`${E}<br>${cE(r2)}`, w:[{ h:E }, { h:cE(r2) }] });
    add("r", "Find the radius", `${eq(SUM)} is the distance from (0, 0), squared. So the centre is (0, 0), and the number on the right is ${eq(`${LV("r")}<sup>2</sup>`)}.`, { dur:900, ask:{ ms:1000, q:"What is the radius?", ok:"a", opts:three([["a", eq(rootH(r2))], q.fm === "k" ? ["e", eq(rootH(raw))] : ["b", eq(N_(r2))], ["b", eq(N_(r2))], ["c", eq(N_(r6(r2 / 2)))], ["d", eq(N_(r6(r2 * 2)))]]), why:{ a:`Yes: ${eq(`${rr ? sq1(r) : `(${rootH(r2)})<sup>2</sup>`} = ${N_(r2)}`)}${rr ? "" : `. It is about ${aboutR(r2)}`}.`, b:`That is the radius squared. Which number, squared, is ${N_(r2)}?`, c:`Halving doesn’t undo a square. Which number, squared, is ${N_(r2)}?`, d:`Which number, squared, is ${N_(r2)}?`, e:`Divide by ${q.k} first: ${cE(r2)}.` } }, w:(["std", "swap"].includes(q.fm) ? [{ h:E }] : []).concat([{ h:eq(`${LV("r")}<sup>2</sup> = ${N_(r2)}`), gate:"r" }, { h:eq(`${LV("r")} = ${rootH(r2)}`), gate:"r" }]) });
    add("four", "Four easy points", `Go one radius along each axis, both ways.`, { dur:1500, say:rr ? P4.split(", ").length > 3 ? [[r, 0], [-r, 0]].map(PP).join(" &nbsp; ") + "<br>" + [[0, r], [0, -r]].map(PP).join(" &nbsp; ") : P4 : `${eq(rootH(r2))} is about ${aboutR(r2)}` });
    add("ring", "Draw it", `Turn the radius all the way round. Every point on the circle fits the equation, and no other point does.`, { dur:3400, lin:true, say:`${cE(r2)}<br><small>centre (0, 0), radius ${eq(rootH(r2))}</small>`, w:[SENT(`Centre (0, 0), radius ${rW(r2)}`, { ans:true })] });
    add("in", "Inside, on or outside?", `Put the point into ${eq(SUM)}, and compare it with ${N_(r2)}.`, { dur:900, ask:Object.assign({ q:`Where is ${PP(q.p)}?` }, inAsk(q.p, r2, IOO)), w:[{ h:eq(`${sqs(q.p)} = ${T_(R.pv)}`), gate:"in" }] });
    if(set.what && r2 <= 100) whatStep(add, r2, q, `What is the equation of a circle with ${r2 === 100 ? "half" : "twice"} this radius?`);
    add("live", "Explore", `Change the number on the right. When is the radius a whole number? Which numbers have no whole-number points at all?`, { side:discCard, sideKey:"live" });
  }
  function stepsThru(add, q, R, set){
    const p = q.p, { r2, r } = R, a = Math.abs(p[0]), b = Math.abs(p[1]), whole = isInt(p[0]) && isInt(p[1]), S8 = symP(p), ok = S8.find(z => z[0] === p[1] && z[1] === -p[0]) || S8[1], v = z => r6(z[0] * z[0] + z[1] * z[1]), b2 = [[p[0] + Math.sign(p[0]), p[1] - Math.sign(p[1])], [p[0], p[1] + Math.sign(p[1])]].map(z => z.map(r6)).find(z => v(z) !== r2), b3 = [r6(a + b), 0];
    add("sum", "Use the point", `The centre is (0, 0), so it is ${eq(`${SUM} =`)} something. ${PP(p)} is on the circle, so it has to fit.`, { dur:1000, ask:{ ms:1500, q:"What is the equation of the circle?", ok:"a", opts:three([["a", cE(r2)], niceR(r2) ? ["b", cE(r)] : ["b", eq(`${SUM} = ${rootH(r2)}`)], ["c", cE(r6(a + b))], ["d", cE(r6((a + b) * (a + b)))]]), why:{ a:`Yes: ${eq(`${sqs(p)} = ${N_(r2)}`)}. That is the radius squared, so the radius is ${rW(r2)}.`, b:`That is the radius. The number on the right is the radius squared.`, c:`${eq(`${T_(a)} + ${T_(b)}`)} is the distance along the streets. Square each one first.`, d:`Square each one first, then add.` } }, w:[{ h:eq(`${SUM} = ${sqs(p)}`), gate:"sum" }, { h:cE(r2), ans:true, gate:"sum" }] });
    add("sym", "More points for free", `Change a sign, or swap the two numbers, and the squares still add up to ${N_(r2)}.`, { dur:900, ask:{ ms:1500, q:"Which of these points is on the circle too?", ok:"a", opts:three([["a", PP(ok)], ["b", PP(b2)], ["c", PP(b3)]]), why:{ a:`Yes: ${eq(`${sqs(ok)} = ${N_(r2)}`)}. Signs and swaps make ${NUMW[S8.length]} points altogether.`, b:`${eq(`${sqs(b2)} = ${T_(v(b2))}`)}, not ${T_(r2)}.`, c:`${eq(`${sqs(b3)} = ${T_(v(b3))}`)}, not ${T_(r2)}.` } } });
    add("ring", "Draw it", `All of those points are the same distance from the centre, and so is every other point on the circle.`, { dur:3400, lin:true, say:`${cE(r2)}<br><small>centre (0, 0), radius ${eq(rootH(r2))}</small>`, w:[SENT(`Centre (0, 0), radius ${rW(r2)}`)] });
    if(set.what && r2 <= 100) whatStep(add, r2, q, `What is the equation of a circle with ${r2 === 100 ? "half" : "twice"} this radius?`);
    add("live", "Explore", `Drag the point. Can you find two whole-number points with the same ${eq(SUM)} that aren’t just sign changes and swaps?`, { side:discCard, sideKey:"live" });
  }
  /* the points that come free: change the signs, swap the numbers */
  function symP(p){ const L = []; [[p[0], p[1]], [p[1], p[0]]].forEach(([a, b]) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([s, t]) => { const z = [s * a || 0, t * b || 0]; if(!L.some(w => eqP(w, z))) L.push(z); })); return L; }

  /* ---------------- tab 2: any centre ---------------- */
  const apart = (V, a) => a === 0 ? V : `${V} ${a < 0 ? "+" : MINUS} ${N_(Math.abs(a))}`, mvW = (a, b) => listAnd([a ? `${T_(Math.abs(a))} ${a > 0 ? "right" : "left"}` : "", b ? `${T_(Math.abs(b))} ${b > 0 ? "up" : "down"}` : ""].filter(Boolean));
  const putC = (K, p) => { const one = (v, a) => a ? `(${T_(v)} ${a < 0 ? "+" : MINUS} ${T_(Math.abs(a))})<sup>2</sup>` : sq1(v); return `${one(p[0], K.a)} + ${one(p[1], K.b)}`; }, putV = (K, p) => `${T_(r6((p[0] - K.a) ** 2))} + ${T_(r6((p[1] - K.b) ** 2))}`;
  function stepsCen(add, q, R, set){
    const { K, r2, r, ch } = R, { a, b } = K, C = PH(a, b), P = q.P, u = P ? [r6(P[0] - a), r6(P[1] - b)] : null, given = q.give === "cr" ? `centre ${C}, radius ${N_(r)}` : q.give === "cp" ? `centre ${C}, through ${PP(P)}` : `diameter from ${PP(q.Q)} to ${PP(P)}`, w0 = [SENT(cap(given))];
    if(q.give === "di") add("mid", "Find the centre", `The centre is halfway along a diameter.`, { dur:900, ask:{ ms:1200, q:"Where is the centre?", ok:"a", opts:three([["a", C], ["b", PH(r6((P[0] - q.Q[0]) / 2), r6((P[1] - q.Q[1]) / 2))], ["c", PH(r6(P[0] + q.Q[0]), r6(P[1] + q.Q[1]))]]), why:{ a:`Yes: halfway between ${T_(q.Q[0])} and ${T_(P[0])} is ${T_(a)}, and halfway between ${T_(q.Q[1])} and ${T_(P[1])} is ${T_(b)}.`, b:`That is half of the distance between them. Which point is halfway between them?`, c:`That adds them up. Halve each one to get the middle.` } }, w:w0.concat([SENT(`Centre ${C}`, { gate:"mid" })]) });
    if(P){ const s = r6(Math.abs(u[0]) + Math.abs(u[1])); add("rad", "Find the radius", `From the centre ${C} to ${PP(P)} is ${T_(Math.abs(u[0]))} across and ${T_(Math.abs(u[1]))} ${u[1] < 0 ? "down" : "up"}.`, { dur:900, ask:{ ms:1200, q:`What is ${eq(`${LV("r")}<sup>2</sup>`)}?`, ok:"a", opts:three([["a", eq(N_(r2))], ["b", eq(rootH(r2))], ["c", eq(N_(s))], ["d", eq(N_(s * s))]]), why:{ a:`Yes: ${eq(`${sqs(u.map(Math.abs))} = ${N_(r2)}`)}.`, b:`That is the radius. We want the radius squared.`, c:`Square each one before you add.`, d:`Square each one first, then add.` } }, w:(q.give === "di" ? [] : w0).concat([{ h:eq(`${LV("r")}<sup>2</sup> = ${sqs(u.map(Math.abs))} = ${N_(r2)}`), gate:"rad" }]) }); }
    const sm = a && b ? null : a ? "x" : "y";
    add("way", "From the centre to any point", `${eq(`(${x_}, ${y_})`)} can be any point on the circle. Start at the centre, ${C}.`, { dur:1000, ask:{ ms:1500, q:"How far across is it, and how far up?", ok:"a", opts:uniq([["a", `${eq(apart(x_, a))} across and ${eq(apart(y_, b))} up`], ["b", `${eq(apart(x_, -a))} across and ${eq(apart(y_, -b))} up`], ["c", `${eq(x_)} across and ${eq(y_)} up`]]), why:{ a:`Yes. ${sm === "y" ? `At ${yE(b)} you are level with the centre, and ${eq(`${T_(b)} ${b < 0 ? "+" : MINUS} ${T_(Math.abs(b))} = 0`)}.` : `At ${xE(a)} you haven’t gone across at all, and ${eq(`${T_(a)} ${a < 0 ? "+" : MINUS} ${T_(Math.abs(a))} = 0`)}.`}${a < 0 && sm !== "y" ? ` From ${T_(a)} to ${x_} is ${eq(`${x_} ${MINUS} (${T_(a)})`)}.` : ""}`, b:sm === "y" ? `Put ${yE(b)} in. You are level with the centre there, so it should be 0.` : `Put ${xE(a)} in. You are right above or below the centre there, so it should be 0.`, c:`That is the distance from (0, 0). Start at ${C}.` } }, w:P ? [] : w0 });
    add("eq", "The equation", `Across squared, plus up squared, is the radius squared.`, { dur:900, ask:{ ms:2200, q:"What is its equation?", ok:"a", opts:three([["a", cvH(K)], ["b", cvH(CIR(-a, -b, r2))], isSq(r2) && r2 !== 1 ? ["c", cvH(CIR(a, b, r))] : ["d", cvH(CIR(a, b, r6(r2 * 2)))]]), why:{ a:`Yes: every point on the circle fits it, and no other point does.`, b:`The centre has to give 0: put ${PP([a, b])} in.`, c:`The number on the right is the radius squared, ${eq(`${N_(r)}<sup>2</sup>`)}.`, d:`What is ${eq(`${LV("r")}<sup>2</sup>`)}?` } }, w:[{ h:cvH(K, { col:true }), ans:true, gate:"eq" }] });
    if(ch) add("chk", "Does it fit?", `Try a point that is on the circle: ${PP(ch)}.`, { dur:1300, say:`${eq(putC(K, ch))}<br>${eq(`= ${putV(K, ch)} = ${GR(N_(r2))} ✓`)}`, w:[{ h:eq(`${putC(K, ch)} = ${N_(r2)} ✓`) }] });
    add("slide", "The same circle, moved", `${cvH(K)} is ${cE(r2)} moved ${mvW(a, b)}. Every point of it went the same way.`, { dur:2600, say:`${cE(r2)}<br>moved ${mvW(a, b)}` });
    add("live", "Explore", `Drag the centre. Which numbers in the equation change? Now change the radius. Which number changes this time?`, { side:cenCard, sideKey:"live" });
  }
  function stepsRcen(add, q, R, set){
    const { K, r2, r } = R, { a, b } = K, C = PH(a, b), rr = niceR(r2), E = q.k ? eq(`${q.k}${a ? `(${apart(x_, a)})` : x_}<sup>2</sup> + ${q.k}${b ? `(${apart(y_, b)})` : y_}<sup>2</sup> = ${N_(q.k * r2)}`) : cvH(K);
    if(q.k) add("tidy", "Write it the usual way", `Both squares have the same number in front, so divide both sides by ${q.k}.`, { dur:1000, say:`${E}<br>${cvH(K)}`, w:[{ h:E }, { h:cvH(K) }] });
    add("c", "Find the centre", `At the centre you haven’t gone across or up, so both squares are 0.`, { dur:900, ask:{ ms:1200, q:"Where is the centre?", ok:"a", opts:three([["a", C], ["b", PH(-a, -b)], ["c", PH(b, a)], ["d", PH(a, -b)]]), why:{ a:`Yes: ${listAnd([a ? `${eq(`${apart(x_, a)} = 0`)} at ${xE(a)}` : `${X2} is 0 at ${xE(0)}`, b ? `${eq(`${apart(y_, b)} = 0`)} at ${yE(b)}` : `${Y2} is 0 at ${yE(0)}`])}.`, b:`Put it in: are both squares 0?`, c:`${x_} goes first. Which ${x_} makes the first square 0?`, d:`Put it in: are both squares 0?` } }, w:(q.k ? [] : [{ h:E }]).concat([SENT(`Centre ${C}`, { gate:"c" })]) });
    add("r", "Find the radius", `The number on the right is ${eq(`${LV("r")}<sup>2</sup>`)}.`, { dur:900, ask:{ ms:1000, q:"What is the radius?", ok:"a", opts:three([["a", eq(rootH(r2))], ["b", eq(N_(r2))], ["c", eq(N_(r6(r2 / 2)))], ["d", eq(N_(r6(r2 * 2)))]]), why:{ a:`Yes: ${eq(`${rr ? sq1(r) : `(${rootH(r2)})<sup>2</sup>`} = ${N_(r2)}`)}${rr ? "" : `. It is about ${aboutR(r2)}`}.`, b:`That is the radius squared.`, c:`Halving doesn’t undo a square.`, d:`Which number, squared, is ${N_(r2)}?` } }, w:[SENT(`Radius ${rW(r2)}`, { gate:"r" })] });
    add("four", "Four easy points", `From the centre, go one radius right, left, up and down.`, { dur:1500, say:rr ? `${PH(r6(a + r), b)} &nbsp; ${PH(r6(a - r), b)}<br>${PH(a, r6(b + r))} &nbsp; ${PH(a, r6(b - r))}` : `${eq(rootH(r2))} is about ${aboutR(r2)}` });
    const d = Math.abs(b), n = Math.abs(d - r) < 1e-9 ? 1 : d < r ? 2 : 0, far = d ? `The centre is ${T_(d)} ${b > 0 ? "above" : "below"} the ${axX}, and the radius is ${rr ? T_(r) : `about ${aboutR(r2)}`}` : `The centre is on the ${axX}`;
    add("axis", `Does it reach the ${axX}?`, `Compare how far the centre is from the ${axX} with the radius.`, { dur:900, ask:{ ms:2000, keep:true, q:`How many times does it meet the ${axX}?`, ok:String(n), opts:[["2", "Twice"], ["1", "Once"], ["0", "It doesn’t"]], why:Object.fromEntries(["2", "1", "0"].map(k => [k, k === String(n) ? `Yes. ${far}, so it ${n === 2 ? "crosses it twice" : n === 1 ? "only touches it" : "never gets there"}.` : `${far}.`])) }, w:[SENT(`Centre ${C}, radius ${rW(r2)}`, { ans:true, gate:"axis" })] });
    add("live", "Explore", `Drag the centre. Can you make the circle touch both axes? What do you notice about the numbers?`, { side:cenCard, sideKey:"live" });
  }
  function stepsGen(add, q, R, set){
    const { K, r2, r, g:[D, E, F], ch } = R, { a, b } = K, E0 = genCH(K), rhs = r6(-F), hx = r6(D * D / 4), hy = r6(E * E / 4), rr = r2 >= 0 && niceR(r2), adds = [D ? hx : 0, E ? hy : 0].filter(Boolean);
    add("grp", "Put like with like", `${x_} with ${x_}, ${y_} with ${y_}, and the number on the other side.`, { dur:1100, say:`${E0}<br>${genCH(K, { grp:true })}`, w:[{ h:E0 }, { h:genCH(K, { grp:true }) }] });
    const fin = (id, V, c, h, A) => { const t = Math.abs(c), one = `${V}<sup>2</sup> ${c < 0 ? MINUS : "+"} ${t === 1 ? "" : N_(t)}${V}`; add(id, `Finish the ${V} square`, `${eq(one)} is most of a square. What has to be added to finish it?`, { dur:900, ask:{ ms:1000, q:`${eq(`${one} + □ = (${V} ${c < 0 ? MINUS : "+"} …)<sup>2</sup>`)}`, ok:"a", opts:three([["a", eq(N_(h))], ["b", eq(N_(r6(c * c)))], ["c", eq(N_(t / 2))], ["d", eq(N_(r6(t * 2)))]]), why:{ a:`Yes: half of ${T_(c)} is ${T_(c / 2)}, and ${eq(`${sq1(c / 2)} = ${N_(h)}`)}. So ${eq(`${one} + ${N_(h)} = (${apart(V, -c / 2)})<sup>2</sup>`)}.`, b:`That is ${eq(`${T_(t)}<sup>2</sup>`)}. Halve it first.`, c:`That is half of ${T_(t)}. Now square it.`, d:`Halve ${T_(t)}, then square it.` } }, w:[{ h:eq(`${one} + ${N_(h)} = (${apart(V, -c / 2)})<sup>2</sup>`), gate:id }] }); };
    if(D) fin("hx", x_, D, hx); if(E) fin("hy", y_, E, hy);
    const lead = `${T_(rhs)} + ${adds.map(T_).join(" + ")}`, less = r6(rhs - adds.reduce((s, v) => s + v, 0));
    add("both", "Keep it balanced", `We added ${listAnd(adds.map(T_))} on the left, so do the same on the right.`, { dur:900, ask:{ ms:900, q:"What is on the right now?", ok:"a", opts:three([["a", eq(`${lead} = ${T_(r2)}`)], ["b", eq(T_(rhs))], ["c", eq(`${T_(rhs)} ${MINUS} ${adds.map(T_).join(` ${MINUS} `)} = ${T_(less)}`)]]), why:{ a:`Yes: both sides have gone up by the same amount.`, b:`The left side has changed, so the right side has to change too.`, c:`We added on the left. Do the same on the right.` } }, w:[{ h:cvH(K, { col:true }), gate:"both" }] });
    const cr = (x, y, z) => `A circle: centre ${PH(x, y)}, radius ${eq(z)}`;
    if(r2 > 0) add("cr", "Read it", `Now it is in the form that shows the centre and the radius.`, { dur:900, ask:{ ms:2200, q:"What is its graph?", ok:"a", opts:three([["a", cr(a, b, rootH(r2))], ["b", cr(-a, -b, rootH(r2))], r2 !== 1 ? ["c", cr(a, b, N_(r2))] : ["d", cr(-a, b, "1")]]), why:{ a:`Yes: both squares are 0 at ${PH(a, b)}, and ${eq(`${rr ? N_(r) : `(${rootH(r2)})`}<sup>2</sup> = ${N_(r2)}`)}.`, b:`Put ${PH(-a, -b)} in: are both squares 0?`, c:`That is the radius squared.`, d:`Put ${PH(-a, b)} in: are both squares 0?` } }, w:[SENT(`Centre ${PH(a, b)}, radius ${rW(r2)}`, { ans:true, gate:"cr" })] });
    else add("cr", "Read it", `A square is never less than 0.`, { dur:900, ask:{ ms:1200, q:"What is its graph?", ok:"a", opts:r2 === 0 ? [["a", `One point: ${PH(a, b)}`], ["b", "Nothing at all"], ["c", cr(a, b, "1")]] : [["a", "Nothing at all"], ["b", `One point: ${PH(a, b)}`], ["c", cr(a, b, rootH(-r2))]], why:r2 === 0 ? { a:`Yes: two squares only add up to 0 when both of them are 0. That is at ${PH(a, b)} and nowhere else.`, b:`Put ${PH(a, b)} in. Does it fit?`, c:`Go 1 away from ${PH(a, b)} and the left side is 1, not 0.` } : { a:`Yes: two squares can’t add up to ${T_(r2)}. No point fits, so there is no graph.`, b:`Put ${PH(a, b)} in: the left side is 0, not ${T_(r2)}.`, c:`The square of the radius would have to be ${T_(r2)}. Can a square be negative?` } }, w:[SENT(r2 === 0 ? `One point: ${PH(a, b)}` : "No graph", { ans:true, gate:"cr" })] });
    if(ch){ const T = [[1, `${sq1(ch[0])}`], [1, `${sq1(ch[1])}`]]; const v = [r6(ch[0] ** 2), r6(ch[1] ** 2), r6(D * ch[0]), r6(E * ch[1]), F].filter((z, i) => i < 2 || [D, E, F][i - 2]); add("chk", "Does it fit the first equation?", `Try a point on the circle, ${PP(ch)}, in the equation we started with.`, { dur:1500, say:`${E0}<br>${eq(v.map((z, i) => i ? `${z < 0 ? MINUS : "+"} ${T_(Math.abs(z))}` : T_(z)).join(" ") + ` = ${GR("0")} ✓`)}`, w:[SENT(`${PP(ch)} fits ✓`)] }); }
    add("live", "Explore", `Change the numbers one at a time. Which ones move the centre? Make the last number bigger and bigger. What happens to the circle?`, { side:genCard, sideKey:"live" });
  }

  /* ---------------- tab 3: powers ---------------- */
  const pw = (k, n) => eq(cvW(POW(k, n), {}, "H")), pb = (k, n) => eq(cvW(POW(k, n), { bare:true }, "H")), ENDS = { uu:"Up on both sides", du:"Down on the left, up on the right", ud:"Up on the left, down on the right", dd:"Down on both sides" }, endOf = (k, n) => n % 2 ? (k > 0 ? "du" : "ud") : (k > 0 ? "uu" : "dd"), hf = n => FR(1, vs(Math.pow(2, n)));
  function stepsHand(add, q, R, set){
    const { n, k } = q, { T, even } = R, E = pw(k, n), kx = k === 1 ? "" : `${N_(k)} × `, m1 = `(${MINUS}1)<sup>${n}</sup>`, hi = Math.max(n, q.m), lo = Math.min(n, q.m);
    const J = () => { const g = S.votes.p || [], ok = T.every(t => g.some(z => near(z, t))); const Y = T.filter(t => g.some(z => near(z, t))), N = T.filter(t => !Y.includes(t)); return ok ? "All three are right ✓ " : Y.length ? `${listAnd(Y.map(PP))} ${Y.length > 1 ? "are" : "is"} right ✓ The ${N.length > 1 ? "others are" : "other one is"} ${listAnd(N.map(PP))}. ` : `The points are ${listAnd(T.map(PP))}. `; };
    add("p", "Three easy numbers", `In your book, put ${xE(-1)}, ${xE(0)} and ${xE(1)} into the equation. Then click where the three points go.`, { dur:900, side:() => handCard(), sideKey:"p", spot:"p", w:[{ h:E }] });
    add("odd", "Look at the left side", "", { dur:900, tipNow:() => J() + (k === 1 ? `Every power is 1 at ${xE(1)}.` : `At ${xE(1)} the height is ${T_(k)} for every power.`) + ` At ${xE(-1)} they don’t agree.`, ask:{ ms:1300, q:`Which powers of ${MINUS}1 are ${MINUS}1?`, ok:"a", opts:[["a", "The odd powers"], ["b", "The even powers"], ["c", "All of them"]], why:{ a:`Yes: two ${MINUS}1s multiply to 1, so an even number of them all pair up. An odd number leaves one over. Here ${eq(`${m1} = ${even ? "1" : MINUS + "1"}`)}.`, b:`Try ${eq(`(${MINUS}1)<sup>2</sup> = ${MINUS}1 × ${MINUS}1`)}.`, c:`Try ${eq(`(${MINUS}1)<sup>2</sup> = ${MINUS}1 × ${MINUS}1`)}.` } }, w:[{ h:eq(`${x_} = ${MINUS}1: ${kx}${m1} = ${T_(T[0][1])}`), gate:"odd" }] });
    add("half", "Between 0 and 1", `Look closer. ${pw(1, lo)} and ${pw(1, hi)} meet at 0 and at 1, but not in between.`, { dur:1300, ask:{ ms:1300, keep:true, q:`At ${eq(`${x_} = ${FR(1, 2)}`)}, which one is higher?`, ok:"a", opts:[["a", pw(1, lo)], ["b", pw(1, hi)], ["c", "They are the same"]], why:{ a:`Yes: ${eq(hf(lo))} is more than ${eq(hf(hi))}. Each time you multiply by ${eq(FR(1, 2))} it gets smaller, so a bigger power is flatter here.`, b:`Work them out: ${eq(`(${FR(1, 2)})<sup>${lo}</sup> = ${hf(lo)}`)} and ${eq(`(${FR(1, 2)})<sup>${hi}</sup> = ${hf(hi)}`)}.`, c:`Work them out: ${eq(`(${FR(1, 2)})<sup>${lo}</sup> = ${hf(lo)}`)} and ${eq(`(${FR(1, 2)})<sup>${hi}</sup> = ${hf(hi)}`)}.` } } });
    add("draw", "Draw it", `Flat near 0, then steep: at ${xE(2)} it is already ${T_(r6(k * Math.pow(2, n)))}.`, { dur:2600, say:`${E}<br>${listAnd(T.map(PP))}`, w:[SENT(listAnd(T.map(PP))), { h:eq(`${x_} = 2: ${y_} = ${kx}2<sup>${n}</sup> = ${T_(r6(k * Math.pow(2, n)))}`) }] });
    add("fam", "Two families", `Every even power goes the same way on both sides. Every odd power goes opposite ways.${k === 1 ? "" : k < 0 ? ` The ${N_(k)} in front turns it upside down${k === -1 ? "" : ` and makes it ${T_(Math.abs(k))} times as tall`}.` : ` The ${N_(k)} in front makes every height ${T_(k)} times as big.`}`, { dur:1800, say:`<span class="cT">Odd</span>: opposite ways<br><span class="cTimes">Even</span>: the same way`, w:[SENT(`${even ? "Even" : "Odd"} power: ${ENDS[endOf(k, n)].toLowerCase()}`, { ans:true })] });
    if(set.what){ const N = even ? 7 : 10, ok = endOf(k, N), ALLE = ["uu", "du", "ud", "dd"]; add("what", "What if…?", `Change the power to ${N}.`, { dur:900, ask:{ ms:1300, q:`Which way does ${pw(k, N)} go?`, ok, opts:ALLE.map(e => [e, ENDS[e]]), why:Object.fromEntries(ALLE.map(e => [e, e === ok ? `Yes: ${N} is ${N % 2 ? "odd" : "even"}${k < 0 ? `, and the ${N_(k)} turns it upside down` : ""}.` : `Is ${N} odd or even?${k < 0 ? ` And what does the ${N_(k)} in front do?` : ""}`])) } }); }
    add("live", "Explore", `Change the power. Which points never move? Then change the number in front.`, { side:powCard, sideKey:"live" });
  }
  function movesW(k, n, b, c){ const L = []; if(k < 0) L.push(`flip it over the ${axX}`); if(Math.abs(k) !== 1) L.push(`make every height ${T_(Math.abs(k))} times as big`); if(b || c) L.push(`move it ${mvW(b, c)}`); return L; }
  function stepsPow(add, q, R, set){
    const { k, n, b, c } = q, { K, B, T0, T, even, xi } = R, E = cvH(K, { col:true }), E0 = cvH(B), br = b ? `(${apart(x_, b)})` : x_, y1 = T0[0][1];
    add("base", "Start with the simple one", `${E0} goes through ${listAnd(T0.map(PP))}. Where do those three points go?`, { dur:1300, say:`${E0}<br>${T0.map(PP).join(" &nbsp;")}`, w:[{ h:E }] });
    add("m0", "The middle point", b ? `${eq(`${br}<sup>${n}</sup>`)} is 0 when ${eq(`${apart(x_, b)} = 0`)}.` : `Put ${xE(0)} in.`, { dur:900, ask:{ ms:1200, q:`Where does ${PH(0, 0)} go?`, ok:"a", opts:three([["a", PP(T[1])], ["b", PH(-b, -c)], ["c", PH(c, b)], ["d", PH(0, 0)]]), why:{ a:b ? `Yes: at ${xE(b)} the bracket is 0, so the height is 0 there.` : `Yes: only the ${T_(c)} is left.`, b:b ? `Put ${xE(-b)} in: is the bracket 0?` : `Check the sign of the number at the end.`, c:b ? `The number is in the bracket with ${x_}, so it moves the graph across.` : `The number is added to the height, so it moves the graph up or down.`, d:`Put ${xE(0)} in.` } }, w:[{ h:`${PH(0, 0)} → ${PP(T[1])}`, gate:"m0" }] });
    add("m1", "1 to the right of it", `From the middle point, go 1 across. The power is ${eq(`1<sup>${n}</sup> = 1`)} there.`, { dur:900, ask:{ ms:1200, q:`Where does ${PH(1, 1)} go?`, ok:"a", opts:three([["a", PP(T[2])], ["b", PH(r6(1 + b), r6(1 + c))], ["c", PH(r6(1 + b), r6(c - k))], ["d", PH(r6(1 - b), r6(k + c))], ["e", PH(r6(1 + b), r6(2 * k + c))]]), why:{ a:k === 1 && !c ? `Yes: the ${b ? "bracket" : "number"} is 1 there, and ${eq(`1<sup>${n}</sup> = 1`)}.` : `Yes: ${eq(`${k === 1 ? "1" : `${N_(k)} × 1`}${c ? ` ${c < 0 ? MINUS : "+"} ${N_(Math.abs(c))}` : ""} = ${T_(T[2][1])}`)}.`, b:`What does the ${T_(k)} in front do to the height?`, c:`Check the signs: put ${xE(r6(1 + b))} in.`, d:`Put ${xE(r6(1 - b))} in: the bracket isn’t 1 there.`, e:`Put ${xE(r6(1 + b))} in.` } }, w:[{ h:`${PH(1, 1)} → ${PP(T[2])}`, gate:"m1" }] });
    add("m2", "1 to the left of it", `Go 1 to the left of the middle point. There it is ${eq(`(${MINUS}1)<sup>${n}</sup>`)}.`, { dur:900, ask:{ ms:1200, q:`Where does ${PH(-1, y1)} go?`, ok:"a", opts:three([["a", PP(T[0])], ["b", PH(r6(b - 1), r6(-k * y1 + c))], ["c", PH(r6(-b - 1), T[0][1])], ["d", PH(r6(b - 1), r6(y1 + c))], ["e", PH(r6(b - 1), r6(c))]]), why:{ a:`Yes: ${n} is ${even ? "even" : "odd"}, so ${eq(`(${MINUS}1)<sup>${n}</sup> = ${even ? 1 : MINUS + "1"}`)}${k === 1 ? "" : `, and ${eq(`${N_(k)} × ${neg(even ? 1 : -1)} = ${N_(even ? k : -k)}`)}`}.`, b:`${n} is ${even ? "even" : "odd"}. Is ${eq(`(${MINUS}1)<sup>${n}</sup>`)} 1, or ${MINUS}1?`, c:`Put ${xE(r6(-b - 1))} in: the bracket isn’t ${MINUS}1 there.`, d:`What does the ${T_(k)} in front do?`, e:`That is as high as the middle point. Put ${xE(r6(b - 1))} in.` } }, w:[{ h:`${PH(-1, y1)} → ${PP(T[0])}`, gate:"m2" }] });
    add("draw", "Draw it", `The same shape as ${pw(k, n)}: flat in the middle, then steep.`, { dur:2400, say:`${cvH(K)}<br>${ENDS[endOf(k, n)]}` });
    if(xi != null){ const z = -c / k, rt = r6(xi - b); add("xi", `Where does it meet the ${axX}?`, `Put ${yE(0)} in and solve it.`, { dur:900, ask:{ ms:1100, q:`Where does it meet the ${axX}?`, ok:"a", opts:three([["a", even ? `${xE(-rt)} and ${xE(rt)}` : xE(xi)], ["b", even ? xE(rt) + " only" : xE(-xi)], ["c", xE(r6(z))], ["d", xE(r6(z / n))], ["e", xE(r6(c))]]), why:{ a:`Yes: ${eq(`${X2.replace("<sup>2</sup>", `<sup>${n}</sup>`)} = ${T_(z)}`)}, and ${eq(`${sq1(rt).replace("<sup>2</sup>", `<sup>${n}</sup>`)} = ${T_(z)}`)}.`, b:even ? `The power is even, so the negative number works too.` : `Check the sign: ${eq(`${sq1(-xi).replace("<sup>2</sup>", `<sup>${n}</sup>`)} = ${T_(r6(Math.pow(-xi, n)))}`)}.`, c:`That is ${eq(`${x_}<sup>${n}</sup>`)}. Which number, to the power ${n}, is ${T_(z)}?`, d:`Dividing by ${n} doesn’t undo a power of ${n}.`, e:`Put it in. Is the height 0?` } }, w:[{ h:eq(`${x_}<sup>${n}</sup> = ${T_(z)}`), gate:"xi" }, { h:even ? eq(`${x_} = ±${T_(rt)}`) : xE(xi), gate:"xi" }] }); }
    add("desc", "Say what happened", `Start with ${E0}: ${listAnd(movesW(k, n, b, c))}.`, { dur:1900, say:movesW(k, n, b, c).map((t, i) => i ? "then " + t : cap(t)).join("<br>"), w:[SENT(cap(listAnd(movesW(k, n, b, c))), { ans:true })] });
    add("live", "Explore", `Drag the middle point. Change the power and the number in front. Which part of the equation changes each time?`, { side:powCard, sideKey:"live" });
  }

  /* ---------------- tab 4: which equation? ---------------- */
  const LOOKS = { circle:"closes up on itself", line:"has the same steepness all the way along", parabola:"has one turn, and both sides match", cubic:"goes opposite ways at its two ends", power:"is flat in the middle, then steep", hyperbola:"is in two pieces, and there is a number we can’t divide by", exponential:"gets closer and closer to its asymptote, a level line, one way, and steeper and steeper the other way" };
  const wrongAt = (K, L) => gridOn(K, { x0:-8, x1:8, y0:-8, y1:8 }).filter(p => !fitsK(L, p)).map(p => [p[0], p[1], Math.abs(p[0]) + Math.abs(p[1]) + (L.t !== "cir" && isFinite(valK(L, p[0])) && !okV(valK(L, p[0])) ? 30 : 0)]).sort((p, q) => p[2] - q[2]).map(p => [p[0], p[1]])[0];
  function noFit(L, p){ if(L.t === "cir") return `Put ${PP(p)} in: ${eq(`${putC(L, p)} = ${T_(sumK(L, p))}`)}, not ${T_(L.r2)}.`; const v = valK(L, p[0]); return isFinite(v) ? `At ${xE(p[0])} it would be ${okV(v) ? "" : "about "}${T_(v)}. The graph is at ${T_(p[1])}.` : `There is no point on it at ${xE(p[0])}: we can’t divide by 0. The graph has one.`; }
  function stepsFind(add, q, R, set){
    const { K, L, kinds } = R, kd = kindK(K), AN = k => cap(KINDW[k]);
    if(kinds.length > 1) add("kind", "What kind of graph is it?", `Look at its shape first.`, { dur:800, ask:{ q:"What kind of graph is it?", ok:kd, opts:kinds.map(k => [k, AN(k)]), why:Object.fromEntries(kinds.map(k => [k, k === kd ? `Yes: ${KINDW[k]} ${LOOKS[k]}.` : kd === "line" ? `That one bends. This graph is straight all the way along.` : k === "line" ? `A straight line never bends. This graph does.` : `${AN(k)} ${LOOKS[k]}. Does this one?`])) }, w:[SENT(AN(kd), { gate:"kind" })] });
    add("test", "Test some points", `Every point on the graph fits its equation. Click a point on it. If the point doesn’t fit an equation, cross that equation out.`, { dur:900, side:testCard, sideKey:"test", hands:true });
    add("ans", "Which equation is it?", `The right one fits every point on the graph.`, { dur:800, ask:{ q:"Which equation is it?", ok:String(q.i), opts:L.map((l, i) => [String(i), cvH(l)]), why:Object.fromEntries(L.map((l, i) => [String(i), i === q.i ? `Yes: it fits every point.` : noFit(l, wrongAt(K, l))])) }, w:[{ h:cvH(K), ans:true, gate:"ans" }] });
    add("ver", "Make sure", `One point can rule an equation out. It can’t prove one. So draw the equation and see if it lands on the graph all the way along.`, { dur:3200, lin:true, say:cvH(K), w:[SENT("It lands on the graph all the way along ✓")] });
    add("live", "Make the grey graph", `Choose a kind of graph, then change its numbers until it lands on the grey one.`, { side:goalCard, sideKey:"live" });
  }
  /* where it crosses, in words */
  const surdV = (K, v) => { const r = r6(v); return isInt(r * 4) ? T_(r) : null; };
  function listV(K, L, V, sgn){ if(!L.length) return null; const e = z => { const t = T_(r6(z)); return isInt(r6(z) * 4) ? eq(`${V} = ${t}`) : `${eq(`${V} ≈ ${vs(z, 1)}`)}`; }; return L.length === 2 && Math.abs(L[0] + L[1]) < 1e-6 && L[0] ? (isInt(r6(L[0]) * 4) ? eq(`${V} = ±${T_(Math.abs(r6(L[0])))}`) : eq(`${V} ≈ ±${vs(Math.abs(L[0]), 1)}`)) : listAnd(L.slice().sort((a, b) => a - b).map(e)); }
  function stepsFeat(add, q, R, set){
    const { K, kd, y0, x0, far } = R, E = cvH(K), no = "It doesn’t", yW = listV(K, y0, y_), xW = listV(K, x0, x_), asy = K.c || 0, c0 = K.t === "cir" ? null : K.t === "par" ? K.p.c.v : K.t === "lin" ? K.L.c.v : K.c;
    /* a circle meets an axis where one of the squares is known: say what is left */
    const cAx = (V, o, z, vals) => { const D = r6(K.r2 - o * o), S2 = z ? `(${apart(V, z)})<sup>2</sup>` : `${V}<sup>2</sup>`, s = Math.sqrt(Math.max(0, D)); return `Put it in: ${eq(`${S2} = ${T_(D)}`)}${o ? `, because ${eq(`${T_(K.r2)} ${MINUS} ${T_(o * o)} = ${T_(D)}`)}` : ""}. ${!D ? `So ${eq(`${V} = ${T_(z)}`)} only` : isInt(s) ? `So ${eq(`${z ? apart(V, z) : V} = ±${T_(s)}`)}` : `So ${eq(`${V} = ${z ? T_(z) + " " : ""}±${z ? " " : ""}${rootH(D)}`)}`}.`; };
    /* the y-axis */
    const alts = [K.t === "cir" ? (K.a || K.b ? listV(K, [Math.sqrt(K.r2), -Math.sqrt(K.r2)], y_) : eq(`${y_} = ±${T_(K.r2)}`)) : yE(c0 ? -c0 : K.k || 1), yE(0), K.t === "exp" ? yE(K.a) : yE(1), yE(3)].filter(Boolean);
    add("yi", `The ${axY}`, `Every point on the ${axY} has ${xE(0)}. Put it in.`, { dur:900, ask:{ ms:1000, q:`Where does it meet the ${axY}?`, ok:"a", opts:three([["a", yW || no]].concat(alts.map((t, i) => [`w${i}`, t])).concat([["n", no]])), why:Object.assign({ a:y0.length ? K.t === "cir" ? `Yes. ${cAx(y_, K.a, K.b)}` : `Yes: ${`at ${xE(0)} it is ${T_(y0[0])}${K.t === "exp" ? `, because ${eq(`${T_(K.a)}<sup>0</sup> = 1`)}` : ""}.`}` : K.t === "cir" ? `Yes: the centre is ${T_(Math.abs(K.a))} from the ${axY}, and the radius is only ${rootH(K.r2)}.` : `Yes: we can’t divide by 0, so there is no point at ${xE(0)}.`, n:`Put ${xE(0)} in: there is a value.` }, Object.fromEntries([0, 1, 2, 3].map(i => [`w${i}`, `Put ${xE(0)} into ${E}.`]))) }, w:[{ h:E }, SENT(y0.length ? `Meets the y-axis at ${yW}` : "Never meets the y-axis", { gate:"yi" })] });
    const xa = [K.t === "cir" ? (K.a || K.b ? listV(K, [Math.sqrt(K.r2), -Math.sqrt(K.r2)], x_) : eq(`${x_} = ±${T_(K.r2)}`)) : x0.length === 2 ? xE(Math.abs(r6(x0[1]))) + " only" : x0.length && r6(x0[0]) ? xE(-x0[0]) : null, xE(0), y0.length ? xE(y0[0]) : xE(1), xE(1)].filter(Boolean);
    add("xi", `The ${axX}`, `Every point on the ${axX} has ${yE(0)}. When is that true?`, { dur:900, ask:{ ms:1000, q:`Where does it meet the ${axX}?`, ok:"a", opts:three([["a", xW || no]].concat(xa.map((t, i) => [`w${i}`, t])).concat([["n", no]])), why:Object.assign({ a:x0.length && K.t === "cir" ? `Yes. ${cAx(x_, K.b, K.a)}` : x0.length ? `Yes: put ${x0.length === 2 ? "either of them" : "it"} in and the height is 0.` : kd === "exponential" ? `Yes: ${K.k === 1 && !K.c ? `a power of ${T_(K.a)} is never 0` : "it never gets as far as 0"}. It only gets closer and closer.` : kd === "hyperbola" ? `Yes: ${vs(K.k)} divided by something is never 0.` : K.t === "cir" ? `Yes: the centre is ${T_(Math.abs(K.b))} from the ${axX}, and the radius is only ${rootH(K.r2)}.` : "Yes: it never gets to a height of 0.", n:`Is there an ${x_} that makes it 0?` }, Object.fromEntries([0, 1, 2, 3].map(i => [`w${i}`, `Put it in. Does it come to 0?`]))) }, w:[SENT(x0.length ? `Meets the x-axis at ${xW}` : "Never meets the x-axis", { gate:"xi" })] });
    const FAR_ = { up:"It goes up, steeper and steeper", down:"It goes down, steeper and steeper", near:`It gets closer and closer to ${yE(asy)}, its asymptote`, same:`It goes ${K.t === "lin" && K.L.m.v < 0 ? "down" : "up"} by the same amount each time`, stop:"There is no graph out there" }, order = { up:["near", "same"], down:["up", "near"], near:["up", "same"], same:["up", "near"], stop:["up", "near"] }[far];
    add("far", `A very big ${x_}`, `Think about ${xE(100)}.`, { dur:900, ask:{ ms:900, q:`What happens as ${x_} gets bigger and bigger?`, ok:far, opts:[far, ...order].map(z => [z, FAR_[z]]), why:Object.fromEntries([far, ...order].map(z => [z, z === far ? `Yes. ${farW(K, kd, far)}` : farW(K, kd, far, true)])) }, w:[SENT(`Far to the right: ${FAR_[far].replace(/^It /, "it ").replace(/^There/, "there")}`, { gate:"far" })] });
    const bigK = z => z.t === "cir" ? Math.max(Math.abs(z.a) + Math.sqrt(z.r2) - 6.4, Math.abs(z.b) + Math.sqrt(z.r2) - 4.8) > 0 : Math.abs(z.c || 0) > 3.5 || z.t === "par" && Math.abs(vtP(z.p)[1].v) > 3.5, MW = [K].concat(decoys(K, R)).some(bigK) ? { win:{ x0:-11.4, x1:11.4, y0:-8.5, y1:8.5 } } : null;
    const PC_ = shufBy(q, [["a", K]].concat(decoys(K, R).map((d, i) => ["d" + i, d])), "pic");
    add("pic", "Choose its graph", `Use what you have found.`, { dur:900, ask:{ keep:true, q:`Which one is ${E}?`, ok:"a", opts:PC_.map(([v, k]) => [v, "", miniK(k, MW)]), why:Object.fromEntries(PC_.map(([v, k]) => [v, v === "a" ? "Yes: it has everything you found." : `Check where it meets the axes, and what happens on the right.`])) } });
    add("draw", "Draw it", `${cap(KINDW[kd])}: it ${LOOKS[kd]}.`, { dur:2300, say:`${E}<br><small>${KINDW[kd]}</small>`, w:[SENT(cap(KINDW[kd]), { ans:true })] });
    add("live", "Make the grey graph", `Choose a kind of graph, then change its numbers until it lands on the grey one.`, { side:goalCard, sideKey:"live" });
  }
  function farW(K, kd, far, no){
    if(kd === "circle") return no ? `How far to the right does the circle go? Its centre is ${PH(K.a, K.b)} and its radius is ${rootH(K.r2)}.` : `The circle stops at ${isInt(Math.sqrt(K.r2)) ? xE(K.a + Math.sqrt(K.r2)) : eq(`${x_} ≈ ${vs(K.a + Math.sqrt(K.r2), 1)}`)}.`; if(kd === "line") return no ? `Is it getting steeper? Compare going from 1 to 2 with going from 100 to 101.` : `A line is just as steep everywhere.`; if(kd === "hyperbola") return no ? `Work out ${eq(FR(vs(K.k), 100))}. Is that big or small?` : `${eq(FR(vs(K.k), K.b ? `100 ${K.b < 0 ? "+" : MINUS} ${Math.abs(K.b)}` : 100))} is very close to 0${K.c ? `, so only the ${T_(K.c)} is left` : ""}.`;
    if(kd === "exponential"){ const t = eq(`${T_(K.a)}<sup>${K.back ? MINUS : ""}100</sup>`); return no ? `Is ${t} very big, or very close to 0?` : far === "near" ? `${t} is very close to 0${K.c ? `, so only the ${T_(K.c)} is left` : ""}.` : `${t} is enormous, and it is multiplied by ${T_(K.a)} each time.`; } const n = K.t === "par" ? 2 : K.n, k = K.t === "par" ? K.p.a.v : K.k; return no ? `Think about ${eq(`${k === 1 ? "" : k === -1 ? MINUS : T_(k) + " × "}100<sup>${n}</sup>`)}. Is it positive or negative?` : `${eq(`100<sup>${n}</sup>`)} is enormous${k < 0 ? `, and the ${k === -1 ? "minus sign" : T_(k)} in front makes it negative` : ""}.`;
  }
  /* three graphs that look nearly right */
  function decoys(K, R){
    const L = [], add = k => { if(k && ![K, ...L].some(z => cvH(z) === cvH(k)) && L.length < 3) L.push(k); };
    if(K.t === "cir"){ if(K.a || K.b){ add(CIR(-K.a, -K.b, K.r2)); add(CIR(K.a, K.b, K.r2 > 8 ? r6(K.r2 / 4) : K.r2 * 4)); add(CIR(K.b, K.a, K.r2)); add(CIR(0, 0, K.r2)); } else { add(CIR(0, 0, K.r2 > 14 ? 4 : 25)); add(POW(1, 2, 0, -Math.round(Math.sqrt(K.r2)))); add(CIR(Math.round(Math.sqrt(K.r2)), 0, K.r2)); } }
    else if(K.t === "lin"){ const m = K.L.m.v, c = K.L.c.v; add(LIN(LN(-m, c))); add(LIN(LN(m, -c))); add(POW(m, 2, 0, c)); add(POW(1, 2, 0, c)); }
    else if(K.t === "hyp"){ add(HYP(-K.k, K.b, K.c)); if(K.b || K.c) add(HYP(K.k, -K.b, -K.c)); add(EXP(2, 1, K.c || 0, true)); add(LIN(LN(-1, 3))); }
    else if(K.t === "exp"){ add(EXP(K.a, K.k, K.c, !K.back)); if(K.c) add(EXP(K.a, K.k, -K.c, K.back)); add(HYP(K.k < 0 ? -2 : 2, 0, K.c)); add(POW(1, 2, 0, 1)); add(EXP(K.a, -K.k, K.c, K.back)); }
    else { const p = K.t === "par" ? POW(K.p.a.v, 2, 0, K.p.c.v) : K; add(POW(-p.k, p.n, p.b, p.c)); if(p.c) add(POW(p.k, p.n, 0, -p.c)); if(p.b) add(POW(p.k, p.n, -p.b, p.c)); add(POW(p.k, p.n === 2 ? 3 : 2, p.b, p.c)); add(POW(-p.k, p.n === 2 ? 3 : 2, p.b, p.c)); }
    return L;
  }

  /* ---------------- tab 5: a line meets a curve ---------------- */
  /* a line with fractions in it is written 3x + 4y = 25 */
  function gnL(L){ const g = (a, b) => b ? g(b, a % b) : a, d = L.k ? 1 : L.m.d * L.c.d / g(L.m.d, L.c.d); let A = r6(-L.m.v * d), B = d, C = r6(L.c.v * d); if(A < 0){ A = -A; B = -B; C = z0(-C); } return { A, B, C, d }; }
  const z0 = v => v === 0 ? 0 : v;
  function lnW(L, k){ const g = gnL(L); if(g.d === 1 || !L.m.n) return k === "T" ? cvT(LIN(L)) : cvH(LIN(L)); const X = k === "T" ? "~x~" : x_, Y = k === "T" ? "~y~" : y_, co = v => Math.abs(v) === 1 ? "" : vs(Math.abs(v)), t = `${co(g.A)}${X} ${g.B < 0 ? MINUS : "+"} ${co(g.B)}${Y} = ${vs(g.C)}`; return k === "T" ? t : eq(t); }
  const coS = (k, x) => k === 1 ? T_(x) : k === -1 ? `${MINUS}${numIn(toR(x))}` : `${T_(k)} × ${numIn(toR(x))}`;
  const same1 = L => L.m.v === 1 && !L.c.n;
  const TIMESW = ["never meet", "meet once", "meet twice"], quadH = p => eq(`${gpW(p, {}, "H")} = 0`);
  function stepsMeet(add, q, R, set){
    const { K, L, M, n } = R, kd = kindK(K), cir = K.t === "cir", rad = q.kind === "radar", gl = gnL(L), d = gl.d, LE = lnW(L, "H"), KE = cvH(K), m = L.m, c = L.c, topL = sh => { const A = r6(m.v * d), C = r6(sh.v * d); return A < 0 && C > 0 ? `${vs(C)} ${MINUS} ${A === -1 ? "" : vs(-A)}${x_}` : gpW({ a:toR(0), b:toR(A), c:toR(C) }, {}, "H"); }, lin = d > 1 ? FR(topL(c), d) : cvW(LIN(L), { bare:true }, "H"), lone = m.n === 0;
    add("sk", "Sketch first", `Sketch both of them in your book. What kind of graph is each one? Two points are enough for the line.`, { dur:900, ask:{ ms:2600, keep:true, q:rad ? `How many times does the ferry’s path meet the edge of the radar?` : "How many times do they meet?", ok:String(n), opts:[["2", "Twice"], ["1", "Once"], ["0", "Never"]], why:Object.fromEntries(["2", "1", "0"].map(k => [k, `${k === String(n) ? "Yes" : "Look at the graph"}: they ${TIMESW[n]}. ${n ? "The algebra will tell us exactly where." : "The algebra should agree."}`])) }, w:[{ h:KE }, { h:LE }] });
    if(d > 1) add("sub", `Make ${y_} the subject`, `Get the line ready to go into the ${kd === "line" ? "curve" : kd}: ${y_} on its own.`, { dur:900, say:`${eq(`${d}${y_} = ${topL(c)}`)}<br>${eq(`${y_} = ${lin}`)}`, w:[{ h:eq(`${y_} = ${lin}`) }] });
    /* one equation with only x in it */
    let A, Bw, Cw, tidy = [], why2, why3;
    if(cir){ const sx = K.a ? `(${apart(x_, K.a)})<sup>2</sup>` : X2, sh = subR(c, toR(K.b)), in0 = d > 1 ? FR(topL(sh), d) : K.b ? cvW(LIN({ m, c:sh }), { bare:true }, "H") : lin, br = m.n === 0 ? sq1(sh.v) : c.n === 0 && !K.b ? (m.v === 1 ? X2 : `(${lin})<sup>2</sup>`) : `${inBr(in0)}<sup>2</sup>`, r = N_(K.r2); A = eq(`${sx} + ${br} = ${r}`); Bw = eq(`${sx} + ${m.n === 0 ? T_(sh.v) : in0} = ${r}`); Cw = m.n === 0 ? eq(`${sx} = ${r}`) : d > 1 ? eq(`${sx} + ${FR(gpW({ a:mulR(mulR(m, m), toR(d * d)), b:toR(0), c:mulR(mulR(sh, sh), toR(d * d)) }, {}, "H"), d * d)} = ${r}`) : eq(`${sx} + ${gpW({ a:mulR(m, m), b:toR(0), c:mulR(sh, sh) }, {}, "H")} = ${r}`); why2 = `${Y2} is in the equation, so the whole of ${eq(m.n === 0 ? T_(sh.v) : in0)} has to be squared.`; why3 = m.n === 0 ? `Don’t leave the ${y_} out: it is ${T_(c)}.` : `${eq(`${inBr(in0)}<sup>2</sup>`)} has a middle term when you multiply it out.`;
      if(m.n && !sh.n){ if(K.b){ Cw = eq(`${sx} + ${inBr(lin)}<sup>2</sup> = ${r}`); why3 = `${eq(apart(y_, K.b))} goes in the bracket, not ${y_}: ${eq(`${lin} ${K.b < 0 ? "+" : MINUS} ${N_(Math.abs(K.b))} = ${in0}`)}.`; } else { const mx = `${eqR(absR(m), toR(1)) ? "" : N_(Math.abs(m.v))}${x_}`, m2 = `${eqR(mulR(m, m), toR(1)) ? "" : N_(m.v * m.v)}${X2}`; Cw = m.n < 0 ? eq(`${sx} ${MINUS} ${m2} = ${r}`) : eq(`${sx} + 2${eqR(m, toR(1)) ? x_ : ` × ${mx}`} = ${r}`); why3 = m.n < 0 ? `A square is never negative: ${eq(`(${lin})<sup>2</sup> = ${m2}`)}.` : `Squaring ${eq(mx)} gives ${eq(m2)}: it is multiplied by itself, not by 2.`; } }
      if(d > 1){ const ex = K.a ? gpW({ a:toR(1), b:toR(-2 * K.a), c:toR(K.a * K.a) }, {}, "H") : null; tidy.push(eq(`${d * d}${sx} + (${topL(sh)})<sup>2</sup> = ${N_(K.r2 * d * d)}`), eq(`${ex ? `${d * d}(${ex})` : d * d + X2} + ${gpW({ a:mulR(mulR(m, m), toR(d * d)), b:mulR(toR(2 * d * d), mulR(m, sh)), c:mulR(mulR(sh, sh), toR(d * d)) }, {}, "H")} = ${N_(K.r2 * d * d)}`)); }
      else if(m.n) tidy.push(eq(`${K.a ? gpW({ a:toR(1), b:toR(-2 * K.a), c:toR(K.a * K.a) }, {}, "H") : X2} + ${gpW({ a:mulR(m, m), b:mulR(toR(2), mulR(m, sh)), c:mulR(sh, sh) }, {}, "H")} = ${r}`)); }
    else if(K.t === "hyp"){ const f = FR(vs(Math.abs(K.k)), x_), fs = (K.k < 0 ? MINUS : "") + f; A = eq(`${fs} = ${lin}`); Bw = eq(`${vs(K.k)} = ${lin}`); Cw = eq(`${fs} + ${lin} = 0`).replace(`+ ${MINUS}`, `${MINUS} `); why2 = `${y_} is ${eq(fs)}, not ${vs(K.k)}.`; why3 = `They are equal to each other. They don’t add up to 0.`; tidy.push(eq(`${vs(K.k * d)} = ${gpW({ a:mulR(m, toR(d)), b:mulR(c, toR(d)), c:toR(0) }, {}, "H")}`)); }
    else { const P = gpW(K.p, {}, "H"); A = eq(`${P} = ${lin}`); Bw = eq(`${P} = 0`); Cw = eq(`${P} + ${lin} = 0`).replace(`+ ${MINUS}`, `${MINUS} `); why2 = `That is where the curve meets the ${axX}. We want where it meets the line.`; why3 = `They are equal to each other. They don’t add up to 0.`; if(d > 1) tidy.push(eq(`${gpW({ a:mulR(K.p.a, toR(d)), b:mulR(K.p.b, toR(d)), c:mulR(K.p.c, toR(d)) }, {}, "H")} = ${topL(c)}`)); }
    add("put", `One equation, only ${x_}`, `Where they meet, the same ${x_} and the same ${y_} fit both equations. So put one equation into the other.`, { dur:900, ask:{ q:"What can we write?", ok:"a", opts:uniq([["a", A], ["b", Bw], ["c", Cw]]), why:{ a:`Yes: ${cir ? `${y_} is ${eq(lin)}, so it goes in where ${y_} was` : `both of them are ${y_}, so they are equal`}.`, b:why2, c:why3 } }, w:[{ h:A, gate:"put" }] });
    /* tidy it up: everything on one side, then the simplest equation with whole numbers */
    const p0 = d > 1 ? { a:mulR(M.p.a, toR(cir ? d * d : d)), b:mulR(M.p.b, toR(cir ? d * d : d)), c:mulR(M.p.c, toR(cir ? d * d : d)) } : M.p, W0 = wholeP(p0), g = W0.reduce((s, v) => gcd(s, Math.abs(v)), 0) || 1, sg = W0[0] < 0 ? -1 : 1, ps = PQ(...W0.map(v => v / g * sg)), z = zerP(ps), f = facP(ps), same = cvH(PAR(p0)) === cvH(PAR(ps)); if(!same && !(cir && m.n === 0)) tidy.push(quadH(p0)); if(cir && m.n === 0 && !K.a){ tidy.push(eq(`${X2} = ${T_(r6(K.r2 - (c.v - K.b) ** 2))}`)); } else tidy.push(quadH(ps));
    const fac = f && z.n && !(cir && m.n === 0 && !K.a) ? eq(`${fpW(f, {}, "H")} = 0`) : null, multi = K.t === "hyp" ? `${x_} isn’t 0 here, so multiply both sides by it${d > 1 ? ` and by ${d}` : ""} first.` : d > 1 ? `Multiply both sides by ${cir ? `${eq(`${d}<sup>2</sup> = ${d * d}`)}` : d} first.` : "";
    add("tidy", "Tidy it up", `${multi ? multi + " Then get" : m.n === 0 && cir ? "Take away the number, and get" : "Get"} everything ${m.n === 0 && cir ? `except ${X2} on the right` : "on one side"}.`, { dur:1300, say:tidy.slice(-2).join("<br>"), w:tidy.map(h => ({ h })) });
    const r = z.r, D = discP(ps), noR = m.n === 0 && cir && !K.a, X = v => xE(v), two = (a, b) => `${X(a)} and ${X(b)}`;
    if(n === 2 && r) add("sol", "Solve it", noR ? `Take the square root of both sides.` : f ? `It factorises.` : `Use the quadratic formula.`, { dur:900, ask:{ ms:1300, q:`What is ${x_}?`, ok:"a", opts:three([["a", noR ? eq(`${x_} = ±${T_(r[1])}`) : two(r[0], r[1])], ["b", noR ? xE(r[1]) + " only" : two(negR(r[1]), negR(r[0]))], ["c", noR ? eq(`${x_} = ±${T_(mulR(r[1], r[1]))}`) : xE(r[1].n > 0 ? r[1] : r[0]) + " only"], ["d", two(r[0], negR(r[1]))]]), why:{ a:noR ? `Yes: ${eq(`${sq1(-r[1].v)} = ${T_(mulR(r[1], r[1]))}`)} too.` : `Yes: put either of them in and it comes to 0.`, b:noR ? `The negative number works too.` : `Put ${xE(negR(r[1]))} in: does it come to 0? Check the signs.`, c:noR ? `That is ${X2}. Take its square root.` : `That is one of them. They meet twice, so there is another.`, d:`Put ${xE(negR(r[1]))} in: does it come to 0?` } }, w:[fac && { h:fac, gate:"sol" }, { h:noR ? eq(`${x_} = ±${T_(r[1])}`) : eq(`${x_} = ${T_(r[0])} &nbsp;or&nbsp; ${x_} = ${T_(r[1])}`), gate:"sol" }].filter(Boolean) });
    else if(n === 2) add("sol", "Solve it", `It doesn’t factorise, so use the quadratic formula.`, { dur:1100, say:`${eq(`${x_} =`)} ${surdH(z.sd)}<br><small>about ${vs(z.v[0], 1)} and ${vs(z.v[1], 1)}</small>`, w:[{ h:`${eq(`${x_} =`)} ${surdH(z.sd)}` }] });
    else if(n === 1) add("sol", "Solve it", `It is a perfect square.`, { dur:900, ask:{ ms:1200, q:"What does that tell us?", ok:"a", opts:three([["a", `Only ${X(r[0])}: they touch`], r[0].n ? ["b", two(negR(absR(r[0])), absR(r[0]))] : ["b", "They meet twice"], ["c", "There is no answer: they never meet"]]), why:{ a:`Yes: both brackets are the same, so there is only one answer. The line just touches the curve. It is a tangent.`, b:r[0].n ? `Put ${xE(negR(r[0]))} in: does it come to 0?` : `How many different answers does it have?`, c:`Put ${xE(r[0])} in: it comes to 0.` } }, w:[fac && { h:fac, gate:"sol" }, { h:xE(r[0]), gate:"sol" }].filter(Boolean) });
    else add("sol", "What does it say?", noR ? `Look at the number on the right.` : `Work out what is under the root in the quadratic formula: ${eq(`${b_}<sup>2</sup> ${MINUS} 4${LV("a")}${c_}`)}.`, { dur:900, ask:{ q:"What does that tell us?", ok:"a", opts:[["a", "There is no answer, so they never meet"], ["b", "There is one answer, so they touch"], ["c", "There are two answers, so they meet twice"]], why:{ a:noR ? `Yes: a square is never negative.` : `Yes: ${eq(`${b_}<sup>2</sup> ${MINUS} 4${LV("a")}${c_} = ${T_(D)}`)}, and there is no square root of a negative number. The sketch says the same.`, b:noR ? `Can a square be ${T_(r6(K.r2 - (c.v - K.b) ** 2))}?` : `${eq(`${b_}<sup>2</sup> ${MINUS} 4${LV("a")}${c_} = ${T_(D)}`)}. It would have to be 0 for that.`, c:noR ? `Can a square be ${T_(r6(K.r2 - (c.v - K.b) ** 2))}?` : `${eq(`${b_}<sup>2</sup> ${MINUS} 4${LV("a")}${c_} = ${T_(D)}`)}. It would have to be positive for that.` } }, w:[!noR && { h:eq(`${b_}<sup>2</sup> ${MINUS} 4${LV("a")}${c_} = ${T_(D)}`), gate:"sol" }, SENT(rad ? "The ferry never comes into range" : "They never meet", { ans:true, gate:"sol" })].filter(Boolean) });
    if(n && r){
      const P = M.pts, PL = a => listAnd(a.map(PP)), sw = P.map(p => [p[1], p[0]]), flat = P.map(p => [p[0], 0]), neg2 = P.map(p => [p[0], -p[1]]), setP = A => A.every(a => P.some(z => eqP(a, z))) && P.every(z => A.some(a => eqP(a, z))), extra = cir && n === 2 && !lone && !K.b && P.every(p => p[1]) ? P.flatMap(p => [p, [p[0], -p[1]]]) : null;
      add("pts", "Find the points", `A point needs a ${y_} as well. The line is the easy one to use.`, { dur:900, ask:{ ms:1300, q:n === 2 ? "Where do they meet?" : "Where do they touch?", ok:"a", opts:three([["a", PL(P)], extra ? ["e", extra.map(PP).join(", ")] : null, setP(sw) ? null : ["b", PL(sw)], setP(flat) ? null : ["c", PL(flat)], setP(neg2) ? null : ["d", PL(neg2)], ["f", PL(P.map(z => [z[0], r6(z[1] + 1)]))]].filter(Boolean)), why:{ a:`Yes: ${P.map(p => lone ? "" : `at ${xE(p[0])}, ${same1(L) ? yE(p[1]) : eq(`${y_} = ${subLine(L, p[0])} = ${T_(p[1])}`)}`).filter(Boolean).join(" and ") || `${y_} is ${T_(c)} all the way along the line`}.`, b:`${x_} goes first.`, c:`Those are on the ${axX}. Put each ${x_} into ${LE}.`, d:`Put each ${x_} into ${LE} and check the signs.`, e:`All four are on the circle, but only two of them are on the line. Put each ${x_} into the line.`, f:`Put each ${x_} into ${LE} and work out ${y_} again.` } }, w:[{ h:PL(P), ans:true, gate:"pts" }] });
      const p = P[P.length - 1], ps2 = P.slice().sort((a, b) => a[0] - b[0]); add("chk", "Does it fit both?", rad ? (n === 2 ? `Going from left to right, the ferry comes into range at ${PP(ps2[0])} and leaves at ${PP(ps2[1])}.` : `The ferry only touches the edge of the radar, at ${PP(p)}.`) : `Try ${PP(p)} in both of the equations.`, { dur:1700, say:`${PP(p)}<br>${lone || same1(L) ? LE : d > 1 ? eq(`${coA(gl.A, p[0])} ${gl.B < 0 ? MINUS : "+"} ${coA(Math.abs(gl.B), p[1])} = ${T_(gl.C)}`) : eq(`${subLine(L, p[0])} = ${T_(p[1])}`)} ✓<br>${cir ? eq(`${K.a || K.b ? putC(K, p) : sqs(p)} = ${T_(K.r2)}`) : K.t === "hyp" ? eq(`${FR(vs(K.k), T_(p[0]))} = ${T_(p[1])}`) : subW(K.p, p[0], `= ${T_(p[1])}`)} ✓`, w:[SENT(rad ? (n === 2 ? `In range from ${PP(ps2[0])} to ${PP(ps2[1])}` : `Touches at ${PP(p)}`) : `${PP(p)} fits both ✓`)] });
    }
    add("live", "Explore", `Drag the line up and down, or make it steeper. When does it only touch the curve? What happens to the equation then?`, { side:meetCard, sideKey:"live" });
  }
  const coA = (k, v) => k === 1 ? numIn(toR(v)) : `${T_(k)} × ${numIn(toR(v))}`;
  const subLine = (L, x) => L.m.d * L.c.d > 1 ? (d => FR(`${L.m.n < 0 && L.c.n > 0 ? `${vs(r6(L.c.v * d))} ${MINUS} ${coS(r6(-L.m.v * d), x)}` : `${coS(r6(L.m.v * d), x)}${L.c.n ? ` ${L.c.n < 0 ? MINUS : "+"} ${vs(Math.abs(r6(L.c.v * d)))}` : ""}`}`, d))(gnL(L).d) : L.m.n === 0 ? T_(L.c) : `${L.m.v === 1 ? T_(x) : L.m.v === -1 ? `${MINUS}${numIn(toR(x))}` : `${ratH(L.m)} × ${numIn(toR(x))}`}${L.c.n ? ` ${L.c.n < 0 ? MINUS : "+"} ${ratH(absR(L.c))}` : ""}`;

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CT = COL.tealD, CA = COL.times, CB = COL.step, CS = COL.start, CG = COL.ans, GREY = "#94a3b8";
  const spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot), HR = () => clamp(G.u * .55, 9, 15), rD = () => G.u * .42, rs = () => G.u * .3, OUTF = { fi:[0, .01] };
  G.numGap = -2;
  const PTt = p => ptRT([toR(p[0]), toR(p[1])]), v1 = v => vs(Math.abs(v) < .05 ? 0 : v, 1);
  /* a point as it can be written: exact when it is a whole number, a half or a quarter, else to 1 decimal place */
  const okV = v => isInt(r6(v) * 4), PTa = p => p.every(okV) ? PTt(p) : `(${v1(p[0])}, ${v1(p[1])})`;

  /* ---------------- the plane ---------------- */
  const sqW = r => ({ x0:-r, x1:r, y0:-r, y1:r }), ROAMT = { 1:sqW(10.9), 2:sqW(9.4), 3:{ x0:-4.6, x1:4.6, y0:-5.4, y1:5.4 }, 4:sqW(8.4), 5:sqW(7.4) };
  function winFor(k){ const R = S.R, q = S.q, id = idAt(k); if(id === "live") return q.tab === 4 ? R.win : uni(R.win, ROAMT[q.tab]); if(q.kind === "hand" && id === "half") return R.zoom; if(q.tab === 1 && id === "what" && R.r2 !== 100) return sqW(R.r * 2 + Math.max(1, R.r * .2)); return R.win; }
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k); if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ease(seg(G.e, 0, .7))); } G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = planeNow(k); G.e = e; return F; }
  const inP = (F, p) => p[0] > F.x0 && p[0] < F.x1 && p[1] > F.y0 && p[1] < F.y1;
  const pt = (sp, F, key, p, o) => inP(F, p) && ptS(sp, key, F, p, Object.assign({ h:PTa(p), c:CG, r:rD(), pri:7 }, o || {}));
  const offOf = (c, p) => [p[0] - c[0] || .2, -(p[1] - c[1]) || -.6];

  /* a little picture at a centre */
  const ICO = {
    tower:`<path d="M12 5L7 22M12 5l5 17M8.600 17h6.800M10 11.500h4" /><circle cx="12" cy="4.500" r="1.500" fill="currentColor"/><path d="M7.600 1.500a5 5 0 000 6M16.400 1.500a5 5 0 010 6"/>`,
    quake:`<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M5.500 12.500h3l1.500-4 2.500 7.500 2-5 1 1.500h3"/>`,
    light:`<path d="M9.500 9L8 22h8L14.500 9zM9 6h6v3H9zM12 3.200V6M9 14.500h6M3 5.500l3 1M21 5.500l-3 1"/>`,
    ship:`<path d="M3 14.500h18l-2.500 5.500h-13zM8 14.500V9h8v5.500M12 9V4M12 4l3.500 1.500L12 7"/>`,
    ferry:`<path d="M2.500 14h19l-3 6h-13zM6 14v-4h12v4M9 10V7h6v3"/>`
  };
  function icoS(sp, key, P, id, o){ o = o || {}; const s = (o.s || 2.5) * G.u, c = o.c || COL.line; sp.push(rawS(key, `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(s * .62)}" fill="#fff" stroke="${c}" stroke-width="1.8"/><g transform="translate(${f1(P[0] - s * .43)} ${f1(P[1] - s * .43)}) scale(${(s * .86 / 24).toFixed(3)})" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" color="${c}">${ICO[id]}</g>`, Object.assign({ z:3, keep:{ x0:P[0] - s * .62, x1:P[0] + s * .62, y0:P[1] - s * .62, y1:P[1] + s * .62 }, hide:{ x0:P[0] - s * .7, x1:P[0] + s * .7, y0:P[1] - s * .7, y1:P[1] + s * .7 } }, o.fx || {}))); }

  /* across in orange, up in purple, and the straight way in teal: the triangle from a centre to a point.  o = { ax, ay, h words, t, hyp:false } */
  function legS(sp, key, F, A, P, o){
    o = o || {}; const u = G.u, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o; if(t <= 0) return; const a = F.P(A), p = F.P(P), c = F.P([P[0], A[1]]), w = Math.abs(c[0] - a[0]), h = Math.abs(c[1] - p[1]), sw = Math.max(3, u * .2), fs = o.fs || u * 1.02, tx = seg(t, 0, .36), ty = seg(t, .3, .66), th = seg(t, .6, 1), oy = p[1] <= a[1] ? 1 : -1, ox = p[0] >= a[0] ? 1 : -1, fx = t < 1 ? OUTF : {};
    if(w > 1 && h > 1) sp.push(pgS(key + "f", [a, c, p], Object.assign({ fill:"rgba(13,148,136,.10)", o:op * th, z:1 }, fx)));
    if(w > 1) sp.push(lnS(key + "x", a, lerp2(a, c, tx), CB, Object.assign({ sw, z:2, o:op }, fx))); if(h > 1 && ty > 0) sp.push(lnS(key + "y", c, lerp2(c, p, ty), CA, Object.assign({ sw, z:2, o:op }, fx)));
    if(w > u * 1.3 && h > u * 1.3 && th > 0){ const m = Math.min(u * .55, w * .25, h * .25); sp.push(plS(key + "m", [[c[0] - ox * m, c[1]], [c[0] - ox * m, c[1] - oy * m], [c[0], c[1] - oy * m]], COL.soft, Object.assign({ sw:1.8, z:2, soft:true, o:op * th }, fx))); }
    if(o.hyp !== false && th > 0) sp.push(lnS(key + "h", a, lerp2(a, p, th), CT, Object.assign({ sw:sw * .9, z:2, o:op, dash:o.dash }, fx)));
    if(o.ax && w > u * .8) { const x = (a[0] + c[0]) / 2, y0 = a[1] + fs * .34; sp.push(txS(key + "a", x, y0 + oy * fs * .84, o.ax, Object.assign({ fs, c:CB, pri:6, o:op * seg(t, .3, .5), alts:[{ x, y:y0 - oy * fs * .84, pen:5 }, { x, y:y0 + oy * fs * 1.9, pen:3 }, { x:x + ox * w * .22, y:y0 + oy * fs * .84, pen:2 }, { x, y:y0 - oy * fs * 1.9, pen:8 }] }, fx))); }
    if(o.ay && h > u * .8){ const W = txW(o.ay, fs), y = (c[1] + p[1]) / 2 + fs * .34, x = z => c[0] + ox * z * (W / 2 + fs * .4); sp.push(txS(key + "b", x(1), y, o.ay, Object.assign({ fs, c:CA, pri:6, o:op * seg(t, .6, .8), alts:[{ x:x(-1), y, pen:5 }, { x:x(1), y:y + fs, pen:2 }, { x:x(1), y:y - fs, pen:2 }, { x:x(2), y, pen:6 }, { x:x(-1), y:y + fs, pen:7 }, { x:x(-1), y:y - fs, pen:7 }] }, fx))); }
    if(o.h && th > 0){ const d = dist(a, p) || 1, n = [(p[1] - a[1]) / d, -(p[0] - a[0]) / d], s = n[0] * (c[0] - (a[0] + p[0]) / 2) + n[1] * (c[1] - (a[1] + p[1]) / 2) > 0 ? -1 : 1, W = txW(o.h, fs), C = [], FAR2 = []; [.5, .6, .4, .72, .3].forEach((z, i) => [s, -s].forEach((g, j) => { const m = lerp2(a, p, z), r = Math.abs(n[0]) * W / 2 + Math.abs(n[1]) * fs * .45 + u * .34; C.push({ x:m[0] + n[0] * g * r, y:m[1] + n[1] * g * r + fs * .33, pen:i * 1.3 + j * 4 }); if(!i) FAR2.push({ x:m[0] + n[0] * g * (r + fs), y:m[1] + n[1] * g * (r + fs) + fs * .33, pen:9 + j }); })); C.push(...FAR2); sp.push(txS(key + "l", C[0].x, C[0].y, o.h, Object.assign({ fs, c:CT, pri:6, o:op * th, alts:C.slice(1) }, fx))); }
  }
  /* a dashed line up the plane or across it, with its equation */
  const upS = (sp, F, key, x, o) => lineS(sp, key, F, UP(x), (o && o.c) || COL.soft, Object.assign({ dash:"7 6", sw:Math.max(2.2, G.u * .14), z:1 }, o || {})), levS = (sp, F, key, y, o) => lineS(sp, key, F, LN(0, y), (o && o.c) || COL.soft, Object.assign({ dash:"7 6", sw:Math.max(2.2, G.u * .14), z:1 }, o || {}));

  /* ---------------- tab 1 ---------------- */
  function sceneDisc(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), far = q.kind === "tower", thru = q.kind === "thru", past = i => IDX[i] != null && k > IDX[i], K = R.K, V = S.votes[id]; planeS(sp, F);
    if(id === "live") return discLive(sp, F);
    if(far){ icoS(sp, "ico", F.P([0, 0]), q.id, { s:G.card ? 2.9 : 2.4 }); if(q.at && (id === "card" || id === "try")) pt(sp, F, "P", q.at, { c:CT, off:offOf([0, 0], q.at) }); } else if(!["tidy", "card"].includes(id) || thru) sp.push(dotS("O", F.P([0, 0]), CS, rD(), { z:3 }));
    if(id === "card" || id === "tidy"){ if(thru) pt(sp, F, "P", q.p, { c:CT, off:offOf([0, 0], q.p) }); return sp; }
    if(id === "try"){
      const l = needLive(), n = l.pts.length; l.pts.forEach((p, i) => { const ok = fitsK(K, p), last = i === n - 1; if(q.at && eqP(p, q.at)) return; if(last){ const d = Math.sqrt(p[0] * p[0] + p[1] * p[1]); sp.push(lnS("tl", F.P([0, 0]), F.P(p), ok ? CG : COL.soft, { sw:Math.max(2.4, u * .16), dash:ok ? null : "7 5", z:1 })); pt(sp, F, "T", p, { c:ok ? CG : COL.unk, h:ok ? PTt(p) : `${PTt(p)}  ${isInt(d) ? vs(d) : v1(d)} km`, off:offOf([0, 0], p) }); } else sp.push(dotS("t" + p.join("_"), F.P(p), ok ? CG : COL.faint, ok ? rs() * 1.1 : rs() * .8, { z:3 })); }); return sp;
    }
    /* all the whole-number places */
    const some = (t, big) => R.all.forEach((p, i) => { const o = seg(t, i / R.all.length * .6, i / R.all.length * .6 + .4); if(o > 0) sp.push(dotS("a" + i, F.P(p), CG, rs() * (big || 1.1), { z:3, o })); }), ring = (t, from) => curveK(sp, "ring", F, K, CT, { t, from }), rTx = far ? `${q.at ? rootT(R.r2) : T_(q.r)} km` : rootT(R.r2);
    if(far){
      if(id === "same"){ const t = rv(k, "same"); if(t > 0) some(seg(t, 0, .5)); legS(sp, "tr", F, [0, 0], R.tri, { t:V != null ? 1 : seg(e, .2, 1), ax:T_(R.tri[0]), ay:T_(R.tri[1]), h:q.at && !(rv(k, "same") > 0) ? "?" : rTx }); pt(sp, F, "P", R.tri, { off:offOf([0, 0], R.tri) }); return sp; }
      some(1);
    }
    const a0 = (thru || far) ? (Math.atan2(R.tri[1], R.tri[0]) / 2 / Math.PI + 1) % 1 : 0, rad = (g, lab, o) => { const p = [R.r * Math.cos(g * 2 * Math.PI), R.r * Math.sin(g * 2 * Math.PI)]; legS(sp, "rd", F, [0, 0], p, Object.assign({ t:1, h:lab }, o || {})); };
    if(id === "sum"){ const t = rv(k, "sum"); if(t > 0) legS(sp, "tr", F, [0, 0], q.p, { t, ax:T_(Math.abs(q.p[0])), ay:T_(Math.abs(q.p[1])), h:rootT(R.r2) }); pt(sp, F, "P", q.p, { c:CT, off:offOf([0, 0], q.p) }); return sp; }
    if(id === "r"){ const t = rv(k, "r"); if(t > 0) sp.push(lnS("rl", F.P([0, 0]), F.P([R.r * t, 0]), CT, { sw:Math.max(3, u * .2), z:2, fi:[0, .01] })); if(t > .7) radLab(sp, F, rTx, seg(t, .7, 1)); return sp; }
    const four = (t, w) => [[R.r, 0], [0, R.r], [-R.r, 0], [0, -R.r]].forEach((p, i) => { const o = seg(t, i * .2, i * .2 + .3); if(o > 0) pt(sp, F, "f" + i, p, { h:niceR(R.r2) && (w == null || w > .5 || S.pr >= 1) ? PTa(p) : null, o, off:[p[0] ? Math.sign(p[0]) : .8, p[1] ? -Math.sign(p[1]) : -1] }); });
    if(id === "four"){ sp.push(lnS("rl", F.P([0, 0]), F.P([R.r, 0]), CT, { sw:Math.max(3, u * .2), z:2 })); radLab(sp, F, rTx, 1); four(seg(e, .1, 1)); return sp; }
    if(!far && !thru){ if(id === "ring") { four(1, 1 - seg(e, 0, .1)); } else [[R.r, 0], [0, R.r], [-R.r, 0], [0, -R.r]].forEach((p, i) => sp.push(dotS("f" + i, F.P(p), CG, rs(), { z:3 }))); }
    if(thru){ const L = symP(q.p), t = id === "sym" ? rv(k, "sym") : 1; if(id === "sym" && t <= 0) legS(sp, "tr", F, [0, 0], q.p, { ax:T_(Math.abs(q.p[0])), ay:T_(Math.abs(q.p[1])), h:rootT(R.r2) }); L.forEach((p, i) => { const o = seg(t, i * .08, i * .08 + .3); if(o > 0 && !eqP(p, q.p)) { if(id === "sym" && L.length <= 8 && !G.card && F.s > u * .9) pt(sp, F, "s" + i, p, { o, off:offOf([0, 0], p), pri:5, r:rs() * 1.1 }); else sp.push(dotS("s" + i, F.P(p), CG, rs() * 1.1, { z:3, o })); } }); if(id !== "what") pt(sp, F, "P", q.p, { c:CT, off:offOf([0, 0], q.p) }); if(id === "sym") return sp; }
    if(id === "ring"){ if(e < 1){ ring(e, a0); rad(a0 + e, null, { ax:null }); } else { ring(1); rad(a0, rTx); } labK(sp, "lab", F, K, cvT(K), CT, { o:seg(e, .93, 1) }); return sp; }
    if(id === "what"){ const t = rv(k, "what"); ring(1); if(t > 0){ const K2 = CIR(0, 0, R.r2 !== 100 ? r6(R.r2 * 4) : 25); curveK(sp, "ring2", F, K2, CB, { t, from:a0 }); labK(sp, "lab2", F, K2, cvT(K2), CB, { o:seg(t, .8, 1) }); } if(t < .3) labK(sp, "lab", F, K, cvT(K), CT, { pri:4, o:1 - seg(t, 0, .3) }); return sp; }
    ring(1);
    if(id === "two"){ const t = rv(k, "two"), y = Math.sqrt(R.y2); upS(sp, F, "xl", R.x2, { t:seg(e, .2, .9), from:0, c:COL.step }); if(t > 0) [1, -1].forEach((s, i) => { const Q = [R.x2, s * y]; sp.push(lnS("yl" + i, F.P([R.x2, 0]), lerp2(F.P([R.x2, 0]), F.P(Q), seg(t, 0, .7)), CA, { sw:Math.max(3, u * .2), z:2, fi:[0, .01] })); if(t > .6) pt(sp, F, "y" + i, Q, { h:`(${vs(R.x2)}, ${s < 0 ? MINUS : ""}${rootT(R.y2)})`, off:[1, -s], o:seg(t, .6, .9), pri:8 }); }); return sp; }
    if(id === "in"){ const t = rv(k, "in"), inn = R.pv < R.r2; if(t > 0) legS(sp, "tr", F, [0, 0], q.p, { t, ax:vs(Math.abs(q.p[0])), ay:vs(Math.abs(q.p[1])), h:(isInt(Math.sqrt(R.pv)) ? "" : "≈ ") + v1(Math.sqrt(R.pv)), dash:"7 5" }); pt(sp, F, "H", q.p, { c:t > .9 ? (inn ? CG : COL.red) : COL.unk, off:[Math.sign(q.p[0]), -Math.sign(q.p[1]) * .8], pri:8 }); return sp; }
    return sp;
  }
  const radLab = (sp, F, h, o) => { const P = F.P([S.R.r / 2, 0]), u = G.u; sp.push(txS("rlt", P[0], P[1] - u * .5, h, { c:CT, o, pri:8, alts:[{ x:P[0] + u, y:P[1] - u * .5 }, { x:P[0] - u, y:P[1] - u * .5 }, { x:P[0], y:P[1] + u * 2.3 }] })); };
  function discLive(sp, F){
    const l = needLive(), K = CIR(0, 0, l.r2), on = Math.abs(l.p[0] ** 2 + l.p[1] ** 2 - l.r2) < 1e-9, L = gridOn(K, { x0:-11, x1:11, y0:-11, y1:11 }), z = l.p[0] || l.p[1]; sp.push(dotS("O", F.P([0, 0]), CS, rD(), { z:3 })); curveK(sp, "ring", F, K, on ? CG : CT, { sw:lw() * (on ? 1.35 : 1) }); L.forEach((p, i) => { if(!eqP(p, l.p)) sp.push(dotS("g" + i, F.P(p), CG, rs(), { z:3 })); }); labK(sp, "lab", F, K, cvT(K), on ? CG : CT, { pri:4 });
    if(z){ const c = r6(l.p[0] ** 2 + l.p[1] ** 2); legS(sp, "tr", F, [0, 0], l.p, { ax:l.p[0] ? vs(Math.abs(l.p[0])) : null, ay:l.p[1] ? vs(Math.abs(l.p[1])) : null, h:l.p[0] && l.p[1] ? rootT(c) : null }); } hanS(sp, F, "hP", l.p, on ? CG : COL.unk, PTt(l.p), offOf([0, 0], l.p)); return sp;
  }
  /* a point that can be dragged, with its name clear of the handle */
  function hanS(sp, F, key, p, c, h, off){ const P = F.P(p), u = G.u; sp.push(hdlS(key, P, c, HR())); if(h){ const C = roundP(P, txW(h, u), u, HR() * 1.25, off || [0, -1]); sp.push(txS(key + "t", C[0].x, C[0].y, h, { fs:u, c, pri:9, alts:C.slice(1), z:4 })); } }

  /* ---------------- tab 2 ---------------- */
  function sceneCen(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, K = R.K, C = [K.a, K.b], V = S.votes[id], at = i => atS(k, i), T = i => isS(k, i) ? rv(k, i) : at(i) ? 1 : 0; if(q.kind === "gen" && ["grp", "hx", "hy", "both"].includes(id)) return sceneBox(k);
    const F = planeNow(k); planeS(sp, F); if(id === "live") return cenLive(sp, F);
    const cen = (o, off) => pt(sp, F, "C", C, { c:CS, o, off:off || [C[0] >= 0 ? -.6 : .6, 1], pri:9 }), ring = (t, c) => R.r2 > 0 && curveK(sp, "ring", F, K, c || CT, { t, from:0 }), rt = rootT(Math.max(0, R.r2)), qg = [K.a + R.r * Math.cos(.72), K.b + R.r * Math.sin(.72)];
    if(q.kind === "gen"){
      if(id === "card") return sp; const t = id === "cr" ? rv(k, "cr") : 1; if(t <= 0) return sp; if(R.r2 < 0){ const P = F.P([0, 0]); sp.push(noneS(F, t)); return sp; } cen(seg(t, 0, .3)); if(R.r2 === 0) return sp; if(t > .25) legS(sp, "rd", F, C, [r6(K.a + R.r), K.b], { t:seg(t, .1, .5), h:rt }); ring(seg(t, .4, 1)); if(id === "chk"){ pt(sp, F, "H", R.ch, { off:offOf(C, R.ch), o:seg(e, .3, .7) }); labK(sp, "lab", F, K, cvT(K), CT, { pri:4 }); } return sp;
    }
    if(q.kind === "rcen"){
      if(id === "card" || id === "tidy") return sp; const tc = T("c"); if(tc > 0){ if(id === "c" || id === "r"){ upS(sp, F, "cx", K.a, { t:tc, from:0, c:CB }); levS(sp, F, "cy", K.b, { t:tc, from:0, c:CA }); } cen(seg(tc, .4, .8)); } if(id === "c") return sp; const tr = T("r"); if(tr > 0) legS(sp, "rd", F, C, [r6(K.a + R.r), K.b], { t:tr, h:rt }); if(id === "r") return sp;
      [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach((d, i) => { const p = [r6(K.a + d[0] * R.r), r6(K.b + d[1] * R.r)], o = id === "four" ? seg(e, .1 + i * .2, .4 + i * .2) : 1; if(o > 0) pt(sp, F, "f" + i, p, { h:niceR(R.r2) && id === "four" ? PTa(p) : null, o, off:[d[0] || .5, -d[1] || -.6], r:id === "four" ? rD() : rs() }); }); if(id === "four") return sp;
      const t = rv(k, "axis"); if(t > 0){ ring(t); if(t > .9){ const v = R.r2 - K.b * K.b; (v < -1e-9 ? [] : v < 1e-9 ? [K.a] : [K.a - Math.sqrt(v), K.a + Math.sqrt(v)]).forEach((x, i) => sp.push({ t:"cir", k:"m" + i, x:F.X(x), y:F.Y(0), r:u * .62, c:CB, sw:3, z:4, o:seg(t, .9, 1) })); labK(sp, "lab", F, K, cvT(K), CT, { pri:4 }); } } return sp;
    }
    const ends = q.P ? () => { pt(sp, F, "P", q.P, { c:CT, off:offOf(C, q.P), pri:8 }); if(q.Q){ pt(sp, F, "Q", q.Q, { c:CT, off:offOf(C, q.Q), pri:8 }); if(["card", "mid"].includes(id)) sp.push(lnS("dia", F.P(q.Q), F.P(q.P), CT, { sw:Math.max(3, u * .19), z:2 })); } } : () => {};
    if(id === "card" || id === "mid"){ ends(); if(q.give !== "di") cen(1, id === "card" && q.give === "cr" ? [0, 1] : null); else { const t = id === "mid" ? rv(k, "mid") : 0; if(t > 0) cen(t); } if(q.give === "cr") legS(sp, "rd", F, C, [K.a + R.r, K.b], { h:rt }); return sp; }
    cen(1, id === "slide" && e > .16 ? [1, .9] : null); if(id === "rad"){ const t = rv(k, "rad"); ends(); if(t > 0) legS(sp, "tr", F, C, q.P, { t, ax:T_(Math.abs(q.P[0] - K.a)), ay:T_(Math.abs(q.P[1] - K.b)), h:rt }); return sp; }
    if(id === "way" || id === "eq"){ const t = id === "way" ? rv(k, "way") : 1; if(q.P && id === "way") ends(); legS(sp, "ge", F, C, qg, { t:t > 0 ? t : 0, ax:tLess("x", K.a), ay:tLess("y", K.b), h:rt }); ptS(sp, "X", F, qg, { h:"(~x~, ~y~)", c:CT, r:rD(), off:[1, -.8], pri:8 }); if(id === "eq"){ const s = rv(k, "eq"); if(s > 0) curveK(sp, "ring", F, K, CT, { t:s, from:.72 / 2 / Math.PI }); } return sp; }
    if(id === "slide"){ const t = ease(seg(e, .12, .92)), M = CIR(K.a * t, K.b * t, R.r2); ring(1); curveK(sp, "was", F, CIR(0, 0, R.r2), GREY, { dash:"7 6", sw:lw() * .8, z:1, off:true }); if(t < 1) curveK(sp, "mov", F, M, CB, { sw:lw() * .9, z:3, off:true, fi:[0, .05] }); sp.push(linS("ar", F.P([0, 0]), F.P(C), CB, { sw:Math.max(2.6, u * .16), o:seg(e, .05, .2), z:3, fi:[0, .01] })); return sp; }
    ring(1); if(id === "chk"){ pt(sp, F, "H", R.ch, { off:offOf(C, R.ch), o:seg(e, .2, .6) }); legS(sp, "tr", F, C, R.ch, { t:seg(e, .3, 1), ax:R.ch[0] !== K.a ? T_(Math.abs(R.ch[0] - K.a)) : null, ay:R.ch[1] !== K.b ? T_(Math.abs(R.ch[1] - K.b)) : null }); } return sp;
  }
  const tLess = (v, a) => a ? `~${v}~ ${a < 0 ? "+" : MINUS} ${T_(Math.abs(a))}` : `~${v}~`;
  /* x² − 6x as a square with a corner missing */
  /* nothing to draw: say so, in the biggest empty corner */
  function noneS(F, o){ const { ax, ay } = axAt(F), x = ax > F.x + F.w / 2 ? (F.x + ax) / 2 : (ax + F.R) / 2, y = ay > F.y + F.h / 2 ? (F.y + ay) / 2 : (ay + F.B) / 2, fs = Math.min(G.u * 1.3, F.w * .4 / txW("No point fits", 1, "ui")); return txS("none", x, y, "No point fits", { cls:"ui", fs, c:COL.muted, o, own:true }); }
  function sceneBox(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, b = boxAt(k), [D, E] = R.g, L = [["x", D, "hx"], ["y", E, "hy"]], tall = b.h > b.w * 1.05, gap = u * 1.6, lw = Math.max(...L.map(z => z[1] ? txW(`+ ${T_(Math.abs(z[1] / 2))}`, u * 1.2) : 0)), mL = Math.max(u * 1.9, lw + u * .7), s = tall ? Math.min(b.w - mL - u, (b.h - gap * 3.4) / 2) : Math.min((b.w - 2 * mL - u) / 2, b.h * .68); G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h };
    L.forEach(([v, c, i], j) => {
      const cy = tall ? b.y + b.h / 2 + (j ? 1 : -1) * (s + gap * 1.6) / 2 : b.y + b.h / 2, x0 = tall ? b.x + (b.w - s - mL) / 2 + mL : b.x + (b.w - 2 * (s + mL)) / 2 + j * (s + mL) + mL, y0 = cy - s / 2 + u * .5, big = c ? s * .64 : s * .72, sm = c ? s - big - u * .5 : 0, h = c / 2, fs = Math.min(u * 1.35, s * .12), T = isS(k, i) ? rv(k, i) : atS(k, i) || !c ? 1 : 0, done = T > 0, N = z => T_(Math.abs(z)), sq = (key, x, y, w, hh, fill, st, o) => sp.push(rawS(key + v, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(u * .25)}" fill="${fill}" stroke="${st}" stroke-width="2"${o && o.dash ? ` stroke-dasharray="7 6"` : ""}/>`, Object.assign({ z:1 }, o && o.s || {}))), tx = (key, x, y, t, col, o) => sp.push(txS(key + v, x, y + fs * .34, t, Object.assign({ fs, c:col, fix:true, z:3 }, o || {})));
      const half = `${c < 0 ? MINUS : "+"} ${N(h)}`, term = `${c < 0 ? MINUS : ""}${Math.abs(h) === 1 ? "" : N(h)}~${v}~`, op = id === "grp" ? 0 : 1, show = id === "grp" ? 1 : 1;
      sq("A", x0, y0, big, big, "#ccfbf1", "#5eead4"); tx("At", x0 + big / 2, y0 + big / 2, `~${v}~^{2}`, COL.tealD); tx("Hx", x0 + big / 2, y0 - fs * .8, `~${v}~`, COL.line); tx("Hy", x0 - fs * .8, y0 + big / 2, `~${v}~`, COL.line);
      if(c){ sq("B", x0 + big + 3, y0, sm, big, "#ffedd5", "#fdba74"); sq("C", x0, y0 + big + 3, big, sm, "#ffedd5", "#fdba74"); const f2 = Math.min(fs, sm * .62 / Math.max(.6, txW(term, 1))); sp.push(txS("Bt" + v, x0 + big + 3 + sm / 2, y0 + big / 2 + f2 * .34, term, { fs:Math.max(f2, u * .7), c:COL.step, fix:true, z:3 }), txS("Ct" + v, x0 + big / 2, y0 + big + 3 + sm / 2 + fs * .34, term, { fs, c:COL.step, fix:true, z:3 })); tx("Kx", x0 + big + 3 + sm / 2, y0 - fs * .8, half, COL.step, { fs:Math.min(fs, sm * .9 / txW(half, 1)) }); tx("Ky", x0 - Math.max(fs * .9, txW(half, fs * .9) / 2 + u * .2), y0 + big + 3 + sm / 2, half, COL.step, { fs:fs * .9 });
        const now = isS(k, i); sq("D", x0 + big + 3, y0 + big + 3, sm, sm, done ? "#dcfce7" : now ? "#fdf2f8" : "#fff", done ? "#86efac" : now ? COL.unk : COL.faint, { dash:!done }); const ans = N(h * h), f3 = Math.min(fs, sm * .8 / Math.max(.5, txW(ans, 1))); if(done) tx("Dt", x0 + big + 3 + sm / 2, y0 + big + 3 + sm / 2, ans, COL.ans, { fs:Math.max(f3, u * .66), o:T }); else tx("Dq", x0 + big + 3 + sm / 2, y0 + big + 3 + sm / 2, "?", now ? COL.unk : COL.soft); }
    }); return sp;
  }
  function cenLive(sp, F){
    const l = needLive(), K = CIR(l.a, l.b, l.r2), C = [l.a, l.b]; if(l.r2 > 0){ const tch = [Math.abs(l.a) === Math.sqrt(l.r2), Math.abs(l.b) === Math.sqrt(l.r2)], r = Math.sqrt(l.r2); curveK(sp, "was", F, CIR(0, 0, l.r2), COL.faint, { dash:"7 6", sw:lw() * .7, z:1, off:true }); curveK(sp, "ring", F, K, CT, { sw:lw() * 1.1 }); if(tch[1]) sp.push({ t:"cir", k:"tx", x:F.X(l.a), y:F.Y(0), r:G.u * .6, c:CG, sw:3, z:4, o:1 }); if(tch[0]) sp.push({ t:"cir", k:"ty", x:F.X(0), y:F.Y(l.b), r:G.u * .6, c:CG, sw:3, z:4, o:1 }); if(S.q.kind !== "gen") sp.push(lnS("rl", F.P(C), F.P([l.a + r, l.b]), CT, { sw:Math.max(2.4, G.u * .15), z:2 }), hdlS("hR", F.P([l.a + r, l.b]), CT, HR() * .85)); labK(sp, "lab", F, K, cvT(K), CT, { pri:4 }); }
    if(S.q.kind === "gen"){ if(l.r2 >= 0) pt(sp, F, "C", C, { c:CS, off:[0, 1], pri:9 }); else sp.push(noneS(F, 1)); } else hanS(sp, F, "hC", C, CS, PTt(C), [0, 1]); return sp;
  }

  /* ---------------- tab 3 ---------------- */
  function markS(sp, F, key, p, ok){ if(!p) return; const P = F.P(p), u = G.u; sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:u * .66, c:ok == null ? COL.unk : ok ? CG : COL.red, sw:3.2, z:4, o:1 }); if(ok != null) sp.push(txS(key + "t", P[0] + u * 1.2, P[1] - u * .55, ok ? "✓" : "✗", { cls:"ui", fs:u * 1.1, c:ok ? CG : COL.red, pri:3, z:4, alts:[{ x:P[0] - u * 1.2, y:P[1] - u * .55 }, { x:P[0] + u * 1.2, y:P[1] + u * 1.3 }, { x:P[0] - u * 1.2, y:P[1] + u * 1.3 }] })); }
  function sceneHand(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { n } = q, K = R.K, V = S.votes[id]; planeS(sp, F, id === "half" ? { min:.5 } : {}); if(id === "card") return sp; if(id === "live") return powLive(sp, F);
    const three = o => R.T.forEach((p, i) => pt(sp, F, "p" + i, p, Object.assign({ off:[p[0] || .8, -p[1] || (R.even ? 1 : .9)], c:CT }, o || {})));
    if(id === "p" || id === "odd"){ if(id === "p") [-1, 0, 1].forEach((x, i) => { const w = F.s * .5; sp.push(rawS("col" + i, `<rect x="${f1(F.X(x) - w / 2)}" y="${f1(F.y + 2)}" width="${f1(w)}" height="${f1(F.h - 4)}" fill="${COL.unk}" opacity=".07"/>`, { z:0 })); }); (S.votes.p || []).forEach((p, i) => { const ok = R.T.some(t => near(t, p)); if(id === "p") markS(sp, F, "g" + p[0], p); else if(!ok) markS(sp, F, "g" + p[0], p, false); }); if(id === "p") return sp; R.T.forEach((p, i) => pt(sp, F, "p" + i, p, { off:i ? [p[0] || .8, -p[1] || (R.even ? 1 : .9)] : [.55, 1], c:R.even ? CA : CT })); const t = rv(k, "odd"); if(t > 0){ const fs = u * .95; [["even powers", q.k, CA], ["odd powers", -q.k, CT]].forEach(([w, y, c], i) => { if(!inP(F, [-1, y])) return; const P = F.P([-1, y]), W = txW(w, fs, "ui"); if(!near([-1, y], R.T[0])) sp.push(dotS("e" + i, P, c, rs(), { z:3, o:t, fill:"#fff" })); sp.push(txS("et" + i, P[0] - W / 2 - u * .8, P[1] + fs * .34, w, { cls:"ui", fs, c, o:t, pri:5, alts:[{ x:P[0] - W / 2 - u * .8, y:P[1] + fs * 1.6 }, { x:P[0] - W / 2 - u * .8, y:P[1] - fs * 1.1 }, { x:P[0], y:P[1] + fs * 2 }, { x:P[0], y:P[1] - fs * 1.6 }] })); }); } return sp; }
    if(id === "half"){ const t = rv(k, "half"), o = seg(e, .5, 1); [[R.lo, CA, "lo"], [R.hi, CT, "hi"]].forEach(([z, c, key]) => { curveK(sp, key, F, z, c, { a:0, b:1.26, o:t > 0 ? t : 0, fi:[0, .01] }); if(t > 0){ const p = [.5, valK(z, .5)]; ptS(sp, key + "p", F, p, { h:`${cvT(z, { bare:true })}`, c, r:rD(), off:key === "lo" ? [-1, -.6] : [1, .7], o:t, pri:8 }); } }); if(t > 0){ upS(sp, F, "hx", .5, { o:t * .8 }); chipS(sp, "hc", F, 0, .5, "½", COL.muted, { s:{ o:t } }); } ptS(sp, "h0", F, [0, 0], { h:"(0, 0)", c:COL.line, r:rD(), off:[1, 1], o }); ptS(sp, "h1", F, [1, 1], { h:"(1, 1)", c:COL.line, r:rD(), off:[-1, -.4], o }); return sp; }
    const fam = o => [[3, 5, 7], [2, 4, 6]].forEach((L, j) => L.forEach(m => m !== n && curveK(sp, "m" + m, F, POW(q.k, m), j ? CA : CT, { sw:lw() * .5, z:1, o, off:true })));
    if(id === "draw"){ curveK(sp, "cv", F, K, R.even ? CA : CT, { t:seg(e, .1, .95), from:0 }); three({ c:R.even ? CA : CT }); labK(sp, "lab", F, K, cvT(K), R.even ? CA : CT, { o:seg(e, .85, 1) }); return sp; }
    if(id === "fam") fam(.55 * seg(e, .1, .9)); if(id === "what"){ const t = rv(k, "what"), N = R.even ? 7 : 10; if(t > 0) curveK(sp, "w", F, POW(q.k, N), CB, { t, from:0 }), labK(sp, "wl", F, POW(q.k, N), cvT(POW(q.k, N)), CB, { o:seg(t, .8, 1), pri:6, avoid:[K] }); }
    curveK(sp, "cv", F, K, R.even ? CA : CT, { sw:lw() * 1.2 }); R.T.forEach((p, i) => sp.push(dotS("p" + i, F.P(p), COL.line, rD(), { z:3 }))); labK(sp, "lab", F, K, cvT(K), R.even ? CA : CT, {}); return sp;
  }
  function scenePow(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { K, B, T0, T } = R, { b, c, n } = q; planeS(sp, F); if(id === "card") return sp; if(id === "live") return powLive(sp, F);
    const mv = ["m1", "m0", "m2"], ORD = [["m0", 1], ["m1", 2], ["m2", 0]], fin = atS(k, "draw"); if(id !== "desc") curveK(sp, "base", F, B, GREY, { sw:lw() * .7, dash:"8 6", z:1, o:id === "base" ? seg(e, 0, .5) : fin ? .55 : .9, off:true });
    if(id === "desc"){ const L = movesW(q.k, n, b, c).length, t1 = q.k === 1 ? 1 : ease(seg(e, .05, .5)), t2 = ease(seg(e, q.k === 1 ? .1 : .5, .95)), M = POW(lerp(1, q.k, t1) || 1e-4, n, b * t2, c * t2); curveK(sp, "base", F, B, GREY, { sw:lw() * .7, dash:"8 6", z:1, o:.55, off:true }); curveK(sp, "cv", F, K, CT, { sw:lw() * .9, o:.35, off:true }); curveK(sp, "mov", F, M, CB, { sw:lw() * 1.1, z:3, fi:[0, .02] }); if(e >= 1) labK(sp, "lab", F, K, cvT(K), CT, { avoid:[B] }); return sp; }
    T0.forEach((p, i) => { if(fin) return; pt(sp, F, "o" + i, p, { c:COL.muted, r:rs(), off:[p[0] || .7, -p[1] || 1], pri:4, o:id === "base" ? seg(e, .3, .9) : 1, h:id === "base" || !ORD.some(([m, j]) => j === i && atS(k, m) && (k > IDX[m] || S.votes[m] != null)) ? PTt(p) : null }); });
    ORD.forEach(([m, i]) => { const t = isS(k, m) ? rv(k, m) : atS(k, m) ? 1 : 0; if(t <= 0) return; const A = F.P(T0[i]), Z = F.P(T[i]); if(!fin && dist(A, Z) > u * 1.2) sp.push(linS("ar" + i, A, lerp2(A, Z, seg(t, 0, .7)), CB, { sw:Math.max(2.4, u * .15), z:2, o:.85, fi:[0, .01] })); pt(sp, F, "p" + i, T[i], { c:CT, off:[(T[i][0] - b) || .8, -(T[i][1] - c) || 1], o:seg(t, .6, 1), pri:8, h:fin && id !== "draw" ? null : PTa(T[i]) }); });
    if(fin){ curveK(sp, "cv", F, K, CT, { t:id === "draw" ? seg(e, .1, .95) : 1, from:b }); labK(sp, "lab", F, K, cvT(K), CT, { avoid:[B], o:id === "draw" ? seg(e, .85, 1) : 1 }); if(id === "xi"){ const t = rv(k, "xi"), z = -c / q.k, r = Math.pow(Math.abs(z), 1 / n); if(t > 0) (R.even ? [b - r, b + r] : [R.xi]).forEach((x, i) => pt(sp, F, "x" + i, [r6(x), 0], { h:T_(r6(x)), off:[i || !R.even ? 1 : -1, 1], o:t, pri:9 })); } }
    return sp;
  }
  /* on the way into Explore the plane is still zooming: the equations come in when it stops */
  const LO = () => S.pr >= 1 ? 1 : seg(S.pr, .85, 1);
  function powLive(sp, F){
    const l = needLive(), K = POW(l.k, l.n, l.b, l.c), even = l.n % 2 === 0, col = even ? CA : CT, T = [-1, 0, 1].map(x => [x + l.b, r6(l.k * Math.pow(x, l.n) + l.c)]); if(l.k !== 1 || l.b || l.c) curveK(sp, "base", F, POW(1, l.n), COL.faint, { sw:lw() * .7, dash:"8 6", z:1, off:true }); curveK(sp, "cv", F, K, col, { sw:lw() * 1.1 }); labK(sp, "lab", F, K, cvT(K), col, { pri:4, o:LO() }); [0, 2].forEach(i => pt(sp, F, "p" + i, T[i], { c:col, off:[i ? 1 : -1, -(T[i][1] - l.c)], pri:7 })); hanS(sp, F, "hM", [l.b, l.c], CS, PTt([l.b, l.c]), [l.k > 0 ? .7 : .7, l.k > 0 ? 1 : -1]); return sp;
  }

  /* ---------------- tab 4 ---------------- */
  function sceneFind(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), K = R.K; planeS(sp, F); if(id === "live") return goalLive(sp, F);
    curveK(sp, "cv", F, K, CT, { sw:lw() * 1.1 }); asyS(sp, F, K, 1); const l = S.live, T = l && l.ts || []; if(id !== "card" && id !== "kind") T.forEach((p, i) => { const last = i === T.length - 1; if(last || T.length < 6) pt(sp, F, "t" + p.join("_"), p, { c:CB, h:last || T.length < 5 ? PTt(p) : null, off:nrmAt(K, p), pri:last ? 8 : 6 }); else sp.push(dotS("t" + p.join("_"), F.P(p), CB, rD(), { z:3 })); });
    if(id === "ans" && S.votes.ans != null || id === "ver") labK(sp, "lab", F, K, cvT(K), id === "ver" ? CG : CT, { pri:9 }); if(id === "ver"){ if(K.t === "cir") curveK(sp, "gr", F, K, CG, { t:e, from:0, sw:lw() * 1.5, z:3, off:true, fi:[0, .01] }); else curveK(sp, "gr", F, K, CG, { b:e >= 1 ? null : lerp(F.x0, F.x1, e), sw:lw() * 1.5, z:3, off:true, fi:[0, .01] }); } return sp;
  }
  /* which side of the curve has more room for a name */
  function nrmAt(K, p){ if(K.t === "cir") return offOf([K.a, K.b], p); const d = .02, m = (valK(K, p[0] + d) - valK(K, p[0] - d)) / 2 / d; if(!isFinite(m)) return [1, -1]; return Math.abs(m) < .15 ? [.2, K.t === "par" || K.t === "pow" ? (K.k || K.p && K.p.a.v) > 0 ? 1 : -1 : -1] : m > 0 ? [1, .8] : [1, -.8]; }
  /* the lines a graph gets closer and closer to, when they aren't the axes */
  function asyS(sp, F, K, o){ if(K.t === "hyp" && K.b) upS(sp, F, "asx", K.b, { o:o * .8 }); if((K.t === "hyp" || K.t === "exp") && K.c) levS(sp, F, "asy", K.c, { o:o * .8 }); }
  function sceneFeat(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { K, y0, x0, far } = R; planeS(sp, F); if(id === "card") return sp; if(id === "live") return goalLive(sp, F);
    const ty = isS(k, "yi") ? rv(k, "yi") : 1, tx = isS(k, "xi") ? rv(k, "xi") : atS(k, "xi") ? 1 : 0, tf = isS(k, "far") ? rv(k, "far") : atS(k, "far") ? 1 : 0, val = v => okV(v) ? T_(v) : v1(v);
    if(ty > 0){ y0.forEach((y, i) => pt(sp, F, "y" + i, [0, y], { h:val(y), c:CS, off:[y0.length > 1 || K.t === "exp" ? -1 : 1, -.3], o:ty, pri:8 })); if(!y0.length && K.t === "hyp") upS(sp, F, "asx", K.b, { c:CS, t:ty, from:0, o:atS(k, "draw") ? .5 : 1 }); else if(K.t === "hyp" && atS(k, "far") && K.b) upS(sp, F, "asx", K.b, { o:tf }); }
    if(tx > 0) x0.forEach((x, i) => { if(!(Math.abs(x) < 1e-6 && y0.some(y => Math.abs(y) < 1e-6))) pt(sp, F, "x" + i, [x, 0], { h:val(x), c:CB, off:[i ? 1 : -1, 1], o:tx, pri:8 }); });
    if(tf > 0 && !atS(k, "draw")){ if(far === "stop") upS(sp, F, "stp", K.a + Math.sqrt(K.r2), { c:CT, t:tf, from:0 }); else { if(far === "near") levS(sp, F, "asy", K.c || 0, { o:tf, c:CT }); const L = runsK(F, K), Z = L[L.length - 1]; if(Z){ const i = Math.floor(Z.length * .74), a = Z[i][0], b = Z[Z.length - 1][0]; curveK(sp, "tail", F, K, CT, { a, b:lerp(a, b, tf), sw:lw() * 1.1, fi:[0, .01] }); } } }
    if(atS(k, "draw")){ asyS(sp, F, K, seg(e, 0, .3)); curveK(sp, "cv", F, K, CT, { t:seg(e, .05, .95), from:K.b || 0, sw:lw() * 1.1 }); labK(sp, "lab", F, K, cvT(K), CT, { o:seg(e, .85, 1), pri:6 }); } return sp;
  }
  function goalLive(sp, F){ const l = needLive(), K = famK(l), ok = K && sameK(K, l.goal); curveK(sp, "goal", F, l.goal, GREY, { sw:lw() * 1.7, z:1, dash:"10 8", off:true, o:ok ? .5 : 1 }); if(K){ curveK(sp, "cv", F, K, ok ? CG : CT, { sw:lw() * (ok ? 1.35 : 1.05) }); labK(sp, "lab", F, K, cvT(K), ok ? CG : CT, { pri:5, avoid:[l.goal] }); } return sp; }

  /* ---------------- tab 5 ---------------- */
  function sceneMeet(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), { K, L, M, n } = R, rad = q.kind === "radar", P = M.pts; planeS(sp, F); if(id === "live") return meetLive(sp, F);
    const t = id === "card" ? 0 : id === "sk" ? rv(k, "sk") : 1; if(rad){ if(t > 0) sp.push(rawS("disc", `<circle cx="${f1(F.X(0))}" cy="${f1(F.Y(0))}" r="${f1(Math.sqrt(K.r2) * F.s)}" fill="${COL.teal}" opacity=".08"/>`, { z:0, o:seg(t, .3, .6) })); icoS(sp, "ship", F.P([0, 0]), "ship", { s:2.3 }); } if(t <= 0) return sp;
    curveK(sp, "cv", F, K, CT, { t:seg(t, 0, .5), from:K.t === "par" ? hxP(K.p).v : 0 }); if(t > .5) lineS(sp, "ln", F, L, CB, { t:seg(t, .5, .92), from:0 }); if(t > .9) P.forEach((p, i) => sp.push({ t:"cir", k:"r" + i, x:F.X(p[0]), y:F.Y(p[1]), r:u * .66, c:CG, sw:3, z:4, o:seg(t, .9, 1) * (atS(k, "pts") && (k > IDX.pts || S.votes.pts != null) ? .35 : 1) }));
    if(id === "sk"){ if(t >= .98) names(); return sp; } names(); const xs = isS(k, "sol") ? rv(k, "sol") : atS(k, "sol") ? 1 : 0; const pd = isS(k, "pts") ? rv(k, "pts") : atS(k, "pts") ? 1 : 0;
    if(xs > 0 && n){ const { ax, ay } = axAt(F); P.forEach((p, i) => { const a = [F.X(p[0]), ay], b = F.P(p); if(dist(a, b) > u * .9) sp.push(lnS("dn" + i, a, lerp2(a, b, xs), COL.soft, { sw:2.4, dash:"6 5", z:1, o:1, fi:[0, .01] })); if(!pd && dist(a, b) > u * .6 && okV(p[0])) chipS(sp, "cx" + i, F, 0, p[0], T_(p[0]), CG, { opp:p[1] < 0, s:{ o:xs } }); }); }
    if(pd > 0) P.forEach((p, i) => pt(sp, F, "P" + i, p, { o:pd, off:n === 2 ? (cirK(K) ? offOf([K.a, K.b], p) : [p[0] >= P[1 - i][0] ? 1 : -1, .3]) : [1, 1], pri:9 }));
    if(id === "chk" && rad){ const E = clipL(F, L, u * 1.2), z = E && lerp2(E[0], E[1], e >= 1 ? 1 : ease(seg(e, .05, 1))), d = z && Math.hypot(F.ix(z[0]), F.iy(z[1])), inn = d < Math.sqrt(K.r2) + 1e-6; if(z) icoS(sp, "fer", z, "ferry", { s:2.2, c:inn ? CG : COL.step, fx:{ fi:[0, .05], keep:null } }); } return sp;
    function names(){ labK(sp, "lk", F, K, cvT(K), CT, { pri:5, avoid:[LIN(L)] }); labK(sp, "ll", F, LIN(L), lnW(L, "T"), CB, { pri:5, avoid:[K] }); }
  }
  const cirK = K => K.t === "cir";
  function meetLive(sp, F){
    const l = needLive(), K = S.R.K, L = LN(l.m, r6(l.c)), M = meetK(K, LN(l.m, l.cx ? l.c : r6(l.c))), tch = l.touch; if(S.q.kind === "radar") sp.push(rawS("disc", `<circle cx="${f1(F.X(0))}" cy="${f1(F.Y(0))}" r="${f1(Math.sqrt(K.r2) * F.s)}" fill="${COL.teal}" opacity=".08"/>`, { z:0 })); curveK(sp, "cv", F, K, CT, {}); lineS(sp, "ln", F, L, CB, {}); const D = needMeet(); labK(sp, "lk", F, K, cvT(K), CT, { pri:4, avoid:[LIN(L)], o:LO() }); labK(sp, "ll", F, LIN(L), D.eqT, CB, { pri:4, avoid:[K], o:LO() });
    D.pts.forEach((p, i) => inP(F, p) && pt(sp, F, "P" + i, p, { h:PTa(p), off:D.n === 2 ? (cirK(K) ? offOf([K.a, K.b], p) : [i ? 1 : -1, .4]) : [1, 1], c:D.n === 1 ? CG : COL.ink, pri:8 })); hanS(sp, F, "hL", [0, clamp(l.c, F.y0 + .6, F.y1 - .6)], CB, null); return sp;
  }
  /* ---------------- the scene of a step ---------------- */
  function sceneRaw(k){ const K = S.q.kind; G.hits = []; return ({ tower:sceneDisc, read:sceneDisc, thru:sceneDisc, cen:sceneCen, rcen:sceneCen, gen:sceneCen, hand:sceneHand, pow:scenePow, find:sceneFind, feat:sceneFeat, radar:sceneMeet, meet:sceneMeet }[K])(k); }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const TA = (n, slug, w) => [n, TL("stage-5/algebra/" + slug), w], T_3Q = TA("One Triangle, Three Questions", "one-triangle-three-questions", "the distance formula"), T_CS = TA("Complete the Square", "complete-the-square", "with tiles"), T_MG = TA("Move the Graph", "move-the-graph", "why the sign looks backwards"), T_WM = TA("Where the Two Sides Meet", "where-the-two-sides-meet", "solving with a graph"), T_SG = TA("Same Graph, Different Story", "same-graph-different-story", "what stays the same");
  const KLIST = [-4, -3, -2, -1, -.5, .5, 1, 2, 3, 4], MLIST = [-4, -3, -2, -1, -.75, -.5, 0, .5, .75, 1, 2, 3, 4], RLIST = [1, 4, 5, 9, 10, 13, 16, 20, 25, 36, 49, 64], HLIST = [-12, -8, -6, -4, -3, -2, -1, 1, 2, 3, 4, 6, 8, 12], LLIST = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
  const stepL = (L, v, d) => { const N = d > 0 ? L.filter(z => z > v + 1e-9) : L.filter(z => z < v - 1e-9); return N.length ? (d > 0 ? N[0] : N[N.length - 1]) : v; }, endL = (L, v) => [v <= L[0] + 1e-9, v >= L[L.length - 1] - 1e-9];

  /* the kinds of graph that can be made in "Make the grey graph" */
  const FAMS = [["line", "line"], ["parabola", "parabola"], ["cubic", "cubic"], ["hyperbola", "hyperbola"], ["exponential", "exponential"], ["circle", "circle"]], famL = f => f === "hyperbola" ? HLIST : f === "line" ? LLIST : LLIST.filter(v => Math.abs(v) < 5);
  const famK = l => ({ line:() => LIN(LN(l.k, l.c)), parabola:() => POW(l.k, 2, 0, l.c), cubic:() => POW(l.k, 3, 0, l.c), hyperbola:() => HYP(l.k, 0, l.c), exponential:() => EXP(l.a, 1, l.c), circle:() => CIR(0, 0, l.r2) })[l.f]();
  function toFam(K){ const kd = kindK(K), ok = (f, k, c) => famL(f).includes(k) && isInt(c) && Math.abs(c) <= 8 ? famK({ f, k, c }) : null; if(kd === "line") return K.L.k ? null : ok("line", K.L.m.v, K.L.c.v); if(K.t === "pow" && (K.n === 2 || K.n === 3) && !K.b) return ok(kd, K.k, K.c); if(kd === "hyperbola" && !K.b) return ok(kd, K.k, K.c); if(kd === "exponential" && K.k === 1 && !K.back && [2, 3, 4].includes(K.a)) return EXP(K.a, 1, K.c); return kd === "circle" && !K.a && !K.b && RLIST.includes(K.r2) ? K : null; }
  function newGoal(l, was){ for(let i = 0; i < 60; i++){ const f = pick(l === "a" ? ["line", "parabola", "circle", "exponential"] : l === "b" ? ["parabola", "cubic", "hyperbola", "exponential", "circle"] : ["cubic", "hyperbola", "exponential", "parabola", "cubic", "hyperbola", "circle"]), c = rnd(l === "a" ? -3 : -5, l === "a" ? 3 : 5), k = f === "hyperbola" ? pick(l === "b" ? [2, 3, 4, 6, 8, -4, -6] : HLIST.filter(v => Math.abs(v) > 1)) : pick(l === "a" ? [1, 2, -1] : [1, -1, 2, -2, 3]), K = famK({ f, k, c:l === "b" && f !== "parabola" ? pick([0, 0, c]) : c, a:pick([2, 2, 3]), r2:pick(l === "c" || l === "d" ? [5, 10, 13, 20] : [4, 9, 16, 25, 36, 49]) }); if(!was || !sameK(K, was)) return K; } return was; }

  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R, K = q.kind;
    if(q.tab === 1){ const p = K === "thru" ? q.p : R.tri || q.p; return S.live = { pts:q.at ? [q.at.slice()] : [], p:R.r2 > 100 ? [6, 8] : (p || [1, 2]).slice(), r2:Math.min(100, R.r2) }; }
    if(q.tab === 2){ const g = genD(CIR(q.a, q.b, q.r2)); return S.live = { a:q.a, b:q.b, r2:q.r2, D:g[0], E:g[1], F:g[2] }; }
    if(q.tab === 3) return S.live = { k:q.k, n:q.n, b:q.b || 0, c:q.c || 0 };
    if(q.tab === 4) return S.live = { ts:[], miss:false, f:"line", k:1, c:0, a:2, r2:16, goal:toFam(R.K) || newGoal(q.lvl || LVL()), done:0, hit:false };
    return S.live = { m:q.m, c:q.c, cR:null, cs:null, touch:false };
  }
  /* the line as it is now, and where it meets the curve */
  function needMeet(){
    const l = needLive(), K = S.R.K, cR = l.cR || toR(r6(l.c)), L = LN(l.m, cR), w3 = k => l.cs.reduce((a, z, i) => a + (!i && !l.m ? z.neg ? MINUS : "" : z.neg ? ` ${MINUS} ` : " + ") + z[k], `${k === "T" ? "~y~" : y_} = ${l.m ? coeW(toR(l.m), k === "T" ? WT : WH) + (k === "T" ? "~x~" : x_) : ""}`), eqs = l.cs ? { H:nwE(w3("H")), T:w3("T") } : { H:cvH(LIN(L)), T:cvT(LIN(L)) };
    if(K.t === "hyp" && l.m === 0) return { L, eqH:eqs.H, eqT:eqs.T, n:l.c ? 1 : 0, pts:l.c ? [[r6(K.k / l.c), l.c]] : [], flat:true };
    if(l.touch){ const x = K.t === "cir" ? (K.a - l.m * (l.c - K.b)) / (1 + l.m * l.m) : K.t === "hyp" ? -l.c / 2 / l.m : (l.m - K.p.b.v) / 2 / K.p.a.v; return { L, eqH:eqs.H, eqT:eqs.T, n:1, pts:[[r6(x), r6(l.m * x + l.c)]], M:l.cR ? meetK(K, L) : null }; }
    const M = meetK(K, L); return { L, eqH:eqs.H, eqT:eqs.T, n:M.n, pts:M.pts, M };
  }
  /* the places to put the line so that it only touches: [{ c, cR, cs }, …] */
  function touches(){
    /* worked in fractions, so that 625/16 is seen to be 25/4 squared, and −1/16 isn't rounded */
    /* worked in fractions, so that 625/16 is seen to be 25/4 squared, and −1/16 isn't rounded. cs: how the end of the equation is written when it isn't a plain number, such as + 1 − √10 */
    const l = needLive(), K = S.R.K, m = toR(l.m), prt = R => R.d > 12 ? { neg:R.n < 0, H:FR(vs(Math.abs(R.n)), vs(R.d)), T:digW(Math.abs(R.n), SUPD) + "\u2044" + digW(R.d) } : { neg:R.n < 0, H:ratH(absR(R)), T:ratT(absR(R)) }, at = R => ({ c:R.v, cR:R, cs:R.d > 12 ? [prt(R)] : null }); if(K.t === "par"){ const d = subR(K.p.b, m); return [at(subR(K.p.c, divR(mulR(d, d), mulR(toR(4), K.p.a))))]; }
    const v = K.t === "hyp" ? mulR(toR(-4 * K.k), m) : mulR(toR(K.r2), addR(toR(1), mulR(m, m))), z = K.t === "hyp" ? toR(0) : subR(toR(K.b), mulR(m, toR(K.a))); if(v.n <= 0) return []; const w = rootP(v).v, r = Math.sqrt(v.v);
    return [1, -1].map(s => w ? at(addR(z, mulR(toR(s), w))) : { c:z.v + s * r, cR:null, cs:(z.n ? [prt(z)] : []).concat([{ neg:s < 0, H:rootH(v), T:rootT(v) }]) });
  }

  /* ---------------- the grapher ---------------- */
  const gN = v => { const r = toR(v); return r.d === 1 ? String(r.n) : r.d <= 12 && !isInt(r6(v * 1000)) ? `(${r.n}/${r.d})` : String(+(+v).toPrecision(8)); }, gS = v => v ? ` ${v < 0 ? "-" : "+"} ${gN(Math.abs(v))}` : "", gB = (v, a) => a ? `(${v}${gS(-a)})` : v;
  function gK(K){
    if(K.t === "cir") return [`${gB("x", K.a)}^2 + ${gB("y", K.b)}^2 = ${gN(K.r2)}`]; if(K.t === "lin") return K.L.k ? [`x = ${gN(K.L.k.v)}`] : [`y = ${gN(K.L.m.v)}x${gS(K.L.c.v)}`]; const co = k => k === 1 ? "" : k === -1 ? "-" : gN(k);
    if(K.t === "pow") return [`y = ${co(K.k)}${gB("x", K.b)}^${K.n}${gS(K.c)}`]; if(K.t === "hyp") return [`y = ${gN(K.k)}/${gB("x", K.b)}${gS(K.c)}`]; if(K.t === "exp") return [`y = ${K.k === 1 ? "" : K.k === -1 ? "-" : gN(K.k) + "*"}${gN(K.a)}^${K.back ? "(-x)" : "x"}${gS(K.c)}`]; return [`y = ${co(K.p.a.v)}x^2${K.p.b.n ? ` ${K.p.b.n < 0 ? "-" : "+"} ${Math.abs(K.p.b.v) === 1 ? "" : gN(Math.abs(K.p.b.v))}x` : ""}${gS(K.p.c.v)}`];
  }
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, l = needLive(), E = (t, c) => ["e", t, c || 0, 0, {}], put = (K, c) => gK(K).map(t => E(t, c)); let rows, w = { a:11, b:11 };
    if(q.tab === 1) rows = put(CIR(0, 0, l.r2)); else if(q.tab === 2) rows = l.r2 > 0 ? put(CIR(l.a, l.b, l.r2)) : []; else if(q.tab === 3){ rows = put(POW(l.k, l.n, l.b, l.c)).concat(l.k !== 1 || l.b || l.c ? put(POW(1, l.n), 1) : []); w = { a:6, b:6 }; } else if(q.tab === 4) rows = put(l.goal); else rows = put(S.R.K).concat(put(LIN(LN(l.m, l.cR || r6(l.c))), 1)); window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- the cards ---------------- */
  const back0 = chip("back0", 1, "Back to the question"), kmP = p => { const v = p[0] * p[0] + p[1] * p[1], d = Math.sqrt(v); return isInt(d) ? `exactly ${vs(d)} km` : `about ${v1(d)} km`; };
  function tryCard(){
    const l = needLive(), R = S.R, q = S.q, L = l.pts, n0 = q.at ? 1 : 0, s = FAR[q.id], good = L.filter(p => fitsK(R.K, p)).length, p = L.length > n0 ? L[L.length - 1] : null, n = R.all.length, at = p && fitsK(R.K, p), ax = R.all.filter(z => !z[0] || !z[1]), easy = ax.length && ax.every(z => L.some(w => eqP(w, z))), v = p && p[0] * p[0] + p[1] * p[1], kind = R.g1 < 1 ? "places at whole and half kilometres" : "whole-number places";
    const said = !p ? "" : q.at ? (at ? `${PP(p)} is exactly as far away as ${s.pl} ✓` : `${PP(p)} is ${kmP(p)} away. ${cap(s.pl)} is ${v < R.r2 ? "further" : "closer"}.`) : at ? `${PP(p)} is exactly ${T_(q.r)} km away ✓` : `${PP(p)} is ${kmP(p)} away: too ${v < R.r2 ? "close" : "far"}.`;
    return `<div class="vHead">${q.at ? `Exactly as far as ${s.pl}` : `Exactly ${T_(q.r)} km away`}</div>${p ? vsay(said, at ? "good" : "") : ""}${vsay(good === n ? `You have found all ${NUMW[n] || n} of the ${kind}.` : L.length <= n0 ? "Click a place on the grid." : `Found so far: ${good} of ${n}${n0 && good === 1 ? `, and that is ${s.pl}` : ""}.${easy ? " You have all the ones on the axes. The rest are not on an axis." : ""}`, good === n ? "good" : "ask")}<div class="ovBtns">${good === n ? "" : chip("all", 1, "Show them all")}${L.length > n0 ? chip("clr", 1, "Start again") : ""}</div>`;
  }
  function discCard(){
    const l = needLive(), v = r6(l.p[0] ** 2 + l.p[1] ** 2), on = Math.abs(v - l.r2) < 1e-9, n = gridOn(CIR(0, 0, l.r2), sqW(11)).length;
    return `<div class="bigN sm">${eq(`${sqs(l.p)} = ${on ? GR(N_(v)) : N_(v)}`)}</div>${vsay(on ? `That is ${N_(l.r2)}, so ${PP(l.p)} is on the circle ✓` : `${v < l.r2 ? "Less" : "More"} than ${N_(l.r2)}${isInt(l.r2) ? "" : ` (that’s ${T_w(l.r2)})`}, so ${PP(l.p)} is ${v < l.r2 ? "inside" : "outside"}.`, on ? "good" : "")}<div class="lines"><div>${cE(l.r2)}</div><div>${eq(`${LV("r")} = ${rootH(l.r2)}`)}${niceR(l.r2) ? "" : ` ≈ ${aboutR(l.r2, 2)}`}</div></div>${vsay(n ? `${cap(NUMW[n] || String(n))} whole-number points on it.` : "No whole-number points on it.", "ask")}${stepr("r2", eq(`${LV("r")}<sup>2</sup>`), N_(l.r2), l.r2 <= 1, l.r2 >= 100)}<div class="ovBtns">${back0}${gBtn}</div>${met(T_3Q)}`;
  }
  const T_w = v => ratT(toR(v));
  function cenCard(){
    const l = needLive(), K = CIR(l.a, l.b, l.r2), r = Math.sqrt(l.r2), tx = Math.abs(l.b) === r, ty = Math.abs(l.a) === r, zero = l.a * l.a + l.b * l.b === l.r2;
    return `<div class="bigN sm">${cvH(K, { col:true })}</div><div class="lines"><div><small>multiplied out</small></div><div>${genCH(K)}</div></div>${vsay(tx && ty ? `It touches both axes: the centre is ${T_w(r)} from each of them, and so is the edge.` : tx || ty ? `It touches the ${tx ? axX : axY}: the centre is ${T_w(r)} away from it.` : zero ? `It goes through ${PH(0, 0)}, so there is no number at the end when it is multiplied out.` : l.a < 0 || l.b < 0 ? `${eq(l.a < 0 ? apart(x_, l.a) : apart(y_, l.b))} is ${eq(l.a < 0 ? `${x_} ${MINUS} (${T_w(l.a)})` : `${y_} ${MINUS} (${T_w(l.b)})`)}.` : `Centre ${PH(l.a, l.b)}, radius ${rW(l.r2)}.`, tx || ty || zero ? "good" : "")}${stepr("rr", "radius", niceR(l.r2) ? N_(r) : rootH(l.r2), r <= 1, r >= 8)}<div class="ovBtns">${back0}${gBtn}</div>${met(T_MG)}`;
  }
  function genCard(){
    const l = needLive(), K = CIR(l.a, l.b, l.r2), s = l.r2 > 0 ? 1 : l.r2 < 0 ? -1 : 0;
    return `<div class="bigN sm">${genCH(K)}</div><div class="lines"><div>${cvH(K, { col:true })}</div></div>${vsay(s > 0 ? `Centre ${PH(l.a, l.b)}, radius ${rW(l.r2)}.` : s === 0 ? `Only ${PH(l.a, l.b)} fits: the radius is 0.` : `Two squares can’t add up to ${T_w(l.r2)}. No point fits.`, s ? (s > 0 ? "" : "ask") : "good")}${stepr("gD", `number with ${x_}`, T_w(l.D), l.D <= -12, l.D >= 12)}${stepr("gE", `number with ${y_}`, T_w(l.E), l.E <= -12, l.E >= 12)}${stepr("gF", "last number", T_w(l.F), l.F <= -40, l.F >= 40)}<div class="ovBtns">${back0}${s > 0 ? gBtn : ""}</div>${met(T_CS)}`;
  }
  function handCard(){ const g = S.votes.p || [], at = x => g.find(p => p[0] === x); return `<div class="vHead">${pw(S.q.k, S.q.n)}</div>${cmpT([[x_], [y_, "cT"]], [-1, 0, 1].map(x => [vs(x), at(x) ? T_w(at(x)[1]) : "?"]))}${vsay(g.length < 3 ? "Click where the point goes, once in each pink strip." : "Click again to change one. Then go on to check them.", "ask")}`; }
  function powCard(){
    const l = needLive(), K = POW(l.k, l.n, l.b, l.c), z = [-1, 0, 1].map(x => PH(r6(x + l.b), r6(l.k * Math.pow(x, l.n) + l.c))), ev = l.n % 2 === 0;
    return `<div class="bigN sm">${cvH(K, { col:true })}</div>${vsay(`${ev ? "Even" : "Odd"}: ${ENDS[endOf(l.k, l.n)].toLowerCase()}.`, "")}<div class="lines"><div>${z.join(" &nbsp;")}</div></div>${vsay(l.b || l.c ? `${cvH(POW(1, l.n))}: ${listAnd(movesW(l.k, l.n, l.b, l.c))}.` : l.k === 1 ? `It goes through ${PH(0, 0)} and ${PH(1, 1)}, whatever the power is.` : `At ${xE(1)} the height is always ${T_w(l.k)}, whatever the power is.`, "ask")}${stepr("pn", "power", vs(l.n), l.n <= 2, l.n >= 9)}${stepr("pk", "number in front", ratT(toR(l.k)), ...endL(KLIST, l.k))}<div class="ovBtns">${back0}${gBtn}</div>${met(T_MG)}`;
  }
  function testCard(){
    const l = needLive(), R = S.R, T = l.ts, left = R.L.filter(L => T.every(p => fitsK(L, p))), p = T[T.length - 1], fit = p ? R.L.filter(L => fitsK(L, p)).length : 0;
    const row = L => { const M = T.map(p => fitsK(L, p)), out = M.some(v => !v); return `<div class="tr${out ? " out" : left.length === 1 ? " win" : ""}">${cvH(L)}<span class="mk">${M.slice(-4).map(v => `<i class="${v ? "y" : "n"}">${v ? "✓" : "✗"}</i>`).join("")}</span></div>`; };
    return `<div class="tst">${R.L.map(row).join("")}</div>${l.miss ? vsay("Click on the graph, where it goes through a corner of the grid.", "ask") : !T.length ? vsay("Click a point on the graph.", "ask") : left.length === 1 ? vsay(`Only one is left. ${T.length > 1 ? "Every point you tried fits it." : `${PP(p)} fits it.`}`, "good") : vsay(`${PP(p)} fits ${fit === 4 ? "all four of them" : `${NUMW[fit]} of them`}. ${left.length === R.L.length ? "It doesn’t help us choose. Try another point." : "Which point would tell the others apart?"}`, "ask")}<div class="ovBtns">${T.length ? chip("clr", 1, "Start again") : ""}</div>`;
  }
  function goalCard(){
    const l = needLive(), K = famK(l), ok = sameK(K, l.goal), kd = kindK(l.goal) === l.f, hint = ok ? "" : !kd ? "Look at its shape. Which kind is it?" : l.f === "circle" ? "The right kind. How far is it from (0, 0)?" : l.f === "exponential" ? `The right kind. How high is it at ${xE(0)}? What does it get close to?` : l.f === "hyperbola" ? `The right kind. What does it get close to? How high is it at ${xE(1)}?` : `The right kind. Where does it cross the ${axY}? How far up is it 1 to the right of there?`;
    const st = l.f === "circle" ? stepr("cr2", eq(`${LV("r")}<sup>2</sup>`), vs(l.r2), ...endL(RLIST, l.r2)) : (l.f === "exponential" ? stepr("ca", "base", vs(l.a), l.a <= 2, l.a >= 4) : stepr("ck", l.f === "line" ? "gradient" : l.f === "hyperbola" ? "number on top" : "number in front", vs(l.k), ...endL(famL(l.f), l.k))) + stepr("cc", "number at the end", vs(l.c), l.c <= -8, l.c >= 8);
    return `<div class="fam" role="group" aria-label="Kind of graph">${FAMS.map(([f, w]) => `<button type="button" class="ovChip${l.f === f ? " on" : ""}" data-act="fam" data-v="${f}" aria-pressed="${l.f === f}">${w}</button>`).join("")}</div><div class="bigN sm">${cvH(K)}</div>${vsay(ok ? "That’s it ✓ It lands on the grey graph all the way along." : hint, ok ? "good" : "ask")}${st}<div class="ovBtns">${chip("goal", 1, "Another one", ok ? " go" : "")}${ok ? gBtn : ""}</div>${l.done ? `<div class="met">${l.done} made</div>` : met(T_SG)}`;
  }
  function meetCard(){
    const l = needLive(), K = S.R.K, D = needMeet(), Tn = touches(), circ = K.t === "cir", ps = D.M && D.M.p.a.n ? (W => { const g = W.reduce((s, v) => gcd(s, Math.abs(v)), 0) || 1, s = W[0] < 0 ? -1 : 1; return PQ(...W.map(v => v / g * s)); })(wholeP(D.M.p)) : null, dd = ps ? discP(ps) : null;
    const msg = D.flat ? (D.n ? "They meet once. It crosses the curve there: it doesn’t just touch it." : `${cvH(LIN(LN(0, 0)))} is the ${axX}. The curve gets closer and closer to it, but they never meet.`) : D.n === 2 ? `They meet twice.` : D.n === 1 ? `They only touch${D.pts[0].every(okV) ? ` at ${PP(D.pts[0])}` : ""}: one answer, twice.` : "They never meet: there is no answer.";
    return `<div class="lines" style="margin-top:0"><div>${cvH(K)}</div><div class="cStep">${D.eqH}</div></div>${ps ? `<div class="bigN sm">${quadH(ps)}</div>` : ""}${vsay(msg + (dd && D.n !== 1 ? ` <span class="small">${eq(`${b_}<sup>2</sup> ${MINUS} 4${LV("a")}${c_} = ${T_w(dd)}`)}</span>` : dd && D.n === 1 ? ` <span class="small">${eq(`${b_}<sup>2</sup> ${MINUS} 4${LV("a")}${c_} = 0`)}</span>` : ""), D.n === 1 && !D.flat ? "good" : "")}${stepr("mm", "gradient", ratT(toR(l.m)), ...endL(MLIST, l.m))}<div class="ovBtns">${chip("touch", 1, "Make it touch", " go", !Tn.length)}${back0}${gBtn}</div>${Tn.length ? "" : `<div class="met">No line this steep touches this curve.</div>`}${met(T_WM)}`;
  }

  /* ---------------- hands on the board ---------------- */
  const inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B, z00 = v => v === 0 ? 0 : v;
  function snapG(F, p, g, pad){ g = g || 1; const z = snapP(F, p, g), d = pad == null ? .3 : pad; return [clamp(z[0], Math.ceil((F.x0 + d) / g) * g, Math.floor((F.x1 - d) / g) * g), clamp(z[1], Math.ceil((F.y0 + d) / g) * g, Math.floor((F.y1 - d) / g) * g)].map(z00); }
  const handsOn = () => liveOn() && ["try", "test"].includes(curId());
  function handDown(p){
    if(spotOn()){ const F = planeAt(S.step); if(!inBox(F, p)) return false; const x = clamp(Math.round(F.ix(p[0])), -1, 1), y = snapG(F, p, isInt(S.q.k) ? 1 : .5)[1]; S.votes.p = (S.votes.p || []).filter(z => z[0] !== x).concat([[z00(x), y]]); REST.clear(); hintKey = ""; S.drag = { k:"spot", x:z00(x) }; return true; }
    if(handsOn()){
      const F = planeAt(S.step), l = needLive(); if(!inBox(F, p)) return false;
      if(curId() === "try"){ const z = snapG(F, p, S.R.g1); if(!z[0] && !z[1]) return false; l.pts = l.pts.filter(w => !eqP(w, z)).concat([z]); REST.clear(); S.drag = { k:"none" }; return true; }
      const L = gridOn(S.R.K, { x0:F.x0, x1:F.x1, y0:F.y0, y1:F.y1 }).map(z => ({ z, d:dist(F.P(z), p) })).sort((a, b) => a.d - b.d)[0]; l.miss = !L || L.d > Math.max(34, F.s * 1.1); if(!l.miss) l.ts = l.ts.filter(w => !eqP(w, L.z)).concat([L.z]); REST.clear(); S.drag = { k:"none" }; return true;
    }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const D = S.drag, k = D && D.k; if(!k || k === "none") return; const F = planeAt(S.step);
    if(k === "spot"){ S.votes.p = S.votes.p.filter(z => z[0] !== D.x).concat([[D.x, snapG(F, p, isInt(S.q.k) ? 1 : .5)[1]]]); REST.clear(); return; }
    const l = needLive(), g = snapG(F, p, 1);
    if(k === "hP"){ l.p = [clamp(g[0], -10, 10), clamp(g[1], -10, 10)]; return; }
    if(k === "hC"){ l.a = clamp(g[0], -7, 7); l.b = clamp(g[1], -7, 7); return; }
    if(k === "hR"){ const r = clamp(Math.round(Math.abs(F.ix(p[0]) - l.a)), 1, 8); l.r2 = r * r; return; }
    if(k === "hM"){ l.b = clamp(g[0], -3, 3); l.c = clamp(g[1], -4, 4); return; }
    if(k === "hL"){ setC(clamp(Math.round(F.iy(p[1])), Math.ceil(F.y0 + .6), Math.floor(F.y1 - .6))); return; }
  }
  function setC(c){ const l = needLive(); l.c = z00(c); l.cR = null; l.cs = null; const T = touches().find(t => t.cR && Math.abs(t.c - c) < 1e-9); l.touch = !!T; if(T) l.cR = T.cR; }
  function handUp(){ }
  function handOver(p){ if(spotOn() || handsOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; return hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const l = needLive(), q = S.q, R = S.R; REST.clear();
    if(act === "grapher"){ toGrapher(); return; }
    if(act === "back0") S.live = null;
    else if(act === "all"){ l.pts = l.pts.filter(p => !fitsK(R.K, p)).concat(R.all); } else if(act === "clr"){ l.pts = S.q.at ? [S.q.at.slice()] : []; l.ts = []; l.miss = false; }
    else if(act === "r2") l.r2 = clamp(isInt(l.r2) ? l.r2 + +v : +v > 0 ? Math.ceil(l.r2) : Math.floor(l.r2), 1, 100);
    else if(act === "rr"){ const r = Math.sqrt(l.r2), n = clamp(isInt(r) ? Math.round(r) + +v : +v > 0 ? Math.ceil(r) : Math.floor(r), 1, 8); l.r2 = n * n; }
    else if(act === "gD" || act === "gE" || act === "gF"){ const z = act[1]; l[z] = clamp(l[z] + +v, z === "F" ? -40 : -12, z === "F" ? 40 : 12); const K = cirOf(l.D, l.E, l.F); l.a = K.a; l.b = K.b; l.r2 = K.r2; }
    else if(act === "pn") l.n = clamp(l.n + +v, 2, 9); else if(act === "pk") l.k = stepL(KLIST, l.k, +v);
    else if(act === "fam"){ l.f = v; if(!famL(v).includes(l.k)) l.k = 1; } else if(act === "ck") l.k = stepL(famL(l.f), l.k, +v); else if(act === "cc") l.c = clamp(l.c + +v, -8, 8); else if(act === "ca") l.a = clamp(l.a + +v, 2, 4); else if(act === "cr2") l.r2 = stepL(RLIST, l.r2, +v);
    else if(act === "goal"){ l.goal = newGoal(q.lvl || LVL(), l.goal); l.hit = false; for(let i = 0; i < 20 && sameK(famK(l), l.goal); i++) l.goal = newGoal(q.lvl || LVL(), l.goal); }
    else if(act === "mm"){ l.m = stepL(MLIST, l.m, +v); setC(clamp(Math.round(l.c), -9, 9)); }
    else if(act === "touch"){ const T = touches().sort((a, b) => Math.abs(a.c - l.c) - Math.abs(b.c - l.c)), t = T.length > 1 && l.touch && Math.abs(T[0].c - l.c) < 1e-6 ? T[1] : T[0]; if(!t) return; l.touch = false; l.cR = null; l.cs = null; goLive({ c:t.c }, 800, () => { l.c = t.c; l.cR = t.cR; l.cs = t.cs; l.touch = true; draw(); }); return; }
    if(q.tab === 4 && l.goal && !l.hit && S.live && sameK(famK(l), l.goal)){ l.hit = true; l.done++; }
    draw();
  }
  function dynText(){ return null; }
  /* ↑ and ↓ change the number that matters most */
  function liveKey(e){
    if(!liveOn() || handsOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const t = S.q.tab; if(t === 5){ const F = planeAt(S.step), l = needLive(); setC(clamp(d > 0 ? Math.floor(l.c + 1 + 1e-9) : Math.ceil(l.c - 1 - 1e-9), Math.ceil(F.y0 + .6), Math.floor(F.y1 - .6))); draw(); return true; } onAct(t === 1 ? "r2" : t === 2 ? (S.q.kind === "gen" ? "gF" : "rr") : t === 3 ? "pn" : "cc", d); return true;
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (H, u) => cardFig(560, Math.round(H * clamp((innerHeight - 560) / 208, .72, 1)), u || 15), N = t => t + lvlH();
    if(K === "tower"){ const s = FAR[q.id]; return { t:s.t, s:"One distance", slot:q.at ? s.as(PP(q.at)) : s.slot(T_(q.r)), fig:fig(250), note:N(s.note) }; }
    if(K === "read") return { t:"Read the equation", s:"One distance", slot:`What does ${readE(q)} look like?`, note:N(`What does ${eq(SUM)} measure?`) };
    if(K === "thru") return { t:"Through one point", s:"One distance", slot:`A circle has its centre at (0, 0) and goes through ${PP(q.p)}. What is its equation?`, fig:fig(236), note:N("One point is enough. Why?") };
    if(K === "cen") return { t:"Write its equation", s:q.give === "di" ? "From a diameter" : "From the centre", slot:q.give === "cr" ? `A circle has its centre at ${PH(q.a, q.b)}, and its radius is ${N_(R.r)}. What is its equation?` : q.give === "cp" ? `A circle has its centre at ${PH(q.a, q.b)} and goes through ${PP(q.P)}. What is its equation?` : `A diameter of a circle goes from ${PP(q.Q)} to ${PP(q.P)}. What is the equation of the circle?`, fig:fig(236), note:N("How far is any point on it from the centre?") };
    if(K === "rcen") return { t:"Read the equation", s:"Centre and radius", slot:`Where is the centre of ${q.k ? eq(`${q.k}${q.a ? `(${apart(x_, q.a)})` : x_}<sup>2</sup> + ${q.k}${q.b ? `(${apart(y_, q.b)})` : y_}<sup>2</sup> = ${N_(q.k * q.r2)}`) : cvH(R.K)}, and what is its radius?`, note:N("When is each square 0?") };
    if(K === "gen") return { t:"Is it a circle?", s:"Complete the square", slot:`What is the graph of ${genCH(R.K)}?`, note:N("It would be easier to see with two squares in it.") };
    if(K === "hand") return { t:"Plot it by hand", s:"Odd or even?", slot:`What does ${pw(q.k, q.n)} look like?`, note:N(`Start with three easy numbers: ${eq(`${MINUS}1`)}, 0 and 1.`) };
    if(K === "pow") return { t:"A power, changed", s:"Where do three points go?", slot:`What does ${cvH(R.K)} look like?`, note:N(`Which simpler graph does it come from?`) };
    if(K === "find") return { t:"Which equation?", s:"Test some points", slot:"Which of these is the equation of this graph?", fig:fig(236) + `<div class="qEqs">${R.L.map(l => `<span class="q1">${cvH(l)}</span>`).join("")}</div>`, note:N("Which point would you test first?") };
    if(K === "feat") return { t:"From the equation", s:"What will it look like?", slot:`What does the graph of ${cvH(R.K)} look like? Don’t plot any points yet.`, note:N("Where does it cross the axes? What happens far away?") };
    const LE = lnW(R.L, "H"), KE = cvH(R.K); if(K === "radar") return { t:"A ship’s radar", s:"A line meets a circle", slot:`A ship is at (0, 0), and its radar reaches ${N_(Math.sqrt(R.K.r2))} km. A ferry sails along ${LE}. When is the ferry in range?`, fig:fig(200), note:N(`The edge of the radar is ${KE}. Distances are in kilometres.`) };
    return { t:"Where do they meet?", s:`A line and ${KINDW[kindK(R.K)]}`, slot:`Where does ${LE} meet ${KE}?`, note:N("Sketch them both first. How many times do they meet?") };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BL(){ return BL; },
      get BY(){ return BY; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CIR(){ return CIR; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CS(){ return CS; },
      get CT(){ return CT; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get ENDS(){ return ENDS; },
      get EQ(){ return EQ; },
      get EXP(){ return EXP; },
      get FAMS(){ return FAMS; },
      get FAR(){ return FAR; },
      get FARS(){ return FARS; },
      get FEAT(){ return FEAT; },
      get FIRST(){ return FIRST; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FT(){ return FT; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GREY(){ return GREY; },
      get HAND(){ return HAND; },
      get HIDE(){ return HIDE; },
      get HLIST(){ return HLIST; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get HYP(){ return HYP; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get IOO(){ return IOO; },
      get KF(){ return KF; },
      get KINDW(){ return KINDW; },
      get KLIST(){ return KLIST; },
      get KQ(){ return KQ; },
      get KS(){ return KS; },
      get LIN(){ return LIN; },
      get LLIST(){ return LLIST; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LO(){ return LO; },
      get LOOKS(){ return LOOKS; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MLIST(){ return MLIST; },
      get NB(){ return NB; },
      get NEARP(){ return NEARP; },
      get NUM(){ return NUM; },
      get NUMW(){ return NUMW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OFF2(){ return OFF2; },
      get OUTF(){ return OUTF; },
      get OVS(){ return OVS; },
      get OX(){ return OX; },
      get P2(){ return P2; },
      get P5(){ return P5; },
      get PAR(){ return PAR; },
      get PH(){ return PH; },
      get PN(){ return PN; },
      get POW(){ return POW; },
      get POWS(){ return POWS; },
      get PP(){ return PP; },
      get PQ(){ return PQ; },
      get PT(){ return PT; },
      get PTa(){ return PTa; },
      get PTt(){ return PTt; },
      get PU(){ return PU; },
      get PWH(){ return PWH; },
      get PWT(){ return PWT; },
      get PWr(){ return PWr; },
      get RAD(){ return RAD; },
      get READ(){ return READ; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RLIST(){ return RLIST; },
      get ROAMT(){ return ROAMT; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SETS(){ return SETS; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get SUM(){ return SUM; },
      get SUPD(){ return SUPD; },
      get TA(){ return TA; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TE(){ return TE; },
      get THRU(){ return THRU; },
      get TIMESW(){ return TIMESW; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get T_(){ return T_; },
      get T_3Q(){ return T_3Q; },
      get T_CS(){ return T_CS; },
      get T_MG(){ return T_MG; },
      get T_SG(){ return T_SG; },
      get T_WM(){ return T_WM; },
      get T_w(){ return T_w; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get X2(){ return X2; },
      get Y2(){ return Y2; },
      get aboutR(){ return aboutR; },
      get absR(){ return absR; },
      get addR(){ return addR; },
      get alongF(){ return alongF; },
      get apart(){ return apart; },
      get asDec(){ return asDec; },
      get asyS(){ return asyS; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axX(){ return axX; },
      get axY(){ return axY; },
      get axesS(){ return axesS; },
      get axisS(){ return axisS; },
      get b_(){ return b_; },
      get back0(){ return back0; },
      get blend(){ return blend; },
      get box2(){ return box2; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get brAt(){ return brAt; },
      get brH(){ return brH; },
      get brT(){ return brT; },
      get brW(){ return brW; },
      get buildSteps(){ return buildSteps; },
      get cE(){ return cE; },
      get cR(){ return cR; },
      get c_(){ return c_; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cenCard(){ return cenCard; },
      get cenLive(){ return cenLive; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirK(){ return cirK; },
      get cirOf(){ return cirOf; },
      get clamp(){ return clamp; },
      get clipL(){ return clipL; },
      get cmpT(){ return cmpT; },
      get coA(){ return coA; },
      get coS(){ return coS; },
      get coeW(){ return coeW; },
      get crossOf(){ return crossOf; },
      get cupLab(){ return cupLab; },
      get cupOn(){ return cupOn; },
      get cupS(){ return cupS; },
      get curId(){ return curId; },
      get curveK(){ return curveK; },
      get curveS(){ return curveS; },
      get cvH(){ return cvH; },
      get cvT(){ return cvT; },
      get cvW(){ return cvW; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get decoys(){ return decoys; },
      get derive(){ return derive; },
      get digW(){ return digW; },
      get discCard(){ return discCard; },
      get discLive(){ return discLive; },
      get discP(){ return discP; },
      get dist(){ return dist; },
      get divR(){ return divR; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endL(){ return endL; },
      get endOf(){ return endOf; },
      get eq(){ return eq; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqPar(){ return eqPar; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get facP(){ return facP; },
      get famK(){ return famK; },
      get famL(){ return famL; },
      get farR2(){ return farR2; },
      get farW(){ return farW; },
      get featOf(){ return featOf; },
      get fitsK(){ return fitsK; },
      get formH(){ return formH; },
      get formT(){ return formT; },
      get fpH(){ return fpH; },
      get fpT(){ return fpT; },
      get fpW(){ return fpW; },
      get fracT(){ return fracT; },
      get frame(){ return frame; },
      get fromGenRows(){ return fromGenRows; },
      get gB(){ return gB; },
      get gBtn(){ return gBtn; },
      get gK(){ return gK; },
      get gN(){ return gN; },
      get gS(){ return gS; },
      get gcd(){ return gcd; },
      get genCH(){ return genCH; },
      get genCT(){ return genCT; },
      get genCard(){ return genCard; },
      get genD(){ return genD; },
      get genH(){ return genH; },
      get genKW(){ return genKW; },
      get genOf(){ return genOf; },
      get genT(){ return genT; },
      get genW(){ return genW; },
      get gnL(){ return gnL; },
      get goalCard(){ return goalCard; },
      get goalLive(){ return goalLive; },
      get gpH(){ return gpH; },
      get gpT(){ return gpT; },
      get gpW(){ return gpW; },
      get gridOn(){ return gridOn; },
      get grows(){ return grows; },
      get halfS(){ return halfS; },
      get hanS(){ return hanS; },
      get handCard(){ return handCard; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get handsOn(){ return handsOn; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hitB(){ return hitB; },
      get hxP(){ return hxP; },
      get icoS(){ return icoS; },
      get idAt(){ return idAt; },
      get inAsk(){ return inAsk; },
      get inBox(){ return inBox; },
      get inBr(){ return inBr; },
      get inP(){ return inP; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isSq(){ return isSq; },
      get k_(){ return k_; },
      get kindK(){ return kindK; },
      get kmP(){ return kmP; },
      get labK(){ return labK; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get legS(){ return legS; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levS(){ return levS; },
      get linS(){ return linS; },
      get lineOf(){ return lineOf; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get listV(){ return listV; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lnW(){ return lnW; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get markS(){ return markS; },
      get meetCard(){ return meetCard; },
      get meetK(){ return meetK; },
      get meetLive(){ return meetLive; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get miniK(){ return miniK; },
      get mix(){ return mix; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get movesW(){ return movesW; },
      get mulF(){ return mulF; },
      get mulR(){ return mulR; },
      get mvW(){ return mvW; },
      get nP(){ return nP; },
      get n_(){ return n_; },
      get near(){ return near; },
      get nearP(){ return nearP; },
      get needLive(){ return needLive; },
      get needMeet(){ return needMeet; },
      get neg(){ return neg; },
      get negR(){ return negR; },
      get newGoal(){ return newGoal; },
      get niceR(){ return niceR; },
      get nm_(){ return nm_; },
      get noFit(){ return noFit; },
      get noneS(){ return noneS; },
      get nrmAt(){ return nrmAt; },
      get numH(){ return numH; },
      get numIn(){ return numIn; },
      get numP(){ return numP; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get nwE(){ return nwE; },
      get offOf(){ return offOf; },
      get okQ(){ return okQ; },
      get okV(){ return okV; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pb(){ return pb; },
      get perpR(){ return perpR; },
      get pgH(){ return pgH; },
      get pgS(){ return pgS; },
      get pgT(){ return pgT; },
      get pgW(){ return pgW; },
      get pick(){ return pick; },
      get pick5(){ return pick5; },
      get pillS(){ return pillS; },
      get pl(){ return pl; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get pool2(){ return pool2; },
      get pool5(){ return pool5; },
      get powCard(){ return powCard; },
      get powLive(){ return powLive; },
      get pt(){ return pt; },
      get ptR(){ return ptR; },
      get ptRT(){ return ptRT; },
      get ptS(){ return ptS; },
      get putC(){ return putC; },
      get putV(){ return putV; },
      get pw(){ return pw; },
      get qSig(){ return qSig; },
      get quadH(){ return quadH; },
      get r6(){ return r6; },
      get rD(){ return rD; },
      get rW(){ return rW; },
      get radLab(){ return radLab; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readAny(){ return readAny; },
      get readE(){ return readE; },
      get readK(){ return readK; },
      get readL(){ return readL; },
      get readP(){ return readP; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rootH(){ return rootH; },
      get rootP(){ return rootP; },
      get rootT(){ return rootT; },
      get rootW(){ return rootW; },
      get roundP(){ return roundP; },
      get rs(){ return rs; },
      get runStep(){ return runStep; },
      get runsK(){ return runsK; },
      get rv(){ return rv; },
      get same1(){ return same1; },
      get sameK(){ return sameK; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scaleG(){ return scaleG; },
      get sceneAt(){ return sceneAt; },
      get sceneBox(){ return sceneBox; },
      get sceneCen(){ return sceneCen; },
      get sceneDisc(){ return sceneDisc; },
      get sceneFeat(){ return sceneFeat; },
      get sceneFind(){ return sceneFind; },
      get sceneHand(){ return sceneHand; },
      get sceneMeet(){ return sceneMeet; },
      get scenePow(){ return scenePow; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setC(){ return setC; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get spotOn(){ return spotOn; },
      get sq1(){ return sq1; },
      get sqW(){ return sqW; },
      get sqs(){ return sqs; },
      get stairS(){ return stairS; },
      get stepFor(){ return stepFor; },
      get stepL(){ return stepL; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsCen(){ return stepsCen; },
      get stepsFar(){ return stepsFar; },
      get stepsFeat(){ return stepsFeat; },
      get stepsFind(){ return stepsFind; },
      get stepsFor(){ return stepsFor; },
      get stepsGen(){ return stepsGen; },
      get stepsHand(){ return stepsHand; },
      get stepsMeet(){ return stepsMeet; },
      get stepsPow(){ return stepsPow; },
      get stepsRcen(){ return stepsRcen; },
      get stepsRead(){ return stepsRead; },
      get stepsThru(){ return stepsThru; },
      get stopLive(){ return stopLive; },
      get subBr(){ return subBr; },
      get subF(){ return subF; },
      get subH(){ return subH; },
      get subLine(){ return subLine; },
      get subP(){ return subP; },
      get subR(){ return subR; },
      get subT(){ return subT; },
      get subW(){ return subW; },
      get sumH(){ return sumH; },
      get sumK(){ return sumK; },
      get sumT(){ return sumT; },
      get sumW(){ return sumW; },
      get surdH(){ return surdH; },
      get surdV(){ return surdV; },
      get symP(){ return symP; },
      get tLess(){ return tLess; },
      get tabX(){ return tabX; },
      get testCard(){ return testCard; },
      get three(){ return three; },
      get thruL(){ return thruL; },
      get ticks(){ return ticks; },
      get tidyRows(){ return tidyRows; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toFam(){ return toFam; },
      get toGenRows(){ return toGenRows; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get touches(){ return touches; },
      get triS(){ return triS; },
      get tryCard(){ return tryCard; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get uniq(){ return uniq; },
      get unit2(){ return unit2; },
      get upS(){ return upS; },
      get v1(){ return v1; },
      get valK(){ return valK; },
      get valP(){ return valP; },
      get verdict(){ return verdict; },
      get vpH(){ return vpH; },
      get vpT(){ return vpT; },
      get vpW(){ return vpW; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get vtP(){ return vtP; },
      get wake(){ return wake; },
      get whatStep(){ return whatStep; },
      get wholeP(){ return wholeP; },
      get winFor(){ return winFor; },
      get winOf(){ return winOf; },
      get wrP(){ return wrP; },
      get wrongAt(){ return wrongAt; },
      get xE(){ return xE; },
      get xIntOf(){ return xIntOf; },
      get x_(){ return x_; },
      get yE(){ return yE; },
      get yOf(){ return yOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get z0(){ return z0; },
      get z00(){ return z00; },
      get zerF(){ return zerF; },
      get zerP(){ return zerP; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const RS = ENG.rs, DF = ENG.df;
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
  } catch(e){ if(window.__NLP_DEBUG__) console.error(e); out = ""; }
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
    view:o.view || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, picB:o.picB || null, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
   WHAT THE FOUR PAPERS SHARE: curves on a grid, points and roots in words,
   a parabola and its parts. The pictures (grids, labels that keep clear of
   the lines, small graphs to choose from) and the rows of a form come from
   the Linear Path family.
   ===================================================================== */
const { PQ, numP, valP, vtP, hxP, zerP, mulF, FT, zerF, facP, gpH, fpH, vpH, brH, subP, subF, surdH, toR, negR, LN, UP, yOf, eqH } = RS;
const { CIR, POW, HYP, EXP, PAR, LIN, valK, fitsK, sumK, kindK, cvH, genD, genCH, gridOn, meetK, readK, featOf, KQ, SETS, FEAT, KF, pool2, pool5 } = DF;
const X2 = `${X_}<sup>2</sup>`, Y2 = `${Y_}<sup>2</sup>`, xAx = `${X_}-axis`, yAx = `${Y_}-axis`;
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


/* ---------- curves on a grid ----------
   a layer { K: a curve from rings.js, c, sw, dash } */
const winK = w => ({ x0:w[0], x1:w[1], y0:w[2], y1:w[3] });
const runsQ = (K, win, n) => K.t === "lin" ? (P => P ? [P] : [])(clipLine(K.L, win)) : DF.runsK(winK(win), K, null, null, n || 80);
const segK = (z, win) => runsQ(z.K, win, 40).flatMap(R => R.slice(1).map((p, i) => [R[i], p]));
const curveSv = (g, win, z) => runsQ(z.K, win).map(P => `<polyline points="${xyP(g, P)}" fill="${z.fill ? z.c || FCOL.f : "none"}" fill-opacity="${z.fill || 0}" stroke="${z.c || FCOL.f}" stroke-width="${z.sw || 3}" stroke-linejoin="round" stroke-linecap="round"${z.dash ? ` stroke-dasharray="${z.dash}"` : ""}/>`).join("");
/* the picture now: picB while a second part is open, pic2 (a function) once the question is settled */
const picNow = it => it.settled && it.pic2 ? it.pic2() : it.steps[0].t === "mt" && it.steps[0].stage === 2 && it.picB ? it.picB() : it.pic;
/* the marks a question gives: a line and a curve give one for how many times, and one for where */
const partsOf = s => s.t === "mt" ? [[s.cat0, s.cOk === true], [s.cat, s.first === true]] : [[s.cat, s.first === true]];
/* an equation as the graph's own name */
const eK = (K, o) => cvH(K, o), eP = p => gpH(p), W8 = [-8, 8, -8, 8], SQ8 = o => Object.assign({ sq:20, fs:12 }, o || {});
/* the tools' boards */
const RSQ = (mq, o) => Object.assign({ eng:"rs", mq }, o), DFQ = (mq, o) => Object.assign({ eng:"df", mq }, o);
const LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" };
const rsQ = (tab, kind, make, level, ok) => tryQ(() => Object.assign(make(LVA[level]), { tab, kind, lvl:LVA[level] }), ok || (() => true), 900);
const same1 = (a, b) => Math.abs(a - b) < 1e-6;

/* ---------- a parabola and its parts ---------- */
/* p from [a, b, c]: P the parabola, h k the vertex, z the x-intercepts (numbers), zr (fractions, or null), c the y-intercept, f its product if it has one */
function PB(q){ const P = PQ(...q), v = vtP(P), Z = zerP(P); return { q, P, a:q[0], b:q[1], c:q[2], h:v[0].v, k:v[1].v, hr:v[0], kr:v[1], n:Z.n, z:Z.v, zr:Z.r, sd:Z.sd, f:facP(P), up:q[0] > 0, K:PAR(P) }; }
/* brackets round a fraction are as tall as it is */
const BBR = h => h.replace(/\(([^()]*class="fr"[^()]*)\)/g, '<span class="bb">(</span>$1<span class="bb">)</span>');
const PT0 = (x, y) => Number.isInteger(x) && Number.isInteger(y) ? PTH([x, y]) : EQ0(BBR(`(${ratH(toR(x))}, ${ratH(toR(y))})`)), PRR = q => EQ0(BBR(`(${ratH(q[0])}, ${ratH(q[1])})`));
/* the window that shows everything worth finding */
const winPB = (B, o) => { const P = [[0, B.c], [B.h, B.k], [2 * B.h, B.c]].concat(B.n ? B.z.map(x => [x, 0]) : []); return winF(P, Object.assign({ pad:1, min:[11, 10] }, o || {})); };
const axE = h => EQ0(`${X_} = ${typeof h === "number" ? vs(h) : ratH(h)}`);
/* −b/2a, worked out */
const hW = B => `${NW(`${X_} = ${FR(`${MINUS}${LV("b")}`, `2${LV("a")}`)}`)} ${NW(`= ${FR(vs(-B.b), vs(2 * B.a))}`)}${(B.hr.d > 1 && B.hr.d === Math.abs(2 * B.a) && B.hr.n === -B.b * Math.sign(B.a)) ? "" : ` ${NW(`= ${ratH(B.hr)}`)}`}`;
/* a sentence that puts a number in: when x = 3, y = 3² − 6 × 3 + 5 = −4 */
const putW = (B, x) => `${NW(`${Y_} =`)} ${RS.subW ? RS.subW(B.P, x) : subP(B.P, x)} ${NW(`= ${ratH(valP(B.P, x))}`)}`;
const opW = up => up ? "upwards" : "downwards";
const NTI = ["never", "once", "twice"], NTIC = ["Never", "Once", "Twice"];
const rootsSay = B => B.n === 0 ? `It never meets the ${xAx}` : B.n === 1 ? `It touches the ${xAx} at ${EQ0(ratH(B.zr[0]))}` : B.zr ? `It crosses the ${xAx} at ${EQ0(ratH(B.zr[0]))} and ${EQ0(ratH(B.zr[1]))}` : `It crosses the ${xAx} at ${EQ0(`${X_} = ${surdH(B.sd)}`)}`;
/* a whole-number equation: divided by what its numbers share, with the first one positive */
function tidyQ(p){ const D = [p.a, p.b, p.c].reduce((m, r) => m * r.d / gcdN(m, r.d), 1), L = [p.a, p.b, p.c].map(r => Math.round(r.v * D)), g = L.reduce((a, b) => gcdN(a, b), 0) || 1, s = L[0] < 0 ? -1 : 1; return L.map(v => v * s / g + 0); }
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a; };
/* ax² + bx + c = 0 */
const q0H = q => EQ0(`${gpH(PQ(...q), { bare:true }).replace(/^<span class="nw(?: eqn)?">|<\/span>$/g, "")} = 0`);
const discH = q => `${NW(`${nP(q[1])}<sup>2</sup> − 4 × ${nP(q[0])} × ${nP(q[2])}`)} ${NW(`= ${vs(q[1] * q[1] - 4 * q[0] * q[2])}`)}`;
const NZQ = (a, b) => { let v = 0; while(!v) v = rnd(a, b); return v; }, nH = v => ratH(toR(v));
/* a question that is a drawing itself has the whole card: no board beside it */
const alone = o => Object.assign({}, o, { mq:null });
/* a box under a root sign that is drawn round it */
const RTB = h => `<span class="rtB"><svg class="rtT" viewBox="0 0 16 40" preserveAspectRatio="none" aria-hidden="true"><path d="M1,24L4.5,21.5L9.5,38L15.2,1.2" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span class="rtI">${h}</span></span>`;
/* the board waits for the answer, and the question has a picture: on a wide screen the picture has the board's place, large */
const inPanel = it => !!(it.mq && it.after && !it.same && picNow(it)), hasPanelPic = it => !!(it.mq && it.after && !it.same && (it.pic || it.picB));
function gatePic(it, g){
  let e = $("gatePic"); if(!e){ e = document.createElement("div"); e.id = "gatePic"; e.className = "gatePic"; $("gate").appendChild(e); }
  const show = g && inPanel(it), sig = show ? `${Q.i}|${it.steps[0].stage || 0}` : "", s = it.steps[0]; $("gate").classList.toggle("hasPic", !!show);
  if(e.dataset.sig !== sig){ e.dataset.sig = sig; e.innerHTML = show ? picNow(it).replace(/\bid="([^"]+)"/g, 'id="$1P"').replace(/url\(#([^)]+)\)/g, "url(#$1P)") : ""; }
  const w = s.t === "mt" && s.stage === 1 ? "Sketch them in your book first. How many times do they meet?" : "Check your answer first. Then the model from the teaching tool shows why."; if($("gateP").textContent !== w) $("gateP").textContent = w;
}
/* the words between two boxes stay together */
const SEGW = L => /rtB|class="bw"/.test(L) ? L : L.split(/(@\d@)/).map(t => /^@\d@$/.test(t) || !t.trim() ? t : `<span class="seg">${t.trim()}</span>`).join("");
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
   FIVE MORE KINDS OF ANSWER
     sketch  a parabola to sketch: the student places its points, and the
             curve goes through whatever has been placed, right or wrong
     circle  a circle to put in place: drag its centre, then its edge
     power   y = k(x − b)ⁿ + c from three points and its two ends
     eqn     the equation of any curve, in any form
     mt      a line and a curve: how many times they meet is marked first,
             and only then is the algebra asked for
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */

/* ---------- a parabola to sketch ---------- */
/* a curve through these points, sorted by x, that a hand could draw: each slope comes from the parabola through three points in a row, so a set that does fit a parabola gives exactly that parabola. V: the vertex; if it is the highest or lowest of its neighbours, the curve is level there */
function handF(P0, V){
  const P = []; P0.slice().sort((a, b) => a[0] - b[0]).forEach(p => { if(!P.length || Math.abs(P[P.length - 1][0] - p[0]) > 1e-9) P.push(p); });
  if(V && P.length === 2){ const o = P.find(p => !eqPt(p, V)); if(o){ P.push([2 * V[0] - o[0], o[1]]); P.sort((a, b) => a[0] - b[0]); } }
  if(P.length < 2) return null; if(P.length === 2){ const m = (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]); return x => P[0][1] + m * (x - P[0][0]); }
  const n = P.length, s = i => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]), a = i => (s(i + 1) - s(i)) / (P[i + 2][0] - P[i][0]), M = P.map((p, i) => i === 0 ? s(0) - a(0) * (P[1][0] - P[0][0]) : i === n - 1 ? s(n - 2) + a(n - 3) * (P[n - 1][0] - P[n - 2][0]) : s(i - 1) + a(i - 1) * (P[i][0] - P[i - 1][0])), A = [a(0), a(n - 3)];
  if(V){ const j = P.findIndex(p => eqPt(p, V)); if(j === 0 || j === n - 1 || s(j - 1) * s(j) <= 0) M[j] = 0; if(j === 0) A[0] = s(0) / (P[1][0] - P[0][0]); if(j === n - 1) A[1] = -s(n - 2) / (P[n - 1][0] - P[n - 2][0]); }
  return x => {
    if(x <= P[0][0]){ const d = x - P[0][0]; return P[0][1] + M[0] * d + A[0] * d * d; } if(x >= P[n - 1][0]){ const d = x - P[n - 1][0]; return P[n - 1][1] + M[n - 1] * d + A[1] * d * d; }
    let i = 0; while(x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * M[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * M[i + 1];
  };
}
/* x-intercepts that are put to the nearest half: the parabola through the vertex and the points, if it misses no point by more than that */
function nearParab(P, V){
  if(!V) return null; const Q = P.filter(p => Math.abs(p[0] - V[0]) > 1e-9); if(!Q.length) return null; let u = 0, w = 0; Q.forEach(p => { const d = (p[0] - V[0]) ** 2; u += d * (p[1] - V[1]); w += d * d; }); const a = u / w; if(Math.abs(a) < 1e-9) return null;
  const f = x => V[1] + a * (x - V[0]) ** 2; return P.every(p => { if(Math.abs(f(p[0]) - p[1]) < 1e-6) return true; if(p[1] !== 0) return false; const z = -V[1] / a; if(z < 0) return false; const r = Math.sqrt(z); return Math.min(Math.abs(V[0] - r - p[0]), Math.abs(V[0] + r - p[0])) <= .26; }) ? f : null;
}
const SKC = { y:PLN.blue, z:"#c2410c", m:"#0e7490", v:PLN.purple }, SKN = { y:`${Y_}‑intercept`, z:`${X_}‑intercepts`, m:"Matching point", v:"Vertex" };
/* B the parabola (from PB) · spec: ask "how many x-intercepts?" too (cnt) · form how the equation is written · snap */
const skWant = (st, B, cnt) => { const n = cnt ? st.n : B.n; return n == null ? ["y"] : n === 2 ? ["y", "z", "v"] : ["y", "m", "v"]; };
const skHas = (st, k) => k === "z" ? st.z.length === 2 : st[k] != null;
const skPts = (st, W) => [].concat(W.includes("y") && st.y != null ? [[0, st.y]] : [], W.includes("z") ? st.z.map(x => [x, 0]) : [], W.includes("m") && st.m ? [st.m] : [], W.includes("v") && st.v ? [st.v] : []);
const skClash = P => P.some((p, i) => P.some((q, j) => j > i && Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) > 1e-9));
function SKETCHQ(o, B, spec){
  spec = spec || {}; const cnt = !!spec.cnt, win = winPB(B), d = spec.snap || 1, W = st => skWant(st, B, cnt), full = st => (!cnt || st.n != null) && W(st).every(k => skHas(st, k)), sx = x => snapQ(x, d, win[0], win[1]), sy = y => snapQ(y, d, win[2], win[3]);
  const nextOf = st => W(st).find(k => !skHas(st, k)) || st.cur, put = (st, k, x, y) => { if(k === "y") st.y = sy(y); else if(k === "z"){ const v = sx(x), i = st.z.findIndex(u => same1(u, v)); if(i >= 0) return st; if(st.z.length < 2) st.z.push(v); else st.z[Math.abs(st.z[0] - v) < Math.abs(st.z[1] - v) ? 0 : 1] = v; } else st[k] = [sx(x), sy(y)]; return st; };
  const ans = { y:B.c, z:B.n === 2 ? B.z.slice() : [], m:[2 * B.h, B.c], v:[B.h, B.k], n:B.n, cur:"" }, hsZ = i => ({ name:`x-intercept ${i + 1}`, dir:"x", c:SKC.z, step:[d, d], show:st => W(st).includes("z") && st.z.length > i, at:st => [st.z[i] || 0, 0], put:(st, x) => { const v = sx(x); if(!st.z.some((u, j) => j !== i && same1(u, v))) st.z[i] = v; return st; } });
  const draw = (st, g, how) => {
    const w = how === "ans" ? skWant(ans, B, false) : W(st), P = skPts(st, w), V = w.includes("v") ? st.v : null, col = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : "#0f766e"; let h = "";
    if(how === "ans") h += curveSv(g, win, { K:B.K, c:FCOL.ok, dash:"8 6" });
    else if(full(st) && !skClash(P)){ const f = nearParab(P, V) || handF(P, V); if(f) fnRuns({ fn:f }, win).forEach(R => { h += `<polyline points="${xyP(g, R)}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`; }); }
    if(how) P.forEach(p => { h += how === "ans" ? `<circle cx="${f1q(g.X(p[0]))}" cy="${f1q(g.Y(p[1]))}" r="7" fill="none" stroke="${FCOL.ok}" stroke-width="2.4"/>` : endQ(g.X(p[0]), g.Y(p[1]), "c", col, 5); });
    return h;
  };
  const tell = st => { if(cnt && st.n == null) return `First, how many times does it meet the ${xAx}?`; const k = nextOf(st), P = skPts(st, W(st)); if(!full(st)) return { y:`Click where it crosses the ${yAx}.`, z:st.z.length ? `Click the other place it crosses the ${xAx}.` : `Click the two places where it crosses the ${xAx}.`, m:`Click the point that is level with the ${Y_}‑intercept, on the other side.`, v:"Click the vertex." }[k]; return skClash(P) ? "Two of your points are one above the other. Can a parabola go through both?" : "That is the curve through your points. Drag a point to change it."; };
  const it = PADQ(o, { sk:true, B, plane:PLQ(win, { sq:Math.min(34, 360 / (win[1] - win[0]), 340 / (win[3] - win[2])), aria:"A grid to sketch on. Choose a point with the buttons, then click where it goes. Points that are placed can be dragged, or moved with the arrow keys." }), st:{ y:null, z:[], m:null, v:null, n:cnt ? null : B.n, cur:"y" }, ans,
    hs:[{ name:"The y-intercept", dir:"y", c:SKC.y, step:[d, d], show:st => st.y != null, at:st => [0, st.y || 0], put:(st, x, y) => { st.y = sy(y); return st; } }, hsZ(0), hsZ(1),
      { name:"The matching point", dir:"xy", c:SKC.m, step:[d, d], show:st => W(st).includes("m") && !!st.m, at:st => st.m || [0, 0], put:(st, x, y) => { st.m = [sx(x), sy(y)]; return st; } }, { name:"The vertex", dir:"xy", c:SKC.v, step:[d, d], show:st => W(st).includes("v") && !!st.v, at:st => st.v || [0, 0], put:(st, x, y) => { st.v = [sx(x), sy(y)]; return st; } }],
    pend:st => !(cnt && st.n == null) && !skHas(st, W(st).includes(st.cur) ? st.cur : nextOf(st)),
    draw, tap:(st, x, y) => { if(cnt && st.n == null) return null; const k = W(st).includes(st.cur) ? st.cur : nextOf(st); put(st, k, x, y); st.cur = skHas(st, k) ? nextOf(st) : k; return st; },
    btns:(st, s) => { if(isDone(s)) return []; const R = []; if(cnt) R.push({ lab:`Meets the ${xAx}`, k:"n", opts:[[0, "Never"], [1, "Once"], [2, "Twice"]].map(z => [String(z[0]), z[1]]) }); R.push({ hold:cnt && st.n == null, lab:"Place", k:"cur", cls:k => ` sk-${k}${skHas(st, k) ? " got" : ""}`, opts:W(st).map(k => [k, SKN[k]]) }); return R; },
    set:(st, k, v, kb) => { if(k === "n"){ st.n = v; st.cur = nextOf(Object.assign({}, st)); if(!W(st).includes(st.cur)) st.cur = W(st)[0]; return st; } st.cur = v; if(kb && !skHas(st, v)){ if(v === "z") while(st.z.length < 2) put(st, "z", st.z.length ? st.z[0] + d * 2 : d, 0); else put(st, v, v === "m" ? 2 * d : v === "v" ? d : 0, d); } return st; },
    need:st => cnt && st.n == null ? `First choose how many times it meets the ${xAx}.` : (k => k ? `Place the ${plainT(SKN[k]).toLowerCase()} first.` : "")(W(st).find(k => !skHas(st, k))),
    tell, chk:st => skMark(st, B, cnt, W(st), spec) });
  /* the buttons keep words, the state keeps numbers */
  const s = it.steps[0], set0 = s.set; s.set = (st, k, v, kb) => set0(st, k, k === "n" ? +v : v, kb); s.plane.snap = [d, d]; return it;
}
/* what is right, and what to look at */
function skMark(st, B, cnt, W, spec){
  const near = spec && spec.near, okZ = st.z.length === 2 && B.n === 2 && (z => Math.abs(z[0] - B.z[0]) <= (near || 1e-6) && Math.abs(z[1] - B.z[1]) <= (near || 1e-6))(st.z.slice().sort((a, b) => a - b)), bad = [], good = [];
  if(cnt && st.n !== B.n) return `It doesn’t meet the ${xAx} ${NTI[st.n]}: ${rootsSay(B).replace(/^It /, "it ")}.`;
  const T = (ok, w, m) => ok ? good.push(w) : bad.push(m);
  T(same1(st.y, B.c), `${Y_}‑intercept`, `The ${yAx} is where ${EQ0(`${X_} = 0`)}, so put 0 into the equation: ${EQ0(`${Y_} = ${vs(B.c)}`)}.`);
  if(W.includes("z")) T(okZ, `${X_}‑intercepts`, B.zr && st.z.every(z => B.z.some(u => same1(u, -z))) && !st.z.every(z => B.z.some(u => same1(u, z))) ? `The signs of the ${X_}‑intercepts are the other way round: a bracket is 0 at the number that makes it 0.` : `The ${X_}‑intercepts are where ${EQ0(`${Y_} = 0`)}: ${rootsSay(B).replace(/^It crosses the .*? at /, "")}.`);
  const vx = same1(st.v[0], B.h), vy = same1(st.v[1], B.k), zz = W.includes("z") && okZ;
  if(W.includes("m")) T(eqPt(st.m, [2 * B.h, B.c]), "matching point", same1(st.m[1], B.c) ? `The matching point is as far from the axis as the ${Y_}‑intercept is, on the other side.` : `The matching point is level with the ${Y_}‑intercept, so its height is ${vs(B.c)}.`);
  T(vx && vy, "vertex", vx ? `The vertex is the right distance across. For its height, put ${axE(B.h)} into the equation: ${EQ0(vs(B.k))}.` : zz ? `The vertex is halfway between the ${X_}‑intercepts, at ${axE(B.h)}.` : `The vertex is on the axis of symmetry, ${axE(B.h)}.`);
  return bad.length ? `${good.length ? `The ${listAnd(good)} ${good.length > 1 || /intercepts$/.test(plainT(good[0])) ? "are" : "is"} right. ` : ""}${bad[0]}` : true;
}

/* ---------- a circle to put in place ---------- */
function CIRCQ(o, C, spec){
  spec = spec || {}; const win = spec.win || W8, R0 = Object.assign({ side:1 }, spec.start || { a:0, b:0, r:2 }), T = { a:C.a, b:C.b, r:r6(Math.sqrt(C.r2)), side:1 }, lim = v => Math.min(v, 8);
  return PADQ(o, { plane:PLQ(win, SQ8({ aria:"A grid with a circle on it. Drag its centre, or the point on its edge. Or choose one with the Tab key and move it with the arrow keys." })), lay:spec.lay || [], st:Object.assign({}, R0), ans:T,
    hs:[{ name:"The centre of the circle", c:FCOL.in, dir:"xy", at:s => [s.a, s.b], put:(s, x, y) => { s.a = snapQ(x, 1, win[0], win[1]); s.b = snapQ(y, 1, win[2], win[3]); return s; } },
      { name:"The edge of the circle", c:FCOL.g, dir:"x", at:s => [s.a + s.r * s.side >= win[0] && s.a + s.r * s.side <= win[1] ? s.a + s.r * s.side : s.a - s.r * s.side, s.b], put:(s, x) => { const v = Math.abs(x - s.a); s.r = Math.max(1, Math.min(lim(win[1] - win[0]), Math.round(v))); s.side = x < s.a ? -1 : 1; return s; }, say:s => `radius ${vs(s.r)}` }],
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, e = s.a + s.r * (s.side || 1), x = e >= win[0] && e <= win[1] ? e : s.a - s.r * (s.side || 1), q = `<clipPath id="cpq${how || "n"}"><rect x="${f1q(g.X(win[0]))}" y="${f1q(g.Y(win[3]))}" width="${f1q(g.w)}" height="${f1q(g.h)}"/></clipPath>`; return `${q}<g clip-path="url(#cpq${how || "n"})"><circle cx="${f1q(g.X(s.a))}" cy="${f1q(g.Y(s.b))}" r="${f1q(s.r * g.s)}" fill="${c}" fill-opacity="${how === "ans" ? 0 : .08}" stroke="${c}" stroke-width="3.2"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/></g>${how === "ans" ? "" : `<path d="M${f1q(g.X(s.a))} ${f1q(g.Y(s.b))}H${f1q(g.X(x))}" stroke="${how ? c : FCOL.g}" stroke-width="2.2" stroke-dasharray="5 4"/>`}${how ? endQ(g.X(s.a), g.Y(s.b), "c", c, 4.4) : ""}`; },
    tell:s => `Centre ${PT0(s.a, s.b)}, radius ${EQ0(vs(s.r))}.`,
    chk:s => { const c = same1(s.a, C.a) && same1(s.b, C.b), r = same1(s.r, T.r); if(c && r) return true; if(!c && same1(s.a, -C.a) && same1(s.b, -C.b)) return `${r ? "The radius is right. " : ""}The signs of the centre are the other way round: ${EQ0(cvBr(C, "x"))} is 0 at ${axE(C.a)}.`; if(c) return `The centre is right. ${same1(s.r, C.r2) ? `${EQ0(vs(C.r2))} is the radius squared.` : `The radius is the square root of ${EQ0(vs(C.r2))}.`}`; return `${r ? "The radius is right. " : ""}The centre is where both brackets are 0.`; } });
}
/* (x − 3)², on its own */
const cvBr = (C, w) => { const v = w === "x" ? C.a : C.b, L = w === "x" ? X_ : Y_; return v ? `(${L} ${v < 0 ? "+" : MINUS} ${vs(Math.abs(v))})<sup>2</sup>` : `${L}<sup>2</sup>`; };

/* ---------- a power, from three points and its two ends ---------- */
/* K a POW · spec.mid: the middle point moves too. The points are at 1 to the left and 1 to the right of the middle one */
function POWQ(o, K, spec){
  spec = spec || {}; const T = { m:[K.b, K.c], l:valK(K, K.b - 1), r:valK(K, K.b + 1), L:K.k * (K.n % 2 ? -1 : 1) > 0 ? "u" : "d", R:K.k > 0 ? "u" : "d" }, ys = [T.l, T.r, K.c, 0], win = spec.win || (w => { while(w[3] - w[2] < 10) (w[3] <= -w[2] ? w[3]++ : w[2]--); return w; })([Math.min(-5, K.b - 3), Math.max(5, K.b + 3), Math.min(-4, ...ys) - 1, Math.max(4, ...ys) + 1]), d = spec.snap || 1;
  const sy = y => snapQ(y, d, win[2], win[3]), f = s => x => { const u = x - s.m[0], a = Math.abs(u), p = Math.pow(a, K.n), e = u < 0 ? s.l : s.r, dr = u < 0 ? s.L : s.R, D = e - s.m[1]; if(a <= 1) return s.m[1] + D * p; if(!dr) return NaN; return e + (dr === "u" ? 1 : -1) * Math.max(.5, Math.abs(D)) * (p - 1); };
  return PADQ(o, { plane:PLQ(win, { sq:Math.min(32, 330 / (win[1] - win[0]), 350 / (win[3] - win[2])), aria:"A grid with three points on it. Drag them, or choose one with the Tab key and move it with the arrow keys. Then choose which way each end goes." }), lay:spec.lay || [], st:{ m:spec.mid ? [0, 0] : [K.b, K.c], l:spec.mid ? 0 : K.c, r:spec.mid ? 0 : K.c, L:null, R:null }, ans:T,
    hs:[{ name:"The point 1 to the left", c:FCOL.out, dir:"y", step:[d, d], at:s => [s.m[0] - 1, s.l], put:(s, x, y) => { s.l = sy(y); return s; } }, { name:"The point 1 to the right", c:FCOL.g, dir:"y", step:[d, d], at:s => [s.m[0] + 1, s.r], put:(s, x, y) => { s.r = sy(y); return s; } }].concat(spec.mid ? [{ name:"The middle point", c:FCOL.in, dir:"xy", step:[1, d], at:s => s.m, put:(s, x, y) => { const q = [snapQ(x, 1, win[0] + 1, win[1] - 1), sy(y)], v = q[1] - s.m[1]; s.m = q; s.l = r6(clamp(s.l + v, win[2], win[3])); s.r = r6(clamp(s.r + v, win[2], win[3])); return s; } }] : []),
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, F0 = f(s); return fnRuns({ fn:F0, from:Math.max(win[0], s.L ? -99 : s.m[0] - 1), to:Math.min(win[1], s.R ? 99 : s.m[0] + 1) }, win).map(P => `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/>`).join("") + (how === "ans" ? "" : [[s.m[0] - 1, s.l], [s.m[0] + 1, s.r], s.m].map(p => how || !spec.mid && p === s.m ? endQ(g.X(p[0]), g.Y(p[1]), "c", how ? c : FCOL.in, 5) : "").join("")); },
    btns:(s, z) => [{ lab:"Far to the left, it goes", k:"L", opts:[["u", "Up"], ["d", "Down"]] }, { lab:"Far to the right, it goes", k:"R", opts:[["u", "Up"], ["d", "Down"]] }],
    need:s => s.L && s.R ? "" : "Choose which way each end goes first.",
    tell:s => `${spec.mid ? `The middle point is ${PTH(s.m)}. ` : ""}Your other two are ${PT0(s.m[0] - 1, s.l)} and ${PT0(s.m[0] + 1, s.r)}.`,
    chk:s => { if(!eqPt(s.m, T.m)) return `The middle point is where ${K.b ? `the bracket is 0, at ${axE(K.b)}` : axE(0)}: ${PTH(T.m)}.`; const bl = !same1(s.l, T.l), br = !same1(s.r, T.r); if(br) return `At ${axE(K.b + 1)}, ${powAt(K, K.b + 1)}.`; if(bl) return `${same1(s.l, T.r) && K.n % 2 ? `${NW(`(${MINUS}1)<sup>${K.n}</sup> = ${MINUS}1`)}, because ${K.n} is odd. ` : same1(s.l, 2 * K.c - T.r) && K.n % 2 === 0 ? `${NW(`(${MINUS}1)<sup>${K.n}</sup> = 1`)}, because ${K.n} is even. ` : ""}At ${axE(K.b - 1)}, ${powAt(K, K.b - 1)}.`; if(s.L !== T.L || s.R !== T.R) return `The three points are right. Keep going the same way: ${K.n % 2 ? "an odd power goes opposite ways at its two ends" : "an even power goes the same way at both ends"}.`; return true; } });
}
/* y = 2 × (−1)³ + 1 = −1 */
const powAt = (K, x) => { const u = x - K.b, k = K.k === 1 ? "" : K.k === -1 ? MINUS : `${ratH(toR(K.k))} × `; return NW(`${Y_} = ${k}${u < 0 ? `(${vs(u)})` : vs(u)}<sup>${K.n}</sup>${K.c ? ` ${K.c < 0 ? MINUS : "+"} ${vs(Math.abs(K.c))}` : ""} = ${vs(valK(K, x))}`); };

/* ---------- the equation of a curve, in any form ---------- */
const sameCv = (A, B) => { const t = K => K.t === "cir" ? "c" : K.t === "lin" && K.L.k ? "u" : "f"; if(t(A) !== t(B)) return false; if(A.t === "cir") return same1(A.a, B.a) && same1(A.b, B.b) && same1(A.r2, B.r2); if(t(A) === "u") return same1(A.L.k.v, B.L.k.v); return [-3.3, -2, -1.1, -.4, .3, .9, 1.7, 2.6, 4.1].every(x => { const a = valK(A, x), b = valK(B, x); return !isFinite(a) && !isFinite(b) || Math.abs(a - b) < 1e-5 * Math.max(1, Math.abs(a)); }); };
/* K the curve · slips [[curve, message]] · like an example of the form to type */
const CURVEQ = (o, K, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ K, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:(K.t === "pow" && K.n > 3 ? ["²", "³", "⁴"] : K.t === "pow" ? ["²", "³"] : ["²"]).concat(["(", ")", "−"]), like:K.t === "cir" ? "(x − 1)² + (y + 4)² = 9" : "y = (x − 1)(x + 4)" }, spec || {}, { slips:((spec || {}).slips || []).filter(z => z && z[0] && z[1] && !sameCv(z[0], K)) })));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readK(s.vals[0]); return r.err ? "" : `That reads ${prettyC(s.vals[0])}`; };
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", prettyC = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, MINUS).replace(/</g, "").replace(/\^\(?(\d+)\)?|([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, a, b) => `⟦${a || [...b].map(c => SUPS.indexOf(c)).join("")}⟧`).replace(/\(?(\d+)\s*\/\s*(\d+)\)?/g, (m, a, b) => FR(a, b)).replace(/\*/g, " × ").replace(/x/gi, X_).replace(/(^|[^a-z<="/])y/gi, (m, a) => a + Y_).replace(/\s*=\s*/g, " = ").replace(/([^\s(=−×])\s*([+−])\s*/g, "$1 $2 ").replace(/⟦(\d+)⟧/g, "<sup>$1</sup>"));
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `Any form is right, such as ${NW(s.like.replace(/\bx\b/g, "x"))}. Or type ^2 for ².`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^([2-6])(?!\d)/g, (m, d) => SUPS[d]).replace(/-/g, MINUS), n = f(v); if(n !== v){ const q = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(q, q); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
function markCurve(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readK(raw); if(r.err) return { invalid:r.err }; const A = s.K, B = r.K; if(sameCv(A, B)) return { ok:true, marks:[true] };
  const sl = s.slips.find(([K]) => K && sameCv(K, B)); let msg = sl ? sl[1] : "";
  if(!msg && kindK(A) !== kindK(B)) msg = `That is ${DF.KINDW[kindK(B)]}. This one is ${DF.KINDW[kindK(A)]}.`;
  if(!msg && A.t === "cir" && B.t === "cir"){ const c = same1(A.a, B.a) && same1(A.b, B.b); msg = c ? same1(B.r2, Math.sqrt(A.r2)) ? "The centre is right. The number on its own is the radius squared, not the radius." : "The centre is right. Look at the radius again." : same1(A.a, -B.a) && same1(A.b, -B.b) ? "The signs in the brackets are the other way round." : same1(A.r2, B.r2) ? "The radius is right. Look at the centre again." : ""; }
  if(!msg){ const P = (s.thru || []).find(p => !fitsK(B, p)); if(P) msg = `Yours doesn’t go through ${PTH(P)}.`; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}

/* ---------- a line and a curve: how many times, then where ---------- */
/* n how many · q2 what is asked next · fields, tpl as in NUMQ · why0 why it is that many · stopB how far the model goes once the first part is marked */
const MEETQ = (o, n, spec) => { const it = itemOf(o, stepOf(o.cat, "mt", Object.assign({ cat0:"mt-count", n, pick:null, cOk:null, stage:1, why:o.why, ask:"How many times do they meet?" }, spec, { vals:spec.fields.map(() => "") }))); it.stopB = o.stopB || null; it.calc = false; return it; };
function mtHTML(it, s){
  const two = s.stage === 2, W = s.opts0 || NTIC;
  let h = `<div class="mtC${two ? " set" : ""}" role="group" aria-label="${esc(plainT(s.ask))}"><span class="mtA">${s.ask}</span><span class="mtB">${W.map((w, i) => { const m = two ? i === s.n ? " right" : i === s.pick ? " wrong" : "" : ""; return `<button type="button" class="cfB${s.pick === i ? " on" : ""}${m}" data-mt="${i}" aria-pressed="${s.pick === i}"${two ? " disabled" : ""}>${w}</button>`; }).join("")}</span></div>`;
  if(two) h += `<div class="mtQ">${NB(s.q2)}</div>${answerHTML(it, Object.assign({}, s, { t:s.mc ? "mc" : "num" }))}`; return h;
}
function bindMt(it, s){ if(s.stage === 1) $("qCard").querySelectorAll("[data-mt]").forEach(b => b.addEventListener("click", () => { s.pick = +b.dataset.mt; $("qCard").querySelectorAll("[data-mt]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); })); }
function mtCount(it, s){ if(s.pick == null) return setPrompt("Choose how many times they meet first.", "warn"); s.cOk = s.pick === s.n; s.stage = 2; if(it.stopB){ it.stop = it.stopB; hintKey = ""; } paint(); if(it.stopB && it.mq && !gated(it)) modelNext(); focusAnswer(); }
const markMt = (it, s) => markStep(it, Object.assign({}, s, { t:s.mc ? "mc" : "num" }));
function mtSays(it, s, arrow){
  if(s.stage === 1) return false; const w0 = (s.opts0 || NTIC)[s.n];
  if(s.first === null){ setPrompt(`${s.cOk ? `<b>✓ ${w0} is right.</b>` : `<b>Not quite: it is ${lc(w0)}.</b>`} ${NB(s.why0())}`, s.cOk ? "good" : "bad"); return true; }
  if(s.skipped || !s.last) return false; if(s.first && s.cOk === false){ setPrompt(`<b>✓ That part is right.</b> The number of meetings wasn’t, so this question isn’t counted. ${NB(s.why())}`, "fixed"); return true; } return false;
}
/* =====================================================================
   SKETCH A PARABOLA (F2 to F5) — a parabola is two lines multiplied. It is
   0 where either line is 0, it turns halfway between them, and that is
   enough to sketch it. What each form shows, how many x-intercepts, and
   stories where the answer is one of those points.
   ===================================================================== */
const pbOf = (K, level, ok) => tryQ(() => PB(pick(RS.fits(K, LVA[level])).q), B => Math.abs(B.c - B.k) <= 17 && (ok || (() => true))(B), 900);
const facH = B => fpH(B.f), genPB = B => gpH(B.P), verPB = B => BBR(vpH(B.P));
const bothX = z => `${EQ0(`${X_} = ${ratH(z[0])}`)} and ${EQ0(`${X_} = ${ratH(z[1])}`)}`;
const picB = (B, more, o) => picF(winPB(B, o), [{ K:B.K, c:FCOL.f }].concat(more || []), "A parabola on a grid");

/* ---------- a story first: two amounts that change, multiplied ---------- */
function skFence(level){
  const l = LVA[level], S0 = pick(RS.PRODS.filter(s => s.lv.includes(l === "d" ? "c" : l) && (level !== "sweet" || s.id === "fence" || s.id === "wall"))), i = rnd(0, S0.v.length - 1), v = S0.v[i], f = S0.f(v), P = mulF(f), z = zerF(f).map(r => r.v), m = hxP(P).v, M0 = numP(P, m), A = x => f.f[0][0] * x + f.f[0][1], B = x => f.f[1][0] * x + f.f[1][1], q = { tab:1, kind:"story", id:S0.id, i, lvl:l }, d$ = S0.P.$, un = S0.P.u;
  if(level === "sweet"){ const w = pick([2, 3, 4, 5].filter(x => x !== m && B(x) > 0 && B(x) !== x)); return NUMQ(RSQ(q, { cat:"sk-story", key:"st" + S0.id, only2:["side", "graph", "zero", "half", "best"], after:true, view:S0.t, q:S0.id === "fence" ? `You have ${v} m of fence for a rectangular garden. You make it ${w} m wide. What is its area?` : `A wall is one side of a rectangular pen, and you have ${v} m of fence for the other three sides. It goes ${w} m out from the wall. What is its area?`, why:() => S0.id === "fence" ? `A width and the side next to it use half of the fence, ${v / 2} m. So the other side is ${NW(`${v / 2} − ${w} = ${B(w)}`)} m, and the area is ${NW(`${w} × ${B(w)} = ${w * B(w)}`)} m².` : `Two sides go out from the wall, so ${NW(`${v} − 2 × ${w} = ${B(w)}`)} m is left to go along it. The area is ${NW(`${w} × ${B(w)} = ${w * B(w)}`)} m².` }), [F(w * B(w), { unit:"m²", slips:slipL(w * B(w), S0.id === "fence" ? [[w * (v - w), `All ${v} m goes round four sides. A width and the side next to it use half of it.`], [w * (v - 2 * w), `That uses the fence for the two widths, and all of the rest for one side. There are two of those.`], [B(w), "That is the other side. Now multiply for the area."], [w * w, "That is a square. How long is the other side?"]] : [[w * (v - w), "Two sides go out from the wall, one at each end."], [w * (v / 2 - w), "That is for a fence on all four sides. The wall is one of these."], [B(w), "That is how long it is along the wall. Now multiply for the area."]]) })]); }
  const price = S0.id === "stall", ans = m, un1 = S0.x.one, Z = `${EQ0(vs(z[0]))} and ${EQ0(vs(z[1]))}`;
  return NUMQ(RSQ(q, { cat:"sk-story", key:"st" + S0.id, only2:["side", "graph", "zero", "half", "best"], after:true, view:S0.t, q:`${S0.slot(v).replace(/ (?:How|Which) [^.?]*\?$/, "")} Let ${X_} be the ${S0.x.n === "price rise" ? "price rise in dollars" : S0.x.le || (S0.x.n + (S0.x.u ? ` in ${S0.x.u === "m" ? "metres" : S0.x.u}` : ""))}. The ${S0.P.w || S0.P.n} is ${fpH(f, { bare:true })}. Which ${X_} makes it as big as it can be?`, why:() => `It is 0 at ${Z}, and the biggest is halfway between them: ${axE(m)}. ${S0.best(v, m, M0)}` }), [F(ans, { slips:slipL(ans, [[z[0], "That makes it 0. The biggest is halfway between the two zeros."], [z[1], "That makes it 0. The biggest is halfway between the two zeros."], [z[1] / 2, z[0] ? `It is halfway between the two zeros, and one of them is ${vs(z[0])}.` : ""], [M0, "That is how big it gets. Which x makes it that big?"], [-m, "Check the sign."]].filter(z => z[1])) })], `${X_} = @0@`);
}

/* ---------- two lines multiplied ---------- */
function skTwo(level){
  const f0 = tryQ(() => RS.makeProd(LVA[level === "sweet" ? "sweet" : "mild"]).f, f => true), f = FT(1, ...f0), z = zerF(f).map(r => r.v), B = PB(((p) => [p.a.v, p.b.v, p.c.v])(mulF(f))), x = pick([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].filter(x => !z.includes(x) && x !== 0 && Math.abs(numP(B.P, x)) <= 8 && Math.abs(numP(B.P, x)) > 1 && Math.abs(x - B.h) <= 4)), a = f0[0][0] * x + f0[0][1], b = f0[1][0] * x + f0[1][1], y = a * b, L = f0.map(([m, n]) => LN(m, n)), win = winPB(B);
  if(level === "mild" && Math.random() < .5){ const lo = Math.min(...z), hi = Math.max(...z); return FORMQ(RSQ({ tab:1, kind:"prod", f:f0, lvl:LVA[level] }, { cat:"sk-two", key:"twos", start:"lines", stop:"lines", only:["lines"], only2:["lines", "zero", "sign", "yint", "turn"], view:"Two lines, multiplied", q:`The curve ${fpH(f)} is two lines multiplied. Where is it below the ${xAx}?`, why:() => `Between ${vs(lo)} and ${vs(hi)}, one line is above the axis and the other is below it. A positive times a negative is negative, so the curve is below the axis there.` }), [rowKeep("It is below the axis", "m", [["m", `between ${vs(lo)} and ${vs(hi)}`], ["l", `to the left of ${vs(lo)}`, "Both lines are below the axis there. A negative times a negative is positive."], ["r", `to the right of ${vs(hi)}`, "Both lines are above the axis there."]]), rowKeep("Because there, the lines are", "o", [["o", "one above, one below"], ["b", "both below", "Then the product would be positive."], ["a", "both above", "Then the product would be positive."]])]); }
  return NUMQ(RSQ({ tab:1, kind:"prod", f:f0, lvl:LVA[level] }, { cat:"sk-two", key:"two", start:"lines", stop:"lines", only:["lines"], only2:["lines", "zero", "sign", "yint", "turn"], view:"Two lines, multiplied", q:`The curve ${fpH(f)} is two lines multiplied. How high is it at ${axE(x)}?`, why:() => `At ${axE(x)}, one line is at ${vs(a)} and the other is at ${vs(b)}. So the curve is at ${NW(`${nP(a)} × ${nP(b)} = ${vs(y)}`)}.` }), [F(y, { neg:true, slips:slipL(y, [[-y, "Check the sign: is it a positive times a negative?"], [a + b, "Multiply the two heights. Don’t add them."], [a, "That is one of the lines. Multiply it by the other one."], [b, "That is one of the lines. Multiply it by the other one."]]) })], `${Y_} = @0@`);
}

/* ---------- where does it cross the x-axis? ---------- */
function skZero(level){
  if(level === "spicy"){ const B = pbOf("sketch", "spicy", B => B.n === 2 && !B.zr && Math.abs(B.a) === 1 && Number.isInteger(B.h) && B.h !== 0), N = B.h * B.h - B.c / B.a; return NUMQ({ cat:"sk-zero", key:"zs", calc:false, q:`Where does ${genPB(B)} cross the ${xAx}? Give both answers exactly.`, why:() => `Put ${EQ0(`${Y_} = 0`)}. It doesn’t factorise, so complete the square: ${NW(`(${X_} ${B.h < 0 ? "+" : MINUS} ${vs(Math.abs(B.h))})<sup>2</sup> = ${vs(N)}`)}. So ${EQ0(`${X_} = ${vs(B.h)} ± ${RAD(vs(N))}`)}.` }, [F(B.h, { w:"co", neg:true, al:"The number before the plus or minus", slips:slipL(B.h, [[-B.h, `The bracket is ${NW(`${X_} ${B.h < 0 ? "+" : MINUS} ${vs(Math.abs(B.h))}`)}, so ${X_} is ${vs(B.h)} and a bit more, or a bit less.`], [2 * B.h, "Halve it: the axis is halfway."], [-2 * B.h, "Halve it, and check the sign."]]) }), F(N, { w:"co", al:"The number under the root", slips:slipL(N, [[4 * N, `With the formula, ${EQ0(RAD(vs(4 * N)))} is over 2 as well, and ${NW(`${RAD(vs(4 * N))} ÷ 2 = ${RAD(vs(N))}`)}.`], [B.h * B.h + B.c / B.a, "Check the sign of the constant as you move it across."], [Math.abs(B.c), "Add the square as well."]]) })], `${X_} = @0@ ± ${RTB("@1@")}`); }
  const med = level === "medium", br = med && Math.random() < .5; let B, eq, f;
  if(br){ const f0 = tryQ(() => RS.makeProd("d").f, f => zerF(FT(1, ...f)).some(r => r.d > 1)); f = FT(1, ...f0); B = PB(((p) => [p.a.v, p.b.v, p.c.v])(mulF(f))); eq = fpH(f); } else { B = pbOf(med ? "forms" : "sketch", level, B => B.n === 2 && B.zr && (level !== "sweet" || B.z.every(z => z > 0))); f = B.f; eq = level === "sweet" ? facH(B) : genPB(B); }
  const Z = zerF(f).slice().sort((a, b) => a.v - b.v), fr = Z.some(r => r.d > 1), sl = r => slipL(r.v, [[-r.v, "Check the sign: which number makes the bracket 0?"], [B.c, `That is where it crosses the ${yAx}.`]].concat(r.d > 1 ? [[r.n, `${NW(`${vs(r.d)}${X_} = ${vs(r.n)}`)}, so divide by ${vs(r.d)} as well.`], [-r.n, "Solve the bracket: which number makes it 0?"]] : [], [[B.h, "That is halfway between them."]]));
  return withS(NUMQ(RSQ(level === "sweet" ? { tab:1, kind:"prod", f:f.f, lvl:"a" } : { tab:4, kind:"sketch", p:B.q, fm:"gen", lvl:LVA[level] }, { cat:"sk-zero", key:"z" + level + br, calc:false, after:level !== "sweet", start:level === "sweet" ? "lines" : null, stop:level === "sweet" ? "lines" : null, only:level === "sweet" ? ["lines"] : null, only2:level === "sweet" ? ["lines", "zero", "sign", "yint", "turn"] : null, view:"The parabola", q:`Where does ${eq} cross the ${xAx}?`, why:() => `It is on the ${xAx} where ${EQ0(`${Y_} = 0`)}. ${level === "sweet" || br ? "" : `Factorised, it is ${facH(B)}. `}A product is 0 when one of its brackets is 0, so ${bothX(Z)}.` }), [F(Z[0].v, { w:"co", neg:true, frac:fr, al:"One x-intercept", slips:sl(Z[0]) }), F(Z[1].v, { w:"co", neg:true, frac:fr, al:"The other x-intercept", slips:sl(Z[1]) })], `${X_} = @0@ &nbsp;<span class="bw">and</span>&nbsp; ${X_} = @1@`), { unord:true });
}
/* ---------- at a glance ---------- */
function skGlance(level){
  const B = pbOf("form", level === "sweet" ? "sweet" : level === "mild" ? "mild" : "medium", B => B.c !== 0), neg = level !== "sweet" && Math.random() < .5, B2 = neg && B.up ? PB(B.q.map(v => -v)) : B;
  return FORMQ({ cat:"sk-glance", key:"glance", q:`Before any working, what can you see in ${genPB(B2)}?`, why:() => `The number with ${X2} is ${B2.up ? "positive" : "negative"}, so it opens ${opW(B2.up)}. At ${axE(0)}, only the constant is left, so it crosses the ${yAx} at ${EQ0(vs(B2.c))}.` }, [rowKeep("It opens", B2.up ? "u" : "d", [["u", "upwards", `The number with ${X2} is negative.`], ["d", "downwards", `The number with ${X2} is positive.`]]), rowNum(`It crosses the ${yAx} at`, B2.c, { neg:true, slips:slipL(B2.c, [[-B2.c, "Keep its sign."], [B2.b, `That is the number with ${X_}. Put ${axE(0)} into the equation.`], [B2.k, "That is the height of the vertex."]]) }, { pre:() => `${Y_} =` })]);
}

/* ---------- halfway: the axis of symmetry ---------- */
function skHalf(level){
  if(level === "sweet" || level === "mild" && Math.random() < .35){
    const S0 = pick(RS.TWINS), i = rnd(0, S0.v.length - 1), v = S0.v[i], h = v.h.v, d = v.d.v, k = v.k != null ? v.k : r6(-v.a * h * h), y = r6(v.a * d * d + k), x1 = r6(h - d), x2 = r6(h + d);
    return NUMQ(RSQ({ tab:2, kind:"twin", id:S0.id, i, lvl:LVA[level] }, { cat:"sk-axis", key:"tw" + S0.id, start:"two", stop:"two", only:["two"], only2:["two", "top", "fold", "far"], view:S0.t, q:S0.slot(x1, x2, y).replace(/ (?:When|Where) [^.?]*\?$/, "") + " " + S0.ask, why:() => `A parabola is the same on both sides of its ${S0.top} point. So it is halfway between ${vs(x1)} and ${vs(x2)}: ${NW(`(${vs(x1)} + ${vs(x2)}) ÷ 2 = ${vs(h)}`)} ${S0.x.u === "seconds" ? "seconds" : "m"}.` }), [F(h, { unit:S0.x.u === "seconds" ? "seconds" : "m", slips:slipL(h, [[x1 + x2, "Add them, then halve: it is halfway between."], [d, "That is half of the gap. Start from the first one."], [2 * d, "That is the gap between them. Where is the middle?"], [y, `That is a height. The question asks ${S0.x.u === "seconds" ? "when" : "how far"}.`]]) })]);
  }
  if(level === "spicy"){
    if(Math.random() < .5){ const B = pbOf("back", "spicy", B => B.b && B.a !== 1), b_ = LV("b"); return NUMQ(RSQ({ tab:2, kind:"back", p:B.q, lvl:"d" }, { cat:"sk-axis", key:"bk", calc:false, after:true, view:"Work backwards", q:`The axis of symmetry of ${EQ0(`${Y_} = ${gpH(PQ(B.a, 0, 0), { bare:true })} + ${b_}${X_} ${B.c < 0 ? MINUS : "+"} ${vs(Math.abs(B.c))}`)} is ${axE(B.hr)}. What is ${b_}?`, why:() => `The axis is at ${EQ0(`${X_} = ${FR(`${MINUS}${b_}`, `2${LV("a")}`)}`)}, and ${EQ0(`2${LV("a")} = ${vs(2 * B.a)}`)}. So ${EQ0(`${MINUS}${b_} = ${ratH(B.hr)} × ${nP(2 * B.a)} = ${vs(-B.b)}`)}, and ${EQ0(`${b_} = ${vs(B.b)}`)}.` }), [F(B.b, { neg:true, slips:slipL(B.b, [[-B.b, `There is a minus in ${EQ0(FR(`${MINUS}${b_}`, `2${LV("a")}`))}.`], [B.a * B.h, `Use ${EQ0(`2${LV("a")}`)}, not ${EQ0(LV("a"))}.`], [-B.a * B.h, `Use ${EQ0(`2${LV("a")}`)}, and check the sign.`]]) })], `${b_} = @0@`); }
    const h2 = pick([-3, -1, 1, 3, 5]), z1 = tryQ(() => rnd(-6, 6), z => z && Math.abs(z - h2 / 2) > 1 && Math.abs(h2 - z) <= 9 && h2 !== z), o = h2 - z1; return NUMQ({ cat:"sk-axis", key:"oth", calc:false, q:`A parabola crosses the ${xAx} at ${axE(z1)}. Its axis of symmetry is ${axE(rat(h2, 2))}. Where else does it cross the ${xAx}?`, why:() => `From ${vs(z1)} to the axis is ${NW(ratH(rat(Math.abs(h2 - 2 * z1), 2)))}. The other one is just as far on the other side: ${axE(o)}.` }, [F(o, { neg:true, slips:slipL(o, [[h2 / 2 - z1 + 0, "That is how far it is from the axis. Now go that far past it."], [(h2 / 2 + z1) / 2, "The axis is in the middle. The other intercept is on its far side."], [-z1, `It is the same on both sides of ${axE(rat(h2, 2))}, not of the ${yAx}.`]]) })], `${X_} = @0@`);
  }
  const B = pbOf("form", level, B => B.b), fr = B.hr.d > 1;
  return NUMQ(RSQ({ tab:2, kind:"form", p:B.q, lvl:LVA[level] }, { cat:"sk-axis", key:"ax", calc:false, start:"yi", stop:level === "mild" ? "match" : "yi", only:["yi", "match"], only2:["yi", "match", "axis", "rule"], view:"Two points at the same height", q:`What is the axis of symmetry of ${genPB(B)}?`, why:() => `${hW(B)}. Or from two matching points: it is ${vs(B.c)} high at ${axE(0)} and at ${axE(rat(2 * B.hr.n, B.hr.d))}, and halfway between those is ${ratH(B.hr)}.` }), [F(B.h, { neg:true, frac:fr, slips:slipL(B.h, [[-B.h, `Look at the sign: it is ${EQ0(FR(`${MINUS}${LV("b")}`, `2${LV("a")}`))}, and ${EQ0(`${LV("b")} = ${vs(B.b)}`)}.`], [2 * B.h, "That is the matching point. The axis is halfway to it."], [-B.b / B.a, `Divide by ${EQ0(`2${LV("a")}`)}, not by ${EQ0(LV("a"))}.`], [-B.b / 2, `Divide by ${EQ0(`2${LV("a")} = ${vs(2 * B.a)}`)}, not by 2.`], [-B.b * B.a / 2, `Divide by all of ${EQ0(`2${LV("a")}`)}.`]]) })], `${X_} = @0@`);
}

/* ---------- the vertex ---------- */
function skVert(level){
  const B = level === "sweet" ? pbOf("ways", "sweet") : pbOf("ways", level, B => B.k !== 0 && (level !== "spicy" || Number.isInteger(4 * B.k))), sw = level === "sweet", fr = B.hr.d > 1 || B.kr.d > 1;
  return withS(NUMQ(RSQ({ tab:3, kind:"ways", p:B.q, lvl:LVA[level] }, { cat:"sk-vert", key:"vt", calc:false, after:LVN[level] > 1, start:"x", stop:"x", only:["x"], only2:["x", "y", "sq", "zw", "mm"], view:"The vertex", stepT:sw ? { x:["How far across?", `It crosses the ${xAx} at ${bothX(B.zr)}.`] } : { x:["How far across?", `Use the intercepts, or ${EQ0(FR(`${MINUS}${LV("b")}`, `2${LV("a")}`))}.`] }, q:sw ? `${genPB(B)} crosses the ${xAx} at ${bothX(B.zr)}. What is its vertex?` : `What is the vertex of ${genPB(B)}?`, why:() => `${sw ? `The vertex is halfway between the intercepts: ${axE(B.hr)}.` : `${hW(B)}.`} Then put it into the equation: ${putW(B, B.h)}. So the vertex is ${PRR([B.hr, B.kr])}.` }), [F(B.h, cB4("The x-coordinate", { frac:fr, slips:slipL(B.h, [[-B.h, `Check the sign of ${EQ0(FR(`${MINUS}${LV("b")}`, `2${LV("a")}`))}.`], [2 * B.h, "Halve it: the axis is halfway."], [-B.b / B.a, `Divide by ${EQ0(`2${LV("a")}`)}.`]]) })), F(B.k, cB4("The y-coordinate", { frac:fr, slips:slipL(B.k, [[B.c, `That is the ${Y_}‑intercept. Put the ${X_} of the vertex into the equation.`], [r6(-B.a * B.h * B.h + B.b * B.h + B.c), `Square first: ${NW(`${nP(B.h)}<sup>2</sup>`)} is positive, whatever the sign of ${vs(B.h)}.`], [0, `0 is the height of the ${X_}‑intercepts.`]]) }))], "(@0@, @1@)"), {});
}

/* ---------- read the vertex form ---------- */
function skRead(level){
  const B = pbOf("read", level === "sweet" ? "sweet" : level, B => Math.abs(B.h) !== Math.abs(B.k)), V = (x, y) => EQ0(`(${ratH(toR(x))}, ${ratH(toR(y))})`);
  return FORMQ(RSQ({ tab:3, kind:"read", p:B.q, lvl:LVA[level] }, { cat:"sk-read", key:"rd", after:true, only2:["vx", "cnt", "yi", "draw"], view:"Read it", q:`Read ${verPB(B)} without changing it.`, why:() => `The bracket is 0 at ${axE(B.hr)}, and then only ${EQ0(vs(B.k))} is left. So the vertex is ${PRR([B.hr, B.kr])}. It opens ${opW(B.up)}. At ${axE(0)}, it is ${EQ0(vs(B.c))}.` }), [rowPick("Its vertex is", [[V(B.h, B.k)], [V(-B.h, B.k), `Which number makes the bracket 0? Put ${axE(-B.h)} in and see.`], [V(B.h, -B.k), "The number at the end keeps its sign."], [V(-B.h, -B.k), "The sign in the bracket is the other way round, but the number at the end keeps its sign."]]), rowKeep("It opens", B.up ? "u" : "d", [["u", "upwards", "Look at the sign in front of the bracket."], ["d", "downwards", "Look at the sign in front of the bracket."]]), rowNum(`It crosses the ${yAx} at`, B.c, { neg:true, frac:B.P.c.d > 1, slips:slipL(B.c, [[B.k, `That is the height of the vertex. Put ${axE(0)} into the equation.`], [B.h * B.h + B.k, `Multiply the square by ${vs(B.a)} before you add.`], [-B.h * B.h + B.k, "A square is never negative."]].filter(z => z[0] !== B.c)) }, { pre:() => `${Y_} =` })]);
}

/* ---------- which form shows it? ---------- */
const SHOWP = [["Where it crosses the y-axis, straight away", "g"], ["The a and the b of −b/2a", "g"], ["Where it crosses the x-axis, straight away", "f"], ["That it is two lines multiplied", "f"], ["The vertex, straight away", "v"], ["The highest or lowest value", "v"], ["The axis of symmetry, straight away", "v"]];
function skForm(level){
  const B = pbOf("forms", level === "sweet" ? "sweet" : "mild", B => B.zr && B.k), W0 = h => h.replace("The a and the b of", `The ${LV("a")} and the ${LV("b")} for`).replace("y-axis", yAx).replace("x-axis", xAx).replace("−b/2a", EQ0(FR(`${MINUS}${LV("b")}`, `2${LV("a")}`))), P = level === "sweet" ? SHOWP.filter(z => !/−b\/2a/.test(z[0])) : SHOWP, R = ["g", "f", "v"].map(k => pick(P.filter(z => z[1] === k))), more = pick(P.filter(z => !R.includes(z)));
  return SORTQ({ cat:"sk-forms", key:"forms", q:"These are three ways to write the same parabola. Which one shows each thing?", nudge:"Look at what is written in each equation.", why:() => `${genPB(B)} shows ${EQ0(vs(B.c))}, where it crosses the ${yAx}. ${facH(B)} shows the ${X_}‑intercepts, ${EQ0(ratH(B.zr[0]))} and ${EQ0(ratH(B.zr[1]))}. ${verPB(B)} shows the vertex, ${PRR([B.hr, B.kr])}.` }, R.concat([more]).map(z => [W0(z[0]), z[1]]), [["g", genPB(B)], ["f", facH(B)], ["v", verPB(B)]]);
}
function skCoats(level){
  const B = pbOf("forms", level, B => B.zr && B.k && B.h), a = B.a, h = B.h, k = B.k, bad = shuffle([[PB([a, 2 * a * h, a * h * h + k]), "v"], [PB([a, B.b, -B.c || 1]), "g"], [PB([a, a * (B.z[0] + B.z[1]), B.c]), "f"]].filter(z => z[0].k !== k || z[0].h !== h))[0], show = (Q, w) => w === "v" ? verPB(Q) : w === "f" ? facH(Q) : genPB(Q); if(bad[1] === "f" && !bad[0].f) return null; const right = ["g", "f", "v"].map(w => show(B, w)), extra = tryQ(() => { const j = B.f.f, s = rnd(0, 1); return `${fpH({ k:B.f.k, f:[j[1], j[0]] })}`; }, () => true), O = distinct(right.concat(extra)).filter(x => x !== show(bad[0], bad[1])).slice(0, 3);
  if(O.length < 3) return null;
  return MC({ cat:"sk-forms", key:"coats", q:"Three of these equations are the same parabola, written in different forms. Which one is another parabola?", opts:[show(bad[0], bad[1])].concat(O), whys:[null].concat(O.map(() => `That one multiplies out to ${genPB(B)}, and so do two of the others.`)), two:true, why:() => `Multiply each one out. ${show(bad[0], bad[1])}${bad[1] === "g" ? "" : ` is ${genPB(bad[0])}`}${bad[1] === "g" ? " has another constant" : ""}. The others are all ${genPB(B)}.` });
}

/* ---------- how many x-intercepts? ---------- */
function skCount(level){
  if(level === "sweet" || level === "mild"){
    const n = pick([0, 0, 1, 2, 2]), B = pbOf("count", level === "sweet" ? "sweet" : "mild", B => B.n === n && (level === "sweet" || B.up || Math.random() < .8)), key = (B.up ? "u" : "d") + (B.k > 0 ? "a" : B.k < 0 ? "b" : "o"), W = { ua:"It opens upwards from above the axis", ub:"It opens upwards from below the axis", da:"It opens downwards from above the axis", db:"It opens downwards from below the axis", uo:"Its vertex is on the axis", do:"Its vertex is on the axis" }, list = distinct([key].concat(shuffle(["ua", "ub", "da", "db", B.up ? "uo" : "do"].filter(z => z !== key)).slice(0, 3)).map(z => W[z]));
    return FORMQ(RSQ({ tab:4, kind:"count", p:B.q, fm:"ver", lvl:LVA[level] }, { cat:"sk-count", key:"cnt", after:true, only2:["open", "vk", "n", "same"], view:"How many?", q:`How many times does ${verPB(B)} meet the ${xAx}?`, why:() => `Its vertex is ${PRR([B.hr, B.kr])}, ${B.k > 0 ? "above" : B.k < 0 ? "below" : "on"} the axis, and it opens ${opW(B.up)}. So it ${B.n === 0 ? "never reaches the axis" : B.n === 1 ? "touches the axis once, at its vertex" : "crosses the axis twice"}.` }), [rowKeep("It meets the axis", String(n), [["0", "Never", "Which way does it go from its vertex?"], ["1", "Once", "That needs the vertex to be on the axis."], ["2", "Twice", "Which way does it go from its vertex?"]]), rowPick("Because", list.map((h, i) => [h, i ? `The vertex is ${plainT(PRR([B.hr, B.kr]))}, and the number in front is ${B.up ? "positive" : "negative"}.` : null]))]);
  }
  const n = pick([0, 0, 1, 2, 2]), B = pbOf("count", n === 1 ? "medium" : level, B => B.n === n && B.b && [B.a, B.b, B.c].every(Number.isInteger)), D = B.b * B.b - 4 * B.a * B.c;
  return FORMQ(RSQ({ tab:4, kind:"count", p:B.q, fm:"gen", lvl:LVA[level] }, { cat:"sk-count", key:"cntD", after:true, only2:["open", "vk", "n", "same"], view:"How many?", q:`How many times does ${genPB(B)} meet the ${xAx}? Use ${EQ0(`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")}`)}, or its vertex.`, why:() => `${discH([B.a, B.b, B.c])}. ${D > 0 ? "That is positive, so there are two square roots, and two places" : D === 0 ? "That is 0, so there is only one place, the vertex" : "No number has a negative square, so there is no such place"}. The vertex agrees: ${PRR([B.hr, B.kr])}, and it opens ${opW(B.up)}.` }), [rowNum(EQ0(`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")}`), D, { neg:true, slips:slipL(D, [[B.b * B.b + 4 * B.a * B.c, "Check the sign of 4ac."], [-B.b * B.b - 4 * B.a * B.c, `${NW(`${nP(B.b)}<sup>2</sup>`)} is positive.`], [B.b - 4 * B.a * B.c, "Square b first."], [2 * B.b - 4 * B.a * B.c, "Square b. Don’t double it."]]) }, { pre:() => "=" }), rowKeep("It meets the axis", String(n), [["0", "Never", "That needs a negative answer in the line above."], ["1", "Once", "That needs 0 in the line above."], ["2", "Twice", "That needs a positive answer in the line above."]])]);
}

/* ---------- sketch it ---------- */
const FMW = { fac:facH, gen:genPB, ver:verPB };
function sketchOf(level, fm, B, o){
  const cnt = LVN[level] > 1, near = B.n === 2 && !B.zr, half = LVN[level] > 1;
  return SKETCHQ(alone(RSQ({ tab:4, kind:"sketch", p:B.q, fm, lvl:LVA[level] }, Object.assign({ cat:"sk-sketch", key:"sk" + fm + B.n, after:true, view:"Sketch it", q:`Sketch ${FMW[fm](B)}. ${cnt ? "First say how many times it meets the axis, then place its points." : "Place its intercepts and its vertex."}${near ? ` Put the ${X_}‑intercepts to the nearest half.` : ""}`, why:() => `At ${axE(0)} it is ${EQ0(vs(B.c))}. ${rootsSay(B)}${near ? `, about ${vs(B.z[0], 1)} and ${vs(B.z[1], 1)}` : ""}. Its vertex is ${PRR([B.hr, B.kr])}.` }, o || {}))), B, { cnt, snap:half ? .5 : 1, near:near ? .26 : 0 });
}
function skSk(level){
  if(level === "sweet") return sketchOf(level, "fac", pbOf("sketch", "sweet"));
  if(level === "mild") return sketchOf(level, "fac", pbOf("sketch", "mild"));
  if(level === "medium") return sketchOf(level, "ver", pbOf("read", "medium", B => Number.isInteger(B.c) && Math.abs(B.a) === 2 || B.a === -1));
  return sketchOf(level, "ver", pbOf("sketch", "spicy", B => B.n === 0));
}
function skSk2(level){
  if(level === "sweet") return sketchOf(level, "gen", pbOf("sketch", "sweet", B => B.z[0] > 0));
  if(level === "mild") return sketchOf(level, "gen", pbOf("sketch", "mild", B => B.c < 0 || !B.up));
  if(level === "medium") return sketchOf(level, "gen", pbOf("sketch", "medium", B => B.n === 2 || B.n === 1));
  return sketchOf(level, "gen", pbOf("sketch", "spicy", B => B.n === 2 && !B.zr && Math.abs(B.a) <= 2 && B.z.every(z => Math.abs(z - Math.round(z * 2) / 2) <= .2)));
}

/* ---------- which graph is it? ---------- */
function skGraph(level){
  const B = pbOf("sketch", level === "sweet" ? "sweet" : "mild", B => B.zr && B.n === 2 && B.z[0] !== -B.z[1]), z = B.z, a = B.a, mk = (a, u, v) => PB([a, -a * (u + v), a * u * v]), win = [-8, 8, -9, 9], G0 = b => GOPT(miniF(win, [{ K:b.K, c:FCOL.f, sw:2.6 }], { H:132 }), `opens ${opW(b.up)}, crosses at ${b.z.map(v => vs(v)).join(" and ")}`), cand = [[mk(a, -z[1], -z[0]), `That one is 0 at ${vs(-z[1])} and ${vs(-z[0])}. Put one of them into the brackets.`], [mk(-a, z[0], z[1]), `It crosses in the right places, but it opens ${opW(!B.up)}. Try a number between them.`], [mk(-a, -z[1], -z[0]), "Check where it is 0, and which way it opens."]].filter(c => Math.abs(c[0].k) <= 9);
  if(cand.length < 3) return null;
  return MC({ cat:"sk-graph", key:"gr", q:`Which graph is ${facH(B)}?`, opts:[G0(B)].concat(cand.map(c => G0(c[0]))), whys:[null].concat(cand.map(c => c[1])), gph:true, why:() => `It is 0 when a bracket is 0: at ${bothX(B.zr)}. At ${axE(0)} it is ${EQ0(vs(B.c))}, and it opens ${opW(B.up)}.` });
}

/* ---------- an equation from its graph ---------- */
function skEq(level){
  if(level === "mild"){ const B = pbOf("sketch", "mild", B => B.n === 2 && B.zr && B.up), z = B.z; return CURVEQ({ cat:"sk-eq", key:"eq", pic:picB(B, [{ dots:[[z[0], 0], [z[1], 0], [0, B.c]], c:FCOL.g }]), q:`This parabola has no number in front: it starts ${EQ0(`${Y_} = ${X2}…`)} or ${EQ0("( )( )")}. What is its equation?`, why:() => `It is 0 at ${bothX(B.zr)}, so its brackets are ${facH(B)}. Check: at ${axE(0)} that is ${EQ0(vs(B.c))} ✓` }, B.K, { slips:[[PB([1, z[0] + z[1], z[0] * z[1]]).K, "The signs in the brackets are the other way round: each bracket has to be 0 at its intercept."], [PB([-1, z[0] + z[1], -z[0] * z[1]]).K, "It opens upwards."]], thru:[[z[0], 0], [z[1], 0], [0, B.c]] }); }
  if(level === "medium" || level === "sweet"){ const B = pbOf("sketch", "medium", B => B.n === 2 && B.zr && Math.abs(B.a) === 2 || B.a === -1 && B.n === 2 && B.zr), z = B.z; return CURVEQ({ cat:"sk-eq", key:"eqa", pic:picB(B, [{ dots:[[z[0], 0], [z[1], 0], [0, B.c]], names:["", "", vs(B.c)], c:FCOL.g }]), q:`What is the equation of this parabola? Use where it crosses the ${yAx} as well.`, why:() => `It is 0 at ${bothX(B.zr)}, so it is a number times ${fpH({ k:toR(1), f:B.f.f }, { bare:true })}. At ${axE(0)} that is ${NW(`${vs(r6(B.c / B.a))}`)}, but the graph is at ${vs(B.c)}. So the number is ${vs(B.a)}: ${facH(B)}.` }, B.K, { like:"y = 3(x − 1)(x + 4)", slips:[[PB([1, -(z[0] + z[1]), z[0] * z[1]]).K, `The ${X_}‑intercepts are right. At ${axE(0)}, yours is at ${vs(z[0] * z[1])}. Which number in front makes it ${vs(B.c)}?`], [PB([-B.a, B.a * (z[0] + z[1]), -B.a * z[0] * z[1]]).K, "It is upside down: check the sign of the number in front."], [PB([B.a, B.a * (z[0] + z[1]), B.a * z[0] * z[1]]).K, "The signs in the brackets are the other way round."]], thru:[[z[0], 0], [z[1], 0], [0, B.c]] }); }
  const B = tryQ(() => { const h = NZQ(-4, 4), k = NZQ(-6, 6), a = pick([2, -2, 3, -1, -3]); return PB([a, -2 * a * h, a * h * h + k]); }, B => Math.abs(B.k + B.a) <= 8 && Math.abs(B.h) !== Math.abs(B.k)), s = pick([-1, 1]), t = Math.abs(B.a) === 1 ? 2 : 1, Q0 = [B.h + s * t, B.k + B.a * t * t]; if(Math.abs(Q0[1]) > 9 || Q0[0] === 0) return null;
  return CURVEQ({ cat:"sk-eq", key:"eqv", q:`A parabola has its vertex at ${PT0(B.h, B.k)} and goes through ${PTH(Q0)}. What is its equation?`, why:() => `From its vertex it is ${EQ0(`${Y_} = ${LV("a")}${cvBr({ a:B.h, b:0 }, "x")} ${B.k < 0 ? MINUS : "+"} ${vs(Math.abs(B.k))}`)}. Put ${PTH(Q0)} in: ${NW(`${vs(Q0[1])} = ${t * t === 1 ? "" : `${t * t}`}${LV("a")} ${B.k < 0 ? MINUS : "+"} ${vs(Math.abs(B.k))}`)}, so ${EQ0(`${LV("a")} = ${vs(B.a)}`)}. It is ${verPB(B)}.`, pic2:() => picF(winF([[B.h, B.k], Q0, [B.h - 2, B.k], [B.h + 2, B.k]], { pad:2, min:[12, 11] }), [{ K:B.K, c:FCOL.f }, { dots:[[B.h, B.k], Q0], c:FCOL.g }], "The parabola") }, B.K, { like:"y = 3(x − 1)² + 4", slips:[[PB([1, -2 * B.h, B.h * B.h + B.k]).K, `The vertex is right. But at ${axE(Q0[0])}, yours is at ${vs(B.k + t * t)}, not ${vs(Q0[1])}. It needs a number in front.`], [PB([B.a, 2 * B.a * B.h, B.a * B.h * B.h + B.k]).K, "The sign in the bracket is the other way round."], [PB([-B.a, 2 * B.a * B.h, -B.a * B.h * B.h + B.k]).K, "It opens the other way."]], thru:[[B.h, B.k], Q0] });
}

/* ---------- use it ---------- */
function skUse(level){
  const l = LVA[level], S0 = pick(RS.USES.filter(u => u.lv.includes(l))), i = rnd(0, S0.v.length - 1), B = PB(S0.v[i]), y$ = !!S0.y.$, x$ = !!S0.x.$, m$ = v => `$${vs(v)}`, L0 = { x:S0.x.l, bare:true }, E0 = gpH(B.P, L0); if(!B.zr || !B.zr.every(r => Number.isInteger(r.v * 2)) || !Number.isInteger(B.h * 2) || !Number.isInteger(B.k * 4)) return null;
  const mq = { tab:5, kind:S0.id, i, lvl:l }, neg = B.z[0] < 0, ask = pick(level === "spicy" ? ["vx", "vx", "xi"] : ["xi", "vx"]), slot = RS.IV(S0.slot("\u0001", B.P), S0.x.l).replace("\u0001", E0), base = { cat:"sk-use", key:"us" + S0.id + ask, after:true, view:S0.t }, bz = `${NW(`${gpH(B.P, L0).replace(/^<span[^>]*>|<\/span>$/g, "")} = 0`)}`;
  const dp = S0.id === "dive", ak = dp ? -B.k : B.k;                     // how deep: under the water, so not a negative number
  if(ask === "vx") return withS(NUMQ(RSQ(mq, Object.assign({}, base, { q:`${slot} ${S0.q.vx.q}`, why:() => `The vertex is at ${NW(`${LV(S0.x.l)} = ${FR(vs(-B.b), vs(2 * B.a))} = ${ratH(B.hr)}`)}. Put that in: ${RS.subW(B.P, B.h)} ${NW(`= ${ratH(B.kr)}`)}. ${S0.q.vx.a(x$ ? m$(B.h) : vs(B.h), y$ ? m$(B.k) : vs(ak))}` })), [F(ak, { neg:true, frac:B.kr.d > 1, unit:y$ ? "" : S0.y.s, slips:slipL(ak, [dp ? [B.k, "That is its height, and it is below 0. How many metres under the water is that?"] : [null, ""], [B.h, `That is ${x$ ? "the price" : S0.x.u === "seconds" ? "when" : "how far across"}. Put it into the rule.`], [B.c, `That is at ${EQ0(`${LV(S0.x.l)} = 0`)}.`], [dp ? B.c - B.k : B.k - B.c, dp ? "That is how far it comes down. Some of that is above the water." : "That is how much it changes. Add it to where it starts."]]) })], y$ ? "$ @0@" : "@0@"), {});
  const zz = B.zr.map(r => r.v), one = neg; 
  return withS(NUMQ(RSQ(mq, Object.assign({}, base, { q:`${slot} ${S0.q.xi.q}`, why:() => `${S0.y.$ ? "Break even means a profit of $0" : "Then the height is 0"}: ${bz}. ${B.f ? `Factorised: ${NW(`${fpH(B.f, L0).replace(/^<span[^>]*>|<\/span>$/g, "")} = 0`)}. ` : ""}${one ? `So ${EQ0(`${LV(S0.x.l)} = ${vs(zz[1])}`)}. The other answer, ${vs(zz[0])}, ${S0.q.xi.no || "doesn’t fit the story"}.` : `So ${EQ0(`${LV(S0.x.l)} = ${vs(zz[0])}`)} or ${EQ0(vs(zz[1]))}.`}` })), one ? [F(zz[1], { unit:x$ ? "" : S0.x.u === "seconds" ? "seconds" : "m", slips:slipL(zz[1], [[zz[0], `That answer ${S0.q.xi.no || "doesn’t fit the story"}.`], [-zz[0], "Check the signs: which number makes each bracket 0?"], [B.h, `That is where it is at its ${S0.top}.`], [2 * B.h, "It doesn’t start at 0, so it isn’t the same at both ends."]]) })] : zz.map((v, j) => F(v, { w:"co", al:j ? "The bigger one" : "The smaller one", slips:slipL(v, [[-v, "Check the sign."], [B.h, `That is where it is at its ${S0.top}.`]]) })), one ? "@0@" : x$ ? `$ @0@ &nbsp;<span class="bw">and</span>&nbsp; $ @1@` : `@0@ &nbsp;<span class="bw">and</span>&nbsp; @1@ ${S0.x.u === "seconds" ? "seconds" : "m"}`), { unord:!one });
}

/* ---------- for which k does it only just touch? ---------- */
function skK(level){
  const h = NZQ(-5, 5), K = LV("k"), c = h * h, b = -2 * h; if(Math.abs(h) < 2) return null;
  return NUMQ({ cat:"sk-count", key:"kk", calc:false, q:`${EQ0(`${Y_} = ${gpH(PQ(1, b, 0), { bare:true })} + ${K}`)} only just touches the ${xAx}. What is ${K}?`, why:() => `It touches the axis when its vertex is on it. The vertex is at ${axE(h)}, and there ${NW(`${Y_} = ${vs(h * h)} ${MINUS} ${vs(2 * h * h)} + ${K} = ${K} ${MINUS} ${vs(c)}`)}. That is 0 when ${EQ0(`${K} = ${vs(c)}`)}: a perfect square, ${vpH(PQ(1, b, c))}.` }, [F(c, { slips:slipL(c, [[-c, `Then the vertex would be ${vs(2 * c)} below the axis.`], [b * b, "Halve the number with x first, then square it."], [Math.abs(h), "Square it."], [2 * c, "Halve the number with x, then square it."]]) })], `${K} = @0@`);
}

/* ---------- spot the mistake ---------- */
function skMis(level){
  const who = pick(PEOPLE), K = pick({ sweet:["sign", "yint", "vert"], mild:["sign", "axis", "sq", "read"], medium:["axis2", "sq", "read", "div"], spicy:["lost", "div", "axis2", "none"] }[level]);
  const mk = (q, lines, right, wr, why) => MC({ cat:"sk-mis", key:"mis" + K, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  if(K === "sign"){ const B = pbOf("sketch", level === "sweet" ? "sweet" : "mild", B => B.n === 2 && B.zr && B.z[0] !== -B.z[1] && B.z[0] * B.z[1] !== 0 && B.up), z = B.z; return mk(`${who} finds where the curve crosses the ${xAx}.`, [facH(B), `${X_} = ${vs(-z[1])} and ${X_} = ${vs(-z[0])}`], "The signs are the other way round", [["There should be only one answer", "Two different brackets can each be 0."], [`Those are the ${Y_}‑intercepts`, `The ${yAx} is where ${EQ0(`${X_} = 0`)}.`], ["Nothing", `Put ${axE(-z[0])} into the brackets. Is either of them 0?`]], () => `A bracket is 0 at the number that makes it 0. So the curve crosses at ${bothX(B.zr)}.`); }
  if(K === "yint"){ const B = pbOf("sketch", "sweet", B => B.z[0] > 0); return mk(`${who} finds where the curve crosses the ${yAx}.`, [facH(B), `${NW(`${vs(-B.z[0])} + ${nP(-B.z[1])} = ${vs(-B.z[0] - B.z[1])}`)}`], "The two brackets were added, not multiplied", [[`${X_} should be 0`, `It is: at ${axE(0)} the brackets are ${vs(-B.z[0])} and ${vs(-B.z[1])}.`], ["The answer should be 0", `That is on the ${xAx}.`], ["Nothing", `Multiply the curve out. What is its constant?`]], () => `At ${axE(0)} the brackets are ${vs(-B.z[0])} and ${vs(-B.z[1])}, and ${NW(`${nP(-B.z[0])} × ${nP(-B.z[1])} = ${vs(B.c)}`)}.`); }
  if(K === "vert"){ const B = pbOf("sketch", "sweet", B => B.z[1] - B.z[0] >= 4); return mk(`${who} finds the vertex.`, [facH(B), `${EQ0(`${X_} = ${vs(B.h)}`)}, halfway between ${vs(B.z[0])} and ${vs(B.z[1])}`, `Vertex: ${PT0(B.h, 0)}`], `The height at ${plainT(axE(B.h))} still has to be worked out`, [[`${vs(B.h)} isn’t halfway`, `${NW(`(${vs(B.z[0])} + ${vs(B.z[1])}) ÷ 2 = ${vs(B.h)}`)}.`], ["The two numbers are the wrong way round", `${X_} comes first.`], ["Nothing", `${PT0(B.h, 0)} is on the ${xAx}. Does the curve turn there?`]], () => `Put ${axE(B.h)} into the equation: ${NW(`(${vs(B.h - B.z[0])}) × (${vs(B.h - B.z[1])}) = ${vs(B.k)}`)}. The vertex is ${PT0(B.h, B.k)}.`); }
  if(K === "axis"){ const B = pbOf("form", "mild", B => B.h > 0); return mk(`${who} finds the axis of symmetry.`, [genPB(B), EQ0(`${X_} = ${FR(vs(B.b), "2")} = ${vs(B.b / 2)}`)], `It is ${plainT(`−b`)} on top, and ${LV("b")} is ${vs(B.b)}`, [["It should be divided by 4", `${EQ0(`2${LV("a")} = 2`)} here.`], ["It should be the constant on top", `The constant is where it crosses the ${yAx}.`], ["Nothing", `Is the curve the same height at ${axE(0)} and at ${axE(-2 * B.h)}?`]], () => `${hW(B)}. The minus sign matters: ${NW(`${MINUS}(${vs(B.b)}) = ${vs(-B.b)}`)}.`); }
  if(K === "axis2"){ const B = pbOf("form", "medium", B => Math.abs(B.a) === 2 && B.b); return mk(`${who} finds the axis of symmetry.`, [genPB(B), EQ0(`${X_} = ${FR(vs(-B.b), "2")} = ${ratH(rat(-B.b, 2))}`)], `It should be divided by ${vs(2 * B.a)}, not by 2`, [["The sign on top is wrong", `${NW(`${MINUS}${LV("b")} = ${vs(-B.b)}`)} is right.`], [`It should be divided by ${vs(B.a)}`, `It is ${EQ0(`2${LV("a")}`)}, not ${EQ0(LV("a"))}.`], ["Nothing", `Put ${axE(0)} and ${axE(-B.b)} into the equation. Are they the same height?`]], () => `${hW(B)}.`); }
  if(K === "sq"){ const B = pbOf("ways", level === "mild" ? "mild" : "medium", B => B.h < 0 && B.a > 0 && Number.isInteger(B.h) && B.b > 0), w = r6(-B.a * B.h * B.h + B.b * B.h + B.c), t = (n, s) => `${B.a === 1 ? "" : vs(B.a)}${B.a === 1 ? "" : " × "}`; return mk(`${who} finds the height of the vertex, at ${axE(B.h)}.`, [genPB(B), NW(`${Y_} = ${t()}${vs(B.h)}<sup>2</sup> + ${vs(B.b)} × (${vs(B.h)})${B.c ? ` ${B.c < 0 ? MINUS : "+"} ${vs(Math.abs(B.c))}` : ""}`), NW(`${Y_} = ${vs(-B.a * B.h * B.h)} ${MINUS} ${vs(-B.b * B.h)}${B.c ? ` ${B.c < 0 ? MINUS : "+"} ${vs(Math.abs(B.c))}` : ""} = ${vs(w)}`)], `${plainT(vs(B.h))} squared is positive`, [[`${vs(B.b)} × (${vs(B.h)}) should be positive`, "A positive times a negative is negative."], [`${axE(B.h)} isn’t the axis`, `${hW(B)}.`], ["Nothing", `What is ${NW(`(${vs(B.h)}) × (${vs(B.h)})`)}?`]], () => `Put it in brackets: ${NW(`(${vs(B.h)})<sup>2</sup> = ${vs(B.h * B.h)}`)}. So ${putW(B, B.h)}.`); }
  if(K === "read"){ const B = pbOf("read", level === "mild" ? "mild" : "medium", B => B.h && B.k && Math.abs(B.h) !== Math.abs(B.k)); return mk(`${who} reads the vertex.`, [verPB(B), `Vertex: ${PT0(-B.h, B.k)}`], `The bracket is 0 at ${plainT(axE(B.h))}`, [[`The ${vs(B.k)} should change its sign`, `When the bracket is 0, ${vs(B.k)} is what is left.`], ["The two numbers are the wrong way round", `The one in the bracket goes with ${X_}.`], ["Nothing", `Put ${axE(-B.h)} into the bracket. Is it 0?`]], () => `The square is smallest, 0, at ${axE(B.h)}, and then ${EQ0(`${Y_} = ${vs(B.k)}`)}. The vertex is ${PT0(B.h, B.k)}.`); }
  if(K === "div"){ const B = pbOf("forms", "medium", B => Math.abs(B.a) === 2 && B.zr && B.k), q = B.q.map(v => v / B.a); if(q.some(v => !Number.isInteger(v))) return null; const D = PB(q); return mk(`${who} wants the vertex, so everything is divided by ${vs(B.a)} first.`, [genPB(B), genPB(D), `Vertex: ${PRR([D.hr, D.kr])}`], "That is a different parabola: only an equation with 0 on one side can be divided like that", [["The axis of symmetry is wrong", `Both have their axis at ${axE(B.hr)}.`], [`The ${X_}‑intercepts have changed`, "Those stay the same. The heights are what change."], ["Nothing", `Put ${axE(0)} into both equations. Is ${Y_} the same?`]], () => `Dividing is fine for ${NW(`0 = …`)}, because ${NW(`0 ÷ ${nP(B.a)} = 0`)}. For the graph, ${Y_} would have to be divided too. The vertex is ${PRR([B.hr, B.kr])}.`); }
  if(K === "lost"){ const m = pick([2, 3, 4, 5]), h = NZQ(-4, 4), B = PB([1, -2 * h, h * h - m * m]); if(h * h === m * m) return null; return mk(`${who} finds where the curve crosses the ${xAx}.`, [verPB(B), NW(`${cvBr({ a:h, b:0 }, "x")} = ${vs(m * m)}`), NW(`${X_} ${h < 0 ? "+" : MINUS} ${vs(Math.abs(h))} = ${m}, so ${X_} = ${vs(h + m)}`)], `${plainT(vs(m * m))} has two square roots, ${m} and −${m}`, [[`${vs(m * m)} should be negative`, `Adding ${vs(m * m)} to both sides is right.`], [`${vs(Math.abs(h))} moved the wrong way`, `${NW(`${m} ${h < 0 ? MINUS : "+"} ${vs(Math.abs(h))} = ${vs(h + m)}`)} is right.`], ["Nothing", "Is that every answer? Its vertex is below the axis, and it opens upwards."]], () => `${NW(`${X_} ${h < 0 ? "+" : MINUS} ${vs(Math.abs(h))} = ±${m}`)}, so it crosses at ${EQ0(vs(h + m))} and at ${EQ0(vs(h - m))}.`); }
  const B = pbOf("sketch", "spicy", B => B.n === 0 && B.up); return mk(`${who} looks for the ${X_}‑intercepts.`, [verPB(B), NW(`${cvBr({ a:B.h, b:0 }, "x")} = ${vs(r6(-B.k / B.a))}`), NW(`So there must be a mistake: ${X_}‑intercepts always exist`)], "There is no mistake in the working: this curve never meets the axis", [["The sign should be positive", `Taking ${vs(B.k)} from both sides is right.`], ["The bracket should be multiplied out first", "That gives the same equation."], [`It crosses at ${plainT(axE(B.h))}`, `At ${axE(B.h)} it is ${vs(B.k)} high.`]], () => `No square is negative, so there is no such ${X_}. The vertex, ${PRR([B.hr, B.kr])}, is above the axis and the curve opens upwards.`);
}
/* =====================================================================
   CIRCLES AND OTHER CURVES (F9 to F15, F17 to F19) — an equation is a
   test, and its graph is every point that passes. Every point of a circle
   is the same distance from its centre. A power is drawn from −1, 0 and 1,
   and odd or even decides the left side. Then: which equation could it be?
   ===================================================================== */
const TWR = { tower:["A phone tower", "reaches"], light:["A lighthouse", "can be seen for"], quake:["An earthquake", "is felt for"] };
const cirP = o => picF(o.win || W8, [{ K:o.K, c:FCOL.f, fill:.06 }].concat(o.more || []), o.aria || "A circle on a grid", SQ8());
const TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13]], S2 = n => `<sup>2</sup>`;
const sumW = (p, a, b) => NW(`${a ? `(${nP(p[0])} − ${nP(a)})` : nP(p[0])}<sup>2</sup> + ${b ? `(${nP(p[1])} − ${nP(b)})` : nP(p[1])}<sup>2</sup>`), sqW = p => NW(`${nP(p[0])}<sup>2</sup> + ${nP(p[1])}<sup>2</sup>`);
const cenOf = (level, K, ok) => tryQ(() => pick(pool2(K, LVA[level])), z => z && !z.k && (ok || (() => true))(z), 900);

/* ---------- places that are the same distance away ---------- */
function ccFar(level){
  const [w, v] = pick(Object.values(TWR)), r = 5, off = [[3, 4], [4, 3]], K = CIR(0, 0, 25), d = p => Math.hypot(p[0], p[1]);
  if(level === "sweet") return PLOTQ({ cat:"cc-far", key:"far", q:`${w} at ${PT0(0, 0)} ${v} exactly ${r} km. Each square is 1 km. Click three places that are exactly ${r} km from it. They can’t be straight across from it, or straight up or down.`, why:() => `From the middle to ${PT0(3, 4)} is 3 km across and 4 km up, and ${NW("3<sup>2</sup> + 4<sup>2</sup> = 25 = 5<sup>2</sup>")}. Turned round and flipped, that gives eight places. With every other place 5 km away, they make a circle.` }, PLQ([-7, 7, -7, 7], { snap:[1, 1], sq:23 }), 3, P => { const b = P.find(p => !same1(d(p), r)), ax = P.find(p => !p[0] || !p[1]); if(b) return `${PTH(b)} is ${NW(`√(${vs(b[0] * b[0])} + ${vs(b[1] * b[1])})`.replace(/√\((.*)\)/, (m, a) => RAD(a)))} km away, which is ${sqWhole(b[0] * b[0] + b[1] * b[1]) ? `${sqWhole(b[0] * b[0] + b[1] * b[1])}` : `about ${vs(d(b), 1)}`} km.`; return ax ? `${PTH(ax)} is ${r} km away, but it is straight ${ax[0] ? "across" : "up or down"}. Go some of the way across, and some of the way up or down.` : true; }, [[3, 4], [-4, 3], [3, -4]], { lay:[{ dots:[[0, 0]], c:FCOL.g, r:6 }], after:g => curveSv(g, [-7, 7, -7, 7], { K, c:FCOL.ok, dash:"7 6", sw:2.4 }) });
  const R2 = level === "mild" ? 100 : pick([13, 10, 20, 17]), a = level === "mild" ? pick([[6, 8], [8, 6]]) : pick([[2, 3], [3, 2], [1, 3], [3, 1], [2, 4], [4, 2], [1, 4], [4, 1]].filter(z => z[0] * z[0] + z[1] * z[1] === R2)), sx = pick([1, -1]), sy = pick([1, -1]), A = [a[0] * sx, a[1] * sy], good = [[-A[0], A[1]], [A[1], A[0]], [-A[1], -A[0]]], near = level === "mild" ? [[7, 7], [5, 9], [9, 5], [7, 8]] : [[a[0] + 1, a[1]], [a[0], a[1] + 1], [a[0] + 1, a[1] - 1 || 1], [3, 3], [2, 2]].filter(p => p[0] * p[0] + p[1] * p[1] !== R2), B = (p => [p[0] * pick([1, -1]), p[1] * pick([1, -1])])(pick(near));
  return MC({ cat:"cc-far", key:"farm", q:`${w} is at ${PT0(0, 0)}, and ${PTH(A)} is on the very edge of where it ${v.replace("reaches", "reaches").replace("can be seen for", "can be seen").replace("is felt for", "is felt")}. Which of these places is not on that edge?`, opts:[PTH(B)].concat(good.map(p => PTH(p))), whys:[null].concat(good.map(p => `${sqW(p)} ${NW(`= ${R2}`)}, the same as for ${PTH(A)}.`)), two:true, why:() => `The square of the distance is ${sqW(A)} ${NW(`= ${R2}`)}. For ${PTH(B)} it is ${sqW(B)} ${NW(`= ${B[0] * B[0] + B[1] * B[1]}`)}, so that place is ${B[0] * B[0] + B[1] * B[1] > R2 ? "outside" : "inside"} the circle.` });
}

/* ---------- does it fit? ---------- */
function ccTest(level){
  const early1 = LVN[level] < 2, r2 = level === "sweet" ? 25 : level === "mild" ? pick([25, 100, 169]) : pick([20, 13, 40, 50]), P0 = tryQ(() => { const m = Math.ceil(Math.sqrt(r2)); return [rnd(-m, m), rnd(-m, m)]; }, p => p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1]) && Math.abs(p[0] * p[0] + p[1] * p[1] - r2) <= Math.max(8, r2 * .3) && (level !== "sweet" || p[0] > 0)), on = Math.random() < .34 ? gridOn(CIR(0, 0, r2), { x0:-14, x1:14, y0:-14, y1:14 }).filter(p => p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1]) && (level !== "sweet" || p[0] > 0)) : [], c = level === "spicy" || level === "medium" ? pick(pool2("rcen", "b")) : null;
  const a = c ? c.a : 0, b = c ? c.b : 0, R2 = c ? c.r2 : r2, P = c ? tryQ(() => [a + rnd(-5, 5), b + rnd(-5, 5)], p => p[0] !== a && p[1] !== b && Math.abs((p[0] - a) ** 2 + (p[1] - b) ** 2 - R2) <= 9 && p[0] && p[1]) : on.length ? pick(on) : P0; if(!P) return null; const K = CIR(a, b, R2), s = sumK(K, P), w = s > R2 ? "o" : s < R2 ? "i" : "n";
  return FORMQ(c ? { cat:"cc-test", key:"tst", q:`Is ${PTH(P)} on the circle ${eK(K)}?`, why:() => `${sumW(P, a, b)} ${NW(`= ${vs(s)}`)}. That is ${w === "n" ? "equal to" : w === "i" ? "less than" : "more than"} ${vs(R2)}, so the point is ${w === "n" ? "on" : w === "i" ? "inside" : "outside"} the circle.` } : DFQ({ tab:1, kind:"read", r2:R2, p:P, lvl:LVA[level] }, { cat:"cc-test", key:"tst", start:"r", stop:"r", only:["r"], only2:["r", "four", "ring", "in"], view:"Does it fit?", after:!early1, q:`Is ${PTH(P)} on the circle ${eK(K)}?`, why:() => `${sqW(P)} ${NW(`= ${vs(s)}`)}. That is ${w === "n" ? "equal to" : w === "i" ? "less than" : "more than"} ${vs(R2)}, so the point is ${w === "n" ? "on" : w === "i" ? "inside" : "outside"} the circle.` }), [rowNum("Put it into the left side", s, { slips:slipL(s, [[P[0] + P[1] - a - b, "Square them first, then add."], [(P[0] - a) * 2 + (P[1] - b) * 2, "Square them. Don’t double them."], [Math.abs((P[0] - a) ** 2 - (P[1] - b) ** 2), "A square is never negative, so add them."], c ? [P[0] ** 2 + P[1] ** 2, "Take the centre away first, then square."] : [null, ""], c ? [(P[0] + a) ** 2 + (P[1] + b) ** 2, "Check the signs in the brackets."] : [null, ""]]) }), rowKeep("So the point is", w, [["i", "inside", `Compare your number with ${vs(R2)}.`], ["n", "on it", `Compare your number with ${vs(R2)}.`], ["o", "outside", `Compare your number with ${vs(R2)}.`]])]);
}

/* ---------- centre and radius ---------- */
function ccRead(level){
  const z = level === "sweet" ? (Math.random() < .4 ? { a:0, b:0, r2:pick([4, 9, 16, 25, 36, 49, 64, 81]) } : cenOf("sweet", "rcen")) : level === "spicy" ? tryQ(() => pick(pool2("rcen", "d")), z => z.k && true || !Number.isInteger(z.a)) : cenOf(level, "rcen", z => z.a || z.b), { a, b, r2, k } = z, K = CIR(a, b, r2), ex = !sqWhole(r2), eq = k ? EQ0(`${k}${cvBr(K, "x")} + ${k}${cvBr(K, "y")} = ${vs(k * r2)}`) : eK(K), r = Math.sqrt(r2);
  return NUMQ(k ? { cat:"cc-read", key:"rdk", calc:false, q:`What are the centre and the radius of ${eq}?${ex ? " Give the radius exactly." : ""}`, why:() => `Divide both sides by ${k} first: ${eK(K)}. The brackets are 0 at ${PT0(a, b)}, so that is the centre. The radius squared is ${r2}, so the radius is ${rootH(r2)}.` } : DFQ(a || b ? { tab:2, kind:"rcen", a, b, r2, lvl:LVA[level] } : { tab:1, kind:"read", r2, p:DF.nearP(r2), lvl:"a" }, { cat:"cc-read", key:"rd" + (a || b ? 1 : 0), calc:false, after:true, only2:a || b ? ["c", "r", "four", "axis"] : ["r", "four", "ring"], view:"Read it", q:`What are the centre and the radius of ${eq}?${ex ? " Give the radius exactly." : ""}`, why:() => `${a || b ? `Each bracket is 0 at the centre: ${PT0(a, b)}.` : `Nothing is taken from ${X_} or ${Y_}, so the centre is the origin, ${PT0(0, 0)}.`} The number on its own is the radius squared: ${NW(`${LV("r")}<sup>2</sup> = ${vs(r2)}`)}, so ${EQ0(`${LV("r")} = ${rootH(r2)}`)}.` }), [F(a, cB4("x-coordinate of the centre", { slips:slipL(a, [[-a, `Which ${X_} makes its bracket 0?`], [b, `${X_} comes first.`]]) })), F(b, cB4("y-coordinate of the centre", { slips:slipL(b, [[-b, `Which ${Y_} makes its bracket 0?`], [a, `${X_} comes first.`]]) })), RT(r2, { al:"Radius", w:"co", sq:`${vs(r2)} is the radius squared. The radius is its square root.`, slips:slipL(r, [[r2, `${vs(r2)} is the radius squared. The radius is its square root.`], [r2 / 2, `Take the square root of ${vs(r2)}. Don’t halve it.`], k ? [Math.sqrt(k * r2), `Divide by ${k} first.`] : [null, ""], [2 * r, "That is the diameter."]]) })], "Centre (@0@, @1@), radius @2@");
}

/* ---------- write the equation ---------- */
function ccEq(level){
  if(level === "sweet"){ const z = cenOf("sweet", "cen"), { a, b, r2 } = z, r = Math.sqrt(r2), K = CIR(a, b, r2); return CURVEQ(DFQ({ tab:2, kind:"cen", a, b, r2, give:"cr", lvl:"a" }, { cat:"cc-eq", key:"eq", after:true, only2:["way", "eq", "chk"], view:"From the centre to any point", q:`A circle has its centre at ${PT0(a, b)} and a radius of ${vs(r)}. What is its equation?`, why:() => `From ${PT0(a, b)} to any point ${EQ0(`(${X_}, ${Y_})`)} is ${EQ0(`${X_} − ${a}`)} across and ${EQ0(`${Y_} − ${b}`)} up. The distance is ${vs(r)}, so ${eK(K)}.` }), K, { slips:[[CIR(-a, -b, r2), "The signs in the brackets are the other way round: the distance across is x − the centre’s x."], [CIR(a, b, r), "The centre is right. The number on its own is the radius squared."], [CIR(b, a, r2), `${X_} goes with the first number.`]] }); }
  if(level === "mild"){ const z = cenOf("mild", "cen", z => Math.abs(z.a) + Math.sqrt(z.r2) <= 8 && Math.abs(z.b) + Math.sqrt(z.r2) <= 8), { a, b, r2 } = z, r = Math.sqrt(r2), K = CIR(a, b, r2); return CURVEQ({ cat:"cc-eq", key:"eqp", pic:cirP({ K, more:[{ dots:[[a, b]], c:FCOL.in }, { dots:[[a + r <= 8 ? a + r : a - r, b]], c:FCOL.g }] }), q:"What is the equation of this circle?", why:() => `Its centre is ${PT0(a, b)}, and it is ${vs(r)} squares from there to its edge. So ${eK(K)}.` }, K, { slips:[[CIR(-a, -b, r2), "The signs in the brackets are the other way round."], [CIR(a, b, r), "The centre is right. The number on its own is the radius squared."], [CIR(a, b, 4 * r2), "That uses the diameter. The radius is from the centre to the edge."]] }); }
  const di = level === "spicy", z = tryQ(() => pick(pool2("cen", di ? "d" : "c")), z => di ? z.give === "di" : z.give === "cp"), { a, b, r2, P, Q } = z, K = CIR(a, b, r2);
  return CURVEQ(DFQ({ tab:2, kind:"cen", a, b, r2, give:z.give, P, Q, lvl:LVA[level] }, { cat:"cc-eq", key:"eq" + z.give, after:true, only2:di ? ["mid", "rad", "way", "eq", "chk"] : ["rad", "way", "eq", "chk"], view:"From the centre to any point", q:di ? `AB is a diameter of a circle: ${ABw(P, Q)}. What is the circle’s equation?` : `A circle has its centre at ${PT0(a, b)} and goes through ${PTH(P)}. What is its equation?`, why:() => `${di ? `The centre is the midpoint of AB: ${PT0(a, b)}. ` : ""}The radius squared is the distance squared from the centre to ${di ? "A" : PTH(P)}: ${NW(`${nP(P[0] - a)}<sup>2</sup> + ${nP(P[1] - b)}<sup>2</sup> = ${vs(r2)}`)}. So ${eK(K)}. There is no need to find the radius itself.` }), K, { thru:di ? [P, Q] : [P], slips:[[CIR(-a, -b, r2), "The signs in the brackets are the other way round."], [CIR(a, b, 4 * r2), di ? "That uses the whole diameter. The radius is half of it." : ""], [CIR(a, b, Math.sqrt(r2)), "The number on its own is the radius squared."], di ? [CIR(P[0] + Q[0], P[1] + Q[1], r2), "The midpoint is half of each sum."] : [CIR(P[0], P[1], r2), "That has its centre at the point it goes through."]].filter(z => z[1]) });
}
const ABw = (A, B) => `${PNH("A", A)} and ${PNH("B", B)}`;

/* ---------- draw it ---------- */
function ccDraw(level){
  const z = level === "sweet" ? cenOf("sweet", "rcen", z => z.a + Math.sqrt(z.r2) <= 8 && z.b + Math.sqrt(z.r2) <= 8) : cenOf("mild", "rcen", z => (z.a || z.b) && Math.abs(z.a) + Math.sqrt(z.r2) <= 8 && Math.abs(z.b) + Math.sqrt(z.r2) <= 8 && z.r2 > 1), { a, b, r2 } = z, K = CIR(a, b, r2), gen = LVN[level] > 1, r = Math.sqrt(r2);
  return CIRCQ(alone(DFQ({ tab:2, kind:gen ? "gen" : "rcen", a, b, r2, lvl:LVA[level] }, { cat:"cc-draw", key:"dr", after:true, only2:gen ? ["grp", "hx", "hy", "both", "cr"] : ["c", "r", "four"], view:"The circle", q:`Move the circle until it is ${gen ? genCH(K) : eK(K)}. Drag its centre, then its edge.`, why:() => `${gen ? `Complete both squares: ${eK(K)}. ` : ""}The centre is ${PT0(a, b)}, where both brackets are 0. The radius is ${NW(`${RAD(vs(r2))} = ${vs(r)}`)}.` })), K, {});
}

/* ---------- complete the square, twice ---------- */
function ccSq(level){
  const z = level === "mild" ? cenOf("sweet", "gen") : cenOf(level === "medium" ? "mild" : level, "gen", z => z.a && z.b && z.r2 > 0), { a, b, r2 } = z, K = CIR(a, b, r2), [D, E, G0] = genD(K), A = a * a, B = b * b, two = !!(a && b), part = (v, L, i) => v ? `(${L}<sup>2</sup> ${v > 0 ? MINUS : "+"} ${Math.abs(2 * v) === 1 ? "" : vs(Math.abs(2 * v))}${L} + @${i}@)` : `${L}<sup>2</sup>`, rhs = -G0;
  const F0 = [], add = (v, al, sl) => { F0.push(F(v, { w:"co", al, neg:v < 0, frac:!Number.isInteger(v), slips:slipL(v, sl) })); return F0.length - 1; }, sqS = v => [[Math.abs(2 * v), "Halve that number first, then square it."], [4 * v * v, "Halve it before you square it."], [Math.abs(v), "Now square it."], [-v * v, "A square is never negative."]];
  if(a) add(A, "What completes the square for x", sqS(a)); if(b) add(B, "What completes the square for y", sqS(b)); add(r2, "The right side now", [[rhs, "The same has to be added to both sides."], [A + B - rhs, `${nH(Math.abs(G0))} changes its sign when it moves across.`], two ? [rhs + A, "Both squares were completed, so add both numbers."] : [null, ""], [Math.sqrt(r2), "That is the radius. This is the radius squared."]]);
  return NUMQ(DFQ({ tab:2, kind:"gen", a, b, r2, lvl:LVA[level] }, { cat:"cc-sq", key:"sq" + two, calc:false, start:"grp", stop:"grp", only:["grp"], only2:["grp", "hx", "hy", "both", "cr", "chk"], after:LVN[level] > 1, view:"Complete the square", q:`${genCH(K)} is a circle. Put like with like, then complete ${two ? "both squares" : "the square"}: which numbers go in the boxes?`, why:() => `${[a ? `Half of ${vs(-2 * a)} is ${nH(-a)}, and its square is ${nH(A)}.` : "", b ? `Half of ${vs(-2 * b)} is ${nH(-b)}, and its square is ${nH(B)}.` : ""].filter(Boolean).join(" ")} Add the same to the right side: ${NW(`${nH(rhs)}${a ? ` + ${nH(A)}` : ""}${b ? ` + ${nH(B)}` : ""} = ${vs(r2)}`)}. So it is ${eK(K)}.` }), F0, `${part(a, X_, 0)} + ${part(b, Y_, a ? 1 : 0)}${two ? "|" : " "}= @${F0.length - 1}@`);
}

/* ---------- is it a circle at all? ---------- */
const CIRCLES = [[`${X2} + ${Y2} = 10`, "c", 0], [`${X2} + ${Y2} = 49`, "c", 0], [`(${X_} − 1)<sup>2</sup> + ${Y2} = 3`, "c", 0], [`${X2} = 36 − ${Y2}`, "c", 1], [`3${X2} + 3${Y2} = 12`, "c", 1], [`${X2} + ${Y2} = −9`, "n", 0], [`${X2} − ${Y2} = 16`, "n", 0], [`${X2} + ${Y_} = 25`, "n", 0], [`${X_} + ${Y_} = 25`, "n", 0], [`${X2} + 4${Y2} = 16`, "n", 1], [`${X2} + ${Y2} + 5 = 0`, "n", 1], [`${X2} + ${Y2} − 6${X_} = 0`, "c", 2], [`${X2} + ${Y2} + 2${X_} + 9 = 0`, "n", 2]];
function ccIs(level){
  const L = CIRCLES.filter(z => z[2] <= Math.min(2, LVN[level])), n = pick([2, 3]), R = shuffle(L.filter(z => z[1] === "c")).slice(0, n).concat(shuffle(L.filter(z => z[1] === "n")).slice(0, 5 - n));
  return SORTQ({ cat:"cc-is", key:"is", q:"Which of these are circles?", nudge:`A circle needs ${X2} and ${Y2} with the same number in front, added, and a radius squared that is more than 0.`, why:() => `${R.filter(z => z[1] === "n").map(z => `${EQ0(z[0])}: ${notCir(z[0])}`).join(" ")}` }, R.map(z => [EQ0(z[0]), z[1]]), [["c", "A circle"], ["n", "Not a circle"]]);
}
function notCir(h){ const t = plainT(h); return /= −9$|\+ 5 = 0|\+ 9 = 0/.test(t) ? "two squares can’t add to a negative number, so no point fits." : /x2 − y2/.test(t) ? "the squares are taken away, not added." : /4y2/.test(t) ? "the squares have different numbers in front." : /x \+ y/.test(t) ? "nothing is squared, so it is a line." : "only one of them is squared, so it is a parabola."; }

/* ---------- a power, by hand ---------- */
function pwDraw(level){
  const z = { sweet:[[1, 3], [1, 4], [1, 5]], mild:[[2, 3], [3, 3], [2, 4], [-1, 4], [-1, 3], [-2, 3]] }[level], p = z ? pick(z) : pick(DF.POWS[LVA[level]].filter(q => Number.isInteger(q[0]) && Math.abs(q[3]) <= 5)), K = POW(p[0], p[1], p[2] || 0, p[3] || 0), mid = !!(K.b || K.c); if(Math.abs(K.c) + Math.abs(K.k) > 8) return null;
  return POWQ(alone(DFQ(mid ? { tab:3, kind:"pow", k:K.k, n:K.n, b:K.b, c:K.c, lvl:LVA[level] } : { tab:3, kind:"hand", n:K.n, k:K.k, m:K.n % 2 ? 2 : 3, lvl:LVA[level] }, { cat:"pw-draw", key:"pw", after:true, only2:mid ? ["base", "m0", "m1", "m2", "draw", "xi", "desc"] : ["p", "odd", "half", "draw", "fam"], view:"By hand", q:mid ? `Draw ${eK(K)} from three points. Drag the middle point first, then the ones 1 to the left and 1 to the right of it. Which way does each end go?` : `Draw ${eK(K)} from three points: drag them to where it is at ${EQ0(`${X_} = ${MINUS}1`)} and ${EQ0("1")}. Which way does each end go?`, why:() => `${mid ? `The middle point is ${PT0(K.b, K.c)}. ` : ""}${powAt(K, K.b + 1)} at ${axE(K.b + 1)}, and ${powAt(K, K.b - 1)} at ${axE(K.b - 1)}. ${K.n} is ${K.n % 2 ? "odd, so the two ends go opposite ways" : "even, so both ends go the same way"}.` })), K, { mid });
}

/* ---------- odd or even? ---------- */
function pwSort(level){
  const mk = () => { const n = level === "sweet" ? rnd(2, 5) : rnd(2, 9), k = level === "sweet" ? 1 : pick([1, -1, 2, -2, 3, -3]); return [n, k]; }, end = (n, k) => (n % 2 ? (k > 0 ? "du" : "ud") : (k > 0 ? "uu" : "dd")), W = { uu:"up, up", du:"down, up", ud:"up, down", dd:"down, down" }, keys = level === "sweet" ? ["uu", "du"] : ["uu", "du", "ud", "dd"], R = [], seen = new Set(); let g = 0;
  while(R.length < 4 && g++ < 300){ const [n, k] = mk(), e = end(n, k), id = n + "," + k; if(seen.has(id) || (R.length < keys.length && R.some(z => z[1] === e))) continue; seen.add(id); R.push([eK(POW(k, n)), e]); }
  return SORTQ({ cat:"pw-ends", key:"ends", q:"Which way does each curve go, far to the left and then far to the right?", nudge:"Try a number like −10 for the left end and 10 for the right.", why:() => `An even power is positive on both sides, so both ends go the same way. An odd power is negative on the left. ${level === "sweet" ? "" : "A negative number in front turns the whole curve upside down."}` }, R, keys.map(k => [k, W[k]]));
}

/* ---------- which graph? (a power that has moved) ---------- */
function pwMove(level){
  const p = pick(DF.POWS[level === "sweet" ? "a" : level === "mild" ? "b" : level === "medium" ? "c" : "d"].filter(q => Math.abs(q[0]) >= 1 || level === "spicy")), [k, n, b, c] = p, K = POW(k, n, b, c), win = [-6, 6, -9, 9], G0 = Q0 => GOPT(miniF(win, [{ K:Q0, c:FCOL.f, sw:2.6 }], { H:132 }), `goes through (${vs(Q0.b)}, ${vs(Q0.c)}), ${Q0.n % 2 ? "opposite ends" : "both ends the same way"}`);
  const O = [b ? [POW(k, n, -b, c), `That one has its middle at ${axE(-b)}. Which ${X_} makes the bracket 0?`] : [POW(k, n, 0, -c), `At ${axE(0)} it has to be ${vs(c)}.`], [POW(-k, n, b, c), "That one is upside down. Try the point 1 to the right of its middle."], b ? [POW(k, n, 0, b), `The number is in the bracket with ${X_}, so it moves across, not up.`] : [POW(k, n, c > 0 ? -c : -c, 0), `The number is added at the end, so it moves up or down, not across.`], [POW(k, n % 2 ? n + 1 : n - 1 > 1 ? n - 1 : n + 1, b, c), `${n} is ${n % 2 ? "odd" : "even"}. Which way does the left side go?`]].filter(z => Math.abs(z[0].b) <= 4), D = O.slice(0, 3);
  return MC(DFQ({ tab:3, kind:"pow", k, n, b, c, lvl:LVA[level] }, { cat:"pw-move", key:"mv", gph:true, after:true, only2:["base", "m0", "m1", "m2", "draw", "xi", "desc"], view:"Say what happened", q:`Which graph is ${eK(K)}?`, opts:[G0(K)].concat(D.map(z => G0(z[0]))), whys:[null].concat(D.map(z => z[1])), why:() => `Start with ${eK(POW(1, n))}. ${cap(listAnd(DF.movesW(k, n, b, c)))}. Its middle is ${PT0(b, c)}, and 1 to the right of that it is ${powAt(K, b + 1).replace(/^<span class="nw">.*? = (?=[^=]*<\/span>$)/, '<span class="nw">at ')}.` }));
}

/* ---------- what sort of graph? ---------- */
const KNDS = [["line", "Line"], ["parabola", "Parabola"], ["circle", "Circle"], ["hyperbola", "Hyperbola"], ["exponential", "Exponential"], ["cubic", "Cubic"]];
const EQKS = { a:["y = 2x + 3", "y = 5 − x", "y = x² − 4", "y = 3x²", "x² + y² = 9", "x² + y² = 20", "y = 6/x", "y = 12/x", "y = 2^x", "y = 5^x", "y = x³", "y = x³ + 1"], b:["x + y = 5", "y = 4 − x²", "y = (x − 2)²", "x² + y² = 7", "y = −4/x", "y = 6/x + 1", "y = 3 × 2^x", "y = 2^-x", "y = 1 − x³", "y = 2x³", "y = −3x"], c:["y = 6/(x − 1)", "(x − 3)² + (y + 2)² = 16", "y = 2^x − 4", "y = (x + 1)³", "y = 3 − 2x²", "x − y = 4", "y = 2 − x³", "y = 3^-x"] };
function cvKind(level){
  const L = (level === "sweet" ? EQKS.a : level === "mild" ? EQKS.a.concat(EQKS.b) : EQKS.b.concat(EQKS.c)).map(e => [KQ(e), e]).map(([K, e]) => ({ K, kd:kindK(K) })), ks = shuffle(KNDS.map(z => z[0])).slice(0, 4), labs = KNDS.filter(z => ks.includes(z[0])), R = ks.map(k => pick(L.filter(z => z.kd === k))).filter(Boolean), extra = pick(L.filter(z => ks.includes(z.kd) && !R.includes(z)));
  return SORTQ({ cat:"cv-kind", key:"kind", q:"What sort of graph does each equation make?", nudge:`Where is the ${X_}? Is it squared, cubed, underneath, or up in the index?`, why:() => R.concat(extra).map(z => `${eK(z.K)}: ${KNDW[z.kd]}`).join(" ") }, R.concat(extra).map(z => [eK(z.K), z.kd]), labs);
}
const KNDW = { line:"nothing is squared, and it isn’t underneath or in the index.", parabola:"the highest power is 2, and only x is squared.", circle:"both are squared and added.", hyperbola:"the x is underneath.", exponential:"the x is in the index.", cubic:"the highest power is 3." };

/* ---------- which equation could it be? ---------- */
function cvWhich(level){
  const L0 = SETS[LVA[level]], j = rnd(0, L0.length - 1), E0 = L0[j].map(KQ), i = tryQ(() => rnd(0, 3) + 1, i => gridOn(E0[i - 1], winK([-8, 8, -8, 8])).length > 1) - 1, K = E0[i], P = shuffle(gridOn(K, winK([-7, 7, -7, 7]))), share = p => E0.filter((k, m) => m !== i && fitsK(k, p)).length, T0 = P.slice().sort((a, b) => share(a) - share(b))[0], notW = k => { const p = P.find(p => !fitsK(k, p)); return p ? `Test ${PTH(p)}, which is on the graph: it doesn’t fit ${eK(k)}.` : "Test another point."; };
  return MC(DFQ({ tab:4, kind:"find", s:LVA[level] + j, i, lvl:LVA[level] }, { cat:"cv-which", key:"wh" + j, pic:picF(W8, [{ K, c:FCOL.f }], "A graph on a grid", SQ8()), same:false, after:true, only2:["kind", "test", "ans", "ver"], view:"Test some points", q:"Which equation could this graph have?", opts:[eK(K)].concat(E0.filter((k, m) => m !== i).map(k => eK(k))), whys:[null].concat(E0.filter((k, m) => m !== i).map(notW)), two:true, why:() => `It is ${DF.KINDW[kindK(K)]}, and it goes through ${PTH(T0)}. That point fits ${eK(K)}${share(T0) ? "" : ", and none of the others"}.` }));
}

/* ---------- features, from the equation ---------- */
function cvFeat(level){
  const l = level === "sweet" ? "a" : LVA[level], K = tryQ(() => KQ(pick(FEAT[l])), K => { const f = featOf(K); return f.y0.every(v => Number.isInteger(v * 2)) && (f.y0.length === 1 || f.y0.length === 0 || K.t === "cir"); }), f = featOf(K), nx = f.x0.length, ny = f.y0.length, cir = K.t === "cir", rows = [rowKeep(`It crosses the ${yAx}`, String(ny), [["0", "never", `Put ${axE(0)} into the equation.`], ["1", "once", `Put ${axE(0)} into the equation.`], ["2", "twice", `Put ${axE(0)} into the equation. Can ${Y_} have two values?`]]), rowKeep(`It meets the ${xAx}`, String(nx), [["0", "never", `Put ${EQ0(`${Y_} = 0`)} into the equation.`], ["1", "once", `Put ${EQ0(`${Y_} = 0`)} into the equation.`], ["2", "twice", `Put ${EQ0(`${Y_} = 0`)} into the equation.`]])];
  const FAR = [["up", "keeps going up"], ["down", "keeps going down"], ["near", "gets close to a level line"], ["stop", "isn’t there: it has stopped"]], far = f.far === "same" ? (K.L.m.v > 0 ? "up" : "down") : f.far;
  return FORMQ({ cat:"cv-feat", key:"feat", q:`Without drawing it, what is ${eK(K)} like?`, why:() => `It is ${DF.KINDW[f.kd]}. ${ny === 0 ? `Nothing can be divided by 0, so it never crosses the ${yAx}.`.replace(/^Nothing/, K.t === "hyp" ? "Nothing" : "Nothing") : `At ${axE(0)}, ${ny === 1 ? EQ0(`${Y_} = ${ratH(toR(f.y0[0]))}`) : `${Y_} has two values`}.`} ${nx === 0 ? `${EQ0(`${Y_} = 0`)} has no answer.` : `${EQ0(`${Y_} = 0`)} has ${nx === 1 ? "one answer" : "two answers"}.`} ${far === "near" ? `For a very big ${X_}, it is almost ${EQ0(vs(K.c || 0))}.` : far === "stop" ? `No point is further across than ${EQ0(`${X_} = ${ratH2(K.a, K.r2)}`)}.` : `For a very big ${X_}, it goes ${far}.`}`, pic2:() => picF(W8, [{ K, c:FCOL.f }], "The graph", SQ8()) }, rows.concat([rowKeep(`Far to the right, it`, far, FAR.map(z => [z[0], z[1], `Try ${axE(100)}.`]))]));
}
const ratH2 = (a, r2) => sqWhole(r2) ? vs(a + sqWhole(r2)) : `${a ? `${vs(a)} + ` : ""}${rootH(r2)}`;

/* ---------- where does the equation come from? ---------- */
function ccWhy(level){
  if(level === "sweet" || level === "mild"){ const [a, b, r] = pick([[3, 4, 5], [6, 8, 10], [4, 3, 5]]); return MC({ cat:"cc-why", key:"why", q:`Every point ${EQ0(`(${X_}, ${Y_})`)} on ${eK(CIR(0, 0, r * r))} is ${r} from the origin. Which rule says so?`, opts:["Pythagoras’ theorem", "The midpoint formula", "The gradient formula", "The area of a circle"], whys:[null, "That finds halfway between two points.", "That says how steep a line is.", `That is ${EQ0(`π${LV("r")}<sup>2</sup>`)}. This is about how far each point is from the centre.`], two:true, why:() => `Go ${X_} across, then ${Y_} up: a right-angled triangle, and its longest side is the radius. So ${NW(`${X2} + ${Y2} = ${LV("r")}<sup>2</sup>`)}.` }); }
  const b = level === "spicy"; return MC({ cat:"cc-why", key:"why2", q:b ? `Why can’t ${EQ0(`${X2} + ${Y2} = 25`)} be written as just one equation that starts ${EQ0(`${Y_} = …`)}?` : `${EQ0(`(${X_} − 3)<sup>2</sup> + (${Y_} + 1)<sup>2</sup> = 16`)} is ${EQ0(`${X2} + ${Y2} = 16`)}, moved. Which way did it go?`, opts:b ? [`Most values of ${X_} have two values of ${Y_}`, `Most values of ${Y_} have two values of ${X_}`, "It is squared", "It doesn’t go on for ever"] : ["3 right and 1 down", "3 left and 1 up", "3 right and 1 up", "3 left and 1 down"], whys:b ? [null, `That is true of ${EQ0(`${Y_} = ${X2}`)} as well, and it starts with ${EQ0(`${Y_} =`)}.`, `${EQ0(`${Y_} = ${X2}`)} has a square in it too.`, "That doesn’t matter. How many heights does it have at one place across?"] : [null, `Which point is the new centre? Put ${PT0(-3, 1)} in.`, `Which ${Y_} makes the second bracket 0?`, `Which ${X_} makes the first bracket 0?`], two:true, why:() => b ? `At ${axE(3)}, ${Y_} can be 4 or −4. An upright line can cut the circle twice.` : `The brackets are 0 at ${PT0(3, -1)}, so the centre has gone from the origin to there: 3 right and 1 down.` });
}

/* ---------- spot the mistake ---------- */
function ccMis(level){
  const who = pick(PEOPLE), K0 = pick({ sweet:["cen", "rad", "odd"], mild:["cen", "rad", "odd", "add"], medium:["both", "add", "in"], spicy:["both", "neg", "in", "half"] }[level]);
  const mk = (q, lines, right, wr, why) => MC({ cat:"cc-mis", key:"mis" + K0, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  if(K0 === "cen"){ const z = cenOf(level === "sweet" ? "sweet" : "mild", "rcen", z => z.a && z.b), { a, b, r2 } = z, r = Math.sqrt(r2); return mk(`${who} reads a circle.`, [eK(CIR(a, b, r2)), `Centre ${PT0(-a, -b)}, radius ${vs(r)}`], "The signs of the centre are the other way round", [["The radius should be " + vs(r2), `${NW(`${RAD(vs(r2))} = ${vs(r)}`)}, so the radius is right.`], ["The two numbers of the centre are swapped", `${X_} comes first, and it does here.`], ["Nothing", `Put ${PT0(-a, -b)} into the brackets. Are they both 0?`]], () => `The centre makes both brackets 0: ${PT0(a, b)}.`); }
  if(K0 === "rad"){ const r2 = pick([16, 36, 64, 100]), r = Math.sqrt(r2); return mk(`${who} reads a circle.`, [eK(CIR(0, 0, r2)), `Centre ${PT0(0, 0)}, radius ${r2 / 2}`], `${r2} was halved. It should be square rooted`, [[`The radius is ${r2}`, "That is the radius squared."], [`The centre isn’t ${plainT(PT0(0, 0))}`, `Nothing is taken from ${X_} or ${Y_}, so it is.`], ["Nothing", `Is ${PT0(r2 / 2, 0)} on the circle? Put it in.`]], () => `${NW(`${LV("r")}<sup>2</sup> = ${r2}`)}, so ${NW(`${LV("r")} = ${RAD(r2)} = ${r}`)}.`); }
  if(K0 === "odd"){ const n = pick([3, 5]), x = pick([2, 3]); return mk(`${who} finds a point on ${eK(POW(1, n))}.`, [NW(`${X_} = ${MINUS}${x}: &nbsp;${Y_} = (${MINUS}${x})<sup>${n}</sup> = ${vs(Math.pow(x, n))}`)], `An odd power of a negative number is negative`, [[`${vs(Math.pow(x, n))} should be ${x * n}`, `${NW(`${x}<sup>${n}</sup>`)} is ${Array(n).fill(x).join(" × ")}.`], [`${X_} can’t be negative`, `${X_} can be any number.`], ["Nothing", `How many negative numbers are multiplied together in ${NW(`(${MINUS}${x})<sup>${n}</sup>`)}?`]], () => `${NW(`(${MINUS}${x})<sup>${n}</sup>`)} is ${n} negative numbers multiplied together, and ${n} is odd. So ${EQ0(`${Y_} = ${vs(-Math.pow(x, n))}`)}, below the axis.`); }
  if(K0 === "add"){ const [p, q, r] = pick([[3, 4, 5], [6, 8, 10], [4, 3, 5]]); return mk(`${who} wants to know if ${PT0(p, q)} is on a circle.`, [eK(CIR(0, 0, r * r)), NW(`${p} + ${q} = ${p + q}, and ${p + q} isn’t ${r * r}, so no`)], "The numbers weren’t squared", [[`It should be ${p} × ${q}`, "The equation adds."], [`${r * r} should be square rooted first`, `Then the left side would need a root as well: ${NW(`${RAD(`${p}<sup>2</sup> + ${q}<sup>2</sup>`)}`)}.`], ["Nothing", `What does the little 2 in ${X2} mean?`]], () => `${NW(`${p}<sup>2</sup> + ${q}<sup>2</sup> = ${p * p} + ${q * q} = ${r * r}`)}, so the point is on the circle.`); }
  if(K0 === "both"){ const z = cenOf("mild", "gen", z => z.a && z.b && z.r2 > 0), { a, b, r2 } = z, [D, E, G0] = genD(CIR(a, b, r2)), w = -G0; return mk(`${who} completes both squares.`, [genCH(CIR(a, b, r2)), EQ0(`${cvBr({ a, b }, "x")} + ${cvBr({ a, b }, "y")} = ${vs(w)}`)], `${a * a} and ${b * b} were added on the left, but not on the right`, [["The brackets have the wrong signs", `${NW(`${cvBr({ a, b }, "x")} = ${X2} ${a > 0 ? MINUS : "+"} ${vs(Math.abs(2 * a))}${X_} + ${a * a}`)}, so that one is right.`], [`${vs(Math.abs(G0))} moved across with the wrong sign`, `${NW(`${vs(G0)}`)} becomes ${vs(w)}. That is right.`], ["Nothing", "Multiply the second line out. Is it the same as the first?"]], () => `The same has to be added to both sides: ${NW(`${vs(w)} + ${a * a} + ${b * b} = ${vs(r2)}`)}. So it is ${eK(CIR(a, b, r2))}.`); }
  if(K0 === "in"){ const c = pick([2, 3, 4]), n = pick([3, 4]); return mk(`${who} describes how ${eK(POW(1, n))} moves to make ${eK(POW(1, n, -c, 0))}.`, [`“It has moved ${c} to the right.”`], `It has moved ${c} to the left`, [[`It has moved ${c} up`, "That would be a number added at the end."], [`It is ${c} times as steep`, "That would be a number in front."], ["Nothing", `Which ${X_} makes the bracket 0?`]], () => `The middle of the curve is where the bracket is 0. For ${eK(POW(1, n, -c, 0))} that is at ${axE(-c)}, ${c} to the left.`); }
  if(K0 === "neg"){ const a = NZQ(1, 4), b = -NZQ(1, 4), n = a * a + b * b, F0 = n + pick([2, 3, 5]); return mk(`${who} finds the radius.`, [EQ0(`${X2} + ${Y2} ${a > 0 ? MINUS : "+"} ${2 * a}${X_} + ${-2 * b}${Y_} + ${F0} = 0`), EQ0(`${cvBr({ a, b }, "x")} + ${cvBr({ a, b }, "y")} = ${vs(n - F0)}`), `Radius ${EQ0(rootH(F0 - n))}`], "No point fits: two squares can’t add to a negative number", [["The squares were completed wrongly", "Multiply the second line out. It is right."], [`The radius is ${vs(F0 - n)}`, "That is the size of the number on the right, but it is negative."], ["Nothing", `Can ${NW(`${cvBr({ a, b }, "x")} + ${cvBr({ a, b }, "y")}`)} ever be ${vs(n - F0)}?`]], () => `The right side is ${vs(n - F0)}, and a square is never negative. So there is no circle at all.`); }
  const D = pick([3, 5, 7]); return mk(`${who} completes a square.`, [NW(`${X2} ${MINUS} ${D}${X_} + ${D * D} = (${X_} ${MINUS} ${D})<sup>2</sup>`)], `${D} has to be halved before it is squared`, [["The bracket should have a plus", `The number with ${X_} is negative, so the bracket has a minus.`], [`${D * D} should be ${2 * D}`, `Square it. Don’t double it. But square what?`], ["Nothing", `Multiply out ${NW(`(${X_} ${MINUS} ${D})<sup>2</sup>`)}. How many ${X_}s are there?`]], () => `Half of ${D} is ${FR(D, 2)}, so it is ${NW(`${X2} ${MINUS} ${D}${X_} + ${FR(D * D, 4)} = ${"<span class=\"bb\">(</span>"}${X_} ${MINUS} ${FR(D, 2)}<span class="bb">)</span><sup>2</sup>`)}.`);
}
/* =====================================================================
   LINES MEET CURVES (F16) — never, once or twice? That is asked and marked
   first, at every level (Jeff, 25 Dec 2026). Then where: read from the
   graph, or found by putting the two equations together.
   ===================================================================== */
const K_ = C => KF(C), LINH = (m, c) => cvH(LIN(LN(m, c))), BARE = (K, o) => cvH(K, Object.assign({ bare:true }, o || {})).replace(/^<span[^>]*>|<\/span>$/g, "");
/* lines that can be worked with by hand: whole numbers, and halves at Spicy */
const mPool = (kind, level, ok) => tryQ(() => pick(pool5(kind, LVA[level])), z => { const d = level === "spicy" ? 2 : 1; return Number.isInteger(z.m * d) && Number.isInteger(z.c * d) && (!ok || ok(z)); }, 1500);
const kName = K => ({ par:"parabola", cir:"circle", hyp:"hyperbola" })[K.t];
/* everything about one of them */
function MTX(z){ const K = K_(z.C), L = LN(z.m, z.c), M = meetK(K, L), q = tidyQ(M.p), pts = M.pts.slice().sort((a, b) => a[0] - b[0]); return { z, K, L, M, n:M.n, q, D:q[1] * q[1] - 4 * q[0] * q[2], pts, lh:LINH(z.m, z.c), kh:eK(K), mq:{ tab:5, kind:"meet", C:z.C, m:z.m, c:z.c } }; }
const winMT = R => { const P = R.pts.concat([[0, 0]]), K = R.K; if(K.t === "cir"){ const r = Math.sqrt(K.r2); return winF(P.concat([[K.a - r, K.b - r], [K.a + r, K.b + r]]), { pad:1, min:[12, 12] }); } if(K.t === "hyp"){ const s = Math.sqrt(Math.abs(K.k)); return winF(P.concat([[s, s], [-s, -s], [0, R.z.c]]), { pad:2, min:[14, 13] }); } const v = vtP(K.p).map(t => t.v), a = K.p.a.v; return winF(P.concat([v, [v[0] + 2, v[1] + 4 * a], [v[0] - 2, v[1] + 4 * a], [0, R.z.c]]).filter(p => Math.abs(p[1]) <= 12), { pad:1, min:[12, 11] }); };
/* o.num false: a sketch, with nothing on the axes · dots: the points where they meet */
const picMT = (R, o) => { o = o || {}; const w = winMT(R), W = w[1] - w[0], H = w[3] - w[2]; return picF(w, [{ K:R.K, c:FCOL.f }].concat(o.line === false ? [] : [{ K:LIN(R.L), c:FCOL.g }], o.dots && R.n ? [{ dots:R.pts, names:R.pts.map(p => plainT(ptN(p)).replace(/\s/g, "\u00a0")), c:FCOL.ok }] : []), o.line === false ? `A ${kName(R.K)} on a grid` : `A ${kName(R.K)} and a line`, Object.assign({ sq:Math.min(26, 330 / W, 320 / H) }, o.num === false ? { xf:() => "", yf:() => "" } : {})); };
/* why it is that many, said from the sketch */
const whyN = R => R.n === 0 ? `Sketched, they miss each other.` : R.n === 1 ? `Sketched, the line only just touches it${R.K.t === "hyp" ? "" : ": it is a tangent"}.` : `Sketched, the line goes through it in two places.`;
const bothOn = R => R.pts.map(p => PTH(p)).join(" and ");
/* the equation they make together, step by step, in words */
function putH(R){
  const { K, L, q, z } = R, ln = BARE(LIN(L)), b0 = (z.m === 1 || z.m === -1) && !z.c ? ln : z.m === 0 ? nP(z.c) : `(${ln})`;
  const a = K.t === "cir" ? `${cvBr(K, "x")} + ${K.b ? `(${z.m === 0 ? vs(z.c) : ln} ${K.b < 0 ? "+" : MINUS} ${vs(Math.abs(K.b))})` : b0}<sup>2</sup> = ${vs(K.r2)}` : K.t === "hyp" ? `${ln} = ${FR(vs(K.k), X_)}` : `${BARE(K)} = ${ln}`; return [EQ0(a), q0H(q)];
}
const solveW = R => { const f = facP(PQ(...R.q)); return R.n === 0 ? `${discH(R.q)}, so nothing solves it` : f ? `${EQ0(`${fpH(f, { bare:true }).replace(/^<span[^>]*>|<\/span>$/g, "")} = 0`)}, so ${R.pts.map(p => axE(p[0])).join(" or ")}` : R.pts.map(p => axE(p[0])).join(" or "); };
const whyMT = R => { const [a, b] = putH(R); return R.n === 0 ? `Put them together: ${a}, which tidies to ${b}. ${solveW(R)}: they never meet.` : `Put them together: ${a}, which tidies to ${b}. ${cap(solveW(R).replace(/^<span class="nw eqn">/, '<span class="nw eqn">'))}. The line gives each height: ${bothOn(R)}.`; };
/* the boxes: the points, from left to right */
function ptsF(R){
  const S0 = R.pts, one = S0.length === 1, sw = !one, fl = (p, j) => { const o = one ? null : S0[1 - j]; return [F(p[0], cB4(one ? "x-coordinate" : `x-coordinate of the one on the ${j ? "right" : "left"}`, { slips:slipL(p[0], [[-p[0], "Check the sign: which number makes each bracket 0?"], o ? [o[0], "That is the other one. The one with the smaller x goes on the left."] : [null, ""], [p[1], `That is its height. ${X_} comes first.`]]) })), F(p[1], cB4(one ? "y-coordinate" : `y-coordinate of the one on the ${j ? "right" : "left"}`, { slips:slipL(p[1], [[-p[1], `Put ${axE(p[0])} into the line: ${R.lh}.`], [p[0], `That is how far across it is. ${X_} comes first.`]].concat(o ? [[o[1], `That goes with the other point. Put ${axE(p[0])} into the line.`]] : [])) }))]; };
  return { fields:S0.flatMap(fl), tpl:one ? "(@0@, @1@)" : `<span class="bw">On the left</span> (@0@, @1@)|<span class="bw">On the right</span> (@2@, @3@)` };
}
const q2W = R => R.n === 0 ? `Now see it in the algebra. Together they make ${q0H(R.q)}. What is ${EQ0(`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")}`)}?` : R.n === 1 ? "Now find the point where they touch." : "Now find both points.";
const discF = R => ({ fields:[F(R.D, { neg:true, al:"b squared minus 4ac", slips:slipL(R.D, [[R.q[1] * R.q[1] + 4 * R.q[0] * R.q[2], "Check the sign of 4ac."], [-R.q[1] * R.q[1] - 4 * R.q[0] * R.q[2], "A square is never negative."], [2 * R.q[1] - 4 * R.q[0] * R.q[2], "Square b. Don’t double it."]]) })], tpl:`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = @0@` });
const dfMT = (R, o) => DFQ(Object.assign({ lvl:LVA[o.level || "sweet"] }, R.mq), o);

/* ---------- read it from the graph ---------- */
function mtRead(level){
  const kind = level === "sweet" && Math.random() < .5 ? "radar" : "meet", z = mPool(kind, level === "sweet" ? "sweet" : "mild", z => z.n !== 0 || Math.random() < .15), R = MTX(z);
  return MEETQ({ cat:"mt-read", key:"rd" + kind + R.n, pic:picMT(R), pic2:() => picMT(R, { dots:true }), q:`Here are ${R.kh} and ${R.lh}.`, why:() => R.n === 0 ? `${discH(R.q)}. No number has a negative square, so they never meet.` : `Read them from the graph: ${bothOn(R)}. Then check that each point fits both equations. ${R.pts.map(p => `${PTH(p)}: ${fitBoth(R, p)}`).join(". ")}.` }, R.n, Object.assign({ why0:() => whyN(R).replace("Sketched, they", "They").replace("Sketched, the", "The"), q2:R.n === 0 ? q2W(R) : R.n === 1 ? "Now read the point from the graph." : "Now read both points from the graph." }, R.n === 0 ? discF(R) : ptsF(R)));
}
const fitBoth = (R, p) => `${R.K.t === "cir" ? NW(`${nP(p[0] - R.K.a)}<sup>2</sup> + ${nP(p[1] - R.K.b)}<sup>2</sup> = ${vs(sumK(R.K, p))}`) : `the ${kName(R.K)} is at ${vs(valK(R.K, p[0]))}`}, and the line is at ${vs(yOf(R.L, p[0]))} ✓`;

/* ---------- the algebra, a step at a time ---------- */
function mtSteps(level){
  const z = mPool("meet", level, z => z.n === 2 && z.C[0] === "par" && z.m && z.C[1] === 1), R = MTX(z), f = facP(PQ(...R.q)), [u, v] = R.pts.map(p => p[0]), br = (r, i) => `(${X_} ${r < 0 ? "+" : MINUS} @${i}@)`, F0 = [F(Math.abs(u), { w:"co", al:"The number in the first bracket" }), F(Math.abs(v), { w:"co", al:"The number in the second bracket" })];
  if(!u || !v || (u < 0) === (v < 0) && u !== v) return null; const P = ptsF(R), re = t => t.replace(/@(\d)@/g, (m, d) => `@${+d + 2}@`);
  return Object.assign(MEETQ(dfMT(R, { level, cat:"mt-solve", key:"stp", start:"sk", stop:"sk", stopB:"put", only:["sk", "sub", "put"], only2:["sk", "sub", "put", "tidy", "sol", "pts", "chk"], stepT:{ sk:["Sketch first", "How many times does the line go through the curve?"] }, view:"A line and a curve", q:`${cap(kName(R.K))} ${R.kh} and the line ${R.lh}.`, why:() => whyMT(R) }), 2, { why0:() => whyN(R), q2:`Now the algebra. They meet where ${putH(R)[0]}, and that tidies to ${putH(R)[1]}. Factorise it, then find both points.`, fields:F0.concat(P.fields), tpl:`${br(u, 0)}${br(v, 1)} = 0|${re(P.tpl)}` }));
}

/* ---------- how many, then solve ---------- */
function mtSolve(level, want){
  const kind = want === "cir0" ? "radar" : "meet", z = mPool(kind, level, z => (want === "cir0" || (want === "cir" ? z.C[0] === "cir" : want === "hyp" ? z.C[0] === "hyp" : z.C[0] === "par")) && (z.n || Math.random() < .5)); if(!z) return null; const R = MTX(z), early1 = LVN[level] < 2, mild = level === "mild", nm = kName(R.K);
  return MEETQ(dfMT(R, { level, cat:"mt-solve", key:"sv" + want + R.n, after:!early1, start:early1 ? "sk" : null, stop:"sk", stopB:early1 ? "put" : null, only:early1 ? ["sk", "sub", "put"] : null, only2:R.n ? ["sk", "sub", "put", "tidy", "sol", "pts", "chk"] : ["sk", "sub", "put", "tidy", "sol"], stepT:{ sk:["Sketch first", "How many times does the line go through the curve?"] }, view:"A line and a curve", picB:early1 ? null : () => picMT(R, { num:false }), pic2:early1 ? null : () => picMT(R, { dots:true }), q:`The ${nm} ${R.kh} and the line ${R.lh}.${early1 ? "" : " Sketch them first."}`, why:() => whyMT(R) }), R.n, Object.assign({ why0:() => whyN(R), q2:q2W(R) }, R.n === 0 ? discF(R) : ptsF(R)));
}

/* ---------- in a story ---------- */
function mtStory(level){
  const z = mPool("radar", level, z => z.n !== 1 || level === "spicy"), R = MTX(z), r = Math.sqrt(R.K.r2), [a, b] = pick([["A radar is at the origin and reaches", "A boat sails along"], ["A phone tower is at the origin and reaches", "A straight road runs along"], ["A lighthouse is at the origin. Its light can be seen for", "A ship sails along"]]), who = /boat/.test(b) ? "boat" : /ship/.test(b) ? "ship" : "road";
  return MEETQ(dfMT(R, { level, cat:"mt-story", key:"sto" + R.n, after:true, only2:R.n ? ["sk", "sub", "put", "tidy", "sol", "pts", "chk"] : ["sk", "sub", "put", "tidy", "sol"], view:"A line and a circle", picB:() => picMT(R, { num:level === "sweet" }), pic2:() => picMT(R, { dots:true }), q:`${a} ${vs(r)} km. ${b} ${R.lh}. The units are kilometres.`, why:() => `The edge is every place ${vs(r)} km away: ${R.kh}. ${whyMT(R)}` }), R.n, Object.assign({ ask:`How many times does the ${who} cross the edge?`, opts0:["Never", "It only touches it", "Twice"], why0:() => R.n === 0 ? "The line misses the circle." : R.n === 1 ? "The line only just touches the circle." : "It goes in, and it comes out again.", q2:R.n === 0 ? q2W(R) : R.n === 1 ? "Now find where it touches." : "Now find both places." }, R.n === 0 ? discF(R) : ptsF(R)));
}

/* ---------- which line? ---------- */
function mtLine(level){
  if(level === "sweet" || level === "mild"){ const r = pick([3, 4, 5, 6]), n = pick([0, 1, 2]), up = Math.random() < .5, L0 = v => EQ0(`${up ? X_ : Y_} = ${vs(v)}`), sg = pick([1, -1]), T = { 0:sg * (r + rnd(1, 3)), 1:sg * r, 2:sg * rnd(1, r - 1) }, o = [0, 1, 2].filter(i => i !== n).map(i => T[i]); o.push(n === 0 ? -T[1] : n === 1 ? -T[2] : -T[0]); return MC({ cat:"mt-line", key:"ln" + n, pic:picF(W8, [{ K:CIR(0, 0, r * r), c:FCOL.f }], "A circle", SQ8()), q:`Which line meets the circle ${eK(CIR(0, 0, r * r))} ${n === 0 ? "nowhere" : n === 1 ? "exactly once" : "twice"}?`, opts:[L0(T[n])].concat(o.map(L0)), whys:[null].concat(o.map(v => Math.abs(v) > r ? `That line is ${vs(Math.abs(v))} from the centre, further than the radius, so it misses the circle.` : Math.abs(v) === r ? `That line is ${vs(r)} from the centre, the same as the radius, so it touches the circle once.` : `That line is only ${vs(Math.abs(v))} from the centre, so it cuts the circle twice.`)), two:true, why:() => `The radius is ${r}. ${n === 0 ? `A line further than ${r} from the centre misses it.` : n === 1 ? `A line exactly ${r} from the centre only just touches it: a tangent.` : `A line closer than ${r} to the centre goes in and comes out.`}` }); }
  const n = pick([0, 1, 2]), a = pick([1, 1, -1]), m = pick([2, -2, 4, -4]), K = PAR(PQ(a, 0, pick([-3, -2, -1, 0, 1, 2, 3]))), c0 = K.p.c.v - m * m / (4 * a), C0 = { 1:c0, 0:c0 - a * pick([1, 2, 3]), 2:c0 + a * pick([1, 2, 3, 4]) }, L0 = c => LINH(m, c), o = [0, 1, 2].filter(i => i !== n).map(i => C0[i]); if(Object.values(C0).some(c => c === 0 && 0)) return null; o.push(n === 2 ? c0 - a * 4 : c0 + a * 5); const num = c => (m * m - 4 * a * (K.p.c.v - c));
  return MC({ cat:"mt-line", key:"lnp" + n, q:`Which line meets ${eK(K)} ${n === 0 ? "nowhere" : n === 1 ? "exactly once" : "twice"}?`, opts:[L0(C0[n])].concat(o.map(L0)), whys:[null].concat(o.map(c => `Together they make ${q0H(tidyQ(meetK(K, LN(m, c)).p))}. ${num(c) > 0 ? "That has two solutions" : num(c) === 0 ? "That has one solution" : "That has none"}.`)), two:true, pic2:() => picF([-7, 7, -9, 9], [{ K, c:FCOL.f }, { K:LIN(LN(m, C0[n])), c:FCOL.g }], "The parabola and the line", { sq:18 }), why:() => { const q = tidyQ(meetK(K, LN(m, C0[n])).p); return `These lines are all parallel, so slide one up or down. For ${L0(C0[n])}, together they make ${q0H(q)}, and ${discH(q)}: ${n === 0 ? "no solution" : n === 1 ? "one solution" : "two solutions"}.`; } });
}

/* ---------- is this where they meet? ---------- */
function mtCheck(level){
  const z = mPool("meet", level === "sweet" ? "sweet" : "mild", z => z.n === 2 && z.m), R = MTX(z), k = pick(["both", "line", "curve"]), P = k === "both" ? pick(R.pts) : tryQ(() => { const x = rnd(-5, 5), y = k === "line" ? yOf(R.L, x) : valK(R.K, x); return [x, y]; }, p => p && Number.isInteger(p[1]) && Math.abs(p[1]) <= 12 && !(fitsK(R.K, p) && same1(yOf(R.L, p[0]), p[1]))); if(!P) return null; const a = fitsK(R.K, P), b = same1(yOf(R.L, P[0]), P[1]);
  return FORMQ({ cat:"mt-check", key:"chk" + k, q:`Do ${R.kh} and ${R.lh} meet at ${PTH(P)}?`, why:() => `At ${axE(P[0])}, the ${kName(R.K)} is at ${EQ0(vs(valK(R.K, P[0])))} and the line is at ${EQ0(vs(yOf(R.L, P[0])))}. ${a && b ? "The point is on both, so they meet there." : `The point is only on the ${a ? kName(R.K) : "line"}, so they don’t meet there.`}`, pic2:() => picMT(R, { dots:false }) }, [rowYN(`Is it on the ${kName(R.K)}?`, a, `Put ${axE(P[0])} into ${R.kh}.`), rowYN("Is it on the line?", b, `Put ${axE(P[0])} into ${R.lh}.`), rowYN("So do they meet there?", a && b, "They meet only at a point that is on both.")]);
}

/* ---------- one of them is known ---------- */
function mtOther(level){
  const z = mPool("meet", level, z => z.n === 2 && z.m && (level === "spicy" || z.C[0] !== "cir")), R = MTX(z), i = rnd(0, 1), A = R.pts[i], B = R.pts[1 - i];
  return MEETQ({ cat:"mt-other", key:"oth", q:`The ${kName(R.K)} ${R.kh} and the line ${R.lh} meet at ${PTH(A)}. The line isn’t a tangent.`, pic2:() => picMT(R, { dots:true }), why:() => { const s = r6(-R.q[1] / R.q[0]); return `Together they make ${putH(R)[1]}. One solution is ${axE(A[0])}, so ${A[0] ? `${EQ0(`(${X_} ${A[0] < 0 ? "+" : MINUS} ${vs(Math.abs(A[0]))})`)} is one bracket` : `${EQ0(X_)} is one factor`}. The other gives ${axE(B[0])}, and the line is at ${vs(B[1])} there: ${PTH(B)}.`; } }, 2, { why0:() => "They meet once already, and the line goes on through, so it has to come out again.", q2:"Now find the other point.", fields:ptsF(R).fields.slice(2 * (1 - i), 2 * (1 - i) + 2).map((f, j) => Object.assign({}, f, { al:j ? "y-coordinate" : "x-coordinate", slips:(f.slips || []).filter(s => s.x !== A[j]).concat([{ x:A[j], msg:"That is the point you were given." }]) })), tpl:"(@0@, @1@)" });
}

/* ---------- where it only just touches ---------- */
function mtTouch(level){
  const C_0 = LV("c"), m = pick([2, 4, -2, 6, -4]), a = pick([1, 1, -1]), k = pick([0, 0, 1, 2, 3, -1]), K = PAR(PQ(a, 0, k)), c = r6(k - m * m / (4 * a)), x = r6(m / (2 * a)), y = r6(a * x * x + k); if(c === 0) return null;
  return NUMQ({ cat:"mt-touch", key:"tc", calc:false, q:`The line ${EQ0(`${Y_} = ${vs(m)}${X_} + ${C_0}`)} only just touches ${eK(K)}. What is ${C_0}?`, pic2:() => picF(winF([[x, y], [0, k], [0, c], [2 * x, a * 4 * x * x + k]].filter(p => Math.abs(p[1]) < 14), { pad:1, min:[12, 12] }), [{ K, c:FCOL.f }, { K:LIN(LN(m, c)), c:FCOL.g }, { dots:[[x, y]], names:[plainT(ptN([x, y]))], c:FCOL.ok }], "The line touches the parabola"), why:() => { const s = a < 0 ? -1 : 1; return `Together they make ${EQ0(`${X2} ${m * s > 0 ? MINUS : "+"} ${vs(Math.abs(m))}${X_} ${s > 0 ? `+ (${vs(k)} − ${C_0})` : `+ (${C_0} ${k < 0 ? "+" : MINUS} ${vs(Math.abs(k))})`} = 0`)}. It touches once when that is a perfect square: ${NW(`(${vs(m)} ÷ 2)<sup>2</sup> = ${vs(m * m / 4)}`)}. So ${s > 0 ? NW(`${vs(k)} − ${C_0} = ${vs(m * m / 4)}`) : NW(`${C_0} ${k < 0 ? "+" : MINUS} ${vs(Math.abs(k))} = ${vs(m * m / 4)}`)}, and ${EQ0(`${C_0} = ${vs(c)}`)}. They touch at ${PT0(x, y)}.`; } }, [F(c, { neg:true, slips:slipL(c, [[-c, "Check the sign as you move terms across."], [m * m / 4, `That is what the constant has to be. Now find ${C_0}.`], [-m * m / 4, k ? "Don’t forget the constant of the parabola." : ""], [r6(k + m * m / (4 * a)), "Check the sign as you move terms across."], [k - m * m, "Halve the number with x before you square it."]].filter(z => z[1])) })], `${C_0} = @0@`);
}

/* ---------- which equation do they make? ---------- */
function mtPut(level){
  const kind = level === "sweet" ? "par" : level === "mild" ? pick(["par", "cir0"]) : pick(["cir0", "hyp", "cir"]), z = mPool(kind === "cir0" ? "radar" : "meet", level, z => z.m && (kind === "cir0" || z.C[0] === kind)); if(!z) return null; const R = MTX(z), good = putH(R)[1], K = R.K, { m, c } = z, v = [];
  if(K.t === "cir"){ const a = K.a, d = c - K.b, w1 = [1 + m * m, -2 * a, a * a + d * d - K.r2], w2 = [1 + m, 2 * d * m - 2 * a, a * a + d * d - K.r2], w3 = [1 + m * m, 2 * m * d - 2 * a, a * a + d * d + K.r2]; v.push([w1, `Square the whole bracket: ${NW(`(${BARE(LIN(R.L))})<sup>2</sup>`)} has a middle term.`], [w2, `${NW(`(${m === 1 ? "" : m === -1 ? MINUS : vs(m)}${X_})<sup>2</sup>`)} is ${NW(`${m * m === 1 ? "" : m * m}${X2}`)}.`], [w3, `${vs(K.r2)} changes its sign when it moves to the other side.`]); }
  else if(K.t === "hyp") v.push([[m, -c, -K.k], "Check the sign of the constant of the line."], [[m, c, K.k], `${vs(K.k)} changes its sign when it moves to the other side.`], [[m, c - K.k, 0], `Multiply both sides by ${X_}, every term.`]);
  else { const q = [K.p.a.v, K.p.b.v, K.p.c.v]; v.push([[q[0], q[1] + m, q[2] + c], "Take the line from both sides. Don’t add it."], [[q[0], q[1] - m, q[2] + c], "Take away the constant of the line as well."], [[q[0], q[1] + m, q[2] - c], `Take away the ${X_} term of the line as well.`]); }
  { const g = R.q; v.push([[g[0], g[1], -g[2]], "Check the sign of the constant."], [[g[0], -g[1], g[2]], `Check the sign of the ${X_} term.`]); }
  const tq = a => tidyQ(PQ(...a)), W = [[good, null]]; v.filter(z => z[0][0]).forEach(z => { const h = q0H(tq(z[0])); if(W.length < 4 && !W.some(w => w[0] === h)) W.push([h, z[1]]); }); if(W.length < 4) return null;
  return MEETQ2(R, level, W);
}
/* the count first here too, then a choice */
function MEETQ2(R, level, z){
  const nm = kName(R.K), opts = shuffle(z.map(([h, w], i) => ({ h, ok:!i, why:w }))), it = MEETQ({ cat:"mt-put", key:"put" + R.K.t, q:`The ${nm} ${R.kh} and the line ${R.lh}.`, picB:() => picMT(R, { num:false }), pic2:() => picMT(R, { dots:true }), pic:level === "sweet" ? picMT(R) : "", why:() => { const p = putH(R); return `Put the line into the ${nm}: ${p[0]}. That tidies to ${p[1]}.${R.n ? ` ${cap(solveW(R))}.` : ` ${solveW(R)}.`}`; } }, R.n, { why0:() => whyN(R).replace(/^Sketched, (.)/, (m, a) => level === "sweet" ? a.toUpperCase() : m), q2:`Now put them together. Which equation do you get?`, fields:[], tpl:"" }); it.steps[0].opts = opts; it.steps[0].mc = true; it.mcTwo = true; return it;
}

/* ---------- spot the mistake ---------- */
function mtMis(level){
  const who = pick(PEOPLE), K0 = pick({ sweet:["lost", "noy"], mild:["lost", "noy", "swap"], medium:["mid", "noy", "div"], spicy:["mid", "div", "both"] }[level]);
  const mk = (q, lines, right, wr, why) => MC({ cat:"mt-mis", key:"mis" + K0, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  if(K0 === "lost"){ const a = pick([2, 3, 4]), d = pick([-3, -2, -1, 1, 2, 3]), c = a * a + d; return mk(`${who} finds where ${eK(PAR(PQ(1, 0, d)))} meets ${EQ0(`${Y_} = ${vs(c)}`)}.`, [NW(`${X2} ${d < 0 ? MINUS : "+"} ${Math.abs(d)} = ${vs(c)}`), NW(`${X2} = ${a * a}`), `${NW(`${X_} = ${a}`)}, so they meet at ${PT0(a, c)}`], `${a * a} has two square roots, so there are two points`, [[`${X2} should be ${vs(c + d)}`, `${NW(`${vs(c)} ${d < 0 ? "+" : MINUS} ${Math.abs(d)} = ${a * a}`)}, so that line is right.`], [`The height should be ${a * a}`, `The line is level, at ${vs(c)}.`], ["Nothing", "Sketch them. How many times does the level line cut the parabola?"]], () => `${NW(`${X_} = ${a}`)} or ${NW(`${X_} = ${MINUS}${a}`)}. A sketch first would have shown two points: ${PT0(-a, c)} and ${PT0(a, c)}.`); }
  const z = mPool("meet", level === "sweet" ? "sweet" : "mild", z => z.n === 2 && z.m && z.C[0] === "par"), R = MTX(z), p = R.pts;
  if(K0 === "noy") return mk(`${who} finds where ${R.kh} meets ${R.lh}.`, [putH(R)[1], `${EQ0(`${X_} = ${vs(p[0][0])}`)} or ${EQ0(`${X_} = ${vs(p[1][0])}`)}`, `They meet at ${PT0(p[0][0], p[1][0])}`], `Those are two values of ${plainT(X_)}. Each point needs its own height`, [["The equation is wrong", "Take the line from the parabola. It tidies to that."], ["There should be only one solution", "A sketch shows two."], ["Nothing", `Is ${PT0(p[0][0], p[1][0])} on the line?`]], () => `Put each ${X_} into the line: ${bothOn(R)}.`);
  if(K0 === "swap") return mk(`${who} finds where ${R.kh} meets ${R.lh}.`, [putH(R)[1], (f => f ? EQ0(`${fpH(f, { bare:true }).replace(/^<span[^>]*>|<\/span>$/g, "")} = 0`) : "")(facP(PQ(...R.q))), `${EQ0(`${X_} = ${vs(-p[1][0])}`)} or ${EQ0(`${X_} = ${vs(-p[0][0])}`)}`], "The signs are the other way round", [["It is factorised wrongly", "Multiply it out. It is right."], [`${plainT(X_)} should be found from the line`, "The heights come from the line, after this."], ["Nothing", `Put ${axE(-p[1][0])} into the brackets. Is either of them 0?`]], () => `A bracket is 0 at the number that makes it 0: ${EQ0(`${X_} = ${vs(p[0][0])}`)} or ${EQ0(vs(p[1][0]))}. They meet at ${bothOn(R)}.`);
  if(K0 === "mid"){ const zc = mPool("radar", "mild", z => z.n === 2 && z.c && Math.abs(z.m) === 1), Q0 = MTX(zc), { m, c } = zc; return mk(`${who} puts ${Q0.lh} into ${Q0.kh}.`, [putH(Q0)[0], EQ0(`${X2} + ${X2} + ${c * c} = ${vs(Q0.K.r2)}`)], `${plainT(BARE(LIN(Q0.L)))}, squared, has a middle term as well`, [[`${c * c} should be ${Math.abs(2 * c)}`, `${NW(`${nP(c)}<sup>2</sup> = ${c * c}`)}.`], ["The second x² should be negative", `${NW(`(${m < 0 ? MINUS : ""}${X_})<sup>2</sup> = ${X2}`)}.`], ["Nothing", `Try ${axE(1)}: is ${NW(`(${vs(m + c)})<sup>2</sup>`)} the same as ${NW(`1 + ${c * c}`)}?`]], () => `${NW(`(${BARE(LIN(Q0.L))})<sup>2</sup> = ${X2} ${m * c < 0 ? MINUS : "+"} ${vs(Math.abs(2 * c))}${X_} + ${c * c}`)}. So it tidies to ${putH(Q0)[1]}, and they meet at ${bothOn(Q0)}.`); }
  if(K0 === "div"){ const m = pick([2, 3, 4, -2, -3]), y = m * m; return mk(`${who} finds where ${EQ0(`${Y_} = ${X2}`)} meets ${LINH(m, 0)}.`, [NW(`${X2} = ${vs(m)}${X_}`), `Divide both sides by ${X_}: ${NW(`${X_} = ${vs(m)}`)}`, `They meet at ${PT0(m, y)}`], `Dividing by ${plainT(X_)} loses the solution ${plainT(X_)} = 0`, [[`${X_} should be ${vs(-m)}`, `${NW(`${nP(m)}<sup>2</sup> = ${y}`)} and ${NW(`${vs(m)} × ${nP(m)} = ${y}`)}, so ${vs(m)} is right.`], ["The height should come from the parabola", "It is the same height on both."], ["Nothing", `Do they meet at ${PT0(0, 0)} as well?`]], () => `Take everything to one side and factorise: ${NW(`${X_}(${X_} ${m < 0 ? "+" : MINUS} ${Math.abs(m)}) = 0`)}. So ${axE(0)} or ${axE(m)}: they meet at ${PT0(0, 0)} and ${PT0(m, y)}.`); }
  const zc = tryQ(() => pick(pool5("radar", "b")), z => z.n === 2 && z.c && z.C[3] === 25), Q0 = MTX(zc), A = Q0.pts[0], y2 = -A[1]; return mk(`${who} has found ${axE(A[0])}, and puts it into the circle for the height.`, [`${Q0.kh} and ${Q0.lh}`, NW(`${nP(A[0])}<sup>2</sup> + ${Y2} = 25, so ${Y_} = ${vs(Math.abs(A[1]))} or ${Y_} = ${vs(-Math.abs(A[1]))}`), `They meet at ${PT0(A[0], Math.abs(A[1]))} and at ${PT0(A[0], -Math.abs(A[1]))}`], "The height has to come from the line, which has only one", [[`${Y2} should be ${25 + A[0] * A[0]}`, `${NW(`25 − ${A[0] * A[0]} = ${A[1] * A[1]}`)}.`], ["A circle has only one height there", "It has two. That is the trouble."], ["Nothing", `Are both of those points on ${Q0.lh}?`]], () => `Put ${axE(A[0])} into the line: ${EQ0(`${Y_} = ${vs(A[1])}`)}. The other one, ${PT0(A[0], y2)}, is on the circle but not on the line.`);
}
/* =====================================================================
   EXPONENTIALS AND HYPERBOLAS (F6 to F8) — each has an asymptote: a line it
   gets closer and closer to and never reaches. Find that line first. An exponential
   then needs two points: where x is 0, and one step further. A hyperbola
   needs one point, 1 to the right of where its two lines cross.
   The board is Does It Fit?'s "What will it look like?".
   ===================================================================== */
const ehS = K => K.t === "exp" ? `y = ${K.k === 1 ? "" : K.k === -1 ? "−" : `${K.k} × `}${K.a}^${K.back ? "-" : ""}x${K.c ? ` ${K.c < 0 ? "−" : "+"} ${Math.abs(K.c)}` : ""}` : `y = ${K.k}/${K.b ? `(x ${K.b > 0 ? "−" : "+"} ${Math.abs(K.b)})` : "x"}${K.c ? ` ${K.c < 0 ? "−" : "+"} ${Math.abs(K.c)}` : ""}`;
const EHM = (K, level, o) => DFQ({ tab:4, kind:"feat", e:ehS(K).replace(/−/g, "-"), lvl:LVA[level] }, Object.assign({ only2:["yi", "xi", "far", "draw"], view:"What will it look like?" }, o));
const ehAll = K => [K.t === "hyp" && K.b != null ? { L:UP(K.b), c:FCOL.in, sw:2.2, dash:"7 6" } : null, { L:LN(0, K.c), c:FCOL.in, sw:2.2, dash:"7 6" }].filter(Boolean);
const ehP = (K, o) => picF((o || {}).win || W8, ehAll(K).concat([{ K, c:FCOL.f }], (o || {}).more || []), (o || {}).aria || "A graph on a grid, with its asymptotes shown dashed", SQ8());
const ehW = K => K.t === "exp" ? "exponential" : "hyperbola", powE = (a, x) => NW(`${a}<sup>${vs(x)}</sup>`), plusC = c => c ? ` ${c < 0 ? MINUS : "+"} ${vs(Math.abs(c))}` : "";
const kT = K => K.k === 1 ? "" : K.k === -1 ? MINUS : `${vs(K.k)} × `, lvlE = K => EQ0(`${Y_} = ${vs(K.c)}`), upE = K => EQ0(`${X_} = ${vs(K.b)}`);
/* exponentials whose first points are whole numbers on an 8 by 8 grid */
const EXPS = (() => { const L = []; [2, 3, 4].forEach(a => [1, 2, 3, 4, -1, -2, -3].forEach(k => [0, 1, 2, 3, 4, 5, -1, -2, -3, -4, -5, -6].forEach(c => [false, true].forEach(back => { const p = k + c, q = k * a + c; if(Math.abs(p) <= 7 && Math.abs(q) <= 8) L.push(EXP(a, k, c, back)); })))); return L; })();
const exOK = { sweet:K => K.k > 0 && K.k < 4 && K.c > 0 && !K.back && (K.a < 4 || K.k === 1), mild:K => K.c && !K.back && (K.k < 0 || K.c < 0), medium:K => K.c && (K.back || K.k < 0) && Math.abs(K.k) < 4, spicy:K => K.c && Math.abs(K.k) > 1 && (K.back || K.k < 0 || K.c < 0) };
/* the numbers in an equation that a question asks about are all different, so that a slip shows */
const exPick = (level, ok) => pick(EXPS.filter(K => exOK[level](K) && K.k !== K.c && K.k + K.c !== 0 && K.k * K.a + K.c !== K.c && (ok || (() => true))(K)));
const HYPS = { sweet:[[4, 0, 2], [6, 0, 1], [2, 0, 3], [3, 0, 4], [6, 0, 2], [5, 0, 1], [3, 0, 1], [4, 0, 1], [2, 0, 5]], mild:[[4, 2, 0], [6, 1, 0], [3, 4, 0], [2, 3, 0], [6, 2, 0], [4, 1, 0], [4, -2, 0], [6, -3, 0], [2, -1, 0], [3, -2, 0], [5, 3, 0]], medium:[[-4, 2, 0], [-6, 3, 0], [6, -2, 0], [-3, 1, 0], [-2, -1, 0], [4, -4, 0], [6, 0, -2], [-4, 0, 2], [-6, 0, 3], [3, 0, -1], [-2, 0, 1], [4, 0, -4]], spicy:[[-6, -2, 0], [-4, -1, 0], [-8, 2, 0], [-3, -3, 0], [-6, 3, 0], [6, 0, -3], [8, 0, -4], [-4, 0, -2], [-6, 0, -1], [-5, 0, 2], [7, 0, -1], [-8, -4, 0]] };
const hyPick = (level, ok) => HYP(...pick(HYPS[level].filter(z => (ok || (() => true))(HYP(...z)))));
const hyAt = (K, x) => NW(`${Y_} = ${K.k < 0 ? MINUS : ""}${FR(vs(Math.abs(K.k)), vs(x - K.b))}${plusC(K.c)} = ${nH(valK(K, x))}`);
/* what a big x leaves behind */
const farE = K => K.t === "exp" ? `Far to the ${K.back ? "right" : "left"}, ${NW(`${K.a}<sup>${K.back ? MINUS : ""}${X_}</sup>`)} is very close to 0, so only the ${vs(K.c)} is left` : `For a very big ${X_}, the fraction is very close to 0, so ${K.c ? `only the ${vs(K.c)} is left` : `${Y_} is very close to 0`}`;
const at0E = K => `At ${axE(0)}, ${NW(`${K.a}<sup>0</sup> = 1`)}, so ${NW(`${Y_} = ${vs(K.k)}${plusC(K.c)}${K.c ? ` = ${vs(K.k + K.c)}` : ""}`)}`;

/* ---------- its values ---------- */
function exVals(level){
  const back = level !== "sweet" && Math.random() < .5, a = pick(back ? [2, 3] : [2, 3]), k = back ? pick(a === 2 ? [4, 8, 12] : [9, 18]) : pick([2, 3, 4, 5]), K = EXP(a, k, 0, back), X = level === "sweet" ? [0, 1, 2, 3] : back ? [-1, 0, 1, 2] : [-1, 0, 1, 2];
  const row = x => { const v = valK(K, x), z = back ? -x : x; return rowNum(EQ0(`${X_} = ${vs(x)}`), v, { w:"co", frac:!Number.isInteger(v), slips:slipL(v, [[z >= 0 ? Math.pow(k * a, z) : null, `The index goes first: work out ${powE(a, z)}, then multiply by ${k}.`], [k * a * z, `${powE(a, z)} is a power, not ${a} × ${vs(z)}.`], [z < 0 ? -k * Math.pow(a, -z) : null, "A negative index doesn’t make a number negative. It means 1 divided by the power."], [z === 0 ? 0 : null, `${powE(a, 0)} is 1, not 0.`], [back ? k * Math.pow(a, x) : null, `Check the minus sign in the index: ${NW(`${a}<sup>${MINUS}${X_}</sup>`)} with ${axE(x)} is ${powE(a, -x)}.`]]) }); };
  return FORMQ({ cat:"ex-vals", key:"exv", calc:true, q:`What is ${eK(K)} at each of these?`, why:() => `Work out the power first, then multiply by ${k}. ${back ? `${NW(`${a}<sup>${MINUS}1</sup> = ${FR(1, a)}`)}, so at ${axE(1)} it is ${NW(`${k} × ${FR(1, a)} = ${vs(k / a)}`)}.` : `${NW(`${a}<sup>2</sup> = ${a * a}`)}, so at ${axE(2)} it is ${NW(`${k} × ${a * a} = ${k * a * a}`)}.`} ${NW(`${a}<sup>0</sup> = 1`)}, so at ${axE(0)} it is ${k}.`, pic2:() => picF([-4, 5, -1, 10], [{ K, c:FCOL.f }, { dots:X.map(x => [x, valK(K, x)]).filter(p => p[1] <= 10), c:FCOL.ok }], "The graph", { sq:26, fs:12 }) }, X.map(row));
}

/* ---------- where it starts, and the line it never reaches ---------- */
function exFeat(level){
  const K = exPick(level), y0 = K.k + K.c, sw = level === "sweet";
  return NUMQ(EHM(K, level, Object.assign({ cat:"ex-feat", key:"exf", calc:false, q:sw ? `This is ${eK(K)}. Where does it cross the ${yAx}? And what is its asymptote, the line it gets closer and closer to without ever reaching it?` : `Where does ${eK(K)} cross the ${yAx}? And what is the equation of its asymptote?`, why:() => `${at0E(K)}. ${farE(K)}: the asymptote is ${lvlE(K)}.` }, sw ? { start:"draw", stop:"draw", only:["draw"], scn:{ skip:["y0t", "x*"] } } : { after:true })),
    [F(y0, { w:"co", al:"y-intercept", neg:y0 < 0, slips:slipL(y0, [[K.k, `${NW(`${K.a}<sup>0</sup> = 1`)}, so the first part is ${vs(K.k)}. Don’t forget the ${vs(K.c)}.`.replace("the -", "the " + MINUS)], [K.c, `${NW(`${K.a}<sup>0</sup>`)} is 1, not 0.`], [K.k * K.a + K.c, `That is at ${axE(1)}.`], [1 + K.c, `Multiply by the ${vs(K.k)} as well.`]]) }), F(K.c, { w:"co", al:"Asymptote, y =", neg:K.c < 0, slips:slipL(K.c, [[K.k, `The number in front stretches the curve. The number that is added moves its asymptote.`], [0, `The whole curve has been moved ${K.c > 0 ? "up" : "down"} ${Math.abs(K.c)}, and its asymptote has moved with it.`], [y0, `That is where it crosses the ${yAx}.`], [-K.c, "Check the sign."]]) })], `Crosses the ${Y_}‑axis at @0@|Asymptote: ${Y_} = @1@`);
}

/* ---------- up or down? ---------- */
function exWay(level){
  const L = { sweet:[[EXP(2, 1, 0), "u"], [EXP(5, 1, 0), "u"], [EXP(3, 2, 0), "u"], [EXP(2, 1, 4), "u"], [EXP(2, 1, 0, true), "d"], [EXP(3, 1, 0, true), "d"], [EXP(2, 4, 0, true), "d"], [EXP(5, 1, 1, true), "d"]], mild:[[EXP(3, 1, -2), "u"], [EXP(2, -1, 0, true), "u"], [EXP(4, 2, 1), "u"], [EXP(3, -2, 5, true), "u"], [EXP(2, -1, 0), "d"], [EXP(2, 3, 0, true), "d"], [EXP(5, -1, 3), "d"], [EXP(3, 1, -4, true), "d"]] }[level === "sweet" ? "sweet" : "mild"], n = pick([2, 3]), R = shuffle(L.filter(z => z[1] === "u")).slice(0, n).concat(shuffle(L.filter(z => z[1] === "d")).slice(0, 5 - n));
  return SORTQ({ cat:"ex-way", key:"exw", q:"Going from left to right, does each curve go up or down?", nudge:`Compare its value at ${axE(0)} with its value at ${axE(1)}.`, why:() => `${NW(`2<sup>${X_}</sup>`)} grows as ${X_} grows. ${NW(`2<sup>${MINUS}${X_}</sup>`)} is ${FR(1, `2<sup>${X_}</sup>`)}, so it gets smaller. ${level === "sweet" ? "The number that is added moves the curve, and doesn’t change which way it goes." : "A negative number in front turns the curve upside down, so up becomes down."}` }, R.map(([K, w]) => [eK(K), w]), [["u", "Up"], ["d", "Down"]]);
}

/* ---------- draw it: its asymptote first, then two points ---------- */
function EXPQ(o, K){
  const s1 = K.back ? -1 : 1, T = { c:K.c, p:K.k + K.c, q:K.k * K.a + K.c }, win = [-6, 6, -8, 8], sy = y => snapQ(y, 1, win[2], win[3]), hx = K.back ? -4.6 : 4.6;
  const crv = st => { const A = st.p - st.c, B = st.q - st.c; if(A * B <= 0) return null; const r = B / A; return x => st.c + A * Math.pow(r, x * s1); };
  return PADQ(o, { plane:PLQ(win, { sq:22, aria:"A grid with a dashed horizontal line and two points on it. Drag the line and the points, or choose one with the Tab key and move it with the arrow keys." }), st:{ c:-2, p:2, q:2 }, ans:T,
    hs:[{ name:"The asymptote", c:FCOL.in, dir:"y", at:s => [hx, s.c], put:(s, x, y) => { s.c = sy(y); return s; }, say:s => `y = ${vs(s.c)}` }, { name:"The point where x is 0", c:FCOL.out, dir:"y", at:s => [0, s.p], put:(s, x, y) => { s.p = sy(y); return s; } }, { name:`The point where x is ${vs(s1)}`, c:FCOL.g, dir:"y", at:s => [s1, s.q], put:(s, x, y) => { s.q = sy(y); return s; } }],
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, f = crv(s), d = how === "ans" ? ' stroke-dasharray="8 6"' : ""; return `<path d="M${f1q(g.X(win[0]))} ${f1q(g.Y(s.c))}H${f1q(g.X(win[1]))}" stroke="${how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.in}" stroke-width="2.4" stroke-dasharray="7 6"${how === "ans" ? ' opacity=".7"' : ""}/>` + (f ? fnRuns({ fn:f }, win).map(P => `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"${d}/>`).join("") : "") + (how && how !== "ans" ? [[0, s.p], [s1, s.q]].map(p => endQ(g.X(p[0]), g.Y(p[1]), "c", c, 5)).join("") : ""); },
    tell:s => s.p === s.c || s.q === s.c || (s.p - s.c) * (s.q - s.c) < 0 ? "The curve never reaches its asymptote, so both points are on the same side of it." : s.p === s.q ? `Asymptote ${EQ0(`${Y_} = ${vs(s.c)}`)}. Now move the two points.` : `Asymptote ${EQ0(`${Y_} = ${vs(s.c)}`)}, through ${PTH([0, s.p])} and ${PTH([s1, s.q])}.`,
    chk:s => { const c = same1(s.c, T.c), p = same1(s.p, T.p), q = same1(s.q, T.q); if(c && p && q) return true; if(!c) return `${p && q ? "Both points are right. " : ""}${same1(s.c, K.k) ? "The asymptote isn’t the number in front. " : ""}Look at the asymptote again.`; if(!p) return `The asymptote is right. Look at the point where ${axE(0)} again.`; return `The asymptote and the first point are right. Look at the other point again.`; } });
}
function exDraw(level){
  const K = level === "sweet" ? pick(EXPS.filter(K => K.k > 0 && K.k < 4 && !K.back && K.c >= 0 && K.k + K.c <= 6)) : exPick(level), s1 = K.back ? -1 : 1;
  return EXPQ(alone(EHM(K, level, { cat:"ex-draw", key:"exd", after:true, q:`Draw ${eK(K)}. Drag the dashed line to its asymptote. Then drag the points to where the curve is at ${axE(0)} and at ${axE(s1)}.`, why:() => `${farE(K)}. ${at0E(K)}. At ${axE(s1)}, ${K.back ? `${NW(`${K.a}<sup>${MINUS}(${MINUS}1)</sup> = ${K.a}`)}, so ` : ""}${NW(`${Y_} = ${kT(K)}${K.a}${plusC(K.c)} = ${vs(K.k * K.a + K.c)}`)}.` })), K);
}

/* ---------- draw it: where its two asymptotes cross, then one point ---------- */
function HYPQ(o, K){
  const T = { b:K.b, c:K.c, q:K.k + K.c }, win = W8, lim = v => snapQ(v, 1, -6, 6);
  return PADQ(o, { plane:PLQ(win, SQ8({ aria:"A grid with two dashed lines that cross, and a point. Drag where they cross, then the point, or choose one with the Tab key and move it with the arrow keys." })), st:{ b:-3, c:-3, q:-3 }, ans:T,
    hs:[{ name:"Where the two asymptotes cross", c:FCOL.in, dir:"xy", at:s => [s.b, s.c], put:(s, x, y) => { const c = lim(y); s.q = clamp(s.q + c - s.c, -8, 8); s.b = lim(x); s.c = c; return s; } }, { name:"The point 1 to the right of the vertical asymptote", c:FCOL.g, dir:"y", at:s => [s.b + 1, s.q], put:(s, x, y) => { s.q = snapQ(y, 1, -8, 8); return s; }, off:[0, 0] }],
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, k = s.q - s.c, L = how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.in; return `<path d="M${f1q(g.X(win[0]))} ${f1q(g.Y(s.c))}H${f1q(g.X(win[1]))}M${f1q(g.X(s.b))} ${f1q(g.Y(win[3]))}V${f1q(g.Y(win[2]))}" stroke="${L}" stroke-width="2.4" stroke-dasharray="7 6" fill="none"${how === "ans" ? ' opacity=".7"' : ""}/>` + (k ? curveSv(g, win, { K:HYP(k, s.b, s.c), c, sw:3.2, dash:how === "ans" ? "8 6" : null }) : "") + (how && how !== "ans" ? endQ(g.X(s.b + 1), g.Y(s.q), "c", c, 5) : ""); },
    tell:s => s.q === s.c ? `The asymptotes are ${EQ0(`${X_} = ${vs(s.b)}`)} and ${EQ0(`${Y_} = ${vs(s.c)}`)}. Now move the other point up or down.` : `The asymptotes are ${EQ0(`${X_} = ${vs(s.b)}`)} and ${EQ0(`${Y_} = ${vs(s.c)}`)}. The curve goes through ${PTH([s.b + 1, s.q])}.`,
    chk:s => { const b = same1(s.b, T.b), c = same1(s.c, T.c), q = same1(s.q - s.c, K.k); if(b && c && q) return true; if(!b) return `${c ? "The horizontal asymptote is right. " : ""}${same1(s.b, -T.b) && T.b ? "The vertical one is on the other side. " : ""}${same1(s.b, -T.b) && T.b ? "" : "Look at the vertical asymptote again."}`.trim(); if(!c) return `The vertical asymptote is right. Look at the horizontal one again.`; return `Both asymptotes are right. ${same1(s.q - s.c, -K.k) ? `The ${vs(K.k)} is ${K.k < 0 ? "negative" : "positive"}, so the curve is in the other two corners.` : "Look at the point again."}`; } });
}
function hyDraw(level){
  const K = hyPick(level, K => Math.abs(K.k + K.c) <= 8);
  return HYPQ(alone(EHM(K, level, { cat:"hy-draw", key:"hyd", after:true, q:`Draw ${eK(K)}. Drag the dashed lines to its two asymptotes. Then drag the point to where the curve is, 1 to the right of the vertical one.`, why:() => `You can’t divide by 0, so there is no point at ${upE(K)}. ${farE(K)}: the horizontal asymptote is ${lvlE(K)}. At ${axE(K.b + 1)}, ${hyAt(K, K.b + 1)}.` })), K);
}

/* ---------- which graph? ---------- */
const mnE = K => GOPT(miniF([-6, 6, -6, 6], ehAll(K).map(z => Object.assign({}, z, { sw:1.7, dash:"5 4" })).concat([{ K, c:FCOL.f, sw:2.6 }]), { H:132 }), K.t === "exp" ? `an exponential that crosses the y-axis at ${vs(K.k + K.c)}, with asymptote y = ${vs(K.c)}` : `a hyperbola with asymptotes x = ${vs(K.b)} and y = ${vs(K.c)}, ${K.k > 0 ? "top right and bottom left" : "top left and bottom right"}`);
function ehGraph(level, fam){
  const f = fam || pick(["exp", "hyp"]), fit = K => Math.abs(K.k + K.c) <= 6 && Math.abs(K.c) <= 5; let K, D;
  if(f === "exp"){ K = exPick(level, fit); D = [[EXP(K.a, K.k, K.c, !K.back), `Compare ${axE(0)} with ${axE(1)}: should it go up or down?`], [EXP(K.a, K.k, -K.c, K.back), `Its asymptote is ${lvlE(K)}. Is that one’s above the ${xAx} or below it?`], [EXP(K.a, -K.k, K.c, K.back), `The number in front is ${K.k < 0 ? "negative" : "positive"}, so the curve is ${K.k < 0 ? "below" : "above"} its asymptote.`], [EXP(K.a, K.k, 0, K.back), `That one’s asymptote is the ${xAx}. What does the ${plusC(K.c).trim()} do?`]]; }
  else { K = hyPick(level, fit); D = [[HYP(-K.k, K.b, K.c), `Try the point 1 to the right of the vertical asymptote: is it above the horizontal one, or below it?`], [HYP(K.k, -K.b, -K.c), K.b ? `Which ${X_} would make you divide by 0?` : `What is left for a very big ${X_}?`], [HYP(K.k, K.c, K.b), K.b ? `The number is underneath, with ${X_}, so it moves the curve across.` : "The number is added at the end, so it moves the curve up or down."], [HYP(K.k, 0, 0), `That one hasn’t moved. What does the ${K.b ? `${K.b < 0 ? "+" : MINUS} ${Math.abs(K.b)}` : plusC(K.c).trim()} do?`]]; }
  const O = shuffle(D.slice(0, 3)).concat(D.slice(3)).slice(0, 3);
  return MC(EHM(K, level, { cat:"eh-graph", key:"ehg" + f, gph:true, after:true, q:`Which graph is ${eK(K)}? The asymptotes are dashed.`, opts:[mnE(K)].concat(O.map(z => mnE(z[0]))), whys:[null].concat(O.map(z => z[1])), why:() => f === "exp" ? `${farE(K)}: the asymptote is ${lvlE(K)}. ${at0E(K)}.` : `There is no point at ${upE(K)}, because you can’t divide by 0. The horizontal asymptote is ${lvlE(K)}. At ${axE(K.b + 1)}, ${hyAt(K, K.b + 1)}.` }));
}

/* ---------- its equation, from its graph ---------- */
function exEq(level){
  const K = pick(EXPS.filter(K => !K.back && (level === "spicy" ? K.k < 0 || K.c < 0 : K.k > 0 && K.c > 0) && K.c && Math.abs(K.k) > 1 && K.k !== K.c && K.a !== K.k && K.k + K.c !== 0)), p = K.k + K.c, q = K.k * K.a + K.c;
  return NUMQ({ cat:"ex-eq", key:"exe", calc:false, pic:ehP(K, { more:[{ dots:[[0, p], [1, q]], names:[ptN([0, p]), ptN([1, q])], c:FCOL.out }] }), q:`What are ${LV("k")}, ${LV("a")} and ${C_} in the equation of this curve? Its asymptote is dashed.`, why:() => `The asymptote gives ${EQ0(`${C_} = ${vs(K.c)}`)}. At ${axE(0)} the curve is ${vs(Math.abs(K.k))} ${K.k > 0 ? "above" : "below"} that line, so ${EQ0(`${LV("k")} = ${vs(K.k)}`)}. One step to the right it is ${vs(Math.abs(K.k * K.a))} ${K.k > 0 ? "above" : "below"} it, and ${NW(`${vs(Math.abs(K.k * K.a))} ÷ ${vs(Math.abs(K.k))} = ${K.a}`)}, so ${EQ0(`${LV("a")} = ${K.a}`)}. It is ${eK(K)}.` },
    [F(K.k, { w:"co", al:"k", neg:K.k < 0, slips:slipL(K.k, [[p, "That is the height at 0. How far is it from the asymptote?"], [-K.k, `Is the curve above its asymptote, or below it?`], [K.c, "That is the asymptote."]]) }), F(K.a, { w:"co", al:"a", slips:slipL(K.a, [[q / p, "Compare how far each point is from the asymptote, not from the axis."], [q - p, "That is how much it goes up. How many times as far from the asymptote is it?"], [q, `That is the height at ${plainT(axE(1))}.`]]) }), F(K.c, { w:"co", al:"c", neg:K.c < 0, slips:slipL(K.c, [[p, `That is where it crosses the ${yAx}.`], [0, "The asymptote isn’t on the axis."]]) })], `${Y_} = ${LV("k")} × ${LV("a")}<sup>${X_}</sup> + ${C_}|${LV("k")} = @0@ ${LV("a")} = @1@ ${C_} = @2@`);
}
function hyEq(level){
  const K = hyPick(level, K => Math.abs(K.k + K.c) <= 7), P = [K.b + 1, K.k + K.c], B = !!K.b, X1 = [2, 3, -1, -2].map(d => K.b + d).map(x => [x, valK(K, x)]).find(z => Number.isInteger(z[1]) && Math.abs(z[1]) <= 7 && Math.abs(z[0]) <= 7 && z[1] && z[0]) || P, form = B ? EQ0(`${Y_} = ${FR(LV("k"), `${X_} − ${LV("b")}`)}`) : EQ0(`${Y_} = ${FR(LV("k"), X_)} + ${C_}`), v = B ? K.b : K.c, wrongK = X1[1] - K.c;
  return NUMQ({ cat:"hy-eq", key:"hye", calc:false, pic:ehP(K, { more:[{ dots:[X1], names:[ptN(X1)], c:FCOL.out }] }), q:`The equation of this curve has the form ${form}. The asymptotes are dashed. What are ${LV("k")} and ${B ? LV("b") : C_}?`, why:() => `${B ? `The vertical asymptote is ${upE(K)}, where you would divide by 0, so ${EQ0(`${LV("b")} = ${vs(K.b)}`)}` : `The horizontal asymptote is ${lvlE(K)}, so ${EQ0(`${C_} = ${vs(K.c)}`)}`}. ${PTH(X1)} is ${vs(Math.abs(X1[0] - K.b))} ${X1[0] > K.b ? "right" : "left"} of the vertical asymptote and ${vs(Math.abs(wrongK))} ${wrongK > 0 ? "above" : "below"} the horizontal one, and ${NW(`${nP(X1[0] - K.b)} × ${nP(wrongK)} = ${vs(K.k)}`)}, so ${EQ0(`${LV("k")} = ${vs(K.k)}`)}. It is ${eK(K)}.` },
    [F(K.k, { w:"co", al:"k", neg:K.k < 0, slips:slipL(K.k, [[X1[1], "That is a height. Multiply how far across by how far up, from where the asymptotes cross."], [X1[0] * X1[1], "Measure from the asymptotes, not from the axes."], [-K.k, "Check the sign: which corners is the curve in?"]]) }), F(v, { w:"co", al:B ? "b" : "c", neg:v < 0, slips:slipL(v, [[-v, B ? `Which ${X_} makes ${EQ0(`${X_} − ${LV("b")}`)} equal to 0?` : "Is the horizontal asymptote above the axis or below it?"], [0, "The asymptote isn’t on the axis."]]) })], `${LV("k")} = @0@ ${B ? LV("b") : C_} = @1@`);
}

/* ---------- 2 to the power of −x ---------- */
function exBack(level){
  const a = pick([2, 3, 4, 5]), k = pick([1, 1, 3, 4]), kT = k === 1 ? "" : `${k} × `, E1 = `${Y_} = ${kT}${a}<sup>${MINUS}${X_}</sup>`, E2 = `${Y_} = ${kT}<span class="bb">(</span>${FR(1, a)}<span class="bb">)</span><sup>${X_}</sup>`, fwd = Math.random() < .5;
  return MC({ cat:"ex-back", key:"exb", q:`Which equation makes exactly the same graph as ${EQ0(fwd ? E1 : E2)}?`, opts:[EQ0(fwd ? E2 : E1), EQ0(`${Y_} = ${k === 1 ? MINUS : `${MINUS}${k} × `}${a}<sup>${X_}</sup>`), EQ0(`${Y_} = ${kT}${a}<sup>${X_}</sup>`), EQ0(`${Y_} = ${kT}(${MINUS}${a})<sup>${X_}</sup>`)], whys:[null, `At ${axE(0)} that is ${vs(-k)}. The first one is ${k}.`, `At ${axE(1)} that is ${k * a}. The first one is ${FR(k, a)}.`, "The power of a negative number keeps changing sign, so it isn’t a smooth curve."], two:true, why:() => `${NW(`${a}<sup>${MINUS}${X_}</sup> = ${FR(1, `${a}<sup>${X_}</sup>`)}`)}, and that is ${EQ0(`<span class="bb">(</span>${FR(1, a)}<span class="bb">)</span><sup>${X_}</sup>`)}. Each step to the right divides by ${a}.`, pic2:() => ehP(EXP(a, k, 0, true)) });
}

/* ---------- does it reach the x-axis? ---------- */
function exX(level){
  const no = Math.random() < .35;
  if(no){ const K = pick(EXPS.filter(K => K.k * K.c > 0 && Math.abs(K.k) < 4 && K.a < 4)), up = K.k > 0; return FORMQ(EHM(K, level, { cat:"ex-x", key:"exn", after:true, only2:["xi", "far", "draw"], q:`Does ${eK(K)} ever cross the ${xAx}?`, why:() => `A power of ${K.a} is always more than 0, so ${NW(`${vs(K.k)} × ${K.a}<sup>${K.back ? MINUS : ""}${X_}</sup>`)} is always ${up ? "more" : "less"} than 0. ${up ? "Adding" : "Taking away"} ${Math.abs(K.c)} makes it ${up ? "more" : "less"} than ${vs(K.c)}, so it never gets to 0.` }), [rowKeep("Does it cross?", "n", [["y", "Yes", `Could ${NW(`${vs(K.k)} × ${K.a}<sup>${K.back ? MINUS : ""}${X_}</sup>`)} ever be ${vs(-K.c)}?`], ["n", "No", null]]), rowPick("Because", [[`it is always ${up ? "above" : "below"} its asymptote, ${lvlE(K)}`], [`it has no ${Y_}‑intercept`, `Put ${axE(0)} in: there is a value.`], [`${X_} can’t be negative`, `${X_} can be any number.`]])]); }
  const a = pick([2, 3, 5]), n = a === 2 ? pick([2, 3, 4]) : 2, k = pick(a === 2 ? [1, 2, 3] : [1, 2]), back = Math.random() < .4, x = back ? -n : n, C = k * Math.pow(a, n), K = EXP(a, k, -C, back);
  return NUMQ({ cat:"ex-x", key:"exx", calc:false, q:`Where does ${eK(K)} cross the ${xAx}?`, why:() => `On the ${xAx}, ${EQ0(`${Y_} = 0`)}. So ${NW(`${k === 1 ? "" : `${k} × `}${a}<sup>${back ? MINUS : ""}${X_}</sup> = ${C}`)}${k === 1 ? "" : `, and ${NW(`${a}<sup>${back ? MINUS : ""}${X_}</sup> = ${C / k}`)}`}. ${NW(`${a}<sup>${n}</sup> = ${C / k}`)}, so ${back ? `${EQ0(`${MINUS}${X_} = ${n}`)}, and ` : ""}${axE(x)}.` }, [F(x, { w:"co", al:"x", neg:x < 0, slips:slipL(x, [[C, `That is what the power${k === 1 ? "" : " part"} has to equal. Which index gives it?`], [C / k, `That is the power itself. Which index gives it?`], [-x, "Check the sign of the index."], [C / k / a, `Don’t divide by ${a}. Which power of ${a} is ${C / k}?`], [k - C, `That is where it crosses the ${yAx}.`]]) })], `${X_} = @0@`);
}

/* ---------- in a story ---------- */
/* the gap to a level halves again and again. k the gap at the start, c the level, every: how long one x is */
const EXST = {
  tea:{ k:64, c:20, u:"°C", every:"10 minutes", say:"A pot of tea cools down in a kitchen", y:"its temperature in °C", st:"How hot is it at the start?", lv:"What temperature does it get closer and closer to?", mean:"the temperature of the kitchen", w:"hot" },
  soup:{ k:72, c:18, u:"°C", every:"15 minutes", say:"A bowl of soup is left on a bench", y:"its temperature in °C", st:"How hot is it at the start?", lv:"What temperature does it get closer and closer to?", mean:"the temperature of the room" },
  drink:{ k:-24, c:28, u:"°C", every:"20 minutes", say:"A cold drink is left in the sun", y:"its temperature in °C", st:"What temperature is it at the start?", lv:"What temperature does it get closer and closer to?", mean:"the temperature outside" },
  frozen:{ k:-40, c:24, u:"°C", every:"half an hour", say:"A frozen meal is left on a table", y:"its temperature in °C", st:"What temperature is it at the start?", lv:"What temperature does it get closer and closer to?", mean:"the temperature of the room" },
  phone:{ k:1200, c:80, $:1, every:"2 years", say:"A phone loses value as it gets older", y:"its value in dollars", st:"What is it worth when it is new?", lv:"What value does it get closer and closer to?", mean:"what its parts are worth" }
};
let lastSt = "";
function exStory(level){
  const id = pick(Object.keys(EXST).filter(i => i !== lastSt && (level !== "mild" || EXST[i].k > 0))), s = EXST[id]; lastSt = id; const K = EXP(2, s.k, s.c, true), at = x => s.k / Math.pow(2, x) + s.c, u = s.$ ? { pre:"$" } : { unit:s.u }, m = v => s.$ ? `$${v < 1000 ? vs(v) : vs(v).replace(/(\d)(?=(\d{3})$)/, "$1,")}` : `${vs(v)} ${s.u}`;
  const q0 = `${s.say}. ${EQ0(`${Y_} = ${vs(s.k)} × 2<sup>${MINUS}${X_}</sup> + ${s.c}`)}, where ${Y_} is ${s.y}, and ${X_} goes up by 1 every ${s.every}.`, why = `At ${axE(0)}, ${NW("2<sup>0</sup> = 1")}, so it is ${NW(`${vs(s.k)} + ${s.c} = ${vs(at(0))}`)}. The first part halves every time, so it gets very close to 0, and only the ${s.c} is left: ${s.mean}.`;
  const F0 = F(at(0), Object.assign({ w:"wide", al:"At the start", neg:at(0) < 0, slips:slipL(at(0), [[s.k, `Don’t forget the ${s.c}.`], [s.c, `${NW("2<sup>0</sup>")} is 1, not 0.`], [at(1), `That is after ${s.every}.`]]) }, u)), F1 = F(at(1), Object.assign({ w:"wide", al:"After one step", neg:at(1) < 0, slips:slipL(at(1), [[at(0) / 2, `Only the ${vs(s.k)} halves. The ${s.c} stays.`], [s.k * -2 + s.c, `${NW(`2<sup>${MINUS}1</sup>`)} is a half, not ${MINUS}2.`], [s.k / 2, `Don’t forget the ${s.c}.`], [s.k * 2 + s.c, `${NW(`2<sup>${MINUS}1</sup>`)} is a half, not 2.`]]) }, u)), FL_ = F(s.c, Object.assign({ w:"wide", al:"Level", slips:slipL(s.c, [[0, `The first part gets close to 0. What is left?`], [s.k, `That is the part that keeps halving.`]]) }, u));
  if(level !== "spicy") return FORMQ({ cat:"ex-story", key:"exs" + id, calc:true, q:q0, why:() => why + (level === "mild" ? ` At ${axE(1)} it is ${NW(`${vs(s.k)} ÷ 2 + ${s.c} = ${vs(at(1))}`)}.` : "") }, level === "mild" ? [{ lab:s.st, field:F0, }, { lab:`And ${s.every} later?`, field:F1 }] : [{ lab:s.st, field:F0 }, { lab:s.lv, field:FL_ }]);
  const n = pick([3, 4].filter(n => Number.isInteger(at(n)))), v = at(n);
  return NUMQ({ cat:"ex-story", key:"exb" + id, calc:true, q:`${q0} What is ${X_} when ${s.$ ? "it is worth" : "it is"} ${m(v)}?`, why:() => `Take away the ${s.c}: ${NW(`${vs(s.k)} × 2<sup>${MINUS}${X_}</sup> = ${vs(v - s.c)}`)}. Then divide by ${vs(s.k)}: ${NW(`2<sup>${MINUS}${X_}</sup> = ${FR(1, Math.pow(2, n))}`)}, and ${NW(`2<sup>${n}</sup> = ${Math.pow(2, n)}`)}. So ${axE(n)}.` }, [F(n, { w:"co", al:"x", slips:slipL(n, [[-n, `The index is ${EQ0(`${MINUS}${X_}`)}, so ${X_} is positive.`], [Math.pow(2, n), `That is the power of 2. Which index gives it?`], [n + 1, "Try it: put it in."], [n - 1, "Try it: put it in."]]) })], `${X_} = @0@`);
}
const HYST = {
  bus:{ k:360, c:8, x:"students", say:"A school hires a bus for $360. The students share the cost equally, and each one also pays $8 to get into the zoo.", nm:"the number of students", X:[20, 30, 36, 40, 45], lvl:"however many go, each one still pays the $8", one:v => `What does each one pay if ${v} go?`, back:v => `Each one pays ${v}. How many go?`, $:1 },
  shirt:{ k:120, c:15, x:"shirts", say:"A printer charges $120 to set up, shared equally between the shirts in an order, and $15 a shirt.", nm:"the number of shirts", X:[10, 12, 20, 24, 30, 40], lvl:"however many are ordered, each shirt still costs the $15", one:v => `What does each shirt cost in an order of ${v}?`, back:v => `Each shirt costs ${v}. How many were ordered?`, $:1 },
  trip:{ k:240, c:1, x:"km/h", say:"A trip is 240 km, with 1 hour of stops on the way.", nm:"the average speed in km/h while moving", X:[40, 60, 80, 48], lvl:"however fast you go, the hour of stops is still there", one:v => `How many hours does it take at ${v} km/h?`, back:v => `The trip takes ${v}. What was the speed?`, u:"hours" }
};
let lastHy = "";
function hyStory(level){
  const id = pick(Object.keys(HYST).filter(i => i !== lastHy)), s = HYST[id]; lastHy = id; const x = pick(s.X), y = s.k / x + s.c, q0 = `${s.say} ${EQ0(`${Y_} = ${FR(s.k, X_)} + ${s.c}`)}, where ${X_} is ${s.nm}.`, u = s.$ ? { pre:"$" } : { unit:"hours" }, m = s.$ ? `$${vs(y)}` : plur(y, "hour", "hours");
  if(level === "spicy") return NUMQ({ cat:"hy-story", key:"hyb" + id, calc:true, q:`${q0} ${s.back(m)}`, why:() => `Take away the ${s.c} first: ${NW(`${vs(y)} − ${s.c} = ${vs(y - s.c)}`)}. So ${NW(`${FR(s.k, X_)} = ${vs(y - s.c)}`)}, and ${NW(`${X_} = ${s.k} ÷ ${vs(y - s.c)} = ${x}`)}.` }, [F(x, Object.assign({ w:"wide", al:"x", slips:slipL(x, [[r6(s.k / y), `Take away the ${s.c} first.`], [s.k * (y - s.c), "Divide. Don’t multiply."], [r6(s.k / (y + s.c)), `Take the ${s.c} away. Don’t add it.`]]) }, { unit:s.x }))]);
  return FORMQ({ cat:"hy-story", key:"hys" + id, calc:true, q:q0, why:() => `${NW(`${s.k} ÷ ${x} = ${vs(s.k / x)}`)}, and ${NW(`${vs(s.k / x)} + ${s.c} = ${vs(y)}`)}. For a very big ${X_}, the first part is very close to 0, so only the ${s.c} is left: ${s.lvl}.` }, [{ lab:s.one(x), field:F(y, Object.assign({ w:"wide", al:"y", slips:slipL(y, [[s.k / x, `Don’t forget the ${s.c}.`], [r6(s.k / (x + s.c)), `Divide by ${x} first, then add ${s.c}.`], [s.k * x + s.c, "Divide. Don’t multiply."]]) }, u)) }, { lab:`For a very big ${X_}, what does ${Y_} get closer and closer to?`, field:F(s.c, Object.assign({ w:"wide", al:"Level", slips:slipL(s.c, [[0, `The first part gets close to 0. What is left?`], [s.k, "That is the part that gets smaller."]]) }, u)) }]);
}

/* ---------- a hyperbola's values ---------- */
function hyVals(level){
  const k = pick([12, 24, 18]), sg = level === "sweet" ? 1 : pick([1, -1]), K = HYP(sg * k), X = level === "sweet" ? [1, 2, 6] : pick([[-3, 2, 6], [-2, 1, 3], [-6, -1, 2]]);
  return FORMQ({ cat:"hy-vals", key:"hyv", calc:true, q:`What is ${eK(K)} at each of these?`, why:() => `Divide ${vs(sg * k)} by each one. ${X_} × ${Y_} is always ${vs(sg * k)}: ${X.map(x => NW(`${nP(x)} × ${nP(sg * k / x)}`)).join(", ")}. Nothing can be divided by 0, so there is no point at ${axE(0)}, and the graph is in two pieces.`.replace(/^(.)/, m => m), pic2:() => picF([-13, 13, -13, 13], [{ K, c:FCOL.f }, { dots:X.map(x => [x, sg * k / x]).filter(p => Math.abs(p[1]) <= 13), c:FCOL.ok }], "The graph", { sq:13, xe:2, ye:2, fs:11 }) },
    X.map(x => rowNum(EQ0(`${X_} = ${vs(x)}`), sg * k / x, { w:"co", neg:true, slips:slipL(sg * k / x, [[sg * k * x, "Divide. Don’t multiply."], [-sg * k / x, "Check the sign."], [x / k, `It is ${k} divided by ${X_}.`], [sg * k - x, "Divide. Don’t take away."]]) })).concat([rowKeep(EQ0(`${X_} = 0`), "n", [["z", EQ0(`${Y_} = 0`), `Try it backwards: does 0 × 0 make ${vs(sg * k)}?`], ["k", EQ0(`${Y_} = ${vs(sg * k)}`), `Try it backwards: does 0 × ${vs(sg * k)} make ${vs(sg * k)}?`], ["n", "No value", null]])]));
}
/* ---------- two of them ---------- */
function hyCmp(level){
  const [a, b] = pick([[2, 8], [4, 12], [2, 6], [6, 18], [3, 12]]), x = pick([1, 2, 3].filter(x => a % x === 0 && b % x === 0)), A = HYP(a), B = HYP(b), first = Math.random() < .5, P = first ? [A, B] : [B, A];
  return FORMQ({ cat:"hy-cmp", key:"hyc", calc:false, q:`Here are two hyperbolas: ${eK(P[0])} and ${eK(P[1])}. Work out one point on each. Which curve is further from the axes?`, why:() => `At ${axE(x)} they are at ${vs(a / x)} and ${vs(b / x)}. The bigger number on top gives a bigger ${Y_} every time, so ${eK(B)} is further from the axes. They have the same two asymptotes: the axes.`, pic2:() => picF([-9, 9, -9, 9], [{ K:A, c:FCOL.f }, { K:B, c:FCOL.g }, { dots:[[x, a / x]], c:FCOL.f }, { dots:[[x, b / x]], c:FCOL.g }], "Both graphs", { sq:18, fs:12, xe:2, ye:2 }) },
    P.map(K => rowNum(`${eK(K)} at ${axE(x)}`, K.k / x, { w:"co", slips:slipL(K.k / x, [[K.k * x, "Divide. Don’t multiply."], [K.k - x, "Divide. Don’t take away."]]) })).concat([rowKeep("Further from the axes", String(P[0].k === b ? 0 : 1), [["0", eK(P[0]), "Compare your two numbers."], ["1", eK(P[1]), "Compare your two numbers."], ["s", "Neither", "Compare your two numbers."]])]));
}
/* ---------- which corners? ---------- */
function hyWhere(level){
  const mk = (k, xy) => [xy ? EQ0(`${X_}${Y_} = ${vs(k)}`) : eK(HYP(k)), k > 0 ? "p" : "n"], ks = shuffle([1, 2, 3, 5, 6, 8, 10]), n = pick([2, 3]), R = ks.slice(0, 5).map((k, i) => mk(i < n ? k : -k, i === 0 || i === 4));
  return SORTQ({ cat:"hy-where", key:"hyw", q:"Which two corners is each hyperbola in?", nudge:`Try ${axE(1)}: is ${Y_} positive or negative?`, why:() => `If ${X_} × ${Y_} is positive, both numbers have the same sign: top right and bottom left. If it is negative, they have different signs: top left and bottom right.` }, R, [["p", "Top right, bottom left"], ["n", "Top left, bottom right"]]);
}
/* ---------- its two asymptotes ---------- */
function hyAsym(level){
  const K = hyPick(level), sw = level === "sweet";
  return NUMQ(EHM(K, level, Object.assign({ cat:"hy-asym", key:"hya", calc:false, q:sw ? `This is ${eK(K)}. It has two asymptotes, lines it gets closer and closer to and never reaches: one vertical and one horizontal. What are their equations?` : `What are the equations of the two asymptotes of ${eK(K)}?`, why:() => `You can’t divide by 0, so there is no point where ${K.b ? `${EQ0(`${X_} ${K.b < 0 ? "+" : MINUS} ${Math.abs(K.b)} = 0`)}: the vertical asymptote is ${upE(K)}` : `${axE(0)}: the vertical asymptote is the ${yAx}`}. ${farE(K)}: the horizontal asymptote is ${lvlE(K)}.` }, sw ? { start:"draw", stop:"draw", only:["draw"], scn:{ skip:["x0*", "y0*"] } } : { after:true })),
    [F(K.b, { w:"co", al:"Vertical asymptote, x =", neg:K.b < 0, slips:slipL(K.b, [[-K.b, `Put ${axE(-K.b)} in: do you divide by 0?`], [K.k, "That is the number on top."], [K.c, `For which ${X_} would you divide by 0?`], [0, `Put ${axE(0)} in: there is a value.`]]) }), F(K.c, { w:"co", al:"Horizontal asymptote, y =", neg:K.c < 0, slips:slipL(K.c, [[K.k, "That is the number on top. For a very big x, the fraction is close to 0."], [K.b, `Nothing is added to the fraction, so what is left when it is close to 0?`], [-K.c, "Check the sign."], [0, `What is added to the fraction?`]]) })], `Vertical: ${X_} = @0@|Horizontal: ${Y_} = @1@`);
}
/* ---------- where it crosses the axes ---------- */
function hyInt(level){
  const L = level === "spicy" ? [[-6, -2, 0], [-8, 4, 0], [6, -3, 0], [-6, 0, 3], [8, 0, -4], [-8, 0, -2], [-10, 5, 0]] : [[6, 3, 0], [8, 2, 0], [6, 2, 0], [6, 0, 2], [6, 0, 3], [8, 0, 2], [4, 0, 1], [8, 4, 0]], K = HYP(...pick(L)), B = !!K.b, v = B ? -K.k / K.b : -K.k / K.c;
  return FORMQ(EHM(K, level, { cat:"hy-int", key:"hyi", after:true, q:`${eK(K)} crosses only one of the axes. Which one, and where?`, why:() => B ? `At ${axE(0)}, ${hyAt(K, 0)}, so it crosses the ${yAx} there. A number divided by something is never 0, so it never meets the ${xAx}.` : `You can’t divide by 0, so it never meets the ${yAx}. On the ${xAx}, ${EQ0(`${Y_} = 0`)}: ${NW(`${K.k < 0 ? MINUS : ""}${FR(Math.abs(K.k), X_)} = ${vs(-K.c)}`)}, so ${axE(v)}.` }),
    [rowKeep("It crosses", B ? "y" : "x", [["x", `the ${xAx}`, `Put ${EQ0(`${Y_} = 0`)} in: can a number divided by something be 0?`], ["y", `the ${yAx}`, `Put ${axE(0)} in: do you divide by 0?`]]), rowNum("At the number", v, { w:"co", neg:v < 0, slips:slipL(v, [[-v, "Check the sign."], [B ? K.b : K.c, "That is one of its asymptotes."], [K.k * (B ? K.b : K.c), "Divide. Don’t multiply."]]) })]);
}

/* ---------- how has it moved? ---------- */
function ehMove(level){
  const B = { e:EXP(2), h:HYP(6) }, mv = [[EXP(2, 1, pick([3, 4, 5])), "u"], [EXP(2, 1, -pick([3, 4, 5])), "d"], [HYP(6, 0, pick([2, 3])), "u"], [HYP(6, 0, -pick([1, 4])), "d"], [HYP(6, pick([2, 3, 4])), "r"], [HYP(6, -pick([2, 3, 5])), "l"], [EXP(2, -1), "x"], [EXP(2, 1, 0, true), "y"]], keep = level === "mild" ? "udrl" : "udrlxy", R = tryQ(() => shuffle(mv.filter(z => keep.includes(z[1]))).slice(0, 5), L => new Set(L.map(z => z[1])).size >= 4), W = [["u", "Up"], ["d", "Down"], ["r", "Right"], ["l", "Left"], ["x", `Over the ${Y_ ? "x" : ""}‑axis`], ["y", "Over the y‑axis"]].filter(z => keep.includes(z[0]));
  return SORTQ({ cat:"eh-move", key:"ehm", q:`Each of these is ${eK(B.e)} or ${eK(B.h)}, after one move. ${level === "mild" ? "Which way has it gone?" : "Has it slid, or been flipped over an axis?"}`, nudge:"Is the number added at the end, or is it with the x?", why:() => `A number added at the end changes the height: up or down. A number with ${X_} moves it across: ${eK(HYP(6, 2))} is where ${EQ0(`${X_} = 2`)} divides by 0, so it has gone right.${level === "mild" ? "" : ` ${eK(EXP(2, -1))} makes every height negative: over the ${xAx}. ${eK(EXP(2, 1, 0, true))} swaps left and right: over the ${yAx}.`}` }, R.map(z => [eK(z[0]), z[1]]), W);
}

/* ---------- one, the other, or both? ---------- */
function ehSort(level){
  const P = { e:[["It is in one piece", ""], [`It crosses the ${yAx}`, ""], [`When ${X_} goes up by 1, ${Y_} doubles`, ""], [`${Y_} is never negative`, ""]], h:[["It is in two pieces", ""], [`There is no point at ${axE(0)}`, ""], [`${X_} × ${Y_} is always 2`, ""], [`When ${X_} doubles, ${Y_} halves`, ""]], b:[[`It never touches the ${xAx}`, ""], [`It goes through ${PTH([1, 2])}`, ""], [`Far to the left, it is very close to the ${xAx}`, ""]] }, A = ["one piece", "crosses the"], B = ["two pieces", "no point at"], R = tryQ(() => [].concat(shuffle(P.e).slice(0, 2).map(z => [z[0], "e"]), shuffle(P.h).slice(0, 2).map(z => [z[0], "h"]), shuffle(P.b).slice(0, 1).map(z => [z[0], "b"])), L => !A.some((w, i) => L.some(z => plainT(z[0]).includes(w)) && L.some(z => plainT(z[0]).includes(B[i]))));
  return SORTQ({ cat:"eh-sort", key:"ehs", q:`Compare ${eK(EXP(2))} and ${eK(HYP(2))}. Which one is each of these true for?`, nudge:`Sketch both, or try ${axE(1)}, ${axE(2)} and ${axE(-1)}.`, why:() => `${eK(EXP(2))} is one curve, always above the ${xAx}, and doubles each time ${X_} goes up by 1. ${eK(HYP(2))} is in two pieces, with nothing at ${axE(0)}, because ${X_} × ${Y_} is always 2. Both go through ${PTH([1, 2])}, and neither ever touches the ${xAx}.` }, R, [["e", eK(EXP(2))], ["h", eK(HYP(2))], ["b", "Both"]]);
}

/* ---------- spot the mistake ---------- */
function ehMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["ord", "zero", "neg"], mild:["asy", "neg", "side", "ord"], medium:["asy", "yint", "side", "touch"], spicy:["yint", "touch", "half", "side"] }[level]);
  const mk = (q, lines, right, wr, why) => MC({ cat:"eh-mis", key:"mis" + W0, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why });
  if(W0 === "ord"){ const a = pick([2, 3]), k = pick([3, 4, 5].filter(z => z !== a)), x = 2; return mk(`${who} works out ${eK(EXP(a, k))} at ${axE(x)}.`, [NW(`${k} × ${a} = ${k * a}`), NW(`${k * a}<sup>${x}</sup> = ${(k * a) ** x}`)], "The power has to be worked out before multiplying", [[`${NW(`${k * a}<sup>2</sup>`)} should be ${k * a * 2}`, `${NW(`${k * a}<sup>2</sup>`)} is ${k * a} × ${k * a}.`], [`${k} and ${a} should be added`, `The equation has ${k} × ${NW(`${a}<sup>${X_}</sup>`)}.`], ["Nothing", `Is the ${k} being squared in ${eK(EXP(a, k))}?`]], () => `Only the ${a} has the index: ${NW(`${a}<sup>2</sup> = ${a * a}`)}, then ${NW(`${k} × ${a * a} = ${k * a * a}`)}.`); }
  if(W0 === "zero"){ const k = pick([6, 8, 12]); return mk(`${who} looks at ${eK(HYP(k))}.`, [NW(`${k} ÷ 0 = 0`), `So it goes through ${PT0(0, 0)}`], `${k} can’t be divided by 0`, [[`${k} ÷ 0 is ${k}`, `Then 0 × ${k} would have to be ${k}.`], [`It goes through ${plainT(PT0(0, k))}`, `Then 0 × ${k} would have to be ${k}.`], ["Nothing", `Check: is 0 × 0 equal to ${k}?`]], () => `Whatever ${k} ÷ 0 was, multiplying it by 0 would have to give ${k}. Nothing does. So there is no point at ${axE(0)}: the curve gets close to the ${yAx} and never reaches it.`); }
  if(W0 === "neg"){ const [a, x] = pick([[2, 3], [3, 2], [3, 3], [5, 2], [2, 4]]), v = a ** x; return mk(`${who} works out ${eK(EXP(a))} at ${axE(-x)}.`, [NW(`${a}<sup>${MINUS}${x}</sup> = ${MINUS}${v}`)], "A negative index means 1 divided by the power", [[`It should be ${MINUS}${a * x}`, `An index doesn’t mean “times”.`], [`It should be ${v}`, `That is ${NW(`${a}<sup>${x}</sup>`)}.`], ["Nothing", `Is the graph of ${eK(EXP(a))} ever below the ${xAx}?`]], () => `${NW(`${a}<sup>${MINUS}${x}</sup> = ${FR(1, v)}`)}. It is small, and it is positive: the curve never goes below the ${xAx}.`); }
  if(W0 === "asy"){ const K = exPick("sweet", K => K.k > 1); return mk(`${who} finds the asymptote of ${eK(K)}.`, [`The number in front is ${K.k}`, `So the asymptote is ${EQ0(`${Y_} = ${K.k}`)}`], `It should use the number that is added, not the one in front`, [[`The asymptote is always ${EQ0(`${Y_} = 0`)}`, `That is for ${eK(EXP(K.a, K.k))}. This one has been moved up.`], [`It should be ${EQ0(`${Y_} = ${K.k + K.c}`)}`, `That is where it crosses the ${yAx}.`], ["Nothing", `At ${axE(-10)}, what is ${eK(K)} close to?`]], () => `${farE(K)}: the asymptote is ${lvlE(K)}.`); }
  if(W0 === "yint"){ const K = exPick("sweet", K => K.k > 1); return mk(`${who} finds where ${eK(K)} crosses the ${yAx}.`, [`${axE(0)}: &nbsp;${NW(`${K.a}<sup>0</sup> = 0`)}`, NW(`${Y_} = ${K.k} × 0 + ${K.c} = ${K.c}`)], `${NW(`${K.a}<sup>0</sup>`)} is 1, not 0`, [[`It should start with ${EQ0(`${Y_} = 0`)}`, `On the ${yAx}, ${axE(0)}.`], [`The ${K.c} should be left out`, "It is part of the equation, so it stays."], ["Nothing", `Look along the powers of ${K.a}: ${K.a ** 3}, ${K.a ** 2}, ${K.a}, … what comes next?`]], () => `${at0E(K)}. ${lvlE(K)} is the asymptote, and the curve never gets there.`); }
  if(W0 === "side"){ const b = pick([2, 3, 4, 5]), k = pick([6, 8, 10]), pos = Math.random() < .6, K = HYP(k, pos ? b : -b); return mk(`${who} finds the vertical asymptote of ${eK(K)}.`, [`The number with ${X_} is ${vs(-K.b)}`, `So the asymptote is ${EQ0(`${X_} = ${vs(-K.b)}`)}`], `The line is where the bottom is 0, so the sign is the other way round`, [[`It should be ${EQ0(`${Y_} = ${vs(-K.b)}`)}`, `A vertical line has an equation that starts with ${X_}.`], [`It should be ${EQ0(`${X_} = ${k}`)}`, "That is the number on top."], ["Nothing", `Put ${axE(-K.b)} in: ${NW(`${vs(-K.b)} ${pos ? MINUS : "+"} ${b} = ${vs(-2 * K.b)}`)}. Is that 0?`]], () => `${NW(`${X_} ${pos ? MINUS : "+"} ${b} = 0`)} at ${axE(K.b)}, and you can’t divide by 0. So the asymptote is ${upE(K)}.`); }
  if(W0 === "touch"){ const a = pick([2, 3]); return mk(`${who} looks at the graph of ${eK(EXP(a, 1, 0, true))} on a screen.`, [`At ${axE(10)} the curve is right on top of the ${xAx}`, `So it touches the ${xAx} at ${axE(10)}`], "It only looks that way: the height there is tiny, and it isn’t 0", [[`It touches the ${xAx} further along`, `For any ${X_}, the height is 1 divided by a power of ${a}. Can that be 0?`], [`The curve has gone below the ${xAx} by then`, `1 divided by a power of ${a} is always positive.`], ["Nothing", `Can 1 divided by a number ever be 0?`]], () => `${NW(`${a}<sup>${MINUS}10</sup> = ${FR(1, a === 2 ? "1024" : "59 049")}`)}. That is tiny, and not 0. 1 divided by a number is never 0, however big the number is, so the curve gets closer and closer and never touches.`); }
  const s = EXST.tea; return mk(`Tea cools in a kitchen: ${EQ0(`${Y_} = 64 × 2<sup>${MINUS}${X_}</sup> + 20`)}. It is 84 °C at the start. ${who} works out the temperature at ${axE(1)}.`, [`It halves each time`, NW(`84 ÷ 2 = 42 °C`)], "Only the 64 halves. The 20 stays", [["It should be 84 − 2 = 82", `${NW(`2<sup>${MINUS}1</sup>`)} is a half, so the first part halves.`], [`It should be 64 ÷ 2 = 32`, "Don’t forget the 20."], ["Nothing", "Would the tea end up colder than the kitchen?"]], () => `${NW("64 ÷ 2 + 20 = 52")}, so it is 52 °C. What halves is how far the tea is above the kitchen’s 20 °C.`);
}
/* =====================================================================
   MIXED — questions that need two ideas at once: a curve from its clues, a
   curve that has moved, a circle centred on a vertex, the area under a
   parabola's corners, one point and many curves.
   ===================================================================== */
/* ---------- one point, many curves ---------- */
const THRUQ = [[[2, 4], ["y = x²", "x² + y² = 20", "y = 8/x", "y = 2^x", "y = 6 − x", "y = x³ − 4"], ["y = x³", "x² + y² = 16", "y = 4/x", "y = 4x", "y = x² + 2"]], [[3, 4], ["x² + y² = 25", "y = 12/x", "y = x + 1", "y = x² − 5", "y = 2^x − 4"], ["y = 4x", "x² + y² = 7", "y = 3^x", "y = x²", "y = 4/x"]], [[2, 1], ["x² + y² = 5", "y = 2/x", "y = 5 − x²", "y = x³ − 7", "y = 2^x − 3"], ["y = 2^x", "x² + y² = 9", "y = x²", "y = 2x", "y = 1/x"]], [[-1, 3], ["x² + y² = 10", "y = −3/x", "y = 3x²", "y = x² + 2", "y = 2 − x³"], ["y = 3^x", "y = 3/x", "y = 3x³", "x² + y² = 8", "y = 3x"]], [[-2, 4], ["y = x²", "x² + y² = 20", "y = −8/x", "y = 2^-x", "y = 2 − x"], ["y = 2^x", "y = x³", "y = 8/x", "x² + y² = 12", "y = −x²"]]];
function mxPoint(level){
  const [P, yes, no] = pick(level === "sweet" ? THRUQ.slice(0, 3) : THRUQ), n = pick([2, 3]), R = shuffle(yes).slice(0, n).map(e => [e, "y"]).concat(shuffle(no).slice(0, 5 - n).map(e => [e, "n"]));
  return SORTQ({ cat:"mx-point", key:"pt" + P, q:`Which of these go through ${PTH(P)}?`, nudge:`Put ${axE(P[0])} and ${EQ0(`${Y_} = ${vs(P[1])}`)} into each one. Is it true?`, why:() => `A point is on a graph when it fits the equation. ${R.filter(z => z[1] === "y").map(z => eK(KQ(z[0]))).join(", ")} ${n === 1 ? "does" : "do"}.` }, R.map(z => [eK(KQ(z[0])), z[1]]), [["y", "Yes"], ["n", "No"]]);
}

/* ---------- a curve that has moved ---------- */
const wayMv = (u, v) => `${u ? `${Math.abs(u)} to the ${u > 0 ? "right" : "left"}` : ""}${u && v ? " and " : ""}${v ? `${Math.abs(v)} ${v > 0 ? "up" : "down"}` : ""}`;
function mxMove(level){
  const t = level === "sweet" ? pick(["cir", "par"]) : pick(["cir", "cir", "pow"]), u = level === "sweet" ? rnd(1, 5) : NZQ(-5, 5), v = level === "sweet" ? rnd(1, 4) : NZQ(-5, 5);
  if(t === "cir"){ const r2 = level === "sweet" || level === "mild" ? pick([4, 9, 16, 25]) : pick([5, 8, 10, 13]), a = level === "spicy" ? NZQ(-3, 3) : 0, b = level === "spicy" ? NZQ(-3, 3) : 0, K = CIR(a + u, b + v, r2); return CURVEQ({ cat:"mx-move", key:"mvc", q:`The circle ${eK(CIR(a, b, r2))} moves ${wayMv(u, v)}. What is its equation now?`, why:() => `Its centre goes from ${PT0(a, b)} to ${PT0(a + u, b + v)}, and its radius stays the same. So ${eK(K)}.`, pic2:() => picF([-9, 9, -9, 9], [{ K:CIR(a, b, r2), c:"#94a3b8", dash:"6 5" }, { K, c:FCOL.f }, { dots:[[a + u, b + v]], c:FCOL.in }], "The circle before and after", { sq:18 }) }, K, { slips:[[CIR(a - u, b - v, r2), "The signs in the brackets are the other way round. Where is the new centre?"], [CIR(u, v, r2), "It didn’t start at the origin."], [CIR(a + u, b + v, r2 + u + v), "A slide doesn’t change its size."]] }); }
  const n = t === "par" ? 2 : pick([3, 4]), k = level === "spicy" ? pick([-1, 2, -2]) : 1, K = POW(k, n, u, v), B0 = POW(k, n); return CURVEQ({ cat:"mx-move", key:"mvp", q:`The graph of ${eK(B0)} moves ${wayMv(u, v)}. What is its equation now?`, why:() => `Its middle point goes from ${PT0(0, 0)} to ${PT0(u, v)}. The bracket has to be 0 at ${axE(u)}, and ${v > 0 ? `${v} is added` : `${-v} is taken away`} at the end: ${eK(K)}.` }, K, { like:n === 2 ? "y = (x − 1)² + 4" : `y = 5(x − 1)${n === 3 ? "³" : "⁴"} + 4`, slips:[[POW(k, n, -u, v), `It has gone to the ${u > 0 ? "right" : "left"}, so the bracket has to be 0 at ${axE(u)}.`], [POW(k, n, v, u), `The number in the bracket moves it across. The one at the end moves it up or down.`], [POW(k, n, u, -v), "Check up or down."], [POW(k, n, 0, u + v), "Across and up are two different moves."]] });
}

/* ---------- a circle centred on a vertex ---------- */
function mxVert(level){
  const B = pbOf("form", level === "sweet" ? "sweet" : level === "mild" ? "mild" : "medium", B => Number.isInteger(B.h) && Number.isInteger(B.k) && B.k && Math.abs(B.k) <= 6), r = pick([2, 3, 4, 5]), K = CIR(B.h, B.k, r * r);
  return CURVEQ({ cat:"mx-vert", key:"vc", q:`The centre of a circle is the vertex of ${genPB(B)}. Its radius is ${r}. What is the equation of the circle?`, why:() => `The vertex is at ${axE(B.h)}, and ${putW(B, B.h)}. So the centre is ${PT0(B.h, B.k)}, and the circle is ${eK(K)}.`, pic2:() => picF(winF([[B.h - r, B.k - r], [B.h + r, B.k + r], [0, B.c]], { pad:1, min:[12, 12] }), [{ K:B.K, c:FCOL.g }, { K, c:FCOL.f }, { dots:[[B.h, B.k]], c:FCOL.in }], "The parabola and the circle") }, K, { slips:[[CIR(-B.h, B.k, r * r), "Check the sign of the vertex’s x."], [CIR(-B.h, -B.k, r * r), "The signs in the brackets are the other way round."], [CIR(B.h, B.c, r * r), `${vs(B.c)} is where the parabola crosses the ${yAx}. How high is its vertex?`], [CIR(B.h, 0, r * r), "Work out how high the vertex is as well."], [CIR(B.h, B.k, r), "The centre is right. The number on its own is the radius squared."]] });
}

/* ---------- a triangle in a parabola ---------- */
function mxTri(level){
  const B = pbOf("sketch", level === "sweet" ? "sweet" : level === "mild" ? "mild" : "medium", B => B.n === 2 && B.zr), w = B.z[1] - B.z[0], ar = w * Math.abs(B.k) / 2;
  return NUMQ({ cat:"mx-tri", key:"tri", q:`${genPB(B)} crosses the ${xAx} at A and B, and its vertex is V. What is the area of triangle ABV?`, why:() => `A and B are at ${EQ0(ratH(B.zr[0]))} and ${EQ0(ratH(B.zr[1]))}, so AB is ${vs(w)}. V is ${PT0(B.h, B.k)}, so the triangle is ${vs(Math.abs(B.k))} high. ${NW(`½ × ${vs(w)} × ${vs(Math.abs(B.k))} = ${vs(ar)}`)}.`, pic2:() => picF(winPB(B), [{ K:B.K, c:FCOL.f }, { poly:[[B.z[0], 0], [B.z[1], 0], [B.h, B.k]], c:FCOL.g, fill:.14 }, { dots:[[B.z[0], 0], [B.z[1], 0], [B.h, B.k]], names:["A", "B", "V"], c:FCOL.g }], "The triangle in the parabola") }, [F(ar, { slips:slipL(ar, [[2 * ar, "That is the rectangle round it. A triangle is half of that."], [-ar, "An area is positive."], [w * Math.abs(B.c) / 2, `${vs(B.c)} is where it crosses the ${yAx}. How far is the vertex from the ${xAx}?`]]) })], "@0@ square units");
}

/* ---------- level and upright lines that touch a circle ---------- */
function mxTan(level){
  const z = cenOf(level === "sweet" ? "sweet" : "mild", "rcen", z => z.a && z.b), { a, b, r2 } = z, r = Math.sqrt(r2), up = Math.random() < .5, c = up ? a : b, V = up ? X_ : Y_, hi = c + r, lo = c - r;
  return withS(NUMQ({ cat:"mx-tan", key:"tan" + up, calc:false, q:`Two ${up ? "upright" : "level"} lines only just touch the circle ${eK(CIR(a, b, r2))}. What are their equations?`, why:() => `The centre is ${PT0(a, b)} and the radius is ${vs(r)}. Go ${vs(r)} ${up ? "left and right" : "up and down"} from the centre: ${EQ0(`${V} = ${vs(lo)}`)} and ${EQ0(`${V} = ${vs(hi)}`)}.`, pic2:() => picF([-9, 9, -9, 9], [{ K:CIR(a, b, r2), c:FCOL.f }, { L:up ? UP(toR(lo)) : LN(0, lo), c:FCOL.g }, { L:up ? UP(toR(hi)) : LN(0, hi), c:FCOL.g }], "The circle and its two tangents", { sq:18 }) }, [F(lo, { neg:true, w:"co", al:"One line", slips:slipL(lo, [[-r, "That is for a circle centred at the origin."], [c - r2, `${vs(r2)} is the radius squared.`], [-c - r, "Check the sign of the centre."], [-c + r, "Check the sign of the centre."]]) }), F(hi, { neg:true, w:"co", al:"The other line", slips:slipL(hi, [[r, "That is for a circle centred at the origin."], [c + r2, `${vs(r2)} is the radius squared.`], [-c + r, "Check the sign of the centre."], [-c - r, "Check the sign of the centre."]]) })], `${V} = @0@ &nbsp;<span class="bw">and</span>&nbsp; ${V} = @1@`), { unord:true });
}

/* ---------- who am I? ---------- */
const WHOQ = [
  { l:0, e:"x² + y² = 16", c:["I am the same all the way round the origin.", "I cross each axis twice.", "I go through (4, 0)."], o:[["y = x² − 16", "It crosses the y-axis only once."], ["y = 4 − x", "It crosses each axis once."], ["x² + y² = 4", "It doesn’t go through (4, 0). Its radius is only 2."]] },
  { l:0, e:"y = x² − 4", c:["I have a lowest point, but no highest point.", "I cross the x-axis at −2 and 2.", "I go through (0, −4)."], o:[["y = 4 − x²", "It has a highest point."], ["y = x² + 4", "It never meets the x-axis."], ["x² + y² = 4", "It has a highest point as well."]] },
  { l:0, e:"y = x³", c:["I go down on the left and up on the right.", "I go through (0, 0).", "I go through (2, 8)."], o:[["y = 2x²", "It goes up on both sides."], ["y = 4x", "It fits all three, but it is a line, and a line isn’t steeper further out."], ["y = 3^x − 1", "On the left it gets close to a level line."]].filter(z => z[0] !== "y = 4x").concat([["y = −x³", "It goes up on the left."]]) },
  { l:1, e:"y = 6/x", c:["I am in two pieces.", "I never meet either axis.", "I go through (2, 3)."], o:[["y = −6/x", "It goes through (2, −3)."], ["y = 6 − x", "It is in one piece."], ["y = 6/x + 1", "It meets the x-axis."]] },
  { l:1, e:"y = 2^x − 1", c:["I get close to a level line, but only on the left.", "I go through (0, 0).", "I go through (3, 7)."], o:[["y = 2^x", "It goes through (0, 1)."], ["y = x² − x", "It goes up on both sides."], ["y = x³", "On the left it keeps going down."]] },
  { l:1, e:"y = 3 − x²", c:["I have a highest point.", "I am the same on both sides of the y-axis.", "I go through (2, −1)."], o:[["y = x² − 3", "It has a lowest point."], ["y = 3 − x³", "It has no highest point."], ["x² + y² = 3", "(2, −1) is outside it: 4 + 1 is 5."]] },
  { l:2, e:"(x − 3)² + y² = 9", c:["My highest point is 3 above the x-axis.", "I go through the origin.", "I touch the y-axis but I don’t cross it."], o:[["(x + 3)² + y² = 3", "Its radius isn’t 3."], ["x² + y² = 9", "The origin is its centre."], ["x² + (y − 3)² = 9", "It touches the x-axis, and its highest point is 6 up."]] },
  { l:2, e:"y = (x − 2)³", c:["I cross the x-axis only once.", "I go through (0, −8).", "Far to the left, I keep going down."], o:[["y = (x + 2)³", "It goes through (0, 8)."], ["y = x² − 8", "It crosses the x-axis twice."], ["y = −(x − 2)³", "Far to the left it goes up."]] },
  { l:2, e:"y = 6/(x − 2)", c:["I am in two pieces.", "I cross the y-axis at −3.", "I never meet the x-axis."], o:[["y = 6/x − 3", "It never meets the y-axis."], ["y = 6/(x + 2)", "It crosses the y-axis at 3."], ["y = −3 × 2^x", "It is in one piece."]] },
  { l:3, e:"y = 2^-x + 1", c:["Far to the right, I get close to 1.", "I go through (0, 2).", "I never meet the x-axis."], o:[["y = 2^x + 1", "Far to the right it goes up for ever."], ["y = 1/x + 1", "It never meets the y-axis."], ["y = 2 − x²", "Far to the right it goes down for ever."]] },
  { l:3, e:"x² + y² + 6x = 16", c:["My centre isn’t on the y-axis.", "I cross the x-axis at 2.", "My radius is 5."], o:[["x² + y² − 6x = 16", "It crosses the x-axis at 8 and −2."], ["x² + y² = 25", "Its centre is the origin."], ["x² + y² + 6x = 25", "Its radius is √34."]] }
];
function mxWho(level){
  const n = LVN[level], z = pick(WHOQ.filter(w => n === 0 ? w.l === 0 : n === 3 ? w.l > 1 : w.l === n || w.l === n - 1)), fix = t => t.replace(/x-axis/g, xAx).replace(/y-axis/g, yAx).replace(/\((−?\d+), (−?\d+)\)/g, (m, a, b) => PTH([+a.replace(MINUS, "-"), +b.replace(MINUS, "-")])), E0 = e => /\+ y² [+−] \d+x = /.test(e) ? genE(e) : eK(KQ(e));
  return MC({ cat:"mx-who", key:"who" + z.e, q:`Who am I?<span class="claim work">${z.c.map(c => `<span class="cl">${fix(c)}</span>`).join("")}</span>`, opts:[E0(z.e)].concat(z.o.map(o => E0(o[0]))), whys:[null].concat(z.o.map(o => fix(o[1]))), two:true, why:() => `All three clues fit ${E0(z.e)}.` });
}
const genE = e => { const m = e.match(/^x² \+ y² ([+−]) (\d+)x = (\d+)$/); return EQ0(`${X2} + ${Y2} ${m[1]} ${m[2]}${X_} = ${m[3]}`); };

/* ---------- two curves on one grid ---------- */
function mxPair(level){
  const sets = level === "mild" || level === "sweet" ? [["x² + y² = 25", "y = x² − 5", ["x² + y² = 5", "y = 5 − x²"]], ["y = x³", "y = x²", ["y = −x³", "y = −x²"]], ["y = 6/x", "y = 2x²", ["y = −6/x", "y = −2x²"]], ["x² + y² = 16", "y = 4 − x²", ["x² + y² = 4", "y = x² − 4"]]] : [["(x − 2)² + y² = 9", "y = (x − 2)²", ["(x + 2)² + y² = 9", "y = (x + 2)²"]], ["y = (x + 1)³", "y = 4/x", ["y = (x − 1)³", "y = −4/x"]], ["x² + (y + 1)² = 16", "y = 3 − 2x²", ["x² + (y − 1)² = 16", "y = 2x² − 3"]], ["y = 2^x − 3", "y = −x³", ["y = 2^-x − 3", "y = x³"]]], [a, b, [c, d]] = pick(sets), W = (p, q) => `${eK(KQ(p))} and ${eK(KQ(q))}`;
  return MC({ cat:"mx-pair", key:"pair" + a, pic:picF(W8, [{ K:KQ(a), c:FCOL.f }, { K:KQ(b), c:FCOL.g }], "Two graphs on a grid", SQ8()), q:"Which two equations could these be?", opts:[W(a, b), W(c, b), W(a, d), W(c, d)], whys:[null].concat([[c, b], [a, d], [c, d]].map(([p, q]) => { const bad = p === c ? c : d, good = p === c ? a : b, P = gridOn(KQ(good), winK([-7, 7, -7, 7])).find(t => !fitsK(KQ(bad), t)); return P ? `Test ${PTH(P)}, which is on one of the graphs. It doesn’t fit ${eK(KQ(bad))}.` : `Look at ${eK(KQ(bad))} again.`; })), two:true, why:() => `Test a point from each graph. ${[[a, FCOL.f], [b, FCOL.g]].map(([e]) => { const P = gridOn(KQ(e), winK([-7, 7, -7, 7])).find(t => t[0] || t[1]); return P ? `${PTH(P)} fits ${eK(KQ(e))}.` : ""; }).join(" ")}` });
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, do it
   without the steps, and give the reason; Spicy, exact answers, work
   backwards, and the places where a shortcut fails.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof skFence === "function") PLANS_Q.sk = {
  sweet:[skFence, skTwo, skZero, skHalf, skVert, skSk, skForm, skGraph, skSk2, skMis],
  mild:[skGlance, skZero, skHalf, skVert, skSk, skCount, skRead, skEq, skSk2, skMis],
  medium:[skFence, skZero, skHalf, skVert, skSk, skCount, ANY(skForm, skCoats), skEq, skSk2, skMis],
  spicy:[skUse, skZero, skHalf, skVert, skSk, skCount, ANY(skK, skCoats), skEq, skSk2, skMis]
};
if(typeof ccFar === "function") PLANS_Q.cc = {
  sweet:[ccFar, ccTest, ccRead, ccDraw, ccEq, pwDraw, pwSort, cvKind, cvWhich, ccMis],
  mild:[ccFar, ccTest, ccRead, ccDraw, ccEq, ccSq, pwDraw, pwMove, cvWhich, ccMis],
  medium:[ccWhy, ccTest, ccSq, ccDraw, ccEq, ccIs, pwDraw, cvFeat, cvWhich, ccMis],
  spicy:[ccRead, ccSq, ccEq, ccIs, pwDraw, pwMove, cvFeat, cvWhich, ccWhy, ccMis]
};
if(typeof mtRead === "function") PLANS_Q.mt = {
  sweet:[mtRead, mtLine, mtSteps, mtCheck, mtRead, mtStory, L_(mtSolve, "par"), mtPut, mtStory, mtMis],
  mild:[mtRead, L_(mtSolve, "par"), mtLine, mtStory, mtCheck, L_(mtSolve, "cir0"), mtPut, mtOther, L_(mtSolve, "par"), mtMis],
  medium:[L_(mtSolve, "par"), mtLine, mtStory, L_(mtSolve, "hyp"), mtPut, mtOther, L_(mtSolve, "cir0"), mtTouch, L_(mtSolve, "par"), mtMis],
  spicy:[L_(mtSolve, "cir"), mtLine, L_(mtSolve, "hyp"), mtTouch, mtStory, mtPut, L_(mtSolve, "par"), mtOther, L_(mtSolve, "cir0"), mtMis]
};
if(typeof exVals === "function") PLANS_Q.eh = {
  sweet:[exVals, exFeat, exDraw, L_(ehGraph, "exp"), exWay, hyVals, hyCmp, hyAsym, hyDraw, ehMis],
  mild:[exFeat, exDraw, ehMove, L_(ehGraph, "exp"), exStory, hyWhere, hyAsym, hyDraw, hyStory, ehMis],
  medium:[exFeat, exDraw, exEq, exBack, exStory, hyInt, hyDraw, hyEq, ehSort, ehMis],
  spicy:[exFeat, exX, exEq, exStory, L_(ehGraph, "hyp"), hyInt, exDraw, hyEq, hyStory, ehMis]
};
if(typeof mxPoint === "function") PLANS_Q.mx = { sweet:[mxPoint, mxWho, mxMove], mild:[mxPoint, mxWho, mxMove, mxPair], medium:[mxVert, mxTri, mxWho, ANY(mxPair, mxTan)], spicy:[mxVert, mxWho, mxTri, ANY(mxMove, mxTan), mxPair] };
const MIXPAT = { sweet:["sk", "cc", "mx", "mt", "eh", "cc", "mx", "mt", "sk", "eh"], mild:["cc", "sk", "mx", "mt", "eh", "sk", "mx", "mt", "cc", "eh"], medium:["sk", "mx", "cc", "mt", "mx", "eh", "cc", "mx", "mt", "eh"], spicy:["mx", "sk", "mt", "mx", "cc", "mx", "eh", "mt", "mx", "eh"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__NLP_DEBUG__) console.error(e); } } return last; };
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
  "sk-story":"The most you can make", "sk-two":"Two lines, multiplied", "sk-zero":"Where it crosses the x-axis", "sk-glance":"What you can see straight away", "sk-axis":"The axis of symmetry", "sk-vert":"Find the vertex", "sk-read":"Read the vertex form", "sk-forms":"What each form shows", "sk-count":"How many x-intercepts, and why", "sk-sketch":"Sketch the parabola", "sk-graph":"Which graph is it?", "sk-eq":"The equation of a parabola", "sk-use":"Parabolas in a story", "sk-mis":"Spot the mistake (parabolas)",
  "cc-far":"The same distance away", "cc-test":"Is the point on the circle?", "cc-read":"Centre and radius", "cc-eq":"The equation of a circle", "cc-draw":"Put the circle in place", "cc-sq":"Complete the square, twice", "cc-is":"Is it a circle?", "cc-why":"Where the equation comes from", "pw-draw":"Draw a power by hand", "pw-ends":"Odd or even powers", "pw-move":"A power that has moved", "cv-kind":"What sort of graph?", "cv-which":"Which equation could it be?", "cv-feat":"Features, from the equation", "cc-mis":"Spot the mistake (circles and powers)",
  "mt-count":"How many times do they meet?", "mt-read":"Where they meet, from the graph", "mt-solve":"Where they meet, with algebra", "mt-story":"Crossing a circle, in a story", "mt-line":"Which line misses, touches or cuts?", "mt-check":"Do they meet there?", "mt-other":"The other meeting point", "mt-touch":"A line that only just touches", "mt-put":"The equation they make together", "mt-mis":"Spot the mistake (meetings)",
  "ex-vals":"Values of an exponential", "ex-feat":"Where it crosses, and its asymptote", "ex-way":"Up or down?", "ex-draw":"Draw the exponential", "ex-eq":"The equation of an exponential", "ex-back":"A negative index", "ex-x":"Does it reach the x-axis?", "ex-story":"Exponentials in a story", "hy-vals":"Values of a hyperbola", "hy-cmp":"Compare two hyperbolas", "hy-where":"Which corners is it in?", "hy-asym":"The asymptotes of a hyperbola", "hy-draw":"Draw the hyperbola", "hy-int":"Where it crosses an axis", "hy-eq":"The equation of a hyperbola", "hy-story":"Hyperbolas in a story", "eh-graph":"Which graph is it? (exponentials, hyperbolas)", "eh-move":"Which way has it moved?", "eh-sort":"Compare the two kinds", "eh-mis":"Spot the mistake (exponentials, hyperbolas)",
  "mx-point":"One point, many curves", "mx-move":"A curve that has moved", "mx-vert":"A circle centred on a vertex", "mx-tri":"A triangle in a parabola", "mx-tan":"Lines that touch a circle", "mx-who":"Who am I?", "mx-pair":"Two curves on one grid"
};
const DESC = {
  sk:{ sweet:"A roll of fence, then two lines multiplied. Place the points and see the curve go through them. The teaching tool’s board is beside some questions.",
    mild:"Negative numbers, curves that open downwards, and an equation with no brackets.",
    medium:"A number in front of x², and how many x-intercepts there are. The steps on request.",
    spicy:"Exact answers with a √, curves that never meet the axis, and working backwards. The steps come only after you check." },
  cc:{ sweet:"Every place 5 km from a tower, then its equation. Odd and even powers, drawn from three points. The teaching tool’s board is beside some questions.",
    mild:"Centres with negative numbers, one or two squares to complete, and powers that are stretched or turned over.",
    medium:"Circles that are multiplied out, circles that aren’t circles, and what a graph is like before you draw it. The steps on request.",
    spicy:"Exact radii, fractions, diameters, and the equations that are easy to mix up. The steps come only after you check." },
  mt:{ sweet:"How many times do they meet? Then read where, and see the same answer in the algebra. The teaching tool’s board is beside some questions.",
    mild:"Say how many first, then solve. Parabolas, and circles centred at the origin.",
    medium:"Sketch it yourself, say how many, then solve. Hyperbolas as well, and lines that only just touch. The steps on request.",
    spicy:"Any circle, any gradient, and finding the line that touches. The steps come only after you check." },
  eh:{ sweet:"Values first, then asymptotes: the lines a curve gets close to and never reaches. Drag the graph into place. The teaching tool’s board is beside some questions.",
    mild:"Negative numbers, curves that have moved up, down, left or right, and tea that cools.",
    medium:"A negative index, the equation from the graph, and what the two kinds share. The steps on request.",
    spicy:"Work backwards in a story, exponentials that reach the axis and ones that can’t. The steps come only after you check." },
  mix:{ sweet:"Questions on parabolas, circles, exponentials and lines that meet curves, and two that mix them.",
    mild:"Any order, negative numbers, and curves that have moved.",
    medium:"Choose the idea yourself: a circle on a vertex, a triangle in a parabola. The steps on request.",
    spicy:"Two ideas at once, exact answers, and curves known only from their clues." }
};
const SUB = { sk:"Ten questions about parabolas: find the points that matter, and sketch the curve through them.", cc:"Ten questions about circles, powers and telling graphs apart.", mt:"Ten questions about a line and a curve: how many times do they meet, and where?", eh:"Ten questions about two kinds of curve that have asymptotes: lines they get closer and closer to, and never reach.", mix:"Ten questions from the whole of non-linear relationships." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.nonlinearPathQuiz.calc";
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
window.__NLQ__ = { readRoot, sameCv, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
