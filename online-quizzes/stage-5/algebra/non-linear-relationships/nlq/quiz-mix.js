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
ENG.gs = (function(HOOK){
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
  const STORE = "mmt.growingSteps.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Grow a square", 2:"Both ways", 3:"Stretch and flip", 4:"Lift it", 5:"Balls, bridges and brakes" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", pred:true, what:true };
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const BL = x => `<b class="cStart">${x}</b>`, x_ = LV("x"), y_ = LV("y"), k_ = LV("k"), c_ = LV("c"), X2 = `${x_}<sup>2</sup>`;

  /* ---------------- tab 1: a square and its borders. k squares, and c more tiles that never change ---------------- */
  const SQN = ["", "A square courtyard", "Two square courtyards", "Three square courtyards"];

  /* ---------------- tab 5: numbers from real life, and made-up ones ----------------
     Braking: Transport for NSW, the diagram on "Safe stopping distance" (nsw.gov.au, read 24 Dec 2026). It gives braking distances on a dry road and stopping distances on a dry and a wet
     road; the rest are differences. 50 km/h: Transport for NSW, Speed fact sheet. The curves 0.0064x² and 0.0085x² are ours: each is within 1 m of every published number. */
  const BRK = { v:[40, 60, 80, 100], dry:[10, 23, 41, 64], stop:[27, 56, 97, 133], wetStop:[31, 64, 111, 154], re:[17, 33, 56, 69], s50:{ re:21, dry:16, stop:37 }, k:.0064, kw:.0085 };
  BRK.wet = BRK.wetStop.map((s, i) => s - BRK.re[i]);
  /* a ball let go from h metres up: about 5t² metres in t seconds (a little less, 4.9t², and less again with a lot of air in the way) */
  const DROPS = [20, 45, 80, 125];
  /* a kick or a throw: c the highest point, R how far each way it lands; w what it has to get over: x from the middle, h its height */
  const ARCS = {
    ball:{ t:"Over the fence?", sub:"PDHPE", c:5, R:5, thing:"fence", say:"Someone throws a ball towards a fence.", w:[[4, 2], [3, 2]] },
    kick:{ t:"Over the tree?", sub:"PDHPE", c:10, R:10, thing:"tree", say:"Someone kicks a football towards a tree.", w:[[8, 5], [6, 5]] },
    punt:{ t:"A long kick", sub:"PDHPE", c:20, R:20, thing:"tree", say:"A player kicks a football high and long, towards a tree.", w:[[15, 10], [12, 10]] }
  };
  /* a footbridge hanging from a cable: L from the middle to a tower, T the height of the cable there, c its height in the middle (made up) */
  const CABLES = [[10, 6, 1], [10, 7, 2], [15, 10, 1], [20, 13, 1]];

  /* ---------------- a question for each tab ---------------- */
  const FINDS = [[2, 0], [3, 0], [.5, 0], [.25, 0], [-1, 0], [-2, 0], [-.5, 0]];
  const UPS = [[1, 3], [1, 1], [1, 4], [1, 2], [.5, 2], [.5, 3], [2, 1]], DOWNS = [[1, -4], [1, -4], [1, -9], [1, -1], [.5, -2], [.5, -8], [2, -8], [2, -2], [.25, -4]], OVERS = [[-1, 4], [-1, 9], [-.5, 2], [-.5, 8], [-2, 8], [-.25, 4]], READS = UPS.concat(DOWNS, OVERS, [[-1, -2], [-.5, -1], [3, -3]]);
  function makeQ(t, set){
    const w = set["k" + t], mix = a => w === "mix" ? pick(a) : w;
    if(t === 1){ const K = mix(["sq", "sq", "pair", "tail"]); return { tab:1, kind:K, k:K === "pair" ? pick([2, 2, 3]) : 1, c:K === "tail" ? pick([2, 3, 4, 5]) : 0, m:pick([3, 3, 4]), N:K === "pair" ? 10 : pick([10, 10, 20]) }; }
    if(t === 2){ const K = mix(["up", "up", "down", "coef"]); return { tab:2, kind:K, k:K === "up" ? 1 : K === "down" ? -1 : pick([2, .5, 2, .5, -2, -.5]), c:0 }; }
    if(t === 3){ const K = mix(["tall", "tall", "wide", "flip", "find", "find"]); return { tab:3, kind:K, k:K === "tall" ? pick([2, 2, 3]) : K === "wide" ? pick([.5, .5, .25]) : K === "flip" ? pick([-1, -2, -.5]) : pick(FINDS)[0], c:0 }; }
    if(t === 4){ const K = mix(["up", "down", "down", "over", "read", "read"]), [k, c] = pick({ up:UPS, down:DOWNS, over:OVERS, read:READS }[K]); return { tab:4, kind:K, k, c }; }
    const K = mix(["brakes", "drop", "throw", "bridge"]);
    if(K === "brakes") return { tab:5, kind:K };
    if(K === "drop") return { tab:5, kind:K, h:pick(DROPS) };
    if(K === "throw"){ const id = pick(Object.keys(ARCS)); return { tab:5, kind:K, id, w:pick([0, 1]) }; }
    const [L, T, c] = pick(CABLES); return { tab:5, kind:K, L, T, c };
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"sq", k:1, c:0, m:3, N:10 }), 2:() => ({ tab:2, kind:"up", k:1, c:0 }), 3:() => ({ tab:3, kind:"tall", k:2, c:0 }), 4:() => ({ tab:4, kind:"down", k:1, c:-4 }), 5:() => ({ tab:5, kind:"brakes" })
  };
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.id, q.k, q.c, q.m, q.N, q.h, q.w, q.L, q.T]);
  function outcomeOf(q){
    return q.tab <= 2 ? ["MA5-NLI-C-01", "Core: examine the connection between algebraic and graphical representations of quadratics and exponentials"]
      : q.tab === 5 ? ["MA5-NLI-C-02", "Core: recognise non-linear relationships in real-life contexts and solve related problems"] : ["MA5-NLI-C-02", "Core: graph and examine quadratic relationships"];
  }
  function derive(q){
    if(q.tab === 1) return { p:QD(q.k, q.c) };
    if(q.tab === 2){ const X = Math.abs(q.k) === 1 ? 3 : Math.abs(q.k) > 1 ? 2 : 4; return { p:QD(q.k, 0), X }; }
    if(q.tab <= 4) return { p:QD(q.k, q.c), f:feat(QD(q.k, q.c)) };
    if(q.kind === "brakes") return { p:QD(BRK.k, 0, { dec:true }), pw:QD(BRK.kw, 0, { dec:true }) };
    if(q.kind === "drop") return { p:QD(-5, q.h), T:Math.sqrt(q.h / 5) };
    if(q.kind === "throw"){ const a = ARCS[q.id], [wx, wh] = a.w[q.w]; return { a, p:QD(-a.c / (a.R * a.R), a.c, { dec:true }), R:a.R, wx, wh }; }
    return { p:QD(r6((q.T - q.c) / (q.L * q.L)), q.c, { dec:true }) };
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


  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  /* questions whose answer moves in on the board */
  const REVEAL = ["bord", "half", "next", "kind", "far", "gaps", "dbl", "rule", "ord", "neg", "axis", "edge", "pt", "which", "gap", "vert", "xint", "zero", "one", "cis", "kis", "fit", "fifty", "wet", "stops", "ground", "axes", "clear", "hang", "two"];
  const plusN = v => plusT(v).replace(" ", ""), OF = v => v === .5 ? "half of" : v === .25 ? "a quarter of" : v === 2 ? "twice" : `${vs(v)} times`, timesT = k => `× ${mxT(k)}`, plusT = v => `${v < 0 ? MINUS : "+"} ${mxT(Math.abs(v))}`;
  function stepsFor(add0, q, R, set){
    const hy = t => typeof t === "string" ? t.replace(/([xy])-(axis|intercepts?)/g, '<span class="nw">$1-$2</span>').replace(/\((−?[\d.½¼¾]+), (−?[\d.½¼¾]+)\)/g, '<span class="nw">($1, $2)</span>') : t, add = (id, t, tip, o) => { tip = hy(tip); if(o && o.ask){ o.ask.q = hy(o.ask.q); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); } if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    [null, stepsGrow, stepsBoth, q.kind === "find" ? stepsFind : stepsStretch, q.kind === "read" ? stepsRead : stepsLift, { brakes:stepsBrakes, drop:stepsDrop, throw:stepsThrow, bridge:stepsBridge }[q.kind]][q.tab](add, q, R, set);
  }

  /* ---------------- tab 1: grow a square ---------------- */
  function stepsGrow(add, q, R, set){
    const { k, c, m, N } = q, p = R.p, V = n => valQ(p, n), D = n => k * (2 * n + 1), by = n => `${n} by ${n}`, one = k === 1, B = m + 2, all = one && !c ? "tiles" : "tiles in all", each = one ? "" : k === 2 ? "both squares" : "all three squares", odd = Array.from({ length:4 }, (_, i) => "+\u00a0" + D(i)).join(", ");
    const rec = () => { const up = doneS("bars") || S.step > IDX.bars, hi = up ? B : doneS("why") ? m + 2 : told("next") ? m + 1 : doneS("grow") ? m : 1, lo = up || c ? 0 : 1; return recQ(Array.from({ length:hi - lo + 1 }, (_, i) => [lo + i, V(lo + i)]), { hx:"Tiles wide", hy:one && !c ? "Tiles" : "Tiles in all", ch:told("kind"), start:c > 0 }); };
    add("grow", "Make it bigger", `Each new border goes up one side, round the corner and along the top.${c ? " The path stays the same." : ""}`, { dur:1300 * m, lin:.05, w:[{ h:rec, tab:true }] });
    add("next", "The next border", `Look at the ${by(m)} square. Where do the new tiles go?`, { dur:900, ask:{ q:`How many more tiles make ${one ? "it" : k === 2 ? "both of them" : "all three of them"} ${by(m + 1)}?`, ok:"a", opts:[["a", vs(D(m))], ["b", vs(D(m - 1))], ["c", vs(one ? 2 * m : D(m) / k)]],
      why:{ a:`Yes: ${m} up the side, ${m} along the top and 1 in the corner.${one ? "" : ` That is ${2 * m + 1} for each square.`}`, b:`That is how many the last border${one ? "" : "s"} needed. ${one ? "The square is" : "The squares are"} wider now.`, c:one ? `${m} up the side and ${m} along the top. The corner still needs 1.` : `That is for one square. There are ${k}.` } } });
    add("why", `Why ${2 * k} more each time?`, `Slide a copy of the last border out by one tile. It fits, except for one new tile at each end.${one ? "" : ` That happens on ${each}.`}`, { dur:3400, say:`The last border${one ? "" : "s"},<br>and ${GR(vs(2 * k))} more` });
    add("bars", "Stand them up", `Put the tiles for each size into a column. The orange part is the new border${one ? "" : "s"}.`, { dur:2600, lin:.1 });
    const mu = [V(2) / V(1), V(3) / V(2)].map(v => `× ${vs(v)}`);
    add("kind", "What stays the same?", `Check the steps. Then check the multipliers.`, { ask:{ q:"What stays the same?", ok:"d", keep:true, opts:[["s", "The step"], ["m", "The multiplier"], ["d", "The change in the step"]],
      why:{ d:`Yes: the steps are ${odd}. Each one is ${2 * k} more than the last.`, s:`The steps are ${odd}. They grow.`, m:`From ${V(1)} to ${V(2)} is ${mu[0]}, but from ${V(2)} to ${V(3)} is ${mu[1]}.` } }, w:[SENT(`The <b>change in the step</b> is always ${2 * k}. That makes it a <b>quadratic</b> relationship.`, { gate:"kind" })] });
    add("far", "Skip ahead", `Think about the border, not the whole square.`, { dur:1100, ask:{ q:`How many more tiles from ${by(N)} to ${by(N + 1)}?`, ok:"a", opts:[["a", vs(D(N))], ["b", vs(2 * N * k)], ["c", vs(V(N + 1))]],
      why:{ a:`Yes: ${N} + ${N} + 1${one ? "" : ` for each square, so ${k} × ${2 * N + 1}`}.`, b:`${N} up the side and ${N} along the top. ${one ? "The corner needs" : "Each corner needs"} 1 more.`, c:`That is how many there are in all. The question is how many <b>more</b>.` } }, w:[SENT(`From ${x_} wide to ${x_} + 1 wide: ${one ? "" : `${k} × (`}${x_} + ${x_} + 1${one ? "" : ")"} more tiles.`, { gate:"far" })] });
    const half = [V(2.5), k * 6.5 + c, k * 5 + c];
    add("gaps", "Fill in the gaps", `The graph can have a height for a width between 2 and 3 as well.`, { dur:1100, ask:{ q:`${one ? "A square is" : k === 2 ? "Two squares are each" : "Three squares are each"} 2½ units wide${c ? `, and the path is ${vs(c)} square units` : ""}. What is the area${one && !c ? "" : " in all"}?`, ok:"a", opts:[["a", mxT(half[0])], ["b", mxT(half[1])], ["c", mxT(half[2])]],
      why:{ a:`Yes: 2½ × 2½ = 6¼${one ? "" : `, and ${k} of those is ${mxT(k * 6.25)}`}${c ? `, and ${vs(c)} more` : ""}.`, b:`That is halfway between ${V(2)} and ${V(3)}. It would be right if the tops were on a straight line.`, c:`That uses 2½ × 2. For the area of the square, find 2½ × 2½.` } }, w:[SENT(`The tops of the columns are on a curve. It is part of a <b>parabola</b>.`, { gate:"gaps" })] });
    if(set.what) add("dbl", "Twice as wide", `Go from 3 wide to 6 wide${c ? ", and look at the square only" : ""}.`, { dur:1100, ask:{ q:`Make the square${one ? "" : "s"} twice as wide. How many times as many tiles?`, ok:"a", keep:true, opts:[["b", "Twice as many"], ["a", "4 times as many"], ["c", "8 times as many"]], why:{ a:`Yes: it is twice as wide and twice as high, and 2 × 2 = 4.${c ? " The path doesn’t change." : ""}`, b:`Twice as wide is only half of it. The square is twice as high as well.`, c:`8 is 2 × 2 × 2: that is for a cube.` } }, w:[SENT(`Double ${x_}, and ${one ? "" : `${k}`}${X2} is <b>4 times</b> as big.`, { gate:"dbl" })] });
    const E1 = eqQH(p), E = (t, w) => [t, w], W = one && !c ? [E(EQ(`${y_} = 2${x_}`), `Try ${x_} = 3. This gives 6, but a 3 by 3 square has 9 tiles.`), E(EQ(`${y_} = 2<sup>${x_}</sup>`), `Try ${x_} = 3. This gives 2 × 2 × 2 = 8, but a 3 by 3 square has 9 tiles.`)]
      : c ? [E(EQ(`${y_} = (${x_} + ${c})<sup>2</sup>`), `This makes the square ${c} wider. The path is ${c} more tiles, not ${c} more in the width.`), E(EQ(`${y_} = ${c}${X2}`), `This is ${c} squares. There is one square and ${c} more tiles.`)]
      : [E(EQ(`${y_} = (${k}${x_})<sup>2</sup>`), `This makes one square ${k} times as wide. Try ${x_} = 3: it gives ${9 * k * k}, not ${9 * k}.`), E(EQ(`${y_} = ${X2} + ${k}`), `This is one square and ${k} more tiles. There are ${k} squares.`)];
    add("rule", "The equation", `Let ${x_} be how many tiles wide, and ${y_} the number of ${all}.`, { ask:{ q:"Which equation fits?", ok:"a", opts:[["a", E1], ["b", W[0][0]], ["c", W[1][0]]], why:{ a:`Yes: ${one ? "" : `${k} squares, each `}${x_} by ${x_}${c ? `, and ${c} more tiles` : ""}.`, b:W[0][1], c:W[1][1] } }, w:[{ h:eqQH(p, { col:true }), ans:true, gate:"rule" }] });
    add("live", "Explore", `Drag the marker along. The borders are the odd numbers: can you add up 1 + 3 + 5 + … + 19 without a calculator?`, { dur:900, side:growCard, sideKey:"live" });
  }

  /* ---------------- tab 2: both ways ---------------- */
  /* square first: three answers to "what is y when x = x0?" for y = kx², and why two of them are wrong */
  function subAsk(p, x0){
    const k = p.k, a = Math.abs(k), sq = x0 * x0, neg = k === -1, V = [k * sq, neg ? sq : (k * x0) * (k * x0), neg ? -2 * x0 : sq], K = mxT(k);
    return { q:`When ${x_} = ${x0}, what is ${y_}?`, ok:"a", opts:[["a", mxT(V[0])], ["b", mxT(V[1])], ["c", mxT(V[2])]], why:{ a:`Yes: square first, ${x0}<sup>2</sup> = ${sq}. ${neg ? "Then take the opposite" : a < 1 ? `Then find ${a === .5 ? "half" : "a quarter"} of it${k < 0 ? " and take the opposite" : ""}` : `Then multiply by ${K}`}.`, b:neg ? `That is (${MINUS}${x0})<sup>2</sup>. Here the minus sign is outside the square: square ${x0} first, then take the opposite.` : `That multiplies by ${K} first. The index belongs to ${x_} only, so square first.`, c:neg ? `That uses ${x0} × 2. ${x0}<sup>2</sup> is ${x0} × ${x0}.` : `That is ${x0}<sup>2</sup>. Now multiply by ${K}.` } };
  }
  const eqK = p => eqQH(p, { col:true });
  /* y = x² starts with a square, from 0 to x on a number line. The corner above x is as high as the side, so it draws a V. A dot as high as the area draws the curve. (A question with fold:true leaves this out and starts from the points: the quizzes use it.) */
  function stepsSquare(add, set){
    const P = { v:"a V", c:"a curve", l:"a straight line" }, T = () => { const on = S.step >= IDX.area; return cmpT([["<i class='lv'>x</i>"], ["side", "cStep"], ...(on ? [["area", "cT"]] : [])], [-3, -2, -1, 0, 1, 2, 3].map(x => [vs(x), vs(Math.abs(x)), ...(on ? [vs(x * x)] : [])])); }, SD = t => `<b class="cStep">${t}</b>`, AR = t => `<b class="cT">${t}</b>`;
    add("sqr", "A square on the number line", `The square goes from 0 to ${x_}. Drag ${x_} along the line, both ways. What happens to the area?`, { dur:900, hands:true, side:sqrCard, sideKey:"sqr" });
    add("neg", `Now ${x_} = ${MINUS}2`, `Put brackets round a negative number: <span class="nw eqn">(${MINUS}2)<sup>2</sup></span>.`, { dur:1000, ask:{ q:`When ${x_} = ${MINUS}2, what is ${X2}?`, ok:"a", keep:true, opts:[["b", `${MINUS}4`], ["a", "4"], ["c", "It has no answer"]], why:{ a:`Yes: (${MINUS}2) × (${MINUS}2) = 4, because a negative times a negative is positive. The square is 2 wide and 2 high.`, b:`(${MINUS}2)<sup>2</sup> is (${MINUS}2) × (${MINUS}2), and a negative times a negative is positive. An area is never less than 0.`, c:`You can square any number. Look at the square: how wide and how high is it?` } }, w:[{ h:`<span class="nw eqn">(${MINUS}2)<sup>2</sup></span> = <b class="cG">4</b>`, gate:"neg", until:"vee" }] });
    if(set.pred) add("corn", "Watch the corner", `Look at the orange dot, on the corner above ${x_}. Next, ${x_} goes from ${MINUS}4 to 4.`, { dur:900, ask:{ q:"What will the corner draw?", hold:true, keep:true, ok:"v", opts:[["c", "a curve", miniTrace("c")], ["v", "a V", miniTrace("v")], ["l", "a straight line", miniTrace("l")]] } });
    add("vee", "The corner draws a V", "", { dur:6200, lin:.04, tipNow:() => `The corner is as high as the side is long: how far ${x_} is from 0. So it comes straight down to 0, then goes straight up.${verdict("corn", P, "v")}`, say:`Height of the corner<br>= the ${SD("side")}`, w:[{ h:T, tab:true, until:"left" }] });
    add("area", "Now use the area", `This dot goes as high as the <b>area</b>, not the side. Drag ${x_} both ways. At the edge, let go and the axes make room.`, { dur:2800, hands:true, side:areaCard, sideKey:"area" });
    add("bord", "From 3 to 4", `${x_} goes from 3 to 4. The side grows by 1, so the V goes up 1.`, { dur:1500, ask:{ ms:1500, q:"How much does the area grow?", ok:"a", opts:[["a", "7"], ["b", "1"], ["c", "6"]], why:{ a:"Yes: from 9 to 16. The V always goes up by the same amount. The curve goes up by more each time.", b:"That is how much the side grows. Count the new unit squares round the edge.", c:"There are 3 up the side and 3 along the top. The corner needs 1 more." } }, w:[SENT(`The side grows by 1 each time. The area grows by 1, 3, 5, 7, …`, { gate:"bord", until:"left" })] });
    if(set.what) add("half", "A side of ½", `Zoom in between 0 and 1. The dashed square has a side of 1.`, { dur:2000, ask:{ ms:1300, q:"The side is ½. What is the area?", ok:"a", opts:[["a", "¼"], ["b", "½"], ["c", "1"]], why:{ a:`Yes: ½ × ½ = ¼. Here the area is less than the side, so the curve goes <b>under</b> the V.`, b:`½ is half of the dashed square. This square is half as wide <b>and</b> half as high.`, c:`That is ½ + ½. For the area, multiply: ½ × ½.` } } });
  }
  function stepsBoth(add, q, R, set){
    const p = R.p, k = q.k, sqv = k === 1 && !q.fold, X = R.X, up = k > 0, V = x => valQ(p, x), a = Math.abs(k), rows = (lo, hi, ch) => recQ(Array.from({ length:hi - lo + 1 }, (_, i) => [lo + i, V(lo + i)]), { hx:"<i class='lv'>x</i>", hy:"<i class='lv'>y</i>", ch, on:lo === 0 ? null : -lo }), T = () => S.step >= IDX.steps ? rows(-X, X, doneS("steps")) : doneS("left") || sqv ? rows(-X, X) : rows(0, X);
    if(sqv) stepsSquare(add, set);
    else {
    if(k !== 1) add("ord", "Square first", `${eqQH(p)}. The little 2 belongs to ${x_}.`, { ask:subAsk(p, X) });
    add("right", "Start with the side you know", k === 1 ? `These are the square numbers: 0, 1, 4 and 9. Join them with a curve.` : `Work out ${y_} for ${listAnd(Array.from({ length:X + 1 }, (_, i) => vs(i)))}. Then join the points with a curve.`, { dur:2200, w:[{ h:T, tab:true }] });
    add("neg", `Now try ${MINUS}2`, `Put brackets round a negative number: ${subQ(p, -2)}.`, { dur:1100, ask:{ q:`When ${x_} = ${MINUS}2, what is ${y_}?`, ok:"a", keep:true, opts:[["b", mxT(-4 * k)], ["a", mxT(4 * k)], ["c", "It has no answer"]], why:{ a:`Yes: (${MINUS}2) × (${MINUS}2) = 4${k === 1 ? ", because a negative times a negative is positive" : k === -1 ? ". Then take the opposite" : `. Then ${timesT(k)}`}.`, b:k > 0 ? `(${MINUS}2)<sup>2</sup> is (${MINUS}2) × (${MINUS}2), and a negative times a negative is positive: 4.` : `(${MINUS}2)<sup>2</sup> is 4. Then ${k === -1 ? "take the opposite" : `multiply by ${mxT(k)}`}: that makes it negative.`, c:`You can square any number. (${MINUS}2) × (${MINUS}2) = 4.` } }, w:[{ h:`${subQ(p, -2)} = <b class="cG">${mxT(4 * k)}</b>`, gate:"neg", until:"steps" }] });
    }
    add("left", "Fold it over", sqv ? `Call the area ${y_}. ${x_} and ${MINUS}${x_} have the same square, so one side folds onto the other, along the y-axis.` : `${x_} and ${MINUS}${x_} have the same square. So the left side is the right side, folded along the y-axis.`, { dur:sqv ? 4600 : 3200, lin:sqv ? .16 : .05, say:sqv ? `${eqK(p)}<br>${EQ(`(${MINUS}${x_})<sup>2</sup> = ${X2}`)}, so the sides match` : `${EQ(`(${MINUS}${x_})<sup>2</sup> = ${X2}`)}<br>so the sides match`, w:sqv ? [{ h:T, tab:true }] : [] });
    add("axis", "The fold line", `Look at a few points on the fold line. What is the same for all of them?`, { dur:800, ask:{ q:"What is the equation of the fold line?", ok:"a", opts:[["a", EQ(`${x_} = 0`)], ["b", EQ(`${y_} = 0`)], ["c", EQ(`${y_} = ${x_}`)]], why:{ a:`Yes: ${x_} is 0 all the way along it. It is the parabola’s <b>axis of symmetry</b>.`, b:`That is the x-axis. On the fold line it is ${x_} that is always 0.`, c:`That line slopes. The fold line goes straight up and down.` } } });
    const P = { a:"a sharp corner", b:"a flat piece", c:"a curve" }, z = k * .01;
    if(set.pred && !sqv) add("shape", "The turning point", `The point where it turns is called the <b>vertex</b>.`, { ask:{ q:`Zoom in on the ${up ? "bottom" : "top"}. What will you see?`, hold:true, keep:true, ok:"c", opts:[["a", "A sharp corner", miniTurn("v", up)], ["b", "A flat piece", miniTurn("f", up)], ["c", "A curve", miniTurn("c", up)]] } });
    add("zoom", "Zoom in 10 times", "", { dur:4200, lin:.04, tipNow:() => `${sqv ? "The point where it turns is called the <b>vertex</b>. There is no corner: it is always a curve." : "It is always a curve."} At ${x_} = 0.1, ${y_} is only ${vs(z, 4)}, so it looks nearly flat. But only one point is at the very ${up ? "bottom" : "top"}.${verdict("shape", P, "c")}`, say:`One ${up ? "lowest" : "highest"} point:<br>the vertex (0, 0)` });
    const st = Array.from({ length:2 * X }, (_, i) => V(i - X + 1) - V(i - X));
    add("steps", "The steps, all the way across", `From left to right the steps are ${st.map(v => plusN(v)).join(", ")}. Each one is ${mxT(Math.abs(2 * k))} ${up ? "more" : "less"} than the one before, on both sides of the vertex.`, { dur:2600, lin:.06, say:`Change in the step:<br>always <b class="chg">${plusT(2 * k)}</b>` });
    if(set.what && !sqv) add("edge", "How far across does it go?", `It gets steeper and steeper. Zoom out and look.`, { dur:900, ask:{ ms:2600, q:`Is there a point on the curve where ${x_} = 10?`, keep:true, ok:"y", opts:[["y", `Yes: (10, ${vs(100 * k)})`], ["n", `No: it is going straight ${up ? "up" : "down"} by then`]], why:{ y:`Yes. You can square any number, so there is a point for every ${x_}. It is steep, and it still goes further across.`, n:`It is steep, but it never goes straight ${up ? "up" : "down"}. You can square 10, so there is a point: (10, ${vs(100 * k)}).` } } });
    add("feat", "Its features", `${up ? "It opens upwards, like a cup" : "It opens downwards, like an arch"}: we say it is <b>${conW(p)}</b>.`, { dur:1200, say:eqK(p), w:[{ h:() => featT(p, { yi:false }), tab:true }] });
    add("live", "Explore", `Drag the point. Where is its partner? Can you find two values of ${x_} for the same height?`, { dur:900, side:bothCard, sideKey:"live" });
  }
  /* what there is to say about y = kx² + c, as a table */
  function featT(p, o){
    o = o || {}; const f = feat(p), rx = v => { const e = isInt(v * 4); return e ? mxT(v) : vs(v); }, ap = f.xi.some(v => !isInt(v * 4)), row = (a, b, h) => `<tr class="${h ? "hit" : ""}"><td>${a}</td><td>${b}</td></tr>`;
    if(!p.k) return `<table class="ft">${row("a level line", EQ(`${y_} = ${vs(p.c)}`))}</table>`;
    return `<table class="ft">${row("concavity", conW(p))}${o.short ? "" : row("vertex", `(0, ${mxT(p.c)})`) + row("axis of symmetry", `${x_} = 0`) + (o.yi === false ? "" : row("y-intercept", mxT(p.c)))}${row(`x-intercept${f.n === 1 ? "" : "s"}`, f.n === 0 ? "none" : f.n === 1 ? "0" : `${ap ? "≈ " : ""}${rx(f.xi[0])} and ${rx(f.xi[1])}`)}</table>`;
  }

  /* ---------------- tab 3: stretch and flip ---------------- */
  const BASE = () => EQ(`${y_} = ${X2}`);
  function stepsStretch(add, q, R, set){
    const p = R.p, k = q.k, a = Math.abs(k), up = k > 0, x0 = a > 1 ? 2 : a === 1 ? 3 : 4, E = eqQH(p), kd = q.kind, P = { a:"narrower", b:"wider", c:k < 0 ? "moved down" : "moved up", d:"upside down" };
    add("base", "Start with y = x²", `Look at the heights at ${x_} = 1 and ${x_} = 2: they are 1 and 4.`, { dur:1500, w:[{ h:() => ratioT(p, doneS("stretch")), tab:true }] });
    if(set.pred) add("pred", `What will ${E} look like?`, `The dashed curve is ${BASE()}. Think about the heights.`, { ask:{ q:"Which one is it?", hold:true, keep:true, ok:kd === "tall" ? "a" : kd === "wide" ? "b" : "d", opts:kd === "flip" ? [["c", "moved down", miniPar([[1, -4]])], ["d", "upside down", miniPar([[-1, 0]])], ["b", "wider", miniPar([[.3, 0]])]] : [["a", "narrower", miniPar([[2.6, 0]])], ["b", "wider", miniPar([[.32, 0]])], ["c", "moved up", miniPar([[1, 3]])]] } });
    if(up) add("sqs", a > 1 ? `${k === 2 ? "Two" : "Three"} squares` : a === .5 ? "Half of the square" : "A quarter of the square", `${E} is the area of ${a > 1 ? `${k === 2 ? "two" : "three"} squares, each ${x_} by ${x_}` : `${a === .5 ? "half" : "a quarter"} of the ${x_} by ${x_} square`}. Drag ${x_} both ways.`, { dur:2200, hands:true, side:sqsCard, sideKey:"sqs" });
    add("stretch", k === -1 ? "Every height turns over" : `Every height ${timesT(k)}`, "", { dur:up ? 4200 : 3000, tipNow:() => `${k === -1 ? "Every height becomes its opposite" : `Every height is ${a === 1 ? "" : OF(a) + " what it was"}${k < 0 ? ", and below the axis" : ""}`}. ${a > 1 ? `It gets to the same height sooner, so it looks narrower.` : a < 1 ? `It has to go further across to reach the same height, so it looks wider.` : `The curve is upside down, and just as wide.`}${verdict("pred", P, kd === "tall" ? "a" : kd === "wide" ? "b" : "d")}`, say:`${E}<br>every height ${PU(timesT(k))}` });
    add("pt", "A point on the new curve", `Go to ${BASE()} first. Then change the height.`, { dur:800, ask:subAsk(p, x0), w:[SENT(`${y_} ÷ ${X2} is always ${PU(mxT(k))}: ${y_} is proportional to ${X2}.`, { gate:"pt" })] });
    if(set.what){
      add("same", "A different shape?", `Is it a new shape, or have we only changed its size${up ? "" : " and turned it over"}?`, { ask:{ q:`Is ${E} a different shape from ${BASE()}?`, hold:true, keep:true, ok:"n", opts:[["y", a === 1 ? "Yes" : `Yes: it is ${a > 1 ? "narrower" : "wider"}`], ["n", a === 1 ? "No: only upside down" : "No: only a different size"]] } });
      add("zoom", a === 1 ? "Turn it over" : cap(`${k < 0 ? "turn it over, and " : ""}${a > 1 ? `enlarge it by ${mxT(a)}` : `make it ${sizeW(a)}`}`), "", { dur:3600, tipNow:() => `${a === 1 ? "Turn it over and it fits exactly" : `${k < 0 ? "Turn it over. Then make" : "Make"} everything ${sizeW(a)}, across and up. It fits ${BASE()} exactly`}. All parabolas are the same shape.${verdict("same", { y:"it is a different shape", n:a === 1 ? "it is only upside down" : "it is only a different size" }, "n")}`, say:`Every parabola<br>is the same shape` });
    }
    whichStep(add, q);
    add("live", "Explore", `Drag the purple point up and down to change ${k_}. Which point never moves? What happens at ${k_} = 0?`, { dur:900, side:kCard, sideKey:"live" });
  }
  const whichA = q => [[.25, -3, 2], [.5, -4, 3], [-.25, 1, 4], [-.5, 2, -3]][Math.abs(Math.round(q.k * 4) + (q.kind === "find" ? 1 : 0)) % 4];
  function whichStep(add, q){
    const A = whichA(q), h = A.map(v => eqQH(QD(v, 0))), big = v => Math.abs(v) === 1 ? `Its heights are the same size as on ${BASE()}. One of these has smaller heights.` : `Its heights are ${mxT(Math.abs(v))} times as big as on ${BASE()}, so it is narrow.${v < 0 ? " The minus sign only turns it over." : ""}`;
    add("which", "Which is the widest?", `Leave the minus sign out of it: it only turns the curve over.`, { ask:{ q:"Which of these is the widest?", ok:"a", opts:[["a", h[0]], ["b", h[1]], ["c", h[2]]], why:{ a:`Yes: ${mxT(Math.abs(A[0]))} is the closest to 0, so its heights are the smallest.`, b:big(A[1]), c:big(A[2]) } }, w:[SENT(`${k_} close to 0: wide. ${k_} far from 0: narrow. ${k_} less than 0: upside down.`, { gate:"which" })] });
  }
  /* heights on y = x² and on y = kx², and how many times as high */
  function ratioT(p, on){ const xs = Math.abs(p.k) < 1 ? [1, 2, 4] : [1, 2, 3]; return cmpT([["<i class='lv'>x</i>"], ["<i class='lv'>x</i><sup>2</sup>"], ...(on ? [[`${kH(p)}<i class='lv'>x</i><sup>2</sup>`, "cTimes"]] : [])], xs.map(x => [vs(x), vs(x * x), ...(on ? [mxT(valQ(p, x))] : [])])); }
  /* the point to read k from */
  const readX = k => ({ 2:2, 3:1, .5:2, .25:4, "-1":3, "-2":2, "-0.5":4 })[k] || (Math.abs(k) >= 1 ? 1 : 2);
  function stepsFind(add, q, R){
    const p = R.p, k = q.k, up = k > 0, xa = readX(k), y = valQ(p, xa), sq = xa * xa, w = [...new Set([mxT(k), xa === 1 ? mxT(1 / k) : mxT(y / xa), mxT(y), mxT(-k), mxT(k * 2)])].slice(0, 3), xb = xa === 1 || xa === 4 || xa === 3 ? 2 : k === .5 ? 4 : 1, yb = valQ(p, xb);
    add("sign", "Up or down?", `Its vertex is at (0, 0), so the equation is ${EQ(`${y_} = ${k_}${X2}`)}. Find ${k_}.`, { ask:{ q:`What can you say about ${k_} straight away?`, keep:true, ok:up ? "p" : "n", opts:[["p", "It is more than 0"], ["n", "It is less than 0"]], why:{ p:up ? "Yes: the curve opens upwards." : `If ${k_} is more than 0, all the heights are above the axis. These are below it.`, n:up ? `If ${k_} is less than 0, all the heights are below the axis. These are above it.` : "Yes: the curve opens downwards." } } });
    add("one", "Use a point", `The curve goes through (${xa}, ${mxT(y)}).`, { dur:800, ask:{ q:`Use (${xa}, ${mxT(y)}). What is ${k_}?`, ok:"a", opts:w.map((v, i) => ["abc"[i], v]), why:{ a:`Yes: ${y_} is ${k_} times ${X2}, and ${xa}<sup>2</sup> = ${sq}. ${mxT(y)} ÷ ${sq} = ${mxT(k)}.`, b:`Then ${y_} would be ${w[1]} × ${sq} when ${x_} = ${xa}. It is ${mxT(y)}.`, c:`Then ${y_} would be ${w[2]} × ${sq} when ${x_} = ${xa}. It is ${mxT(y)}.` } }, w:[{ h:`${LV("k")} = ${mxT(y)} ÷ ${xa}<sup>2</sup>`, gate:"one" }, { h:`&nbsp;&nbsp;&nbsp;= ${PU(mxT(k))}`, gate:"one" }] });
    add("chk", "Check with another point", `At ${x_} = ${xb} the equation says ${subQ(p, xb)} = ${mxT(yb)}. The curve goes through (${xb}, ${mxT(yb)}) as well.`, { dur:1000, say:eqK(p), w:[{ h:eqK(p), ans:true }] });
    whichStep(add, q);
    add("live", "Make this graph", `Drag the purple point until your curve is on top of the pink one.`, { dur:900, side:kCard, sideKey:"live" });
  }

  /* ---------------- tab 4: lift it ---------------- */
  function rootsAsk(p){
    const f = feat(p), r = f.xi[1], z = r * r, b = Math.abs(z - r) > 1e-9 ? z : r + 1, m = v => mxT(v);
    return { q:"Where does it cross the x-axis?", ok:"a", opts:[["a", `At ${m(-r)} and ${m(r)}`], ["b", `At ${m(-b)} and ${m(b)}`], ["c", `Only at ${m(r)}`]], why:{ a:`Yes: ${X2} = ${m(z)}, and both ${m(r)} and ${m(-r)} have a square of ${m(z)}.`, b:b === z ? `${X2} = ${m(z)}. Now ask: which numbers have a square of ${m(z)}?` : `Put ${x_} = ${m(b)} into the equation: ${y_} is ${mxT(valQ(p, b))}, not 0.`, c:`${m(r)} is one of them. (${m(-r)})<sup>2</sup> is ${m(z)} as well.` } };
  }
  /* 0 = kx² + c, one line at a time */
  const rootsW = p => { const r = feat(p).xi[1], a = Math.abs(p.k); return [{ h:`0 = ${exQH(p)}`, gate:"zero" }, ...(p.k === 1 ? [] : [{ h:EQ(`${kH(p)}${X2} = ${mxT(-p.c)}`), gate:"zero" }]), { h:EQ(`${X2} = ${mxT(r * r)}`), gate:"zero" }, { h:EQ(`${x_} = ${GR(mxT(-r))} or ${GR(mxT(r))}`), gate:"zero" }]; };
  const crossAsk = p => { const f = feat(p), up = p.k > 0; return { q:"How many times does it cross the x-axis?", keep:true, ok:String(f.n), opts:[["0", "Never"], ["1", "Once"], ["2", "Twice"]], why:{ 0:f.n === 0 ? `Yes: the vertex is ${up ? "above" : "below"} the axis and the curve goes ${up ? "up" : "down"} from there. It never gets back to 0.` : `The vertex is ${up ? "below" : "above"} the axis, and the curve goes ${up ? "up" : "down"} on both sides. It has to cross.`, 1:`It would only touch once if the vertex was on the axis. The vertex is at (0, ${mxT(p.c)}).`, 2:f.n === 2 ? `Yes: the vertex is ${up ? "below" : "above"} the axis, and the curve goes ${up ? "up" : "down"} on both sides.` : `The vertex is ${up ? "above" : "below"} the axis, and the curve goes ${up ? "up" : "down"} from there.` } }; };
  function stepsLift(add, q, R, set){
    const p = R.p, { k, c } = q, b = QD(k, 0), E = eqQH(p), a = Math.abs(c), up = c > 0, dir = up ? "up" : "down", P = { a:`moved ${dir}`, b:"moved sideways", c:k < 0 ? "wider" : "narrower" }, f = R.f, s = k < 0 ? -1 : 1;
    add("base", "Start without the number", `This is ${eqQH(b)}. Its vertex is at (0, 0).`, { dur:1500 });
    if(set.pred) add("pred", `What does ${plusT(c)} do?`, `The dashed curve is ${eqQH(b)}. Now draw ${E}.`, { ask:{ q:`Which one is ${E}?`, hold:true, keep:true, ok:"a", opts:[["a", `moved ${dir}`, miniPar([[s, up ? 3.4 : -3.4]], s)], ["b", "moved sideways", miniPar([[s, 0, up ? -2 : 2]], s)], ["c", k < 0 ? "wider" : "narrower", miniPar([[k < 0 ? -.3 : 2.6, 0]], s)]] } });
    add("lift", `Every point moves ${dir} ${mxT(a)}`, "", { dur:2600, tipNow:() => `The same ${mxT(a)} is ${up ? "added to" : "taken from"} every height, so the whole curve moves ${dir} and keeps its shape.${verdict("pred", P, "a")}`, say:`${E}<br>every height ${BL(plusT(c))}`, w:[{ h:cmpT([["<i class='lv'>x</i>"], [`${kH(b)}<i class='lv'>x</i><sup>2</sup>`], [exQH(p), "cStart"]], [0, 1, 2].map(x => [vs(x), mxT(valQ(b, x)), mxT(valQ(p, x))])), tab:true, until:"feat" }] });
    if(set.what) add("gap", "Are they getting closer?", `The curves look closer together at the sides. Measure straight up.`, { dur:900, ask:{ q:`At ${x_} = 2, how far apart are the curves, measured straight up?`, ok:"a", keep:true, opts:[["b", `Less than ${mxT(a)}`], ["a", mxT(a)], ["c", `More than ${mxT(a)}`]], why:{ a:`Yes: ${mxT(valQ(b, 2))} and ${mxT(valQ(p, 2))}. It is ${mxT(a)} everywhere.`, b:`It looks like that because the curves are steep there. The heights are ${mxT(valQ(b, 2))} and ${mxT(valQ(p, 2))}.`, c:`The heights are ${mxT(valQ(b, 2))} and ${mxT(valQ(p, 2))}. Find the difference.` } } });
    add("vert", "The new vertex", `It was at (0, 0).`, { dur:800, ask:{ q:"Where is the vertex now?", ok:"a", opts:[["a", `(0, ${mxT(c)})`], ["b", `(${mxT(c)}, 0)`], ["c", `(0, ${mxT(-c)})`]], why:{ a:`Yes: it moved ${dir} ${mxT(a)}. ${c_} is the y-intercept too: ${y_} = ${mxT(c)} when ${x_} = 0.`, b:`That is on the x-axis. The curve moved ${dir}, not across.`, c:`That is ${mxT(a)} ${up ? "down" : "up"}. ${plusT(c)} moves it ${dir}.` } } });
    add("xint", "The x-axis", `Look at where the vertex is, and which way the curve opens.`, { dur:800, ask:crossAsk(p) });
    if(f.n === 2) add("zero", "The x-intercepts", `On the x-axis the height is 0, so put ${y_} = 0.`, { dur:900, ask:rootsAsk(p), w:rootsW(p) });
    else add("none", "Why it never gets there", `For a height of 0, ${X2} would have to be ${mxT(-c / k)}. But no number has a square less than 0.`, { dur:900, say:`${EQ(`${X2} = ${mxT(-c / k)}`)}<br>has no solution` });
    add("feat", "All its features", `${k < 0 ? "It opens downwards" : "It opens upwards"}: <b>${conW(p)}</b>. The axis of symmetry is still the y-axis.`, { dur:1200, say:eqK(p), w:[{ h:() => featT(p), tab:true }] });
    add("live", "Explore", `Drag the blue vertex to change ${c_}, and the purple point to change ${k_}. Try the challenges.`, { dur:900, side:liftCard, sideKey:"live" });
  }
  const sizeW = a => a === .5 ? "half the size" : a === .25 ? "a quarter of the size" : a < 1 ? `${mxT(a)} of the size` : `${mxT(a)} times as big`;
  /* the point to check with: not where it crosses the x-axis, that comes later */
  const chkX = p => feat(p).xi[1] === 2 ? 3 : 2;
  function stepsRead(add, q, R, set){
    const p = R.p, { k, c } = q, a = Math.abs(k), up = k > 0, f = R.f, xc = chkX(p), U = l => [...new Set(l)].slice(0, 3), C = U([mxT(c), mxT(-c), f.n === 2 && isInt(f.xi[1]) ? mxT(f.xi[1]) : mxT(valQ(p, 1)), mxT(k), mxT(c + 1)]), K = U([mxT(a), mxT(Math.abs(valQ(p, 1))), mxT(2 * a), mxT(a + 2)]);
    add("cis", `Read ${c_}`, `The equation is ${EQ(`${y_} = ${k_}${X2} + ${c_}`)}. When ${x_} = 0 the ${X2} part is 0, so ${c_} is all that is left.`, { dur:900, ask:{ q:`What is ${c_}?`, ok:"a", opts:C.map((v, i) => ["abc"[i], v]), why:{ a:`Yes: the vertex is at (0, ${mxT(c)}).`, b:C[1] === mxT(-c) ? `Check the sign: the vertex is ${c > 0 ? "above" : "below"} the x-axis.` : `Read the height where the curve crosses the y-axis.`, c:`Read the height where the curve crosses the y-axis.` } }, w:[{ h:EQ(`${c_} = ${BL(mxT(c))}`), gate:"cis" }] });
    add("kis", `Find ${k_}`, `Start at the vertex. Go 1 across.`, { dur:900, ask:{ q:`How far ${up ? "up" : "down"} from the vertex is the curve now?`, ok:"a", opts:K.map((v, i) => ["abc"[i], v]), why:{ a:`Yes: 1 across, ${up ? "up" : "down"} ${mxT(a)}. That is ${k_} × 1<sup>2</sup>, so ${k_} = ${mxT(k)}.`, b:K[1] === mxT(Math.abs(valQ(p, 1))) ? `That is how far the point is from the x-axis. Measure from the vertex.` : `Count from the vertex: 1 across, then ${up ? "up" : "down"}.`, c:`Count from the vertex: 1 across, then ${up ? "up" : "down"} to the curve.` } }, w:[{ h:EQ(`${k_} = ${PU(mxT(k))}`), gate:"kis" }] });
    add("chk", "Write it and check it", `At ${x_} = ${xc}: ${subQ(p, xc)} = ${mxT(valQ(p, xc))}. The curve goes through (${xc}, ${mxT(valQ(p, xc))}).`, { dur:1000, say:eqK(p), w:[{ h:eqK(p), ans:true }] });
    add("xint", "The x-axis", `Look at where the vertex is, and which way the curve opens.`, { dur:800, ask:crossAsk(p) });
    if(f.n === 2) add("zero", "The x-intercepts", `On the x-axis the height is 0, so put ${y_} = 0.`, { dur:900, ask:rootsAsk(p), w:rootsW(p) });
    add("feat", "All its features", `${k < 0 ? "It opens downwards" : "It opens upwards"}: <b>${conW(p)}</b>.`, { dur:1200, say:eqK(p), w:[{ h:() => featT(p), tab:true }] });
    add("live", "Explore", `Drag the blue vertex to change ${c_}, and the purple point to change ${k_}. Try the challenges.`, { dur:900, side:liftCard, sideKey:"live" });
  }

  /* ---------------- tab 5: brakes ---------------- */
  function stepsBrakes(add, q, R, set){
    const p = R.p, B = BRK, P = { a:"about 20 m", b:"about 30 m", c:"about 40 m" }, rows = n => cmpT([["Speed"], ["Braking", "cStep"]], B.v.slice(0, n).map((v, i) => [`${v} km/h`, `${B.dry[i]} m`]));
    add("first", "At 40 km/h", `The brakes go on at the line. The car stops 10 m later. That is the braking distance.`, { dur:2400, lin:.05, w:[{ h:() => rows(doneS("show") ? 4 : 1), tab:true, until:"stops" }] });
    if(set.pred) add("pred", "Twice as fast", `The same car, the same dry road, at 80 km/h.`, { ask:{ q:"About how long is the braking distance at 80 km/h?", hold:true, keep:true, ok:"c", opts:[["a", "20 m"], ["b", "30 m"], ["c", "40 m"]] } });
    add("show", "Four speeds", "", { dur:4600, lin:.03, tipNow:() => `At 80 km/h it is 41 m. Twice the speed is about 4 times the distance, not twice.${verdict("pred", P, "c")}`, say:`Twice as fast:<br>${PU("4 times")} as far` });
    add("fit", "Fit a curve", `The steps grow: + 13, + 18, + 23. So try ${EQ(`${y_} = ${k_}${X2}`)}, with ${x_} the speed and ${y_} the distance.`, { dur:1600, ask:{ q:`At 100 km/h, ${y_} is 64. What is ${k_}?`, ok:"a", opts:[["a", "0.0064"], ["b", "0.64"], ["c", "0.0128"]], why:{ a:`Yes: 64 ÷ 100<sup>2</sup> = 64 ÷ ${vs(10000)}.`, b:`That is 64 ÷ 100. ${X2} is 100<sup>2</sup> = ${vs(10000)}.`, c:`That uses half of 100<sup>2</sup>. 100<sup>2</sup> = ${vs(10000)}.` } }, w:[{ h:eqQH(p, { col:true }), ans:true, gate:"fit" }, SENT(`Only half of a parabola: there is no speed less than 0.`, { gate:"fit" })] });
    add("fifty", "Use it", `Half the speed is ¼ of the distance.`, { dur:800, ask:{ q:"What is the braking distance at 50 km/h?", ok:"a", opts:[["a", "16 m"], ["b", "32 m"], ["c", "14 m"]], why:{ a:`Yes: 0.0064 × 50<sup>2</sup> = 16. It is ¼ of the 64 m at 100 km/h.`, b:`That is half of 64 m. Half the speed is ½ × ½ = ¼ of the distance.`, c:`Put ${x_} = 50 into the equation: 0.0064 × 2500.` } } });
    add("wet", "A wet road", `The tyres don’t grip as well, so it takes longer to stop.`, { dur:1400, ask:{ q:`What does a wet road do to ${k_}?`, keep:true, ok:"a", opts:[["a", "It gets bigger"], ["b", "It stays the same"], ["c", "It gets smaller"]], why:{ a:`Yes: every distance is longer, so the curve is steeper. On a wet road ${k_} is about 0.0085, and at 100 km/h the braking distance is 85 m.`, b:`The distances are longer, so something in the equation has to change.`, c:`A smaller ${k_} would make every distance shorter.` } }, w:[SENT(`Dry: ${k_} is about 0.0064.<br>Wet: ${k_} is about 0.0085.`, { gate:"wet" })] });
    add("stops", "Before the brakes", `You travel while you react, too. A branch is on the road, 40 m ahead. At 50 km/h you stop after 21 + 16 = 37 m.`, { dur:1600, ask:{ q:"At 60 km/h, do you stop before the branch?", keep:true, ok:"n", opts:[["y", "Yes, just"], ["n", "No"]], why:{ n:`Right: 33 m to react and 23 m to brake is 56 m. Going 10 km/h faster takes 19 m more.`, y:`At 60 km/h it takes 33 m to react and 23 m to brake: 56 m in all.` } }, w:[{ h:cmpT([["Speed"], ["React", "cStart"], ["Brake", "cStep"], ["Stop"]], [[50, 21, 16, 37], [60, 33, 23, 56], [80, 56, 41, 97], [100, 69, 64, 133]].map(r => [vs(r[0]), ...r.slice(1).map(v => vs(v))])), tab:true, gate:"stops" }] });
    add("live", "Explore", `Drag the speed. Change the road. What do 10 more km/h cost at 40 km/h? At 100 km/h?`, { dur:900, side:brakeCard, sideKey:"live" });
  }

  /* ---------------- tab 5: a falling ball ---------------- */
  function stepsDrop(add, q, R, set){
    const p = R.p, h = q.h, T = R.T, P = { a:"5 m", b:"10 m", c:"15 m" }, f = i => 5 * (2 * i + 1), n = Math.min(T, 4), V = t => valQ(p, t), st = Array.from({ length:T }, (_, i) => f(i));
    add("one", "The first second", `It falls about 5 m in the first second.`, { dur:1500, lin:.05, w:[{ h:() => recQ(Array.from({ length:(doneS("fall") ? T : 1) + 1 }, (_, i) => [i, V(i)]), { hx:"Seconds", hy:"Height (m)", ch:doneS("fall") && T > 1 }), tab:true }] });
    if(set.pred) add("pred", "The next second", `It is moving when this second starts.`, { ask:{ q:"How far does it fall in the next second?", hold:true, keep:true, ok:"c", opts:[["a", "5 m"], ["b", "10 m"], ["c", "15 m"]] } });
    add("fall", "All the way down", "", { dur:1100 * T + 900, lin:.03, tipNow:() => `The drops are ${listAnd(st.map(v => vs(v)))} m: 10 m more each second.${verdict("pred", P, "c")}`, say:`Each second it falls<br>10 m more` });
    add("graph", "The graph", `The dots are as high as the ball. Join them.`, { dur:1800, ask:{ q:"The ball falls straight down. So why does the graph curve?", ok:"a", opts:[["a", "Across is time, and the ball is speeding up"], ["b", "The ball curves as it falls"], ["c", "The ball is slowing down"]], why:{ a:`Yes: the graph is not a picture of the path. It drops further every second, so it gets steeper.`, b:`Look at the ball: it goes straight down. Across on the graph is <b>time</b>.`, c:`Each drop is bigger than the last, so it is speeding up.` } } });
    add("rule", "The equation", `Let ${x_} be the seconds and ${y_} the height.`, { ask:{ q:"Which equation fits?", ok:"a", opts:[["a", eqQH(p, { cf:true })], ["b", eqGH(ADD(h, -5))], ["c", EQ(`${y_} = 5${X2}`)]], why:{ a:`Yes: start ${h} m up, then take away 5 × ${X2}.`, b:`This takes away 5 m every second. That is a straight line.`, c:`This is how far it has <b>fallen</b>. The height starts at ${h} m and gets less.` } }, w:[{ h:eqQH(p, { col:true, cf:true }), ans:true, gate:"rule" }] });
    add("ground", "When does it land?", `On the ground the height is 0, so put ${y_} = 0.`, { dur:1300, ask:{ q:"When does it hit the ground?", ok:"a", opts:[["a", `After ${vs(T)} seconds`], ["b", `After ${vs(T * T)} seconds`], ["c", `At ${vs(T)} and at ${MINUS}${vs(T)} seconds`]], why:{ a:`Yes: 5${X2} = ${h}, so ${X2} = ${vs(T * T)}. ${MINUS}${vs(T)} works in the equation too, but nothing had been let go ${vs(T)} seconds before the start.`, b:`That is ${X2}. Which number has a square of ${vs(T * T)}?`, c:`Both work in the equation. But ${MINUS}${vs(T)} seconds is before the ball was let go.` } }, w:[{ h:EQ(`0 = ${h} ${MINUS} 5${X2}`), gate:"ground" }, { h:EQ(`${X2} = ${vs(T * T)}`), gate:"ground" }, { h:EQ(`${x_} = ${GR(vs(T))}`), gate:"ground" }] });
    if(set.what) add("dbl", "Twice as long", `It takes ${vs(T)} seconds from ${h} m.`, { ask:{ q:`From how high would it take ${vs(2 * T)} seconds?`, ok:"a", opts:[["a", `${vs(4 * h)} m`], ["b", `${vs(2 * h)} m`], ["c", `${vs(h + 5 * T)} m`]], why:{ a:`Yes: twice the time is 2 × 2 = 4 times the distance. (In real life the air slows it down.)`, b:`Twice as high only takes about 1.4 times as long. Try 5 × ${vs(2 * T)}<sup>2</sup>.`, c:`Put ${x_} = ${vs(2 * T)} into 5${X2}.` } } });
    add("live", "Explore", `Drag the time. Change the height it starts from. How much higher for one more second?`, { dur:900, side:dropCard, sideKey:"live" });
  }

  /* ---------------- tab 5: over the fence ---------------- */
  const kAsk = (p, X, Y, dec) => { const c = p.c, d = r6(Y - c), k = r6(d / (X * X)), W = [vs(k, 5), vs(d / X, 4), vs(-k, 5)]; return { q:`Put in (${X}, ${vs(Y)}). What is ${k_}?`, ok:"a", opts:[["a", W[0]], ["b", W[1]], ["c", W[2]]], why:{ a:`Yes: ${k_} × ${X}<sup>2</sup> has to be ${vs(d)}, and ${vs(d)} ÷ ${vs(X * X)} = ${vs(k, 5)}.`, b:`That is ${vs(d)} ÷ ${X}. Divide by ${X}<sup>2</sup>, which is ${vs(X * X)}.`, c:`Check the sign: the curve goes ${k < 0 ? "down" : "up"} from the vertex.` } }; };
  const kWork = (p, X, Y) => [{ h:EQ(`${vs(Y)} = ${k_} × ${X}<sup>2</sup> + ${vs(p.c)}`), gate:"one" }, { h:EQ(`${vs(X * X)}${k_} = ${vs(r6(Y - p.c))}`), gate:"one" }, { h:EQ(`${k_} = ${PU(vs(p.k, 5))}`), gate:"one" }, { h:eqQH(p, { col:true }), ans:true, gate:"one" }];
  function stepsThrow(add, q, R, set){
    const p = R.p, a = R.a, { R:r, wx, wh } = R, hy = valQ(p, wx), over = hy > wh;
    add("path", "The path", `With nothing in the way, it lands ${vs(2 * r)} m away. The path is a parabola (if we leave out the wind and the air).`, { dur:3600, lin:.04 });
    add("axes", "Choose where to put the axes", `Any place would work. One of them makes the equation simple.`, { dur:900, ask:{ q:"Where should the y-axis go?", ok:"a", opts:[["a", "Through the highest point"], ["b", "Where the ball starts"], ["c", "Where the ball lands"]], why:{ a:`Yes: then the vertex is at (0, ${vs(p.c)}) and the equation is ${EQ(`${y_} = ${k_}${X2} + ${vs(p.c)}`)}.`, b:`You could. But then the two sides don’t match, and the equation is harder.`, c:`You could. But then the two sides don’t match, and the equation is harder.` } }, w:[{ h:EQ(`${y_} = ${k_}${X2} + ${BL(vs(p.c))}`), gate:"axes", until:"one" }] });
    add("one", `Find ${k_}`, `It lands at (${r}, 0), so that point is on the curve.`, { dur:900, ask:kAsk(p, r, 0), w:kWork(p, r, 0) });
    add("clear", `The ${a.thing}`, `The ${a.thing} is ${vs(wh)} m high, and ${vs(wx)} m from the middle.`, { dur:1000, ask:{ q:`Does the ball go over the ${a.thing}?`, keep:true, ok:over ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:over ? `Yes: at ${x_} = ${wx} it is ${vs(hy)} m up, which is ${vs(hy - wh)} m over the top.` : `Put ${x_} = ${wx} into the equation: ${vs(hy)} m. The ${a.thing} is ${vs(wh)} m high.`, n:over ? `Put ${x_} = ${wx} into the equation: ${vs(hy)} m. The ${a.thing} is only ${vs(wh)} m high.` : `Right: at ${x_} = ${wx} it is only ${vs(hy)} m up, ${vs(wh - hy)} m too low.` } }, w:[{ h:`${subQ(p, wx)} = ${GR(vs(hy))}`, gate:"clear" }] });
    add("live", "Explore", `Drag the ${a.thing}. Where does the ball only just go over it?`, { dur:900, side:throwCard, sideKey:"live" });
  }

  /* ---------------- tab 5: a bridge ---------------- */
  const hangX = q => q.L / 2;
  function stepsBridge(add, q, R, set){
    const p = R.p, { L, T, c } = q, x0 = hangX(q), y0 = valQ(p, x0), mid = r6((T + c) / 2);
    add("path", "The cable", `The deck hangs from the cable. When the weight of a level deck is spread evenly, the cable makes a parabola.`, { dur:3000, lin:.05 });
    add("axes", "Choose where to put the axes", `Any place would work. One of them makes the equation simple.`, { dur:900, ask:{ q:"Where should the y-axis go?", ok:"a", opts:[["a", "Through the lowest point of the cable"], ["b", "Up the left tower"], ["c", "Up the right tower"]], why:{ a:`Yes: then the vertex is at (0, ${vs(c)}) and the equation is ${EQ(`${y_} = ${k_}${X2} + ${vs(c)}`)}.`, b:`You could. But then the two sides don’t match, and the equation is harder.`, c:`You could. But then the two sides don’t match, and the equation is harder.` } }, w:[{ h:EQ(`${y_} = ${k_}${X2} + ${BL(vs(c))}`), gate:"axes", until:"one" }] });
    add("one", `Find ${k_}`, `At the tower the cable is ${vs(T)} m above the deck, so (${L}, ${vs(T)}) is on the curve.`, { dur:900, ask:kAsk(p, L, T), w:kWork(p, L, T) });
    add("hang", "How long is this one?", `The hanger halfway from the middle to the tower is at ${x_} = ${vs(x0)}.`, { dur:900, ask:{ q:`How long is the hanger at ${x_} = ${vs(x0)}?`, ok:"a", opts:[["a", `${vs(y0)} m`], ["b", `${vs(mid)} m`], ["c", `${vs(r6(y0 - c))} m`]], why:{ a:`Yes: ${vs(p.k, 5)} × ${vs(x0)}<sup>2</sup> + ${vs(c)} = ${vs(y0)}.`, b:`That is halfway between ${vs(c)} and ${vs(T)}. It would be right if the cable was straight.`, c:`That is how far it is above the lowest point. Add the ${vs(c)} m.` } }, w:[{ h:`${subQ(p, x0)} = ${GR(vs(y0))}`, gate:"hang" }] });
    if(set.what) add("two", "Which other one is the same?", `Look at the other side of the axis of symmetry.`, { ask:{ q:`Which other hanger is ${vs(y0)} m long?`, ok:"a", opts:[["a", `The one at ${MINUS}${vs(x0)}`], ["b", "None of them"], ["c", `The one at ${vs(L)}`]], why:{ a:`Yes: (${MINUS}${vs(x0)})<sup>2</sup> = ${vs(x0 * x0)}, the same as ${vs(x0)}<sup>2</sup>.`, b:`The bridge is the same on both sides of the middle.`, c:`That is at the tower, where the cable is ${vs(T)} m up.` } } });
    add("live", "Explore", `Drag along the bridge to measure a hanger. Make the towers taller. What happens to ${k_}?`, { dur:900, side:bridgeCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CT = COL.tealD, CK = COL.times, CC2 = COL.start, CS = COL.step, YEL = "#fef08a", YELD = "#713f12";
  const bxMix = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  const chg = (sp, key, x, y, t, o) => sp.push(txS(key, x, y, t, Object.assign({ fs:G.u * .95, c:YELD, bg:YEL, own:true, fix:true, z:4 }, o || {})));

  /* ---------------- small graphs to choose from ---------------- */
  /* C = [[k, up, across] …] in units of a little plane; s = which way y = ±x² (dashed) opens */
  function miniPar(C, s){
    const W = 134, H = 92, X = x => W / 2 + x * 15, Y = y => H / 2 - y * 7.4, P = (k, c, h) => { let d = "", on = false; for(let i = 0; i <= 80; i++){ const x = lerp(-4.3, 4.3, i / 80), y = k * (x - h) * (x - h) + c, z = Math.abs(y) < 5.9; if(z) d += `${on ? "L" : "M"}${f1(X(x))} ${f1(Y(y))}`; on = z; } return d; };
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M4 ${H / 2}H${W - 4}M${W / 2} 4V${H - 4}" stroke="#94a3b8" stroke-width="1.500"/><path d="${P(s || 1, 0, 0)}" fill="none" stroke="#94a3b8" stroke-width="2.200" stroke-dasharray="4 4"/>${C.map(c => `<path d="${P(c[0], c[1], c[2] || 0)}" fill="none" stroke="${CT}" stroke-width="3.400" stroke-linecap="round"/>`).join("")}</svg>`;
  }
  /* what the corner might draw, over the number line */
  function miniTrace(t){
    const W = 134, H = 92, d = t === "v" ? "M18 14L67 74L116 14" : t === "c" ? "M20 14Q67 134 114 14" : "M18 82L116 12";
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M4 74H${W - 4}M67 68V80" stroke="#94a3b8" stroke-width="1.800"/><path d="${d}" fill="none" stroke="${CS}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  /* the turning point through a magnifying glass: a corner, a flat piece, a curve */
  function miniTurn(t, up){
    const W = 134, H = 92, g = up ? 1 : -1, Y = y => H / 2 + g * (18 - y), d = t === "v" ? `M32 ${Y(38)}L67 ${Y(0)}L102 ${Y(38)}` : t === "f" ? `M30 ${Y(36)}Q36 ${Y(2)} 48 ${Y(0)}H86Q98 ${Y(2)} 104 ${Y(36)}` : `M30 ${Y(32)}Q67 ${Y(-32)} 104 ${Y(32)}`;
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><circle cx="67" cy="${H / 2}" r="42" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><path d="${d}" fill="none" stroke="${CT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  /* =====================================================================
     TAB 1: squares made of tiles, then columns, then a curve
     ===================================================================== */
  /* where k squares stand side by side, up to n tiles wide, with a path of c tiles leading to the first */
  function sqAt(b, k, c, n, top, bot){
    const u = G.u, gp = u * 2.4, W = k * n + (c ? c + .22 : 0), T = top * u, D = bot * u, s = Math.min((b.w - u * 1.2 - k * gp) / W, (b.h - T - D) / n, u * 5), x0 = b.x + (b.w - W * s - (k - 1) * gp) / 2 + (c ? (c + .22) * s : 0) - (b.w - W * s > u * 9 + k * gp ? 0 : u * .8), y = b.y + T + (b.h - T - D + n * s) / 2;
    return { s, y, xs:Array.from({ length:k }, (_, i) => x0 + i * (n * s + gp)), px:x0 - (c + .22) * s };
  }
  const pathS = (sp, A, c) => { if(!c) return; let h = ""; for(let i = 0; i < c; i++) h += `<rect x="${f1(A.px + i * A.s)}" y="${f1(A.y - A.s)}" width="${f1(A.s)}" height="${f1(A.s)}" fill="${TILE.start}" stroke="#fff" stroke-width="${Math.max(1, A.s * .055).toFixed(2)}"/>`; sp.push(rawS("path", h, { z:1 })); };
  /* how many altogether, in words, along the top */
  function headS(sp, b, w, o){
    const u = G.u, q = S.q, { k, c } = q, sq = r6(w * w), V = valQ(S.R.p, w), t = `${vs(w)} wide: ` + (k === 1 && !c ? `${vs(sq)} tile${sq === 1 ? "" : "s"}` : `${k > 1 ? `${k} × ${vs(sq)}` : vs(sq)}${c ? ` + ${c}` : ""} = ${vs(V)} tiles`), fs = Math.min(u * 1.24, b.w * .96 / txW(t, 1, "ui"));
    sp.push(txS("head", b.x + b.w / 2, b.y + u * 1.35, t, Object.assign({ cls:"ui", fs, c:COL.ink, fix:true, cnt:true, own:true, z:3, halo:false }, o || {})));
  }
  /* the outline of the border that comes next */
  const outL = (x, y, s, j) => `M${f1(x)} ${f1(y - (j - 1) * s)}v${f1(-s)}h${f1(j * s)}v${f1(j * s)}h${f1(-s)}v${f1(-(j - 1) * s)}z`;
  function scSq(sp, k){
    const q = S.q, u = G.u, id = idAt(k), e = G.e, b = boxAt(k), K = q.k, m = q.m, B = m + 2, big = id === "far", n0 = big ? q.N : m; G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h };
    if(id === "dbl"){ scDbl(sp, k, b); return; }
    const A = sqAt(b, K, q.c, big ? q.N + 1 : B, 3.4, big ? 2.6 : 2.2), s = A.s; let n = k === 0 ? 1 : id === "grow" ? 1 + (m - 1) * e : n0, r = 0; pathS(sp, A, q.c);
    if(id === "next" || big){ r = rv(k, id); n = n0 + r; }
    if(id === "why") n = m + 1;
    const last = Math.ceil(n - 1e-6), whole = Math.floor(n + 1e-6), hi = id === "why" ? (e < .12 ? m + 1 : 0) : last > 1 || big ? last : 0;
    A.xs.forEach((x, i) => {
      let h = tilesS({ x, y:A.y, s, n, hi:big && r <= 0 ? 0 : hi });
      if((id === "next" || big) && r < .5) h += `<path d="${outL(x, A.y, s, n0 + 1)}" fill="#fff7ed" fill-opacity=".7" stroke="${CS}" stroke-width="2.400" stroke-dasharray="6 5" opacity="${(1 - r * 2).toFixed(2)}"/>`;
      if(id === "why"){
        const d = ease(seg(e, .12, .55)), z = ease(seg(e, .62, .86)), pt = `<path d="${lay(x, A.y, s, m + 1, d, d)}" fill="${TILE.hi}" stroke="#fff" stroke-width="${Math.max(1, s * .055).toFixed(2)}" opacity="${e < .12 ? 0 : .96}"/>`; h += pt;
        if(z > 0) [[m + 1, 0], [0, m + 1]].forEach(([cx, cy]) => { const w = s * (.4 + .6 * z), px = x + (cx + .5) * s, py = A.y - (cy + .5) * s; h += `<rect x="${f1(px - w / 2)}" y="${f1(py - w / 2)}" width="${f1(w)}" height="${f1(w)}" fill="${TILE.new}" stroke="#a16207" stroke-width="2" opacity="${z.toFixed(2)}"/>`; });
      }
      sp.push(rawS("sq" + i, h, { z:1 }));
      const lb = (key, X, Y, t, c, op, o) => sp.push(txS(key + i, X, Y, t, Object.assign({ fs:Math.min(u * 1.2, s * 1.3 + 4), c, fix:true, o:op, z:4 }, o || {})));
      if(id === "next" || big){
        if(r < .5) lb("qm", x + (n0 + .5) * s, A.y - (n0 + .5) * s + u * .55, "?", COL.unk, 1 - 2 * r, { fs:Math.min(u * 1.7, s * 1.5 + 6) });
        const op = seg(r, .7, 1), nW = vs(n0); if(op > 0){ lb("up", x + (n0 + 1) * s + u * .35, A.y - n0 * s / 2 + u * .4, nW, CS, op, { a:"start" }); lb("al", x + n0 * s / 2, A.y - (n0 + 1) * s - u * .3, nW, CS, op); if(s > u * .8) lb("co", x + (n0 + .5) * s, A.y - (n0 + .5) * s + Math.min(u * .4, s * .3), "1", "#7c2d12", op, { fs:Math.min(u * 1.1, s * .8), halo:false }); }
        if(big) lb("wd", x + n0 * s / 2, A.y + u * 1.25, vs(n0), COL.line, 1);
      } else if(id === "grow" && whole > 1){ const op = n - whole > .02 ? 1 - seg(n - whole, 0, .2) : seg(e, .001, .02); lb("st", x + whole * s + u * .35, A.y - whole * s / 2 + u * .4, `+ ${2 * whole - 1}`, CS, op, { a:"start", own:true }); }
      else if(id === "why"){ const z = seg(e, .8, 1); lb("n1", x + (m + 2) * s + u * .3, A.y - s / 2 + u * .35, "1", "#a16207", z, { a:"start", fs:u * 1.05 }); lb("n2", x + s / 2, A.y - (m + 2) * s - u * .3, "1", "#a16207", z, { fs:u * 1.05 }); }
    });
    const w = id === "why" ? (e > .85 ? m + 2 : m + 1) : (id === "next" || big) && r > .9 ? n0 + 1 : id === "next" || big ? n0 : whole; headS(sp, b, w);
  }
  /* twice as wide: four of the first square fit into the second */
  function scDbl(sp, k, b){
    const q = S.q, u = G.u, r = rv(k, "dbl"), K = q.k, gap = 1.6, W = 9 + gap, H = 6 * K + (K - 1) * .7, s = Math.min((b.w - u * 3) / W, (b.h - u * 4) / H, u * 3), x0 = b.x + (b.w - W * s) / 2, y0 = b.y + (b.h + H * s) / 2 - u * .3, sw = Math.max(1, s * .055).toFixed(2), sq = (x, y, n, f) => { let h = ""; for(let i = 0; i < n; i++) for(let j = 0; j < n; j++) h += `<rect x="${f1(x + i * s)}" y="${f1(y - (j + 1) * s)}" width="${f1(s)}" height="${f1(s)}" fill="${f}" stroke="#fff" stroke-width="${sw}"/>`; return h; };
    for(let i = 0; i < K; i++){
      const y = y0 - i * 6.7 * s, X = x0 + (3 + gap) * s; let h = sq(x0, y, 3, TILE.hi), g = sq(X, y, 6, TILE.b);
      const C = [[0, 0, TILE.hi], [3, 0, "#fdba74"], [0, 3, "#fdba74"], [3, 3, TILE.hi]]; C.forEach(([cx, cy, f], j) => { const o = seg(r, j * .2, j * .2 + .35); if(o > 0) g += `<g opacity="${o.toFixed(2)}">${sq(X + cx * s, y - cy * s, 3, f)}</g>`; });
      if(r > .9) g += `<path d="M${f1(X + 3 * s)} ${f1(y)}v${f1(-6 * s)}M${f1(X)} ${f1(y - 3 * s)}h${f1(6 * s)}" stroke="#7c2d12" stroke-width="2.400"/>`;
      sp.push(rawS("dA" + i, h, { z:1 }), rawS("dB" + i, g, { z:1 }));
    }
    const lab = (key, x, y, t, c, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:u * 1.05, c, fix:true, z:3 }, o || {})));
    lab("dw1", x0 + 1.5 * s, y0 + u * 1.3, "3 wide", COL.line); lab("dw2", x0 + (6 + gap) * s, y0 + u * 1.3, "6 wide", COL.line);
    if(r > .7) lab("dt", x0 + (6 + gap) * s, y0 - H * s - u * .6, K === 1 ? "4 of them: 4 × 9 = 36" : `${K} × 36 = ${36 * K}`, CS, { o:seg(r, .7, 1) });
  }
  /* the columns: x tiles wide across, how many tiles up */
  const colWin = (p, n) => ({ x0:-.62, x1:n + .62, y0:0, y1:1.13 * valQ(p, n) });
  function scCols(sp, k){
    const q = S.q, p = S.R.p, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, B = live || id === "live" ? 10 : q.m + 2, pp = live ? QD(L.k, L.c) : p, W = colWin(pp, B), tops = live ? [W.y1, colWin(QD(3, 9), 10).y1] : [W.y1];
    const l = leftM(tops, v => vs(v), live ? "live" : ""), F = plotAt(k, W, { l, top:2.3, bot:live ? 4.7 : 3 }), fly = id === "bars" && e < 1, ax = fly ? seg(e, .3, .55) : 1, one = pp.k === 1 && !pp.c;
    axB(sp, F, { xt:"Tiles wide", yt:one ? "Tiles" : "Tiles in all", ytx:F.x - l + u * .4, xs:[1, 2, 5], o:ax, xty:live ? u * 1.75 : 0 });
    if(fly){ flyS(sp, k, F, e); G.F = F; return; }
    const rk = id === "kind" ? rv(k, "kind") : 0, w = clamp(F.sx * .62, 3, 78), C = [TILE.b, TILE.hi], v = j => valQ(pp, j), D = j => v(j) - v(j - 1);
    barsS(sp, "bT", F, B, { v, w:.62, wm:78, C, start:pp.c > 0, o:rk > 0 ? 1 - .72 * rk : live ? .75 : 1 });
    if(rk > 0){   /* the orange parts come down and stand side by side: each is 2k more than the one before */
      let h = "", y = ""; for(let j = 1; j <= B; j++){ const base = lerp(v(j - 1), 0, ease(rk)), x = F.X(j) - w / 2, d = D(j), y1 = F.Y(base + d), y0 = F.Y(base), cp = j > 1 ? 2 * q.k : 0; h += rcB(x, y1, w, y0 - y1, TILE.hi); if(cp && rk > .8) y += rcB(x, y1, w, F.Y(base + d - cp) - y1, "#facc15", ` stroke="#a16207" stroke-width="1.400" opacity="${seg(rk, .8, 1).toFixed(2)}"`); }
      sp.push(rawS("stp", h + y, { z:2 }));
      for(let j = 1; j <= B; j++) sp.push(txS("sl" + j, F.X(j), F.Y(lerp(v(j), D(j), ease(rk))) - u * .4, `+ ${vs(D(j))}`, { fs:Math.min(u * 1.05, F.sx * .8 / txW(`+ ${vs(D(j))}`, 1)), c:"#9a3412", fix:true, z:4 }));
      if(rk > .9) for(let j = 2; j <= B; j++) chg(sp, "sc" + j, F.X(j - .5), F.Y(D(j)) - u * 2.2, `+ ${2 * q.k}`, { fs:Math.min(u * .9, F.sx * .62 / txW(`+ ${2 * q.k}`, 1)), o:seg(rk, .9, 1) });
      G.F = F; return;
    }
    if(!live) for(let j = pp.c ? 0 : 1; j <= B; j++) sp.push(txS("vl" + j, F.X(j) - (atS(k, "gaps") ? u * .1 : 0), F.Y(v(j)) - u * .42, vs(v(j)), { fs:Math.min(u * 1.05, F.sx * .9 / txW(vs(v(j)), 1)), c:COL.ink, fix:true, z:3, o:atS(k, "gaps") ? 0 : 1 }));
    if((id === "bars" || id === "kind") && F.sx > u * 1.6) for(let j = 2; j <= B; j++){ const y0 = F.Y(v(j - 1)), y1 = F.Y(v(j)), t = `+ ${vs(D(j))}`; if(y0 - y1 > u * 1.15) sp.push(txS("st" + j, F.X(j), (y0 + y1) / 2 + u * .36, t, { fs:Math.min(u * 1.02, w * .86 / txW(t, 1)), c:"#7c2d12", fix:true, halo:false, z:4 })); }
    /* between two columns */
    const g = atS(k, "gaps") ? rv(k, "gaps") : 0, cv = live ? 1 : g;
    if(cv > 0) curveS(sp, "cv", F, x => valQ(pp, x), 0, B * ease(cv), CT, { o:1, sw:lw() * 1.1 });
    if(id === "gaps"){
      const x = 2.5, y = v(2.5), px = F.X(x); if(g < 1) sp.push(lnS("gL", [px, F.B], [px, F.Y(v(3)) - u * 1.5], COL.unk, { sw:2.4, dash:"6 5", z:3, o:1 - .5 * g }), txS("gQ", px, F.Y(v(3)) - u * 1.8, "?", { fs:u * 1.6, c:COL.unk, fix:true, o:1 - g, z:4 }));
      if(g > .5) sp.push(dotS("gD", [px, F.Y(y)], COL.ans, u * .42, { o:seg(g, .5, .9), z:4 }), txS("gT", px - u * .6, F.Y(y) - u * .5, `(2½, ${mxT(y)})`, { a:"end", fs:u * 1.05, c:COL.ans, fix:true, o:seg(g, .6, 1), z:4 }));
      halfSq(sp, F, g);
    } else if(id === "rule") algSq(sp, F, B);
    if(live){
      const x = L.x, y = v(x), sz = Math.min((F.X(5.6) - F.x) - u * 1.6, F.h * .52), s = sz / Math.max(10, x), X0 = F.x + u * 1.1, Y0 = F.y + u * 1.9 + sz; if(sz > u * 3){ sp.push(rawS("lsq", `<rect x="${f1(X0 - u * .5)}" y="${f1(Y0 - sz - u * 1.6)}" width="${f1(sz + u * 1)}" height="${f1(sz + u * 2.1)}" rx="${f1(u * .7)}" fill="#fff" fill-opacity=".9" stroke="${COL.grid}" stroke-width="1.500"/>` + tilesS({ x:X0, y:Y0, s, n:x, hi:x > 1 ? x : 0 }), { z:2 }), txS("lst", X0 + sz / 2, Y0 - sz - u * .45, x ? `${vs(x)} by ${vs(x)}` : "no tiles", { cls:"ui", fs:u * .95, c:COL.line, fix:true, halo:false, z:3, own:true, cnt:true })); }
      sp.push(dotS("lm", [F.X(x), F.Y(y)], CT, u * .45, { z:4 }), txS("lmt", F.X(x), F.Y(y) - u * .8, vs(y), { fs:u * 1.15, c:CT, z:4, fix:true, cnt:true })); pillS(sp, "tm", F.X(x), F.B + u * 1.2, `${vs(x)} wide`, "#0f766e");
    }
    G.F = F;
  }
  /* the squares stand above their numbers, and their tiles go up into columns: the first border at the bottom, the last one on top */
  function flyS(sp, k, F, e){
    const q = S.q, p = S.R.p, { k:K, c, m } = q, B = m + 2, b = boxAt(k), A = sqAt(b, K, c, B, 3.4, 2.2), w = clamp(F.sx * .62, 3, 78), s2 = Math.min(F.sx * .92 / Math.max(B, c), (F.h - G.u) / (K * B + (K - 1) * .4 + (c ? 1.25 : 0))), t1 = ease(seg(e, 0, .3)); let h = "";
    for(let n = c ? 0 : 1; n <= B; n++){
      const op = n === B ? 1 : seg(e, .12, .3), t2 = ease(seg(e, .34 + .05 * n, .62 + .05 * n)), X = F.X(n), pb = c ? 1.25 * s2 : 0; if(op <= 0) continue; let a = "", l = "", st = ""; let idx = 0;
      const put = (x0, y0, s0) => { const y1 = F.Y(idx + 1), H1 = F.sy, x = lerp(x0, X - w / 2, t2), y = lerp(y0, y1, t2), W = lerp(s0, w, t2), H = lerp(s0, H1, t2); idx++; return `M${f1(x)} ${y.toFixed(2)}h${f1(W)}v${H.toFixed(2)}h${f1(-W)}z`; };
      for(let i = 0; i < c; i++){ const xs = X - c * s2 / 2 + i * s2, ys = F.B - s2, xb = A.px + i * A.s, yb = A.y - A.s, z = n === B ? t1 : 1; st += put(lerp(xb, xs, z), lerp(yb, ys, z), lerp(A.s, s2, z)); }
      for(let j = 1; j <= n; j++) for(let i = 0; i < K; i++) for(let z = 0; z < 2 * j - 1; z++){ const cx = z < j ? j - 1 : z - j, cy = z < j ? z : j - 1, xs = X - n * s2 / 2 + cx * s2, ys = F.B - pb - (i * (n + .4) + cy + 1) * s2, g = n === B ? t1 : 1, d = put(lerp(A.xs[i] + cx * A.s, xs, g), lerp(A.y - (cy + 1) * A.s, ys, g), lerp(A.s, s2, g)); if(j === n && n > 1) l += d; else a += d; }
      h += `<g opacity="${op.toFixed(2)}" stroke="#fff" stroke-width="${lerp(1.2, .5, t2).toFixed(2)}"><path d="${st}" fill="${TILE.start}"/><path d="${a}" fill="${TILE.b}"/><path d="${l}" fill="${TILE.hi}"/></g>`;
    }
    sp.push(rawS("fly", h, { z:1, fi:[0, .01] }));
  }
  /* 2½ by 2½, cut up: 4 whole tiles, 4 halves and a quarter */
  function insAt(F){ const u = G.u, x = F.x + u * 2.3, y = F.y + u * .6, w = F.X(2.02) - x, h = F.Y(valQ(S.R.p, 3)) - y - u * 1.4; return { x, y, z:Math.max(0, Math.min(w, h)) }; }
  function halfSq(sp, F, g){
    const u = G.u, A = insAt(F), z = A.z - u * 1.2; if(z < u * 2.2) return; const s = z / 2.5, x = A.x, y = A.y + z, T = (i, j, w, h, f) => `<rect x="${f1(x + i * s)}" y="${f1(y - (j + h) * s)}" width="${f1(w * s)}" height="${f1(h * s)}" fill="${f}" stroke="#fff" stroke-width="1.600"/>`; let h = "";
    for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++) h += T(i, j, 1, 1, TILE.b); for(let i = 0; i < 2; i++) h += T(2, i, .5, 1, TILE.hi) + T(i, 2, 1, .5, TILE.hi); h += T(2, 2, .5, .5, TILE.new);
    sp.push(rawS("hs", h + `<rect x="${f1(x)}" y="${f1(y - z)}" width="${f1(z)}" height="${f1(z)}" fill="none" stroke="${COL.tealD}" stroke-width="2"/>`, { z:2 }), txS("hsb", x + z / 2, y + u * 1.2, S.q.k > 1 ? `${S.q.k} of these` : "2½", { fs:u, c:COL.line, fix:true, z:3 })); if(S.q.k === 1) sp.push(txS("hsl", x - u * .3, y - z / 2 + u * .35, "2½", { a:"end", fs:u, c:COL.line, fix:true, z:3 }));
    if(g > .4 && s > u * 1.1){ const o = seg(g, .4, .8), t = (key, a, b, v, c) => sp.push(txS(key, x + a * s, y - b * s + u * .35, v, { fs:Math.min(u, s * .5), c, fix:true, halo:false, o, z:4 })); t("h4", 1, 1, "4", "#134e4a"); t("h1", 2.25, 1, "1", "#7c2d12"); t("h2", 1, 2.25, "1", "#7c2d12"); t("h3", 2.25, 2.25, "¼", "#713f12"); }
  }
  /* any width: x by x */
  function algSq(sp, F){
    const u = G.u, q = S.q, A = insAt(F), K = q.k, gp = .16, s0 = (A.z - u * .9) / (K === 1 ? 1 : K === 2 ? 1.55 : 1.7), s = Math.min(s0, u * 5), x = A.x, y0 = A.y + u * 1.1; if(s < u * 1.3) return; let h = "";
    for(let i = K - 1; i >= 0; i--){ const X = x + i * s * (K === 2 ? .5 : .35), Y = y0 + i * s * (K === 2 ? .5 : .35); h += `<rect x="${f1(X)}" y="${f1(Y)}" width="${f1(s)}" height="${f1(s)}" fill="${i ? TILE.b : TILE.a}" stroke="#fff" stroke-width="2.400"/>`; }
    if(q.c){ const w = Math.min(s / q.c, u * 1.1); for(let i = 0; i < q.c; i++) h += `<rect x="${f1(x + i * w)}" y="${f1(y0 + s + u * .35)}" width="${f1(w)}" height="${f1(w)}" fill="${TILE.start}" stroke="#fff" stroke-width="1.500"/>`; }
    sp.push(rawS("alg", h, { z:2 }), txS("ax1", x + s / 2, y0 - u * .35, "x", { cls:"mt it", fs:u * 1.2, c:COL.line, fix:true, z:3 }), txS("ax2", x - u * .3, y0 + s / 2 + u * .3, "x", { a:"end", cls:"mt it", fs:u * 1.2, c:COL.line, fix:true, z:3 }), txS("ax3", x + s * (K > 1 ? .3 : .5), y0 + s * (K > 1 ? .3 : .5) + u * .4, "~x~^{2}", { fs:Math.min(u * 1.3, s * .4), c:"#134e4a", fix:true, halo:false, z:4 }));
  }

  /* =====================================================================
     TABS 2, 3 AND 4: a parabola on the number plane, 1 unit the same both ways
     ===================================================================== */
  const flipW = w => ({ x0:w.x0, x1:w.x1, y0:-w.y1, y1:-w.y0, z:w.z, ax:w.ax, ay:w.ay == null ? null : 1 - w.ay });
  function winQ(k){
    const q = S.q, p = S.R.p, id = idAt(k), a = Math.abs(q.k), up = q.k > 0, t = q.tab;
    if(id === "live") return liveW(q);
    if(t === 2){ const X = S.R.X, H = Math.max(5.6, a * X * X) + 1.3, w = { x0:-X - 1.3, x1:X + 1.3, y0:id === "steps" ? -3.3 : -1.1, y1:H }; if(id === "zoom") w.z = 10; return up ? w : flipW(w); }
    if(id === "which") return { x0:-5, x1:5, y0:-5, y1:5 };
    if(t === 3 && q.kind === "find"){ const X = Math.max(readX(q.k), xbOf(q.k)), H = Math.max(6, a * X * X) + 1.2, w = { x0:-X - 1.6, x1:X + 1.6, y0:-1.2, y1:H }; return up ? w : flipW(w); }
    if(t === 3){ const x0 = a > 1 ? 2 : a === 1 ? 3 : 4, H = a * x0 * x0; if(id === "zoom") return { x0:-5.2, x1:5.2, y0:up ? -1 : -9.6, y1:up ? 10 : 9.6 }; return up ? { x0:-x0 - 1.4, x1:x0 + 1.4, y0:-1, y1:Math.max(9.6, H + 1) } : { x0:-x0 - 1, x1:x0 + 1, y0:-H - .9, y1:5.6 }; }
    /* tab 4: the axis, both vertices, and the points at 2 */
    const c = q.c, v2 = valQ(p, q.kind === "read" ? chkX(p) : 2), b2 = q.kind === "read" ? v2 : 4 * q.k, r = feat(p).xi[1] || 2, lo = Math.min(0, c, v2, up ? 0 : Math.max(b2, -9)), hi = Math.max(0, c, v2, up ? b2 : 0); return { x0:-Math.max(3, r) - 1.3, x1:Math.max(3, r) + 1.3, y0:lo - (up ? 1.2 : 2), y1:hi + (up ? 2 : q.kind === "read" ? 2.8 : 1.2) };
  }
  const cLim = q => q.c > 5 ? [-6, Math.max(9, Math.ceil(q.c))] : [Math.min(-9, Math.floor(q.c)), 6], liveW = q => q.tab === 2 ? { x0:-4.6, x1:4.6, y0:lerp(-5, -9.8, needLive().f), y1:lerp(9.8, 5, needLive().f) } : q.tab === 3 ? { x0:-5, x1:5, y0:-6, y1:7.5 } : { x0:-6, x1:6, y0:cLim(q)[0] - (q.c < -5 && q.k < 0 ? 4.2 : .7), y1:cLim(q)[1] + (q.c > 5 && q.k > 0 ? 4.2 : 1) };
  const xbOf = k => ({ 2:1, 3:2, .5:4, .25:2, "-1":2, "-2":1, "-0.5":2, 1:2 })[k] || 2;
  function planeNow(k){
    const e = G.e, B = boxAt(k), W = winQ(k), wz = (w, z) => ({ x0:w.x0 / z, x1:w.x1 / z, y0:w.y0 / z, y1:w.y1 / z, ax:w.ax, ay:w.ay }), zB = W.z || 1; if(e >= 1 || k === 0) return Object.assign(planeF(B, wz(W, zB)), { z:zB });
    if(IDX.sqs != null && idAt(k) === "stretch") return Object.assign(planeMix(sqStk(boxAt(k - 1), sqsR(S.q.k), S.q.k).P, planeF(B, W), ease(seg(e, .06, .34))), { z:1 });
    /* from the graph over the square to a plane with the same scale both ways */
    if(IDX.sqr != null && idAt(k) === "left") return Object.assign(planeMix(sqStk(boxAt(k - 1), sqR(idAt(k - 1), needLive())).P, planeF(B, W), ease(seg(e, 0, .27))), { z:1 });
    const A = boxAt(k - 1), V = winQ(k - 1), zA = V.z || 1, lin = ST[k].lin, t = ease(lin && zA === zB ? seg(e, 0, .22) : seg(e, 0, zA === zB ? .7 : .96)), z = Math.exp(lerp(Math.log(zA), Math.log(zB), t)), wt = zA === zB ? t : zB > 1 ? t : t, M = { x0:lerp(V.x0, W.x0, wt), x1:lerp(V.x1, W.x1, wt), y0:lerp(V.y0, W.y0, wt), y1:lerp(V.y1, W.y1, wt) }; return Object.assign(planeF(bxMix(A, B, t), wz(M, z)), { z });
  }
  const pln = (sp, F, o) => { const s = F.z > 1.5; planeS(sp, F, Object.assign({ min:s ? .1 : 1, grid:"#e6ebf2" }, o || {})); };
  /* a point and its name, on the outside of the curve when there is room */
  const pt = (sp, key, F, x, y, words, c, o) => { if(y > F.y1 || y < F.y0 || x < F.x0 || x > F.x1) return; ptS(sp, key, F, [x, y], Object.assign({ h:words, c, off:[x < 0 ? -1 : 1, 0], r:G.u * .36 }, o || {})); };
  const vl = (sp, key, F, x, y0, y1, c, o) => sp.push(lnS(key, [F.X(x), F.Y(clamp(y0, F.y0, F.y1))], [F.X(x), F.Y(clamp(y1, F.y0, F.y1))], c, Object.assign({ sw:2.4, z:2 }, o || {})));
  const hl = (sp, key, F, y, x0, x1, c, o) => sp.push(lnS(key, [F.X(x0), F.Y(y)], [F.X(x1), F.Y(y)], c, Object.assign({ sw:2.2, z:2 }, o || {})));
  const arV = (sp, key, F, x, y0, y1, c, o) => { if(Math.abs(F.Y(y0) - F.Y(y1)) < 5) return; sp.push(linS(key, [F.X(x), F.Y(clamp(y0, F.y0, F.y1))], [F.X(x), F.Y(clamp(y1, F.y0, F.y1))], c, Object.assign({ sw:2.6, z:3 }, o || {}))); };
  const boxRc = k => { const b = boxAt(k); G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; };

  /* ---------------- tab 2, y = x²: a square on a number line, true to scale, and above it a graph with the same x ---------------- */
  /* R how far x goes each way; the axes make room: 4, 6, 10 */
  const RZ = z => z <= 1 ? lerp(4, 6, z) : lerp(6, 10, z - 1), nA = v => { v = Math.round(v * 10) / 10; return vs(r6(v * v)); }, sqId = () => S.q.tab === 2 && ["sqr", "area"].includes(curId()) ? curId() : S.q.tab === 3 && curId() === "sqs" ? "sqs" : "", SQK = { sqr:"s", area:"a", sqs:"q" }, limQ = () => { const id = sqId(); return id === "sqr" ? 4 : id === "sqs" ? sqsR(S.q.k) : RZ(Math.round(needLive().z)); }, sqsR = k => k > 1 ? 2 : 4;
  const sqX = (id, L) => ({ neg:-2, corn:-4, vee:4, area:L.a, bord:3, half:.5 })[id] || (id === "area" ? L.a : L.s), sqR = (id, L) => id === "area" ? RZ(L.z) : id === "bord" ? 4 : id === "half" ? 1.12 : 0;
  function sqBig(b){ const u = G.u, s = Math.min((b.w - u) / 9.1, (b.h - u * 4.4) / 4.15), w = 9.1 * s, h = 4.15 * s; return plotF({ x:b.x + (b.w - w) / 2, y:b.y + u * 1.6 + Math.max(0, b.h - u * 4.4 - h) / 2, w, h }, { x0:-4.55, x1:4.55, y0:0, y1:4.15 }); }
  function sqStk(b, R, K){
    const u = G.u, m = Math.max(1, K || 1), X = Math.max(R * 1.13, K > 2 ? 3.6 : K > 1 ? 3.1 : 0), H = R * 1.02 * m, s = Math.min((b.w - u * 1.5) / (2 * X), (b.h - u * 5.6) * (m > 2 ? .5 : .44) / H), w = 2 * X * s, h = H * s, x = b.x + (b.w - w) / 2, Q = plotF({ x, y:b.y + b.h - u * 2.5 - h, w, h }, { x0:-X, x1:X, y0:0, y1:H }), y = b.y + u * .2, hP = Q.y - u * .7 - y, y1 = R * R * 1.12 * m, lo = u * 1.75, sy = (hP - lo) / y1;
    return { Q, P:plotF({ x, y, w, h:hP }, { x0:-X, x1:X, y0:-lo / sy, y1 }) };
  }
  const live0 = () => liveOn() && !!sqId();
  /* the room for the picture: it stays as it was while a hand is on it, even if the card beside it gets shorter */
  let LASTQ = null; const boxQ = k => { const id = qKey + "/" + k, my = k === S.step && liveOn(); if(my && S.drag && LASTQ && LASTQ.id === id) return LASTQ.b; const b = boxAt(k); if(my) LASTQ = { id, b }; return b; };
  /* the number line, on squared paper */
  function lineQ(sp, Q, R){
    const u = G.u, fs = clamp(u * .82, 10.5, 21), y = Q.Y(0), wd = txW(vs(-Math.round(Math.max(1, Q.x1))), fs) + fs * .7, st = [.5, 1, 2, 5].find(z => z >= (Q.x1 < 2 ? .5 : 1) && z * Q.sx >= wd) || 5, g = [.1, .5, 1, 2].find(z => z >= (Q.x1 < 2 ? .1 : 1) && z * Q.sx >= 9) || 2; let d = "", m = ""; const N = [];
    ticks(Q.x0, Q.x1, g).forEach(v => { d += `M${f1(Q.X(v))} ${f1(Q.y)}V${f1(y)}`; }); ticks(0, Q.y1, g).forEach(v => { d += `M${f1(Q.x)} ${f1(Q.Y(v))}H${f1(Q.R)}`; });
    ticks(Q.x0, Q.x1, st).forEach(v => { m += `M${f1(Q.X(v))} ${f1(y - (v ? u * .22 : u * .5))}V${f1(y + u * (v ? .28 : .5))}`; N.push({ x:Q.X(v), y:y + fs * 1.55, a:"middle", h:vs(v), halo:true }); });
    sp.push(rawS("qgr", `<path d="${d}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`, { z:0 }), rawS("qln", `<path d="M${f1(Q.x - u * .2)} ${f1(y)}H${f1(Q.R + u * .2)}${m}" stroke="${COL.line}" stroke-width="${f1(clamp(u * .13, 1.8, 3))}" stroke-linecap="round" fill="none"/>`, { z:2 }), { t:"nums", k:"qnm", list:N, fs, o:1, z:1 });
  }
  /* the square from 0 to x, with its unit squares. The side above x is orange: it is as high as the corner. al = what to write in it */
  function sqOn(sp, Q, x, o){
    o = o || {}; const u = G.u, a = Math.abs(x), s = a * Q.sx, y = Q.Y(0), X = Q.X(x), d = x < 0 ? -1 : 1, l = Math.min(Q.X(0), X), b = o.b, xr = Math.round(x * 10) / 10; let g = ""; if(s < .8) return;
    if(Q.sx > 7) for(let i = 1; i < a - 1e-9; i++){ const q = i * Q.sx; g += `M${f1(Q.X(0) + d * q)} ${f1(y)}v${f1(-s)}M${f1(l)} ${f1(y - q)}h${f1(s)}`; }
    sp.push(rawS("sq", `<rect x="${f1(l)}" y="${f1(y - s)}" width="${f1(s)}" height="${f1(s)}" fill="#ccfbf1" stroke="${CT}" stroke-width="2.400"/>${g ? `<path d="${g}" stroke="${CT}" stroke-opacity=".32" stroke-width="1.200" fill="none"/>` : ""}`, { z:1 }), lnS("sqe", [X, y], [X, y - s], CS, { sw:Math.max(3.4, u * .24), z:2 }));
    let h = o.al == null ? `area ${nA(xr)}` : o.al, fs = Math.min(u * 1.45, s * .5); if(txW(h, fs) > s - u * .5) h = h.replace("area ", ""); const w1 = txW(h, 1), ins = fs * w1 <= s - u * .2 && fs > u * .72; if(!ins && w1 * u * .8 < s - 3){ fs = u * .8; }
    const fit = ins || w1 * u * .8 < s - 3; sp.push(txS("sqa", fit ? l + s / 2 : l + s / 2, fit ? y - s / 2 + fs * .34 : y - s - u * .75, h, { fs:fit ? fs : u, c:h === "?" ? COL.unk : "#0f5f58", fix:true, halo:!fit, cnt:!o.st, z:3 }));
    if(o.side !== false && s > u * .9){ const f = u * 1.05, rm = (d > 0 ? b.x + b.w - X : X - b.x) - u * .7, t = (w => o.sh ? [w] : [`side ${w}`, w])(xr === .5 && !live0() ? "½" : vs(Math.abs(xr))).find(t => txW(t, f) < rm) || ""; if(t) sp.push(txS("sqs", X + d * u * .5, y - s / 2 + f * .35, t, { a:d > 0 ? "start" : "end", fs:f, c:CS, fix:true, cnt:!o.st, z:3 })); }
  }
  function scSqr(sp, k){
    const u = G.u, p = S.R.p, L = needLive(), id = idAt(k), live = k === S.step && liveOn(), e = live || k === 0 ? 1 : G.e, id0 = k ? idAt(k - 1) : id, b = e < 1 ? bxMix(boxAt(k - 1), boxAt(k), ease(seg(e, 0, .5))) : boxQ(k), R1 = sqR(id, L), R0 = sqR(id0, L); boxRc(k);
    let Q, P = null, oP = 1; if(R1 && R0) ({ Q, P } = sqStk(b, e < 1 ? Math.exp(lerp(Math.log(R0), Math.log(R1), ease(seg(e, 0, .6)))) : R1)); else if(R1){ const T = sqStk(b, R1); P = T.P; Q = e < 1 ? mixF(sqBig(b), T.Q, ease(seg(e, 0, .45))) : T.Q; oP = seg(e, .36, .6); } else Q = sqBig(b);
    G.F = P || Q; G.Q = Q; const x0 = id0 === "bord" && S.votes.bord != null ? 4 : sqX(id0, L), x1 = sqX(id, L), r = id === "bord" || id === "half" ? rv(k, id) : 0; let x = lerp(x0, x1, ease(seg(e, 0, .7)));
    if(id === "vee") x = e < .12 ? lerp(x0, -4, ease(e / .12)) : lerp(-4, 4, clamp((e - .12) / .84, 0, 1));
    if(live) markQ(L);
    const a = Math.abs(x), y0 = Q.Y(0), X = Q.X(x), xm = id === "bord" ? x + ease(r) : x, d = x < 0 ? -1 : 1, top = v => { const m = Math.min(Q.y1, Math.abs(v)); return [Q.X(Math.sign(v) * m), Q.Y(m)]; };
    lineQ(sp, Q);
    /* what the corner has drawn */
    if(id === "vee" && e >= .12) sp.push(plS("vt", x > 0 ? [top(-4), [Q.X(0), y0], top(x)] : [top(-4), top(x), top(x)], CS, { sw:lw() * 1.05, z:3, soft:true }));
    /* ... and later, faintly: not across the square, where the area is written */
    if(id === "area"){ const vo = { sw:lw() * 1.05, z:3, soft:true, dash:"9 6", o:.34 }; sp.push(plS("vl", [top(-Q.x1), x < 0 ? top(x) : [Q.X(0), y0]], CS, vo), plS("vr", [x > 0 ? top(x) : [Q.X(0), y0], top(Q.x1)], CS, vo)); }
    if(id === "half" || id0 === "half" && k) sp.push(rawS("one", `<rect x="${f1(Q.X(0))}" y="${f1(Q.Y(1))}" width="${f1(Q.sx)}" height="${f1(Q.sx)}" fill="none" stroke="${COL.muted}" stroke-width="2.200" stroke-dasharray="7 5"/>${r > 0 ? `<path d="M${f1(Q.X(.5))} ${f1(y0)}V${f1(Q.Y(1))}M${f1(Q.X(0))} ${f1(Q.Y(.5))}H${f1(Q.X(1))}" stroke="${COL.muted}" stroke-width="1.800" stroke-dasharray="4 4" opacity="${r.toFixed(2)}"/>` : ""}`, { z:1 }));
    if(id === "bord"){ const X0 = Q.X(0); sp.push(rawS("bdr", r < 1 ? `<rect x="${f1(X0)}" y="${f1(Q.Y(4))}" width="${f1(4 * Q.sx)}" height="${f1(4 * Q.sx)}" fill="none" stroke="${COL.unk}" stroke-width="2.200" stroke-dasharray="7 5" opacity="${(1 - r).toFixed(2)}"/>` : "", { z:1, o:seg(e, .6, 1) })); if(r > 0) sp.push(rawS("bdt", `<path d="${lay(X0, y0, Q.sx, 4)}" fill="${TILE.hi}" stroke="#fff" stroke-width="1.400"/>`, { z:1, o:r })); }
    sqOn(sp, Q, x, { b, al:id === "neg" ? (rv(k, "neg") > 0 ? "area 4" : "?") : id === "half" ? (r > 0 ? "¼" : "?") : id === "corn" || id === "vee" ? "" : null, st:!live && id !== "area", side:id === "bord" ? false : null, sh:id === "half" });
    if(k >= (IDX.corn || IDX.vee)) sp.push(dotS("cnr", [Q.X(xm), Q.Y(Math.abs(xm))], CS, u * .44, { z:4 }));
    /* where x is */
    if(live) pillS(sp, "xm", X, y0, `x = ${vs(Math.round(x * 10) / 10)}`, COL.line); else if(k) sp.push(over(txS("xc", Q.X(xm), y0 + u * 1.45, id === "half" && e > .69 ? "½" : vs(Math.round(xm * 10) / 10), { fs:u * 1.02, c:"#fff", bg:COL.line, own:true, fix:true, cnt:true, z:4 })));
    if(!P) return;
    /* the graph above it: the same x, and the area up the side */
    planeS(sp, P, { uneq:true, names:false, o:oP, min:P.x1 < 2 ? .5 : 1 }); if(id === "area") sp.push(txS("pyT", P.X(0) + u * .6, P.y + u * 1.1, "area", { a:"start", cls:"ui", fs:u, c:CT, fix:true, o:oP, z:3 }));
    const tt = id === "bord" ? ease(seg(e, .1, .8)) : 1, lo = id === "area" ? L.lo : lerp(L.lo, -P.x1, tt), hi = id === "area" ? L.hi : lerp(L.hi, P.x1, tt), sw = lw() * 1.1; if(hi > 0) parS(sp, "cv", P, p, CT, { a:Math.max(0, lo), b:hi, sw, o:oP }); if(lo < 0) parS(sp, "cl", P, p, CT, { a:lo, b:Math.min(0, hi), sw, o:oP });
    if(id === "area" && P.x1 < 8) for(let i = Math.ceil(lo - 1e-9); i <= hi + 1e-9; i++) if(Math.abs(i - x) > .2) sp.push(dotS("wd" + i, P.P([i, i * i]), CT, u * .27, { o:oP, z:3 }));
    if(id !== "area"){ const o = id === "bord" ? seg(e, .5, .9) : 1, X1 = P.x1 * .985, X2 = id === "bord" ? 4 : X1; sp.push(plS("vp", [P.P([-X1, X1]), P.P([0, 0]), P.P([X2, X2])], CS, { sw:lw() * .85, dash:"8 6", z:2, o, soft:true }));
      /* two graphs now: each has its name */
      const nm = (key, t, x, y, c, a) => sp.push(txS(key, P.X(x), P.Y(y) + u * .35, t, { a, cls:"ui", fs:u, c, fix:true, o, z:3 })); if(id === "bord"){ nm("pya", "area", -3.05, 13.4, CT, "start"); nm("nmS", "side", -3.35, 5.5, CS, "middle"); } else { nm("pyh", "area", -.8, .28, CT, "end"); nm("nmh", "side", -.74, .94, CS, "start"); } }
    if(id === "area"){
      const up = ease(seg(e, .6, 1)), y = lerp(Q.Y(a), P.Y(x * x), up); sp.push(lnS("lk", [X, Q.Y(a)], [X, P.Y(0)], COL.soft, { sw:2, dash:"5 5", z:1, o:oP })); if(y < P.Y(0) - 1) sp.push(lnS("ac", [X, P.Y(0)], [X, y], "#5eead4", { sw:u * .5, z:1, o:.85, fi:[0, .01] }));
      if(up < 1) sp.push(dotS("ap", [X, y], CT, u * .44, { z:4 })); else ptS(sp, "ap", P, [x, r6(x * x)], { h:nA(x), c:CT, off:[d, 0], r:u * .44, pri:9, fs:u * 1.15 });
    } else if(id === "bord"){
      const o = seg(e, .6, 1), y = xm * xm, g = P.X(4) + u * .5; pt(sp, "b3", P, 3, 9, "9", CT, { o, off:[-1, -1] }); if(r >= 1) pt(sp, "b4", P, 4, 16, "16", CT, { off:[-1, -1] }); else if(r > 0) sp.push(dotS("bm", P.P([xm, y]), CT, u * .4, { z:4 }));
      sp.push(lnS("bh", P.P([3, 9]), P.P([4, 9]), CS, { sw:2, dash:"4 4", o, z:2 }), lnS("bv", P.P([4, 9]), P.P([4, r > 0 ? y : 16]), r > 0 ? CS : COL.unk, { sw:3.4, dash:r > 0 ? null : "6 5", o, z:3 })); sp.push(r > 0 ? txS("bq", g, P.Y(12.5) + u * .4, "+ 7", { a:"start", fs:u * 1.25, c:CS, fix:true, o:seg(r, .5, 1), z:4 }) : txS("bp", g, P.Y(12.5) + u * .5, "?", { a:"start", fs:u * 1.7, c:COL.unk, fix:true, o, z:4 }));
      sp.push(lnS("vh", P.P([3, 3]), P.P([4, 3]), CS, { sw:1.8, dash:"3 3", o, z:2 }), lnS("vv", P.P([4, 3]), P.P([4, 4]), CS, { sw:3.4, o, z:3 }), txS("vq", g, P.Y(3.5) + u * .34, "+ 1", { a:"start", fs:u * 1.05, c:CS, fix:true, o, z:4 }));
    } else {
      const o = seg(e, .6, 1), h = P.P([.5, .5]), c = P.P([.5, .25]), rt = P.X(.5) + u * .75; sp.push(lnS("lk", [Q.X(.5), Q.Y(.5)], [P.X(.5), P.Y(.5)], COL.soft, { sw:2, dash:"5 5", z:1, o }), dotS("hs", h, CS, u * .4, { o, z:4 }), txS("hst", h[0] - u * .55, h[1] - u * .45, "½", { a:"end", fs:u * 1.2, c:CS, fix:true, o, z:4 }));
      if(r > 0) sp.push(dotS("ha", c, CT, u * .4, { o:r, z:4 })); sp.push(txS(r > 0 ? "hat" : "haq", rt, c[1] + u * (r > 0 ? .7 : .8), r > 0 ? "¼" : "?", { a:"start", fs:u * (r > 0 ? 1.2 : 1.7), c:r > 0 ? CT : COL.unk, fix:true, o:r > 0 ? r : o, z:4 }));
    }
  }

  /* ---------------- tab 2: both ways ---------------- */
  function scBoth(sp, k){
    if(IDX.sqr != null && k < IDX.left){ scSqr(sp, k); return; }
    const q = S.q, p = S.R.p, X = S.R.X, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), up = q.k > 0, V = x => valQ(p, x); boxRc(k);
    if(id === "edge" && !live && rv(k, "edge") > 0){ scEdge(sp, k, rv(k, "edge")); return; }
    const F = planeNow(k); G.F = F; pln(sp, F, { uneq:true });
    if(live){
      const L = needLive(), P = QD(L.k, 0), y = valQ(P, L.x), a = Math.abs(L.x); parS(sp, "cv", F, P, CT, { sw:lw() * 1.1 }); eqAtS(sp, "eq", F, P, eqQT(P, { col:true }), CT, { side:1 });
      sp.push(lnS("ax", [F.X(0), F.y], [F.X(0), F.B], COL.unk, { sw:2.4, dash:"8 6", z:1 })); if(a > 1e-9){ hl(sp, "hh", F, y, -a, a, CS, { dash:"6 5" }); const w = `(${mxT(-L.x)}, ${mxT(y)})`; pt(sp, "pp", F, -L.x, y, w, CS, { pri:8 }); }
      sp.push(hdlS("hx", F.P([L.x, y]), CT)); const t = `(${mxT(L.x)}, ${mxT(y)})`, wd = txW(t, u * 1.02); sp.push(txS("hxt", F.X(L.x) + (L.x < 0 ? -1 : 1) * (wd / 2 + u * .9), F.Y(y) + u * .35, t, { fs:u * 1.02, c:CT, pri:9, z:4, alts:[{ x:F.X(L.x), y:F.Y(y) - u * 1.3 }, { x:F.X(L.x), y:F.Y(y) + u * 1.9 }, { x:F.X(L.x) - (L.x < 0 ? -1 : 1) * (wd / 2 + u * .9), y:F.Y(y) + u * .35 }] })); return;
    }
    const sqv = IDX.sqr != null, iR = sqv ? -1 : IDX.right, eR = k > iR ? 1 : k === iR ? e : 0, iL = IDX.left, eL = k > iL ? 1 : k === iL ? (sqv ? seg(e, .3, 1) : e) : 0, z = F.z > 2, names = k <= iL && k !== IDX.axis;
    if(id === "ord"){ const r = rv(k, "ord"), y = V(X); vl(sp, "ov", F, X, 0, y * (r || 0) || 0, CK, {}); if(r <= 0) sp.push(over(txS("oq", F.X(X), F.Y(0) - (up ? 1 : -1.9) * u * .9, "?", { fs:u * 1.7, c:COL.unk, fix:true, z:4 }))); else sp.push(dotS("od", [F.X(X), F.Y(y * r)], CT, u * .4, { z:4 })); if(r > .8) sp.push(txS("ot", F.X(X) - u * .7, F.Y(y) + u * .35, ptQT(p, X), { a:"end", fs:u * 1.1, c:CT, fix:true, o:seg(r, .8, 1), z:4 })); sp.push(dotS("ob", [F.X(X), F.Y(0)], COL.ink, u * .28, { z:3 })); return; }
    /* the right side: points first, then the curve */
    if(eR > 0){ const cj = ease(seg(eR, .62, 1)); if(cj > 0) parS(sp, "cv", F, p, CT, { a:0, b:lerp(0, F.x1, cj), sw:lw() * 1.1 }); if(!z && !atS(k, "steps")) for(let x = 0; x <= X; x++){ const o = seg(eR, x * .15, x * .15 + .1); if(o > 0) pt(sp, "r" + x, F, x, V(x), names && (x || k < iL) ? ptQT(p, x) : "", CT, { o, off:[1, 0], r:u * .34 }); } }
    if(id === "neg"){ const r = rv(k, "neg"), y = V(-2), x = -2; if(r < 1){ sp.push(lnS("nl", [F.X(x), F.y + u], [F.X(x), F.B - u], COL.unk, { sw:2.4, dash:"7 6", o:1 - r, z:2 }), txS("nq", F.X(x) - u * .7, F.Y(up ? 2.2 : -2.2), "?", { fs:u * 1.8, c:COL.unk, fix:true, o:1 - r, z:4 })); } if(r > 0){ hl(sp, "nh", F, y, 2, lerp(2, -2, r), CS, { dash:"6 5" }); if(r > .7) pt(sp, "l2", F, x, y, ptQT(p, x), CT, { o:seg(r, .7, 1), off:[-1, 0], r:u * .34 }); } }
    /* the left side: the right one folded over */
    if(eL > 0 && eL < 1){ const th = ease(seg(eL, .06, .94)) * Math.PI, c = Math.cos(th), xe = F.x1; const P = []; for(let i = 0; i <= 60; i++){ const x = Math.min(xe, Math.sqrt(Math.max(0, (up ? F.y1 : F.y0) / q.k))) * i / 60; P.push([F.X(x * c), F.Y(V(x))]); } sp.push(pgS("fo", [[F.X(0), F.y + 2], [F.X(xe * c * .96), F.y + 2], [F.X(xe * c * .96), F.B - 2], [F.X(0), F.B - 2]], { fill:c > 0 ? "rgba(45,212,191,.20)" : "rgba(45,212,191,.13)", c:CT, sw:1.4, z:1, o:.9 }), plS("fc", P, CT, { sw:lw() * 1.1, z:3, soft:true })); for(let x = 1; x <= X; x++) sp.push(dotS("fd" + x, [F.X(x * c), F.Y(V(x))], CT, u * .34, { z:4 })); }
    if(sqv && eL < 1) parS(sp, "cl", F, p, CT, { a:-1e9, b:0, sw:lw() * 1.1 });   /* the area has already drawn the left side: the right one lands on it */
    if(eL >= 1){ parS(sp, "cl", F, p, CT, { a:-1e9, b:0, sw:lw() * 1.1 }); if(!z && !atS(k, "steps")) for(let x = 1; x <= X; x++) pt(sp, "l" + x, F, -x, V(-x), names ? ptQT(p, -x) : "", CT, { off:[-1, 0], r:u * .34 }); }
    if(eL >= 1 && !z && id !== "steps" && id !== "axis") eqAtS(sp, "eq", F, p, eqQT(p, { col:true }), CT, { side:1 });
    if(id === "axis" || k > IDX.axis && !z && id !== "steps"){ const r = id === "axis" ? rv(k, "axis") : 1; sp.push(lnS("ax", [F.X(0), F.y + 2], [F.X(0), F.B - 2], COL.unk, { sw:3, dash:"9 6", z:2, o:id === "axis" ? 1 : .75 })); if(id === "axis") [up ? 2 : -2, up ? 4 : -4, up ? -1 : 1].filter(y => y > F.y0 + .4 && y < F.y1 - .4 && Math.abs(y) <= Math.max(Math.abs(F.y0), Math.abs(F.y1))).forEach((y, i) => pt(sp, "ap" + i, F, 0, y, `(0, ${vs(y)})`, COL.unk, { off:[1, 0] })); if(r > .3 && id === "axis") sp.push(txS("axt", F.X(0) + u * .7, up ? F.y + u * 2.7 : F.B - u * 1.6, "~x~ = 0", { a:"start", fs:u * 1.02, c:"#9d174d", bg:"#fdf2f8", own:true, fix:true, o:seg(r, .3, 1), z:4 })); }
    if(id === "shape" || id === "zoom"){ const o = id === "zoom" ? 1 - seg(e, .05, .5) : 1; if(o > 0) sp.push(rawS("lens", `<circle cx="${f1(F.X(0))}" cy="${f1(F.Y(0))}" r="${f1(Math.max(u * 1.4, .55 * F.sx))}" fill="#fef9c3" fill-opacity=".35" stroke="#ca8a04" stroke-width="3"/>`, { o, z:1 })); if(id === "zoom" && e > .85) pt(sp, "vz", F, 0, 0, `(0, 0)`, COL.ink, { off:[1, up ? 1 : -1], o:seg(e, .85, 1) }); }
    if(id === "steps"){ if(!up){ const i = sp.findIndex(s => /^axy/.test(s.k)); if(i >= 0) sp.splice(i, 1); } stepRow(sp, k, F, e); }
    if(id === "feat"){ pt(sp, "vx", F, 0, 0, "vertex (0, 0)", COL.ink, { off:[1, up ? 1 : -1], pri:9 }); sp.push(txS("axt", F.X(0) + u * .6, up ? F.y + u * 2.7 : F.B - u * 1.6, "~x~ = 0", { a:"start", fs:u * 1.05, c:"#9d174d", bg:"#fdf2f8", own:true, fix:true, z:4 })); }
  }
  /* a label that an axis number gives way to */
  const over = s => { s.hide = boxOf(s); return s; };
  /* the steps from one whole number to the next, all the way across, and the change from each one to the next */
  function stepRow(sp, k, F, e){
    const p = S.R.p, X = S.R.X, u = G.u, up = p.k > 0, V = x => valQ(p, x), N = 2 * X, st = Array.from({ length:N }, (_, i) => r6(V(i - X + 1) - V(i - X))), A = axAt(F), y1 = up ? A.ay + A.fs * 2.75 : A.ay - A.fs * 1.75, y2 = up ? y1 + u * 1.75 : y1 - u * 1.75, fs = Math.min(u * 1.02, F.sx * .82 / Math.max(...st.map(d => txW(plusN(d), 1)))), hid = d => plusN(d);
    st.forEach((d, i) => {
      const x = i - X, o = seg(e, .04 + i / N * .62, .1 + i / N * .62), a = V(x), b = V(x + 1); if(o <= 0) return;
      hl(sp, "sx" + i, F, a, x, x + 1, CS, { o, sw:2, dash:"4 4" }); vl(sp, "sy" + i, F, x + 1, a, b, CS, { o, sw:3.4 });
      sp.push(over(txS("sn" + i, F.X(x + .5), y1, hid(d), { fs, c:CS, fix:true, o, z:4 })));
      if(i){ const o2 = seg(e, .72 + i / N * .2, .8 + i / N * .2); if(o2 > 0) chg(sp, "sg" + i, F.X(x), y2, plusN(2 * p.k), { fs:Math.min(u * .92, F.sx * .66 / txW(plusN(2 * p.k), 1)), o:o2 }); }
    });
    for(let x = -X; x <= X; x++) sp.push(dotS("sd" + x, F.P([x, V(x)]), CT, u * .3, { z:4 }));
  }
  /* far away, the two axes with their own scales: there is a point for every x */
  function scEdge(sp, k, r){
    const p = S.R.p, u = G.u, up = p.k > 0, B = boxAt(k), A = planeF(B, winQ(k)), H = 100 * Math.abs(p.k) * 1.16, w0 = { x0:A.x0, x1:A.x1, y0:A.y0, y1:A.y1 }, w1 = up ? { x0:-12.5, x1:12.5, y0:-H * .1, y1:H } : { x0:-12.5, x1:12.5, y0:-H, y1:H * .1 }, t = ease(seg(r, 0, .82)), g = (a, b) => Math.sign(b) * Math.exp(lerp(Math.log(Math.abs(a)), Math.log(Math.abs(b)), t)), F = plotF(B, { x0:g(w0.x0, w1.x0), x1:g(w0.x1, w1.x1), y0:g(w0.y0, w1.y0), y1:g(w0.y1, w1.y1) }); F.s = F.sx; F.z = 1; G.F = F;
    pln(sp, F, { uneq:true }); parS(sp, "cv", F, p, CT, { a:0, sw:lw() * 1.1 }); parS(sp, "cl", F, p, CT, { b:0, sw:lw() * 1.1 });
    const o = seg(r, .8, 1); if(o > 0){ const y = 100 * p.k; sp.push(lnS("e1", F.P([10, 0]), F.P([10, y]), COL.ans, { sw:2.4, dash:"6 5", o, z:2 })); pt(sp, "ep", F, 10, y, "", COL.ans, { o }); sp.push(txS("ept", F.X(10) - u * .7, F.Y(y) + (up ? u * .1 : u * .6), `(10, ${vs(y)})`, { a:"end", fs:u * 1.12, c:COL.ans, fix:true, o, z:4 })); }
  }

  /* ---------------- tab 3: stretch and flip ---------------- */
  /* y = kx² as k squares, each x by x, one on top of the other (or a part of one), on the same number line as in Both ways. The column under the dot has k parts too */
  function scSqs(sp, k){
    const q = S.q, K = q.k, p = S.R.p, u = G.u, L = needLive(), live = k === S.step && liveOn(), e = live ? 1 : G.e, b = boxQ(k), R = sqsR(K), T = sqStk(b, R, K), t = ease(seg(e, 0, .5)), P = Object.assign(e < 1 ? planeMix(planeF(boxAt(k - 1), winQ(k - 1)), T.P, t) : T.P, { z:1 }), Q = T.Q, o = seg(e, .4, .75), base = QD(1, 0); boxRc(k); G.F = P; G.Q = Q; if(live) markQ(L);
    const x = L.q, a = Math.abs(x), d = x < 0 ? -1 : 1, X = Q.X(x), l = Math.min(Q.X(0), X), s = a * Q.sx, y0 = Q.Y(0), xr = rnd1(x, K < 1 ? .2 : .1), v1 = r6(x * x), v = valQ(p, x), w1 = vs(r6(xr * xr), 4), wv = vs(valQ(p, xr), 4), n = Math.max(1, K);
    planeS(sp, P, { uneq:true }); parS(sp, "bs", P, base, COL.soft, { sw:lw() * .8, dash:"8 6" }); if(o > 0){ const m = []; lineQ(m, Q); m.forEach(z => { z.o = o * (z.o == null ? 1 : z.o); sp.push(z); }); }
    if(L.qh > L.ql) parS(sp, "cq", P, p, CT, { a:L.ql, b:L.qh, sw:lw() * 1.1, o });
    if(s > 1){
      let h = ""; const un = Q.sx > 7 ? a : 0; for(let i = 0; i < n; i++){ const y = y0 - i * s, f = i % 2 ? "#99f6e4" : "#ccfbf1", H = K < 1 ? K * s : s; if(K < 1) h += `<rect x="${f1(l)}" y="${f1(y - s)}" width="${f1(s)}" height="${f1(s)}" fill="none" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="7 5"/>`; h += `<rect x="${f1(l)}" y="${f1(y - H)}" width="${f1(s)}" height="${f1(H)}" fill="${f}"/>`; let g = ""; for(let j = 1; j < un - 1e-9; j++){ const w = j * Q.sx; g += `M${f1(Q.X(0) + d * w)} ${f1(y)}v${f1(-H)}`; if(w < H) g += `M${f1(l)} ${f1(y - w)}h${f1(s)}`; } h += `<path d="${g}" stroke="${CT}" stroke-opacity=".28" stroke-width="1.200" fill="none"/><rect x="${f1(l)}" y="${f1(y - H)}" width="${f1(s)}" height="${f1(H)}" fill="none" stroke="${CT}" stroke-width="2.400"/>`; }
      sp.push(rawS("sqk", h, { z:1, o })); for(let i = 0; i < n; i++){ const H = K < 1 ? K * s : s, w = K < 1 ? wv : w1, fs = Math.min(u * 1.3, H * .6, s * .8 / txW(w, 1)); if(fs > u * .62) sp.push(txS("sqk" + i, l + s / 2, y0 - i * s - H / 2 + fs * .34, w, { fs, c:"#0f5f58", fix:true, halo:false, cnt:true, o, z:3 })); }
      sp.push(lnS("lk", [X, y0 - n * s], [X, P.Y(0)], COL.soft, { sw:2, dash:"5 5", z:1, o }));
      for(let i = 0; i < n; i++) sp.push(lnS("cs" + i, P.P([x, i * v1]), P.P([x, K < 1 ? v : (i + 1) * v1]), i % 2 ? "#2dd4bf" : "#5eead4", { sw:u * .5, z:1, o, cap:"butt" })); if(K < 1) sp.push(lnS("cs1", P.P([x, v]), P.P([x, v1]), COL.soft, { sw:2.4, dash:"4 4", z:1, o }));
    }
    sp.push(dotS("bq", P.P([x, v1]), COL.muted, u * .34, { o, z:4 }), dotS("aq", P.P([x, v]), CT, u * .44, { o, z:4 }));
    const lab = (key, y, w, c, oth) => { const W = txW(w, u * 1.1), Y = P.Y(y) + u * .36, near = Math.abs(P.Y(y) - P.Y(oth)) < u * 1.2, up = y > oth ? -1 : 1; sp.push(txS(key, P.X(x) + d * (u * .7 + W / 2), Y + (near ? up * u * .65 : 0), w, { fs:u * 1.1, c, fix:true, cnt:true, o, z:4 })); };
    if(a > .05){ lab("bql", v1, w1, COL.muted, v); lab("aql", v, wv, CT, v1); }
    { const ax = sp.find(s => s.k === "axx"), B = ax && boxOf(ax); if(ax && sp.some(s => /^(bq|aq)l$/.test(s.k) && hitB(B, boxOf(s)))) ax.o = 0; }
    if(live) pillS(sp, "xm", X, y0, `x = ${vs(xr)}`, COL.line); else sp.push(over(txS("xc", X, y0 + u * 1.45, vs(xr), { fs:u * 1.02, c:"#fff", bg:COL.line, own:true, fix:true, o, z:4 })));
    /* going on, only the plane and y = x² come along */
    sp.forEach(s => { if(!/^(plane|nums|ax[xy]|bs)$/.test(s.k)) s.fo = [0, .1]; }); eqAtS(sp, "eb", P, base, "~y~ = ~x~^{2}", COL.muted, { side:-1 });
  }
  function scStretch(sp, k){
    if(idAt(k) === "sqs"){ scSqs(sp, k); return; }
    const q = S.q, p = S.R.p, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), K = q.k, a = Math.abs(K), up = K > 0, base = QD(1, 0), x0 = a > 1 ? 2 : a === 1 ? 3 : 4; boxRc(k);
    const F = planeNow(k); G.F = F; pln(sp, F, { uneq:true });
    if(live){ scKLive(sp, F); return; }
    if(id === "which"){ scWhich(sp, k, F); return; }
    if(q.kind === "find"){ scFind(sp, k, F); return; }
    if(id === "zoom"){ scSim(sp, k, F, e); return; }
    const iS = IDX.stretch, t = k > iS ? 1 : k === iS ? ease(seg(e, IDX.sqs != null ? .34 : .12, .94)) : 0, ib = IDX.base, d = k === 0 ? 1 : k === ib ? ease(seg(e, 0, .7)) : 1, xs = a < 1 ? [1, 2, 3] : [1, 2];
    parS(sp, "bs", F, base, t > 0 ? COL.soft : CT, { t:d, sw:t > 0 ? lw() * .8 : lw() * 1.05, dash:k >= (IDX.pred || iS) ? "8 6" : null });
    if(t > 0) parS(sp, "cv", F, QD(lerp(1, K, t), 0), CT, { sw:lw() * 1.1 });
    if(k <= iS && id !== "pred") xs.forEach(x => [x, -x].forEach(z => { const y = x * x, yn = lerp(1, K, t) * y, o = k === ib ? seg(e, .5, .9) : 1; if(y > F.y1) return; vl(sp, "hb" + z, F, z, 0, y, "#5eead4", { sw:u * .36, o:o * (t > 0 ? .55 : .9), z:1 }); if(t > 0){ arV(sp, "ar" + z, F, z, y, yn, CK); if(Math.abs(yn) <= Math.max(F.y1, -F.y0)) pt(sp, "np" + z, F, z, yn, t > .93 && z > 0 ? ptQT(p, z) : "", CT, { off:[1, 0], r:u * .33 }); } sp.push(dotS("bp" + z, F.P([z, y]), t > 0 ? COL.muted : CT, u * .3, { o, z:4 })); if(z > 0 && t < .05) pt(sp, "bl" + z, F, z, y, `(${z}, ${y})`, CT, { off:[1, 0], o, r:u * .3 }); }));
    if(id === "pt"){ const r = rv(k, "pt"), y = x0 * x0, yn = valQ(p, x0), iny = y <= F.y1; sp.push(lnS("pv", [F.X(x0), F.y + u * .4], [F.X(x0), F.B - u * .4], COL.soft, { sw:2, dash:"5 5", z:1 })); if(iny) pt(sp, "pb", F, x0, y, `(${x0}, ${y})`, COL.muted, { off:a > 1 ? [1, 1] : [-1, 0] }); if(r <= 0) sp.push(txS("pq", F.X(x0) + u * .75, F.Y(yn) + u * .55, "?", { fs:u * 1.8, c:COL.unk, fix:true, z:4 })); else { arV(sp, "pa", F, x0, iny ? y : F.y1, lerp(iny ? y : F.y1, yn, ease(r)), CK); if(r > .85) pt(sp, "pn", F, x0, yn, ptQT(p, x0), CT, { off:[1, 0], o:seg(r, .85, 1) }); const ym = iny ? (y + yn) / 2 : (F.y1 + yn) / 2; if(Math.abs(F.Y(y) - F.Y(yn)) > u * 2) sp.push(txS("pm", F.X(x0) - u * .55, F.Y(ym) + u * .35, timesT(K), { a:"end", fs:u * 1.12, c:"#5b21b6", bg:"#ede9fe", own:true, fix:true, o:seg(r, .5, 1), z:4 })); } }
    if(t >= 1){ eqAtS(sp, "eq", F, p, eqQT(p, { col:true }), CT, { side:-1 }); if(id !== "pt") eqAtS(sp, "eb", F, base, "~y~ = ~x~^{2}", COL.muted, { side:a < 1 ? 1 : 1 }); } else if(id === "base" || id === "pred") eqAtS(sp, "eb", F, base, "~y~ = ~x~^{2}", id === "pred" ? COL.muted : CT, { side:-1 });
  }
  /* a photo of the new curve, made bigger or smaller (and turned over): it fits y = x² exactly */
  function scSim(sp, k, F, e){
    const q = S.q, K = q.k, a = Math.abs(K), up = K > 0, u = G.u, base = QD(1, 0), fl = up ? 1 : a === 1 ? ease(seg(e, .1, .85)) : ease(seg(e, .06, .4)), z = a === 1 ? 1 : Math.exp(Math.log(a) * ease(seg(e, up ? .1 : .48, .94))), v = up ? 1 : -Math.cos(Math.PI * fl), top = 8.4;
    /* the size of the photo when it is at its biggest */
    const H = a > 1 ? top / a : top, r = Math.sqrt(H / a) + .28 / Math.max(1, a), w = r * z, h = H * z, X = x => F.X(x * z), Y = y => F.Y(y * z * v), ln = []; for(let i = -Math.floor(r); i <= r; i++) ln.push(`M${f1(X(i))} ${f1(Y(0))}V${f1(Y(H))}`); for(let j = 0; j <= H; j++) ln.push(`M${f1(X(-r))} ${f1(Y(j))}H${f1(X(r))}`);
    parS(sp, "bs", F, base, "#f59e0b", { sw:lw() * 2.1, o:.42, keepOff:false }); const P = []; for(let i = 0; i <= 80; i++){ const x = lerp(-1, 1, i / 80) * Math.sqrt(H / a); P.push([X(x), Y(a * x * x)]); }
    const y0 = Math.min(Y(0), Y(H)), hh = Math.abs(Y(H) - Y(0)); sp.push(rawS("ph", `<rect x="${f1(X(-r))}" y="${f1(y0)}" width="${f1(X(r) - X(-r))}" height="${f1(hh)}" fill="#ccfbf1" fill-opacity=".45" stroke="${CT}" stroke-width="2"/><path d="${ln.join("")}" stroke="#5eead4" stroke-width="1" opacity=".8" fill="none"/>`, { z:1 }), plS("pc", P, CT, { sw:lw() * 1.05, z:3, soft:true }));
    eqAtS(sp, "eb", F, base, "~y~ = ~x~^{2}", "#b45309", { side:1 }); if(e < .5 && (up || fl < .3)) sp.push(txS("pe", X(-r) - u * .4, Y(H * .55), eqQT(S.R.p, { col:true }), { a:"end", fs:u * 1.1, c:CT, fix:true, o:1 - seg(e, .35, .5), z:4 }));
    if(e > .9 && a !== 1 && X(-r) - F.x > u * 6) sp.push(txS("pz", X(-r) - u * .4, F.Y(h * .5 * v), sizeW(a), { cls:"ui", a:"end", fs:Math.min(u, (X(-r) - F.x - u * .8) / txW(sizeW(a), 1, "ui")), c:CT, fix:true, o:seg(e, .9, 1), z:4 }));
  }
  function scWhich(sp, k, F){
    const r = rv(k, "which"), A = whichA(S.q), C = [COL.ans, "#0369a1", "#a21caf"]; parS(sp, "bs", F, QD(1, 0), COL.soft, { sw:lw() * .8, dash:"8 6", o:.9 });
    if(r <= 0){ sp.push(txS("wq", F.X(2.9), F.Y(-2.4), "?", { fs:G.u * 2.2, c:COL.unk, fix:true, z:4 })); eqAtS(sp, "eb", F, QD(1, 0), "~y~ = ~x~^{2}", COL.muted, { side:1 }); return; }
    A.forEach((v, i) => { const t = seg(r, i ? .3 : 0, i ? 1 : .6); if(t <= 0) return; const P = QD(v, 0); parS(sp, "w" + i, F, P, C[i], { t:ease(t), sw:lw() * (i ? .9 : 1.35) }); if(t > .9) eqAtS(sp, "we" + i, F, P, eqQT(P), C[i], { side:[1, -1, 1][i], fs:G.u * (i ? 1 : 1.2) }); });
  }
  function scFind(sp, k, F){
    const p = S.R.p, K = p.k, u = G.u, id = idAt(k), xa = readX(K), y = valQ(p, xa), xb = xbOf(K), yb = valQ(p, xb), one = atS(k, "one"), r = rv(k, "one"); parS(sp, "cv", F, p, CT, { sw:lw() * 1.1 });
    if(k === 0 || id === "sign"){ eqAtS(sp, "eq", F, p, "~y~ = [p]~k~[/]~x~^{2}", CT, { side:-1 }); return; }
    if(one){ vl(sp, "ov", F, xa, 0, y, CK, { dash:"6 5", o:id === "one" ? 1 : .5 }); pt(sp, "op", F, xa, y, ptQT(p, xa), COL.ink, { off:[1, 0], pri:9 }); }
    if(atS(k, "chk")){ vl(sp, "cc", F, xb, 0, yb, COL.ans, { dash:"6 5" }); pt(sp, "cp", F, xb, yb, `${ptQT(p, xb)} ✓`, COL.ans, { off:[1, 0], pri:9 }); }
    eqAtS(sp, "eq", F, p, r > .5 ? eqQT(p, { col:true }) : "~y~ = [p]~k~[/]~x~^{2}", CT, { side:-1 });
  }
  function scKLive(sp, F){
    const L = needLive(), P = QD(L.k, 0), u = G.u, y = L.k; if(L.g != null){ parS(sp, "tg", F, QD(L.g, 0), COL.unk, { sw:lw() * (Math.abs(L.g - L.k) < 1e-9 ? 2.4 : 1), dash:Math.abs(L.g - L.k) < 1e-9 ? null : "9 7", o:Math.abs(L.g - L.k) < 1e-9 ? .3 : .9 }); }
    else if(Math.abs(L.k - 1) > 1e-9) parS(sp, "bs", F, QD(1, 0), COL.soft, { sw:lw() * .8, dash:"8 6" });
    if(Math.abs(L.k) > 1e-9){ parS(sp, "cv", F, P, CT, { sw:lw() * 1.1 }); eqAtS(sp, "eq", F, P, eqQT(P, { col:true }), CT, { side:-1 }); } else { sp.push(lnS("cv0", [F.x, F.Y(0)], [F.R, F.Y(0)], CT, { sw:lw() * 1.1, z:2 }), txS("eq", F.X(-3), F.Y(0) - u * .8, "~y~ = 0", { fs:u * 1.15, c:CT, fix:true, z:4 })); }
    vl(sp, "kv", F, 1, 0, y, CK, { dash:"5 4" }); sp.push(hdlS("hk", F.P([1, y]), CK)); const t = `(1, ${mxT(y)})`; sp.push(txS("hkt", F.X(1) + u * 1.1, F.Y(y) + u * .35 + (Math.abs(y) < .8 ? (y < 0 ? 1.1 : -.9) * u : 0), t, { a:"start", fs:u * 1.05, c:CK, pri:9, z:4, fix:true }));
  }

  /* ---------------- tab 4: lift it ---------------- */
  function scLift(sp, k){
    const q = S.q, p = S.R.p, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), { k:K, c } = q, b = QD(K, 0), up = K > 0, f = S.R.f, read = q.kind === "read", g = c > 0 ? 1 : -1; boxRc(k); const F = planeNow(k); G.F = F; pln(sp, F);
    if(live){
      const L = needLive(), P = QD(L.k, L.c), z = feat(P); if(Math.abs(L.k) > 1e-9){ parS(sp, "cv", F, P, CT, { sw:lw() * 1.1 }); eqAtS(sp, "eq", F, P, eqQT(P, { col:true }), CT, { side:-1 }); } else sp.push(lnS("cv0", [F.x, F.Y(L.c)], [F.R, F.Y(L.c)], CT, { sw:lw() * 1.1, z:2 }));
      if(L.k) z.xi.forEach((x, i) => { if(Math.abs(x) <= F.x1) pt(sp, "xi" + i, F, x, 0, z.n === 1 && !L.c ? "" : isInt(x * 4) ? mxT(x) : `≈ ${vs(x)}`, COL.ans, { off:[x < 0 ? -1 : 1, L.k > 0 ? 1 : -1] }); });
      sp.push(hdlS("hk", F.P([1, L.k + L.c]), CK), hdlS("hc", F.P([0, L.c]), CC2)); sp.push(txS("hct", F.X(0) - u * 1.05, F.Y(L.c) + (L.k >= 0 ? 1.35 : -.75) * u, `(0, ${mxT(L.c)})`, { a:"end", fs:u * 1.02, c:CC2, fix:true, z:4 })); return;
    }
    const iL = IDX.lift, t = read ? 1 : k > iL ? 1 : k === iL ? ease(seg(e, .1, .92)) : 0, d = k === 0 || k !== IDX.base ? 1 : ease(seg(e, 0, .7)), dim = !read && t > 0;
    if(!read && !(atS(k, "xint") || atS(k, "feat"))) parS(sp, "bs", F, b, dim ? COL.soft : CT, { t:d, sw:dim ? lw() * .85 : lw() * 1.05, dash:k >= (IDX.pred || iL) ? "8 6" : null });
    if(t > 0) parS(sp, "cv", F, QD(K, c * t), CT, { sw:lw() * 1.1 });
    if(id === "lift") [-2, -1, 0, 1, 2].forEach(x => { const y = valQ(b, x); if(Math.abs(y) > 11 || y > F.y1 || y < F.y0) return; arV(sp, "la" + x, F, x, y, y + c * t, CC2); sp.push(dotS("ld" + x, F.P([x, y]), COL.muted, u * .26, { z:4 })); if(t > .9) pt(sp, "lp" + x, F, x, y + c * t, "", CT, { r:u * .32 }); });
    if(id === "lift" && t > .8) sp.push(txS("lt", F.X(0) + u * .5, F.Y(c * .55) + u * .35, plusT(c), { a:"start", fs:u * 1.15, c:"#1e40af", bg:"#dbeafe", own:true, fix:true, o:seg(t, .8, 1), z:4 }));
    if(id === "gap"){ const r = rv(k, "gap"), M = (x, key, o, w) => { const y0 = valQ(b, x), y1 = valQ(p, x); sp.push(linS(key, F.P([x, y0]), F.P([x, y1]), w ? CS : CC2, { h0:true, sw:2.8, o, z:3 })); if(w || o) sp.push(txS(key + "t", F.X(x) + (x < 0 ? -1 : 1) * u * .55, F.Y(lerp(y0, y1, x === -1 ? (q.k * c > 0 ? .26 : .74) : .5)) + u * .4, w === "?" ? "?" : mxT(Math.abs(c)), { a:x < 0 ? "end" : "start", fs:u * 1.15, c:w === "?" ? COL.unk : w ? "#9a3412" : "#1e40af", bg:w === "?" ? "#fdf2f8" : w ? "#ffedd5" : "#dbeafe", own:true, fix:true, z:4, o })); }; M(0, "g0", 1); M(2, "g2", 1, r > .5 ? "y" : "?"); if(r > .3) [-1, -2].forEach(x => M(x, "g" + x, seg(r, .3, 1), "y")); }
    if(id === "vert" || id === "cis"){ const r = rv(k, id); if(r > 0) pt(sp, "vx", F, 0, c, `(0, ${mxT(c)})`, CC2, { o:r, off:[1, up ? 1 : -1], pri:9 }); else sp.push(txS("vq", F.X(0) + u * 1.2, F.Y(c) + (up ? 1.6 : -.7) * u, "?", { fs:u * 1.7, c:COL.unk, fix:true, z:4 })); if(id === "vert") arV(sp, "va", F, 0, 0, c, CC2, { sw:2.4, o:.7 }); }
    const after = atS(k, "xint") || (read && atS(k, "kis")); if(after && id !== "feat") pt(sp, "vx", F, 0, c, `(0, ${mxT(c)})`, CC2, { off:[1, up ? 1 : -1] });
    if(id === "kis"){ const r = rv(k, "kis"), y1 = c + K; sp.push(linS("ka", F.P([0, c]), F.P([1, c]), CK, { sw:2.8, z:3 })); sp.push(txS("kat", F.X(.5), F.Y(c) + (up ? 1.15 : -.4) * u, "1", { fs:u * 1.05, c:CK, fix:true, z:4 })); if(r > 0){ arV(sp, "ku", F, 1, c, lerp(c, y1, r), CK); sp.push(txS("kut", F.X(1) + u * .5, F.Y((c + y1) / 2) + u * .4, mxT(Math.abs(K)), { a:"start", fs:u * 1.15, c:"#5b21b6", bg:"#ede9fe", own:true, fix:true, o:seg(r, .6, 1), z:4 })); } else sp.push(lnS("kud", F.P([1, c]), F.P([1, y1]), COL.unk, { sw:2.4, dash:"5 4", z:2 }), txS("kuq", F.X(1) + u * .7, F.Y((c + y1) / 2) + u * .5, "?", { fs:u * 1.5, c:COL.unk, fix:true, z:4 })); pt(sp, "kp", F, 1, y1, "", CT, { r:u * .33 }); }
    if(id === "chk"){ const x = chkX(p), y = valQ(p, x); vl(sp, "cc", F, x, 0, y, COL.ans, { dash:"6 5" }); pt(sp, "cp", F, x, y, `${ptQT(p, x)} ✓`, COL.ans, { off:[1, up ? 0 : 0], pri:9 }); }
    if(atS(k, "xint")){
      sp.push(lnS("xax", [F.x + u * .7, F.Y(0)], [F.R - u * .7, F.Y(0)], "#22c55e", { sw:u * .42, o:id === "feat" ? 0 : .32, z:1 })); const r = id === "xint" ? rv(k, "xint") : 1, rz = id === "zero" ? rv(k, "zero") : k > (IDX.zero || 1e9) ? 1 : 0;
      if(r > 0) f.xi.forEach((x, i) => pt(sp, "xi" + i, F, x, 0, rz > .4 ? `(${mxT(x)}, 0)` : "", COL.ans, { o:r, off:[x < 0 ? -1 : 1, up ? 1 : -1], r:u * .4, pri:9 }));
      if(id === "none" || id === "xint" && !f.n && r > .3){ const o = id === "none" ? 1 : seg(r, .3, 1); sp.push(linS("ng", F.P([0, 0]), F.P([0, c]), COL.red, { h0:true, sw:2.8, o, z:3 }), txS("ngt", F.X(0) - u * .55, F.Y(c / 2) + u * .4, mxT(Math.abs(c)), { a:"end", fs:u * 1.15, c:"#991b1b", bg:"#fee2e2", own:true, fix:true, o, z:4 })); }
    }
    if(id === "feat"){ sp.push(lnS("ax", [F.X(0), F.y + 2], [F.X(0), F.B - 2], COL.unk, { sw:2.6, dash:"9 6", z:2, o:.8 })); pt(sp, "vx", F, 0, c, `vertex (0, ${mxT(c)})`, CC2, { off:[1, up ? 1 : -1], pri:9 }); sp.push(txS("axt", F.X(0) + u * .6, up ? F.y + u * 2.7 : F.B - u * 1.6, "~x~ = 0", { a:"start", fs:u * 1.05, c:"#9d174d", bg:"#fdf2f8", own:true, fix:true, z:4 })); }
    if(!read && t >= 1) eqAtS(sp, "eq", F, p, eqQT(p, { col:true }), CT, { side:-1 }); else if(!read && (id === "base" || id === "pred")) eqAtS(sp, "eb", F, b, eqQT(b), id === "pred" ? COL.muted : CT, { side:-1 });
    if(!read && t >= 1 && !atS(k, "vert")) eqAtS(sp, "eb", F, b, eqQT(b), COL.muted, { side:1 });
    if(read) eqAtS(sp, "eq", F, p, atS(k, "chk") || id === "kis" && rv(k, "kis") > .6 ? eqQT(p, { col:true }) : k > (IDX.cis || 0) || id === "cis" && rv(k, "cis") > .5 ? `~y~ = [p]~k~[/]~x~^{2} [b]${c < 0 ? MINUS : "+"} ${mxT(Math.abs(c))}[/]` : "~y~ = [p]~k~[/]~x~^{2} + [b]~c~[/]", CT, { side:-1 });
  }

  /* =====================================================================
     TAB 5: brakes, a falling ball, over the fence, a bridge
     ===================================================================== */
  /* a car from above, its front at (x, y) and pointing up; L long */
  function carT(x, y, L, c){ const w = L * .46, X = x - w / 2, r = v => v.toFixed(1); return `<g><rect x="${r(X - w * .07)}" y="${r(y + L * .14)}" width="${r(w * 1.14)}" height="${r(L * .16)}" rx="${r(w * .08)}" fill="#0f172a"/><rect x="${r(X - w * .07)}" y="${r(y + L * .69)}" width="${r(w * 1.14)}" height="${r(L * .16)}" rx="${r(w * .08)}" fill="#0f172a"/><rect x="${r(X)}" y="${r(y)}" width="${r(w)}" height="${r(L)}" rx="${r(w * .3)}" fill="${c}"/><path d="M${r(X + w * .14)} ${r(y + L * .36)}Q${r(x)} ${r(y + L * .24)} ${r(X + w * .86)} ${r(y + L * .36)}L${r(X + w * .78)} ${r(y + L * .47)}H${r(X + w * .22)}zM${r(X + w * .22)} ${r(y + L * .8)}H${r(X + w * .78)}L${r(X + w * .84)} ${r(y + L * .88)}Q${r(x)} ${r(y + L * .93)} ${r(X + w * .16)} ${r(y + L * .88)}z" fill="#e0f2fe"/><rect x="${r(X + w * .1)}" y="${r(y + L * .02)}" width="${r(w * .22)}" height="${r(L * .05)}" rx="${r(w * .06)}" fill="#fef08a"/><rect x="${r(X + w * .68)}" y="${r(y + L * .02)}" width="${r(w * .22)}" height="${r(L * .05)}" rx="${r(w * .06)}" fill="#fef08a"/></g>`; }
  const CARC = { 40:"#0ea5e9", 50:"#8b5cf6", 60:"#22c55e", 80:"#f59e0b", 100:"#ef4444" };
  /* one lane of road at speed v: d how far it has gone since the line, rd of that before the brakes, D where it will stop */
  function laneS(F, v, d, o){
    o = o || {}; const u = G.u, w = o.w, x = F.X(v), Y = y => F.Y(y), L = clamp(4.6 * F.sy, u * 1.7, u * 3.4), rd = o.rd || 0, tw = L * .46 * .36, sk = d - rd; let h = `<rect x="${f1(x - w / 2)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h + (o.dn || 0))}" fill="#e2e8f0" opacity=".85"/><path d="M${f1(x - w / 2)} ${f1(F.y)}V${f1(F.B + (o.dn || 0))}M${f1(x + w / 2)} ${f1(F.y)}V${f1(F.B + (o.dn || 0))}" stroke="#fff" stroke-width="2"/>`;
    if(rd > 0) h += `<rect x="${f1(x - w * .32)}" y="${f1(Y(Math.min(d, rd)))}" width="${f1(w * .64)}" height="${f1(Y(0) - Y(Math.min(d, rd)))}" fill="#93c5fd" opacity=".75"/>`;
    if(sk > 0) h += `<path d="M${f1(x - tw)} ${f1(Y(rd))}V${f1(Y(d))}M${f1(x + tw)} ${f1(Y(rd))}V${f1(Y(d))}" stroke="#334155" stroke-width="${f1(Math.max(2, L * .46 * .17))}" opacity=".8"/>`;
    return h + carT(x, Y(d), L, o.c || CARC[v] || "#0ea5e9");
  }
  /* braking evenly from speed v: how far after time t (parts of the time the fastest car takes) */
  const brakeD = (v, D, t) => { const T = v / 100, z = clamp(t / T, 0, 1); return D * (1 - (1 - z) * (1 - z)); };
  function brWin(k){ const id = idAt(k); return id === "stops" ? { x0:44, x1:66, y0:0, y1:62 } : id === "wet" ? { x0:0, x1:114, y0:0, y1:94 } : { x0:0, x1:114, y0:0, y1:74 }; }
  function scBrakes(sp, k){
    const u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, B = BRK, b = live || id === "live" ? { x0:0, x1:114, y0:0, y1:112 } : brWin(k), a = k > 0 && e < 1 ? brWin(k - 1) : b, st = id === "stops", W = a === b ? b : st ? b : mixW(a, b, ease(seg(e, 0, .5))), l = leftM([74, 94, 112], v => vs(v), ""), F = plotAt(k, W, { l, top:2.3, bot:live ? 4.7 : 3 }), wl = clamp(F.sx * (st ? 6 : 11), u * 1.4, u * (st ? 4.4 : 3)), p = S.R.p, pw = S.R.pw;
    axB(sp, F, { id:st ? "s" : "", xt:"Speed (km/h)", yt:st ? "Distance (m)" : "Braking distance (m)", ytx:F.x - l + u * .4, xs:st ? [10] : [20, 50], xty:live ? u * 1.75 : 0 }); G.F = F;
    if(st){
      const r = rv(k, "stops"), t = seg(e, .25, .95), d50 = t < .57 ? 21 * t / .57 : 21 + 16 * (1 - Math.pow(1 - (t - .57) / .43, 2)), T6 = r, d60 = T6 < .55 ? 33 * T6 / .55 : 33 + 23 * (1 - Math.pow(1 - (T6 - .55) / .45, 2));
      sp.push(rawS("st50", laneS(F, 50, d50, { w:wl, rd:21 }), { z:1 }), rawS("st60", laneS(F, 60, d60, { w:wl, rd:33 }), { z:1 }));
      const by = F.Y(40), x0 = F.X(50) - wl * .8, x1 = F.X(60) + wl * .8; sp.push(rawS("br", `<path d="M${f1(x0)} ${f1(by + u * .1)}Q${f1((x0 + x1) / 2)} ${f1(by - u * .5)} ${f1(x1)} ${f1(by)}" fill="none" stroke="#78350f" stroke-width="${f1(u * .5)}" stroke-linecap="round"/><path d="M${f1(lerp(x0, x1, .3))} ${f1(by - u * .1)}l${f1(u * .8)} ${f1(-u * 1.1)}M${f1(lerp(x0, x1, .62))} ${f1(by - u * .1)}l${f1(u * .9)} ${f1(u * .9)}" stroke="#78350f" stroke-width="${f1(u * .22)}" stroke-linecap="round"/><circle cx="${f1(lerp(x0, x1, .3) + u * .9)}" cy="${f1(by - u * 1.3)}" r="${f1(u * .42)}" fill="#65a30d"/><circle cx="${f1(lerp(x0, x1, .62) + u * 1)}" cy="${f1(by + u * 1)}" r="${f1(u * .42)}" fill="#65a30d"/>`, { z:2 }), txS("brt", (x0 + x1) / 2, by + u * 1.75, "branch: 40 m ahead", { cls:"ui", fs:u * .95, c:"#78350f", bg:"#fef3c7", own:true, fix:true, z:4 }));
      const sf = Math.min(u * .98, (F.X(50) - wl / 2 - F.x - u * .7) / txW("react 21 m", 1, "ui")), sd = (key, v, rd, D, o) => { const x = F.X(v) - wl / 2 - u * .4; sp.push(txS(key + "a", x, F.Y(rd / 2) + u * .35, `react ${rd} m`, { a:"end", cls:"ui", fs:sf, c:"#1e40af", fix:true, o, z:3 }), txS(key + "b", x, F.Y(rd + (D - rd) / 2) + u * .35, `brake ${D - rd} m`, { a:"end", cls:"ui", fs:sf, c:COL.line, fix:true, o, z:3 })); }; sd("s5", 50, 21, 37, seg(e, .9, 1)); if(r > .9) sd("s6", 60, 33, 56, seg(r, .9, 1)); if(r <= 0) sp.push(txS("s6q", F.X(60), F.Y(20), "?", { fs:u * 2, c:COL.unk, fix:true, z:4 }));
      return;
    }
    const sp4 = B.v, lane = (v, d, lab, o) => { sp.push(rawS("ln" + v, laneS(F, v, d, { w:wl, dn:0 }), { z:1, o:o == null ? 1 : o })); if(lab) sp.push(txS("lb" + v, F.X(v), Math.max(F.Y(d) - u * .45, F.y + u * .4), lab, { fs:Math.min(u * 1.08, 20 * F.sx * .92 / txW(lab, 1)), c:"#9a3412", fix:true, z:4, o:o == null ? 1 : o })); };
    if(live){
      const P = L.wet ? pw : p, y = valQ(P, L.v), y2 = valQ(P, L.v + 10); parS(sp, "cv", F, P, L.wet ? COL.waterD : CT, { a:0, sw:lw() * 1.1 }); parS(sp, "cg", F, L.wet ? p : pw, COL.soft, { a:0, sw:lw() * .7, dash:"7 6" });
      sp.push(rawS("lnL", laneS(F, L.v, y, { w:wl, c:"#0ea5e9" }), { z:1 })); if(L.v <= 100){ sp.push(lnS("d0", F.P([L.v, y]), F.P([L.v + 10, y]), CS, { sw:2.2, dash:"5 4", z:3 }), lnS("d1", F.P([L.v + 10, y]), F.P([L.v + 10, y2]), CS, { sw:3.2, z:3 }), dotS("d2", F.P([L.v + 10, y2]), CS, u * .3, { z:4 }), txS("d3", F.X(L.v + 10) + u * .4, F.Y((y + y2) / 2) + u * .35, `+ ${vs(y2 - y, 0)} m`, { a:"start", fs:u * 1.05, c:"#9a3412", z:4, pri:5, alts:[{ x:F.X(L.v + 10) + u * .4, y:F.Y(y) + u * 1.1 }] })); }
      sp.push(dotS("dm", F.P([L.v, y]), L.wet ? COL.waterD : CT, u * .4, { z:4 })); pillS(sp, "tm", F.X(L.v), F.B + u * 1.2, `${vs(L.v)} km/h`, "#0369a1"); return;
    }
    if(id === "card" || id === "first"){ const d = k === 0 ? 10 : brakeD(40, 10, seg(e, .1, .9) * .4); lane(40, d, e > .92 || k === 0 ? "10 m" : ""); }
    else if(id === "pred"){ lane(40, 10, "10 m"); sp.push(rawS("ln80", laneS(F, 80, 0, { w:wl }), { z:1 }), txS("q80", F.X(80), F.Y(24), "?", { fs:u * 2.2, c:COL.unk, fix:true, z:4 })); }
    else { const t = id === "show" ? seg(e, .06, .94) : 1; sp4.forEach((v, i) => { const D = B.dry[i], d = id === "show" ? brakeD(v, D, t) : D; lane(v, d, id === "wet" ? "" : t >= v / 100 - .001 ? `${D} m` : ""); }); }
    if(atS(k, "fit")){ const r = id === "fit" ? rv(k, "fit") : 1; if(r > 0) parS(sp, "cv", F, p, CT, { a:0, b:lerp(0, 114, ease(r)), sw:lw() * 1.1, z:3 }); }
    if(id === "fifty"){ const r = rv(k, "fifty"); sp.push(rawS("ln50", laneS(F, 50, 16 * r, { w:wl }), { z:1 })); if(r > 0) sp.push(dotS("p50", F.P([50, 16]), COL.ans, u * .4, { o:seg(r, .8, 1), z:4 }), txS("t50", F.X(50) - u * .55, F.Y(16) - u * .55, "16 m", { a:"end", fs:u * 1.08, c:COL.ans, fix:true, o:seg(r, .8, 1), z:4 })); else sp.push(txS("q50", F.X(50), F.Y(16), "?", { fs:u * 1.9, c:COL.unk, fix:true, z:4 })); }
    if(id === "wet"){ const r = rv(k, "wet"); B.v.forEach((v, i) => sp.push(dotS("wd" + v, F.P([v, B.wet[i]]), COL.water, u * .38, { o:seg(e, .3 + i * .12, .45 + i * .12), z:4 }))); if(e > .9) sp.push(txS("wt", F.X(100) - u * .5, F.Y(85) - u * .5, "wet: 85 m", { a:"end", cls:"ui", fs:u, c:COL.waterD, fix:true, z:4, o:seg(e, .9, 1) })); ["dry:", "64 m"].forEach((t, i) => sp.push(txS("wd" + t, F.X(100) + wl / 2 + u * .35, F.Y(64) + u * (1.9 + i * 1.2), t, { a:"start", cls:"ui", fs:u, c:CT, fix:true, z:4 }))); if(r > 0) parS(sp, "cw", F, pw, COL.waterD, { a:0, b:lerp(0, 114, ease(r)), sw:lw() * 1.1, z:3 }); }
  }

  /* ---------------- a falling ball ---------------- */
  function scDrop(sp, k){
    const q = S.q, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, h = live ? L.h : q.h, T = Math.sqrt(h / 5), P = QD(-5, h), V = t => Math.max(0, valQ(P, t)), b = boxAt(k), sw = clamp(b.w * .3, u * 7, u * 13), l0 = leftM([140], v => vs(v), "d"), F = plotAt(k, { x0:0, x1:(live ? Math.max(T, 5) : T) + .55, y0:0, y1:h * 1.1 }, { l:sw + l0, top:2.3, bot:live ? 4.7 : 3 }); G.F = F;
    const bx = b.x + sw * .52, t = k === 0 ? 0 : live ? L.t : id === "one" ? seg(e, .1, .95) : id === "pred" ? 1 : id === "fall" ? 1 + (T - 1) * seg(e, .05, .97) : T, r = u * .55, gr = F.B;
    axB(sp, F, { xt:"Time (seconds)", yt:"Height (m)", ytx:F.x - l0 + u * .4, vg:false, xs:[1], xty:live ? u * 1.75 : 0 });
    /* the tower, its ledge, and the ground */
    const x0 = b.x + u * .2, x1 = bx - u * 1.1, y1 = F.Y(h); let w = ""; for(let y = y1 + u * 1.4; y < gr - u * .8; y += u * 1.7) for(let x = x0 + u * .5; x < x1 - u * .7; x += u * 1.15) w += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(u * .55)}" height="${f1(u * .8)}" rx="1.500" fill="#cbd5e1"/>`;
    sp.push(rawS("tw", `<rect x="${f1(x0)}" y="${f1(y1)}" width="${f1(x1 - x0)}" height="${f1(gr - y1)}" fill="#e2e8f0"/>${w}<path d="M${f1(x0 - u * .1)} ${f1(y1)}H${f1(bx - r - 1)}" stroke="#475569" stroke-width="${f1(u * .28)}" stroke-linecap="round"/><path d="M${f1(b.x)} ${f1(gr)}H${f1(b.x + sw)}" stroke="#65a30d" stroke-width="${f1(u * .32)}" stroke-linecap="round"/>`, { z:1 }));
    const ball = (y, o, c) => `<circle cx="${f1(bx)}" cy="${f1(F.Y(y) - (y <= .001 ? r : 0))}" r="${f1(r)}" fill="${c || "#f97316"}" stroke="#fff" stroke-width="1.500" opacity="${o}"/>`; let g = ""; const n = Math.floor(t + 1e-6); for(let i = 0; i <= n; i++) if(Math.abs(i - t) > 1e-6) g += ball(V(i), .38); g += ball(V(t), 1);
    sp.push(rawS("bl", g, { z:3 })); const y = V(t); sp.push(lnS("hz", [bx + r, F.Y(y)], [F.X(t), F.Y(y)], "#f97316", { sw:1.8, dash:"4 5", o:.75, z:2 }));
    if(!live){ for(let i = 1; i <= n; i++){ const ya = F.Y(V(i - 1)), yb = F.Y(V(i)), xx = bx + r + u * .8; if(yb - ya > u * .9) sp.push(linS("dr" + i, [xx, ya], [xx, yb], CS, { sw:2.2, z:3 }), txS("dt" + i, xx + u * .4, (ya + yb) / 2 + u * .36, `${vs(5 * (2 * i - 1))} m`, { a:"start", fs:Math.min(u * 1.02, (b.x + sw - xx - u * .3) / txW("35 m", 1)), c:"#9a3412", fix:true, z:4 })); } if(id === "pred") sp.push(txS("dq", bx + r + u * 1.2, F.Y((V(1) + V(2)) / 2) + u * .5, "?", { fs:u * 1.8, c:COL.unk, fix:true, z:4 })); }
    for(let i = 0; i <= n; i++) sp.push(dotS("gd" + i, F.P([i, V(i)]), "#f97316", u * .36, { z:4 })); if(t > n) sp.push(dotS("gm", F.P([t, y]), "#f97316", u * .36, { z:4 }));
    const iG = IDX.graph, eG = live ? 1 : k > iG ? 1 : k === iG ? ease(seg(e, .05, .95)) : 0; if(eG > 0) parS(sp, "cv", F, P, CT, { a:0, b:lerp(0, T, eG), sw:lw() * 1.1 });
    if(!live && (k <= (IDX.fall || 0) || id === "graph")) for(let i = 0; i <= n; i++) if(F.B - F.Y(V(i)) > u * 1.4) sp.push(txS("gv" + i, F.X(i) + u * .55, F.Y(V(i)) - u * .35, vs(V(i)), { a:"start", fs:u * 1.02, c:COL.line, fix:true, z:4 }));
    if(id === "ground"){ const o = rv(k, "ground"); sp.push(txS("gq", F.X(T) - u * 1.15, F.B - u * .55, o > 0 ? `(${vs(T)}, 0)` : "?", { a:"end", fs:u * (o > 0 ? 1.1 : 1.8), c:o > 0 ? COL.ans : COL.unk, fix:true, z:4 })); if(o > 0) sp.push(dotS("gg", F.P([T, 0]), COL.ans, u * (.36 + .12 * o), { z:4 })); }
    if(live){ sp.push(lnS("lv", [F.X(t), F.B], [F.X(t), F.Y(y)], COL.soft, { sw:2, dash:"5 5", z:1 })); pillS(sp, "tm", F.X(t), F.B + u * 1.2, `${vs(t, 1)} s`, "#c2410c"); }
  }

  /* ---------------- over the fence, and the bridge: the picture is the graph ---------------- */
  function picF(k, W, ay){ return planeF(boxAt(k), Object.assign({ ay }, W)); }
  /* the axes, once they have been chosen; before that, the places they could go */
  function axesIn(sp, k, F, C, o){
    const u = G.u, r = isS(k, "axes") ? rv(k, "axes") : atS(k, "axes") ? 1 : 0;
    if(isS(k, "axes") && r < 1) C.forEach((x, i) => sp.push(lnS("cx" + i, [F.X(x), F.y + u * .6], [F.X(x), F.B - u * .4], COL.unk, { sw:2.6, dash:"8 7", o:(1 - r) * .85, z:2 })));
    if(r > 0) planeS(sp, F, { o:r, paper:"rgba(255,255,255,0)", grid:"rgba(148,163,184,.28)", min:o && o.min || 1 }); return r;
  }
  const dimS = (sp, key, p, q, t, o) => { const u = G.u; o = o || {}; sp.push(linS(key, p, q, COL.line, { h0:true, sw:2.2, z:3, o:o.o })); sp.push(txS(key + "t", (p[0] + q[0]) / 2 + (o.dx || 0), (p[1] + q[1]) / 2 + (o.dy || 0), t, { a:o.a || "middle", fs:u * 1.05, c:COL.ink, bg:"#fff", own:true, fix:true, z:4, o:o.o })); };
  function scThrow(sp, k){
    const q = S.q, R = S.R, a = R.a, p = R.p, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, Rr = R.R, F = picF(k, { x0:-Rr * 1.24, x1:Rr * 1.24, y0:-p.c * .3, y1:p.c * 1.3 }, .34); boxRc(k); G.F = F;
    sp.push(rawS("sky", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#f0f9ff"/><path d="M${f1(F.x)} ${f1(F.Y(0))}H${f1(F.R)}V${f1(F.B - u * .5)}q0 ${f1(u * .5)} ${f1(-u * .5)} ${f1(u * .5)}H${f1(F.x + u * .5)}q${f1(-u * .5)} 0 ${f1(-u * .5)} ${f1(-u * .5)}z" fill="#dcfce7"/><path d="M${f1(F.x)} ${f1(F.Y(0))}H${f1(F.R)}" stroke="#65a30d" stroke-width="3"/>`, { z:0 }));
    const wx = live ? L.x : R.wx, wh = live ? L.h : R.wh, r = axesIn(sp, k, F, [0, R.wx, Rr]), X = F.X(wx), Y0 = F.Y(0), Y1 = F.Y(wh), on = k > 0;
    /* the fence comes up when it is needed: until then there is nothing in the way */
    if(live || id === "clear") sp.push(((Y1, wh) => rawS("ob", a.thing === "tree" ? `<rect x="${f1(X - F.s * wh * .035)}" y="${f1(lerp(Y0, Y1, .42))}" width="${f1(F.s * wh * .07)}" height="${f1((Y0 - Y1) * .42)}" fill="#92400e"/><path d="M${f1(X)} ${f1(Y1)}q${f1(F.s * wh * .3)} ${f1(F.s * wh * .1)} ${f1(F.s * wh * .27)} ${f1(F.s * wh * .4)}q0 ${f1(F.s * wh * .28)} ${f1(-F.s * wh * .27)} ${f1(F.s * wh * .28)}q${f1(-F.s * wh * .27)} 0 ${f1(-F.s * wh * .27)} ${f1(-F.s * wh * .28)}q${f1(-F.s * wh * .03)} ${f1(-F.s * wh * .3)} ${f1(F.s * wh * .27)} ${f1(-F.s * wh * .4)}z" fill="#4ade80" stroke="#15803d" stroke-width="2"/>` : `<path d="M${f1(X)} ${f1(Y0)}V${f1(Y1)}" stroke="#92400e" stroke-width="${f1(Math.max(5, u * .5))}"/><path d="M${f1(X)} ${f1(Y0)}V${f1(Y1)}" stroke="#d97706" stroke-width="${f1(Math.max(2, u * .2))}" stroke-dasharray="${f1(u * .5)} ${f1(u * .16)}"/>`, { z:1, fi:[0, .12] }))(...(g => [lerp(Y0, Y1, g), wh * g])(live ? 1 : Math.max(.02, ease(seg(e, .02, .62))))));
    const t = k === 0 ? 1 : id === "path" ? seg(e, .06, .96) : 1, xe = lerp(-Rr, Rr, t); parS(sp, "cv", F, p, CT, { a:-Rr, b:xe, sw:lw() * 1.1, dash:id === "path" || k === 0 ? "2 9" : null }); if(id === "path" || k === 0) sp.push(dotS("bal", F.P([xe, valQ(p, xe)]), "#f97316", u * .55, { z:4 }));
    if(on && !atS(k, "axes") || isS(k, "axes") && r < 1){ const o = id === "path" ? seg(e, .9, 1) : 1 - r; dimS(sp, "d1", F.P([0, 0]), F.P([0, p.c]), `${vs(p.c)} m`, { o, dx:u * 1.5 }); dimS(sp, "d2", [F.X(-Rr), Y0 + u * 1.1], [F.X(Rr), Y0 + u * 1.1], `${vs(2 * Rr)} m`, { o, dy:u * .35 }); }
    if(r > .5 && !live){ pt(sp, "vx", F, 0, p.c, `(0, ${vs(p.c)})`, CC2, { off:[1, -1], o:r }); if(atS(k, "one")) pt(sp, "lx", F, Rr, 0, `(${Rr}, 0)`, CK, { off:[1, -1] }); }
    if(isS(k, "one") && rv(k, "one") > .5 || k > (IDX.one || 1e9)) sp.push(txS("eq", F.x + u * .8, F.y + u * 1.7, eqQT(p, { col:true }), { a:"start", fs:u * 1.25, c:CT, fix:true, z:4 }));
    if(id === "clear" || live){
      const y = valQ(p, wx), o = live ? 1 : rv(k, "clear"), over = y > wh + 1e-9; if(o <= 0) sp.push(lnS("fl", [X, Y1], [X, F.y + u * .5], COL.unk, { sw:2.4, dash:"7 6", z:2 }), txS("fq", X + u * .8, F.Y(Math.max(y, wh)) - u * .8, "?", { fs:u * 1.8, c:COL.unk, fix:true, z:4 }));
      else { sp.push(lnS("fl", [X, Y0], [X, F.Y(y)], over ? COL.ans : COL.red, { sw:2.6, dash:"6 5", o, z:3 })); pt(sp, "fp", F, wx, y, `(${vs(wx)}, ${vs(y)})`, over ? COL.ans : COL.red, { o, off:[wx < 0 ? -1 : 1, -1], pri:9, gap:live ? u * .75 : 0 }); if(live) sp.push(hdlS("hf", [X, Y1], CS)); }
    }
  }
  function scBridge(sp, k){
    const q = S.q, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, T = live ? L.T : q.T, { L:N, c } = q, p = live ? QD((T - c) / (N * N), c, { dec:true }) : S.R.p, top = live ? N * .8 : q.T, F = picF(k, { x0:-N * 1.2, x1:N * 1.2, y0:-Math.max(q.T * .3, N * .2), y1:top * 1.22 + 1 }, .5), x0 = N / 2, Y = y => F.Y(y); boxRc(k); G.F = F;
    sp.push(rawS("sky", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#f0f9ff"/><path d="M${f1(F.x)} ${f1(Y(-q.T * .2))}q${f1(F.w / 8)} ${f1(-u * .5)} ${f1(F.w / 4)} 0t${f1(F.w / 4)} 0t${f1(F.w / 4)} 0t${f1(F.w / 4)} 0V${f1(F.B - u * .5)}q0 ${f1(u * .5)} ${f1(-u * .5)} ${f1(u * .5)}H${f1(F.x + u * .5)}q${f1(-u * .5)} 0 ${f1(-u * .5)} ${f1(-u * .5)}z" fill="#bae6fd"/>`, { z:0 }));
    const r = axesIn(sp, k, F, [0, -N, N]), t = id === "path" && k > 0 ? seg(e, .05, .5) : 1, tw = Math.max(5, F.s * .55); let h = ""; [-N, N].forEach(x => { sp.push(rawS("hd" + x, "", { hide:{ x0:F.X(x) - tw, x1:F.X(x) + tw, y0:Y(0), y1:Y(0) + u * 2 } })); h += `<rect x="${f1(F.X(x) - tw / 2)}" y="${f1(Y(T) - u * .3)}" width="${f1(tw)}" height="${f1(Y(-q.T * .24) - Y(T) + u * .3)}" fill="#94a3b8" stroke="#64748b" stroke-width="1.500"/>`; });
    h += `<rect x="${f1(F.x + 2)}" y="${f1(Y(0) - u * .14)}" width="${f1(F.w - 4)}" height="${f1(u * .42)}" fill="#475569"/>`; sp.push(rawS("tws", h, { z:1 }));
    parS(sp, "cv", F, p, CT, { a:-N, b:N, sw:lw() * 1.15 }); const st = N / 10; let g = ""; for(let i = -9; i <= 9; i++){ const x = i * st, o = id === "path" && k > 0 ? seg(e, .45 + Math.abs(i) * .04, .55 + Math.abs(i) * .04) : 1; if(o > 0) g += `<path d="M${f1(F.X(x))} ${f1(Y(0))}V${f1(lerp(Y(0), Y(valQ(p, x)), o))}" stroke="#64748b" stroke-width="1.700"/>`; } sp.push(rawS("hg", g, { z:1 }));
    if(k > 0 && !live && r < 1){ const o = id === "path" ? seg(e, .9, 1) : 1 - r; dimS(sp, "d1", [F.X(N) - u * 1.3, Y(0)], [F.X(N) - u * 1.3, Y(T)], `${vs(T)} m`, { o }); dimS(sp, "d2", [F.X(-N), Y(0) + u * 1.5], [F.X(N), Y(0) + u * 1.5], `${vs(2 * N)} m`, { o, dy:u * .35 }); sp.push(txS("d3", F.X(0), Y(c) - u * .9, `${vs(c)} m`, { fs:u * 1.05, c:COL.ink, bg:"#fff", own:true, fix:true, o, z:4 })); }
    if(r > .5 && !live){ pt(sp, "vx", F, 0, c, `(0, ${vs(c)})`, CC2, { off:[0, -1], o:r }); if(atS(k, "one")) pt(sp, "lx", F, N, T, `(${N}, ${vs(T)})`, CK, { off:[1, -1] }); }
    if(isS(k, "one") && rv(k, "one") > .5 || k > (IDX.one || 1e9)) sp.push(txS("eq", F.x + u * .8, F.y + u * 1.7, eqQT(p, { col:true }), { a:"start", fs:u * 1.25, c:CT, fix:true, z:4 }));
    const mk = (key, x, c1, words, o) => { const y = valQ(p, x); sp.push(lnS(key, F.P([x, 0]), F.P([x, y]), c1, { sw:Math.max(4, u * .3), o, z:3 })); if(words) sp.push(txS(key + "t", F.X(x) + (x > 0 ? u * .3 : x < 0 ? -u * .3 : 0), Y(y) - u * .95, words, { a:x > 0 ? "end" : x < 0 ? "start" : "middle", fs:u * 1.1, c:c1, fix:true, o, z:4 })); };
    if(id === "hang"){ const o = rv(k, "hang"); mk("h1", x0, o > 0 ? COL.ans : COL.unk, o > 0 ? `${vs(valQ(p, x0))} m` : "?", 1); }
    if(id === "two"){ const o = rv(k, "two"); mk("h1", x0, COL.ans, `${vs(valQ(p, x0))} m`, 1); if(o > 0) mk("h2", -x0, COL.ans, `${vs(valQ(p, x0))} m`, o); }
    if(live){ mk("h1", L.x, COL.ans, `${vs(valQ(p, L.x))} m`, 1); if(Math.abs(L.x) > 1e-9) mk("h2", -L.x, "#86efac", "", 1); sp.push(hdlS("hb", F.P([L.x, 0]), CS)); }
  }

  /* ---------------- which picture ---------------- */
  function sceneRaw(k){
    const sp = [], q = S.q, id = idAt(k); G.hits = [];
    if(q.tab === 1){ if(id === "bars" || id === "kind" || id === "gaps" || id === "rule" || id === "live") scCols(sp, k); else scSq(sp, k); }
    else if(q.tab === 2) scBoth(sp, k); else if(q.tab === 3) scStretch(sp, k); else if(q.tab === 4) scLift(sp, k);
    else ({ brakes:scBrakes, drop:scDrop, throw:scThrow, bridge:scBridge })[q.kind](sp, k);
    return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const COMES = {
    tbl:["Times Table Chart", TL("stage-3/number/timestable-chart"), "the diagonal"], vis:["Visual Patterns", TL("stage-4/algebra/visual-patterns"), ""], back:["Two Ways Back", TL("stage-4/algebra/two-ways-back"), "from the area to x"], zero:["Zero Product", TL("stage-5/algebra/zero-product"), ""], comp:["Complete the Square", TL("stage-5/algebra/complete-the-square"), ""], meet:["Where the Two Sides Meet", TL("stage-5/algebra/where-the-two-sides-meet"), ""],
    same:["Same Shape, Any Size", TL("stage-5/measurement-space/same-shape-any-size"), ""], start:["Start and Step", TL("stage-5/algebra/start-and-step"), ""], add:["Add or Multiply?", TL("stage-5/algebra/add-or-multiply"), ""], walk:["Walk the Graph", TL("stage-5/algebra/walk-the-graph"), ""], two:["Two Variables", TL("stage-5/statistics-probability/two-variables"), "stopping distances"]
  };
  const rnd1 = (v, s) => r6(Math.round(v / s) * s);

  /* ---------------- what is on the live step ---------------- */
  const x2 = k => Math.min(2, Math.floor(Math.sqrt(9 / Math.abs(k)) * 2) / 2);
  function needLive(){
    if(S.live) return S.live; const q = S.q;
    return S.live = q.tab === 1 ? { x:5, k:q.k, c:q.c } : q.tab === 2 ? { x:x2(q.k), k:q.k, f:q.k < 0 ? 1 : 0, s:2, a:2, lo:2, hi:2, z:0 } : q.tab === 3 ? (q.kind === "find" ? { k:1, g:newT(1, q.k), n:0 } : { k:q.k, g:null, n:0, q:sqsR(q.k) / 2, ql:sqsR(q.k) / 2, qh:sqsR(q.k) / 2 }) : q.tab === 4 ? { k:q.k, c:q.c, ch:0, won:0 }
      : { brakes:() => ({ v:50, wet:false }), drop:() => ({ t:1.5, h:q.h }), throw:() => ({ x:S.R.wx, h:S.R.wh }), bridge:() => ({ x:q.L / 2, T:q.T }) }[q.kind]();
  }
  const newT = (k, was) => { const A = [3, 2, 1.5, .5, .25, -.25, -.5, -1, -1.5, -2, -3].filter(v => v !== k && v !== was); return pick(A); };
  /* the challenges on tab 4 */
  const at0 = (P, v) => P.k !== 0 && feat(P).n === 2 && Math.abs(feat(P).xi[1] - v) < 1e-6;
  const CHAL = [
    ["Make it cross the x-axis at 3 and −3.", P => at0(P, 3)], ["Make it miss the x-axis, with its vertex below it.", P => P.k < 0 && P.c < 0], ["Make it touch the x-axis exactly once.", P => P.k !== 0 && P.c === 0],
    ["Give it a y-intercept of 4, and make it open downwards.", P => P.k < 0 && P.c === 4], ["Make it cross at 2 and −2, with its vertex above the axis.", P => at0(P, 2) && P.c > 0], ["Put its vertex at (0, 3) and make it go through (1, 5).", P => P.k === 2 && P.c === 3]
  ];

  /* ---------------- the cards ---------------- */
  function growCard(){
    const L = needLive(), P = QD(L.k, L.c), x = Math.round(L.x), y = valQ(P, x), odd = Array.from({ length:x }, (_, i) => 2 * i + 1), t = x > 5 ? `1 + 3 + 5 + … + ${2 * x - 1}` : odd.join(" + "), d = valQ(P, x + 1) - y;
    return `${tiles([tile("tiles wide", vs(x)), tile(L.k === 1 && !L.c ? "tiles" : "tiles in all", vs(y), "cT")])}${x > 1 ? `<div class="eqLine nw">${t} = ${x * x} = ${GR(`${x}<sup>2</sup>`)}</div>` : ""}${vsay(`One tile wider: ${O(`+ ${vs(d)}`)}.${L.k > 1 ? ` That is ${L.k} × ${2 * x + 1}.` : ""}${L.c ? ` The path is still ${L.c}.` : ""}`)}${stepr("k", "squares", vs(Math.round(L.k)), L.k <= 1, L.k >= 3)}${stepr("c", "tiles in the path", vs(Math.round(L.c)), L.c <= 0, L.c >= 9)}<div class="ovBtns">${gBtn}</div>${met(COMES.tbl, COMES.vis)}`;
  }
  /* the square: x is s on the first step and a on the area's step; lo and hi are how far the dot has drawn; z how many times the axes have made room */
  function sqrCard(){
    const L = needLive(), x = rnd1(L.s, .1), a = Math.abs(x);
    return `<div class="vHead">${EQ(`${x_} = ${vs(x)}`)}</div>${tiles([tile("side", vs(a), "cStep"), tile("area", nA(x), "cT")])}${vsay(!x ? "No square here: the side is 0, and so is the area." : x < 0 ? `${x_} is less than 0, but the side is a length: how far ${x_} is from 0.` : `The side is how far ${x_} is from 0. The area is ${vs(a)} × ${vs(a)}.`)}<div class="ovBtns">${chip("sqm", 1, "The other side of 0", "", !x)}</div>`.replace('class="vSay', 'class="vFix vSay');
  }
  function areaCard(){
    const L = needLive(), x = rnd1(L.a, .1), z = Math.round(L.z), R = RZ(z), at = Math.abs(x) >= R - 1e-6, both = L.lo < -1.4 && L.hi > 1.4;
    return `<div class="vHead">${EQ(`${x_} = ${vs(x)}`)}</div>${tiles([tile("side", vs(Math.abs(x)), "cStep"), tile("area", nA(x), "cT")])}${vsay(at && z < 2 && S.drag ? "Let go to see further." : !both ? "The dot leaves a line behind it. Go to both sides of 0." : z < 2 ? `Does it ever go straight up? Go to the edge and look.` : `At ${x_} = 10 there is still a square: 10 by 10. The curve is steep, but it never goes straight up.`, "ask")}<div class="ovBtns">${chip("sld", 1, "Slide it along", " go")}${chip("zm", z < 2 ? 1 : -1, z < 2 ? "Zoom out" : "Zoom in")}</div>`.replace('class="vSay', 'class="vFix vSay');
  }
  function bothCard(){
    const L = needLive(), P = QD(L.k, 0), a = Math.abs(L.x), y = valQ(P, a);
    return `<div class="bigN sm">${eqQH(P, { col:true })}</div>${tiles([tile("your point", `(${mxT(L.x)}, ${mxT(y)})`, "cT"), tile("its partner", a ? `(${mxT(-L.x)}, ${mxT(y)})` : "none", "cStep")])}${vsay(a ? `The height is ${mxT(y)} at two places: ${x_} = ${mxT(a)} and ${x_} = ${mxT(-a)}.` : `This is the vertex. It is on the axis of symmetry, so it has no partner.`, a ? "" : "good")}<div class="ovBtns">${[1, 2, .5, -1, -2].map(v => chip("base", v, `${k_} = ${gT(v < 0 ? -v : v)}`.replace("= ", v < 0 ? `= ${MINUS}` : "= "), Math.abs(L.k - v) < 1e-9 ? " on" : "")).join("")}${gBtn}</div>${met(COMES.back, COMES.zero, COMES.start)}`;
  }
  function sqsCard(){
    const L = needLive(), K = S.q.k, x = rnd1(L.q, K < 1 ? .2 : .1), v1 = r6(x * x), big = K > 1, both = L.ql < -.6 * sqsR(K) && L.qh > .6 * sqsR(K);
    return `<div class="vHead">${EQ(`${x_} = ${vs(x)}`)}</div>${tiles([tile("one square", vs(v1)), tile(big ? `${K === 2 ? "two" : "three"} squares` : K === .5 ? "half of it" : "a quarter of it", vs(valQ(S.R.p, x), 4), "cT")])}${vsay(both ? `The dashed curve is for one square. At every ${x_}, the new one is ${OF(K)} the height.`.replace("times the height", "times as high").replace("twice the height", "twice as high").replace("of the height", "as high") : `The grey dot is for one square. Where does the other dot go?`, both ? "" : "ask")}<div class="ovBtns">${chip("sld", 1, "Slide it along", " go")}</div>`.replace('class="vSay', 'class="vFix vSay');
  }
  function kCard(){
    const L = needLive(), k = L.k, a = Math.abs(k), P = QD(k, 0), hit = L.g != null && Math.abs(L.g - k) < 1e-9, say = k === 0 ? `Every height is 0. That is a level line, not a parabola.` : `${a === 1 ? `Just as wide as ${BASE()}` : a > 1 ? `Narrower than ${BASE()}: every height is ${mxT(a)} times as big` : `Wider than ${BASE()}: every height is ${mxT(a)} of what it was`}${k < 0 ? ", and upside down" : ""}.`;
    return `<div class="bigN sm">${k === 0 ? EQ(`${y_} = 0`) : eqQH(P, { col:true })}</div>${tiles([tile("1 across from the vertex", `${k < 0 ? "down" : "up"} ${mxT(a)}`, "cTimes"), tile("2 across", `${k < 0 ? "down" : "up"} ${mxT(4 * a)}`, "cTimes")])}${L.g != null ? vsay(hit ? `That’s it ✓ The pink curve is ${eqQH(QD(L.g, 0))}.` : "Look at the height of the pink curve 1 across from the vertex.", hit ? "good" : "ask") : vsay(say)}<div class="ovBtns">${L.g != null ? chip("tgt", 1, hit ? "Another one" : "Skip this one", hit ? " go" : "") + chip("tgt", 0, "Stop") : chip("tgt", 1, "Match a curve") + chip("flip", 1, "Turn it over", "", k === 0)}${gBtn}</div>${met(COMES.same, COMES.meet)}`;
  }
  function liftCard(){
    const L = needLive(), P = QD(L.k, L.c), C = CHAL[L.ch], ok = C && C[1](P);
    return `<div class="bigN sm">${L.k ? eqQH(P, { col:true }) : EQ(`${y_} = ${mxT(L.c)}`)}</div>${featT(P, { short:!G.wide })}${C ? `<div class="chal${ok ? " done" : ""}">${C[0].replace(/x-axis/g, "<i class='lv'>x</i>-axis").replace(/y-intercept/g, "<i class='lv'>y</i>-intercept")}${ok ? " ✓" : ""}</div>` : ""}<div class="ovBtns">${chip("chal", 1, ok ? "Next challenge" : "Another challenge", ok ? " go" : "")}${gBtn}</div>${met(COMES.comp, COMES.zero)}`;
  }
  function brakeCard(){
    const L = needLive(), P = L.wet ? S.R.pw : S.R.p, a = valQ(P, L.v), b = valQ(P, L.v + 10), w = L.wet ? S.R.p : S.R.pw;
    return `${tiles([tile(`at ${vs(L.v)} km/h`, `${vs(a, 0)} m`, "cT"), tile(`at ${vs(L.v + 10)} km/h`, L.v > 100 ? "–" : `${vs(b, 0)} m`, "cStep")])}${vsay(L.v > 100 ? `110 km/h is the highest speed limit in NSW.` : `10 km/h faster: about ${O(`${vs(b - a, 0)} m`)} more.`)}<div class="ovBtns">${chip("wet", 0, "Dry road", L.wet ? "" : " on")}${chip("wet", 1, "Wet road", L.wet ? " on" : "")}${gBtn}</div><div class="met">${L.wet ? "Dry" : "Wet"} road at ${vs(L.v)} km/h: ${vs(valQ(w, L.v), 0)} m. Distances from the curve, fitted to figures from Transport for NSW.</div>${met(COMES.two, COMES.walk)}`;
  }
  function dropCard(){
    const L = needLive(), T = Math.round(Math.sqrt(L.h / 5)), y = Math.max(0, L.h - 5 * L.t * L.t), nx = 5 * (T + 1) * (T + 1);
    return `${tiles([tile(`after ${vs(L.t, 1)} s`, `${vs(y, 1)} m up`, "cStep"), tile("lands after", `${vs(T)} s`, "cT")])}${stepr("h", "starts from", `${vs(L.h)} m`, T <= 1, T >= 5)}${vsay(T < 5 ? `To stay up 1 second longer, start from ${vs(nx)} m: ${O(`${vs(nx - L.h)} m`)} higher.` : `5 seconds is 25 times as high as 1 second: 5<sup>2</sup> = 25.`)}<div class="ovBtns">${gBtn}</div><div class="met">In real life the air slows it down a little.</div>${met(COMES.walk)}`;
  }
  function throwCard(){
    const L = needLive(), a = S.R.a, y = valQ(S.R.p, L.x), g = r6(y - L.h), T = cap(a.thing);
    return `${tiles([tile(`ball at ${vs(L.x)} m`, `${vs(y)} m up`, g >= 0 ? "cG" : "cM"), tile(a.thing, `${vs(L.h)} m high`, "cStep")])}${vsay(g < -1e-9 ? `${T === "Tree" ? "It hits the tree" : "It hits the fence"}: ${vs(-g)} m too low.` : g <= .15 ? `It only just goes over: ${vs(g)} m to spare.` : `It goes over with ${vs(g)} m to spare.`, g >= 0 && g <= .15 ? "good" : g < 0 ? "ask" : "")}<div class="ovBtns">${chip("mir", 1, "The other side", "", L.x === 0)}${gBtn}</div><div class="met">Made-up distances. The wind and the air are left out.</div>${met(COMES.meet)}`;
  }
  function bridgeCard(){
    const L = needLive(), q = S.q, P = QD((L.T - q.c) / (q.L * q.L), q.c, { dec:true }), y = valQ(P, L.x);
    return `${tiles([tile(`at ${vs(L.x)} m`, `${vs(y)} m`, "cG"), tile(`${k_}`, vs(P.k, 4), "cTimes")])}${stepr("T", "towers", `${vs(L.T)} m`, L.T <= q.c + 2, L.T >= Math.floor(q.L * .8))}${vsay(L.x ? `The one at ${vs(-L.x)} m is the same length.` : `The shortest hanger is in the middle.`)}<div class="ovBtns">${gBtn}</div><div class="met">A made-up bridge.</div>${met(COMES.same)}`;
  }

  /* ---------------- on the grapher ---------------- */
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(), n4 = v => +(+v).toPrecision(8), E = (P, i, o) => ["e", `y = ${P.k === 1 ? "" : P.k === -1 ? "-" : n4(P.k)}x^2${P.c ? ` ${P.c < 0 ? "-" : "+"} ${n4(Math.abs(P.c))}` : ""}`, i, 0, o || {}], tb = (f, n) => ({ tb:{ f:String(f), s:"1", n, m:"++" } }), vx = { vx:1 }; let rows, w; const q1 = (X, Y) => ({ x:X * .46, y:Y * .46, a:X * .62, b:Y * .62, q:0 });
    if(q.tab === 1){ rows = [E(QD(L.k, L.c), 3, tb(0, 7))]; w = q1(7, valQ(QD(L.k, L.c), 6) * 1.1); }
    else if(q.tab === 2){ rows = [E(QD(L.k, 0), 3, Object.assign(tb(-3, 7), vx))]; w = { x:0, y:L.k > 0 ? 4 : -4, a:7, b:7 }; }
    else if(q.tab === 3){ rows = [E(QD(1, 0), 1), E(QD(L.k || 1, 0), 3)]; w = { x:0, y:1, a:7, b:7 }; }
    else if(q.tab === 4){ rows = L.k ? [E(QD(L.k, L.c), 3, { vx:1, in:1 })] : [["e", `y = ${n4(L.c)}`, 3, 0, {}]]; w = { x:0, y:0, a:10, b:10 }; }
    else if(q.kind === "brakes"){ rows = [E(S.R.p, 3), E(S.R.pw, 1)]; w = q1(120, 110); }
    else if(q.kind === "drop"){ rows = [E(QD(-5, L.h), 3, tb(0, Math.round(Math.sqrt(L.h / 5)) + 1))]; w = q1(6, L.h * 1.1); }
    else if(q.kind === "throw"){ rows = [E(S.R.p, 3, vx)]; w = { x:0, y:S.R.p.c * .4, a:S.R.R * 1.3, b:S.R.R * 1.3 }; }
    else { const P = QD(r6((L.T - q.c) / (q.L * q.L)), q.c); rows = [E(P, 3, vx)]; w = { x:0, y:L.T * .4, a:q.L * 1.3, b:q.L * 1.3 }; }
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- hands on the board, and the buttons ---------------- */
  const strip = () => S.q.tab === 1 || S.q.kind === "brakes" || S.q.kind === "drop";
  const onStrip = p => { const F = G.F; return F && p[0] > F.x - G.u && p[0] < F.R + G.u * 1.5 && p[1] > F.y - G.u && p[1] < F.B + G.u * 3.6; };
  const MK = () => S.q.tab === 1 ? { key:"x", lo:0, hi:10, st:1 } : S.q.kind === "brakes" ? { key:"v", lo:10, hi:110, st:5 } : { key:"t", lo:0, hi:Math.sqrt(needLive().h / 5), st:.1 };
  const setK = (L, v, lim) => { L.k = r6(clamp(rnd1(v, .25), -(lim || 4), lim || 4)); };
  function handDown(p){
    if(!liveOn()) return false;
    if(sqId()){
      const L = needLive(), Q = G.Q, u = G.u; if(!Q || p[0] < Q.x - u * 2.5 || p[0] > Q.R + u * 2.5 || p[1] > Q.B + u * 3) return false; if(S.go && S.go.to.z != null) L.z = S.go.to.z;
      const at = Q.X(L[SQK[sqId()]]), near = Math.abs(p[0] - at) < 46; S.drag = { k:"hs", d:near ? p[0] - at : 0 }; if(!near) handMove(p); return true;
    }
    if(!strip()){ const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k, dx:p[0] - h.x, dy:p[1] - h.y }; return true; }
    if(!onStrip(p)) return false; const L = needLive(), F = G.F, M = MK(), at = F.X(L[M.key]), near = Math.abs(p[0] - at) < 46; S.drag = { k:"m", d:near ? p[0] - at : 0 }; if(!near) handMove(p); return true;
  }
  function handMove(p){
    const D = S.drag, L = needLive(), F = G.F, q = S.q; if(!D || !F) return; if(D.k === "hs"){ setSq(L, G.Q.ix(p[0] - D.d)); return; } const x = F.ix(p[0] - (D.dx || 0)), y = F.iy(p[1] - (D.dy || 0));
    if(D.k === "m"){ const M = MK(); L[M.key] = r6(clamp(rnd1(F.ix(p[0] - D.d), M.st), M.lo, M.hi)); return; }
    if(D.k === "hx"){ const lim = Math.min(4, Math.sqrt(9.8 / Math.abs(L.k))); L.x = r6(clamp(rnd1(x, .5), -Math.floor(lim * 2) / 2, Math.floor(lim * 2) / 2)); }
    else if(D.k === "hk") setK(L, y - (q.tab === 4 ? L.c : 0)); else if(D.k === "hc") L.c = r6(clamp(rnd1(y, .5), ...cLim(q)));
    else if(D.k === "hf"){ const R = S.R; L.x = r6(clamp(rnd1(x, R.R > 9 ? 1 : .5), -R.R, R.R)); L.h = r6(clamp(rnd1(y, R.R > 9 ? .5 : .1), .5, R.p.c * 1.15)); }
    else if(D.k === "hb") L.x = r6(clamp(rnd1(x, q.L / 10), -q.L * .9, q.L * .9));
  }
  /* tenths (fifths for ½x² and ¼x², so the areas stop at two decimal places), with whole numbers easy to hit */
  function setSq(L, v){ const id = sqId(), R = limQ(), w = Math.round(v), n = id === "sqs" && S.q.k < 1 ? 5 : 10, x = r6(clamp(Math.abs(v - w) < .13 ? w : Math.round(v * n) / n, -R, R)) || 0; L[SQK[id]] = x; markQ(L); }
  const markQ = L => { if(sqId() === "area"){ L.lo = Math.min(L.lo, L.a); L.hi = Math.max(L.hi, L.a); } else if(sqId() === "sqs"){ L.ql = Math.min(L.ql, L.q); L.qh = Math.max(L.qh, L.q); } };
  /* the axes never change under the hand: they make room when it lets go at the edge */
  const roomQ = () => { const L = needLive(), z = Math.round(L.z); if(sqId() === "area" && z < 2 && Math.abs(L.a) >= RZ(z) - 1e-6){ goLive({ z:z + 1 }, 1100); return true; } return false; };
  function handUp(){ if(S.drag && S.drag.k === "hs") roomQ(); }
  const handOver = p => !liveOn() ? "" : sqId() ? (G.Q && p[0] > G.Q.x - G.u * 2.5 && p[0] < G.Q.R + G.u * 2.5 && p[1] < G.Q.B + G.u * 3 ? "grab" : "") : strip() ? (onStrip(p) ? "grab" : "") : hitHandle(p) ? "grab" : "";
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, d = +v;
    if(act === "sqm"){ goLive({ s:-L.s }, 900); return; } if(act === "zm"){ const z = clamp(Math.round(L.z) + (d > 0 ? 1 : -2), 0, 2), R = RZ(z); goLive({ z, a:clamp(L.a, -R, R) }, 1100); return; }
    if(act === "sld"){ const R = limQ(), K = SQK[sqId()]; goLive({ [K]:-R }, 500 + 900 * Math.abs(L[K] + R) / R, () => { markQ(L); goLive({ [K]:R }, 3400, () => { markQ(L); draw(); }); }); return; }
    if(act === "k"){ goLive({ k:clamp(Math.round(L.k) + d, 1, 3) }, 420); return; } if(act === "c"){ goLive({ c:clamp(Math.round(L.c) + d, 0, 9) }, 420); return; }
    if(act === "base"){ const x = Math.sign(L.x) * Math.min(Math.abs(L.x), Math.floor(Math.sqrt(9.8 / Math.abs(d)) * 2) / 2); goLive({ k:d, x, f:d < 0 ? 1 : 0 }, 800); return; }
    if(act === "flip"){ goLive({ k:-L.k }, 900); return; }
    if(act === "tgt"){ L.g = d ? newT(L.k, L.g) : null; }
    else if(act === "chal"){ L.ch = (L.ch + 1) % CHAL.length; }
    else if(act === "wet") L.wet = !!d;
    else if(act === "h"){ const T = clamp(Math.round(Math.sqrt(L.h / 5)) + d, 1, 5); goLive({ h:5 * T * T, t:Math.min(L.t, T) }, 500); return; }
    else if(act === "T"){ goLive({ T:clamp(L.T + d, q.c + 2, Math.floor(q.L * .8)) }, 420); return; }
    else if(act === "mir"){ goLive({ x:-L.x }, 800); return; }
    else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(), q = S.q;
    if(sqId()){ S.go = null; const w = L[SQK[sqId()]]; if(!(Math.sign(w) === d && roomQ())) { const n = sqId() === "sqs" && q.k < 1 ? 1 : 2; setSq(L, Math.round((w + d / n) * n) / n); } draw(); return true; }
    if(strip()){ const M = MK(); L[M.key] = r6(clamp(L[M.key] + d * M.st, M.lo, M.hi)); } else if(q.tab === 2){ S.drag = { k:"hx" }; const F = G.F; handMove([F.X(L.x + d * .5), F.Y(0)]); S.drag = null; } else if(q.tab === 3) setK(L, L.k + d * .25); else if(q.tab === 4) L.c = r6(clamp(L.c + d * .5, ...cLim(q))); else if(q.kind === "throw") L.x = r6(clamp(L.x + d * (S.R.R > 9 ? 1 : .5), -S.R.R, S.R.R)); else L.x = r6(clamp(L.x + d * q.L / 10, -q.L * .9, q.L * .9)); draw(); return true;
  }

  /* ---------------- the question card ---------------- */
  /* 1, 2 and 3 tiles wide, side by side; the last border of each is orange */
  function figSq(k, c){ const s = 20, g = 26; let x = 8, h = ""; [1, 2, 3].forEach(n => { if(c){ h += Array.from({ length:c }, (_, i) => `<rect x="${x + i * 11}" y="${84 - 11}" width="11" height="11" fill="${TILE.start}" stroke="#fff"/>`).join(""); x += c * 11 + 3; } for(let i = 0; i < k; i++){ h += tilesS({ x, y:84, s, n, hi:n > 1 ? n : 0 }); x += n * s + (i < k - 1 ? 6 : 0); } x += g; }); return `<svg class="qFig" viewBox="0 0 ${x - g + 8} 94" role="img" aria-label="Squares 1, 2 and 3 tiles wide" style="max-height:150px">${h}</svg>`; }
  /* a square on a number line, from 0 to x */
  function figLine(){ const X = v => 130 + v * 24, Y = 90; let t = "", g = ""; for(let i = -4; i <= 4; i++) t += `M${X(i)} ${Y - (i ? 4 : 8)}V${Y + (i ? 4 : 8)}`; for(let i = 1; i < 3; i++) g += `M${X(i)} ${Y}v-72M${X(0)} ${Y - 24 * i}h72`; return `<svg class="qFig" viewBox="0 0 260 120" role="img" aria-label="A square on a number line, from 0 to x" style="max-height:170px"><rect x="${X(0)}" y="${Y - 72}" width="72" height="72" fill="#ccfbf1" stroke="${CT}" stroke-width="2.400"/><path d="${g}" stroke="${CT}" stroke-opacity=".32" fill="none"/><path d="M${X(3)} ${Y}v-72" stroke="${CS}" stroke-width="3.600"/><path d="M12 ${Y}H248${t}" stroke="#334155" stroke-width="2.200" fill="none" stroke-linecap="round"/><g font-family="var(--mathFont)" font-weight="700" font-size="17" text-anchor="middle" fill="#334155"><text x="${X(0)}" y="${Y + 25}">0</text><text x="${X(3)}" y="${Y + 25}" font-style="italic">x</text></g></svg>`; }
  /* each story has its own picture in the corner of its card */
  const ICS = { brakes:'<path d="M4 16v-4l2-5h12l2 5v4z"/><path d="M4 12h16M7 16v2.500M17 16v2.500"/><circle cx="7.500" cy="14" r=".6" fill="currentColor"/><circle cx="16.500" cy="14" r=".6" fill="currentColor"/>', drop:'<path d="M3 3h8"/><circle cx="14" cy="6" r="1.300" opacity=".5"/><circle cx="14" cy="10.500" r="1.300" opacity=".7"/><circle cx="14" cy="18" r="2.600" fill="currentColor"/><path d="M3 21.500h18"/>', throw:'<path d="M2 20C6 4 15 4 19 20" stroke-dasharray="2.800 2.600"/><circle cx="10.500" cy="8" r="2.300" fill="currentColor"/><path d="M16 21v-7"/>', bridge:'<path d="M2 17h20M5 4v16M19 4v16"/><path d="M5 5c3 9 11 9 14 0"/><path d="M9 10.500V17M12 11.800V17M15 10.500V17"/>' };
  function cardParts(){ const P = cardOf(); if(S.q.tab === 5) P.ic = ICS[S.q.kind]; return P; }
  function cardOf(){
    const q = S.q, p = S.R.p, E = eqQH(p);
    if(q.tab === 1) return { t:SQN[q.k] + (q.c ? " and a path" : ""), s:"Design and technology", slot:q.k === 1 ? `You pave a square courtyard${q.c ? `, with a path of ${q.c} tiles leading to it` : ""}. Then you make it bigger, one border at a time.` : `You pave ${q.k === 2 ? "two" : "three"} square courtyards, always the same size as each other. Then you make them bigger, one border at a time.`, fig:figSq(q.k, q.c), note:"How many more tiles does each new border need?" };
    if(q.tab === 2 && q.k === 1) return { t:"Both ways", s:"The graph of a square", slot:`A square stands on a number line, from 0 to ${x_}. When ${x_} moves, the square changes size.`, fig:figLine(), note:`What would a graph of its area look like?` };
    if(q.tab === 2) return { t:"Both ways", s:"The graph of a square", slot:`What does the graph of ${E} look like?`, note:`Think about values of ${x_} that are less than 0 as well.` };
    if(q.tab === 3) return q.kind === "find" ? { t:"Find the number", s:"Read the graph", slot:`This is the graph of ${EQ(`${y_} = ${PU(k_)}${X2}`)}. What is ${k_}?`, fig:cardFig(460, 270, 13), note:"" } : { t:"Stretch and flip", s:`What does ${k_} do?`, slot:`How is ${E} different from ${BASE()}?`, note:"Is it a different size, a different shape, or both?" };
    if(q.tab === 4) return q.kind === "read" ? { t:"Find the equation", s:"Read the graph", slot:`What are ${k_} and ${c_} in ${EQ(`${y_} = ${PU(k_)}${X2} + ${BL(c_)}`)}?`, fig:cardFig(460, 290, 13), note:"" } : { t:"Lift it", s:`What does ${c_} do?`, slot:`How is ${E} different from ${eqQH(QD(q.k, 0))}?`, note:"Where will it cross the axes?" };
    if(q.kind === "brakes") return { t:"Hit the brakes", s:"PDHPE: road safety", slot:"A car is on a dry road. The driver brakes as hard as possible.", note:"Going twice as fast, how much further does the car go before it stops? The distances are from Transport for NSW." };
    if(q.kind === "drop") return { t:"A falling ball", s:"Science", slot:`A ball is let go from ${q.h} m up.`, note:"Does it fall the same distance every second?" };
    if(q.kind === "throw"){ const a = S.R.a; return { t:a.t, s:a.sub, slot:`${a.say} It goes up to ${a.c} m, and it would land ${2 * a.R} m away.`, note:`The ${a.thing} is ${vs(S.R.wh)} m high. Does the ball go over it? (The distances are made up.)` }; }
    return { t:"The cable of a bridge", s:"Technology: engineering", slot:`A footbridge hangs from a cable. Its towers are ${2 * q.L} m apart and ${vs(q.T)} m high. In the middle, the cable is ${vs(q.c)} m above the deck.`, note:"How long does each hanger have to be? (This bridge is made up.)" };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ADD(){ return ADD; },
      get ARCS(){ return ARCS; },
      get BAR(){ return BAR; },
      get BASE(){ return BASE; },
      get BL(){ return BL; },
      get BRK(){ return BRK; },
      get CABLES(){ return CABLES; },
      get CARC(){ return CARC; },
      get CC(){ return CC; },
      get CC2(){ return CC2; },
      get CHAL(){ return CHAL; },
      get CK(){ return CK; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COMES(){ return COMES; },
      get CS(){ return CS; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DOWNS(){ return DOWNS; },
      get DROPS(){ return DROPS; },
      get EQ(){ return EQ; },
      get FINDS(){ return FINDS; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRA(){ return FRA; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get ICS(){ return ICS; },
      get IDX(){ return IDX; },
      get LASTQ(){ return LASTQ; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MUL(){ return MUL; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OF(){ return OF; },
      get OVERS(){ return OVERS; },
      get OVS(){ return OVS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QD(){ return QD; },
      get RAD(){ return RAD; },
      get READS(){ return READS; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get RZ(){ return RZ; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQK(){ return SQK; },
      get SQN(){ return SQN; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TILE(){ return TILE; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get UPS(){ return UPS; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get X2(){ return X2; },
      get YEL(){ return YEL; },
      get YELD(){ return YELD; },
      get YG(){ return YG; },
      get YN(){ return YN; },
      get absK(){ return absK; },
      get absR(){ return absR; },
      get algSq(){ return algSq; },
      get alongF(){ return alongF; },
      get apx(){ return apx; },
      get arV(){ return arV; },
      get areaCard(){ return areaCard; },
      get asDec(){ return asDec; },
      get at0(){ return at0; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axB(){ return axB; },
      get axesIn(){ return axesIn; },
      get axesS(){ return axesS; },
      get barH(){ return barH; },
      get barsS(){ return barsS; },
      get blend(){ return blend; },
      get bothCard(){ return bothCard; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxRc(){ return boxRc; },
      get brWin(){ return brWin; },
      get brakeCard(){ return brakeCard; },
      get brakeD(){ return brakeD; },
      get bridgeCard(){ return bridgeCard; },
      get buildSteps(){ return buildSteps; },
      get bxMix(){ return bxMix; },
      get cLim(){ return cLim; },
      get c_(){ return c_; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get carT(){ return carT; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardOf(){ return cardOf; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chg(){ return chg; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkX(){ return chkX; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get colWin(){ return colWin; },
      get conW(){ return conW; },
      get crossAsk(){ return crossAsk; },
      get crossN(){ return crossN; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimS(){ return dimS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dropCard(){ return dropCard; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqAtS(){ return eqAtS; },
      get eqGH(){ return eqGH; },
      get eqGT(){ return eqGT; },
      get eqK(){ return eqK; },
      get eqP(){ return eqP; },
      get eqQH(){ return eqQH; },
      get eqQT(){ return eqQT; },
      get esc(){ return esc; },
      get exQH(){ return exQH; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get feat(){ return feat; },
      get featT(){ return featT; },
      get figLine(){ return figLine; },
      get figSq(){ return figSq; },
      get flipW(){ return flipW; },
      get flyS(){ return flyS; },
      get fraOf(){ return fraOf; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gH(){ return gH; },
      get gT(){ return gT; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get growCard(){ return growCard; },
      get grows(){ return grows; },
      get halfSq(){ return halfSq; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hangX(){ return hangX; },
      get hdlS(){ return hdlS; },
      get headS(){ return headS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hl(){ return hl; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get insAt(){ return insAt; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kAsk(){ return kAsk; },
      get kCard(){ return kCard; },
      get kH(){ return kH; },
      get kN(){ return kN; },
      get kT(){ return kT; },
      get kWork(){ return kWork; },
      get k_(){ return k_; },
      get laneS(){ return laneS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lay(){ return lay; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liftCard(){ return liftCard; },
      get limQ(){ return limQ; },
      get linS(){ return linS; },
      get lineQ(){ return lineQ; },
      get listAnd(){ return listAnd; },
      get live0(){ return live0; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get liveW(){ return liveW; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get markQ(){ return markQ; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get miniPar(){ return miniPar; },
      get miniTrace(){ return miniTrace; },
      get miniTurn(){ return miniTurn; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mulW(){ return mulW; },
      get mxT(){ return mxT; },
      get nA(){ return nA; },
      get nTicks(){ return nTicks; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newT(){ return newT; },
      get nice(){ return nice; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onStrip(){ return onStrip; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get outL(){ return outL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get over(){ return over; },
      get parS(){ return parS; },
      get partW(){ return partW; },
      get pathS(){ return pathS; },
      get pctOf(){ return pctOf; },
      get pgS(){ return pgS; },
      get picF(){ return picF; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get pln(){ return pln; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get plusN(){ return plusN; },
      get plusT(){ return plusT; },
      get powH(){ return powH; },
      get powT(){ return powT; },
      get pt(){ return pt; },
      get ptQ(){ return ptQ; },
      get ptQT(){ return ptQT; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get ratioT(){ return ratioT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcB(){ return rcB; },
      get readQ(){ return readQ; },
      get readX(){ return readX; },
      get recQ(){ return recQ; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rnd1(){ return rnd1; },
      get roomQ(){ return roomQ; },
      get rootsAsk(){ return rootsAsk; },
      get rootsW(){ return rootsW; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scBoth(){ return scBoth; },
      get scBrakes(){ return scBrakes; },
      get scBridge(){ return scBridge; },
      get scCols(){ return scCols; },
      get scDbl(){ return scDbl; },
      get scDrop(){ return scDrop; },
      get scEdge(){ return scEdge; },
      get scFind(){ return scFind; },
      get scKLive(){ return scKLive; },
      get scLift(){ return scLift; },
      get scSim(){ return scSim; },
      get scSq(){ return scSq; },
      get scSqr(){ return scSqr; },
      get scSqs(){ return scSqs; },
      get scStretch(){ return scStretch; },
      get scThrow(){ return scThrow; },
      get scWhich(){ return scWhich; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setK(){ return setK; },
      get setSq(){ return setSq; },
      get setTab(){ return setTab; },
      get sg(){ return sg; },
      get sgDp(){ return sgDp; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get sizeW(){ return sizeW; },
      get snapP(){ return snapP; },
      get sqAt(){ return sqAt; },
      get sqBig(){ return sqBig; },
      get sqId(){ return sqId; },
      get sqOn(){ return sqOn; },
      get sqR(){ return sqR; },
      get sqStk(){ return sqStk; },
      get sqX(){ return sqX; },
      get sqrCard(){ return sqrCard; },
      get sqsCard(){ return sqsCard; },
      get sqsR(){ return sqsR; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepRow(){ return stepRow; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBoth(){ return stepsBoth; },
      get stepsBrakes(){ return stepsBrakes; },
      get stepsBridge(){ return stepsBridge; },
      get stepsDrop(){ return stepsDrop; },
      get stepsFind(){ return stepsFind; },
      get stepsFor(){ return stepsFor; },
      get stepsGrow(){ return stepsGrow; },
      get stepsLift(){ return stepsLift; },
      get stepsRead(){ return stepsRead; },
      get stepsSquare(){ return stepsSquare; },
      get stepsStretch(){ return stepsStretch; },
      get stepsThrow(){ return stepsThrow; },
      get stopLive(){ return stopLive; },
      get strip(){ return strip; },
      get subAsk(){ return subAsk; },
      get subQ(){ return subQ; },
      get tabX(){ return tabX; },
      get throwCard(){ return throwCard; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesS(){ return tilesS; },
      get timesT(){ return timesT; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get valG(){ return valG; },
      get valQ(){ return valQ; },
      get verdict(){ return verdict; },
      get vl(){ return vl; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get whichA(){ return whichA; },
      get whichStep(){ return whichStep; },
      get winOf(){ return winOf; },
      get winQ(){ return winQ; },
      get x2(){ return x2; },
      get xAtY(){ return xAtY; },
      get x_(){ return x_; },
      get xbOf(){ return xbOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);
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
   WHICH RELATIONSHIP? — linear, quadratic or exponential, from numbers,
   stories, graphs and equations. Every answer needs its reason: the
   shape on its own isn't one.
   ===================================================================== */
/* ---------- a table ---------- */
function rTab(level, k0){
  const k = k0 || pick(["lin", "quad", "exp"]);
  if(k === "none"){
    const [ys, w] = pick([[[1, 8, 27, 64, 125], "They are cubes: 1 × 1 × 1, 2 × 2 × 2, 3 × 3 × 3 and so on."], [[60, 30, 20, 15, 12], `${X_} × ${Y_} is always 60.`], [[1, 2, 3, 5, 8, 13], "Each number is the two before it added together."], [[2, 9, 28, 65, 126], "Each one is a cube and 1 more."]]), s = stepsL(ys), c = stepsL(s), m = multsL(ys);
    return FORMQ({ cat:"wr-table", key:"tnone", calc:true, q:`Here is a table. Check it in three ways.${tabQ(xsOf(ys.length, 1), ys)}`, why:() => `The steps are ${listS(s)}. The changes in the step are ${listS(c)}. The multipliers are ${listM(m.slice(0, 3))}. Nothing stays the same. ${w}` }, [
      rowSame("none", { lin:"Take away first. Are the steps all the same?", quad:"Take each step from the next one. Do they change by the same amount?", exp:"Divide each number by the one before it. Do you get the same number each time?" }, { none:true }), rowKind("none", { lin:"For linear, the step has to stay the same.", quad:"For quadratic, the change in the step has to stay the same.", exp:"For exponential, the multiplier has to stay the same." }, { none:true })]);
  }
  const { R, xs, ys, x0 } = listYs(listFor(k, level), level === "sweet" ? 5 : 5), why = () => `${sayList(k, ys)} So the relationship is ${KIND[k]}.`;
  const it = FORMQ(LST(ys, x0, { cat:"wr-table", key:"t" + k, calc:!early(level), q:`Take away. Then divide. What stays the same?${tabQ(xs, ys)}`, why, rule:R.t !== "quad" }), [rowSame(k, notList(k, ys), { lab:"The one that stays the same" }), rowAlways(k, ys), rowKind(k)]);
  it.steps[0].also = agree(0, 2); return it;
}
/* ---------- stories: which kind, and why ---------- */
const WST = [
  { id:"plumb", k:"lin", sub:"Commerce", say:"A plumber charges $80 to come out, and then $60 for every hour.", y:"the cost", x:"hours", ys:[80, 140, 200, 260, 320], w:"Every hour adds $60." },
  { id:"candle", k:"lin", dn:1, sub:"Science", say:"A candle is 20 cm tall. It gets 2 cm shorter every hour.", y:"the height of the candle", x:"hours", ys:[20, 18, 16, 14, 12], w:"Every hour takes away 2 cm." },
  { id:"swim", k:"lin", sub:"PDHPE", say:"You swim 10 laps in the first week, and 4 laps more in every week after that.", y:"the laps you swim in a week", x:"weeks", ys:[10, 14, 18, 22, 26], w:"Every week adds 4 laps." },
  { id:"row", k:"lin", sub:"Drama", say:"The front row of a theatre has 12 seats. Each row has 2 seats more than the row in front of it.", y:"the seats in a row", x:"rows back", ys:[12, 14, 16, 18, 20], w:"Every row adds 2 seats." },
  { id:"tank", k:"lin", dn:1, sub:"Geography", say:"A water tank holds 500 L. A pump takes out 25 L every minute.", y:"the water in the tank", x:"minutes", ys:[500, 475, 450, 425, 400], w:"Every minute takes away 25 L." },
  { id:"knock", k:"exp", dn:1, sub:"PDHPE", say:"64 teams play in a knock-out competition. After each round, half of the teams go home.", y:"the teams that are left", x:"rounds", ys:[64, 32, 16, 8, 4], w:"Every round multiplies the number of teams by ½." },
  { id:"post", k:"exp", sub:"Media", say:"You show a photo to 3 people. Each of them shows it to 3 new people, and so on.", y:"the new people in each round", x:"rounds", ys:[1, 3, 9, 27, 81], w:"Every round has 3 times as many new people." },
  { id:"phone", k:"exp", dn:1, sub:"Commerce", say:"A phone is worth $1,000. Every year it loses half of what it is worth.", y:"the value of the phone", x:"years", ys:[1000, 500, 250, 125, 62.5], w:"Half of a smaller amount is a smaller amount: it is multiplied by ½ every year." },
  { id:"paper", k:"exp", sub:"Technology", say:"A sheet of paper is folded in half, then in half again, and again.", y:"the number of layers", x:"folds", ys:[1, 2, 4, 8, 16], w:"Every fold makes twice as many layers." },
  { id:"note", k:"exp", sub:"Music", say:"The lowest A on a piano has a pitch of 27.5 Hz. Every octave higher doubles the pitch.", y:"the pitch", x:"octaves", ys:[27.5, 55, 110, 220, 440], w:"Every octave multiplies the pitch by 2." },
  { id:"dose", k:"exp", dn:1, sub:"Science", say:"A patient has 80 mg of a medicine. Every 6 hours, half of what is left is used up.", y:"the medicine that is left", x:"6-hour jumps", ys:[80, 40, 20, 10, 5], w:"Every 6 hours multiplies it by ½." },
  { id:"photo", k:"quad", sub:"Visual Arts", say:"A square photo is printed in different sizes: 1 cm wide, 2 cm wide, 3 cm wide and so on.", y:"the area of the photo", x:"cm wide", x0:1, ys:[1, 4, 9, 16, 25], w:"The area is the width squared. The steps are + 3, + 5, + 7…: each one is 2 more than the last." },
  { id:"stone", k:"quad", sub:"Science", say:"A stone falls 5 m in the first second, 15 m in the next second, then 25 m, then 35 m.", y:"how far it has fallen altogether", x:"seconds", ys:[0, 5, 20, 45, 80], w:"The steps are 5, 15, 25 and 35: each one is 10 more than the last." },
  { id:"save", k:"quad", sub:"Commerce", say:"You save $1 on the first day, $2 on the second day, $3 on the third day, and so on.", y:"how much you have saved altogether", x:"days", ys:[0, 1, 3, 6, 10], w:"The steps are 1, 2, 3, 4…: each one is 1 more than the last." },
  { id:"hands", k:"quad", sub:"English", say:"People come into a room one at a time. Each new person shakes hands with everyone who is already there.", y:"how many handshakes there have been", x:"people", x0:1, ys:[0, 1, 3, 6, 10], w:"The 2nd person shakes 1 hand, the 3rd shakes 2, the 4th shakes 3: each step is 1 more than the last." },
  { id:"turf", k:"quad", sub:"Agriculture", say:"Turf costs $10 for a square metre. A square lawn is 1 m wide, or 2 m, or 3 m, and so on.", y:"the cost of the turf", x:"m wide", x0:1, ys:[10, 40, 90, 160, 250], w:"The cost is 10 times the width squared. The steps are + 30, + 50, + 70…: each one is 20 more than the last." }
];
const REASON = { lin:"It adds or takes away the same amount every time", quad:"The step itself changes by the same amount every time", exp:"It is multiplied by the same number every time" };
let lastS = "";
function rStory(level){
  const pool = WST.filter(z => z.id !== lastS && (level === "sweet" ? !z.dn && !["hands", "turf", "stone"].includes(z.id) : level === "mild" ? true : level === "medium" ? z.dn || z.k === "quad" : ["stone", "hands", "save", "phone", "turf"].includes(z.id))), z = pick(pool); lastS = z.id;
  const it = FORMQ(LST(z.ys, z.x0 || 0, { cat:"wr-story", key:"s" + z.id, start:"bars", stop:level === "sweet" ? "take" : "bars", after:level === "spicy", only:["bars", "take"], q:`${z.say} Think about <b>${z.y}</b>.`, why:() => `${z.w} So it is ${KIND[z.k]}.`, tips:{} }), [
    rowKind(z.k, {}, { lab:"The relationship is" }), { lab:"Because", opts:shuffle(["lin", "quad", "exp"]).map(k => [k, REASON[k]]), ans:z.k, whys:{} }]);
  it.steps[0].also = p => p[0] && p[1] && p[0] !== p[1] ? `When ${lc(REASON[p[1]])}, the relationship is ${KIND[p[1]]}.` : p[0] !== z.k ? `Work out the first few numbers: ${z.ys.slice(0, 4).map(v => vs(v)).join(", ")}…` : ""; return it;
}
/* ---------- a graph: read the points ---------- */
function rGraph(level){
  const k = level === "sweet" ? pick(["exp", "quad"]) : pick(["exp", "quad", "quad", "exp", "lin"]), O = { lin:[LIN(2, 1), LIN(-2, 9), LIN(3, 0)], quad:level === "sweet" ? [QUA(1, 0)] : level === "mild" ? [QUA(1, 0), QUA(1, 1), QUA(1, 2)] : [QUA(.5, 0), QUA(1, 1), QUA(-1, 16), QUA(.5, 2)], exp:level === "sweet" ? [EXP(2, 1)] : level === "mild" ? [EXP(2, 1), EXP(.5, 16), EXP(2, .5)] : [EXP(2, .5), EXP(.5, 16), EXP(1.5, 4), EXP(3, .5)] }[k], R = pick(O);
  const xs = xsOf(R.t === "quad" && R.k === .5 || R.t === "exp" && R.a === 1.5 ? 5 : R.a === 3 ? 4 : R.t === "exp" && R.a === 2 && R.c === 1 && level !== "sweet" ? 5 : 5), xm = R.t === "quad" && Math.abs(R.k) === .5 ? 4 : 4, ys = ysOf(R, xs), top = Math.max(...ys), yg = top <= 10 ? 1 : top <= 20 ? 2 : 5, Y1 = Math.ceil(top / yg) * yg;
  const show = xs.filter(x => { const v = val(R, x); return isInt(v / yg) || isInt(2 * v / yg) || early(level); }), svg = gridR({ win:[0, xm, 0, Y1], yg, sq:58, sqy:Math.min(30, 230 / (Y1 / yg)), fs:12 }, [{ R, c:PLN.teal }], "").replace("</svg>", "") + ptsOn({ win:[0, xm, 0, Y1], yg, sq:58, sqy:Math.min(30, 230 / (Y1 / yg)), fs:12 }, show.map(x => [x, val(R, x), early(level) ? ansT(val(R, x)) : ""])) + "</svg>";
  const s = stepsL(ys), m = multsL(ys), fall = s[0] < 0, D = r6(s[1] - s[0]);
  const list = { lin:[`The step is always ${NW(sgn(s[0]))}`], quad:[`The step changes by ${NW(vs(Math.abs(D)))} every time`], exp:[`The multiplier is always ${NW(nmH(r10(R.t === "exp" ? R.a : 2)))}`] };
  const bad = { lin:`The step is always ${NW(sgn(k === "lin" ? r6(s[0] * 2) : s[0]))}`, exp:`The multiplier is always ${NW(nmH(k === "quad" ? (R.c === 0 && R.k === 1 ? 4 : 2) : fall ? .5 : 2))}`, quad:`The step changes by ${NW(vs(Math.abs(k === "exp" ? D || 2 : 2)))} every time` };
  const W = { lin:`The steps are ${listS(s.slice(0, 3))}.`, exp:notList(k, ys).exp || "", quad:notList(k, ys).quad || "" }, others = ["lin", "quad", "exp"].filter(x => x !== k);
  return FORMQ({ cat:"wr-graph", key:"g" + k + R.t, pic:svg, q:`Read the heights at ${NW(`${X_} = 0, 1, 2 …`)} What kind of relationship is it?`, why:() => `The heights are ${ys.map(v => ansH(v)).join(", ")}. ${sayList(k, ys)}` }, [
    rowKind(k, notList(k, ys), { lab:"The relationship is" }), BEC([list[k], ...others.map(x => [bad[x], W[x]]), ["It is a curve", k === "lin" ? "It is a straight line. Check the heights." : "Parabolas curve, and so do exponential graphs. Read the heights and check them."]].filter((z, i) => k !== "lin" || i < 3).concat(k === "lin" ? [["It goes " + (fall ? "down" : "up"), "Every kind of relationship can do that. Check how it does it."]] : []))]);
}
/* points on a picture that is already drawn */
const ptsOn = (o, pts) => { const g = planeGeo(o), dn = pts.length > 1 && pts[0][1] > pts[pts.length - 1][1]; return pts.map(([x, y, lab]) => { const X = g.X(x), Y = g.Y(y), hi = Y < 26 && !dn, R = !dn && x > o.win[0] || dn && x === o.win[1]; return `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="4.8" fill="${PLN.ink}" stroke="#fff" stroke-width="1.5"/>${lab ? `<text x="${(X + (R ? -9 : 8)).toFixed(1)}" y="${(Y + (hi ? 4 : -7)).toFixed(1)}" font-size="${g.f + 3}" class="halo" text-anchor="${R ? "end" : "start"}" fill="${PLN.ink}">${lab}</text>` : ""}`; }).join(""); };
const ansT = v => nmT(r6(v));
/* ---------- an equation ---------- */
function rEqn(level){
  const n = rnd(2, 6), c = rnd(1, 9), B = {
    sweet:[["lin", `${n}${X_} + ${c}`], ["lin", `${n}${X_}`], ["quad", X2], ["quad", `${n}${X2}`], ["exp", `${n}<sup>${X_}</sup>`], ["quad", `${X2} + ${c}`], ["exp", `2<sup>${X_}</sup>`]],
    mild:[["lin", `${c} − ${n}${X_}`], ["quad", `${c} − ${X2}`], ["exp", `${n} × 3<sup>${X_}</sup>`], ["exp", `${pr(FR(1, 2))}<sup>${X_}</sup>`], ["quad", `${FR(1, 2)}${X2}`], ["lin", `${FR(1, 2)}${X_} + ${c}`], ["exp", `10<sup>${X_}</sup>`]],
    medium:[["quad", `${X_} × ${X_} + ${c}`, `${X_} × ${X_} is ${X2}.`], ["lin", `${n}<sup>2</sup>${X_}`, `${n}<sup>2</sup> is only a number: ${n * n}. So this is ${n * n}${X_}.`], ["exp", `100 × 0.9<sup>${X_}</sup>`], ["lin", `${X_} + ${X_} + ${c}`, `${X_} + ${X_} is 2${X_}.`], ["quad", `${n} − 3${X2}`], ["exp", `${pr(FR(2, 3))}<sup>${X_}</sup>`]],
    spicy:[["lin", `${n}<sup>2</sup>${X_} + ${c}`, `${n}<sup>2</sup> is only a number: ${n * n}. So this is ${n * n}${X_} + ${c}.`], ["exp", `${n} × ${n}<sup>${X_}</sup>`], ["quad", `${pr(`${n}${X_}`)}<sup>2</sup>`, `(${n}${X_})<sup>2</sup> is ${n * n}${X2}.`], ["exp", `2<sup>${X_}</sup> × 2<sup>${X_}</sup>`, `2<sup>${X_}</sup> × 2<sup>${X_}</sup> is 4<sup>${X_}</sup>: the index is still ${X_}.`], ["lin", `${X_}<sup>1</sup> + ${c}`, `The index is 1, so this is ${X_} + ${c}.`]] }, [k, h, sp] = pick(B[level]);
  const Y = EQN(`${Y_} = ${h}`), RW = { lin:`${X_} is only multiplied by a number, and maybe added to`, quad:`${X_} is squared`, exp:`${X_} is the index: a number is multiplied by itself ${X_} times` };
  const it = FORMQ({ cat:"wr-eqn", key:"e" + k, q:`What kind of relationship is ${Y}?`, why:() => `${sp ? sp + " " : ""}${k === "lin" ? `When ${X_} goes up 1, the same amount is added each time: linear.` : k === "quad" ? `${X_} is squared, and that is what makes it quadratic.` : `When ${X_} goes up 1, there is one more multiplication by the same number: exponential.`}` }, [
    rowKind(k, {}, { lab:"The relationship is" }), { lab:"Because", opts:["lin", "quad", "exp"].map(x => [x, RW[x]]), ans:k, whys:{} }]);
  it.steps[0].also = p => p[0] && p[1] && p[0] !== p[1] ? { lin:`When ${X_} is only multiplied and added to, the graph is a straight line: linear.`, quad:`When ${X_} is squared, the relationship is quadratic.`, exp:`When ${X_} is the index, the relationship is exponential.` }[p[1]] : ""; return it;
}
/* ---------- the next number ---------- */
function rNext(level){
  const k = pick(["lin", "quad", "exp"]), { ys, x0 } = listYs(listFor(k, level), 5), s = stepsL(ys), m = multsL(ys), sh = ys.slice(0, 4), y = ys[4], D = r6(s[1] - s[0]), ls = r6(s[2] * 2 - s[1]);
  const R = { lin:[`The step is always ${NW(sgn(s[0]))}`], quad:[`The step changes by ${NW(sgn(D))} each time`], exp:[`The multiplier is always ${NW(nmH(r10(m[3])))}`] }, w = notList(k, sh);
  const O = { lin:`The step is always ${NW(sgn(k === "lin" ? 0 : s[2]))}`, quad:`The step changes by ${NW(sgn(k === "exp" ? r6(s[2] - s[1]) : 2))} each time`, exp:`The multiplier is always ${NW(nmH(k === "quad" ? (isInt(m[2] || .5) ? m[2] : 2) : 2))}` };
  return FORMQ(LST(sh, x0, { cat:"wr-next", key:"n" + k, next:true, q:`What comes next?<div class="seqQ">${sh.map(v => ansH(v)).join(", &nbsp;")}, &nbsp;…</div>`, why:() => `${sayList(k, sh)} So the next number is ${NW(k === "exp" ? `${ansH(sh[3])} × ${nmH(r10(m[3]))} = ${ansH(y)}` : `${ansH(sh[3])} ${sgn(s[3])} = ${ansH(y)}`)}.` }), [
    rowNum("The next number is", y, { frac:y % 1 !== 0, slips:slipL(y, [[r6(sh[3] + s[2]), "That uses the last step again. Do the steps stay the same?"], [r6(sh[3] + s[0]), "That uses the first step. Do the steps stay the same?"], [r6(sh[3] * (m[2] || 0)), "That uses the last multiplier again. Do the multipliers stay the same?"], [sh[3] * 2, "That doubles it. Check: does each number double?"]]) }),
    BEC([R[k], ...["lin", "quad", "exp"].filter(x => x !== k).map(x => [O[x], w[x] || (x === "quad" ? "The step doesn’t change here." : "Check it with the first two numbers.")])])]);
}
/* ---------- two offers: which one is ahead in the end, and why ---------- */
function rBig(level){
  const q = pick(["jars", "tell", "fans"].map(id => AM.makeOffer(id)).concat(level === "sweet" ? [] : ["train", "pay"].map(id => AM.makeOffer(id)))), o = AM.OFFER[q.id], A = o.a(q.A), B = o.b(q.B), W = o.x.u, n = q.N, C = AM.derive(q).cr, big = q.B.a === 2, S = z => z.map(lc).join(" ").replace(/^(.)/, c => c.toUpperCase());
  return FORMQ(AQ(q, { cat:"wr-big", key:"b" + q.id, start:"early", stop:"early", only:["early"], only2:["early", "cross", "far", "why", "rule"], view:"The first " + q.E + " " + W, q:`${o.t}. Which one is bigger after ${n} ${W}?<span class="three3"><span style="--tc:#b45309"><b>A</b> &nbsp;${A.join(" ")}</span><span style="--tc:#6d28d9"><b>B</b> &nbsp;${B.join(" ")}</span></span>`, why:() => `A adds the same amount every ${o.x.one}. B is multiplied by ${vs(q.B.a)}, so its step gets bigger and bigger. It goes past A in ${o.x.one} ${C}.` }), [
    rowPick("The bigger one is", [["B", `Look further than the first ${q.E} ${W}.`], ["A", `A is ahead after ${q.E} ${W}. Its step never grows. What happens to B’s step?`]], ["b", "a"]),
    BEC([[`Its step grows, because it is multiplied each time`], [`It has the bigger step at the start`, "A bigger step at the start doesn’t win if the other step keeps growing."], [`Its step stays the same`, `The one whose step stays the same falls behind in the end.`]])]);
}
/* ---------- a percentage of the first amount, or of what is there now ---------- */
function rPct(level){
  const dn = Math.random() < .5, q = dn ? { tab:5, kind:"lose", c:pick([20000, 40000]), p:pick([20, 25]) } : { tab:5, kind:"save", c:1000, p:pick([10, 20]) }, c = q.c, a = r6(1 + (dn ? -1 : 1) * q.p / 100), y1 = c * a, y2 = r6(y1 * a), M$ = v => money(v), fl = c * q.p / 100;
  return FORMQ(AQ(q, { cat:"wr-pct", key:"p" + q.kind, calc:true, start:"y1", stop:"y1", only:["y1"], only2:["y1", "y2", "five", "run", "rule"], view:dn ? "What is the car worth?" : "Two bank accounts", q:dn ? `A car is worth ${M$(c)}. Every year it loses ${vs(q.p)}% of <b>what it is worth then</b>.` : `You put ${M$(c)} in the bank. Every year the bank adds ${vs(q.p)}% of <b>what is in the account then</b>.`, why:() => `Year 1: ${NW(`${M$(c)} × ${vs(a)} = ${M$(y1)}`)}. Year 2: ${NW(`${M$(y1)} × ${vs(a)} = ${M$(y2)}`)}. ${dn ? "Taking off" : "Adding"} ${vs(q.p)}% is the same as ${NW("× " + vs(a))}, every year.` }), [
    rowNum(`After 2 years ${dn ? "it is worth" : "there is"}`, y2, { slips:slipL(y2, [[c + (dn ? -2 : 2) * fl, `That ${dn ? "takes off" : "adds"} ${M$(fl)} twice. In year 2 it is ${vs(q.p)}% of ${M$(y1)}.`], [y1, "That is after 1 year."]]) }, { pre:() => "$" }),
    rowKind("exp", { lin:`The step isn’t the same: ${M$(fl)} in year 1, but ${M$(Math.abs(r6(y2 - y1)))} in year 2.`, quad:"Compare the multipliers in year 1 and year 2." }),
    BEC([[`It is ${NW("× " + vs(a))} every year`], [`It ${dn ? "loses" : "gains"} ${M$(fl)} every year`, `Only in the first year. In year 2 it is ${vs(q.p)}% of ${M$(y1)}.`], [`Each year it ${dn ? "loses" : "gains"} ${M$(Math.abs(r6(y2 - y1 - (y1 - c))))} ${dn ? "less" : "more"} than the year before`, `That is right for year 2. Then year 3 is ${vs(q.p)}% of ${M$(y2)}: ${M$(Math.abs(r6(y2 * a - y2)))}.`]])]);
}
/* ---------- sort by what stays the same ---------- */
const SEQ = R => { const z = listYs(R, 4); return z.ys.map(v => ansH(v)).join(", ") + " …"; };
function rSort(level){
  const e = early(level), mk = k => { const z = pick(WST.filter(s => s.k === k)); return Math.random() < (e ? .25 : .5) ? [NB(z.y.replace(/^(how (much|many|far)) (you have|it has|handshakes there have been)(.*)$/, (m, a) => m)).replace(/^(.)/, c => c.toUpperCase()) + `<span class="sm">${z.ys.slice(0, 4).map(v => vs(v)).join(", ")} …</span>`, k] : [SEQ(listFor(k, level)), k]; };
  const n = e ? ["lin", "quad", "exp", pick(["lin", "exp"])] : ["lin", "quad", "exp", pick(["quad", "exp"]), pick(["lin", "exp"])], rows = []; n.forEach(k => { for(let i = 0; i < 20; i++){ const r = k === "quad" && rows.some(z => z[1] === "quad") ? [`${EQN(`${Y_} = ${rhsH(QUA(pick([2, 3, .5]), pick([0, 1, 4])))}`)}`, k] : mk(k); if(!rows.some(z => plainT(z[0]) === plainT(r[0]))){ rows.push(r); break; } } });
  return SORTQ({ cat:"wr-sort", key:"sort", calc:!e, q:"What stays the same in each one?", nudge:"Take away first. Then divide.", why:() => "The same step: linear. The same change in the step: quadratic. The same multiplier: exponential." }, rows, [["lin", "Step"], ["quad", "Change in the step"], ["exp", "Multiplier"]]);
}
/* ---------- the odd one out ---------- */
function rOdd(level){
  const odd = pick(["lin", "quad", "exp"]), main = pick(["lin", "quad", "exp"].filter(k => k !== odd)), used = [], mk = k => { for(let i = 0; i < 40; i++){ const R = k === "quad" ? QUA(pick([1, 2, 3]), pick([0, 1, 2, 5])) : listFor(k, level === "sweet" ? "sweet" : "mild"), s = SEQ(R); if(!used.includes(s)){ used.push(s); return [s, R]; } } return null; };
  const L = shuffle([[mk(odd), 1], [mk(main)], [mk(main)], [mk(main)]]).map(z => [z[0][0], z[1], z[0][1]]), at = L.findIndex(z => z[1]), N = "ABCD", W = { lin:"adds or takes away the same amount", quad:"has a step that changes by the same amount", exp:"multiplies by the same number" };
  return FORMQ({ cat:"wr-odd", key:"odd", calc:!early(level), q:`Three of these are the same kind of relationship. Which one is different?<span class="three3">${L.map((z, i) => `<span><b>${N[i]}</b> &nbsp;${z[0]}</span>`).join("")}</span>`, why:() => `${N[at]} is ${KIND[odd]}: it ${W[odd]}. The other three are ${KIND[main]}: each one ${W[main]}.` }, [
    { lab:"The odd one out is", opts:[0, 1, 2, 3].map(i => [String(i), N[i]]), ans:String(at), whys:Object.fromEntries(L.map((z, i) => [String(i), z[1] ? null : `In ${N[i]}: ${lc(sayList(main, listYs(z[2], 4).ys))}`])) }, { lab:"It is the only one that", opts:shuffle(["lin", "quad", "exp"]).map(k => [k, W[k]]), ans:odd, whys:{ [main]:`The other three do that. Which one doesn’t?`, [["lin", "quad", "exp"].find(k => k !== main && k !== odd)]:"None of the four does that." } }]);
}
/* ---------- which graph, and why ---------- */
const GW = [
  { id:"ball", say:"A ball is dropped from a tall building. Each second it falls further than in the second before.", ok:"arch", no:["dn", "half"], y:"its height above the ground", r:"Its height goes down by more each second", w:"It falls slowly at first, then faster and faster: the graph bends down more and more." },
  { id:"tea", say:"A medicine is used up. Every 6 hours, half of what is left is gone.", ok:"half", no:["dn", "arch"], y:"the amount that is left", r:"Each amount that goes is smaller than the one before", w:"The first half is a big drop, half of what is left is a smaller one, and so on. The graph gets flatter, and never reaches 0." },
  { id:"candle", say:"A candle burns down 2 cm every hour.", ok:"dn", no:["half", "arch"], y:"its height", r:"It goes down by the same amount every hour", w:"The same step every hour makes a straight line." },
  { id:"post", say:"A photo is shared. The number of people who have seen it doubles every hour.", ok:"exp", no:["upc", "slow"], y:"the people who have seen it", r:"Each step is as big as everything before it", w:"The steps keep doubling, so the graph starts nearly flat and then climbs faster and faster." },
  { id:"taxi", say:"A taxi costs $5 to get in, and then $2 for every kilometre.", ok:"upc", no:["exp", "slow"], y:"the cost", r:"It goes up by the same amount for every kilometre", w:"The same step for every kilometre makes a straight line, and it starts at $5." },
  { id:"room", say:"A cold drink warms up to the temperature of the room. It warms quickly at first, then more and more slowly.", ok:"slow", no:["upc", "exp"], y:"its temperature", r:"Each step up is smaller than the one before", w:"The steps get smaller, so the graph gets flatter." }
];
let lastG = "";
function rWhich(level){
  const z = pick(GW.filter(g => g.id !== lastG)); lastG = z.id; const ops = shuffle([z.ok].concat(z.no)), RS = { arch:"Its height goes down by more each second", half:"Each amount that goes is smaller than the one before", dn:"It goes down by the same amount every time", exp:"Each step is as big as everything before it", upc:"It goes up by the same amount every time", slow:"Each step up is smaller than the one before" };
  const NM = { arch:"A curve that starts flat and falls faster and faster", half:"A curve that falls quickly and then flattens out", dn:"A straight line going down", exp:"A curve that climbs faster and faster", upc:"A straight line going up", slow:"A curve that climbs and then flattens out" }, no = k => ({ arch:"That one falls slowly at first and then faster.", half:"That one falls quickly at first and then more slowly.", dn:"That one goes down by the same amount every time.", exp:"That one climbs slowly at first and then faster.", upc:"That one goes up by the same amount every time.", slow:"That one climbs quickly at first and then more slowly." })[k];
  return FORMQ({ cat:"wr-which", key:"w" + z.id, q:`${z.say} Which graph shows <b>${z.y}</b>, as time goes by?`.replace("cost</b>, as time goes by?", "cost</b> of the trip?"), why:() => z.w }, [
    { lab:"The graph is", opts:ops.map(k => [k, { svg:tinyG([{ f:SHAPE[k], c:PLN.teal }]), name:NM[k] }]), ans:z.ok, whys:Object.fromEntries(z.no.map(k => [k, no(k)])) }, BEC([[z.r], ...z.no.map(k => [RS[k].replace("Its height goes down by more each second", "Each drop is bigger than the one before"), "Read the story again: how does each step compare with the one before?"])])]);
}
/* ---------- 2x, x² and 2ˣ ---------- */
function rThree(level){
  const x = pick(level === "mild" ? [3, 5] : level === "medium" ? [5, 6] : [6, 8]), v = [2 * x, x * x, Math.pow(2, x)], q = { tab:4, kind:"three" };
  return FORMQ(AQ(q, { cat:"wr-three", key:"three", start:"lin", stop:"ex", only:["lin", "sq", "ex"], only2:["lin", "sq", "ex", "run", "tell"], view:"Three relationships", q:`Work out all three for ${NW(`${X_} = ${x}`)}. Then think about bigger and bigger values of ${X_}.`, why:() => `${NW(`2 × ${x} = ${vs(v[0])}`)}, ${NW(`${x}<sup>2</sup> = ${vs(v[1])}`)} and ${NW(`2<sup>${x}</sup> = ${vs(v[2])}`)}. When ${X_} goes up 1, 2<sup>${X_}</sup> doubles, and nothing that only adds can keep up with that.` }), [
    rowNum(`2${X_} =`, v[0], { slips:slipL(v[0], [[2 + x, "2x is 2 times x."]]) }), rowNum(`${X2} =`, v[1], { slips:slipL(v[1], [[2 * x, `${X2} is ${X_} times ${X_}.`]]) }), rowNum(`2<sup>${X_}</sup> =`, v[2], { slips:slipL(v[2], [[2 * x, `2<sup>${x}</sup> is ${x} twos multiplied together.`], [x * x, `That is ${x}<sup>2</sup>. 2<sup>${x}</sup> is ${x} twos multiplied together.`]]) }),
    rowPick("The biggest in the end is", [[EQN(`2<sup>${X_}</sup>`)], [EQN(`2${X_}`), "It adds 2 each time. The others grow by more and more."], [EQN(X2), `Try ${X_} = 10: 10<sup>2</sup> = 100, but 2<sup>10</sup> = 1024.`]], ["b", "c", "a"]),
    BEC([["It is multiplied by 2 each time"], ["Its step grows by 2 each time", `That is ${X2}. A step that doubles grows faster than that.`], ["It adds 2 each time", `That is 2${X_}.`]])]);
}
/* ---------- double x, and …? ---------- */
function rDbl(level){
  const n = pick([3, 5, 10]), w = level === "mild" ? pick(["quad", "lin"]) : pick(["quad", "exp"]), E1 = { lin:EQN(`${Y_} = ${n}${X_}`), quad:EQN(`${Y_} = ${n}${X2}`), linc:EQN(`${Y_} = ${n}${X_} + 4`), exp:EQN(`${Y_} = 2<sup>${X_}</sup>`) };
  if(w === "exp") return FORMQ({ cat:"wr-dbl", key:"dx", q:`For ${E1.exp}, ${X_} doubles from 3 to 6. What happens to ${Y_}?`, why:() => `2<sup>3</sup> = 8 and 2<sup>6</sup> = 64. Three more doublings make it 2 × 2 × 2 = 8 times as big.` }, [
    rowNum(`${Y_} becomes`, 8, { unit:"times as big", slips:slipL(8, [[2, `Work them out: 2<sup>3</sup> = 8 and 2<sup>6</sup> = 64.`], [4, `4 times is for ${X2}. Work them out: 2<sup>3</sup> = 8 and 2<sup>6</sup> = 64.`], [64, `That is the new ${Y_}. How many times as big as 8 is it?`], [56, "That is how much more. How many times as big is it?"]]) }), BEC([[`From 3 to 6 it doubles 3 more times`], [`${X_} is twice as big, so ${Y_} is too`, `That works for a line through (0, 0).`], [`2 × 2 = 4`, "That is for a square: twice as wide and twice as high."]])]);
  const K = w === "quad" ? `4 times as big` : `twice as big`;
  return FORMQ(w === "quad" ? GQ({ tab:1, kind:"sq", k:1, c:0, m:3, N:10 }, { cat:"wr-dbl", key:"d4", start:"bars", stop:"bars", only:["bars"], only2:["bars", "dbl"], view:"Twice as wide", q:`For which relationship does doubling ${X_} always make ${Y_} <b>4 times as big</b>?`, why:() => `Put in 2${X_}: ${NW(`(2${X_})<sup>2</sup> = 4${X2}`)}. Twice as wide and twice as high is 4 times as much.` }) : { cat:"wr-dbl", key:"d2", q:`For which relationship does doubling ${X_} always <b>double</b> ${Y_}?`, why:() => `In ${E1.lin} there is no start: ${Y_} is ${n} for every 1 of ${X_}. Twice as many of them is twice as much.` }, [
    rowPick("The relationship is", w === "quad" ? [[E1.quad], [E1.lin, `Try ${X_} = 1 and 2: ${Y_} is ${n}, then ${2 * n}.`], [E1.exp, `Try ${X_} = 1 and 2: ${Y_} is 2, then 4. That is only twice.`]] : [[E1.lin], [E1.quad, `Try ${X_} = 1 and 2: ${Y_} is ${n}, then ${4 * n}.`], [E1.linc, `Try ${X_} = 1 and 2: ${Y_} is ${n + 4}, then ${2 * n + 4}. The 4 doesn’t double.`]]),
    BEC(w === "quad" ? [[`Twice as wide is also twice as high: 2 × 2`], [`It is multiplied by 4 every time ${X_} goes up 1`, `That would be 4<sup>${X_}</sup>.`], [`The ${n} doubles`, `The ${n} is only a number. It never changes.`]] : [[`Twice as many equal steps from 0 is twice as much`], [`It is a straight line`, `${EQN(`${Y_} = ${n}${X_} + 4`)} is a straight line too, and it doesn’t double.`], [`${X_} is squared`, "Nothing is squared there."]])]);
}
/* ---------- two points aren't enough ---------- */
function rMatch(level){
  const c = pick([3, 5, 2, 4]), a = 2, y1 = c * a, X = { lin:2 * y1 - c, exp:y1 * a, quad:c + 4 * (y1 - c) }, sp = level === "spicy", F2 = (k, m) => rowNum({ lin:"linear", exp:"exponential", quad:`${NW(`${Y_} = ${LV("k")}${X2} + ${LV("c")}`)}` }[k], X[k], { slips:slipL(X[k], m) });
  return FORMQ({ cat:"wr-match", key:"match", q:`A relationship goes through (0, ${c}) and (1, ${y1}).${tabQ([0, 1, 2], [c, y1, "?"])}What is ${Y_} when ${NW(`${X_} = 2`)}, if it is…`, why:() => `Linear: ${sgnT(y1 - c)} again. Exponential: × 2 again.${sp ? ` Quadratic: ${NW(`${LV("k")} = ${y1 - c}`)}, and ${NW(`${y1 - c} × 2<sup>2</sup> + ${c} = ${X.quad}`)}.` : ""} Two points are never enough to tell them apart.` }, [
    F2("lin", [[X.exp, `That multiplies by 2 again. Linear adds the same step: ${sgnT(y1 - c)}.`]]), F2("exp", [[X.lin, `That adds ${y1 - c} again. Exponential multiplies by the same number.`]]), ...(sp ? [F2("quad", [[X.exp, "That is the exponential one."], [X.lin, "That is the linear one."], [4 * (y1 - c), `Don’t forget ${LV("c")}: ${NW(`${LV("k")} × 2<sup>2</sup> + ${c}`)}.`]])] : []),
    BEC([["Two points fit more than one kind of relationship"], ["Two points always make it linear", "You can draw a straight line through any two points, and many curves as well."], [`${y1} is 2 × ${c}, so it has to be exponential`, `${y1} is also ${c} + ${y1 - c}. You need a third point to decide.`]], "What does this show?")]);
}
/* ---------- fill a table so that it is linear, or exponential ---------- */
function rFill(level){
  const [c, a] = pick([[5, 3], [4, 3], [2, 5], [10, 2], [6, 2], [16, .5], [40, .5]]), y1 = c * a, d = y1 - c, L = [c + 2 * d, c + 3 * d], E1 = [y1 * a, y1 * a * a], B = z => `<b class="bx">${z}</b>`;
  return FORMQ({ cat:"wr-fill", key:"fill", calc:true, q:`Both tables start with ${NW(`${c}, ${y1}`)}. Finish each one.<span class="three3"><span style="--tc:#b45309"><b>Linear</b> &nbsp;${c}, &nbsp;${y1}, &nbsp;${B("P")}, …</span><span style="--tc:#6d28d9"><b>Exponential</b> &nbsp;${c}, &nbsp;${y1}, &nbsp;${B("Q")}, …</span></span>`, why:() => `Linear: ${NW(sgnT(d))} every time, so ${c}, ${y1}, ${L[0]}. Exponential: ${NW(mulT(a))} every time, so ${c}, ${y1}, ${E1[0]}.` }, [
    rowNum(`P =`, L[0], { neg:L[0] < 0, slips:slipL(L[0], [[E1[0], "That multiplies again. Linear has the same step every time."]]) }), rowNum(`Q =`, E1[0], { slips:slipL(E1[0], [[L[0], `That ${d < 0 ? "takes away" : "adds"} ${Math.abs(d)} again. Exponential has the same multiplier every time.`]]) }),
    BEC(a < 1 ? [["The linear one goes below 0. The exponential one never does"], ["Both reach 0 in the end", "Half of something is never nothing."], ["Neither goes below 0", `Take away ${-d} again: ${L[0]}, then ${L[1]}.`]] : [["The exponential one is ahead from here on, by more and more"], ["The linear one catches up later", "Its step never grows. The other one’s step does."], ["They stay the same distance apart", `Work out one more: ${L[1]} and ${E1[1]}.`]], "If they both keep going…")]);
}
/* ---------- working backwards ---------- */
function rBack(level){
  const a = pick([2, 3, 4, 5]), c = pick([2, 3, 5, 10]), y1 = c * a, y3 = c * a * a * a;
  return FORMQ({ cat:"wr-back", key:"back", calc:true, q:`An exponential relationship goes through (1, ${vs(y1)}) and (3, ${vs(y3)}).`, why:() => `${NW(`${vs(y3)} ÷ ${vs(y1)} = ${vs(a * a)}`)}, and that is 2 multiplications: ${NW(`${a} × ${a}`)}. Go back one from ${vs(y1)}: ${NW(`${vs(y1)} ÷ ${a} = ${c}`)}. So ${eqR(EXP(a, c))}.` }, [
    rowNum(`Each time ${X_} goes up 1, ${Y_} is multiplied by`, a, { slips:slipL(a, [[a * a, `That is for 2 across, from ${X_} = 1 to ${X_} = 3.`], [(y3 - y1) / 2, "That is a step, for a straight line. Exponential multiplies."], [a * a / 2, `Two multiplications make ${a * a}. Not half of it: which number times itself?`]]) }), rowNum(`When ${NW(`${X_} = 0`)}, ${Y_} is`, c, { slips:slipL(c, [[y1 / (a * a), `Go back one multiplication, not two.`], [0, "Something that only multiplies never starts at 0."], [1, `Only if the equation is ${EQN(`${Y_} = ${LV("a")}<sup>${X_}</sup>`)}. Here, go back one from ${vs(y1)}.`]]) }),
    BEC([[`From 1 to 3 it is multiplied by the same number twice`], [`From 1 to 3 it adds the same amount twice`, "That would be linear."], [`From 1 to 3 it is multiplied by the same number 3 times`, "From 1 to 2, and from 2 to 3: that is twice."]], "How do you know the multiplier?")]);
}
/* ---------- x² against 2ˣ ---------- */
function rCmp(level){
  const xs = [1, 2, 3, 4, 5, 6];
  return FORMQ({ cat:"wr-cmp", key:"cmp", q:`Compare ${NW(X2)} and ${NW(`2<sup>${X_}</sup>`)}.${tabQ(xs, xs.map(x => x * x), { hy:X2 }).replace("</table>", "")}<tr><th>2<sup>${X_}</sup></th><td>2</td><td>4</td><td>8</td><td>16</td><td></td><td></td></tr></table>`, why:() => `They are equal at 4: both are 16. Then ${NW(`5<sup>2</sup> = 25`)} and ${NW(`2<sup>5</sup> = 32`)}. After that 2<sup>${X_}</sup> doubles every time, and ${X2} never doubles again.` }, [
    rowNum(`2<sup>${X_}</sup> is always ahead from ${NW(X_ + " =")}`, 5, { slips:slipL(5, [[4, "At 4 it isn’t ahead yet: it is only level."], [1, `Look at ${X_} = 3: 9 is more than 8.`], [6, "Work out 2 to the power of 5."]]) }),
    BEC([[`2<sup>${X_}</sup> doubles each time. From 25 to 36 isn’t double`], [`2<sup>${X_}</sup> is always the bigger one`, `Not at ${X_} = 3: 9 is more than 8.`], [`${X2} stops growing`, `${X2} keeps growing. Its step grows by 2 every time.`]], "It stays ahead because")]);
}
/* ---------- shapes from earlier topics ---------- */
function rShape(level){
  const A = [[`The <b>perimeter</b> of a square that is ${X_} cm wide`, "lin"], [`The <b>area</b> of a square that is ${X_} cm wide`, "quad"], [`The <b>area</b> of a circle with radius ${X_} cm`, "quad"], [`The <b>circumference</b> of a circle with radius ${X_} cm`, "lin"], [`The layers after folding paper in half ${X_} times`, "exp"], [`The value after ${X_} years at 5% a year, compounding`, "exp"], [`Simple interest on $500 for ${X_} years`, "lin"], [`The <b>volume</b> of a cube that is ${X_} cm wide`, "none"], [`The chance of ${X_} heads in a row with a fair coin`, "exp"], [`The surface area of a cube that is ${X_} cm wide`, "quad"]];
  const pk = k => pick(A.filter(z => z[1] === k)), R = [pk("lin"), pk("quad"), pk("exp"), A[7]];
  return SORTQ({ cat:"wr-shape", key:"shape", q:"Think of the formula for each one. What stays the same?", nudge:"Try 1, 2, 3 and 4, or write the equation.", why:() => `With ${X_} on its own the step stays the same. With ${X2} the change in the step does. With ${X_} as the index the multiplier does. A cube uses ${X_}<sup>3</sup>: that is none of the three.` }, R, [["lin", "Step"], ["quad", "Change in the step"], ["exp", "Multiplier"], ["none", "None"]]);
}
/* ---------- where a model stops ---------- */
const STOPQ = [
  ["Bacteria on some food double every 20 minutes. After 2 days the equation gives a number with 46 digits.", "The food and the room run out, so the multiplier can’t stay the same", [["The equation must be wrong from the start", "It fits well for the first few hours."], ["Bacteria only ever add the same amount", "Each one splits in two, so more bacteria make more bacteria."], ["The graph should be a parabola", "A parabola has the same change in the step. Nothing like that happens here."]]],
  [`The height of a dropped ball is ${EQN(`${Y_} = 45 − 5${X2}`)} metres after ${X_} seconds. At ${NW(`${X_} = 4`)} it gives ${NW("−35")}.`, "The ball reaches the ground at 3 seconds, so the equation stops being true there", [["The ball is 35 m under the ground", "It lands. It doesn’t go into the ground."], ["You can’t put 4 into this equation", `You can: ${NW(`45 − 5 × 16 = −35`)}. Does the answer fit the story?`], ["The change in the step isn’t the same", "It is: that is why it is quadratic. Think about the story."]]],
  ["A runner adds 10% to her distance every week, starting with 5 km. After 52 weeks the equation gives 710 km a week.", "Nobody can run that far, so the same multiplier can’t go on for a year", [["10% is always too small to matter", "It is 10% of a bigger and bigger distance."], ["She should get 5.5 km every week", "Only in the first week. After that it is 10% of more."], ["The equation should be linear, because running is linear", "Her plan multiplies. It is the plan that can’t go on."]]]
];
function rStop(level){
  const [q, a, W] = pick(STOPQ);
  return MC({ cat:"wr-stop", key:"stop" + q.length, q:`${q} What does that tell you?`, opts:[a, ...W.map(z => z[0])], whys:[null, ...W.map(z => z[1])], why:() => "A relationship is only a good model while what it says can happen. Ask when it stops making sense." });
}
/* ---------- spot the mistake ---------- */
const WMIS = {
  mild:[["1, 2, 4… It doubles, so the next number has to be 8.", "It might be 7: the steps + 1, + 2, + 3 fit as well. You need more numbers", [["It has to be 8, because it doubles twice", "It also goes + 1, then + 2. Then + 3 would give 7."], ["It has to be 6, because it adds 2", "From 1 to 2 it only adds 1."]], "Three numbers can fit more than one kind of relationship. Ask how it is made."],
    ["5, 10, 20, 40 goes up by more each time, so it is quadratic.", "Its steps go up by more each time, but not by the same amount. The multiplier is the same", [["That’s right: a step that changes means quadratic", "The steps are 5, 10 and 20. Does the change stay the same?"], ["It is linear, because it starts at 5", "The start doesn’t decide that. The steps are 5, 10 and 20."]], "The steps are + 5, + 10, + 20: they double as well. For a quadratic the steps grow by the same amount."],
    ["20, 17, 14, 11 goes down, so it can’t be linear.", "The step is − 3 every time, so it is linear. A step can be negative", [["That’s right: linear means going up", "The step is − 3 every time. Is that the same step?"], ["It is exponential, because it shrinks", "Divide: 17 ÷ 20 is 0.85, but 14 ÷ 17 isn’t."]], "Linear means the same step every time, up or down."],
    ["1, 4, 9, 16: the steps are + 3, + 5, + 7, so nothing stays the same.", "The steps go up by 2 each time, so it is quadratic", [["That’s right: no two steps are the same", "Take away once more: how much do the steps change by?"], ["It is exponential, because it gets faster and faster", "Divide: 4 ÷ 1 = 4, but 9 ÷ 4 isn’t 4."]], "When the steps change, look at the change in the step."]],
  medium:[["The graph curves upwards, so it is exponential.", "Parabolas curve upwards too. Check the numbers", [["That’s right: only exponential graphs curve upwards", `Half of ${EQN(`${Y_} = ${X2}`)} looks like that too.`], ["If it curves upwards it has to be quadratic", "Exponential graphs curve upwards too."]], "The shape on its own isn’t enough. Read some heights: is the change in the step the same, or the multiplier?"],
    ["100, 90, 81 loses 10, then 9. So it is linear, nearly.", "It is multiplied by 0.9 each time, so it is exponential", [["That’s right: nearly the same step is good enough", "The steps are 10, 9, 8.1, 7.29… They keep shrinking."], ["It is quadratic, because the step changes by 1", "The steps are 10, 9, 8.1: the change is 1, then 0.9."]], `${NW("90 ÷ 100 = 0.9")} and ${NW("81 ÷ 90 = 0.9")}. Losing 10% of what is there is × 0.9 every time.`],
    [`${EQN(`${Y_} = 2${X2}`)} and ${EQN(`${Y_} = 2<sup>${X_}</sup>`)} both have a 2 and an ${X_}, so they are the same.`, `In one ${X_} is squared, in the other ${X_} is the index. At 5 they are 50 and 32`, [["That’s right: the 2 doubles it both times", "Work out both at 5: 2 × 25, and 2 × 2 × 2 × 2 × 2."], ["They are the same for big numbers", "At 10 they are 200 and 1024."]], `The first one is quadratic and the second one is exponential. They are the same at 1, and again near 6.3, and nowhere else to the right of 0.`]],
  spicy:[[`${EQN(`${Y_} = 3<sup>2</sup>${X_}`)} has a square in it, so it is quadratic.`, `Only the 3 is squared. It is ${EQN(`${Y_} = 9${X_}`)}, so it is linear`, [["That’s right: any square makes it quadratic", `For a quadratic, ${X_} has to be squared.`], ["It is exponential, because it has an index", `For an exponential, ${X_} has to be the index.`]], `3<sup>2</sup> is a number, 9. ${X_} is only multiplied by it.`],
    ["2, 4, 8, 14, 22: it doubles, so it is exponential.", "It only doubles at the start. The steps are + 2, + 4, + 6, + 8, so it is quadratic", [["That’s right: 2, 4, 8 is enough to tell", "Check the rest: 14 ÷ 8 isn’t 2."], ["It is none of the three", "Look at the steps: 2, 4, 6, 8. Each one is 2 more."]], "Check every number, not only the first three. The change in the step is always 2."],
    ["An exponential graph gets so steep that it goes straight up in the end.", `It gets steeper for ever, but it still has one height for every ${X_}`, [["That’s right: after a while it is a vertical line", `${NW("2<sup>11</sup> = 2048")} and ${NW("2<sup>12</sup> = 4096")}: it still goes 1 across each time.`], ["No: it flattens out again", "Every step is bigger than the one before."]], `For every ${X_} there is one height: ${NW("2<sup>11</sup> = 2048")}, ${NW("2<sup>12</sup> = 4096")}. A vertical line has many heights for one ${X_}.`]]
};
function rMis(level){
  const [c, a, W, why] = pick(WMIS[level] || WMIS.mild), who = pick(PEOPLE);
  return MC({ cat:"wr-mis", key:"mis" + c.length, q:`${CLAIM(who, `“${c}”`)}<br>What would you say to ${who}?`, opts:[a, ...W.map(z => z[0])], whys:[null, ...W.map(z => z[1])], why:() => why });
}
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
   PARABOLAS — squares that grow, the same on both sides, stretched and
   lifted, and the ones outside: brakes, balls and bridges. From Medium
   on, students make the graph.
   ===================================================================== */
const VP = { tiles:"Grow a square", sqr:"The square’s area", both:"Both ways", str:"Stretch and flip", find:"Find k", lift:"Lift it", read:"Read the equation", brake:"Braking", drop:"A falling ball", thr:"Over the fence?", bridge:"A footbridge" };
const QE = (k, c) => eqR(QUA(k, c)), GLIFT = (k, c, o) => GQ({ tab:4, kind:k < 0 ? "over" : c > 0 ? "up" : "down", k, c }, Object.assign({ start:"base", stop:"lift", only:["base", "lift"], only2:["base", "lift", "vert", "xint"].concat(c * k < 0 ? ["zero"] : ["none"], ["feat"]), view:VP.lift }, o)), GBOTH = (k, o) => GQ({ tab:2, kind:k === 1 ? "up" : k === -1 ? "down" : "coef", k, c:0, fold:true }, Object.assign({ start:"right", stop:"right", only:["right"], only2:["right", "neg", "left", "axis", "steps", "feat"], view:VP.both }, o));
const SQT = n => n === .5 ? "half of" : n === .25 ? "a quarter of" : `${vs(n)} times`;
/* ---------- tiles ---------- */
function pTile(level){
  const n = pick([6, 7, 8, 9]), K = level === "sweet" ? 1 : pick([2, 3]), D = K * (2 * n + 1), one = K === 1;
  return NUMQ(GQ({ tab:1, kind:one ? "sq" : "pair", k:K, c:0, m:3, N:10 }, { cat:"pb-tile", key:"tl" + K, start:"grow", stop:"bars", only:["grow", "bars"], only2:["grow", "next", "why", "bars", "kind", "far"], stepT:{ grow:["A border for the 2 by 2 square", `${one ? "Five more tiles make" : `${5 * K} more tiles make ${K === 2 ? "both" : "all three"} of them`} 3 by 3: up the side, the corner, and along the top.`.replace("make both of them", "make both of them")], bars:["Stand them up", `Look at the orange parts${one ? "" : ": they are for all the squares together"}. How do they grow?`] }, view:VP.tiles, calc:false, q:`${one ? `A square is ${n} tiles wide and ${n} tiles high.` : `There are ${wordN(K)} squares. Each one is ${n} tiles wide and ${n} tiles high.`} How many more tiles make ${one ? "it" : "each of them"} 1 tile wider and 1 tile higher?`.replace("make each of them", "do you need in all to make each of them"), why:() => `${one ? "" : "For each square: "}${n} up the side, ${n} along the top and 1 in the corner: ${NW(`${n} + ${n} + 1 = ${2 * n + 1}`)}.${one ? "" : ` For ${wordN(K)} squares: ${NW(`${K} × ${2 * n + 1} = ${D}`)}.`}` }), [F(D, { unit:"tiles", slips:slipL(D, [[2 * n * K, "The corner needs a tile as well."], [K * (n + 1) * (n + 1), "That is how many there are in all. How many more is it?"], [K, "One tile isn’t enough: it goes all the way up the side and along the top."], [2 * n + 1, `That is for one square. There are ${K}.`], [K * (n + 1), "That is one side. It grows along the top as well."], [K * n, "That is one side. It grows along the top as well."], [K * (2 * n + 2), "The corner is shared: count it once."]]) })], "@0@");
}
/* ---------- the square on the number line: its side draws a V, its area draws the parabola ---------- */
const TIPA = { sqr:"The side is a length: how far " + X_ + " is from 0. The area is the side times itself.", area:"This dot goes as high as the <b>area</b>, not the side. Every place on the line has one square, so it has one dot.", vee:"The corner is as high as the side is long: how far " + X_ + " is from 0." };
const GSQR = o => GQ({ tab:2, kind:"up", k:1, c:0 }, Object.assign({ after:true, only:["vee"], only2:["vee", "area"], tips:TIPA, live:{ x:2, k:1, f:0, s:2, a:3, lo:-4, hi:4, z:0 }, view:VP.sqr }, o));
/* a square standing on a number line, from 0 to x. o.dot: its corner is marked; o.q: "?" beside the side and in the square */
const sqPic = (x, o) => { o = o || {}; const s = 26, a = Math.abs(x), H = Math.max(a, 4) * s + 46, W = 11 * s, X = v => W / 2 + v * s, y = H - 32, l = Math.min(X(0), X(x)), d = x < 0 ? -1 : 1; let g = "", m = ""; for(let i = -5; i <= 5; i++) m += `<path d="M${X(i)} ${y - (i ? 4 : 8)}v${i ? 8 : 16}" stroke="${PLN.ink}" stroke-width="1.8"/><text x="${X(i)}" y="${y + 24}" text-anchor="middle" font-size="14" fill="${PLN.ink}">${vs(i)}</text>`; for(let i = 1; i < a; i++) g += `M${X(0) + d * i * s} ${y}v${-a * s}M${l} ${y - i * s}h${a * s}`; return `<svg viewBox="-24 0 ${W + 48} ${H}" class="sqL" style="width:min(100%,${(W + 48) * 1.25}px)" role="img" aria-label="A square standing on a number line, from 0 to ${vs(x)}"><path d="M4 ${y}H${W - 4}" stroke="${PLN.ink}" stroke-width="2.2"/><rect x="${l}" y="${y - a * s}" width="${a * s}" height="${a * s}" fill="#ccfbf1" stroke="${PLN.teal}" stroke-width="2.2"/>${o.q ? "" : `<path d="${g}" stroke="${PLN.teal}" stroke-opacity=".35" stroke-width="1.2" fill="none"/>`}<path d="M${X(x)} ${y}v${-a * s}" stroke="#c2410c" stroke-width="4"/>${m}${o.q ? `<text x="${l + a * s / 2}" y="${y - a * s / 2 + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#0f5f58">area ?</text><text x="${X(x) + d * 8}" y="${y - a * s / 2 + 5}" text-anchor="${d > 0 ? "start" : "end"}" font-size="15" font-weight="700" fill="#c2410c">side ?</text>` : ""}${o.dot ? `<circle cx="${X(x)}" cy="${y - a * s}" r="7" fill="#c2410c" stroke="#fff" stroke-width="2"/>` : ""}</svg>`; };
function pSide(level){
  const x = pick([-3, -4, -2]), a = -x;
  return NUMQ(GSQR({ cat:"pb-side", key:"sd" + a, only:["sqr"], only2:["sqr", "area"], live:{ x, k:1, f:0, s:x, a:x, lo:-4, hi:4, z:0 }, pic:sqPic(x, { q:true }), calc:false, q:`A square stands on a number line, from 0 to ${NW(`${X_} = ${vs(x)}`)}. How long is its side, and what is its area?`, why:() => `The side is how far ${vs(x)} is from 0: ${a}. The area is ${NW(`${a} × ${a} = ${a * a}`)}, and ${NW(`(${vs(x)}) × (${vs(x)})`)} is ${a * a} as well.` }), [F(a, { al:"side", neg:true, slips:slipL(a, [[x, `${X_} is a place on the line. The side is a length: how far is it from 0?`], [a * a, "That is the area."]]) }), F(a * a, { al:"area", neg:true, slips:slipL(a * a, [[-a * a, "An area can’t be less than 0. A negative times a negative is positive."], [2 * a, `That is two sides added. Multiply them: ${NW(`${a} × ${a}`)}.`], [4 * a, "That is all the way round it. How many unit squares fit inside?"], [a, "That is the side."]]) })], "side @0@ &nbsp; area @1@");
}
/* four small drawings of what a dot can draw */
const TRC = { v:"M12 14L75 100L138 14", c:"M30 12Q75 188 120 12", l:"M20 100L130 14", f:"M12 40H138", r:"M75 100Q98 98 120 12" };
const TRN = { v:"Two straight lines that meet at a point: a V", c:"A curve that comes down to 0 and goes up again", l:"One straight line, going up from left to right", f:"A level line", r:"A curve on the right of 0 only" };
const trcP = k => ({ svg:`<svg viewBox="-20 0 190 116" aria-hidden="true"><path d="M-6 100H156M75 112V5" stroke="#94a3b8" stroke-width="1.6" fill="none"/><path d="${TRC[k]}" fill="none" stroke="${PLN.teal}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, name:TRN[k] });
function pDraw(level){
  const cor = level === "sweet" ? Math.random() < .5 : Math.random() < .35, x = pick([3, -3]), q0 = `A square stands on a number line, from 0 to ${X_}. Now slide ${X_} from −4 to 4.`;
  const o = cor ? { q:`${q0} What does the orange corner draw?`, opts:["v", "c", "l", "f"], whys:[null, `That is the area. When ${NW(`${X_} = 3`)} the corner is 3 high, not 9.`, "On the left of 0 the square gets bigger again, so the corner goes up again.", "The square gets smaller near 0, so the corner comes down."], why:() => `The corner is as high as the side is long: how far ${X_} is from 0. So it comes straight down to 0, then goes straight up.` }
    : { q:`${q0} A dot is always as high as the square’s <b>area</b>. What does the dot draw?`, opts:["c", "v", "l", "r"], whys:[null, `That is the side. When ${NW(`${X_} = 3`)} the side is 3, but the area is 9.`, `On the left of 0 there is a square too, and its area isn’t less than 0.`, `${X_} can be on the left of 0 too: from 0 to −3 is a square with an area of 9.`], why:() => `The areas are 16, 9, 4, 1, 0, 1, 4, 9, 16. They grow faster and faster away from 0, and the two sides match: ${EQN(`${Y_} = ${X2}`)}.` };
  return MC(GSQR(Object.assign(o, { cat:"pb-draw", key:"dr" + (cor ? 1 : 2), pic:sqPic(x, { dot:cor }), only2:cor ? ["vee"] : ["vee", "area", "left"], gph:true, opts:o.opts.map(trcP) })));
}
/* a side less than 1 */
function pHalf(level){
  const [s, y, w] = pick(level === "mild" ? [[.5, .25, 1], [.3, .09, .9], [.1, .01, .1], [.2, .04, .4]] : [[.3, .09, .9], [.6, .36, 3.6], [1.5, 2.25, 3], [.4, .16, 1.6]]), big = s > 1, hf = s === .5 && Math.random() < .5, S = hf ? "½" : vs(s);
  return FORMQ(GSQR({ cat:"pb-half", key:"hf" + s, calc:false, set:{ what:true }, only2:["area", "half"], q:`A square has a side of ${S}. What is its area? So which is higher at ${NW(`${X_} = ${S}`)}: the graph of ${EQN(`${Y_} = ${X_}`)} (the side), or the graph of ${QE(1, 0)} (the area)?`, why:() => `${NW(hf ? "½ × ½ = ¼" : `${S} × ${S} = ${vs(y)}`)}. ${big ? "Past 1, multiplying a number by itself makes it bigger." : `Between 0 and 1, multiplying a number by itself makes it smaller, so the curve goes under the line.`}` }), [
    rowNum("Its area is", y, { frac:true, slips:slipL(y, [[w, s === .5 ? "That is ½ + ½. For the area, multiply." : `Count the places: ${vs(s)} is ${vs(s * 10)} tenths, so ${NW(`${vs(s)} × ${vs(s)}`)} is ${vs(r6(s * s * 100))} hundredths.`], [2 * s, `That is two sides added. Multiply: ${NW(`${vs(s)} × ${vs(s)}`)}.`], [4 * s, "That is all the way round it."], [s, "That is the side."], [s / 2, "Multiply it by itself, don’t halve it."]]) }),
    { lab:`Higher at ${NW(`${X_} = ${S}`)}:`, opts:[["l", EQN(`${Y_} = ${X_}`)], ["c", QE(1, 0)]], ans:big ? "c" : "l", whys:{ c:"Compare the side with the area. Which number is bigger?", l:"Compare the side with the area. Which number is bigger?" } }]);
}
/* two squares, or one that is twice as wide? */
const SQK = { two:["Two squares, each with a side of x", [[0, 34, 34, 34], [42, 34, 34, 34]], [[17, "x"], [59, "x"]]], big:["One square with a side of 2x", [[4, 0, 68, 68]], [[38, "2x"]]], rec:["A rectangle, 2 wide and x high", [[24, 34, 22, 34]], [[35, "2"], [56, "x", 56]]], one:["One square with a side of x, and 2 more unit tiles", [[6, 34, 34, 34], [50, 57, 11, 11], [63, 57, 11, 11]], [[23, "x"]]] };
const sqkP = k => ({ svg:`<svg viewBox="-28 -8 132 96" aria-hidden="true">${SQK[k][1].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ccfbf1" stroke="${PLN.teal}" stroke-width="2"/>`).join("")}${SQK[k][2].map(([x, t, y]) => `<text x="${x}" y="${y || 83}" text-anchor="middle" font-size="13" fill="${PLN.ink}">${t.replace("x", '<tspan font-style="italic" font-family="Cambria Math,STIX Two Math,Georgia,serif">x</tspan>')}</text>`).join("")}</svg>`, name:SQK[k][0] });
function pTwo(level){
  const two = level === "mild" ? Math.random() < .65 : Math.random() < .4, E2 = EQN(`2${X2}`), EB = EQN(`(2${X_})<sup>2</sup>`);
  return MC(GQ({ tab:3, kind:"tall", k:2, c:0 }, { cat:"pb-two", key:"tw" + two, after:true, only:["sqs"], only2:["sqs"], tips:{ sqs:two ? `${E2} is two squares, so every height is multiplied by 2.` : `This is ${E2}: two squares. ${EB} is four of them.` }, live:{ k:2, g:null, n:0, q:1.5, ql:-1.5, qh:1.5 }, view:VP.str, gph:true, q:`Which picture has an area of ${two ? E2 : EB}?`, opts:(two ? ["two", "big", "rec", "one"] : ["big", "two", "rec", "one"]).map(sqkP), whys:[null, two ? `That one is ${EB}: twice as wide and twice as high, so it is ${EQN(`4${X2}`)}.` : `That is ${E2}. In ${EB} the 2 is squared as well.`, `That rectangle has an area of ${EQN(`2${X_}`)}.`, `That one is ${EQN(`${X2} + 2`)}.`], why:() => two ? `The little 2 belongs to ${X_} only. Square first: that is one square. Then ${E2} is two of them.` : `The side is ${EQN(`2${X_}`)}, so the area is ${EQN(`2${X_} × 2${X_} = 4${X2}`)}: 4 of the small squares.` }));
}
/* when is the area the smaller number? */
function pLess(level){
  return MC(GSQR({ cat:"pb-less", key:"ls", set:{ what:true }, only2:["area", "half"], q:`For which values of ${X_} is ${X2} less than ${X_}?`, opts:["Between 0 and 1", "Never: squaring always makes a number bigger", "Every number less than 0", "Every number less than 1"], whys:[null, "Try ½: ½ × ½ = ¼.", `Try −2: ${NW("(−2)<sup>2</sup> = 4")}, which is more than −2.`, `Try −2: ${NW("(−2)<sup>2</sup> = 4")}, which is more than −2. Not all of them work.`], two:true, why:() => `At 0 and at 1 they are equal. In between, a square with a side of ${X_} fits inside a strip that is ${X_} wide and 1 high, so ${X2} is less than ${X_}. Everywhere else ${X2} is more.` }));
}
/* ---------- a value ---------- */
function pVal(level){
  const [k, c, x] = pick({ sweet:[[1, 0, -3], [1, 0, -4], [1, 0, 5], [1, 0, -6], [2, 0, 3], [3, 0, 2], [2, 0, -1]], mild:[[2, 0, -3], [-1, 0, 3], [-1, 0, -4], [.5, 0, 4], [3, 0, -2], [-2, 0, 3], [.5, 0, -6]], medium:[[2, -5, -3], [-1, 9, -2], [.5, 3, 4], [-3, 10, 2]], spicy:[[-.5, 8, -4], [2, 0, .5], [-2, 0, -3], [4, 0, -.5]] }[level]), R = QUA(k, c), y = val(R, x), sq = r6(x * x), kx = r6(k * x);
  const sl = [[-Math.abs(sq * k) + c, x < 0 && k > 0 ? `${NW(`(${nmH(x)})<sup>2</sup>`)} is ${nmH(x)} times ${nmH(x)}. A negative times a negative is positive.` : `Square ${nmH(x)} first. Which sign does the answer have?`], [kx * kx + c, `The little 2 belongs to ${X_} only. Square first, then multiply by ${nmH(k)}.`], [k * 2 * x + c, `Squared means times itself: ${NW(`${x < 0 ? `(${nmH(x)}) × (${nmH(x)})` : `${nmH(x)} × ${nmH(x)}`}`)}.`], [sq + c, `Now multiply by ${nmH(k)}.`], [k * sq, `Don’t forget the ${c < 0 ? MINUS : "+"} ${Math.abs(c)}.`], [-k * sq + c, `Square first: ${nmH(sq)}. Then multiply by ${nmH(k)}.`]];
  const mod = !c && Math.abs(x) >= 1 && [1, -1, 2, .5].includes(k);
  return NUMQ(mod ? GBOTH(k, { cat:"pb-val", key:"v" + k + x, after:level !== "sweet" && x > 0, calc:false, q:`${eqR(R)}. What is ${Y_} when ${NW(`${X_} = ${nmH(x)}`)}?`, why:() => pWhy(R, x) }) : { cat:"pb-val", key:"v" + k + x, calc:false, q:`${eqR(R)}. What is ${Y_} when ${NW(`${X_} = ${nmH(x)}`)}?`, why:() => pWhy(R, x) }, [F(y, { neg:y < 0, frac:y % 1 !== 0, slips:slipL(y, sl) })], `${Y_} = @0@`);
}
const pWhy = (R, x) => { const sq = r6(x * x); return `Square first: ${NW(`${x < 0 ? `(${nmH(x)})` : nmH(x)}<sup>2</sup> = ${nmH(sq)}`)}.${R.k === 1 ? "" : R.k === -1 ? ` Then take the opposite: ${nmH(-sq)}.` : ` Then ${NW(`${nmH(R.k)} × ${nmH(sq)} = ${nmH(R.k * sq)}`)}.`}${R.c ? ` Then ${NW(`${nmH(R.k * sq)} ${R.c < 0 ? MINUS : "+"} ${nmH(Math.abs(R.c))} = ${nmH(val(R, x))}`)}.` : ""}`; };
/* ---------- its partner on the other side ---------- */
function pBoth(level){
  const [k, c, x] = level === "sweet" ? pick([[1, 0, 3], [1, 0, 2], [1, 0, 4], [2, 0, 2]]) : pick([[1, -4, 3], [1, 2, 2], [-1, 9, 2], [2, 0, 2]]), R = QUA(k, c), y = val(R, x), sg = pick([1, -1]);
  return NUMQ(GBOTH(k === 1 && !c ? 1 : k === 2 ? 2 : 1, { cat:"pb-both", key:"bo" + k + c, start:"right", stop:"right", after:!!c, calc:false, q:`${ptN([sg * x, y])} is on the graph of ${eqR(R)}. Which other point on the graph has the same height?`, why:() => `${NW(`${x}<sup>2</sup>`)} and ${NW(`(−${x})<sup>2</sup>`)} are the same number, so the graph is the same on both sides of the ${Y_}-axis.` }), [F(-sg * x, { neg:true, w:"co", al:"x", slips:slipL(-sg * x, [[sg * x, "That is the same point. Look on the other side of the y-axis."]]) }), F(y, { neg:y < 0, w:"co", al:"y", slips:slipL(y, [[-y, "The same height: the second number doesn’t change."]]) })], "( @0@ , @1@ )");
}
/* ---------- which graph? ---------- */
const parMini = (L, o) => { const W = 150, H = 116, u = 9.2, cx = W / 2, cy = o && o.cy || H / 2, X = x => cx + x * 15, Y = y => cy - y * u; return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M5 ${cy}H${W - 5}M${cx} ${H - 4}V5" stroke="#94a3b8" stroke-width="1.6" fill="none"/>${L.map(([k, c, h]) => { let d = "", on = false; for(let i = 0; i <= 200; i++){ const x = -4.6 + i * .046, y = k * (x - (h || 0)) * (x - (h || 0)) + c, ok = Y(y) >= 4 && Y(y) <= H - 3; if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; } return `<path d="${d}" fill="none" stroke="${PLN.teal}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("")}${L.map(([k, c, h]) => `<circle cx="${X(h || 0)}" cy="${Y(c)}" r="3.6" fill="${PLN.ink}"/>`).join("")}${o && o.t ? `<text x="${cx + 7}" y="${Y(o.t) + 4}" font-size="11.5" fill="#475569">${vs(o.t)}</text>` : ""}</svg>`; };
function pPick(level){
  const c = pick([3, -3, 4, -4]), k = level === "sweet" ? 1 : pick([1, -1]), R = QUA(k, c), P = [[k, c, 0], [k, -c, 0], [k, 0, c > 0 ? 2.5 : -2.5], [-k, c, 0]], NMg = ([a, b, h]) => `A parabola that opens ${a > 0 ? "upwards" : "downwards"}, with its vertex ${h ? `on the x-axis, to the ${h > 0 ? "right" : "left"}` : b > 0 ? "above the origin" : "below the origin"}`;
  return MC({ cat:"pb-pick", key:"pk" + c + k, gph:true, q:`Which is the graph of ${eqR(R)}?`, opts:P.map(p => ({ svg:parMini([p]), name:NMg(p) })), whys:[null, `That one crosses the ${Y_}-axis at ${nmH(-c)}. When ${X_} = 0, ${Y_} = ${nmH(c)}.`, `That one moved across. The ${c < 0 ? MINUS : "+"} ${Math.abs(c)} is added to every height, so it moves ${c > 0 ? "up" : "down"}.`, `That one opens the ${k > 0 ? "other way: it would need a minus sign in front" : "other way"}.`], why:() => `${k > 0 ? "It opens upwards" : `The minus sign in front turns it upside down`}, and when ${X_} = 0, ${Y_} = ${nmH(c)}. So the vertex is ${ptN([0, c])}.` });
}
/* ---------- twice as wide ---------- */
function pDbl(level){
  if(level === "sweet") { const n = pick([3, 5, 10]), t = pick([2, 3]); return NUMQ(GQ({ tab:1, kind:"sq", k:1, c:0, m:3, N:10 }, { cat:"pb-dbl", key:"db" + t, start:"grow", stop:"grow", only:["grow"], only2:["grow", "bars", "dbl"], stepT:{ grow:["A square of tiles", "It is as high as it is wide. Imagine it twice as wide, and still a square."] }, view:VP.tiles, calc:false, q:`A square mat is ${n} tiles wide. Another square mat is ${t === 2 ? "twice" : "3 times"} as wide. How many times as many tiles does it need?`, why:() => `It is ${t} times as wide and ${t} times as high: ${NW(`${t} × ${t} = ${t * t}`)}. Check: ${NW(`${n}<sup>2</sup> = ${n * n}`)} and ${NW(`${n * t}<sup>2</sup> = ${n * n * t * t}`)}.` }), [F(t * t, { unit:"times as many", slips:slipL(t * t, [[t, `${t} times as wide is also ${t} times as high.`], [n * n * t * t, "That is how many tiles. How many times as many as before?"], [2 * t, `Multiply: ${t} rows of tiles for each one there was, and each row is ${t} times as long.`], [n * t, "That is how wide it is."]]) })], "@0@"); }
  const s = pick([[30, 60, 2], [20, 60, 3], [50, 100, 2]]), d = pick([5, 6, 8]);
  return NUMQ({ cat:"pb-dbl", key:"dbs", calc:false, q:`On one road, a car going at ${s[0]} km/h needs ${d} m to stop once the brakes are on. The distance is proportional to the speed <b>squared</b>. How far does it need at ${s[1]} km/h?`, why:() => `The speed is ${s[2]} times as fast, so the distance is ${NW(`${s[2]}<sup>2</sup> = ${s[2] * s[2]}`)} times as long: ${NW(`${s[2] * s[2]} × ${d} = ${s[2] * s[2] * d}`)} m.` }, [F(s[2] * s[2] * d, { unit:"m", slips:slipL(s[2] * s[2] * d, [[s[2] * d, `That is ${s[2]} times as far. The speed is squared, so the distance grows faster than that.`], [d + s[1] - s[0], "Compare the speeds by dividing, not by taking away."], [d * d, `Square how many times as fast it is, not the ${d}.`]]) })], "@0@");
}
/* ---------- what can you see? ---------- */
function pFeat(level){
  const [k, c] = level === "sweet" ? pick([[1, 2], [1, -4], [1, -1], [-1, 4], [1, 3]]) : pick([[-1, 9], [2, -8], [-.5, 2], [.5, -2], [-1, -1], [2, 1]]), R = QUA(k, c), up = k > 0, n = c * k < 0 ? 2 : 0, r = n ? Math.sqrt(-c / k) : 0, y0 = up ? Math.min(-2, c - 1) : Math.min(-6, c - 6), y1 = up ? c + 8 : Math.max(2, c + 1), yg = y1 - y0 > 12 ? 2 : 1, Y0 = Math.floor(y0 / yg) * yg, Y1 = Math.ceil(y1 / yg) * yg, pic = gridR({ win:[-5, 5, Y0, Y1], yg, sq:30, sqy:Math.min(26, 270 / ((Y1 - Y0) / yg)), fs:12 }, [{ R, c:PLN.teal }]);
  return FORMQ({ cat:"pb-feat", key:"ft" + k + c, pic, q:`What can you see? ${c && level !== "sweet" ? "" : ""}`.trim(), why:() => `It opens ${up ? "upwards: concave up" : "downwards: concave down"}. It turns at ${ptN([0, c])}, and it crosses the ${X_}-axis ${n ? `twice, at ${nmH(-r)} and ${nmH(r)}` : "nowhere"}. This is ${eqR(R)}.` }, [
    { lab:"It is", opts:[["u", "Concave up"], ["d", "Concave down"]], ans:up ? "u" : "d", whys:{ u:"Concave up opens upwards, like a cup.", d:"Concave down opens downwards, like an arch." } }, rowNum(`Its vertex is at (0, <b>?</b>)`, c, { neg:c < 0, slips:slipL(c, [[-c, `Check the sign: is it above or below the ${X_}-axis?`], [r, `That is on the ${X_}-axis. The vertex is where it turns.`], [0, "Look at where it turns."]]) }),
    { lab:`It crosses the ${NB(`${X_}-axis`)}`, opts:[["0", "Never"], ["1", "Once"], ["2", "Twice"]], ans:String(n), whys:{ 0:`Look along the ${X_}-axis, on both sides.`, 1:"What is on one side is on the other side too.", 2:`Follow both sides: do they ever get back to the ${X_}-axis?` } }, { lab:"Its axis of symmetry is", opts:shuffle([["a", EQN(`${X_} = 0`)], ["b", EQN(`${Y_} = 0`)], ["c", EQN(`${Y_} = ${nmH(c)}`)]]), ans:"a", whys:{ b:`${EQN(`${Y_} = 0`)} is the ${X_}-axis. The fold line goes straight up and down.`, c:"That line is level. The fold line goes straight up and down." } }]);
}
/* ---------- read the equation ---------- */
function pRead(level){
  const [k, c] = pick({ sweet:[[1, 2], [1, -3], [1, 1], [1, 4], [1, -5]], mild:[[2, 0], [.5, 0], [-1, 0], [3, 0], [-2, 0], [-.5, 0]], medium:[[1, -4], [-1, 5], [2, -3], [.5, 1], [-2, 4], [-1, 2]], spicy:[[-.5, 4], [2, -7], [.25, -3], [-3, 5], [-.25, 3], [.5, -5]] }[level]), R = QUA(k, c), a = Math.abs(k), up = k > 0, px = a <= .25 ? 4 : a <= .5 ? 2 : 1, py = val(R, px), lo = up ? Math.min(-1, c - 1) : Math.min(-1, c - 8), hi = up ? Math.max(1, c + 8) : Math.max(1, c + 1), pic = gridR({ win:[-5, 5, lo, hi], sq:30, sqy:Math.min(28, 290 / (hi - lo)), fs:12, pts:level === "sweet" ? [] : [[0, c, "", PLN.ink], [px, py, "", PLN.ink]] }, [{ R, c:PLN.teal }]);
  const G = GQ({ tab:c ? 4 : 3, kind:c ? "read" : "find", k, c }, {}), why = () => c ? `It turns at ${ptN([0, c])}, so the number on the end is ${nmH(c)}. From there, ${px} across is ${up ? "up" : "down"} ${nmH(a * px * px)}${px > 1 ? `, and ${px}<sup>2</sup> = ${px * px}, so ${NW(`${nmH(a * px * px)} ÷ ${px * px} = ${nmH(a)}`)}` : ""}: ${eqR(R)}.` : `It goes through ${ptN([px, py])}. ${NW(`${px}<sup>2</sup> = ${px * px}`)}, and ${NW(`${nmH(py)} ÷ ${px * px} = ${nmH(k)}`)}: ${eqR(R)}.`;
  if(level === "sweet") return NUMQ({ cat:"pb-read", key:"rs" + c, pic, calc:false, q:`This is ${QE(1, 0)}, moved ${c > 0 ? "up" : "down"}. Finish its equation.`, why:() => `Every height has moved ${c > 0 ? "up" : "down"} ${Math.abs(c)}: the vertex is at ${ptN([0, c])}.` }, [F(Math.abs(c), { w:"co", slips:slipL(Math.abs(c), [[Math.abs(c) + 1, `That is where ${X_} = 1. Look at the vertex.`], [Math.abs(c) - 1, `Look at the vertex, where ${X_} = 0.`]]) })], `${Y_} = ${X2} ${c < 0 ? MINUS : "+"} @0@`);
  return EQR({ cat:"pb-read", key:"rq" + k + c, pic, q:`What is the equation of this parabola?`, why }, R, [[QUA(-k, c), up ? "That one opens downwards." : "That one opens upwards. This one needs a minus sign in front."], [QUA(k, 0), `The shape is right. Where is its vertex?`], [QUA(k, -c), "Check the sign of the number on the end: is the vertex above or below the x-axis?"], [QUA(r10(py), c), c ? "Measure from the vertex, not from the x-axis." : ""], [QUA(r10(py), 0), `${py} is the height there. Divide it by ${px}<sup>2</sup>.`], [QUA(r10(k * px), c), `You divided by ${px}. ${X_} is squared, so divide by ${px}<sup>2</sup> = ${px * px}.`], [QUA(up ? 1 : -1, c), px > 1 || a > 1 ? `Go 1 across from the vertex. How far ${up ? "up" : "down"} is the curve?` : ""]].filter(z => z[1] && !sameR(z[0], R)));
}
/* ---------- moved up or down ---------- */
function pLift(level){
  const c = pick([2, 3, 5, -2, -4, -6]), k = level === "sweet" ? 1 : pick([1, 2, .5, -1]), up = c > 0;
  return MC(GLIFT(k, c, { cat:"pb-lift", key:"lf" + c + k, stop:"base", only:["base"], q:`${QE(k, 0)} is moved ${up ? "up" : "down"} ${Math.abs(c)}. What is its new equation?`, opts:[QE(k, c), QE(k, -c), k === 1 ? EQN(`${Y_} = ${up ? c : MINUS + -c}${X2}`) : EQN(`${Y_} = ${nmH(r6(k + c))}${X2}`), EQN(`${Y_} = ${k === 1 ? "" : k === -1 ? MINUS : nmH(k)}${pr(`${X_} ${up ? "+" : MINUS} ${Math.abs(c)}`)}<sup>2</sup>`)], whys:[null, `That moves it ${up ? "down" : "up"}.`, `That changes the shape. When ${X_} = 0, ${Y_} would still be 0.`, `Here ${Math.abs(c)} is ${up ? "added to" : "taken from"} ${X_} before squaring. It has to be ${up ? "added to" : "taken from"} the height.`], two:true, why:() => `Every height is ${Math.abs(c)} ${up ? "more" : "less"}, so ${up ? "add" : "take away"} ${Math.abs(c)} at the end. The vertex moves from (0, 0) to ${ptN([0, c])}.` }));
}
/* ---------- is the point on it? ---------- */
function pOn(level){
  const x = pick([-3, -2, -4]), k = level === "sweet" ? 1 : pick([2, -1]), y = k * x * x, ok = Math.random() < .5, Y = ok ? y : -y;
  return MC(GBOTH(k, { cat:"pb-on", key:"on", q:`Is ${ptN([x, Y])} on the graph of ${QE(k, 0)}?`, opts:ok ? [`Yes: ${NW(`${k === 1 ? "" : k === -1 ? MINUS : k + " × "}(${nmH(x)})<sup>2</sup> = ${nmH(y)}`)}`, `No: ${NW(`(${nmH(x)})<sup>2</sup>`)} is negative`, `No: the graph is only on the right`] : [`No: the height there is ${nmH(y)}`, `Yes: a negative ${X_} has a negative height`, `No: there is no point for a negative ${X_}`], whys:ok ? [null, "A negative times a negative is positive.", "You can square a negative number, so it has a left side too."] : [null, `${NW(`(${nmH(x)}) × (${nmH(x)}) = ${x * x}`)}. A negative times a negative is positive.`, "You can square a negative number, so it has a left side too."], why:() => `Put in ${NW(`${X_} = ${nmH(x)}`)}: ${pWhy(QUA(k, 0), x)}` }));
}
/* ---------- concave up, or concave down? ---------- */
function pCon(level){
  const L = [], add = (k, c, f) => { const h = f ? EQN(`${Y_} = ${nmH(c)} ${k < 0 ? MINUS : "+"} ${Math.abs(k) === 1 ? "" : nmH(Math.abs(k))}${X2}`) : QE(k, c); if(!L.some(z => z[0] === h)) L.push([h, k > 0 ? "u" : "d"]); };
  add(pick([2, 3]), -pick([1, 4, 5])); add(-1, pick([4, 9])); add(pick([.5, .25]), 0); add(-pick([1, 2, .5]), pick([3, 6, 7]), true); if(level !== "mild") add(pick([1, 3]), pick([2, 8]), true);
  return SORTQ({ cat:"pb-con", key:"con", q:"Which way does each one open?", nudge:`Look at the sign in front of ${X2}.`, why:() => `The number in front of ${X2} decides. More than 0: concave up. Less than 0: concave down. The number on its own only moves it up or down.` }, L, [["u", "Concave up"], ["d", "Concave down"]]);
}
/* ---------- which is the widest? ---------- */
function pWide(level){
  const [w, o] = pick([[.25, [2, -3]], [.5, [-1, 4]], [-.5, [1, 2]], [.5, [3, 1]], [-.25, [.5, 2]]]), nar = Math.random() < .35, all = [w, ...o], ans = nar ? all.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a) : w, rest = all.filter(v => v !== ans);
  return MC(GQ({ tab:3, kind:w > 0 ? "wide" : "flip", k:w === -.25 ? .25 : w, c:0 }, { cat:"pb-wide", key:"wd" + nar, start:"base", stop:"base", only:["base"], only2:["base", "stretch", "pt"], view:VP.str, q:`Which of these is the ${nar ? "narrowest" : "widest"}?`, opts:[ans, ...rest].map(v => QE(v, 0)), whys:[null, ...rest.map(v => nar ? `At ${X_} = 1 it is only ${nmH(Math.abs(v))} from the ${X_}-axis.` : `Its heights are ${Math.abs(v) === 1 ? "the same size as on " + QE(1, 0) : `${nmH(Math.abs(v))} times as big as on ${QE(1, 0)}`}.${v < 0 ? " The minus sign only turns it over." : ""}`)], why:() => `Leave the minus sign out of it: it only turns the curve over. ${nmH(Math.abs(ans))} is the ${nar ? "biggest, so the curve gets away from the axis soonest" : "smallest, so the curve has to go furthest across to reach the same height"}.` }));
}
/* ---------- where it crosses the x-axis ---------- */
function pXint(level){
  const [k, c] = pick({ mild:[[1, -4], [1, -9], [1, -1], [1, -16], [1, -25]], medium:[[-1, 9], [2, -8], [2, -18], [-1, 16], [3, -12]], spicy:[[.5, -8], [-.5, 8], [4, -9], [.25, -4], [4, -1], [-2, 50]] }[level]), R = QUA(k, c), z = r10(-c / k), r = Math.sqrt(z);
  if(level === "medium" && Math.random() < .3){ const a = pick([[1, 4], [2, 3], [-1, -5]]), Q = QUA(a[0], a[1]); return MC(GLIFT(a[0], a[1], { cat:"pb-xint", key:"xn", after:true, q:`Where does ${eqR(Q)} cross the ${X_}-axis?`, opts:["Nowhere", `At ${nmH(Math.abs(a[1]))} and −${nmH(Math.abs(a[1]))}`, `At ${nmH(a[1])}`, a[1] === 4 || a[1] === 4 ? "At 2 and −2" : "At 0"], whys:[null, `Put one of them in: ${NW(`${putIn(Q, Math.abs(a[1]))} = ${nmH(val(Q, Math.abs(a[1])))}`)}, not 0.`, `That is where it crosses the ${Y_}-axis.`, a[1] === 4 ? `${NW(`${putIn(Q, 2)} = ${val(Q, 2)}`)}, not 0.` : `At ${X_} = 0 the height is ${nmH(a[1])}.`], two:true, why:() => `Its vertex is ${ptN([0, a[1]])} and it opens ${a[0] > 0 ? "upwards" : "downwards"}, away from the axis. For a height of 0, ${X2} would have to be ${nmH(r6(-a[1] / a[0]))}, and no square is less than 0.` })); }
  return NUMQ(GLIFT(k, c, { cat:"pb-xint", key:"xi" + k + c, stop:"lift", after:level === "spicy", calc:false, q:`Where does ${eqR(R)} cross the ${X_}-axis?`, why:() => `The height there is 0: ${EQN(`0 = ${rhsH(R)}`)}.${Math.abs(k) === 1 ? "" : ` So ${NW(`${nmH(Math.abs(k))}${X2} = ${nmH(Math.abs(c))}`)}.`} So ${NW(`${X2} = ${nmH(z)}`)}, and ${X_} is ${nmH(r)} or ${nmH(-r)}.`, unord:true }), [-r, r].map(v => F(v, { neg:true, w:"co", frac:v % 1 !== 0, slips:slipL(v, [[Math.sign(v) * z, `${nmH(z)} is ${X2}. Which number squared is ${nmH(z)}?`], [c, `That is where it crosses the ${Y_}-axis.`], [Math.sign(v) * Math.abs(c), `Put it in: is the height 0?`], [Math.sign(v) * z / 2, `Find the square root, not half.`]]) })), `at ${X_} = @0@ and ${X_} = @1@`);
}
/* ---------- a point on a stretched curve ---------- */
function pStretch(level){
  const k = pick([2, 3, .5, -1, -2]), x = k === .5 ? pick([2, 4]) : pick([2, 3]), y = k * x * x;
  return NUMQ(GQ({ tab:3, kind:k < 0 ? "flip" : k < 1 ? "wide" : "tall", k:k === 3 ? 3 : k, c:0 }, { cat:"pb-str", key:"sr" + k, start:"base", stop:"base", only:["base"], only2:["base", "stretch", "pt", "zoom"], view:VP.str, calc:false, q:`${ptN([x, x * x])} is on ${QE(1, 0)}. Which point is at ${NW(`${X_} = ${x}`)} on ${QE(k, 0)}?`, why:() => k === -1 ? `Every height is turned over: ${x * x} becomes −${x * x}. ${X_} stays the same.` : `Every height is multiplied by ${nmH(k)}: ${NW(`${nmH(k)} × ${x * x} = ${nmH(y)}`)}. ${X_} stays the same.` }), [F(y, { neg:y < 0, slips:slipL(y, [[k * x * k * x, `The little 2 belongs to ${X_} only: ${nmH(k)} × ${x * x}.`], [x * x + k, `${nmH(k)} times the height, not ${nmH(k)} more.`], [x * x, `That is on ${QE(1, 0)}.`], [-y, "Which side of the x-axis is it?"]]) })], `( ${x} , @0@ )`);
}
/* ---------- the change in the step ---------- */
function pSame(level){
  const k = level === "medium" ? pick([2, -1, 3, .5]) : pick([1, 2]), c = pick([0, 0, 1, -3]), R = QUA(k, c), xs = level === "sweet" ? [0, 1, 2, 3] : [-2, -1, 0, 1, 2, 3], ys = ysOf(R, xs), s = stepsL(ys);
  return NUMQ({ cat:"pb-same", key:"cs" + k, q:`Go along ${eqR(R)}, 1 at a time.${tabQ(xs, ys)}Each step changes by the same amount. How much?`, why:() => `The steps are ${listS(s)}. Each one is ${nmH(Math.abs(2 * k))} ${k > 0 ? "more" : "less"} than the one before: twice the number in front of ${X2}.` }, [F(2 * k, { neg:k < 0, slips:slipL(2 * k, [[k, `That is the number in front of ${X2}. Find two steps first, then how much the step changes.`], [s[s.length - 1], "That is a step. How much more is it than the step before?"], [s[0], "That is the first step. How much does it change to make the next one?"], [-2 * k, "Do the steps go up or down from left to right?"]]) })], "@0@");
}
/* ---------- make the graph ---------- */
const KS = [-3, -2, -1.5, -1, -.5, -.25, .25, .5, 1, 1.5, 2, 3];
function pMake(level){
  const M = level === "medium", [k, c] = pick(M ? [[1, -4], [-1, 5], [2, -3], [.5, 1], [1, 3], [-1, 2]] : [[-.5, 4], [2, -5], [-2, 6], [.5, -3], [-.25, 5]]), R = QUA(k, c), at = Math.abs(k) < .5 ? 2 : 2, W = M ? "eq" : pick(["pts", "xint", "eq"]), r = Math.sqrt(-c / k), okX = isInt(r * 2), w = W === "xint" && !(c * k < 0 && okX) ? "pts" : W, px = Math.abs(k) >= 2 ? 1 : 2, py = val(R, px);
  const q = w === "eq" ? `Make the graph of ${eqR(R)}. Drag the vertex, and the purple point.` : w === "pts" ? `Make the parabola with its vertex at ${ptN([0, c])} that goes through ${ptN([px, py])}.` : `Make the parabola with its vertex at ${ptN([0, c])} that crosses the ${X_}-axis at ${nmH(r)}.`, st = { k:k > 0 ? -1 : 1, c:c > 0 ? c - 3 : c + 4 };
  const hi = Math.ceil(Math.max(6, c + 2, val(R, 2) + 1)), lo = Math.floor(Math.min(-6, c - 2, val(R, 2) - 1));
  return MAKEQ({ cat:"pb-make", key:"mk" + w, q, why:() => w === "eq" ? `The ${nmH(c)} on the end puts the vertex at ${ptN([0, c])}. From there, 2 across is ${k > 0 ? "up" : "down"} ${NW(`${nmH(Math.abs(k))} × 4 = ${nmH(Math.abs(4 * k))}`)}, to ${ptN([2, val(R, 2)])}.` : w === "pts" ? `From the vertex to ${ptN([px, py])} is ${px} across and ${nmH(Math.abs(py - c))} ${k > 0 ? "up" : "down"}. ${NW(`${nmH(py - c)} ÷ ${px * px} = ${nmH(k)}`)}, so it is ${eqR(R)}.` : `At ${NW(`${X_} = ${nmH(r)}`)} it has gone ${k > 0 ? "up" : "down"} ${nmH(Math.abs(c))} from the vertex. ${NW(`${nmH(-c)} ÷ ${nmH(r * r)} = ${nmH(k)}`)}: ${eqR(R)}.` }, { win:[-5, 5, lo, hi], sq:32, sqy:Math.min(22, 280 / (hi - lo)), fs:12, pts:w === "pts" ? [[px, py, "", PLN.num]] : w === "xint" ? [[r, 0, "", PLN.num]] : [] }, {
    st, hs:[HV(), Object.assign(HK(2, KS.filter(v => val(QUA(v, st.c), 2) <= 99)), { short:"At x = 2", name:"The point where x = 2", put:(s, x, y) => { s.k = nearV((y - s.c) / 4, KS); return s; }, at:s => [2, clamp(r6(s.c + 4 * s.k), lo, hi)] })], good:{ k, c }, R:s => QUA(s.k, s.c), ans:[{ R }], tell:s => `Vertex: ${ptN([0, s.c])} &nbsp; ${NW(`${LV("k")} = ${nmH(s.k)}`)}`,
    chk:s => { const A = s.c === c, B = eqvR(s.k, k); return A && B || (A ? (s.k > 0 !== k > 0 ? `The vertex is right. It should open ${k > 0 ? "upwards" : "downwards"}.` : "The vertex is right. Is the curve the right width?") : B ? "The width is right. Check the vertex." : "Put the vertex in place first."); } });
}
/* ---------- plot it ---------- */
function pPlot(level){
  const [k, c] = pick(level === "medium" ? [[1, -3], [-1, 4], [1, -5], [-1, 2]] : [[.5, -4], [-.5, 3], [2, -6], [-2, 5]]), R = QUA(k, c), xs = [-2, -1, 0, 1, 2], P = xs.map(x => [x, val(R, x)]), win = [-4, 4, -6, 6];
  const chk = ps => { const bad = ps.filter(p => Math.abs(p[1] - val(R, p[0])) > 1e-9), un = new Set(ps.map(p => p[0])); if(un.size < ps.length) return { nudge:`Each point needs its own ${X_}.` }; if(!bad.length) return true; if(ps.every(p => Math.abs(p[1] - (p[0] < 0 ? -k * p[0] * p[0] + c : val(R, p[0]))) < 1e-9)) return `The left side is upside down. ${NW("(−2)<sup>2</sup>")} is 4, not −4.`; const b = bad[0]; return bad.length > 3 ? `Work out ${Y_} for each ${X_} first.` : `Check ${NW(`${X_} = ${vs(b[0])}`)}: ${NW(`${putIn(R, b[0])} = ${nmH(val(R, b[0]))}`)}.`; };
  return PLOTQ({ cat:"pb-plot", key:"pl" + k + c, q:`Plot ${eqR(R)}. Put a point at ${NW(`${X_} = −2, −1, 0, 1, 2`)}.`, why:() => `The points are ${P.map(p => ptN(p)).join(", ")}. The left side is the mirror image of the right side.` }, { win, sq:36, sqy:25, fs:12, snap:[1, .5] }, 5, chk, P, { join:"curve", ansDraw:(g, line) => curveP(R, win).map(L => line(L, PLN.green, "7 6")).join("") });
}
/* ---------- find k, or the whole equation, from points ---------- */
function pK(level){
  if(level !== "spicy"){ const [k, x] = pick([[3, 2], [2, 3], [.5, 4], [-2, 2], [-1, 5], [5, 2], [.5, 6], [-3, 2]]), y = k * x * x; return NUMQ(GQ({ tab:3, kind:"find", k:k === .5 ? .5 : k < 0 ? -2 : 2, c:0 }, { cat:"pb-k", key:"k" + k, mq:null, q:`${EQN(`${Y_} = ${LV("k")}${X2}`)} goes through ${ptN([x, y])}. What is ${LV("k")}?`, why:() => `Put in ${NW(`${X_} = ${x}`)}: ${X2} = ${x * x}. ${LV("k")} times ${x * x} is ${nmH(y)}, so ${NW(`${LV("k")} = ${nmH(y)} ÷ ${x * x} = ${nmH(k)}`)}.` }), [F(k, { neg:k < 0, frac:k % 1 !== 0, slips:slipL(k, [[y / x, `You divided by ${x}. ${X_} is squared, so divide by ${x}<sup>2</sup> = ${x * x}.`], [x * x / y, "Turn the division round."], [y - x * x, `${LV("k")} multiplies ${X2}. Divide, don’t take away.`], [-k, "Check the sign."]]) })], `${LV("k")} = @0@`); }
  const [k, c, x] = pick([[2, -3, 2], [-1, 7, 3], [.5, 1, 4], [3, -5, 1], [-2, 9, 2], [.5, -6, 2], [-.5, 5, 2]]), R = QUA(k, c), y = val(R, x);
  return EQR({ cat:"pb-k", key:"kc" + k, q:`A parabola has its vertex at ${ptN([0, c])} and goes through ${ptN([x, y])}. What is its equation?`, why:() => `The vertex gives ${EQN(`${Y_} = ${LV("k")}${X2} ${c < 0 ? MINUS : "+"} ${nmH(Math.abs(c))}`)}. From the vertex to the point is ${x} across and ${nmH(Math.abs(y - c))} ${k > 0 ? "up" : "down"}: ${NW(`${LV("k")} = ${nmH(y - c)} ÷ ${x * x} = ${nmH(k)}`)}. So ${eqR(R)}.` }, R, [[QUA(r10(y / (x * x)), c), `Measure from the vertex: from ${nmH(c)} to ${nmH(y)} is ${nmH(Math.abs(y - c))}, not ${nmH(Math.abs(y))}.`], [QUA(r10((y - c) / x), c), `You divided by ${x}. ${X_} is squared, so divide by ${x * x}.`], [QUA(-k, c), `Does it go up or down from the vertex?`], [QUA(k, 0), "The number in front is right. Where is the vertex?"], [QUA(k, y), "The number on the end is where x = 0, at the vertex."], [LIN(r10((y - c) / x), c), "That is a straight line through the two points."]].filter(z => !sameR(z[0], R)));
}
/* ---------- outside: brakes ---------- */
function pBrake(level){
  const B = { tab:5, kind:"brakes" };
  if(level === "medium"){ const v = pick([50, 50, 100, 70]), y = r6(.0064 * v * v), d1 = rd(y, 0); return NUMQ(GQ(B, { cat:"pb-brake", key:"br" + v, start:"first", stop:"first", only:["first"], only2:["first", "show", "fit", "fifty"], view:VP.brake, calc:true, q:`On a dry road a car needs about ${EQN(`${Y_} = 0.0064${X2}`)} metres to stop once the brakes are on, at ${X_} km/h. How far is that at ${v} km/h, to the nearest metre?`, why:() => `Square first: ${NW(`${v}<sup>2</sup> = ${vs(v * v)}`)}. Then ${NW(`0.0064 × ${vs(v * v)} = ${vs(y)}`)}.` }), [F(d1, { dp:0, unit:"m", slips:slipL(d1, [[rd(.0064 * v, 2), `Square the speed first: ${v} × ${v}.`], [rd(.0064 * v * 2, 2), `Squared means times itself: ${v} × ${v}.`], [v * v, "Now multiply by 0.0064."]]) })], "about @0@"); }
  return MC(GQ(B, { cat:"pb-brake", key:"brs", after:true, only:["first", "show", "fit"], view:VP.brake, q:`At 40 km/h a car needs 10 m to stop once the brakes are on. The distance is proportional to the speed squared. About what speed needs 90 m?`, opts:["120 km/h: 3 times as fast", "360 km/h: 9 times as fast", "80 km/h: twice as fast", "130 km/h: 90 more"], whys:[null, "9 times as fast would need 81 times the distance.", "Twice as fast needs 4 times the distance: 40 m.", "Compare by dividing: how many times as far is 90 m?"], two:true, why:() => `90 m is 9 times as far, and ${NW("9 = 3<sup>2</sup>")}. So it is 3 times as fast.` }));
}
/* ---------- a falling ball ---------- */
function pBall(level){
  const h = pick([20, 45, 80, 125]), T = Math.sqrt(h / 5), k = level === "mild" ? pick(["start", "at"]) : pick(["ground", "at"]), t = T - 1 >= 1 ? rnd(1, T - 1) : 1, E = eqR(QUA(-5, h)), q0 = `A ball is dropped from a height of ${h} m. After ${X_} seconds its height is about ${E} metres.`;
  if(k === "start") return MC(GQ({ tab:5, kind:"drop", h }, { cat:"pb-ball", key:"ba0", start:"one", stop:"one", only:["one"], only2:["one", "fall", "graph", "ground"], view:VP.drop, q:`After ${X_} seconds the height of a ball is about ${E} metres. What does the ${h} tell you?`, opts:[`It was dropped from ${h} m`, `It falls ${h} m every second`, `It takes ${h} seconds to land`, `It lands ${h} m away`], whys:[null, `In the first second it falls 5 m: ${NW(`${h} − 5 × 1`)}.`, "x is the time. This number is a height.", "The equation is only about its height."], two:true, why:() => `At the start ${X_} = 0, so ${NW(`${Y_} = ${h} − 0`)}.` }));
  if(k === "at"){ const y = h - 5 * t * t; return NUMQ(GQ({ tab:5, kind:"drop", h }, { cat:"pb-ball", key:"ba" + h, after:t === 1, start:"one", stop:"one", only:["one"], only2:["one", "fall", "graph", "ground"], view:VP.drop, calc:false, q:`${q0} How high is it after ${plur(t, "second", "seconds")}?`, why:() => `${NW(`${h} − 5 × ${t}<sup>2</sup> = ${h} − ${5 * t * t} = ${y}`)}.` }), [F(y, { unit:"m", slips:slipL(y, [[h - 25 * t * t, "Square the time first. Then multiply by 5."], [5 * t * t, "That is how far it has fallen. How high is it?"], [h - 5 * t, t > 1 ? "The time is squared: it falls faster and faster." : ""], [h - 10 * t, "Squared means times itself, not times 2."]].filter(z => z[1])) })], "@0@"); }
  return NUMQ(GQ({ tab:5, kind:"drop", h }, { cat:"pb-ball", key:"bag" + h, after:true, only:["one", "fall", "graph", "rule", "ground"], view:VP.drop, calc:false, q:`${q0} When does it reach the ground?`, why:() => `On the ground the height is 0: ${NW(`5${X2} = ${h}`)}, so ${NW(`${X2} = ${h / 5}`)} and ${X_} = ${T}. The other answer, −${T}, is before it was dropped.` }), [F(T, { unit:"seconds", slips:slipL(T, [[h / 5, `That is ${X2}. Which number squared is ${h / 5}?`], [h / 10, "Find the square root, not half."], [-T, "That is before the ball was dropped."], [h, "That is where it starts."]]) })], "after @0@");
}
/* ---------- over the fence? ---------- */
const PTH = [[5, .2, 4, 2], [5, .2, 3, 2], [10, .1, 8, 5], [10, .1, 6, 5], [6, .5, 3, 2], [8, .5, 3, 3]];
function pThrow(level){
  const [c, a, x, w] = pick(PTH), R = Object.assign(QUA(-a, c), { dec:true }), y = r6(c - a * x * x), ok = y > w;
  return FORMQ({ cat:"pb-throw", key:"th" + c + x, calc:true, q:`A ball flies along ${eqR(R)}. Its highest point is at ${NW(`${X_} = 0`)}, and all the lengths are in metres. A fence at ${NW(`${X_} = ${x}`)} is ${w} m high. Does the ball go over it?`, why:() => `${NW(`${vs(c)} − ${vs(a)} × ${x}<sup>2</sup> = ${vs(c)} − ${vs(r6(a * x * x))} = ${vs(y)}`)} m. The fence is ${w} m high.` }, [rowNum(`The height of the ball there is`, y, { unit:"m", slips:slipL(y, [[r6(c - a * x), `Square ${x} first.`], [r6(c - a * 2 * x), "Squared means times itself, not times 2."], [r6((c - a) * x * x), `Do the power first, then multiply by ${vs(a)}, then take it from ${vs(c)}.`], [r6(a * x * x), `That is how far it has dropped from the top. Take it from ${vs(c)}.`]]) }), { lab:"So the ball", opts:[["y", "Goes over the fence"], ["n", "Hits the fence"]], ans:ok ? "y" : "n", whys:{ y:`Compare ${vs(y)} m with ${w} m.`, n:`Compare ${vs(y)} m with ${w} m.` } }]);
}
/* ---------- a bridge ---------- */
function pBridge(level){
  const [L, T, c] = pick([[10, 6, 1], [10, 7, 2], [20, 13, 1], [20, 10, 2]]), k = r6((T - c) / (L * L)), R = Object.assign(QUA(k, c), { dec:true });
  return EQR(L === 20 && T === 10 ? { cat:"pb-bridge", key:"bd", q:bridgeQ(L, T, c), why:() => bridgeW(L, T, c, k, R) } : GQ({ tab:5, kind:"bridge", L, T, c }, { cat:"pb-bridge", key:"bd", start:"axes", stop:"axes", only:["axes"], only2:["path", "axes", "one", "hang"], view:VP.bridge, q:bridgeQ(L, T, c), why:() => bridgeW(L, T, c, k, R) }), R, [[QUA(r6(T / (L * L)), c), `Measure from the lowest point: the cable goes up ${T - c} m, not ${T} m.`], [QUA(r6((T - c) / L), c), `You divided by ${L}. ${X_} is squared, so divide by ${L}<sup>2</sup> = ${L * L}.`], [QUA(k, 0), `The number in front is right. How high is the cable in the middle?`], [QUA(k, T), `The number on the end is the height where ${X_} = 0, in the middle.`], [QUA(-k, c), "That one opens downwards. The cable hangs down in the middle."]]);
}
const bridgeQ = (L, T, c) => `The cable of a footbridge hangs in a parabola. In the middle, where ${NW(`${X_} = 0`)}, it is ${c} m above the path. At the towers, where ${NW(`${X_} = ${L}`)} and ${NW(`${X_} = −${L}`)}, it is ${T} m above it. What is its equation?`;
const bridgeW = (L, T, c, k, R) => `The vertex is ${ptN([0, c])}. From there to a tower is ${L} across and ${T - c} up: ${NW(`${LV("k")} = ${T - c} ÷ ${vs(L * L)} = ${vs(k)}`)}. So ${eqR(R)}.`;
/* ---------- a given height ---------- */
function pLine(level){
  const [k, c, x] = pick([[1, -4, 3], [2, -5, 3], [-1, 10, 3], [.5, 1, 4], [3, 2, 2], [1, 5, 4], [-2, 20, 3]]), R = QUA(k, c), y = val(R, x);
  return NUMQ({ cat:"pb-line", key:"ln" + k + c, calc:false, unord:true, q:`Where is the height of ${eqR(R)} equal to ${nmH(y)}?`, why:() => `${EQN(`${nmH(y)} = ${rhsH(R)}`)}, so ${NW(`${k === 1 ? "" : k === -1 ? MINUS : nmH(k)}${X2} = ${nmH(y - c)}`)}${Math.abs(k) === 1 && k > 0 ? "" : ` and ${NW(`${X2} = ${nmH(x * x)}`)}`}. Two numbers have that square: ${x} and −${x}.` }, [-x, x].map(v => F(v, { neg:true, w:"co", slips:slipL(v, [[Math.sign(v) * x * x, `That is ${X2}. Which number squared is ${x * x}?`], [val(R, y), "Put the height in for y, not for x."], [Math.sign(v) * x * x / 2, "Find the square root, not half."]]) })), `at ${X_} = @0@ and ${X_} = @1@`);
}
/* ---------- the odd numbers ---------- */
function pSum(level){
  const n = pick([6, 8, 10, 12, 20]), last = 2 * n - 1;
  return NUMQ(GQ({ tab:1, kind:"sq", k:1, c:0, m:4, N:20 }, { cat:"pb-sum", key:"su" + n, start:"grow", stop:"grow", only:["grow"], only2:["grow", "why", "bars", "kind", "far"], view:VP.tiles, calc:false, q:`The borders of a square of tiles need 1, 3, 5, 7… tiles. Use that to add up ${NW(`1 + 3 + 5 + … + ${last}`)}.`, why:() => `Each odd number is one more border, so the sum is a square. ${last} is the border that makes it ${n} wide: ${NW(`${n}<sup>2</sup> = ${n * n}`)}.` }), [F(n * n, { slips:slipL(n * n, [[last * last, `${last} is the last border. How wide is the square then?`], [n, "That is how wide the square is. How many tiles does it have?"], [(n + 1) * (n + 1), "Count the borders again: 1, 3, 5… The first one is the single tile."], [(n - 1) * (n - 1), "Count the borders again: the single tile at the start is one of them."], [n * last, "The borders aren’t all the same size."]]) })], "@0@");
}
/* ---------- when does it stop making sense? ---------- */
const PSTOP = [
  [`The height of a dropped ball is about ${EQN(`${Y_} = 45 − 5${X2}`)} metres after ${X_} seconds. At ${NW(`${X_} = 5`)} it gives −80.`, "The ball landed at 3 seconds, so the equation is only true up to there", [["The ball is 80 m under the ground", "It lands. It doesn’t go into the ground."], ["You can’t put 5 into the equation", "You can. The answer doesn’t fit the story."], ["The ball is 80 m away", "The equation is only about its height."]]],
  [`${EQN(`${Y_} = 0.0064${X2}`)} gives the braking distance at ${X_} km/h. Its graph is half of a parabola. Why is the left half not there?`, "There is no speed less than 0", [["The equation doesn’t work for negative numbers", "It does: (−50)<sup>2</sup> is 2500. Think about what x means."], ["Braking distances are never the same on both sides", "The curve would be the same on both sides. Think about what x means."], ["The left half would be below the axis", "The left half of this parabola is above the axis, like the right half."]]],
  [`A dropped ball reaches the ground when ${EQN(`0 = 80 − 5${X2}`)}. The equation has two answers, 4 and −4. What about −4?`, "It is 4 seconds before the ball was dropped, so it isn’t part of the story", [["The ball reaches the ground twice", "It is dropped once, and it lands once."], ["−4 is a mistake: it doesn’t fit the equation", `${NW("80 − 5 × (−4)<sup>2</sup> = 80 − 80 = 0")}: it does fit.`], ["The ball lands 4 m under the ground", "x is a time, not a height."]]]
];
function pStop(level){
  const i = rnd(0, 2), [q, a, W] = PSTOP[i];
  return MC({ cat:"pb-stop", key:"stop" + i, q:i ? q : `${q} What does that mean?`, opts:[a, ...W.map(z => z[0])], whys:[null, ...W.map(z => z[1])], why:() => "An equation doesn’t know the story. You decide which values make sense." });
}
/* ---------- spot the mistake ---------- */
const PMIS = {
  mild:[[`On ${EQN(`${Y_} = ${X2}`)}, when ${X_} is −3, ${Y_} is −9.`, "It is 9: (−3) × (−3) is positive", [["That’s right", "Multiply −3 by −3. Which sign do you get?"], ["It is −6", "Squared means times itself, not times 2."]], `Put brackets round it: ${NW("(−3)<sup>2</sup> = (−3) × (−3) = 9")}. That is why the graph goes up on both sides.`],
    [`${EQN(`${Y_} = 2${X2}`)}, so when ${X_} = 3, double 3 and square it: 36.`, "Square first: 9. Then double it: 18", [["That’s right", `The little 2 belongs to ${X_} only.`], ["It is 12, because 2 × 3 × 2 = 12", "3<sup>2</sup> is 3 × 3, not 3 × 2."]], `Only ${X_} is squared. ${NW("(2 × 3)<sup>2</sup>")} would be written ${NW(`(2${X_})<sup>2</sup>`)}.`],
    [`${EQN(`${Y_} = ${X2} + 3`)} is ${EQN(`${Y_} = ${X2}`)} moved 3 to the right.`, "It is moved 3 up: 3 is added to every height", [["That’s right", `Put in ${X_} = 0. Where is it now?`], ["It is moved 3 to the left", `Put in ${X_} = 0. Where is it now?`]], "Its vertex is (0, 3)."]],
  medium:[[`${EQN(`${Y_} = 3${X2}`)} is narrower than ${EQN(`${Y_} = ${X2}`)}, so it is a different shape.`, "It is the same shape at a different size: zoom in on one and it fits the other", [["That’s right: narrow and wide are two shapes", "Every circle is the same shape, big or small. Parabolas are like that too."], ["It is wider, not narrower", `At ${X_} = 1 it is already 3 high. It gets up sooner.`]], `Make ${EQN(`${Y_} = 3${X2}`)} three times as big, across and up, and it fits ${EQN(`${Y_} = ${X2}`)} exactly.`],
    [`${EQN(`${Y_} = ${X2}`)} gets so steep that it never reaches ${NW(`${X_} = 100`)}.`, "It does: 100 can be squared, so (100, 10 000) is on the graph", [["That’s right: it goes straight up in the end", `There is a height for every ${X_}.`], ["It reaches 100, but not 101", "101 can be squared too."]], `Every number has a square, so there is a point above every ${X_}. The curve gets steeper and never goes straight up.`]],
  spicy:[[`${EQN(`${Y_} = ${X2} + 4`)} crosses the ${X_}-axis at 2 and −2, because ${NW("2<sup>2</sup> = 4")}.`, `It never crosses it: ${NW(`${X2} = −4`)} has no answer`, [["That’s right", `Put in 2: ${NW("4 + 4 = 8")}, not 0.`], ["It crosses it at 4", `4 is where it crosses the ${Y_}-axis.`]], `${EQN(`${Y_} = ${X2} − 4`)} crosses at 2 and −2. This one has its vertex at (0, 4) and opens upwards.`],
    ["Twice the speed needs twice the distance to stop.", "It needs about 4 times the distance, because the speed is squared", [["That’s right", "10 m at 40 km/h, but about 41 m at 80 km/h."], ["It needs about 8 times the distance", "8 is 2 × 2 × 2. The speed is squared, not cubed."]], "Twice as fast is 2 × 2 = 4 times as far. That is why small changes in speed matter so much."],
    [`${EQN(`${Y_} = ${X2}`)} and ${EQN(`${Y_} = ${X2} − 4`)} get closer together as you go up.`, "Measured straight up, they are always 4 apart", [["That’s right: you can see it on the graph", `Work out both heights at ${X_} = 10: 100 and 96.`], ["They cross in the end", "One is always 4 less than the other."]], "They only look closer because the curves are so steep there."]]
};
function pMis(level){
  const [c, a, W, why] = pick(PMIS[level] || PMIS.mild), who = pick(PEOPLE);
  return MC({ cat:"pb-mis", key:"mis" + c.length, q:`${CLAIM(who, `“${c}”`)}<br>What would you say to ${who}?`, opts:[a, ...W.map(z => z[0])], whys:[null, ...W.map(z => z[1])], why:() => why });
}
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
   MIXED — the questions that are only here: an earlier topic, seen again
   as one of the three relationships.
   ===================================================================== */
/* ---------- simple and compound interest ---------- */
function xInt(level){
  const P = pick([1000, 2000, 500]), p = pick([10, 20, 5]), n = level === "mild" || p === 5 ? 2 : 3, a = r6(1 + p / 100), S1 = P * (1 + n * p / 100), C1 = r6(P * Math.pow(a, n)), sw = Math.random() < .5;
  return FORMQ(AQ({ tab:5, kind:"save", c:1000, p:10 }, { cat:"mx-int", key:"int", calc:true, after:true, mq:P === 1000 && p === 10 ? { tab:5, kind:"save", c:1000, p:10 } : null, only:["y1", "y2", "five", "run", "rule"], view:"Two bank accounts", q:`${money(P)} is put in the bank for ${wordN(n)} years at ${p}% a year. How much is there in the end, with simple interest and with compound interest?`, why:() => `Simple: ${NW(`${money(P * p / 100)}`)} every year, ${NW(`${vs(P)} + ${n} × ${vs(P * p / 100)} = ${vs(S1)}`)}. Compound: ${NW(`× ${vs(a)}`)} every year, ${NW(`${vs(P)} × ${vs(a)}<sup>${n}</sup> = ${vs(C1)}`)}.` }), [
    rowNum("Simple", S1, { slips:slipL(S1, [[P * p / 100 * n, "That is only the interest. Add it to what was put in."], [C1, "That is compound interest. Simple interest is the same amount every year."]]) }, { pre:() => "$" }), rowNum("Compound", C1, { slips:slipL(C1, [[S1, "That is simple interest. With compound interest the interest earns interest."], [r6(C1 - P), "That is only the interest. How much is there in all?"], [r6(P * Math.pow(a, n - 1)), `That is after ${n - 1} ${n === 2 ? "year" : "years"}.`]]) }, { pre:() => "$" }),
    rowPick("Compound interest is", [["Exponential"], ["Linear", "That is simple interest: the same amount every year."], ["Quadratic", "Check what stays the same: is it the multiplier?"]], ["b", "c", "a"]), BEC([[`it is ${NW("× " + vs(a))} every year`], [`it goes up by ${money(P * p / 100)} every year`, "Only in the first year."], ["the interest is squared", "Nothing is squared. The number of years is the index."]], "because")]);
}
/* ---------- the biggest rectangle ---------- */
function xArea(level){
  const p = pick([20, 24, 28]), h = p / 2, ask = level === "sweet" ? 2 : pick([2, 3]), xs = [1, 2, 3, 4, 5], A = x => x * (h - x);
  return FORMQ({ cat:"mx-area", key:"rect", q:`${p} m of fence goes round a rectangle that is ${X_} m wide.${tabQ([1, 2, 3, 4], [1, 2, 3, 4].map(x => x === ask ? "?" : A(x)), { hx:"Width", hy:"Area" })}`, why:() => `Width and length add to ${h}. At ${ask} wide it is ${h - ask} long: ${NW(`${ask} × ${h - ask} = ${A(ask)}`)}. The steps in the area are ${listS(stepsL([1, 2, 3, 4, 5].map(A)))}: each one is 2 less. It is biggest as a square, ${h / 2} by ${h / 2}.` }, [
    rowNum(`The area when it is ${ask} m wide is`, A(ask), { unit:`m${"<sup>2</sup>"}`, slips:slipL(A(ask), [[ask * p, `All four sides add to ${p}. How long is it?`], [ask * (p - ask), `All four sides add to ${p}: two widths and two lengths.`], [ask * ask, "It isn’t a square yet. How long is it?"], [ask * (p - 2 * ask), "That is both lengths together. How long is one?"]]) }),
    rowNum(`The area is biggest when it is this wide:`, h / 2, { unit:"m", slips:slipL(h / 2, [[h, "Then there is nothing left for the other two sides."], [p / 2 - 1, `Try it: the area is ${A(h - 1)}.`], [4, h / 2 === 4 ? "" : "The areas go on growing after the table ends."]].filter(z => z[1])) }),
    rowPick("The area is", [["quadratic: the step changes by the same amount"], ["linear: the fence is the same length", "The perimeter stays the same. The steps in the area don’t."], ["exponential: the multiplier is the same", `${A(2)} ÷ ${A(1)} isn’t the same as ${A(3)} ÷ ${A(2)}.`]])]);
}
/* ---------- where a line meets a curve ---------- */
function xMeet(level){
  const Z = level === "medium" ? [[QUA(1, 0), LIN(1, 2), -1, 2], [QUA(1, 0), LIN(2, 3), -1, 3], [QUA(1, -4), LIN(1, 2), -2, 3], [EXP(2, 1), LIN(1, 1), 0, 1]] : [[QUA(1, -4), LIN(-1, -2), -2, 1], [QUA(-1, 6), LIN(1, 0), -3, 2], [QUA(.5, 0), LIN(1, 4), -2, 4], [EXP(2, 1), LIN(2, 0), 1, 2], [QUA(-1, 4), LIN(-2, 1), -1, 3]], [A, B, u, v] = pick(Z), ys = [val(A, u), val(A, v)], lo = Math.floor(Math.min(-1, A.t === "quad" && A.k > 0 ? A.c : 0, ...ys) - 1), hi = Math.ceil(Math.max(...ys, A.t === "quad" && A.k < 0 ? A.c : 0) + 1.4);
  const o = { win:[-5, 5, lo, hi], sq:31, sqy:Math.min(28, 290 / (hi - lo)), fs:12 }, show = level === "medium";
  return NUMQ({ cat:"mx-meet", key:"mt" + A.t, pic:show ? gridR(o, [{ R:A, c:PLN.teal }, { R:B, c:"#c2410c" }]) : "", calc:false, unord:true, q:show ? `These are ${eqR(A)} and ${eqR(B)}. For which two values of ${X_} are they at the same height?` : `For which two values of ${X_} do ${eqR(A)} and ${eqR(B)} give the same ${Y_}? Try whole numbers from −4 to 4.`, why:() => `At ${NW(`${X_} = ${vs(u)}`)}: ${NW(`${putIn(A, u)} = ${nmH(val(A, u))}`)} and ${NW(`${putIn(B, u)} = ${nmH(val(B, u))}`)}. At ${NW(`${X_} = ${v}`)}: ${NW(`${putIn(A, v)} = ${nmH(val(A, v))}`)} and ${NW(`${putIn(B, v)} = ${nmH(val(B, v))}`)}.` }, [u, v].map((x, i) => F(x, { neg:true, w:"co", slips:slipL(x, [[ys[i], "That is the height. Read the value on the x-axis."], [-x, "Put it into both equations: do you get the same height?"], [A.c, "Put it into both equations: do you get the same height?"]].filter(z => z[0] !== [v, u][i])) })), `${X_} = @0@ and ${X_} = @1@`);
}
/* ---------- chance, again and again ---------- */
function xCoin(level){
  const [w, d, n] = pick(level === "sweet" ? [["heads in a row with a fair coin", 2, 2], ["heads in a row with a fair coin", 2, 3], ["sixes in a row with a fair die", 6, 2]] : [["heads in a row with a fair coin", 2, 4], ["heads in a row with a fair coin", 2, 5], ["sixes in a row with a fair die", 6, 3]]), y = 1 / Math.pow(d, n);
  return NUMQ({ cat:"mx-coin", key:"coin" + d, calc:false, q:`What is the probability of ${wordN(n)} ${w}?`, why:() => `Multiply by ${NW(FR(1, d))} once for each one: ${NW(`${pr(FR(1, d))}<sup>${n}</sup> = ${FR(1, vs(Math.pow(d, n)))}`)}. It is exponential: each one more makes it ${d} times as unlikely.` }, [F(y, { frac:true, slips:slipL(y, [[1 / d / n, `Multiply the chances: ${Array.from({ length:n }, () => `1/${d}`).join(" × ")}.`], [n / d, "That adds the chances. For one after another, multiply."], [1 / d, "That is for the first one only."]]) })], "@0@");
}
/* ---------- twice, three times as long ---------- */
function xCube(level){
  const t = level === "spicy" ? pick([2, 3]) : 2, W = t === 2 ? "twice" : "3 times";
  return FORMQ({ cat:"mx-cube", key:"cube", q:`One cube is ${W} as wide as another. How many times as big is each of these?`, why:() => `The edges are ${NW(`12${X_}`)}: ${t} times. The surface area is ${NW(`6${X2}`)}: ${NW(`${t}<sup>2</sup> = ${t * t}`)} times. The volume is ${NW(`${X_}<sup>3</sup>`)}: ${NW(`${t}<sup>3</sup> = ${t * t * t}`)} times.` }, [
    rowNum("All its edges together", t, { unit:"times", slips:slipL(t, [[12 * t, `There are 12 edges on both cubes. How many times as long is each one?`], [t * t, "That is for the surface area."]]) }), rowNum("Its surface area", t * t, { unit:"times", slips:slipL(t * t, [[t, `Each face is ${t} times as wide and ${t} times as high.`], [6 * t * t, "Both cubes have 6 faces. How many times as big is each one?"], [t * t * t, "That is for the volume."]]) }), rowNum("Its volume", t * t * t, { unit:"times", slips:slipL(t * t * t, [[t, `It is ${t} times as wide, as deep and as high.`], [t * t, `It is ${t} times as wide, as deep and as high.`], [3 * t, `Multiply: ${t} × ${t} × ${t}.`]]) }),
    rowPick("The one that is quadratic is", [["the surface area"], ["the edges", "They go up by the same amount for every 1 cm: linear."], ["the volume", `That has ${X_}<sup>3</sup>. Quadratic has ${X2}.`]], ["b", "a", "c"])]);
}
/* ---------- an index law, on the graph ---------- */
function xIndex(level){
  const a = level === "sweet" ? 2 : pick([2, 3]), n = a === 3 ? 2 : pick([2, 3, 4]), m = Math.pow(a, n), bk = level !== "sweet" && Math.random() < .5;
  return NUMQ({ cat:"mx-index", key:"idx" + a, calc:false, q:`Start anywhere on ${eqR(EXP(a, 1))} and go ${n} to the ${bk ? "left" : "right"}. What is the height ${bk ? "divided" : "multiplied"} by?`, why:() => `Each 1 to the ${bk ? "left divides" : "right multiplies"} by ${a}, so ${n} of them is ${NW(`${a}<sup>${n}</sup> = ${m}`)}. That is the index law ${NW(`${a}<sup>${X_}</sup> ${bk ? "÷" : "×"} ${a}<sup>${n}</sup> = ${a}<sup>${X_} ${bk ? MINUS : "+"} ${n}</sup>`)}.` }, [F(m, { slips:slipL(m, [[a * n, `Multiply by ${a}, and by ${a} again: not ${a} × ${n}.`], [n, `That is how far across. Each 1 across is × ${a}.`], [a, `That is for 1 across.`], [m / a, "One more."], [m * a, "One too many."]]) })], `${bk ? "÷" : "×"} @0@`);
}
/* ---------- which pizza? ---------- */
function xPizza(level){
  const [a, b, pa, pb] = pick([[20, 30, 10, 18], [20, 40, 9, 24], [15, 30, 6, 18]]), k = r6(b * b / (a * a)), t = r6(b / a);
  return FORMQ({ cat:"mx-pizza", key:"pizza", calc:true, q:`A round pizza ${a} cm across costs ${money(pa)}. The same pizza ${b} cm across costs ${money(pb)}.`, why:() => `It is ${vs(t)} times as wide, so it has ${NW(`${vs(t)}<sup>2</sup> = ${vs(k)}`)} times as much pizza. It costs only ${vs(r6(pb / pa))} times as much.` }, [
    rowNum("The big one has this many times as much pizza:", k, { slips:slipL(k, [[t, `That is how many times as wide. The area grows with the square of the width.`], [b - a, "Compare by dividing, not by taking away."], [r6(pb / pa), "That is how many times as much it costs."]]) }), rowPick("The better value is", [["the big one"], ["the small one", `The big one has ${vs(k)} times as much for ${vs(r6(pb / pa))} times the price.`]], ["b", "a"])]);
}
/* ---------- a car that loses value ---------- */
function xCar(level){
  const c = pick([20000, 30000, 40000]), p = pick([10, 20]), n = pick([2, 3]), a = r6(1 - p / 100), y = r6(c * Math.pow(a, n));
  return NUMQ({ cat:"mx-car", key:"car", calc:true, q:`A car costs ${money(c)}. Every year it loses ${p}% of what it is worth then. What is it worth after ${wordN(n)} years?`, why:() => `Losing ${p}% leaves ${vs(100 * a)}%: ${NW(`× ${vs(a)}`)} every year. ${NW(`${vs(c)} × ${vs(a)}<sup>${n}</sup> = ${vs(y)}`)}.` }, [F(y, { slips:slipL(y, [[c * (1 - n * p / 100), `Only the first year takes ${p}% of ${money(c)}. After that it is ${p}% of less.`], [r6(c * Math.pow(p / 100, n)), "That keeps only the part that is lost. How much is left each year?"], [r6(c * a), "That is after 1 year."], [r6(c - y), "That is how much it has lost."]]) })], "$ @0@");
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
