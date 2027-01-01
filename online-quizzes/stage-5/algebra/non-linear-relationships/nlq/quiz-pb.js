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
