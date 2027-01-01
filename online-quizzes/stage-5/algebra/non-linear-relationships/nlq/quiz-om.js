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
ENG.ob = (function(HOOK){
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
  const STORE = "mmt.outbreak.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Three towns", 2:"Find the rule", 3:"Keep up", 4:"Slow it down", 5:"It has to bend" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", story:"zom", vote:true, pred:true };
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const x_ = LV("x"), y_ = LV("y"), POP = 1024, SIDE = 32;
  const cN = (n, a, b) => `${vs(n)} ${n === 1 ? a : b}`, pplW = n => n === 1 ? "person" : "people";

  /* ---------------- three stories, the same mathematics ----------------
     Every story is made up. Nobody dies, there are no real case counts, and the teacher chooses the story in Settings. */
  const STORY = {
    zom:{ t:"Zombies", one:"zombie", many:"zombies", fresh:"new zombies", town:"One zombie walks into each of these three towns.", town1:"One zombie walks into a town.",
      A:s => `Only the first zombie bites: ${cN(s, "person", "people")} every day.`, B:"Every zombie bites everyone next to it, every day.", C:b => `Every zombie bites ${b === 1 ? "1 new person" : `${vs(b)} new people`} every day.`, nA:"One biter", nB:"A moving front", nC:"Everyone bites",
      has:"has been bitten", have:"have been bitten", when:"When has everyone been bitten?", each:"each zombie", Each:"Every zombie", first:"the first zombie", next:"the next zombies", pass:"bite", stays:"Each zombie is still there",
      city:"In a big city there is one zombie. Every zombie bites 1 new person every day.", D:"doses", D1:"dose", sup:(c, r) => `The lab has ${vs(c)} doses of a cure, and makes ${vs(r)} more every day. Every zombie needs one.`, supQ:"Will there always be enough doses?", lab:"The lab", mk:"makes", pA:"Twice as many doses a day", pB:n => `${vs(n)} more doses now`, pC:"Half as many bites", halfW:"half as many bites",
      base:"Every zombie bites 1 new person every day.", slow:n => `Now everyone stays at home more. Each zombie bites only 1 person every ${vs(n)} days.`, rare:n => `1 bite every ${vs(n)} days`, stop:"Each zombie still bites 1 new person every day. But every night, half of all the zombies are cured.", less:"Nobody is bitten any more, and every day 1 zombie in 10 is cured.", now0:n => `There are ${vs(n)} zombies in town. Every zombie bites 1 new person every day.`, p1:"Catch half of the zombies today, once.", p2:"From today, each zombie bites half as often.", p1n:"Catch half", p2n:"Half the bites", p1e:"What if you caught half of the zombies every day, not only once?",
      rand:"This time, every zombie bites someone at random. That person may be a zombie already.", wast:"bit someone who was a zombie already", nob:"There is nobody new left to bite", tired:"The zombies bite faster and faster", act:"bitten", most:"When were the most people bitten in one day?", Ny:"Zombies" },
    ill:{ t:"A new illness", one:"case", many:"cases", fresh:"new cases", town:"One person in each of these three towns catches a new illness.", town1:"One person in a town catches a new illness.",
      A:s => `Only the first person passes it on: to ${cN(s, "person", "people")} every day.`, B:"Everyone who has it passes it to everyone next to them, every day.", C:b => `Everyone who has it passes it to ${b === 1 ? "1 new person" : `${vs(b)} new people`} every day.`, nA:"One source", nB:"A moving front", nC:"Everyone passes it on",
      has:"has caught it", have:"have caught it", when:"When has everyone caught it?", each:"each case", Each:"Everyone who has it", first:"the first person", next:"the next people", pass:"pass it on to", stays:"Each person still has it",
      city:"In a big city, one person has a new illness. Everyone who has it passes it to 1 new person every day.", D:"packs", D1:"pack", sup:(c, r) => `The clinics have ${vs(c)} packs of medicine, and get ${vs(r)} more every day. Everyone who catches it needs one.`, supQ:"Will there always be enough medicine?", lab:"The clinics", mk:"get", pA:"Twice as many packs a day", pB:n => `${vs(n)} more packs now`, pC:"Pass it on half as often", halfW:"passing it on half as often",
      base:"Everyone who has it passes it to 1 new person every day.", slow:n => `Now people who are ill stay at home. Each one passes it to only 1 person every ${vs(n)} days.`, rare:n => `passed on once every ${vs(n)} days`, stop:"Everyone who has it still passes it to 1 new person every day. But every night, half of the people who have it get better.", less:"Nobody new catches it, and every day 1 in 10 of the people who have it gets better.", now0:n => `${vs(n)} people in town have it. Everyone who has it passes it to 1 new person every day.`, p1:"Treat half of the people who have it today, once.", p2:"From today, everyone passes it on half as often.", p1n:"Treat half", p2n:"Half as often", p1e:"What if half of the people who have it got better every day, not only once?",
      rand:"This time, everyone who has it meets someone at random. That person may have had it already.", wast:"met someone who had already had it", nob:"There is nobody new left to catch it", tired:"It spreads faster and faster", act:"caught it", most:"When did the most people catch it in one day?", Ny:"Cases" },
    vid:{ t:"A viral video", one:"viewer", many:"viewers", fresh:"new viewers", town:"One person in each of these three towns finds a funny video.", town1:"One person in a town finds a funny video.",
      A:s => `Only the first viewer shares it: with ${cN(s, "person", "people")} every day.`, B:"Every viewer shares it with everyone next to them, every day.", C:b => `Every viewer shares it with ${b === 1 ? "1 new person" : `${vs(b)} new people`} every day.`, nA:"One sharer", nB:"A moving front", nC:"Everyone shares",
      has:"has seen it", have:"have seen it", when:"When has everyone seen it?", each:"each viewer", Each:"Every viewer", first:"the first viewer", next:"the next viewers", pass:"share it with", stays:"Each viewer is still counted",
      city:"One person posts a video. Every viewer shares it with 1 new person every day.", D:"places", D1:"place", sup:(c, r) => `The website has room for ${vs(c)} viewers, and adds places for ${vs(r)} more every day. Every viewer needs a place.`, supQ:"Will there always be enough places?", lab:"The website", mk:"adds", pA:"Twice as many new places a day", pB:n => `${vs(n)} more places now`, pC:"Share it half as often", halfW:"sharing it half as often",
      base:"Every viewer shares it with 1 new person every day.", slow:n => `Now the video is old news. Each viewer shares it only once every ${vs(n)} days.`, rare:n => `shared once every ${vs(n)} days`, stop:"Every viewer still shares it with 1 new person every day. But every night, half of the viewers forget it.", less:"Nobody new watches it, and every day 1 viewer in 10 forgets it.", now0:n => `${vs(n)} people in town have seen a video. Every viewer shares it with 1 new person every day.`, p1:"Half of the viewers delete it today, once.", p2:"From today, every viewer shares it half as often.", p1n:"Half delete it", p2n:"Half as often", p1e:"What if half of the viewers deleted it every day, not only once?",
      rand:"This time, every viewer shares it with someone at random. That person may have seen it already.", wast:"shared it with someone who had already seen it", nob:"There is nobody new left to show", tired:"It is shared faster and faster", act:"seen it", most:"When did the most people see it for the first time in one day?", Ny:"Viewers" }
  };
  const W = () => STORY[S.set.story] || STORY.zom;

  /* ---------------- the ways to spread: how many by day x ---------------- */
  const LINE = s => ({ t:"line", s }), FRONT = c => ({ t:"front", c:c ? 1 : 0 }), ALL = b => ({ t:"all", b });
  const valW = (r, x) => r.t === "line" ? r6(1 + r.s * x) : r.t === "front" ? Math.pow((r.c ? 1 : 2) * x + 1, 2) : Math.pow(1 + r.b, x);
  const WC = { line:"cA", front:"cB", all:"cC" };
  const eqW = (r, col) => r.t === "line" ? eqGH(ADD(1, r.s), { col }) : r.t === "all" ? eqGH(Object.assign(MUL(1, r6(1 + r.b)), { dec:true }), { col }) : EQ(`${y_} = (${col ? `<b class="cB">` : ""}${r.c ? "" : "2"}${x_} + 1${col ? "</b>" : ""})<sup>2</sup>`);
  const eqWT = r => r.t === "line" ? eqGT(ADD(1, r.s)) : r.t === "all" ? eqGT(Object.assign(MUL(1, r6(1 + r.b)), { dec:true })) : `~y~ = (${r.c ? "" : "2"}~x~ + 1)^{2}`;
  const fullDay = r => { let d = 0; while(valW(r, d) < POP - 1e-6 && d < 5000) d++; return d; };
  const ruleW = r => r.t === "line" ? W().A(r.s) : r.t === "front" ? W().B : W().C(r.b);
  const nameW = r => r.t === "line" ? W().nA : r.t === "front" ? W().nB : W().nC;
  /* where c + rx = aˣ: the day it runs out */
  function meetX(c, r, a){ let lo = 0, hi = 400; const f = x => Math.pow(a, x) - c - r * x; if(f(hi) < 0) return Infinity; for(let i = 0; i < 90; i++){ const m = (lo + hi) / 2; if(f(m) > 0) hi = m; else lo = m; } return lo; }
  const meetBefore = (c, r, a) => { let lo = -c / r - 1, hi = 0; const f = x => Math.pow(a, x) - c - r * x; for(let i = 0; i < 90; i++){ const m = (lo + hi) / 2; if(f(m) > 0) lo = m; else hi = m; } return lo; };
  const dblT = a => Math.log(2) / Math.abs(Math.log(a)), toPop = (a, c) => Math.log(POP / (c || 1)) / Math.log(a);

  /* ---------------- a class that stood up: a made-up set of numbers, or your own ---------------- */
  const SAMPLE = [[32, [1, 2, 4, 7, 14, 21, 27, 30, 31, 32]], [32, [1, 2, 4, 8, 13, 19, 24, 28, 31, 32]], [30, [1, 2, 4, 8, 12, 19, 25, 28, 30]], [28, [1, 2, 4, 6, 11, 17, 22, 26, 27, 28]]];

  /* ---------------- a question for each tab ---------------- */
  function makeQ(t, set){
    const k = set["k" + t], seed = rnd(1, 900);
    if(t === 1) return { tab:1, kind:"race", s:k === "s3" ? 3 : k === "s10" ? 10 : k === "s50" ? 50 : pick([3, 3, 5, 10, 50]), seed };
    if(t === 2){ const z = k === "mix" ? pick(["line", "front", "front", "all", "all"]) : k; return z === "line" ? { tab:2, kind:z, r:LINE(pick([2, 3, 4, 5])), seed } : z === "front" ? { tab:2, kind:z, r:FRONT(Math.random() < .4), seed } : { tab:2, kind:z, r:ALL(pick([1, 1, 2])), seed }; }
    if(t === 3){ const [c, r] = k === "easy" ? [100, 60] : pick([[100, 50], [200, 60], [200, 50], [150, 60], [150, 50], [100, 30], [50, 60]].concat(k === "mix" ? [[100, 60], [100, 60]] : [])); return { tab:3, kind:"cure", c, r }; }
    if(t === 4){ const z = k === "mix" ? pick(["slow", "slow", "plans"]) : k; return z === "plans" ? { tab:4, kind:z, c:pick([8, 8, 16, 4]), seed } : { tab:4, kind:"slow", n:pick([2, 2, 4, 5]), seed }; }
    const z = k === "mix" ? pick(["town", "town", "class"]) : k; if(z === "town"){ let sd = seed; for(let i = 0; i < 60 && !usualT(sd); i++) sd = sd % 900 + 1; return { tab:5, kind:z, seed:sd }; } const [N, ys] = pick(SAMPLE); return { tab:5, kind:"class", N, ys, seed };
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"race", s:3, seed:5 }), 2:() => ({ tab:2, kind:"front", r:FRONT(0), seed:3 }), 3:() => ({ tab:3, kind:"cure", c:100, r:60 }), 4:() => ({ tab:4, kind:"slow", n:2, seed:4 }), 5:() => ({ tab:5, kind:"town", seed:40 })
  };
  /* a run like most runs, for the question itself (Run it again takes whatever comes) */
  const usualT = seed => { const y = simT(seed).ys; return y[4] === 16 && y[6] >= 56 && Math.abs(y[10] - 570) <= 45; };
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.s, q.r, q.c, q.n, q.N, q.ys]);
  function outcomeOf(q){
    const C = "MA5-NLI-C-02";
    if(q.tab === 4) return [C, "Core: graph and examine exponential relationships"];
    if(q.tab === 2) return ["MA5-NLI-C-01", "Core: examine the connection between algebraic and graphical representations of quadratics and exponentials"];
    return [C, "Core: distinguish between linear, quadratic and exponential relationships"];
  }
  function derive(q){
    if(q.tab === 1) return { r:[LINE(q.s), FRONT(0), ALL(1)], fA:fullDay(LINE(q.s)), fB:fullDay(FRONT(0)) };
    if(q.tab === 2) return { r:q.r, full:fullDay(q.r) };
    if(q.tab === 3){ const x0 = meetX(q.c, q.r, 2), P = [{ c:q.c, r:2 * q.r, a:2 }, { c:q.c + 10 * q.r, r:q.r, a:2 }, { c:q.c, r:q.r, a:1.5 }]; return { x0, y0:q.c + q.r * x0, D:Math.floor(x0 + 1e-9), xn:meetBefore(q.c, q.r, 2), P:P.map(p => Object.assign(p, { x:meetX(p.c, p.r, p.a) })) }; }
    if(q.tab === 4) return q.kind === "slow" ? { a:r6(1 + 1 / q.n), y10:Math.pow(1 + 1 / q.n, 10) } : { f0:toPop(2, q.c), f1:toPop(2, q.c / 2), f2:toPop(1.5, q.c) };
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


  /* ================= relate/quad.js: parabolas y = kx² + c, and squares made of tiles (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, grow.js (gT, gH, fraOf), stage.js, graph.js and plane.js. A parabola is QD(k, c): the vertex is (0, c). dec:true keeps k a decimal (0.0064).
       valQ(p, x) its value · eqQH(p, o), eqQT(p, o) its equation as HTML and for the board  (o.col: k purple, c blue; o.y, o.x other letters; o.cf c first: y = 80 − 5x²) · exQH only what y is equal to · subQ(p, x) the equation with a number put in for x: 2 × (−3)² + 1
       kH, kT, kN  k as HTML, for the board, and as a number to multiply by · ptQ(p, x) a point (−2, 4), ptQT for the board
       feat(p) what there is to say about it: { up, v vertex, xi x-intercepts, n how many } · conW concave up or down
       readQ("y = 2x² − 8") → { k, c } or { err }   also y = −x^2 + 9, y = 9 − x², y = x²/2, y = 0.5x² + 3
       parS(sp, key, F, p, c, o) draws it on a plane, only the part on the plane.  o = { a, b from where to where (x), t 0 to 1 grows from the vertex, sw, dash, o }
       xAtY(p, y) how far from the axis it is at that height · eqAtS(sp, key, F, p, words, c, o) its equation near the end of one side
       tilesS(o) a square n tiles wide (n may be between two whole numbers: the next border is on its way) as svg: { x, y the bottom-left corner, s a tile, n, hi the border in orange } */
  const QD = (k, c, o) => Object.assign({ k, c:c || 0 }, o || {});
  const valQ = (p, x) => { const v = p.k * x * x + p.c; return Math.round(v * 1e8) / 1e8; };
  const kN = p => p.dec ? vs(p.k, 5) : gT(p.k), absK = p => Object.assign({}, p, { k:Math.abs(p.k) });
  const kH = (p, plain) => { const a = Math.abs(p.k), s = p.k < 0 ? MINUS : ""; return s + (a === 1 && !plain ? "" : p.dec ? vs(a, 5) : gH(a)); }, kT = (p, plain) => { const a = Math.abs(p.k), s = p.k < 0 ? MINUS : ""; return s + (a === 1 && !plain ? "" : p.dec ? vs(a, 5) : gT(a)); };
  const eqQH = (p, o) => { o = o || {}; if(o.cf && p.c && p.k) return `<span class="nw eqn">${LV(o.y || "y")} = ${o.col ? `<b class="cStart">${vs(p.c, 3)}</b>` : vs(p.c, 3)} ${p.k < 0 ? MINUS : "+"} ${o.col ? `<b class="cTimes">${kH(absK(p))}</b>` : kH(absK(p))}${LV(o.x || "x")}<sup>2</sup></span>`; const K = kH(p), C = p.c ? ` ${p.c < 0 ? MINUS : "+"} ${vs(Math.abs(p.c), 3)}` : ""; return `<span class="nw eqn">${LV(o.y || "y")} = ${o.col && K ? `<b class="cTimes">${K}</b>` : K}${LV(o.x || "x")}<sup>2</sup>${o.col && C ? `<b class="cStart">${C}</b>` : C}</span>`; };
  /* only what y is equal to */
  const exQH = (p, o) => { const s = eqQH(p, o); return `<span class="nw eqn">` + s.slice(s.indexOf(" = ") + 3); };
  const eqQT = (p, o) => { o = o || {}; const K = kT(p), C = p.c ? ` ${p.c < 0 ? MINUS : "+"} ${vs(Math.abs(p.c), 3)}` : ""; return `~${o.y || "y"}~ = ${o.col && K ? `[p]${K}[/]` : K}~${o.x || "x"}~^{2}${o.col && C ? `[b]${C}[/]` : C}`; };
  const subQ = (p, x) => { const a = Math.abs(p.k), t = x < 0 ? `(${vs(x)})` : vs(x); return `<span class="nw eqn">${p.k < 0 ? MINUS : ""}${a === 1 ? "" : `${p.dec ? vs(a, 5) : gH(a)} × `}${t}<sup>2</sup>${p.c ? ` ${p.c < 0 ? MINUS : "+"} ${vs(Math.abs(p.c), 3)}` : ""}</span>`; };
  /* a value with a half, a quarter or three quarters is written as one: 4½ */
  const mxT = v => { const a = Math.abs(v), w = Math.floor(a + 1e-9), f = FRA.find(z => Math.abs(z[0] - (a - w)) < 1e-6); return (v < -1e-9 ? MINUS : "") + (f ? (w ? vs(w) : "") + f[1] : vs(a, 3)); };
  const ptQ = (p, x) => `<span class="nw">(${mxT(x)}, ${mxT(valQ(p, x))})</span>`, ptQT = (p, x) => `(${mxT(x)}, ${mxT(valQ(p, x))})`;
  const xAtY = (p, y) => { const z = (y - p.c) / p.k; return z < -1e-12 ? null : Math.sqrt(Math.max(0, z)); };
  const feat = p => { const r = p.k ? xAtY(p, 0) : null; return { up:p.k > 0, v:[0, p.c], xi:r == null ? [] : r < 1e-9 ? [0] : [-r, r], n:r == null ? 0 : r < 1e-9 ? 1 : 2 }; }, conW = p => p.k > 0 ? "concave up" : "concave down";
  function readQ(t){
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\s|\*|×|·/g, "").replace(/²/g, "^2").replace(/½/g, "(1/2)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/⅓/g, "(1/3)").replace(/^y=/, "").replace(/\((\d+\/\d+)\)/g, "$1"); const bad = { err:"Type an equation such as y = 2x² − 8." };
    if(/[a-wz]/.test(s)) return { err:"Use x and y only." }; if(!/x\^2/.test(s)) return /x/.test(s) ? { err:"It needs an x². For the 2, type x^2 or use ²." } : bad; const T = s.match(/[+-]?[^+-]+/g); if(!T || T.join("") !== s) return bad; let k = 0, c = 0, n = 0; const num = z => { const m = /^(\d*\.?\d+)(?:\/(\d+))?$/.exec(z); return m && (!m[2] || +m[2]) ? +m[1] / (m[2] ? +m[2] : 1) : null; };
    for(const q of T){ const g = q[0] === "-" ? -1 : 1, z = q.replace(/^[+-]/, ""), m = /^(.*?)x\^2(?:\/(\d+))?$/.exec(z); if(m){ const v = m[1] === "" ? 1 : num(m[1]); if(v == null || m[2] && !+m[2]) return bad; k += g * v / (m[2] ? +m[2] : 1); n++; } else if(/x/.test(z)) return { err:"Here the equation has an x² and a number, with no x on its own." }; else { const v = num(z); if(v == null) return bad; c += g * v; } }
    return n ? { k:Math.round(k * 1e8) / 1e8, c:r6(c) } : bad;
  }
  function parS(sp, key, F, p, c, o){
    o = o || {}; const lim = p.k > 0 ? F.y1 : F.y0, X = p.k ? xAtY(p, lim) : 1e9, t = o.t == null ? 1 : o.t; if(X == null || t <= 0) return; const far = Math.min(X, Math.max(Math.abs(F.x0), Math.abs(F.x1))), a = Math.max(F.x0, -far * t, o.a == null ? -1e9 : o.a), b = Math.min(F.x1, far * t, o.b == null ? 1e9 : o.b);
    /* the vertex is off the plane: two pieces, one each side of it */
    const z = p.k ? (p.k > 0 ? p.c < F.y0 - 1e-9 : p.c > F.y1 + 1e-9) ? xAtY(p, p.k > 0 ? F.y0 : F.y1) : 0 : 0, w0 = Object.assign({}, o); delete w0.t; delete w0.a; delete w0.b; delete w0.keepOff;
    (z ? [[a, Math.min(b, -z), key], [Math.max(a, z), b, key + "r"]] : [[a, b, key]]).forEach(([a, b, key]) => {
      if(b - a < 1e-9) return; const n = 96, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push([F.X(x), F.Y(clamp(p.k * x * x + p.c, F.y0, F.y1))]); }
      sp.push(plS(key, P, c, Object.assign({ sw:lw(), z:2, soft:true, lines:o.keepOff === false ? null : P.slice(1).filter((q, i) => i % 6 === 5).map((q, i, A) => { const w = i ? A[i - 1] : P[0]; return { x1:w[0], y1:w[1], x2:q[0], y2:q[1] }; }) }, w0)));
    });
  }
  /* the equation beside one side of the curve, near its end. o.side 1 right, −1 left; o.at how far up (part of the way to the end) */
  function eqAtS(sp, key, F, p, words, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.15, w = txW(words, fs), sd = o.side || 1, pad = u * .9 / F.sy, lim = p.k > 0 ? F.y1 - pad : F.y0 + pad, X0 = Math.min(xAtY(p, lim) == null ? 0 : xAtY(p, lim), sd > 0 ? F.x1 : -F.x0), at = (f, s, out) => { const x = X0 * f, y = p.k * x * x + p.c, g = u * .55; return { x:F.X(s * x) + s * out * (g + w / 2), y:F.Y(y) + fs * .34 }; };
    const A = [at(.97, sd, 1), at(.86, sd, 1), at(.72, sd, 1), at(.97, -sd, 1), at(.86, -sd, 1), at(.72, -sd, 1), at(.97, sd, -1), at(.55, sd, 1), at(.55, -sd, 1)].map((q, i) => Object.assign(q, { pen:i * 2.5 }));
    sp.push(txS(key, A[0].x, A[0].y, words, Object.assign({ fs, c, pri:6, z:4, alts:A.slice(1) }, o.s || {})));
  }
  const TILE = { a:"#5eead4", b:"#99f6e4", hi:"#fb923c", new:"#fde047", start:"#93c5fd", line:"#0f766e" };
  /* the border from (j − 1) wide to j wide: up one side, round the corner and back along the top */
  const lay = (x, y, s, j, dx, dy) => { let d = ""; const q = (cx, cy) => { d += `M${f1(x + (cx + (dx || 0)) * s)} ${f1(y - (cy + 1 + (dy || 0)) * s)}h${s.toFixed(2)}v${s.toFixed(2)}h${(-s).toFixed(2)}z`; }; for(let i = 0; i < j; i++) q(j - 1, i); for(let i = 0; i < j - 1; i++) q(i, j - 1); return d; };
  function tilesS(o){
    const { x, y, s, n } = o, m = Math.floor(n + 1e-6), t = n - m, sw = Math.max(1, s * .055).toFixed(2); let h = "";
    if(m > 13){ let d = ""; for(let i = 1; i < m; i++) d += `M${f1(x + i * s)} ${f1(y)}v${f1(-m * s)}M${f1(x)} ${f1(y - i * s)}h${f1(m * s)}`; h += `<rect x="${f1(x)}" y="${f1(y - m * s)}" width="${f1(m * s)}" height="${f1(m * s)}" fill="${TILE.b}"/><path d="${d}" stroke="#fff" stroke-width="${sw}"/>`; }
    else for(let j = 1; j <= m; j++) h += `<path d="${lay(x, y, s, j)}" fill="${o.hi === j ? TILE.hi : j % 2 ? TILE.a : TILE.b}" stroke="#fff" stroke-width="${sw}"/>`;
    if(t > .001){ const e = ease(t), d = (1 - e) * 1.1; h += `<path d="${lay(x, y, s, m + 1, d, d)}" fill="${o.hi === m + 1 || o.hi === true ? TILE.hi : (m + 1) % 2 ? TILE.a : TILE.b}" stroke="#fff" stroke-width="${sw}" opacity="${clamp(e * 1.6, 0, 1).toFixed(2)}"/>`; }
    return h;
  }
  /* the record of a relationship with growing steps: rows [x, y] (words allowed: [x, y, x words, y words]), the step between two rows and, with o.ch, the change from one step to the next. o = { hx, hy, ch, on } */
  function recQ(rows, o){
    const d = rows.slice(1).map((r, i) => r6(r[1] - rows[i][1])), sg0 = v => (v < 0 ? `${MINUS} ` : "+ ") + mxT(Math.abs(v)), dd = d.slice(1).map((v, i) => r6(v - d[i]));
    return `<table class="rec${o.ch ? " recQ" : ""}"><tr><th>${o.hx}</th><th>${o.hy}</th><th>${rows.length > 1 ? "step" : ""}</th>${o.ch ? "<th>change</th>" : ""}</tr>` + rows.map((r, i) => `<tr class="${i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : mxT(r[0])}</td><td class="${o.start && r[0] === 0 ? "s0" : ""}">${r[3] != null ? r[3] : mxT(r[1])}</td><td class="st">${i ? `<span>${sg0(d[i - 1])}</span>` : ""}</td>${o.ch ? `<td class="ch">${i && i < rows.length - 1 ? `<span>${sg0(dd[i - 1])}</span>` : ""}</td>` : ""}</tr>`).join("") + `</table>`;
  }


  /* ================= relate/town.js: a town of people, and the ways something can spread through it (shared by the Linear and Non-linear series) =================
     After stage.js. A town is a grid of people, seen from above. Its pictures are drawn in cells, so a town can shrink, grow or be zoomed into without being worked out again.
       gridOf(c, r, N, rd)  c across, r down, N people, a road after every rd (0: no roads)
       a spread is { g, day, from, ys }: day[i] the day person i is reached (0 for the first one, Infinity if never), from[i] who reached them, ys the numbers day by day
         wayLine(g, s)       only the first one passes it on, to s people a day
         wayFront(g, corner) everyone passes it on to everyone next to them: a square that grows from the middle, or from a corner
         wayAll(g, b, seed, n0)  everyone passes it on to b new people a day, anywhere (b new ones each: × (1 + b) a day); n0 how many there are at the start
         wayRand(g, seed, o) everyone picks a person at random, who may have it already; miss[d] = the picks that were wasted on day d. o.first who starts
       countAt(T, d)  how many by day d · townS(sp, key, box, T, t, o)  the picture at time t, whole days or between them
         o = { C the colours [pale, middle, dark], view { x, y, w, h } in cells (all of it), arrows show who reached whom, arms people hold their arms out, miss show the wasted picks, o opacity, z }
       viewAt(g, x, y, half) a square view, kept inside the town · fullV(g) all of it */
  const RNG = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const GRIDS = new Map();
  function gridOf(c, r, N, rd){
    N = N || c * r; rd = rd == null ? 8 : rd; const key = [c, r, N, rd].join("|"); let g = GRIDS.get(key); if(g) return g;
    const RW = .7, at = i => i + .5 + (rd ? Math.floor(i / rd) * RW : 0), W = at(c - 1) + .5, H = at(r - 1) + .5, X = [], Y = [], n2 = v => +v.toFixed(2);
    for(let i = 0; i < N; i++){ X.push(at(i % c)); Y.push(at(Math.floor(i / c))); }
    g = { c, r, N, rd, W, H, X, Y, col:i => i % c, row:i => Math.floor(i / c),
      dot:X.map((x, i) => `M${n2(x)} ${n2(Y[i])}h.01`),
      man:X.map((x, i) => { const y = Y[i]; return `M${n2(x - .17)} ${n2(y - .2)}a.17 .17 0 1 0 .34 0a.17 .17 0 1 0-.34 0M${n2(x - .29)} ${n2(y + .38)}v-.12q0-.24 .29-.24t.29 .24v.12z`; }),
      arm:X.map((x, i) => `M${n2(x + .1)} ${n2(Y[i] + .1)}h.33M${n2(x + .1)} ${n2(Y[i] + .23)}h.33`) };
    GRIDS.set(key, g); return g;
  }
  const midOf = g => (Math.ceil(g.r / 2) - 1) * g.c + Math.ceil(g.c / 2) - 1;
  const fullV = g => ({ x:0, y:0, w:g.W, h:g.H });
  function viewAt(g, x, y, half){ const w = Math.min(2 * half, g.W, g.H); return { x:clamp(x - w / 2, 0, g.W - w), y:clamp(y - w / 2, 0, g.H - w), w, h:w }; }
  const mixVw = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  /* people in the order they are reached, and how many there are by day d */
  function spread(g, order, y, who, n0){
    const day = new Array(g.N).fill(Infinity), from = new Array(g.N).fill(-1), ys = [n0 || 1]; let n = n0 || 1; for(let i = 0; i < n; i++) day[order[i]] = 0;
    for(let d = 1; n < g.N && d < 2000; d++){ const m = Math.min(g.N, y(d)); for(let i = n; i < m; i++){ day[order[i]] = d; from[order[i]] = order[who(i, n, d)]; } n = Math.max(n, m); ys.push(n); }
    return { g, day, from, ys };
  }
  /* near ones first, but not in a tidy square */
  const SPR = new Map(), keepS = (key, f) => { let v = SPR.get(key); if(!v){ if(SPR.size > 160) SPR.clear(); v = f(); SPR.set(key, v); } return v; }, gKey = g => [g.c, g.r, g.N, g.rd].join("x");
  function wayLine(g, s){ return keepS(`L${gKey(g)}|${s}`, () => { const m = midOf(g), R = RNG(41), D = g.X.map((x, i) => i === m ? -1 : Math.hypot(x - g.X[m], g.Y[i] - g.Y[m]) + R() * (s > 20 ? 9 : 3.4)), o = g.X.map((_, i) => i).sort((a, b) => D[a] - D[b]); return spread(g, o, d => 1 + s * d, () => 0); }); }
  function wayFront(g, corner){ return keepS(`F${gKey(g)}|${corner ? 1 : 0}`, () => {
    const m = corner ? (g.r - 1) * g.c : midOf(g), mc = g.col(m), mr = g.row(m), day = [], from = [], ys = []; let top = 0;
    for(let i = 0; i < g.N; i++){ const a = g.col(i) - mc, b = g.row(i) - mr, d = Math.max(Math.abs(a), Math.abs(b)); day.push(d); top = Math.max(top, d); from.push(d ? (g.row(i) - (Math.abs(b) === d ? Math.sign(b) : 0)) * g.c + g.col(i) - (Math.abs(a) === d ? Math.sign(a) : 0) : -1); }
    for(let d = 0; d <= top; d++) ys.push(day.filter(v => v <= d).length); return { g, day, from, ys }; }); }
  function wayAll(g, b, seed, n0){ return keepS(`A${gKey(g)}|${b}|${seed}|${n0 || 1}`, () => {
    const m = midOf(g), R = RNG(seed), near = i => Math.max(Math.abs(g.col(i) - g.col(m)), Math.abs(g.row(i) - g.row(m))), D = g.X.map((_, i) => { const d = near(i); return i === m ? -1 : d <= 2 ? R() : d <= 4 ? .72 + R() : 2 + R(); }), o = g.X.map((_, i) => i).sort((p, q) => D[p] - D[q]);
    return spread(g, o, d => Math.round((n0 || 1) * Math.pow(1 + b, d)), (i, n) => Math.floor((i - n) / b) % n, n0); }); }
  function wayRand(g, seed, o){ o = o || {}; return keepS(`R${gKey(g)}|${seed}|${o.first == null ? "" : o.first}`, () => {
    const m = o.first == null ? midOf(g) : o.first, R = RNG(seed + 7), day = new Array(g.N).fill(Infinity), from = new Array(g.N).fill(-1), ys = [1], miss = [[]], have = [m]; day[m] = 0;
    for(let d = 1; have.length < g.N && d < 60; d++){ const n = have.length, w = []; for(let i = 0; i < n; i++){ let j = Math.floor(R() * (g.N - 1)); if(j >= have[i]) j++; if(day[j] < Infinity) w.push(j); else { day[j] = d; from[j] = have[i]; have.push(j); } } ys.push(have.length); miss.push(w); }
    return { g, day, from, ys, miss }; }); }
  const countAt = (T, d) => T.ys[clamp(Math.floor(d + 1e-6), 0, T.ys.length - 1)];

  function townS(sp, key, b, T, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003 || b.w < 4) return; const g = T.g, V = o.view || fullV(g), px = Math.min(b.w / V.w, b.h / V.h), m = Math.floor(t + 1e-6), f = Math.max(0, t - m), C = o.C, n2 = v => v.toFixed(2), man = seg(px, 11, 15), old = [], now = [], nxt = [], well = [];
    for(let i = 0; i < g.N; i++){
      if(px > 9 && (g.X[i] < V.x - 1 || g.X[i] > V.x + V.w + 1 || g.Y[i] < V.y - 1 || g.Y[i] > V.y + V.h + 1)) continue;
      const d = T.day[i]; if(d < m) old.push(i); else if(d === m) now.push(i); else { if(d === m + 1 && f > 0) nxt.push(i); well.push(i); }
    }
    const P = (L, a) => L.map(i => a[i]).join(""), arr = o.arrows && px > 9 && nxt.length <= 40, g2 = f <= 0 ? 0 : arr ? seg(f, .42, .72) : seg(f, .08, .8), dark = m === 0 && T.ys.length > 1 && t < .02 ? 1 : 1 - seg(f, .05, .5);
    const sq = (L, c, w) => L.length ? `<path d="${P(L, g.dot)}" stroke="${c}" stroke-width="${w || .94}" stroke-linecap="square" fill="none"/>` : "", men = (L, c, arms) => L.length && man > 0 ? `<g opacity="${man.toFixed(2)}"><path d="${P(L, g.man)}" fill="${c}"/>${arms ? `<path d="${P(L, g.arm)}" stroke="${c}" stroke-width=".1" stroke-linecap="round" fill="none"/>` : ""}</g>` : "";
    let h = `<rect x="${n2(V.x - .4)}" y="${n2(V.y - .4)}" width="${n2(V.w + .8)}" height="${n2(V.h + .8)}" fill="#eef2f7"/>`;
    if(man < 1) h += `<path d="${P(well, g.dot)}" stroke="#a9b6c8" stroke-width=".4" stroke-linecap="round" fill="none" opacity="${(1 - man).toFixed(2)}"/>`;
    h += men(well, "#94a3b8");
    const set = (L, a, c, k) => L.length && k > 0 ? `<g opacity="${k.toFixed(2)}">${sq(L, man >= 1 ? c : a, man >= 1 ? .96 : .94)}${men(L, man >= 1 ? a : "#fff", o.arms)}</g>` : "";
    h += set(old, C[1], C[0], 1) + (dark < 1 ? set(now, C[1], C[0], 1) : "") + set(now, C[2], C[0], dark) + set(nxt, C[2], C[0], g2);
    if(o.miss && T.miss && f > 0 && T.miss[m + 1]) { const w = seg(f, .15, .4) * (1 - seg(f, .75, 1)); if(w > 0) h += `<path d="${T.miss[m + 1].map(i => `M${n2(g.X[i] - .24)} ${n2(g.Y[i] - .24)}l.48 .48m0-.48l-.48 .48`).join("")}" stroke="#fff" stroke-width=".17" stroke-linecap="round" fill="none" opacity="${w.toFixed(2)}"/>`; }
    if(arr && nxt.length){   /* who reached whom */
      const a = seg(f, .04, .5), z = 1 - seg(f, .8, 1); let d = "", tips = "";
      nxt.forEach(i => { const j = T.from[i]; if(j < 0) return; const x0 = g.X[j], y0 = g.Y[j], x1 = g.X[i], y1 = g.Y[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, s0 = Math.min(.36, L * .25), s1 = Math.min(.42, L * .3), A = [x0 + ux * s0, y0 + uy * s0], B = [x1 - ux * s1, y1 - uy * s1], bow = Math.min(.5, L * .14), M = [(A[0] + B[0]) / 2 - uy * bow, (A[1] + B[1]) / 2 + ux * bow], q = s => [(1 - s) * (1 - s) * A[0] + 2 * s * (1 - s) * M[0] + s * s * B[0], (1 - s) * (1 - s) * A[1] + 2 * s * (1 - s) * M[1] + s * s * B[1]], E = q(a), M2 = [lerp(A[0], M[0], a), lerp(A[1], M[1], a)]; d += `M${n2(A[0])} ${n2(A[1])}Q${n2(M2[0])} ${n2(M2[1])} ${n2(E[0])} ${n2(E[1])}`; const e0 = q(Math.max(0, a - .08)), an = Math.atan2(E[1] - e0[1], E[0] - e0[0]), hd = .24, pt = w => `${n2(E[0] - hd * Math.cos(an + w))} ${n2(E[1] - hd * Math.sin(an + w))}`; if(a > .1) tips += `M${n2(E[0] + .06 * Math.cos(an))} ${n2(E[1] + .06 * Math.sin(an))}L${pt(.5)}L${pt(-.5)}z`; });
      h += `<g opacity="${(z * seg(f, .02, .1)).toFixed(2)}"><path d="${d}" stroke="#0f172a" stroke-width=".085" stroke-linecap="round" fill="none"/><path d="${tips}" fill="#0f172a"/></g>`;
    }
    const rd = Math.min(8, b.w * .05);
    sp.push(rawS(key, `<svg x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" viewBox="${n2(V.x)} ${n2(V.y)} ${n2(V.w)} ${n2(V.h)}">${h}</svg><rect x="${f1(b.x - 1.5)}" y="${f1(b.y - 1.5)}" width="${f1(b.w + 3)}" height="${f1(b.h + 3)}" rx="${f1(rd)}" fill="none" stroke="${o.edge || "#cbd5e1"}" stroke-width="3"/>`, { z:o.z == null ? 1 : o.z, o:op }));
  }


  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const CLS = ["cA", "cB", "cC"], colW = (i, x) => `<b class="${CLS[i]}">${x}</b>`, PUR = x => `<b class="cC">${x}</b>`, TEA = x => `<b class="cB">${x}</b>`, ORA = x => `<b class="cA">${x}</b>`;
  const ab = v => (isInt(v) ? "" : "about ") + vs(v, 0), dayW = d => `day ${vs(d)}`, DayW = d => `Day ${vs(d)}`;
  function stepsFor(add0, q, R, set){
    /* three choices are mixed up, unless they have an order of their own (keep) */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    ({ race:stepsRace, line:stepsRule, front:stepsRule, all:stepsRule, cure:stepsCure, slow:stepsSlow, plans:stepsPlans, town:stepsBend, class:stepsClass })[q.kind](add, q, R, set);
  }

  /* ---------------- tab 1: three towns ---------------- */
  const raceTab = xs => { const q = S.q, r = S.R.r; return cmpT([["Day"], ["A", "cA"], ["B", "cB"], ["C", "cC"]], xs.map(x => [vs(x)].concat(r.map(w => vs(Math.min(POP, valW(w, x)))))), xs.length - 1); };
  const lead = d => { const v = S.R.r.map(w => Math.min(POP, valW(w, d))); return "ABC"[v.indexOf(Math.max(...v))]; };
  function stepsRace(add, q, R, set){
    const w = W(), V = (i, d) => Math.min(POP, valW(R.r[i], d)), day = d => `A has ${cN(V(0, d), w.one, w.many)}, B has ${vs(V(1, d))} and C has ${vs(V(2, d))}.`;
    if(set.vote) add("vote", "Vote first", `Look at the three rules. Go with your first idea: no working out yet.`, { dur:900, side:() => voteCard(1), sideKey:"vote" });
    else if(set.pred) add("p5", "Day 5", `Look at the three rules. Which one gets going the fastest?`, { ask:{ q:`Which town will have the most ${w.many} on day 5?`, hold:true, keep:true, ok:lead(5), opts:[["A", "Town A"], ["B", "Town B"], ["C", "Town C"]] } });
    add("five", "The first 5 days", "", { dur:4600, lin:.03, tipNow:() => `On day 5, ${day(5)}${set.vote ? "" : verdict("p5", { A:"Town A", B:"Town B", C:"Town C" }, lead(5))}`, say:() => `Day 5:<br>Town ${lead(5)} is worst${handsSay(1)}`, w:[{ h:grows([["", [0, 1, 2]], ["five", [0, 1, 2, 3, 4, 5]], ["nine", [0, 3, 5, 7, 8, 9]], ["ten", [0, 3, 5, 8, 9, 10]]], raceTab), tab:true }] });
    if(set.vote) add("vote2", "Vote again", "You can change your mind now. What makes you think so?", { dur:700, side:() => voteCard(2), sideKey:"vote" });
    else if(set.pred) add("p10", "Day 10", `You have seen the first 5 days. What happens in the next 5?`, { ask:{ q:`Which town will have the most ${w.many} on day 10?`, hold:true, keep:true, ok:"C", opts:[["A", "Town A"], ["B", "Town B"], ["C", "Town C"]] } });
    add("nine", "Day 9", "", { dur:4300, lin:.03, tipNow:() => `On day 8 C had 256 ${w.many}${V(0, 8) < 256 ? ` and B had 289` : ""}. On day 9, ${day(9)}` });
    add("half", "Half of Town C", `512 is half of the 1024 people in Town C, and it took 9 days to get there.`, { dur:700, ask:{ q:`When will everyone in Town C ${w.have}?`, hold:true, keep:true, ok:"10", opts:[["10", "Day 10"], ["14", "Day 14"], ["18", "Day 18"]] } });
    add("ten", "Day 10", "", { dur:2600, lin:.05, tipNow:() => `Every one of the 512 ${w.many} made one more in a single day, so all 1024 people ${w.have}.${verdict("half", { 10:"day 10", 14:"day 14", 18:"day 18" }, "10")}`, say:() => `Day 10:<br>all of Town C${handsSay(2)}` });
    const m = raceMap(q), of = i => String(m.indexOf(i) + 1), ok = of(1), NM = [`Town A. It goes up by the same number, ${vs(q.s)}, every day, so its graph is a straight line.`, "", `Town C. It is nearly flat for days, then it goes up faster and faster: it multiplies.`], why = {}; [0, 1, 2].forEach(i => { why[of(i)] = i === 1 ? `Yes. The square grows on every side, so each day adds more than the day before: 8, 16, 24. It curves, but it never takes off the way doubling does.` : `That is ${NM[i]}`; });
    add("which", "Draw the graphs", `One point for each day, for all three towns.`, { dur:4200, lin:.04, ask:{ q:`Which graph is Town B, the moving front?`, ok, keep:true, board:true, ms:900, opts:[["1", "Graph 1"], ["2", "Graph 2"], ["3", "Graph 3"]], why }, w:[{ h:`${ORA("A")} &nbsp;${eqW(R.r[0], true)}`, gate:"which" }, { h:`${TEA("B")} &nbsp;${eqW(R.r[1], true)}`, gate:"which" }, { h:`${PUR("C")} &nbsp;${eqW(R.r[2], true)}`, gate:"which" }, SENT(`Linear, quadratic, exponential.`, { gate:"which" })] });
    const D = R.fA, hf = Math.round(D / 2);
    add("restA", "And Town A?", `Town A has ${vs(V(0, 10))} on day 10. It goes up by ${vs(q.s)} every day.`, { ask:{ q:`When will everyone in Town A ${w.have}?`, ok:"a", opts:[["a", DayW(D)], ["b", DayW(hf)], ["c", "Never"]], why:{ a:`Yes: ${vs(q.s)} × ${vs(D)} = ${vs(q.s * D)}. Add ${w.first}, and that is everyone.`, b:`On day ${vs(hf)} it is ${vs(V(0, hf))}. That is about half.`, c:`It never stops, so it gets there. Divide 1023 by ${vs(q.s)}.` } }, w:[{ h:cmpT([["Town"], ["everyone by"]], [["A", DayW(D)], ["B", "Day 16"], ["C", "Day 10"]]), tab:true, gate:"restA" }] });
    add("live", "Explore", `Drag the day marker. Give Town A more a day: can it stay ahead of C? On the × 10 ladder, each line is 10 times the one below it. What happens to C’s curve there?`, { dur:1200, side:raceCard, sideKey:"live" });
  }

  /* ---------------- tab 2: find the rule ---------------- */
  const SAMEW = { line:"add", front:"chg", all:"mul" };
  /* the record: the numbers, and what stays the same once it has been found. show: "" the numbers only, "st" the steps, "chg" and the change in the step, "mu" the multipliers */
  function recW(r, days, show, hy){
    const ys = days.map(d => valW(r, d)), st = ys.slice(1).map((y, i) => r6(y - ys[i])), ch = st.slice(1).map((v, i) => r6(v - st[i]));
    return `<table class="rec${show === "chg" ? " recQ" : ""}"><tr><th>Day</th><th>${hy}</th><th>${show === "mu" ? "multiplier" : show ? "step" : ""}</th>${show === "chg" ? "<th>change</th>" : ""}</tr>` + days.map((d, i) => `<tr><td>${vs(d)}</td><td>${vs(ys[i])}</td><td class="st${show === "mu" ? " mu" : ""}">${i && show ? `<span>${show === "mu" ? `× ${vs(1 + r.b)}` : `+ ${vs(st[i - 1])}`}</span>` : ""}</td>${show === "chg" ? `<td class="ch">${i && i < days.length - 1 ? `<span>+ ${vs(ch[i - 1])}</span>` : ""}</td>` : ""}</tr>`).join("") + "</table>";
  }
  const useDay = r => r.t === "line" ? 20 : r.t === "front" ? 10 : r.b === 1 ? 9 : 6;
  function stepsRule(add, q, R, set){
    const w = W(), r = q.r, y = d => valW(r, d), k = r.t, b = r.b, s = r.s, sh = { line:"st", front:"chg", all:"mu" }[k], ys = [0, 1, 2, 3, 4, 5].map(y), st = ys.slice(1).map((v, i) => v - ys[i]);
    if(set.pred && k === "all") add("guess", "Before it starts", ruleW(r), { ask:b === 1 ? { q:`What happens to the number of ${w.many} each day?`, hold:true, keep:true, ok:"b", opts:[["a", "It goes up by 1"], ["b", "It doubles"], ["c", "It goes up by 2"]] } : { q:`What do you multiply by each day?`, hold:true, keep:true, ok:"b", opts:[["a", "2"], ["b", "3"], ["c", "4"]] } });
    if(set.pred && k === "front") add("guess", "Before it starts", `On day 1, ${w.first} reaches ${vs(st[0])} more people. Think about who is next to them.`, { ask:{ q:`How many ${w.fresh} will there be on day 2?`, hold:true, keep:true, ok:"b", opts:[["a", `${vs(st[0])} again`], ["b", vs(st[1])], ["c", vs(st[0] * st[0])]] } });
    const G0 = k === "all" ? (b === 1 ? { a:"it goes up by 1", b:"it doubles", c:"it goes up by 2" } : { a:"× 2", b:"× 3", c:"× 4" }) : { a:`${vs(st[0])} again`, b:vs(st[1]), c:vs(st[0] * st[0]) };
    add("days", "The first 3 days", "", { dur:7200, lin:.03, tipNow:() => (k === "line" ? `Only ${w.first} passes it on. The dark ones are the ${w.fresh}.` : k === "front" ? `The dark ones are the ${w.fresh}: a border that gets longer every day.` : b === 1 ? `The dark ones are the ${w.fresh}: one for every one that was there already.` : `${w.stays}, with 2 new ones: 1 becomes 3.`) + verdict("guess", G0, "b"), say:`${ruleW(r)}`, w:[{ h:() => recW(r, [0, 1, 2, 3].slice(0, doneS("days") ? 4 : 2), told("same") ? sh : "", cap(w.many)), tab:true, until:"next" }] });
    const why = k === "line" ? { add:`Yes: ${vs(s)} more every day.`, chg:`The step is + ${vs(s)} every day. It is the step itself that stays the same.`, mul:`From 1 to ${vs(ys[1])} is × ${vs(ys[1])}. From ${vs(ys[1])} to ${vs(ys[2])} is less than × 2.` }
      : k === "front" ? { chg:`Yes: the steps are ${st.slice(0, 3).map(v => vs(v)).join(", ")}, and each one is ${vs(st[1] - st[0])} more than the last.`, add:`The steps are ${st.slice(0, 3).map(v => vs(v)).join(", ")}. They get bigger.`, mul:`From 1 to ${vs(ys[1])} is × ${vs(ys[1])}. From ${vs(ys[1])} to ${vs(ys[2])} is ${isInt(ys[2] / ys[1]) ? "" : "about "}× ${vs(ys[2] / ys[1], 1)}.` }
      : { mul:b === 1 ? `Yes: × 2 every day. ${w.stays}, and each one makes one more.` : `Yes: × 3 every day. ${w.stays}, and each one makes 2 more.`, add:`The steps are ${st.slice(0, 3).map(v => vs(v)).join(", ")}. They get bigger.`, chg:`The steps are ${st.slice(0, 4).map(v => vs(v)).join(", ")}. They go up by ${vs(st[1] - st[0])}, then ${vs(st[2] - st[1])}, then ${vs(st[3] - st[2])}.` };
    add("same", "What stays the same?", `Check the step from each day to the next. Then check the multiplier.`, { dur:1000, ask:{ q:"What stays the same from day to day?", keep:true, ok:SAMEW[k], opts:[["add", "The step"], ["chg", "The change in the step"], ["mul", "The multiplier"]], why } });
    const n4 = y(4), D = k === "line" ? { b:[r6(2 * ys[3]), `That doubles it. The step is + ${vs(s)}.`], c:[y(5), "That is day 5."] } : k === "front" ? { b:[ys[3] + st[2], `That uses the last step, ${vs(st[2])}, again. The next step is ${vs(st[3])}.`], c:[2 * ys[3], `That doubles it. The next step is ${vs(st[3])}.`] } : b === 1 ? { b:[ys[3] + st[2], `That adds ${vs(st[2])} again. This time, all ${vs(ys[3])} of them pass it on.`], c:[ys[3] + 2, "That adds 2. It multiplies by 2."] } : { b:[2 * ys[3], `That is only the ${w.fresh}. ${w.stays}, so it is × 3.`], c:[ys[3] + st[2], `That adds ${vs(st[2])} again. This time, all ${vs(ys[3])} of them pass it on.`] };
    add("next", "Day 4", `Use what stays the same.`, { dur:900, ask:{ q:`How many ${w.many} on day 4?`, ok:"a", ms:2600, opts:[["a", vs(n4)], ["b", vs(D.b[0])], ["c", vs(D.c[0])]], why:{ a:k === "all" ? `Yes: ${vs(ys[3])} × ${vs(1 + b)} = ${vs(n4)}.` : `Yes: ${vs(ys[3])} + ${vs(st[3])} = ${vs(n4)}.`, b:D.b[1], c:D.c[1] } }, w:[{ h:() => recW(r, told("next") ? [0, 1, 2, 3, 4] : [0, 1, 2, 3], sh, cap(w.many)), tab:true }] });
    const E = k === "line" ? [[EQ(`${y_} = ${vs(1 + s)}<sup>${x_}</sup>`), `Try ${x_} = 2. This gives ${vs((1 + s) * (1 + s))}, and there are only ${vs(ys[2])}.`], [EQ(`${y_} = ${vs(s)} + ${x_}`), `Try ${x_} = 0. This gives ${vs(s)}, but it starts with 1.`]] : k === "front" ? [[EQ(`${y_} = ${vs(st[0])}${x_} + 1`), `It is right for day 1. On day 2 it gives ${vs(2 * st[0] + 1)}, not ${vs(ys[2])}.`], [EQ(`${y_} = ${vs(ys[1])}<sup>${x_}</sup>`), `It is right for day 1. On day 2 it gives ${vs(ys[1] * ys[1])}, not ${vs(ys[2])}.`]] : b === 1 ? [[EQ(`${y_} = 2${x_}`), `Try ${x_} = 0. This gives 0, but it starts with 1.`], [EQ(`${y_} = ${x_}<sup>2</sup>`), `Try ${x_} = 3. This gives 9, not 8.`]] : [[EQ(`${y_} = 2<sup>${x_}</sup>`), `That is doubling. Each one makes 2 more and is still there, so it is × 3.`], [EQ(`${y_} = 3${x_}`), `Try ${x_} = 0. This gives 0, but it starts with 1.`]];
    add("rule", "The equation", `Let ${x_} be the day and ${y_} the number of ${w.many}. ${k === "front" ? (r.c ? `On day ${x_} the square is ${x_} + 1 people wide.` : `On day ${x_} the square goes ${x_} people out on each side of ${w.first}, so it is 2${x_} + 1 wide.`) : k === "line" ? "Start with 1, then add the step once for every day." : "Start with 1, then multiply once for every day."}`, { ask:{ q:"Which equation fits?", ok:"a", opts:[["a", eqW(r)], ["b", E[0][0]], ["c", E[1][0]]], why:{ a:k === "line" ? `Yes: start at 1, and add ${vs(s)} for every day.` : k === "front" ? `Yes: a square that is ${r.c ? "" : "2"}${x_} + 1 people wide has (${r.c ? "" : "2"}${x_} + 1)<sup>2</sup> people in it.` : `Yes: start at 1, and multiply by ${vs(1 + b)} once for every day. ${x_} is the index.`, b:E[0][1], c:E[1][1] } }, w:[{ h:eqW(r, true), ans:true, gate:"rule" }] });
    const X = useDay(r), v = y(X), U = k === "line" ? [[(1 + s) * X, `That is ${vs(1 + s)} × ${X}. ${cap(w.first)} is only counted once.`], [s * X, `Don’t forget ${w.first}: add 1.`]] : k === "front" ? [[r.c ? X + 1 : 2 * X + 1, "That is how wide the square is. How many people are in it?"], [r.c ? X * X + 1 : 4 * X * X + 1, "Work out the brackets first. Then square."]] : [[(1 + b) * X, `That is ${vs(1 + b)} × ${X}. In ${vs(1 + b)}<sup>${X}</sup> there are ${X} ${({ 2:"twos", 3:"threes", 4:"fours" })[1 + b]}, multiplied together.`], [Math.pow(X, 1 + b), `That is ${X}<sup>${1 + b}</sup>. The day is the index: ${1 + b}<sup>${X}</sup>.`]];
    add("use", `Day ${X}`, `Put ${x_} = ${X} into the equation.`, { ask:{ q:`How many ${w.many} on day ${X}?`, ok:"a", ms:3400, opts:[["a", vs(v)], ["b", vs(U[0][0])], ["c", vs(U[1][0])]], why:{ a:`Yes: ${k === "line" ? `1 + ${vs(s)} × ${X}` : k === "front" ? `${r.c ? X + 1 : 2 * X + 1}<sup>2</sup>` : `${1 + b}<sup>${X}</sup>`} = ${vs(v)}.`, b:U[0][1], c:U[1][1] } }, w:[{ h:`Day ${X}: ${k === "line" ? `1 + ${vs(s)} × ${X}` : k === "front" ? `${r.c ? X + 1 : 2 * X + 1}<sup>2</sup>` : `${1 + b}<sup>${X}</sup>`} = <span class="cG">${vs(v)}</span>`, gate:"use" }] });
    const F = R.full, Z = k === "line" ? [[Math.round(F / 2), `On day ${vs(Math.round(F / 2))} it is ${vs(y(Math.round(F / 2)))}: about half of the town.`], [POP, `That would be 1 a day. It is ${vs(s)} a day.`]] : k === "front" ? (r.c ? [[16, `On day 16 the square is only 17 wide: about half way across.`], [32, "It starts at 1 wide on day 0, so it is 32 wide one day sooner than that."]] : [[32, "The square gets 2 wider every day, one on each side."], [8, "On day 8 the square is 17 wide: about half way across."]]) : b === 1 ? [[18, `Day 9 is 512, half of the town. Now do one more doubling.`], [512, `Count the doublings. Don’t divide 1024 by 2 only once.`]] : [[10, "That is for doubling: 2<sup>10</sup> = 1024. This is × 3."], [342, `Count how many times you multiply by 3. Don’t divide 1024 by 3 only once.`]];
    add("full", w.when, `There are 1024 people: 32 rows of 32.`, { ask:{ q:w.when, ok:"a", ms:4200, opts:[["a", DayW(F)], ["b", DayW(Z[0][0])], ["c", DayW(Z[1][0])]], why:{ a:k === "line" ? `Yes: ${vs(s)} × ${vs(F)} = ${vs(s * F)}. Add ${w.first}, and that is everyone.` : k === "front" ? (r.c ? `Yes: on day 31 the square is 32 wide, and 32<sup>2</sup> = 1024.` : `Yes: on day 16 the square would be 33 wide, and the town is only 32 wide.`) : b === 1 ? "Yes: 2<sup>10</sup> = 1024." : "Yes: 3<sup>6</sup> = 729 and 3<sup>7</sup> = 2187, so day 7 takes in everyone.", b:Z[0][1], c:Z[1][1] } } });
    const MG = { line:miniGraph({ win:[1, 1], lines:[{ f:x => .06 + .84 * x, a:0, b:1, c:COL.line }] }), front:miniGraph({ win:[1, 1], lines:[{ f:x => .03 + .9 * Math.pow((x + .06) / 1.06, 2), a:0, b:1, c:COL.line }] }), all:miniGraph({ win:[1, 1], lines:[{ f:x => .02 + .9 * Math.pow(2, 9 * (x - 1)), a:0, b:1, c:COL.line }] }) }, SW = { line:"a straight line: the same step every day", front:"a curve that gets steeper by the same amount each time: part of a parabola", all:"a curve that is almost flat, then shoots up: it multiplies" };
    add("shape", "Its graph", `Think about the size of each step, from day to day.`, { ask:{ q:"Which graph shows this town?", ok:k, opts:shufBy(q, ["line", "front", "all"], "shape").map(z => [z, "", MG[z]]), keep:true, ms:1600, why:{ line:k === "line" ? `Yes: ${SW.line}.` : `That is ${SW.line}.`, front:k === "front" ? `Yes: ${SW.front}.` : `That is ${SW.front}.`, all:k === "all" ? `Yes: ${SW.all}.` : `That is ${SW.all}.` } }, w:[SENT(k === "line" ? `A <b>linear</b> relationship: its graph is a line.` : k === "front" ? `A <b>quadratic</b> relationship: its graph is part of a parabola.` : `An <b>exponential</b> relationship: the day is the index.`, { gate:"shape" })] });
    if(k === "front") add("real", "Does anything spread like this?", `In 1905 five muskrats got away from a farm near Prague, and their young spread across Europe. A scientist drew the <b>square root</b> of the area they had reached against the years. The points made a straight line.`, { ask:{ q:"So what kind of relationship is the area itself?", ok:"q", opts:[["l", "Linear"], ["q", "Quadratic"], ["e", "Exponential"]], why:{ q:"Yes: if the square root goes up in a line, the area is the square of that line. It is a moving front.", l:"It is the square root that makes a line. Square it to get the area.", e:"Then the square root would curve up as well. It makes a straight line." } } });
    add("live", "Mystery town", `Drag the day marker and watch. Is it adding, growing its steps, or multiplying? Check the numbers.`, { dur:900, side:mystCard, sideKey:"live" });
  }

  /* ---------------- tab 3: can they keep up? ---------------- */
  const supT = (q, r, d) => vs(q.c + q.r * d), dose = (n, D) => `${vs(n)} ${D}`;
  function stepsCure(add, q, R, set){
    const w = W(), { c, r } = q, D = R.D, L = d => c + r * d, Z = d => Math.pow(2, d), near = vs(R.x0, 1), eL = eqGH(ADD(c, r)), eZ = eqGH(MUL(1, 2)), Dd = cap(w.D);
    const T = xs => cmpT([["Day"], [Dd, "cA"], [w.Ny, "cC"]], xs.map(d => [vs(d), vs(L(d)), vs(Z(d))]));
    add("early", "The first 6 days", `On day 6 there are ${dose(L(6), w.D)} and only ${vs(Z(6))} ${w.many}.`, { dur:4200, lin:.03, say:`Day 6<br>${ORA(dose(L(6), w.D))}<br>${PUR(`${vs(Z(6))} ${w.many}`)}`, w:[{ h:grows([["", [0, 1, 2]], ["early", [0, 2, 4, 6]], ["meet", [0, 3, 6, D, D + 1]]], T), tab:true, until:"last" }] });
    if(set.pred) add("pred", "Can they keep up?", `There are more than ${vs(Math.floor(L(6) / Z(6)))} ${w.D} for every ${w.one}. It looks safe.`, { ask:{ q:w.supQ, hold:true, keep:true, ok:"b", opts:[["a", "Yes, always"], ["b", `No, not after about day ${vs(D)}`], ["c", `No, not after about day ${vs(2 * D + 2)}`]] } });
    add("meet", "Keep going", "", { dur:4600, lin:.03, tipNow:() => `The line and the curve meet at about ${x_} = ${near}. After that there are more ${w.many} than ${w.D}.${verdict("pred", { a:"yes, always", b:`not after about day ${vs(D)}`, c:`not after about day ${vs(2 * D + 2)}` }, "b")}` });
    add("mean", "What does the point mean?", `The point is about (${near}, ${vs(R.y0, 0)}).`, { ask:{ q:"What is true at this point?", ok:"a", opts:[["a", `There are as many ${w.many} as ${w.D}`], ["b", `There are no ${w.many} left`], ["c", `Both go up by the same amount that day`]], why:{ a:`Yes: both are about ${vs(R.y0, 0)}. Before this, there is one for everyone. After it, there isn’t.`, b:`The curve is at about ${vs(R.y0, 0)} there, and still going up.`, c:`They are the same <b>height</b> there. The curve is much steeper than the line.` } }, w:[SENT(`At the point, both equations have the same ${x_} and the same ${y_}.`, { gate:"mean" })] });
    add("last", "The last safe day", `Everyone has to get one on the same day, or it starts all over again.`, { ask:{ q:`What is the last whole day with enough ${w.D} for everyone?`, ok:"a", keep:true, opts:[["z", DayW(D - 1)], ["a", DayW(D)], ["b", DayW(D + 1)]], why:{ a:`Yes: on day ${D} there are ${dose(L(D), w.D)} for ${vs(Z(D))} ${w.many}. On day ${D + 1} there are ${vs(L(D + 1))} for ${vs(Z(D + 1))}.`, b:`On day ${D + 1} there are only ${dose(L(D + 1), w.D)} for ${vs(Z(D + 1))} ${w.many}.`, z:`There are enough on day ${D - 1}, and on day ${D} as well: ${vs(L(D))} for ${vs(Z(D))}.` } }, w:[{ h:() => { const t = told("last"); return cmpT([["Day"], [Dd, "cA"], [w.Ny, "cC"]].concat(t ? [["enough?"]] : []), [D, D + 1].map(d => [vs(d), vs(L(d)), vs(Z(d))].concat(t ? [L(d) >= Z(d) ? "✓" : "✗"] : []))); }, tab:true }] });
    add("eqs", "Two equations", `Let ${x_} be the day. ${Dd} have a start and a step. The ${w.many} double.`, { ask:{ q:"Which two equations are they?", ok:"a", opts:[["a", `${eL}<br>${eZ}`], ["b", `${EQ(`${y_} = ${vs(c + r)}${x_}`)}<br>${eZ}`], ["c", `${eL}<br>${EQ(`${y_} = 2${x_}`)}`]], why:{ a:`Yes. Together they are <b>simultaneous equations</b>: one line, one curve. There is no neat way to solve them with algebra, so use the graph.`, b:`Try ${x_} = 0. The first one gives 0, but there are ${vs(c)} to begin with.`, c:`2${x_} goes up by 2 every day. The ${w.many} double: ${x_} is the index.` } }, w:[{ h:eqGH(ADD(c, r), { col:true }), gate:"eqs" }, { h:eqGH(MUL(1, 2), { col:true }), gate:"eqs" }, { h:`${x_} ≈ ${near}`, ans:true, gate:"eqs" }] });
    const P = R.P, gn = i => P[i].x - R.x0, gW = i => gn(i) < 1.75 ? `about ${vs(gn(i), 0)} more day${Math.round(gn(i)) === 1 ? "" : "s"}` : `about ${vs(gn(i), 0)} more days`, CW = { a:`“${w.pA}”`, b:`“${w.pB(10 * r)}”`, c:`“${w.pC}”` };
    add("choice", "Pay for one thing", `The mayor can pay for only one of these.`, { dur:700, ask:{ q:"Which one buys the most time?", hold:true, keep:true, ok:"c", opts:[["a", w.pA], ["b", w.pB(10 * r)], ["c", w.pC]] } });
    add("comp", "Try all three", "", { dur:9000, lin:.02, tipNow:() => `${w.lab} can work twice as hard and get only ${gW(0)}. Change the <b>multiplier</b> from 2 to 1.5, and it is ${gW(2)}.${verdict("choice", CW, "c")}`, say:() => `<small>${w.pA}</small><br>+ ${vs(gn(0), 0)} day<br><small>${w.pB(10 * r)}</small><br>+ ${vs(gn(1), 0)} day<br><small>${w.pC}</small><br>${PUR(`+ ${vs(gn(2), 0)} days`)}`, w:[{ h:cmpT([["Change"], ["runs out"]], [["none", near], [`${vs(2 * r)} a day`, vs(P[0].x, 1)], [`start with ${vs(c + 10 * r)}`, vs(P[1].x, 1)], ["× 1.5", vs(P[2].x, 1)]].map(z => [z[0], `day ${z[1]}`])), tab:true }] });
    add("other", "Another point", `Look to the left of 0. The line and the curve meet there too, at about ${x_} = ${vs(R.xn, 1)}.`, { dur:2400, ask:{ q:"What does this one mean in the story?", ok:"a", opts:[["a", "Nothing: it is before the start"], ["b", `The ${w.D} are ${vs(-R.xn, 1)} days late`], ["c", `There are fewer than 0 ${w.many}`]], why:{ a:`Yes. It is a solution of the equations, but there was no day ${vs(R.xn, 1)}. Always check what a solution means.`, b:`${x_} counts the days after the start. This is before the start.`, c:`Here ${y_} is about ${vs(Math.pow(2, R.xn), 1)}, which is more than 0. It is ${x_} that is less than 0.` } }, w:[SENT(`${x_} ≈ ${vs(R.xn, 1)} solves the equations too. It has no meaning here.`, { gate:"other" })] });
    add("live", "Explore", `Can you make it last until day 14 without changing the multiplier? What would ${w.lab.toLowerCase()} have to do?`, { dur:900, side:cureCard, sideKey:"live" });
  }

  /* ---------------- tab 4: slow it down ---------------- */
  const RATES = [[2, 1], [1.5, 2], [1.2, 5], [1.1, 10]];
  const rateTab = L => cmpT([["Multiplier", "cC"], ["doubles in"], ["everyone by"]], L.map(a => [`× ${vs(a)}`, a === 2 ? "1 day" : `${vs(dblT(a), 1)} days`, DayW(Math.ceil(toPop(a) - 1e-9))]));
  function tailSteps(add, q, w, one){
    if(one) add("one", "What stops it growing?", `Start with 64 ${w.many}. ${w.stop}`, { ask:{ q:"What is the multiplier now?", ok:"a", opts:[["a", "1"], ["b", "1.5"], ["c", "0"]], why:{ a:`Yes: 2 × ½ = 1. The number stays the same, day after day.`, b:`Each day it is × 2, and then × ½.`, c:`× 0 would mean they are all gone tomorrow. Each day it is × 2, and then × ½.` } }, w:[SENT(`More than 1, it grows. Exactly 1, it stays the same. Less than 1, it dies out.`, { gate:"one" })] });
    add("less", "Less than 1", w.less, { dur:4800, lin:.04, ask:{ q:"What is the multiplier now?", ok:"a", opts:[["a", "0.9"], ["b", "0.1"], ["c", `${MINUS}0.1`]], why:{ a:`Yes: 1 in 10 goes and 9 in 10 are left, so × 0.9 every day. It halves in about 7 days.`, b:`That is what goes: 1 in 10. What is left is 9 in 10.`, c:`Something is taken away, but it is still multiplying: 9 in 10 are left.` } }, w:[{ h:EQ(`${y_} = 1024 × 0.9<sup>${x_}</sup>`), gate:"less" }] });
    add("live", "Explore", `Drag the purple point left or right along the dotted line. That changes the multiplier. How small does it have to be for everyone to be safe for 100 days?`, { dur:900, side:slowCard, sideKey:"live" });
  }
  function stepsSlow(add, q, R, set){
    const w = W(), n = q.n, a = R.a, ya = R.y10, D2 = Math.ceil(toPop(a) - 1e-9);
    add("base", "One new person a day", `${w.base} On day 10 all 1024 people ${w.have}.`, { dur:5600, lin:.03, say:`${PUR("× 2")} every day<br>Day 10: ${vs(POP)}` });
    if(set.pred) add("pred", n === 2 ? "Half as often" : "Less often", w.slow(n), { ask:{ q:`How many ${w.many} on day 10 now?`, hold:true, keep:true, ok:"c", opts:[["a", `${vs(POP / n, 0)}: 1024 ÷ ${n}`], ["b", `More than ${vs(POP / n, 0)}`], ["c", `Far fewer than ${vs(POP / n, 0)}`]] } });
    add("half", "Watch both towns", "", { dur:6400, lin:.03, tipNow:() => `On day 10 there are only about ${vs(ya, 0)}, not ${vs(POP / n, 0)}. That is ${ya / POP * 100 < 1 ? "less than 1%" : `about ${vs(ya / POP * 100, 0)}%`} of what it was.${verdict("pred", { a:`${vs(POP / n, 0)}`, b:`more than ${vs(POP / n, 0)}`, c:`far fewer than ${vs(POP / n, 0)}` }, "c")}`, say:`Day 10<br>before: ${vs(POP)}<br>now: ${PUR(`about ${vs(ya, 0)}`)}` });
    add("mult", "Why so few?", `Think about 1 ${w.one}, and how many there are 1 day later.`, { ask:{ q:"What is it multiplied by each day now?", ok:"a", opts:[["a", vs(a)], ["b", vs(2 / n)], ["c", vs(1 / n)]], why:{ a:`Yes: it is still there, with ${n === 2 ? "half" : `1/${n}`} as many new ones: 1 + ${vs(1 / n)} = ${vs(a)}. And ${vs(a)}<sup>10</sup> is about ${vs(ya, 0)}.`, b:n === 2 ? `× 1 would mean no new ones at all. There are still some.` : `That would be fewer than there were before. Nobody stops having it.`, c:`That is only the new ones. ${w.stays}: 1 + ${vs(1 / n)}.` } }, w:[{ h:eqGH(MUL(1, 2), { col:true }), gate:"mult" }, { h:eqGH(Object.assign(MUL(1, a), { dec:true }), { col:true }), gate:"mult" }, SENT(`The change is made again every day, so it is multiplied up too.`, { gate:"mult" })] });
    add("more", "Slower and slower", `The same curve, stretched out. Every one of them gets to 1024 in the end, but look how much later.`, { dur:7600, lin:.03, w:[{ h:rateTab(RATES.map(z => z[0])), tab:true }], say:() => `Everyone by<br>${PUR("× 2")} &nbsp;day 10<br>${PUR("× 1.1")} &nbsp;day 73` });
    add("dbl", "How long to double?", `Take the slowest one: ${w.rare(10)}, so × 1.1.`, { ask:{ q:"How long until the number doubles?", ok:"a", opts:[["a", "About 7 days"], ["b", "10 days"], ["c", "20 days"]], why:{ a:`Yes: 1.1<sup>7</sup> is about 1.95. It is sooner than 10 days, because the new ones pass it on too.`, b:`That would be true if only the first ones passed it on. The new ones pass it on too.`, c:`It is sooner than that: 1.1<sup>20</sup> is more than 6.` } } });
    tailSteps(add, q, w, true);
  }
  function stepsPlans(add, q, R, set){
    const w = W(), c = q.c, f0 = R.f0, f1 = R.f1, d2 = Math.ceil(R.f2 - 1e-9), PW = { a:"Plan 1", b:"Plan 2", c:"no difference" };
    add("base", "Do nothing", `If nobody does anything, all 1024 people ${w.have} by day ${vs(f0)}.`, { dur:4600, lin:.03, say:`Do nothing<br>${PUR("× 2")} every day<br>Everyone by day ${vs(f0)}`, w:[{ h:eqGH(MUL(c, 2), { col:true }) }] });
    if(set.pred) add("pred", "Which plan?", `Plan 1: ${w.p1} Plan 2: ${w.p2}`, { ask:{ q:"Which plan buys more time?", hold:true, keep:true, ok:"b", opts:[["a", `Plan 1: ${w.p1n.toLowerCase()} today`], ["b", `Plan 2: ${w.p2n.toLowerCase()} from now on`], ["c", "They are the same"]] } });
    add("p1", "Plan 1", w.p1, { dur:5200, lin:.03, ask:{ q:`Now it starts from ${vs(c / 2)}, not ${vs(c)}. How much later is everyone reached?`, ok:"a", opts:[["a", "1 day later"], ["b", `${vs(f0)} days later`], ["c", "Never"]], why:{ a:`Yes: ${vs(c / 2)} becomes ${vs(c)} after one day, and then it is just as it was. Halving the number once buys one doubling.`, b:`Half as many doesn’t mean twice as long. It takes 1 day to double back to ${vs(c)}.`, c:`It still doubles every day.` } }, w:[{ h:`Plan 1: ${eqGH(MUL(c / 2, 2), { col:true })}`, gate:"p1" }] });
    add("p2", "Plan 2", "", { dur:5600, lin:.03, tipNow:() => `Now it is × 1.5 every day, and it takes until day ${vs(d2)}. Plan 1 changed the <b>start</b>. Plan 2 changed the <b>multiplier</b>.${verdict("pred", PW, "b")}`, say:`Everyone by<br><small>Do nothing</small> day ${vs(f0)}<br><small>Plan 1</small> day ${vs(f1)}<br><small>Plan 2</small> ${PUR(`day ${vs(d2)}`)}`, w:[{ h:`Plan 2: ${eqGH(MUL(c, 1.5), { col:true })}`.replace("(1½)", "1.5") }] });
    add("cmp", "The three graphs", `“Do nothing” is grey. Plan 1 is blue. Plan 2 is purple.`, { dur:3600, lin:.04, ask:{ q:"What did Plan 1 do to the curve?", ok:"a", opts:[["a", "It moved it 1 day to the right"], ["b", "It made it half as steep"], ["c", "It stopped it from curving"]], why:{ a:`Yes: it is the same curve, 1 day later: ${vs(c / 2)} × 2<sup>${x_}</sup>. Plan 2 is a different curve: it bends up more slowly.`, b:`Follow them both up. They climb side by side, 1 day apart.`, c:`It still doubles every day, so it still curves.` } }, w:[SENT(`A new start moves the curve across. A new multiplier changes its shape.`, { gate:"cmp" })] });
    add("every", "Every day", `${w.p1e}`, { ask:{ q:"What would happen?", ok:"a", opts:[["a", "It would never grow"], ["b", `Everyone, 2 days later`], ["c", "It would be gone in 2 days"]], why:{ a:`Yes: × 2 and then × ½ is × 1. Doing it every day changes the multiplier.`, b:`Doing it once buys 1 day. Doing it every day cancels the doubling, every day.`, c:`Each day it doubles, and then it is halved. It stays the same.` } }, w:[SENT(`Once changes the start. Every day changes the multiplier.`, { gate:"every" })] });
    add("more", "Slower and slower", `The same curve, stretched out. These all start from 1. Every one of them gets to 1024 in the end, but look how much later.`, { dur:7600, lin:.03, w:[{ h:rateTab(RATES.map(z => z[0])), tab:true }], say:() => `Everyone by<br>${PUR("× 2")} &nbsp;day 10<br>${PUR("× 1.1")} &nbsp;day 73` });
    tailSteps(add, q, w);
  }

  /* ---------------- tab 5: it has to bend ---------------- */
  const simT = seed => wayRand(gridOf(SIDE, SIDE), seed), muN = (a, b) => `× ${vs(b / a, b === 2 * a ? 0 : 2)}`;
  const recS = (ys, days, hy, mu) => `<table class="rec"><tr><th>${mu && mu.r ? "Round" : "Day"}</th><th>${EQ(`2<sup>${x_}</sup>`)}</th><th>${hy}</th><th>${mu && mu.on ? "multiplier" : ""}</th></tr>${days.map((d, i) => `<tr><td>${vs(d)}</td><td class="lt">${vs(Math.pow(2, d))}</td><td>${vs(ys[d])}</td><td class="st mu">${mu && mu.on && i ? `<span>${muN(ys[d - 1], ys[d])}</span>` : ""}</td></tr>`).join("")}</table>`;
  const fastDay = ys => { let b = 1; for(let d = 1; d < ys.length; d++) if(ys[d] - ys[d - 1] > ys[b] - ys[b - 1]) b = d; return b; };
  function stepsBend(add, q, R, set){
    const w = W(), T = simT(q.seed), ys = T.ys, y10 = ys[10], rd = Math.round(y10 / 10) * 10, fd = fastDay(ys), last = ys.length - 1;
    add("over", "Day 11", `The rule ${eqGH(MUL(1, 2))} says 1024 on day 10, and 2048 on day 11. But there are only 1024 people in the town.`, { dur:3600, lin:.04, ask:{ q:"What is wrong with the rule?", ok:"a", opts:[["a", w.nob], ["b", w.tired], ["c", "Nothing is wrong"]], why:{ a:`Yes. A rule is only good while it matches the story.`, b:`Even at the same speed, there are only 1024 people.`, c:`2048 is twice as many as there are people in the town.` } } });
    if(set.pred) add("pred", "At random", w.rand, { ask:{ q:`The rule says 1024 on day 10. How many will there be this time?`, hold:true, keep:true, ok:"b", opts:[["a", "All 1024"], ["b", "About 570"], ["c", "About 100"]] } });
    add("play", "Watch it spread", "", { dur:8800, lin:.02, tipNow:() => `On day 10 there are ${vs(y10)}. More and more of them ${w.wast}: each × is a wasted turn.${verdict("pred", { a:"all 1024", b:"about 570", c:"about 100" }, "b")}`, say:`Day 10<br>the rule: 1024<br>this town: ${PUR(vs(y10))}`, w:[{ h:() => recS(ys, doneS("rest") ? [0, 2, 4, 6, 8, 10, 12, 14] : doneS("play") ? [0, 5, 6, 7, 8, 9, 10] : [0, 1, 2], cap(w.many)), tab:true, until:"mult" }] });
    add("mult", "The multiplier", `Divide each day’s number by the number for the day before.`, { ask:{ q:"What happens to the multiplier?", ok:"a", opts:[["a", "It gets smaller, closer to 1"], ["b", "It stays at 2"], ["c", "It goes below 1"]], why:{ a:`Yes: from 2 down to ${vs(ys[10] / ys[9], 1)} by day 10. The fuller the town, the more turns are wasted.`, b:`It does at the start. Look at the last few days.`, c:`Then there would be fewer than the day before. Nobody is taken away here.` } }, w:[{ h:() => recS(ys, told("mult") ? [4, 5, 6, 7, 8, 9, 10] : [4, 5, 6, 7, 8, 9, 10], cap(w.many), { on:told("mult") }), tab:true }] });
    add("rest", "Until everyone", `It slows down, and levels off when nearly everyone ${w.has}. The curve is shaped like a stretched S.`, { dur:5600, lin:.03, say:`Fast in the middle,<br>slow at both ends` });
    add("fast", "The fastest day", `Look for the steepest part of the curve.`, { ask:{ q:w.most, ok:"a", opts:[["a", `When about half ${w.have}`], ["b", "On day 1"], ["c", "At the very end"]], why:{ a:`Yes: day ${fd}, with ${vs(ys[fd] - ys[fd - 1])} new in one day. There are plenty to pass it on, and plenty left to reach.`, b:`Only 1 new one on day 1.`, c:`By then nearly everyone ${w.has} already.` } }, w:[SENT(`Steepest on day ${fd}: ${vs(ys[fd] - ys[fd - 1])} new in one day.`, { gate:"fast" })] });
    add("good", "When is the rule good?", `Compare the two curves.`, { ask:{ q:`When does ${EQ(`2<sup>${x_}</sup>`)} match this town?`, ok:"a", opts:[["a", "At the start"], ["b", "All the way"], ["c", "At the end"]], why:{ a:`Yes: while nearly everyone can still be reached. That is when people have to decide what to do.`, b:`On day 10 the rule says 1024 and the town has ${vs(y10)}.`, c:`At the end the rule keeps on doubling, and the town is full.` } }, w:[SENT(`${EQ(`2<sup>${x_}</sup>`)} is a good model at the start, and a bad one later.`, { gate:"good" })] });
    add("live", "Explore", `Run it again: the numbers change a little, and the shape doesn’t. To use your own class, stand up, count, and press the pencil.`, { dur:900, side:bendCard, sideKey:"live" });
  }
  /* a class that stood up: made up, or the class's own numbers */
  const lastDbl = ys => { let d = 0; while(d + 1 < ys.length && ys[d + 1] === 2 * ys[d]) d++; return d; };
  function stepsClass(add, q, R, set){
    const ys = q.ys, N = q.N, n = ys.length - 1, dd = lastDbl(ys), fd = fastDay(ys), all = [...Array(n + 1).keys()], full = ys[n] >= N;
    add("dots", "Round by round", `${ys.map(v => vs(v)).join(", ")}. The dark ones have just stood up.`, { dur:Math.max(5200, n * 900), lin:.03, say:`${N} people<br>${n} rounds`, w:[{ h:() => recS(ys, doneS("dots") ? all : [0, 1, 2], "Standing", { r:1, on:told("mult") }), tab:true }] });
    add("rule", "What the rule says", `If nobody is ever picked twice, the number standing doubles: ${eqGH(MUL(1, 2))}.`, { dur:2600, ask:{ q:"Until which round did it double every time?", ok:"a", keep:true, opts:[dd > 1 ? ["b", `Round ${dd - 1}`] : ["c2", `Round ${dd + 2}`], ["a", dd === 0 ? "It never doubled" : `Round ${dd}`], ["c", `Round ${dd + 1}`]], why:{ a:dd === 0 ? `Right: from ${vs(ys[0])} to ${vs(ys[1])} is not double.` : `Yes: ${ys.slice(0, dd + 1).map(v => vs(v)).join(", ")}. Then ${vs(ys[dd])} became ${vs(ys[dd + 1])}, not ${vs(2 * ys[dd])}.`, b:`It doubled in round ${dd} too: ${vs(ys[dd - 1])} to ${vs(ys[dd])}.`, c:`In round ${dd + 1} it went from ${vs(ys[dd])} to ${vs(ys[dd + 1])}. Double would be ${vs(2 * ys[dd])}.`, c2:`Check round ${dd + 1}: ${vs(ys[dd])} to ${vs(ys[dd + 1])}.` } } });
    add("mult", "The multiplier", `Divide each number by the one before it.`, { ask:{ q:"What happens to the multiplier?", ok:"a", opts:[["a", "It gets smaller, closer to 1"], ["b", "It stays at 2"], ["c", "It gets bigger"]], why:{ a:`Yes: it starts near 2, and by the last round it is ${muN(ys[n - 1], ys[n]).replace("× ", "")}.`, b:`Only at the start. Look at the last few rounds.`, c:`Look at the last few rounds: ${muN(ys[n - 2], ys[n - 1])}, then ${muN(ys[n - 1], ys[n])}.` } } });
    add("why", "Why does it bend?", `Think about round ${vs(n)}. Who was picked?`, { ask:{ q:"Why did fewer people stand up near the end?", ok:"a", opts:[["a", "They were picked, but were standing already"], ["b", "Fewer people were picking"], ["c", "They got tired of standing"]], why:{ a:`Yes: in the last round, ${vs(ys[n - 1])} people picked someone, and only ${vs(ys[n] - ys[n - 1])} ${ys[n] - ys[n - 1] === 1 ? "was" : "were"} new.`, b:`More people were picking than ever: ${vs(ys[n - 1])} of them.`, c:`Everyone who stood up stayed up.` } }, w:[SENT(`The fuller the room, the more picks are wasted.`, { gate:"why" })] });
    add("twice", "Twice as many people", `Think about the early rounds, when it nearly doubles.`, { ask:{ q:`In a group of ${vs(2 * N)}, about how many more rounds would it take?`, ok:"a", opts:[["a", "About 2 more"], ["b", `About ${vs(n)} more`], ["c", "None"]], why:{ a:`Yes: one more doubling at the start, and a little longer at the end to find the last few.`, b:`Twice the people doesn’t mean twice the time. One more doubling nearly does it.`, c:`There are twice as many to reach, so it takes a little longer.` } }, w:[SENT(`Twice the people: only about 2 more rounds.`, { gate:"twice" })] });
    add("live", "Explore", `Run some more classes of ${vs(N)} on the computer. Is ${q.own ? "your class" : "this class"} like them?`, { dur:900, side:classCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES: towns, and their graphs
     ===================================================================== */
  /* questions whose answer moves in on the board */
  const REVEAL = ["next", "use", "full", "shape", "real", "which", "restA", "mean", "last", "other", "dbl", "one", "every", "p1", "fast", "good", "less", "cmp"];
  const CA = COL.step, CB = COL.tealD, CC3 = COL.times, CS = COL.start, CWAY = [CA, CB, CC3];
  const PALS = { line:BAR.add, front:BAR.teal, all:BAR.mul, grey:["#e2e8f0", "#94a3b8", "#475569"], blue:["#dbeafe", "#60a5fa", "#1d4ed8"] };
  const TOWN = () => gridOf(SIDE, SIDE), townOf = (r, seed, c) => r.t === "line" ? wayLine(TOWN(), r.s) : r.t === "front" ? wayFront(TOWN(), r.c) : wayAll(TOWN(), r.b, seed || 1, c);
  const eT = (k, a, b) => ease(seg(G.e, a == null ? .05 : a, b == null ? .95 : b)), linS0 = k => k > 0 && !!ST[k].lin;
  /* words in lines no wider than w */
  function wrapT(t, w, fs, cls){ const out = []; let l = ""; t.split(" ").forEach(x => { const n = l ? l + " " + x : x; if(l && txW(n, fs, cls || "ui") > w){ out.push(l); l = x; } else l = n; }); if(l) out.push(l); return out; }
  /* the scoreboard along the top */
  function boardS(sp, x0, x1, y, items, fs0){
    const u = G.u, gap = u * 1.5; let fs = fs0 || u * 1.22; const w = () => items.reduce((s, i) => s + txW(i[4] || i[1], fs, i[3] || "mt"), 0) + gap * (items.length - 1); if(w() > x1 - x0) fs *= Math.max(.55, (x1 - x0 - gap * (items.length - 1)) / (w() - gap * (items.length - 1)));
    let x = x0; items.forEach(i => { sp.push(txS("sb" + i[0], x, y, i[1], { a:"start", fs, c:i[2], cls:i[3] || "mt", fix:true, z:3, own:true, cnt:true, halo:false })); x += Math.max(txW(i[1], fs, i[3] || "mt"), txW(i[4] || i[1], fs, i[3] || "mt")) + gap; });
  }
  const tagS = (sp, key, x, y, words, o) => { const u = G.u, fs = (o && o.fs) || u * .92, w = txW(words, fs, "ui") / 2 + u * .4; sp.push(txS(key, clamp(x, (o && o.x0 != null ? o.x0 : 4) + w, (o && o.x1 != null ? o.x1 : G.W - 4) - w), y, words, Object.assign({ cls:"ui", fs, c:"#4c1d95", bg:"#ede9fe", bc:"#c4b5fd", fix:true, own:true, z:4 }, o))); };

  /* ---------------- a graph whose upright axis can turn into a ladder: each line 10 times the one below ---------------- */
  function ladF(F, lam){ const lt = Math.log10(F.y1), LY = v => F.B - Math.log10(Math.max(v, 1)) / lt * (F.B - F.y); return Object.assign({}, F, { lam:lam || 0, V:v => lam ? lerp(F.Y(v), LY(v), lam) : F.Y(v), LY }); }
  function axLad(sp, F, o){
    const lam = F.lam; if(lam < 1) axB(sp, F, Object.assign({}, o, { o:(o.o == null ? 1 : o.o) * (1 - seg(lam, 0, .5)) })); if(lam <= 0) return;
    const u = G.u, op = seg(lam, .4, 1) * (o.o == null ? 1 : o.o), fs = u * .82, L = []; let h = "", h2 = "";
    for(let p = 0; Math.pow(10, p) <= F.y1 * 1.0001; p++){ const y = F.LY(Math.pow(10, p)); h += `M${f1(F.x)} ${f1(y)}H${f1(F.R)}`; L.push({ x:F.x - u * .42, y:y + fs * .34, a:"end", h:vs(Math.pow(10, p)), halo:true }); }
    sp.push(rawS("lgG", `<path d="${h}" stroke="#c7b8f5" stroke-width="1.4" fill="none"/>`, { z:0, o:op }), { t:"nums", k:"lgY", list:L, fs, o:op, z:0 });
    sp.push(rawS("lgA", `<path d="M${f1(F.x)} ${f1(F.y - u * .3)}V${f1(F.B)}H${f1(F.R + u * .4)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2 }));
    if(lam >= .5){ const xs = o.xs || [1, 2, 5, 10, 20, 50], xl = xs.find(s => s * F.sx >= txW("100", fs) + u * .75) || xs[xs.length - 1], xa = []; for(let i = Math.ceil(F.x0 / xl - 1e-9); i * xl <= F.x1 + 1e-9; i++) if(F.X(i * xl) > F.x - 1) xa.push({ x:F.X(i * xl), y:F.B + fs * 1.25, a:"middle", h:vs(i * xl) }); sp.push({ t:"nums", k:"lgX", list:xa, fs, o:op, z:0 }); const ts = Math.min(u * .84, 17); if(o.xt) sp.push(txS("lgT", (F.x + F.R) / 2, F.B + fs * 1.25 + ts * 1.5 + (o.xty || 0), o.xt, { cls:"ui", fs:ts, c:COL.line, o:op, fix:true, z:2 })); if(o.yt) sp.push(txS("lgU", o.ytx, F.y - u * .98, o.yt, { cls:"ui", fs:ts, c:COL.line, a:"start", o:op, fix:true, z:2 })); }
  }
  /* a curve on such a graph; it stops at the top of the town, and goes on along it as a dashed line */
  function runS(sp, key, F, f, n, c, o){
    o = o || {}; const cap0 = o.cap || Infinity, P = [], m = 90; let full = null; for(let i = 0; i <= m; i++){ const x = lerp(o.a || 0, n, i / m), v = f(x); if(v >= cap0){ if(full == null){ let lo = i ? lerp(o.a || 0, n, (i - 1) / m) : x, hi = x; for(let j = 0; j < 30; j++){ const z = (lo + hi) / 2; if(f(z) >= cap0) hi = z; else lo = z; } full = hi; P.push([F.X(hi), F.V(cap0)]); } break; } if(x > F.x1 + 1e-6 || v > F.y1 * 1.02) break; P.push([F.X(x), F.V(v)]); }
    if(P.length > 1) sp.push(plS(key, P, c, Object.assign({ sw:lw(), z:2, soft:true }, o.s || {}))); if(full != null && n > full + .02) sp.push(plS(key + "c", [[F.X(full), F.V(cap0)], [F.X(Math.min(n, F.x1)), F.V(cap0)]], c, Object.assign({ sw:lw() * .7, z:2, soft:true, dash:"3 5" }, o.s || {})));
    return P;
  }
  const popL = (sp, F, words, op, right) => { const y = F.V ? F.V(POP) : F.Y(POP), u = G.u; op = op == null ? 1 : op; if(y < F.y - 2) return; sp.push(lnS("popL", [F.x, y], [F.R + u * .3, y], "#475569", { sw:1.8, dash:"2 5", z:1, o:op }), txS("popT", right ? F.R + u * .3 : F.x + u * .5, y - u * (right ? .66 : .4), words, { a:right ? "end" : "start", cls:"ui", fs:Math.min(u * .8, 15), c:"#475569", fix:true, o:op, z:3 })); };

  /* ---------------- towns in a row (tabs 1 and 4) ----------------
     m = 0: the towns are big, with their rules · m = 1: small, along the top, with the graph under them · m = 2: only the graph */
  function rowLay(b, runs, m){
    const u = G.u, n = runs.length, wide = b.w > b.h * 1.05 || b.w > 460, gap = u * (wide ? 1 : .8), fr = clamp(u * .76, 12.5, 19), fn = u * 1.04, dayH = u * 1.9, out = [];
    let A, s, headH = 0; const big = [];
    if(wide){
      const lines = w => runs.map(r => wrapT(r.rule, w, fr)); s = Math.min((b.w - (n - 1) * gap) / n, b.h * .8); let L = 0;
      for(let i = 0; i < 6; i++){ L = Math.max(...lines(Math.max(s, (b.w - (n - 1) * gap) / n - u * .3)).map(a => a.length)); headH = u * 1.5 + L * fr * 1.26 + u * .55; const z = Math.min((b.w - (n - 1) * gap) / n, b.h - dayH - headH - u * 2); if(Math.abs(z - s) < .5) break; s = z; }
      s = Math.max(40, s); const cw = (b.w - (n - 1) * gap) / n, H = dayH + headH + s + u * 2, y0 = b.y + Math.max(0, (b.h - H) * .42), LL = lines(Math.max(s, cw - u * .3));
      runs.forEach((r, i) => { const x = b.x + i * (cw + gap), tw = Math.max(s, cw - u * .3), xc = x + (cw - Math.max(s, 0)) / 2 * (n === 3 ? 0 : 0); big.push({ cw, x:xc, y:y0 + dayH + headH, s, nx:x, ny:y0 + dayH + u * 1, rx:x, ry:y0 + dayH + u * 1 + fr * 1.5, lines:LL[i], vx:x, vy:y0 + dayH + headH + s + u * 1.7, va:"start", vf:u * 1.55 }); });
      big.dx = b.x; big.dy = y0 + u * 1.2;
    } else {
      s = Math.min((b.h - dayH - (n - 1) * gap) / n, b.w * .44); const tx = b.x + s + u * .9, tw = b.x + b.w - tx;
      runs.forEach((r, i) => { const y = b.y + dayH + i * (s + gap), L = wrapT(r.rule, tw, fr); big.push({ cw:tw, x:b.x, y, s, nx:tx, ny:y + u * 1.05, rx:tx, ry:y + u * 1.05 + fr * 1.4, lines:L, vx:tx, vy:Math.min(y + s - u * .15, Math.max(y + s - u * .15, 0)), va:"start", vf:u * 1.7 }); }); big.dx = b.x; big.dy = b.y + u * 1.2;
    }
    const ds = wide ? txW("Day 10", u * 1.22, "ui") + u * 1.4 : 0, y1 = b.y + (wide ? 0 : u * 1.75), cw = (b.w - ds) / n, vw = Math.max(txW("1024", u * 1.24), ...runs.map(r => txW(r.L, fn * 1.12, "ui") * (r.L.length > 6 ? .8 : 1))) + u * .5, s1 = clamp(cw - vw - u * 1.1, u * 2.45, u * 4.9), sm = runs.map((r, i) => { const x = b.x + ds + i * cw; return { x, y:y1 + 2, s:s1, nf:Math.min(fn * 1.12, (cw - s1 - u * 1) / txW(r.L, 1, "ui")), nx:x + s1 + u * .5, ny:y1 + u * 1.15, vx:x + s1 + u * .5, vy:y1 + clamp(s1, u * 2.45, u * 2.9), vf:u * 1.24 }; });
    const q = ease(clamp(m, 0, 1)), gone = 1 - seg(m, 1, 1.6);
    big.forEach((g, i) => { const h = sm[i]; out.push({ x:lerp(g.x, h.x, q), y:lerp(g.y, h.y, q), s:lerp(g.s, h.s, q), nx:lerp(g.nx, h.nx, q), ny:lerp(g.ny, h.ny, q), rx:g.rx, ry:g.ry, lines:g.lines, vx:lerp(g.vx, h.vx, q), vy:lerp(g.vy, h.vy, q), vf:lerp(g.vf, h.vf, q), nf:lerp(fn * 1.12, h.nf, q), mw:g.cw - txW(runs[i].L, fn * 1.12, "ui") - u * .8, fr }); });
    out.day = { x:lerp(big.dx, b.x, q), y:lerp(big.dy, b.y + u * 1.25, q), fs:lerp(u * 1.5, u * 1.22, q) }; out.rule = 1 - seg(m, 0, .35); out.o = gone; out.fn = fn;
    const top = lerp(0, (wide ? 0 : u * 1.75) + s1 + u * .9, seg(2 - m, 0, 1)); out.gb = { x:b.x, y:b.y + top, w:b.w, h:b.h - top }; return out;
  }
  /* runs = [{ T, d, C, c, L letter, name, rule, y(x), o }] */
  function rowS(sp, L, runs, day){
    const u = G.u; if(L.o > .003) sp.push(txS("rowD", L.day.x, L.day.y, `Day ${vs(day)}`, { a:"start", cls:"ui", fs:L.day.fs, c:COL.ink, fix:true, own:true, cnt:true, halo:false }));
    runs.forEach((r, i) => {
      const g = L[i], op = (r.o == null ? 1 : r.o) * L.o; if(op <= .003) return; townS(sp, "tw" + i, { x:g.x, y:g.y, w:g.s, h:g.s }, r.T, r.d, { C:r.C, o:op, edge:r.C[1] });
      sp.push(txS("twN" + i, g.nx, g.ny, r.L, { a:"start", cls:"ui", fs:g.nf, c:r.c, fix:true, own:true, o:op, halo:false })); if(L.rule > .003){ sp.push(txS("twM" + i, g.nx + txW(r.L, L.fn * 1.12, "ui") + u * .5, g.ny, r.name, { a:"start", cls:"ui", fs:Math.min(L.fn * .92, g.mw / txW(r.name || "x", 1, "ui")), c:COL.ink, fix:true, own:true, o:op * L.rule, halo:false })); g.lines.forEach((t, j) => sp.push(txS("twR" + i + j, g.rx, g.ry + j * g.fr * 1.26, t, { a:"start", cls:"ui", fs:g.fr, c:"#475569", fix:true, own:true, o:op * L.rule, halo:false }))); }
      sp.push(txS("twV" + i, g.vx, g.vy, vs(countAt(r.T, r.d)), { a:"start", fs:g.vf, c:r.c, fix:true, own:true, cnt:true, o:op, halo:false }));
    });
  }

  /* ---------------- tab 1 ---------------- */
  const raceMap = q => shufBy(q, [0, 1, 2], "map");
  function raceSt(k){ const id = idAt(k); return { d:k < IDX.five ? 0 : k < IDX.nine ? 5 : k < IDX.ten ? 9 : id === "restA" ? 10 + 6 * rv(k, "restA") : id === "live" ? 16 : 10, m:atS(k, "which") ? 1 : 0 }; }
  function raceRuns(d, s){ const q = S.q, R = S.R, w = W(), r = s == null ? R.r : [LINE(s), R.r[1], R.r[2]]; return r.map((x, i) => ({ T:townOf(x, q.seed), d, C:PALS[x.t], c:CWAY[i], L:"ABC"[i], name:nameW(x), rule:ruleW(x), y:t => valW(x, t) })); }
  function scRace(sp, k){
    const q = S.q, u = G.u, e = G.e, live = k === S.step && liveOn(), id = idAt(k), b = boxAt(k), B = raceSt(k), A = k > 0 && e < 1 ? raceSt(k - 1) : B, lin = linS0(k), L = live ? needLive() : null;
    const wh = id === "which" && e < 1, m = live ? 1 : wh ? lerp(A.m, B.m, seg(e, 0, .3)) : lerp(A.m, B.m, e), d = live ? L.d : id === "which" ? 10 : lerp(A.d, B.d, lin ? seg(e, .02, .98) : eT(k)), day = Math.floor(d + 1e-6), runs = raceRuns(d, live ? L.s : null), Y = rowLay(b, runs, m); rowS(sp, Y, runs, day);
    G.hits = []; if(m < .5) { G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return; }
    const go = seg(m, .6, 1), yf = v => vs(v), l = leftM([1240], yf, "race"), x1 = live ? 17.4 : id === "restA" ? lerp(11.4, 17.4, rv(k, "restA")) : 11.4, gd = wh ? 10 * seg(e, .34, .98) : live ? L.d : d, F = ladF(plotAt(k, { x0:0, x1, y0:0, y1:1240 }, { box:Y.gb, l, top:2.1, bot:live ? 4.6 : 2.9 }), live ? L.lam : 0), lit = id === "which" ? rv(k, "which") : 1, map = raceMap(q);
    axLad(sp, F, { yf, xt:"Day", yt:W().Ny, ytx:F.x - l + u * .4, xs:[1, 2, 5, 10], o:go, xty:live ? u * 1.7 : 0 }); let side = 0;
    const ends = [];
    runs.forEach((r, i) => {
      const c = mixC("#475569", r.c, lit), f = x => r.y(x); runS(sp, "rg" + i, F, f, gd, c, { cap:POP, s:{ o:go * (live ? .95 : 1) } }); let g = "";
      for(let j = 0; j <= Math.floor(gd + 1e-6); j++){ const v = Math.min(POP, f(j)); g += `<circle cx="${f1(F.X(j))}" cy="${f1(F.V(v))}" r="${f1(Math.min(u * .26, F.sx * .3))}" fill="${c}" stroke="#fff" stroke-width="1.2"/>`; } sp.push(rawS("rp" + i, g, { z:3, o:go }));
      const v = Math.min(POP, f(gd)); ends.push({ i, y:F.V(v), x:F.X(gd), c, r }); if(id === "which" && !live) G.hits.push({ v:String(map.indexOf(i) + 1), pts:Array.from({ length:25 }, (_, j) => { const x = 10 * j / 24; return [F.X(x), F.V(Math.min(POP, f(x)))]; }) });
    });
    /* a badge at the end of each graph: a number until the class has said which is which, then the town's letter */
    const bo = go * (wh ? seg(e, .96, 1) : live ? seg(gd, 3.4, 4) : 1); if(bo > .003){
      const rr = u * .72, Z = ends.map(z => { const f = z.r.y, full = f(gd) >= POP; let xc = gd; if(full){ let lo = 0, hi = gd; for(let j = 0; j < 40; j++){ const mm = (lo + hi) / 2; if(f(mm) >= POP) hi = mm; else lo = mm; } xc = hi; } return { z, full, x:full ? F.X(xc) : F.X(gd) + u * 1.35, y:full ? F.V(POP) - u * 1.15 : Math.min(F.V(f(gd)), F.B - rr - 2) }; });
      Z.filter(a => a.full).sort((a, c) => a.x - c.x).forEach((a, j, A) => { if(j && a.x - A[j - 1].x < rr * 2.2) a.x = A[j - 1].x + rr * 2.2; }); const N = Z.filter(a => !a.full).sort((a, c) => c.y - a.y); N.forEach((a, j) => { if(j && N[j - 1].y - a.y < rr * 2.2) a.y = N[j - 1].y - rr * 2.2; });
      if(live){ const w = txW("everyone: 1024", 1, "ui") * Math.min(u * .8, 15), top = Z.filter(a => a.y < F.V(POP) + u * .9), free = (x0, x1) => !top.some(a => a.x + rr > x0 && a.x - rr < x1); side = free(F.x + u * .4, F.x + u * .7 + w) ? 0 : free(F.R + u * .1 - w, F.R + u * .4) ? 1 : 2; }
      Z.forEach(a => { const c = a.z.c; sp.push(rawS("rn" + a.z.i, `<circle cx="${f1(a.x)}" cy="${f1(a.y)}" r="${f1(rr)}" fill="${lit > .5 ? c : "#fff"}" stroke="${c}" stroke-width="2"/>`, { z:4, o:bo }), txS("rm" + a.z.i, a.x, a.y + u * .36, lit > .5 ? a.z.r.L : String(map.indexOf(a.z.i) + 1), { cls:"ui", fs:u * 1.02, c:lit > .5 ? "#fff" : c, fix:true, own:true, halo:false, o:bo, z:5 })); });
    }
    popL(sp, F, side > 1 ? "" : "everyone: 1024", go, side === 1); if(live) pillS(sp, "tm", F.X(L.d), F.B + u * 1.2, dayW(day), "#4338ca"); G.F = F;
  }

  /* ---------------- tab 2: one town, and a bar for each day ---------------- */
  function ruleSt(k){
    const r = S.q.r, X = useDay(r), id = idAt(k), cor = r.t === "front" && r.c, z0 = cor ? 3.4 : 4.7, z1 = cor ? 3.9 : r.t === "all" && r.b === 2 ? 9 : 5.9, zf = 17.3; let d = 3, z = z0;
    if(k < IDX.days) d = 0; else if(id === "next"){ const v = rv(k, "next"); d = 3 + v; z = lerp(z0, z1, seg(v, 0, .4)); } else if(k > IDX.next && k < IDX.use){ d = 4; z = z1; } else if(id === "use"){ const v = rv(k, "use"); d = lerp(4, X, seg(v, .25, 1)); z = lerp(z1, zf, seg(v, 0, .3)); } else if(id === "full"){ d = lerp(X, S.R.full, rv(k, "full")); z = zf; } else if(k > IDX.full){ d = S.R.full; z = zf; }
    return { d, z, cv:id === "shape" ? rv(k, "shape") : k > IDX.shape ? 1 : 0 };
  }
  function pairBox(b){ const u = G.u, wide = b.w > b.h * 1.12, s = wide ? Math.min(b.w * .48, b.h - u * 2.2) : Math.min(b.w * .72, b.h * .47 - u * 1.6), y = wide ? b.y + u * 2 + Math.max(0, (b.h - u * 2.2 - s) * .3) : b.y + u * 1.9; return { wide, t:{ x:wide ? b.x : b.x + (b.w - s) / 2, y, w:s, h:s }, g:wide ? { x:b.x + s + u * .7, y:b.y, w:b.w - s - u * .7, h:b.h } : { x:b.x, y:y + s + u * .4, w:b.w, h:b.y + b.h - y - s - u * .4 } }; }
  /* the bars, with what stays the same written under them. o = { n, top, C, cv, show, start, live } */
  function dayBars(sp, k, gb, y, o){
    const u = G.u, n = o.n, few = n <= 5.02, W1 = { x0:few ? -.6 : -.6, x1:Math.max(n, 3) + .7, y0:0, y1:1.14 * o.top }, yf = v => vs(v), l = leftM([1.14 * o.top, 60, 1140].filter((v, i) => i !== 1 || o.top < 90).filter((v, i) => i < 2 || o.top > 300), yf, "bars" + Math.round(Math.log2(o.top))), chips = o.show && few ? 1 : 0, tight = !!o.live && gb.h < u * 13.5, F = plotAt(k, W1, { box:gb, l, top:2.4, bot:tight ? 4.3 : (o.live ? 4.6 : 2.9) + (o.chips ? 1.7 : 0) });
    axB(sp, F, { yf, xt:tight ? "" : "Day", yt:W().Ny, ytx:F.x - l + u * .4, xs:[1, 2, 5, 10, 20, 50, 100], xty:o.live ? u * 1.7 : 0 }); const thin = seg(n, 22, 30);
    if(thin < 1) barsS(sp, "db", F, Math.min(n, 32), { v:y, w:.64, wm:70, C:o.C, how:"rise", start:o.start !== false, o:1 - thin });
    if(o.cv > 0 || thin > 0) curveS(sp, "dc", F, y, 0, thin > 0 ? n : n * o.cv, o.c, { o:Math.max(thin, o.cv > 0 ? .95 : 0) });
    if(few){ const ws = Math.max(...Array.from({ length:Math.floor(n + 1e-6) + 1 }, (_, i) => txW(vs(y(i)), 1))); for(let i = 0; i <= Math.floor(n + 1e-6); i++) sp.push(txS("dv" + i, F.X(i), F.Y(y(i)) - u * .42, vs(y(i)), { fs:Math.min(u * 1.12, F.sx * .94 / ws), c:COL.ink, fix:true, z:3 })); }
    else { const i = Math.floor(n + 1e-6), v = Math.min(POP, y(i)), wv = txW(vs(v), u * 1.12), px = Math.min(F.X(i), F.R - wv / 2 + u * .6); sp.push(txS("dvL", px, F.Y(v) - u * .5, vs(v), { fs:u * 1.12, c:COL.ink, fix:true, cnt:true, z:4 })); }
    if(chips) for(let i = 1; i <= Math.floor(n + 1e-6); i++){ const a = y(i - 1), c = y(i), t = o.show === "mu" ? `× ${vs(c / a, 2)}` : `${c < a ? MINUS : "+"} ${vs(Math.abs(c - a))}`, y0 = F.B + u * (tight ? 3.8 : o.live ? 5.3 : 3.75); sp.push(txS("ds" + i, F.X(i - .5), y0, t, { fs:Math.min(u * .98, (F.sx - u * .35) / Math.max(1, txW("+ 54", 1), txW(t, 1) + .3)), c:o.show === "mu" ? CC3 : CA, bg:o.show === "mu" ? "#ede9fe" : "#ffedd5", fix:true, own:true, z:3 })); }
    G.F = F; return F;
  }
  function scRule(sp, k){
    const q = S.q, r = q.r, u = G.u, e = G.e, id = idAt(k), live = k === S.step && liveOn(), b = boxAt(k), P = pairBox(b), A = k > 0 && e < 1 ? ruleSt(k - 1) : null, B = ruleSt(k);
    if(live || id === "live"){ scMyst(sp, k, P); return; }
    if(id === "real"){ scReal(sp, k, b); return; }
    const d = A ? lerp(A.d, B.d, linS0(k) ? seg(e, .03, .97) : eT(k)) : B.d, z = A ? lerp(A.z, B.z, eT(k)) : B.z, T = townOf(r, q.seed), g = T.g, i0 = T.day.indexOf(0), day = Math.floor(d + 1e-6), C = PALS[r.t], y = x => Math.min(POP, valW(r, x)), top = Math.max(y(Math.max(d, 1.2)), 4);
    townS(sp, "one", P.t, T, d, { C, view:viewAt(g, g.X[i0], g.Y[i0], z), arrows:z < 10, arms:S.set.story === "zom", edge:C[1] });
    boardS(sp, P.t.x, P.t.x + P.t.w, P.t.y - u * .7, [["d", `Day ${vs(day)}`, COL.ink, "ui", "Day 10"], ["n", `${vs(countAt(T, d))}`, { line:CA, front:CB, all:CC3 }[r.t], "mt", "1024"]], u * 1.3);
    const know = told("same") && atS(k, "same"), sh = { line:"st", front:"st", all:"mu" }[r.t];
    dayBars(sp, k, P.g, y, { n:d, top, C, c:{ line:CA, front:CB, all:CC3 }[r.t], cv:B.cv, show:k > IDX.same || know ? sh : "", chips:k >= IDX.same && k < IDX.use || id === "use" && B.d <= 5 });
  }
  /* the muskrats: a sketch, because the source gives no numbers to plot */
  function scReal(sp, k, b){
    const u = G.u, wide = b.w > b.h * 1.05, v = rv(k, "real"), gap = u * 1.6, one = (key, bx, words, f, c, op) => { const F = plotF({ x:bx.x + u * 1.2, y:bx.y + u * 2.6, w:bx.w - u * 2.4, h:bx.h - u * 5.4 }, { x0:0, x1:1, y0:0, y1:1.04 }); sp.push(rawS(key + "a", `<path d="M${f1(F.x)} ${f1(F.y - u * .3)}V${f1(F.B)}H${f1(F.R + u * .5)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, { z:1 }), txS(key + "t", F.x - u * .5, F.y - u * 1, words, { a:"start", cls:"ui", fs:Math.min(u * .92, 17), c:COL.line, fix:true }), txS(key + "x", (F.x + F.R) / 2, F.B + u * 1.4, "Years after 1905", { cls:"ui", fs:Math.min(u * .82, 15), c:COL.muted, fix:true })); if(op > 0) curveS(sp, key + "c", F, f, 0, lerp(.02, 1, op), c, { sw:lw() * 1.1 }); else sp.push(txS(key + "q", (F.x + F.R) / 2, (F.y + F.B) / 2 + u, "?", { fs:u * 3, c:COL.unk, fix:true })); };
    const w = wide ? (b.w - gap) / 2 : b.w, h = wide ? Math.min(b.h, w * .95) : (b.h - u) / 2, y = wide ? b.y + (b.h - h) * .4 : b.y; one("m1", { x:b.x, y, w, h }, "Square root of the area", x => .92 * x, CA, k === S.step && G.e < 1 ? seg(G.e, .2, .95) : 1); one("m2", { x:wide ? b.x + w + gap : b.x, y:wide ? y : y + h + u, w, h }, "Area", x => .92 * x * x, CB, v);
    if(wide || b.h > 300) sp.push(txS("mS", b.x + u * .4, b.y + b.h - u * .3, "A sketch, not the real measurements", { a:"start", cls:"ui", fs:Math.min(u * .76, 14), c:COL.muted, fix:true, o:wide ? 1 : 0 })); G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h };
  }
  function scMyst(sp, k, P){
    const L = needLive(), u = G.u, r = L.r, T = townOf(r, L.seed), g = T.g, i0 = T.day.indexOf(0), got = L.got, C = got ? PALS[r.t] : PALS.grey, d = L.d, day = Math.floor(d + 1e-6), y = x => Math.min(POP, valW(r, x)), z = r.t === "all" && r.b === 2 ? 17.3 : r.c ? 6 : 8.6, cl = got ? { line:CA, front:CB, all:CC3 }[r.t] : "#475569";
    townS(sp, "one", P.t, T, d, { C, view:viewAt(g, g.X[i0], g.Y[i0], z), arms:S.set.story === "zom", edge:C[1] }); boardS(sp, P.t.x, P.t.x + P.t.w, P.t.y - u * .7, [["d", `Day ${vs(day)}`, COL.ink, "ui", "Day 10"], ["n", vs(countAt(T, d)), cl, "mt", "1024"]], u * 1.3);
    dayBars(sp, k, P.g, y, { n:d, top:Math.max(y(d), 4), C, c:cl, cv:0, start:false, show:got ? { line:"st", front:"st", all:"mu" }[r.t] : L.show, chips:!!(L.show || got), live:true }); const F = G.F; pillS(sp, "tm", F.X(d), F.B + u * 1.2, dayW(day), "#4338ca");
  }

  /* ---------------- tab 3: a line meets a curve ---------------- */
  function cureSt(k){
    const R = S.R, D = R.D, id = idAt(k); let n = k < IDX.early ? 1.2 : k < IDX.meet ? 6 : D + 1; const base = m => ({ x0:0, x1:m + .7, y0:0, y1:1.13 * Math.max(S.q.c + S.q.r * m, Math.pow(2, m)) });
    if(id === "comp" || id === "live") return { n:D + 1, w:{ x0:0, x1:20, y0:0, y1:1.16 * Math.max(...R.P.map(p => p.c + p.r * p.x)) }, p:id === "comp" ? 3 : 0 };
    if(id === "other") return { n:3, w:{ x0:Math.min(-3.4, R.xn - .9), x1:3, y0:-.16 * (S.q.c + S.q.r * 3.2), y1:S.q.c + S.q.r * 3.2 }, p:0, other:1 };
    return { n, w:base(k === 0 ? 5 : n), p:0 };
  }
  function scCure(sp, k){
    const q = S.q, R = S.R, u = G.u, e = G.e, w = W(), live = k === S.step && liveOn(), id = idAt(k), B = cureSt(k), A = k > 0 && e < 1 ? cureSt(k - 1) : B, lin = linS0(k), t = lin ? seg(e, .02, .98) : eT(k), L = live ? needLive() : null, b = boxAt(k), yf = v => vs(v);
    const cmp = id === "comp", tw = cmp ? eT(k, 0, .16) : t; let n = lerp(A.n, B.n, tw), wn = mixW(A.w, B.w, tw); if(!cmp && !B.other && !A.other && k > 0) wn = { x0:0, x1:Math.max(n, 5) + .7, y0:0, y1:1.13 * Math.max(q.c + q.r * Math.max(n, 5), Math.pow(2, Math.max(n, 5))) };
    const c = live ? L.c : q.c, r = live ? L.r : q.r, a = live ? L.a : 2, lx = live ? meetX(c, r, a) : 0; if(live){ const xm = Math.max(12, Math.ceil(Math.min(lx, 60) * 1.18)); wn = { x0:0, x1:xm, y0:0, y1:1.16 * Math.max(c + r * Math.min(lx, 60), 300) }; }
    const l = leftM([wn.y1, 1200, 2600].filter(v => v <= wn.y1 * 3), yf, "cure" + Math.round(Math.log2(wn.y1))), F = ladF(plotAt(k, wn, { l, top:3.7, bot:live ? 4.6 : 2.9 }), 0), LN = x => c + r * x, CV = x => Math.pow(a, x);
    axB(sp, F, { yf, xt:"Day", yt:"How many", ytx:F.x - l + u * .4, at0:true, xs:[1, 2, 5, 10, 20], xty:live ? u * 1.7 : 0 });
    const nn = live || cmp || B.other || id === "live" ? wn.x1 : n, dim = cmp ? 1 - .72 * seg(e, .1, .18) : 1;
    const line = (key, f, x0, x1, col, o) => { let hi = x1; while(f(x0) < F.y0 * .97 && x0 < hi) x0 += (x1 - x0) / 240; while(f(hi) > F.y1 * 1.03 && hi > x0 + .02) hi -= (x1 - x0) / 240; if(hi > x0) sp.push(lnS(key, [F.X(x0), F.Y(f(x0))], [F.X(hi), F.Y(f(hi))], col, Object.assign({ sw:lw(), z:2 }, o))); };
    line("sup", LN, B.other || A.other ? lerp(A.w.x0, B.w.x0, t) : 0, nn, CA, { o:dim }); curveS(sp, "zom", F, CV, B.other || A.other ? lerp(A.w.x0, B.w.x0, t) : 0, nn, CC3, { o:dim });
    const day = Math.floor((live ? L.d : n) + 1e-6), sbY = b.y + u * 1.35; if(!cmp && !B.other) boardS(sp, b.x + u * .2, b.x + b.w - u * .4, sbY, [["t", `Day ${vs(day)}`, COL.ink, "ui", "Day 10"], ["s", `${vs(LN(day))} ${w.D}`, CA, "mt", `${vs(1000)} ${w.D}`], ["z", `${CV(day) >= 1e6 ? "over 1 000 000" : vs(CV(day), 0)} ${w.many}`, CC3, "mt", `${vs(1024)} ${w.many}`]]);
    /* the dots, one for each day so far */
    if(!cmp && !B.other && !live){ let g = ""; for(let i = 0; i <= day; i++){ const rr = Math.min(u * .24, F.sx * .3); g += `<circle cx="${f1(F.X(i))}" cy="${f1(F.Y(LN(i)))}" r="${f1(rr)}" fill="${CA}" stroke="#fff" stroke-width="1.2"/><circle cx="${f1(F.X(i))}" cy="${f1(F.Y(CV(i)))}" r="${f1(rr)}" fill="${CC3}" stroke="#fff" stroke-width="1.2"/>`; } sp.push(rawS("cd", g, { z:3 })); }
    const pin = (key, x, y, words, o) => { const px = F.X(x), py = F.Y(y); sp.push(dotS(key + "d", [px, py], COL.ans, u * .42, { o, z:4 }), lnS(key + "v", [px, py], [px, F.Y(Math.max(0, F.y0))], COL.ans, { sw:2, dash:"5 4", o:o * .9, z:2 })); if(words) tagS(sp, key + "t", px - u * .8 - txW(words, u * .92, "ui") / 2, py - u * .9, words, { c:"#14532d", bg:"#dcfce7", bc:"#86efac", o, x0:F.x + u * .2 }); };
    if(!live && atS(k, "meet") && !cmp && !B.other){ const o = n >= R.x0 - .02 ? id === "meet" && e < 1 ? seg(n, R.x0, R.x0 + .4) : 1 : 0; if(o > 0) pin("mt", R.x0, R.y0, id === "last" ? "" : `(${vs(R.x0, 1)}, ${vs(R.y0, 0)})`, o); }
    if(id === "last" && !live){ const v = rv(k, "last"); if(v > 0) [[R.D, "#15803d", "✓"], [R.D + 1, COL.red, "✗"]].forEach(([x, col, m], i) => { const y0 = F.Y(LN(x)), y1 = F.Y(CV(x)); sp.push(lnS("lg" + i, [F.X(x), y0], [F.X(x), y1], col, { sw:4, o:v, z:3 }), txS("lm" + i, F.X(x) + (i ? -u * .9 : -u * .9), (y0 + y1) / 2 + u * .4, m, { cls:"ui", fs:u * 1.5, c:col, fix:true, o:v, z:4 })); }); }
    if(cmp){   /* one change after another */
      const Q = R.P, show = [seg(e, .18, .4), seg(e, .44, .64), seg(e, .7, .96)], cl = [CA, CS, CC3], wd = [w.pA, w.pB(10 * q.r), w.pC]; pin("mt", R.x0, R.y0, "", 1);
      Q.forEach((p, i) => { const s = show[i]; if(s <= 0) return; if(i < 2) line("cs" + i, x => p.c + p.r * x, 0, lerp(0, F.x1, Math.min(1, s * 1.6)), cl[i], { sw:lw() * .85, dash:"8 5" }); else curveS(sp, "cz", F, x => Math.pow(1.5, x), 0, lerp(0, F.x1, Math.min(1, s * 1.3)), CC3, { sw:lw() * .95, dash:"8 5" }); const o = seg(s, .6, .9); if(o > 0) sp.push(dotS("cp" + i, [F.X(p.x), F.Y(p.c + p.r * p.x)], cl[i], u * .42, { o, z:4 }), lnS("cv" + i, [F.X(p.x), F.Y(p.c + p.r * p.x)], [F.X(p.x), F.B], cl[i], { sw:2, dash:"4 4", o:o * .8, z:2 })); });
      const now = show[2] > 0 ? 2 : show[1] > 0 ? 1 : show[0] > 0 ? 0 : -1, fs = Math.min(u * 1.1, (b.w - u) / Math.max(...wd.map(z => txW(z, 1, "ui")))); if(now >= 0) sp.push(txS("cw", b.x + u * .2, sbY, wd[now], { a:"start", cls:"ui", fs, c:cl[now], fix:true, own:true, cnt:true, halo:false }));
      const L1 = [[R.x0, COL.ans, 0], [Q[0].x, CA, show[0]], [Q[2].x, CC3, show[2]]]; L1.forEach(([x, col, s], i) => { const o = i ? seg(s, .75, .95) : 1; if(o > 0) tagS(sp, "ct" + i, F.X(x) + (i === 0 ? -u * 1.6 : i === 1 ? u * 1.75 : 0), i === 2 ? F.Y(Q[2].c + Q[2].r * Q[2].x) - u * 1.1 : F.B - u * .55, `day ${vs(x, 1)}`, { c:i ? col : "#14532d", bg:"#ffffff", bc:col, o, fs:u * .84 }); });
    }
    if(B.other && !live){ const v = rv(k, "other"), o = e < 1 ? seg(e, .7, 1) : 1; sp.push(dotS("od", [F.X(R.xn), F.Y(LN(R.xn))], COL.unk, u * .44, { o, z:4 })); tagS(sp, "ot", F.X(R.xn), F.Y(0) - u * 1.4, `${"x"} ≈ ${vs(R.xn, 1)}`, { c:"#9d174d", bg:"#fce7f3", bc:"#f9a8d4", o }); if(v > 0) sp.push(rawS("os", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.X(0) - F.x)}" height="${f1(F.h)}" fill="#64748b" opacity="${(.16 * v).toFixed(3)}"/>`, { z:1 }), txS("oh", (F.x + F.X(0)) / 2, F.y + u * 1.5, "before the start", { cls:"ui", fs:Math.min(u * .9, (F.X(0) - F.x - u) / txW("before the start", 1, "ui")), c:"#475569", fix:true, o:v, z:3 })); }
    if((id === "mean" || id === "eqs" || id === "choice" || id === "meet" || id === "last") && !live && F.sx > 0){ /* names on the two graphs */ const xx = Math.min(4, n * .45), y = F.Y(LN(xx)); sp.push(txS("nmL", F.X(xx), y - u * .9, cap(w.D), { cls:"ui", fs:u * .95, c:CA, fix:true, o:e < 1 && id === "meet" ? seg(e, .5, .9) : 1, z:3 })); const vz = .27 * F.y1; sp.push(txS("nmZ", F.X(Math.log2(vz)) - u * .7, F.Y(vz) + u * .2, cap(w.many), { a:"end", cls:"ui", fs:u * .95, c:CC3, fix:true, o:e < 1 && id === "meet" ? seg(e, .5, .9) : 1, z:3 })); }
    if(live){ if(lx <= wn.x1) pin("mt", lx, LN(lx), `day ${vs(lx, 1)}`, 1); pillS(sp, "tm", F.X(L.d), F.B + u * 1.2, dayW(day), "#4338ca"); }
    G.F = F;
  }

  /* ---------------- tab 4: slow it down ---------------- */
  const SLOWC = [[2, "#a78bfa"], [1.5, "#8b5cf6"], [1.2, "#7c3aed"], [1.1, "#4c1d95"]];
  function slowSt(k){
    const q = S.q, R = S.R, id = idAt(k);
    if(q.kind === "slow"){ if(k < IDX.more) return { d:[k < IDX.base ? 0 : 10, k < IDX.half ? 0 : 10], m:id === "mult" ? 1 : 0, o:[1, k < IDX.half ? .32 : 1], g:"two" }; }
    else if(k < IDX.every) return { d:[k < IDX.base ? 0 : R.f0, k < IDX.p1 ? 0 : id === "p1" ? R.f1 * rv(k, "p1") : R.f1, k < IDX.p2 ? 0 : Math.ceil(R.f2 - 1e-9)], m:id === "cmp" ? 1 : 0, o:[1, k < IDX.p1 ? .32 : 1, k < IDX.p2 ? .32 : 1], g:"three" };
    return { d:null, m:2, g:{ more:"many", dbl:"many", one:"saw", every:"saw", less:"less", live:"live" }[id] };
  }
  function slowRuns(st){
    const q = S.q, w = W(), T = (b, c) => townOf(ALL(b), q.seed, c);
    if(q.kind === "slow") return [{ T:T(1), d:st.d[0], C:PALS.grey, c:"#475569", L:"Before", name:"", rule:w.base, y:x => Math.pow(2, x), o:st.o[0] }, { T:T(1 / q.n), d:st.d[1], C:PALS.all, c:CC3, L:"Now", name:"", rule:w.slow(q.n).replace(/^Now /, "").replace(/^./, z => z.toUpperCase()), y:x => Math.pow(S.R.a, x), o:st.o[1] }];
    const c = q.c; return [{ T:T(1, c), d:st.d[0], C:PALS.grey, c:"#475569", L:"Do nothing", name:"", rule:w.base, y:x => c * Math.pow(2, x), o:st.o[0] }, { T:T(1, c / 2), d:st.d[1], C:PALS.blue, c:CS, L:"Plan 1", name:"", rule:w.p1, y:x => c / 2 * Math.pow(2, x), o:st.o[1] }, { T:T(.5, c), d:st.d[2], C:PALS.all, c:CC3, L:"Plan 2", name:"", rule:w.p2, y:x => c * Math.pow(1.5, x), o:st.o[2] }];
  }
  function scSlow(sp, k){
    const q = S.q, R = S.R, u = G.u, e = G.e, id = idAt(k), live = k === S.step && liveOn(), b = boxAt(k), B = slowSt(k), A = k > 0 && e < 1 ? slowSt(k - 1) : B, lin = linS0(k), t = lin ? seg(e, .02, .98) : eT(k), yf = v => vs(v), Ny = W().Ny;
    if(B.d){   /* the towns */
      const st = { d:B.d.map((v, i) => lerp(A.d[i], v, t)), o:B.o.map((v, i) => lerp(A.o[i], v, seg(e, 0, .12))) }, wh = B.m === 1 && A.m === 0, m = lerp(A.m, B.m, wh ? seg(e, 0, .32) : e), runs = slowRuns(st), L = rowLay(b, runs, m), mv = B.d.map((v, i) => v !== A.d[i] ? i : -1).filter(i => i >= 0), j = mv.length ? mv[mv.length - 1] : id === "p1" ? 1 : B.d.reduce((a, v, i) => v > 0 ? i : a, 0); L.rule = 1 - seg(m, 0, .35); rowS(sp, L, runs, Math.floor(st.d[j] + 1e-6));
      if(m < .5){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return; }
      const go = seg(m, .6, 1), l = leftM([1140], yf, "slow"), X1 = q.kind === "slow" ? 10.7 : Math.ceil(R.f2) + .7, F = ladF(plotAt(k, { x0:0, x1:X1, y0:0, y1:1140 }, { box:L.gb, l, top:2.1, bot:2.9 }), 0), gd = (wh ? seg(e, .34, .98) : 1) * (X1 - .7); axB(sp, F, { yf, xt:"Day", yt:Ny, ytx:F.x - l + u * .4, xs:[1, 2, 5, 10], o:go }); popL(sp, F, "everyone: 1024", go);
      runs.forEach((r, i) => { runS(sp, "sg" + i, F, r.y, gd, r.c, { cap:POP, s:{ o:go } }); if(!wh || e > .97){ const xe = Math.min(gd, i === 0 && q.kind === "plans" ? R.f0 : i === 1 && q.kind === "plans" ? R.f1 : i === 0 ? 10 : i === 2 ? R.f2 : 10), v = Math.min(POP, r.y(xe)); sp.push(dotS("se" + i, [F.X(xe), F.Y(v)], r.c, u * .36, { z:4, o:go })); if(q.kind === "slow") sp.push(txS("sn" + i, F.X(xe) - u * .8, F.Y(v) + (i ? -u * .7 : u * 1.7), i ? `about ${vs(R.y10, 0)}` : vs(POP), { a:"end", fs:u * 1.1, c:r.c, fix:true, z:4 })); else tagS(sp, "sn" + i, F.X(xe) + (i === 0 ? -u * 1.8 : i === 1 ? u * 1.4 : 0), F.Y(POP) + u * (i === 2 ? 1.8 : 1.8), `day ${vs(Math.ceil(xe - 1e-9))}`, { c:r.c, bg:"#fff", bc:r.c, fs:u * .84 }); } });
      if(id === "cmp"){ const v = Math.min(rv(k, "cmp"), wh ? seg(e, .97, 1) : 1); if(v > 0){ const y0 = q.c * 8, xa = Math.log2(y0 / q.c), yy = F.Y(Math.min(y0, 700)), xb = xa + 1; sp.push(linS("mvA", [F.X(xa) + u * .3, yy], [F.X(xa) + (F.X(xb) - F.X(xa)) * v - 2, yy], CS, { sw:3, z:4, h0:false })); } }
      return;
    }
    const box = { box:b }, fd = B.g !== A.g && e < 1 ? seg(e, .15, .5) : 1;
    if(B.g === "many"){
      const v = rv(k, "dbl"), w0 = { x0:0, x1:80, y0:0, y1:1140 }, w1 = { x0:0, x1:32, y0:0, y1:19 }, wn = id === "dbl" ? geoW(w0, w1, v) : w0, l = leftM([1140, 19], yf, "many"), F = ladF(plotAt(k, wn, { l, top:2.4, bot:2.9 }), 0), g = id === "more" && e < 1 ? seg(e, .06, .98) : 1; axB(sp, F, { yf, xt:"Day", yt:Ny, ytx:F.x - l + u * .4, xs:[1, 2, 5, 10, 20] }); if(wn.y1 >= POP) popL(sp, F, "everyone: 1024", 1, true);
      SLOWC.forEach(([a, c], i) => { const f = x => Math.pow(a, x), D = toPop(a), nn = Math.min(80 * g, D); runS(sp, "mc" + i, F, f, nn, c, { s:{ o:v > 0 && i < 3 ? 1 - .75 * v : 1 } }); if(80 * g >= D && v < .02) sp.push(dotS("md" + i, [F.X(D), F.Y(POP)], c, u * .34, { z:4 })), tagS(sp, "mt" + i, F.X(D), F.Y(POP) + u * (1.9 + (i === 1 ? 2.1 : 0)), `× ${vs(a)}: day ${vs(Math.ceil(D - 1e-9))}`, { c, bg:"#fff", bc:c, fs:u * .82, x1:F.R + u * 1.3, x0:F.x + u * .2 }); });
      if(v > .5){ const T0 = dblT(1.1), o = seg(v, .6, 1); [0, 1, 2, 3, 4].forEach(j => { const x = j * T0, y = Math.pow(2, j); sp.push(dotS("dd" + j, [F.X(x), F.Y(y)], "#4c1d95", u * .36, { o, z:4 }), txS("dt" + j, F.X(x) + (j ? -u * .5 : u * .4), F.Y(y) - u * (j ? .6 : 1.15), vs(y), { a:j ? "end" : "start", fs:u * 1.05, c:"#4c1d95", fix:true, o, z:4 })); if(j < 4) sp.push(txS("dw" + j, F.X(x + T0 / 2), F.Y(0) - u * .5, "7 days", { cls:"ui", fs:Math.min(u * .82, F.sx * T0 * .8 / txW("7 days", 1, "ui")), c:"#5b21b6", bg:"#ede9fe", fix:true, own:true, o, z:4 })); }); }
      return;
    }
    if(B.g === "saw"){   /* up by day, back down by night */
      const v = id === "one" || id === "every" ? rv(k, id) : 1, c = q.kind === "plans" ? q.c : 64, F = plotAt(k, { x0:0, x1:6.4, y0:0, y1:2.36 * c }, { l:leftM([150], yf, "saw"), top:2.4, bot:2.9 }), n = lerp(1, 6, v), P = []; axB(sp, F, { yf, xt:"Day", yt:Ny, ytx:F.x - leftM([150], yf, "saw") + u * .4, xs:[1, 2], o:fd }); let dn = "", up = [];
      for(let i = 0; i < 6; i++){ const x0 = i, xm = i + .92, x1 = i + 1; if(x0 > n - 1e-6) break; const t1 = Math.min(1, (n - x0) / .92), pts = []; for(let j = 0; j <= 14; j++){ const z = j / 14 * t1; pts.push([F.X(x0 + .92 * z), F.Y(c * Math.pow(2, z))]); } up.push(plS("su" + i, pts, CC3, { sw:lw(), z:2, soft:true, o:fd })); if(n >= x1 - 1e-6 && (i > 0 || v > 0)) up.push(linS("sd" + i, [F.X(xm), F.Y(2 * c)], [F.X(x1), F.Y(c)], COL.ans, { sw:3, z:3, o:fd * (i === 0 ? Math.min(1, v * 5) : 1) })); }
      sp.push(...up); sp.push(txS("sL", F.X(.42), F.Y(c * 1.98), "× 2", { fs:u * 1.15, c:CC3, fix:true, o:fd, z:4 })); if(v > .3){ sp.push(txS("sR", F.X(1) + u * .35, F.Y(c * 1.75) , "× ½", { a:"start", fs:u * 1.15, c:COL.ans, fix:true, o:seg(v, .3, .6), z:4 })); sp.push(lnS("sB", [F.X(0), F.Y(c)], [F.X(n), F.Y(c)], "#475569", { sw:2, dash:"6 5", z:1, o:v })); } else sp.push(txS("sQ", F.X(1) + u * 1.1, F.Y(c * 1.5), "?", { fs:u * 2, c:COL.unk, fix:true, o:fd }));
      return;
    }
    if(B.g === "less"){
      const g = e < 1 ? seg(e, .15, .98) : 1, v = Math.min(rv(k, "less"), g >= 1 ? 1 : 0), l = leftM([1140], yf, "less"), F = plotAt(k, { x0:0, x1:52, y0:0, y1:1140 }, { l, top:2.4, bot:2.9 }), f = x => POP * Math.pow(.9, x); axB(sp, F, { yf, xt:"Day", yt:Ny, ytx:F.x - l + u * .4, xs:[1, 2, 5, 10, 20] }); curveS(sp, "lc", F, f, 0, 52 * g, CC3);
      if(v > 0) [0, 1, 2, 3].forEach(j => { const x = j * dblT(.9), y = POP / Math.pow(2, j); sp.push(dotS("ld" + j, [F.X(x), F.Y(y)], "#4c1d95", u * .36, { o:v, z:4 }), txS("lt" + j, F.X(x) + u * .6, F.Y(y) - u * .35, vs(y), { a:"start", fs:u * 1.05, c:"#4c1d95", fix:true, o:v, z:4 })); }); return;
    }
    /* Explore: drag the day when everyone has been reached */
    const L = needLive(), a = L.a, up = a > 1.0005, one = Math.abs(a - 1) <= .0005, l = leftM([1140], yf, "live4"), F = ladF(plotAt(k, { x0:0, x1:125, y0:0, y1:1140 }, { l, top:2.4, bot:2.9 }), live ? L.lam : 0), f = x => up || one ? Math.pow(a, x) : POP * Math.pow(a, x), D = up ? toPop(a) : Infinity;
    axLad(sp, F, { yf, xt:"Day", yt:Ny, ytx:F.x - l + u * .4, xs:[1, 2, 5, 10, 20, 50] }); popL(sp, F, "everyone: 1024", 1, D <= 62); runS(sp, "g2", F, x => Math.pow(2, x), 10, "#94a3b8", { s:{ dash:"6 5", sw:lw() * .7 } });
    if(up) runS(sp, "gl", F, f, Math.min(D, 125), CC3, {}); else { const P = []; for(let i = 0; i <= 100; i++){ const v = f(1.25 * i); if(F.lam > 0 && v < 1) break; P.push([F.X(1.25 * i), F.V(v)]); } sp.push(plS("gl", P, CC3, { sw:lw(), z:2, soft:true })); }
    { const xh = F.X(Math.min(D, 125)); sp.push(hdlS("hD", [xh, F.V(POP)], "#7c3aed", u * .62)); { const wd = D <= 125 ? `day ${vs(Math.ceil(D - 1e-9))}` : up ? `day ${vs(Math.ceil(D - 1e-9))} →` : "never", rt = D <= 62; tagS(sp, "hT", rt ? xh + u * 1.5 + txW(wd, u * .9, "ui") / 2 : xh, rt ? F.V(POP) + u * 1.5 : F.V(POP) - u * 1.35, wd, { fs:u * .9 }); } } G.F = F;
  }

  /* ---------------- tab 5: it has to bend ---------------- */
  const roomOf = N => { const c = Math.ceil(Math.sqrt(N * 1.25)); return gridOf(c, Math.ceil(N / c), N, 0); };
  function classT(ys, N, seed){ return keepS(`C${N}|${ys.join(",")}|${seed}`, () => { const g = roomOf(N), R = RNG(seed + 3), o = g.X.map((_, i) => i); for(let i = N - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const day = new Array(N).fill(Infinity); o.forEach((p, r) => { const d = ys.findIndex(v => v > r); if(d >= 0) day[p] = d; }); return { g, day, from:new Array(N).fill(-1), ys }; }); }
  const polyY = ys => x => { const i = clamp(Math.floor(x + 1e-9), 0, ys.length - 1), f = x - i; return i >= ys.length - 1 ? ys[ys.length - 1] : lerp(ys[i], ys[i + 1], f); };
  function dataS(sp, key, F, ys, n, c, o){ o = o || {}; const f = polyY(ys), m = Math.min(n, ys.length - 1), P = []; for(let i = 0; i <= Math.floor(m + 1e-6); i++) P.push([F.X(i), F.Y(ys[i])]); if(m - Math.floor(m + 1e-6) > .01) P.push([F.X(m), F.Y(f(m))]); if(P.length > 1) sp.push(plS(key, P, c, { sw:o.sw || lw() * .8, z:2, soft:true, o:o.o == null ? 1 : o.o })); if(o.dots !== false) sp.push(rawS(key + "d", P.slice(0, Math.floor(m + 1e-6) + 1).map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.min(G.u * .3, F.sx * .34))}" fill="${c}" stroke="#fff" stroke-width="1.3"/>`).join(""), { z:3, o:o.o == null ? 1 : o.o })); }
  function bendSt(k){
    const q = S.q, id = idAt(k), last = S.q.kind === "town" ? simT(q.seed).ys.length - 1 : q.ys.length - 1;
    if(q.kind === "class") return { d:k < IDX.dots ? 0 : last, g:1, rule:atS(k, "rule") ? 1 : 0, last };
    if(k <= IDX.over) return { d:id === "over" ? 10 : 0, r:id === "over" ? 11 : 0, old:1, last, x1:11.6 };
    return { d:k < IDX.play ? 0 : k < IDX.rest ? 10 : last, r:k < IDX.play ? 11 : 10, old:0, last, x1:k < IDX.rest ? 11.6 : last + .7 };
  }
  function scBend(sp, k){
    const q = S.q, u = G.u, e = G.e, id = idAt(k), live = k === S.step && liveOn(), b = boxAt(k), P = pairBox(b), B = bendSt(k), A = k > 0 && e < 1 ? bendSt(k - 1) : B, lin = linS0(k), t = lin ? seg(e, .02, .98) : eT(k), cl = q.kind === "class", L = live ? needLive() : null, yf = v => vs(v), N = cl ? q.N : POP;
    const T = cl ? classT(live ? L.runs[L.i] || q.ys : q.ys, N, q.seed) : simT(live ? L.seed : q.seed), ys = T.ys, last = ys.length - 1, d = live ? L.d : lerp(A.old !== B.old ? 0 : A.d, B.d, t), day = Math.floor(d + 1e-6);
    if(!cl && B.old){ const T0 = wayAll(TOWN(), 1, q.seed + 1); townS(sp, "old", P.t, T0, d, { C:PALS.all, edge:BAR.mul[1] }); }
    else { if(!cl && A.old && e < 1){ const T0 = wayAll(TOWN(), 1, q.seed + 1); townS(sp, "old", P.t, T0, 10, { C:PALS.all, edge:BAR.mul[1], o:1 - seg(e, 0, .35) }); } const g = T.g, tb = cl ? { x:P.t.x, y:P.t.y, w:P.t.w, h:Math.min(P.t.h, P.t.w * g.H / g.W) } : P.t; townS(sp, "new", tb, T, d, { C:PALS.all, edge:BAR.mul[1], miss:!cl, o:!cl && A.old && e < 1 ? seg(e, .3, .7) : 1 }); }
    boardS(sp, P.t.x, P.t.x + P.t.w, P.t.y - u * .7, [["d", `${cl ? "Round" : "Day"} ${vs(day)}`, COL.ink, "ui", cl ? "Round 10" : "Day 10"], ["n", vs(B.old ? Math.min(POP, Math.pow(2, day)) : countAt(T, d)), CC3, "mt", "1024"]], u * 1.3);
    const x1 = cl ? Math.max(last, live ? L.x1 : 0) + .6 : live ? Math.max(20, last) + .7 : lerp(A.x1, B.x1, t), y1 = cl ? N * 1.24 : B.old && !live ? lerp(1.15 * POP, 2.12 * POP, id === "over" ? seg(e, .5, .9) : 0) : lerp(id === "pred" && A.old ? 2.12 * POP : 1.24 * POP, 1.24 * POP, t), l = leftM(cl ? [N * 1.24] : [1270, 2200], yf, "bend"), F = ladF(plotAt(k, { x0:0, x1, y0:0, y1 }, { box:P.g, l, top:2.3, bot:live ? 4.6 : 2.9 }), 0);
    axB(sp, F, { yf, xt:cl ? "Round" : "Day", yt:cl ? "Standing" : W().Ny, ytx:F.x - l + u * .4, xs:[1, 2, 5, 10], xty:live ? u * 1.7 : 0 });
    { const y = F.Y(N), wd = `everyone: ${vs(N)}`, w1 = txW(wd, 1, "ui"), xc = F.X(Math.log2(N)), fm = Math.min(u * .8, 15), fl = Math.min(fm, (xc - F.x - u) / w1), fr = Math.min(fm, (F.R - xc - u * .4) / w1), rt = fl < fm * .95 && fr > fl; sp.push(lnS("popL", [F.x, y], [F.R + u * .3, y], "#475569", { sw:1.8, dash:"2 5", z:1 }), txS("popT", rt ? F.R + u * .3 : F.x + u * .5, y - u * (rt ? .66 : .4), wd, { a:rt ? "end" : "start", cls:"ui", fs:rt ? fr : fl, c:"#475569", fix:true, z:3 })); }
    /* what the rule says */
    const rn = B.old ? (id === "over" ? 11 * seg(e, .03, .97) : 0) : cl ? (B.rule ? (id === "rule" ? lerp(0, 12, eT(k)) : 12) : 0) : 11; if(rn > 0 && !(live && !L.rule)){ const f = x => Math.pow(2, x); let hi = rn; while(f(hi) > F.y1 * 1.01) hi -= .02; curveS(sp, "rl", F, f, 0, hi, B.old ? CC3 : "#64748b", { dash:B.old ? null : "7 5", sw:B.old ? lw() : lw() * .75 }); if(!B.old && (cl ? id !== "rule" || e >= 1 : true)){ const vz = N * (cl ? .74 : .66); sp.push(txS("rt", F.X(Math.log2(vz)) - u * .7, F.Y(vz) + u * .2, eqGT(MUL(1, 2)), { a:"end", fs:u * 1.02, c:"#475569", fix:true, z:3 })); } if(B.old && id === "over" && (e >= 1 || e > .93)) sp.push(dotS("ov", [F.X(11), F.Y(2048)], COL.red, u * .4, { z:4, o:seg(e, .93, 1) }), txS("ovT", F.X(11) - u * .7, F.Y(2048) + u * .5, "2048?", { a:"end", fs:u * 1.15, c:COL.red, fix:true, z:4, o:seg(e, .93, 1) })); }
    if(live && cl) L.runs.forEach((r, i) => { if(i !== L.i) dataS(sp, "cr" + i, F, r, 40, "#a78bfa", { sw:lw() * .5, o:.55, dots:false }); }); if(live && !cl) L.was.forEach((sd, i) => dataS(sp, "tr" + i, F, simT(sd).ys, 40, "#a78bfa", { sw:lw() * .5, o:.5, dots:false }));
    if(!B.old) dataS(sp, "ds", F, ys, d, CC3); if(live && cl && L.i > 0) dataS(sp, "me", F, q.ys, 40, CA, { sw:lw() * .7 });
    if(id === "fast" && !live){ const v = rv(k, "fast"), fd = fastDay(ys); if(v > 0){ const X0 = F.X(fd - 1), X1 = F.X(fd), Y0 = F.Y(ys[fd - 1]), Y1 = F.Y(ys[fd]); sp.push(lnS("f1", [X0, Y0], [X1, Y0], CA, { sw:2.4, o:v, z:3 }), lnS("f2", [X1, Y0], [X1, Y1], CA, { sw:4, o:v, z:3 }), txS("f3", X1 + u * .5, (Y0 + Y1) / 2 + u * .4, `+ ${vs(ys[fd] - ys[fd - 1])}`, { a:"start", fs:u * 1.15, c:CA, fix:true, o:v, z:4 })); } }
    if(id === "good" && !live){ const v = rv(k, "good"), g0 = 7; if(v > 0) sp.push(rawS("gd", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1((F.X(g0) - F.x) * v)}" height="${f1(F.h)}" fill="#22c55e" opacity=".13"/>`, { z:0 }), ...["a good", "match"].map((t, i) => txS("gt" + i, F.X(g0 / 2), F.Y(N * .4) + i * u * 1.15, t, { cls:"ui", fs:Math.min(u * .95, (F.X(g0) - F.x - u * .4) / txW("a good", 1, "ui")), c:"#166534", fix:true, o:seg(v, .4, .9), z:3 }))); }
    if(live) pillS(sp, "tm", F.X(Math.min(L.d, last)), F.B + u * 1.2, `${cl ? "round" : "day"} ${vs(day)}`, "#4338ca"); G.F = F;
  }

  /* ---------------- which picture ---------------- */
  function sceneRaw(k){
    const sp = [], q = S.q; G.hits = []; if(!q) return sp;
    ({ 1:scRace, 2:scRule, 3:scCure, 4:scSlow, 5:scBend })[q.tab](sp, k); return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const COMES = {
    start:["Start and Step", TL("stage-5/algebra/start-and-step"), ""], grow:["Growing Steps", TL("stage-5/algebra/growing-steps"), ""], add:["Add or Multiply?", TL("stage-5/algebra/add-or-multiply"), ""], lines:["Two Lines, One Point", TL("stage-5/algebra/two-lines-one-point"), ""], pop:["Who Did You Ask?", TL("stage-5/statistics-probability/samples-and-surveys"), ""], ci:["Compound Interest and Depreciation", TL("stage-5/number/compound-interest"), ""], ladder:["Powers Ladder", TL("stage-5/number/powers-ladder"), "× 10, and × 10 again"]
  };
  const nearI = (a, v) => a.reduce((b, x, i) => Math.abs(x - v) < Math.abs(a[b] - v) ? i : b, 0), nudge = (a, v, d) => a[clamp(nearI(a, v) + d, 0, a.length - 1)];
  const SL = [1, 2, 3, 5, 10, 20, 50, 100, 150, 200], RL = [10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 500, 800, 1000, 1200, 1500], CL = [0, 50, 100, 150, 200, 300, 500, 700, 1000, 2000, 5000, 10000, 16000], AL = [1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2, 2.5, 3], ML = [.5, .7, .8, .9, .95, 1, 1.05, 1.06, 1.07, 1.08, 1.1, 1.15, 1.2, 1.25, 1.3, 1.4, 1.5, 1.75, 2, 2.5, 3, 4];

  /* ---------------- the vote: hands up for each town ---------------- */
  function voteCard(n){
    const w = W(), H = S.votes["h" + n] || { A:0, B:0, C:0 }, W1 = S.votes.h1, z = W1 && W1.A + W1.B + W1.C, row = c => `<div class="hands h${c}"><b>${c}</b><button type="button" data-act="hand" data-v="${c}-1" aria-label="Town ${c}: one less"${H[c] ? "" : " disabled"}>−</button><span aria-live="polite">${H[c]}</span><button type="button" data-act="hand" data-v="${c}+1" aria-label="Town ${c}: one more"${H[c] > 39 ? " disabled" : ""}>+</button><button type="button" data-act="hand" data-v="${c}+5" aria-label="Town ${c}: five more"${H[c] > 39 ? " disabled" : ""}>+5</button></div>`;
    return `<div class="vHead">Which town will have the most ${w.many} on day ${n === 1 ? 5 : 10}?</div>${"ABC".split("").map(row).join("")}${vsay(n === 2 && z ? `First vote: A ${W1.A}, B ${W1.B}, C ${W1.C}` : "Hands up. Count them here.", "ask")}`;
  }
  function handsSay(n){ const h = S.votes["h" + n], z = h && h.A + h.B + h.C; return z ? `<br><small>The class said:<br>A ${h.A}, B ${h.B}, C ${h.C}</small>` : ""; }

  /* ---------------- what is on the live step ---------------- */
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    return S.live = q.tab === 1 ? { d:9, s:q.s, lam:0 } : q.tab === 2 ? newMyst(null, { n:0, ok:0 }) : q.tab === 3 ? { d:R.D, c:q.c, r:q.r, a:2 } : q.tab === 4 ? { a:q.kind === "slow" ? R.a : 1.5, lam:0 } : q.kind === "town" ? { d:simT(q.seed).ys.length - 1, seed:q.seed, rule:true, was:[] } : { d:q.ys.length - 1, runs:[q.ys], i:0, rule:true, x1:q.ys.length - 1 };
  }
  /* a mystery town: how is it spreading? */
  const MYS = [() => LINE(pick([2, 3, 4, 5, 6, 8])), () => FRONT(0), () => FRONT(1), () => ALL(1), () => ALL(2)];
  function newMyst(was, sc){ for(let i = 0; i < 40; i++){ const r = MYS[pick([0, 0, 1, 2, 3, 4])](), key = r.t; if(was && JSON.stringify(was.r) === JSON.stringify(r) || was && was.r.t === key && Math.random() < .6) continue; return { r, seed:rnd(1, 900), d:0, got:"", show:"", n:sc.n, ok:sc.ok }; } return { r:FRONT(1), seed:9, d:0, got:"", show:"", n:sc.n, ok:sc.ok }; }

  /* ---------------- the cards ---------------- */
  const dayBtn = (on, t) => chip("play", 1, on ? "Start again" : t || "Let it run", " dayGo");
  function raceCard(){
    const L = needLive(), w = W(), d = Math.floor(L.d + 1e-6), r = [LINE(L.s), S.R.r[1], S.R.r[2]], V = r.map(x => Math.min(POP, valW(x, d))), mx = Math.max(...V), top = V.map((v, i) => v === mx ? "ABC"[i] : "").join(""), fA = fullDay(r[0]);
    return `${tiles(V.map((v, i) => tile(`Town ${"ABC"[i]}`, vs(v), CLS[i])))}${vsay(d === 0 ? "One in each town." : top.length > 1 ? `Towns ${listAnd(top.split(""))} are level.` : `Town ${top} has the most.`, d ? "good" : "ask")}${stepr("s", `${ORA("Town A")}, each day`, `+ ${vs(L.s)}`, L.s <= SL[0], L.s >= SL[SL.length - 1])}${vsay(L.lam > .5 ? `C is a straight line here: every day it goes up by the same <b>number of times</b>. A and B bend over.` : `Everyone in Town A by day ${vs(fA)}.`, L.lam > .5 ? "good" : "ask")}<div class="ovBtns">${dayBtn(d >= 16)}${tog("lad", L.lam > .5, "× 10 ladder")}${gBtn}</div>${met(COMES.start, COMES.grow, COMES.add)}`;
  }
  function mystCard(){
    const L = needLive(), w = W(), d = Math.floor(L.d + 1e-6), N = { line:"Adding", front:"Growing steps", all:"Multiplying" }, r = L.r, ys = [0, 1, 2, 3, 4].map(x => valW(r, x)), say = { line:`The step is + ${vs(r.s)} every day.`, front:`The steps are ${vs(ys[1] - 1)}, ${vs(ys[2] - ys[1])}, ${vs(ys[3] - ys[2])}: they go up by ${vs(ys[2] - 2 * ys[1] + 1)} each time.`, all:`It is × ${vs(1 + (r.b || 0))} every day.` }[r.t], can = d >= 3;
    return `<div class="vHead">How is it spreading?</div><div class="askL mystL">${["line", "front", "all"].map(t => chip("guess", t, `<span>${N[t]}</span>`, L.got ? (t === r.t ? " ok" : t === L.got ? " no" : "") : "", !!L.got || !can)).join("")}</div>${L.got ? vsay(`${L.got === r.t ? "Yes. " : "Not this time. "}${say}<div class="eqLine">${eqW(r, true)}</div>`, L.got === r.t ? "good" : "") : vsay(can ? "Check the numbers before you choose." : "Let at least 3 days go by.", "ask")}<div class="ovBtns">${L.got ? chip("myst", 1, "Another town", " go") : `${chip("one", 1, d >= 5 ? "Back to day 0" : "Next day", " dayGo")}${chip("sh", "st", "Steps", L.show === "st" ? " on" : "")}${chip("sh", "mu", "Multipliers", L.show === "mu" ? " on" : "")}`}</div>${L.n ? `<div class="met">${L.ok} right out of ${L.n}</div>` : ""}`;
  }
  function cureCard(){
    const L = needLive(), w = W(), x = meetX(L.c, L.r, L.a), D = Math.floor(x + 1e-9), d = Math.floor(L.d + 1e-6), have = L.c + L.r * d, need = Math.pow(L.a, d), ok = have >= need, goal = D >= 14;
    return `${tiles([tile(`${w.D}, day ${vs(d)}`, vs(have), "cA"), tile(`${w.many}, day ${vs(d)}`, need >= 1e6 ? "1 000 000 +" : vs(need, 0), "cC")])}${vsay(ok ? "Enough for everyone on this day." : `${vs(Math.ceil(need - have), 0)} too few on this day.`, ok ? "good" : "")}${stepr("c", `${w.D} at the start`, vs(L.c), L.c <= CL[0], L.c >= CL[CL.length - 1])}${stepr("r", "more each day", vs(L.r), L.r <= RL[0], L.r >= RL[RL.length - 1])}${stepr("a", PUR("multiplier"), `× ${vs(L.a)}`, L.a <= AL[0], L.a >= AL[AL.length - 1])}${vsay(`The last safe day is day ${vs(D)}.${goal && L.a === 2 ? ` You did it, with ${vs(L.r)} a day.` : ""}`, goal ? "good" : "ask")}<div class="ovBtns">${gBtn}</div>${met(COMES.lines, COMES.start)}`;
  }
  function slowCard(){
    const L = needLive(), a = L.a, up = a > 1.0005, one = Math.abs(a - 1) <= .0005, D = up ? Math.ceil(toPop(a) - 1e-9) : 0, T = one ? 0 : dblT(a), z = up ? Math.pow(a, 10) : one ? 1 : POP * Math.pow(a, 10);
    return `<div class="bigN sm">${EQ(`${y_} = ${up || one ? "" : "1024 × "}${PUR(vs(a, 3))}<sup>${x_}</sup>`)}</div>${tiles([tile(up ? "doubles in" : one ? "each day" : "halves in", one ? "the same" : `${vs(T, T < 10 ? 1 : 0)} days`, "cC"), tile(up ? "everyone by" : "on day 10", up ? DayW(D) : vs(z, 0))])}${stepr("m", PUR("multiplier"), `× ${vs(a, 3)}`, a <= ML[0], a >= ML[ML.length - 1])}${vsay(up ? (D > 100 ? `Safe for ${vs(D - 1)} days. ${vs((a - 1) * 100, 1)}% more a day looks tiny, and it still gets there.` : L.lam > .5 ? `Multiplying makes a straight line on the × 10 ladder. A bigger multiplier is a steeper line.` : `${vs((a - 1) * 100, 1)}% more every day.`) : one ? "× 1: it never grows." : `Less than 1: it dies out. This starts from 1024.`, D > 100 || !up ? "good" : "")}<div class="ovBtns">${tog("lad", L.lam > .5, "× 10 ladder")}${gBtn}</div>${met(COMES.add, COMES.ci)}`;
  }
  function bendCard(){
    const L = needLive(), w = W(), ys = simT(L.seed).ys, d = Math.floor(L.d + 1e-6), v = ys[Math.min(d, ys.length - 1)], p = Math.pow(2, d), m = d ? v / ys[Math.min(d, ys.length - 1) - 1] : 2;
    return `${tiles([tile(`the rule, day ${vs(d)}`, p > 1e6 ? "1 000 000 +" : vs(p)), tile(`this town`, vs(v), "cC")])}${vsay(d === 0 ? "One to begin with." : d <= 6 ? `Today it was × ${vs(m)}: close to doubling.` : `${m < 1.005 ? "Almost nothing changed today." : `Today it was only × ${vs(m)}.`}${v > 900 ? " There is almost nobody left to reach." : ""}`, d && d <= 6 ? "good" : "ask")}<div class="ovBtns">${chip("again", 1, "Run it again", " dayGo")}${tog("rule", L.rule, "<span>Show 2<sup><i class=\"lv\">x</i></sup></span>")}</div><div class="met">Runs: ${L.was.length + 1}. The numbers change; the shape doesn’t.</div>${met(COMES.pop)}`;
  }
  function classCard(){
    const L = needLive(), q = S.q, n = L.runs.length - 1, me = q.own ? "Your class" : "This class", rs = L.runs.slice(1).map(r => r.length - 1), ys = L.runs[L.i], d = Math.min(Math.floor(L.d + 1e-6), ys.length - 1);
    return `${tiles([tile(L.i ? `computer class ${L.i}` : me.toLowerCase(), `${vs(ys[d])} standing`, "cC"), tile("rounds to finish", vs(ys.length - 1))])}${vsay(n ? `${me} took ${vs(q.ys.length - 1)} rounds. The computer’s ${n === 1 ? "took" : "classes took"} ${listAnd(rs.map(v => vs(v)))}.` : `Everyone standing picks 1 other person at random, every round.`, n ? "good" : "ask")}<div class="ovBtns">${chip("again", 1, `Run a class of ${vs(q.N)}`, " dayGo")}${tog("rule", L.rule, "<span>Show 2<sup><i class=\"lv\">x</i></sup></span>")}</div>${n ? `<div class="met">${me} is orange. The latest one is purple.</div>` : `<div class="met">Press the pencil to type in your own class’s numbers.</div>`}`;
  }

  /* ---------------- on the grapher ---------------- */
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(), n4 = v => +(+v).toPrecision(6), q1 = (X, Y) => ({ x:X * .46, y:Y * .46, a:X * .62, b:Y * .62, q:0 }), tb = m => ({ tb:{ f:"0", s:"1", n:7, m } }); let rows = [], w;
    if(q.tab === 1){ rows = [["e", `y = 1 + ${n4(L.s)}x`, 1, 0, tb("+")], ["e", "y = (2x + 1)^2", 2, 0, tb("++")], ["e", "y = 2^x", 3, 0, tb("×")]]; w = q1(11, 1100); }
    else if(q.tab === 3){ const x = meetX(L.c, L.r, L.a), Y = L.c + L.r * x; rows = [["e", `y = ${n4(L.c)} + ${n4(L.r)}x`, 1, 0, {}], ["e", `y = ${n4(L.a)}^x`, 3, 0, {}]]; w = q1(x * 1.25, Y * 1.4); }
    else if(q.tab === 4){ const a = L.a; rows = [["e", "y = 2^x", 0, 0, {}], ["e", a < 1 ? `y = 1024 * ${n4(a)}^x` : `y = ${n4(a)}^x`, 3, 0, tb("×")]]; w = q1(a > 1 ? Math.min(120, toPop(a) * 1.15) : 60, 1100); }
    else return; window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- hands on the board, and the buttons ---------------- */
  const topDay = () => { const q = S.q, L = needLive(); return q.tab === 1 ? 16 : q.tab === 2 ? 5 : q.tab === 3 ? Math.floor(G.F ? G.F.x1 : 14) : q.kind === "town" ? simT(L.seed).ys.length - 1 : L.runs[L.i].length - 1; };
  const onStrip = p => { const F = G.F; return F && p[0] > F.x - G.u && p[0] < F.R + G.u * 1.5 && p[1] > F.y - G.u && p[1] < F.B + G.u * 3.6; };
  function handDown(p){
    if(!liveOn()) return false; const q = S.q, L = needLive(); if(q.tab === 4){ const h = hitHandle(p); if(!h) return false; S.drag = { k:"a", d:p[0] - h.x }; return true; }
    if(!onStrip(p)) return false; const mid = G.F.X(L.d), near = Math.abs(p[0] - mid) < 46; S.drag = { k:"d", d:near ? p[0] - mid : 0 }; if(!near) handMove(p); return true;
  }
  function handMove(p){
    const D = S.drag, L = needLive(), F = G.F; if(!D || !F) return; const x = F.ix(p[0] - D.d);
    if(D.k === "a"){ const day = clamp(Math.round(x), 5, 120); L.a = Math.round(Math.pow(POP, 1 / day) * 1000) / 1000; if(Math.ceil(toPop(L.a) - 1e-9) > day) L.a = r6(L.a + .001); return; }
    L.d = clamp(Math.round(x), 0, topDay());
  }
  function handUp(){}
  function handOver(p){ if(!liveOn()) return ""; if(S.q.tab === 4) return hitHandle(p) ? "grab" : ""; return onStrip(p) ? "grab" : ""; }
  const msDay = 520;
  function onAct(act, v){
    if(act === "hand"){ const st = ST[S.step]; if(!st || !/^vote/.test(st.id)) return; const n = st.id === "vote2" ? "h2" : "h1", H = Object.assign({ A:0, B:0, C:0 }, S.votes[n]), c = v[0]; H[c] = clamp(H[c] + +v.slice(1), 0, 40); S.votes[n] = H; draw(); return; }
    if(!liveOn()) return; const L = needLive(), q = S.q, d = +v;
    if(act === "s") L.s = nudge(SL, L.s, d);
    else if(act === "lad"){ goLive({ lam:L.lam > .5 ? 0 : 1 }, 1100); return; }
    else if(act === "play"){ const T = topDay(); if(L.d >= T) L.d = 0; goLive({ d:T }, (T - L.d) * msDay); return; }
    else if(act === "one"){ if(Math.floor(L.d + 1e-6) >= 5){ L.d = 0; draw(); return; } goLive({ d:Math.floor(L.d + 1e-6) + 1 }, 1100); return; }
    else if(act === "sh") L.show = L.show === v ? "" : v;
    else if(act === "guess"){ if(L.got) return; L.got = v; L.n++; if(v === L.r.t) L.ok++; }
    else if(act === "myst"){ S.go = null; S.live = newMyst(L, L); }
    else if(act === "c") L.c = nudge(CL, L.c, d); else if(act === "r") L.r = nudge(RL, L.r, d); else if(act === "a") L.a = nudge(AL, L.a, d);
    else if(act === "m"){ const i = nearI(ML, L.a), z = d > 0 ? ML.find(x => x > L.a + 1e-9) : ML.slice().reverse().find(x => x < L.a - 1e-9); L.a = z == null ? ML[i] : z; }
    else if(act === "rule") L.rule = !L.rule;
    else if(act === "again"){
      S.go = null; if(q.kind === "town"){ L.was = L.was.concat([L.seed]).slice(-5); L.seed = L.seed % 900 + 1 + rnd(0, 5); L.d = 0; const T = topDay(); goLive({ d:T }, T * 330); return; }
      const ys = wayRand(gridOf(Math.ceil(Math.sqrt(q.N * 1.25)), Math.ceil(q.N / Math.ceil(Math.sqrt(q.N * 1.25))), q.N, 0), rnd(1, 90000), { first:0 }).ys; L.runs = L.runs.length > 6 ? [L.runs[0]].concat(L.runs.slice(2), [ys]) : L.runs.concat([ys]); L.i = L.runs.length - 1; L.x1 = Math.max(...L.runs.map(r => r.length - 1)); L.d = 0; goLive({ d:ys.length - 1 }, (ys.length - 1) * 420); return;
    }
    else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive();
    if(S.q.tab === 4){ onAct("m", d); return true; } S.go = null; L.d = clamp(Math.floor(L.d + 1e-6) + d, 0, topDay()); draw(); return true;
  }

  /* ---------------- the question card ---------------- */
  const waysH = L => `<div class="ways${L.length === 2 ? " two" : ""}">${L.map(([c, t, s]) => `<div class="${c}"><b>${t}</b><span>${s}</span></div>`).join("")}</div>`;
  const ICS = { zom:'<circle cx="12" cy="6.500" r="3.600"/><path d="M7 21v-6.500a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4V21"/><path d="M13.500 13h7.500M13.500 16h7.500"/><path d="M10.600 6.200h.01M13.400 6.200h.01"/>', ill:'<circle cx="12" cy="12" r="5"/><path d="M12 2.500V7M12 17v4.500M2.500 12H7M17 12h4.500M5.300 5.300l3.200 3.200M15.500 15.500l3.200 3.200M18.700 5.300l-3.200 3.200M8.500 15.500l-3.200 3.200"/>', vid:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5.500 3-5.500 3z" fill="currentColor"/>' };
  function cardParts(){ const P = cardOf(); P.ic = ICS[S.set.story] || ICS.zom; return P; }
  function cardOf(){
    const q = S.q, R = S.R, w = W();
    if(q.tab === 1) return { t:w.t, s:"Three ways to spread", slot:`<span class="qSay">${w.town} Each town has 1024 people.</span>${waysH([["wA", `Town A: ${w.nA.toLowerCase()}`, w.A(q.s)], ["wB", `Town B: ${w.nB.toLowerCase()}`, w.B], ["wC", `Town C: ${w.nC.toLowerCase()}`, w.C(1)]])}`, note:"Which town is in the most trouble?" };
    if(q.tab === 2) return { t:nameW(q.r), s:w.t, slot:`<span class="qSay">${q.r.t === "front" && q.r.c ? w.town1.replace("walks into a town", "walks into a corner of a town").replace("in a town", "in a corner of a town") : w.town1} ${ruleW(q.r)}</span>`, note:`How many ${w.many} will there be tomorrow, and the day after?` };
    if(q.tab === 3) return { t:"Can they keep up?", s:w.t, slot:`<span class="qSay">${w.city}</span>${waysH([["wA", cap(w.D), w.sup(q.c, q.r)], ["wC", cap(w.many), `1, 2, 4, 8 …`]])}`, note:w.supQ };
    if(q.tab === 4 && q.kind === "slow") return { t:"Slow it down", s:w.t, slot:`${waysH([["wN", "Before", w.base], ["wC", "Now", w.slow(q.n)]])}`, note:q.n === 2 ? "Half as often. Does that mean half as many?" : `${vs(q.n)} times less often. Does that mean ${vs(q.n)} times fewer?` };
    if(q.tab === 4) return { t:"Which plan?", s:w.t, slot:`<span class="qSay">${w.now0(q.c)} You can do one thing.</span>${waysH([["wA", "Plan 1", w.p1], ["wC", "Plan 2", w.p2]])}`.replace("wA", "wP"), note:"Which plan buys the town more time?" };
    if(q.kind === "town") return { t:"It has to bend", s:w.t, slot:`<span class="qSay">The number of ${w.many} doubles every day: ${eqGH(MUL(1, 2))}.</span><span class="qSay">There are 1024 people in the town. What happens on day 11?</span>`, note:"" };
    return { t:q.own ? "Your class" : "A class stands up", s:"Everyone stood up at the end", slot:`<span class="qSay">${vs(q.N)} people sit down, and one stands up. Every round, everyone who is standing picks 1 other person at random. If that person is sitting, they stand up.</span>`, note:q.own ? `Standing after each round: ${q.ys.map(v => vs(v)).join(", ")}` : `Standing after each round: ${q.ys.map(v => vs(v)).join(", ")}. (These numbers are made up. Use your own class’s with the pencil.)` };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ADD(){ return ADD; },
      get AL(){ return AL; },
      get ALL(){ return ALL; },
      get BAR(){ return BAR; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CC3(){ return CC3; },
      get CL(){ return CL; },
      get CLS(){ return CLS; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COMES(){ return COMES; },
      get CS(){ return CS; },
      get CWAY(){ return CWAY; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DayW(){ return DayW; },
      get EQ(){ return EQ; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRA(){ return FRA; },
      get FRONT(){ return FRONT; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GRIDS(){ return GRIDS; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get ICS(){ return ICS; },
      get IDX(){ return IDX; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get ML(){ return ML; },
      get MUL(){ return MUL; },
      get MYS(){ return MYS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ORA(){ return ORA; },
      get OVS(){ return OVS; },
      get PALS(){ return PALS; },
      get PN(){ return PN; },
      get POP(){ return POP; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PUR(){ return PUR; },
      get QD(){ return QD; },
      get RAD(){ return RAD; },
      get RATES(){ return RATES; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RL(){ return RL; },
      get RNG(){ return RNG; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SAMEW(){ return SAMEW; },
      get SAMPLE(){ return SAMPLE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIDE(){ return SIDE; },
      get SL(){ return SL; },
      get SLOWC(){ return SLOWC; },
      get SPR(){ return SPR; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get STORY(){ return STORY; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEA(){ return TEA; },
      get TILE(){ return TILE; },
      get TL(){ return TL; },
      get TOWN(){ return TOWN; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get W(){ return W; },
      get WC(){ return WC; },
      get WL(){ return WL; },
      get YG(){ return YG; },
      get YN(){ return YN; },
      get ab(){ return ab; },
      get absK(){ return absK; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get apx(){ return apx; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axB(){ return axB; },
      get axLad(){ return axLad; },
      get axesS(){ return axesS; },
      get barH(){ return barH; },
      get barsS(){ return barsS; },
      get bendCard(){ return bendCard; },
      get bendSt(){ return bendSt; },
      get blend(){ return blend; },
      get boardS(){ return boardS; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cN(){ return cN; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardOf(){ return cardOf; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get classCard(){ return classCard; },
      get classT(){ return classT; },
      get cmpT(){ return cmpT; },
      get colW(){ return colW; },
      get conW(){ return conW; },
      get countAt(){ return countAt; },
      get crossN(){ return crossN; },
      get curId(){ return curId; },
      get cureCard(){ return cureCard; },
      get cureSt(){ return cureSt; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dataS(){ return dataS; },
      get dayBars(){ return dayBars; },
      get dayBtn(){ return dayBtn; },
      get dayW(){ return dayW; },
      get dblT(){ return dblT; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dose(){ return dose; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get eT(){ return eT; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqAtS(){ return eqAtS; },
      get eqGH(){ return eqGH; },
      get eqGT(){ return eqGT; },
      get eqP(){ return eqP; },
      get eqQH(){ return eqQH; },
      get eqQT(){ return eqQT; },
      get eqW(){ return eqW; },
      get eqWT(){ return eqWT; },
      get esc(){ return esc; },
      get exQH(){ return exQH; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fastDay(){ return fastDay; },
      get feat(){ return feat; },
      get fraOf(){ return fraOf; },
      get frame(){ return frame; },
      get fullDay(){ return fullDay; },
      get fullV(){ return fullV; },
      get gBtn(){ return gBtn; },
      get gH(){ return gH; },
      get gKey(){ return gKey; },
      get gT(){ return gT; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get gridOf(){ return gridOf; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get handsSay(){ return handsSay; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kH(){ return kH; },
      get kN(){ return kN; },
      get kT(){ return kT; },
      get keepS(){ return keepS; },
      get ladF(){ return ladF; },
      get lastDbl(){ return lastDbl; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lay(){ return lay; },
      get layoutBoard(){ return layoutBoard; },
      get lead(){ return lead; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get linS0(){ return linS0; },
      get listAnd(){ return listAnd; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get meetBefore(){ return meetBefore; },
      get meetX(){ return meetX; },
      get met(){ return met; },
      get midOf(){ return midOf; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixVw(){ return mixVw; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get msDay(){ return msDay; },
      get muN(){ return muN; },
      get mulW(){ return mulW; },
      get mxT(){ return mxT; },
      get mystCard(){ return mystCard; },
      get nTicks(){ return nTicks; },
      get nameW(){ return nameW; },
      get nearI(){ return nearI; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newMyst(){ return newMyst; },
      get nice(){ return nice; },
      get nudge(){ return nudge; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onStrip(){ return onStrip; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pairBox(){ return pairBox; },
      get parS(){ return parS; },
      get partW(){ return partW; },
      get pctOf(){ return pctOf; },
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
      get polyY(){ return polyY; },
      get popL(){ return popL; },
      get powH(){ return powH; },
      get powT(){ return powT; },
      get pplW(){ return pplW; },
      get ptQ(){ return ptQ; },
      get ptQT(){ return ptQT; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get raceCard(){ return raceCard; },
      get raceMap(){ return raceMap; },
      get raceRuns(){ return raceRuns; },
      get raceSt(){ return raceSt; },
      get raceTab(){ return raceTab; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rateTab(){ return rateTab; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcB(){ return rcB; },
      get readQ(){ return readQ; },
      get recQ(){ return recQ; },
      get recS(){ return recS; },
      get recTable(){ return recTable; },
      get recW(){ return recW; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roomOf(){ return roomOf; },
      get roundP(){ return roundP; },
      get rowLay(){ return rowLay; },
      get rowS(){ return rowS; },
      get ruleSt(){ return ruleSt; },
      get ruleW(){ return ruleW; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scBend(){ return scBend; },
      get scCure(){ return scCure; },
      get scMyst(){ return scMyst; },
      get scRace(){ return scRace; },
      get scReal(){ return scReal; },
      get scRule(){ return scRule; },
      get scSlow(){ return scSlow; },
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
      get simT(){ return simT; },
      get slowCard(){ return slowCard; },
      get slowRuns(){ return slowRuns; },
      get slowSt(){ return slowSt; },
      get snapP(){ return snapP; },
      get spread(){ return spread; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBend(){ return stepsBend; },
      get stepsClass(){ return stepsClass; },
      get stepsCure(){ return stepsCure; },
      get stepsFor(){ return stepsFor; },
      get stepsPlans(){ return stepsPlans; },
      get stepsRace(){ return stepsRace; },
      get stepsRule(){ return stepsRule; },
      get stepsSlow(){ return stepsSlow; },
      get stopLive(){ return stopLive; },
      get subQ(){ return subQ; },
      get supT(){ return supT; },
      get tabX(){ return tabX; },
      get tagS(){ return tagS; },
      get tailSteps(){ return tailSteps; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesS(){ return tilesS; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get toPop(){ return toPop; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topDay(){ return topDay; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get townOf(){ return townOf; },
      get townS(){ return townS; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get useDay(){ return useDay; },
      get usualT(){ return usualT; },
      get valG(){ return valG; },
      get valQ(){ return valQ; },
      get valW(){ return valW; },
      get verdict(){ return verdict; },
      get viewAt(){ return viewAt; },
      get voteCard(){ return voteCard; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayAll(){ return wayAll; },
      get wayFront(){ return wayFront; },
      get wayLine(){ return wayLine; },
      get wayRand(){ return wayRand; },
      get waysH(){ return waysH; },
      get winOf(){ return winOf; },
      get wrapT(){ return wrapT; },
      get xAtY(){ return xAtY; },
      get x_(){ return x_; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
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
   OUTBREAK MISSIONS — made-up towns. Zombies and a viral video (a new
   illness only if the link says ?story=ill). Three ways to spread:
   only the first one (linear), a moving front (quadratic), everyone
   (exponential). Nobody dies, and there are no real numbers.
   ===================================================================== */
let STORYQ = (() => { try{ return new URLSearchParams(location.search).get("story"); } catch(e){ return null; } })();
const PLACE = ["Grumble Creek", "Wobbly Bay", "Sprocket Hill", "Lower Pickle", "Marmalade Flat", "Drizzle Point", "Noodle Junction", "Upper Biscuit"];
const VO = { race:"Three towns", days:"The town, day by day", cure:"Keep up", slow:"Before and now", plans:"Two plans", town:"The whole town" };
/* the story of a question: the words, and what the tool has to be told */
function tale(){ const id = OB.STORY[STORYQ] ? STORYQ : pick(["zom", "vid"]), w = OB.STORY[id]; return { id, w, set:{ story:id }, at:pick(PLACE), z:w.many, zs:n => `${vs(n)} ${n === 1 ? w.one : w.many}` }; }
const RL = { line:s => LIN(s, 1), front:c => null, all:b => EXP(1 + b, 1) }, FV = (r, x) => OB.valW(r, x);
const DAYS = (T, r, o) => OQ({ tab:2, kind:r.t, r, seed:rnd(1, 900) }, Object.assign({ start:"days", stop:"days", only:["days"], only2:["days", "same", "next", "rule"], set:T.set, view:VO.days }, o)), RACE = (T, s, o) => OQ({ tab:1, kind:"race", s, seed:rnd(1, 900) }, Object.assign({ start:"five", stop:"five", only:["five"], only2:["five", "nine", "ten", "which"], set:T.set, view:VO.race }, o));
const LN_ = s => OB.LINE(s), FR_ = c => OB.FRONT(c), AL_ = b => OB.ALL(b), RT = (T, r) => r.t === "line" ? T.w.A(r.s) : r.t === "front" ? T.w.B : T.w.C(r.b), KD = { line:"lin", front:"quad", all:"exp" };
const listD = (r, n) => Array.from({ length:n + 1 }, (_, i) => vs(FV(r, i))).join(", ");
/* ---------- the next day ---------- */
function oNext(level, k){
  const T = tale(), r = k === "line" ? LN_(pick([2, 3, 4, 5])) : k === "front" ? FR_(level === "sweet" ? 1 : 0) : AL_(level === "sweet" ? 1 : pick([1, 2])), d = 4, y = FV(r, d), p = FV(r, 3), q3 = FV(r, 2), w = k === "front" && r.c ? 1 : 2;
  const front = r.c ? `The square gets 1 wider each day: ${NW(`${d + 1} × ${d + 1} = ${y}`)}.` : `The square gets 2 wider each day, 1 on each side: ${NW(`${2 * d + 1} × ${2 * d + 1} = ${y}`)}.`;
  return NUMQ(DAYS(T, r, { cat:"om-next", key:"nx" + k, calc:false, q:`${T.at}: ${T.w.town1.replace("a town", "the town")} ${r.c ? T.w.B.replace("everyone next to", "the people next to") + " It starts in a corner of the town." : RT(T, r)} How many ${T.z} are there on day 4?`, why:() => k === "line" ? `The same ${r.s} new ones every day: ${NW(`${p} + ${r.s} = ${y}`)}.` : k === "all" ? `${r.b === 1 ? "Every one of them makes 1 more, so the number doubles" : `Every one of them makes ${r.b} more and is still there, so there are ${r.b + 1} times as many`}: ${NW(`${p} × ${r.b + 1} = ${y}`)}.` : front }), [F(y, { unit:T.z, slips:slipL(y, [[p + (p - q3), k === "line" ? "" : "That adds the same number as the day before. Do the steps stay the same?"], [p, "That is day 3. One more day."], [k === "all" ? p * r.b : p * 2, k === "all" ? "The ones who were there already are still there." : "Does the number double each day here?"], [y - p, "That is how many new ones. How many are there in all?"], [y - 1, "Don’t forget the first one."]].filter(z => z[1])) })], "@0@");
}
/* ---------- which town is ahead? ---------- */
function oLead(level){
  const T = tale(), s = pick([3, 5, 10]), v = d => [FV(LN_(s), d), FV(FR_(0), d), FV(AL_(1), d)], a = v(5), b = v(10);
  return MC(RACE(T, s, { cat:"om-lead", key:"ld", q:`${T.w.town} On day 5 there are ${vs(a[0])} ${T.z} in A, ${vs(a[1])} in B and ${vs(a[2])} in C. Which town has the most on <b>day 10</b>?`, opts:["C: its number doubles every day", "B: it was well ahead on day 5", "A: it goes up by the same amount every day", "B: it covers more of the town each day"], whys:[null, `B grows by bigger and bigger steps, but C doubles. From day 5 to day 10 that is 5 doublings: ${NW(`${vs(a[2])} × 32`)}.`, `On day 10 there are only ${vs(b[0])} in A.`, `It does, by a few more each day. C’s step doubles each day.`], why:() => `Day 10: ${vs(b[0])} in A, ${vs(b[1])} in B and ${vs(b[2])} in C. A step that doubles goes past one that only grows by the same amount.` }));
}
/* ---------- when was half of the town …? ---------- */
function oHalf(level){
  const T = tale(), D = pick([8, 10, 10, 12]), q4 = level !== "sweet";
  return NUMQ(Object.assign(RACE(T, 3, { cat:"om-half", key:"hf", after:true, only:["five", "nine", "half", "ten"], calc:false, q:`${T.at}: ${T.w.C(1)} On day ${D} everyone in town ${T.w.has}. On which day was it ${q4 ? "a quarter" : "half"} of the town?`, why:() => `The number doubles every day, so go back one day for half: day ${D - 1}.${q4 ? ` One more day back is a quarter: day ${D - 2}.` : ""} It looks as if nothing is happening, and then it is everywhere.` }), D === 10 ? {} : { mq:null }), [F(D - (q4 ? 2 : 1), { slips:slipL(D - (q4 ? 2 : 1), [[D / 2, "That is half of the days. The number doubles every day: go back one day from the end."], [D / 4, "Go back one day from the end for half, and one more for a quarter."], [D - 1, "That is half. Go back one more day."]]) })], "day @0@");
}
/* ---------- from the rule to the equation ---------- */
function oRule(level){
  const T = tale(), k = pick(level === "sweet" ? ["line", "all"] : ["line", "front", "all", "all"]), s = pick([3, 4, 5]), b = level === "sweet" ? 1 : pick([1, 2]), r = k === "line" ? LN_(s) : k === "front" ? FR_(1) : AL_(b), Yq = { line:n => EQN(`${Y_} = 1 + ${n}${X_}`), front:EQN(`${Y_} = ${pr(`${X_} + 1`)}<sup>2</sup>`), all:n => EQN(`${Y_} = ${n}<sup>${X_}</sup>`) };
  const O = k === "line" ? [[Yq.line(s)], [EQN(`${Y_} = ${s}${X_}`), "On day 0 that gives 0. There was one at the start."], [Yq.all(s), `That multiplies by ${s} every day.`], [EQN(`${Y_} = ${s} + ${X_}`), `That starts at ${s} and goes up by 1 each day.`]] : k === "front" ? [[Yq.front], [EQN(`${Y_} = ${X2} + 1`), `On day 3 that gives 10. The square is 4 wide then: 16.`], [Yq.all(4), "On day 2 that gives 16. The square is 3 wide then: 9."], [EQN(`${Y_} = 1 + 4${X_}`), "That adds the same number every day. Here the steps grow."]] : [[Yq.all(b + 1)], [b === 1 ? EQN(`${Y_} = 1 + ${X_}`) : Yq.all(2), b === 1 ? "That adds 1 a day. Here every one of them makes a new one." : "Each one makes 2 more and is still there: 3 for every 1."], [EQN(`${Y_} = ${b + 1}${X_}`), `On day 0 that gives 0. And it adds ${b + 1} each day.`], [EQN(`${Y_} = ${X_}<sup>${b + 1}</sup>`), "On day 0 that gives 0. The number of days is the index."]];
  return MC(DAYS(T, r, { cat:"om-rule", key:"ru" + k, stop:"days", q:`${k === "front" ? T.w.B.replace("everyone next to", "the people next to") + " It starts in a corner of the town." : RT(T, r)} It starts with 1. The number of ${T.z} is ${listD(r, 3)}… Let ${X_} be the day and ${Y_} the number. Which equation fits?`, opts:O.map(z => z[0]), whys:O.map(z => z[1] || null), two:true, why:() => k === "line" ? `It starts at 1 and adds ${s} every day: linear.` : k === "front" ? `On day ${X_} the square is ${NW(`${X_} + 1`)} wide, so there are ${NW(`${pr(`${X_} + 1`)}<sup>2</sup>`)}: quadratic.` : `It starts at 1 and is multiplied by ${b + 1} every day: exponential.` }));
}
/* ---------- why does everyone spreading it win? ---------- */
function oWhy(level){
  const T = tale();
  return MC(RACE(T, 3, { cat:"om-why", key:"why", q:`In town C, ${lc(T.w.C(1))} Why does C’s number grow so fast in the end?`, opts:[`The more there are, the more new ones there are the next day`, `Each one works faster and faster`, `It started with more than the other towns`, `It adds a bigger number to start with`], whys:[null, "The rule never changes: 1 new person each, every day.", "All three towns started with one.", "On day 1 it only adds 1."], why:() => `The rule for each one never changes. But every new one joins in the next day, so the step is as big as the number that is already there.` }));
}
/* ---------- the multiplier ---------- */
function oMult(level){
  const T = tale(), b = pick([2, 3, 4]), r = AL_(b);
  return NUMQ(DAYS(T, r, { cat:"om-mult", key:"mu", after:true, calc:false, q:`${T.w.C(b)} What is the number of ${T.z} multiplied by each day?`, why:() => `Each one makes ${b} new ones and is still there itself: ${NW(`1 + ${b} = ${b + 1}`)}. From 1 to ${b + 1} to ${(b + 1) * (b + 1)}…` }), [F(b + 1, { slips:slipL(b + 1, [[b, `${T.w.stays}. Count it too.`], [2, `That is for 1 new one each.`], [b * 2, "Start with 1. How many are there after one day?"]]) })], "× @0@");
}
/* ---------- which kind? ---------- */
function oSort(level){
  const T = tale(), w = T.w, L = [[w.A(pick([3, 10, 50])), "lin"], [w.B, "quad"], [w.C(1), "exp"], [w.C(pick([2, 3])), "exp"], [w.A(100), "lin"]];
  return SORTQ({ cat:"om-sort", key:"sort", q:`${T.w.town1} Which kind of relationship does each rule make?`, nudge:"Is the step the same, does it grow by the same amount, or is it multiplied?", why:() => `Only the first one: the same step every day, linear. A front all round the edge: the edge grows by the same amount each day, quadratic. Everyone: multiplied by the same number every day, exponential.` }, L.slice(0, level === "mild" ? 4 : 5), [["lin", "Linear"], ["quad", "Quadratic"], ["exp", "Exponential"]]);
}
/* ---------- which graph? ---------- */
function oGraph(level){
  const T = tale(), k = level === "spicy" ? "bend" : pick(["line", "all"]), S = { line:["upc", "A straight line going up"], all:["exp", "A curve that starts nearly flat and climbs faster and faster"], bend:["bend", "A curve that climbs faster and faster, then flattens out"], slow:["slow", "A curve that climbs quickly at first and then flattens out"], half:["half", "A curve that falls and flattens out"] }, no = k === "bend" ? ["all", "line", "slow"] : k === "all" ? ["line", "slow", "bend"] : ["all", "slow", "half"], g = z => ({ svg:tinyG([{ f:SHAPE[S[z][0]], c:PLN.purple }]), name:S[z][1] });
  const WY = { line:k === "all" ? "That one adds the same number every day." : "That one keeps adding the same number every day.", all:k === "bend" ? "A town has only so many people. What happens when nearly everyone has been reached?" : "That one multiplies: its steps get bigger and bigger.", slow:"That one starts with its biggest steps. Here the first days are the slowest.", bend:"That one runs out of people. In a big city there are still plenty of new ones.", half:"That one goes down." };
  if(k === "line") WY.slow = "Its steps get smaller. Here every step is the same.";
  return MC({ cat:"om-graph", key:"gr" + k, gph:true, two:true, q:k === "bend" ? `A town has 1000 people. ${T.w.rand.replace("This time, every", "Every").replace("This time, everyone", "Everyone")} Which graph shows the number of ${T.z}, from the first day until everyone ${T.w.has}?` : k === "all" ? `${T.w.city} Which graph shows the number of ${T.z} in the first two weeks?` : `${T.w.town1} ${T.w.A(5)} Which graph shows the number of ${T.z} in the first two weeks?`, opts:[k, ...no].map(g), whys:[null, ...no.map(z => WY[z])], why:() => k === "line" ? "The same number of new ones every day makes a straight line." : k === "all" ? "The number doubles every day, so each step is as big as everything before it." : `At first almost everyone is new, so it is close to doubling. When most of the town ${T.w.has}, there is hardly anybody new left, so it flattens out.` });
}
/* ---------- working backwards ---------- */
function oBack(level){
  const T = tale(), n = pick([5, 6, 7, 8]), N = Math.pow(2, n);
  return NUMQ({ cat:"om-back", key:"back", q:`${T.at}: there are ${T.zs(N)} in town today. ${T.w.C(1)} How many days ago was there only one?`, why:() => `Halve it until you get to 1: ${NW(Array.from({ length:n + 1 }, (_, i) => vs(N / Math.pow(2, i))).join(" → "))}. That is ${wordN(n)} days, because ${NW(`2<sup>${n}</sup> = ${N}`)}.` }, [F(n, { unit:"days", slips:slipL(n, [[N / 2, "Going back one day halves the number. How many times can you halve it?"], [N - 1, "It didn’t grow by 1 a day. Halve it for each day back."], [n + 1, "Count the days between, not the numbers."], [n - 1, "Go all the way back to 1."]]) })], "@0@");
}
/* ---------- the day it has reached everyone ---------- */
function oFull(level){
  const T = tale(), k = level === "mild" ? "all" : level === "medium" ? "front" : pick(["front", "line"]), N = k === "all" ? pick([128, 256, 512]) : k === "front" ? pick([121, 225, 441, 81]) : pick([301, 401, 601]), r = k === "all" ? AL_(1) : k === "front" ? FR_(0) : LN_(k === "line" ? pick([5, 10, 20]) : 3), d = k === "all" ? Math.log2(N) : k === "front" ? (Math.sqrt(N) - 1) / 2 : (N - 1) / r.s;
  return NUMQ(DAYS(T, r, { cat:"om-full", key:"fu" + k, after:level === "spicy", start:"days", stop:"days", q:`${T.at} has ${vs(N)} people. ${T.w.town1.replace("a town", "the middle of the town")} ${RT(T, r)} On which day ${/^has/.test(T.w.has) ? "has" : ""} everyone ${T.w.has.replace(/^has /, "")}?`, why:() => k === "all" ? `${NW(`2<sup>${d}</sup> = ${N}`)}: ${wordN(d)} doublings.` : k === "front" ? `The square is ${NW(`2${X_} + 1`)} wide on day ${X_}. ${NW(`${Math.sqrt(N)} × ${Math.sqrt(N)} = ${N}`)}, so ${NW(`2${X_} + 1 = ${Math.sqrt(N)}`)} and ${X_} = ${d}.` : `${NW(`1 + ${r.s}${X_} = ${N}`)}, so ${NW(`${r.s}${X_} = ${N - 1}`)} and ${X_} = ${vs(d)}.` }), [F(d, { slips:slipL(d, k === "all" ? [[N / 2, "The number doubles. How many times do you double 1?"], [d + 1, "Day 0 has one already. Count the doublings."], [d - 1, "Double it once more."]] : k === "front" ? [[Math.sqrt(N), "That is how wide the square is. It gets 2 wider each day."], [(Math.sqrt(N) + 1) / 2, "It is 1 wide on day 0, so take 1 away first."], [Math.sqrt(N) - 1, "It gets 2 wider each day: 1 on each side."], [(N - 1) / 2, "Find how wide the square is first."]] : [[N / r.s, "There was one at the start. Take it away first."], [N - 1, `Divide by the ${r.s} each day.`]]) })], "day @0@");
}
/* ---------- it doubles every few days ---------- */
function oDblT(level){
  const T = tale(), t = pick([2, 3, 5]), n = pick([3, 4]), c = pick([10, 5, 20]), y = c * Math.pow(2, n);
  return NUMQ({ cat:"om-dbl", key:"db", q:`${T.at}: there are ${T.zs(c)}. The number doubles every ${t} days. How many are there after ${n * t} days?`, why:() => `${n * t} days is ${wordN(n)} doublings: ${NW(Array.from({ length:n + 1 }, (_, i) => vs(c * Math.pow(2, i))).join(" → "))}.` }, [F(y, { unit:T.z, slips:slipL(y, [[c * Math.pow(2, n * t), `It doubles every ${t} days, not every day.`], [c * 2 * n, "Double what is there each time, one step after another."], [c * Math.pow(t, n), "The number doubles. The days only say how often."], [c * Math.pow(2, n - 1), "Count the doublings again."], [c * n * t, "It doesn’t add the same number each day."]]) })], "@0@");
}
/* ---------- does it keep up? ---------- */
function oCure(level){
  const T = tale(), [c, r] = level === "mild" ? pick([[100, 60], [100, 50]]) : pick([[200, 60], [150, 50], [50, 60], [200, 100], [500, 60]]), D = OB.derive({ tab:3, kind:"cure", c, r }).D, sup = d => c + r * d, dz = [D - 1, D, D + 1], tb = level === "mild" ? `<table class="tq"><tr><th>Day</th>${dz.map(d => `<td>${d}</td>`).join("")}</tr><tr><th>${cap(T.z)}</th>${dz.map(d => `<td>${vs(Math.pow(2, d))}</td>`).join("")}</tr></table>` : "";
  return NUMQ(OQ({ tab:3, kind:"cure", c, r }, { cat:"om-cure", key:"cu", after:true, only:["early", "meet", "last", "eqs"], set:T.set, view:VO.cure, calc:true, q:`${T.w.city} ${T.w.sup(c, r)}${tb} What is the last day with enough ${T.w.D} for everyone?`, why:() => `Day ${D}: ${NW(`${vs(c)} + ${r} × ${D} = ${vs(sup(D))}`)} ${T.w.D} for ${vs(Math.pow(2, D))} ${T.z}. Day ${D + 1}: ${vs(sup(D + 1))} ${T.w.D} for ${vs(Math.pow(2, D + 1))}. A straight line can’t keep up with doubling.` }), [F(D, { slips:slipL(D, [[D + 1, `On day ${D + 1} there are ${vs(sup(D + 1))} ${T.w.D} and ${vs(Math.pow(2, D + 1))} ${T.z}.`], [D - 1, `Try one more day: ${vs(sup(D))} ${T.w.D} and ${vs(Math.pow(2, D))} ${T.z}.`], [D + 2, "Work out both numbers for that day."]]) })], "day @0@");
}
/* ---------- make a plan ---------- */
function oPlan(level){
  const T = tale(), D = level === "medium" ? 9 : 10, need = Math.pow(2, D), [cM, rM] = D === 9 ? [200, 60] : [300, 100], Cs = D === 9 ? [20, 50, 100, 150, 200] : [50, 100, 150, 200, 250, 300], Rs = D === 9 ? [10, 20, 30, 40, 50, 60] : [20, 40, 60, 80, 100], v = T.w.mk.replace(/s$/, ""), R2 = EXP(2, 1), top = D === 9 ? 900 : 1500, ok = s => s.c + s.r * D >= need, a = D === 9 ? { c:100, r:50 } : { c:100, r:100 };
  return MAKEQ({ cat:"om-plan", key:"plan", q:`${T.w.city} Make a line so that there are enough ${T.w.D} every day, up to and including <b>day ${D}</b>. ${T.w.lab} can start with ${cM} at most, and ${v} ${rM} a day at most.`, why:() => `On day ${D} there are ${NW(`2<sup>${D}</sup> = ${vs(need)}`)} ${T.z}. A start of ${a.c} and ${a.r} a day gives ${NW(`${a.c} + ${a.r} × ${D} = ${vs(a.c + a.r * D)}`)}. Before that, the line is always above the curve.` }, { win:[0, 12, 0, top], yg:D === 9 ? 100 : 250, sq:26, sqy:D === 9 ? 26 : 38, fs:11.5, xe:2, xt:"Day", yt:"How many" }, {
    st:{ c:Cs[0], r:Rs[0] }, hs:[Object.assign(HS(Cs), { short:"Start", name:"The start, on day 0" }), { k:"r", name:"The line on day 6", short:"Each day", c:"#c2410c", at:s => [6, s.c + 6 * s.r], put:(s, x, y) => { s.r = nearV((y - s.c) / 6, Rs); return s; } }], good:a, back:[{ R:R2, c:PLN.purple }], R:s => [{ R:LIN(s.r, s.c), c:"#c2410c" }], ans:[{ R:LIN(a.r, a.c) }], tell:s => `Start: ${vs(s.c)} &nbsp; Each day: ${NW("+ " + vs(s.r))}`,
    chk:s => { if(ok(s)) return true; let d = 0; while(s.c + s.r * (d + 1) >= Math.pow(2, d + 1)) d++; return `Your ${T.w.D} run out after day ${d}: on day ${d + 1} there are ${vs(s.c + s.r * (d + 1))} for ${vs(Math.pow(2, d + 1))} ${T.z}.`; } });
}
/* ---------- make the graph of an outbreak ---------- */
function oMake(level){
  const T = tale(), c = pick([1, 2, 3, 4]), b = c <= 2 ? pick([1, 2]) : 1, a = 1 + b, R = EXP(a, c), Y1 = c === 1 && a === 2 ? 10 : 14, st = { c:c === 1 ? 4 : 1, a:c === 1 ? 1.5 : 1.5 };
  return MAKEQ({ cat:"om-make", key:"mk", q:`${T.at}: there ${c === 1 ? "is" : "are"} ${T.zs(c)} on day 0. ${T.w.C(b)} Make the graph for the first days.`, why:() => `It starts at ${c}. Each one makes ${b} new and is still there, so it is ${NW(`× ${a}`)} every day: day 1 is ${NW(`${c} × ${a} = ${c * a}`)}. That is ${eqR(R)}.` }, { win:[0, 5, 0, Y1], yg:Y1 > 10 ? 2 : 1, sq:56, sqy:Y1 > 10 ? 34 : 24, fs:12, xt:"Day", yt:cap(T.z) }, {
    st, hs:[HS(Array.from({ length:6 }, (_, i) => i + 1)), Object.assign(HA([1.5, 2, 3, 4]), { short:"Each day", name:"The number on day 1" })], good:{ c, a }, R:s => EXP(s.a, s.c), ans:[{ R }], tell:s => `Day 0: ${vs(s.c)} &nbsp; Each day: ${NW("× " + vs(s.a))}`, chk:s => { const A = s.a === a, C = s.c === c; return A && C || (C ? (s.a === b ? `The start is right. ${T.w.stays}: count it too.` : "The start is right. How many are there after one day?") : A ? "The multiplier is right. How many are there on day 0?" : "Put the start in place first."); } });
}
/* ---------- an equation ---------- */
function oEqn(level){
  const T = tale(), sp = level === "spicy", c = pick([3, 5, 20, 50]), b = pick(sp ? [2, 3, 4] : [1, 1, 2]), k = sp ? "all" : pick(["all", "all", "line"]), s = pick([4, 6, 10]), R = k === "all" ? EXP(1 + b, c) : LIN(s, c);
  const say = k === "all" ? T.w.C(b) : T.id === "zom" ? `Only one of them bites: ${s} new people every day.` : T.id === "vid" ? `Only one of them shares it: with ${s} new people every day.` : `Only one of them passes it on: to ${s} new people every day.`;
  return EQR({ cat:"om-eqn", key:"eq" + k, q:`${T.at}: there are ${T.zs(c)} on day 0. ${say} What is the equation for the number of ${T.z}, ${Y_}, on day ${X_}?`, keys:["ˣ", "×", "−"], why:() => k === "all" ? `The start is ${c}. Each one makes ${b} new and is still there, so it is ${NW(`× ${1 + b}`)} every day: ${eqR(R)}.` : `The start is ${c}, and ${s} new ones are added every day: ${eqR(R)}.` }, R, (k === "all" ? [[EXP(b, c), `Each one makes ${b} new and is still there itself.`], [EXP(1 + b, 1), `Don’t forget the start: ${c} of them on day 0.`], [LIN(b, c), "That adds the same number every day. Here every one of them makes new ones."], [LIN(c * (1 + b), 0), "That adds the same number every day. The number of days has to be the index."], [EXP(c, 1 + b), "The start and the multiplier are the wrong way round."], [LIN(c * b, c), "That is right for day 1. After that, the new ones join in too."]] : [[LIN(c, s), "The start and the step are the wrong way round."], [EXP(s, c), "That multiplies every day. Only one of them is spreading it."], [LIN(s, 0), `Don’t forget the start: ${c} of them on day 0.`]]).filter(z => !(z[0].t === "exp" && z[0].a === 1) && !sameR(z[0], R)));
}
/* ---------- slow it down ---------- */
function oSlow(level){
  const T = tale(), n = pick([2, 2, 4, 5]), a = r6(1 + 1 / n), d = 10, v = Math.pow(a, d), y = rd(v, 0);
  if(level === "spicy") return NUMQ({ cat:"om-slow", key:"sl2", q:`Each ${T.w.one} ${T.id === "zom" ? "bites" : T.id === "vid" ? "shares it with" : "passes it to"} 1 new person every ${n} days. In the equation ${EQN(`${Y_} = ${LV("a")}<sup>${X_}</sup>`)}, with ${X_} in days, what is ${LV("a")}?`, why:() => `Out of ${n} of them, 1 makes a new one each day: ${NW(`1 + ${FR(1, n)} = ${vs(a)}`)}.` }, [F(a, { slips:slipL(a, [[1 / n, `They are still there themselves: 1 and ${nmT(1 / n)} more.`], [1 + n, `That is for ${n} new people every day.`], [n, "That is how many days. How much more is there after 1 day?"], [2, "That is for a new person every day."]]) })], `${LV("a")} = @0@`);
  return NUMQ(OQ({ tab:4, kind:"slow", n, seed:rnd(1, 900) }, { cat:"om-slow", key:"sl", after:true, only:["base", "half", "mult", "more"], set:T.set, view:VO.slow, calc:true, q:`It starts with one. ${T.w.slow(n)} So the number is multiplied by ${vs(a)} every day, not by 2. About how many are there on day 10, to the nearest whole number?`, why:() => `${NW(`${vs(a)}<sup>10</sup>`)} is about ${vs(y)}. With doubling it is ${NW(`2<sup>10</sup> = 1024`)}. A small change in the multiplier makes a very big difference.` }), [F(y, { dp:0, slips:slipL(y, [[r6(a * 10), `${vs(a)} is multiplied by itself: use the power key.`], [1024 / n, "The multiplier changes, not the answer. Work out the power."], [512, "The multiplier changes, not the answer. Work out the power."]]) })], "about @0@");
}
/* ---------- fewer and fewer ---------- */
function oDie(level){
  const T = tale(), c = pick([1000, 400, 2000]), y1 = r6(c * .9), y = r6(y1 * .9);
  return NUMQ({ cat:"om-die", key:"die", calc:true, q:`${T.at}: there are ${T.zs(c)}. ${T.w.less} How many are left after 2 days?`, why:() => `${NW("0.9")} of them are left each day: ${NW(`${vs(c)} × 0.9 = ${vs(y1)}`)}, then ${NW(`${vs(y1)} × 0.9 = ${vs(y)}`)}. The second day takes away fewer than the first.` }, [F(y, { slips:slipL(y, [[c * .8, `On day 2 it is 1 in 10 of ${vs(y1)}, not of ${vs(c)}.`], [y1, "That is after 1 day."], [c - 2, "It is 1 out of every 10, not 1."], [c * .1, "That is how many go on the first day."], [c * .01, "That is 1 in 10 of 1 in 10. How many are left?"]]) })], "@0@");
}
/* ---------- what does this number mean? ---------- */
function oMean(level){
  const T = tale(), k = pick(["all", "line", "start"]), c = pick([5, 20]), b = pick([2, 3]), s = pick([4, 6]), E = k === "line" ? eqR(LIN(s, c)) : eqR(EXP(1 + b, c)), num = k === "all" ? 1 + b : k === "line" ? s : c;
  const O = { all:[[`Each ${T.w.one} makes ${b} new ones a day, and is still there`], [`Each ${T.w.one} makes ${b + 1} new ones a day`, `Then there would be ${b + 2} for every 1 the next day: the ones that were there are still there.`], [`${b + 1} new ones come every day`, "The number is multiplied, not added to."], [`There are ${b + 1} on day 0`, `On day 0 there are ${c}.`]], line:[[`${s} new ones come every day`], [`Each ${T.w.one} makes ${s} new ones a day`, "Then the number would be multiplied, and x would be the index."], [`There are ${s} on day 0`, `On day 0, ${X_} = 0 and there are ${c}.`], [`It lasts for ${s} days`, "x is the number of days. This number is multiplied by it."]], start:[[`There are ${c} on day 0`], [`${c} new ones come every day`, "This number is there only once. What happens each day is the power."], [`It lasts for ${c} days`, "x is the number of days."], [`Each ${T.w.one} makes ${c} new ones a day`, `Every day it is multiplied by ${1 + b}, not by ${c}.`]] }[k];
  return MC({ cat:"om-mean", key:"mn" + k, q:`The number of ${T.z} on day ${X_} is ${E}. What does the ${num} tell you?`, opts:O.map(z => z[0]), whys:O.map(z => z[1] || null), why:() => k === "all" ? `For every 1 there are ${1 + b} the next day: itself and ${b} new ones.` : k === "line" ? `Every day adds the same ${s}. The ${c} is the start.` : `Put ${NW(`${X_} = 0`)}: ${NW(`${1 + b}<sup>0</sup> = 1`)}, so ${Y_} = ${c}.` });
}
/* ---------- two plans ---------- */
function oCatch(level){
  const T = tale(), c = pick([8, 16]), p1 = c / 2 * 8, p2 = c * 3.375;
  return FORMQ(OQ({ tab:4, kind:"plans", c, seed:rnd(1, 900) }, { cat:"om-plans", key:"pl", calc:true, after:true, only:["base", "p1", "p2", "cmp", "every"], set:T.set, view:VO.plans, q:`${T.w.now0(c)}<span class="three3"><span style="--tc:#b45309"><b>Plan 1</b> &nbsp;${T.w.p1}</span><span style="--tc:#6d28d9"><b>Plan 2</b> &nbsp;${T.w.p2}</span></span>`, why:() => `Plan 1: ${NW(`${c / 2} × 2<sup>3</sup> = ${p1}`)}. Plan 2: ${NW(`${c} × 1.5<sup>3</sup> = ${vs(p2)}`)}. On day 10 it is ${vs(c / 2 * 1024)} against about ${vs(rd(c * Math.pow(1.5, 10), 0))}.` }), [
    rowNum("Plan 1, day 3", p1, { slips:slipL(p1, [[c * 8, `Half of them go today: start with ${c / 2}.`], [c / 2 * 6, "It doubles 3 times: × 2 × 2 × 2."]]) }), rowNum("Plan 2, day 3", p2, { dp:0, nudges:[], slips:slipL(p2, [[c * 4, "Half as often is × 1.5 a day: 1 and half a new one."], [c * 4.5, "It is × 1.5 three times, not × 4.5."], [c * .125, "It still grows, but more slowly: × 1.5 a day."]]) }),
    { lab:"Fewer on day 10", opts:[["1", "Plan 1"], ["2", "Plan 2"]], ans:"2", whys:{ 1:"Plan 1 only takes away one day of doubling. Work it out for day 10." } }, BEC([["It changes the multiplier, and that counts every day"], ["It takes away more of them today", "Plan 2 takes nobody away today."], ["Half as often stops it growing", "It still grows: × 1.5 every day."]])]);
}
/* ---------- twice as many doses ---------- */
function oBuy(level){
  const T = tale();
  return MC({ cat:"om-buy", key:"buy", q:`${T.w.C(1)} There are enough ${T.w.D} for everyone until day 9. Then somebody finds twice as many ${T.w.D}. About how many more days do they last?`, opts:["1 day", "9 days", "2 days", "4 or 5 days"], whys:[null, `Twice as many ${T.w.D} isn’t twice as long: the number doubles every day.`, "Four times as many would last 2 days longer.", "The number doubles every day. How long does it take to need twice as many?"], two:true, why:() => `The number of ${T.z} doubles in one day, so twice as many ${T.w.D} are used up one day later.` });
}
/* ---------- why it has to bend ---------- */
function oBend(level){
  const T = tale(), k = level === "spicy" ? pick(["half", "most"]) : "why", town = { tab:5, kind:"town", seed:40 };
  if(k === "half") return MC({ cat:"om-bend", key:"wh", q:`${T.w.rand.replace("This time, every", "Every").replace("This time, everyone", "Everyone")} Now half of the town ${T.w.has}. About what part of ${T.id === "zom" ? "today’s bites" : T.id === "vid" ? "today’s shares" : "today’s meetings"} ${T.id === "zom" ? "are" : "are"} wasted on someone who isn’t new?`, opts:["About half", "None of them", "Nearly all of them", "About a quarter"], whys:[null, "They pick anybody. Half of the people aren’t new any more.", "Half of the town is still new.", "Half of the people aren’t new. What is the chance of picking one of them?"], two:true, why:() => "Someone picked at random is as likely to be new as not. So it can’t double any more, and the curve starts to bend." });
  if(k === "most") return MC(OQ(town, { cat:"om-bend", key:"mo", after:true, only:["play", "mult", "rest", "fast"], set:T.set, view:VO.town, q:`A town has 1024 people. ${T.w.rand.replace("This time, every", "Every").replace("This time, everyone", "Everyone")} ${T.w.most}`, opts:["When about half of the town had been reached", "On the first day", "On the last day", "The same number every day"], whys:[null, "On the first day there was only one to start it.", "On the last days there is hardly anybody new left.", "The number of new ones changes every day."], why:() => "Early on there are only a few to spread it. Late on there is hardly anybody new. In the middle there are plenty of both: that is where the graph is steepest." }));
  return MC(OQ(town, { cat:"om-bend", key:"bd", after:true, only:["play", "mult", "rest", "fast", "good"], set:T.set, view:VO.town, q:`A town has 1024 people. ${T.w.C(1)} The equation ${EQN(`${Y_} = 2<sup>${X_}</sup>`)} says 2048 on day 11. What really happens?`, opts:[T.w.nob, `There are 2048 ${T.z} in the town`, "The number goes down again on day 11", "The equation was wrong from the start"], whys:[null, "The town only has 1024 people.", `${T.w.stays}. It can’t grow any more, and it doesn’t shrink.`, "It fits well for the first days, while almost everyone is new."], why:() => "Doubling needs new people. When there are none left, the graph has to flatten out: every curve like this bends in the end." }));
}
/* ---------- spot the mistake ---------- */
function oMis(level){
  const T = tale(), w = T.w, who = pick(PEOPLE), L = level === "mild" ? [[`Day 5 is half of the way to day 10, so half of the town ${w.has} by then.`, `By day 5 it is only ${FR(1, 32)} of the town`, [["That’s right: half of the time, half of the town", "The number doubles every day. Go back from day 10 one day at a time."], ["It is a quarter of the town", "That is day 8: two days back from the end."]], "Going back 5 days halves it 5 times. Half of the town is only one day before the end."], [`Each ${w.one} makes 2 new ones a day, so the number doubles every day.`, "It is multiplied by 3: the 2 new ones and the one that was there", [["That’s right: 2 new ones is times 2", "Start with 1. After a day there are 2 new ones and the first one."], ["It goes up by 2 every day", "Only on the first day. Then the new ones join in."]], `1, then 3, then 9: it is ${EQN(`${Y_} = 3<sup>${X_}</sup>`)}.`]]
    : level === "medium" ? [["The first week shows only a few of them, so there is nothing to worry about.", "Look at the multiplier, not at the number: doubling every day gets big very fast", [["That’s right: small numbers stay small", "From 1 to 1024 takes only 10 doublings."], ["Wait until half of the town has been reached", "Then there is one day left."]], "From day 0 to day 7 it goes from 1 to 128. In the next 3 days it goes to 1024."], [`The number of ${w.z || T.z} went from 100 to 200 today, so tomorrow it will be 300.`, "If it doubles every day, it will be 400", [["That’s right: 100 more every day", "The 100 new ones make new ones too."], ["It will be 200 again", "The number is still growing."]], "Two numbers fit both. The rule decides: everyone makes one more, so it is × 2 again."]]
    : [[`If each ${w.one} makes new ones half as often, there are half as many on day 10.`, "There are far fewer: about 58, not 512", [["That’s right: half as often, half as many", `The multiplier goes from 2 to 1.5, and that counts every day: ${NW("1.5<sup>10</sup>")}.`], ["There are just as many, only later", "Later is right. On day 10 there are far fewer."]], `${NW("2<sup>10</sup> = 1024")}, but ${NW("1.5<sup>10</sup>")} is about 58. A change in the multiplier counts again every day.`], [`Town B grows by bigger and bigger steps, so it must be exponential.`, "Its steps grow by the same amount each time, so it is quadratic", [["That’s right: bigger and bigger steps means exponential", "The steps are 8, 16, 24, 32. Are they multiplied by the same number?"], ["It is linear, because the square grows by 2 each day", "The width grows by 2 each day. The number inside is the width squared."]], "1, 9, 25, 49, 81: the steps are 8, 16, 24 and 32. Each one is 8 more than the last."]], [c, a, W, why] = pick(L);
  return MC({ cat:"om-mis", key:"mis" + c.length, q:`${CLAIM(who, `“${c}”`)}<br>What would you say to ${who}?`, opts:[a, ...W.map(z => z[0])], whys:[null, ...W.map(z => z[1])], why:() => why });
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
