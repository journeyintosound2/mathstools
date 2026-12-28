/* =====================================================================
   VARIATION AND RATES OF CHANGE A (PATH): DIRECT AND INVERSE VARIATION —
   STUDENT QUIZZES (2026-12-25)          built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/variation-quiz/parts/*.js, the card, the marking and the
   page of the linear family, the form and the moving grid of the
   non-linear and functions families, and the engine of the teaching tool
   Same Graph, Different Story (ENG.sg), cut and wrapped by engines.py. Fix
   the engine in its tool (or in tools/relate), then re-run
   tools/variation-quiz/build.py.

   Two pages, one engine (window.VRQ.scope): Direct, Inverse or Neither?
   (kd) · Find k, Then Use It (fk). Each runs Sweet to Spicy, ten
   questions. Stage 5 (Path): MA5-RAT-P-01.

   Direct variation: y ÷ x stays the same. Inverse variation: x × y stays
   the same. "One goes up and the other goes down" is not enough, and
   neither is one pair of numbers: test every pair.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   picture alone, and the steps on request (recorded). Spicy: the picture
   alone; the steps only after checking.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"kd", tool:"variation-direct-inverse-or-neither-student-quiz", title:"Direct, Inverse or Neither?", short:"Direct, Inverse, Neither", mastery:"variation-direct-inverse-or-neither" }, window.VRQ || {});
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
ENG.ol = (function(HOOK){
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
     THE TOOL: its units, levels, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const LVN = { a:"Getting started", b:"Core", c:"Going further" }, LVL = () => S.set.lvl;
  const STORE = "mmt.oneLineTwoUnits.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Make the graph", 2:"Read it both ways", 3:"Off the edge", 4:"Does it start at zero?", 5:"Swap the axes" };
  const SET0 = { tab:1, lvl:"b", k1:"mix", u:"mix", k4:"mix", hand:true, est:true };

  /* ---------------- units ----------------
     n the name (more than one), one the name of a single one, s the symbol, when there is one */
  const U = (n, one, s) => ({ n, one, s:s || "" });
  const UN = {
    mile:U("miles", "mile"), km:U("kilometres", "kilometre", "km"), inch:U("inches", "inch"), cm:U("centimetres", "centimetre", "cm"), hand:U("hands", "hand"), foot:U("feet", "foot"), m:U("metres", "metre", "m"),
    cup:U("cups", "cup"), mL:U("millilitres", "millilitre", "mL"), tbsp:U("tablespoons", "tablespoon"), gal:U("US gallons", "US gallon"), L:U("litres", "litre", "L"),
    kg:U("kilograms", "kilogram", "kg"), lb:U("pounds", "pound"), acre:U("acres", "acre"), ha:U("hectares", "hectare", "ha"),
    ms:U("metres per second", "metre per second", "m/s"), kmh:U("kilometres per hour", "kilometre per hour", "km/h"), knot:U("knots", "knot"), psi:U("psi", "psi", "psi"), kPa:U("kilopascals", "kilopascal", "kPa"),
    C:U("degrees Celsius", "degree Celsius", "°C"), F:U("degrees Fahrenheit", "degree Fahrenheit", "°F"), K:U("kelvins", "kelvin", "K")
  };
  const NBS = "\u00a0";
  /* an amount with its unit; it never breaks across lines */
  const uv = (u, v, dp) => `${vs(v, dp)}${NBS}${(u.s || (Math.abs(v) === 1 ? u.one : u.n)).replace(/ /g, NBS)}`;
  const uS = u => u.s || u.n;                                  /* on the board, where there is little room */
  const axT = u => cap(u.n) + (u.s && u.s !== u.n ? ` (${u.s})` : "");

  /* ---------------- pairs of units: every one goes through (0, 0) ----------------
     f the one fact [a, b]; ex true when it is exact (the others are rounded, and say "about"); q what is measured; cmp the words for a unit that is less and one that is more
     gx, gy the scale [numbers every, small squares every]; Y the top of the graph (the right-hand end is always 10 times the fact)
     go what to read from a to b, ret from b back to a: [number, sentence]; off numbers past the edge: { v, base, mult, say }, two a number made of pieces */
  const PAIRS = [
    { id:"cup", lv:"a", a:UN.cup, b:UN.mL, t:"In the kitchen", s:"Volume", ex:true, f:[1, 250], q:"volume", none:"nothing in the jug", cmp:["smaller", "bigger"], gx:[1, 1], gy:[500, 100], Y:2500,
      go:[[6, "A soup needs 6 cups of stock."], [3, "A recipe needs 3 cups of milk."]], ret:[[2000, "You have 2 litres of milk: that is 2000 mL."], [1500, "A bottle holds 1500 mL."]], off:[{ v:60, base:6, mult:10, say:"A school fair makes 60 cups of lemonade." }], two:[14, [10, 4]] },
    { id:"inch", lv:"a", a:UN.inch, b:UN.cm, t:"On the ruler", s:"Length", f:[2, 5], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[2, 1], gy:[10, 5], Y:50,
      go:[[12, "An old ruler is 12 inches long."], [16, "A pizza is 16 inches across."]], ret:[[45, "A shelf is 45 cm deep."], [35, "A box is 35 cm wide."]], off:[{ v:60, base:6, mult:10, say:"A roll of tape is 60 inches long." }], two:[32, [20, 12]] },
    { id:"hand", lv:"a", a:UN.hand, b:UN.cm, t:"How tall is the horse?", s:"Length", f:[2, 20], q:"height", none:"no height at all", cmp:["shorter", "longer"], gx:[2, 1], gy:[20, 10], Y:200, whole:true,
      go:[[15, "A horse is 15 hands high."], [17, "A Clydesdale is 17 hands high."]], ret:[[120, "A pony is 120 cm high."], [130, "A pony is 130 cm high."]] },
    { id:"tbsp", lv:"a", a:UN.tbsp, b:UN.mL, t:"In the kitchen", s:"Volume", ex:true, f:[1, 20], q:"volume", none:"nothing in the jug", cmp:["smaller", "bigger"], gx:[1, 1], gy:[20, 10], Y:200, note:"An Australian tablespoon is 20 mL. In most other countries it is 15 mL.",
      go:[[4, "A cake needs 4 tablespoons of oil."], [6, "A curry needs 6 tablespoons of stock."]], ret:[[140, "A small tin holds 140 mL of coconut milk."], [160, "A glass holds 160 mL."]], off:[{ v:50, base:5, mult:10, say:"A camp kitchen uses 50 tablespoons of oil." }], two:[13, [10, 3]] },
    { id:"mile", lv:"b", a:UN.mile, b:UN.km, t:"A road trip in the USA", s:"Distance", f:[5, 8], q:"distance", none:"no distance at all", cmp:["shorter", "longer"], gx:[10, 2], gy:[10, 2], Y:80,
      go:[[30, "A sign says it is 30 miles to the next town."], [35, "A sign says 35 miles to the lake."]], ret:[[42, "A marathon is about 42 km."], [70, "You have driven 70 km."]], off:[{ v:300, base:30, mult:10, say:"The next city is 300 miles away." }, { v:400, base:40, mult:10, say:"The coast is 400 miles away." }], two:[130, [50, 50, 30]] },
    { id:"kg", lv:"b", a:UN.kg, b:UN.lb, t:"How heavy is it?", s:"Mass", f:[5, 11], q:"mass", none:"no mass at all", cmp:["lighter", "heavier"], gx:[10, 2], gy:[20, 5], Y:120,
      go:[[20, "A bag of dog food has a mass of 20 kg."], [30, "A dog has a mass of 30 kg."]], ret:[[50, "Many airlines in the USA have a limit of 50 pounds for a bag."], [80, "A crate is marked 80 pounds."]], off:[{ v:500, base:50, mult:10, say:"A horse has a mass of 500 kg." }], two:[120, [50, 50, 20]] },
    { id:"foot", lv:"b", a:UN.foot, b:UN.m, t:"Feet and metres", s:"Length", f:[10, 3], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[20, 5], gy:[5, 1], Y:30,
      go:[[60, "A yacht is 60 feet long."], [40, "A bus is 40 feet long."]], ret:[[25, "A pool is 25 m long."], [15, "A shed is 15 m long."]], off:[{ v:30000, base:30, mult:1000, say:"A plane is flying at 30 000 feet." }], two:[130, [100, 30]] },
    { id:"acre", lv:"b", a:UN.acre, b:UN.ha, t:"On the farm", s:"Area", f:[5, 2], q:"area", none:"no land at all", cmp:["smaller", "bigger"], gx:[10, 2], gy:[5, 1], Y:20,
      go:[[30, "A horse property is 30 acres."], [40, "An orchard is 40 acres."]], ret:[[14, "A vineyard is 14 hectares."], [6, "A paddock is 6 hectares."]], off:[{ v:400, base:40, mult:10, say:"An old map says a farm is 400 acres." }], two:[80, [50, 30]] },
    { id:"speed", lv:"b", a:UN.ms, b:UN.kmh, t:"How fast is that?", s:"Speed", ex:true, f:[5, 18], q:"speed", none:"standing still", cmp:["slower", "faster"], gx:[10, 2], gy:[20, 5], Y:180,
      go:[[10, "A very fast sprinter runs at about 10 m/s."], [30, "A bird dives at 30 m/s."]], ret:[[60, "The speed limit is 60 km/h."], [100, "The speed limit is 100 km/h."]], off:[{ v:250, base:25, mult:10, say:"A passenger plane flies at about 250 m/s." }], two:[80, [50, 30]] },
    { id:"screen", lv:"c", a:UN.inch, b:UN.cm, t:"Inches and centimetres", s:"Length", ex:true, f:[10, 25.4], q:"length", none:"no length at all", cmp:["shorter", "longer"], gx:[10, 2], gy:[50, 10], Y:260,
      go:[[55, "A TV screen is 55 inches from corner to corner."], [32, "A monitor is 32 inches from corner to corner."]], ret:[[180, "A surfboard is 180 cm long."], [204, "A door is 204 cm high."]], off:[{ v:4000, base:40, mult:100, say:"A string of lights is 4000 inches long." }], two:[120, [100, 20]] },
    { id:"knot", lv:"c", a:UN.knot, b:UN.kmh, t:"Wind at sea", s:"Speed", f:[10, 18.5], q:"speed", none:"no wind at all", cmp:["slower", "faster"], gx:[10, 2], gy:[20, 5], Y:200,
      go:[[34, "A gale is a wind of 34 knots or more."], [26, "A strong wind warning starts at 26 knots."]], ret:[[100, "The wind gusts to 100 km/h."], [80, "The wind gusts to 80 km/h."]], off:[{ v:480, base:48, mult:10, say:"A plane is flying at 480 knots." }], two:[130, [100, 30]] },
    { id:"gallon", lv:"c", a:UN.gal, b:UN.L, t:"Filling up in the USA", s:"Volume", f:[5, 19], q:"volume", none:"an empty tank", cmp:["smaller", "bigger"], gx:[10, 2], gy:[20, 5], Y:200,
      go:[[14, "A car’s tank holds 14 US gallons."], [26, "A truck’s tank holds 26 US gallons."]], ret:[[100, "A fish tank holds 100 L."], [50, "A car’s tank holds 50 L."]], off:[{ v:300, base:30, mult:10, say:"A rainwater tank holds 300 US gallons." }], two:[65, [50, 15]] },
    { id:"tyre", lv:"c", a:UN.psi, b:UN.kPa, t:"At the tyre pump", s:"Pressure", f:[10, 69], q:"pressure", none:"no pressure at all", cmp:["less", "more"], gx:[10, 2], gy:[100, 20], Y:700,
      go:[[33, "The gauge on a tyre pump says 33 psi."], [65, "A bike tyre is pumped up to 65 psi."]], ret:[[250, "A sticker on the car says 250 kPa."], [300, "A scooter tyre needs 300 kPa."]], off:[{ v:3000, base:30, mult:100, say:"A diver’s tank is filled to 3000 psi." }], two:[130, [100, 30]] }
  ];
  const pairBy = id => PAIRS.find(p => p.id === id);

  /* ---------------- pairs that don't start at zero ---------------- */
  const ZERO = {
    temp:{ id:"temp", a:UN.C, b:UN.F, m:rat(9, 5), c:32, Xw:[0, 50], Y:140, gx:[10, 5], gy:[20, 10], t:"°C and °F", s:"Temperature", ex:true, freeze:"Water freezes at 0 °C, and that is 32 °F.", oth:"kelvin", othT:"°C and kelvins", othW:"0 °C is about 273 K, so the zeros don’t line up there either.",
      v:[[20, 200, "An oven is set to 200 °C.", "A nice spring day is 20 °C."], [10, 100, "Water boils at 100 °C.", "A cool morning is 10 °C."]] },
    kelvin:{ id:"kelvin", a:UN.C, b:UN.K, m:rat(1, 1), c:273, Xw:[0, 50], Y:400, gx:[10, 5], gy:[50, 10], t:"°C and kelvins", s:"Temperature", ex:false, freeze:"Scientists use kelvins. Water freezes at 0 °C, and that is about 273 K.", oth:"temp", othT:"°C and °F", othW:"0 °C is 32 °F, so the zeros don’t line up there either.",
      v:[[20, 200, "An oven is set to 200 °C.", "A nice spring day is 20 °C."], [10, 100, "Water boils at 100 °C.", "A cool morning is 10 °C."]] }
  };

  /* ---------------- equations to draw: y = kx ---------------- */
  const EQK = { a:[[2, 1], [3, 1], [5, 1], [4, 1]], b:[[5, 2], [3, 2], [1, 2], [6, 5], [5, 1], [12, 1]], c:[[3, 4], [2, 3], [18, 5], [8, 5], [5, 4], [2, 5]] };

  /* ---------------- a scale for any graph: numbers every M, small squares every m ---------------- */
  const NICE = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6];
  const lead = M => +String(M).replace(/[0.]/g, "")[0], small = M => r6(M / (lead(M) === 2 ? 4 : 5));
  function gridOf(top, n){ const M = NICE.find(z => top / z <= (n || 8) + 1e-9) || 1e6; return [M, small(M)]; }
  const upTo = (v, M) => r6(Math.ceil(v / M - 1e-9) * M);

  /* ---------------- questions ---------------- */
  const DEFQ = {
    1:() => ({ tab:1, kind:"fact", id:"mile", lvl:LVL() }), 2:() => ({ tab:2, kind:"pair", id:"mile", i:0, j:0, lvl:LVL() }), 3:() => ({ tab:3, kind:"pair", id:"mile", i:0, lvl:LVL() }),
    4:() => ({ tab:4, kind:"temp", i:0, lvl:LVL() }), 5:() => ({ tab:5, kind:"pair", id:"mile", lvl:LVL() })
  };
  [1, 2, 3, 5].forEach(t => { const f = DEFQ[t]; DEFQ[t] = () => { const q = f(), P = S.set.u !== "mix" && pairBy(S.set.u); q.id = P && (t !== 3 || P.off) ? P.id : { a:"cup", b:"mile", c:t === 2 ? "knot" : "gallon" }[LVL()]; return q; }; });
  let lastIds = [];
  function makeQ(t, set){
    const lvl = set.lvl, m = (k, l) => k === "mix" ? pick(l) : k;
    if(t === 4) return { tab:4, kind:m(set.k4, ["temp", "temp", "kelvin"]), i:rnd(0, 1), lvl };
    if(t === 1 && m(set.k1, ["fact", "fact", "eq"]) === "eq") return { tab:1, kind:"eq", k:pick(EQK[lvl]), lvl };
    let L = PAIRS.filter(p => (set.u === "mix" ? p.lv === lvl : p.id === set.u) && (t !== 3 || p.off)); if(!L.length) L = PAIRS.filter(p => p.lv === lvl && p.off);
    const F = L.filter(p => !lastIds.includes(p.id)), P = pick(F.length ? F : L); lastIds = [P.id].concat(lastIds).slice(0, L.length > 2 ? 2 : 1);
    return { tab:t, kind:t === 1 ? "fact" : "pair", id:P.id, i:rnd(0, 1), j:rnd(0, 1), lvl };
  }
  /* the name of one of them: dollars → dollar, inches → inch */
  const one1 = n => n === "feet" ? "foot" : /(ch|sh|x|ss)es$/i.test(n) ? n.slice(0, -2) : /[^s]s$/i.test(n) ? n.slice(0, -1) : n;
  /* a pair the class typed: a scale is made for it */
  function ownPair(o){
    const [A, B] = o.f, X = r6(10 * A), y1 = r6(10 * B), gx = gridOf(X), gy = gridOf(y1);
    return { id:"own", a:U(o.a, one1(o.a)), b:U(o.b, one1(o.b)), t:"Your own", s:`${cap(o.a)} and ${o.b}`, f:o.f, ex:true, own:true, q:"amount", none:"nothing at all", cmp:["worth less", "worth more"], gx, gy, Y:upTo(y1, gy[0]),
      go:[[r6(6 * A), ""], [r6(4 * A), ""]], ret:[[r6(7 * B), ""], [r6(3 * B), ""]], off:[{ v:r6(60 * A), base:r6(6 * A), mult:10, say:"" }], two:[r6(13 * A), [r6(10 * A), r6(3 * A)]] };
  }
  /* everything a question needs that can be worked out from it */
  function derive(q){
    if(q.kind === "eq"){ const k = rat(q.k[0], q.k[1]), X = k.d === 3 || k.d === 4 ? 12 : 10, y1 = r6(k.v * X), gy = gridOf(y1), Y = upTo(y1, gy[0]); return { eq:true, k, kv:k.v, X, Y, gx:[k.d === 3 || k.d === 4 ? 2 : 1, k.d === 3 || k.d === 4 ? 1 : 1], gy, far:[X, y1] }; }
    if(q.tab === 4){ if(q.kind === "own4" || q.o){ const o = q.o, X = 50, y1 = o.c + o.m * X, gy = gridOf(y1, 7); return { z:true, P:{ id:"own4", a:U(o.a, one1(o.a)), b:U(o.b, one1(o.b)), own:true, ex:true, t:"Your own", s:`${cap(o.a)} and ${o.b}` }, m:rat(o.m, 1), c:o.c, X, Y:upTo(y1, gy[0]), gx:[10, 5], gy, v:20, v2:200, say:"", say0:"" }; }
      const Z = ZERO[q.kind], v = Z.v[q.i || 0]; return { z:true, P:Z, m:Z.m, c:Z.c, X:Z.Xw[1], Y:Z.Y, gx:Z.gx, gy:Z.gy, v:v[0], v2:v[1], say:v[2], say0:v[3] }; }
    const P = q.own ? ownPair(q.o) : pairBy(q.id), k = rat(P.f[1], P.f[0]), X = r6(10 * P.f[0]), R = { P, k, kv:P.f[1] / P.f[0], X, Y:P.Y, gx:P.gx, gy:P.gy, far:[X, r6(10 * P.f[1])] };
    if(q.tab === 2) Object.assign(R, { go:P.go[q.i || 0], ret:P.ret[q.j || 0] }); if(q.tab === 3) Object.assign(R, { off:P.off[(q.i || 0) % P.off.length], two:P.two }); return R;
  }
  function okQ(){ return { ok:true }; }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0, lvl:0 }));
  function outcomeOf(q){
    return ["MA5-RAT-P-01", q.kind === "eq" ? "Path: graph equations representing direct variation" : q.tab === 4 ? "Path: linear conversion graphs, and which ones are direct variation" : q.tab === 1 ? "Path: make a linear conversion graph, and graph direct variation" : "Path: use linear conversion graphs to convert from one unit to another", true];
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
  /* questions whose answer moves in on the board */
  const REVEAL = ["zero", "more", "scale", "far", "check", "eq", "grad", "est", "read", "back", "stuck", "zoom", "two", "why", "try", "start", "change", "two5", "prod"];
  const x_ = LV("x"), y_ = LV("y"), an = u => `one ${u.one}`, abt = P => P.ex ? "" : "about ", ea = P => P.ex ? "=" : "≈";
  /* a number to 3 figures, and whether that is all of it */
  const sf3 = v => { const a = Math.abs(v); return a === 0 ? 0 : clamp(2 - Math.floor(Math.log10(a) + 1e-9), 0, 6); }, n3 = v => isInt(r6(v * 100)) || Math.abs(v) >= 100 && isInt(r6(v * 10)) ? vs(v) : vs(v, sf3(v)), ex3 = v => Math.abs(+(v.toFixed(Math.max(2, sf3(v)))) - v) < 1e-9, eq3 = v => (ex3(v) ? "= " : "≈ ") + n3(v);
  /* what can be read from the graph: to about half of a small square */
  /* hands are whole numbers here: 15.2 hands means 15 hands and 2 inches, not a decimal */
  const rdS = s => s === 1 && S.R && S.R.P && S.R.P.whole ? 1 : lead(s) === 5 ? s / 5 : s / 2, onG = (v, s) => isInt(r6(v / rdS(s))), rdV = (v, s) => onG(v, s) ? v : r6(Math.round(v / rdS(s)) * rdS(s));
  const rdT = (P, u, v, s) => (P.ex && onG(v, s) ? "" : "about ") + uv(u, rdV(v, s));
  /* a number in front of x: thirds and quarters stay fractions, the others are decimals */
  const frc = r => r.d === 3 || r.d === 4 || r.d === 6, qH = r => frc(r) ? FR(vs(r.n), vs(r.d)) : n3(r.v), qT = r => frc(r) ? ratT(r) : n3(r.v);
  const kH = R => R.eq ? qH(R.k) : ex3(R.kv) ? n3(R.kv) : FR(vs(R.P.f[1]), vs(R.P.f[0])), kT = R => R.eq ? qT(R.k) : n3(R.kv);
  const eqK = R => EQ(`${y_} = ${PU(kH(R))}${x_}`), factT = P => `${uv(P.a, P.f[0])} is ${abt(P)}${uv(P.b, P.f[1])}`;
  const PTT = (a, b) => `<span class="nw">(${vs(a)}, ${vs(b)})</span>`;
  /* two more choices that are not the answer, nor close to it. L = [[value, why] …] in the order they are wanted */
  const others = (ok, gap, L, f, more) => { const out = [], ok1 = v => v > 0 && isFinite(v) && Math.abs(v - ok) >= gap - 1e-9 && f(v) !== f(ok) && !out.some(z => Math.abs(z[0] - v) < gap - 1e-9 || f(z[0]) === f(v)); for(const [v, why] of L) if(out.length < 2 && ok1(v)) out.push([v, why]); for(const m of [2, -2, 3, -3, 4, 5, 6]) if(out.length < 2 && ok1(r6(ok + m * gap))) out.push([r6(ok + m * gap), more]); return out; };
  function stepsFor(add0, q, R, set){
    const add = (id, t, tip, o) => {
      if(o && o.ask && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id);
      if(o && o.ask) o.ask.q = NB(o.ask.q);
      /* what an answer gives away goes in the record once it has been answered */
      if(o && o.ask && o.w) o.w = o.w.map(x => Object.assign(typeof x === "string" ? { h:x } : x, x.gate === false ? {} : { gate:id }));
      add0(id, t, tip, o);
    };
    [null, q.kind === "eq" ? stepsEq : stepsMake, stepsRead, stepsEdge, stepsZero, stepsSwap][q.tab](add, q, R, set);
  }
  const ratioT = (P, rows, ops) => `<table class="rtp"><tr><th>${cap(P.a.n)}</th><th>${cap(P.b.n)}</th></tr>${rows.map((r, i) => `${i && ops && ops[i - 1] ? `<tr><td class="op">${ops[i - 1]}</td><td class="op">${ops[i - 1]}</td></tr>` : ""}<tr class="${r[2] || ""}"><td>${r[0]}</td><td class="cT">${r[1]}</td></tr>`).join("")}</table>`;

  /* the pairs so far, and what the fact was multiplied by to get each one */
  function pairsT(){
    const [A, B] = S.R.P.f, L = [[1, ""], [0, "zero"], [2, "more"], [10, "far"], [4, "check"]].filter(z => !z[1] || IDX[z[1]] != null && (ST[IDX[z[1]]].ask ? told(z[1]) : doneS(z[1])));
    return `<table class="rtp prs"><tr><th>${cap(S.R.P.a.n)}</th><th>${cap(S.R.P.b.n)}</th><th></th></tr>${L.map(([n, id]) => `<tr${id ? "" : ' class="fct"'}><td>${vs(n * A)}</td><td class="cT">${vs(n * B)}</td><td class="op">${n > 1 ? `the fact × ${n}` : n ? "the fact" : ""}</td></tr>`).join("")}</table>`;
  }

  /* ---------------- tab 1: one fact draws the whole graph ---------------- */
  function drawStep(add, set, far, w){
    if(set.hand) add("draw", "Draw the line", "", { dur:900, hands:true, sideKey:"draw", side:drawCard, tipNow:() => S.live && S.live.dok ? "It goes through (0, 0) and the far point: that is the whole graph." : "Turn the line about (0, 0): drag its end until it goes through the far point.", w });
    else add("draw", "Draw the line", "Put the ruler on (0, 0) and on the far point. That is the whole graph.", { dur:1600, w });
  }
  function stepsMake(add, q, R, set){
    const P = R.P, [A, B] = P.f, a = P.a, b = P.b, lv = q.lvl || "b", d = r6(B - A), up = d > 0, far = R.far, xq = r6(4 * A), yq = r6(4 * B);
    add("zero", "Start with 0", `You know one pair. There is another that you always know.`, { ask:{ ms:900, q:`What is 0 ${a.n} in ${b.n}?`, ok:"a", opts:[["a", `0 ${uS(b)}`], ["b", `${vs(up ? d : B)} ${uS(b)}`], ["c", "You can’t tell"]], why:{ a:`Yes: ${P.none} is 0 in any unit.`, b:`0 ${a.n} is ${P.none}. That is 0 in any unit.`, c:`You can: 0 ${a.n} is ${P.none}, and that is 0 in any unit.` } }, w:[{ h:pairsT, tab:true, gate:false }] });
    add("more", "Make another pair", `Look at how you get from ${vs(A)} to ${vs(2 * A)}.`, { ask:{ ms:1100, q:`What goes with ${uv(a, 2 * A)}?`, ok:"a", opts:[["a", uv(b, 2 * B)], ["b", uv(b, r6(A + B))], ["c", uv(b, 4 * B)]], why:{ a:`Yes: twice as many ${a.n}, so twice as many ${b.n}.`, b:`That adds ${vs(A)} to both. But every extra ${A === 1 ? a.one : `${vs(A)} ${a.n}`} is another ${uv(b, B)}.`, c:`That is ${vs(B)} × 4. ${vs(2 * A)} is only ${vs(A)} × 2.` } } });
    add("swing", "Stand one scale up", `Watch the pairs. Go up from the ${a.n} and across from the ${b.n}: every pair becomes a point.`, { dur:3600, w:[SENT("Every pair is a point on the graph.")] });
    if(lv === "c" && R.gy[0] !== B && R.gy[0] > 1 && B > 1){ const M = R.gy[0]; add("scale", "Choose a scale", `The numbers up the side have to go as far as ${vs(R.Y)}.`, { ask:{ ms:900, q:"What should the numbers up the side go up in?", ok:"a", opts:[["a", `${vs(M)}s`], ["b", `${vs(B)}s`], ["c", "1s"]], why:{ a:`Yes: they fit, and it is easy to read between them.`, b:`Then ${vs(B)}, ${vs(2 * B)} and ${vs(3 * B)} are easy to plot. Try to find ${vs(M * 2)}, and it is hard.`, c:`That is ${vs(R.Y)} numbers up the side. They won’t fit.` } } }); }
    if(lv === "a") add("far", "One more point, far away", `10 times the fact: ${uv(a, far[0])} is ${abt(P)}${uv(b, far[1])}. A point far from (0, 0) makes a better line.`, { dur:1500 });
    else add("far", "Which point helps most?", "Imagine you plot each point a tiny bit too high.", { ask:{ ms:1300, q:"You have (0, 0). Which second point makes the best line?", ok:"a", opts:[["a", PTT(...far)], ["b", PTT(A, B)], ["c", "It makes no difference"]], why:{ a:"Yes. Far from (0, 0), a small slip hardly moves the line.", b:`It is on the line. But plot it 1 mm too high, and the line is 10 mm too high at ${vs(far[0])}.`, c:"They are both on the line. Look at what a small slip does to each one." } } });
    drawStep(add, set, far);
    const cw = others(yq, Math.max(1e-6, B * .3), [[r6(xq + d), `That is ${up ? `${vs(d)} more` : `${vs(-d)} less`} than ${vs(xq)}. The difference doesn’t stay the same: it is ${vs(2 * Math.abs(d))} at ${uv(a, 2 * A)}.`], [r6(3 * B), `That is ${vs(B)} × 3. ${vs(xq)} is ${vs(A)} × 4.`], [r6(5 * B), `That is ${vs(B)} × 5. ${vs(xq)} is ${vs(A)} × 4.`]], v => uv(b, v), `Start from the fact: ${uv(b, B)} × 4.`);
    add("check", "Check it", `Use the fact again, not the graph.`, { ask:{ ms:1000, q:`Work out a third pair: what is ${uv(a, xq)}?`, ok:"a", opts:[["a", uv(b, yq)], ["b", uv(b, cw[0][0])], ["c", uv(b, cw[1][0])]], why:{ a:`And ${PTT(xq, yq)} is on the line. A third point off the line would tell you that something is wrong.`, b:cw[0][1], c:cw[1][1] } } });
    if(lv !== "a") add("eq", "Write the equation", `Let ${x_} be the number of ${a.n} and ${y_} the number of ${b.n}.`, { ask:{ ms:1100, q:"Which equation is it?", ok:"a", opts:[["a", eqK(R)], ["b", EQ(`${x_} = ${kH(R)}${y_}`)], ["c", EQ(`${y_} = ${x_} ${up ? "+" : MINUS} ${vs(Math.abs(d))}`)]], why:{ a:`Yes: ${vs(B)} ÷ ${vs(A)} ${eq3(R.kv)}. That is the ${b.n} for every ${a.one}.`, b:`Test it: when ${y_} is ${vs(B)}, that makes ${x_} equal to ${n3(R.kv * B)}. It has to be ${vs(A)}.`, c:`Test it with ${vs(2 * A)} ${a.n}: that makes ${vs(2 * A + d)}, not ${vs(2 * B)}.` } }, w:[{ h:eqK(R), ans:true }, SENT(`${cap(kT(R))} is the gradient. It is also the <b>constant of variation</b>.`)] });
    add("live", "Explore", `Drag along the graph. Then change the fact: the line turns, and it always starts at (0, 0).`, { dur:900, side:makeCard, sideKey:"live", w:lv === "a" ? [{ h:EQ(`1 ${a.one} ${ea(P)} ${uv(b, +n3(R.kv).replace(/\u202F/g, ""))}`), ans:true }] : [] });
  }
  /* from an equation: y = kx */
  function eqX(R){ const k = R.k; return k.d > 2 && k.d < 7 ? k.d : R.X === 10 ? 4 : 6; }
  function stepsEq(add, q, R, set){
    const k = R.k, lv = q.lvl || "b", far = R.far, y1 = k.v, xm = eqX(R), ym = r6(k.v * xm), kh = kH(R), E = eqK(R), whole = isInt(y1);
    add("zero", "Start with 0", `Put ${x_} = 0 into the equation.`, { ask:{ ms:900, q:`${E}. What is ${y_} when ${x_} = 0?`, ok:"a", opts:[["a", "0"], ["b", kh], ["c", "There isn’t one"]], why:{ a:`Yes: ${kh} × 0 = 0. Every graph like this starts at (0, 0).`, b:`That is ${y_} when ${x_} = 1. Put in 0: ${kh} × 0 = 0.`, c:`You can put in 0: ${kh} × 0 = 0.` } }, w:[{ h:E }, { h:`${x_} = 0: ${NUM(`${kh} × 0 = 0`)}` }] });
    add("far", "Which point helps most?", "Two points are enough for a line. Choose the second one well.", { ask:{ ms:1300, q:"You have (0, 0). Which other point would you plot?", ok:"a", opts:[["a", PTT(...far)], ["b", `<span class="nw">(1, ${qT(k)})</span>`], ["c", PTT(far[1], far[0])]], why:{ a:`Yes. Its numbers are ${whole ? "easy" : "whole"}, and it is far from (0, 0): a small slip hardly moves the line.`, b:`It is on the line. But ${whole ? "" : `${qT(k)} is hard to plot, and `}it is close to (0, 0): a small slip there is a big one at the end.`, c:`Those are the wrong way round. ${x_} comes first: when ${x_} = ${vs(far[0])}, ${y_} = ${vs(far[1])}.` } }, w:[{ h:`${x_} = ${vs(far[0])}: ${NUM(`${kh} × ${vs(far[0])} = ${vs(far[1])}`)}` }] });
    drawStep(add, set, far);
    const cw = others(ym, Math.max(.4, R.gy[1] * .5), [[r6(xm + k.v), `That adds ${qT(k)}. ${kh}${x_} means ${kh} <b>×</b> ${x_}.`], [r6(ym + k.v), `That is ${y_} when ${x_} = ${xm + 1}.`], [r6(ym * 2), `That is ${y_} when ${x_} = ${2 * xm}.`]], v => vs(v), `Work it out: ${kh} × ${xm}.`);
    add("check", "Check it", "Choose another value, and see if its point is on the line.", { ask:{ ms:1000, q:`Work out a third point: what is ${y_} when ${x_} = ${xm}?`, ok:"a", opts:[["a", vs(ym)], ["b", vs(cw[0][0])], ["c", vs(cw[1][0])]], why:{ a:`And ${PTT(xm, ym)} is on the line. A third point off the line would tell you that something is wrong.`, b:cw[0][1], c:cw[1][1] } }, w:[{ h:`${x_} = ${xm}: ${NUM(`${kh} × ${xm} = ${vs(ym)}`)}` }] });
    const inv = rat(k.d, k.n), bad = Math.abs(far[1] - k.v) > 1e-9;
    add("grad", "The gradient", `From (0, 0) to ${PTT(...far)}: how far up, and how far across?`, { ask:{ ms:1000, q:`What is the gradient of ${E}?`, ok:"a", opts:[["a", kh], ["b", qH(inv)], ["c", vs(far[1])]], why:{ a:`Yes: ${vs(far[1])} up ÷ ${vs(far[0])} across ${eq3(k.v)}. It is the number in front of ${x_}.`, b:`That is across ÷ up. Gradient is up ÷ across: ${vs(far[1])} ÷ ${vs(far[0])}.`, c:`That is how far up it goes. Divide by how far across: ${vs(far[1])} ÷ ${vs(far[0])}.` } }, w:[{ h:`gradient = ${FR(vs(far[1]), vs(far[0]))} = ${PU(kh)}`, ans:true }, SENT(`${y_} <b>varies directly as</b> ${x_}. ${qT(k)} is the constant of variation.`)] });
    add("live", "Explore", `Change the number in front of ${x_}. The line turns about (0, 0).`, { dur:900, side:makeCard, sideKey:"live" });
  }

  /* ---------------- tab 2: read it both ways ---------------- */
  const sayN = (s, u, v, w) => s || `You have ${uv(u, v)}.`;
  function stepsRead(add, q, R, set){
    const P = R.P, a = P.a, b = P.b, lv = q.lvl || "b", [v, say] = R.go, [w, say2] = R.ret, k = R.kv, y = r6(k * v), x = r6(w / k), more = k > 1, [sm, big] = P.cmp, sy = R.gy[1], My = R.gy[0], sx = R.gx[1], Mx = R.gx[0], fx = z => rdT(P, a, z, sx),
      /* all the choices say "about", or none of them do: or that would give the answer away */
      say3 = (u, ok, s) => z => (P.ex && onG(ok, s) ? "" : "about ") + uv(u, rdV(z, s)), fy = say3(b, y, sy), fxo = say3(a, x, sx);
    if(set.est) add("est", "More or less?", `Think about the size of ${an(a)} and ${an(b)}.`, { ask:{ ms:1200, q:`${sayN(say, a, v)} Will the number of ${b.n} be more than ${vs(v)}, or less?`, ok:more ? "a" : "b", keep:true, opts:[["a", `More than ${vs(v)}`], ["b", `Less than ${vs(v)}`], ["c", `${vs(v)} as well`]], why:(() => { const W = P.own ? `Each ${a.one} is ${n3(k)} ${b.n}, so the number is ${more ? "bigger" : "smaller"}.` : `${cap(an(b))} is ${more ? sm : big} than ${an(a)}, so you need ${more ? "more" : "fewer"} of them.`; return { a:more ? `Yes. ${W}` : W, b:more ? W : `Yes. ${W}`, c:W }; })() } });
    /* what goes wrong: a small square that is counted as 1, the wrong axis, the same amount added */
    const jy = r6((y % My) / sy), rw = others(y, sy * 1.4, [[sy !== 1 && isInt(jy) && jy >= 2 ? r6(y - y % My + jy) : -1, `Each small square is ${vs(sy)}, not 1. Count up from ${vs(y - y % My)} again.`], [r6(v / k) >= sy * .9 ? r6(v / k) : -1, `That starts on the wrong axis. The ${a.n} are along the bottom: find ${vs(v)} there, and go up first.`], [r6(v + P.f[1] - P.f[0]), `That is the same amount ${more ? "more" : "less"} every time. The line gets further away.`], [r6(y + My), `Look at the numbers up the side again: that is one too far.`], [r6(y - My), `Look at the numbers up the side again: that is not far enough.`]], fy, `Look at the numbers up the side again, and at the small squares.`);
    add("read", `${cap(a.n)} to ${b.n}`, `Go up to the line, then across. Each small square up the side is ${uv(b, sy)}.`, { ask:{ ms:1300, q:`What is ${uv(a, v)} in ${b.n}?`, ok:"a", opts:[["a", cap(fy(y))], ["b", cap(fy(rw[0][0]))], ["c", cap(fy(rw[1][0]))]], why:{ a:`Yes: up to the line, then across.`, b:rw[0][1], c:rw[1][1] } }, w:[{ h:EQ(`${uv(a, v)} ${P.ex && onG(y, sy) ? "=" : "≈"} ${uv(b, rdV(y, sy))}`), ans:true }] });
    const jx = r6(Math.round((x % Mx) / sx)), bw = others(x, sx * (sx === Mx ? 1 : 1.4), [[r6(w * k) <= R.X * 3 ? r6(w * k) : -1, `That multiplies by ${n3(k)} again. This time you start with ${b.n}: go across first, then down.`], [sx !== 1 && jx >= 2 ? r6(x - x % Mx + jx) : -1, `Each small square along the bottom is ${vs(sx)}, not 1. Count on from ${vs(x - x % Mx)} again.`], [r6(x + Mx), "Look at the numbers along the bottom again: that is one too far."], [r6(x - Mx), "Look at the numbers along the bottom again: that is not far enough."], [r6(x + Mx / 2), "Look at the numbers along the bottom again: that is too far."]], fxo, "Look at the numbers along the bottom again, and at the small squares.");
    add("back", `${cap(b.n)} to ${a.n}`, `Start on the other axis: across to the line, then down.`, { ask:{ ms:1300, q:`${sayN(say2, b, w)} What is that in ${a.n}?`, ok:"a", opts:[["a", cap(fxo(x))], ["b", cap(fxo(bw[0][0]))], ["c", cap(fxo(bw[1][0]))]], why:{ a:`Yes: across to the line, then down. The same line works both ways.`, b:bw[0][1], c:bw[1][1] } }, w:[{ h:EQ(`${uv(b, w)} ${P.ex && onG(x, sx) ? "=" : "≈"} ${uv(a, rdV(x, sx))}`), ans:true }] });
    if(lv !== "a"){
      const c = `${vs(w)} ÷ ${n3(k)} ${eq3(x)}`, same = onG(x, sx);
      if(!P.ex && !same) add("exact", "How exact is it?", `The equation is ${eqK(R)}, so going back you divide by ${n3(k)}.`, { ask:{ q:`A calculator says ${c}. So is it ${n3(x)} ${a.n}?`, ok:"a", opts:[["a", `${cap(fx(x))}: the fact was rounded`], ["b", `Exactly ${n3(x)} ${a.n}`], ["c", "The calculator is wrong"]], why:{ a:`Yes. We only know that ${factT(P)}. The extra digits don’t tell you any more.`, b:`We only know that ${factT(P)}. That is rounded, so the extra digits don’t mean anything.`, c:"The calculation is right. But it starts from a fact that was rounded." } }, w:[{ h:EQ(c) }, SENT(`We only know that ${factT(P)}. So ${fx(x)}.`)] });
      else add("exact", "Read it, or work it out?", P.ex ? `The equation is ${eqK(R)}, so going back you divide by ${n3(k)}.` : `The equation is ${eqK(R)}. Going back, you divide.`, { ask:{ q:`When would you use the equation, and not the graph?`, ok:"a", opts:[["a", P.ex ? "When you need a closer answer" : "When the number isn’t on the graph"], ["b", "Never: the graph is always exact"], ["c", "Always: the graph is wrong"]], why:{ a:P.ex ? `Yes. From the graph: ${fx(x)}. From the equation: ${c}.` : `Yes: the graph stops at ${vs(R.X)} ${a.n}. The equation doesn’t stop.`, b:`You can only read a graph to about half a small square: here, that is ${uv(a, sx / 2)}.`, c:"The graph isn’t wrong. It is quick, and close enough for a trip or a recipe." } }, w:[{ h:EQ(c) }] });
    }
    add("live", "Explore", `Drag along either axis. Or cover the answer, and ask the class.`, { dur:900, side:readCard, sideKey:"live" });
  }

  /* ---------------- tab 3: off the edge of the graph ---------------- */
  function stepsEdge(add, q, R, set){
    const P = R.P, a = P.a, b = P.b, lv = q.lvl || "b", { v, base, mult, say } = R.off, k = R.kv, y0 = r6(k * base), y = r6(k * v), X = R.X, n2 = r6(v / X), alt = base !== X && isInt(n2) && n2 <= 20, yX = r6(k * X), [t, parts] = R.two, ty = r6(k * t);
    const T = (z, u) => vs(z);
    add("stuck", "Off the edge", `The graph stops at ${uv(a, X)}.`, { ask:{ ms:1500, q:`How can this graph still help with ${uv(a, v)}?`, ok:"a", also:alt ? ["c"] : null, opts:[["a", `Read ${vs(base)}, then × ${vs(mult)}`], ["b", `Read ${vs(X)}, then add ${vs(v - X)}`], ["c", alt ? `Read ${vs(X)}, then × ${vs(n2)}` : "It can’t: it stops too soon"]],
      why:{ a:`Yes: ${uv(a, base)} is ${abt(P)}${uv(b, y0)}. So ${uv(a, v)} is ${abt(P)}${vs(y0)} × ${vs(mult)} = ${uv(b, y)}.`, b:`${vs(v - X)} what? Those are ${a.n}, and you can’t add them to ${b.n}. Multiply both by the same number.`, c:alt ? `That works too: ${vs(yX)} × ${vs(n2)} = ${uv(b, y)}.` : `It can. Find a number on the graph that you can multiply to make ${vs(v)}.` } }, w:[{ h:ratioT(P, [[vs(base), vs(y0)], [vs(v), vs(y), "sum"]], [`× ${vs(mult)}`]), tab:true }] });
    if(lv === "a") add("zoom", "Make the graph longer", `Make both axes ${vs(mult)} times as long. The line looks just the same, and ${vs(v)} is on it.`, { dur:3200, w:[SENT(`${cap(vs(mult))} times as far along the line is ${vs(mult)} times as high.`)] });
    else add("zoom", "Make the graph longer", `Both axes go ${vs(mult)} times as far: to ${vs(X * mult)} ${a.n} and ${vs(R.Y * mult)} ${b.n}.`, { ask:{ ms:2600, q:`Make both axes ${vs(mult)} times as long. How does the line look?`, ok:"a", opts:[["a", "Just the same"], ["b", "Steeper"], ["c", "Less steep"]], why:{ a:`Yes. ${PTT(base, y0)} is now ${PTT(v, y)}: ${vs(mult)} times as far across, and ${vs(mult)} times as high.`, b:`Both axes changed by the same amount. ${vs(mult)} times as far across is ${vs(mult)} times as high.`, c:`Both axes changed by the same amount. ${vs(mult)} times as far across is ${vs(mult)} times as high.` } }, w:[SENT(`${vs(mult)} times as far across is ${vs(mult)} times as high.`)] });
    if(lv !== "a"){
      const ys = parts.map(p => r6(k * p)), left = r6(ty - ys[0]), wr = others(ty, R.gy[1], [[left, `That leaves out one of the ${vs(parts[0])}s: ${parts.map(p => vs(p)).join(" + ")} = ${vs(t)}.`], [r6(ys[0] + t - parts[0]), `That adds ${vs(t - parts[0])} ${a.n} to ${b.n}. Read the other parts from the graph first.`], [r6(ty + ys[0]), `That is one ${vs(parts[0])} too many.`]], z => uv(b, z), "Read each part from the graph again, then add them.");
      const p0 = parts.length === 2; if(p0) wr[0][1] = Math.abs(wr[0][0] - left) < 1e-9 ? `That is only the ${vs(parts[1])}. Add the ${vs(parts[0])} as well.` : wr[0][1];
      add("two", "Break it into parts", `${vs(t)} isn’t on the first graph. But ${parts.map(p => vs(p)).join(" + ")} = ${vs(t)}, and those are.`, { ask:{ ms:1800, q:`What is ${uv(a, t)} in ${b.n}?`, ok:"a", opts:[["a", cap(abt(P)) + uv(b, ty)], ["b", cap(abt(P)) + uv(b, wr[0][0])], ["c", cap(abt(P)) + uv(b, wr[1][0])]], why:{ a:`Yes: ${ys.map(z => vs(z)).join(" + ")} = ${vs(ty)}.`, b:wr[0][1], c:wr[1][1] } }, w:[{ h:`<table class="rtp">${parts.map((p, i) => `<tr><td>${vs(p)}</td><td class="cT">${vs(ys[i])}</td></tr>`).join("")}<tr class="sum"><td>${vs(t)}</td><td>${vs(ty)}</td></tr></table>`, tab:true }] });
    }
    add("why", "Why does that work?", "Not every straight line lets you do this.", { ask:{ ms:1000, q:"What lets you multiply both numbers?", ok:"a", opts:[["a", "It is a straight line that goes through (0, 0)"], ["b", "It is a straight line"], ["c", `${cap(b.n)} and ${a.n} are different sizes`]], why:{ a:"Yes: it is direct variation. Twice as far along is always twice as high.", b:"That isn’t enough. °C and °F make a straight line too, and there it doesn’t work: see the next tab.", c:"Units are always different sizes. It is the shape of the graph that matters, and where it starts." } }, w:[SENT("<b>Direct variation</b>: a straight line through (0, 0). Multiply one number, and you multiply the other by the same.")] });
    add("live", "Explore", `Drag along the graph, then choose what to multiply by.`, { dur:900, side:edgeCard, sideKey:"live" });
  }

  /* ---------------- tab 4: does it start at zero? ---------------- */
  const zY = (R, x, c, m) => r6((m == null ? R.m.v : m) * x + (c == null ? R.c : c));
  function stepsZero(add, q, R, set){
    const P = R.P, a = P.a, b = P.b, lv = q.lvl || "b", v = R.v, v2 = R.v2, n = r6(v2 / v), c = R.c, m = R.m.v, y1 = zY(R, v), y2 = zY(R, v2), st = r6(y1 - c), ab = abt(P), temp = q.kind !== "own4", say = R.say || `Now go to ${uv(a, v2)}.`;
    add("read", `Read ${uv(a, v)}`, `${R.say0 ? R.say0 + " " : ""}The graph says ${ab}${uv(b, y1)}.`, { dur:1600, lin:.1, w:[{ h:EQ(`${uv(a, v)} ${ea(P)} ${uv(b, y1)}`) }] });
    add("try", `Now try × ${vs(n)}`, `${say} That is ${vs(n)} × ${uv(a, v)}.`, { ask:{ ms:2600, q:`Is it ${vs(n)} × ${vs(y1)} = ${uv(b, r6(n * y1))}?`, ok:"a", keep:true, opts:[["y", "Yes"], ["a", `No: less than ${vs(r6(n * y1))}`], ["c", `No: more than ${vs(r6(n * y1))}`]], why:{ y:`Look at the longer graph. At ${uv(a, v2)} the line is at ${ab}${uv(b, y2)}.`, a:`Yes. At ${uv(a, v2)} the line is at ${ab}${uv(b, y2)}, a long way below ${vs(r6(n * y1))}.`, c:`Look at the longer graph. At ${uv(a, v2)} the line is only at ${ab}${uv(b, y2)}.` } }, w:[{ h:EQ(`${uv(a, v2)} ${ea(P)} ${uv(b, y2)}`) }, SENT(`Not ${vs(n)} × ${vs(y1)} = ${vs(r6(n * y1))}.`)] });
    const T4 = `<table class="rtp"><tr><th>${uS(a)}</th><th></th><th>${uS(b)}</th></tr><tr><td>${vs(v)}</td><td><span class="cS">${vs(c)}</span> + <span class="cO">${vs(st)}</span></td><td>${vs(y1)}</td></tr><tr class="sum"><td>${vs(v2)}</td><td><span class="cS">${vs(c)}</span> + <span class="cO">${vs(st)} × ${vs(n)}</span></td><td>${vs(y2)}</td></tr></table>`;
    if(lv === "a") add("start", "What went wrong?", `${vs(y1)} is ${vs(c)} + ${vs(st)}. The ${vs(c)} is there from the start: only the ${vs(st)} gets ${vs(n)} times as big.`, { dur:2200, w:[{ h:T4, tab:true }] });
    else add("start", "What went wrong?", `At 0 ${uS(a)} it is already ${uv(b, c)}. So ${vs(y1)} is ${vs(c)} + ${vs(st)}.`, { ask:{ ms:1300, q:`Which part gets ${vs(n)} times as big?`, ok:"a", opts:[["a", `Only the ${vs(st)}`], ["b", `Only the ${vs(c)}`], ["c", "Both parts"]], why:{ a:`Yes: ${vs(c)} + ${vs(st)} × ${vs(n)} = ${vs(y2)}. The ${vs(c)} is only there once.`, b:`The ${vs(c)} is where it starts, at 0 ${uS(a)}. It is only there once.`, c:`That is what went wrong: ${vs(n)} × ${vs(y1)} counts the ${vs(c)} ${n === 10 ? "ten" : vs(n)} times. It is only there once.` } }, w:[{ h:T4, tab:true }] });
    add("name", "Is it direct variation?", `Look at where the line starts.`, { ask:{ q:`Is ${temp ? `°C to ${q.kind === "temp" ? "°F" : b.n}` : `${a.n} to ${b.n}`} direct variation?`, ok:"a", opts:[["a", "No: it doesn’t go through (0, 0)"], ["b", "Yes: it is a straight line"], ["c", "No: it isn’t a straight line"]], why:{ a:`Yes. It is <b>linear</b>, and you can still read it both ways. But you can’t multiply both numbers.`, b:"It is a straight line. Direct variation needs more than that: the line has to go through (0, 0).", c:"It is a straight line. The trouble is where it starts." } }, w:[{ h:EQ(`${y_} = ${O(numH(R.m) === "1" ? "" : numH(R.m))}${x_} + <span class="cStart">${vs(c)}</span>`), ans:true }, SENT("<b>Linear</b>, but not direct variation.")] });
    if(lv !== "a") add("test", "Which other one?", "Ask yourself: do the two zeros line up?", { ask:{ q:`Which of these doesn’t start at (0, 0) either?`, ok:"a", opts:[["a", temp ? P.othT : "°C and °F"], ["b", "Kilograms and pounds"], ["c", "Miles and kilometres"]], why:{ a:`Yes. ${temp ? P.othW : "0 °C is 32 °F, so the zeros don’t line up."}`, b:"No mass at all is 0 kg, and 0 pounds. The zeros line up.", c:"No distance at all is 0 miles, and 0 km. The zeros line up." } } });
    if(lv === "c"){ const g = 10, rise = r6(m * g), ow = others(rise, .5, [[zY(R, g), `That is the reading at ${uv(a, g)}. A <b>change</b> doesn’t have the ${vs(c)} in it.`], [g, temp ? `One degree Fahrenheit is smaller than one degree Celsius, so you need more of them.` : `Go 10 across on the graph. How far up is it?`], [r6(rise * 2), "Go 10 across on the graph. How far up is it?"]], z => vs(z), "Go 10 across on the graph. How far up is it?");
      add("change", temp ? "It gets warmer" : "10 more", temp ? "This time it is a change, not a temperature." : "This time it is a change.", { ask:{ ms:1200, q:temp ? `It gets 10 °C warmer. How much warmer is that in ${b.n}?` : `Go up by 10 ${a.n}. How much more is that in ${b.n}?`, ok:"a", opts:[["a", `${uv(b, rise)}`], ["b", `${uv(b, ow[0][0])}`], ["c", `${uv(b, ow[1][0])}`]], why:{ a:`Yes: 10 across is ${vs(rise)} up. A change doesn’t include the ${vs(c)}, so here you <b>can</b> multiply.`, b:ow[0][1], c:ow[1][1] } }, w:[{ h:NUM(`10 × ${numH(R.m)} = ${vs(rise)}`) }, SENT(temp ? `10 °C warmer is ${uv(b, rise)} warmer.` : `10 more ${a.n} is ${uv(b, rise)} more.`)] }); }
    add("live", "Explore", `Drag the start up and down. When does twice as many ${uS(a) === a.n ? a.n : a.n} give twice as many ${b.n}?`, { dur:900, side:zeroCard, sideKey:"live" });
  }

  /* ---------------- tab 5: swap the axes ---------------- */
  function stepsSwap(add, q, R, set){
    const P = R.P, [A, B] = P.f, a = P.a, b = P.b, lv = q.lvl || "b", k = R.kv, r = 1 / k, g1 = FR(vs(B), vs(A)), g2 = FR(vs(A), vs(B));
    add("two5", "Who is right?", "This is Ana’s graph. They both used the same fact.", { ask:{ ms:2600, q:`Ana puts ${a.n} along the bottom. Ben puts ${b.n} there. Who is right?`, ok:"a", keep:true, opts:[["b", "Ana"], ["c", "Ben"], ["a", "They both are"]], why:{ a:`Yes: both graphs hold the same pairs. Watch one turn into the other.`, b:`Hers is right. But Ben’s holds the same pairs, the other way round.`, c:`His is right. But Ana’s holds the same pairs, the other way round.` } }, w:[SENT(`${PTT(A, B)} on one graph is ${PTT(B, A)} on the other.`)] });
    add("grad", "Look at the gradient", `It was ${vs(B)} up for ${vs(A)} across.`, { ask:{ ms:1200, q:`The gradient was ${g1}. What is it now?`, ok:"a", opts:[["a", g2], ["b", `${MINUS}${g1}`], ["c", `${g1} still`]], why:{ a:`Yes: ${vs(A)} up for ${vs(B)} across. Up and across have changed places: it is the <b>reciprocal</b>.`, b:"The line still goes up from left to right, so the gradient isn’t negative.", c:`Now it is ${vs(A)} up for ${vs(B)} across.` } }, w:[{ h:`${g1} ${eq3(k)}` }, { h:`${g2} ${eq3(r)}`, ans:true }] });
    if(lv !== "a") add("mean", `What does ${n3(r)} mean?`, `Read it from the graph: 1 across, and how far up?`, { ask:{ q:`What does ${n3(r)} tell you?`, ok:"a", opts:[["a", `${cap(ex3(r) ? "" : "about ")}${n3(r)} ${a.n} for every ${b.one}`], ["b", `${cap(ex3(r) ? "" : "about ")}${n3(r)} ${b.n} for every ${a.one}`], ["c", `${cap(b.n)} are ${n3(r)} ${r < 1 ? "smaller" : "bigger"}`]], why:{ a:`Yes: the ${b.n} are along the bottom now, so it is for every ${b.one}.`, b:`For every ${a.one} it is ${n3(k)} ${b.n}. That was the first graph.`, c:"A gradient isn’t a difference. It is how much for every 1." } }, w:[{ h:EQ(`1 ${b.one} ${ex3(r) && P.ex ? "=" : "≈"} ${n3(r)} ${a.n}`) }] });
    if(lv === "c") add("prod", "There and back", `Change to ${b.n}, and then back to ${a.n}.`, { ask:{ ms:1000, q:`What do you multiply by altogether?<br><span class="nw">${g1} × ${g2}</span>`, ok:"a", opts:[["a", "1"], ["b", "0"], ["c", `${n3(k + r)}`]], why:{ a:`Yes: you are back where you started. A number times its reciprocal is 1.`, b:"Multiplying by 0 would leave you with nothing. You end up where you started.", c:`That adds them. Do one, and then the other: multiply.` } }, w:[{ h:`${g1} × ${g2} = 1` }] });
    add("live", "Explore", "Swap the axes back and forth. The pairs never change.", { dur:900, side:swapCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CLN = "#0f766e", CP = COL.live, CG = COL.ans, CS = COL.start, CO = COL.step, CX = COL.unk, PAD = 1.05;
  const geo = (a, b, t) => a === b ? b : Math.exp(lerp(Math.log(a), Math.log(b), t));
  /* ---------------- how much of the graph is on the board ---------------- */
  const isP10 = f => Math.abs(Math.log10(f) - Math.round(Math.log10(f))) < 1e-9;
  const specF = (R, f) => ({ X:r6(R.X * f), Y:r6(R.Y * f), gx:isP10(f) ? R.gx.map(z => r6(z * f)) : gridOf(R.X * f, 7), gy:isP10(f) ? R.gy.map(z => r6(z * f)) : gridOf(R.Y * f, 8) });
  const f2Of = R => Math.ceil(R.two[0] / R.X - 1e-9);
  function bigZ(R){ const n = R.v2 / R.v, X = R.v2 * 1.12, Y = n * zY(R, R.v) * 1.1; return { X, Y, gx:gridOf(X, 6), gy:gridOf(Y, 8) }; }
  function specR(k){
    const q = S.q, R = S.R, id = idAt(k), one = specF(R, 1);
    if(q.tab === 3) return id === "zoom" && (ST[k].ask ? rv(k, "zoom") > 0 : true) ? specF(R, R.off.mult) : id === "two" ? specF(R, f2Of(R)) : one;
    if(q.tab === 4) return id === "try" && rv(k, "try") > 0 || id === "start" ? bigZ(R) : one;
    return one;
  }
  /* between two of them: a, b and how far along (t) */
  function viewAt(k){
    const id = idAt(k), z = (id === "zoom" || id === "try") && ST[k].ask ? rv(k, id) : 1, one = specF(S.R, 1), b = specR(k);
    if(G.e < 1 && k > 0) return { a:specR(k - 1), b, t:ease(seg(G.e, 0, idAt(k) === "zoom" ? .8 : .7)) };
    return z > 0 && z < 1 ? { a:one, b, t:z } : { a:b, b, t:1 };
  }
  const allSpecs = () => { const q = S.q, R = S.R, one = specF(R, 1); return q.tab === 3 ? [one, specF(R, R.off.mult), specF(R, f2Of(R))] : q.tab === 4 ? [one, bigZ(R)] : [one]; };
  /* room for the numbers up the side: the same on every step, so the graph never moves sideways */
  const LW = new Map();
  function leftW(){ const u = G.u, key = [qKey, u.toFixed(2), G.card].join("|"); let v = LW.get(key); if(v == null){ v = Math.max(...allSpecs().map(s => Math.max(txW(vs(Math.floor(s.Y / s.gy[0]) * s.gy[0]), u * .9, "ui"), txW(vs(s.gy[0]), u * .9)))) + u * 1.5; if(LW.size > 60) LW.clear(); LW.set(key, v); } return v; }
  const BOT = () => G.card ? 2.9 : 3.9;
  function plotK(k, V){ const X = geo(V.a.X, V.b.X, V.t), Y = geo(V.a.Y, V.b.Y, V.t); return plotAt(k, { x0:0, x1:X * PAD, y0:0, y1:Y * PAD }, { l:leftW(), top:2.1, bot:BOT() }); }
  /* ---------------- axes: big squares with numbers, small squares between ---------------- */
  const thin = (M, per, need) => { for(const z of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4]) if(M * z * per >= need) return r6(M * z); return M * 1e5; };
  function axU(sp, F, V, o){
    o = o || {}; const u = G.u, fs = u * .84, key = o.key || "", op = o.o == null ? 1 : o.o, gO = op * (o.g == null ? 1 : o.g), xO = op * (o.nx == null ? 1 : o.nx), yO = op * (o.ny == null ? 1 : o.ny); if(op <= .003) return; let m = "", M = "";
    if(V.gx[1] * F.sx >= 4.4) ticks(F.x0, F.x1, V.gx[1]).forEach(x => { m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; }); if(V.gy[1] * F.sy >= 4.4) ticks(F.y0, F.y1, V.gy[1]).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; });
    if(V.gx[0] * F.sx >= 5) ticks(F.x0, F.x1, V.gx[0]).forEach(x => { M += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; }); if(V.gy[0] * F.sy >= 5) ticks(F.y0, F.y1, V.gy[0]).forEach(y => { M += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; });
    if(gO > .003) sp.push(rawS("grid" + key, `<path d="${m}" stroke="#e6ecf3" stroke-width="1" fill="none"/><path d="${M}" stroke="#c3cedc" stroke-width="1.2" fill="none"/>`, { z:0, o:gO }));
    const wx = txW(vs(Math.floor(F.x1 / V.gx[0]) * V.gx[0]), fs), nx = thin(V.gx[0], F.sx, wx + u * .7), ny = thin(V.gy[0], F.sy, fs * 1.5);
    if(xO > .003 && V.gx[0] * F.sx >= 2) sp.push({ t:"nums", k:"nx" + key, fs, o:xO, z:0, list:ticks(0, F.x1, nx).map(x => ({ x:F.X(x), y:F.B + fs * 1.3, a:"middle", h:vs(x) })) });
    if(yO > .003 && V.gy[0] * F.sy >= 2) sp.push({ t:"nums", k:"ny" + key, fs, o:yO, z:0, list:ticks(0, F.y1, ny).map(y => ({ x:F.x - u * .42, y:F.Y(y) + fs * .34, a:"end", h:vs(y) })) });
  }
  const arrow = (x, y, dx, dy, z) => `M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}Z`;
  const axisS = (sp, key, p, d, L, c, o) => { const u = G.u, z = u * .24, e = u * .62, q = [p[0] + d[0] * (L + e), p[1] + d[1] * (L + e)]; sp.push(rawS(key, `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0] - d[0] * z)} ${f1(q[1] - d[1] * z)}" stroke="${c}" stroke-width="${f1(clamp(u * .13, 1.8, 3))}" stroke-linecap="round" fill="none"/><path d="${arrow(q[0], q[1], d[0], d[1], z)}" fill="${c}"/>`, Object.assign({ z:1, lines:[{ x1:p[0], y1:p[1], x2:q[0], y2:q[1] }] }, o || {}))); };
  const axesL = (sp, F) => { axisS(sp, "ax0", [F.x, F.B], [1, 0], F.w, COL.line); axisS(sp, "ay0", [F.x, F.B], [0, -1], F.h, COL.line); };
  const tSz = (t, w) => { const u = G.u; return Math.min(u * .98, 19, w / Math.max(1, txW(t, 1, "ui"))); };
  /* the names of the units: along the bottom, and at the top of the side */
  function titles(sp, F, tx, ty, o){
    o = o || {}; const u = G.u, l = leftW(); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * (G.card ? 2.3 : 3.15), tx, { cls:"ui", fs:tSz(tx, F.w * .98), c:o.xc || COL.ink, fix:true, z:2 }), txS("yt", F.x - l + u * .4, F.y - u * .95, ty, { cls:"ui", a:"start", fs:tSz(ty, F.w + l * .5), c:o.yc || COL.tealD, fix:true, z:2 }));
  }
  const axes2 = (sp, F, V, o) => { if(V.t < 1 && V.a.X !== V.b.X){ axU(sp, F, V.a, Object.assign({}, o, { key:"a", o:1 - seg(V.t, .25, .62) })); axU(sp, F, V.b, Object.assign({}, o, { key:"b", o:seg(V.t, .3, .7) })); } else axU(sp, F, V.b, o); };
  /* a value marked on an axis, on a small label */
  /* the numbers on the axis make a little more room for a label than its own box, so none is half covered */
  const roomy = (x0, x1, y, fs) => ({ x0:x0 - fs * .45, x1:x1 + fs * .45, y0:y - fs * 1.2, y1:y + fs * .6 });
  const xPill = (sp, key, F, x, tx, c, o) => { const u = G.u, fs = u * .92, w = txW(tx, fs, "ui"), Y = F.B + u * 1.22; sp.push(lnS(key + "l", [F.X(x), F.B - u * .24], [F.X(x), F.B + u * .3], c, Object.assign({ sw:3, z:3 }, o || {})), txS(key, F.X(x), Y, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui", hide:roomy(F.X(x) - w / 2, F.X(x) + w / 2, Y, fs) }, o || {}))); };
  const yPill = (sp, key, F, y, tx, c, o) => { const u = G.u, fs = u * .92, w = txW(tx, fs, "ui"), X = F.x - u * .74, Y = F.Y(y) + fs * .35; sp.push(lnS(key + "l", [F.x - u * .3, F.Y(y)], [F.x + u * .24, F.Y(y)], c, Object.assign({ sw:3, z:3 }, o || {})), txS(key, X - w / 2, Y, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui", hide:roomy(X - w, X, Y, fs) }, o || {}))); };
  /* a path with an arrow at its end: which way to read */
  function pathS(sp, key, P, t, c, o){
    if(t <= 0) return; const D = P.slice(1).map((p, i) => dist(p, P[i])), T = D.reduce((a, b) => a + b, 0), out = [P[0]]; let go = T * t, i = 0, d = [1, 0]; for(; i < D.length && go > 1e-6; i++){ const z = Math.min(1, go / (D[i] || 1)); if(D[i] > .5) d = unit2(P[i], P[i + 1]); out.push(lerp2(P[i], P[i + 1], z)); go -= D[i]; }
    const u = G.u, e = out[out.length - 1], z = u * .3, tip = o && o.tip === false ? "" : `<path d="${arrow(e[0], e[1], d[0], d[1], z)}" fill="${c}"/>`;
    sp.push(rawS(key, `<polyline points="${out.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="none" stroke="${c}" stroke-width="${f1(Math.max(2.4, u * .16))}" stroke-dasharray="${f1(u * .5)} ${f1(u * .34)}"/>${tip}`, Object.assign({ z:2, fi:[0, .02] }, o || {})));
  }
  const Lk = (m, c) => ({ m:{ v:m }, c:{ v:c || 0 } });
  const graphL = (sp, F, m, c, o) => lineS(sp, "line", F, Lk(m, c), CLN, Object.assign({ pad:-1, sw:lw() * 1.12 }, o || {}));
  const pt = (sp, key, F, p, c, o) => ptS(sp, key, F, p, Object.assign({ c, r:G.u * .38 }, o || {}));
  const ptx = (a, b) => `(${vs(a)}, ${vs(b)})`;

  /* =====================================================================
     TAB 1: a double number line (one line, two scales), and then a graph
     ===================================================================== */
  function scMake(sp, k){
    const q = S.q, R = S.R, P = R.P, [A, B] = P.f, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), hasSc = IDX.scale != null, sd = Math.sin, isw = IDX.swing;
    const sw = k < isw ? 0 : k > isw ? 1 : e, th = ease(seg(sw, .2, .9)) * Math.PI / 2, drop = ease(seg(sw, 0, .42)), H = F.h, gap0 = 0, yb = F.y + H * .5 + gap0 * .5, Y0 = lerp(yb, F.B, drop), gap = gap0 * (1 - ease(seg(sw, .1, .62))), C = Math.abs(Math.cos(th)) < 1e-9 ? 0 : Math.cos(th), Z = sd(th), z2 = Z * Z, uy = lerp(F.sx * A / B, F.sy, z2), Oy = Y0 - gap, ym = y => [F.x + y * uy * C, Oy - y * uy * Z], up = [-Z, -C], pxy = (x, y) => [F.X(x), ym(y)[1]], fs0 = u * .98, fs = Math.max(9, fs0 * Math.min(1, A * F.sx * .9 / Math.max(txW(vs(2 * A), fs0), txW(vs(2 * B), fs0) * (1 - Z)))) ;
    const ny = hasSc ? (k < IDX.scale ? 0 : rv(k, "scale")) : seg(sw, .86, 1), nx = seg(sw, .8, 1), gr = hasSc ? Math.min(nx, ny) : nx, dn = 1 - seg(sw, .5, .85), dy = 1 - ny, live = id === "live" && k === S.step && liveOn();
    if(gr > 0 || nx > 0) axU(sp, F, V.b, { g:gr, nx, ny });
    axisS(sp, "ax0", [F.x, Y0], [1, 0], F.w, COL.line); axisS(sp, "ay0", [F.x, Oy], [C, -Z], lerp(F.w, F.h, z2), mixC(COL.line, COL.tealD, Math.min(1, Z * C * 2)));
    /* titles: with the line, and then with the axes */
    const tx = axT(P.a), ty = axT(P.b), ex = (a, b) => lerp(a, b, ease(seg(sw, .05, .75))), sx = tSz(tx, F.w * .98), sy = tSz(ty, F.w + leftW() * .5), wx = txW(tx, sx, "ui");
    sp.push(txS("xt", ex(F.R - wx / 2, (F.x + F.R) / 2), Y0 + u * ex(2.75, G.card ? 2.3 : 3.15), tx, { cls:"ui", fs:sx, c:COL.ink, fix:true, own:true, z:2 }), txS("yt", ex(F.R - txW(ty, sy, "ui"), F.x - leftW() + u * .4), ex(yb - u * 2.35, F.y - u * .95), ty, { cls:"ui", a:"start", fs:sy, c:COL.tealD, fix:true, own:true, z:2 }));
    /* the marks, every fact along */
    let tk = ""; const xs = Array.from({ length:11 }, (_, i) => i), wL = txW(vs(10 * A), u * .84), every = Math.ceil((wL + u * .5) / (A * F.sx)), told0 = rv(k, "zero"), told2 = rv(k, "more"), hz = id === "zero", hm = id === "more", showD = k >= isw || told2 > 0 || hm;
    xs.forEach(i => { const p = [F.X(i * A), Y0], g = u * .34, y = ym(i * B); tk += `M${f1(p[0])} ${f1(p[1] - g * .7)}v${f1(g * 1.4)}`; tk += `M${f1(y[0] + up[0] * g * .7)} ${f1(y[1] + up[1] * g * .7)}L${f1(y[0] - up[0] * g * .7)} ${f1(y[1] - up[1] * g * .7)}`; });
    const tkO = Math.max(dn, dy * .8); if(tkO > .003) sp.push(rawS("tk", `<path d="${tk}" stroke="${COL.muted}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`, { z:1, o:tkO }));
    if(dn > .003) xs.forEach(i => { const main = i === 0 && k > 0 || i === 1 || i === 2 && showD; if(!main && (i % every || i < 3 && every > 1)) return; sp.push(txS("dx" + i, F.X(i * A), Y0 + u * 1.32, vs(i * A), { fs:main ? fs : u * .84, c:main ? COL.ink : COL.soft, o:dn, own:true, fix:true, z:3 })); });
    const yl = (i, h, c, o) => { if(o <= .003) return; const p = ym(i * B), w = txW(h, fs), of = u * .62, x = p[0] + up[0] * (of + w / 2), y = p[1] + up[1] * (of + fs * .3) + fs * .34 * Z - fs * .06 * C; sp.push(txS("dy" + i, x, y, h, { fs, c, o, own:true, fix:true, cnt:true, z:3 })); };
    if(k > 0) yl(0, told0 > .5 ? "0" : "?", told0 > .5 ? COL.tealD : CX, dy * (hz && told0 <= 0 ? seg(e, .3, .8) : 1)); yl(1, vs(B), COL.tealD, dy); if(showD) yl(2, told2 > .5 ? vs(2 * B) : "?", told2 > .5 ? COL.tealD : CX, dy * (hm && told2 <= 0 ? seg(e, .3, .8) : 1));
    /* the pairs: joined to both scales all the way */
    const past = IDX.far != null && k >= IDX.far, link = past ? 0 : k > isw ? .55 : 1; [[0, told0], [1, 1], [2, showD ? told2 : 0]].forEach(([i, o]) => {
      if(o <= .003) return; const p = pxy(i * A, i * B), a = [F.X(i * A), Y0], b = ym(i * B), lo = o * (past ? id === "far" && G.e < 1 ? 1 - seg(e, 0, .4) : 0 : link);
      if(lo > .003 && dist(a, p) > 1) sp.push(lnS("lv" + i, a, p, CP, { sw:2.2, dash:"6 5", o:lo, z:1 })); if(lo > .003 && dist(b, p) > 1) sp.push(lnS("lh" + i, b, p, CP, { sw:2.2, dash:"6 5", o:lo, z:1 }));
      const keep = !past || i === 0 || i === 1 && ["far", "draw"].includes(id); if(!keep) return; sp.push(dotS("p" + i, p, i ? CP : CS, u * (past && i === 1 ? .3 : .4), { o, z:4 }));
      if(sw > .9 && i === 2 && !past) ptS(sp, "q" + i, F, [i * A, i * B], { c:CP, r:.01, h:ptx(i * A, i * B), off:[1, .6], gap:u * .4, o:seg(sw, .92, 1) });
    });
    /* twice as far below the line, twice as far above it */
    if(hm){ const arc = (key, y, s, o, t) => { if(o <= .003) return; const a = F.X(A), b = F.X(2 * A), h = Math.min(u * 1.2, (b - a) * .5), m = (a + b) / 2; sp.push(rawS(key, `<path d="M${f1(a)} ${f1(y)}Q${f1(m)} ${f1(y + s * h * 1.7)} ${f1(b)} ${f1(y)}" fill="none" stroke="${COL.times}" stroke-width="2.6"/><path d="${arrow(b, y, .5, -s * .86, u * .24)}" fill="${COL.times}"/>`, { o, z:2 }), txS(key + "t", m, y + s * (h * .92 + fs * .55) + fs * .34, "× 2", { fs, c:COL.times, o, own:true, fix:true, z:3 })); }; arc("ar1", Y0 + u * 1.95, 1, seg(e, .4, .9)); arc("ar2", Oy - u * 2, -1, told2); }
    makeAfter(sp, k, F, R, A, B);
    G.F = F;
  }
  /* once there is a graph: the far point, the line, the check, the equation */
  function makeAfter(sp, k, F, R, A, B){
    const id = idAt(k), u = G.u, e = G.e, far = R.far, K = R.kv, eq = R.eq, n = i => IDX[i] != null && k >= IDX[i]; if(!n("far")) return;
    const fr = ST[IDX.far].ask ? rv(k, "far") : id === "far" ? ease(seg(e, .2, .9)) : 1, L = S.live, atDraw = id === "draw", mD = atDraw || id === "check" ? L && L.dm != null ? L.dm : K * .52 : K;
    /* what a small slip does: 1 mm at the near point, 1 mm at the far point */
    if(id === "far" && ST[k].ask && fr > 0){
      const O = F.P([0, 0]), near = [A, B], sl = u * .34, wedge = (key, p, c, t) => { const Pp = F.P(p), hi = [Pp[0], Pp[1] - sl], end = q => { const d = [q[0] - O[0], q[1] - O[1]], z = Math.min((F.R - O[0]) / Math.max(1e-6, d[0]), (O[1] - F.y) / Math.max(1e-6, -d[1])) * t; return [O[0] + d[0] * z, O[1] + d[1] * z]; }, a = end(Pp), b = end(hi); sp.push(pgS(key, [O, a, b], { fill:c + "33", z:1 }), plS(key + "l", [O, b], c, { sw:2.4, z:2, soft:true, dash:"7 5" }), plS(key + "k", [O, a], CLN, { sw:lw() * .7, z:2, soft:true, o:.8 }), { t:"cir", k:key + "c", x:hi[0], y:hi[1], r:u * .3, c, fill:"#fff", sw:2.6, z:4 }); };
      wedge("wn", near, CX, fr); wedge("wf", far, CG, fr);
    }
    if(id === "far" || atDraw || id === "check" || id === "grad"){ const o = atDraw || id === "check" || id === "grad" ? 1 : ST[k].ask ? 1 : fr; pt(sp, "far", F, far, id === "far" && ST[k].ask && fr < .5 ? CP : CG, { o, h:ptx(...far), off:id === "far" && fr < .5 ? [-1, .1] : [-.1, 1], gap:id === "far" && fr < .5 ? 0 : u * .5, z:4 }); if(id === "far" && ST[k].ask) ptS(sp, "nr", F, [A, B], { c:CP, r:u * .32, h:eq ? `(1, ${qT(R.k)})` : ptx(A, B), off:[1, .5] }); }
    if(eq || n("draw")) sp.push(dotS("p0", F.P([0, 0]), CS, u * .4, { z:4 }));
    if(n("draw")){
      if(atDraw){ const m = S.set.hand ? mD : K, t = S.set.hand ? 1 : ease(seg(e, .1, .9)), ok = L && L.dok; graphL(sp, F, m, 0, { t, from:0, sw:lw() * 1.05 }); if(S.set.hand && k === S.step && G.e >= 1 && !ok) sp.push(hdlS("dh", dhAt(F, m), CP, u * .62)); }
      else { const m = id === "check" ? lerp(S.set.hand && G.e < 1 ? mD : K, K, ease(seg(e, 0, .35))) : id === "live" ? liveK() : K; graphL(sp, F, m, 0); }
    }
    if(id === "check"){ const x = eq ? eqX(R) : r6(4 * A), y = r6(K * x), t = rv(k, "check"); xPill(sp, "cx", F, x, vs(x), CP, { o:seg(e, .4, .9) }); if(t < 1) sp.push(lnS("cv", F.P([x, 0]), [F.X(x), F.y], CX, { sw:2.4, dash:"3 6", o:seg(e, .4, .9) * (1 - t), z:2 })); if(t > 0){ pathS(sp, "cg", [[F.x, F.Y(y)], F.P([x, y])], t, CP, { o:.9 }); yPill(sp, "cy", F, y, vs(y), CP, { o:t }); pt(sp, "ck", F, [x, y], CG, { o:seg(t, .7, 1), h:ptx(x, y), off:[1, .7] }); } }
    if(id === "eq"){ const t = rv(k, "eq"); if(t > 0){ const m = 7; triS(sp, "tr", F, [(m - 1) * A, (m - 1) * B], [m * A, m * B], { ax:vs(A), ay:vs(B), o:t, mark:false }); eqLabS(sp, "el", F, Lk(K), `~y~ = [p]${kT(R)}[/]~x~`, CLN, { o:t, fs:u * 1.35, at:[.5, .42, .58, .34, .66], side:1, pri:8 }); } }
    if(id === "grad"){ const t = rv(k, "grad"); triS(sp, "tr", F, [0, 0], far, { ay:vs(far[1]), mark:false, o:1 }); sp.push(txS("tra", F.X(far[0] * .66), F.B - u * .5, vs(far[0]), { fs:u * .98, c:CO, own:true, fix:true, z:4 })); if(t > 0) eqLabS(sp, "el", F, Lk(K), eqTk(R.k), CLN, { o:t, fs:u * 1.35, at:[.5, .42, .58, .34, .66], side:1, pri:8 }); }
    if(id === "live") liveMark(sp, k, F, liveK());
  }
  const eqTk = k => `~y~ = ${k.v === 1 ? "" : `[p]${qT(k)}[/]`}~x~`;
  /* where the handle is on the line the class is turning */
  const dhAt = (F, m) => { const X = F.x1 / PAD, Y = F.y1 / PAD, x = Math.min(X * .8, Y * .92 / m); return F.P([x, m * x]); };
  function scEq(sp, k){
    const R = S.R, u = G.u, e = G.e, id = idAt(k), F = plotK(k, viewAt(k)), z = rv(k, "zero"); axU(sp, F, specF(R, 1)); axesL(sp, F); titles(sp, F, "~x~", "~y~", { yc:COL.ink });
    sp.forEach(s => { if(s.k === "xt" || s.k === "yt"){ s.cls = "mt"; s.fs = u * 1.35; } }); sp.find(s => s.k === "yt").x = F.x - u * .3;
    if(k <= IDX.far) sp.push(txS("eqb", F.X(R.X * .36), F.Y(R.Y * .78), eqTk(R.k), { fs:u * (k === 0 ? 2.2 : 1.6), c:CLN, fix:true, z:3 }));
    if(id === "zero"){ if(z < 1) sp.push({ t:"cir", k:"zc", x:F.x, y:F.B, r:u * .7, c:CX, sw:3, z:4, o:seg(e, .3, .8) * (1 - z) }); if(z > 0) sp.push(dotS("p0", F.P([0, 0]), CS, u * .4, { z:4, o:z })); if(z > 0) ptS(sp, "p0t", F, [0, 0], { c:CS, r:.01, h:"(0, 0)", off:[1, -.8], gap:u * .4, o:z }); }
    makeAfter(sp, k, F, R, 1, R.k.v); G.F = F;
  }
  const liveK = () => { const L = S.live, R = S.R; return L && L.fb != null ? L.fb / R.P.f[0] : L && L.ek != null ? L.ek : R.kv; };
  /* a point on the line that can be dragged, and the way to it from both axes */
  function liveMark(sp, k, F, m){
    const L = k === S.step && G.e >= 1 ? needLive() : S.live || { x:r6(F.x1 / PAD * .6) }, x = L.x, y = r6(m * x), u = G.u, off = y > F.y1; if(off) return;
    pathS(sp, "g1", [[F.X(x), F.B], F.P([x, y]), [F.x, F.Y(y)]], 1, CP); sp.push(hdlS("mk", F.P([x, y]), CP, u * .5)); pillS(sp, "mp", F.X(x), F.B + u * .1, vs(x), CP); yPill(sp, "my", F, y, n3(y), CG);
  }

  /* =====================================================================
     TAB 2: read it both ways
     ===================================================================== */
  function scRead(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), K = R.kv, sx = R.gx[1], sy = R.gy[1]; axU(sp, F, V.b); axesL(sp, F); titles(sp, F, axT(P.a), axT(P.b)); graphL(sp, F, K, 0); sp.push(dotS("p0", F.P([0, 0]), CS, u * .34, { z:3 })); G.F = F;
    const v = R.go[0], y = r6(K * v), w = R.ret[0], x = r6(w / K);
    if(id === "est"){ xPill(sp, "gx", F, v, vs(v), CP, { o:seg(e, .3, .8) }); unitBars(sp, F, rv(k, "est")); }
    if(id === "read"){ const t = rv(k, "read"), a = [F.X(v), F.B], b = F.P([v, y]), c = [F.x, F.Y(y)]; xPill(sp, "gx", F, v, vs(v), CP); pathS(sp, "g1", [a, b], ease(seg(e, .25, .95)), CP); pathS(sp, "g2", [b, c], t, CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(e, .8, 1), z:4 })); if(t < 1) sp.push(txS("gq", F.x - u * 1.1, F.Y(y) + u * .4, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4, o:seg(e, .7, 1) * (1 - seg(t, .6, .9)) })); yPill(sp, "gy", F, y, vs(rdV(y, sy)), CG, { o:seg(t, .85, 1) }); }
    if(id === "back"){ const t = rv(k, "back"), a = [F.x, F.Y(w)], b = F.P([x, w]), c = [F.X(x), F.B]; yPill(sp, "gy", F, w, vs(w), CP); pathS(sp, "g1", [a, b], ease(seg(e, .25, .95)), CP); pathS(sp, "g2", [b, c], t, CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(e, .8, 1), z:4 })); if(t < 1) sp.push(txS("gq", F.X(x), F.B + u * 1.25, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4, o:seg(e, .7, 1) * (1 - seg(t, .6, .9)) })); xPill(sp, "gx", F, x, vs(rdV(x, sx)), CG, { o:seg(t, .85, 1) }); }
    if(id === "exact"){ const a = [F.x, F.Y(w)], b = F.P([x, w]), c = [F.X(x), F.B], h = sx / 2, bx = z => F.X(z); sp.push(pgS("bd", [[bx(rdV(x, sx) - h / 2), F.B], [bx(rdV(x, sx) + h / 2), F.B], [bx(rdV(x, sx) + h / 2), F.y], [bx(rdV(x, sx) - h / 2), F.y]], { fill:"#ddd6fe", o:.75 * seg(e, .3, .9), z:0 })); yPill(sp, "gy", F, w, vs(w), CP); pathS(sp, "g1", [a, b, c], 1, CP); sp.push(dotS("gd", b, CP, u * .36, { z:4 })); xPill(sp, "gx", F, x, vs(rdV(x, sx)), CG); eqLabS(sp, "el", F, Lk(K), `~y~ = [p]${kT(R)}[/]~x~`, CLN, { fs:u * 1.3, at:[.86, .8, .74, .3], side:1, pri:6 }); }
    if(id === "live"){ const L = k === S.step && G.e >= 1 ? needLive() : S.live || { x:v, from:"a", hide:0 }, X = L.x, Y = r6(K * X), A = [F.X(X), F.B], M = F.P([X, Y]), B = [F.x, F.Y(Y)], ab = L.from !== "b", hid = !!L.hide; pathS(sp, "g1", ab ? hid ? [A, M] : [A, M, B] : hid ? [B, M] : [B, M, A], 1, CP); sp.push(hdlS("mk", M, CP, u * .5));
      if(ab){ pillS(sp, "mp", A[0], F.B + u * .1, vs(X), CP); hid ? sp.push(txS("gq", F.x - u * 1.1, B[1] + u * .4, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4 })) : yPill(sp, "my", F, Y, vs(rdV(Y, sy)), CG); }
      else { yPill(sp, "my", F, Y, vs(Y), CP); hid ? sp.push(txS("gq", A[0], F.B + u * 1.25, "?", { fs:u * 1.2, c:CX, own:true, fix:true, bg:"#fdf2f8", z:4 })) : xPill(sp, "gx", F, X, vs(rdV(X, sx)), CG); } }
  }
  /* one of each, drawn to the same scale: how many of the small one make the big one */
  function unitBars(sp, F, t){
    const R = S.R, P = R.P, k = R.kv, u = G.u, big = Math.max(k, 1 / k); if(t <= 0 || big > 12 || P.own) return; const A = `1 ${uS(P.a) === P.a.n ? P.a.one : P.a.s}`, B = `1 ${uS(P.b) === P.b.n ? P.b.one : P.b.s}`, fs = u * .9, w = Math.min(F.w * .5, u * 13), h = u * 1.1, x0 = F.x + F.w * .06, y0 = F.y + F.h * .06 + fs, more = k > 1, [T1, T2] = more ? [A, B] : [B, A], c1 = more ? COL.ink : COL.tealD, c2 = more ? COL.tealD : COL.ink, sw = w / big; let g = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="${c1}" opacity=".85"/>`;
    for(let i = 0; i < Math.ceil(big - 1e-9); i++){ const W = Math.min(sw, w - i * sw); g += `<rect x="${f1(x0 + i * sw)}" y="${f1(y0 + h * 1.35)}" width="${f1(Math.max(1, W - 1.5))}" height="${f1(h)}" rx="3" fill="${c2}" opacity="${i ? .28 : .85}"/>`; }
    sp.push(rawS("ub0", `<rect x="${f1(x0 - u * .5)}" y="${f1(y0 - fs * 1.5)}" width="${f1(w + u)}" height="${f1(h * 2.35 + fs * 3)}" rx="${f1(u * .5)}" fill="#fff" stroke="#e2e8f0" stroke-width="1.5"/>${g}`, { z:3, o:t }), txS("ub1", x0, y0 - fs * .38, T1, { cls:"ui", a:"start", fs, c:c1, o:t, own:true, fix:true, z:4 }), txS("ub2", x0, y0 + h * 2.35 + fs * 1.05, T2, { cls:"ui", a:"start", fs, c:c2, o:t, own:true, fix:true, z:4 }));
  }

  /* =====================================================================
     TAB 3: off the edge
     ===================================================================== */
  function scEdge(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), K = R.kv, { v, base, mult } = R.off, y0 = r6(K * base), y = r6(K * v); axes2(sp, F, V); axesL(sp, F); titles(sp, F, axT(P.a), axT(P.b)); graphL(sp, F, K, 0); sp.push(dotS("p0", F.P([0, 0]), CS, u * .36, { z:4 })); G.F = F;
    const zo = V.b.X / R.X > 1 || V.a.X / R.X > 1;
    /* the first graph, as a corner of the longer one */
    if(zo && k > 0){ const a = F.P([R.X * PAD, R.Y * PAD]), o = id === "why" ? 1 - seg(e, .5, .9) : id === "zoom" ? 1 : .8, big = a[0] - F.x > 3; if(big && o > .01) sp.push(pgS("old", [[F.x, F.B], [a[0], F.B], a, [F.x, a[1]]], { fill:"#ede9fe", c:CP, sw:2.2, dash:"6 5", o:o * .75 * seg(V.t < 1 ? V.t : 1, .02, .2), z:0 })); }
    if(id === "stuck"){ const t = rv(k, "stuck"), a = [F.X(base), F.B], b = F.P([base, y0]), c = [F.x, F.Y(y0)]; if(t < 1) sp.push(linS("off", [F.R - u * 1.2, F.B - u * 1.1], [F.R + u * .9, F.B - u * 1.1], CX, { sw:3, z:3, o:seg(e, .3, .8) * (1 - t) }), txS("offt", F.R - u * 1.5, F.B - u * .78, uv(P.a, v), { a:"end", fs:u * 1.1, c:CX, own:true, fix:true, z:3, o:seg(e, .3, .8) * (1 - t) })); if(t > 0){ xPill(sp, "gx", F, base, vs(base), CP, { o:seg(t, 0, .2) }); pathS(sp, "g1", [a, b, c], seg(t, .1, .8), CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(t, .4, .6), z:4 })); yPill(sp, "gy", F, y0, vs(y0), CG, { o:seg(t, .8, 1) }); } }
    if(id === "zoom"){ const z = ST[k].ask ? rv(k, "zoom") : e; pt(sp, "b1", F, [base, y0], CP, { h:F.X(base) - F.x > u * 3 ? ptx(base, y0) : "", off:[1, .5], r:u * .34 }); if(z > .5) pt(sp, "b2", F, [v, y], CG, { o:seg(z, .75, 1), h:ptx(v, y), off:[1, .5] }); }
    if(id === "two"){ const [t, parts] = R.two, z = rv(k, "two"), n = parts.length; let a = 0, i = 0; parts.forEach((p, j) => { const b = r6(a + p), tt = seg(z, j / n, (j + 1) / n); if(tt > 0) triS(sp, "tr" + j, F, [a, r6(K * a)], [b, r6(K * b)], { ax:vs(p), ay:vs(r6(K * p)), t:tt, mark:false }); a = b; i++; }); xPill(sp, "gx", F, t, vs(t), CP, { o:seg(e, .5, .95) }); if(z > .9) pt(sp, "b2", F, [t, r6(K * t)], CG, { o:seg(z, .9, 1), h:ptx(t, r6(K * t)), off:[-1, -.3] }); }
    if(id === "why"){ const z = rv(k, "why"); if(z > 0){ ptS(sp, "oo", F, [0, 0], { c:CS, r:.01, h:"(0, 0)", off:[1, -.55], gap:u * .5, o:z }); sp.push({ t:"cir", k:"oc", x:F.x, y:F.B, r:u * .8, c:CS, sw:3, z:4, o:z }); const b = [base, y0]; pt(sp, "b1", F, b, CP, { o:z, h:ptx(...b), off:[1, .5], r:u * .34 }); pt(sp, "bh", F, [r6(base / 2), r6(y0 / 2)], CP, { o:z, h:ptx(r6(base / 2), r6(y0 / 2)), off:[1, .5], r:u * .34 }); } }
    if(id === "live") liveMark(sp, k, F, K);
  }

  /* =====================================================================
     TAB 4: does it start at zero?
     ===================================================================== */
  function scZero(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), V = viewAt(k), F = plotK(k, V), m = R.m.v, live = id === "live", L = live ? k === S.step && G.e >= 1 ? needLive() : S.live || { x:R.v <= 20 ? R.v : 20, c:R.c } : null, c = live ? L.c : R.c, f = x => r6(m * x + c), v = R.v, v2 = R.v2, n = v2 / v; axes2(sp, F, V); axesL(sp, F); titles(sp, F, axT(P.a), axT(P.b)); G.F = F;
    graphL(sp, F, m, c); const cT = vs(r6(c)), hollow = o => sp.push({ t:"cir", k:"o0", x:F.x, y:F.B, r:u * .42, c:CX, fill:"#fff", sw:2.8, z:4, o });
    const s0 = (o) => { sp.push(dotS("c0", F.P([0, c]), CS, u * .4, { z:4, o:o == null ? 1 : o })); };
    if(k > 0 && !live && id !== "read") yPill(sp, "yc", F, c, cT, CS, { o:F.Y(0) - F.Y(c) > u * 1.1 ? 1 : 0 });
    if(!live && id !== "read" && k > 0) s0();
    if(id === "read"){ const y = f(v), a = [F.X(v), F.B], b = F.P([v, y]), z = [F.x, F.Y(y)], t = seg(e, .1, .9); xPill(sp, "gx", F, v, vs(v), CP); pathS(sp, "g1", [a, b, z], t, CP); sp.push(dotS("gd", b, CP, u * .36, { o:seg(t, .4, .6), z:4 })); yPill(sp, "gy", F, y, vs(y), CG, { o:seg(t, .9, 1) }); }
    if(id === "try" || id === "start"){
      const t = id === "start" ? 1 : rv(k, "try"), y = f(v), Y = f(v2), z = r6(n * y);
      pt(sp, "b1", F, [v, y], CP, { r:u * .34, h:t < .3 || id === "start" ? "" : ptx(v, y), off:[-.4, -1] });
      if(id === "try" && t > 0){ const w = seg(t, .55, .95), inn = seg(F.R - F.X(v2), 0, u * 2); if(w > 0){ sp.push(plS("ray", [F.P([0, 0]), lerp2(F.P([0, 0]), F.P([v2, z]), w)], CX, { sw:lw() * .8, dash:"8 6", z:2, soft:true })); pt(sp, "bad", F, [v2, z], CX, { o:seg(t, .85, 1), h:`${vs(n)} × ${vs(y)} = ${vs(z)}`, off:[-1, 0] }); } xPill(sp, "gx", F, v2, vs(v2), CP, { o:seg(t, .6, .9) * inn }); pt(sp, "b2", F, [v2, Y], CG, { o:seg(t, .7, 1) * inn, h:vs(Y), off:[0, 1] }); }
      if(id === "start"){ const a = ST[k].ask ? rv(k, "start") : seg(e, .3, 1), w = clamp(F.w * .045, 9, u * 1.7), bar = (key, x, y0, y1, fill, o) => { const p = F.P([x, y0]), q0 = F.P([x, y1]); if(o > .01 && p[1] - q0[1] > .5) sp.push(pgS(key, [[p[0] - w / 2, p[1]], [p[0] + w / 2, p[1]], [p[0] + w / 2, q0[1]], [p[0] - w / 2, q0[1]]], { fill, c:"#fff", sw:1.4, o, z:3 })); };
        const o0 = seg(e, .3, .8); bar("s1", v, 0, c, "#1d4ed8", o0); bar("t1", v, c, y, "#f97316", o0); bar("s2", v2, 0, c, "#1d4ed8", o0); bar("t2", v2, c, lerp(c, Y, ST[k].ask ? a : a), "#f97316", o0); xPill(sp, "gx", F, v2, vs(v2), CP); xPill(sp, "gx0", F, v, vs(v), CP);
        const lab = (key, x, y, h, col, o, d) => { const fs = u * 1.02, W = txW(h, fs), px = F.X(x) + d * (w / 2 + W / 2 + u * .45); sp.push(txS(key, px, F.Y(y) + fs * .34, h, { fs, c:col, o, own:true, fix:true, z:4, bg:"#ffffff" })); }; const lift = Math.max(0, u * 1.5 - (F.Y(c / 2) - F.Y((c + Y) / 2))) / F.sy; lab("l2", v2, (c + Y) / 2 + lift, ST[k].ask && a < .5 ? "?" : `${vs(r6(y - c))} × ${vs(n)} = ${vs(r6(Y - c))}`, ST[k].ask && a < .5 ? CX : CO, o0, -1); if(F.Y(0) - F.Y(c) > u * .7) lab("l1", v2, c / 2, cT, CS, o0, -1);
        if(a > .8) pt(sp, "b2", F, [v2, Y], CG, { o:seg(a, .8, 1), h:vs(Y), off:[-.6, -1] }); }
    }
    if(id === "name" || id === "test"){ hollow(seg(e, .4, .9)); }
    if(id === "change"){ const t = rv(k, "change"), x0 = 20, x1 = 30; triS(sp, "tr", F, [x0, f(x0)], [x1, f(x1)], { ax:"+ 10", ay:t > .5 ? `+ ${vs(r6(10 * m))}` : "?", o:seg(e, .3, .9), mark:false }); }
    if(live){
      const x = L.x, y = f(x), Y = f(2 * x), z = r6(2 * y), same = Math.abs(c) < 1e-9; if(!same) hollow(1);
      sp.push(plS("ray", [F.P([0, 0]), F.P([2 * x, z])].map((p, i) => i && p[1] < F.y ? lerp2(F.P([0, 0]), p, (F.B - F.y) / (F.B - p[1])) : p), same ? CG : CX, { sw:lw() * .75, dash:"8 6", z:2, soft:true }));
      if(z <= F.y1) pt(sp, "bad", F, [2 * x, z], same ? CG : CX, { h:same ? "" : `2 × ${vs(y)} = ${vs(z)}`, off:[-1, -.3] }); pt(sp, "b2", F, [2 * x, Y], CG, { h:vs(Y), off:[.8, .8] });
      sp.push(hdlS("mk", F.P([x, y]), CP, u * .5), hdlS("hc", F.P([0, c]), CS, u * .52)); sp.push(lnS("gv", F.P([x, y]), [F.X(x), F.B], CP, { sw:2.2, dash:"6 5", z:1 }), lnS("gv2", F.P([2 * x, Math.min(z, F.y1)]), [F.X(2 * x), F.B], COL.soft, { sw:2, dash:"4 5", z:1 })); pillS(sp, "mp", F.X(x), F.B + u * .1, vs(x), CP); xPill(sp, "gx", F, 2 * x, vs(2 * x), COL.muted); yPill(sp, "yc", F, c, cT, CS);
    }
  }

  /* =====================================================================
     TAB 5: swap the axes. The graph turns over its diagonal: (x, y) becomes (y, x)
     ===================================================================== */
  function scSwap(sp, k){
    const R = S.R, P = R.P, u = G.u, e = G.e, id = idAt(k), live = id === "live", L = live ? k === S.step && G.e >= 1 ? needLive() : S.live || { x:r6(R.X * .6), fl:1 } : null, z = live ? L.fl : id === "two5" ? rv(k, "two5") : k > 0 ? 1 : 0, l = leftS(), b = boxAt(k), top = u * 2.1, bot = u * BOT(), sd = Math.max(70, Math.min(b.w - l - u * 1.6, b.h - top - bot)), x0 = b.x + l + Math.max(0, (b.w - l - u * 1.6 - sd) / 2), y1 = b.y + top + Math.max(0, (b.h - top - bot - sd) / 2), B = y1 + sd, Xw = R.X * PAD, Yw = R.Y * PAD, C = Math.cos(Math.PI * z), K = R.kv;
    G.rc = { x0:x0 - l, x1:x0 + sd + u * 1.4, y0:b.y, y1:b.y + b.h }; const T = (p, q) => { const s = (p + q) / 2, d = (p - q) / 2 * C; return [x0 + (s + d) * sd, B - (s - d) * sd]; }, D = (p, q) => { const s = (p + q) / 2, d = (p - q) / 2 * C; return [s + d, -(s - d)]; };
    let m = "", M = ""; const ln = (a, c, w) => `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`; const small = R.gx[1] / Xw * sd >= 4.2, smY = R.gy[1] / Yw * sd >= 4.2;
    if(small) ticks(0, Xw, R.gx[1]).forEach(x => { m += ln(T(x / Xw, 0), T(x / Xw, 1)); }); if(smY) ticks(0, Yw, R.gy[1]).forEach(y => { m += ln(T(0, y / Yw), T(1, y / Yw)); }); ticks(0, Xw, R.gx[0]).forEach(x => { M += ln(T(x / Xw, 0), T(x / Xw, 1)); }); ticks(0, Yw, R.gy[0]).forEach(y => { M += ln(T(0, y / Yw), T(1, y / Yw)); });
    sp.push(rawS("grid", `<path d="${m}" stroke="#e6ecf3" stroke-width="1" fill="none"/><path d="${M}" stroke="#c3cedc" stroke-width="1.2" fill="none"/>`, { z:0 }));
    const O = [x0, B], ua = unit2(T(0, 0), Math.abs(C) < 1e-6 ? T(1, 1) : T(1, 0)), ub = unit2(T(0, 0), Math.abs(C) < 1e-6 ? T(1, 1) : T(0, 1)); axisS(sp, "ax0", O, ua, dist(T(0, 0), T(1, 0)), COL.ink); axisS(sp, "ay0", O, ub, dist(T(0, 0), T(0, 1)), COL.tealD);
    /* a number gives way to the label of the point that is being moved */
    const mv = live && (z < .02 || z > .98) ? T(L.x / Xw, K * L.x / Yw) : null, under = (p, side, w) => !!mv && (Math.abs(p[0] - x0) < 2 && (z < .5) === (side === 1) ? Math.abs(p[1] - mv[1]) < u * 1.15 : Math.abs(p[1] - B) < 2 && Math.abs(p[0] - mv[0]) < w / 2 + u * 2.1);
    const fs = u * .84, on = seg(Math.abs(C), .45, .85), num = (v, M0, W, side, key) => { const st = thin(M0, sd / W, Math.max(fs * 1.5, txW(vs(Math.floor(W / M0) * M0), fs) + u * .6)); ticks(0, W, st).forEach((x, i) => { const p = side ? T(0, x / W) : T(x / W, 0), d = side ? D(-1, 0) : D(0, -1), h = vs(x), w = txW(h, fs); if(on > .003 && !under(p, side ? 1 : 0, w)) sp.push(txS(key + i, p[0] + d[0] * (w / 2 + u * .42), p[1] + d[1] * u * .82 + fs * .34, h, { fs, c:side ? COL.tealD : COL.ink, o:on, own:true, fix:true, halo:false, z:1 })); }); };
    num(0, R.gx[0], Xw, 0, "na"); num(0, R.gy[0], Yw, 1, "nb");
    const tA = axT(P.a), tB = axT(P.b), bott = z < .5; const lo = seg(Math.abs(C), .3, .8); sp.push(txS("xt", x0 + sd / 2, B + u * (G.card ? 2.3 : 3.15), bott ? tA : tB, { cls:"ui", fs:tSz(bott ? tA : tB, sd + l * .5), c:bott ? COL.ink : COL.tealD, o:lo, own:true, fix:true, z:2 }), txS("yt", x0 - l + u * .4, y1 - u * .95, bott ? tB : tA, { cls:"ui", a:"start", fs:tSz(bott ? tB : tA, sd + l * .5), c:bott ? COL.tealD : COL.ink, o:lo, own:true, fix:true, z:2 }));
    const e1 = Math.min(1, Yw / K / Xw), pE = T(e1, e1 * Xw * K / Yw); sp.push(plS("line", [O, pE], CLN, { sw:lw() * 1.12, z:2, soft:true }), dotS("p0", O, CS, u * .36, { z:4 })); if(z > 0 && z < 1) sp.push(plS("dg", [O, [x0 + sd, y1]], COL.soft, { sw:1.8, dash:"5 6", z:1, soft:true }));
    G.F = z < .5 ? plotF({ x:x0, y:y1, w:sd, h:sd }, { x0:0, x1:Xw, y0:0, y1:Yw }) : plotF({ x:x0, y:y1, w:sd, h:sd }, { x0:0, x1:Yw, y0:0, y1:Xw }); const F = G.F;
    if(!live && id !== "grad" && id !== "mean"){ const x = r6(P.f[0] * 6), y = r6(P.f[1] * 6), p = T(x / Xw, y / Yw); sp.push(dotS("pp", p, CP, u * .4, { z:4 })); const h = bott ? ptx(x, y) : ptx(y, x), w = txW(h, u * 1.05); sp.push(txS("ppt", p[0] + w / 2 + u * .7, p[1] + u * .9, h, { fs:u * 1.05, c:CP, o:lo, own:true, fix:true, cnt:true, z:4 })); }
    if(id === "grad" || id === "mean"){ const [A, Bv] = P.f, j = 6; triS(sp, "tr", F, [j * Bv, j * A], [(j + 1) * Bv, (j + 1) * A], { ax:vs(Bv), ay:vs(A), o:seg(e, .3, .9), mark:false }); }
    if(live){ const p = bott ? L.x : r6(K * L.x), y = bott ? r6(K * L.x) : L.x; if(z < .02 || z > .98){ pathS(sp, "g1", [[F.X(p), F.B], F.P([p, y]), [F.x, F.Y(y)]], 1, CP); pillS(sp, "mp", F.X(p), F.B + u * .1, n3(p), CP); yPill(sp, "my", F, y, n3(y), CG); } sp.push(hdlS("mk", T(L.x / Xw, K * L.x / Yw), CP, u * .5)); }
  }
  function leftS(){ const u = G.u, R = S.R, fs = u * .9; return Math.max(...[[R.X, R.gx[0]], [R.Y, R.gy[0]]].map(([X, M]) => txW(vs(Math.floor(X / M + 1e-9) * M), fs, "ui"))) + u * 1.5; }

  function sceneRaw(k){
    const sp = [], q = S.q; [null, q.kind === "eq" ? scEq : scMake, scRead, scEdge, scZero, scSwap][q.tab](sp, k); return sp;
  }

  /* =====================================================================
     THE CARDS BESIDE THE BOARD
     ===================================================================== */
  const cv = (v, u, c) => `<b class="${c || ""}">${v} <small>${uS(u)}</small></b>`;
  const convH = (a, mid, b) => `<div class="conv${G.wide ? "" : " row"}">${a}<i>${mid}</i>${b}</div>`;
  const SHOWB = `<div class="ovBtns">${chip("done", 1, "Show me", " go")}</div>`;
  /* a sum is kept on one line, but not when it is longer than its card (a typed unit can have a long name): then it breaks before =, then at the other signs, then between any two words */
  let cardsH = "";
  const LOOSE = [[/\u00a0([=≈])\u00a0/g, " $1\u00a0"], [/\u00a0([×÷])\u00a0/g, " $1\u00a0"], [/\u00a0(?![\d(])/g, " "]];
  function onDraw(){
    const o = $("bOv"); let ch = false; if(o.innerHTML === cardsH) return;
    o.querySelectorAll(".ovCard").forEach(c => { for(const [re, to] of LOOSE){ if(c.scrollWidth <= c.clientWidth + 1) break; const w = document.createTreeWalker(c, 4); for(let n = w.nextNode(); n; n = w.nextNode()) { const t = n.data.replace(re, to); if(t !== n.data){ n.data = t; ch = true; } } } });
    if(ch) renderOverlay();                                    /* a card that is now taller is fitted to the board again */
    cardsH = o.innerHTML;
  }
  function drawCard(){
    const L = needLive(), far = S.R.far; return L.dok ? `<div class="vHead">That’s it</div>${vsay(`The line goes through (0, 0) and ${PTT(...far)}.`, "good")}` : `<div class="vHead">Turn the line</div><div class="vSay ask">Drag its end. It has to go through (0, 0) and ${PTT(...far)}.</div>${SHOWB}`;
  }
  /* the numbers the class can change: the second half of the fact, or the k of y = kx */
  const KS = [[1, 10], [1, 5], [1, 4], [1, 3], [2, 5], [1, 2], [3, 5], [2, 3], [3, 4], [4, 5], [1, 1], [6, 5], [5, 4], [3, 2], [8, 5], [2, 1], [5, 2], [3, 1], [18, 5], [4, 1], [5, 1], [6, 1], [8, 1], [10, 1], [12, 1], [15, 1], [20, 1]].map(z => rat(...z));
  const fbS = B => B >= 100 ? 50 : B >= 40 ? 5 : B >= 5 ? 1 : B >= 1.5 ? .5 : .1;
  function makeCard(){
    const L = needLive(), R = S.R, x = L.x, m = liveK(), y = r6(m * x);
    if(R.eq){ const k = L.kr, i = KS.findIndex(z => z.v > k.v - 1e-9); return `<div class="conv row"><b>${x_} = ${vs(x)}</b><b class="y">${y_} = ${n3(y)}</b></div>${vsay(`${qH(k)} × ${vs(x)} ${eq3(y)}`)}${stepr("ek", EQ(`${y_} = `) + "", PU(k.v === 1 ? "1" : qH(k)) + x_, i <= 0, k.v >= KS[KS.length - 1].v - 1e-9)}${vsay(`The gradient is ${qH(k)}: ${k.v > 1 ? `every 1 across is ${n3(k.v)} up` : k.v === 1 ? "every 1 across is 1 up" : `every ${k.d} across is ${k.n} up`}.`)}<div class="ovBtns">${gBtn}</div>`; }
    const P = R.P, [A, B] = P.f, ch = Math.abs(L.fb - B) > 1e-9, s = fbS(B);
    return convH(cv(vs(x), P.a), ch ? "would be" : P.ex && ex3(y) ? "is" : "is about", cv(n3(y), P.b, "y")) + stepr("fb", `${uv(P.a, A)} ${ch ? "would be" : "is" + (P.ex ? "" : " about")}`, uv(P.b, r6(L.fb)).replace(/\u00a0(?!\d)/g, " "), L.fb - s < B * .3, L.fb + s > B * 1.7).replace('"stepr"', '"stepr two"') + vsay(ch ? P.own ? `Gradient: ${vs(r6(L.fb))} ÷ ${vs(A)} ${eq3(m)}. The line turns, but it still starts at (0, 0).` : `That isn’t true of ${P.a.n}. But the line still starts at (0, 0).` : `Gradient: ${vs(B)} ÷ ${vs(A)} ${eq3(m)}. That is the ${P.b.n} for every ${P.a.one}.`) + `<div class="ovBtns">${ch ? chip("fact", 1, "The real fact", " go") : ""}${gBtn}</div>`;
  }
  function readCard(){
    const L = needLive(), R = S.R, P = R.P, K = R.kv, x = L.x, y = r6(K * x), ab = L.from !== "b", h = L.hide, sx = R.gx[1], sy = R.gy[1], q = `<b class="u">? <small>${uS(ab ? P.b : P.a)}</small></b>`;
    const near = !(P.ex && onG(ab ? y : x, ab ? sy : sx)), ans = ab ? cv(vs(rdV(y, sy)), P.b, "y") : cv(vs(rdV(x, sx)), P.a);
    return convH(ab ? cv(vs(x), P.a) : cv(vs(y), P.b, "y"), h || !near ? "is" : "is about", h ? q : ans) + (h ? `<div class="vSay ask">${ab ? "Up to the line, then across." : "Across to the line, then down."}</div>` : vsay(ab ? `${vs(x)} × ${n3(K)} ${eq3(y)}` : `${vs(y)} ÷ ${n3(K)} ${eq3(x)}`)) + `<div class="ovBtns">${h ? chip("show", 1, "Show", " go") : chip("next1", 1, "Ask another", " go")}${h ? chip("next1", 1, "Another") : chip("cover", 1, "Cover it")}</div>`;
  }
  const NS = [2, 3, 5, 10, 100, 1000];
  function edgeCard(){
    const L = needLive(), R = S.R, P = R.P, y = r6(R.kv * L.x), n = L.n, sm = !G.wide;
    return ratioT(P, [[vs(L.x), n3(y)], [vs(r6(L.x * n)), n3(r6(y * n)), "sum"]], [`× ${vs(n)}`]) + `<div class="ovBtns">${NS.map(z => chip("n", z, `× ${vs(z)}`, n === z ? " on" : "")).join("")}</div>` + (sm ? "" : vsay(L.x * n > R.X ? `${uv(P.a, r6(L.x * n))} is off the graph. You can still work it out.` : `${uv(P.a, r6(L.x * n))} is on the graph too. Check it.`));
  }
  function zeroCard(){
    const L = needLive(), R = S.R, P = R.P, c = r6(L.c), f = v => r6(R.m.v * v + c), x = L.x, y = f(x), Y = f(2 * x), same = Math.abs(c) < 1e-9;
    return `<table class="rtp"><tr><th>${uS(P.a)}</th><th>${uS(P.b)}</th></tr><tr><td>${vs(x)}</td><td class="cT">${vs(y)}</td></tr><tr class="sum"><td>${vs(2 * x)}</td><td>${vs(Y)}</td></tr></table>` + vsay(same ? `Twice ${vs(y)} is ${vs(2 * y)}. Now you can multiply: this is direct variation.` : `Twice ${vs(y)} is ${vs(2 * y)}, but the line is at ${vs(Y)}.`, same ? "good" : "") + stepr("c", "start", vs(c), c <= 0, c >= cMax()) + (Math.abs(c - R.c) > 1e-6 ? `<div class="ovBtns">${chip("c0", 1, `Back to ${vs(R.c)}`)}</div>` : "");
  }
  function swapCard(){
    const L = needLive(), R = S.R, P = R.P, [A, B] = P.f, sw = L.fl > .5, K = R.kv, y = r6(K * L.x), a = cv(n3(L.x), P.a), b = cv(n3(y), P.b, "y"), g = sw ? FR(vs(A), vs(B)) : FR(vs(B), vs(A));
    return convH(sw ? b : a, P.ex && ex3(y) ? "is" : "is about", sw ? a : b) + `<div class="ovBtns">${chip("swap", 1, "Swap the axes", " go")}</div>` + vsay(`Gradient: ${g} ${eq3(sw ? 1 / K : K)}<br>That is the ${sw ? P.a.n : P.b.n} for every ${sw ? P.b.one : P.a.one}.`);
  }

  /* =====================================================================
     EXPLORE, AND THE HANDS ON THE BOARD
     ===================================================================== */
  const cMax = () => { const R = S.R; return R.P.own ? r6(R.c * 1.25) : R.c === 32 ? 48 : r6(R.c * 1.2); }, cStep = () => { const R = S.R; return R.c === 32 ? 4 : R.c === 273 ? 21 : r6(R.c / 8); };
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    if(q.tab === 1) return S.live = Object.assign({ x:r6(R.eq ? R.X * .4 : R.P.f[0] * 6), dm:R.kv * .52, dok:false }, R.eq ? { ek:R.k.v, kr:R.k } : { fb:R.P.f[1] });
    if(q.tab === 2) return S.live = { x:R.go[0], from:"a", hide:0 };
    if(q.tab === 3) return S.live = { x:R.off.base, n:NS.includes(R.off.mult) ? R.off.mult : 10 };
    if(q.tab === 4) return S.live = { x:R.v <= R.X / 2 ? R.v : r6(R.X * .4), c:R.c };
    return S.live = { x:r6(R.P.f[0] * 6), fl:1 };
  }
  const sn = (v, s) => r6(Math.round(v / s) * s);
  /* how far along the marker can go, and in what steps */
  function limX(){
    const q = S.q, R = S.R, sx = R.gx[1]; if(q.tab === 4) return [sx, r6(Math.floor(R.X / 2 / sx + 1e-9) * sx), sx];
    const m = q.tab === 1 ? liveK() : R.kv, hi = Math.min(R.X, R.Y * PAD / m), st = R.eq ? .5 : rdS(sx); return [0, r6(Math.floor(hi / st + 1e-9) * st), st];
  }
  const setX = v => { const [a, b, s] = limX(); needLive().x = r6(clamp(sn(v, s), a, b)); };
  const setY = y => { const R = S.R, s = rdS(R.gy[1]), L = needLive(); L.x = clamp(sn(y, s), 0, Math.min(R.Y, r6(R.kv * R.X))) / R.kv; };
  const setC = c => { const L = needLive(), s = cStep(); L.c = r6(clamp(sn(c, s), 0, cMax())); if(Math.abs(L.c - S.R.c) < s * .5) L.c = S.R.c; };
  const inF = (p, F) => F && p[0] > F.x - leftW() && p[0] < F.R + G.u * 1.4 && p[1] > F.y - G.u && p[1] < F.B + G.u * 3;
  /* turning the line: when it is close enough to the far point it clicks into place */
  function turnTo(m){
    const L = needLive(), R = S.R, K = R.kv, F = G.F; if(L.dok) return; L.dm = clamp(m, K * .12, K * 6);
    const O = F.P([0, 0]), P = F.P(R.far), d = unit2(O, F.P([1, L.dm])), c = Math.abs((P[0] - O[0]) * d[1] - (P[1] - O[1]) * d[0]); if(c < G.u * .6) doneDraw();
  }
  function doneDraw(){ const L = needLive(); L.dm = S.R.kv; L.dok = true; hintKey = ""; topSig = ""; workFit = ""; REST.clear(); }
  function handDown(p){
    if(!liveOn()) return false; const F = G.F, q = S.q, L = needLive(); if(!inF(p, F)) return false;
    if(curId() === "draw"){ if(L.dok) return false; S.drag = { turn:true }; handMove(p); return true; }
    if(q.tab === 4){ const h = hitHandle(p); if(h && h.k === "hc" || !h && p[0] < F.x + G.u * .6){ S.drag = { c:true, d:h ? p[1] - F.Y(L.c) : 0 }; if(!h) handMove(p); return true; } }
    if(q.tab === 2){ const y = S.R.kv * L.x, M = F.P([L.x, y]), near = dist(p, M) < G.u * 1.6, side = p[0] < F.x + G.u * .6 || !near && L.from === "b" && Math.abs(p[1] - M[1]) < 16 && p[0] < M[0]; if(near) S.drag = { x:L.from !== "b", y:L.from === "b", d:L.from === "b" ? p[1] - M[1] : p[0] - M[0] }; else { L.from = side ? "b" : "a"; S.drag = { x:!side, y:side, d:0 }; handMove(p); } return true; }
    const at = q.tab === 5 && L.fl > .5 ? F.X(S.R.kv * L.x) : F.X(L.x), nr = Math.abs(p[0] - at) < 40; S.drag = { x:true, d:nr ? p[0] - at : 0 }; if(!nr) handMove(p); return true;
  }
  function handMove(p){
    const D = S.drag, F = G.F, L = needLive(); if(!D || !F) return;
    if(D.turn){ const x = Math.max(F.ix(p[0]), F.x1 * .02), y = Math.max(F.iy(p[1]), 0); if(dist(p, [F.x, F.B]) > G.u * 1.5) turnTo(y / x); return; }
    if(D.c){ setC(F.iy(p[1] - D.d)); return; } if(D.y){ setY(F.iy(p[1] - D.d)); return; }
    const v = F.ix(p[0] - D.d); setX(S.q.tab === 5 && L.fl > .5 ? v / S.R.kv : v);
  }
  function handUp(){}
  const handOver = p => liveOn() && inF(p, G.F) && !(curId() === "draw" && S.live && S.live.dok) ? "grab" : "";
  function ask1(){
    const L = needLive(), R = S.R, ab = Math.random() < .5; let x = L.x; for(let i = 0; i < 40; i++){ x = ab ? r6(rnd(2, Math.round(R.X / R.gx[1])) * R.gx[1]) : rnd(2, Math.round(Math.min(R.Y, R.kv * R.X) / R.gy[1])) * R.gy[1] / R.kv; if(Math.abs(x - L.x) > R.X * .12 && x <= R.X + 1e-9 && x > R.X * .12) break; }
    L.from = ab ? "a" : "b"; L.hide = 1; goLive({ x }, 600);
  }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, R = S.R, d = +v;
    if(act === "grapher"){ toGrapher(); return; }
    if(act === "done"){ goLive({ dm:R.kv }, 700, doneDraw); return; }
    if(act === "fb" || act === "fact"){ const B = R.P.f[1], s = fbS(B), t = act === "fact" ? B : (z => Math.abs(z - B) < s * .5 ? B : r6(z))(L.fb + d * s), m = t / R.P.f[0], hi = Math.min(R.X, R.Y * PAD / m), st = rdS(R.gx[1]); goLive({ fb:t, x:Math.min(L.x, r6(Math.floor(hi / st + 1e-9) * st)) }, 480); return; }
    if(act === "ek"){ const k = L.kr.v, i = d > 0 ? KS.findIndex(z => z.v > k + 1e-9) : KS.map(z => z.v < k - 1e-9).lastIndexOf(true); if(i < 0) return; L.kr = KS[i]; const m = KS[i].v, hi = Math.min(R.X, R.Y * PAD / m); goLive({ ek:m, x:Math.min(L.x, r6(Math.floor(hi * 2 + 1e-9) / 2)) }, 480); return; }
    if(act === "show"){ L.hide = 0; draw(); return; } if(act === "cover"){ L.hide = 1; draw(); return; } if(act === "next1"){ ask1(); return; }
    if(act === "n"){ L.n = +v; draw(); return; }
    if(act === "c" || act === "c0"){ const s = cStep(), t = act === "c0" ? R.c : clamp(sn(L.c + d * s, s), 0, cMax()); goLive({ c:Math.abs(t - R.c) < s * .5 ? R.c : t }, 480); return; }
    if(act === "swap"){ goLive({ fl:L.fl > .5 ? 0 : 1 }, 1700); return; }
    draw();
  }
  function dynText(){ return null; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(), q = S.q;
    if(curId() === "draw"){ turnTo(L.dm + d * S.R.kv * .04); draw(); return true; }
    if(q.tab === 4){ setC(L.c + d * cStep()); draw(); return true; }
    if(q.tab === 2 && L.from === "b") setY(S.R.kv * L.x + d * rdS(S.R.gy[1])); else setX(L.x + d * limX()[2]); draw(); return true;
  }
  function toGrapher(){
    if(!window.MMTBeside) return; const R = S.R, m = liveK(), n4 = v => +(+v).toPrecision(8), L = needLive(), k = R.eq ? L.kr.d === 1 ? n4(L.kr.n) : `${L.kr.n}/${L.kr.d}` : n4(m), t = r6(R.gx[0]);
    window.MMTBeside.open("grapher", [["e", `y = ${k === 1 ? "" : k}x`, 3, 0, { tb:{ f:"0", s:String(t), n:6, m:"++" } }]], { x:R.X * .46, y:R.Y * .46, a:R.X * .62, b:R.Y * .62, q:0 });
  }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVN).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${LVL() === l}">${LVN[l]}</button>`).join("")}</span></span>`;
  $("qVeil").addEventListener("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; S.set.lvl = b.dataset.lvl; delete urlKeep.lvl; save(); $("lvlSel").value = S.set.lvl; newQ(); });
  function cardParts(){
    const q = S.q, R = S.R, P = R.P, fig = (w, h) => cardFig(w || 460, h || 236, 13);
    if(R.eq) return { t:"Graph an equation", s:"Direct variation", slot:eqK(R), fig:fig(), note:"How many points do you need?" + lvlH() };
    if(q.tab === 1) return { t:P.t, s:P.s, slot:`${cap(factT(P))}.`, fig:fig(460, 200), note:(P.note ? P.note + " " : "") + "Is one fact enough to draw the whole graph?" + lvlH() };
    if(q.tab === 2) return { t:P.t, s:P.s, slot:`${sayN(R.go[1], P.a, R.go[0])} How many ${P.b.n} is that?`, fig:fig(), note:`The graph is made from one fact: ${factT(P)}.` + lvlH() };
    if(q.tab === 3) return { t:P.t, s:P.s, slot:sayN(R.off.say, P.a, R.off.v), fig:fig(), note:`How many ${P.b.n} is that? The graph stops at ${uv(P.a, R.X)}.` + lvlH() };
    if(q.tab === 4) return { t:P.t, s:P.s, slot:R.say ? `${R.say} What is that in ${P.b.n}?` : `At 0 ${P.a.n}, it is already ${uv(P.b, R.c)}. Then it goes up by ${uv(P.b, R.m.v)} for each ${P.a.one}.`, fig:fig(), note:(P.freeze ? P.freeze + " " : "") + "Can you still multiply?" + lvlH() };
    return { t:"Which way round?", s:P.s, slot:`${cap(factT(P))}.`, fig:fig(460, 260), note:"Which unit goes along the bottom?" + lvlH() };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BOT(){ return BOT; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CLN(){ return CLN; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CS(){ return CS; },
      get CX(){ return CX; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EQK(){ return EQK; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KS(){ return KS; },
      get LM(){ return LM; },
      get LN(){ return LN; },
      get LOOSE(){ return LOOSE; },
      get LV(){ return LV; },
      get LVL(){ return LVL; },
      get LVN(){ return LVN; },
      get LW(){ return LW; },
      get Lk(){ return Lk; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NBS(){ return NBS; },
      get NICE(){ return NICE; },
      get NS(){ return NS; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OVS(){ return OVS; },
      get PAD(){ return PAD; },
      get PAIRS(){ return PAIRS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTT(){ return PTT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHOWB(){ return SHOWB; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TW(){ return TW; },
      get U(){ return U; },
      get UN(){ return UN; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get ZERO(){ return ZERO; },
      get absR(){ return absR; },
      get abt(){ return abt; },
      get allSpecs(){ return allSpecs; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get arrow(){ return arrow; },
      get asDec(){ return asDec; },
      get ask1(){ return ask1; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axT(){ return axT; },
      get axU(){ return axU; },
      get axes2(){ return axes2; },
      get axesL(){ return axesL; },
      get axesS(){ return axesS; },
      get axisS(){ return axisS; },
      get bigZ(){ return bigZ; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cMax(){ return cMax; },
      get cStep(){ return cStep; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cardsH(){ return cardsH; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clipL(){ return clipL; },
      get cmpT(){ return cmpT; },
      get convH(){ return convH; },
      get crossOf(){ return crossOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cv(){ return cv; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dhAt(){ return dhAt; },
      get dist(){ return dist; },
      get doneDraw(){ return doneDraw; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get drawCard(){ return drawCard; },
      get drawStep(){ return drawStep; },
      get dynText(){ return dynText; },
      get ea(){ return ea; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edgeCard(){ return edgeCard; },
      get eq3(){ return eq3; },
      get eqH(){ return eqH; },
      get eqK(){ return eqK; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get eqTk(){ return eqTk; },
      get eqX(){ return eqX; },
      get esc(){ return esc; },
      get ex3(){ return ex3; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get f2Of(){ return f2Of; },
      get factT(){ return factT; },
      get fbS(){ return fbS; },
      get frame(){ return frame; },
      get frc(){ return frc; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get geo(){ return geo; },
      get graphL(){ return graphL; },
      get gridOf(){ return gridOf; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inF(){ return inF; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP10(){ return isP10; },
      get isS(){ return isS; },
      get kH(){ return kH; },
      get kT(){ return kT; },
      get lastIds(){ return lastIds; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lead(){ return lead; },
      get leftM(){ return leftM; },
      get leftS(){ return leftS; },
      get leftW(){ return leftW; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limX(){ return limX; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveK(){ return liveK; },
      get liveKey(){ return liveKey; },
      get liveMark(){ return liveMark; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeAfter(){ return makeAfter; },
      get makeCard(){ return makeCard; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get n3(){ return n3; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onG(){ return onG; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get one1(){ return one1; },
      get oneText(){ return oneText; },
      get others(){ return others; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownPair(){ return ownPair; },
      get pairBy(){ return pairBy; },
      get pairsT(){ return pairsT; },
      get pathS(){ return pathS; },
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
      get plotK(){ return plotK; },
      get pt(){ return pt; },
      get ptS(){ return ptS; },
      get ptx(){ return ptx; },
      get qH(){ return qH; },
      get qSig(){ return qSig; },
      get qT(){ return qT; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get ratioT(){ return ratioT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rdS(){ return rdS; },
      get rdT(){ return rdT; },
      get rdV(){ return rdV; },
      get readCard(){ return readCard; },
      get readL(){ return readL; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roomy(){ return roomy; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayN(){ return sayN; },
      get scEdge(){ return scEdge; },
      get scEq(){ return scEq; },
      get scMake(){ return scMake; },
      get scRead(){ return scRead; },
      get scSwap(){ return scSwap; },
      get scZero(){ return scZero; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setC(){ return setC; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setX(){ return setX; },
      get setY(){ return setY; },
      get sf3(){ return sf3; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get small(){ return small; },
      get sn(){ return sn; },
      get snapP(){ return snapP; },
      get specF(){ return specF; },
      get specR(){ return specR; },
      get stairS(){ return stairS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsEdge(){ return stepsEdge; },
      get stepsEq(){ return stepsEq; },
      get stepsFor(){ return stepsFor; },
      get stepsMake(){ return stepsMake; },
      get stepsRead(){ return stepsRead; },
      get stepsSwap(){ return stepsSwap; },
      get stepsZero(){ return stepsZero; },
      get stopLive(){ return stopLive; },
      get subH(){ return subH; },
      get swapCard(){ return swapCard; },
      get tSz(){ return tSz; },
      get tabX(){ return tabX; },
      get thin(){ return thin; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get titles(){ return titles; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get turnTo(){ return turnTo; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uS(){ return uS; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitBars(){ return unitBars; },
      get upTo(){ return upTo; },
      get uv(){ return uv; },
      get verdict(){ return verdict; },
      get viewAt(){ return viewAt; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get winOf(){ return winOf; },
      get xPill(){ return xPill; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get yPill(){ return yPill; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get zY(){ return zY; },
      get zeroCard(){ return zeroCard; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const SG = ENG.sg, OL = ENG.ol;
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
  } catch(e){ if(window.__VRQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|miles?|inch(?:es)?|feet|foot|pounds?|lb|hectares?|ha|acres?|cups?|hands?|tablespoons?|(?:US )?gallons?|psi|kPa|knots?|kelvins?|(?:New Zealand |Singapore |Fijian |US |Australian )?dollars?|euros?|(?:British )?pounds?|(?:Japanese )?yen|(?:Chinese )?yuan|(?:Thai )?baht|(?:Indian )?rupees?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
   WHAT THE TWO PAPERS SHARE: a variation and its equation, a story from
   the teaching tool, a table, and a graph with its own scales. The
   pictures on a grid and the rows of a form come from the Linear Path
   family.
   ===================================================================== */
const { T4W, T4N, whichOf } = SG || {};
const K_ = LV("k"), xAx = `${X_}-axis`, yAx = `${Y_}-axis`;
/* this family has no curves of the Non-linear Path kind on its grids */
const segK = () => [], curveSv = () => "";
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


const picNow = it => it.settled && it.pic2 ? it.pic2() : it.pic, partsOf = s => [[s.cat, s.first === true]];
const LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" }, same1 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a; };
/* a number as it is written: a decimal that ends soon, or a fraction */
const kN = v => { if(Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-7) return vs(v, 3); for(let d = 2; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-7) return ratH(rat(n, d)); } return vs(v, 3); };
/* two decimal places, and ≈ when that isn't all of it */
const isR2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const q2V = v => `${isR2(v) ? "" : "≈ "}${vs(v, 2)}`;
/* a question that is a drawing itself has the whole card: no board beside it */
const alone = o => Object.assign({}, o, { mq:null });
/* the board waits for the answer, and the question has a picture: on a wide screen the picture has the board's place, large */
const inPanel = it => !!(it.mq && it.after && !it.same && picNow(it)), hasPanelPic = it => !!(it.mq && it.after && !it.same && it.pic);
function gatePic(it, g){
  let e = $("gatePic"); if(!e){ e = document.createElement("div"); e.id = "gatePic"; e.className = "gatePic"; $("gate").appendChild(e); }
  const show = g && inPanel(it), sig = show ? `${Q.i}|${it.q}` : ""; $("gate").classList.toggle("hasPic", !!show);
  if(e.dataset.sig !== sig){ e.dataset.sig = sig; e.innerHTML = show ? picNow(it).replace(/\bid="([^"]+)"/g, 'id="$1P"').replace(/url\(#([^)]+)\)/g, "url(#$1P)") : ""; }
  const w = "Check your answer first. Then the model from the teaching tool shows why."; if($("gateP").textContent !== w) $("gateP").textContent = w;
}
/* the words between two boxes stay together */
const SEGW = L => /class="(?:bw|tq bw)"/.test(L) ? L : L.split(/(@\d@)/).map(t => /^@\d@$/.test(t) || !t.trim() ? t : `<span class="seg">${t.trim()}</span>`).join("");

/* ---------- a variation: y = k × xᵖ ---------- */
const VR = (p, k) => ({ p, k }), vrV = (R, x) => R.k * Math.pow(x, R.p), DIRV = k => VR(1, k), INVV = k => VR(-1, k);
/* its right-hand side with k written as h (a number, or the letter k); X another letter */
const vrR = (p, h, X) => { X = X || X_; const q = `${X}<sup>2</sup>`, one = h === "1"; return p === 1 ? `${one ? "" : h}${X}` : p === 2 ? `${one ? "" : h}${q}` : FR(h, p === -1 ? X : q); };
const vrH = (R, X, Y) => EQ0(`${Y || Y_} = ${vrR(R.p, kN(R.k), X)}`), vrG = (p, X, Y) => EQ0(`${Y || Y_} = ${vrR(p, K_, X)}`), propH = (p, X, Y) => EQ0(`${Y || Y_} ∝ ${vrR(p, "1", X)}`);
/* the three ways to say each kind, in NESA's words. They mean the same thing */
const SAYW = { 1:["varies directly as", "is directly proportional to", "is proportional to"], "-1":["varies inversely as", "is inversely proportional to", "is proportional to the reciprocal of"] };
const sayW = (p, level) => pick(level === "sweet" ? SAYW[p].slice(0, 2) : SAYW[p]);
const DIVH = EQ0(`${Y_} ÷ ${X_}`), MULH = EQ0(`${X_} × ${Y_}`);
const KDW = { dir:"direct", inv:"inverse", no:"neither" }, KDN = { dir:"direct variation", inv:"inverse variation", no:"neither" };
/* the choice of a kind, the same three words in the same order every time */
const kindRow = (kd, why, two) => rowKeep("So it is", kd, (two ? ["dir", "inv"] : ["dir", "inv", "no"]).map(q => [q, cap(KDW[q]), q === kd ? null : why]));
const testRow = (kd, why, lab) => rowKeep(lab || "The same for every pair", kd, [["dir", DIVH, kd === "dir" ? null : why], ["inv", MULH, kd === "inv" ? null : why], ["no", "Neither of them", kd === "no" ? null : why]]);
/* the two rows of a form have to agree */
const agree = it => withS(it, { also:p => p[0] != null && p[1] != null && p[0] !== p[1] ? `Those two don’t go together: ${DIVH} stays the same in a direct variation, and ${MULH} in an inverse one.` : "" });

/* ---------- the tool's board for a story ---------- */
const SGQ = (mq, o) => Object.assign({ eng:"sg", mq }, o);
const whichQ = (w, o) => SGQ({ tab:4, kind:"which", id:w.id, n:[w.x0, w.y0, w.x1], lvl:"b" }, Object.assign({ start:"fact", stop:"fact", view:"Same Graph, Different Story" }, o));
const testQ = (w, o) => SGQ({ tab:4, kind:"test", id:w.id, lvl:"b" }, Object.assign({ start:"pts", stop:"pts", view:"Direct, inverse or neither?" }, o));

/* ---------- a table ---------- */
/* w: a story (or null: x and y) · more: rows to add once it is checked: "div", "mul" */
function tabV(w, xs, ys, o){
  o = o || {}; const m = w && w.$ ? money : v => kN(v), R = [[w ? w.xt : X_].concat(xs.map(x => vs(x))), [w ? w.yt : Y_].concat(ys.map(m))];
  if(o.div) R.push([DIVH].concat(xs.map((x, i) => q2V(ys[i] / x)))); if(o.mul) R.push([MULH].concat(xs.map((x, i) => q2V(ys[i] * x))));
  return tabQ(R).replace('class="tq"', `class="tq${o.cls ? " " + o.cls : ""}${o.div || o.mul ? " more" : ""}"`);
}

/* ---------- a graph with its own scales, first quadrant ---------- */
const stepG = (r, n) => [.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(s => r / s <= n + 1e-9) || 10000;
function plV(w, X, Y, o){
  const xg = stepG(X, 8), yg = stepG(Y, 7), nx = Math.ceil(X / xg - 1e-9), ny = Math.ceil(Y / yg - 1e-9);
  return Object.assign({ win:[0, nx * xg, 0, ny * yg], xg, yg, sq:clamp(300 / nx, 26, 60), sqy:clamp(214 / ny, 24, 44), fs:12.5, xt:w ? w.xt : null, yt:w ? w.yt : null, yf:w && w.$ ? money : null, xf:null }, o || {});
}
/* a point with its name beside it; at: "r" right and above (as it stands), "l" to the left, "b" below */
const PTV = (p, c, o) => { o = o || {}; const t = o.t == null ? `(${vs(p[0])}, ${o.$ ? money(p[1]) : kN(p[1])})` : o.t; return { raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), w = plainT(t).length * g.f * .62 + 10, at = o.at || (x + w > g.W ? "l" : "r"), q = at === "l" ? [x - 9, y - 8, "end"] : at === "b" ? [x + 8, y + g.f * 1.5, "start"] : [x + 9, y - 8, "start"]; return endQ(x, y, "c", c || FCOL.ink, 4.8) + (t ? `<text x="${f1q(q[0])}" y="${f1q(q[1])}" font-size="${g.f + 2.5}" text-anchor="${q[2]}" class="halo" fill="${c || FCOL.ink}">${t}</text>` : ""); } }; };
/* the graph of a story or a rule: a curve, or dots when only whole numbers make sense */
const curV = (f, w, win, c, o) => w && w.dots ? [Object.assign({ fn:f, c, sw:2.2, dash:"2 7" }, o || {}), { dots:rngV(1, win[1]).map(x => [x, f(x)]).filter(p => p[1] <= win[3] + 1e-9), c, r:3.6 }] : [Object.assign({ fn:f, c }, o || {})];
const rngV = (a, b) => Array.from({ length:Math.floor(b) - a + 1 }, (_, i) => a + i);
const COLV = { dir:"#0f766e", inv:"#0369a1", no:"#6d28d9" };
const picV = (pl, layers, aria) => gridF(Object.assign({ aria:aria || "A graph" }, pl), layers);
/* the first letter small, unless it is a name */
const lc1 = s => /^(Ben|Ana)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1), axW = w => `<span class="axW">Across: <b>${lc1(w.xt)}</b>. Up: <b>${lc1(w.yt)}</b>.</span>`;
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
   ONE MORE KIND OF ANSWER
     eqn    the equation of a variation, any way round: y = 24/x, xy = 24
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */
/* reads an equation in x and y: { F:(x, y) => left − right, big:(x, y) => how big the sides are } or { err } */
function readV(raw){
  const t = lowT(raw).replace(/²/g, "^2").replace(/\$/g, "").replace(/\)\(/g, ")*(");
  if(!t) return { err:PARSE_MSG.empty };
  if(/∝/.test(t)) return { err:"That says how they vary. Now write the equation: an equals sign, and the number in place of k." };
  if(!t.includes("=")) return { err:/[xy]/.test(t) ? "An equation has an equals sign, with something on each side." : PARSE_MSG.eqn };
  const S = t.split("="); if(S.length !== 2 || !S[0] || !S[1]) return { err:"Write one equals sign, with something on each side." };
  if(/k/.test(t)) return { err:"Put the number in place of k." };
  if(/[^xy\d.+\-*/^()=]/.test(t)) return { err:PARSE_MSG.eqn };
  if(!/x/.test(t) || !/y/.test(t)) return { err:"It needs both x and y." };
  const P = str => { let i = 0; const at = () => str[i], fail = () => { throw 1; };
    const expr = () => { let a = term(); while(at() === "+" || at() === "-"){ const s = str[i++], b = term(), l = a; a = s === "+" ? (x, y) => l(x, y) + b(x, y) : (x, y) => l(x, y) - b(x, y); } return a; };
    const term = () => { let a = fac(); while(at() != null && /[*/xy\d(.]/.test(at())){ const s = at() === "*" || at() === "/" ? str[i++] : "*", b = fac(), l = a; a = s === "*" ? (x, y) => l(x, y) * b(x, y) : (x, y) => l(x, y) / b(x, y); } return a; };
    const fac = () => { if(at() === "-"){ i++; const a = fac(); return (x, y) => -a(x, y); } if(at() === "+"){ i++; return fac(); } const a = base(); if(at() === "^"){ i++; const e = at() === "-" ? fac() : base(); return (x, y) => Math.pow(a(x, y), e(x, y)); } return a; };
    const base = () => { const c = at(); if(c === "x"){ i++; return x => x; } if(c === "y"){ i++; return (x, y) => y; } if(c === "("){ i++; const a = expr(); if(str[i++] !== ")") fail(); return a; } const m = str.slice(i).match(/^(?:\d+\.?\d*|\.\d+)/); if(!m) fail(); i += m[0].length; const v = +m[0]; return () => v; };
    const r = expr(); if(i < str.length) fail(); return r; };
  try { const L = P(S[0]), R = P(S[1]); return { F:(x, y) => L(x, y) - R(x, y), big:(x, y) => Math.max(1e-3, Math.abs(L(x, y)), Math.abs(R(x, y))) }; } catch(e){ return { err:"I can’t read that. " + PARSE_MSG.eqn }; }
}
/* is it true for every point of y = f(x), and false for the others? */
const XSV = [.5, 1, 1.7, 2, 3, 4.4, 6, 9, 15];
const sameV = (r, f) => XSV.every(x => { const y = f(x), a = r.F(x, y), b = r.F(x, y * 1.3 + 1); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(x, y) && !(Math.abs(b) < 1e-6 * r.big(x, y * 1.3 + 1)); });
const onV = (r, p) => { const a = r.F(p[0], p[1]); return isFinite(a) && Math.abs(a) < 1e-6 * r.big(p[0], p[1]); };
/* R the variation · thru a point it has to go through · slips [[f, message]] */
const VARQ = (o, R, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ R, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:Math.abs(R.p) === 2 ? ["/", "²"] : ["/"], thru:null }, spec || {})));
const prettyV = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, MINUS).replace(/</g, "").replace(/\^2|²/g, "⟦2⟧").replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?|\(?[xy](?:⟦2⟧)?\)?)/gi, (m, a, b) => FR(a, b.replace(/[()]/g, ""))).replace(/([xy])\s*\/\s*([xy])/gi, (m, a, b) => FR(a, b)).replace(/\*/g, " × ").replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/(^|[^a-z<="/])([xy])(?![a-z])/gi, (m, a, b) => a + (b.toLowerCase() === "x" ? X_ : Y_)).replace(/\s*=\s*/g, " = ").replace(/([\w>)])\s*([+−])\s*(?=[\w(<])/g, "$1 $2 ").replace(/⟦2⟧/g, "<sup>2</sup>"));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readV(s.vals[0]); return r.err ? "" : `That reads ${prettyV(s.vals[0])}`; };
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `Any way round is right. Type / to divide.`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^2(?!\d)/g, "²").replace(/-/g, MINUS), n = f(v); if(n !== v){ const q = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(q, q); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
function markCurve(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readV(raw); if(r.err) return { invalid:r.err };
  const { R, thru:T } = s, is = f => sameV(r, f); if(is(x => vrV(R, x))) return { ok:true, marks:[true] };
  const sl = s.slips.find(([f]) => is(f)); let msg = sl ? sl[1] : "";
  if(!msg && T){ const a = T[0], b = T[1];
    const L = [[x => a / b * x, R.p === 1 ? `${K_} is ${NW(`${Y_} ÷ ${X_}`)}, not ${NW(`${X_} ÷ ${Y_}`)}.` : `That is a direct variation. Here ${MULH} stays the same.`], [x => b / a * x, `That is a direct variation. ${R.p === -1 ? `Here ${MULH} stays the same.` : ""}`], [x => a * b / x, `That is an inverse variation. ${R.p === 1 ? `Here ${DIVH} stays the same.` : ""}`], [x => a * b * x, R.p === 1 ? `Divide: ${K_} is ${NW(`${Y_} ÷ ${X_}`)}.` : `The number is right. In an inverse variation it is divided by ${X_}.`], [x => b / a / x, R.p === -1 ? `Multiply: ${K_} is ${NW(`${X_} × ${Y_}`)}.` : `The number is right. In a direct variation it is multiplied by ${X_}.`], [x => a / b / x, `Check how you worked out ${K_}.`], [x => x + b - a, `That adds the same number every time. In a variation you multiply or divide.`]];
    const z = L.find(([f]) => is(f)); msg = z ? z[1] : onV(r, T) ? `Yours goes through ${PTH(T)}, but it isn’t ${R.p < 0 ? "an inverse" : "a direct"} variation.` : `Try ${EQ0(`${X_} = ${vs(a)}`)} in yours: ${Y_} should be ${kN(b)}.`; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* this family has no line that meets a curve */
const mtHTML = () => "", bindMt = () => {}, mtCount = () => {}, markMt = () => ({ ok:false }), mtSays = () => false;
/* boxes in a table. cells: values, or F(…) where there is a box; one row of boxes, or both rows */
function TABQ(o, w, xs, ys, spec){
  const fields = [], cell = v => { if(v && typeof v === "object"){ fields.push(v); return `@${fields.length - 1}@`; } return null; }, m = w && w.$ ? money : kN;
  const row = (h, L, f) => `<tr><th>${h}</th>${L.map(v => `<td>${cell(v) || f(v)}</td>`).join("")}</tr>`, h = `<table class="tq bw">${row(w ? w.xt : X_, xs, v => vs(v))}${row(w ? w.yt : Y_, ys, m)}</table>`;
  const it = NUMQ(o, fields, `${(spec || {}).pre ? spec.pre(cell) + "|" : ""}${h}`); it.wideTab = true; return it;
}
/* =====================================================================
   THE WORDS THAT GO WITH THE TOOL'S STORIES. The stories, their numbers
   and their questions are in the tool (T4W, T4N). Here: what k is in each
   one, and sentences with a box for a number.
   ===================================================================== */
/* K: before and after the box for k · U: the same for y at another x · R: what k means · W: what it doesn't mean */
const KSAY = {
  paint:{ K:["One painter alone takes", "hours"], U:x => [`${x} painters would take`, "hours"], R:"the hours one painter alone would take", W:["the hours each painter works", "how many painters there are"] },
  cover:{ K:["Each litre covers", "m²"], U:x => [`${x} litres cover`, "m²"], R:"the area one litre covers", W:["the litres each square metre needs", "the area of the whole wall"] },
  tap:{ K:["One tap alone takes", "hours"], U:x => [`${x} taps would take`, "hours"], R:"the hours one tap alone would take", W:["the hours each tap runs", "how many taps there are"] },
  pay:{ K:["Each hour pays $", ""], U:x => [`${x} hours pay $`, ""], R:"the pay for one hour", W:["the hours for one dollar", "the pay for one week"] },
  hen:{ K:["One hen would have feed for", "days"], U:x => [`${x} hens would have feed for`, "days"], R:"the days the bag would last one hen", W:["how many hens there are", "how much one hen eats in a day"] },
  volt:{ K:["Each amp needs", "volts"], U:x => [`${x} amps need`, "volts"], R:"the volts for one amp", W:["the amps for one volt", "the volts when there is no current"] },
  train:{ K:["The trip is", "km long"], U:x => [`At ${x} km/h it takes`, "hours"], R:"the length of the trip in kilometres", W:["the kilometres it goes in one hour", "the hours for one kilometre"] },
  cook:{ K:["One serve needs", "g"], U:x => [`${x} serves need`, "g"], R:"the grams of flour in one serve", W:["the serves you get from 1 gram", "the grams of flour in the bag"] },
  prize:{ K:["The whole prize is $", ""], U:x => [`With ${x} winners, each one gets $`, ""], R:"the whole prize", W:["what one winner gets", "how many winners there are"] },
  gear:{ K:["The front gear has", "teeth"], U:x => [`A back gear with ${x} teeth turns`, "times"], R:"the teeth on the front gear", W:["the teeth on the back gear", "how many gears the bike has"] },
  map:{ K:["Each centimetre stands for", "km"], U:x => [`${x} cm stands for`, "km"], R:"the kilometres that 1 cm stands for", W:["the centimetres for 1 km", "how wide the map is"] },
  step:{ K:["In one minute you take", "steps"], U:x => [`In ${x} minutes you take`, "steps"], R:"the steps in one minute", W:["the minutes for one step", "the steps in one hour"] }
};
/* short names for the two amounts, for "winners × amount each" */
const NMW = { cover:["litres", "area"], prize:["winners", "amount each"], gear:["back teeth", "turns"], map:["cm on the map", "km on the ground"], train:["speed", "time"], hen:["hens", "days"], step:["minutes", "steps"] };
const nmX = w => NMW[w.id] ? NMW[w.id][0] : lc1(w.xt.replace(/ \(.*/, "")), nmY = w => NMW[w.id] ? NMW[w.id][1] : lc1(w.yt.replace(/ \(.*/, ""));
/* names that take "is", for "the number of teeth is doubled" */
const ONEN = { gear:{ xn:"number of teeth on the back gear", yn:"number of turns" }, pay:{ xn:"number of hours" } };
/* the two amounts as a sentence names them, "The time varies inversely as the number of painters": the tool's own names */
const SNW = w => w.sn || [w.yn, w.xn], theS = s => /^the /i.test(s) ? s : `the ${s}`;
/* a job that changes part way: [who, the job, how many, hours, hours done, how many stop] */
const LEAVE = [["painters", "paint a hall", 6, 8, 2, 2], ["painters", "paint a hall", 8, 6, 3, 2], ["people", "pick a paddock of pumpkins", 10, 6, 2, 2], ["people", "clean up a beach", 12, 4, 1, 3], ["people", "plant a row of trees", 6, 10, 4, 3], ["machines", "print a set of books", 5, 12, 4, 1], ["volunteers", "sort a truck of food", 10, 4, 1, 4], ["students", "paint a mural", 6, 8, 3, 1], ["machines", "pack the orders", 8, 5, 2, 2]];
const leaveW = ([who, job, p, h, t, g]) => { const m = who === "machines", tot = p * h, left = tot - p * t, q = p - g; return { who, p, h, t, g, tot, left, q, ans:left / q, say:`${p} ${who} would take ${h} hours to ${job}. After ${t} ${t === 1 ? "hour" : "hours"}, ${g} of them ${m ? (g === 1 ? "breaks down" : "break down") : g === 1 ? "leaves" : "leave"}. How much longer ${m ? "does the job take" : "do the others need"}?` }; };
const stW = (ok, i) => { const L = T4W.flatMap(z => z.N.map((n, j) => [z, n, j])).filter(([z, n]) => !ok || ok(z, n, whichOf(z.id, n))); if(!L.length) return null; const ids = [...new Set(L.map(z => z[0].id))], id = pick(ids), [z, n] = pick(L.filter(q => q[0].id === id)); return Object.assign({}, whichOf(z.id, n), ONEN[z.id] || {}); };
const unitW = (w, o) => { const u = KSAY[w.id].U(1); return Object.assign(w.$ ? {} : {}, o || {}); };
/* the working for a story: 3 × 8 = 24, then 24 ÷ 4 = 6 */
const kWork = w => w.inv ? NW(`${vs(w.x0)} × ${vs(w.y0)} = ${vs(w.k)}`) : NW(`${vs(w.y0)} ÷ ${vs(w.x0)} = ${vs(w.k)}`), uWork = w => w.inv ? NW(`${vs(w.k)} ÷ ${vs(w.x1)} = ${vs(w.y1)}`) : NW(`${vs(w.k)} × ${vs(w.x1)} = ${vs(w.y1)}`);
const whyKd = w => w.inv ? `The product stays the same, so this is inverse variation.` : `${cap(w.yn)} ÷ ${w.xn} stays the same, so this is direct variation.`;

/* one-line stories to sort: [words, why] */
const LINES = {
  dir:[["The mass of mandarins you buy, and the cost at $4 a kilogram", "twice the mass, twice the cost"], ["How long a tap runs at a steady rate, and the water that comes out", "twice the time, twice the water"], ["The number of identical books in a pile, and the height of the pile", "twice the books, twice the height"], ["A distance on a map, and the real distance", "twice as far on the map, twice as far on the ground"], ["Hours worked at $25 an hour, and the pay", "twice the hours, twice the pay"], ["The side of a square, and its perimeter", "the perimeter is always 4 times the side"], ["The diameter of a circle, and its circumference", "the circumference is always π times the diameter"]],
  inv:[["The speed of a car, and the time it takes to go 100 km", "speed × time is always 100"], ["The number of people sharing a 2 kg cake equally, and the size of each piece", "people × size is always 2 kg"], ["The length and the width of a rectangle with an area of 36 m²", "length × width is always 36"], ["The number of taps filling a pool at the same rate, and the time it takes", "twice the taps, half the time"], ["The number of equal parts a ribbon is cut into, and the length of each part", "parts × length is always the whole ribbon"], ["The number of friends sharing a $1200 holiday house equally, and what each one pays", "friends × payment is always $1200"]],
  no:[["The distance of a taxi ride, and its cost with $6 to start", "0 km doesn’t cost $0"], ["Your age, and the age of a cousin who is 5 years older", "the cousin is always 5 more, not a number of times as old"], ["How long a candle has burned, and its height", "it goes down by the same amount every hour, and it gets to 0"], ["The number of singers, and how long the song takes", "more singers don’t change the time"], ["The side of a square, and its area", "twice the side gives 4 times the area"], ["The length and the width of a rectangle with a perimeter of 36 m", "they add up to 18: it is the sum that stays the same, not the product"], ["A temperature in °C, and the same temperature in °F", "0 °C is 32 °F, not 0 °F"]]
};
/* small graphs to choose from */
const MGV = { dir:{ nm:"A straight line up from (0, 0)", f:x => .92 * x, a:0, b:10 }, start:{ nm:"A straight line up that doesn’t start at (0, 0)", f:x => 3.6 + .56 * x, a:0, b:10 }, inv:{ nm:"A curve that goes down and gets closer and closer to each axis", f:x => 9 / x, a:.95, b:10 }, down:{ nm:"A straight line down to the horizontal axis", f:x => 9 - x, a:0, b:9 }, up:{ nm:"A curve from (0, 0) that gets steeper", f:x => .092 * x * x, a:0, b:10 }, flat:{ nm:"A level line", f:() => 5, a:0, b:10 } };
const mgV = t => GOPT(SG.miniGraph({ win:[10.6, 10], lines:[{ f:MGV[t].f, a:MGV[t].a, b:MGV[t].b, c:"#334155" }] }), MGV[t].nm);
/* someone's working, and what went wrong with it */
const MISV = (cat, key, q, lines, right, wr, why, o) => MC(Object.assign({ cat, key:"mis" + key, q:`${q}<span class="claim work">${lines.map(l => `<span class="cl">${l}</span>`).join("")}</span>What went wrong?`, opts:[right].concat(wr.map(z => z[0])), whys:[null].concat(wr.map(z => z[1])), why }, o || {}));
/* =====================================================================
   CONVERSION GRAPHS. The pairs of units, their scales and the sentences
   come from the teaching tool One Line, Two Units (its PAIRS, ZERO, UN).
   Here: money (the rate is always in the question, so it never goes out of
   date), a grid with big and small squares, and a guide line to read with.
   ===================================================================== */
const { PAIRS:UPR, ZERO:UZ, UN:UU, uv:uvC } = OL || ENG.old;
const AUD = { n:"Australian dollars", one:"Australian dollar", s:"" };
/* [the money, one of them, what 100 Australian dollars bought, up the side: numbers every, small squares every, the top] */
const CURS = [["euros", "euro", 60, 100, 20, 600], ["US dollars", "US dollar", 65, 100, 20, 700], ["British pounds", "British pound", 50, 100, 20, 500], ["New Zealand dollars", "New Zealand dollar", 110, 200, 50, 1200], ["Singapore dollars", "Singapore dollar", 90, 200, 50, 1000], ["Fijian dollars", "Fijian dollar", 150, 200, 50, 1600], ["Japanese yen", "Japanese yen", 9000, 20000, 5000, 100000], ["Chinese yuan", "Chinese yuan", 500, 1000, 200, 5000], ["Thai baht", "Thai baht", 2400, 5000, 1000, 25000], ["Indian rupees", "Indian rupee", 5500, 10000, 2000, 60000]];
const curP = z => ({ id:"cur" + z[2], $:true, own:true, ex:true, a:AUD, b:{ n:z[0], one:z[1], s:"" }, f:[100, z[2]], gx:[200, 50], gy:[z[3], z[4]], Y:z[5] });
const CPR = CURS.map(curP), curBy = n => CPR.find(P => P.b.n === n);
const kC = P => P.f[1] / P.f[0], XC = P => 10 * P.f[0], onSq = (v, s) => Math.abs(v / s - Math.round(v / s)) < 1e-6;
/* an amount in a sentence, and the one fact a graph is made from */
const amC = (u, v, dp) => uvC(u, v, dp), abC = P => P.ex ? "" : "about ", factC = P => P.$ ? `On one day, ${amC(P.a, P.f[0])} bought ${amC(P.b, P.f[1])}` : `${amC(P.a, P.f[0])} is ${abC(P)}${amC(P.b, P.f[1])}`;
const axC = u => cap(u.n) + (u.s && u.s !== u.n ? ` (${u.s})` : "");
/* the grid: numbers on the big squares. gx, gy [numbers every, small squares every] */
function plC(P, o){
  o = o || {}; const X = o.X || XC(P), Y = o.Y || P.Y, [GX, sx] = o.gx || P.gx, [GY, sy] = o.gy || P.gy, big = [], c = "#aebccd";
  for(let x = GX; x <= X + 1e-6; x += GX) if(GX > sx) big.push({ pts:[[x, 0], [x, Y]], c, sw:1.1 }); for(let y = GY; y <= Y + 1e-6; y += GY) if(GY > sy) big.push({ pts:[[0, y], [X, y]], c, sw:1.1 });
  /* its name goes beside the axis, clear of the arrow */
  const xt = o.xt === undefined ? axC(P.a) : o.xt; if(xt) big.push({ pts:[[X / 2, 0], [X / 2, 0]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${xt}</tspan>`, a:"middle", dx:0, dy:32 });
  const yt = o.yt === undefined ? axC(P.b) : o.yt; if(yt) big.push({ pts:[[0, Y], [0, Y]], c:PLN.axis, sw:.1, h:`<tspan class="ui axN">${yt}</tspan>`, a:"start", dx:10, dy:-11 });
  return Object.assign({ win:[0, X, 0, Y], xg:sx, yg:sy, xe:Math.round(GX / sx), ye:Math.round(GY / sy), sq:(o.W || 470) / (X / sx), sqy:(o.H || 320) / (Y / sy), fs:13.5, xt:xt ? "\u00a0" : null, yt:yt ? "\u00a0" : null, lines:big }, o.x || {});
}
const CTEA = "#0f766e", CORA = "#c2410c", CPUR = "#6d28d9", CGRN = "#15803d";
const lnC = (m, c, col, o) => Object.assign({ fn:x => (c || 0) + m * x, c:col || CTEA, sw:3 }, o || {});
/* a reading drawn on the graph: from one axis to the line, and on to the other one */
const rdC = (p, back, col) => ({ raw:g => { const x = g.X(p[0]), y = g.Y(p[1]), x0 = g.X(0), y0 = g.Y(0), c = col || CORA, L = back ? [[x0, y], [x, y], [x, y0]] : [[x, y0], [x, y], [x0, y]], H = back ? [x, y0, 0, 1] : [x0, y, -1, 0]; return `<path d="M${L.map(q => `${f1q(q[0])} ${f1q(q[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="2.4" stroke-dasharray="7 5"/><path d="M${f1q(H[0])} ${f1q(H[1])}l${H[2] ? "9 -5v10z" : "-5 -9h10z"}" fill="${c}"/>${endQ(x, y, "c", c, 4.6)}`; } });
/* ---------- a guide line to read with ----------
   Point at the graph (or touch it) and a line goes from one axis to the graph and on to the other axis, like a ruler on paper. Under the
   graph it starts from the bottom axis; above it, from the side. It never says a number. It works on the card and in the panel: one
   listener for the page. L: the lines on the graph, [gradient, start, colour] */
const GDT = "Point at the graph for a guide line";
function gdPic(P, pl, layers, L, aria){
  const g = planeGeo(pl), [x0, x1, y0, y1] = pl.win, D = { l:g.l, t:g.t, w:g.w, h:g.h, x0, x1, y0, y1, sx:pl.xg / 2, sy:pl.yg / 2, L };
  const tx = `<text class="ui gdT" x="${f1q(g.W - 14)}" y="${f1q(g.t - 12)}" text-anchor="end" font-size="${g.f - 1}" fill="#64748b">${GDT}</text><g class="gdG"></g>`;
  return planeSVG(Object.assign({}, pl, { cls:"gdP", aria:aria || "A conversion graph", svgA:` tabindex="0" data-gd="${esc(JSON.stringify(D))}"` }), layersS(g, pl.win, layers) + tx);
}
function gdDraw(svg, D, x, y, L, back){
  const X = v => D.l + (v - D.x0) / (D.x1 - D.x0) * D.w, Y = v => D.t + D.h - (v - D.y0) / (D.y1 - D.y0) * D.h, a = X(x), b = Y(y), x0 = X(D.x0), y0 = Y(D.y0), c = L[2] || CORA;
  const P = back ? [[x0, b], [a, b], [a, y0]] : [[a, y0], [a, b], [x0, b]], h = back ? `M${f1q(a)} ${f1q(y0)}l-5 -9h10z` : `M${f1q(x0)} ${f1q(b)}l9 -5v10z`;
  svg.querySelector(".gdG").innerHTML = `<path d="M${P.map(p => p.map(f1q).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="2.2"/><path d="${h}" fill="${c}"/><circle cx="${f1q(a)}" cy="${f1q(b)}" r="5" fill="${c}" stroke="#fff" stroke-width="1.8"/>`;
  svg.gdS = { x, y, L, back }; const t = svg.querySelector(".gdT"); if(t) t.style.display = "none";
}
/* the nearest line; then from the axis on the side of the line that the pointer is on */
function gdAt(svg, px, py){
  const D = JSON.parse(svg.dataset.gd), u = [D.x0 + (px - D.l) / D.w * (D.x1 - D.x0), D.y0 + (D.t + D.h - py) / D.h * (D.y1 - D.y0)], kx = D.w / (D.x1 - D.x0), ky = D.h / (D.y1 - D.y0);
  if(px < D.l - 34 || px > D.l + D.w + 12 || py < D.t - 6 || py > D.t + D.h + 30) return;
  const far = L => Math.abs(u[1] - L[1] - L[0] * u[0]) * ky / Math.hypot(1, L[0] * ky / kx), L = D.L.slice().sort((a, b) => far(a) - far(b))[0], back = u[1] > L[1] + L[0] * u[0];
  gdSet(svg, D, L, back, back ? u[1] : u[0]);
}
function gdSet(svg, D, L, back, v){
  const top = Math.min(D.y1, L[1] + L[0] * D.x1), x9 = Math.min(D.x1, (D.y1 - L[1]) / L[0]), s = back ? D.sy : D.sx, t = Math.round(v / s) * s;
  if(back){ const y = clamp(t, Math.max(D.y0, L[1]), top); gdDraw(svg, D, (y - L[1]) / L[0], y, L, true); } else { const x = clamp(t, D.x0, x9); gdDraw(svg, D, x, L[1] + L[0] * x, L, false); }
}
if(typeof document !== "undefined" && document.addEventListener){
  const at = e => { const s = e.target.closest && e.target.closest("svg.gdP"); if(!s) return; const r = s.getBoundingClientRect(), vb = s.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); gdAt(s, (e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z); };
  document.addEventListener("pointerdown", at); document.addEventListener("pointermove", at);
  document.addEventListener("keydown", e => {
    const s = e.target.closest && e.target.closest("svg.gdP"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!s || !d) return; e.preventDefault(); e.stopPropagation();
    const D = JSON.parse(s.dataset.gd), G = s.gdS || { x:0, y:D.L[0][1], L:D.L[0] }; if(d[0]) gdSet(s, D, G.L, false, G.x + d[0] * D.sx); else gdSet(s, D, G.L, true, G.y + d[1] * D.sy);
  }, true);
}
/* =====================================================================
   CONVERSION GRAPHS — one fact and (0, 0) make the whole graph. Read it
   both ways, go past its edge, draw it, write its equation. Then the ones
   that don't start at (0, 0): still a straight line, but not a direct
   variation, so doubling doesn't work.
   A reading is right within half a small square.
   ===================================================================== */
/* ---------- the pairs, dealt in turn so that a paper has many of them ---------- */
const POOLC = { sweet:UPR.filter(P => P.lv === "a"), mild:UPR.filter(P => P.lv === "b" || ["inch", "cup"].includes(P.id)), medium:UPR.filter(P => P.lv !== "a"), spicy:UPR.filter(P => P.lv !== "a") };
const DECKC = {}, prC = (level, ok, name) => { const k = level + (name || ""), L = POOLC[level].filter(P => !ok || ok(P)); let D = DECKC[k] || []; if(!D.some(P => L.includes(P))) D = D.concat(shuffle(L)); const i = D.findIndex(P => L.includes(P)), P = D[i]; D.splice(i, 1); DECKC[k] = D; return P; };
/* the graph of the question takes the panel until it is checked; then the tool's own board comes, with its steps */
const OLQ = (mq, o) => Object.assign({ eng:"ol", mq, same:false }, o);
const tipR = (P, v) => `Go up from ${vs(v)} to the line, then across. Each small square up the side is ${uvC(P.b, P.gy[1])}.`, tipB = (P, v) => `Go across from ${vs(v)} to the line, then down. Each small square along the bottom is ${uvC(P.a, P.gx[1])}.`;
const mqC = (P, tab, i, j) => Object.assign({ tab, kind:tab === 1 ? "fact" : "pair", i:i || 0, j:j || 0, lvl:"b" }, P.$ ? { own:true, o:{ a:P.a.n, b:P.b.n, f:P.f } } : { id:P.id });
/* a converted number, as a sentence gives it */
const cvN = (P, v) => P.ex && isR2(v) ? r6(v) : +v.toFixed(v >= 20 ? 0 : 1), cv = (P, v) => vs(cvN(P, v), 3), cvU = (P, u, v) => `${P.ex && isR2(v) ? "" : "about "}${uvC(u, cvN(P, v), 3)}`;
/* a number and its unit stay together */
const nbC = t => t.replace(/(\d) (?=[°a-zA-Z])/g, "$1\u00a0");
const wdC = v => String(v >= 20 ? Math.round(v) : Math.round(v * 10) / 10).length > 3 ? "wide" : "co", hm = u => `How many ${u.n} is that?`;
/* a slip in a reading is near a number, not on it */
const slipR = (ans, tol, list) => { const out = [], ok = x => Math.abs(x - ans) > tol + 1e-9; list.forEach(([x, msg]) => { if(x == null || !isFinite(x)) return; (Math.abs(x) < 2 ? [x] : [x, Math.round(x), Math.floor(x), Math.ceil(x), r6(Math.round(x * 10) / 10)]).forEach(y => { if(ok(y) && !out.some(z => Math.abs(z.x - y) < 1e-9)) out.push({ x:y, msg }); }); }); return out; };
/* small squares counted as 1 each: [the answer, numbers every, small squares every] */
const ones = (v, [M, m]) => { const n = Math.floor(v / M + 1e-9), k = Math.round((v - n * M) / m); return m !== 1 && k > 0 ? n * M + k : null; };
const sqW = (u, m) => `Each small square is ${uvC(u, m)}, not 1.`;
/* a reading from a to b (go), or back from b to a: the box, and what to say */
function boxC(P, v, back, o){
  const k = kC(P), a = r6(back ? v / k : v * k), g = back ? P.gx : P.gy, u = back ? P.a : P.b, from = back ? P.b : P.a, tol = g[1] / 2;
  return F(a, Object.assign({ w:wdC(a), tol, unit:P.$ ? u.n : u.s || u.n, al:`the number of ${u.n}`, slips:slipR(a, tol, [[ones(a, g), sqW(u, g[1])], [back ? v * k : v / k, `That starts on the wrong axis. ${vs(v)} is a number of ${from.n}, so start at ${vs(v)} on the ${from.n} axis.`], [v, `${vs(v)} is the number you started with.`]]) }, o || {}));
}
const wayC = (P, v, back) => { const k = kC(P), a = r6(back ? v / k : v * k); return back ? `Start at ${vs(v)} up the side, go across to the line, then down: ${cvU(P, P.a, a)}.` : `Start at ${vs(v)} along the bottom, go up to the line, then across: ${cvU(P, P.b, a)}.`; };
const readPic = (P, o) => gdPic(P, plC(P, o), [lnC(kC(P))], [[kC(P), 0]], `A conversion graph, a straight line from (0, 0): ${P.a.n} along the bottom, ${P.b.n} up the side`);
/* what to read: [number, sentence, which of the tool's own it is] */
const HOTEL = P => [[7 * P.f[1], `A plane ticket costs ${uvC(P.b, 7 * P.f[1])}.`, 0], [3 * P.f[1], `A hotel room costs ${uvC(P.b, 3 * P.f[1])} a night.`, 1]];
const goL = P => P.$ ? [600, 400].map((v, i) => [v, `${pick(PEOPLE)} changes ${uvC(P.a, v)}.`, i]) : P.go.map((z, i) => [z[0], nbC(z[1]), i]), retL = P => P.$ ? HOTEL(P) : P.ret.map((z, i) => [z[0], nbC(z[1]), i]);
const rateC = P => P.$ ? `${factC(P)}. This graph uses that rate. ` : "";

/* ---------- more, or fewer? ---------- */
function cgMore(level){
  const P = prC(level), back = Math.random() < .5, [v, say, i] = pick(back ? retL(P) : goL(P)), k = kC(P), A = back ? P.b : P.a, B = back ? P.a : P.b, r = back ? 1 / k : k, big = r > 1, c = big ? [P.cmp[1], P.cmp[0]] : [P.cmp[0], P.cmp[1]];
  const n = r6(v * r), aB = `One ${A.one} is`;
  return withS(FORMQ(OLQ(mqC(P, 2, back ? 0 : i, back ? i : 0), { cat:"cg-more", key:"mo" + P.id, after:true, only2:back ? ["back"] : ["read"], tips:{ read:tipR(P, v), back:tipB(P, v) }, view:"One Line, Two Units", q:`${say} You want to know that in ${B.n}. ${cap(factC(P))}.`, why:() => `${cap(factC(P))}. So one ${A.one} is ${c[0]} than one ${B.one}, and it takes ${big ? "more" : "fewer"} ${B.n}: ${cvU(P, B, n)}.` }),
    [rowPick(aB, [[`${c[0]} than one ${B.one}`], [`${c[1]} than one ${B.one}`, `${cap(factC(P))}: which one do you need fewer of?`]]), rowPick(`The number of ${B.n} is`, [[big ? `more than ${vs(v)}` : `less than ${vs(v)}`], [big ? `less than ${vs(v)}` : `more than ${vs(v)}`, `One ${A.one} is ${c[0]} than one ${B.one}. So do you need more ${B.n}, or fewer?`]])]), { also:p => p[0] !== p[1] && p[0] != null && p[1] != null ? `Those two don’t go together. If each one is ${P.cmp[1]}, you need fewer of them.` : "" });
}

/* ---------- which line shows the fact? ---------- */
function cgLine(level){
  const P = prC(level), k = kC(P), X = XC(P), Y = k * X, c0 = Y * pick([.3, .36]), m3 = k * pick([.55, .6]), L = shuffle([["ok", k, 0], ["up", (Y - c0) / X, c0], ["low", m3, 0]]), col = ["#6d28d9", "#c2410c", "#0369a1"], at = [.62, .8, .46], pl = plC(P);
  const lab = (n, m, c, q, cl, w) => ({ raw:g => { const x = X * q, y = c + m * x; return `<text x="${f1q(g.X(x) + (w === "low" ? 9 : -9))}" y="${f1q(g.Y(y) + (w === "low" ? 19 : -8))}" text-anchor="${w === "low" ? "start" : "end"}" font-size="19" class="halo ui" fill="${cl}">${n}</text>`; } });
  const pic = s => picV(pl, L.flatMap(([w, m, c], i) => [lnC(m, c, s && w !== "ok" ? "#94a3b8" : s ? CGRN : col[i], { sw:s && w !== "ok" ? 2 : 3 }), lab("ABC"[i], m, c, w === "low" ? .72 : w === "up" ? .3 : .55, s && w !== "ok" ? "#64748b" : s ? CGRN : col[i], w)]).concat(s ? [PTV([X, Y], CGRN, { t:"", at:"l" }), PTV([0, 0], CGRN, { t:"" })] : []), "Three lines, A, B and C, on one grid"), o = L.findIndex(z => z[0] === "ok");
  const w = { up:`At 0 ${P.a.n}, that line isn’t at 0. But 0 ${P.a.n} is 0 ${P.b.n}.`, low:`Try ${uvC(P.a, X)}. It should be ${abC(P)}${uvC(P.b, r6(Y))}.` };
  return MC(OLQ(mqC(P, 1), { cat:"cg-line", key:"li" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. Which line shows that?`, pic:pic(0), pic2:() => pic(1), opts:L.map((z, i) => `Line ${"ABC"[i]}`), right:o, keep:true, row:true, whys:L.map(z => w[z[0]] || null), why:() => `It has to go through ${PTH([0, 0])}, because 0 ${P.a.n} is 0 ${P.b.n}. And ${uvC(P.a, X)} has to be ${abC(P)}${uvC(P.b, r6(Y))}: ten times the fact. Only line ${"ABC"[o]} does both.` }));
}

/* ---------- what is one small square worth? ---------- */
function cgScale(level){
  const P = prC(level, P => P.gy[1] !== 1 || P.gx[1] !== 1, "s"), box = (u, [M, m]) => F(m, { w:wdC(m), unit:u.s || u.n, al:`one small square, in ${u.n}`, slips:slipL(m, [[M, `That is from one number to the next. How many small squares does it take?`], [M / m, `That is how many small squares there are from 0 to ${vs(M)}. Share the ${vs(M)} between them.`], [m === 1 ? null : 1, `Count: there are ${wordN(M / m)} small squares from 0 to ${vs(M)}.`]]) });
  const w = (u, [M, m], t) => M === m ? `${t}, every line has its own number, so a small square is ${uvC(u, m)}` : `${t}, ${wordN(M / m)} small squares make ${vs(M)}, and ${NW(`${vs(M)} ÷ ${M / m} = ${vs(m)}`)}`;
  return NUMQ({ cat:"cg-scale", key:"sc" + P.id, q:`Here is a graph to change ${P.a.n} to ${P.b.n}. How much is one small square worth?`, pic:picV(plC(P), [lnC(kC(P))], "A conversion graph with big and small squares"), why:() => `${w(P.a, P.gx, "Along the bottom")}. ${w(P.b, P.gy, "Up the side")}.` }, [box(P.a, P.gx), box(P.b, P.gy)], "Along the bottom: @0@|Up the side: @1@");
}

/* ---------- read it: one way, back the other way, or both ---------- */
const chkL = (P, v, back) => onSq(back ? v / kC(P) : v * kC(P), (back ? P.gx : P.gy)[1]);
function cgRead(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(goL(P));
  return NUMQ(OLQ(mqC(P, 2, i, 0), { cat:P.$ ? "cg-cur" : "cg-read", key:"re" + P.id, after:true, calc:false, only2:["read"], tips:{ read:tipR(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.b)}`, pic:readPic(P), why:() => wayC(P, v, false) }), [boxC(P, v, false)], "@0@");
}
function cgBack(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(retL(P));
  return NUMQ(OLQ(mqC(P, 2, 0, i), { cat:P.$ ? "cg-cur" : "cg-back", key:"ba" + P.id, after:true, calc:false, only2:["back"], tips:{ back:tipB(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.a)}`, pic:readPic(P), why:() => wayC(P, v, true) }), [boxC(P, v, true)], "@0@");
}
function cgBoth(level){
  const P = prC(level, P => level !== "spicy" || P.lv === "c"), [v, s1, i] = pick(goL(P)), [u, s2, j] = pick(retL(P)), A = uvC(P.a, v), B = uvC(P.b, u), f = [boxC(P, v, false), boxC(P, u, true)], sw = Math.random() < .5;
  return NUMQ(OLQ(mqC(P, 2, i, j), { cat:"cg-read", key:"bo" + P.id, after:true, calc:false, only2:["read", "back"], tips:{ read:tipR(P, v), back:tipB(P, u) }, view:"One Line, Two Units", q:sw ? `${s2} ${s1} Read the graph both ways.` : `${s1} ${s2} Read the graph both ways.`, pic:readPic(P), why:() => `${wayC(P, v, false)} ${wayC(P, u, true)}` }), f, sw ? `${B} is @1@|${A} is @0@` : `${A} is @0@|${B} is @1@`);
}
/* money: the rate is in the question */
function cgCur(level){ const P = pick(CPR.filter(P => level !== "mild" || ![110, 5500].includes(P.f[1]))); return Math.random() < .35 ? cgRead(level, P) : cgBack(level, P); }

/* ---------- draw the graph from one fact ---------- */
const gradS = s => s.y / s.x, sayE = (P, X, y) => `Your line says ${uvC(P.a, X)} is ${uvC(P.b, r6(+y.toPrecision(4)))}.`;
function lineS(g, win, m, c, col, d){ const [x0, x1, , y1] = win, xe = Math.min(x1, m > 0 ? (y1 - c) / m : x1); return `<path d="M${f1q(g.X(x0))} ${f1q(g.Y(c))}L${f1q(g.X(xe))} ${f1q(g.Y(c + m * xe))}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"${d ? ' stroke-dasharray="8 6"' : ""}/>`; }
const howC = how => how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f;
function cgDraw(level){
  const free = level !== "sweet", P = level === "medium" && Math.random() < .4 ? pick(CPR.filter(P => P.f[1] < 200)) : prC(level), k = kC(P), X = XC(P), Y1 = r6(k * X), pl = plC(P, { W:520, H:330 }), [sx, sy] = [P.gx[1], P.gy[1]], tol = sy / 2;
  const st0 = free ? { x:r6(Math.round(X * .5 / sx) * sx), y:r6(Math.round((k < P.Y / X * .6 ? .85 : .25) * P.Y / sy) * sy) } : { x:X, y:r6(Math.round((Math.random() < .5 ? .4 : .62) * Y1 / sy) * sy) };
  pl.aria = `A grid: ${P.a.n} along the bottom, ${P.b.n} up the side. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.`;
  return PADQ({ cat:"cg-draw", key:"dr" + P.id, q:`${cap(factC(P))}. ${free ? "Draw the conversion graph: drag the point until the line is right." : `Draw the conversion graph: drag the end of the line to the right height.`}`, why:() => `The line starts at ${PTH([0, 0])}. Ten times the fact gives a point at the other end: ${uvC(P.a, X)} is ${abC(P)}${uvC(P.b, Y1)}.` },
    { plane:pl, st:st0, ans:{ x:X, y:Y1 },
      hs:[{ name:free ? "The point on the line" : "The end of the line", c:FCOL.g, dir:free ? "xy" : "y", at:s => [s.x, s.y], put:(s, x, y) => { if(free) s.x = snapQ(x, sx / 2, sx, X); s.y = snapQ(y, sy / 2, sy / 2, P.Y); return s; }, step:[sx / 2, sy / 2], say:s => `${uvC(P.a, s.x)}, ${uvC(P.b, s.y)}` }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => free ? P.$ ? `The point is ${vs(s.x)} along and ${vs(s.y)} up.` : `The point is at ${uvC(P.a, s.x)} and ${uvC(P.b, s.y)}.` : sayE(P, X, s.y),
      chk:s => {
        const e = gradS(s) * X, d = Math.abs(e - Y1); if(d <= tol + 1e-6) return true;
        if(Math.abs(s.y - k * s.x) <= tol + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` };
        if(Math.abs(e - X / k) < tol * 3) return `That is the graph of ${uvC(P.a, P.f[1])} for ${uvC(P.b, P.f[0])}. Which number goes along the bottom?`;
        if(Math.abs(e - (X + P.f[1] - P.f[0])) < tol) return "That adds the same amount every time. It is multiplying that stays the same.";
        return e > Y1 ? `Too steep: your line says ${uvC(P.a, P.f[0])} is more than ${uvC(P.b, P.f[1])}.` : `Not steep enough: your line says ${uvC(P.a, P.f[0])} is less than ${uvC(P.b, P.f[1])}.`;
      } });
}
/* a graph from y = kx, with a fraction */
function cgDrawEq(level){
  const [n, d, X, Y, gx, gy] = pick([[3, 4, 12, 10, [2, 1], [2, 1]], [2, 3, 12, 10, [2, 1], [2, 1]], [5, 4, 12, 16, [2, 1], [2, 1]], [8, 5, 10, 16, [2, 1], [2, 1]], [2, 5, 20, 10, [5, 1], [2, 1]], [4, 3, 12, 16, [2, 1], [2, 1]], [5, 2, 10, 25, [2, 1], [5, 1]], [5, 6, 12, 10, [2, 1], [2, 1]]]), k = n / d, P = { a:{ n:"x" }, b:{ n:"y" }, gx, gy, Y }, pl = plC(P, { X, W:500, H:330, xt:null, yt:null }), E = vrH(DIRV(k)).replace(kN(k), FR(vs(n), vs(d))), sl = "Try a number for x that is easy to work with";
  pl.aria = "A grid. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.";
  return PADQ({ cat:"cg-draw", key:"deq" + n + d, q:`Draw the graph of ${E}. Drag the point until the line is right.`, why:() => `Choose a number for ${X_} that ${d} goes into. When ${EQ0(`${X_} = ${X}`)}, ${EQ0(`${Y_} = ${FR(vs(n), vs(d))} × ${X} = ${vs(k * X)}`)}. The gradient is ${FR(vs(n), vs(d))}: ${n} up for every ${d} across.` },
    { plane:pl, st:{ x:Math.round(X / 2), y:r6(Math.round((k < Y / X * .75 ? .8 : .3) * Y)) }, ans:{ x:X, y:r6(k * X) }, hs:[{ name:"The point on the line", c:FCOL.g, dir:"xy", at:s => [s.x, s.y], put:(s, x, y) => { s.x = snapQ(x, .5, 1, X); s.y = snapQ(y, .5, .5, Y); return s; }, step:[.5, .5] }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => `The line goes through ${PTH([0, 0])} and ${PTH([s.x, s.y])}.`,
      chk:s => { const e = gradS(s) * X, d1 = Math.abs(e - k * X); if(d1 <= .5 + 1e-6) return true; if(Math.abs(s.y - k * s.x) <= .5 + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` }; return Math.abs(gradS(s) - d / n) < .06 ? `That is upside down: ${d} up for every ${n} across. The top number is the up.` : e > k * X ? "Too steep." : "Not steep enough."; } });
}
/* °C to °F, or to kelvins: the line doesn't start at (0, 0) */
function cgDrawT(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), F_ = Z.id === "temp", X = 50, m = Z.m.v, y1 = Z.c + m * X, P = { a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, pl = plC(P, { X, W:520, H:330 }), sy = Z.gy[1], tol = sy / 2;
  pl.aria = `A grid: ${Z.a.n} along the bottom, ${Z.b.n} up the side. Drag each end of the line, or choose an end with the Tab key and move it with the up and down arrow keys.`;
  return PADQ({ cat:"cg-lin", key:"dt" + Z.id, q:`${uvC(Z.a, 0)} is ${F_ ? "" : "about "}${uvC(Z.b, Z.c)}. ${F_ ? `Every ${uvC(Z.a, 5)} more is another ${uvC(Z.b, 9)}.` : `Every ${uvC(Z.a, 1)} more is another ${uvC(Z.b, 1)}.`} Draw the conversion graph: drag each end of the line.`, why:() => `At ${uvC(Z.a, 0)} the line is at ${vs(Z.c)}. At ${uvC(Z.a, X)} it is ${F_ ? NW(`${vs(Z.c)} + 10 × 9 = ${vs(y1)}`) : NW(`${vs(Z.c)} + 50 = ${vs(y1)}`)}. It is a straight line, but it doesn’t start at ${PTH([0, 0])}, so it isn’t a direct variation.` },
    { plane:pl, st:{ a:0, b:r6(sy * Math.round(Z.Y * .55 / sy)) }, ans:{ a:Z.c, b:y1 }, hs:[{ name:`The line at ${uvC(Z.a, 0)}`, c:CORA, dir:"y", at:s => [0, s.a], put:(s, x, y) => { s.a = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }, { name:`The line at ${uvC(Z.a, X)}`, c:FCOL.g, dir:"y", at:s => [X, s.b], put:(s, x, y) => { s.b = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }],
      draw:(s, g, how) => `<path d="M${f1q(g.X(0))} ${f1q(g.Y(s.a))}L${f1q(g.X(X))} ${f1q(g.Y(s.b))}" fill="none" stroke="${howC(how)}" stroke-width="3.2" stroke-linecap="round"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/>` + (how ? endQ(g.X(0), g.Y(s.a), "c", howC(how), 5) + endQ(g.X(X), g.Y(s.b), "c", howC(how), 5) : ""),
      tell:s => `${uvC(Z.a, 0)} is ${uvC(Z.b, s.a)}, and ${uvC(Z.a, X)} is ${uvC(Z.b, s.b)}.`,
      chk:s => { const A = Math.abs(s.a - Z.c) <= tol + 1e-6, B = Math.abs(s.b - y1) <= tol + 1e-6; if(A && B) return true; if(!A && s.a < tol) return `At ${uvC(Z.a, 0)} the line isn’t at 0. Read the first sentence again.`; if(A && Math.abs(s.b - m * X) <= tol) return `The other end is ${vs(m * X)} more than the start, so add the ${vs(Z.c)}.`; return A ? "The start is right. Check the other end." : B ? "The far end is right. Check the start." : "Check both ends."; } });
}

/* ---------- which scale fits? ---------- */
function cgFit(level){
  const P = prC(level, P => P.gy[0] / P.gy[1] > 1 || true, "f"), X = XC(P), y1 = r6(kC(P) * X), M = P.gy[0], n = P.Y / M, u = P.b, top = m => uvC(u, r6(m * n));
  return MC(OLQ(mqC(P, 1), { cat:"cg-fit", key:"fi" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. You are making a graph for up to ${uvC(P.a, X)}. Your grid has ${wordN(n)} big squares up the side. How much should each one be worth?`, opts:[M, M / 2, M * 2, M * 10].map(m => uvC(u, r6(m))), whys:[null, `Then the side stops at ${top(M / 2)}, and the line goes off the top.`, `It fits, but the side goes up to ${top(M * 2)}, so the line only uses about half of the grid. It is harder to read.`, `Then the side goes up to ${top(M * 10)}, and the line is squashed along the bottom.`], why:() => `${uvC(P.a, X)} is ${abC(P)}${uvC(u, y1)}, so the side has to go up to at least that. ${cap(wordN(n))} big squares of ${uvC(u, M)} make ${uvC(u, P.Y)}. The line fits, and it uses most of the grid.` }));
}

/* ---------- past the edge ---------- */
function cgEdge(level){
  const sp = level === "spicy", md = level === "medium", P = prC(level, P => P.off && (!sp || P.id !== "screen"), "e"), k = kC(P), i = rnd(0, P.off.length - 1), z = P.off[i], tol = P.gy[1] / 2, E = uvC(P.a, XC(P)), Eb = uvC(P.b, P.Y);
  const mq = tab => mqC(P, 3, i), O = o => OLQ(mq(), Object.assign({ cat:"cg-edge", after:true, only2:["stuck", "zoom", "two", "why"], view:"Off the edge", pic:readPic(P) }, o));
  if(level === "sweet" || level === "mild"){
    const y0 = r6(k * z.base), y1 = r6(k * z.v), b1 = boxC(P, z.base, false), f2 = F(y1, { w:"wide", tol:tol * z.mult, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(y1, tol * z.mult, [[y0, `That is for ${uvC(P.a, z.base)}. ${vs(z.v)} is ${vs(z.mult)} times as much.`], [y0 + z.v - z.base, `Going from ${vs(z.base)} to ${vs(z.v)} is multiplying by ${vs(z.mult)}, not adding.`], [y0 * z.mult / 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`], [y0 * z.mult * 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`]]) });
    const why = () => `${NW(`${vs(z.base)} × ${vs(z.mult)} = ${vs(z.v)}`)}. ${cap(uvC(P.a, z.base))} is ${cvU(P, P.b, y0)}, so ${uvC(P.a, z.v)} is ${abC(P)}${NW(`${cv(P, y0)} × ${vs(z.mult)} = ${vs(r6(cvN(P, y0) * z.mult))}`)}. That works because the graph starts at ${PTH([0, 0])}.`;
    return level === "sweet" ? NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [b1, f2], `${uvC(P.a, z.base)} is @0@|${uvC(P.a, z.v)} is @1@`) : NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [f2], `@0@`);
  }
  const [tot, parts] = P.two, yt = r6(k * tot);
  if(sp){ /* the other way: start from the side, past the top */
    const B = r6(k * z.v), A = z.v, t = P.gx[1] / 2 * z.mult, b0 = r6(B / z.mult);
    return NUMQ(O({ key:"eb" + P.id, q:`The side of this graph stops at ${Eb}. How many ${P.a.n} is ${uvC(P.b, B)}?`, why:() => `${NW(`${vs(b0)} × ${vs(z.mult)} = ${vs(B)}`)}. ${uvC(P.b, b0)} is ${abC(P)}${uvC(P.a, z.base)}, so it is ${abC(P)}${uvC(P.a, A)}. The graph starts at ${PTH([0, 0])}, so multiplying works on both axes.` }), [F(A, { w:"wide", tol:t, unit:P.a.s || P.a.n, al:`the number of ${P.a.n}`, slips:slipR(A, t, [[B * k, `That multiplies. Going from ${P.b.n} back to ${P.a.n}, start on the other axis.`], [z.base, `That is for ${uvC(P.b, b0)}. Now multiply by ${vs(z.mult)}.`]]) })], "@0@");
  }
  const say = parts.map(v => vs(v)).join(" + ");
  return NUMQ(O({ key:"et" + P.id, q:`The graph stops at ${E}. How many ${P.b.n} is ${uvC(P.a, tot)}?`, only2:["stuck", "zoom", "two", "why"], why:() => `Break it up: ${NW(`${say} = ${vs(tot)}`)}. Reading each part gives ${NW(`${parts.map(v => cv(P, r6(k * v))).join(" + ")}`)}, which is ${cvU(P, P.b, yt)}. The graph starts at ${PTH([0, 0])}, so the parts add up.` }), [F(yt, { w:"wide", tol:tol * parts.length, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(yt, tol * parts.length, [[tot / k, `That goes the wrong way. ${vs(tot)} is a number of ${P.a.n}.`], [k * XC(P), `That is for ${E}. There is more to add.`], [k * XC(P) + tot - XC(P), `${uvC(P.a, tot - XC(P))} more isn’t ${uvC(P.b, tot - XC(P))} more. Read that part from the graph as well.`]]) })], "@0@");
}

/* ---------- the equation ---------- */
const EQP = { mild:["inch", "mile", "acre", "speed"], medium:["mile", "kg", "foot", "acre", "speed", "knot", "gallon", "tyre"], spicy:["mile", "kg", "foot", "speed", "acre"] };
function cgEq(level){
  const rev = level === "spicy", P = pairOf(pick(EQP[level])), k = kC(P), A = rev ? P.b : P.a, B = rev ? P.a : P.b, r = rev ? rat(P.f[0], P.f[1]).v : k, R = VR(1, r), [a, b] = rev ? [P.f[1], P.f[0]] : P.f, ask = `${cap(factC(P))}. ${X_} is the number of ${A.n}, and ${Y_} is the number of ${B.n}.`;
  const o = OLQ(mqC(P, rev ? 5 : 1), { cat:"cg-eq", key:"eq" + P.id, after:true, only2:rev ? ["two5", "grad", "mean", "prod"] : ["zero", "far", "draw", "check", "eq"], set:{ lvl:"c" }, view:rev ? "Swap the axes" : "Make the graph", q:`${ask} ${level === "mild" ? "Which equation is right?" : "Write the equation of the graph."}`, why:() => `The graph starts at ${PTH([0, 0])}, so ${vrG(1)}. ${K_} is the number of ${B.n} for one ${A.one}: ${EQ0(`${FR(vs(b), vs(a))}${kN(r) === ratH(rat(b, a)) ? "" : ` = ${kN(r)}`}`)}. So ${vrH(R)}.` });
  if(level === "mild") return MC(Object.assign(o, { opts:[vrH(R), vrH(DIRV(1 / r)), EQ0(`${Y_} = ${X_} ${b > a ? "+" : "−"} ${vs(Math.abs(b - a))}`), vrH(DIRV(b))], whys:[null, `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`, `That works for ${uvC(A, a)}, but at ${EQ0(`${X_} = 0`)} it doesn’t give 0.`, `${vs(b)} is for ${uvC(A, a)}, not for 1.`] }));
  return VARQ(o, R, { thru:[a, b], slips:[[x => a / b * x, rev ? `That changes ${B.n} to ${A.n}. Here ${X_} is the number of ${A.n}.` : `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`], [x => b * x, `${vs(b)} is for ${uvC(A, a)}. ${K_} is for one ${A.one}.`]] });
}
const pairOf = id => UPR.find(P => P.id === id);

/* ---------- swap the axes ---------- */
function cgSwap(level){
  const P = level === "spicy" ? pick([curBy("British pounds"), curBy("Fijian dollars"), curBy("euros")]) : pairOf(pick(["inch", "hand", "mile", "acre", "tbsp", "speed"])), k = kC(P), q = rat(P.f[0], P.f[1]).v;
  return withS(FORMQ(OLQ(mqC(P, 5), { cat:"cg-swap", key:"sw" + P.id, after:true, only2:["two5", "grad", "mean", "prod"], view:"Swap the axes", q:`${cap(factC(P))}. This is the graph. Then it is drawn again with ${P.b.n} along the bottom.`, pic:picV(plC(P), [lnC(k), PTV([XC(P), r6(k * XC(P))], CTEA, { t:`(${vs(XC(P))}, ${vs(r6(k * XC(P)))})`, at:"l" })], "A conversion graph with one point marked"), why:() => `Gradient is up ÷ across: ${NW(`${vs(r6(k * XC(P)))} ÷ ${vs(XC(P))} = ${kN(k)}`)}, the number of ${P.b.n} for one ${P.a.one}. With the axes swapped it is ${NW(`${vs(XC(P))} ÷ ${vs(r6(k * XC(P)))} = ${kN(q)}`)}, the number of ${P.a.n} for one ${P.b.one}. Each gradient is the reciprocal of the other.` }),
    [rowNum("The gradient of this graph is", k, { w:"co", frac:!isR2(k), al:"the gradient", slips:slipL(k, [[q, "That is across ÷ up. Gradient is up ÷ across."]]) }), rowPick("It is the number of", [[`${P.b.n} for one ${P.a.one}`], [`${P.a.n} for one ${P.b.one}`, `Go 1 across: that is one ${P.a.one}. How far up does the line go?`]]), rowNum("Drawn again, the gradient is", q, { w:"co", frac:!isR2(q * 10), al:"the gradient with the axes swapped", slips:slipL(q, [[k, `It changes: now one step across is one ${P.b.one}.`], [-k, "Swapping the axes doesn’t make the line go down."], [-q, "Swapping the axes doesn’t make the line go down."]]) })]), {});
}

/* ---------- two currencies on one graph ---------- */
/* [one, the other, dollars] that read on the small squares */
const DUO = [["New Zealand dollars", "euros"], ["Singapore dollars", "British pounds"], ["New Zealand dollars", "British pounds"], ["Fijian dollars", "euros"]];
function duoC(){ const [P, R] = pick(DUO).map(curBy), Y = P.Y, G = { a:AUD, b:{ n:"what you get", s:"" }, gx:[200, 50], gy:[200, 50], Y, f:P.f }, pl = plC(G, { X:1000, yt:"What you get", W:470, H:330 }), L = [[P, CPUR], [R, CORA]];
  const nm = (Q, c, up) => ({ raw:g => { const x = up ? 690 : 610, y = kC(Q) * x; return `<text x="${f1q(g.X(x) + (up ? -14 : 8))}" y="${f1q(g.Y(y) + (up ? -4 : 20))}" text-anchor="${up ? "end" : "start"}" font-size="14.5" class="halo ui" fill="${c}">${cap(Q.b.n)}</text>`; } });
  return { P, R, G, pic:ex => { const lay = [lnC(kC(P), 0, CPUR), lnC(kC(R), 0, CORA), nm(P, CPUR, true), nm(R, CORA, false)].concat(ex || []); return ex ? picV(pl, lay, "Two conversion graphs on one grid") : gdPic(G, pl, lay, [[kC(P), 0, CPUR], [kC(R), 0, CORA]], `Two conversion graphs on one grid, both from (0, 0): Australian dollars along the bottom, ${P.b.n} and ${R.b.n} up the side`); } };
}
const ratesC = (P, R) => `On one day, ${uvC(AUD, 100)} bought ${uvC(P.b, P.f[1])}, or ${uvC(R.b, R.f[1])}.`;
function cgTwo(level){
  const D = duoC(), { P, R } = D, v = pick([500, 500, 750, 250].filter(v => [P, R].every(Q => onSq(kC(Q) * v, 25)))), box = Q => { const a = r6(kC(Q) * v), O = Q === P ? R : P; return { w:"wide", tol:25, al:`the number of ${Q.b.n}`, slips:slipR(a, 25, [[kC(O) * v, `That is from the ${O.b.n} line.`], [ones(a, [200, 50]), "Each small square is 50, not 1."]]) }; };
  return FORMQ({ cat:"cg-cur", key:"tw" + P.f[1] + R.f[1], q:`${ratesC(P, R)} You have ${uvC(AUD, v)}.`, pic:D.pic(), pic2:() => D.pic([rdC([v, kC(P) * v], false, CPUR), rdC([v, kC(R) * v], false, CORA)]), why:() => `Up from ${vs(v)}, one line gives ${uvC(P.b, r6(kC(P) * v))} and the other gives ${uvC(R.b, r6(kC(R) * v))}. You get more ${P.b.n} for the same money, so each one is worth less.` },
    [rowNum(`${cap(P.b.n)}`, r6(kC(P) * v), box(P)), rowNum(`${cap(R.b.n)}`, r6(kC(R) * v), box(R)), rowPick(`So one ${R.b.one} is worth`, [[`more than one ${P.b.one}`], [`less than one ${P.b.one}`, `You get more ${P.b.n} for the same money. So is each one worth more, or less?`]])]);
}
function cgChain(level){
  const D = duoC(), up = Math.random() < .5, [S, T] = up ? [D.R, D.P] : [D.P, D.R], v = pick([250, 500, 750].filter(v => onSq(kC(S) * v, 50))), a = r6(kC(S) * v), b = r6(kC(T) * v), who = pick(PEOPLE);
  return NUMQ({ cat:"cg-chain", key:"ch" + S.f[1] + T.f[1], calc:false, q:`${ratesC(D.P, D.R)} ${who} comes home with ${uvC(S.b, a)}. How many ${T.b.n} is that worth?`, pic:D.pic(), pic2:() => D.pic([rdC([v, a], true, S === D.P ? CPUR : CORA), rdC([v, b], false, T === D.P ? CPUR : CORA)]), why:() => `Start at ${vs(a)} up the side, go across to the ${S.b.n} line and down: ${uvC(AUD, v)}. Then go from there to the ${T.b.n} line: ${uvC(T.b, b)}. The two lines share the Australian dollars.` },
    [F(b, { w:"wide", tol:50, unit:T.b.n, al:`the number of ${T.b.n}`, slips:slipR(b, 50, [[v, `That is the number of Australian dollars. Now go to the ${T.b.n} line.`], [kC(T) * a, `${vs(a)} is a number of ${S.b.n}. Find the Australian dollars first.`]]) })], "@0@");
}

/* ---------- linear, but is it a direct variation? ---------- */
const tPlane = (Z, o) => plC({ a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, Object.assign({ X:50 }, o || {}));
const tPic = Z => { const pl = tPlane(Z); return gdPic(null, pl, [lnC(Z.m.v, Z.c)], [[Z.m.v, Z.c]], `A straight line that starts at ${Z.c} on the side axis: ${Z.a.n} along the bottom, ${Z.b.n} up the side`); };
const tmq = Z => ({ tab:4, kind:Z.id, i:0, lvl:"b" });
function cgZero(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), v = pick([10, 20]), f = x => r6(Z.c + Z.m.v * x), ab = Z.ex ? "" : "about ";
  return withS(FORMQ(OLQ(tmq(Z), { cat:"cg-lin", key:"ze" + Z.id, after:true, only2:["read", "try", "start", "name"], view:"Does it start at zero?", q:`This graph changes ${uvC(Z.a, 0).replace(/^0\s*/, "")} to ${Z.b.s}. ${uvC(Z.a, v)} is ${ab}${uvC(Z.b, f(v))}.`, pic:tPic(Z), why:() => `${uvC(Z.a, 0)} is ${ab}${uvC(Z.b, Z.c)}, so the line doesn’t start at ${PTH([0, 0])}. ${uvC(Z.a, 2 * v)} is ${ab}${uvC(Z.b, f(2 * v))}, not ${vs(2 * f(v))}. It is a straight line, but it isn’t a direct variation: doubling doesn’t work.` }),
    [rowNum(`${uvC(Z.a, 0)} is ${ab}`.trim(), Z.c, { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`0 degrees Celsius in ${Z.b.n}`, slips:slipR(Z.c, Z.gy[1] / 2, [[0, "Look where the line starts, on the side."]]) }), rowNum(`${uvC(Z.a, 2 * v)} is ${ab}`.trim(), f(2 * v), { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`${2 * v} degrees Celsius in ${Z.b.n}`, slips:slipR(f(2 * v), Z.gy[1] / 2, [[2 * f(v), "That doubles the first one. Read the graph and see."]]) }), rowPick("The graph is", [["linear, but not a direct variation"], ["linear, and a direct variation", `A direct variation starts at (0, 0), and doubling works.`], ["not linear", "Linear means that it is a straight line."]])]), {});
}
function cgTemp(level){
  const Z = UZ.temp, f = x => r6(Z.c + Z.m.v * x), [v, s1] = pick([[25, "It is 25 °C at the beach."], [15, "A cold drink is 15 °C."], [35, "A hot day is 35 °C."], [40, "A heatwave gets to 40 °C."]]), [w, s2] = pick([[104, "A thermometer from the USA says 104 °F."], [86, "The water in a pool is 86 °F."], [50, "A fridge in the USA is at 50 °F, which is too warm."], [68, "A room in New York is at 68 °F."]].filter(z => (z[0] - 32) / 1.8 !== v)), x = r6((w - 32) / 1.8);
  return NUMQ({ cat:"cg-lin", key:"te", calc:false, q:nbC(`${s1} ${s2} Read the graph both ways.`), pic:tPic(Z), pic2:() => picV(tPlane(Z), [lnC(Z.m.v, Z.c), rdC([v, f(v)], false, CORA), rdC([x, w], true, CPUR)], "The graph with both readings drawn on it"), why:() => `${uvC(Z.a, v)} is ${uvC(Z.b, f(v))}, and ${uvC(Z.b, w)} is ${uvC(Z.a, x)}. You read it the same way as any other conversion graph, but it starts at 32 on the side, not at 0.` },
    [F(f(v), { w:"co", tol:5, unit:"°F", al:"degrees Fahrenheit", slips:slipR(f(v), 5, [[1.8 * v, "Don’t forget the start: 0 °C is 32 °F."], [ones(f(v), Z.gy), "Each small square up the side is 10, not 1."]]) }), F(x, { w:"co", tol:2.5, unit:"°C", al:"degrees Celsius", slips:slipR(x, 2.5, [[w / 1.8, "Don’t forget the start: 0 °C is 32 °F."], [f(w), "That starts on the wrong axis. Start on the side, at the °F."]]) })], `${uvC(Z.a, v)} is @0@|${uvC(Z.b, w)} is @1@`);
}
/* an exchange office that takes a fee first */
const FEES = [[10, "euros", .6], [10, "British pounds", .5], [20, "British pounds", .5], [5, "euros", .6], [10, "Singapore dollars", .9], [20, "US dollars", .65]];
function cgFee(level){
  const [fee, cur, r] = pick(FEES), P = curBy(cur), a = 100, y1 = r6(r * (a - fee)), y2 = r6(r * (2 * a - fee));
  return withS(FORMQ({ cat:"cg-lin", key:"fe" + fee + cur, calc:true, q:`An exchange office takes a fee of $${fee}. Then you get ${r} ${cur} for every Australian dollar that is left.`, pic2:() => picV(plC({ a:AUD, b:P.b, gx:[50, 10], gy:[50, 10], Y:Math.ceil(r * 250 / 50) * 50 }, { X:250, W:430, H:260 }), [{ fn:x => r * (x - fee), from:fee, c:CTEA, sw:3 }, PTV([a, y1], CORA, { t:`(${a}, ${vs(y1)})`, at:"b" }), PTV([2 * a, y2], CORA, { t:`(${2 * a}, ${vs(y2)})`, at:"b" }), PTV([fee, 0], CPUR, { t:"" })], "The graph of what you get: a straight line that starts to the right of zero"), why:() => `${NW(`(${a} − ${fee}) × ${r} = ${vs(y1)}`)}, and ${NW(`(${2 * a} − ${fee}) × ${r} = ${vs(y2)}`)}. Twice the dollars gives more than twice the ${cur}, because you only pay the fee once. The graph is a straight line, but it doesn’t start at ${PTH([0, 0])}.` },
    [rowNum(`For $${a} you get`, y1, { w:"co", unit:cur, al:`the number of ${cur} for $${a}`, slips:slipL(y1, [[r * a, "Take the fee off first."], [r * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowNum(`For $${2 * a} you get`, y2, { w:"co", unit:cur, al:`the number of ${cur} for $${2 * a}`, slips:slipL(y2, [[2 * y1, "That doubles the first one. You only pay the fee once: work it out."], [r * 2 * a, "Take the fee off first."], [r * 2 * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowPick("Is it a direct variation?", [["No"], ["Yes", "Twice the dollars has to give exactly twice as much."]])]), {});
}
const LINEARS = { dir:[["Miles and kilometres", "0 miles is 0 km"], ["Kilograms and pounds", "0 kg is 0 pounds"], ["Kilometres and metres", "0 km is 0 m"], ["Australian dollars and euros, with no fee", "$0 is 0 euros"], ["US gallons and litres", "0 gallons is 0 L"], ["Hours and minutes", "0 hours is 0 minutes"], ["Hectares and square metres", "0 ha is 0 m²"]], lin:[["Degrees Celsius and degrees Fahrenheit", "0 °C is 32 °F"], ["Degrees Celsius and kelvins", "0 °C is about 273 K"], ["Australian dollars and euros, when a $10 fee is taken first", "$10 is 0 euros, so $0 isn’t on it"], ["Kilometres in a taxi and the fare, with $6 to start", "0 km is $6"]] };
function cgSort(level){
  const R = shuffle(LINEARS.dir).slice(0, 3).map(z => z.concat("dir")).concat([LINEARS.lin[0]].concat(shuffle(LINEARS.lin.slice(1)).slice(0, 1)).map(z => z.concat("lin")));
  return SORTQ({ cat:"cg-lin", key:"so", q:"Each pair makes a straight-line graph. Which ones are direct variations?", nudge:"If one is 0, is the other one 0?", why:() => `A direct variation starts at ${PTH([0, 0])}. These don’t: ${R.filter(z => z[2] === "lin").map(z => `${lc(z[0])} (${z[1]})`).join("; ")}.` }, R.map(z => [z[0], z[2]]), [["dir", "Direct"], ["lin", "Not direct"]]);
}

/* ---------- compare two amounts in different units ---------- */
/* id, a number of a, a number of b, the story, the line, [right, wrong] when a is more, and when b is more */
const COMP = [
  { id:"inch", v:14, w:40, q:"One shelf is 14 inches deep. Another is 40 cm deep.", r:"The deeper shelf is the", o:["14 inch one", "40 cm one"] },
  { id:"cup", v:7, w:2000, q:"One jug holds 7 cups. Another holds 2000 mL.", r:"The jug that holds more is the", o:["7 cup one", "2000 mL one"] },
  { id:"tbsp", v:7, w:120, q:"One bottle holds 7 tablespoons. Another holds 120 mL.", r:"The bottle that holds more is the", o:["7 tablespoon one", "120 mL one"] },
  { id:"hand", v:16, w:150, q:"One horse is 16 hands high. Another is 150 cm high.", r:"The taller horse is the", o:["16 hand one", "150 cm one"] },
  { id:"mile", v:45, w:60, q:"A car in the USA goes 45 miles in an hour. A car in Australia goes 60 km in an hour.", r:"The faster car is", o:["in the USA", "in Australia"] },
  { id:"kg", v:25, w:50, q:"An airline lets each bag have a mass of 50 pounds. Ana’s bag has a mass of 25 kg.", r:"Ana’s bag is", o:["over the limit", "under the limit"] },
  { id:"foot", v:60, w:20, q:"A yacht is 60 feet long. A mooring takes boats up to 20 m long.", r:"The yacht", o:["is too long", "fits"] },
  { id:"acre", v:40, w:14, q:"One farm is 40 acres. Another is 14 hectares.", r:"The bigger farm is the", o:["40 acre one", "14 hectare one"] },
  { id:"speed", v:25, w:80, q:"A motorbike is going at 25 m/s. The speed limit is 80 km/h.", r:"The motorbike is", o:["over the limit", "under the limit"] },
  { id:"screen", v:60, w:140, q:"One TV is 60 inches from corner to corner. Another is 140 cm.", r:"The bigger TV is the", o:["60 inch one", "140 cm one"] },
  { id:"knot", v:40, w:65, q:"The wind at one beach is 40 knots. At another it is 65 km/h.", r:"The stronger wind is", o:["40 knots", "65 km/h"] },
  { id:"gallon", v:20, w:85, q:"One fish tank holds 20 US gallons. Another holds 85 L.", r:"The tank that holds more is the", o:["20 gallon one", "85 L one"] },
  { id:"tyre", v:32, w:250, q:"The sticker on a car says 250 kPa. The gauge on the tyre pump says 32 psi.", r:"The tyre needs", o:["less air", "more air"] }
];
/* past the edge of the graph: a number in tens, hundreds or thousands of what it shows */
const COMPX = [
  { id:"mile", v:240, w:350, m:10, q:"A road trip in the USA is 240 miles. One in Australia is 350 km.", r:"The longer trip is", o:["in the USA", "in Australia"] },
  { id:"knot", v:460, w:800, m:10, q:"One plane flies at 460 knots. Another flies at 800 km/h.", r:"The faster plane flies at", o:["460 knots", "800 km/h"] },
  { id:"kg", v:480, w:1200, m:10, q:"A horse has a mass of 480 kg. A float can carry up to 1200 pounds.", r:"The horse is", o:["over the limit", "under the limit"] },
  { id:"foot", v:38000, w:10000, m:1000, q:"One plane flies at 38 000 feet. Another flies at 10 000 m.", r:"The higher plane is at", o:["38 000 feet", "10 000 m"] },
  { id:"gallon", v:15000, w:50000, m:1000, q:"A pool in the USA holds 15 000 US gallons. A pool in Australia holds 50 000 L.", r:"The pool that holds more is", o:["in the USA", "in Australia"] },
  { id:"speed", v:240, w:800, m:10, q:"One plane flies at 240 m/s. Another flies at 800 km/h.", r:"The faster plane flies at", o:["240 m/s", "800 km/h"] },
  { id:"acre", v:450, w:200, m:10, q:"One farm is 450 acres. Another is 200 hectares.", r:"The bigger farm is the", o:["450 acre one", "200 hectare one"] }
];
const compBy = level => { const L = (level === "spicy" ? COMPX : COMP).filter(z => POOLC[level].some(P => P.id === z.id)), P = prC(level, P => L.some(z => z.id === P.id), "c"); return L.find(z => z.id === P.id); };
function cgComp(level){
  const z = compBy(level), P = pairOf(z.id), k = kC(P), y = r6(k * z.v), m = z.m || 1, tol = P.gy[1] / 2 * m, A = y > z.w, o = A ? z.o : [z.o[1], z.o[0]], base = r6(z.v / m);
  return withS(FORMQ({ cat:"cg-comp", key:"co" + z.id, calc:m > 1, q:nbC(z.q), pic:readPic(P), pic2:() => picV(plC(P), [lnC(k), rdC([base, r6(k * base)], false)], "The graph, with the reading drawn on it"), why:() => `${z.m ? `Read ${uvC(P.a, base)}: ${cvU(P, P.b, r6(k * base))}. So ` : ""}${uvC(P.a, z.v)} is ${m > 1 ? `${abC(P)}${uvC(P.b, r6(cvN(P, r6(k * base)) * m))}` : cvU(P, P.b, y)}. That is ${A ? "more" : "less"} than ${uvC(P.b, z.w)}.` },
    [rowNum(`${uvC(P.a, z.v)} is ${abC(P)}`.trim(), y, { w:wdC(y), tol, unit:P.b.s || P.b.n, al:`${plainT(uvC(P.a, z.v))} in ${P.b.n}`, slips:slipR(y, tol, [[z.v / k, `That starts on the wrong axis. ${vs(z.v)} is a number of ${P.a.n}.`], [m === 1 ? ones(y, P.gy) : null, sqW(P.b, P.gy[1])], [m > 1 ? k * base : null, `That is for ${uvC(P.a, base)}. ${vs(z.v)} is ${vs(m)} times as much.`]]) }), rowPick(z.r, [[o[0]], [o[1], `Compare them in the same unit: is ${cv(P, y)} more than ${vs(z.w)}?`]])]), {});
}

/* ---------- spot the mistake ---------- */
function cgMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["short", "add", "sq"], mild:["sq", "axis", "one", "add"], medium:["back", "temp", "zero", "one"], spicy:["worth", "neg", "zero", "temp", "back"] }[level]), Z = (q, L, r, w, y, o) => MISV("cg-mis", W0, q, L, r, w, y, o);
  if(W0 === "short") return Z(`${who} is changing 12 inches to centimetres.`, ["A centimetre is shorter than an inch", "So there will be fewer than 12 centimetres"], "The first line is right. But shorter ones mean that you need more of them", [["An inch is shorter than a centimetre", "2 inches is about 5 cm. Which one do you need fewer of?"], ["It has to be exactly 12 centimetres", "That is only true if they are the same length."], ["Nothing", "Would 12 centimetres reach as far as 12 inches?"]], () => `2 inches is about 5 cm, so 12 inches is about 30 cm. The smaller the unit, the more of them you need.`);
  if(W0 === "add"){ const [a, b, x, u, w] = pick(level === "sweet" ? [[2, 5, 20, "inches", "cm"], [2, 5, 16, "inches", "cm"]] : [[5, 8, 50, "miles", "km"], [5, 11, 40, "kg", "pounds"]]); return Z(`${a} ${u} is about ${b} ${w}. ${who} works out ${x} ${u}.`, [`${b} is ${b - a} more than ${a}`, `So ${x} ${u} is about ${x + b - a} ${w}`], "The fact has to be multiplied, not added to", [[`It should be ${x - b + a} ${w}`, `${a} ${u} is about ${b} ${w}, so the second number is bigger.`], [`${b} isn’t ${b - a} more than ${a}`, "It is. But does that stay the same?"], ["Nothing", `0 ${u} would be ${b - a} ${w}. Does that make sense?`]], () => `${x} is ${NW(`${a} × ${x / a}`)}, so it is about ${NW(`${b} × ${x / a} = ${b * x / a}`)} ${w}. Adding ${b - a} would mean that 0 ${u} is ${b - a} ${w}.`); }
  if(W0 === "sq"){ const P = pairOf(pick(level === "sweet" ? ["inch", "hand"] : ["mile", "kg"])), v = { inch:14, hand:17, mile:30, kg:20 }[P.id], y = r6(kC(P) * v), [M, m] = P.gy, n = Math.floor(y / M + 1e-9) * M, q = Math.round((y - n) / m), U = P.b.s || P.b.n; return Z(`${who} reads ${uvC(P.a, v)} from the graph.`, [`The point is ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, `So it is ${n + q} ${U}`], `Each small square is ${m} ${U}, not 1`, [[`The point isn’t ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, "Count them: it is. How much is each one worth?"], ["It should start on the other axis", `${v} is a number of ${P.a.n}, so it starts along the bottom.`], ["Nothing", `How many small squares are there from ${n} to ${n + M}?`]], () => `${M / m} small squares make ${M}, so each one is ${m}. ${NW(`${n} + ${q === 1 ? m : `${q} × ${m}`} = ${n + q * m}`)}, so it is ${P.ex ? "" : "about "}${n + q * m} ${U}.`, { pic:picV(plC(P), [lnC(kC(P)), rdC([v, y], false)], "The graph, with the reading drawn on it") }); }
  if(W0 === "axis"){ const P = pairOf(pick(["mile", "kg"])), w = P.id === "mile" ? 40 : 33, x = r6(w / kC(P)), y = Math.round(w * kC(P)); return Z(`A sign says ${uvC(P.b, w)}. ${who} wants it in ${P.a.n}.`, [`Start at ${w} along the bottom`, "Go up to the line, then across", `It is about ${y} ${P.a.n}`], `${w} is a number of ${P.b.n}, so start up the side`, [["Go down to the line, not up", "The line is above the bottom axis."], [`It should be ${NW(`${w} × 2 = ${w * 2}`)} ${P.a.n}`, "Where does the 2 come from?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should there be more ${P.a.n}, or fewer?`]], () => `Start at ${w} up the side, go across to the line, then down: about ${vs(x)} ${P.a.n}. One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}, so there are fewer of them.`); }
  if(W0 === "one"){ const P = prC(level, P => !P.ex, "m"); return Z(`${who} knows one fact: ${factC(P)}.`, ["A line needs two points", "I only have one, so I can’t draw the graph"], `There is another point: 0 ${P.a.n} is 0 ${P.b.n}`, [["A line only needs one point", "Many lines go through one point."], ["A conversion graph needs at least five points", "Two points are enough for a straight line. More are a good check."], ["Nothing", `What is 0 ${P.a.n} in ${P.b.n}?`]], () => `The line goes from ${PTH([0, 0])} through ${PTH(P.f)}. It helps to use a point further along: ${uvC(P.a, XC(P))} is about ${uvC(P.b, r6(kC(P) * XC(P)))}.`); }
  if(W0 === "back"){ const [P, w] = pick([["mile", 80], ["kg", 44], ["speed", 90], ["gallon", 76]].map(z => [pairOf(z[0]), z[1]])), k = kC(P), x = r6(w / k); return Z(`${vrH(DIRV(k))} changes ${P.a.n} (${X_}) to ${P.b.n} (${Y_}). ${who} changes ${uvC(P.b, w)} to ${P.a.n}.`, [NW(`${w} × ${vs(k)} = ${vs(r6(w * k))}`), `So it is ${abC(P)}${vs(r6(w * k))} ${P.a.n}`], `${w} is ${Y_}, not ${X_}, so divide by ${vs(k)}`, [[`It should be ${NW(`${w} + ${vs(k)}`)}`, "The equation multiplies. Going back undoes that."], [`${NW(`${w} × ${vs(k)}`)} isn’t ${vs(r6(w * k))}`, "It is. But is it the right thing to do?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should the number get bigger, or smaller?`]], () => `${EQ0(`${w} = ${vs(k)}${X_}`)}, so ${EQ0(`${X_} = ${w} ÷ ${vs(k)} = ${vs(x)}`)}. It is ${abC(P)}${uvC(P.a, x)}.`); }
  if(W0 === "temp"){ const v = pick([10, 15, 20]), y = r6(32 + 1.8 * v); return Z(`${uvC(UU.C, v)} is ${uvC(UU.F, y)}. ${who} works out ${uvC(UU.C, 2 * v)}.`, [`${2 * v} is twice ${v}`, NW(`2 × ${y} = ${2 * y}`), `So ${uvC(UU.C, 2 * v)} is ${uvC(UU.F, 2 * y)}`], `Doubling only works if the graph starts at (0, 0). ${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}`, [[`It should be ${NW(`${y} + ${v} = ${y + v}`)}`, "One degree Celsius isn’t the same step as one degree Fahrenheit."], ["The graph isn’t a straight line", "It is: every 5 °C more is another 9 °F."], ["Nothing", `Then 0 °C would be 0 °F. Is it?`]], () => `Every 5 °C more is another 9 °F. From ${v} to ${2 * v} is ${wordN(v / 5)} lots of 5, so add ${NW(`${v / 5} × 9 = ${v / 5 * 9}`)}: ${NW(`${y} + ${v / 5 * 9} = ${r6(32 + 3.6 * v)}`)}. It is ${uvC(UU.F, r6(32 + 3.6 * v))}.`); }
  if(W0 === "zero") return Z(`${uvC(UU.C, 20)} is ${uvC(UU.F, 68)}. ${who} draws the graph.`, [`One point is ${PTH([20, 68])}`, `Every conversion graph starts at ${PTH([0, 0])}`, "Join them with a straight line"], `${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}, so this one starts at 32`, [["The graph should be a curve", "Every 5 °C more is another 9 °F, so it is a straight line."], [`The point should be ${PTH([68, 20])}`, "That is right only if °F go along the bottom."], ["Nothing", "Water freezes at 0 °C. What is that in °F?"]], () => `The line goes through ${PTH([0, 32])} and ${PTH([20, 68])}. A conversion graph starts at ${PTH([0, 0])} only when 0 of one unit is 0 of the other.`);
  if(W0 === "worth") return Z("On one day, 100 Australian dollars bought 9000 Japanese yen, or 60 euros.", ["9000 is much more than 60", "So one yen is worth more than one euro"], "You get more yen for the same money, so each yen is worth less", [["9000 isn’t more than 60", "It is. What does that say about one yen?"], ["One yen and one euro are worth the same", "Then you would get the same number of each."], ["Nothing", "Which would you rather have: 1 yen or 1 euro?"]], () => `One Australian dollar buys 90 yen, but only 0.6 of a euro. The more you get for a dollar, the less each one is worth.`);
  return Z(`On a graph with inches along the bottom and centimetres up the side, the gradient is 2.5. ${who} swaps the axes.`, ["The axes go the other way round", "So the gradient is −2.5"], "The gradient is the reciprocal, 0.4: more centimetres is still more inches", [["The gradient is still 2.5", "One step across is now 1 cm. Is that 2.5 inches?"], ["The gradient is 0", "Then every length would be 0 inches."], ["Nothing", "A negative gradient means that one goes down as the other goes up."]], () => `Now one step across is 1 cm, and that is ${NW("1 ÷ 2.5 = 0.4")} of an inch. The line still goes up.`);
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed: Sweet, two kinds and a story for each; Mild, some
   are neither; Medium, no story to help, and the reason; Spicy, near
   misses, sentences that don't say enough, jobs that change part way, and
   any multiplier.
   ===================================================================== */
const PLANS_Q = {}, MIXPAT = {};
if(typeof kdDouble === "function") PLANS_Q.kd = {
  sweet:[kdDouble, kdTable, kdSort, kdGraph, kdSay, kdDouble, kdConst, kdRead, kdWords, kdMis],
  mild:[kdDouble, kdTable, kdSort, kdRead, kdSay, kdGraph, kdConst, kdWords, kdOdd, kdMis],
  medium:[kdTable, kdSort, kdRead, kdConst, kdTF, kdGraph, kdDouble, kdWords, kdOdd, kdMis],
  spicy:[kdTable, kdRead, kdTF, kdDouble, kdSort, kdSay, kdWords, kdOdd, kdRead, kdMis]
};
if(typeof fkK === "function") PLANS_Q.fk = {
  sweet:[fkK, fkUse, fkTab, fkGraph, fkK, fkEq, fkUse, fkTwo, fkBack, fkMis],
  mild:[fkK, fkAbs, fkTab, fkEq, fkBack, fkGraph, fkFact, fkUse, fkMake, fkMis],
  medium:[fkAbs, fkBack, fkEq, fkMake, fkRule, fkTab, fkFact, fkGraph, fkTwo, fkMis],
  spicy:[fkAbs, fkFact, fkRule, fkEq, fkBack, fkMake, fkTab, fkLeave, fkGraph, fkMis]
};
/* conversion graphs. Sweet: units you know, and what a small square is worth. Mild: draw it, choose its scale, go past its edge. Medium:
   both ways at once, the equation, a graph that doesn't start at zero. Spicy: two steps, and not every line is a direct variation */
if(typeof cgRead === "function") PLANS_Q.cg = {
  sweet:[cgMore, cgLine, cgScale, cgRead, cgBack, cgDraw, cgRead, cgEdge, cgComp, cgMis],
  mild:[cgMore, cgRead, cgDraw, cgBack, cgFit, cgEdge, cgEq, cgCur, cgComp, cgMis],
  medium:[cgBoth, cgDraw, cgEdge, cgZero, cgEq, cgTwo, cgTemp, cgSwap, cgComp, cgMis],
  spicy:[cgBoth, cgDrawEq, cgEdge, cgDrawT, cgChain, cgFee, cgEq, cgSort, cgComp, cgMis]
};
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__VRQ_DEBUG__) console.error(e); } } return last; };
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
  "kd-double":"Double one: what happens to the other?", "kd-table":"Test a table", "kd-sort":"Sort the stories", "kd-graph":"Which graph shows the story?", "kd-read":"Direct or inverse, from a graph", "kd-const":"What stays the same, and what it means", "kd-say":"Say it in words", "kd-words":"From words to an equation", "kd-odd":"The value that doesn’t fit", "kd-true":"True or false?", "kd-mis":"Spot the mistake (which kind?)",
  "fk-k":"Find k from a story", "fk-use":"Use one pair to find another", "fk-back":"Work backwards", "fk-abs":"Find k, with x and y", "fk-eq":"Write the equation", "fk-tab":"Finish the table", "fk-graph":"Find k from a graph", "fk-fact":"Multiply x: what happens to y?", "fk-two":"Two graphs, two values of k", "fk-make":"Make the graph", "fk-rule":"A rule given in words", "fk-left":"A job that changes part way", "fk-mis":"Spot the mistake (finding k)",
  "cg-more":"More, or fewer?", "cg-line":"Which line shows the fact?", "cg-scale":"What is a small square worth?", "cg-read":"Read the graph", "cg-back":"Read it back the other way", "cg-draw":"Draw the line", "cg-fit":"Choose a scale", "cg-edge":"Past the edge of the graph", "cg-eq":"Write the equation", "cg-swap":"Swap the axes", "cg-cur":"Currency", "cg-chain":"Two currencies, one graph", "cg-lin":"Linear, but is it direct?", "cg-comp":"Compare two amounts", "cg-mis":"Spot the mistake (conversion graphs)"
};
const DESC = {
  kd:{ sweet:"Two kinds only. Double one amount and see what happens to the other. The teaching tool’s board is beside some questions.",
    mild:"Some are neither: a taxi with a start fee, a candle burning down. Test every pair before you decide.",
    medium:"Tables with no story, graphs that go down but aren’t inverse, and what the number means. The steps on request.",
    spicy:"Near misses: the first two pairs fit and the third doesn’t, and sentences that don’t say enough. The steps come only after you check." },
  fk:{ sweet:"One pair of values gives you k. Then use it. The teaching tool’s board is beside some questions.",
    mild:"Both kinds mixed, tables to finish, and the equation from one pair of values.",
    medium:"Work backwards, read k from a graph, and make the graph yourself. The steps on request.",
    spicy:"Change by any multiplier, values of k that are fractions, and a job that changes part way through. The steps come only after you check." },
  cg:{ sweet:"Units you know: cups, inches, tablespoons. What a small square is worth, reading the graph both ways, and one line to draw.",
    mild:"Miles, pounds, acres and money. Draw the graph from one fact, choose a scale, and go past its edge.",
    medium:"Read both ways at once, write the equation, compare two currencies, and meet a graph that doesn’t start at zero.",
    spicy:"From one currency to another through the graph, back from past the edge, a graph from y = kx with a fraction, and an exchange office with a fee." }
};
const SUB = { kd:"Ten questions on one idea: what stays the same?", fk:"Ten questions on solving problems with direct and inverse variation: find k, then use it.", cg:"Ten questions on conversion graphs: read them both ways, draw them, and know when doubling works." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.variationQuiz.calc";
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
    tool:CFG.tool, topic:"ratios-rates", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__VRQ__ = { readRoot, readV, sameV, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
