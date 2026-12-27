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
