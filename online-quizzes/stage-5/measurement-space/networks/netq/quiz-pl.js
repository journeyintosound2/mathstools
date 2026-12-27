/* =====================================================================
   NETWORKS — STUDENT QUIZZES (2026-12-25)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/networks-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), and the engines
   of the teaching tools Only the Joins Matter (ENG.oj), Every Bridge
   Once (ENG.eb) and Untangle It (ENG.ut), cut and wrapped by engines.py.
   Fix an engine in its tool (or in tools/relate), then re-run
   tools/networks-quiz/build.py.

   Four pages, one engine (window.NTQ.scope): Networks (nw) · Trails and
   Bridges (tb) · Planar Graphs and Euler's Formula (pl) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions. Stage 5 (Path):
   MA5-NET-P-01.

   Many answers are MADE on the network itself: click vertices, walk along
   edges, drag the vertices, join them up. Any right answer is right: the
   answer is tested, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, clicked
   or drawn is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"networks-mixed-student-quiz", title:"Networks: Mixed", short:"Mixed", mastery:"networks-mixed" }, window.NTQ || {});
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
const SETQ = { what:true, lev:"mix" };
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
ENG.ut = (function(HOOK){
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
     UNTANGLE IT: settings
     ===================================================================== */
  const STORE = "mmt.untangleIt.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Untangle it", 2:"Never?", 3:"Faces", 4:"What stays the same?", 5:"Use it" };
  const SET0 = { tab:1, lev:"mix", what:true };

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


  /* ================= relate/net.js: networks (the Networks series) =================
     After stage.js and steps.js. A network is { n, E:[[a, b, bend?], …] }: vertices are 0, 1, 2 …; a loop is [a, a]; two edges between the same vertices are two entries.
       words      NT("ABCD", "AB AB BC DD") reads one written with letters · joinsH(N, nm) A–B, A–C as HTML · LET the letters
       what is so degN every degree (a loop counts twice) · oddN the odd ones · inc(N, v) its edges [i, the other end, side] · piecesN which piece each vertex is in ({ p, c }) · dropN(N, v) without that vertex's edges
                  walkN(N) "circuit", "trail" or "" (every edge once?) · routeN(N, s) one such walk, as edges · bestN(N) the longest walk that uses no edge twice · sameN(A, B) a matching, or null · sigN
       places     a place is [x, y] from 0 to 1. ringP(n), spots: SPOTS[n] ways to set out n vertices · okLay(N, P) no vertex sits on an edge · crossN(N, P) how many crossings · layN(N, o) a good way to set it out, laidOut(N, P) a different one
                  fitP(P, box) onto the board
       pictures   edgeP(N, P, i) the 25 points of an edge from its first vertex to its second (a loop is a small ring; edges between the same two vertices bend apart)
                  netS(sp, key, N, P, o) draws it · endS(sp, key, N, P, v, t, o) counts the edge ends at a vertex · tagS a number beside a vertex · miniN(N, P, o) a small one to choose from
                  nearV, nearE what is under the finger
       questions  askD(q, [[words, reason], …]) the first is right · Yes · netAdd(add, q) wraps the kit's add: the choices are mixed
     ================= */
  const LET = "ABCDEFGHIJ", LET2 = "PQRSTUVW";
  function NT(names, s){ const id = c => names.indexOf(c); return { n:names.length, E:s.split(/\s+/).filter(Boolean).map(e => [id(e[0]), id(e[1])]) }; }
  const cpN = N => ({ n:N.n, E:N.E.map(e => e.slice()) });
  const degN = N => { const d = new Array(N.n).fill(0); N.E.forEach(([a, b]) => { d[a]++; d[b]++; }); return d; };
  const oddN = N => degN(N).map((d, i) => d % 2 ? i : -1).filter(i => i >= 0);
  const inc = (N, v) => { const L = []; N.E.forEach(([a, b], i) => { if(a === v) L.push([i, b, 0]); if(b === v) L.push([i, a, 1]); }); return L; };
  const joined = (N, a, b) => N.E.filter(e => e[0] === a && e[1] === b || e[0] === b && e[1] === a).length;
  function piecesN(N, skip){ const p = new Array(N.n).fill(-1); let c = 0; for(let s = 0; s < N.n; s++){ if(p[s] >= 0 || skip && skip.has(s)) continue; const Q_ = [s]; p[s] = c; while(Q_.length){ const v = Q_.pop(); inc(N, v).forEach(([, w]) => { if(p[w] < 0 && !(skip && skip.has(w))){ p[w] = c; Q_.push(w); } }); } c++; } return { p, c }; }
  const dropN = (N, v) => ({ n:N.n, E:N.E.filter(e => e[0] !== v && e[1] !== v) });
  /* every edge once? All the edges in one piece, and no odd vertices (back to the start) or two (from one of them to the other) */
  function walkN(N){ const d = degN(N), P = piecesN(N), S_ = new Set(P.p.filter((c, i) => d[i])); if(S_.size > 1) return ""; const o = oddN(N).length; return o === 0 ? "circuit" : o === 2 ? "trail" : ""; }
  function routeN(N, s){
    if(!walkN(N)) return null; const o = oddN(N); if(s == null) s = o.length ? o[0] : N.E[0][0]; if(o.length && !o.includes(s)) return null;
    const used = new Set(), st = [[s, -1]], out = []; while(st.length){ const [v, e] = st[st.length - 1], nx = inc(N, v).find(([i]) => !used.has(i)); if(nx){ used.add(nx[0]); st.push([nx[1], nx[0]]); } else { st.pop(); if(e >= 0) out.push(e); } }
    out.reverse(); return { s, e:out };
  }
  /* the longest walk with no edge twice, by trying them all (small networks only) */
  function bestN(N){ let best = { s:0, e:[] }; const go = (s, v, L, U) => { if(L.length > best.e.length) best = { s, e:L.slice() }; if(best.e.length === N.E.length) return; const seen = new Set(); inc(N, v).forEach(([i, w]) => { if(U.has(i) || seen.has(w)) return; seen.add(w); U.add(i); L.push(i); go(s, w, L, U); L.pop(); U.delete(i); }); }; for(let s = 0; s < N.n && best.e.length < N.E.length; s++) go(s, s, [], new Set()); return best; }
  const matN = N => { const M = [...Array(N.n)].map(() => new Array(N.n).fill(0)); N.E.forEach(([a, b]) => { M[a][b]++; if(a !== b) M[b][a]++; }); return M; };
  /* a matching m (vertex v of A goes with m[v] of B), or null. all:true gives every one */
  function sameN(A, B, all){
    if(A.n !== B.n || A.E.length !== B.E.length) return all ? [] : null; const a = degN(A), b = degN(B), MA = matN(A), MB = matN(B), m = [], used = new Set(), out = [];
    const go = i => { if(i === A.n){ out.push(m.slice()); return !all; } for(let j = 0; j < B.n; j++){ if(used.has(j) || a[i] !== b[j] || MA[i][i] !== MB[j][j]) continue; let ok = true; for(let k = 0; k < i && ok; k++) ok = MA[i][k] === MB[j][m[k]]; if(!ok) continue; used.add(j); m[i] = j; if(go(i + 1)) return true; used.delete(j); } return false; };
    go(0); return all ? out : out[0] || null;
  }
  const sortD = d => d.slice().sort((x, y) => y - x), sigN = N => N.n + ":" + N.E.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])].join("-")).sort().join(",");
  const permN = (N, m) => ({ n:N.n, E:N.E.map(e => [m[e[0]], m[e[1]]].concat(e.slice(2))) });
  const joinsH = (N, nm) => N.E.map(e => [e[0], e[1]].sort((x, y) => x - y)).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(([a, b]) => `<span class="nw">${esc(nm[a])}–${esc(nm[b])}</span>`).join(", ");

  /* ---------------- where the vertices go ---------------- */
  const ringP = (n, r0, k) => [...Array(n).keys()].map(i => { const a = (r0 == null ? -90 : r0) * Math.PI / 180 + i * 2 * Math.PI / n; return [.5 + (k || .5) * Math.cos(a), .5 + (k || .5) * Math.sin(a)]; });
  const SPOTS = {
    1:[[[.5, .5]]], 2:[[[.1, .5], [.9, .5]]], 3:[ringP(3), [[0, .9], [.5, .2], [1, .8]]],
    4:[[[0, 0], [1, 0], [1, 1], [0, 1]], [[.5, 0], [1, .55], [.5, 1], [0, .45]], [[.5, 0], [1, 1], [0, 1], [.5, .6]], [[0, .2], [.36, .95], [.66, .05], [1, .8]]],
    5:[ringP(5), [[0, 0], [1, 0], [1, 1], [0, 1], [.5, .46]], [[.5, 0], [1, .4], [1, 1], [0, 1], [0, .4]], [[0, .1], [.25, .95], [.5, .15], [.75, .9], [1, .2]], [[0, .5], [.34, 0], [.38, 1], [.72, .36], [1, .86]]],
    6:[ringP(6, 0), [[0, .06], [.5, 0], [1, .06], [0, .94], [.5, 1], [1, .94]], [[.5, 0], [1, 1], [0, 1], [.5, .42], [.68, .76], [.32, .76]], ringP(5).concat([[.5, .53]]), [[0, .3], [.3, 1], [.36, 0], [.68, .92], [.72, .12], [1, .66]]],
    7:[ringP(7), ringP(6, 0).concat([[.52, .47]]), [[0, .5], [.26, 0], [.28, 1], [.56, .44], [.76, 0], [.8, 1], [1, .5]]],
    8:[ringP(8, -67.5), ringP(7).concat([[.5, .52]]), [[0, 0], [.34, .1], [.68, 0], [1, .12], [0, 1], [.33, .88], [.66, 1], [1, .86]]]
  };
  /* no vertex sits on (or close to) an edge that isn't its own */
  function okLay(N, P, m){ m = m || .11; for(let i = 0; i < N.n; i++) for(let j = 0; j < i; j++) if(dist(P[i], P[j]) < .22) return false; return N.E.every(([a, b]) => a === b || P.every((p, v) => v === a || v === b || dSegU(p, P[a], P[b]) >= m)); }
  const dSegU = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const sideU = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const crossU = (a, b, c, d) => sideU(a, b, c) * sideU(a, b, d) < -1e-9 && sideU(c, d, a) * sideU(c, d, b) < -1e-9;
  function crossN(N, P){ let n = 0; N.E.forEach(([a, b], i) => { if(a === b) return; for(let j = 0; j < i; j++){ const [c, d] = N.E[j]; if(c === d || a === c || a === d || b === c || b === d) continue; if(crossU(P[a], P[b], P[c], P[d])) n++; } }); return n; }
  /* o.R a random source, o.not places it must not look like (o.notN: the network there, if it is numbered another way), o.many: as tangled as it can be, o.top how many tries. The fewest crossings win, unless many */
  function layN(N, o){
    o = o || {}; const R = o.R || Math.random, T = SPOTS[N.n] || [ringP(N.n)]; let best = null, bs = 1e9;
    for(let i = 0; i < (o.top || 260); i++){
      const S_ = T[Math.floor(R() * T.length)], p = [...S_.keys()]; for(let j = p.length - 1; j > 0; j--){ const k = Math.floor(R() * (j + 1)); [p[j], p[k]] = [p[k], p[j]]; }
      const P = p.map(j => S_[j].slice()); if(!okLay(N, P)) continue; if(o.not && !unlike(o.notN || N, o.not, N, P)) continue;
      const c = crossN(N, P), s = (o.many ? Math.abs(c - o.many) : c) + R() * .5; if(s < bs){ bs = s; best = P; } if(s < .5 && i > 30) break;
    }
    return best || ringP(N.n);
  }
  /* do two drawings look different? The places, and which places are joined, whoever is at each one. Turned over or upside down is still the same picture */
  function unlike(N, P, M, Q_){ const key = (N_, P_, fx, fy) => N_.E.map(([a, b]) => [a, b].map(v => [Math.round((fx ? 1 - P_[v][0] : P_[v][0]) * 5), Math.round((fy ? 1 - P_[v][1] : P_[v][1]) * 5)].join()).sort().join(">")).sort().join("|"), k = key(M, Q_); return ![[0, 0], [1, 0], [0, 1], [1, 1]].some(([x, y]) => key(N, P, x, y) === k) && !nearL(N, P, M, Q_, .2); }
  /* could every dot stay close to where it is? L: how close */
  function nearL(N, P, M, Q_, L){ return sameN(N, M, true).some(m => [[0, 0], [1, 0], [0, 1], [1, 1]].some(([x, y]) => P.every((p, v) => Math.hypot((x ? 1 - p[0] : p[0]) - Q_[m[v]][0], (y ? 1 - p[1] : p[1]) - Q_[m[v]][1]) < L))); }
  /* the places, in a box on the board: stretched to fit, but never more than top times as wide as it is tall */
  function fitP(P, b, top){ let w = b.w, h = b.h; const m = top || 1.7; if(w > h * m) w = h * m; if(h > w * 1.25) h = w * 1.25; const x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2; return P.map(p => [x + p[0] * w, y + p[1] * h]); }

  /* ---------------- the picture ---------------- */
  const NSEG = 24, qBez = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; }, cBez = (a, c, d, b, t) => { const u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; return [p * a[0] + q * c[0] + r * d[0] + s * b[0], p * a[1] + q * c[1] + r * d[1] + s * b[1]]; };
  const vR = () => G.u * .92;
  function edgeP(N, P, i, o){
    const [a, b, bend] = N.E[i], T = [...Array(NSEG + 1).keys()].map(t => t / NSEG), gap = (o && o.gap) || G.u * 1.25;
    if(a === b){   // a loop leans away from the middle, and from the other edges
      const c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], nth = N.E.slice(0, i).filter(e => e[0] === a && e[1] === a).length, p = P[a];
      let g = bend != null ? bend : dist(c, p) < 2 ? -Math.PI / 2 : Math.atan2(p[1] - c[1], p[0] - c[0]); g += nth * 1.25;
      const L = G.u * 4.1 * ((o && o.lk) || 1), s = .56, c1 = [p[0] + L * Math.cos(g - s), p[1] + L * Math.sin(g - s)], c2 = [p[0] + L * Math.cos(g + s), p[1] + L * Math.sin(g + s)]; return T.map(t => cBez(p, c1, c2, p, t));
    }
    const lo = Math.min(a, b), hi = Math.max(a, b), same = [...N.E.keys()].filter(j => Math.min(...N.E[j].slice(0, 2)) === lo && Math.max(...N.E[j].slice(0, 2)) === hi), k = same.indexOf(i), p = P[lo], q = P[hi], d = dist(p, q) || 1;
    const off = (k - (same.length - 1) / 2) * Math.min(gap, d * .3) * 2 + (bend || 0) * d, n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d], m = [(p[0] + q[0]) / 2 + 2 * off * n[0], (p[1] + q[1]) / 2 + 2 * off * n[1]], L = T.map(t => qBez(p, m, q, t));
    return a === lo ? L : L.reverse();
  }
  /* the point on an edge that is r from where it starts, and the middle of it */
  function alongP(pts, r){ for(let i = 1; i < pts.length; i++) if(dist(pts[i], pts[0]) >= r){ const a = dist(pts[i - 1], pts[0]), b = dist(pts[i], pts[0]); return lerp2(pts[i - 1], pts[i], clamp((r - a) / (b - a || 1), 0, 1)); } return pts[pts.length >> 1]; }
  const midP = pts => pts[pts.length >> 1], partP = (pts, a, b) => { const n = pts.length - 1, at = t => { const x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return lerp2(pts[i], pts[i + 1], x - i); }, L = [at(a)]; for(let i = 0; i <= n; i++) if(i / n > a + 1e-6 && i / n < b - 1e-6) L.push(pts[i]); L.push(at(b)); return L; };
  /* o: nm the names in the vertices (none: plain dots) · r how big · o opacity · vo(v), eo(i) one vertex or edge · vc(v), vf(v) its edge and fill · ec(i), ew(i) an edge's colour and thickness · part f: only the two ends of every edge, up to f of the way · z the layer of the edges */
  function netS(sp, key, N, P, o){
    o = o || {}; const u = G.u, r = o.r || (o.nm ? vR() : u * .42), op = o.o == null ? 1 : o.o; if(op <= .003) return;
    N.E.forEach((e, i) => {
      const a = op * (o.eo ? o.eo(i) : 1), c = o.ec && o.ec(i) || COL.line, sw = (o.ew && o.ew(i) || 1) * Math.max(2.6, u * .19), pts = edgeP(N, P, i, o); if(a <= .003) return;
      if(o.part != null && o.part < .5){ sp.push(plS(key + "e" + i, partP(pts, 0, o.part), c, { sw, z:o.z || 1, o:a, soft:o.soft }), plS(key + "f" + i, partP(pts, 1 - o.part, 1), c, { sw, z:o.z || 1, o:a, soft:o.soft })); return; }
      sp.push(plS(key + "e" + i, pts, c, { sw, z:o.z || 1, o:a, soft:o.soft }));
    });
    P.forEach((p, v) => {
      const a = op * (o.vo ? o.vo(v) : 1); if(a <= .003 || v >= N.n) return; const c = o.vc && o.vc(v) || COL.tealD, f = o.vf && o.vf(v) || (o.nm ? "#fff" : c);
      sp.push({ t:"cir", k:key + "v" + v, x:p[0], y:p[1], r, c, fill:f, sw:Math.max(2, u * .15), o:a, z:3, keep:a > .3 ? { x0:p[0] - r, x1:p[0] + r, y0:p[1] - r, y1:p[1] + r } : null });
      if(o.nm && o.nm[v] != null) sp.push(txS(key + "n" + v, p[0], p[1] + r * .4, o.nm[v], { fs:r * 1.16, cls:"ui", c:o.nc && o.nc(v) || COL.ink, fix:true, halo:false, z:4, o:a, own:true }));
    });
  }
  /* the edge ends at vertex v, numbered one after the other as t goes from 0 to 1, clockwise from the top */
  function endsAt(N, P, v, o){
    const r = (o && o.r || vR()) + G.u * .95, u = G.u, L = inc(N, v).map(([i, , s]) => { const e = edgeP(N, P, i, o), pts = s ? e.slice().reverse() : e, p = alongP(pts, r); return { i, s, p, pts, a:(Math.atan2(p[0] - P[v][0], -(p[1] - P[v][1])) + 2 * Math.PI) % (2 * Math.PI) }; }).sort((x, y) => x.a - y.a);
    L.forEach((z, j) => { for(let k = 0, q = r; k < 14 && L.slice(0, j).some(w => dist(w.p, z.p) < u * 1.32); k++){ q += u * .3; const p = alongP(z.pts, q); if(dist(p, P[v]) < q - u * .1) break; z.p = p; } }); return L;   // edges that leave close together: the numbers step outwards
  }
  function endS(sp, key, N, P, v, t, o){ const L = endsAt(N, P, v, o), u = G.u; L.forEach((z, j) => { const f = seg(t * L.length, j, j + .7); if(f <= 0) return; const r = u * .62 * (.5 + .5 * f); sp.push({ t:"cir", k:key + "c" + j, x:z.p[0], y:z.p[1], r, c:"#fff", fill:COL.step, sw:1.6, o:f * ((o && o.o) == null ? 1 : o.o), z:4, keep:{ x0:z.p[0] - r, x1:z.p[0] + r, y0:z.p[1] - r, y1:z.p[1] + r } }, txS(key + "t" + j, z.p[0], z.p[1] + u * .27, String(j + 1), { fs:u * .78, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:f * ((o && o.o) == null ? 1 : o.o) })); }); }
  /* a number beside a vertex: outside the network if it can be */
  function tagS(sp, key, N, P, v, h, o){
    o = o || {}; const u = G.u, r = o.r || vR(), c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], p = P[v], fs = o.fs || u * .95, D = r + fs * .85;
    const A = inc(N, v).map(([i, , s]) => { const pts = edgeP(N, P, i, o), q = alongP(s ? pts.slice().reverse() : pts, D); return Math.atan2(q[1] - p[1], q[0] - p[0]); }), out = Math.atan2(p[1] - c[1], p[0] - c[0]);
    const dA = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }, sc = g => (A.length ? Math.min(1.3, ...A.map(a => dA(a, g))) : 1.3) - (dist(c, p) > 2 ? dA(g, out) * .1 : 0);
    const G_ = [...Array(16).keys()].map(i => i * Math.PI / 8).sort((x, y) => sc(y) - sc(x)), wd = Math.max(D * 1.06, r + fs * .3 + txW(h, fs, "ui") / 2), at = g => ({ x:p[0] + wd * Math.cos(g), y:p[1] + D * Math.sin(g) + fs * .34 });
    sp.push(txS(key, at(G_[0]).x, at(G_[0]).y, h, Object.assign({ fs, cls:"ui", c:COL.times, z:4, pri:6, alts:G_.slice(1, 7).map(at) }, o.t || {})));
  }
  /* a small network to choose from */
  function miniN(N, P, o){ o = o || {}; const sv = { u:G.u }, W = o.W || 120, H = o.H || 82; G.u = o.u || 9; let s = ""; try { const Q_ = fitP(P, { x:16, y:14, w:W - 32, h:H - 28 }, 2), r = o.nm ? 8 : 4.6; N.E.forEach((e, i) => { s += `<path d="M${edgeP(N, Q_, i, { gap:9, lk:.8 }).map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`; }); Q_.forEach((p, v) => { s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${o.nm ? "#fff" : COL.tealD}" stroke="${COL.tealD}" stroke-width="2"/>${o.nm ? `<text x="${f1(p[0])}" y="${f1(p[1] + 3.6)}" font-size="10" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(o.nm[v])}</text>` : ""}`; }); } finally { G.u = sv.u; } return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`; }
  const nearV = (P, p, r) => P.map((q, v) => [v, dist(p, q)]).filter(z => z[1] <= (r || Math.max(vR() * 1.5, 24))).sort((x, y) => x[1] - y[1]).map(z => z[0])[0];
  const nearE = (N, P, p, r, o) => N.E.map((e, i) => { const pts = edgeP(N, P, i, o); return [i, Math.min(...pts.slice(1).map((q, j) => dSeg(p, pts[j], q)))]; }).filter(z => z[1] <= (r || 18)).sort((x, y) => x[1] - y[1]).map(z => z[0])[0];

  /* ---------------- questions: the first choice is the right one, then the wrong ones, each with its reason ---------------- */
  function optsN(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsN(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  function netAdd(add0, q){ return (id, t, tip, o) => { if(o && o.ask && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); }; }
  /* ---------------- the room for the picture on step k: it glides when a card comes or goes, and keeps still while something is dragged ---------------- */
  let LASTR = null; const bxM = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  function roomK(k){ let b; if(G.e >= 1 || k === 0){ const id = [qKey, k, G.W, G.H].join("/"); if(k === S.step && S.drag && LASTR && LASTR.id === id) return LASTR.b; b = boxAt(k); if(k === S.step){ if(!G.wide && LASTR && LASTR.id === id && liveOn()) b.h = Math.min(b.h, LASTR.b.h); LASTR = { id, b }; } }   // on a phone a card that grows doesn't make the picture bounce
     else b = bxM(boxAt(k - 1), boxAt(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7))); G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return b; }
  const insetB = (b, x, y) => ({ x:b.x + x, y:b.y + y, w:Math.max(40, b.w - 2 * x), h:Math.max(40, b.h - 2 * y) });


  /* ================= relate/netmake.js: making a network by hand, and reading one that is typed (the Networks series) =================
     After net.js. A board to build on is B = { N, P (places from 0 to 1), nm, sel, mv, hist, say }.
       mkB(N, P, nm, T) · snapB(B) keeps the last one for Undo · joinB(B, a, b) · tapB(B, v, e) a tap on a vertex or an edge · undoB(B) · dotB(B, ±1) · nmB(B, i) a vertex's name on the board
       ringQ(n) the vertices in a ring · rndN(n, m) a random network in one piece with m edges, none doubled · lets(names, n) names short enough to go inside a vertex
       fitB(box, top), toU(point, that) from the board back to places from 0 to 1 · vHit(P, p) the vertex under a finger
       readJ(text, longest name) → { N, nm } or { err }: A-B, B-C ×2, C-C, or a name by itself · readD(text) a list of degrees, or null · okD(degrees) what is wrong with it, or ""
     ================= */
  const esc2 = s => String(s).replace(/[~\[\]^_{}]/g, ""), lets = (nm, n) => [...Array(n).keys()].map(i => String(nm[i]).length > 2 ? esc2(nm[i]).slice(0, 2) : esc2(nm[i])), r2 = P => P.map(p => p.map(c => Math.round(c * 1000) / 1000)), sumE = d => d.reduce((a, b) => a + b, 0);
  function rndN(n, m){ const E = [], has = (a, b) => E.some(e => e[0] === a && e[1] === b || e[0] === b && e[1] === a), o = shuffle([...Array(n).keys()]); for(let i = 1; i < n; i++){ const a = o[i], b = o[Math.floor(Math.random() * i)]; E.push([Math.min(a, b), Math.max(a, b)]); } for(let k = 0; E.length < m && k < 200; k++){ const a = rnd(0, n - 1), b = rnd(0, n - 1); if(a !== b && !has(a, b)) E.push([Math.min(a, b), Math.max(a, b)]); } return { n, E }; }
  const ringQ = n => n === 4 ? ringP(4, -135, .62).map(p => p.map(c => clamp(c, 0, 1))) : ringP(n);
  const EMAX = 16, mkB = (N, P, nm, T) => ({ N, P, nm, T:T || null, sel:null, mv:false, hist:[], say:"" }), snapB = B => { B.hist.push(JSON.stringify([B.N, B.P])); if(B.hist.length > 60) B.hist.shift(); B.say = ""; };
  function joinB(B, a, b){ if(B.N.E.length >= EMAX){ B.say = "That is plenty of edges. Take some away first."; return; } if(joined(B.N, a, b) >= (a === b ? 2 : 3)){ B.say = a === b ? "Two loops is enough at one vertex." : "Three edges is enough between two vertices."; B.sel = null; return; } snapB(B); B.N.E.push([Math.min(a, b), Math.max(a, b)]); B.sel = null; }
  function tapB(B, v, e){ if(v != null){ if(B.sel == null){ B.sel = v; B.say = ""; } else if(B.sel === v) B.sel = null; else joinB(B, B.sel, v); return; } if(e != null){ snapB(B); B.N.E.splice(e, 1); } B.sel = null; }
  const undoB = B => { const h = B.hist.pop(); if(h) [B.N, B.P] = JSON.parse(h); B.sel = null; B.say = ""; }, nmB = (B, i) => esc(lets(B.nm || LET, 10)[i] || LET[i]);
  function dotB(B, d){ snapB(B); if(d > 0) B.N.n++; else { B.N.n--; B.N.E = B.N.E.filter(e => e[0] < B.N.n && e[1] < B.N.n); } B.sel = null; B.P = r2(ringQ(B.N.n)); }
  const fitB = (b, top) => { let w = b.w, h = b.h; if(w > h * top) w = h * top; if(h > w * 1.25) h = w * 1.25; return { x:b.x + (b.w - w) / 2, y:b.y + (b.h - h) / 2, w, h }; }, toU = (p, f) => [r6(clamp((p[0] - f.x) / f.w, 0, 1)), r6(clamp((p[1] - f.y) / f.h, 0, 1))], vHit = (P, p) => nearV(P, p, Math.max(vR() * 1.45, 24));
  function readJ(s, len){
    const nm = [], E = [], at = x => { let i = nm.findIndex(y => y.toLowerCase() === x.toLowerCase()); if(i < 0){ nm.push(x); i = nm.length - 1; } return i; }, L = s.replace(/[\u2010-\u2014\u2212]/g, "-").split(/[,;\n]+/).map(x => x.trim()).filter(Boolean); if(!L.length) return { err:"Type some joins, such as A-B, B-C." };
    for(const z of L){ const m2 = /^(.*?)(?:\s+[xX]|\s*[×*])\s*([1-3])$/.exec(z), k = m2 ? +m2[2] : 1, c = m2 ? m2[1] : z, m = /^([^-]+?)\s*-\s*([^-]+)$/.exec(c) || /^([A-Z])\s*([A-Z])$/.exec(c); if(!m){ if(/^[^-]+$/.test(c)){ at(c); continue; } return { err:`Write each join with a hyphen, such as A-B. Look at “${z}”.` }; } const a = at(m[1].trim()), b = at(m[2].trim()); for(let i = 0; i < k; i++) E.push([a, b]); }
    if(nm.some(x => x.length > len)) return { err:len < 3 ? "Use one or two letters for each name." : `Use names of up to ${len} letters.` }; if(nm.length < 2) return { err:"Use two names or more." }; if(nm.length > 8) return { err:"Use up to 8 names." }; if(E.length > 14) return { err:"Use up to 14 joins." }; if(!E.length) return { err:"Type some joins, such as A-B, B-C." };
    const o = len < 3 ? [...nm.keys()].sort((a, b) => nm[a] < nm[b] ? -1 : 1) : [...nm.keys()], inv = o.reduce((m, v, i) => { m[v] = i; return m; }, []), N = permN({ n:nm.length, E }, inv); N.E = N.E.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])]);
    if(N.E.some(e => N.E.filter(f => f[0] === e[0] && f[1] === e[1]).length > (e[0] === e[1] ? 2 : 3))) return { err:"Use up to three joins between the same two." }; return { N, nm:o.map(i => nm[i]) };
  }
  const readD = s => { const L = s.split(/[,;\s]+/).filter(Boolean); return L.length && L.every(x => /^\d+$/.test(x)) ? L.map(Number) : null; };
  const okD = d => d.length < 2 || d.length > 8 ? "Use from 2 to 8 degrees." : d.some(x => x > 6) ? "Use degrees up to 6." : !d.some(x => x) ? "Use some degrees that aren’t 0." : "";


  /* ================= relate/planar.js: crossings, faces and planar drawings (the Networks series) =================
     After net.js and netmake.js. Places are [x, y], from 0 to 1 or on the board; a drawing with bends has one list of points for each edge.
       crossings  xL(N, P) every crossing of a drawing with straight edges [[i, j, point], …] · onL(N, P, m) vertices that sit on an edge they don't belong to · cleanP(N, P) nothing crosses and nothing touches
       planar?    isPlanar(N) could it be drawn with no crossings? (true or false, exact: it looks for the five towns or the three houses inside it) · flatP(N) places with no crossings, or null · fewP(N) as few crossings as it finds
                  genPl(n, m, o) a random planar network in one piece { N, P } · tangP(N, P, k, lo, hi) the same network with k vertices moved, and from lo to hi crossings
       faces      linesP(N, P) its edges as lists of points · facesD(n, E, C) → { f how many, L:[{ pts, area, he, V }], outer, comp, pieces } the regions, with the outside last · faceAt(F, p) the one under a finger · facePath(F, i, box) its outline, to be painted
                  spotF(F, i, C, box) the roomiest place in it, for a number
       by hand    tidyL(pts, a, b, r) a line that was drawn, from vertex to vertex, with its loops taken out · hitL(L, C, ends, r) where it crosses the others · routeL(a, b, P, C, ends, o) a way through that crosses nothing, or null
       a ball     ballS(sp, key, C, F, o) the drawing wrapped round a ball and turned
     ================= */
  const segX = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0]; if(Math.abs(k) < 1e-14) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k; return t < 0 || t > 1 || u < 0 || u > 1 ? null : [a[0] + t * r[0], a[1] + t * r[1]]; };
  const apart = (e, f) => e[0] !== f[0] && e[0] !== f[1] && e[1] !== f[0] && e[1] !== f[1];
  function xL(N, P){ const L = []; N.E.forEach((e, i) => { if(e[0] === e[1]) return; for(let j = 0; j < i; j++){ const f = N.E[j]; if(f[0] === f[1] || !apart(e, f)) continue; if(crossU(P[e[0]], P[e[1]], P[f[0]], P[f[1]])) L.push([j, i, segX(P[e[0]], P[e[1]], P[f[0]], P[f[1]])]); } }); return L.filter(z => z[2]); }
  const onL = (N, P, m) => { const L = []; N.E.forEach((e, i) => { if(e[0] !== e[1]) P.forEach((p, v) => { if(v < N.n && v !== e[0] && v !== e[1] && dSegU(p, P[e[0]], P[e[1]]) < m) L.push([v, i]); }); }); return L; };
  const nearVV = (N, P, m) => { for(let i = 0; i < N.n; i++) for(let j = 0; j < i; j++) if(dist(P[i], P[j]) < m) return [j, i]; return null; };
  const cleanP = (N, P, m) => !crossN(N, P) && !onL(N, P, m == null ? .035 : m).length && !nearVV(N, P, .08);

  /* ---------------- could it ever be drawn with no crossings? ----------------
     A network can't exactly when the five towns (all joined) or the three houses are inside it: take edges out, or shrink one to nothing, and you get there. */
  const PLM = new Map();
  function isPlanar(N){
    const simp = (n, E) => {   // no loops, no doubles, no loose ends; a vertex in the middle of a line goes
      let S_ = new Set(E.filter(e => e[0] !== e[1]).map(e => Math.min(e[0], e[1]) * 16 + Math.max(e[0], e[1])));
      for(;;){ const d = {}; S_.forEach(k => { const a = k >> 4, b = k & 15; (d[a] = d[a] || []).push(b); (d[b] = d[b] || []).push(a); }); const v = Object.keys(d).map(Number).find(x => d[x].length <= 2); if(v == null) return { S:S_, d }; const [p, q] = d[v]; S_ = new Set([...S_].filter(k => (k >> 4) !== v && (k & 15) !== v)); if(q != null) S_.add(Math.min(p, q) * 16 + Math.max(p, q)); }
    };
    const go = E => { const { S:S_, d } = simp(0, E), V = Object.keys(d).map(Number), n = V.length, m = S_.size; if(n <= 4) return true; if(m > 3 * n - 6) return false; if(m < 9) return true; const key = [...S_].sort((a, b) => a - b).join(); if(PLM.has(key)) return PLM.get(key);
      let ok = true; const L = [...S_].map(k => [k >> 4, k & 15]);
      if(n === 6 && m === 9 && V.every(v => d[v].length === 3)){ const A = d[V[0]], B = V.filter(v => !A.includes(v)); if(B.every(b => A.every(a => d[b].includes(a)))) ok = false; }
      if(ok) for(let i = 0; i < L.length && ok; i++){ const [a, b] = L[i], R = L.filter((x, j) => j !== i); if(!go(R)) ok = false; else if(!go(R.map(([x, y]) => [x === b ? a : x, y === b ? a : y]))) ok = false; }
      PLM.set(key, ok); return ok; };
    return go(N.E.map(e => [e[0], e[1]]));
  }

  /* ---------------- where to put the dots ---------------- */
  const roomP = (N, P) => { let q = 1; for(let i = 0; i < N.n; i++) for(let j = 0; j < i; j++) q = Math.min(q, dist(P[i], P[j]) * .62); N.E.forEach(e => { if(e[0] !== e[1]) for(let v = 0; v < N.n; v++) if(v !== e[0] && v !== e[1]) q = Math.min(q, dSegU(P[v], P[e[0]], P[e[1]])); }); return q; };
  /* move one dot at a time, and keep what is better: fewer crossings first, then more room */
  function easeP(N, P0, o){
    o = o || {}; const R = o.R || Math.random, T = o.top || 2600; let P = P0.map(p => p.slice()), c = crossN(N, P), q = roomP(N, P), best = [c, q, P.map(p => p.slice())];
    for(let t = 0; t < T; t++){ const v = Math.floor(R() * N.n), was = P[v], w = c ? 1 : .34 * (1 - t / T) + .03, p = c || R() < .1 ? [R(), R()] : [clamp(was[0] + (R() - .5) * w, 0, 1), clamp(was[1] + (R() - .5) * w, 0, 1)]; P[v] = p; const c2 = crossN(N, P), q2 = roomP(N, P); if(c2 < c || c2 === c && (q2 >= q || R() < (c ? .3 : .01)) || c2 === c + 1 && c && R() < .06){ c = c2; q = q2; if(c < best[0] || c === best[0] && q > best[1]) best = [c, q, P.map(x => x.slice())]; } else P[v] = was; if(o.stop && !best[0] && best[1] > o.stop) break; }
    return best;
  }
  function flatP(N, o){ if(!isPlanar(N)) return null; let b = null; for(let i = 0; i < 14; i++){ const z = easeP(N, i % 2 ? ringQ(N.n) : [...Array(N.n)].map(() => [Math.random(), Math.random()]), Object.assign({ top:3000, stop:.17 }, o || {})); if(!z[0] && (!b || z[1] > b[1])) b = z; if(b && b[1] > .1 && i > 1 || b && b[1] > .14) break; } return b ? spreadP(b[2]) : null; }
  function fewP(N){ let b = null; for(let i = 0; i < 6; i++){ const z = easeP(N, ringQ(N.n), { top:2200 }); if(!b || z[0] < b[0] || z[0] === b[0] && z[1] > b[1]) b = z; } return spreadP(b[2]); }
  /* use all the room: from 0 to 1 both ways (a line stays a line) */
  function spreadP(P){ const m = i => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))], X = m(0), Y = m(1), f = (v, [a, b]) => b - a < .05 ? .5 : (v - a) / (b - a); return P.map(p => [f(p[0], X), f(p[1], Y)]); }
  /* a planar network in one piece: dots first, then edges that cross nothing. o.loose: this many loose ends at least */
  function genPl(n, m, o){
    o = o || {}; for(let t = 0; t < 400; t++){
      const P = []; for(let k = 0; k < 400 && P.length < n; k++){ const p = [Math.random(), Math.random()]; if(P.every(q => dist(p, q) > (n > 6 ? .3 : .36))) P.push(p); } if(P.length < n) continue; const Q_ = spreadP(P), N = { n, E:[] }, prs = []; for(let a = 0; a < n; a++) for(let b = a + 1; b < n; b++) prs.push([a, b]);
      const ok = e => { const M = { n, E:N.E.concat([e]) }; return !crossN(M, Q_) && !onL({ n, E:[e] }, Q_, .13).length; };
      const near = prs.slice().sort((x, y) => dist(Q_[x[0]], Q_[x[1]]) - dist(Q_[y[0]], Q_[y[1]]) + (Math.random() - .5) * .3); near.forEach(e => { if(piecesN(N).p[e[0]] !== piecesN(N).p[e[1]] && ok(e)) N.E.push(e); }); if(N.E.length !== n - 1) continue;
      shuffle(prs).forEach(e => { if(N.E.length < m && !joined(N, e[0], e[1]) && ok(e)) N.E.push(e); }); if(N.E.length !== m) continue; const d = degN(N), l = d.filter(x => x === 1).length; if(o.loose != null && (o.loose ? l < o.loose : l > 0) || Math.max(...d) > (o.max || 5)) continue; if(roomP(N, Q_) < .1) continue;
      const p = shuffle([...Array(n).keys()]), R = []; p.forEach((w, v) => { R[w] = Q_[v]; }); const M = permN(N, p); M.E = M.E.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); return { N:M, P:r2(R) };
    } return null;
  }
  /* tangle it: k of the dots go somewhere else */
  function tangP(N, P, k, lo, hi){ for(let t = 0; t < 900; t++){ const V = shuffle([...Array(N.n).keys()]).slice(0, k), Q_ = P.map(p => p.slice()); if(k > 1 && t % 2){ V.forEach((v, i) => { Q_[v] = P[V[(i + 1) % k]].slice(); }); } else V.forEach(v => { Q_[v] = [Math.random(), Math.random()]; }); const c = crossN(N, Q_); if(c < lo || c > hi || onL(N, Q_, .1).length || nearVV(N, Q_, .26)) continue; const X = xL(N, Q_).map(z => z[2]); if(X.some((p, i) => X.slice(0, i).some(q => dist(p, q) < .085) || Q_.some(q => dist(p, q) < .11))) continue; return { P:r2(Q_), V:V.sort((a, b) => a - b), c }; } return null; }
  /* can it be untangled by moving only this one? Where to, or null */
  function oneP(N, P, v, m){ let b = null; for(let i = 0; i <= 28; i++) for(let j = 0; j <= 28; j++){ const Q_ = P.map(p => p.slice()); Q_[v] = [i / 28, j / 28]; if(crossN(N, Q_)) continue; const q = roomP(N, Q_); if(!b || q > b[1]) b = [Q_[v], q]; } return b && b[1] > (m || 0) ? b : null; }

  /* ---------------- faces ---------------- */
  const linesP = (N, P) => N.E.map(e => [P[e[0]], P[e[1]]]);
  const areaS = p => { let s = 0; for(let i = 0; i < p.length; i++){ const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const inPoly = (p, L) => { let c = false; for(let i = 0, j = L.length - 1; i < L.length; j = i++){ const a = L[i], b = L[j]; if((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  /* go along an edge, and at each vertex turn into the next edge round: every edge is walked twice, once on each side */
  function facesD(n, E, C, P){
    const he = []; E.forEach((e, i) => { const p = C[i], q = p.slice().reverse(); he.push({ i, a:e[0], b:e[1], pts:p }, { i, a:e[1], b:e[0], pts:q }); });
    const L0 = Math.min(...C.map(p => p.reduce((s, x, k) => k ? s + dist(x, p[k - 1]) : 0, 0)), 1e9) * .12, dirA = p => { const q = alongP(p, L0); return Math.atan2(q[1] - p[0][1], q[0] - p[0][0]); }, out = [...Array(n)].map(() => []); he.forEach((h, k) => { h.g = dirA(h.pts); out[h.a].push(k); }); out.forEach(L => L.sort((x, y) => he[x].g - he[y].g));
    const nx = k => { const r = k ^ 1, L = out[he[r].a], j = L.indexOf(r); return L[(j + L.length - 1) % L.length]; }, seen = new Set(), cyc = [], cp = piecesN({ n, E });
    he.forEach((h, k) => { if(seen.has(k)) return; const H = []; let j = k; do { seen.add(j); H.push(j); j = nx(j); } while(j !== k); const pts = H.flatMap(x => he[x].pts.slice(0, -1)); cyc.push({ he:H, pts, area:areaS(pts), V:H.map(x => he[x].a), comp:cp.p[he[H[0]].a] }); });
    const inner = [], outs = {}; for(let c = 0; c < cp.c; c++){ const L = cyc.filter(z => z.comp === c); if(!L.length) continue; const o = L.reduce((a, b) => b.area < a.area ? b : a); outs[c] = o; L.forEach(z => { if(z !== o) inner.push(z); }); }
    inner.sort((a, b) => Math.min(...a.V) - Math.min(...b.V) || b.area - a.area); const at = p => { let b = -1; inner.forEach((z, i) => { if(inPoly(p, z.pts) && (b < 0 || z.area < inner[b].area)) b = i; }); return b; };
    /* a piece that sits inside a face of another one makes a hole in it */
    const holes = inner.map(() => []), free = []; Object.entries(outs).forEach(([c, o]) => { const v = o.V[0], p = P ? P[v] : he[o.he[0]].pts[0]; let b = -1; inner.forEach((z, i) => { if(z.comp !== +c && inPoly(p, z.pts) && (b < 0 || z.area < inner[b].area)) b = i; }); (b < 0 ? free : holes[b]).push(o); });
    const L = inner.map((z, i) => Object.assign(z, { holes:holes[i] })); L.push({ out:true, pts:[], holes:free, he:free.flatMap(o => o.he), V:[...new Set(free.flatMap(o => o.V))], area:0 }); return { f:L.length, L, outer:L.length - 1, comp:cp.p, pieces:cp.c, at };
  }
  const faceAt = (F, p) => { const i = F.at(p); return i < 0 ? F.outer : i; };
  const dOf = p => p.length ? "M" + p.map(q => f1(q[0]) + " " + f1(q[1])).join("L") + "Z" : "";
  const facePath = (F, i, b) => (F.L[i].out ? `M${f1(b.x)} ${f1(b.y)}H${f1(b.x + b.w)}V${f1(b.y + b.h)}H${f1(b.x)}Z` : dOf(F.L[i].pts)) + F.L[i].holes.map(o => dOf(o.pts)).join("");
  /* the roomiest place in a face */
  function spotF(F, i, C, b){
    const z = F.L[i], S_ = C.flatMap(p => p.slice(1).map((q, k) => [p[k], q])), x0 = z.out ? b.x : Math.min(...z.pts.map(p => p[0])), x1 = z.out ? b.x + b.w : Math.max(...z.pts.map(p => p[0])), y0 = z.out ? b.y : Math.min(...z.pts.map(p => p[1])), y1 = z.out ? b.y + b.h : Math.max(...z.pts.map(p => p[1])); let best = [(x0 + x1) / 2, (y0 + y1) / 2], bd = -1, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, c = best;
    for(let r = 0; r < 3; r++){ const n = r ? 8 : 18; for(let s = 0; s <= n; s++) for(let t = 0; t <= n; t++){ const p = [c[0] - hx + 2 * hx * s / n, c[1] - hy + 2 * hy * t / n]; if(faceAt(F, p) !== i) continue; let d = Math.min(...S_.map(([a, q]) => dSegU(p, a, q))); if(z.out) d = Math.min(d, p[0] - b.x, b.x + b.w - p[0], p[1] - b.y, b.y + b.h - p[1]); if(d > bd){ bd = d; best = p; } } c = best; hx /= n / 2; hy /= n / 2; } return { p:best, r:bd };
  }

  /* ---------------- drawing an edge by hand ---------------- */
  const lenL = p => p.reduce((s, x, k) => k ? s + dist(x, p[k - 1]) : 0, 0);
  function evenL(p, n){ const L = lenL(p), out = [p[0].slice()]; let k = 1, d = 0; for(let i = 1; i < n; i++){ const w = L * i / n; while(k < p.length - 1 && d + dist(p[k], p[k - 1]) < w){ d += dist(p[k], p[k - 1]); k++; } const s = dist(p[k], p[k - 1]) || 1; out.push(lerp2(p[k - 1], p[k], clamp((w - d) / s, 0, 1))); } out.push(p[p.length - 1].slice()); return out; }
  function noLoops(p){ for(let g = 0; g < 40; g++){ let hit = false; for(let i = 0; i < p.length - 1 && !hit; i++) for(let j = p.length - 2; j > i + 1; j--){ const x = segX(p[i], p[i + 1], p[j], p[j + 1]); if(x){ p = p.slice(0, i + 1).concat([x], p.slice(j + 1)); hit = true; break; } } if(!hit) break; } return p; }
  /* the middle part of a line, outside the circles round its two ends */
  function coreL(p, a, b, r){ let i = 0; p.forEach((q, k) => { if(dist(q, a) < r) i = k + 1; }); let j = p.length - 1; for(let k = i; k < p.length; k++) if(dist(p[k], b) < r){ j = k - 1; break; } return p.slice(i, j + 1); }
  function tidyL(pts, a, b, r){ let c = coreL(pts, a, b, r); let p = noLoops([a].concat(c, [b])); if(p.length < 3) return [a.slice(), b.slice()]; p = evenL(p, 40); for(let g = 0; g < 3; g++) p = p.map((q, i) => i === 0 || i === p.length - 1 ? q : [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4]); return noLoops(p); }
  /* where a line crosses the ones that are there. Two lines that share a vertex meet there, and that is not a crossing */
  function hitL(p, e, C, E, P, r){ const X = []; C.forEach((c, j) => { if(!c) return; const sh = [e[0], e[1]].filter(v => E[j].includes(v)).map(v => P[v]); for(let i = 1; i < p.length; i++) for(let k = 1; k < c.length; k++){ const x = segX(p[i - 1], p[i], c[k - 1], c[k]); if(x && sh.every(s => dist(s, x) > r)) X.push([j, x]); } }); return X; }
  const viaV = (p, e, P, r) => P.findIndex((q, v) => v !== e[0] && v !== e[1] && p.some((x, i) => i && dSegU(q, p[i - 1], x) < r));
  /* the best way through: over a grid, never across a line, and keeping clear of them. o: r round a vertex, b the box, cost: a crossing is allowed but costs this much, toll(p) extra for going this way (past a name, say) */
  function routeL(e, P, C, E, o){
    const { b, r } = o, nx = o.nx || 64, ny = Math.max(12, Math.round(nx * b.h / b.w)), hx = b.w / nx, hy = b.h / ny, id = (i, j) => j * (nx + 1) + i, pt = k => [b.x + (k % (nx + 1)) * hx, b.y + Math.floor(k / (nx + 1)) * hy], A = P[e[0]], B = P[e[1]], SG = []; C.forEach((c, j) => { if(c) for(let k = 1; k < c.length; k++) SG.push([c[k - 1], c[k], j]); });
    const near = q => { let d = 1e9; SG.forEach(s => { d = Math.min(d, dSegU(q, s[0], s[1])); }); return d; }, N_ = (nx + 1) * (ny + 1), D = new Float64Array(N_).fill(1e18), fr = new Int32Array(N_).fill(-1), nd = new Float64Array(N_).fill(-1), bad = new Int8Array(N_), done = new Uint8Array(N_), step = Math.hypot(hx, hy), sh = [A, B];
    const inf = k => { if(nd[k] < 0){ const q = pt(k); nd[k] = near(q); bad[k] = P.some((v, i) => i !== e[0] && i !== e[1] && dist(v, q) < r * 1.35) ? 1 : 0; } return nd[k]; };
    const xs = (p, q) => { let n = 0; SG.forEach(s => { const x = segX(p, q, s[0], s[1]); if(x){ const own = E[s[2]], c = [e[0], e[1]].filter(v => own.includes(v)).map(v => P[v]); if(c.every(v => dist(v, x) > r * .3)) n++; } }); return n; };
    const heap = [], push = (d, k) => { heap.push([d, k]); let i = heap.length - 1; while(i){ const p = (i - 1) >> 1; if(heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if(heap.length){ heap[0] = l; let i = 0; for(;;){ let c = 2 * i + 1; if(c >= heap.length) break; if(c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if(heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    for(let k = 0; k < N_; k++){ const q = pt(k), d = dist(q, A); if(d < r * 1.5 && d > r * .5){ if(xs(lerp2(A, q, .35), q)) continue; inf(k); if(bad[k]) continue; D[k] = d; push(d, k); } }
    let end = -1; while(heap.length){ const [d, k] = pop(); if(done[k]) continue; done[k] = 1; const q = pt(k), dB = dist(q, B); if(dB < r * 1.5 && dB > r * .3 && !xs(q, lerp2(B, q, .35))){ end = k; break; } const i0 = k % (nx + 1), j0 = Math.floor(k / (nx + 1));
      for(let di = -1; di <= 1; di++) for(let dj = -1; dj <= 1; dj++){ if(!di && !dj) continue; const i = i0 + di, j = j0 + dj; if(i < 0 || j < 0 || i > nx || j > ny) continue; const m = id(i, j); if(done[m]) continue; inf(m); if(bad[m]) continue; const p = pt(m), l = dist(p, q), at = sh.some(v => dist(v, p) < r * 2.6), c = nd[m] < step * 1.5 || nd[k] < step * 1.5 ? xs(q, p) : 0; if(c && !o.cost) continue; const w = d + l * (1 + (at ? .12 : .5) * Math.min(24, Math.pow(r * 1.2 / Math.max(nd[m], r * .12), 2)) + (o.toll ? o.toll(p) : 0)) + c * (o.cost || 0); if(w < D[m]){ D[m] = w; fr[m] = k; push(w, m); } } }
    if(end < 0) return null; const L = []; for(let k = end; k >= 0; k = fr[k]) L.push(pt(k)); L.reverse(); let p = [A].concat(L, [B]);
    const count = q => hitL(q, e, C, E, P, r * .3).length, base = count(p), smooth = (q, g) => { q = evenL(q, 44); for(let i = 0; i < g; i++) q = q.map((x, k) => k === 0 || k === q.length - 1 ? x : [(q[k - 1][0] + 2 * x[0] + q[k + 1][0]) / 4, (q[k - 1][1] + 2 * x[1] + q[k + 1][1]) / 4]); return q; };
    for(const g of [40, 22, 12, 6, 3, 1]){ const q = smooth(p, g); if(count(q) <= base && viaV(q, e, P, r * 1.1) < 0) return q; } return evenL(p, 44);
  }

  /* ---------------- round a ball ----------------
     The flat drawing is laid on a ball from its lowest point up, and the ball turns. m 0: flat, 1: a ball. o: { m, turn (degrees), c, R, C lines, F, col(i) a face's paint, o } */
  function ballS(sp, key, C, F, o){
    const { m, c, R } = o, D = o.D || R * 1.25, tr = (o.turn || 0) * Math.PI / 180, op = o.o == null ? 1 : o.o, ct = Math.cos(tr), st = Math.sin(tr);
    /* a point of the paper, d away from the middle, goes 2·atan(d ÷ D) round the ball from the front */
    const on = p => { const x = p[0] - c[0], y = p[1] - c[1], d = Math.hypot(x, y) || 1e-9, th = 2 * Math.atan(d / D) * m, k = m < .02 ? D / 2 * d / d : R, rr = m < .02 ? d : 0; if(m < .02) return [p[0], p[1], 1]; const Rm = lerp(D / 2 / Math.max(m, .02) , R, m), X = Rm * Math.sin(th) * x / d, Y = Rm * Math.sin(th) * y / d, Z = Rm * Math.cos(th); void k; void rr; const w = seg(m, 0, .35), g = w * w * (3 - 2 * w); return [lerp(p[0], c[0] + X * ct + Z * st, g), lerp(p[1], c[1] + Y, g), (Z * ct - X * st) / Rm]; };
    const fine = p => { const L = []; for(let i = 1; i < p.length; i++){ const n = Math.max(1, Math.ceil(dist(p[i - 1], p[i]) / (R * .06))); for(let k = 0; k < n; k++) L.push(lerp2(p[i - 1], p[i], k / n)); } L.push(p[p.length - 1]); return L; }, Rl = lerp(D / 2 / Math.max(m, .02), R, m), limb = q => { if(q[2] >= 0) return q; const x = q[0] - c[0], y = q[1] - c[1], d = Math.hypot(x, y) || 1; return [c[0] + x / d * Rl, c[1] + y / d * Rl, 0]; };
    if(m > .02) sp.push({ t:"cir", k:key + "ball", x:c[0], y:c[1], r:m > .9 ? Rl : lerp(R * 2.2, Rl, seg(m, .3, .62)), c:"#94a3b8", fill:o.col ? o.col(F.outer) : "#eef2f7", sw:2, o:op * seg(m, .35, .9), z:0 });
    /* what is behind goes out to the rim; a face with the very back of the ball in it is then everything but its outline */
    const bk = Math.abs(ct) > .99999 && ct > 0 ? null : [c[0] + D * Math.tan((Math.PI - tr) / 2 / m), c[1]];
    F.L.forEach((f, i) => { if(f.out || !o.col) return; const q = fine(f.pts.concat([f.pts[0]])).map(on); if(!q.some(x => x[2] > 0)) return; const L = []; q.map(limb).forEach((x, j) => { const y = L[L.length - 1]; if(j && x[2] <= 0 && y[2] <= 0){ const a0 = Math.atan2(y[1] - c[1], y[0] - c[0]); let d = Math.atan2(x[1] - c[1], x[0] - c[0]) - a0; if(d > Math.PI) d -= 2 * Math.PI; if(d < -Math.PI) d += 2 * Math.PI; const n = Math.ceil(Math.abs(d) / .06); for(let k = 1; k < n; k++) L.push([c[0] + Rl * Math.cos(a0 + d * k / n), c[1] + Rl * Math.sin(a0 + d * k / n), 0]); } L.push(x); });
      const all = bk && inPoly(bk, f.pts), R1 = f1(Rl); sp.push(rawS(key + "f" + i, `<path d="M${L.map(x => f1(x[0]) + " " + f1(x[1])).join("L")}Z${all ? `M${f1(c[0] - Rl)} ${f1(c[1])}a${R1} ${R1} 0 1 0 ${f1(2 * Rl)} 0a${R1} ${R1} 0 1 0 ${f1(-2 * Rl)} 0Z` : ""}" fill="${o.col(i)}" fill-rule="evenodd"/>`, { z:0, o:op })); });
    C.forEach((p, i) => { const q = fine(p).map(on); let run = [], n = 0; const cut = () => { if(run.length > 1) sp.push(plS(key + "e" + i + "_" + n++, run, COL.line, { sw:Math.max(2.4, G.u * .18), z:1, o:op, soft:true })); run = []; }; q.forEach(x => { if(x[2] >= -.01) run.push(x); else cut(); }); cut(); });
    return on;
  }


  /* ================= relate/solids.js: solids as networks, looked at through one face (the Networks series) =================
     After planar.js. SOL[id] = { nm, V:[[x, y, z], …], F:[[vertices in order], …], N, front } with its front face towards you.
       solP(id, m, box) its places on the board: m 0 from the side, 1 with your eye close up to the front face, so that nothing crosses · solS(sp, key, id, m, box, o) draws it (o: c(i) the paint of face i, nm names, box for the outside)
       ballP(id) for one with many faces: solB(sp, key, id, box, o) only what can be seen
     ================= */
  const SOL = (() => {
    const out = {}, add = (id, nm, V, F, front) => { const E = [], key = new Set(); F.forEach(f => f.forEach((a, i) => { const b = f[(i + 1) % f.length], k = Math.min(a, b) + "-" + Math.max(a, b); if(!key.has(k)){ key.add(k); E.push([Math.min(a, b), Math.max(a, b)]); } })); out[id] = { id, nm, V, F, N:{ n:V.length, E }, front:front || 0 }; };
    const ring = (n, z, r, a0) => [...Array(n).keys()].map(i => { const a = (a0 == null ? -90 + (n % 2 ? 0 : 180 / n) : a0) * Math.PI / 180 + i * 2 * Math.PI / n; return [r * Math.cos(a), r * Math.sin(a), z]; }), seq = (n, k) => [...Array(n).keys()].map(i => i + (k || 0)), side = n => seq(n).map(i => [i, (i + 1) % n, n + (i + 1) % n, n + i]);
    const prism = (id, nm, n, h) => add(id, nm, ring(n, h, 1).concat(ring(n, -h, 1)), [seq(n), seq(n, n)].concat(side(n))), pyr = (id, nm, n, h) => add(id, nm, ring(n, h * .35, 1).concat([[0, 0, -h]]), [seq(n)].concat(seq(n).map(i => [i, (i + 1) % n, n])));
    prism("cube", "cube", 4, .707); prism("tri", "triangular prism", 3, .9); prism("pent", "pentagonal prism", 5, .8); prism("hex", "hexagonal prism", 6, .8); pyr("tetra", "triangular pyramid", 3, 1.1); pyr("sqp", "square pyramid", 4, 1.15); pyr("penp", "pentagonal pyramid", 5, 1.15);
    { const h = .707; add("octa", "octahedron", ring(3, h, 1).concat(ring(3, -h, 1, -30)), [[0, 1, 2], [3, 4, 5], [0, 1, 3], [1, 2, 4], [2, 0, 5], [0, 3, 5], [1, 4, 3], [2, 5, 4]]); }
    /* the ones with many faces, from the golden ratio: the faces are found from the corners, a flat ring of nearest neighbours at a time */
    const g = (1 + Math.sqrt(5)) / 2, sgn = L => { const o = []; L.forEach(p => { for(let s = 0; s < 8; s++){ const q = p.map((x, i) => x * (s >> i & 1 ? -1 : 1)); if(!o.some(r => r.every((x, i) => Math.abs(x - q[i]) < 1e-9))) o.push(q); } }); return o; }, cyc = p => [p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]];
    const hull = (id, nm, V0) => { const r = Math.hypot(...V0[0]), V = V0.map(p => p.map(x => x / r)), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mn = Math.min(...V.slice(1).map(p => D(p, V[0]))) * 1.01, nb = V.map((p, i) => V.map((q, j) => j !== i && D(p, q) < mn ? j : -1).filter(j => j >= 0)), F = [], seen = new Set();
      V.forEach((p, i) => nb[i].forEach(j => nb[i].forEach(k => { if(j >= k) return; const u = V[j].map((x, t) => x - p[t]), w = V[k].map((x, t) => x - p[t]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = n[0] * p[0] + n[1] * p[1] + n[2] * p[2], on = V.map((q, t) => Math.abs(n[0] * q[0] + n[1] * q[1] + n[2] * q[2] - d) < 1e-6 ? t : -1).filter(t => t >= 0), all = V.every(q => { const e = n[0] * q[0] + n[1] * q[1] + n[2] * q[2] - d; return d > 0 ? e < 1e-6 : e > -1e-6; }); if(!all) return; const key = on.join(); if(seen.has(key)) return; seen.add(key); const f = [on[0]]; while(f.length < on.length){ const l = f[f.length - 1], nx = nb[l].find(t => on.includes(t) && !f.includes(t)); if(nx == null) break; f.push(nx); } F.push(f); }))); add(id, nm, V, F); };
    hull("dode", "dodecahedron", sgn([[1, 1, 1]].concat(cyc([0, 1 / g, g])))); hull("soccer", "soccer ball", sgn(cyc([0, 1, 3 * g]).concat(cyc([1, 2 + g, 2 * g]), cyc([g, 2, 2 * g + 1]))));
    /* turn it so that its front face looks at you, straight on */
    Object.values(out).forEach(s => { if(s.V.length < 13) return; const f = s.F.find(x => x.length === 5), c = [0, 1, 2].map(i => f.reduce((t, v) => t + s.V[v][i], 0) / f.length), r = Math.hypot(...c), z = c.map(x => x / r), a = s.V[f[0]].map((x, i) => x - c[i]), al = Math.hypot(...a), y = a.map(x => -x / al), x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]]; s.V = s.V.map(p => [x, y, z].map(w => w[0] * p[0] + w[1] * p[1] + w[2] * p[2])); s.front = s.F.indexOf(f); });
    return out;
  })();
  const VIEW = { cube:[-34, 24], tri:[-30, 20], pent:[18, 22], hex:[12, 20], tetra:[14, -110], sqp:[34, -112], penp:[8, -103], octa:[40, 37], dode:[-18, 16], soccer:[-14, 12] };
  const turn3 = (p, yw, pt) => { const c = Math.cos(yw), s = Math.sin(yw), x = p[0] * c + p[2] * s, z = p[2] * c - p[0] * s, k = Math.cos(pt), t = Math.sin(pt); return [x, p[1] * k - z * t, z * k + p[1] * t]; };
  /* how close the eye comes: just outside the front face, and still behind every other one */
  function eyeZ(s){ const h = s.V[s.F[s.front][0]][2]; let lim = 1e9; s.F.forEach((f, i) => { if(i === s.front) return; const [a, b, c] = f.map(v => s.V[v]), u = b.map((x, t) => x - a[t]), w = c.map((x, t) => x - a[t]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2], sg = d > 0 ? 1 : -1; if(n[2] * sg > 1e-6){ const z = d / n[2]; if(z > h + 1e-6) lim = Math.min(lim, z); } }); return Math.min(h + .75, h + (lim - h) * .72); }
  function solQ(id, m){ const s = SOL[id], [a, b] = VIEW[id], e = 1 - m, yw = a * Math.PI / 180 * e, pt = b * Math.PI / 180 * e, D1 = eyeZ(s), D = 1 / lerp(1 / 6.5, 1 / D1, m); return { D, Q:s.V.map(p => turn3(p, yw, pt)) }; }
  function solP(id, m, b){ const { D, Q } = solQ(id, m), p = Q.map(q => [q[0] / (D - q[2]), q[1] / (D - q[2])]), x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), y1 = Math.max(...p.map(q => q[1])), k = Math.min(b.w / (x1 - x0), b.h / (y1 - y0)); return p.map(q => [b.x + b.w / 2 + (q[0] - (x0 + x1) / 2) * k, b.y + b.h / 2 + (q[1] - (y0 + y1) / 2) * k]); }
  /* which faces look towards the eye */
  function solSee(id, m){ const { D, Q } = solQ(id, m), s = SOL[id]; return s.F.map(f => { const [a, b, c] = f.map(v => Q[v]), u = b.map((x, t) => x - a[t]), w = c.map((x, t) => x - a[t]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2], sg = d > 0 ? 1 : -1; return (n[2] * D - d) * sg > 0; }); }
  function solS(sp, key, id, m, b, o){
    o = o || {}; const s = SOL[id], P = solP(id, m, b), see = solSee(id, m), op = o.o == null ? 1 : o.o, c = o.c || (() => null), fr = s.front, ps = f => f.map(v => P[v]), t = seg(m, .25, .8);
    s.F.forEach((f, i) => { if(i !== fr && c(i)) sp.push(pgS(key + "b" + i, ps(f), { fill:c(i), c:"none", o:op * (see[i] ? Math.max(.75, t) : t), z:0 })); }); if(c(fr)) sp.push(pgS(key + "f", ps(s.F[fr]), { fill:c(fr), c:"none", o:op * .8 * (1 - seg(m, .35, .85)), z:0 }));
    s.N.E.forEach(([a, z], i) => { const vis = s.F.some((f, j) => see[j] && f.includes(a) && f.includes(z)), k = vis ? 1 : lerp(.36, 1, t); sp.push(plS(key + "e" + i, [P[a], P[z]], COL.line, { sw:Math.max(2.4, G.u * .19) * (vis ? 1 : lerp(.8, 1, t)), z:1, o:op * k, soft:o.soft })); });
    if(o.v !== false) P.forEach((p, v) => sp.push({ t:"cir", k:key + "v" + v, x:p[0], y:p[1], r:G.u * .4, c:COL.tealD, fill:COL.tealD, sw:1.5, o:op, z:3 })); return P;
  }
  /* a ball with many faces: only the side towards you */
  function solB(sp, key, id, b, o){ const s = SOL[id], P = solP(id, 0, b), see = solSee(id, 0), op = o && o.o != null ? o.o : 1; s.F.forEach((f, i) => { if(see[i]) sp.push(pgS(key + "f" + i, f.map(v => P[v]), { fill:f.length === 5 ? "#334155" : "#ffffff", c:COL.line, sw:Math.max(2, G.u * .15), o:op, z:1 })); }); return P; }


  /* ================= relate/pipes.js: houses and pipes, towns and roads, drawn by hand (the Networks series) =================
     After planar.js. Places are on a sheet 150 wide and 100 high. PZ[id] = { n, P, E, L (a line for every edge: all of them if it can be done, or all but the one called last), ord (the order they go in), nm, sv }
       sheetF(box) → F · toB(F, p), toW(F, p) sheet to board and back · curvy(pts, n) a smooth line through the points · pzE(id, a, b) the edge from a to b, or −1
       placeS(sp, key, id, v, p, r, o) a house, a service or a town · pipeC(id, e) the colour of a line
       newPl() → { L:[{ e, pts }], sel, msg, bad, best } what has been drawn · addPl(id, D, a, b, pts, F, r) one drawn by hand · autoPl(id, D, a, b) the computer finds a way · cutPl(D, i) · undoPl(D) · pipesS(sp, key, id, D, F, r, o)
     ================= */
  const PZ = {
    u33:{ n:6, P:[[30,25],[75,25],[120,25],[30,75],[75,75],[120,75]], E:[[0,3],[0,4],[0,5],[1,3],[1,4],[1,5],[2,3],[2,4],[2,5]], L:"30,25 30.6,28.3 31.2,31.6 31.7,34.9 32,38.3 32.2,41.6 32.2,45 32.2,48.3 32.2,51.7 32.2,55 32.2,58.4 32,61.7 31.7,65.1 31.2,68.4 30.6,71.7 30,75|30,25 32.7,28.6 35.5,32.1 38.4,35.5 41.4,38.8 44.6,42.1 47.7,45.2 50.9,48.4 54.1,51.6 57.3,54.8 60.4,57.9 63.6,61.2 66.6,64.5 69.5,67.9 72.3,71.4 75,75|30,25 38.2,23.9 46.4,23.3 54.6,22.6 62.5,20.4 69.9,16.9 78,16.3 85.1,20.3 91.2,25.8 97,31.7 102.4,37.8 106.8,44.8 110.1,52.3 113.3,59.9 116.6,67.5 120,75|75,25 72.3,28.6 69.6,32.2 66.9,35.8 64.2,39.4 61.4,43 58.7,46.6 55.9,50.1 53,53.5 50,56.8 46.8,60.1 43.6,63.2 40.3,66.3 36.9,69.3 33.5,72.2 30,75|75,25 75,28.3 75,31.7 75,35 75,38.3 75,41.7 75,45 75,48.3 75,51.7 75,55 75,58.3 75,61.7 75,65 75,68.3 75,71.7 75,75|75,25 77.7,28.6 80.5,32.1 83.4,35.5 86.4,38.8 89.6,42.1 92.7,45.2 95.9,48.4 99.1,51.6 102.3,54.8 105.4,57.9 108.6,61.2 111.6,64.5 114.5,67.9 117.3,71.4 120,75|120,25 110.3,20.4 100.9,15.1 90.9,11.2 80.2,9.9 69.4,9.7 58.7,9.7 47.9,9.8 37.1,10.7 27.3,14.8 21,23.3 19.1,33.9 19.3,44.6 21.9,55.1 26.3,64.9 30,75|120,25 123.6,31.7 127.3,38.5 130,45.6 131,53.2 131.2,60.9 131.1,68.5 130,76.8 125.9,87 118.9,91.8 111.2,92.7 103.6,92.3 96.1,90 89.1,84.7 82.2,79.5 75,75|120,25 119.4,28.3 118.8,31.6 118.3,34.9 118,38.3 117.8,41.6 117.8,45 117.8,48.3 117.8,51.7 117.8,55 117.8,58.4 118,61.7 118.3,65.1 118.8,68.4 119.4,71.7 120,75", ord:[1,5,7,4,6,8,2,0], last:3 },
    u32:{ n:5, P:[[30,25],[75,25],[120,25],[50,75],[100,75]], E:[[0,3],[0,4],[1,3],[1,4],[2,3],[2,4]], L:"30,25 31.5,28.4 32.7,31.8 33.7,35.3 34.2,38.9 34.6,42.6 35.2,46.2 36.3,49.7 38.1,52.8 40.4,55.7 42.8,58.5 45.1,61.3 47,64.5 48.3,67.9 49.3,71.4 50,75|30,25 37.1,21.9 44.1,18.7 51.4,16 59,14.7 66.7,14.5 74.3,15.5 81.5,18.4 87.5,23.2 91.9,29.5 94.4,36.8 95.5,44.4 96.3,52.1 97.4,59.8 98.6,67.4 100,75|75,25 73.2,28.3 71.4,31.6 69.3,34.7 67,37.8 64.8,40.8 63.1,44.2 61.9,47.8 61.1,51.4 60.3,55.1 59.4,58.8 58.1,62.3 56.4,65.7 54.4,68.9 52.2,72 50,75|75,25 76.5,28.5 77.8,32.1 78.7,35.8 79.3,39.5 79.7,43.3 80.4,47.1 81.8,50.6 83.8,53.9 86,56.9 88.4,59.9 90.7,62.9 93,66 95.4,69 97.7,72 100,75|120,25 121.1,33.1 121.9,41.2 122.1,49.3 121.9,57.5 120.7,65.5 117.3,73 111.9,81.6 105,88.5 97.1,91.8 89,92.5 80.8,92 72.8,89.4 65.3,84.4 57.8,79.1 50,75|120,25 118.5,28.3 117.2,31.6 115.9,35 114.6,38.4 113.2,41.7 111.7,44.9 110,48.1 108.4,51.3 106.9,54.6 105.5,57.9 104.1,61.2 102.7,64.6 101.6,68 100.7,71.5 100,75", ord:[5,3,0,2,1,4] },
    k5:{ n:5, P:[[75,13],[117.8,39.9],[101.5,83.6],[48.5,83.6],[32.2,39.9]], E:[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]], L:"75,13 78.2,14.1 81.4,15.2 84.5,16.6 87.5,18.3 90.3,20.1 93.2,21.9 96.2,23.6 99.1,25.3 102,27 104.8,29 107.5,31.1 110.1,33.3 112.7,35.5 115.2,37.7 117.8,39.9|75,13 82.8,12.6 90.7,12.6 98.5,13.2 106.1,15.1 113,18.7 118.9,23.8 123.6,30.1 126.4,37.4 127,45.1 125.4,52.8 121.8,59.7 117,65.9 111.9,71.8 106.6,77.7 101.5,83.6|75,13 73.1,17.7 71.3,22.4 69.9,27.3 68.9,32.2 68.2,37.2 67.4,42.2 66,47.1 63.9,51.7 61.5,56.1 59.2,60.6 56.9,65.1 54.6,69.7 52.5,74.2 50.4,78.9 48.5,83.6|75,13 71.8,14 68.5,15.1 65.4,16.4 62.3,17.8 59.2,19.3 56.3,21 53.4,22.9 50.6,24.8 47.9,26.9 45.2,28.9 42.5,31 39.9,33.2 37.3,35.5 34.8,37.7 32.2,39.9|117.8,39.9 116.5,42.8 115,45.7 113.5,48.4 111.6,51 109.7,53.5 107.7,56 106,58.7 105,61.7 104.4,64.8 104.2,68 103.9,71.1 103.5,74.3 102.9,77.4 102.2,80.5 101.5,83.6|117.8,39.9 112.5,41.5 107.1,43.1 101.8,44.6 96.6,46.5 91.6,48.9 87.1,52.1 82.9,55.8 78.9,59.6 74.9,63.5 70.9,67.4 66.9,71.2 62.7,74.9 58.3,78.2 53.5,81 48.5,83.6|117.8,39.9 112.2,38.6 106.6,37.6 100.8,37 95.1,36.7 89.4,36.6 83.6,36.6 77.9,36.6 72.1,36.6 66.4,36.6 60.6,36.6 54.9,36.7 49.2,37 43.4,37.6 37.8,38.6 32.2,39.9|101.5,83.6 98,82.9 94.5,82.3 91,81.8 87.4,81.5 83.9,81.4 80.3,81.4 76.8,81.5 73.3,81.9 69.8,82.4 66.3,83 62.7,83.3 59.2,83.5 55.6,83.6 52.1,83.6 48.5,83.6|101.5,83.6 94.6,87 87.7,90.5 80.6,93.2 73,94.4 65.3,94.7 57.6,94.6 50,93.7 42.9,91 37.7,85.4 35.3,78.2 34.6,70.5 34.4,62.9 34.1,55.2 33.4,47.5 32.2,39.9|48.5,83.6 47.8,80.4 47.1,77.3 46.5,74.1 46.1,70.9 45.8,67.7 45.6,64.5 45.2,61.3 44.6,58.1 43.8,55 42.8,51.9 41.3,49.1 39.3,46.5 37,44.2 34.6,42.1 32.2,39.9", ord:[5,0,8,7,9,1,4,6,3], last:2 },
    k5e:{ n:5, P:[[75,13],[117.8,39.9],[101.5,83.6],[48.5,83.6],[32.2,39.9]], E:[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,4],[3,4]], L:"75,13 78.3,14.1 81.5,15.2 84.6,16.7 87.5,18.5 90.2,20.6 92.7,22.9 95.2,25.3 97.6,27.7 100.1,30.1 102.6,32.4 105.3,34.5 108.2,36.3 111.3,37.8 114.5,38.9 117.8,39.9|75,13 76.7,17.9 78.1,22.9 78.9,27.9 79.3,33.1 79.5,38.3 79.7,43.4 80.3,48.5 81.8,53.5 84.3,58 87.4,62.1 90.8,66 94.1,70 97,74.3 99.4,78.8 101.5,83.6|75,13 67.2,12.6 59.3,12.6 51.5,13.2 43.9,15.1 37,18.7 31.1,23.8 26.4,30.1 23.6,37.4 23,45.1 24.6,52.8 28.2,59.7 33,65.9 38.1,71.8 43.4,77.7 48.5,83.6|75,13 71.8,14.1 68.6,15.2 65.5,16.6 62.5,18.3 59.7,20.1 56.8,21.9 53.8,23.6 50.9,25.3 48,27 45.2,29 42.5,31.1 39.9,33.3 37.3,35.5 34.8,37.7 32.2,39.9|117.8,39.9 115.7,42.4 113.6,44.8 111.5,47.2 109.5,49.7 107.8,52.4 106.5,55.3 105.5,58.3 104.8,61.5 104.4,64.6 104.2,67.8 103.9,71 103.5,74.2 102.9,77.3 102.2,80.4 101.5,83.6|117.8,39.9 121.5,47.6 124.8,55.5 126.8,63.8 127.1,72.3 125.2,80.6 120.6,87.7 113.8,92.7 105.7,95.4 97.2,96.5 88.7,96.6 80.2,95.9 71.8,94.2 63.8,91.2 56.1,87.5 48.5,83.6|117.8,39.9 116.3,49.8 115.6,59.8 115.4,69.8 114.5,79.8 110.2,88.7 101.6,93.4 91.6,93 82.8,88.3 75.4,81.7 68.3,74.6 61.2,67.6 54.1,60.5 46.9,53.5 39.7,46.6 32.2,39.9|101.5,83.6 96.5,81 91.7,78.1 87.2,74.8 83,71.2 79,67.3 75,63.4 71,59.5 67.1,55.6 63,51.8 58.6,48.4 53.7,45.6 48.5,43.8 43.1,42.5 37.6,41.3 32.2,39.9|48.5,83.6 47.8,80.5 47.1,77.5 46.5,74.4 45.9,71.3 45.1,68.3 44,65.4 42.3,62.7 40.5,60.2 38.8,57.5 37.5,54.7 36.5,51.7 35.6,48.7 34.6,45.7 33.5,42.8 32.2,39.9", ord:[1,6,7,3,0,5,2,8,4] }
  };
  Object.values(PZ).forEach(z => { z.L = z.L.split("|").map(l => l.split(" ").map(p => p.split(",").map(Number))); });
  Object.assign(PZ.u33, { nm:["A", "B", "C", "Water", "Gas", "Power"], sv:3, th:"pipe" }); Object.assign(PZ.u32, { nm:["A", "B", "C", "Water", "Power"], sv:3, th:"pipe" }); Object.assign(PZ.k5, { nm:[..."ABCDE"], th:"road" }); Object.assign(PZ.k5e, { nm:[..."ABCDE"], th:"road", miss:[2, 3] });
  const SVC = { Water:["#0284c7", "#e0f2fe"], Gas:["#a16207", "#fef9c3"], Power:["#7c3aed", "#ede9fe"] };
  const pzE = (id, a, b) => PZ[id].E.findIndex(e => e[0] === Math.min(a, b) && e[1] === Math.max(a, b)), pipeC = (id, e) => { const z = PZ[id]; return z.sv ? SVC[z.nm[z.E[e][1]]][0] : COL.line; };
  const sheetF = b => { let w = b.w, h = b.h; if(w > h * 1.75) w = h * 1.75; if(h > w * 1.02) h = w * 1.02; return { x:b.x + (b.w - w) / 2, y:b.y + (b.h - h) / 2, w, h }; }, toB = (F, p) => [F.x + p[0] / 150 * F.w, F.y + p[1] / 100 * F.h], toW = (F, p) => [(p[0] - F.x) / F.w * 150, (p[1] - F.y) / F.h * 100];
  /* a smooth line through the points */
  function curvy(p, n){ const L = [], m = p.length; if(m < 3) return p; for(let i = 0; i < m - 1; i++){ const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(m - 1, i + 2)], k = n || 3; for(let s = 0; s < k; s++){ const t = s / k, t2 = t * t, t3 = t2 * t; L.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } L.push(p[m - 1]); return L; }
  function placeS(sp, key, id, v, p, r, o){
    o = o || {}; const z = PZ[id], op = o.o == null ? 1 : o.o, nm = z.nm[v], sv = z.sv && v >= z.sv, hs = z.sv && v < z.sv, hot = o.hot; const keep = { x0:p[0] - r, x1:p[0] + r, y0:p[1] - r, y1:p[1] + r };
    if(sv){ const c = SVC[nm]; sp.push(rawS(key + "p" + v, `<rect x="${f1(p[0] - r)}" y="${f1(p[1] - r)}" width="${f1(2 * r)}" height="${f1(2 * r)}" rx="${f1(r * .42)}" fill="${c[1]}" stroke="${hot ? COL.times : c[0]}" stroke-width="${f1(r * (hot ? .26 : .17))}"/>${{ Water:`<path d="M0-6.500C3-2.500 4.500 0 4.500 2.300a4.500 4.500 0 0 1-9 0C-4.500 0-3-2.500 0-6.500z"/>`, Gas:`<path d="M0-7C1-3.500 5-1.500 5 2.500A5 5 0 0 1-5 2.500C-5 0-3.500-1-3-3-1.500-2-.8-1.500-.5-.5 1-2.500.5-5 0-7z"/>`, Power:`<path d="M1.500-7L-4.500 1h4L-1.500 7 4.500-1.500h-4z"/>` }[nm].replace("<path", `<path transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${(r / 10.5).toFixed(2)})" fill="${c[0]}"`)}`, { z:3, o:op, keep }), txS(key + "q" + v, p[0], p[1] + r + G.u * .98, nm, { fs:G.u * .88, cls:"ui", c:c[0], fix:true, own:true, o:op })); return; }
    if(hs) sp.push(rawS(key + "p" + v, `<path d="M${f1(p[0] - r * 1.05)} ${f1(p[1] - r * .1)}L${f1(p[0])} ${f1(p[1] - r * 1.15)}L${f1(p[0] + r * 1.05)} ${f1(p[1] - r * .1)}V${f1(p[1] + r * .95)}H${f1(p[0] - r * 1.05)}Z" fill="#fff" stroke="${hot ? COL.times : COL.tealD}" stroke-width="${f1(r * (hot ? .26 : .17))}" stroke-linejoin="round"/>`, { z:3, o:op, keep }));
    else sp.push({ t:"cir", k:key + "p" + v, x:p[0], y:p[1], r, c:hot ? COL.times : COL.tealD, fill:"#fff", sw:r * (hot ? .26 : .17), o:op, z:3, keep });
    sp.push(txS(key + "q" + v, p[0], p[1] + r * (hs ? .62 : .4), nm, { fs:r * (hs ? 1.05 : 1.16), cls:"ui", c:COL.ink, fix:true, halo:false, own:true, z:4, o:op }));
  }
  const newPl = () => ({ L:[], sel:null, msg:"", bad:null, best:0, hist:[] }), hasPl = (D, e) => D.L.some(x => x.e === e), snapPl = D => { D.hist.push(JSON.stringify(D.L)); if(D.hist.length > 40) D.hist.shift(); }, undoPl = D => { const h = D.hist.pop(); if(h) D.L = JSON.parse(h); D.msg = ""; D.bad = null; D.sel = null; }, cutPl = (D, i) => { snapPl(D); D.L.splice(i, 1); D.msg = ""; D.bad = null; D.sel = null; };
  const nmP = (id, v) => { const z = PZ[id]; return z.sv && v < z.sv ? `house ${z.nm[v]}` : z.sv ? z.nm[v].toLowerCase() : z.nm[v]; };
  /* may these two be joined? "" or why not */
  function mayPl(id, D, a, b){ const z = PZ[id], e = pzE(id, a, b), T = z.th; if(e < 0) return z.sv ? (a < z.sv ? "A house doesn’t need a pipe to another house." : "The services don’t need joining to each other.") : `There is no road between ${z.nm[Math.min(a, b)]} and ${z.nm[Math.max(a, b)]} in this one.`; return hasPl(D, e) ? `That ${T} is there already.` : ""; }
  const putPl = (D, e, pts) => { snapPl(D); D.L.push({ e, pts:pts.map(p => p.map(v => Math.round(v * 10) / 10)) }); D.best = Math.max(D.best, D.L.length); D.msg = ""; D.bad = null; D.sel = null; };
  function addPl(id, D, a, b, raw, F, r){
    const z = PZ[id], no = mayPl(id, D, a, b); D.sel = null; D.bad = null; if(no){ D.msg = no; return false; } const e = pzE(id, a, b), P = z.P.map(p => toB(F, p)), C = D.L.map(x => curvy(x.pts).map(p => toB(F, p))), Ed = D.L.map(x => z.E[x.e]), p = tidyL(raw, P[a], P[b], r * 1.05);
    const v = viaV(p, z.E[e], P, r * .8); if(v >= 0){ D.msg = `That goes straight through ${nmP(id, v)}. Go round it.`; D.bad = { pts:p.map(q => toW(F, q)), X:[] }; return false; }
    const X = hitL(p, z.E[e], C, Ed, P, r * .9); if(X.length){ const f = Ed[X[0][0]]; D.msg = `It crosses the ${z.th} from ${nmP(id, f[0])} to ${nmP(id, f[1])}.`; D.bad = { pts:p.map(q => toW(F, q)), X:X.map(x => toW(F, x[1])) }; return false; }
    putPl(D, e, evenL(p.map(q => toW(F, q)), 22)); return true;
  }
  /* the regions so far, and whether these two touch the same one */
  const facesPl = (id, D) => { const z = PZ[id]; return facesD(z.n, D.L.map(x => z.E[x.e]), D.L.map(x => curvy(x.pts, 2)), z.P); }, shareF = (id, D, a, b) => { const F = facesPl(id, D), z = PZ[id], at = v => { const L = F.L.map((f, i) => f.V.includes(v) ? i : -1).filter(i => i >= 0); return L.length ? L : [faceAt(F, z.P[v])]; }, A = at(a); return at(b).some(i => A.includes(i)); };
  function autoPl(id, D, a, b){ const z = PZ[id], no = mayPl(id, D, a, b); D.sel = null; D.bad = null; if(no){ D.msg = no; return false; } const e = pzE(id, a, b); if(!shareF(id, D, a, b)){ D.msg = `There is no way through. No region touches both ${nmP(id, a)} and ${nmP(id, b)}.`; return false; } let p = null; for(const [r, nx] of [[7, 84], [6, 132]]) if(!p) p = routeL(z.E[e], z.P, D.L.map(x => curvy(x.pts, 2)), D.L.map(x => z.E[x.e]), { b:{ x:2, y:2, w:146, h:96 }, r, nx, toll:q => z.sv && z.P.some((v, i) => i >= z.sv && Math.abs(q[0] - v[0]) < 13 && q[1] > v[1] + 3 && q[1] < v[1] + 17) ? 3 : 0 }); if(!p){ D.msg = "There is a way, but it is too tight to draw here. Move another one first."; return false; } putPl(D, e, evenL(p, 22)); return true; }
  /* o: r, c(e) a colour of its own, o, n how many of them (part of one is drawn part of the way), hot a vertex */
  function pipesS(sp, key, id, D, F, r, o){
    o = o || {}; const z = PZ[id], op = o.o == null ? 1 : o.o; D.L.forEach((x, i) => { const f = o.n == null ? 1 : clamp(o.n - i, 0, 1); if(f <= 0) return; const p = curvy(x.pts).map(q => toB(F, q)); sp.push(plS(key + "l" + x.e, f < 1 ? partP(p, 0, f) : p, o.c && o.c(x.e) || pipeC(id, x.e), { sw:Math.max(3.4, G.u * .3), z:1, o:op, soft:true })); });
    if(D.bad){ sp.push(plS(key + "bad", D.bad.pts.map(q => toB(F, q)), COL.red, { sw:Math.max(2.6, G.u * .2), z:2, dash:"7 6", o:op, soft:true })); D.bad.X.slice(0, 3).forEach((x, i) => { const c = toB(F, x), d = G.u * .5; sp.push(lnS(key + "xa" + i, [c[0] - d, c[1] - d], [c[0] + d, c[1] + d], COL.red, { sw:G.u * .26, z:4 }), lnS(key + "xb" + i, [c[0] - d, c[1] + d], [c[0] + d, c[1] - d], COL.red, { sw:G.u * .26, z:4 })); }); }
    z.P.forEach((p, v) => placeS(sp, key, id, v, toB(F, p), r, { o:op, hot:o.hot === v }));
  }


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LEVS = ["sweet", "mild", "med", "spicy"], LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LETS = [...LET];
  const W1 = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], wN = n => W1[n] || String(n), pl = (n, w, ws) => `${n} ${n === 1 ? w : ws || w + "s"}`;
  const ltr = (nm, e) => `${nm[Math.min(e[0], e[1])]}\u2060–\u2060${nm[Math.max(e[0], e[1])]}`, dropE = (N, i) => ({ n:N.n, E:N.E.filter((x, j) => j !== i) }), plusE = (N, e) => ({ n:N.n, E:N.E.concat([[Math.min(e[0], e[1]), Math.max(e[0], e[1])]]) }), simple = N => N.E.every(([a, b], i) => a !== b && !N.E.some(([c, d], j) => j < i && (c === a && d === b || c === b && d === a)));
  const fOf = (v, e, c) => 1 + (c || 1) - v + e;   // how many faces: v − e + f = 1 + the number of pieces

  /* ---------------- tab 1: untangle it ---------------- */
  function mkUn(l){
    for(let t = 0; t < 300; t++){ const z = l === "sweet" ? genPl(5, 6, { loose:0 }) : genPl(6, rnd(7, 8)); if(!z) continue; const T = l === "sweet" ? tangP(z.N, z.P, 1, 1, 2) : tangP(z.N, z.P, rnd(2, 3), 3, 4); if(!T) continue; if(T.V.every(v => dist(T.P[v], z.P[v]) < .2)) continue; return { kind:"un", N:z.N, P:T.P, S:z.P }; }
  }
  /* Medium: only one dot may move. The wrong ones can't do it, wherever they go */
  function mkOne(){
    for(let t = 0; t < 400; t++){ const z = genPl(6, rnd(7, 8), { max:4 }); if(!z) continue; const T = tangP(z.N, z.P, 1, 2, 4); if(!T) continue; const v = T.V[0], b = oneP(z.N, T.P, v, .1); if(!b) continue; const hot = new Set(xL(z.N, T.P).flatMap(x => [...z.N.E[x[0]], ...z.N.E[x[1]]])), no = [...Array(6).keys()].filter(u => u !== v && !oneP(z.N, T.P, u, 0)); if(no.length < 2) continue; const w = no.filter(u => hot.has(u)).concat(no.filter(u => !hot.has(u))).slice(0, 2), S_ = T.P.map(p => p.slice()); S_[v] = r2([b[0]])[0]; return { kind:"one", N:z.N, P:T.P, S:S_, v, no:w }; }
  }
  /* Spicy: make a tangle of it. The aim is one that turns up often enough to be found by hand */
  function mkTg(){ for(let t = 0; t < 300; t++){ const z = genPl(6, rnd(8, 9), { max:4 }); if(!z) continue; const c = []; for(let k = 0; k < 200; k++) c.push(crossN(z.N, shuffle(ringP(6)).slice())); c.sort((a, b) => b - a); const k = Math.min(6, c[40]); if(k < 4) continue; const T = tangP(z.N, ringP(6), 6, k, 9) || { P:layN(z.N, { many:k }) }; const P = [T.P].concat([...Array(60)].map(() => shuffle(ringP(6)))).find(P => crossN(z.N, P) >= k && okLay(z.N, P)); if(!P) continue; return { kind:"tg", N:z.N, P:z.P, T:r2(P), k }; } }

  /* ---------------- tab 2: never? ---------------- */
  const HEXP = [[.25, .03], [.75, .03], [1, .5], [.75, .97], [.25, .97], [0, .5]], ROWP = [[0, .08], [0, .92], [.5, .08], [.5, .92], [1, .08], [1, .92]];
  const HX = { N:NT("ABCDEF", "AB BC CD DE EF FA AD BE CF"), P:HEXP, Q:ROWP };   // the hexagon with its long diagonals: A, C, E are the houses and B, D, F the services
  const SUBS = [{ n:6, E:"AF FB AC AD AE BC BD BE CD CE DE", from:[0, 1], P:ringP(5).concat([[.5 + .5 * Math.cos(-54 * Math.PI / 180) * .81, .5 + .5 * Math.sin(-54 * Math.PI / 180) * .81]]) }];

  /* ---------------- tab 3: faces ---------------- */
  function mkFc(l, i){
    const J = l === "sweet" ? [[4, 5, 0], [5, 6, 0], [5, 7, 0], [4, 6, 0], [6, 7, 0]] : [[6, 7, 1], [6, 5, 2], [7, 9, 1], [6, 8, 1], [7, 8, 2], [6, 9, 0]], [n, m, k] = i === 0 ? J[0] : pick(J), z = genPl(n, m, { loose:k }); return z ? { kind:"fc", N:z.N, P:z.P } : mkFc(l, i);
  }
  function mkFx(){ for(let t = 0; t < 300; t++){ const n = rnd(5, 6), z = genPl(n, n + rnd(1, 3)); if(!z) continue; const T = tangP(z.N, z.P, 1, 1, 2); if(!T) continue; return { kind:"fx", N:z.N, P:T.P, S:z.P, c:T.c }; } }
  const SIMP = "No loops and no double edges.";
  const FM = {
    v5f4:{ v:5, f:4 }, v6f1:{ v:6, f:1 }, v4f4:{ v:4, f:4 }, v6f5:{ v:6, f:5 }, v5f2:{ v:5, f:2 },
    v3f3:{ v:3, f:3, no:true, y:["Why can’t it be done?", [["Three vertices have room for only 3 edges", Yes("all three joined make a triangle: 2 faces, with the outside.")], ["It would have to be in two pieces", "Try it. Is there a third face?"], ["The edges would have to cross", "Three edges between three vertices never cross."]], "Three vertices, all joined, make only 2 faces."] },
    v4f5:{ v:4, f:5, no:true, y:["Why can’t it be done?", [["Four vertices have room for only 6 edges", Yes("all four joined make 4 faces, with the outside.")], ["The outside doesn’t count", "It does. That makes it easier, not harder."], ["It isn’t planar", "Four vertices, all joined, can be drawn with nothing crossing. Count the faces."]], "Four vertices, all joined, make only 4 faces."] }
  };

  /* ---------------- tab 4: what stays the same? ---------------- */
  /* an order to build it in: a line of new vertices, then the first edge that closes something off, then the rest in any order */
  function ordB(N){
    let far = null; for(let t = 0; t < 300; t++){ const s = rnd(0, N.n - 1), in_ = new Set([s]), left = new Set(N.E.keys()), O_ = [], K = []; let shut = false;
      while(left.size){ const nw = [...left].filter(i => in_.has(N.E[i][0]) !== in_.has(N.E[i][1])), cl = [...left].filter(i => in_.has(N.E[i][0]) && in_.has(N.E[i][1])); let i, k; if(cl.length && O_.length > 1 && (!shut || !nw.length || Math.random() < .5)){ i = pick(cl); k = "f"; shut = true; } else if(nw.length){ i = pick(nw); k = "v"; } else { i = cl[0]; k = "f"; } left.delete(i); N.E[i].forEach(v => in_.add(v)); O_.push(i); K.push(k); }
      const c = K.indexOf("f"); if(c >= 2 && c <= 3) return { s, O:O_, K, c }; if(c > 3 && (!far || c < far.c)) far = { s, O:O_, K, c }; } return far;
  }
  function mkGr(l, i){ for(let t = 0; t < 300; t++){ const [n, m] = l === "sweet" ? i === 0 ? [4, 5] : pick([[4, 5], [4, 6], [5, 6]]) : pick([[5, 7], [6, 8], [6, 9]]), z = genPl(n, m, l === "sweet" ? { loose:0 } : {}); if(!z) continue; const o = ordB(z.N); if(o) return { kind:"gr", N:z.N, P:z.P, o }; } }
  /* taking one apart: first an edge between two faces, then a loose end, and so on down to one dot */
  function ordT(N){ let M = N.E.map((e, i) => i), V = new Set([...Array(N.n).keys()]); const O_ = [], K = [], G_ = []; const sub = L => ({ n:N.n, E:L.map(i => N.E[i]) }), dg = L => degN(sub(L)); let want = "f"; while(M.length){ const c0 = piecesN(sub(M)).c, br = M.filter(i => piecesN(sub(M.filter(j => j !== i))).c === c0), d = dg(M), lo = M.filter(i => d[N.E[i][0]] === 1 || d[N.E[i][1]] === 1); let i, k; if(want === "f" && br.length || !lo.length){ i = pick(br); k = "f"; } else { i = pick(lo); k = "v"; } M = M.filter(j => j !== i); if(k === "v"){ const v = d[N.E[i][0]] === 1 && V.size > 1 && (d[N.E[i][1]] !== 1 || N.E[i][0] > N.E[i][1]) ? N.E[i][0] : N.E[i][1]; V.delete(v); G_.push(v); } else G_.push(null); O_.push(i); K.push(k); want = K.length === 1 ? "v" : Math.random() < .5 ? "f" : "v"; } return { O:O_, K, gone:G_ }; }
  function mkTd(){ for(let t = 0; t < 300; t++){ const z = genPl(rnd(5, 6), rnd(7, 8), { loose:1 }); if(!z) continue; const o = ordT(z.N); if(o.K[0] === "f" && o.K[1] === "v") return { kind:"td", N:z.N, P:z.P, o }; } }
  function mkTw(i){ for(let t = 0; t < 400; t++){ const A = genPl(...pick([[3, 3], [4, 5], [4, 4]])), B = genPl(...pick([[3, 3], [3, 2], [4, 4]])); if(!A || !B) continue; const a = A.N.n, N = { n:a + B.N.n, E:A.N.E.concat(B.N.E.map(e => [e[0] + a, e[1] + a])) }, P = r2(A.P.map(p => [p[0] * .42, p[1]]).concat(B.P.map(p => [.58 + p[0] * .42, p[1]]))); if(roomP(N, P) < .09) continue; const J = []; for(let x = 0; x < a; x++) for(let y = a; y < N.n; y++){ const M = plusE(N, [x, y]); if(!crossN(M, P) && !onL({ n:N.n, E:[[x, y]] }, P, .12).length) J.push([dist(P[x], P[y]), [x, y]]); } if(!J.length) continue; J.sort((p, q) => p[0] - q[0]); return { kind:"tw", N, P, j:J[0][1] }; } void i; }

  /* ---------------- tab 5: use it ---------------- */
  function mkMf(l){ for(let t = 0; t < 300; t++){ const n = rnd(4, 8), m = rnd(n, Math.min(3 * n - 6, n + 4)), z = genPl(n, m); if(z) return { kind:"mf", ask:l === "sweet" ? "f" : pick(["v", "e"]), N:z.N, P:z.P }; } }
  const SOLS = ["cube", "tri", "sqp", "octa", "pent", "tetra", "hex", "penp"];
  const DG = { soccer:{ v:60, d:3 }, cube:{ v:8, d:3 }, octa:{ v:6, d:4 }, tri:{ v:6, d:3 }, pent:{ v:10, d:3 }, dode:{ v:20, d:3 } };
  /* could there be one? In one piece, with nothing crossing */
  const EX = { a:{ v:7, e:9, f:3 }, b:{ v:6, e:9, f:5, yes:true }, c:{ v:5, e:7, f:3 }, d:{ v:8, e:10, f:4, yes:true }, g:{ v:6, e:8, f:5 } };
  const L5 = [["deg", "soccer"], ["ex", "a"], ["deg", "cube"], ["ex", "b"], ["deg", "octa"], ["ex", "c"], ["deg", "dode"], ["ex", "g"], ["deg", "pent"], ["ex", "d"], ["deg", "tri"]];

  /* ---------------- making one, and what the steps and pictures need ---------------- */
  let lastL = "", flip = {}; const turn = (k, n) => { flip[k] = ((flip[k] == null ? rnd(0, n - 1) : flip[k]) + 1) % n; return flip[k]; };
  function atLev(t, l, i){
    const base = { tab:t, l }, one = L => L[i == null ? turn(t + l, L.length) : i % L.length]; let z;
    if(t === 1) z = l === "med" ? mkOne() : l === "spicy" ? mkTg() : mkUn(l);
    else if(t === 2) z = l === "sweet" ? { kind:"pipe", id:one(["u33", "u32"]) } : l === "mild" ? { kind:"pipe", id:one(["k5", "k5e"]) } : l === "med" ? { kind:"pf", id:"u33" } : (k => k === "pf" ? { kind:"pf", id:"k5" } : k === "hex" ? { kind:"hex" } : { kind:"sub" })(one(["pf", "hex", "sub"]));
    else if(t === 3) z = l === "med" ? mkFx() : l === "spicy" ? { kind:"fm", id:one(["v5f4", "v3f3", "v6f5", "v4f5", "v6f1", "v4f4", "v5f2"]) } : mkFc(l, i);
    else if(t === 4) z = l === "med" ? mkTd() : l === "spicy" ? mkTw(i) : mkGr(l, i);
    else z = l === "med" ? { kind:"sol", id:one(SOLS) } : l === "spicy" ? (([k, id]) => ({ kind:k, id }))(one(L5)) : mkMf(l);
    return Object.assign(base, z);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; return atLev(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = q => q && q.kind ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.id, q.own, q.N, q.P, q.S, q.v, q.k, q.o, q.j, q.ask, q.x]);
  const outcomeOf = () => ["MA5-NET-P-01", "Path: define a planar graph and apply Euler’s formula for planar graphs", true];
  /* the paint for the faces: the outside always has the same one */
  const PAINT = ["#fde68a", "#bfdbfe", "#fbcfe8", "#bbf7d0", "#ddd6fe", "#fed7aa", "#99f6e4", "#fecdd3", "#d9f99d", "#c7d2fe"], OUTC = "#e2e8f0", INKF = ["#854d0e", "#1e40af", "#9d174d", "#166534", "#5b21b6", "#9a3412", "#115e59", "#9f1239", "#3f6212", "#3730a3"], OUTI = "#475569";
  function derive(q){
    const R = { nm:LETS }, U = (N, P) => { const F = facesD(N.n, N.E, linesP(N, P), P); return { F, v:N.n, e:N.E.length, f:F.f, c:F.pieces }; };
    if(q.N) Object.assign(R, { N:q.N, P:q.P, v:q.N.n, e:q.N.E.length, x:q.kind === "tw" ? 0 : crossN(q.N, q.P) });
    if(["fc", "gr", "td", "tw", "mf"].includes(q.kind)) Object.assign(R, U(q.N, q.P)); if(q.kind === "fx" || q.kind === "un" || q.kind === "one"){ const z = U(q.N, q.S); R.f = z.f; R.F = z.F; R.S = q.S; } if(q.kind === "tg"){ R.f = fOf(R.v, R.e); }
    if(q.kind === "jn"){ R.can = isPlanar(q.N); if(q.S){ const z = U(q.N, q.S); R.F = z.F; R.f = z.f; } R.S = q.S; }
    if(q.kind === "pipe" || q.kind === "pf"){ const z = PZ[q.id]; Object.assign(R, { z, N:{ n:z.n, E:z.E }, v:z.n, e:z.E.length, can:z.last == null, nm:z.nm, th:z.th }); const D = newPl(); z.ord.forEach(e => D.L.push({ e, pts:z.L[e] })); R.D = D; R.lastE = z.last == null ? null : z.E[z.last]; if(q.kind === "pf"){ R.f = 2 - R.v + R.e; R.g = q.id === "u33" ? 4 : 3; R.sd = 2 * R.e; R.need = R.f * R.g; } }
    if(q.kind === "hex") Object.assign(R, { N:HX.N, P:HX.P, v:6, e:9 }); if(q.kind === "sub"){ const z = SUBS[0]; Object.assign(R, { N:NT("ABCDEF", z.E), P:z.P, v:6, e:11 }); }
    if(q.kind === "fm"){ const T = FM[q.id]; R.T = T; R.v = T.v; R.f = T.f; R.e = T.v + T.f - 2; if(!T.no){ const z = fixPl(q.id, T.v, R.e); R.A = z; R.F = facesD(T.v, z.N.E, linesP(z.N, z.P), z.P); } else { const n = T.v, N = { n, E:[] }; for(let a = 0; a < n; a++) for(let b = a + 1; b < n; b++) N.E.push([a, b]); const P = n === 3 ? ringP(3) : [[.5, 0], [1, 1], [0, 1], [.5, .64]]; R.A = { N, P }; R.F = facesD(n, N.E, linesP(N, P), P); } }
    if(q.kind === "sol" || q.kind === "deg"){ const s = SOL[q.id]; Object.assign(R, { s, N:s.N, v:s.V.length, e:s.N.E.length, f:s.F.length }); }
    if(q.kind === "ex"){ const T = EX[q.id]; Object.assign(R, T); R.t = T.v - T.e + T.f; if(T.yes){ const z = fixPl("ex" + q.id, T.v, T.e); R.A = z; R.F = facesD(T.v, z.N.E, linesP(z.N, z.P), z.P); } }
    if(q.kind === "num"){ Object.assign(R, q.x); R.ask = q.ask; const n = R.v, m = R.e; R.A = n <= 8 && m <= 3 * n - 6 && n > 2 && m <= n + 6 || n <= 3 && m === n - 1 && n > 1 ? genPl(n, m) : null; if(R.A) R.F = facesD(n, R.A.N.E, linesP(R.A.N, R.A.P), R.A.P); }
    return R;
  }
  /* the same picture every time for one task */
  const FIXP = {}; function fixPl(id, n, m){ if(!FIXP[id]) FIXP[id] = genPl(n, m, { max:4 }) || genPl(n, m); return FIXP[id]; }

  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const REVEAL = ["cr", "is", "which", "why", "lp", "sd", "cmp", "same", "cnt", "new", "cls", "a", "b", "tot", "ans", "e", "f", "out", "fix", "size", "yes", "less"];
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };
  function stepsFor(add0, q, R, set){ ({ un:stepsUn, one:stepsOne, tg:stepsTg, jn:stepsJn, pipe:stepsPipe, pf:stepsPf, hex:stepsHex, sub:stepsSub, fc:stepsFc, fx:stepsFx, fm:stepsFm, gr:stepsGr, td:stepsTd, tw:stepsTw, mf:stepsMf, num:stepsMf, sol:stepsSol, deg:stepsDeg, ex:stepsEx }[q.kind])(netAdd(add0, q), q, R, set); }
  const liveD = o => Object.assign({ dur:900, side:() => cardFor("live"), sideKey:"live" }, o || {}), handD = id => ({ dur:600, hands:true, sideKey:id, side:() => cardFor(id) });
  const DL = (h, o) => Object.assign({ h:typeof h === "function" ? () => `<span class="dl">${h()}</span>` : `<span class="dl">${h}</span>` }, o || {}), MM = (h, o) => Object.assign({ h }, o || {});
  const V_ = LV("v"), E_ = LV("e"), F_ = LV("f"), VEF = `${V_} ${MINUS} ${E_} + ${F_}`, vt = id => S.votes[id] != null || S.step > IDX[id];
  const PLAN = "<b>Planar</b>: it can be drawn in the plane so that no 2 edges cross.", NONP = "<b>Non-planar</b>: it can never be drawn in the plane without some edges crossing.", FACE = "A <b>face</b> is a region of the drawing. The outside is a face too.", EUL = `<b>Euler’s formula</b>: ${VEF} = 2, for a planar graph in one piece.`;
  const numOpts = (n, why, L) => [[String(n), Yes(why)]].concat(L.filter(z => z && z[0] !== n && z[0] >= 0).map(z => [String(z[0]), z[1]]));

  /* ---------------- tab 1: untangle it ---------------- */
  const askPl = () => askD("Is this graph planar?", [["Maybe: another drawing might not cross", Yes("it says it <b>can be</b> drawn, not that every drawing works.")], ["No, some of the edges cross", "They cross in this drawing. What about another one?"], ["Yes, every graph is", "Is it? The next tab has one that gives people trouble."]]);
  function stepsUn(add, q, R, set){
    const c = R.x, e0 = R.N.E[0];
    add("cr", "Count the crossings", "A crossing isn’t a vertex: there is no dot there.", { ask:askD("How many crossings are there?", numOpts(c, c === 1 ? "just the one." : "each one has a number now.", [[c + 1, "Count again. A place where edges meet at a dot isn’t a crossing."], [c - 1 || c + 2, "Follow each edge from one end to the other. What does it cross?"], [c + 2, "Count again. A place where edges meet at a dot isn’t a crossing."]])) });
    add("is", "Is it planar?", "Look at the word <b>can</b>.", { ask:askPl(), w:[SENT(PLAN)] });
    add("try", "Untangle it", "Drag the dots. Their edges come with them.", handD("try"));
    add("way", "One way", "There are others.", { dur:2600, lin:.1, say:"The same joins, and nothing crosses. It was planar all along. <b>Only the drawing was tangled.</b>", w:[SENT("This one is planar.", { ans:true })] });
    if(set.what) add("same", "What changed?", "Compare it with the drawing you started with.", { ask:askD("What did moving the dots change?", [["Only where the dots are", Yes("every edge still joins the same two vertices.")], ["Which vertices are joined", `Check one: ${ltr(LETS, e0)} is still there.`], ["How many edges there are", `Count them: there are still ${R.e}.`]]) });
    add("live", "Explore", "Drag the dots, or tangle it again.", liveD());
  }
  function stepsOne(add, q, R, set){
    const n = LETS[q.v];
    add("which", "One move", "You may move only one dot.", { ask:askD("Which dot would you move, so that nothing crosses?", [[n, Yes(`every crossing is on an edge from ${n}, and there is somewhere better for it to go.`)]].concat(q.no.map(u => [LETS[u], `Wherever ${LETS[u]} goes, something still crosses.`]))), w:[SENT(PLAN)] });
    add("try", "Try it", "Drag the dots. Can you do it in one move?", handD("try"));
    add("way", "One move is enough", `Only ${n} has moved.`, { dur:1800, lin:.1, say:`Move ${n}, and nothing crosses. This graph is <b>planar</b>.`, w:[SENT(`Moving ${n} is enough, so it is planar.`, { ans:true })] });
    if(set.what) add("same", "Does it always work?", "Think about the graph, not the drawing.", { ask:askD("What if a graph can’t be untangled in one move?", [["It could still be planar", Yes("it might need two moves, or more.")], ["Then it isn’t planar", "One move is only one way to redraw it."], ["Then it has too many edges", "How many moves it takes says nothing about that."]]) });
    add("live", "Explore", "Drag the dots, or tangle it again.", liveD());
  }
  function stepsTg(add, q, R, set){
    add("tan", "Make a tangle", `Drag the dots until there are ${q.k} crossings or more.`, handD("tan"));
    add("is", "Is it still planar?", "It is the same graph as before.", { ask:askD("It is tangled now. Is the graph still planar?", [["Yes", Yes("the joins are the same, and it was drawn with no crossings before.")], ["No, it has crossings now", "This drawing has. The graph <b>can</b> still be drawn without any."], ["Only if someone untangles it", "It says it <b>can be</b> drawn that way. Nobody has to do it."]]), w:[SENT(PLAN), SENT("Moving the dots never changes that.", { gate:"is", ans:true })] });
    add("try", "Now swap", "Give your tangle to someone else. Can they undo it?", handD("try"));
    add("way", "Back again", "The way it was drawn at the start.", { dur:2400, lin:.1, say:"However tangled you make it, there is always a way back." });
    if(set.what) add("which", "What could change it?", "Think about the joins.", { ask:askD("Which of these could turn a planar graph into one that isn’t?", [["Adding an edge", Yes("a new join can force a crossing. Moving things never can.")], ["Moving a vertex", "The joins stay the same."], ["Bending an edge", "It still joins the same two vertices."]]) });
    add("live", "Explore", "Drag the dots, or tangle it again.", liveD());
  }
  /* one that has been typed */
  function stepsJn(add, q, R, set){
    add("guess", "Predict first", "Just look. We will check it later.", { ask:askD("Can it be drawn with nothing crossing?", R.can ? [["Yes", ""], ["No", ""]] : [["No", ""], ["Yes", ""]], { hold:true }), w:[SENT(PLAN)] });
    add("try", "Try it", "Drag the dots. Their edges come with them.", handD("try"));
    const said = () => S.votes.guess == null ? "" : S.votes.guess === "a" ? ` You said ${R.can ? "yes" : "no"}, and that is right.` : ` You said ${R.can ? "no" : "yes"}. Have another look.`;
    if(R.can) add("way", "One way", "There are others.", { dur:2600, lin:.1, say:() => "Nothing crosses, so it is <b>planar</b>." + said(), w:[SENT("It is planar.", { ans:true })] });
    else add("way", "As close as we can get", "The fewest crossings the computer has found.", { dur:2600, lin:.1, say:() => `It can’t be done, wherever the dots go: it is <b>non-planar</b>.${said()}`, w:[SENT(NONP), SENT(R.e > 3 * R.v - 6 && simple(R.N) ? `It has ${R.e} edges. With ${R.v} vertices, a planar graph has ${3 * R.v - 6} at most.` : "Somewhere inside it is the puzzle of the three houses, or the one of the five towns.", { ans:true })] });
    add("live", "Explore", "Drag the dots.", liveD());
  }

  /* ---------------- tab 2: never? ---------------- */
  function stepsPipe(add, q, R, set){
    const z = R.z, T = R.th, h = !!z.sv, all = R.e, [a, b] = R.lastE || [], done = R.D.L.length;
    add("guess", "Predict first", "Just look. We will come back to it.", { ask:askD(h ? `Can every house get ${z.n - z.sv === 3 ? "all three" : "both"}, with nothing crossing?` : z.miss ? "Can all nine roads be built, with no roads crossing?" : "Can every town have a road to every other town, with no roads crossing?", R.can ? [["Yes", ""], ["No", ""]] : [["No", ""], ["Yes", ""]], { hold:true }) });
    add("try", "Try it", h ? "Press on a house and draw a pipe to a service. Go round the outside if you like." : "Press on a town and draw a road to another one. Go round the outside if you like.", handD("try"));
    if(R.can){
      add("way", "One way that works", "There are others.", { dur:600 + 420 * all, lin:.08, say:() => `All ${all} ${T}s, and nothing crosses.${S.votes.guess == null ? "" : S.votes.guess === "a" ? " You said yes, and that is right." : " You said no. Have another look."}`, w:[SENT(PLAN), SENT("This one is planar.", { ans:true })] });
      if(set.what) add("nx", h ? "And a third service?" : "And the last road?", "The puzzle everyone gets stuck on.", { ask:askD(h ? "Now every house wants gas as well. Is that sure to work too?" : `Now ${LETS[z.miss[0]]} and ${LETS[z.miss[1]]} want a road as well. Is that sure to work too?`, [["No: more joins can force a crossing", Yes("try it. New question brings it up.")], ["Yes: there is always room", `Room isn’t the problem. What if the ${T}s you have shut something in?`], ["Yes: you can go round the outside", "What if one end is shut in?"]]) });
    } else {
      add("near", `${cap(wN(done))} of the ${wN(all)}`, "This is as many as anyone has ever drawn.", { dur:900 + 380 * done, lin:.07, say:`${done} of the ${all} are in. The last one goes from ${nmP(q.id, a)} to ${nmP(q.id, b)}.` });
      add("why", "Why won’t it go in?", "The regions are painted.", { ask:askD(`Why can’t the last ${T} go in?`, [[`No region touches both ${h ? "ends" : "towns"}`, Yes(`it would have to cross a ${T} to get out of the region it starts in.`)], [`The ${T}s are too wide`, `Make them as thin as you like. The regions stay where they are.`], ["There isn’t enough room on the page", `A bigger page would have the same regions.`]]) });
      add("pf", "Is that a proof?", "Think about all the other ways to start.", { ask:askD("Does that prove that nobody ever can?", [[`No: the other ${wN(done)} could go in another way`, Yes("this shows that one drawing can’t be finished. There are many others.")], ["Yes: we tried, and it didn’t work", "Did you try every way there is?"], ["Yes: the last one is shut in", "It is, in this drawing. What about all the others?"]]), w:[SENT(NONP), SENT(`Nobody has ever drawn all ${all}. Does that make it non-planar? Trying can’t tell you.`, { ans:true, gate:"pf" }), SENT("Medium settles it, without drawing anything.", { gate:"pf" })] });
    }
    add("live", "Explore", h ? "Draw the pipes, or choose another puzzle." : "Draw the roads, or choose another puzzle.", liveD());
  }
  function stepsPf(add, q, R, set){
    const h = q.id === "u33", { v, e, f, g, sd, need } = R, T = R.th, short = need - sd;
    add("cnt", "Suppose it could be done", "Then Euler’s formula would be true for it.", { ask:askD(`It has ${v} vertices and ${e} edges. If nothing crossed, how many faces would there be?`, numOpts(f, `${v} ${MINUS} ${e} + ${f} = 2.`, [[e - v, `${v} ${MINUS} ${e} + ${e - v} = 0. It has to make 2.`], [f - 1, `${v} ${MINUS} ${e} + ${f - 1} = 1. It has to make 2. Did you leave out the outside?`]])), w:[SENT(EUL), MM(`${v} ${MINUS} ${e} + ${F_} = 2, so ${F_} = ${GR(f)}`, { gate:"cnt" })] });
    add("lp", "How small can a face be?", "Start at a vertex, and get back to it. Don’t use an edge twice.", { ask:askD("What is the fewest edges that could go round a face?", h ? [["4", Yes("house, service, house, service. A house is never joined to a house, so there are no triangles.")], ["3", "A triangle needs two houses joined, or two services. There are none."], ["2", "That would need two pipes between the same house and the same service."]] : [["3", Yes("any three of the towns make a triangle.")], ["4", "Smaller. Every town is joined to every other one."], ["2", "That would need two roads between the same two towns."]]), w:[SENT(`Every face has at least ${g} edges round it.`, { gate:"lp" })] });
    add("sd", "Count the sides", "An edge has a face on each side of it.", { ask:askD(`Every edge has 2 sides. How many sides do ${e} edges have?`, numOpts(sd, `${e} × 2 = ${sd}. That is all there is to share out between the faces.`, [[e, "Each edge has two sides, one for the face on each side of it."], [e * 4, `That is ${e} × 4.`]])), w:[SENT(`${e} edges have ${sd} sides.`, { gate:"sd" })] });
    add("cmp", "Share them out", `${cap(wN(f))} faces, with at least ${g} sides each.`, { ask:askD(`Are ${sd} sides enough for ${f} faces?`, [[`No: they need at least ${need}`, Yes(`${f} × ${g} = ${need}, and there are only ${sd}. ${cap(wN(short))} ${short === 1 ? "is" : "are"} missing.`)], ["Yes, just enough", `${f} faces with at least ${g} sides each: that is ${f} × ${g}.`], ["We can’t tell without drawing it", `We know that there are ${f} faces, and that each has at least ${g} sides. That is enough.`]]), w:[SENT(`${f} faces need at least ${f} × ${g} = ${need} sides.`, { gate:"cmp" })] });
    add("so", "So it can never be done", "Nobody had to try every drawing.", { dur:1100, say:`If it could be drawn, there would be sides missing. So it <b>can’t</b> be drawn, by anyone, ever. ${h ? "The three houses" : "The five towns"} can’t be done.`, w:[SENT(`${NONP}`), SENT("This one is non-planar.", { ans:true })] });
    if(set.what) add("less", `One ${T} fewer`, "The proof only just worked.", { ask:askD(h ? "What if one house goes without one service?" : "What if two of the towns have no road between them?", [["Then it can be done", Yes(`${wN(e - 1)} ${T}s go in with nothing crossing. This is one way.`)], ["It still can’t be done", `Take one ${T} out. Is there anything left to stop the others?`], ["It depends which one", h ? "Every pipe is like every other: a house to a service." : "Every road is like every other: two of the five towns."]]) });
    add("live", "Explore", h ? "Draw the pipes, or choose another puzzle." : "Draw the roads, or choose another puzzle.", liveD());
  }
  function stepsHex(add, q, R, set){
    add("try", "Untangle it", "Drag the dots. How few crossings can you get?", handD("try"));
    add("which", "Have you met it before?", "Compare the degrees, and who is joined to whom.", { ask:askD("Which puzzle is this really?", [["The three houses", Yes("A, C and E are the houses. Each one is joined to B, D and F.")], ["The five towns", "That one has 5 vertices, and every degree is 4."], ["Neither of them", "Every degree is 3. Split the vertices into two threes: who is joined to whom?"]]) });
    add("way", "Move the dots", "The same joins, another drawing.", { dur:2600, lin:.1, say:"A, C and E on top. B, D and F below. Every one on top is joined to every one below: it is <b>the three houses</b>." });
    add("same", "So is it planar?", "Being planar belongs to the graph, not to the drawing.", { ask:askD("The three houses can’t be drawn with nothing crossing. What about this one?", [["It can’t either", Yes("it is the same graph. If one of them could be drawn, so could the other.")], ["It might: it is a different drawing", "A drawing can be changed. What stays the same?"], ["It can: a hexagon has room in the middle", "Three edges go across it. One can stay inside and one can go round the outside. What about the third?"]]), w:[SENT(NONP, { gate:"same" }), SENT("This one is non-planar.", { gate:"same", ans:true })] });
    add("live", "Explore", "Drag the dots.", liveD());
  }
  function stepsSub(add, q, R, set){
    add("which", "A new town", "The road from A to B goes through F now.", { ask:askD("Does the new town make the puzzle any easier?", [["No: F is only a dot on a road", Yes("the road still goes from A to B, and it can still be crossed.")], ["Yes: there are more towns", "More towns, and the same roads to fit in."], ["Yes: the road is in two parts now", "The two parts still make one road from A to B."]]) });
    add("try", "Try it", "Drag the dots. How few crossings can you get?", handD("try"));
    add("way", "Rub F out", "The road is still there.", { dur:1700, lin:.12, say:"Take F away and join up its two edges: <b>the five towns</b>, which can’t be done." });
    add("same", "So is it planar?", "If this one could be drawn, what would that mean for the five towns?", { ask:askD("Can the one with F be drawn with nothing crossing?", [["No", Yes("if it could, you would only have to rub F out to solve the five towns.")], ["Yes, there is one more dot to help", "Draw it, then rub F out. What have you drawn?"], ["We can’t tell", "Think about rubbing F out of the drawing."]]), w:[SENT(NONP, { gate:"same" }), SENT("This one is non-planar.", { gate:"same", ans:true })] });
    add("live", "Explore", "Drag the dots.", liveD());
  }

  /* ---------------- tab 3: count the faces ---------------- */
  const cntAsk = (R, f, o) => askD("How many faces are there?", numOpts(f, f === 1 ? "only the outside. No edges close anything off." : `${pl(f - 1, "region")} inside, and the outside.`, [(o || {}).tan ? [o.tan, "That counts the regions of the tangled drawing. A crossing makes one that isn’t a face."] : null, [f - 1, f === 1 ? "There is always the outside." : "That leaves out the outside."], [f + 1, "One too many. Count each region once, and the outside once."], [f + 2, degN(R.N).includes(1) ? "Too many. A loose end doesn’t close anything off." : "Too many. Count each region once, and the outside once."]]));
  function stepsFc(add, q, R, set){
    const lo = degN(R.N).filter(d => d === 1).length;
    add("try", "Paint every face", "Click a region to pour paint into it.", handD("try"));
    add("cnt", "How many?", "Every region, and the outside.", { ask:cntAsk(R, R.f), w:[SENT(FACE), DL(`${F_} = ${GR(R.f)}`, { gate:"cnt", ans:true })] });
    if(lo && set.what && R.f > 1) add("same", "The loose end", "Rub it out. What happens to the regions?", { ask:askD(lo > 1 ? "Do the loose ends make any more faces?" : "Does the loose end make another face?", [["No, there is no way round it", Yes("paint would run past the end, so both sides are the same face.")], ["Yes, it cuts the region in two", "Paint would run past the end of it."], ["Yes, every edge makes a face", "Only one that closes something off."]]) });
    if(set.what) add("ball", "Why count the outside?", "Wrap the paper round a ball.", { dur:5200, lin:.05, say:"On a ball there is no outside. The grey one is a face like any other: it was only the paper that made it look different." });
    add("live", "Explore", "Paint another one.", liveD());
  }
  function stepsFx(add, q, R, set){
    const c = q.c, r = R.f + c;
    add("is", "Can we count them yet?", "Faces belong to a drawing with no crossings.", { ask:askD("Can you count the faces of this graph yet?", [["Not yet: some edges cross", Yes("a crossing makes extra regions that aren’t faces.")], [`Yes, there are ${r}`, `This drawing has ${r} regions. Untangle it and count again.`], ["No, it isn’t planar", "Are you sure? It might only be tangled."]]) });
    add("try", "Untangle it first", "Drag the dots until nothing crosses.", handD("try"));
    add("way", "One way", "There are others.", { dur:2200, lin:.1, say:"The same joins, and nothing crosses. Now the regions are faces.", w:[SENT(FACE)] });
    add("cnt", "How many?", "Every region, and the outside.", { ask:cntAsk(R, R.f, { tan:r }), w:[DL(`${F_} = ${GR(R.f)}`, { gate:"cnt", ans:true })] });
    if(set.what) add("same", "Someone else’s drawing", "They untangled it another way.", { ask:askD("Another class untangles it in a different way. How many faces will they count?", [[`${R.f}, the same`, Yes("the next tab shows why.")], ["It depends on the drawing", `Try it. As long as nothing crosses, you will always get ${R.f}.`], ["More, if their drawing is bigger", "The size of a drawing means nothing in a network."]]) });
    add("live", "Explore", "Drag the dots. Count again.", liveD());
  }
  function stepsFm(add, q, R, set){
    const T = R.T; add("make", "Make one", "Click two dots to join them. Click an edge to take it out.", handD("make"));
    if(T.no) add("which", "Why not?", "However many times you try, something is always wrong.", { ask:askD(T.y[0], T.y[1]), w:[SENT("It can’t be done.", { gate:"which", ans:true }), SENT(T.y[2], { gate:"which" })] });
    else { add("one", "One answer", "Yours might be different, and still be right.", { dur:1500, say:`${pl(R.v, "vertex", "vertices")}, ${pl(R.e, "edge")} and ${pl(R.f, "face")}, with the outside.`, w:[SENT(`${pl(R.v, "vertex", "vertices")}, ${pl(R.f, "face")}: this one has ${pl(R.e, "edge")}.`, { ans:true })] });
      if(set.what) add("same", "How many edges?", "Compare your answer with someone else’s.", { ask:askD("Could someone else use a different number of edges?", [[`No, it is always ${R.e}`, Yes("the next tab shows why.")], ["Yes, if they join them differently", `Try it. In one piece, with ${pl(R.v, "vertex", "vertices")} and ${pl(R.f, "face")}, you always get ${R.e}.`], ["Yes, if their drawing is bigger", "The size of a drawing means nothing in a network."]]) }); }
    add("live", "Explore", "Click two dots to join them. Click an edge to take it out.", liveD());
  }

  /* ---------------- tab 4: what stays the same? ---------------- */
  /* the record: a row for every stage so far. The last column waits for its question */
  const stageOf = k => { const q = S.q, o = q.o, m = o.O.length, t = (q.kind === "gr" ? { card:0, dot:0, new:1, mo:o.c, cls:o.c + 1, tot:o.c + 1 } : { card:0, cnt:0, a:1, b:2 })[idAt(k)]; return t == null ? m : t; };
  const rowGr = t => { const K = S.q.o.K.slice(0, t), n = K.filter(x => x === "v").length, c = K.filter(x => x === "f").length; return S.q.kind === "gr" ? [1 + n, n + c, 1 + c] : [S.R.v - n, S.R.e - n - c, S.R.f - c]; };
  function tabGr(){
    const k = S.step, id = curId(), gate = { dot:"dot", new:"new", cls:"cls", cnt:"cnt", a:"a", b:"b" }[id], last = stageOf(k), rows = [], tot = S.q.kind === "gr" ? IDX.tot != null && vt("tot") : vt("cnt"), run = ["run", "down"].includes(id) ? Math.floor(lerp(stageOf(k - 1), last, S.pr) + 1e-6) : last;
    for(let t = 0; t <= run; t++){ if(gate && t === last && S.votes[gate] == null) break; rows.push(rowGr(t)); } const cut = rows.length > 9 ? rows.length - 9 : 0;
    return `<table class="vef"><tr><th>${V_}</th><th>${E_}</th><th>${F_}</th><th>${VEF}</th></tr>${rows.slice(cut).map(([v, e, f], i, A) => `<tr class="${i === A.length - 1 ? "now" : ""}"><td>${v}</td><td>${e}</td><td>${f}</td><td>${tot ? `<b>${v - e + f}</b>` : "?"}</td></tr>`).join("")}</table>`;
  }
  const TABL = o => Object.assign({ sent:() => tabGr(), tab:true }, o || {});
  function stepsGr(add, q, R, set){
    const o = q.o, c = o.c, m = R.e, [a, b] = R.N.E[o.O[c]], nx = LETS[R.N.E[o.O[0]].find(v => v !== o.s)];
    add("dot", "Start with one dot", "Nothing is joined to it yet.", { ask:askD("One vertex, and no edges. How many faces?", [["1", Yes("the outside. There is always the outside.")], ["0", "Pour some paint. Where does it go?"], ["2", "There is nothing to cut the page in two."]]), w:[TABL()] });
    add("new", "A new vertex", `An edge from ${LETS[o.s]} to a new vertex, ${nx}.`, { ask:askD(`Add an edge to a new vertex. What goes up?`, [[`${V_} and ${E_}`, Yes("one more vertex and one more edge. There is still only the outside.")], [`${E_} and ${F_}`, "Is anything closed off? Paint would run round the end."], [`Only ${E_}`, `There is a new vertex as well: ${nx}.`]]) });
    if(c > 1) add("mo", c === 2 ? "Another one" : `${cap(wN(c - 1))} more like that`, "Each one brings a new vertex.", { dur:500 + 650 * (c - 1), lin:.1, say:`${V_} and ${E_} go up together. Nothing is closed off yet.` });
    add("cls", "Join two that are there", `An edge from ${LETS[a]} to ${LETS[b]}.`, { ask:askD(`${LETS[a]} and ${LETS[b]} are there already. Join them. What goes up?`, [[`${E_} and ${F_}`, Yes("one more edge, and it closes off a new face.")], [`${V_} and ${E_}`, "There is no new vertex this time."], [`Only ${E_}`, "Look at the region it has closed off."]]) });
    add("tot", "Look at the last column", `Work out ${VEF} for each row.`, { ask:askD(`What happens to ${VEF}?`, [["It is 2 every time", Yes("whichever kind of edge you add.")], ["It goes up by 1 each time", `Try the first two rows: 1 ${MINUS} 0 + 1, then 2 ${MINUS} 1 + 1.`], ["It goes up and down", `Try the first two rows: 1 ${MINUS} 0 + 1, then 2 ${MINUS} 1 + 1.`]]) });
    if(m > c + 1) add("run", "Finish it", "Watch the last column.", { dur:700 + 850 * (m - c - 1), lin:.06, say:`${pl(R.v, "vertex", "vertices")}, ${pl(m, "edge")} and ${pl(R.f, "face")}: ${R.v} ${MINUS} ${m} + ${R.f} = 2.` });
    add("why", "Why doesn’t it change?", "There are only two kinds of edge to add.", { ask:askD(`Every new edge takes 1 away from ${VEF}. What puts it back?`, [["A new vertex, or a new face", Yes("each edge brings one or the other, never both.")], ["Nothing: it goes down", "Look at the last column."], ["Another edge", "That takes away another 1."]]), w:[SENT(EUL, { gate:"why", ans:true })] });
    add("live", "Explore", "Build one of your own. Watch the total.", liveD());
  }
  function stepsTd(add, q, R, set){
    const o = q.o, E = R.N.E, e0 = E[o.O[0]], e1 = E[o.O[1]], g = LETS[o.gone[1]];
    add("cnt", "Count first", "Every region, and the outside.", { ask:cntAsk(R, R.f), w:[TABL()] });
    add("a", "Take out an edge", `The edge ${ltr(LETS, e0)} has a different face on each side.`, { ask:askD(`Take out ${ltr(LETS, e0)}. What goes down?`, [[`${E_} and ${F_}`, Yes("the two faces run together and make one.")], [`${V_} and ${E_}`, "Both of its vertices are still there."], [`Only ${E_}`, "What happens to the paint on each side of it?"]]) });
    add("b", "Take off a loose end", `${g} has only one edge left.`, { ask:askD(`Take off ${g} and its edge. What goes down?`, [[`${V_} and ${E_}`, Yes("one vertex and one edge. No face was closed off by it.")], [`${E_} and ${F_}`, "The same face is on both sides of a loose end."], [`Only ${V_}`, "Its edge goes with it."]]) });
    add("down", "Down to one dot", "One of those two moves is always possible.", { dur:700 + 700 * (o.O.length - 2), lin:.06, say:`One dot: 1 ${MINUS} 0 + 1 = 2. It was 2 all the way down.` });
    add("which", "What does that show?", "It works backwards too.", { ask:askD("What does taking it apart show?", [["It had to be 2 at the start", Yes("nothing we did changed the total, and one dot gives 2.")], ["Only that this graph gives 2", "Any planar graph in one piece can be taken apart like this."], ["That the faces don’t matter", "Every time a face went, an edge went with it."]]), w:[SENT(EUL, { gate:"which", ans:true })] });
    add("live", "Explore", "Build one of your own. Watch the total.", liveD());
  }
  function stepsTw(add, q, R, set){
    const [a, b] = q.j, t = R.v - R.e + R.f, N2 = R.N, p = R.F.comp, va = p.filter(c => c === 0).length, ea = N2.E.filter(e => p[e[0]] === 0).length, fa = 2 - va + ea, vb = R.v - va, eb = R.e - ea, fb = 2 - vb + eb;
    add("cnt", "Count the faces", "Two pieces, on one page.", { ask:askD("How many faces are there?", numOpts(R.f, `${pl(R.f - 1, "region")} inside, and one outside for both of them.`, [[R.f + 1, "The outside is one face. Paint would run round both pieces."], [R.f - 1, "That leaves out the outside."]])), w:[SENT(FACE), MM(`${V_} = ${R.v}, ${E_} = ${R.e}, ${F_} = ${GR(R.f)}`, { gate:"cnt" })] });
    add("tot", "Try the formula", "It says 2.", { ask:askD(`What is ${VEF} here?`, numOpts(t, `${R.v} ${MINUS} ${R.e} + ${R.f} = ${t}.`, [[2, `Work it out: ${R.v} ${MINUS} ${R.e} + ${R.f}.`], [t + 1, `Work it out: ${R.v} ${MINUS} ${R.e} + ${R.f}.`]])), w:[MM(`${R.v} ${MINUS} ${R.e} + ${R.f} = ${O(t)}`, { gate:"tot" })] });
    add("why", "Why 3?", "Look at each piece by itself.", { ask:askD("By itself, each piece makes 2. Why isn’t it 4 for both together?", [["They share one outside", Yes("the outside is counted once, not twice: 4 − 1 = 3.")], ["One of the pieces is smaller", "Even one dot by itself makes 2."], ["The edges don’t cross", "That is true, but it isn’t the reason. Which face belongs to both pieces?"]]), w:[SENT(`${va} ${MINUS} ${ea} + ${fa} = 2, and ${vb} ${MINUS} ${eb} + ${fb} = 2.`, { gate:"why" })] });
    add("fix", "Join them up", `One new edge, ${ltr(LETS, q.j)}.`, { ask:askD("Join the two pieces with one edge. What changes?", [[`Only ${E_} goes up`, Yes("no new vertex, and nothing new is closed off. Now the total is 2.")], [`${E_} and ${F_} go up`, "You can still get all the way round the new edge. What does it close off?"], [`${V_} and ${E_} go up`, "Both of its vertices were there before."]]), w:[MM(`${R.v} ${MINUS} ${R.e + 1} + ${R.f} = ${GR(2)}`, { gate:"fix" }), SENT(EUL, { gate:"fix", ans:true })] });
    if(set.what) add("which", "Three pieces?", "Each new piece brings 2, and shares the outside.", { ask:askD(`What would ${VEF} be for three pieces?`, [["4", Yes("each extra piece adds 1.")], ["6", "They all share one outside."], ["2", "That is for one piece."]]) });
    add("live", "Explore", "Build one of your own. Watch the total.", liveD());
  }

  /* ---------------- tab 5: use it ---------------- */
  const sub3 = (v, e, f) => `${v == null ? V_ : v} ${MINUS} ${e == null ? E_ : e} + ${f == null ? F_ : f} = 2`;
  const WD_ = { v:["vertices", "vertex"], e:["edges", "edge"], f:["faces", "face"] };
  function stepsMf(add, q, R, set){
    const { v, e, f } = R, k = R.ask || q.ask, n = R[k], W = WD_[k][0], S1 = sub3(k === "v" ? null : v, k === "e" ? null : e, k === "f" ? null : f);
    const wr = k === "f" ? [[Math.abs(e - v), `${v} ${MINUS} ${e} + ${Math.abs(e - v)} = ${vs(v - e + Math.abs(e - v))}. It has to make 2.`], [f - 1, `${v} ${MINUS} ${e} + ${f - 1} = ${vs(v - e + f - 1)}. Did you leave out the outside?`], [f + 1, `${v} ${MINUS} ${e} + ${f + 1} = 3. It has to make 2.`]] : k === "v" ? [[Math.abs(e - f), `${Math.abs(e - f)} ${MINUS} ${e} + ${f} = ${vs(Math.abs(e - f) - e + f)}. It has to make 2.`], [n + 1, `${n + 1} ${MINUS} ${e} + ${f} = 3. It has to make 2.`], [e + f - 2, `${e + f - 2} ${MINUS} ${e} + ${f} = ${vs(e + f - 2 - e + f)}. It has to make 2.`]] : [[v + f, `${v} ${MINUS} ${v + f} + ${f} = 0. It has to make 2.`], [v + f + 2, `${v} ${MINUS} ${v + f + 2} + ${f} = ${vs(-2)}. It has to make 2.`], [v + f - 1, `${v} ${MINUS} ${v + f - 1} + ${f} = 1. It has to make 2.`]];
    const line = k === "f" ? `${v - e < 0 ? vs(v - e) : v - e} + ${F_} = 2` : k === "v" ? `${V_} ${f - e < 0 ? MINUS : "+"} ${Math.abs(f - e)} = 2` : `${v + f} ${MINUS} ${E_} = 2`;
    add("ans", "Put the numbers in", "Which one is missing?", { ask:askD(`How many ${W} are there?`, numOpts(n, `${v} ${MINUS} ${e} + ${f} = 2.`, wr)), w:[SENT(EUL), MM(S1), MM(line, { gate:"ans" }), MM(`${LV(k)} = ${GR(n)}`, { gate:"ans", ans:true })] });
    if(R.A || q.N) add("see", "Check it", k === "f" ? "Paint them, and count." : "Count them on the drawing.", { dur:1500, say:`${pl(v, "vertex", "vertices")}, ${pl(e, "edge")} and ${pl(f, "face")}, with the outside. ${v > 4 && e < 3 * v - 6 ? "This is one graph that fits. There are others." : "This one fits."}` });
    add("live", "Explore", "Choose a solid, and look through one of its faces.", liveD());
  }
  const FRN = { tri:"the triangle at the front", sqp:"the base", tetra:"the base", penp:"the base" }, frN = id => FRN[id] || "the face at the front";
  function stepsSol(add, q, R, set){
    const s = R.s, { v, e, f } = R, nm = s.nm, an = /^[aeiou]/.test(nm) ? "an" : "a";
    add("is", `A picture of ${an} ${nm}`, "Its corners are the vertices, and its edges are the edges.", { ask:askD(`In this picture some edges cross. Is the graph of ${an} ${nm} planar?`, [["Maybe: another drawing might not cross", Yes("this is only one way to draw it.")], ["No: some edges cross", "They cross in this picture. On the solid they don’t even touch."], ["No: a solid isn’t flat", "The solid isn’t, but a drawing of its edges is."]]), w:[SENT(PLAN)] });
    add("look", "Look through one face", `Put your eye close to ${frN(q.id)}, as if it were a window.`, { dur:3600, lin:.05, say:`Nothing crosses. Every other face is inside the window, so it <b>is planar</b>.` });
    add("out", "Where did that face go?", "Count the regions you can see inside.", { ask:askD(`You are looking through one face. Which region is it in the drawing?`, [["The outside", Yes("it goes all the way round the window frame. That is why the outside is called a <b>face</b>.")], ["The one in the middle", "That one is at the back, a long way from your eye."], ["It has disappeared", "Its edges are the frame. What is on the other side of them?"]]) });
    add("cnt", "Count the faces", `The solid and the drawing have the same number.`, { ask:askD(`How many faces does ${an} ${nm} have?`, numOpts(f, `${f - 1} inside the frame, and the outside.`, [[f - 1, "That leaves out the outside: the face you looked through."], [f + 1, "One too many. Count each region once, and the outside once."]])), w:[DL(`${V_} = ${v}, ${E_} = ${e}, ${F_} = ${GR(f)}`, { gate:"cnt" })] });
    add("chk", "Does it make 2?", "The same formula, for a solid.", { dur:1000, say:`${v} ${MINUS} ${e} + ${f} = 2. It works for every solid like this, because its edges can always be drawn flat.`, w:[SENT(EUL), MM(`${v} ${MINUS} ${e} + ${f} = ${GR(2)}`, { ans:true })] });
    add("live", "Explore", "Choose a solid, and look through one of its faces.", liveD());
  }
  function stepsDeg(add, q, R, set){
    const { v, e, f } = R, d = DG[q.id].d, ends = v * d, sb = q.id === "soccer", nm = R.s.nm, an = /^[aeiou]/.test(nm) ? "an" : "a";
    add("e", "Count the edges first", "Every edge has two ends.", { ask:askD(sb ? `${v} corners, with 3 seams at each. How many seams are there?` : `${v} vertices, each of degree ${d}. How many edges are there?`, numOpts(e, `${v} × ${d} = ${ends} ends, and each ${sb ? "seam" : "edge"} has 2 of them.`, [[ends, `That counts the ends. Each ${sb ? "seam" : "edge"} has 2.`], [v + d, `Each of the ${v} has ${d}. That isn’t adding.`]])), w:[MM(`${E_} = ${v} × ${d} ÷ 2 = ${GR(e)}`, { gate:"e" })] });
    add("f", sb ? "Now the panels" : "Now the faces", "Put the numbers in.", { ask:askD(sb ? "How many panels are there?" : "How many faces are there?", numOpts(f, `${v} ${MINUS} ${e} + ${f} = 2.`, [[e - v, `${v} ${MINUS} ${e} + ${e - v} = 0. It has to make 2.`], [f - 1, `${v} ${MINUS} ${e} + ${f - 1} = 1. It has to make 2.`]])), w:[SENT(EUL), MM(sub3(v, e, null)), MM(`${F_} = ${GR(f)}`, { gate:"f", ans:true })] });
    add("see", sb ? "Here it is" : "Here is one", sb ? "You can see about half of it." : "Looked at through one of its faces.", { dur:sb ? 1200 : 3400, lin:sb ? undefined : .05, say:sb ? "12 black pentagons and 20 white hexagons: 32 panels, without counting one." : `${cap(an)} ${nm} has ${v} vertices, each of degree ${d}. ${cap(wN(f))} faces, with the one you look through.` });
    add("live", "Explore", "Choose a solid, and look through one of its faces.", liveD());
  }
  function stepsEx(add, q, R, set){
    const { v, e, f, t } = R, calc = `${v} ${MINUS} ${e} + ${f} = ${vs(t)}`, ok = !!R.yes, f2 = 2 - v + e;
    add("yes", "Could there be one?", "Test it before you draw anything.", { ask:askD(`${pl(v, "vertex", "vertices")}, ${pl(e, "edge")}, ${pl(f, "face")}. Is that possible?`, ok ? [["Yes, it makes 2", Yes(`${calc}. Here is one.`)], ["No, it doesn’t make 2", `Work it out: ${v} ${MINUS} ${e} + ${f}.`], ["No, there are too many edges", "Put the numbers in the formula first."]] : [["No, it doesn’t make 2", Yes(`${calc}. In one piece, with nothing crossing, it has to make 2.`)], ["Yes, it makes 2", `Work it out: ${v} ${MINUS} ${e} + ${f}.`], ["Yes, if you draw it carefully", "However you draw it, the total has to be 2."]]), w:[SENT(EUL), MM(calc, { gate:"yes", ans:ok })] });
    if(ok) add("see", "One that fits", "There are others.", { dur:1500, say:`${pl(v, "vertex", "vertices")}, ${pl(e, "edge")} and ${pl(f, "face")}, with the outside.` });
    else add("size", "How many should it have?", "Keep the vertices and the edges.", { ask:askD(`With ${pl(v, "vertex", "vertices")} and ${pl(e, "edge")}, how many faces would there have to be?`, numOpts(f2, `${v} ${MINUS} ${e} + ${f2} = 2.`, [[f, `${calc}.`], [f2 + (f2 > f ? 1 : -1), `${v} ${MINUS} ${e} + ${f2 + (f2 > f ? 1 : -1)} = ${vs(v - e + f2 + (f2 > f ? 1 : -1))}.`]])), w:[MM(`${F_} = ${GR(f2)}`, { gate:"size", ans:true })] });
    add("live", "Explore", "Choose a solid, and look through one of its faces.", liveD());
  }

  /* =====================================================================
     THE BOARD
     ===================================================================== */
  function sceneRaw(k){ if(!S.q || !S.R || !ST[k]) return []; const sp = [], K = S.q.kind; if(!G.card && (isS(k, "live") || ST[k].hands)){ scHand(sp, k, idAt(k)); return sp; } ({ un:scPos, one:scPos, tg:scPos, jn:scPos, hex:scPos, sub:scPos, fx:scPos, pipe:scPipe, pf:scPf, fc:scFc, fm:scFm, gr:scGr, td:scGr, tw:scTw, mf:scMf, num:scMf, sol:scSol, deg:scDeg, ex:scEx }[K])(sp, k); return sp; }
  const mix2 = (a, b, t) => mixC(a, b, clamp(t, 0, 1)), room3 = k => insetB(roomK(k), Math.min(G.u * 2.4, roomK(k).w * .09), G.u * 2.1), TOP = 1.6, OUTP = "#dbe4ee", paintF = i => PAINT[i % PAINT.length];
  /* ---------------- a network with straight edges: its crossings are marked ---------------- */
  /* o: x marks (0 to 1), num with numbers, hot colours the edges that cross, okc a colour for every edge, ec, vf, r */
  function drawX(sp, key, N, P, o){
    o = o || {}; const u = G.u, X = o.X || xL(N, P), hot = new Set(X.flatMap(z => [z[0], z[1]])), op = o.o == null ? 1 : o.o;
    netS(sp, key, N, P, { nm:o.nm || LETS, r:o.r, o:op, vf:o.vf, vc:o.vc, vo:o.vo, eo:o.eo, ec:i => o.ec && o.ec(i) || o.okc || (o.hot && hot.has(i) ? mix2(COL.line, COL.step, o.hot) : null), ew:o.ew });
    X.forEach((z, j) => { const f = seg((o.x || 0) * X.length, j, j + .8) * op; if(f <= .003) return; const fs = Math.max(10.5, u * .78), r = o.num ? fs * .8 : u * .42; sp.push({ t:"cir", k:key + "x" + j, x:z[2][0], y:z[2][1], r, c:o.num ? "#fff" : COL.step, fill:o.num ? COL.step : "#fff7ed", sw:o.num ? 1.6 : Math.max(2, u * .16), o:f, z:3 }); if(o.num) sp.push(txS(key + "y" + j, z[2][0], z[2][1] + fs * .35, String(j + 1), { fs, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:f })); });
  }
  /* where the dots are when step k is at rest, and on the way there */
  function restP(k){
    const q = S.q, id = idAt(k), R = S.R, L = !G.card && ST[k] && (ST[k].hands || id === "live") ? handP(id) : null; if(L) return L;
    if(q.kind === "tg") return id === "is" && !G.card ? tangleP() : q.P; if(q.kind === "hex") return atS(k, "way") ? HX.Q : HX.P; if(q.kind === "sub") return R.P; return atS(k, "way") ? q.S : q.P;
  }
  const tangleP = () => { const L = needLive().P.tan; return L && crossN(S.q.N, L) >= S.q.k ? L : S.q.T; };
  function posAt(k){ const b = restP(k); if(G.e >= 1 || k < 1) return b; const a = restP(k - 1), mv = b.map((p, v) => dist(p, a[v]) > .004 ? v : -1).filter(v => v >= 0); if(!mv.length) return b; const lin = ST[k].lin, t = lin ? seg(G.e, .08, .96) : seg(G.e, 0, .8), one = lin && mv.length < 5; return b.map((p, v) => { const j = mv.indexOf(v); return j < 0 ? p : lerp2(a[v], p, one ? ease(seg(t * mv.length, j, j + 1)) : ease(t)); }); }
  function scPos(sp, k){
    const q = S.q, R = S.R, K = q.kind, U = posAt(k), P = fitP(U, room3(k), TOP), N = R.N, X = xL(N, U).map(z => [z[0], z[1], segX(P[N.E[z[0]][0]], P[N.E[z[0]][1]], P[N.E[z[1]][0]], P[N.E[z[1]][1]])]).filter(z => z[2]), way = isS(k, "way") ? seg(G.e, .9, 1) : atS(k, "way") ? 1 : 0;
    if(K === "sub"){ const t = isS(k, "way") ? pg(k, "way", .15, .85) : atS(k, "way") ? 1 : 0, [a, b] = SUBS[0].from, E1 = N.E.filter(e => !e.includes(5)); if(t > .5) drawX(sp, "n", { n:5, E:[[a, b]].concat(E1) }, P.slice(0, 5), { ec:i => i === 0 ? COL.step : null }); else drawX(sp, "n", N, P, { vo:v => v === 5 ? 1 - seg(t, 0, .5) : 1, vf:v => v === 5 ? "#ffedd5" : null, vc:v => v === 5 ? COL.step : null, ec:i => N.E[i].includes(5) ? COL.step : null }); return; }
    if(K === "hex"){ const wh = isS(k, "which") ? rv(k, "which") : atS(k, "which") ? 1 : 0; drawX(sp, "n", N, P, { X, vf:v => wh > .02 ? mix2("#ffffff", v % 2 ? "#ede9fe" : "#ffedd5", wh) : null, vc:v => wh > .5 ? v % 2 ? COL.times : COL.step : null }); return; }
    const cr = isS(k, "cr") ? rv(k, "cr") : atS(k, "cr") && !atS(k, "way") ? 1 : 0, wh = K === "one" ? isS(k, "which") ? rv(k, "which") : atS(k, "which") ? 1 : 0 : 0, clean = !X.length && way > .5 && K !== "tg" || K === "tg" && isS(k, "way") && way > .5, f3 = K === "fx" ? isS(k, "cnt") ? rv(k, "cnt") : atS(k, "cnt") ? 1 : 0 : 0;
    if(f3 > .003) paintS(sp, "p", facesD(N.n, N.E, linesP(N, P), P), N, P, k, { t:f3, num:true });
    drawX(sp, "n", N, P, { X, x:K === "un" ? cr : K === "tg" && isS(k, "is") ? 1 : 0, num:K === "un", hot:K === "un" ? cr : K === "one" || K === "fx" || K === "jn" || K === "tg" && isS(k, "is") ? atS(k, "card") && !G.card || K === "fx" ? 1 : 0 : 0, okc:clean && !f3 ? COL.ans : null, vf:v => wh > .02 && v === q.v ? mix2("#ffffff", "#ffedd5", wh) : null, vc:v => wh > .5 && v === q.v ? COL.step : null });
  }
  /* ---------------- faces, painted. o: t how much, num numbers, only the ones that are on (a map of face to paint), col(i) ---------------- */
  function boxK(k){ const b = roomK(k), u = G.u; return insetB(b, u * .2, u * .2); }
  const SPOT = new Map(); function spotK(F, i, C, b){ const key = [i, F.f, Math.round(b.w), Math.round(b.h), C.map(c => Math.round(c[0][0]) + "," + Math.round(c[0][1]) + "," + Math.round(c[c.length - 1][0]) + "," + Math.round(c[c.length - 1][1])).join(";")].join("|"); if(!SPOT.has(key)){ if(SPOT.size > 400) SPOT.clear(); SPOT.set(key, spotF(F, i, C, b)); } return SPOT.get(key); }
  function numF(sp, key, p, h, i, o, r){ const fs = Math.max(8, Math.min(Math.max(11, G.u * .95), r ? r * 1.25 : 99)); sp.push(txS(key, p[0], p[1] + fs * .35, h, { fs, cls:"ui", c:i < 0 ? OUTI : INKF[i % INKF.length], fix:true, halo:false, own:true, z:2, o })); }
  function paintS(sp, key, F, N, P, k, o){
    const b = o.b || boxK(k), C0 = o.C || linesP(N, P), lone = N && P ? degN(N).map((d, v) => d ? null : [P[v], P[v]]).filter(Boolean) : [], C = lone.length ? C0.concat(lone) : C0, t = o.t == null ? 1 : o.t, col = o.col || (i => i === F.outer ? OUTP : paintF(i));
    F.L.forEach((f, i) => { const on = o.on ? o.on[i] != null : true; if(!on) return; const z = f.out ? 0 : 1, a = o.on ? 1 : seg(t * F.f, i * .8, i * .8 + 1.2); if(a <= .003) return; sp.push(rawS(key + "f" + i, `<path d="${facePath(F, i, b)}" fill="${o.on ? o.on[i] : col(i)}" fill-rule="evenodd"/>`, { z:0, o:a * (o.o == null ? 1 : o.o) })); void z; if(o.num){ const s = spotK(F, i, C, b); const tight = i !== F.outer && s.r < G.u * 1.5 ? s.r - G.u * .2 : 0; if(!tight || s.r > G.u * .55) numF(sp, key + "n" + i, s.p, String((o.no ? o.no[i] : i) + 1), i === F.outer ? -1 : i, a * (o.o == null ? 1 : o.o), tight); } });
  }

  /* ---------------- tab 2: pipes and roads ---------------- */
  const pipeR = F => Math.min(vR() * 1.12, F.w * .042 + 6), sheetK = k => sheetF(insetB(roomK(k), G.u * .5, G.u * .5));
  function scPipe(sp, k){
    const q = S.q, R = S.R, F = sheetK(k), r = pipeR(F), id = q.id, D = R.D, m = D.L.length, w = isS(k, "way") ? pg(k, "way", .05, .97) * m : isS(k, "near") ? pg(k, "near", .05, .97) * m : atS(k, "way") || atS(k, "near") ? m : 0;
    if(R.lastE && atS(k, "why")){ const Z = facesPl(id, D), t = isS(k, "why") ? rv(k, "why") : 1, C = D.L.map(x => curvy(x.pts, 2).map(p => toB(F, p))), FB = Object.assign({}, Z, { L:Z.L.map(f => Object.assign({}, f, { pts:f.pts.map(p => toB(F, p)), holes:f.holes.map(o => ({ pts:o.pts.map(p => toB(F, p)) })) })) }); FB.at = p => { const j = Z.at(toW(F, p)); return j; }; paintS(sp, "p", FB, R.N, null, k, { C, t:1, o:.9, b:boxK(k) }); if(t > .01){ const c = curvy(R.z.L[R.z.last]).map(p => toB(F, p)); sp.push(plS("last", partP(c, 0, t), COL.red, { sw:Math.max(2.8, G.u * .22), z:2, dash:"8 6", soft:true })); const X = hitL(c, R.lastE, C, D.L.map(x => R.z.E[x.e]), R.z.P.map(p => toB(F, p)), r * .9); if(t > .9) X.slice(0, 1).forEach(x => { const d = G.u * .55, c2 = x[1]; sp.push(lnS("lxa", [c2[0] - d, c2[1] - d], [c2[0] + d, c2[1] + d], COL.red, { sw:G.u * .28, z:4 }), lnS("lxb", [c2[0] - d, c2[1] + d], [c2[0] + d, c2[1] - d], COL.red, { sw:G.u * .28, z:4 })); }); } }
    pipesS(sp, "s", id, w > 0 ? D : { L:[] }, F, r, { n:w });
    if(R.lastE && atS(k, "near") && !G.card) R.lastE.forEach(v => { const p = toB(F, R.z.P[v]), t = isS(k, "near") ? pg(k, "near", .9, 1) : 1; sp.push({ t:"cir", k:"lr" + v, x:p[0], y:p[1], r:r * 1.42, c:COL.red, sw:G.u * .2, o:t, z:2 }); });
  }
  /* the proof: the graph, both sides of every edge, and the faces they would have to go round */
  const PFP = { u33:[[.06, .1], [.5, .1], [.94, .1], [.06, .84], [.5, .84], [.94, .84]], k5:ringP(5) };
  function halfK(k, t){ const b = roomK(k), wide = b.w > b.h * .95, u = G.u; if(wide){ const w = lerp(b.w, b.w * .46, t); return [{ x:b.x, y:b.y, w, h:b.h }, { x:b.x + b.w * .49, y:b.y + u * .4, w:b.w * .5, h:b.h - u * .8 }]; } const h = lerp(b.h, b.h * .5, t); return [{ x:b.x, y:b.y, w:b.w, h }, { x:b.x + u * .4, y:b.y + b.h * .53, w:b.w - u * .8, h:b.h * .46 }]; }
  function gonsAt(b, f, g){ const wide = b.w > b.h * 1.2; let best = null; for(let c = 1; c <= f; c++){ const r = Math.ceil(f / c), s = Math.min(b.w / c, b.h / r); if(!best || s > best.s) best = { c, r, s }; } void wide; const { c, r, s } = best; return [...Array(f).keys()].map(i => { const row = Math.floor(i / c), n = row === r - 1 ? f - c * (r - 1) : c, x = b.x + b.w / 2 + (i % c - (n - 1) / 2) * s, y = b.y + b.h / 2 + (row - (r - 1) / 2) * s, R_ = s * (g === 3 ? .4 : .42), oy = g === 3 ? s * .07 : 0; const V = [...Array(g).keys()].map(j => { const a = (g === 4 ? -135 : -90) * Math.PI / 180 + j * 2 * Math.PI / g; return [x + R_ * Math.cos(a), y + oy + R_ * Math.sin(a)]; }); return { x, y:y + oy, V }; }); }
  function scPf(sp, k){
    const q = S.q, R = S.R, u = G.u, z = R.z, h = q.id === "u33", half = G.card ? 0 : isS(k, "cmp") ? ease(seg(G.e, 0, .7)) : atS(k, "cmp") && !atS(k, "less") ? 1 : 0, [B1, B2] = halfK(k, half), less = isS(k, "less") ? rv(k, "less") : 0, r = Math.min(vR() * 1.1, B1.w * .055 + 4), P = fitP(PFP[q.id], insetB(B1, r * 1.5 + u * .4, r * 1.4 + u * .7), 1.7), sd = isS(k, "sd") ? rv(k, "sd") : atS(k, "sd") && !atS(k, "less") ? 1 : 0, lp = isS(k, "lp") ? rv(k, "lp") : 0, cy = h ? [0, 1, 4, 3] : [0, 1, 4];
    if(less > .003){ const F = sheetK(k), D = R.D, r2_ = pipeR(F); pipesS(sp, "s", q.id, D, F, r2_, { o:seg(less, .4, 1) }); }
    const op = 1 - seg(less, 0, .5); if(op <= .003) return;
    R.N.E.forEach((e, i) => { const hot = lp > .02 && cy.includes(i); sp.push(plS("e" + i, [P[e[0]], P[e[1]]], hot ? mix2(COL.line, COL.step, lp) : sd > .02 ? "#cbd5e1" : COL.line, { sw:Math.max(2.6, u * .19) * (hot ? 1 + lp : 1), z:1, o:op, soft:true })); });
    if(sd > .003){ const g = R.g, S_ = gonsAt(insetB(B2, u * .5, u * .8), R.f, g), t = isS(k, "cmp") ? rv(k, "cmp") : atS(k, "cmp") ? 1 : 0, dl = u * .34; let n = 0;
      if(half > .01) S_.forEach((s, j) => { sp.push(pgS("g" + j, s.V, { fill:"#f8fafc", c:"#cbd5e1", sw:2, o:half * op, z:0 })); });
      R.N.E.forEach((e, i) => { const a = P[e[0]], b = P[e[1]], d = unit2(a, b), nn = [-d[1], d[0]], c = r * 1.1; [1, -1].forEach((sg, w) => { const j = n++, f = seg(sd * R.sd, j * .9, j * .9 + 2), p = [a[0] + d[0] * c + nn[0] * dl * sg, a[1] + d[1] * c + nn[1] * dl * sg], s = [b[0] - d[0] * c + nn[0] * dl * sg, b[1] - d[1] * c + nn[1] * dl * sg], G_ = S_[Math.floor(j / g)], v0 = G_.V[j % g], v1 = G_.V[(j + 1) % g], m = ease(seg(t * 1.5, j / R.sd * .5, j / R.sd * .5 + 1)), A = lerp2(p, v0, m), Z = lerp2(s, v1, m); if(f > .003) sp.push(lnS("z" + j, A, Z, w ? COL.times : COL.step, { sw:Math.max(2.8, u * .24), z:2, o:f * op, soft:true })); }); });
      if(t > .85) for(let j = R.sd; j < R.need; j++){ const G_ = S_[Math.floor(j / g)]; sp.push(lnS("m" + j, G_.V[j % g], G_.V[(j + 1) % g], COL.red, { sw:Math.max(2.8, u * .24), dash:"6 5", z:2, o:seg(t, .85, 1) * op })); }
    }
    P.forEach((p, v) => placeS(sp, "s", q.id, v, p, r, { o:op }));
  }

  /* ---------------- tab 3 ---------------- */
  function scFc(sp, k){
    const q = S.q, R = S.R, P = fitP(R.P, room3(k), TOP), N = R.N, C = linesP(N, P);
    if(isS(k, "ball")){ const b = roomK(k), rad = Math.min(b.w, b.h) * .42, F = facesD(N.n, N.E, C, P), c0 = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], mid = [b.x + b.w / 2, b.y + b.h / 2], e = G.e, m = ease(seg(e, .04, .4)), tr = 180 * ease(seg(e, .5, .97)), sh = p => [p[0] + (mid[0] - c0[0]) * m, p[1] + (mid[1] - c0[1]) * m], C2 = C.map(l => l.map(sh)), F2 = facesD(N.n, N.E, C2, P.map(sh)), rim = F.L[F.outer].V || [], far = (rim.length ? rim : P.map((p, i) => i)).map(v => Math.hypot(P[v][0] - c0[0], P[v][1] - c0[1])).sort((x, y) => x - y), ext = far[far.length >> 1], col = i => i === F2.outer ? "#cbd5e1" : paintF(i); void F;
      if(m < .5){ const w = boxK(k); sp.push(rawS("pg", `<rect x="${f1(w.x)}" y="${f1(w.y)}" width="${f1(w.w)}" height="${f1(w.h)}" fill="${OUTP}"/>`, { z:0, o:1 - seg(m, .1, .5) })); } const on = ballS(sp, "b", C2, F2, { m, turn:tr, c:mid, R:rad, D:ext * .5, col });
      P.forEach((p, v) => { const z = on(sh(p)); if(z[2] > .02) sp.push({ t:"cir", k:"bv" + v, x:z[0], y:z[1], r:G.u * lerp(.92, .42, m), c:COL.tealD, fill:mix2("#ffffff", COL.tealD, seg(m, 0, .4)), sw:2, z:3, o:1 }); });
      const bx = boxK(k); F2.L.forEach((f, i) => { if(i === F2.outer){ const t = tr * Math.PI / 180, x = mid[0] - rad * Math.sin(t), z = -Math.cos(t); if(m > .95 && z > .1) numF(sp, "bn" + i, [x, mid[1]], String(i + 1), -1, seg(z, .1, .4)); } else { const s = spotK(F2, i, C2, bx).p, z = on(s); if(z[2] > .15) numF(sp, "bn" + i, z, String(i + 1), i, 1); } }); return; }
    const t = isS(k, "cnt") ? rv(k, "cnt") : atS(k, "cnt") ? 1 : 0, lo = isS(k, "same") ? 1 : 0, d = degN(N); if(t > .003) paintS(sp, "p", facesD(N.n, N.E, C, P), N, P, k, { t, num:true });
    drawX(sp, "n", N, P, { ec:i => lo && N.E[i].some(v => d[v] === 1) ? COL.step : null, ew:i => lo && N.E[i].some(v => d[v] === 1) ? 1.7 : 1 });
  }
  function scFm(sp, k){ const R = S.R, z = R.A, P = fitP(z.P, room3(k), TOP), no = R.T.no; if(G.card || !atS(k, "one") && !atS(k, "which")){ netS(sp, "n", { n:R.v, E:[] }, fitP(ringQ(R.v), room3(k), TOP), { nm:LETS }); return; } const t = no ? isS(k, "which") ? rv(k, "which") : 1 : isS(k, "one") ? seg(G.e, .2, 1) : 1; if(t > .003 && !(no && t < .01)) paintS(sp, "p", facesD(z.N.n, z.N.E, linesP(z.N, P), P), z.N, P, k, { t, num:true }); drawX(sp, "n", no && t < .01 ? { n:R.v, E:[] } : z.N, P, no ? { eo:() => t } : {}); }

  /* ---------------- tab 4: one edge at a time ---------------- */
  /* a face keeps its paint while the network grows: it goes by which of the last faces are in it */
  function keepC(F, Z){ const S_ = Z.spots; return F.L.map((f, i) => { if(i === F.outer) return -1; const L = S_.map((p, j) => j !== Z.F.outer && faceAt(F, p) === i ? j : -1).filter(j => j >= 0); return L.length ? Math.min(...L) : i; }); }
  function scGr(sp, k){
    const q = S.q, R = S.R, o = q.o, m = o.O.length, up = q.kind === "gr", P = fitP(R.P, room3(k), TOP), N = R.N, b = stageOf(k), a = k > 0 ? stageOf(k - 1) : b, id = idAt(k), lin = ST[k].lin, x = G.card ? (up ? 0 : 0) : G.e >= 1 || a === b ? b : lin ? lerp(a, b, seg(G.e, .05, .97)) : lerp(a, b, ease(seg(G.e, .25, .85))), t0 = Math.min(Math.floor(x + 1e-6), m), fr_ = x - t0;
    const setA = t => up ? o.O.slice(0, t) : N.E.map((e, i) => i).filter(i => !o.O.slice(0, t).includes(i)), vis = t => { const V = new Set(setA(t).flatMap(i => N.E[i])); if(up) V.add(o.s); else { const g = new Set(o.gone.slice(0, t).filter(v => v != null)); for(let v = 0; v < N.n; v++) if(!g.has(v)) V.add(v); } return V; };
    const Z = { F:R.F, spots:null }, bx = boxK(k), all = facesD(N.n, N.E, linesP(N, P), P); Z.F = all; Z.spots = all.L.map((f, i) => spotK(all, i, linesP(N, P), bx).p);
    const gate = { dot:"dot", cnt:"cnt" }[id], pt = gate ? rv(k, gate) : G.card ? 0 : 1, face = (t, op, key) => { const E = setA(t).map(i => N.E[i]), F = facesD(N.n, E, E.map(e => [P[e[0]], P[e[1]]]), P), c = keepC(F, Z); paintS(sp, key, F, null, P, k, { C:E.map(e => [P[e[0]], P[e[1]]]), col:i => i === F.outer ? OUTP : paintF(c[i]), o:op }); };
    if(pt > .003){ face(t0, pt, "p"); if(fr_ > .02 && o.K[t0] === "f") face(t0 + 1, seg(fr_, .7, 1), "q"); }
    const V = vis(t0), cur = t0 < m && fr_ > .001 ? o.O[t0] : null, on = new Set(setA(t0)), hot = (up ? { new:o.O[0], cls:o.O[o.c] } : { a:null })[id], asks = up && ["new", "cls"].includes(id);
    N.E.forEach((e, i) => { let pts = [P[e[0]], P[e[1]]], op = on.has(i) ? 1 : 0, c = COL.line, w = 1; if(up && i === cur){ const s = V.has(e[0]) ? 0 : 1, A = P[e[s]], B = P[e[1 - s]]; pts = [A, lerp2(A, B, fr_)]; op = 1; c = COL.step; w = 1.5; if(o.K[t0] === "v") sp.push({ t:"cir", k:"tip", x:pts[1][0], y:pts[1][1], r:vR() * .8, c:COL.step, fill:"#fff", sw:2.4, z:3, o:1 }); } if(!up && i === cur){ op = 1 - fr_; c = COL.red; w = 1.4; } if(asks && i === hot && on.has(i)){ c = COL.step; w = 1.5; } if(op > .003) sp.push(plS("e" + i, pts, c, { sw:w * Math.max(2.6, G.u * .19), z:1, o:op })); });
    if(!up && (id === "a" || id === "b") && S.votes[id] == null){ const e = N.E[o.O[id === "a" ? 0 : 1]]; sp.push(plS("gh", [P[e[0]], P[e[1]]], COL.red, { sw:Math.max(2, G.u * .15), dash:"6 6", z:1, o:.7 * (G.e >= 1 ? 1 : seg(G.e, .6, 1)), soft:true })); }
    P.forEach((p, v) => { let op = V.has(v) ? 1 : 0; if(!up && cur != null && o.gone[t0] === v) op = 1 - fr_; if(op <= .003) return; const nw = id === "new" && v !== o.s && V.has(v), st = id === "dot"; sp.push({ t:"cir", k:"v" + v, x:p[0], y:p[1], r:vR(), c:nw || st ? COL.step : COL.tealD, fill:"#fff", sw:Math.max(2, G.u * .15), o:op, z:3, keep:{ x0:p[0] - vR(), x1:p[0] + vR(), y0:p[1] - vR(), y1:p[1] + vR() } }, txS("n" + v, p[0], p[1] + vR() * .4, LETS[v], { fs:vR() * 1.16, cls:"ui", c:COL.ink, fix:true, halo:false, own:true, z:4, o:op })); });
  }
  function scTw(sp, k){
    const q = S.q, R = S.R, P = fitP(R.P, room3(k), 1.9), N = R.N, C = linesP(N, P), F = facesD(N.n, N.E, C, P), t = isS(k, "cnt") ? rv(k, "cnt") : atS(k, "cnt") ? 1 : 0, fx = isS(k, "fix") ? seg(G.e, .2, .9) : atS(k, "fix") ? 1 : 0, wh = isS(k, "why") ? rv(k, "why") : 0;
    if(t > .003) paintS(sp, "p", F, N, P, k, { t, num:true, col:i => i === F.outer ? mix2(OUTP, "#fdba74", wh * .55) : paintF(i) }); drawX(sp, "n", N, P, {}); if(fx > .003) sp.push(plS("j", [P[q.j[0]], lerp2(P[q.j[0]], P[q.j[1]], fx)], COL.step, { sw:Math.max(3.4, G.u * .28), z:1 }));
  }

  /* ---------------- tab 5 ---------------- */
  /* v − e + f = 2 across the board, with a number under each */
  function eqS(sp, k, v, e, f, o){
    const b = o.b || roomK(k), u = G.u, n = 4, w = Math.min(b.w / 5, u * 7.6), x0 = b.x + b.w / 2 - w * 1.95, y = b.y + b.h * (o.y || .5), fs = Math.min(w * .5, u * 3.1), T = [["v", v, "vertices", COL.tealD], ["e", e, "edges", COL.line], ["f", f, "faces", "#a16207"], ["", o.tot, "", COL.ans]]; void n;
    T.forEach(([l, h, nm, c], i) => { const x = x0 + i * w * 1.3, un = o.un === l && l; if(l){ sp.push(rawS("t" + i, `<rect x="${f1(x - w * .44)}" y="${f1(y - w * .5)}" width="${f1(w * .88)}" height="${f1(w)}" rx="${f1(w * .16)}" fill="${un ? "#fdf2f8" : "#fff"}" stroke="${un ? COL.unk : "#cbd5e1"}" stroke-width="${un ? 3 : 2}"/>`, { z:0 }), txS("l" + i, x, y + w * .5 + u * 1.15, nm, { fs:u * .86, cls:"ui", c, fix:true, own:true })); }
      sp.push(txS("h" + i, x, y + fs * .34, un && (o.t || 0) < .5 ? "?" : String(h), { fs, cls:"ui", c:un ? (o.t || 0) < .5 ? COL.unk : COL.ans : i === 3 ? o.bad ? COL.red : COL.ans : COL.ink, fix:true, own:true, halo:false })); if(i < 3) sp.push(txS("o" + i, x + w * .65, y + fs * .3, [MINUS, "+", "="][i], { fs:fs * .8, cls:"ui", c:COL.muted, fix:true, own:true, halo:false })); });
  }
  function scMf(sp, k){
    const q = S.q, R = S.R, un = R.ask || q.ask, t = isS(k, "ans") ? rv(k, "ans") : atS(k, "ans") ? 1 : 0; if(!atS(k, "see")){ eqS(sp, k, R.v, R.e, R.f, { un, t:G.card ? 0 : t, tot:2 }); return; }
    const z = R.A || { N:q.N, P:q.P }, P = fitP(z.P, room3(k), TOP), s = isS(k, "see") ? G.e : 1; paintS(sp, "p", facesD(z.N.n, z.N.E, linesP(z.N, P), P), z.N, P, k, { t:seg(s, .3, 1), num:true }); drawX(sp, "n", z.N, P, {});
  }
  function scEx(sp, k){ const R = S.R, t = isS(k, "yes") ? rv(k, "yes") : atS(k, "yes") ? 1 : 0; if(isS(k, "see")){ const z = R.A, P = fitP(z.P, room3(k), TOP); paintS(sp, "p", facesD(z.N.n, z.N.E, linesP(z.N, P), P), z.N, P, k, { t:seg(G.e, .3, 1), num:true }); drawX(sp, "n", z.N, P, {}); return; } const sz = isS(k, "size") ? rv(k, "size") : 0; eqS(sp, k, R.v, R.e, sz > .5 ? 2 - R.v + R.e : R.f, { tot:t > .5 ? sz > .5 ? 2 : R.t : "?", bad:!R.yes && t > .5 && sz < .5 }); }
  /* a solid: the face you look through is grey, and so is the outside once you are close */
  const solC = s => { let j = 0; const c = s.F.map((f, i) => i === s.front ? "#cbd5e1" : paintF(j++)); return i => c[i]; }, solBx = k => insetB(roomK(k), G.u * 2.2, G.u * 1.8);
  function solScene(sp, k, id, m, num){
    const s = SOL[id], bx = boxK(k), t = seg(m, .82, 1), P0 = solP(id, m, fitB(solBx(k), 1.25)); if(t > 0) sp.push(rawS("out", `<path d="M${f1(bx.x)} ${f1(bx.y)}h${f1(bx.w)}v${f1(bx.h)}h${f1(-bx.w)}Z ${dOf(s.F[s.front].map(v => P0[v]))}" fill="#cbd5e1" fill-rule="evenodd"/>`, { z:0, o:t * .85 }));
    solS(sp, "s", id, m, fitB(solBx(k), 1.25), { c:solC(s), v:s.V.length < 24 }); if(num > .003){ const C = linesP(s.N, P0), F = facesD(s.N.n, s.N.E, C, P0); let j = 0; const small = s.F.some((f, i) => i !== s.front && F.L.length === s.F.length && spotK(F, F.at(f.reduce((a, v) => [a[0] + P0[v][0] / f.length, a[1] + P0[v][1] / f.length], [0, 0])), C, bx).r < 6.5); if(!small) s.F.forEach((f, i) => { if(i === s.front) return; const c = f.reduce((a, v) => [a[0] + P0[v][0] / f.length, a[1] + P0[v][1] / f.length], [0, 0]), ii = j++; const w = F.L.length === s.F.length ? spotK(F, F.at(c), C, bx) : null; numF(sp, "w" + i, w && (f.length === 3 || w.r < G.u * 1.3) ? w.p : c, String(ii + 1), ii, num, w ? w.r - (s.V.length < 24 ? G.u * .2 : 0) : 0); }); const sp0 = spotK(F, F.outer, C, bx); if(!small) numF(sp, "wo", sp0.p, String(s.F.length), -1, num); }
  }
  function scSol(sp, k){ const id = S.q.id, m = G.card ? 0 : isS(k, "look") ? ease(seg(G.e, .06, .94)) : atS(k, "look") ? 1 : 0, n = isS(k, "cnt") ? rv(k, "cnt") : atS(k, "cnt") ? 1 : 0; solScene(sp, k, id, m, n); }
  function scDeg(sp, k){
    const q = S.q, R = S.R, d = DG[q.id].d, u = G.u; if(isS(k, "see")){ if(q.id === "soccer"){ const b = fitB(solBx(k), 1); solB(sp, "s", "soccer", b, { o:1 }); } else solScene(sp, k, q.id, ease(seg(G.e, .1, .94)), seg(G.e, .95, 1)); return; }
    const b = roomK(k), r = Math.min(b.h * .16, b.w * .12, u * 3), c = [b.x + b.w * .3, b.y + b.h * .5], fe = isS(k, "e") ? rv(k, "e") : atS(k, "e") ? 1 : 0; for(let j = 0; j < d; j++){ const a = -Math.PI / 2 + j * 2 * Math.PI / d, p = [c[0] + r * 2.5 * Math.cos(a), c[1] + r * 2.5 * Math.sin(a)]; sp.push(lnS("d" + j, c, p, COL.line, { sw:Math.max(3.4, u * .3), z:1 })); }
    sp.push({ t:"cir", k:"dc", x:c[0], y:c[1], r, c:COL.tealD, fill:"#fff", sw:3, z:2 }, txS("dt", c[0], c[1] + r * .4, String(d), { fs:r * 1.15, cls:"ui", c:COL.times, fix:true, halo:false, own:true, z:3 }), txS("dx", b.x + b.w * .74, b.y + b.h * .5 + r * .1, `× ${R.v}`, { fs:r * 1.5, cls:"ui", c:COL.ink, fix:true, own:true, halo:false }), txS("dy", b.x + b.w * .74, b.y + b.h * .5 + r * 1.15, q.id === "soccer" ? "corners like this" : "vertices like this", { fs:u * .95, cls:"ui", c:COL.muted, fix:true, own:true }));
    if(fe > .5) sp.push(txS("dz", b.x + b.w * .5, b.y + b.h - u * 1.1, `${R.v * d} ends, ${R.e} ${q.id === "soccer" ? "seams" : "edges"}`, { fs:u * 1.15, cls:"ui", c:COL.ans, fix:true, own:true, o:seg(fe, .5, 1) }));
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = { key:qKey, t:1, P:{}, H:{}, sel:null, pipe:{}, paint:{}, bd:{}, cl:null, msg:"" }; return S.live; }
  const endOn = () => liveOn(), nowId = () => curId();
  /* what the hands do on this step: move dots, draw pipes, paint faces, build a network, or look at a solid */
  function kindOf(id){ const K = S.q.kind; if(K === "pipe" || K === "pf") return "pipe"; if(K === "fc") return "paint"; if(K === "fm" || S.q.tab === 4) return "build"; if(S.q.tab === 5) return "solid"; return "drag"; }

  /* ---------------- moving dots ---------------- */
  function startP(id){ const q = S.q; if(id === "live") return q.kind === "hex" ? HX.Q : q.kind === "sub" ? S.R.P : q.kind === "tg" ? q.P : q.S; if(q.kind === "tg" && id === "try") return tangleP(); return q.kind === "hex" ? HX.P : q.kind === "sub" ? S.R.P : q.P; }
  function handP(id){ const L = needLive(); return L.P[id] || (L.P[id] = startP(id).map(p => p.slice())); }
  const netL = id => { const L = needLive(); return id === "live" && L.net ? L.net : S.R.N; }, solP2 = id => { const q = S.q, L = needLive(); return id === "live" && L.netS ? L.netS : q.kind === "tg" ? q.P : q.kind === "hex" || q.kind === "sub" ? null : q.kind === "jn" && !S.R.can ? null : q.S; };
  const snapP = id => { const L = needLive(), H = L.H[id] = L.H[id] || []; H.push(JSON.stringify(handP(id))); if(H.length > 60) H.shift(); };
  const stateP = id => { const N = netL(id), P = handP(id), c = crossN(N, P), o = c ? [] : onL(N, P, .035), t = c || o.length ? null : nearVV(N, P, .08); return { N, P, c, on:o[0], near:t, ok:!c && !o.length && !t }; };
  function moveL(id, to, dur){ const L = needLive(); if(!L.P[id]) handP(id); L.mv = { id, a:L.P[id].map(p => p.slice()), b:to.map(p => p.slice()) }; L.t = 0; goLive({ t:1 }, dur || 700, () => { L.mv = null; }); L.P[id] = to.map(p => p.slice()); }
  /* a move that is still going is finished first, and then the press counts */
  function settleL(){ const L = needLive(); if(S.go){ L.t = 1; if(L.eye) L.m = L.eye; S.go = null; } L.mv = null; }

  /* ---------------- building ---------------- */
  function bOf(id){ const L = needLive(); if(L.bd[id]) return L.bd[id]; const q = S.q, R = S.R, n = q.kind === "fm" ? R.v : 0, B = id === "make" ? mkB({ n, E:[] }, r2(ringQ(n)), LETS) : q.kind === "fm" ? mkB(cpN(R.A.N), R.A.P.map(p => p.slice()), LETS) : mkB(cpN(R.N), R.P.map(p => p.slice()), LETS); return L.bd[id] = B; }
  const NMAX = 9;
  function joinU(B, a, b){ B.sel = null; if(a === b) return; if(joined(B.N, a, b)){ B.say = `${LETS[a]} and ${LETS[b]} are joined already.`; return; } if(B.N.E.length >= EMAX){ B.say = "That is plenty of edges. Take some out first."; return; } snapB(B); B.N.E.push([Math.min(a, b), Math.max(a, b)]); }
  function tapVU(B, v){ if(B.sel == null){ B.sel = v; B.say = ""; } else if(B.sel === v) B.sel = null; else joinU(B, B.sel, v); }
  function addU(B, p){ if(B.N.n >= NMAX){ B.say = "Nine dots is plenty."; return; } if(B.P.some(q => dist(p, q) < .13)){ B.say = "That is too close to another dot."; return; } snapB(B); B.P.push(p); B.N.n++; if(B.sel != null){ B.N.E.push([B.sel, B.N.n - 1]); B.sel = null; } }
  function dropU(B, v){ if(B.N.n < 2) return; snapB(B); B.N = { n:B.N.n - 1, E:B.N.E.filter(e => e[0] !== v && e[1] !== v).map(e => e.map(x => x > v ? x - 1 : x)) }; B.P.splice(v, 1); B.sel = null; }
  const stateB = B => { const N = B.N, c = crossN(N, B.P), on = c ? null : onL(N, B.P, .03)[0], pc = piecesN(N).c, ok = !c && !on, F = ok ? facesD(N.n, N.E, linesP(N, B.P), B.P) : null, f = ok ? F.f : fOf(N.n, N.E.length, pc); return { v:N.n, e:N.E.length, f, c, on, pc, ok, F, tot:N.n - N.E.length + f }; };
  /* the paint stays where it was while the network changes under it */
  function liveCol(B, F, C, P, bx){ const L = needLive(), sig = JSON.stringify([B.N, B.P]); if(L.cl && L.cl.sig === sig && L.cl.w === bx.w) return L.cl.c; const old = L.cl ? L.cl.r : [], c = [], used = new Set(), sp = F.L.map((f, i) => i === F.outer ? null : spotK(F, i, C, bx).p); F.L.forEach((f, i) => { if(i === F.outer){ c[i] = -1; return; } const r = old.find(x => !used.has(x.c) && faceAt(F, [x.p[0] * bx.w + bx.x, x.p[1] * bx.h + bx.y]) === i); if(r){ c[i] = r.c; used.add(r.c); } }); F.L.forEach((f, i) => { if(c[i] == null){ let k = 0; while(used.has(k)) k++; c[i] = k; used.add(k); } }); L.cl = { sig, w:bx.w, c, r:sp.map((p, i) => p ? { p:[(p[0] - bx.x) / bx.w, (p[1] - bx.y) / bx.h], c:c[i] } : null).filter(Boolean) }; return c; }
  const FMT = () => { const T = S.R.T, B = bOf("make"), s = stateB(B); return { s, v:s.v === T.v, f:s.ok && s.f === T.f, one:s.pc === 1, all:s.ok && s.f === T.f && s.v === T.v && s.pc === 1 }; };
  const T4 = [() => ({ h:"Make 5 faces.", chk:s => s.ok && s.pc === 1 && s.f === 5 }), () => ({ h:"Make one with 6 vertices and only 1 face.", chk:s => s.ok && s.pc === 1 && s.v === 6 && s.f === 1 }), () => ({ h:"Make the total 3.", chk:s => s.ok && s.tot === 3 }), () => ({ h:"5 vertices, and as many edges as you can fit in: 9.", chk:s => s.ok && s.v === 5 && s.e === 9 }), () => ({ h:"Make as many faces as vertices, in one piece.", chk:s => s.ok && s.pc === 1 && s.f === s.v && s.v > 3 })];
  function newT(){ const L = needLive(), was = L.T ? L.T.h : "", s = stateB(bOf("live")); for(const f of shuffle(T4)){ const T = f(); if(T.h !== was && !T.chk(s)) return T; } return null; }

  /* ---------------- pictures ---------------- */
  function scHand(sp, k, id){
    const L = needLive(), W = kindOf(id), u = G.u, D = S.drag;
    if(W === "drag"){
      const N = netL(id), Un = L.mv && L.mv.id === id ? L.mv.b.map((p, v) => lerp2(L.mv.a[v], p, L.t == null ? 1 : L.t)) : handP(id), bx = fitB(room3(k), TOP), P = Un.map(p => [bx.x + p[0] * bx.w, bx.y + p[1] * bx.h]), X = xL(N, Un).map(z => [z[0], z[1], segX(P[N.E[z[0]][0]], P[N.E[z[0]][1]], P[N.E[z[1]][0]], P[N.E[z[1]][1]])]).filter(z => z[2]), s = stateP(id), bad = s.on || null; G.bd = { P, N, id, bx };
      const F3 = S.q.kind === "fx" && s.ok && !L.mv; if(F3 && id === "live") paintS(sp, "p", facesD(N.n, N.E, linesP(N, P), P), N, P, k, { num:true });
      drawX(sp, "n", N, P, { X, x:1, hot:1, okc:s.ok && !L.mv && !(F3 && id === "live") && id !== "tan" ? COL.ans : null, ec:i => bad && bad[1] === i ? COL.unk : null, vc:v => L.sel === v || D && D.v === v ? COL.times : bad && bad[0] === v || s.near && s.near.includes(v) ? COL.unk : null, vf:v => L.sel === v || D && D.v === v ? "#ede9fe" : null }); return;
    }
    if(W === "pipe"){
      const p = pzId(id), F = sheetK(k), r = pipeR(F), Q_ = plOf(id); G.bd = { F, r, P:PZ[p].P.map(x => toB(F, x)), id, pz:p };
      if(Q_.L.length && L.fc){ const Z = facesPl(p, Q_), C = Q_.L.map(x => curvy(x.pts, 2).map(y => toB(F, y))), FB = Object.assign({}, Z, { L:Z.L.map(f => Object.assign({}, f, { pts:f.pts.map(y => toB(F, y)), holes:f.holes.map(o => ({ pts:o.pts.map(y => toB(F, y)) })) })) }); FB.at = y => Z.at(toW(F, y)); paintS(sp, "p", FB, null, null, k, { C, o:.8 }); }
      pipesS(sp, "s", p, Q_, F, r, { hot:Q_.sel != null ? Q_.sel : D && D.pen ? D.a : null }); if(D && D.pen && D.pts.length > 1) sp.push(plS("pen", D.pts, D.hit ? COL.red : COL.times, { sw:Math.max(3, u * .26), z:2, soft:true })); return;
    }
    if(W === "paint"){ const z = pcOf(id), P = fitP(z.P, room3(k), TOP), C = linesP(z.N, P), F = facesD(z.N.n, z.N.E, C, P), t = ptOf(id), all = Object.keys(t.on).length === F.f; G.bd = { P, N:z.N, F, C, id, bx:boxK(k) }; paintS(sp, "p", F, z.N, P, k, { on:t.on, num:all, C }); drawX(sp, "n", z.N, P, {}); return; }
    if(W === "build"){
      const B = bOf(id), N = B.N, bx = fitB(room3(k), TOP), P = B.P.map(p => [bx.x + p[0] * bx.w, bx.y + p[1] * bx.h]), s = stateB(B), C = linesP(N, P); G.bd = { P, N, id, bx }; const mv = D && D.v != null && !D.move && D.moved ? D : null;
      if(s.ok && N.n){ const F = facesD(N.n, N.E, C, P), b = boxK(k), c = liveCol(B, F, C, P, b); paintS(sp, "p", F, N, P, k, { C, col:i => i === F.outer ? OUTP : paintF(c[i]), num:true, no:F.L.map((f, i) => i) }); }
      if(mv) sp.push(lnS("bl", P[mv.v], mv.p, COL.times, { sw:u * .22, z:1, dash:"7 6" })); if(L.ring && !S.drag) void 0;
      drawX(sp, "n", N, P, { x:1, hot:1, vc:v => B.sel === v || D && D.v === v ? COL.times : s.on && s.on[0] === v ? COL.unk : null, vf:v => B.sel === v ? "#ede9fe" : null }); if(B.sel != null && P[B.sel]) sp.push({ t:"cir", k:"br", x:P[B.sel][0], y:P[B.sel][1], r:vR() + u * .5, c:COL.times, sw:u * .2, o:1, z:2 }); return;
    }
    solScene(sp, k, sidOf(), L.m == null ? 0 : L.m, seg(L.m || 0, .96, 1)); G.bd = { solid:true };
  }
  const sidOf = () => { const L = needLive(); return L.sid || (L.sid = S.q.kind === "sol" ? S.q.id : S.q.kind === "deg" && S.q.id !== "soccer" ? S.q.id : "cube"); };
  const pzId = id => { const L = needLive(); return id === "live" && L.pz ? L.pz : S.q.id; }, plOf = id => { const L = needLive(), k = id + pzId(id); return L.pipe[k] || (L.pipe[k] = newPl()); };
  const pcOf = id => { const L = needLive(); return id === "live" && L.pc ? L.pc : { N:S.R.N, P:S.R.P }; }, ptOf = id => { const L = needLive(); return L.paint[id] || (L.paint[id] = { on:{}, msg:"" }); };

  /* ---------------- the cards ---------------- */
  const big = (n, w) => `<div class="bigN">${n}<small>${w}</small></div>`, vefB = s => `<table class="vef live"><tr><th>${V_}</th><th>${E_}</th><th>${F_}</th><th>${VEF}</th></tr><tr><td>${s.v}</td><td>${s.e}</td><td>${s.ok ? s.f : "?"}</td><td>${s.ok ? `<b>${s.tot}</b>` : "?"}</td></tr></table>`;
  const chalH = (T, ok) => T ? `<div class="chal${ok ? " done" : ""}">${ok ? "Done ✓" : T.h}</div>` : "", chalB = (T, ok) => chip("chal", 1, T ? ok ? "Another one" : "Skip this one" : "Give me a challenge", T && ok ? " go" : "") + (T ? chip("chal", 0, "Stop") : "");
  function dragCard(id){
    const L = needLive(), s = stateP(id), n = s.N.n, q = S.q, H = L.H[id] || [], tan = id === "tan", aim = tan && s.c >= q.k, sol = solP2(id), can = !!sol, sel = L.sel;
    const say = L.mv ? "" : tan ? aim ? vsay(`${s.c} crossings. Tangled enough! Keep going if you like.`, "good") : vsay(`Drag the dots until there are ${q.k} or more.`, "ask") : s.c ? vsay(can || q.kind !== "jn" && q.kind !== "hex" && q.kind !== "sub" ? "Drag a dot. Its edges come with it." : s.c === 1 ? "Only one left. Can you get rid of it?" : "Drag a dot. How few can you get?", "ask") : s.on ? vsay(`${LETS[s.on[0]]} is sitting on an edge. Give it some room.`, "bad") : s.near ? vsay(`${LETS[s.near[0]]} and ${LETS[s.near[1]]} are on top of each other. Move one.`, "bad") : vsay(id === "live" && q.kind === "fx" ? `Nothing crosses: ${facesD(s.N.n, s.N.E, linesP(s.N, s.P), s.P).f} faces.` : "Nothing crosses. It is planar!", "good");
    const arrows = sel == null ? "" : `<div class="goL arr"><small>${LETS[sel]}</small>${[["l", "←", "left"], ["r", "→", "right"], ["u", "↑", "up"], ["d", "↓", "down"]].map(([v, t, w]) => chip("nud", v, `<span aria-label="Move ${LETS[sel]} ${w}">${t}</span>`)).join("")}</div>`;
    return `${big(s.c, s.c === 1 ? "crossing" : "crossings")}${say}<div class="goL"><small>Dot</small>${[...Array(n).keys()].map(i => chip("dsel", i, LETS[i], i === sel ? " on" : "")).join("")}</div>${arrows}<div class="ovBtns">${chip("undoP", 1, "Undo", "", !H.length)}${chip("backP", 1, "Start again", "", !H.length)}${!tan && can ? chip("hintP", 1, "Move one for me", "", s.ok) : ""}</div>${id === "live" ? `<div class="ovBtns">${can ? chip("tangle", 1, "Tangle it") : ""}${q.kind === "jn" ? "" : chip("newN", 1, "Another graph")}</div>` : ""}`;
  }
  const PZN = { u33:"3 houses, 3 services", u32:"3 houses, 2 services", k5:"5 towns", k5e:"5 towns, one road missing" };
  function pipeCard(id){
    const p = pzId(id), z = PZ[p], D = plOf(id), L = needLive(), n = D.L.length, m = z.E.length, T = z.th, all = n === m, sel = D.sel, left = z.E.filter((e, i) => !hasPl(D, i));
    const say = D.msg ? vsay(D.msg, "bad") : all ? vsay(`All ${m}, and nothing crosses. It is planar!`, "good") : !n ? vsay(z.sv ? "Press on a house and drag to a service." : "Press on a town and drag to another.", "ask") : n === m - 1 && z.last != null ? vsay("Only one left. Can it get through?", "ask") : "";
    const nms = v => z.nm[v], pal = all ? "" : sel == null ? `<div class="goL"><small>From</small>${[...Array(z.sv || z.n).keys()].filter(v => left.some(e => e.includes(v))).map(v => chip("pf", v, nms(v))).join("")}</div>` : `<div class="goL"><small>${nms(sel)} to</small>${[...Array(z.n).keys()].filter(v => v !== sel && pzE(p, sel, v) >= 0 && !hasPl(D, pzE(p, sel, v))).map(v => chip("pt", v, nms(v))).join("")}${chip("pf", sel, "✕")}</div>`;
    return `${id === "live" ? `<div class="ovBtns pzs">${Object.keys(PZN).map(k => tog("pz", k === p, `<span>${PZN[k]}</span>`).replace(`data-act="pz"`, `data-act="pz" data-v="${k}"`)).join("")}</div>` : ""}${big(`${n} of ${m}`, T + "s")}${say}${pal}${D.best > n ? `<div class="tryL">Best so far: ${D.best}</div>` : ""}<div class="ovBtns">${chip("undoL", 1, "Undo", "", !D.hist.length)}${chip("clrL", 1, "Start again", "", !n)}${tog("paintL", !!L.fc, "Paint the regions")}</div>`;
  }
  function paintCard2(id){
    const t = ptOf(id), F = facesOf(id), n = Object.keys(t.on).length, all = n === F.f;
    return `${big(all ? F.f : n, all ? "faces" : "painted")}${all ? vsay(F.f === 1 ? "Only the outside. Nothing is closed off." : "Every face has its own paint, and that includes the outside.", "good") : t.msg ? vsay(t.msg, "bad") : vsay("Click a region to paint it.", "ask")}<div class="ovBtns">${chip("said", 1, "That’s all of them", "", all || !n)}${chip("pone", 1, "Paint one for me", "", all)}${chip("clrT", 1, "Start again", "", !n)}</div>${id === "live" ? `<div class="ovBtns">${chip("newF", 1, "Another one")}</div>` : ""}`;
  }
  const facesOf = id => { const z = pcOf(id); return facesD(z.N.n, z.N.E, linesP(z.N, z.P), z.P); };
  function buildCard(id){
    const B = bOf(id), s = stateB(B), L = needLive(), mk = id === "make", T = mk ? null : L.T, ok = !!T && T.chk(s), R = S.R, fm = mk ? FMT() : null;
    const warn = B.say ? vsay(B.say, "bad") : s.c ? vsay("Some edges cross, so the faces can’t be counted yet. Move a dot, or take an edge out.", "bad") : s.on ? vsay(`${LETS[s.on[0]]} is sitting on an edge. Move it.`, "bad") : "";
    const head = mk ? `<div class="taskL">${pl(R.v, "vertex", "vertices")} and ${pl(R.f, "face")}, in one piece. ${SIMP}</div><ul class="ck"><li class="${fm.one ? "y" : ""}">One piece</li><li class="${s.ok ? "y" : ""}">Nothing crosses</li><li class="${fm.f ? "y" : ""}">${s.ok ? `${pl(s.f, "face")} so far` : "The faces"}: ${R.f} wanted</li></ul>${fm.all ? vsay("That fits!", "good") : ""}${L.cant ? vsay(R.T.no ? "You’re right. Now, why not?" : "It can be done. Keep going.", R.T.no ? "good" : "bad") : ""}`
      : `${chalH(T, ok)}${vefB(s)}${s.ok && s.v ? s.pc === 1 ? "" : vsay(`${cap(wN(s.pc))} pieces, so it isn’t 2.`, "ask") : ""}`;
    const pal = B.mv ? vsay("Drag the dots to move them.", "ask") : `<div class="goL"><small>${B.sel == null ? "Join" : `${LETS[B.sel]} to`}</small>${[...Array(s.v).keys()].map(i => chip("vx", i, LETS[i], i === B.sel ? " on" : "")).join("")}</div>`;
    return `${head}${warn}${pal}<div class="ovBtns">${tog("mvB", B.mv, "Move dots")}${mk ? "" : chip("dotU", 1, B.sel == null ? "New dot" : `New dot from ${LETS[B.sel]}`, "", s.v >= NMAX) + (B.sel == null ? "" : chip("dropU", 1, `Rub ${LETS[B.sel]} out`, "", s.v < 2))}${chip("undoB", 1, "Undo", "", !B.hist.length)}${mk ? "" : chip("oneB", 1, "Start with one dot", "", s.v === 1)}</div><div class="ovBtns">${mk ? fm.all ? "" : chip("cant", 1, "It can’t be done") : chalB(T, ok)}</div>`;
  }
  const SOLL = ["cube", "tri", "sqp", "tetra", "pent", "octa", "hex", "dode"];
  function solidCard(){ const L = needLive(), id = sidOf(), s = SOL[id], v = s.V.length, e = s.N.E.length, f = s.F.length, m = L.m || 0; return `<div class="ovBtns pzs">${SOLL.map(k => tog("sid", k === id, `<span>${cap(SOL[k].nm)}</span>`).replace(`data-act="sid"`, `data-act="sid" data-v="${k}"`)).join("")}</div>${vefB({ v, e, f, ok:true, tot:v - e + f })}${vsay(m > .9 ? "Nothing crosses. The face you are looking through is the outside now." : crossN(s.N, solP(id, m, { x:0, y:0, w:300, h:240 })) ? "From here, some of the edges cross." : "From here nothing crosses, and the front face goes round all the others.", "ask")}<div class="ovBtns">${tog("eye", m < .1, "From the side").replace(`data-act="eye"`, `data-act="eye" data-v="0"`)}${tog("eye", m > .3 && m < .7, "Closer").replace(`data-act="eye"`, `data-act="eye" data-v="0.5"`)}${tog("eye", m > .9, "Look through").replace(`data-act="eye"`, `data-act="eye" data-v="1"`)}</div>`; }
  function cardFor(id){ return { drag:dragCard, pipe:pipeCard, paint:paintCard2, build:buildCard, solid:solidCard }[kindOf(id)](id); }

  /* ---------------- hands on the board ---------------- */
  const toUq = (p, b) => [r6(clamp((p[0] - b.x) / b.w, 0, 1)), r6(clamp((p[1] - b.y) / b.h, 0, 1))];
  function handDown(p){
    if(!endOn() || !G.bd) return false; const id = nowId(), W = kindOf(id), L = needLive(), moving = !!S.go; settleL(); if(moving){ draw(); if(W === "solid") return false; }
    if(W === "drag"){ const v = vHit(G.bd.P, p); if(v == null){ if(L.sel != null){ L.sel = null; draw(); } return false; } S.drag = { v, from:p, off:[G.bd.P[v][0] - p[0], G.bd.P[v][1] - p[1]], moved:false, was:JSON.stringify(handP(id)) }; return true; }
    if(W === "pipe"){ const D = plOf(id), v = nearV(G.bd.P, p, Math.max(G.bd.r * 1.5, 24)); D.bad = null; D.msg = ""; if(v != null){ S.drag = { pen:true, a:v, pts:[G.bd.P[v].slice(), p], from:p, moved:false, hit:false }; return true; }
      let best = null; D.L.forEach((x, i) => { const c = curvy(x.pts).map(q => toB(G.bd.F, q)), d = Math.min(...c.slice(1).map((q, j) => dSeg(p, c[j], q))); if(d < 13 && (!best || d < best[1])) best = [i, d]; }); if(best) cutPl(D, best[0]); else D.sel = null; draw(); return false; }
    if(W === "paint"){ const t = ptOf(id), F = G.bd.F, i = faceAt(F, p); if(vHit(G.bd.P, p) != null && !(G.bd.P.length < 2)){ const v = vHit(G.bd.P, p); if(dist(G.bd.P[v], p) < vR()) return false; } t.msg = ""; if(t.on[i] != null){ if(Object.keys(t.on).length < F.f) delete t.on[i]; } else pourF(t, F, i); draw(); return false; }
    if(W === "build"){ const B = bOf(id), v = vHit(G.bd.P, p); L.cant = false; if(v != null){ S.drag = { v, p, from:p, moved:false, move:B.mv, off:[G.bd.P[v][0] - p[0], G.bd.P[v][1] - p[1]] }; if(B.mv) snapB(B); return true; } if(B.mv) return false; const e = nearE(B.N, G.bd.P, p, 14); if(e != null){ snapB(B); B.N.E.splice(e, 1); B.sel = null; draw(); return false; } if(id === "make"){ if(B.sel != null){ B.sel = null; draw(); } return false; } const b = G.bd.bx, o = G.u * 1.2; if(p[0] < b.x - o || p[0] > b.x + b.w + o || p[1] < b.y - o || p[1] > b.y + b.h + o) return false; addU(B, toUq(p, b)); draw(); return false; }
    return false;
  }
  const pourF = (t, F, i) => { const used = Object.values(t.on); t.on[i] = i === F.outer ? "#cbd5e1" : PAINT.find(c => !used.includes(c)) || PAINT[i % PAINT.length]; };
  function handMove(p){
    const D = S.drag, id = nowId(); if(!D) return; if(dist(p, D.from) > (D.pen ? 8 : 5)) D.moved = true;
    if(D.pen){ const l = D.pts[D.pts.length - 1]; if(dist(l, p) > 3){ D.pts.push(p); D.hit = false; const A = G.bd.P[D.a], c = plOf(id).L; D.hit = c.some(x => { const q = curvy(x.pts, 2).map(y => toB(G.bd.F, y)); for(let i = 1; i < D.pts.length; i++) for(let j = 1; j < q.length; j++){ const h = segX(D.pts[i - 1], D.pts[i], q[j - 1], q[j]); if(h && dist(h, A) > G.bd.r && !G.bd.P.some(v => dist(v, h) < G.bd.r)) return true; } return false; }); } return; }
    if(D.move === false){ D.p = p; return; } if(!D.moved) return; const u = toUq([p[0] + D.off[0], p[1] + D.off[1]], G.bd.bx); if(kindOf(id) === "build") bOf(id).P[D.v] = u; else handP(id)[D.v] = u;
  }
  function handUp(){
    const D = S.drag, id = nowId(), L = needLive(); if(!D) return;
    if(D.pen){ const Q_ = plOf(id), p = D.pts[D.pts.length - 1], b = nearV(G.bd.P, p, Math.max(G.bd.r * 1.7, 30)); if(!D.moved){ if(Q_.sel == null || Q_.sel === D.a) Q_.sel = Q_.sel === D.a ? null : D.a; else autoPl(G.bd.pz, Q_, Q_.sel, D.a); return; } Q_.sel = null; if(b == null || b === D.a){ if(lenL(D.pts) > G.bd.r * 3) Q_.msg = PZ[G.bd.pz].sv ? "Finish on a house or a service." : "Finish on a town."; return; } addPl(G.bd.pz, Q_, D.a, b, D.pts, G.bd.F, G.bd.r); return; }
    if(kindOf(id) === "build"){ const B = bOf(id); if(D.move){ if(!D.moved) B.hist.pop(); return; } if(!D.moved){ tapVU(B, D.v); return; } const v = vHit(G.bd.P, D.p); if(v != null && v !== D.v) joinU(B, D.v, v); B.sel = null; return; }
    if(!D.moved){ L.sel = L.sel === D.v ? null : D.v; return; } const H = L.H[id] = L.H[id] || []; H.push(D.was); if(H.length > 60) H.shift(); L.sel = null;
  }
  function handOver(p){ if(!endOn() || !G.bd) return ""; const id = nowId(), W = kindOf(id); if(W === "solid") return ""; if(W === "paint") return "pointer"; const v = vHit(G.bd.P, p); if(W === "pipe") return v != null ? "pointer" : plOf(id).L.some(x => { const c = curvy(x.pts, 2).map(q => toB(G.bd.F, q)); return c.slice(1).some((q, j) => dSeg(p, c[j], q) < 13); }) ? "pointer" : ""; if(v != null) return W === "drag" || bOf(id).mv ? "grab" : "pointer"; return W === "build" && !bOf(id).mv && nearE(G.bd.N, G.bd.P, p, 14) != null ? "pointer" : ""; }
  function onAct(act, v){
    if(!endOn()) return; const L = needLive(), id = nowId(), W = kindOf(id); settleL();
    if(W === "drag"){
      if(act === "dsel") L.sel = L.sel === +v ? null : +v; else if(act === "nud"){ if(L.sel != null){ snapP(id); const P = handP(id), d = { l:[-.07, 0], r:[.07, 0], u:[0, -.09], d:[0, .09] }[v]; P[L.sel] = [r6(clamp(P[L.sel][0] + d[0], 0, 1)), r6(clamp(P[L.sel][1] + d[1], 0, 1))]; } }
      else if(act === "undoP"){ const H = L.H[id] || [], h = H.pop(); if(h) L.P[id] = JSON.parse(h); } else if(act === "backP"){ snapP(id); const H = L.H[id]; moveL(id, id === "live" && L.net ? L.net0 : startP(id), 500); L.H[id] = []; void H; }
      else if(act === "hintP"){ const S_ = solP2(id), P = handP(id), c0 = crossN(netL(id), P); let best = null; P.forEach((p, i) => { const d = dist(p, S_[i]); if(d < .02) return; const Q_ = P.map(x => x.slice()), free = q => P.every((x, j) => j === i || dist(x, q) > .13); let to = S_[i], off = 0;
          if(!free(to)){ to = null; off = 4; for(let rr = .15; rr < .5 && !to; rr += .05) for(let a = 0; a < 16 && !to; a++){ const q = [S_[i][0] + rr * Math.cos(a * Math.PI / 8), S_[i][1] + rr * Math.sin(a * Math.PI / 8)]; if(q.every(x => x >= 0 && x <= 1) && free(q)) to = q; } if(!to || dist(to, p) < .02) return; }
          Q_[i] = to.map(r6); const s = crossN(netL(id), Q_) * 10 - d + off * 10; if(!best || s < best[0]) best = [s, Q_]; }); void c0; if(best){ snapP(id); moveL(id, best[1], 700); draw(); return; } }
      else if(act === "tangle"){ snapP(id); const N = netL(id), S_ = solP2(id); let T = tangP(N, S_, N.n, 3, 12) || tangP(N, S_, 2, 1, 12); if(!T){ let b = null; for(let i = 0; i < 300; i++){ const P = shuffle(ringQ(N.n)), c = crossN(N, P); if(!b || c > b[0]) b = [c, P]; } T = { P:b[1] }; } L.sel = null; moveL(id, T.P, 800); draw(); return; }
      else if(act === "newN"){ let z = null; for(let i = 0; i < 60 && !z; i++) z = genPl(rnd(5, 7), rnd(7, 8)); if(z){ L.net = z.N; L.netS = z.P; const T = tangP(z.N, z.P, 3, 2, 6) || tangP(z.N, z.P, 1, 1, 9) || { P:z.P }; L.P.live = T.P.map(p => p.slice()); L.net0 = T.P; L.H.live = []; L.sel = null; } }
    } else if(W === "pipe"){
      const D = plOf(id), p = pzId(id); if(act === "pz"){ L.pz = v; } else if(act === "pf"){ D.sel = D.sel === +v ? null : +v; D.msg = ""; D.bad = null; } else if(act === "pt"){ if(D.sel != null) autoPl(p, D, D.sel, +v); } else if(act === "undoL") undoPl(D); else if(act === "clrL"){ snapPl(D); D.L = []; D.msg = ""; D.bad = null; D.sel = null; } else if(act === "paintL") L.fc = !L.fc;
    } else if(W === "paint"){
      const t = ptOf(id), F = facesOf(id), n = Object.keys(t.on).length; if(act === "clrT"){ t.on = {}; t.msg = ""; } else if(act === "pone"){ const i = [...Array(F.f).keys()].find(j => t.on[j] == null); if(i != null) pourF(t, F, i); t.msg = ""; } else if(act === "said") t.msg = n === F.f - 1 && t.on[F.outer] == null ? "One face is still white. Look outside the lines." : "Some of it is still white."; else if(act === "newF"){ const q = mkFc(pick(["sweet", "mild"])); L.pc = { N:q.N, P:q.P }; L.paint.live = { on:{}, msg:"" }; }
    } else if(W === "build"){
      const B = bOf(id); L.cant = false; if(act === "vx") tapVU(B, +v); else if(act === "mvB"){ B.mv = !B.mv; B.sel = null; } else if(act === "undoB") undoB(B); else if(act === "oneB"){ snapB(B); B.N = { n:1, E:[] }; B.P = [[.5, .5]]; B.sel = null; } else if(act === "dropU"){ if(B.sel != null) dropU(B, B.sel); } else if(act === "cant") L.cant = true; else if(act === "chal") L.T = +v ? newT() : null;
      else if(act === "dotU"){ let b = null; const fr = B.sel; for(let i = 0; i <= 14; i++) for(let j = 0; j <= 14; j++){ const p = [i / 14, j / 14], M = { n:B.N.n + 1, E:B.N.E.concat(fr == null ? [] : [[fr, B.N.n]]) }, P = B.P.concat([p]); if(crossN(M, P) > crossN(B.N, B.P)) continue; const r = Math.min(...B.P.map(q => dist(p, q)), ...B.N.E.map(e => dSegU(p, B.P[e[0]], B.P[e[1]]) * 1.6), fr == null ? 1 : 1, ...(fr == null ? [] : B.P.map((q, w) => w === fr ? 1 : dSegU(q, p, B.P[fr]) * 1.6))) - (fr == null ? 0 : dist(p, B.P[fr]) * .2); if(!b || r > b[0]) b = [r, p]; } if(b) addU(B, b[1]); }
    } else { if(act === "sid"){ L.sid = v; if(L.m == null) L.m = 0; } else if(act === "eye"){ if(L.m == null) L.m = 0; L.eye = +v; goLive({ m:+v }, 900 + 900 * Math.abs(L.m - v), () => { L.eye = null; }); draw(); return; } }
    draw();
  }
  function dynText(){ return null; }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), task = h => `<div class="taskL">${h}</div>`, vv = (v, e, f) => `${pl(v, "vertex", "vertices")} · ${pl(e, "edge")} · ${pl(f, "face")}`;
    if(K === "un") return { t:"Untangle it", s:"The same joins, another drawing", slot:"", fig:fig(430, 240, 13), note:"Could you move the dots so that nothing crosses?" };
    if(K === "one") return { t:"One move", s:"Say which before you try", slot:"", fig:fig(430, 240, 13), note:"You may move only one dot. Which one would untangle it?" };
    if(K === "tg") return { t:"Tangle it", s:"Then swap with a partner", slot:"", fig:fig(430, 240, 13), note:`Drag the dots to make at least ${q.k} crossings. Is it still the same graph?` };
    if(K === "jn") return { t:"Your own graph", s:"Planar, or not?", slot:"", fig:fig(430, 240, 13), note:"Can it be drawn with nothing crossing?" };
    if(K === "pipe") return R.z.sv ? { t:R.z.n === 6 ? "The three houses" : "Three houses, two services", s:"A made-up street", slot:"", fig:fig(430, 268, 12), note:`Every house needs ${listAnd(R.z.nm.slice(3).map(x => x.toLowerCase()))}. No pipe may cross another one.` } : { t:"The five towns", s:"Five made-up towns", slot:"", fig:fig(430, 268, 12), note:R.z.miss ? `Every town needs a road to every other town, except from ${LETS[R.z.miss[0]]} to ${LETS[R.z.miss[1]]}. No roads may cross, and there are no bridges.` : "Every town needs a road to every other town. No roads may cross, and there are no bridges." };
    if(K === "pf") return { t:q.id === "u33" ? "The three houses, settled" : "The five towns, settled", s:"Best after the tab What stays the same?", slot:"", fig:fig(430, 262, 12), note:"Nobody has ever done it. Prove that nobody ever will." };
    if(K === "hex") return { t:"Is this one planar?", s:"A hexagon and its long diagonals", slot:"", fig:fig(430, 250, 13), note:"Can it be drawn with nothing crossing?" };
    if(K === "sub") return { t:"One more town", s:"The five towns, with a stop on the way", slot:"", fig:fig(430, 260, 13), note:"There is a new town, F, on the road from A to B. Does it help?" };
    if(K === "fc") return { t:"Count the faces", s:"Paint them", slot:"", fig:fig(430, 240, 13), note:"How many regions does it cut the page into?" };
    if(K === "fx") return { t:"Count the faces", s:"But look at the crossings", slot:"", fig:fig(430, 240, 13), note:"How many faces does this graph have?" };
    if(K === "fm") return { t:"Make one", s:"Is there one?", slot:task(`${pl(R.v, "vertex", "vertices")} and ${pl(R.f, "face")}`), note:`In one piece, with nothing crossing. ${SIMP}` };
    if(K === "gr") return { t:"What stays the same?", s:"One edge at a time", slot:"", fig:cardGr(), note:"Build a graph up from one dot. Count the vertices, the edges and the faces as you go." };
    if(K === "td") return { t:"Take it apart", s:"One edge at a time", slot:"", fig:fig(430, 240, 13), note:"Take it apart until there is only one dot left. What stays the same?" };
    if(K === "tw") return { t:"Two pieces", s:"Does it still work?", slot:"", fig:fig(450, 230, 13), note:"Count the vertices, the edges and the faces. What do you get?" };
    if(K === "mf" || K === "num"){ const k = R.ask || q.ask, w = { v:() => `${pl(R.e, "edge")} and ${pl(R.f, "face")}`, e:() => `${pl(R.v, "vertex", "vertices")} and ${pl(R.f, "face")}`, f:() => `${pl(R.v, "vertex", "vertices")} and ${pl(R.e, "edge")}` }[k](); return { t:"Find the missing number", s:"A planar graph in one piece", slot:task(cap(w)), note:`How many ${WD_[k][0]} does it have?${k === "f" ? " Count the outside." : " The outside is one of the faces."}` }; }
    if(K === "sol") return { t:cap(R.s.nm), s:"A solid as a graph", slot:"", fig:fig(430, 240, 13), note:"Its corners are vertices. Can its edges be drawn with nothing crossing?" };
    if(K === "deg") return q.id === "soccer" ? { t:"The soccer ball", s:"The kind with black and white panels", slot:task("60 corners, and 3 seams meet at every one"), note:"How many panels does it have? You don’t need to count them." } : { t:"Only the degrees", s:"A planar graph in one piece", slot:task(`${cap(pl(R.v, "vertex", "vertices"))}, and every degree is ${DG[q.id].d}`), note:"How many faces does it have? Count the outside." };
    return { t:"Could there be one?", s:"A planar graph in one piece", slot:task(vv(R.v, R.e, R.f)), note:"The outside is one of the faces. Test it before you draw anything." };
  }
  function cardGr(){ const q = S.q, sv = q.o; void sv; return `<svg class="qFig sc" viewBox="0 0 430 90" role="img" aria-label="One dot, then a dot with one edge, then a triangle">${[[70, 0], [190, 1], [320, 3]].map(([x, n]) => n === 0 ? `<circle cx="${x}" cy="45" r="8" fill="${COL.tealD}"/>` : n === 1 ? `<path d="M${x - 26} 45h52" stroke="${COL.line}" stroke-width="4"/><circle cx="${x - 26}" cy="45" r="8" fill="${COL.tealD}"/><circle cx="${x + 26}" cy="45" r="8" fill="${COL.tealD}"/>` : `<path d="M${x} 16l32 56h-64z" fill="#fde68a" stroke="${COL.line}" stroke-width="4"/><circle cx="${x}" cy="16" r="8" fill="${COL.tealD}"/><circle cx="${x + 32}" cy="72" r="8" fill="${COL.tealD}"/><circle cx="${x - 32}" cy="72" r="8" fill="${COL.tealD}"/>`).join("")}<path d="M108 45h30M240 45h26" stroke="${COL.soft}" stroke-width="3" stroke-linecap="round"/><path d="M132 39l7 6-7 6M260 39l7 6-7 6" fill="none" stroke="${COL.soft}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DG(){ return DG; },
      get DL(){ return DL; },
      get EMAX(){ return EMAX; },
      get EQ(){ return EQ; },
      get EUL(){ return EUL; },
      get EX(){ return EX; },
      get E_(){ return E_; },
      get FACE(){ return FACE; },
      get FIXP(){ return FIXP; },
      get FM(){ return FM; },
      get FMT(){ return FMT; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRN(){ return FRN; },
      get F_(){ return F_; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HEXP(){ return HEXP; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HX(){ return HX; },
      get IDX(){ return IDX; },
      get INKF(){ return INKF; },
      get L5(){ return L5; },
      get LASTR(){ return LASTR; },
      get LET(){ return LET; },
      get LET2(){ return LET2; },
      get LETS(){ return LETS; },
      get LEVS(){ return LEVS; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MM(){ return MM; },
      get NB(){ return NB; },
      get NMAX(){ return NMAX; },
      get NONP(){ return NONP; },
      get NSEG(){ return NSEG; },
      get NT(){ return NT; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OUTC(){ return OUTC; },
      get OUTI(){ return OUTI; },
      get OUTP(){ return OUTP; },
      get OVS(){ return OVS; },
      get PAINT(){ return PAINT; },
      get PFP(){ return PFP; },
      get PLAN(){ return PLAN; },
      get PLM(){ return PLM; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PZ(){ return PZ; },
      get PZN(){ return PZN; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get ROWP(){ return ROWP; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIMP(){ return SIMP; },
      get SOL(){ return SOL; },
      get SOLL(){ return SOLL; },
      get SOLS(){ return SOLS; },
      get SPOT(){ return SPOT; },
      get SPOTS(){ return SPOTS; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STORE(){ return STORE; },
      get SUBS(){ return SUBS; },
      get SVC(){ return SVC; },
      get T4(){ return T4; },
      get TABL(){ return TABL; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TOP(){ return TOP; },
      get TW(){ return TW; },
      get VEF(){ return VEF; },
      get VF(){ return VF; },
      get VIEW(){ return VIEW; },
      get V_(){ return V_; },
      get W1(){ return W1; },
      get WD_(){ return WD_; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get addPl(){ return addPl; },
      get addU(){ return addU; },
      get alongP(){ return alongP; },
      get apart(){ return apart; },
      get areaS(){ return areaS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askPl(){ return askPl; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get autoPl(){ return autoPl; },
      get bOf(){ return bOf; },
      get ballS(){ return ballS; },
      get bestN(){ return bestN; },
      get big(){ return big; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxK(){ return boxK; },
      get boxOf(){ return boxOf; },
      get buildCard(){ return buildCard; },
      get buildSteps(){ return buildSteps; },
      get cBez(){ return cBez; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardFor(){ return cardFor; },
      get cardGr(){ return cardGr; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chalH(){ return chalH; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cleanP(){ return cleanP; },
      get cmpT(){ return cmpT; },
      get cntAsk(){ return cntAsk; },
      get coreL(){ return coreL; },
      get cpN(){ return cpN; },
      get crossN(){ return crossN; },
      get crossU(){ return crossU; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get curvy(){ return curvy; },
      get cutPl(){ return cutPl; },
      get dOf(){ return dOf; },
      get dSeg(){ return dSeg; },
      get dSegU(){ return dSegU; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get degN(){ return degN; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotB(){ return dotB; },
      get dotS(){ return dotS; },
      get dragCard(){ return dragCard; },
      get draw(){ return draw; },
      get drawX(){ return drawX; },
      get dropE(){ return dropE; },
      get dropN(){ return dropN; },
      get dropU(){ return dropU; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get easeP(){ return easeP; },
      get edgeP(){ return edgeP; },
      get endOn(){ return endOn; },
      get endS(){ return endS; },
      get endsAt(){ return endsAt; },
      get eqP(){ return eqP; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get esc2(){ return esc2; },
      get evenL(){ return evenL; },
      get exact(){ return exact; },
      get eyeZ(){ return eyeZ; },
      get f1(){ return f1; },
      get fOf(){ return fOf; },
      get faceAt(){ return faceAt; },
      get facePath(){ return facePath; },
      get facesD(){ return facesD; },
      get facesOf(){ return facesOf; },
      get facesPl(){ return facesPl; },
      get fewP(){ return fewP; },
      get fitB(){ return fitB; },
      get fitP(){ return fitP; },
      get flatP(){ return flatP; },
      get flip(){ return flip; },
      get frN(){ return frN; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get genPl(){ return genPl; },
      get gonsAt(){ return gonsAt; },
      get grows(){ return grows; },
      get halfK(){ return halfK; },
      get handD(){ return handD; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handP(){ return handP; },
      get handUp(){ return handUp; },
      get hasPl(){ return hasPl; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitL(){ return hitL; },
      get idAt(){ return idAt; },
      get inPoly(){ return inPoly; },
      get inc(){ return inc; },
      get inp(){ return inp; },
      get insetB(){ return insetB; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isPlanar(){ return isPlanar; },
      get isS(){ return isS; },
      get joinB(){ return joinB; },
      get joinU(){ return joinU; },
      get joined(){ return joined; },
      get joinsH(){ return joinsH; },
      get keepC(){ return keepC; },
      get kindOf(){ return kindOf; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layN(){ return layN; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lenL(){ return lenL; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lets(){ return lets; },
      get linS(){ return linS; },
      get linesP(){ return linesP; },
      get listAnd(){ return listAnd; },
      get liveCol(){ return liveCol; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get ltr(){ return ltr; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get matN(){ return matN; },
      get mayPl(){ return mayPl; },
      get met(){ return met; },
      get midP(){ return midP; },
      get miniN(){ return miniN; },
      get mix2(){ return mix2; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkB(){ return mkB; },
      get mkFc(){ return mkFc; },
      get mkFx(){ return mkFx; },
      get mkGr(){ return mkGr; },
      get mkMf(){ return mkMf; },
      get mkOne(){ return mkOne; },
      get mkTd(){ return mkTd; },
      get mkTg(){ return mkTg; },
      get mkTw(){ return mkTw; },
      get mkUn(){ return mkUn; },
      get money(){ return money; },
      get moveL(){ return moveL; },
      get nearE(){ return nearE; },
      get nearL(){ return nearL; },
      get nearV(){ return nearV; },
      get nearVV(){ return nearVV; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get netAdd(){ return netAdd; },
      get netL(){ return netL; },
      get netS(){ return netS; },
      get newPl(){ return newPl; },
      get newT(){ return newT; },
      get nmB(){ return nmB; },
      get nmP(){ return nmP; },
      get noLoops(){ return noLoops; },
      get nowId(){ return nowId; },
      get numF(){ return numF; },
      get numOpts(){ return numOpts; },
      get numV(){ return numV; },
      get oddN(){ return oddN; },
      get okD(){ return okD; },
      get okLay(){ return okLay; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onL(){ return onL; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneP(){ return oneP; },
      get oneText(){ return oneText; },
      get optsN(){ return optsN; },
      get ordB(){ return ordB; },
      get ordT(){ return ordT; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get paintCard2(){ return paintCard2; },
      get paintF(){ return paintF; },
      get paintS(){ return paintS; },
      get partP(){ return partP; },
      get pcOf(){ return pcOf; },
      get permN(){ return permN; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get piecesN(){ return piecesN; },
      get pipeC(){ return pipeC; },
      get pipeCard(){ return pipeCard; },
      get pipeR(){ return pipeR; },
      get pipesS(){ return pipesS; },
      get pl(){ return pl; },
      get plOf(){ return plOf; },
      get plS(){ return plS; },
      get placeS(){ return placeS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plusE(){ return plusE; },
      get posAt(){ return posAt; },
      get pourF(){ return pourF; },
      get ptOf(){ return ptOf; },
      get putPl(){ return putPl; },
      get pzE(){ return pzE; },
      get pzId(){ return pzId; },
      get qBez(){ return qBez; },
      get qSig(){ return qSig; },
      get r2(){ return r2; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readD(){ return readD; },
      get readJ(){ return readJ; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get restP(){ return restP; },
      get rightA(){ return rightA; },
      get ringP(){ return ringP; },
      get ringQ(){ return ringQ; },
      get rnd(){ return rnd; },
      get rndN(){ return rndN; },
      get room3(){ return room3; },
      get roomK(){ return roomK; },
      get roomP(){ return roomP; },
      get routeL(){ return routeL; },
      get routeN(){ return routeN; },
      get rowGr(){ return rowGr; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameN(){ return sameN; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scDeg(){ return scDeg; },
      get scEx(){ return scEx; },
      get scFc(){ return scFc; },
      get scFm(){ return scFm; },
      get scGr(){ return scGr; },
      get scHand(){ return scHand; },
      get scMf(){ return scMf; },
      get scPf(){ return scPf; },
      get scPipe(){ return scPipe; },
      get scPos(){ return scPos; },
      get scSol(){ return scSol; },
      get scTw(){ return scTw; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segX(){ return segX; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get settleL(){ return settleL; },
      get shareF(){ return shareF; },
      get sheetF(){ return sheetF; },
      get sheetK(){ return sheetK; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sidOf(){ return sidOf; },
      get sideU(){ return sideU; },
      get sigN(){ return sigN; },
      get signed(){ return signed; },
      get simple(){ return simple; },
      get snapB(){ return snapB; },
      get snapP(){ return snapP; },
      get snapPl(){ return snapPl; },
      get solB(){ return solB; },
      get solBx(){ return solBx; },
      get solC(){ return solC; },
      get solP(){ return solP; },
      get solP2(){ return solP2; },
      get solQ(){ return solQ; },
      get solS(){ return solS; },
      get solScene(){ return solScene; },
      get solSee(){ return solSee; },
      get solidCard(){ return solidCard; },
      get sortD(){ return sortD; },
      get spotF(){ return spotF; },
      get spreadP(){ return spreadP; },
      get stageOf(){ return stageOf; },
      get startP(){ return startP; },
      get stateB(){ return stateB; },
      get stateP(){ return stateP; },
      get stepr(){ return stepr; },
      get stepsDeg(){ return stepsDeg; },
      get stepsEx(){ return stepsEx; },
      get stepsFc(){ return stepsFc; },
      get stepsFm(){ return stepsFm; },
      get stepsFor(){ return stepsFor; },
      get stepsFx(){ return stepsFx; },
      get stepsGr(){ return stepsGr; },
      get stepsHex(){ return stepsHex; },
      get stepsJn(){ return stepsJn; },
      get stepsMf(){ return stepsMf; },
      get stepsOne(){ return stepsOne; },
      get stepsPf(){ return stepsPf; },
      get stepsPipe(){ return stepsPipe; },
      get stepsSol(){ return stepsSol; },
      get stepsSub(){ return stepsSub; },
      get stepsTd(){ return stepsTd; },
      get stepsTg(){ return stepsTg; },
      get stepsTw(){ return stepsTw; },
      get stepsUn(){ return stepsUn; },
      get stopLive(){ return stopLive; },
      get sub3(){ return sub3; },
      get sumE(){ return sumE; },
      get tabGr(){ return tabGr; },
      get tabX(){ return tabX; },
      get tagS(){ return tagS; },
      get tangP(){ return tangP; },
      get tangleP(){ return tangleP; },
      get tapB(){ return tapB; },
      get tapVU(){ return tapVU; },
      get tidyL(){ return tidyL; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toB(){ return toB; },
      get toU(){ return toU; },
      get toUq(){ return toUq; },
      get toW(){ return toW; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get turn3(){ return turn3; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get undoB(){ return undoB; },
      get undoPl(){ return undoPl; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unlike(){ return unlike; },
      get vHit(){ return vHit; },
      get vR(){ return vR; },
      get vefB(){ return vefB; },
      get verdict(){ return verdict; },
      get viaV(){ return viaV; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get vt(){ return vt; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get walkN(){ return walkN; },
      get xL(){ return xL; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const OJ = ENG.oj, EB = ENG.eb, UT = ENG.ut;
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
  } catch(e){ if(window.__NTQ_DEBUG__) console.error(e); out = ""; }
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
const NUMQ = (o, fields, tpl) => { const it = itemOf(Object.assign({}, o), stepOf(o.cat, "num", { fields, tpl:partsT(tpl || "@0@"), vals:fields.map(() => ""), why:o.why, unord:!!o.unord })); it.calc = o.calc !== false; return it; };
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
   WHAT THE FOUR PAPERS SHARE: networks on a card, small ones to choose
   from, and the words for what is so. A network is { n, E:[[a, b], …] }
   and its vertices stand at P, places from 0 to 1 (tools/relate/net.js).
   ===================================================================== */
const NX = OJ || EB || UT;
const { NT, LET, degN, oddN, inc, joined, piecesN, dropN, walkN, routeN, bestN, sameN, permN, ringP, ringQ, rndN, layN, okLay, crossN, fitP, edgeP, dSegU, unlike, crossU, SPOTS } = NX;
const LTR = [...LET], cpNet = N => ({ n:N.n, E:N.E.map(e => e.slice()) }), r2P = P => P.map(p => p.map(c => Math.round(c * 1000) / 1000)), sumA = a => a.reduce((x, y) => x + y, 0), upTo = n => [...Array(n).keys()];
const NCOL = { v:"#0f766e", e:"#334155", hot:"#c2410c", pick:"#6d28d9", ok:"#15803d", bad:"#dc2626", q:"#db2777", soft:"#94a3b8" };
const FPAINT = ["#fde68a", "#bfdbfe", "#fbcfe8", "#bbf7d0", "#ddd6fe", "#fed7aa", "#99f6e4", "#fecdd3", "#d9f99d", "#c7d2fe"], FOUT = "#dbe3ee";
const SQP = [[0, 0], [1, 0], [1, 1], [0, 1]], nv = v => vs(v);
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" };
/* the kit's edges bend by the size of the board they are on */
const withU = (u, f) => { const G = NX.G, k = G.u; G.u = u; try{ return f(); } finally { G.u = k; } };
/* words */
const eH = (e, nm) => { const n = nm || LTR; return `<span class="nb">${n[Math.min(e[0], e[1])]}–${n[Math.max(e[0], e[1])]}</span>`; }, joinsQ = (N, nm) => N.E.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(e => eH(e, nm)).join(", ");
const vLst = (L, nm) => listAnd(L.map(v => (nm || LTR)[v])), orLst = (L, nm) => { const z = L.map(v => (nm || LTR)[v]); return z.length < 2 ? z.join("") : z.slice(0, -1).join(", ") + " or " + z[z.length - 1]; }, dList = d => listAnd(d.map(String)), seqN = (V, nm) => V.map(v => (nm || LTR)[v]).join(", ");
const edgW = n => plur(n, "edge", "edges"), vtxW = n => plur(n, "vertex", "vertices"), facW = n => plur(n, "face", "faces"), wN1 = (n, a, b) => `${wordN(n)} ${n === 1 ? a : b}`;
const V1 = LV("v"), E1 = LV("e"), F1 = LV("f"), VEF1 = `${V1} ${MINUS} ${E1} + ${F1}`;
const isSimple = N => N.E.every(([a, b], i) => a !== b && !N.E.some(([c, d], j) => j < i && (c === a && d === b || c === b && d === a)));
const dropEd = (N, i) => ({ n:N.n, E:N.E.filter((x, j) => j !== i) }), plusEd = (N, e) => ({ n:N.n, E:N.E.concat([[Math.min(e[0], e[1]), Math.max(e[0], e[1])]]) });
const gapsQ = N => { const L = []; for(let a = 0; a < N.n; a++) for(let b = a + 1; b < N.n; b++) if(!joined(N, a, b)) L.push([a, b]); return L; };
/* the same network with the letters dealt out again */
const dealN = (N, P) => { const m = shuffle(upTo(N.n)), Q2 = []; m.forEach((w, v) => { Q2[w] = P[v]; }); return { N:permN(N, m), P:Q2, m }; };
/* the degrees, one after another: each letter stays with its number */
const degS = (N, nm) => { const d = degN(N); return upTo(N.n).map(v => `<span class="nb">${(nm || LTR)[v]} ${d[v]}</span>`).join(", "); };
const sortDq = d => d.slice().sort((a, b) => b - a);

/* ---------- a network on a card ----------
   netGeo(N, P, o) → { Q the vertices in pixels, L the points of every edge, W, H, r }. o: W, H, r, nm, top, pad, u
   netSVG(N, P, o): nm the names (letters if it is left out, null for none, long ones in a pill) · vc(v) → { s stroke, f fill, c text } · ec(i), ew(i), ed(i) an edge's colour, thickness, dash · num [[edge, text]] · tag [[vertex, text]] · paint: faces · inner */
function netGeo(N, P, o){
  o = o || {}; const W = o.W || 420, H = o.H || 236, r = o.r || 15, nm = o.nm === undefined ? LTR : o.nm, long = !!(nm && nm.slice(0, N.n).some(x => String(x).length > 2)), lp = N.E.some(e => e[0] === e[1]), f = o.f || 13.5, pw = long ? Math.max(...nm.slice(0, N.n).map(x => String(x).length)) * f * .3 + 9 : r;
  const px = o.pad != null ? o.pad : Math.max(lp ? r + 30 : 0, (long ? pw : r) + 6), py = o.pad != null ? o.pad : lp ? r + 28 : r + 6, Q2 = fitP(P, { x:px + (o.pl || 0), y:py, w:W - 2 * px - (o.pl || 0), h:H - 2 * py }, o.top || 2.2);
  return { Q:Q2, L:withU(o.u || 12.5, () => N.E.map((e, i) => edgeP(N, Q2, i, { gap:o.gap || 15, lk:.95 }))), W, H, r, nm, long, f, px, py };
}
const pthS = L => "M" + L.map(p => f1n(p[0]) + " " + f1n(p[1])).join("L");
const vtxS = (g, v, z, extra) => { const p = g.Q[v], t = g.nm ? String(g.nm[v]) : "", w = g.long ? t.length * g.f * .3 + 9 : g.r; z = z || {}; return `<g${extra || ""} transform="translate(${f1n(p[0])} ${f1n(p[1])})">${g.nm ? g.long ? `<rect class="nvS" x="${f1n(-w)}" y="-13" width="${f1n(2 * w)}" height="26" rx="13" fill="${z.f || "#fff"}" stroke="${z.s || NCOL.v}" stroke-width="${z.w || 2.2}"/>` : `<circle class="nvS" r="${g.r}" fill="${z.f || "#fff"}" stroke="${z.s || NCOL.v}" stroke-width="${z.w || 2.4}"/>` : z.ring ? `<circle class="nvS" r="${f1n(g.r * .8)}" fill="#fff" stroke="${z.s || NCOL.v}" stroke-width="3"/>` : `<circle class="nvS" r="${g.r * .5}" fill="${z.s || NCOL.v}"/>`}${t ? `<text y="${g.long ? 4.8 : g.r * .37}" font-size="${g.long ? g.f : g.r * 1.1}" text-anchor="middle" class="ui" fill="${z.c || "#0f172a"}">${esc(t)}</text>` : ""}</g>`; };
const numS = (p, t, c, r) => `<circle cx="${f1n(p[0])}" cy="${f1n(p[1])}" r="${r || 10}" fill="${c || NCOL.hot}" stroke="#fff" stroke-width="1.6"/><text x="${f1n(p[0])}" y="${f1n(p[1] + 4.3)}" font-size="12.5" text-anchor="middle" class="ui" fill="#fff">${t}</text>`;
/* the faces, painted: the outside is always grey */
function paintQ(N, g, num){
  if(!UT) return ""; const C = UT.linesP(N, g.Q), F = UT.facesD(N.n, N.E, C, g.Q), b = { x:1, y:1, w:g.W - 2, h:g.H - 2 }; let j = 0, h = "", t = ""; F.L.forEach((f, i) => { const out = i === F.outer; h += `<path d="${UT.facePath(F, i, b)}" fill="${out ? FOUT : FPAINT[j++ % FPAINT.length]}" fill-rule="evenodd"/>`; if(num){ const s = UT.spotF(F, i, C, b); t += `<text x="${f1n(s.p[0])}" y="${f1n(s.p[1] + 5)}" font-size="14" text-anchor="middle" class="ui" fill="#334155">${i + 1}</text>`; } }); return h + t;
}
function netInnerS(N, g, o){
  let h = o.paint ? paintQ(N, g, o.paint === "num") : "";
  N.E.forEach((e, i) => { h += `<path d="${pthS(g.L[i])}" fill="none" stroke="${o.ec && o.ec(i) || NCOL.e}" stroke-width="${o.ew && o.ew(i) || 2.8}" stroke-linecap="round"${o.ed && o.ed(i) ? ` stroke-dasharray="${o.ed(i)}"` : ""}/>`; });
  (o.num || []).forEach(([i, t]) => { h += numS(g.L[i][g.L[i].length >> 1], t); }); upTo(N.n).forEach(v => { h += vtxS(g, v, o.vc && o.vc(v)); });
  (o.tag || []).forEach(([v, t, c]) => { const p = g.Q[v], q = tagAt(N, g, v); h += `<text x="${f1n(q[0])}" y="${f1n(q[1] + 5)}" font-size="15" text-anchor="middle" class="halo ui" fill="${c || NCOL.hot}">${t}</text>`; void p; }); return h;
}
/* the widest gap between the edges at a vertex: a number goes there */
function tagAt(N, g, v){ const p = g.Q[v], A = inc(N, v).map(([i, , s]) => { const L = s ? g.L[i].slice().reverse() : g.L[i], q = L.find(z => Math.hypot(z[0] - p[0], z[1] - p[1]) > g.r + 12) || L[L.length - 1]; return Math.atan2(q[1] - p[1], q[0] - p[0]); }), D = g.r + 13, dA = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }; let b = null; for(let k = 0; k < 24; k++){ const a = k * Math.PI / 12, q = [p[0] + D * Math.cos(a), p[1] + D * Math.sin(a)]; if(q[0] < 9 || q[0] > g.W - 9 || q[1] < 9 || q[1] > g.H - 9) continue; const s = Math.min(1.4, ...A.map(z => dA(z, a))); if(!b || s > b[0]) b = [s, q]; } return b ? b[1] : [p[0], p[1] - D]; }
function netSVG(N, P, o){ o = o || {}; const g = netGeo(N, P, o); return `<svg class="pcPic netP ${o.cls || ""}" viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="${esc(o.aria || netAria(N, g.nm))}"${o.svgA || ""}>${netInnerS(N, g, o)}${o.inner ? o.inner(g) : ""}</svg>`; }
const netAria = (N, nm) => `A network with ${N.n} vertices and ${N.E.length} edges${nm ? ": " + plainT(joinsQ(N, nm)) : ""}`;
/* a small one to choose from. The letter of the choice sits in its top left corner, so no vertex may: turned over if that clears it, or else moved across */
function netMini(N, P, o){ o = Object.assign({ W:170, H:124, r:o && o.nm === null ? 9 : 11, u:9, gap:10 }, o || {}); const hid = g => g.Q.some(q => q[0] < 36 && q[1] < 34) || g.L.some(L => L.some(q => q[0] < 27 && q[1] < 25)), T = [P, P.map(p => [1 - p[0], p[1]]), P.map(p => [p[0], 1 - p[1]]), P.map(p => [1 - p[0], 1 - p[1]])], k = T.findIndex(q => !hid(netGeo(N, q, o))); if(k >= 0) P = T[k]; else o.pl = 26; const g = netGeo(N, P, o); return { svg:`<svg class="miniS" viewBox="0 0 ${g.W} ${g.H}" aria-hidden="true"><rect x=".5" y=".5" width="${g.W - 1}" height="${g.H - 1}" rx="8" fill="#fff"/>${netInnerS(N, g, Object.assign({ ew:() => 2.4 }, o))}</svg>`, name:o.name || netAria(N, g.nm) }; }
/* the places of a network, set out well: with few crossings, or with some (many) */
const layQ = (N, o) => r2P(layN(N, o || {}));
/* a random network in one piece: n vertices, m edges, no vertex of degree more than top */
function netR(n, m, top, ok){ for(let t = 0; t < 900; t++){ const N = rndN(n, m); if(N.E.length !== m || Math.max(...degN(N)) > (top || 4) || ok && !ok(N)) continue; return N; } return null; }
/* a table of who is joined to whom */
const tickT = (N, nm) => `<table class="tq tickT"><tr><th></th>${upTo(N.n).map(v => `<th>${nm[v]}</th>`).join("")}</tr>${upTo(N.n).map(a => `<tr><th>${nm[a]}</th>${upTo(N.n).map(b => `<td>${a === b ? "" : joined(N, a, b) ? "✓" : ""}</td>`).join("")}</tr>`).join("")}</table>`;

/* what stands between the boxes of an answer: each piece of maths stays in one piece, and words look like words */
function partsT(t){ return t.split("|").map(L => L.split(/(@\d@)/).map(z => /^@\d@$/.test(z) || !z.trim() ? z : z.split(/((?:^|\s)[A-Za-z]{2,}(?:[ ,]+[A-Za-z]{2,})*,?(?=\s|$))/).map(w => !w.trim() ? "" : /^\s*[A-Za-z]{2}/.test(w) ? `<span class="tw">${w.trim()}</span>` : `<span class="nw">${w.trim()}</span>`).join("")).join("")).join("|"); }

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.filter(Boolean).map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab), neg:true }, o || {})) }, r || {});
const SAYS = (who, h) => `${who} says: “${h}”`;
const plainM = h => plainT(String(h)).replace(/\s/g, "");
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const slQ = (ans, L) => slipL(ans, L.filter(Boolean).filter(z => z[0] != null && isFinite(z[0]) && z[0] >= 0));
/* the tools' boards */
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* a choice made of the tool's own words, the right one first */
const CH = (o, L, n) => MC(Object.assign({}, typeof L[0][0] === "string" ? {} : { gph:true, two:true }, o, optsD(L, n || 3)));
/* somebody says something that isn’t right: which reason is the right one? z: { q, L:[[right reason], [wrong, why]…], w, pic } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](), who = pick(PEOPLE); return MC({ cat, key:"m" + k, q:`${SAYS(who, `${z.q}`)}<br>That isn’t right. What went wrong?`, pic:z.pic || "", ...optsD(z.L), why:() => z.w }); };
/* =====================================================================
   AN ANSWER MADE ON THE NETWORK ITSELF (net): one board, five ways
     tap   click every vertex that fits, or as many as are asked for
     edge  click one edge
     walk  click from vertex to vertex along the edges, or press and drag
     drag  move the vertices; the crossings are counted as they go
     join  click two vertices to join them; click an edge to take it out
   Whatever is made is tested (chk), never compared with ours: any right
   answer is right. sol is one that works, for when it is skipped.
   ===================================================================== */
const NETQ = (o, z) => { const s = stepOf(o.cat, "net", Object.assign({ nm:LTR, H:236, why:o.why, hist:[], mk:null, say:"", picks:[], pickE:null, moved:[], selV:null, mv:false }, z, { N:cpNet(z.N), P:z.P.map(p => p.slice()) })); s.N0 = cpNet(z.N); s.P0 = z.P.map(p => p.slice()); s.W = { s:z.from == null ? null : z.from, e:[] }; const it = itemOf(o, s); it.sideBy = false; return it; };
const NW_ = { W:460 }, netO = s => ({ nm:s.nm, W:NW_.W, H:s.H, r:s.nm && s.nm.some(x => String(x).length > 2) ? 15 : 16, top:s.top || 2.4, u:13, gap:17 });
const nBox = s => { const g = netGeo(s.N, s.P, netO(s)), [a, b] = fitP([[0, 0], [1, 1]], { x:g.px, y:g.py, w:g.W - 2 * g.px, h:g.H - 2 * g.py }, netO(s).top); return { g, a, b }; };
const endOfW = s => { let v = s.W.s; s.W.e.forEach(i => { v = s.N.E[i][0] === v ? s.N.E[i][1] : s.N.E[i][0]; }); return v; }, wayV = (N, W) => { const V = W.s == null ? [] : [W.s]; W.e.forEach(i => { const v = V[V.length - 1]; V.push(N.E[i][0] === v ? N.E[i][1] : N.E[i][0]); }); return V; };
/* what is drawn: the edges with their places to click, then what is on them, then the vertices */
function netG(s){
  const done = isDone(s), ok = !!s.last, N = done && !ok && s.sol && s.sol.N ? s.sol.N : s.N, P = done && !ok && s.sol && s.sol.P ? s.sol.P : s.P, g = netGeo(N, P, netO(s)), W = done && !ok && s.sol && s.sol.W ? s.sol.W : s.W, walk = s.mode === "walk", use = {}; if(walk) W.e.forEach((e, i) => { (use[e] = use[e] || []).push(i + 1); });
  const X = s.mode === "drag" && UT ? UT.xL(N, P) : [], hotE = new Set(X.flatMap(x => [x[0], x[1]])), baseN = s.base == null ? 1e9 : s.base; let h = "";
  const picks = done && !ok ? s.ans || [] : s.picks, eOk = done ? ok ? [s.pickE] : [s.okE && s.okE[0]] : [];
  N.E.forEach((e, i) => { const c = walk && use[i] ? done ? NCOL.ok : NCOL.hot : s.mode === "edge" && (done ? eOk.includes(i) : s.pickE === i) ? done ? NCOL.ok : s.mk ? NCOL.bad : NCOL.pick : s.mode === "drag" ? hotE.has(i) ? NCOL.hot : done || !X.length && s.moved.length ? NCOL.ok : NCOL.e : s.mode === "join" && i >= baseN || s.mode === "join" && s.base == null ? done ? NCOL.ok : NCOL.pick : NCOL.e, w = walk && use[i] || s.mode === "edge" && (done ? eOk.includes(i) : s.pickE === i) ? 5.2 : 3;
    h += `<path class="neL" data-l="${i}"${s.mode === "edge" && !done ? ` tabindex="0" role="button" aria-pressed="${s.pickE === i}" aria-label="Edge ${esc(plainT(eH(e, s.nm || LTR)))}"` : ""} d="${pthS(g.L[i])}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; });
  let k = ""; if(walk) Object.keys(use).forEach(i => { const L = g.L[i], n = use[i].length; use[i].forEach((m, j) => { k += numS(L[Math.round((n === 1 ? .5 : .32 + .36 * j / (n - 1)) * (L.length - 1))], m, done ? NCOL.ok : NCOL.hot); }); });
  const at = walk && W.s != null && !done ? endOfW(s) : null, vs1 = upTo(N.n).map(v => { const on = s.mode === "tap" && picks.includes(v), m = s.mk && !done ? s.mk[v] : null, z = on ? done ? { s:NCOL.ok, f:"#dcfce7", w:3.4 } : m === false ? { s:NCOL.bad, f:"#fee2e2", w:3.4 } : { s:NCOL.pick, f:"#ede9fe", w:3.4 } : at === v || s.selV === v ? { s:NCOL.pick, f:"#ede9fe", w:3.6 } : walk && W.s === v && !done ? { s:NCOL.hot, f:"#ffedd5" } : s.lit && s.lit.includes(v) ? { s:NCOL.hot, f:"#ffedd5" } : {};
    return vtxS(g, v, z, done ? "" : s.mode === "edge" ? "" : ` class="nv" data-v="${v}" tabindex="0" role="button" aria-label="${esc(vSay(s, v, on, at))}"`); }).join("");
  return `<g id="netE">${h}</g><g id="netX">${netXs(s, g, X)}</g>${k}<g id="netV">${vs1}</g><path id="netB" fill="none" stroke="${NCOL.pick}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>`;
}
/* where the edges cross, while there are some */
const netXs = (s, g, X) => X.map(([i, j]) => { const e = s.N.E[i], f = s.N.E[j], A = g.Q[e[0]], B = g.Q[e[1]], C = g.Q[f[0]], D = g.Q[f[1]], d = (B[0] - A[0]) * (D[1] - C[1]) - (B[1] - A[1]) * (D[0] - C[0]), t = ((C[0] - A[0]) * (D[1] - C[1]) - (C[1] - A[1]) * (D[0] - C[0])) / d; return `<circle cx="${f1n(A[0] + t * (B[0] - A[0]))}" cy="${f1n(A[1] + t * (B[1] - A[1]))}" r="6" fill="#fff" stroke="${NCOL.hot}" stroke-width="2.6"/>`; }).join("");
const vSay = (s, v, on, at) => `${s.nm ? s.nm[v] : `Vertex ${v + 1}`}${on ? ", chosen" : at === v ? ", you are here" : s.selV === v ? ", chosen, now choose the other end" : ""}`;
function netMsg(s){
  if(s.say) return `<b class="nSay">${s.say}</b>`; const nm = s.nm || LTR;
  if(s.mode === "tap"){ const k = s.picks.length; return s.max ? k < s.max ? `Click ${s.max === 1 ? "one vertex" : `${wordN(s.max)} vertices`}.` : "Click another one to change it." : k ? `${wN1(k, "vertex", "vertices")} chosen: ${vLst(s.picks.slice().sort((a, b) => a - b), nm)}.`.replace(/^./, c => c.toUpperCase()) : "Click every one that fits. Click it again to take it off."; }
  if(s.mode === "edge") return s.pickE == null ? "Click one edge." : `${eH(s.N.E[s.pickE], nm)}. Click another one to change it.`;
  if(s.mode === "walk"){ const m = s.W.e.length; return s.W.s == null ? "Click where to start." : `<span class="nb">${seqN(wayV(s.N, s.W), nm)}</span>${s.count && m ? `. ${cap(wordN(m))} of the ${s.N.E.length} edges` : ""}${m ? "." : ". Now click where to go."}`; }
  if(s.mode === "drag"){ const c = crossN(s.N, s.P), z = c || !UT ? null : UT.onL(s.N, s.P, .035)[0]; return c ? `<b>${c}</b> ${c === 1 ? "crossing" : "crossings"}. ${s.one ? s.moved.length ? "Only one vertex may move. Undo to try another one." : "Drag one vertex." : "Drag the vertices."}` : z ? `${nm[z[0]]} is sitting on an edge. Give it some room.` : s.moved.length ? "Nothing crosses now." : "Drag the vertices."; }
  const e = s.N.E.length - (s.base || 0); if(s.mv) return "Drag the vertices to move them."; return s.selV != null ? `${nm[s.selV]} to which one?` : s.live ? s.live(s.N, s.P) : s.maxNew === 1 ? e ? `${eH(s.N.E[s.N.E.length - 1], nm)}. Click two others to change it.` : "Click the two vertices to join." : e ? `${edgW(e)} so far. Click an edge to take it out.` : "Click two vertices to join them.";
}
const netCan = s => s.mode === "tap" ? s.picks.length : s.mode === "edge" ? s.pickE != null : s.hist.length;
const netHTML = (it, s) => { const done = isDone(s); return `<div class="plotQ netQ m-${s.mode}${done ? " done" : ""}"><svg class="pcPic netS" id="netS" viewBox="0 0 ${NW_.W} ${s.H}" role="group" aria-label="${esc(`${netAria(s.N, s.nm)}. ${{ tap:"Click the vertices.", edge:"Click an edge.", walk:"Click from vertex to vertex.", drag:"Drag the vertices, or use the arrow keys.", join:"Click two vertices to join them." }[s.mode]}`)}"><g id="netG">${netG(s)}</g>${done ? "" : `<rect id="netHit" width="${NW_.W}" height="${s.H}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF netF"><span id="netM" aria-live="polite">${netMsg(s)}</span><span class="nBt">${s.canMove ? `<button type="button" class="plotX${s.mv ? " on" : ""}" id="netMv" aria-pressed="${s.mv}">Move vertices</button>` : ""}${["tap", "edge"].includes(s.mode) ? "" : `<button type="button" class="plotX" id="netU"${netCan(s) ? "" : " disabled"}>Undo</button>`}<button type="button" class="plotX" id="netC"${netCan(s) ? "" : " disabled"}>Clear</button></span></div>`}</div>`; };

function bindNet(s){
  const svg = $("netS"), G1 = $("netG"); let D = null;
  const paintN = keep => { G1.innerHTML = netG(s); $("netM").innerHTML = netMsg(s); const c = !netCan(s); if($("netU")) $("netU").disabled = c; $("netC").disabled = c; if($("netMv")){ $("netMv").classList.toggle("on", s.mv); $("netMv").setAttribute("aria-pressed", s.mv); } if(keep != null){ const e = G1.querySelector(`[data-v="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / NW_.W, r.height / s.H); return [(e.clientX - r.left - (r.width - NW_.W * z) / 2) / z, (e.clientY - r.top - (r.height - s.H * z) / 2) / z]; };
  const hitV = (p, rr) => { const g = netGeo(s.N, s.P, netO(s)); let b = null; g.Q.forEach((q, v) => { const w = g.long ? String(s.nm[v]).length * g.f * .3 + 12 : 0, d = g.long ? Math.max(Math.abs(p[0] - q[0]) - w, 0) + Math.max(Math.abs(p[1] - q[1]) - 13, 0) : Math.hypot(p[0] - q[0], p[1] - q[1]); if(d <= (g.long ? 9 : rr || 27) && (!b || d < b[1])) b = [v, d]; }); return b ? b[0] : null; };
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const hitE = p => { const g = netGeo(s.N, s.P, netO(s)); let b = null; g.L.forEach((L, i) => { let d = 1e9; for(let k = 1; k < L.length; k++) d = Math.min(d, segD(p, L[k - 1], L[k])); if(d < 15 && (!b || d < b[1])) b = [i, d]; }); return b ? b[0] : null; };
  const snap = () => { s.hist.push(JSON.stringify([s.N, s.P, s.W, s.moved])); if(s.hist.length > 80) s.hist.shift(); s.mk = null; s.say = ""; };
  const nm = s.nm || LTR;
  /* along edge i from where the walker is */
  const goE = i => { snap(); s.W.e.push(i); }, goV = (v, quiet, again) => { if(s.W.s == null){ snap(); s.W.s = v; return true; } const u = endOfW(s); if(u === v && !inc(s.N, u).some(z => z[1] === u)){ if(!s.W.e.length && s.from == null){ snap(); s.W.s = null; } return false; } const L = inc(s.N, u).filter(z => z[1] === v).map(z => z[0]); if(!L.length){ if(!s.W.e.length && s.from == null && !quiet){ snap(); s.W.s = v; return true; } if(!quiet) s.say = `There is no edge from ${nm[u]} to ${nm[v]}.`; return false; } const f = L.filter(i => !s.W.e.includes(i)); if(!f.length && quiet && !again) return false; goE(f.length ? f[0] : L[0]); return true; };
  function tapV(v){
    s.say = ""; if(s.mode === "tap"){ s.mk = null; const i = s.picks.indexOf(v); if(i >= 0) s.picks.splice(i, 1); else { if(s.max && s.picks.length >= s.max) s.picks.shift(); s.picks.push(v); } }
    else if(s.mode === "walk") goV(v); else if(s.mode === "join"){ if(s.mv) return; if(s.selV == null) s.selV = v; else if(s.selV === v) s.selV = null; else { const a = s.selV; s.selV = null; join(a, v); } }
  }
  function join(a, b){ const k = s.N.E.findIndex(e => e[0] === Math.min(a, b) && e[1] === Math.max(a, b)); if(k >= 0){ if(s.base != null && k < s.base){ s.say = `${nm[a]} and ${nm[b]} are joined already.`; return; } s.say = `${nm[a]} and ${nm[b]} are joined already. Click the edge to take it out.`; return; } snap(); if(s.maxNew && s.N.E.length - (s.base || 0) >= s.maxNew) s.N.E.pop(); if(s.N.E.length >= 20) return; s.N.E.push([Math.min(a, b), Math.max(a, b)]); }
  function tapE(i){ s.say = ""; if(s.mode === "edge"){ s.mk = null; s.pickE = s.pickE === i ? null : i; } else if(s.mode === "join"){ if(s.selV != null){ s.selV = null; return; } if(s.base != null && i < s.base){ s.say = "That edge has to stay."; return; } snap(); s.N.E.splice(i, 1); } else if(s.mode === "walk"){ if(s.W.s == null) return; const u = endOfW(s); if(s.N.E[i][0] === u || s.N.E[i][1] === u) goE(i); else s.say = `You are at ${nm[u]}. That edge doesn’t start there.`; } }
  const moves = () => s.mode === "drag" || s.mode === "join" && s.mv;
  /* a finger is always on the clear sheet over the picture (netHit), which is never drawn again, so a drag can’t be cut short */
  function slide(v, p){ const { a, b } = nBox(s); s.P[v] = [clamp((p[0] - a[0]) / (b[0] - a[0]), 0, 1), clamp((p[1] - a[1]) / (b[1] - a[1]), 0, 1)].map(r6); follow(v); }
  function follow(v){ const g = netGeo(s.N, s.P, netO(s)), X = s.mode === "drag" && UT ? UT.xL(s.N, s.P) : [], H = new Set(X.flatMap(x => [x[0], x[1]])); G1.querySelector(`[data-v="${v}"]`).setAttribute("transform", `translate(${f1n(g.Q[v][0])} ${f1n(g.Q[v][1])})`); G1.querySelectorAll("[data-l]").forEach(e => { const i = +e.dataset.l; e.setAttribute("d", pthS(g.L[i])); if(s.mode === "drag") e.setAttribute("stroke", H.has(i) ? NCOL.hot : X.length ? NCOL.e : NCOL.ok); }); $("netX").innerHTML = netXs(s, g, X); $("netM").innerHTML = netMsg(s); }
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), v = hitV(p); D = { v, p, from:p, on:false };
    if(v == null){ return; } if(moves()){ if(s.one && s.moved.length && !s.moved.includes(v)){ s.say = `Only one vertex may move, and you have moved ${nm[s.moved[0]]}. Undo to try another one.`; paintN(); D = null; e.preventDefault(); return; } const g = netGeo(s.N, s.P, netO(s)); D.off = [g.Q[v][0] - p[0], g.Q[v][1] - p[1]]; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); }
    else if(["walk", "join"].includes(s.mode)){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} }
  });
  svg.addEventListener("pointermove", e => {
    if(!D && e.pointerType === "mouse"){ const p = at(e), v = s.mode === "edge" ? null : hitV(p); svg.style.cursor = v != null ? moves() ? "grab" : "pointer" : ["edge", "walk", "join"].includes(s.mode) && !s.mv && hitE(p) != null ? "pointer" : ""; }
    if(!D || D.v == null) return; const p = at(e); if(!D.on && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 7) return;
    if(moves()){ if(!D.on){ D.on = true; snap(); if(!s.moved.includes(D.v)) s.moved.push(D.v); } slide(D.v, [p[0] + D.off[0], p[1] + D.off[1]]); return; }
    if(s.mode === "walk"){ if(!D.on){ D.on = true; if(s.W.s == null){ snap(); s.W.s = D.v; } else if(!s.W.e.length && s.from == null && s.W.s !== D.v){ snap(); s.W.s = D.v; } paintN(); } const v = hitV(p, 20); if(v != null && v !== endOfW(s) && goV(v, true, !D.k)){ D.k = 1; paintN(); } return; }
    if(s.mode === "join"){ D.on = true; const g = netGeo(s.N, s.P, netO(s)); D.p = p; $("netB").setAttribute("d", `M${f1n(g.Q[D.v][0])} ${f1n(g.Q[D.v][1])}L${f1n(p[0])} ${f1n(p[1])}`); }
  });
  const up = e => {
    const d = D; D = null; svg.classList.remove("drag"); if(!d) return; const p = e.type === "pointercancel" ? null : at(e);
    if(d.on){ if(s.mode === "join" && !s.mv){ const v = p && hitV(p); s.selV = null; if(v != null && v !== d.v) join(d.v, v); } paintN(); return; } if(!p) return;
    if(d.v != null){ if(moves()) return; tapV(d.v); paintN(); return; } if(Math.hypot(p[0] - d.from[0], p[1] - d.from[1]) > 9) return; const i = ["edge", "walk", "join"].includes(s.mode) && !s.mv ? hitE(p) : null; if(i != null) tapE(i); else if(s.selV != null) s.selV = null; else return; paintN();
  };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on a vertex works the network; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && s.mode !== "tap" && s.mode !== "edge" && hitV(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => {
    const y = e.target.closest && e.target.closest("[data-l][tabindex]"); if(y && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); const i = y.dataset.l; tapE(+i); paintN(); const f = G1.querySelector(`[data-l="${i}"]`); if(f) f.focus({ preventScroll:true }); return; }
    const z = e.target.closest && e.target.closest("[data-v]"); if(!z) return; const v = +z.dataset.v, k = { ArrowLeft:[-.05, 0], ArrowRight:[.05, 0], ArrowUp:[0, -.07], ArrowDown:[0, .07] }[e.key];
    if(k && moves()){ e.preventDefault(); if(s.one && s.moved.length && !s.moved.includes(v)){ s.say = `Only one vertex may move, and you have moved ${nm[s.moved[0]]}. Undo to try another one.`; paintN(v); return; } snap(); if(!s.moved.includes(v)) s.moved.push(v); s.P[v] = [clamp(s.P[v][0] + k[0], 0, 1), clamp(s.P[v][1] + k[1], 0, 1)].map(r6); paintN(v); }
    else if(e.key === "Enter" || e.key === " "){ e.preventDefault(); e.stopPropagation(); if(!moves()){ tapV(v); paintN(v); } }
  });
  if($("netU")) $("netU").addEventListener("click", () => { const h = s.hist.pop(); if(h) [s.N, s.P, s.W, s.moved] = JSON.parse(h); s.selV = null; s.mk = null; s.say = ""; paintN(); });
  $("netC").addEventListener("click", () => { if(["tap", "edge"].includes(s.mode)){ s.picks = []; s.pickE = null; } else { snap(); s.N = cpNet(s.N0); s.P = s.P0.map(p => p.slice()); s.W = { s:s.from == null ? null : s.from, e:[] }; s.moved = []; if(s.mode === "drag" || s.one) s.hist = []; } s.selV = null; s.mk = null; s.say = ""; paintN(); });
  if($("netMv")) $("netMv").addEventListener("click", () => { s.mv = !s.mv; s.selV = null; s.say = ""; paintN(); });
}
function markNet(it, s){
  const nm = s.nm || LTR, bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "tap"){
    if(!s.picks.length) return { invalid:`Click ${s.max === 1 ? "a vertex" : "the vertices"} first.` }; if(s.max && s.picks.length < s.max) return { invalid:`Click ${wN1(s.max - s.picks.length, "more vertex", "more vertices")}.` };
    if(s.chk){ const c = s.chk(s.picks); return c === true ? { ok:true } : bad(c); }
    const ans = s.ans, wr = s.picks.filter(v => !ans.includes(v)), ms = ans.filter(v => !s.picks.includes(v)); s.mk = Object.fromEntries(s.picks.map(v => [v, ans.includes(v)])); if(!wr.length && !ms.length) return { ok:true };
    return bad(wr.length ? s.whyV ? s.whyV(wr[0]) : `${nm[wr[0]]} doesn’t fit.` : s.miss || `${ms.length === 1 ? "One is" : `${cap(wordN(ms.length))} are`} missing.`);
  }
  if(s.mode === "edge"){ if(s.pickE == null) return { invalid:"Click an edge first." }; if(s.okE.includes(s.pickE)) return { ok:true }; s.mk = {}; return bad(s.whyE ? s.whyE(s.pickE) : ""); }
  if(s.mode === "walk"){ if(!s.W.e.length) return { invalid:s.W.s == null ? "Click where to start, then where to go." : "Click where to go next." }; const c = s.chk(s.W, EB.nameW(s.N, s.W)); return c === true ? { ok:true } : c && c.invalid ? { invalid:c.invalid } : c && c.nudge ? { nudge:c.nudge } : bad(c); }
  if(s.mode === "drag"){ if(!s.moved.length) return { invalid:s.one ? "Drag one vertex first." : "Drag the vertices first." }; const c = crossN(s.N, s.P); if(c) return s.one ? bad(`There ${c === 1 ? "is still 1 crossing" : `are still ${c} crossings`}.`) : { invalid:`There ${c === 1 ? "is still 1 crossing" : `are still ${c} crossings`}. Keep going. Next shows one way.` }; const z = UT.onL(s.N, s.P, .035)[0]; if(z) return { invalid:`${nm[z[0]]} is sitting on an edge. Move it a little.` }; return { ok:true }; }
  if(s.N.E.length === (s.base || 0)) return { invalid:"Join some vertices first." }; const c = s.chk(s.N, s.P); return c === true ? { ok:true } : c && c.invalid ? { invalid:c.invalid } : c && c.nudge ? { nudge:c.nudge } : bad(c);
}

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

/* =====================================================================
   PLANAR GRAPHS AND EULER'S FORMULA (pl) — a graph is planar if it CAN be
   drawn with no crossings; faces, with the outside one always counted;
   v − e + f = 2 for a graph in one piece. From Untangle It. NESA dot
   points 5 to 10.
   “Is it planar?” is about the graph, never about the drawing.
   ===================================================================== */
/* every region has room for its number */
const fatP = (N, P) => { const g = netGeo(N, P, { W:360, H:190, r:14 }), C = UT.linesP(N, g.Q), F = UT.facesD(N.n, N.E, C, g.Q), b = { x:1, y:1, w:g.W - 2, h:g.H - 2 }; return F.L.every((f, i) => { const s = UT.spotF(F, i, C, b); return s.r > 9.5 && g.Q.every(q => Math.hypot(q[0] - s.p[0], q[1] - s.p[1]) > g.r + 8); }); };
const plG = (n, m, o) => { for(let t = 0; t < 12; t++){ const z = UT.genPl(n, m, o); if(z && fatP(z.N, z.P)) return z; } return null; }, fOfQ = (v, e, c) => 1 + (c || 1) - v + e, mm3 = (v, e, f) => `${v} ${MINUS} ${e} + ${f}`, mathV = h => `<span class="nw">${h}</span>`;
const paintP = (N, P, o) => netSVG(N, P, Object.assign({ paint:"num" }, o || {})), xMarks = N => g => UT.xL(N, g.Q).map((z, i) => numS(z[2], i + 1)).join("");
const OUTW = "Count the outside as a face too.";
/* a planar one with some of its vertices moved, so that lo to hi pairs of edges cross */
function tangQ(n, ms, k, lo, hi, o){ for(let t = 0; t < 200; t++){ const z = plG(n, pick(ms), o || {}); if(!z) continue; const T = UT.tangP(z.N, z.P, k, lo, hi); if(!T || T.V.every(v => Math.hypot(T.P[v][0] - z.P[v][0], T.P[v][1] - z.P[v][1]) < .2)) continue; return { N:z.N, S:z.P, P:T.P, V:T.V, c:crossN(z.N, T.P) }; } return null; }

function plCross(level){
  const z = tangQ(6, [7, 8], 2, 1, 4); if(!z) return null; void level;
  return NUMQ({ cat:"pl-cross", key:"cr", q:"How many crossings are in this drawing?", pic:netSVG(z.N, z.P), pic2:netSVG(z.N, z.P, { inner:xMarks(z.N) }), calc:false, why:() => `A crossing is where two edges meet and there is no vertex. Here there ${z.c === 1 ? "is 1" : `are ${z.c}`}.` }, [F(z.c, { al:"Crossings", slips:slQ(z.c, [[z.N.n, "That is the number of vertices."], [z.N.E.length, "That is the number of edges."], [z.N.n + z.c, "Edges that meet at a vertex don’t count as a crossing."]]) })], "@0@");
}
/* the two that can never be flat, and what is nearly one of them */
const K5 = { N:NT("ABCDE", "AB AC AD AE BC BD BE CD CE DE"), P:ringP(5) }, K33 = { N:NT("ABCDEF", "AD AE AF BD BE BF CD CE CF"), P:[[0, .04], [.5, .04], [1, .04], [0, .96], [.5, .96], [1, .96]] };
const HXQ = { N:NT("ABCDEF", "AB BC CD DE EF FA AD BE CF"), P:[[.2, .03], [.75, .03], [1, .4], [.8, .97], [.25, .97], [0, .6]] };
function plIs(level){
  if(level !== "sweet" && Math.random() < .45){ const k = pick(["k5", "k33"]), z = k === "k5" ? K5 : K33, D = k === "k5" ? dealN(z.N, z.P) : { N:z.N, P:z.P }; return CH({ cat:"pl-is", key:"no" + k, q:`${k === "k5" ? "In this graph, all five vertices are joined to each other." : "In this graph, each of A, B and C is joined to each of D, E and F."} Is it planar?`, pic:netSVG(D.N, D.P), why:() => `However you draw it, at least two edges cross. It is <b>non-planar</b>.` }, [["No: every drawing of it has a crossing"], ["Yes: move one vertex, and nothing crosses", "That gets rid of some of the crossings, never all of them."], [k === "k5" ? "Yes: every vertex has the same degree" : "Yes: the vertices are in two straight rows", "That makes no difference. Can it be drawn with no crossings?"]]); }
  const z = level === "sweet" ? tangQ(5, [6, 7], 1, 1, 2, { loose:0 }) : tangQ(6, [7, 8], 2, 2, 4); if(!z) return null;
  return CH(mqOf("ut", { tab:1, l:LVE[level], kind:"un", N:z.N, P:z.P, S:z.S }, { cat:"pl-is", key:"yes", start:"cr", stop:"cr", land:"way", q:"Is this graph planar?", pic:netSVG(z.N, z.P), same:true, why:() => "<b>Planar</b> means that it <b>can</b> be drawn with no edges crossing. This one can: move the vertices, and keep the same joins." }), [["Yes: it can be drawn with no crossings"], ["No: some of its edges cross", "They cross in this drawing. Could another drawing of it have no crossings?"], [`No: it has more edges than vertices`, "Plenty of planar graphs do. What matters is whether it can be drawn with no crossings."]]);
}
function plUnt(level){
  const z = level === "sweet" ? tangQ(5, [6, 7], 1, 1, 2, { loose:0 }) : tangQ(6, [7, 8], pick([2, 3]), 3, 5); if(!z) return null;
  return NETQ({ cat:"pl-unt", key:"un", q:"Drag the vertices until no edges cross.", why:() => "The same vertices are still joined, so it is the same graph. It can be drawn with no crossings, so it is <b>planar</b>." }, { mode:"drag", N:z.N, P:z.P, H:level === "sweet" ? 236 : 252, sol:{ P:z.S } });
}
function plOne(level){
  for(let t = 0; t < 300; t++){ const z = tangQ(6, level === "spicy" ? [8, 9] : [7, 8], 1, 2, 4, { max:4 }); if(!z) return null; const v = z.V[0], b = UT.oneP(z.N, z.P, v, .1); if(!b) continue; const no = upTo(6).filter(u => u !== v && !UT.oneP(z.N, z.P, u, 0)); if(no.length < (level === "spicy" ? 4 : 3)) continue; const S = z.P.map(p => p.slice()); S[v] = b[0].map(r6);
    return NETQ({ cat:"pl-one", key:"on", q:"Move only one vertex, so that no edges cross.", why:() => `Look for the vertex that most of the crossing edges go to. Moving ${LTR[v]} does it.` }, { mode:"drag", one:true, N:z.N, P:z.P, H:252, sol:{ P:S } }); } return null;
}
/* which drawing is the same graph, with nothing crossing? */
const pkA = (N, P) => { const m = netMini(N, P), k = crossN(N, P); return { svg:m.svg, name:m.name + (k ? `, drawn with ${k} crossing${k > 1 ? "s" : ""}` : ", drawn with no crossings") }; };
function plPick(level){
  for(let t = 0; t < 200; t++){ const z = level === "sweet" ? tangQ(5, [6], 1, 1, 2) : tangQ(6, [7, 8], 2, 1, 3); if(!z) return null; const { N } = z, i = rnd(0, N.E.length - 1), M = dropEd(N, i), g = shuffle(gapsQ(N)).map(e => plusEd(M, e)).filter(X => piecesN(X).c === 1), W = []; for(const X of g){ const P = UT.flatP(X); if(P && UT.cleanP(X, P)){ W.push([X, P]); if(W.length === 2) break; } } if(W.length < 2) continue; const T2 = UT.tangP(N, z.S, 1, 1, 2); if(!T2) continue; const df = X => { const e = N.E.find(a => !joined(X, a[0], a[1])), f = X.E.find(a => !joined(N, a[0], a[1])); return `${eH(e)} is missing from that one, and ${eH(f)} is new.`; };
    return CH({ cat:"pl-pick", key:"pk", q:"Which one is the same graph, drawn with no crossings?", pic:netSVG(N, z.P, { H:200 }), why:() => `The joins are the same in both: ${joinsQ(N)}.` }, [[pkA(N, z.S)], [pkA(W[0][0], r2P(W[0][1])), df(W[0][0])], [pkA(N, T2.P), "That is the same graph, but some edges still cross."], [pkA(W[1][0], r2P(W[1][1])), df(W[1][0])]], level === "sweet" ? 3 : 4); } return null;
}
/* never */
const NEV = {
  which:() => { const c = pick(["k5", "k33"]), R = c === "k5" ? dealN(K5.N, K5.P) : { N:K33.N, P:K33.P }, L = shuffle([{ N:NT("ABCD", "AB AC AD BC BD CD"), P:[[0, 0], [1, 0], [1, 1], [0, 1]] }, { N:dropEd(K5.N, rnd(0, 9)), P:K5.P }, { N:dropEd(K33.N, rnd(0, 8)), P:K33.P }, { N:NT("ABCDEF", "AB BC CD DE EF FA AD BE"), P:HXQ.P }]).slice(0, 3); return CH({ cat:"pl-never", key:"nw" + c, q:"Three of these can be drawn with no crossings. Which one never can?", why:() => `${c === "k5" ? "All five vertices are joined to each other" : "Three vertices are each joined to the other three"}. However you draw that, two edges cross.` }, [[netMini(R.N, R.P)], ...L.map(z => [netMini(z.N, z.P), "Move a vertex or two in that one, and nothing crosses."])], 4); },
  less:() => { const D = dealN(K5.N, K5.P), i = rnd(0, 9), M = dropEd(D.N, i), S = UT.flatP(M); return CH({ cat:"pl-never", key:"ls", q:"This graph is non-planar. Take out any one of its edges. Is it planar now?", pic:netSVG(D.N, D.P), pic2:S ? netSVG(M, r2P(S)) : null, why:() => `Without ${eH(D.N.E[i])} it can be drawn like this. The same works for any of the others.` }, [["Yes: now it can be drawn with no crossings"], ["No: there are still crossings in the drawing", "There are, in this drawing. Now move the vertices."], ["Only if you take out the right edge", "All ten edges are alike: every vertex is joined to all the others."]]); },
  eight:() => { const nm = ["House A", "House B", "House C", "Water", "Gas", "Power"]; return NUMQ({ cat:"pl-never", key:"eg", q:"Three houses each need a line for water, for gas and for power: nine lines. How many of the nine can you put in with none crossing?", pic:netSVG(K33.N, K33.P, { nm, H:220, top:2.6 }), calc:false, why:() => "You can put in eight. The ninth always has to cross one of the others." }, [F(8, { al:"Lines", slips:slQ(8, [[9, "Nobody has ever done all nine, and it can be proved that nobody will."], [7, "You can do one more than that."], [6, "You can do better: they can go right round the outside."]]) })], "@0@ lines"); },
  inside:() => { const N = NT("ABCDEF", "AB AC AD AE BC BD BE CD CE DE AF " + pick(["BF", "CF", "DF"])), P = ringP(5).map(p => [p[0] * .74, p[1]]).concat([[1, .12]]); return CH({ cat:"pl-never", key:"in", q:"A, B, C, D and E are all joined to each other. F is joined to two of them. Is this graph planar?", pic:netSVG(N, P), why:() => "A, B, C, D and E can never be drawn without a crossing, and adding F doesn’t change that." }, [["No: it has a non-planar graph inside it"], ["Yes: F doesn’t cross anything", "F is fine. What about the other five?"], ["Yes: F has degree 2", "F isn’t the problem. Look at the other five."]]); },
  tried:() => { const w = pick(PEOPLE), n = pick([12, 20, 30]); return CH({ cat:"pl-never", key:"tr", q:`${w} has drawn a graph in ${n} different ways, and there was a crossing every time. What does that prove?`, why:() => "To prove that it is planar, one drawing with no crossings is enough. To prove that it isn’t, you need a reason that works for every drawing." }, [["Nothing yet: the next drawing might have no crossings"], ["The graph is non-planar", `${n} drawings aren’t every drawing.`], ["The graph is planar", "One drawing with no crossings would prove that. There hasn’t been one."]]); },
  hex:() => CH({ cat:"pl-never", key:"hx", q:"Here is a hexagon with three diagonals drawn in. Is the graph planar?", pic:netSVG(HXQ.N, HXQ.P), why:() => "Each of A, C and E is joined to each of B, D and F. That is the three houses and the three services, drawn as a hexagon." }, [["No: it is the three houses again, with A, C and E joined to B, D and F"], ["Yes: move one diagonal outside the hexagon", "Then two are left inside, and they still cross. Try to move another."], ["Yes: only three edges cross", "They cross in every drawing, however you move them."]])
};
function plNever(level){ return NEV[pick(level === "spicy" ? ["hex", "tried", "inside", "less"] : ["which", "less", "eight", "inside"])](); }
/* faces */
function plFace(level){
  if(level === "medium"){ const z = tangQ(pick([5, 6]), [6, 7, 8], 1, 1, 2); if(!z) return null; const f = fOfQ(z.N.n, z.N.E.length); return NUMQ({ cat:"pl-face", key:"fx", q:"This graph is planar. Untangle it in your head, or on paper. How many faces will it have?", pic:netSVG(z.N, z.P), pic2:paintP(z.N, z.S), calc:false, why:() => `Here it is with no crossings: ${facW(f)}, with the outside.` }, [F(f, { al:"Faces", slips:slQ(f, [[f + z.c, "A crossing isn’t a vertex, so count the faces when nothing crosses."], [f - 1, OUTW], [f + 1, "One too many. Untangle it first, and then count."]]) })], "@0@ faces"); }
  const J = level === "sweet" ? [[4, 5, 0], [5, 6, 0], [5, 7, 0], [4, 4, 0], [6, 7, 0]] : [[6, 7, 1], [6, 5, 2], [7, 9, 1], [6, 8, 1], [7, 8, 2], [6, 9, 0]], [n, m, k] = pick(J), z = plG(n, m, { loose:k }); if(!z) return null; const f = fOfQ(n, m), lo = degN(z.N).filter(d => d === 1).length;
  return NUMQ({ cat:"pl-face", key:"fc", q:"How many faces does this drawing have?", pic:netSVG(z.N, z.P), pic2:paintP(z.N, z.P), calc:false, why:() => `${f === 1 ? "Nothing is closed off, so there is only the outside: 1 face." : `${cap(wordN(f - 1))} inside, and the outside: ${facW(f)}.`}${lo && f > 1 ? " A loose end closes nothing off." : ""}` }, [F(f, { al:"Faces", slips:slQ(f, [[f - 1, OUTW], [f - 1 + lo, lo > 1 ? "A loose end closes nothing off." : null], [f + lo, lo ? "A loose end closes nothing off: the same face is on both sides of it." : null], [n, "That is the number of vertices."], [m, "That is the number of edges."]].filter(x => x[1])) })], "@0@ faces");
}
function plTab(level){
  const J = level === "sweet" ? [[4, 5, 0], [5, 6, 0], [5, 7, 0]] : [[6, 7, 1], [6, 8, 1], [7, 8, 1], [7, 9, 0]], [n, m, k] = pick(J), z = plG(n, m, { loose:k }); if(!z) return null; const f = fOfQ(n, m);
  return FORMQ({ cat:"pl-tab", key:"tb", q:"Count, then work out the last line.", pic:netSVG(z.N, z.P), pic2:paintP(z.N, z.P), why:() => `${mm3(n, m, f)} = 2. That is <b>Euler’s formula</b>: it is 2 for every planar graph in one piece.` }, [rowNum(`Vertices, ${V1}`, n), rowNum(`Edges, ${E1}`, m), rowNum(`Faces, ${F1}`, f, { slips:slQ(f, [[f - 1, OUTW]]) }), rowNum(mathV(VEF1), 2, { slips:slipL(2, [[1, "Did you count the outside?"], [n + m + f, "Take the edges away."]]) })]);
}
const SUBL = (v, e, f) => `${v == null ? V1 : v} ${MINUS} ${e == null ? E1 : e} + ${f == null ? F1 : f} = 2`;
function plEul(level){
  const k = level === "sweet" ? "f" : pick(["f", "v", "e"]); for(let t = 0; t < 60; t++){ const v = rnd(4, level === "medium" ? 9 : 7), e = rnd(v, Math.min(3 * v - 6, v + 5)), f = fOfQ(v, e), n = { v, e, f }[k], z = level === "medium" ? null : plG(v, e, {}); if(level !== "medium" && !z) continue; const big = level === "medium" ? rnd(2, 5) : 1, V = v * big + (big > 1 ? 2 : 0), Fq = f + (big > 1 ? rnd(3, 12) : 0), Eq = V + Fq - 2; if(Eq > 3 * V - 6) continue; const A = { v:V, e:Eq, f:Fq }, x = A[k];
    const W = { v:"vertices", e:"edges", f:"faces" }, two = ["v", "e", "f"].filter(q => q !== k).map(q => ({ v:vtxW, e:edgW, f:facW })[q](A[q])).join(" and ");
    const o = { cat:"pl-eul", key:"eu" + k, q:`A planar graph in one piece has ${two}. How many ${W[k]} does it have?${level === "sweet" ? `<br><span class="nw">Use ${VEF1} = 2.</span>` : ""}`, calc:level === "medium", why:() => `${SUBL(k === "v" ? null : V, k === "e" ? null : Eq, k === "f" ? null : Fq)}, so ${LV(k)} = ${x}.` };
    return NUMQ(z ? mqOf("ut", { tab:5, l:LVE[level], kind:"mf", ask:k, N:z.N, P:z.P }, Object.assign(o, { start:"ans", stop:"ans", land:"see" })) : o, [F(x, { al:W[k], slips:slQ(x, k === "f" ? [[Eq - V, `${mm3(V, Eq, Eq - V)} = 0. It has to make 2.`], [x - 1, `${mm3(V, Eq, x - 1)} = 1. Count the outside as well.`], [V + Eq - 2, "Take the edges away from the vertices, not add them."]] : k === "v" ? [[Math.abs(Eq - Fq), `${mm3(Math.abs(Eq - Fq), Eq, Fq)} = 0. It has to make 2.`], [Eq + Fq - 2, "Put the numbers in, one at a time. Only the edges are taken away."]] : [[V + Fq, `${mm3(V, V + Fq, Fq)} = 0. It has to make 2.`], [V + Fq + 2, `${mm3(V, V + Fq + 2, Fq)} = ${MINUS}2. It has to make 2.`]]) })], `@0@ ${W[k]}`); } return null;
}
/* one more edge */
function plAdd(level){
  for(let t = 0; t < 200; t++){ const z = plG(5, 6, {}); if(!z) continue; const { N, P } = z, two = Math.random() < .55; let M, Q2, e; if(two){ const g = gapsQ(N).filter(x => { const X = plusEd(N, x); return !crossN(X, P) && !UT.onL({ n:N.n, E:[x] }, P, .12).length; }); if(!g.length) continue; e = pick(g); M = plusEd(N, e); Q2 = P; }
    else { const d = degN(N), v = upTo(5).find(x => d[x] === 1); if(v == null) continue; M = N; Q2 = P; e = N.E.find(x => x.includes(v)); }
    const ei = M.E.findIndex(x => x[0] === e[0] && x[1] === e[1]), v1 = M.n, e1 = M.E.length, f1q = fOfQ(v1, e1), pic = netSVG(M, Q2, { ed:i => i === ei ? "7 6" : "", ec:i => i === ei ? NCOL.pick : null, vc:v => !two && degN(M)[v] === 1 && e.includes(v) ? { s:NCOL.pick, f:"#ede9fe" } : null }), pic2 = paintP(M, Q2, { ec:i => i === ei ? NCOL.pick : null }), q1 = two ? `The new edge joins two vertices that were there already.` : `The new edge goes to a new vertex, ${LTR[upTo(5).find(x => degN(N)[x] === 1)]}.`;
    if(level === "sweet") return CH({ cat:"pl-add", key:"ad" + two, q:`${q1} What does it change?`, pic, pic2, why:() => two ? `One more edge, and it closes off one more face. ${mathV(VEF1)} is still 2.` : `One more edge and one more vertex. Nothing new is closed off. ${mathV(VEF1)} is still 2.` }, two ? [["One more edge and one more face"], ["One more edge and one more vertex", "Both of its vertices were there before."], ["Only one more edge", "Look at the region that it cuts in two."]] : [["One more edge and one more vertex"], ["One more edge and one more face", "It is a loose end. What does it close off?"], ["Only one more edge", "There is a new vertex at the end of it."]]);
    const A = [["u", "Up 1"], ["s", "The same"]], row = (lab, up, why) => ({ lab, opts:A, ans:up ? "u" : "s", whys:{ u:why, s:why } }); return FORMQ({ cat:"pl-add", key:"af" + two, q:`${q1} What does it do to each of these?`, pic, pic2, why:() => two ? "An edge between two vertices that are there closes off a new face. The edge takes 1 away, and the face puts it back." : "An edge to a new vertex closes nothing off. The edge takes 1 away, and the vertex puts it back." }, [row(`The vertices, ${V1}`, !two, two ? "Both of its vertices were there before." : "There is a new vertex at the end."), row(`The edges, ${E1}`, true, "There is a new edge."), row(`The faces, ${F1}`, two, two ? "It cuts a region in two." : "The same face is on both sides of a loose end."), row(mathV(VEF1), false, "Up 1 for one of them, and down 1 for the edge.")]); } return null;
}
/* could there be one? */
function plCould(level){
  for(let t = 0; t < 200; t++){ const v = rnd(5, level === "spicy" ? 14 : 9), e = rnd(v + 1, Math.min(3 * v - 6, v + 7)), f0 = fOfQ(v, e), yes = Math.random() < .42, d = pick([-1, 1, -2, 2]), f = yes ? f0 : f0 + d; if(f < 2) continue; const tot = v - e + f, T = tot < 0 ? MINUS + -tot : String(tot), odd = yes ? null : tot;
    return CH({ cat:"pl-could", key:"cd" + yes, q:`Could you draw a graph in one piece with ${vtxW(v)}, ${edgW(e)} and ${facW(f)}, and no edges crossing?`, why:() => yes ? `${mm3(v, e, f)} = 2, and there are few enough edges to fit.` : `${mm3(v, e, f)} = ${T}. With ${vtxW(v)} and ${edgW(e)} there have to be ${facW(f0)}.` }, yes ? [[mathV(`Yes: ${mm3(v, e, f)} = 2`)], [`No: there are more edges than vertices`, "Plenty of planar graphs have more edges than vertices. Try Euler’s formula."], [mathV(`No: ${mm3(v, e, f - 1)} = 1`), "Don’t take the outside away: it is one of the faces already."]] : [[mathV(`No: ${mm3(v, e, f)} = ${T}`)], ["Yes, if you draw it carefully", "However you draw it, Euler’s formula has to make 2."], [tot === 1 ? "Yes: 1, and 1 more for the outside" : "Yes: there are more edges than vertices", tot === 1 ? "The outside is one of the faces already." : "That isn’t enough. Try Euler’s formula."]]); void odd; } return null;
}
/* make one */
const noX = (N, P) => { const c = crossN(N, P); if(c) return { invalid:`${c === 1 ? "Two edges cross" : `There are ${c} crossings`}. Move a vertex, or take an edge out.` }; const z = UT.onL(N, P, .035)[0]; return z ? { invalid:`${LTR[z[0]]} is sitting on an edge. Move it a little.` } : null; };
const lone1 = N => { const p = piecesN(N); return p.c > 1 ? `It is in ${wordN(p.c)} pieces. Every vertex has to be part of it.` : null; };
const liveF = (N, P) => { const c = crossN(N, P), m = N.E.length; return m ? `${edgW(m)}${c ? `, and ${c === 1 ? "1 crossing" : `${c} crossings`}` : ""}. Click an edge to take it out.` : "Click two vertices to join them."; };
const gFit = (n, m, ok) => { let thin = 0; for(let t = 0; t < 500; t++){ const N = netR(n, m, 5, ok); if(!N || !UT.isPlanar(N)) continue; const P = UT.flatP(N); if(P && UT.cleanP(N, P) && (fatP(N, P) || ++thin > 5)) return { N, P:r2P(P) }; } return null; };
const BLD = {
  vf:(v, f) => { const m = v + f - 2, S = gFit(v, m); return S && { n:v, q:`Draw a graph in one piece with ${facW(f)} and no edges crossing. Use all ${wordN(v)} vertices.`, S, w:() => `Euler’s formula says how many edges: ${mm3(v, E1, f)} = 2, so ${E1} = ${m}. Then any one with no crossings will do.`, chk:N => { const g = fOfQ(N.n, N.E.length); return g === f ? true : `That has ${facW(g)}, with the outside.`; } }; },
  d3:() => { const S = gFit(6, 9, N => degN(N).every(d => d === 3)); return S && { n:6, q:"Every vertex has to have degree 3, with no edges crossing. Draw one, in one piece.", S, w:() => "Six vertices of degree 3 need 6 × 3 ÷ 2 = 9 edges. A triangular prism, looked at through one end, is one.", chk:N => { const d = degN(N), v = d.findIndex(x => x !== 3); return v < 0 ? true : `${LTR[v]} has degree ${d[v]}.`; } }; },
  loose:(v, f) => { const m = v + f - 2, S = gFit(v, m, N => degN(N).includes(1)); return S && { n:v, q:`Draw a graph in one piece with ${facW(f)}, a vertex of degree 1, and no edges crossing. Use all ${wordN(v)} vertices.`, S, w:() => `It needs ${edgW(m)}, because ${mm3(v, m, f)} = 2. One vertex is a loose end.`, chk:N => { const g = fOfQ(N.n, N.E.length); return g !== f ? `That has ${facW(g)}, with the outside.` : degN(N).includes(1) ? true : "No vertex has degree 1."; } }; },
  tree:() => { const v = pick([5, 6]), S = gFit(v, v - 1); return S && { n:v, q:`Draw a graph in one piece that has only 1 face. Use all ${wordN(v)} vertices.`, S, w:() => `The outside is a face, so nothing may be closed off. That takes ${edgW(v - 1)}.`, chk:N => { const g = fOfQ(N.n, N.E.length); return g === 1 ? true : `That has ${facW(g)}: something is closed off.`; } }; }
};
function plBuild(level){
  const z = level === "mild" ? pick([() => BLD.vf(4, 3), () => BLD.vf(5, 3), () => BLD.tree(), () => BLD.vf(5, 4)])() : level === "medium" ? pick([() => BLD.vf(5, 4), () => BLD.vf(6, 4), () => BLD.loose(5, 3), () => BLD.vf(4, 4), () => BLD.vf(6, 5)])() : pick([() => BLD.vf(5, 5), () => BLD.d3(), () => BLD.loose(6, 4), () => BLD.vf(6, 6), () => BLD.vf(4, 4)])(); if(!z) return null;
  return NETQ({ cat:"pl-build", key:"bd" + z.q.length, q:z.q, why:z.w }, { mode:"join", N:{ n:z.n, E:[] }, P:ringQ(z.n), H:252, canMove:true, live:liveF, sol:{ N:z.S.N, P:z.S.P }, chk:(N, P) => noX(N, P) || lone1(N) || z.chk(N) });
}
/* from the degrees */
const DGQ = [["cube", 8, 3], ["octa", 6, 4], ["tri", 6, 3], ["pent", 10, 3], ["dode", 20, 3], [null, 4, 3], [null, 12, 3], [null, 12, 5], [null, 9, 4], [null, 14, 3]];
function plDeg(level){
  if(level === "spicy"){ if(Math.random() < .5){ const f = pick([5, 6, 7, 8, 9, 12]), v = 2 * f - 4, e = 3 * f - 6; return FORMQ({ cat:"pl-deg", key:"dr", q:`A planar graph in one piece has ${facW(f)}, and every vertex has degree 3. Let there be ${V1} vertices.`, why:() => `The degrees add to 3${V1}, so ${E1} = 3${V1} ÷ 2. Then ${V1} ${MINUS} 1.5${V1} + ${f} = 2, so 0.5${V1} = ${f - 2}, and ${V1} = ${v}.` }, [rowPick("How many edges are there?", [[mathV(`3${V1} ÷ 2`)], [mathV(`3${V1}`), "That is the number of edge ends. Every edge has two."], [mathV(`${V1} + 3`), `Each of the ${V1} vertices has 3 edge ends. That isn’t adding.`]]), rowNum("How many vertices are there?", v, { slips:slQ(v, [[e, "That is the number of edges."], [f - 2, `That is half of ${V1}.`]]) })]); }
    return NUMQ(mqOf("ut", { tab:5, l:"spicy", kind:"deg", id:"soccer" }, { cat:"pl-deg", key:"ds", after:true, start:"e", stop:"f", land:"see", q:"A soccer ball has 60 corners, and 3 seams meet at each one. How many panels does it have?", calc:true, why:() => `There are 60 × 3 ÷ 2 = 90 seams. ${mm3(60, 90, F1)} = 2, so ${F1} = 32.` }), [F(32, { al:"Panels", slips:slQ(32, [[30, `${mm3(60, 90, 30)} = 0. It has to make 2.`], [122, "180 counts the ends of the seams. Each seam has two."], [31, "Every panel is a face here, and there is no other outside."], [20, "That is how many are white. There are black ones too."]]) })], "@0@ panels"); }
  const [id, v, d] = pick(DGQ), e = v * d / 2, f = fOfQ(v, e), o = { cat:"pl-deg", key:"dg" + v + d, q:`A planar graph in one piece has ${wordN(v)} vertices, and each of them has degree ${d}.`, calc:true, why:() => `${E1} = ${v} × ${d} ÷ 2 = ${e}. Then ${mm3(v, e, F1)} = 2, so ${F1} = ${f}.` };
  return FORMQ(id ? mqOf("ut", { tab:5, l:"med", kind:"deg", id }, Object.assign(o, { start:"e", stop:"f", land:"see", help:["e"] })) : o, [rowNum("How many edges?", e, { slips:slQ(e, [[v * d, "That is the number of edge ends. Every edge has two."], [v + d, `Each of the ${v} vertices has ${d}. That isn’t adding.`]]) }), rowNum("How many faces?", f, { slips:slQ(f, [[e - v, `${mm3(v, e, e - v)} = 0. It has to make 2.`], [f - 1, OUTW]]) })]);
}
/* solids */
const SLN = { cube:["a cube", 0], tri:["a triangular prism", 0], sqp:["a square pyramid", 0], tetra:["a triangular pyramid", 0], pent:["a pentagonal prism", 1], penp:["a pentagonal pyramid", 1], hex:["a hexagonal prism", 1], octa:["an octahedron", 1] };
const solPic = id => ePic("ut", { tab:5, l:"med", kind:"sol", id }, "card", { W:400, H:250, u:13, pad:2, aria:`A drawing of ${SLN[id][0]}` });
const flatSol = (id, o) => { const s = UT.SOL[id], P = UT.solP(id, 1, { x:0, y:0, w:1, h:1 }); return netMini(s.N, P, Object.assign({ nm:null, name:`${SLN[id][0]} seen through one face` }, o || {})); };
function plSol(level){
  const id = pick(Object.keys(SLN).filter(k => level !== "sweet" || !SLN[k][1])), s = UT.SOL[id], v = s.V.length, e = s.N.E.length, f = s.F.length, nm = SLN[id][0];
  if(level !== "sweet" && Math.random() < .4){ const L = shuffle(Object.keys(SLN).filter(k => k !== id && k !== "octa" && (UT.SOL[k].V.length !== v || UT.SOL[k].N.E.length !== e))).slice(0, 2); if(id === "octa") return null; return CH({ cat:"pl-sol", key:"sf" + id, q:`Put your eye close to one face of ${nm}, and look at its edges through that face. Which drawing do you get?`, pic:solPic(id), why:() => `It has ${vtxW(v)}, ${edgW(e)} and ${facW(f)}. The face you look through is the outside.` }, [[flatSol(id)], ...L.map(k => [flatSol(k), `That one has ${vtxW(UT.SOL[k].V.length)} and ${edgW(UT.SOL[k].N.E.length)}. How many does ${nm} have?`])]); }
  return FORMQ(mqOf("ut", { tab:5, l:"med", kind:"sol", id }, { cat:"pl-sol", key:"sl" + id, start:"is", stop:"cnt", land:"chk", help:["is", "out"], q:`Count the parts of ${nm}. Then work out the last line.`, pic:solPic(id), same:false, why:() => `${mm3(v, e, f)} = 2. The edges of a solid like this can be drawn flat, so Euler’s formula works for it too.` }), [rowNum(`Vertices, ${V1}`, v, { slips:slQ(v, [[e, "Those are the edges. The vertices are the corners."]]) }), rowNum(`Edges, ${E1}`, e, { slips:slQ(e, [[v, "Those are the corners."]]) }), rowNum(`Faces, ${F1}`, f, { slips:slQ(f, [[f - 1, "Did you count the one at the back, and the one underneath?"], [f + 1, "One too many: the outside of the drawing is one of the faces of the solid."]]) }), rowNum(mathV(VEF1), 2, { slips:slipL(2, [[v + e + f, "Take the edges away."]]) })]);
}
/* two pieces */
function twoPl(){ for(let t = 0; t < 300; t++){ const A = plG(...pick([[3, 3], [4, 5], [4, 4]]), {}), B = plG(...pick([[3, 3], [3, 2], [4, 4]]), {}); if(!A || !B) continue; const a = A.N.n, N = { n:a + B.N.n, E:A.N.E.concat(B.N.E.map(e => [e[0] + a, e[1] + a])) }, P = r2P(A.P.map(p => [p[0] * .42, p[1]]).concat(B.P.map(p => [.58 + p[0] * .42, p[1]]))); if(!UT.cleanP(N, P) || !fatP(N, P)) continue; const J = []; for(let x = 0; x < a; x++) for(let y = a; y < N.n; y++){ const M = plusEd(N, [x, y]); if(!crossN(M, P) && !UT.onL({ n:N.n, E:[[x, y]] }, P, .12).length) J.push([Math.hypot(P[x][0] - P[y][0], P[x][1] - P[y][1]), [x, y]]); } if(!J.length) continue; J.sort((p, q) => p[0] - q[0]); return { N, P, j:J[0][1] }; } return null; }
function plTwo(level){
  if(level === "spicy"){ const c = pick([2, 3, 3]), v = rnd(3 * c + 1, 3 * c + 5), e = v - c + rnd(1, 4), f = fOfQ(v, e, c); if(Math.random() < .5) return NUMQ({ cat:"pl-two", key:"t3", q:`A planar graph is in ${wordN(c)} pieces, drawn with no crossings. It has ${vtxW(v)} and ${edgW(e)}. How many faces are there?`, calc:false, why:() => `Join the pieces with ${wordN(c - 1)} more ${c === 2 ? "edge" : "edges"}. That closes nothing off, and now it is in one piece: ${mm3(v, e + c - 1, F1)} = 2, so ${F1} = ${f}.` }, [F(f, { al:"Faces", slips:slQ(f, [[fOfQ(v, e), "That uses the formula for one piece."], [f - 1, OUTW], [f + c - 1, "The pieces all share the same outside."]]) })], "@0@ faces");
    const v2 = rnd(8, 14), c2 = pick([2, 3, 4]), e2 = v2 - c2; return NUMQ({ cat:"pl-two", key:"t4", q:`A graph has ${vtxW(v2)} and ${edgW(e2)}, and nothing is closed off: there is only 1 face. How many pieces is it in?`, calc:false, why:() => `In one piece, ${mm3(v2, e2, 1)} would be 2. It is ${v2 - e2 + 1}, and each extra piece adds 1. So there are ${c2} pieces.` }, [F(c2, { al:"Pieces", slips:slQ(c2, [[1, `${mm3(v2, e2, 1)} = ${v2 - e2 + 1}. In one piece it would be 2.`], [c2 + 1, `That is ${mathV(VEF1)}. For one piece it is 2.`], [c2 - 1, "That is how many extra pieces there are."]]) })], "@0@ pieces"); }
  const z = twoPl(); if(!z) return null; const v = z.N.n, e = z.N.E.length, f = fOfQ(v, e, 2); return FORMQ(mqOf("ut", { tab:4, l:"spicy", kind:"tw", N:z.N, P:z.P, j:z.j }, { cat:"pl-two", key:"tw", start:"cnt", stop:"tot", land:"why", help:["cnt"], q:"This graph is in two pieces. Count, then work out the last line.", pic:netSVG(z.N, z.P), same:true, why:() => `There are ${facW(f)}, because both pieces share one outside. ${mm3(v, e, f)} = 3. Euler’s formula gives 2 only when the graph is in one piece.` }), [rowNum(`Vertices, ${V1}`, v), rowNum(`Edges, ${E1}`, e), rowNum(`Faces, ${F1}`, f, { slips:slQ(f, [[f + 1, "The outside is one face. Both pieces share it."], [f - 1, OUTW]]) }), rowNum(mathV(VEF1), 3, { slips:slipL(3, [[2, "That is what it makes for one piece. Work it out."]]) })]);
}
/* around us: a region is a face, and the outside isn't a paddock */
const RGC = [
  ["A farm has {v} corner posts and {e} straight fences, all joined up. No fences cross.", "How many paddocks are there?", "paddocks", "paddock", "The outside isn’t a paddock."],
  ["A stained glass window has {v} joints and {e} strips of lead, all joined up.", "How many pieces of glass are there?", "pieces of glass", "piece of glass", "The outside isn’t a piece of glass."],
  ["A playground has {v} posts and {e} ropes between them, all joined up. No ropes cross.", "How many spaces are closed in by ropes?", "spaces", "space", "The outside isn’t closed in."],
  ["The paths in a park meet at {v} places. There are {e} paths, all joined up, and none cross.", "How many patches of grass have paths all the way round them?", "patches", "patch", "The outside doesn’t have paths all round it."]
];
const YNC = [
  { q:"A chip on one side of a circuit board has 5 parts. Each part needs its own track to each of the others, and tracks can’t cross. Can it be done?", L:[["No: five vertices, all joined, is a non-planar graph"], ["Yes: there are only 10 tracks", "It isn’t how many there are. Can they be drawn with no crossings?"], ["Yes, if the parts are far enough apart", "Moving the parts never gets rid of the last crossing."]], w:"Some tracks have to go on the other side of the board. That is why real boards have more than one layer." },
  { q:"Four towns each want a road to each of the others: six roads. Can the roads be built with no bridges and no crossroads?", L:[["Yes: put one town in the middle of the other three"], ["No: two of the roads always cross", "They cross in a square. Move one town into the middle."], ["No: it would take more than six roads", "4 × 3 ÷ 2 = 6. There are enough."]], w:"Four vertices, all joined, is a planar graph." },
  { q:"Five towns each want a road to each of the others. No road may cross another one, except by a bridge. How many bridges do they need?", L:[["1"], ["0", "Five vertices, all joined, can’t be drawn with no crossings."], ["5", "That is how many crossings there are in a pentagon with all its diagonals. You can do better."]], w:"Nine of the ten roads can be built with no crossings. The last one needs a bridge." },
  { q:"A train map is drawn so that no lines cross. What does that tell you about the network?", L:[["It is planar"], ["No trains ever meet", "Trains can still meet at the stations."], ["It has a circuit", "It might not. A single line has no crossings either."]], w:"Planar means that it can be drawn with no crossings, and the map is a drawing like that." }
];
function plCtx(level){
  if(Math.random() < (level === "spicy" ? .5 : .3)){ const z = pick(YNC); return CH({ cat:"pl-ctx", key:"cy" + z.q.slice(2, 12), q:z.q, why:() => z.w }, z.L); }
  const C = pick(RGC), r = rnd(3, 9), v = rnd(r + 2, r + 6), f = r + 1, e = v + f - 2, back = level === "spicy" && Math.random() < .6; if(e > 3 * v - 6) return null;
  if(back) return NUMQ({ cat:"pl-ctx", key:"cb", q:`A farmer has ${v} corner posts and wants ${wordN(r)} paddocks. The fences are straight, all joined up, and don’t cross. How many fences does it take?`, calc:false, why:() => `${cap(wordN(r))} paddocks and the outside make ${f} faces. ${mm3(v, E1, f)} = 2, so ${E1} = ${e}.` }, [F(e, { al:"Fences", slips:slQ(e, [[e - 1, "The outside is a face as well."], [v + f, `${mm3(v, v + f, f)} = 0. It has to make 2.`]]) })], "@0@ fences");
  return NUMQ({ cat:"pl-ctx", key:"cr" + C[3], q:`${C[0].replace("{v}", v).replace("{e}", e)} ${C[1]}`, calc:false, why:() => `${mm3(v, e, F1)} = 2, so ${F1} = ${f}. One of those faces is the outside, so there are ${r} ${C[2]}.` }, [F(r, { al:C[2], slips:slQ(r, [[f, C[4]], [e - v, `${mm3(v, e, e - v)} = 0. Euler’s formula makes 2.`]]) })], `@0@ ${C[2]}`);
}
/* with letters */
const ALG = [
  () => { const v = rnd(6, 11), f = v + 2; return { k:"a1", q:`A planar graph in one piece has ${facW(f)} and twice as many edges as vertices. How many vertices does it have?`, n:v, u:"vertices", s:[[2 * v, "That is the number of edges."], [f, `Put 2${V1} in for ${E1}: ${V1} ${MINUS} 2${V1} + ${f} = 2.`], [f + 2, `${V1} ${MINUS} 2${V1} + ${f} = 2 gives ${MINUS}${V1} = 2 ${MINUS} ${f}.`]], w:`${E1} = 2${V1}, so ${V1} ${MINUS} 2${V1} + ${f} = 2, and ${V1} = ${v}.` }; },
  () => { const f = rnd(4, 9), d = f - 2; return { k:"a2", q:`A planar graph in one piece has ${wordN(d)} more edges than vertices. How many faces does it have?`, n:f, u:"faces", s:[[d, `${V1} ${MINUS} ${E1} is ${MINUS}${d}, and it still has to make 2.`], [f - 1, OUTW]], w:`${V1} ${MINUS} ${E1} = ${MINUS}${d}, so ${MINUS}${d} + ${F1} = 2, and ${F1} = ${f}. You don’t need to know how many vertices there are.` }; },
  () => { const v = rnd(4, 10), e = 2 * v - 2; return { k:"a3", q:`A planar graph in one piece has the same number of faces as vertices, and ${edgW(e)}. How many vertices does it have?`, n:v, u:"vertices", s:[[v - 1, `${mm3(v - 1, e, v - 1)} = 0. It has to make 2.`], [e + 2, "That is the vertices and the faces together."]], w:`${F1} = ${V1}, so ${V1} ${MINUS} ${e} + ${V1} = 2. Then 2${V1} = ${e + 2}, and ${V1} = ${v}.` }; },
  () => { const v = rnd(5, 9), e = 3 * v - 6, f = 2 * v - 4; return { k:"a4", q:`In a planar graph in one piece, there are ${vtxW(v)} and every face is a triangle, even the outside. So 3${F1} = 2${E1}. How many faces are there?`, n:f, u:"faces", s:[[e, "That is the number of edges."], [f / 2, `${E1} = 1.5${F1}. Put that in: ${V1} ${MINUS} 0.5${F1} = 2.`]], w:`${E1} = 1.5${F1}, so ${v} ${MINUS} 1.5${F1} + ${F1} = 2. Then 0.5${F1} = ${v - 2}, and ${F1} = ${f}.` }; }
];
function plAlg(){ const z = pick(ALG)(); return NUMQ({ cat:"pl-alg", key:z.k, q:z.q, calc:true, why:() => z.w }, [F(z.n, { al:z.u, slips:slQ(z.n, z.s) })], `@0@ ${z.u}`); }
/* the proof, with gaps */
function plProof(){
  const h = Math.random() < .6, v = h ? 6 : 5, e = h ? 9 : 10, f = fOfQ(v, e), g = h ? 4 : 3;
  return FORMQ(mqOf("ut", { tab:2, l:h ? "med" : "spicy", kind:"pf", id:h ? "u33" : "k5" }, { cat:"pl-proof", key:"pf" + h, after:true, start:"cnt", stop:"cmp", land:"so", q:`${h ? "Three houses, each joined to three services" : "Five towns, each joined to all the others"}: ${v} vertices and ${e} edges. Suppose that it could be drawn with no crossings.`, why:() => `${cap(wordN(f))} faces with at least ${g} sides each need ${f * g} sides, and ${e} edges have only ${2 * e}. So no drawing without a crossing is possible.` }),
    [rowNum("How many faces would there be?", f, { slips:slQ(f, [[e - v, `${mm3(v, e, e - v)} = 0. It has to make 2.`]]) }), rowNum(h ? "Going round a face, you go house, service, house, service. Fewest edges round a face?" : "Fewest edges round a face?", g, { slips:slQ(g, h ? [[3, "After three edges you are at the wrong kind of place to close it."], [2, "Two edges between the same two places? There is only one."]] : [[4, "Three towns, all joined, close off a face."], [2, "Two edges between the same two towns? There is only one."]]) }), rowNum("So the faces need at least this many sides:", f * g, { slips:slQ(f * g, [[f + g, "Each face needs that many. Multiply."]]) }), rowNum(`The ${e} edges have two sides each. How many sides is that?`, 2 * e), rowPick("What does that show?", [["It can’t be drawn"], ["It has to be bigger", "The sizes make no difference."], ["One face is empty", "Every face needs edges round it."]])]);
}
/* somebody has it wrong */
const MIS_PL = {
  cross:() => { const z = tangQ(5, [6, 7], 1, 1, 2); return { q:"Two edges cross, so this graph isn’t planar.", pic:z ? netSVG(z.N, z.P) : "", L:[["Another drawing of the same graph might have no crossings"], ["Edges are allowed to cross in a planar graph", "Planar means that it can be drawn so that they don’t."], ["Where they cross is a vertex", "There is no vertex there."]], w:"Planar is about whether the graph can be drawn with no crossings. This one can." }; },
  out:() => { const [n, m] = pick([[4, 5], [5, 7], [5, 6]]), z = plG(n, m, { loose:0 }), f = fOfQ(n, m); return z ? { q:`I can see ${wordN(f - 1)} regions, so there are ${facW(f - 1)}.`, pic:netSVG(z.N, z.P), L:[["The outside is a face too"], ["A face has to be a triangle", "A face can have any number of sides."], ["You count the corners, not the regions", "The corners are the vertices."]], w:`With the outside there are ${facW(f)}, and ${mm3(n, m, f)} = 2.` } : MIS_PL.cross(); },
  try:() => ({ q:"Five towns, all joined to each other, must be planar. I just haven’t found the right drawing yet.", L:[["It can be proved that every drawing has a crossing"], ["The towns are too close together", "Moving them never gets rid of the last crossing."], ["You have to use curved edges", "Curved edges don’t help either."]], w:"It would have 7 faces with at least 3 sides each: 21 sides. Ten edges have only 20." }),
  loose:() => ({ q:"This graph has 3 vertices and 2 edges, all in one line. So it has 0 faces, because nothing is closed off.", L:[["There is always the outside, so it has 1 face"], ["It has 2 faces, one on each side of the line", "You can get from one side to the other round the end."], ["It has 3 faces, one for each vertex", "Faces are regions, not vertices."]], w:`${mm3(3, 2, 1)} = 2.` }),
  two:() => ({ q:"I got 7 − 7 + 3 = 3, so I must have counted wrong.", L:[["The graph might be in two pieces"], ["Euler’s formula makes 3 if there is a loose end", "A loose end adds one vertex and one edge, so it changes nothing."], ["The outside should be left out", "The outside always counts."]], w:"It is 2 for one piece. Each extra piece adds 1, because the pieces share the outside." }),
  xv:() => ({ q:"I counted the crossing as a vertex when I used Euler’s formula.", L:[["A crossing isn’t a vertex, so untangle it first"], ["That is the right thing to do", "Then you have counted a vertex that isn’t in the graph."], ["Crossings count as edges", "They aren’t edges either."]], w:"The formula is for a drawing with no crossings. Untangle it, and then count." }),
  sub:() => ({ q:"If a graph has fewer edges than another one, it has more chance of being planar. So this one, with 9 edges, must be.", L:[["The three houses have 9 edges, and they are non-planar"], ["9 edges is always too many", "Some graphs with 9 edges are planar: a triangular prism, for example."], ["Only the number of vertices matters", "What matters is how they are joined."]], w:"Counting the edges isn’t enough. Look at what is joined to what." })
};
const plMis = misQ("pl-mis", MIS_PL, { sweet:["cross", "out", "loose"], mild:["cross", "out", "loose", "try"], medium:["try", "two", "xv", "out"], spicy:["two", "sub", "xv", "try"] });
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The levels change
   HOW YOU KNOW, not how big the picture is: Sweet, try it; Mild, count
   it; Medium, say so before you try; Spicy, make one, or say why it can't
   be done.
   ===================================================================== */
const PLANS_Q = {};
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof nwWhat === "function") PLANS_Q.nw = {
  sweet:[nwWhat, nwCount, nwDeg, nwTap, nwList, nwMake, nwWord, nwCut, nwSame, nwMis],
  mild:[nwWhat, nwCount, nwDeg, nwMap, nwTap, nwSum, nwMake, nwSame, nwCut, nwMis],
  medium:[nwWhat, nwDeg, nwSum, nwCan, nwMatch, nwMake, nwTab, ANY(nwMap, nwAll), nwCut, nwMis],
  spicy:[nwWhat, nwSum, nwMake, nwSame, nwMatch, nwAll, ANY(nwCut, nwTap), ANY(nwTab, nwDeg), nwMap, nwMis]
};
if(typeof tbCon === "function") PLANS_Q.tb = {
  sweet:[tbCon, tbSeq, tbThree, tbMake, tbTrace, tbOdd, tbCut, tbKon, tbTrue, tbMis],
  mild:[tbCon, tbThree, tbName, tbMake, tbOdd, tbCan, tbTrace, tbStart, tbKon, tbMis],
  medium:[tbCut, tbName, tbMake, tbCan, tbDeg, tbStart, tbTrace, tbJoin, ANY(tbCtx, tbTrue), tbMis],
  spicy:[tbMake, tbFix, tbDeg, tbName, tbLeast, tbTrace, tbCtx, tbKon, tbTrue, tbMis]
};
if(typeof plIs === "function") PLANS_Q.pl = {
  sweet:[plCross, plIs, plUnt, plFace, plPick, plTab, plEul, plAdd, plSol, plMis],
  mild:[plIs, plUnt, plFace, plPick, plTab, plEul, plAdd, plBuild, plSol, plMis],
  medium:[plOne, plNever, plFace, plEul, plCould, plBuild, plDeg, plTwo, plCtx, plMis],
  spicy:[plNever, plProof, plBuild, plDeg, plCould, plTwo, plCtx, plAlg, plOne, plMis]
};
if(typeof mxProb === "function") PLANS_Q.mx = { sweet:[mxProb, mxMean, mxPrism], mild:[mxMean, mxProb, mxPrism], medium:[mxEq, mxProb, mxRate, mxPrism], spicy:[mxEq, mxPrism, mxSubj, mxProb] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["nw", "tb", "mx", "pl", "nw", "tb", "mx", "pl", "tb", "pl"], mild:["nw", "mx", "tb", "pl", "nw", "mx", "tb", "pl", "tb", "pl"], medium:["mx", "nw", "tb", "pl", "mx", "tb", "pl", "nw", "mx", "pl"], spicy:["mx", "tb", "pl", "nw", "mx", "pl", "tb", "mx", "nw", "pl"] };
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "") + "|" + (it.steps[0].N0 ? JSON.stringify(it.steps[0].N0.E) : "") + "|" + (it.pic || "").length;
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__NTQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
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
const DROPS = new Set(["live", "try", "make", "tan", "guess"]);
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
  if(s.t === "net") return markNet(it, s);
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
  if(s.t === "net") return netHTML(it, s);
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "net" ? " isPlot" : ""}${s.t === "net" ? " isNet" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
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
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
  if(s.t === "net" && !isDone(s)) bindNet(s);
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
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "nw-what":"What it stands for", "nw-count":"Count vertices and edges", "nw-deg":"The degree of a vertex", "nw-tap":"Find vertices by degree", "nw-sum":"Degrees and the number of edges", "nw-can":"Could there be one? (degrees)", "nw-list":"From a list to a picture", "nw-same":"Are they the same network?", "nw-match":"Match two drawings", "nw-make":"Draw a network", "nw-cut":"Who is cut off?", "nw-map":"From a map to a network", "nw-tab":"From a table to a network", "nw-all":"Everyone with everyone", "nw-word":"Vertex, edge or degree?", "nw-mis":"Spot the mistake (networks)",
  "tb-con":"Is it connected?", "tb-cut":"The edge that breaks it", "tb-join":"Join the pieces", "tb-seq":"Follow a walk", "tb-three":"Three questions about a walk", "tb-name":"Name the walk", "tb-make":"Make a walk", "tb-odd":"Find the odd vertices", "tb-can":"Can every edge be used once?", "tb-start":"Where to start", "tb-trace":"Trace every edge once", "tb-deg":"From the degrees alone", "tb-fix":"One new edge", "tb-kon":"The bridges of Königsberg", "tb-ctx":"Trails around us", "tb-least":"The fewest streets to do twice", "tb-true":"Always true?", "tb-mis":"Spot the mistake (trails)",
  "pl-cross":"Count the crossings", "pl-is":"Is it planar?", "pl-unt":"Untangle it", "pl-one":"Untangle it in one move", "pl-pick":"The same graph, untangled", "pl-never":"Never planar", "pl-face":"Count the faces", "pl-tab":"Vertices, edges and faces", "pl-eul":"Use Euler’s formula", "pl-add":"One new edge: what changes?", "pl-could":"Could there be one? (faces)", "pl-build":"Draw one to fit", "pl-deg":"From degrees to faces", "pl-sol":"Solids as graphs", "pl-two":"In two pieces", "pl-ctx":"Regions around us", "pl-alg":"Euler’s formula with algebra", "pl-proof":"Finish the proof", "pl-mis":"Spot the mistake (planar graphs)",
  "mx-prob":"Networks and chance", "mx-mean":"Networks and averages", "mx-prism":"Networks and solids", "mx-eq":"Networks and equations", "mx-rate":"Networks and rates", "mx-subj":"Change the subject"
};
const DESC = {
  nw:{ sweet:"Count vertices and edges, find a degree, and draw a network from a list. Click on the network itself.",
    mild:"Maps, double edges, a story to draw, and who is cut off when one place closes.",
    medium:"Loops, a missing degree, and which vertex is which in another drawing. The steps on request.",
    spicy:"Make one to fit, and two networks with the same degrees that may not be the same. The steps come only after you check." },
  tb:{ sweet:"Walk along the edges, trace a shape without lifting your pen, and find the odd vertices.",
    mild:"Name the walks, and say whether every edge can be used once.",
    medium:"Say so before you trace it, from a picture or from the degrees alone. The steps on request.",
    spicy:"A trail that isn’t a path, one new edge, and a street sweeper that has to come home. The steps come only after you check." },
  pl:{ sweet:"Drag the vertices until nothing crosses, count the faces, and see that v − e + f is 2.",
    mild:"More to untangle, loose ends, and find the missing number.",
    medium:"One move only, faces from the degrees, and graphs that can never be drawn. The steps on request.",
    spicy:"Finish the proof about the three houses, and draw one to fit. The steps come only after you check." },
  mix:{ sweet:"All three papers, with chance and averages joined in.",
    mild:"The same mix, with more to name and more to untangle.",
    medium:"All three papers, with equations, rates and solids. The steps on request.",
    spicy:"The hardest of each. The steps come only after you check." }
};
const SUB = { nw:"Ten questions on networks: vertices, edges and degree. Only the joins matter.", tb:"Ten questions on walks, trails and circuits, and the bridges of Königsberg.", pl:"Ten questions on planar graphs, their faces and Euler’s formula.", mix:"Ten questions from all three papers, and some from earlier topics." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.networksQuiz.calc";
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
    tool:CFG.tool, topic:"measurement-space", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__NTQ__ = { NX, EB, netGeo, netO, wayV, endOfW, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
