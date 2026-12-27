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
ENG.oj = (function(HOOK){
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
     ONLY THE JOINS MATTER: settings
     ===================================================================== */
  const STORE = "mmt.onlyTheJoins.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Map to network", 2:"Dots and lines", 3:"Count the ends", 4:"Same network?", 5:"Make one" };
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


  /* ================= relate/bridges.js: maps that turn into networks (the Networks series) =================
     After net.js. A map is drawn on a sheet W across and H down (100 by 62 for all of these). Land (or a room) shrinks to a dot and a bridge (or a door) becomes a line, as m goes from 0 (the map) to 1 (the network).
       MAPS[key] = { k:"br" bridges or "rm" rooms and doors, nm its name, land:[{ n the letter, w what it is in words, p the corners, at where the letter stands on the map, dot where its vertex goes }],
                     br:[[a, b, x1, y1, x2, y2, bend?], …] each bridge: the two pieces of land it joins, and its two ends on the map }
       mapN(M)      its network ({ n, E }) · mapF(box) the sheet on the board · dotP(F, M) the vertices on the board
       landP(F, M, i, m) the outline of a piece of land part of the way · brP(F, M, i, m) the 25 points of a bridge part of the way
       mapS(sp, key, F, M, m, o)   o: used Map(bridge → its place in the walk) · hot(i) a bridge to pick out, hv(v) a vertex · nums how many bridges are numbered (0 to 1), vnums the same for the land · o opacity · names false: no letters
       walkerS(sp, key, F, M, w, t, m)  the walker: w = { at, used, mv:{ e, from } }, t how far across (0 to 1)
     Königsberg is a sketch, not to scale: the island had five bridges, and the other three places three each.
     ================= */
  const smoothP = (P, n) => { for(let k = 0; k < n; k++){ const Q_ = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; Q_.push(lerp2(p, q, .25), lerp2(p, q, .75)); }); P = Q_; } return P; };
  const NL = 60, sideP = P => P.flatMap((p, i) => [...Array(NL / P.length).keys()].map(t => lerp2(p, P[(i + 1) % P.length], t * P.length / NL)));   // a room keeps its corners
  function evenP(P){ const L = P.map((p, i) => dist(p, P[(i + 1) % P.length])), T = L.reduce((a, b) => a + b, 0), out = []; let i = 0, s = 0; for(let k = 0; k < NL; k++){ const d = k / NL * T; while(s + L[i] < d){ s += L[i]; i++; } out.push(lerp2(P[i], P[(i + 1) % P.length], (d - s) / L[i])); } return out; }
  const N_BANK = y => [[0, 0], [100, 0], [100, y - 2], [84, y - 1.5], [68, y + .6], [50, y - .4], [32, y + .8], [16, y - .6], [0, y + .4]], S_BANK = y => N_BANK(62 - y).map(([a, b]) => [a, 62 - b]).reverse();
  const isle = (x, y, a, b) => ringP(14, 0).map(([p, q], i) => [x + (p - .5) * 2 * a * (1 + (i % 3 - 1) * .035), y + (q - .5) * 2 * b * (1 + ((i + 1) % 3 - 1) * .05)]);
  const box4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const MAPS = {
    kon:{ k:"br", nm:"Königsberg", land:[
        { n:"A", w:"the island", p:isle(37, 31, 17, 8.4), at:[37, 31], dot:[36, 31] },
        { n:"B", w:"the north side", p:N_BANK(14), at:[14, 6.8], dot:[36, 5] },
        { n:"C", w:"the south side", p:S_BANK(48), at:[14, 55.6], dot:[36, 57] },
        { n:"D", w:"the east side", p:[[62, 31], [66, 25.5], [76, 22.5], [88, 21.5], [100, 20], [100, 42], [88, 40.5], [76, 39.5], [66, 36.5]], at:[90, 31], dot:[84, 31] }],
      br:[[0, 1, 29, 24.6, 29, 12.6], [0, 1, 45, 24.6, 45, 11.8], [0, 2, 45, 37.4, 45, 50.2], [0, 2, 29, 37.4, 29, 49.4], [0, 3, 52.6, 31, 64.4, 31], [1, 3, 78, 10.8, 78, 23.8], [2, 3, 78, 51.2, 78, 38.2]] },
    one:{ k:"br", nm:"One island", land:[
        { n:"A", w:"the north side", p:N_BANK(14), at:[12, 6.8], dot:[46, 5] },
        { n:"B", w:"the island", p:isle(40, 31, 19, 8.4), at:[40, 31], dot:[30, 31] },
        { n:"C", w:"the south side", p:S_BANK(48), at:[12, 55.6], dot:[46, 57] }],
      br:[[0, 1, 49, 11.6, 49, 24.8], [0, 1, 32, 12.8, 32, 24.6], [1, 2, 40, 37.4, 40, 50], [0, 2, 80, 10.8, 80, 51.2, -.2]] },
    two:{ k:"br", nm:"Two islands", land:[
        { n:"A", w:"the north side", p:N_BANK(14), at:[50, 5.6], dot:[50, 4] },
        { n:"B", w:"the west island", p:isle(27, 31, 15, 8), at:[27, 31], dot:[16, 31] },
        { n:"C", w:"the east island", p:isle(72, 31, 15, 8), at:[72, 31], dot:[84, 31] },
        { n:"D", w:"the south side", p:S_BANK(48), at:[50, 57], dot:[50, 58] }],
      br:[[0, 1, 24, 12.8, 24, 24.6], [0, 2, 75, 10.8, 75, 24.8], [1, 2, 41, 31, 58, 31], [1, 3, 30, 37.6, 30, 50], [2, 3, 69, 37.6, 69, 50.8]] },
    three:{ k:"br", nm:"Three islands", land:[
        { n:"A", w:"the north side", p:N_BANK(13), at:[33, 5], dot:[50, 3] },
        { n:"B", w:"the west island", p:isle(18, 31, 11.5, 7.6), at:[18, 31], dot:[12, 31] },
        { n:"C", w:"the middle island", p:isle(50, 31, 11.5, 7.6), at:[50, 31], dot:[50, 31] },
        { n:"D", w:"the east island", p:isle(82, 31, 11.5, 7.6), at:[82, 31], dot:[88, 31] },
        { n:"E", w:"the south side", p:S_BANK(49), at:[66, 57.4], dot:[50, 59] }],
      br:[[0, 1, 18, 11.4, 18, 25], [0, 2, 50, 11.4, 50, 25], [0, 3, 82, 9.8, 82, 25], [1, 2, 28.4, 31, 39.6, 31], [2, 3, 60.4, 31, 71.6, 31], [1, 4, 18, 37, 18, 50.6], [2, 4, 50, 37, 50, 50.6], [3, 4, 82, 37, 82, 52.2]] },
    house:{ k:"rm", nm:"Four rooms", land:[
        { n:"A", w:"room A", p:box4(26, 5, 60, 30), at:[43, 17], dot:[40, 8] },
        { n:"B", w:"room B", p:box4(60, 5, 96, 30), at:[79, 17], dot:[84, 8] },
        { n:"C", w:"room C", p:box4(26, 30, 60, 57), at:[43, 45], dot:[40, 54] },
        { n:"D", w:"room D", p:box4(60, 30, 96, 57), at:[79, 45], dot:[84, 54] },
        { n:"E", w:"outside", p:isle(9.5, 31, 8.5, 9), at:[9.5, 31], dot:[8, 31], out:true }],
      br:[[0, 1, 56.6, 17, 63.4, 17], [0, 2, 43, 26.6, 43, 33.4], [1, 3, 79, 26.6, 79, 33.4], [2, 3, 56.6, 45, 63.4, 45], [4, 0, 22, 17, 29.4, 17], [4, 2, 22, 45, 29.4, 45]] },
    house5:{ k:"rm", nm:"Five rooms", land:[
        { n:"A", w:"room A", p:box4(26, 5, 50, 30), at:[38, 17], dot:[34, 8] },
        { n:"B", w:"room B", p:box4(50, 5, 74, 30), at:[62, 17], dot:[60, 14] },
        { n:"C", w:"room C", p:box4(74, 5, 97, 30), at:[86, 17], dot:[90, 8] },
        { n:"D", w:"room D", p:box4(26, 30, 62, 57), at:[44, 45], dot:[44, 53] },
        { n:"E", w:"room E", p:box4(62, 30, 97, 57), at:[80, 45], dot:[84, 53] },
        { n:"F", w:"outside", p:isle(9.5, 31, 8.5, 9), at:[9.5, 31], dot:[8, 34], out:true }],
      br:[[0, 1, 46.6, 17, 53.4, 17], [1, 2, 70.6, 17, 77.4, 17], [0, 3, 38, 26.6, 38, 33.4], [1, 3, 56, 26.6, 56, 33.4], [2, 4, 86, 26.6, 86, 33.4], [3, 4, 58.6, 45, 65.4, 45], [5, 0, 22, 17, 29.4, 17], [5, 3, 22, 45, 29.4, 45]] }
  };
  Object.values(MAPS).forEach(M => { M.land.forEach(l => { l.o = M.k === "br" ? evenP(smoothP(l.p, 2)) : l.out ? evenP(l.p) : sideP(l.p); const c = l.c = [l.o.reduce((s, p) => s + p[0], 0) / NL, l.o.reduce((s, p) => s + p[1], 0) / NL]; l.ang = l.o.map(p => Math.atan2(p[1] - c[1], p[0] - c[0])); }); });
  const mapN = M => ({ n:M.land.length, E:M.br.map(b => [b[0], b[1]].concat(b[6] != null ? [b[6]] : [])) });
  const mapF = b => { const s = Math.min(b.w / 100, b.h / 62), x = b.x + (b.w - 100 * s) / 2, y = b.y + (b.h - 62 * s) / 2; return { x, y, s, R:x + 100 * s, B:y + 62 * s, P:p => [x + p[0] * s, y + p[1] * s] }; };
  const dotR = F => Math.max(vR(), Math.min(G.u * 1.15, F.s * 4));
  /* the vertices keep clear of the edge of the sheet */
  const dotP = (F, M) => { const g = dotR(F) * 1.25; return M.land.map(l => { const p = F.P(l.dot); return [clamp(p[0], F.x + g, F.R - g), clamp(p[1], F.y + g, F.B - g)]; }); };
  const landP = (F, M, i, m) => { const l = M.land[i], d = dotP(F, M)[i], r = dotR(F); return l.o.map((p, k) => { const a = F.P(p); return m <= 0 ? a : lerp2(a, [d[0] + r * Math.cos(l.ang[k]), d[1] + r * Math.sin(l.ang[k])], m); }); };
  const atL = (F, M, i, m) => lerp2(F.P(M.land[i].at), dotP(F, M)[i], m);
  const brP = (F, M, i, m) => { const b = M.br[i], a = F.P([b[2], b[3]]), c = F.P([b[4], b[5]]), E = m > 0 ? edgeP(mapN(M), dotP(F, M), i, { gap:F.s * 9 }) : null; return [...Array(NSEG + 1).keys()].map(t => { const p = lerp2(a, c, t / NSEG); return E ? lerp2(p, E[t], m) : p; }); };
  const HOUSE = "M0 6V2.600L3 0l3 2.600V6z", TREE = "M2.500 0a2.500 2.500 0 0 1 .5 4.900V6.500h-1V4.900A2.500 2.500 0 0 1 2.500 0z";
  /* things on the land that the network leaves out */
  const DECO = { kon:[["h", 60, 3], ["h", 67, 4], ["t", 90, 3], ["t", 22, 3], ["h", 60, 53], ["t", 68, 54], ["h", 92, 54], ["h", 22, 53.500], ["t", 93, 26], ["h", 74, 27.500], ["h", 24, 28], ["t", 47.500, 32.500]], one:[["h", 62, 3], ["t", 70, 4], ["h", 92, 3], ["h", 62, 53], ["t", 70, 54], ["h", 24, 53], ["t", 26, 28], ["h", 52, 28]], two:[["h", 34, 3], ["t", 62, 3], ["h", 90, 3], ["h", 10, 53], ["t", 88, 54], ["h", 16, 28], ["t", 80, 28]], three:[["h", 62, 2.500], ["t", 94, 2], ["h", 6, 53], ["t", 34, 54], ["h", 92, 54], ["t", 10, 28]], house:[], house5:[] };
  const mix2 = (a, b, t) => mixC(a, b, clamp(t, 0, 1));
  function mapS(sp, key, F, M, m, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, rm = M.k === "rm", mp = 1 - seg(m, 0, .8), ST_ = Object.keys(MAPS).find(k => MAPS[k] === M), N = mapN(M); if(op <= .003) return;
    if(mp > .003){
      const w = F.R - F.x, h = F.B - F.y, wave = rm ? "" : [[20, 19], [60, 18], [92, 14.500], [60, 45], [8, 31], [97, 47.500], [20, 44]].map(p => { const q = F.P(p), a = F.s * 1.5; return `M${f1(q[0] - 2 * a)} ${f1(q[1])}q${f1(a)} ${f1(-a)} ${f1(2 * a)} 0t${f1(2 * a)} 0`; }).join("");
      sp.push(rawS(key + "bg", `<clipPath id="${key}cp"><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}"/></clipPath><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="${rm ? "#eef6ea" : "#cfe8f7"}"/><path d="${wave}" fill="none" stroke="#93c5e8" stroke-width="${f1(F.s * .5)}" stroke-linecap="round"/>`, { z:0, o:op * mp }));
    }
    M.land.forEach((l, i) => {
      const hot = o.hv && o.hv(i), room = rm && !l.out, fill = mix2(room ? "#fffaf0" : "#d9eac8", "#ffffff", seg(m, .5, 1)), c = hot ? COL.step : mix2(room ? "#475569" : "#9dbf82", COL.tealD, seg(m, .5, 1));
      sp.push(pgS(key + "l" + i, landP(F, M, i, m), { fill, c, sw:lerp(room ? Math.max(3, F.s * .9) : 1.6, Math.max(2, u * .15), seg(m, .4, 1)) * (hot ? 1.7 : 1), o:op, z:m > .5 ? 3 : 0, clip:true }));
    });
    if(mp > .003) (DECO[ST_] || []).forEach(([t, x, y], i) => { const p = F.P([x, y]), s = F.s * .92; sp.push(rawS(key + "d" + i, `<path transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${s.toFixed(3)})" d="${t === "h" ? HOUSE : TREE}" fill="${t === "h" ? "#e7a977" : "#7fb069"}"/>`, { z:1, o:op * (1 - seg(m, 0, .3)) })); });
    M.br.forEach((b, i) => {
      const pts = brP(F, M, i, m), n = o.used ? o.used.get(i) : null, hot = o.hot && o.hot(i), c = n != null || hot ? COL.step : mix2("#7c4a21", COL.line, m), w0 = Math.max(u * .85, F.s * (rm ? 4.4 : 3.6)), w1 = Math.max(2.6, u * .19) * (n != null || hot ? 1.8 : 1);
      sp.push(plS(key + "b" + i, pts, c, { sw:lerp(w0, w1, seg(m, .1, 1)), z:m > .5 ? 1 : 2, o:op, soft:true, cap:m < .5 ? "butt" : "round" }));
      if(m < .97) sp.push(plS(key + "k" + i, m < .05 ? partP(pts, .03, .97) : pts, n != null || hot ? "#ffd8a8" : "#f0d9b5", { sw:lerp(w0 * .62, 1, seg(m, .1, .9)), z:m > .5 ? 1 : 2, o:op * (1 - seg(m, .4, .9)), soft:true, cap:"butt" }));
      const nn = o.nums != null ? seg(o.nums * M.br.length, i, i + .7) : n != null && o.order !== false ? 1 : 0;
      if(nn > .003){ const p = midP(pts), r = u * .66; sp.push({ t:"cir", k:key + "o" + i, x:p[0], y:p[1], r, c:"#fff", fill:COL.step, sw:1.6, o:op * nn, z:4 }, txS(key + "q" + i, p[0], p[1] + u * .28, String(o.nums != null ? i + 1 : n), { fs:u * .82, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * nn })); }
    });
    if(o.names !== false) M.land.forEach((l, i) => { const p = atL(F, M, i, m), r = dotR(F), out = l.out && m < .5; sp.push(txS(key + "t" + i, p[0], p[1] + r * .4, l.n, { fs:r * 1.16, cls:"ui", c:COL.ink, fix:true, halo:m < .5, z:4, o:op, own:true })); if(out) sp.push(txS(key + "u" + i, p[0], F.P([0, 46.500])[1], "outside", { fs:u * .8, cls:"ui", c:COL.muted, fix:true, z:4, o:op * (1 - seg(m, 0, .4)), own:true })); });
    if(o.vnums != null) M.land.forEach((l, i) => { const f = seg(o.vnums * M.land.length, i, i + .7), p = atL(F, M, i, m), r = dotR(F), d = r * 1.15; if(f > .003) sp.push({ t:"cir", k:key + "y" + i, x:p[0] + d, y:p[1] - d, r:u * .62, c:"#fff", fill:COL.step, sw:1.6, o:op * f, z:4 }, txS(key + "z" + i, p[0] + d, p[1] - d + u * .27, String(i + 1), { fs:u * .78, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * f })); });
  }
  function walkerS(sp, key, F, M, w, t, m, o){
    if(!w || w.at == null) return; const u = G.u, r = dotR(F); let p = atL(F, M, w.at, m); if(m < .5) p = [p[0] + r * 1.7, p[1]]; else p = [p[0], p[1] - r * .2];
    if(w.mv && t < 1){ const b = M.br[w.mv.e], L = brP(F, M, w.mv.e, m), P = b[0] === w.mv.from ? L : L.slice().reverse(); let q = atL(F, M, w.mv.from, m); if(m < .5) q = [q[0] + r * 1.7, q[1]]; const e = ease(t), n = P.length - 1; if(e < .22) p = lerp2(q, P[0], e / .22); else if(e < .78){ const x = (e - .22) / .56 * n, i = Math.min(n - 1, Math.floor(x)); p = lerp2(P[i], P[i + 1], x - i); } else p = lerp2(P[n], p, (e - .78) / .22); }
    const s = u * .085; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1] - u * .1)}) scale(${s.toFixed(3)})"><path d="M0 14C-9 2-11-3-11-8a11 11 0 0 1 22 0C11-3 9 2 0 14z" fill="${COL.times}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-10.500" r="3.200" fill="#fff"/><path d="M-5.200-1.500a5.200 4.600 0 0 1 10.400 0z" fill="#fff"/></g>`, { z:4, o:(o && o.o) == null ? 1 : o.o }));
  }


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LEVS = ["sweet", "mild", "med", "spicy"], LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  /* tab 1: which map */
  const QM = { sweet:["kon", "one"], mild:["two", "kon"], med:["three", "house"], spicy:["house5", "three"] };
  /* tab 2: six made-up systems. V the vertices, E who is joined, P where they stand · vq what a vertex is · eq one edge · dg what a degree tells you · cut take one vertex out: lost = the ones cut off from vertex 'from' · fix one more edge · lim what the network leaves out */
  const SYS = {
    pals:{ t:"Phone numbers", s:"Six made-up friends", ic:"user", V:["Mia", "Tom", "Ava", "Leo", "Zoe", "Sam"], E:"AB AC BC CD DE DF", P:[[.04, .1], [.04, .86], [.33, .48], [.66, .48], [.98, .12], [.98, .86]],
      note:"What does each dot stand for? What does each line stand for?",
      vq:[["A person", Yes("each vertex is one of the friends.")], ["A phone number", "Look at the names on the dots."], ["A message", "Look at the names on the dots."]],
      eq:{ e:1, q:"What does the line from Mia to Ava tell you?", L:[["They have each other’s number", Yes("a line joins two friends who can ring each other.")], ["They live near each other", "The picture doesn’t show where anyone lives."], ["Mia is taller than Ava", "How high a dot is means nothing here."]], w:"An edge: they have each other’s number" },
      dg:{ v:2, q:"Three lines end at Ava. What does that tell you?", L:[["She has 3 of her friends’ numbers", Yes("Mia’s, Tom’s and Leo’s.")], ["She has sent 3 messages", "She could send one. The network doesn’t say that she has."], ["She is third in the group", "The dots are in no order."]] },
      cut:{ v:3, from:0, lost:[4, 5], say:"Leo’s phone is flat, so nothing can go through him.", q:"Mia has news to pass on. Who can’t get it?", L:[["Zoe and Sam", Yes("every way to them goes through Leo.")], ["Only Zoe", "Sam’s only line goes to Leo too."], ["Nobody", "Who else could tell Zoe?"]] },
      lim:[["How far apart they live", Yes("the lines can be any length. Only the joins matter.")], ["Who has Leo’s number", "Look at the lines that end at Leo."], ["Whether Tom can ring Ava", "Look for a line from Tom to Ava."]] },
    fly:{ t:"Direct flights", s:"A made-up airline", ic:"plane", V:["Sydney", "Melbourne", "Brisbane", "Perth", "Darwin", "Hobart"], E:"AB AC BD AD CE BF", P:[[.94, .56], [.7, .74], [.98, .14], [.02, .52], [.4, .02], [.86, 1]],
      note:"What does each dot stand for? What does each line stand for?",
      vq:[["A city", Yes("each vertex is a city the airline flies to.")], ["A plane", "The planes go along the lines."], ["A passenger", "Look at the names on the dots."]],
      eq:{ e:3, q:"What does the line from Sydney to Perth tell you?", L:[["You can fly there without stopping", Yes("a line is a direct flight.")], ["It is the longest flight", "The length of a line means nothing in a network."], ["There is one flight a day", "The network doesn’t say how often they fly."]], w:"An edge: a direct flight" },
      dg:{ v:0, q:"Three lines end at Sydney. What does that tell you?", L:[["Sydney has direct flights to 3 cities", Yes("Melbourne, Brisbane and Perth.")], ["There are 3 flights a day", "The network doesn’t say how often they fly."], ["Sydney has 3 airports", "The vertex is the city. The lines are flights."]] },
      cut:{ v:1, from:0, lost:[5], say:"Fog closes the airport in Melbourne.", q:"Where can’t you fly to from Sydney now?", L:[["Hobart", Yes("its only flight is from Melbourne.")], ["Hobart and Perth", "There is still a direct flight from Sydney to Perth."], ["Hobart and Darwin", "Sydney to Brisbane to Darwin still works."]] },
      lim:[["How long each flight takes", Yes("only the joins are there.")], ["Whether you have to change planes", "One line is a direct flight. Two lines means a change."], ["How many cities there are", "Count the vertices."]] },
    fruit:{ t:"Oranges to the shops", s:"A made-up supply chain", ic:"package", V:["Farm 1", "Farm 2", "Packing shed", "Warehouse", "Shop 1", "Shop 2", "Shop 3"], E:"AC BC CD DE DF DG BG", P:[[.02, .1], [.06, .92], [.33, .36], [.64, .4], [.98, .02], [1, .42], [.92, .94]],
      note:"What does each dot stand for? What does each line stand for?",
      vq:[["A place", Yes("a farm, a shed, a warehouse or a shop.")], ["A truck", "The trucks go along the lines."], ["An orange", "Look at the names on the dots."]],
      eq:{ e:2, q:"What does the line from the packing shed to the warehouse tell you?", L:[["Trucks go between them", Yes("a line is a truck run.")], ["They are close together", "How long a line is means nothing in a network."], ["One truck goes there", "The network doesn’t say how many trucks."]], w:"An edge: a truck run" },
      dg:{ v:3, q:"Four lines end at the warehouse. What does that tell you?", L:[["It has truck runs to 4 other places", Yes("the packing shed and all three shops.")], ["It has 4 trucks", "The network doesn’t say how many trucks."], ["It is the biggest place", "The size of a place isn’t in the network."]] },
      cut:{ v:3, from:1, lost:[4, 5], say:"The warehouse floods, so nothing can go through it.", q:"Which shops get no oranges?", L:[["Shops 1 and 2", Yes("Shop 3 still has a truck run from Farm 2.")], ["All three shops", "Look for another way to Shop 3."], ["None of them", "Look for another way to Shop 1. There isn’t one."]] },
      lim:[["How many oranges each shop gets", Yes("it only shows where the trucks go.")], ["Where the warehouse sends oranges", "Follow the lines from the warehouse."], ["How many farms there are", "Count them."]] },
    tower:{ t:"Phone towers", s:"A made-up phone company", ic:"tower", V:["Exchange", "Tower 1", "Tower 2", "Tower 3", "Tower 4", "Tower 5"], E:"AB BC CD DA DE EF", P:[[.05, .5], [.3, .02], [.55, .36], [.38, .96], [.74, .9], [.98, .3]],
      note:"What does each dot stand for? What does each line stand for?",
      vq:[["A tower or the exchange", Yes("each vertex is something the cables join.")], ["A phone call", "Calls go along the lines."], ["A cable", "The cables are the lines."]],
      eq:{ e:1, q:"What does the line from Tower 1 to Tower 2 tell you?", L:[["A cable joins them", Yes("calls can go straight from one to the other.")], ["You can see one from the other", "The network doesn’t say that. A line is a cable."], ["They are 1 km apart", "There are no distances in this network."]], w:"An edge: a cable" },
      dg:{ v:3, q:"Three lines end at Tower 3. What does that tell you?", L:[["Three cables go to it", Yes("from the exchange, Tower 2 and Tower 4.")], ["It can take 3 calls at once", "The network doesn’t say how many calls."], ["It was the third one built", "That is only its name."]] },
      cut:{ v:4, from:0, lost:[5], say:"Tower 4 is hit by lightning.", q:"Which towers lose the exchange?", L:[["Only Tower 5", Yes("its only cable goes to Tower 4.")], ["Towers 3 and 5", "Tower 3 has its own cable to the exchange."], ["None of them", "How would a call from Tower 5 get out?"]] },
      fix:{ e:[5, 2], q:"One more cable would keep Tower 5 going. Which one?", L:[["Tower 5 to Tower 2", Yes("now there are two ways out of Tower 5.")], ["Tower 1 to Tower 3", "Tower 5 would still only be joined to Tower 4."], ["The exchange to Tower 2", "Tower 5 would still only be joined to Tower 4."]] },
      lim:[["How long the cables are", Yes("the lines can be any length.")], ["Which towers are joined", "That is what the lines show."], ["How many cables there are", "Count the edges."]] },
    water:{ t:"Water pipes", s:"Two made-up towns", ic:"drop", V:["Dam", "Pump", "Tank 1", "Tank 2", "North town", "South town"], E:"AB BC BD CD CE DF EF", P:[[.02, .5], [.27, .5], [.56, .08], [.56, .92], [.97, .06], [.97, .94]],
      note:"What does each dot stand for? What does each line stand for?",
      vq:[["A place the water goes", Yes("the dam, the pump, a tank or a town.")], ["A pipe", "The pipes are the lines."], ["A litre of water", "Look at the names on the dots."]],
      eq:{ e:6, q:"What does the line from North town to South town tell you?", L:[["A pipe joins them", Yes("water can go from one to the other.")], ["They are next to each other", "The pipe could be 50 km long. The network doesn’t say."], ["They are the same size", "The network doesn’t show how big a town is."]], w:"An edge: a pipe" },
      dg:{ v:1, q:"Three lines end at the pump. What does that tell you?", L:[["Three pipes join it", Yes("from the dam, and to each tank.")], ["It pumps to 3 towns", "Follow the lines. One goes to the dam, and two go to tanks."], ["It has 3 motors", "Only the joins are in the network."]] },
      cut:{ v:2, from:0, lost:[], say:"Tank 1 is being cleaned.", q:"Which town gets no water?", L:[["Neither of them", Yes("North town gets its water through South town.")], ["North town", "Look for another way: Tank 2, then South town, then North town."], ["Both of them", "Tank 2 is still joined to the pump."]] },
      fix:{ v:1, lost:[2, 3, 4, 5], q:"Which one would leave both towns dry if it stopped?", L:[["The pump", Yes("every way from the dam goes through it.")], ["Tank 2", "Tank 1 can still send water to both towns."], ["South town", "North town still has its own pipe from Tank 1."]] },
      lim:[["How wide the pipes are", Yes("only the joins are there.")], ["Which tank a town is joined to", "Follow the lines."], ["How many pipes there are", "Count the edges."]] }
  };
  /* Spicy: the network first, and what it could be */
  const FITS = {
    star:{ t:"What could it be?", V:["Router", "Laptop", "Phone", "TV", "Printer", "Tablet"], IC:["router", "laptop", "phone", "tv", "printer", "tablet"], E:"AB AC AD AE AF", P:[[.5, .5], [.5, .02], [.98, .36], [.8, 1], [.2, 1], [.02, .36]],
      fit:[["A wi-fi router and five devices", Yes("every device is joined to the router, and to nothing else.")], ["Six people who all have each other’s numbers", "Then every dot would be joined to every other dot."], ["A train line with six stops", "Then each stop would only be joined to the next one."]],
      dg:{ v:1, q:"The laptop has degree 1. What does that tell you?", L:[["It is joined to only one thing", Yes("the router.")], ["There is only one laptop", "The degree counts the lines that end there."], ["It is the first device", "The dots are in no order."]] },
      cut:{ v:0, from:1, lost:[2, 3, 4, 5], say:"The router is switched off.", q:"Which devices are still joined to each other?", L:[["None of them", Yes("every join went through the router.")], ["All of them", "Look for a line from the laptop to the phone."], ["Only the laptop and the phone", "They were joined to the router, not to each other."]] } },
    ring:{ t:"What could it be?", V:["Stop 1", "Stop 2", "Stop 3", "Stop 4", "Stop 5", "Stop 6"], IC:["bus", "bus", "bus", "bus", "bus", "bus"], E:"AB BC CD DE EF FA", P:[[.27, .04], [.76, .04], [1, .5], [.74, .97], [.25, .97], [0, .5]],
      fit:[["A bus that goes round and round", Yes("each stop is joined to the one before it and the one after it.")], ["A router and five devices", "Then one dot would be joined to all the others."], ["Two teams of three", "Everything here is in one piece."]],
      dg:{ v:2, q:"Every stop has degree 2. What does that tell you?", L:[["Each stop is joined to two others", Yes("one before it and one after it.")], ["There are 2 buses", "The network doesn’t say how many buses."], ["The bus comes every 2 hours", "The network doesn’t say how often."]] },
      cut:{ v:1, from:0, lost:[], say:"Roadworks close Stop 2. Buses can go either way round.", q:"Can you still get from Stop 1 to Stop 3?", L:[["Yes, the other way round", Yes("Stops 6, 5 and 4, then Stop 3.")], ["No", "Try going the other way round."], ["Only by walking", "Follow the lines from Stop 1, away from Stop 2."]] } },
    all:{ t:"What could it be?", V:["Reds", "Blues", "Greens", "Golds", "Whites"], IC:["ball", "ball", "ball", "ball", "ball"], E:"AB AC AD AE BC BD BE CD CE DE", P:ringP(5),
      fit:[["Five teams that have all played each other", Yes("every dot is joined to every other dot.")], ["Five stops on a train line", "Then each stop would only be joined to the next one."], ["A boss and four workers who only talk to the boss", "Then only one dot would be joined to all the others."]],
      dg:{ v:0, q:"The Reds have degree 4. What does that tell you?", L:[["They have played 4 games", Yes("one against each of the other teams.")], ["They have won 4 games", "A line says they played. It doesn’t say who won."], ["There are 4 teams", "There are 4 <b>other</b> teams."]] },
      num:{ q:"How many games have been played?", L:[["10", Yes("5 teams, 4 games each, makes 20. But every game has two teams, so that counts each one twice.")], ["20", "That counts every game twice, once for each team."], ["5", "That is the number of teams. Count the lines."]] } },
    tree:{ t:"What could it be?", V:["School", "Maths", "Art", "Tests", "Notes", "Photos"], IC:["folder", "folder", "folder", "folder", "folder", "folder"], E:"AB AC BD BE CF", P:[[.5, .02], [.24, .48], [.82, .48], [.02, .98], [.44, .98], [.84, .98]],
      fit:[["Folders inside folders", Yes("each folder is joined to the one it is in.")], ["A bus that goes round and round", "Follow the lines. You can’t get back to the start without turning round."], ["Six teams that have all played each other", "Then every dot would be joined to every other dot."]],
      dg:{ v:1, q:"Three lines end at Maths. What does that tell you?", L:[["It is in one folder, and has two folders in it", Yes("School is above it. Tests and Notes are in it.")], ["It has three folders in it", "One of the lines goes up to the folder that it is in."], ["It has three files in it", "Files aren’t in this network."]] },
      cut:{ v:1, from:0, lost:[3, 4], say:"Someone deletes the Maths folder.", q:"What else goes with it?", L:[["Tests and Notes", Yes("they are only joined to the rest through Maths.")], ["Everything", "Art and Photos aren’t in the Maths folder."], ["Nothing", "What is in the folder goes too."]] } }
  };
  const QS = { sweet:["pals", "fly"], mild:["fruit", "fly", "pals"], med:["tower", "water", "fruit"], spicy:["star", "ring", "all", "tree"] };

  /* ---------------- tabs 3 to 5: networks made for the question ---------------- */
  const strE = E => E.map(e => LET[e[0]] + LET[e[1]]).join(" "), r2 = P => P.map(p => p.map(c => Math.round(c * 1000) / 1000));
  /* a network in one piece: a tree first, then more edges, with no loops or double edges */
  function rndN(n, m){ const E = [], has = (a, b) => E.some(e => e[0] === a && e[1] === b || e[0] === b && e[1] === a), o = shuffle([...Array(n).keys()]); for(let i = 1; i < n; i++){ const a = o[i], b = o[Math.floor(Math.random() * i)]; E.push([Math.min(a, b), Math.max(a, b)]); } for(let k = 0; E.length < m && k < 200; k++){ const a = rnd(0, n - 1), b = rnd(0, n - 1); if(a !== b && !has(a, b)) E.push([Math.min(a, b), Math.max(a, b)]); } return { n, E }; }
  const ringQ = n => n === 4 ? ringP(4, -135, .62).map(p => p.map(c => clamp(c, 0, 1))) : ringP(n);
  function mkCnt(l, S0){
    for(let t = 0; t < 400; t++){
      const n = l === "sweet" ? pick([4, 5]) : 5, N = S0 || rndN(n, n + rnd(l === "sweet" ? 1 : 0, 2)); let v2 = null;
      if(!S0 && l !== "sweet"){ const e = pick(N.E); if(l === "mild" || Math.random() < .5) N.E.push(e.slice(0, 2)); if(l === "med"){ const v = rnd(0, n - 1); N.E.push([v, v]); v2 = v; } else v2 = pick(e); }
      const d = degN(N), P = ringQ(N.n); if(S0 && v2 == null){ const lp = N.E.find(e => e[0] === e[1]), db = N.E.find((e, i) => N.E.some((f, j) => j < i && sigN({ n:9, E:[e] }) === sigN({ n:9, E:[f] }))); v2 = lp ? lp[0] : db ? db[0] : null; }
      if(v2 == null) v2 = d.indexOf(Math.max(...d)); const c = [...d.keys()].filter(v => v !== v2 && d[v] >= 2 && d[v] !== d[v2]), c2 = c.length ? c : [...d.keys()].filter(v => v !== v2 && d[v] !== d[v2]); if(!S0 && (!c2.length || Math.max(...d) > 6)) continue;
      const v1 = c2.length ? pick(c2) : (v2 + 1) % N.n; return { kind:"cnt", N:cpN(N), P:r2(P), v1, v2 };
    }
    return { kind:"cnt", N:NT("ABCD", "AB BC CD DA AC"), P:ringQ(4), v1:1, v2:0 };
  }
  function mkLst(yes, D0){
    for(let t = 0; t < 600; t++){
      let N, P; if(D0){ N = fromD(D0); if(!N) return null; P = ringQ(N.n); } else { const n = pick([4, 5, 5]); N = rndN(n, n + rnd(0, 2)); P = ringQ(n); }
      let d = degN(N); const o = [...d.keys()].sort((a, b) => d[b] - d[a]), pos = o.map((x, i) => i), M = permN(N, o.reduce((m, v, i) => { m[v] = i; return m; }, [])); d = degN(M); if(!D0 && (new Set(d).size < 2 || Math.max(...d) > 4)) continue; void pos;
      if(D0) return { kind:"lst", yes:true, N:M, P:r2(P), d }; if(yes) return { kind:"lst", yes, N:M, P:r2(P), d };
      const x = rnd(0, d.length - 1), dd = d.slice(); dd[x]++; const ds = dd.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); if(ds.some(z => z[0] > 4)) continue; const inv = ds.reduce((m, z, i) => { m[z[1]] = i; return m; }, []); return { kind:"lst", yes:false, N:permN(M, inv), P:r2(P), d:ds.map(z => z[0]), x:inv[x] };
    }
  }
  /* a network with these degrees (the total is even): joined simply if it can be, else with double edges and loops */
  function fromD(d){
    const n = d.length, E = [], left = d.slice(); if(d.reduce((a, b) => a + b, 0) % 2) return null;
    for(;;){ const o = [...left.keys()].filter(v => left[v] > 0).sort((a, b) => left[b] - left[a]); if(!o.length) return { n, E }; const a = o.shift(), k = left[a], T = o.slice(0, k); if(T.length < k) break; left[a] = 0; T.forEach(b => { left[b]--; E.push([Math.min(a, b), Math.max(a, b)]); }); }
    const F = [], ends = []; d.forEach((k, v) => { for(let i = 0; i < k; i++) ends.push(v); }); const h = ends.length / 2; for(let i = 0; i < h; i++) F.push([Math.min(ends[i], ends[i + h]), Math.max(ends[i], ends[i + h])]); return { n, E:F };
  }
  /* tab 4: two drawings */
  const LOOK = {   // Spicy: the same degrees all the way through, and still not the same network. w what to look at
    six:{ A:NT(LET.slice(0, 6), "AB BC CD DE EF FA"), B:NT(LET.slice(0, 6), "AB BC CA DE EF FD"), tip:"Start at one vertex and follow the edges. Can you get to all the others?", q:"How many pieces is each network in?", L:[["One piece, then two pieces", Yes("moving the dots can’t break a network in two.")], ["One piece each", "In the second one, start at a vertex and follow the edges. You only reach three."], ["Two pieces each", "In the first one you can get from any vertex to any other."]], w:"The first is in one piece. The second is in two." },
    three:{ A:NT(LET.slice(0, 6), "AD AE AF BD BE BF CD CE CF"), B:NT(LET.slice(0, 6), "AB BC CA DE EF FD AD BE CF"), tip:"Look for three vertices that are all joined to each other.", q:"Which network has three vertices all joined to each other?", L:[["Only the second", Yes("moving the dots can’t make three that are all joined.")], ["Only the first", "In the first one, take any two that are joined. Is there a vertex joined to both?"], ["Both of them", "In the first one, take any two that are joined. Is there a vertex joined to both?"]], w:"Three vertices are all joined to each other in the second, but not in the first." },
    arms:{ A:NT(LET.slice(0, 6), "AB BC CD AE AF"), B:NT(LET.slice(0, 6), "AB BC AD DE AF"), tip:"Look at the vertex of degree 3, and the ones it is joined to.", q:"Look at the vertex of degree 3. How many of its neighbours have degree 1?", L:[["Two in the first, one in the second", Yes("the neighbours have to match too.")], ["Two in both", "In the second one, look at the three neighbours again."], ["One in both", "In the first one, look at the three neighbours again."]], w:"The vertex of degree 3 has different neighbours." },
    horn:{ A:NT(LET.slice(0, 6), "AB BC CD DA AE BF"), B:NT(LET.slice(0, 6), "AB BC CD DA AE CF"), tip:"Find the two vertices of degree 3 in each network.", q:"Are the two vertices of degree 3 joined to each other?", L:[["Yes in the first, no in the second", Yes("moving the dots can’t join them.")], ["Yes in both", "In the second one, look for an edge between the two."], ["No in both", "In the first one, look for an edge between the two."]], w:"The two vertices of degree 3 are joined in the first, but not in the second." }
  };
  const TWIN = [NT(LET.slice(0, 6), "AD AE AF BD BE BF CD CE CF"), NT(LET.slice(0, 6), "AB BC CA DE EF FD AD BE CF"), NT(LET.slice(0, 6), "AB BC CD DA AE CF"), NT(LET.slice(0, 5), "AB AC AD AE BC DE")];
  const sameSeq = (A, B) => sortD(degN(A)).join() === sortD(degN(B)).join(), shufN = N => { const p = shuffle([...Array(N.n).keys()]); return { M:permN(N, p), p }; };
  function pairQ(A, B, o){ const PA = r2(layN(A)), many = crossN(A, PA) === 0 ? 2 : 0, PB = r2(layN(B, { not:PA, notN:A, many })), q = Object.assign({ A:cpN(A), B:cpN(B), PA, PB }, o); if(!o.same) q.PC = r2(layN(A, { not:PA, many })); return q; }
  function mkLab(yes){
    for(let t = 0; t < 400; t++){
      const n = pick([4, 5, 5]), A = rndN(n, n + rnd(0, 1)); if(yes) return pairQ(A, A, { kind:"lab", same:true });
      const i = rnd(0, A.E.length - 1), free = []; for(let a = 0; a < n; a++) for(let b = a + 1; b < n; b++) if(!joined(A, a, b)) free.push([a, b]); if(!free.length) continue;
      const B = cpN(A), f = pick(free); B.E[i] = f; if(sameN(A, B) || piecesN(B).c > 1) continue; return pairQ(A, B, { kind:"lab", same:false, ea:i, eb:i });
    }
  }
  function mkPair(l, yes){
    if(l === "spicy"){ if(yes){ const A = shufN(pick(TWIN)).M; return pairQ(A, shufN(A).M, { kind:"un", same:true }); } const k = pick(Object.keys(LOOK)), Z = LOOK[k]; return pairQ(shufN(Z.A).M, shufN(Z.B).M, { kind:"un", same:false, look:k }); }
    for(let t = 0; t < 600; t++){
      const n = l === "mild" ? pick([4, 5]) : pick([5, 6]), A = rndN(n, n + rnd(0, n > 4 ? 2 : 1)); if(l === "med" && Math.random() < .6) A.E.push(pick(A.E).slice(0, 2)); const dA = degN(A); if(Math.max(...dA) > 5) continue;
      if(yes){ const B = shufN(A).M; if(mapOnly(A, B) == null) continue; return pairQ(A, B, { kind:"un", same:true }); }
      const B = rndN(n, A.E.length); if(l === "med" && A.E.length > n && Math.random() < .5){ B.E.pop(); B.E.push(pick(B.E).slice(0, 2)); } if(B.E.length !== A.E.length || piecesN(B).c > 1 || sameSeq(A, B)) continue; return pairQ(A, B, { kind:"un", same:false });
    }
  }
  /* a vertex of A that can only go with one vertex of B: the one with the biggest degree if there is one */
  function mapOnly(A, B){ const L = sameN(A, B, true), d = degN(A); if(!L.length) return null; const v = [...d.keys()].filter(i => L.every(m => m[i] === L[0][i]) && d.filter(x => x === d[i]).length === 1).sort((a, b) => d[b] - d[a])[0]; return v == null ? null : [v, L[0][v]]; }

  /* ---------------- tab 5: things to make ----------------
     h the task · n how many dots to start with · chk(N) → [[words, is it true yet], …] · no: it can't be done, and why · sol, two: answers · pl a question first */
  const simple = N => N.E.every(([a, b], i) => a !== b && !N.E.some(([c, d], j) => j < i && (c === a && d === b || c === b && d === a))), one1 = N => piecesN(N).c === 1, allD = (N, d) => degN(N).every(x => x === d), SIMP = "No loops and no double edges";
  const W1 = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], wN = n => W1[n] || String(n);
  const MK = {
    all4:{ t:"Four towns", h:"Four towns. There is one road between every pair of towns.", n:4, chk:N => [["Every pair is joined once", simple(N) && N.E.length === 6]], sol:"AB AC AD BC BD CD", pl:["How many roads will there be?", [["6", Yes("each town has 3 roads, and 4 × 3 = 12. That counts each road twice, once at each end.")], ["12", "That counts every road twice, once at each end."], ["4", "Each town is joined to three others."]]], two:{ E:"AB AC AD BC BD CD", P:[[.5, 0], [1, 1], [0, 1], [.5, .6]], same:true, y:"nothing has been joined or cut. One dot has moved to the middle." } },
    all5:{ t:"Five teams", h:"Five teams. Every team plays every other team once.", n:5, chk:N => [["Every pair has played once", simple(N) && N.E.length === 10]], sol:"AB AC AD AE BC BD BE CD CE DE", pl:["How many games will there be?", [["10", Yes("each team plays 4 games, and 5 × 4 = 20. That counts each game twice, once for each team.")], ["20", "That counts every game twice, once for each team."], ["5", "Each team plays 4 games."]]] },
    star6:{ t:"A router", h:"A wi-fi router is joined to five devices. The devices aren’t joined to each other.", n:6, chk:N => { const d = sortD(degN(N)); return [["One vertex is joined to all the others", d[0] === 5 && one1(N) && simple(N)], ["The others have degree 1", d.slice(1).every(x => x === 1)]]; }, sol:"AB AC AD AE AF", solP:[[.5, .5], [.5, 0], [1, .38], [.8, 1], [.2, 1], [0, .38]], pl:["How many edges will there be?", [["5", Yes("one for each device.")], ["6", "That is the number of vertices. The router isn’t joined to itself."], ["15", "The devices aren’t joined to each other."]]], two:{ E:"AB AC AD AE AF", P:[[.5, .04], [0, 1], [.25, 1], [.5, 1], [.75, 1], [1, 1]], same:true, y:"the router is still joined to every device." } },
    loop5:{ t:"A bus route", h:"A bus goes to five stops, one after another, and then back to the first stop.", n:5, chk:N => [["Every stop has degree 2", allD(N, 2)], ["All in one piece", one1(N)]], sol:"AB BC CD DE EA", pl:["How many edges will there be?", [["5", Yes("one from each stop to the next one.")], ["4", "That gets to the last stop. The bus has to come back."], ["10", "That counts every edge twice, once at each end."]]], two:{ E:"AB BC CD DE EA", P:[[.5, 0], [.2, 1], [1, .38], [0, .38], [.8, 1]], same:true, y:"A, B, C, D, E and back to A. It only looks like a star." } },
    two6:{ t:"All degree 2", h:"Six vertices. Every vertex has degree 2. No loops and no double edges.", n:6, chk:N => [["Every vertex has degree 2", allD(N, 2)], [SIMP, N.E.length > 0 && simple(N)]], sol:"AB BC CD DE EF FA", pl:["How many edges will there be?", [["6", Yes("6 × 2 = 12 edge ends, and every edge has two ends.")], ["12", "That is the number of edge ends. Every edge has two."], ["3", "6 × 2 is 12 edge ends. Every edge uses two of them."]]], two:{ E:"AB BC CA DE EF FD", P:[[.18, .1], [.38, .9], [0, .9], [.82, .1], [1, .9], [.62, .9]], same:false, y:"this one is in two pieces." } },
    deg5:{ t:"Five degrees", h:"Five vertices with degrees 3, 2, 2, 2 and 1. No loops and no double edges.", n:5, chk:N => [["The degrees are 3, 2, 2, 2 and 1", sortD(degN(N)).join() === "3,2,2,2,1"], [SIMP, N.E.length > 0 && simple(N)]], sol:"AB BC CD DA AE", solP:[[.62, .5], [.32, 0], [0, .5], [.32, 1], [1, .5]], pl:["How many edges will there be?", [["5", Yes("3 + 2 + 2 + 2 + 1 = 10 edge ends, and every edge has two ends.")], ["10", "That is the number of edge ends. Every edge has two."], ["3", "That is only the biggest degree."]]], two:{ E:"AB AC BC AD DE", P:[[.42, .5], [0, 0], [0, 1], [.72, .5], [1, .5]], same:false, y:"this one has three vertices all joined to each other." } },
    tree5:{ rw:"4 edges are just enough", t:"All in one piece", h:"Five vertices and four edges, all in one piece.", n:5, chk:N => [["Four edges", N.E.length === 4], ["All in one piece", one1(N)]], sol:"AB BC CD DE", solP:[[0, .3], [.25, .75], [.5, .25], [.75, .75], [1, .3]], pl:["Are 4 edges enough to join 5 vertices?", [["Yes, just enough", Yes("each new edge brings in one more vertex.")], ["No, you need 5", "Start with one vertex. Each edge can bring in one more."], ["Yes, 3 would be enough", "3 edges can only bring in 3 more vertices."]]], two:{ E:"AB AC AD AE", P:[[.5, .5], [0, 0], [1, 0], [1, 1], [0, 1]], same:false, y:"this one has a vertex of degree 4." } },
    three6:{ t:"Three each", h:"Six people. Each one knows exactly three of the others.", n:6, chk:N => [["Everyone knows three others", allD(N, 3)], [SIMP, N.E.length > 0 && simple(N)]], sol:"AB BC CA DE EF FD AD BE CF", solP:[[.5, 0], [1, 1], [0, 1], [.5, .36], [.72, .8], [.28, .8]], pl:["How many edges will there be?", [["9", Yes("6 × 3 = 18 edge ends, and every edge has two ends.")], ["18", "That is the number of edge ends. Every edge has two."], ["6", "That is the number of people."]]], two:{ E:"AD AE AF BD BE BF CD CE CF", P:[[0, .04], [.5, 0], [1, .04], [0, .96], [.5, 1], [1, .96]], same:false, y:"no three people here all know each other. In the first one they do." } },
    odd5:{ rw:"Total of the degrees: 15", t:"Five threes", h:"Five vertices. Every vertex has degree 3.", n:5, no:true, chk:N => [["Every vertex has degree 3", allD(N, 3)]], pl:["What do the degrees have to add to?", [["15", Yes("5 × 3.")], ["8", "Multiply: five vertices, with three ends at each one."], ["5", "That is the number of vertices."]]], sol:"AB AC AD BC BE CE DE", y:["Why can’t it be done?", [["15 is odd", Yes("every edge has two ends, so the degrees always add to an even number.")], ["There are too many edges", "You can draw as many edges as you like."], ["There are too few edges", "More edges don’t help. Each one adds 2 to the total."]], "The degrees always add to an even number."] },
    odd1:{ rw:"Each edge adds 2 to the total", t:"The odd one out", h:"Four vertices. Exactly one of them has an odd degree.", n:4, no:true, chk:N => [["Exactly one odd degree", oddN(N).length === 1]], pl:["You draw one more edge. What happens to the total of all the degrees?", [["It goes up by 2", Yes("an edge has two ends.")], ["It goes up by 1", "Count the ends of the new edge."], ["It depends on where you draw it", "Every edge has two ends, wherever it goes. Even a loop has two."]]], sol:"AB BC CD DA AC", y:["Why can’t it be done?", [["One odd number and three even ones add to an odd number", Yes("and the degrees always add to an even number.")], ["Four vertices aren’t enough", "It can’t be done with any number of vertices."], ["You need a loop", "A loop adds 2 to one degree. An odd degree stays odd."]], "Odd degrees come in pairs."] },
    diff4:{ rw:"Each one knows 0, 1, 2 or 3 others", t:"All different", h:"Four people. No two of them know the same number of the others.", n:4, no:true, chk:N => [["All four degrees are different", new Set(degN(N)).size === N.n], [SIMP, N.E.length > 0 && simple(N)]], pl:["How many of the others can one person know?", [["0, 1, 2 or 3", Yes("there are three others.")], ["1, 2, 3 or 4", "There are only three others."], ["Any number", "There are only three others to know."]]], sol:"AB AC AD BC", y:["Why can’t it be done?", [["One would know everybody, and one would know nobody", Yes("the four numbers would have to be 0, 1, 2 and 3. But 3 and 0 can’t both be true.")], ["The degrees would add to an odd number", "0 + 1 + 2 + 3 = 6. That is even."], ["There aren’t enough people", "It can’t be done with more people either."]], "In any group, two people know the same number of the others."] }
  };
  const QK = { sweet:["list", "list", "loop5"], mild:["all4", "star6", "all5", "list"], med:["two6", "deg5", "tree5"], spicy:["three6", "odd5", "odd1", "diff4"] };
  function mkList(S0){ const n = pick([4, 5]), N = S0 || rndN(n, n + rnd(0, 1)), P = layN(N), P2 = layN(N, { not:P, many:crossN(N, P) ? 0 : 1 }); return { kind:"mk", id:"list", N:cpN(N), P:r2(P), P2:r2(P2) }; }
  /* what a task is, wherever it is needed: a list of joins is made from the question */
  function taskOf(q){
    if(q.id === "deg"){ const N = q.N, s = q.d.reduce((a, b) => a + b, 0); return { id:"deg", can:true, rw:`Total of the degrees: ${s}`, t:"Your own degrees", h:`${cap(wN(q.d.length))} vertices with degrees ${listAnd(q.d.map(String))}.`, n:q.d.length, no:s % 2 === 1, chk:M => [[`The degrees are ${listAnd(q.d.map(String))}`, sortD(degN(M)).join() === sortD(q.d).join()]], solN:N, solP:q.P, pl:["What do the degrees add to?", [[String(s), Yes(`${q.d.join(" + ")}.`)], [String(s + 1), "Add them again."], [String(q.d.length), "That is the number of vertices."]]], y:["Why can’t it be done?", [[`${s} is odd`, Yes("every edge has two ends, so the degrees always add to an even number.")], ["There are too many edges", "You can draw as many edges as you like."], ["There are too few vertices", "It is the total that matters."]], "The degrees always add to an even number."] }; }
    if(q.id !== "list") return Object.assign({ id:q.id, can:LV5[q.id] > 1 }, MK[q.id]);
    const N = q.N, m = N.E.length, nm = q.nm || LET, L = joinsH(N, nm);
    return { id:"list", t:"Draw it", h:`Joined: ${L}.`, short:1, n:N.n, nm, chk:M => { const miss = N.E.filter(([a, b], i) => joined(M, a, b) < N.E.slice(0, i + 1).filter(e => sigN({ n:9, E:[e] }) === sigN({ n:9, E:[[a, b]] })).length).length, more = M.E.filter(([a, b], i) => M.E.slice(0, i + 1).filter(e => sigN({ n:9, E:[e] }) === sigN({ n:9, E:[[a, b]] })).length > joined(N, a, b)).length; return [[miss ? `${miss} still to draw` : "Every join is there", !miss], [more ? `${more} that shouldn’t be there` : "Nothing extra", M.E.length > 0 && !more]]; }, solN:N, solP:q.P,
      pl:["How many edges will there be?", [[String(m), Yes("one for each join in the list.")], [String(2 * m), "Each join in the list is one edge, not two."], [String(N.n === m ? m + 2 : N.n), N.n === m ? "Count the joins in the list." : "That is the number of vertices."]]], two:{ N, P:q.P2, same:true, y:"the list of joins is the same for both. Only the dots have moved." } };
  }

  /* ---------------- making one, and what the steps and pictures need ---------------- */
  let lastL = "", flip = {};
  const turn = k => { flip[k] = !flip[k]; return flip[k]; };
  function atLev(t, l, i){
    const base = { tab:t, l }; let z;
    if(t === 1) z = { kind:"map", m:QM[l][i == null ? rnd(0, QM[l].length - 1) : i] };
    else if(t === 2){ const id = QS[l][i == null ? rnd(0, QS[l].length - 1) : i]; z = { kind:FITS[id] ? "fit" : "sys", id }; }
    else if(t === 3) z = l === "spicy" ? mkLst(i === 0 ? true : turn("lst")) : mkCnt(l);
    else if(t === 4) z = l === "sweet" ? mkLab(i === 0 ? true : turn("lab")) : mkPair(l, i === 0 ? true : turn("un" + l));
    else { const id = QK[l][i == null ? rnd(0, QK[l].length - 1) : i]; z = id === "list" ? mkList() : { kind:"mk", id }; }
    return Object.assign(base, z);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; return atLev(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.m, q.id, q.own, q.N, q.P, q.v1, q.v2, q.d, q.yes, q.A, q.B, q.PA, q.PB, q.same, q.V, q.w]);
  const outcomeOf = () => ["MA5-NET-P-01", "Path: examine and describe a graph/network", true];
  function derive(q){
    if(q.tab === 1){ const M = MAPS[q.m], N = mapN(M), rm = M.k === "rm", w = walkN(N); return { M, N, rm, kon:q.m === "kon", full:!!w, best:bestN(N).e.length, route:w ? routeN(N) : null, d:degN(N) }; }
    if(q.tab === 2){ const Z = q.own ? q.Z : SYS[q.id] || FITS[q.id], N = q.own ? q.N : NT(LET.slice(0, Z.V.length), Z.E); return { Z, N, P:Z.P, nm:Z.V, d:degN(N) }; }
    if(q.tab === 3) return { N:q.N, P:q.P, d:q.kind === "lst" ? q.d : degN(q.N), sum:(q.kind === "lst" ? q.d : degN(q.N)).reduce((a, b) => a + b, 0) };
    if(q.tab === 4){ const m = q.same ? q.kind === "lab" ? [...Array(q.A.n).keys()] : sameN(q.A, q.B) : null; return { A:q.A, B:q.B, m, nA:q.nA || LET, nB:q.nB || (q.kind === "lab" ? LET : LET2), dA:degN(q.A), dB:degN(q.B), seq:sameSeq(q.A, q.B), only:q.same && q.kind === "un" ? mapOnly(q.A, q.B) : null }; }
    const T = taskOf(q), nm = T.nm || LET; return { T, nm, N:T.solN || (T.sol ? NT(LET.slice(0, T.n), T.sol) : null), P:T.solP || ringQ(T.n), two:T.two ? { N:T.two.N || NT(LET.slice(0, T.n), T.two.E), P:T.two.P } : null };
  }

  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const REVEAL = ["keep", "ver", "edg", "vq", "eq", "dg", "cut", "fix", "num", "fit", "d1", "d2", "can", "mat", "ver4", "wit", "diff"];
  /* a name inside a sentence: the pump, the Reds, Tower 3 */
  const theN = x => /^(Warehouse|Packing shed|Pump|Dam|Exchange|Router|Laptop|Phone|TV|Printer|Tablet)$/.test(x) ? `the ${x === "TV" ? x : x.toLowerCase()}` : /^(Reds|Blues|Greens|Golds|Whites)$/.test(x) ? `the ${x}` : esc(x);
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };
  function stepsFor(add0, q, R, set){ ({ map:stepsMap, sys:stepsSys, fit:stepsFit, cnt:stepsCnt, lst:stepsLst, lab:stepsLab, un:stepsUn, mk:stepsMake }[q.kind])(netAdd(add0, q), q, R, set); }
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const LINE = (h, o) => Object.assign({ h }, o || {}), DL = (h, o) => LINE(`<span class="dl">${h}</span>`, o), dg = x => `<b class="dg">${x}</b>`, sumT = (d, s) => `${d.map(dg).join(" + ")} = ${s}`;
  const W = R => R.rm ? { th:"door", ths:"doors", go:"go through", did:"gone through" } : { th:"bridge", ths:"bridges", go:"cross", did:"crossed" };

  /* ---------------- tab 1: a map becomes a network ---------------- */
  function stepsMap(add, q, R, set){
    const { M, N, rm } = R, w = W(R), n = N.n, m = N.E.length, isl = M.land.filter(l => /island/.test(l.w)).length, cnt = M.br.map(b => [b[0], b[1]].join()), pairs = new Set(cnt).size;
    add("try", "Try it", `Click where to start. Then click a ${w.th} to ${w.go} it.`, { dur:500, hands:true, sideKey:"try", side:() => walkCard("try") });
    if(R.full) add("way", "One way that works", "The numbers show the order. There are other ways.", { dur:3200, lin:.12, say:`Start at ${M.land[R.route.s].n}. Every ${w.th} once, and none of them twice.`, w:[SENT(`You can ${w.go} every ${w.th} once.`)] });
    else add("can", "Nobody has done it yet", "Go back and try again if you like.", { ask:askD(`You haven’t found a way. Does that mean there isn’t one?`, [["Not yet. We might have missed it", Yes("to be sure, we need a reason that works for every walk.")], ["Yes, it’s impossible", "You might be right. But how would you prove it to someone who wants to keep trying?"], ["No, there must be a way", "You might be right. Then somebody has to find it."]]), w:[SENT("Is it impossible, or have we not found it yet? <b>Keep this question.</b>")] });
    add("keep", "What matters?", "Think about changing one thing on the map.", { ask:askD("Which change would make it a different puzzle?", [[`Take a ${w.th} away`, Yes(rm ? "it changes which places are joined. Move the walls, and it is still the same puzzle." : "it changes which places are joined. Change the shape of the land, or stretch a bridge, and it is still the same puzzle.")], [rm ? "Make room A bigger" : "Make an island rounder", `The same ${w.ths} still join the same places.`], [rm ? "Paint the doors" : "Make a bridge longer", `The same ${w.ths} still join the same places.`]]), w:[SENT(`Only one thing matters: <b>which places are joined</b>.`, { gate:"keep" })] });
    add("dots", "Keep only what matters", "Watch the rest go.", { dur:3200, lin:.16, say:`Each ${rm ? "room" : "piece of land"} becomes a dot. Each ${w.th} becomes a line.` });
    add("ver", "Count the dots", "A dot is a <b>vertex</b>. More than one: <b>vertices</b>. Some people say <b>nodes</b>.", { ask:askD("How many vertices are there?", [[String(n), Yes(rm ? `${wN(n - 1)} rooms, and outside.` : q.m === "kon" ? "the island, the two sides of the river, and the east side." : `${wN(isl)} ${isl === 1 ? "island" : "islands"} and the two sides of the river.`)], [String(rm ? n - 1 : isl), rm ? "You can go outside too, so outside is a vertex." : "The two sides of the river are land too."], [String(m), `That is the number of ${w.ths}.`]]), w:[LINE(`Vertices: ${GR(n)}`, { gate:"ver" })] });
    add("edg", "Count the lines", "A line is an <b>edge</b>.", { ask:askD("How many edges are there?", [[String(m), Yes(`one for every ${w.th}.`)], pairs < m ? [String(pairs), "Two bridges can join the same two places. That is two edges."] : [String(m - 1), "Count again. Touch each line as you count it."], [String(n), "That is the number of vertices."], [String(m + 1), "Count again. Touch each line as you count it."]]), w:[LINE(`Edges: ${GR(m)}`, { gate:"edg" })] });
    add("name", "It has a name", "It isn’t the kind of graph that has axes.", { dur:900, say:"Dots joined by lines are a <b>network</b>. It is also called a <b>graph</b>. The two words mean the same thing.", w:[SENT("A <b>network</b>, or <b>graph</b>: vertices joined by edges.")] });
    if(set.what) add("lost", "What did we lose?", "Compare the map with the network.", { ask:askD("What can’t the network tell you?", [[rm ? "How big each room is" : "How long each bridge is", Yes(rm ? "every room is just a dot now." : "the lines can be any length.")], [`How many ${w.ths} there are`, "Count the edges."], ["Which places are joined", "That is exactly what the lines show."]]) });
    add("live", "Explore", `Go back to the map, and try the ${w.ths} again on the network.`, liveD());
  }

  /* ---------------- tab 2: what the dots and lines are ---------------- */
  function stepsSys(add, q, R, set){
    const Z = R.Z, nm = R.nm, c = Z.cut, D = R.d[Z.dg.v];
    if(Z.vq) add("vq", "What is a dot?", "A dot is a <b>vertex</b>.", { ask:askD("What does each vertex stand for?", Z.vq), w:[DL(`A vertex: ${String(Z.vq[0][0]).toLowerCase()}`, { gate:"vq" })] });
    if(Z.eq) add("eq", "What is a line?", "A line is an <b>edge</b>.", { ask:askD(Z.eq.q, Z.eq.L), w:[DL(Z.eq.w, { gate:"eq" })] });
    add("dg", "Count the lines at one dot", `${cap(theN(nm[Z.dg.v]))} has <b>degree</b> ${D}: that is how many edge ends are there.`, { ask:askD(Z.dg.q, Z.dg.L), w:[DL(`Degree of ${theN(nm[Z.dg.v])} = ${dg(D)}`)] });
    if(c) add("cut", "Take one out", c.say, { ask:askD(c.q, c.L), w:[SENT(c.lost.length ? `${cap(listAnd(c.lost.map(i => theN(nm[i]))))} ${c.lost.length === 1 ? "is" : "are"} cut off without ${theN(nm[c.v])}.` : `Nothing else is cut off without ${theN(nm[c.v])}.`, { gate:"cut" })] });
    if(set.what && Z.fix) add("fix", Z.fix.e ? "Make it safer" : "The weak spot", Z.fix.e ? "Think about two different ways out of Tower 5." : "Everything is working again. Now take out a different one.", { ask:askD(Z.fix.q, Z.fix.L) });
    if(set.what && Z.lim) add("lim", "What is left out?", "The network keeps only the joins.", { ask:askD("What can’t this network tell you?", Z.lim) });
    add("live", "Explore", "Click a dot to take it out. Click it again to put it back.", liveD());
  }
  function stepsFit(add, q, R, set){
    const Z = R.Z, nm = R.nm, c = Z.cut, D = R.d[Z.dg.v];
    add("fit", "What could it be?", "Look at which dots are joined. Where they are doesn’t matter.", { ask:askD("Which of these could this network show?", Z.fit), w:[SENT(`It could be: ${Z.fit[0][0].charAt(0).toLowerCase() + Z.fit[0][0].slice(1)}.`, { gate:"fit" })] });
    add("dg", "Count the lines at one dot", "The <b>degree</b> of a vertex is how many edge ends are there.", { ask:askD(Z.dg.q, Z.dg.L), w:[DL(`Degree of ${theN(nm[Z.dg.v])} = ${dg(D)}`)] });
    if(Z.num) add("num", "Count them all", "Every edge has two ends.", { ask:askD(Z.num.q, Z.num.L), w:[LINE(`Edges: ${GR(R.N.E.length)}`, { gate:"num" })] });
    if(c) add("cut", "Take one out", c.say, { ask:askD(c.q, c.L), w:[SENT(c.lost.length ? `Everything joined only through ${theN(nm[c.v])} is cut off.` : `Without ${theN(nm[c.v])}, there is still a way round.`, { gate:"cut" })] });
    add("live", "Explore", "Click a dot to take it out. Click it again to put it back.", liveD());
  }

  /* ---------------- tab 3: count the ends ---------------- */
  const degAsk = (R, v, nm) => { const z = degL(R, v, nm); return askD(z.q, z.L); };
  function degL(R, v, nm){
    const N = R.N, d = R.d[v], L = nm[v], lp = joined(N, v, v), nb = new Set(inc(N, v).map(z => z[1]).filter(x => x !== v)), dbl = [...nb].find(x => joined(N, v, x) > 1), hop = [[String(d), Yes(`${wN(d)} edge ${d === 1 ? "end is" : "ends are"} at ${L}.${lp ? " The loop has both of its ends there." : ""}`)]];
    if(lp) hop.push([String(d - lp), `Look at the loop. Both of its ends are at ${L}, so it counts twice.`]); if(dbl != null) hop.push([String(d - (joined(N, v, dbl) - 1)), `${L} and ${nm[dbl]} are joined twice. Both of those edges end at ${L}.`]);
    hop.push([String(d + 1), `Count only the ends that touch ${L}.`], [String(Math.max(0, d - 1)), `Go right round ${L}, one end at a time.`], [String(N.E.length), "That is how many edges there are altogether."]); return { q:`What is the degree of ${L}?`, L:hop };
  }
  function stepsCnt(add, q, R, set){
    const nm = q.nm || LET, s = R.sum, m = R.N.E.length;
    add("d1", "Count the ends", `The <b>degree</b> of a vertex is the number of edge ends at it.`, { ask:degAsk(R, q.v1, nm), w:[DL(`Degree of ${esc(nm[q.v1])} = ${dg(R.d[q.v1])}`, { gate:"d1" })] });
    add("d2", "And this one?", joined(R.N, q.v2, q.v2) ? "An edge from a vertex to itself is a <b>loop</b>." : "Go right round it, one end at a time.", { ask:degAsk(R, q.v2, nm), w:[DL(`Degree of ${esc(nm[q.v2])} = ${dg(R.d[q.v2])}`, { gate:"d2" })] });
    add("all", "Every vertex", "The degree is written beside each one.", { dur:1500, say:`Add them up: ${R.d.join(" + ")} = <b>${s}</b>.`, w:[LINE(sumT(R.d, s))] });
    add("two", "How many edges?", "Look at the two ends of one edge.", { ask:askD(`The degrees add to ${s}. How many edges are there?`, [[String(m), Yes(`every edge has two ends, so it was counted twice. ${s} ÷ 2 = ${m}.`)], [String(s), "Each edge has two ends, so it was counted twice."], [String(R.N.n === m ? m + 1 : R.N.n), R.N.n === m ? "Halve the total: every edge has two ends." : "That is the number of vertices."]]), w:[LINE(`${s} = 2 × ${GR(m)} ${m === 1 ? "edge" : "edges"}`, { gate:"two" })] });
    if(set.what) add("lone", "An odd one", "Think about the total.", { ask:askD("Could a network have exactly one vertex with an odd degree?", [["No, never", Yes("the degrees always add to an even number, so the odd ones come in pairs.")], ["Yes, with enough edges", "Every new edge adds 2 to the total. It is always even."], ["Yes, with a loop", "A loop adds 2 to one degree. An odd degree stays odd."]]), w:[SENT("The degrees always add to an even number.", { gate:"lone" })] });
    add("live", "Explore", "Click two dots to join them. Click an edge to take it away.", liveD());
  }
  function stepsLst(add, q, R, set){
    const d = R.d, s = R.sum, m = R.N.E.length, L = listAnd(d.map(String)), rep = d.find((x, i) => d.indexOf(x) !== i);
    add("can", "Can it be made?", "Here are the vertices, with all of their edge ends. Nothing is joined yet.", { ask:askD(`Can a network have the degrees ${L}?`, q.yes ? [["Yes", Yes(`${s} ends make ${m} pairs.`)], ["No, the total is odd", `${d.join(" + ")} = ${s}.`], rep != null ? [`No, there is more than one ${rep}`, "Different vertices can have the same degree."] : null] : [["No, the total is odd", Yes(`${s} ends can’t all be put into pairs.`)], ["Yes", `${d.join(" + ")} = ${s}. Every edge needs two ends.`], rep != null ? [`No, there is more than one ${rep}`, "Different vertices can have the same degree."] : null]), w:[LINE(sumT(d, s))] });
    add("pair", "Join the ends in pairs", q.yes ? "Every edge uses up two ends." : "Every edge uses up two ends. Watch the last one.", { dur:2200, say:q.yes ? "Two ends make an edge. None are left over." : `${edN(m)}, and <b>one end is left over</b>.`, w:q.yes ? [] : [SENT("One end is left over.")] });
    if(q.yes){ add("two", "How many edges?", "Two ends for each one.", { ask:askD(`${s} ends. How many edges?`, [[String(m), Yes(`${s} ÷ 2 = ${m}.`)], [String(s), "That is the number of ends."], [String(2 * s), "Each edge uses two ends, so halve it."]]), w:[LINE(`${s} = 2 × ${GR(m)} ${m === 1 ? "edge" : "edges"}`, { gate:"two" })] }); }
    else add("mend", "Put it right", "Change as little as you can.", { ask:askD("What is the smallest change that would work?", [["Make one degree 1 more, or 1 less", Yes(`the total would be ${s + 1} or ${s - 1}, and that is even.`)], ["Add a vertex of degree 2", `The total would be ${s + 2}. Still odd.`], d.filter(x => x % 2).length > 1 ? ["Make every degree even", "That would work, but it changes more than you need to."] : ["Make two of the degrees 1 more", `The total would be ${s + 2}. Still odd.`]]) });
    if(set.what) add("lone", "How many odd ones?", "Which degrees in the list are odd?", { ask:askD("How many vertices can have an odd degree?", [["0, 2, 4 or any even number", Yes("odd numbers have to come in pairs to make an even total.")], ["Only 0", q.yes && d.some(x => x % 2) ? `This one has ${wN(d.filter(x => x % 2).length)}.` : "One edge joining two dots gives two vertices of degree 1."], ["Any number", "The total has to be even."]]), w:[SENT("Vertices with an odd degree come in pairs.", { gate:"lone" })] });
    add("live", "Explore", "Click two dots to join them. Click an edge to take it away.", liveD());
  }

  /* ---------------- tab 4: the same network? ---------------- */
  const ltr = (nm, e) => `${nm[Math.min(e[0], e[1])]}–${nm[Math.max(e[0], e[1])]}`;
  const edN = e => `${e} ${e === 1 ? "edge" : "edges"}`;
  const same_ = t => S.q.same ? t : "These two can’t be made to match. Drag the dots to make the other drawing of the first one.";
  function stepsLab(add, q, R, set){
    const { A, B } = R, ea = q.ea != null ? ltr(LET, A.E[q.ea]) : "", eb = q.eb != null ? ltr(LET, B.E[q.eb]) : "", same = q.same;
    add("look", "What should we check?", "They don’t look alike. That might not matter.", { ask:askD("What tells you if two drawings show the same network?", [["Which dots are joined", Yes("nothing else matters.")], ["Where the dots are", "A dot can go anywhere."], ["How long the lines are", "A line can be any length."]]) });
    add("list", "List the joins", "Go through the letters in order.", { dur:900, say:"Write down every join in the first drawing. Then look for each one in the second.", w:[DL(`First: ${joinsH(A, LET)}`), DL(`Second: ${joinsH(B, LET)}`)] });
    add("ver4", "Is it the same network?", "Compare the two lists.", { ask:askD("Do the two drawings show the same network?", same ? [["Yes, the joins are the same", Yes("every join in one list is in the other.")], ["No, they look different", "Looks don’t matter. Compare the two lists."], ["No, one has more edges", `They both have ${A.E.length}.`]] : [[`No, ${ea} is only in the first`, Yes(`and ${eb} is only in the second.`)], ["Yes, the joins are the same", "Check each join in the first list against the second."], ["No, one has more edges", `They both have ${A.E.length}.`]]), w:[SENT(same ? "The same joins: the same network." : "Different joins: a different network.", { gate:"ver4", ans:true })] });
    if(same) add("gl", "Move the dots", "Nothing is cut and nothing is joined.", { dur:2800, lin:.12, say:"The first drawing moves to the places in the second. Every line goes with its dots." });
    else add("dif", "Look at the join that changed", "One line has gone, and a new one is there.", { dur:900, say:`<b>${ea}</b> has gone and <b>${eb}</b> is new. Moving the dots can’t do that.` });
    add("live", "Explore", same_("Drag the dots on the first drawing until it looks like the second."), liveD());
  }
  function stepsUn(add, q, R, set){
    const { A, B, dA, dB, m, nA, nB, only } = R, Z = q.look ? LOOK[q.look] : null, n = A.n, e = A.E.length, sA = sortD(dA), sB = sortD(dB);
    add("nums", "Count first", "The letters are different this time.", { ask:askD(`Both have ${n} vertices and ${edN(e)}. Is that enough to say they are the same network?`, [["No, we have to check more", Yes("the same numbers can be joined in different ways.")], ["Yes, the numbers match", "The same number of edges can join different vertices."], ["No, they look different", "How they look doesn’t matter."]]), w:[DL(`Both: ${n} vertices, ${edN(e)}`)] });
    const seq = R.seq; add("degs", "Compare the degrees", "Put the degrees in order, biggest first.", { ask:seq ? askD("What do the degrees tell you?", [["They could be the same network", Yes("the degrees match. That still doesn’t prove it.")], ["They must be the same network", "Two different networks can have the same degrees."], ["They are different networks", `Put them in order. Both are ${sA.join(", ")}.`]]) : askD("What do the degrees tell you?", [["They are different networks", Yes("moving a dot doesn’t change its degree, so the lists would have to match.")], ["They could be the same network", "Put the degrees in order and compare them."], ["Nothing", "Moving a dot doesn’t change its degree."]]), w:[DL(`First: ${sA.map(dg).join(", ")}`), DL(`Second: ${sB.map(dg).join(", ")}`)].concat(seq ? [] : [SENT("Different degrees: a different network.", { gate:"degs", ans:true })]) });
    if(seq && m){
      if(only){ const [v, w] = only, o = [...dB.keys()].filter(i => i !== w).sort((a, b) => dB[b] - dB[a]); add("mat", "Match one vertex", `${nA[v]} is the only one with degree ${dA[v]}.`, { ask:askD(`Which vertex goes with ${nA[v]}?`, [[nB[w], Yes(`it is the only one in the second drawing with degree ${dA[v]}.`)], [nB[o[0]], `${nB[o[0]]} has degree ${dB[o[0]]}.`], [nB[o[1]], `${nB[o[1]]} has degree ${dB[o[1]]}.`]]), w:[DL(`${nA[v]} goes with ${nB[w]}`, { gate:"mat" })] }); }
      add("rest", "Match the rest", "Work outwards, one join at a time.", { dur:1100, say:"If two vertices are joined in the first, their partners are joined in the second. Check every edge.", w:[LINE(`<table class="joinT"><tr><th>First</th>${m.map((w, v) => `<td>${nA[v]}</td>`).join("")}</tr><tr><th>Second</th>${m.map(w => `<td>${nB[w]}</td>`).join("")}</tr></table>`, { tab:true })] });
      add("gl", "Move the dots", "Nothing is cut and nothing is joined.", { dur:2800, lin:.12, say:"Every dot in the first moves to its partner in the second. Every edge fits. <b>It is the same network.</b>", w:[SENT("Every edge matches: the same network.", { ans:true })] });
    }
    if(seq && !m && Z) add("wit", "Look more closely", Z.tip, { ask:askD(Z.q, Z.L), w:[SENT(Z.w, { gate:"wit" }), SENT("So they are different networks.", { gate:"wit", ans:true })] });
    if(set.what) add("lesson", "What have we learned?", "Think about each check that we made.", { ask:askD(seq && m ? "What proves that two networks are the same?" : "What proves that two networks are different?", seq && m ? [["Matching every vertex, so that every edge fits", Yes("that is the only check that proves it.")], ["The same number of edges", "Different networks can have the same number of edges."], ["The same degrees", "Different networks can have the same degrees."]] : [["One thing that moving the dots can’t change", Yes("such as the degrees, or the number of pieces.")], ["They look different", "Move the dots and they might look the same."], ["The letters are different", "The letters are only names."]]) });
    add("live", "Explore", same_("Drag the dots on the first drawing until it looks like the second."), liveD());
  }

  /* ---------------- tab 5: make one ---------------- */
  function stepsMake(add, q, R, set){
    const T = R.T, Q_ = T.pl;
    add("plan", "Think first", "Before you draw anything.", { ask:askD(Q_[0], Q_[1]), w:[DL(T.rw || `Edges: ${Q_[1][0][0]}`, { gate:"plan" })] });
    add("make", "Make it", "Click two dots to join them. Click an edge to take it away.", { dur:600, hands:true, sideKey:"make", side:() => makeCard("make") });
    if(T.no){ add("why", "Why not?", "However many times you try, something is always wrong.", { ask:askD(T.y[0], T.y[1]), w:[SENT("It can’t be done.", { ans:true, gate:"why" }), SENT(T.y[2], { gate:"why" })] }); }
    else {
      add("one", "One answer", "Yours might look different, and still be right.", { dur:1400, say:() => `Check it.<ul class="ck">${T.chk(R.N).map(z => `<li class="${z[1] ? "y" : ""}">${z[0]}</li>`).join("")}</ul>` });
      if(R.two) add("diff", "Here is another drawing", "Look at the joins, not at the dots.", { ask:askD("Is this the same network?", T.two.same ? [["Yes, the same joins", Yes(T.two.y)], ["No, it looks different", "Looks don’t matter. Check who is joined to whom."], ["No, it has more edges", "Count the edges in each one."]] : [["No, it is a different network", Yes(`${T.two.y} It fits the task too, so there is more than one answer.`)], ["Yes, the same joins", "Look at the pieces, the degrees, or three that are all joined."], ["It doesn’t fit the task", "Check it. It does everything the task asks for."]]), w:[SENT(T.two.same ? "One network can be drawn in many ways." : "Two different networks fit the task.", { gate:"diff" })] });
    }
    add("live", "Explore", "Make a new one, or take a challenge.", liveD());
  }

  /* =====================================================================
     THE BOARD
     ===================================================================== */
  function sceneRaw(k){ if(!S.q || !S.R || !ST[k]) return []; const sp = []; ({ map:scMap, sys:scSys, fit:scSys, cnt:scCnt, lst:scLst, lab:scTwo, un:scTwo, mk:scMake }[S.q.kind])(sp, k); return sp; }
  const liveAt = k => isS(k, "live") && !G.card ? needLive() : null, only = (k, id) => isS(k, id) ? rv(k, id) : 0;
  const ICO = {   // 24 × 24 lines, from Tabler Icons (MIT licence, © 2020–2026 Paweł Kuna)
    user:"M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2", plane:"M16 10h4a2 2 0 0 1 0 4h-4l-4 7h-3l2 -7h-4l-2 2h-3l2 -4l-2 -4h3l2 2h4l-2 -7h3l4 7", package:"M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5M12 12l8 -4.5M12 12l0 9M12 12l-8 -4.5",
    tower:"M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M16.616 13.924a5 5 0 1 0 -9.23 0M20.307 15.469a9 9 0 1 0 -16.615 0M9 21l3 -9l3 9M10 19h4", drop:"M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546",
    router:"M3 15a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -4M17 17l0 .01M13 17l0 .01M15 13l0 -2M11.750 8.750a4 4 0 0 1 6.500 0M8.500 6.500a8 8 0 0 1 13 0", laptop:"M3 19l18 0M5 7a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1l0 -8", phone:"M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14M11 4h2M12 17v.01",
    tv:"M3 9a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -9M16 3l-4 4l-4 -4", tablet:"M5 4a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1v-16M11 17a1 1 0 1 0 2 0a1 1 0 0 0 -2 0", printer:"M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4",
    bus:"M4 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M16 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 17h-2v-11a1 1 0 0 1 1 -1h14a5 7 0 0 1 5 7v5h-2m-4 0h-8M16 5l1.500 7l4.500 0M2 10l15 0M7 5l0 5M12 5l0 5", ball:"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7l4.760 3.450l-1.760 5.550h-6l-1.760 -5.550l4.760 -3.450M12 7v-4m3 13l2.500 3m-.740 -8.550l3.740 -1.450m-11.440 7.050l-2.560 2.950m.740 -8.550l-3.740 -1.450", folder:"M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2H5a2 2 0 0 1 -2 -2V6a2 2 0 0 1 2 -2"
  };
  const icoS = (key, p, r, ic, c, o) => rawS(key, `<path transform="translate(${f1(p[0] - r * .68)} ${f1(p[1] - r * .68)}) scale(${(r * 1.36 / 24).toFixed(4)})" d="${ICO[ic]}" fill="none" stroke="${c}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>`, { z:4, o });
  const crossS = (sp, key, p, r, o) => { const d = r * .62; sp.push(lnS(key + "a", [p[0] - d, p[1] - d], [p[0] + d, p[1] + d], COL.red, { sw:G.u * .26, z:4, o }), lnS(key + "b", [p[0] - d, p[1] + d], [p[0] + d, p[1] - d], COL.red, { sw:G.u * .26, z:4, o })); };
  const ringS = (sp, key, p, r, c, o) => sp.push({ t:"cir", k:key, x:p[0], y:p[1], r:r + G.u * .34, c, sw:G.u * .22, o, z:2 });

  /* ---------------- tab 1 ---------------- */
  const mAt = k => { const k0 = IDX.keep, k1 = IDX.dots, was = S.votes.keep != null ? .2 : 0, L = liveAt(k); return L ? L.m : k < k0 ? 0 : k === k0 ? .2 * rv(k, "keep") : k < k1 ? was : k === k1 ? lerp(was, 1, ease(pg(k, "dots", .06, .92))) : 1; };
  function scMap(sp, k){
    const { M, route } = S.R, u = G.u, b = roomK(k), F = mapF(insetB(b, u * .1, u * .1)), m = mAt(k), L = !G.card && (isS(k, "try") || isS(k, "live")) ? needLive() : null, w = L ? wOf(isS(k, "try") ? "try" : "live") : null; G.mf = { F, m };
    let used = null, wk = w, t = L ? L.t : 1;
    if(isS(k, "way")){ const e = pg(k, "way", .1, .95) * route.e.length, j = Math.min(route.e.length, Math.floor(e + 1e-6)); let at = route.s; used = new Map(); route.e.slice(0, j).forEach((x, i) => { used.set(x, i + 1); at = far(S.R.N, x, at); }); wk = { at, used:[] }; if(j < route.e.length && e - j > .001){ wk.mv = { e:route.e[j], from:at }; wk.at = far(S.R.N, route.e[j], at); t = e - j; } }
    else if(w){ used = new Map(); w.used.forEach((x, i) => { if(!(w.mv && t < .5 && i === w.used.length - 1)) used.set(x, i + 1); }); }
    mapS(sp, "m", F, M, m, { used, nums:isS(k, "edg") ? rv(k, "edg") : null, vnums:isS(k, "ver") ? rv(k, "ver") : null });
    if(wk) walkerS(sp, "wk", F, M, wk, t, m);
  }
  const far = (N, e, v) => N.E[e][0] === v ? N.E[e][1] : N.E[e][0];

  /* ---------------- tab 2 ---------------- */
  const rS = () => G.u * 1.24;
  function placeSys(k){ const u = G.u, b = roomK(k), R = S.R; return fitP(R.P, insetB(b, Math.min(u * 3.6, b.w * .15), u * 2.5), 2); }
  function scSys(sp, k){
    const R = S.R, Z = R.Z, N = R.N, nm = R.nm, u = G.u, r = rS(), P = placeSys(k), L = liveAt(k), fit = S.q.kind === "fit", nf = fit ? (G.card ? 0 : rv(k, "fit")) : 1; G.pv = P;
    const sg = (id, a, z) => isS(k, id) ? seg(G.e, a == null ? .35 : a, z == null ? .9 : z) : 0, vq = only(k, "vq"), fx = Z.fix, addE = fx && fx.e ? Math.max(only(k, "fix")) : 0;
    let out = null, lost = [], lo = 0, oo = 0, from = null;
    if(isS(k, "cut")){ out = Z.cut.v; oo = sg("cut"); lost = Z.cut.lost; lo = rv(k, "cut"); from = Z.cut.from; } else if(isS(k, "fix")){ if(fx.e){ out = Z.cut.v; oo = 1; lost = Z.cut.lost; lo = 1 - rv(k, "fix"); } else { out = fx.v; oo = lo = rv(k, "fix"); lost = fx.lost; } }
    const gone = L ? new Set(L.out) : new Set(out != null ? [out] : []), a = L ? 1 : oo, eo = i => N.E[i].slice(0, 2).some(v => gone.has(v)) ? 1 - .88 * a : 1; let far_ = new Set(lost), fa = lo;
    if(L){ const pc = piecesN(N, gone), sz = {}; pc.p.forEach(c => { if(c >= 0) sz[c] = (sz[c] || 0) + 1; }); const big = Object.keys(sz).sort((x, y) => sz[y] - sz[x])[0]; far_ = new Set([...pc.p.keys()].filter(v => pc.p[v] >= 0 && String(pc.p[v]) !== big)); fa = 1; }
    const eqE = isS(k, "eq") ? Z.eq.e : -1, D = isS(k, "dg") ? Z.dg.v : -1;
    netS(sp, "s", N, P, { nm:null, r, eo, ec:i => i === eqE ? COL.step : null, ew:i => i === eqE ? 1.9 : 1, vf:v => mix2(mix2("#ffffff", "#ffedd5", vq), "#fce7f3", far_.has(v) ? fa : 0), vc:v => far_.has(v) && fa > .4 ? COL.unk : vq > .5 ? COL.step : COL.tealD, vo:v => gone.has(v) ? 1 - .62 * a : 1 });
    if(fx && fx.e && isS(k, "fix") && addE > .003) sp.push(plS("sx", partP(edgeP({ n:N.n, E:N.E.concat([fx.e]) }, P, N.E.length), 0, Math.max(.02, addE)), COL.ans, { sw:u * .3, z:1 }));
    if(D >= 0){ ringS(sp, "sr", P[D], r, COL.times, 1); endS(sp, "sd", N, P, D, sg("dg", .3, 1), { r }); }
    if(from != null) ringS(sp, "sf", P[from], r, COL.times, 1);
    P.forEach((p, v) => {
      const g = gone.has(v) ? 1 - .6 * a : 1; if(nf > .003 && Z.ic !== "") sp.push(icoS("si" + v, p, r, (Z.IC || [])[v] || Z.ic || "user", far_.has(v) && fa > .4 ? "#9d174d" : COL.tealD, g * nf));
      if(gone.has(v)) crossS(sp, "sc" + v, p, r, a);
      const fs = u * .92, dy = r + fs * 1.4, up = r + fs * .72, w = txW(nm[v], fs, "ui") / 2; if(nf > .003) sp.push(txS("sn" + v, p[0], R.P[v][1] < .3 ? p[1] - up : p[1] + dy, esc2(nm[v]), { fs, cls:"ui", c:gone.has(v) && a > .5 ? COL.muted : COL.ink, o:nf, z:4, pri:8, alts:[{ x:p[0], y:R.P[v][1] < .3 ? p[1] + dy : p[1] - up }, { x:p[0] + r + w + fs * .55, y:p[1] + fs * .34 }, { x:p[0] - r - w - fs * .55, y:p[1] + fs * .34 }, { x:p[0] + w * .8, y:p[1] + dy }, { x:p[0] - w * .8, y:p[1] + dy }, { x:p[0] + w * .8, y:p[1] - up }, { x:p[0] - w * .8, y:p[1] - up }] }));
    });
  }
  const esc2 = s => String(s).replace(/[~\[\]^_{}]/g, "");

  /* ---------------- tab 3 ---------------- */
  const room3 = k => insetB(roomK(k), G.u * 2.6, G.u * 2.6);
  function scCnt(sp, k){
    const R = S.R, N = R.N, q = S.q, nm = q.nm || LET, u = G.u, L = liveAt(k); if(L){ scBuild(sp, k, "live", room3(k)); return; }
    const P = fitP(R.P, room3(k), 1.5), v = isS(k, "d1") ? q.v1 : isS(k, "d2") ? q.v2 : -1, two = isS(k, "two"), e0 = N.E.findIndex(e => e[0] !== e[1]);
    netS(sp, "n", N, P, { nm:lets(nm, N.n), ec:i => two && i === e0 ? COL.step : null, ew:i => two && i === e0 ? 1.8 : 1 });
    if(v >= 0){ ringS(sp, "nr" + v, P[v], vR(), COL.times, 1); endS(sp, "nd" + v, N, P, v, rv(k, curAsk(k)), {}); }
    if(two){ const pts = edgeP(N, P, e0), d = vR() + u * .95; [pts, pts.slice().reverse()].forEach((Q_, j) => { const p = alongP(Q_, d); sp.push({ t:"cir", k:"ne" + j, x:p[0], y:p[1], r:u * .62, c:"#fff", fill:COL.step, sw:1.6, z:4 }, txS("nf" + j, p[0], p[1] + u * .27, String(j + 1), { fs:u * .78, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4 })); }); }
    if(atS(k, "all")) R.d.forEach((x, i) => { const f = isS(k, "all") ? seg(G.e * R.d.length, i, i + .8) : 1; if(f > .003) tagS(sp, "nt" + i, N, P, i, String(x), { t:{ o:f, fs:u * 1.15 }, fs:u * 1.15 }); });
  }
  const curAsk = k => ST[k] ? ST[k].id : "", lets = (nm, n) => [...Array(n).keys()].map(i => String(nm[i]).length > 2 ? esc2(nm[i]).slice(0, 2) : esc2(nm[i]));
  /* the direction out of a vertex with the most room */
  function freeA(N, P, v){ const A = inc(N, v).map(([i, , s]) => { const pts = edgeP(N, P, i), q = alongP(s ? pts.slice().reverse() : pts, G.u * 2.4); return Math.atan2(q[1] - P[v][1], q[0] - P[v][0]); }), c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], out = Math.atan2(P[v][1] - c[1], P[v][0] - c[0]); const dA = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }; return [...Array(24).keys()].map(i => out + i * Math.PI / 12).sort((x, y) => (Math.min(1.2, ...A.map(a => dA(a, y))) - dA(y, out) * .12) - (Math.min(1.2, ...A.map(a => dA(a, x))) - dA(x, out) * .12))[0]; }
  function scLst(sp, k){
    const R = S.R, N = R.N, q = S.q, u = G.u, L = liveAt(k); if(L){ scBuild(sp, k, "live", room3(k)); return; }
    const P = fitP(R.P, room3(k), 1.5), t = ease(pg(k, "pair", .08, .85)), r = vR();
    const part = i => { const pts = edgeP(N, P, i); let len = 0; for(let j = 1; j < pts.length; j++) len += dist(pts[j - 1], pts[j]); return lerp(clamp((r + u * 1.5) / len, .08, .42), .5, t); };
    N.E.forEach((e, i) => { const f = part(i), pts = edgeP(N, P, i), sw = Math.max(2.6, u * .19); if(f >= .4999){ sp.push(plS("le" + i, pts, COL.line, { sw, z:1 })); return; } sp.push(plS("la" + i, partP(pts, 0, f), COL.line, { sw, z:1 }), plS("lb" + i, partP(pts, 1 - f, 1), COL.line, { sw, z:1 })); });
    if(!q.yes){ const v = q.x, g = freeA(N, P, v), a = P[v], z = [a[0] + (r + u * 1.5) * Math.cos(g), a[1] + (r + u * 1.5) * Math.sin(g)], red = t > .7; sp.push(lnS("lx", a, z, red ? COL.red : COL.line, { sw:Math.max(2.6, u * (red ? .3 : .19)), z:1 })); if(red && atS(k, "pair")) sp.push(txS("lw", z[0] + Math.cos(g) * u * 1.6, z[1] + Math.sin(g) * u * 1.3 + u * .3, "left over", { fs:u * .86, cls:"ui", c:COL.red, o:seg(t, .7, 1), pri:9, alts:[{ x:z[0], y:z[1] - u * .9 }, { x:z[0], y:z[1] + u * 1.4 }, { x:z[0] + u * 3, y:z[1] + u * .3 }, { x:z[0] - u * 3, y:z[1] + u * .3 }] })); }
    netS(sp, "l", { n:N.n, E:[] }, P, { nm:R.d.map(String), nc:() => COL.times });
  }

  /* ---------------- tab 4 ---------------- */
  function twoB(b){ const u = G.u, g = Math.min(u * 3.4, b.w * .1), c = u * 1.5, w = (b.w - g) / 2; return [{ x:b.x, y:b.y + c, w, h:b.h - c }, { x:b.x + w + g, y:b.y + c, w, h:b.h - c }]; }   // side by side at every size, so nothing jumps from one step to the next
  const in4 = B => insetB(B, Math.min(G.u * 2, B.w * .12), Math.min(G.u * 2, B.h * .14)), cap4 = (sp, key, B, t, o) => sp.push(txS(key, B.x + B.w / 2, B.y - G.u * .35, t, { fs:G.u * .9, cls:"ui", c:COL.muted, fix:true, own:true, o:o == null ? 1 : o }));
  /* the part of a look-alike that gives it away */
  function hotOf(look, N){ const d = degN(N), P = piecesN(N), V = new Set(), E = new Set(); if(look === "six"){ if(P.c > 1) P.p.forEach((c, v) => { if(c === 1) V.add(v); }); } else if(look === "three"){ for(let a = 0; a < N.n && !V.size; a++) for(let b = a + 1; b < N.n && !V.size; b++) for(let c = b + 1; c < N.n && !V.size; c++) if(joined(N, a, b) && joined(N, b, c) && joined(N, a, c)) [a, b, c].forEach(v => V.add(v)); } else if(look === "arms"){ const v = d.indexOf(3); inc(N, v).forEach(z => { if(d[z[1]] === 1) V.add(z[1]); }); } else d.forEach((x, v) => { if(x === 3) V.add(v); }); N.E.forEach((e, i) => { if(look === "arms" ? [e[0], e[1]].some(v => V.has(v)) : V.has(e[0]) && V.has(e[1])) E.add(i); }); return { V, E }; }
  function scTwo(sp, k){
    const R = S.R, q = S.q, u = G.u, un = q.kind === "un", L = liveAt(k), [BA, BB] = twoB(insetB(roomK(k), u * .4, u * .2)), PA = fitP(q.PA, in4(BA), 1.6), PB = fitP(q.PB, in4(BB), 1.6), { A, B, m } = R, nA = lets(R.nA, A.n), nB = lets(R.nB, B.n), gl = ease(pg(k, "gl", .08, .9)), past = IDX.gl != null && k > IDX.gl;
    cap4(sp, "cA", BA, "First"); cap4(sp, "cB", BB, L && !q.same ? "The first, drawn another way" : "Second"); G.two = { BA, BB, PA, PB };
    if(L){
      const T = tgt(), LP = fitP(L.P || q.PA, in4(BA), 1.6), TP = fitP(T.P, in4(BB), 1.6), ok = fits4(L); G.two.LP = LP; netS(sp, "a", A, LP, { nm:nA, vc:v => S.drag && S.drag.v === v ? COL.times : ok ? COL.ans : COL.tealD, ec:() => ok ? COL.ans : null }); netS(sp, "z", T.N, TP, { nm:T.nm }); return;
    }
    const ver = isS(k, "ver4") ? rv(k, "ver4") : isS(k, "dif") ? 1 : 0, dA = !q.same && q.ea != null && ver > .4, tags = un && atS(k, "degs") && !past ? (isS(k, "degs") ? seg(G.e, .35, .9) : 1) : 0, mt = isS(k, "mat"), wit = isS(k, "wit") ? rv(k, "wit") : IDX.wit != null && k > IDX.wit && !isS(k, "live") ? 1 : 0, hA = wit > .4 ? hotOf(q.look, A) : null, hB = wit > .4 ? hotOf(q.look, B) : null, part = atS(k, "rest") && m;
    netS(sp, "a", A, PA, { nm:nA, o:1 - .8 * (past ? 1 : gl), ec:i => dA && i === q.ea ? COL.unk : hA && hA.E.has(i) ? COL.step : null, ew:i => dA && i === q.ea || hA && hA.E.has(i) ? 1.9 : 1, vf:v => hA && hA.V.has(v) ? "#ffedd5" : null, vc:v => hA && hA.V.has(v) ? COL.step : null });
    netS(sp, "z", B, PB, { nm:nB, o:past ? 0 : 1 - seg(gl, .75, 1), ec:i => dA && i === q.eb ? COL.unk : hB && hB.E.has(i) ? COL.step : null, ew:i => dA && i === q.eb || hB && hB.E.has(i) ? 1.9 : 1, vf:v => hB && hB.V.has(v) ? "#ffedd5" : null, vc:v => hB && hB.V.has(v) ? COL.step : null });
    if(tags > .003 && !part){ R.dA.forEach((x, v) => tagS(sp, "ga" + v, A, PA, v, String(x), { t:{ o:tags } })); R.dB.forEach((x, v) => tagS(sp, "gb" + v, B, PB, v, String(x), { t:{ o:tags } })); }
    if(mt && R.only){ ringS(sp, "ra", PA[R.only[0]], vR(), COL.times, 1); ringS(sp, "rb", PB[R.only[1]], vR(), COL.times, rv(k, "mat")); }
    if(part && !past) A.E.length && m.forEach((w, v) => tagS(sp, "ha" + v, A, PA, v, `= ${nB[w]}`, { t:{ o:1 - gl, c:COL.ans }, fs:G.u * .86 }));
    if(m && (gl > 0 || past)){ const t = past ? 1 : gl, C = PA.map((p, v) => lerp2(p, PB[m[v]], t)); netS(sp, "c", A, C, { nm:nA, vc:() => COL.ans, ec:() => mix2(COL.line, COL.ans, t) }); if(un) m.forEach((w, v) => { if(t > .75) tagS(sp, "hc" + v, A, C, v, `= ${nB[w]}`, { t:{ o:seg(t, .75, 1), c:COL.ans }, fs:G.u * .86 }); }); }
  }
  const tgt = () => { const q = S.q, R = S.R; return q.same ? { N:R.B, P:q.PB, nm:lets(R.nB, R.B.n) } : { N:R.A, P:q.PC, nm:lets(R.nA, R.A.n) }; };
  /* every vertex near the place of its partner, for some way of matching them */
  let isoK = "", isoL = []; function isosOf(){ const id = qKey + ""; if(isoK !== id){ isoK = id; isoL = S.q.same && S.q.kind === "un" ? sameN(S.R.A, tgt().N, true) : [S.R.A.E.length ? [...Array(S.R.A.n).keys()] : []]; }   // the same letters: A has to go to A
    return isoL; }
  const missOf = (L, m) => { const T = tgt().P; return (L.P || S.q.PA).map((p, v) => dist(p, T[m[v]])); }, bestM = L => isosOf().map(m => [m, missOf(L, m).reduce((a, b) => a + Math.min(b, .6), 0)]).sort((x, y) => x[1] - y[1])[0][0], fits4 = L => isosOf().some(m => missOf(L, m).every(d => d < .13));

  /* ---------------- tab 5, and the board where a network is made ---------------- */
  function scBuild(sp, k, id, b){
    const B = bOf(id), N = B.N, P = fitP(B.P, b, 1.5), T = B.T, d = degN(N), ok = T && T.chk(N).every(z => z[1]), nm = lets(B.nm || LET, N.n), dr = S.drag && S.drag.v != null && !B.mv ? S.drag : null; G.bd = { P, N, id };
    if(dr && dr.moved) sp.push(lnS("bl", P[dr.v], dr.p, COL.times, { sw:G.u * .22, z:1, dash:"7 6" }));
    netS(sp, "b", N, P, { nm, ec:() => ok ? COL.ans : null, vc:v => B.sel === v || dr && dr.v === v ? COL.times : ok ? COL.ans : COL.tealD, vf:v => B.sel === v ? "#ede9fe" : null });
    if(B.sel != null && P[B.sel]) ringS(sp, "br", P[B.sel], vR(), COL.times, 1);
    d.forEach((x, v) => tagS(sp, "bt" + v, N, P, v, String(x), { r:vR() + G.u * .3 }));
  }
  function scMake(sp, k){
    const R = S.R, T = R.T, u = G.u, b = room3(k), L = liveAt(k); if(L){ scBuild(sp, k, "live", b); return; } if(isS(k, "make") && !G.card){ scBuild(sp, k, "make", b); return; }
    const dots = { n:T.n, E:[] }, nm = lets(R.nm, T.n), P0 = fitP(ringQ(T.n), b, 1.5);
    if(!atS(k, "make")){ netS(sp, "b", dots, P0, { nm }); return; }
    if(T.no){ if(!R.N){ netS(sp, "b", dots, P0, { nm }); return; } const P = fitP(R.P, b, 1.5), d = degN(R.N); netS(sp, "b", R.N, P, { nm }); d.forEach((x, v) => tagS(sp, "bt" + v, R.N, P, v, String(x), {})); return; }
    const df = pg(k, "diff"), [BA, BB] = twoB(insetB(roomK(k), u * .4, u * .2)), PO = fitP(R.P, b, 1.5), PL = fitP(R.P, in4(BA), 1.5), P = PO.map((p, i) => lerp2(p, PL[i], ease(df)));
    netS(sp, "b", R.N, P, { nm }); if(df > 0 && R.two){ cap4(sp, "cA", BA, "One answer", df); cap4(sp, "cB", BB, "Another drawing", df); netS(sp, "y", R.two.N, fitP(R.two.P, in4(BB), 1.5), { nm, o:seg(df, .4, 1) }); }
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u);
    if(K === "map"){ const w = W(R), m = R.N.E.length, all = m === 7 && !R.rm ? "all seven bridges" : `every ${w.th}`; return { t:R.kon ? "Seven bridges" : R.M.nm, s:R.kon ? "Königsberg, nearly 300 years ago" : R.rm ? "A made-up house" : "A made-up town", slot:"", fig:fig(430, 268, 12), note:`Can you ${w.go} ${all} once, and none of them twice? Start anywhere and finish anywhere.` }; }
    if(K === "sys") return { t:esc(R.Z.t), s:esc(R.Z.s), slot:"", fig:fig(500, 250, 13), note:R.Z.note };
    if(K === "fit") return { t:"What could it be?", s:"A network with no names on it", slot:"", fig:fig(460, 230, 13), note:"Where the dots are doesn’t matter. Which ones are joined?" };
    if(K === "cnt") return { t:"Count the ends", s:"What is a degree?", slot:"", fig:fig(430, 250, 13), note:"How many edge ends are at each vertex?" };
    if(K === "lst") return { t:"Can it be made?", s:"A list of degrees", slot:`<div class="taskL">${cap(wN(R.d.length))} vertices with degrees ${listAnd(R.d.map(String))}</div>`, fig:fig(400, 220, 13), note:"Stuck? Every edge has two ends." };
    if(K === "lab") return { t:"The same network?", s:"The same letters", slot:"", fig:fig(560, 230, 12.5), note:"They look different. Are they?" };
    if(K === "un") return { t:"The same network?", s:"Different letters", slot:"", fig:fig(560, 230, 12.5), note:"Could you move the dots of one to make the other?" };
    return { t:R.T.t, s:"Make one that fits", slot:`<div class="taskL">${R.T.h}</div>`, note:R.T.id === "list" ? "Put the dots wherever you like." : "There may be one answer, or more than one, or none at all." };
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  function firstLive(){ return { m:1, t:1, w:{}, b:{}, out:[], P:null, msg:"" }; }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const endOn = () => liveOn(), nowId = () => curId() === "live" ? "live" : curId();

  /* ---------------- tab 1: the walk ---------------- */
  const wOf = id => { const L = needLive(); return L.w[id] || (L.w[id] = { at:null, used:[], best:0, msg:"" }); };
  const nxt = w => inc(S.R.N, w.at).filter(([i]) => !w.used.includes(i));
  function walkTo(w, e){ const L = needLive(), from = w.at; w.used.push(e); w.at = far(S.R.N, e, from); w.mv = { e, from }; w.best = Math.max(w.best, w.used.length); w.msg = ""; L.t = 0; goLive({ t:1 }, 620, () => { w.mv = null; }); }
  function landAt(p){ const { F, m } = G.mf, M = S.R.M; if(m > .5) return nearV(dotP(F, M), p, Math.max(dotR(F) * 1.6, 26)); const i = M.land.findIndex((l, j) => inPoly(p, landP(F, M, j, m))); return i < 0 ? null : i; }
  const inPoly = (p, P) => { let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++) if((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  function brAt(p){ const { F, m } = G.mf, M = S.R.M, r = m > .5 ? 16 : Math.max(14, F.s * 3.4); return M.br.map((b, i) => { const L = brP(F, M, i, m); return [i, Math.min(...L.slice(1).map((q, j) => dSeg(p, L[j], q)))]; }).filter(z => z[1] < r).sort((a, b) => a[1] - b[1]).map(z => z[0])[0]; }
  function walkTap(p){
    const w = wOf(nowId()), c = W(S.R), N = S.R.N; let i = landAt(p); const e = i != null && G.mf.m > .5 ? null : brAt(p);
    if(w.at == null){ if(i == null && e != null) w.msg = `Click ${S.R.rm ? "a room" : "some land"} to start from.`; else if(i != null){ w.at = i; w.msg = ""; } return true; }
    if(e != null){ if(w.used.includes(e)) w.msg = `You’ve already ${c.did} that one.`; else if(!N.E[e].slice(0, 2).includes(w.at)) w.msg = `That ${c.th} isn’t at ${S.R.M.land[w.at].n}, where you are.`; else walkTo(w, e); return true; }
    if(i != null && i !== w.at){ const L = nxt(w).filter(z => z[1] === i); if(L.length === 1) walkTo(w, L[0][0]); else if(!L.length && !w.used.length){ w.at = i; w.msg = ""; } else w.msg = L.length ? `Which ${c.th}? Click one.` : `There is no ${c.th} left from ${S.R.M.land[w.at].n} to ${S.R.M.land[i].n}.`; return true; }
    return false;
  }
  function walkCard(id){
    const R = S.R, w = wOf(id), c = W(R), n = w.used.length, m = R.N.E.length, nm = i => R.M.land[i].n, nx = w.at == null ? [] : nxt(w), all = n === m;
    const big = `<div class="bigN">${n} of ${m}<small>${c.ths}</small></div>`;
    const say = w.msg ? vsay(w.msg, "ask") : w.at == null ? vsay(`Where will you start?`, "ask") : all ? vsay(`All of them, once each!`, "good") : !nx.length ? vsay(`Stuck. Every ${c.th} at ${nm(w.at)} has been used.`, "bad") : vsay(`You are at ${nm(w.at)}: ${R.M.land[w.at].w}.`, "ask");
    const go = w.at == null ? `<div class="goL"><small>Start at</small>${R.M.land.map((l, i) => chip("st", i, l.n)).join("")}</div>` : nx.length && !all ? `<div class="goL"><small>Go to</small>${nx.map(([i, v]) => chip("go", i, nm(v))).join("")}</div>` : "";
    return `${big}${say}${go}${w.best > n ? `<div class="tryL">Best so far: ${w.best}</div>` : ""}<div class="ovBtns">${chip("undo", 1, "Undo", "", w.at == null)}${chip("again", 1, "Start again", "", w.at == null)}</div>`;
  }

  /* ---------------- tabs 3 and 5: make a network ---------------- */
  function bOf(id){
    const L = needLive(); if(L.b[id]) return L.b[id]; const R = S.R, q = S.q; let B;
    if(q.tab === 5) B = id === "make" ? mkB({ n:R.T.n, E:[] }, ringQ(R.T.n), R.nm, R.T) : mkB({ n:5, E:[] }, ringQ(5), LET, null);
    else B = mkB(cpN(R.N), R.P.map(p => p.slice()), q.nm || LET, null);
    return L.b[id] = B;
  }
  const mkB = (N, P, nm, T) => ({ N, P, nm, T, sel:null, mv:false, hist:[], say:"" }), snap = B => { B.hist.push(JSON.stringify([B.N, B.P])); if(B.hist.length > 60) B.hist.shift(); B.say = ""; };
  const EMAX = 16, tDone = B => !!B.T && B.T.chk(B.N).every(z => z[1]);
  function joinE(B, a, b){ if(B.N.E.length >= EMAX){ B.say = "That is plenty of edges. Take some away first."; return; } if(joined(B.N, a, b) >= (a === b ? 2 : 3)){ B.say = a === b ? "Two loops is enough at one vertex." : "Three edges is enough between two vertices."; B.sel = null; return; } snap(B); B.N.E.push([Math.min(a, b), Math.max(a, b)]); B.sel = null; }
  const nmB = (B, i) => esc(lets(B.nm || LET, 10)[i] || LET[i]);
  function buildTap(B, v, e){
    if(v != null){ if(B.sel == null) { B.sel = v; B.say = ""; } else if(B.sel === v) B.sel = null; else joinE(B, B.sel, v); return; }
    if(e != null){ snap(B); B.N.E.splice(e, 1); B.sel = null; return; } B.sel = null;
  }
  function buildCard(B, id){
    const N = B.N, d = degN(N), m = N.E.length, T = B.T, done = tDone(B), nm = i => nmB(B, i), t3 = S.q.tab === 3, free = id === "live";
    const pal = B.mv ? vsay("Drag the dots to tidy it up.", "ask") : `<div class="goL"><small>${B.sel == null ? "Join" : `${nm(B.sel)} to`}</small>${[...Array(N.n).keys()].map(i => chip("vx", i, i === B.sel ? `${nm(i)} loop` : nm(i), i === B.sel ? " on" : "")).join("")}</div>`;
    const head = T ? `<div class="taskL">${T.h}</div>${done && !(T.no) ? vsay(id === "make" ? "Yes, that fits. Go on to see another one." : "Yes, that fits!", "good") : `<ul class="ck">${T.chk(N).map(z => `<li class="${z[1] ? "y" : ""}">${z[0]}</li>`).join("")}</ul>`}` : "";
    const sum = t3 || T && T.id === "deg" ? `<div class="bigN">${N.n ? sumE(d) : 0}<small>edge ends</small></div>${vsay(`${m} ${m === 1 ? "edge" : "edges"}, with two ends each.`, "ask")}` : `<div class="tryL">${m} ${m === 1 ? "edge" : "edges"}. ${piecesN(N).c === 1 ? "All in one piece." : `In ${wN(piecesN(N).c)} pieces.`}</div>`;
    return `${t3 && T ? `<div class="chal${done ? " done" : ""}">${done ? "Done ✓" : T.h}</div>` : head}${t3 || !T ? sum : ""}${B.say ? vsay(B.say, B.ok ? "good" : "bad") : ""}${pal}<div class="ovBtns">${tog("mvB", B.mv, "Move dots")}${chip("undoB", 1, "Undo", "", !B.hist.length)}${chip("clrB", 1, "Clear", "", !m)}${free && !(T && T.n && !t3) ? chip("dot", -1, "− dot", "", N.n <= 2) + chip("dot", 1, "+ dot", "", N.n >= 8) : ""}</div><div class="ovBtns">${T && T.can && !done ? chip("cant", 1, "It can’t be done") : ""}${free ? chip("chal", 1, T ? done || B.ok ? "Another one" : "Skip this one" : "Give me a challenge", T && (done || B.ok) ? " go" : "") + (T ? chip("chal", 0, "Stop") : "") : ""}</div>`;
  }
  const makeCard = id => buildCard(bOf(id), id), sumE = d => d.reduce((a, b) => a + b, 0);
  /* things to make on tab 3: each one can be done with the dots that are there */
  function chal3(B){
    const n = B.N.n, L = [];
    for(let i = 0; i < 40; i++){
      const r = rnd(0, 7), k = rnd(3, 8), a = rnd(0, n - 1), x = rnd(3, 5);
      const T = r === 0 ? { h:`Make the degrees add to ${2 * k}.`, chk:N => [["", 2 * N.E.length === 2 * k]] } : r === 1 ? { h:`Give ${nmB(B, a)} a degree of ${x}.`, chk:N => [["", degN(N)[a] === x]] } : r === 2 ? { h:"Make exactly two odd degrees, with 5 edges or more.", chk:N => [["", N.E.length >= 5 && oddN(N).length === 2]] } : r === 3 && n > 3 ? { h:"Make exactly four odd degrees.", chk:N => [["", oddN(N).length === 4]] } : r === 4 ? { h:`Make every degree even, with 5 edges or more.`, chk:N => [["", N.E.length >= 5 && !oddN(N).length && degN(N).every(z => z)]] }
        : r === 5 ? { h:"Make every degree the same, with 4 edges or more.", chk:N => [["", N.E.length >= 4 && new Set(degN(N)).size === 1]] } : r === 6 ? { h:"Use a loop, and make the degrees add to 10.", chk:N => [["", N.E.length === 5 && N.E.some(e => e[0] === e[1])]] } : n % 2 === 0 ? { h:"Make every degree odd.", chk:N => [["", oddN(N).length === N.n]] } : null;
      if(T && !T.chk(B.N)[0][1] && !(B.T && B.T.h === T.h)) { L.push(T); break; }
    }
    return L[0] || null;
  }
  const LV5 = { all4:1, all5:1, star6:1, loop5:1, two6:2, deg5:2, tree5:2, three6:3, odd5:3, odd1:3, diff4:3 };
  function chal5(B){ const L = S.q.l, k = pick(Object.keys(MK).filter(z => z !== S.q.id && !(B.T && B.T.id === z) && (L === "spicy" ? LV5[z] > 1 : L === "med" ? LV5[z] > 0 : LV5[z] < 3))); return Object.assign({ id:k, can:LV5[k] > 1 }, MK[k]); }

  /* ---------------- the cards ---------------- */
  const pick1 = (act, L, cur) => `<div class="ovBtns bsB">${L.map(([v, h]) => tog(act, v === cur, `<span>${h}</span>`).replace(`data-act="${act}"`, `data-act="${act}" data-v="${v}"`)).join("")}</div>`;
  function liveCard(){
    const L = needLive(), q = S.q, R = S.R;
    if(q.tab === 1) return `${pick1("m", [["0", R.rm ? "Rooms" : "Map"], ["1", "Network"]], L.mt == null ? "1" : L.mt)}${walkCard("live")}`;
    if(q.tab === 2){
      const N = R.N, out = new Set(L.out), pc = piecesN(N, out), left = N.n - out.size, sz = {}; pc.p.forEach(c => { if(c >= 0) sz[c] = (sz[c] || 0) + 1; }); const c = Object.keys(sz).length, big = Object.keys(sz).sort((x, y) => sz[y] - sz[x])[0], lost = [...pc.p.keys()].filter(v => pc.p[v] >= 0 && String(pc.p[v]) !== big), nm = v => theN(R.nm[v]);
      const w = !L.out.length ? `Everything is joined, in one piece.` : !left ? "There is nothing left." : c === 1 ? `Without ${listAnd(L.out.map(nm))}, everything else is still joined.` : `Without ${listAnd(L.out.map(nm))}, it is in ${wN(c)} pieces.`;
      const worst = Math.max(...[...Array(N.n).keys()].map(v => piecesN(N, new Set([v])).c)), hit = L.out.length === 1 && c === worst;
      return `<div class="bigN">${left ? c : 0}<small>${c === 1 && left ? "piece" : "pieces"}</small></div>${vsay(w, c > 1 ? "bad" : "ask")}${c > 1 && lost.length && lost.length < left / 2 ? `<div class="tryL">Cut off from the rest: ${listAnd(lost.map(nm))}</div>` : ""}<div class="goL"><small>Take out</small>${R.nm.map((x, v) => chip("out", v, esc(x), out.has(v) ? " on" : "")).join("")}</div>${worst > 1 ? `<div class="chal${hit ? " done" : ""}">${hit ? `Yes. Taking out ${nm(L.out[0])} does the most damage.` : "Which <b>one</b> would leave the most pieces?"}</div>` : ""}<div class="ovBtns">${chip("back", 1, "Put them all back", "", !L.out.length)}</div>`;
    }
    if(q.tab === 4){ const m = bestM(L), ms = missOf(L, m), n = ms.filter(d => d < .13).length, ok = fits4(L), T = tgt(); return `<div class="bigN">${ok ? ms.length : n} of ${ms.length}<small>dots in place</small></div>${ok ? vsay(q.kind === "lab" || !q.same ? "They match. Nothing was cut and nothing was joined." : `They match. ${listAnd(m.map((w, v) => `${esc(lets(R.nA, 9)[v])} is ${T.nm[w]}`))}.${R.m && m.join() !== R.m.join() ? " That isn’t the way we matched them before, and it works too." : ""}`, "good") : vsay(q.same ? "Drag the dots. The lines go with them." : "These two can’t be made to match. So here is another drawing of the first one. Can you make that?", "ask")}<div class="ovBtns">${chip("one", 1, "Move one for me", "", ok)}${chip("mix", 1, "Mix it up")}${chip("home", 1, "Put it back", "", !L.P)}</div>`; }
    return buildCard(bOf("live"), "live");
  }

  /* ---------------- hands on the board ---------------- */
  const fitB = (b, top) => { let w = b.w, h = b.h; if(w > h * top) w = h * top; if(h > w * 1.25) h = w * 1.25; return { x:b.x + (b.w - w) / 2, y:b.y + (b.h - h) / 2, w, h }; }, toU = (p, f) => [r6(clamp((p[0] - f.x) / f.w, 0, 1)), r6(clamp((p[1] - f.y) / f.h, 0, 1))];
  const vHit = (P, p) => nearV(P, p, Math.max(vR() * 1.45, 24));
  function handDown(p){
    if(!endOn()) return false; const t = S.q.tab, L = needLive();
    if(t === 1){ if(!L.t || L.t >= 1) if(walkTap(p)) draw(); return false; }
    if(t === 2){ const v = nearV(G.pv, p, Math.max(rS() * 1.5, 26)); if(v == null) return false; tapOut(v); draw(); return false; }
    if(t === 4){ const v = vHit(G.two.LP, p); if(v == null) return false; if(!L.P) L.P = S.q.PA.map(z => z.slice()); S.drag = { v, off:[G.two.LP[v][0] - p[0], G.two.LP[v][1] - p[1]] }; return true; }
    const B = bOf(nowId()), v = vHit(G.bd.P, p); if(v != null){ S.drag = { v, p, from:p, moved:false, off:[G.bd.P[v][0] - p[0], G.bd.P[v][1] - p[1]] }; if(B.mv) snap(B); return true; }
    if(B.mv) return false; const e = nearE(B.N, G.bd.P, p, 14); if(e != null || B.sel != null){ buildTap(B, null, e); draw(); } return false;
  }
  function handMove(p){
    const D = S.drag; if(!D) return; const t = S.q.tab, L = needLive(), q = [p[0] + D.off[0], p[1] + D.off[1]];
    if(t === 4){ L.P[D.v] = toU(q, fitB(in4(G.two.BA), 1.6)); return; }
    const B = bOf(nowId()); D.p = p; if(dist(p, D.from) > 9) D.moved = true; if(B.mv) B.P[D.v] = toU(q, fitB(room3(S.step), 1.5));
  }
  function handUp(){ const D = S.drag; if(!D || S.q.tab === 4) return; const B = bOf(nowId()); if(B.mv) return; if(!D.moved){ buildTap(B, D.v); return; } const v = vHit(G.bd.P, D.p); if(v != null && v !== D.v) joinE(B, D.v, v); B.sel = null; }
  function handOver(p){
    if(!endOn()) return ""; const t = S.q.tab; if(t === 1) return G.mf && (brAt(p) != null || landAt(p) != null) ? "pointer" : ""; if(t === 2) return G.pv && nearV(G.pv, p, Math.max(rS() * 1.5, 26)) != null ? "pointer" : ""; if(t === 4) return G.two && G.two.LP && vHit(G.two.LP, p) != null ? "grab" : "";
    if(!G.bd) return ""; const B = bOf(nowId()); return vHit(G.bd.P, p) != null ? B.mv ? "grab" : "pointer" : !B.mv && nearE(B.N, G.bd.P, p, 14) != null ? "pointer" : "";
  }
  const tapOut = v => { const L = needLive(); L.out = L.out.includes(v) ? L.out.filter(x => x !== v) : L.out.concat(v); };
  function onAct(act, v){
    if(!endOn()) return; const L = needLive(), t = S.q.tab, d = +v, id = nowId();
    if(t === 1){
      const w = wOf(id); if(act === "m"){ L.mt = v; goLive({ m:d }, 1100); return; } if(S.go && w.mv) return;
      if(act === "st"){ w.at = d; w.msg = ""; } else if(act === "go"){ if(!w.used.includes(d) && S.R.N.E[d].slice(0, 2).includes(w.at)) walkTo(w, d); } else if(act === "undo"){ w.msg = ""; if(w.used.length){ const e = w.used.pop(); w.at = far(S.R.N, e, w.at); } else w.at = null; } else if(act === "again"){ w.at = null; w.used = []; w.msg = ""; }
    } else if(t === 2){ if(act === "out") tapOut(d); else if(act === "back") L.out = []; }
    else if(t === 4){
      const T = tgt(); if(!L.P) L.P = S.q.PA.map(z => z.slice());
      if(act === "one"){ const m = bestM(L), ms = missOf(L, m), free = v => L.P.every((p, i) => i === v || dist(p, T.P[m[v]]) > .2), o = [...ms.keys()].filter(v => ms[v] >= .13).sort((a, b) => (free(b) ? 1 : 0) - (free(a) ? 1 : 0) || ms[b] - ms[a])[0]; if(o == null) return; const P = L.P.map(z => z.slice()); P[o] = T.P[m[o]].slice(); goLive({ P }, 700); return; }
      if(act === "mix"){ let P; for(let i = 0; i < 20; i++){ P = r2(layN(S.R.A, { not:L.P, many:1 })); if(!fits4({ P })) break; } goLive({ P }, 900); return; }
      if(act === "home"){ goLive({ P:S.q.PA.map(z => z.slice()) }, 700, () => { L.P = null; }); return; }
    } else {
      const B = bOf(id);
      if(act === "vx"){ if(B.sel === d) joinE(B, d, d); else buildTap(B, d); } else if(act === "mvB"){ B.mv = !B.mv; B.sel = null; } else if(act === "undoB"){ const h = B.hist.pop(); if(h) [B.N, B.P] = JSON.parse(h); B.sel = null; B.say = ""; } else if(act === "clrB"){ snap(B); B.N.E = []; B.sel = null; }
      else if(act === "dot"){ snap(B); if(d > 0){ B.N.n++; B.P.push([.5, .5]); } else { B.N.n--; B.P.pop(); B.N.E = B.N.E.filter(e => e[0] < B.N.n && e[1] < B.N.n); } B.sel = null; B.P = r2(ringQ(B.N.n)); }
      else if(act === "cant"){ B.ok = !!B.T.no; B.say = B.T.no ? id === "make" ? "You’re right. Now, why not?" : `You’re right. ${B.T.y[2]}` : "It can be done. Keep going."; }
      else if(act === "chal"){ B.ok = false; B.say = ""; B.sel = null; if(!d) B.T = null; else if(t === 3) B.T = chal3(B); else { B.T = chal5(B); B.N = { n:B.T.n, E:[] }; B.P = r2(ringQ(B.T.n)); B.hist = []; B.mv = false; } }
    }
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DECO(){ return DECO; },
      get DEFQ(){ return DEFQ; },
      get DL(){ return DL; },
      get EMAX(){ return EMAX; },
      get EQ(){ return EQ; },
      get FITS(){ return FITS; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOUSE(){ return HOUSE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LET(){ return LET; },
      get LET2(){ return LET2; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LOOK(){ return LOOK; },
      get LV(){ return LV; },
      get LV5(){ return LV5; },
      get MAPS(){ return MAPS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get NB(){ return NB; },
      get NL(){ return NL; },
      get NSEG(){ return NSEG; },
      get NT(){ return NT; },
      get NUM(){ return NUM; },
      get N_BANK(){ return N_BANK; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QK(){ return QK; },
      get QM(){ return QM; },
      get QS(){ return QS; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIMP(){ return SIMP; },
      get SPOTS(){ return SPOTS; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STORE(){ return STORE; },
      get SYS(){ return SYS; },
      get S_BANK(){ return S_BANK; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TREE(){ return TREE; },
      get TW(){ return TW; },
      get TWIN(){ return TWIN; },
      get VF(){ return VF; },
      get W(){ return W; },
      get W1(){ return W1; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get allD(){ return allD; },
      get alongP(){ return alongP; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atL(){ return atL; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get bOf(){ return bOf; },
      get bestM(){ return bestM; },
      get bestN(){ return bestN; },
      get blend(){ return blend; },
      get box4(){ return box4; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get brAt(){ return brAt; },
      get brP(){ return brP; },
      get buildCard(){ return buildCard; },
      get buildSteps(){ return buildSteps; },
      get buildTap(){ return buildTap; },
      get cBez(){ return cBez; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap4(){ return cap4; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chal3(){ return chal3; },
      get chal5(){ return chal5; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get cpN(){ return cpN; },
      get crossN(){ return crossN; },
      get crossS(){ return crossS; },
      get crossU(){ return crossU; },
      get curAsk(){ return curAsk; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dSegU(){ return dSegU; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get degAsk(){ return degAsk; },
      get degL(){ return degL; },
      get degN(){ return degN; },
      get derive(){ return derive; },
      get dg(){ return dg; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotP(){ return dotP; },
      get dotR(){ return dotR; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dropN(){ return dropN; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edN(){ return edN; },
      get edgeP(){ return edgeP; },
      get endOn(){ return endOn; },
      get endS(){ return endS; },
      get endsAt(){ return endsAt; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get esc2(){ return esc2; },
      get evenP(){ return evenP; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get far(){ return far; },
      get firstLive(){ return firstLive; },
      get fitB(){ return fitB; },
      get fitP(){ return fitP; },
      get fits4(){ return fits4; },
      get flip(){ return flip; },
      get frame(){ return frame; },
      get freeA(){ return freeA; },
      get fromD(){ return fromD; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hotOf(){ return hotOf; },
      get icoS(){ return icoS; },
      get idAt(){ return idAt; },
      get in4(){ return in4; },
      get inPoly(){ return inPoly; },
      get inc(){ return inc; },
      get inp(){ return inp; },
      get insetB(){ return insetB; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isle(){ return isle; },
      get isoK(){ return isoK; },
      get isoL(){ return isoL; },
      get joinE(){ return joinE; },
      get joined(){ return joined; },
      get joinsH(){ return joinsH; },
      get landAt(){ return landAt; },
      get landP(){ return landP; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layN(){ return layN; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lets(){ return lets; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get ltr(){ return ltr; },
      get lw(){ return lw; },
      get mAt(){ return mAt; },
      get makeCard(){ return makeCard; },
      get makeQ(){ return makeQ; },
      get mapF(){ return mapF; },
      get mapN(){ return mapN; },
      get mapOnly(){ return mapOnly; },
      get mapS(){ return mapS; },
      get matN(){ return matN; },
      get met(){ return met; },
      get midP(){ return midP; },
      get miniN(){ return miniN; },
      get missOf(){ return missOf; },
      get mix2(){ return mix2; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkB(){ return mkB; },
      get mkCnt(){ return mkCnt; },
      get mkLab(){ return mkLab; },
      get mkList(){ return mkList; },
      get mkLst(){ return mkLst; },
      get mkPair(){ return mkPair; },
      get money(){ return money; },
      get nearE(){ return nearE; },
      get nearL(){ return nearL; },
      get nearV(){ return nearV; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get netAdd(){ return netAdd; },
      get netS(){ return netS; },
      get nmB(){ return nmB; },
      get nowId(){ return nowId; },
      get numV(){ return numV; },
      get nxt(){ return nxt; },
      get oddN(){ return oddN; },
      get okLay(){ return okLay; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get one1(){ return one1; },
      get oneText(){ return oneText; },
      get only(){ return only; },
      get optsN(){ return optsN; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pairQ(){ return pairQ; },
      get partP(){ return partP; },
      get permN(){ return permN; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick1(){ return pick1; },
      get piecesN(){ return piecesN; },
      get plS(){ return plS; },
      get placeSys(){ return placeSys; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get qBez(){ return qBez; },
      get qSig(){ return qSig; },
      get r2(){ return r2; },
      get r6(){ return r6; },
      get rS(){ return rS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringP(){ return ringP; },
      get ringQ(){ return ringQ; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rndN(){ return rndN; },
      get room3(){ return room3; },
      get roomK(){ return roomK; },
      get routeN(){ return routeN; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameN(){ return sameN; },
      get sameSeq(){ return sameSeq; },
      get same_(){ return same_; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scBuild(){ return scBuild; },
      get scCnt(){ return scCnt; },
      get scLst(){ return scLst; },
      get scMake(){ return scMake; },
      get scMap(){ return scMap; },
      get scSys(){ return scSys; },
      get scTwo(){ return scTwo; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shufN(){ return shufN; },
      get shuffle(){ return shuffle; },
      get sideP(){ return sideP; },
      get sideU(){ return sideU; },
      get sigN(){ return sigN; },
      get signed(){ return signed; },
      get simple(){ return simple; },
      get smoothP(){ return smoothP; },
      get snap(){ return snap; },
      get sortD(){ return sortD; },
      get stepr(){ return stepr; },
      get stepsCnt(){ return stepsCnt; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsLab(){ return stepsLab; },
      get stepsLst(){ return stepsLst; },
      get stepsMake(){ return stepsMake; },
      get stepsMap(){ return stepsMap; },
      get stepsSys(){ return stepsSys; },
      get stepsUn(){ return stepsUn; },
      get stopLive(){ return stopLive; },
      get strE(){ return strE; },
      get sumE(){ return sumE; },
      get sumT(){ return sumT; },
      get tDone(){ return tDone; },
      get tabX(){ return tabX; },
      get tagS(){ return tagS; },
      get tapOut(){ return tapOut; },
      get taskOf(){ return taskOf; },
      get tgt(){ return tgt; },
      get theN(){ return theN; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toU(){ return toU; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get turn(){ return turn; },
      get twoB(){ return twoB; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unlike(){ return unlike; },
      get vHit(){ return vHit; },
      get vR(){ return vR; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wOf(){ return wOf; },
      get wake(){ return wake; },
      get walkCard(){ return walkCard; },
      get walkN(){ return walkN; },
      get walkTap(){ return walkTap; },
      get walkTo(){ return walkTo; },
      get walkerS(){ return walkerS; }
  };
})(HOOK);
ENG.eb = (function(HOOK){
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
     EVERY BRIDGE ONCE: settings
     ===================================================================== */
  const STORE = "mmt.everyBridge.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"In one piece?", 2:"Name the walk", 3:"Every edge once", 4:"Why?", 5:"Seven bridges" };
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


  /* ================= relate/bridges.js: maps that turn into networks (the Networks series) =================
     After net.js. A map is drawn on a sheet W across and H down (100 by 62 for all of these). Land (or a room) shrinks to a dot and a bridge (or a door) becomes a line, as m goes from 0 (the map) to 1 (the network).
       MAPS[key] = { k:"br" bridges or "rm" rooms and doors, nm its name, land:[{ n the letter, w what it is in words, p the corners, at where the letter stands on the map, dot where its vertex goes }],
                     br:[[a, b, x1, y1, x2, y2, bend?], …] each bridge: the two pieces of land it joins, and its two ends on the map }
       mapN(M)      its network ({ n, E }) · mapF(box) the sheet on the board · dotP(F, M) the vertices on the board
       landP(F, M, i, m) the outline of a piece of land part of the way · brP(F, M, i, m) the 25 points of a bridge part of the way
       mapS(sp, key, F, M, m, o)   o: used Map(bridge → its place in the walk) · hot(i) a bridge to pick out, hv(v) a vertex · nums how many bridges are numbered (0 to 1), vnums the same for the land · o opacity · names false: no letters
       walkerS(sp, key, F, M, w, t, m)  the walker: w = { at, used, mv:{ e, from } }, t how far across (0 to 1)
     Königsberg is a sketch, not to scale: the island had five bridges, and the other three places three each.
     ================= */
  const smoothP = (P, n) => { for(let k = 0; k < n; k++){ const Q_ = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; Q_.push(lerp2(p, q, .25), lerp2(p, q, .75)); }); P = Q_; } return P; };
  const NL = 60, sideP = P => P.flatMap((p, i) => [...Array(NL / P.length).keys()].map(t => lerp2(p, P[(i + 1) % P.length], t * P.length / NL)));   // a room keeps its corners
  function evenP(P){ const L = P.map((p, i) => dist(p, P[(i + 1) % P.length])), T = L.reduce((a, b) => a + b, 0), out = []; let i = 0, s = 0; for(let k = 0; k < NL; k++){ const d = k / NL * T; while(s + L[i] < d){ s += L[i]; i++; } out.push(lerp2(P[i], P[(i + 1) % P.length], (d - s) / L[i])); } return out; }
  const N_BANK = y => [[0, 0], [100, 0], [100, y - 2], [84, y - 1.5], [68, y + .6], [50, y - .4], [32, y + .8], [16, y - .6], [0, y + .4]], S_BANK = y => N_BANK(62 - y).map(([a, b]) => [a, 62 - b]).reverse();
  const isle = (x, y, a, b) => ringP(14, 0).map(([p, q], i) => [x + (p - .5) * 2 * a * (1 + (i % 3 - 1) * .035), y + (q - .5) * 2 * b * (1 + ((i + 1) % 3 - 1) * .05)]);
  const box4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const MAPS = {
    kon:{ k:"br", nm:"Königsberg", land:[
        { n:"A", w:"the island", p:isle(37, 31, 17, 8.4), at:[37, 31], dot:[36, 31] },
        { n:"B", w:"the north side", p:N_BANK(14), at:[14, 6.8], dot:[36, 5] },
        { n:"C", w:"the south side", p:S_BANK(48), at:[14, 55.6], dot:[36, 57] },
        { n:"D", w:"the east side", p:[[62, 31], [66, 25.5], [76, 22.5], [88, 21.5], [100, 20], [100, 42], [88, 40.5], [76, 39.5], [66, 36.5]], at:[90, 31], dot:[84, 31] }],
      br:[[0, 1, 29, 24.6, 29, 12.6], [0, 1, 45, 24.6, 45, 11.8], [0, 2, 45, 37.4, 45, 50.2], [0, 2, 29, 37.4, 29, 49.4], [0, 3, 52.6, 31, 64.4, 31], [1, 3, 78, 10.8, 78, 23.8], [2, 3, 78, 51.2, 78, 38.2]] },
    one:{ k:"br", nm:"One island", land:[
        { n:"A", w:"the north side", p:N_BANK(14), at:[12, 6.8], dot:[46, 5] },
        { n:"B", w:"the island", p:isle(40, 31, 19, 8.4), at:[40, 31], dot:[30, 31] },
        { n:"C", w:"the south side", p:S_BANK(48), at:[12, 55.6], dot:[46, 57] }],
      br:[[0, 1, 49, 11.6, 49, 24.8], [0, 1, 32, 12.8, 32, 24.6], [1, 2, 40, 37.4, 40, 50], [0, 2, 80, 10.8, 80, 51.2, -.2]] },
    two:{ k:"br", nm:"Two islands", land:[
        { n:"A", w:"the north side", p:N_BANK(14), at:[50, 5.6], dot:[50, 4] },
        { n:"B", w:"the west island", p:isle(27, 31, 15, 8), at:[27, 31], dot:[16, 31] },
        { n:"C", w:"the east island", p:isle(72, 31, 15, 8), at:[72, 31], dot:[84, 31] },
        { n:"D", w:"the south side", p:S_BANK(48), at:[50, 57], dot:[50, 58] }],
      br:[[0, 1, 24, 12.8, 24, 24.6], [0, 2, 75, 10.8, 75, 24.8], [1, 2, 41, 31, 58, 31], [1, 3, 30, 37.6, 30, 50], [2, 3, 69, 37.6, 69, 50.8]] },
    three:{ k:"br", nm:"Three islands", land:[
        { n:"A", w:"the north side", p:N_BANK(13), at:[33, 5], dot:[50, 3] },
        { n:"B", w:"the west island", p:isle(18, 31, 11.5, 7.6), at:[18, 31], dot:[12, 31] },
        { n:"C", w:"the middle island", p:isle(50, 31, 11.5, 7.6), at:[50, 31], dot:[50, 31] },
        { n:"D", w:"the east island", p:isle(82, 31, 11.5, 7.6), at:[82, 31], dot:[88, 31] },
        { n:"E", w:"the south side", p:S_BANK(49), at:[66, 57.4], dot:[50, 59] }],
      br:[[0, 1, 18, 11.4, 18, 25], [0, 2, 50, 11.4, 50, 25], [0, 3, 82, 9.8, 82, 25], [1, 2, 28.4, 31, 39.6, 31], [2, 3, 60.4, 31, 71.6, 31], [1, 4, 18, 37, 18, 50.6], [2, 4, 50, 37, 50, 50.6], [3, 4, 82, 37, 82, 52.2]] },
    house:{ k:"rm", nm:"Four rooms", land:[
        { n:"A", w:"room A", p:box4(26, 5, 60, 30), at:[43, 17], dot:[40, 8] },
        { n:"B", w:"room B", p:box4(60, 5, 96, 30), at:[79, 17], dot:[84, 8] },
        { n:"C", w:"room C", p:box4(26, 30, 60, 57), at:[43, 45], dot:[40, 54] },
        { n:"D", w:"room D", p:box4(60, 30, 96, 57), at:[79, 45], dot:[84, 54] },
        { n:"E", w:"outside", p:isle(9.5, 31, 8.5, 9), at:[9.5, 31], dot:[8, 31], out:true }],
      br:[[0, 1, 56.6, 17, 63.4, 17], [0, 2, 43, 26.6, 43, 33.4], [1, 3, 79, 26.6, 79, 33.4], [2, 3, 56.6, 45, 63.4, 45], [4, 0, 22, 17, 29.4, 17], [4, 2, 22, 45, 29.4, 45]] },
    house5:{ k:"rm", nm:"Five rooms", land:[
        { n:"A", w:"room A", p:box4(26, 5, 50, 30), at:[38, 17], dot:[34, 8] },
        { n:"B", w:"room B", p:box4(50, 5, 74, 30), at:[62, 17], dot:[60, 14] },
        { n:"C", w:"room C", p:box4(74, 5, 97, 30), at:[86, 17], dot:[90, 8] },
        { n:"D", w:"room D", p:box4(26, 30, 62, 57), at:[44, 45], dot:[44, 53] },
        { n:"E", w:"room E", p:box4(62, 30, 97, 57), at:[80, 45], dot:[84, 53] },
        { n:"F", w:"outside", p:isle(9.5, 31, 8.5, 9), at:[9.5, 31], dot:[8, 34], out:true }],
      br:[[0, 1, 46.6, 17, 53.4, 17], [1, 2, 70.6, 17, 77.4, 17], [0, 3, 38, 26.6, 38, 33.4], [1, 3, 56, 26.6, 56, 33.4], [2, 4, 86, 26.6, 86, 33.4], [3, 4, 58.6, 45, 65.4, 45], [5, 0, 22, 17, 29.4, 17], [5, 3, 22, 45, 29.4, 45]] }
  };
  Object.values(MAPS).forEach(M => { M.land.forEach(l => { l.o = M.k === "br" ? evenP(smoothP(l.p, 2)) : l.out ? evenP(l.p) : sideP(l.p); const c = l.c = [l.o.reduce((s, p) => s + p[0], 0) / NL, l.o.reduce((s, p) => s + p[1], 0) / NL]; l.ang = l.o.map(p => Math.atan2(p[1] - c[1], p[0] - c[0])); }); });
  const mapN = M => ({ n:M.land.length, E:M.br.map(b => [b[0], b[1]].concat(b[6] != null ? [b[6]] : [])) });
  const mapF = b => { const s = Math.min(b.w / 100, b.h / 62), x = b.x + (b.w - 100 * s) / 2, y = b.y + (b.h - 62 * s) / 2; return { x, y, s, R:x + 100 * s, B:y + 62 * s, P:p => [x + p[0] * s, y + p[1] * s] }; };
  const dotR = F => Math.max(vR(), Math.min(G.u * 1.15, F.s * 4));
  /* the vertices keep clear of the edge of the sheet */
  const dotP = (F, M) => { const g = dotR(F) * 1.25; return M.land.map(l => { const p = F.P(l.dot); return [clamp(p[0], F.x + g, F.R - g), clamp(p[1], F.y + g, F.B - g)]; }); };
  const landP = (F, M, i, m) => { const l = M.land[i], d = dotP(F, M)[i], r = dotR(F); return l.o.map((p, k) => { const a = F.P(p); return m <= 0 ? a : lerp2(a, [d[0] + r * Math.cos(l.ang[k]), d[1] + r * Math.sin(l.ang[k])], m); }); };
  const atL = (F, M, i, m) => lerp2(F.P(M.land[i].at), dotP(F, M)[i], m);
  const brP = (F, M, i, m) => { const b = M.br[i], a = F.P([b[2], b[3]]), c = F.P([b[4], b[5]]), E = m > 0 ? edgeP(mapN(M), dotP(F, M), i, { gap:F.s * 9 }) : null; return [...Array(NSEG + 1).keys()].map(t => { const p = lerp2(a, c, t / NSEG); return E ? lerp2(p, E[t], m) : p; }); };
  const HOUSE = "M0 6V2.600L3 0l3 2.600V6z", TREE = "M2.500 0a2.500 2.500 0 0 1 .5 4.900V6.500h-1V4.900A2.500 2.500 0 0 1 2.500 0z";
  /* things on the land that the network leaves out */
  const DECO = { kon:[["h", 60, 3], ["h", 67, 4], ["t", 90, 3], ["t", 22, 3], ["h", 60, 53], ["t", 68, 54], ["h", 92, 54], ["h", 22, 53.500], ["t", 93, 26], ["h", 74, 27.500], ["h", 24, 28], ["t", 47.500, 32.500]], one:[["h", 62, 3], ["t", 70, 4], ["h", 92, 3], ["h", 62, 53], ["t", 70, 54], ["h", 24, 53], ["t", 26, 28], ["h", 52, 28]], two:[["h", 34, 3], ["t", 62, 3], ["h", 90, 3], ["h", 10, 53], ["t", 88, 54], ["h", 16, 28], ["t", 80, 28]], three:[["h", 62, 2.500], ["t", 94, 2], ["h", 6, 53], ["t", 34, 54], ["h", 92, 54], ["t", 10, 28]], house:[], house5:[] };
  const mix2 = (a, b, t) => mixC(a, b, clamp(t, 0, 1));
  function mapS(sp, key, F, M, m, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, rm = M.k === "rm", mp = 1 - seg(m, 0, .8), ST_ = Object.keys(MAPS).find(k => MAPS[k] === M), N = mapN(M); if(op <= .003) return;
    if(mp > .003){
      const w = F.R - F.x, h = F.B - F.y, wave = rm ? "" : [[20, 19], [60, 18], [92, 14.500], [60, 45], [8, 31], [97, 47.500], [20, 44]].map(p => { const q = F.P(p), a = F.s * 1.5; return `M${f1(q[0] - 2 * a)} ${f1(q[1])}q${f1(a)} ${f1(-a)} ${f1(2 * a)} 0t${f1(2 * a)} 0`; }).join("");
      sp.push(rawS(key + "bg", `<clipPath id="${key}cp"><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}"/></clipPath><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="${rm ? "#eef6ea" : "#cfe8f7"}"/><path d="${wave}" fill="none" stroke="#93c5e8" stroke-width="${f1(F.s * .5)}" stroke-linecap="round"/>`, { z:0, o:op * mp }));
    }
    M.land.forEach((l, i) => {
      const hot = o.hv && o.hv(i), room = rm && !l.out, fill = mix2(room ? "#fffaf0" : "#d9eac8", "#ffffff", seg(m, .5, 1)), c = hot ? COL.step : mix2(room ? "#475569" : "#9dbf82", COL.tealD, seg(m, .5, 1));
      sp.push(pgS(key + "l" + i, landP(F, M, i, m), { fill, c, sw:lerp(room ? Math.max(3, F.s * .9) : 1.6, Math.max(2, u * .15), seg(m, .4, 1)) * (hot ? 1.7 : 1), o:op, z:m > .5 ? 3 : 0, clip:true }));
    });
    if(mp > .003) (DECO[ST_] || []).forEach(([t, x, y], i) => { const p = F.P([x, y]), s = F.s * .92; sp.push(rawS(key + "d" + i, `<path transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${s.toFixed(3)})" d="${t === "h" ? HOUSE : TREE}" fill="${t === "h" ? "#e7a977" : "#7fb069"}"/>`, { z:1, o:op * (1 - seg(m, 0, .3)) })); });
    M.br.forEach((b, i) => {
      const pts = brP(F, M, i, m), n = o.used ? o.used.get(i) : null, hot = o.hot && o.hot(i), c = n != null || hot ? COL.step : mix2("#7c4a21", COL.line, m), w0 = Math.max(u * .85, F.s * (rm ? 4.4 : 3.6)), w1 = Math.max(2.6, u * .19) * (n != null || hot ? 1.8 : 1);
      sp.push(plS(key + "b" + i, pts, c, { sw:lerp(w0, w1, seg(m, .1, 1)), z:m > .5 ? 1 : 2, o:op, soft:true, cap:m < .5 ? "butt" : "round" }));
      if(m < .97) sp.push(plS(key + "k" + i, m < .05 ? partP(pts, .03, .97) : pts, n != null || hot ? "#ffd8a8" : "#f0d9b5", { sw:lerp(w0 * .62, 1, seg(m, .1, .9)), z:m > .5 ? 1 : 2, o:op * (1 - seg(m, .4, .9)), soft:true, cap:"butt" }));
      const nn = o.nums != null ? seg(o.nums * M.br.length, i, i + .7) : n != null && o.order !== false ? 1 : 0;
      if(nn > .003){ const p = midP(pts), r = u * .66; sp.push({ t:"cir", k:key + "o" + i, x:p[0], y:p[1], r, c:"#fff", fill:COL.step, sw:1.6, o:op * nn, z:4 }, txS(key + "q" + i, p[0], p[1] + u * .28, String(o.nums != null ? i + 1 : n), { fs:u * .82, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * nn })); }
    });
    if(o.names !== false) M.land.forEach((l, i) => { const p = atL(F, M, i, m), r = dotR(F), out = l.out && m < .5; sp.push(txS(key + "t" + i, p[0], p[1] + r * .4, l.n, { fs:r * 1.16, cls:"ui", c:COL.ink, fix:true, halo:m < .5, z:4, o:op, own:true })); if(out) sp.push(txS(key + "u" + i, p[0], F.P([0, 46.500])[1], "outside", { fs:u * .8, cls:"ui", c:COL.muted, fix:true, z:4, o:op * (1 - seg(m, 0, .4)), own:true })); });
    if(o.vnums != null) M.land.forEach((l, i) => { const f = seg(o.vnums * M.land.length, i, i + .7), p = atL(F, M, i, m), r = dotR(F), d = r * 1.15; if(f > .003) sp.push({ t:"cir", k:key + "y" + i, x:p[0] + d, y:p[1] - d, r:u * .62, c:"#fff", fill:COL.step, sw:1.6, o:op * f, z:4 }, txS(key + "z" + i, p[0] + d, p[1] - d + u * .27, String(i + 1), { fs:u * .78, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * f })); });
  }
  function walkerS(sp, key, F, M, w, t, m, o){
    if(!w || w.at == null) return; const u = G.u, r = dotR(F); let p = atL(F, M, w.at, m); if(m < .5) p = [p[0] + r * 1.7, p[1]]; else p = [p[0], p[1] - r * .2];
    if(w.mv && t < 1){ const b = M.br[w.mv.e], L = brP(F, M, w.mv.e, m), P = b[0] === w.mv.from ? L : L.slice().reverse(); let q = atL(F, M, w.mv.from, m); if(m < .5) q = [q[0] + r * 1.7, q[1]]; const e = ease(t), n = P.length - 1; if(e < .22) p = lerp2(q, P[0], e / .22); else if(e < .78){ const x = (e - .22) / .56 * n, i = Math.min(n - 1, Math.floor(x)); p = lerp2(P[i], P[i + 1], x - i); } else p = lerp2(P[n], p, (e - .78) / .22); }
    const s = u * .085; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1] - u * .1)}) scale(${s.toFixed(3)})"><path d="M0 14C-9 2-11-3-11-8a11 11 0 0 1 22 0C11-3 9 2 0 14z" fill="${COL.times}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-10.500" r="3.200" fill="#fff"/><path d="M-5.200-1.500a5.200 4.600 0 0 1 10.400 0z" fill="#fff"/></g>`, { z:4, o:(o && o.o) == null ? 1 : o.o }));
  }


  /* ================= relate/walk.js: walks on a network (the Networks series) =================
     After net.js. A walk is { s, e:[…] }: the vertex it starts from, and the edges it uses in order (their places in N.E).
       what is so  vsW(N, W) every vertex it goes to, in order · farE(N, e, v) the other end of an edge · dupsL(list) what is in it more than once
                   nameW(N, W) → { V, E2 the edges used more than once, V2 the vertices visited more than once (coming back to the start doesn't count), cl it ends where it starts, tr no edge twice,
                               best "walk" | "trail" | "circuit" | "path" | "cycle", all every name that fits, full every edge exactly once }
                   path and trail as in NESA's Mathematics Standard 11–12 glossary: a trail repeats no edge, a path repeats no vertex; a circuit and a cycle are the ones that come back
                   cutE(N) the edges that break it into more pieces when they are taken out · genW(N, type, lo, hi, ok) a random walk of one kind, or null
       pictures    walkS(sp, key, N, P, W, t, o) the walk so far (t edges of it): used edges thick and orange, numbered in order; an edge used twice has two numbers
                   posW(N, P, W, t) where the walker is · pinS(sp, key, p, o) the walker, its point at p · oddS(sp, key, N, P, t, o) rings the odd vertices
                   inkE(N, P, at, e, p) how far along edge e from vertex at a finger at p has gone: [part, distance from the edge]
     ================= */
  const farE = (N, e, v) => N.E[e][0] === v ? N.E[e][1] : N.E[e][0];
  const vsW = (N, W) => { const V = W.s == null ? [] : [W.s]; W.e.forEach(i => V.push(farE(N, i, V[V.length - 1]))); return V; };
  const dupsL = L => [...new Set(L.filter((x, i) => L.indexOf(x) !== i))];
  function nameW(N, W){
    const V = vsW(N, W), n = W.e.length, cl = n > 0 && V[0] === V[n], E2 = dupsL(W.e), V2 = dupsL(cl ? V.slice(0, -1) : V), tr = !E2.length;
    const best = !n ? "" : !tr ? "walk" : V2.length ? cl ? "circuit" : "trail" : cl ? "cycle" : "path", all = !n ? [] : ["walk"].concat(tr ? ["trail"] : [], tr && cl ? ["circuit"] : [], tr && !V2.length ? [cl ? "cycle" : "path"] : []);
    return { V, n, cl, tr, E2, V2, best, all, full:tr && n === N.E.length && n > 0 };
  }
  const cutE = N => { const c = piecesN(N).c; return N.E.map((e, i) => piecesN({ n:N.n, E:N.E.filter((x, j) => j !== i) }).c > c ? i : -1).filter(i => i >= 0); };
  function genW(N, type, lo, hi, ok){ for(let t = 0; t < 6000; t++){ const W = { s:rnd(0, N.n - 1), e:[] }, m = rnd(lo, hi); let at = W.s; for(let k = 0; k < m; k++){ const L = inc(N, at), z = pick(L); if(!z) break; W.e.push(z[0]); at = z[1]; } if(W.e.length !== m) continue; const w = nameW(N, W); if(w.best === type && (!ok || ok(w, W))) return W; } return null; }

  /* ---------------- pictures ---------------- */
  const PIN = "M0 14C-9 2-11-3-11-8a11 11 0 0 1 22 0C11-3 9 2 0 14z", pinS = (sp, key, p, o) => { const s = G.u * .085 * ((o && o.k) || 1); sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1] - 14 * s)}) scale(${s.toFixed(3)})"><path d="${PIN}" fill="${COL.times}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-10.500" r="3.200" fill="#fff"/><path d="M-5.200-1.500a5.200 4.600 0 0 1 10.400 0z" fill="#fff"/></g>`, { z:4, o:(o && o.o) == null ? 1 : o.o })); };
  /* the walker as a round counter on the vertex: for places whose names are beside them, where the pin would cover one */
  const discS = (sp, key, p, r, o) => { const s = r / 11; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${s.toFixed(3)})"><circle cx="0" cy="0" r="11" fill="${COL.times}" stroke="#fff" stroke-width="1.4"/><circle cx="0" cy="-3" r="3.300" fill="#fff"/><path d="M-5.500 6.200a5.500 5 0 0 1 11 0z" fill="#fff"/></g>`, { z:4, o:o == null ? 1 : o })); };
  /* the points of edge e from vertex v to its other end */
  const fromE = (N, P, e, v) => { const L = edgeP(N, P, e); return N.E[e][0] === v ? L : L.slice().reverse(); };
  const atPl = (pts, t) => { const n = pts.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return lerp2(pts[i], pts[i + 1], x - i); };
  function posW(N, P, W, t){ const V = vsW(N, W), k = Math.floor(t + 1e-9); return k >= W.e.length ? P[V[V.length - 1]] : atPl(fromE(N, P, W.e[k], V[k]), t - k); }
  /* where the number goes on edge e: its middle, or a place that is clear of the other edges if they cross there */
  function numAt(N, P, e){ const own = edgeP(N, P, e), oth = N.E.map((x, i) => i === e ? null : edgeP(N, P, i)).filter(Boolean), gap = t => { const p = atPl(own, t); return Math.min(1e6, ...oth.map(L => { let d = 1e6; for(let i = 1; i < L.length; i++){ const a = L[i - 1], b = L[i], dx = b[0] - a[0], dy = b[1] - a[1], q = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); d = Math.min(d, Math.hypot(p[0] - a[0] - q * dx, p[1] - a[1] - q * dy)); } return d; })); }; let b = .5, g = gap(.5); if(g < G.u * .8) [.4, .6, .33, .67, .27, .73].forEach(t => { const x = gap(t); if(x > g + G.u * .25 && g < G.u * .8){ g = x; b = t; } }); return b; }
  /* o: nums false for no numbers · pin false for no walker · disc the walker as a round counter on the vertex · c the colour · o opacity · r the radius of a vertex */
  function walkS(sp, key, N, P, W, t, o){
    o = o || {}; if(W.s == null) return; const u = G.u, V = vsW(N, W), c = o.c || COL.step, op = o.o == null ? 1 : o.o, m = W.e.length, cnt = {}, seen = {}, tt = t == null ? m : t; W.e.forEach(e => { cnt[e] = (cnt[e] || 0) + 1; });
    W.e.forEach((e, i) => {
      const f = clamp(tt - i, 0, 1); if(f <= 0) return; const k = seen[e] = (seen[e] || 0) + 1, pts = fromE(N, P, e, V[i]);
      sp.push(plS(key + "w" + i, f >= 1 ? pts : partP(pts, 0, f), c, { sw:Math.max(4.6, u * (cnt[e] > 1 && k > 1 ? .52 : .36)), z:1, o:op * (cnt[e] > 1 && k > 1 ? .55 : 1), soft:true }));
      if(o.nums === false || f < .55) return; const wh = cnt[e] === 1 ? numAt(N, P, e) : (k - .5) / cnt[e] * .7 + .15, own = fromE(N, P, e, N.E[e][0]), p = atPl(own, wh), g = seg(f, .55, 1), fs = Math.max(10.5, u * .78), r = fs * .8;
      sp.push({ t:"cir", k:key + "b" + i, x:p[0], y:p[1], r, c:"#fff", fill:c, sw:1.6, o:op * g, z:4 }, txS(key + "t" + i, p[0], p[1] + fs * .35, String(i + 1), { fs, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * g }));
    });
    if(o.pin !== false){ const p = posW(N, P, W, tt); if(o.disc) discS(sp, key + "p", p, (o.r || vR()) * 1.02, op); else pinS(sp, key + "p", [p[0], p[1] - (o.r || vR()) * .82], { o:op }); }
  }
  const oddS = (sp, key, N, P, t, o) => { const u = G.u; oddN(N).forEach((v, i) => { if(t > .003) sp.push({ t:"cir", k:key + v, x:P[v][0], y:P[v][1], r:((o && o.r) || vR()) + u * .34 * t, c:COL.step, sw:u * .24, o:t, z:2 }); }); };
  function inkE(N, P, at, e, p){ const L = fromE(N, P, e, at); let best = [0, 1e9], n = L.length - 1; for(let i = 0; i < n; i++){ const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); if(d < best[1]) best = [(i + t) / n, d]; } return best; }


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


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LEVS = ["sweet", "mild", "med", "spicy"], LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const LETS = [...LET], SQ4 = [[0, 0], [1, 0], [1, 1], [0, 1]], BOW = [[0, .02], [0, .98], [.5, .5], [1, .02], [1, .98]], FSH = [[0, .5], [.33, 0], [.66, .5], [.33, 1], [1, .08], [1, .92]];
  /* small networks that are drawn by hand: E the edges, P the places */
  const SH = {
    dia:["AB BC CD DA BD", SQ4], bow:["AB BC CA CD DE EC", BOW], k4:["AB BC CA AD BD CD", [[.5, 0], [1, 1], [0, 1], [.5, .62]]],
    env:["AB BC CD DA AC BD CE DE", [[.06, 1], [.94, 1], [.94, .4], [.06, .4], [.5, 0]]], win:["AB BC DE EF GH HI AD DG BE EH CF FI", [0, .5, 1].flatMap(y => [0, .5, 1].map(x => [x, y]))],
    lad:["AB BC DE EF AD BE CF", [[0, .08], [.5, .08], [1, .08], [0, .92], [.5, .92], [1, .92]]], five:["AB AC AD AE BC BD BE CD CE DE", ringP(5)],
    sqsq:["AE EB BF FC CG GD DH HA EF FG GH HE", SQ4.concat([[.5, 0], [1, .5], [.5, 1], [0, .5]])], whl:["AB BC CD DA AE BE CE DE", SQ4.concat([[.5, .5]])],
    fish:["AB BC CD DA CE EF FC", FSH], tri3:["AB BC CA AD DB BE EC CF FA", [[.25, .5], [.75, .5], [.5, 1], [.5, 0], [1, 1], [0, 1]]], hex2:["AB BC CD DE EF FA BE", ringP(6, 0)],
    bo2:["AB BC CA CD DE EC AD", BOW], wh3:["AB BC CD AE BE CE DE", SQ4.concat([[.5, .5]])], fi2:["AB BC CD DA CE EF FC BD", FSH]
  };
  const shN = k => { const z = SH[k]; return { N:NT(LET.slice(0, z[1].length), z[0]), P:z[1].map(p => p.slice()) }; };
  const W1 = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], wN = n => W1[n] || String(n), edN = n => `${n} ${n === 1 ? "edge" : "edges"}`, ltr = (nm, e) => `${nm[Math.min(e[0], e[1])]}\u2060–\u2060${nm[Math.max(e[0], e[1])]}`, dropE = (N, i) => ({ n:N.n, E:N.E.filter((x, j) => j !== i) }), plusE = (N, e) => ({ n:N.n, E:N.E.concat([e]) });
  const simple = N => N.E.every(([a, b], i) => a !== b && !N.E.some(([c, d], j) => j < i && (c === a && d === b || c === b && d === a))), SIMP = "No loops and no double edges.";
  const joinN = (A, B) => ({ n:A.n + B.n, E:A.E.concat(B.E.map(([a, b]) => [a + A.n, b + A.n])) }), mixN = (N, P) => { const p = shuffle([...Array(N.n).keys()]), M = permN(N, p), Q_ = []; p.forEach((w, v) => { Q_[w] = P[v]; }); return { N:M, P:Q_ }; };
  /* the pairs of vertices that aren't joined yet, in one piece or across two */
  const gapsN = (N, ok) => { const L = []; for(let a = 0; a < N.n; a++) for(let b = a + 1; b < N.n; b++) if(!joined(N, a, b) && ok(a, b)) L.push([a, b]); return L; };

  /* ---------------- tab 1: in one piece? ---------------- */
  function mkCon(l, yes){
    for(let t = 0; t < 900; t++){
      if(yes){
        const n = l === "sweet" ? 5 : 6, N = rndN(n, n + (l === "sweet" ? 0 : 1)), c = cutE(N); if(!c.length || N.E.length - c.length < 2 || Math.max(...degN(N)) > 4) continue;
        const P = layN(N, l === "sweet" ? {} : { many:2 }), x = crossN(N, P); if(l === "sweet" ? x > 0 : x < 1) continue; const big = c.filter(i => { const p = piecesN(dropE(N, i)).p, k = p.filter(z => z === p[0]).length; return Math.min(k, n - k) > 1; }), i = pick(big.length ? big : c), o = shuffle([...N.E.keys()].filter(j => !c.includes(j))).slice(0, 2);
        return { kind:"con", yes:true, N, P:r2(P), cut:i, not:o };
      }
      const [a, b] = l === "sweet" ? pick([[3, 3], [3, 2]]) : pick([[3, 3], [4, 3], [3, 3]]), U = joinN(rndN(a, a === 2 ? 1 : a), rndN(b, b === 2 ? 1 : b)); let z;
      if(l === "sweet"){ const A = { n:a, E:U.E.filter(e => e[0] < a) }, B = { n:b, E:U.E.filter(e => e[0] >= a).map(e => [e[0] - a, e[1] - a]) }, PA = layN(A), PB = b === 2 ? [[.5, 0], [.5, 1]] : layN(B); if(crossN(A, PA) || b > 2 && crossN(B, PB)) continue; z = mixN(U, PA.map(p => [p[0] * .4, p[1]]).concat(PB.map(p => [.6 + p[0] * .4, p[1]]))); }
      else { const P = layN(U, { many:3 }); let x = 0; U.E.forEach(e => U.E.forEach(f => { if(e[0] < a && f[0] >= a && crossU(P[e[0]], P[e[1]], P[f[0]], P[f[1]])) x++; })); if(x < 2) continue; z = mixN(U, P); }
      const N = z.N, p = piecesN(N).p, G1 = gapsN(N, (u, v) => p[u] !== p[v]).filter(([u, v]) => z.P.every((q, w) => w === u || w === v || dSegU(q, z.P[u], z.P[v]) > .1)), wr = N.E.filter((e, i) => i === N.E.findIndex(f => p[f[0]] === p[e[0]])); if(!G1.length) continue;
      return { kind:"con", yes:false, N, P:r2(z.P), add:pick(G1), wr:wr.map(e => e.slice(0, 2)) };
    }
  }
  /* two towns' worth of roads with only one road between them */
  function mkFlood(){
    for(let t = 0; t < 500; t++){
      const T1 = pick(["tri", "sq"]), T2 = T1 === "sq" ? "tri" : "sq", G_ = { tri:[NT("ABC", "AB BC CA"), [[0, .08], [0, .92], [.36, .5]], [[1, .08], [1, .92], [.64, .5]]], sq:[NT("ABCD", "AB BC CD DA"), [[0, .06], [0, .94], [.36, .94], [.36, .06]], [[1, .06], [1, .94], [.64, .94], [.64, .06]]] };
      const A = G_[T1], B = G_[T2], a = A[0].n, U = joinN(A[0], B[0]), P0 = A[1].concat(B[2]), u = pick(T1 === "tri" ? [2] : [2, 3]), v = a + pick(T2 === "tri" ? [2] : [2, 3]), z = mixN(plusE(U, [u, v]), P0), N = z.N, c = cutE(N); if(c.length !== 1) continue;
      const p = piecesN(dropE(N, c[0])).p, sq = [0, 1, 2, 3].map(i => i + (T1 === "sq" ? 0 : a)), far1 = gapsN(N, (x, y) => p[x] !== p[y] && ![x, y].some(w => N.E[c[0]].slice(0, 2).includes(w))).filter(([x, y]) => z.P.every((q, w) => w === x || w === y || dSegU(q, z.P[x], z.P[y]) > .1)), ins = gapsN(N, (x, y) => p[x] === p[y]); void sq; if(!far1.length || !ins.length) continue;
      const o = shuffle([...N.E.keys()].filter(i => i !== c[0])), e2 = N.E[o.find(i => p[N.E[i][0]] !== p[ins[0][0]])]; return { kind:"flood", N, P:r2(z.P), cut:c[0], not:o.slice(0, 2), add:pick(far1), wr:[ins[0], e2.slice(0, 2)] };
    }
  }
  const HEX = ["AB BC CD DE EF FA", ringP(6)], TT = ["AB BC CA DE EF FD", [[.18, .1], [.36, .9], [0, .9], [.82, .1], [1, .9], [.64, .9]]];
  /* Spicy: does it have to be? A one that is, B one that isn't (or none) */
  const MU = {
    six2:{ h:"Six vertices. Every vertex has degree 2.", n:6, no:TT, yes:HEX, w:["No, not always", "it could be two triangles.", "Yes, every vertex is joined to others", "To which others? Try making two triangles.", "Yes, 6 edges are enough for 6 vertices", "They are enough, but they might not be used that way."] },
    six5:{ h:"Six vertices and five edges.", n:6, no:["AB BC CD DA EF", [[0, .1], [.42, .1], [.42, .9], [0, .9], [.8, .1], [.8, .9]]], yes:["AB BC CD DE EF", [[0, .25], [.2, .8], [.4, .25], [.6, .8], [.8, .25], [1, .8]]], w:["No, not always", "four of the edges could go round a square.", "Yes, five edges are enough to join six vertices", "They are enough, but only if every edge brings in a new vertex.", "Yes, there are no loops", "Look for a way to waste an edge."] },
    five6:{ h:"Five vertices and six edges.", n:5, no:["AB BC CD DA AC BD", [[0, 0], [.62, 0], [.62, 1], [0, 1], [1, .5]]], yes:["AB BC CD DE EA AC", ringP(5)], w:["No, not always", "all six edges could be between four of them.", "Yes, there are more edges than vertices", "That isn’t enough. How many edges fit between only four vertices?", "Yes, there would be no room", "Four vertices, all joined to each other, use up all six edges."] },
    six3:{ h:"Six vertices. Every vertex has degree 3.", n:6, yes:["AB BC CA DE EF FD AD BE CF", [[.5, 0], [1, 1], [0, 1], [.5, .36], [.72, .8], [.28, .8]]], hot:[0, 1, 2, 3], w:["Yes, always", "any piece has at least 4 vertices, and two pieces would need 8.", "No, it could be two pieces of 3", "In a piece of 3, a vertex can only be joined to 2 others.", "No, it could be 4 and 2", "In a piece of 2, a vertex can only be joined to 1 other."], y:["Look at one vertex. How big is its piece, at least?", [["4 vertices", Yes("the vertex, and the 3 that it is joined to.")], ["3 vertices", "It is joined to 3 others. Count it as well."], ["2 vertices", "It has degree 3, so it is joined to 3 others."]], "A second piece would need 4 more. That makes 8, and there are only 6."] },
    five7:{ h:"Five vertices and seven edges.", n:5, yes:["AB BC CD DA AC BD CE", [[0, 0], [.62, 0], [.62, 1], [0, 1], [1, .5]]], hot:[0, 1, 2, 3], w:["Yes, always", "if one vertex is left out, the other four have room for only 6 edges.", "No, one vertex could be left out", "Then all 7 edges would be between four vertices. Count how many fit.", "No, it could be a 3 and a 2", "Three vertices have room for 3 edges, and two have room for 1. That is only 4."], y:["How many edges fit between four vertices?", [["6", Yes("each of the 4 is joined to 3 others: 4 × 3 ÷ 2 = 6.")], ["12", "That counts every edge twice."], ["4", "There are the two diagonals as well."]], "So the seventh edge has to go to the fifth vertex."] }
  };

  /* ---------------- tab 2: walks and their names ---------------- */
  const NMS = ["walk", "trail", "path", "circuit", "cycle"], Nm = n => cap(n), aN = n => `a ${n}`;
  const QW = { sweet:{ sh:["dia", "lad", "bow"], ty:["path", "trail", "walk"] }, mild:{ sh:["bow", "env", "fish"], ty:["cycle", "circuit", "trail", "path"] }, med:{ sh:["env", "whl", "hex2", "fish"], ty:["circuit", "cycle", "trail", "walk", "path"] } };
  let lastTy = "";
  function mkWalk(l, i){
    const Z = QW[l]; for(let t = 0; t < 200; t++){ const ty = i === 0 ? Z.ty[0] : pick(Z.ty); if(i == null && ty === lastTy && Math.random() < .85) continue; const sh = pick(Z.sh), { N, P } = shN(sh), k = { path:[3, 4], trail:[4, 6], walk:[3, 5], cycle:[3, 5], circuit:[6, 7] }[ty]; const W = genW(N, ty, k[0], k[1], (w, W_) => w.E2.length <= 1 && w.V2.length <= 2 && (ty !== "walk" || w.E2.length === 1 && W_.e.filter(e => e === w.E2[0]).length === 2 && !W_.e.some((e, j) => e === W_.e[j + 1]))); if(!W) continue; lastTy = ty; return { kind:"nm", sh, N, P, W }; } }
  /* Spicy: walks to make. chk(w) is it one yet · no: it can't be done */
  const MW = {
    tnp:{ sh:"bo2", h:"Make a trail that isn’t a path.", ok:w => w.best === "trail" || w.best === "circuit", need:"No edge twice, but a vertex twice", pl:["What has to happen twice?", [["It visits a vertex twice", Yes("a path never does. But no edge can be used twice, or it isn’t a trail.")], ["It uses an edge twice", "Then it isn’t a trail."], ["Nothing", "Then it is a path."]]] },
    cnc:{ sh:"env", h:"Make a circuit that isn’t a cycle.", ok:w => w.best === "circuit", need:"Back to the start, no edge twice, but a vertex twice on the way", pl:["Which vertices could it visit twice on the way round?", [["Ones with 4 edge ends", Yes("in and out, then in and out again.")], ["Ones with 2 edge ends", "In and out, and then there is no way back in."], ["Any of them", "Each visit uses up two edge ends."]]] },
    wnt:{ sh:"lad", h:"Make a walk that ends where it started, but isn’t a circuit.", ok:w => w.cl && w.best === "walk", need:"Back to the start, with an edge used twice", pl:["What would stop it from being a circuit?", [["Using an edge twice", Yes("a circuit is a trail, so it uses each edge only once.")], ["Visiting a vertex twice", "A circuit can do that."], ["Ending where it started", "That is what a circuit does."]]] },
    cy4:{ sh:"env", h:"Make a cycle with exactly 4 edges.", ok:w => w.best === "cycle" && w.n === 4, need:"Back to the start after 4 edges, and no vertex twice on the way", pl:["How many different vertices will it visit?", [["4", Yes("four edges, and the last one goes back to the first vertex.")], ["5", "The last edge goes back to the start. That isn’t a new vertex."], ["3", "Count the ends of the edges as you go."]]] },
    pnt:{ sh:"env", no:true, h:"Make a path that isn’t a trail.", ok:() => false, need:"No vertex twice, but an edge twice", pl:["What would make it not a trail?", [["An edge used twice", Yes("a trail uses each edge once at most.")], ["A vertex visited twice", "A trail can do that. A path can’t."], ["Ending where it started", "A trail can do that."]]], y:["Why can’t it be done?", [["To use an edge twice, you go back to its vertices", Yes("then a vertex is visited twice, and it isn’t a path.")], ["There aren’t enough edges", "It can’t be done in any network."], ["You have to go back to the start", "You don’t have to. Try going along one edge twice and see where you are."]], "Every path is a trail."] },
    ync:{ sh:"lad", no:true, h:"Make a cycle that isn’t a circuit.", ok:() => false, need:"Back to the start with no vertex twice, but not a circuit", pl:["What does a circuit have to do?", [["End where it started, and use no edge twice", Yes("it is a trail that comes back.")], ["Use every edge", "Only an <b>Eulerian</b> circuit does that."], ["Visit no vertex twice", "That is a cycle. A circuit is allowed to."]]], y:["Why can’t it be done?", [["Every cycle does what a circuit has to do", Yes("it comes back to the start, and it uses no edge twice.")], ["There is no cycle in this network", "Go round one of the squares."], ["A cycle never comes back", "It does: it ends where it started."]], "Every cycle is a circuit."] }
  };

  /* ---------------- tab 3: every edge once ---------------- */
  const QT = { sweet:["dia", "bow", "k4"], mild:["env", "whl", "lad", "fish"], med:["win", "sqsq", "five", "hex2", "tri3"] }, GAL = ["k4", "env", "win", "bow", "whl", "dia"];
  function mkPr(){ for(let t = 0; t < 400; t++){ const n = pick([5, 6]), N = rndN(n, n + rnd(1, 3)), o = oddN(N).length; if(Math.max(...degN(N)) > 5 || Math.random() < .5 && o === 4) continue; return { kind:"pr", N, P:r2(layN(N)) }; } }
  function mkMend(){
    for(let t = 0; t < 900; t++){
      const N = rndN(6, rnd(7, 9)), o = oddN(N), ev = [...Array(6).keys()].filter(v => !o.includes(v)); if(o.length !== 4 || Math.max(...degN(N)) > 4) continue; const P = layN(N), fr = ([a, b]) => P.every((q, w) => w === a || w === b || dSegU(q, P[a], P[b]) > .17);
      const good = gapsN(N, (a, b) => o.includes(a) && o.includes(b)).filter(e => { const z = o.filter(v => !e.includes(v)); return fr(e) && (joined(N, z[0], z[1]) || fr(z)); }), oe = gapsN(N, (a, b) => o.includes(a) !== o.includes(b)), ee = gapsN(N, (a, b) => ev.includes(a) && ev.includes(b)); if(!good.length || !oe.length || !ee.length) continue;
      return { kind:"mend", N, P:r2(P), add:pick(good), oe:pick(oe), ee:ee[0] };
    }
  }

  /* ---------------- tab 4: why? ---------------- */
  const QY = { sweet:["bo2", "wh3"], mild:["env", "fi2"] };
  /* degrees that fit a network in one piece, and also one in two pieces */
  const PCS = {
    p6:{ d:[2, 2, 2, 2, 2, 2], one:HEX, two:TT }, p7:{ d:[2, 2, 2, 2, 2, 2, 2], one:["AB BC CD DE EF FG GA", ringP(7)], two:["AB BC CD DA EF FG GE", [[0, .1], [.36, .1], [.36, .9], [0, .9], [.82, .1], [1, .9], [.64, .9]]] },
    p3:{ d:[3, 3, 2, 2, 2, 2, 2], one:["AB BC CD DE EF FG GA BF", ringP(7)], two:["AB BC CD DA BD EF FG GE", [[0, .1], [.36, .1], [.36, .9], [0, .9], [.82, .1], [1, .9], [.64, .9]]] },
    p4:{ d:[4, 2, 2, 2, 2, 2, 2, 2], one:["AB BC CA AD DE EF FG GH HA", [[.38, .5], [0, .1], [0, .9], [.6, .06], [.84, .06], [1, .5], [.84, .94], [.6, .94]]], two:["AB BC CA AD DE EA FG GH HF", [[.26, .5], [0, .1], [0, .9], [.5, .1], [.5, .9], [.87, .1], [1, .9], [.74, .9]]] }
  };
  function mkDl(o0){ for(let t = 0; t < 800; t++){ const n = pick([4, 5, 5, 6]), N0 = rndN(n, n + rnd(0, 3)), d0 = degN(N0), o = oddN(N0).length; if(o0 != null && o !== o0 || Math.max(...d0) > 4 || new Set(d0).size < 2) continue; const od = [...d0.keys()].sort((a, b) => d0[b] - d0[a]), N = permN(N0, od.reduce((m, v, i) => { m[v] = i; return m; }, [])); return { kind:"dl", d:degN(N), N, P:r2(layN(N)) }; } }

  /* ---------------- tab 5: the bridges, and other places ---------------- */
  const QK = { sweet:["kon"], mild:["house", "two", "one"], med:["three", "house5"] };
  /* a street sweeper: every street, and back to the depot. The two odd corners are joined by a street */
  const SW = {
    s1:{ V:"ABCDEF", E:"AB BC CD DE EF FA BE CE", P:[[0, .5], [.3, .02], [.72, .02], [1, .5], [.72, .98], [.3, .98]], dep:0 }, s2:{ V:"ABCDE", E:"AB BC CD DE EA BE", P:[[.5, 0], [1, .42], [.82, 1], [.18, 1], [0, .42]], dep:0 }, s3:{ V:"ABCDEF", E:"AB BC DE EF AD BE CF", P:[[0, .06], [.5, .06], [1, .06], [0, .94], [.5, .94], [1, .94]], dep:0 }
  };

  /* ---------------- making one, and what the steps and pictures need ---------------- */
  let lastL = "", flip = {}; const turn = k => { flip[k] = !flip[k]; return flip[k]; };
  function atLev(t, l, i){
    const base = { tab:t, l }, one = L => L[i == null ? rnd(0, L.length - 1) : i % L.length]; let z;
    if(t === 1) z = l === "med" ? mkFlood() : l === "spicy" ? { kind:"must", id:one(Object.keys(MU)) } : mkCon(l, i === 0 ? false : i === 1 ? true : !turn("con" + l));
    else if(t === 2) z = l === "spicy" ? { kind:"mw", id:one(Object.keys(MW)) } : mkWalk(l, i);
    else if(t === 3){ if(l === "spicy") z = mkMend(); else if(l === "med" && (i == null ? Math.random() < .5 : i >= QT.med.length)) z = mkPr(); else { const sh = one(QT[l]); z = Object.assign({ kind:l === "med" ? "pr" : "tr", sh }, shN(sh)); } }
    else if(t === 4){ if(l === "med") z = mkDl([2, 0, 4][i == null ? rnd(0, 2) : i % 3]); else if(l === "spicy") z = { kind:"pc", id:one(Object.keys(PCS)) }; else { const sh = one(QY[l]); z = Object.assign({ kind:"thru", sh }, shN(sh)); } }
    else if(l === "spicy") z = { kind:"sw", id:one(Object.keys(SW)) }; else { const m = one(QK[l]); z = { kind:m === "kon" || m === "three" ? "kon" : "pl", m }; }
    return Object.assign(base, z);
  }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; return atLev(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.id, q.m, q.sh, q.own, q.N, q.P, q.W, q.d, q.cut, q.not, q.add, q.nm]);
  const outcomeOf = () => ["MA5-NET-P-01", "Path: explain Eulerian trails and circuits, and the Königsberg bridges problem", true];
  function derive(q){
    const base = N => { const d = degN(N), w = walkN(N); return { N, d, odd:oddN(N), sum:sumE(d), wk:w, pc:piecesN(N), route:w ? routeN(N) : null, best:w ? null : bestN(N) }; };
    if(q.kind === "must"){ const Z = MU[q.id], pr = z => z ? { N:NT(LET.slice(0, Z.n), z[0]), P:z[1] } : null; return { Z, A:pr(Z.yes), B:pr(Z.no), N:pr(Z.no || Z.yes).N, P:pr(Z.no || Z.yes).P, nm:LETS, must:!Z.no }; }
    if(q.kind === "mw"){ const T = MW[q.id], z = shN(T.sh); let W = null; if(!T.no) W = genWd(q.id, z.N, T); return { T, N:z.N, P:z.P, nm:LETS, W, w:W ? nameW(z.N, W) : null }; }
    if(q.kind === "pc"){ const Z = PCS[q.id], pr = z => ({ N:NT(LET.slice(0, Z.d.length), z[0]), P:z[1] }); const A = pr(Z.one), B = pr(Z.two); return { Z, A, B, N:A.N, P:A.P, d:Z.d, nm:LETS, odd:Z.d.filter(x => x % 2).length }; }
    if(q.kind === "sw"){ const Z = SW[q.id], N = NT(Z.V, Z.E), o = oddN(N), i = N.E.findIndex(e => o.includes(e[0]) && o.includes(e[1])), N2 = plusE(N, N.E[i].slice(0, 2)); return Object.assign(base(N), { Z, P:Z.P, nm:LETS, tw:i, N2, route:routeN(N2, Z.dep) }); }
    if(q.kind === "nm") return Object.assign(base(q.N), { P:q.P, nm:q.nm || LETS, w:nameW(q.N, q.W) });
    if(q.m){ const M = MAPS[q.m], N = mapN(M); return Object.assign(base(N), { M, nm:M.land.map(z => z.n), rm:M.k === "rm" }); }
    const R = Object.assign(base(q.N), { P:q.P, nm:q.nm || LETS }); if(q.kind === "mend"){ R.N2 = plusE(q.N, q.add); R.route = routeN(R.N2); R.odd2 = oddN(R.N2); }
    if(q.kind === "thru"){ const s = R.odd[0]; R.route = routeN(R.N, s); R.v = R.d.findIndex(x => x === 4); R.o = R.odd[1]; }
    return R;
  }
  /* the same answer every time for one task */
  const WD = {}; function genWd(id, N, T){ if(!WD[id]){ const ty = { tnp:"trail", cnc:"circuit", wnt:"walk", cy4:"cycle" }[id], k = { tnp:[4, 5], cnc:[6, 6], wnt:[4, 4], cy4:[4, 4] }[id]; WD[id] = genW(N, ty, k[0], k[1], w => T.ok(w)); } return WD[id]; }

  /* =====================================================================
     THE STEPS of each question
     ===================================================================== */
  const REVEAL = ["con", "br", "fix", "add", "must", "e2", "v2", "cl", "nm", "odd", "sf", "gal", "can", "where", "circ", "ev", "od", "take", "new", "so", "twice", "what"];
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };
  function stepsFor(add0, q, R, set){ ({ con:stepsCon, flood:stepsFlood, must:stepsMust, nm:stepsNm, mw:stepsMw, tr:stepsTr, pr:stepsPr, mend:stepsMend, thru:stepsThru, dl:stepsDl, pc:stepsPc, kon:stepsKon, pl:stepsPl, sw:stepsSw }[q.kind])(netAdd(add0, q), q, R, set); }
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {}), handD = (id, side) => ({ dur:600, hands:true, sideKey:id, side });
  const LINE = (h, o) => Object.assign({ h }, o || {}), DL = (h, o) => LINE(`<span class="dl">${h}</span>`, o), dg = x => `<b class="dg">${x}</b>`, od_ = x => `<b class="cStep">${x}</b>`;
  /* a name inside a sentence: C, or a place with a name of its own */
  const vN = (R, i) => esc(R.nm[i]), vL = (R, L) => listAnd(L.map(i => vN(R, i))), orL = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], eN = (R, e) => ltr(R.nm.map(esc), e), seqH = (R, V) => V.map(v => vN(R, v)).join(", ");
  const degsH = (R, off) => `Degrees: ${R.d.map(x => x % 2 && !off ? od_(x) : dg(x)).join(", ")}`, oddH = n => `Odd vertices: ${od_(n)}`;
  /* the degrees while the class is still counting the odd ones: one colour until they have answered */
  const oddOff = () => S.votes.odd == null && S.step <= IDX.odd, DLD = R => ({ h:() => `<span class="dl">${degsH(R, oddOff())}</span>` });
  const EUT = "An <b>Eulerian trail</b> uses every edge exactly once.", EUC = "An <b>Eulerian circuit</b> is an Eulerian trail that ends at its starting point.", CONN = "<b>Connected</b>: in one piece. Any 2 vertices are connected by a path.";
  /* how many of them are odd? */
  const oddAsk = (n, tot, why) => { const o = [[String(n), Yes(why)]]; [tot - n, n + 1, n - 1, n + 2, 1].forEach(x => { if(x >= 0 && x <= tot && x !== n) o.push([String(x), x === tot - n ? "That is how many are even." : "Look at each degree again: 1, 3 and 5 are odd."]); }); return o; };

  /* ---------------- tab 1: in one piece? ---------------- */
  function stepsCon(add, q, R, set){
    const N = R.N, x = crossN(N, q.P) > 0, pc = R.pc, far0 = [...Array(N.n).keys()].find(v => pc.p[v] !== pc.p[0]), nb = [...Array(N.n).keys()].find(v => v && !joined(N, 0, v) && pc.p[v] === pc.p[0]);
    add("con", "Is it connected?", "A network is <b>connected</b> if it is in one piece.", { ask:askD("Is this network connected?", q.yes ? [["Yes", Yes("from any vertex you can get to any other.")], nb != null ? [`No, A isn’t joined to ${LET[nb]}`, `It doesn’t have to be one edge. You can go through other vertices.`] : null, x ? ["No, some of the lines cross", "Crossing doesn’t matter. Can you get everywhere?"] : ["No, it isn’t a loop", "You don’t have to be able to go round. Can you get everywhere?"]] : [["No", Yes(`from A you can never get to ${LET[far0]}.`)], x ? ["Yes, the lines cross", "A crossing isn’t a vertex. You can’t change lines there."] : ["Yes, it is one network", "It is one network, but it is in two pieces."], ["Yes, every vertex is joined to something", "But is it all in one piece? Start at A. Where can you get to?"]]) });
    add("reach", "Start at A", "Go wherever the edges go.", { dur:2600, lin:.12, say:q.yes ? "From A you can get to every vertex. <b>One piece.</b>" : `From A you can get to ${wN(pc.p.filter(z => z === pc.p[0]).length - 1)} others, and then you run out. <b>Two pieces.</b>`, w:[SENT(CONN), SENT(q.yes ? "This one is connected." : "This one isn’t connected.", { ans:true })] });
    if(q.yes && q.cut != null){
      add("br", "Break it", "Take out one edge. Look for one with no other way round.", { ask:askD("Which edge could you take out to break it in two?", [[ltr(LET, N.E[q.cut]), Yes("there is no other way across.")]].concat(q.not.map(i => [ltr(LET, N.E[i]), `There is another way from ${LET[N.E[i][0]]} to ${LET[N.E[i][1]]}.`]))), w:[SENT(`Without ${ltr(LET, N.E[q.cut])} it is in two pieces.`, { gate:"br" })] });
      if(set.what) add("way", "Why not the others?", "Think about what else you could do.", { ask:askD("When can you take out an edge and still have one piece?", [["When there is another way round", Yes("the edge is part of a cycle, so you can go round the other way.")], ["When it is a short edge", "How long an edge is means nothing in a network."], ["When its ends have big degrees", "Look at the edge that broke it. It’s about whether there is another way."]]) });
    }
    if(!q.yes && q.add) add("fix", "Join it up", "Which vertices are in which piece?", { ask:askD("One new edge. Which one would make it connected?", [[ltr(LET, q.add), Yes("it goes from one piece to the other.")]].concat(q.wr.map(e => [joined(N, e[0], e[1]) ? `Another one from ${LET[e[0]]} to ${LET[e[1]]}` : ltr(LET, e), "Both of those are in the same piece."]))), w:[SENT(`With ${ltr(LET, q.add)} it is connected.`, { gate:"fix" })] });
    add("live", "Explore", "Click an edge to take it out. Click two dots to join them.", liveD());
  }
  function stepsFlood(add, q, R, set){
    const N = R.N, c = N.E[q.cut], o = N.E[q.not[0]], rd = e => `The road from ${LET[e[0]]} to ${LET[e[1]]}`;
    add("br", "The weak road", "Every town can get to every other town now.", { ask:askD("A flood closes one road. Which one would cut the towns in two?", [[rd(c), Yes("there is no other way across.")]].concat(q.not.map(i => [rd(N.E[i]), `There is another way from ${LET[N.E[i][0]]} to ${LET[N.E[i][1]]}.`]))), w:[SENT(CONN), SENT(`Without the road ${ltr(LET, c)}, it isn’t connected.`, { gate:"br" })] });
    if(set.what) add("way", "Why not the others?", `Close ${ltr(LET, o)} instead. What would people do?`, { ask:askD(`Why doesn’t closing ${ltr(LET, o)} cut anyone off?`, [["There is another way round", Yes("that road is part of a cycle.")], ["It is a short road", "How long it is means nothing here."], ["Nobody uses it", "The network doesn’t say that."]]) });
    add("add", "One new road", "It has to work whichever road is flooded.", { ask:askD("The council can build one road. Which one would keep all the towns joined, whichever road floods?", [[rd(q.add), Yes("now there are two ways across.")]].concat(q.wr.map(e => [joined(N, e[0], e[1]) ? `A second road from ${LET[e[0]]} to ${LET[e[1]]}` : rd(e), `The road ${ltr(LET, c)} is still the only way across.`]))), w:[SENT(`With a road ${ltr(LET, q.add)}, any one road can flood and it is still connected.`, { gate:"add", ans:true })] });
    add("live", "Explore", "Click a road to close it. Click two towns to build one.", liveD());
  }
  function stepsMust(add, q, R, set){
    const Z = R.Z, w = Z.w; add("must", "Does it have to be?", "Try to make one that isn’t.", { ask:askD("Does it have to be connected?", [[w[0], Yes(w[1])], [w[2], w[3]], [w[4], w[5]]]), w:[SENT(CONN)] });
    if(!R.must){ add("ex", "One that isn’t", "Check it against the task.", { dur:1300, say:"It does everything that it has to, and it is in <b>two pieces</b>." }); add("oth", "And one that is", "The same numbers, joined another way.", { dur:1600, say:"This one fits too, and it is connected. <b>The numbers don’t tell you.</b>", w:[SENT("It doesn’t have to be connected.", { ans:true })] }); }
    else { add("ex", "Here is one", "Is there any way to break it up?", { ask:askD(Z.y[0], Z.y[1]) }); add("oth", "So it is always connected", "Whichever way it is drawn.", { dur:1000, say:Z.y[2], w:[SENT(Z.y[2]), SENT("It has to be connected.", { ans:true })] }); }
    add("live", "Explore", "Click an edge to take it out. Click two dots to join them.", liveD());
  }

  /* ---------------- tab 2: what kind of walk? ---------------- */
  const SAYS = { path:"No vertex twice.", trail:"No edge twice.", circuit:"No edge twice, and it ends where it started.", cycle:"It ends where it started, and no vertex twice on the way.", walk:"From vertex to vertex, along the edges." };
  /* the list of names: the ones that fit get a tick, and the one that says the most is lit, once the question is answered */
  const SHT = { walk:"along the edges", trail:"no edge twice", circuit:"back to the start, no edge twice", path:"no vertex twice at all", cycle:"back to the start, no other vertex twice" };
  const nameT = w => { const on = S.votes.nm != null || S.step > IDX.nm; return `<table class="nameT">${NMS.map(n => { const f = on && w.all.includes(n); return `<tr class="${on && w.best === n ? "best" : f ? "fit" : ""}"><th>${cap(n)}</th><td>${SHT[n]}</td><td>${f ? "✓" : ""}</td></tr>`; }).join("")}</table>`; };
  const nameAsk = (R, w) => { const v2 = w.V2.length ? vN(R, w.V2[0]) : "", b = w.best, W_ = { walk:"No edge is used twice, so there is a name that says more.", trail:!w.tr ? "An edge is used twice." : w.cl ? "It is a trail, but it also ends where it started. There is a name that says that." : "It is a trail, but no vertex is visited twice either. There is a name that says that.", path:w.cl ? "A path doesn’t come back to its start." : !w.tr ? "An edge is used twice, so its vertices are visited twice." : `${v2} is visited twice.`, circuit:!w.tr ? "An edge is used twice." : !w.cl ? "It doesn’t end where it started." : "It is a circuit, but no vertex is visited twice on the way. There is a name that says that.", cycle:!w.tr ? "An edge is used twice." : !w.cl ? "It doesn’t end where it started." : `${v2} is visited twice on the way round.` };
    const Y_ = { walk:"an edge is used twice, so no other name fits.", trail:"no edge twice, but a vertex twice, and it doesn’t come back.", path:"no vertex twice, and so no edge twice.", circuit:"no edge twice, and it ends where it started.", cycle:"it ends where it started, and no vertex twice on the way." }, L = { walk:["trail", "circuit", "path"], trail:["path", "circuit", "cycle"], path:["trail", "cycle", "circuit"], circuit:["cycle", "trail", "path"], cycle:["circuit", "path", "trail"] }[b]; return askD("Which name tells you the most about it?", [[cap(b), Yes(Y_[b])]].concat(L.slice(0, 2).map(n => [cap(n), W_[n]]))); };
  function stepsNm(add, q, R, set){
    const w = R.w, N = R.N, first = vN(R, w.V[0]), last = vN(R, w.V[w.n]), oE = q.W.e.find(e => !w.E2.includes(e) && N.E[e].slice(0, 2).some(v => w.V2.includes(v))), oE2 = oE != null ? oE : q.W.e.find(e => !w.E2.includes(e)), sng = w.V.find((v, i) => i && i < w.n && !w.V2.includes(v)), Ow = q.l === "med" ? "Follow the letters with your finger." : "The numbers show the order.";
    add("go", "Follow the walk", q.l === "med" ? "Find each edge as you say the letters." : "A <b>walk</b> goes from vertex to vertex, along the edges.", { dur:600 + 520 * w.n, lin:.1, say:`${seqH(R, w.V)}. ${w.n === 1 ? "One edge." : `${cap(wN(w.n))} edges.`}`, w:[DL(`Walk: ${seqH(R, w.V)}`)] });
    add("e2", "The first question", Ow, { ask:askD("Is any edge used twice?", w.E2.length ? [[`Yes, ${eN(R, N.E[w.E2[0]])}`, Yes("it goes along that edge two times.")], [`Yes, ${eN(R, N.E[oE2])}`, "That edge is used once. Look at the numbers on it."], ["No", "One edge has two numbers on it."]] : [["No", Yes("each edge has only one number.")], [`Yes, ${eN(R, N.E[oE2])}`, `Count the numbers on it. ${w.V2.length ? `The walk goes to ${vN(R, w.V2[0])} twice, but along different edges.` : "There is only one."}`]]), w:[LINE(`Edge twice? ${w.E2.length ? od_("Yes") : GR("No")}`, { gate:"e2" })] });
    if(w.tr) add("v2", "The second question", w.cl ? "Coming back to the start at the end doesn’t count." : "Look at the letters, one by one.", { ask:askD("Is any vertex visited twice?", w.V2.length ? [[`Yes, ${vL(R, w.V2)}`, Yes(`${w.V2.length > 1 ? "each of them is" : "it is"} visited more than once.`)], sng != null ? [`Yes, ${vN(R, sng)}`, `The walk goes to ${vN(R, sng)} once.`] : null, ["No", `Look for the same letter: ${seqH(R, w.V)}.`]] : [["No", Yes(w.cl ? `only ${first}, where it starts and ends.` : "every letter is different.")], [`Yes, ${vN(R, w.V[1])}`, `The walk goes to ${vN(R, w.V[1])} once.`]]), w:[LINE(`Vertex twice? ${w.V2.length ? od_("Yes") : GR("No")}`, { gate:"v2" })] });
    if(w.tr) add("cl", "The third question", "Compare the first letter and the last letter.", { ask:askD("Does it end where it started?", w.cl ? [["Yes", Yes(`it starts at ${first} and ends at ${first}.`)], ["No", `It starts at ${first}. Where does it end?`]] : [["No", Yes(`it starts at ${first} and ends at ${last}.`)], ["Yes", `It starts at ${first}. Where does it end?`]]), w:[LINE(`Back to the start? ${w.cl ? GR("Yes") : od_("No")}`, { gate:"cl" })] });
    add("nm", "So what is it called?", q.l === "med" ? "Use the answers." : "Use the answers, and the list of names.", { ask:nameAsk(R, w), w:[{ sent:() => nameT(w), tab:true, gate:q.l === "med" ? "nm" : undefined }, SENT(`It is <b>a ${w.best}</b>.`, { gate:"nm", ans:true })] });
    if(set.what) add("also", "More than one name", "Every name with a tick fits.", { ask:{ walk:askD("Is every trail a walk?", [["Yes", Yes("a trail goes from vertex to vertex along the edges. It just never uses an edge twice.")], ["No", "A trail does everything that a walk does."]]), path:askD("Is every path a trail?", [["Yes", Yes("to use an edge twice, you would have to visit its vertices twice.")], ["No", "Could you use an edge twice without visiting a vertex twice?"]]), trail:askD("Is every trail a path?", [["No", Yes(`this one isn’t: ${w.V2.length ? vN(R, w.V2[0]) : "a vertex"} is visited twice.`)], ["Yes", "Look at the one we have just followed."]]), cycle:askD("Is every cycle a circuit?", [["Yes", Yes("it comes back, and it uses no edge twice.")], ["No", "What does a circuit have to do? A cycle does that too."]]), circuit:askD("Is every circuit a cycle?", [["No", Yes(`this one isn’t: ${w.V2.length ? vN(R, w.V2[0]) : "a vertex"} is visited twice on the way round.`)], ["Yes", "Look at the one we have just followed."]]) }[w.best] });
    add("live", "Explore", "Click a vertex to start. Then click where to go, or press and drag.", liveD());
  }
  function stepsMw(add, q, R, set){
    const T = R.T; add("plan", "Think first", "Before you start walking.", { ask:askD(T.pl[0], T.pl[1]), w:[SENT(`${T.need}.`, { gate:"plan" })] });
    add("make", "Walk it", "Click a vertex to start. Then click where to go, or press and drag.", handD("make", () => walkCard("make")));
    if(T.no) add("why", "Why not?", "However many times you try, something is always wrong.", { ask:askD(T.y[0], T.y[1]), w:[SENT("It can’t be done.", { gate:"why", ans:true }), SENT(T.y[2], { gate:"why" })] });
    else add("one", "One answer", "Yours might be different, and still be right.", { dur:600 + 520 * R.w.n, lin:.1, say:`${seqH(R, R.w.V)}. ${SAYS[R.w.best]}`, w:[DL(`${cap(R.w.best)}: ${seqH(R, R.w.V)}`, { ans:true })] });
    add("live", "Explore", "Click a vertex to start. Then click where to go, or press and drag.", liveD());
  }

  /* ---------------- tab 3: every edge once ---------------- */
  const vw = n => n === 1 ? "vertex" : "vertices", routeSay = (R, N, rt) => { const V = vsW(N, rt), a = vN(R, V[0]), b = vN(R, V[V.length - 1]); return a === b ? `Start at ${a}. Every edge once, and back to ${a}: an <b>Eulerian circuit</b>.` : `Start at ${a} and finish at ${b}. Every edge once: an <b>Eulerian trail</b>.`; };
  const galW = [["More than 2 odd vertices", Yes("each of those has 4. The others have 2 or none.")], ["They have more edges", "Number 2 has 8 edges and it can be done. Number 1 has only 6, and it can’t."], ["Their lines cross", "The lines cross in number 2, and it can be done."]];
  function stepsTr(add, q, R, set){
    const N = R.N, m = N.E.length, can = !!R.wk, ci = R.wk === "circuit", oN = R.odd.length, P2 = { a:can ? "yes" : "no", b:can ? "no" : "yes" };
    add("guess", "Predict first", "Just look. We will check it later.", { ask:askD("Can you trace it without lifting your pen, and without going over a line twice?", can ? [["Yes", ""], ["No", ""]] : [["No", ""], ["Yes", ""]], { hold:true }) });
    add("try", "Try it", "Click where to start, then follow the edges. Or press and drag.", handD("try", () => walkCard("try")));
    if(can) add("way", "One way that works", "There are other ways.", { dur:900 + 430 * m, lin:.08, say:() => routeSay(R, N, R.route) + (S.votes.guess == null ? "" : S.votes.guess === "a" ? ` You said ${P2.a}, and that is right.` : ` You said ${P2.b}. Have another look.`), w:[SENT(EUT)].concat(ci ? [SENT(EUC)] : []) });
    else add("way", "Nobody can finish it", "But why not?", { dur:900 + 380 * R.best.e.length, lin:.08, say:() => `The computer has tried every way there is. The longest uses ${R.best.e.length} of the ${m} edges.` + (S.votes.guess == null ? "" : S.votes.guess === "a" ? ` You said ${P2.a}, and that is right.` : ` You said ${P2.b}. Have another look.`), w:[SENT(EUT), SENT("This one doesn’t have one. Why?")] });
    add("odd", "Look at the degrees", "An <b>odd vertex</b> is one with an odd degree.", { ask:askD("How many odd vertices are there?", oddAsk(oN, N.n, oN ? `${vL(R, R.odd)}.` : "every degree is even.")), w:[DLD(R), DL(oddH(oN), { gate:"odd" })] });
    if(can && !ci) add("sf", "Start and finish", "Look back at where it went.", { ask:askD("Where did it start, and where did it finish?", [[`At the two odd vertices, ${vL(R, [vsW(N, R.route)[0], vsW(N, R.route)[m]])}`, Yes("that is no accident. The next tab shows why.")], ["At two even vertices", `Look at the degrees of ${vL(R, [vsW(N, R.route)[0], vsW(N, R.route)[m]])}.`], ["It could start anywhere", `Try starting at ${vN(R, [...Array(N.n).keys()].find(v => !R.odd.includes(v)))}. You get stuck before the end.`]]) });
    if(ci) add("sf", "Start and finish", "Look back at where it went.", { ask:askD("Does it matter where you start?", [["No, anywhere works", Yes("it goes all the way round, so you can join in at any vertex.")], [`Yes, it has to be ${vN(R, vsW(N, R.route)[0])}`, "Follow the same round, but join in at the next vertex."], ["Yes, at the one with the most edges", "Follow the same round, but join in at a different vertex."]]) });
    add("gal", "Six of them", "The odd vertices are ringed.", { ask:askD("What do the ones you can’t trace have in common?", galW), w:[SENT("0 or 2 odd vertices: it can be traced. More than 2: it can’t.", { gate:"gal", ans:true })] });
    add("live", "Explore", "Trace this one, or choose another shape.", liveD());
  }
  const canAsk = (n, own) => n === 0 ? [["Yes: there are no odd vertices", Yes("every vertex has its ends in pairs.")], ["No: there are too many edges", "How many edges there are doesn’t matter. Count the odd vertices."], ["No: there is no odd vertex to start at", "With none, you can start anywhere."]] : n === 2 ? [["Yes: there are 2 odd vertices", Yes("one to start at, and one to finish at.")], ["No: every degree has to be even", "Two odd ones are allowed: one to start at, and one to finish at."], ["No: there are too many edges", "How many edges there are doesn’t matter. Count the odd vertices."]] : [[`No: there are ${n} odd vertices`, Yes("only 2 of them could be the start and the finish.")], ["Yes: it is connected", "That isn’t enough. What about the odd vertices?"], ["Yes, if you start at an odd vertex", "That takes care of one, and the finish takes care of another. What about the rest?"]];
  function stepsPr(add, q, R, set){
    const N = R.N, m = N.E.length, n = R.odd.length, ev = [...Array(N.n).keys()].filter(v => !R.odd.includes(v)), two = R.pc.c > 1;
    add("odd", "Count the ends", "An <b>odd vertex</b> is one with an odd degree.", { ask:askD("How many odd vertices are there?", oddAsk(n, N.n, n ? `${vL(R, R.odd)}.` : "every degree is even.")), w:[DL(degsH(R), { gate:"odd" }), DL(oddH(n), { gate:"odd" })] });
    add("can", "Can it be done?", "Say why, before you trace it.", { ask:askD("Is there an Eulerian trail: every edge exactly once?", two ? [["No: it isn’t connected", Yes("you can’t get from one piece to the other.")], ["Yes", "Start in one piece. How would you get to the other?"]] : canAsk(n)), w:[SENT(EUT), SENT(two ? "It isn’t connected: no Eulerian trail." : n > 2 ? `${n} odd vertices: no Eulerian trail.` : n ? "2 odd vertices: there is an Eulerian trail." : "No odd vertices: it can be done.", { gate:"can", ans:true })] });
    if(R.wk && n && ev.length) add("where", "Where to start", "It isn’t the same everywhere.", { ask:askD("Where do you have to start?", [[`At ${orL(R.odd.map(v => vN(R, v)))}`, Yes("start at one odd vertex, and you finish at the other.")], ev.length ? [`At ${vN(R, ev[0])}`, `${vN(R, ev[0])} has an even degree. Try it: you get stuck.`] : null, ["Anywhere", "That works when there are no odd vertices."]]) });
    if(R.wk && !n) add("where", "Where will you finish?", "Start wherever you like.", { ask:askD("Where will you finish?", [["Where you started", Yes("at every other vertex there is a way out for each way in.")], ["It depends on the way you go", "At every other vertex there is a way out for each way in. So where can you run out?"], ["At the vertex with the biggest degree", "Only if you start there."]]), w:[SENT(EUC, { gate:"where" })] });
    if(R.wk) add("way", "Check it", "There are other ways.", { dur:900 + 400 * m, lin:.08, say:routeSay(R, N, R.route) });
    else if(!two) add("way", "Check it", "This is as close as anyone can get.", { dur:900 + 380 * R.best.e.length, lin:.08, say:`The computer has tried every way there is. The longest uses ${R.best.e.length} of the ${m} edges.` });
    add("live", "Explore", "Trace this one, or choose another shape.", liveD());
  }
  function stepsMend(add, q, R, set){
    const N = R.N, n = 4, [a, b] = q.add, [x, y] = q.oe, ox = R.odd.includes(x) ? x : y, ex = ox === x ? y : x;
    add("odd", "Count the ends", "An <b>odd vertex</b> is one with an odd degree.", { ask:askD("How many odd vertices are there?", oddAsk(n, N.n, `${vL(R, R.odd)}.`)), w:[SENT(EUT), DL(degsH(R), { gate:"odd" }), DL(`${oddH(n)}, so it can’t be done yet`, { gate:"odd" })] });
    add("add", "One new edge", "A new edge changes the degree at each of its ends.", { ask:askD("Which new edge would make it possible?", [[eN(R, q.add), Yes(`${vL(R, [a, b])} are even now. Only ${vL(R, R.odd2)} are odd.`)], [eN(R, q.oe), `${vN(R, ox)} becomes even, but ${vN(R, ex)} becomes odd. Still 4.`], [eN(R, q.ee), `${vL(R, q.ee)} were both even. Now they are odd too, and that makes 6.`]]), w:[SENT(`With ${eN(R, q.add)} there are 2 odd vertices: ${vL(R, R.odd2)}.`, { gate:"add", ans:true })] });
    add("way", "Check it", "The new edge is green until it is used.", { dur:900 + 400 * R.N2.E.length, lin:.08, say:routeSay(R, R.N2, R.route) });
    if(set.what) add("circ", "And back to the start?", "What would every degree have to be?", { ask:askD("What would you add now, to finish where you start?", [[`One more edge, ${eN(R, R.odd2)}`, Yes("then every degree is even.")], ["Nothing, it does that already", `It starts at one odd vertex and finishes at the other: ${vL(R, R.odd2)}.`], ["Two more edges", "One edge changes the degree at both of its ends."]]), w:[SENT(EUC)] });
    add("live", "Explore", "Trace this one, or choose another shape.", liveD());
  }

  /* ---------------- tab 4: why? ---------------- */
  const RULE = () => `<table class="ruleT"><tr><th>Odd vertices</th><th>Every edge once?</th></tr><tr><td>0</td><td>Yes, and back to the start</td></tr><tr><td>2</td><td>Yes, from one to the other</td></tr><tr><td>more</td><td>No</td></tr></table>`;
  function stepsThru(add, q, R, set){
    const v = R.v, o = R.o, s = R.odd[0], V = vsW(R.N, R.route), k1 = V.indexOf(v), nx = R.d[o];
    add("pass", "Go through a vertex", `Watch what happens at ${LET[v]}.`, { dur:900 + 700 * (k1 + 1), lin:.1, say:`Into ${LET[v]} along one edge, and out along another. That uses up <b>two</b> of its edge ends.`, w:[SENT("Going through a vertex uses up two edge ends: one in, one out.")] });
    add("ev", "An even vertex", "In and out, in and out.", { ask:askD(`${LET[v]} has 4 edge ends. How many times will the walk go through it?`, [["2 times", Yes("4 ends make 2 pairs: an in and an out each time.")], ["4 times", "Each time uses up two ends."], ["1 time", "Then two of its edges would never be used."]]), w:[DL(`${LET[v]}: degree 4 = 2 pairs`, { gate:"ev" })] });
    add("od", "An odd vertex", `${LET[o]} has ${nx} edge ends.`, { ask:askD(`Go through ${LET[o]} once, and one of its ${nx} ends is left over. What is it for?`, [["Starting there, or finishing there", Yes("you go out without coming in, or come in without going out.")], ["Going through again", "That needs two ends. There is only one left."], ["Nothing", "Then that edge is never used."]]), w:[DL(`${LET[o]}: degree 3 = 1 pair and 1 over`, { gate:"od" })] });
    add("mx", "How many can be odd?", "A walk has one start and one finish.", { ask:askD("If every edge is used once, how many odd vertices can there be?", [["2 at most", Yes("the start and the finish. Everywhere else, the ends are in pairs.")], ["As many as you like", "Each one has to be the start or the finish."], ["None", `This one has 2: ${LET[s]} and ${LET[o]}.`]]) });
    if(set.what) add("lone", "What about just one?", "Think about the total of all the degrees.", { ask:askD("Could there be exactly 1 odd vertex?", [["No, that never happens", Yes("the degrees always add to an even number, so odd ones come in pairs.")], ["Yes, if you start there", "Try to draw a network with just one. The degrees always add to an even number."], ["Yes, if it is connected", "It makes no difference. The degrees always add to an even number."]]) });
    add("rule", "The rule", "For a connected network.", { dur:1000, say:"It works the other way round too. If a network is connected and has 0 or 2 odd vertices, <b>there is always a way</b>. The proof of that is longer.", w:[LINE(RULE(), { tab:true })] });
    add("live", "Explore", "Change the network. Can every edge still be used once?", liveD());
  }
  function stepsDl(add, q, R, set){
    const n = R.odd.length, L = listAnd(q.d.map(String));
    add("odd", "Count the odd ones", "You don’t need a drawing.", { ask:askD("How many of the degrees are odd?", oddAsk(n, q.d.length, n ? `${listAnd(q.d.filter(x => x % 2).map(String))}.` : "they are all even.")), w:[DLD({ d:q.d }), DL(oddH(n), { gate:"odd" })] });
    add("can", "Can it be done?", "Going through a vertex uses up its edge ends in pairs.", { ask:askD("Can every edge be used exactly once?", canAsk(n)), w:[SENT(EUT), SENT(n > 2 ? `${n} odd vertices: no Eulerian trail.` : n ? "2 odd vertices: there is an Eulerian trail." : "No odd vertices: it can be done.", { gate:"can", ans:true })] });
    if(n <= 2) add("where", "Start and finish", "Think about the ends that are left over.", { ask:askD("Would you finish where you started?", n ? [["No", Yes("you start at one odd vertex and finish at the other.")], ["Yes", "The start and the finish each have an end left over. They are different vertices."]] : [["Yes", Yes("every vertex has its ends in pairs, and that goes for the start too.")], ["No", "Then the start would have an end left over, and its degree would be odd."]]), w:n ? [] : [SENT(EUC, { gate:"where" })] });
    add("way", "Here is one", "There are other networks with these degrees.", { dur:900 + 380 * (R.wk ? R.N.E.length : R.best.e.length), lin:.08, say:R.wk ? routeSay(R, R.N, R.route) : `The longest walk that uses no edge twice has ${R.best.e.length} of the ${R.N.E.length} edges.` });
    add("live", "Explore", "Change the network. Can every edge still be used once?", liveD());
  }
  function stepsPc(add, q, R, set){
    const n = R.odd, L = listAnd(R.d.map(String));
    add("can", "Can it be done?", n ? "Two of them are odd." : "Every degree is even.", { ask:askD("Can every edge be used exactly once?", [["We can’t tell yet", Yes("there is something else to check.")], [n ? "Yes: there are 2 odd vertices" : "Yes: there are no odd vertices", "That is only half of it. Try to draw two different networks with these degrees."], ["No", "Try to draw one. There is a way."]]), w:[DL(degsH({ d:R.d })), DL(oddH(n))] });
    add("two", "Two of them", "The degrees are the same in both.", { dur:1300, say:"The first one can be done. The second can’t, because <b>you can’t get from one piece to the other</b>." });
    add("what", "What else do we need?", "What is different about the second one?", { ask:askD("What else has to be true?", [["The network is connected", Yes("in one piece, so that you can get to every edge.")], ["The network has more edges", "They both have the same number."], ["No lines cross", "Crossing doesn’t matter."]]), w:[SENT("Eulerian trail: <b>connected</b>, with 0 or 2 odd vertices.", { gate:"what", ans:true })] });
    add("live", "Explore", "Change the network. Can every edge still be used once?", liveD());
  }

  /* ---------------- tab 5: the seven bridges, and other places ---------------- */
  function stepsKon(add, q, R, set){
    const N = R.N, m = N.E.length, k = q.m === "kon", nm = R.nm, od = R.odd, pr = od.flatMap((a, i) => od.slice(i + 1).map(b => [a, b])), ei = N.E.findIndex(e => od.includes(e[0]) && od.includes(e[1])), ev = [...Array(N.n).keys()].find(v => !od.includes(v)), eo = N.E.findIndex(e => e.slice(0, 2).includes(ev)), gap = pr.find(([a, b]) => !joined(N, a, b)) || pr[0];
    add("back", k ? "Make it a network" : "Eight bridges", "Turn the map into a network.", { dur:3000, lin:.12, say:k ? "Nobody ever crossed all seven bridges once. Is it impossible, or has nobody found the way?" : "Three islands and eight bridges. Can you cross every bridge once?" });
    add("odd", "Count the ends", "How many bridges are there at each place?", { ask:askD("How many odd vertices are there?", oddAsk(od.length, N.n, k ? "5, 3, 3 and 3. All of them." : `${vL(R, od)}.`)), w:[DLD(R), DL(oddH(od.length), { gate:"odd" })] });
    add("so", k ? "Settle it" : "Can it be done?", "Each odd vertex has to be the start or the finish.", { ask:askD("Can every bridge be crossed once?", [["No, it is impossible", Yes("only 2 odd vertices could be the start and the finish. There are 4.")], ["We still don’t know", "Count the odd vertices. How many can be a start or a finish?"], ["Yes, if you start in the right place", "That takes care of one, and the finish takes care of another. There are 4."]]), w:[SENT(`${cap(wN(od.length))} odd vertices: <b>it can’t be done</b>, whoever tries.`, { gate:"so", ans:true })].concat(k ? [SENT("Leonhard Euler settled it in 1736. That is where the word <b>Eulerian</b> comes from.", { gate:"so" })] : []) });
    add("take", "Take one away", "Which vertices does it change?", { ask:k ? askD("They take one bridge away. Which one would make it possible?", [["Any of the seven", Yes("every bridge joins two odd vertices. Both become even, and 2 are left.")], ["Only one to the island", "Try B⁠–⁠D. It doesn’t touch the island. Which ones are odd now?"], ["None of them", "Take one away and count the odd vertices again."]]) : askD("They take one bridge away. Which one would make it possible?", [[ltr(nm, N.E[ei]), Yes(`${vL(R, N.E[ei].slice(0, 2))} are even now, and 2 odd ones are left.`)], [ltr(nm, N.E[eo]), `${nm[N.E[eo].slice(0, 2).find(v => v !== ev)]} becomes even, but ${nm[ev]} becomes odd. Still 4.`], ["Any of them", `Try one to ${nm[ev]}. How many odd ones are there now?`]]), w:[SENT(k ? "Take away any one bridge, and it can be done." : `Take away ${ltr(nm, N.E[ei])}, and it can be done.`, { gate:"take" })] });
    add("new", "Or build one", "All the old bridges are back.", { ask:k ? askD("They build one new bridge instead. Where should it go?", [["Between any two places", Yes("they are all odd, so two of them become even, and 2 are left.")], ["Only to the island", "Try B⁠–⁠C. Which ones are odd now?"], ["It won’t help", "Build one and count the odd vertices again."]]) : askD("They build one new bridge instead. Where should it go?", [[ltr(nm, gap), Yes(`${vL(R, gap)} become even, and 2 odd ones are left.`)], [ltr(nm, N.E[eo]), `${nm[ev]} was even. It becomes odd. Still 4.`], ["Between any two places", `Not to ${nm[ev]}: it is even now.`]]), w:[SENT(k ? "Build one between any two places, and it can be done." : `Build one more, ${ltr(nm, gap)}, and it can be done.`, { gate:"new" })] });
    if(set.what) add("circ", "And finish at home?", "Start with the bridges they have now. Every vertex would have to be even.", { ask:askD("How many new bridges would let you finish where you started?", [["2", Yes("each one makes two odd vertices even, and there are 4.")], ["1", "That leaves 2 odd vertices: a start and a different finish."], ["4", "One bridge changes two vertices."]]), w:[SENT(EUC)] });
    add("live", "Explore", "Take bridges away, build new ones, and walk.", liveD());
  }
  function stepsPl(add, q, R, set){
    const N = R.N, m = N.E.length, n = R.odd.length, own = !q.m, rm = R.rm, th = own ? "path" : rm ? "door" : "bridge", go = own ? "walked" : rm ? "used" : "crossed", pl = own ? "place" : rm ? "room" : "place", two = R.pc.c > 1, ev = [...Array(N.n).keys()].find(v => !R.odd.includes(v));
    if(!own) add("back", "Make it a network", rm ? "Outside is a vertex too." : "Land becomes dots. Bridges become lines.", { dur:2800, lin:.12, say:`${cap(wN(m))} ${th}s. Can every ${th} be ${go} once?` });
    add("odd", "Count the ends", `How many ${th}s are there at each ${pl}?`, { ask:askD("How many odd vertices are there?", oddAsk(n, N.n, n ? `${vL(R, R.odd)}.` : "every degree is even.")), w:[own && R.nm.some(x => x.length > 2) ? { sent:() => { const off = oddOff(); return R.nm.map((x, i) => `<span class="nw">${esc(x)} ${R.d[i] % 2 && !off ? od_(R.d[i]) : dg(R.d[i])}</span>`).join(", "); } } : DLD(R), DL(oddH(n), { gate:"odd" })] });
    add("can", "Can it be done?", "Say why, before you try it.", { ask:askD(`Can every ${th} be ${go} exactly once?`, two ? [["No: it isn’t connected", Yes("you can’t get from one piece to the other.")], ["Yes", "Start in one piece. How would you get to the other?"]] : canAsk(n)), w:[SENT(two ? "It isn’t connected, so it can’t be done." : n > 2 ? `${n} odd vertices: it can’t be done.` : n ? "2 odd vertices: there is an Eulerian trail." : "No odd vertices: there is an Eulerian circuit.", { gate:"can", ans:true })] });
    if(R.wk && n && ev != null) add("where", "Where to start", "It has to be the right place.", { ask:askD("Where do you have to start?", [[`${own ? "" : "At "}${orL(R.odd.map(v => vN(R, v)))}`, Yes("start at one of them, and you finish at the other.")], ev != null ? [`${own ? "" : "At "}${vN(R, ev)}`, `${vN(R, ev)} is even. Start there and you get stuck.`] : null, ["Anywhere", "That works when there are no odd vertices."]]) });
    if(R.wk) add("way", "One way", "There are other ways.", { dur:900 + 430 * m, lin:.08, say:routeSay(R, N, R.route), w:[SENT(n ? EUT : EUC)] });
    if(set.what && R.wk && n) add("circ", "And finish where you started?", "Every vertex would have to be even.", { ask:askD(`What change would let you finish where you started?`, [[`One more ${th} between ${vL(R, R.odd)}`, Yes("then every degree is even.")], N.n > 2 ? [`One more ${th} anywhere`, "Only the two odd ones need to change."] : [`Two more ${th}s`, "One changes the degree at both of its ends."], ["Nothing would", `Think about which vertices are odd: ${vL(R, R.odd)}.`]]), w:[SENT(EUC)] });
    if(!R.wk && !two && own) add("circ", "What would you change?", "A new path changes two places.", { ask:askD("Which new path would help?", (yes_ => ev == null ? [["One between any two places", Yes(`they are all odd. ${cap(yes_)}`)], [`Only one at ${vN(R, 0)}`, "Every place is odd. What would one between two of the others do?"], ["None would", "Each path between two odd places makes both of them even."]] : [[`One between two odd places, such as ${vL(R, R.odd.slice(0, 2))}`, Yes(yes_)], ["One between any two places", "If one of them is even now, it becomes odd."], ["None would", "Each path between two odd places makes both of them even."]])(n === 4 ? "both of them become even, and 2 odd ones are left." : `both of them become even. You would need ${wN((n - 2) / 2)} paths like that.`)) });
    add("live", "Explore", `Walk it, or change the ${th}s.`, liveD());
  }
  function stepsSw(add, q, R, set){
    const N = R.N, tw = N.E[R.tw], [a, b] = tw, o1 = N.E.find((e, i) => i !== R.tw && (e.includes(a) !== e.includes(b))), o2 = N.E.find((e, i) => i !== R.tw && !e.includes(a) && !e.includes(b)), D = LET[R.Z.dep], c1 = o1 && (R.odd.includes(o1[0]) ? o1 : [o1[1], o1[0]]);
    add("odd", "Count the ends", "A corner is a vertex. A street is an edge.", { ask:askD("How many odd corners are there?", oddAsk(2, N.n, `${vL(R, R.odd)}.`)), w:[DLD(R), DL(oddH(2), { gate:"odd" })] });
    add("can", "Every street, and home again", `The sweeper starts and finishes at the depot, ${D}.`, { ask:askD("Can it do every street just once, and get back?", [["No: 2 corners are odd", Yes(`it would have to start at ${LET[R.odd[0]]} and finish at ${LET[R.odd[1]]}.`)], ["Yes: there are only 2 odd corners", "That is enough for an Eulerian trail. But this one has to come back to where it started."], ["Yes: every street is joined up", "It is connected, but that isn’t enough. Which corners are odd?"]]), w:[SENT(EUC), SENT("That needs every vertex to be even.", { gate:"can" })] });
    add("twice", "One street twice", "Doing a street twice is like having a second edge.", { ask:askD("Which street should it do twice?", [[ltr(LET, tw), Yes(`${LET[a]} and ${LET[b]} were the odd ones. Now every corner is even.`)], c1 ? [ltr(LET, c1), `${LET[c1[0]]} becomes even, but ${LET[c1[1]]} becomes odd.`] : null, o2 ? [ltr(LET, o2), "Those two corners were even. Now they are odd too."] : null]), w:[SENT(`Sweep ${ltr(LET, tw)} twice, and every other street once.`, { gate:"twice", ans:true })] });
    add("way", "Off it goes", "The numbers show the order.", { dur:900 + 430 * R.N2.E.length, lin:.08, say:`From the depot at ${D}, along every street, and back to ${D}.` });
    if(set.what) add("real", "What did we leave out?", "The network keeps only the joins.", { ask:askD("What else would a real driver want to know?", [["How long each street is, and which ones are one-way", Yes("our network doesn’t show either of those.")], ["Which streets meet at each corner", "That is exactly what the network shows."], ["How many streets there are", "Count the edges."]]) });
    add("live", "Explore", "Walk it, or change the streets.", liveD());
  }

  /* =====================================================================
     THE BOARD
     ===================================================================== */
  function sceneRaw(k){ if(!S.q || !S.R || !ST[k]) return []; const sp = []; if(isS(k, "live") && !G.card){ scLive(sp, k); return sp; } if(ST[k].hands && !G.card){ scWalk(sp, k, idAt(k)); return sp; } ({ con:scCon, flood:scCon, must:scMust, nm:scNm, mw:scNm, tr:scTr, pr:scTr, mend:scTr, thru:scThru, dl:scDl, pc:scPc, kon:scKon, pl:scKon, sw:scSw }[S.q.kind])(sp, k); return sp; }
  /* room for the network, and above it for the walker */
  const room3 = k => { const b = insetB(roomK(k), Math.min(G.u * 2.6, roomK(k).w * .1), G.u * 2.6), d = S.q.tab > 1 ? G.u * 1.2 : 0; return { x:b.x, y:b.y + d, w:b.w, h:b.h - d }; }, TINT = ["#ccfbf1", "#fbcfe8", "#ddd6fe", "#fde68a", "#e2e8f0", "#bfdbfe", "#fed7aa", "#e9d5ff"], PCOL = [COL.tealD, "#be185d", "#6d28d9", "#a16207", "#475569", "#1d4ed8", "#c2410c", "#7e22ce"];
  const longN = nm => nm.some(x => String(x).length > 2);
  /* a network with its names: inside the vertices, or beside them if they are long. o as in netS, and deg(v) a number to write inside */
  function drawN(sp, key, N, P, nm, o){
    o = o || {}; if(!longN(nm)){ netS(sp, key, N, P, Object.assign({ nm:nm.map(esc2) }, o)); return; }
    const u = G.u, r = o.r || vR(), op = o.o == null ? 1 : o.o; netS(sp, key, N, P, Object.assign({}, o, { r, vf:v => o.vf && o.vf(v) || "#fff" })); const mid = P.reduce((s, p) => s + p[1], 0) / P.length;
    P.forEach((p, v) => { const fs = u * .92, t = esc2(nm[v]), w = txW(t, fs, "ui") / 2, dy = r + fs * 1.36, up = r + fs * .74, tp = p[1] < mid - 2; sp.push(txS(key + "m" + v, p[0], tp ? p[1] - up : p[1] + dy, t, { fs, cls:"ui", c:COL.ink, o:op, z:4, pri:8, alts:[{ x:p[0], y:tp ? p[1] + dy : p[1] - up }, { x:p[0] + r + w + fs * .4, y:p[1] + fs * .34 }, { x:p[0] - r - w - fs * .4, y:p[1] + fs * .34 }, { x:p[0] + w * .8, y:p[1] + dy }, { x:p[0] - w * .8, y:p[1] + dy }, { x:p[0] + w * .8, y:p[1] - up }, { x:p[0] - w * .8, y:p[1] - up }] })); });
  }
  const degT = (sp, key, N, P, o, t, od, r) => { if(o <= .003) return; degN(N).forEach((x, v) => { const f = t == null ? 1 : seg(t * N.n, v, v + .8); if(f > .003) tagS(sp, key + v, N, P, v, String(x), { r:(r || vR()) + G.u * .3, fs:G.u * 1.1, t:{ o:o * f, c:od && x % 2 ? COL.step : COL.times, fs:G.u * 1.1 } }); }); };
  /* the edges between u and v without edge i: another way round */
  function altE(N, i){ const [a, b] = N.E[i], M = N.E.map((e, j) => j === i ? null : e), from = { [a]:null }, Q_ = [a]; while(Q_.length){ const x = Q_.shift(); if(x === b) break; M.forEach((e, j) => { if(!e || e[0] !== x && e[1] !== x) return; const y = e[0] === x ? e[1] : e[0]; if(y in from) return; from[y] = j; Q_.push(y); }); } const L = []; let v = b; while(from[v] != null){ L.push(from[v]); v = farE(N, from[v], v); } return L; }

  /* ---------------- tab 1 ---------------- */
  function scCon(sp, k){
    const R = S.R, q = S.q, u = G.u, P = fitP(q.P, room3(k), 1.6), N = R.N, pc0 = R.pc.p, fl = q.kind === "flood", addE = q.add, addT = fl ? rvA(k, "add") : rvA(k, "fix");
    if(fl) N.E.forEach((e, i) => sp.push(plS("r" + i, edgeP(N, P, i), "#dbe3ec", { sw:u * .95, z:0, soft:true })));
    const br = isS(k, "br") ? rv(k, "br") : 0, wy = isS(k, "way"), cutI = br > 0 ? q.cut : -1, pcs = br > .4 ? piecesN(dropE(N, q.cut)).p : pc0, col = v => atS(k, "reach") || br > .4 || fl && br > .4 ? pcs[v] === pcs[0] ? 0 : 1 : -1, alt = wy ? altE(N, q.not[0]) : [];
    let lev = null; if(isS(k, "reach")){ lev = new Array(N.n).fill(-1); lev[0] = 0; const Q_ = [0]; while(Q_.length){ const x = Q_.shift(); inc(N, x).forEach(([, y]) => { if(lev[y] < 0){ lev[y] = lev[x] + 1; Q_.push(y); } }); } }
    const mx = lev ? Math.max(...lev) + 1 : 1, e = lev ? pg(k, "reach", .08, .92) * mx : 0, on = v => lev ? lev[v] >= 0 ? seg(e, lev[v] - .25, lev[v] + .05) : 0 : 1, joinT = addT > .5, c_ = v => { const c = joinT ? 0 : col(v); if(lev && lev[v] < 0) return -1; return c; };
    netS(sp, "n", N, P, { nm:LET, vf:v => { const c = c_(v); return c < 0 ? null : mix2("#ffffff", TINT[c], lev ? on(v) : 1); }, vc:v => { const c = c_(v); return c < 1 ? null : PCOL[c]; }, eo:i => i === cutI ? 1 - .9 * br : wy && i === q.not[0] ? .12 : 1, ec:i => alt.includes(i) ? COL.step : null, ew:i => alt.includes(i) ? 1.8 : 1 });
    if(lev) N.E.forEach((x, i) => { const [a, b] = x; if(lev[a] < 0) return; const s = lev[a] <= lev[b] ? a : b, f = seg(e, lev[s] + .02, lev[s] + .85); if(f > 0) sp.push(plS("c" + i, partP(fromE(N, P, i, s), 0, Math.max(.02, f)), COL.teal || COL.tealD, { sw:u * .34, z:1, soft:true })); });
    if(addT > .003 && addE){ const M = plusE(N, addE), L = edgeP(M, P, N.E.length); if(fl) sp.push(plS("ra", partP(L, 0, addT), "#dbe3ec", { sw:u * .95, z:0, soft:true })); sp.push(plS("na", partP(L, 0, Math.max(.02, addT)), COL.ans, { sw:u * .34, z:1, soft:true })); }
    if(cutI >= 0 && br > .3){ const m = midP(edgeP(N, P, cutI)), d = u * .5; sp.push(lnS("xa", [m[0] - d, m[1] - d], [m[0] + d, m[1] + d], COL.red, { sw:u * .26, z:4, o:br }), lnS("xb", [m[0] - d, m[1] + d], [m[0] + d, m[1] - d], COL.red, { sw:u * .26, z:4, o:br })); }
  }
  const rvA = (k, id) => IDX[id] == null || k < IDX[id] ? 0 : k > IDX[id] ? 1 : rv(k, id);
  function twoB(b){ const u = G.u, g = Math.min(u * 2.4, b.w * .07), c = u * 1.5, w = (b.w - g) / 2; return [{ x:b.x, y:b.y + c, w, h:b.h - c }, { x:b.x + w + g, y:b.y + c, w, h:b.h - c }]; }
  const in4 = B => insetB(B, Math.min(G.u * 1.3, B.w * .1), Math.min(G.u * 2, B.h * .14)), cap4 = (sp, key, B, t, o) => sp.push(txS(key, B.x + B.w / 2, B.y - G.u * .35, t, { fs:G.u * .9, cls:"ui", c:COL.muted, fix:true, own:true, o:o == null ? 1 : o }));
  const tintN = (sp, key, N, P, o) => { const p = piecesN(N).p; netS(sp, key, N, P, Object.assign({ nm:LET, vf:v => TINT[p[v]], vc:v => PCOL[p[v]] }, o || {})); };
  function scMust(sp, k){
    const R = S.R, Z = R.Z, b = room3(k), dots = { n:Z.n, E:[] }, P0 = fitP(ringQ(Z.n), b, 1.6); if(!atS(k, "ex")){ netS(sp, "d", dots, P0, { nm:LET }); return; }
    if(R.must){ const t = isS(k, "ex") ? rv(k, "ex") : 0, P = fitP(R.A.P, b, 1.6), h = Z.hot; netS(sp, "n", R.A.N, P, { nm:LET, vf:v => h.includes(v) ? mix2("#ffffff", "#ffedd5", t) : null, vc:v => h.includes(v) && t > .5 ? COL.step : null, ec:i => t > .5 && (S.q.id === "six3" ? R.A.N.E[i].slice(0, 2).includes(0) : R.A.N.E[i].slice(0, 2).every(v => h.includes(v))) ? COL.step : null, ew:i => t > .5 && (S.q.id === "six3" ? R.A.N.E[i].slice(0, 2).includes(0) : R.A.N.E[i].slice(0, 2).every(v => h.includes(v))) ? 1.7 : 1 }); return; }
    const f = pg(k, "oth"), [BA, BB] = twoB(insetB(roomK(k), G.u * .4, G.u * .2)), PO = fitP(R.B.P, b, 1.6), PL = fitP(R.B.P, in4(BA), 1.5), P = PO.map((p, i) => lerp2(p, PL[i], ease(f))); tintN(sp, "n", R.B.N, P);
    if(f > 0){ cap4(sp, "cA", BA, "Two pieces", f); cap4(sp, "cB", BB, "One piece", f); tintN(sp, "m", R.A.N, fitP(R.A.P, in4(BB), 1.5), { o:seg(f, .4, 1) }); }
  }

  /* ---------------- tab 2 ---------------- */
  function scNm(sp, k){
    const R = S.R, q = S.q, P = fitP(R.P, room3(k), 1.6), N = R.N, mw = q.kind === "mw", W = mw ? R.W : q.W; let t = 0, o = 1;
    if(mw) t = W ? isS(k, "one") ? pg(k, "one", .06, .96) * W.e.length : atS(k, "one") ? W.e.length : 0 : 0; else if(q.l === "med"){ t = rvA(k, "e2") > 0 ? W.e.length : 0; o = rvA(k, "e2"); } else t = pg(k, "go", .06, .96) * W.e.length;
    const w = R.w, e2 = !mw && isS(k, "e2") ? rv(k, "e2") : 0, v2 = !mw && isS(k, "v2") ? rv(k, "v2") : 0, cl = !mw && isS(k, "cl") ? rv(k, "cl") : 0;
    drawN(sp, "n", N, P, R.nm, { vf:v => v2 > .3 && w.V2.includes(v) ? "#ffedd5" : cl > .3 && (v === w.V[0] || v === w.V[w.n]) ? "#dcfce7" : null, vc:v => v2 > .3 && w.V2.includes(v) ? COL.step : cl > .3 && (v === w.V[0] || v === w.V[w.n]) ? COL.ans : null });
    if(W && (t > 0 || atS(k, "go") && q.l !== "med")) walkS(sp, "w", N, P, W, t, { o, disc:longN(R.nm), pin:isS(k, "go") || isS(k, "one") || cl > 0 });
    if(e2 > .3 && w.E2.length){ const L = edgeP(N, P, w.E2[0]); sp.push(plS("hl", L, "#fdba74", { sw:G.u * 1.1, z:0, o:e2 * .7, soft:true })); }
  }

  /* ---------------- tab 3 ---------------- */
  function gal(sp, k, t){
    const b = insetB(roomK(k), G.u * .6, G.u * .4), cols = b.w > b.h * .9 ? 3 : 2, rows = 6 / cols, cw = b.w / cols, ch = b.h / rows, u = G.u;
    GAL.forEach((id, i) => {
      const { N, P } = shN(id), x = b.x + (i % cols) * cw, y = b.y + Math.floor(i / cols) * ch, bx = { x:x + u * 1.1, y:y + u * 1, w:cw - u * 2.2, h:ch - u * 3.3 }, Q_ = fitP(P, bx, 1.35), ok = !!walkN(N), f = seg(t * 6, i * .5, i * .5 + 1.5), r = Math.max(4, u * .3), lb = `${i + 1}. ${ok ? "Can" : "Can’t"}`;
      netS(sp, "g" + i, N, Q_, { r, o:f }); oddN(N).forEach(v => sp.push({ t:"cir", k:"g" + i + "o" + v, x:Q_[v][0], y:Q_[v][1], r:r + u * .34, c:COL.step, sw:u * .2, o:f, z:2 })); sp.push(txS("g" + i + "t", x + cw / 2, y + ch - u * .7, lb, { fs:u * .95, cls:"ui", c:ok ? COL.ans : COL.red, fix:true, own:true, o:f }));
    });
  }
  function scTr(sp, k){
    const R = S.R, q = S.q, md = q.kind === "mend", u = G.u; if(isS(k, "gal")){ gal(sp, k, pg(k, "gal", .1, 1)); return; }
    const P = fitP(R.P, room3(k), 1.6), N0 = R.N, tr = q.kind === "tr", aT = md ? isS(k, "add") ? rv(k, "add") : IDX.add != null && k > IDX.add ? 1 : 0 : 0, cT = md && isS(k, "circ") ? rv(k, "circ") : 0, N = md && k > IDX.add ? R.N2 : N0, W = R.route || R.best, m = W ? W.e.length : 0;
    const way = isS(k, "way") ? pg(k, "way", .05, .97) * m : isS(k, "sf") ? m : 0, dO = G.card ? 0 : tr ? atS(k, "odd") ? 1 : 0 : !atS(k, "odd") ? 0 : isS(k, "odd") ? rv(k, "odd") : 1, oN = md && k > IDX.add ? R.N2 : N0;
    drawN(sp, "n", N, P, R.nm, { ec:i => md && i === N0.E.length && k > IDX.add ? COL.ans : null, ew:i => md && i === N0.E.length ? 1.7 : 1 });
    if(aT > .003 && k === IDX.add) sp.push(plS("na", partP(edgeP(R.N2, P, N0.E.length), 0, Math.max(.02, aT)), COL.ans, { sw:u * .32, z:1, soft:true }));
    const N3 = cT > .003 ? plusE(R.N2, R.odd2) : null; if(N3) sp.push(plS("nb", partP(edgeP(N3, P, R.N2.E.length), 0, Math.max(.02, cT)), COL.ans, { sw:u * .32, z:1, soft:true }));
    if(isS(k, "way") || isS(k, "sf")){ walkS(sp, "w", N, P, W, way, { disc:longN(R.nm), pin:isS(k, "way") }); }
    if(dO > .003 && !isS(k, "way")){ const M = aT > .5 && k === IDX.add ? R.N2 : N3 && cT > .5 ? N3 : oN; degT(sp, "dg", M, P, dO, tr && isS(k, "odd") ? pg(k, "odd") : null, isS(k, "odd") ? rv(k, "odd") > .4 : true); oddS(sp, "or", M, P, isS(k, "odd") ? rv(k, "odd") : 1); }
  }

  /* ---------------- tab 4 ---------------- */
  /* every time the walk is at vertex v: the edge it comes in on and the edge it goes out on */
  const visits = (N, W, v) => { const V = vsW(N, W), L = []; V.forEach((x, j) => { if(x === v) L.push([j ? W.e[j - 1] : null, j < W.e.length ? W.e[j] : null]); }); return L; };
  const VC = [COL.step, COL.times, COL.tealD];
  function endP(sp, key, N, P, W, v, t, o){
    const L = endsAt(N, P, v), u = G.u, put = []; let c = 0; visits(N, W, v).forEach(([a, b], j) => [[a, a == null ? "" : b == null ? "finish" : "in"], [b, b == null ? "" : a == null ? "start" : "out"]].forEach(([e, w]) => {
      if(e == null) return; const z = L.find(y => y.i === e), f = seg(t, c, c + .9); c++; if(f <= .003) return; const fs = Math.max(10.5, u * .74), half = txW(w, fs, "ui") / 2 + fs * .45, col = w === "start" || w === "finish" ? COL.ans : VC[j % 3], d = dist(z.p, P[v]) || 1, at = x => [P[v][0] + (z.p[0] - P[v][0]) * x / d, P[v][1] + (z.p[1] - P[v][1]) * x / d]; let x = d + half * .5, q = at(x); while(x < d + fs * 5 && put.some(a => Math.abs(a[0] - q[0]) < a[2] + half && Math.abs(a[1] - q[1]) < fs * 1.35)) q = at(x += fs * .3); put.push([q[0], q[1], half]);
      sp.push(plS(key + "s" + e, partP(fromE(N, P, e, v), 0, .3), col, { sw:u * .4, z:1, o:f, soft:true }), txS(key + "t" + e, q[0], q[1] + fs * .34, w, { fs, cls:"ui", c:"#ffffff", bg:col, bc:"#fff", o:f, z:4, fix:true, own:true, halo:false }));
    }));
  }
  function scThru(sp, k){
    const R = S.R, u = G.u, P = fitP(R.P, room3(k), 1.6), N = R.N, W = R.route, V = vsW(N, W), v = R.v, o = R.o, s = R.odd[0], k1 = V.indexOf(v), hot = isS(k, "pass") || isS(k, "ev") ? [v] : isS(k, "od") ? [o] : atS(k, "mx") ? [s, o] : [];
    netS(sp, "n", N, P, { nm:LET, vf:x => hot.includes(x) ? "#fef3c7" : null });
    if(isS(k, "pass")){ const t = pg(k, "pass", .05, .97) * (k1 + 1); walkS(sp, "w", N, P, W, t, { nums:false }); endP(sp, "e", N, P, W, v, clamp((t - k1 + .5) * 2, 0, 2)); return; }
    if(isS(k, "ev")) endP(sp, "e", N, P, W, v, Math.max(2, rv(k, "ev") * 4)); if(isS(k, "od")) endP(sp, "e", N, P, W, o, Math.max(2, rv(k, "od") * 3.9)); if(atS(k, "mx")){ endP(sp, "e", N, P, W, s, 9); endP(sp, "f", N, P, W, o, 9); }
  }
  /* the degrees with nothing drawn: a row of vertices with their ends */
  function dotsD(sp, key, d, b, t, o){
    const n = d.length, u = G.u, per = b.w / n < u * 4.4 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / per), P = d.map((x, i) => { const r = Math.floor(i / per), c = i % per, m = r === rows - 1 ? n - per * (rows - 1) : per; return [b.x + b.w * (c + .5 + (per - m) / 2) / per, b.y + b.h * (rows === 1 ? .5 : r ? .76 : .26)]; }), r = Math.min(vR() * 1.9, b.w / per * .24, b.h / rows * .2);
    d.forEach((x, i) => { for(let j = 0; j < x; j++){ const a = -Math.PI / 2 + j * 2 * Math.PI / x; sp.push(lnS(key + "l" + i + "_" + j, P[i], [P[i][0] + r * 1.85 * Math.cos(a), P[i][1] + r * 1.85 * Math.sin(a)], COL.line, { sw:Math.max(2.6, u * .19), z:1, o })); } if(x % 2 && t > .003) sp.push({ t:"cir", k:key + "r" + i, x:P[i][0], y:P[i][1], r:r + u * .3 * t, c:COL.step, sw:u * .24, o:t * (o == null ? 1 : o), z:3 }); });
    netS(sp, key, { n, E:[] }, P, { nm:d.map(String), r, nc:v => t > .5 && d[v] % 2 ? COL.step : COL.times, o });
  }
  function scDl(sp, k){
    const R = S.R, q = S.q, b = room3(k); if(!atS(k, "way")){ dotsD(sp, "q", q.d, b, G.card ? 0 : isS(k, "odd") ? rv(k, "odd") : atS(k, "odd") ? 1 : 0); return; }
    const P = fitP(R.P, b, 1.6), W = R.route || R.best; netS(sp, "n", R.N, P, { nm:LET }); oddS(sp, "or", R.N, P, 1); walkS(sp, "w", R.N, P, W, pg(k, "way", .08, .97) * W.e.length, {});
  }
  function scPc(sp, k){
    const R = S.R, b = room3(k); if(!atS(k, "two")){ dotsD(sp, "q", R.d, b, G.card ? 0 : 1); return; }
    const [BA, BB] = twoB(insetB(roomK(k), G.u * .4, G.u * .2)); cap4(sp, "cA", BA, "One piece"); cap4(sp, "cB", BB, "Two pieces"); [[R.A, BA, "n"], [R.B, BB, "m"]].forEach(([z, B, key]) => { const P = fitP(z.P, in4(B), 1.4); tintN(sp, key, z.N, P); oddS(sp, key + "o", z.N, P, 1); });
  }

  /* ---------------- tab 5 ---------------- */
  /* where the vertices of a map go, once it is a network; and a new edge that keeps clear of the others */
  function konP(k){ const R = S.R, u = G.u, b = roomK(k); if(!R.M) { const z = insetB(b, Math.min(u * 4.4, b.w * .16), u * 3); return { P:fitP(S.q.P, { x:z.x, y:z.y + u * .8, w:z.w, h:z.h - u * .8 }, 1.7), r:vR() }; } const F = mapF(insetB(b, u * 1.4, u * 1.4)); return { F, P:dotP(F, R.M), r:dotR(F) }; }
  const NEWE = { kon:[[1, 2, .4]], three:[[0, 4, .34]] }, NEW2 = { kon:[[1, 2, .4], [0, 3]], three:[[0, 1], [3, 4]] };
  function scKon(sp, k){
    const R = S.R, q = S.q, u = G.u, { F, P, r } = konP(k), N = R.N, own = !R.M;
    if(R.M && (G.card || k <= IDX.back)){ mapS(sp, "m", F, R.M, G.card || k < IDX.back ? 0 : ease(pg(k, "back", .12, .92)), {}); return; }
    const tk = isS(k, "take") ? rv(k, "take") : 0, nw = isS(k, "new") ? rv(k, "new") : 0, cc = isS(k, "circ") ? rv(k, "circ") : 0, ti = q.m === "kon" ? 5 : q.m === "three" ? 0 : -1, od = isS(k, "odd") ? rv(k, "odd") : atS(k, "odd") ? 1 : 0;
    const ex = q.kind === "kon" ? nw > 0 ? NEWE[q.m] : cc > 0 ? NEW2[q.m] : [] : cc > 0 && R.wk ? [R.odd.slice(0, 2)] : [], M = tk > .5 ? dropE(N, ti) : ex.length && Math.max(nw, cc) > .5 ? { n:N.n, E:N.E.concat(ex) } : N, W = R.route, way = isS(k, "way") ? pg(k, "way", .05, .97) * W.e.length : 0;
    drawN(sp, "n", N, P, R.nm, { r, eo:i => i === ti && tk > 0 ? 1 - .88 * tk : 1 });
    ex.forEach((e, j) => { const Z = { n:N.n, E:N.E.concat(ex) }; sp.push(plS("nx" + j, partP(edgeP(Z, P, N.E.length + j), 0, Math.max(.02, Math.max(nw, cc))), COL.ans, { sw:u * .34, z:1, soft:true })); });
    if(tk > .3){ const m = midP(edgeP(N, P, ti)), d = u * .5; sp.push(lnS("xa", [m[0] - d, m[1] - d], [m[0] + d, m[1] + d], COL.red, { sw:u * .26, z:4, o:tk }), lnS("xb", [m[0] - d, m[1] + d], [m[0] + d, m[1] - d], COL.red, { sw:u * .26, z:4, o:tk })); }
    if(isS(k, "way")) walkS(sp, "w", N, P, W, way, { r, disc:longN(R.nm) }); else if(!G.card){ degIn(sp, k, M, P, R, own, od, r); }
  }
  function degIn(sp, k, M, P, R, own, od, r){ if(longN(R.nm)){ degN(M).forEach((x, v) => sp.push(txS("dn" + v, P[v][0], P[v][1] + r * .4, String(x), { fs:r * 1.16, cls:"ui", c:od > .5 && x % 2 ? COL.step : COL.times, fix:true, halo:false, own:true, z:4 }))); } else degT(sp, "dg", M, P, 1, isS(k, "odd") ? pg(k, "odd") : null, od > .4, r); oddS(sp, "or", M, P, od, { r }); }
  function scSw(sp, k){
    const R = S.R, u = G.u, P = fitP(R.P, room3(k), 1.7), N = R.N, tw = isS(k, "twice") ? rv(k, "twice") : IDX.twice != null && k > IDX.twice ? 1 : 0, M = tw > .5 ? R.N2 : N, D = R.Z.dep, od = isS(k, "odd") ? rv(k, "odd") : atS(k, "odd") ? 1 : 0;
    const Nd = k > IDX.twice && !G.card ? R.N2 : N; N.E.forEach((e, i) => { sp.push(plS("r" + i, edgeP(N, P, i), "#dbe3ec", { sw:u * 1.5, z:0, soft:true })); });
    netS(sp, "n", Nd, P, { nm:LET, vf:v => v === D ? "#dcfce7" : null, ec:i => i === N.E.length ? COL.ans : null, ew:i => i === N.E.length ? 1.6 : 1 }); if(tw > .003 && Nd === N) sp.push(plS("na", partP(edgeP(R.N2, P, N.E.length), 0, Math.max(.02, tw)), COL.ans, { sw:u * .32, z:1, soft:true }));
    const p = P[D], c = P.reduce((s, z) => s + z[1], 0) / P.length, up = p[1] < c - 2 || Math.abs(p[1] - c) < 2, dy = up ? -vR() - u * .55 : vR() + u * 1.25; if(!atS(k, "way") || G.card) sp.push(txS("dep", p[0], p[1] + dy - (od > .1 ? 0 : 0), "depot", { fs:u * .86, cls:"ui", c:"#166534", z:4, pri:9, alts:[{ x:p[0], y:p[1] + vR() + u * 1.25 }, { x:p[0] + u * 2.4, y:p[1] - vR() - u * .2 }, { x:p[0] - u * 2.4, y:p[1] - vR() - u * .2 }, { x:p[0] + u * 2.4, y:p[1] + vR() + u * .9 }, { x:p[0] - u * 2.4, y:p[1] + vR() + u * .9 }] }));
    if(isS(k, "way")) walkS(sp, "w", R.N2, P, R.route, pg(k, "way", .05, .97) * R.route.e.length, {}); else if(!G.card){ degT(sp, "dg", M, P, 1, isS(k, "odd") ? pg(k, "odd") : null, od > .4); oddS(sp, "or", M, P, od); }
  }

  /* ---------------- walking, and making a network ---------------- */
  const netRoom = k => { const q = S.q; if(q.tab !== 5) return room3(k); const z = insetB(roomK(k), longN(S.R.nm) ? Math.min(G.u * 4.4, roomK(k).w * .16) : G.u * 2.4, G.u * 2.8); return { x:z.x, y:z.y + G.u * .9, w:z.w, h:z.h - G.u * .9 }; }, TOP = 1.6;
  function scWalk(sp, k, id){
    const Z = netOf(id), P = fitP(Z.P, netRoom(k), TOP), w = wOf(id), D = S.drag && S.drag.ink ? S.drag : null; G.bd = { P, N:Z.N, id }; const nmd = nameW(Z.N, w), done = S.q.tab !== 2 && nmd.full;
    drawN(sp, "n", Z.N, P, Z.nm, { vc:v => w.s != null && v === nmd.V[nmd.n] ? COL.times : null, vf:v => w.s != null && v === nmd.V[nmd.n] ? "#ede9fe" : null });
    const L = needLive(), t = w.mv ? w.e.length - 1 + (L.t == null ? 1 : L.t) : w.e.length; walkS(sp, "w", Z.N, P, w, t, { c:done ? COL.ans : COL.step, pin:!D, disc:longN(Z.nm) });
    if(D && D.e != null){ sp.push(plS("ink", partP(fromE(Z.N, P, D.e, D.at), 0, clamp(D.t, .01, 1)), COL.times, { sw:G.u * .36, z:2, soft:true })); }
    if(S.q.tab === 5 && !longN(Z.nm)) degT(sp, "dg", Z.N, P, 1, null, true);
  }
  function scLive(sp, k){
    const L = needLive(), t = S.q.tab; if(t === 2 || t === 3 || t === 5 && L.mode !== "c"){ scWalk(sp, k, "live"); if(t === 5) oddS(sp, "or", netOf("live").N, G.bd.P, 1); return; }
    const B = bOf("live"), N = B.N, P = fitP(B.P, netRoom(k), TOP), dr = S.drag && S.drag.v != null && !B.mv ? S.drag : null, p = piecesN(N).p, odd = t !== 1, lg = longN(B.nm); G.bd = { P, N, id:"live" };
    if(dr && dr.moved) sp.push(lnS("bl", P[dr.v], dr.p, COL.times, { sw:G.u * .22, z:1, dash:"7 6" }));
    drawN(sp, "n", N, P, B.nm, { vc:v => B.sel === v || dr && dr.v === v ? COL.times : t === 1 ? PCOL[p[v]] : null, vf:v => B.sel === v ? "#ede9fe" : t === 1 ? TINT[p[v]] : null });
    if(B.sel != null && P[B.sel]) sp.push({ t:"cir", k:"br", x:P[B.sel][0], y:P[B.sel][1], r:vR() + G.u * .62, c:COL.times, sw:G.u * .22, o:1, z:2 });
    if(B.show) walkS(sp, "w", N, P, B.show, L.t * B.show.e.length, { disc:longN(B.nm) }); else if(odd){ if(lg) degIn(sp, k, N, P, { nm:B.nm }, true, 1, vR()); else { degT(sp, "dg", N, P, 1, null, true); oddS(sp, "or", N, P, 1); } }
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), task = h => `<div class="taskL">${h}</div>`;
    if(K === "con") return { t:"In one piece?", s:"Can you get everywhere?", slot:"", fig:fig(430, 240, 13), note:"Start at A. Which vertices can you get to?" };
    if(K === "flood") return { t:"After the flood", s:"Seven made-up towns and their roads", slot:"", fig:fig(470, 240, 13), note:"One road is under water. Which one would matter most?" };
    if(K === "must") return { t:"Does it have to be?", s:"In one piece, or not?", slot:task(R.Z.h), note:`${SIMP} Must it be connected?` };
    if(K === "nm") return { t:"What kind of walk?", s:q.l === "med" ? "Only the letters" : "Three questions", slot:q.l === "med" ? task(seqH(R, R.w.V)) : "", fig:fig(430, 230, 13), note:q.l === "med" ? "Follow the letters with your finger. What is a walk like this called?" : "Edge twice? Vertex twice? Back to the start?" };
    if(K === "mw") return { t:"Make a walk", s:"Is there one?", slot:task(R.T.h), fig:fig(400, 200, 13), note:"There may be more than one answer, or none at all." };
    if(K === "tr") return { t:"Don’t lift your pen", s:"Every line once", slot:"", fig:fig(400, 250, 13), note:"Can you trace it without lifting your pen, and without going over a line twice?" };
    if(K === "pr") return { t:"Can it be traced?", s:"Say so before you try", slot:"", fig:fig(430, 250, 13), note:"Every edge exactly once. Don’t trace it: count." };
    if(K === "mend") return { t:"One more edge", s:"Make it possible", slot:"", fig:fig(430, 250, 13), note:"This one can’t be traced. Add one edge so that it can." };
    if(K === "thru") return { t:"Why?", s:"What happens at a vertex", slot:"", fig:fig(430, 240, 13), note:"Every time you go through a vertex you come in, and you go out." };
    if(K === "dl") return { t:"Only the degrees", s:"A connected network", slot:task(`${cap(wN(q.d.length))} vertices with degrees ${listAnd(q.d.map(String))}`), note:"Can every edge be used exactly once? You don’t need to draw it." };
    if(K === "pc") return { t:"Is that enough?", s:"Only the degrees", slot:task(`${cap(wN(R.d.length))} vertices with degrees ${listAnd(R.d.map(String))}`), note:"Can every edge be used exactly once?" };
    if(K === "kon") return q.m === "kon" ? { t:"The seven bridges", s:"Königsberg, settled", slot:"", fig:fig(430, 268, 12), note:"Can you cross every bridge once, and none of them twice? This time, prove it." } : { t:R.M.nm, s:"A made-up town", slot:"", fig:fig(430, 268, 12), note:"Can you cross every bridge once? If not, what would you change?" };
    if(K === "sw") return { t:"The street sweeper", s:"A made-up suburb", slot:"", fig:fig(450, 240, 13), note:`Sweep every street, and get back to the depot at ${LET[R.Z.dep]}.` };
    if(!R.M) return { t:"Your own place", s:"Every path once", slot:"", fig:fig(470, 250, 12), note:"Can you walk every path once, and none of them twice?" };
    return { t:R.M.nm, s:R.rm ? "A made-up house" : "A made-up town", slot:"", fig:fig(430, 268, 12), note:`Can you ${R.rm ? "go through every door" : "cross every bridge"} once, and none of them twice? Where would you start?` };
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = { key:qKey, t:1, w:{}, b:{}, mode:"w", T:null, sh:0 }; return S.live; }
  const endOn = () => liveOn(), nowId = () => curId() === "live" ? "live" : curId(), th5 = () => S.q.kind === "sw" ? "street" : S.R.M ? S.R.rm ? "door" : "bridge" : "path";
  function bOf(id){
    const L = needLive(); if(L.b[id]) return L.b[id]; const R = S.R, P = R.M ? R.M.land.map(z => [z.dot[0] / 100, z.dot[1] / 62]) : R.P; return L.b[id] = mkB(cpN(R.N), P.map(p => p.slice()), R.nm);
  }
  const netOf = id => id === "live" ? bOf("live") : { N:S.R.N, P:S.R.P, nm:S.R.nm }, wOf = id => { const L = needLive(); return L.w[id] || (L.w[id] = { s:null, e:[], msg:"", best:0 }); };
  const rep = () => S.q.tab === 2, atW = (N, w) => { const V = vsW(N, w); return V[V.length - 1]; }, useE = (N, w, at) => inc(N, at).filter(([i, , s], j, A) => (rep() || !w.e.includes(i)) && A.findIndex(z => z[0] === i) === j);
  /* a move that is still going is finished first, and then the press counts */
  function settleW(){ const L = needLive(); if(S.go){ L.t = 1; S.go = null; } Object.values(L.w).forEach(w => { w.mv = w.play = false; }); }
  function goW(w, N, e, quick){ w.e.push(e); w.msg = ""; w.best = Math.max(w.best, w.e.length); if(quick) return; const L = needLive(); w.mv = true; L.t = 0; goLive({ t:1 }, 420, () => { w.mv = false; }); }
  const WMAX = 14;
  function tapW(p){
    settleW(); const id = nowId(), w = wOf(id), { P, N } = G.bd, nm = netOf(id).nm, v = vHit(P, p), th = S.q.tab === 5 ? th5() : "edge"; let e = v == null ? nearE(N, P, p, 15) : null;
    if(w.s == null){ if(v != null){ w.s = v; w.msg = ""; return true; } if(e != null){ w.msg = "Click a vertex to start from."; return true; } return false; }
    if(rep() && w.e.length >= WMAX){ w.msg = "That is a long walk. Start again."; return true; }
    const at = atW(N, w), a = esc(nm[at]);
    if(v != null){ const L = useE(N, w, at).filter(z => z[1] === v); if(L.length){ goW(w, N, L[0][0]); return true; } if(v === at) return false; const b = esc(nm[v]); w.msg = joined(N, at, v) ? `You’ve already used the ${th} from ${a} to ${b}.` : `There is no ${th} from ${a} to ${b}.`; if(!w.e.length && !joined(N, at, v)){ w.s = v; w.msg = ""; } return true; }
    if(e != null){ if(!N.E[e].slice(0, 2).includes(at)) w.msg = `That ${th} isn’t at ${a}, where you are.`; else if(!rep() && w.e.includes(e)) w.msg = `You’ve already used that ${th}.`; else goW(w, N, e); return true; }
    return false;
  }
  function inkMove(p){
    const D = S.drag, w = wOf(nowId()), { P, N } = G.bd, lim = Math.max(44, G.u * 3), U = useE(N, w, D.at).filter(z => z[1] !== D.at).map(z => z[0]), far_ = v => Math.max(vR() * 1.45, 25);
    if(rep() && w.e.length >= WMAX) return; if(dist(p, D.from) > 6) D.moved = true; const M = {}; inc(N, D.at).map(z => z[0]).filter(i => N.E[i][0] !== N.E[i][1]).forEach(i => { const [t, d] = inkE(N, P, D.at, i, p); D.wr[i] = Math.max(D.wr[i] || 0, d); M[i] = t; });
    const best = U.filter(i => D.wr[i] < lim).sort((a, b) => D.wr[a] - D.wr[b])[0]; D.e = best == null ? null : best; D.t = best == null ? 0 : M[best];
    if(best != null){ const f = farE(N, best, D.at); if(dist(p, P[f]) < far_(f) && M[best] > .62){ goW(w, N, best, true); D.at = f; D.wr = {}; D.e = null; } return; }
    const used = Object.keys(M).map(Number).filter(i => !U.includes(i) && D.wr[i] < lim)[0]; if(used != null && M[used] > .3) w.msg = `You’ve already used that ${S.q.tab === 5 ? th5() : "edge"}.`;
  }

  /* ---------------- the cards ---------------- */
  const pick1 = (act, L, cur) => `<div class="ovBtns bsB">${L.map(([v, h]) => tog(act, v === cur, `<span>${h}</span>`).replace(`data-act="${act}"`, `data-act="${act}" data-v="${v}"`)).join("")}</div>`;
  const tagsN = w => `<div class="nmTags">${NMS.map(n => `<span class="${w.all.includes(n) ? w.best === n ? "on best" : "on" : ""}">${cap(n)}</span>`).join("")}</div>`;
  const chalH = (T, ok) => T ? `<div class="chal${ok ? " done" : ""}">${ok ? "Done ✓" : T.h}</div>` : "", chalB = (T, ok) => chip("chal", 1, T ? ok ? "Another one" : "Skip this one" : "Give me a challenge", T && ok ? " go" : "") + (T ? chip("chal", 0, "Stop") : "");
  function walkCard(id){
    const Z = netOf(id), N = Z.N, w = wOf(id), nm = i => esc(Z.nm[i]), x = nameW(N, w), m = N.E.length, t = S.q.tab, at = w.s == null ? null : x.V[x.n], th = t === 5 ? th5() : "edge", L = at == null ? [] : useE(N, w, at), L_ = needLive(), T = id === "live" ? L_.T : id === "make" ? S.R.T : null, busy = w.play;
    const pal = at == null ? `<div class="goL"><small>Start at</small>${[...Array(N.n).keys()].map(i => chip("st", i, nm(i))).join("")}</div>` : L.length && !x.full && !busy ? `<div class="goL"><small>Go to</small>${L.map(([i, v]) => chip("go", i, nm(v))).join("")}</div>` : "";
    const btn = `<div class="ovBtns">${chip("undo", 1, "Undo", "", w.s == null || busy)}${chip("again", 1, "Start again", "", w.s == null || busy)}${id === "live" && t === 3 ? chip("shape", 1, "Another shape") + chip("show", 1, "Show me", "", !walkN(N) || busy) : ""}${id === "live" && t === 2 ? chip("shape", 1, "Another network") : ""}</div>`;
    if(t === 2){
      const ok = !!T && x.n > 0 && T.ok(x), say = w.msg ? vsay(w.msg, "ask") : at == null ? vsay("Where will you start?", "ask") : "", q3 = x.n ? `<div class="q3"><span>Edge twice? <b>${x.E2.length ? "Yes" : "No"}</b></span><span>Vertex twice? <b>${x.V2.length ? "Yes" : "No"}</b></span><span>Back to the start? <b>${x.cl ? "Yes" : "No"}</b></span></div>` : "";
      const c2 = L_.cant && id === "make" ? vsay(S.R.T.no ? "You’re right. Now, why not?" : "It can be done. Keep going.", S.R.T.no ? "good" : "bad") : "";
      return `${id === "make" ? `<div class="taskL">${T.h}</div>` : chalH(T, ok)}${id === "make" && ok ? vsay("Yes, that is one!", "good") : ""}${x.V.length ? `<div class="seqL">${x.V.map(nm).join(", ")}</div>` : ""}${say}${q3}${x.n ? tagsN(x) : ""}${c2}${pal}${btn}<div class="ovBtns">${id === "make" ? ok ? "" : chip("cant", 1, "It can’t be done") : chalB(T, ok)}</div>`;
    }
    const stuck = at != null && !L.length && !x.full, big = `<div class="bigN">${busy ? m : x.n} of ${m}<small>${th}s</small></div>`;
    const say = busy ? vsay("Here is one way.", "ask") : w.msg ? vsay(w.msg, "ask") : at == null ? vsay("Where will you start?", "ask") : x.full ? vsay(x.cl ? `Every ${th} once, and back at ${nm(at)}: an Eulerian circuit!` : `Every ${th} once: an Eulerian trail!`, "good") : stuck ? vsay(`Stuck at ${nm(at)}. Every ${th} there has been used.`, "bad") : vsay(x.n ? `You are at ${nm(at)}.` : `Start at ${nm(at)}.`, "ask");
    return `${t === 5 && id === "live" ? pick1("mode", [["w", "Walk it"], ["c", `Change the ${th}s`]], L_.mode) : ""}${big}${say}${pal}${w.best > x.n && !busy ? `<div class="tryL">Best so far: ${w.best}</div>` : ""}${btn}`;
  }
  const oddW = (N, nm) => { const o = oddN(N), c = piecesN({ n:N.n, E:N.E }), d = degN(N), used = [...d.keys()].filter(v => d[v]), one = new Set(used.map(v => c.p[v])).size <= 1; return { n:o.length, one, wk:N.E.length ? walkN(N) : "", L:o.map(v => esc(nm[v])) }; };
  const T1 = [n => ({ h:"Make it fall into 3 pieces.", chk:N => piecesN(N).c === 3 }), () => ({ h:"Make it connected, with as few edges as you can.", chk:N => piecesN(N).c === 1 && N.E.length === N.n - 1 }), () => ({ h:"Make a network where taking out any one edge leaves one piece.", chk:N => N.E.length > 2 && piecesN(N).c === 1 && !cutE(N).length }), () => ({ h:"Make 2 pieces with no vertex on its own.", chk:N => piecesN(N).c === 2 && degN(N).every(x => x) })];
  const T4 = [() => ({ h:"Make one with exactly 4 odd vertices.", min:4, chk:N => oddN(N).length === 4 }), () => ({ h:"Make one with an Eulerian circuit, and 6 edges or more.", chk:N => walkN(N) === "circuit" && N.E.length >= 6 && degN(N).every(x => x) }), (B) => { const v = rnd(0, B.N.n - 1); return { h:`Make an Eulerian trail that has to start or finish at ${esc(B.nm[v])}.`, chk:N => walkN(N) === "trail" && oddN(N).includes(v) }; }, () => ({ h:"Make every degree even, but with no Eulerian circuit.", chk:N => N.E.length > 0 && degN(N).every(x => x && x % 2 === 0) && !walkN(N) })];
  function buildCard(){
    const L = needLive(), B = bOf("live"), N = B.N, t = S.q.tab, m = N.E.length, nm = i => esc(B.nm[i] || LET[i]), pc = piecesN(N), T = L.T, ok = !!T && T.chk(N), th = t === 5 ? th5() : S.q.kind === "flood" ? "road" : "edge", o = oddW(N, B.nm), busy = !!B.show;
    const head = t === 1 ? `<div class="bigN">${pc.c}<small>${pc.c === 1 ? "piece" : "pieces"}</small></div>${vsay(pc.c === 1 ? `Connected. ${cutE(N).length ? `${cap(wN(cutE(N).length))} ${cutE(N).length === 1 ? `${th} is` : `${th}s are`} the only way across.` : `Any one ${th} can go, and it stays connected.`}` : "Not connected. Each piece has its own colour.", pc.c === 1 ? "good" : "bad")}`
      : `<div class="bigN">${o.n}<small>odd ${o.n === 1 ? "vertex" : "vertices"}</small></div>${vsay(!m ? `No ${th}s yet.` : busy ? "Here is one way." : o.wk === "circuit" ? `Every ${th} once, and back to the start: yes. Start anywhere${degN(N).some(x => !x) ? ` that has ${th === "edge" ? "an" : "a"} ${th}` : ""}.` : o.wk ? `Every ${th} once: yes. Start at ${orL(o.L)}.` : !o.one ? `No: it isn’t connected.` : `No: only 2 can be the start and the finish.`, o.wk ? "good" : "bad")}`;
    const pal = B.mv ? vsay("Drag the dots to tidy it up.", "ask") : `<div class="goL"><small>${B.sel == null ? B.rm ? "Take out" : t === 5 ? "Build" : "Join" : `${nm(B.sel)} to`}</small>${[...Array(N.n).keys()].map(i => chip("vx", i, nm(i), i === B.sel ? " on" : "")).join("")}</div>`;
    return `${t === 5 ? pick1("mode", [["w", "Walk it"], ["c", `Change the ${th}s`]], L.mode) : ""}${chalH(T, ok)}${head}${B.say ? vsay(B.say, "bad") : ""}${pal}<div class="ovBtns">${tog("rmB", !!B.rm, `Take out`)}${t === 5 ? "" : tog("mvB", B.mv, "Move dots")}${chip("undoB", 1, "Undo", "", !B.hist.length)}${chip("back", 1, "Put it back", "", !B.hist.length)}${t === 5 ? "" : chip("dot", -1, "− dot", "", N.n <= 3) + chip("dot", 1, "+ dot", "", N.n >= 8)}${t === 1 ? "" : chip("showB", 1, "Show me", "", !o.wk || busy)}</div>${t === 5 ? "" : `<div class="ovBtns">${chalB(T, ok)}</div>`}`;
  }
  const liveCard = () => { const t = S.q.tab, L = needLive(); return t === 1 || t === 4 || t === 5 && L.mode === "c" ? buildCard() : walkCard("live"); };
  const bldOn = () => curId() === "live" && (S.q.tab === 1 || S.q.tab === 4 || S.q.tab === 5 && needLive().mode === "c");
  function newT(){
    const L = needLive(), was = L.T ? L.T.h : "", t = S.q.tab, B = bOf("live");
    if(t === 2){ const x = nameW(B.N, wOf("live")), A = shuffle(["tnp", "cnc", "wnt", "cy4", "cyc", "p3"]); for(const id of A){ const T = id === "cyc" ? { h:"Make a cycle.", ok:w => w.best === "cycle" } : id === "p3" ? { h:"Make a path with 3 edges.", ok:w => w.best === "path" && w.n === 3 } : MW[id], ty = { tnp:"trail", cnc:"circuit", wnt:"walk", cy4:"cycle", cyc:"cycle", p3:"path" }[id], k = { tnp:[3, 6], cnc:[5, 8], wnt:[2, 5], cy4:[4, 4], cyc:[3, 6], p3:[3, 3] }[id]; if(T.h === was || x.n && T.ok(x) || !genW(B.N, ty, k[0], k[1], w => T.ok(w))) continue; return { h:T.h, ok:T.ok }; } return null; }
    const A = shuffle(t === 1 ? T1 : T4); for(const f of A){ const T = f(B); if(T.h === was || T.chk(B.N)) continue; return T; } return null;
  }
  const SHL = ["dia", "env", "bow", "whl", "lad", "k4", "fish", "win", "five", "sqsq", "hex2", "tri3", "bo2"];

  /* ---------------- hands on the board ---------------- */
  function handDown(p){
    if(!endOn() || !G.bd) return false;
    if(bldOn()){
      const B = bOf("live"); if(B.show){ settleW(); B.show = null; draw(); return false; } const v = vHit(G.bd.P, p); if(v != null){ S.drag = { v, p, from:p, moved:false, off:[G.bd.P[v][0] - p[0], G.bd.P[v][1] - p[1]] }; if(B.mv) snapB(B); return true; }
      if(B.mv) return false; const e = nearE(B.N, G.bd.P, p, 15); if(e != null || B.sel != null){ tapB(B, null, e); chg(); draw(); } return false;
    }
    const w = wOf(nowId()), { P, N } = G.bd, v = vHit(P, p); if(w.play){ settleW(); draw(); return false; }
    if(v != null && (w.s == null || v === atW(N, w))){ settleW(); if(w.s == null){ w.s = v; w.msg = ""; } S.drag = { ink:true, at:v, from:p, wr:{}, e:null, t:0, moved:false }; return true; }
    if(tapW(p)) draw(); return false;
  }
  function handMove(p){ const D = S.drag; if(!D) return; if(D.ink){ inkMove(p); return; } const B = bOf("live"), q = [p[0] + D.off[0], p[1] + D.off[1]]; D.p = p; if(dist(p, D.from) > 9) D.moved = true; if(B.mv) B.P[D.v] = toU(q, fitB(netRoom(S.step), TOP)); }
  function handUp(){
    const D = S.drag; if(!D) return; if(D.ink){ if(!D.moved){ const w = wOf(nowId()), N = G.bd.N, l = useE(N, w, D.at).find(z => z[1] === D.at); if(l && w.e.length) goW(w, N, l[0]); } return; }
    const B = bOf("live"); if(B.mv) return; if(!D.moved){ tapV(B, D.v); chg(); return; } const v = vHit(G.bd.P, D.p); if(v != null && v !== D.v) pairV(B, D.v, v); B.sel = null; chg();
  }
  /* two vertices: join them, or take out an edge between them */
  function pairV(B, a, b){ if(!B.rm){ joinB(B, a, b); return; } const i = B.N.E.findIndex(e => e[0] === a && e[1] === b || e[0] === b && e[1] === a); B.sel = null; if(i < 0){ B.say = `Nothing joins ${esc(B.nm[a])} and ${esc(B.nm[b])}.`; return; } snapB(B); B.N.E.splice(i, 1); }
  function tapV(B, v){ if(B.sel == null){ B.sel = v; B.say = ""; } else if(B.sel === v) B.sel = null; else pairV(B, B.sel, v); }
  /* the network has changed: a walk on the old one means nothing now */
  function chg(){ const L = needLive(); delete L.w.live; bOf("live").show = null; }
  function handOver(p){
    if(!endOn() || !G.bd) return ""; const { P, N } = G.bd, v = vHit(P, p); if(bldOn()) return v != null ? bOf("live").mv ? "grab" : "pointer" : !bOf("live").mv && nearE(N, P, p, 15) != null ? "pointer" : "";
    return v != null || nearE(N, P, p, 15) != null ? "pointer" : "";
  }
  function onAct(act, v){
    if(!endOn()) return; const L = needLive(), id = nowId(), d = +v, t = S.q.tab, w = wOf(id); settleW();
    if(act === "mode"){ L.mode = v; bOf("live").show = null; bOf("live").sel = null; } else if(act === "chal"){ L.T = d ? newT() : null; }
    else if(act === "st"){ w.s = d; w.msg = ""; } else if(act === "go"){ const N = netOf(id).N; if(useE(N, w, atW(N, w)).some(z => z[0] === d) && w.e.length < Math.max(WMAX, N.E.length)){ goW(w, N, d); draw(); return; } if(w.e.length >= WMAX) w.msg = "That is a long walk. Start again."; }
    else if(act === "undo"){ w.msg = ""; if(w.e.length) w.e.pop(); else w.s = null; } else if(act === "again"){ w.s = null; w.e = []; w.msg = ""; } else if(act === "cant") L.cant = true;
    else if(act === "shape"){ const A = t === 2 ? SHL.filter(k => k !== "k4" && k !== "win" && k !== "five" && k !== "sqsq") : SHL; const was = sigN(bOf("live").N); do L.sh = (L.sh + 1) % A.length; while(sigN(shN(A[L.sh]).N) === was); const z = shN(A[L.sh]); L.b.live = mkB(z.N, z.P, LETS); delete L.w.live; if(t === 2) L.T = null; }
    else if(act === "show"){ const N = bOf("live").N, rt = routeN(N); if(rt){ w.s = rt.s; w.e = rt.e.slice(); w.msg = ""; w.play = true; L.t = 0; goLive({ t:1 }, 700 + 420 * rt.e.length, () => { w.play = false; }); draw(); return; } }
    else {
      const B = bOf("live"); if(act !== "showB") B.show = null;
      if(act === "vx") tapV(B, d); else if(act === "mvB"){ B.mv = !B.mv; B.rm = false; B.sel = null; } else if(act === "rmB"){ B.rm = !B.rm; B.mv = false; B.sel = null; B.say = ""; } else if(act === "undoB") undoB(B); else if(act === "dot"){ dotB(B, d); B.nm = LETS; }
      else if(act === "back"){ const T = L.T; delete L.b.live; bOf("live"); L.T = T; } else if(act === "showB"){ const rt = routeN(B.N); if(rt){ B.show = rt; L.t = 0; goLive({ t:1 }, 700 + 420 * rt.e.length, () => { B.show = null; }); draw(); return; } } if(["vx", "undoB", "dot", "back"].includes(act)) chg();
    }
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BOW(){ return BOW; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONN(){ return CONN; },
      get DECO(){ return DECO; },
      get DEFQ(){ return DEFQ; },
      get DL(){ return DL; },
      get DLD(){ return DLD; },
      get EMAX(){ return EMAX; },
      get EQ(){ return EQ; },
      get EUC(){ return EUC; },
      get EUT(){ return EUT; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FSH(){ return FSH; },
      get G(){ return G; },
      get GAL(){ return GAL; },
      get GR(){ return GR; },
      get HEX(){ return HEX; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOUSE(){ return HOUSE; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LET(){ return LET; },
      get LET2(){ return LET2; },
      get LETS(){ return LETS; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MAPS(){ return MAPS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MU(){ return MU; },
      get MW(){ return MW; },
      get NB(){ return NB; },
      get NEW2(){ return NEW2; },
      get NEWE(){ return NEWE; },
      get NL(){ return NL; },
      get NMS(){ return NMS; },
      get NSEG(){ return NSEG; },
      get NT(){ return NT; },
      get NUM(){ return NUM; },
      get N_BANK(){ return N_BANK; },
      get Nm(){ return Nm; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PCOL(){ return PCOL; },
      get PCS(){ return PCS; },
      get PIN(){ return PIN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QK(){ return QK; },
      get QT(){ return QT; },
      get QW(){ return QW; },
      get QY(){ return QY; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RULE(){ return RULE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SAYS(){ return SAYS; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SH(){ return SH; },
      get SHL(){ return SHL; },
      get SHT(){ return SHT; },
      get SIMP(){ return SIMP; },
      get SPOTS(){ return SPOTS; },
      get SQ(){ return SQ; },
      get SQ4(){ return SQ4; },
      get ST(){ return ST; },
      get STORE(){ return STORE; },
      get SW(){ return SW; },
      get S_BANK(){ return S_BANK; },
      get T1(){ return T1; },
      get T4(){ return T4; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TINT(){ return TINT; },
      get TOP(){ return TOP; },
      get TREE(){ return TREE; },
      get TT(){ return TT; },
      get TW(){ return TW; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get W1(){ return W1; },
      get WD(){ return WD; },
      get WL(){ return WL; },
      get WMAX(){ return WMAX; },
      get Yes(){ return Yes; },
      get aN(){ return aN; },
      get absR(){ return absR; },
      get alongP(){ return alongP; },
      get altE(){ return altE; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atL(){ return atL; },
      get atLev(){ return atLev; },
      get atPl(){ return atPl; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get atW(){ return atW; },
      get bOf(){ return bOf; },
      get bestN(){ return bestN; },
      get bldOn(){ return bldOn; },
      get blend(){ return blend; },
      get box4(){ return box4; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get brP(){ return brP; },
      get buildCard(){ return buildCard; },
      get buildSteps(){ return buildSteps; },
      get cBez(){ return cBez; },
      get canAsk(){ return canAsk; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap4(){ return cap4; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chalH(){ return chalH; },
      get chg(){ return chg; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get cpN(){ return cpN; },
      get crossN(){ return crossN; },
      get crossU(){ return crossU; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutE(){ return cutE; },
      get dSeg(){ return dSeg; },
      get dSegU(){ return dSegU; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get degIn(){ return degIn; },
      get degN(){ return degN; },
      get degT(){ return degT; },
      get degsH(){ return degsH; },
      get derive(){ return derive; },
      get dg(){ return dg; },
      get discS(){ return discS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotB(){ return dotB; },
      get dotP(){ return dotP; },
      get dotR(){ return dotR; },
      get dotS(){ return dotS; },
      get dotsD(){ return dotsD; },
      get draw(){ return draw; },
      get drawN(){ return drawN; },
      get dropE(){ return dropE; },
      get dropN(){ return dropN; },
      get dupsL(){ return dupsL; },
      get dynText(){ return dynText; },
      get eN(){ return eN; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edN(){ return edN; },
      get edgeP(){ return edgeP; },
      get endOn(){ return endOn; },
      get endP(){ return endP; },
      get endS(){ return endS; },
      get endsAt(){ return endsAt; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get esc2(){ return esc2; },
      get evenP(){ return evenP; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get farE(){ return farE; },
      get fitB(){ return fitB; },
      get fitP(){ return fitP; },
      get flip(){ return flip; },
      get frame(){ return frame; },
      get fromE(){ return fromE; },
      get gBtn(){ return gBtn; },
      get gal(){ return gal; },
      get galW(){ return galW; },
      get gapsN(){ return gapsN; },
      get gcd(){ return gcd; },
      get genW(){ return genW; },
      get goW(){ return goW; },
      get grows(){ return grows; },
      get handD(){ return handD; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get in4(){ return in4; },
      get inc(){ return inc; },
      get inkE(){ return inkE; },
      get inkMove(){ return inkMove; },
      get inp(){ return inp; },
      get insetB(){ return insetB; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isle(){ return isle; },
      get joinB(){ return joinB; },
      get joinN(){ return joinN; },
      get joined(){ return joined; },
      get joinsH(){ return joinsH; },
      get konP(){ return konP; },
      get landP(){ return landP; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lastTy(){ return lastTy; },
      get layN(){ return layN; },
      get layoutBoard(){ return layoutBoard; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lets(){ return lets; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get longN(){ return longN; },
      get ltr(){ return ltr; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get mapF(){ return mapF; },
      get mapN(){ return mapN; },
      get mapS(){ return mapS; },
      get matN(){ return matN; },
      get met(){ return met; },
      get midP(){ return midP; },
      get miniN(){ return miniN; },
      get mix2(){ return mix2; },
      get mixC(){ return mixC; },
      get mixN(){ return mixN; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkB(){ return mkB; },
      get mkCon(){ return mkCon; },
      get mkDl(){ return mkDl; },
      get mkFlood(){ return mkFlood; },
      get mkMend(){ return mkMend; },
      get mkPr(){ return mkPr; },
      get mkWalk(){ return mkWalk; },
      get money(){ return money; },
      get nameAsk(){ return nameAsk; },
      get nameT(){ return nameT; },
      get nameW(){ return nameW; },
      get nearE(){ return nearE; },
      get nearL(){ return nearL; },
      get nearV(){ return nearV; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get netAdd(){ return netAdd; },
      get netOf(){ return netOf; },
      get netRoom(){ return netRoom; },
      get netS(){ return netS; },
      get newT(){ return newT; },
      get nmB(){ return nmB; },
      get nowId(){ return nowId; },
      get numAt(){ return numAt; },
      get numV(){ return numV; },
      get od_(){ return od_; },
      get oddAsk(){ return oddAsk; },
      get oddH(){ return oddH; },
      get oddN(){ return oddN; },
      get oddOff(){ return oddOff; },
      get oddS(){ return oddS; },
      get oddW(){ return oddW; },
      get okD(){ return okD; },
      get okLay(){ return okLay; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsN(){ return optsN; },
      get orL(){ return orL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pairV(){ return pairV; },
      get partP(){ return partP; },
      get permN(){ return permN; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick1(){ return pick1; },
      get piecesN(){ return piecesN; },
      get pinS(){ return pinS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plusE(){ return plusE; },
      get posW(){ return posW; },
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
      get rep(){ return rep; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringP(){ return ringP; },
      get ringQ(){ return ringQ; },
      get rnd(){ return rnd; },
      get rndN(){ return rndN; },
      get room3(){ return room3; },
      get roomK(){ return roomK; },
      get routeN(){ return routeN; },
      get routeSay(){ return routeSay; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rvA(){ return rvA; },
      get sameN(){ return sameN; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scCon(){ return scCon; },
      get scDl(){ return scDl; },
      get scKon(){ return scKon; },
      get scLive(){ return scLive; },
      get scMust(){ return scMust; },
      get scNm(){ return scNm; },
      get scPc(){ return scPc; },
      get scSw(){ return scSw; },
      get scThru(){ return scThru; },
      get scTr(){ return scTr; },
      get scWalk(){ return scWalk; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seqH(){ return seqH; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get settleW(){ return settleW; },
      get shN(){ return shN; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideP(){ return sideP; },
      get sideU(){ return sideU; },
      get sigN(){ return sigN; },
      get signed(){ return signed; },
      get simple(){ return simple; },
      get smoothP(){ return smoothP; },
      get snapB(){ return snapB; },
      get sortD(){ return sortD; },
      get stepr(){ return stepr; },
      get stepsCon(){ return stepsCon; },
      get stepsDl(){ return stepsDl; },
      get stepsFlood(){ return stepsFlood; },
      get stepsFor(){ return stepsFor; },
      get stepsKon(){ return stepsKon; },
      get stepsMend(){ return stepsMend; },
      get stepsMust(){ return stepsMust; },
      get stepsMw(){ return stepsMw; },
      get stepsNm(){ return stepsNm; },
      get stepsPc(){ return stepsPc; },
      get stepsPl(){ return stepsPl; },
      get stepsPr(){ return stepsPr; },
      get stepsSw(){ return stepsSw; },
      get stepsThru(){ return stepsThru; },
      get stepsTr(){ return stepsTr; },
      get stopLive(){ return stopLive; },
      get sumE(){ return sumE; },
      get tabX(){ return tabX; },
      get tagS(){ return tagS; },
      get tagsN(){ return tagsN; },
      get tapB(){ return tapB; },
      get tapV(){ return tapV; },
      get tapW(){ return tapW; },
      get th5(){ return th5; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tintN(){ return tintN; },
      get tipOf(){ return tipOf; },
      get toU(){ return toU; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get twoB(){ return twoB; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get undoB(){ return undoB; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unlike(){ return unlike; },
      get useE(){ return useE; },
      get vHit(){ return vHit; },
      get vL(){ return vL; },
      get vN(){ return vN; },
      get vR(){ return vR; },
      get verdict(){ return verdict; },
      get visits(){ return visits; },
      get vs(){ return vs; },
      get vsW(){ return vsW; },
      get vsay(){ return vsay; },
      get vw(){ return vw; },
      get wN(){ return wN; },
      get wOf(){ return wOf; },
      get wake(){ return wake; },
      get walkCard(){ return walkCard; },
      get walkN(){ return walkN; },
      get walkS(){ return walkS; },
      get walkerS(){ return walkerS; }
  };
})(HOOK);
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
   NETWORKS (nw) — what a vertex, an edge and a degree are, and what they
   say about something real; the same network drawn differently. From Only
   the Joins Matter. NESA dot points 1 to 5.
   ===================================================================== */
/* the dam, the mill; but Shop 1, Sub 2 */
const THE = (x, up) => /\d/.test(x) ? x : `${up ? "The" : "the"} ${x.toLowerCase()}`;
/* made-up systems. V the names, E who is joined, P the places · v, e what a vertex and an edge stand for (then two that are wrong, and why) · d(name, n) what a degree says, dw two things it doesn't · no: what the network doesn't show, and two things it does · cut [the one that closes, from where, how it is said] */
const CX = {
  rail:{ s:"Six stations on a made-up railway.", V:["Ash", "Birch", "Cedar", "Elm", "Fig", "Gum"], E:"AB BC CD BE EF", P:[[0, .3], [.3, .5], [.62, .3], [1, .3], [.55, 1], [.95, 1]],
    v:["A station", ["A train", "Trains go along the edges. The names are on the vertices."], ["A ticket", "Look at the names on the vertices."]], e:["A track between two stations", ["A train", "Many trains can use the same track."], ["The distance between two stations", "The edge says that they are joined. It doesn’t say how far."]],
    d:(x, n) => `${n} tracks go to ${x}`, dw:[(x, n) => [`${n} trains a day stop at ${x}`, "The network doesn’t say how often trains run."], (x, n) => [`${x} has ${n} platforms`, "The degree counts edge ends. It doesn’t count platforms."]],
    no:["How long each trip takes", ["Which stations are next to each other", "Follow the edges: they show that."], ["How many stations there are", "Count the vertices."]], cut:[1, 0, "Birch station is closed, and no trains can go through it."] },
  huts:{ s:"Walking tracks between huts in a made-up national park.", V:["Hut A", "Hut B", "Hut C", "Hut D", "Hut E", "Hut F"], E:"AB AC BC CD DE DF", P:[[0, .05], [0, .95], [.34, .5], [.64, .5], [1, .05], [1, .95]],
    v:["A hut", ["A walker", "Walkers go along the edges."], ["A track", "The tracks are the edges."]], e:["A track between two huts", ["A hut", "The huts are the vertices."], ["One kilometre", "How long an edge is drawn means nothing."]],
    d:(x, n) => `${n} tracks start at ${x}`, dw:[(x, n) => [`${x} has ${n} beds`, "The network shows only what is joined to what."], (x, n) => [`${x} is ${n} km from the road`, "There are no distances in this network."]],
    no:["How steep the tracks are", ["Which huts you can walk between", "The edges show that."], ["How many tracks there are", "Count the edges."]], cut:[3, 0, "A fire closes Hut D and the tracks that go to it."] },
  chess:{ s:"Games so far in a made-up chess club.", V:["Ana", "Ben", "Cam", "Dee", "Eli", "Fay"], E:"AB AC AD BC CE DF EF", P:[[.05, .5], [.35, 0], [.5, .55], [.35, 1], [.98, .25], [.92, 1]],
    v:["A player", ["A game", "The names are on the vertices. A game joins two of them."], ["A board", "Look at the names on the vertices."]], e:["A game that two players have played", ["A win", "The edge says that they played. It doesn’t say who won."], ["A player", "The players are the vertices."]],
    d:(x, n) => `${x} has played ${n} games`, dw:[(x, n) => [`${x} has won ${n} games`, "An edge says that they played. It doesn’t say who won."], (x, n) => [`${x} is number ${n} in the club`, "The vertices are in no order."]],
    no:["Who won each game", ["Who has played Cam", "Look at the edges that end at Cam."], ["How many games have been played", "Count the edges."]] },
  power:{ s:"The power lines of a made-up valley.", V:["Dam", "Sub 1", "Sub 2", "Hall", "Mill", "Farm"], E:"AB AC BC BD CE EF", P:[[0, .5], [.34, .02], [.34, .98], [.72, .02], [.68, .98], [1, .5]],
    v:["A place the power goes to or comes from", ["A power line", "The lines are the edges."], ["A light", "Look at the names on the vertices."]], e:["A power line", ["A place", "The places are the vertices."], ["A street", "The network only has power lines in it."]],
    d:(x, n) => `${n} power lines go to ${THE(x)}`, dw:[(x, n) => [`${THE(x, 1)} uses ${n} times as much power`, "The network doesn’t say how much power anything uses."], (x, n) => [`${THE(x, 1)} has ${n} buildings`, "The degree counts edge ends."]],
    no:["How much power the mill uses", ["Which places are joined by a line", "The edges show that."], ["Whether power can get from the dam to the farm", "Follow the edges from the dam."]], cut:[2, 0, "Lightning hits Sub 2, so no power can go through it."], in:["the dam", "Sub 1", "Sub 2", "the hall", "the mill", "the farm"] },
  ferry:{ s:"Ferries between made-up islands.", V:["Kelp", "Coral", "Sandy", "Rocky", "Heron", "Turtle"], E:"AB BC CD DA BE CF", P:[[.28, .06], [.62, .06], [.62, .94], [.28, .94], [1, .06], [1, .94]],
    v:["An island", ["A ferry", "The ferries go along the edges."], ["The sea", "Look at the names on the vertices."]], e:["A ferry that goes between two islands", ["An island", "The islands are the vertices."], ["How far apart two islands are", "The edge says that a ferry goes there. It doesn’t say how far it is."]],
    d:(x, n) => `Ferries go straight from ${x} to ${n} other islands`, dw:[(x, n) => [`${x} has ${n} beaches`, "The network shows only the ferries."], (x, n) => [`${n} ferries a day leave ${x}`, "The network doesn’t say how often they go."]],
    no:["How big each island is", ["Which islands have a ferry between them", "The edges show that."], ["Whether you have to change ferries", "Two edges, one after the other, means a change."]], cut:[1, 0, "A storm closes the wharf on Coral."] },
  bake:{ s:"How bread gets to four made-up shops.", V:["Farm", "Flour mill", "Bakery", "Shop 1", "Shop 2", "Shop 3"], E:"AB BC CD CE CF EF", P:[[0, .5], [.27, .5], [.57, .5], [.62, 0], [1, .28], [.98, .96]],
    v:["A place", ["A loaf of bread", "The bread goes along the edges."], ["A truck", "The trucks go along the edges."]], e:["A delivery run between two places", ["A place", "The places are the vertices."], ["One truck", "The network doesn’t say how many trucks there are."]],
    d:(x, n) => `${THE(x, 1)} has delivery runs to or from ${n} places`, dw:[(x, n) => [`${THE(x, 1)} has ${n} trucks`, "The network doesn’t say how many trucks there are."], (x, n) => [`${THE(x, 1)} is open for ${n} days a week`, "The degree counts edge ends."]],
    no:["How many loaves each shop gets", ["Where the bakery delivers", "Follow the edges from the bakery."], ["How many shops there are", "Count them."]] },
  web:{ s:"A made-up website. An edge joins two pages if there is a link between them.", V:["Home", "News", "Sport", "Shop", "Cart", "Help"], E:"AB AC AD AF DE BC", P:[[.42, .5], [.06, .04], [.06, .96], [.72, .06], [1, .5], [.72, .96]],
    v:["A page", ["A link", "The links are the edges."], ["A person reading it", "Look at the names on the vertices."]], e:["A link between two pages", ["A page", "The pages are the vertices."], ["A click", "The edge is the link. It is there whether anyone clicks it or not."]],
    d:(x, n) => `The ${x} page has links with ${n} other pages`, dw:[(x, n) => [`${n} people have read the ${x} page`, "The network doesn’t count readers."], (x, n) => [`The ${x} page has ${n} pictures`, "The degree counts edge ends."]],
    no:["Which page people read most", ["Which pages have a link between them", "The edges show that."], ["How many pages there are", "Count the vertices."]], cut:[3, 0, "Someone deletes the Shop page."] },
  phone:{ s:"Six made-up friends. An edge joins two who have each other’s number.", V:["Abe", "Bea", "Cy", "Dot", "Eve", "Flo"], E:"AB AC BC CD DE DF EF", P:[[0, .06], [0, .94], [.34, .5], [.66, .5], [1, .06], [1, .94]],
    v:["A person", ["A phone call", "Look at the names on the vertices."], ["A phone number", "A number is what an edge is about. The vertices have names."]], e:["Two people who have each other’s number", ["A phone call", "They could ring each other. The network doesn’t say that they have."], ["Two people who live close together", "The network doesn’t say where anyone lives."]],
    d:(x, n) => `${x} has ${n} of the others’ numbers`, dw:[(x, n) => [`${x} has made ${n} calls`, "The network doesn’t say who has rung anyone."], (x, n) => [`${x} is ${n} years older`, "The degree counts edge ends."]],
    no:["Who has rung whom", ["Whether Abe has Bea’s number", "Look for an edge from Abe to Bea."], ["How many people there are", "Count the vertices."]], cut:[2, 0, "Cy’s phone is broken, so no message can go through him."] }
};
Object.keys(CX).forEach(k => { const z = CX[k]; z.k = k; z.N = NT(LET.slice(0, z.V.length), z.E); });
const cxPic = (z, o) => netSVG(z.N, z.P, Object.assign({ nm:z.V, W:460, H:214, top:2.6 }, o || {}));
const spec = z => `${z.s}<br>`;

/* what stands for what */
function nwWhat(level){
  const z = CX[pick(Object.keys(CX))], pic = cxPic(z), o = { cat:"nw-what", key:"cx" + z.k, pic, same:false }, ch = L => [[L[0]], ...L.slice(1)];
  if(level === "sweet" || level === "mild" && Math.random() < .4){ const w = pick(["v", "e"]); return CH(Object.assign({ q:`${spec(z)}What does each ${w === "v" ? "vertex" : "edge"} stand for?`, why:() => `${w === "v" ? "The vertices are the things" : "The edges are what joins them"}: here, ${lc(z[w][0])}.` }, o), ch(z[w])); }
  if(level === "mild"){ const d = degN(z.N), v = pick(upTo(z.N.n).filter(i => d[i] >= 2)); return CH(Object.assign({ q:`${spec(z)}The degree of ${z.V[v]} is ${d[v]}. What does that tell you?`, why:() => `The degree is the number of edge ends at the vertex. An edge here is ${lc(z.e[0])}.` }, o), [[z.d(z.V[v], d[v])], ...z.dw.map(f => f(z.V[v], d[v]))]); }
  if(level === "medium") return CH(Object.assign({ q:`${spec(z)}What can’t you tell from this network?`, why:() => `A network shows which things are joined. It shows nothing else.` }, o), ch(z.no));
  return nwFit();
}
/* what could it be? */
const FITQ = [
  { N:["AB AC AD AE AF", 6], s:"One vertex has degree 5. The other five have degree 1.", L:[["A printer that five laptops use, and the laptops aren’t joined to each other"], ["Six people who have all shaken hands with each other", "Then every vertex would have degree 5."], ["Six stops on a bus route, one after another", "Then no vertex would have degree more than 2."]], w:"One thing in the middle is joined to all the others, and they are joined to nothing else." },
  { N:["AB BC CD DE EF FA", 6], s:"Six vertices, in one piece. Every vertex has degree 2.", L:[["A walking track that goes round a lake, past six huts"], ["A coach and five players who only talk to the coach", "Then one vertex would have degree 5."], ["Six teams that have all played each other", "Then every vertex would have degree 5."]], w:"In one piece with two edge ends at every vertex: you can go right round and come back." },
  { N:["AB AC AD AE BC BD BE CD CE DE", 5], s:"Five vertices. Every vertex has degree 4.", L:[["Five teams that have all played each other once"], ["Five stops on a bus route, one after another", "Then no vertex would have degree more than 2."], ["A teacher and four students, joined if the student is in the teacher’s class", "Then only the teacher would have degree 4."]], w:"Each vertex is joined to all four of the others." },
  { N:["AB BC CD DE EF", 6], s:"Four vertices have degree 2, and two have degree 1. It is in one piece.", L:[["Six stops on a train line that doesn’t come back round"], ["A train line that goes round in a loop, with six stops", "Then every vertex would have degree 2."], ["A router with five devices", "Then one vertex would have degree 5."]], w:"The two ends of the line have degree 1, and each stop in between has degree 2." },
  { N:["AB AC BD BE CF CG", 7], s:"Seven vertices and six edges, in one piece. There is only one way from any vertex to any other.", L:[["A family tree: one person, two children and four grandchildren"], ["Seven people who have all shaken hands", "Then there would be 21 edges, and many ways round."], ["A track that goes round seven huts and comes back", "Then there would be two ways round."]], w:"Each new vertex is joined by just one edge, so there is never a second way round." }
];
function nwFit(){ const z = pick(FITQ); return CH({ cat:"nw-what", key:"ft" + z.s.slice(0, 14), q:`${z.s}<br>What could the network be?`, why:() => z.w }, z.L); }

/* how many of each? */
function nwCount(level){
  const [n, m] = pick({ sweet:[[5, 6], [5, 7], [6, 7]], mild:[[6, 8], [5, 8], [6, 9]], medium:[[6, 8], [5, 7]], spicy:[[6, 9]] }[level]); let N = netR(n, m, 4), P = layQ(N, { many:level === "sweet" ? 1 : 3 }), X = crossN(N, P), ex = ""; if(!N) return null;
  if(level === "medium"){ const v = rnd(0, n - 1), e = pick(N.E); N = { n, E:N.E.concat([[v, v], e.slice(0, 2)]) }; ex = " A loop is one edge."; }
  const mm = N.E.length; return NUMQ({ cat:"nw-count", key:"cnt", q:"How many vertices and how many edges are there?", pic:netSVG(N, P, { nm:null }), why:() => `There are ${n} dots and ${mm} lines.${X ? " Lines can cross with no vertex there." : ""}${ex}`, calc:false }, [F(n, { al:"Vertices", slips:slQ(n, [[n + X, "A place where two lines cross isn’t a vertex: there is no dot."], [mm, "That is the number of edges."]]) }), F(mm, { al:"Edges", slips:slQ(mm, [[n, "That is the number of vertices."], [2 * mm, "Each edge has two ends. Count each one once."], [mm - 1, "One is missing. Tick them off as you go."], [mm - 2, ex ? "Count the loop, and both of the edges that bend." : "Two are missing. Tick them off as you go."], [mm + X, "An edge goes from vertex to vertex. A crossing doesn’t cut it in two."]]) })], "@0@ vertices|@1@ edges");
}
/* degrees on a picture */
function netDeg(level){
  const lv0 = LVN[level]; for(let t = 0; t < 400; t++){ const n = pick([4, 5]), N0 = netR(n, n + rnd(lv0 ? 0 : 1, 1), 4); if(!N0) continue; const E = N0.E.map(e => e.slice()); let v = null; if(lv0 === 1){ const e = pick(E); E.push(e.slice()); v = pick(e); } if(lv0 >= 2){ v = rnd(0, n - 1); E.push([v, v]); if(lv0 === 3){ const z = pick(E.filter(e => e[0] !== e[1] && e.includes(v))); if(z) E.push(z.slice()); } }
    const N = { n, E }, d = degN(N), P = ringQ(n); if(Math.max(...d) > 7) continue; if(v == null) v = d.indexOf(Math.max(...d)); const c = upTo(n).filter(w => w !== v && d[w] >= 2 && d[w] !== d[v]); if(!c.length) continue; return { N, P:r2P(P), v2:v, v1:pick(c), d }; }
  return null;
}
function nwDeg(level){
  const z = netDeg(level); if(!z) return null; const { N, P, v1, v2, d } = z, lp = N.E.some(e => e[0] === v2 && e[1] === v2), db = new Set(inc(N, v2).map(x => x[1])).size;
  return NUMQ(mqOf("oj", { tab:3, kind:"cnt", N, P, v1, v2 }, { cat:"nw-deg", key:"deg", start:"d1", stop:"d2", land:"d2", help:["d1"], q:`What is the degree of ${LTR[v2]}?`, pic:netSVG(N, P), same:true, calc:false, why:() => `Degree is the number of edge ends at a vertex. At ${LTR[v2]} there are ${d[v2]}${lp ? ", and the loop has two of them" : ""}.` }), [F(d[v2], { al:`The degree of ${LTR[v2]}`, slips:slQ(d[v2], [[lp ? d[v2] - 1 : null, "A loop has two ends, and both of them are at this vertex."], [db, "Two edges go to the same place. Count both of them."], [d[v1], `That is the degree of ${LTR[v1]}.`], [N.E.length, "That is every edge in the network."], [N.n - 1, "Count the edge ends at this vertex, not the other vertices."]]) })], "@0@");
}
/* click the ones that fit */
function nwTap(level){
  const lp = LVN[level] >= 2; for(let t = 0; t < 500; t++){ const n = pick(level === "sweet" ? [5, 6] : [6, 7]), N0 = netR(n, n + rnd(1, 2), 5); if(!N0) continue; const N = lp ? { n, E:N0.E.concat([[rnd(0, n - 1)].concat([0]).slice(0, 1)].map(e => [e[0], e[0]])) } : N0, d = degN(N), k = level === "spicy" ? "ev" : pick(level === "sweet" ? [2, 3] : [2, 3, "top"]), top = Math.max(...d), ans = upTo(n).filter(v => k === "ev" ? d[v] % 2 === 0 : k === "top" ? d[v] === top : d[v] === k); if(!ans.length || ans.length > 4 || ans.length === n) continue; const P = layQ(N0, { many:level === "sweet" ? 0 : 2 }); if(!okLay(N0, P)) continue;
    return NETQ({ cat:"nw-tap", key:"tap" + k, q:k === "ev" ? "Click every vertex with an <b>even</b> degree." : k === "top" ? "Click every vertex with the biggest degree." : `Click every vertex of degree ${k}.`, why:() => `The degrees are ${degS(N)}.${lp ? " A loop counts twice." : ""}` }, { mode:"tap", N, P, ans, whyV:v => `${LTR[v]} has degree ${d[v]}.` }); }
  return null;
}
/* the degrees add to twice the number of edges */
function nwSum(level){
  const lv0 = LVN[level], N = netR(lv0 ? pick([5, 6]) : pick([4, 5]), 0 + pick(lv0 ? [6, 7, 8] : [5, 6]), 4); if(!N) return null; const d = sortDq(degN(N)), s = sumA(d), m = N.E.length, ty = pick(lv0 === 0 ? ["e", "s"] : lv0 === 1 ? ["e", "m"] : lv0 === 2 ? ["m", "r"] : ["r2", "x"]), W = "Every edge has two ends, so the degrees add to twice the number of edges";
  if(ty === "e") return NUMQ({ cat:"nw-sum", key:"se", q:`A network has ${N.n} vertices. Their degrees are ${dList(d)}. How many edges does it have?`, why:() => `${W}: ${d.join(" + ")} = ${s}, and ${s} ÷ 2 = ${m}.` }, [F(m, { al:"Edges", slips:slQ(m, [[s, "That is the number of edge ends. Each edge has two."], [N.n, "That is the number of vertices."], [2 * s, "Halve the total. Each edge has two ends."]]) })], "@0@ edges");
  if(ty === "s") return NUMQ({ cat:"nw-sum", key:"ss", q:`A network has ${m} edges. What do the degrees of all its vertices add to?`, why:() => `${W}: 2 × ${m} = ${s}.` }, [F(s, { al:"The total", slips:slQ(s, [[m, "Each edge has two ends, so it is counted twice."], [m / 2, "Each edge has two ends. Double it."]]) })], "@0@");
  if(ty === "m"){ const i = rnd(0, d.length - 1), r = d.filter((x, j) => j !== i); return NUMQ({ cat:"nw-sum", key:"sm", q:`A network has ${m} edges and ${N.n} vertices. ${cap(wordN(N.n - 1))} of the degrees are ${dList(r)}. What is the other one?`, why:() => `${W}: 2 × ${m} = ${s}. The ones we know add to ${sumA(r)}, and ${s} ${MINUS} ${sumA(r)} = ${d[i]}.` }, [F(d[i], { al:"The missing degree", slips:slQ(d[i], [[Math.abs(m - sumA(r)), `The degrees add to 2 × ${m}, not ${m}.`], [s, "That is the total of all the degrees."]]) })], "@0@"); }
  if(ty === "r"){ const [n, k] = pick([[6, 3], [5, 4], [8, 3], [10, 3], [7, 4], [6, 4], [12, 5]]), e = n * k / 2; return NUMQ({ cat:"nw-sum", key:"sr", q:`A network has ${n} vertices. Every vertex has degree ${k}. How many edges does it have?`, why:() => `${n} × ${k} = ${n * k} edge ends, and every edge has two of them: ${n * k} ÷ 2 = ${e}.` }, [F(e, { al:"Edges", slips:slQ(e, [[n * k, "That counts every edge twice, once at each end."], [n + k, `Multiply: there are ${k} ends at each of the ${n} vertices.`]]) })], "@0@ edges"); }
  if(ty === "r2"){ const [n, k] = pick([[8, 3], [10, 3], [6, 5], [12, 4], [14, 3], [9, 4]]), e = n * k / 2; return NUMQ({ cat:"nw-sum", key:"st", q:`Every vertex of a network has degree ${k}. It has ${e} edges. How many vertices does it have?`, why:() => `${e} edges have ${2 * e} ends. There are ${k} at each vertex: ${2 * e} ÷ ${k} = ${n}.` }, [F(n, { al:"Vertices", slips:slQ(n, [[e / k, "Each edge has two ends. Double the edges first."], [2 * e, "That is the number of edge ends."]]) })], "@0@ vertices"); }
  const [a, b, n1, n2] = pick([[3, 2, 4, 3], [4, 3, 2, 4], [5, 2, 2, 5], [3, 1, 4, 6]]), e = (a * n1 + b * n2) / 2; return NUMQ({ cat:"nw-sum", key:"sx", q:`A network has ${e} edges. ${cap(wordN(n2))} of its vertices have degree ${b}. All the others have degree ${a}. How many vertices does it have altogether?`, why:() => `${e} edges have ${2 * e} ends. ${n2} × ${b} = ${n2 * b} of them are at the vertices of degree ${b}. That leaves ${2 * e - n2 * b}, and ${2 * e - n2 * b} ÷ ${a} = ${n1}. So ${n1} + ${n2} = ${n1 + n2}.` }, [F(n1 + n2, { al:"Vertices", slips:slQ(n1 + n2, [[n1, `That is only the ones of degree ${a}. Add the others.`], [(e - n2 * b) / a + n2, "Each edge has two ends. Double the edges first."]]) })], "@0@ vertices");
}
/* could there be one? */
function nwCan(level){
  const yes = Math.random() < .45; for(let t = 0; t < 300; t++){ const N = netR(pick([4, 5]), pick([5, 6, 7]), 4); if(!N) continue; const d = degN(N); if(!yes) d[rnd(0, d.length - 1)] += pick([1, -1]); if(d.some(x => x < 1 || x > 5)) continue; const D = sortDq(d), s = sumA(D), o = D.filter(x => x % 2).length;
    return CH({ cat:"nw-can", key:"can" + (yes ? "y" : "n"), q:`Could there be a network with these degrees?<br><b>${D.join(", ")}</b>`, why:() => `Every edge has two ends, so the degrees always add to an even number. These add to ${s}${s % 2 ? ", so there is no network like this" : `, which is ${s / 2} edges`}.` }, s % 2 ? [[`No: they add to ${s}, which is odd`], ["Yes: any numbers will do", "Add them up. What does each edge add to the total?"], level === "medium" ? [`No: there are ${D.length} numbers`, "How many vertices there are doesn’t matter."] : [`Yes: there are ${o} odd ones`, "How many odd degrees can there be? They come in pairs."]] : [[`Yes: they add to ${s}, which is even`], [`No: ${D[0]} is too big`, "A vertex can have as many edge ends as you like."], ["No: some of the degrees are odd", `There ${o === 0 ? "are none" : `are ${wordN(o)}, and odd ones are allowed in pairs`}.`].map(x => x)].filter(z => !(o === 0 && /some of/.test(z[0]))).concat(o === 0 ? [["No: they are all even", "Even degrees are fine."]] : [])); }
  return null;
}
/* from a list of joins to its picture */
function nwList(level){
  for(let t = 0; t < 300; t++){ const n = level === "sweet" ? 4 : 5, N = netR(n, n + rnd(0, 1), 4); if(!N) continue; const G2 = gapsQ(N); if(G2.length < 2) continue; const alt = shuffle(upTo(N.E.length)).slice(0, 3).map((i, k) => { const M = dropEd(N, i); return plusEd(M, G2[k % G2.length]); }); if(alt.some((a, i) => alt.some((b, j) => j < i && plainT(joinsQ(a)) === plainT(joinsQ(b))))) continue; const P = layQ(N, {}), PS = [P].concat(alt.map(a => layQ(a, {}))), miss = a => { const e = N.E.find(x => !joined(a, x[0], x[1])), f = a.E.find(x => !joined(N, x[0], x[1])); return `${eH(e)} is in the list, but not in that picture. ${eH(f)} is there instead.`; };
    return MC({ cat:"nw-list", key:"lst", gph:true, two:true, q:`Which picture shows this network?<br>${joinsQ(N)}`, opts:[netMini(N, PS[0])].concat(alt.map((a, i) => netMini(a, PS[i + 1]))), whys:[null].concat(alt.map(miss)), why:() => "Check the list one edge at a time. Where the vertices are makes no difference." }); }
  return null;
}
/* the same network, or not? */
const LOOKQ = () => OJ.LOOK;
function nwSame(level){
  const lv0 = LVN[level], yes = Math.random() < .5; for(let t = 0; t < 400; t++){
    const n = lv0 === 0 ? 4 : lv0 === 1 ? 5 : pick([5, 6]), A = netR(n, n + rnd(0, lv0 ? 2 : 1), 4); if(!A) continue; let B, how;
    if(yes) B = lv0 === 0 ? cpNet(A) : dealN(A, ringP(n)).N; else if(lv0 === 0){ const g = gapsQ(A); if(!g.length) continue; B = plusEd(dropEd(A, rnd(0, A.E.length - 1)), pick(g)); if(sameN(A, B)) continue; } else { B = netR(n, A.E.length, 4); if(!B || sameN(A, B)) continue; if(lv0 < 3 && sortDq(degN(A)).join() === sortDq(degN(B)).join()) continue; if(lv0 === 3 && sortDq(degN(A)).join() !== sortDq(degN(B)).join()) continue; }
    const PA = layQ(A, {}), PB = layQ(B, { not:PA, notN:A, many:crossN(A, PA) ? 0 : 2 }), nm = lv0 ? null : undefined, da = sortDq(degN(A)), db = sortDq(degN(B)), sm = da.join() === db.join(); if(!okLay(B, PB)) continue; void how;
    const pic = `<div class="pairN"><figure>${netSVG(A, PA, { nm, W:250, H:190, top:1.6 })}<figcaption>First</figcaption></figure><figure>${netSVG(B, PB, { nm, W:250, H:190, top:1.6 })}<figcaption>Second</figcaption></figure></div>`, cr = crossN(B, PB) > crossN(A, PA), e = lv0 ? null : A.E.find(x => !joined(B, x[0], x[1]));
    const no2 = lv0 ? [[`No: only one of them has ${cr ? "lines that cross" : "that shape"}`, "The shape of a drawing means nothing. Which vertices are joined?"], ["No: the vertices are in different places", "You can move a vertex. Its edges go with it."]] : [["No: the letters are in different places", "You can move a vertex. Its edges go with it."], ["No: some of the edges are longer", "How long an edge is means nothing."]];
    return CH({ cat:"nw-same", key:"sm" + (yes ? "y" : "n"), q:`Are these the same network, drawn in two ways?`, pic, why:() => yes ? lv0 ? `Match them by degree: ${da.join(", ")} in both, and the same vertices are joined.` : "Every edge in the first is in the second: the same letters are joined." : lv0 === 0 ? `${eH(e)} is in the first, but not in the second.` : sm ? `The degrees are the same, ${da.join(", ")}, but the vertices with those degrees aren’t joined in the same way.` : `The degrees are ${da.join(", ")} in the first, and ${db.join(", ")} in the second. Moving a vertex never changes a degree.` }, yes ? [[lv0 ? "Yes: the vertices match, and so do the joins" : "Yes: the same letters are joined"], ...no2] : [[lv0 === 0 ? "No: they don’t join the same letters" : sm ? "No: the degrees match, but the joins don’t" : "No: the degrees are different"], [`Yes: they both have ${n} vertices and ${A.E.length} edges`, "That isn’t enough. Look at which vertices are joined."], lv0 === 3 ? ["Yes: the degrees are the same", "They have to be, but that isn’t enough. Look at which ones are joined."] : ["Yes: you could move the vertices to make them match", lv0 ? "Moving a vertex never changes its degree." : "Moving a vertex never changes what it is joined to."]]); }
  return null;
}
/* the second drawing has no letters: which is which? */
function nwMatch(level){
  for(let t = 0; t < 700; t++){ const n = level === "spicy" ? 6 : 5, A = netR(n, n + rnd(0, 2), 4); if(!A) continue; const { N:B, m } = dealN(A, ringP(n)), all = sameN(A, B, true), d = degN(A), fix = upTo(n).filter(v => all.every(z => z[v] === all[0][v])), sg = v => d[v] + "|" + inc(A, v).map(z => d[z[1]]).sort().join(), u = fix.filter(v => level === "spicy" ? d.filter(x => x === d[v]).length > 1 && upTo(n).every(w => w === v || sg(w) !== sg(v)) : d.filter(x => x === d[v]).length === 1); if(!u.length) continue; const v = pick(u), w = all[0][v], PA = layQ(A, {}), PB = layQ(B, { not:PA, notN:A, many:crossN(A, PA) ? 0 : 2 }); if(!okLay(B, PB)) continue; void m;
    const pic = `<div class="pairN"><figure>${netSVG(A, PA, { W:250, H:190, top:1.6 })}<figcaption>With letters</figcaption></figure><figure>${netSVG(B, PB, { nm:upTo(n).map(i => i === w ? "?" : ""), W:250, H:190, top:1.6, r:13, vc:i => i === w ? { s:NCOL.q, f:"#fdf2f8", c:NCOL.q, w:3 } : { f:NCOL.v } })}<figcaption>The same network</figcaption></figure></div>`;
    const oth = shuffle(upTo(n).filter(i => i !== v)).slice(0, 3), nb = inc(A, v).map(z => d[z[1]]).sort((a, b) => b - a); return CH({ cat:"nw-match", key:"mt", q:"These are the same network. Which letter goes on the vertex with the question mark?", pic, why:() => `Its degree is ${d[v]}. ${level === "spicy" ? `The vertices it is joined to have degrees ${dList(nb)}. Only ${LTR[v]} is like that.` : `Only ${LTR[v]} has degree ${d[v]}.`}` }, [[LTR[v]]].concat(oth.map(i => [LTR[i], d[i] !== d[v] ? `${LTR[i]} has degree ${d[i]}. Count the edge ends at the question mark.` : `${LTR[i]} has the right degree. Now look at the vertices it is joined to.`])), 4); }
  return null;
}
/* make it */
const degLive = N => `Degrees: ${degN(N).map((x, i) => `${LTR[i]} ${x}`).join(", ")}`;
function nwMake(level){
  const lv0 = LVN[level];
  if(lv0 === 0){ const N = netR(4, pick([4, 5]), 3); if(!N) return null; return NETQ({ cat:"nw-make", key:"mk", q:`Draw this network. Click two vertices to join them.<br>${joinsQ(N)}`, why:() => `The edges are ${joinsQ(N)}.` }, { mode:"join", N:{ n:4, E:[] }, P:ringQ(4), sol:{ N }, chk:M => { const x = M.E.find(e => !joined(N, e[0], e[1])), y = N.E.find(e => !joined(M, e[0], e[1])); return x ? `${eH(x)} isn’t in the list.` : y ? `${eH(y)} is missing.` : true; } }); }
  if(lv0 === 1){ const z = pick([
    { V:["Pam", "Raj", "Sue", "Tim", "Uma"], s:"Pam knows Raj and Sue. Raj knows Tim. Sue knows Tim and Uma.", E:"AB AC BD CD CE" }, { V:["Lab", "Hall", "Gym", "Shed", "Gate"], s:"Paths go from the gate to the hall and the gym, from the hall to the lab and the gym, and from the gym to the shed.", E:"EB EC BA BC CD" }, { V:["Oak", "Pine", "Reef", "Surf", "Tide"], s:"Oak plays Pine and Reef. Pine plays Reef and Surf. Tide plays only Surf.", E:"AB AC BC BD ED" }, { V:["Mum", "Dad", "Kit", "Jo", "Nan"], s:"Nan rings Mum and Kit. Mum rings Dad and Jo. Dad rings Kit.", E:"EA EC AB AD BC" }]), N = NT("ABCDE", z.E); N.E = N.E.map(e => [Math.min(...e), Math.max(...e)]);
    return NETQ({ cat:"nw-make", key:"mks", q:`${z.s}<br>Draw the network.`, why:() => `The edges are ${joinsQ(N, z.V)}.` }, { mode:"join", nm:z.V, N:{ n:5, E:[] }, P:ringQ(5), H:240, sol:{ N }, chk:M => { const x = M.E.find(e => !joined(N, e[0], e[1])), y = N.E.find(e => !joined(M, e[0], e[1])); return x ? `Nothing says that ${z.V[x[0]]} and ${z.V[x[1]]} are joined.` : y ? `${eH(y, z.V)} is missing.` : true; } }); }
  if(lv0 === 2){ const N = netR(5, pick([5, 6]), 4, M => new Set(degN(M)).size > 1), D = sortDq(degN(N)); return NETQ({ cat:"nw-make", key:"mkd", q:`Draw a network with these degrees, in any order.<br><b>${D.join(", ")}</b><br>No loops and no double edges.`, why:() => `They add to ${sumA(D)}, so it needs ${sumA(D) / 2} edges. There can be more than one way.` }, { mode:"join", N:{ n:5, E:[] }, P:ringQ(5), sol:{ N }, live:degLive, chk:M => sortDq(degN(M)).join() === D.join() ? true : `Yours are ${sortDq(degN(M)).join(", ")}.` }); }
  const z = pick([
    { n:6, q:"Six vertices, every one of degree 2, in <b>two</b> pieces.", E:"AB BC CA DE EF FD", ok:M => degN(M).some(x => x !== 2) ? `The degrees are ${sortDq(degN(M)).join(", ")}.` : piecesN(M).c !== 2 ? "It is in one piece." : true, w:"Two triangles work: three vertices in each piece." },
    { n:6, q:"Six vertices, every one of degree 3.", E:"AB BC CA DE EF FD AD BE CF", ok:M => degN(M).some(x => x !== 3) ? `The degrees are ${sortDq(degN(M)).join(", ")}.` : true, w:"6 × 3 = 18 edge ends, so there are 9 edges." },
    { n:5, q:"Five vertices with the fewest edges that keep it in one piece.", E:"AB BC CD DE", ok:M => piecesN(M).c > 1 ? "It isn’t in one piece." : M.E.length > 4 ? "It can be done with fewer edges." : true, w:"Each edge can bring in one more vertex, so 4 edges are enough, and 3 aren’t." },
    { n:6, q:"Six vertices and 6 edges, with one vertex joined to all the others.", E:"AB AC AD AE AF BC", ok:M => !degN(M).includes(5) ? "No vertex is joined to all five others." : M.E.length !== 6 ? `It has ${M.E.length} edges.` : true, w:"Five edges go from one vertex to all the others. The sixth can go anywhere else." }]);
  return NETQ({ cat:"nw-make", key:"mk" + z.q.slice(0, 12) + z.n, q:`Draw one:<br>${z.q}<br>No loops and no double edges.`, why:() => `${z.w} There is more than one way to draw it.` }, { mode:"join", N:{ n:z.n, E:[] }, P:ringQ(z.n), sol:{ N:NT(LET.slice(0, z.n), z.E) }, chk:z.ok });
}
/* something closes: who is cut off? */
function nwCut(level){
  if(LVN[level] <= 1 || Math.random() < .5){ const z = CX[pick(Object.keys(CX).filter(k => CX[k].cut))], I = z.in || z.V, [x, a, h] = z.cut, p = piecesN(dropN(z.N, x)).p, ans = upTo(z.N.n).filter(v => v !== x && p[v] !== p[a]); return NETQ({ cat:"nw-cut", key:"cx" + z.k, q:`${z.s} ${h}<br>Click every ${z.k === "phone" ? "person" : z.k === "web" ? "page" : "place"} that is cut off from ${I[a]}.`, why:() => `Every way from ${I[a]} to ${vLst(ans, I)} goes through ${I[x]}.` }, { mode:"tap", nm:z.V, N:z.N, P:z.P, H:214, top:2.6, ans, whyV:v => v === x ? `${cap(I[x])} is the one that is closed.` : v === a ? `Start at ${I[a]}, and see where you can get to.` : `You can still get to ${I[v]}: follow the edges from ${I[a]}.` }); }
  for(let t = 0; t < 500; t++){ const N = netR(7, pick([7, 8]), 4); if(!N) continue; const c = piecesN(N).c, x = upTo(7).filter(v => inc(N, v).length > 1 && piecesN(dropN(N, v)).c > c + 1); if(!x.length) continue; const v = pick(x), p = piecesN(dropN(N, v)).p, a = pick(upTo(7).filter(i => i !== v)), ans = upTo(7).filter(i => i !== v && p[i] !== p[a]); if(!ans.length || ans.length > 4) continue; const P = layQ(N, { many:1 });
    return NETQ({ cat:"nw-cut", key:"cg", q:`Take away ${LTR[v]} and all of its edges. Click every vertex that you can’t get to from ${LTR[a]} any more.`, why:() => `Every way from ${LTR[a]} to ${vLst(ans)} went through ${LTR[v]}.` }, { mode:"tap", N, P, ans, lit:[v], whyV:i => i === v ? `${LTR[v]} has gone. Click the others that are cut off.` : i === a ? `Start at ${LTR[a]}, and see where you can get to.` : `You can still get to ${LTR[i]} from ${LTR[a]}.` }); }
  return null;
}
/* a map, and the network of it */
const mapPic = (k, step) => ePic("oj", { tab:1, l:"sweet", kind:"map", m:k }, step || "keep", { W:470, H:300, u:13, pad:2, aria:`A map: ${OJ.MAPS[k].nm}` });
function nwMap(level){
  const k = pick(level === "sweet" || level === "mild" ? ["one", "two"] : ["three", "house", "house5"]), M = OJ.MAPS[k], rm = M.k === "rm", N = OJ.mapN(M), d = degN(N), v = pick(upTo(N.n)), nmv = M.land[v].w, m = N.E.length, pic = mapPic(k);
  if(Math.random() < .5) return NUMQ({ cat:"nw-map", key:"mp" + k, q:`Turn this ${rm ? "plan" : "map"} into a network: a vertex for each ${rm ? "room, and one for outside," : "piece of land,"} and an edge for each ${rm ? "door" : "bridge"}. How many of each are there?`, pic, calc:false, why:() => `${cap(wordN(N.n))} ${rm ? "rooms, with outside" : "pieces of land"}, and ${wordN(m)} ${rm ? "doors" : "bridges"}.` }, [F(N.n, { al:"Vertices", slips:slQ(N.n, [[m, `That is the number of ${rm ? "doors" : "bridges"}. Those are the edges.`], [N.n - 1, rm ? "Outside is a vertex too." : "Count the land on both sides of the river, and the islands."]]) }), F(m, { al:"Edges", slips:slQ(m, [[N.n, `Each ${rm ? "door" : "bridge"} is one edge.`]]) })], "@0@ vertices|@1@ edges");
  return NUMQ({ cat:"nw-map", key:"md" + k, q:`Turn this ${rm ? "plan" : "map"} into a network: a vertex for each ${rm ? "room, and one for outside," : "piece of land,"} and an edge for each ${rm ? "door" : "bridge"}. What is the degree of ${M.land[v].n}, ${nmv}?`, pic, calc:false, why:() => `${cap(wordN(d[v]))} ${rm ? "doors open into it" : "bridges end there"}.` }, [F(d[v], { al:"The degree", slips:slQ(d[v], [[m, `That is all the ${rm ? "doors" : "bridges"}. Count the ones ${rm ? "in" : "that end at"} ${M.land[v].n}.`]]) })], "@0@");
}
/* a table of ticks */
function nwTab(level){
  const n = level === "spicy" ? 6 : 5, N = netR(n, n + rnd(1, 2), 4); if(!N) return null; const d = degN(N), m = N.E.length, V = pick([["Ann", "Bob", "Cal", "Deb", "Ed", "Fin"], ["Ivy", "Jed", "Kim", "Lou", "Meg", "Ned"]]).slice(0, n), t = 2 * m, v = d.indexOf(Math.max(...d)), one = Math.random() < .5; if(d.filter(x => x === d[v]).length > 1) return null;
  return FORMQ({ cat:"nw-tab", key:"tb", q:"A tick means that two people know each other. Think of it as a network.", pic:tickT(N, V), why:() => `Each edge has two ticks, one in each row: ${t} ticks, so ${t} ÷ 2 = ${m} edges. ${V[v]}’s row has ${d[v]} ticks.` }, [rowNum("Edges", m, { slips:slQ(m, [[t, "That is the number of ticks. Each edge has two of them."]]) }), one ? rowNum(`Degree of ${V[v]}`, d[v], { slips:slQ(d[v], [[2 * d[v], "Count one row, not the row and the column."]]) }) : rowPick("The biggest degree", [[V[v]], ...shuffle(upTo(n).filter(i => i !== v)).slice(0, 2).map(i => [V[i], `${V[i]} has ${d[i]} ticks.`])])]);
}
/* everyone with everyone */
function nwAll(level){
  const [n, what, u, h] = pick([[6, "Six teams play each other once.", "games", "team"], [7, "Seven people all shake hands with each other.", "handshakes", "person"], [5, "Five towns each have a road to every other town.", "roads", "town"], [8, "Eight computers are each joined to every other one by a cable.", "cables", "computer"], [10, "Ten players each play every other player once.", "games", "player"], [12, "Twelve people all shake hands with each other.", "handshakes", "person"]].filter(z => level === "spicy" ? z[0] > 6 : z[0] < 9)), e = n * (n - 1) / 2;
  if(level === "spicy" && Math.random() < .5) return NUMQ({ cat:"nw-all", key:"alb", q:`Everyone in a group shook hands with everyone else, once each. There were ${e} handshakes. How many people were there?`, why:() => `With ${n} people, each one shakes ${n - 1} hands: ${n} × ${n - 1} = ${n * (n - 1)}, and that counts each handshake twice. ${n * (n - 1)} ÷ 2 = ${e}.` }, [F(n, { al:"People", slips:slQ(n, [[2 * e, "That is the total of all the degrees."], [n - 1, `Then there would be only ${(n - 1) * (n - 2) / 2} handshakes.`], [n + 1, `Then there would be ${(n + 1) * n / 2} handshakes.`]]) })], "@0@ people");
  return NUMQ({ cat:"nw-all", key:"al" + n, q:`${what} How many ${u} is that?`, why:() => `Every ${h} has degree ${n - 1}. ${n} × ${n - 1} = ${n * (n - 1)}, and that counts each one twice, so it is ${e}.` }, [F(e, { al:cap(u), slips:slQ(e, [[n * (n - 1), `That counts every one twice, once for each ${h}.`], [n * n, `A ${h} isn’t joined to itself, and each one is counted twice.`], [n - 1, `That is only for one ${h}.`], [n, `Each ${h} is joined to ${n - 1} others.`]]) })], `@0@ ${u}`);
}
/* the words */
const WRDS = [["A place where edges meet, or end", "v"], ["A line between two vertices", "e"], ["The number of edge ends at a vertex", "d"], ["A vertex with nothing joined to it has 0 of these", "d"], ["In a network of friends, one of the friends", "v"], ["In a network of friends, a friendship", "e"], ["A loop adds 2 to this", "d"], ["It joins a vertex to another one, or to itself", "e"], ["You can move it without changing the network", "v"]];
function nwWord(){ let L; do L = shuffle(WRDS).slice(0, 4); while(new Set(L.map(z => z[1])).size < 3); return SORTQ({ cat:"nw-word", key:"wd", q:"Which word does each one describe?", why:() => "Vertices are the dots, edges are the lines, and the degree counts the edge ends at a vertex.", nudge:"A vertex is a dot. An edge is a line. A degree is a number." }, L, [["v", "Vertex"], ["e", "Edge"], ["d", "Degree"]]); }
/* somebody has it wrong */
const pN = (E, P, o) => { const n = P.length, N = NT(LET.slice(0, n), E); return netSVG(N, P, o); };
const MIS_NW = {
  cross:() => ({ q:"This network has 5 vertices.", pic:pN("AB BC CD DA AC BD", SQP, { nm:null }), L:[["Two lines cross, but there is no vertex there"], ["There are 6 vertices", "That is the number of edges."], ["A square always has 4 edges", "Count the vertices, not the edges."]], w:"A vertex is a dot. Edges can cross where there isn’t one, so there are 4." }),
  loop:() => ({ q:"The degree of A is 3.", pic:pN("AB AC BC AA", ringP(3)), L:[["A loop has two ends, so it counts twice"], ["A loop isn’t an edge", "It is: it joins A to itself."], ["Only the longest edge counts", "Every edge end counts."]], w:"There are two ends of the loop, and one end each from the edges to B and C: 4." }),
  long:() => ({ q:"A and B are further apart than B and C, because the edge is longer.", pic:pN("AB BC", [[0, .5], [.75, .5], [1, .5]]), L:[["The length of an edge means nothing in a network"], ["You should measure the edges with a ruler", "It would tell you about the drawing, not the network."], ["C is joined to B, not to A", "That is true, but it isn’t what went wrong."]], w:"An edge only says that two things are joined." }),
  grp:() => ({ q:"A graph and a network are two different things.", L:[["They are two words for the same thing"], ["A graph always has axes", "Some graphs do. In this topic a graph is vertices and edges."], ["A network is always about computers", "It can be about anything that is joined up."]], w:"In this topic, <i>graph</i> and <i>network</i> mean the same: vertices joined by edges." }),
  sum:() => ({ q:"A network has 6 edges, so its degrees add to 6.", L:[["Every edge has two ends, so it is counted twice"], ["You have to know how many vertices there are", "You don’t: each edge adds 2 to the total."], ["It depends which vertices are joined", "It doesn’t: each edge adds 2 to the total wherever it goes."]], w:"The degrees add to 2 × 6 = 12." }),
  odd:() => ({ q:"I have drawn a network with exactly one vertex of odd degree.", L:[["The degrees always add to an even number"], ["A degree can’t be odd", "It can. A vertex at the end of a line has degree 1."], ["It has to be in one piece first", "It makes no difference. Every edge adds 2 to the total."]], w:"Every edge adds 2 to the total, so odd degrees come in pairs." }),
  look:() => ({ q:"These two can’t be the same network, because one has lines that cross.", pic:`<div class="pairN">${pN("AB BC CD DA AC", SQP, { W:250, H:170, top:1.5 })}${pN("AB BC CD DA AC", [[0, 0], [1, 1], [1, 0], [0, 1]], { W:250, H:170, top:1.5 })}</div>`, L:[["You can move the vertices without changing what is joined"], ["Lines that cross make an extra vertex", "There is no dot there, so there is no vertex."], ["They have different numbers of edges", "Count them: 5 in each."]], w:"The same letters are joined in both, so they are the same network." }),
  same:() => ({ q:"Two networks both have degrees 2, 2, 2, 2, 2, 2, so they must be the same.", L:[["One could be a ring of 6, and the other could be two triangles"], ["They need the same number of edges as well", "They both have 6 edges."], ["Degrees say nothing about a network", "They say a lot. They just don’t say everything."]], w:"The same degrees isn’t enough. Look at which vertices are joined as well." }),
  who:() => ({ q:"Ali has degree 5 in the network of messages, so Ali has sent 5 messages.", L:[["The degree says how many people, not how many messages"], ["Ali must have sent 10 messages", "The network doesn’t count messages."], ["Ali has 5 vertices", "Ali is one vertex."]], w:"An edge says that two people have sent messages. It doesn’t say how many." })
};
const nwMis = misQ("nw-mis", MIS_NW, { sweet:["cross", "long", "grp", "look"], mild:["loop", "sum", "look", "cross"], medium:["odd", "loop", "who", "sum"], spicy:["same", "odd", "who"] });
/* =====================================================================
   TRAILS AND BRIDGES (tb) — connected; walks and their names; every edge
   once; Königsberg. From Every Bridge Once. NESA dot points 11 to 16.
   A path visits no vertex twice (NESA's Standard 11–12 glossary), and an
   Eulerian circuit IS an Eulerian trail: so the questions are “can every
   edge be used once?” and “do you finish where you started?”, never
   “trail, circuit or neither?”
   ===================================================================== */
const SHQ = k => { const z = EB.shN(k); return { N:z.N, P:z.P }; }, oddQ = N => oddN(N), can1 = N => !!walkN(N);
const YOU = "You go from vertex to vertex, along the edges";
/* two pieces laid out on top of each other, or one that looks as if it falls apart */
function twoQ(hard){ for(let t = 0; t < 700; t++){ const a = pick([3, 4]), b = pick(hard ? [3] : [2, 3]), A = a === 3 ? NT("ABC", "AB BC CA") : netR(4, 4, 3), B = b === 2 ? NT("AB", "AB") : NT("ABC", "AB BC CA"); if(!A) continue; const U = { n:a + b, E:A.E.concat(B.E.map(e => [e[0] + a, e[1] + a])) }, { N } = dealN(U, ringP(a + b)), p = piecesN(N).p; if(hard){ const P = layQ(N, { many:3 }); let x = 0; N.E.forEach(e => N.E.forEach(f => { if(p[e[0]] !== p[f[0]] && crossU(P[e[0]], P[e[1]], P[f[0]], P[f[1]])) x++; })); if(x < 2 || !okLay(N, P)) continue; return { N, P, p }; }
  const S = { 2:[[.5, .05], [.5, .95]], 3:[[.05, .95], [.95, .95], [.5, .05]], 4:[[.05, .05], [.95, .05], [.95, .95], [.05, .95]] }, m = upTo(a + b).map(() => null); let i = 0, j = 0; const wA = p[0] === 0 ? null : null; void wA; const pa = piecesN(N), big = pa.p.filter(c => c === 0).length; N.E.forEach(() => {}); upTo(N.n).forEach(v => { if(p[v] === 0){ const q = S[big][i++]; m[v] = [q[0] * .42, q[1]]; } else { const q = S[N.n - big][j++]; m[v] = [.6 + q[0] * .4, q[1]]; } }); if(crossN(N, m)) continue; return { N, P:r2P(m), p }; } return null; }
function tbCon(level){
  const hard = level !== "sweet", yes = Math.random() < .45; if(!yes && Math.random() < .4){ const z = twoQ(hard); if(!z) return null; const L = [0, 1].map(k => upTo(z.N.n).filter(v => z.p[v] === k)); return NUMQ({ cat:"tb-con", key:"pc", q:"How many pieces is this network in?", pic:netSVG(z.N, z.P), calc:false, why:() => `${vLst(L[0])} are one piece, and ${vLst(L[1])} are the other. ${hard ? "Lines that cross don’t join the pieces: there is no vertex there." : ""}` }, [F(2, { al:"Pieces", slips:slQ(2, [[1, "Start at A and follow the edges. Can you get to every vertex?"], [z.N.n, "That is the number of vertices."], [z.N.E.length, "That is the number of edges."]]) })], "@0@"); }
  let N, P, p; if(yes){ N = netR(6, 6, 3); if(!N) return null; P = layQ(N, { many:hard ? 2 : 0 }); } else { const z = twoQ(hard); if(!z) return null; ({ N, P, p } = z); } const x = crossN(N, P), far = yes ? upTo(N.n).find(v => v && !joined(N, 0, v)) : upTo(N.n).find(v => p[v] !== p[0]); if(yes && far == null) return null;
  return CH({ cat:"tb-con", key:"cn", q:"Is this network connected?", pic:netSVG(N, P), why:() => `<b>Connected</b> means in one piece: from any vertex you can get to any other. ${yes ? "Here you can." : `Here you can’t get from A to ${LTR[far]}.`}` }, yes ? [["Yes: you can get from any vertex to any other"], [`No: there is no edge from A to ${LTR[far]}`, "It doesn’t have to be one edge. You can go through other vertices."], x ? ["No: some of the lines cross", "Crossing makes no difference. Can you get everywhere?"] : ["No: you can’t go right round it", "You don’t have to be able to go round. Can you get everywhere?"]] : [[`No: you can’t get from A to ${LTR[far]}`], x ? ["Yes: the lines cross each other", "There is no vertex where they cross, so you can’t change lines there."] : ["Yes: it is all one drawing", "It is one drawing, but it is in two pieces."], ["Yes: every vertex is joined to another one", "That isn’t enough. Start at A. Where can you get to?"]]);
}
/* the edge that breaks it */
function tbCut(level){
  for(let t = 0; t < 600; t++){ const N = netR(level === "sweet" ? 6 : 7, level === "sweet" ? 6 : 8, 4); if(!N) continue; const c = EB.cutE(N); if(c.length !== 1) continue; const e = N.E[c[0]], s = piecesN(dropEd(N, c[0])).p, k = s.filter(x => x === s[0]).length; if(Math.min(k, N.n - k) < 2) continue; const P = layQ(N, { many:level === "sweet" ? 0 : 1 }), fl = level !== "sweet" && Math.random() < .5;
    return NETQ({ cat:"tb-cut", key:"ct", q:fl ? "These are the roads between some towns. One road could cut the towns in two if it was flooded. Click that road." : "This network is connected. One edge breaks it into two pieces if you take it out. Click that edge.", why:() => `Without ${eH(e)} there is no way across.` }, { mode:"edge", N, P, okE:c, whyE:i => `There is another way from ${LTR[N.E[i][0]]} to ${LTR[N.E[i][1]]}.` }); } return null;
}
function tbJoin(level){
  const z = twoQ(true); if(!z) return null; const { N, P, p } = z, g = gapsQ(N).find(([a, b]) => p[a] !== p[b]); void level;
  return NETQ({ cat:"tb-join", key:"jn", q:"This network is in two pieces. Add one edge to make it connected.", why:() => `The new edge has to go from one piece to the other: one end at ${orLst(upTo(N.n).filter(v => p[v] === 0))}, and the other end at ${orLst(upTo(N.n).filter(v => p[v] === 1))}.` }, { mode:"join", N, P, base:N.E.length, maxNew:1, sol:{ N:plusEd(N, g) }, chk:M => piecesN(M).c === 1 ? true : "Both ends of that one are in the same piece." });
}
/* which of these is a walk? */
function tbSeq(level){
  for(let t = 0; t < 500; t++){ const { N, P } = SHQ(pick(["dia", "lad", "bow", "env"])), W = EB.genW(N, pick(["path", "trail"]), 3, 4); if(!W) continue; const V = wayV(N, W), bad = []; for(let k = 0; k < 60 && bad.length < 2; k++){ const X = [rnd(0, N.n - 1)]; while(X.length < V.length){ const w = rnd(0, N.n - 1); if(w !== X[X.length - 1]) X.push(w); } const br = upTo(X.length - 1).filter(i => !joined(N, X[i], X[i + 1])); if(br.length !== 1 || bad.some(b => b.X.join() === X.join())) continue; bad.push({ X, i:br[0] }); } if(bad.length < 2) continue;
    return CH({ cat:"tb-seq", key:"sq", q:"Which of these is a walk on this network?", pic:netSVG(N, P), why:() => `${YOU}, so each pair of letters side by side has to be joined.` }, [[`<span class="nb">${seqN(V)}</span>`], ...bad.map(b => [`<span class="nb">${seqN(b.X)}</span>`, `There is no edge from ${LTR[b.X[b.i]]} to ${LTR[b.X[b.i + 1]]}.`])]); } void level; return null;
}
const wkMk = level => { const Z = { sweet:[["dia", "lad", "bow"], ["path", "trail", "walk"]], mild:[["bow", "env", "fish", "hex2"], ["cycle", "circuit", "trail", "path", "walk"]], medium:[["env", "whl", "fish", "tri3"], ["circuit", "cycle", "trail", "path", "walk"]], spicy:[["whl", "sqsq", "tri3", "five"], ["circuit", "trail", "cycle", "walk"]] }[level]; for(let t = 0; t < 300; t++){ const sh = pick(Z[0]), ty = pick(Z[1]), { N, P } = SHQ(sh), k = { path:[3, 4], trail:[4, 6], walk:[3, 5], cycle:[3, 5], circuit:[6, 7] }[ty], W = EB.genW(N, ty, k[0], k[1], (w, x) => w.E2.length <= 1 && w.V2.length <= 2 && !x.e.some((e, j) => j && e === x.e[j - 1])); if(W) return { sh, N, P, W, w:EB.nameW(N, W), V:wayV(N, W) }; } return null; };
const wkPic = z => netSVG(z.N, z.P, { ec:i => z.W.e.includes(i) ? NCOL.hot : null, ew:i => z.W.e.includes(i) ? 4.6 : 2.4, inner:g => { const u = {}; return z.W.e.map((e, i) => { const n = z.W.e.filter(x => x === e).length, k = u[e] = (u[e] || 0) + 1, L = g.L[e]; return numS(L[Math.round((n === 1 ? .5 : k === 1 ? .33 : .67) * (L.length - 1))], i + 1); }).join(""); } });
const wkMq = (z, l) => mqOf("eb", { tab:2, l:l || "mild", kind:"nm", sh:z.sh, N:z.N, P:z.P, W:z.W });
const whyW = z => { const w = z.w, f = LTR[z.V[0]], a = []; a.push(w.E2.length ? `${eH(z.N.E[w.E2[0]])} is used twice` : "No edge is used twice"); a.push(w.V2.length ? `${vLst(w.V2)} ${w.V2.length > 1 ? "are" : "is"} visited twice` : w.cl ? "no vertex is visited twice on the way" : "no vertex is visited twice"); a.push(w.cl ? `it ends where it started, at ${f}` : "it doesn’t end where it started"); return `${a[0]}, ${a[1]}, and ${a[2]}.`; };
const NMQ = { walk:"a walk, and nothing more", trail:"a trail", path:"a path", circuit:"a circuit", cycle:"a cycle" };
function tbThree(level){
  const z = wkMk(level); if(!z) return null; const w = z.w; return FORMQ(Object.assign(wkMq(z), { cat:"tb-three", key:"th", start:"go", stop:"go", q:`Follow this walk: <span class="nb">${seqN(z.V)}</span>`, pic:wkPic(z), same:false, why:() => whyW(z) }), [rowYN("Is any edge used twice?", !!w.E2.length, w.E2.length ? `Look at the numbers on ${eH(z.N.E[w.E2[0]])}.` : "Every edge has only one number on it."), rowYN("Is any vertex visited twice?", !!w.V2.length, w.V2.length ? `Look for ${LTR[w.V2[0]]} in the list.` : w.cl ? "Coming back to the start at the end doesn’t count." : "Every letter in the list is different."), rowYN("Does it end where it started?", w.cl, "Compare the first letter and the last letter.")]);
}
const nameWhy = z => { const w = z.w, v2 = w.V2.length ? LTR[w.V2[0]] : ""; return { walk:"No edge is used twice, so there is a name that says more.", trail:!w.tr ? "An edge is used twice." : w.cl ? "It is a trail, but it also ends where it started. There is a name that says that." : "It is a trail, but no vertex is visited twice either. There is a name that says that.", path:w.cl ? "A path doesn’t come back to its start." : !w.tr ? "An edge is used twice, so its vertices are visited twice." : `${v2} is visited twice.`, circuit:!w.tr ? "An edge is used twice." : !w.cl ? "It doesn’t end where it started." : "It is a circuit, but no vertex is visited twice on the way. There is a name that says that.", cycle:!w.tr ? "An edge is used twice." : !w.cl ? "It doesn’t end where it started." : `${v2} is visited twice on the way round.` }; };
function tbName(level){
  const z = wkMk(level); if(!z) return null; const b = z.w.best, W = nameWhy(z), L = shuffle(["walk", "trail", "path", "circuit", "cycle"].filter(n => n !== b)).slice(0, 3), low = LVN[level] >= 2;
  return CH(Object.assign(wkMq(z, low ? "med" : "mild"), { cat:"tb-name", key:"nm" + b, start:"go", stop:"cl", help:["e2", "v2"], land:"nm", q:`Which name tells you the most about this walk?<br><span class="nb">${seqN(z.V)}</span>`, pic:low ? netSVG(z.N, z.P) : wkPic(z), same:false, why:() => `${whyW(z)} So it is ${NMQ[b]}.` }), [[cap(b)], ...L.map(n => [cap(n), W[n]])], 4);
}
/* make a walk */
const MKW = {
  p3:{ l:"sweet", sh:"lad", q:N => { const L = []; for(let a = 0; a < N.n; a++) for(let b = a + 1; b < N.n; b++) L.push([a, b]); const [a, b] = pick(L.filter(([x, y]) => !joined(N, x, y))); return { a, b, q:`Make a path from ${LTR[a]} to ${LTR[b]}.` }; }, chk:(w, z) => w.V[0] !== z.a && w.V[0] !== z.b ? `It has to start at ${LTR[z.a]}.` : ![z.a, z.b].includes(w.V[w.n]) || w.cl ? `It has to finish at ${LTR[w.V[0] === z.a ? z.b : z.a]}.` : w.V2.length ? `${LTR[w.V2[0]]} is visited twice, so it isn’t a path.` : true, sol:(N, z) => solW(N, w => w.best === "path" && w.V[0] === z.a && w.V[w.n] === z.b, 1, 5), w:() => "A path goes along the edges and never visits a vertex twice." },
  c4:{ l:"sweet,mild", sh:"env", q:() => ({ q:"Make a cycle with exactly 4 edges." }), chk:w => !w.cl ? "It has to end where it started." : w.n !== 4 ? `It has ${edgW(w.n)}.` : w.best !== "cycle" ? "A vertex is visited twice on the way." : true, sol:N => solW(N, w => w.best === "cycle" && w.n === 4, 4, 4), w:() => "A cycle comes back to its start, with no vertex twice on the way." },
  w5:{ l:"mild", sh:"dia", q:() => ({ q:"Make a walk that uses an edge twice." }), chk:w => w.E2.length ? true : "No edge is used twice yet.", sol:N => solW(N, w => w.best === "walk" && w.n === 3, 3, 3), w:() => "Go along an edge, and later go along the same edge again. A walk is allowed to do that." },
  tr:{ l:"mild,medium", sh:"bo2", q:() => ({ q:"Make a trail that isn’t a path." }), chk:w => !w.tr ? `${"An edge is used twice, so it isn’t a trail."}` : !w.V2.length && !w.cl ? "No vertex is visited twice, so it is a path." : !w.V2.length ? { nudge:"That is a cycle, and some books call a cycle a closed path. Make one that visits a vertex twice on the way." } : true, sol:N => solW(N, w => w.best === "trail", 4, 5), w:() => "A trail uses no edge twice. To stop it being a path, visit a vertex twice." },
  cc:{ l:"medium,spicy", sh:"env", q:() => ({ q:"Make a circuit that isn’t a cycle." }), chk:w => !w.cl ? "It has to end where it started." : !w.tr ? "An edge is used twice, so it isn’t a circuit." : !w.V2.length ? "No vertex is visited twice on the way, so it is a cycle." : true, sol:N => solW(N, w => w.best === "circuit", 6, 6), w:() => "Come back to the start with no edge twice, but visit a vertex twice on the way." },
  bk:{ l:"spicy", sh:"lad", q:() => ({ q:"Make a walk that ends where it started, but isn’t a circuit." }), chk:w => !w.cl ? "It has to end where it started." : w.tr ? "No edge is used twice, so it is a circuit." : true, sol:N => solW(N, w => w.cl && !w.tr && w.n === 4, 4, 4), w:() => "Use an edge twice. The shortest one goes along an edge and straight back." },
  p5:{ l:"spicy", sh:"whl", q:() => ({ q:"Make a path that visits every vertex." }), chk:(w, z, N) => w.V2.length || w.cl ? `${w.cl ? "A path doesn’t come back to its start." : `${LTR[w.V2[0]]} is visited twice.`}` : w.V.length < N.n ? `It misses ${orLst(upTo(N.n).filter(v => !w.V.includes(v))).replace(" or ", " and ")}.` : true, sol:N => solW(N, w => w.best === "path" && w.n === N.n - 1, N.n - 1, N.n - 1), w:() => "Every vertex once, and no vertex twice." }
};
const solW = (N, ok, lo, hi) => { for(let t = 0; t < 9000; t++){ const W = { s:rnd(0, N.n - 1), e:[] }, m = rnd(lo, hi); let at = W.s; for(let k = 0; k < m; k++){ const L = inc(N, at), z = pick(L); W.e.push(z[0]); at = z[1]; } const w = EB.nameW(N, W); if(ok(w, W)) return W; } return null; };
function tbMake(level){ const k = pick(Object.keys(MKW).filter(x => MKW[x].l.split(",").includes(level))), M = MKW[k], { N, P } = SHQ(M.sh), z = M.q(N), W = M.sol(N, z); if(!W) return null; return NETQ({ cat:"tb-make", key:"mw" + k, q:z.q, why:() => `${M.w()} One is <span class="nb">${seqN(wayV(N, W))}</span>.` }, { mode:"walk", N, P, lit:z.a != null ? [z.a, z.b] : null, sol:{ W }, chk:(X, w) => M.chk(w, z, N) }); }
/* odd vertices */
const traceN = level => { const lo = LVN[level]; for(let t = 0; t < 400; t++){ if(Math.random() < .5){ const { N, P } = SHQ(pick(lo === 0 ? ["dia", "bow", "k4", "lad"] : lo === 1 ? ["env", "whl", "lad", "fish", "bo2"] : ["win", "sqsq", "five", "hex2", "tri3", "wh3", "fi2"])); return { N, P }; } const n = lo ? 6 : 5, N = netR(n, n + rnd(1, 2), 5); if(!N) continue; const P = layQ(N, { many:lo > 1 ? 1 : 0 }); if(okLay(N, P)) return { N, P }; } return null; };
function tbOdd(level){
  for(let t = 0; t < 60; t++){ const z = traceN(level); if(!z) return null; const o = oddQ(z.N), d = degN(z.N); if(!o.length || o.length === z.N.n) continue; return NETQ({ cat:"tb-odd", key:"od", q:"Click every odd vertex. An odd vertex is one with an odd degree.", why:() => `The degrees are ${degS(z.N)}. The odd ones are ${vLst(o)}.` }, { mode:"tap", N:z.N, P:z.P, ans:o, whyV:v => `${LTR[v]} has degree ${d[v]}, and that is even.` }); } return null;
}
const canL = (n, own) => n === 0 ? [["Yes: there are no odd vertices"], ["No: there is no odd vertex to start at", "With none, you can start anywhere."], ["No: there are too many edges", "How many edges there are makes no difference. Count the odd vertices."], ["Yes, but only if you start at the right vertex", "With no odd vertices, you can start anywhere."]] : n === 2 ? [["Yes: there are 2 odd vertices"], ["No: every degree has to be even", "Two odd ones are allowed: one to start at, and one to finish at."], ["No: there are too many edges", "How many edges there are makes no difference. Count the odd vertices."], ["Yes: you can start anywhere", "Try starting at an even vertex. You get stuck before the end."]] : [[`No: there are ${n} odd vertices`], ["Yes: it is connected", "That isn’t enough. What about the odd vertices?"], ["Yes, if you start at an odd vertex", "That takes care of one, and the finish takes care of another. What about the rest?"], ["No: there are too many edges", "How many edges there are makes no difference. Count the odd vertices."]];
const canWhy = (n, o) => n === 0 ? "Every vertex has its edge ends in pairs: one to come in on, and one to go out on." : n === 2 ? `Start at one odd vertex${o ? `, ${LTR[o[0]]}` : ""}, and finish at the other${o ? `, ${LTR[o[1]]}` : ""}.` : `Going through a vertex uses its edge ends in pairs. An odd vertex has one over, so it has to be the start or the finish. There are ${n} of them${o ? `: ${vLst(o)}` : ""}.`;
function tbCan(level){
  const want = pick([0, 2, 2, 4]); for(let t = 0; t < 200; t++){ const z = traceN(level); if(!z) return null; const o = oddQ(z.N); if(o.length !== want && t < 150) continue; return CH(Object.assign(mqOf("eb", { tab:3, l:"med", kind:"pr", N:z.N, P:z.P }), { cat:"tb-can", key:"cn" + o.length, start:"odd", stop:"can", help:["odd"], land:"can", q:"Could you walk along every edge exactly once?", pic:netSVG(z.N, z.P), same:true, why:() => canWhy(o.length, o) }), canL(o.length), 3); } return null;
}
function tbStart(level){
  for(let t = 0; t < 200; t++){ const z = traceN(level); if(!z) return null; const o = oddQ(z.N); if(o.length !== 2) continue; const d = degN(z.N); return NETQ({ cat:"tb-start", key:"st", q:"You can walk along every edge of this network exactly once, but not from every vertex. Click both of the vertices where you could start.", why:() => `${vLst(o)} are the odd vertices. Start at one of them, and you finish at the other.` }, { mode:"tap", max:2, N:z.N, P:z.P, ans:o, whyV:v => `${LTR[v]} has degree ${d[v]}. If you start there, you get stuck before the end.` }); } return null;
}
/* trace it */
function tbTrace(level){
  const lo = LVN[level], K = [["dia", "bow", "bo2"], ["env", "fish", "wh3", "lad2"], ["sqsq", "tri3", "fi2", "hex2"], ["five", "sqsq", "tri3"]][lo]; let N, P; for(let t = 0; t < 200; t++){ const k = pick(K); if(k === "lad2" || lo === 3 && Math.random() < .5){ N = netR(6, lo === 3 ? 10 : 8, 5, can1); if(!N) continue; P = layQ(N, {}); if(!okLay(N, P)) continue; } else ({ N, P } = SHQ(k)); if(can1(N)) break; N = null; } if(!N) return null;
  const o = oddQ(N), r = routeN(N), ci = !o.length, d = degN(N); return NETQ({ cat:"tb-trace", key:"tr", q:lo === 0 ? "Trace this without lifting your pen: walk along every edge exactly once." : ci ? "Walk along every edge exactly once, and finish where you started." : "Walk along every edge exactly once.", why:() => `${ci ? "Every degree is even, so you can start anywhere, and you finish there too." : `Start at an odd vertex, ${orLst(o)}, and finish at the other one.`} One way is <span class="nb">${seqN(wayV(N, { s:r.s, e:r.e }))}</span>.` },
    { mode:"walk", N, P, H:lo > 1 ? 250 : 236, count:true, sol:{ W:{ s:r.s, e:r.e } }, chk:(W, w) => w.E2.length ? `${eH(N.E[w.E2[0]])} is used twice.` : w.n < N.E.length ? inc(N, w.V[w.n]).some(([i]) => !W.e.includes(i)) ? { invalid:"There are still edges to use. Keep going." } : ci || o.includes(w.V[0]) ? { nudge:`Stuck at ${LTR[w.V[w.n]]}, with ${edgW(N.E.length - w.n)} left. There is a way from ${LTR[w.V[0]]}: undo some of it and go another way.` } : `Stuck, with ${edgW(N.E.length - w.n)} left. You started at ${LTR[w.V[0]]}, which has degree ${d[w.V[0]]}.` : true });
}
/* only the degrees */
function tbDeg(level){
  const want = pick(level === "spicy" ? [0, 2, 4, 4] : [0, 2, 4]); for(let t = 0; t < 500; t++){ const N = netR(pick(level === "spicy" ? [6, 7] : [5, 6]), pick([6, 7, 8, 9]), 5); if(!N) continue; const o = oddQ(N).length; if(o !== want) continue; const D = sortDq(degN(N)); if(new Set(D).size < 2) continue; const m = D.map((x, i) => i), ord = upTo(N.n).sort((a, b) => degN(N)[b] - degN(N)[a]); void m; const M = permN(N, ord.reduce((z, v, i) => { z[v] = i; return z; }, [])), P = layQ(M, {}); 
    return FORMQ(Object.assign(mqOf("eb", { tab:4, l:"med", kind:"dl", d:degN(M), N:M, P }), { cat:"tb-deg", key:"dg" + o, after:true, start:"odd", stop:"odd", q:`A connected network has these degrees:<br><b>${D.join(", ")}</b>`, why:() => `${o ? `${cap(wordN(o))} of the degrees are odd.` : "Every degree is even."} ${canWhy(o)}` }), [rowNum("How many odd vertices?", o, { slips:slQ(o, [[D.length - o, "That is how many are even."], [D.length, "That is how many vertices there are."]]) }), rowYN("Can every edge be used exactly once?", o <= 2, o <= 2 ? "0 or 2 odd vertices is enough, if the network is connected." : "Only two vertices can be the start and the finish."), o <= 2 ? rowYN("Would you finish where you started?", o === 0, o ? "You start at one odd vertex and finish at the other." : "Every vertex has its edge ends in pairs, and that goes for the start too.") : rowPick("What stops it?", [["More than 2 odd vertices"], ["Too many edges", "How many edges there are makes no difference."], ["It isn’t connected", "The question says that it is."]])]); } return null;
}
/* one new edge so that every edge can be used once */
function tbFix(){
  for(let t = 0; t < 900; t++){ const N = netR(6, pick([7, 8, 9]), 4); if(!N) continue; const o = oddQ(N); if(o.length !== 4) continue; const g = gapsQ(N).filter(e => o.includes(e[0]) && o.includes(e[1])); if(!g.length || gapsQ(N).length - g.length < 2) continue; const P = layQ(N, {}); if(!okLay(N, P)) continue; const e = pick(g), M = plusEd(N, e), l = oddQ(M);
    return NETQ({ cat:"tb-fix", key:"fx", q:"You can’t walk along every edge of this network exactly once. Add one edge, so that you can.", why:() => `The odd vertices are ${vLst(o)}. Join two of them, and both become even. That leaves 2 odd ones. With ${eH(e)}, they are ${vLst(l)}.` }, { mode:"join", N, P, base:N.E.length, maxNew:1, sol:{ N:M }, chk:X => { const n = oddQ(X), z = X.E[X.E.length - 1]; return n.length <= 2 ? true : `With ${eH(z)} there are ${n.length} odd vertices: ${vLst(n)}.`; } }); } return null;
}
/* Königsberg */
const konPic = (o) => ePic("eb", { tab:5, l:"sweet", kind:"kon", m:"kon" }, "card", Object.assign({ W:470, H:300, u:13, pad:2, aria:"A map of Königsberg: an island, three other pieces of land, and seven bridges" }, o || {}));
function tbKon(level){
  const kn = { cat:"tb-kon", pic:konPic(), same:false }, mq = mqOf("eb", { tab:5, l:"sweet", kind:"kon", m:"kon" }), ty = pick({ sweet:["deg", "why"], mild:["why", "deg", "odd"], medium:["take", "why"], spicy:["take", "add", "circ"] }[level]);
  if(ty === "deg"){ const v = pick([0, 1, 2, 3]), M = EB.MAPS.kon, d = [5, 3, 3, 3][v]; return NUMQ(Object.assign({ key:"kd", q:`Königsberg had seven bridges. In its network, what is the degree of ${M.land[v].n}, ${M.land[v].w}?`, calc:false, why:() => `${cap(wordN(d))} bridges end there.` }, kn), [F(d, { al:"The degree", slips:slQ(d, [[7, `That is all the bridges. Count the ones that end at ${M.land[v].n}.`], [d === 5 ? 3 : 5, "Look at that piece of land again."]]) })], "@0@"); }
  if(ty === "odd") return NUMQ(Object.assign({ key:"ko", q:"Turn this map into a network. How many of its four vertices are odd?", calc:false, why:() => "The degrees are 5, 3, 3 and 3. They are all odd." }, kn), [F(4, { al:"Odd vertices", slips:slQ(4, [[3, "Look at A as well: five bridges end there."], [0, "1, 3 and 5 are odd."], [7, "That is the number of bridges."]]) })], "@0@");
  if(ty === "why") return CH(Object.assign({ key:"kw", q:"Königsberg had seven bridges. Why couldn’t anyone cross each of them exactly once?", why:() => "The degrees are 5, 3, 3 and 3. Only two of those places could be the start and the finish." }, kn, { eng:mq.eng, mq:mq.mq, start:"back", stop:"odd", land:"so", stepT:{ back:["Make it a network", "One vertex for each piece of land, one edge for each bridge. How many edges end at each vertex?"] } }), [["Four places have an odd number of bridges"], ["There are seven bridges, and 7 is odd", "Think of 7 bridges in a line. You could cross those."], ["The island is in the middle of the river", "Where it is makes no difference."]]);
  const N = EB.mapN(EB.MAPS.kon);
  if(ty === "take"){ const i = rnd(0, 6), e = N.E[i], M = dropEd(N, i), l = oddQ(M); return CH(Object.assign({ key:"kt", q:`Take away one bridge between ${LTR[e[0]]} and ${LTR[e[1]]}. Now you can cross each of the other six exactly once. Where could you start?`, why:() => `The degrees of ${vLst([e[0], e[1]])} go down by 1, so they are even now. ${vLst(l)} are still odd.` }, kn), [[`At ${orLst(l)}`], [`At ${orLst([e[0], e[1]])}`, "Those are even now. Start at an odd one."], ["Anywhere", "That works when there are no odd vertices."], ["Nowhere: it still can’t be done", "Count the odd vertices again."]], 4); }
  if(ty === "add"){ const e = pick([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]), l = oddQ(plusEd(N, e)); return CH(Object.assign({ key:"ka", q:`Build an eighth bridge between ${LTR[e[0]]} and ${LTR[e[1]]}. Can you cross all eight exactly once now?`, why:() => `The degrees of ${vLst(e)} go up by 1, so they are even now. ${vLst(l)} are still odd.` }, kn), [[`Yes, from ${LTR[l[0]]} to ${LTR[l[1]]} or back the other way`], ["No: there are more bridges than before", "More bridges can help. Count the odd vertices."], ["Yes, starting anywhere", "Two vertices are still odd. You have to start at one of those."], [`Yes, from ${LTR[e[0]]} to ${LTR[e[1]]}`, "Those are even now. Start at an odd one."]], 4); }
  return NUMQ(Object.assign({ key:"kc", q:"What is the fewest bridges you could build in Königsberg, so that people can cross every bridge exactly once and finish where they started?", calc:false, why:() => "All four places are odd. One new bridge makes two of them even, so two new bridges make all four even." }, kn), [F(2, { al:"New bridges", slips:slQ(2, [[1, "Then two places are still odd. You can cross them all, but you don’t finish where you started."], [4, "One bridge changes the degree at both of its ends."]]) })], "@0@");
}
/* the street sweeper: every street, and back again */
const SWQ = [["AB BC CD DE EF FA BE", 6, [[0, .5], [.3, .02], [.72, .02], [1, .5], [.72, .98], [.3, .98]]], ["AB BC DE EF AD BE CF", 6, [[0, .06], [.5, .06], [1, .06], [0, .94], [.5, .94], [1, .94]]], ["AB BC CD DE EA BE", 5, [[.5, 0], [1, .42], [.82, 1], [.18, 1], [0, .42]]], ["AB BC CD DA AE BE CE DE", 5, [[0, 0], [1, 0], [1, 1], [0, 1], [.5, .5]]]];
function tbLeast(){
  const [E, n, P] = pick(SWQ), N = NT(LET.slice(0, n), E), o = oddQ(N), m = N.E.length, k = o.length / 2; if(o.length === 4){ const ok = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].some(([a, b, c, d]) => joined(N, o[a], o[b]) && joined(N, o[c], o[d])); if(!ok) return null; } else if(!joined(N, o[0], o[1])) return null;
  return NUMQ({ cat:"tb-least", key:"ls", q:"The edges are streets. A street sweeper has to sweep every street and finish where it started. It can drive along a street twice. What is the fewest streets it has to drive along altogether?", pic:netSVG(N, P), why:() => `The odd vertices are ${vLst(o)}. ${k === 1 ? "The street that joins them is done twice" : "They can be joined in pairs by two streets, and those are done twice"}, so that every degree is even: ${m} + ${k} = ${m + k}.` }, [F(m + k, { al:"Streets", slips:slQ(m + k, [[m, `There are ${o.length} odd vertices, so it can’t get back without doing a street again.`], [2 * m, "Not every street has to be done twice."], [k, "That is how many are done twice. How many is it altogether?"], [m + o.length, "One street done twice fixes both of its ends."]]) })], "@0@ streets");
}
/* around us */
const CTX = [
  { q:"A museum has six rooms, with doors between them. The numbers of doors are 2, 2, 4, 4, 3 and 3. A guard has to go through every door exactly once. Where should she start?", L:[["In a room with 3 doors"], ["In a room with 4 doors", "4 is even. She would get stuck before the end."], ["In any room", "That works only if every room has an even number of doors."]], w:"Two rooms are odd. She starts in one of them and finishes in the other." },
  { q:"A postie walks along every street of a suburb once, and finishes back at the post office. What must be true of the streets?", L:[["An even number of streets meet at every corner"], ["Every street is the same length", "How long a street is makes no difference."], ["Exactly two corners are odd", "Then the postie would finish at the other odd corner."]], w:"Every time the postie goes into a corner along one street, there has to be another one to leave by." },
  { q:"A park has paths that meet at 5 places. The numbers of paths are 3, 3, 3, 3 and 4. Can a ranger walk along every path exactly once?", L:[["No: four places are odd"], ["Yes: start at the place with 4 paths", "Four of the places are odd, wherever you start."], ["Yes: there are only 8 paths", "How many there are makes no difference."]], w:"Only two of the four odd places could be the start and the finish." },
  { q:"A snow plough has to clear every road of a town once. Two of the crossroads have an odd number of roads. What does that mean?", L:[["It can be done, but it finishes at a different place from where it started"], ["It can’t be done", "Two odd ones are allowed: the start and the finish."], ["It can be done from anywhere", "It has to start at one of the two odd ones."]], w:"It starts at one of the odd crossroads and finishes at the other." },
  { q:"A laser cutter draws a pattern of lines. It saves time if it never goes over a line twice or switches off. Which pattern is best for it?", L:[["One where every vertex is even"], ["One with only short lines", "How long a line is makes no difference to that."], ["One where every vertex is odd", "Then most of them have an edge end left over."]], w:"With no odd vertices it can draw the whole pattern in one go, and finish where it started." },
  { q:"A train goes along every track of a small railway exactly once, and stops at a different station from where it started. How many stations are odd?", L:[["2"], ["0", "Then it would finish where it started."], ["1", "The degrees add to an even number, so odd ones come in pairs."]], w:"The start and the finish each have one edge end left over." }
];
function tbCtx(level){ const z = pick(CTX); void level; return CH({ cat:"tb-ctx", key:"cx" + z.q.slice(2, 14), q:z.q, why:() => z.w }, z.L); }
/* always true? */
const TRUEQ = [["Every path is a trail.", 1, "A path never visits a vertex twice, so it can’t use an edge twice."], ["Every trail is a path.", 0, "A trail can visit a vertex twice."], ["Every cycle is a circuit.", 1, "It comes back, and it uses no edge twice."], ["Every circuit is a cycle.", 0, "A circuit can visit a vertex twice on the way round."], ["Every trail is a walk.", 1, "A trail is a walk that uses no edge twice."], ["Every walk is a trail.", 0, "A walk can use an edge twice."], ["An Eulerian circuit is an Eulerian trail.", 1, "It uses every edge exactly once. It also comes back to the start."], ["An Eulerian trail always ends where it started.", 0, "Only an Eulerian circuit has to."], ["In a connected network, any two vertices are joined by an edge.", 0, "You may have to go through other vertices."], ["An Eulerian trail uses every edge exactly once.", 1, "That is what it means."], ["A trail has to use every edge.", 0, "Only an Eulerian trail does."], ["A walk ends where it started.", 0, "It can finish anywhere."]];
function tbTrue(level){ const L0 = level === "sweet" ? TRUEQ.filter((_, i) => [4, 5, 8, 9, 10, 0].includes(i)) : TRUEQ; let L; do L = shuffle(L0).slice(0, 4); while(new Set(L.map(z => z[1])).size < 2); return SORTQ({ cat:"tb-true", key:"tf", q:"Always true, or not?", why:() => L.map(z => z[2]).join(" "), nudge:"No edge twice: a trail. No vertex twice: a path." }, L.map(z => [z[0], z[1] ? "t" : "f"]), [["t", "Always true"], ["f", "Not always"]]); }
/* somebody has it wrong */
const MIS_TB = {
  seven:() => ({ q:"You can’t cross the bridges of Königsberg because there are 7, and 7 is odd.", L:[["It’s how many bridges end at each place that matters"], ["There were really 8 bridges", "There were seven."], ["You could do it by starting on the island", "All four places are odd, so it can’t be done from anywhere."]], w:"All four places have an odd number of bridges, and only two could be the start and the finish." }),
  two:() => ({ q:"A network has 2 odd vertices, so you can’t use every edge once.", L:[["One can be the start, and the other can be the finish"], ["2 is an even number", "It is, but why would that help?"], ["You have to start at an even vertex", "Then you would get stuck."]], w:"Two odd vertices are allowed. More than two aren’t." }),
  any:() => ({ q:"This has 2 odd vertices, so I can start anywhere.", L:[["You have to start at one of the odd ones"], ["You have to start at the biggest degree", "The size makes no difference. Is it odd or even?"], ["You can’t do it at all", "You can: start at one odd vertex and finish at the other."]], w:"You can start anywhere only when there are no odd vertices." }),
  conn:() => ({ q:"Every degree is 2, so there must be an Eulerian circuit.", L:[["It might be in two pieces"], ["The degrees have to be odd", "Even degrees are what you need."], ["A circuit needs a degree of 4", "2 is enough: in along one edge, and out along the other."]], w:"It has to be connected as well. Two triangles have degrees of 2, and you can’t get from one to the other." }),
  path:() => ({ q:"A, B, C, A, D is a path, because no edge is used twice.", L:[["A is visited twice, so it is only a trail"], ["It doesn’t end where it started", "A path isn’t meant to."], ["A path has to use every edge", "It doesn’t. Only an Eulerian trail has to do that."]], w:"No edge twice makes it a trail. A path visits no vertex twice either." }),
  cyc:() => ({ q:"A cycle has to use every edge of the network.", L:[["Only an Eulerian circuit has to do that"], ["Only a path has to do that", "A path never has to use every edge."], ["A cycle uses every edge twice", "It uses no edge twice."]], w:"A cycle comes back to its start, with no vertex twice on the way. It can leave edges out." }),
  cross:() => ({ q:"This network is connected, because the lines cross.", L:[["There is no vertex where they cross"], ["Connected means that no lines cross", "Crossing makes no difference either way."], ["The lines have to be longer", "How long they are means nothing."]], w:"You can’t change from one line to another where they cross. Connected means that you can get from any vertex to any other." }),
  one:() => ({ q:"My network has 1 odd vertex. I start there, and finish at an even one.", L:[["There can’t be exactly 1 odd vertex"], ["You should finish at the odd one", "Count again: could there be just one?"], ["It should have 3 odd vertices", "Odd ones come in pairs."]], w:"The degrees add to twice the number of edges, so the number of odd vertices is always even." })
};
const tbMis = misQ("tb-mis", MIS_TB, { sweet:["cross", "seven", "path"], mild:["seven", "two", "path", "cross"], medium:["any", "two", "cyc", "conn"], spicy:["conn", "one", "cyc", "any"] });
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
   ONLY IN THE MIXED PAPER (mx) — networks with what came before them:
   chance, averages, solids, equations, rates, formulas.
   ===================================================================== */
const gcdN = (a, b) => b ? gcdN(b, a % b) : a, frQ = (a, b) => { const g = gcdN(a, b) || 1; return [a / g, b / g]; }, frS = (a, b) => { const [p, q] = frQ(a, b); return q === 1 ? String(p) : `<span class="fr"><span class="fn">${p}</span><span class="fd">${q}</span></span>`; };
function mxProb(level){
  for(let t = 0; t < 300; t++){ const n = pick(level === "sweet" || level === "mild" ? [5, 6] : [6, 7, 8]), N = netR(n, n + rnd(0, 3), 4); if(!N) continue; const P = layQ(N, {}); if(!okLay(N, P)) continue; const d = degN(N), two = ["medium", "spicy"].includes(level) && Math.random() < .5;
    if(two){ const m = N.E.length, a = N.n * (N.n - 1) / 2; if(m === a) continue; return CH({ cat:"mx-prob", key:"p2", q:"Two different vertices are chosen at random. What is the chance that there is an edge between them?", pic:netSVG(N, P), why:() => `There are ${N.n} × ${N.n - 1} ÷ 2 = ${a} pairs of vertices, and ${m} of them are joined.` }, [[frS(m, a)], [frS(m, 2 * a) , `${N.n} × ${N.n - 1} counts every pair twice.`], [frS(N.n, a), "How many of the pairs are joined? Count the edges."], [frS(1, m), "That is the chance of one of the edges, if you choose an edge."]], 4); }
    const k = pick(level === "sweet" ? ["odd", "d"] : ["odd", "big", "d"]), v0 = pick(d), ok = k === "odd" ? d.filter(x => x % 2).length : k === "big" ? d.filter(x => x > 2).length : d.filter(x => x === v0).length; if(!ok || ok === n) continue; const lab = k === "odd" ? "its degree is odd" : k === "big" ? "its degree is more than 2" : `its degree is ${v0}`;
    return CH({ cat:"mx-prob", key:"p1" + k, q:`One vertex is chosen at random. What is the chance that ${lab}?`, pic:netSVG(N, P), why:() => `The degrees are ${degS(N)}. That is ${ok} out of ${n}.` }, [[frS(ok, n)], [frS(n - ok, n), "That is the chance that it isn’t."], [frS(ok, N.E.length), "One vertex is chosen, not one edge. How many vertices are there?"], [frS(1, n), "That is the chance of one vertex. How many of them fit?"], [frS(ok + 1, n), "Count the ones that fit again."], [frS(ok, 2 * N.E.length), "One vertex is chosen, not one edge end."]].filter((z, i) => i < 4 || ok + 1 < n || i === 5), 4); } return null;
}
function mxMean(level){
  for(let t = 0; t < 400; t++){ const n = pick([5, 6, 8, 10]), m = rnd(n, Math.min(n + 5, 14)), a = 2 * m / n; if(!Number.isInteger(a * 10) || Number.isInteger(a) && Math.random() < .6) continue; if(level === "mild" && Math.random() < .5) return NUMQ({ cat:"mx-mean", key:"m2", q:`A network has ${vtxW(n)}. The mean of their degrees is ${a}. How many edges does it have?`, calc:true, why:() => `The degrees add to ${n} × ${a} = ${2 * m}. Every edge has two ends, so there are ${m} edges.` }, [F(m, { al:"Edges", slips:slQ(m, [[2 * m, "That is the number of edge ends. Every edge has two."]]) })], "@0@ edges"); if(n > 6) continue; const N = netR(n, m, 5); if(!N) continue; const P = layQ(N, {}); if(!okLay(N, P)) continue;
    return NUMQ({ cat:"mx-mean", key:"m1", q:"What is the mean of the degrees in this network?", pic:netSVG(N, P), calc:true, why:() => `The degrees are ${upTo(n).map(v => degN(N)[v]).join(", ")}. They add to ${2 * m}, and ${2 * m} ÷ ${n} = ${a}.` }, [F(a, { al:"The mean", slips:slipL(a, [[m / n, "The degrees add to twice the number of edges."], [2 * m, `That is the total. Share it between the ${n} vertices.`]]) })], "@0@"); } return null;
}
const PRN = { 7:"heptagon", 8:"octagon", 9:"nonagon", 10:"decagon", 12:"dodecagon", 20:"20-sided shape" };
function mxPrism(level){
  const low = level === "sweet" || level === "mild", n = pick(low ? [7, 8, 10] : [9, 10, 12, 20]), py = Math.random() < .5, v = py ? n + 1 : 2 * n, e = py ? 2 * n : 3 * n, f = py ? n + 1 : n + 2, art = /^[aeiou8]/.test(PRN[n]) ? "an" : "a", nm = `The base of a ${py ? "pyramid" : "prism"} is ${art} ${PRN[n]}.`;
  if(low){ const k = pick(["e", "f"]); return NUMQ({ cat:"mx-prism", key:"p" + k + py, q:`${nm} It has ${vtxW(v)} and ${k === "e" ? facW(f) : edgW(e)}. Use Euler’s formula: how many ${k === "e" ? "edges" : "faces"} does it have?`, calc:false, why:() => `${k === "e" ? mm3(v, E1, f) : mm3(v, e, F1)} = 2, so ${k === "e" ? `${E1} = ${e}` : `${F1} = ${f}`}.` }, [F(k === "e" ? e : f, { al:k === "e" ? "Edges" : "Faces", slips:slQ(k === "e" ? e : f, k === "e" ? [[v + f, `${mm3(v, v + f, f)} = 0. It has to make 2.`]] : [[e - v, `${mm3(v, e, e - v)} = 0. It has to make 2.`], [n, "There are the faces at the sides, and what else?"]]) })], `@0@ ${k === "e" ? "edges" : "faces"}`); }
  return FORMQ({ cat:"mx-prism", key:"pn" + py, q:`The base of a ${py ? "pyramid" : "prism"} has ${LV("n")} sides. How many vertices, edges and faces does the ${py ? "pyramid" : "prism"} have?`, why:() => py ? `${LV("n")} + 1 ${MINUS} 2${LV("n")} + ${LV("n")} + 1 = 2, whatever ${LV("n")} is.` : `2${LV("n")} ${MINUS} 3${LV("n")} + ${LV("n")} + 2 = 2, whatever ${LV("n")} is.` }, (() => { const x = LV("n"), A = { a:`${x} + 1`, b:`${x} + 2`, c:`2${x}`, d:`3${x}` }, rw = (lab, r, w) => ({ lab, opts:Object.keys(A).map(k => [k, mathV(A[k])]), ans:r, whys:{ a:w, b:w, c:w, d:w } }); return py ? [rw("Vertices", "a", "The corners of the base, and the point."), rw("Edges", "c", "Round the base, and up to the point from each corner."), rw("Faces", "a", "A triangle on each side of the base, and the base.")] : [rw("Vertices", "c", "The corners of both ends."), rw("Edges", "d", "Round both ends, and along the sides."), rw("Faces", "b", "One on each side of the base, and the two ends.")]; })());
}
function mxEq(level){
  const X = LV("x"); for(let t = 0; t < 300; t++){ const x = rnd(2, 4), sp = level === "spicy", T = sp ? [[2, 0], [1, 1], [1, 0]] : [[1, 0], [1, 1]], D = [rnd(1, 4), rnd(2, 4), rnd(1, 3)], a = T.reduce((s, z) => s + z[0], 0), b = T.reduce((s, z) => s + z[1], 0) + sumA(D), tot = a * x + b; if(tot % 2) continue; const m = tot / 2, ds = T.map(z => z[0] * x + z[1]).concat(D), n = ds.length; if(Math.max(...ds) >= n + 3) continue; /* loops and double edges are allowed, so any even total can be drawn */
    const L = T.map(z => mathV(`${z[0] > 1 ? z[0] : ""}${X}${z[1] ? ` + ${z[1]}` : ""}`)).concat(D.map(String)); return NUMQ({ cat:"mx-eq", key:"eq", q:`The degrees of a network are ${listAnd(L)}. It has ${edgW(m)}. Find ${X}.`, calc:true, why:() => `The degrees add to twice the number of edges: ${mathV(`${a}${X} + ${b} = ${tot}`)}. So ${X} = ${x}.` }, [F(x, { al:"x", neg:true, slips:slipL(x, [[(m - b) / a, "The degrees add to twice the number of edges."], [tot - b, `That is ${a}${X}. Divide by ${a}.`]]) })], `${X} = @0@`); } return null;
}
/* once along every edge: how far, how long? */
function mxRate(level){
  void level; const want = pick([0, 1, 1, 2]); for(let t = 0; t < 500; t++){ const sw = want || Math.random() < .5, z = sw ? pick(SWQ) : null, N = z ? NT(LET.slice(0, z[1]), z[0]) : netR(6, pick([8, 9]), 4, x => !oddN(x).length); if(!N) continue; const P = z ? z[2] : layQ(N, {}); if(!z && !okLay(N, P)) continue; const o = oddN(N), m = N.E.length, k = o.length / 2, tot = m + k; if(k !== want && t < 250) continue; const len = pick([200, 250, 300, 400, 500]), kmh = pick([6, 10, 12, 15]), km = tot * len / 1000, mi = km / kmh * 60; if(!Number.isInteger(mi)) continue; if(k === 2){ const ok = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].some(([a, b, c, d]) => joined(N, o[a], o[b]) && joined(N, o[c], o[d])); if(!ok) continue; } if(k === 1 && !joined(N, o[0], o[1])) continue; if(k > 2) continue;
    const m0 = m * len / 1000 / kmh * 60; return NUMQ({ cat:"mx-rate", key:"rt" + k, q:`The edges are streets, and each one is ${len} m long. A street sweeper goes at ${kmh} km/h. It sweeps every street and finishes where it started. What is the shortest time it can take?`, pic:netSVG(N, P), calc:true, why:() => `${k ? `${vLst(o)} are odd, so ${k === 1 ? "one street has" : "two streets have"} to be done twice: ${tot} streets.` : `Every vertex is even, so each of the ${m} streets is done once.`} That is ${km} km, and ${km} ÷ ${kmh} × 60 = ${mi}.` }, [F(mi, { al:"Minutes", slips:slipL(mi, [k ? [m0, "Some vertices are odd, so it can’t get back without doing a street again."] : null, [km, "That is how many kilometres it goes."], [mi / 60, "That is in hours."]].filter(Boolean)) })], "@0@ minutes"); } return null;
}
const SUBJ = [
  () => ({ k:"f", q:`Make ${F1} the subject of ${mathV(`${VEF1} = 2`)}.`, L:[[mathV(`${F1} = ${E1} ${MINUS} ${V1} + 2`)], [mathV(`${F1} = ${V1} ${MINUS} ${E1} + 2`), `Take ${V1} away from both sides, and add ${E1} to both sides.`], [mathV(`${F1} = ${E1} ${MINUS} ${V1} ${MINUS} 2`), "The 2 stays as it is."], [mathV(`${F1} = 2 ${MINUS} ${V1} ${MINUS} ${E1}`), `Add ${E1} to both sides: it was being taken away.`]], w:`Add ${E1} and take away ${V1}: ${mathV(`${F1} = 2 ${MINUS} ${V1} + ${E1}`)}, which is the same.` }),
  () => ({ k:"e", q:`Make ${E1} the subject of ${mathV(`${VEF1} = 2`)}.`, L:[[mathV(`${E1} = ${V1} + ${F1} ${MINUS} 2`)], [mathV(`${E1} = ${V1} + ${F1} + 2`), `Add ${E1} to both sides, and then take 2 away.`], [mathV(`${E1} = 2 ${MINUS} ${V1} ${MINUS} ${F1}`), `${E1} is being taken away. Add it to both sides first.`], [mathV(`${E1} = ${V1} ${MINUS} ${F1} + 2`), `${F1} is added in the formula, so it stays added on that side.`]], w:`Add ${E1} to both sides, and take 2 away from both sides.` }),
  () => ({ k:"d", q:`A network has ${E1} edges and ${LV("n")} vertices, and every vertex has the same degree, ${LV("d")}. So ${mathV(`${LV("n")}${LV("d")} = 2${E1}`)}. Which formula gives ${LV("d")}?`, L:[[mathV(`${LV("d")} = 2${E1} ÷ ${LV("n")}`)], [mathV(`${LV("d")} = 2${E1} ${MINUS} ${LV("n")}`), `${LV("n")} multiplies ${LV("d")}. Divide to undo that.`], [mathV(`${LV("d")} = ${LV("n")} ÷ 2${E1}`), "That is upside down."], [mathV(`${LV("d")} = ${E1} ÷ 2${LV("n")}`), "The 2 goes with the edges: each of them has two ends."]], w:`Divide both sides by ${LV("n")}.` }),
  () => ({ k:"t", q:`In a planar graph in one piece, ${mathV(`${E1} = 3${V1} ${MINUS} 6`)}. Put that into ${mathV(`${VEF1} = 2`)}. What is ${F1}?`, L:[[mathV(`${F1} = 2${V1} ${MINUS} 4`)], [mathV(`${F1} = 2${V1} ${MINUS} 8`), `${V1} ${MINUS} 3${V1} + 6 + ${F1} = 2. Take 6 away from both sides.`], [mathV(`${F1} = 2${V1} + 8`), `Taking away 3${V1} ${MINUS} 6 means ${MINUS}3${V1} + 6.`], [mathV(`${F1} = 4 ${MINUS} 2${V1}`), `The 2${V1} is taken away on the left, so it is added on the right.`]], w:`${V1} ${MINUS} (3${V1} ${MINUS} 6) + ${F1} = 2, so ${MINUS}2${V1} + 6 + ${F1} = 2, and ${F1} = 2${V1} ${MINUS} 4.` })
];
function mxSubj(){ const z = pick(SUBJ)(); return CH({ cat:"mx-subj", key:"sj" + z.k, q:z.q, why:() => z.w }, z.L, 4); }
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
