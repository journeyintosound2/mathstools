/* =====================================================================
   RATIOS AND RATES — STUDENT QUIZZES (2026-12-28)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/ratios-quiz/parts/*.js, the card, the marking and the page
   of the linear family (tools/linear-quiz/parts), and the engines of the
   teaching tools How Many Times as Much? (ENG.hm) and What Is One Box
   Worth? (ENG.wb), cut and wrapped by engines.py. Fix an engine in its
   tool (or in tools/relate), then re-run tools/ratios-quiz/build.py.

   Six pages, one engine (window.RRQ.scope): Comparing and Simplifying
   Ratios (cs), Ratio Problems (rp), which is the Stacked Bar Model quiz
   grown at its own address (past results stay with it), Rates and Their
   Units (ru), Best Buys, Speed and Other Rates (br), Distance–Time Graphs
   (dt), from Can You Stack Them? (ENG.cy) and Is It Worth It? (ENG.iw),
   and Mixed (mix). Each runs Sweet to Spicy, ten questions.
   Stage 4: MA4-RAT-C-01.

   Some answers are MADE: boxes are coloured, an amount is dragged to the
   boxes it goes with, a trip is drawn by dragging its points, every ratio
   that fits is chosen, or a total is made up that works. Any right answer is right: the answer is tested, never
   compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   No cross-multiplying. The calculator is the site's MMT-100AU, there from
   Medium, and only on the few questions that need it.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, dragged
   or chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"cs", tool:"comparing-and-simplifying-ratios-student-quiz", title:"Comparing and Simplifying Ratios", short:"Ratios", mastery:"comparing-and-simplifying-ratios" }, window.RRQ || {});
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
  /* an amount that hasn’t been put anywhere is in the question already: here it can’t be dragged, so it isn’t drawn */
  if(sp.some(s => s.k === "zn")) sp = sp.filter(s => !/^(zn|chipt?|h\d+_\d+)$/.test(String(s.k)));
  const o = MQ && (MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  if(o.col) out = out.map(s => o.col[s.k] ? Object.assign({}, s, o.col[s.k]) : s);
  return out;
}
/* the tools' page has buttons, menus and boxes that aren't here: they get a stand-in that does nothing */
const STUB = (() => { const f = function(){ return P; }; const P = new Proxy(f, { get:(t, k) => k === Symbol.toPrimitive ? () => "" : k === "value" || k === "textContent" ? "" : k === "querySelectorAll" ? () => [] : P, set:() => true, apply:() => P }); return P; })();
/* what every teaching tool is told before one of its questions is loaded */
const SETQ = { what:false, tem:false, lev:"mix", unit:"mixed", know:"both" };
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
ENG.wb = (function(HOOK){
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
     WHAT IS ONE BOX WORTH?: settings
     ===================================================================== */
  const STORE = "mmt.whatIsOneBoxWorth.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Where does it go?", 2:"Share it", 3:"One part or the difference", 4:"Mixes and changes", 5:"Too many boxes" };
  const SET0 = { tab:1, lev:"mix", unit:"mixed", know:"both", what:true, tem:false };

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


  /* ================= relate/parts.js: fractions, decimals and percentages as pictures (the Fractions, Decimals and Percentages series) =================
     After stage.js, bits.js and steps.js. Not with net.js or poly.js (they have their own askD).
       numbers    a number is { k, … } with its value kept exactly in q = { n, d, v }: FN(3, 4) a fraction as it is written · MN(1, 1, 2) a mixed number (MN(…, true) below zero) · DN("0.45") a decimal · RN("0.1", "6") recurring · PCN("45") a percentage
                  nmH(x) as HTML, nmS(sp, key, x, y, z, o) on the board, nmW its width · decOf(q) its decimal, exact or with a dot over what repeats · readNum(text) reads one that was typed, or says what is wrong
                  partN(8, 3) eighths, pN(3, 8) 3 eighths, an(8) an · lcm, HC (highest common factor), facs (factors), cmpQ(a, b) (−1, 0, 1), mxH(n, d) an improper fraction as a mixed number, fH(n, d) a fraction as it is written (4/6 stays 4/6)
       pictures   fracS a stacked fraction on the board · barP a bar cut into parts, with more cuts (m, mt) or parts joined into groups (g, gt) · rodS lengths laid end to end, and what is left over · nlS a number line, with X(v) · sumS a row such as 3/4 = 15/20, its parts arriving in turn
       questions  askD(q, [[words, reason], …]) the first is right · Yes · mixAdd(add, q) wraps the kit's add: the choices are mixed
       steps      LINE(html, o) a line of working · liveD the last step, Explore (the tool has liveCard and needLive) · liveAt(k) its state while the board shows it · capS words on the board · wholeS "one whole" above a bar · chalB a challenge and its button
       room       roomK(k) the room for the picture on step k; it glides when a card comes or goes · pg(k, id, a, b) how far step id has gone
     ================= */
  const lcm = (a, b) => a / gcd(a, b) * b, HC = (a, b) => gcd(a, b), facs = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; };
  const wN = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
  /* the names of the parts: 3 quarters, 1 tenth, 5 twenty-firsts */
  const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"], TENS = ["", "", "twent", "thirt", "fort", "fift", "sixt", "sevent", "eight", "ninet"];
  const partW = d => d === 2 ? "half" : d === 4 ? "quarter" : d === 100 ? "hundredth" : d === 1000 ? "thousandth" : d === 10000 ? "ten-thousandth" : d < 20 ? ORD[d] : d < 100 ? TENS[Math.floor(d / 10)] + (d % 10 ? `y-${ORD[d % 10]}` : "ieth") : `${d}th`;
  const partN = (d, n) => n === 1 ? partW(d) : d === 2 ? "halves" : partW(d) + "s", pN = (n, d) => `${n} ${partN(d, n)}`, an = d => /^(8|11|18|8\d)$/.test(String(d)) ? "an" : "a";
  const cmpQ = (a, b) => Math.sign(a.n * b.d - b.n * a.d), eqQ = (a, b) => cmpQ(a, b) === 0;
  const fH = (n, d) => n < 0 ? `<span class="nw">${MINUS}${FR(vs(-n), vs(d))}</span>` : FR(vs(n), vs(d));
  const mxH = (n, d) => { const a = Math.abs(n), w = Math.floor(a / d), r = a % d, s = n < 0 ? MINUS : ""; return r === 0 ? s + vs(w) : w ? `${s}${vs(w)}${FR(r, d)}` : s + FR(r, d); };

  /* ---------------- numbers, as they are written ---------------- */
  const FN = (n, d) => ({ k:"f", n, d, q:rat(n, d) });
  const MN = (w, n, d, neg) => ({ k:"m", w, n, d, neg:!!neg, q:rat((neg ? -1 : 1) * (w * d + n), d) });
  function DN(s){ s = String(s); const neg = /^[-\u2212]/.test(s), t = s.replace(/^[-\u2212]/, ""), dp = (t.split(".")[1] || "").length, p = Math.pow(10, dp), n = Math.round(+t * p); return { k:"d", s:t, neg, dp, q:rat((neg ? -1 : 1) * n, p) }; }
  /* RN("0.1", "6") is 0.1666… */
  function RN(a, rep, neg){ const dp = (a.split(".")[1] || "").length, p = Math.pow(10, dp), m = Math.pow(10, rep.length) - 1, n = Math.round(+a * p) * m + +rep; return { k:"r", a:/\./.test(a) ? a : a + ".", rep, neg:!!neg, q:rat((neg ? -1 : 1) * n, p * m) }; }
  function PCN(s){ const D = DN(s); return { k:"p", s:D.s, neg:D.neg, q:rat(D.q.n, D.q.d * 100) }; }
  /* the digits that repeat have a dot over the first and the last. In a string that dot is the character U+0307 after its digit;
     dotH makes the HTML (parts.css draws the dot, so it never depends on the font) and dtS the board */
  const DOT = "\u0307", noDot = s => String(s).split(DOT).join(""), dotH = s => String(s).replace(/(\d)\u0307/g, `<span class="rd">$1</span>`);
  function dtS(sp, key, x, y, s, fs, o){
    const t = noDot(s), w = txW(t, fs), x0 = o && o.a === "start" ? x : x - w / 2; sp.push(txS(key, x0, y, t, Object.assign({ fs, a:"start", fix:true, own:true }, o, { a:"start" })));
    let i = 0; for(const ch of String(s)){ if(ch === DOT){ const c = x0 + txW(t.slice(0, i - 1), fs) + txW(t[i - 1], fs) / 2; sp.push(rawS(key + "d" + i, `<circle cx="${f1(c)}" cy="${f1(y - fs * .82)}" r="${f1(fs * .085)}" fill="${(o && o.c) || COL.ink}"/>`, { o:!o || o.o == null ? 1 : o.o, z:!o || o.z == null ? 3 : o.z })); } else i++; }
    return w;
  }
  const dots = r => r.length === 1 ? r + DOT : r[0] + DOT + r.slice(1, -1) + r[r.length - 1] + DOT;
  function nmT(x){ const s = x.neg || x.k === "f" && x.n < 0 ? MINUS : ""; return x.k === "d" ? s + x.s : x.k === "r" ? s + x.a + dots(x.rep) : x.k === "p" ? s + x.s + "%" : x.k === "m" ? `${s}${x.w} ${x.n}/${x.d}` : `${s}${Math.abs(x.n)}/${x.d}`; }
  const nmH = x => x.k === "f" ? fH(x.n, x.d) : x.k === "m" ? `<span class="nw">${x.neg ? MINUS : ""}${x.w}${FR(x.n, x.d)}</span>` : `<span class="nw">${dotH(nmT(x))}</span>`;
  /* the decimal for an exact value: { s, rep } */
  function decOf(q){
    const neg = q.n < 0, a = Math.abs(q.n), w = Math.floor(a / q.d); let r = a % q.d, s = ""; const seen = new Map();
    while(r && !seen.has(r) && s.length < 40){ seen.set(r, s.length); r *= 10; s += Math.floor(r / q.d); r %= q.d; }
    const i = r ? seen.get(r) : null; return { neg, w, s:i == null ? s : s.slice(0, i), rep:i == null ? "" : s.slice(i) };
  }
  const decT = q => { const D = decOf(q); return (D.neg ? MINUS : "") + D.w + (D.s || D.rep ? "." + D.s + (D.rep ? dots(D.rep) : "") : ""); };
  const pctT = q => { const D = decT(rat(q.n * 100, q.d)); return D + "%"; };
  const N_ = t => readNum(t).x;   /* a number from the way it is written */
  /* what someone typed: 3/4, 1 1/2, -0.35, 45%, 0.(3) or 0.3... for recurring */
  function readNum(t){
    let s = String(t).trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/,/g, "."); if(!s) return { err:"Type a number, such as 3/4, 0.35 or 45%." };
    const neg = s[0] === "-"; if(neg) s = s.slice(1).trim(); let m, x = null;
    if(m = /^(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[2] === 0) return { err:"You can’t have 0 on the bottom: you can’t cut a whole into no parts." }; x = FN((neg ? -1 : 1) * +m[1], +m[2]); }
    else if(m = /^(\d{1,3})\s+(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[3] === 0) return { err:"You can’t have 0 on the bottom." }; if(+m[2] >= +m[3]) return { err:"In a mixed number the fraction part is less than 1." }; x = MN(+m[1], +m[2], +m[3], neg); }
    else if(m = /^(\d{1,3}(?:\.\d{1,3})?)\s*%$/.exec(s)) x = PCN((neg ? "-" : "") + m[1]);
    else if(m = /^(\d{1,3})?\.(\d{0,3})\((\d{1,3})\)$/.exec(s)){ if(/^(0+|9+)$/.test(m[3])) return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.${m[2]}`, m[3], neg); }
    else if(m = /^(\d{1,3})?\.(\d)(\2{1,8})\.\.\.?$/.exec(s) || /^(\d{1,3})?\.(\d)()\.\.\.$/.exec(s)){ if(m[2] === "0" || m[2] === "9") return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.`, m[2], neg); }
    else if(/^(\d{1,3}(\.\d{1,4})?|\.\d{1,4})$/.test(s)) x = DN((neg ? "-" : "") + (s[0] === "." ? "0" + s : s));
    return x ? { x } : { err:`I can’t read “${esc(String(t).trim())}”. Type 3/4, 1 1/2, 0.35, 45%, or 0.(3) for a recurring decimal.` };
  }

  /* ---------------- on the board ---------------- */
  /* a stacked fraction with its middle at (x, y). o = { fs, c, o, a:"start" | "middle" } → its box */
  function fracS(sp, key, x, y, n, d, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, N = String(n), D = String(d), w = Math.max(txW(N, fs), txW(D, fs)) + fs * .3, x0 = o.a === "start" ? x : x - w / 2, xm = x0 + w / 2, T = { fs, c, o:op, fix:true, own:true, halo:o.halo === false ? false : undefined, z:o.z == null ? 3 : o.z };
    sp.push(txS(key + "n", xm, y - fs * .28, N, T), txS(key + "d", xm, y + fs * .98, D, T), lnS(key + "l", [x0 + 1, y], [x0 + w - 1, y], c, { sw:Math.max(1.5, fs * .085), o:op, z:T.z }));
    return { x0, x1:x0 + w, y0:y - fs * 1.05, y1:y + fs * 1.05, w };
  }
  const fracW = (n, d, fs) => Math.max(txW(String(n), fs), txW(String(d), fs)) + fs * .3;
  function nmW(x, fs){ const s = x.neg || x.k === "f" && x.n < 0 ? txW(MINUS, fs) : 0; return x.k === "f" ? s + fracW(Math.abs(x.n), x.d, fs * .82) : x.k === "m" ? s + txW(String(x.w), fs) + fs * .06 + fracW(x.n, x.d, fs * .74) : txW(noDot(nmT(x)), fs); }
  /* a number as it is written, middle at (x, y) */
  function nmS(sp, key, x, y, z, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, W = nmW(z, fs), T = { fs, c, o:op, fix:true, own:true, halo:false, z:o.z == null ? 3 : o.z }, neg = z.neg || z.k === "f" && z.n < 0; let x0 = x - W / 2;
    if(z.k === "f" || z.k === "m"){
      if(neg){ sp.push(txS(key + "s", x0, y + fs * .34, MINUS, Object.assign({}, T, { a:"start" }))); x0 += txW(MINUS, fs); }
      if(z.k === "m"){ sp.push(txS(key + "w", x0, y + fs * .34, String(z.w), Object.assign({}, T, { a:"start" }))); x0 += txW(String(z.w), fs) + fs * .06; }
      fracS(sp, key, x0, y, Math.abs(z.n), z.d, { fs:fs * (z.k === "m" ? .74 : .82), c, o:op, a:"start", z:T.z, halo:false });
    } else dtS(sp, key + "t", x, y + fs * .34, nmT(z), fs, { c, o:op, halo:false, z:T.z });
    return { x0:x - W / 2, x1:x + W / 2, w:W };
  }
  /* a bar cut into parts. F = { x, y, w (one whole), h }. o = { n of d shaded, W wholes drawn, c colour, f its pale colour, show how much of the shading is there (0 to 1), cut how much of the cuts,
       m each part cut into m more, mt how far those cuts have come · g parts joined into groups of g, gt how far · thin no heavy lines · hat [from, to, colour] hatched · flat the wholes not marked } */
  function barP(sp, key, F, o){
    const W = o.W || 1, d = o.d, m = o.m || 1, mt = o.mt == null ? 0 : o.mt, g = o.g || 1, gt = o.gt == null ? 0 : o.gt, cut = o.cut == null ? 1 : o.cut, show = o.show == null ? 1 : o.show, c = o.c || COL.start, f = o.f || "#bfdbfe", x1 = F.x + F.w * W, r = Math.min(7, F.h * .16); let s = "";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="#fff"/>`;
    const id = `cp${key}${qKey}${G.card ? "c" : ""}`; s += `<clipPath id="${id}"><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}"/></clipPath><g clip-path="url(#${id})">`;
    const nx = o.n / d * F.w * show; if(nx > .2) s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(nx)}" height="${f1(F.h)}" fill="${f}"/>`;
    if(o.hat){ const [a, b, hc] = o.hat, xa = F.x + a * F.w, xb = F.x + b * F.w; s += `<rect x="${f1(xa)}" y="${f1(F.y)}" width="${f1(xb - xa)}" height="${f1(F.h)}" fill="${hc}" opacity=".16"/>`; for(let x = xa - F.h; x < xb; x += 9) s += `<line x1="${f1(Math.max(x, xa))}" y1="${f1(F.y + F.h - Math.max(0, xa - x))}" x2="${f1(Math.min(x + F.h, xb))}" y2="${f1(F.y + F.h - (Math.min(x + F.h, xb) - x))}" stroke="${hc}" stroke-width="1.6" opacity=".7"/>`; }
    const px = F.w / d; let L = "";
    if(cut > .01) for(let i = 1, fine = px < 3.2 && d % 10 === 0; i < d * W - 1e-9; i++){ if(fine && i % 10) continue; const keep = i % d === 0 || g === 1 || i % g === 0, a = keep ? 1 : 1 - gt; if(a < .02) continue; const x = F.x + i * px, wh = i % d === 0 && !o.flat; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * (wh ? 1 : cut))}" stroke="${wh ? COL.ink : c}" stroke-width="${wh ? 2.6 : px < 9 ? 1 : px < 18 ? 1.4 : 2}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}/>`; }
    if(m > 1 && mt > .01 && px / m >= 3.2){ const pm = px / m; for(let i = 0; i < d * W - 1e-9; i++) for(let j = 1; j < m; j++){ const x = F.x + i * px + j * pm; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * mt)}" stroke="${COL.times}" stroke-width="${pm < 5 ? .7 : pm < 9 ? 1 : 1.5}"${pm < 5 ? ` opacity=".7"` : ""}/>`; } }
    s += L + "</g>";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="none" stroke="${o.ed || COL.line}" stroke-width="2.4"/>`;
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o, keep:o.keep === false ? undefined : { x0:F.x, x1, y0:F.y, y1:F.y + F.h } }));
  }
  /* rods of length r laid along a length T, F = { x, y, s (one unit), h }: whole rods, then what is left over */
  function rodS(sp, key, F, T, r, o){
    o = o || {}; const n = Math.floor(T / r + 1e-9), left = r6(T - n * r), upto = o.t == null ? 1 : o.t, c = o.c || COL.tealD; let s = "", shown = upto * (n + (left > 0 ? 1 : 0));
    for(let i = 0; i < n; i++){ const a = clamp(shown - i, 0, 1); if(a <= 0) break; const x = F.x + i * r * F.s; s += `<rect x="${f1(x + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, r * F.s - 1.6))}" height="${f1(F.h)}" rx="${f1(Math.min(5, F.h * .2, r * F.s * .3))}" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${c}" stroke-width="1.5" opacity="${a.toFixed(2)}"/>`; }
    if(left > 0){ const a = clamp(shown - n, 0, 1), xa = F.x + n * r * F.s, xb = F.x + T * F.s; if(a > 0){ s += `<g opacity="${a.toFixed(2)}"><rect x="${f1(xa + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, xb - xa - 1.6))}" height="${f1(F.h)}" fill="#fee2e2" stroke="${COL.red}" stroke-width="1.5" stroke-dasharray="4 3"/></g>`; } }
    sp.push(rawS(key, s, { z:1, o:o.o == null ? 1 : o.o }));
    const fs = Math.min(G.u * .86, F.h * .62), lab = String(r); if(upto >= 1 && r * F.s > txW(lab, fs) + 5) for(let i = 0; i < n; i++) if(n < 13 || i % 2 === 0) sp.push(txS(key + "n" + i, F.x + (i + .5) * r * F.s, F.y + F.h / 2 + fs * .34, lab, { fs, c:"#115e59", fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    if(left > 0 && upto >= 1 && left * F.s > txW(vs(left), fs) + 3) sp.push(txS(key + "L", F.x + (n * r + left / 2) * F.s, F.y + F.h / 2 + fs * .34, vs(left), { fs, c:COL.red, fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    return { n, left };
  }
  /* a number line. F = { x0, x1, y, a, b }: a and b are the numbers at its ends */
  const nlF = (x0, x1, y, a, b) => ({ x0, x1, y, a, b, X:v => x0 + (v - a) / (b - a) * (x1 - x0), V:x => a + (x - x0) / (x1 - x0) * (b - a) });
  /* o = { big:[values with a number], lab(v), small: a mark every so often } */
  function nlS(sp, key, F, o){
    const u = G.u; let s = `<line x1="${f1(F.x0 - u * .5)}" y1="${f1(F.y)}" x2="${f1(F.x1 + u * .5)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`;
    if(o.small){ const px = o.small / (F.b - F.a) * (F.x1 - F.x0); if(px > 4) for(let i = Math.ceil(F.a / o.small - 1e-6); i * o.small <= F.b + 1e-6; i++){ const x = F.X(i * o.small); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .28)}" x2="${f1(x)}" y2="${f1(F.y + u * .28)}" stroke="${COL.soft}" stroke-width="1.5"/>`; } }
    const B = o.big.filter(v => v >= F.a - 1e-9 && v <= F.b + 1e-9); B.forEach(v => { const x = F.X(v); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .5)}" x2="${f1(x)}" y2="${f1(F.y + u * .5)}" stroke="${COL.line}" stroke-width="2.6"/>`; });
    sp.push(rawS(key, s, { z:0, o:o.o == null ? 1 : o.o, lines:[{ x1:F.x0, y1:F.y, x2:F.x1, y2:F.y }] }));
    B.forEach((v, i) => sp.push(txS(key + "b" + r6(v), F.X(v), F.y + u * 1.6, o.lab ? o.lab(v) : vs(v, 3), { fs:u * .92, c:COL.muted, fix:true, own:true, z:2, o:o.o == null ? 1 : o.o })));
  }
  /* a row of numbers and signs with its middle at x. L = [["f", n, d, colour, from], ["x", number, colour, from], ["t", "=", colour, from], …]; from: when it arrives, on the scale of t */
  function sumS(sp, key, x, y, L, fs, t){
    const ws = L.map(z => z[0] === "f" ? fracW(z[1], z[2], fs) : z[0] === "x" ? nmW(z[1], fs * 1.1) : txW(z[1], fs * 1.05) + (z[1].length < 2 ? fs * .5 : fs * .24)), on = L.map(z => { const f = z[0] === "f" ? z[4] : z[3]; return f == null ? 1 : clamp((t == null ? 9 : t) - f, 0, 1); }), tot = ws.reduce((a, w, i) => a + w * on[i], 0); let cx = x - tot / 2;
    L.forEach((z, i) => { const w = ws[i] * on[i], o = seg(on[i], .35, 1); if(o > 0){ if(z[0] === "f") fracS(sp, key + i, cx + w / 2, y, z[1], z[2], { fs, c:z[3], o }); else if(z[0] === "x") nmS(sp, key + i, cx + w / 2, y, z[1], { fs:fs * 1.1, c:z[2], o }); else sp.push(txS(key + i, cx + w / 2, y + fs * .36, z[1], { fs:fs * 1.05, c:z[2] || COL.ink, fix:true, own:true, o })); } cx += w; });
    return tot;
  }

  /* ---------------- questions: the first choice is the right one, then the wrong ones, each with its reason ---------------- */
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  /* a full stop after a fraction never starts the next line */
  const F1 = `<span class="fr"><span class="fn">[^<]*</span><span class="fd">[^<]*</span></span>`, STOP = new RegExp(`((?:<span class="nw">(?:[^<]|${F1}|<span class="rd">[^<]*</span>)*</span>)|${F1})([.,?;:])`, "g"), noOrph = s => typeof s === "string" ? s.replace(/…\./g, "…").replace(STOP, `<span class="nw">$1$2</span>`) : s;
  function mixAdd(add0, q){
    return (id, t, tip, o) => {
      if(o && o.ask){ const a = o.ask; if(!a.keep) a.opts = shufBy(q, a.opts, id); a.q = noOrph(a.q); Object.keys(a.why || {}).forEach(k => { a.why[k] = noOrph(a.why[k]); }); a.opts = a.opts.map(z => [z[0], noOrph(z[1]), ...z.slice(2)]); }
      if(o && typeof o.say === "string") o.say = noOrph(o.say); if(o && o.w) o.w.forEach(x => { if(typeof x.sent === "string") x.sent = noOrph(x.sent); }); add0(id, t, noOrph(tip), o);
    };
  }
  /* ---------------- the room for the picture on step k: it glides when a card comes or goes, and keeps still while something is dragged ---------------- */
  let LASTR = null; const bxM = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  function roomK(k){
    let b;
    if(G.e >= 1 || k === 0){ const id = [qKey, k, G.W, G.H].join("/"); if(k === S.step && S.drag && LASTR && LASTR.id === id) return LASTR.b; b = boxAt(k); if(k === S.step){ if(!G.wide && LASTR && LASTR.id === id && liveOn()) b.h = Math.min(b.h, LASTR.b.h); LASTR = { id, b }; } }   // on a phone a card that grows doesn't make the picture bounce
    else b = bxM(boxAt(k - 1), boxAt(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7)));
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return b;
  }
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };

  /* ---------------- steps, words on the board and challenges ---------------- */
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const LINE = (h, o) => Object.assign({ h }, o || {});
  const liveAt = k => isS(k, "live") && !G.card ? needLive() : null, capS = (sp, key, x, y, t, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .92, c:COL.muted, fix:true, own:true }, o || {})));
  /* one whole, shown above a bar */
  function wholeS(sp, F, o){ const u = G.u, y = F.y - u * .75, op = o == null ? 1 : o; sp.push(rawS("wh1", `<path d="M${f1(F.x)} ${f1(y - u * .3)}V${f1(y + u * .3)}M${f1(F.x)} ${f1(y)}H${f1(F.x + F.w)}M${f1(F.x + F.w)} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.soft}" stroke-width="1.8" fill="none"/>`, { z:0, o:op })); capS(sp, "wh1t", F.x + F.w / 2, y - u * .5, "one whole", { fs:u * .84, o:op }); }
  const chalB = (L, text, done, go) => `${text ? `<div class="chal${done ? " done" : ""}">${done ? `Done ✓ ${text}` : text}</div>` : ""}<div class="ovBtns">${chip("chal", 1, text ? done ? "Another one" : "Skip this one" : "Give me a challenge", text && done ? " go" : "")}${go || ""}</div>`;


  /* ================= relate/pct.js: a percentage of what? (the Fractions, Decimals and Percentages series) =================
     After stage.js, bits.js, steps.js and parts.js.
       the picture  a bar of an amount (amtF, amtS) with a percentage ruler beside it (rulS). The 100% of the ruler is pinned to the end of the whole; when the whole changes, the ruler stretches
                    amtS(sp, key, F, [[from, to, fill, edge, { dash, hat, o }] …], o) · rulS(sp, key, F, W, o) W is where 100% goes, o = { y, h, max, up, marks:[[percentage, words, colour, how much of it]], dec: decimals on it, with 1 where 100% was, nums the ones to write: when nothing is said, every 10%, 20%, 25% or 50%, whichever fits } · labsS amounts under (or over) a bar, kept apart · eqS a row, made to fit
       amounts      amH(7.5, "$") as HTML, amT on the board · UN the units and how many of the smallest one they hold · sameU(a, ua, b, ub) both in the smaller unit · readAmt("45 min") reads one that was typed
       percentages  pT(37.5) 37.5%, thirds as 33⅓%, others to one decimal place (pX says whether it is exact) · mT(37.5) its decimal, 0.375 · planP(35) the easy percentages it is made from: [[10, 3], [5, 1]]
       questions    askV(q, [words, reason], value, [[words, reason, value] …]) leaves out a wrong choice that is worth the same as the right one or as another; with { u:unit } no half students are offered · holdA a choice that is judged later
     ================= */
  const UN = { s:["t", 1], min:["t", 60], h:["t", 3600], days:["t", 86400], weeks:["t", 604800], mm:["l", 1], cm:["l", 10], m:["l", 1000], km:["l", 1e6], g:["m", 1], kg:["m", 1000], t:["m", 1e6], mL:["v", 1], L:["v", 1000], c:["$", 1], $:["$", 100] };
  const UW = { s:"seconds", min:"minutes", h:"hours", days:"days", weeks:"weeks", mm:"millimetres", cm:"centimetres", m:"metres", km:"kilometres", g:"grams", kg:"kilograms", t:"tonnes", mL:"millilitres", L:"litres", c:"cents", $:"dollars" }, uW = (u, n) => { const w = UW[u] || u; return n === 1 ? w.replace(/s$/, "") : w; };
  const amT = (v, u) => u === "$" ? money(v) : u === "c" ? `${vs(v, 2)}c` : !u ? vs(v, 3) : `${vs(v, 3)}\u00a0${v === 1 && !UN[u] || v === 1 && (u === "days" || u === "weeks") ? u.replace(/s$/, "") : u}`, amH = (v, u) => `<span class="nw">${amT(v, u)}</span>`;
  const amX = (v, u) => isInt(r6(v * (u === "$" ? 100 : 1000)));   // written exactly?
  /* the same with more decimal places: for a small part that will be multiplied */
  const amLT = (v, u) => amX(v, u) ? amT(v, u) : u === "$" ? `$${vs(v, 5)}` : amT(+v.toFixed(5), u).replace(/^[\d.\u202F]+/, vs(v, 5)), amL = (v, u) => `<span class="nw">${amLT(v, u)}</span>`, amXL = v => isInt(r6(v * 1e5));
  function sameU(a, ua, b, ub){ const x = UN[ua], y = UN[ub]; if(ua === ub || !x || !y || x[0] !== y[0]) return { a, b, u:ub, f:1 }; const s = Math.min(x[1], y[1]); return { a:r6(a * x[1] / s), b:r6(b * y[1] / s), u:x[1] < y[1] ? ua : ub, f:Math.max(x[1], y[1]) / s }; }
  /* what someone typed: $45, 45 min, 2 h, 1.2kg, 60c, 24 students */
  function readAmt(t){
    let s = String(t).trim().replace(/[,\s]+(?=\d{3}(\D|$))/g, "").replace(/\s+/g, " "), m; if(!s) return { err:"Type an amount, such as $60, 45 min or 2 h." }; if(/^[-\u2212]/.test(s)) return { err:"Use amounts bigger than 0." };
    if(m = /^\$ ?(\d{1,6}(?:\.\d{1,2})?|\.\d{1,2})$/.exec(s)) return { v:+m[1], u:"$" };
    if(!(m = /^(\d{1,6}(?:\.\d{1,3})?|\.\d{1,3}) ?([a-zA-Z$]{0,14})$/.exec(s))) return { err:`I can’t read “${esc(s)}”. Type a number and its unit, such as $60, 45 min or 2 h.` };
    const w = m[2], k = { sec:"s", secs:"s", second:"s", seconds:"s", mins:"min", minute:"min", minutes:"min", hr:"h", hrs:"h", hour:"h", hours:"h", day:"days", week:"weeks", metre:"m", metres:"m", litre:"L", litres:"L", l:"L", ml:"mL", gram:"g", grams:"g", kgs:"kg", cent:"c", cents:"c", dollars:"$", H:"h", KM:"km", Kg:"kg", KG:"kg", CM:"cm", ML:"mL" }[w] || w; return { v:+m[1], u:k };
  }
  /* a percentage, as it is written */
  const TH = { 1:"⅓", 2:"⅔" };
  function pT(p){ if(isInt(r6(p * 1000))) return `${vs(p, 3)}%`; const t = Math.round(p * 3); if(Math.abs(p * 3 - t) < 1e-6) return `${Math.floor(t / 3) ? vs(Math.floor(t / 3)) : ""}${TH[t % 3]}%`; return `${vs(p, 1)}%`; }
  const pX = p => isInt(r6(p * 1000)) || Math.abs(p * 3 - Math.round(p * 3)) < 1e-6, pH = p => `<span class="nw">${pT(p)}</span>`, pE = p => pX(p) ? "=" : "≈", mT = p => vs(p / 100, 4);
  /* the easy percentages one is made from */
  function planP(p){
    if([50, 25, 20, 10, 1].includes(p)) return [[p, 1]]; if(p === 75) return [[25, 3]]; const L = []; let r = p;
    for(const b of [100, 10, 5, 2.5, 1, .5]){ if(b === 2.5 && isInt(r)) continue; const n = Math.floor(r / b + 1e-9); if(n){ L.push([b, n]); r = r6(r - n * b); } } return L;
  }

  /* ---------------- on the board ---------------- */
  const PC_ = { ink:"#6d28d9", pale:"#ede9fe", mid:"#c4b5fd", part:"#93c5fd", whole:"#eff6ff", up:"#fed7aa", down:"#fce7f3", ok:"#bbf7d0" };
  const amtF = (x, s, y, h) => ({ x, s, y, h, X:v => x + v * s, V:px => (px - x) / s });
  /* centres of labels kept apart: L = [[x, width], …] in order, between x0 and x1 */
  function spreadX(L, x0, x1, gap){
    const c = L.map(z => clamp(z[0], x0 + z[1] / 2, x1 - z[1] / 2)); for(let i = 0; i < 60; i++){ let mv = 0; for(let j = 1; j < c.length; j++){ const o = (L[j][1] + L[j - 1][1]) / 2 + gap - (c[j] - c[j - 1]); if(o > .2){ mv = 1; const a = c[j - 1] - o / 2 < x0 + L[j - 1][1] / 2 ? 0 : c[j] + o / 2 > x1 - L[j][1] / 2 ? o : o / 2; c[j - 1] -= a; c[j] += o - a; } } L.forEach((z, j) => { c[j] = clamp(c[j], x0 + z[1] / 2, x1 - z[1] / 2); }); if(!mv) break; }
    return c;
  }
  function amtS(sp, key, F, L, o){
    o = o || {}; let s = ""; const id = `am${key}${qKey}${G.card ? "c" : ""}`;
    L.forEach(([a, b, f, c, z], i) => {
      z = z || {}; const x = F.X(a), w = (b - a) * F.s, op = z.o == null ? 1 : z.o; if(w < .4 || op < .01) return; const r = Math.min(6, F.h * .14, w * .3); s += `<g opacity="${op.toFixed(2)}"><rect x="${f1(x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h)}" rx="${f1(r)}" fill="${f}" stroke="${c}" stroke-width="${z.sw || 2.2}"${z.dash ? ` stroke-dasharray="7 5"` : ""}/>`;
      if(z.hat){ s += `<clipPath id="${id}${i}"><rect x="${f1(x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h)}" rx="${f1(r)}"/></clipPath><g clip-path="url(#${id}${i})">`; for(let q = x - F.h; q < x + w; q += 10) s += `<line x1="${f1(q)}" y1="${f1(F.y + F.h)}" x2="${f1(q + F.h)}" y2="${f1(F.y)}" stroke="${c}" stroke-width="1.3" opacity=".5"/>`; s += "</g>"; }
      s += "</g>";
    });
    /* cuts: [size of a part, from, to, colour, how much of it] */
    (o.cuts || []).forEach(([z, a, b, c, t]) => { if(t < .01 || z * F.s < 2.4) return; for(let v = a + z; v < b - z * .01; v += z) s += `<line x1="${f1(F.X(v))}" y1="${f1(F.y)}" x2="${f1(F.X(v))}" y2="${f1(F.y + F.h * t)}" stroke="${c}" stroke-width="${z * F.s < 7 ? .8 : 1.6}" opacity=".8"/>`; });
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o }));
  }
  /* words in the parts of a bar, all the same size. They are left out when they wouldn't be easy to read (all of them, or with each:true only the ones that don't fit) */
  function inS(sp, key, F, L, o){
    o = o || {}; let fs = o.fs || G.u * 1.15; const min = Math.max(9, G.u * .68), fit = z => (z[1] - z[0]) * F.s * .86 / Math.max(.01, txW(z[2], 1, "ui")); if(o.each) L = L.filter(z => fit(z) >= min); L.forEach(z => { fs = Math.min(fs, fit(z)); }); fs = Math.min(fs, F.h * .5); if(fs < min || !L.length) return false;
    L.forEach(([a, b, t, c, op], i) => { if(op == null || op > .01) sp.push(txS(key + i, F.X((a + b) / 2), F.y + F.h / 2 + fs * .35, t, { fs, c:c || COL.ink, cls:"ui", fix:true, own:true, halo:false, o:op == null ? 1 : op })); }); return true;
  }
  /* amounts beside a bar, with a little line to where each one is. L = [[value, words, colour, how much of it, size] …]; up: above the bar */
  function labsS(sp, key, F, L, o){
    o = o || {}; const u = G.u, up = !!o.up, y0 = up ? F.y : F.y + F.h, d = up ? -1 : 1, A = L.map((z, i) => ({ z, i, x:F.X(z[0]), fs:(z[4] || 1.15) * u })).filter(a => (a.z[3] == null ? 1 : a.z[3]) > .01).sort((a, b) => a.x - b.x || a.i - b.i), rc = G.rc, c = spreadX(A.map(a => [a.x, txW(a.z[1], a.fs, "ui")]), (rc ? rc.x0 : 0) + 2, (rc ? rc.x1 : G.W) - 2, u * .55), far = o.far == null ? 1 : o.far;
    A.forEach((a, j) => { const [, t, col, op] = a.z, q = op == null ? 1 : op; sp.push(rawS(`${key}l${a.i}`, `<path d="M${f1(a.x)} ${f1(y0)}L${f1(a.x)} ${f1(y0 + d * u * .32)}L${f1(c[j])} ${f1(y0 + d * u * .72)}" fill="none" stroke="${col || COL.line}" stroke-width="2"/>`, { z:1, o:q })); capS(sp, `${key}t${a.i}`, c[j], y0 + d * (u * .85 * far) + (up ? 0 : a.fs * .8), t, { c:col || COL.line, fs:a.fs, o:q }); });
  }
  /* the percentage ruler. W: the amount that is 100%. o = { y, h, max the percentage it goes to, up: its numbers are above it, marks, o, band:[from, to, colour] a part of it picked out, pin:[y, y] a line down through the end of the whole, nums } */
  function rulS(sp, key, F, W, o){
    const u = G.u, op = o.o == null ? 1 : o.o, h = o.h || u * .95, y = o.y, mx = o.max || 100, X = p => F.X(W * p / 100), up = o.up !== false, px = W * F.s / 100, col = PC_.ink, id = `ru${key}${qKey}${G.card ? "c" : ""}`; if(op < .01) return;
    let s = `<rect x="${f1(X(0))}" y="${f1(y)}" width="${f1(Math.max(1, X(Math.min(100, mx)) - X(0)))}" height="${f1(h)}" rx="3" fill="${PC_.pale}" stroke="${col}" stroke-width="1.8"/>`; if(mx > 100) s += `<rect x="${f1(X(100))}" y="${f1(y)}" width="${f1(X(mx) - X(100))}" height="${f1(h)}" rx="3" fill="#faf5ff" stroke="${col}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    const st = px * 10 >= 5 ? px >= 7 ? 1 : px * 5 >= 6 ? 5 : 10 : 50; for(let p = st; p < mx - 1e-6; p += st){ const k = p % 50 === 0 ? .82 : p % 10 === 0 ? .56 : p % 5 === 0 ? .4 : .24; s += `<line x1="${f1(X(p))}" y1="${f1(up ? y : y + h)}" x2="${f1(X(p))}" y2="${f1(up ? y + h * k : y + h - h * k)}" stroke="${col}" stroke-width="${p % 10 ? 1 : 1.5}" opacity=".85"/>`; }
    if(o.band && Math.abs(o.band[1] - o.band[0]) > 1e-6){ const [p0, p1, bc] = o.band; s += `<rect x="${f1(X(p0))}" y="${f1(y)}" width="${f1(X(p1) - X(p0))}" height="${f1(h)}" fill="${bc}" opacity=".32"/><rect x="${f1(X(p0))}" y="${f1(y)}" width="${f1(X(p1) - X(p0))}" height="${f1(h)}" fill="none" stroke="${bc}" stroke-width="2.4"/>`; }
    if(o.pin) s += `<line x1="${f1(X(100))}" y1="${f1(o.pin[0])}" x2="${f1(X(100))}" y2="${f1(o.pin[1])}" stroke="${col}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    sp.push(rawS(key, s, { z:o.pin ? 2 : 1, o:op }));
    /* its numbers: the pill for 100% and the marks first, then the easy ones that still have room */
    const fs = u * 1.02, ly = up ? y - u * .5 : y + h + u * 1.28, M = [[100, o.dec ? "1" : "100%", "pin", 1]].concat((o.marks || []).filter(m => m[3] == null || m[3] > .01)).map((m, i) => ({ m, i, w:txW(m[1], fs, "ui") + u * .62 })).sort((a, b) => a.m[0] - b.m[0] || a.i - b.i), rc = G.rc, x0 = (rc ? rc.x0 : 0) + 2, x1 = (rc ? rc.x1 : G.W) - 2, c = spreadX(M.map(a => [X(a.m[0]), a.w]), x0, x1, u * .22), B = M.map((a, j) => [c[j] - a.w / 2, c[j] + a.w / 2]);
    M.forEach((a, j) => { const [p, t, cc, q] = a.m, pin = cc === "pin", k = pin ? "P" : a.i, xx = X(p), oo = op * (q == null ? 1 : q); sp.push(rawS(`${key}m${k}`, `<path d="M${f1(xx)} ${f1(up ? y + h * .5 : y + h * .5)}L${f1(xx)} ${f1(up ? y - u * .1 : y + h + u * .1)}L${f1(c[j])} ${f1(up ? ly + u * .3 : ly - u * .9)}" fill="none" stroke="${pin ? col : cc}" stroke-width="2.4"/><rect x="${f1(c[j] - a.w / 2)}" y="${f1(ly - fs * .98)}" width="${f1(a.w)}" height="${f1(fs * 1.36)}" rx="${f1(fs * .42)}" fill="${pin ? col : "#fff"}" stroke="${pin ? col : cc}" stroke-width="2"/>`, { z:2, o:oo })); sp.push(txS(`${key}n${k}`, c[j], ly, t, { fs, c:pin ? "#fff" : cc, cls:"ui", fix:true, own:true, halo:false, z:3, o:oo })); });
    const every = [10, 20, 25, 50].find(z => px * z >= txW(o.dec ? "0.25" : "150%", fs * .84, "ui") + u * .5) || 100, L = o.nums ? o.nums.slice() : []; if(!o.nums) for(let p = 0; p <= mx + 1e-6; p += every) L.push(p);
    L.forEach(p => { if(p > mx + 1e-6) return; const t = o.dec ? vs(p / 100, 2) : p ? `${p}%` : "0%", w = txW(t, fs * .84, "ui") + u * .5, x = clamp(X(p), x0 + w / 2, x1 - w / 2); if(B.some(b => Math.min(b[1], x + w / 2) - Math.max(b[0], x - w / 2) > 0)) return; B.push([x - w / 2, x + w / 2]); sp.push(txS(`${key}s${p}`, x, ly, t, { fs:fs * .84, c:"#8b5cf6", cls:"ui", fix:true, own:true, z:2, o:op })); });
  }
  /* a row of numbers and signs (as sumS), made smaller when it is too wide */
  function eqS(sp, key, x, y, L, fs, maxW, o){ if(o != null && o < .01) return 0; const g = z => { let w = 0; L.forEach(a => { w += a[0] === "f" ? fracW(a[1], a[2], z) : a[0] === "x" ? nmW(a[1], z * 1.1) : txW(a[1], z * 1.05) + (a[1].length < 2 ? z * .5 : z * .24); }); return w; }, f = Math.min(fs, fs * maxW / Math.max(1, g(fs))), n = sp.length; sumS(sp, key, x, y, L, f, 9); if(o != null && o < 1) for(let i = n; i < sp.length; i++) sp[i].o *= o; return f; }

  /* ---------------- questions ---------------- */
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function wrongs(v, L){ const seen = [v]; return L.filter(z => z && isFinite(z[2]) && !seen.some(x => Math.abs(x - z[2]) < 1e-6 * Math.max(1, Math.abs(x))) && seen.push(z[2])).map(z => [z[0], z[1]]); }
  const askV = (q1, right, v, L, o) => { let W = wrongs(v, L); if(o && o.u && !UN[o.u] && isInt(v)){ const I = wrongs(v, L.filter(z => z && isInt(r6(z[2])))); if(I.length > 1) W = I; } return askD(q1, [right].concat(W), o && o.ms ? { ms:o.ms } : null); };


  /* ================= relate/stack.js: stacked bars for ratios (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js and pct.js. Every box in a picture is the same size; F = amtF(x, s, y, h) from pct.js, s pixels for one unit.
       boxes      boxS(sp, key, F, n, z, C, o) n boxes, each z units wide (n may end in a part of a box), from o.at · boxC the same boxes with every one cut into m, as far as t · boxJ N boxes joined g at a time, as far as t · ghoS an empty place, dashed
                  frmS(sp, key, F, w, k, t, C) frames w units wide laid along a bar k times, numbered (k may end in a part) · brkS a bracket over or under a length, with words
       colours    CB.b blue, .d red, .y yellow, .r cordial, .w water, .g green, .n grey: f its fill, c its edge, i its ink
       the mix    mixC2(f, kind) the colour of a mix that is f of the first one · stripS a strip from all of the second to all of the first, with a pointer for each mix: the same ratio is always the same place, f of the way along
       room       rows(b, H) things one under the other (H: their heights in units of the text) → where each one starts, and last how much they were stretched · foot(sp, b, y, L, o) a row of numbers and signs at the bottom (one row fades into a different one), tS(words, colour) one of them
                  layB(b, names, ends, most, o) room for the names at the left and an amount after each bar → { x, w, s, fs } · nameS, endS put them there
       words      RT(2, 3) 2 : 3 as HTML, RTt for the board · simR([12, 18]) [2, 3] · hcfL the biggest number that goes into all of them · eqR are two ratios the same · askR(q, [[2, 3], reason], [[[3, 2], reason], …], { eq }) a question whose choices are ratios: a wrong one that is written like the right one, or like another, is left out (with eq, also one that is worth the same)
     ================= */
  const CB = { b:{ f:"#93c5fd", c:"#1d4ed8", i:"#1e3a8a" }, d:{ f:"#fca5a5", c:"#b91c1c", i:"#7f1d1d" }, y:{ f:"#fde047", c:"#a16207", i:"#713f12" }, r:{ f:"#fda4af", c:"#be123c", i:"#881337" }, w:{ f:"#bae6fd", c:"#0369a1", i:"#0c4a6e" }, g:{ f:"#bbf7d0", c:"#15803d", i:"#14532d" }, n:{ f:"#f1f5f9", c:"#64748b", i:"#334155" } };
  const hcfL = L => L.reduce((a, v) => gcd(a, v), 0), simR = L => { const g = hcfL(L); return L.map(v => v / g); };
  const eqR = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v * b[0] - a[0] * b[i]) < 1e-6 * Math.max(1, Math.abs(v * b[0])));
  const RTt = (...v) => v.map(x => typeof x === "number" ? vs(x, 3) : x).join(" : "), RT = (...v) => `<span class="nw">${RTt(...v)}</span>`;
  function askR(q1, right, L, o){
    const seen = [RTt(...right[0])], W = L.filter(z => { if(!z) return false; const t = RTt(...z[0]); if(seen.includes(t) || z[0].some(v => typeof v === "number" && v <= 0) || o && o.eq && eqR(z[0], right[0])) return false; seen.push(t); return true; });
    return askD(q1, [[RT(...right[0]), right[1]]].concat(W.map(z => [RT(...z[0]), z[1]])), o && o.ms ? { ms:o.ms } : null);
  }

  /* ---------------- boxes ---------------- */
  const gapOf = px => px > 26 ? 3 : px > 15 ? 2 : px > 8 ? 1.2 : 0;
  function boxP(F, n, z, C, o){
    const px = z * F.s, g = gapOf(px), r = Math.min(6, F.h * .16, px * .2), sw = px > 12 ? 2 : px > 6 ? 1.2 : 0, at = o.at || 0, full = Math.floor(n + 1e-9), rest = n - full, y = F.y; let s = "";
    if(px < 5){ const x = F.X(at), w = n * px; if(w < .4) return ""; s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(F.h)}" rx="${f1(Math.min(5, F.h * .14, w * .3))}" fill="${C.f}" stroke="${C.c}" stroke-width="2"/>`; if(px >= 2.6) for(let i = 1; i < n - 1e-6; i++) s += `<line x1="${f1(x + i * px)}" y1="${f1(y + 1)}" x2="${f1(x + i * px)}" y2="${f1(y + F.h - 1)}" stroke="${C.c}" stroke-width=".7" opacity=".6"/>`; return s; }
    for(let i = 0; i < full; i++) s += `<rect x="${f1(F.X(at + i * z) + g / 2)}" y="${f1(y)}" width="${f1(px - g)}" height="${f1(F.h)}" rx="${f1(r)}" fill="${C.f}" stroke="${C.c}" stroke-width="${sw || 1}"/>`;
    if(rest > 1e-6){ const x = F.X(at + full * z) + g / 2, w = Math.max(1, rest * px - g / 2); s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(px - g)}" height="${f1(F.h)}" rx="${f1(r)}" fill="none" stroke="${C.c}" stroke-width="1.4" stroke-dasharray="4 4" opacity=".55"/><path d="M${f1(x + w)} ${f1(y)}H${f1(x + r)}Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y + r)}V${f1(y + F.h - r)}Q${f1(x)} ${f1(y + F.h)} ${f1(x + r)} ${f1(y + F.h)}H${f1(x + w)}Z" fill="${C.f}" stroke="${C.c}" stroke-width="${sw || 1}"/>`; }
    return s;
  }
  const boxS = (sp, key, F, n, z, C, o) => { o = o || {}; const s = boxP(F, n, z, C, o); if(s && (o.o == null || o.o > .01)) sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o })); };
  /* n boxes of z units, every one cut into m: t from 0 (whole boxes) to 1 (the pieces) */
  function boxC(sp, key, F, n, z, m, t, C, o){
    o = o || {}; if(t <= 0 || m === 1){ boxS(sp, key, F, n, z, C, o); return; } if(t >= 1){ boxS(sp, key, F, n * m, z / m, C, o); return; }
    const a = seg(t, 0, .55), b = seg(t, .55, 1), px = z * F.s / m; let s = `<g opacity="${(1 - b).toFixed(2)}">${boxP(F, n, z, C, o)}</g>`; if(px >= 2) for(let i = 1; i < n * m - 1e-6; i++) if(i % m) s += `<line x1="${f1(F.X((o.at || 0) + i * z / m))}" y1="${f1(F.y - 3)}" x2="${f1(F.X((o.at || 0) + i * z / m))}" y2="${f1(F.y - 3 + (F.h + 6) * a)}" stroke="${COL.times}" stroke-width="${px < 7 ? 1 : 2.2}" opacity="${(1 - b).toFixed(2)}"/>`;
    s += `<g opacity="${b.toFixed(2)}">${boxP(F, n * m, z / m, C, o)}</g>`; sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o }));
  }
  /* N boxes of z units, joined g at a time: t from 0 (all apart) to 1 (joined) */
  function boxJ(sp, key, F, N, z, g, t, C, o){
    o = o || {}; if(t <= 0 || g === 1){ boxS(sp, key, F, N, z, C, o); return; } if(t >= 1){ boxS(sp, key, F, N / g, z * g, C, o); return; }
    const a = seg(t, 0, .4), b = seg(t, .4, 1); let s = `<g opacity="${(1 - b).toFixed(2)}">${boxP(F, N, z, C, o)}</g><g opacity="${b.toFixed(2)}">${boxP(F, N / g, z * g, C, o)}</g>`; if(b < 1) for(let i = 0; i < N / g; i++) s += `<rect x="${f1(F.X((o.at || 0) + i * z * g))}" y="${f1(F.y - 3)}" width="${f1(z * g * F.s)}" height="${f1(F.h + 6)}" rx="5" fill="none" stroke="${COL.times}" stroke-width="2.6" opacity="${(a * (1 - b)).toFixed(2)}"/>`;
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o }));
  }
  /* frames round the boxes that go together (before they are joined) */
  function ringG(sp, key, F, N, g, t, o){ if(t < .01) return; let s = ""; for(let i = 0; i < N / g - 1e-9; i++) s += `<rect x="${f1(F.X(i * g) + .5)}" y="${f1(F.y - 3.5)}" width="${f1(g * F.s - 1)}" height="${f1(F.h + 7)}" rx="6" fill="none" stroke="${COL.times}" stroke-width="2.6"/>`; sp.push(rawS(key, s, { z:2, o:t * (o == null ? 1 : o) })); }
  const ghoS = (sp, key, F, a, b, c, o) => { o = o || {}; if(b - a < 1e-6 || o.o != null && o.o < .01) return; const x = F.X(a), w = (b - a) * F.s; sp.push(rawS(key, `<rect x="${f1(x + 1.5)}" y="${f1(F.y)}" width="${f1(Math.max(1, w - 3))}" height="${f1(F.h)}" rx="${f1(Math.min(6, F.h * .16))}" fill="${o.f || "#fff"}" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/>`, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o })); };
  /* the bar C laid along another bar: k times (it may end in part of one), each one numbered as it lands. t from 0 to 1 */
  function frmS(sp, key, F, w, k, t, C, o){
    o = o || {}; const n = Math.ceil(k - 1e-9), whole = Math.floor(k + 1e-9), end = k * w; let s = "";
    for(let i = 0; i < n; i++){ const a = clamp(t * n - i, 0, 1); if(a <= 0) break; const x = F.X(i * w), e = Math.min((i + 1) * w, end); s += `<g opacity="${a.toFixed(2)}"><rect x="${f1(x + 1.4)}" y="${f1(F.y - 4)}" width="${f1((e - i * w) * F.s - 2.8)}" height="${f1(F.h + 8)}" rx="6" fill="${C.f}" fill-opacity=".34" stroke="${C.c}" stroke-width="2.8"/></g>`; }
    if(s) sp.push(rawS(key, s, { z:2, o:o.o == null ? 1 : o.o }));
    if(o.num === false) return; const lab = i => i < whole ? String(i + 1) : ratT(rat(Math.round((k - whole) * 5040), 5040)), fs = Math.min(G.u * 1.15, F.h * .62); for(let i = 0; i < n; i++){ const a = clamp(t * n - i, 0, 1), wd = (Math.min((i + 1) * w, end) - i * w) * F.s; if(a > .3 && wd > txW(lab(i), fs, "ui") + 4) sp.push(txS(`${key}n${i}`, F.X(i * w) + wd / 2, F.y + F.h / 2 + fs * .35, lab(i), { fs, c:C.i, cls:"ui", fix:true, own:true, z:3, o:a * (o.o == null ? 1 : o.o) })); }
  }
  /* a bracket over (up) or under a length, with words beside it */
  function brkS(sp, key, x0, x1, y, t, o){
    o = o || {}; const u = G.u, d = o.up ? -1 : 1, h = u * .42, c = o.c || COL.line, op = o.o == null ? 1 : o.o, fs = o.fs || u * 1.12; if(op < .01) return; const w = txW(t, fs, "ui"), rc = G.rc, xm = clamp((x0 + x1) / 2, (rc ? rc.x0 : 0) + w / 2 + 2, (rc ? rc.x1 : G.W) - w / 2 - 2);
    sp.push(rawS(key, `<path d="M${f1(x0 + 1)} ${f1(y)}V${f1(y + d * h)}H${f1(x1 - 1)}V${f1(y)}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`, { z:2, o:op })); capS(sp, key + "t", xm, y + d * h + (o.up ? -u * .3 : fs * 1.02), t, { c, fs, o:op, z:3 });
  }

  /* ---------------- where things go ---------------- */
  function rows(b, H, k){ const u = G.u, tot = H.reduce((a, h) => a + h, 0) * u, z = Math.min(1.6, Math.max(.5, b.h / tot)), g = Math.max(0, b.h - tot * z) * (k == null ? .36 : k); let y = b.y + g; return H.map(h => { const t = y; y += h * u * z; return t; }).concat([z]); }
  const foot = (sp, b, y, L, o, key) => eqS(sp, key || `eq${L.map(z => z.slice(0, 3).filter(x => typeof x !== "object").join()).join("|")}/`, b.x + b.w / 2, Math.min(y, b.y + b.h - G.u * 1.3), L, G.u * 1.65, b.w - G.u, o), tS = (t, c) => ["t", t, c || COL.muted];
  /* the names, the bars and the amounts after them */
  function layB(b, names, ends, most, o){
    o = o || {}; const u = G.u; let fs = u * 1.02, lw = Math.max(0, ...names.map(t => txW(t, fs, "ui"))); const cap_ = b.w * (o.cap || .27); if(lw > cap_){ fs = Math.max(u * .66, fs * cap_ / lw); lw = Math.max(0, ...names.map(t => txW(t, fs, "ui"))); }
    const x = b.x + (names.length ? lw + u * .75 : u * .3), room = b.x + b.w - x - u * .3; let s = 1e9; ends.forEach(([n, t]) => { if(n > 0) s = Math.min(s, (room - (t ? txW(t, u * 1.2, "ui") + u * .55 : 0)) / n); }); s = Math.min(s, room / Math.max(1e-6, most)); return { x, s, w:room, fs };
  }
  const nameS = (sp, key, F, t, L, C, o) => capS(sp, key, L.x - G.u * .45, F.y + F.h / 2 + L.fs * .35, t, { a:"end", fs:L.fs, c:C ? C.i : COL.ink, o:o == null ? 1 : o });
  const endS = (sp, key, F, n, t, C, o) => { o = o || {}; const fs = o.fs || G.u * 1.2; capS(sp, key, F.X(n) + G.u * .42, F.y + F.h / 2 + fs * .35, t, { a:"start", fs, c:typeof C === "string" ? C : C ? C.i : COL.ink, o:o.o == null ? 1 : o.o, z:3 }); };

  /* ---------------- the mix ---------------- */
  const MIXS = { paint:[["0", "#fde047"], [".2", "#c6dc3f"], [".35", "#8ecb45"], [".5", "#46b04f"], [".65", "#1f9a78"], [".8", "#2487b8"], ["1", "#2563eb"]], cordial:[["0", "#e0f2fe"], [".1", "#fbdfe5"], [".25", "#fbb6c4"], [".5", "#f47c96"], ["1", "#be123c"]] };
  function mixC2(f, kind){ const L = MIXS[kind || "paint"]; for(let i = 1; i < L.length; i++) if(f <= +L[i][0] + 1e-9) return mixC(L[i - 1][1], L[i][1], (f - +L[i - 1][0]) / (+L[i][0] - +L[i - 1][0])); return L[L.length - 1][1]; }
  /* B = { x, y, w, h }. marks: [[f, words, how much of it, colour, below]]; lo, hi: the words at its ends */
  function stripS(sp, key, B, kind, marks, o){
    o = o || {}; const u = G.u, n = 48, op = o.o == null ? 1 : o.o; if(op < .01) return; let s = ""; for(let i = 0; i < n; i++) s += `<rect x="${f1(B.x + B.w * i / n - (i ? .5 : 0))}" y="${f1(B.y)}" width="${f1(B.w / n + .5)}" height="${f1(B.h)}" fill="${mixC2((i + .5) / n, kind)}"/>`;
    s = `<clipPath id="st${key}${qKey}${G.card ? "c" : ""}"><rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="${f1(Math.min(8, B.h * .4))}"/></clipPath><g clip-path="url(#st${key}${qKey}${G.card ? "c" : ""})">${s}</g><rect x="${f1(B.x)}" y="${f1(B.y)}" width="${f1(B.w)}" height="${f1(B.h)}" rx="${f1(Math.min(8, B.h * .4))}" fill="none" stroke="${COL.line}" stroke-width="1.8"/>`; sp.push(rawS(key, s, { z:0, o:op }));
    const fs = u * 1.02, fe = u * .82; if(o.lo){ const y = B.y + B.h / 2 + fe * .35, wl = txW(o.lo, fe, "ui"), wh = txW(o.hi, fe, "ui"), hit = (x0, x1) => marks.some(m => (m[2] == null || m[2] > .3) && B.x + B.w * m[0] > x0 - u * .5 && B.x + B.w * m[0] < x1 + u * .5); if(!hit(B.x, B.x + wl + u * .6)) capS(sp, key + "lo", B.x + u * .5, y, o.lo, { a:"start", fs:fe, c:o.cl || COL.ink, o:op, halo:false }); if(!hit(B.x + B.w - wh - u * .6, B.x + B.w)) capS(sp, key + "hi", B.x + B.w - u * .5, y, o.hi, { a:"end", fs:fe, c:o.ch || COL.ink, o:op, halo:false }); }
    [0, 1].forEach(dn => {
      const M = marks.map((m, i) => ({ m, i })).filter(a => !!a.m[4] === !!dn && (a.m[2] == null || a.m[2] > .01)).sort((a, c) => a.m[0] - c.m[0] || a.i - c.i), rc = G.rc, c = spreadX(M.map(a => [B.x + B.w * a.m[0], txW(a.m[1], fs, "ui") + u * .7]), (rc ? rc.x0 : 0) + 2, (rc ? rc.x1 : G.W) - 2, u * .25), y0 = dn ? B.y + B.h : B.y, d = dn ? 1 : -1;
      M.forEach((a, j) => { const [f, t, q, col] = a.m, x = B.x + B.w * f, w = txW(t, fs, "ui") + u * .6, oo = op * (q == null ? 1 : q), k = col || COL.ink, yb = y0 + d * u * .75, H = fs * 1.36; sp.push(rawS(`${key}p${a.i}`, `<line x1="${f1(x)}" y1="${f1(B.y - 2)}" x2="${f1(x)}" y2="${f1(B.y + B.h + 2)}" stroke="#fff" stroke-width="5"/><line x1="${f1(x)}" y1="${f1(B.y - 2)}" x2="${f1(x)}" y2="${f1(B.y + B.h + 2)}" stroke="${k}" stroke-width="2.6"/><path d="M${f1(x)} ${f1(y0 + d * 2)}L${f1(c[j])} ${f1(yb)}" stroke="${k}" stroke-width="2.6" fill="none"/><rect x="${f1(c[j] - w / 2)}" y="${f1(dn ? yb : yb - H)}" width="${f1(w)}" height="${f1(H)}" rx="${f1(fs * .42)}" fill="#fff" stroke="${k}" stroke-width="2"/>`, { z:2, o:oo })); sp.push(txS(`${key}t${a.i}`, c[j], (dn ? yb : yb - H) + H * .72, t, { fs, c:k, cls:"ui", fix:true, own:true, halo:false, z:3, o:oo })); });
    });
  }


  /* ================= relate/worth.js: what is one box worth? An amount that goes with some of the boxes (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js, pct.js and stack.js. A place is "all" (every bar), "p0", "p1", "p2" (one bar) or "g0", "g1", "g2" (the gap at the end of that bar, up to the longest one).
       aT, aH     an amount on the board and as HTML (amT, but degrees have no space) · aX is it written exactly? · nP(V, place) how many boxes that is · plL(V) the places there are
       worthS(sp, b, M)  the whole picture. M = { V boxes in each bar, n names, C colours, u unit, text what is on the card, pl where it belongs, at where it is now: a place, "tray" or [x, y], mv:[from, to, t] on its way
                           zones: show every place it could go · hot the one it is over · z one box, t 0 to 1: the amount is shared out to its boxes, t2: every other box gets the same · amt:[how much of each bar’s amount is shown] · tot, gapv the same for the total and the gap · ghost: always show the gap
                           uncut: 1 for bars that aren't cut into boxes yet · join:{ h, t } boxes that are joined h at a time (V is the ratio after that)
                           card: on the opening card · foot: words in the row at the bottom }  → { F the bars, dock(place) where the card sits, zone(place) its box on the screen, tray }
       the parts  chipS a card that can be dragged · braceS a bracket down the right side · overS brackets over a bar with words, kept apart
     ================= */
  const aT = (v, u) => u === "°" ? `${vs(v, 2)}°` : amT(v, u), aH = (v, u) => `<span class="nw">${aT(v, u)}</span>`, aX = (v, u) => u === "°" ? isInt(r6(v * 100)) : amX(v, u), aA = (v, u) => `${aX(v, u) ? "" : "≈ "}${aT(v, u)}`, aAH = (v, u) => `<span class="nw">${aA(v, u)}</span>`;
  const hiV = V => V.indexOf(Math.max(...V)), nP = (V, p) => p === "all" ? sumL(V) : p[0] === "p" ? V[+p[1]] : Math.max(...V) - V[+p[1]], sumL = V => V.reduce((a, v) => a + v, 0);
  const plL = V => ["all"].concat(V.map((v, i) => "p" + i), V.map((v, i) => v < Math.max(...V) ? "g" + i : "").filter(Boolean));
  function chipS(sp, key, x, y, t, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.18, w = txW(t, fs, "ui") + u * (o.grip ? 1.7 : .95), h = fs * 1.55, c = o.c || COL.step, op = o.o == null ? 1 : o.o; if(op < .01) return { w, h };
    let s = ""; if(o.lift) s += `<rect x="${f1(x - w / 2 + 2)}" y="${f1(y - h / 2 + 5)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .32)}" fill="#0f172a" opacity=".16"/>`;
    s += `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .32)}" fill="${o.f || "#fff7ed"}" stroke="${c}" stroke-width="${o.lift || o.grip ? 2.8 : 2.2}"${o.dash ? ` stroke-dasharray="5 4"` : ""}/>`;
    if(o.grip) for(let i = 0; i < 6; i++) s += `<circle cx="${f1(x - w / 2 + u * (.45 + .32 * (i % 2)))}" cy="${f1(y + (Math.floor(i / 2) - 1) * u * .34)}" r="${f1(Math.max(1.2, u * .085))}" fill="${c}"/>`;
    sp.push(rawS(key, s, { z:4, o:op })); sp.push(txS(key + "t", x + (o.grip ? u * .36 : 0), y + fs * .36, t, { fs, c, cls:"ui", fix:true, own:true, halo:false, z:4, o:op })); return { w, h };
  }
  const braceS = (sp, key, x, y0, y1, c, o) => { if(o != null && o < .01) return; const w = G.u * .5; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}H${f1(x + w)}V${f1(y1)}H${f1(x)}M${f1(x + w)} ${f1((y0 + y1) / 2)}h${f1(w * .7)}" fill="none" stroke="${c}" stroke-width="2.3" stroke-linejoin="round"/>`, { z:2, o:o == null ? 1 : o })); };
  /* L = [[from, to, words, colour, how much of it, no words]] */
  function overS(sp, key, F, L, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.12, y = F.y - u * .22, A = L.map((z, i) => ({ z, i })).filter(a => (a.z[4] == null ? 1 : a.z[4]) > .01).sort((a, b) => a.z[0] - b.z[0]), rc = G.rc, x1 = o.x1 || (rc ? rc.x1 : G.W) - 2, c = spreadX(A.map(a => [F.X((a.z[0] + a.z[1]) / 2), a.z[5] || txW(a.z[2], fs, "ui")]), (rc ? rc.x0 : 0) + 2, x1, u * .5);
    A.forEach((a, j) => { const [p, q, t, col, op, chip] = a.z, oo = op == null ? 1 : op, X0 = F.X(p) + 1.5, X1 = F.X(q) - 1.5, h = u * .42, m = (X0 + X1) / 2; sp.push(rawS(`${key}b${a.i}`, `<path d="M${f1(X0)} ${f1(y)}V${f1(y - h)}H${f1(X1)}V${f1(y)}${Math.abs(c[j] - m) > (X1 - X0) / 2 ? `M${f1(m)} ${f1(y - h)}L${f1(c[j])} ${f1(y - h - u * .22)}` : ""}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`, { z:2, o:oo })); if(!chip) capS(sp, `${key}t${a.i}`, c[j], y - h - u * .32, t, { c:col, fs, o:oo, z:3 }); }); return A.reduce((r, a, j) => { r[a.i] = c[j]; return r; }, {});
  }
  function worthS(sp, b, M){
    if(innerHeight < 500 && !M.card) b = Object.assign({}, b, { h:Math.min(b.h, Math.max(240, innerHeight - 30)) });   // a phone held sideways: the card and every place it could go fit on the screen together
    const u = G.u, V = M.V, n = V.length, un = M.u, mx = Math.max(...V), hi = hiV(V), three = n > 2, H = M.card ? [.35].concat(...V.map(() => [three ? 2.2 : 2.8, .7])) : [2.35].concat(...V.map((v, i) => [three ? 2.35 : 3, i < n - 1 ? three ? 2.3 : 2.35 : .55])).concat([2.7]), Y = rows(b, H, .3), z = Y[Y.length - 1], h = (M.card ? three ? 2.2 : 2.8 : three ? 2.35 : 3) * u * z;
    const T = M.text || "", tw = Math.max(txW(M.wide || T, u * 1.18, "ui") + u * 1.7, M.totT ? txW(M.totT, u * 1.18, "ui") + u : 0), room = M.card ? u * .4 : tw + u * 2.3, L = layB({ x:b.x, y:b.y, w:b.w - room, h:b.h }, M.n, [], mx, { cap:.3 }), s = Math.min(L.s, u * (M.card ? 5 : 6.4)), xo = Math.max(0, (L.s - s) * mx) * .36, F = V.map((v, i) => amtF(L.x + xo, s, Y[1 + 2 * i], h)), R = L.x + xo + mx * s, y0 = F[0].y, y1 = F[n - 1].y + h, LN = { x:L.x + xo, fs:L.fs }, bx = R + u * .55, chH = u * 1.18 * 1.55;
    const gapI = p => p[0] === "g" ? +p[1] : -1, zone = p => { if(p === "all") return { x0:R + u * .3, x1:R + room, y0:y0 - u * .4, y1:y1 + u * .4 }; const i = +p[1], g = p[0] === "g"; return { x0:F[i].X(g ? V[i] : 0), x1:F[i].X(g ? mx : V[i]), y0:F[i].y, y1:F[i].y + h }; };
    const dock = p => { if(p === "all") return [bx + u * 1.2 + tw / 2, (y0 + y1) / 2]; const q = zone(p), w = txW(T, u * 1.18, "ui") + u * .95; return [clamp((q.x0 + q.x1) / 2, b.x + w / 2 + 2, b.x + b.w - w / 2 - 2), q.y0 - u * .72 - chH / 2]; }, tray = [b.x + b.w / 2, Y[2 * n + 1] + u * 1.35 * z], put = a => a === "tray" ? tray : typeof a === "string" ? dock(a) : a;
    const pos = M.mv ? lerp2(put(M.mv[0]), put(M.mv[1]), M.mv[2]) : M.at ? put(M.at) : null, settled = M.mv ? M.mv[2] >= .98 && typeof M.mv[1] === "string" ? M.mv[1] : "" : typeof M.at === "string" ? M.at : "", on = settled && settled !== "tray" ? settled : "", ghost = M.zones || M.ghost || gapI(on) >= 0 || M.gapv > 0;
    /* the bars, and the gap at the end of a shorter one */
    V.forEach((v, i) => {
      if(M.join) boxJ(sp, "b" + i, F[i], v * M.join.h, 1 / M.join.h, M.join.h, M.join.t, M.C[i]); else { if(M.uncut > 0) boxS(sp, "uc" + i, F[i], 1, v, CB.n, { o:M.uncut }); boxS(sp, "b" + i, F[i], v, 1, M.C[i], { o:M.uncut ? 1 - M.uncut : 1 }); } nameS(sp, "n" + i, F[i], M.n[i], LN, M.C[i]);
      if(ghost && v < mx && (M.zones || M.ghost || gapI(on) === i || M.gapv > 0 && (M.gi == null || M.gi === i))) for(let j = v; j < mx; j++) ghoS(sp, `h${i}_${j}`, F[i], j, j + 1, COL.step, { f:"#fff7ed", o:M.zones || gapI(on) === i ? 1 : M.ghost ? .7 : M.gapv });
    });
    /* where the card could go */
    if(M.zones){ let q = ""; plL(V).forEach(p => { const Z = zone(p), hot = M.hot === p || M.bad === p, c = M.bad === p ? COL.unk : COL.times; if(p === "all"){ const d = dock("all"), w = tw - u * .4; q += `<path d="M${f1(bx)} ${f1(y0)}h${f1(u * .5)}V${f1(y1)}h${f1(-u * .5)}M${f1(bx + u * .5)} ${f1(d[1])}h${f1(u * .35)}" fill="none" stroke="${c}" stroke-width="${hot ? 3.4 : 2}" ${hot ? "" : `stroke-dasharray="6 5"`}/><rect x="${f1(d[0] - w / 2)}" y="${f1(d[1] - chH / 2)}" width="${f1(w)}" height="${f1(chH)}" rx="${f1(chH * .3)}" fill="${hot ? "#ede9fe" : "#fff"}" stroke="${c}" stroke-width="${hot ? 3 : 1.8}" ${hot ? "" : `stroke-dasharray="5 4"`}/>`; } else q += `<rect x="${f1(Z.x0 - 1)}" y="${f1(Z.y0 - 4)}" width="${f1(Z.x1 - Z.x0 + 2)}" height="${f1(Z.y1 - Z.y0 + 8)}" rx="8" fill="${hot ? c : "none"}" fill-opacity=".14" stroke="${c}" stroke-width="${hot ? 3.4 : 2}" ${hot ? "" : `stroke-dasharray="6 5"`}/>`; }); sp.push(rawS("zn", q, { z:2, o:M.zones })); }
    /* what one box is worth */
    const t = M.t || 0, t2 = M.t2 || 0, val = M.z == null ? "" : un === "$" ? aT(M.z, "$") : vs(M.z, 2), fv = Math.min(u * 1.15, s * .84 / Math.max(.01, txW(val, 1, "ui")), h * .46), fits = val && fv >= Math.max(9, u * .56); if(fits && !M.card){
      const P = M.pl, from = P ? dock(P) : tray, cv = []; V.forEach((v, i) => { for(let j = 0; j < (gapI(P || "") === i ? mx : v); j++) cv.push([i, j, P === "all" || P === "p" + i || gapI(P || "") === i && j >= v]); }); const N = cv.filter(q => q[2]).length; let c = 0;
      cv.forEach(([i, j, q]) => { const k = q ? c++ : 0, e = q ? ease(seg(t, k * .4 / N, .58 + k * .4 / N)) : t2, to = [F[i].X(j + .5), F[i].y + h / 2], a = q ? lerp2(from, to, e) : to, o = q ? seg(t, k * .4 / N, .12 + k * .4 / N) : t2; if(o > .01) sp.push(txS(`v${i}_${j}`, a[0], a[1] + fv * .35, val, { fs:fv, c:j >= V[i] ? COL.step : M.C[i].i, cls:"ui", fix:true, own:true, halo:e < .98, z:q && e < .98 ? 5 : 3, o })); });
    }
    /* amounts over the bars, the total at the side */
    if(!M.card){
      V.forEach((v, i) => { const Q = [], g = gapI(on) === i || M.gapv > 0 && v < mx && (M.gi == null || M.gi === i); if(on === "p" + i) Q.push([0, v, T, COL.step, 1, txW(T, u * 1.18, "ui") + u * .95]); else if(M.amt && M.amt[i] > .01) Q.push([0, v, M.at_ ? M.at_[i] : aA(v * M.z, un), M.C[i].c, M.amt[i]]); if(g) Q.push(gapI(on) === i ? [v, mx, T, COL.step, 1, txW(T, u * 1.18, "ui") + u * .95] : [v, mx, aA((mx - v) * M.z, un), COL.step, M.gapv]); if(Q.length){ const w = overS(sp, "o" + i, F[i], Q, { x1:R + room - u * .4 }); Q.forEach((q, j) => { if(q[5]) M.cx = [w[j], F[i].y - u * .72 - chH / 2]; }); } });
      if(on === "all") braceS(sp, "br", bx, y0, y1, COL.step); else if(M.tot > .01){ braceS(sp, "br", bx, y0, y1, COL.line, M.tot); capS(sp, "brt", bx + u * 1.1, (y0 + y1) / 2 + u * .42, M.totT, { a:"start", fs:u * 1.18, c:COL.line, o:M.tot, z:3 }); }
    }
    /* the card with the amount on it */
    let cp = null; if(pos && !M.card){ cp = on && on !== "all" && M.cx ? M.cx : pos; chipS(sp, "chip", cp[0], cp[1], T, { grip:M.grip, lift:M.lift, c:M.bad ? COL.unk : COL.step, f:M.bad ? "#fdf2f8" : "#fff7ed" }); }
    if(M.foot && M.foot.length) foot(sp, b, Y[2 * n + 1] + u * 1.2, M.foot, M.footO);
    return { F, dock, zone, tray, h, at:cp, s, places:plL(V), chW:tw, chH, fits, Y, R };
  }
  /* the place a card let go at p belongs to: the one it is over, or a very near one */
  function placeAt(W, p){ const d = W.places.map(q => { const Z = W.zone(q), dx = Math.max(Z.x0 - p[0], 0, p[0] - Z.x1), dy = Math.max(Z.y0 - p[1], 0, p[1] - Z.y1); return [q, Math.hypot(dx, dy)]; }).sort((a, b) => a[1] - b[1])[0]; return d && d[1] <= Math.max(14, G.u * 1.1) ? d[0] : ""; }


  /* ================= relate/dnl.js: a double number line (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js and pct.js. ONE line with two scales on it (Jeff, 28 Dec): one amount is written above the line and the other one below it, with their zeros together. A place on it is f, from 0 at the zeros to 1 at the last mark, and a pair of amounts is always at the same f, so a pair is one mark right across the line.
       dnlF(b, names, o)   where it goes: { x0, x1, y (the line), yT, yB (the same as y), fs, X(f), f(px) }, with room at the left for the names; o.top, o.bot how much room is kept above and below the line (in units of the text)
       dnlS(sp, key, D, o) the line: o = { t, b: the marks above and below, [[f, words, colour, how much of it, pill]] · names · tie:[[f, colour, how much]] a mark right across the line in that colour · o }. The zeros and the pills always show; other words are left out if they would run into something
       jmpS(sp, key, D, f0, f1, words, o)  the same jump above and below, as far as o.t; o.only "t" (above) or "b" (below); D.pt and D.pb push them further out when something else is written there
       lineS, sideS        the parts: the bare line with its arrow, and one side of it (half marks and words)
     ================= */
  const DLN = { a:1.42, b:2.1, k:.95, s:.42 };   // how far from the line: the words above it (their foot), the words below it, half a mark, half a small mark
  const lnU = () => G.lu || G.u;   // the size of the words on the line: dnlF makes them bigger when there is room
  function dnlF(b, names, o){
    o = o || {}; const tb = (o.top == null ? 4.4 : o.top) + (o.bot == null ? 4.6 : o.bot), u = G.lu = G.u * clamp(Math.min(b.w / (G.u * 31), b.h / (G.u * (tb + 1))), 1, 1.32); let fs = u * 1.02, lw = Math.max(...names.map(t => txW(t, fs, "ui"))); const c = b.w * .26; if(lw > c){ fs = Math.max(u * .68, fs * c / lw); lw = Math.max(...names.map(t => txW(t, fs, "ui"))); }
    const x0 = b.x + lw + u * 1.95, x1 = b.x + b.w - u * (o.r == null ? 2.2 : o.r), T = (o.top == null ? 4.4 : o.top) * u, B = (o.bot == null ? 4.6 : o.bot) * u, y = b.y + T + Math.max(0, b.h - T - B) * .42; return { x0, x1, y, yT:y, yB:y, fs, X:f => x0 + (x1 - x0) * f, f:px => (px - x0) / (x1 - x0) };
  }
  function lineS(sp, key, x0, x1, y, o){
    const u = lnU(), e = u * 1.35; sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(y)}H${f1(x1 + e)}M${f1(x1 + e - u * .5)} ${f1(y - u * .36)}l${f1(u * .55)} ${f1(u * .36)}l${f1(-u * .55)} ${f1(u * .36)}" fill="none" stroke="${COL.line}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`, { z:1, o:o == null ? 1 : o }));
  }
  /* one side of a line: d −1 above it, 1 below it. M = [[px, words, colour, how much of it, key]]: a key (or 0 for the zero) makes it a big mark whose words always show, in a box if it has a name. o = { o, at how far from the line the words are, nk no marks } */
  function sideS(sp, key, y, d, M, o){
    o = o || {}; const u = lnU(), op = o.o == null ? 1 : o.o; if(op < .01) return; const L = M.filter(m => m[3] == null || m[3] > .01), rc = G.rc, fs = u * 1.08, ly = y + u * (o.at == null ? d < 0 ? -DLN.a : DLN.b : o.at);
    if(!o.nk){ let s = ""; L.forEach(m => { const big = m[4] || m[4] === 0; s += `<line x1="${f1(m[0])}" y1="${f1(y)}" x2="${f1(m[0])}" y2="${f1(y + d * u * (big ? DLN.k : DLN.s))}" stroke="${big ? COL.line : COL.muted}" stroke-width="${big ? 3.8 : 2.2}" stroke-linecap="round" opacity="${(m[3] == null ? 1 : m[3]).toFixed(2)}"/>`; }); sp.push(rawS(key, s, { z:1, o:op })); }
    const lo = (rc ? rc.x0 : 0) + 2, hi = (rc ? rc.x1 : G.W) - 2, A = L.map((m, i) => ({ m, i, w:txW(m[1] || "", fs * (m[4] ? 1.06 : 1), "ui") + u * (m[4] ? .75 : .4) })).filter(a => a.m[1]), K = A.filter(a => a.m[4] || a.m[4] === 0).sort((a, b) => a.m[0] - b.m[0]), z0 = K.length && K[0].m[4] === 0 ? Math.max(lo, K[0].m[0] - K[0].w / 2 - u * .1) : lo, kc = spreadX(K.map(a => [a.m[0], a.w]), z0, hi, u * .12), B = []; K.forEach((a, i) => { a.x = kc[i]; });
    /* the zero and the boxes always show: the zero stays where it is and a box that is too close moves along, with a little line back to its place */
    K.concat(A.filter(a => a.x == null).sort((a, b) => b.m[0] - a.m[0])).forEach(a => {
      const [px, t, c, q, pill] = a.m, x = a.x == null ? clamp(px, lo + a.w / 2, hi - a.w / 2) : a.x, bx = [x - a.w / 2, x + a.w / 2]; if(a.x == null && B.some(z => Math.min(z[1], bx[1]) - Math.max(z[0], bx[0]) > 0)) return; B.push(bx); const oo = op * (q == null ? 1 : q), z = fs * (pill ? 1.06 : 1), tag = pill && pill !== true ? pill : pill === 0 ? "z" : t + "@" + a.i, far = Math.abs(x - px) > 2;
      if(pill) sp.push(rawS(`${key}p${tag}`, `${far ? `<path d="M${f1(px)} ${f1(y + d * u * DLN.k * .9)}L${f1(clamp(px, x - a.w / 2 + u * .3, x + a.w / 2 - u * .3))} ${f1(y + d * u * (DLN.k + .12))}" stroke="${COL.line}" stroke-width="2.6" stroke-linecap="round"/>` : ""}<rect x="${f1(x - a.w / 2)}" y="${f1(ly - z * 1.02)}" width="${f1(a.w)}" height="${f1(z * 1.42)}" rx="${f1(z * .42)}" fill="#fff" stroke="${c || COL.line}" stroke-width="2.2"/>`, { z:2, o:oo }));
      sp.push(txS(`${key}t${tag}`, x, ly, t, { fs:z, c:c || COL.ink, cls:"ui", fix:true, own:true, halo:!pill, z:3, o:oo }));
    });
  }
  const namL = (sp, key, D, x, y, d, t, c, o) => capS(sp, key, x, y + lnU() * (d < 0 ? -DLN.a : d > 0 ? DLN.b : .36) - (D.fs < lnU() * .95 ? (lnU() - D.fs) * .3 : 0), t, { a:"end", fs:D.fs, c, o });
  function dnlS(sp, key, D, o){
    const u = lnU(), op = o.o == null ? 1 : o.o; if(op < .01) return; const M = k => (o[k] || []).map(m => [D.X(m[0]), m[1], m[2], m[3], m[4] || (m[0] === 0 ? 0 : undefined)]);
    lineS(sp, key + "l", D.x0, D.x1, D.y, op); sideS(sp, key + "t", D.y, -1, M("t"), { o:op }); sideS(sp, key + "b", D.y, 1, M("b"), { o:op });
    (o.tie || []).forEach(([f, c, q], i) => { if((q == null || q > .01) && c && c !== COL.soft) sp.push(rawS(`${key}l${i}`, `<line x1="${f1(D.X(f))}" y1="${f1(D.y - u * DLN.k)}" x2="${f1(D.X(f))}" y2="${f1(D.y + u * DLN.k)}" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`, { z:1, o:op * (q == null ? 1 : q) })); });
    (o.names || []).forEach((t, i) => namL(sp, `${key}n${i}`, D, D.x0 - u * 1.2, D.y, i ? 1 : -1, t, o.nc ? o.nc[i] : COL.ink, op));
  }
  function jmpS(sp, key, D, f0, f1_, words, o){
    o = o || {}; const u = lnU(), t = o.t == null ? 1 : o.t, c = o.c || COL.times, op = o.o == null ? 1 : o.o; if(t < .02 || op < .01) return; const x0 = D.X(f0), x1 = D.X(lerp(f0, f1_, t)), xm = D.X((f0 + f1_) / 2), lift = u * (o.lift || 2.1), fw = o.fit ? Math.min(1, (Math.abs(D.X(f1_) - x0) - u * .3) / Math.max(1, txW(words, u * 1.12, "ui"))) : 1;
    [["t", D.yT - u * (2.85 + (D.pt || 0)), -1], ["b", D.yB + u * (2.85 + (D.pb || 0)), 1]].forEach(([k, y, d]) => { if(o.only && o.only !== k) return; const hh = Math.min(lift, Math.abs(x1 - x0) * .5 + 2) * d, a = Math.atan2(-hh * 2, (x1 - x0) || 1), dir = x1 >= x0 ? 1 : -1, A = [x1 - dir * Math.abs(Math.cos(a)) * u * .5 - 0, y + Math.sin(Math.abs(a)) * d * u * .5]; sp.push(rawS(key + k, `<path d="M${f1(x0)} ${f1(y)}Q${f1((x0 + x1) / 2)} ${f1(y + 2 * hh)} ${f1(x1)} ${f1(y)}" fill="none" stroke="${c}" stroke-width="2.6"/>${t > .9 ? `<path d="M${f1(A[0] - u * .22)} ${f1(A[1] - d * u * .05)}L${f1(x1)} ${f1(y)}L${f1(A[0] + dir * u * .42)} ${f1(A[1] + d * u * .12)}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` : ""}`, { z:1, o:op })); if(t > .5) capS(sp, `${key}w${k}`, xm, y + d * lift + (d < 0 ? -u * .3 : u * 1.15), words, { c, fs:u * 1.12 * fw, o:op * seg(t, .5, 1), z:3 }); });
  }


  /* =====================================================================
     THE QUESTIONS. Every amount in them is made up
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const nw = t => `<span class="nw">${t}</span>`, bxs = n => n === 1 ? "1 box" : `${vs(n)} boxes`, low1 = z => z.charAt(0).toLowerCase() + z.slice(1), Q_ = t => `“${t}”`;
  const lotsW = n => n === 2 ? "both" : `all ${wN(n)}`;

  /* ---------------- who and what: people who share, and things with parts ---------------- */
  const NM2 = [["Mia", "Zoe"], ["Ben", "Ava"], ["Sam", "Ivy"], ["Leo", "Isla"], ["Noah", "Ruby"], ["Omar", "Ella"]], NM3 = [["Mia", "Ben", "Zoe"], ["Ava", "Leo", "Sam"], ["Ivy", "Noah", "Omar"], ["Ruby", "Max", "Ella"]];
  const PC3 = [CB.b, CB.d, CB.y];
  const CP = {
    prize:{ t:"Prize money", u:"$", v:"get", some:"some prize money", of:N => `${N} of prize money` },
    job:{ t:"A weekend job", u:"$", v:"get", some:"the pay for a weekend job", of:N => `${N} for a weekend job` },
    rent:{ t:"The rent", u:"$", v:"pay", some:"the rent", of:N => `a rent of ${N}`, big:1 },
    phone:{ t:"A phone bill", u:"$", v:"pay", some:"a phone bill", of:N => `a phone bill of ${N}` },
    food:{ t:"The groceries", u:"$", v:"pay", some:"a grocery bill", of:N => `a grocery bill of ${N}` },
    trail:{ t:"Trail mix", u:"g", v:"get", some:"a bag of trail mix", of:N => `${N} of trail mix` },
    rope:{ t:"Rope", u:"m", v:"get", some:"a roll of rope", of:N => `${N} of rope` },
    screen:{ t:"Screen time", u:"min", v:"get", some:"their screen time", of:N => `${N} of screen time` },
    water:{ t:"Water for a hike", u:"L", v:"get", some:"the water for a hike", of:N => `${N} of water` }
  };
  const CG = {
    bead:{ t:"A box of beads", u:"", in:"In a box of beads, ", has:N => `A box has ${N} beads in it.`, n:["Blue", "Red", "Yellow"], w:["blue beads", "red beads", "yellow beads"], C:PC3, un:"beads", all:N => `There are ${N} beads altogether.`, part:(N, i, w) => `There are ${N} ${w}.`, gap:(N, a, b) => `There are ${N} more ${a} than ${b}.`, less:(N, a, b) => `There are ${N} fewer ${b} than ${a}.`, qi:w => `How many ${w} are there?`, qt:"How many beads are there altogether?", whole:"all the beads", whole3:"all the beads", mw:"how many more", are:"there are" },
    club:{ t:"A swimming club", u:"", in:"In a swimming club, ", has:N => `A swimming club has ${N} members.`, n:["Juniors", "Seniors", "Masters"], w:["juniors", "seniors", "masters"], C:PC3, un:"members", all:N => `There are ${N} members altogether.`, part:(N, i, w) => `There are ${N} ${w}.`, gap:(N, a, b) => `There are ${N} more ${a} than ${b}.`, less:(N, a, b) => `There are ${N} fewer ${b} than ${a}.`, qi:w => `How many ${w} are there?`, qt:"How many members are there altogether?", whole:"all the members", mw:"how many more", are:"there are" },
    farm:{ t:"A farm", u:"", in:"On a farm, ", has:N => `A farm has ${N} animals.`, n:["Goats", "Sheep", "Cows"], w:["goats", "sheep", "cows"], C:PC3, un:"animals", all:N => `There are ${N} animals altogether.`, part:(N, i, w) => `There are ${N} ${w}.`, gap:(N, a, b) => `There are ${N} more ${a} than ${b}.`, less:(N, a, b) => `There are ${N} fewer ${b} than ${a}.`, qi:w => `How many ${w} are there?`, qt:"How many animals are there altogether?", whole:"all the animals", mw:"how many more", are:"there are" },
    conc:{ t:"Concrete", u:"kg", in:"In a dry concrete mix, ", has:N => `A builder makes ${N} of dry concrete mix.`, n:["Cement", "Sand", "Gravel"], w:["cement", "sand", "gravel"], C:[CB.n, CB.y, CB.d], all:N => `There is ${N} of mix altogether.`, part:(N, i, w) => `There is ${N} of ${w}.`, gap:(N, a, b) => `There is ${N} more ${a} than ${b}.`, less:(N, a, b) => `There is ${N} less ${b} than ${a}.`, qi:w => `How much ${w} is there?`, qt:"How much mix is there altogether?", whole:"the whole mix", mw:"how much more", are:"there is" },
    paint:{ t:"Green paint", u:"L", two:1, in:"In a green paint, ", has:N => `A painter makes ${N} of green paint.`, n:["Blue", "Yellow"], w:["blue", "yellow"], C:[CB.b, CB.y], all:N => `There is ${N} of green altogether.`, part:(N, i, w) => `There is ${N} of ${w}.`, gap:(N, a, b) => `There is ${N} more ${a} than ${b}.`, less:(N, a, b) => `There is ${N} less ${b} than ${a}.`, qi:w => `How much ${w} is there?`, qt:"How much green is there altogether?", whole:"all the green paint", mw:"how much more", are:"there is" }
  };
  /* everything that is said about a question, in one place: so a wrong place is explained with the words that would be true of it */
  function talk(q){
    const V = q.V, n = V.length, P = CP[q.c], u = q.u != null ? q.u : (P || CG[q.c]).u, own = !!q.own;
    if(P){
      const N = own ? ["Ava", "Ben", "Cal"].slice(0, n) : (n > 2 ? NM3 : NM2)[q.nm % (n > 2 ? NM3 : NM2).length], v = P.v, vs_ = v + "s", T = { t:own ? "Your own" : P.t, u, n:N, w:N, C:PC3.slice(0, n), people:true, bar:N.map(x => `${x}’s bar`) };
      T.all = A => `Altogether they ${v} ${A}.`; T.part = (A, i) => `${N[i]} ${vs_} ${A}.`; T.gap = (A, i) => `${N[hiV(V)]} ${vs_} ${A} more than ${N[i]}.`; T.less = (A, i) => `${N[i]} ${vs_} ${A} less than ${N[hiV(V)]}.`;
      T.intro = `${listAnd(N)} share ${own ? "an amount" : P.some} in the ratio ${RT(...V)}.`; T.share = A => `${listAnd(N)} share ${own ? A : P.of(A)} in the ratio ${RT(...V)}.`; T.qi = i => `How much does ${N[i]} ${v}?`; T.qt = `How much is it altogether?`;
      T.is = { all:A => `the ${A} is for ${n > 2 ? "all three of them" : "both of them"} together`, p:(A, i) => `the ${A} is just ${N[i]}’s`, g:(A, i) => `the ${A} is how much more ${N[hiV(V)]} ${vs_} than ${N[i]}` }; T.who = i => N[i]; T.bo = i => `${N[i]}’s ${bxs(V[i])}`; return T;
    }
    const C = CG[q.c], W = C.w.slice(0, n), T = { t:own ? "Your own" : C.t, u, n:C.n.slice(0, n), w:W, C:C.C.slice(0, n), bar:W.map(x => `The ${x}`), un:C.un };
    T.all = A => C.all(A); T.part = (A, i) => C.part(A, i, W[i]); T.gap = (A, i) => C.gap(A, W[hiV(V)], W[i]); T.less = (A, i) => C.less(A, W[hiV(V)], W[i]);
    const ord = `the ratio of ${W.join(" to ")} is ${RT(...V)}.`; T.intro = C.in + ord; T.share = A => `${C.has(A)} ${cap(ord)}`; T.qi = i => C.qi(W[i]); T.qt = C.qt; T.whole = C.whole;
    T.is = { all:A => `the ${A} is ${C.whole}`, p:(A, i) => `the ${A} is just the ${W[i]}`, g:(A, i) => `the ${A} is ${C.mw} ${W[hiV(V)]} ${C.are} than ${W[i]}` }; T.who = i => `the ${W[i]}`; T.bo = i => `the ${bxs(V[i])} of ${W[i]}`; return T;
  }
  const sayP = (T, p, A, ls) => p === "all" ? T.all(A) : p[0] === "p" ? T.part(A, +p[1]) : ls ? T.less(A, +p[1]) : T.gap(A, +p[1]), isP = (T, p, A) => p === "all" ? T.is.all(A) : T.is[p[0]](A, +p[1]);

  /* ---------------- tab 1: the same amount in different places ---------------- */
  const S1 = { sweet:[[2, 3, 30], [1, 3, 12], [2, 3, 60], [1, 4, 20], [1, 3, 24], [3, 2, 30], [1, 2, 12], [3, 1, 12], [4, 1, 40]], mild:[[2, 3, 60], [2, 3, 30], [1, 3, 24], [1, 3, 36], [3, 5, 120], [2, 5, 105], [3, 4, 84], [1, 4, 60], [3, 5, 80], [2, 3, 90]], tri:[[[1, 2, 3], 36], [[2, 3, 4], 36], [[1, 3, 4], 24], [[2, 3, 5], 60], [[1, 2, 5], 40], [[1, 2, 4], 84], [[2, 3, 6], 132], [[1, 4, 5], 60]] };
  const okN = (V, N, u, pls) => pls.every(p => { const z = r6(N / nP(V, p)); return aX(z, u) && (u && u !== "" ? z >= 1 && isInt(r6(z * (u === "$" ? 2 : 1))) : isInt(z)); }), difC = (V, L) => new Set(L.map(p => nP(V, p))).size === L.length;
  const ctxFor = (n, u0) => { const m = S.set.unit === "money", P = Object.keys(CP).filter(k => !m || CP[k].u === "$"), G_ = m ? [] : Object.keys(CG).filter(k => n < 3 || !CG[k].two); return P.concat(G_); };
  /* amounts that suit the thing: a rent isn't $12, and a hike doesn't take 90 L of water */
  const FITS = { prize:[10, 600], job:[20, 400], rent:[240, 900], phone:[30, 200], food:[40, 400], trail:[100, 1500], rope:[6, 120], screen:[30, 240], water:[2, 24], bead:[8, 300], club:[12, 200], farm:[8, 200], conc:[10, 200], paint:[4, 80] };
  /* there is never more cement than sand */
  const okV = q => q.c !== "conc" || q.V[0] <= q.V[1];
  const fitC = (c, tot, lo) => { const F = FITS[c]; return !F || tot >= F[0] && tot <= F[1]; };
  function mk1(l){
    if(l === "spicy") return until(() => { const n = Math.random() < .4 ? 3 : 2, V = n > 2 ? pick(V3) : pick(V2.mild.concat(V2.sweet)), c = pick(ctxFor(n)), pl = pick(plL(V)), k = nP(V, pl), u = (CP[c] || CG[c]).u, z = pick(BX(u)), N = r6(z * k); return { kind:"rev", c, nm:rnd(0, 5), V, pl, N, i:rnd(0, n - 1), ls:rnd(0, 1) }; }, q => okV(q) && fitC(q.c, sumL(q.V) * q.N / nP(q.V, q.pl)) && plL(q.V).length > 3 && nP(q.V, q.pl) !== sumL(q.V) - nP(q.V, q.pl), { kind:"rev", c:"prize", nm:0, V:[2, 5], pl:"g0", N:36, i:1, ls:0 });
    return until(() => {
      const med = l === "med", z = med && Math.random() < .6 ? pick(S1.tri) : pick(S1[l === "sweet" ? "sweet" : "mild"]), V = Array.isArray(z[0]) ? z[0] : [z[0], z[1]], N = z[z.length - 1], c = pick(ctxFor(V.length)), hi = hiV(V); let L;
      if(l === "sweet") L = ["all", "p" + hi]; else { const P = shuffle(plL(V).filter(p => p !== "all")); L = ["all"]; P.forEach(p => { if(L.length < (med && V.length < 3 ? 4 : 3) && difC(V, L.concat([p]))) L.push(p); }); if(!L.some(p => p[0] === "g")) return null; if(med) L = shuffle(L); }
      return { kind:"same", c, nm:rnd(0, 5), V, N, L, ls:med ? rnd(0, 1) : 0 };
    }, q => okV(q) && okN(q.V, q.N, (CP[q.c] || CG[q.c]).u, q.L) && q.L.every(p => { const t = sumL(q.V) * q.N / nP(q.V, p), F = FITS[q.c]; return t <= F[1] * 1.6 && t >= F[0] * .5; }) && q.L.length >= (l === "sweet" ? 2 : 3), { kind:"same", c:"prize", nm:0, V:[2, 3], N:60, L:["all", "p1", "g0"], ls:0 });
  }

  /* ---------------- tab 2: share it ---------------- */
  const V2 = { sweet:[[1, 2], [1, 3], [2, 3], [1, 4], [3, 2], [2, 1], [3, 1], [4, 1]], mild:[[2, 5], [3, 5], [3, 4], [4, 3], [5, 3], [2, 7], [3, 7], [5, 4], [5, 2], [1, 5], [4, 5]] }, V3 = [[1, 2, 3], [2, 3, 4], [2, 3, 5], [1, 3, 5], [3, 4, 5], [4, 3, 2], [5, 3, 2], [1, 2, 4], [2, 5, 3], [3, 1, 2]];
  const BX = u => ({ $:[2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60], g:[20, 25, 40, 50, 60, 100, 150], m:[2, 3, 4, 5, 6, 8], min:[5, 6, 10, 12, 15, 20], L:[2, 3, 4, 5, 6], kg:[2, 3, 4, 5, 6, 8, 10], "":[2, 3, 4, 5, 6, 7, 8, 9, 12] }[u || ""] || [2, 3, 4, 5]);
  const CV = [["trail", 1.5, "kg", "g"], ["trail", 1.2, "kg", "g"], ["trail", 1, "kg", "g"], ["screen", 2, "h", "min"], ["screen", 1.5, "h", "min"], ["screen", 3, "h", "min"], ["rope", 3, "m", "cm"], ["rope", 1.5, "m", "cm"], ["rope", 2.4, "m", "cm"], ["water", 2, "L", "mL"], ["water", 1.5, "L", "mL"], ["water", 3, "L", "mL"]];
  /* the total isn't told: it is a fact */
  const HD = {
    tri:{ t:"The angles in a triangle", u:"°", N:180, n:["Angle A", "Angle B", "Angle C"], V:[[1, 2, 3], [2, 3, 4], [3, 4, 5], [2, 3, 5], [1, 3, 5], [4, 5, 6], [2, 5, 5], [1, 1, 4], [3, 5, 7]], s:r => `The angles in a triangle are in the ratio ${r}.`, qa:"What do the three angles add up to?", yes:"the angles in a triangle always add up to 180°.", bad:[[360, "That is the angles in a quadrilateral, or a full turn."], [90, "That is one right angle."]], qi:i => `How big is ${["angle A", "angle B", "angle C"][i]}?`, note:"How big is each angle?", bo:(i, b) => `angle ${"ABC"[i]}’s ${b}` },
    line:{ t:"Angles on a straight line", u:"°", N:180, n:["Angle A", "Angle B"], V:[[1, 2], [2, 3], [4, 5], [1, 5], [2, 7], [3, 7], [7, 5], [1, 3], [5, 4]], s:r => `Two angles on a straight line are in the ratio ${r}.`, qa:"What do the two angles add up to?", yes:"angles on a straight line add up to 180°.", bad:[[360, "That is all the way round. This is half of a turn."], [90, "That is one right angle. A straight line is two of them."]], qi:i => `How big is ${["angle A", "angle B"][i]}?`, note:"How big is each angle?", bo:(i, b) => `angle ${"ABC"[i]}’s ${b}` },
    day:{ t:"A day", u:"h", N:24, n:["Asleep", "Awake"], V:[[3, 5], [1, 2], [1, 3], [5, 7], [5, 11]], s:r => `In one day, the ratio of a teenager’s hours asleep to hours awake is ${r}.`, qa:"How many hours are there to share out?", yes:"a day is 24 hours, asleep or awake.", bad:[[12, "That is half of a day."], [60, "That is minutes in an hour."]], qi:i => i ? "How long is the teenager awake?" : "How long is the teenager asleep?", note:"How long is each one?", bo:(i, b) => `the ${b} for ${i ? "being awake" : "sleep"}` }
  };
  const PER = [[3, 2, 40], [2, 1, 36], [5, 3, 64], [3, 1, 56], [4, 3, 70], [5, 2, 42], [3, 2, 90], [7, 3, 80], [5, 4, 72], [4, 1, 50]];
  const PAY = [[4, 6, 250], [2, 6, 120], [5, 10, 90], [6, 9, 400], [8, 12, 150], [3, 12, 200], [10, 15, 75], [6, 4, 80], [9, 6, 60], [4, 10, 210], [12, 8, 300]];
  function mk2(l){
    const share = (n, Vs, zs) => until(() => { const c = pick(ctxFor(n)), V = pick(Vs), u = (CP[c] || CG[c]).u, z = pick(zs || BX(u)); return { kind:"share", c, nm:rnd(0, 5), V, N:r6(z * sumL(V)), i:rnd(0, n - 1) }; }, q => okV(q) && fitC(q.c, q.N) && (!zs || (CP[q.c] || CG[q.c]).u === "$"), { kind:"share", c:"prize", nm:0, V:n > 2 ? [2, 3, 5] : [2, 3], N:60, i:1 });
    if(l === "sweet") return share(2, V2.sweet); if(l === "mild") return share(2, V2.mild);
    if(l === "med"){ const r = Math.random(), m = S.set.unit === "money"; if(r < .45) return share(3, V3); if(r < .65 || m) return share(2, V2.mild, [2.5, 1.5, 4.5, 6.5, 7.5, 12.5, 8.5, 6.25]); return until(() => { const z = pick(CV), V = pick(V2.mild.concat(V2.sweet)); return { kind:"share", c:z[0], nm:rnd(0, 5), V, N:z[1], u0:z[2], u:z[3], i:rnd(0, 1) }; }, q => { const N = q.N * UN[q.u0][1] / UN[q.u][1], x = N / sumL(q.V); return isInt(r6(x)) && !isInt(r6(q.N / sumL(q.V))); }, { kind:"share", c:"water", nm:1, V:[3, 5], N:2, u0:"L", u:"mL", i:0 }); }
    const r = Math.random(); if(S.set.unit === "money" || r < .4){ const z = pick(PAY); return { kind:"pay", c:"prize", nm:rnd(0, 5), a:z[0], b:z[1], N:z[2], i:rnd(0, 1) }; }
    if(r < .6){ const z = pick(PER); return { kind:"per", V:[z[0], z[1]], N:z[2], i:rnd(0, 1) }; }
    const h = pick(["tri", "tri", "line", "day"]), V = pick(HD[h].V); return { kind:"hid", h, V, i:rnd(0, V.length - 1) };
  }

  /* ---------------- tab 3: one part, or the difference ---------------- */
  function mk3(l){
    const g = (n, Vs, ps) => until(() => { const c = pick(ctxFor(n)), V = pick(Vs), u = (CP[c] || CG[c]).u, z = pick(BX(u)), P = plL(V).filter(p => ps.includes(p[0])), pl = pick(P), N = r6(z * nP(V, pl)), O = V.map((v, i) => i).filter(i => pl !== "p" + i); return { kind:"know", c, nm:rnd(0, 5), V, pl, N, i:pick(O), ls:l === "sweet" ? 0 : rnd(0, 1) }; }, q => okV(q) && fitC(q.c, sumL(q.V) * q.N / nP(q.V, q.pl)) && nP(q.V, q.pl) !== sumL(q.V) / 2, { kind:"know", c:"prize", nm:0, V:[2, 3], pl:"p1", N:60, i:0, ls:0 });
    const w = S.set.know, ps = w === "part" ? ["p"] : w === "gap" ? ["g"] : l === "sweet" ? ["p"] : ["p", "g"], one = () => [pick(ps)];
    if(l === "sweet") return g(2, V2.sweet, ps); if(l === "mild") return g(2, V2.mild.concat([[2, 3], [1, 4], [1, 3]]), one()); if(l === "med") return Math.random() < .6 ? g(3, V3, one()) : g(2, V2.mild, ps.includes("g") ? ["g"] : ["p"]);
    return until(() => { const q = g(2, [[2, 3], [3, 4], [2, 5], [3, 2], [5, 2], [4, 3], [3, 5], [5, 3], [1, 4], [3, 1]], ps); return Object.assign(q, { kind:"frac" }); }, q => CP[q.c] || CG[q.c], null);
  }

  /* ---------------- tab 4: mixes and changes ---------------- */
  const MX = {
    paint:{ t:"Green paint", k:"paint", u:"L", n:["Blue", "Yellow"], w:["blue", "yellow"], C:[CB.b, CB.y], mk:"green", up:"bluer", dn:"yellower", lo:"all yellow", hi:"all blue", cl:"#713f12", ch:"#ffffff", rec:r => `The green on the tin is blue to yellow, ${r}.` },
    cord:{ t:"Cordial", k:"cordial", u:"cups", n:["Cordial", "Water"], w:["cordial", "water"], C:[CB.r, CB.w], mk:"drink", up:"stronger", dn:"weaker", lo:"all water", hi:"all cordial", cl:"#0c4a6e", ch:"#ffffff", rec:r => `The label says to mix cordial and water, ${r}.` },
    conc:{ t:"Concrete", u:"buckets", n:["Cement", "Sand"], w:["cement", "sand"], C:[CB.n, CB.y], mk:"mortar", rec:r => `Mortar for a brick wall is cement to sand, ${r}.` }
  };
  MX.conc.t = "Mortar";
  const JN = { club:{ add:(N, w) => `Then ${N} more ${w} join.`, aft:(N, w) => `After ${N} more ${w} join, it is `, w0:"in a swimming club" }, farm:{ add:(N, w) => `Then ${N} more ${w} arrive.`, aft:(N, w) => `After ${N} more ${w} arrive, it is `, w0:"on a farm" }, bead:{ add:(N, w) => `Then ${N} more ${w} go in.`, aft:(N, w) => `After ${N} more ${w} go in, it is `, w0:"in a box of beads" } };
  const JO = [[2, 3, 1], [1, 3, 1], [1, 2, 2], [3, 5, 1], [2, 5, 2], [1, 4, 2], [3, 4, 2], [2, 3, 2], [1, 3, 4], [3, 4, 1], [2, 5, 4], [3, 2, 1], [4, 3, 2]], BE = [[2, 3, 1, 1], [3, 4, 5, 4], [2, 5, 4, 5], [1, 2, 3, 4], [1, 3, 5, 6], [2, 3, 5, 6], [3, 5, 7, 5], [1, 2, 3, 2], [1, 4, 1, 2], [2, 7, 4, 7], [1, 3, 3, 4], [3, 4, 9, 8], [1, 2, 5, 6]];
  function mk4(l){
    const mx = () => pick(["paint", "cord", "conc"]);
    if(l === "sweet" || l === "mild") return until(() => { const V = pick(l === "sweet" ? V2.sweet.filter(v => v.includes(1)) : V2.mild.concat([[2, 3], [3, 2]]).filter(v => !v.includes(1) && Math.max(...v) < 6)), s = rnd(0, 1), z = rnd(1, 5), H = [0, 0]; H[s] = V[s] * z; H[1 - s] = rnd(1, V[1 - s] * z - 1); return { kind:"more", c:mx(), a:V[0], b:V[1], x:H[0], y:H[1] }; }, q => (q.c === "paint" || q.a < q.b) && q.x > 0 && q.y > 0 && q.x + q.y > 5 && Math.max(q.x, q.y) <= 20 && Math.max(q.x, q.y) <= 9 * Math.min(q.x, q.y), Object.assign({ kind:"more" }, { c:"paint", a:1, b:3, x:4, y:9 }));
    if(l === "med"){ if(Math.random() < .55) return until(() => { const V = pick(V2.mild.concat([[2, 3], [1, 3], [1, 2], [1, 4], [3, 2]]).filter(v => Math.max(...v) < 6)); return { kind:"most", c:mx(), a:V[0], b:V[1], x:V[0] * rnd(1, 7), y:V[1] * rnd(1, 7) }; }, q => (q.c === "paint" || q.a < q.b) && q.x * q.b !== q.y * q.a && Math.max(q.x, q.y) <= 24 && Math.min(q.x, q.y) >= 2 && Math.max(q.x, q.y) <= 8 * Math.min(q.x, q.y), { kind:"most", c:"paint", a:2, b:3, x:10, y:12 }); const z = pick(JO); return { kind:"join", c:pick(["club", "farm", "bead"]), V:[z[0], z[1]], e:z[2], z:pick([2, 3, 4, 5, 6, 8]) }; }
    const z = pick(BE); return { kind:"bef", c:pick(["club", "farm", "bead"]), a:z[0], b:z[1], p:z[2], q:z[3], z:pick([2, 3, 4, 5, 6, 8]) };
  }

  /* ---------------- tab 5: a scale, too many boxes ----------------
     s: 1 : s · m the length on the plan, in cm · the real one is m × s cm */
  const C5 = {
    room:{ t:"A plan of a flat", d:"plan", s:[50, 100], r:[200, 900], it:[["A bedroom", "the bedroom"], ["The kitchen", "the kitchen"], ["The living room", "the living room"], ["The hallway", "the hallway"], ["The balcony", "the balcony"]], m:[3, 4, 5, 6, 7, 8, 9, 12] },
    yard:{ t:"A plan of a school", d:"plan", s:[200, 500, 1000], r:[1500, 9000], it:[["The hall", "the hall"], ["The library", "the library"], ["The car park", "the car park"], ["The playground", "the playground"]], m:[3, 4, 5, 6, 7, 8, 9, 12] },
    car:{ t:"A model car", d:"model", s:[20, 40, 50], r:[350, 520], md:1, it:[["The model", "the real car"]], m:[8, 9, 10, 12, 20] },
    track:{ t:"A map of a national park", d:"map", s:[10000, 20000, 25000, 50000], r:[80000, 1200000], it:[["The walking track", "the walking track"], ["The creek", "the creek"], ["The bike path", "the bike path"], ["The fire trail", "the fire trail"]], m:[3, 4, 5, 6, 8, 12] },
    road:{ t:"A road map", d:"map", s:[100000, 200000, 250000, 500000], r:[400000, 6000000], it:[["The road between two towns", "the road"], ["The railway line", "the railway line"], ["The river", "the river"]], m:[3, 4, 5, 6, 8] },
    own:{ t:"Your own", d:"map", it:[["The distance", "the distance"]] }
  };
  /* a length in cm, in the unit people would use */
  const bigU = cm => cm >= 100000 - 1e-6 ? "km" : cm >= 100 - 1e-6 ? "m" : "cm", inU = (cm, u) => r6(cm / ({ cm:1, m:100, km:100000 }[u])), lenT = (cm, u) => { u = u || bigU(cm); while(u !== "cm" && !isInt(r6(inU(cm, u) * 1000))) u = u === "km" ? "m" : "cm"; return aT(inU(cm, u), u); },   /* written exactly: 187.5 m, not 0.188 km */
   cntU = u => u !== "°" && !UN[u || ""],   /* things that are counted: no halves */
    lenH = (cm, u) => nw(lenT(cm, u));
  function mk5(l){
    const g = (cs, ss, k) => until(() => { const c = pick(cs), s = pick(C5[c].s.filter(x => !ss || ss.includes(x))); return s ? { kind:k, c, j:rnd(0, C5[c].it.length - 1), s, m:pick(C5[c].m) } : null; }, q => q.m * q.s >= C5[q.c].r[0] && q.m * q.s <= C5[q.c].r[1], { kind:k, c:"track", j:0, s:25000, m:6 });
    if(l === "sweet") return g(["room"], [100], "out"); if(l === "mild") return g(["room", "yard", "car"], [20, 40, 50, 200, 500, 1000], Math.random() < .6 ? "out" : "in");
    if(l === "med") return g(["track", "road"], null, Math.random() < .55 ? "out" : "in"); return g(["track", "road", "yard"], null, "find");
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"same", c:"prize", nm:0, V:[2, 3], N:30, L:["all", "p1"], ls:0 }, mild:{ kind:"same", c:"prize", nm:0, V:[2, 3], N:60, L:["all", "p1", "g0"], ls:0 }, med:{ kind:"same", c:"prize", nm:0, V:[2, 3, 4], N:36, L:["p2", "all", "g0"], ls:1 }, spicy:{ kind:"rev", c:"prize", nm:0, V:[2, 5], pl:"g0", N:36, i:1, ls:0 } },
    2:{ sweet:{ kind:"share", c:"prize", nm:0, V:[2, 3], N:20, i:1 }, mild:{ kind:"share", c:"prize", nm:0, V:[3, 5], N:80, i:1 }, med:{ kind:"share", c:"job", nm:0, V:[2, 3, 5], N:120, i:2 }, spicy:{ kind:"pay", c:"prize", nm:0, a:4, b:6, N:250, i:0 } },
    3:{ sweet:{ kind:"know", c:"prize", nm:0, V:[2, 3], pl:"p1", N:15, i:0, ls:0 }, mild:{ kind:"know", c:"prize", nm:0, V:[2, 5], pl:"g0", N:36, i:1, ls:0 }, med:{ kind:"know", c:"job", nm:0, V:[2, 3, 5], pl:"g0", N:45, i:1, ls:0 }, spicy:{ kind:"frac", c:"prize", nm:0, V:[2, 3], pl:"g0", N:12, i:1, ls:0 } },
    4:{ sweet:{ kind:"more", c:"paint", a:1, b:3, x:4, y:9 }, mild:{ kind:"more", c:"paint", a:2, b:3, x:4, y:9 }, med:{ kind:"most", c:"paint", a:2, b:3, x:10, y:12 }, spicy:{ kind:"bef", c:"club", a:1, b:2, p:3, q:4, z:6 } },
    5:{ sweet:{ kind:"out", c:"room", s:100, m:4 }, mild:{ kind:"out", c:"yard", s:500, m:6 }, med:{ kind:"out", c:"track", s:25000, m:6 }, spicy:{ kind:"find", c:"track", s:40000, m:5 } }
  };
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; let q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4, mk5][t - 1](l); if(i === 0 && t === 3 && S.set.know !== "both" && (q.pl[0] === "p") !== (S.set.know === "part")) q = mk3(l); return Object.assign({ tab:t, l }, q); }
  const kSig = q => q.kind + (q.pl ? q.pl[0] : "") + (q.V ? q.V.length : "") + (q.u0 || "") + (q.h || "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(kSig(q) !== lastK) break; } lastK = kSig(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.c, q.nm, q.V, q.N, q.L, q.pl, q.i, q.ls, q.u0, q.u, q.h, q.a, q.b, q.x, q.y, q.e, q.z, q.p, q.q, q.s, q.m, q.j]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-RAT-C-01", "Solves problems involving ratios and rates, and analyses distance–time graphs", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(["same", "rev", "share", "know", "frac", "pay"].includes(K)){
      let V = q.V; if(K === "pay"){ const h = gcd(q.a, q.b); V = [q.a / h, q.b / h]; R.h = h; }
      const T = R.T = talk(Object.assign({}, q, { V })); R.V = V; R.u = T.u; R.B = sumL(V); R.C2 = T.C; R.n = T.n; const f = v => aH(v, R.u); R.f = f;
      if(K === "same"){ R.S = q.L.map(p => ({ p, n:nP(V, p), z:r6(q.N / nP(V, p)), s:sayP(T, p, f(q.N), q.ls) })); R.N = q.N; R.best = R.S.reduce((a, s, i) => s.n < R.S[a].n ? i : a, 0); R.txt = T.intro; return R; }
      R.pl = K === "share" || K === "pay" ? "all" : q.pl; R.N0 = q.N; R.N = q.u0 ? r6(q.N * UN[q.u0][1] / UN[q.u][1]) : q.N; R.k = nP(V, R.pl); R.z = r6(R.N / R.k); R.am = V.map(v => r6(v * R.z)); R.tot = r6(R.B * R.z);
      R.A0 = q.u0 ? aH(q.N, q.u0) : f(q.N); R.say = sayP(T, R.pl, R.A0, q.ls);
      if(K === "share") R.txt = T.share(R.A0); else if(K === "pay"){ const p = v => aH(v, "$"), N = T.n; R.txt = `${N[0]} puts in ${p(q.a)} and ${N[1]} puts in ${p(q.b)} for a raffle ticket. It wins ${p(q.N)}. They share the prize in the same ratio.`; } else if(K === "frac"){ const r = rat(V[0], V[1]), kH = r.v < 1 ? FR(r.n, r.d) : `${nw(mxH(r.n, r.d))} times`; R.fr = r; R.kH = kH; R.txt = `${T.people ? `${T.n[0]} ${CP[q.c].v}s ${kH} as much as ${T.n[1]}.` : R.u ? `${CG[q.c].in}there is ${kH} as much ${T.w[0]} as ${T.w[1]}.` : `${CG[q.c].in}there are ${kH} as many ${T.w[0]} as ${T.w[1]}.`} ${R.say}`; } else R.txt = `${T.intro} ${R.say}`; return R;
    }
    if(K === "hid" || K === "per"){
      const H = K === "per" ? { t:"A rectangle", u:"cm", N:q.N / 2, n:["Length", "Width"], s:r => `A rectangle has a perimeter of ${aH(q.N, "cm")}. The ratio of its length to its width is ${r}.`, qa:"What do <b>one</b> length and <b>one</b> width add up to?", yes:`the perimeter is two lengths and two widths, so half of ${aT(q.N, "cm")}.`, bad:[[q.N, "That is two lengths and two widths, all the way round."], [q.N / 4, "Halve it, don’t quarter it: a length and a width aren’t the same."]], qi:i => i ? "How wide is the rectangle?" : "How long is the rectangle?", note:"How long and how wide is it?", bo:(i, b) => `the ${b} of ${i ? "width" : "length"}` } : HD[q.h];
      const V = R.V = q.V; R.H = H; R.u = H.u; R.N = H.N; R.B = sumL(V); R.k = R.B; R.pl = "all"; R.z = r6(R.N / R.B); R.am = V.map(v => r6(v * R.z)); R.tot = R.N; R.C2 = PC3.slice(0, V.length); R.n = H.n.slice(0, V.length); R.f = v => aH(v, R.u); R.txt = H.s(RT(...V)); R.T = { n:R.n, w:R.n.map(low1), qi:H.qi, people:false, bo:i => H.bo(i, bxs(V[i])) }; return R;
    }
    if(K === "more" || K === "most"){
      const C = R.C = MX[q.c], V = R.V = [q.a, q.b], H = R.H = [q.x, q.y], X = R.X = [q.x / q.a, q.y / q.b]; R.u = C.u; R.f = v => aH(v, C.u); R.C2 = C.C; R.B = q.a + q.b;
      if(K === "more"){ const s = R.s = X[0] > X[1] ? 0 : 1; R.o = 1 - s; R.z = r6(X[s]); R.nd = r6(R.z * V[R.o]); R.d = r6(R.nd - H[R.o]); R.txt = `${C.rec(RT(...V))} You have ${R.f(q.x)} of ${C.w[0]} and ${R.f(q.y)} of ${C.w[1]}.`; }
      else { const s = R.s = X[0] < X[1] ? 0 : 1; R.o = 1 - s; R.z = r6(X[s]); R.zo = r6(X[1 - s]); R.us = V.map(v => r6(v * R.z)); R.left = r6(H[R.o] - R.us[R.o]); R.tot = r6(R.B * R.z); R.txt = `${C.rec(RT(...V))} You have ${R.f(q.x)} of ${C.w[0]} and ${R.f(q.y)} of ${C.w[1]}.`; }
      return R;
    }
    if(K === "join"){ const C = R.C = CG[q.c], J = R.J = JN[q.c], V = R.V = q.V; R.B = sumL(V); R.z = q.z; R.N = R.B * q.z; R.am = V.map(v => v * q.z); R.x = q.e * q.z; R.now = [R.am[0] + R.x, R.am[1]]; R.W = [V[0] + q.e, V[1]]; R.s = simR(R.W); R.n = C.n.slice(0, 2); R.w = C.w.slice(0, 2); R.C2 = [CB.b, CB.d]; R.txt = `${C.has(R.N)} The ratio of ${R.w[0]} to ${R.w[1]} is ${RT(...V)}. ${J.add(R.x, R.w[0])}`; return R; }
    if(K === "bef"){ const C = R.C = CG[q.c], J = R.J = JN[q.c], L = lcm(q.b, q.q), m1 = L / q.b, m2 = L / q.q; R.m1 = m1; R.m2 = m2; R.V0 = [q.a, q.b]; R.W0 = [q.p, q.q]; R.V = [q.a * m1, L]; R.W = [q.p * m2, L]; R.e = R.W[0] - R.V[0]; R.z = q.z; R.x = R.e * q.z; R.first = R.V[0] * q.z; R.oth = L * q.z; R.n = C.n.slice(0, 2); R.w = C.w.slice(0, 2); R.C2 = [CB.b, CB.d]; R.txt = `The ratio of ${R.w[0]} to ${R.w[1]} ${J.w0} is ${RT(...R.V0)}. ${J.aft(R.x, R.w[0])}${RT(...R.W0)}.`; return R; }
    /* a scale */
    const C = R.C = C5[q.c], s = q.s, m = q.m; [R.th, R.o] = C.it[q.j || 0]; R.s = s; R.m = m; R.real = r6(m * s); R.u1 = q.u1 || bigU(s); R.one = inU(s, R.u1); R.uR = q.uR || (R.u1 === "cm" ? bigU(R.real) : inU(R.real, "km") >= 1 && bigU(R.real) === "km" ? "km" : bigU(R.real)); R.rT = lenT(R.real, R.uR); R.rH = nw(R.rT); R.sT = `1 : ${vs(s)}`; R.sH = nw(R.sT); R.oT = lenT(s, R.u1); R.oH = nw(R.oT); R.mH = aH(m, "cm"); const md = C.md, on = `on the ${C.d}`;
    R.txt = K === "find" ? `${R.th} is ${R.mH} long ${on}. The real one is ${R.rH} long.` : K === "out" ? md ? `A model car is made to a scale of ${R.sH}. The model is ${R.mH} long.` : `A ${C.d} has a scale of ${R.sH}. ${R.th} is ${R.mH} long ${on}.` : md ? `A model car is made to a scale of ${R.sH}. The real car is ${R.rH} long.` : `A ${C.d} has a scale of ${R.sH}. ${R.th} is really ${R.rH} long.`; return R;
  }
  const shade = (C, f0, f1_) => near0(f0, f1_) ? "the same" : f1_ > f0 ? C.up : C.dn, shr = V => V[0] / (V[0] + V[1]);

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["bx0", "bx1", "bx2", "bx3", "big", "rat", "tot0", "cv", "cnt", "box", "ans", "tot", "frac", "bx", "nd", "add", "b0", "b1", "fit", "mk", "left", "xb", "back", "mat", "fst", "say", "many", "unit", "far", "oth", "one", "sc"];
  const STEPS = { same:stepsSame, rev:stepsRev, share:stepsShare, pay:stepsShare, hid:stepsHid, per:stepsHid, know:stepsKnow, frac:stepsKnow, more:stepsMore, most:stepsMost, join:stepsJoin, bef:stepsBef, out:stepsScale, in:stepsScale, find:stepsFind };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const easyL = q => q.l === "sweet" || q.l === "mild";

  /* where does the amount go? Each wrong place is told in the words that would be true of it */
  const plW = (T, V, p) => p === "all" ? V.length > 2 ? "All three bars" : "Both bars" : p[0] === "p" ? T.bar[+p[1]] : V.length > 2 ? T.people ? `The gap after ${T.n[+p[1]]}` : `The gap after ${T.w[+p[1]]}` : "The gap";
  const plN = (T, V, p) => p === "all" ? `${lotsW(V.length)} bars` : p[0] === "p" ? T.people ? T.bar[+p[1]] : `${T.w[+p[1]]}` : "the gap";
  function putAsk(T, V, pl, A, first, ls){
    const why = {}; plL(V).forEach(p => { why[p] = p === pl ? Yes(`${isP(T, p, A)}.`) : `That would mean ${Q_(cutDot(sayP(T, p, A, ls && p[0] === "g")))}. But ${isP(T, pl, A)}. Try again.`; });
    return { q:first, ms:700, keep:true, ok:pl, opts:plL(V).map(p => [p, plW(T, V, p)]), why };
  }
  const cutDot = s => s.replace(/\.(<\/span>)?$/, "$1");
  const putStep = (add, id, t, T, V, pl, A, first, ls, o) => add(id, t, `Drag the ${plain0(A)} to where it goes.`, Object.assign({ hands:true, put:pl, dur:900, ask:putAsk(T, V, pl, A, first, ls) }, o || {}));
  const plain0 = h => h.replace(/<[^>]+>/g, "");
  /* one box: the amount shared by the boxes it goes with, not by some others */
  function boxAsk(q1, T, V, pl, N, u, f, o){
    const k = nP(V, pl), z = r6(N / k), B = sumL(V), L = [], ex = v => aX(v, u) && (!cntU(u) || isInt(v)), put = (n, w) => { const v = r6(N / n); if(n !== k && n > 0 && ex(v)) L.push([f(v), w, v]); };
    if(pl !== "all") put(B, `That shares it between all ${B} boxes. It only goes with ${k === 1 ? "1" : k}.`);
    V.map((v, i) => i).sort((a, b) => V[b] - V[a]).forEach(i => { if(pl !== "p" + i && V[i] > 1) put(V[i], `That shares it between ${T.bo(i)}. It goes with ${bxs(k)}.`); });
    if(k > 1) L.push([f(N), `That is what ${k === 2 ? "both boxes are" : `all ${k} boxes are`} worth together.`, N]);
    if(k > 1 && N - k > 0) L.push([f(r6(N - k)), "Share it equally between the boxes. Don’t take away.", N - k]);
    if(ex(r6(z * 2))) L.push([f(r6(z * 2)), k === 1 ? "It goes with just 1 box." : `${k} boxes of ${plain0(f(r6(z * 2)))} would be ${plain0(f(r6(z * 2 * k)))}.`, z * 2]);
    if(k === 1 && B > 1) L.push([f(r6(N * B)), "That is all of the boxes together.", N * B]);
    return askV(q1 || "What is <b>one box</b> worth?", [f(z), Yes(k === 1 ? "it goes with just 1 box." : `${plain0(f(N))} ÷ ${k}.`)], z, L, { u });
  }
  const boxW = (k, N, z, f) => k === 1 ? [LINE(`1 box = ${f(z)}`)] : [LINE(`${bxs(k)} = ${f(N)}`), LINE(`1 box = ${f(N)} ÷ ${k} = ${f(z)}`)];
  const gateW = (L, id) => L.map(x => Object.assign(x, { gate:id }));

  /* ---------------- tab 1 ---------------- */
  function stepsSame(add, q, R, set){
    const { T, V, S:L, N, f, u, B } = R, A = f(N), words = s => s.p === "all" ? "together" : s.p[0] === "p" ? T.people ? T.n[+s.p[1]] : T.w[+s.p[1]] : V.length > 2 ? `gap, ${T.people ? T.n[+s.p[1]] : T.w[+s.p[1]]}` : "the gap";
    L.forEach((s, i) => {
      putStep(add, "pt" + i, ["First story", "Second story", "Third story", "Fourth story"][i], T, V, s.p, A, `${Q_(s.s)}<br>Where does the ${A} go?`, q.ls, { si:i });
      add("bx" + i, "One box", `Count the boxes it goes with.`, { si:i, ask:Object.assign(boxAsk("", T, V, s.p, N, u, f), { ms:1500 }), w:[LINE(`${cap(words(s))}: ${s.n === 1 ? `1 box = ${f(s.z)}` : `${f(N)} ÷ ${s.n} = ${f(s.z)}`}`, { gate:"bx" + i })] });
      if(set.tem && i === 1 && s.p !== "all") add("wr", "What went wrong?", "Look at where the card is.", { si:i, ask:askD(`A student says, “One box is ${f(N)} ÷ ${B}, because there are ${B} boxes.” What went wrong?`, [[`The ${A} doesn’t go with all of them`, Yes(`in this story it goes with ${bxs(s.n)}.`)], ["Nothing. There are that many boxes", `Count the boxes that the ${A} goes with.`], ["They should multiply", `Then one box would be worth more than the ${A}.`]]) });
    });
    const bst = L[R.best], sh = s => s.p === "all" ? T.people ? `When it was for ${lotsW(V.length)} of them together` : `When it was ${T.whole}` : s.p[0] === "p" ? T.people ? `When it was just ${T.n[+s.p[1]]}’s` : `When it was just the ${T.w[+s.p[1]]}` : V.length > 2 ? `When it was the gap after ${T.people ? T.n[+s.p[1]] : T.w[+s.p[1]]}` : "When it was the gap";
    add("big", "The same amount, different boxes", `Every row is ${plain0(A)} long.`, { ask:askD(`The ${A} never changed. When was one box worth the <b>most</b>?`, [[sh(bst), Yes(`only ${bxs(bst.n)} shared the ${A}.`)]].concat(L.filter(s => s !== bst).sort((a, b) => b.n - a.n).map(s => [sh(s), `Then ${s.n} boxes shared it, so each one was only ${f(s.z)}.`])), { n:4, ms:1100 }) });
    if(set.what) add("read", "What to ask first", "In every story like these.", { ask:askD("The ratio and the amount were the same each time. What do you have to find out first?", [["Which boxes the amount goes with", Yes("then you know how many boxes share it.")], ["The total", "The total isn’t always told, and you can find one box without it."], ["Which number is bigger", "That doesn’t tell you which boxes the amount goes with."]]) });
    add("live", "Explore", "Drag the card to another place.", liveD());
  }
  function stepsRev(add, q, R, set){
    const { T, V, pl, N, f, u, k, z, am } = R, A = f(N), oth = plL(V).filter(p => p !== pl && nP(V, p) !== k), O = shufBy(q, oth, "st").sort((a, b) => (b[0] === "g") - (a[0] === "g")).slice(0, 2);
    add("sto", "Read the picture", "Look at what the bracket covers.", { ask:askD("Which story fits the picture?", [[sayP(T, pl, A, q.ls), Yes(`${isP(T, pl, A)}.`)]].concat(O.map(p => [sayP(T, p, A, 0), `Then the ${A} would go with ${bxs(nP(V, p))}. In the picture it goes with ${k}.`]))) });
    add("box", "One box", easyL(q) ? k === 1 ? "It goes with just 1 box." : `Share it between ${k} boxes.` : "Count the boxes it goes with.", { ask:Object.assign(boxAsk("", T, V, pl, N, u, f), { ms:1500 }), w:gateW(boxW(k, N, z, f), "box") });
    ansStep(add, q, R, q.i === +pl[1] && pl[0] === "p" ? V.findIndex((v, i) => "p" + i !== pl) : q.i);
    if(set.what) add("tot", "Altogether", "All of the boxes.", { ask:totAsk(T, R), w:[LINE(`Total: ${R.B} × ${f(z)} = ${f(R.tot)}`, { gate:"tot" })] });
    add("live", "Explore", "Drag the card to another place.", liveD());
  }

  /* how much one of them gets */
  const mulT = (n, z, f) => n === 1 ? f(z) : `${n} × ${f(z)} = ${f(r6(n * z))}`;
  function ansStep(add, q, R, i, o){
    const { T, V, z, am, f, u, N, pl, tot } = R, j = V.map((v, x) => x).filter(x => x !== i), nm = T.bo || (x => bxs(V[x]));
    const L = j.map(x => [f(am[x]), `That is ${nm(x)}.`, am[x]]); if(pl[0] === "g") L.unshift([f(N), "That is the gap, not the whole bar.", N]); L.push([f(z), "That is one box.", z], [f(r6(am[i] + z)), `Count the boxes again: there ${V[i] === 1 ? "is" : "are"} ${V[i]}.`, am[i] + z], [f(tot), "That is everything together.", tot]);
    add("ans", T.people ? `${T.n[i]}’s amount` : cap(plain0(R.H ? R.n[i] : T.w[i])), "Every box is worth the same.", { ask:askV(T.qi(i), [f(am[i]), Yes(`${bxs(V[i])} of ${plain0(f(z))}.`)], am[i], L, { u:u === "°" ? "" : u, ms:900 }), w:V.map((v, x) => LINE(`${R.n[x]}: ${mulT(v, z, f)}`, { gate:"ans", ans:x === i || !(o && o.one) })).concat(o && o.w ? o.w : []) });
  }
  const totAsk = (T, R) => { const { V, z, f, u, N, tot, am, pl, B } = R, hi = Math.max(...am), L = [[f(hi), "That is just one of the bars.", hi], [f(r6(tot + (pl[0] === "g" ? N : z))), pl[0] === "g" ? `The gap doesn’t count. Count only the coloured boxes: ${B}.` : `Count the boxes again: there are ${B}.`, tot + (pl[0] === "g" ? N : z)], [f(N), pl[0] === "g" ? "That is the gap." : "That is what you were told: just one bar.", N], [f(r6(tot - z)), `Count the boxes again: there are ${B}.`, tot - z]]; return askV(T.qt, [f(tot), Yes(`${B} boxes of ${plain0(f(z))}.`)], tot, L, { u }); };

  /* ---------------- tab 2 ---------------- */
  function stepsShare(add, q, R, set){
    const { T, V, B, N, z, am, f, u, tot } = R, A = f(N), n = V.length, i = q.i;
    if(q.kind === "pay") add("rat", "The ratio first", "They share it in the same ratio as they paid.", { ask:askR(`What is ${RT(q.a, q.b)} in simplest form?`, [V, Yes(`each number ÷ ${R.h}.`)], [[[V[1], V[0]], `That is ${T.n[1]} to ${T.n[0]}.`], [[q.a - 1, q.b - 1], "Taking 1 from each changes the ratio."], [[V[0], V[1] + V[0]], `That compares ${T.n[0]} with both together.`]]), w:[LINE(`${RT(q.a, q.b)} = ${RT(...V)}`, { gate:"rat" })] });
    putStep(add, "put", "Where does it go?", T, V, "all", R.A0, `Where does the ${R.A0} go?`, 0);
    if(q.u0){ const fc = UN[q.u0][1] / UN[u][1], w = uW(u, 2); add("cv", "Use a smaller unit", `${R.A0} ÷ ${B} isn’t a whole number.`, { ask:askV(`How many ${w} are in ${R.A0}?`, [A, Yes(`${vs(q.N)} × ${vs(fc)}.`)], N, fc === 60 ? [[f(q.N * 100), `There are 60 ${w} in an hour, not 100.`, q.N * 100], [f(q.N * 10), `There are 60 ${w} in an hour, not 10.`, q.N * 10]] : [[f(r6(q.N * fc / 10)), `There are ${vs(fc)} ${w} in ${aH(1, q.u0)}.`, q.N * fc / 10], [f(q.N * fc * 10), `There are ${vs(fc)} ${w} in ${aH(1, q.u0)}.`, q.N * fc * 10]]), w:[LINE(`${R.A0} = ${A}`, { gate:"cv" })] }); }
    if(easyL(q)) add("cnt", "Count the boxes", "How many boxes share it?", { ask:cntAsk(T, V, "all", A), w:[LINE(`${V.join(" + ")} = ${bxs(B)}`, { gate:"cnt" })] });
    add("box", "One box", `Share it between all of the boxes.`, { ask:Object.assign(boxAsk("", T, V, "all", N, u, f), { ms:1700 }), w:gateW(boxW(B, N, z, f), "box") });
    if(set.tem) { const m = Math.max(...V), v = r6(N / m); add("wr", "What went wrong?", "Look at which boxes share it.", { ask:askD(`A student says one box is ${nw(`${plain0(A)} ÷ ${m}`)}. What went wrong?`, [[`They only counted ${T.people ? `${T.n[hiV(V)]}’s boxes` : `the boxes of ${T.w[hiV(V)]}`}`, Yes(`the ${A} is shared by all ${B} boxes.`)], ["Nothing. That is right", `Then ${m} boxes would use up all of the ${A}, with nothing left for the others.`], ["They should multiply", `Then one box would be worth more than the ${A}.`]]) }); }
    ansStep(add, q, R, i);
    if(set.what){
      const W = V.slice(); if(W[0] > 1){ W[0]--; W[n - 1]++; } else { W[0]++; W[n - 1]--; } const w = W.map(v => r6(v * z)), s = simR(W);
      if(W.every(v => v > 0) && !eqR(W, V)) add("chk", "Two things to check", "The total, and the ratio.", { ask:askD(`Another student shares it as ${listAnd(w.map(v => f(v)))}. Is that right?`, [[`No: it adds up, but the ratio is ${RT(...s)}`, Yes(`check both. The shares must add up to ${plain0(A)} and be in the ratio ${RT(...V)}.`)], [`Yes: it adds up to ${A}`, `It does add up. But is ${RT(...w)} the same as ${RT(...V)}?`], [`No: it doesn’t add up to ${A}`, `${w.map(v => plain0(f(v))).join(" + ")} is ${plain0(A)}.`]]), w:[LINE(`Check: ${am.map(v => f(v)).join(" + ")} = ${A}`, { gate:"chk" })] });
      if(!easyL(q)){ const a = rat(V[i], B), r = rat(V[i], B - V[i]), o = V.map((v, x) => x).filter(x => x !== i)[0], b = rat(V[o], B); add("frac", "Another way", "Count the boxes.", { ask:askD(`What <b>fraction</b> of the ${A} ${T.people ? `does ${T.n[i]} ${CP[q.c].v}` : `${T.u === "" ? "are" : "is"} ${T.w[i]}`}?`, [[FR(a.n, a.d), Yes(`${V[i]} of the ${B} boxes. ${FR(a.n, a.d)} of ${plain0(A)} is ${plain0(f(am[i]))} too.`)], [r.d === 1 ? vs(r.n) : FR(r.n, r.d), `That compares with the other${n > 2 ? "s" : ""}, not with all of it.`], [FR(b.n, b.d), T.people ? `That is ${T.n[o]}’s part.` : T.u === "" ? `Those are the ${T.w[o]}.` : `That is the ${T.w[o]}.`], [FR(1, B), "That is just one box."]]), w:[LINE(`${FR(a.n, a.d)} of ${A} = ${f(am[i])}`, { gate:"frac" })] }); }
    }
    add("live", "Explore", "Change the ratio or the amount.", liveD());
  }
  function cntAsk(T, V, pl, A){
    const k = nP(V, pl), B = sumL(V), hi = Math.max(...V), L = []; if(pl !== "all") L.push([vs(B), `That is every box. The ${A} only goes with some of them.`, B]); V.forEach((v, i) => { if(pl !== "p" + i) L.push([vs(v), `That is just ${T.bo(i)}.`, v]); }); L.push([vs(k + 1), "Count them again.", k + 1], [vs(V.length), "That is how many bars there are.", V.length]);
    return askV(`How many boxes does the ${A} go with?`, [vs(k), Yes(pl === "all" ? `${V.join(" + ")}.` : pl[0] === "g" ? `${hi} − ${V[+pl[1]]}.` : "count them in the picture.")], k, L);
  }
  function stepsHid(add, q, R, set){
    const { H, V, B, N, z, f, u } = R, A = f(N);
    add("tot0", "What is the total?", "The question doesn’t say it.", { ask:askV(H.qa, [A, Yes(H.yes)], N, H.bad.map(b => [f(b[0]), b[1], b[0]])), w:[LINE(`${V.length > 2 ? "All three" : "Both"}: ${A}`, { gate:"tot0" })] });
    add("box", "One box", `Share it between all of the boxes.`, { ask:Object.assign(boxAsk("", R.T, V, "all", N, "", f), { ms:1700 }), w:gateW(boxW(B, N, z, f), "box") });
    ansStep(add, q, R, q.i);
    if(set.what && q.kind === "per") add("chk", "Check it", "All the way round.", { ask:askD(`How can you check with the perimeter?`, [[`${f(R.am[0])} + ${f(R.am[1])}, then double it`, Yes(`that is ${plain0(f(q.N))}.`)], [`${f(R.am[0])} + ${f(R.am[1])}`, `That is ${plain0(f(N))}: only halfway round.`], [`${f(R.am[0])} × ${f(R.am[1])}`, "That is the area."]]) });
    if(set.what && q.h === "tri") { const m = Math.max(...R.am), nam = m === 90 ? "right-angled" : m > 90 ? "obtuse-angled" : "acute-angled"; add("chk", "What kind of triangle?", "Look at the biggest angle.", { ask:askD("What kind of triangle is it?", [[cap(nam), Yes(`its biggest angle is ${plain0(f(m))}.`)]].concat(["right-angled", "obtuse-angled", "acute-angled"].filter(x => x !== nam).map(x => [cap(x), `Its biggest angle is ${plain0(f(m))}.`]))) }); }
    add("live", "Explore", "Change the ratio or the amount.", liveD());
  }

  /* ---------------- tab 3 ---------------- */
  function stepsKnow(add, q, R, set){
    const { T, V, B, N, z, k, pl, f, u } = R, A = f(N), P2 = plN(T, V, pl);
    if(q.kind === "frac"){ const r = R.fr; add("rat", "The ratio first", `One bar is ${plain0(R.kH).length > 9 ? "a part of" : "compared with"} the other.`, { ask:askR(`What is the ratio of ${T.people ? `${T.n[0]} to ${T.n[1]}` : `${T.w[0]} to ${T.w[1]}`}?`, [V, Yes(`for every ${bxs(V[1])} of the second bar there ${V[0] === 1 ? "is" : "are"} ${V[0]} in the first.`)], [[[V[1], V[0]], "That is the other way round."], [V[0] < V[1] ? [V[0], V[0] + V[1]] : [V[0], V[0] - V[1]], V[0] < V[1] ? "That compares the first with both together." : "Compare the two bars, not the extra."], [[V[0], V[1] + 1], "Count the boxes again."]]), w:[LINE(RT(...V), { gate:"rat" })] }); }
    putStep(add, "put", "Where does it go?", T, V, pl, A, `${Q_(R.say)}<br>Where does the ${A} go?`, q.ls);
    if(easyL(q)) add("cnt", "Count the boxes", `Only the ones the ${plain0(A)} goes with.`, { ask:cntAsk(T, V, pl, A), w:[LINE(pl[0] === "g" ? `${Math.max(...V)} − ${V[+pl[1]]} = ${bxs(k)}` : `${T.n[+pl[1]]}: ${bxs(k)}`, { gate:"cnt" })] });
    add("box", "One box", easyL(q) ? k === 1 ? "It goes with just 1 box." : `Share it between ${k} boxes.` : "Count the boxes it goes with.", { ask:Object.assign(boxAsk("", T, V, pl, N, u, f), { ms:1700 }), w:gateW(boxW(k, N, z, f), "box") });
    if(set.tem && k !== B) add("wr", "What went wrong?", `Look at where the ${plain0(A)} is.`, { ask:askD(`A student says one box is ${nw(`${plain0(A)} ÷ ${B}`)}, because there are ${B} boxes. What went wrong?`, [[`The ${A} isn’t the total`, Yes(`${isP(T, pl, A)}, so it goes with ${bxs(k)}.`)], ["Nothing. That is right", `Then all ${B} boxes together would be ${plain0(A)}.`], ["They should multiply", `Then one box would be worth more than the ${A}.`]]) });
    ansStep(add, q, R, q.i);
    add("tot", "Altogether", "All of the boxes.", { ask:totAsk(T, R), w:[LINE(`Total: ${B} × ${f(z)} = ${f(R.tot)}`, { gate:"tot" })] });
    add("live", "Explore", "Drag the card to another place.", liveD());
  }

  /* ---------------- tab 4 ---------------- */
  function stepsMore(add, q, R, set){
    const { C, V, H, s, o, z, nd, d, f } = R, W = C.w, wd = { 0:`more ${W[0]}`, 1:`more ${W[1]}`, s:"nothing" }, ok = String(o), nDif = r6(H[s] - (V[s] - V[o])), L = [];
    add("vote", "Does it match?", "You can change your mind later.", { ask:holdA(`Does it match ${RT(...V)}? What does it need?`, [["0", `More ${W[0]}`], ["1", `More ${W[1]}`], ["s", "Nothing: it matches"]]) });
    const zo = r6(H[o] / V[o]), zs = r6(H[s] / V[o]);
    add("bx", "Start with the one that can stay", `The ${W[s]} is ${bxs(V[s])}.`, { ask:askV(`Leave the ${W[s]} as it is. ${f(H[s])} makes ${bxs(V[s])}. What is one box?`, [f(z), Yes(V[s] === 1 ? "it is all in 1 box." : `${plain0(f(H[s]))} ÷ ${V[s]}.`)], z, [aX(zs, "g") ? [f(zs), `That uses the ${W[o]}’s number of boxes.`, zs] : null, [f(r6(H[s] / R.B)), `That shares it between both bars. It is just the ${W[s]}.`, H[s] / R.B], [f(H[s]), `That is all ${V[s]} boxes.`, H[s]], [f(r6(z + 1)), `${bxs(V[s])} of ${plain0(f(r6(z + 1)))} would be ${plain0(f(r6(V[s] * (z + 1))))}.`, z + 1], [f(r6(z * 2)), `${bxs(V[s])} of ${plain0(f(r6(z * 2)))} would be ${plain0(f(r6(V[s] * z * 2)))}.`, z * 2]].filter(x => x && isInt(r6(x[2] * 4)))), w:[LINE(`${cap(W[s])}: ${bxs(V[s])} = ${f(H[s])}`, { gate:"bx" }), V[s] > 1 ? LINE(`1 box = ${f(z)}`, { gate:"bx" }) : null].filter(Boolean) });
    add("nd", `How much ${W[o]} goes with it?`, "The boxes are all the same size.", { ask:askV(`How much ${W[o]} matches ${f(H[s])} of ${W[s]}?`, [f(nd), Yes(V[o] === 1 ? "1 box." : `${V[o]} boxes of ${plain0(f(z))}.`)], nd, [nDif > 0 ? [f(nDif), `That keeps the numbers ${Math.abs(V[s] - V[o])} apart, as in ${RTt(...V)}. A ratio is about how many boxes.`, nDif] : null, [f(H[s]), `Then there would be the same amount of each.`, H[s]], [f(r6(nd + z)), `That is ${bxs(V[o] + 1)}.`, nd + z], [f(H[o]), "That is what you have now.", H[o]]]), w:[LINE(`${cap(W[o])}: ${mulT(V[o], z, f)}`, { gate:"nd" })] });
    add("add", "How much more?", "You have some already.", { tipNow:() => `You have some already.${verdict("vote", wd, ok)}`, ask:askV(`You have ${f(H[o])} of ${W[o]}. How much <b>more</b> do you need?`, [f(d), Yes(`${vs(nd)} − ${vs(H[o])}.`)], d, [[f(nd), `That is how much you need altogether. You have ${plain0(f(H[o]))} already.`, nd], [f(r6(nd + H[o])), "Take away what you have already.", nd + H[o]], [f(r6(d + 1)), `Then there would be ${plain0(f(r6(nd + 1)))}.`, d + 1]]), w:[LINE(`${f(nd)} − ${f(H[o])} = ${f(d)} more`, { gate:"add", ans:true })] });
    if(set.tem && nDif > 0 && !near0(nDif, nd)){ const X = s ? [nDif, H[1]] : [H[0], nDif], g = C.k ? shade(C, shr(V), shr(X)) : ""; add("wr", "What went wrong?", "Check it with the boxes.", { ask:askD(`A student uses ${f(nDif)} of ${W[o]}, because ${V[s]} and ${V[o]} are ${Math.abs(V[s] - V[o])} apart. What went wrong?`, [[`A ratio isn’t about how far apart they are`, Yes(`${RTt(...X)} is ${eqR(simR(X.map(v => r6(v * 100))), X) ? "not the same ratio" : `${RTt(...simR(X.map(v => r6(v * 100))))}, not ${RTt(...V)}`}.${g ? ` It would be ${g}.` : ""}`)], ["Nothing. That is right", `Is ${RTt(...X)} the same as ${RTt(...V)}?`], [`They should use as much ${W[o]} as ${W[s]}`, `Then it would be 1 : 1.`]]) }); }
    add("live", "Explore", "Change how much there is of each.", liveD());
  }
  function stepsMost(add, q, R, set){
    const { C, V, H, X, s, o, z, zo, tot, left, f, us } = R, W = C.w, wd = { 0:`the ${W[0]}`, 1:`the ${W[1]}`, s:"both at once" };
    add("vote", "What runs out first?", "You can change your mind later.", { ask:holdA(`Mix as much as you can at ${RT(...V)}. Which will you run out of first?`, [["0", `The ${W[0]}`], ["1", `The ${W[1]}`], ["s", "Both at the same time"]]) });
    [0, 1].forEach(i => { const j = 1 - i, x = X[i]; add("b" + i, `Use all of the ${W[i]}`, `At ${RTt(...V)}, how many boxes does it fill?`, { ask:askV(`If all ${f(H[i])} of the ${W[i]} goes in, how much is one box?`, [f(x), Yes(V[i] === 1 ? "it is all in 1 box." : `${plain0(f(H[i]))} ÷ ${V[i]}.`)], x, [[f(r6(H[i] / V[j])), `That shares it between ${bxs(V[j])}. The ${W[i]} is ${V[i]}.`, H[i] / V[j]], [f(H[i]), `That is ${V[i] === 1 ? "right only if it is 1 box" : `all ${V[i]} boxes`}.`, H[i]], [f(r6(x + 1)), `${bxs(V[i])} of ${plain0(f(r6(x + 1)))} would be ${plain0(f(r6(V[i] * (x + 1))))}.`, x + 1], [f(r6(x + 2)), `${bxs(V[i])} of ${plain0(f(r6(x + 2)))} would be ${plain0(f(r6(V[i] * (x + 2))))}.`, x + 2]].filter(a => isInt(r6(a[2] * 2)))), w:[LINE(`All the ${W[i]}: 1 box = ${f(x)}`, { gate:"b" + i })] }); });
    add("fit", "One size of box", "Both bars must use the same box.", { ask:askD("How big can the box be?", [[f(z), Yes(`the ${W[s]} is all used then, and there is enough ${W[o]}.`)], [f(zo), `Then you would need ${plain0(f(r6(V[s] * zo)))} of ${W[s]}. There is only ${plain0(f(H[s]))}.`], [`${f(X[0])} and ${f(X[1])}`, "The boxes in both bars must be the same size, or the ratio changes."]]), w:[LINE(`Same box for both: ${f(z)}`, { gate:"fit" })] });
    add("mk", "How much does it make?", "Count all of the boxes.", { ask:askV(`How much ${C.mk} can you make?`, [f(tot), Yes(`${R.B} boxes of ${plain0(f(z))}.`)], tot, [[f(H[0] + H[1]), "That uses all of both. Then it wouldn’t match the ratio.", H[0] + H[1]], [f(r6(R.B * zo)), `There isn’t enough ${W[s]} for boxes that big.`, R.B * zo], [f(r6(tot - z)), `Count the boxes again: there are ${R.B}.`, tot - z]]), w:[LINE(cap(V.map((v, i) => `${W[i]} ${f(us[i])}`).join(", ")), { gate:"mk" }), LINE(`${R.B} × ${f(z)} = ${f(tot)}`, { gate:"mk", ans:true })] });
    add("left", "What is left over?", `Look at the end of the ${W[o]}.`, { tipNow:() => `Look at the end of the ${W[o]}.${verdict("vote", wd, String(s))}`, ask:askD("What is left over?", [[`${f(left)} of ${W[o]}`, Yes(`${vs(H[o])} − ${vs(us[o])}.`)], [`${f(left)} of ${W[s]}`, `The ${W[s]} is all used up.`], [`Nothing`, `${plain0(f(us[o]))} of the ${W[o]} is used, and there was ${plain0(f(H[o]))}.`]]), w:[LINE(`Left over: ${f(left)} of ${W[o]}`, { gate:"left" })] });
    if(set.what) add("small", "Which one runs out?", "Compare the two boxes.", { ask:askD(`How can you tell which one runs out first?`, [["The one that fills smaller boxes", Yes("share each amount between its own boxes, and compare.")], ["The one there is less of", H[s] < H[o] ? `Here it is. But it also depends on how many boxes each one has to fill.` : `Here there is ${H[s] === H[o] ? "as much" : "more"} ${W[s]}, and it still runs out first.`], ["The one with more boxes", V[s] > V[o] ? "Here it is. But if there is plenty of it, it won’t run out." : `Here the ${W[s]} has fewer boxes, and it still runs out first.`]]) });
    add("live", "Explore", "Change how much there is of each.", liveD());
  }
  function stepsJoin(add, q, R, set){
    const { C, V, B, N, z, am, x, now, W, s, w } = R, e = q.e, un = C.un, f = v => vs(v), k = x * V[1] / V[0];
    add("box", "One box", `The boxes together are ${N} ${un}.`, { ask:Object.assign(boxAsk("How many are in <b>one box</b> to begin with?", { people:false, w, n:R.n, bo:i => `the ${bxs(V[i])} of ${w[i]}` }, V, "all", N, "", f), { ms:1500 }), w:[LINE(`1 box = ${N} ÷ ${B} = ${z}`, { gate:"box" })] });
    add("xb", `${x} more is how many boxes?`, `A box is ${z} ${un}.`, { ask:askV(`${x} more ${w[0]}. How many more <b>boxes</b> is that?`, [vs(e), Yes(`${x} ÷ ${z}.`)], e, [[vs(x), `A box isn’t 1. It is ${z} ${un}.`, x], [vs(e + 1), `${bxs(e + 1)} would be ${z * (e + 1)}.`, e + 1], [vs(z), `That is how many are in a box.`, z]]), w:[LINE(`${x} more = ${bxs(e)}`, { gate:"xb" })] });
    const sm = RTt(...s) !== RTt(...W); add("rat", "The new ratio", "Count the boxes now.", { ask:askR(`What is the ratio of ${w[0]} to ${w[1]} now, in simplest form?`, [s, Yes(sm ? `${W[0]} boxes to ${W[1]}, which is ${RTt(...s)}.` : `${W[0]} ${W[0] === 1 ? "box" : "boxes"} to ${W[1]}.`)], [[[V[0] + x, V[1]], `${x} ${w[0]} isn’t ${x} boxes. It is ${bxs(e)}.`], [V, `That is the old ratio. Only the ${w[0]} went up.`], [[W[0], V[1] + e], `No ${w[1]} joined. Only the ${w[0]} went up.`]], { eq:true }), w:[LINE(`${RT(...now)} = ${RT(...s)}`, { gate:"rat", ans:true })] });
    if(set.what && isInt(k) && k !== x) add("back", "Back to the old ratio", `${now[0]} ${w[0]} must be ${bxs(V[0])} again.`, { ask:askV(`How many more <b>${w[1]}</b> would make it ${RT(...V)} again?`, [vs(k), Yes(`${now[0]} ${w[0]} need ${now[0]} ÷ ${V[0]} × ${V[1]} = ${am[1] + k} ${w[1]}.`)], k, [[vs(x), `The same number keeps the difference, not the ratio. ${RTt(now[0], now[1] + x)} isn’t ${RTt(...V)}.`, x], [vs(am[1] + k), `That is how many ${w[1]} there would be altogether.`, am[1] + k], [vs(z), `That is one box of ${w[1]}. It isn’t enough.`, z]].filter(a => a[2] !== z || z < k)) });
    add("live", "Explore", "Make a mix, and change it.", liveD());
  }
  function stepsBef(add, q, R, set){
    const { C, V0, W0, V, W, m1, m2, e, z, x, first, oth, w } = R, un = C.un, f = v => vs(v);
    add("same", "What stays the same?", "Read the story again.", { ask:askD("Which bar is the same length before and after?", [[`The ${w[1]}`, Yes(`no ${w[1]} came or went.`)], [`The ${w[0]}`, `${x} more ${w[0]} came.`], ["Neither of them", `Only the ${w[0]} changed.`]]) });
    if(m1 > 1 || m2 > 1){ const both = m1 > 1 && m2 > 1, bf = m1 > 1, O = bf ? V0 : W0, M = bf ? m1 : m2, G_ = bf ? V : W, S3 = { 2:"in two", 3:"into three", 4:"into four" }[M] || `into ${M}`;
      add("mat", "Make the boxes match", `The ${w[1]} need the same boxes before and after.`, { ask:askR(`Cut every box ${S3} in the <b>${bf ? "before" : "after"}</b> bars. What is ${RT(...O)} now?`, [G_, Yes(`every box became ${wN(M)}.`)], [[[O[0], O[1] * M], `The ${w[0]} are cut too.`], [[O[0] + M, O[1] + M], `Cutting makes ${M} times as many. It doesn’t add ${M}.`], [O, "Count the smaller boxes."]]), w:[LINE(`${bf ? "Before" : "After"}: ${RT(...O)} = ${RT(...G_)}`, { gate:"mat" })] }); }
    add("xb", `${x} more is how many boxes?`, `Compare the two bars of ${w[0]}.`, { ask:askV(`How many more <b>boxes</b> of ${w[0]} are there after?`, [vs(e), Yes(`${W[0]} − ${V[0]}.`)], e, [[vs(x), `That is how many ${w[0]}, not how many boxes.`, x], [vs(W[0]), "That is all of them, after.", W[0]], [vs(e + 1), "Count them again.", e + 1], [vs(V[0]), "That is how many there were before.", V[0]]]), w:[LINE(`${x} more = ${bxs(e)}`, { gate:"xb" }), e === 1 ? LINE(`1 box = ${z}`, { gate:"xb" }) : null].filter(Boolean) });
    if(e > 1) add("bx", "One box", e === 1 ? "It is just 1 box." : `Share ${x} between ${e} boxes.`, { ask:askV("How many are in <b>one box</b>?", [vs(z), Yes(e === 1 ? `the 1 extra box is ${x}.` : `${x} ÷ ${e}.`)], z, [[vs(x * 2), "Look at how many boxes the extra ones fill.", x * 2], e > 1 ? [vs(x), `That is ${bxs(e)}.`, x] : [vs(r6(x / 2)), "It is one whole box.", x / 2], [vs(z + 1), e === 1 ? `The extra box is ${x}.` : `${bxs(e)} would be ${e * (z + 1)}.`, z + 1]].filter(a => isInt(a[2]))), w:[LINE(`1 box = ${z}`, { gate:"bx" })] });
    add("fst", "At first", "Look at the bars before.", { ask:askV(`How many ${w[0]} were there <b>at first</b>?`, [vs(first), Yes(`${bxs(V[0])} of ${z}.`)], first, [[vs(first + x), "That is how many there are after.", first + x], [vs(oth), `That is the ${w[1]}.`, oth], [vs(x), "That is how many came.", x], [vs(first + z), `Count the boxes again: there ${V[0] === 1 ? "is" : "are"} ${V[0]}.`, first + z]]), w:[LINE(`At first: ${mulT(V[0], z, f)}`, { gate:"fst", ans:true }), LINE(`Before: ${RT(first, oth)} = ${RT(...V0)}`, { gate:"fst" }), LINE(`After: ${RT(first + x, oth)} = ${RT(...W0)}`, { gate:"fst" })] });
    add("live", "Explore", "Make a mix, and change it.", liveD());
  }

  /* ---------------- tab 5 ---------------- */
  const UL = { cm:"centimetres", m:"metres", km:"kilometres" };
  const sayStep = (add, R, C) => add("say", "What does it say?", "The units are the same on both sides.", { ask:askD(`What does ${R.sH} mean?`, [[`1 cm on the ${C.d} is ${aH(R.s, "cm")} in real life`, Yes("a ratio compares amounts in the same units.")], [`1 cm on the ${C.d} is ${aH(R.s, "m")} in real life`, "The units must be the same on both sides: centimetres and centimetres."], [`The ${C.d} is ${aH(R.s, "cm")} wide`, `It compares the ${C.d} with real life. It doesn’t say how big the ${C.d} is.`]]), w:[LINE(`1 cm stands for ${aH(R.s, "cm")}`, { gate:"say" })] });
  function unitStep(add, R, C){ if(R.u1 === "cm") return; const { s, u1, one } = R, k = u1 === "km" ? 100000 : 100; add("unit", "A bigger unit", u1 === "km" ? `${vs(100000)} cm is 1 km.` : "100 cm is 1 m.", { ask:askV(`${aH(s, "cm")} is how many ${UL[u1]}?`, [R.oH, Yes(`${vs(s)} ÷ ${vs(k)}.`)], one, [[aH(r6(one * 10), u1), `${aT(r6(one * 10), u1)} is ${aT(s * 10, "cm")}.`, one * 10], [aH(r6(one / 10), u1), `${aT(r6(one / 10), u1)} is ${aT(s / 10, "cm")}.`, one / 10], [aH(s, u1), `The number changes when the unit does.`, s]]), w:[LINE(`${aH(s, "cm")} = ${R.oH}`, { gate:"unit" })] }); }
  const manyStep = (add, R, C, set) => add("many", "Too many boxes", `So use a number line, with one above it and one below.`, { ask:askD(`Draw the ${C.d} as <b>1</b> box. How many boxes would the real bar need?`, [[vs(R.s), Yes(R.s > 150 ? "nobody can draw that many. So use a number line instead of two bars." : "that is a lot of boxes to draw. A number line is easier.")], [vs(R.s / 10), `The scale is ${R.sH}, so 1 box goes with ${vs(R.s)}.`], ["1", `Then the ${C.d} would be as big as the real one.`]], { ms:1500 }) });
  function stepsScale(add, q, R, set){
    const C = R.C, { s, m, one, u1, oH, rH, mH, real, uR } = R, out = q.kind === "out"; sayStep(add, R, C); manyStep(add, R, C, set); unitStep(add, R, C);
    const jl = u1 === uR ? "" : ` = ${rH}`, prod = r6(m * one);
    if(out){ add("far", "The same above and below", `${plain0(mH)} is ${vs(m)} lots of 1 cm.`, { ask:askV(`${mH} on the ${C.d}. How long is ${R.o} really?`, [rH, Yes(`${vs(m)} lots of ${plain0(oH)}${u1 === uR ? "" : `, which is ${aT(prod, u1)}`}.`)], real, [[lenH(real * 10, uR), `That is ${vs(m)} lots of ${lenT(s * 10, u1)}.`, real * 10], [lenH(real / 10, uR), `That is ${vs(m)} lots of ${lenT(s / 10, u1)}.`, real / 10], [aH(r6(one + m), u1), `Don’t add. ${plain0(mH)} is ${vs(m)} lots of 1 cm, so multiply both by ${vs(m)}.`, inC(one + m, u1)]], { ms:1500 }), w:[LINE(`${vs(m)} × ${oH} = ${aH(prod, u1)}${jl}`, { gate:"far", ans:true })] }); }
    else { const r1 = r6(inU(real, u1)); add("far", "The same above and below", `How many lots of ${plain0(oH)}?`, { ask:askV(`${rH} in real life. How long is that on the ${C.d}?`, [mH, Yes(`${u1 === uR ? "" : `${plain0(rH)} is ${aT(r1, u1)}, and `}${aT(r1, u1)} ÷ ${plain0(oH)} = ${vs(m)}.`)], m, [[aH(r6(m * 10), "cm"), `That would be ${lenT(real * 10, uR)}.`, m * 10], [aH(r6(m / 10), "cm"), `That would be ${lenT(real / 10, uR)}.`, m / 10], [aH(r6(m + 2), "cm"), `That would be ${lenT((m + 2) * s, uR)}.`, m + 2], [aH(r6(m / 2), "cm"), `That would be ${lenT(m * s / 2, uR)}.`, m / 2]], { ms:1500 }), w:[u1 === uR ? null : LINE(`${rH} = ${aH(r1, u1)}`, { gate:"far" }), LINE(`${aH(r1, u1)} ÷ ${oH} = ${vs(m)}`, { gate:"far" }), LINE(`On the ${C.d}: ${mH}`, { gate:"far", ans:true })].filter(Boolean) }); }
    if(set.tem) add("wr", "What went wrong?", "Check the units.", { ask:askD(out ? `A student says, “${vs(m)} × ${vs(s)} = ${vs(m * s)}, so it is ${aH(m * s, "m")} long.” What went wrong?` : `A student says, “1 cm is ${aH(s, "m")}.” What went wrong?`, [["The number is in centimetres", Yes(`both sides of a scale are in the same unit.${out ? ` ${aT(m * s, "cm")} is ${plain0(rH)}.` : ` ${R.sT} means 1 cm goes with ${aT(s, "cm")}.`}`)], ["Nothing. That is right", out ? `That is ${aT(r6(m * s / 1000), "km")}. Is that sensible?` : `Then ${plain0(mH)} would be ${lenT(m * s * 100)}.`], ["They should divide", out ? "It is right to multiply. Look at the unit." : "Look at the unit."]]) });
    if(set.what && !C.md && isInt(m / 2 * 2)){ const s2 = s * 2; add("oth", "A different scale", "Each centimetre covers twice as much.", { ask:askV(`On a ${C.d} with a scale of ${nw(`1 : ${vs(s2)}`)}, how long would ${R.o} be?`, [aH(r6(m / 2), "cm"), Yes(`1 cm covers ${lenT(s2, u1 === "cm" ? undefined : u1)} now, so it takes half as many.`)], m / 2, [[aH(m * 2, "cm"), "Each centimetre covers more now, so it takes fewer of them.", m * 2], [mH, `Then ${R.o} would be twice as long in real life.`, m]]) }); }
    add("live", "Explore", "Drag the marker along the line.", liveD());
  }
  const inC = (v, u) => v * ({ cm:1, m:100, km:100000 }[u]);
  function stepsFind(add, q, R, set){
    const C = R.C, { s, m, one, u1, oH, rH, mH, real, uR } = R, r1 = r6(inU(real, u1));
    add("one", "Go back to 1 cm", `1 cm is ${mH} ÷ ${vs(m)}, so divide both.`, { ask:askV(`${mH} on the ${C.d} is ${rH}. How far is <b>1 cm</b>?`, [oH, Yes(`${aT(r1, u1)} ÷ ${vs(m)}.`)], s, [[lenH(s * 10, u1), `Then ${plain0(mH)} would be ${lenT(real * 10, uR)}.`, s * 10], [lenH(s / 10, u1), `Then ${plain0(mH)} would be ${lenT(real / 10, uR)}.`, s / 10], [lenH(real * m, uR), `1 cm is less than ${plain0(mH)}, so it is less than ${plain0(rH)}.`, real * m]], { ms:1500 }), w:[LINE(`${aH(r1, u1)} ÷ ${vs(m)} = ${oH}`, { gate:"one" })] });
    if(u1 !== "cm") add("unit", "Make the units match", u1 === "km" ? `1 km is ${vs(100000)} cm.` : "1 m is 100 cm.", { ask:askV(`${oH} is how many centimetres?`, [aH(s, "cm"), Yes(`${vs(one)} × ${vs(s / one)}.`)], s, [[aH(s / 10, "cm"), `That is ${lenT(s / 10, u1)}.`, s / 10], [aH(s * 10, "cm"), `That is ${lenT(s * 10, u1)}.`, s * 10], [aH(one, "cm"), "The number changes when the unit does.", one]]), w:[LINE(`${oH} = ${aH(s, "cm")}`, { gate:"unit" })] });
    add("sc", "Write the scale", "The same units on both sides, then no units.", { ask:askD(`What is the scale of the ${C.d}?`, [[R.sH, Yes(`1 cm goes with ${aT(s, "cm")}.`)], [nw(`1 : ${vs(one)}`), `That says 1 cm goes with ${aT(one, "cm")}. The units don’t match yet.`], [nw(`${vs(m)} : ${vs(r6(inU(real, uR)))}`), "Those are in different units."], [nw(`${vs(s)} : 1`), `Then the ${C.d} would be bigger than the real thing.`]]), w:[LINE(`Scale: ${R.sH}`, { gate:"sc", ans:true })] });
    if(set.tem && u1 !== "cm") add("wr", "What went wrong?", "Check the units.", { ask:askD(`A student writes the scale as ${nw(`1 : ${vs(one)}`)}. What does that say?`, [[`1 cm goes with ${aH(one, "cm")}`, Yes(`that would make ${R.o} only ${lenT(m * one, undefined)} long.`)], [`1 cm goes with ${oH}`, "In a ratio both sides are in the same unit."], [`${vs(one)} cm goes with 1 cm`, `The order is ${C.d}, then real life.`]]) });
    if(set.what) add("oth", "Use it again", "The scale works for every length.", { ask:askV(`Something else is ${aH(2 * m, "cm")} long on this ${C.d}. How long is it really?`, [lenH(2 * real, uR), Yes(`twice as long on the ${C.d}, so twice as long really.`)], 2 * real, [[rH, `That goes with ${plain0(mH)}.`, real], [lenH(real / 2, uR), `It is longer on the ${C.d}, so it is longer really.`, real / 2], [lenH(4 * real, uR), "Double it once.", 4 * real]]) });
    add("live", "Explore", "Drag the marker along the line.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const DRAWP = { same:pBars, rev:pBars, share:pBars, pay:pBars, hid:pBars, per:pBars, know:pBars, frac:pBars, more:pMore, most:pMost, join:pJoin, bef:pBef, out:pScale, in:pScale, find:pScale };
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); if(k === S.step && !G.card){ G.hd = null; G.D = null; } (L ? LIVEP[S.set.tab] : DRAWP[S.q.kind])(sp, k, b, L); if(L) sp.forEach(s => { s.k = "L" + s.k; }); return sp; }
  const rvC = (k, id) => G.card || IDX[id] == null ? 0 : rv(k, id), pgC = (k, id, a, b) => G.card || IDX[id] == null ? 0 : pg(k, id, a, b), on = (k, id) => !G.card && IDX[id] != null && k >= IDX[id], IDK = "?";
  const CA = { f:"#fed7aa", c:"#c2410c", i:"#7c2d12" };

  /* ---------------- where the card with the amount is ---------------- */
  const mvOn = () => !!(S.mv && S.run && S.run.mv), setW = (k, W) => { if(k === S.step && !G.card) G.W1 = W; };
  const putId = k => ST[k] && ST[k].put ? ST[k].id : "", isPut = () => !!putId(S.step);
  /* id: the step that asks where it goes; pl the right place; from: where it was before that step */
  function cardAt_(k, id, pl, from){
    const i = IDX[id]; if(G.card || i == null || k < i) return null; const v = S.votes[id];
    if(k === i){
      if(S.drag && S.drag.chip && k === S.step) return { at:S.drag.at, lift:true, grip:true };
      if(mvOn() && k === S.step) return { mv:[S.mv.from, S.mv.to, ease(S.mv.t)], grip:true };
      if(v == null) return from ? { mv:[from, "tray", ease(seg(G.e, 0, .6))], grip:true } : { at:"tray", grip:true, o:seg(G.e, .2, .8) }; return { at:v, grip:v !== pl, bad:v !== pl ? v : "" };
    }
    if(k === i + 1) return v === pl ? { at:pl } : { mv:[v == null ? "tray" : v, pl, ease(seg(G.e, 0, .7))] }; return { at:pl };
  }

  function pBars(sp, k, b){
    const R = S.R, q = S.q, K = q.kind, { V, u, N, C2, n } = R, u_ = G.u, f = v => aT(v, u), foot_ = [], M = { V, n, C:C2, u, card:G.card, text:f(N || 0) };
    if(G.card){ if(K === "frac") M.uncut = 1; if(K === "pay") M.join = { h:R.h, t:0 }; worthS(sp, b, M); return; }
    if(k === 0){ if(K === "frac") M.uncut = 1; if(K === "pay") M.join = { h:R.h, t:0 }; if(K === "hid" || K === "per") M.text = IDK; worthS(sp, b, M); return; }
    const eq = (L, t, a, c) => { M.foot = L.map(z => typeof z === "string" ? tS(z) : z).concat([tS("="), tS(t >= .5 ? a : IDK, t >= .5 ? c || COL.ans : COL.unk)]); };
    if(K === "same"){
      if(isS(k, "big") || isS(k, "read")){ pRows(sp, k, b); return; }
      const si = ST[k].si, s = R.S[si], id = "pt" + si, bx = "bx" + si, t = rvC(k, bx), c = cardAt_(k, id, s.p, si ? R.S[si - 1].p : null), A = f(N); if(c) Object.assign(M, c); M.pl = s.p; M.z = s.z; const put = isS(k, id), v = S.votes[id];
      M.zones = put ? v === s.p ? mvOn() ? 1 - S.mv.t : 0 : seg(G.e, .3, .9) : 0; if(S.drag && put) M.hot = S.drag.over; if(!put && k > IDX[id]){ M.t = t; M.t2 = seg(t, .72, 1); eq(s.n === 1 || t < .5 ? ["1 box"] : ["1 box", "=", `${A} ÷ ${s.n}`], t, f(s.z)); } setW(k, worthS(sp, b, M)); return;
    }
    const pl = R.pl, t = rvC(k, "box"), an = rvC(k, "ans"), tt = rvC(k, "tot"), z = R.z; M.pl = pl; M.z = z; M.t = t; M.t2 = seg(t, .72, 1); const A = f(N), A0 = q.u0 ? aT(q.N, q.u0) : A;
    if(K === "rev") M.at = pl;
    else if(K === "hid" || K === "per"){ M.at = "all"; M.text = rvC(k, "tot0") >= .5 ? A : IDK; M.wide = A; if(M.text === IDK) M.bad = "all"; }
    else {
      const v = S.votes.put, put = isS(k, "put"), c = cardAt_(k, "put", pl, null); if(c) Object.assign(M, c); M.zones = put ? v === pl ? mvOn() ? 1 - S.mv.t : 0 : seg(G.e, .3, .9) : 0; if(S.drag && put) M.hot = S.drag.over;
      if(q.u0){ M.text = rvC(k, "cv") >= .5 ? A : A0; M.wide = A.length > A0.length ? A : A0; }
      if(K === "frac") M.uncut = 1 - rvC(k, "rat"); if(K === "pay") M.join = { h:R.h, t:rvC(k, "rat") };
    }
    M.amt = V.map(() => an); M.tot = pl === "all" ? 0 : tt; M.totT = f(R.tot); if(M.at_ == null && !aX(z, u)) M.at_ = R.am.map(f);
    const i = q.i, nk = `${nP(V, pl)}`;
    if(isS(k, "rat")) M.foot = ratF2(R, K === "pay" ? rvC(k, "rat") >= .5 ? V : [q.a, q.b] : V, K === "pay" || rvC(k, "rat") >= .5);
    else if(isS(k, "tot0")) eq(["Total"], rvC(k, "tot0"), A);
    else if(isS(k, "cv")) eq([A0], rvC(k, "cv"), A);
    else if(isS(k, "cnt")){ const cn = rvC(k, "cnt"); M.foot = [tS(cn >= .5 ? `${nk} boxes`.replace(/^1 boxes/, "1 box") : "? boxes", cn >= .5 ? COL.ans : COL.unk), tS("="), tS(A)]; }
    else if(on(k, "box") && k < IDX.ans) eq(R.k === 1 || t < .5 && !IDX.cnt ? ["1 box"] : ["1 box", "=", `${A} ÷ ${R.k}`], t, f(z));
    else if(on(k, "ans")){ const id = curAt(k); if(id === "tot") eq(tt < .5 && !IDX.cnt ? ["Total"] : ["Total", "=", `${R.B} × ${f(z)}`], tt, f(R.tot)); else if(id === "frac"){ const r = rat(V[i], R.B), fr = rvC(k, "frac"); M.foot = fr >= .5 ? [["f", r.n, r.d, COL.ans], tS(`\u00a0of ${A}`), tS("="), tS(f(R.am[i]))] : [tS(IDK, COL.unk), tS(`\u00a0of ${A}`), tS("="), tS(f(R.am[i]))]; } else eq(V[i] === 1 || an < .5 && !IDX.cnt ? [`${n[i]}`] : [`${n[i]}`, "=", `${V[i]} × ${f(z)}`], an, f(R.am[i])); }
    setW(k, worthS(sp, b, M));
  }
  const curAt = k => ST[k] ? ST[k].id : "";
  const ratF2 = (R, V, ok) => { const L = []; R.n.forEach((x, i) => { if(i) L.push(tS(":")); L.push(tS(x, R.C2[i].c)); }); L.push(tS("=")); V.forEach((v, i) => { if(i) L.push(tS(":")); L.push(tS(ok ? vs(v, 3) : IDK, ok ? R.C2[i].c : COL.unk)); }); return L; };
  /* the same amount, cut into as many boxes as shared it: every row is the same length */
  function pRows(sp, k, b){
    const R = S.R, { T, V, S:L, N, u } = R, u_ = G.u, t = rvC(k, "big"), n = L.length, nm = L.map(s => s.p === "all" ? "Together" : s.p[0] === "p" ? T.n[+s.p[1]] : V.length > 2 ? `Gap (${T.n[+s.p[1]]})` : "The gap"), H = [2.4].concat(...L.map(() => [n > 3 ? 2.1 : 2.6, n > 3 ? .7 : 1.1])).concat([.4]), Y = rows(b, H, .4), z = Y[Y.length - 1], h = (n > 3 ? 2.1 : 2.6) * u_ * z, LL = layB(b, nm, [[N, aT(N, u)]], N), F0 = amtF(LL.x, LL.s, Y[1], h);
    overS(sp, "tp", F0, [[0, N, aT(N, u), COL.step, 1]]);
    L.forEach((s, i) => { const F = amtF(LL.x, LL.s, Y[1 + 2 * i], h); boxC(sp, "rw" + i, F, 1, N, s.n, t, CA); nameS(sp, "rn" + i, F, nm[i], LL); if(t > .5) inS(sp, "rt" + i, F, Array.from({ length:s.n }, (_, j) => [j * s.z, (j + 1) * s.z, aT(s.z, u === "$" ? "$" : ""), CA.i, seg(t, .5, 1)]), { fs:u_ * 1.15 }); });
  }

  /* ---------------- tab 4 ---------------- */
  const stripM = (sp, b, C, y, h, marks) => stripS(sp, "st", { x:b.x + G.u * .8, y, w:b.w - G.u * 1.6, h }, C.k, marks, { lo:C.lo, hi:C.hi, cl:C.cl, ch:C.ch });
  function lay2(b, names, ends, most, st){ const u = G.u, H = G.card ? [.4, 2.7, 1, 2.7, .4] : st ? [1.7, 2.9, 1.9, 2.9, 1.5, 2.2, 1.6, 1.7, 1.9] : [2, 3.1, 2.2, 3.1, 1.6, 2.6], Y = rows(b, H, .3), z = Y[Y.length - 1], h = (G.card ? 2.7 : st ? 2.9 : 3.1) * u * z, L = layB(b, names, ends.map(e => [most, e]), most), F = [0, 1].map(i => amtF(L.x, L.s, Y[1 + 2 * i], h)); return { Y, z, h, L, F, fy:Y[5] + u * 1.1, sy:Y[7], sh:1.7 * u * z }; }
  const hatS = (sp, key, F, a, c, C, o) => amtS(sp, key, F, [[a, c, "#fff", C.c, { hat:1, dash:1, o:o == null ? 1 : o }]], { z:1 });
  const valsB = (sp, key, F, n, z, t, C, o) => { if(o > .01) inS(sp, key, F, Array.from({ length:n }, (_, j) => [j * z, (j + 1) * z, t, C.i, o]), { fs:G.u * 1.15 }); };
  function pMore(sp, k, b){
    const R = S.R, { C, V, H, s, o, z, nd, d, C2 } = R, u = G.u, f = v => aT(v, C.u), M = Math.max(H[s], nd), st = !!C.k, D = lay2(b, C.n, [f(M).length > f(H[o]).length ? f(M) : f(H[o])], M, st), bx = rvC(k, "bx"), n1 = rvC(k, "nd"), ad = rvC(k, "add"), F = D.F; [0, 1].forEach(i => nameS(sp, "n" + i, F[i], C.n[i], D.L, C2[i]));
    boxC(sp, "b" + s, F[s], 1, H[s], V[s], V[s] === 1 ? 0 : bx, C2[s]); valsB(sp, "vs", F[s], V[s], z, vs(z), C2[s], bx); endS(sp, "e" + s, F[s], M, f(H[s]), C2[s]);
    boxS(sp, "b" + o, F[o], 1, H[o], C2[o]); if(n1 > 0) for(let j = 0; j < V[o]; j++){ const X0 = F[o].X(j * z), w = z * F[o].s; sp.push(rawS("fr" + j, `<rect x="${f1(X0 + 1.5)}" y="${f1(F[o].y - 4)}" width="${f1(w - 3)}" height="${f1(D.h + 8)}" rx="6" fill="none" stroke="${COL.times}" stroke-width="2.6"/>`, { z:2, o:n1 })); }
    if(ad > 0) hatS(sp, "ad", F[o], H[o], H[o] + d * ad, C2[o]); if(on(k, "add")) inS(sp, "adt", F[o], [[H[o], nd, ad >= .5 ? `+${vs(d)}` : IDK, ad >= .5 ? COL.step : COL.unk]], { fs:u * 1.15 }); endS(sp, "e" + o, F[o], M, ad >= .9 ? f(nd) : f(H[o]), C2[o]);
    if(n1 > 0) overS(sp, "on", F[o], [[0, nd, `${bxs(V[o])}: ${f(nd)}`, COL.times, n1]]);
    if(G.card) return; if(st){ const f0 = shr(V), f1_ = shr(H), mk = [[f0, RTt(...V), 1, COL.ink]]; if(on(k, "add")){ const nw_ = s ? [H[0] + d * ad, H[1]] : [H[0], H[1] + d * ad]; mk.push([shr(nw_), ad >= .98 ? RTt(...(s ? [nd, H[1]] : [H[0], nd])) : RTt(...H), 1, ad >= .98 ? COL.ans : COL.step, 1]); } stripM(sp, b, C, D.sy, D.sh, mk); }
    const id = curAt(k), E = (L, t, a) => foot(sp, b, D.fy, L.map(x => tS(x)).concat([tS("="), tS(t >= .5 ? a : IDK, t >= .5 ? COL.ans : COL.unk)]));
    if(id === "vote") foot(sp, b, D.fy, [tS(C.n[0], C2[0].c), tS(":"), tS(C.n[1], C2[1].c), tS("="), tS(vs(V[0]), C2[0].c), tS(":"), tS(vs(V[1]), C2[1].c), tS("?", COL.unk)]); else if(id === "bx") E(V[s] === 1 ? ["1 box"] : ["1 box", "=", `${f(H[s])} ÷ ${V[s]}`], bx, f(z)); else if(id === "nd") E(V[o] === 1 ? [C.n[o], "=", "1 box"] : [C.n[o], "=", `${V[o]} × ${f(z)}`], n1, f(nd)); else if(id === "add" || id === "wr") E([`${f(nd)} − ${f(H[o])}`], ad, f(d));
  }
  function pMost(sp, k, b){
    const R = S.R, { C, V, H, X, s, o, z, zo, C2, us, left, tot } = R, u = G.u, f = v => aT(v, C.u), M = Math.max(...H), D = lay2(b, C.n, [f(H[0]).length > f(H[1]).length ? f(H[0]) : f(H[1])], M, false), F = D.F, B = [rvC(k, "b0"), rvC(k, "b1")], ft = rvC(k, "fit"), lf = rvC(k, "left"), mk = rvC(k, "mk");
    [0, 1].forEach(i => {
      nameS(sp, "n" + i, F[i], C.n[i], D.L, C2[i]); endS(sp, "e" + i, F[i], M, f(H[i]), C2[i]);
      if(i === o && ft > 0){ if(ft < 1) sp.push(rawS("b" + i, boxP(F[i], V[i], X[i], C2[i], {}), { z:1, o:1 - ft })); boxS(sp, "c" + i, F[i], V[i], z, C2[i], { o:ft }); hatS(sp, "lf", F[i], us[i], H[i], C2[i], ft); valsB(sp, "w" + i, F[i], V[i], z, vs(z), C2[i], ft); if(ft < .6) valsB(sp, "v" + i, F[i], V[i], X[i], vs(X[i]), C2[i], 1 - ft / .6); if(on(k, "left")) overS(sp, "ol", F[i], [[us[i], H[i], lf >= .5 ? `${f(left)} left` : IDK, lf >= .5 ? COL.ans : COL.unk, 1]]); }
      else { if(V[i] === 1) boxS(sp, "b" + i, F[i], 1, H[i], C2[i]); else boxC(sp, "b" + i, F[i], 1, H[i], V[i], B[i], C2[i]); valsB(sp, "v" + i, F[i], V[i], X[i], vs(X[i]), C2[i], B[i]); }
    });
    if(G.card) return; const id = curAt(k), E = (L, t, a) => foot(sp, b, D.fy, L.map(x => tS(x)).concat([tS("="), tS(t >= .5 ? a : IDK, t >= .5 ? COL.ans : COL.unk)])), i = id === "b1" ? 1 : 0;
    if(id === "vote") foot(sp, b, D.fy, [tS(C.n[0], C2[0].c), tS(":"), tS(C.n[1], C2[1].c), tS("="), tS(vs(V[0]), C2[0].c), tS(":"), tS(vs(V[1]), C2[1].c)]); else if(id === "b0" || id === "b1") E(V[i] === 1 || B[i] < .5 ? ["1 box"] : ["1 box", "=", `${f(H[i])} ÷ ${V[i]}`], B[i], f(X[i])); else if(id === "fit") E(["One box"], ft, f(z)); else if(on(k, "mk")) E(mk < .5 ? [cap(C.mk)] : [cap(C.mk), "=", `${R.B} × ${f(z)}`], mk, f(tot));
  }
  function pJoin(sp, k, b){
    const R = S.R, q = S.q, { V, z, am, x, now, W, C2, n } = R, e = q.e, u = G.u, kk = x * V[1] / V[0], bk = isS(k, "back"), M = Math.max(W[0], V[1] + (IDX.back != null ? kk / z : 0)), D = lay2(b, n, [vs(Math.max(now[0], am[1] + (IDX.back != null ? kk : 0)))], M, false), F = D.F, bx = rvC(k, "box"), xb = rvC(k, "xb"), rt = rvC(k, "rat"), ba = rvC(k, "back");
    [0, 1].forEach(i => { nameS(sp, "n" + i, F[i], n[i], D.L, C2[i]); boxS(sp, "b" + i, F[i], V[i], 1, C2[i]); valsB(sp, "v" + i, F[i], V[i], 1, vs(z), C2[i], bx); });
    if(G.card) return; const pre = pgC(k, "xb", 0, .5); if(on(k, "box")) [0, 1].forEach(i => endS(sp, "e" + i, F[i], M, bx < .5 ? "" : i || xb < .5 ? vs(am[i]) : vs(now[0]), C2[i], { o:bx }));
    if(on(k, "xb")){ if(xb < 1) capS(sp, "pl", F[0].X(V[0]) + u * .5, F[0].y + D.h / 2 + u * .42, `+ ${x}`, { a:"start", fs:u * 1.2, c:COL.step, o:pre * (1 - seg(xb, 0, .3)), z:3 }); if(xb > 0){ boxS(sp, "bx", F[0], e, 1, CA, { at:V[0], o:xb }); inS(sp, "vx", F[0], Array.from({ length:e }, (_, j) => [V[0] + j, V[0] + j + 1, vs(z), CA.i, seg(xb, .3, 1)]), { fs:u * 1.15 }); overS(sp, "ox", F[0], [[V[0], W[0], `${x} more`, COL.step, xb]]); } }
    if(bk){ const w = ba >= .5 ? `${vs(kk)} more` : "? more"; ghoS(sp, "gk", F[1], V[1], V[1] + kk / z, COL.step, { f:"#fff7ed" }); overS(sp, "ok", F[1], [[V[1], V[1] + kk / z, w, ba >= .5 ? COL.ans : COL.unk, 1]]); }
    const id = curAt(k), E = (L, t, a) => foot(sp, b, D.fy, L.map(y => tS(y)).concat([tS("="), tS(t >= .5 ? a : IDK, t >= .5 ? COL.ans : COL.unk)]));
    if(id === "box") E(bx < .5 ? ["1 box"] : ["1 box", "=", `${R.N} ÷ ${R.B}`], bx, vs(z)); else if(id === "xb") E([`${x} ÷ ${z}`], xb, bxs(e)); else if(id === "rat" || bk) foot(sp, b, D.fy, bk ? ratF2(R, V, true) : ratF2(R, R.s, rt >= .5), 1, bk ? "fb" : "fr");
  }
  function pBef(sp, k, b){
    const R = S.R, { V0, W0, V, W, m1, m2, e, z, x, first, oth, n, C2 } = R, u = G.u, mt = IDX.mat == null ? 1 : rvC(k, "mat"), xb = rvC(k, "xb"), bx = rvC(k, IDX.bx == null ? "xb" : "bx"), fs_ = rvC(k, "fst"), Y = rows(b, G.card ? [.1, 2, .3, 2, 1, 2, .3, 2, .1] : [1.9, 2.3, .45, 2.3, 1.7, 2.3, .45, 2.3, 1, 2.6], .3), zz = Y[Y.length - 1], h = (G.card ? 2 : 2.3) * u * zz, nm = [`${n[0]} before`, n[1], `${n[0]} after`, n[1]], M = Math.max(V[0], W[0], V[1]), L = layB(b, nm, [[M, G.card ? "" : vs(Math.max(first + x, oth))]], M, { cap:.32 }), F = [0, 1, 2, 3].map(i => amtF(L.x, L.s, Y[1 + 2 * i], h)), Q = [[V0[0], m1], [V0[1], m1], [W0[0], m2], [W0[1], m2]], val = [V[0], V[1], W[0], W[1]];
    Q.forEach(([c, m], i) => { boxC(sp, "b" + i, F[i], c, m, m, m > 1 ? mt : 0, C2[i % 2]); nameS(sp, "n" + i, F[i], nm[i], L, C2[i % 2]); valsB(sp, "v" + i, F[i], val[i], 1, vs(z), C2[i % 2], bx); if(fs_ > 0) endS(sp, "e" + i, F[i], M, vs(val[i] * z), C2[i % 2], { o:fs_ }); });
    if(G.card) return; if(on(k, "xb")){ ghoS(sp, "g", F[0], V[0], W[0], COL.step, { f:"#fff7ed", o:pgC(k, "xb", .2, .8) }); overS(sp, "og", F[0], [[V[0], W[0], `${x} more`, COL.step, pgC(k, "xb", .2, .8)]]); }
    const id = curAt(k), fy = Y[9] + u * 1.1, E = (P, t, a) => foot(sp, b, fy, P.map(y => tS(y)).concat([tS("="), tS(t >= .5 ? a : IDK, t >= .5 ? COL.ans : COL.unk)]));
    if(id === "xb") E([`${x} more`], xb, bxs(e)); else if(id === "bx") E(bx < .5 ? ["1 box"] : ["1 box", "=", `${x} ÷ ${e}`], bx, vs(z)); else if(id === "fst") E(V[0] === 1 || fs_ < .5 ? ["At first"] : ["At first", "=", `${V[0]} × ${z}`], fs_, vs(first)); else if(id === "mat"){ const bf = m1 > 1; foot(sp, b, fy, ratF2(R, bf ? V : W, mt >= .5)); }
  }

  /* ---------------- tab 5: the bars become one line with two scales ---------------- */
  const markN = m => m <= 12 ? 1 : m <= 24 ? 2 : 5;
  function pScale(sp, k, b){
    const R = S.R, q = S.q, C = R.C, { s, m, u1, uR, oT, rT, one, real } = R, u = G.u, K = q.kind, nm = [cap(C.d), "Real"], find = K === "find", mn = rvC(k, "many"), sy = rvC(k, "say"), un = rvC(k, "unit"), fr = rvC(k, "far"), on1 = rvC(k, "one"), sc = rvC(k, "sc");
    const tl = find ? 1 : G.card || k < IDX.many ? 0 : isS(k, "many") ? seg(mn, .5, 1) : 1, tb = 1 - seg(tl, 0, .6);
    if(tb > 0 && !find){
      const Y = rows(b, G.card ? [.4, 2.6, 1.6, 2.6, 1.4] : [1.2, 3, 2.6, 3, 2.4, 2.4], .3), h = (G.card ? 2.6 : 3) * u * Y[Y.length - 1], L = layB(b, nm, [[1, ""]], 1), F = [0, 1].map(i => amtF(L.x, L.s, Y[1 + 2 * i], h)), px = L.s / s; [0, 1].forEach(i => nameS(sp, "bn" + i, F[i], nm[i], L, i ? CB.d : CB.b, tb));
      const w0 = Math.max(2, px); sp.push(rawS("bm", `<rect x="${f1(L.x)}" y="${f1(F[0].y)}" width="${f1(w0)}" height="${f1(h)}" fill="${CB.b.f}" stroke="${CB.b.c}" stroke-width="${px < 5 ? 1.6 : 2}"/>`, { z:1, o:tb })); boxS(sp, "br", F[1], s, 1 / s, CB.d, { o:tb });
      if(!G.card){ capS(sp, "bw0", L.x + w0 + u * .6, F[0].y + h / 2 + u * .36, "1 cm: 1 box", { a:"start", fs:u * 1.05, c:CB.b.c, o:tb }); capS(sp, "bw1", F[1].X(.5), F[1].y + h + u * 1.4, mn >= .3 || isS(k, "say") === false && k > IDX.many ? `${vs(s)} boxes` : sy >= .5 ? `${aT(s, "cm")}: how many boxes?` : "how long?", { fs:u * 1.05, c:mn >= .3 ? CB.d.c : sy >= .5 ? COL.ink : COL.unk, o:tb }); }
    }
    if(tl <= 0 || G.card && !find) return;
    const D = dnlF(b, nm, { top:5.4, bot:5.8 }), st = markN(m), rT1 = v => aT(r6(v * one), u1), t = [[0, "0"]], bt = [[0, "0"]], tie = [[1, COL.soft, .8]], P1 = find ? on1 : 1, bu = find ? isS(k, "one") ? on1 >= .5 ? oT : IDK : un >= .5 ? aT(s, "cm") : oT : u1 === "cm" ? oT : un >= .5 ? oT : aT(s, "cm");
    const far = find || on(k, "far"), inn = K === "in", fv = inn ? fr : 0; if(far){ for(let j = st; j < m - 1e-9; j += st) if(j > 1){ const o = find ? 0 : seg(fr, .15 + .6 * j / m, .35 + .6 * j / m); t.push([j / m, aT(j, "cm"), COL.ink, o]); bt.push([j / m, rT1(j), COL.ink, o]); } }
    const one_ = G.card ? 0 : find ? on(k, "one") ? 1 : 0 : 1; if(m > 1 || !far){ t.push([1 / m, "1 cm", CB.b.c, one_, "o"]); bt.push([1 / m, bu, bu === IDK ? COL.unk : find && un >= .5 ? COL.ans : CB.d.c, one_, "o"]); if(one_) tie.push([1 / m, COL.soft, .8]); }
    if(far){ const kt = !inn || fr >= .5, kb = K !== "out" || fr >= .5; t.push([1, kt ? aT(m, "cm") : IDK, kt ? inn ? COL.ans : CB.b.c : COL.unk, find ? 1 : pgC(k, "far", 0, .5), "e"]); bt.push([1, kb ? rT : IDK, kb ? K === "out" ? COL.ans : CB.d.c : COL.unk, find ? 1 : pgC(k, "far", 0, .5), "e"]); } else tie.shift();
    dnlS(sp, "d", D, { t, b:bt, names:nm, nc:[CB.b.i, CB.d.i], tie, o:seg(tl, .4, 1) });
    if(!G.card && far && m > 1){ if(find){ if(on1 > 0) jmpS(sp, "j", D, 1, 1 / m, `÷ ${vs(m)}`, { t:on1 }); } else jmpS(sp, "j", D, 1 / m, 1, fr >= .5 || !inn ? `× ${vs(m)}` : "× ?", { t:inn ? 1 : pgC(k, "far", .3, 1) }); }
    if(find && on(k, "sc")) foot(sp, b, b.y + b.h - u * 1.5, [tS("Scale"), tS("="), tS(sc >= .5 ? R.sT : "1 : ?", sc >= .5 ? COL.ans : COL.unk)]);
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = R.T, fig = (w, h, u) => cardFig(w, h, u), prb = h => `<div class="prb">${h}</div>`, n = R.V ? R.V.length : 2, own = !!q.own;
    if(K === "same") return { t:T.t, s:"One amount, different stories", slot:prb(T.intro), fig:fig(440, n > 2 ? 132 : 104, 11), note:`Then it says ${R.f(q.N)}, in ${wN(q.L.length)} different ways. What is one box worth each time?` };
    if(K === "rev") return { t:T.t, s:"Which story fits?", slot:prb(T.intro), fig:fig(440, n > 2 ? 132 : 104, 11), note:`The picture shows where ${R.f(q.N)} goes. Which story is it?` };
    if(K === "share") return { t:T.t, s:"Share it", slot:prb(R.txt), fig:fig(440, n > 2 ? 132 : 104, 11), note:T.people ? `How much does each one ${own ? "get" : CP[q.c].v}?` : T.u === "" ? "How many of each are there?" : "How much of each is there?" };
    if(K === "pay") return { t:"A raffle prize", s:"Share it fairly", slot:prb(R.txt), fig:fig(440, 104, 11), note:"How much does each one get?" };
    if(K === "hid" || K === "per") return { t:R.H.t, s:"Share it", slot:prb(R.txt), fig:fig(440, n > 2 ? 132 : 104, 11), note:R.H.note };
    if(K === "know") return { t:T.t, s:q.pl[0] === "p" ? "One part is known" : "The difference is known", slot:prb(R.txt), fig:fig(440, n > 2 ? 132 : 104, 11), note:T.qi(q.i) };
    if(K === "frac") return { t:T.t, s:q.pl[0] === "p" ? "One part is known" : "The difference is known", slot:prb(R.txt), note:T.qi(q.i) };
    if(K === "more") return { t:R.C.t, s:"Fix the mix", slot:prb(R.txt), fig:fig(440, 104, 11), note:"What do you need more of, and how much?" };
    if(K === "most") return { t:R.C.t, s:"As much as you can", slot:prb(R.txt), fig:fig(440, 104, 11), note:`How much ${R.C.mk} can you make?` };
    if(K === "join") return { t:R.C.t, s:"The ratio changes", slot:prb(R.txt), fig:fig(440, 104, 11), note:`What is the ratio now?` };
    if(K === "bef") return { t:R.C.t, s:"Before and after", slot:prb(R.txt), fig:fig(440, 150, 11), note:`How many ${R.w[0]} were there at first?` };
    return { t:R.C.t, s:K === "find" ? "Find the scale" : "Use the scale", slot:prb(R.txt), note:K === "find" ? `What is the scale of the ${R.C.d}?` : K === "out" ? `How long is ${R.o} really?` : `How long is it on the ${R.C.d}?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const hd = (sp, key, x, y, c) => { G.hd = G.hd || {}; G.hd[key] = [x, y]; if(liveOn() || S.step === IDX.live) sp.push(hdlS(key, [x, y], c, G.u * .55)); };
  const SCL = [20, 50, 100, 200, 500, 1000, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000], MCM = 12;
  const nStep = N => { const L = [.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].filter(s => isInt(r6(N / s)) && N / s >= 5); return L.length ? L[L.length - 1] : isInt(N) ? 1 : .5; };
  function firstLive(){
    const q = S.q, R = S.R, t = S.set.tab;
    if(t <= 3){ const V = R.V.slice(), same = q.kind === "same", N = R.N, pl = same ? R.S[R.S.length - 1].p : R.pl, u = R.u, st = nStep(N), n = R.n; return { V, V0:V.slice(), N, N0:N, pl, u, n, C:R.C2, st, top:r6(st * Math.max(40, Math.ceil(N / st * 2))), mb:Math.max(V.length > 2 ? 7 : 9, Math.max(...V) + 2), ch:null, ppl:!!(R.T && R.T.people) }; }
    if(t === 4){ const mix = q.kind === "more" || q.kind === "most"; return { V:mix ? [q.a, q.b] : [2, 3], H:mix ? [q.x, q.y] : [10, 12], c:mix ? q.c : "paint", M:Math.min(60, Math.max(14, Math.ceil(Math.max(...(mix ? [q.x, q.y] : [12])) * 1.6))), ch:null }; }
    let s = SCL.indexOf(q.s); if(s < 0) s = SCL.reduce((a, x, i) => Math.abs(x - q.s) < Math.abs(SCL[a] - q.s) ? i : a, 0); return { s, m:Math.min(q.m, MCM), d:R.C.d, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const zL = L => r6(L.N / nP(L.V, L.pl)), xL = L => [L.H[0] / L.V[0], L.H[1] / L.V[1]], zM = L => Math.min(...xL(L)), sU = L => MCM * SCL[L.s] >= 200000 ? "km" : MCM * SCL[L.s] >= 1000 ? "m" : "cm";
  function barLive(sp, k, b, L){
    const z = zL(L), B = sumL(L.V), D = S.drag && S.drag.chip && k === S.step ? S.drag : null, M = { V:L.V, n:L.n, C:L.C, u:L.u, text:aT(L.N, L.u), pl:L.pl, z, t:1, t2:1, amt:L.V.map(() => 1), at_:L.V.map(v => aA(v * z, L.u)), tot:L.pl === "all" ? 0 : 1, totT:aA(B * z, L.u), ghost:true, grip:true, zones:D ? 1 : 0, hot:D ? D.over : "" };
    if(!aX(z, L.u)) M.zz = 1; if(D){ M.at = D.at; M.lift = true; } else if(mvOn() && k === S.step) M.mv = [S.mv.from, S.mv.to, ease(S.mv.t)]; else M.at = L.pl; const c = nP(L.V, L.pl); M.foot = [tS("1 box")].concat(c === 1 ? [] : [tS("="), tS(`${aT(L.N, L.u)} ÷ ${c}`)], [tS(aX(z, L.u) ? "=" : "≈"), tS(aT(z, L.u), COL.ans)]); setW(k, worthS(sp, b, M));
  }
  const LIVEP = {
    1:barLive, 2:barLive, 3:barLive,
    4:(sp, k, b, L) => {
      const C = MX[L.c], u = G.u, f = v => aT(v, C.u), D = lay2(b, C.n, [f(L.M)], L.M, false), z = zM(L), X = xL(L), us = L.V.map(v => r6(v * z)); G.F = D.F[0];
      [0, 1].forEach(i => { const F = D.F[i], lf = r6(L.H[i] - us[i]); nameS(sp, "n" + i, F, C.n[i], D.L, C.C[i]); boxS(sp, "b" + i, F, L.V[i], z, C.C[i]); valsB(sp, "v" + i, F, L.V[i], z, vs(z), C.C[i], 1); if(lf > 1e-6){ hatS(sp, "l" + i, F, us[i], L.H[i], C.C[i]); overS(sp, "o" + i, F, [[us[i], L.H[i], `${aA(lf, C.u)} left`, COL.step, 1]]); } hd(sp, "h" + i, F.X(L.H[i]), F.y + D.h / 2, C.C[i].c); endS(sp, "e" + i, F, L.H[i] + u * .75 / F.s > L.M - .01 ? L.M + u * .3 / F.s : L.H[i] + u * .75 / F.s, f(L.H[i]), C.C[i]); });
      foot(sp, b, D.fy, [tS(`${sumL(L.V)} boxes`), tS("×"), tS(aA(z, C.u).replace("≈ ", "≈\u00a0")), tS(aX(r6(z), "g") ? "=" : "≈"), tS(f(r6(sumL(L.V) * z)), COL.ans)]);
    },
    5:(sp, k, b, L) => {
      const s = SCL[L.s], U = sU(L), D = dnlF(b, [cap(L.d), "Real"], { top:4, bot:4.4 }), t = [[0, "0"]], bt = [[0, "0"]]; for(let j = 1; j <= MCM; j++){ t.push([j / MCM, aT(j, "cm")]); bt.push([j / MCM, lenT(j * s, U)]); } G.D = D;
      t.push([L.m / MCM, aT(L.m, "cm"), CB.b.c, 1, "m"]); bt.push([L.m / MCM, lenT(L.m * s, U), CB.d.c, 1, "m"]); dnlS(sp, "d", D, { t, b:bt, names:[cap(L.d), "Real"], nc:[CB.b.i, CB.d.i], tie:[[L.m / MCM, COL.times, 1]] }); hd(sp, "m", D.X(L.m / MCM), D.y, COL.times);
    }
  };

  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const fL = (v, L) => aH(v, L.u), am_ = (L, i) => r6(L.V[i] * zL(L)), exL = L => aX(zL(L), L.u), who = L => L.ppl ? i => `${L.n[i]}’s bar` : i => `the ${L.n[i].charAt(0).toLowerCase()}${L.n[i].slice(1)} bar`, keepV = L => eqR(L.V, L.V0) && L.V.every((v, i) => v === L.V0[i]);
  const mvC = () => { const L0 = needLive(), O = plL(L0.V0).map(p => r6(L0.N0 / nP(L0.V0, p))).filter(z => aX(z, L0.u)), z = pick(O.length ? O : [L0.N0]); return { h:`Keep the ratio ${RT(...L0.V0)} and the ${fL(L0.N0, L0)}. Make one box worth <b>${fL(z, L0)}</b>.`, chk:L => keepV(L) && near0(L.N, L0.N0) && near0(zL(L), z) }; };
  const CHB = [
    () => { const L0 = needLive(), i = rnd(0, L0.V.length - 1), x = r6(L0.st * rnd(2, 12)); return { h:`Keep the ${fL(L0.N0, L0)}. Make ${who(L0)(i)} worth <b>${fL(x, L0)}</b>.`, chk:L => near0(L.N, L0.N0) && exL(L) && near0(am_(L, i), x) && L.pl !== "p" + i }; },
    () => { const L0 = needLive(), x = r6(L0.st * pick([6, 8, 9, 10, 12, 15, 20])); return { h:`Put the card on <b>one bar</b>, and make the total <b>${fL(x, L0)}</b>.`, chk:L => L.pl[0] === "p" && exL(L) && near0(sumL(L.V) * zL(L), x) }; },
    () => { const L0 = needLive(), x = r6(L0.st * pick([6, 8, 9, 10, 12, 15, 20])); return { h:`Put the card on <b>the gap</b>, and make the total <b>${fL(x, L0)}</b>.`, chk:L => L.pl[0] === "g" && exL(L) && near0(sumL(L.V) * zL(L), x) }; }
  ];
  const CH = {
    1:[mvC, mvC, CHB[0], CHB[2]],
    2:[() => { const L0 = needLive(), n = pick([4, 5, 6, 8, 10].filter(n => n !== sumL(L0.V) && aX(r6(L0.N0 / n), L0.u) && (L0.u || isInt(L0.N0 / n)))) || 4; return { h:`Share ${fL(L0.N0, L0)} so that one box is <b>${fL(r6(L0.N0 / n), L0)}</b>.`, chk:L => L.pl === "all" && near0(L.N, L0.N0) && near0(zL(L), L0.N0 / n) }; }, () => { const L0 = needLive(), [p, q] = pick([[1, 4], [1, 3], [2, 5], [3, 8], [1, 5], [3, 4]]), i = rnd(0, L0.V.length - 1); return { h:`Make ${who(L0)(i)} exactly <b>${FR(p, q)}</b> of the total.`, chk:L => near0(L.V[i] / sumL(L.V), p / q) }; }, () => { const L0 = needLive(), d = r6(L0.st * pick([1, 2, 3, 4, 5, 6])); return { h:`Share ${fL(L0.N0, L0)} so that the most and the least are <b>${fL(d, L0)}</b> apart.`, chk:L => L.pl === "all" && near0(L.N, L0.N0) && exL(L) && near0((Math.max(...L.V) - Math.min(...L.V)) * zL(L), d) }; }],
    3:[CHB[1], CHB[2], CHB[0], mvC],
    4:[() => ({ h:`Use up <b>all</b> of both, with more than <b>10</b> of the first one.`, chk:L => near0(...xL(L)) && L.H[0] > 10 }), () => { const n = pick([1, 2, 3, 4]), C = MX[needLive().c]; return { h:`Leave exactly <b>${aH(n, C.u)}</b> of ${C.w[1]} over.`, chk:L => near0(L.H[1] - L.V[1] * zM(L), n) }; }, () => { const n = pick([15, 18, 20, 24, 25, 28, 30]), C = MX[needLive().c]; return { h:`Make exactly <b>${aH(n, C.u)}</b> of ${C.mk}, with some left over.`, chk:L => near0(sumL(L.V) * zM(L), n) && !near0(...xL(L)) }; }, () => { const C = MX[needLive().c]; return { h:`Have <b>less ${C.w[0]}</b> than ${C.w[1]}, but run out of the <b>${C.w[1]}</b> first.`, chk:L => L.H[0] < L.H[1] && xL(L)[1] < xL(L)[0] - 1e-9 }; }],
    5:[() => { const x = pick([100000, 200000, 150000, 300000, 50000, 250000, 400000]), L0 = needLive(); return { h:`Find <b>${lenH(x)}</b> of real life on the ${L0.d}.`, chk:L => near0(L.m * SCL[L.s], x) }; }, () => { const x = pick([1000, 600, 2000, 5000, 300000, 500000, 1000000]), L0 = needLive(); return { h:`Choose a scale so that <b>${lenH(x)}</b> is between 5 cm and 10 cm on the ${L0.d}, and put the marker on it.`, chk:L => near0(L.m * SCL[L.s], x) && L.m >= 5 && L.m <= 10 }; }, () => { const [m, x] = pick([[4, 100000], [2, 100000], [5, 100000], [10, 500000], [8, 400000], [4, 200], [2, 200], [5, 500]]); return { h:`Make <b>${aH(m, "cm")}</b> stand for <b>${lenH(x)}</b>.`, chk:L => near0(L.m, m) && near0(L.m * SCL[L.s], x) }; }]
  };
  const fixPl = L => { if(!plL(L.V).includes(L.pl)) L.pl = plL(L.V).find(p => p[0] === "g") || "all"; return L; };
  function can(t, c){
    const L = needLive(), ok = z => c.chk(Object.assign({}, L, z));
    if(t <= 3){ const n = L.V.length, mb = L.mb, Vs = []; const go = (i, V) => { if(i === n){ Vs.push(V.slice()); return; } for(let v = 1; v <= mb; v++) go(i + 1, V.concat([v])); }; go(0, []); const Ns = [L.N0]; for(let x = L.st; x <= L.top + 1e-9; x += L.st) if(!near0(x, L.N0)) Ns.push(r6(x)); for(const N of Ns) for(const V of Vs) for(const pl of plL(V)) if(ok({ V, N, pl })) return true; return false; }
    if(t === 4){ for(let a = 1; a <= 6; a++) for(let b = 1; b <= 6; b++) for(let x = 1; x <= L.M; x++) for(let y = 1; y <= L.M; y++) if(ok({ V:[a, b], H:[x, y] })) return true; return false; }
    for(let s = 0; s < SCL.length; s++) for(let m = .5; m <= MCM; m += .5) if(ok({ s, m })) return true; return false;
  }
  function newChal(L, t){ for(let i = 0; i < 60; i++){ const c = pick(CH[t])(); if(!c.chk(L) && !(L.ch && L.ch.h === c.h) && can(t, c)) return c; } return null; }

  const CLS = C => C === CB.b ? "cB" : C === CB.d ? "cD" : C === CB.y ? "cY" : C === CB.r ? "cR" : C === CB.w ? "cW" : "cN";
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = c && c.chk(L), chal = chalB(L, c && c.h, done), nm = (x, C) => `<span class="${CLS(C)}">${x}</span>`;
    if(t <= 3){ const z = zL(L), k = nP(L.V, L.pl), f = v => aAH(v, L.u), hi = hiV(L.V), g = L.pl[0] === "g" ? +L.pl[1] : -1; return `${L.V.map((v, i) => stepr("v" + i, nm(L.n[i], L.C[i]), bxs(v), v <= 1, v >= L.mb)).join("")}${stepr("N", "The card", fL(L.N, L), L.N <= L.st + 1e-9, L.N >= L.top - 1e-9)}${vsay(`${fL(L.N, L)} goes with ${L.pl === "all" ? `all ${bxs(k)}` : g >= 0 ? `the gap: ${bxs(k)}` : `${bxs(k)}`}.<br><b>1 box ${aX(z, L.u) ? "=" : ""} ${f(z)}</b>`, "ask")}${chal}`; }
    if(t === 4){ const C = MX[L.c], z = zM(L), X = xL(L), us = L.V.map(v => r6(v * z)), lf = L.H.map((h, i) => r6(h - us[i])), j = lf.findIndex(v => v > 1e-6), f = v => aAH(v, C.u); return `${[0, 1].map(i => stepr("h" + i, nm(C.n[i], C.C[i]), aH(L.H[i], C.u), L.H[i] <= 1, L.H[i] >= L.M)).join("")}${stepr("a0", `Boxes of ${C.w[0]}`, L.V[0], L.V[0] <= 1, L.V[0] >= 6)}${stepr("a1", `Boxes of ${C.w[1]}`, L.V[1], L.V[1] <= 1, L.V[1] >= 6)}${vsay(j < 0 ? `At ${RT(...L.V)}, <b>all of it</b> gets used.` : `At ${RT(...L.V)}, the ${C.w[1 - j]} runs out first. <b>${f(lf[j])}</b> of ${C.w[j]} is left.`, j < 0 ? "good" : "ask")}${chal}`; }
    const s = SCL[L.s]; return `${stepr("sc", "Scale", nw(`1 : ${vs(s)}`), L.s <= 0, L.s >= SCL.length - 1)}${stepr("m", `On the ${L.d}`, aH(L.m, "cm"), L.m <= .5, L.m >= MCM)}<div class="bigN">${lenH(L.m * s, sU(L))}<small>in real life</small></div>${chal}`;
  }

  /* ---------------- hands on the board ---------------- */
  const snap = (v, st, lo, hi) => clamp(r6(Math.round(v / st) * st), lo, hi), reach = () => Math.max(27, G.u * 1.9);
  const nearH = p => G.hd ? Object.keys(G.hd).map(k => [k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  const onCard = p => { const W = G.W1; return !!(W && W.at && Math.abs(p[0] - W.at[0]) < Math.max(26, W.chW / 2 + 6) && Math.abs(p[1] - W.at[1]) < Math.max(24, W.chH * .8)); };
  const putOpen = () => isPut() && S.votes[curId()] !== ST[S.step].put, barsL = () => isS(S.step, "live") && S.set.tab <= 3;
  function handDown(p){
    if(!liveOn() || mvOn()) return false; if(putOpen() || barsL()){ if(barsL()) needLive(); const W = G.W1; if(!W) return false; if(onCard(p)){ S.drag = { chip:true, at:W.at.slice(), off:[W.at[0] - p[0], W.at[1] - p[1]], over:"", p0:p }; REST.clear(); return true; } const z = placeAt(W, p); if(z){ S.drag = { tap:z, p0:p }; return true; } return false; }
    if(!isS(S.step, "live")) return false; needLive(); const h = nearH(p); if(!h) return false; S.drag = { k:h[0], dx:G.hd[h[0]][0] - p[0] }; return true;
  }
  function handMove(p){
    const D = S.drag; if(!D) return; if(D.tap){ if(dist(p, D.p0) > 12) D.tap = "no"; return; }
    if(D.chip){ D.at = [clamp(p[0] + D.off[0], 10, G.W - 10), clamp(p[1] + D.off[1], 10, G.H - 10)]; D.over = G.W1 ? placeAt(G.W1, D.at) || placeAt(G.W1, p) : ""; if(!barsL() || true) REST.clear(); return; }
    const L = needLive(); if(S.set.tab === 4 && G.F) L.H[+D.k[1]] = snap(G.F.V(p[0] + D.dx), 1, 1, L.M); else if(S.set.tab === 5 && G.D) L.m = snap(G.D.f(p[0] + D.dx) * MCM, .5, .5, MCM);
  }
  const flyTo = (from, to) => { REST.clear(); if(reduceMotion) return; S.mv = { from, to, t:0 }; S.run = { mv:true }; wake(); };
  function handUp(){
    const D = S.drag; if(!D) return; S.drag = null; REST.clear(); const pl = D.chip ? D.over : D.tap && D.tap !== "no" ? D.tap : "", from = D.chip ? D.at : null;
    if(barsL()){ const L = needLive(), was = L.pl; if(pl) L.pl = pl; if(D.chip || pl) flyTo(from || was, L.pl); return; }
    if(isPut()){ if(pl){ S.putFrom = from; vote(pl); S.putFrom = null; } else if(D.chip) flyTo(from, S.votes[curId()] || "tray"); }
  }
  function handOver(p){ if(!liveOn()) return ""; if(putOpen() || barsL()) return onCard(p) ? "grab" : G.W1 && placeAt(G.W1, p) ? "pointer" : ""; return isS(S.step, "live") && nearH(p) ? "grab" : ""; }
  /* a choice on a card moves the card on the board too */
  const onVote0 = onVote, runStep0 = runStep; let putWas = {};
  onVote = function(id, v, first){ const s = ST[IDX[id]]; if(s && s.put){ workFit = ""; const w = putWas[id + qKey]; putWas = { [id + qKey]:v }; if(!first && w === v && !S.putFrom) return; flyTo(S.putFrom || (first || !w ? "tray" : w), v); return; } onVote0(id, v, first); };
  runStep = function(dt){ if(S.run && S.run.mv){ if(!S.mv) return false; S.mv.t = Math.min(1, S.mv.t + dt / 480); REST.clear(); if(S.mv.t >= 1){ S.mv = null; return false; } return true; } return runStep0(dt); };
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, d = +v, L = needLive(); REST.clear(); S.mv = null;
    if(act === "chal") L.ch = newChal(L, t);
    else if(t <= 3){ if(act === "N") L.N = clamp(r6(L.N + d * L.st), L.st, L.top); else if(/^v\d$/.test(act)){ L.V = L.V.slice(); L.V[+act[1]] = clamp(L.V[+act[1]] + d, 1, L.mb); fixPl(L); } }
    else if(t === 4){ const i = +act[1]; if(act[0] === "h") L.H[i] = clamp(L.H[i] + d, 1, L.M); else L.V[i] = clamp(L.V[i] + d, 1, 6); }
    else if(act === "sc") L.s = clamp(L.s + d, 0, SCL.length - 1); else if(act === "m") L.m = clamp(r6(L.m + d * .5), .5, MCM);
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BE(){ return BE; },
      get BX(){ return BX; },
      get C5(){ return C5; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CH(){ return CH; },
      get CHB(){ return CHB; },
      get CLS(){ return CLS; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CV(){ return CV; },
      get DEFQ(){ return DEFQ; },
      get DLN(){ return DLN; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DRAWP(){ return DRAWP; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FITS(){ return FITS; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HD(){ return HD; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDK(){ return IDK; },
      get IDX(){ return IDX; },
      get JN(){ return JN; },
      get JO(){ return JO; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LIVEP(){ return LIVEP; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MCM(){ return MCM; },
      get MINUS(){ return MINUS; },
      get MIXS(){ return MIXS; },
      get MN(){ return MN; },
      get MX(){ return MX; },
      get NB(){ return NB; },
      get NM2(){ return NM2; },
      get NM3(){ return NM3; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PAY(){ return PAY; },
      get PC3(){ return PC3; },
      get PCN(){ return PCN; },
      get PC_(){ return PC_; },
      get PER(){ return PER; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q_(){ return Q_; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RT(){ return RT; },
      get RTt(){ return RTt; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S1(){ return S1; },
      get SCL(){ return SCL; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TW(){ return TW; },
      get UL(){ return UL; },
      get UN(){ return UN; },
      get UW(){ return UW; },
      get V2(){ return V2; },
      get V3(){ return V3; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get aA(){ return aA; },
      get aAH(){ return aAH; },
      get aH(){ return aH; },
      get aT(){ return aT; },
      get aX(){ return aX; },
      get absR(){ return absR; },
      get amH(){ return amH; },
      get amL(){ return amL; },
      get amLT(){ return amLT; },
      get amT(){ return amT; },
      get amX(){ return amX; },
      get amXL(){ return amXL; },
      get am_(){ return am_; },
      get amtF(){ return amtF; },
      get amtS(){ return amtS; },
      get an(){ return an; },
      get ansStep(){ return ansStep; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askR(){ return askR; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barLive(){ return barLive; },
      get barP(){ return barP; },
      get barsL(){ return barsL; },
      get bigU(){ return bigU; },
      get blend(){ return blend; },
      get boxAsk(){ return boxAsk; },
      get boxAt(){ return boxAt; },
      get boxC(){ return boxC; },
      get boxJ(){ return boxJ; },
      get boxOf(){ return boxOf; },
      get boxP(){ return boxP; },
      get boxS(){ return boxS; },
      get boxW(){ return boxW; },
      get braceS(){ return braceS; },
      get brkS(){ return brkS; },
      get buildSteps(){ return buildSteps; },
      get bxs(){ return bxs; },
      get calledBack(){ return calledBack; },
      get can(){ return can; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardAt_(){ return cardAt_; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntAsk(){ return cntAsk; },
      get ctxFor(){ return ctxFor; },
      get curAt(){ return curAt; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutDot(){ return cutDot; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get difC(){ return difC; },
      get dist(){ return dist; },
      get dnlF(){ return dnlF; },
      get dnlS(){ return dnlS; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get easyL(){ return easyL; },
      get endS(){ return endS; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqR(){ return eqR; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get exL(){ return exL; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get fL(){ return fL; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fitC(){ return fitC; },
      get fixPl(){ return fixPl; },
      get flyTo(){ return flyTo; },
      get foot(){ return foot; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frmS(){ return frmS; },
      get gBtn(){ return gBtn; },
      get gapOf(){ return gapOf; },
      get gateW(){ return gateW; },
      get gcd(){ return gcd; },
      get ghoS(){ return ghoS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hatS(){ return hatS; },
      get hcfL(){ return hcfL; },
      get hd(){ return hd; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiV(){ return hiV; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get idAt(){ return idAt; },
      get inC(){ return inC; },
      get inS(){ return inS; },
      get inU(){ return inU; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP(){ return isP; },
      get isPut(){ return isPut; },
      get isS(){ return isS; },
      get jmpS(){ return jmpS; },
      get kSig(){ return kSig; },
      get keepV(){ return keepV; },
      get labsS(){ return labsS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lay2(){ return lay2; },
      get layB(){ return layB; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lenT(){ return lenT; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lnU(){ return lnU; },
      get lotsW(){ return lotsW; },
      get low1(){ return low1; },
      get lw(){ return lw; },
      get mT(){ return mT; },
      get makeQ(){ return makeQ; },
      get manyStep(){ return manyStep; },
      get markN(){ return markN; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixC2(){ return mixC2; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get money(){ return money; },
      get mulT(){ return mulT; },
      get mvC(){ return mvC; },
      get mvOn(){ return mvOn; },
      get mxH(){ return mxH; },
      get nP(){ return nP; },
      get nStep(){ return nStep; },
      get namL(){ return namL; },
      get nameS(){ return nameS; },
      get near0(){ return near0; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get okN(){ return okN; },
      get okQ(){ return okQ; },
      get okV(){ return okV; },
      get on(){ return on; },
      get onAct(){ return onAct; },
      get onCard(){ return onCard; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get onVote0(){ return onVote0; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get overS(){ return overS; },
      get pBars(){ return pBars; },
      get pBef(){ return pBef; },
      get pE(){ return pE; },
      get pH(){ return pH; },
      get pJoin(){ return pJoin; },
      get pMore(){ return pMore; },
      get pMost(){ return pMost; },
      get pN(){ return pN; },
      get pRows(){ return pRows; },
      get pScale(){ return pScale; },
      get pT(){ return pT; },
      get pX(){ return pX; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgC(){ return pgC; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plL(){ return plL; },
      get plN(){ return plN; },
      get plS(){ return plS; },
      get plW(){ return plW; },
      get placeAt(){ return placeAt; },
      get plain(){ return plain; },
      get plain0(){ return plain0; },
      get planP(){ return planP; },
      get plotAt(){ return plotAt; },
      get putAsk(){ return putAsk; },
      get putId(){ return putId; },
      get putOpen(){ return putOpen; },
      get putStep(){ return putStep; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratF2(){ return ratF2; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get reach(){ return reach; },
      get readAmt(){ return readAmt; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringG(){ return ringG; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rows(){ return rows; },
      get rulS(){ return rulS; },
      get runStep(){ return runStep; },
      get runStep0(){ return runStep0; },
      get rv(){ return rv; },
      get rvC(){ return rvC; },
      get sU(){ return sU; },
      get sameU(){ return sameU; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayP(){ return sayP; },
      get sayStep(){ return sayStep; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setW(){ return setW; },
      get shade(){ return shade; },
      get shr(){ return shr; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideS(){ return sideS; },
      get signed(){ return signed; },
      get simR(){ return simR; },
      get snap(){ return snap; },
      get spreadX(){ return spreadX; },
      get stepr(){ return stepr; },
      get stepsBef(){ return stepsBef; },
      get stepsFind(){ return stepsFind; },
      get stepsFor(){ return stepsFor; },
      get stepsHid(){ return stepsHid; },
      get stepsJoin(){ return stepsJoin; },
      get stepsKnow(){ return stepsKnow; },
      get stepsMore(){ return stepsMore; },
      get stepsMost(){ return stepsMost; },
      get stepsRev(){ return stepsRev; },
      get stepsSame(){ return stepsSame; },
      get stepsScale(){ return stepsScale; },
      get stepsShare(){ return stepsShare; },
      get stopLive(){ return stopLive; },
      get stripM(){ return stripM; },
      get stripS(){ return stripS; },
      get sumL(){ return sumL; },
      get sumS(){ return sumS; },
      get tS(){ return tS; },
      get tabX(){ return tabX; },
      get talk(){ return talk; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get totAsk(){ return totAsk; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uW(){ return uW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitStep(){ return unitStep; },
      get until(){ return until; },
      get valsB(){ return valsB; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get who(){ return who; },
      get wholeS(){ return wholeS; },
      get worthS(){ return worthS; },
      get wrongs(){ return wrongs; },
      get xL(){ return xL; },
      get zL(){ return zL; },
      get zM(){ return zM; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const HM = ENG.hm, WB = ENG.wb, CY = ENG.cy, IW = ENG.iw;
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
  } catch(e){ if(window.__RRQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|cups?|buckets?|boxes|box|beads?|animals?|members?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, keys:o.keys || null, sig:o.sig || "", only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
const SORTQ = (o, rows, labs) => itemOf(Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, nudge:o.nudge || "", why:o.why }));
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
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => upX(c)).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   WHAT THE PAPERS SHARE: ratios as they are written, amounts with their
   units, the pictures on a card (bars of equal boxes, one bar in two or
   three colours, counters, tables, a double number line), and the words.
   ===================================================================== */
const FX = HM || WB || CY || IW, { simR, eqR, RT, RTt, hcfL, CB, amT, amH, UN, uW } = FX;
const COLR = { p:"#6d28d9", pF:"#ede9fe", ok:"#15803d", okF:"#dcfce7", bad:"#dc2626", badF:"#fee2e2", q:"#db2777", qF:"#fdf2f8", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569" };
const upX = c => c.toUpperCase();
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = p => Math.random() < (p == null ? .5 : p);
/* keep trying until it fits; null when nothing does */
const until = (f, ok, n) => { for(let i = 0; i < (n || 3000); i++){ const z = f(); if(z && (!ok || ok(z))) return z; } return null; };
/* n different whole numbers from a to b, by size when sz */
const some = (n, a, b, ok) => until(() => { const L = []; for(let i = 0; i < 90 && L.length < n; i++){ const v = rnd(a, b); if(!L.includes(v)) L.push(v); } return L.length === n ? L : null; }, ok);
const sumR = V => V.reduce((a, v) => a + v, 0), RV = V => V.slice().reverse(), fr2 = (n, d) => { const g = gcdR(n, d); return FR(n / g, d / g); }, near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
function gcdR(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
const lcmR = (a, b) => a / gcdR(a, b) * b, cop = V => hcfL(V) === 1;

/* ---------- writing it ---------- */
const nbH = t => `<span class="nb">${t}</span>`, pl_ = (n, a, b) => nbH(`${vs(n)} ${n === 1 ? a : b || a + "s"}`), bx_ = n => pl_(n, "box", "boxes"), BOXI = `<span class="bxI">?</span>`;
/* an amount with its unit: "$" 60, "g" 250, "" 12, and words such as "cups" */
const aR = (v, u) => nbH(u === "°" ? `${vs(v, 2)}°` : u === "$" && !isInt(v) ? money(v) : u && !UN[u] && v === 1 ? `1\u00a0${u.replace(/s$/, "")}` : amT(v, u)), aP = (v, u) => plainT(aR(v, u));
const RTq = (...z) => `<span class="nw">${z.map(v => v === "?" ? BOXI : typeof v === "number" ? vs(v, 3) : v).join(" : ")}</span>`, EQR = (A, B) => `<span class="nw eqn">${RTq(...A)} = ${RTq(...B)}</span>`;
const plainM = h => plainT(String(h).replace(/<span class="fd">/g, "/").replace(/<!--e-->/g, "")).replace(/\s/g, "");
/* how many times as much, as it is written: 1½, 3, ⅔ */
const tmR = (a, b) => { const r = rat(b, a); return nbH(FX.mxH(r.n, r.d)); };
const nbI = t => String(t), rTo = W => `the ratio of <b>${W.join(" to ")}</b>`;

/* ---------- fields and choices ---------- */
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* choices that keep their order: L = [[words, why not]…], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* a choice: L = [[the right one], [wrong, why]…], n of them */
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
/* somebody says something that isn’t right. M[k](level) = { q, L:[[right reason], [wrong, why]…], w, pic, o } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(pick(PEOPLE), z.q)}That isn’t right. What went wrong?`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* is it always true, sometimes true or never true? B = [[words, "a" | "s" | "n", why]…] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, sig:L.map(z => z[0]).join(), why:() => L.map((z, i) => `<b>${i + 1}.</b> ${z[2]}`).join(" "), nudge:"Try some numbers of your own." }, o), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), AS_N); };
/* a number, and what the usual slips are: [[value, message], …] */
const Fr_ = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]) && z[0] > 0)) }, o || {}));
/* an amount: its unit stands beside the box */
const Fa = (ans, u, L, o) => Fr_(ans, L, Object.assign({ unit:u === "$" ? "" : u === "°" ? "°" : u ? ({ c:"c" }[u] || u) : "", pre:u === "$" ? "$" : "" }, o || {}));
const rowA = (lab, ans, u, L, r) => rowF(lab, Fa(ans, u, L), Object.assign(u === "$" ? { pre:() => "$" } : {}, r || {}));
/* a fraction */
const Ff = (n, d, L) => Fr_(n / d, L, { frac:true, al:"Your fraction" });

/* ---------- a ratio that is typed: a box for each number ----------
   V what it is. z: simp only the simplest form is right (one that is worth the same gets a nudge) · any one that is worth the same is right · slips [[[a, b], message], …] · dec decimals are fine · front, end words round the boxes */
function RATQ(o, V, z){
  z = z || {}; const it = NUMQ(o, V.map((v, i) => F(v, { al:`Number ${i + 1} of the ratio`, w:"rtB" })), `${z.front ? `<span class="nw">${z.front}</span> ` : ""}<span class="rtQ">${V.map((v, i) => `@${i}@`).join(' <b class="rtC">:</b> ')}</span>${z.end ? ` <span class="nw">${z.end}</span>` : ""}`), s = it.steps[0];
  s.rt = { V, z }; s.dec = !!z.dec; s.solV = V; it.calc = false; it.sig = o.sig || V.join(":");
  s.chk = X => {
    const same = V.every((v, i) => near(X[i], v)); if(same) return true; if(X.some(x => !(x > 0))) return { nudge:"Use numbers bigger than 0." };
    if(eqR(X, V)) return z.any ? true : z.simp ? { nudge:X.every(isInt) ? "That is worth the same. Can you join the boxes again, to make the numbers smaller?" : "That is worth the same. Use whole numbers, as small as they can be." } : z.eq ? z.eq(X) : { nudge:"That is worth the same. Write it with the numbers in the question." };
    const w = (z.slips || []).find(q => q[0].length === X.length && (q[0].every((v, i) => near(v, X[i])) || (z.simp || z.any) && !q[2] && eqR(q[0], X))); if(w) return w[1];
    if(V.length > 1 && eqR(X, RV(V)) && !eqR(V, RV(V))) return "The numbers are right. Keep the order of the words."; return "";
  };
  return it;
}
/* numbers that a student finds: they are tested together. chk(numbers) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk, sol) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.steps[0].solV = sol || null; it.calc = false; return it; };
function markMake(it, s){
  const one = s.vals.map(raw => { if(empty(raw)) return { invalid:PARSE_MSG.vals }; const r = readNum(raw); if(r.err) return { invalid:"Type a number in every box." }; return Object.assign({ raw }, r); }), bad = one.find(r => r.invalid); if(bad) return bad;
  if(!s.rt && !s.dec && one.some(r => !isInt(r.x))) return { nudge:"Use whole numbers." };
  const c = s.chk(one.map(r => r.x)); return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* ---------- the model: one of the tools’ own questions ---------- */
const TABR = { hm:{ two:1, unit:1, tri:1, grow:1, cut:2, simp:2, whole:2, part:3, back:3, back3:3, over:3, asn:4, strong:4, fit:4 }, wb:{ same:1, rev:1, share:2, pay:2, hid:2, per:2, know:3, frac:3, more:4, most:4, join:4, bef:4, out:5, in:5, find:5 }, cy:{ sort:1, mate:1, one:2, half:2, two:2, along:3, stone:3, pick:3, odd:3, nm:4 }, iw:{ buy:1, sdt:2, back:2, say:3, path:3, which:3, chain:3, dbl:4, fee:4, two:4, trip:5 } };
const VIEW = { hm:"How Many Times as Much?", wb:"What Is One Box Worth?", cy:"Can You Stack Them?", iw:"Is It Worth It?" };
const mqR = (eng, q, o) => Object.assign({ eng, view:VIEW[eng], mq:Object.assign({ l:"sweet" }, q, { tab:TABR[eng][q.kind] }) }, o || {});
const hmQ = (q, o) => mqR("hm", q, o), wbQ = (q, o) => mqR("wb", q, o);
/* one of the tool’s own questions at this level that suits this question */
const levR = (E0, tab, level, ok) => tryQ(() => E0.atLev(tab, LVE[level] || level, 1), q => { if(!ok) return true; return ok(q, E0.derive(q)); }, 900);

/* ---------- pictures ---------- */
const chW = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " || c === "\u202f" || c === "\u00a0" ? .28 : /[−+=<>×÷?$]/.test(c) ? .6 : /[iljt()f]/.test(c) ? .34 : /[mwMW°]/.test(c) ? .86 : .56), 0) * fs;
const txG = (x, y, t, fs, c, a, cls) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${f1n(fs)}" text-anchor="${a || "middle"}" fill="${c || COLR.ink}"${cls ? ` class="${cls}"` : ""}>${t}</text>`;
const lnG = (x1, y1, x2, y2, c, w, d) => `<line x1="${f1n(x1)}" y1="${f1n(y1)}" x2="${f1n(x2)}" y2="${f1n(y2)}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ""} stroke-linecap="round"/>`;
const svgQ = (W, H, h, cls, aria, a) => `<svg class="pcPic fqP ${cls || ""}" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${esc(plainT(aria || "A picture for this question"))}"${a || ""}>${h}</svg>`;
const pillR = (x, y, t, c, fs, f) => { const z = fs || 18, w = chW(t, z) + z * .9; return `<rect x="${f1n(x - w / 2)}" y="${f1n(y - z * .82)}" width="${f1n(w)}" height="${f1n(z * 1.64)}" rx="${f1n(z * .46)}" fill="${f || "#fff"}" stroke="${c}" stroke-width="2"/>` + txG(x, y + z * .35, t, z, c); };
/* bars of equal boxes, one for each kind. o: { n names, C colours, k how wide a box is, W0 the widest they may be, inb(i) words in every box of bar i (inC their colour), brk [[place, words, colour]…] a bracket, ghost show the gap, tray room under them, up room over every bar }
   A place is "all" (every bar), "p0", "p1" … (one bar) or "g0" … (the gap after a shorter bar), as in What Is One Box Worth? */
function barG(V, o){
  o = o || {}; const mx = Math.max(...V), fs = 19, nW = o.n ? Math.max(...o.n.map(t => chW(t, fs))) + 14 : 0, k = o.k || Math.min(58, (o.W0 || 330) / mx), h = o.h || 44, B = o.brk || [], over = i => o.up || B.some(b => b[0] === "p" + i), x0 = 8 + nW, Y = []; let y = 8, s = "";
  V.forEach((v, i) => { y += over(i) ? o.up || (i ? 56 : 46) : i ? 16 : 0; Y.push(y); y += h; }); const xE = x0 + mx * k, all = B.find(b => b[0] === "all"), side = o.side || (all ? 30 + chW(all[1], 20) + 24 : 0);
  const at = p => { if(p === "all") return { x:xE + 30 + (o.pw || 0) / 2, y:(Y[0] + Y[Y.length - 1] + h) / 2 }; const i = +p[1]; return p[0] === "p" ? { x:x0 + V[i] * k / 2, y:Y[i] - 30 } : { x:x0 + (V[i] + mx) / 2 * k, y:Y[i] + h / 2, w:(mx - V[i]) * k }; };
  const brace = (p, c, w) => { const i = +p[1]; if(p === "all"){ const a = Y[0], b = Y[Y.length - 1] + h, m = (a + b) / 2, x = xE + 8; return `<path d="M${f1n(x)} ${a}q8 0 8 8V${f1n(m - 7)}q0 7 7 7q-7 0 -7 7V${b - 8}q0 8 -8 8" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; } if(p[0] === "g") return ""; const a = x0 + 2, b = x0 + V[i] * k - 2, m = (a + b) / 2, t = Y[i] - 5; return `<path d="M${f1n(a)} ${t}q0 -7 7 -7H${f1n(m - 7)}q7 0 7 -6q0 6 7 6H${f1n(b - 7)}q7 0 7 7" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  V.forEach((v, i) => { const C = (o.C || [CB.b, CB.d, CB.y])[i]; if(o.n) s += txG(x0 - 10, Y[i] + h / 2 + 6.5, o.n[i], fs, C.i, "end", "ui"); for(let j = 0; j < v; j++) s += `<rect x="${f1n(x0 + j * k + 1.2)}" y="${Y[i]}" width="${f1n(k - 2.4)}" height="${h}" rx="5" fill="${C.f}" stroke="${C.c}" stroke-width="2"/>` + (o.inb && o.inb(i) ? txG(x0 + (j + .5) * k, Y[i] + h / 2 + 6.5, o.inb(i), Math.min(19, k * .42), o.inC || C.i) : "");
    if((o.ghost || B.some(b => b[0] === "g" + i)) && v < mx) for(let j = v; j < mx; j++) s += `<rect x="${f1n(x0 + j * k + 1.2)}" y="${Y[i]}" width="${f1n(k - 2.4)}" height="${h}" rx="5" fill="none" stroke="${COLR.soft}" stroke-width="1.8" stroke-dasharray="6 5"/>`; });
  B.forEach(([p, t, c]) => { const z = at(p), w = chW(t, 20) + 18; s += brace(p, c || COLR.p, 2.8) + pillR(p === "all" ? xE + 28 + w / 2 : p[0] === "g" ? clamp(z.x, x0 + w / 2, 1e9) : Math.max(z.x, x0 + w / 2 - 8), z.y, t, c || COLR.p, 20); });
  return { s, x0, xE, Y, k, h, at, brace, W:Math.max(xE + 10 + side, x0 + 60), H:y + 10 + (o.tray || 0) };
}
const barsQ = (V, o) => { const g = barG(V, o); return svgQ(g.W, g.H, g.s, "barP", o && o.aria || `Bars: ${V.map((v, i) => `${o && o.n ? o.n[i] : `bar ${i + 1}`} ${v}`).join(", ")}`); };
/* one bar, with each kind in its own colour. o: { C, n, blank no colours } */
function wholeQ(V, o){ o = o || {}; const B = sumR(V), k = Math.min(50, 420 / B), h = 46; let s = "", x = 8, j = 0; V.forEach((v, i) => { const C = o.blank ? { f:"#fff", c:COLR.soft, i:COLR.mut } : (o.C || [CB.b, CB.d, CB.y])[i]; for(let q = 0; q < v; q++, j++) s += `<rect x="${f1n(x + j * k + 1.2)}" y="8" width="${f1n(k - 2.4)}" height="${h}" rx="5" fill="${C.f}" stroke="${C.c}" stroke-width="2"/>`; if(o.n) s += txG(x + (j - v / 2) * k, h + 30, o.n[i], 17, C.i, "middle", "ui"); }); return svgQ(B * k + 16, h + (o.n ? 40 : 18), s, "barP", o.aria || `One bar of ${B} boxes: ${V.join(" and ")}`); }
/* counters in a jumble: every one of them has to be counted */
function countQ(V, o){ o = o || {}; const n = sumR(V), per = n > 8 ? Math.ceil(n / 2) : n, u = 46, L = shuffle(V.flatMap((v, i) => upTo(v).map(() => i))), sh = o.sh || [0, 1, 2]; let s = ""; L.forEach((i, j) => { const C = (o.C || [CB.b, CB.d, CB.y])[i], x = 8 + (j % per + .5) * u, y = 8 + (Math.floor(j / per) + .5) * u; s += sh[i] === 1 ? `<rect x="${f1n(x - 16)}" y="${f1n(y - 16)}" width="32" height="32" rx="5" fill="${C.f}" stroke="${C.c}" stroke-width="2.6"/>` : sh[i] === 2 ? `<path d="M${f1n(x)} ${f1n(y - 19)}l19 33h-38z" fill="${C.f}" stroke="${C.c}" stroke-width="2.6" stroke-linejoin="round"/>` : `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="17" fill="${C.f}" stroke="${C.c}" stroke-width="2.6"/>`; }); return svgQ(per * u + 16, Math.ceil(n / per) * u + 16, s, "cntP", o.aria || "Counters of different kinds"); }
/* a double number line: ONE line, the first amount above it and the second below it. M = [[where from 0 to 1, words above, words below]…] */
function dlineQ(M, o){ o = o || {}; const W = o.x0 ? 520 : 460, x0 = o.x0 || 78, x1 = W - 52, y = 48, X = f => x0 + f * (x1 - x0); let s = lnG(x0, y, x1 + 22, y, COLR.line, 3) + `<path d="M${x1 + 30} ${y}l-11 -6v12z" fill="${COLR.line}"/>` + txG(x0 - 20, y - 16, o.n[0], 17, CB.b.i, "end", "ui") + txG(x0 - 20, y + 30, o.n[1], 17, CB.d.i, "end", "ui"); [[0, "0", "0"]].concat(M).forEach(([f, a, b]) => { s += lnG(X(f), y - 11, X(f), y + 11, COLR.line, 3); [[a, y - 18, CB.b], [b, y + 32, CB.d]].forEach(([t, yy, C]) => { if(t) s += txG(X(f), yy, t, 18, t === "?" ? COLR.q : f ? C.c : COLR.mut); }); }); return svgQ(W, 90, s, "dnlP", o.aria || "A double number line"); }
/* a table. A cell "?" is the one to find */
const tabH = (heads, rows, cls) => `<table class="itT${cls ? " " + cls : ""}">${heads ? `<tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>` : ""}${rows.map(r => `<tr>${r.map((c, i) => i ? `<td${c === "?" ? ' class="qm"' : ""}>${typeof c === "number" ? vs(c) : c}</td>` : `<th>${typeof c === "number" ? vs(c) : c}</th>`).join("")}</tr>`).join("")}</table>`;
/* =====================================================================
   AN ANSWER THAT IS MADE
     bd many   choose every card that fits
     bd ord    click cards in order
     bd paint  colour boxes until they make a ratio
     bd place  drag an amount to the boxes it goes with
   What is made is tested, never compared with ours. sol is one that works,
   shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"" }, z))), s = it.steps[0]; if(s.mode === "ord") s.seq = []; if(s.mode === "many") s.on = []; if(s.mode === "paint"){ s.box = upTo(s.N).map(() => -1); s.pal = 0; } if(s.mode === "place") s.at = null; it.calc = false; it.sig = o.sig || (s.L ? s.L.map(x => plainM(x.h)).join() : s.mode); return it; };
const doneW = s => isDone(s) && !s.last;
/* cards in order: the ones not used yet, then the row they make */
function ordHTML(s){
  const done = isDone(s), seq = doneW(s) ? s.L.map((z, i) => i).sort((a, b) => s.L[a].v - s.L[b].v) : s.seq, E = s.ends || ["least", "greatest"], C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(plainT(s.L[i].h))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${s.L[i].h}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${z.h}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${s.sep || "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? E[0] : k === s.L.length - 1 ? E[1] : ""}</span>`)).join("")}</div>`;
}
/* cards: every one that fits */
const manyHTML = s => { const done = isDone(s); return `<div class="mnR" role="group" aria-label="Cards to choose from">${s.L.map((z, i) => { const on = doneW(s) ? !!z.ok : s.on.includes(i), c = done ? z.ok ? " right" : "" : on ? s.mk && s.mk[i] === false ? " on wrong" : " on" : ""; return `<button type="button" class="mnB${c}" data-mn="${i}" aria-pressed="${on}"${done ? " disabled" : ""}>${z.h}</button>`; }).join("")}</div>`; };
/* boxes to colour. s.C the colours, s.nm their names, s.N how many boxes, s.sol how many of each */
function paintHTML(s){
  const done = isDone(s), B = doneW(s) ? s.sol.flatMap((n, i) => upTo(n).map(() => i)) : s.box, per = s.N > 12 ? Math.ceil(s.N / 2) : s.N, n = s.C.map((c, i) => B.filter(b => b === i).length);
  return `${done ? "" : `<div class="ptP" role="group" aria-label="Colours">${s.C.map((c, i) => `<button type="button" class="ptC${s.pal === i ? " on" : ""}" data-pl="${i}" aria-pressed="${s.pal === i}"><i style="background:${c.f};border-color:${c.c}"></i>${s.nm[i]}</button>`).join("")}</div>`}<div class="ptG${done ? s.last ? " ok" : " ok" : s.marks && !s.marks[0] ? " bad" : ""}" style="--per:${per}" role="group" aria-label="${s.N} boxes">${B.map((b, i) => `<button type="button" class="ptB" data-pb="${i}"${done ? " disabled" : ""} style="${b < 0 ? "" : `background:${s.C[b].f};border-color:${s.C[b].c}`}" aria-label="Box ${i + 1}: ${b < 0 ? "no colour" : s.nm[b].toLowerCase()}"></button>`).join("")}</div><div class="ptN">${s.C.map((c, i) => `<span><i style="background:${c.f};border-color:${c.c}"></i>${n[i]}</span>`).join("")}</div>`;
}
/* the bars, and an amount to put where it goes. s.V, s.T (what the tool says about this story), s.A the amount, s.sol the place */
const plG = s => { const w = chW(s.A, 20) + 18; return barG(s.V, { n:s.T.n, C:s.T.C, k:Math.min(54, 300 / Math.max(...s.V)), up:52, ghost:true, side:w + 42, pw:w, tray:58 }); };
const plP = s => FXp().plL(s.V), FXp = () => WB;
function placeIn(s){
  const g = plG(s), done = isDone(s), at = doneW(s) ? s.sol : s.at, P = plP(s), c = done ? COLR.ok : s.marks && !s.marks[0] ? COLR.bad : COLR.p, w = chW(s.A, 20) + 18; let h = g.s;
  P.forEach(p => { const z = g.at(p), on = at === p, col = on ? c : COLR.soft; h += `<g class="plZ${on ? " on" : ""}" data-p="${p}" tabindex="0" role="button" aria-label="${esc(plZ(s, p))}">` + (p[0] === "g" ? "" : g.brace(p, col, on ? 3 : 2)) + (p[0] === "g" && !on ? `<rect x="${f1n(z.x - z.w / 2)}" y="${f1n(z.y - g.h / 2 - 3)}" width="${f1n(z.w)}" height="${g.h + 6}" rx="7" fill="rgba(255,255,255,.01)" stroke="none"/>` : `<rect x="${f1n(z.x - w / 2)}" y="${f1n(z.y - 17)}" width="${f1n(w)}" height="34" rx="10" fill="${on ? "#fff" : "rgba(255,255,255,.75)"}" stroke="${col}" stroke-width="${on ? 2.8 : 1.8}"${on ? "" : ' stroke-dasharray="5 4"'}/>`) + `${on ? txG(z.x, z.y + 7, s.A, 20, c) : ""}</g>`; });
  if(!done && at == null) h += `<g class="plC" id="plC" transform="translate(${f1n((g.x0 + g.xE) / 2)} ${f1n(g.H - 26)})"><rect x="${f1n(-w / 2)}" y="-19" width="${f1n(w)}" height="38" rx="11" fill="${COLR.p}" stroke="#fff" stroke-width="2"/>${txG(0, 7, s.A, 20, "#fff")}</g>`;
  return h;
}
const plZ = (s, p) => p === "all" ? "All of the bars" : p[0] === "p" ? s.T.bar[+p[1]] : `The gap after ${s.T.people ? s.T.n[+p[1]] : s.T.w[+p[1]]}`;
const plMsg = s => s.say ? `<span class="nSay">${s.say}</span>` : s.at == null ? `Drag ${s.A} to where it goes.` : "Drag it again to move it.";
const bdHTML = (it, s) => { const done = isDone(s), d = done ? " done" : ""; if(s.mode === "ord") return `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>`; if(s.mode === "many") return `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; if(s.mode === "paint") return `<div class="plotQ ptQ${d}" id="ptQ">${paintHTML(s)}</div>`;
  const g = plG(s); return `<div class="plotQ plQ${d}"><svg class="pcPic fqP plS" id="plS" viewBox="0 0 ${f1n(g.W)} ${f1n(g.H - (done ? 50 : 0))}" role="group" aria-label="Bars with places for an amount. Drag the amount, or choose a place with the Tab key and press Enter."><g id="plG">${placeIn(s)}</g></svg>${done ? "" : `<div class="plotF"><span id="plM" aria-live="polite">${plMsg(s)}</span></div>`}</div>`; };
function bindBd(s){
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  if(s.mode === "many"){ const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } }); return; }
  if(s.mode === "paint"){
    const box = $("ptQ"); let on = null; const draw = f => { box.innerHTML = paintHTML(s); if(f != null){ const e = box.querySelector(`[data-pb="${f}"]`); if(e) e.focus({ preventScroll:true }); } }, put = i => { if(s.box[i] === on) return; s.box[i] = on; s.marks = null; draw(); };
    box.addEventListener("pointerdown", e => { const b = e.target.closest("[data-pb]"); if(!b || e.button) return; e.preventDefault(); if(e.target.releasePointerCapture && e.pointerId != null) try{ e.target.releasePointerCapture(e.pointerId); } catch(z){} const i = +b.dataset.pb; on = s.box[i] === s.pal ? -1 : s.pal; put(i); });
    box.addEventListener("pointermove", e => { if(on == null) return; const b = document.elementFromPoint(e.clientX, e.clientY), z = b && b.closest && b.closest("#ptQ [data-pb]"); if(z) put(+z.dataset.pb); });
    const end = () => { on = null; }; ["pointerup", "pointercancel", "pointerleave"].forEach(k => box.addEventListener(k, end));
    /* a finger on a box colours it; anywhere else it scrolls the page */
    box.addEventListener("touchstart", e => { if(e.cancelable && e.touches.length === 1 && e.target.closest("[data-pb]")) e.preventDefault(); }, { passive:false });
    box.addEventListener("click", e => { const p = e.target.closest("[data-pl]"), b = e.target.closest("[data-pb]"); if(p){ s.pal = +p.dataset.pl; draw(); const f = box.querySelector(`[data-pl="${s.pal}"]`); if(f && e.detail === 0) f.focus({ preventScroll:true }); } else if(b && e.detail === 0){ const i = +b.dataset.pb; s.box[i] = s.box[i] === s.pal ? -1 : s.pal; s.marks = null; draw(i); } });
    box.addEventListener("keydown", e => { const b = e.target.closest("[data-pb]"), d = { ArrowLeft:-1, ArrowRight:1 }[e.key]; if(!b || !d) return; e.preventDefault(); e.stopPropagation(); const f = box.querySelector(`[data-pb="${+b.dataset.pb + d}"]`); if(f) f.focus({ preventScroll:true }); }); return;
  }
  const svg = $("plS"), G1 = $("plG"), g = plG(s), P = plP(s); let D = null;
  const draw = f => { G1.innerHTML = placeIn(s); $("plM").innerHTML = plMsg(s); if(f){ const e = G1.querySelector(`[data-p="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / g.W, r.height / g.H); return [(e.clientX - r.left - (r.width - g.W * z) / 2) / z, (e.clientY - r.top - (r.height - g.H * z) / 2) / z]; };
  const w = chW(s.A, 20) + 18, home = () => s.at ? [g.at(s.at).x, g.at(s.at).y] : [(g.x0 + g.xE) / 2, g.H - 26], onC = p => { const h = home(); return absI_(p[0] - h[0]) < w / 2 + 12 && absI_(p[1] - h[1]) < 30; };
  const near1 = p => P.map(q => { const z = g.at(q); return [q, Math.max(absI_(p[0] - z.x) - w / 2, 0) + Math.max(absI_(p[1] - z.y) - 17, 0)]; }).sort((a, b) => a[1] - b[1])[0];
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); if(!onC(p)) return; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} const h = home(); D = { dx:h[0] - p[0], dy:h[1] - p[1], from:p, was:s.at, mv:false }; });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = onC(p) ? "grab" : ""; return; } if(!D.mv && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 5) return; if(!D.mv){ D.mv = true; s.at = null; s.marks = null; s.say = ""; draw(); } D.p = [p[0] + D.dx, p[1] + D.dy]; const c = $("plC"); if(c) c.setAttribute("transform", `translate(${f1n(D.p[0])} ${f1n(D.p[1])})`); const z = near1(D.p); G1.querySelectorAll(".plZ").forEach(q => q.classList.toggle("nr", q.dataset.p === z[0] && z[1] < 46)); });
  const up = () => { const d = D; D = null; if(!d) return; if(d.mv){ const z = near1(d.p); s.at = z[1] < 46 ? z[0] : null; draw(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  svg.addEventListener("click", e => { const z = e.target.closest(".plZ"); if(z && s.at !== z.dataset.p && !D){ s.at = z.dataset.p; s.marks = null; draw(e.detail === 0 ? s.at : null); } });
  svg.addEventListener("keydown", e => { const z = e.target.closest(".plZ"); if(!z || e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); e.stopPropagation(); s.at = z.dataset.p; s.marks = null; draw(s.at); });
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && onC(at(e.touches[0]))) e.preventDefault(); }, { passive:false });
}
const absI_ = Math.abs;
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "place"){ if(!s.at) return { invalid:`Put ${s.A} somewhere first.` }; return s.at === s.sol ? { ok:true, marks:[true] } : bad(s.whyP(s.at)); }
  if(s.mode === "paint"){ const n = s.C.map((c, i) => s.box.filter(b => b === i).length); if(s.box.some(b => b < 0)) return { invalid:"Colour every box first." }; const c = s.chk(n); return c === true ? { ok:true, marks:[true] } : c && c.nudge ? { nudge:c.nudge } : bad(c); }
  if(s.mode === "many"){ if(!s.on.length) return { invalid:"Choose every card that fits first." }; const ex = s.on.filter(i => !s.L[i].ok), ms = s.L.map((z, i) => i).filter(i => s.L[i].ok && !s.on.includes(i)); if(!ex.length && !ms.length) return { ok:true, marks:[true] };
    s.mk = {}; ex.forEach(i => { s.mk[i] = false; }); return bad(ex.length ? s.L[ex[0]].why : `Everything you chose fits, but ${ms.length === 1 ? "one more does" : `${wordN(ms.length)} more do`} as well.`); }
  const E = s.ends || ["least", "greatest"]; if(s.seq.length < s.L.length) return { invalid:`Click every card, the ${E[0]} first.` }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && sq[i - 1].v > z.v + 1e-9); if(k < 0) return { ok:true, marks:[true] };
  if(sq.every((z, i) => !i || sq[i - 1].v >= z.v)) return { nudge:`That is from the ${E[1]} to the ${E[0]}. Turn it round: the ${E[0]} goes first.` }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${sq[k - 1].h} isn’t less than ${sq[k].h}.`);
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field) && !r.full && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span><input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 15 : 26);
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
   RATIO PROBLEMS (rp) — which boxes does the amount go with, what is one
   box worth, and then everything else: share an amount, one part or the
   difference is known, mixes, changes and scales. From What Is One Box
   Worth? NESA dot points 4 to 6. (This page was the Stacked Bar Model
   quiz: its three kinds of question are still here.)
   ===================================================================== */
const { talk, plL, nP, hiV, sayP, isP, CP, CG, MX, C5, lenT } = WB;
const cutD = t => String(t).replace(/\.(<\/span>)?$/, "$1"), nmO = (T, i) => T.people ? T.n[i] : T.w[i], cw = z => cap(plainT(z));
/* what one box is worth, in words · what the usual slips give for a part: the other parts, one box, the wrong boxes */
const oneW = R => R.k === 1 ? `It goes with 1 box, so one box is ${aR(R.z, R.u)}.` : `It goes with ${R.k} boxes, so one box is ${aR(R.N, R.u)} ÷ ${R.k} = ${aR(R.z, R.u)}.`;
const getW = (R, i) => R.V[i] === 1 ? `${cap(nmO(R.T, i))}: ${aR(R.am[i], R.u)}` : `${cap(nmO(R.T, i))}: ${R.V[i]} × ${aR(R.z, R.u)} = ${aR(R.am[i], R.u)}`;
const whyR = R => `${cap(isP(R.T, R.pl, aR(R.N, R.u)))}. ${oneW(R)} ${R.V.map((v, i) => getW(R, i)).join(". ")}.`;
const slipZ = R => { const L = [], B = R.B; if(R.pl !== "all") L.push([R.N / B, `That shares it between all ${B} boxes. It only goes with ${R.k}.`]); R.V.forEach((v, i) => { if("p" + i !== R.pl && v > 1 && v !== R.k) L.push([R.N / v, `That shares it between ${v} boxes. It goes with ${bx_(R.k)}.`]); }); L.push([R.N, `That is ${R.k === 1 ? "right only if it goes with 1 box" : `all ${R.k} boxes together`}.`]); return L.filter(z => !near(z[0], R.z)); };
const slipN = (R, i) => { const L = R.V.map((v, j) => j === i ? null : [R.am[j], `That is ${R.T.people ? R.T.n[j] : `the ${R.T.w[j]}`}.`]); L.push([R.z, "That is one box."], [R.tot, "That is everything together."]); if(R.pl !== "all"){ const z = R.N / R.B; L.push([z * R.V[i], `${cap(isP(R.T, R.pl, aR(R.N, R.u)))}, so it only goes with ${bx_(R.k)}.`]); } else R.V.forEach((v, j) => { if(v > 1) L.push([R.N / v, `Share it between all ${R.B} boxes, not ${v}.`]); }); if(R.pl[0] === "g") L.push([R.N, "That is only the difference."]); return L.filter(z => z && !near(z[0], R.am[i])); };
const lowQ = l => l === "sweet" || l === "mild", R_ = q => WB.derive(q), unitQ = R => R.u === "°" ? "°" : R.u;
/* a row that asks for an amount in this question */
const rowR = (R, lab, i) => rowA(lab, R.am[i], unitQ(R), slipN(R, i)), rowZ = R => rowA("One box is worth", R.z, unitQ(R), slipZ(R)), rowT = R => rowA(R.T.people ? "Altogether" : "All together", R.tot, unitQ(R), [[R.N, R.pl === "all" ? "" : "That is what you were told: it isn’t everything."], [Math.max(...R.am), "That is just the longest bar."]]);
const getL = (T, i) => T.people ? `${T.n[i]} ${T.all("").includes("pay") ? "pays" : "gets"}` : cw(T.w[i]);

/* ---------- where does the amount go? ---------- */
function rpPlace(level){
  const three = level === "medium", q = levR(WB, 3, level === "sweet" ? "sweet" : level === "mild" ? "mild" : "med", (z, R) => z.kind === "know" && R.V.length === (three ? 3 : 2) && Math.max(...R.V) <= 7 && chW(aP(z.N, R.u), 20) < 74); if(!q) return null;
  const all = half(level === "sweet" ? .4 : .28), q2 = all ? Object.assign({}, q, { pl:"all" }) : q, R0 = R_(q), T = R0.T, V = q.V, N = all ? R0.tot : q.N, A = aP(N, R0.u), Ah = aR(N, R0.u), S_ = `${T.intro} ${sayP(T, q2.pl, Ah, q.ls)}`; if(chW(A, 20) > 78) return null;
  const n = nP(V, q2.pl); return BDQ({ cat:"rp-where", key:"place", q:`${S_} Where does the ${Ah} go?`, sig:[q.c, V.join(), q2.pl, N].join(), why:() => `${cap(isP(T, q2.pl, Ah))}, so it goes with ${q2.pl === "all" ? `all ${n} boxes` : bx_(n)}. One box is worth ${aR(r6(N / n), R0.u)}.` }, { mode:"place", V, T, A, sol:q2.pl, whyP:p => `That would mean “${cutD(sayP(T, p, Ah, 0))}”.` });
}
/* which story fits the picture? */
function rpStory(level){
  const sp = level === "spicy", q = levR(WB, 1, "spicy", (z, R) => z.V.length === (sp ? 3 : 2) && Math.max(...z.V) <= 7 && (level !== "sweet" || z.pl[0] !== "g" || half(.3)) && isInt(z.N)); if(!q) return null; const R = R_(q), T = R.T, A = aR(q.N, R.u), P = shuffle(plL(q.V).filter(p => p !== q.pl && nP(q.V, p) !== R.k)).sort((a, b) => (b === "all") - (a === "all")).slice(0, 2);
  return CH({ cat:"rp-where", key:"story", q:`Which story fits the picture?`, pic:barsQ(q.V, { n:T.n, C:T.C, brk:[[q.pl, aP(q.N, R.u)]] }), sig:[q.c, q.V.join(), q.pl, q.N].join(), why:() => `${cap(isP(T, q.pl, A))}.` }, [[sayP(T, q.pl, A, 0)], ...P.map(p => [sayP(T, p, A, 0), `Then the ${A} would go with ${bx_(nP(q.V, p))}.`])], 3);
}
/* the same amount in three stories: how many boxes share it? */
function rpSort(level){
  const q = levR(WB, 1, level === "spicy" ? "med" : "mild", (z, R) => z.kind === "same" && z.L.length >= 3 && new Set(z.L.map(p => nP(z.V, p))).size === z.L.length && (level !== "spicy" || z.V.length > 2)); if(!q) return null; const R = R_(q), T = R.T, S_ = R.S.slice(0, 3), A = aR(q.N, R.u), K = S_.map(s => s.n).sort((a, b) => a - b);
  return SORTQ({ cat:"rp-where", key:"sort", q:`${T.intro} How many boxes does the ${A} go with in each story?`, ...wbQ(q, { after:true, land:"big" }), sig:[q.c, q.V.join(), q.N, S_.map(s => s.p).join()].join("|"), nudge:"Is it for everything, just one bar, or the difference?", why:() => S_.map(s => `“${cutD(s.s)}”: ${bx_(s.n)}, so one box is ${aR(s.z, R.u)}.`).join(" ") }, S_.map(s => [s.s, String(s.n)]), K.map(k => [String(k), k === 1 ? "1 box" : `${k} boxes`]));
}

/* ---------- share an amount ---------- */
/* the amount is put where it goes at Sweet and Mild. At Medium the bars are bare, and “Stuck?” puts it there and sets up one box; at Spicy the steps come after checking */
const mdS = (q, o, l) => wbQ(q, Object.assign(l === "medium" || l === "spicy" ? { start:"put", stop:"box", land:"ans" } : { start:"put", stop:"put", help:["put"], land:"ans" }, o || {}));
function rpShare(level){
  const q = levR(WB, 2, level === "medium" ? "med" : level, (z, R) => z.kind === "share" && !z.u0 && (level !== "medium" || z.V.length === 3)); if(!q) return null; const R = R_(q), T = R.T, o = { cat:"rp-share", key:"share", q:R.txt, ...mdS(q, null, level), sig:[q.c, q.V.join(), q.N].join(), why:() => whyR(R) };
  if(level === "sweet") return FORMQ(Object.assign(o, { q:`${R.txt} ${T.qi(q.i)}` }), [rowZ(R), rowR(R, getL(T, q.i), q.i)]);
  if(level === "mild") return FORMQ(Object.assign(o, { q:`${R.txt} Find each amount.` }), R.V.map((v, i) => rowR(R, getL(T, i), i)));
  return FORMQ(Object.assign(o, { q:`${R.txt} Find each amount.`, calc:!isInt(R.z) }), R.V.map((v, i) => rowR(R, getL(T, i), i)));
}
/* a smaller unit first */
function rpUnit(level){
  const q = levR(WB, 2, "med", (z, R) => z.kind === "share" && !!z.u0); if(!q) return null; const R = R_(q), T = R.T, f = UN[q.u0][1] / UN[q.u][1];
  return FORMQ({ cat:"rp-share", key:"unit", q:`${R.txt} ${T.qi(q.i)} Give your answer in ${uW(q.u, 2)}.`, ...mdS(q, null, level), sig:[q.c, q.V.join(), q.N].join(), why:() => `${aR(q.N, q.u0)} is ${aR(R.N, R.u)}. ${whyR(R)}` }, [rowF(`${aR(q.N, q.u0)} in ${uW(q.u, 2)}`, Fa(R.N, R.u, [[q.N * (f === 60 ? 100 : f / 10), f === 60 ? "There are 60 minutes in an hour, not 100." : `There are ${vs(f)} ${uW(q.u, 2)} in ${aR(1, q.u0)}.`], [q.N * f * 10, `There are ${vs(f)} ${uW(q.u, 2)} in ${aR(1, q.u0)}.`]])), rowR(R, getL(T, q.i), q.i)]);
}
/* is it a fair share? the total, and the ratio */
function rpCheck(level){
  const q = levR(WB, 2, level === "sweet" ? "sweet" : "mild", (z, R) => z.kind === "share" && R.B > 3); if(!q) return null; const R = R_(q), T = R.T, k = pick(["ratio", "total", "ok", "ratio"]), V = q.V, am = R.am.slice(); if(k === "ratio"){ const W = V[0] > 1 ? [V[0] - 1, V[1] + 1] : [V[0] + 1, V[1] - 1]; if(W.some(v => v < 1) || W[0] === W[1] && half(.6)) return null; am[0] = W[0] * R.z; am[1] = W[1] * R.z; } if(k === "total"){ const m = R.z > 4 && isInt(R.z / 2) ? R.z / 2 : R.z * 2; am[0] = V[0] * m; am[1] = V[1] * m; }
  const add = r6(am[0] + am[1]), okT = near(add, R.N), okR = eqR(am, V), s = simR(am.map(v => Math.round(v * 100)));
  return FORMQ({ cat:"rp-share", key:"check", q:`${R.txt} ${CLAIM(pick(PEOPLE.filter(p => !(T.n || []).includes(p))), `${T.people ? `${T.n[0]} ${T.all("").includes("pay") ? "pays" : "gets"} ${aR(am[0], R.u)} and ${T.n[1]} ${T.all("").includes("pay") ? "pays" : "gets"} ${aR(am[1], R.u)}` : `${aR(am[0], R.u)} ${R.u ? "of " : ""}${T.w[0]} and ${aR(am[1], R.u)} ${R.u ? "of " : ""}${T.w[1]}`}.`)}Check two things.`, ...mdS(q, { after:true }), sig:[q.c, V.join(), q.N, k].join(), why:() => `${aR(am[0], R.u)} + ${aR(am[1], R.u)} = ${aR(add, R.u)}, and ${RT(...am)} is ${RT(...s)}. ${k === "ok" ? "Both are right." : `One box is ${aR(R.z, R.u)}, so it should be ${aR(R.am[0], R.u)} and ${aR(R.am[1], R.u)}.`}` },
    [rowYN(`Do they add up to ${aR(R.N, R.u)}?`, okT, `${aR(am[0], R.u)} + ${aR(am[1], R.u)} = ${aR(add, R.u)}.`), rowYN(`Are they in the ratio ${RT(...V)}?`, okR, `${RT(...am)} is ${RT(...s)}.`), rowYN("Is it right?", okT && okR, "It has to pass both checks.")]);
}

/* ---------- one part, or the difference, is known ---------- */
function rpKnow(level, gap){
  const pg = gap ? "g" : "p", q = withSet("wb", { know:gap ? "gap" : "part" }, () => levR(WB, 3, level === "spicy" ? "med" : level === "medium" ? "med" : level, (z, R) => z.kind === "know" && z.pl[0] === pg && (level === "sweet" || level === "mild" ? z.V.length === 2 : gap ? true : z.V.length === 3))); if(!q) return null;
  const R = R_(q), T = R.T, two = R.V.length === 2, o = { cat:gap ? "rp-gap" : "rp-part", key:gap ? "gap" : "part", q:R.txt, ...mdS(q, { land:"tot" }, level), sig:[q.c, q.V.join(), q.pl, q.N].join(), why:() => `${whyR(R)} Altogether: ${R.B} × ${aR(R.z, R.u)} = ${aR(R.tot, R.u)}.` };
  if(level === "sweet") return FORMQ(Object.assign(o, { q:`${R.txt} ${T.qi(q.i)}` }), [rowZ(R), rowR(R, getL(T, q.i), q.i)]);
  if(level === "mild") return FORMQ(Object.assign(o, { q:`${R.txt} ${gap ? "Find each amount." : `${T.qi(q.i)} ${T.qt}`}` }), gap ? R.V.map((v, i) => rowR(R, getL(T, i), i)) : [rowR(R, getL(T, q.i), q.i), rowT(R)]);
  return FORMQ(Object.assign(o, { q:`${R.txt} ${T.qi(q.i)} ${T.qt}` }), [rowR(R, getL(T, q.i), q.i), rowT(R)]);
}
const rpGap = level => rpKnow(level, true);
/* “1½ times as much”: the ratio first */
function rpFrac(level){
  const q = levR(WB, 3, "spicy", (z, R) => z.kind === "frac"); if(!q) return null; const R = R_(q), T = R.T, V = R.V;
  return FORMQ({ cat:q.pl[0] === "g" ? "rp-gap" : "rp-part", key:"frac", q:`${R.txt} ${T.qi(q.i)}`, ...wbQ(q, { start:"rat", stop:"rat", land:"ans" }), sig:[q.c, V.join(), q.pl, q.N].join(), why:() => `${R.kH} means ${RT(...V)}. ${whyR(R)}` }, [rowPick(`The ratio of ${nmO(T, 0)} to ${nmO(T, 1)}`, [[RT(...V)], [RT(...RV(V)), "That is the other way round. Which one is more?"], [RT(V[0], V[0] + V[1]), "That compares the first one with both together."]]), rowR(R, getL(T, q.i), q.i)]);
}

/* ---------- the total, or the ratio, has to be found first ---------- */
const hidN = t => /angle/i.test(t) ? cap(t) : /sleep|wake/i.test(t) ? `the hours ${lc(t)}` : `the ${lc(t)}`;
function rpHid(level){
  const q = levR(WB, 2, "spicy", z => z.kind === "hid" || z.kind === "per"); if(!q) return null; const R = R_(q), H = R.H, per = q.kind === "per", u = R.u, i = q.i;
  return FORMQ({ cat:"rp-share", key:"hid" + q.kind, q:`${R.txt} ${H.qi(i)}`, ...wbQ(q, { start:"tot0", stop:"tot0", land:"ans" }), sig:[q.h || "per", R.V.join(), R.N].join(), why:() => `${cap(H.yes)} So one box is ${aR(R.N, u)} ÷ ${R.B} = ${aR(R.z, u)}, and ${R.V[i]} × ${aR(R.z, u)} = ${aR(R.am[i], u)}.` },
    [rowF(H.qa.replace(/<\/?b>/g, ""), Fa(R.N, u, H.bad.map(b => [b[0], b[1]]))), rowF(cap(hidN(R.n[i]).replace("the ", "")), Fa(R.am[i], u, [...R.am.map((a, j) => j === i ? null : [a, `That is ${hidN(R.n[j])}.`]), [R.z, "That is one box."], per ? [q.N * R.V[i] / R.B, "The perimeter has two lengths and two widths. Halve it first."] : null]))]);
}
function rpPay(level){
  const q = levR(WB, 2, "spicy", z => z.kind === "pay"); if(!q) return null; const R = R_(q), T = R.T, V = R.V;
  return FORMQ({ cat:"rp-share", key:"pay", q:`${R.txt} How much does each of them get?`, ...wbQ(q, { start:"rat", stop:"rat", land:"ans" }), sig:[q.a, q.b, q.N].join(), why:() => `${RT(q.a, q.b)} is ${RT(...V)}. ${whyR(R)}` }, R.V.map((v, i) => rowA(`${T.n[i]} gets`, R.am[i], "$", [[R.am[1 - i], `That is ${T.n[1 - i]}.`], [q.N / 2, "They didn’t put in the same amount, so it isn’t shared equally."], [[q.a, q.b][i] * q.N / 10, ""], [R.z, "That is one box."]].filter(z => z[1]))));
}
/* make a total that works */
function rpMake(level){
  const V = pick([[2, 3, 5], [1, 2, 4], [3, 4, 5], [2, 5], [3, 7], [4, 5]]), B = sumR(V), lo = Math.min(...V), n = pick([10, 12, 15, 20]), k = Math.floor(n / lo) + 1, sol = B * k;
  return MAKEQ({ cat:"rp-share", key:"make", q:`An amount of money is shared in the ratio ${RT(...V)}. Everyone gets a whole number of dollars, and the <b>smallest</b> share is more than $${n}. Write a total that works.`, sig:V.join() + n, why:() => `There are ${B} boxes, so the total is a multiple of ${B}. The smallest share is ${lo} ${lo === 1 ? "box" : "boxes"}. With $${k} in every box, it is $${lo * k}, and the total is $${sol}.` }, [F(sol, { al:"The total" })], "$ @0@", X => { const t = X[0]; if(!(t > 0)) return { nudge:"Use a number bigger than 0." }; if(t % B) return `$${vs(t)} ÷ ${B} isn’t a whole number of dollars.`; return t / B * lo > n ? true : `Then the smallest share is only $${vs(t / B * lo)}.`; }, [sol]);
}

/* ---------- mixes and changes ---------- */
function rpMore(level){
  const q = levR(WB, 4, level, (z, R) => z.kind === "more" && isInt(R.z)); if(!q) return null; const R = R_(q), { C, V, H, s, o, z, nd, d } = R, W = C.w, dif = H[s] - (V[s] - V[o]), u = C.u;
  return FORMQ({ cat:"rp-mix", key:"more", q:`${R.txt} You keep all of the ${W[s]}. How much ${W[o]} goes with it, and how much more is that?`, ...wbQ(q, { start:"bx", stop:"bx", land:"add" }), sig:[q.c, q.a, q.b, q.x, q.y].join(), why:() => `${aR(H[s], u)} of ${W[s]} is ${bx_(V[s])}, so one box is ${aR(z, u)}. The ${W[o]} needs ${bx_(V[o])}: ${aR(nd, u)}. You have ${aR(H[o], u)}, so you need ${aR(d, u)} more.` },
    [rowA(`${cap(W[o])} needed altogether`, nd, u, [dif > 0 ? [dif, "That keeps the difference the same. A ratio needs the same number of boxes."] : null, [H[s], `Then there would be the same amount of each.`], [z, "That is one box."]]), rowA(`More ${W[o]} to add`, d, u, [[nd, "Take away what you have already."], [nd + H[o], "Take away what you have already."]])]);
}
function rpMost(level){
  const q = levR(WB, 4, "med", (z, R) => z.kind === "most" && isInt(R.z)); if(!q) return null; const R = R_(q), { C, V, H, X, s, o, z, tot, left, us } = R, W = C.w, u = C.u;
  return FORMQ({ cat:"rp-mix", key:"most", q:`${R.txt} You make as much as you can.`, ...wbQ(q, { after:true, land:"left" }), sig:[q.c, q.a, q.b, q.x, q.y].join(), why:() => `The ${W[0]} would fill boxes of ${aR(X[0], u)}, and the ${W[1]} boxes of ${aR(X[1], u)}. The ${W[s]} runs out first, so every box is ${aR(z, u)}: ${R.B} × ${aR(z, u)} = ${aR(tot, u)}. ${aR(left, u)} of ${W[o]} is left.` },
    [rowOrd("Which one runs out first?", [[`the ${W[0]}`, `Work out how much is in one box for each of them. The smaller one runs out first.`], [`the ${W[1]}`, `Work out how much is in one box for each of them. The smaller one runs out first.`]], s), rowA("How much can you make?", tot, u, [[H[0] + H[1], "That uses all of both, and then it isn’t the right ratio."], [R.B * R.zo, `There isn’t enough ${W[s]} for that.`], [us[0], "That is only one of them."], [us[1], "That is only one of them."]])]);
}
/* a table of batches */
function rpTab(level){
  const C = pick([["cordial", "water", "cups", 1], ["cement", "sand", "buckets", 1], ["blue", "yellow", "L", 0], ["oil", "vinegar", "mL", 0]]), V = pick([[1, 4], [2, 3], [1, 5], [2, 5], [3, 4], [1, 3]].filter(v => !C[3] || v[0] < v[1])), B = sumR(V), u = C[2], ml = u === "mL" ? 10 : 1, m = pick([3, 4, 5]), n = until(() => pick([6, 7, 8, 9, 10]), z => z !== m), W = V.map(v => v * ml);
  return FORMQ({ cat:"rp-mix", key:"tab", q:`This is a mix of ${C[0]} and ${C[1]}, ${RT(...V)}. What are A and B?`, pic:tabH([cap(C[0]), cap(C[1]), "Total"].map(t => `${t} (${u})`), [[`<b class="thN">${vs(W[0])}</b>`, W[1], B * ml], [`<b class="thN">${vs(W[0] * m)}</b>`, "A", "&nbsp;"], ["&nbsp;", "&nbsp;", vs(B * ml * n)].map((c, i) => i ? c : "B")].map(r => r.map(c => c === "A" || c === "B" ? `<b class="qmL">${c}</b>` : c)), "rtT"), sig:[V.join(), m, n, C[0]].join(), why:() => `${vs(W[0])} × ${m} = ${vs(W[0] * m)}, so A is ${vs(W[1])} × ${m} = ${vs(W[1] * m)}. In the last row, ${vs(B * ml)} × ${n} = ${vs(B * ml * n)}, so B is ${vs(W[0])} × ${n} = ${vs(W[0] * n)}.` },
    [rowA("A =", W[1] * m, u, [[W[1] + W[0] * m - W[0], "Multiply every number in the row by the same number. Don’t add."], [W[1] * n, "That is for the last row."]]), rowA("B =", W[0] * n, u, [[W[1] * n, `That is the ${C[1]}.`], [B * ml * n - B * ml + W[0], "Multiply every number in the row by the same number. Don’t add."], [B * ml * n / V[0], `Share the total between all ${B} parts.`]])]);
}
function rpJoin(level){
  const q = levR(WB, 4, "med", z => z.kind === "join"); if(!q) return null; const R = R_(q), { V, W, s, w, z, x, e, now } = R;
  return RATQ({ cat:"rp-chg", key:"join", q:`${R.txt} What is ${rTo([w[0], w[1]])} now, in simplest form?`, ...wbQ(q, { start:"box", stop:"box", land:"rat" }), sig:[q.c, V.join(), q.e, q.z].join(), why:() => `One box is ${R.N} ÷ ${R.B} = ${z}, so there were ${R.am[0]} ${w[0]} and ${R.am[1]} ${w[1]}. Now there are ${now[0]} ${w[0]}, so it is ${RT(...now)} = ${RT(...s)}.` }, s, { simp:true, slips:[[[V[0] + x, V[1]], `${x} more ${w[0]} isn’t ${x} more boxes. One box is ${z}.`], [V, `That is the ratio before the ${w[0]} went up.`], [[now[0], R.N + x], `That compares the ${w[0]} with everything.`]].filter(k => !eqR(k[0], s)) });
}
function rpBef(level){
  const q = levR(WB, 4, "spicy", z => z.kind === "bef"); if(!q) return null; const R = R_(q), { V0, W0, V, W, z, x, first, oth, w, e } = R;
  return FORMQ({ cat:"rp-chg", key:"bef", q:`${R.txt} How many of each were there at first?`, ...wbQ(q, { start:"same", stop:"same", land:"fst" }), sig:[q.c, q.a, q.b, q.p, q.q, q.z].join(), why:() => `The ${w[1]} didn’t change, so give them the same number of boxes. That is ${RT(...V)} before and ${RT(...W)} after. The ${x} extra ${w[0]} are ${bx_(e)}, so one box is ${z}. At first there were ${V[0]} × ${z} = ${first} ${w[0]} and ${V[1]} × ${z} = ${oth} ${w[1]}.` },
    [rowF(cw(w[0]) + " at first", Fr_(first, [[first + x, "That is how many there are after."], [x, "That is how many came."], [oth, `That is the ${w[1]}.`]])), rowF(cw(w[1]), Fr_(oth, [[first, `That is the ${w[0]}.`], [first + x, `That is the ${w[0]} after.`]]))]);
}

/* ---------- scales ---------- */
const U5 = { cm:"cm", m:"m", km:"km" };
function rpScale(level){
  if(level === "spicy"){ const q = levR(WB, 5, "spicy", (z, R) => z.kind === "find"); if(!q) return null; const R = R_(q), C = R.C, u = R.u1;
    return FORMQ({ cat:"rp-scl", key:"find", q:`${R.txt} What is the scale of the ${C.d}?`, ...wbQ(q, { start:"one", stop:"one", land:"sc" }), calc:true, sig:[q.c, q.j, q.s, q.m].join(), why:() => `${lenT(R.real, u)} ÷ ${vs(q.m)} = ${R.oT}, so 1 cm goes with ${R.oT}. That is ${aR(q.s, "cm")}, so the scale is ${R.sT}.` }, [rowF(`1 cm on the ${C.d} is`, Fa(R.one, u, [[WBin(R.real, u) * q.m, `1 cm is less than ${vs(q.m)} cm, so divide.`]])), rowF(`The scale is 1 :`, Fr_(q.s, [[R.one, "Both sides of a scale have the same unit. Change it to centimetres."], [q.s / 10, `1 ${u} is ${vs(u === "km" ? 100000 : 100)} cm.`], [q.s * 10, `1 ${u} is ${vs(u === "km" ? 100000 : 100)} cm.`], [q.s / 100, `1 ${u} is ${vs(u === "km" ? 100000 : 100)} cm.`]]))]); }
  const q = levR(WB, 5, level === "medium" ? "med" : level, (z, R) => (z.kind === "out" || z.kind === "in" && level !== "sweet") && !z.md); if(!q) return null; const R = R_(q), C = R.C, out = q.kind === "out", u = out ? R.uR : "cm", ans = out ? WBin(R.real, u) : q.m, ul = { cm:"centimetres", m:"metres", km:"kilometres" }[u];
  const o = { cat:"rp-scl", key:out ? "out" : "in", q:`${R.txt} ${out ? `How long is ${R.o} really, in ${ul}?` : `How long is ${C.md ? "the model" : `it on the ${C.d}`}, in centimetres?`}`, ...wbQ(q, { start:"many", stop:R.u1 === "cm" ? "many" : "unit", help:["many"], land:"far" }), calc:level === "medium", sig:[q.kind, q.c, q.j, q.s, q.m].join(), why:() => `1 cm goes with ${aR(q.s, "cm")}${R.u1 === "cm" ? "" : `, which is ${R.oT}`}. ${out ? `${vs(q.m)} × ${R.oT} = ${lenT(R.real, R.u1)}${R.u1 === R.uR ? "" : ` = ${R.rT}`}.` : `${R.rT} ${R.u1 === R.uR ? "" : `is ${lenT(R.real, R.u1)}, and that `}÷ ${R.oT} = ${vs(q.m)}, so it is ${vs(q.m)} cm.`}` };
  const f = u === "km" ? 100000 : u === "m" ? 100 : 1, F1 = Fa(ans, u, out ? [[q.m * q.s, u === "cm" ? "" : `That is in centimetres. There are ${vs(f)} cm in 1 ${u}.`], [ans * 10, `Check how many centimetres are in 1 ${u}.`], [ans / 10, `Check how many centimetres are in 1 ${u}.`], u === "km" ? [ans * 1000, "That is in metres."] : null] : [[ans * 10, "Check the units again."], [ans / 10, "Check the units again."], [ans * 100, "Check the units again."]]);
  if(level === "medium") return NUMQ(o, [F1]);
  return FORMQ(o, [rowOrd(`What does ${R.sH} mean?`, [[`1 cm on the ${C.d} is ${aR(q.s, "cm")} really`, ""], [`1 cm on the ${C.d} is ${aR(q.s, "m")} really`, "Both sides of a scale have the same unit."]].map((z, i) => [z[0], z[1] || "Both sides of a scale have the same unit."]), 0), rowF(out ? `${cap(R.o)} is really` : C.md ? "The model is" : `On the ${C.d} it is`, F1)]);
}
const WBin = (cm, u) => r6(cm / ({ cm:1, m:100, km:100000 }[u]));

/* ---------- somebody says something that isn’t right ---------- */
const rpMis = misQ("rp-mis", {
  bars:l => { const [a, b, n] = pick([[2, 3, 60], [2, 3, 30], [3, 5, 120], [1, 3, 24]]), B = a + b; return { q:`Mia and Zoe share $${n} in the ratio ${RT(a, b)}. One box is $${n} ÷ ${b} = $${n / b}.`, L:[[`Both of them share it, so there are ${B} boxes`], ["They should multiply", "Then one box would be worth more than the total."], [`They should divide by ${a}`, `Mia isn’t the only one who gets some.`], ["They should divide by 2, because there are two people", "They don’t get the same amount."]], w:`$${n} ÷ ${B} = $${n / B} in one box. Mia gets $${a * n / B} and Zoe gets $${b * n / B}.` }; },
  part:l => { const [a, b, n] = pick([[2, 3, 30], [3, 5, 60], [2, 3, 60], [1, 4, 40]]), B = a + b; return { q:`Mia and Zoe share some money in the ratio ${RT(a, b)}. Zoe gets $${n}. One box is $${n} ÷ ${B} = ${aR(n / B, "$")}.`, L:[[`The $${n} is just Zoe’s, so it goes with ${b} boxes`], [`They should divide by ${a}`, "Those are Mia’s boxes."], ["They should multiply", `Then one box would be worth more than $${n}.`], [`There aren’t ${B} boxes`, `There are, but the $${n} doesn’t go with all of them.`]], w:`$${n} ÷ ${b} = $${n / b} in one box, so Mia gets $${a * n / b}, and there was $${B * n / b} altogether.` }; },
  gap:l => { const [a, b, n] = pick([[2, 5, 36], [3, 5, 40], [1, 4, 60], [2, 5, 60]]), d = b - a; return { q:`The ratio of goats to sheep on a farm is ${RT(a, b)}. There are ${n} more sheep than goats, so one box is ${n} ÷ ${b} = ${vs(n / b)}.`, L:[[`${n} is the difference, so it goes with ${d} boxes`], [`They should divide by ${a + b}`, "That would be for all of the animals."], ["They should add", "You have to share the difference between its boxes."], [`There aren’t ${b} boxes of sheep`, `There are, but ${n} isn’t all of the sheep.`]], w:`${b} − ${a} = ${d}, and ${n} ÷ ${d} = ${n / d} in one box. So there are ${a * n / d} goats and ${b * n / d} sheep.` }; },
  mix:l => { const [a, b, k] = pick([[2, 3, 4], [1, 4, 3], [2, 5, 3], [3, 4, 4]]), x = a * k, y = b * k, w = x + b - a; return { q:`The mix is ${RT(a, b)}, blue to yellow. I have ${x} L of blue, so I need ${w} L of yellow, because it is ${b - a} more.`, L:[["A ratio isn’t about how many more"], ["They need less yellow than blue", `In ${RT(a, b)} there is more yellow.`], ["They need the same amount of each", "Then it would be 1 : 1."], ["They can’t work it out without the total", "One of the amounts is enough."]], w:`${x} L is ${bx_(a)}, so one box is ${k} L. The yellow is ${b} × ${k} = ${y} L.` }; },
  scl:l => { const [s, m] = pick([[100, 6], [200, 8], [500, 4]]), r = s * m / 100; return { q:`The scale is ${RT(1, s)} and the room is ${m} cm long on the plan, so it is really ${vs(s * m)} m long.`, L:[["Both sides of a scale have the same unit, so that is centimetres"], ["They should divide", "The real room is longer than the drawing."], ["They should add", "The real room is a number of <b>times</b> as long."], ["You can’t tell without the width", "The length on the plan is enough."]], w:`${m} × ${s} = ${vs(s * m)} <b>cm</b>, which is ${vs(r)} m.` }; },
  eq:l => { const [a, b, n] = pick([[2, 3, 60], [1, 4, 100], [3, 5, 80]]), B = a + b, W = b > a + 1 ? [a + 1, b - 1] : [a - 1, b + 1], z = n / B; return { q:`Share $${n} in the ratio ${RT(a, b)}. I got $${W[0] * z} and $${W[1] * z}, and that adds up to $${n}, so it is right.`, L:[["It adds up, but the ratio is wrong"], ["It doesn’t add up", `$${W[0] * z} + $${W[1] * z} = $${n}.`], ["The bigger share should come first", "The order is right."], ["You can’t check it", "You can: check the total and the ratio."]], w:`$${W[0] * z} : $${W[1] * z} is ${RT(...simR(W))}. One box is $${n} ÷ ${B} = $${z}, so the shares are $${a * z} and $${b * z}.` }; },
  add:l => ({ q:`The ratio of juniors to seniors in a club is ${RT(2, 3)}. Then 5 juniors and 5 seniors join, so it is still ${RT(2, 3)}.`, L:[["The same number of each only keeps the ratio when it was 1 : 1"], ["The ratio can’t change", "It changes whenever the two numbers aren’t multiplied by the same number."], ["More juniors joined", "The same number of each joined."], ["There are fewer seniors now", "5 more seniors joined."]], w:`With 20 juniors and 30 seniors it was ${RT(2, 3)}. With 25 and 35 it is ${RT(5, 7)}.` })
}, { sweet:["bars", "part"], mild:["bars", "part", "gap", "eq"], medium:["gap", "mix", "scl", "eq"], spicy:["add", "gap", "mix", "scl"] });
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it, check
   it. Medium: say why first. Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  cs:typeof csRead === "undefined" ? null : {
    sweet:[csRead, csTimes, csPaint, csSimp, csWords, csSame, csMiss, csPart, csMatch, csMis],
    mild:[csSort, csTimes, csSimp, csPart, csWords, csSame, csStrong, csMiss, csOf, csMis],
    medium:[csWords, csUnit, csSimp, csBack, csStrong, csPaint, csMiss, csMake, csOf, csMis],
    spicy:[csUnit, csSimp, csOver, csOrd, csBack, csMiss, csGrow, csMake, csAsn, csMis] },
  rp:typeof rpShare === "undefined" ? null : {
    sweet:[rpPlace, rpShare, rpStory, rpKnow, rpCheck, rpMore, rpShare, rpScale, rpKnow, rpMis],
    mild:[rpPlace, rpShare, rpGap, rpKnow, rpTab, rpStory, rpMore, rpScale, rpGap, rpMis],
    medium:[rpSort, rpShare, rpKnow, rpGap, rpMost, rpPlace, rpUnit, rpJoin, rpScale, rpMis],
    spicy:[rpSort, rpHid, rpFrac, rpPay, rpBef, rpGap, rpScale, rpMake, rpStory, rpMis] },
  ru:typeof ruOne === "undefined" ? null : {
    sweet:[ruSort, ruMean, ruOne, ruLine, ruWrite, ruTab, ruUnit, ruSame, ruOne, ruMis],
    mild:[ruSort, ruOne, ruUnit, ruTab, ruWrite, ruSame, ruUse, ruLine, ruUnit, ruMis],
    medium:[ruSort, ruOne, ruKmh, ruTab, ruBoth, ruUse, ruWhy, ruUnit, ruOdd, ruMis],
    spicy:[ruSort, ruKmh, ruOne, ruBoth, ruOrd, ruUse, ruOdd, ruMake, ruAsn, ruMis] },
  br:typeof brSpd === "undefined" ? null : {
    sweet:[brSame, brSpd, brRate, brShelf, brFast, brSame, brSpd, brRate, brShelf, brMis],
    mild:[brHund, brSpd, brRate, brShelf, brTrap, brHund, brSpd, brFast, brRate, brMis],
    medium:[brBuy, brSpd, brRate, brIs, brTime, brBuy, brSpd, brWorth, brTrap, brMis],
    spicy:[brBuy, brSpd, brRate, brFee, brAvg, brBuy, brWorth, brMake, brAsn, brMis] },
  dt:typeof dtRead === "undefined" ? null : {
    sweet:[dtRead, dtMean, dtSpeed, dtMatch, dtTab, dtFast, dtStop, dtStory, dtRead, dtMis],
    mild:[dtRead, dtSpeed, dtMean, dtMatch, dtFast, dtStop, dtStory, dtSpeed, dtCan, dtMis],
    medium:[dtDraw, dtSpeed, dtTwo, dtStory, dtDrawF, dtAvg, dtMatch, dtDraw, dtTot, dtMis],
    spicy:[dtDraw, dtSpeed, dtTwo, dtMake, dtAvg, dtDrawF, dtTot, dtDraw, dtAsn, dtMis] }
};
/* the mixed quiz: which paper each question comes from. Four on ratios, six on rates */
const MIXPAT = Object.fromEntries(["sweet", "mild", "medium", "spicy"].map((l, i) => [l, [["cs", "ru", "rp", "br", "dt", "cs", "ru", "rp", "br", "dt"], ["rp", "br", "cs", "ru", "dt", "rp", "ru", "br", "cs", "dt"], ["cs", "dt", "rp", "ru", "br", "rp", "dt", "br", "cs", "ru"], ["rp", "ru", "dt", "br", "cs", "br", "rp", "dt", "ru", "cs"]][i]]));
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "") + "|" + (it.sig || "") + "|" + (it.pic || "").length;
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__RRQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
    MIXPAT[level].forEach(k => {
      const cats = new Set(items.map(x => x.cat)), dup = x => cats.has(x.cat) || !!x.key && items.some(y => y.key === x.key); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (dup(got) && !dup(it))) got = Object.assign(it, { _j:j }); if(!dup(it)) break; }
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
/* what only makes sense with a class in front of the board: something to put in place by hand, a guess that is held until later */
const DROPS = new Set(["live", "tem"]), heldS = s => !!(s.ask && s.ask.hold) || !!s.hands;
function dropSteps(it){
  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), all = E.ST.slice(), st = E.ST, only = it.settled && it.only2 || it.only, keep = only ? [st[0]].concat(only.map(id => st.find(s => s.id === id)).filter(Boolean)) : st.filter(s => !(DROPS.has(s.id) || heldS(s)) || s.id === it.start || s.id === it.stop);
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]); st.forEach((s, i) => { E.IDX[s.id] = i; });
  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it (and what it says about itself, such as how far something slides) */
  let at = 0, n = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else { const j = at + .5 + ++n * .001; E.IDX[id] = j; E.ST[j] = all.find(s => s.id === id); } });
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
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\s*(.)/, (m, a, c) => upX(c))}`;
  return [s.t, gapN(tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, ""))];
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
  if(s.t === "num" && s.chk) return markMake(it, s);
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
  if(s.t === "bd") return markBd(it, s);
  if(s.t === "pad") return markPad(it, s);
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
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = gapN(msg); }
/* a sentence that ends in a number, then one that starts with a number, would read as a decimal: 5. 2 is */
function gapN(h){ return String(h).replace(/(\d[°Cm%]*(?:<\/[a-z]+>|<!--e-->)*(?:<b class="pu">)?\.(?:<\/[a-z]+>)*) (?=(?:<\/?[a-z][^>]*>|<!--e-->|[−(\[])*\d)/g, (m, a) => /^\d[^\d]*<b>/.test(a) ? m : a + '<br>'); }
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
  if(s.t === "bd") return bdHTML(it, s);
  if(s.t === "pad") return padHTML(s);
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
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  Calc.sync(it); loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${["plot", "bd", "pad"].includes(s.t) ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + (it.keys && it.calc && isDone(s) && Calc.atLevel() ? `<button class="calcInline keysB" type="button" data-keys="${keyList(it.keys)}" title="Watch the MMT-100AU press these keys">${CALC_ICO}<span>Press <b>${keyShow(it.keys)}</b></span></button>` : "") + `</div>`;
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
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); /* the first choice of some forms decides what the other lines ask for */ if(s.alt && i === "0" && s.rows[0].ans !== v){ swapAlt(cur(), s, v); paint(); const n = $("qCard").querySelector(`[data-cf="0|${v}"]`); if(n) n.focus({ preventScroll:true }); return; } if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
  if(!isDone(s)){ if(s.t === "bd") bindBd(s); if(s.t === "pad") bindPad(s); }
  card.querySelectorAll("[data-keys]").forEach(b => b.addEventListener("click", () => Calc.play(b.dataset.keys.split(","))));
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
const EXTRA = new Set(["oth", "rule", "live", "same", "batch", "rest", "who", "chk", "again", "free", "read", "back", "small", "what"]);
function landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }
function settle(it, ok){
  { const z = it.steps[0]; if(z.alt && z.rows.length === 1) swapAlt(it, z, z.def); }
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
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "cs-rat":"Writing a ratio in the order of the words", "cs-cmp":"How many times as much", "cs-same":"Ratios that are the same", "cs-simp":"Simplest form", "cs-unit":"Ratios with different units", "cs-part":"A part of what?", "cs-mix":"Comparing two mixes", "cs-mis":"Ratios: explaining what is true",
  "rp-where":"Which boxes the amount goes with", "rp-share":"Sharing an amount", "rp-part":"One part is known", "rp-gap":"The difference is known", "rp-mix":"Mixing in a ratio", "rp-chg":"When a ratio changes", "rp-scl":"Scales on plans and maps", "rp-mis":"Ratio problems: explaining what is true",
  "ru-rr":"Ratio or rate?", "ru-wr":"What a rate says, and its units", "ru-one":"What goes with 1", "ru-use":"Using a rate", "ru-unit":"The same rate in different units", "ru-kms":"km/h and m/s", "ru-mis":"Rates: explaining what is true",
  "br-buy":"Best buys", "br-spd":"Speed, distance and time", "br-rate":"Rates that people use", "br-is":"Is it a rate at all?", "br-mis":"Rate problems: explaining what is true",
  "dt-read":"Reading a distance–time graph", "dt-spd":"Speed from a graph", "dt-sty":"Graphs and stories", "dt-draw":"Drawing a distance–time graph", "dt-avg":"The whole trip", "dt-mis":"Distance–time graphs: explaining what is true"
};
const SUB = {
  cs:"Ten questions about comparing with ratios: how many times as much, the order of the words, ratios that are the same, simplest form, and a part of what.",
  rp:"Ten questions about ratio problems. Find which boxes the amount goes with, then what one box is worth. Everything else follows.",
  ru:"Ten questions about rates: ratio or rate, what goes with 1, using a rate, and the same rate in different units.",
  br:"Ten questions about using rates. Make one amount the same to compare two packets, find a distance, a time or a speed, and check that it is a rate at all.",
  dt:"Ten questions about distance–time graphs: read them, find speeds, match them with stories, and draw them.",
  mix:"Ten questions from the whole topic: four on ratios, and six on rates and distance–time graphs."
};
const DESC = {
  cs:{ sweet:"Count, colour and join boxes. The model sits beside you.", mild:"How many times as much, simplest form, a part of the whole, and a mistake to find.", medium:"Different units, decimals, three amounts, and fractions turned back into ratios.", spicy:"Fractions, four drinks to put in order, two that grew by the same amount, and make your own." },
  rp:{ sweet:"Put the amount where it goes, then find one box. The model sits beside you.", mild:"Share an amount, or start from one part or the difference. Then mixes, plans and a mistake to find.", medium:"Three people, smaller units, maps, what runs out first, and what happens when more join.", spicy:"The total or the ratio has to be found first. Before and after, find a scale, and make a total that works." },
  ru:{ sweet:"Whole numbers, with the amounts lined up beside you. One unit changes at a time.", mild:"Dollars and cents, tables, and a rate for a longer or shorter time.", medium:"Halves and quarters, both of the 1s, and km/h to m/s.", spicy:"m/s to km/h, speeds in three different units, mend a pair that doesn’t belong, and make your own." },
  br:{ sweet:"A small packet and a big one, trips of whole hours, and rates such as heartbeats.", mild:"Find what 100 g costs, for both. Trips with half hours, and stories where doubling doesn’t work.", medium:"Choose what to make the same: the size or the money. Trips in minutes, and food that goes off.", spicy:"Special offers, there and back at two speeds, something to pay first, and two rates in one story." },
  dt:{ sweet:"Read the graph, find the stop, and match it with a story.", mild:"Read between the numbers, find the speed of one part, and spot a graph that can’t be a trip.", medium:"Draw a trip by dragging its points. Two people, and the average for the whole trip.", spicy:"Draw a trip from its speeds, or make one up that fits. The way home, and when two people meet." },
  mix:{ sweet:"Every idea in the topic, with whole numbers and the model beside you.", mild:"Tables, hundredths and half hours, from the whole topic.", medium:"Say why first, choose your own way, and draw a graph.", spicy:"More than one step, make your own, and explain what is true." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/=/g, " =");
const CALC_KEY = "mmt.ratiosQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null, may = false;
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
  /* is there a calculator at this level, and on this question? */
  const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);
  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $("calcBtn"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle("off", !may); b.setAttribute("aria-disabled", String(!may)); b.title = may ? "Calculator on or off (C)" : "No calculator for this one"; if(open && !may) toggle(false, true); }
  function toggle(on, quiet){
    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. The numbers are chosen so that you can do it without.", "warn"); return; }
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", CALC_URL);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); }
  }
  /* a question's keys, pressed on this calculator */
  function play(keys){ if(!allowed || !may) return; if(!open) toggle(true); let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true, gap:380, deg:false }); return; } if(++n < 60) setTimeout(go, 100); }; go(); }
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
    void saved; $("calcBtn").hidden = true;
    paint();
  }
  return { build, toggle, paint, play, allowed, sync, atLevel, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed || lowL(Q.levelKey) ? "off" : Q.calcUsed ? "used" : "unused")]);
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
window.__RRQ__ = { barG, plG, plP, RATQ, planeGeo, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
