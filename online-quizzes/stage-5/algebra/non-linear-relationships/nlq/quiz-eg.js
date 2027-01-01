/* =====================================================================
   NON-LINEAR RELATIONSHIPS — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/nonlinear-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), and the engines of
   the teaching tools Add or Multiply? (ENG.am), Growing Steps (ENG.gs)
   and Outbreak (ENG.ob), cut and wrapped by engines.py. Fix an engine in
   its tool (or in tools/relate), then re-run tools/nonlinear-quiz/build.py.

   Five pages, one engine (window.NLQ.scope): Which Relationship? (wr) ·
   Exponential Graphs (eg) · Parabolas (pb) · Outbreak Missions (om) ·
   Mixed (mix). Each runs Sweet to Spicy, ten questions. Stage 5:
   MA5-NLI-C-01, MA5-NLI-C-02.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   JEFF'S DECISIONS (24 Dec 2026): from Medium on, students make the graph
   themselves, by dragging or plotting it. In Which Relationship? every
   answer needs its reason. Outbreak Missions has zombies and a viral
   video; a new illness only when the link says ?story=ill.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"nonlinear-mixed-student-quiz", title:"Non-Linear Relationships: Mixed", short:"Mixed", mastery:"nonlinear-mixed" }, window.NLQ || {});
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
/* what every teaching tool is told before one of its questions is loaded: no votes and no predictions (nothing on the board waits for a class) */
const SETQ = { vote:false, pred:false, what:true, form:"frac" };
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
ENG.am = (function(HOOK){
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


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.addMultiply.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Two offers", 2:"Which is it?", 3:"Doubling and halving", 4:"y = aˣ", 5:"$1,000, two ways" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", vote:true, pred:true, what:true };
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const x_ = LV("x"), y_ = LV("y"), a_ = LV("a");

  /* ---------------- tab 1: one adds, the other multiplies ----------------
     mk → [A, B] (each time with other numbers) · E the first look · N the end · a, b the two offers, in a few short lines · F the step for What if…? · end what the numbers say about the model */
  const OFFER = {
    jars:{ sub:"Commerce", t:"Two jars", ask:"Which jar would you choose?", th:"jar", x:{ one:"week", u:"weeks", U:"Week", xt:"weeks" }, y:{ $:1, n:"money in the jar" }, E:10, N:26, F:10,
      mk:() => [ADD(0, pick([100, 100, 200])), MUL(.01, 2)], open:"You can open it after 26 weeks.",
      a:(A) => ["It starts empty.", `${money(A.m)} goes in every week.`], b:() => ["It starts with 1 cent.", "The money in it doubles every week."],
      end:"Nobody could keep that up. By week 40, Jar B would need more than ten billion dollars." },
    tell:{ sub:"Media", t:"Spreading the word", ask:"Which way tells more people?", th:"way", x:{ one:"hour", u:"hours", U:"Hour", xt:"hours" }, y:{ n:"people who know", s:"people", dp:0 }, E:3, N:12, F:10,
      mk:() => [ADD(1, 10), MUL(1, 2)], open:"You have 12 hours.",
      a:() => ["One person knows some news.", "That person tells 10 more people every hour."], b:() => ["One person knows some news.", "Everyone who knows tells 1 more person every hour."],
      end:"By hour 33 that is more than everyone on Earth. Real news runs out of people who haven’t heard it." },
    fans:{ sub:"Media", t:"New followers", ask:"Which account would you choose?", th:"account", x:{ one:"day", u:"days", U:"Day", xt:"days" }, y:{ n:"followers", s:"followers", dp:0 }, E:5, N:12, F:10,
      mk:() => [ADD(0, 500), MUL(10, 2)], open:"You keep the followers you have after 12 days.",
      a:() => ["It starts with no followers.", "It gains 500 every day."], b:() => ["It starts with 10 followers.", "The number doubles every day."],
      end:"By day 30 that is more followers than there are people on Earth. The doubling has to stop." },
    train:{ sub:"PDHPE", t:"Two training plans", ask:"Which plan ends with the longer week?", th:"plan", x:{ one:"week", u:"weeks", U:"Week", xt:"weeks" }, y:{ n:"distance each week", s:"km", dp:1 }, E:8, N:26, F:2,
      mk:() => [ADD(5, 1), MUL(5, 1.1)], open:"Each plan goes for 26 weeks.",
      a:() => ["You run 5 km a week now.", "Run 1 km more every week."], b:() => ["You run 5 km a week now.", "Run 10% more every week."],
      end:"By week 52 that would be about 710 km a week. No runner can do that: the model stops matching the story long before then." },
    pay:{ sub:"Commerce", t:"Two pay rises", ask:"Which pay deal would you choose?", th:"deal", x:{ one:"year", u:"years", U:"Year", xt:"years" }, y:{ $:1, r:1, n:"pay for the year" }, E:4, N:30, F:2,
      mk:() => [ADD(50000, 3000), MUL(50000, 1.05)], open:"You will work there for 30 years.",
      a:() => ["Start on $50,000 a year.", "Your pay goes up $3,000 every year."], b:() => ["Start on $50,000 a year.", "Your pay goes up 5% every year."],
      end:"5% of a bigger pay is a bigger rise. But few jobs pay 5% more every year for 30 years." }
  };

  /* ---------------- tab 2: a list of numbers ---------------- */
  /* t: add, mul or oth (something else) · ys the numbers · x, y what they count · say the story · nx words for "the next one" */
  const LISTS = {
    taxi:{ t:"add", sub:"Everyday", ti:"A taxi", say:"The cost of a taxi trip, kilometre by kilometre.", x:"km", y:"cost ($)", mk:() => ADD(pick([4, 5]), pick([2, 3])), n:6 },
    candle:{ t:"add", sub:"Science", ti:"A candle", say:"The height of a candle, hour by hour.", x:"hours", y:"height (cm)", mk:() => ADD(...pick([[16, -2], [24, -3], [20, -3]])), n:6 },
    seats:{ t:"add", sub:"Drama", ti:"Rows of seats", say:"The number of seats in each row of a theatre, going back from the front row.", x:"rows back", y:"seats", mk:() => ADD(pick([12, 14, 16]), pick([2, 3])), n:6 },
    cells:{ t:"mul", sub:"Science", ti:"Bacteria", say:"The number of bacteria on a piece of food, every 20 minutes.", x:"count", y:"bacteria", mk:() => MUL(pick([5, 10, 50]), 2), n:6 },
    news:{ t:"mul", sub:"Media", ti:"Sharing a post", say:"Everyone who sees a post shares it with 2 more people, once. The number of new people, round by round.", x:"round", y:"new people", mk:() => MUL(1, 2), n:6, alt:{ say:"Everyone who sees a post shares it with 3 more people, once. The number of new people, round by round.", a:3 } },
    octave:{ t:"mul", sub:"Music", ti:"The note A", say:"The pitch of the note A, going up the piano one octave at a time.", x:"octaves", y:"pitch (Hz)", mk:() => MUL(55, 2), n:6 },
    knock:{ t:"mul", sub:"PDHPE", ti:"A knock-out competition", say:"The number of teams left after each round.", x:"rounds", y:"teams left", mk:() => MUL(pick([32, 64]), .5), n:5 },
    med:{ t:"mul", sub:"Science", ti:"A medicine", say:"The amount of a medicine left in the body, every 4 hours.", x:"count", y:"amount (mg)", mk:() => MUL(pick([80, 160, 400]), .5), n:5 },
    bank:{ t:"mul", sub:"Commerce", ti:"Money in the bank", say:"The money in an account at the end of each year.", x:"years", y:"money", $:1, mk:() => MUL(1000, 1.1), n:5 },
    tiles:{ t:"oth", sub:"Number", ti:"Square patterns", say:"The number of tiles in a square pattern, as it gets bigger.", x:"side", y:"tiles", x0:1, f:x => x * x, eq:`${y_} = ${x_}<sup>2</sup>`, n:6 },
    fall:{ t:"oth", sub:"Science", ti:"A falling stone", say:"The distance a stone has fallen, second by second (to the nearest 5 m).", x:"seconds", y:"distance (m)", f:x => 5 * x * x, eq:`${y_} = 5${x_}<sup>2</sup>`, n:5 },
    shake:{ t:"oth", sub:"Number", ti:"Handshakes", say:"Everyone in a room shakes hands once with everyone else. The number of handshakes, as more people come in.", x:"people", y:"handshakes", x0:2, f:x => x * (x - 1) / 2, n:6 }
  };
  const listOf = (r, n) => Array.from({ length:n }, (_, i) => valG(r, i));
  const steps = ys => ys.slice(1).map((y, i) => r6(y - ys[i])), mults = ys => ys.slice(1).map((y, i) => ys[i] === 0 ? null : y / ys[i]), allSame = a => a.every(v => v != null && Math.abs(v - a[0]) < 1e-6 * Math.max(1, Math.abs(a[0])));
  const typeOf = ys => allSame(steps(ys)) ? "add" : ys.every(y => y !== 0) && allSame(mults(ys)) ? "mul" : "oth";
  function makeList(kind){
    const id = kind === "none" ? null : pick(Object.keys(LISTS).filter(i => kind === "mix" || LISTS[i].t === kind || kind === "down" && ["candle", "knock", "med"].includes(i))), L = LISTS[id];
    if(!L || kind === "mix" && Math.random() < .3 || (kind === "add" || kind === "mul") && Math.random() < .25){   /* numbers only */
      const t = kind === "mix" || kind === "none" || kind === "down" ? pick(["add", "mul", "mul", "oth"]) : kind, r = t === "add" ? ADD(rnd(2, 12), pick([3, 4, 5, 6, 7])) : MUL(pick([1, 2, 3, 5]), pick([2, 3]));
      return { tab:2, kind:"list", id:null, ys:t === "oth" ? (d => Array.from({ length:5 }, (_, i) => d[0] + i * d[1] + i * (i - 1) / 2 * d[2]))(pick([[2, 1, 1], [3, 2, 2], [1, 4, 2], [5, 1, 3]])) : listOf(r, 5), x0:0 };
    }
    if(L.f){ const x0 = L.x0 || 0; return { tab:2, kind:"list", id, ys:Array.from({ length:L.n }, (_, i) => L.f(x0 + i)), x0 }; }
    const r = L.mk(); if(L.alt && Math.random() < .5) return { tab:2, kind:"list", id, alt:1, ys:listOf(MUL(r.c, L.alt.a), L.n), x0:L.x0 || 0 };
    return { tab:2, kind:"list", id, ys:listOf(r, L.n), x0:L.x0 || 0 };
  }

  /* ---------------- tab 3: the time to double, and the time to halve ---------------- */
  /* c the start · T the time for one doubling, u its unit · Tn choices · y what is counted · cont it changes all the time (so the curve means something between the bars) */
  const DBL = {
    cells:{ kind:"double", sub:"Science", t:"Bacteria", c:[100, 200, 500], T:20, u:"minutes", one:"minute", y:{ n:"bacteria", s:"bacteria" }, say:c => `There are ${vs(c)} bacteria on some food left out of the fridge. In the warm, the number doubles every 20 minutes.`, cont:true,
      stop:{ q:"After 2 days, this model gives a number with 46 digits. Can that happen?", no:"No. They run out of food and room, so the doubling slows down and stops. A model is only good while it matches the story."} },
    town:{ kind:"double", sub:"Geography", t:"A growing town", c:[5000, 10000, 20000], T:35, u:"years", one:"year", y:{ n:"people", s:"people" }, say:c => `A town has ${vs(c)} people. It grows about 2% a year, so it doubles about every 35 years.`, cont:true,
      stop:{ q:"After 10 doublings the town would have about 1,000 times as many people. Could this town keep doubling?", no:"Not for ever: it needs water, food, homes and jobs. A model is only good while it matches the story.", ok:"n" } },
    fold:{ kind:"double", sub:"Technology", t:"Folding paper", c:[.1], T:1, u:"folds", one:"fold", y:{ n:"thickness", s:"mm" }, say:() => "A sheet of paper is about 0.1 mm thick. Fold it in half and it is twice as thick. Then fold it again, and again.", cont:false,
      stop:{ q:"After 27 folds it would be thicker than Mount Everest is high. Can you fold it 27 times?", no:"No. Try it: the paper is soon too small and too thick to fold. The world record is 12 folds, with a very long, thin sheet.", ok:"n" } },
    iodine:{ kind:"half", sub:"Science", t:"Iodine-131", c:[80, 160, 400], T:8, u:"days", one:"day", y:{ n:"iodine left", s:"mg" }, say:c => `Hospitals use iodine-131, which is radioactive. Half of it is gone after about 8 days, then half of what is left after 8 more. A sample starts with ${vs(c)} mg.`, cont:true, hl:true,
      stop:{ q:"In real life, could there be a day when it is all gone?", no:"There is a last atom, and one day it goes. The model is very good while there are billions of atoms, and wrong at the very end." } },
    med:{ kind:"half", sub:"PDHPE", t:"Caffeine", c:[80, 100, 200], T:5, u:"hours", one:"hour", y:{ n:"caffeine left", s:"mg" }, say:c => `A drink has ${vs(c)} mg of caffeine in it. In an adult, about half of it is gone after 5 hours, then half of what is left after 5 more.`, cont:true, hl:true,
      stop:{ q:"In real life, is it ever as good as gone?", no:"After 35 hours less than 1% of it is left, and soon that is too little to matter. The model keeps on halving for ever." } }
  };

  /* ---------------- tab 4: y = aˣ ---------------- */
  const BASES = [2, 3, 1.5, 4], bT = a => fraOf(a) ? `(${gT(a)})` : vs(a);

  /* ---------------- tab 5: a percentage of the first amount, or of what is there now ---------------- */
  const MON = { save:{ sub:"Commerce", t:"Two bank accounts", y:{ $:1, n:"money in the account" }, one:"year", u:"years" }, lose:{ sub:"Commerce", t:"What is the car worth?", y:{ $:1, n:"value of the car" }, one:"year", u:"years" } };

  /* ---------------- a question for each tab ---------------- */
  function makeOffer(kind){ const id = kind === "mix" || !OFFER[kind] ? pick(Object.keys(OFFER)) : kind, o = OFFER[id], [A, B] = o.mk(); return { tab:1, kind:"offers", id, A, B, E:o.E, N:o.N, F:o.F }; }
  function makeQ(t, set){
    const k = set["k" + t];
    if(t === 1) return makeOffer(k);
    if(t === 2) return makeList(k);
    if(t === 3){ const K = k === "mix" ? pick(["double", "double", "pond", "half", "half"]) : k; if(K === "pond") return { tab:3, kind:"pond", id:"pond", N:pick([30, 30, 20, 25]) }; const id = K === "fold" ? "fold" : pick(Object.keys(DBL).filter(i => DBL[i].kind === K)), D = DBL[id]; return { tab:3, kind:D.kind, id, c:pick(D.c), T:D.T, u:D.u }; }
    if(t === 4){ const K = k === "mix" ? pick(["one", "one", "turn", "two", "three"]) : k; if(K === "one") return { tab:4, kind:K, a:pick([2, 2, 3, 1.5]) }; if(K === "turn") return { tab:4, kind:K, a:pick([.5, .5, 1 / 3]) }; if(K === "two") return { tab:4, kind:K, a:2, b:pick([3, 4, 1.5]) }; return { tab:4, kind:"three" }; }
    const K = k === "mix" ? pick(["save", "save", "lose"]) : k; return K === "save" ? { tab:5, kind:K, c:pick([1000, 1000, 2000]), p:pick([10, 10, 20, 5]) } : { tab:5, kind:K, c:pick([20000, 30000, 40000]), p:pick([20, 20, 25]) };
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"offers", id:"jars", A:ADD(0, 100), B:MUL(.01, 2), E:10, N:26, F:10 }), 2:() => ({ tab:2, kind:"list", id:"cells", ys:[5, 10, 20, 40, 80, 160], x0:0 }),
    3:() => ({ tab:3, kind:"double", id:"cells", c:100, T:20, u:"minutes" }), 4:() => ({ tab:4, kind:"one", a:2 }), 5:() => ({ tab:5, kind:"save", c:1000, p:10 })
  };
  function okQ(q){
    if(!q) return { ok:false, msg:"Try another question." };
    if(q.tab === 1){ const n = crossN(q.A, q.B, 400); if(n == null) return { ok:false, msg:"B never passes A here, or not for a very long time. Try a bigger multiplier." }; if(n <= q.E) return { ok:false, msg:"B is ahead almost straight away. Give A a bigger step, or B a smaller start." }; if(n > q.N) return { ok:false, msg:`B only passes A after ${n}.` }; }
    return { ok:true };
  }
  const qSig = q => JSON.stringify([q.tab, q.kind, q.id, q.A, q.B, q.ys, q.c, q.a, q.b, q.p, q.N, q.alt]);
  function outcomeOf(q){
    const C = "MA5-NLI-C-02", E = "Core: graph and examine exponential relationships", D = "Core: distinguish between linear, quadratic and exponential relationships";
    if(q.tab === 1 || q.tab === 5 || q.kind === "three" || q.tab === 2) return [C, D];
    if(q.tab === 4) return ["MA5-NLI-C-01", "Core: examine the connection between algebraic and graphical representations of exponentials"];
    return [C, E];
  }
  function derive(q){
    if(q.tab === 1){ const o = q.id ? OFFER[q.id] : q.o, cr = crossN(q.A, q.B, 400), A2 = ADD(q.A.c, r6(q.A.m * q.F)), c2 = crossN(A2, q.B, 600); return { o, cr, A2, c2 }; }
    if(q.tab === 2){ const L = q.id ? LISTS[q.id] : null, t = typeOf(q.ys), d = steps(q.ys), m = mults(q.ys), r = t === "add" ? ADD(q.ys[0], d[0]) : t === "mul" ? MUL(q.ys[0], r6(m[0] * 1e6) / 1e6) : null; return { L, t, d, m, r, dd:steps(d) }; }
    if(q.tab === 3){ if(q.kind === "pond") return { N:q.N }; const D = q.id ? DBL[q.id] : q.o; return { D, r:MUL(q.c, q.kind === "half" ? .5 : 2) }; }
    if(q.tab === 4) return { r:MUL(1, q.a || 2), r2:q.b ? MUL(1, q.b) : null };
    const g = q.kind === "save" ? 1 : -1, A = ADD(q.c, g * q.c * q.p / 100), B = Object.assign(MUL(q.c, r6(1 + g * q.p / 100)), { dec:true }); return { A, B, M:MON[q.kind], N:q.kind === "save" ? 20 : 10 };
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
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${s.c || COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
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
  const BA = x => `<b class="cA">${x}</b>`, BB = x => `<b class="cB">${x}</b>`, BL = x => `<b class="cStart">${x}</b>`;
  const opA = r => (r.m < 0 ? `${MINUS} ` : "+ "), timesW = n => n === 2 ? "twice" : `${vs(n)} times`;
  function stepsFor(add0, q, R, set){
    /* three choices are mixed up, unless they have an order of their own (keep) */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    [null, stepsOffers, stepsList, q.kind === "pond" ? stepsPond : stepsTime, { one:stepsOne, turn:stepsTurn, two:stepsTwo, three:stepsThree }[q.kind], stepsMoney][q.tab](add, q, R, set);
  }

  /* ---------------- tab 1: two offers ---------------- */
  const YA = (o, v) => YG(o.y, v), offTab = (q, R, xs) => cmpT([[R.o.x.U], ["A", "cA"], ["B", "cB"]], xs.map(x => [vs(x), YN(R.o.y, valG(q.A, x)), YN(R.o.y, valG(q.B, x))]), xs.length - 1);
  function stepsOffers(add, q, R, set){
    const o = R.o, { A, B, E, N } = q, C = R.cr, F = v => YA(o, v), w = o.x.one, W = o.x.u, U = x => `${W === o.x.u ? w : w} ${vs(x)}`, at = (r, x) => F(valG(r, x)), pc = pctOf(B.a), dbl = B.a === 2, z = Math.max(valG(B, N) / valG(A, N), 1), AS = F(Math.abs(A.m)).replace(/ (people|followers)$/, "");
    if(set.vote) add("vote", "Vote first", "Go with your first idea. No working out yet.", { dur:900, side:() => voteCard(1), sideKey:"vote" });
    add("early", `The first ${E} ${W}`, "", { dur:Math.max(2600, E * 430), lin:.03, tipNow:() => `After ${E} ${W}, A is at ${at(A, E)} and B is only at ${at(B, E)}.`, w:[{ h:grows([["", [0, 1, 2]], ["early", E > 4 ? [0, 1, 2, 3, E] : [0, 1, 2, 3, 4].slice(0, E + 1)], ["cross", [0, E, C - 1, C].filter((x, i, a) => a.indexOf(x) === i && !(x === C - 1 && YN(o.y, valG(A, x)) === YN(o.y, valG(B, x))))], ["far", [0, E, C, N].filter((x, i, a) => a.indexOf(x) === i)]], xs => offTab(q, R, xs)), tab:true }] });
    const P = { no:"B never catches up", late:`B catches up after ${w} ${N}`, yes:`B catches up by ${w} ${N}` };
    if(set.vote) add("vote2", "Vote again", "You can change your mind now. Can you explain why?", { dur:700, side:() => voteCard(2), sideKey:"vote" });
    else if(set.pred) add("pred", "Will B catch up?", `A is well ahead after ${E} ${W}. Think about how each one grows.`, { ask:{ q:"Will B catch up to A?", hold:true, keep:true, ok:"yes", opts:[["no", "No, never"], ["late", `Yes, but after ${w} ${N}`], ["yes", `Yes, by ${w} ${N}`]] } });
    add("cross", "B goes past A", "", { dur:Math.max(3000, (C - E) * 520), lin:.03, tipNow:() => `In ${w} ${C}, B goes past A: ${at(B, C)} and ${at(A, C)}.${verdict("pred", P, "yes")}` });
    add("far", `${o.x.U} ${N}`, "", { dur:clamp((N - C) * 520, 2600, 5600), lin:.03, say:() => `At ${w} ${N}<br>${BA("A")} ${at(A, N)}<br>${BB("B")} ${at(B, N)}${handsSay()}`, tipNow:() => `B is about ${vs(z, z < 10 ? 1 : 0)} times as big as A now. ${o.end || ""}` });
    const last = valG(B, N) - valG(B, N - 1), first = valG(B, 1) - valG(B, 0);
    add("why", "How did that happen?", `Look at the last step of each one: the dark part of the last two bars.`, { dur:1500, ask:{ q:`How much did B go up in the last ${w}?`, ok:"a", opts:[["a", dbl ? "As much as everything it already had" : `${vs(pc)}% of everything it already had`], ["b", `The same as in the first ${w}`], ["c", `The same as A`]], why:{ a:`Yes: it went from ${at(B, N - 1)} to ${at(B, N)}. A still went up by only ${AS}. The bigger B gets, the bigger its next step.`, b:`In the first ${w} it went up ${F(last > 1 && first < .1 && o.y.$ ? r6(first) : first)}. In the last ${w} it went up ${F(last)}.`, c:`A went up ${AS}, as it always does. B went up ${F(last)}.` } }, w:[SENT(`${BA("A")} <b>adds</b> the same amount every ${w}: ${`<span class="nw">${O(`${opA(A)}${AS}`)}</span>`}`, { gate:"why" }), SENT(`${BB("B")} <b>multiplies</b> by the same number every ${w}: ${PU(`× ${vs(B.a)}`)}`, { gate:"why" })] });
    const c0 = B.c === 1 ? "" : `${vs(B.c, 4)} × `, t3 = v => vs(v, 4), wa = B.c === 1 ? `2 × 2 × 2 = 8, but 2 × 3 = 6` : `${c0}${vs(B.a)} × ${vs(B.a)} × ${vs(B.a)} = ${t3(valG(B, 3))}, but ${c0}${vs(B.a)} × 3 = ${t3(r6(B.c * B.a * 3))}`;
    add("rule", "The equations", `Let ${x_} be the number of ${W} and ${y_} the ${o.y.n}. A is ${eqGH(A)}: a start, and a step for every ${w}.`, { ask:{ q:"Which equation is B?", ok:"a", opts:[["a", eqGH(B)], ["b", EQ(`${y_} = ${c0}${vs(B.a)}${x_}`)], ["c", EQ(`${y_} = ${vs(B.c, 4)} + ${vs(B.a)}${x_}`)]], why:{ a:`Yes: it is multiplied by ${vs(B.a)} once for every ${w}, so ${x_} is the index.`, b:`This multiplies by ${vs(B.a)} once, then by the number of ${W}. Try ${x_} = 3: ${wa}.`, c:`This one adds ${vs(B.a)} every ${w}. B multiplies.` } }, w:[{ h:`${BA("A")} &nbsp;start + step × ${x_}`, gate:"rule" }, { h:eqGH(A, { col:true }), gate:"rule" }, { h:`${BB("B")} &nbsp;start × multiplier<sup>${x_}</sup>`, gate:"rule" }, { h:eqGH(B, { col:true }), ans:true, gate:"rule" }, SENT(`A is <b>linear</b>: its graph is a straight line. B is <b>exponential</b>: ${x_} is the index.`, { gate:"rule" })] });
    if(set.what){
      const f = timesW(q.F), P2 = { no:"A stays ahead", same:"B goes past at the same time", late:"B goes past, but later" };
      add("what", "What if…?", `What if A’s step were ${f} as big: ${F(R.A2.m).replace(/ (people|followers)$/, "")} every ${w}?`, { ask:{ q:"Would B still go past A?", hold:true, keep:true, ok:"late", opts:[["no", "No: A stays ahead"], ["same", `Yes, still in ${w} ${C}`], ["late", "Yes, but later"]] } });
      add("later", `A step ${f} as big`, "", { dur:3600, tipNow:() => `B goes past in ${w} ${R.c2}, ${vs(R.c2 - C)} ${R.c2 - C === 1 ? w : W} later. However big the step is, multiplying goes past adding in the end.${verdict("what", P2, "late")}`, say:`Step ${f} as big:<br>B passes in ${w} ${R.c2},<br>not ${w} ${C}` });
    }
    add("live", "Explore", `Drag the ${W} marker. Change A’s step and B’s multiplier. Can you find a step so big that B never goes past?`, { dur:900, side:offerCard, sideKey:"live" });
  }

  /* ---------------- tab 2: which is it? ---------------- */
  const KW = { add:"by adding the same amount", mul:"by multiplying by the same number", oth:"some other way" }, KN = { add:"Adding: linear", mul:"Multiplying: exponential", oth:"Something else" };
  const LV2 = (L, v) => L && L.$ ? money(v) : vs(v, 3), stT = (L, d) => (d < 0 ? `${MINUS} ` : "+ ") + LV2(L, Math.abs(d)), muT = m => m == null ? "–" : `× ${fraOf(m) ? gT(m) : vs(m)}`;
  function stepsList(add, q, R, set){
    const { L, t, d, m, r } = R, ys = q.ys, n = ys.length, V = v => LV2(L, v), sd = ys[0] > ys[n - 1], st = d.map(v => stT(L, v)), mt = m.map(muT), mL = k => mt.slice(0, k).map(x => `<span class="nw">${x}</span>`).join(", "), ab = m.slice(0, 4).some(v => v != null && !fraOf(v) && !isInt(r6(v * 100))) ? "about " : "", same = t === "add" ? `${stT(L, d[0])}` : t === "mul" ? muT(m[0]) : "";
    add("bars", "A bar for each number", `Look at the tops of the bars. Do they make a straight line?`, { dur:1900, lin:.1 });
    if(set.pred) add("guess", "Your first idea", `Decide now. Then check it with the numbers.`, { ask:{ q:"How does it change?", hold:true, keep:true, ok:t, opts:[["add", "It adds the same amount"], ["mul", "It multiplies by the same number"], ["oth", "Some other way"]] } });
    add("take", "Take away", `Find the step from each number to the next.`, { dur:1700, ask:{ q:"Is the step always the same?", keep:true, ok:t === "add" ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:t === "add" ? `Yes: it is ${st[0]} every time.` : `The steps are ${st.slice(0, 4).join(", ")}…`, n:t === "add" ? `Check them: ${st.slice(0, 4).join(", ")}…` : `Right: the steps are ${st.slice(0, 4).join(", ")}…` } } });
    add("div", "Divide", `Divide each number by the one before it.`, { dur:1700, ask:{ q:"Is the multiplier always the same?", keep:true, ok:t === "mul" ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:t === "mul" ? `Yes: it is ${mt[0]} every time.` : `The multipliers are ${ab}${mL(4)}…`, n:t === "mul" ? `Check them: ${mL(4)}…` : `Right: they are ${ab}${mL(4)}…` } } });
    add("kind", KN[t], "", { dur:1300, tipNow:() => (t === "add" ? `The <b>step</b> stays the same, so it is a linear relationship.` : t === "mul" ? `The <b>multiplier</b> stays the same, so it is an exponential relationship. Each step is the same part of the number before it.` : `The steps change and so do the multipliers. But the steps go up by the same amount, ${vs(R.dd[0])}, every time. Relationships like that are called quadratic.`) + verdict("guess", KW, t), say:t === "oth" ? "Not the same step.<br>Not the same multiplier." : `${t === "add" ? O(same) : PU(same)}<br>every time`, w:[{ h:`Steps: ${t === "add" ? O(st[0]) + " every time" : `<span class="lt">${st.slice(0, L && L.$ ? 3 : 4).join(", ")}…</span>`}` }, { h:`Multipliers: ${t === "mul" ? PU(mt[0]) + " every time" : `<span class="lt">${mL(3)}…</span>`}` }, SENT(t === "oth" ? "Neither one stays the same." : t === "add" ? "It <b>adds</b> the same amount: linear." : "It <b>multiplies</b> by the same number: exponential.")] });
    /* the next one */
    const y = ys[n - 1], ok = t === "add" ? r6(y + d[0]) : t === "mul" ? valG(r, n) : r6(y + d[n - 2] + R.dd[R.dd.length - 1]), w1 = t === "add" ? r6(y + 2 * d[0]) : r6(y + d[n - 2]), w2 = t === "add" ? r6(y * ys[1] / (ys[0] || 1)) : t === "mul" ? r6(y + d[0]) : r6(y + d[n - 2] + 2 * R.dd[0]), w2b = [w2, r6(ok + (d[0] || 1)), r6(ok + 1)].find(v => v !== ok && v !== w1);
    add("nextv", "What comes next?", `Use what stays the same.`, { dur:1300, ask:{ q:"What is the next number?", ok:"a", opts:[["a", V(ok)], ["b", V(w1)], ["c", V(w2b)]], why:{ a:`Yes: ${V(y)} ${t === "add" ? `${stT(L, d[0])}` : t === "mul" ? muT(m[0]) : `+ ${V(r6(ok - y))}`} = ${V(ok)}.`, b:t === "add" ? `That is two steps on.` : `That uses the last step, ${st[n - 2]}, again. ${t === "mul" ? "But the steps change." : `The next step is ${stT(L, r6(ok - y))}.`}`, c:t === "add" ? `Take one step of ${stT(L, d[0])} from ${V(y)}.` : t === "mul" ? `Multiply ${V(y)} by ${fraOf(m[0]) ? gT(m[0]) : vs(m[0])}.` : `The next step is ${stT(L, r6(ok - y))}.` } }, w:[{ h:`Next: ${t === "add" ? `${V(y)} ${O(stT(L, d[0]))}` : t === "mul" ? `${V(y)} ${PU(muT(m[0]))}` : `${V(y)} ${O(stT(L, r6(ok - y)))}`} = <span class="cG">${V(ok)}</span>`, gate:"nextv" }] });
    if(r){
      const xw = L && L.x === "count" ? "the number of jumps in time" : L ? `the number of ${L.x}` : "0 for the first number, 1 for the next, and so on", B = t === "mul", wr = B ? [EQ(`${y_} = ${ys[0] === 1 ? "" : vs(ys[0]) + " × "}${fraOf(r.a) ? gT(r.a) + " " : vs(r.a)}${fraOf(r.a) ? "× " : ""}${x_}`), eqGH(ADD(r.c, d[0]))] : [r.m === r.c ? eqGH(ADD(0, r.m)) : eqGH(ADD(r.m, r.c)), EQ(`${y_} = ${vs(r.c)} × ${r.m < 0 ? `(${vs(r.m)})` : vs(r.m)}<sup>${x_}</sup>`)];
      add("rule", "Its equation", `Let ${x_} be ${xw}. Begin with the start: ${V(ys[0])} when ${x_} = 0.`, { ask:{ q:"Which equation fits?", ok:"a", opts:[["a", eqGH(r)], ["b", wr[0]], ["c", wr[1]]], why:B ? { a:`Yes: start at ${vs(r.c)}, then ${muT(r.a)} once for every 1 that ${x_} goes up.`, b:`Try ${x_} = 0. This gives 0, but the first number is ${V(ys[0])}.`, c:`This fits the first two numbers. Then it keeps adding ${stT(L, d[0]).replace("+ ", "")}, and the numbers don’t.` } : { a:`Yes: start at ${vs(r.c)}, then ${stT(L, r.m)} for every 1 that ${x_} goes up.`, b:r.m === r.c ? `Try ${x_} = 0. This gives 0, but the first number is ${V(ys[0])}.` : `This has the start and the step the wrong way round.`, c:`This one multiplies by ${vs(r.m)} every time. These numbers ${r.m < 0 ? "take away" : "add"}.` } }, w:[{ h:eqGH(r, { col:true }), ans:true, gate:"rule" }] });
    } else if(L && L.eq) add("rule", "Its equation", `This one is ${EQ(L.eq)}${L.f(3) !== 45 && L.f(3) !== 9 ? "" : `. When ${x_} = 3, ${y_} = ${vs(L.f(3))}`}. The index is 2 and never changes: here ${x_} is what gets multiplied.`, { dur:900, say:EQ(L.eq), w:[{ h:EQ(L.eq), ans:true }] });
    add("live", "Mystery numbers", `Adding, multiplying, or something else? Check the steps and the multipliers when you need to.`, { dur:900, side:mystCard, sideKey:"live" });
  }

  /* ---------------- tab 3: doubling and halving ---------------- */
  const tU = (q, D, n) => `${vs(r6(n * q.T))} ${Math.abs(n * q.T) === 1 ? D.one : q.u}`, tW = (q, D) => q.T === 1 ? D.one : `${vs(q.T)} ${q.u}`;
  function stepsTime(add, q, R, set){
    const D = R.D, r = R.r, dn = q.kind === "half", s = D.y, F = v => YG(s, v), T = n => tU(q, D, n), at = n => F(valG(r, n)), each = tW(q, D), c = q.c, fold = q.id === "fold", hl = D.hl ? "half-life" : "time to halve", mm = v => v >= 1e6 ? `${vs(v / 1e6, 1)} km` : v >= 1000 ? `${vs(v / 1000, 1)} m` : v >= 100 ? `${vs(v / 10, 1)} cm` : F(v), M = fold ? mm : F;
    const hx = cap(q.u), rowsT = a => cmpT([[hx], [cap(s.n) + (s.s === "mg" ? " (mg)" : ""), "cB"]], a.map(n => [vs(r6(n * q.T)), fold ? mm(valG(r, n)) : sg(valG(r, n))]));
    add("run", dn ? "Halve it, and halve it again" : "Double it, and double it again", dn ? `Every ${each} takes away half of what is there, so each piece that goes is smaller than the one before.` : `Every ${each}, another bar just like it goes on top. That is all doubling is.`, { dur:5600, lin:.03, say:`Every ${each}<br>${PU(`× ${dn ? "½" : "2"}`)}`, w:[{ h:grows([["", [0, 1]], ["run", [0, 1, 2, 3, 4]], [dn ? "zoom" : "ten", dn ? [0, 1, 2, 3, 4, 7, 10] : [0, 1, 2, 3, 4, 10]]], rowsT), tab:true }] });
    if(dn) add("part", "How much is left?", `Count the halvings, not the ${q.u}.`, { ask:{ q:`How much is left after ${T(3)}?`, ok:"a", opts:[["a", "One eighth"], ["b", "One sixth"], ["c", "None of it"]], why:{ a:`Yes: ${T(3)} is 3 halvings. ½ × ½ × ½ = ⅛.`, b:`It is halved 3 times: ½ × ½ × ½. Multiply, don’t add.`, c:`The first ${each} takes half. The next ${each} takes only half of what is left.` } } });
    else add("eight", "8 times as many", `Count the doublings, not the ${q.u}.`, { ask:{ q:fold ? "How many folds until it is 8 times as thick?" : `How long until there are 8 times as many?`, ok:"a", opts:[["a", T(3)], ["b", T(8)], ["c", T(4)]], why:{ a:`Yes: 3 doublings, because 2 × 2 × 2 = 8.`, b:`${fold ? "8 folds is" : `${T(8)} is`} 8 doublings: ${vs(256)} times as ${fold ? "thick" : "many"}.`, c:`4 doublings is 2 × 2 × 2 × 2 = 16 times as ${fold ? "thick" : "many"}.` } }, w:[SENT(`8 = 2 × 2 × 2: that is <b>3</b> doublings.`, { gate:"eight" })] });
    if(D.cont) add("win", "Start at any time", `The number changes all the time, so there is a curve through the tops. Choose any time you like. ${cap(each)} later, ${dn ? "half of it is left" : "it has doubled"}.`, { dur:5200, lin:.06, say:`Any time you like:<br>${each} later<br>${PU(`× ${dn ? "½" : "2"}`)}`, w:[SENT(`The ${dn ? hl : "doubling time"} is <b>${each}</b>, wherever you start.`)] });
    if(D.cont && !dn) add("back", "Before the start", `What if it was growing in the same way before we began to count?`, { dur:1700, ask:{ q:`What was it ${each} before the start?`, ok:"a", opts:[["a", at(-1)], ["b", "0"], ["c", F(-c)]], why:{ a:`Yes: going forward doubles it, so going back halves it. ${vs(c)} ÷ 2 = ${vs(c / 2)}.`, b:`Then it could never grow: 0 doubled is still 0.`, c:`Going back divides by 2. It doesn’t take ${vs(c)} away.` } }, w:[SENT(`Go back ${each}: ÷ 2`, { gate:"back" })] });
    if(dn){
      const P = { a:`it is gone after ${T(2)}`, b:`it is gone after ${T(10)}`, c:"it is never all gone" };
      if(set.pred) add("gone", "When is it all gone?", `Half goes in the first ${each}. Think about the ${each} after that.`, { ask:{ q:"When does the model say it is all gone?", hold:true, keep:true, ok:"c", opts:[["a", `After ${T(2)}`], ["b", `After ${T(10)}`], ["c", "Never"]] } });
      add("zoom", "Zoom in on the end", "", { dur:6400, lin:.03, tipNow:() => `Zoom in 8 times and move along 3 halvings: the picture is the same again. The curve gets as close to 0 as you like, and never touches it.${verdict("gone", P, "c")}`, say:"Half of something<br>is never nothing." });
      if(D.stop) add("stop", "And in real life?", "A model is only good while it matches the story.", { dur:900, ask:{ q:D.stop.q, ok:"y", keep:true, opts:[["y", "Yes"], ["n", "No"]], why:{ y:"Yes. " + D.stop.no, n:"The model never gets to 0. But " + D.stop.no.charAt(0).toLowerCase() + D.stop.no.slice(1) } } });
    } else {
      const P = { a:`about 20 times`, b:`about 100 times`, c:`about 1,000 times` };
      if(set.pred) add("pred", "Ten doublings", `4 doublings made 16 times as ${fold ? "thick" : "many"}. What about 10?`, { ask:{ q:`After 10 doublings, about how many times as ${fold ? "thick" : "many"}?`, hold:true, keep:true, ok:"c", opts:[["a", "20 times"], ["b", "100 times"], ["c", "1,000 times"]] } });
      add("ten", `${T(10)}`, "", { dur:6200, lin:.03, tipNow:() => `${fold ? `10 folds would make it ${mm(valG(r, 10))} thick` : `From ${vs(c)} to ${at(10)} in ${T(10)}`}. 2<sup>10</sup> = 1024, so ten doublings is about 1,000 times.${verdict("pred", P, "c")}`, say:`10 doublings:<br>about 1,000 times` });
      add("stop", "Can it go on?", "A model is only good while it matches the story.", { dur:900, ask:{ q:D.stop.q, ok:"n", keep:true, opts:[["y", "Yes"], ["n", "No"]], why:{ n:"Right. " + D.stop.no.replace(/^(No|Not)([.: ])/, (m0, a, b) => a === "No" ? "" : "Not" + b).trim(), y:D.stop.no } } });
    }
    add("rule", "The equation", `Let ${x_} count the ${dn ? "halvings" : "doublings"}: ${x_} = 1 is ${T(1)}, ${x_} = 2 is ${T(2)}.`, { ask:{ q:"Which equation fits?", ok:"a", opts:[["a", eqGH(r)], ["b", EQ(`${y_} = ${vs(c)} ${dn ? "÷" : "×"} 2${x_}`)], ["c", EQ(`${y_} = ${vs(c)} ${dn ? MINUS : "+"} ${vs(r6(dn ? c / 2 : c))}${x_}`)]], why:{ a:`Yes: start at ${vs(c)}, then ${muT(r.a)} once for every 1 that ${x_} goes up.`, b:`Try ${x_} = 3. ${dn ? `Halving 3 times is ÷ 8. This is ÷ 6.` : `Doubling 3 times is × 8. This is only × 6.`}`, c:`This one ${dn ? "takes away" : "adds"} the same amount every time.` } }, w:[{ h:eqGH(r, { col:true }), ans:true, gate:"rule" }, SENT(`${x_} is the number of ${dn ? "halvings" : "doublings"}.`, { gate:"rule" })] });
    add("live", "Explore", `${D.cont ? `Drag the purple window anywhere along. What stays the same? Put more ${dn ? "halvings" : "doublings"} on the graph.` : `Drag the marker along. How many folds until it is taller than you are?`}`, { dur:900, side:timeCard, sideKey:"live" });
  }
  /* ---------------- tab 3: the pond ---------------- */
  const pct = v => `${vs(v * 100, v >= .2 ? 0 : v >= .01 ? 1 : 2)}%`, FRW = { 0:"all of it", 1:"½", 2:"¼", 3:"⅛", 4:"1/16", 5:"1/32", 6:"1/64" };
  function stepsPond(add, q, R, set){
    const N = q.N, P = { a:`day ${N / 2}`, b:`day ${Math.round(N * .8)}`, c:`day ${N - 1}` };
    add("riddle", "When is it half covered?", "Go with your first idea, then think about what doubling means.", { ask:{ q:"On which day was half the pond covered?", hold:true, keep:true, ok:"c", opts:[["a", `Day ${N / 2}`], ["b", `Day ${Math.round(N * .8)}`], ["c", `Day ${N - 1}`]] } });
    add("half", "Go back one day", "", { dur:2400, tipNow:() => `On day ${N} it is all covered. The day before that, it was half as much: day ${N - 1}.${verdict("riddle", P, "c")}`, say:`Forward a day: ${PU("× 2")}<br>Back a day: ${PU("÷ 2")}`, w:[{ h:cmpT([["Day"], ["Covered", "cB"]], [0, 1].map(i => [vs(N - i), i ? FRW[i] : "all"])), tab:true, until:"back" }] });
    add("back", "Keep going back", `One week before the pond is full, less than 1% of it is covered.`, { dur:4600, lin:.03, w:[{ h:cmpT([["Day"], ["Covered", "cB"]], [0, 1, 2, 3, 5, 7].map(i => [vs(N - i), i ? (i < 4 ? FRW[i] : "about " + pct(Math.pow(.5, i))) : "all"])), tab:true }] });
    add("fwd", `Day ${N - 12} to day ${N}`, `For weeks there is almost nothing to see. Then it takes 3 days to go from an eighth of the pond to all of it.`, { dur:7200, lin:.03 });
    add("two", "Twice the room", `The weed is about to fill the pond. The council joins on another pond just like it.`, { ask:{ q:"How long until both ponds are full?", ok:"a", opts:[["a", "1 more day"], ["b", `${N} more days`], ["c", `${N / 2} more days`]], why:{ a:`Yes: day ${N + 1}. One more doubling fills twice the room.`, b:`That is how long the first pond took. But on day ${N} the weed already covers a whole pond, and it doubles every day.`, c:`On day ${N} the weed already covers a whole pond, and it doubles every day.` } }, w:[SENT(`Twice the room is only one more doubling.`, { gate:"two" })] });
    add("rule", "The equation", `Let ${x_} be the days before the pond is full, and ${y_} the part that is covered.`, { ask:{ q:"Which equation fits?", ok:"a", opts:[["a", eqGH(MUL(1, .5))], ["b", EQ(`${y_} = 1 ${MINUS} ½${x_}`)], ["c", EQ(`${y_} = ½${x_}`)]], why:{ a:`Yes: all of it when ${x_} = 0, then half as much for every day you go back.`, b:`This takes away half a pond every day. After 2 days there would be nothing left.`, c:`Try ${x_} = 0. This says that nothing is covered on the day it is full.` } }, w:[{ h:eqGH(MUL(1, .5), { col:true }), ans:true, gate:"rule" }] });
    add("live", "Explore", `Drag the day marker. When would you have noticed the weed?`, { dur:900, side:pondCard, sideKey:"live" });
  }

  /* ---------------- tab 4: y = aˣ ---------------- */
  const pH = (a, e) => powH(a, e < 0 ? MINUS + Math.abs(e) : e), qv = (a, e) => { const v = Math.pow(a, e); if(a === 2 && e < 0 && e >= -3 || a === .5 && e > 0 && e <= 3) return gH(Math.pow(.5, Math.abs(e))); const inv = a > 1 && e < 0 && isInt(a) ? Math.pow(a, -e) : a < 1 && e > 0 && isInt(r6(1 / a)) ? Math.round(Math.pow(1 / a, e)) : 0; return inv ? FR(1, vs(inv)) : a === 1.5 && e < 0 ? FR(vs(Math.pow(2, -e)), vs(Math.pow(3, -e))) : (isInt(r6(v * 1000)) ? "" : "≈ ") + vs(v, 3); };
  const lad = (a, hi, lo, hid) => `<table class="ladder">${Array.from({ length:hi - lo + 1 }, (_, i) => hi - i).map(e => `<tr><td>${pH(a, e)}</td><td>=</td><td>${e === hid ? `<b class="cUnk">?</b>` : qv(a, e)}</td></tr>`).join("")}</table>`;
  function stepsOne(add, q, R, set){
    const a = q.a, A = bT(a), v = e => qv(a, e), eq = eqGH(MUL(1, a), { col:true });
    add("up", `${a_} = ${vs(a)}: go up by multiplying`, `${pH(a, 1)} = ${vs(a)}. Go 1 across and multiply by ${vs(a)} again.`, { dur:2600, say:`1 across: ${PU(`× ${vs(a)}`)}`, w:[{ h:lad(a, 3, 1), until:"zero" }] });
    add("zero", `What is ${pH(a, 0)}?`, `Go back down the list. Each time the index goes down 1, divide by ${vs(a)}.`, { dur:1500, ask:{ q:`What is ${pH(a, 0)}?`, ok:"a", opts:[["a", "1"], ["b", "0"], ["c", vs(a)]], why:{ a:`Yes: ${vs(a)} ÷ ${vs(a)} = 1. Every graph like this goes through (0, 1).`, b:`Keep the pattern going: divide by ${vs(a)} each time. ${vs(a)} ÷ ${vs(a)} is not 0.`, c:`That is ${pH(a, 1)}. Divide by ${vs(a)} once more.` } }, w:[{ h:() => lad(a, 3, 0, told("zero") ? null : 0), until:"neg", gate0:true }] });
    add("neg", `What is ${pH(a, -1)}?`, `Divide by ${vs(a)} again.`, { dur:1500, ask:{ q:`What is ${pH(a, -1)}?`, ok:"a", opts:[["a", v(-1)], ["b", `${MINUS}${vs(a)}`], ["c", "0"]], why:{ a:`Yes: 1 ÷ ${vs(a)} = ${v(-1)}. A negative index makes a small number, not a negative one.`, b:`The index is negative. The number isn’t: 1 ÷ ${vs(a)} is still more than 0.`, c:`1 ÷ ${vs(a)} is small, but it isn’t 0.` } }, w:[{ h:() => lad(a, 3, -1, told("neg") ? null : -1), until:"left" }] });
    add("left", "Keep dividing", `Every step to the left divides by ${vs(a)}. The points get closer and closer to the x-axis.`, { dur:2600, lin:.05, say:`1 to the left: ${PU(`÷ ${vs(a)}`)}`, w:[{ h:lad(a, 3, -3), tab:true }] });
    add("join", "Fill in the gaps", `There is a value for every ${x_} in between as well. ${pH(a, "1.5")} is about ${vs(Math.pow(a, 1.5))}: try it on the calculator.`, { dur:2400, say:eq, w:[{ h:eq, ans:true }] });
    add("axis", "Close to the axis", `Zoom in on the left-hand end.`, { dur:3200, ask:{ q:"Does the curve ever touch the x-axis?", ok:"n", keep:true, opts:[["y", "Yes, a long way to the left"], ["n", "No, never"]], why:{ n:`Right: dividing by ${vs(a)} never gives 0. The x-axis is an <b>asymptote</b>: the curve gets as close as you like and never touches it.`, y:`It gets very close. But dividing by ${vs(a)} never gives exactly 0. The x-axis is an <b>asymptote</b>.` } }, w:[SENT(`Asymptote: ${y_} = 0`, { gate:"axis" })] });
    const g = a === 2 ? [10, 20, "1 048 576"] : a === 3 ? [7, 13, "1 594 323"] : [16, 35, "about 1 456 110"];
    if(set.pred) add("pred", "How high?", `At ${x_} = 4 it is only ${vs(Math.pow(a, 4))}.`, { ask:{ q:`About how high is it at ${x_} = ${g[1]}?`, hold:true, keep:true, ok:"c", opts:[["a", `About ${vs(Math.round(a * g[1]))}`], ["b", "A few thousand"], ["c", "More than a million"]] } });
    add("far", "To the right", "", { dur:5200, lin:.03, tipNow:() => `At ${x_} = ${g[0]} it is already ${isInt(Math.pow(a, g[0])) ? "" : "about "}${vs(Math.pow(a, g[0]), 0)}. At ${x_} = ${g[1]} it is ${g[2].replace(/(\d) (?=\d)/g, "$1\u202f")}.${verdict("pred", { a:`about ${vs(Math.round(a * g[1]))}`, b:"a few thousand", c:"more than a million" }, "c")}`, say:`${pH(a, g[1])} is more<br>than a million` });
    add("live", "Explore", `Drag the purple point up and down to change ${a_}. Which point never moves? What happens when ${a_} is less than 1?`, { dur:900, side:expCard, sideKey:"live" });
  }
  function stepsTurn(add, q, R, set){
    const a = q.a, b = Math.round(1 / a), A = bT(a), eq = eqGH(MUL(1, a), { col:true }), g = gT(a);
    add("up", `${a_} = ${g}: smaller every time`, `Start at 1. Go 1 across and multiply by ${g}.`, { dur:2600, say:`1 across: ${PU(`× ${g}`)}`, w:[{ h:lad(a, 3, 0), until:"neg" }] });
    add("neg", `What is ${pH(a, -1)}?`, `Going 1 across multiplies by ${g}. So going 1 back divides by ${g}.`, { dur:1500, ask:{ q:`What is ${pH(a, -1)}?`, ok:"a", opts:[["a", vs(b)], ["b", `${MINUS}${g}`], ["c", gH(a * a)]], why:{ a:`Yes: 1 ÷ ${g} = ${vs(b)}. How many ${b === 2 ? "halves" : "thirds"} are in 1? ${b === 2 ? "Two" : "Three"}.`, b:`The index is negative. The number isn’t.`, c:`That is ${pH(a, 2)}: 2 across, not 1 back.` } }, w:[{ h:() => lad(a, 2, -1, told("neg") ? null : -1), until:"left" }] });
    add("left", "Keep going back", `Every step to the left divides by ${g}, which is the same as multiplying by ${vs(b)}.`, { dur:2400, lin:.05, say:`1 to the left: ${PU(`× ${vs(b)}`)}`, w:[{ h:lad(a, 2, -3), tab:true }] });
    add("join", "Fill in the gaps", `There is a value for every ${x_} in between as well.`, { dur:2200, say:eq, w:[{ h:eq, ans:true }] });
    add("mirror", "Seen it before?", `Compare it with ${eqGH(MUL(1, b))}.`, { dur:2600, ask:{ q:`How do you get this curve from ${eqGH(MUL(1, b))}?`, ok:"a", opts:[["a", "Reflect it in the y-axis"], ["b", "Reflect it in the x-axis"], ["c", "Move it down"]], why:{ a:`Yes: every step to the right on one is a step to the left on the other. ${pH(a, x_)} = ${pH(b, `${MINUS}${x_}`)}.`, b:`That would make all the numbers negative. These are all more than 0.`, c:`Both of them go through (0, 1). Moving it down would change that.` } }, w:[{ h:`${pH(a, x_)} = ${pH(b, `${MINUS}${x_}`)}`, gate:"mirror" }] });
    add("axis", "Close to the axis", `Zoom in on the right-hand end.`, { dur:3000, ask:{ q:"Does the curve ever touch the x-axis?", ok:"n", keep:true, opts:[["y", "Yes, a long way to the right"], ["n", "No, never"]], why:{ n:`Right: ${b === 2 ? "half" : "a third"} of something is never nothing. The x-axis is an <b>asymptote</b>.`, y:`It gets very close. But ${b === 2 ? "half" : "a third"} of something is never exactly 0. The x-axis is an <b>asymptote</b>.` } }, w:[SENT(`Asymptote: ${y_} = 0`, { gate:"axis" })] });
    add("live", "Explore", `Drag the purple point up and down to change ${a_}. When does the curve go up? When does it go down?`, { dur:900, side:expCard, sideKey:"live" });
  }
  function stepsTwo(add, q, R, set){
    const a = Math.min(q.a, q.b), b = Math.max(q.a, q.b), eA = eqGH(MUL(1, q.a)), eB = eqGH(MUL(1, q.b)), hi = eqGH(MUL(1, b)), lo = eqGH(MUL(1, a));
    add("one", `${eqGH(MUL(1, q.a))}`, `Each step across multiplies by ${vs(q.a)}.`, { dur:2200, w:[{ h:`<b class="cT">${eA}</b>` }] });
    add("meet", "Another base", `Now ${eB}. Each step across multiplies by ${vs(q.b)}.`, { dur:2400, ask:{ q:"Where do the two curves meet?", ok:"a", opts:[["a", "(0, 1)"], ["b", "(0, 0)"], ["c", "(1, 1)"]], why:{ a:`Yes: ${pH(q.a, 0)} = 1 and ${pH(q.b, 0)} = 1. Anything (except 0) to the power 0 is 1.`, b:`When ${x_} = 0, both of them are 1.`, c:`When ${x_} = 1, one is ${vs(q.a)} and the other is ${vs(q.b)}.` } }, w:[{ h:`<b class="cTimes">${eB}</b>` }, SENT("Both go through (0, 1).", { gate:"meet" })] });
    add("right", "To the right", `Put in ${x_} = 2.`, { dur:1400, ask:{ q:`Which one is higher at ${x_} = 2?`, ok:"b", keep:true, opts:[["a", lo], ["b", hi]], why:{ b:`Yes: ${pH(b, 2)} = ${vs(b * b)} and ${pH(a, 2)} = ${vs(a * a)}. The bigger the base, the steeper it climbs.`, a:`${pH(a, 2)} = ${vs(a * a)}, but ${pH(b, 2)} = ${vs(b * b)}.` } } });
    add("lft", "To the left", `Put in ${x_} = ${MINUS}2.`, { dur:1400, ask:{ q:`Which one is higher at ${x_} = ${MINUS}2?`, ok:"a", keep:true, opts:[["a", lo], ["b", hi]], why:{ a:`Yes: they swap over. Going left divides, and dividing by ${vs(b)} makes it smaller, faster.`, b:`Going left divides. ${pH(b, -2)} = ${qv(b, -2)}, and that is smaller than ${pH(a, -2)} = ${qv(a, -2)}.` } }, w:[{ h:cmpT([[x_], [vs(q.a) + `<sup>${x_}</sup>`, "cT"], [vs(q.b) + `<sup>${x_}</sup>`, "cTimes"]], [-2, -1, 0, 1, 2].map(e => [vs(e), qv(q.a, e), qv(q.b, e)])), tab:true, gate:"lft" }] });
    add("live", "Explore", `Drag either point to change its base. Can you make two curves that are reflections of each other?`, { dur:900, side:twoCard, sideKey:"live" });
  }
  function stepsThree(add, q, R, set){
    const T = xs => cmpT([[x_], [`2${x_}`, "cStep"], [`${x_}<sup>2</sup>`, "cT"], [`2<sup>${x_}</sup>`, "cTimes"]], xs.map(x => [vs(x), vs(2 * x), vs(x * x), vs(Math.pow(2, x))])), P = { a:`${y_} = 2${x_}`, b:`${y_} = ${x_}<sup>2</sup>`, c:`${y_} = 2<sup>${x_}</sup>` };
    add("lin", `${EQ(P.a)} adds`, `2 more for every 1 across. The step stays the same: a straight line.`, { dur:1900, say:`1 across: ${O("+ 2")}`, w:[{ h:T([0, 1, 2, 3, 4]), tab:true, until:"run" }] });
    add("sq", `${EQ(P.b)} has steps that grow`, `The steps are 1, 3, 5, 7. They go up by 2 every time.`, { dur:1900, say:`<span class="cT">+ 1, + 3, + 5, + 7</span>` });
    add("ex", `${EQ(P.c)} multiplies`, `Every step across doubles it. Look at the point (2, 4): all three curves go through it.`, { dur:1900, say:`1 across: ${PU("× 2")}` });
    if(set.pred) add("pred", "Which one wins?", `${x_} goes on to 10.`, { ask:{ q:`Which is biggest when ${x_} = 10?`, hold:true, keep:true, ok:"c", opts:[["a", EQ(P.a)], ["b", EQ(P.b)], ["c", EQ(P.c)]] } });
    add("run", `On to ${x_} = 10`, "", { dur:5600, lin:.03, tipNow:() => `At ${x_} = 4 the square and the power are both 16. After that, doubling leaves the others behind: 1024, against 100 and 20.${verdict("pred", P, "c")}`, w:[{ h:T([0, 1, 2, 3, 4, 5, 10]), tab:true }] });
    add("tell", "How can you tell?", `Three equations with the same numbers in them.`, { ask:{ q:`Where is the ${x_} in an exponential equation?`, ok:"a", opts:[["a", "In the index"], ["b", "Next to a number"], ["c", "Under an index of 2"]], why:{ a:`Yes: in 2<sup>${x_}</sup>, ${x_} says how many times to multiply by 2.`, b:`In 2${x_}, ${x_} says how many steps of 2 to add. That is linear.`, c:`In ${x_}<sup>2</sup>, ${x_} is multiplied by itself, once. That is quadratic.` } }, w:[SENT(`${O("Linear")}: adds the same amount`, { gate:"tell" }), SENT(`<b class="cT">Quadratic</b>: the steps grow by the same amount`, { gate:"tell" }), SENT(`${PU("Exponential")}: multiplies by the same number`, { gate:"tell" })] });
    add("live", "Explore", `Drag the marker along. Where do the curves cross? Which one is biggest on each side?`, { dur:900, side:threeCard, sideKey:"live" });
  }

  /* ---------------- tab 5: a percentage, two ways ---------------- */
  const vA = (r, x) => Math.max(0, valG(r, x)), M$ = v => money(v);
  function stepsMoney(add, q, R, set){
    const { A, B, N } = R, up = q.kind === "save", p = q.p, c = q.c, s1 = c * p / 100, y1 = valG(B, 1), s2 = r6(y1 * p / 100), y2 = valG(B, 2), go = up ? "adds" : "loses", G1 = up ? "add" : "lose", an = up ? "Account" : "Method", T = xs => cmpT([["Year"], ["A", "cA"], ["B", "cB"]], xs.map(x => [vs(x), M$(vA(A, x)), M$(valG(B, x))]), xs.length - 1), sg1 = up ? "+" : MINUS;
    add("y1", "Year 1", `${vs(p)}% of ${M$(c)} is ${M$(s1)}. In the first year, A and B ${G1} the same amount.`, { dur:1900, say:`${vs(p)}% of ${M$(c)}<br>= ${M$(s1)}`, w:[{ h:() => T(doneS("run") ? (up ? [0, 1, 5, 10, 20] : [0, 1, 2, 100 / p, 10].sort((i, j) => i - j)) : doneS("five") ? [0, 1, 2, 3, 4, 5] : told("y2") ? [0, 1, 2] : doneS("y1") ? [0, 1] : [0]), tab:true }] });
    add("y2", "Year 2", `A always uses ${vs(p)}% of the first ${M$(c)}. B uses ${vs(p)}% of what is there now.`, { dur:1900, ask:{ q:`How much does B ${G1} in year 2?`, ok:"a", opts:[["a", M$(s2)], ["b", M$(s1)], ["c", M$(2 * s1)]], why:{ a:`Yes: ${vs(p)}% of ${M$(y1)}. ${up ? `That is ${M$(r6(s2 - s1))} more than A: ${vs(p)}% of the ${M$(s1)} it got last year.` : `There is less to lose now, so it loses less.`}`, b:`That is ${vs(p)}% of ${M$(c)}, which is what A does. B has ${M$(y1)} now.`, c:`That would be two years’ worth. Find ${vs(p)}% of ${M$(y1)}.` } } });
    add("five", "Five years", up ? `A’s steps are all ${M$(s1)}. B’s steps get bigger, because each one is ${vs(p)}% of a bigger amount.` : `A loses ${M$(s1)} every year. B’s steps get smaller, because each one is ${vs(p)}% of a smaller amount.`, { dur:4200, lin:.03, say:`${BA("A")}: ${sg1} ${M$(s1)}<br>${BB("B")}: × ${vs(B.a)}` });
    if(up){
      const e = valG(B, 20), rd = v => { const k = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / k) * k; }, w1 = rd(vA(A, 20) * 1.08), w2 = rd(vA(A, 20) + (e - vA(A, 20)) * .42), P = { a:`about ${M$(w1)}`, b:`about ${M$(w2)}`, c:`about ${M$(rd(e))}` };
      if(set.pred && new Set([w1, w2, rd(e)]).size === 3) add("pred", "And after 20 years?", `After 20 years, A has ${M$(vA(A, 20))}.`, { ask:{ q:"About how much does B have after 20 years?", hold:true, keep:true, ok:"c", opts:[["a", M$(w1)], ["b", M$(w2)], ["c", M$(rd(e))]] } });
      add("run", "Twenty years", "", { dur:6400, lin:.03, tipNow:() => `A has ${M$(vA(A, 20))}. B has ${M$(e)}: ${M$(r6(Math.round((e - vA(A, 20)) * 100) / 100))} more, all of it from interest on interest.${verdict("pred", P, "c")}` });
    } else {
      const z = 100 / p, P = { a:"it is worth nothing", b:"it is worth something, and always will be", c:"it is worth less than nothing" };
      if(set.pred) add("pred", "After 10 years?", `After ${vs(z)} years, A says the car is worth nothing.`, { ask:{ q:"What does B say after 10 years?", hold:true, ok:"b", opts:[["a", "It is worth nothing too"], ["b", "It is still worth something"], ["c", "It is worth less than $0"]] } });
      add("run", "Ten years", "", { dur:5200, lin:.03, tipNow:() => `B says ${M$(valG(B, 10))}. ${vs(p)}% of something always leaves ${vs(100 - p)}% of it, so B never gets to $0. A gets there in year ${vs(z)} and has to stop.${verdict("pred", P, "b")}` });
    }
    add("rule", "The equations", `Let ${x_} be the number of years. A is ${eqGH(A)}. For B, keep all of it (100%) and ${up ? "add" : "take away"} ${vs(p)}%: that is ${vs(up ? 100 + p : 100 - p)}%, or ${vs(B.a)}.`, { ask:{ q:"Which equation is B?", ok:"a", opts:[["a", eqGH(B)], ["b", EQ(`${y_} = ${vs(c)} × ${vs(p / 100)}<sup>${x_}</sup>`)], ["c", EQ(`${y_} = ${vs(c)} × ${vs(B.a)}${x_}`)]], why:{ a:`Yes: × ${vs(B.a)} once for every year, so ${x_} is the index.`, b:`× ${vs(p / 100)} keeps only the ${up ? "interest" : "part that is lost"}. Keep the ${up ? "money as well" : "part that is left"}: × ${vs(B.a)}.`, c:`This multiplies by ${vs(B.a)} once, then by the number of years. Try ${x_} = 0.` } }, w:[{ h:eqGH(A, { col:true }), gate:"rule" }, { h:eqGH(B, { col:true }), ans:true, gate:"rule" }, SENT(up ? `A is <b>simple interest</b>: linear.<br>B is <b>compound interest</b>: exponential.` : `A takes off the same amount: linear.<br>B takes off the same percentage: exponential.`, { gate:"rule" })] });
    if(set.what){
      if(up){ let k = 1; while(valG(B, k) < 2 * c) k++; const ta = 100 / p, lo = `Between year ${k - 1} and year ${k}`; add("dbl", "Twice as much", `A takes ${vs(ta)} years to double: ${vs(ta)} steps of ${M$(s1)}.`, { dur:1700, ask:{ q:`When has B doubled?`, ok:"a", opts:[["a", lo], ["b", `At year ${vs(ta)}`], ["c", `At year ${Math.round(ta / 2)}`]].filter((x, i, a0) => a0.findIndex(z => z[1] === x[1]) === i), why:{ a:`Yes: ${M$(valG(B, k - 1))} after ${k - 1} years and ${M$(valG(B, k))} after ${k}. And it doubles again in the same time after that.`, b:`That is A. B’s steps are bigger, so it gets there sooner.`, c:`After ${Math.round(ta / 2)} years B has ${M$(valG(B, Math.round(ta / 2)))}.` } }, w:[SENT(`B doubles about every ${vs(Math.log(2) / Math.log(B.a), 1)} years.`, { gate:"dbl" })] }); }
      else { let k = 1; while(valG(B, k) > c / 2) k++; const y5 = p === 10 ? 10 : 5; add("dbl", "Half as much", `Look for ${M$(c / 2)} on the graph.`, { dur:1700, ask:{ q:"When does B say it is worth half?", ok:"a", opts:[["a", `Between year ${k - 1} and year ${k}`], ["b", `At year ${vs(50 / p, 1)}`], ["c", `At year ${y5}`]], why:{ a:`Yes: ${M$(valG(B, k - 1))} after ${k - 1} years and ${M$(valG(B, k))} after ${k}. Then it halves again in the same time after that.`, b:`That is A: half of ${vs(100 / p)} years. B loses less each year.`, c:`After ${y5} years B says ${M$(valG(B, y5))}.` } }, w:[SENT(`B halves about every ${vs(Math.log(.5) / Math.log(B.a), 1)} years.`, { gate:"dbl" })] }); }
    }
    add("live", "Explore", up ? `Drag the years marker. Change the percentage. When do simple and compound interest look almost the same?` : `Drag the years marker. Change the percentage. Which method makes more sense for a car?`, { dur:900, side:moneyCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES: bars whose tops make a graph
     ===================================================================== */
  /* questions whose answer moves in on the board */
  const REVEAL = ["nextv", "back", "two", "zero", "neg", "y2", "part", "eight", "meet", "right", "lft", "mirror", "dbl"];
  const CA = COL.step, CB = COL.times, CT = COL.tealD, CS = COL.start;
  /* the scoreboard along the top: when it is, then each one's number */
  function boardS(sp, F, y, items, o){
    const u = G.u, room = F.R + u * 1.2 - (o && o.x0 != null ? o.x0 : F.x - (o && o.l || 0) + u * .4), gap = u * 1.5; let fs = u * 1.22; const w = () => items.reduce((s, i) => s + txW(i[1], fs, i[3] || "mt"), 0) + gap * (items.length - 1);
    if(w() > room) fs *= Math.max(.6, (room - gap * (items.length - 1)) / (w() - gap * (items.length - 1)));
    let x = (o && o.x0 != null ? o.x0 : F.x - (o && o.l || 0) + u * .4);
    items.forEach(i => { const wi = txW(i[1], fs, i[3] || "mt"); sp.push(txS("sb" + i[0], x, y, i[1], { a:"start", fs, c:i[2], cls:i[3] || "mt", fix:true, z:3, own:true, cnt:true, halo:false })); x += Math.max(wi, i[4] ? txW(i[4], fs, i[3] || "mt") : 0) + gap; });
  }

  /* ---------------- tabs 1 and 5: one adds, one multiplies ---------------- */
  const isPair = q => q.tab === 1 || q.tab === 5, pairAB = () => S.q.tab === 1 ? [S.q.A, S.q.B] : [S.R.A, S.R.B], zeroUp = v => Math.max(0, v), PV = (r, x) => zeroUp(valG(r, x));
  const liveMax = () => S.q.tab === 1 ? Math.max(S.q.N, Math.min(40, Math.ceil(S.R.cr * 1.4))) : 30;
  /* where a pair of bars has got to on step k: n how many steps, A the offer that adds, cv the curves, mark the crossing */
  function pairSt(k){
    const q = S.q, R = S.R, id = idAt(k), [A, B] = pairAB(); let n = 0, o = {};
    if(q.tab === 1){ n = k < IDX.early ? 0 : k < IDX.cross ? q.E : k < IDX.far ? R.cr : q.N; if(id === "later") n = R.c2 + 1; }
    else { const top = R.N; n = id === "card" ? 0 : id === "y1" ? 1 : id === "y2" ? 1 + rv(k, "y2") : k < IDX.run ? 5 : id === "dbl" && q.kind === "save" ? Math.max(4, Math.round(100 / q.p)) : top; }
    return Object.assign(o, { n, A:id === "later" ? R.A2 : A, B, cv:atS(k, q.tab === 1 ? "why" : "run") ? 1 : 0, mark:q.tab === 1 && atS(k, "cross") && id !== "later" ? 1 : 0, mark2:id === "later" ? 1 : 0, later:id === "later" });
  }
  function pairNow(k){
    const b = pairSt(k), e = G.e; if(e >= 1 || k === 0) return Object.assign(b, { t:1 });
    const a = pairSt(k - 1), lin = ST[k].lin, t = lin ? e : ease(seg(e, .05, .95)); let n = lerp(a.n, b.n, t), A = b.A;
    if(b.later){ A = ADD(b.A.c, lerp(a.A.m, b.A.m, ease(seg(e, 0, .4)))); n = lerp(a.n, b.n, ease(seg(e, .35, 1))); }
    return Object.assign(b, { n, A, t:e });
  }
  const pairWin = (A, B, n) => { const m = Math.max(n, 1.6), v = Math.max(PV(A, m), PV(B, m), PV(A, 0), PV(B, 0)); return { x0:-.68, x1:Math.max(n, S.q.tab === 5 ? 2 : 3.2) + .72, y0:0, y1:1.13 * v }; };
  function pairTops(){ const q = S.q, R = S.R, [A, B] = pairAB(), T = [0, 1, 2]; if(q.tab === 1) T.push(q.E, R.cr, q.N, liveMax()); else T.push(5, R.N, 30); return T.flatMap(n => [pairWin(A, B, n).y1]).concat(q.tab === 1 ? [pairWin(R.A2, B, R.c2 + 1).y1] : []); }
  const unitOf = () => S.q.tab === 1 ? S.R.o : { x:{ U:"Year", u:"years", xt:"years", one:"year" }, y:S.R.M.y };
  function scPair(sp, k){
    const q = S.q, o = unitOf(), u = G.u, live = k === S.step && liveOn(), id = idAt(k), L = live ? needLive() : null, st = live ? { n:L.x, A:ADD(q.tab === 1 ? q.A.c : L.c, L.m), B:MUL(q.tab === 1 ? q.B.c : L.c, L.a), cv:1, mark:0, mark2:0 } : pairNow(k);
    const yf = v => YN(o.y, v), l = leftM(live ? [pairWin(st.A, st.B, liveMax()).y1, 1, 40] : pairTops(), yf, live ? "live" + pairWin(st.A, st.B, liveMax()).y1.toPrecision(2) : ""), [A, B, n] = [st.A, st.B, st.n];
    let W = pairWin(A, B, n); if(live) W = { x0:-.68, x1:liveMax() + .72, y0:0, y1:pairWin(A, B, L.fit ? Math.max(L.x, 1.6) : liveMax()).y1 };
    const F = plotAt(k, W, { l, top:3.9, bot:live ? 4.7 : 3 }), t = Math.floor(n + 1e-6), sbY = F.y - u * 2.55;
    axB(sp, F, { yf, xt:cap(o.x.xt), yt:cap(o.y.n), ytx:F.x - l + u * .4, xty:live ? u * 1.75 : 0 });
    if(n > 0 || k > 0){
      const w = .4, dx = .205, x5 = q.tab === 5 && q.kind === "lose";
      barsS(sp, "bA", F, n, { v:j => PV(A, j), dx:-dx, w, C:BAR.add, how:n > 0 && !live && q.tab === 5 && n <= 5 ? "copy" : "rise", start:PV(A, 0) > 0 });
      barsS(sp, "bB", F, n, { v:j => PV(B, j), dx, w, C:BAR.mul, how:"rise" });
      if(st.cv){ curveS(sp, "cA", F, x => PV(A, x), 0, n, CA, { o:.95 }); curveS(sp, "cB", F, x => PV(B, x), 0, n, CB, { o:.95 }); }
      const big = Math.max(PV(A, t), PV(B, t)), wA = YG(o.y, PV(A, t)), wB = YG(o.y, PV(B, t)), sh = s => s.replace(/ (people|followers)$/, "");
      boardS(sp, F, sbY, [["t", `${o.x.U} ${vs(t)}`, COL.ink, "ui", `${o.x.U} 00`], ["A", `A ${sh(wA)}`, CA], ["B", `B ${sh(wB)}`, CB]], { l });
    }
    /* where B goes past A */
    const mk = (key, x, words, op) => { if(op <= 0 || n < x - .02) return; const px = F.X(x), yb = F.Y(Math.max(PV(A, x), PV(B, x))) - u * .35, h = u * 1.7, y0 = Math.max(F.y + u * .2, yb - h), w = txW(words, u * .92, "ui") / 2 + u * .4, cx = clamp(px, F.x + w, F.R + u * .9 - w); sp.push(lnS(key + "l", [px, y0 + u * .1], [px, yb], CB, { sw:2, o:op, z:2 })); sp.push(txS(key, cx, y0 - u * .05, words, { cls:"ui", fs:u * .92, c:"#4c1d95", bg:"#ede9fe", bc:"#c4b5fd", o:op, fix:true, own:true, z:4 })); };
    if(q.tab === 1 && !live){ const wd = o.x.one; mk("mk", S.R.cr, `B goes past: ${wd} ${S.R.cr}`, st.mark); mk("mk2", S.R.c2, `B goes past: ${wd} ${S.R.c2}`, st.mark2 * seg(st.t, .55, .9)); }
    if(id === "why" && !live){   /* the last step of B */
      const N = q.N, y0 = F.Y(PV(B, N - 1)), y1 = F.Y(PV(B, N)), xr = F.X(N) + .2 * F.sx + clamp(.4 * F.sx, 1.6, 60) / 2, xl = F.X(N - 1) + .2 * F.sx - clamp(.4 * F.sx, 1.6, 60) / 2, d = PV(B, N) - PV(B, N - 1), ws = "+ " + YG(o.y, q.tab === 1 && o.y.dp === 1 ? r6(+d.toFixed(1)) : d).replace(/ (people|followers)$/, "");
      sp.push(lnS("whyL", [xl, y0], [xr, y0], "#4c1d95", { sw:2, dash:"5 4", z:3 }));
      sp.push(txS("whyT", xr - u * .1 - clamp(.4 * F.sx, 1.6, 60) - u * 1.1, y0 - y1 > u * 1.6 ? (y0 + y1) / 2 + u * .3 : y1 - u * .1, ws, { a:"end", fs:u * 1.1, c:"#4c1d95", fix:true, z:4 }));
    }
    if(q.tab === 5 && !live && (id === "y1" || id === "y2")){   /* where the first steps come from */
      const p = q.p, wr = (key, x, r, dxx, c, base) => { const a = PV(r, x - 1), b = PV(r, x), y0 = F.Y(a), y1 = F.Y(b), d = Math.abs(b - a); sp.push(txS(key, F.X(x) + (dxx < 0 ? -u * .22 : u * .22), Math.min(y0, y1) - u * .4, `${b > a ? "+" : MINUS} ${money(r6(d))}`, { a:dxx < 0 ? "end" : "start", fs:Math.min(u * 1.02, (.5 * F.sx - u * .3) / txW(`+ ${money(Math.max(p * q.c / 100, Math.abs(PV(B, 2) - PV(B, 1))))}`, 1)), c, fix:true, z:4 })); };
      if(n >= .98) { wr("s1A", 1, A, -.21, CA); wr("s1B", 1, B, .21, CB); }
      if(id === "y2"){ if(n >= 1.98){ wr("s2A", 2, A, -.21, CA); wr("s2B", 2, B, .21, CB); } else { const y = F.Y(PV(B, 1)); sp.push(txS("s2Q", F.X(2) + .21 * F.sx, y - u * .5, "?", { fs:u * 1.8, c:COL.unk, fix:true, z:4 })); } }
    }
    if(id === "dbl" && !live){ const tv = q.kind === "save" ? 2 * q.c : q.c / 2, op = rv(k, "dbl"), y = F.Y(tv), lx = q.kind === "save" ? F.x + u * .5 : F.R + u * .6; sp.push(lnS("dbL", [F.x, y], [F.R, y], COL.unk, { sw:2.4, dash:"7 5", z:3 }), txS("dbT", lx, y - u * .4, money(tv), { a:q.kind === "save" ? "start" : "end", fs:u * 1.1, c:COL.unk, fix:true, z:4 }));
      if(op > .01){ const X = Math.log(tv / q.c) / Math.log(B.a); sp.push(dotS("dbD", [F.X(X), y], CB, u * .42, { o:op, z:4 }), lnS("dbV", [F.X(X), y], [F.X(X), F.B], CB, { sw:2.2, dash:"5 4", o:op, z:3 })); } }
    if(live) pillS(sp, "tm", F.X(L.x), F.B + u * 1.2, `${o.x.one} ${vs(L.x)}`, "#4338ca");
    G.F = F;
  }
  /* the offers and the hands that went up for them, before any graph */
  function scVote(sp, k){
    const q = S.q, o = S.R.o, u = G.u, b = boxAt(k), col = b.w > b.h * .9 || b.w > 480, n = k === IDX.vote2 ? 2 : 1, H = S.votes["h" + n] || { A:0, B:0 }, gap = u * .9, w = col ? (b.w - gap) / 2 : b.w, h = col ? Math.min(b.h, u * 19) : (b.h - gap) / 2, top = col ? b.y + (b.h - h) / 2 : b.y;
    ["A", "B"].forEach((c, i) => {
      const x = col ? b.x + i * (w + gap) : b.x, y = col ? top : b.y + i * (h + gap), C = i ? CB : CA, F1 = i ? "#f5f3ff" : "#fff7ed", E = i ? "#c4b5fd" : "#fdba74", lines = wrapT((i ? o.b : o.a)(q[c]), w - u * 2, u * 1.16), v = H[c], hh = h - u * 1.4;
      sp.push(rawS("of" + c, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .9)}" fill="${F1}" stroke="${E}" stroke-width="2"/>`, { z:0 }));
      const fs = Math.min(u * 1.16, hh / (lines.length + 5) / 1.3), ty = y + u * 1.05 + fs * 1.5;
      sp.push(txS("ofN" + c, x + u, ty, c, { a:"start", fs:fs * 2, c:C, cls:"ui", fix:true }));
      lines.forEach((t, j) => sp.push(txS("ofT" + c + j, x + u, ty + fs * (1.75 + j * 1.42), t, { a:"start", fs, c:COL.line, cls:"ui", fix:true, halo:false })));
      /* a hand for every vote */
      const bw = w - u * 2, by = y + h - u * 1.2, cap0 = Math.max(H.A, H.B, 12), hs = Math.min(u * 1.5, bw / Math.ceil(Math.sqrt(cap0 * bw / Math.max(20, by - (ty + fs * (2.2 + lines.length * 1.42)) - u * 1.6)))), per = Math.max(1, Math.floor(bw / hs)); let g = "";
      for(let j = 0; j < v; j++) g += `<g transform="translate(${f1(x + u + (j % per) * hs)} ${f1(by - hs - Math.floor(j / per) * hs)}) scale(${(hs / 24 * .88).toFixed(3)})">${HAND(C)}</g>`;
      sp.push(rawS("hd" + c, g, { z:1 }), txS("ofV" + c, x + w - u, ty, vs(v), { a:"end", fs:fs * 2, c:v ? C : COL.faint, fix:true, cnt:true }));
    });
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h };
  }
  const HAND = c => `<path d="M8 11.200V5.400a1.500 1.500 0 0 1 3 0V3.700a1.500 1.500 0 0 1 3 0v1.700a1.500 1.500 0 0 1 3 0v2a1.450 1.450 0 0 1 2.900 0V14.500c0 4.200-2.700 7.300-6.700 7.300-3 0-4.600-1.300-6-3.600l-2.900-4.900a1.550 1.550 0 0 1 2.600-1.700z" fill="${c}"/>`;
  /* words in lines no wider than w */
  function wrapT(list, w, fs){ const out = []; list.forEach(t => { let l = ""; t.split(" ").forEach(x => { const n = l ? l + " " + x : x; if(l && txW(n, fs, "ui") > w){ out.push(l); l = x; } else l = n; }); if(l) out.push(l); }); return out; }

  /* ---------------- tab 2: the bars stand on their own table ---------------- */
  const cellV = (L, v) => L && L.$ ? (isInt(v) ? String(Math.round(v)) : r6(v).toFixed(2)) : vs(v, 3);
  function listTab(q, L, ys, o, sp, k, W){
    /* o = { pal, take, div, next 0 to 1, val } */
    const u = G.u, b = boxAt(k), n = ys.length, cols = n + 1, wx = L ? { count:"jump", hours:"hours" }[L.x] || L.x : "x", rows = [wx, L ? L.y : "y", "step", "multiplier"], ls = Math.min(u * .86, 16), l = Math.min(b.w * .24, Math.max(...rows.map(t => txW(t, ls, "ui"))) + u * .9), F = plotAt(k, W, { l, top:1.6, bot:7 }), cw = F.sx;
    const cv = v => cellV(L, v), dY = steps(ys), mY = mults(ys), wm = Math.max(...ys.concat(o.nv != null ? [o.nv] : []).map(v => txW(cv(v), 1)), ...dY.concat(o.nv != null ? [r6(o.nv - ys[n - 1])] : []).map(d => (txW("+ " + cv(Math.abs(d)), 1) + .6) * .94 * .97), ...mY.concat(o.nv != null && ys[n - 1] ? [o.nv / ys[n - 1]] : []).map(m => (txW(muB(m), 1) + .6) * .94 * .97)), fs = Math.min(u * 1.12, cw * .92 / wm), y0 = F.B + u * 1.35, dy = u * 1.62, x0 = q.x0 || 0;
    sp.push(rawS("base", `<path d="M${f1(F.x)} ${f1(F.B)}H${f1(F.R)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/><path d="M${f1(F.x - l + u * .3)} ${f1(y0 + u * .52)}H${f1(F.R)}" stroke="${COL.grid}" stroke-width="1.500"/>`, { z:2 }));
    const lab = (key, t, y, c, op) => sp.push(txS(key, F.x - u * .55, y, t, { a:"end", cls:"ui", fs:Math.min(ls, ls * (l - u * .9) / Math.max(1, txW(t, ls, "ui"))), c, o:op, fix:true, z:2 }));
    lab("rX", rows[0], y0, COL.muted, 1); lab("rY", rows[1], y0 + dy, COL.ink, 1); if(o.take) lab("rS", rows[2], y0 + 2.05 * dy, CA, o.take); if(o.div) lab("rM", rows[3], y0 + 3.05 * dy, CB, o.div);
    const pal = o.pal, all = o.nv != null && o.next > 0 ? ys.concat([o.nv]) : ys, m = n - 1 + (o.nv != null ? o.next : 0);
    const grow = o.grow == null ? 1 : o.grow, N = grow < 1 ? lerp(0, n - 1, grow) : m;
    barsS(sp, "bL" + pal, F, N, { v:j => all[Math.min(j, all.length - 1)], w:.62, wm:90, C:BAR[pal], start:pal === "add" || pal === "mul", how:o.how || "rise", mul:pal === "mul", lost:pal !== "grey" });
    for(let i = 0; i < n + (o.nv != null ? 1 : 0); i++){
      const nx = i === n, op = nx ? 1 : seg(grow * (n - 1) + 1 - i, 0, .6), v = nx ? o.nv : ys[i], hid = nx && o.next < .5;
      sp.push(txS("cx" + i, F.X(i), y0, L && L.x === "count" ? vs(i) : vs(x0 + i), { fs:fs * .9, c:COL.muted, fix:true, o:op, halo:false }), txS("cy" + i, F.X(i), y0 + dy, hid ? "?" : cv(v), { fs, c:nx ? (hid ? COL.unk : COL.ans) : COL.ink, fix:true, o:op, halo:false }));
    }
    const chipR = (key, i, y, t, c, bg, op) => sp.push(txS(key + i, F.X(i + .5), y, t, { fs:fs * .94, c, bg, own:true, fix:true, o:op, z:3 })), link = (y, c, op) => sp.push(rawS("lk" + c, dY.map((d, i) => `<path d="M${f1(F.X(i) + cw * .08)} ${f1(y - u * 1.42)}q${f1(cw * .42)} ${f1(u * .62)} ${f1(cw * .84)} 0" fill="none" stroke="${c}" stroke-width="1.600" opacity=".6"/>`).join(""), { z:1, o:op }));
    const nd = o.nv != null && o.next >= .5 ? [r6(o.nv - ys[n - 1])] : [], nm = nd.length ? [o.nv / ys[n - 1]] : [];
    if(o.take){ dY.concat(nd).forEach((d, i) => chipR("cs", i, y0 + 2.05 * dy, (d < 0 ? `${MINUS} ` : "+ ") + cv(Math.abs(d)), CA, o.hs ? "#fed7aa" : "#fff7ed", o.take)); }
    if(o.div){ mY.concat(nm).forEach((m0, i) => chipR("cm", i, y0 + 3.05 * dy, muB(m0), CB, o.hm ? "#ddd6fe" : "#f5f3ff", o.div)); }
    return F;
  }
  const muB = m => m == null || !isFinite(m) ? "–" : `× ${fraOf(m) ? gT(m) : vs(m)}`;
  function nextOf(){ const { t, d, r, dd } = S.R, ys = S.q.ys, y = ys[ys.length - 1]; return t === "add" ? r6(y + d[0]) : t === "mul" ? valG(r, ys.length) : r6(y + d[d.length - 1] + dd[dd.length - 1]); }
  function scList(sp, k){
    const q = S.q, R = S.R, live = k === S.step && liveOn(), e = G.e;
    if(live || idAt(k) === "live"){ const M = needLive(), ys = M.ys, t = M.t, sh = M.got ? { add:"add", mul:"mul", oth:"teal" }[t] : "grey", W = { x0:-.55, x1:ys.length + .45, y0:0, y1:1.1 * Math.max(...ys) }; listTab({ x0:0 }, null, ys, { pal:sh, take:M.st || M.got ? 1 : 0, div:M.mu || M.got ? 1 : 0, hs:M.got && t === "add", hm:M.got && t === "mul" }, sp, k, W); return; }
    const ys = q.ys, nv = nextOf(), kn = atS(k, "kind"), nx = rv(k, "nextv"), top = Math.max(...ys), W = { x0:-.55, x1:ys.length + .45, y0:0, y1:1.1 * lerp(top, Math.max(top, nv), nx) };
    const pal = kn ? { add:"add", mul:"mul", oth:"teal" }[R.t] : isS(k, "take") ? "add" : isS(k, "div") ? "mul" : "grey";
    listTab(q, R.L, ys, { pal, take:atS(k, "take") ? 1 : 0, div:atS(k, "div") ? 1 : 0, hs:kn && R.t === "add", hm:kn && R.t === "mul", nv:atS(k, "nextv") ? nv : null, next:nx, grow:k === 0 ? .001 : isS(k, "bars") ? e : 1, how:"rise" }, sp, k, W);
  }

  /* ---------------- tab 3: doubling and halving ---------------- */
  const FOLD = () => S.q.id === "fold", mmA = y1 => y1 >= 2e6 ? v => `${vs(v / 1e6)} km` : y1 >= 2000 ? v => `${vs(v / 1000)} m` : y1 >= 200 ? v => `${vs(v / 10)} cm` : v => `${sg(v)} mm`, mmW = v => v >= 1e6 ? `${vs(v / 1e6, 1)} km` : v >= 1000 ? `${vs(v / 1000, 1)} m` : v >= 100 ? `${vs(v / 10, 1)} cm` : `${sg(v)} mm`;
  function timeSt(k){
    const q = S.q, id = idAt(k), dn = q.kind === "half", n0 = k === 0 ? 0 : 4; let n = n0, x0 = -.65, z = 0, nb = 0;
    if(id === "back"){ x0 = -1.75; nb = rv(k, "back"); }
    if(!dn && atS(k, "ten")) n = 10; if(dn && (id === "zoom" || id === "stop")) z = 2;
    return { n, x0, z, nb, w:id === "win" ? 1 : 0, cv:DBLc().cont && atS(k, "win") ? 1 : 0 };
  }
  const DBLc = () => S.R.D;
  function scTime(sp, k){
    const q = S.q, R = S.R, D = R.D, r = R.r, u = G.u, dn = q.kind === "half", live = k === S.step && liveOn(), e = G.e, b = timeSt(k), a = k > 0 && e < 1 ? timeSt(k - 1) : b, id = idAt(k), lin = k > 0 && ST[k].lin, t = lin ? e : ease(seg(e, .05, .95)), fold = FOLD();
    let n = lerp(a.n, b.n, t), z = b.z === a.z ? b.z : b.z > a.z ? a.z + (b.z - a.z) * (ease(seg(e, .03, .46)) + ease(seg(e, .54, .97))) / 2 : lerp(a.z, b.z, t), x0 = lerp(a.x0, b.x0, t), L = null;
    if(live){ L = needLive(); n = L.X; z = 0; x0 = -.65; }
    const lf = live && !D.cont, V = x => valG(r, x), top = dn ? V(0) : V(lf ? Math.max(L.s, 2) : Math.max(n, 1.6)), W = { x0:x0 + 3 * z, x1:Math.max(n, 3.2) + .72 + 3 * z, y0:0, y1:1.13 * top * Math.pow(1 / 8, z) }, yl = fold ? mmA(W.y1) : v => sg(v), yf = fold ? mmW : v => sg(v), tops = dn ? [V(0) * 1.13, V(3) * 1.13, V(6) * 1.13] : (lf ? [2, 9, 12, 14, 19, 22, 25, 30].map(V) : [V(1.6), V(4), V(10), V(live ? n : 4)]).map(v => v * 1.13);
    const l = leftM(tops, fold ? v => mmA(v * 1.3)(v) : yf, live ? "live" + n : ""), F = plotAt(k, W, { l, top:2.3, bot:live ? 4.7 : 3 }), xf = v => vs(r6(v * q.T));
    axB(sp, F, { yf:yl, xf, xt:cap(fold ? "folds" : `time (${q.u})`), yt:cap(D.y.n) + (D.y.s && !fold ? (D.y.s === D.y.n || D.y.s === "people" || D.y.s === "bacteria" ? "" : ` (${D.y.s})`) : ""), ytx:F.x - l + u * .4, xs:[1, 2, 3, 4, 5, 10], xty:live ? u * 1.75 : 0 });
    const N = dn ? (z > 0 ? 4 + 3 * z : n) : n, nn = dn ? Math.max(N, Math.floor(W.x1)) : lf ? L.s : N;
    barsS(sp, "bT", F, lf || dn && k > 0 && !(id === "run" && !live) ? nn : N, { v:V, w:.56, wm:86, C:BAR.mul, how:id === "run" && !live ? "copy" : "rise", mul:true });
    const cx0 = D.cont && b.cv;
    if(b.nb > 0 && !live){ const y = V(-1), h = (F.B - F.Y(y)) * b.nb, w = clamp(.56 * F.sx, 1.6, 86); sp.push(rawS("bN", rcB(F.X(-1) - w / 2, F.B - h, w, h, BAR.start, ` stroke="${CS}" stroke-width="1.500" stroke-dasharray="5 4"`), { z:1 }), txS("bNt", F.X(-1) - (cx0 ? u * .3 : 0), F.B - h - u * .4, yf(y), { a:cx0 ? "end" : "middle", fs:Math.min(u * 1.02, (.72 * F.sx - u * .4) / Math.max(.6, txW(yf(y), 1) * (cx0 ? 1 : .55))), c:CB, fix:true, o:b.nb })); }
    if(id === "back" && !live && b.nb === 0) sp.push(txS("bNq", F.X(-1) - (cx0 ? u * .5 : 0), F.B - u * .8, "?", { fs:u * 1.8, c:COL.unk, fix:true }));
    const cx = D.cont && (b.cv || live) ? 1 : 0; if(cx){ const from = W.x0 < -1 ? lerp(0, -1.5, Math.max(b.nb, a === b ? 0 : 0)) : Math.max(0, W.x0); curveS(sp, "cT", F, V, from, Math.min(W.x1, dn ? W.x1 : n), CB, { o:.95 }); }
    /* the value above each bar, while there is room */
    if(z === 0 && n <= 6.2) for(let i = Math.ceil(Math.max(0, W.x0)); i <= Math.floor(n + 1e-6); i++) sp.push(txS("v" + i, F.X(i) + (cx ? (dn ? u * .3 : -u * .3) : 0), F.Y(V(i)) - u * .42, yf(V(i)), { a:cx ? (dn ? "start" : "end") : "middle", fs:Math.min(u * 1.05, F.sx * .95 / Math.max(.6, txW(yf(V(i)), 1))), c:"#4c1d95", fix:true, o:b.w || live ? .0 : 1, z:3 }));
    if(n > 6.2 && z === 0 && !live) sp.push(txS("vL", Math.min(F.X(Math.floor(n + 1e-6)), F.R) + F.sx * .3, F.Y(V(Math.floor(n + 1e-6))) - u * .42, yf(V(Math.floor(n + 1e-6))), { a:"end", fs:u * 1.1, c:"#4c1d95", fix:true, cnt:true, z:3 }));
    /* 3 doublings: × 8 */
    if((id === "eight" || id === "part") && !live){
      const op = rv(k, id); if(op > .01) for(let i = 0; i < 3; i++){ const xa = F.X(i), xb = F.X(i + 1), f = seg(op, i * .28, i * .28 + .4), y = F.B - u * .9; if(f <= 0) continue; const top0 = Math.min(F.Y(V(i)), F.Y(V(i + 1))) - u * 1.7, ya = F.Y(V(i)) - u * 1.35, yb = F.Y(V(i + 1)) - u * 1.35; sp.push(rawS("ar" + i, `<path d="M${f1(xa + 2)} ${f1(ya)}Q${f1((xa + xb) / 2)} ${f1(Math.min(ya, yb) - u * 1.5)} ${f1(xb - 2)} ${f1(yb)}" fill="none" stroke="${COL.ans}" stroke-width="2.400" stroke-linecap="round"/><path d="M${f1(xb - 2)} ${f1(yb + 2)}l${f1(-u * .16)} ${f1(-u * .6)}l${f1(u * .52)} ${f1(u * .2)}z" fill="${COL.ans}"/>`, { z:3, o:f }), txS("art" + i, dn ? Math.max((xa + xb) / 2 + u * .7, xa + Math.min(txW(yf(V(i)), u * 1.05), F.sx * .95) / 2 + u * 1.55) : Math.min((xa + xb) / 2 - u * .7, xb - Math.min(txW(yf(V(i + 1)), u * 1.05), F.sx * .95) / 2 - u * 1.55), Math.max(u * 1.1, .25 * Math.max(ya, yb) + .75 * Math.min(ya, yb) - u * .55), `× ${dn ? "½" : "2"}`, { fs:u * 1.05, c:COL.ans, bg:"#dcfce7", own:true, fix:true, o:f, z:4 })); }
    }
    /* the window: one doubling, wherever it is */
    if(b.w && !live || live && D.cont){
      const s = live ? L.s : .12 + 2.55 * (lin ? ease(seg(e, .1, 1)) : 1), v1 = V(s), v2 = V(s + 1), X1 = F.X(s), X2 = F.X(s + 1), Y1 = F.Y(v1), Y2 = F.Y(v2), gc = "#7c3aed", op = live ? 1 : seg(e, 0, .1);
      const each = `${vs(q.T)} ${q.T === 1 ? D.one : q.u}`;
      sp.push(pgS("wF", [[X1, F.B], [X1, Math.min(Y1, Y2)], [X2, Math.min(Y1, Y2)], [X2, F.B]], { fill:"rgba(124,58,237,.10)", o:op, z:2 }), lnS("w1", [X1, F.B], [X1, Y1], gc, { sw:2.6, o:op, z:3 }), lnS("w2", [X2, F.B], [X2, Y2], gc, { sw:2.6, o:op, z:3 }), lnS("w3", dn ? [X1, Y2] : [X1, Y1], dn ? [X2, Y2] : [X2, Y1], gc, { sw:2, dash:"5 4", o:op, z:3 }));
      sp.push(dotS("wa", [X1, Y1], gc, u * .4, { o:op, z:4 }), dotS("wb", [X2, Y2], gc, u * .4, { o:op, z:4 }));
      if(!live) sp.push(txS("wT", (X1 + X2) / 2, F.B - u * .45, each, { cls:"ui", fs:Math.min(u * .92, F.sx * .92 / Math.max(1, txW(each, 1, "ui"))), c:"#5b21b6", bg:"#ede9fe", own:true, fix:true, o:op, z:4 }), txS("wM", (X1 + X2) / 2, Math.min(Y1, Y2) - u * (dn ? 1.95 : 1.85), dn ? "× ½" : "× 2", { bg:"#ede9fe", own:true, fs:u * 1.2, c:"#5b21b6", fix:true, o:op, z:4 }));
      const p1 = approx2(v1), p2 = dn ? sg(+p1.v / 2) : sg(p1.v * 2), big = v => v, both = !live || Math.abs(Y1 - Y2) > u * 1.5 || txW(p2, u * 1.02) < F.sx - u * .3; if(both) sp.push(txS("wv1", X1 + (dn ? u * .5 : -u * .5), Y1 - u * .5, big(p1.t), { a:dn ? "start" : "end", fs:u * 1.02, c:COL.ink, o:op, z:4, fix:true })); sp.push(txS("wv2", dn ? X2 + u * .5 : X2 - u * .4, Y2 - u * .55, big(p2), { a:dn ? "start" : "end", fs:u * 1.02, c:COL.ink, o:op, z:4, fix:true }));
      if(live) pillS(sp, "wd", (X1 + X2) / 2, F.B + u * 1.25, `${each}: ${dn ? "× ½" : "× 2"}`, gc);
    }
    if(live && !D.cont) pillS(sp, "wd", F.X(L.s), F.B + u * 1.25, `${vs(L.s)} ${L.s === 1 ? D.one : q.u}`, "#7c3aed");
    G.F = F;
  }
  /* a rounded value, and its number, so that twice what is written is what is written next to it */
  function approx2(v){ const d = v >= 100 ? 0 : v >= 10 ? 1 : 2, n = +v.toFixed(d); return { v:n, t:vs(n, d) }; }

  /* ---------------- tab 3: the pond ---------------- */
  function pondSt(k){ const N = S.q.N, id = idAt(k); if(k === 0 || id === "riddle") return { lo:N, hi:N, d:N, x0:N - 7.7, x1:N + .7, two:0 }; if(id === "half") return { lo:N - 1, hi:N, d:N - 1, x0:N - 7.7, x1:N + .7, two:0 }; if(id === "back") return { lo:N - 7, hi:N, d:N - 7, x0:N - 7.7, x1:N + .7, two:0 }; if(id === "two") return { lo:N - 12, hi:N, d:N, x0:N - 12.7, x1:N + 1.7, two:1, rv:rv(k, "two") }; return { lo:N - 12, hi:N, d:N, x0:N - 12.7, x1:N + .7, two:0 }; }
  const pondV = (N, d) => Math.pow(2, d - N);
  function scPond(sp, k){
    const q = S.q, N = q.N, u = G.u, live = k === S.step && liveOn(), e = G.e, id = idAt(k), b = pondSt(k), a = k > 0 && e < 1 ? pondSt(k - 1) : b, lin = k > 0 && ST[k].lin, t = lin ? e : ease(seg(e, .05, .95));
    let d = lerp(a.d, b.d, t), lo = lerp(a.lo, b.lo, t), hi = b.hi, x0 = lerp(a.x0, b.x0, ease(seg(e, 0, .12))), x1 = lerp(a.x1, b.x1, t), two = lerp(a.two, b.two, t), y1 = lerp(a.two ? 2.2 : 1.1, b.two ? 2.2 : 1.1, t); const rr = id === "two" ? b.rv : 0;
    if(!lin) x0 = lerp(a.x0, b.x0, t);
    if(id === "fwd" && !live){ const f = seg(e, .06, .96); d = N - 12 + 12 * f; lo = N - 12; hi = d; x0 = N - 12.7; }
    if(live){ d = needLive().d; lo = N - 12; hi = d; }
    const bx = boxAt(k), wide = bx.w > bx.h * 1.15, pw = wide ? bx.w * .42 : bx.w, ph = wide ? bx.h : bx.h * .42, s1 = Math.min(pw - u * 1.2, ph - u * 3.2), s2 = Math.min((pw - u * 1.6) / 2, s1), s = lerp(s1, s2, two), px = bx.x + (pw - s - two * (s + u * .7)) / 2, py = bx.y + u * 2.1 + (wide ? Math.max(0, (ph - u * 3.2 - s) * .4) : 0);
    /* the pond, and the part that is covered: each day back, half of it goes */
    const cover = (X, f) => { const i = f >= 1 ? 0 : -Math.log2(Math.max(f, 1e-9)), j = Math.floor(i + 1e-6), r = Math.pow(2, -(i - j)); let w = Math.pow(.5, Math.ceil(j / 2)), h = Math.pow(.5, Math.floor(j / 2)); if(j % 2) h *= r; else w *= r; const W = s * w, H = s * h; return `<rect x="${f1(X)}" y="${f1(py + s - H)}" width="${f1(W)}" height="${f1(H)}" fill="#4ade80"/><rect x="${f1(X)}" y="${f1(py + s - H)}" width="${f1(W)}" height="${f1(H)}" fill="url(#pads)"/>`; };
    const water = X => `<rect x="${f1(X)}" y="${f1(py)}" width="${f1(s)}" height="${f1(s)}" fill="#bae6fd" stroke="#0369a1" stroke-width="3"/><path d="M${f1(X + s * .5)} ${f1(py)}v${f1(s)}M${f1(X)} ${f1(py + s * .5)}h${f1(s)}" stroke="#fff" stroke-width="1.500" opacity=".8"/>`, pd = u * 1.5, pads = `<defs><pattern id="pads" width="${f1(pd)}" height="${f1(pd)}" patternUnits="userSpaceOnUse" x="${f1(px)}" y="${f1(py)}"><circle cx="${f1(pd * .5)}" cy="${f1(pd * .5)}" r="${f1(pd * .4)}" fill="#16a34a"/><path d="M${f1(pd * .5)} ${f1(pd * .5)}l${f1(pd * .45)} ${f1(-pd * .2)}v${f1(pd * .26)}z" fill="#4ade80"/></pattern></defs>`;
    sp.push(rawS("pond", pads + water(px) + cover(px, pondV(N, Math.min(d, N))) + (two > .01 ? `<g opacity="${two.toFixed(2)}">${water(px + s + u * .7)}${rr > 0 ? `<rect x="${f1(px + s + u * .7)}" y="${f1(py)}" width="${f1(s * rr)}" height="${f1(s)}" fill="#4ade80"/><rect x="${f1(px + s + u * .7)}" y="${f1(py)}" width="${f1(s * rr)}" height="${f1(s)}" fill="url(#pads)"/>` : ""}</g>` : ""), { z:1 }));
    const day = rr >= 1 ? N + 1 : Math.floor(d + 1e-6), hf = Math.min(u * 1.3, s2 / (txW("Day 30", 1, "ui") + txW("all of it", 1) + .5) * (two > .01 ? 2 : s / s2)); sp.push(txS("pdD", px, py - u * .7, `Day ${day}`, { a:"start", cls:"ui", fs:hf, c:COL.ink, fix:true, cnt:true, own:true }));
    const f = pondV(N, day), w = f > 1 ? "2 ponds" : day === N ? "all of it" : N - day <= 3 ? FRW[N - day] : pct(f); sp.push(txS("pdF", px + s + two * (s + u * .7), py - u * .7, w, { a:"end", fs:hf, c:COL.ans, fix:true, cnt:true, own:true }));
    const gb = wide ? { x:bx.x + pw + u * .4, y:bx.y, w:bx.w - pw - u * .4, h:bx.h } : { x:bx.x, y:bx.y + ph, w:bx.w, h:bx.h - ph }, yf = v => `${vs(v * 100)}%`, l = Math.max(txW("100%", u * .82), txW("200%", u * .82)) + u * .95, F = plotAt(k, { x0, x1, y0:0, y1 }, { box:gb, l, top:2.3, bot:live ? 4.7 : 3 });
    axB(sp, F, { yf, xt:"Day", yt:"Part covered", ytx:F.x - l + u * .4, xs:[1, 2, 5, 10], xty:live ? u * 1.75 : 0 });
    let h = ""; const wB = clamp(F.sx * .62, 2, 60), bar = (i, g) => { const v = pondV(N, i), H = (F.B - F.Y(v)) * g; return rcB(F.X(i) - wB / 2, F.B - H, wB, H, i === day ? "#16a34a" : "#86efac"); };
    for(let i = Math.ceil(lo - 1e-6); i <= Math.floor(hi + 1e-6); i++) h += bar(i, 1); const pl = Math.ceil(lo - 1e-6) - lo; if(pl > .02 && id !== "fwd") h += bar(Math.ceil(lo - 1e-6) - 1, ease(pl)); const pr = hi - Math.floor(hi + 1e-6); if(pr > .02) h += bar(Math.floor(hi + 1e-6) + 1, ease(pr)); if(rr > 0) h += bar(N + 1, rr);
    sp.push(rawS("pbar", h, { z:1 }));
    if((id === "rule" || live)) curveS(sp, "pcv", F, x => pondV(N, x), N - 12, live ? d : N, "#166534", { o:.9 });
    if(live) pillS(sp, "tm", F.X(d), F.B + u * 1.2, `day ${vs(d)}`, "#15803d");
    G.F = F;
  }

  /* ---------------- tab 4: y = aˣ on the axes ---------------- */
  const hiOf = a => a >= 3 ? 2 : a < 1 ? 0 : a < 2 ? 4 : 3;
  function expWin(k){
    const q = S.q, a = q.a, id = idAt(k), top = q.kind === "two" ? 10.4 : a < 1 ? (a < .4 ? 10.4 : 9.4) : Math.pow(a, hiOf(a)) * 1.18, base = { x0:-4.6, x1:4.6, y0:-.075 * top, y1:top };
    if(q.kind === "three") return atS(k, "run") ? { x0:-.6, x1:10.7, y0:0, y1:1024 * 1.13 } : { x0:-.6, x1:4.7, y0:0, y1:18.6 };
    if(id === "lft") return { x0:-4.6, x1:1.2, y0:-.09, y1:1.4 };
    if(q.kind === "one" && atS(k, "far")){ const n = a === 2 ? 20 : a === 3 ? 13 : 35; return { x0:-2, x1:n * 1.04, y0:0, y1:Math.pow(a, n) * 1.1 }; }
    if(id === "axis") return a < 1 ? { x0:-.7, x1:a < .4 ? 5.6 : 8.6, y0:-.07, y1:.6 } : { x0:a < 2 ? -12.6 : a > 2.5 ? -5.6 : -8.6, x1:.7, y0:-.07, y1:.6 };
    return base;
  }
  const geoY = (a, b, t) => { const y1 = Math.exp(lerp(Math.log(a.y1), Math.log(b.y1), t)); return { x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:y1 * lerp(a.y0 / a.y1, b.y0 / b.y1, t), y1 }; };
  function expF(k, live){
    const q = S.q, e = G.e, b = live && q.kind === "three" ? { x0:-.6, x1:10.7, y0:0, y1:Math.max(6, 1.13 * (needLive().fit ? Math.max(Math.pow(2, needLive().x), needLive().x * needLive().x, 2 * needLive().x) : 1024)) } : live ? { x0:-4.6, x1:4.6, y0:-.78, y1:10.4 } : expWin(k), a = k > 0 && e < 1 ? expWin(k - 1) : b, id = idAt(k); let t = k > 0 && ST[k].lin ? e : ease(seg(e, 0, .8)), W = geoY(a, b, t);
    if(id === "far" && e < 1){ const n = lerp(4, b.x1 / 1.04, ease(seg(e, .04, .98))), w1 = { x0:lerp(a.x0, b.x0, seg(e, 0, .25)), x1:n * 1.04, y0:0, y1:Math.pow(q.a, n) * 1.1 }, m = ease(seg(e, 0, .12)); W = m < 1 ? geoY(a, w1, m) : w1; }
    const tops = q.kind === "three" ? [18, 1100] : q.kind === "one" && IDX.far != null ? [9, Math.pow(q.a, a === 2 ? 20 : 13)] : [9, 10], l = q.kind === "three" ? leftM([18, 1157], v => vs(v), "t") : W.x0 > -4.7 && atS(k, "far") || idAt(k) === "far" ? leftM([1.15e6, 1.6e6, 9], v => vs(v), "f") * ease(k > 0 && id === "far" ? seg(e, 0, .2) : 1) : G.u * .8;
    return plotAt(k, W, { l:Math.max(l, G.u * .8), top:2.3, bot:live && q.kind === "three" ? 4.3 : 2.6 });
  }
  const ptE = (sp, key, F, x, y, lab, c, op, o) => { if(op <= .01 || x < F.x0 || x > F.x1 || y > F.y1 * 1.001) return; const u = G.u, p = [F.X(x), F.Y(y)]; sp.push(dotS(key, p, c, u * .4, { o:op, z:4 })); if(lab){ if(o && (o.right || o.ldown || o.below || o.rup)){ const R1 = o.right || o.rup; sp.push(txS(key + "t", o.below ? p[0] : p[0] + (R1 ? u * .55 : -u * .55), p[1] + u * (o.below ? 1.35 : o.rup ? -.35 : .85), lab, { a:o.below ? "middle" : R1 ? "start" : "end", fs:u * 1.02, c, o:op, z:4, fix:true })); return; } const L = o && o.left, w = txW(lab, u * 1.02) / 2 + u * .62; sp.push(txS(key + "t", o && o.up ? p[0] : p[0] + (L ? -w : w), o && o.up ? Math.min(p[1] - u * .75, o.over == null ? 1e9 : F.Y(o.over) - u * 2.05) : p[1] + u * .1, lab, { fs:u * 1.02, c, o:op, z:4, pri:o && o.up ? 5 : 4, alts:o && o.up ? [{ x:p[0], y:p[1] - u * 1.6 }] : [{ x:p[0] + (L ? w : -w), y:p[1] - u * .3 }, { x:p[0] + (L ? -w : w), y:p[1] - u * .7 }, { x:p[0], y:p[1] - u * .85 }, { x:p[0] + (L ? -w : w), y:p[1] + u * .9 }, { x:p[0] + (L ? w : -w), y:p[1] - u * 1.1 }] })); } };
  const pTx = (a, x) => { const v = Math.pow(a, x), i = a > 1 && x < 0 && isInt(a) ? Math.pow(a, -x) : a < 1 && x > 0 && isInt(r6(1 / a)) ? Math.round(Math.pow(1 / a, x)) : 0; return `(${vs(x)}, ${i ? (VF["1/" + i] || "1/" + i) : a === 1.5 && x < 0 ? `${vs(Math.pow(2, -x))}/${vs(Math.pow(3, -x))}` : vs(v, 4)})`; };
  function scExp(sp, k){
    const q = S.q, u = G.u, live = k === S.step && liveOn(), id = idAt(k), e = G.e, F = expF(k, live), L = live ? needLive() : null, op = i => i == null ? 0 : k > i ? 1 : k === i ? 1 : 0;
    const big = F.x1 > 5 && q.kind !== "three" && F.y1 > 40; axB(sp, F, { at0:true, vg:!big, y0off:true, xt:"x", yt:"y", ytx:F.x0 < 0 ? F.X(0) + u * .5 : null, yf:v => vs(v, 3), xs:[1, 2, 5, 10] });
    sp.filter(s => s.k === "xt" || s.k === "yt").forEach(s => { s.h = `~${s.h}~`; s.cls = "mt"; s.fs = u * 1.15; if(s.k === "xt"){ s.x = F.R + u * .35; s.y = (F.y0 < 0 ? F.Y(0) : F.B) + u * 1.35; } });
    if(q.kind === "three"){ scThree(sp, k, F, live, L); G.F = F; return; }
    const draw1 = (a, c, key, o) => curveS(sp, key, F, x => Math.pow(a, x), Math.max(F.x0, -14), Math.min(F.x1, Math.log(F.y1) / Math.log(a > 1 ? a : 1 / a) * (a > 1 ? 1 : 1e9)), c, o), lineAt = (a, x) => Math.pow(a, x), eqL = (a, c, key, op1, flip) => { const fr = Math.abs(a - 1.5) < 1e-6 && F.y1 > 3 ? .96 : .84, X0 = Math.log(F.y1 * fr) / Math.log(a), X = a > 1 ? Math.min(F.x1 - .1, X0) : Math.max(F.x0 + .1, X0), t = eqGT(MUL(1, a)), w = txW(t, u * 1.2) / 2 + u * .7, s = (a > 1 ? -1 : 1) * (flip ? -1 : 1); if(Math.abs(X - X0) > .01){ sp.push(txS(key, F.X(X), F.Y(Math.pow(a, X)) - u * .9, t, { a:a > 1 ? "end" : "start", fs:u * 1.2, c, o:op1, z:4, fix:true })); return; } if(flip && s > 0 && F.X(X) + 2 * w > F.R + u * 1.2){ const xe = F.R + u, xl = clamp(F.x0 + (xe - 2 * w - F.x) / F.sx, F.x0, F.x1); sp.push(txS(key, xe, F.Y(Math.pow(a, xl)) + u * 1.5, t, { a:"end", fs:u * 1.2, c, o:op1, z:4, fix:true })); return; } if(flip){ sp.push(txS(key, F.X(X) + s * w, F.Y(F.y1 * fr) + u * .5, t, { fs:u * 1.2, c, o:op1, z:4, fix:true })); return; } sp.push(txS(key, F.X(X) + s * w, F.Y(F.y1 * fr), t, { fs:u * 1.2, c, o:op1, z:4, pri:6, alts:[{ x:F.X(X) + s * w, y:F.Y(F.y1 * .95) }, { x:F.X(X) + s * w, y:F.Y(F.y1 * .7) }, { x:F.X(X) - s * w, y:F.Y(F.y1 * .6) }] })); };
    if(live){
      const a = L.a, two = q.kind === "two", ghost = two ? null : q.a; const c1 = two ? CT : CB; curveS(sp, "cv", F, x => Math.pow(a, x), Math.max(F.x0, a < 1 ? Math.log(F.y1) / Math.log(a) : F.x0), Math.min(F.x1, a > 1 ? Math.log(F.y1) / Math.log(a) : F.x1), c1, { sw:lw() * 1.1 });
      if(two){ const b = L.b; curveS(sp, "cw", F, x => Math.pow(b, x), Math.max(F.x0, b < 1 ? Math.log(F.y1) / Math.log(b) : F.x0), Math.min(F.x1, b > 1 ? Math.log(F.y1) / Math.log(b) : F.x1), CB, { sw:lw() * 1.1 }); sp.push(hdlS("hb", [F.X(1), F.Y(b)], CB)); }
      else if(Math.abs(a - ghost) > 1e-6) curveS(sp, "cg", F, x => Math.pow(ghost, x), Math.max(F.x0, ghost < 1 ? Math.log(F.y1) / Math.log(ghost) : F.x0), Math.min(F.x1, ghost > 1 ? Math.log(F.y1) / Math.log(ghost) : F.x1), COL.soft, { sw:2.4, dash:"7 6" });
      ptE(sp, "p0", F, 0, 1, "(0, 1)", COL.ink, 1, two && (a - 1) * (L.b - 1) < 0 ? { below:true } : (two ? Math.min(a, L.b) : a) >= 1 ? { right:true } : { ldown:true }); sp.push(hdlS("ha", [F.X(1), F.Y(a)], c1)); const hiB = two ? Math.max(a, L.b) : 0, lb = (key, v, c) => { const t = `(1, ${vs(v)})`, up = two && v === hiB && v > 1 && a !== L.b; sp.push(txS(key, F.X(1) + (up ? -u * 1.15 : u * 1.15), F.Y(v) + (up ? -u * .25 : v < 1 ? -u * .75 : u * .75), t, { a:up ? "end" : "start", fs:u * 1.05, c, z:4, fix:true })); }; const tight = two && Math.max(a, L.b) < 1 && Math.abs(F.Y(a) - F.Y(L.b)) < u * 1.5; if(!tight || a >= L.b) lb("la", a, c1); if(two && Math.abs(a - L.b) > 1e-9 && (!tight || L.b > a)) lb("lb", L.b, CB);
      G.F = F; return;
    }
    if(q.kind === "two"){
      const cl = (a, c, key, op1) => { if(op1 > 0) curveS(sp, key, F, x => Math.pow(a, x), Math.max(F.x0, -4.6), Math.min(F.x1, Math.log(F.y1) / Math.log(a), k === IDX[key === "c1" ? "one" : "meet"] ? lerp(-4.6, 4.6, ease(seg(e, .1, 1))) : 9), c, {}); };
      cl(q.a, CT, "c1", op(IDX.one)); cl(q.b, CB, "c2", op(IDX.meet)); if(atS(k, "one") && (e > .8 || k > IDX.one)) eqL(q.a, CT, "e1", 1, q.a < q.b); if(atS(k, "meet") && (e > .8 || k > IDX.meet)) eqL(q.b, CB, "e2", 1, q.b < q.a);
      const m = rv(k, "meet"); ptE(sp, "p0", F, 0, 1, "(0, 1)", COL.ink, m, { left:true });
      const at = (idv, x) => { const r = rv(k, idv); if(!isS(k, idv)) return; if(x < 0){ sp.push(lnS("vx", [F.X(x), F.Y(0)], [F.X(x), F.y], COL.soft, { sw:2, dash:"6 5", z:1 })); [[q.a, CT, "q1"], [q.b, CB, "q2"]].sort((m, n) => m[0] - n[0]).forEach(([a, c, key], i) => { ptE(sp, key, F, x, Math.pow(a, x), "", c, r); sp.push(txS(key + "t", F.X(x) - u * .6, F.Y(.78) + i * u * 1.75, pTx(a, x), { a:"end", fs:u * 1.1, c, o:r, fix:true, z:4 })); }); return; } sp.push(lnS("vx", [F.X(x), F.Y(0)], [F.X(x), F.y], COL.soft, { sw:2, dash:"6 5", z:1 })); ptE(sp, "q1", F, x, Math.pow(q.a, x), pTx(q.a, x), CT, r, { left:x < 0 && q.a > q.b }); ptE(sp, "q2", F, x, Math.pow(q.b, x), pTx(q.b, x), CB, r, { left:x > 0 ? q.b > q.a : q.b > q.a }); }; at("right", 2); at("lft", -2);
      G.F = F; return;
    }
    /* one base: points first, then the curve */
    const a = q.a, up = q.kind === "one", hi = up ? hiOf(a) : 3, P = [], add = (x, o1) => P.push([x, o1]);
    const iU = IDX.up, eU = k > iU ? 1 : k === iU ? e : 0; if(up) for(let x = 1; x <= hi; x++) add(x, x === 1 ? (k >= iU ? 1 : 0) : seg(eU, (x - 1.4) / hi, (x - .8) / hi)); else for(let x = 0; x <= hi; x++) add(x, x === 0 ? (k >= iU ? 1 : 0) : seg(eU, (x - .4) / (hi + .4), (x + .2) / (hi + .4)));
    if(up) add(0, rv(k, "zero")); add(-1, rv(k, "neg")); const iL = IDX.left, eL = k > iL ? 1 : k === iL ? e : 0; if(up) for(let x = 2; x <= 4; x++) add(-x, seg(eL, (x - 2) / 3, (x - 1.4) / 3)); else for(let x = 2; x <= (a < .4 ? 2 : 3); x++) add(-x, seg(eL, (x - 2) / 2, (x - 1.4) / 2)); if(!up) add(4, k >= iL ? 1 : 0);
    if(id === "axis") for(let x = 5; x <= 12; x++) add(up ? -x : x, seg(e, .5, .9));
    const far = up && atS(k, "far"), iJ = IDX.join, eJ = k > iJ ? 1 : k === iJ ? ease(seg(e, .1, 1)) : 0;
    if(eJ > 0){ const xa = Math.max(F.x0, a < 1 ? Math.log(F.y1) / Math.log(a) : -14), xb = Math.min(F.x1, a > 1 ? Math.log(F.y1) / Math.log(a) : 14); curveS(sp, "cv", F, x => Math.pow(a, x), xa, lerp(xa, xb, eJ), CB, {}); }
    if(id === "mirror"){ const r = rv(k, "mirror"), b = 1 / a; curveS(sp, "cm", F, x => Math.pow(b, x), F.x0, Math.min(F.x1, Math.log(F.y1) / Math.log(b)), CT, { o:1 }); eqL(b, CT, "em", 1); eqL(a, CB, "eq", 1, a < .4); if(r > 0) [1, 2, 3].forEach(x => { const y = Math.pow(b, x); if(y > F.y1) return; const xe = lerp(x, -x, seg(r, (x - 1) * .2, .6 + (x - 1) * .2)); sp.push(lnS("ml" + x, [F.X(x), F.Y(y)], [F.X(xe), F.Y(y)], COL.unk, { sw:2.2, dash:"5 4", z:3 }), dotS("md" + x, [F.X(xe), F.Y(y)], COL.unk, u * .36, { z:4 }), dotS("mc" + x, [F.X(x), F.Y(y)], CT, u * .36, { z:4 })); }); G.F = F; return; }
    if(eJ >= 1 && !far && id !== "axis") eqL(a, CB, "eq", 1);
    if(!far) P.forEach(([x, o1]) => { const y = Math.pow(a, x), far0 = up ? -x : x, sm = id === "axis" ? far0 > (a === 1.5 ? 6 : a < .4 ? 3 : 4) || a === 1.5 && x % 2 : far0 > (atS(k, "join") ? 1 : 2); ptE(sp, "p" + x, F, x, y, sm ? "" : pTx(a, x), x === 0 ? COL.ink : CB, o1, { left:up, up:id !== "axis" && (far0 === 2 || far0 === 1), over:far0 === 1 && id !== "axis" && P.some(p => p[0] === 2 * x && p[1] > .02) && !atS(k, "join") ? Math.pow(a, 2 * x) : null, right:up && x === 0 && id !== "axis", ldown:!up && (x === 0 && id !== "axis" || x < 0) }); });
    else { const n0 = a === 2 ? [10, 20] : a === 3 ? [7, 13] : [16, 35]; n0.forEach((x, i) => ptE(sp, "f" + x, F, x, Math.pow(a, x), isInt(Math.pow(a, x)) ? pTx(a, x) : `(${x}, about ${vs(Math.pow(a, x), 0)})`, CB, id === "far" ? (i ? seg(e, .93, 1) : seg(e, .2, .3)) : 1, { left:true, up:!i })); }
    /* what each step across does */
    if(id === "up" || id === "left") for(let j = 0; j < 3; j++){ const x = id === "up" ? (up ? j + 1 : j) : -1 - j, x2 = id === "up" ? x + 1 : x - 1, y = Math.pow(a, x), y2 = Math.pow(a, x2), on = P.some(p => p[0] === x2 && p[1] >= .98); if(!on || y2 > F.y1 || y > F.y1) continue; const c = "#7c3aed", t = `${id === "up" ? "×" : "÷"} ${gT(a)}`, hi2 = Math.max(y, y2); if(Math.abs(F.Y(y) - F.Y(y2)) < u * 1.6) continue; sp.push(lnS("sx" + j, [F.X(x), F.Y(y)], [F.X(x2), F.Y(y)], c, { sw:2, o:.8, z:2, dash:"5 4" }), linS("sy" + j, [F.X(x2), F.Y(y)], [F.X(x2), F.Y(y2)], c, { sw:2.4, z:2 }), txS("st" + j, F.X(x2) + u * .5 + txW(t, u) / 2, (F.Y(y) + F.Y(y2)) / 2 + u * .3, t, { fs:u, c:"#5b21b6", z:3, alts:[{ x:F.X(x2) - u * .5 - txW(t, u) / 2, y:(F.Y(y) + F.Y(y2)) / 2 + u * .3 }, { x:(F.X(x) + F.X(x2)) / 2, y:F.Y(hi2) - u * .4 }] })); }
    G.F = F;
  }
  /* a point that is still to be worked out */
  function scThree(sp, k, F, live, L){
    const u = G.u, id = idAt(k), e = G.e, f = [x => 2 * x, x => x * x, x => Math.pow(2, x)], C = [CA, CT, CB], nm = ["~y~ = 2~x~", "~y~ = ~x~^{2}", "~y~ = 2^{x}"], ids = ["lin", "sq", "ex"], n = live ? 10.7 : atS(k, "run") ? (id === "run" ? lerp(4.7, 10.7, ease(seg(e, 0, 1))) : 10.7) : 4.7, X = live ? L.x : atS(k, "run") ? 10 : 4;
    f.forEach((g, i) => { const on = k > IDX[ids[i]] ? 1 : k === IDX[ids[i]] ? ease(seg(e, .05, .8)) : 0; if(on <= 0) return; let xb = lerp(0, n, on); for(let j = 0; j < 40 && g(xb) > F.y1; j++) xb -= .15; curveS(sp, "g" + i, F, g, 0, xb, C[i], { sw:lw() * (i === 2 ? 1.15 : 1) });
      if(!live) for(let x = 0; x <= Math.min(F.x1, atS(k, "run") ? Math.floor(n) : X); x++) if(g(x) <= F.y1) sp.push(dotS("d" + i + "_" + x, [F.X(x), F.Y(g(x))], C[i], u * (F.x1 > 6 ? .26 : .34), { o:seg(on, .5, 1), z:3 })); });
    if(live){ sp.push(lnS("vx", [F.X(X), F.B], [F.X(X), F.y], COL.soft, { sw:2, dash:"6 5", z:1 })); f.forEach((g, i) => { if(g(X) <= F.y1 * 1.001) sp.push(dotS("m" + i, [F.X(X), F.Y(g(X))], C[i], u * .42, { z:4 })); }); pillS(sp, "tm", F.X(X), F.B + u * 1.2, `x = ${vs(X)}`, "#4338ca"); return; }
    const lab = (i, x, y, o) => { if(!atS(k, ids[i])) return; const w = txW(nm[i], u * 1.15); sp.push(txS("n" + i, F.X(x), F.Y(y), nm[i], Object.assign({ fs:u * 1.15, c:C[i], z:4, pri:5, a:"start", o:k === IDX[ids[i]] ? seg(e, .7, 1) : 1 }, o))); };
    if(!atS(k, "run")){ lab(0, 3.72, 4.4, { fix:true }); lab(1, 2.72, 10.2, { a:"end", fix:true }); lab(2, 3.92, 12.7, { fix:true }); if(id === "ex" || id === "pred") { const o4 = k > IDX.ex ? 1 : seg(e, .8, 1); ptE(sp, "p24", F, 2, 4, "", COL.ink, o4); sp.push(txS("p24t", F.X(2) + u * .5, F.Y(4) + u * 1.25, "(2, 4)", { a:"start", fs:u * 1.05, c:COL.ink, o:o4, fix:true, z:4 })); } if(isS(k, "sq") || isS(k, "lin")){ const g = f[ids.indexOf(id)], c = C[ids.indexOf(id)]; for(let x = 0; x < 4; x++){ const y = g(x), y2 = g(x + 1); sp.push(lnS("tx" + x, [F.X(x), F.Y(y)], [F.X(x + 1), F.Y(y)], c, { sw:1.8, o:.7, z:1, dash:"4 4" }), lnS("ty" + x, [F.X(x + 1), F.Y(y)], [F.X(x + 1), F.Y(y2)], c, { sw:2.4, z:1 })); if(F.Y(y) - F.Y(y2) > u * .8) sp.push(txS("tt" + x, F.X(x + 1) + u * .4, (F.Y(y) + F.Y(y2)) / 2 + u * .3, `+ ${vs(y2 - y)}`, { a:"start", fs:u * .98, c, z:3, bg:"#fff", own:true, fix:true })); } } }
    else { const T = [[20, "20"], [100, "100"], [1024, "1024"]]; const o1 = id === "run" ? seg(e, .92, 1) : 1; sp.push(txS("nh", F.X(.5), F.Y(1000), "When ~x~ = 10", { a:"start", cls:"ui", fs:u * .98, c:COL.ink, o:o1, fix:true, z:4 })); T.forEach(([y, t], i) => { sp.push(txS("n" + i, F.X(.5), F.Y(1000) + u * 1.75 * (3 - i), nm[i], { a:"start", fs:u * 1.15, c:C[i], o:o1, fix:true, z:4 }), txS("nv" + i, F.X(.5) + u * 8, F.Y(1000) + u * 1.75 * (3 - i), t, { a:"end", fs:u * 1.15, c:C[i], o:o1, fix:true, z:4 })); }); }
  }

  /* ---------------- which picture ---------------- */
  function sceneRaw(k){
    const sp = [], q = S.q; G.hits = [];
    if(q.tab === 1 && !G.card && (k === IDX.vote || k === IDX.vote2)) scVote(sp, k);
    else if(isPair(q)) scPair(sp, k);
    else if(q.tab === 2) scList(sp, k);
    else if(q.kind === "pond") scPond(sp, k);
    else if(q.tab === 3) scTime(sp, k);
    else scExp(sp, k);
    return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const COMES = {
    add:["Counting Strategies", TL("stage-4/algebra/counting-strategies-linear"), "a start and a step"], tbl:["Times Table Chart", TL("stage-3/number/timestable-chart"), "Double it"], halve:["Halve and Halve Again", TL("stage-3/number/halve-and-halve-again"), ""],
    pow:["Powers Ladder", TL("stage-5/number/powers-ladder"), ""], idx:["Index Laws", TL("stage-5/number/index-laws"), ""], si:["Simple Interest", TL("stage-5/number/simple-interest"), ""], ci:["Compound Interest and Depreciation", TL("stage-5/number/compound-interest"), ""], start:["Start and Step", TL("stage-5/algebra/start-and-step"), ""]
  };
  const fitB = on => chip("fit", on ? 0 : 1, on ? "Keep one scale" : "Fit the scale");
  const MULS = [1.02, 1.05, 1.1, 1.2, 1.5, 2, 3], MSTEP = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100], PCS = [1, 2, 3, 5, 8, 10, 15, 20, 25, 30];
  const nearI = (a, v) => a.reduce((b, x, i) => Math.abs(x - v) < Math.abs(a[b] - v) ? i : b, 0), nudge = (a, v, d) => a[clamp(nearI(a, v) + d, 0, a.length - 1)];

  /* ---------------- the vote: hands up ---------------- */
  function voteCard(n){
    const o = S.R.o, H = S.votes["h" + n] || { A:0, B:0 }, W = S.votes.h1, row = c => `<div class="hands ${c === "A" ? "hA" : "hB"}"><b>${c}</b><button type="button" data-act="hand" data-v="${c}-1" aria-label="${c}: one less"${H[c] ? "" : " disabled"}>−</button><span aria-live="polite">${H[c]}</span><button type="button" data-act="hand" data-v="${c}+1" aria-label="${c}: one more"${H[c] > 39 ? " disabled" : ""}>+</button><button type="button" data-act="hand" data-v="${c}+5" aria-label="${c}: five more"${H[c] > 39 ? " disabled" : ""}>+5</button></div>`;
    return `<div class="vHead">${n === 1 ? o.ask : "Who would choose A now? Who would choose B?"}</div>${row("A")}${row("B")}${vsay(n === 1 ? o.open : W && W.A + W.B ? `First vote: A ${W.A}, B ${W.B}` : o.open, "ask")}`;
  }
  function handsSay(){ const a = S.votes.h1, b = S.votes.h2, z = v => v && v.A + v.B; return !z(a) && !z(b) ? "" : `<br><small>${z(a) ? `First vote: A ${a.A}, B ${a.B}` : ""}${z(b) ? `${z(a) ? "<br>" : ""}Second vote: A ${b.A}, B ${b.B}` : ""}</small>`; }

  /* ---------------- what is on the live step ---------------- */
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    return S.live = q.tab === 1 ? { x:Math.min(R.cr + 1, liveMax()), m:q.A.m, a:q.B.a, fit:true } : q.tab === 2 ? newMyst(null, { n:0, ok:0 }) : q.kind === "pond" ? { d:q.N - 5 }
      : q.tab === 3 ? (DBLc().cont ? { s:1.25, X:5 } : { s:7, X:30 }) : q.kind === "three" ? { x:4, fit:true } : q.tab === 4 ? (q.kind === "two" ? { a:q.a, b:q.b } : { a:q.a }) : { x:q.kind === "save" ? 20 : 10, c:q.c, p:q.p, m:(q.kind === "save" ? 1 : -1) * q.c * q.p / 100, a:R.B.a, fit:false };
  }
  /* a mystery list: the easy ones have a clear answer to the eye, the others need the numbers */
  function newMyst(was, sc){
    for(let i = 0; i < 60; i++){
      const t = pick(["add", "add", "mul", "mul", "oth"]); let ys;
      if(t === "add"){ const d = pick([2, 3, 4, 5, 6, 8, 10, 12, -2, -3, -5, -10]); ys = listOf(ADD(d < 0 ? -5 * d + rnd(1, 9) : rnd(1, 40), d), 5); }
      else if(t === "mul"){ const a = pick([2, 2, 3, .5, .5, 1.5, 1.1, 1.2]); ys = listOf(MUL(a === .5 ? pick([48, 64, 80, 96]) : a === 1.5 ? pick([16, 32]) : a === 1.1 ? 100 : a === 1.2 ? 625 : a === 3 ? pick([1, 2, 4]) : pick([1, 3, 5, 6, 7]), a), 5); }
      else { const d = pick([1, 2, 2, 3]), b = rnd(1, 4), c = rnd(1, 6), dn = Math.random() < .25; ys = Array.from({ length:5 }, (_, n) => c + n * b + n * (n - 1) / 2 * d); if(dn) ys = ys.reverse(); }
      ys = ys.map(r6); if(typeOf(ys) !== t || was && was.t === t && Math.random() < .6 || ys.some(y => y <= 0)) continue; return { ys, t, got:"", st:false, mu:false, n:sc.n, ok:sc.ok };
    }
    return { ys:[3, 6, 12, 24, 48], t:"mul", got:"", st:false, mu:false, n:sc.n, ok:sc.ok };
  }

  /* ---------------- the cards ---------------- */
  const noU = s => s.replace(/ (people|followers)$/, "");
  function offerCard(){
    const L = needLive(), q = S.q, o = S.R.o, A = ADD(q.A.c, L.m), B = MUL(q.B.c, L.a), n = crossN(A, B, 4000), w = o.x.one, F = v => noU(YG(o.y, v)), hiM = L.m >= q.A.m * 100 - 1e-9, big = v => v > 1e9 ? "a lot" : F(v);
    return `${tiles([tile(`A at ${w} ${vs(L.x)}`, F(valG(A, L.x)), "cA"), tile(`B at ${w} ${vs(L.x)}`, big(valG(B, L.x)), "cB")])}${stepr("m", `${BA("A")} adds`, F(L.m), L.m <= q.A.m * .1 + 1e-9, hiM)}${stepr("a", `${BB("B")}&nbsp;multiplies by`, vs(L.a), L.a <= MULS[0], L.a >= 3)}${vsay(n == null ? `B takes thousands of ${o.x.u} to catch up. But it gets there.` : n === 1 ? `B is ahead from ${w} 1.` : `B goes past A in ${w} ${vs(n)}${n > liveMax() ? ", off the end of this graph" : ""}.`, n != null && n <= liveMax() ? "good" : "ask")}<div class="ovBtns">${fitB(L.fit)}${gBtn}</div>${met(COMES.add, COMES.tbl)}`;
  }
  function mystCard(){
    const L = needLive(), W = { add:"Adding", mul:"Multiplying", oth:"Something else" }, d = steps(L.ys), m = mults(L.ys), say = { add:`Every step is ${(d[0] < 0 ? `${MINUS} ` : "+ ") + vs(Math.abs(d[0]))}.`, mul:`Every multiplier is ${muB(m[0]).replace("× ", "")}.`, oth:"The steps change, and so do the multipliers." }[L.t];
    return `<div class="vHead">How does it change?</div><div class="askL mystL">${["add", "mul", "oth"].map(t => chip("guess", t, `<span>${W[t]}</span>`, L.got ? (t === L.t ? " ok" : t === L.got ? " no" : "") : "", !!L.got)).join("")}</div>${L.got ? vsay(`${L.got === L.t ? "Yes. " : "Not this time. "}${say}`, L.got === L.t ? "good" : "") : ""}<div class="ovBtns">${L.got ? chip("myst", 1, "Another one", " go") : `${chip("sst", L.st ? 0 : 1, L.st ? "Hide the steps" : "Show the steps")}${chip("smu", L.mu ? 0 : 1, L.mu ? "Hide the multipliers" : "Show the multipliers")}`}</div>${L.n ? `<div class="met">${L.ok} right out of ${L.n}</div>` : ""}`;
  }
  const FOLDS = [[7, "about as thick as a finger"], [10, "about the width of your hand"], [13, "about as high as a table"], [14, "about as tall as a person"], [20, "taller than a 25-storey building"], [23, "taller than any building"], [27, "higher than Mount Everest"], [30, "past the edge of space, about 100 km up"]];
  function timeCard(){
    const L = needLive(), q = S.q, D = S.R.D, r = S.R.r, s = D.y, dn = q.kind === "half", f = L.s;
    if(!D.cont){ const w = FOLDS.filter(x => x[0] <= f).pop(); return `${tiles([tile(`${vs(f)} fold${f === 1 ? "" : "s"}`, mmW(valG(r, f)), "cB"), tile("sheets thick", `2<sup>${f}</sup>`)])}${vsay(f > 12 ? `${w ? cap(w[1]) + ". " : ""}The world record is 12 folds.` : `${w ? cap(w[1]) + ". " : ""}${f === 12 ? "This is the world record." : `One more fold doubles it.`}`)}<div class="ovBtns">${gBtn}</div>${met(COMES.pow, COMES.tbl)}`; }
    const v1 = valG(r, f), p = approx2(v1), T = v => { const t = r6(v * q.T); return q.T >= 20 || q.T <= 0 ? `${vs(t, 0)} ${q.u}` : `${vs(t, 1)} ${q.u}`; }, u1 = s.s === "mg" ? " mg" : "";
    return `${tiles([tile(`at ${T(f)}`, p.t + u1), tile(`at ${T(f + 1)}`, (dn ? sg(p.v / 2) : sg(p.v * 2)) + u1, "cB")])}${vsay(`${cap(tW(q, D))} later: ${PU(dn ? "half" : "twice")} as ${s.s === "mg" ? "much" : "many"}, wherever you start.`, "good")}${stepr("X", `${dn ? "halvings" : "doublings"} on the graph`, vs(L.X), L.X <= 3, L.X >= (dn ? 8 : 12))}<div class="ovBtns">${chip("jump", 0, "To the start")}${gBtn}</div>${met(dn ? COMES.halve : COMES.tbl, COMES.pow)}`;
  }
  function pondCard(){
    const L = needLive(), N = S.q.N, f = pondV(N, L.d), g = N - L.d; return `${tiles([tile(`day ${vs(L.d)}`, g <= 3 ? FRW[g] : pct(f), "cG"), tile("days to go", vs(g))])}${vsay(g === 0 ? "The whole pond is covered." : g >= 7 ? `Less than 1% is covered. Would you have noticed it?` : g >= 5 ? `About ${pct(f)} is covered. It looks harmless, and there are ${g} days left.` : `${g === 1 ? "Half of it is still clear, and there is 1 day left." : `${vs(100 - f * 100, 0)}% of it is still clear, and there are only ${g} days left.`}`, g ? "ask" : "")}<div class="ovBtns">${gBtn}</div>${met(COMES.halve)}`;
  }
  function expCard(){
    const L = needLive(), a = L.a, eq = eqGH(MUL(1, a), { col:true }), one = Math.abs(a - 1) < 1e-9, inv = r6(1 / a);
    return `<div class="bigN sm">${one ? EQ(`${y_} = ${PU("1")}<sup>${x_}</sup>`) : eq}</div>${tiles([tile("1 across", `× ${gT(a)}`, "cB"), tile(`${x_} = 0`, "1")])}${vsay(one ? "1 to any power is 1: a level line." : a > 1 ? `More than 1, so it goes up: ${a === 2 ? "it doubles" : `${vs(pctOf(a), 1)}% more`} for every 1 across.` : `Between 0 and 1, so it goes down: ${a === .5 ? "it halves" : `${vs(pctOf(a), 1)}% less`} for every 1 across.`)}<div class="ovBtns">${[2, 3, 1.5, .5].map(v => chip("base", v, gT(v), Math.abs(a - v) < 1e-9 ? " on" : "")).join("")}${chip("flip", 1, "Turn it over", "", one)}${gBtn}</div>${met(COMES.pow, COMES.idx)}`;
  }
  function twoCard(){
    const L = needLive(), rf = Math.abs(L.a * L.b - 1) < .012, sm = Math.abs(L.a - L.b) < 1e-9; return `<div class="lines"><div class="cT">${eqGH(MUL(1, L.a))}</div><div class="cB">${eqGH(MUL(1, L.b))}</div></div>${vsay(sm ? "The same curve." : rf ? `Reflections of each other in the y-axis ✓ ${gT(L.a)} × ${gT(L.b)} = 1.` : `They only meet at (0, 1). The one with the bigger base is higher on the right and lower on the left.`, rf ? "good" : "")}<div class="ovBtns">${chip("refl", 1, "Make them reflections")}${gBtn}</div>${met(COMES.pow)}`;
  }
  function threeCard(){
    const x = needLive().x, V = [2 * x, x * x, Math.pow(2, x)], mx = Math.max(...V), n = V.filter(v => Math.abs(v - mx) < 1e-9).length, W = [EQ(`2${x_}`), EQ(`${x_}<sup>2</sup>`), EQ(`2<sup>${x_}</sup>`)], C = ["cStep", "cT", "cTimes"];
    return `<div class="vHead">When ${x_} = ${vs(x)}</div><table class="grid2">${V.map((v, i) => `<tr class="${Math.abs(v - mx) < 1e-9 ? "top" : ""}"><td class="${C[i]}">${W[i]}</td><td>${isInt(v * 100) ? vs(v) : "≈ " + vs(v)}</td></tr>`).join("")}</table>${vsay(n === 3 ? "All three are the same here." : n === 2 ? `Two of them are the same here.` : `${W[V.indexOf(mx)]} is the biggest.`, n > 1 ? "good" : "")}<div class="ovBtns">${fitB(needLive().fit)}${gBtn}</div>${met(COMES.start, COMES.idx)}`;
  }
  function moneyCard(){
    const L = needLive(), q = S.q, up = q.kind === "save", A = ADD(L.c, L.m), B = MUL(L.c, L.a), a = PV(A, L.x), b = PV(B, L.x), d = Math.round((b - a) * 100) / 100, z = Math.abs(L.c / L.m);
    return `${tiles([tile(`A at year ${vs(L.x)}`, money(a), "cA"), tile(`B at year ${vs(L.x)}`, money(b), "cB")])}${stepr("p", `${up ? "interest" : "loss"} each year`, `${vs(L.p)}%`, L.p <= (up ? 1 : 5), L.p >= 30)}${vsay(up ? (L.x === 0 || d < .005 ? "The same so far." : `B is ${money(d)} ahead: interest on interest.`) : a <= 0 ? `A has been at $0 since year ${vs(z, 1)}. B never gets there.` : d < .005 ? "The same so far." : `B says it is worth ${money(d)} more than A does.`, d < .005 ? "ask" : "")}<div class="ovBtns">${fitB(L.fit)}${gBtn}</div>${met(...(up ? [COMES.si, COMES.ci] : [COMES.ci]))}`;
  }

  /* ---------------- on the grapher ---------------- */
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(), n4 = v => +(+v).toPrecision(6), E = (r, i, o) => ["e", r.t === "add" ? `y = ${n4(r.c)} ${r.m < 0 ? "-" : "+"} ${n4(Math.abs(r.m))}x` : `y = ${r.c === 1 ? "" : n4(r.c) + " * "}${n4(r.a)}^x`, i, 0, o || {}], tb = m => ({ tb:{ f:"0", s:"1", n:6, m } }); let rows = [], w;
    const q1 = (X, Y) => ({ x:X * .46, y:Y * .46, a:X * .62, b:Y * .62, q:0 });
    if(q.tab === 1){ const A = ADD(q.A.c, L.m), B = MUL(q.B.c, L.a); rows = [E(A, 1, tb("+")), E(B, 2, tb("×"))]; w = q1(L.x + 1, Math.max(valG(A, L.x), valG(B, L.x)) * 1.1); }
    else if(q.tab === 5){ const A = ADD(L.c, L.m), B = MUL(L.c, L.a); rows = [E(A, 1, tb("+")), E(B, 2, tb("×"))]; w = q1(L.x + 1, Math.max(L.c, PV(A, L.x), valG(B, L.x)) * 1.1); }
    else if(q.kind === "pond"){ rows = [["e", `y = 0.5^(${q.N} - x)`, 2, 0, {}]]; w = q1(q.N + 1, 1.1); }
    else if(q.tab === 3){ rows = [E(S.R.r, 2, tb("×"))]; w = q1((DBLc().cont ? L.X : L.s) + 1, valG(S.R.r, q.kind === "half" ? 0 : DBLc().cont ? L.X : L.s) * 1.1); }
    else if(q.kind === "three"){ rows = [["e", "y = 2x", 1, 0, tb("+")], ["e", "y = x^2", 3, 0, tb("+")], ["e", "y = 2^x", 2, 0, tb("×")]]; w = q1(6, 36); }
    else { rows = [E(MUL(1, L.a), q.kind === "two" ? 3 : 2, tb("×"))]; if(q.kind === "two") rows.push(E(MUL(1, L.b), 2, tb("×"))); w = { x:0, y:4, a:6, b:6 }; }
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- hands on the board, and the buttons ---------------- */
  const onStrip = p => { const F = G.F; return F && p[0] > F.x - G.u && p[0] < F.R + G.u * 1.5 && p[1] > F.y - G.u && p[1] < F.B + G.u * 3.6; };
  const markX = () => S.q.tab === 3 && S.q.kind !== "pond" ? "s" : S.q.kind === "pond" ? "d" : "x";
  function handDown(p){
    if(!liveOn() || S.q.tab === 2) return false;
    if(S.q.tab === 4 && S.q.kind !== "three"){ const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true; }
    if(!onStrip(p)) return false; const L = needLive(), F = G.F, key = markX(), cont = S.q.tab === 3 && S.q.kind !== "pond" && DBLc().cont, mid = F.X(L[key] + (cont ? .5 : 0)), near = Math.abs(p[0] - mid) < Math.max(46, cont ? F.sx * .6 : 0);
    S.drag = { k:key, d:near ? p[0] - mid : 0, off:cont ? .5 : 0, st:cont ? .25 : S.q.kind === "three" ? .5 : 1 }; if(!near) handMove(p); return true;
  }
  function handMove(p){
    const D = S.drag, L = needLive(), F = G.F; if(!D || !F) return;
    if(D.k === "ha" || D.k === "hb"){ const v = F.iy(p[1]), k = D.k === "ha" ? "a" : "b"; let a = clamp(v, .2, 5); a = a < 1 ? Math.round(a * 20) / 20 : Math.round(a * 10) / 10; L[k] = r6(a); return; }
    const x = F.ix(p[0] - D.d) - D.off, q = S.q; L[D.k] = r6(clamp(Math.round(x / D.st) * D.st, q.kind === "pond" ? q.N - 12 : 0, q.kind === "pond" ? q.N : D.k === "s" ? (DBLc().cont ? L.X - 1 + (q.kind === "half" ? .5 : 0) : 30) : q.kind === "three" ? 10 : liveMax()));
  }
  function handUp(){}
  function handOver(p){ if(!liveOn() || S.q.tab === 2) return ""; if(S.q.tab === 4 && S.q.kind !== "three") return hitHandle(p) ? "grab" : ""; return onStrip(p) ? "grab" : ""; }
  function onAct(act, v){
    if(act === "hand"){ const st = ST[S.step]; if(!st || !/^vote/.test(st.id)) return; const n = st.id === "vote2" ? "h2" : "h1", H = Object.assign({ A:0, B:0 }, S.votes[n]), c = v[0]; H[c] = clamp(H[c] + +v.slice(1), 0, 40); S.votes[n] = H; REST.clear(); draw(); return; }
    if(!liveOn()) return; const L = needLive(), q = S.q, d = +v;
    if(act === "m"){ const k = nudge(MSTEP, L.m / q.A.m, d); goLive({ m:r6(k * q.A.m) }, 420); return; }
    else if(act === "a"){ L.a = nudge(MULS, L.a, d); }
    else if(act === "p"){ L.p = nudge(PCS, L.p, d); const g = q.kind === "save" ? 1 : -1; goLive({ m:r6(g * L.c * L.p / 100), a:r6(1 + g * L.p / 100) }, 420); return; }
    else if(act === "fit") L.fit = !!d;
    else if(act === "guess"){ if(L.got) return; L.got = v; L.n++; if(v === L.t) L.ok++; }
    else if(act === "myst"){ S.live = newMyst(L, L); }
    else if(act === "sst") L.st = !!d; else if(act === "smu") L.mu = !!d;
    else if(act === "X"){ L.X = clamp(L.X + d, 3, q.kind === "half" ? 8 : 12); L.s = Math.min(L.s, L.X - 1); }
    else if(act === "jump"){ goLive({ s:0 }, 600); return; }
    else if(act === "base"){ goLive({ a:d }, 600); return; }
    else if(act === "flip"){ goLive({ a:r6(1 / L.a) }, 900); return; }
    else if(act === "refl"){ goLive({ b:r6(1 / L.a) }, 900); return; }
    else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d || S.q.tab === 2) return false; const L = needLive(), q = S.q;
    if(q.tab === 4 && q.kind !== "three"){ L.a = r6(clamp(L.a + d * (L.a + d * .01 < 1 ? .05 : .1), .2, 5)); draw(); return true; }
    const k = markX(), st = q.kind === "three" ? .5 : k === "s" && DBLc().cont ? .25 : 1; L[k] = r6(clamp(L[k] + d * st, q.kind === "pond" ? q.N - 12 : 0, q.kind === "pond" ? q.N : k === "s" ? (DBLc().cont ? L.X - 1 : 30) : q.kind === "three" ? 10 : liveMax())); draw(); return true;
  }

  /* ---------------- the question card ---------------- */
  const offH = (a, b) => `<div class="offers"><div class="oA"><b>A</b>${a.map(t => `<span>${t}</span>`).join("")}</div><div class="oB"><b>B</b>${b.map(t => `<span>${t}</span>`).join("")}</div></div>`;
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 1){ const o = R.o; return { t:o.t, s:o.sub, slot:offH(o.a(q.A), o.b(q.B)), note:`${o.open} ${o.ask}` }; }
    if(q.tab === 2){ const L = R.L, say = L ? (q.alt ? L.alt.say : L.say) : ""; return { t:L ? L.ti : "A list of numbers", s:L ? L.sub : "Numbers only", slot:`${say ? `<span class="qSay">${say}</span>` : ""}<span class="qList">${q.ys.slice(0, L && L.$ ? 4 : 5).map(y => `<b>${LV2(L, y)}</b>`).join("")}<b class="dots">…</b></span>`, note:"How does it change from one number to the next?" }; }
    if(q.kind === "pond") return { t:"The pond", s:"Science", slot:`A weed on a pond doubles in size every day. On day ${q.N} it covers the whole pond.`, note:"On which day did it cover half of the pond?" };
    if(q.tab === 3) return { t:R.D.t, s:R.D.sub, slot:R.D.say(q.c), note:q.kind === "half" ? "When will it all be gone?" : `What happens if it keeps doubling?` };
    if(q.kind === "three") return { t:"Three in a row", s:"Linear, quadratic, exponential", slot:`${EQ(`${y_} = 2${x_}`)}<br>${EQ(`${y_} = ${x_}<sup>2</sup>`)}<br>${EQ(`${y_} = 2<sup>${x_}</sup>`)}`, note:"The same numbers in different places. Which one grows the fastest?" };
    if(q.kind === "two") return { t:"Two bases", s:"Which is steeper?", slot:`${eqGH(MUL(1, q.a))} and ${eqGH(MUL(1, q.b))}`, note:"Do the two curves ever meet?" };
    if(q.tab === 4) return { t:"Up in the index", s:q.a < 1 ? "A base less than 1" : "The graph of a power", slot:`What does the graph of ${eqGH(MUL(1, q.a))} look like?`, note:q.a < 1 ? "What happens each time you multiply by a number less than 1?" : `${x_} is the index. What happens each time it goes up by 1?` };
    const p = q.p, c = money(q.c); if(q.kind === "save") return { t:R.M.t, s:R.M.sub, slot:`You put ${c} in the bank at ${p}% a year.${offH([`You get ${p}% of the first ${c} every year.`], [`You get ${p}% of what is in the account every year.`])}`, note:"Which account would you choose? How much difference could it make?" };
    return { t:R.M.t, s:R.M.sub, slot:`A car costs ${c}. It loses ${p}% of its value every year.${offH([`Take off ${p}% of the first price every year.`], [`Take off ${p}% of what it is worth now every year.`])}`, note:"Two ways to work out what it is worth. Do they agree?" };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ADD(){ return ADD; },
      get BA(){ return BA; },
      get BAR(){ return BAR; },
      get BASES(){ return BASES; },
      get BB(){ return BB; },
      get BL(){ return BL; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COMES(){ return COMES; },
      get CS(){ return CS; },
      get CT(){ return CT; },
      get DBL(){ return DBL; },
      get DBLc(){ return DBLc; },
      get DEFQ(){ return DEFQ; },
      get EQ(){ return EQ; },
      get FOLD(){ return FOLD; },
      get FOLDS(){ return FOLDS; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRA(){ return FRA; },
      get FRW(){ return FRW; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KN(){ return KN; },
      get KW(){ return KW; },
      get LISTS(){ return LISTS; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LV2(){ return LV2; },
      get M$(){ return M$; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MON(){ return MON; },
      get MSTEP(){ return MSTEP; },
      get MUL(){ return MUL; },
      get MULS(){ return MULS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OFFER(){ return OFFER; },
      get OVS(){ return OVS; },
      get PCS(){ return PCS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PV(){ return PV; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get YA(){ return YA; },
      get YG(){ return YG; },
      get YN(){ return YN; },
      get a_(){ return a_; },
      get absR(){ return absR; },
      get allSame(){ return allSame; },
      get alongF(){ return alongF; },
      get approx2(){ return approx2; },
      get apx(){ return apx; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axB(){ return axB; },
      get axesS(){ return axesS; },
      get bT(){ return bT; },
      get barH(){ return barH; },
      get barsS(){ return barsS; },
      get blend(){ return blend; },
      get boardS(){ return boardS; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellV(){ return cellV; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get crossN(){ return crossN; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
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
      get eqGH(){ return eqGH; },
      get eqGT(){ return eqGT; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get expCard(){ return expCard; },
      get expF(){ return expF; },
      get expWin(){ return expWin; },
      get f1(){ return f1; },
      get fitB(){ return fitB; },
      get fraOf(){ return fraOf; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gH(){ return gH; },
      get gT(){ return gT; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get geoY(){ return geoY; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get handsSay(){ return handsSay; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiOf(){ return hiOf; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isPair(){ return isPair; },
      get isS(){ return isS; },
      get lad(){ return lad; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
      get listTab(){ return listTab; },
      get liveKey(){ return liveKey; },
      get liveMax(){ return liveMax; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeList(){ return makeList; },
      get makeOffer(){ return makeOffer; },
      get makeQ(){ return makeQ; },
      get markX(){ return markX; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mmA(){ return mmA; },
      get mmW(){ return mmW; },
      get money(){ return money; },
      get moneyCard(){ return moneyCard; },
      get muB(){ return muB; },
      get muT(){ return muT; },
      get mulW(){ return mulW; },
      get mults(){ return mults; },
      get mystCard(){ return mystCard; },
      get nTicks(){ return nTicks; },
      get nearI(){ return nearI; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newMyst(){ return newMyst; },
      get nextOf(){ return nextOf; },
      get nice(){ return nice; },
      get noU(){ return noU; },
      get nudge(){ return nudge; },
      get numV(){ return numV; },
      get offH(){ return offH; },
      get offTab(){ return offTab; },
      get offerCard(){ return offerCard; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onStrip(){ return onStrip; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opA(){ return opA; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pH(){ return pH; },
      get pTx(){ return pTx; },
      get pairAB(){ return pairAB; },
      get pairNow(){ return pairNow; },
      get pairSt(){ return pairSt; },
      get pairTops(){ return pairTops; },
      get pairWin(){ return pairWin; },
      get partW(){ return partW; },
      get pct(){ return pct; },
      get pctOf(){ return pctOf; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get pondCard(){ return pondCard; },
      get pondSt(){ return pondSt; },
      get pondV(){ return pondV; },
      get powH(){ return powH; },
      get powT(){ return powT; },
      get ptE(){ return ptE; },
      get qSig(){ return qSig; },
      get qv(){ return qv; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcB(){ return rcB; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scExp(){ return scExp; },
      get scList(){ return scList; },
      get scPair(){ return scPair; },
      get scPond(){ return scPond; },
      get scThree(){ return scThree; },
      get scTime(){ return scTime; },
      get scVote(){ return scVote; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sg(){ return sg; },
      get sgDp(){ return sgDp; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get stT(){ return stT; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get steps(){ return steps; },
      get stepsFor(){ return stepsFor; },
      get stepsList(){ return stepsList; },
      get stepsMoney(){ return stepsMoney; },
      get stepsOffers(){ return stepsOffers; },
      get stepsOne(){ return stepsOne; },
      get stepsPond(){ return stepsPond; },
      get stepsThree(){ return stepsThree; },
      get stepsTime(){ return stepsTime; },
      get stepsTurn(){ return stepsTurn; },
      get stepsTwo(){ return stepsTwo; },
      get stopLive(){ return stopLive; },
      get tU(){ return tU; },
      get tW(){ return tW; },
      get tabX(){ return tabX; },
      get threeCard(){ return threeCard; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get timeCard(){ return timeCard; },
      get timeSt(){ return timeSt; },
      get timesW(){ return timesW; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get twoCard(){ return twoCard; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get typeOf(){ return typeOf; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitOf(){ return unitOf; },
      get vA(){ return vA; },
      get valG(){ return valG; },
      get verdict(){ return verdict; },
      get voteCard(){ return voteCard; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wrapT(){ return wrapT; },
      get x_(){ return x_; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get zeroUp(){ return zeroUp; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const AM = ENG.am, GS = ENG.gs, OB = ENG.ob;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
const { miniGraph } = AM || GS || OB;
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
  } catch(e){ if(window.__NLQ_DEBUG__) console.error(e); out = ""; }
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
   A RELATIONSHIP — { t:"lin", m, c } y = mx + c · { t:"quad", k, c }
   y = kx² + c · { t:"exp", a, c } y = c × aˣ. Its value, its equation as
   it is written, its graph on a grid, and reading one that is typed.
   ===================================================================== */
const LIN = (m, c) => ({ t:"lin", m, c:c || 0 }), QUA = (k, c) => ({ t:"quad", k, c:c || 0 }), EXP = (a, c, dec) => ({ t:"exp", a, c:c == null ? 1 : c, dec:!!dec });
const val = (R, x) => { const v = R.t === "lin" ? R.m * x + R.c : R.t === "quad" ? R.k * x * x + R.c : R.c * Math.pow(R.a, x); return Math.abs(v) >= 1e-3 ? Math.round(v * 1e9) / 1e9 : v; };
const FRQ = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [1, 8], [1, 9], [1, 16], [1, 27], [1, 32], [1, 10]], fqOf = v => { const z = FRQ.find(([n, d]) => Math.abs(n / d - v) < 1e-9); if(z || Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-6 || !(v > 1e-9 && v < 1)) return z; for(let d = 6; d <= 256; d++){ const n = v * d; if(Math.abs(n - Math.round(n)) < 1e-7 && Math.round(n)) return [Math.round(n), d]; } };
const VFQ = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "1/8":"⅛" };
/* a number as it is written in an equation: a fraction if it has a simple one, else a decimal */
const nmH = (v, dec) => { const a = Math.abs(v), w = Math.floor(a + 1e-9), f = dec || w >= 10 && Math.abs(a * 100 - Math.round(a * 100)) < 1e-9 ? null : fqOf(a - w); return (v < -1e-12 ? MINUS : "") + (f ? (w ? vs(w) : "") + FR(vs(f[0]), vs(f[1])) : vs(a, 5)); };
const nmT = (v, dec) => { const a = Math.abs(v), w = Math.floor(a + 1e-9), f = dec ? null : fqOf(a - w), g = f && VFQ[f.join("/")]; return (v < -1e-12 ? MINUS : "") + (f ? (w && g ? vs(w) : "") + (g || `${f[0]}/${f[1]}`) : vs(a, 5)); };
const EQN = h => `<span class="nw eqn">${h}</span>`;
const X2 = `${X_}<sup>2</sup>`, UPX = `<sup>${X_}</sup>`;
/* the right-hand side, and the whole equation. o: x, y other letters; bare: no "y =" */
const baseH = (a, dec) => fqOf(a) && !dec ? `<span class="pr">(</span>${nmH(a)}<span class="pr">)</span>` : vs(a, 4);
function rhsH(R, o){
  o = o || {}; const x = LV(o.x || "x"), co = v => { const a = Math.abs(v); return (v < 0 ? MINUS : "") + (Math.abs(a - 1) < 1e-12 ? "" : nmH(a, R.dec || a > 1 && !isInt(r10(a)))); }, tail = c => c ? ` ${c < 0 ? MINUS : "+"} ${nmH(Math.abs(c), R.dec)}` : "";
  if(R.t === "lin") return !R.m ? nmH(R.c) : co(R.m) + x + tail(R.c);
  if(R.t === "quad") return co(R.k) + x + "<sup>2</sup>" + tail(R.c);
  return `${R.c === 1 ? "" : vs(R.c, 4) + " × "}${baseH(R.a, R.dec)}<sup>${x}</sup>`;
}
const eqR = (R, o) => EQN(`${LV(o && o.y || "y")} = ${rhsH(R, o)}`);
/* a value put in: 2 × (−3)² + 1, 3⁴, ½ × 6 + 1 */
const powS = (b, e) => `${b}<sup>${typeof e === "number" ? vs(e) : e}</sup>`;
function putIn(R, x){
  const X = x < 0 ? `(${nmH(x)})` : nmH(x), co = v => { const a = Math.abs(v); return (v < 0 ? MINUS : "") + (a === 1 ? "" : nmH(a, R.dec || a > 1 && !isInt(r10(a))) + " × "); }, tail = c => c ? ` ${c < 0 ? MINUS : "+"} ${nmH(Math.abs(c), R.dec)}` : "";
  return EQN(R.t === "lin" ? co(R.m) + X + tail(R.c) : R.t === "quad" ? co(R.k) + X + "<sup>2</sup>" + tail(R.c) : `${R.c === 1 ? "" : vs(R.c, 4) + " × "}${powS(baseH(R.a, R.dec), x)}`);
}
/* a value that may be a fraction, as it is written; ≈ when it had to be rounded */
const ansH = v => fqOf(Math.abs(v) % 1) || isInt(r10(v * 1000)) ? nmH(v) : vs(v, 2);
const ptR = (R, x) => NW(`(${nmH(x)}, ${ansH(val(R, x))})`), ptN = p => NW(`(${nmH(p[0])}, ${nmH(p[1])})`);
const pr = h => `<span class="pr">(</span>${h}<span class="pr">)</span>`;
const KIND = { lin:"linear", quad:"quadratic", exp:"exponential" };
const sameR = (A, B) => A.t === B.t && (A.t === "lin" ? eqvR(A.m, B.m) && eqvR(A.c, B.c) : A.t === "quad" ? eqvR(A.k, B.k) && eqvR(A.c, B.c) : eqvR(A.a, B.a) && eqvR(A.c, B.c));
const eqvR = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));

/* ---------- its graph, only the part on the grid: one or two lists of points ---------- */
function curveP(R, win, a, b, n){
  const [x0, x1, y0, y1] = win, A = Math.max(x0, a == null ? x0 : a), B = Math.min(x1, b == null ? x1 : b), N = n || (R.t === "lin" ? 1 : 150), out = []; let cur = [];
  const cut = (p, q, Y) => { let lo = p, hi = q; for(let i = 0; i < 40; i++){ const m = (lo + hi) / 2; if((val(R, m) - Y) * (val(R, lo) - Y) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }, IN = y => y >= y0 - 1e-9 && y <= y1 + 1e-9;
  if(R.t === "lin"){ const P = clipLine({ m:{ v:R.m }, c:{ v:R.c } }, [A, B, y0, y1]); return P ? [P] : []; }
  let px = A, py = val(R, A); if(IN(py)) cur.push([px, py]);
  for(let i = 1; i <= N; i++){ const x = A + (B - A) * i / N, y = val(R, x), was = IN(py), is = IN(y);
    if(was !== is){ const Y = (was ? y : py) > y1 ? y1 : y0, z = cut(px, x, Y); cur.push([z, Y]); if(was){ out.push(cur); cur = []; } }
    if(is) cur.push([x, y]); px = x; py = y; }
  if(cur.length) out.push(cur); return out.filter(P => P.length > 1);
}
/* for planeSVG's lines: { R, c, h (its name, at the end), … } → one or two lines */
const crv = (R, o) => win => { const L = curveP(R, win, o && o.a, o && o.b); return L.map((P, i) => Object.assign({ pts:P }, o || {}, i ? { h:"" } : {})); };
/* a grid with graphs on it. gs: a list of { R, c, dash, h, at, dx, dy, a, b } */
const gridR = (o, gs, inner) => planeSVG(Object.assign({}, o, { lines:(o.lines || []).concat(...gs.map(g => crv(g.R, Object.assign({ c:PLN.teal, sw:3.1 }, g))(o.win))) }), inner);
/* a small graph with no numbers on it, to choose from: only its shape. f: from [0, 1] up the side for x from a to b along the bottom */
const tinyG = (fs, o) => { o = o || {}; const W = 150, H = o.H || 100, l = o.mid ? W / 2 : 14, b = o.low ? H / 2 : H - 13, X = x => o.mid ? W / 2 + x * (W / 2 - 9) : l + x * (W - l - 12), Y = y => o.low ? H / 2 - y * (H / 2 - 9) : b - y * (b - 9);
  const path = z => { let d = "", on = false; for(let i = 0; i <= 90; i++){ const x = (o.mid ? -1 + i / 45 : i / 90), y = z.f(x), ok = y <= 1.001 && y >= (o.low ? -1.001 : -.001); if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; } return d; };
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${o.mid ? 6 : l} ${b}H${W - 6}M${l} ${H - (o.low ? 4 : 13)}V5" stroke="#94a3b8" stroke-width="1.7" fill="none"/>${fs.map(z => `<path d="${path(z)}" fill="none" stroke="${z.c || PLN.teal}" stroke-width="${z.sw || 3.3}" stroke-linecap="round" stroke-linejoin="round"${z.dash ? ' stroke-dasharray="4 5"' : ""}/>`).join("")}</svg>`; };
/* the shapes that turn up again and again */
const SHAPE = { up:x => .04 + .86 * x, up0:x => .9 * x, upc:x => .24 + .62 * x, dn:x => .9 - .8 * x, sq:x => .94 * x * x, sqc:x => .16 + .76 * x * x, exp:x => .03 + .92 * Math.pow(2, 7 * (x - 1)), exp2:x => .1 + .84 * (Math.pow(2, 4 * x) - 1) / 15, half:x => .02 + .88 * Math.pow(2, -5 * x), hump:x => .9 - 3.4 * (x - .5) * (x - .5), arch:x => .9 * (1 - x * x), slow:x => .92 * Math.sqrt(x), flat:() => .5, bend:x => .03 + .88 / (1 + Math.exp(-11 * (x - .52))) };

/* ---------- a list of numbers: steps, changes, multipliers ---------- */
const stepsL = ys => ys.slice(1).map((y, i) => r6(y - ys[i])), multsL = ys => ys.slice(1).map((y, i) => ys[i] === 0 ? null : y / ys[i]);
const sgn = v => `${v < 0 ? MINUS : "+"} ${nmH(Math.abs(v))}`, sgnT = v => `${v < 0 ? MINUS : "+"} ${nmT(Math.abs(v))}`, mulT = m => `× ${nmH(r10(m))}`;
const listS = a => a.map(v => NW(sgn(v))).join(", "), listM = a => a.map(v => NW((isInt(r10(v * 100)) || fqOf(v % 1) ? "× " : "× about ") + (isInt(r10(v * 100)) || fqOf(v % 1) ? nmH(v) : vs(v, 1)))).join(", ");

/* =====================================================================
   READING AN EQUATION THAT IS TYPED — any of the three kinds, any way
   round: y = 3x² − 4, 5 − x², y = x²/2, y = 2^x, (½)ˣ, 0.5^x, 2^−x,
   100 × 1.1^x. → { R } or { err }
   ===================================================================== */
const LIKE = "Type an equation, like y = 3x² + 1 or y = 2ˣ.";
function readR(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(/[−–—]/g, "-").replace(/[×·∙]/g, "*").replace(/÷/g, "/").replace(/⁻ˣ/g, "^(-x)").replace(/ˣ/g, "^x").replace(/²/g, "^(2)").replace(/³/g, "^(3)").replace(/⁴/g, "^(4)").replace(/\s+/g, "");
  if(!s) return { err:PARSE_MSG.empty };
  Object.keys(VULG).forEach(k => { const [n, d] = VULG[k]; s = s.replace(new RegExp("(\\d*)" + k, "g"), (m, w) => `(${(w ? +w : 0) * d + n}/${d})`); });
  s = s.replace(/\(\(([^()]*)\)\)/g, "($1)").replace(/^f\(x\)=/, "y="); if(/=/.test(s)){ const P = s.split("="); if(P.length !== 2) return { err:LIKE }; if(P[0] === "y") s = P[1]; else if(P[1] === "y") s = P[0]; else return { err:`Start with ${NW("y =")}` }; }
  if(!s) return { err:LIKE }; if(/[a-wz]/.test(s)) return { err:`Use only ${NW("x and y")} as letters.` }; if(/y/.test(s)) return { err:`${NW("y =")}, then only ${X_} and numbers.` };
  const num = z => { let t = z; while(/^\((.*)\)$/.test(t) && !/^\([^()]*\).+\(/.test(t)) t = t.slice(1, -1); const m = /^([+-]?)(\d*\.?\d+)(?:\/(\d*\.?\d+))?$/.exec(t); return m && (!m[3] || +m[3]) ? (m[1] === "-" ? -1 : 1) * +m[2] / (m[3] ? +m[3] : 1) : null; };
  /* the terms: cut at each + or − that is not inside brackets or straight after ^, * or / */
  const T = []; let d = 0, a = 0; for(let i = 0; i < s.length; i++){ const ch = s[i]; if(ch === "(") d++; else if(ch === ")") d--; else if((ch === "+" || ch === "-") && d === 0 && i > a && !/[\^*/(]/.test(s[i - 1])){ T.push(s.slice(a, i)); a = i; } if(d < 0) return { err:"Check the brackets." }; } if(d) return { err:"Check the brackets." }; T.push(s.slice(a));
  let k = 0, m = 0, c = 0; const E = [];
  for(const t0 of T){
    const g = t0[0] === "-" ? -1 : 1, t = t0.replace(/^[+-]/, ""); if(!t) return { err:LIKE };
    if(/\^\(?-?x\)?/.test(t)){                                           /* a power of x: the base, and what it is multiplied by */
      const z = /^(.*?)\^\(?(-?)x\)?(?:\*(.+))?$/.exec(t); if(!z) return { err:LIKE }; let L = z[1], co = z[3] ? num(z[3]) : 1, b = null; const neg = z[2] === "-"; if(co == null) return { err:LIKE };
      const w = /^(.*?)(\((?:[^()]*)\)|\d*\.?\d+)$/.exec(L); if(!w) return { err:LIKE }; b = num(w[2]); let P = w[1]; if(b == null) return { err:LIKE };
      if(P){ if(/\*$/.test(P)){ const v = num(P.slice(0, -1)); if(v == null) return { err:LIKE }; co *= v; } else if(/\/$/.test(P)){ const v = num(P.slice(0, -1)); if(v == null) return { err:LIKE }; co *= v; b = 1 / b; } else { const v = num(P); if(v == null) return { err:LIKE }; co *= v; } }
      if(b <= 0) return { err:"The base has to be more than 0." }; E.push({ a:neg ? 1 / b : b, c:g * co }); continue;
    }
    const n2 = (t.match(/x/g) || []).length; if(!n2){ const v = num(t); if(v == null){ const q = /^(.+)\*(.+)$/.exec(t), p1 = q && num(q[1]), p2 = q && num(q[2]); if(q && p1 != null && p2 != null){ c += g * p1 * p2; continue; } return { err:LIKE }; } c += g * v; continue; }
    let u = t, p = 1; const xx = /x\*x|xx/.exec(u); if(xx){ p = 2; u = u.replace(xx[0], "X"); } else { const z = /x(?:\^\(?(\d+)\)?)?/.exec(u); p = z[1] ? +z[1] : 1; u = u.replace(z[0], "X"); }
    if((u.match(/x/g) || []).length || p > 2 || p < 1) return { err:p > 2 ? `Here the highest power is ${X2}.` : LIKE };
    const z = /^(.*?)\*?X(?:\/(.+))?$/.exec(u), z2 = /^X\*(.+)$/.exec(u); let v = 1; if(z2){ v = num(z2[1]); } else if(z){ if(z[1]) v = num(z[1]); if(v != null && z[2]){ const q = num(z[2]); v = q ? v / q : null; } } else return { err:LIKE };
    if(v == null) return { err:LIKE }; if(p === 2) k += g * v; else m += g * v;
  }
  if(E.length > 1) return { err:"One power of x is enough here." };
  if(E.length) return E[0].a && !k && !m && !c ? { R:EXP(E[0].a, r10(E[0].c)) } : { R:{ t:"mix" } };
  k = r10(k); m = r10(m); c = r10(c); return { R:k && m ? { t:"mix" } : k ? QUA(k, c) : LIN(m, c) };
}
const REL = { LIN, QUA, EXP, val, eqR, readR, sameR, curveP, putIn };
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 3x² + 1 or y = 2ˣ.", make:"Drag the points first, to make your graph." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", live:o.live || null, steps:[step],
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
   TWO MORE KINDS OF ANSWER
     form   a few short lines to finish: a choice (buttons, or small
            graphs) or a number on each. The answer AND its reason.
     make   a graph to make: drag its points (or move them with the arrow
            keys) until it is the one that is asked for.
   and an equation to type, any way round, with keys for the powers.
   ===================================================================== */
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
    return `<div class="fmR${gph ? " gph" : long ? " long" : ""}" role="group" aria-label="${esc(plainT(r.lab))}"><span class="fmL">${r.lab}</span><span class="fmB" style="--n:${r.opts.length}">${r.opts.map(z => { const on = s.picks[i] === z[0], k = lock && r.ans === z[0] ? " right" : on ? m : ""; return `<button class="cfB${on ? " on" : ""}${k}" type="button" data-cf="${i}|${z[0]}" aria-pressed="${on}"${lock ? " disabled" : ""}${gph ? ` aria-label="${esc(z[1].name || "A graph")}"` : ""}>${typeof z[1] === "string" ? `<span>${NB(z[1])}</span>` : z[1].svg}</button>`; }).join("")}</span></div>`; }).join("")}${s.tip && !lock ? `<div class="typeHint">${s.tip}</div>` : ""}</div>`;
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

/* ---------- a graph to make ----------
   spec: { st the start, hs:[{ k, at:(st) => [x, y], put:(st, x, y) => the new st, c colour, name, dir "y" up and down only | "xy" | "x" }], R:(st) => relationship or a list of { R, c, dash }, chk:(st) → true, a message or { nudge }, ans:[{ R, … }] what a right one looks like, back:[{ R, c, … }] graphs that are there already, tell:(st) => words under the grid } */
const MAKEQ = (o, plane, spec) => itemOf(o, stepOf(o.cat, "make", Object.assign({ plane, st:Object.assign({}, spec.st), st0:Object.assign({}, spec.st), moved:false, why:o.why }, spec, { st:Object.assign({}, spec.st) })));
const graphsOf = (s, st) => { const g = s.R(st); return Array.isArray(g) ? g : [{ R:g }]; };
const lineS = (g, P, c, sw, d) => `<polyline points="${P.map(p => g.X(p[0]).toFixed(1) + "," + g.Y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
function makeInner(s){
  const g = planeGeo(s.plane), done = isDone(s), bad = s.first !== null && !s.last, c = s.last ? PLN.green : bad ? PLN.red : PLN.purple, [x0, x1, y0, y1] = s.plane.win; let h = "";
  if(done && !s.last && s.ans) s.ans.forEach(z => curveP(z.R, s.plane.win, z.a, z.b).forEach(P => { h += lineS(g, P, PLN.green, 3, "7 6"); }));
  graphsOf(s, s.st).forEach(z => curveP(z.R, s.plane.win, z.a, z.b).forEach(P => { h += lineS(g, P, z.c && !done && !bad ? z.c : c, 3.4, z.dash); }));
  return h;
}
/* the points to drag have a layer of their own, and one that is being dragged only moves: drawn again, a finger would lose it */
const makeAt = (s, H) => { const g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win, p = H.at(s.st); return { tr:`translate(${g.X(clamp(p[0], x0, x1)).toFixed(1)} ${g.Y(clamp(p[1], y0, y1)).toFixed(1)})`, say:plainT(ptN(p)), now:p[H.dir === "x" ? 0 : 1] }; };
const makeHands = s => isDone(s) ? "" : s.hs.map((H, i) => { const z = makeAt(s, H), k = H.c || PLN.purple, up = (H.dir || "y") !== "x", ac = H.dir === "x" || H.dir === "xy", A = (dx, dy) => `<path d="M${dx * 15} ${dy * 15}l${dx ? `${-dx * 5} -5v10z` : `-5 ${-dy * 5}h10z`}" fill="${k}"/>`;
  return `<g class="mkH" tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${up ? A(0, -1) + A(0, 1) : ""}${ac ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const makeMsg = s => s.tell ? s.tell(s.st) : s.hs.map(H => `${H.short || H.name}: ${ptN(H.at(s.st))}`).join(" &nbsp; ");
const makeHTML = s => { const done = isDone(s); return `<div class="plotQ mk${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, { lines:(s.plane.lines || []).concat(...(s.back || []).map(g => crv(g.R, Object.assign({ c:PLN.num, sw:2.6 }, g))(s.plane.win))), cls:"plotS mkS", svgA:' id="plotS"', aria:s.plane.aria || "A grid with a graph on it. Drag its points, or choose one with the Tab key and move it with the arrow keys." }), `<g id="plotG">${makeInner(s)}</g><g id="plotH">${makeHands(s)}</g>`)}` + (done ? "" : `<div class="plotF"><span id="plotM">${makeMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`; };
function bindMake(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = makeInner(s); s.hs.forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = makeAt(s, H); if(!e) return; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = makeMsg(s); $("plotX").disabled = !s.moved; if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return g.un((e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z); };
  const move = (i, x, y) => { const n = s.hs[i].put(Object.assign({}, s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (x, y) => { const D = s.hs.map((H, i) => { const p = H.at(s.st); return [Math.hypot((clamp(p[0], x0, x1) - x) / g.xg * g.s, (clamp(p[1], y0, y1) - y) / g.yg * g.sy), i]; }).sort((a, b) => a[0] - b[0]); return D[0][0] > 34 ? -1 : D[0][1]; };
  /* a finger on a point that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && grab(...at(e.touches[0])) >= 0) e.preventDefault(); }, { passive:false });
  /* a finger or the mouse: the point it starts on, or the nearest one if it starts close to it. It moves by as much as the pointer does */
  svg.addEventListener("pointerdown", e => {
    const [x, y] = at(e), i = grab(x, y); if(i < 0) return;
    e.preventDefault(); const p = s.hs[i].at(s.st); dr = { i, dx:p[0] - x, dy:p[1] - y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  svg.addEventListener("pointermove", e => { if(!dr) return; const [x, y] = at(e); if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i); });
  ["pointerup", "pointercancel"].forEach(k => svg.addEventListener(k, () => { dr = null; svg.classList.remove("drag"); }));
  svg.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest(".mkH"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !d) return; e.preventDefault();
    const i = +h.dataset.h, p = s.hs[i].at(s.st), [sx, sy] = s.hs[i].step || s.plane.snap || [g.xg, g.yg]; for(let k = 1; k <= 100; k++) if(move(i, p[0] + d[0] * sx * k / 8, p[1] + d[1] * sy * k / 8)) break; redraw(i);
  });
  $("plotX").addEventListener("click", () => { s.st = Object.assign({}, s.st0); s.moved = false; redraw(); });
}
function markMake(it, s){
  if(!s.moved && s.first === null) return { invalid:PARSE_MSG.make };
  const c = s.chk(s.st); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
/* the usual points to drag. A parabola: its vertex (c) and the point where x = at (k, in steps of ks) · y = aˣ: the point where x = 1 · a start and a multiplier: both */
const nearV = (v, L) => L.reduce((b, z) => Math.abs(z - v) < Math.abs(b - v) ? z : b, L[0]);
const HV = (o) => ({ k:"c", name:"The vertex", short:"Vertex", c:PLN.blue, at:st => [0, st.c], put:(st, x, y) => { st.c = Math.round(y / ((o || {}).cs || 1)) * ((o || {}).cs || 1); return st; } });
const HK = (at, ks) => ({ k:"k", name:"A point on the curve", short:"Point", c:PLN.purple, at:st => [at, st.c + st.k * at * at], put:(st, x, y) => { st.k = nearV((y - st.c) / (at * at), ks); return st; } });
const HA = as => ({ k:"a", name:"The point where x = 1", short:"Point", c:PLN.purple, at:st => [1, r10((st.c == null ? 1 : st.c) * st.a)], put:(st, x, y) => { st.a = nearV(y / (st.c == null ? 1 : st.c), as); return st; } });
const HS = cs => ({ k:"c", name:"The start, where x = 0", short:"Start", c:PLN.blue, at:st => [0, st.c], put:(st, x, y) => { st.c = nearV(y, cs); return st; } });

/* ---------- a smooth curve through the points a student has placed ---------- */
function smooth(P){
  if(P.length < 3) return P; const out = [], g = (i, k) => P[clamp(i, 0, P.length - 1)][k];
  for(let i = 0; i < P.length - 1; i++) for(let j = 0; j < 14; j++){ const t = j / 14, h = P[i + 1][0] - P[i][0], m = a => { const L = P[a - 1], R = P[a + 1], c = P[a]; if(!L) return (R[1] - c[1]) / (R[0] - c[0]); if(!R) return (c[1] - L[1]) / (c[0] - L[0]); const s1 = (c[1] - L[1]) / (c[0] - L[0]), s2 = (R[1] - c[1]) / (R[0] - c[0]); return s1 * s2 <= 0 ? 0 : 2 * s1 * s2 / (s1 + s2); }, m0 = m(i), m1 = m(i + 1), t2 = t * t, t3 = t2 * t;
    out.push([P[i][0] + h * t, (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m1]); }
  out.push(P[P.length - 1]); return out;
}

/* ---------- an equation to type ---------- */
/* slips: [[relationship, message]] */
const EQR = (o, R, slips) => itemOf(o, stepOf(o.cat, "eqn", { R, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "", keys:o.keys || (R.t === "exp" ? ["ˣ", "½", "×"] : R.t === "quad" ? ["²", "½", "−"] : ["²", "ˣ", "−"]) }));
const KEYW = { "ˣ":["a<sup>x</sup>", "to the power of x"], "²":["x<sup>2</sup>", "squared"], "½":["½", "a half"], "−":["−", "minus"], "×":["×", "times"], "⅓":["⅓", "a third"], "¼":["¼", "a quarter"], "x²":["x<sup>2</sup>", "x squared"] };
const eqnSay = v => { if(empty(v)) return ""; const r = readR(v); return r.err || r.R.t === "mix" ? "" : `That reads ${eqR(r.R)}`; };
const eqnKeys = s => `<div class="eqKeys"><span class="ekB">${s.keys.map(k => `<button type="button" class="ek" data-ek="${k}" aria-label="${KEYW[k][1]}" title="${KEYW[k][1]}"><span>${KEYW[k][0]}</span></button>`).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${eqnSay(s.vals[0])}</span></div><div class="typeHint">Or type ^ for a power: ${NW("x^2")} or ${NW("5^x")}.${s.keys.includes("½") && s.R.t === "exp" ? ` A fraction goes in brackets: ${NW("(2/5)^x")}.` : ""}</div>`;
/* what is typed is tidied as it goes: ^2 becomes ², ^x becomes ˣ */
function tidyEqn(inp){
  const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^2/g, "²").replace(/\^x/gi, "ˣ").replace(/\*/g, "×").replace(/-/g, "−"), w = f(v); if(w !== v){ const q = f(v.slice(0, p)).length; inp.value = w; try{ inp.setSelectionRange(q, q); } catch(e){} }
  const e = $("ekS"); if(e) e.innerHTML = eqnSay(inp.value);
}
function bindEqn(s){
  const card = $("qCard"), inp = card.querySelector('input[data-v="0"]');
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => { const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd; inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyEqn(inp); s.vals[0] = inp.value; inp.classList.remove("right", "wrong"); }); });
}
function markEqn(it, s){
  if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty };
  const r = readR(s.vals[0]); if(r.err) return { invalid:r.err };
  const A = s.R, B = r.R; if(B.t !== "mix" && sameR(A, B)) return { ok:true, marks:[true] };
  if(B.t === "lin" && !B.m && A.m) return { invalid:`There has to be an ${X_} in it.` };
  if(B.t === A.t && A.t !== "exp" && Math.abs((A.k || A.m) - (B.k || B.m)) < .012 && Math.abs(A.c - B.c) < .012) return { nudge:"That has been rounded. Use a fraction, like 1/3, to be exact." };
  if(B.t === "exp" && A.t === "exp" && Math.abs(A.a - B.a) < .012 && eqvR(A.c, B.c) && !A.dec) return { nudge:"That has been rounded. Use a fraction, like (1/3)ˣ, to be exact." };
  const sl = B.t === "mix" ? null : s.slips.find(([R]) => sameR(R, B)); let msg = sl ? sl[1] : "";
  if(!msg && B.t !== "mix") msg = B.t !== A.t ? { lin:`That is a straight line.`, quad:`That is a parabola: ${X_} is squared.`, exp:`That one multiplies: ${X_} is the index.` }[B.t] : A.t === "exp" ? (eqvR(A.c, B.c) ? "The start is right. What is it multiplied by each time?" : eqvR(A.a, B.a) ? "The multiplier is right. What is the value when x = 0?" : "") : (eqvR(A.c, B.c) ? `The ${vs(A.c)} is right. Now use one more point to find the number with ${A.t === "quad" ? X2 : X_}.`.replace("The 0 is right.", "It does go through (0, 0).") : eqvR(A.k == null ? A.m : A.k, B.k == null ? B.m : B.k) ? `The number with ${A.t === "quad" ? X2 : X_} is right. Where does it cross the ${Y_}-axis?` : "");
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* =====================================================================
   WHAT THE FIVE PAPERS SHARE: the words for the three relationships, the
   lines of a form, a table of values, and the tools' boards for a list
   ===================================================================== */
const SAMEW = { lin:"The step", quad:"The change in the step", exp:"The multiplier", none:"None of these" }, KINDS3 = [["lin", "Linear"], ["quad", "Quadratic"], ["exp", "Exponential"]];
const samW = k => lc(SAMEW[k]);
const AQ = (mq, o) => Object.assign({ eng:"am", mq }, o), GQ = (mq, o) => Object.assign({ eng:"gs", mq }, o), OQ = (mq, o) => Object.assign({ eng:"ob", mq }, o);
/* the lines of a form */
const rowKind = (ans, whys, o) => Object.assign({ lab:"So the relationship is", opts:(o && o.none ? KINDS3.concat([["none", "None of these"]]) : KINDS3), ans, whys:whys || {} }, o || {});
const rowSame = (ans, whys, o) => Object.assign({ lab:"What stays the same?", opts:["lin", "quad", "exp"].concat(o && o.none ? ["none"] : []).map(k => [k, k === "none" ? "None" : cap(SAMEW[k].replace("The ", ""))]), ans, whys:whys || {} }, o || {});
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.map((z, i) => [String.fromCharCode(97 + i), z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const BEC = (list, lab) => rowPick(lab || "Because", list);
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab) }, o || {})) }, r || {});
/* "what stays the same" and "what is it" have to agree */
const agree = (a, b) => p => p[a] && p[b] && p[a] !== p[b] && p[a] !== "none" && p[b] !== "none" ? `When ${samW(p[a])} stays the same, the relationship is ${KIND[p[a]]}.` : "";
/* ---------- a table of values ---------- */
const tabQ = (xs, ys, o) => { o = o || {}; const f = o.f || (v => typeof v === "number" ? ansH(v) : v); return `<table class="tq"><tr><th>${o.hx || X_}</th>${xs.map(x => `<td>${typeof x === "number" ? vs(x) : x}</td>`).join("")}</tr><tr><th>${o.hy || Y_}</th>${ys.map(y => `<td>${f(y)}</td>`).join("")}</tr></table>`; };
const xsOf = (n, x0) => Array.from({ length:n }, (_, i) => (x0 || 0) + i), ysOf = (R, xs) => xs.map(x => val(R, x));
/* a list of numbers on the board of Add or Multiply?: the bars; then the steps and the multipliers, with only the first one worked out until the check */
const Q1 = Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap(i => [["cs" + i, "?"], ["cm" + i, "?"]]));
const LST = (ys, x0, o, id) => AQ({ tab:2, kind:"list", id:id || null, ys:ys.slice(), x0:x0 || 0 }, Object.assign({ start:"bars", stop:"div", only:["bars", "take", "div"], only2:["bars", "take", "div", "kind"].concat(o && o.next ? ["nextv"] : [], o && o.rule ? ["rule"] : []), view:"The list as bars", scn:{ say:Q1 }, stepT:{ bars:["A bar for each number", "Each bar is as tall as its number."], take:["Take away", "Find the step from each number to the next. The first one is done."], div:["Divide", "Divide each number by the one before it. The first one is done."] } }, o || {}));
/* what it says about a list of numbers */
const sayList = (k, ys) => { const s = stepsL(ys), m = multsL(ys); return k === "lin" ? `The step is ${NW(sgn(s[0]))} every time.` : k === "exp" ? `The multiplier is ${NW("× " + nmH(r10(m[0])))} every time.` : `The steps are ${listS(s.slice(0, 4))}. Each one is ${nmH(Math.abs(r6(s[1] - s[0])))} ${s[1] > s[0] ? "more" : "less"} than the one before.`; };
/* why each of the other two isn't it */
const notList = (k, ys) => { const s = stepsL(ys), m = multsL(ys), a = m[0] == null ? 1 : 0, w = {}; if(k !== "lin") w.lin = `The steps are ${listS(s.slice(0, 3))}. They are not all the same.`; if(k !== "exp" && m.length > a + 1) w.exp = `Divide: ${NW(`${nmH(ys[a + 1])} ÷ ${nmH(ys[a])}`)} is ${m[a] < 10 && !isInt(m[a] * 100) ? "about " : ""}${vs(m[a], 2)}, but ${NW(`${nmH(ys[a + 2])} ÷ ${nmH(ys[a + 1])}`)} is ${isInt(m[a + 1] * 100) ? "" : "about "}${vs(m[a + 1], 2)}.`; if(k !== "quad") w.quad = k === "lin" ? `The step never changes here, so the change is 0. It is the step itself that stays the same.` : `The steps are ${listS(s.slice(0, 4))}. They don’t change by the same amount each time.`; return w; };
/* the number that is always the same: what is it, and its slips */
function rowAlways(k, ys, lab){
  const s = stepsL(ys), m = multsL(ys), v = k === "lin" ? s[0] : k === "exp" ? r10(m[m.length - 1]) : r6(s[1] - s[0]), sl = k === "lin" ? [[ys[0], "That is the first number. How much is added or taken away each time?"]] : k === "exp" ? [[s[0], `That is the first step. Divide: ${nmH(ys[1])} ÷ ${nmH(ys[0])}.`], [1 / v, "Turn the division round: each number ÷ the one before it."]] : [[s[0], "That is the first step. How much more is each step than the last one?"], [s[1], "That is a step. How much more is it than the step before?"]];
  return rowNum(lab || "It is always", v, { frac:v % 1 !== 0, neg:v < 0, slips:slipL(v, sl), nudges:v < 0 ? [{ x:-v, msg:"The right size. These numbers go down, so it needs a minus sign." }] : [] }, { pre:p => (p[0] || "") === "exp" ? "×" : "" });
}
/* ---------- a list for a level: linear, quadratic or exponential, from its rule ---------- */
function listFor(k, level){
  const e = early(level), L = level;
  if(k === "lin"){ const m = L === "sweet" ? pick([3, 4, 5, 6, 7]) : pick([4, 6, 7, 9, -3, -4, -6]), c = m < 0 ? -m * 5 + pick([1, 2, 5, 8]) : pick(L === "sweet" ? [2, 3, 5, 8, 10] : [1, 5, 8, 11, 20]); return LIN(m, c); }
  if(k === "quad") return L === "sweet" ? QUA(1, 0) : L === "mild" ? QUA(pick([1, 2, 1]), pick([0, 1, 3, 5])) : QUA(pick([1, 2, 3, -1]), pick([2, 4, 5]));
  return L === "sweet" ? EXP(2, pick([1, 3, 5])) : L === "mild" ? pick([EXP(3, pick([1, 2])), EXP(2, pick([3, 5, 7])), EXP(.5, pick([64, 80, 96]))]) : pick([EXP(3, pick([2, 5])), EXP(1.5, pick([16, 32, 64])), EXP(.5, pick([48, 80, 160])), EXP(1.1, 1000, true), EXP(1 / 3, pick([81, 162]))]);
}
const listYs = (R, n) => { const x0 = R.t === "quad" && !R.c && R.k > 0 ? 1 : 0; if(R.t === "quad" && R.k < 0) R = QUA(R.k, 30); const xs = xsOf(n || 5, x0); return { R, xs, ys:ysOf(R, xs), x0 }; };
/* a grid whose graph is only for reading: the window for a first quadrant graph */
const yTick = m => { const p = Math.pow(10, Math.floor(Math.log10(m / 5))); return [1, 2, 5, 10].map(z => z * p).find(z => m / z <= 9) || p * 10; };
/* a person who says something */
const SAYS = (who, h) => `${who} says: “${h}”`;
const UND = "a, b, c, d".split(", ");
/* =====================================================================
   EXPONENTIAL GRAPHS — multiplying again and again: the graph of y = aˣ,
   its point (0, 1), the axis it never reaches, doubling times and
   half-lives. From Medium on, students make the graph.
   ===================================================================== */
const VE = { one:"Go up by multiplying", turn:"Smaller every time", two:"Two bases", dbl:"Double it, and double it again", half:"Halve it, and halve it again", pond:"The lily pond", money:"Two bank accounts" };
const PW = (a, x) => `${baseH(a)}<sup>${typeof x === "number" ? vs(x) : x}</sup>`, YE = (a, c) => eqR(EXP(a, c)), Pw = (a, x) => NW(PW(a, x));
const EONE = (a, o) => AQ({ tab:4, kind:a < 1 ? "turn" : "one", a }, Object.assign({ start:"up", stop:"up", only:["up"], only2:a < 1 ? ["up", "neg", "left", "join", "mirror", "axis"] : a > 4 ? ["up", "zero", "neg", "left", "join"] : ["up", "zero", "neg", "left", "join", "axis"], view:a < 1 ? VE.turn : VE.one }, o));
const mulS = (a, n) => Array.from({ length:n }, () => vs(a)).join(" × ");
/* ---------- a value ---------- */
function eVal(level){
  let a, x, c = 1;
  if(level === "sweet"){ [a, x] = pick([[2, 4], [2, 5], [3, 2], [3, 3], [5, 2], [10, 3], [4, 2], [2, 3], [10, 2]]); }
  else if(level === "mild"){ [a, x] = pick([[2, -1], [2, -2], [2, -3], [3, -1], [3, -2], [5, -1], [10, -1], [4, -1], [5, -2]]); }
  else if(level === "medium"){ [a, x] = pick([[.5, 2], [.5, 3], [.5, -1], [.5, -2], [1 / 3, 2], [1 / 3, -1], [.5, -3], [2 / 3, 2]]); }
  else { [a, x, c] = pick([[2, -2, 12], [2, -3, 40], [.5, -2, 5], [1 / 3, -2, 2], [10, -2, 300], [2, -1, 7], [2 / 3, -1, 4]]); }
  const R = EXP(a, c), y = val(R, x), p = r10(Math.pow(a, x)), sl = [[c * a * x, `That is ${NW(`${nmH(a)} × ${nmH(x)}`)}. The index says how many times to multiply by ${nmH(a)}.`], [-Math.abs(y), "A negative index means divide. It doesn’t make the answer negative."], [c * Math.pow(a, -x), `Which way? A negative index undoes the multiplying.`], [c * x * x, `The ${nmH(x)} is the index, not the base.`], [Math.pow(c * a, x), `Work out ${PW(a, x)} first. Then multiply by ${c}.`], [p, `Now multiply by ${c}.`]].filter(z => isFinite(z[0]));
  const inv = a < 1 && x < 0, W = () => x > 0 ? (c === 1 ? `${NW(`${PW(a, x)} = ${Array.from({ length:x }, () => nmH(a)).join(" × ")} = ${nmH(y)}`)}.` : "") : inv ? `A negative index turns it over: ${NW(`${PW(a, x)} = ${isInt(1 / a) ? vs(r6(1 / a)) + (x === -1 ? "" : `<sup>${-x}</sup>`) : FR(3, 2)} = ${nmH(p)}`)}.` : `${NW(`${PW(a, x)} = ${FR(1, PW(a, -x))} = ${nmH(p)}`)}: divide by ${vs(a)} ${x === -1 ? "once" : `${wordN(-x)} times`}, starting from 1.`;
  return NUMQ(c === 1 && a !== 2 / 3 ? EONE(a, { cat:"eg-val", key:"v" + a + x, after:Math.abs(x) <= 2 && x > 0 && a >= 1, q:`${YE(a)}. What is ${Y_} when ${NW(`${X_} = ${nmH(x)}`)}?`, why:W, calc:false }) : { cat:"eg-val", key:"vc" + a, q:`${eqR(R)}. What is ${Y_} when ${NW(`${X_} = ${nmH(x)}`)}?`, why:() => c === 1 ? `${NW(`${PW(a, x)} = ${Array.from({ length:x }, () => nmH(a)).join(" × ")} = ${nmH(y)}`)}. Multiply the tops, and multiply the bottoms.` : `Do the power first. ${W()} Then ${NW(`${c} × ${nmH(p)} = ${nmH(y)}`)}.`, calc:false }, [F(y, { frac:y % 1 !== 0, slips:slipL(y, sl) })], `${Y_} = @0@`);
}
/* ---------- (0, 1) ---------- */
function eZero(level){
  if(level === "sweet" || level === "mild" && Math.random() < .5) return MC(AQ({ tab:4, kind:"two", a:2, b:3 }, { cat:"eg-zero", key:"z0", start:"one", stop:"one", only:["one"], only2:["one", "meet", "right", "lft"], view:VE.two, q:`Which point is on all three graphs: ${NW(`${Y_} = 2<sup>${X_}</sup>`)}, ${NW(`${Y_} = 3<sup>${X_}</sup>`)} and ${NW(`${Y_} = 10<sup>${X_}</sup>`)}?`, opts:[NW("(0, 1)"), NW("(1, 0)"), NW("(0, 0)"), NW("(1, 1)")], whys:[null, `When ${X_} = 1 the heights are 2, 3 and 10.`, `${NW("2<sup>0</sup>")} isn’t 0. Go back one from 2<sup>1</sup> = 2: divide by 2.`, `When ${X_} = 1 the heights are 2, 3 and 10.`], two:true, why:() => `Any number to the power 0 is 1. Going back one step divides by the base: ${NW("2 ÷ 2 = 1")}, ${NW("3 ÷ 3 = 1")}, ${NW("10 ÷ 10 = 1")}.` }));
  const a = pick([2, 3, 5]), c = pick([2, 3, 4, 7, 10].filter(v => v !== a));
  return NUMQ({ cat:"eg-zero", key:"zc", calc:false, q:`Where does ${YE(a, c)} cross the ${Y_}-axis?`, why:() => `On the ${Y_}-axis, ${X_} = 0. ${NW(`${c} × ${a}<sup>0</sup> = ${c} × 1 = ${c}`)}. The number in front is the start.` }, [F(c, { slips:slipL(c, [[1, `${a}<sup>0</sup> is 1. Now multiply by ${c}.`], [0, `${a}<sup>0</sup> isn’t 0. It is 1.`], [c * a, `That is where ${X_} = 1.`], [a, `That is the multiplier. What is ${a}<sup>0</sup>?`]]) })], `at ${Y_} = @0@`);
}
/* ---------- back down the list ---------- */
function eNeg(level){
  const a = pick([2, 2, 3, 5, 10]), top = a === 2 ? 3 : 2, xs = []; for(let i = top; i >= -2; i--) xs.push(i); const B = i => `@${i}@`;
  const tb = `<table class="tq"><tr><th>${X_}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${NW(`${a}<sup>${X_}</sup>`)}</th>${xs.map(x => x > 0 ? `<td>${vs(Math.pow(a, x))}</td>` : `<td class="bxC">${B(-x)}</td>`).join("")}</tr></table>`;
  return NUMQ({ cat:"eg-neg", key:"neg" + a, calc:false, q:`${X_} goes down by 1 each time. Finish the table.`, why:() => `Each step to the right in this table divides by ${a}: ${NW(`${a} ÷ ${a} = 1`)}, then ${NW(`1 ÷ ${a} = ${nmH(1 / a)}`)}, then ${NW(`${FR(1, a)} ÷ ${a} = ${FR(1, a * a)}`)}.` }, [0, 1, 2].map(i => { const y = Math.pow(a, -i); return F(y, { al:`x = ${-i}`, frac:i > 0, slips:slipL(y, [[-a * i, `Keep dividing by ${a}. The numbers get smaller, not negative.`], [0, i ? `Keep dividing by ${a}. You never get to 0.` : `${a} ÷ ${a} is 1.`], [-Math.pow(a, i), `Keep dividing by ${a}. The numbers get smaller, not negative.`], [Math.pow(a, i), "The numbers go down along the table."]]) }); }), tb);
}
/* ---------- a table to finish ---------- */
function eTab(level){
  const a = level === "sweet" ? pick([2, 3, 4, 5, 10]) : pick([2, 3, .5]), c = level === "sweet" ? 1 : pick([1, 4, 8, 6]), R = EXP(a, c), xs = level === "sweet" ? [0, 1, 2, 3] : [-1, 0, 1, 2], hide = level === "sweet" ? [0, 2, 3] : [0, 1, 3], tb = `<table class="tq"><tr><th>${X_}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${Y_}</th>${xs.map((x, i) => hide.includes(i) ? `<td class="bxC">@${hide.indexOf(i)}@</td>` : `<td>${nmH(val(R, x))}</td>`).join("")}</tr></table>`;
  return NUMQ({ cat:"eg-tab", key:"tb" + a + c, calc:false, q:`Finish the table for ${eqR(R)}.`, why:() => `When ${X_} = 0, ${Y_} = ${nmH(c)}${c === 1 ? `, because ${NW(`${nmH(a)}<sup>0</sup> = 1`)}` : ""}. Then ${NW(mulT(a))} for every 1 to the right, and ${NW(`÷ ${nmH(a)}`)} for every 1 to the left.` }, hide.map(i => { const x = xs[i], y = val(R, x); return F(y, { al:`x = ${x}`, frac:y % 1 !== 0, slips:slipL(y, [[c * a * x, x === 0 ? `${NW(`${nmH(a)}<sup>0</sup>`)} is 1, not 0.` : "That multiplies by x. The index says how many times to multiply."], [-Math.abs(y), "It never goes below 0."]]) }); }), tb);
}
/* ---------- one step to the right ---------- */
function eStep(level){
  const a = pick([2, 2, 3, 4, 5]), x = a === 2 ? 3 : 2, y = Math.pow(a, x);
  return NUMQ(EONE(a, { cat:"eg-step", key:"st" + a, calc:false, q:`${NW(`(${x}, ${y})`)} is on the graph of ${YE(a)}. Go 1 to the right. How far <b>up</b> do you go to get back to the graph?`, why:() => `The next height is ${NW(`${y} × ${a} = ${y * a}`)}. From ${y} up to ${y * a} is ${y * a - y}.${a === 2 ? " When the multiplier is 2, each step is as big as the height you are at." : ""}` }), [F(y * a - y, { slips:slipL(y * a - y, [[a, `It multiplies by ${a}: ${y} × ${a}. How much more is that than ${y}?`], [y * a, `That is the new height. How far up is it from ${y}?`], [a * a, "Work out the new height first. Then take away the old one."]]) })], "up @0@");
}
/* ---------- what stays the same? ---------- */
function eSame(level){
  const a = pick([2, 3, 5]), c = pick([1, 1, 2]);
  return MC(EONE(a === 5 ? 3 : a, { cat:"eg-same", key:"sm", scn:{ say:{ st0:"?", st1:"?" } }, stepT:{ up:["Read the points", "Compare each height with the one before it."] }, q:`On the graph of ${YE(a === 5 ? 3 : a)}, you keep going 1 to the right. What happens to the height each time?`, opts:(b => [`It is multiplied by ${b}`, `It goes up by ${b}`, `It goes up by ${b * b}`, "It is squared"])(a === 5 ? 3 : a), whys:(b => [null, `From ${b} to ${b * b} is up ${b * b - b}. From ${b * b} to ${b * b * b} is up ${b * b * b - b * b}. The step changes.`, "The step isn’t always the same.", `From ${b * b} to ${b * b * b}: that is × ${b}.`])(a === 5 ? 3 : a), two:true, why:() => { const b = a === 5 ? 3 : a; return `The heights are 1, ${b}, ${b * b}, ${b * b * b}: ${NW(`× ${b}`)} every time. The multiplier is what stays the same.`; } }));
}
/* ---------- which graph is y = 2ˣ? ---------- */
const expMini = (f, lab) => { const W = 150, H = 112, X = x => W / 2 + x * 17, Y = y => 92 - y * 9.4; let d = "", on = false; for(let i = 0; i <= 160; i++){ const x = -4 + i / 20, y = f(x), ok = y <= 8.6 && y >= -1.6; if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; } return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M5 92H145M75 108V6" stroke="#94a3b8" stroke-width="1.6" fill="none"/><path d="M72 ${Y(1).toFixed(1)}h6" stroke="#64748b" stroke-width="1.6"/><text x="68" y="${(Y(1) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#475569">1</text><path d="${d}" fill="none" stroke="${PLN.purple}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
function eWhich(level){
  const b = level === "sweet" ? 2 : pick([2, .5]), G = { up:[x => Math.pow(2, x), "It climbs to the right and flattens towards the axis on the left. It crosses at 1"], dn:[x => Math.pow(.5, x), "It falls to the right and flattens towards the axis. It crosses at 1"], par:[x => x * x, "A parabola with its vertex at the origin"], line:[x => 2 * x, "A straight line through the origin"], lin1:[x => x + 1, "A straight line that crosses at 1"] };
  const ok = b > 1 ? "up" : "dn", no = b > 1 ? ["par", "line", "dn"] : ["up", "par", "line"], W = { par:`That is ${EQN(`${Y_} = ${X2}`)}. When ${X_} = 0, ${NW(`${nmH(b)}<sup>0</sup>`)} is 1, not 0.`, line:`That is ${EQN(`${Y_} = 2${X_}`)}: a straight line adds the same amount each time.`, dn:"That one gets smaller to the right. Multiplying by 2 makes it bigger.", up:`That one gets bigger to the right. Multiplying by ${nmH(b)} makes it smaller.` };
  return MC({ cat:"eg-which", key:"wh" + b, gph:true, two:true, q:`Which is the graph of ${YE(b)}?`, opts:[ok].concat(no).map(k => ({ svg:expMini(G[k][0]), name:G[k][1] })), whys:[null].concat(no.map(k => W[k])), why:() => `It goes through (0, 1), and every 1 to the right is ${NW(mulT(b))}. ${b > 1 ? "To the left it is halved again and again" : "It is halved again and again"}, so it gets close to the ${X_}-axis and never reaches it.` });
}
/* ---------- the axis it never reaches ---------- */
function eAsy(level){
  const a = pick([2, 3]);
  if(level === "sweet") return MC(EONE(a, { cat:"eg-asy", key:"as", start:"join", stop:"join", only:["join"], stepT:{ join:["Look to the left", "Follow the curve to the left. What happens to the heights?"] }, q:`Follow ${YE(a)} to the left: ${X_} = −1, −2, −3 and so on. What happens?`, opts:[`It gets closer and closer to the ${X_}-axis, but never reaches it`, `It reaches the ${X_}-axis at ${X_} = −10`, `It crosses the ${X_}-axis and goes below 0`, `It goes back up again`], whys:[null, `${NW(`${a}<sup>−10</sup>`)} is very small, and still more than 0.`, "Divide a positive number again and again: it is always positive.", "It only gets smaller to the left."], why:() => `Each step to the left divides by ${a}: ${NW(`${nmH(1 / a)}, ${nmH(1 / a / a)}, ${nmH(1 / a / a / a)}`)}… A part of something is never nothing. The ${X_}-axis is its asymptote.` }));
  return MC(EONE(a, { cat:"eg-asy", key:"as2", start:"join", stop:"join", only:["join"], stepT:{ join:["Look to the left", "Follow the curve to the left. Which line does it get close to?"] }, q:`What is the equation of the asymptote of ${YE(a)}?`, opts:[EQN(`${Y_} = 0`), EQN(`${X_} = 0`), EQN(`${Y_} = 1`), "There isn’t one"], whys:[null, `That is the ${Y_}-axis. The graph crosses it, at (0, 1).`, `The graph crosses that height, at (0, 1).`, `Follow the graph to the left. Which line does it get close to?`], two:true, why:() => `On the left the graph gets closer and closer to the ${X_}-axis and never reaches it. Every point on the ${X_}-axis has a height of 0, so its equation is ${EQN(`${Y_} = 0`)}.` }));
}
/* ---------- two bases ---------- */
function eBase(level){
  const [a, b] = pick([[2, 3], [2, 4], [1.5, 3]]), o = { win:[-3, 3, 0, 9], sq:46, sqy:24, fs:12 }, sw = Math.random() < .5, L = sw ? ["B", "A"] : ["A", "B"], pic = gridR(o, [{ R:EXP(a), c:PLN.teal, h:L[0], dx:14, dy:12 }, { R:EXP(b), c:PLN.purple, h:L[1], dx:-13, dy:16 }]);
  return MC({ cat:"eg-base", key:"ba", pic, q:`One graph is ${YE(a)} and the other is ${YE(b)}. Which one is ${YE(b)}?`, opts:[`${L[1]}: at ${NW(`${X_} = 1`)} its height is ${vs(b)}`, `${L[0]}: it is the higher one on the left`, `${L[0]}: at ${NW(`${X_} = 1`)} its height is ${vs(a)}`, `You can’t tell: they both go through (0, 1)`], whys:[null, `It is higher on the left because it is divided by a smaller number each time.`, `Then its base is ${vs(a)}.`, `They do. Look somewhere else as well: at ${X_} = 1.`], why:() => `At ${NW(`${X_} = 1`)} the height is the base itself. ${L[1]} goes through (1, ${vs(b)}). To the left it is divided by ${vs(b)} each time, so it is the lower one there.` });
}
/* ---------- a base less than 1 ---------- */
function eTurn(level){
  const n = pick([2, 3]), f = 1 / n;
  if(level === "mild") return MC(EONE(f, { cat:"eg-turn", key:"tu", q:`${X_} goes up. What happens to ${YE(f)}?`, opts:["It gets smaller, and stays above 0", "It gets smaller, and goes below 0", "It gets bigger", "It stays the same"], whys:[null, `${nmH(f)} of a positive number is always positive.`, `Multiplying by ${nmH(f)} makes a positive number smaller.`, `Only ${EQN(`${Y_} = 1<sup>${X_}</sup>`)} does that.`], two:true, why:() => `Each step to the right multiplies by ${nmH(f)}: ${NW(`1, ${nmH(f)}, ${nmH(f * f)}, ${nmH(f * f * f)}`)}…` }));
  return MC(EONE(f, { cat:"eg-turn", key:"tm" + n, after:true, q:`${YE(f)} is the mirror image of ${YE(n)} in the ${Y_}-axis. Which is another way to write ${YE(f)}?`, opts:[EQN(`${Y_} = ${n}<sup>−${X_}</sup>`), EQN(`${Y_} = −${n}<sup>${X_}</sup>`), EQN(`${Y_} = ${pr("−" + n)}<sup>${X_}</sup>`), EQN(`${Y_} = ${n}${X_}`)], whys:[null, `That is upside down: every height is negative.`, `Try ${X_} = 1: that gives −${n}. ${NW(`${pr(FR(1, n))}<sup>1</sup>`)} is ${FR(1, n)}.`, "That is a straight line."], two:true, why:() => `The mirror changes ${X_} to −${X_}, so the height at 2 is now the height at −2: ${NW(`${pr(FR(1, n))}<sup>2</sup> = ${n}<sup>−2</sup> = ${FR(1, n * n)}`)}.` }));
}
/* ---------- read the equation ---------- */
function eRead(level){
  if(level === "sweet"){ const a = pick([2, 3, 4]), o = { win:[-2, 3, 0, 10], yg:1, sq:52, sqy:22, fs:12 }, pic = gridR(Object.assign({ pts:[[1, a, `(1, ${a})`, PLN.ink, 10, 4]].concat(a < 4 ? [[2, a * a, `(2, ${a * a})`, PLN.ink, a === 3 ? -10 : 10, 4]] : []) }, o), [{ R:EXP(a), c:PLN.purple }]);
    return NUMQ({ cat:"eg-read", key:"rd" + a, calc:false, pic, q:`What is the base of this graph?`, why:() => `Each 1 to the right multiplies by the base. From (0, 1) to (1, ${a}) is × ${a}: ${YE(a)}.` }, [F(a, { slips:slipL(a, [[1, `That is where it crosses the ${Y_}-axis. Every ${EQN(`${Y_} = ${LV("a")}<sup>${X_}</sup>`)} does that.`], [a * a, `That is the height at ${X_} = 2. What is it multiplied by each time?`]]) })], `${Y_} = @0@<sup>${X_}</sup>`); }
  const L = level === "medium" ? [[3, 1], [.5, 1], [2, 3], [1 / 3, 1], [3, 2], [2, 5]] : [[.5, 8], [2, .5], [3, 4], [1.5, 4], [.5, 12], [2, 1.5]], [a, c] = pick(L), R = EXP(a, c), dn = a < 1, x0 = dn ? -1 : c < 1 ? -1 : -2, x1 = dn ? 4 : c >= 3 || a === 3 ? 2 : c < 1 ? 4 : 3, top = Math.max(...[0, 1, 2].map(x => val(R, x))), yg = top > 24 ? 5 : top > 10 ? 2 : 1, Y1 = Math.ceil((top + yg * .6) / yg) * yg, xp = c === 1 ? [2, 1][+(a < 1 && Math.random() < .6 || a === 3)] : 1, P = [xp, val(R, xp)], P2 = c !== 1 || Math.random() < .5 ? [0, c] : null, o = { win:[x0, x1, 0, Y1], yg, sq:250 / (x1 - x0), sqy:230 / (Y1 / yg), fs:12 }, lb = p => ptN(p);
  const pic = gridR(Object.assign({ pts:[[P[0], P[1], plainT(`(${vs(P[0])}, ${nmT(P[1])})`), PLN.ink, dn ? 10 : 11, dn ? -6 : 6]].concat(P2 ? [[0, c, `(0, ${nmT(c)})`, PLN.ink, dn ? 10 : -10, dn ? -6 : -6]] : []) }, o), [{ R, c:PLN.purple }]);
  return EQR({ cat:"eg-read", key:"rq" + a + c, pic, q:`What is the equation of this exponential graph?`, why:() => c === 1 ? `It goes through (0, 1), so there is no number in front. At ${NW(`${X_} = ${P[0]}`)} the height is ${nmH(P[1])}: ${NW(`${LV("a")}${P[0] === 1 ? "" : `<sup>${P[0]}</sup>`} = ${nmH(P[1])}`)}. So ${eqR(R)}.` : `It starts at ${nmH(c)} on the ${Y_}-axis. One step to the right, it is ${nmH(P[1])}: ${NW(`${nmH(P[1])} ÷ ${nmH(c)} = ${nmH(a)}`)}. So ${eqR(R)}.` }, R, [[EXP(P[1], c), `That is the height at ${X_} = ${P[0]}.${c !== 1 ? ` Divide it by the start, ${nmT(c)}.` : P[0] === 2 ? " Which number is squared to make it?" : ""}`], [EXP(a, 1), `The multiplier is right. Where does it start?`], [EXP(1 / a, c), dn ? "That one goes up to the right." : "That one goes down to the right."], [LIN(P[1] - c, c), "That is a straight line through two of the points."]].filter(z => !sameR(z[0], R)));
}
/* ---------- make the graph ---------- */
const BASES = [1 / 3, .5, 2 / 3, 1.5, 2, 2.5, 3, 4];
function eMake(level){
  if(level === "medium"){
    const a = pick([3, .5, 4, 1.5, 1 / 3]), win = [-3, 3, 0, 9], s0 = a === 2 ? 3 : a < 1 ? 3 : .5;
    return MAKEQ({ cat:"eg-make", key:"mk" + a, q:`Make the graph of ${YE(a)}. Drag the purple point.`, why:() => `At ${NW(`${X_} = 1`)} the height is ${NW(`${nmH(a)}<sup>1</sup> = ${nmH(a)}`)}, so the point goes to ${NW(`(1, ${nmH(a)})`)}. (0, 1) never moves.` }, { win, sq:48, sqy:26, fs:12, pts:[[0, 1, "", PLN.ink]] }, {
      st:{ a:s0 }, hs:[HA(BASES)], good:{ a }, R:st => EXP(st.a), ans:[{ R:EXP(a) }], tell:st => `The point: ${NW(`(1, ${nmH(st.a)})`)}`, chk:st => eqvR(st.a, a) || (eqvR(st.a, 1 / a) ? "That is its mirror image: it goes the other way." : `At ${X_} = 1 your graph is at ${nmT(st.a)}.`) });
  }
  const [c, a, x] = pick([[3, 2, 2], [8, .5, 2], [2, 3, 1], [4, 1.5, 2], [6, .5, 1], [1, 3, 2], [9, 1 / 3, 1], [5, 2, 1]]), y = val(EXP(a, c), x), dn = a < 1, top = Math.max(c, y), yg = top > 10 ? 2 : 1, Y1 = Math.ceil(top / yg + 1) * yg, st0 = dn ? { c:2, a:1.5 } : { c:Math.min(c + 3, Y1 - yg), a:.5 }, cs = xsOf(Math.round(Y1), 1), G = EXP(a, c), W = pick(["pts", "story"]);
  const q = W === "pts" ? `Make the exponential graph that goes through ${NW(`(0, ${c})`)} and ${NW(`(${x}, ${nmH(y)})`)}. Drag both points.` : `Make the graph: it starts at ${c} when ${NW(`${X_} = 0`)}, and is ${dn ? `${a === .5 ? "halved" : `multiplied by ${nmH(a)}`}` : a === 2 ? "doubled" : `multiplied by ${nmH(a)}`} for every 1 to the right. Drag both points.`;
  return MAKEQ({ cat:"eg-make", key:"mk2" + W, q, why:() => `The start is ${c}. ${W === "pts" && x > 1 ? `From ${c} to ${nmH(y)} is two equal multiplications: ${NW(`${nmH(y)} ÷ ${c} = ${nmH(y / c)}`)}, and that is ${NW(`${nmH(a)} × ${nmH(a)}`)}. ` : `The multiplier is ${nmH(a)}. `}So at ${NW(`${X_} = 1`)} the height is ${NW(`${c} × ${nmH(a)} = ${nmH(c * a)}`)}: ${eqR(G)}.` }, { win:[-1, 4, 0, Y1], yg, sq:56, sqy:Math.min(26, 250 / (Y1 / yg)), fs:12, pts:W === "pts" ? [[0, c, "", PLN.num], [x, y, "", PLN.num]] : [] }, {
    st:st0, hs:[HS(cs), Object.assign(HA([1 / 3, .5, 1.5, 2, 3]), { short:"At x = 1" })], good:{ a, c }, R:st => EXP(st.a, st.c), ans:[{ R:G }], tell:st => `Start: ${NW(`(0, ${nmH(st.c)})`)} &nbsp; Multiplier: ${NW(mulT(st.a))}`, chk:st => { const A = eqvR(st.a, a), C = st.c === c; return A && C || (C ? `The start is right. ${st.a > 1 === a > 1 ? "Check the multiplier." : `It should go ${a > 1 ? "up" : "down"} to the right.`}` : A ? `The multiplier is right. Where does it start?` : `Put the start in place first: (0, ${c}).`); } });
}
/* ---------- plot it ---------- */
function ePlot(level){
  const [a, c, xs] = pick(level === "medium" ? [[2, 1, [-1, 0, 1, 2, 3]], [.5, 1, [-3, -2, -1, 0, 1]], [2, 2, [-2, -1, 0, 1, 2]]] : [[.5, 4, [-1, 0, 1, 2, 3]], [2, .5, [0, 1, 2, 3, 4]], [.5, 2, [-2, -1, 0, 1, 2]]]), R = EXP(a, c), P = xs.map(x => [x, val(R, x)]), set = P.map(p => p.join()), win = [-3, 4, 0, 9];
  const chk = ps => { const bad = ps.filter(p => Math.abs(p[1] - val(R, p[0])) > 1e-9), un = new Set(ps.map(p => p[0])); if(un.size < ps.length) return { nudge:`Each point needs its own ${X_}.` }; if(!bad.length) return true; const b = bad[0]; return bad.length > 2 ? `Work out ${Y_} for each ${X_} first.` : b[0] === 0 && b[1] === 0 ? `When ${X_} = 0, ${NW(`${nmH(a)}<sup>0</sup>`)} is 1, not 0.` : `Check ${NW(`${X_} = ${vs(b[0])}`)}: ${NW(`${putIn(R, b[0])} = ${nmH(val(R, b[0]))}`)}.`; };
  return PLOTQ({ cat:"eg-plot", key:"pl" + a + c, q:`Plot ${eqR(R)}. Put a point at ${NW(`${X_} = ${xs.map(x => vs(x)).join(", ")}`)}.`, why:() => `The points are ${P.map(p => ptN(p)).join(", ")}. Each one to the right is ${NW(mulT(a))}.` }, { win, sq:46, sqy:27, fs:12, snap:[1, .5] }, 5, chk, P, { join:"curve", ansDraw:(g, line) => curveP(R, win).map(L => line(L, PLN.green, "7 6")).join("") });
}
/* ---------- doubling times ---------- */
function eDbl(level){
  const D = AM.DBL, id = pick(["cells", "cells", "town"]), z = D[id], c = pick(z.c), T = z.T, n = level === "sweet" ? pick([2, 3]) : level === "mild" ? 5 : pick([5, 6]), q = { tab:3, kind:"double", id, c, T, u:z.u }, y = c * Math.pow(2, n), mod = (o) => AQ(q, Object.assign({ start:"run", stop:"run", only:["run"], only2:["run", "eight", "rule"], view:VE.dbl }, o));
  if(level === "sweet") return NUMQ(mod({ cat:"eg-dbl", key:"d" + id, scn:{ say:Object.fromEntries([1, 2, 3, 4].filter(i => i >= n).map(i => ["v" + i, "?"])) }, q:`${z.say(c)} How many ${z.y.n} are there after ${vs(n * T)} ${z.u}?`, why:() => `${vs(n * T)} ${z.u} is ${wordN(n)} doublings: ${NW(Array.from({ length:n + 1 }, (_, i) => vs(c * Math.pow(2, i))).join(" → "))}.` }), [F(y, { unit:z.y.s, slips:slipL(y, [[c * 2 * n, `Each doubling doubles what is there <b>then</b>. Go one step at a time.`], [c * 2, `That is after ${T} ${z.u}.`], [c * Math.pow(2, n - 1), "Count the doublings again."], [c + n * c, "That adds the start each time. Doubling makes a bigger step each time."]]) })], "@0@");
  return NUMQ(mod({ cat:"eg-dbl", key:"dt" + id, q:`${z.say(c)} How long until there are ${vs(y)}?`, why:() => `${NW(`${vs(y)} ÷ ${vs(c)} = ${vs(Math.pow(2, n))}`)}, and ${NW(`${vs(Math.pow(2, n))} = 2<sup>${n}</sup>`)}: that is ${wordN(n)} doublings. ${NW(`${n} × ${T} = ${vs(n * T)}`)} ${z.u}.` }), [F(n * T, { unit:z.u, slips:slipL(n * T, [[Math.pow(2, n) * T, `${vs(Math.pow(2, n))} times as many isn’t ${vs(Math.pow(2, n))} doublings. How many 2s multiply to make ${vs(Math.pow(2, n))}?`], [n, `That is how many doublings. Each one takes ${T} ${z.u}.`], [(n - 1) * T, "Count the doublings again."], [Math.pow(2, n) / 2 * T, "Don’t halve it. Count how many times it doubles."]]) })], "@0@");
}
/* ---------- half-lives ---------- */
function eHalf(level){
  const D = AM.DBL, id = pick(["iodine", "med"]), z = D[id], T = z.T, n = level === "mild" ? pick([2, 3]) : pick([3, 4]), c = level === "mild" ? pick(z.c.filter(v => isInt(v / Math.pow(2, n)))) : pick(z.c), q = { tab:3, kind:"half", id, c, T, u:z.u }, y = c / Math.pow(2, n), mod = o => AQ(q, Object.assign({ start:"run", stop:"run", only:["run"], only2:["run", "part", "rule"], view:VE.half, scn:{ say:Object.fromEntries([1, 2, 3, 4].filter(i => i >= n).map(i => ["v" + i, "?"])) }, }, o)), N = Math.pow(2, n);
  if(level === "mild") return NUMQ(mod({ cat:"eg-half", key:"h" + id, q:`${z.say(c)} How much is left after ${vs(n * T)} ${z.u}?`, why:() => `${vs(n * T)} ${z.u} is ${wordN(n)} halvings: ${NW(Array.from({ length:n + 1 }, (_, i) => vs(c / Math.pow(2, i))).join(" → "))}.` }), [F(y, { unit:"mg", slips:slipL(y, [[0, "Half goes, then half of what is left. That never uses it all up."], [c / (2 * n), `Halve it ${wordN(n)} times: don’t divide by ${2 * n}.`], [c / 2, `That is after ${T} ${z.u}.`], [c - y, "That is how much is gone."]]) })], "@0@");
  if(level === "medium") return MC(mod({ cat:"eg-half", key:"hf" + id, q:`Half of ${id === "iodine" ? "some iodine-131" : "the caffeine from a drink"} is gone after every ${T} ${z.u}. What part of it is left after ${vs(n * T)} ${z.u}?`, opts:[`${FR(1, N)}`, `${FR(1, 2 * n)}`, `${FR(1, n)}`, "None of it"], whys:[null, `It is halved ${wordN(n)} times: multiply the halves, don’t add them.`, `Each halving is ${NW("× ½")}. Multiply ${wordN(n)} of them.`, "Half of something is never nothing."], two:true, why:() => `${vs(n * T)} ${z.u} is ${wordN(n)} halvings: ${NW(Array.from({ length:n }, () => "½").join(" × ") + ` = ${FR(1, N)}`)}.` }));
  return NUMQ(mod({ cat:"eg-half", key:"ha" + id, q:`Half of ${id === "iodine" ? "a sample of iodine-131" : "the caffeine from a drink"} is gone after every ${T} ${z.u}. ${FR(1, N)} of it is left. How long has it been?`, why:() => `${NW(`${FR(1, N)} = ${Array.from({ length:n }, () => "½").join(" × ")}`)}: that is ${wordN(n)} halvings. ${NW(`${n} × ${T} = ${vs(n * T)}`)} ${z.u}.` }), [F(n * T, { unit:z.u, slips:slipL(n * T, [[N * T, `${FR(1, N)} isn’t ${N} halvings. How many halves multiply to make it?`], [n, `That is how many halvings. Each one takes ${T} ${z.u}.`], [N / 2 * T, "Count how many times it was halved."]]) })], "@0@");
}
/* ---------- the pond ---------- */
function ePond(level){
  const N = pick([20, 25, 30]), k = level === "sweet" ? 1 : 2;
  return NUMQ(AQ({ tab:3, kind:"pond", id:"pond", N }, { cat:"eg-pond", key:"pond", start:"riddle", stop:"riddle", only:["riddle"], stepT:{ riddle:["The last day", "The whole pond is covered. What was it like one day earlier?"] }, only2:["half", "back", "fwd", "two", "rule"], view:VE.pond, calc:false, q:`Lilies on a pond cover twice as much water every day. On day ${N} the whole pond is covered. On which day was ${k === 1 ? "half" : "a quarter"} of it covered?`, why:() => `Go back one day at a time. The day before it was all covered, half was: day ${N - 1}.${k === 2 ? ` The day before that, a quarter: day ${N - 2}.` : ""}` }), [F(N - k, { slips:slipL(N - k, [[N / 2, "That is half the time. It doubles every day: go back one day from full."], [N / 4, "That is a quarter of the time. Go back one day from full, then one more."], [N - 1, "On that day half of it was covered. Go back one more day."]]) })], "day @0@");
}
/* ---------- a story to an equation ---------- */
const EST = [
  { id:"bug", say:"A dish has 50 bacteria in it. The number doubles every hour.", x:"hours", y:"the number of bacteria", R:EXP(2, 50) }, { id:"post", say:"5 people post a photo. Every day, 3 times as many people post it as the day before.", x:"days", y:"the number of people who post it that day", R:EXP(3, 5) }, { id:"tea", say:"A patient has 400 mg of a medicine. Every hour, half of what is left is used up.", x:"hours", y:"the milligrams that are left", R:EXP(.5, 400) },
  { id:"note", say:"The lowest A on a piano has a pitch of 27.5 Hz. The pitch doubles with every octave.", x:"octaves", y:"the pitch in hertz", R:EXP(2, 27.5) }, { id:"cup", say:"81 teams start a competition. Only a third of the teams go through to each new round.", x:"rounds", y:"the number of teams left", R:EXP(1 / 3, 81) }, { id:"fold", say:"A sheet of card is 0.5 mm thick. It is folded in half again and again.", x:"folds", y:"the thickness in millimetres", R:EXP(2, .5) }
];
function eStory(level){
  const z = pick(EST), R = z.R, a = R.a, c = R.c;
  return EQR({ cat:"eg-story", key:"es" + z.id, q:`${z.say} Let ${X_} be the number of ${z.x} and ${Y_} ${z.y}. What is the equation?`, why:() => `The start is ${vs(c)}, and it is ${NW(mulT(a))} once for every 1 that ${X_} goes up. So ${X_} is the index: ${eqR(R)}.` }, R, [[EXP(c, a), "The start and the multiplier are the wrong way round. What is it multiplied by each time?"], [LIN(r10(a * c), 0), "That multiplies by x. It has to be multiplied again for each one, so x is the index."], [LIN(a, c), "That adds the same amount each time. This one multiplies."], [EXP(a, 1), "Don’t forget the start: where is it when x = 0?"], [EXP(1 / a, c), a < 1 ? "That one grows. This one gets smaller." : "That one gets smaller. This one grows."], [QUA(a, c), "The index has to be x, not 2."], [LIN(r10(a * c - c), c), "That adds the same amount each time. This one multiplies."]].filter(z => !sameR(z[0], R)));
}
/* ---------- what does this number mean? ---------- */
function eMean(level){
  const up = Math.random() < .6, p = up ? pick([4, 5, 10, 20]) : pick([10, 20, 15]), a = r6(1 + (up ? 1 : -1) * p / 100), c = up ? pick([500, 2000]) : pick([20000, 800]), k = pick(["a", "a", "c"]), thing = up ? "money in an account" : c > 1000 ? "value of a car" : "value of a phone", E = eqR(EXP(a, c, true));
  return MC({ cat:"eg-mean", key:"mn" + k, q:`The ${thing} after ${X_} years is ${E} dollars. What does the ${k === "a" ? vs(a) : vs(c)} tell you?`, opts:k === "a" ? [`It ${up ? "grows" : "drops"} by ${p}% every year`, `It ${up ? "grows" : "drops"} by ${vs(up ? a : r6(100 * a))}% every year`, `It ${up ? "grows" : "drops"} by ${money(a)} every year`, `It is worth ${money(a)} at the start`] : [`It is worth ${money(c)} at the start`, `It ${up ? "grows" : "drops"} by ${money(c)} every year`, `It is worth ${money(c)} after 1 year`, `The most it can be worth is ${money(c)}`].slice(0, up ? 4 : 3),
    whys:k === "a" ? [null, up ? `${NW(`× ${vs(a)}`)} keeps all of it (1) and adds ${vs(r6(a - 1))} of it: that is ${p}%.` : `${NW(`× ${vs(a)}`)} keeps ${vs(r6(a * 100))}% of it. How much has gone?`, "It is multiplied by this number, not added.", `Put ${X_} = 0: the start is ${money(c)}.`] : [null, "The start is there once. The multiplier is what happens every year.", `After 1 year it is ${NW(`${vs(c)} × ${vs(a)} = ${vs(r6(c * a))}`)}.`, "It keeps growing."], why:() => k === "a" ? `${NW(`${vs(a)} = ${up ? `1 + ${vs(p / 100)}` : `1 − ${vs(p / 100)}`}`)}: ${up ? `all of it, and ${p}% more` : `all of it, less ${p}%`}, every year.` : `When ${X_} = 0, ${NW(`${vs(a)}<sup>0</sup> = 1`)}, so ${Y_} = ${vs(c)}.` });
}
/* ---------- when does it stop making sense? ---------- */
const ESTOP = [
  ["Paper is 0.1 mm thick, and every fold doubles that. After 10 folds the equation says about 10 cm. After 42 folds it says more than the distance to the Moon.", "You can’t fold paper that many times: it gets too small and too thick", [["The equation must be wrong from the first fold", "Every fold does double it. The equation is right for the folds you can make."], ["The equation should add 0.1 mm for each fold", "A fold doubles every layer that is there."], ["It would work with a big enough sheet of paper", "The world record is 12 folds, with a very long, thin sheet."]]],
  ["Half of the caffeine in the body is gone after every 5 hours. The equation never gets to 0.", "After a few days there is too little left to matter", [["So the caffeine stays in the body for ever", "The equation goes on for ever. A tiny part of a milligram doesn’t matter to a body."], ["So the equation is wrong from the start", "It fits well for the first day."], ["So it must go below 0 after a while", "Half of a positive number is always positive."]]],
  ["A town of 5000 people grows by 2% a year, so it doubles about every 35 years. For 350 years from now the equation says about 5 million people.", "It could only happen if there were enough water, food and room for them", [["It will happen, because the equation says so", "An equation only says what happens if nothing changes."], ["The town will grow by 100 people every year", "Only in the first year. After that it is 2% of a bigger number."], ["2% is too small to make a difference", "Ten doublings make it about 1000 times as big."]]]
];
function eStop(level){
  const i = rnd(0, 2), [q, a, W] = ESTOP[i];
  return MC({ cat:"eg-stop", key:"stop" + i, q:`${q} What does that tell you?`, opts:[a, ...W.map(z => z[0])], whys:[null, ...W.map(z => z[1])], why:() => "A model is only good while the multiplier can stay the same. Ask what would have to be true." });
}
/* ---------- a long way ahead ---------- */
function eFar(level){
  if(Math.random() < .5) return MC({ cat:"eg-far", key:"far20", q:`${NW("2<sup>10</sup>")} is about a thousand. About how big is ${NW("2<sup>20</sup>")}?`, opts:["About a million", "About two thousand", "About ten thousand", "About a hundred thousand"], whys:[null, "That is double. Ten more doublings make it a thousand times as big again.", "Ten more doublings don’t multiply it by 10.", "Ten more doublings multiply it by a thousand."], two:true, why:() => `${NW("2<sup>20</sup> = 2<sup>10</sup> × 2<sup>10</sup>")}: about ${NW("1000 × 1000")}. Every ten doublings make it about a thousand times as big.` });
  const n = pick([3, 4, 5]);
  return NUMQ({ cat:"eg-far", key:"farx", calc:false, q:`${NW(`2<sup>10</sup> = 1024`)}. Use that to find ${NW(`2<sup>${10 + (n === 5 ? 2 : n === 4 ? -2 : 1)}</sup>`)}.`, why:() => n === 5 ? `Two more doublings: ${NW("1024 → 2048 → 4096")}.` : n === 4 ? `Two steps back: ${NW("1024 → 512 → 256")}.` : `One more doubling: ${NW("1024 × 2 = 2048")}.` }, [F(n === 5 ? 4096 : n === 4 ? 256 : 2048, { slips:slipL(n === 5 ? 4096 : n === 4 ? 256 : 2048, [[1024 + (n === 5 ? 4 : n === 4 ? -4 : 2), "Each step doubles or halves it. It doesn’t add 2."], [1024 + (n === 5 ? 2 : n === 4 ? -2 : 1), "The index changes by that much, not the answer."], [n === 5 ? 2048 : n === 4 ? 512 : 4096, "Count the steps."]]) })], "@0@");
}
/* ---------- which index? ---------- */
function eSolve(level){
  const [a, y, x] = pick([[2, 32, 5], [2, 64, 6], [3, 81, 4], [5, 125, 3], [2, 1 / 8, -3], [3, 1 / 9, -2], [2, 1 / 4, -2], [.5, 8, -3], [10, 10000, 4], [10, .01, -2]]);
  return NUMQ({ cat:"eg-solve", key:"so" + a + x, calc:false, q:`For which ${X_} is ${NW(`${PW(a, X_)} = ${nmH(y)}`)}?`, why:() => a === .5 ? `${NW(`${pr(FR(1, 2))}<sup>−3</sup> = 2<sup>3</sup> = 8`)}: to go up on this graph, go left.` : x > 0 ? `Count the multiplications: ${NW(`${mulS(a, x)} = ${nmH(y)}`)}.` : `Start at 1, where ${X_} = 0, and divide by ${a} ${wordN(-x)} times: ${NW(Array.from({ length:-x + 1 }, (_, i) => nmH(r10(Math.pow(a, -i)))).join(" → "))}.` }, [F(x, { neg:true, slips:slipL(x, [[r10(y / a), a === .5 ? "Try it: is that a power that gives 8?" : `That is ${nmT(y)} ÷ ${a}. How many times is ${a} multiplied?`], [-x, a === .5 ? `${NW(`${pr(FR(1, 2))}<sup>3</sup>`)} is ${FR(1, 8)}. You need 8.` : "Which way from 0? An answer more than 1 needs a positive index here, and one less than 1 needs a negative index."], [x + 1, "Count again."], [x - 1, "Count again."]]) })], `${X_} = @0@`);
}
/* ---------- spot the mistake ---------- */
const EMIS = {
  mild:[[`${NW("2<sup>3</sup> = 6")}, because ${NW("2 × 3 = 6")}.`, "It is 2 × 2 × 2 = 8. The 3 says how many 2s", [["That’s right", "Three 2s multiplied: 2 × 2 is 4, and 4 × 2 is 8."], ["It is 9, because 3 × 3 = 9", "That is 3<sup>2</sup>. The base is 2."]], "The index counts the multiplications. 2 + 2 + 2 is 6, but 2 × 2 × 2 is 8."],
    [`${NW("5<sup>0</sup> = 0")}, because you multiply by nothing.`, "It is 1. Go back one from 5: 5 ÷ 5 = 1", [["That’s right", "5<sup>2</sup> = 25, 5<sup>1</sup> = 5. Going back one divides by 5."], ["It is 5, because nothing changes", "5<sup>1</sup> is 5. Go back one more."]], "25, 5, 1: every step back divides by 5. So the graph goes through (0, 1), not the origin."],
    [`${NW("2<sup>−3</sup> = −8")}, because the index is negative.`, `It is ${FR(1, 8)}. A negative index means divide`, [["That’s right", "Look at the graph on the left: is it ever below the axis?"], ["It is −6", "Dividing 1 by 2 again and again never makes a negative number."]], `1 ÷ 2 ÷ 2 ÷ 2 = ${FR(1, 8)}. The graph of ${EQN(`${Y_} = 2<sup>${X_}</sup>`)} is above the axis everywhere.`]],
  medium:[[`${EQN(`${Y_} = 3 × 2<sup>${X_}</sup>`)} is the same as ${EQN(`${Y_} = 6<sup>${X_}</sup>`)}.`, "At x = 2 the first is 12 and the second is 36: do the power first", [["That’s right: 3 × 2 = 6", `Only the 2 is multiplied again and again. Try ${X_} = 2.`], ["They only match at x = 0", `At ${X_} = 0 they are 3 and 1. They match at ${X_} = 1.`]], `The index belongs to the 2 only. ${NW("3 × 2<sup>2</sup> = 3 × 4 = 12")}, but ${NW("6<sup>2</sup> = 36")}.`],
    [`${EQN(`${Y_} = ${pr(FR(1, 2))}<sup>${X_}</sup>`)} keeps getting smaller, so it goes below 0.`, "Half of a positive number is always positive, so it never does", [["That’s right, after a very long time", "Halve 1 ten times: about 0.001. It is still more than 0."], ["It reaches 0 and stops there", "Halve the last number that isn’t 0. You don’t get 0."]], `It gets as close to the ${X_}-axis as you like, and never gets there: the axis is its asymptote.`]],
  spicy:[["10% off, and then 10% off again, is 20% off.", "It is 19% off: 0.9 × 0.9 = 0.81 is left", [["That’s right: 10 + 10 = 20", "The second 10% is taken from a smaller amount."], ["It is 21% off", "1.1 × 1.1 = 1.21 is for 10% more, twice."]], "The multiplier is 0.9 both times. Multiply: 81% of it is left."],
    ["It takes 10 hours to go from 1 to 1000 by doubling, so it takes 20 hours to get to 2000.", "It only takes about 11 hours: one more doubling", [["That’s right: twice as many takes twice as long", "Doubling is one more step, not ten more."], ["It takes 15 hours", "From 1000 to 2000 is a single doubling."]], "Every doubling takes the same time, however many there are already. In 20 hours there would be about a million."],
    [`${EQN(`${Y_} = 2<sup>${X_}</sup>`)} is so steep that it never gets to ${NW(`${X_} = 100`)}.`, `There is a point for every ${X_}: 2<sup>100</sup> is just a very big number`, [["That’s right: it goes straight up in the end", "Multiply by 2 a hundred times. You can do that."], [`It gets to ${X_} = 100, but no further`, `You can always multiply by 2 once more.`]], "It gets steeper and steeper, and still goes further across. No exponential graph ever goes straight up."]]
};
function eMis(level){
  const [c, a, W, why] = pick(EMIS[level] || EMIS.mild), who = pick(PEOPLE);
  return MC({ cat:"eg-mis", key:"mis" + c.length, q:`${CLAIM(who, `“${c}”`)}<br>What would you say to ${who}?`, opts:[a, ...W.map(z => z[0])], whys:[null, ...W.map(z => z[1])], why:() => why });
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, going down, other starts, the first mistakes; Medium,
   make the graph, and read it without the steps; Spicy, two
   relationships at once, where a model stops, and working backwards.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof rTab === "function") PLANS_Q.wr = {
  sweet:[L_(rTab, "exp"), rStory, L_(rTab, "lin"), rNext, rGraph, L_(rTab, "quad"), rEqn, rBig, rSort, rOdd],
  mild:[rTab, rStory, rNext, rEqn, rPct, rGraph, rWhich, rThree, ANY(rDbl, rOdd), rMis],
  medium:[rTab, rWhich, rStory, rGraph, rFill, rThree, rEqn, rDbl, ANY(rSort, rOdd), rMis],
  spicy:[L_(rTab, "none"), rMatch, rEqn, rBack, rStory, rCmp, rGraph, rShape, rStop, rMis]
};
if(typeof eVal === "function") PLANS_Q.eg = {
  sweet:[eSame, eVal, eZero, eStep, eWhich, eDbl, eTab, ePond, eRead, eAsy],
  mild:[eVal, eNeg, eZero, eTab, eAsy, eHalf, eBase, ePond, eTurn, eMis],
  medium:[ePlot, eVal, eMake, eRead, eHalf, eStory, eTurn, eMean, eDbl, eMis],
  spicy:[eMake, eSolve, eRead, eHalf, ePlot, eVal, eFar, eStory, eStop, eMis]
};
if(typeof pTile === "function") PLANS_Q.pb = {
  sweet:[pTile, pSide, pDraw, ANY(pVal, pOn), pBoth, pPick, ANY(pDbl, pSame), pFeat, pRead, pLift],
  mild:[ANY(pTile, pDraw), pHalf, pVal, pTwo, pCon, ANY(pStretch, pWide), pXint, ANY(pRead, pLift), pBall, pMis],
  medium:[pMake, pXint, pPlot, pRead, pK, pBrake, pFeat, pThrow, ANY(pSame, pDbl, pLess, pTwo, pHalf), pMis],
  spicy:[pMake, pK, pXint, pSum, pPlot, pBrake, pLine, pBridge, pStop, pMis]
};
if(typeof oNext === "function") PLANS_Q.om = {
  sweet:[oLead, L_(oNext, "line"), L_(oNext, "all"), oRule, oHalf, L_(oNext, "front"), oWhy, oGraph, oMult, oBack],
  mild:[oMult, oLead, oRule, oBack, oFull, oDblT, oSort, oCure, oHalf, oMis],
  medium:[oMake, oCure, oEqn, oSlow, oPlan, oDie, oFull, oMean, oBend, oMis],
  spicy:[oPlan, oCatch, oBuy, oEqn, oFull, oBend, oSlow, oCure, oGraph, oMis]
};
if(typeof xInt === "function") PLANS_Q.mx = { sweet:[xCoin, xIndex, xCube], mild:[xInt, xCoin, xIndex, xCar], medium:[xMeet, xArea, xPizza, xInt, xCar], spicy:[xMeet, xArea, xCube, xInt, xPizza] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["wr", "pb", "eg", "mx", "om", "pb", "eg", "wr", "mx", "om"], mild:["eg", "pb", "wr", "mx", "om", "eg", "mx", "pb", "om", "wr"], medium:["pb", "eg", "mx", "om", "wr", "mx", "pb", "eg", "mx", "om"], spicy:["mx", "eg", "pb", "mx", "om", "wr", "mx", "eg", "mx", "pb"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__NLQ_DEBUG__) console.error(e); } } return last; };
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
const DROPS = new Set(["pred", "guess", "vote", "vote2", "live", "riddle", "gone", "same", "shape", "what", "half"]);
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
  S.q = it.mq; S.R = E.derive(it.mq); Object.assign(S, TRANSIENT, { votes:{} }, it.live ? { live:Object.assign({}, it.live) } : {});
  E.buildSteps();
  if(it.extra) it.extra.forEach(x => { E.IDX[x.id] = E.ST.length; E.ST.push(Object.assign({ w:[], tip:"", dur:1500 }, x)); });
  /* once it is checked, the tool's own questions are answered */
  if(it.settled) E.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
  if(it.live) E.ST.forEach(s => { s.hands = false; });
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
  if(s.t === "form") return markForm(it, s);
  if(s.t === "make") return markMake(it, s);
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
  if(s.join === "curve"){ const P = from.concat(s.pts).sort((a, b) => a[0] - b[0]); if(P.length > 1) h += line(smooth(P), c); }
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
  if(s.t === "make") return makeHTML(s);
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
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `${eqnKeys(s)}`);
  const nf = s.fields.some(f => f.frac) && !lock;
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "make" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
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
    inp.addEventListener("input", () => { if(s.t === "eqn") tidyEqn(inp); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  if(s.t === "make" && !isDone(s)) bindMake(s);
  if(s.t === "eqn" && !isDone(s)) bindEqn(s);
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
  "wr-table":"What stays the same? (a table)", "wr-story":"Which relationship is the story?", "wr-graph":"Which relationship is the graph?", "wr-eqn":"Which relationship is the equation?", "wr-next":"What comes next?", "wr-big":"Which one is bigger in the end?", "wr-pct":"A percentage of what is there now", "wr-sort":"Sort by what stays the same", "wr-odd":"The odd one out", "wr-which":"Which graph tells the story?", "wr-three":"2x, x² and 2ˣ", "wr-dbl":"Double x, and…?", "wr-match":"Two points, three relationships", "wr-fill":"Finish the table", "wr-back":"Work backwards", "wr-cmp":"Compare x² and 2ˣ", "wr-shape":"Formulas from earlier topics", "wr-stop":"When does it stop making sense?", "wr-mis":"Spot the mistake (which relationship?)",
  "eg-val":"A value of an exponential", "eg-zero":"Where it crosses the y-axis", "eg-neg":"Back down the list: zero and negative indices", "eg-tab":"Finish a table of values (exponential)", "eg-step":"One step along the graph", "eg-same":"What stays the same? (exponential)", "eg-which":"Which graph is it?", "eg-asy":"The axis it never reaches", "eg-base":"Two bases", "eg-turn":"A base less than 1", "eg-read":"Read the equation from the graph (exponential)", "eg-make":"Make the graph (exponential)", "eg-plot":"Plot the graph (exponential)", "eg-dbl":"Doubling times", "eg-half":"Half-lives", "eg-pond":"The lily pond", "eg-story":"An exponential equation for a story", "eg-mean":"What does this number mean? (exponential)", "eg-stop":"When does it stop making sense? (exponential)", "eg-far":"A long way ahead", "eg-solve":"Which index?", "eg-mis":"Spot the mistake (exponential)",
  "pb-tile":"The next border of a square", "pb-side":"A square on the number line", "pb-draw":"What does the dot draw?", "pb-half":"A side less than 1", "pb-two":"2x² or (2x)²?", "pb-less":"When is x² less than x?", "pb-val":"A value of a quadratic", "pb-both":"The same on both sides", "pb-pick":"Which parabola is it?", "pb-dbl":"Double x, and…? (quadratic)", "pb-feat":"What can you see? (features of a parabola)", "pb-read":"Read the equation from the graph (parabola)", "pb-lift":"Move it up or down", "pb-on":"Is the point on the parabola?", "pb-con":"Concave up or concave down?", "pb-wide":"Wide or narrow?", "pb-xint":"Where it crosses the x-axis", "pb-str":"Stretch every height", "pb-same":"What stays the same? (quadratic)", "pb-make":"Make the graph (parabola)", "pb-plot":"Plot the graph (parabola)", "pb-k":"An equation from points", "pb-brake":"Braking distances", "pb-ball":"A falling ball", "pb-throw":"Over the fence?", "pb-bridge":"A bridge", "pb-line":"Where is it this high?", "pb-sum":"Add the odd numbers", "pb-stop":"When does it stop making sense? (quadratic)", "pb-mis":"Spot the mistake (parabolas)",
  "om-next":"The next day", "om-lead":"Which town is ahead?", "om-half":"When was it half of the town?", "om-rule":"From a rule to an equation", "om-why":"Why does it grow so fast?", "om-mult":"What is it multiplied by each day?", "om-sort":"Which kind of relationship? (outbreak)", "om-graph":"Which graph? (outbreak)", "om-back":"How many days ago?", "om-full":"When has it reached everyone?", "om-dbl":"It doubles every few days", "om-cure":"Does it keep up?", "om-plan":"Make a plan", "om-make":"Make the graph (outbreak)", "om-eqn":"An equation for an outbreak", "om-slow":"Slow it down", "om-die":"Fewer and fewer", "om-mean":"What does this number mean? (outbreak)", "om-plans":"Two plans", "om-buy":"Twice as many", "om-bend":"Why it has to bend", "om-mis":"Spot the mistake (outbreak)",
  "mx-int":"Simple or compound interest?", "mx-area":"The biggest rectangle", "mx-meet":"Where a line meets a curve", "mx-coin":"Chance, again and again", "mx-cube":"Twice as wide: length, area and volume", "mx-index":"An index law on the graph", "mx-pizza":"Which is the better value?", "mx-car":"A car that loses value"
};
const DESC = {
  wr:{ sweet:"Take away, then divide. What stays the same? Stories, tables and graphs that go up. The teaching tool’s board beside.",
    mild:"Going down, a percentage of what is there now, and the first mistakes. The board beside.",
    medium:"Choose the graph, finish a table, and say what doubling does. The steps on request.",
    spicy:"None of the three, two points that aren’t enough, and work backwards. The steps come only after you check." },
  eg:{ sweet:"Go up by multiplying, the point every graph shares, and the axis none of them reaches. The teaching tool’s board beside.",
    mild:"Zero and negative indices, bases less than 1, and the first half-lives. The board beside.",
    medium:"Plot a graph, make one by dragging, and turn a story into an equation. The steps on request.",
    spicy:"Make a graph from two points, find the index, and say where a model stops. The steps come only after you check." },
  pb:{ sweet:"Squares that grow, the curve their areas draw, the same on both sides, and a parabola that moves up and down. The teaching tool’s board beside.",
    mild:"A side less than 1, two squares, and where the curve crosses the axis. The board beside.",
    medium:"Make a parabola by dragging it, plot one, and use one for brakes and balls. The steps on request.",
    spicy:"An equation from two facts, a bridge, and add up the odd numbers. The steps come only after you check." },
  om:{ sweet:"Three towns, three ways to spread. What happens the next day, and who is ahead in the end? The teaching tool’s board beside.",
    mild:"Find the multiplier, work backwards, and see when it reaches everyone. The board beside.",
    medium:"Make a plan that keeps up, write the equation, and slow it down. The steps on request.",
    spicy:"Two plans to compare, twice as many doses, and why every outbreak has to bend. The steps come only after you check." },
  mix:{ sweet:"Parabolas, exponential graphs, outbreaks, and which is which. The teaching tools’ boards beside.",
    mild:"The same mix, with negative indices, interest and the first mistakes. The boards beside.",
    medium:"Make a graph, meet a line with a curve, and find the biggest rectangle. The steps on request.",
    spicy:"All four papers and earlier topics together. The steps come only after you check." }
};
const SUB = { wr:"Ten questions about linear, quadratic and exponential relationships. Every answer needs its reason.", eg:"Ten questions about exponential graphs, doubling times and half-lives.", pb:"Ten questions about parabolas: their shape, their equations, and where you find them.", om:"Ten missions in made-up towns, with zombies and a viral video.", mix:"Ten questions from all four papers, and some from earlier topics." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.nonlinearQuiz.calc";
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
window.__NLQ__ = { R_:REL, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
