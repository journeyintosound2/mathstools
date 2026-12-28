/* =====================================================================
   LINEAR RELATIONSHIPS — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/linear-quiz/parts/*.js + the engines of the teaching
   tools Walk the Graph (ENG.wt), One Triangle, Three Questions (ENG.ot)
   and Start and Step (ENG.ss), cut and wrapped by
   tools/linear-quiz/engines.py. Fix an engine in its tool (or in
   tools/relate), then re-run tools/linear-quiz/build.py.

   Five pages, one engine (window.LRQ.scope): Reading Graphs (rg) ·
   Intervals on the Plane (ip) · Start and Step (ss) · Parallel and
   Perpendicular (pp) · Mixed (mix). Each runs Sweet to Spicy, ten
   questions. Stage 5: MA5-LIN-C-01, MA5-LIN-C-02 and, further on,
   MA5-LIN-P-01 and MA5-RAT-P-02; Reading Graphs also MA4-RAT-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   FIVE QUESTIONS COME BACK IN EVERY QUIZ (the series plan): Which graph?
   What stays the same? What does this number mean? Double x, and…? When
   does it stop making sense?

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"linear-mixed-student-quiz", title:"Linear Relationships: Mixed", short:"Mixed", mastery:"linear-mixed" }, window.LRQ || {});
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
ENG.ss = (function(HOOK){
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
  const STORE = "mmt.startStep.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"What stays the same?", 2:"For every", 3:"Add a start", 4:"Read it, draw it", 5:"Two lines" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", grad:"mix", order:true, form:"frac", pred:true, find:true, what:true };

  /* ---------------- tab 1: a number at every point ---------------- */
  /* f the number at (x, y) · h, b its name (HTML, board) · sum how it is worked out · L the line of all the v's · mid a point between two of them · vs the values to choose from */
  const OPS = {
    sum:{ f:(x, y) => x + y, h:`${LV("x")} + ${LV("y")}`, b:"~x~ + ~y~", sum:(x, y) => `${vs(x)} + ${vs(y)}`, L:v => LN(-1, v), mid:v => [2.5, v - 2.5], vals:[6, 7, 8, 9, 10], lo:2, hi:14 },
    diff:{ f:(x, y) => y - x, h:`${LV("y")} ${MINUS} ${LV("x")}`, b:"~y~ − ~x~", sum:(x, y) => `${vs(y)} ${MINUS} ${neg(x)}`, L:v => LN(1, v), mid:v => [2.5, v + 2.5], vals:[1, 2, 3, 4, 5], lo:-6, hi:8 },
    quo:{ f:(x, y) => x === 0 ? NaN : y / x, h:`${LV("y")} ÷ ${LV("x")}`, b:"~y~ ÷ ~x~", sum:(x, y) => `${vs(y)} ÷ ${neg(x)}`, L:v => LN(rat(v, 1), 0), mid:v => [2.5, 2.5 * v], vals:[2, 3, 4], lo:1, hi:5 },
    prod:{ f:(x, y) => x * y, h:`${LV("x")} × ${LV("y")}`, b:"~x~ × ~y~", sum:(x, y) => `${vs(x)} × ${vs(y)}`, L:() => null, mid:v => v === 20 ? [8, 2.5] : [5, v / 5], vals:[12, 18, 20, 24], lo:4, hi:36 },
    y:{ f:(x, y) => y, h:LV("y"), b:"~y~", sum:(x, y) => vs(y), L:v => LN(0, v), mid:v => [2.5, v], vals:[2, 3, 4, 5, 6, 7], lo:-4, hi:9 },
    x:{ f:x => x, h:LV("x"), b:"~x~", sum:x => vs(x), L:v => UP(v), mid:v => [v, 2.5], vals:[2, 3, 4, 5, 6, 7], lo:-4, hi:12 }
  };
  const TOPY = op => op === "prod" ? 12 : 10;
  /* the grid points that hold v, among those the class can see (x to 12, y to the top of the chart) */
  function hitsOf(op, v, X, Y){ const o = OPS[op], a = []; for(let x = 0; x <= (X == null ? 12 : X); x++) for(let y = 0; y <= (Y == null ? TOPY(op) : Y); y++){ const z = o.f(x, y); if(isFinite(z) && Math.abs(z - v) < 1e-9) a.push([x, y]); } return op === "x" ? a.sort((p, q) => p[1] - q[1]) : a; }

  /* ---------------- lines to draw and read ---------------- */
  const GW = [1, 2, 3, -1, -2, -3], GF = [[1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2], [1, 3], [-1, 3], [3, 4], [-3, 4]];
  function gradOf(o){ o = o || {}; const f = S.set.grad === "frac" || S.set.grad === "mix" && Math.random() < (o.f == null ? .4 : o.f); for(let i = 0; i < 50; i++){ const m = f ? rat(...pick(GF)) : rat(pick(GW), 1); if(!o.no1 || Math.abs(m.v) !== 1) return m; } return rat(2, 1); }
  const inWin = p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 6;
  /* a line whose start, and the next grid point it goes through on at least one side, are on the plane */
  function makeLine(o){
    o = o || {}; for(let i = 0; i < 400; i++){ const m = gradOf(o), c = rnd(o.c0 == null ? -4 : o.c0, o.c1 == null ? 5 : o.c1), L = LN(m, c); if(o.c && c === 0 || o.swap && (c === m.v || m.d !== 1)) continue; if(c === 0 && Math.random() < .7) continue; if(inWin([m.d, c + m.n]) && (m.d > 1 || inWin([2, c + 2 * m.n]))) return L; }
    return LN(2, 1);
  }
  const flipOf = L => !!(S.set.order && !L.k && L.c.n !== 0 && L.m.n !== 0 && Math.random() < .3);
  function makePick(){
    for(let i = 0; i < 200; i++){
      const L = makeLine({ c:true, f:.2 }), m = L.m, c = L.c.v; if(Math.abs(m.v) === Math.abs(c)) continue;
      const A = [["ok", L], ["swap", m.d === 1 && Math.abs(c) <= 4 ? LN(c, m) : LN(rat(m.d * Math.sign(m.n), Math.abs(m.n)), c)], ["neg", LN(rat(-m.n, m.d), c)], ["low", LN(m, -c)]];
      if(A.some((a, j) => A.some((b, k) => k > j && sameL(a[1], b[1])))) continue; return { kind:"pick", L, flip:flipOf(L), list:shuffle(A).map(([t, l]) => ({ t, L:l })) };
    }
    const L = LN(2, -3); return { kind:"pick", L, list:[{ t:"low", L:LN(2, 3) }, { t:"ok", L }, { t:"swap", L:LN(-3, 2) }, { t:"neg", L:LN(-2, -3) }] };
  }
  /* is P on the line? Off by a little, or with its two numbers the wrong way round */
  function makeOn(){
    for(let i = 0; i < 400; i++){
      const L = makeLine({ f:.2 }), x = pick([-3, -2, -1, 1, 2, 3, 4, 5]) * (L.m.d > 1 ? L.m.d : 1), y = yOf(L, x), t = pick(["on", "on", "off", "off", "swap"]); if(!isInt(y) || Math.abs(x) > 6) continue;
      let P = [x, y]; if(t === "off") P = [x, y + pick([1, -1, 2, -2])]; if(t === "swap"){ P = [y, x]; if(Math.abs(yOf(L, y) - x) < 1e-9) continue; }
      if(!inWin(P) || P[0] === 0 || !isInt(yOf(L, P[0])) || Math.abs(yOf(L, P[0])) > 6) continue; return { kind:"on", L, P, flip:flipOf(L) };
    }
    return { kind:"on", L:LN(2, -3), P:[4, 6] };
  }
  function makeTable(){ for(let i = 0; i < 200; i++){ const m = pick(S.set.grad === "frac" ? [[1, 2], [-1, 2], [3, 2], [-3, 2]] : [[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1]]), c = rnd(-3, 4), L = LN(rat(...m), c), xs = L.m.d === 2 ? [-4, -2, 0, 2, 4, 6] : [-2, -1, 0, 1, 2, 3]; if(c !== 0 && xs.every(x => Math.abs(yOf(L, x)) <= 8)) return { kind:"table", L, xs, flip:flipOf(L) }; } return { kind:"table", L:LN(2, 1), xs:[-2, -1, 0, 1, 2, 3] }; }

  /* ---------------- two lines ---------------- */
  const PG = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3]];
  const perpOf = m => rat(-m.d, m.n), sg = () => Math.random() < .5 ? 1 : -1;
  function makePar(){ for(let i = 0; i < 200; i++){ const m = gradOf(), a = rnd(-4, 1), b = a + rnd(3, 6); if(b <= 5 && Math.abs(m.v) <= 3) return { kind:"par", A:LN(m, b), B:LN(m, a) }; } return { kind:"par", A:LN(2, 3), B:LN(2, -1) }; }
  function makePerp(){ const w = S.set.grad === "whole" ? [[1, 1], [2, 1], [3, 1]] : S.set.grad === "frac" ? PG.filter(p => p[1] > 1) : PG, [n, d] = pick(w), m = rat(n * sg(), d); return { kind:"perp", A:LN(m, rnd(-1, 1)) }; }
  function makeKind(){
    for(let i = 0; i < 300; i++){
      const [n, d] = pick(PG.slice(0, 6).filter(p => S.set.grad === "whole" ? p[1] === 1 : S.set.grad === "frac" ? p[1] > 1 : true)), m = rat(n * sg(), d), t = pick(["par", "perp", "perp", "flipped", "minus", "near"]), c1 = rnd(-4, 4), c2 = rnd(-4, 4); if(c1 === c2 && t !== "perp") continue;
      const m2 = t === "par" ? m : t === "perp" ? perpOf(m) : t === "flipped" ? rat(m.d, m.n) : t === "minus" ? rat(-m.n, m.d) : rat(m.n + Math.sign(m.n) * m.d, m.d), A = LN(m, c1), B = LN(m2, c2); if(Math.abs(m2.v) > 4) continue;
      const X = crossOf(A, B); if(X && (Math.abs(X[0]) > 5.5 || Math.abs(X[1]) > 4.5)) continue; return { kind:"kind", t, A, B, flipB:flipOf(B) };
    }
    return { kind:"kind", t:"flipped", A:LN(2, 1), B:LN(rat(1, 2), -2) };
  }
  function makeEqn(){
    for(let i = 0; i < 400; i++){
      const rel = pick(["par", "perp"]), A = makeLine({ f:rel === "perp" ? .25 : .35 }), m = rel === "par" ? A.m : perpOf(A.m), c = rnd(-5, 5), L = LN(m, c); if(Math.abs(A.m.v) > 3 || Math.abs(m.v) > 3 || rel === "par" && c === A.c.v || c === 0) continue;
      const x = pick([1, 2, -1, -2, 3, -3]) * m.d, P = [x, yOf(L, x)]; if(!inWin(P) || Math.abs(x) > 6 || Math.abs(P[1]) > 5 || P[1] === yOf(A, x)) continue; return { kind:"eqn", rel, A, P };
    }
    return { kind:"eqn", rel:"perp", A:LN(2, -1), P:[4, 1] };
  }

  /* ---------------- the first question on each tab, and new ones ---------------- */
  const DEFQ = {
    1:() => ({ tab:1, kind:"chart", op:"sum", v:10 }), 2:() => ({ tab:2, kind:"story", id:"pay", m:25 }), 3:() => ({ tab:3, kind:"up", id:"taxi", m:3, c:4 }),
    4:() => ({ tab:4, kind:"read", L:LN(2, 1) }), 5:() => ({ tab:5, kind:"par", A:LN(2, 3), B:LN(2, -1) })
  };
  const storyOf = q => (q.tab === 2 ? EVERY : START).find(s => s.id === q.id);
  let lastId = "";
  const freshS = list => { const a = list.filter(s => s.id !== lastId), s = pick(a.length ? a : list); lastId = s.id; return s; };
  function makeQ(t, set){
    const m = (k, l) => k === "mix" ? pick(l) : k; let q;
    if(t === 1){ const op = m(set.k1, ["sum", "sum", "diff", "quo", "y", "x", "prod"]); q = { kind:"chart", op, v:pick(OPS[op].vals) }; }
    else if(t === 2){
      const k = m(set.k2, ["story", "story", "story", "down", "plain"]);
      if(k === "plain") q = { kind:"plain", m:pick(set.grad === "whole" ? [2, 3, 4] : [2, 3, 4, .5]) };
      else { const s = freshS(EVERY.filter(s => (s.m[0] < 0) === (k === "down"))); q = { kind:"story", id:s.id, m:pick(s.m) }; }
    }
    else if(t === 3){
      const k = m(set.k3, ["up", "up", "down", "down", "temp", "plain"]);
      if(k === "temp") q = { kind:"temp" };
      else if(k === "plain"){ let L; do L = makeLine({ c:true, no1:true }); while(Math.abs(L.c.v / L.m.v) > 7); q = { kind:"plain", L, flip:flipOf(L) }; }
      else { const s = freshS(START.filter(s => !!s.down === (k === "down"))), p = s.mc ? pick(s.mc) : [pick(s.m), pick(s.c)]; q = { kind:k, id:s.id, m:p[0], c:p[1] }; }
    }
    else if(t === 4){ const k = m(set.k4, ["read", "read", "draw", "draw", "table", "on", "pick"]); if(k === "pick") q = makePick(); else if(k === "on") q = makeOn(); else if(k === "table") q = makeTable(); else { const L = makeLine(k === "draw" ? {} : { c:Math.random() < .85 }); q = { kind:k, L, flip:k === "draw" && flipOf(L) }; } }
    else { const k = m(set.k5, ["par", "perp", "kind", "eqn", "eqn"]); q = k === "par" ? makePar() : k === "perp" ? makePerp() : k === "kind" ? makeKind() : makeEqn(); }
    return Object.assign(q, { tab:t });
  }
  /* everything a question needs that can be worked out from it */
  function derive(q){
    if(q.kind === "chart"){ const o = OPS[q.op], hits = hitsOf(q.op, q.v), L = o.L(q.v); return { o, hits, L, mid:o.mid(q.v), step:q.op === "x" || q.op === "prod" ? null : L.m.v }; }
    if(q.tab === 2){ const s = q.kind === "plain" ? null : storyOf(q), sm = Math.abs(q.m) < 1, X = q.kind === "plain" ? (sm ? 8 : 5) : s.X, a = sm ? 2 : 1; return { s, X, L:LN(rat(q.m, 1), 0), m:q.m, dn:q.m < 0, one:a, big:q.kind === "plain" && sm ? 6 : X >= 6 ? 4 : X === 5 ? 4 : 3 }; }
    if(q.kind === "temp") return { L:LN(rat(9, 5), 32), X:40, zero:-160 / 9 };
    if(q.tab === 3 && q.kind !== "plain"){ const s = storyOf(q), z = q.m < 0 ? -q.c / q.m : null, X = z != null ? Math.ceil(z) + (s.below ? 2 : 1) : s.X, L = LN(q.m, q.c); return { s, L, m:q.m, c:q.c, z, X, n:Math.min(z == null ? X : Math.floor(z), 6), a:X >= 10 ? 5 : 4 }; }
    if(q.kind === "plain") return { L:q.L, xi:r6(-q.L.c.v / q.L.m.v), base:LN(q.L.m, 0) };
    if(q.kind === "read" || q.kind === "draw"){ const L = q.L, m = L.m; let s = 1; if(!inWin([m.d, L.c.v + m.n]) ) s = -1; const P = [s * m.d, r6(L.c.v + s * m.n)], far = [2, 3, -1, -2, -3, 4].map(k => [k * m.d * s, r6(L.c.v + k * m.n * s)]).find(p => inWin(p)) || P; return { L, s, P, far, xi:m.n ? r6(-L.c.v / m.v) : null }; }
    if(q.kind === "table") return { L:q.L, dx:q.xs[1] - q.xs[0], rows:q.xs.map(x => [x, yOf(q.L, x)]) };
    if(q.kind === "on"){ const y = yOf(q.L, q.P[0]); return { L:q.L, y, d:r6(q.P[1] - y), ok:Math.abs(q.P[1] - y) < 1e-9 }; }
    if(q.kind === "pick") return { L:q.L, ok:"ABCD"[q.list.findIndex(l => l.t === "ok")] };
    if(q.kind === "par") return { A:q.A, B:q.B, gap:r6(q.A.c.v - q.B.c.v) };
    if(q.kind === "perp"){ const m2 = perpOf(q.A.m); return { A:q.A, B:LN(m2, q.A.c), P:[0, q.A.c.v] }; }
    if(q.kind === "kind"){ const p = r6(q.A.m.v * q.B.m.v); return { A:q.A, B:q.B, p, ok:eqR(q.A.m, q.B.m) ? "par" : Math.abs(p + 1) < 1e-6 ? "perp" : "no", X:crossOf(q.A, q.B) }; }
    if(q.kind === "eqn"){ const m = q.rel === "par" ? q.A.m : perpOf(q.A.m), B = { m, c:rat(r6(q.P[1] * m.d - m.n * q.P[0]), m.d) }; return { A:q.A, B, X:crossOf(q.A, B) }; }
    return {};
  }
  function okQ(q){
    const big = L => L && !L.k && (Math.abs(L.m.v) > 10 || Math.abs(L.c.v) > 12);
    if([q.L, q.A, q.B].some(big)) return { ok:false, msg:"Use a gradient from −10 to 10 and a start from −12 to 12." };
    if(q.tab === 4 && q.L && q.L.m && q.L.m.n === 0) return { ok:false, msg:"That line is level. Tab 1, y stays the same, is about level lines." };
    if(q.own && q.L && q.L.k) return { ok:false, msg:"That line is upright. Tab 1, x stays the same, is about upright lines." };
    return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  const STAGE4 = { on:false };
  function outcomeOf(q){
    if(STAGE4.on && q.kind === "table") return ["MA4-LIN-C-01", "Core: plot linear relationships on the Cartesian plane"];
    const A = "MA5-LIN-C-01", B = "MA5-LIN-C-02";
    if(q.tab === 1) return [A, q.op === "y" || q.op === "x" ? "Core: recognise and graph level and upright lines, including the axes" : "Core: recognise and graph equations of straight lines"];
    if(q.tab === 2) return [B, "Core: interpret the gradient; recognise linear relationships in real-life contexts"];
    if(q.tab === 3) return [B, "Core: interpret m and c in y = mx + c, in real-life contexts"];
    if(q.tab === 4) return q.kind === "table" || q.kind === "on" ? [A, q.kind === "on" ? "Core: determine whether a point lies on a line" : "Core: construct tables of values and graph linear relationships"] : [B, "Core: graph y = mx + c, and find a line’s equation from its graph"];
    return q.kind === "par" ? [A, "Core: explain that parallel lines have equal gradients"] : [B, "Core: parallel and perpendicular lines, and their equations"];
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


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  function stepsFor(add0, q, R, set){
    /* the right answer isn't always first: mixed up, but in the same order every time for the same question. Choices with an order of their own (rows, letters, yes and no) are left alone */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep && (!o.ask.hold || q.tab === 2 || q.tab === 3)) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    ({ chart:stepsChart, story:stepsEvery, up:stepsStart, down:stepsStart, temp:stepsTemp, read:stepsRead, draw:stepsDraw, table:stepsTable, on:stepsOn, pick:stepsPick, par:stepsPar, perp:stepsPerp, kind:stepsKind, eqn:stepsEqn, plain:q.tab === 2 ? stepsEvery : stepsLift })[q.kind](add, q, R, set);
  }
  const BL = x => `<b class="cStart">${x}</b>`, x_ = LV("x"), y_ = LV("y"), m_ = LV("m"), c_ = LV("c"), ups = v => v < 0 ? "down" : "up", Sm = m => m.n < 0 ? "goes down" : "goes up";
  /* a story's numbers, with their units */
  const YV = (s, v) => s && s.y.$ ? money(v) : vs(v), YU = (s, v) => !s ? vs(v) : s.y.$ ? money(v) : vs(v) + (s.y.s === "%" ? "%" : " " + (s.y.s || s.y.u)), XU = (s, x) => s ? `${vs(x)} ${x === 1 ? s.x.one : s.x.u}` : `${x_} = ${vs(x)}`, unH = (z, a) => `${a && z.a || z.n}${z.$ ? " ($)" : z.u && z.u !== z.n && !z.n.includes(z.u) ? ` (${z.u})` : ""}`;
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
  const rhsH = (L, o) => eqH(L, o).replace('<i class="lv">y</i> = ', "");
  /* the record, with the step between its rows */
  const recL = (rows, o) => recTable(rows, Object.assign({ hx:x_, hy:y_ }, o)), stepB = (r, p) => { const d = r6(r[1] - p[1]); return { h:signed(d).replace(/^(.)/, "$1 "), z:d === 0 }; };

  /* ---------------- tab 1: what stays the same? ---------------- */
  function stepsChart(add, q, R, set){
    const { op, v } = q, o = OPS[op], V = vs(v), one = op === "y" || op === "x", e34 = `${o.sum(3, 4)}`, r34 = vs(o.f(3, 4)), rule = `${o.h} = ${V}`, rows = (op === "prod" ? R.hits : R.hits.filter(p => op === "x" ? p[1] <= 5 : p[0] <= 6)).slice(0, 6);
    const tipC = { sum:`At every point of the grid, write ${o.h}. At (3, 4) that is 3 + 4 = 7.`, diff:`At every point of the grid, write ${o.h}. At (3, 4) that is 4 − 3 = 1.`, quo:`At every point of the grid, write ${o.h}. On the y-axis ${x_} is 0, and we can’t divide by 0, so those places are empty.`, prod:`At every point of the grid, write ${o.h}. It is the times table chart, turned over so that it counts up from the bottom.`, y:`At every point of the grid, write ${y_}: how far up it is, and nothing else. At (3, 4) that is 4.`, x:`At every point of the grid, write ${x_}: how far along it is, and nothing else. At (3, 4) that is 3.` }[op];
    add("chart", "A number at every point", tipC, { dur:2600, say:`At (3, 4)<br>${one ? `${o.h} = ${r34}` : op === "quo" ? `4 ÷ 3 = 1⅓` : `${e34} = ${r34}`}` });
    const P1 = one ? { lev:"a level line", up:"an upright line", sl:"a sloping line" } : { line:"a straight line", curve:"a curve", none:"no pattern" }, okP = op === "y" ? "lev" : op === "x" ? "up" : op === "prod" ? "curve" : "line";
    if(set.pred) add("pred", "Predict", `Think of all the points that say ${V}. Decide before you look for them.`, { ask:{ q:`What will the ${V}s make?`, hold:true, ok:okP, opts:Object.keys(P1).map(k => [k, cap(P1[k])]) } });
    if(set.find) add("find", `Find the ${V}s`, `Click every ${V} you can see. Next shows them all.`, { side:findCard, sideKey:"find", spot:"find" });
    add("all", `All the ${V}s`, "", { dur:1500, tipNow:() => `Every point here fits the same rule: ${rule}.${set.pred ? verdict("pred", P1, okP) : ` They make ${P1[okP]}.`}`, w:[SENT(`What stays the same: <span class="nw">${rule}</span>`), { h:recL(op === "x" ? rows.map(p => [p[1], p[0]]) : rows, op === "x" ? { hx:y_, hy:x_ } : {}), tab:true, until:"step" }] });
    const Q = { sum:["a", { a:"goes down 1", b:"goes up 1", c:"stays the same" }, { a:`Yes: 1 more for ${x_} means 1 less for ${y_}, or the total would change.`, b:`Then the total would go up by 2. It has to stay ${V}.`, c:`Then the total would go up. It has to stay ${V}.` }],
      diff:["a", { a:"goes up 1", b:"goes down 1", c:"stays the same" }, { a:`Yes: they go up together, so the difference stays ${V}.`, b:`Then they would be 2 closer together. The difference has to stay ${V}.`, c:`Then they would be closer together. The difference has to stay ${V}.` }],
      quo:["a", { a:`goes up ${V}`, b:"goes up 1", c:`is multiplied by ${V}` }, { a:`Yes: ${V}, ${2 * v}, ${3 * v}… The ${V} times table goes up ${V} at a time.`, b:`Look at the first two points: (1, ${V}) and (2, ${2 * v}).`, c:`From 1 to 2 it is, but not from 2 to 3: ${2 * v} becomes ${3 * v}. It goes up ${V} each time.` }],
      prod:["a", { a:"goes down, by less each time", b:"goes down by the same amount each time", c:"goes up" }, { a:`Yes: a big drop at first, then smaller and smaller ones. The step keeps changing.`, b:`Look at the sizes of the steps between the rows. They aren’t the same.`, c:`If both went up, ${x_} × ${y_} would be more than ${V}.` }],
      y:["a", { a:"stays the same", b:"goes up 1", c:`goes up ${V}` }, { a:`Yes: up 0 for every 1 across. The gradient is 0.`, b:`Then the points wouldn’t all be at a height of ${V}.`, c:`Then the points wouldn’t all be at a height of ${V}.` }],
      x:["a", { a:"stays the same", b:"goes up 1", c:"goes down 1" }, { a:`Yes: ${x_} is ${V} however far up you go. There is no going across, so the gradient is undefined.`, b:`Then the points wouldn’t all be ${V} along.`, c:`Then the points wouldn’t all be ${V} along.` }] }[op], stT = op === "prod" ? null : stepB;
    add("step", "From one to the next", op === "x" ? "Go up the points one at a time." : op === "prod" ? "Go along the points from left to right." : "Go along the points from left to right, 1 across at a time.", { dur:2200, ask:{ q:op === "x" ? `${y_} goes up 1. What does ${x_} do?` : op === "prod" ? `As ${x_} goes up, what does ${y_} do?` : `${x_} goes up 1. What does ${y_} do?`, ok:Q[0], opts:Object.keys(Q[1]).map(k => [k, "It " + Q[1][k]]), why:Q[2] }, w:[{ h:recL(op === "x" ? rows.map(p => [p[1], p[0]]) : rows, Object.assign(op === "x" ? { hx:y_, hy:x_ } : {}, { st:stepB })), tab:true }] });
    const [a, b] = R.mid, mt = `(${vs(a)}, ${vs(b)})`, ms = op === "y" ? `its height is ${V}` : op === "x" ? `it is ${V} along` : `${o.sum(a, b)} = ${V}`;
    add("join", "In between", `There are points between the grid points as well.`, { dur:1700, ask:{ q:`Does ${mt} fit the rule too?`, ok:"y", opts:[["y", "Yes"], ["n", "No"]], why:{ y:`Yes: ${ms}. So do all the points in between. Join them up.`, n:`Try it: ${ms}. It fits, and so do all the points in between.` } } });
    const eq = R.L ? eqH(R.L, { col:true }) : `<span class="nw eqn">${x_}${y_} = ${V}</span>`, tipE = { sum:`It goes on both ways: 12 + (−${vs(12 - v)}) = ${V} too. The equation is the rule, and its graph is every point that fits the rule.`, diff:`It goes on both ways. The equation is the rule, and its graph is every point that fits the rule.`, quo:`${y_} is always ${V} times ${x_}. Written that way it works at 0 as well: ${V} × 0 = 0, so the line goes through (0, 0).`, prod:`The step keeps changing, so this isn’t a line. It never reaches the axes, because 0 times anything is 0. The curve is called a hyperbola.`, y:`${x_} can be any number, so it isn’t in the equation. The line is level: parallel to the x-axis.`, x:`${y_} can be any number, so it isn’t in the equation. The line is upright: parallel to the y-axis.` }[op];
    add("eq", op === "prod" ? "Its equation" : "The equation of the line", tipE, { dur:2400, say:op === "sum" || op === "diff" ? `<span class="nw eqn">${rule}</span><br>is the same as<br>${eq}` : op === "quo" ? `<span class="nw eqn">${rule}</span><br>becomes<br>${eq}` : eq, w:[{ h:eq, ans:true }].concat(op === "prod" ? [SENT("Not a line: the step changes.")] : op === "x" ? [SENT("An upright line has no start and no step.")] : [SENT(`The ${BL("start")} is ${BL(vs(R.L.c.v))} and the ${`<b class="cStep">step</b>`} is ${O(vs(R.L.m.v))}.`)]) });
    if(set.what){
      const W = { sum:[`${o.h} = ${vs(v - 3)}`, "move", { move:"It moves, and is just as steep", less:"It gets less steep", not:"It isn’t a line any more" }, { move:`Yes: every ${y_} is 3 less, and the step is still −1.`, less:`The step is still −1, so it’s just as steep.`, not:`${y_} still goes down 1 every time, so it is still a line.` }],
        diff:[`${o.h} = 0`, "thru", { thru:"It goes through (0, 0)", lev:"It goes level", not:"There are no points" }, { thru:`Yes: (0, 0), (1, 1), (2, 2)… That is the line ${eqH(LN(1, 0))}. It’s just as steep.`, lev:`The step is still 1. The points are (0, 0), (1, 1), (2, 2)…`, not:`${y_} and ${x_} are the same: (1, 1), (2, 2), (3, 3)…` }],
        quo:[`${o.h} = ${vs(v + 1)}`, "steep", { steep:"It gets steeper", up:"It moves up", right:"It moves right" }, { steep:`Yes: up ${vs(v + 1)} for every 1 across. It still goes through (0, 0).`, up:`It still goes through (0, 0). Now it goes up ${vs(v + 1)} for every 1 across.`, right:`It still goes through (0, 0). Now it goes up ${vs(v + 1)} for every 1 across.` }],
        prod:[`${o.h} = ${vs(v / 2)}`, "in", { in:"A curve like it, closer to the axes", line:"A straight line", same:"The same curve" }, { in:`Yes: every ${y_} is half of what it was.`, line:`The steps still change: it is a curve again.`, same:`${R.hits[0][0]} × ${R.hits[0][1]} is ${V}, not ${vs(v / 2)}, so the points can’t be the same.` }],
        y:[`${y_} = 0`, "ax", { ax:"The x-axis", ay:"The y-axis", not:"There is no such line" }, { ax:`Yes: every point on the x-axis has a height of 0, so its equation is ${eqH(LN(0, 0))}.`, ay:`On the y-axis the height changes: (0, 1), (0, 2)… There it is ${x_} that is always 0.`, not:`Some points have a height of 0: (1, 0), (2, 0), (3, 0)… Where are they?` }],
        x:[`${x_} = 0`, "ay", { ay:"The y-axis", ax:"The x-axis", not:"There is no such line" }, { ay:`Yes: every point on the y-axis is 0 along, so its equation is ${eqH(UP(0))}.`, ax:`On the x-axis, ${x_} changes: (1, 0), (2, 0)… There it is ${y_} that is always 0.`, not:`Some points are 0 along: (0, 1), (0, 2), (0, 3)… Where are they?` }] }[op];
      add("what", "What if…?", one ? "One special line of this kind." : `The same rule with another number.`, { dur:1500, ask:{ q:one ? `Which line is <span class="nw eqn">${W[0]}</span>?` : `What if <span class="nw eqn">${W[0]}</span>?`, ok:W[1], opts:Object.keys(W[2]).map(k => [k, W[2][k]]), why:W[3] } });
    }
    add("live", "Explore", `Choose what stays the same, and its number. Which rules give a straight line? How can you tell?`, { dur:1000, side:chartCard, sideKey:"live" });
  }

  /* ---------------- tab 2: for every ---------------- */
  function stepsEvery(add, q, R, set){
    const s = R.s, m = q.m, a = R.one, y1 = r6(m * a), B = R.big, up = ups(m), M = Math.abs(m), Lh = eqH(R.L, { col:true }), nx = s ? s.x.n : LV("x"), ny = s ? s.y.n : LV("y"), pair = (x, sep) => s ? `${XU(s, x)} ${sep || "↔"} ${YU(s, r6(m * x))}` : `${x_} = ${vs(x)} ${sep || "↔"} ${y_} = ${vs(r6(m * x))}`;
    add("pair", s ? "Two things that go together" : "A double number line", `One line with two scales: ${nx} on one side, and ${ny} on the other. The zeros line up. ${s ? `Then ${XU(s, a)} is opposite ${YU(s, y1)}.` : `Then ${x_} = ${vs(a)} is opposite ${y_} = ${vs(y1)}.`}`, { dur:1800, say:pair(a), w:[{ h:pair(a), until:"step" }] });
    const k = B / a, ok = r6(y1 * k), ad = r6(y1 + (B - a) * (m < 0 ? 1 : 1)), th = a === 1 ? r6(y1 * (k - 1)) : B * 2, F = v => s ? YU(s, v) : vs(v);
    add("more", "Another pair", `Whatever you multiply by on one side, multiply by on the other.`, { dur:1700, ask:{ q:s ? `What goes with ${XU(s, B)}?` : `What is opposite ${x_} = ${vs(B)}?`, ok:"a", opts:[["a", F(ok)], ["b", F(ad)], ["c", F(th)]], why:{ a:`Yes: ${vs(B)} is ${vs(k)} times ${vs(a)}, so it goes with ${vs(k)} times ${F(y1)}.`, b:`That adds ${vs(B - a)} to both numbers. But every ${s ? s.x.one : vs(a)} brings another ${F(y1)}.`, c:a === 1 ? `That is ${vs(k - 1)} times ${F(y1)}. ${vs(B)} is ${vs(k)} times 1.` : `That doubles ${vs(B)}. The ${y_} numbers go up more slowly than the ${x_} numbers.` } }, w:[{ h:pair(B), gate:"more", until:"step" }] });
    const P = { zero:"a line from (0, 0)", high:"a line that starts higher up", curve:"a curve" };
    if(set.pred) add("pred", "Predict", `Next, the ${s ? s.y.a || ny : y_} scale stands up on its end. Each pair will become one point.`, { ask:{ q:"What will the points make?", hold:true, ok:"zero", opts:[["zero", "A line from (0, 0)"], ["high", "A line that starts higher up"], ["curve", "A curve"]] } });
    add("swing", "Stand it up", "", { dur:4200, lin:.03, tipNow:() => `Each pair of numbers is one point now: ${vs(a)} across and ${F(y1).replace(MINUS, "")} ${up}. Equal jumps along go with equal jumps ${up}, so the points are in a line.${verdict("pred", P, "zero")}` });
    if(!s) add("units", "Make the units the same length", `The two scales didn’t have the same units. Now 1 is the same length both ways, and the line shows how steep it really is.`, { dur:2400, say:`${cap(up)} ${O(ratT(absR(R.L.m)))} for every 1 across` });
    const rows = Array.from({ length:Math.min(R.X / a, 5) + 1 }, (_, i) => [i * a, r6(m * i * a)]);
    add("step", s ? `For every ${s.x.one}` : "For every 1 across", s ? `From each point to the next: ${XU(s, 1)} across and ${YU(s, M)} ${up}. The step never changes, so the points make a straight line.` : `From each point to the next: ${vs(a)} across and ${vs(Math.abs(y1))} ${up}. The step never changes, so the points make a straight line.`, { dur:2600, say:s ? `${cap(up)} ${O(YU(s, M))}<br>for every ${s.x.one}` : `${cap(up)} ${O(ratT(absR(R.L.m)))}<br>for every 1 across`, w:[{ h:recL(rows.map(r => [r[0], r[1], null, YV(s, r[1])]), { hx:s ? unH(s.x) : x_, hy:s ? unH(s.y, true) : y_, st:stepB }), tab:true }] });
    const wx = 2 * a, wy = r6(m * wx), add2 = LN(1, m), rv = `<span class="nw eqn">${x_} = ${numW(R.L.m)}${y_}</span>`;
    add("eq", "The equation", `Let ${x_} be ${s ? `the ${nx}` : "the number across"} and ${y_} ${s ? `the ${ny}` : "the number up"}.`, { ask:{ q:"Which equation says it?", ok:"a", opts:[["a", eqH(R.L)], ["b", eqH(add2)], ["c", rv]], why:{ a:`Yes: ${y_} is always ${s ? vs(m) : ratT(R.L.m)} times ${x_}. The number with ${x_} is the step: the gradient.`, b:`Try ${XU(s, wx)}: ${m < 0 ? `${vs(wx)} − ${vs(M)}` : `${vs(wx)} + ${vs(m)}`} = ${vs(r6(wx + m))}, but it goes with ${F(wy)}.`, c:`That says ${s ? `the ${nx} is ${vs(m)} times the ${ny}` : `${x_} is ${ratT(R.L.m)} times ${y_}`}. It is the wrong way round.` } }, w:[{ h:Lh, ans:true, gate:"eq" }, SENT(`${m_} = ${vs(m)} is the gradient${s ? `: ${s.per}` : ""}.`, { gate:"eq" })] });
    const x1 = a === 1 ? (B === 3 ? 2 : 2) : 2, x2 = 2 * x1;
    add("dbl", "Double it", `A question to ask about any relationship.`, { dur:1500, ask:{ q:`Double ${x_}. What happens to ${y_}?`, ok:"a", opts:[["a", "It doubles too"], ["b", "It goes up by 2"], ["c", "It stays the same"]], why:{ a:`Yes: ${s ? `${pair(x1, "is")}, and ${pair(x2, "is")}` : `${pair(x1, "gives")}, and ${pair(x2, "gives")}`}. It works because the line goes through (0, 0). We say that ${y_} is <b>proportional</b> to ${x_}.`, b:`Compare ${pair(x1, "with")} and ${pair(x2, "with")}.`, c:`Compare ${pair(x1, "with")} and ${pair(x2, "with")}.` } }, w:[SENT(`Double ${x_} and ${y_} doubles: ${y_} is proportional to ${x_}.`, { gate:"dbl" })] });
    add("live", "Explore", `Drag the purple marker along. Drag the end of the ${s ? s.y.a || ny : y_} scale to lay it down again and stand it up. What happens to the line when the step changes?`, { side:everyCard, sideKey:"live" });
  }
  const numW = r => r.d === 1 ? vs(r.n) : `${r.n < 0 ? MINUS : ""}${numH(r)}`;

  /* ---------------- tab 3: a start and a step, in a story ---------------- */
  function stepsStart(add, q, R, set){
    const { s, L, m, c, z, X } = R, dn = m < 0, M = Math.abs(m), Lh = eqH(L, { col:true }), F = v => YU(s, v), XY = `Let ${x_} be the ${s.x.n} and ${y_} the ${s.y.n}.`, n = R.n;
    const top = Math.max(c, c + m * X) * 1.12, lineO = (f, id, a) => [id, a, miniGraph({ win:[X, top], lines:[{ f, a:0, b:X, c:"#0d9488" }] })], cl = v => clamp(v, 0, top);
    const nm = { ok:"that one", zero:"the one that starts at 0", other:dn ? "the one that goes up" : "the one that goes down", curve:"the curve" };
    if(set.pred) add("pred", "Sketch it first", `What is it at the start? Then does it go up or down? By the same amount each time?`, { ask:{ q:"Which graph tells the story?", hold:true, ok:"ok", opts:shufBy(q, [lineO(x => cl(dn ? c * (1 - x / X) : c + m * x), "ok", dn ? "starts high and falls in a straight line" : "starts above zero and rises in a straight line"), lineO(x => dn ? c * x / X : (c + m * X) * x / X, "zero", "starts at zero and rises in a straight line"), lineO(x => dn ? cl(c * .35 + c * .55 * x / X) : c + (top * .75 - c) * (1 - x / X) - c * .5 * x / X, "other", dn ? "starts above zero and rises" : "starts high and falls"), lineO(x => dn ? c * Math.pow(1 - x / X, 2.4) : c + m * X * Math.pow(x / X, 2.6), "curve", "a curve")]) } });
    add("start", "The start", `Before any ${s.x.u} at all, ${y_} is ${F(c)}: ${s.start}.`, { dur:1500, say:`When ${x_} = 0,<br>${y_} = ${BL(YV(s, c))}`, w:[{ h:`${x_} = 0: ${y_} = ${BL(YV(s, c))}`, until:"step" }] });
    const rows = Array.from({ length:n + 1 }, (_, i) => [i, r6(c + m * i), null, YV(s, r6(c + m * i))]);
    add("step", "The step", "", { dur:3400, lin:.03, tipNow:() => `Every ${s.x.one} ${dn ? "takes away" : "adds"} ${F(M)}, so the graph goes ${ups(m)} by the same step every time.${verdict("pred", nm, "ok")}`, say:`${cap(ups(m))} ${O(F(M))}<br>for every ${s.x.one}`, w:[{ h:recL(rows, { hx:unH(s.x), hy:unH(s.y, true), st:stepB, start:true }), tab:true }] });
    add("join", "Join the dots?", `What could ${x_} be? Only whole numbers, or anything in between?`, { dur:1300, ask:{ q:"Should we join the dots?", ok:s.joined ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:(s.joined ? "Yes. " : "Not here. ") + s.why, n:(s.joined ? "Here we can. " : "Right. ") + s.why } } });
    const sw = LN(c, m), ad = LN(m + c, 0);
    add("rule", "The equation", `${XY} Begin with the start. Then add the step ${x_} times.`, { ask:{ q:"Which equation says it?", ok:"a", opts:shufBy(q, [["a", eqH(L)], ["b", eqH(sw)], ["c", eqH(dn ? LN(-m, c) : ad)]]), why:{ a:`Yes: the step goes with ${x_}, because it happens ${x_} times. The start is there once.`, b:`This has the start and the step the wrong way round: it would begin at ${YV(s, m)} and go up ${YV(s, c)} every time.`, c:dn ? `This one goes up ${YV(s, M)} every time. Taking away needs a negative step.` : `Try ${x_} = 0. This gives 0, but the start is ${F(c)}. The start only happens once.` } }, w:[{ h:`start + step × ${x_}`, gate:"rule" }, { h:Lh, ans:true, gate:"rule" }, SENT(`${m_} = ${O(vs(m))} is the step: the gradient, in ${s.per}.`, { gate:"rule" }), SENT(`${c_} = ${BL(vs(c))} is the start: the y-intercept.`, { gate:"rule" })] });
    if(!dn){
      add("lift", "What the start does", `Without the start it would be ${eqH(LN(m, 0))}, through (0, 0). The start lifts every point by ${F(c)}. The step is the same, so the line is just as steep.`, { dur:2400, say:`${eqH(LN(m, 0), { col:true })}<br>lifted by ${BL(YV(s, c))} is<br>${Lh}` });
      const a = R.a, y1 = c + m * a, y2 = c + 2 * m * a;
      add("dbl", "Double it?", `The dark part of each bar is the start. The orange part is all the steps.`, { dur:1500, ask:{ q:`${XU(s, a)}: ${F(y1)}. What about ${XU(s, 2 * a)}?`, ok:"a", opts:shufBy(q, [["a", F(y2)], ["b", F(2 * y1)], ["c", F(y1 + a)]]), why:{ a:`Yes: the start is there once, and only the part above it doubles: ${YV(s, c)} + ${YV(s, m * a)} becomes ${YV(s, c)} + ${YV(s, 2 * m * a)}.`, b:`That doubles the start as well. Only the part above the start doubles.`, c:`${XU(s, a)} more adds ${vs(a)} steps of ${F(m)}, not ${vs(a)}.` } }, w:[SENT(`Double ${x_} and only the part above the start doubles, so ${y_} is not proportional to ${x_}.`, { gate:"dbl" })] });
    } else {
      add("zero", "Down to zero", `Where does the line meet the x-axis?`, { dur:1700, ask:{ q:`When is ${y_} = 0?`, ok:"a", opts:shufBy(q, [["a", XU(s, z)], ["b", XU(s, c)], ["c", XU(s, r6(c + m))]].filter((o, i, A) => A.findIndex(p => p[1] === o[1]) === i)), why:{ a:`Yes: ${vs(c)} ÷ ${vs(M)} = ${vs(z)} steps. That is the x-intercept. It means that ${s.zero}.`, b:`${vs(c)} is the start. How many steps of ${vs(M)} does it take to use that up?`, c:`That takes one step away. How many steps until there is nothing left?` } }, w:[{ h:`0 = ${rhsH(L)}`, gate:"zero" }, { h:`${x_} = ${vs(c)} ÷ ${vs(M)} = <span class="cG">${vs(z)}</span>`, gate:"zero" }] });
      add("past", "And after that?", `A model is only good for as long as it matches the story.`, { dur:1200, ask:{ q:`Can the graph go on past ${XU(s, z)}?`, ok:s.below ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:(s.below ? "Yes. " : "") + s.stop, n:(s.below ? "" : "Right. ") + s.stop } } });
    }
    add("live", "Explore", `Drag the blue start up and down. Drag the orange point to change the step. What changes in the story? What changes in the equation?`, { side:startCard, sideKey:"live" });
  }
  /* the same order every time for the same question */
  function shufBy(q, a, salt){ let h = 7; for(const ch of JSON.stringify([q.id, q.m, q.c, q.L, q.v, q.tab, q.op, salt || 0])) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  /* ---------------- tab 3: °C and °F ---------------- */
  function stepsTemp(add, q, R, set){
    const Cu = v => `${vs(v)} °C`, Fu = v => `${vs(v)} °F`, C = LV("C"), Fh = LV("F"), eq = eqH(R.L, { col:true, x:"C", y:"F" });
    add("pair", "Two thermometers", `The same temperatures, on two scales. Water freezes at 0 °C, and that is 32 °F.`, { dur:1700, say:`${Cu(0)} ↔ ${BL(Fu(32))}`, w:[{ h:`${Cu(0)} ↔ ${BL(Fu(32))}`, until:"step" }] });
    add("every", "Equal jumps", `Every 10 °C along the bottom is 18 °F along the top. So every 1 °C goes with 1.8 °F.`, { dur:1900, say:`Every ${O("10 °C")} is ${O("18 °F")}`, w:[{ h:tabX([["10 °C", "18 °F", "÷ 10"], ["1 °C", "1.8 °F"]]), until:"step" }] });
    add("twice", "Twice as hot?", `10 °C is 50 °F, and 20 °C is 68 °F.`, { ask:{ q:"Is 20 °C twice as hot as 10 °C?", ok:"n", opts:[["y", "Yes: 20 is twice 10"], ["n", "No"]], why:{ n:`Right: in °F they are 68 and 50, and 68 isn’t twice 50. “Twice” only works when the zeros line up, and these don’t.`, y:`In °F they are 68 and 50, and 68 isn’t twice 50. The answer can’t depend on which thermometer you read.` } }, w:[SENT("The zeros don’t line up, so “twice as much” doesn’t work.", { gate:"twice", until:"ints" })] });
    const P = { zero:"a line from (0, 0)", high:"a line that crosses higher up", curve:"a curve" };
    if(set.pred) add("pred", "Predict", `Next, the °F scale stands up on its end.`, { ask:{ q:"What will the points make?", hold:true, ok:"high", opts:[["zero", "A line through (0, 0)"], ["high", "A line that crosses higher up"], ["curve", "A curve"]] } });
    add("swing", "Stand it up", "", { dur:4400, lin:.03, tipNow:() => `Equal jumps along go with equal jumps up, so it is a straight line. But 0 °C goes with 32 °F, so it crosses the F axis at 32.${verdict("pred", P, "high")}` });
    add("step", "Start and step", `At 0 °C the start is 32. Then up 18 for every 10 across, which is 1.8 for every 1.`, { dur:2400, say:`Start ${BL(32)}<br>Step ${O("1.8")}`, w:[{ h:recL([[0, 32], [10, 50], [20, 68], [30, 86], [40, 104]], { hx:"°C", hy:"°F", st:stepB, start:true }), tab:true }] });
    add("eq", "The equation", `${C} is the temperature in °C and ${Fh} is the same temperature in °F.`, { ask:{ q:"Which equation?", ok:"a", opts:[["b", eqH(LN(32, 1.8), { x:"C", y:"F" })], ["a", eqH(R.L, { x:"C", y:"F" })], ["c", eqH(LN(rat(9, 5), 0), { x:"C", y:"F" })]], why:{ a:`Yes: the step goes with ${C}, and the start is added once.`, b:`This starts at 1.8 and goes up 32 for every degree.`, c:`Try 0 °C: this gives 0 °F, but it should be 32 °F.` } }, w:[{ h:eq, ans:true, gate:"eq" }] });
    add("ints", "Opposite each zero", `Opposite 0 °C is 32 °F: that is the start, on the F axis. Opposite 0 °F is about −18 °C: that is where the line crosses the C axis.`, { dur:1600, say:`The two zeros are 32 °F apart. That gap is the <span class="nw">${BL("+ 32")}.</span>`, w:[SENT(`Crosses the F axis at ${BL("32")} and the C axis at about ${vs(-17.8)}.`)] });
    add("live", "Explore", `Drag the marker along the C axis. Is there a temperature with the same number on both thermometers?`, { side:tempCard, sideKey:"live" });
  }

  /* ---------------- tab 3: what does + c do? ---------------- */
  function stepsLift(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, C = vs(Math.abs(c)), dir = c < 0 ? "down" : "up", mT = ratT(absR(m)), sgn = c < 0 ? MINUS : "+", eq = eqH(L, { col:true, flip:q.flip }), P = { move:`it moves every point ${dir} ${C}`, steep:c < 0 ? "it makes the line less steep" : "it makes the line steeper", side:`it moves every point ${c < 0 ? "left" : "right"} ${C}` };
    add("base", "First, without a start", `${eqH(R.base)} goes through (0, 0), and ${m.n < 0 ? "down" : "up"} ${mT} for every 1 across.`, { dur:1900, say:eqH(R.base, { col:true }), w:[{ h:eqH(R.base, { col:true }), until:"lift" }] });
    if(set.pred) add("pred", "Predict", `Now the equation is ${eqH(L, { flip:q.flip })}.`, { ask:{ q:`What will the ${sgn} ${C} do?`, hold:true, ok:"move", opts:Object.keys(P).map(k => [k, cap(P[k].replace(/^it /, "").replace("moves", "move").replace("makes", "make"))]) } });
    add("lift", c < 0 ? "Down it goes" : "Up it goes", "", { dur:2600, tipNow:() => `Every ${y_} is ${C} ${c < 0 ? "less" : "more"} than it was, so the whole line moves ${dir} ${C}. The step is the same, so it is just as steep.${verdict("pred", P, "move")}`, say:eq, w:[{ h:eq, ans:true }] });
    add("start", "The start", `When ${x_} = 0, ${y_} = ${vs(c)}. That is where the line crosses the y-axis: the y-intercept.`, { say:`start ${BL(vs(c))}<br>step ${O(ratT(m))}`, w:[SENT(`${c_} = ${BL(vs(c))}, the y-intercept. ${m_} = ${O(ratH(m))}, the gradient.`)] });
    const xi = R.xi, xr = rat(-L.c.n * m.d, m.n * L.c.d);
    add("xint", "And the x-axis?", `On the x-axis, ${y_} is 0. So find the ${x_} that makes ${y_} = 0.`, { dur:1300, ask:{ q:"Where does it cross the <span class=\"nw\">x-axis</span>?", ok:"a", opts:shufBy(q, [["a", ratT(xr)], ["b", ratT(rat(-xr.n, xr.d))], ["c", vs(c)]].filter((o, i, A) => A.findIndex(p => p[1] === o[1]) === i)).map(([k, t]) => [k, `${x_} = ${t}`]), why:{ a:`Yes: put ${x_} = ${ratT(xr)} into the equation and ${y_} is 0. That is the x-intercept.`, b:`Try it: ${subH(L, -xi)} isn’t 0. Check the sign.`, c:`${vs(c)} is where it crosses the y-axis.` } }, w:[{ h:`0 = ${rhsH(L, { flip:q.flip })}`, gate:"xint" }, { h:`${x_} = <span class="cG">${ratH(xr)}</span>`, gate:"xint" }] });
    add("live", "Explore", `Drag the blue point to change the start, and the orange point to change the step. Which one changes how steep it is? Which one just moves it?`, { side:lineCard, sideKey:"live" });
  }

  /* ---------------- tab 4: read a graph ---------------- */
  const uniq = o => o.filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i);
  function stepsRead(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, [px, py] = R.P, run = Math.abs(px), h = Math.abs(m.n), way = m.n < 0 ? "down" : "up", eq = eqH(L, { col:true });
    add("start", "Find the start", `The start is where ${x_} = 0: on the y-axis.`, { ask:{ q:"Where does the line cross the <span class=\"nw\">y-axis</span>?", ok:"a", opts:shufBy(q, uniq([["a", vs(c)], R.xi != null && isInt(R.xi) && R.xi !== c ? ["x", vs(R.xi)] : ["n", vs(c === 0 ? 1 : -c)], ["o", vs(c + (m.v > 0 ? -1 : 1) * (c === 0 ? 2 : 1))]])), why:{ a:`Yes: the line goes through (0, ${vs(c)}). So ${c_} = ${vs(c)}.`, x:`That is where it crosses the x-axis. Look on the y-axis.`, n:`Look at the y-axis again: is it above or below 0?`, o:`Look at the y-axis again, and count up from 0.` } }, w:[{ h:`${c_} = ${BL(vs(c))}`, gate:"start" }] });
    const inv = rat(m.d * Math.sign(m.n), h), ng = rat(-m.n, m.d);
    add("step", "Find the step", m.d === 1 ? `From the start, go 1 ${R.s < 0 ? "back" : "across"}, then see how far ${R.s < 0 ? (m.n < 0 ? "up" : "down") : way} the line goes.` : `The line doesn’t meet a grid point 1 across, so go on to one that it does meet.`, { dur:2000, ask:{ q:"What is the gradient?", ok:"a", opts:shufBy(q, uniq([["a", ratH(m)], ["i", ratH(inv)], ["n", ratH(ng)]].concat(Math.abs(m.v) === 1 ? [["t", ratH(rat(2 * m.n, 1))]] : []))), why:{ a:`Yes: ${FR("rise", "run")} = ${FR(vs(m.n), vs(m.d))}${m.d === 1 ? ` = ${vs(m.n)}` : ""}. It goes ${way} ${ratT(absR(m))} for every 1 across.`, i:`That is run ÷ rise. The gradient is rise ÷ run: how far ${way} for every 1 across.`, n:`Read it from left to right. Does it go up or down?`, t:`Go 1 across from the start. How far does the line go?` } }, w:[{ h:`${m_} = ${FR("rise", "run")} = ${m.d === 1 ? `${FR(vs(m.n), 1)} = ` : ""}${O(ratH(m))}`, gate:"step" }] });
    const bad = m.d === 1 && c !== 0 && Math.abs(m.n) !== Math.abs(c) ? ["s", LN(c, m)] : ["g", LN(ng, c)], b2 = c === 0 ? ["p", LN(m, 1)] : ["c", LN(m, -c)];
    add("eq", "Write the equation", `The step goes with ${x_}, and the start is added on: ${y_} = ${m_}${x_} + ${c_}.`, { ask:{ q:"Which equation?", ok:"a", opts:shufBy(q, [["a", L], bad, b2]).map(([k, l]) => [k, eqH(l)]), why:{ a:`Yes: step ${ratT(m)}, start ${vs(c)}.`, s:`That starts at ${ratT(m)} and steps by ${vs(c)}. The start and the step are the wrong way round.`, g:`That one goes ${m.n < 0 ? "up" : "down"}. This line goes ${way}.`, c:`That one starts at ${vs(-c)}. This line starts at ${vs(c)}.`, p:`That one starts at 1. This line goes through (0, 0).` } }, w:[{ h:eq, ans:true, gate:"eq" }] });
    chkStep(add, q, R, L);
    add("live", "Your own line", `Drag the two points to make a line. Hide the equation, and let the class read it from the graph.`, { side:readCard, sideKey:"live" });
  }
  function chkStep(add, q, R, L){ const [x, y] = R.far; add("chk", "Check with another point", `A point is on the line when its two numbers fit the equation. Put in ${x_} = ${vs(x)} and see whether you get ${y_} = ${vs(y)}.`, { say:`${PT([x, y])}<br>${subH(L, x)} = ${GR(vs(y))} ✓`, w:[{ h:`${x_} = ${vs(x)}: ${subH(L, x)} = ${vs(y)} ✓` }] }); }

  /* ---------------- tab 4: draw a graph ---------------- */
  function stepsDraw(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, eq = eqH(L, { flip:q.flip }), eqC = eqH(L, { col:true, flip:q.flip }), way = m.n < 0 ? "down" : "up", h = Math.abs(m.n);
    add("p1", "Put in the start", `Click where ${eq} crosses the y-axis.`, { side:() => clickCard(1), sideKey:"p1", spot:"p1", w:[{ h:eqC }] });
    add("p2", "Use the step", "", { tipNow:() => { const a = S.votes.p1; return `${a ? (eqP(a, [0, c]) ? `Yes, it starts at ${PT([0, c])}.` : `It starts at ${PT([0, c])}, where ${x_} = 0.`) : `It starts at ${PT([0, c])}.`} From there, use the step to find another point. Click it.`; }, side:() => clickCard(2), sideKey:"p2", spot:"p2" });
    add("line", "Draw the line", "", { dur:2600, tipNow:() => { const b = S.votes.p2, fb = b && Math.abs(yOf(L, b[0]) - b[1]) < 1e-9 && b[0] !== 0; return `Start at ${vs(c)}. Then ${vs(m.d)} across, ${vs(h)} ${way}${m.d === 1 ? "" : `: a step of ${ratT(m)}`}.${b ? ` Your point: ${PT(b)}${fb ? " ✓" : b[0] === 0 ? ", but that is on the y-axis" : `. At x = ${vs(b[0])} the line is at ${ratT(rat(m.n * b[0] + c * m.d, m.d))}`}.` : ""}`; }, say:`start ${BL(vs(c))}<br>step ${O(ratT(m))}`, w:[SENT(`Start at ${BL(vs(c))}. For every ${vs(m.d)} across, go ${way} ${O(vs(h))}.`, { ans:true })] });
    chkStep(add, q, R, L);
    add("live", "Make this line", `Drag the two points until your line is the one in the card.`, { side:drawCard, sideKey:"live" });
  }

  /* ---------------- tab 4: from a table ---------------- */
  function stepsTable(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, eq = eqH(L, { flip:q.flip }), d = r6(m.v * R.dx), rows = R.rows, n = rows.length, zi = q.xs.indexOf(0), ex = rows[n - 1];
    add("fill", "Fill in the table", `Put each ${x_} into the equation to get its ${y_}. Each row is one point.`, { dur:n * 720, lin:.03, say:`${x_} = ${vs(ex[0])}:<br>${subH(L, ex[0])} = ${GR(vs(ex[1]))}`, w:[{ h:eq }, { h:() => recL(rows, { upto:isS(S.step, "fill") && S.pr < 1 ? Math.floor(S.pr * n * 1.02 + .2) : n }), tab:true, live:true, until:"same" }] });
    add("same", "What stays the same?", `Look down the ${y_} column, from each row to the next.`, { dur:1400, ask:{ q:`What does ${y_} do from row to row?`, ok:"a", opts:shufBy(q, uniq([["a", `goes ${ups(d)} ${vs(Math.abs(d))} every time`], ["b", `goes ${ups(c)} ${vs(Math.abs(c))} every time`], ["c", "is multiplied by the same number"]])).map(([k, t]) => [k, cap(t)]), why:{ a:`Yes: ${rows.slice(0, 4).map(r => vs(r[1])).join(", ")}… The step is always ${vs(d)}${R.dx > 1 ? ` for every ${R.dx} across` : ""}, so the points are in a straight line.`, b:`Work out one of them: from ${vs(rows[0][1])} to ${vs(rows[1][1])}.`, c:`Try it: ${vs(rows[zi][1])} and ${vs(rows[zi + 1][1])}, then ${vs(rows[zi + 1][1])} and ${vs(rows[zi + 2][1])}. It is what you add that stays the same.` } }, w:[{ h:recL(rows, { st:stepB, start:false, on:null }), tab:true, until:"zero" }] });
    add("zero", "Where is the start?", `The start is the ${y_} that goes with ${x_} = 0.`, { ask:{ keep:true, q:"Which row shows the start?", ok:"z", opts:[["f", `${x_} = ${vs(rows[0][0])}`], ["z", `${x_} = 0`], ["l", `${x_} = ${vs(ex[0])}`]], why:{ z:`Yes: (0, ${vs(c)}) is on the y-axis. The start is ${vs(c)}, the number on its own in the equation.`, f:`That is the first row of the table, but the graph starts counting at ${x_} = 0.`, l:`That is the last row of the table. The start is on the y-axis.` } }, w:[{ h:recL(rows, { st:stepB }).replace(/<tr class="">/g, (z => () => `<tr class="${z++ === zi ? "st0" : ""}">`)(0)), tab:true }] });
    add("join", "Join them", `Only ${n} points were worked out. The line shows all the others as well, in between and beyond.`, { dur:1700, say:eqH(L, { col:true, flip:q.flip }), w:[{ h:`${R.dx > 1 ? `${m_} = ${FR(vs(d), vs(R.dx))} = ${O(ratH(m))}` : `${m_} = ${O(ratH(m))}`}, &nbsp;${c_} = ${BL(vs(c))}`, ans:true }] });
    if(set.what){ const g = R.dx * 2, D = r6(m.v * g); add("what", "What if…?", `Another table of the same line.`, { dur:1300, ask:{ q:`Suppose ${x_} goes up by ${g} each time. What does ${y_} do?`, ok:"a", opts:shufBy(q, uniq([["a", `goes ${ups(D)} ${vs(Math.abs(D))}`], ["b", `still goes ${ups(d)} ${vs(Math.abs(d))}`], ["c", `goes ${ups(d)} ${vs(Math.abs(d) + R.dx)}`]])).map(([k, t]) => [k, cap(t)]), why:{ a:`Yes: twice as far across, so twice as far ${ups(d)}. The gradient is still ${ratT(m)}, so divide: ${vs(D)} ÷ ${g}.`, b:`That is for ${R.dx} across. Now each jump is ${g} across.`, c:`It is the same line, so the triangle keeps its shape: twice as far across, twice as far ${ups(d)}.` } }, w:[SENT(`Check how far ${x_} goes. Gradient = change in ${y_} ÷ change in ${x_}.`, { gate:"what" })] }); }
    add("live", "Your own line", `Drag the two points. Watch the table: what stays the same between its rows?`, { side:tableCard, sideKey:"live" });
  }

  /* ---------------- tab 4: is the point on the line? ---------------- */
  function stepsOn(add, q, R, set){
    const L = q.L, [x, y] = q.P, eq = eqH(L, { flip:q.flip }), W = { y:"yes", n:"no" }, d = R.d;
    if(set.pred) add("pred", "What do you think?", `No graph yet. How could you be sure?`, { ask:{ q:`Is P${PT(q.P)} on the line?`, hold:true, ok:R.ok ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]] }, w:[{ h:eq }] });
    add("sub", "Try its numbers", "", { tipNow:() => `Put ${x_} = ${vs(x)} into the equation. It gives ${y_} = ${vs(R.y)}, and P has ${y_} = ${vs(y)}. ${R.ok ? "They match, so P is on the line." : "They don’t match, so P isn’t on the line."}${verdict("pred", W, R.ok ? "y" : "n")}`, say:`${subH(L, x)} = ${R.ok ? GR(vs(R.y)) : `<b class="cM">${vs(R.y)}</b>`}<br>P is at ${vs(y)} ${R.ok ? "✓" : "✗"}`, w:(set.pred ? [] : [{ h:eq }]).concat([{ h:`${x_} = ${vs(x)}: ${subH(L, x)} = ${vs(R.y)}` }, SENT(R.ok ? `P has ${y_} = ${vs(y)} too: it is on the line.` : `P has ${y_} = ${vs(y)}, not ${vs(R.y)}: it isn’t on the line.`, { ans:true })]) });
    add("see", "See it on the graph", R.ok ? `The equation gives the height of the line at every ${x_}. At ${x_} = ${vs(x)} the line is exactly at P.` : `The equation gives the height of the line at every ${x_}. At ${x_} = ${vs(x)} the line is at ${vs(R.y)}, and P is ${vs(Math.abs(d))} ${d > 0 ? "above" : "below"} it.`, { dur:2000, say:R.ok ? "P is on the line." : `P is ${O(vs(Math.abs(d)))} ${d > 0 ? "above" : "below"} the line.` });
    add("live", "Explore", `Drag P. Find some points that are on the line. What do their numbers have in common?`, { side:onCard, sideKey:"live" });
  }

  /* ---------------- tab 4: which line is it? ---------------- */
  function stepsPick(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, eq = eqH(L, { flip:q.flip }), let_ = i => "ABCD"[i], W = Object.fromEntries(q.list.map((l, i) => [let_(i), "line " + let_(i)])), n1 = q.list.map((l, i) => [l, let_(i)]).filter(([l]) => l.L.c.v !== c).map(z => z[1]), n2 = q.list.map((l, i) => [l, let_(i)]).filter(([l]) => l.L.c.v === c && l.t !== "ok").map(z => z[1]), bw = q.list.find(l => l.L.c.v === c && l.t !== "ok");
    add("pred", "Which one is it?", `Click the line, or its letter.`, { ask:{ q:`Which line is ${eq}?`, hold:true, board:true, ok:R.ok, opts:q.list.map((l, i) => [let_(i), let_(i)]) }, w:[{ h:eq }] });
    add("start", "Check the start", `It has to cross the y-axis at ${vs(c)}. That rules out ${listAnd(n1)}.`, { dur:1300, say:`start ${BL(vs(c))}`, w:[SENT(`Start ${BL(vs(c))}: not ${listAnd(n1)}.`)] });
    add("step", "Check the step", n2.length ? `It has to go ${m.n < 0 ? "down" : "up"} ${ratT(absR(m))} for every 1 across. ${n2[0]} goes ${bw.L.m.n < 0 ? "down" : "up"} ${ratT(absR(bw.L.m))}.` : `It has to go ${m.n < 0 ? "down" : "up"} ${ratT(absR(m))} for every 1 across, and it does.`, { dur:1800, say:`step ${O(ratT(m))}`, w:[SENT(`Step ${O(ratH(m))}${n2.length ? `: not ${listAnd(n2)}` : ""}.`)] });
    add("eq", `It is line ${R.ok}`, "", { dur:1200, tipNow:() => `Start ${vs(c)} and step ${ratT(m)}: only line ${R.ok} has both.${verdict("pred", W, R.ok)} The other three each have one thing wrong.`, side:pickCard, sideKey:"eq", w:[{ h:`${eqH(L, { col:true, flip:q.flip })}`, ans:true }] });
  }

  /* ---------------- tab 5: parallel ---------------- */
  function stepsPar(add, q, R, set){
    const { A, B, gap } = R, m = A.m, way = m.n < 0 ? "down" : "up", W = { no:"never", r:"yes, a long way to the right", l:"yes, a long way to the left" };
    if(set.pred) add("pred", "Will they ever meet?", `The lines go on for ever in both directions.`, { ask:{ q:"Will these two lines ever meet?", hold:true, ok:"no", opts:[["no", "Never"], ["r", "Yes, a long way to the right"], ["l", "Yes, a long way to the left"]] }, w:[{ h:eqH(A) }, { h:eqH(B) }] });
    add("gap", "Measure the gap", `Straight up from one line to the other, at a few different places.`, { dur:2400, say:`The gap is always ${GR(vs(gap))}`, w:(set.pred ? [] : [{ h:eqH(A) }, { h:eqH(B) }]).concat([{ h:`<table class="grid2"><tr><th>${x_}</th><th>top line</th><th>bottom line</th><th>gap</th></tr>${gapXs(R).map(x => `<tr><td>${vs(x)}</td><td>${ratT(rat(r6(yOf(A, x) * m.d), m.d))}</td><td>${ratT(rat(r6(yOf(B, x) * m.d), m.d))}</td><td class="cG">${vs(gap)}</td></tr>`).join("")}</table>`, tab:true, until:"what" }]) });
    add("same", "Why it never changes", "", { dur:2000, tipNow:() => `Both lines go ${way} ${ratT(absR(m))} for every 1 across, so neither one ever catches up.${verdict("pred", W, "no")} Lines that never meet are parallel.`, say:`The same step: ${O(ratT(m))}`, w:[SENT(`Parallel lines have the same gradient: ${m_} = ${ratH(m)} for both.`, { ans:true })] });
    if(set.what){ const d = .1, far = r6(gap / d); add("what", "Nearly the same", `Change the bottom line’s gradient by just 0.1, to ${vs(r6(m.v + .1))}.`, { dur:1400, ask:{ q:"Will the two lines meet now?", ok:"y", opts:[["y", "Yes, somewhere"], ["n", "No, they still look parallel"]], why:{ y:`Yes: the gap of ${vs(gap)} gets 0.1 smaller for every 1 across. ${vs(gap)} ÷ 0.1 = ${vs(far)}, so they meet at ${x_} = ${vs(far)}.`, n:`They do look it, but the gap of ${vs(gap)} gets 0.1 smaller for every 1 across. They meet at ${x_} = ${vs(far)}. Check the gradients, not the picture.` } }, w:[SENT(`Not parallel unless the gradients are exactly the same.`, { gate:"what" })] }); }
    add("live", "Explore", `Drag the points on the purple line. When do the lines never meet? Where do they meet when they aren’t parallel?`, { side:twoCard, sideKey:"live" });
  }
  const gapXs = R => { const a = [-3, -1, 2, 4]; return a; };

  /* ---------------- tab 5: perpendicular ---------------- */
  function stepsPerp(add, q, R, set){
    const { A, B } = R, m = A.m, m2 = B.m, d = m.d, n = Math.abs(m.n), wA = m.n < 0 ? "down" : "up", wB = m2.n < 0 ? "down" : "up", one = Math.abs(m.v) === 1;
    add("tri", "A triangle on the line", `From ${PT(R.P)}: ${vs(d)} across, ${vs(n)} ${wA}. So the gradient is ${ratT(m)}.`, { dur:1900, say:`${m_}₁ = ${O(ratH(m))}`, w:[{ h:eqH(A) }, { h:`${m_}₁ = ${O(ratH(m))}` }] });
    const opt = uniq([["a", m2], ["r", rat(-m2.n, m2.d)], ["n", rat(-m.n, m.d)], ["s", m]].map(([k, r]) => [k, ratH(r)])), W = Object.fromEntries(opt);
    if(set.pred) add("pred", "Now a quarter turn", `Turn the line, and its triangle, a quarter turn about ${PT(R.P)}. Which way will the triangle’s sides go?`, { ask:{ q:"What will the new gradient be?", hold:true, ok:"a", opts:shufBy({ tab:5, m:m.v, c:A.c.v }, opt) } });
    add("turn", "Turn it", "", { dur:3000, lin:.04, tipNow:() => `What went across now goes up, and what went ${wA} now goes ${m.n < 0 ? "across to the right" : "across to the left"}. So the new line goes ${wB} ${vs(d)} for every ${vs(n)} across.${verdict("pred", W, "a")}`, say:`${m_}₂ = ${PU(ratH(m2))}`, w:[{ h:`${m_}₂ = ${PU(ratH(m2))}` }] });
    add("mult", "Multiply the gradients", one ? `Each one is the other turned upside down, with the sign changed. For 1 and −1, upside down looks the same.` : `The rise and the run swap places, and one of them changes sign. So the two fractions cancel, and what is left is −1.`, { say:`${ratH(m)} × ${m2.n < 0 ? `(${ratH(m2)})` : ratH(m2)} = ${GR("−1")}`, w:[{ h:`${m_}₁ × ${m_}₂ = ${ratH(m)} × ${m2.n < 0 ? `(${ratH(m2)})` : ratH(m2)} = −1`, ans:true }, SENT("Perpendicular lines: the product of the gradients is −1.")] });
    if(set.what) add("what", "One pair is different", `A level line and an upright line are perpendicular too.`, { dur:1500, ask:{ q:"Is the product of their gradients −1?", ok:"n", opts:[["y", "Yes, for every pair"], ["n", "No, not for this pair"]], why:{ n:`Right: the upright line has no gradient, so there is nothing to multiply. The rule is for every other pair.`, y:`The level line has a gradient of 0, but the upright line’s gradient is undefined. There is nothing to multiply.` } } });
    add("live", "Explore", `Drag the end of either line to turn them both. What happens to the two gradients? What stays the same?`, { side:perpCard, sideKey:"live" });
  }

  /* ---------------- tab 5: parallel, perpendicular or neither? ---------------- */
  const KIND = { par:"parallel", perp:"perpendicular", no:"neither" };
  function stepsKind(add, q, R, set){
    const { A, B, p, ok } = R, ea = eqH(A), eb = eqH(B, { flip:q.flipB }), mm = `${ratH(A.m)} × ${B.m.n < 0 ? `(${ratH(B.m)})` : ratH(B.m)}`;
    add("pred", "What do you think?", `No graph yet. Which part of each equation do you need?`, { ask:{ q:"Parallel, perpendicular or neither?", hold:true, ok, opts:[["par", "Parallel"], ["perp", "Perpendicular"], ["no", "Neither"]] }, w:[{ h:ea }, { h:eb }] });
    add("grad", "Read the gradients", q.flipB ? `The gradient is the number with ${x_}, wherever it is written.` : `The gradient is the number with ${x_}. The starts don’t matter here.`, { say:`${m_}₁ = ${O(ratH(A.m))}<br>${m_}₂ = ${PU(ratH(B.m))}`, w:[{ h:`${m_}₁ = ${O(ratH(A.m))}, &nbsp;${m_}₂ = ${PU(ratH(B.m))}` }] });
    const why = ok === "par" ? "The gradients are the same, so the lines are parallel." : ok === "perp" ? "The product is −1, so the lines are perpendicular." : q.t === "flipped" ? "One is the other turned upside down, but the sign has to change as well." : q.t === "minus" ? "Only the sign has changed. One also has to be the other turned upside down." : "The gradients aren’t the same, and their product isn’t −1.";
    add("test", "Test them", "", { tipNow:() => `${why}${verdict("pred", KIND, ok)}`, say:ok === "par" ? "The same gradient" : `${mm} = ${ok === "perp" ? GR("−1") : `<b class="cM">${ratT(rat(r6(A.m.n * B.m.n), A.m.d * B.m.d))}</b>`}`, w:[{ h:ok === "par" ? `${m_}₁ = ${m_}₂` : `${m_}₁ × ${m_}₂ = ${mm} = ${ratH(rat(r6(A.m.n * B.m.n), A.m.d * B.m.d))}` }, SENT(cap(KIND[ok]) + (ok === "no" ? ": they meet, but not at a right angle." : "."), { ans:true })] });
    add("see", "See them on the graph", ok === "par" ? `They go ${ups(A.m.n)} side by side and never meet.` : ok === "perp" ? "They meet at a right angle." : "They meet, but not at a right angle.", { dur:2000, say:cap(KIND[ok]) });
    add("live", "Explore", `Drag the points on the purple line. Make it parallel to the other line. Then make it perpendicular.`, { side:twoCard, sideKey:"live" });
  }

  /* ---------------- tab 5: find the equation ---------------- */
  function stepsEqn(add, q, R, set){
    const { A, B } = R, par = q.rel === "par", rel = par ? "parallel" : "perpendicular", [x, y] = q.P, m = B.m, c = B.c.v, k = Math.abs(x) / m.d, inv = rat(-A.m.d, A.m.n);
    add("see", "What we know", `The new line is ${rel} to ${eqH(A)} and goes through P${PT(q.P)}. A line needs a step and a start.`, { dur:1500, say:`${cap(rel)} to ${eqH(A)}, through P${PT(q.P)}`, w:[{ h:eqH(A), until:"start" }] });
    add("grad", "The step", par ? "Parallel lines have the same gradient." : "Perpendicular: the rise and the run swap places, and one of them changes sign.", { ask:{ q:"What is the new line’s gradient?", ok:"a", opts:shufBy({ tab:5, m:m.v, c:A.c.v, v:x }, uniq([["a", m], ["o", par ? inv : A.m], ["r", par ? rat(-A.m.n, A.m.d) : rat(A.m.d, A.m.n)], ["z", par ? rat(A.m.d, A.m.n) : rat(-A.m.n, A.m.d)]].map(([k, r]) => [k, ratH(r)]))), why:{ a:par ? `Yes: the same as ${eqH(A)}.` : `Yes: ${ratH(A.m)} × ${m.n < 0 ? `(${ratH(m)})` : ratH(m)} = −1.`, o:par ? "That would be perpendicular." : "That would be parallel.", r:par ? `Then one line would go up and the other down.` : `Turned upside down, yes, but the sign has to change too. The product has to be −1.`, z:par ? "Parallel lines have the same gradient. There is nothing to turn upside down." : "Only the sign has changed. Turn it upside down as well." } }, w:[{ h:`${m_} = ${O(ratH(m))}`, gate:"grad" }] });
    add("start", "The start", `From P, step back to the y-axis: ${vs(Math.abs(x))} ${x > 0 ? "back" : "across"} is ${k === 1 ? "one step" : `${vs(k)} steps`} of ${vs(m.d)} across and ${vs(Math.abs(m.n))} ${(m.n < 0) === (x > 0) ? "up" : "down"}.`, { dur:2400, ask:{ q:"Where does the new line cross the <span class=\"nw\">y-axis</span>?", ok:"a", opts:shufBy({ tab:5, m:m.v, c, v:y }, uniq([["a", vs(c)], ["y", vs(y)], ["w", vs(r6(y + m.v * x))]].concat(r6(y + m.v * x) === y ? [["b", vs(A.c.v)]] : []))), why:{ a:`Yes: ${c_} = ${vs(c)}.`, y:`That is P’s height. The start is where ${x_} = 0.`, w:`Check the direction: going ${x > 0 ? "back to the left" : "across to the right"}, does this line go up or down?`, b:"That is where the first line crosses." } }, w:[{ h:`${vs(y)} = ${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n > 0 ? vs(x) : neg(x)} + ${c_}`, gate:"start" }, { h:`${vs(y)} = ${vs(r6(m.v * x))} + ${c_}`, gate:"start" }, { h:`${c_} = ${BL(vs(c))}`, gate:"start" }] });
    add("eq", "Put them together", `Check with P: ${subH(B, x)} = ${vs(y)} ✓`, { dur:1700, say:eqH(B, { col:true }), w:[{ h:eqH(B, { col:true }), ans:true }] });
    add("live", "Explore", `Drag P. The new line has to stay ${rel}. What changes in its equation, and what doesn’t?`, { side:eqnCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PLANE: the chart (tab 1), and straight lines (tabs 3, 4 and 5)
     ===================================================================== */
  const CA = COL.tealD, CB = COL.times, CS = COL.start, CO = COL.step, CG = COL.ans;
  const liveOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].sideKey === "live"), spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot);
  const ROAM = { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 }, lw = () => Math.max(3.4, G.u * .23);
  const isDnl = q => q.tab === 2 || q.kind === "temp", isStory = q => q.kind === "up" || q.kind === "down";
  function winFor(k){
    const q = S.q, id = idAt(k);
    if(q.kind === "chart"){
      if(["eq", "what"].includes(id)) return q.op === "sum" || q.op === "prod" ? { x0:-4.5, x1:12.6, y0:-4.2, y1:11.4 } : { x0:-7, x1:8.5, y0:-5.6, y1:9.4 };
      const W = op => ({ x0:-1.45, x1:op === "prod" ? 12.7 : 10.7, y0:-1.4, y1:TOPY(op) + 1.25, ax:0, ay:0 });
      if(id === "live"){ const L = S.live, z = L ? L.z : 0, a = W(L ? L.op : q.op), b = { x0:-7, x1:12, y0:-5.6, y1:9.6 }; return z <= 0 ? a : z >= 1 ? b : Object.assign(mixW(a, b, z), { ax:lerp(0, .5, z), ay:lerp(0, .5, z) }); }
      return W(q.op);
    }
    if(q.kind === "table" && id !== "live") return winOf(S.R.rows, { pad:1.4, min:[9, 8] });
    if(q.kind === "plain" && id === "xint" && Math.abs(S.R.xi) > 7){ const c = Math.max(Math.abs(S.R.xi) * 1.15 + 1, Math.abs(q.L.c.v) + 1.5); return { x0:-c, x1:c, y0:-c * .8, y1:c * .8 }; }
    if(q.kind === "eqn" && S.R.X && Math.abs(S.R.B.c.v) > 6) return Object.assign({}, ROAM, { y0:Math.min(-6.3, S.R.B.c.v - 1.2), y1:Math.max(6.5, S.R.B.c.v + 1.2) });
    if((q.L || q.A) && [q.L, q.A, q.B, S.R.B].some(l => l && !l.k && Math.abs(l.c.v) > 6)){ const c = Math.max(...[q.L, q.A, q.B, S.R.B].map(l => l && !l.k ? Math.abs(l.c.v) : 0)) + 1.5; return { x0:-c, x1:c, y0:-c, y1:c }; }
    return ROAM;
  }
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ST[k].lin ? ease(seg(G.e, 0, .12)) : ease(seg(G.e, 0, .7))); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = isDnl(S.q) ? dnlF(k) : isStory(S.q) ? storyF(k) : planeNow(k); G.e = e; return F; }

  /* ---------------- tab 1: a number at every point ---------------- */
  const QF = v => { if(!isFinite(v)) return ""; const r = rat(Math.round(v * 60), 60), t = r.d === 1 ? vs(r.n) : r.d <= 4 && r.n < 120 ? ratT(r) : ""; return t; };
  function numsOf(F, op, o){
    o = o || {}; const s = F.s, fs = clamp(s * (s < 24 ? .5 : .42), 7.5, G.u * 1.1), f = OPS[op].f, x0 = Math.max(Math.ceil(F.x0 + .3), o.pos ? 0 : -99), x1 = Math.floor(F.x1 - .3), y0 = Math.max(Math.ceil(F.y0 + .3), o.pos ? 0 : -99), y1 = Math.floor(F.y1 - .3), skip = o.skip || (() => false); let h = "";
    const on = (x, y) => (x === 0 || y === 0) ? `<circle cx="${f1(F.X(x))}" cy="${f1(F.Y(y))}" r="${f1(s * .4)}" fill="#fff"/>` : "";
    for(let x = x0; x <= x1; x++) for(let y = y0; y <= y1; y++){ if(skip(x, y)) continue; const t = op === "quo" ? QF(f(x, y)) : vs(f(x, y)), a = o.t == null ? 1 : seg(o.t, (x + y) / 32, (x + y) / 32 + .16); if(!t || a <= 0) continue; h += on(x, y) + `<text x="${f1(F.X(x))}" y="${f1(F.Y(y) + fs * .35)}" font-size="${f1(fs * (t.length > 2 ? .84 : 1))}" text-anchor="middle" class="mt halo" fill="${COL.muted}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}>${t}</text>`; }
    return rawS("cnum", h, { o:o.o == null ? 1 : o.o, z:1 });
  }
  /* the numbers along the bottom and up the side, in a strip like the edges of a times table chart */
  function edgeS(sp, F, o){
    const s = F.s, fs = clamp(s * .44, 8, G.u * 1.12), a = F.X(-1.28), b = F.X(-.56), c = F.Y(-.56), d = F.Y(-1.24), z = G.u * .3, X = [], Y = [], T = (x, y, t, it) => `<text x="${f1(x)}" y="${f1(y + fs * .35)}" font-size="${f1(it ? fs * 1.15 : fs)}" text-anchor="middle" class="mt${it ? " it" : ""}" fill="#1e3a8a">${t}</text>`, tp = F.Y(Math.floor(F.y1 - .3)) , rt = Math.floor(F.x1 - .35);
    for(let x = 0; x <= rt; x++) X.push(x === rt ? T(F.X(x), (c + d) / 2, "x", true) : T(F.X(x), (c + d) / 2, x)); const top = Math.floor(F.y1 - .35); for(let y = 0; y <= top; y++) Y.push(y === top ? T((a + b) / 2, F.Y(y), "y", true) : T((a + b) / 2, F.Y(y), y));
    sp.push(rawS("edge", `<rect x="${f1(a)}" y="${f1(F.y + z)}" width="${f1(b - a)}" height="${f1(d - F.y - z)}" rx="${f1(z)}" fill="#e0e7ff"/><rect x="${f1(a)}" y="${f1(c)}" width="${f1(F.R - a - z)}" height="${f1(d - c)}" rx="${f1(z)}" fill="#e0e7ff"/>${X.join("")}${Y.join("")}`, { z:1, o:o == null ? 1 : o }));
  }
  /* a point that says the number we are looking for */
  function hitS(sp, F, p, t, o){ o = o || {}; const r = clamp(F.s * .42, 7, G.u * .95), P = F.P(p), k = "hit" + p[0] + "_" + p[1], c = o.c || CG; sp.push(rawS(k, `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="${c}" stroke="#fff" stroke-width="1.6"/><text x="${f1(P[0])}" y="${f1(P[1] + r * .38)}" font-size="${f1(r * (t.length > 2 ? .84 : 1.06))}" text-anchor="middle" class="mt" fill="#fff">${t}</text>`, { z:3, o:o.o == null ? 1 : o.o })); }
  /* the curve x × y = v, only the part on the plane */
  function curveS(sp, key, F, v, c, o){
    o = o || {}; const p = 4, seg1 = s => { const P = []; for(let i = 0; i <= 90; i++){ const x = s * Math.exp(lerp(Math.log(Math.max(.04, v / 60)), Math.log(60), i / 90)), Q = F.P([x, v / x]); if(Q[0] > F.x + p && Q[0] < F.R - p && Q[1] > F.y + p && Q[1] < F.B - p) P.push(Q); } return P; };
    [1, -1].forEach((s, i) => { const P = seg1(s), n = o.t == null ? P.length : Math.max(2, Math.ceil(P.length * o.t)); if(P.length > 1) sp.push(plS(key + (i ? "n" : ""), P.slice(0, n), c, { sw:o.sw || lw(), z:2, dash:o.dash, soft:true, o:o.o == null ? 1 : o.o })); });
  }
  function ruleS(sp, key, F, op, v, c, o){ if(op === "prod") curveS(sp, key, F, v, c, o); else lineS(sp, key, F, OPS[op].L(v), c, o); }
  const ruleT = (op, v) => op === "prod" ? `~x~~y~ = ${vs(v)}` : eqT(OPS[op].L(v), {});
  function labRule(sp, key, F, op, v, c, o){
    if(op !== "prod"){ eqLabS(sp, key, F, OPS[op].L(v), ruleT(op, v), c, o); return; }
    const fs = G.u * 1.02, h = ruleT(op, v), w = txW(h, fs), C = [1.12, 1.5, .8, 1.9].map(z => { const x = Math.sqrt(v) * z, P = F.P([x, v / x]); return { x:P[0] + w / 2 + G.u * .5, y:P[1] - G.u * .3, pen:0 }; }); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c, pri:5, alts:C.slice(1), z:3 }, (o || {}).fx || {})));
  }
  function sceneChart(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", v = S.votes[id], V = vs(q.v), op = q.op, H = R.hits.filter(p => p[0] < F.x1 - .2 && p[1] < F.y1 - .2), isH = (x, y) => Math.abs(OPS[op].f(x, y) - q.v) < 1e-9, get = (S.votes.find || {}).got || [];
    const zz = live ? (S.live || needLive()).z : 0, ch = live ? zz < 1 : ["card", "chart", "pred", "find", "all", "step"].includes(id); planeS(sp, F, ch ? { nums:zz > .5, names:zz > .5 } : {}); if(ch) edgeS(sp, F, 1 - seg(zz, 0, .5));
    if(id === "card"){ sp.push(numsOf(F, op, { pos:true })); return sp; }
    if(id === "chart"){
      sp.push(numsOf(F, op, { pos:true, t:e >= 1 ? null : seg(e, 0, .72) * 1.2 })); const t = seg(e, .7, 1);
      if(t > 0){ const a = F.P([0, 0]), b = F.P([3, 0]), c = F.P([3, 4]), r = clamp(F.s * .5, 8, u * 1.1), fx = { fi:[0, .01], soft:true }; sp.push(plS("w34", t < .5 ? [a, lerp2(a, b, t * 2)] : [a, b, lerp2(b, c, t * 2 - 1)], CB, Object.assign({ sw:Math.max(2.6, u * .17), dash:"6 5", z:2 }, fx))); if(t >= 1) sp.push(Object.assign({ t:"cir", k:"c34", x:c[0], y:c[1], r, c:CB, sw:3, z:3, o:1 }, { fi:[0, .01] })); }
      return sp;
    }
    if(id === "pred"){ sp.push(numsOf(F, op, { pos:true })); return sp; }
    if(id === "find"){
      sp.push(numsOf(F, op, { pos:true, skip:(x, y) => get.some(p => p[0] === x && p[1] === y) })); get.forEach(p => hitS(sp, F, p, V)); const w = S.votes.find && S.votes.find.last;
      if(w && !isH(w[0], w[1])){ const P = F.P(w), r = clamp(F.s * .46, 8, u); sp.push({ t:"cir", k:"miss", x:P[0], y:P[1], r, c:COL.red, sw:3, z:3, o:1 }); } return sp;
    }
    const dim = id === "all" ? .5 : id === "step" ? .3 : 0;
    if(dim) sp.push(numsOf(F, op, { pos:true, skip:isH, o:dim }));
    if(id === "all" || id === "step") H.forEach((p, i) => hitS(sp, F, p, V, id === "all" && !get.some(g => eqP(g, p)) ? { o:G.e < 1 ? seg(e, i / (H.length + 3), (i + 3) / (H.length + 3)) : 1 } : {}));
    if(id === "step"){
      const n = Math.min(H.length - 1, op === "quo" ? 4 : 5);
      if(op === "x"){ for(let i = 0; i < n; i++){ const t = seg(e, i / n, (i + 1) / n), a = F.P([q.v, i]), b = F.P([q.v, i + 1]); if(t > 0) sp.push(Object.assign(plS("st" + i, [a, lerp2(a, b, t)], CO, { sw:Math.max(3, u * .2), z:2, soft:true }), { fi:[0, .01] })); } }
      else if(op === "prod") for(let i = 0; i < n; i++){ const t = seg(e, i / n, (i + 1) / n); if(t <= 0) break; const a = H[i], b = H[i + 1], A = F.P(a), C = F.P([b[0], a[1]]), B = F.P(b), d = r6(b[1] - a[1]), fs = u * .92; sp.push(Object.assign(plS("st" + i, t < .5 ? [A, lerp2(A, C, t * 2)] : [A, C, lerp2(C, B, t * 2 - 1)], CO, { sw:Math.max(2.4, u * .16), z:2, soft:true }), { fi:[0, .01] })); if(t >= 1) sp.push(txS("stb" + i, C[0] + txW(vs(d), fs) / 2 + fs * .6, (C[1] + B[1]) / 2 + fs * .34, vs(d), { fs, c:CO, pri:6, alts:[{ x:C[0] + fs * .5, y:C[1] - fs * .5, pen:2 }] })); }
      else stairS(sp, "st", F, R.L, H[0][0], n, { t:e, ay:signed(R.L.m.v), ax:"1", all:F.s > u * 1.7 && op !== "y" });
      return sp;
    }
    if(id === "all") return sp;
    const dots = o => H.forEach(p => sp.push(dotS("d" + p[0] + "_" + p[1], F.P(p), CG, u * .3, { z:3, o:o == null ? 1 : o })));
    if(id === "join"){
      dots(); const M = F.P(R.mid); if(v != null) ruleS(sp, "rule", F, op, q.v, CA, {});
      ptS(sp, "mid", F, R.mid, { h:PT(R.mid), c:CB, off:op === "sum" || op === "prod" ? [1, -1] : op === "y" ? [0, -1] : [-1, -.4], r:u * .36 }); return sp;
    }
    if(id === "eq"){ dots(); ruleS(sp, "rule", F, op, q.v, CA, { t:e < 1 && IDX.join != null ? null : null }); labRule(sp, "lab", F, op, q.v, CA, {}); return sp; }
    if(id === "what"){
      const v2 = { sum:q.v - 3, diff:0, quo:q.v + 1, prod:q.v / 2, y:0, x:0 }[op]; ruleS(sp, "rule", F, op, q.v, v == null ? CA : COL.soft, {}); if(v == null) labRule(sp, "lab", F, op, q.v, CA, {});
      else { ruleS(sp, "rule2", F, op, v2, CB, { sw:lw() * 1.15 }); if(op === "y" || op === "x") eqLabS(sp, "lab2", F, OPS[op].L(0), ruleT(op, 0), CB, { at:[.86, .16, .74, .26], side:op === "y" ? 1 : -1 }); else labRule(sp, "lab2", F, op, v2, CB, {}); }
      return sp;
    }
    /* explore: any rule, any number */
    const L = S.live || needLive(), at = isInt(L.v), no = 1 - seg(L.z, 0, .6), nm = no > 0;
    if(nm) sp.push(numsOf(F, L.op, { pos:true, skip:(x, y) => at && Math.abs(OPS[L.op].f(x, y) - L.v) < 1e-9, o:.62 * no }));
    if(L.op !== "prod" || L.v > 0) ruleS(sp, "rule", F, L.op, L.v, CA, { o:.9 });
    else if(L.v === 0){ lineS(sp, "rule", F, LN(0, 0), CA, {}); lineS(sp, "rulen", F, UP(0), CA, {}); }
    if(at){ const a = []; for(let x = Math.ceil(F.x0 + .3); x < F.x1 - .3; x++) for(let y = Math.ceil(F.y0 + .3); y < F.y1 - .3; y++) if(Math.abs(OPS[L.op].f(x, y) - L.v) < 1e-9) a.push([x, y]); const q1 = p => p[0] >= 0 && p[1] >= 0; if(nm) a.filter(q1).forEach(p => hitS(sp, F, p, vs(L.v))); else a.forEach(p => sp.push(dotS("d" + p[0] + "_" + p[1], F.P(p), CG, u * .28, { z:3 }))); if(!nm && !(L.op === "prod" && L.v <= 0)) labRule(sp, "lab", F, L.op, L.v, CA, {}); /* on the chart the equation is in the card, so nothing covers the numbers */ }
    return sp;
  }

  /* ---------------- straight lines on the plane ---------------- */
  const HR = () => clamp(G.u * .55, 9, 15);
  /* where the orange handle of a line sits: a grid point (or the nearest thing to one) that is on the plane */
  function pOf(m, c, px){ const ok = x => x !== 0 && Math.abs(x) <= 7 && Math.abs(c + m.v * x) <= 6 && isInt((m.n * x) / m.d); if(px != null && ok(px)) return [px, r6(c + m.v * px)]; for(const k of [1, 2, 3, 4, 5, 6, 7]) for(const s of [1, -1]) if(ok(k * m.d * s) && (m.d > 1 || k > 1 || Math.abs(m.v) > 2)) return [k * m.d * s, r6(c + m.v * k * m.d * s)]; for(const s of [1, -1]) if(ok(m.d * s)) return [m.d * s, r6(c + m.n * s)]; const x = Math.abs(m.v) > 0 ? clamp((c > 0 ? -1 : 1) * 3 / m.v, -6, 6) : 3; return [r6(x), r6(c + m.v * x)]; }
  const liveL = () => { const L = needLive(); return { m:L.m, c:toR(L.c) }; };
  /* the start on the y-axis, blue; o.h the words */
  function startS(sp, F, c, o){ o = o || {}; ptS(sp, "S", F, [0, c], { h:o.h === false ? null : o.h || vs(c), c:CS, off:o.off || [-1, -.35], r:G.u * .4, o:o.o == null ? 1 : o.o, z:4, pri:7 }); }
  /* one triangle of the step: d across, n up */
  const stepTri = (sp, key, F, L, x0, o) => { const m = L.m, s = (o && o.s) || 1, a = [x0, yOf(L, x0)], b = [x0 + s * m.d, r6(yOf(L, x0) + s * m.n)], [p, r] = s > 0 ? [a, b] : [b, a]; triS(sp, key, F, p, r, Object.assign({ ax:vs(m.d), ay:vs(m.n), pri:6 }, o || {})); };
  function handlesS(sp, F, L, px, c2){ const c = L.c.v, p = pOf(L.m, c, px); sp.push(hdlS("hc", F.P([0, c]), c2 || CS, HR()), hdlS("hp", F.P(p), c2 || CO, HR())); return p; }
  function spotS(sp, F, key, p, ok, c){ if(!p) return; const P = F.P(p), u = G.u; sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:u * .62, c:ok == null ? COL.unk : ok ? CG : COL.red, sw:3, z:4, o:1 }); if(ok != null) sp.push(txS(key + "t", P[0] + u * 1.15, P[1] - u * .5, ok ? "✓" : "✗", { cls:"ui", fs:u * 1.1, c:ok ? CG : COL.red, pri:2, z:4, alts:[{ x:P[0] - u * 1.15, y:P[1] - u * .5 }, { x:P[0] + u * 1.15, y:P[1] + u * 1.2 }] })); }
  function sceneLine(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", v = S.votes[id]; planeS(sp, F);
    if(q.kind === "plain"){
      const L = q.L, c = L.c.v, B = R.base;
      if(id === "card") { lineS(sp, "base", F, B, COL.soft, {}); return sp; }
      if(id === "base"){ lineS(sp, "line", F, B, CA, { t:seg(e, .4, 1), from:0 }); stepTri(sp, "T", F, B, 0, { t:seg(e, 0, .6), s:1 }); eqLabS(sp, "lab", F, B, eqT(B, {}), CA, {}); return sp; }
      if(id === "pred"){ lineS(sp, "line", F, B, CA, {}); stepTri(sp, "T", F, B, 0, { o:.5 }); eqLabS(sp, "lab", F, B, eqT(B, {}), CA, {}); return sp; }
      if(id === "lift"){
        const t = ease(seg(e, .12, .9)), N = { m:L.m, c:{ v:c * t } }; lineS(sp, "base", F, B, COL.faint, {}); lineS(sp, "line", F, N, CA, {}); const w = clamp(Math.abs(6 / (L.m.v || 1)), 1.5, 5), xs = [-1, -.5, 0, .5, 1].map(z => r6(Math.round(w * z)));
        [...new Set(xs)].forEach((x, i) => { const a = F.P([x, L.m.v * x]), b = F.P([x, L.m.v * x + c * t]); if(Math.abs(L.m.v * x + c) < 6.4 && Math.abs(L.m.v * x) < 6.4 && dist(a, b) > u) sp.push(linS("up" + x, a, b, CS, { sw:Math.max(2.4, u * .15), z:3 })); });
        if(t >= 1){ const a = F.P([0, 0]), b = F.P([0, c]), fs = u; sp.push(txS("upt", a[0] + u * 1.1, (a[1] + b[1]) / 2 + fs * .34, `${c < 0 ? MINUS : "+"}${vs(Math.abs(c))}`, { fs, c:CS, pri:7, alts:[{ x:a[0] - u * 1.1, y:(a[1] + b[1]) / 2 + fs * .34 }] })); eqLabS(sp, "labB", F, B, eqT(B, {}), COL.muted, { pri:3 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {}); }
        return sp;
      }
      if(live){ const l = liveL(), L0 = needLive(); lineS(sp, "base", F, L, COL.faint, { dash:"8 7", sw:lw() * .7 }); lineS(sp, "line", F, l, CA, {}); if(l.m.n) stepTri(sp, "T", F, l, 0, { s:pOf(l.m, l.c.v, L0.px)[0] > 0 ? 1 : -1, mark:false }); handlesS(sp, F, l, L0.px); eqLabS(sp, "lab", F, l, eqT(l, {}), CA, {}); return sp; }
      lineS(sp, "line", F, L, CA, {}); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {});
      if(id === "start"){ startS(sp, F, c); stepTri(sp, "T", F, L, 0, { t:e, s:inWin([L.m.d, c + L.m.n]) ? 1 : -1 }); }
      if(id === "xint"){ startS(sp, F, c); const xr = rat(-L.c.n * L.m.d, L.m.n * L.c.d); if(v != null) ptS(sp, "X", F, [R.xi, 0], { h:ratT(xr), c:CG, off:[L.m.v > 0 ? 1 : -1, .8], r:u * .4 }); else { const P = F.P([R.xi, 0]); sp.push(txS("Xq", P[0], P[1] - u * .9, "?", { fs:u * 1.3, c:COL.unk, pri:8, alts:[{ x:P[0] + u, y:P[1] + u * 1.5 }] }), { t:"cir", k:"Xc", x:P[0], y:P[1], r:u * .55, c:COL.unk, sw:3, z:3, o:1 }); } }
      return sp;
    }
    if(q.kind === "read"){
      const L = q.L, c = L.c.v; if(live) return lineLive(sp, F, k);
      lineS(sp, "line", F, L, CA, {}); if(id === "card") return sp;
      if(id === "start"){ if(v != null) startS(sp, F, c, { h:PT([0, c]) }); else { const P = F.P([0, c]); sp.push({ t:"cir", k:"Xc", x:P[0], y:P[1], r:u * .6, c:COL.unk, sw:3, z:3, o:seg(e, .4, .9) }); } return sp; }
      startS(sp, F, c, id === "chk" ? { o:.6 } : {});
      if(id === "step") stepTri(sp, "T", F, L, 0, { t:e, s:R.s }); if(id === "eq"){ stepTri(sp, "T", F, L, 0, { s:R.s }); if(v != null) eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); }
      if(id === "step") ptS(sp, "P2", F, R.P, { c:CO, r:u * .32, o:seg(e, .7, .9) });
      if(id === "chk"){ eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); chkS(sp, F, L, R.far, e); }
      return sp;
    }
    if(q.kind === "draw"){
      const L = q.L, c = L.c.v, a = S.votes.p1, b = S.votes.p2; if(live) return makeLive(sp, F, k); if(id === "card") return sp;
      if(id === "p1"){ spotS(sp, F, "g1", a); return sp; } if(id === "p2"){ if(a && !eqP(a, [0, c])) spotS(sp, F, "g1", a); startS(sp, F, L.c.v); spotS(sp, F, "g2", b); return sp; }
      if(id === "line"){ const s0 = seg(e, .05, .2); startS(sp, F, c, { o:s0 }); stepTri(sp, "T", F, L, 0, { t:seg(e, .2, .62), s:R.s }); ptS(sp, "P2", F, R.P, { c:CO, r:u * .32, o:seg(e, .58, .66) }); lineS(sp, "line", F, L, CA, { t:seg(e, .64, 1), from:0 }); if(a) spotS(sp, F, "g1", a, eqP(a, [0, c])); if(b) spotS(sp, F, "g2", b, b[0] !== 0 && Math.abs(yOf(L, b[0]) - b[1]) < 1e-9); return sp; }
      lineS(sp, "line", F, L, CA, {}); startS(sp, F, c, { o:.6 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {}); chkS(sp, F, L, R.far, e); return sp;
    }
    if(q.kind === "table"){
      const L = q.L, rows = R.rows, n = rows.length; if(live) return lineLive(sp, F, k); if(id === "card") return sp;
      const shown = id === "fill" ? e * n * 1.02 + .2 : 99;
      rows.forEach((r, i) => { const t = clamp(shown - i, 0, 1); if(t <= 0) return; ptS(sp, "r" + i, F, r, { c:id === "zero" && v != null && r[0] === 0 ? CS : CA, r:u * (id === "zero" && v != null && r[0] === 0 ? .44 : .34), h:id === "fill" && (e >= 1 ? i === n - 1 : i === Math.floor(shown)) || id === "zero" && v != null && r[0] === 0 ? PT(r) : null, off:[L.m.v > 0 ? -1 : 1, -.4], o:e < 1 && id === "fill" ? seg(t, 0, .3) : 1 }); });
      if(id === "same"){ rows.slice(1).forEach((r, i) => { const a = rows[i], t = seg(e, i / n, (i + 1) / n), A = F.P(a), C = F.P([r[0], a[1]]), B = F.P(r); if(t > 0) sp.push(Object.assign(plS("st" + i, t < .5 ? [A, lerp2(A, C, t * 2)] : [A, C, lerp2(C, B, t * 2 - 1)], CO, { sw:Math.max(2.4, u * .16), z:1, soft:true }), { fi:[0, .01] })); }); if(e >= 1){ const a = rows[n - 2], r = rows[n - 1], C = F.P([r[0], a[1]]), B = F.P(r), t = signed(r6(r[1] - a[1])), fs = u * .95; if(v != null) sp.push(txS("stb", C[0] + txW(t, fs) / 2 + fs * .4, (C[1] + B[1]) / 2 + fs * .34, t, { fs, c:CO, pri:7 })); sp.push(txS("sta", (F.P(a)[0] + C[0]) / 2, C[1] + (L.m.v > 0 ? fs * 1.05 : -fs * .45), vs(R.dx), { fs, c:CO, pri:6 })); } }
      if(id === "join" || id === "what"){ lineS(sp, "line", F, L, CA, { t:id === "join" ? e : 1, from:0, z:1 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {}); }
      if(id === "what" && v != null){ const g = R.dx * 2, x0 = q.xs[1], D = r6(L.m.v * g); triS(sp, "T2", F, [x0, yOf(L, x0)], [x0 + g, yOf(L, x0 + g)], { ax:vs(g), ay:vs(D), c:CB, pri:8, mark:false }); }
      return sp;
    }
    if(q.kind === "on"){
      const L = q.L, Pq = live ? needLive().P : q.P, y = yOf(L, Pq[0]), on = Math.abs(Pq[1] - y) < 1e-9; if(id === "card" || id === "pred" || id === "sub"){ ptS(sp, "P", F, q.P, { h:PN("P", q.P), c:CB, off:[1, -1], r:u * .4 }); return sp; }
      lineS(sp, "line", F, L, CA, { t:id === "see" ? seg(e, .05, .6) : 1, from:0 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {});
      if(!on && Math.abs(y) < 9){ const a = F.P([Pq[0], y]), b = F.P(Pq), t = id === "see" ? seg(e, .6, .95) : 1; if(t > 0 && a[1] > F.y && a[1] < F.B){ sp.push(Object.assign(linS("d", a, lerp2(a, b, t), CO, { sw:Math.max(2.8, u * .18), z:3 }), { fi:[0, .01] }), dotS("Q", a, CA, u * .3, { z:4, o:t })); const tx = ratT(rat(Math.abs(r6((Pq[1] - y) * L.m.d)), L.m.d)); sp.push(txS("dt", a[0] + u * .9, (a[1] + b[1]) / 2 + u * .34, tx, { fs:u, c:CO, pri:6, o:t, alts:[{ x:a[0] - u * .9, y:(a[1] + b[1]) / 2 + u * .34 }] })); } }
      if(live){ (needLive().found || []).forEach((p, i) => sp.push(dotS("f" + p, F.P(p), CG, u * .28, { z:3 }))); sp.push(hdlS("hP", F.P(Pq), on ? CG : CB, HR())); const C = roundP(F.P(Pq), txW(PN("P", Pq), u * 1.02), u * 1.02, u * .7, [1, -1]); sp.push(txS("Pt", C[0].x, C[0].y, PN("P", Pq), { fs:u * 1.02, c:on ? CG : CB, pri:8, alts:C.slice(1), z:4 })); } else ptS(sp, "P", F, q.P, { h:PN("P", q.P), c:on ? CG : CB, off:[1, Pq[1] >= y ? -1 : 1], r:u * .4 });
      return sp;
    }
    if(q.kind === "pick"){
      const cs = ["#0f766e", "#6d28d9", "#be185d", "#1d4ed8"], c = q.L.c.v, m = q.L.m, pk = S.votes.pred, out = (l, i) => atS(k, "start") && l.L.c.v !== c || atS(k, "step") && l.t !== "ok";
      if(k === S.step && id === "pred" && !G.card) G.hits = q.list.map((l, i) => ({ v:"ABCD"[i], pts:clipL(F, l.L, 6) })).filter(h => h.pts);
      const ends = []; q.list.forEach((l, i) => { const gone = out(l, i), n = "ABCD"[i], sel = id === "pred" && pk === n; lineS(sp, "L" + i, F, l.L, cs[i], { o:gone ? .18 : 1, sw:lw() * (sel ? 1.6 : 1), pad:6 }); const E = clipL(F, l.L, 6); if(!E) return; const pt = [[E[1], E[0], .1], [E[0], E[1], .1], [E[1], E[0], .22], [E[0], E[1], .22]].map(([a, b, z]) => lerp2(a, b, z)).find(p => !ends.some(z => dist(p, z) < u * 2.4)) || E[1]; ends.push(pt); const r = u * .82; sp.push(rawS("n" + i, `<circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="${f1(r)}" fill="${sel ? COL.unk : cs[i]}" stroke="#fff" stroke-width="2"/><text x="${f1(pt[0])}" y="${f1(pt[1] + r * .4)}" font-size="${f1(r * 1.15)}" text-anchor="middle" class="ui" fill="#fff">${n}</text>`, { z:4, o:gone && id !== "eq" ? .35 : 1, keep:{ x0:pt[0] - r, x1:pt[0] + r, y0:pt[1] - r, y1:pt[1] + r } })); });
      if(atS(k, "start") && id !== "eq") startS(sp, F, c, { off:[-1, .2] }); if(id === "step") stepTri(sp, "T", F, q.L, 0, { t:e, s:inWin([m.d, c + m.n]) ? 1 : -1 }); return sp;
    }
    return sp;
  }
  /* a point of the line, checked: up from the x-axis to the line, then across */
  function chkS(sp, F, L, p, e){ const u = G.u, { ax, ay } = axAt(F), X = F.X(p[0]), P = F.P(p), a = seg(e, .1, .5), s = { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] }; if(a > 0) sp.push(plS("cu", [[X, ay], lerp2([X, ay], P, a)], CB, s)); chipS(sp, "cx", F, 0, p[0], vs(p[0]), CB, {}); ptS(sp, "C", F, p, { h:PT(p), c:CG, off:[L.m.v > 0 ? 1 : -1, .7], r:u * .4, o:seg(e, .5, .8) }); }
  /* read it, and from a table: a line to make with two points */
  function lineLive(sp, F){ const L0 = needLive(), l = liveL(), p = pOf(l.m, l.c.v, L0.px); lineS(sp, "line", F, l, CA, {}); if(l.m.n && !(S.q.kind === "table")) stepTri(sp, "T", F, l, 0, { s:p[0] > 0 ? 1 : -1, mark:false }); if(S.q.kind === "table") L0.xs.forEach((x, i) => { const y = yOf(l, x); if(Math.abs(y) <= 6.2) sp.push(dotS("t" + i, F.P([x, y]), CA, G.u * .3, { z:3 })); }); handlesS(sp, F, l, L0.px); if(!L0.hide) eqLabS(sp, "lab", F, l, eqT(l, {}), CA, {}); return sp; }
  function makeLive(sp, F){ const L0 = needLive(), l = liveL(), p = pOf(l.m, l.c.v, L0.px), ok = sameL(l, L0.goal); lineS(sp, "line", F, l, ok ? CG : CA, { sw:lw() * (ok ? 1.25 : 1) }); if(l.m.n) stepTri(sp, "T", F, l, 0, { s:p[0] > 0 ? 1 : -1, mark:false }); handlesS(sp, F, l, L0.px); return sp; }

  /* ---------------- two lines ---------------- */
  /* the square in the corner where two lines cross at a right angle */
  function cornerS(sp, F, P, m, o){ const a = F.P(P), v = unit2(a, F.P([P[0] + 1, P[1] + m])), n = [v[1], -v[0]], z = G.u * .8; sp.push(plS("ra", [[a[0] + v[0] * z, a[1] + v[1] * z], [a[0] + (v[0] + n[0]) * z, a[1] + (v[1] + n[1]) * z], [a[0] + n[0] * z, a[1] + n[1] * z]], CG, Object.assign({ sw:Math.max(2.4, G.u * .15), z:3, soft:true }, o || {}))); }
  function scenePair(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", v = S.votes[id], A = R.A; planeS(sp, F);
    const la = (o) => eqLabS(sp, "labA", F, A, eqT(A, {}), CA, Object.assign({ at:[.93, .84, .74, .1, .2, .62] }, o || {})), lb = (B, o) => eqLabS(sp, "labB", F, B, eqT(B, o || {}), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1 });
    if(q.kind === "perp") return scenePerp(sp, F, k);
    if(q.kind === "kind" && ["card", "pred", "grad", "test"].includes(id)) return sp;
    if(live && q.kind !== "eqn"){
      const L0 = needLive(), l = liveL(); lineS(sp, "A", F, A, CA, {}); lineS(sp, "B", F, l, CB, {}); const X = crossOf(A, l), pr = r6(A.m.v * l.m.v); handlesS(sp, F, l, L0.px, CB); la(); lb(l);
      if(X && !sameL(A, l)){ const P = F.P(X); if(P[0] > F.x + u && P[0] < F.R - u && P[1] > F.y + u && P[1] < F.B - u){ sp.push(dotS("X", P, Math.abs(pr + 1) < 1e-6 ? CG : COL.unk, u * .36, { z:4 })); if(Math.abs(pr + 1) < 1e-6) cornerS(sp, F, X, A.m.v); } } return sp;
    }
    if(q.kind === "par"){
      const what = id === "what", B = what ? { m:rat(r6((R.B.m.v + .1) * 1000), 1000), c:R.B.c } : R.B; lineS(sp, "A", F, A, CA, {}); if(what) lineS(sp, "B0", F, R.B, COL.faint, { dash:"8 7", sw:lw() * .7 }); lineS(sp, "B", F, what && e < 1 ? { m:{ v:lerp(R.B.m.v, B.m.v, e) }, c:B.c } : B, CB, {});
      if(id === "card") return sp; la(); if(!what) lb(B); else eqLabS(sp, "labB", F, B, `~y~ = ${vs(B.m.v)}~x~ ${B.c.v < 0 ? MINUS : "+"} ${vs(Math.abs(B.c.v))}`.replace(/ \+ 0$/, ""), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1 });
      if(id === "gap"){ const xs = gapXs(R).filter(x => Math.abs(yOf(A, x)) < 6.4 && Math.abs(yOf(B, x)) < 6.4); xs.forEach((x, i) => { const t = seg(e, i / (xs.length + .5), (i + 1) / (xs.length + .5)), a = F.P([x, yOf(B, x)]), b = F.P([x, yOf(A, x)]), fs = u * .95; if(t > 0) sp.push(Object.assign(linS("g" + i, a, lerp2(a, b, t), CG, { h0:true, sw:Math.max(2.8, u * .18), z:3 }), { fi:[0, .01] })); if(t >= 1) sp.push(txS("gt" + i, a[0] + u * .75, (a[1] + b[1]) / 2 + fs * .34, vs(R.gap), { fs, c:CG, pri:6, alts:[{ x:a[0] - u * .75, y:(a[1] + b[1]) / 2 + fs * .34 }, { x:a[0] + u * .75, y:(a[1] + b[1]) / 2 + fs * 1.3 }] })); }); }
      if(id === "same"){ const x0 = triX(A), x1 = triX(B); stepTri(sp, "TA", F, A, x0, { t:seg(e, 0, .6) }); stepTri(sp, "TB", F, B, x1, { t:seg(e, .4, 1) }); }
      return sp;
    }
    if(q.kind === "kind"){ const t = seg(e, 0, .5), z = seg(e, .4, .9); lineS(sp, "A", F, A, CA, { t, from:0 }); lineS(sp, "B", F, R.B, CB, { t:z, from:0 }); la(); lb(R.B, { flip:q.flipB }); if(R.X && R.ok === "perp") cornerS(sp, F, R.X, A.m.v, { o:seg(e, .85, 1) }); return sp; }
    /* find the equation */
    const Pq = live ? needLive().P : q.P, B = live ? eqnLive() : R.B, c = B.c.v; lineS(sp, "A", F, A, CA, {}); la();
    if(live){ lineS(sp, "B", F, B, CB, {}); lb(B); if(Math.abs(c) < 6.4) startS(sp, F, c, {}); sp.push(hdlS("hP", F.P(Pq), CB, HR())); const C = roundP(F.P(Pq), txW(PN("P", Pq), u * 1.02), u * 1.02, u * .7, [1, -1]); sp.push(txS("Pt", C[0].x, C[0].y, PN("P", Pq), { fs:u * 1.02, c:CB, pri:8, alts:C.slice(1), z:4 })); if(q.rel === "perp"){ const X = crossOf(A, B); if(X) cornerS(sp, F, X, A.m.v); } return sp; }
    ptS(sp, "P", F, q.P, { h:PN("P", q.P), c:CB, off:[q.P[0] > 0 ? 1 : -1, -1], r:u * .4 }); if(id === "card" || id === "see") return sp;
    if(id === "grad"){ if(v != null) stepTri(sp, "TB", F, B, q.P[0], { t:1, c:CB, s:inWin([q.P[0] + B.m.d, q.P[1] + B.m.n]) ? 1 : -1 }); return sp; }
    if(id === "start"){ const n = Math.round(Math.abs(q.P[0]) / B.m.d), dir = -Math.sign(q.P[0]); stairS(sp, "bk", F, B, q.P[0], n, { dx:dir * B.m.d, t:e, ax:vs(B.m.d), ay:vs(Math.abs(B.m.n)), on:0 }); if(v != null) startS(sp, F, c, {}); else { const S0 = F.P([0, c]); sp.push({ t:"cir", k:"Xc", x:S0[0], y:S0[1], r:u * .6, c:COL.unk, sw:3, z:3, o:seg(e, .85, 1) }); } return sp; }
    startS(sp, F, c, {}); lineS(sp, "B", F, B, CB, { t:e, from:0 }); lb(B); if(q.rel === "perp" && R.X) cornerS(sp, F, R.X, A.m.v, { o:seg(e, .8, 1) }); return sp;
  }
  /* an x where a triangle of the step sits well inside the plane */
  function triX(L){ const m = L.m, ok = [-1, 0, -2, 1, 2, -3, -4, 3, -5, 4].filter(x => Math.abs(yOf(L, x)) <= 5.6 && Math.abs(yOf(L, x) + m.n) <= 5.6 && x + m.d <= 7 && isInt(yOf(L, x))); return ok.length ? ok[0] : 0; }
  function scenePerp(sp, F, k){
    const q = S.q, R = S.R, id = idAt(k), u = G.u, e = G.e, live = id === "live", v = S.votes[id], { A, B, P } = R, m = A.m;
    if(live){
      const L = needLive(), [x, y] = L.v, up = [-y, x], a = [P[0] + x, P[1] + y], b = [P[0] + up[0], P[1] + up[1]], mk = (dx, dy) => dx === 0 ? UP(P[0]) : LN(rat(dy, dx), rat(P[1] * dx - dy * P[0], dx)), l1 = mk(x, y), l2 = mk(up[0], up[1]);
      lineS(sp, "A", F, l1, CA, {}); lineS(sp, "B", F, l2, CB, {}); if(x && y){ triS(sp, "T1", F, x > 0 ? P : a, x > 0 ? a : P, { ax:vs(Math.abs(x)), ay:vs(x > 0 ? y : -y), c:CA, mark:false }); triS(sp, "T2", F, up[0] > 0 ? P : b, up[0] > 0 ? b : P, { ax:vs(Math.abs(up[0])), ay:vs(up[0] > 0 ? up[1] : -up[1]), c:CB, mark:false }); }
      cornerS(sp, F, P, 0, { o:0 }); rightMark(sp, F, P, a, b, 1); sp.push(dotS("P", F.P(P), COL.ink, u * .32, { z:4 }), hdlS("ha", F.P(a), CA, HR()), hdlS("hb", F.P(b), CB, HR())); return sp;
    }
    lineS(sp, "A", F, A, CA, {}); if(id === "card") return sp; const d = m.d, n = m.n, C0 = [P[0] + d, P[1]], N0 = [P[0] + d, P[1] + n], rot = (p, t) => { const c = Math.cos(t), s = Math.sin(t), x = p[0] - P[0], y = p[1] - P[1]; return [P[0] + x * c - y * s, P[1] + x * s + y * c]; };
    sp.push(dotS("P", F.P(P), COL.ink, u * .34, { z:4 })); triS(sp, "T1", F, P, N0, { ax:vs(d), ay:vs(n), t:id === "tri" ? e : 1, c:CO, o:atS(k, "what") ? .5 : 1 }); if(id === "tri" || id === "pred"){ eqLabS(sp, "labA", F, A, eqT(A, {}), CA, {}); return sp; }
    if(id === "what"){ lineS(sp, "B", F, B, CB, { o:.35 }); if(v != null){ const Z = [P[0] - 4, P[1] < 0 ? P[1] - 3 : P[1] - 3].map(r6), z = [-4, clamp(P[1] > 0 ? -4 : 4, -5, 5)]; lineS(sp, "lev", F, LN(0, z[1]), CG, {}); lineS(sp, "upr", F, UP(z[0]), CG, {}); eqLabS(sp, "levt", F, LN(0, z[1]), eqT(LN(0, z[1]), {}), CG, { at:[.8, .7, .6, .9] }); eqLabS(sp, "uprt", F, UP(z[0]), eqT(UP(z[0]), {}), CG, { at:[.2, .8, .3, .7] }); rightMark(sp, F, z, [z[0] + 1, z[1]], [z[0], z[1] + 1], 1); } return sp; }
    const t = id === "turn" ? ease(seg(e, .08, .92)) * Math.PI / 2 : Math.PI / 2, T = [P, rot(C0, t), rot(N0, t)], col = CB;
    if(id === "turn" && t < Math.PI / 2 - 1e-6){ const a = F.P(P), dir = rot([P[0] + 1, P[1] + m.v], t), z = F.P(dir), w = unit2(a, z), L = Math.max(F.w, F.h) * 1.5, clip = segClip(F, [a[0] - w[0] * L, a[1] - w[1] * L], [a[0] + w[0] * L, a[1] + w[1] * L]); if(clip) sp.push(Object.assign(plS("B", clip, CB, { sw:lw(), z:2 }), { fi:[0, .01] })); }
    else lineS(sp, "B", F, B, CB, {});
    sp.push(Object.assign(pgS("T2f", T.map(p => F.P(p)), { fill:"rgba(109,40,217,.13)", c:CB, sw:Math.max(2.6, u * .17), z:2 }), { fi:[0, .02] }));
    if(t >= Math.PI / 2 - 1e-6){ rightMark(sp, F, P, N0, rot(N0, t), id === "turn" ? .99 : 1); const M = lerp2(F.P(P), F.P(T[1]), .5), Q = lerp2(F.P(T[1]), F.P(T[2]), .5), fs = u * .98, r1 = n > 0 ? 1 : -1; sp.push(txS("t2a", M[0] + r1 * (txW(vs(d), fs) / 2 + fs * .45), M[1] + fs * .34, vs(d), { fs, c:CB, pri:7, alts:[{ x:M[0] - r1 * (txW(vs(d), fs) / 2 + fs * .45), y:M[1] + fs * .34, pen:3 }] }), txS("t2b", Q[0], Q[1] - fs * .45, vs(Math.abs(n)), { fs, c:CB, pri:7, alts:[{ x:Q[0], y:Q[1] + fs * 1.02, pen:3 }] })); eqLabS(sp, "labA", F, A, eqT(A, {}), CA, {}); eqLabS(sp, "labB", F, B, eqT(B, {}), CB, { at:[.9, .1, .8, .2, .7, .3] }); }
    return sp;
  }
  function rightMark(sp, F, P, a, b, o){ const p = F.P(P), v = unit2(p, F.P(a)), w = unit2(p, F.P(b)), z = G.u * .8; sp.push(plS("rm", [[p[0] + v[0] * z, p[1] + v[1] * z], [p[0] + (v[0] + w[0]) * z, p[1] + (v[1] + w[1]) * z], [p[0] + w[0] * z, p[1] + w[1] * z]], CG, { sw:Math.max(2.4, G.u * .15), z:3, soft:true, o })); }
  /* the part of a segment that is on the plane */
  function segClip(F, A, B){ const p = 4, dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1; for(const [d, q, lo, hi] of [[dx, A[0], F.x + p, F.R - p], [dy, A[1], F.y + p, F.B - p]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); } return a < b ? [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]] : null; }

  /* =====================================================================
     A DOUBLE NUMBER LINE THAT OPENS INTO A GRAPH (tab 2, and °C and °F)
     One line with two scales, one on each side of it (28 Dec 2026). The y scale turns about its zero, from lying along the x scale to standing up. A pair of numbers stays joined: straight up from the
     bottom line and straight out from the top line meet in one point, and at every moment of the turn those points are in a straight line.
     ===================================================================== */
  /* what is on the lines: x from xa to xb, y = m x + c, a mark at every step of x */
  function dnlP(k){
    const q = S.q, R = S.R, id = idAt(k); if(q.kind === "temp"){ const live = id === "live"; return { m:1.8, c:32, xa:live ? -50 : id === "ints" ? -26 : -10, xb:40, dx:10, nx:"temperature in °C", ny:"temperature in °F", fy:v => vs(v), temp:true, live }; }
    const L = id === "live" ? needLive() : null, m = L ? L.m : R.m, s = R.s; return { m, c:0, xa:0, xb:R.X, dx:R.one, nx:s ? unH(s.x) : "~x~", ny:s ? unH(s.y) : "~y~", fy:v => YV(s, v), s, M0:R.m };
  }
  /* the place and the size of everything at step k: the turn th (0 to 90), ux pixels for 1 across, r how much longer 1 up is drawn than it was, X0, Y0 the zero of the bottom line, gap between the lines */
  function dnlRest(k, kb){   /* kb: another step whose place on the board to use */
    const id = idAt(k), P = dnlP(k), B = boxAt(kb == null ? k : kb), u = G.u, sgn = P.m < 0 ? -1 : 1, up = atS(k, "swing"), ya = Math.min(P.m * P.xa + P.c, P.m * P.xb + P.c, 0), yb = Math.max(P.m * P.xa + P.c, P.m * P.xb + P.c, 0), nW = Math.max(...[ya, yb, P.m * P.dx + P.c, P.m * 2 + P.c, P.m * P.dx * 3 + P.c].map(v => txW(P.fy(r6(Math.round(v * 100) / 100)), u * .84)), ...(id === "live" && !P.temp ? Array.from({ length:Math.round(P.xb * 2) + 1 }, (_, i) => txW(P.fy(r6(P.m * i / 2)), u * .95)) : [])) + u * 1.1;
    if(!up){ const pad = Math.max(nW * .5, u * 1.6), ux = Math.min((B.w - 2 * pad - u * 1.2) / (P.xb - P.xa), P.temp ? 99 : u * 7), W = ux * (P.xb - P.xa), gap = 0; return { th:0, ux, r:1, X0:B.x + (B.w - W) / 2 - P.xa * ux, Y0:B.y + B.h / 2, gap }; }
    const l = P.xa < 0 ? 0 : nW, t = u * 2.3, b = u * 3.1, w = B.w - l - u * 2, h = B.h - t - b, M = Math.abs(P.live || idAt(k) === "live" ? P.M0 || P.m : P.m), same = !P.s && !P.temp && (IDX.units == null || k >= IDX.units), H = yb - ya, kx = Math.max(P.xb, 0) - Math.min(P.xa, 0), r = same ? M : 1, per = r / M;
    const HM = idAt(k) === "live" && !P.temp ? Math.abs(P.M0) * P.xb : H, ux = Math.min(w / kx, h / (HM * per), P.temp || same ? 999 : u * 5.4), W = ux * kx, Hp = ux * per * HM; return { th:90, ux, r, X0:B.x + l + (w - W) / 2 - Math.min(P.xa, 0) * ux + (P.xa < 0 ? u : 0), Y0:sgn > 0 ? B.y + t + (h + Hp) / 2 + (P.temp ? ya * ux * per : 0) : B.y + t + (h - Hp) / 2 + u * .6, gap:0 };
  }
  function dnlG(k){
    const id = idAt(k); let g = dnlRest(k); const e = G.e;
    if(id === "live"){ const L = needLive(), z = clamp(L.th / 90, 0, 1); if(z < 1){ const g0 = dnlRest(IDX.pair, k), ez = sinD(L.th); g = { th:L.th, ux:lerp(g0.ux * (dnlP(IDX.pair).xb - dnlP(IDX.pair).xa) / (dnlP(k).xb - dnlP(k).xa), g.ux, ez), r:1 + (g.r - 1) * (g.r > 1 ? z * z * z : ez * ez), X0:lerp(g0.X0, g.X0, ez), Y0:lerp(g0.Y0, g.Y0, ez), gap:g0.gap * (1 - ez) }; } }
    if(e < 1 && k > 0 && (id !== "live" || S.live == null || S.live.th === 90)){ const a = dnlRest(k - 1), sw = id === "swing", t = ease(seg(e, 0, sw ? .46 : .8)), z = sw ? ease(seg(e, .12, .94)) : t; if(Math.abs(a.ux - g.ux) + Math.abs(a.X0 - g.X0) + Math.abs(a.Y0 - g.Y0) + Math.abs(a.th - g.th) > .02) g = { th:lerp(a.th, g.th, z), ux:lerp(a.ux, g.ux, t), r:lerp(a.r, g.r, z), X0:lerp(a.X0, g.X0, t), Y0:lerp(a.Y0, g.Y0, t), gap:a.gap * (1 - z) }; }
    return g;
  }
  const cosD = a => a === 90 ? 0 : Math.cos(a * Math.PI / 180), sinD = a => Math.sin(a * Math.PI / 180);
  /* the places of a pair: bot on the bottom line, top on the top line, pt where they meet */
  function dnlAt(g, P){
    const s = P.m < 0 ? -1 : 1, k = P.c / P.m, C = cosD(g.th), Z = sinD(g.th), Ox = -k * g.ux * C, Oy = g.gap;
    return { s, O:[g.X0 + Ox, g.Y0 - s * Oy], dir:[C, -s * Z], out:[-Z, -s * C], along:x => { const D = (x + k) * g.r * g.ux; return [g.X0 + Ox + D * C, g.Y0 - s * (Oy + D * Z)]; }, bot:x => [g.X0 + x * g.ux, g.Y0], pt:x => [g.X0 + x * g.ux, g.Y0 - s * (Oy + (g.th < .5 ? 0 : g.ux * (x * (g.r - C) + k * (g.r - C * C)) / Z))] };
  }
  /* the graph as a plot, once the line is standing up */
  function dnlF(k){ const P = dnlP(k), g = dnlG(k), M = Math.abs(P.m), sy = g.r * g.ux / (Math.abs(idAt(k) === "live" ? P.M0 || P.m : P.m)), xa = Math.min(P.xa, 0), a = P.m * P.xa + P.c, b = P.m * P.xb + P.c, ya = Math.min(a, b, 0), yb = Math.max(a, b, 0, idAt(k) === "live" && P.M0 > 0 ? P.M0 * P.xb : 0), F = plotF({ x:g.X0 + xa * g.ux, y:g.Y0 - yb * sy, w:(P.xb - xa) * g.ux, h:Math.max(1, (yb - ya) * sy) }, { x0:xa, x1:P.xb, y0:ya, y1:yb }); F.s = F.sx; return F; }
  function sceneDnl(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, P = dnlP(k), v = S.votes[id], live = id === "live", L = live ? needLive() : null; G.rc = null;
    const g = dnlG(k), A = dnlAt(g, P), st = g.th > 89.9, fs = u * .88, s = A.s, M0 = P.M0 || P.m, k0 = P.c / P.m;
    /* in Explore the numbers up the side stay where they are when the step changes */
    /* Mt: how much y there is in each 1 across, measured along the y line. Standing up it is the step the graph was drawn for, lying down it is the step now, so that every pair is opposite */
    const free = live && !P.temp, Mt = free ? lerp(P.m, M0, sinD(g.th) ** 2) : P.m, odd = free && Math.abs(P.m - M0) > 1e-9, sy = g.r * g.ux / Math.abs(M0), yAt = y => A.along((y - P.c) / Mt);
    const xs = []; for(let x = Math.ceil(P.xa / P.dx - 1e-9) * P.dx; x <= P.xb + 1e-9; x += P.dx) xs.push(r6(x));
    const F = dnlF(k), on = x => id === "card" ? true : id === "pair" ? (q.kind === "temp" ? x === 0 : x === 0 || x === P.dx) : id === "more" ? (x === 0 || x === P.dx || x === R.big) : true, fx = { fi:[0, .01] };
    /* light squares once it is a graph */
    const go = live ? seg(g.th, 60, 90) : atS(k, "swing") ? (id === "swing" ? seg(g.th, 60, 90) : 1) : 0;
    if(go > 0){ let m = ""; xs.forEach(x => { m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; }); const ys = P.temp ? ticks(F.y0, F.y1, 20) : xs.map(x => r6(M0 * x)); ys.forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; }); sp.push(rawS("sq", `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`, { z:0, o:go })); }
    /* the two lines */
    const xe = u * .9, b0 = A.bot(Math.min(P.xa, 0)), b1 = A.bot(P.xb), ln = (key, a, b, c, neg) => sp.push(linS(key, neg ? [a[0] - (b[0] - a[0]) / (dist(a, b) || 1) * xe, a[1] - (b[1] - a[1]) / (dist(a, b) || 1) * xe] : a, [b[0] + (b[0] - a[0]) / (dist(a, b) || 1) * xe, b[1] + (b[1] - a[1]) / (dist(a, b) || 1) * xe], c, { h0:!!neg, sw:Math.max(2.6, u * .17), z:2 }));
    ln("lx", b0, b1, COL.line, P.xa < 0); const tA = P.temp ? A.along(lerp(P.xa, Math.min(P.xa, -P.c / P.m), seg(g.th, 72, 90))) : A.O, tB = A.along(P.xb); ln("ly", tA, tB, g.th < .5 ? COL.line : CA, P.temp);
    /* links, points */
    const pick = free ? xs.filter(x => Math.abs(P.m * x) <= Math.abs(Mt * P.xb) + 1e-9) : xs, dotR = seg(g.th, 4, 40), linkO = x => st && id !== "swing" && !live ? .3 : on(x) ? .85 : 0;
    if(!(live && Math.abs(P.m) < 1e-9)) pick.forEach(x => {
      const isOn = on(x) ? 1 : 0; if(!isOn) return; const a = A.bot(x), t = free ? yAt(P.m * x) : A.along(x), p = free ? mixPt(a, t, g.th) : A.pt(x), op = linkO(x), hi = id === "more" && x === R.big || id === "pair" && x === (q.kind === "temp" ? 0 : P.dx), new_ = (id === "pair" || id === "more") && hi ? seg(e, .3, .9) : 1;
      const c = hi ? CO : CA; if(dist(a, p) > 1) sp.push(Object.assign(plS("k" + x, [a, lerp2(a, p, new_)], c, { sw:hi ? Math.max(2.6, u * .17) : 2, dash:"4 5", z:1, soft:true, o:op }), fx)); if(dist(t, p) > 1) sp.push(Object.assign(plS("t" + x, [t, p], c, { sw:hi ? Math.max(2.6, u * .17) : 2, dash:"4 5", z:1, soft:true, o:op }), fx));
      if(dotR > 0) sp.push(dotS("p" + x, p, CA, u * .34 * dotR, { z:4, o:1 }));
    });
    /* lying down, a pair is one mark right across the line */
    if(g.th < 30 && !(live && Math.abs(P.m) < 1e-9)) xs.forEach(x => { const hi = id === "more" && x === R.big || id === "pair" && x === (q.kind === "temp" ? 0 : P.dx); if(!on(x) || id === "card" || live || !(id === "pair" || id === "more" || id === "pred" && (x === 0 || x === P.dx || x === R.big))) return; const a = A.bot(x); sp.push(Object.assign(lnS("pk" + x, [a[0], a[1] - u * .6], [a[0], a[1] + u * .6], hi ? CO : CA, { sw:Math.max(3, u * .2), z:3, o:(hi ? seg(e, .3, .9) : 1) * (1 - seg(g.th, 4, 30)) }), fx)); });
    /* numbers */
    const every = xs.length * 1 > 0 ? Math.max(1, Math.ceil(Math.max(...xs.map(x => txW(vs(x), fs))) * 1.5 / (P.dx * g.ux))) : 1, yv = P.temp ? xs.map(x => r6(P.m * x + P.c)) : xs.map(x => r6(M0 * x)), yPx = Math.abs((P.temp ? P.m : M0) * P.dx) * sy * (P.temp ? 1 : 1), yw = Math.max(...yv.concat(odd ? xs.map(x => r6(P.m * x)) : []).map(y => txW(P.fy(y), fs))), eY = Math.max(1, Math.ceil(lerp(yw * 1.25, fs * 1.35, sinD(g.th)) / Math.max(1, yPx)));
    const lie = u * .42 * (1 - seg(g.th, 0, 45)), xSide = s > 0 ? u * 1.24 + lie : -u * .55 - lie, tick = (key, p, n) => sp.push(lnS(key, [p[0] - n[0] * u * .26, p[1] - n[1] * u * .26], [p[0] + n[0] * u * .26, p[1] + n[1] * u * .26], COL.line, { sw:2, z:2, hide:null }));
    const wide = P.temp && atS(k, "ints"); const tagX = x => id === "dbl" && (x === 2 || x === 4); xs.forEach((x, i) => { if(id === "ints" && x === -20 || tagX(x)) return; if(live && Math.abs(x - L.x) * g.ux < u * (1.5 + String(L.x).length * .22) + txW(vs(x), fs) / 2) return; const p = A.bot(x), off = P.temp && atS(k, "swing") && x === 0; tick("bx" + x, p, [0, 1]); if(Math.round(x / P.dx) % every === 0 && !(live && P.temp && L.x < 0 && x > 0 && Math.abs((P.m * L.x + P.c) * sy) < fs * 2.4 && x * g.ux < txW("−20.2", u) + u * 1.6) && !(id === "pair" && !on(x)) && !(id === "more" && !on(x))) sp.push(txS("bn" + x, p[0] + (off ? -u * .5 : 0), p[1] + xSide, vs(x), { fs, c:on(x) && ["pair", "more"].includes(id) && x !== 0 ? CO : COL.muted, own:true, fix:true, z:2, a:off ? "end" : "middle" })); });
    const tagY = live ? r6(P.m * L.x + P.c) : null, mkP = live && !P.temp ? yAt(tagY) : null, mkW = mkP ? txW(P.fy(tagY), u * .95) : 0, nearMk = (p, w) => !!mkP && dist(p, mkP) < Math.min(((w + mkW) / 2 + u * .7) / Math.max(.01, cosD(g.th)), fs * 1.5 / Math.max(.01, sinD(g.th))), showY = wide ? ticks(Math.ceil(F.y0 / 20) * 20, F.y1, 20).concat([32]).filter((y, i, a) => a.indexOf(y) === i && !(y !== 32 && Math.abs(y - 32) < 13) && (y !== 0)) : yv;
    /* a new step, lying down: its own numbers, one opposite each number below */
    if(odd && g.th < 45) xs.forEach((x, i) => { const y = r6(P.m * x), p = yAt(y), w = txW(P.fy(y), fs), o = 1 - seg(g.th, 10, 40); if(x === 0 || i % eY !== 0 || nearMk(p, w) || Math.abs(x) > P.xb * Math.abs(Mt / P.m) + 1e-6) return; tick("uy" + x, p, A.out); sp[sp.length - 1].o = o; sp.push(txS("un" + x, p[0] + A.out[0] * (u * .5 + w / 2), p[1] + A.out[1] * (u * .72 + lie) + lerp(s > 0 ? 0 : fs * .72, fs * .34, sinD(g.th)), P.fy(y), { fs, c:CO, own:true, fix:true, z:2, o })); });
    showY.forEach((y, i) => {
      if(live && P.temp && Math.abs(y - tagY) * sy < fs * 1.5 || !P.temp && tagX(xs[i])) return; const x = P.temp ? (y - P.c) / P.m : xs[i], flip = P.temp && x < 0 && g.th > 60, fo = !flip ? 1 : st ? (id === "swing" ? seg(e, .94, 1) : 1) : 1 - seg(g.th, 60, 75), sd = flip && st ? -1 : 1, p = P.temp ? A.along(x) : yAt(y), w = txW(P.fy(y), fs), yo2 = odd && y !== 0 ? seg(g.th, 45, 75) : 1, q0 = [p[0] + sd * A.out[0] * (u * .5 + w / 2), p[1] + A.out[1] * (u * .72 + lie) + lerp(s > 0 ? 0 : fs * .72, fs * .34, sinD(g.th))]; if(nearMk(p, w) || !P.temp && y === 0 && st || yo2 <= 0 || odd && Math.abs(y / Mt) > P.xb + 1e-6) return; tick("ty" + y, p, A.out); if(yo2 < 1) sp[sp.length - 1].o = yo2;
      const big = id === "more" && x === R.big, hid = (id === "pair" || id === "more") && !on(x); if(hid || (!P.temp && i % eY !== 0 && !big)) return; const ask = big && v == null, c = ask ? COL.unk : (P.temp && y === 32) ? CS : ["pair", "more"].includes(id) && y !== 0 && on(x) ? CO : COL.muted;
      sp.push(txS("tn" + y, q0[0], q0[1], ask ? "?" : P.fy(y), { fs:ask ? fs * 1.5 : fs, c, own:true, fix:true, z:2, o:big && e < 1 ? seg(e, .7, 1) : fo * yo2 }));
    });
    /* names: along the lines, then where a graph has them */
    const ts = Math.min(u * .92, 18), midB = A.bot(lerp(Math.min(P.xa, 0), P.xb, .5)), nX = wide ? "°C" : P.nx, nY = wide ? "°F" : P.ny, up = g.th > 30, midT = lerp2(tA, tB, .5), nw = txW(nY, ts, P.s || P.temp ? "ui" : "mt"), yN = up ? [Math.max(tB[0], nw / 2 + u * .5), s > 0 ? tB[1] - u * 1.25 : tB[1] + u * 2] : [midT[0], midT[1] - s * u * 1.9 + (s < 0 ? ts * .7 : 0)], yo = st ? 1 : up ? seg(g.th, 50, 72) : 1 - seg(g.th, 1, 14), nameO = { fs:P.s || P.temp ? ts : ts * 1.2, cls:P.s || P.temp ? "ui" : "mt", own:true, fix:true, z:2 };
    const far = (["more", "every"].includes(id) ? u * 3.45 : 0) + lie; if(!up) yN[1] -= s * (far + (live ? u * .95 : 0));
    if(s < 0 && st) yN[0] = Math.max(tB[0], txW(P.ny, ts, "ui") / 2 + u * .5);
    sp.push(txS("nx", wide ? A.bot(P.xb)[0] + u * 1.2 : P.temp && atS(k, "swing") ? A.bot(P.xb)[0] - txW(nX, ts, "ui") / 2 : midB[0], midB[1] + (s > 0 ? u * 2.5 : live ? -u * 2.5 : -u * 1.75) + s * far - (wide ? u * 3.1 : 0), nX, Object.assign({ c:COL.line }, nameO)), txS("ny", yN[0], yN[1], nY, Object.assign({ c:CA, o:yo }, nameO)));
    /* the first pair, and another: the same times above and below the line */
    const arc = (key, line, x0, x1, up, t, tx, c) => { const a = line(x0), b = line(x1), w = Math.abs(b[0] - a[0]), h = clamp(w * .28, u * 1.2, u * 2.4) * (up ? -1 : 1), n = 24, Q = []; for(let i = 0; i <= Math.round(n * t); i++){ const z = i / n; Q.push([lerp(a[0], b[0], z), a[1] + (up ? -1 : 1) * u * 2.5 + h * 4 * z * (1 - z) * .5]); } if(Q.length > 1) sp.push(Object.assign(plS(key, Q, c, { sw:Math.max(2.4, u * .15), z:3, soft:true }), fx)); if(t >= 1){ const z = Q[Q.length - 1], y = Q[Q.length - 3]; const an = Math.atan2(z[1] - y[1], z[0] - y[0]), hl = u * .5; sp.push(rawS(key + "h", `<path d="M${f1(z[0] + Math.cos(an) * hl * .4)} ${f1(z[1] + Math.sin(an) * hl * .4)}L${f1(z[0] - Math.cos(an - .5) * hl)} ${f1(z[1] - Math.sin(an - .5) * hl)}L${f1(z[0] - Math.cos(an + .5) * hl)} ${f1(z[1] - Math.sin(an + .5) * hl)}Z" fill="${c}"/>`, { z:3 }), txS(key + "t", (a[0] + b[0]) / 2, a[1] + (up ? -1 : 1) * u * 2.5 + h * .5 + (up ? -u * .45 : u * 1.05), tx, { fs:u * .95, c, own:true, fix:true, z:3 })); } };
    if(id === "more"){ const ti = `× ${vs(R.big / P.dx)}`, upT = s > 0; arc("a1", A.bot, P.dx, R.big, !upT, seg(e, .05, .55), ti, CB); arc("a2", x => A.along(x), P.dx, R.big, upT, seg(e, .3, .85), ti, CB); }
    if(id === "every"){ arc("a1", A.bot, 10, 20, false, seg(e, .05, .55), "+ 10", CO); arc("a2", x => A.along(x), 10, 20, true, seg(e, .35, .9), "+ 18", CO); }
    if(live) dnlLive(sp, F, A, P, g, free ? yAt : null);
    if(id === "card" || !st) return sp;
    /* it is a graph now */
    const Ln = P.temp ? R.L : live ? LN(rat(r6(P.m), 1), 0) : R.L, lt = id === "swing" ? 0 : 1; if(lt && id !== "swing") lineS(sp, "line", F, Ln, CA, { pad:-u * .3, z:3 });
    if(id === "units") stairS(sp, "st", F, R.L, 0, 1, { dx:P.dx, t:seg(e, .7, 1), ax:vs(P.dx), ay:vs(r6(P.m * P.dx)) });
    if(id === "step" && !P.temp) stairS(sp, "st", F, R.L, 0, Math.min(5, Math.round(P.xb / P.dx)), { dx:P.dx, t:e, ax:vs(P.dx), ay:signed(r6(P.m * P.dx)).replace("+", P.s && P.s.y.$ ? "+$" : "+"), all:true });
    if(id === "step" && P.temp){ const S0 = F.P([0, 32]); sp.push(dotS("S", S0, CS, u * .42, { z:4 })); stairS(sp, "st", F, R.L, 0, 3, { dx:10, t:e, ax:"10", ay:"18", all:true }); }
    if(id === "eq") eqLabS(sp, "lab", F, Ln, v == null ? "?" : q.kind === "temp" ? "~F~ = 1.8~C~ + 32" : P.m === 3.14 ? "~y~ = 3.14~x~" : eqT(Ln, {}), v == null ? COL.unk : CA, { at:[.72, .6, .5, .84], pri:6 });
    if(id === "dbl"){ const x1 = 2, x2 = 4, pr = [x1, x2].filter(x => x <= P.xb), cs = [CO, CB]; pr.forEach((x, i) => { const a = seg(e, i * .4, i * .4 + .5); if(a <= 0) return; const p = F.P([x, r6(P.m * x)]), b = F.P([x, 0]), z = F.P([0, r6(P.m * x)]); sp.push(Object.assign(plS("db" + i, [b, p, z], cs[i], { sw:Math.max(2.6, u * .17), dash:"6 5", z:2, soft:true, o:a }), fx), dotS("dd" + i, p, cs[i], u * .42, { z:4, o:a })); [[vs(x), b[0], b[1] + xSide], [P.fy(r6(P.m * x)), z[0] - u * .5 - txW(P.fy(r6(P.m * x)), fs * 1.08) / 2, z[1] + fs * .34]].forEach(([t, X, Y], j) => sp.push(txS("dt" + i + j, X, Y, t, { fs:fs * 1.08, c:"#fff", bg:cs[i], own:true, fix:true, z:4, o:a }))); }); }
    if(id === "ints"){ ptS(sp, "S", F, [0, 32], { c:CS, r:u * .42 }); const X = F.P([-160 / 9, 0]); sp.push(dotS("X", X, CG, u * .42, { z:4, o:seg(e, .4, .8) }), txS("Xt", X[0] - u * .2, X[1] + u * 1.5, "≈ −17.8", { fs:u * .95, c:CG, pri:8, o:seg(e, .4, .8), alts:[{ x:X[0] - u * 2, y:X[1] - u * .7 }] })); }
    return sp;
  }
  /* where straight up from a and straight out from t meet, when the pair isn't opposite to begin with */
  function mixPt(a, t, th){ const C = cosD(th), Z = sinD(th), s = S.R.m < 0 ? -1 : 1; return Z < .02 ? t : [a[0], t[1] + s * (a[0] - t[0]) / Z * C]; }
  /* the purple pair in Explore: lying down it is a number on each line, standing up it is a point. The same pair at every moment of the turn */
  function dnlLive(sp, F, A, P, g, yAt){
    const u = G.u, L = needLive(), y = r6(P.m * L.x + P.c), b = A.bot(L.x), z = yAt ? yAt(y) : F.P([0, y]), p = yAt ? mixPt(b, z, g.th) : F.P([L.x, y]), t = P.temp ? vs(Math.round(y * 10) / 10) : P.fy(y), fs = u * .95, s = A.s, down = yAt && g.th < 4;
    sp.push(plS("mk", down ? [b, z] : [b, p, z], CB, { sw:Math.max(2.6, u * .17), dash:"6 5", z:2, soft:true }), dotS("mp", p, CB, u * .42, { z:4 }));
    if(Math.abs(L.x) > 1e-9 || P.temp || g.th < 45){ const w = txW(t, fs), sd = P.temp && L.x < 0 ? -1 : 1, O = yAt ? A.out : [-1, 0], lift = yAt ? u * .3 * (1 - sinD(g.th)) : 0; sp.push(txS("my", z[0] + sd * O[0] * (u * .5 + w / 2), z[1] + O[1] * (u * .72 + lift) + lerp(s > 0 ? 0 : fs * .72, fs * .34, yAt ? sinD(g.th) : 1), t, { fs, c:"#fff", bg:CB, own:true, fix:true, z:4 })); }
    pillS(sp, "mx", b[0], b[1], vs(L.x), CB, s < 0); G.pill = { x:b[0], y:b[1] + (s > 0 ? u : -u) * .92 };
  }
  /* =====================================================================
     A STORY WITH A START (tab 3): its graph, with a scale of its own for each quantity
     ===================================================================== */
  function storyWin(k){ const R = S.R, s = R.s, lo = Math.min(0, R.c + R.m * R.X), hi = Math.max(R.c, R.c + R.m * R.X); return { X:R.X, lo:lo < 0 ? lo * 1.04 : 0, hi:hi * (idAt(k) === "live" ? (R.m > 0 ? 1.45 : 1.35) : R.m > 0 ? 1.08 : 1.1) }; }
  function storyF(k){
    const at = j => { const B = boxAt(j), W = storyWin(j), u = G.u, fs = u * .82, st = stepFor(1 / (W.hi - W.lo) * (B.h - u * 5), fs * 1.75), l = Math.max(sideW(W.lo, W.hi, st, v => YV(S.R.s, v), fs) + u * 1.1, txW(YV(S.R.s, S.R.c), u * .92, "ui") + u * 1.6 + (idAt(j) === "live" ? HR() * .7 : 0)), F = plotF({ x:B.x + l, y:B.y + u * 2.3, w:B.w - l - u * 1.9, h:B.h - u * 2.3 - (W.lo < 0 ? u * 2.2 : u * 3) }, { x0:0, x1:W.X, y0:W.lo, y1:W.hi }); F.yl = st; F.s = F.sx; return F; }; let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x - F.x) + Math.abs(A.y - F.y) + Math.abs(A.w - F.w) + Math.abs(A.h - F.h) > .5){ const yl = F.yl; F = mixF(A, F, ease(seg(G.e, 0, .4))); F.yl = yl; F.s = F.sx; } }
    G.rc = null; return F;
  }
  function sceneStory(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = storyF(k), s = R.s, v = S.votes[id], live = id === "live", { L, m, c, X, z } = R, n = Math.min(X, 10), gx = Math.max(1, stepFor(F.sx, txW("10", u * .82) * 1.6)), yl = F.yl, yg = STEPL.filter(t => t < yl && yl / t <= 5 && Math.abs(yl / t - Math.round(yl / t)) < 1e-6 && t * F.sy > 9).pop() || yl;
    axesS(sp, F, { xg:1, yg:yl, xl:gx, yl, yf:w => YV(s, w), xt:unH(s.x), yt:unH(s.y), ytx:Math.max(u * .4, F.x - u * 2.6), key:"s" });
    if(id === "card") return sp; const all = Array.from({ length:n + 1 }, (_, i) => i).filter(i => i <= X), P0 = F.P([0, c]);
    if(id === "pred"){ return sp; }
    const start = (o, h) => { ynumS(sp, F, c, YV(s, c), CS, { o:o == null ? 1 : o }); sp.push(dotS("S", P0, CS, u * .44, { z:4, o:o == null ? 1 : o })); };
    if(live){
      const l = liveL(), L0 = needLive(), hx = L0.hx, yv = yOf(l, hx); lineS(sp, "base", F, L, COL.faint, { dash:"8 7", sw:lw() * .7, pad:0, x1:z == null || s.below ? X : z }); const z1 = !s.below && l.m.n < 0 ? Math.min(X, -l.c.v / l.m.v) : X; lineS(sp, "line", F, l, CA, { pad:-2, x1:z1, o:s.joined ? 1 : .35, sw:s.joined ? lw() : lw() * .6 }); all.forEach(i => { const y = yOf(l, i); if(i && i <= z1 + 1e-9 && y >= F.y0 - 1e-9 && y <= F.y1 + 1e-9) sp.push(dotS("d" + i, F.P([i, y]), CA, u * (s.joined ? .2 : .32), { z:3 })); });
      if(l.m.n) stairS(sp, "st", F, l, hx - 1 >= 1 ? hx - 1 : 0, 1, { ax:"1", ay:signed(l.m.v), pri:7 }); sp.push(txS("ynum", F.x - u * .66 - HR() * .7 - txW(YV(s, l.c.v), u * .86, "ui") / 2, F.Y(l.c.v) + u * .3, YV(s, l.c.v), { fs:u * .86, c:"#fff", bg:CS, own:true, fix:true, z:4, cls:"ui" }), hdlS("hc", F.P([0, l.c.v]), CS, HR()), hdlS("hp", F.P([hx, yv]), CO, HR())); return sp;
    }
    if(id === "start"){ start(seg(e, .1, .4)); return sp; }
    start();
    const ns = R.n, sees = z == null || live || id === "past" && v != null && s.below ? X : z, segL = (key, x0, x1, c1, o) => sp.push(plS(key, [F.P([x0, yOf(L, x0)]), F.P([x1, yOf(L, x1)])], c1, Object.assign({ sw:lw(), z:3 }, o)));
    const shown = id === "step" ? e * ns : 99, faint = !s.joined;
    all.forEach(i => { if(!i || i > sees + 1e-9) return; const t = id === "step" ? (i <= ns ? seg(shown, i - .15, i + .05) : 0) : 1; if(t > 0 && yOf(L, i) >= F.y0 - 1e-6) sp.push(dotS("d" + i, F.P([i, yOf(L, i)]), CA, u * .32, { z:3, o:t })); });
    if(id === "step"){ stairS(sp, "st", F, L, 0, ns, { t:e, ax:"1", ay:(m < 0 ? MINUS : "+") + (s.y.$ ? "$" : "") + vs(Math.abs(m)), all:true }); return sp; }
    const joined = id === "join" ? v != null : true; if(joined) segL("line", 0, z == null ? X : z, CA, { o:faint ? .35 : 1, sw:faint ? lw() * .6 : lw(), dash:faint ? "3 6" : null });
    if(id === "past" && !(v != null && !s.below)) segL("on", z, X, v == null ? COL.unk : CA, { dash:v == null ? "3 7" : null, soft:v == null, o:v == null ? seg(e, .2, .7) : 1 });
    if(id === "rule" && v != null) eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:s.below ? [.28, .22, .35, .16] : [.6, .5, .7, .4, .8, .3] });
    if(id === "lift"){ const t = ease(seg(e, .15, .9)), B = LN(L.m, 0), N = { m:L.m, c:{ v:c * t } }; lineS(sp, "base", F, B, COL.soft, { pad:-2 }); if(t < 1) lineS(sp, "mv", F, N, CS, { pad:-2, sw:lw() * .8 }); [1, Math.round(X / 2), X - 1].filter((x, i, a) => a.indexOf(x) === i).forEach(x => { const a = F.P([x, m * x]), b = F.P([x, m * x + c * t]); if(dist(a, b) > u * .6) sp.push(linS("up" + x, a, b, CS, { sw:Math.max(2.4, u * .15), z:3 })); }); if(t >= 1){ const x = Math.round(X / 2), a = F.P([x, m * x + c / 2]), tx = "+" + YV(s, c), fs = u * .95; sp.push(txS("upt", a[0] + txW(tx, fs) / 2 + u * .4, a[1] + fs * .34, tx, { fs, c:CS, pri:7, alts:[{ x:a[0] - txW(tx, fs) / 2 - u * .4, y:a[1] + fs * .34 }] })); eqLabS(sp, "labB", F, B, eqT(B, {}), COL.muted, { at:[.9, .8, .7, .6], side:-1, pri:4 }); } eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:[.55, .45, .65, .35, .75] }); }
    if(id === "dbl"){ const w = clamp(F.sx * .55, 8, u * 1.7); [R.a, 2 * R.a].forEach((x, i) => { const t = seg(e, i * .4, i * .4 + .55); if(t <= 0) return; const b = F.P([x, 0]), mid = F.P([x, c]), tp = F.P([x, c + m * x * t]), rect = (key, y0, y1, f) => sp.push(Object.assign(pgS(key, [[b[0] - w / 2, y0], [b[0] + w / 2, y0], [b[0] + w / 2, y1], [b[0] - w / 2, y1]], { fill:f, c:"#fff", sw:1.5, z:3 }), { fi:[0, .01] })); rect("bs" + i, b[1], mid[1], "#1e3a8a"); rect("bt" + i, mid[1], tp[1], "#f97316"); if(t >= 1){ const fs = u * .9, tx = YV(s, m * x), hide = i === 1 && v == null; if(!hide) sp.push(txS("bt" + i + "t", b[0] - w / 2 - txW(tx, fs) / 2 - u * .3, (mid[1] + tp[1]) / 2 + fs * .34, tx, { fs, c:CO, pri:8, bg:"#fff7ed", alts:[{ x:b[0] + w / 2 + txW(tx, fs) / 2 + u * .3, y:(mid[1] + tp[1]) / 2 + fs * .34 }] })); if(mid[1] < b[1] - fs * .6) sp.push(txS("bs" + i + "t", b[0] - w / 2 - txW(YV(s, c), fs) / 2 - u * .3, (mid[1] + b[1]) / 2 + fs * .34, YV(s, c), { fs, c:CS, pri:8, bg:"#eff6ff", alts:[{ x:b[0] + w / 2 + txW(YV(s, c), fs) / 2 + u * .3, y:(mid[1] + b[1]) / 2 + fs * .34 }] })); } }); }
    if(id === "zero" || id === "past"){ const p = F.P([z, 0]); if(v != null || id === "past"){ sp.push(dotS("X", p, CG, u * .46, { z:4 }), txS("Xt", p[0], p[1] - u * .95, XUt(s, z), { fs:u, c:CG, pri:8, alts:[{ x:p[0] - u * 2, y:p[1] - u * .9 }, { x:p[0] + u * 2.4, y:p[1] - u * .9 }, { x:p[0], y:p[1] - u * 2 }] })); } else sp.push({ t:"cir", k:"Xc", x:p[0], y:p[1], r:u * .62, c:COL.unk, sw:3, z:4, o:seg(e, .3, .8) }); }
    return sp;
  }
  const XUt = (s, x) => `${vs(x)} ${x === 1 ? s.x.one : s.x.u}`;

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const COMES = {
    sum:["Addition by Compensation", TL("stage-3/number/addition-compensation"), "the total stays the same"], diff:["Constant Difference", TL("stage-3/number/constant-difference"), "the difference stays the same"], quo:["the Times Table Chart", TL("stage-3/number/timestable-chart"), "a row of the chart"], prod:["the Times Table Chart", TL("stage-3/number/timestable-chart"), "the same numbers, on a chart that counts down"],
    pat:["Counting Strategies", TL("stage-4/algebra/counting-strategies-linear"), "start at 4, count up by 3s"], dnl:["Unit Conversion", TL("stage-4/measurement-space/unit-conversion-number-line"), "one line with two scales"], tri:["One Triangle, Three Questions", TL("stage-5/algebra/one-triangle-three-questions"), "the same triangle"]
  };
  const met = a => a ? `<div class="met">Met before: <a href="${a[1]}" target="_blank" rel="noopener">${a[0]}</a>${a[2] ? `, ${a[2]}` : ""}</div>` : "";
  const stepr = (act, words, val, lo, hi, d) => `<div class="stepr"><span>${words}</span><button type="button" data-act="${act}" data-v="${-(d || 1)}" aria-label="less"${lo ? " disabled" : ""}>−</button><b>${val}</b><button type="button" data-act="${act}" data-v="${d || 1}" aria-label="more"${hi ? " disabled" : ""}>+</button></div>`;
  const gBtn = `<button type="button" class="ovChip" data-act="grapher" data-v="1">On the grapher</button>`;
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    return S.live = q.kind === "chart" ? { op:q.op, v:q.v, z:0 }
      : q.kind === "temp" ? { x:20, th:90, m:1.8 } : q.tab === 2 ? { x:R.one * 2, th:90, m:R.m }
      : isStory(q) ? { m:R.L.m, c:R.c, hx:Math.max(2, Math.min(R.X - 1, Math.round(R.X * .6))) }
      : q.kind === "read" ? { m:q.L.m, c:q.L.c.v, px:null, hide:false } : q.kind === "plain" ? { m:q.L.m, c:q.L.c.v, px:null }
      : q.kind === "draw" ? Object.assign({ m:rat(1, 1), c:0, px:3, done:0 }, { goal:newGoal(q.L) }) : q.kind === "table" ? { m:q.L.m, c:q.L.c.v, px:null, xs:[-2, -1, 0, 1, 2, 3] }
      : q.kind === "on" ? { P:q.P.slice(), found:[] } : q.kind === "perp" ? { v:[q.A.m.d, q.A.m.n] } : q.kind === "eqn" ? { P:q.P.slice() } : q.kind === "par" || q.kind === "kind" ? { m:R.B.m, c:R.B.c.v, px:null } : {};
  }
  function newGoal(not){ for(let i = 0; i < 60; i++){ const L = makeLine({ c:Math.random() < .9 }); if(!sameL(L, not) && !sameL(L, LN(1, 0))) return L; } return LN(-2, 3); }
  const eqnLive = () => { const q = S.q, R = S.R, [x, y] = needLive().P, m = R.B.m; return { m, c:rat(r6(y * m.d - m.n * x), m.d) }; };

  /* ---------------- the cards ---------------- */
  function findCard(){
    const f = S.votes.find || { got:[] }, q = S.q, o = OPS[q.op], all = S.R.hits.length, n = f.got.length, l = f.last, ok = l && Math.abs(o.f(l[0], l[1]) - q.v) < 1e-9, one = q.op === "y" || q.op === "x";
    return `<div class="vHead">Find every ${vs(q.v)}</div><div class="bigN">${n} <small>of ${all}</small></div>${l ? vsay(`At ${PT(l)}: ${one ? `${o.h} = ${vs(o.f(l[0], l[1]))}` : isFinite(o.f(l[0], l[1])) ? `${o.sum(l[0], l[1])} = ${q.op === "quo" ? ratT(rat(l[1], l[0])) : vs(o.f(l[0], l[1]))}` : "we can’t divide by 0"} ${ok ? "✓" : "✗"}`, ok ? "good" : "bad") : vsay("Click a place on the grid.", "ask")}${n >= 3 && n < all ? vsay("What do you notice?", "ask") : ""}`;
  }
  function chartCard(){
    const L = needLive(), o = OPS[L.op], v = Math.round(L.v), ln = L.op !== "prod", l = ln ? o.L(v) : null, eq = ln ? eqH(l, { col:true }) : `<span class="nw eqn">${x_}${y_} = ${vs(v)}</span>`;
    const w = !ln ? (v === 0 ? "Both axes: a product is only 0 when one of the numbers is 0." : "Not a straight line: the step keeps changing.") : L.op === "x" ? (v === 0 ? "This is the y-axis." : "Upright. No step at all: it never goes across.") : L.op === "y" ? (v === 0 ? "This is the x-axis." : "Level: a step of 0.") : `Start ${vs(l.c.v)}, step ${vs(l.m.v)}: a straight line.`;
    return `<div class="tryL" style="margin-top:0">What stays the same?</div><div class="ops ovBtns">${["sum", "diff", "quo", "prod", "y", "x"].map(k => `<button type="button" class="ovChip${L.op === k ? " on" : ""}" data-act="op" data-v="${k}" aria-pressed="${L.op === k}"><span>${OPS[k].h}</span></button>`).join("")}</div>${stepr("val", `${o.h} is always`, vs(v), v <= o.lo, v >= o.hi, L.op === "prod" ? 4 : 1)}<div class="bigN sm">${eq}</div>${vsay(w, ln ? "good" : "ask")}<div class="ovBtns">${chip("view", L.z < .5 ? 1 : 0, L.z < .5 ? "See it as a graph" : "See the chart")}${gBtn}</div>${met(COMES[L.op])}`;
  }
  function everyCard(){
    const L = needLive(), R = S.R, s = R.s, y = r6(L.m * L.x), up = L.th > 89.9, l = LN(rat(r6(L.m), 1), 0), d = evStep(), n = L.x === 0 ? "" : `${y_} ÷ ${x_} = ${vs(L.m)}`;
    return `<div class="bigN sm">${eqH(l, { col:true })}</div>${vsay(up ? `${s ? XU(s, L.x) : `${x_} = ${vs(L.x)}`}: ${s ? YU(s, y) : `${y_} = ${vs(y)}`}${n ? `<br>${n}, wherever you are` : ""}` : "Every pair is one point. At every moment of the turn, the points are in a line.", up ? "" : "ask")}${stepr("rate", s ? `for every ${s.x.one}` : "for every 1", s ? YV(s, L.m) : vs(L.m), R.m > 0 ? L.m - d < 1e-9 : L.m - d < 2.0001 * R.m, R.m > 0 ? L.m + d > R.m * 2.0001 : L.m + d > -1e-9, d)}<div class="ovBtns">${chip("turn", up ? 0 : 90, up ? "Lay it down" : "Stand it up", " go")}${gBtn}</div>${met(s && s.tool ? s.tool : COMES.dnl)}`;
  }
  const evStep = () => { const m = Math.abs(S.R.m); return m >= 50 ? m / 5 : m > 20 ? 5 : m >= 2 ? (m === 3.14 ? .5 : 1) : .25; };
  function startCard(){
    const L = needLive(), R = S.R, s = R.s, l = liveL(), m = l.m.v, c = l.c.v, z = m !== 0 ? r6(-c / m) : null;
    return `<div class="bigN sm">${eqH(l, { col:true })}</div><div class="mean"><b class="cStart">${YV(s, c)}</b><span>${s.start}</span><b class="cStep">${signed(m).replace(/^(.)/, "$1 ").replace("+ ", s.y.$ ? "+ $" : "+ ").replace(`${MINUS} `, s.y.$ ? `${MINUS} $` : `${MINUS} `)}</b><span>for every ${s.x.one}</span></div>${vsay(m === 0 ? `Level: ${y_} never changes.` : z > 0 ? `${y_} is 0 when ${x_} ${isInt(z * 100) ? "=" : "≈"} ${vs(z)}${m < 0 && s.zero ? `: ${s.zero}` : ""}.` : c === 0 ? `Through (0, 0): now ${y_} is proportional to ${x_}.` : `Double ${x_}, and only the part above ${YV(s, c)} doubles.`)}<div class="ovBtns">${chip("back0", 1, "The story again")}${gBtn}</div>${met(s.tool ? s.tool : [COMES.pat[0], COMES.pat[1], `start at ${vs(R.c)}, count ${R.m < 0 ? "down" : "up"} by ${vs(Math.abs(R.m))}s`])}`;
  }
  function tempCard(){ const L = needLive(), F = r6(1.8 * L.x + 32), same = Math.abs(F - L.x) < 1e-6; return `${tiles([tile("°C", vs(L.x), "cTimes"), tile("°F", vs(F, 1), "cT")])}${vsay(same ? "The same number on both thermometers ✓" : L.x === 0 ? "Water freezes." : L.x === 37 ? "About the temperature of your body." : `1.8 × ${neg(L.x)} + 32 = ${vs(F, 1)}`, same ? "good" : "")}<div class="tryL">Go to</div><div class="ovBtns">${[[0, "0 °C"], [20, "20 °C"], [37, "37 °C"], [-40, "?"]].map(([v, t]) => chip("tx", v, t, L.x === v ? " on" : "")).join("")}${gBtn}</div>`; }
  function meanT(l){ return `<div class="mean"><b class="cStart">${vs(l.c.v)}</b><span>the start: the y-intercept</span><b class="cStep">${ratH(l.m)}</b><span>the step: the gradient</span></div>`; }
  function lineCard(){ const l = liveL(), xi = l.m.n ? rat(-l.c.n * l.m.d, l.m.n * l.c.d) : null, same = sameL({ m:l.m, c:l.c }, S.q.L), par = eqR(l.m, S.q.L.m); return `<div class="bigN sm">${eqH(l, { col:true })}</div>${meanT(l)}${vsay(l.m.n === 0 ? "Level: a gradient of 0." : same ? `It crosses the x-axis at ${ratT(xi)}.` : par ? "Just as steep as the dashed line: only the start has changed." : `${Math.abs(l.m.v) > Math.abs(S.q.L.m.v) ? "Steeper than" : Math.abs(l.m.v) < Math.abs(S.q.L.m.v) ? "Less steep than" : "As steep as"} the dashed line${l.m.v * S.q.L.m.v < 0 ? ", going the other way" : ""}.`)}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(COMES.pat)}`; }
  function readCard(){ const L = needLive(), l = liveL(); return `${L.hide ? `<div class="vHead">What is its equation?</div>${vsay("Find the start. Then find the step.", "ask")}` : `<div class="bigN sm">${eqH(l, { col:true })}</div>${meanT(l)}`}<div class="ovBtns">${chip("rline", 1, "A new line", " go")}${chip("hide", 1, L.hide ? "Show the equation" : "Hide the equation")}${L.hide ? "" : gBtn}</div>${met(COMES.tri)}`; }
  function clickCard(n){ const q = S.q, p = S.votes["p" + n]; return `<div class="vHead">${eqH(q.L, { flip:q.flip })}</div>${vsay(p ? `Your point: <b class="cUnk">${PT(p)}</b>` : n === 1 ? "Click where it starts." : "Click another point it goes through.", "ask")}`; }
  function drawCard(){
    const L = needLive(), l = liveL(), g = L.goal, ok = sameL(l, g), cs = eqR(l.c, g.c), ms = eqR(l.m, g.m);
    return `<div class="tryL" style="margin-top:0">Make this line</div><div class="bigN sm">${eqH(g)}</div>${vsay(ok ? "That’s it ✓" : cs ? `The start is right. Now the step: yours is ${ratT(l.m)}.` : ms ? `The step is right. Now the start: yours is ${vs(l.c.v)}.` : `Yours is ${eqH(l)}. Which number is easier to put right first?`, ok ? "good" : "")}<div class="ovBtns">${chip("goal", 1, "Another one", ok ? " go" : "")}</div>${L.done ? `<div class="met">${L.done} made</div>` : ""}`;
  }
  function tableCard(){ const l = liveL(), L = needLive(), rows = L.xs.map(x => [x, yOf(l, x), null, ratT(rat(r6(yOf(l, x) * l.m.d), l.m.d))]); return `<div class="bigN sm">${eqH(l, { col:true })}</div><div class="num">${recL(rows, { st:(r, p) => ({ h:(l.m.n < 0 ? `${MINUS} ` : "+ ") + ratT(absR(l.m)), z:l.m.n === 0 }) }).replace(/<tr class="">/g, (z => () => `<tr class="${L.xs[z++] === 0 ? "st0" : ""}">`)(0))}</div><div class="ovBtns">${gBtn}</div>`; }
  function onCard(){ const L = needLive(), q = S.q, [x, y] = L.P, v = yOf(q.L, x), on = Math.abs(v - y) < 1e-9, t = ratT(rat(r6(v * q.L.m.d), q.L.m.d)), d = Math.abs(y - v); return `<div class="lines"><div>P${PT(L.P)}</div><div>${subH(q.L, x)} = ${on ? GR(t) : `<b class="cM">${t}</b>`}</div></div>${vsay(on ? "On the line ✓" : `The line is at ${t} here. P is ${ratT(rat(r6(d * q.L.m.d), q.L.m.d))} ${y > v ? "above" : "below"} it.`, on ? "good" : "")}<div class="tryL">On the line: ${L.found.length}</div><div class="fnd">${L.found.slice(-5).map(p => `<span>${PT(p)}</span>`).join("") || "<i>none yet</i>"}</div>${L.found.length > 2 ? vsay(`Every one of them fits ${eqH(q.L, { flip:q.flip })}.`, "ask") : ""}`; }
  function pickCard(){ const q = S.q, w = { ok:"✓", swap:"start and step swapped", neg:"wrong direction", low:"wrong start" }; return `<table class="grid2">${q.list.map((l, i) => `<tr><td>${"ABCD"[i]}</td><td>${eqH(l.L)}</td></tr><tr><td></td><td style="border-top:none;padding-top:0;font:800 .84em/1.2 var(--uiFont);color:${l.t === "ok" ? "var(--ans)" : "var(--muted)"}">${l.t === "swap" && l.L.m.d !== 1 ? "wrong step" : w[l.t]}</td></tr>`).join("")}</table>`; }
  function twoCard(){
    const l = liveL(), A = S.R.A, same = eqR(A.m, l.m), p = r6(A.m.v * l.m.v), perp = Math.abs(p + 1) < 1e-6, X = crossOf(A, l), wh = X && X.every(v => isInt(v * 100));
    return `<div class="lines"><div class="cT">${eqH(A)}</div><div class="cTimes">${eqH(l)}</div></div>${tiles([tile("gradients", `${ratH(A.m)}, ${ratH(l.m)}`), tile("product", ratT(rat(r6(A.m.n * l.m.n), A.m.d * l.m.d)), perp ? "cG" : "")])}${vsay(same ? (eqR(A.c, l.c) ? "The same line." : `Parallel ✓ The gap is always ${ratT(absR(rat(r6(A.c.v - l.c.v), 1)))}.`) : perp ? "Perpendicular ✓" : `They meet at ${wh ? "" : "about "}(${vs(X[0], 1)}, ${vs(X[1], 1)}).`, same || perp ? "good" : "")}<div class="ovBtns">${chip("make", "par", "Make it parallel")}${chip("make", "perp", "Make it perpendicular")}${gBtn}</div>`;
  }
  function perpCard(){ const [x, y] = needLive().v, up = x === 0, lev = y === 0, a = up ? null : rat(y, x), b = lev ? null : rat(-x, y); return `${tiles([tile("green line", up ? "–" : ratH(a), "cT"), tile("purple line", lev ? "–" : ratH(b), "cTimes")])}${vsay(up || lev ? "One line is upright, so it has no gradient. They are still perpendicular." : `${ratH(a)} × ${b.n < 0 ? `(${ratH(b)})` : ratH(b)} = −1`, up || lev ? "ask" : "good")}${vsay("The rise of one is the run of the other.")}<div class="ovBtns">${chip("spin", 1, "A quarter turn")}</div>`; }
  function eqnCard(){ const L = needLive(), q = S.q, B = eqnLive(), on = Math.abs(yOf(q.A, L.P[0]) - L.P[1]) < 1e-9; return `<div class="lines"><div class="cT">${eqH(q.A)}</div></div><div class="bigN sm">${eqH(B, { col:true })}</div>${vsay(`P${PT(L.P)}: ${subH(B, L.P[0])} = ${vs(L.P[1])}`)}${vsay(q.rel === "par" ? (on ? "P is on the first line, so it is the same line." : "The gradient stays the same. Only the start changes.") : `The gradient stays at ${ratT(B.m)}. Only the start changes.`, "ask")}<div class="ovBtns">${gBtn}</div>`; }

  /* ---------------- to our own grapher ---------------- */
  const gNum = r => r.d === 1 ? String(r.n) : `(${r.n}/${r.d})`, eqG = (L, y, x) => L.k ? `x = ${gNum(L.k)}` : `y = ${L.m.n === 0 ? "" : `${L.m.n === L.m.d ? "" : L.m.n === -L.m.d ? "-" : (L.m.n < 0 ? "-" : "") + gNum(absR(L.m))}x`}${L.c.n === 0 && L.m.n !== 0 ? "" : L.m.n === 0 ? gNum(L.c) : ` ${L.c.n < 0 ? "-" : "+"} ${gNum(absR(L.c))}`}`;
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(), R = S.R; let rows = [], w = { a:10, b:10 }; const tb = { tb:{ f:"0", s:"1", n:5, m:"+" } };
    if(q.kind === "chart") rows = [L.op === "prod" ? `xy = ${Math.round(L.v)}` : L.op === "sum" ? `x + y = ${Math.round(L.v)}` : L.op === "diff" ? `y - x = ${Math.round(L.v)}` : eqG(OPS[L.op].L(Math.round(L.v)))].map(t => ["e", t, 0, 0, L.op === "x" || L.op === "prod" ? {} : tb]), w = { a:14, b:14 };
    else if(q.kind === "temp"){ rows = [["e", "y = 1.8x + 32", 0, 0, {}], ["e", "y = x", 1, 0, {}]]; w = { a:60, b:120 }; }
    else if(q.tab === 2){ rows = [["e", `y = ${r6(L.m)}x`, 0, 0, tb]]; if(R.s){ const h = R.m * R.X; w = { x:R.X * .45, y:h * .45, a:R.X * .68, b:Math.abs(h) * .68, q:0 }; } else w = { a:R.X * 1.2, b:Math.max(R.X * 1.2, Math.abs(R.m) * R.X * 1.2) }; }
    else if(isStory(q)){ const l = liveL(); rows = [["e", eqG(l), 0, 0, tb]]; const h = Math.max(R.c, R.c + R.m * R.X); w = { x:R.X * .45, y:h * .45, a:R.X * .68, b:h * .68, q:0 }; }
    else if(q.kind === "eqn") rows = [["e", eqG(q.A), 0, 0, {}], ["e", eqG(eqnLive()), 1, 0, {}], ["e", `P(${L.P[0]}, ${L.P[1]})`, 2, 0]];
    else if(q.tab === 5) rows = [["e", eqG(R.A), 0, 0, {}], ["e", eqG(liveL()), 1, 0, {}]];
    else rows = [["e", eqG(liveL()), 0, 0, q.kind === "table" ? tb : { rr:1 }]];
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- hands on the board ---------------- */
  function snapG(F, p){ const z = snapP(F, p, 1); return [clamp(z[0], Math.ceil(F.x0 + .3), Math.floor(F.x1 - .3)), clamp(z[1], Math.ceil(F.y0 + .3), Math.floor(F.y1 - .3))]; }
  const inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B;
  /* the end of the standing number line, to lay it down again */
  function topEnd(){ const k = S.step, P = dnlP(k), g = dnlG(k), A = dnlAt(g, P), M0 = P.M0 || P.m, z = P.xb * g.r * g.ux + G.u * .9; return [A.O[0] + z * A.dir[0], A.O[1] + z * A.dir[1]]; }
  function handDown(p){
    if(spotOn()){
      const F = planeAt(S.step), id = ST[S.step].spot; if(!inBox(F, p)) return false;
      if(id === "find"){ const z = snapG(F, p), f = S.votes.find || { got:[] }, ok = Math.abs(OPS[S.q.op].f(z[0], z[1]) - S.q.v) < 1e-9; if(z[0] < 0 || z[1] < 0) return false; S.votes.find = { got:ok && !f.got.some(g => eqP(g, z)) ? f.got.concat([z]) : f.got, last:z }; REST.clear(); S.drag = { k:"none" }; return true; }
      S.drag = { k:"spot", id }; handMove(p); return true;
    }
    if(!liveOn()) return false;
    if(isDnl(S.q)){ if(G.pill && Math.abs(p[0] - G.pill.x) < 46 && Math.abs(p[1] - G.pill.y) < 30){ S.drag = { k:"mx", d:p[0] - G.pill.x }; return true; } if(S.q.tab === 2 && dist(p, topEnd()) < 34){ S.drag = { k:"top" }; return true; } const F = planeAt(S.step); if(needLive().th > 89.9 && inBox(F, p)){ S.drag = { k:"mx", d:0 }; handMove(p); return true; } return false; }
    const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const D = S.drag, k = D && D.k, q = S.q, R = S.R; if(!k || k === "none") return; const F = planeAt(S.step);
    if(k === "spot"){ const z = snapG(F, p); S.votes[D.id] = z; REST.clear(); hintKey = ""; return; }
    const L = needLive();
    if(k === "mx"){ const P = dnlP(S.step), g = dnlG(S.step), st = q.kind === "temp" ? 1 : P.dx === 2 ? 1 : .5, x = (p[0] - D.d - g.X0) / g.ux; L.x = r6(clamp(Math.round(x / st) * st, P.xa, P.temp ? P.xb : Math.min(P.xb, Math.floor(Math.abs(P.M0 * P.xb / P.m) / st + 1e-9) * st))); return; }
    if(k === "top"){ const g = dnlG(S.step), P = dnlP(S.step), A = dnlAt(g, P), a = Math.atan2(A.s * (g.Y0 - A.s * g.gap - p[1]), p[0] - g.X0) * 180 / Math.PI; L.th = clamp(a > 180 || a < -90 ? 90 : a, 0, 90); if(L.th > 84) L.th = 90; if(L.th < 5) L.th = 0; return; }
    if(k === "hP"){ const z = snapG(F, p); if(q.kind === "eqn"){ const c = z[1] - R.B.m.v * z[0]; if(Math.abs(c) > 12) return; } L.P = z; return; }
    if(k === "ha" || k === "hb"){ const z = snapG(F, p); let v = [z[0] - R.P[0], z[1] - R.P[1]]; if(!v[0] && !v[1]) return; if(k === "hb") v = [v[1], -v[0]]; const w = [-v[1], v[0]]; if([v, w].some(a => Math.abs(R.P[0] + a[0]) > 7 || Math.abs(R.P[1] + a[1]) > 6)) return; L.v = v; return; }
    if(isStory(q)){
      const s = R.s, cs = stepC(), ms = stepM();
      if(k === "hc"){ const c = clamp(Math.round(F.iy(p[1]) / cs) * cs, 0, Math.floor(F.y1 / cs) * cs); L.c = r6(c); const top = F.y1, y = L.c + L.m.v * L.hx; if(y > top) L.m = toR(r6(Math.floor((top - L.c) / L.hx / ms) * ms)); if(y < F.y0) L.m = toR(r6(Math.ceil((F.y0 - L.c) / L.hx / ms) * ms)); }
      else { const y = clamp(F.iy(p[1]), F.y0, F.y1), m = clamp(Math.round((y - L.c) / L.hx / ms) * ms, Math.ceil((F.y0 - L.c) / L.hx / ms - 1e-9) * ms, Math.floor((F.y1 - L.c) / L.hx / ms + 1e-9) * ms); L.m = toR(r6(m)); }
      return;
    }
    if(k === "hc"){ L.c = clamp(Math.round(F.iy(p[1])), -5, 5); return; }
    if(k === "hp"){ const z = snapG(F, p); z[0] = clamp(z[0], -7, 7); z[1] = clamp(z[1], -6, 6); if(z[0] === 0) return; L.m = rat(z[1] - L.c, z[0]); L.px = z[0]; }
  }
  const stepC = () => { const c = S.R.c; return c >= 1000 ? 100 : c >= 150 ? 20 : c >= 20 ? 5 : 1; }, stepM = () => { const m = Math.abs(S.R.m); return m >= 100 ? 50 : m >= 20 ? 5 : m >= 5 ? 1 : .5; };
  function handUp(){
    const L = S.live, k = S.drag && S.drag.k, q = S.q; if(!L) return;
    if(k === "hP" && q.kind === "on" && Math.abs(yOf(q.L, L.P[0]) - L.P[1]) < 1e-9 && !L.found.some(p => eqP(p, L.P))) L.found.push(L.P.slice());
    if((k === "hc" || k === "hp") && q.kind === "draw" && sameL(liveL(), L.goal) && !L.hit){ L.hit = true; L.done++; }
    if(k === "top" && L.th > 0 && L.th < 90 && L.th > 60) goLive({ th:90 }, 300);
  }
  function handOver(p){ if(spotOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; if(isDnl(S.q)) return G.pill && Math.abs(p[0] - G.pill.x) < 46 && Math.abs(p[1] - G.pill.y) < 30 || S.q.tab === 2 && dist(p, topEnd()) < 34 ? "grab" : ""; return hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, R = S.R;
    if(act === "op"){ if(L.op === v) return; const o = OPS[v]; L.tv = null; L.op = v; L.v = clamp(Math.round(L.v), o.lo, o.hi); if(v === "prod") L.v = pick([12, 24]); if(v === "quo" && L.v > 4) L.v = 2; if((v === "y" || v === "x") && L.v > 9) L.v = 5; }
    else if(act === "val"){ const o = OPS[L.op]; const w = clamp((L.tv == null ? Math.round(L.v) : L.tv) + +v, o.lo, o.hi); L.tv = w; goLive(w < 0 && (L.op === "y" || L.op === "x") && L.z < 1 ? { v:w, z:1 } : { v:w }, 420); return; }
    else if(act === "view"){ goLive({ z:+v }, 900); return; }
    else if(act === "rate"){ const P = dnlP(S.step), M0 = P.M0, z = Math.abs(v), m0 = L.tm == null ? L.m : L.tm, m = r6(clamp(Math.round((m0 + +v) * 100) / 100, M0 > 0 ? Math.min(m0, z) : 2 * M0, M0 > 0 ? 2 * M0 : -Math.min(-m0, z))); L.tm = m; while(Math.abs(m * L.x) > Math.abs(P.M0 * P.xb) + 1e-9) L.x -= P.dx; goLive({ m }, 420); return; }
    else if(act === "turn"){ goLive({ th:+v }, 1800); return; }
    else if(act === "tx"){ goLive({ x:+v }, 700, () => { L.x = +v; draw(); }); return; }
    else if(act === "back0"){ if(isStory(q)){ L.m = R.L.m; L.c = R.c; } else { L.m = q.L.m; L.c = q.L.c.v; L.px = null; } }
    else if(act === "rline"){ const l = makeLine({ c:Math.random() < .85 }); L.m = l.m; L.c = l.c.v; L.px = null; L.hide = true; } else if(act === "hide") L.hide = !L.hide;
    else if(act === "goal"){ L.goal = newGoal(liveL()); L.hit = false; }
    else if(act === "make"){ L.m = v === "par" ? R.A.m : perpOf(R.A.m); L.px = null; if(v === "par" && L.c === R.A.c.v) L.c = L.c > 0 ? L.c - 3 : L.c + 3; }
    else if(act === "spin"){ const [x, y] = L.v; L.v = [-y, x]; if(Math.abs(R.P[1] + L.v[1]) > 6 || Math.abs(R.P[1] - x) > 6) L.v = [x, y]; }
    else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  function dynText(){ return null; }
  function runStep(){ return false; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(), q = S.q;
    if(q.kind === "chart"){ onAct("val", d * (L.op === "prod" ? 4 : 1)); return true; } if(isDnl(q)){ const P = dnlP(S.step); L.x = r6(clamp(L.x + d * (P.temp ? 1 : P.dx), P.xa, P.xb)); draw(); return true; }
    if(L.c != null && !isStory(q)){ L.c = clamp(L.c + d, -5, 5); if(q.kind === "draw") handUpKey(); draw(); return true; } if(isStory(q)){ const F = planeAt(S.step); L.c = r6(clamp(L.c + d * stepC(), 0, Math.floor(F.y1 / stepC()) * stepC())); draw(); return true; } return false;
  }
  function handUpKey(){ S.drag = { k:"hc" }; handUp(); S.drag = null; }

  /* ---------------- the scene of a step, and the question card ---------------- */
  function sceneRaw(k){ const q = S.q; G.hits = []; return q.kind === "chart" ? sceneChart(k) : isDnl(q) ? sceneDnl(k) : isStory(q) ? sceneStory(k) : q.tab === 5 ? scenePair(k) : sceneLine(k); }
  function cardParts(){
    const q = S.q, R = S.R, s = R.s, fig = (H, u) => cardFig(innerWidth <= 700 ? 440 : 560, H, u || 15), E = (L, f) => eqH(L, { flip:f });
    if(q.kind === "chart"){ const o = OPS[q.op], w = { sum:"Where do two numbers add to", diff:`Where is ${y_} more than ${x_} by`, quo:`Where is ${y_} ÷ ${x_} always`, prod:"Where do two numbers multiply to make", y:`Where is ${y_} always`, x:`Where is ${x_} always` }[q.op]; return { t:"What stays the same?", s:"A number at every point", slot:`${w} ${vs(q.v)}?`, fig:innerWidth <= 700 ? cardFig(350, 300, 14) : fig(300, 14), note:"What will all those points look like together?" }; }
    if(q.kind === "story") return { t:s.t, s:s.sub, slot:s.say(q.m), fig:fig(210, 15), note:`What would the graph of this look like?` };
    if(q.kind === "plain" && q.tab === 2) return { t:"For every", s:"Numbers only", slot:`${q.m < 1 ? "For every 2 across, 1 up" : `For every 1 across, ${vs(q.m)} up`}: ${E(R.L)}`, fig:fig(210, 15), note:"What will its graph look like?" };
    if(q.kind === "temp") return { t:"°C and °F", s:"Science", slot:"Two thermometers measure the same temperatures. One reads in °C, the other in °F.", fig:fig(210, 15), note:"What is the relationship between them?" };
    if(isStory(q)) return { t:s.t, s:s.sub, slot:s.say(q.m, q.c), note:`What would its graph look like? What would its equation be?` };
    if(q.kind === "plain") return { t:"Add a start", s:"Numbers only", slot:`${E(R.base)} becomes ${E(q.L, q.flip)}.`, fig:fig(280), note:"What changes, and what stays the same?" };
    if(q.kind === "read") return { t:"Read it", s:"From a graph to its equation", slot:"What is the equation of this line?", fig:fig(300), note:"Look for the start. Then look for the step." };
    if(q.kind === "draw") return { t:"Draw it", s:"From an equation to its graph", slot:`Draw ${E(q.L, q.flip)}.`, fig:fig(270), note:"You only need two things: the start and the step." };
    if(q.kind === "table") return { t:"From a table", s:"A table, then a graph", slot:`Make a table for ${E(q.L, q.flip)}, and draw its graph.`, fig:fig(270), note:"What will stay the same from row to row?" };
    if(q.kind === "on") return { t:"Is it on the line?", s:"A point and an equation", slot:`Is P${PT(q.P)} on the line ${E(q.L, q.flip)}?`, fig:fig(270), note:"Can you tell without drawing the line?" };
    if(q.kind === "pick") return { t:"Which line is it?", s:"Four lines", slot:`Which line is ${E(q.L, q.flip)}?`, fig:fig(300), note:"Which lines can you rule out straight away?" };
    if(q.kind === "par") return { t:"Two lines", s:"Side by side", slot:`${E(q.A)} and ${E(q.B)}`, fig:fig(290), note:"Will they ever meet? How could you be sure?" };
    if(q.kind === "perp") return { t:"A quarter turn", s:"Perpendicular lines", slot:`Give ${E(q.A)} a quarter turn. What happens to its gradient?`, fig:fig(290), note:"Perpendicular lines meet at a right angle." };
    if(q.kind === "kind") return { t:"Parallel, perpendicular or neither?", s:"Two equations", slot:`${E(q.A)} and ${E(q.B, q.flipB)}`, note:"Can you tell without drawing them?" };
    return { t:"Find the equation", s:q.rel === "par" ? "A parallel line" : "A perpendicular line", slot:`Find the line through P${PT(q.P)} that is ${q.rel === "par" ? "parallel" : "perpendicular"} to ${E(q.A)}.`, fig:fig(280), note:"A line needs a step and a start. Which do you know already?" };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BL(){ return BL; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COMES(){ return COMES; },
      get CS(){ return CS; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EVERY(){ return EVERY; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GF(){ return GF; },
      get GR(){ return GR; },
      get GW(){ return GW; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get IDX(){ return IDX; },
      get KIND(){ return KIND; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OPS(){ return OPS; },
      get OVS(){ return OVS; },
      get PG(){ return PG; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QF(){ return QF; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get ROAM(){ return ROAM; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STAGE4(){ return STAGE4; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get Sm(){ return Sm; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TOPY(){ return TOPY; },
      get TW(){ return TW; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get XU(){ return XU; },
      get XUt(){ return XUt; },
      get YU(){ return YU; },
      get YV(){ return YV; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get c_(){ return c_; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chartCard(){ return chartCard; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkS(){ return chkS; },
      get chkStep(){ return chkStep; },
      get clamp(){ return clamp; },
      get clickCard(){ return clickCard; },
      get clipL(){ return clipL; },
      get cornerS(){ return cornerS; },
      get cosD(){ return cosD; },
      get crossOf(){ return crossOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dnlAt(){ return dnlAt; },
      get dnlF(){ return dnlF; },
      get dnlG(){ return dnlG; },
      get dnlLive(){ return dnlLive; },
      get dnlP(){ return dnlP; },
      get dnlRest(){ return dnlRest; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get drawCard(){ return drawCard; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edgeS(){ return edgeS; },
      get eqG(){ return eqG; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get eqnCard(){ return eqnCard; },
      get eqnLive(){ return eqnLive; },
      get esc(){ return esc; },
      get evStep(){ return evStep; },
      get everyCard(){ return everyCard; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get findCard(){ return findCard; },
      get flipOf(){ return flipOf; },
      get frame(){ return frame; },
      get freshS(){ return freshS; },
      get gBtn(){ return gBtn; },
      get gNum(){ return gNum; },
      get gapXs(){ return gapXs; },
      get gcd(){ return gcd; },
      get gradOf(){ return gradOf; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get handUpKey(){ return handUpKey; },
      get handlesS(){ return handlesS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitS(){ return hitS; },
      get hitsOf(){ return hitsOf; },
      get idAt(){ return idAt; },
      get inBox(){ return inBox; },
      get inWin(){ return inWin; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isDnl(){ return isDnl; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isStory(){ return isStory; },
      get labRule(){ return labRule; },
      get lastId(){ return lastId; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineCard(){ return lineCard; },
      get lineLive(){ return lineLive; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveKey(){ return liveKey; },
      get liveL(){ return liveL; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get m_(){ return m_; },
      get makeEqn(){ return makeEqn; },
      get makeKind(){ return makeKind; },
      get makeLine(){ return makeLine; },
      get makeLive(){ return makeLive; },
      get makeOn(){ return makeOn; },
      get makePar(){ return makePar; },
      get makePerp(){ return makePerp; },
      get makePick(){ return makePick; },
      get makeQ(){ return makeQ; },
      get makeTable(){ return makeTable; },
      get meanT(){ return meanT; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixPt(){ return mixPt; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newGoal(){ return newGoal; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get numW(){ return numW; },
      get numsOf(){ return numsOf; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onCard(){ return onCard; },
      get onLine(){ return onLine; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pOf(){ return pOf; },
      get perpCard(){ return perpCard; },
      get perpOf(){ return perpOf; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickCard(){ return pickCard; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotF(){ return plotF; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readCard(){ return readCard; },
      get readL(){ return readL; },
      get recL(){ return recL; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rhsH(){ return rhsH; },
      get rightA(){ return rightA; },
      get rightMark(){ return rightMark; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roundP(){ return roundP; },
      get ruleS(){ return ruleS; },
      get ruleT(){ return ruleT; },
      get runStep(){ return runStep; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneChart(){ return sceneChart; },
      get sceneDnl(){ return sceneDnl; },
      get sceneLine(){ return sceneLine; },
      get scenePair(){ return scenePair; },
      get scenePerp(){ return scenePerp; },
      get sceneRaw(){ return sceneRaw; },
      get sceneStory(){ return sceneStory; },
      get seg(){ return seg; },
      get segClip(){ return segClip; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sg(){ return sg; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get sinD(){ return sinD; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get spotOn(){ return spotOn; },
      get spotS(){ return spotS; },
      get stairS(){ return stairS; },
      get startCard(){ return startCard; },
      get startS(){ return startS; },
      get stepB(){ return stepB; },
      get stepC(){ return stepC; },
      get stepFor(){ return stepFor; },
      get stepM(){ return stepM; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepTri(){ return stepTri; },
      get stepr(){ return stepr; },
      get stepsChart(){ return stepsChart; },
      get stepsDraw(){ return stepsDraw; },
      get stepsEqn(){ return stepsEqn; },
      get stepsEvery(){ return stepsEvery; },
      get stepsFor(){ return stepsFor; },
      get stepsKind(){ return stepsKind; },
      get stepsLift(){ return stepsLift; },
      get stepsOn(){ return stepsOn; },
      get stepsPar(){ return stepsPar; },
      get stepsPerp(){ return stepsPerp; },
      get stepsPick(){ return stepsPick; },
      get stepsRead(){ return stepsRead; },
      get stepsStart(){ return stepsStart; },
      get stepsTable(){ return stepsTable; },
      get stepsTemp(){ return stepsTemp; },
      get stopLive(){ return stopLive; },
      get storyF(){ return storyF; },
      get storyOf(){ return storyOf; },
      get storyWin(){ return storyWin; },
      get subH(){ return subH; },
      get tabX(){ return tabX; },
      get tableCard(){ return tableCard; },
      get tempCard(){ return tempCard; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get topEnd(){ return topEnd; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get triX(){ return triX; },
      get tsp(){ return tsp; },
      get twoCard(){ return twoCard; },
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
      get winFor(){ return winFor; },
      get winOf(){ return winOf; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
const { miniGraph, cardGraph } = SS || OT || WT;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => NB0(String(t)).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const plainT = h => String(h).replace(/<[^>]+>/g, "");
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = plainT(x); if(seen.has(k)) return false; seen.add(k); return true; }); };
const PEOPLE = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const X_ = LV("x"), Y_ = LV("y"), M_ = LV("m"), C_ = LV("c");
const NW = s => `<span class="nw">${s}</span>`;
const inX = L => SS ? SS.eqH(L) : "";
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
  S.set.tab = mq.tab; Object.assign(S.set, o.set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:o.votes || {} });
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
  } catch(e){ if(window.__LRQ_DEBUG__) console.error(e); out = ""; }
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 2x + 1." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
  S.set.tab = mq.tab; Object.assign(S.set, { what:false, form:"frac" }, set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:{} });
  E0.buildSteps(); const st = E0.ST.slice(), R = S.R;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, ks); Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep); picDirty = true;
  return { st, R, get:id => st.find(s => s.id === id) };
}
/* one of the tool's own questions as a choice */
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase()).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   STRAIGHT LINES: what the Start and Step, the Parallel and Perpendicular
   and the mixed papers share. A line is { m, c } or { k } (upright), as in
   the teaching tool.
   ===================================================================== */
const { LN, UP, eqH, sameL, yOf, crossOf, perpOf, readL } = SS;
const VS = { chart:"What stays the same?", every:"For every", start:"A start and a step", temp:"Two thermometers", read:"Read the line", draw:"Draw the line", table:"From a table", on:"Is it on the line?", pick:"Four lines", par:"Two lines", perp:"A quarter turn", kind:"Two lines", eqn:"A line through a point" };
const E_ = (L, o) => eqH(L, o);
/* a line as it could be typed */
const numS = r => (r.n < 0 ? "-" : "") + Math.abs(r.n) + (r.d === 1 ? "" : "/" + r.d);
function eqSay(L){ if(L.k) return "x = " + numS(L.k); const m = L.m, c = L.c; if(!m.n) return "y = " + numS(c); return "y = " + (m.d === 1 && Math.abs(m.n) === 1 ? (m.n < 0 ? "-" : "") : numS(m)) + "x" + (c.n ? (c.n < 0 ? " - " : " + ") + numS({ n:Math.abs(c.n), d:c.d }) : ""); }
/* a line for the level: Sweet goes up in whole steps; Mild can go down; Medium and Spicy have fractions too */
const GRADSET = { sweet:"whole", mild:"whole", medium:"mix", spicy:"mix" };
function lineFor(level, o, ok){
  o = o || {}; const f = level === "spicy" ? .75 : level === "medium" ? .55 : 0;
  return withSet("ss", { grad:GRADSET[level], order:false }, () => tryQ(() => SS.makeLine(Object.assign({ f, no1:level !== "sweet" && Math.random() < .7 }, level === "sweet" ? { c0:0, c1:4 } : {}, o)), L => (level !== "sweet" || L.m.n > 0 && L.c.n > 0) && (!ok || ok(L)))) || LN(2, 1);
}
const LO = (q, o) => Object.assign({ eng:"ss", mq:q, stepT:{} }, o);
/* the usual wrong equations for a line, each with its reason */
function eqSlips(L, more){
  const m = L.m, c = L.c, out = (more || []).slice(), way = m.n < 0 ? "down" : "up";
  if(c.n){ out.push([LN(c, m), "The start and the step are the wrong way round: the step goes with x, because it happens x times."]); out.push([LN(m, -c.v === c.v ? 0 : rat(-c.n, c.d)), `The gradient is right. Check the start: it crosses the y-axis at ${ratT(c)}.`]); out.push([LN(m, 0), "Don’t forget the start: where does it cross the y-axis?"]); }
  if(m.n){ out.push([LN(rat(-m.n, m.d), c), `The start is right. From left to right the line goes ${way}, so the gradient is ${m.n < 0 ? "negative" : "positive"}.`]); out.push([LN(rat(m.d * Math.sign(m.n), Math.abs(m.n)), c), "That gradient is run ÷ rise. It should be rise ÷ run."]); out.push([LN(rat(-m.d * Math.sign(m.n), Math.abs(m.n)), c), "That gradient is run ÷ rise. It should be rise ÷ run."]); }
  const seen = [L], res = []; out.forEach(z => { if(z[0] && !seen.some(s => sameL(s, z[0]))){ seen.push(z[0]); res.push(z); } }); return res;
}
/* y = [ ]x + [ ] : the two numbers in their places */
const boxesQ = (o, L, sl) => { const m = L.m.v, c = L.c.v, neg = c < 0; return NUMQ(Object.assign({ calc:false }, o), [
  F(m, { al:"The gradient", frac:L.m.d > 1, w:"co", slips:slipL(m, [[Math.abs(c), "That is the start. The step goes with x, because it happens x times."], [-m, `Does it go up or down from left to right?`]].concat(sl && sl.m || [])) }),
  F(Math.abs(c), { al:"The start", w:"co", slips:slipL(Math.abs(c), [[m, "That is the step. The start is where x is 0."], [r6(m + c), "That is after one step. The start is where x is 0."]].concat(sl && sl.c || [])) })], `${Y_} = @0@${X_} ${neg ? "−" : "+"} @1@`); };
/* the line through two points, drawn on a grid: any two points of the line will do */
function drawQ(o, L, more){
  more = more || {}; const win = more.win || [-6, 6, -6, 6], from = more.from || null, n = from ? 1 : 2, m = L.m, on = p => L.k ? Math.abs(p[0] - L.k.v) < 1e-9 : Math.abs(yOf(L, p[0]) - p[1]) < 1e-9;
  const chk = ps => { const P = from ? [from].concat(ps) : ps, [a, b] = P; if(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9) return { nudge:"Two different points, please: those two are the same." }; if(P.every(on)) return true;
    const g = more.slip && more.slip(P); if(g) return g; if(L.k || !m.n) return "";
    if(a[0] === b[0]) return "That line stands straight up."; const mm = rat(b[1] - a[1], b[0] - a[0]), c = a[1] - mm.v * a[0]; if(!from && Math.abs(mm.v - m.v) < 1e-9) return `It is just as steep as it should be, but it crosses the y-axis at ${vs(r6(c), 2)}, not at ${ratT(L.c)}.`; if(Math.abs(mm.v + m.v) < 1e-9) return `That line goes ${m.v > 0 ? "down" : "up"} from left to right.`; if(Math.abs(mm.v * m.v - 1) < 1e-9 || Math.abs(mm.v * m.v + 1) < 1e-9) return "That is run ÷ rise. The gradient is rise ÷ run: up or down for every 1 across."; return !from && Math.abs(c - L.c.v) < 1e-9 ? "It starts at the right place. Check the step." : ""; };
  const inW = p => p[0] >= win[0] && p[0] <= win[1] && p[1] >= win[2] && p[1] <= win[3], A = L.k ? [[L.k.v, 0], [L.k.v, 2]] : (() => { const p0 = from || [0, L.c.v], d = m.d, k = [1, -1, 2, -2].find(k => inW([p0[0] + k * d, p0[1] + k * m.n])) || 1; return [p0, [r6(p0[0] + k * d), r6(p0[1] + k * m.n)]]; })();
  return PLOTQ(o, Object.assign({ win, sq:25 }, more.plane), n, chk, from ? [A[1]] : A, { join:"line", from, names:more.names || null, ansDraw:(g, line) => { const z = clipLine(L, win); return z ? line(z, PLN.green, "7 6") : ""; } });
}
/* a small table of values for the question */
const tabQ = (xs, ys, hx, hy) => `<table class="tq"><tr><th>${hx || X_}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${hy || Y_}</th>${ys.map(y => `<td>${vs(y)}</td>`).join("")}</tr></table>`;
/* the tool's stories */
const EV = SS.EVERY, ST0 = SS.START, YUs = (s, v) => SS.YU(s, v), XUs = (s, x) => SS.XU(s, x);
/* a story's two things as they are said: "the distance", "the number of shirts" */
const nmX = s => /^(nights|shirts|serves)$/.test(s.x.n) ? `number of ${s.x.n}` : s.x.n, nmY = s => s.y.n === "savings" ? "amount you have" : /^(pages left|beats)$/.test(s.y.n) ? `number of ${s.y.n}` : s.y.n;
const letXY = s => `Let ${X_} be the ${nmX(s)}${s.x.u && s.x.u !== s.x.n && !s.x.n.includes(s.x.u) ? ` in ${s.x.u}` : ""}, and ${Y_} the ${nmY(s)}${s.y.$ ? " in dollars" : s.y.u && s.y.u !== s.y.n && !s.y.n.includes(s.y.u) && s.y.u !== "%" ? ` in ${s.y.u}` : s.y.u === "%" ? " as a percentage" : ""}.`;
let lastStory = "";
function startQ(dn, ok){ const L = ST0.filter(s => !!s.down === !!dn && s.id !== lastStory && (!ok || ok(s))), s = pick(L), p = s.mc ? pick(s.mc) : [pick(s.m), pick(s.c)], q = { tab:3, kind:dn ? "down" : "up", id:s.id, m:p[0], c:p[1] }; lastStory = s.id; return { q, s, m:q.m, c:q.c, L:LN(q.m, q.c), R:SS.derive(q) }; }
/* =====================================================================
   START AND STEP — from the tool of that name. What stays the same, a
   start and a step in a story, and lines to read, draw and write.
   ===================================================================== */
/* ---------- what stays the same ---------- */
function sChart(level){
  const op = pick(["sum", "sum", "diff", "quo"]), v = pick(SS.OPS[op].vals), q = { tab:1, kind:"chart", op, v }, R = SS.derive(q), H = R.hits.filter(p => p[0] > 0 && p[1] > 0), T = { sum:[`${X_} + ${Y_}`, "+"], diff:[`${Y_} − ${X_}`, "−"], quo:[`${Y_} ÷ ${X_}`, "÷"] }, f = SS.OPS, a = H[0], b = H[1], bad = Object.keys(T).filter(k => k !== op);
  const val = (k, p) => vs(r6(f[k].f(p[0], p[1])), 2), w = k => `Try two of the points. ${T[k][0]} is ${val(k, a)} at ${NW(PT(a))}, but ${val(k, b)} at ${NW(PT(b))}.`;
  return MC(LO(q, { cat:"ss-same", start:"eq", stop:"eq", only:["eq"], only2:["chart", "all", "step", "eq"], view:VS.chart, scn:{ skip:["lab"] }, stepT:{ eq:["Points on a line", "Read a few of the points. What do their two numbers have in common?"] }, key:"ch" + op, q:"What stays the same at every point on this line?", opts:[T[op][0], T[bad[0]][0], T[bad[1]][0], `${Y_}`], whys:[null, w(bad[0]), w(bad[1]), `${Y_} is ${vs(a[1])} at ${NW(PT(a))}, but ${vs(b[1])} at ${NW(PT(b))}.`], two:true,
    why:() => `${T[op][0]} is ${vs(v)} at every point: ${NW(PT(a))}, ${NW(PT(b))}, ${NW(PT(H[2] || H[1]))}… So the equation is ${E_(R.L)}.` }));
}
function sProd(level){
  const v = pick([12, 18, 20, 24]), q = { tab:1, kind:"chart", op:"prod", v }, a = pick([3, 4, 5]);
  return MC(LO(q, { cat:"ss-same", after:true, start:"chart", only:["chart", "all", "step", "eq"], view:VS.chart, key:"prod", q:"Which rule does <b>not</b> give a straight line?", opts:[`${X_} × ${Y_} = ${v}`, `${X_} + ${Y_} = ${v}`, `${Y_} − ${X_} = ${a}`, `${Y_} ÷ ${X_} = ${a}`], whys:[null, `When ${X_} goes up 1, ${Y_} always goes down 1.`, `When ${X_} goes up 1, ${Y_} always goes up 1.`, `When ${X_} goes up 1, ${Y_} always goes up ${a}.`], two:true, why:() => `For a straight line, ${Y_} has to change by the same amount for every 1 across. With ${NW(`${X_} × ${Y_} = ${v}`)} the steps keep changing: ${NW(PT([1, v]))}, ${NW(PT([2, v / 2]))}, ${NW(PT([3, r6(v / 3)]))}…`.replace(PT([3, r6(v / 3)]), v % 3 ? PT([4, v / 4]) : PT([3, v / 3])) }));
}
/* ---------- stories ---------- */
const STO = (z, o) => LO(z.q, Object.assign({ view:VS.start, start:"start", only:["start", "step", "join", "rule"] }, o));
const storyWhy = z => `The start is ${YUs(z.s, z.c)}, and it happens once. The step is ${YUs(z.s, Math.abs(z.m))} ${z.m < 0 ? "less" : "more"} for every ${z.s.x.one}, so it goes with ${X_}: ${E_(z.L)}.`;
function sStory(level){
  const z = startQ(level === "sweet" ? false : level === "mild" ? Math.random() < .5 : Math.random() < .65);
  if(level === "sweet") return boxesQ(STO(z, { cat:"ss-story", stop:"step", key:"st" + z.s.id, q:`${z.s.say(z.m, z.c)} ${letXY(z.s)} Finish the equation.`, why:() => storyWhy(z) }), z.L);
  return EQNQ(STO(z, { cat:"ss-story", stop:"step", key:"st" + z.s.id, q:`${z.s.say(z.m, z.c)} ${letXY(z.s)} What is the equation?`, why:() => storyWhy(z) }), z.L, eqSlips(z.L));
}
function sPair(level){
  const s = pick(EV.filter(s => s.m[0] > 0 && !["pi", "unit"].includes(s.id))), m = pick(s.m), q = { tab:2, kind:"story", id:s.id, m }, n = pick([4, 5, 6, 8]);
  return NUMQ(LO(q, { cat:"ss-pair", start:"pair", stop:"pair", only:["pair", "swing", "step", "eq"], view:VS.every, key:"pr" + s.id, q:`${s.say(m)} What goes with ${XUs(s, n)}?`, why:() => `Every ${s.x.one} brings the same amount, ${YUs(s, m)}: ${NW(`${n} × ${vs(m)} = ${vs(n * m)}`)}.` }), [F(n * m, { unit:s.y.$ ? "" : s.y.s || s.y.u, slips:slipL(n * m, [[n + m, `Each ${s.x.one} brings another ${YUs(s, m)}, so multiply.`], [(n - 1) * m, `Count again: that is ${n - 1} lots.`], [m, `That is for 1 ${s.x.one}.`]]) })], s.y.$ ? "$ @0@" : "@0@");
}
function sGraphS(level){
  const z = startQ(level === "sweet" ? false : Math.random() < .5), st = toolSteps("ss", z.q, { pred:true }).get("pred"), a = st.ask, ok = a.opts.find(o => o[0] === "ok"), rest = a.opts.filter(o => o !== ok), dn = z.m < 0, W = { zero:dn ? "That one starts at 0 and goes up." : `That one starts at 0, but the start is ${YUs(z.s, z.c)}.`, other:dn ? "That one goes up. This story goes down." : "That one goes down. This story goes up.", curve:"That one bends: its steps keep changing. Here every step is the same." };
  const pic = o => ({ svg:/<svg/.test(o[1]) ? o[1] : o[2], name:/<svg/.test(o[1]) ? o[2] || "" : o[1] });
  return MC(STO(z, { cat:"ss-graph", stop:"start", key:"gs" + z.s.id, gph:true, q:`${z.s.say(z.m, z.c)} Which graph tells the story?`, opts:[ok].concat(rest).map(pic), whys:[null].concat(rest.map(o => W[o[0]])), why:() => `It starts at ${YUs(z.s, z.c)}, not at 0. Then it goes ${dn ? "down" : "up"} by the same step for every ${z.s.x.one}: a straight line.` }));
}
function sMeanN(level){
  const dn = level === "sweet" ? false : Math.random() < .6, z = startQ(dn), { s, m, c, L } = z, k = level === "sweet" ? pick(["c", "m"]) : pick(["c", "m", "m"]), M = Math.abs(m), step = `How much the ${nmY(s)} goes ${dn ? "down" : "up"} for every ${s.x.one}`;
  return MC(STO(z, { cat:"ss-mean", start:"step", stop:"step", only:["step"], only2:["start", "step", "rule"], stepT:{ step:["The graph", "Where does it begin? What happens for every 1 across?"] }, key:"mn" + k + s.id, q:`${s.t}: ${E_(L)}. ${X_} is the ${nmX(s)} and ${Y_} is the ${nmY(s)}. What does the ${k === "c" ? vs(c) : vs(m)} tell us?`, opts:k === "c" ? [cap(s.start), step, `The number of ${s.x.u} at the end`, `The most the ${nmY(s)} can go ${dn ? "down" : "up"}`] : [step, cap(s.start), `The ${nmY(s)} after 1 ${s.x.one}`, `The number of ${s.x.u} it takes`],
    whys:k === "c" ? [null, `That is the number with ${X_}: ${vs(m)}.`, `${X_} is the ${nmX(s)}. ${vs(c)} is where the graph meets the side.`, `It is where the graph begins, when ${X_} is 0.`] : [null, `That is the number on its own: ${vs(c)}.`, `After 1 ${s.x.one} it is ${YUs(s, c + m)}: the start and one step.`, `${X_} is the ${nmX(s)}. The ${vs(m)} is multiplied by it.`],
    why:() => k === "c" ? `When ${X_} = 0, ${Y_} = ${vs(c)}: ${s.start}.` : `Each extra ${s.x.one} ${dn ? "takes away" : "adds"} ${YUs(s, M)}: the gradient, in ${s.per}.` }));
}
function sDbl(level){
  if(level === "spicy" || level === "medium" && Math.random() < .5){ const m = pick([2, 3, 4]), c = pick([1, 3, 5]); return MC({ cat:"ss-dbl", key:"dblw", q:`${X_} is doubled. For which of these does ${Y_} always double too?`, opts:[E_(LN(m, 0)), E_(LN(m, c)), E_(LN(1, m)), E_(LN(0, m))], whys:[null, `Try ${X_} = 1 and ${X_} = 2: ${Y_} is ${m + c}, then ${2 * m + c}. The start doesn’t double.`, `Try ${X_} = 1 and ${X_} = 2: ${Y_} is ${m + 1}, then ${m + 2}.`, `${Y_} is always ${m}. It never changes.`], two:true, why:() => `Doubling works when the line goes through (0, 0). In ${E_(LN(m, 0))} there is no start to leave behind, so ${Y_} is proportional to ${X_}.` }); }
  const z = startQ(false), { s, m, c } = z, a = z.R.a, y1 = c + m * a, y2 = c + 2 * m * a;
  return NUMQ(STO(z, { cat:"ss-dbl", stop:"step", only:["start", "step", "rule", "dbl"], key:"dbl" + s.id, q:`${s.say(m, c)} ${s.x.n === "time" ? "After" : "For"} ${XUs(s, a)} the ${nmY(s)} is ${YUs(s, y1)}. What is it ${s.x.n === "time" ? "after" : "for"} ${XUs(s, 2 * a)}?`, why:() => `The start is there only once. The steps double, from ${YUs(s, m * a)} to ${YUs(s, 2 * m * a)}: ${NW(`${vs(c)} + ${vs(2 * m * a)} = ${vs(y2)}`)}.` }),
    [F(y2, { unit:s.y.$ ? "" : s.y.s || s.y.u, slips:slipL(y2, [[2 * y1, "Doubling the answer doubles the start as well. The start is there only once."], [2 * m * a, "That is the steps. Don’t forget the start."], [y1 + a, `${XUs(s, a)} more adds ${a} steps of ${YUs(s, m)}, not ${a}.`]]) })], s.y.$ ? "$ @0@" : "@0@");
}
function sZero(level){
  if(level === "spicy"){ const L = lineFor("mild", { c:true }, L => { const x = -L.c.v / L.m.v; return isInt(x) && Math.abs(x) <= 6 && Math.abs(x) !== Math.abs(L.c.v) && Math.abs(L.m.v) !== 1; }), xi = r6(-L.c.v / L.m.v), q = { tab:3, kind:"plain", L };
    return NUMQ(LO(q, { cat:"ss-zero", after:true, start:"start", only:["start", "xint"], view:VS.read, key:"xint", q:`Where does ${E_(L)} cross the ${X_}-axis?`, why:() => `On the ${X_}-axis, ${Y_} is 0. ${NW(`0 = ${eqH(L).replace(/^.*?= /, "<span>")}`)} when ${X_} = ${vs(xi)}.` }), [F(xi, { slips:slipL(xi, [[-xi, "Put it back into the equation. Is y equal to 0?"], [L.c.v, "That is where it crosses the y-axis, when x is 0."], [r6(L.c.v / L.m.v), "Put it back into the equation. Is y equal to 0?"], [r6(L.m.v / L.c.v), "Turn the division round."]]) })], `${X_} = @0@`); }
  const z = startQ(true, s => !s.below), { s, m, c, R } = z, n = R.z;
  return NUMQ(STO(z, { cat:"ss-zero", stop:"step", only:["start", "step", "rule", "zero", "past"], key:"zero" + s.id, q:`${s.say(m, c)} When does the graph reach 0?`, why:() => `Each ${s.x.one} takes away ${YUs(s, -m)}: ${NW(`${vs(c)} ÷ ${vs(-m)} = ${vs(n)}`)}. After ${XUs(s, n)}, ${s.zero}.` }), [F(n, { unit:n === 1 ? s.x.one : s.x.u, slips:slipL(n, [[c + m, `That is after one ${s.x.one}. How many until there is nothing left?`], [r6(-m / c), "Turn the division round: how many steps fit into the start?"], [-n, "Time goes forwards from 0."]]) })], "after @0@");
}
function sStop(level){
  const z = startQ(true, s => s.id !== "novel"), { s, m, c, L, R } = z, n = R.z, x = n + pick([1, 2]), y = c + m * x;
  const good = s.below ? `It is ${YUs(s, Math.abs(y))} below zero up there: the line still makes sense` : `${cap(s.zero)} at ${XUs(s, n)}, so the line stops telling the truth there`;
  return MC(STO(z, { cat:"ss-stop", after:true, only:["start", "step", "rule", "zero", "past"], key:"stop" + s.id, q:`${s.say(m, c)} The equation is ${E_(L)}. Put in ${X_} = ${vs(x)} and it gives ${Y_} = ${vs(y)}. What does that mean?`, opts:[good, "There must be a mistake in the working", s.below ? "A temperature can’t be negative, so the line stops at 0" : `The ${nmY(s)} really is ${YUs(s, y)}`, "The graph should have been a curve"], whys:[null, `The working is right: ${NW(SS.subH(L, x))} = ${vs(y)}. Does the answer fit the story?`, s.below ? "A temperature can be below 0 °C. That is freezing weather." : `Can the ${nmY(s)} be less than nothing?`, "Every step is the same, so it is a straight line."], why:() => s.stop }));
}
function sJoin(level){
  const z = startQ(Math.random() < .5), { s, m, c } = z;
  return MC(STO(z, { cat:"ss-join", start:"step", stop:"step", only:["step"], only2:["start", "step", "join", "rule"], stepT:{ step:["Dots so far", `One dot for each whole number of ${s.x.u}.`] }, key:"join" + s.id, q:`${s.say(m, c)} Should the dots on the graph be joined?`, opts:[`Yes: ${X_} can be any number in between, like 2½`, `No: only whole numbers of ${s.x.u} make sense`, "Yes: dots on a graph are always joined", "No: dots in a straight line are never joined"], right:s.joined ? 0 : 1, keep:true, whys:[s.joined ? null : `What would 2½ ${s.x.u} mean here?`, s.joined ? `What about 2½ ${s.x.u}?` : null, "It depends on the story: does anything happen in between?", "It depends on the story: does anything happen in between?"], why:() => s.why }));
}
function sTemp(level){
  const q = { tab:3, kind:"temp" }, back = Math.random() < .5, C = back ? pick([5, 15, 25, 30, 35, -5]) : pick([5, 15, 25, 35, -5]), Fv = r6(C * 1.8 + 32), eq = E_(SS.derive(q).L, { x:"C", y:"F" }), O1 = LO(q, { cat:"ss-temp", after:true, start:"pair", only:["pair", "every", "swing", "step", "eq", "ints"], view:VS.temp });
  if(Math.random() < .3) return MC(Object.assign(O1, { only:["pair", "every", "twice", "swing", "eq"], key:"twice", q:"It is 20 °C today, and it was 10 °C yesterday. Is it twice as hot today?", opts:["No: in °F it is 68 against 50, and that isn’t twice", "Yes: 20 is twice 10", "Yes: twice as many degrees is twice the heat", "No: it is 20 times as hot"], whys:[null, "Read the same two days in °F: 50 °F and 68 °F. The answer can’t depend on the thermometer.", "The zeros of the two scales are in different places, so “twice” means nothing here.", "The temperature went up by 10 degrees."], why:() => "“Twice as much” only makes sense when 0 means nothing at all. 0 °C is just where water freezes: 32 °F on the other scale." }));
  if(back) return NUMQ(Object.assign(O1, { key:"tb", q:`${eq} changes °C to °F. It is ${vs(Fv)} °F in New York. What is that in °C?`, why:() => `Undo it: take away 32, then divide by 1.8. ${NW(`${vs(Fv)} − 32 = ${vs(r6(Fv - 32))}`)}, and ${NW(`${vs(r6(Fv - 32))} ÷ 1.8 = ${vs(C)}`)}.` }), [F(C, { unit:"°C", slips:slipL(C, [[r6(Fv * 1.8 + 32), "That changes °C to °F. Go the other way."], [rd(Fv / 1.8, 1), "Take away the 32 first: it was added last."], [rd(Fv / 1.8 - 32, 1), "Take away the 32 first, then divide."], [r6(Fv - 32), "Now divide by 1.8."]]) })]);
  return NUMQ(Object.assign(O1, { key:"tf", q:`${eq} changes °C to °F. What is ${vs(C)} °C in °F?`, why:() => `${NW(`1.8 × ${neg(C)} + 32 = ${vs(r6(1.8 * C))} + 32 = ${vs(Fv)}`)}.` }), [F(Fv, { unit:"°F", slips:slipL(Fv, [[r6(1.8 * C), "Don’t forget the start: add 32."], [r6((C + 32) * 1.8), "Multiply first, then add the 32."], [r6(C + 32), "Every 1 °C is 1.8 °F, so multiply first."]]) })]);
}
/* ---------- read, draw and write a line ---------- */
const readWhy = L => `It crosses the ${Y_}-axis at ${ratT(L.c)}, so ${NW(`${C_} = ${ratT(L.c)}`)}. From there it goes ${L.m.n < 0 ? "down" : "up"} ${vs(Math.abs(L.m.n))} for every ${vs(L.m.d)} across, so ${NW(`${M_} = ${ratH(L.m)}`)}. ${E_(L)}.`;
function sRead(level){
  const L = lineFor(level, { c:level !== "sweet" }), q = { tab:4, kind:"read", L }, o = LO(q, { cat:"ss-read", start:"start", stop:"step", only:["start", "step", "eq", "chk"], view:VS.read, scn:level === "medium" || level === "spicy" ? { skip:["Xc"] } : null, stepT:{ start:["Find the start", `Where does the line cross the ${Y_}-axis?`], step:["Find the step", "From the start, go across and then up or down to a grid point on the line."] }, key:"read" + (L.m.n < 0 ? "d" : "u") + (L.m.d > 1 ? "f" : ""), q:"What is the equation of this line?", why:() => readWhy(L) });
  if(level === "sweet") return boxesQ(o, L); return EQNQ(o, L, eqSlips(L, SS.derive(q).xi != null && isInt(SS.derive(q).xi) ? [[LN(L.m, SS.derive(q).xi), "That is where it crosses the x-axis. The start is on the y-axis."]] : []));
}
function sDraw(level){
  const L = lineFor(level, {}, L => Math.abs(L.c.v) <= 5), flip = level !== "sweet" && L.c.n !== 0 && Math.random() < .5, gen = level === "spicy" && L.m.d <= 3 && Math.random() < .55, sg = v => v < 0 ? "−" : "+";
  /* the same line written another way: ax + by = c */
  const G1 = () => { const a = -L.m.n, b = L.m.d, k = L.c.v * b, s = a < 0 ? -1 : 1, co = (v, t) => (Math.abs(v) === 1 ? "" : vs(Math.abs(v))) + t; return `<span class="nw eqn">${co(a * s, X_)} ${sg(b * s)} ${co(b * s, Y_)} = ${vs(k * s)}</span>`; };
  return drawQ({ cat:"ss-draw", key:"draw" + (gen ? "g" : ""), q:`Draw the line ${gen ? G1() : E_(L, { flip })}: click two points it goes through.`, why:() => gen ? `Find two points that fit, or rearrange it: ${E_(L)}. It starts at ${NW(PT([0, L.c.v]))}, then goes ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${L.m.n < 0 ? "down" : "up"}.` : `Start at ${NW(PT([0, L.c.v]))} on the ${Y_}-axis. Then the step: ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${L.m.n < 0 ? "down" : "up"}.` }, L, { slip:P => { const [a, b] = P; if(a[0] === b[0]) return ""; const mm = rat(b[1] - a[1], b[0] - a[0]), c = a[1] - mm.v * a[0]; return L.c.n && Math.abs(mm.v - L.c.v) < 1e-9 && Math.abs(c - L.m.v) < 1e-9 ? "The start and the step are the wrong way round." : ""; } });
}
function sTable(level){
  if(level === "spicy"){ const L = lineFor("medium", { c:true }, L => L.m.d <= 2), d = L.m.d, xs = pick([[1, 3, 4, 7], [2, 3, 5, 8], [1, 2, 5, 6]]).map(x => x * d), ys = xs.map(x => yOf(L, x)); if(ys.some(y => Math.abs(y) > 25)) return sTable(level);
    return EQNQ(LO({ tab:4, kind:"read", L }, { cat:"ss-table", after:true, start:"start", only:["start", "step", "eq"], view:VS.read, key:"tabg", q:`The points in this table are on a straight line. Look carefully at the ${X_} row. What is the equation?${tabQ(xs, ys)}`, why:() => `From the first pair to the last, ${X_} goes up ${vs(xs[3] - xs[0])} and ${Y_} goes ${ys[3] < ys[0] ? "down" : "up"} ${vs(Math.abs(ys[3] - ys[0]))}: ${NW(`${M_} = ${ratH(L.m)}`)}. Go back from ${NW(PT([xs[0], ys[0]]))} to ${X_} = 0 to find the start: ${ratT(L.c)}. ${E_(L)}.` }), L, eqSlips(L, [[LN(rat(ys[1] - ys[0], 1), L.c), "Look at how far x goes up as well: gradient = change in y ÷ change in x."], [LN(L.m, ys[0]), `${vs(ys[0])} goes with x = ${vs(xs[0])}. The start goes with x = 0.`]])); }
  const q = Object.assign(withSet("ss", { grad:level === "medium" ? "frac" : "whole", order:false }, () => tryQ(() => SS.makeTable(), q => level !== "sweet" || q.L.m.n > 0 && q.L.c.n > 0)), { tab:4, flip:false }), R = SS.derive(q), L = q.L, d = r6(L.m.v * R.dx), o = LO(q, { cat:"ss-table", start:"fill", stop:"same", only:["fill", "same", "zero", "join"], view:VS.table, stepT:{ fill:["The points", "Each pair in the table is one point."], same:["From one to the next", `Look at the ${Y_} row. What is it doing? And the ${X_} row?`] }, key:"tab", q:`What is the equation for this table?${tabQ(q.xs, R.rows.map(r => r[1]))}`, why:() => `When ${X_} = 0, ${Y_} = ${vs(L.c.v)}: that is the start. ${Y_} goes ${d < 0 ? "down" : "up"} ${vs(Math.abs(d))} for every ${vs(R.dx)} across, so ${NW(`${M_} = ${ratH(L.m)}`)}. ${E_(L)}.` });
  const sl = [[LN(rat(d, 1), L.c), `${Y_} changes by ${vs(d)}, but ${X_} goes up ${vs(R.dx)} each time. How much is that for every 1 across?`], [LN(L.m, R.rows[0][1]), `${vs(R.rows[0][1])} is the first number in the table, but it goes with x = ${vs(R.rows[0][0])}. The start goes with x = 0.`]];
  return level === "sweet" ? boxesQ(Object.assign(o, { q:o.q.replace("What is the equation for this table?", "Finish the equation for this table.") }), L, { c:[[R.rows[0][1], `That goes with x = ${vs(R.rows[0][0])}. The start goes with x = 0.`]] }) : EQNQ(o, L, eqSlips(L, sl));
}
function sOn(level){
  if(level === "sweet"){ const L = lineFor(level, {}, L => L.m.v > 1), x = pick([3, 4, 5, 6]), y = yOf(L, x); return NUMQ(LO({ tab:4, kind:"on", L, P:[x, y > 6 ? 6 : y] }, { cat:"ss-on", mq:null, key:"on1", q:`The line ${E_(L)} goes through the point ${NW(`(${x}, ?)`)}. What is the missing number?`, why:() => `Put ${X_} = ${x} into the equation: ${SS.subH(L, x)} = ${vs(y)}.` }), [F(y, { slips:slipL(y, [[r6(L.m.v + x + L.c.v), `${E_(L).replace(/<[^>]+>/g, "")}: the number with x is multiplied by it.`], [r6(L.m.v * x), "Don’t forget the start."], [r6((x + L.c.v) * L.m.v), "Multiply first, then add the start."]]) })], `${Y_} = @0@`); }
  const q = Object.assign(withSet("ss", { grad:"mix", order:true }, () => tryQ(() => SS.makeOn(), q => true)), { tab:4 }), R = SS.derive(q), [x, y] = q.P, L = ["y", "a", "b"], ok = R.ok ? "y" : R.d > 0 ? "a" : "b";
  return MC(LO(q, { cat:"ss-on", start:"sub", stop:"sub", only:["sub", "see"], view:VS.on, stepT:{ sub:["The point P", "No line yet. What does the equation give at P’s x?"] }, key:"on" + ok, q:`Is P${NW(PT(q.P))} on the line ${E_(q.L, { flip:q.flip })}?`, opts:["Yes, P is on the line", "No, P is above the line", "No, P is below the line"], right:L.indexOf(ok), keep:true, whys:L.map(k => k === ok ? null : `Put ${X_} = ${vs(x)} into the equation. What does it give for ${Y_}?`),
    why:() => `At ${X_} = ${vs(x)} the line is at ${SS.subH(q.L, x)} = ${vs(R.y)}, and P is at ${vs(y)}. ${R.ok ? "They match." : `So P is ${vs(Math.abs(R.d))} ${R.d > 0 ? "above" : "below"} the line.`}` }));
}
function sPick(level){
  const q = Object.assign(withSet("ss", { grad:level === "mild" ? "whole" : "mix", order:true }, () => SS.makePick()), { tab:4 }), R = SS.derive(q), L = q.L, W = { swap:l => `Line @ starts at ${ratT(l.L.c)}. The start is the number on its own: ${vs(L.c.v)}.`, neg:l => `Line @ starts in the right place, but it goes ${l.L.m.n < 0 ? "down" : "up"}.`, low:l => `Line @ is just as steep, but it starts at ${ratT(l.L.c)}.` };
  const w = (l, i) => { if(l.t === "ok") return null; const t = l.t === "swap" && sameL({ m:l.L.m, c:L.c }, l.L) ? `Line ${"ABCD"[i]} starts in the right place. Check how steep it is.` : W[l.t](l).replace("@", "ABCD"[i]); return t; };
  return MC(LO(q, { cat:"ss-pick", start:"pred", stop:"pred", only:["pred"], only2:["pred", "start", "step", "eq"], view:VS.pick, stepT:{ pred:["Four lines", "Where does each one start? Does it go up or down, and by how much?"] }, key:"pick", q:`Which line is ${E_(L, { flip:q.flip })}?`, opts:["A", "B", "C", "D"], right:"ABCD".indexOf(R.ok), keep:true, row:true, whys:q.list.map(w), why:() => `It has to cross the ${Y_}-axis at ${ratT(L.c)}, then go ${L.m.n < 0 ? "down" : "up"} ${ratT(absR(L.m))} for every 1 across. Only line ${R.ok} does both.` }));
}
function sHV(level){
  const hor = Math.random() < .5, v = level === "sweet" ? pick([2, 3, 4, 5, 6, 7]) : pick([-5, -4, -3, -2, 2, 3, 4, 5]), L = hor ? LN(0, v) : UP(v), other = hor ? UP(v) : LN(0, v), W = hor ? "horizontal" : "vertical";
  const why = () => hor ? `Every point on it has a height of ${vs(v)}, whatever ${X_} is: ${NW(PT([0, v]))}, ${NW(PT([1, v]))}, ${NW(PT([2, v]))}… So it is ${E_(L)}.` : `Every point on it is ${vs(v)} along, whatever ${Y_} is: ${NW(PT([v, 0]))}, ${NW(PT([v, 1]))}, ${NW(PT([v, 2]))}… So it is ${E_(L)}.`;
  const sl = [[other, `Read a few points on the line. Which number stays the same, ${NW("x or y")}?`]].concat(hor ? [[LN(v, 0), "The line doesn’t go up at all."]] : [[LN(v, 0), "That line slopes. This one stands straight up."]]);
  if(level === "sweet"){ const q = { tab:1, kind:"chart", op:hor ? "y" : "x", v }; return MC(LO(q, { cat:"ss-hv", start:"eq", stop:"eq", only:["eq"], only2:["chart", "all", "step", "eq"], scn:{ skip:["lab"] }, view:VS.chart, stepT:{ eq:["Points on a line", "Read a few of the points. Which number stays the same?"] }, key:"hv" + (hor ? "h" : "v"), q:"What is the equation of this line?", opts:[E_(L), E_(other), E_(LN(v, 0)), `<span class="nw eqn">${X_} + ${Y_} = ${v}</span>`], whys:[null, `Every point has the same ${hor ? Y_ : X_}, not the same ${hor ? X_ : Y_}.`, `That line slopes: up ${v} for every 1 across.`, `Try a point: ${NW(PT(hor ? [1, v] : [v, 1]))} adds to ${v + 1}.`], two:true, why })); }
  if(level === "mild" || Math.random() < .4) return EQNQ({ cat:"ss-hv", key:"hve" + (hor ? "h" : "v"), pic:planeSVG({ win:[-6, 6, -6, 6], sq:22, lines:[{ L, c:PLN.teal, sw:3.2 }], aria:`A ${W} line` }), q:"What is the equation of this line?", why }, L, sl);
  const P = hor ? [pick([-4, -3, 3, 4, 6]), v] : [v, pick([-4, -3, 3, 4, 6].filter(z => z !== v))];
  return EQNQ({ cat:"ss-hv", key:"hvp" + (hor ? "h" : "v"), q:`A ${W} line goes through ${NW(PT(P))}. What is its equation?`, why:() => hor ? `A horizontal line keeps the same height. Every point on it has ${Y_} = ${vs(v)}, so it is ${E_(L)}.` : `A vertical line stands straight up. Every point on it has ${X_} = ${vs(v)}, so it is ${E_(L)}.` }, L, [[hor ? UP(P[0]) : LN(0, P[1]), `That line does go through the point, but it is ${hor ? "vertical" : "horizontal"}.`], [other, `Does it go through ${PT(P)}? Which number stays the same on a ${W} line?`]]);
}
function sEqn2(level){
  if(Math.random() < .5){ const S1 = [["A taxi charges a fixed amount to get in, then the same for every kilometre.", "km", "kilometre", [[3, 5], [2, 6], [3, 4]], "to get in"], ["An electrician charges a fee to visit, then the same for every hour.", "hours", "hour", [[80, 60], [90, 70], [95, 85]], "to visit"], ["A printer charges a fixed amount to set up, then the same for every shirt.", "shirts", "shirt", [[8, 30], [6, 45], [12, 40]], "to set up"]], [t, u, one, mc, w] = pick(S1), [m, c] = pick(mc), [a, b] = u === "hours" ? pick([[2, 5], [1, 4], [2, 4]]) : u === "km" ? pick([[4, 9], [5, 12], [6, 10]]) : pick([[10, 25], [5, 20], [10, 30]]), L = LN(m, c), ya = c + m * a, yb = c + m * b;
    return EQNQ({ cat:"ss-pts", calc:true, key:"pts" + one, q:`${t} ${a} ${u} cost${u === "km" ? "s" : u === "hours" ? "" : ""} ${money(ya)}, and ${b} ${u} cost${u === "km" ? "s" : ""} ${money(yb)}. Write an equation for the cost, ${Y_} dollars, of ${X_} ${u}.`, why:() => `${b - a} more ${u} cost ${money(yb - ya)} more: ${NW(`${vs(yb - ya)} ÷ ${b - a} = ${vs(m)}`)} for each ${one}. Take ${a} lots of ${money(m)} from ${money(ya)} and ${money(c)} is left: the cost ${w}. ${E_(L)}.` }, L, eqSlips(L, [[LN(rat(ya, a), 0), `That shares the whole ${money(ya)} over ${a} ${u}, but part of it is the fixed amount.`], [LN(rat(yb, b), 0), `That shares the whole ${money(yb)} over ${b} ${u}, but part of it is the fixed amount.`], [LN(m, ya), `${money(ya)} is for ${a} ${u}. What is the cost before any?`]])); }
  const L = lineFor("medium", { c:true }, L => L.m.d <= 3), xs = pick([[1, 3], [2, 5], [-1, 2], [-2, 1], [1, 4]]).map(x => x * L.m.d), P = xs.map(x => [x, yOf(L, x)]); if(P.some(p => Math.abs(p[1]) > 14)) return sEqn2(level);
  return EQNQ(LO({ tab:4, kind:"read", L }, { cat:"ss-pts", after:true, start:"start", only:["start", "step", "eq", "chk"], view:VS.read, key:"pts", q:`A line goes through ${NW(PT(P[0]))} and ${NW(PT(P[1]))}. What is its equation?`, why:() => `The gradient is ${NW(`${FR(vs(r6(P[1][1] - P[0][1])), vs(r6(P[1][0] - P[0][0])))} = ${ratH(L.m)}`)}. Put ${NW(PT(P[0]))} into ${NW(`${Y_} = ${ratH(L.m)}${X_} + ${C_}`)}: ${C_} is ${ratT(L.c)}. ${E_(L)}.` }), L, eqSlips(L, [[LN(L.m, P[0][1]), `${vs(P[0][1])} goes with x = ${vs(P[0][0])}. The start goes with x = 0.`]]));
}
/* ---------- spot the mistake ---------- */
function sMis(level){
  const who = pick(PEOPLE), k = pick(level === "mild" ? ["swap", "flat", "dbl", "down"] : level === "medium" ? ["swap", "step2", "dbl", "xint", "down"] : ["step2", "xint", "past", "dbl"]), end = "What is wrong with that?";
  if(k === "swap"){ const z = startQ(false, s => s.id === "taxi" || s.id === "plant" || s.id === "save"), { s, m, c, L } = z, B = LN(c, m); return MC(STO(z, { cat:"ss-mis", stop:"step", key:"mswap", q:`${s.say(m, c)} ${CLAIM(who, `“The equation is ${E_(B)}.”`)} ${end}`, opts:["The start and the step are the wrong way round", "It should have a minus sign", "The two numbers should be added together", "Nothing: that is right"], whys:[null, "This story goes up.", `Then every ${s.x.one} would add the start again.`, `Try ${X_} = 0. Does it give ${YUs(s, c)}?`], why:() => `The ${vs(m)} happens for every ${s.x.one}, so it goes with ${X_}. The ${vs(c)} happens once. ${E_(L)}.` })); }
  if(k === "dbl"){ const z = startQ(false), { s, m, c } = z, a = z.R.a, y = c + m * a; return MC(STO(z, { cat:"ss-mis", stop:"step", only:["start", "step", "rule", "dbl"], key:"mdbl", q:`${s.say(m, c)} ${CLAIM(who, `“${XUs(s, a)}: ${YUs(s, y)}. So ${XUs(s, 2 * a)}: ${YUs(s, 2 * y)}.”`)} ${end}`, opts:["That doubles the start as well, and the start is there only once", `It should be ${a} more, not twice as much`, "Doubling only works for lines that go down", "Nothing: that is right"], whys:[null, `Every ${s.x.one} adds ${YUs(s, m)}, not 1.`, "It works when the line goes through (0, 0), up or down.", `Work it out: the start, and ${2 * a} steps of ${YUs(s, m)}.`], why:() => `The start is ${YUs(s, c)} and ${2 * a} steps are ${YUs(s, 2 * a * m)}, so it is ${YUs(s, c + 2 * a * m)}.` })); }
  if(k === "flat"){ const v = pick([3, 4, -2, 5]); return MC({ cat:"ss-mis", key:"mflat", pic:planeSVG({ win:[-6, 6, -6, 6], sq:21, lines:[{ L:UP(v), c:PLN.teal, sw:3.2 }], aria:"A vertical line" }), q:`${CLAIM(who, `“This line is ${E_(LN(0, v))}, because it is a straight up line at ${vs(v)}.”`)} ${end}`, opts:[`Every point on it has ${X_} = ${vs(v)}, so it is ${E_(UP(v))}`, `It should be ${E_(LN(v, 0))}`, "A vertical line has no equation", "Nothing: that is right"], whys:[null, "That line slopes, and goes through (0, 0).", `It has no gradient, but it does have an equation: what is the same at every point?`, `Read two points on the line. Is it ${NW("y")} that stays the same?`], why:() => `Read the points: ${NW(PT([v, 0]))}, ${NW(PT([v, 1]))}, ${NW(PT([v, 2]))}. It is ${X_} that stays the same. ${E_(LN(0, v))} is a horizontal line.` }); }
  if(k === "down"){ const L = lineFor("mild", { c:true }, L => L.m.n < 0 && Math.abs(L.m.v) !== Math.abs(L.c.v)), q = { tab:4, kind:"read", L }; return MC(LO(q, { cat:"ss-mis", start:"start", stop:"step", only:["start", "step", "eq", "chk"], view:VS.read, stepT:{ start:["Find the start", `Where does the line cross the ${Y_}-axis?`], step:["Find the step", "From the start, go across, then to the line."] }, key:"mdown", q:`${CLAIM(who, `“This line is ${E_(LN(-L.m.v, L.c))}.”`)} ${end}`, opts:["The line goes down from left to right, so its gradient is negative", "The start is wrong", "The gradient should be run ÷ rise", "Nothing: that is right"], whys:[null, `It does cross the ${Y_}-axis at ${ratT(L.c)}.`, "The gradient is rise ÷ run.", "Read it from left to right: does it go up?"], why:() => `The start is right. It goes down ${vs(Math.abs(L.m.v))} for every 1 across, so the equation is ${E_(L)}.` })); }
  if(k === "xint"){ const L = lineFor("mild", { c:true }, L => isInt(L.c.v / L.m.v) && Math.abs(L.c.v / L.m.v) <= 5 && Math.abs(L.m.v) !== 1), xi = r6(-L.c.v / L.m.v), q = { tab:4, kind:"read", L }; return MC(LO(q, { cat:"ss-mis", start:"start", stop:"step", only:["start", "step", "eq", "chk"], view:VS.read, scn:{ skip:["Xc"] }, stepT:{ start:["The line", "Which axis is the start on?"], step:["The step", "From the start, go across, then to the line."] }, key:"mxint", q:`${CLAIM(who, `“It crosses at ${vs(xi)} and its gradient is ${vs(L.m.v)}, so it is ${E_(LN(L.m, xi))}.”`)} ${end}`, opts:[`${vs(xi)} is on the ${X_}-axis. The start is on the ${Y_}-axis`, "The gradient has the wrong sign", "The two numbers are the wrong way round", "Nothing: that is right"], whys:[null, "The gradient is right.", `Try ${X_} = 0 in the equation. Where should the line be?`, `Try ${X_} = 0 in the equation. Is the line there?`], why:() => `The start is where ${X_} = 0: at ${vs(L.c.v)} on the ${Y_}-axis. ${E_(L)}.` })); }
  if(k === "past"){ const z = startQ(true, s => !s.below), { s, m, c, L, R } = z; const x = R.z + 2; return MC(STO(z, { cat:"ss-mis", after:true, only:["start", "step", "rule", "zero", "past"], key:"mpast", q:`${s.say(m, c)} ${CLAIM(who, `“${E_(L)}, so after ${XUs(s, x)} the ${nmY(s)} is ${YUs(s, c + m * x)}.”`)} ${end}`, opts:[`The working is right, but the model only lasts until ${XUs(s, R.z)}`, "The equation is wrong", "The working is wrong", "Nothing: that is right"], whys:[null, "The start and the step are both right.", `${NW(SS.subH(L, x))} is ${vs(c + m * x)}. Does it fit the story?`, "Can that happen?"], why:() => `At ${XUs(s, R.z)}, ${s.zero}. ${s.stop}` })); }
  /* step2: the table goes up in 2s */
  const q = Object.assign(withSet("ss", { grad:"frac", order:false }, () => SS.makeTable()), { tab:4, flip:false }), R = SS.derive(q), L = q.L, d = r6(L.m.v * R.dx);
  return MC(LO(q, { cat:"ss-mis", start:"fill", stop:"same", only:["fill", "same", "zero", "join"], view:VS.table, stepT:{ fill:["The points", "Each pair in the table is one point."], same:["From one to the next", "How far across, and how far up or down?"] }, key:"mstep2", q:`${tabQ(q.xs, R.rows.map(r => r[1]))}${CLAIM(who, `“${Y_} goes ${d < 0 ? "down" : "up"} ${vs(Math.abs(d))} each time, so the gradient is ${vs(d)}.”`)} ${end}`, opts:[`${X_} goes up ${R.dx} each time, so share the ${vs(Math.abs(d))} over ${R.dx}`, `The gradient is ${vs(R.rows[0][1])}, the first number in the table`, "The points aren’t on a straight line", "Nothing: that is right"], whys:[null, "The gradient is how much y changes for every 1 across.", "Every step is the same, so they are.", `Look at the ${X_} row as well.`], why:() => `The gradient is for every 1 across: ${NW(`${M_} = ${FR(vs(d), vs(R.dx))}${R.dx === L.m.d ? "" : ` = ${ratH(L.m)}`}`)}.` }));
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea on a clear
   picture; Mild, lines that go down, starts that aren't zero, and the
   first mistakes; Medium, read it without the steps, and say what a
   number means; Spicy, where a model stops, two relationships at once,
   and working backwards.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof gWhich === "function") PLANS_Q.rg = {
  sweet:[L_(gWhich, "stop"), gRead, L_(gPart, "still"), gRate, gFast, L_(gWhich, "one"), gSame, gDraw, gMean, gSpeed],
  mild:[L_(gWhich, "back"), gRead, L_(gPart, "down"), gSpeed, gQuick, gDraw, L_(gRate, true), gFast, gSteeper, gMis],
  medium:[L_(gWhich, "change"), gTotal, L_(gSpeed, true), gMeet, L_(gFill, "step"), gTwo, L_(gRate, true), gDraw, ANY(gDouble, gSteeper), gMis],
  spicy:[L_(gWhich, "curve"), gAvg, gMeet, L_(gFill, "curve"), gStop, gTimes, gTax, gGlass, gCan, gMis]
};
if(typeof iGrad === "function") PLANS_Q.ip = {
  sweet:[iGrad, iSign, iMid, L_(iDist, "trip"), iRamp2, iLevel, iSame, iRoof, iPlotMid, iMean],
  mild:[iGrad, iMid, iSort, L_(iDist, "trip"), iRamp2, iPlotGrad, iSame, iCity, iBack, iMis],
  medium:[iGrad, iMid, L_(iDist, "root"), iBack, iRampN, iDbl, iWhich, iMap, iPlotGrad, iMis],
  spicy:[iForm, iUnk, L_(iDist, "root"), iBack, iMap, iShape, iWhich, iDbl, iColl, iMis]
};
if(typeof sTable === "function") PLANS_Q.ss = {
  sweet:[sChart, sStory, sRead, sMeanN, sTable, sHV, sDraw, sPair, sGraphS, sOn],
  mild:[sTable, sStory, sRead, sMeanN, sDraw, sDbl, sPick, sHV, sJoin, sMis],
  medium:[sRead, sStory, sTable, sDbl, sDraw, sZero, sOn, sMeanN, sPick, sMis],
  spicy:[sEqn2, sZero, sRead, sStop, sTable, sHV, sTemp, sDraw, sProd, sMis]
};
if(typeof pKind === "function") PLANS_Q.pp = {
  sweet:[pParG, pGap, pPick, pHV, pKind, pPerpG, pSortP, pDrawP, pEqnP, pTurn],
  mild:[pKind, pPerpG, pEqnP, pHV, pParG, pDrawP, pPick, pGap, pSortP, pMis],
  medium:[pKind, pEqnP, pPerpG, pEqnX, pSortP, pDrawX, pGap, pRight, pHV, pMis],
  spicy:[pEqnX, pKind, pRight, pQuad, pK, pEqnP, pDrawX, pGap, pSortP, pMis]
};
if(typeof mTwo === "function") PLANS_Q.mx = { sweet:[mTwo, mWhich], mild:[mTwo, mWhich, mInt], medium:[mCross, mTwo, mInt, mSim], spicy:[mCross, mSim, mInt, mBack] };
/* the mixed quiz: which paper each question comes from (mx: two relationships at once, only here) */
const MIXPAT = { sweet:["rg", "ip", "ss", "mx", "pp", "rg", "ss", "ip", "mx", "ss"], mild:["ss", "ip", "rg", "mx", "pp", "ss", "ip", "mx", "rg", "pp"], medium:["rg", "ss", "mx", "ip", "pp", "mx", "ss", "rg", "mx", "pp"], spicy:["mx", "ip", "ss", "mx", "pp", "rg", "mx", "ip", "ss", "mx"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__LRQ_DEBUG__) console.error(e); } } return last; };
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
const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);
function dropSteps(it){
  const st = E.ST, only = it.settled && it.only2 || it.only, keep = only ? [st[0]].concat(only.map(id => st.find(s => s.id === id)).filter(Boolean)) : st.filter(s => !DROPS.has(s.id) || s.id === it.start || s.id === it.stop);
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]); st.forEach((s, i) => { E.IDX[s.id] = i; });
}
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false; MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S; S.set.tab = it.mq.tab; Object.assign(S.set, { what:false, form:"frac" }, it.set || {});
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
    /* two answers in either order */
    if(s.unord && !res.every(r => r.ok)){ const sw = s.fields.map((f, i) => markNum(f, s.vals[n - 1 - i])); if(sw.every(r => r.ok)) res = sw; }
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const ok = res.every(r => r.ok), wr = res.find(r => !r.ok && !r.nudge), nu = res.find(r => r.nudge);
    if(!wr && nu) return { nudge:nu.nudge };
    const why = (res.find(r => r.why) || {}).why, half = !ok && res.some(r => r.ok) ? (k => k === 1 ? "One of the boxes is right. " : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven"][k] || k} of the boxes are right. `)(res.filter(r => r.ok).length) : "";
    return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || half}${why || half ? " " : ""}${s.why()}` };
  }
  if(s.t === "eqn"){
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
  return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, { cls:"plotS", svgA:` id="plotS" tabindex="${done ? -1 : 0}"`, aria:s.plane.aria || "A grid to click on. Use the arrow keys and Enter to place a point." }), `<g id="plotG">${plotInner(s)}</g>`)}`
    + (done ? "" : `<div class="plotF"><span id="plotM">${plotMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.pts.length ? "" : " disabled"}>Clear</button></div>`) + `</div>`;
}
const plotMsg = s => { const k = s.pts.length, at = s.names ? s.names[k] : null; return k >= s.n ? "Click a point again to take it away." : at ? `Click ${at}.` : s.n === 1 ? "Click your point." : `Click point ${k + 1} of ${s.n}.`; };
function answerHTML(it, s){
  const lock = isDone(s);
  if(s.t === "plot") return plotHTML(s);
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
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);
  const nf = s.fields.some(f => f.frac) && !lock;
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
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
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(isDone(s)){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], ne = allI.slice(allI.indexOf(inp) + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(ne){ ne.focus(); return; } check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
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
  "rg-which":"Which graph tells the story?", "rg-draw":"Draw a distance–time graph", "rg-part":"What is happening in this part?", "rg-read":"Read a value from a graph", "rg-fast":"Which part is fastest?", "rg-speed":"Speed from a graph", "rg-total":"Distance travelled", "rg-avg":"Average speed", "rg-two":"Two people on one graph",
  "rg-rate":"Find the gradient, with its units", "rg-mean":"What does the gradient mean?", "rg-same":"What stays the same? (a graph)", "rg-dbl":"Double it (a graph)", "rg-scale":"Two graphs, two scales", "rg-stop":"When does the graph stop making sense?", "rg-fill":"Glasses that fill", "rg-can":"Graphs nobody could walk", "rg-tax":"Tax and its gradient", "rg-mis":"Spot the mistake (graphs)",
  "ip-grad":"Gradient of an interval", "ip-sign":"Positive, negative, zero or undefined", "ip-steep":"Which is steeper?", "ip-same":"What stays the same? (triangles on a line)", "ip-mid":"Midpoint", "ip-back":"The other end, from the midpoint", "ip-dist":"Distance between two points", "ip-which":"Which point is closer?", "ip-real":"Ramps, roofs and hills", "ip-mean":"What does this gradient mean?", "ip-dbl":"Double it (an interval)", "ip-form":"Use a formula", "ip-unk":"Find a missing coordinate", "ip-shape":"Shapes on the plane", "ip-plot":"Place a point", "ip-mis":"Spot the mistake (intervals)",
  "ss-same":"What stays the same?", "ss-pair":"For every one, the same amount", "ss-story":"An equation for a story", "ss-graph":"Which graph matches the story?", "ss-mean":"What does this number mean?", "ss-table":"From a table to an equation", "ss-read":"Read the equation from a graph", "ss-draw":"Draw a line", "ss-on":"Is the point on the line?", "ss-pick":"Which line is it?", "ss-hv":"Horizontal and vertical lines", "ss-dbl":"Double x, and…?", "ss-zero":"Where it reaches zero", "ss-stop":"When does it stop making sense?", "ss-join":"Join the dots?", "ss-pts":"A line through two points", "ss-temp":"Two temperature scales", "ss-mis":"Spot the mistake (lines)",
  "pp-kind":"Parallel, perpendicular or neither?", "pp-par":"Gradients of parallel lines", "pp-perp":"Gradients of perpendicular lines", "pp-gap":"The gap between parallel lines", "pp-hv":"Horizontal and vertical lines", "pp-sort":"Sort the lines", "pp-draw":"Draw a parallel or perpendicular line", "pp-eqp":"Equation of a parallel line", "pp-eqx":"Equation of a perpendicular line", "pp-shape":"Right angles and parallelograms", "pp-k":"Find the missing number", "pp-mis":"Spot the mistake (parallel and perpendicular)",
  "mx-two":"Which is cheaper, and when?", "mx-which":"Which relationship is it?", "mx-int":"Simple interest as a line", "mx-sim":"Similar figures as a line", "mx-back":"Work backwards"
};
const DESC = {
  rg:{ sweet:`Which graph tells the story, read a trip, and what stays the same along a line. The teaching tool’s board beside.`,
    mild:`Lines that go down, two people on one graph, and what a steeper line would mean. The board beside.`,
    medium:`Total distance, where two trips meet, graphs with different scales, and a glass that fills. The steps on request.`,
    spicy:`Average speed, curves, tax, and where a model stops making sense. The steps come only after you check.` },
  ip:{ sweet:`Gradient, midpoint and length, one triangle at a time. The teaching tool’s board beside.`,
    mild:`Intervals that go down and cross the axes, the other end from the midpoint, and which ramp is steeper. The board beside.`,
    medium:`Lengths that are square roots, ramps and hills, and double the triangle. The steps on request.`,
    spicy:`The formulas, a missing coordinate, three points in a line, and shapes on the plane. The steps come only after you check.` },
  ss:{ sweet:`What stays the same, a start and a step in a story, and read and draw simple lines. The teaching tool’s board beside.`,
    mild:`Steps that go down, tables, and double ${LV("x")}. The board beside.`,
    medium:`Fractions for steps, where a line reaches zero, and what each number means. The steps on request.`,
    spicy:`A line through two points, a table with gaps, where a model stops, and °C to °F. The steps come only after you check.` },
  pp:{ sweet:`The same step, the same gap, and a quarter turn. The teaching tool’s board beside.`,
    mild:`Parallel, perpendicular or neither, and a parallel line through a point. The board beside.`,
    medium:`Equations that need rearranging, and a perpendicular line through a point. The steps on request.`,
    spicy:`Right angles, parallelograms and missing numbers. The steps come only after you check.` },
  mix:{ sweet:`Graphs, intervals and lines, and two prices to compare. The teaching tools’ boards beside.`, mild:`The same mix, with lines that go down and simple interest as a line. The boards beside.`,
    medium:`Two relationships at once, similar figures as a line, and all four papers. The steps on request.`, spicy:`Compare, work backwards, and say where a model stops. The steps come only after you check.` }
};
const SUB = { rg:"Ten questions about graphs that tell a story.", ip:"Ten questions about the gradient, the midpoint and the length of an interval.", ss:"Ten questions about lines: where they start, and how they step.", pp:"Ten questions about lines that never meet, and lines that meet at right angles.", mix:"Ten questions from all four papers, and some that compare two relationships." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.linearQuiz.calc";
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
window.__LRQ__ = { eqSay:typeof eqSay === "function" ? eqSay : null, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
