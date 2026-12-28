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
ENG.iw = (function(HOOK){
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
     IS IT WORTH IT?: settings
     ===================================================================== */
  const STORE = "mmt.isItWorthIt.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Best buy", 2:"Speed, distance, time", 3:"Rates around us", 4:"Is it a rate?", 5:"Stand it up" };
  const SET0 = { tab:1, lev:"mix", mk:"lev", what:true, tem:false };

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


  /* ================= relate/rates.js: rates on a double number line (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js, pct.js, stack.js, worth.js and dnl.js. In a rate the amount is ABOVE the line and what it is measured for is BELOW it, so 80 km/h is km above h.
       amounts    A_(v, u) an amount as text, AH as HTML (1 page, 1 bus, 12 m²) · cntR(u) is it something that is counted? · oneW(u) "1 h" · unW(u, n) the unit in words · smU(v, u) the same amount in a smaller unit when it is less than 1 (0.4 kg → 400 g) · renU(v, u, w) in another unit of the same kind
       RC         the things that rates are about: { t title · a, b the units · n the names of the lines · s(A, B) the story · qa(B), qb(A) the two questions · r usual rates · B usual amounts of the bottom one · x true when both unit rates mean something }
       rates      rS(r, a, b) 80 km/h as HTML · rP(r, a, b) 80 km per hour
       tabR(names, cols, o)   a ratio table with its rows in the same order: above, then below; a column is [top, bottom], null is a “?”
       rateS(sp, b, M)        the picture. M = { n names, win what the bottom line goes up to, tk ticks [{ v, ta, tb, o, oa, ob }], pts pairs [{ k key, v, ta, tb, ca, cb, oa, ob, o, tie, sa, sb (the old name, small) }], jm the same jump above and below [{ v0, v1, w, t, c, lift, fit }], ac across [{ v, w, o, dn, c }], top, bot } → D
                              v is always an amount below the line, so a pair can’t be drawn in two different places. (Only a pair that doesn’t belong has a vt, where its top half is: the mark leans, skewS)
       acrS(sp, key, D, f, words, o)   an arrow across the line, from one amount of a pair to the other
     ================= */
  const CNT = new Set(["words", "pages", "beats", "students", "teachers", "buses", "tickets", "people", "goals", "games", "photos", "rolls", "bowls", "pens", "days", "weeks", "points", "eggs", "packs"]), cntR = u => CNT.has(u);
  const SGL = { buses:"bus", people:"person", "m²":"m²", "km²":"km²", MB:"MB" }, sgU = u => SGL[u] || (cntR(u) ? u.replace(/s$/, "") : u);
  const A_ = (v, u) => u === "$" ? money(v) : u === "c" ? `${vs(v, 2)}c` : `${vs(v, 4)}\u00a0${v === 1 ? sgU(u) : u}`, AH = (v, u) => `<span class="nw">${A_(v, u)}</span>`;
  const UWR = Object.assign({}, UW, { "m²":"square metres", "km²":"square kilometres", MB:"megabytes" }), unW = (u, n) => { const w = UWR[u] || u; return n === 1 ? SGL[u] && cntR(u) ? SGL[u] : w.replace(/s$/, "") : w; }, oneW = u => A_(1, u);
  const renU = (v, u, w) => r6(v * UN[u][1] / UN[w][1]);
  const SMU = { kg:"g", L:"mL", km:"m", m:"cm", h:"min", min:"s" }, smU = (v, u) => v < 1 && SMU[u] ? [renU(v, u, SMU[u]), SMU[u]] : [v, u];
  const rTx = (r, a, b) => cntR(b) ? `${A_(r, a)} per\u00a0${sgU(b)}` : a === "$" || a === "c" ? `${A_(r, a)}/${b}` : cntR(a) ? `${vs(r, 4)}\u00a0${r === 1 ? sgU(a) : a}/${b}` : `${vs(r, 4)}\u00a0${a}/${b}`, rS = (r, a, b) => `<span class="nw">${rTx(r, a, b)}</span>`, rP = (r, a, b) => `${AH(r, a)} per ${unW(b, 1)}`;
  /* one of them does, more of them do */
  const doN = B => /^1\D/.test(String(B).replace(/<[^>]+>/g, "")) ? "does" : "do";
  const RC = {
    car:{ t:"A car trip", a:"km", b:"h", n:["Distance", "Time"], s:(A, B) => `At a steady speed, a car travels ${A} in ${B}.`, qa:B => `How far does it travel in ${B}?`, qb:A => `How long does it take to travel ${A}?`, r:[60, 70, 75, 80, 90, 95, 100, 110], B:[2, 3, 4, 5], what:"speed" },
    train:{ t:"A train trip", a:"km", b:"h", n:["Distance", "Time"], s:(A, B) => `At a steady speed, a train travels ${A} in ${B}.`, qa:B => `How far does it travel in ${B}?`, qb:A => `How long does it take to travel ${A}?`, r:[90, 100, 120, 140, 150], B:[2, 3, 4, 5], what:"speed" },
    bike:{ t:"A bike ride", a:"km", b:"h", n:["Distance", "Time"], s:(A, B) => `At a steady speed, Zoe rides ${A} in ${B}.`, qa:B => `How far does she ride in ${B}?`, qb:A => `How long does it take her to ride ${A}?`, r:[12, 14, 15, 16, 18, 20, 24], B:[2, 3, 4], what:"speed" },
    jog:{ t:"A steady jog", a:"km", b:"min", n:["Distance", "Time"], s:(A, B) => `At a steady speed, Ava jogs ${A} in ${B}.`, qa:B => `How far does she jog in ${B}?`, qb:A => `How long does she take to jog ${A}?`, r:[], B:[], x:1, what:"speed" },
    run:{ t:"A runner", a:"m", b:"s", n:["Distance", "Time"], s:(A, B) => `At a steady speed, a runner covers ${A} in ${B}.`, qa:B => `How far does the runner go in ${B}?`, qb:A => `How long does the runner take to go ${A}?`, r:[4, 5, 6, 7, 8], B:[5, 8, 10, 12], what:"speed" },
    apple:{ t:"Apples", a:"$", b:"kg", n:["Cost", "Mass"], s:(A, B) => `${B} of apples costs ${A}.`, qa:B => `How much does ${B} cost?`, qb:A => `How many kilograms can you buy for ${A}?`, r:[2.5, 3, 3.5, 4, 4.5, 5, 6], B:[2, 3, 4, 5, 6], x:1, what:"price" },
    juice:{ t:"Orange juice", a:"$", b:"L", n:["Cost", "Volume"], s:(A, B) => `${B} of juice costs ${A}.`, qa:B => `How much does ${B} cost?`, qb:A => `How many litres can you buy for ${A}?`, r:[1.5, 2, 2.5, 3, 3.5, 4], B:[2, 3, 4, 5, 6], x:1, what:"price" },
    rope:{ t:"Rope", a:"$", b:"m", n:["Cost", "Length"], s:(A, B) => `${B} of rope costs ${A}.`, qa:B => `How much does ${B} cost?`, qb:A => `How many metres can you buy for ${A}?`, r:[1.5, 2, 2.5, 3, 4, 5], B:[2, 3, 4, 5, 6, 8], x:1, what:"price" },
    pay:{ t:"A weekend job", a:"$", b:"h", n:["Pay", "Time"], s:(A, B) => `Leo is paid ${A} for ${B} of work.`, qa:B => `How much is he paid for ${B}?`, qb:A => `How many hours does he work to earn ${A}?`, r:[18, 20, 22, 24, 25, 26], B:[2, 3, 4, 5], what:"pay" },
    tap:{ t:"A garden tap", a:"L", b:"min", n:["Water", "Time"], s:(A, B) => `A tap fills ${A} in ${B}.`, qa:B => `How much water does it give in ${B}?`, qb:A => `How long does it take to give ${A}?`, r:[6, 8, 9, 10, 12, 14, 15, 18], B:[2, 3, 4, 5], what:"flow" },
    jug:{ t:"Filling jugs", a:"L", b:"s", n:["Water", "Time"], s:(A, B) => `A tap fills ${A} in ${B}.`, qa:B => `How much water does it give in ${B}?`, qb:A => `How long does it take to give ${A}?`, r:[], B:[], x:1, what:"flow" },
    type:{ t:"Typing", a:"words", b:"min", n:["Words", "Time"], s:(A, B) => `Ivy types ${A} in ${B}.`, qa:B => `How many words does she type in ${B}?`, qb:A => `How long does she take to type ${A}?`, r:[30, 35, 40, 45, 50, 60], B:[2, 3, 4, 5], what:"rate" },
    print:{ t:"A printer", a:"pages", b:"min", n:["Pages", "Time"], s:(A, B) => `A printer prints ${A} in ${B}.`, qa:B => `How many pages does it print in ${B}?`, qb:A => `How long does it take to print ${A}?`, r:[12, 15, 18, 20, 24], B:[2, 3, 4, 5], what:"rate" },
    heart:{ t:"A heartbeat", a:"beats", b:"min", n:["Beats", "Time"], s:(A, B) => `A heart beats ${A.replace(/(\u00a0| )beats?/, "")} times in ${B}.`, qa:B => `How many times does it beat in ${B}?`, qb:A => `How long does it take to beat ${A.replace(/(\u00a0| )beats?/, "")} times?`, r:[60, 64, 70, 72, 75, 80, 90], B:[2, 3, 4, 5], what:"rate" },
    paint:{ t:"Painting a fence", a:"m²", b:"L", n:["Area", "Paint"], s:(A, B) => `${B} of paint covers ${A}.`, qa:B => `What area does ${B} cover?`, qb:A => `How much paint covers ${A}?`, r:[10, 12, 14, 15, 16], B:[2, 3, 4, 5, 6], what:"rate" },
    down:{ t:"A download", a:"MB", b:"s", n:["Data", "Time"], s:(A, B) => `A phone downloads ${A} in ${B}.`, qa:B => `How much does it download in ${B}?`, qb:A => `How long does it take to download ${A}?`, r:[5, 8, 12, 15, 20, 25], B:[4, 5, 6, 8, 10], what:"speed" },
    bus:{ t:"School buses", a:"students", b:"buses", n:["Students", "Buses"], s:(A, B) => doN(B) === "does" ? `${B} carries ${A}, and every bus carries the same number.` : `${B} carry ${A}, with the same number on each bus.`, qa:B => `How many students ${doN(B)} ${B} carry?`, qb:A => `How many buses carry ${A}?`, r:[40, 42, 45, 48, 50], B:[2, 3, 4, 5], what:"rate" },
    tick:{ t:"Movie tickets", a:"$", b:"tickets", n:["Cost", "Tickets"], s:(A, B) => `${B} ${doN(B) === "does" ? "costs" : "cost"} ${A}.`, qa:B => `How much ${doN(B)} ${B} cost?`, qb:A => `How many tickets can you buy for ${A}?`, r:[8, 9, 11, 12, 14, 15], B:[2, 3, 4, 5, 6], what:"price" },
    roll:{ t:"Bread rolls", a:"$", b:"rolls", n:["Cost", "Rolls"], s:(A, B) => `${B} ${doN(B) === "does" ? "costs" : "cost"} ${A}.`, qa:B => `How much ${doN(B)} ${B} cost?`, qb:A => `How many rolls can you buy for ${A}?`, r:[], B:[], what:"price" },
    own:{ t:"Your own", a:"$", b:"kg", n:["Top", "Bottom"], s:(A, B) => `${A} goes with ${B}.`, qa:B => `What goes with ${B}?`, qb:A => `What goes with ${A}?`, r:[], B:[], what:"rate" }
  };

  /* ---------------- a ratio table ---------------- */
  /* cols = [[top, bottom, words over it], …]; top and bottom are HTML, null is not known yet */
  const tabR = (names, cols) => `<table class="rt2">${cols.some(c => c[2]) ? `<tr class="op"><th></th>${cols.map(c => `<td>${c[2] || ""}</td>`).join("")}</tr>` : ""}${[0, 1].map(i => `<tr class="r${i}"><th>${names[i]}</th>${cols.map(c => `<td${c[3] ? ` class="${c[3] === "bad" ? "bad" : "hot"}"` : ""}>${c[i] == null ? "?" : c[i]}</td>`).join("")}</tr>`).join("")}</table>`;

  /* ---------------- the picture ---------------- */
  /* across the line: from the amount below it to the amount above it (o.dn the other way), round the side of the pair. o.hw is how wide the pair is */
  function acrS(sp, key, D, f, words, o){
    o = o || {}; const u = lnU(), op = o.o == null ? 1 : o.o; if(op < .01) return; const c = o.c || COL.step, x = D.X(f), hw = o.hw || u * 1.6, fs = u * 1.12, w = txW(words, fs, "ui") + u * .7, h = fs * 1.4, rc = G.rc, hi = (rc ? rc.x1 : G.W) - 2, left = o.left || x + hw + u * 1.5 + w > hi, sd = left ? -1 : 1, t = o.t == null ? 1 : o.t, yt = D.y - u * (DLN.a - .36), yb = D.y + u * (DLN.b - .36), y0 = o.dn ? yt : yb, y1 = o.dn ? yb : yt, xs = x + sd * (hw + u * .15), k = u * 1.9;
    /* a curve that is drawn as far as t */
    const P = e => { const q = 1 - e; return [xs + sd * 3 * q * e * k, q * q * q * y0 + 3 * q * q * e * y0 + 3 * q * e * e * y1 + e * e * e * y1]; }; let s = `M${f1(P(0)[0])} ${f1(P(0)[1])}`; for(let i = 1; i <= 24; i++){ const p = P(i / 24 * t); s += `L${f1(p[0])} ${f1(p[1])}`; }
    const E = P(t); sp.push(rawS(key, `<path d="${s}" stroke="${c}" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>${t > .85 ? `<path d="M${f1(E[0] + sd * u * .5)} ${f1(E[1] - u * .36)}L${f1(E[0])} ${f1(E[1])}L${f1(E[0] + sd * u * .5)} ${f1(E[1] + u * .36)}" stroke="${c}" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""}`, { z:3, o:op }));
    if(t < .4) return; const xc = xs + sd * (k * .75 + w / 2 - u * .3), oo = op * seg(t, .4, .9); sp.push(rawS(key + "p", `<rect x="${f1(xc - w / 2)}" y="${f1(D.y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .3)}" fill="#fff7ed" stroke="${c}" stroke-width="2"/>`, { z:3, o:oo })); sp.push(txS(key + "t", xc, D.y + fs * .36, words, { fs, c, cls:"ui", fix:true, own:true, halo:false, z:3, o:oo }));
  }
  const fadeF = f => 1 - seg(f, 1.005, 1.05);
  /* a pair that doesn’t belong: its two halves are in different places, so the mark that joins them leans */
  const skewS = (sp, key, D, xt, xb, c, o, w) => { const u = lnU(); if(o > .01) sp.push(rawS(key, `<line x1="${f1(xt)}" y1="${f1(D.y - u * DLN.k)}" x2="${f1(xb)}" y2="${f1(D.y + u * DLN.k)}" stroke="${c}" stroke-width="${w || 4}" stroke-linecap="round"/>`, { z:1, o })); };
  function rateS(sp, b, M){
    const old = k => (M.pts || []).some(p => p["s" + k] && (p["os" + k] == null ? 1 : p["os" + k]) > .01 && p.v / M.win <= 1.05), pt = old("a") ? 1.2 : 0, pb = old("b") ? 1.2 : 0, D = dnlF(b, M.n, { top:(M.top == null ? 6.4 : M.top + .5) + pt, bot:(M.bot == null ? 6.6 : M.bot + .5) + pb, r:M.r }), u = lnU(), W = M.win, t = [[0, M.z0 || "0"]], bt = [[0, "0"]], tie = []; D.pt = pt; D.pb = pb;
    (M.tk || []).forEach(k => { const f = k.v / W, o = (k.o == null ? 1 : k.o) * fadeF(f); if(f > 1.05 || o < .01) return; t.push([f, "", COL.muted, o]); bt.push([f, "", COL.muted, o]); if(k.ta && k.oa !== 0) t.push([f, k.ta, COL.muted, o * (k.oa == null ? 1 : k.oa)]); if(k.tb && k.ob !== 0) bt.push([f, k.tb, COL.muted, o * (k.ob == null ? 1 : k.ob)]); });
    (M.pts || []).forEach(p => { const f = p.v / W, o = (p.o == null ? 1 : p.o) * fadeF(f); if(f > 1.05 || o < .01) return; const oa = o * (p.oa == null ? 1 : p.oa), ob = o * (p.ob == null ? 1 : p.ob); const ft = p.vt == null ? f : p.vt / W; if(p.ta) t.push([ft, p.ta, p.ca || CB.b.c, oa, p.k]); if(p.tb) bt.push([f, p.tb, p.cb || CB.d.c, ob, p.k]); if(p.tie !== 0){ const o1 = Math.min(1, p.tie || Math.max(oa, ob)); if(Math.abs(ft - f) < 1e-6) tie.push([f, p.ct, o1]); else skewS(sp, `dl_${p.k}`, D, D.X(ft), D.X(f), p.ct || COL.unk, o1); } });
    dnlS(sp, "d", D, { t, b:bt, names:M.n, nc:[CB.b.i, CB.d.i], tie });
    /* the old names of a mark, small, outside the new ones; the jumps move out to make room */
    (M.pts || []).forEach(p => { const f = p.v / W, x = D.X(f), fs = u * .92, rc = G.rc, put = (s, o, y, k) => { if(!s || o < .01 || f > 1.05) return; const w = txW(s, fs, "ui") / 2; capS(sp, `d${p.k}${k}old`, clamp(x, rc.x0 + w, rc.x1 - w), y, s, { fs, c:COL.muted, o:o * fadeF(f) }); }; put(p.sa, p.osa == null ? 1 : p.osa, D.y - u * (DLN.a + 1.35), "a"); put(p.sb, p.osb == null ? 1 : p.osb, D.y + u * (DLN.b + 1.45), "b"); });
    (M.jm || []).forEach((j, i) => jmpS(sp, `j${j.k || i}`, D, j.v0 / W, j.v1 / W, j.w, { t:j.t, c:j.c, only:j.only, o:j.o == null ? 1 : j.o, fit:j.fit, lift:j.lift || Math.min(2.1, 1 + Math.abs(j.v1 - j.v0) / W * 2) }));
    (M.ac || []).forEach((a, i) => { if(a.v / W <= 1.02) acrS(sp, `ac${a.k || i}`, D, a.v / W, a.w, Object.assign({ hw:Math.max(u * .8, ...(M.pts || []).filter(p => Math.abs(p.v - a.v) < 1e-6 * W).map(p => Math.max(txW(p.ta || "", u * 1.15, "ui"), txW(p.tb || "", u * 1.15, "ui")) / 2 + u * .4)) }, a)); });
    return D;
  }


  /* ================= relate/trio.js: more to do with one line (the Ratios and Rates series) =================
     After dnl.js and rates.js. A line with three amounts on it, a line whose two zeros are apart, and a line whose top half stands up into a graph.
       triS(sp, b, M)    two rates that share an amount: the shared one is written ON the line, one of the others above it and the other below it, so one place on the line is the same grams (or the same dollars) for both. M = { n the three names, win what the shared amount goes up to, v0, t0 the first mark there and its words (so that there is room for the 0), nc their colours,
                         pts [{ k, v the shared amount, ta, tm, tb the words, ca, cm, cb, oa, om, ob, o, a, b: 0 if it has nothing above or below }], tk [{ v, tm }], jm [{ k, v0, v1, w, t, on "t" or "b", c, o }], sep from 1 (two lines, with the shared amount written under one and over the other) to 0 (one line), top, bot } → D (X, f, y, yH where a handle can hang)
       feeS(sp, b, M)    a price with something to pay first: the money above the line starts further back. M = { n, F the fee, r the rate after it, win, cur how much of the fee has been slid past the 0 below the line, open from 0 (nobody knows yet where $0 is) to 1, pts [{ k, v, ta, tb, …}] (v is the amount below the line), tk, jm } → D (X(v) below the line, XT(a) above it, px one dollar)
       standS(sp, b, M)  the top half of the line stands up on its zero and every pair becomes a point. M = { n, X1, Y1 where the scales end, xs, ys their steps, xf, yf number → words, t from 0 (lying down) to 1 (standing up), pts [{ x, y, o, c, k }], join how far along the points they have been joined, hot a part to pick out, one { i, t, wx, wy } what goes with 1 in part i } → D (X, Y, P, end of the line that turns)
       packS             a bag, box, bottle or jar with its size and its price, and how much of it gets used
     ================= */
  /* the shared amounts, written on the line (at 0) or, while there are still two lines, as far under or over them as dy */
  function midS(sp, key, y, dy, M, o){
    const u = lnU(), L = M.filter(m => m[3] == null || m[3] > .01), rc = G.rc, fs = u * 1.08, ly = y + u * (.38 + dy), lo = (rc ? rc.x0 : 0) + 2, hi = (rc ? rc.x1 : G.W) - 2, op = o == null ? 1 : o, A = L.map((m, i) => ({ m, i, w:txW(m[1] || "", fs * (m[4] ? 1.06 : 1), "ui") + u * (m[4] ? .75 : .4) })).filter(a => a.m[1]), K = A.filter(a => a.m[4] || a.m[4] === 0).sort((a, b) => a.m[0] - b.m[0]), z0 = K.length && K[0].m[4] === 0 ? Math.max(lo, K[0].m[0] - K[0].w / 2 - u * .1) : lo, kc = spreadX(K.map(a => [a.m[0], a.w]), z0, hi, u * .12), B = []; K.forEach((a, i) => { a.x = kc[i]; });
    K.concat(A.filter(a => a.x == null).sort((a, b) => b.m[0] - a.m[0])).forEach(a => { const [px, t, c, q, pill] = a.m, x = a.x == null ? clamp(px, lo + a.w / 2, hi - a.w / 2) : a.x, bx = [x - a.w / 2, x + a.w / 2]; if(a.x == null && B.some(z => Math.min(z[1], bx[1]) - Math.max(z[0], bx[0]) > 0)) return; B.push(bx); const oo = op * (q == null ? 1 : q), z = fs * (pill ? 1.06 : 1), tag = pill || (pill === 0 ? "z" : t + "@" + a.i);
      sp.push(rawS(`${key}p${tag}`, `<rect x="${f1(x - a.w / 2)}" y="${f1(ly - z * 1.02)}" width="${f1(a.w)}" height="${f1(z * 1.42)}" rx="${f1(z * .42)}" fill="#fff" stroke="${pill ? c || COL.line : "none"}" stroke-width="2.2"/>`, { z:2, o:oo })); sp.push(txS(`${key}t${tag}`, x, ly, t, { fs:z, c:c || COL.ink, cls:"ui", fix:true, own:true, halo:false, z:3, o:oo })); });
  }
  const fadeW = f => 1 - seg(f, 1.005, 1.05);
  function triS(sp, b, M){
    const sp_ = M.sep || 0, D = dnlF(b, M.n, { top:(M.top == null ? 5.7 : M.top + .5) + (sp_ > .01 ? 3.5 : 0) * (M.card ? 1 : sp_), bot:(M.bot == null ? 6 : M.bot + .6) + 3.5 * (M.card ? 1 : sp_), r:M.r }), u = lnU(), dl = sp_ * u * 3.5, W = M.win, xn = D.x0, y = D.y, nc = M.nc || [CB.b.i, COL.ink, CB.d.i], t = [], m = [], bt = []; let full = ""; D.yH = y + u * 3.9;
    /* room for the zero on the line when the first mark (v0, with its words t0) is close to it */
    if(M.v0){ const ov = (txW(M.t0, u * 1.14, "ui") + u * .75) / 2 - M.v0 / W * (D.x1 - D.x0) + u * .95, add = clamp(ov - u * .75, 0, u * 2.4); if(add > 0){ const x0 = D.x0 + add; D.x0 = x0; D.X = f => x0 + (D.x1 - x0) * f; D.f = px => (px - x0) / (D.x1 - x0); } }
    (M.tk || []).forEach(k => { const f = k.v / W, o = (k.o == null ? 1 : k.o) * fadeW(f); if(f > 1.05 || o < .01) return; const x = D.X(f); if(k.a !== 0) t.push([x, k.ta || "", COL.muted, o]); if(k.tm) m.push([x, k.tm, COL.muted, o]); if(k.b !== 0) bt.push([x, k.tb || "", COL.muted, o]); });
    (M.pts || []).forEach(p => { const f = p.v / W, o = (p.o == null ? 1 : p.o) * fadeW(f); if(f > 1.05 || o < .01) return; const x = D.X(f), A = p.a !== 0, Bb = p.b !== 0; if(A && p.ta) t.push([x, p.ta, p.ca || CB.b.c, o * (p.oa == null ? 1 : p.oa), p.k]); if(p.tm) m.push([x, p.tm, p.cm || COL.line, o * (p.om == null ? 1 : p.om), p.k]); if(Bb && p.tb) bt.push([x, p.tb, p.cb || CB.d.c, o * (p.ob == null ? 1 : p.ob), p.k]);
      if(sp_ < .01) full += `<line x1="${f1(x)}" y1="${f1(y - u * (A ? DLN.k + .1 : .1))}" x2="${f1(x)}" y2="${f1(y + u * (Bb ? DLN.k + .2 : .1))}" stroke="${p.ct || COL.line}" stroke-width="3.8" stroke-linecap="round" opacity="${o.toFixed(2)}"/>`;
      else full += [[A, y - dl], [Bb, y + dl]].map(([is, yy]) => is ? `<line x1="${f1(x)}" y1="${f1(yy - u * DLN.k)}" x2="${f1(x)}" y2="${f1(yy + u * DLN.k)}" stroke="${p.ct || COL.line}" stroke-width="3.8" stroke-linecap="round" opacity="${o.toFixed(2)}"/>` : "").join(""); });
    const z = c => [D.x0, "0", COL.ink, 1, 0], nm = (k, i, yy, d) => namL(sp, k, D, xn - u * .95, yy, d, M.n[i], nc[i], 1);
    if(sp_ < .01){ lineS(sp, "tl", D.x0, D.x1, y); sp.push(rawS("tk", full, { z:1 })); sideS(sp, "ta", y, -1, [z()].concat(t), { at:-DLN.a - .12 }); midS(sp, "tm", y, 0, [z()].concat(m)); sideS(sp, "tb", y, 1, [z()].concat(bt), { at:DLN.b + .18 }); nm("tan", 0, y - u * .12, -1); nm("tmn", 1, y, 0); nm("tbn", 2, y + u * .18, 1); }
    else { const mine = up => m.filter(q => !q[4] || (M.pts.find(p => p.k === q[4]) || {})[up ? "b" : "a"] === 0), e = ease(sp_), ya = y - dl, yb = y + dl; lineS(sp, "tl", D.x0, D.x1, ya); lineS(sp, "tl2", D.x0, D.x1, yb); sp.push(rawS("tk", full, { z:1 })); sideS(sp, "ta", ya, -1, [z()].concat(t)); midS(sp, "tm", ya, (DLN.b - .38) * e, [z()].concat(mine(true))); midS(sp, "tn", yb, (-DLN.a - .38) * e, [z()].concat(mine(false))); sideS(sp, "tb", yb, 1, [z()].concat(bt)); nm("tan", 0, ya, -1); capS(sp, "tmn", xn - u * .95, ya + u * (.36 + (DLN.b - .36) * e), M.n[1], { a:"end", fs:D.fs, c:nc[1] }); capS(sp, "tnn", xn - u * .95, yb + u * (.36 + (-DLN.a - .36) * e), M.n[1], { a:"end", fs:D.fs, c:nc[1] }); nm("tbn", 2, yb, 1); }
    D.pt = .12; D.pb = .18; (M.jm || []).forEach((j, i) => jmpS(sp, `j${j.k || i}`, D, j.v0 / W, j.v1 / W, j.w, { t:j.t, c:j.c, only:j.on, o:j.o == null ? 1 : j.o, lift:j.lift || Math.min(1.9, 1 + Math.abs(j.v1 - j.v0) / W * 1.8) })); return D;
  }
  function feeS(sp, b, M){
    const D = dnlF(b, M.n, { top:M.top == null ? 5.7 : M.top + .3, bot:M.bot == null ? 5.6 : M.bot }), u = lnU(), back = M.F / M.r, W = M.win + back, s = (D.x1 - D.x0) / W, xz = D.x0 + back * s, cur = M.cur == null ? M.F : M.cur, X = v => xz + v * s, XT = a => xz + (a - cur) / M.r * s, t = [], bt = [];
    const op_ = M.open == null ? 1 : M.open, xs = lerp(xz, XT(0), op_); D.X0 = X; D.XT = XT; D.px = s / M.r; D.xz = xz;
    (M.tk || []).forEach(k => { if(k.v > M.win * 1.01) return; bt.push([X(k.v), k.tb || "", COL.muted, k.o]); if(k.ta) t.push([XT(k.a), k.ta, COL.muted, k.oa == null ? 1 : k.oa]); });
    (M.pts || []).forEach(p => { const o = p.o == null ? 1 : p.o; if(o < .01) return; const x = X(p.v), at = p.a == null ? cur + p.v * M.r : p.a, xt = XT(at); if(p.ta && xt < D.x1 + u * 1.2) t.push([xt, p.ta, p.ca || CB.b.c, o * (p.oa == null ? 1 : p.oa), p.k]); if(p.tb) bt.push([x, p.tb, p.cb || CB.d.c, o * (p.ob == null ? 1 : p.ob), p.k]); if(p.tie !== 0 && Math.abs(xt - x) >= 1) skewS(sp, "fe" + p.k, D, xt, x, p.ct || COL.muted, o, 3); });
    lineS(sp, "fl", Math.min(xz, xs), D.x1, D.y); if(cur > 0 && op_ > .02) sp.push(rawS("feF", `<path d="M${f1(xs)} ${f1(D.y)}H${f1(xs + cur / M.r * s)}" stroke="${COL.step}" stroke-width="7" stroke-linecap="round" opacity=".9"/>`, { z:1 }));
    sideS(sp, "fa", D.y, -1, (op_ > .97 ? [[xs, M.z0 || "$0", COL.ink, 1, 0]] : []).concat(t)); sideS(sp, "fb", D.y, 1, [[xz, M.zb || "0", COL.ink, 1, 0]].concat(bt.filter(z => Math.abs(z[0] - xz) > 1))); namL(sp, "fan", D, Math.min(D.x0, xs) - u * 1.2, D.y, -1, M.n[0], CB.b.i, 1); namL(sp, "fbn", D, D.x0 - u * 1.2, D.y, 1, M.n[1], CB.d.i, 1);
    const DJ = Object.assign({}, D, { X:f => X(f * M.win) }); (M.jm || []).forEach((j, i) => jmpS(sp, `j${j.k || i}`, DJ, j.v0 / M.win, j.v1 / M.win, j.w, { t:j.t, c:j.c, only:j.on, o:j.o == null ? 1 : j.o, lift:j.lift || 1.6 })); return D;
  }
  function standS(sp, b, M){
    const u = G.lu = G.u, fs = u * .98, yn = ticks0(0, M.Y1, M.ys), lw = Math.max(...yn.map(y => txW(M.yf ? M.yf(y) : vs(y), fs, "ui"))), nw_ = Math.max(txW(M.n[0], u * .95, "ui"), txW(M.n[1], u * .95, "ui")), t = M.t, x0 = b.x + Math.max(lw + u * 1.5, Math.min(nw_ + u * 1.3, b.w * .26) * (1 - ease(seg(t, .5, 1)))), xR = b.x + b.w - u * 2.6, yB = M.card ? b.y + b.h * .5 + u * .3 : b.y + b.h - u * 3.3, yA = b.y + u * (M.card ? 1 : 2.4), Lw = xR - x0, Lh = yB - yA, yT = yB, th = t * Math.PI / 2, ox = x0, oy = yB, dx = Math.cos(th), dy = -Math.sin(th), Ln = lerp(Lw, Lh, ease(t)), nx = -Math.sin(th), ny = -Math.cos(th);
    const X = x => x0 + x / M.X1 * Lw, Y = y => yB - y / M.Y1 * Lh, K = y => [ox + dx * Ln * y / M.Y1, oy + dy * Ln * y / M.Y1], P = p => lerp2([(K(p.y)[0] + X(p.x)) / 2, (K(p.y)[1] + yB) / 2], [X(p.x), Y(p.y)], ease(t)), up = seg(t, .9, 1), D = { x0, xR, yB, yA, yT, X, Y, K, P, Lw, Lh, end:K(M.Y1), o:[ox, oy], iy:py => (yB - py) / Lh * M.Y1, ix:px => (px - x0) / Lw * M.X1 };
    let g = ""; if(up > 0){ ticks0(0, M.X1, M.xs).forEach(x => { if(x) g += `M${f1(X(x))} ${f1(yA)}V${f1(yB)}`; }); yn.forEach(y => { if(y) g += `M${f1(x0)} ${f1(Y(y))}H${f1(xR)}`; }); sp.push(rawS("sgG", `<path d="${g}" stroke="${COL.grid}" stroke-width="1.4" fill="none"/>`, { z:0, o:up })); }
    lineS(sp, "sb", x0, xR, yB); sideS(sp, "sbs", yB, 1, (t > .75 ? [] : [[x0, "0", COL.ink, 1, 0]]).concat(ticks0(0, M.X1, M.xs).filter(x => x).map(x => [X(x), M.xf ? M.xf(x) : vs(x), COL.ink, 1])), { at:1.72 }); if(t > .75 && !M.card) capS(sp, "sz", x0 - u * .2, yB + u * 1.72, "0", { fs, c:COL.ink, a:"end", o:seg(t, .75, .95) });
    /* the line that turns */
    const E = [ox + dx * (Ln + u * .85), oy + dy * (Ln + u * .85)], q = (a, c) => `${f1(E[0] + dx * a + nx * c)} ${f1(E[1] + dy * a + ny * c)}`; let s = `<path d="M${f1(ox)} ${f1(oy)}L${f1(E[0])} ${f1(E[1])}M${q(-u * .45, u * .32)}L${q(u * .05, 0)}L${q(-u * .45, -u * .32)}" fill="none" stroke="${COL.line}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`; yn.forEach(y => { const p = K(y), h = u * .36; s += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(p[0] + nx * h)}" y2="${f1(p[1] + ny * h)}" stroke="${COL.muted}" stroke-width="2.2"/>`; }); sp.push(rawS("sa", s, { z:1 }));
    const each = Math.ceil((lw + u * .5) / (Lw * M.ys / M.Y1)), fit = Math.min(1, seg(t, .4, .8)); yn.forEach((y, i) => { if(!y && t > .3) return; const lo = i % each ? fit : 1; if(lo < .02) return; const p = K(y), T = M.yf ? M.yf(y) : vs(y), w = txW(T, fs, "ui"), d = u * .95; capS(sp, "sy" + y, p[0] + nx * (d + w / 2 * Math.abs(nx)) , p[1] + ny * d + fs * .36 * Math.abs(nx), T, { fs, c:COL.ink, o:lo }); });
    const nf = u * .95, fade = 1 - seg(t, .05, .3); if(!M.card){ capS(sp, "sna", x0 - u * .8, yB - u * .95, M.n[0], { a:"end", fs:Math.min(nf, nf * (x0 - b.x - u * .9) / Math.max(1, txW(M.n[0], nf, "ui"))), c:CB.b.i, o:fade }); capS(sp, "snb", x0 - u * .8, yB + u * 1.72, M.n[1], { a:"end", fs:Math.min(nf, nf * (x0 - b.x - u * .9) / Math.max(1, txW(M.n[1], nf, "ui"))), c:CB.d.i, o:fade }); capS(sp, "snA", b.x + u * .2, yA - u * 1.9, M.n[0], { a:"start", fs:nf, c:CB.b.i, o:up }); capS(sp, "snB", (x0 + xR) / 2, yB + u * 2.9, M.n[1], { fs:nf, c:CB.d.i, o:up }); }
    /* the pairs: a mark across the line (it leans if the two halves are in different places), then across to the point and down to the hours */
    let l = ""; (M.pts || []).forEach(p => { const o = p.o == null ? 1 : p.o, k = K(p.y), m = P(p); if(o < .01) return; const q = 1 - seg(t, 0, .25), e = u * .75 * q; l += `<path d="M${f1(k[0] + nx * e)} ${f1(k[1] + ny * e)}L${f1(m[0])} ${f1(m[1])}L${f1(X(p.x))} ${f1(yB + e)}" fill="none" stroke="${p.c || COL.soft}" stroke-width="${f1(2 + 2 * q)}" stroke-linecap="round"${q > .5 ? "" : ` stroke-dasharray="5 5"`} opacity="${(o * (p.tie == null ? 1 : p.tie)).toFixed(2)}"/>`; }); sp.push(rawS("spL", l, { z:1 }));
    const Q = M.line || M.pts || []; if(M.join > 0 && Q.length > 1){ const n = Q.length - 1, e = M.join * n; for(let i = 0; i < n; i++){ const f = clamp(e - i, 0, 1); if(f <= 0) break; const a = P(Q[i]), z = lerp2(a, P(Q[i + 1]), f), hot = M.hot === i; sp.push(rawS("sj" + i, `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(z[0])}" y2="${f1(z[1])}" stroke="${hot ? COL.step : COL.times}" stroke-width="${hot ? 5.4 : 3.8}" stroke-linecap="round"/>`, { z:2 })); } }
    (M.pts || []).forEach((p, i) => { if(p.o === 0 || p.dot === 0) return; sp.push(dotS("sd" + (p.k == null ? i : p.k), P(p), p.c || COL.times, u * .36, { o:(p.o == null ? 1 : p.o) * seg(t, .04, .3) })); });
    if(M.one && M.one.t > .01){ const { i, t:e } = M.one, a = Q[i], c = Q[i + 1], r = (c.y - a.y) / (c.x - a.x), w = Math.min(1, c.x - a.x), A = P(a), C = [X(a.x + w), A[1]], Z = [C[0], Y(a.y + r * w)], dn = r < 0 ? -1 : 1; sp.push(pgS("s1f", [A, C, Z], { fill:COL.stepF, o:e, z:1 })); sp.push(lnS("s1x", A, C, COL.step, { sw:2.8, o:e, z:3 }), lnS("s1y", C, Z, COL.step, { sw:2.8, o:e, z:3 }));
      const f2 = u * 1.02, wx = M.one.wx, wy = M.one.wy, W2 = txW(wy, f2, "ui"), rt = C[0] + u * .5 + W2 < xR + u * 2.4; sp.push(txS("s1a", (A[0] + C[0]) / 2, A[1] + (dn > 0 ? u * 1.9 : -u * .5), wx, { fs:f2, c:COL.step, cls:"ui", fix:true, own:true, z:4, o:e }), txS("s1b", rt ? C[0] + u * .45 : C[0] - u * .45, (C[1] + Z[1]) / 2 + (rt ? u * .36 : 0), wy, { fs:f2, c:COL.step, cls:"ui", a:rt ? "start" : "end", fix:true, own:true, z:4, o:e })); }
    return D;
  }
  const ticks0 = (a, z, s) => { const o = []; for(let v = a; v <= z + 1e-9; v = r6(v + s)) o.push(v); return o; };
  /* a bag, a box, a bottle, a jar or a pack: x its middle, y its foot. o = { nm the letter, t1 its size, t2 its price, C, used from 0 to 1, how much of that shows } */
  function packS(sp, key, x, y, w, h, kind, o){
    const u = G.u, C = o.C, op = o.o == null ? 1 : o.o, x0 = x - w / 2, y0 = y - h, r = Math.min(w, h) * .09, neck = kind === "bottle" ? h * .2 : kind === "jar" ? h * .13 : kind === "bag" ? h * .1 : 0, by = y0 + neck; let s = "";
    if(kind === "bottle") s += `<rect x="${f1(x - w * .15)}" y="${f1(y0)}" width="${f1(w * .3)}" height="${f1(neck * .55)}" rx="3" fill="${C.c}"/><path d="M${f1(x - w * .12)} ${f1(y0 + neck * .5)}h${f1(w * .24)}v${f1(neck * .35)}h${f1(-w * .24)}z" fill="${C.f}"/>`;
    if(kind === "jar") s += `<rect x="${f1(x0 + w * .08)}" y="${f1(y0)}" width="${f1(w * .84)}" height="${f1(neck)}" rx="3" fill="${C.c}"/>`;
    if(kind === "bag"){ const n = 6; s += `<path d="M${f1(x0)} ${f1(by)}`; for(let i = 0; i < n; i++) s += `L${f1(x0 + w * (i + .5) / n)} ${f1(y0)}L${f1(x0 + w * (i + 1) / n)} ${f1(by)}`; s += `z" fill="${C.f}" stroke="${C.c}" stroke-width="2" stroke-linejoin="round"/>`; }
    if(kind === "box") s += `<path d="M${f1(x0)} ${f1(y0)}l${f1(w * .09)} ${f1(-h * .08)}h${f1(w)}l${f1(-w * .09)} ${f1(h * .08)}zM${f1(x0 + w)} ${f1(y0)}l${f1(w * .09)} ${f1(-h * .08)}v${f1(h * .94)}l${f1(-w * .09)} ${f1(h * .14)}z" fill="${C.c}" fill-opacity=".55"/>`;
    s += `<rect x="${f1(x0)}" y="${f1(by)}" width="${f1(w)}" height="${f1(y - by)}" rx="${f1(r)}" fill="${C.f}" stroke="${C.c}" stroke-width="2.4"/>`;
    if(o.used != null && o.t > .01){ const H = (y - by) * (1 - o.used) * o.t; s += `<rect x="${f1(x0 + 2)}" y="${f1(by + 2)}" width="${f1(w - 4)}" height="${f1(Math.max(0, H - 2))}" rx="${f1(r * .8)}" fill="#fff" opacity=".86"/><path d="M${f1(x0)} ${f1(by + H)}h${f1(w)}" stroke="${COL.unk}" stroke-width="2.6" stroke-dasharray="6 4"/>`; }
    sp.push(rawS(key, s, { z:1, o:op }));
    const lh = Math.min((y - by) * .72, u * 3.9), ly = by + (y - by - lh) * .5, f0 = Math.min(u * 1.35, lh * .4), f2 = Math.min(u * 1.15, lh * .32, (w - u * .7) / Math.max(.1, txW(o.t1, 1, "ui"))), lab = o.used != null ? 1 - o.t * .0 : 1; sp.push(rawS(key + "l", `<rect x="${f1(x0 + w * .06)}" y="${f1(ly)}" width="${f1(w * .88)}" height="${f1(lh)}" rx="5" fill="#fff" opacity=".94"/>`, { z:2, o:op * lab }));
    capS(sp, key + "n", x, ly + lh * .42, o.nm, { fs:f0, c:C.i, o:op * lab, z:3, halo:false }); capS(sp, key + "m", x, ly + lh * .84, o.t1, { fs:f2, c:COL.ink, o:op * lab, z:3, halo:false }); if(o.t2) chipS(sp, key + "c", x, y + u * 1.5, o.t2, { fs:u * 1.2, c:COL.line, f:"#fef9c3", o:op });
  }


  /* =====================================================================
     THE QUESTIONS. Every price, person and trip in them is made up
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const until = (f, ok, alt) => { for(let i = 0; i < 800; i++){ const q = f(); if(q && ok(q)) return q; } return JSON.parse(JSON.stringify(alt)); };
  const nw = t => `<span class="nw">${t}</span>`, plain0 = h => String(h).replace(/<[^>]+>/g, ""), low1 = z => z.charAt(0).toLowerCase() + z.slice(1), mul = (v, s) => isInt(r6(v / s));
  const cents = v => isInt(r6(v * 100)), okA = (v, u) => u === "$" ? cents(v) : cntR(u) ? isInt(v) : isInt(r6(v * 1000)), exA = (v, u) => u === "$" ? cents(v) : isInt(r6(v * 1000));
  ["yen", "euros", "pounds", "turns", "breaths", "shirts", "painters", "singers", "runs", "overs", "taps", "pizzas", "visits", "eggs", "batteries", "pencils", "balls", "bottles", "years", "lots"].forEach(w => CNT.add(w)); SGL.yen = "yen"; SGL.batteries = "battery"; UWR.kJ = "kilojoules";
  /* an amount, with ≈ when it isn't exact (only in a teacher's own question) */
  const apV = (v, u) => u === "$" ? Math.round(v * 100) / 100 : +v.toPrecision(v >= 100 ? 4 : 3), A2 = (v, u) => exA(v, u) ? A_(v, u) : `≈ ${A_(apV(v, u), u)}`, A2H = (v, u) => nw(A2(v, u));
  /* a time that people say: 2 h 30 min */
  const hm = m => { const h = Math.floor(r6(m / 60)), r = r6(m - h * 60); return h && r ? `${h}\u00a0h ${vs(r)}\u00a0min` : h ? `${h}\u00a0h` : `${vs(r)}\u00a0min`; }, hmH = m => nw(hm(m));

  /* ---------------- tab 1: two packets ----------------
     A, B = [how much, dollars]; way: which amount the two share, "g" the size or "$" the money (the class chooses from Medium) */
  const PR = {
    rolls:{ t:"Bread rolls", pk:"bag", w:"bag", u:"rolls", N:[4, 6], c:[2, 3, 4, 5] }, eggs:{ t:"Eggs", pk:"box", w:"box", u:"eggs", N:[6], c:[3, 4, 5] }, batt:{ t:"Batteries", pk:"box", w:"pack", u:"batteries", N:[2, 4, 6], c:[3, 4, 5, 6] }, penc:{ t:"Pencils", pk:"box", w:"box", u:"pencils", N:[5, 6, 10], c:[2, 3, 4] }, ball:{ t:"Tennis balls", pk:"jar", w:"tub", u:"balls", N:[3, 4], c:[5, 6, 8] }, wat:{ t:"Bottles of water", pk:"box", w:"pack", u:"bottles", N:[4, 6], c:[3, 4, 5] },
    rice:{ t:"Rice", pk:"bag", w:"bag", u:"g", U:[25, 40, 50], M:[500, 700, 800, 900, 1000] }, pasta:{ t:"Pasta", pk:"bag", w:"bag", u:"g", U:[40, 50, 80], M:[400, 500, 600, 800, 1000] }, cereal:{ t:"Cereal", pk:"box", w:"box", u:"g", U:[80, 100, 125], M:[300, 400, 500, 600, 700, 800] }, muesli:{ t:"Muesli", pk:"bag", w:"bag", u:"g", U:[80, 100, 125], M:[400, 500, 600, 700, 800, 1000] },
    nuts:{ t:"Mixed nuts", pk:"bag", w:"bag", u:"g", U:[200, 250], M:[200, 300, 400, 500, 700] }, pbut:{ t:"Peanut butter", pk:"jar", w:"jar", u:"g", U:[80, 100, 125], M:[200, 300, 400, 500, 700] }, honey:{ t:"Honey", pk:"jar", w:"jar", u:"g", U:[100, 125, 200], M:[300, 400, 500, 700] }, yog:{ t:"Yoghurt", pk:"jar", w:"tub", u:"g", U:[50, 80, 100], M:[200, 300, 500, 700, 900, 1000] },
    oil:{ t:"Olive oil", pk:"bottle", w:"bottle", u:"mL", U:[100, 125, 200], M:[300, 400, 500, 600, 700, 800] }, soap:{ t:"Dish soap", pk:"bottle", w:"bottle", u:"mL", U:[50, 80, 100], M:[300, 400, 500, 800, 900] }, sham:{ t:"Shampoo", pk:"bottle", w:"bottle", u:"mL", U:[100, 125, 200], M:[200, 300, 400, 500, 700] }, own:{ t:"Your own", pk:"box", w:"pack", u:"g" }
  };
  const P1 = ["rolls", "eggs", "batt", "penc", "ball", "wat"], P2 = ["rice", "pasta", "cereal", "muesli", "nuts", "pbut", "honey", "yog", "oil", "soap", "sham"], flipQ = q => Math.random() < .5 ? q : Object.assign(q, { A:q.B, B:q.A, dA:q.dB, dB:q.dA });
  const USES = { rice:0, pasta:0, cereal:["goes soft", 1], muesli:["goes soft", 1], nuts:["go stale", 2], pbut:0, honey:0, yog:["goes off", 1], oil:0, soap:0, sham:0 };
  function mk1(l){
    if(l === "sweet") return until(() => { const p = pick(P1), P = PR[p], n = pick(P.N), c = pick(P.c), m = pick([2, 2, 3, 3, 4]), d = pick([1, 2, 3, -1, -2]); return { kind:"buy", p, A:[n, c], B:[n * m, c * m - d], way:"g" }; }, q => q.B[0] <= 24 && q.B[1] > q.A[1] && Math.abs(q.B[1] - q.A[1] * q.B[0] / q.A[0]) < q.A[1] + .1, { kind:"buy", p:"rolls", A:[4, 3], B:[12, 8], way:"g" });
    if(l === "mild") return until(() => { const p = pick(P2), P = PR[p], ma = pick(P.M), mb = pick(P.M), lo = P.U[0], hi = P.U[P.U.length - 1], ua = 5 * rnd(lo / 5, hi / 5), ub = 5 * rnd(lo / 5, hi / 5); return { kind:"buy", p, A:[ma, r6(ua * ma / 1e4)], B:[mb, r6(ub * mb / 1e4)], way:"g" }; }, q => { const ua = q.A[1] / q.A[0], ub = q.B[1] / q.B[0], r = ua / ub; return q.A[0] !== q.B[0] && q.A[1] !== q.B[1] && mul(q.A[1], .1) && mul(q.B[1], .1) && r > .7 && r < 1.4 && Math.abs(r - 1) > .03 && q.A[0] <= 1000; }, { kind:"buy", p:"muesli", A:[400, 5], B:[600, 6.9], way:"g" });
    if(l === "med") return until(() => { const p = pick(P2), P = PR[p], [ua, ub] = shuffle(P.U), ma = pick(P.M), mb = pick(P.M); return { kind:"buy", p, A:[ma, r6(ua * ma / 1e4)], B:[mb, r6(ub * mb / 1e4)], ch:1, way:"g" }; }, q => okBuy(q) && q.A[0] !== q.B[0], { kind:"buy", p:"cereal", A:[500, 4], B:[800, 8], ch:1, way:"g" });
    /* spicy: work out what is in the pack first; and the best buy isn't always the one to buy */
    const v = pick(["offer", "multi", "unit"]);
    return until(() => {
      const p = pick(v === "multi" ? ["yog", "nuts"] : P2), P = PR[p], [ua, ub] = shuffle(P.U), ma = pick(P.M); if(v === "offer"){ const g = pick(P.M.filter(m => m <= 500)), T = 3 * g; return flipQ({ kind:"buy", p, A:[ma, r6(ua * ma / 1e4)], B:[T, r6(ub * T / 1e4)], dB:{ k:"offer", g }, ch:1, way:"g", v }); }
      if(v === "multi"){ const g = pick([100, 150, 200, 250]), n = pick([4, 6]); return flipQ({ kind:"buy", p, A:[ma, r6(ua * ma / 1e4)], B:[n * g, r6(ub * n * g / 1e4)], dB:{ k:"multi", g, n }, ch:1, way:"g", v }); }
      const kg = pick([1200, 1500, 1800, 2000, 1400]); return flipQ({ kind:"buy", p, A:[ma, r6(ua * ma / 1e4)], B:[kg, r6(ub * kg / 1e4)], dB:{ k:"unit" }, ch:1, way:"g", v });
    }, q => { const big = q.A[1] > q.B[1] ? "A" : "B", D = q["d" + "AB"[q.dB ? 1 : 0]], X = q[q.dB ? "B" : "A"]; return okBuy(q) && q.A[0] !== q.B[0] && Math.abs(q.A[1] - q.B[1]) >= 1 && (D.k !== "offer" || mul(r6(X[1] / 2), .1)); }, { kind:"buy", p:"yog", A:[500, 5], B:[1200, 9.6], dB:{ k:"unit" }, ch:1, way:"g", v:"unit" });
  }
  /* both ways of comparing come out exactly */
  function okBuy(q){ return [q.A, q.B].every(([m, c]) => c >= 1 && mul(c, .1) && mul(m, 100) && cents(c * 100 / m) && isInt(r6(m / c * 2))) && !near0(q.A[1] / q.A[0], q.B[1] / q.B[0]) && q.A[1] !== q.B[1] && Math.max(q.A[1], q.B[1]) <= 20 && Math.max(q.A[0], q.B[0]) <= 2000; }

  /* ---------------- tab 2: distance, time and speed on one pair of lines ----------------
     r km for each hour, t the time (in h, or in min when mn), f which one is asked for: "d", "t" or "s" */
  const TR2 = ["car", "train", "bike"], SPD2 = { car:[60, 70, 80, 90, 100, 110], train:[90, 100, 120, 140], bike:[12, 14, 15, 16, 18, 20, 24] };
  Object.assign(RC, { bus2:Object.assign({}, RC.car, { t:"A bus trip", s:(A, B) => `At a steady speed, a bus travels ${A} in ${B}.` }) });
  function mk2(l){
    const f = pick(["d", "t", "s"]);
    if(l === "sweet") return until(() => { const c = pick(TR2); return { kind:"sdt", c, f, r:pick(SPD2[c]), t:pick([2, 3, 4, 5]) }; }, q => q.r * q.t <= 500, { kind:"sdt", c:"car", f:"d", r:80, t:3 });
    if(l === "mild") return until(() => { const c = pick(TR2); return { kind:"sdt", c, f, r:pick(SPD2[c]), t:pick([1.5, 2.5, 3.5, .5, 2.5, 1.5]) }; }, q => isInt(r6(q.r * q.t)) && q.r * q.t <= 400 && isInt(r6(q.r / 2)), { kind:"sdt", c:"car", f:"t", r:80, t:2.5 });
    if(l === "med") return until(() => { const c = pick(TR2), t = pick([15, 45, 20, 40, 10, 50, 12, 90, 45, 40]); return { kind:"sdt", c, f, r:pick(SPD2[c].concat(c === "car" ? [30, 48] : [])), t, mn:1 }; }, okMin, { kind:"sdt", c:"bike", f:"d", r:16, t:45, mn:1 });
    if(Math.random() < .5) return until(() => { const [a, b] = pick([[60, 40], [40, 60], [90, 45], [60, 30], [80, 120], [120, 60], [100, 25], [30, 60], [20, 30], [12, 4], [15, 10], [18, 9], [20, 5], [90, 60], [120, 40]]), c = Math.max(a, b) <= 20 ? "bike" : "car"; return { kind:"back", c, D:pick([24, 36, 60, 90, 120, 180, 240, 200, 100, 30]), a, b }; }, q => { const x = q.D / q.a, y = q.D / q.b; return isInt(x) && isInt(y) && x + y >= 3 && x + y <= 9 && isInt(r6(2 * q.D / (x + y) * 10)); }, { kind:"back", c:"car", D:120, a:60, b:40 });
    return until(() => { const c = pick(TR2), t = pick([80, 100, 70, 75, 105, 140, 135, 160]); return { kind:"sdt", c, f, r:pick(SPD2[c].concat([48, 72])), t, mn:1 }; }, okMin, { kind:"sdt", c:"car", f:"d", r:90, t:80, mn:1 });
  }
  function okMin(q){ const g = gcd(60, q.t), d = r6(q.r * q.t / 60), s = r6(q.r * g / 60); return isInt(d) && isInt(r6(s * 2)) && d !== q.r && d !== q.t; }

  /* ---------------- tab 3: rates around us ---------------- */
  Object.assign(RC, {
    fuel:{ t:"Petrol", a:"L", b:"km", n:["Petrol", "Distance"], s:(A, B) => `A car uses ${A} of petrol to go ${B}.`, qa:B => `How much petrol does it use to go ${B}?`, qb:A => `How far does it go on ${A}?`, what:"rate" },
    food:{ t:"A food label", a:"kJ", b:"g", n:["Energy", "Mass"], s:(A, B) => `A food label says that ${B} of muesli has ${A} of energy.`, qa:B => `How much energy is in ${B}?`, qb:A => `How much has ${A} of energy?`, what:"rate" },
    sugar:{ t:"Sugar in a drink", a:"g", b:"mL", n:["Sugar", "Drink"], s:(A, B) => `A label says that ${B} of a drink has ${A} of sugar.`, qa:B => `How much sugar is in ${B}?`, qb:A => `How much of the drink has ${A} of sugar?`, what:"rate" },
    yen:{ t:"Money for Japan", a:"yen", b:"$", n:["Yen", "Dollars"], s:(A, B) => `At a money changer, ${B} buys ${A}. (The rate is made up.)`, qa:B => `How many yen does ${B} buy?`, qb:A => `What is ${A} in dollars?`, what:"rate" },
    euro:{ t:"Money for France", a:"euros", b:"$", n:["Euros", "Dollars"], s:(A, B) => `At a money changer, ${B} buys ${A}. (The rate is made up.)`, qa:B => `How many euros does ${B} buy?`, qb:A => `What is ${A} in dollars?`, what:"rate" },
    pound:{ t:"Money for England", a:"pounds", b:"$", n:["Pounds", "Dollars"], s:(A, B) => `At a money changer, ${B} buys ${A}. (The rate is made up.)`, qa:B => `How many pounds does ${B} buy?`, qb:A => `What is ${A} in dollars?`, what:"rate" },
    walk:{ t:"Going for a walk", a:"kJ", b:"min", n:["Energy", "Time"], s:(A, B) => `Dan uses about ${A} of energy in a ${B.replace(/<[^>]+>/g, "")} walk.`, qa:B => `How much energy does he use in ${B}?`, qb:A => `How long does he walk to use ${A}?`, what:"rate" },
    fan:{ t:"A ceiling fan", a:"turns", b:"s", n:["Turns", "Time"], s:(A, B) => `A fan makes ${A} in ${B}.`, qa:B => `How many turns does it make in ${B}?`, qb:A => `How long does it take to make ${A}?`, what:"rate" },
    breath:{ t:"Breathing", a:"breaths", b:"s", n:["Breaths", "Time"], s:(A, B) => `Amy takes ${A} in ${B}.`, qa:B => `How many breaths does she take in ${B}?`, qb:A => `How long does she take for ${A}?`, what:"rate" },
    pulse:{ t:"A pulse", a:"beats", b:"s", n:["Beats", "Time"], s:(A, B) => `Sam counts ${A} of his pulse in ${B}.`, qa:B => `How many beats is that in ${B}?`, qb:A => `How long do ${A} take?`, what:"rate" }
  });
  /* the 1 that people use. T: the three 1s, in the units of the bottom line, the usual one first · u the bottom unit they are written in */
  const SAY = {
    pulse:{ L:[[18, 15], [19, 15], [36, 30], [12, 10], [20, 15], [35, 30], [13, 10], [17, 15]], T:[[60, "min"], [1, "s"], [3600, "h"]], w:"a heart rate", per:"beats per minute" }, breath:{ L:[[5, 20], [4, 15], [8, 30], [3, 10], [6, 30], [3, 15]], T:[[60, "min"], [1, "s"], [3600, "h"]], w:"a breathing rate", per:"breaths per minute" }, fan:{ L:[[10, 5], [20, 10], [15, 5], [25, 10], [30, 20], [35, 15]], T:[[60, "min"], [1, "s"], [3600, "h"]], w:"the speed of a fan", per:"turns per minute" },
    type:{ L:[[120, 3], [90, 2], [200, 5], [140, 4], [135, 3], [225, 5]], T:[[1, "min"], [1 / 60, "s"], [60, "h"]], w:"a typing speed", per:"words per minute" }, pay:{ L:[[96, 4], [75, 3], [130, 5], [44, 2], [84, 4], [69, 3]], T:[[1, "h"], [1 / 60, "min"], [1 / 3600, "s"]], w:"the pay for a casual job", per:"dollars per hour" }, tap:{ L:[[45, 5], [36, 4], [24, 3], [60, 5], [28, 2]], T:[[1, "min"], [1 / 60, "s"], [60, "h"]], w:"the flow from a tap", per:"litres per minute" },
    run:{ L:[[60, 10], [40, 5], [56, 8], [80, 10], [63, 9], [35, 5]], T:[[1, "s"], [60, "min"], [3600, "h"]], w:"the speed of a sprint", per:"metres per second" }, down:{ L:[[240, 12], [150, 10], [96, 8], [75, 5], [180, 15]], T:[[1, "s"], [60, "min"], [3600, "h"]], w:"the speed of a download", per:"megabytes per second" }, car:{ L:[[210, 3], [160, 2], [360, 4], [180, 2], [270, 3]], T:[[1, "h"], [1 / 60, "min"], [1 / 3600, "s"]], w:"the speed of a car on the road", per:"kilometres per hour" }
  };
  const PER = { fuel:[[6, 7, 8, 9, 10, 12], [50, 150, 250, 300, 350, 400, 450]], food:[[1500, 1600, 1800, 2000, 1200], [40, 30, 60, 250, 150, 20, 45]], sugar:[[4, 8, 10, 12, 6], [250, 375, 600, 350, 150, 500]] };
  const WH = [["fuel", 40, 500, [350, 200, 150, 250], [30, 25, 10, 20]], ["fuel", 36, 450, [350, 200, 150, 100], [30, 20, 10, 28]], ["fuel", 32, 400, [300, 250, 150, 600], [30, 20, 12, 40]], ["euro", 50, 80, [40, 64, 120, 200], [35, 20, 80, 100]], ["euro", 100, 160, [40, 80, 120, 200], [35, 20, 80, 50]], ["pound", 40, 80, [50, 30, 120, 90], [15, 25, 60, 35]], ["pound", 60, 120, [50, 30, 80, 90], [15, 25, 40, 35]], ["walk", 800, 40, [25, 30, 15, 60], [500, 300, 700, 1200]], ["walk", 600, 30, [25, 45, 12, 60], [500, 300, 700, 900]], ["apple", 10, 4, [7, 3, 9, 5], [15, 25, 5, 20]], ["apple", 12, 2.5, [], []], ["rope", 10, 4, [7, 3, 9, 6], [15, 25, 5, 30]], ["jug", 12, 60, [25, 40, 90, 45], [3, 7, 20, 9]], ["jug", 8, 40, [25, 60, 90, 15], [3, 7, 20, 11]], ["jog", 6, 30, [25, 40, 45, 20], [4, 7, 10, 5]], ["paint", 50, 4, [3, 6, 10, 2], [100, 75, 25, 200]], ["paint", 100, 8, [3, 6, 10, 5], [150, 75, 25, 50]]].filter(z => z[3].length);
  /* two rates that share an amount: [the top line, the shared one, the bottom line]; a tops go with b shared; each shared one goes with c on the bottom line */
  const CHN = [
    { c:"trip", t:"The cost of a trip", U:["km", "L", "$"], n:["Distance", "Petrol", "Cost"], s:(a, b, c) => `A car uses ${b} of petrol to go ${a}. Petrol costs ${c} for each litre.`, q:x => `What does the petrol for ${x} cost?`, P:[[100, 8, 2], [100, 10, 1.8], [100, 6, 2], [100, 12, 2], [100, 5, 1.9]], X:[250, 350, 150, 200, 300, 450] },
    { c:"wall", t:"Painting a wall", U:["m²", "L", "$"], n:["Area", "Paint", "Cost"], s:(a, b, c) => `${b} of paint covers ${a}. The paint costs ${c} for each litre.`, q:x => `What does the paint for ${x} cost?`, P:[[24, 2, 15], [60, 5, 18], [30, 2, 16], [45, 3, 20], [50, 4, 14]], X:[60, 36, 90, 75, 120, 48, 100] },
    { c:"job", t:"Working on holiday", U:["h", "$", "yen"], n:["Time", "Dollars", "Yen"], s:(a, b, c) => `Mia earns ${b} for ${a} of work. Each dollar buys ${c}. (The rate is made up.)`, q:x => `How many yen does she earn in ${x}?`, P:[[2, 50, 90], [3, 72, 100], [4, 88, 90], [2, 44, 100]], X:[5, 6, 7, 8, 10] },
    { c:"jogk", t:"Energy on a run", U:["km", "min", "kJ"], n:["Distance", "Time", "Energy"], s:(a, b, c) => `Jo runs ${a} in ${b}, and uses about ${c} each minute.`, q:x => `How much energy does she use to run ${x}?`, P:[[2, 12, 40], [3, 15, 50], [4, 24, 45], [2, 11, 40]], X:[5, 6, 7, 8, 10] }
  ];
  function mk3(l){
    if(l === "sweet"){ const c = pick(Object.keys(SAY)), [a, b] = pick(SAY[c].L); return { kind:"say", c, a, b }; }
    if(l === "mild") return until(() => { const c = pick(Object.keys(PER)), a = pick(PER[c][0]), t = pick(PER[c][1]); return { kind:"path", c, a, b:100, t, f:0, per:1 }; }, q => okA(q.a * gcd(100, q.t) / 100, "L") && isInt(r6(q.a * q.t / 100 * 10)) && isInt(r6(q.a * gcd(100, q.t) / 100 * 10)), { kind:"path", c:"fuel", a:8, b:100, t:350, f:0, per:1 });
    if(l === "med"){ const z = pick(WH), k = rnd(0, 1), k0 = z[2 - k], x = pick(z[3 + k].filter(x => !isInt(r6(x / k0)) && !isInt(r6(k0 / x)))); return { kind:"which", c:z[0], a:z[1], b:z[2], z:k, x }; }   // a target that isn't just × 2 or ÷ 2 of the pair
    return until(() => { const i = rnd(0, CHN.length - 1), C = CHN[i], [a, b, c] = pick(C.P), x = pick(C.X); return { kind:"chain", i, a, b, d:c, x }; }, q => { const U = CHN[q.i].U, y = r6(q.x * q.b / q.a), z = r6(y * q.d); return q.x !== q.a && isInt(r6(q.x / q.a * 4)) && okA(y, U[1]) && (U[1] === "$" ? isInt(y) : isInt(r6(y * 2))) && okA(z, U[2]) && isInt(r6(z * 10)) && q.x / q.a <= 6 && !near0(y, 1); }, { kind:"chain", i:0, a:100, b:8, d:2, x:250 });
  }

  /* ---------------- tab 4: is it a rate? It starts at Medium ----------------
     k: "rate" · "same" stays the same · "fee" something to pay first · "inv" twice as many, half as much · "slow" it doesn't keep going. a the top amount, b the bottom one, a2 what twice as much of b really goes with */
  const S_ = (k, s, x, n, a, ua, b, ub, a2, why, dq) => ({ k, s, x, n, a:[a, ua], b:[b, ub], a2, why, dq });
  const STO = [
    S_("rate", "Apples", `${AH(3, "kg")} of apples costs ${AH(12, "$")}. Every kilogram is the same price.`, ["Cost", "Mass"], 12, "$", 3, "kg", 24, "every kilogram costs the same, and there is nothing else to pay.", "Twice the apples: twice the cost?"),
    S_("rate", "A tap", `A tap fills ${AH(20, "L")} in ${AH(4, "min")}, and keeps running at the same speed.`, ["Water", "Time"], 20, "L", 4, "min", 40, "the same amount comes out every minute.", "Twice the time: twice the water?"),
    S_("rate", "A printer", `A printer prints ${AH(45, "pages")} in ${AH(3, "min")}, at a steady speed.`, ["Pages", "Time"], 45, "pages", 3, "min", 90, "it prints the same number of pages every minute.", "Twice the time: twice the pages?"),
    S_("rate", "Rope", `${AH(5, "m")} of rope costs ${AH(10, "$")}. Every metre is the same price.`, ["Cost", "Length"], 10, "$", 5, "m", 20, "every metre costs the same, and there is nothing else to pay.", "Twice the rope: twice the cost?"),
    S_("same", "Drying shirts", `${AH(3, "shirts")} on a clothes line dry in ${AH(2, "h")}. There is plenty of room for more.`, ["Time", "Shirts"], 2, "h", 3, "shirts", 2, "they all dry at the same time.", "Twice the shirts: twice the time?"),
    S_("same", "A song", `${AH(4, "singers")} sing a song in ${AH(3, "min")}.`, ["Time", "Singers"], 3, "min", 4, "singers", 3, "it is the same song, so it takes the same time.", "Twice the singers: twice the time?"),
    S_("same", "Boiling eggs", `${AH(2, "eggs")} boil in ${AH(8, "min")}. They are in a big pot.`, ["Time", "Eggs"], 8, "min", 2, "eggs", 8, "they all boil together.", "Twice the eggs: twice the time?"),
    S_("same", "People on a bus", `A bus with ${AH(20, "people")} on it takes ${AH(2, "h")} to get to the beach.`, ["Time", "People"], 2, "h", 20, "people", 2, "the trip is just as long.", "Twice the people: twice the time?"),
    S_("fee", "A taxi", `A taxi costs ${AH(5, "$")} to get in, and then ${AH(2, "$")} for each kilometre. A trip of ${AH(4, "km")} costs ${AH(13, "$")}.`, ["Cost", "Distance"], 13, "$", 4, "km", 21, "the $5 to get in is only paid once.", "Twice the distance: twice the cost?"),
    S_("fee", "Bowling", `Bowling costs ${AH(4, "$")} for shoes, and then ${AH(6, "$")} for each game. ${AH(2, "games")} cost ${AH(16, "$")}.`, ["Cost", "Games"], 16, "$", 2, "games", 28, "the $4 for shoes is only paid once.", "Twice the games: twice the cost?"),
    S_("fee", "Pizzas", `Delivery is ${AH(6, "$")}, and each pizza is ${AH(12, "$")}. ${AH(3, "pizzas")} cost ${AH(42, "$")}.`, ["Cost", "Pizzas"], 42, "$", 3, "pizzas", 78, "the $6 for delivery is only paid once.", "Twice the pizzas: twice the cost?"),
    S_("inv", "Painting a fence", `${AH(2, "painters")} take ${AH(6, "h")} to paint a fence. Everyone works at the same speed.`, ["Time", "Painters"], 6, "h", 2, "painters", 3, "twice as many painters need only half the time.", "Twice the painters: twice the time?"),
    S_("inv", "Filling a pool", `${AH(2, "taps")} take ${AH(10, "h")} to fill a pool. The taps all run at the same speed.`, ["Time", "Taps"], 10, "h", 2, "taps", 5, "twice as many taps need only half the time.", "Twice the taps: twice the time?"),
    S_("slow", "Growing up", `Ella is ${AH(140, "cm")} tall when she is ${AH(10, "years")} old.`, ["Height", "Age"], 140, "cm", 10, "years", 165, `nobody grows to ${A_(280, "cm")}. When she is 20 she might be about ${A_(165, "cm")} tall.`, "Twice the age: twice the height?"),
    S_("slow", "Running", `Max sprints ${AH(100, "m")} in ${AH(15, "s")}, as fast as he can.`, ["Time", "Distance"], 15, "s", 100, "m", 33, `he can’t sprint at that speed for long. ${A_(200, "m")} might take him about ${A_(33, "s")}.`, "Twice the distance: just twice the time?")
  ];
  /* something to pay first: [name, the first cost in words, for each one in words, the bottom unit, fees, rates, what happens before the first one] */
  const FEE = { taxi:{ t:"A taxi", n:["Cost", "Distance"], u:"km", F:[4, 5, 6, 3], r:[2, 3], s:(F, r) => `A taxi costs ${F} to get in, and then ${r} for each kilometre.`, z:"The taxi hasn’t moved, but you have got in.", f:"to get in", N:[4, 5, 6, 8] }, bowl:{ t:"Bowling", n:["Cost", "Games"], u:"games", F:[4, 5, 3], r:[6, 7, 8], s:(F, r) => `Bowling costs ${F} for shoes, and then ${r} for each game.`, z:"You haven’t played yet, but you have paid for the shoes.", f:"for shoes", N:[2, 3, 4] }, pizza:{ t:"Pizzas", n:["Cost", "Pizzas"], u:"pizzas", F:[5, 6, 8], r:[12, 14, 15], s:(F, r) => `Delivery costs ${F}, and each pizza is ${r}.`, z:"No pizza, but this is what delivery costs.", f:"for delivery", N:[2, 3, 4] }, plumb:{ t:"A plumber", n:["Cost", "Time"], u:"h", F:[60, 80, 90], r:[70, 80, 100], s:(F, r) => `A plumber charges ${F} to come, and then ${r} for each hour.`, z:"The work hasn’t started, but the plumber has come.", f:"to come", N:[2, 3, 4] }, bike2:{ t:"Hiring a bike", n:["Cost", "Time"], u:"h", F:[5, 8, 10], r:[4, 6, 7], s:(F, r) => `Hiring a bike costs ${F} for the helmet and lock, and then ${r} for each hour.`, z:"You haven’t ridden yet, but you have paid for the helmet and lock.", f:"for the helmet and lock", N:[2, 3, 4, 5] }, own:{ t:"Your own", n:["Cost", "Amount"], u:"km", F:[], r:[], s:(F, r) => `It costs ${F} first, and then ${r} for each one.`, z:"There is still something to pay.", f:"first", N:[] } };
  function mk4(l){
    if(l === "med") return Math.random() < .5 ? { kind:"dbl", L:(z => shuffle([z("rate"), z("same"), z("fee")]))(k => pick(STO.map((s, i) => i).filter(i => STO[i].k === k))) } : mkFee("fee");
    const r = Math.random(); if(r < .4) return { kind:"dbl", L:(z => shuffle([z(["rate"]), z(["inv"]), z(["slow", "same"])]))(K => pick(STO.map((s, i) => i).filter(i => K.includes(STO[i].k)))) }; return mkFee("two");
  }
  function mkFee(kind){ const c = pick(Object.keys(FEE).filter(k => k !== "own")), Z = FEE[c], F = pick(Z.F), r = pick(Z.r), n = pick(Z.N); if(kind === "fee") return { kind, c, F, r, n, m:n <= 3 && Math.random() < .3 ? 3 : 2 }; const d = pick([2, 3, 4]); return { kind, c, F, r, n, n2:n + d, x:n + d + pick([1, 2, 3]) }; }

  /* ---------------- tab 5: a trip. P = [[km each hour, hours], …]; a speed below 0 comes back home ---------------- */
  const V5 = { car:[60, 70, 80, 90, 100], bike:[10, 12, 15, 16, 20] };
  const dOf = P => { const D = [[0, 0]]; P.forEach(([v, h]) => { const z = D[D.length - 1]; D.push([r6(z[0] + h), r6(z[1] + v * h)]); }); return D; };
  const nm5 = { car:["A car trip", "A car", "it"], bike:["A bike ride", "Zoe", "she"] };
  function mk5(l){
    const c = pick(["car", "car", "bike"]), V = V5[c], ok = q => { const D = dOf(q.P); return D.every(z => isInt(z[1]) && z[1] >= 0) && D[D.length - 1][0] <= 7 && Math.max(...D.map(z => z[1])) <= (c === "car" ? 400 : 80); };
    if(l === "sweet") return { kind:"trip", c, P:[[pick(V), pick([3, 4])]] };
    if(l === "mild") return until(() => { const a = pick(V), b = pick(V); return { kind:"trip", c, P:Math.random() < .5 ? [[a, pick([2, 3])], [b, pick([2, 3])]] : [[a, pick([2, 3])], [0, pick([1, 2])]] }; }, q => ok(q) && (q.P[1][0] === 0 || Math.abs(q.P[0][0] - q.P[1][0]) >= (c === "car" ? 20 : 4)), { kind:"trip", c:"car", P:[[80, 2], [0, 1]] });
    if(l === "med") return until(() => ({ kind:"trip", c, P:[[pick(V), pick([1, 2, 1.5, 2])], [0, pick([1, .5, 1.5])], [pick(V), pick([1, 2, 1.5])]] }), q => ok(q) && Math.abs(q.P[0][0] - q.P[2][0]) >= (c === "car" ? 20 : 4), { kind:"trip", c:"car", P:[[80, 2], [0, 1], [60, 1.5]] });
    return until(() => { const h1 = pick([2, 1.5, 2, 3]), a = pick(V), h3 = pick([1, 1.5, 2, 3, 2.5]); return { kind:"trip", c, P:[[a, h1], [0, pick([1, .5, 1.5])], [-r6(a * h1 / h3), h3]], home:1 }; }, q => ok(q) && isInt(q.P[2][0]) && (c === "car" ? mul(q.P[2][0], 5) && -q.P[2][0] <= 110 && -q.P[2][0] >= 40 : -q.P[2][0] >= 8 && -q.P[2][0] <= 24) && -q.P[2][0] !== q.P[0][0], { kind:"trip", c:"car", P:[[90, 2], [0, 1], [-60, 3]], home:1 });
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"buy", p:"rolls", A:[4, 3], B:[12, 8], way:"g" }, mild:{ kind:"buy", p:"muesli", A:[400, 5], B:[600, 6.9], way:"g" }, med:{ kind:"buy", p:"cereal", A:[500, 4], B:[800, 8], ch:1, way:"g" }, spicy:{ kind:"buy", p:"yog", A:[500, 5], B:[1200, 9.6], dB:{ k:"offer", g:400 }, ch:1, way:"g", v:"offer" } },
    2:{ sweet:{ kind:"sdt", c:"car", f:"d", r:80, t:3 }, mild:{ kind:"sdt", c:"car", f:"t", r:80, t:2.5 }, med:{ kind:"sdt", c:"bike", f:"s", r:16, t:45, mn:1 }, spicy:{ kind:"back", c:"car", D:120, a:60, b:40 } },
    3:{ sweet:{ kind:"say", c:"pulse", a:18, b:15 }, mild:{ kind:"path", c:"fuel", a:8, b:100, t:350, f:0, per:1 }, med:{ kind:"which", c:"fuel", a:40, b:500, z:1, x:30 }, spicy:{ kind:"chain", i:0, a:100, b:8, d:2, x:250 } },
    4:{ med:{ kind:"fee", c:"taxi", F:4, r:3, n:5, m:2 }, spicy:{ kind:"two", c:"taxi", F:4, r:3, n:5, n2:8, x:10 } },
    5:{ sweet:{ kind:"trip", c:"car", P:[[80, 3]] }, mild:{ kind:"trip", c:"car", P:[[80, 2], [0, 1]] }, med:{ kind:"trip", c:"car", P:[[80, 2], [0, 1], [60, 1.5]] }, spicy:{ kind:"trip", c:"car", P:[[90, 2], [0, 1], [-60, 3]], home:1 } }
  };
  const lvOf = (t, l) => { if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; return t === 4 && (l === "sweet" || l === "mild") ? "med" : l; };
  function atLev(t, l, i){ l = lvOf(t, l); const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4, mk5][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const kSig = q => q.kind + (q.c || "") + (q.p || "") + (q.i == null ? "" : q.i) + (q.f || "") + (q.v || "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(kSig(q) !== lastK) break; } lastK = kSig(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 1 || t === 3 ? "mild" : "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.p, q.A, q.B, q.dA, q.dB, q.c, q.f, q.r, q.t, q.D, q.a, q.b, q.per, q.z, q.x, q.i, q.d, q.L, q.F, q.n, q.m, q.n2, q.P, q.w0, q.pu]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-RAT-C-01", "Solves problems involving ratios and rates, and analyses distance–time graphs", false];

  /* ---------------- what follows from the question ---------------- */
  /* from one pair to another, through a stepping stone when it isn't a whole number of times. f 0: the bottom amount is known and the top one is asked for, 1: the other way round */
  function pathR(a, b, t, f, o){
    /* t is the known amount we want to get to: on the bottom line when f is 0, on the top line when f is 1 */
    const k0 = f ? a : b, f0 = f ? b : a, r = f0 / k0, R = { k0, f0, kt:t, ft:r6(r * t), f }, m = r6(t / k0); R.m = m; R.n = r6(k0 / t); R.up = m > 1;   // × m, or ÷ n
    if(o && o.one || !(isInt(m) || isInt(R.n) || o && o.half && isInt(r6(m * 2)))){ let g = o && o.one ? 1 : gcd(Math.round(k0 * 100), Math.round(t * 100)) / 100; R.st = r6(g); R.fs = r6(r * g); R.d = r6(k0 / g); R.k = r6(t / g); }
    return R;
  }
  /* ÷ 5, or × 2 when the pack is smaller than the shared amount (or ÷ 0.9, when × wouldn’t be exact) */
  const opF = f => { const g = Math.round(1000 / f) / 1000; return f > 1 || Math.abs(1 / f - g) > 2e-5 ? `÷ ${vs(f, 4)}` : `× ${vs(g, 3)}`; };
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "buy"){
      const P = R.P = PR[q.p]; R.u = q.pu || P.u; R.cnt = cntR(R.u); const g = q.way !== "$"; R.g = g; R.W = cap(P.w); R.w = P.w; R.ws = P.w === "box" ? "boxes" : P.w + "s"; R.nm = { A:`${R.W} A`, B:`${R.W} B` }; const base = R.base = q.at || (R.cnt ? Math.max(q.A[0], q.B[0]) : 100); R.S = g ? base : 1; R.su = g ? R.u : "$"; R.ou = g ? "$" : R.u;
      ["A", "B"].forEach(k => { const [m, c] = q[k]; R[k] = { m, c, sh:g ? m : c, ot:g ? c : m, at:r6(g ? c * R.S / m : m / c), f:r6((g ? m : c) / R.S), unit:c / m, n100:r6(c * base / m), per1:r6(m / c), d:q["d" + k] }; });
      R.best = R.A.unit < R.B.unit ? "A" : "B"; R.other = R.best === "A" ? "B" : "A"; R.small = q.A[0] < q.B[0] ? "A" : "B"; R.big = R.small === "A" ? "B" : "A"; R.cheap = q.A[1] < q.B[1] ? "A" : "B"; R.dear = R.cheap === "A" ? "B" : "A"; return R;
    }
    if(K === "sdt"){ const h = q.mn ? 60 : 1; R.C = RC[q.c]; R.u = "km"; R.w = q.mn ? "min" : "h"; R.h = h; R.r = q.r; R.t = q.t; R.d = r6(q.r * q.t / h); R.n = ["Distance", "Time"]; const f = q.f; R.H = f === "d" ? pathR(q.r, h, q.t, 0, { half:!q.mn }) : f === "t" ? pathR(q.r, h, R.d, 1, { half:!q.mn }) : pathR(R.d, q.t, h, 0, {}); R.a = f === "s" ? R.d : q.r; R.b = f === "s" ? q.t : h; if(f === "t" && q.mn){ const s = R.H.st; if(s != null){ const g = gcd(60, q.t); R.H.st = r6(q.r * g / 60); R.H.fs = g; R.H.d = r6(60 / g); R.H.k = r6(q.t / g); } } return R; }
    if(K === "back"){ R.C = RC[q.c]; R.u = "km"; R.w = "h"; R.n = ["Distance", "Time"]; R.t1 = r6(q.D / q.a); R.t2 = r6(q.D / q.b); R.T = r6(R.t1 + R.t2); R.DD = 2 * q.D; R.av = r6(R.DD / R.T); R.mid = r6((q.a + q.b) / 2); return R; }
    if(K === "say"){ const C = R.C = RC[q.c], Z = R.Z = SAY[q.c]; R.u = C.a; R.w = C.b; R.n = C.n; R.a = q.a; R.b = q.b; R.t = Z.T[0][0]; R.r = q.a / q.b; R.H = pathR(q.a, q.b, R.t, 0, { half:true }); return R; }
    if(K === "path" || K === "which"){ const C = R.C = RC[q.c]; if(q.w0){ C.a = q.w0[0]; C.b = q.w0[1]; C.n = q.w0.map(u => ({ $:"Cost", t:"Time", l:"Length", m:"Mass", v:"Volume" })[UN[u] ? UN[u][0] : ""] || cap(u)); } R.u = C.a; R.w = C.b; R.n = C.n; R.a = q.a; R.b = q.b; R.r = q.a / q.b; R.H = K === "path" ? pathR(q.a, q.b, q.t, q.f, {}) : pathR(q.a, q.b, q.x, q.z, { one:true }); return R; }
    if(K === "chain"){ const C = R.C = CHN[q.i]; R.U = C.U; R.n = C.n; R.y = r6(q.x * q.b / q.a); R.zz = r6(R.y * q.d); R.m = r6(q.x / q.a); R.y1 = r6(q.b / q.a); R.z1 = r6(q.b * q.d); return R; }
    if(K === "dbl"){ R.P = q.L.map(i => STO[i]); return R; }
    if(K === "fee" || K === "two"){ const Z = R.Z = FEE[q.c]; R.w = q.pu || Z.u; R.n = Z.n; const c = v => r6(q.F + q.r * v); R.c = c; R.c1 = c(q.n); R.x = K === "fee" ? q.n * q.m : q.x; R.cx = c(R.x); if(K === "two") R.c2 = c(q.n2); return R; }
    if(K === "trip"){ R.D = dOf(q.P); R.n = ["Distance", "Time"]; const T = R.D[R.D.length - 1][0], Y = Math.max(...R.D.map(z => z[1])); R.T = T; R.Y = Y; R.X1 = Math.ceil(T - 1e-9); const st = [5, 10, 20, 25, 50, 100].find(s => Y / s <= 8) || 100; R.ys = st; R.Y1 = Math.ceil(Y / st - 1e-9) * st;
      /* the two lines are drawn to match the first speed, so its pairs stand upright: a steady trip lines up all the way */
      const v1 = q.P[0][0], x1 = Math.max(R.X1, Math.ceil(Y / v1 - 1e-9)); R.m1 = !q.home && Y / (v1 * x1) >= .45; if(R.m1){ R.X1 = x1; R.Y1 = r6(v1 * x1); if(q.P.length === 1) R.ys = v1; else if(R.Y1 / R.ys > 9) R.ys = [5, 10, 20, 25, 50, 100, 200].find(s => R.Y1 / s <= 9) || 200; } R.tot = r6(q.P.reduce((a, [v, h]) => a + Math.abs(v) * h, 0)); return R; }
    return R;
  }
  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["how", "ans", "s1", "sto", "a", "b", "best", "cnt", "oth", "one", "t1", "t2", "tot", "y", "z", "x1", "per1", "z0", "rt", "dif", "st", "sp0", "sp1", "sp2", "fast", "stop", "home", "av", "get", "read", "prt", "use"];
  const STEPS = { buy:stepsBuy, sdt:stepsSdt, back:stepsBack, say:stepsSay, path:stepsPath, which:stepsWhich, chain:stepsChain, dbl:stepsDbl, fee:stepsFee, two:stepsTwo, trip:stepsTrip };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const easyL = q => q.l === "sweet" || q.l === "mild", marks = () => S.set.mk === "all" || S.set.mk !== "none" && easyL(S.q);
  const listW = (R, ids, f, h) => ({ tab:true, h:() => { const L = [[], []]; R.P.forEach((p, i) => { if(!doneS(ids[i]) && !(S.step > IDX[ids[i]])) return; const z = f(p); L[z[0]].push(z[1]); }); const c = (h, a) => `<div><b>${h}</b>${a.map(x => `<span>${x}</span>`).join("") || "<span>…</span>"}</div>`; return `<div class="two2">${c(h[0], L[0])}${c(h[1], L[1])}</div>`; } });

  /* ---------------- tab 1: which one is the better buy? ---------------- */
  /* what 100 g (or $1) of a packet comes to, with its unit */
  const sAmt = (v, R) => R.g ? A2H(v, "$") : A2H(v, R.u), shT = R => R.g ? AH(R.S, R.u) : AH(1, "$"), packT = (q, R, k) => { const d = R[k].d, [m, c] = q[k]; return d && d.k === "offer" ? `${AH(d.g, R.u)} for ${AH(r6(c / 2), "$")}. Buy 2, get 1 free` : d && d.k === "multi" ? `${vs(d.n)} × ${AH(d.g, R.u)} for ${AH(c, "$")}` : `${sizeH(m, R, d)} for ${AH(c, "$")}`; };
  const bigU = { g:"kg", mL:"L" }, sizeT = (m, R, d) => d && d.k === "unit" && bigU[R.u] ? A_(renU(m, R.u, bigU[R.u]), bigU[R.u]) : A_(m, R.u), sizeH = (m, R, d) => nw(sizeT(m, R, d));
  const colB = (q, R, k) => { const z = R[k], g = R.g, f = z.f, up = near0(f, 1) ? "" : opF(f), L = [["", z.c, z.m]].concat(near0(f, 1) ? [] : [[k === "A" ? "a" : "b", g ? z.at : 1, g ? R.S : z.at, up, g ? 0 : 1, 1]]); return L; };
  const buyW = (q, R) => ["A", "B"].map(k => { const t = tabW({ n:["Cost", R.cnt ? cap(R.u) : "Size"], u:"$", w:R.u }, colB(q, R, k)); return Object.assign(t, { h:(h => () => `<b class="${k === "A" ? "cA" : "cB"} rtN">${R.nm[k]}</b>${h()}`)(t.h) }); });
  function stepsBuy(add, q, R, set){
    const { nm, best, other } = R, A = R.A, B = R.B, sw = q.l === "sweet", cost = v => A2H(v, "$"), u = R.u, W = R.w, big = R[best], sml = R[other];
    const D = R.A.d ? "A" : R.B.d ? "B" : "";
    if(D && R[D].d.k === "unit"){ const m = q[D][0], b_ = bigU[u]; add("get", "The same unit first", `Look at ${nm[D]}.`, { ask:askV(`${nm[D]} is ${sizeH(m, R, R[D].d)}, and ${nm[D === "A" ? "B" : "A"]} is in ${unW(u, 2)}. How many ${unW(u, 2)} is ${sizeH(m, R, R[D].d)}?`, [AH(m, u), Yes(`there are 1000 ${unW(u, 2)} in ${AH(1, b_)}.`)], m, [[AH(r6(m / 10), u), `There are 1000 ${unW(u, 2)} in ${AH(1, b_)}, not 100.`, r6(m / 10)], [AH(m * 10, u), `There are 1000 ${unW(u, 2)} in ${AH(1, b_)}, not 10\u202F000.`, m * 10]]) }); }
    if(D && R[D].d.k !== "unit"){
      const d = R[D].d, [m, c] = q[D], of = d.k === "offer", p1 = r6(c / 2); add("get", `What do you get?`, `Look at ${nm[D]}.`, { ask:askD(of ? `${nm[D]}: buy 2, get 1 free. What do you get, and what do you pay?` : `${nm[D]} is a pack of ${d.n}, with ${AH(d.g, u)} in each. How much is that altogether?`, of ? [[`${AH(m, u)} for ${cost(c)}`, Yes(`3 × ${AH(d.g, u)}, and you pay for 2.`)], [`${AH(m, u)} for ${cost(r6(p1 * 3))}`, "One of the three is free. You pay for 2."], [`${AH(2 * d.g, u)} for ${cost(c)}`, `You take 3 home, so you get 3 × ${AH(d.g, u)}.`]] : [[AH(m, u), Yes(`${d.n} × ${d.g} = ${vs(m)}.`)], [AH(d.g, u), "That is just one of them."], [AH(d.g + d.n, u), `That adds ${d.n}. There are ${d.n} lots of ${AH(d.g, u)}.`]]) });
    }
    if(set.what) add("look", "What do you think?", "Decide first. We’ll check it at the end.", { ask:holdA("Which one do you think is the <b>better buy</b>?", [["A", nm.A], ["B", nm.B], ["=", "They are the same value"]]), w:q.ch ? [] : [] });
    if(q.ch) add("same", "What will you make the same?", "Both ways work. Choose one.", { ask:Object.assign(askD(`The sizes and the prices are both different. What will you make <b>the same</b>?`, [[`The size: find what ${AH(R.base, u)} costs`, Yes("then compare the two costs. That is what a shelf label does.")], [`The money: find what ${AH(1, "$")} buys`, Yes(`then compare how much you get for ${AH(1, "$")}.`)], [`Nothing: just compare ${cost(q.A[1])} and ${cost(q.B[1])}`, "Those are prices for different amounts, so they don’t tell you which is the better buy."]]), { also:["b"] }) });
    add("line", R.g ? sw ? `One line for the ${u}` : "One line for the size" : "One line for the money", "The zeros all go together.", { dur:1300, say:R.g ? `Both ${R.ws} share one line, with the size on it. <b class="cA">A’s cost</b> goes above it, and <b class="cB">B’s cost</b> goes below.` : `Both ${R.ws} share one line, with the money on it. <b class="cA">What A gives you</b> goes above it, and <b class="cB">what B gives you</b> goes below.`, w:buyW(q, R) });
    if(sw){
      const s = R.small, b = R.big, m = r6(q[b][0] / q[s][0]), a = q[s][1], [n0, n1] = [q[s][0], q[b][0]], tot = r6(a * m), Z = nm[s], id = s === "A" ? "a" : "b"; R.sm = { s, b, m, tot };
      add("cnt", `Make ${Z} as big`, `${vs(n0)} ${u}, and ${vs(n1)} ${u}.`, { ask:askD(`${nm[b]} has ${AH(n1, u)}. How many of ${Z} would you need to get ${vs(n1)}?`, [[`${m}`, Yes(`${m} × ${n0} = ${n1}.`)], [`${n1 - n0}`, `That is how many more ${u} there are, not how many ${R.ws}.`], [`${m + 1}`, `${m + 1} × ${n0} = ${(m + 1) * n0}. That is too many.`], [`${m + 2}`, `${m + 2} × ${n0} = ${(m + 2) * n0}. That is too many.`]]) });
      add(id, `${AH(n1, u)} from ${Z}`, `× ${m} above and below.`, { ask:ansOne(`So what do <b>${AH(n1, u)}</b> cost if you buy ${Z}?`, cost(tot), `${m} × ${cost(a)}.`, tot, "$", [[cost(a), `That is for ${AH(n0, u)}.`, a], [cost(r6(a + m)), `That adds ${m}. You buy ${m} of them.`, r6(a + m)], [cost(r6(a * (m + 1))), `That is for ${m + 1} of them.`, r6(a * (m + 1))], [cost(q[b][1]), `That is the price of ${nm[b]}.`, q[b][1]]]) });
      add("best", "Which is the better buy?", `Now both are for ${n1} ${u}.`, { ask:askD(`${AH(n1, u)}: <b>${cost(tot)}</b> from ${Z}, or <b>${cost(q[b][1])}</b> for ${nm[b]}. Which is the better buy?`, [[nm[best], Yes(`the same ${AH(n1, u)} for less money.${lookBack(best, nm)}`)], [nm[other], `It costs more for the same ${AH(n1, u)}.`], ["You can’t tell", `You can: both costs are for ${AH(n1, u)}.`]]), w:[LINE(`${nm[best]} is the better buy`, { gate:"best" })] });
      if(set.what) add("why", "Why do that first?", `Look at the two prices again.`, { ask:askD(`${nm[R.cheap]} costs ${cost(q[R.cheap][1])}, and ${nm[R.dear]} costs ${cost(q[R.dear][1])}. Why couldn’t you just choose the lower price?`, [["They have different amounts in them", Yes(`${AH(n0, u)} and ${AH(n1, u)}. Make the amounts the same, and then compare.`)], ["The lower price is always worse", best === R.cheap ? `Not here. ${nm[best]} was the better buy.` : "Not always. It depends on how much you get for it."], ["Prices are never whole numbers", "These ones are. That isn’t the problem."]]) });
      if(set.tem) add("bad", "What went wrong?", "Look at what was compared.", { ask:askD(`A student says: “${nm[R.cheap]} is ${cost(r6(q[R.dear][1] - q[R.cheap][1]))} cheaper, so it is the better buy.” What went wrong?`, [["They compared prices for different amounts", Yes(`${AH(n0, u)} and ${AH(n1, u)} aren’t the same size.`)], ["They subtracted the wrong way round", "The difference is right. It just doesn’t help here."], [best === R.cheap ? "Nothing: the answer is right, so the reason is too" : "Nothing: it is the better buy", best === R.cheap ? "The answer is right, but that reason would be wrong for other prices." : `${nm[best]} costs less for the same ${AH(n1, u)}.`]]) });
      add("live", "Explore", "Drag the marker. Change a price or a size.", liveD()); return;
    }
    const st = shT(R), kn = R.g ? AH : (v => AH(v, "$"));
    add("sl", `Back to ${plain0(st)}`, "Drag the marker.", { hands:true, slide:{ from:Math.max(A.sh, B.sh), to:R.S, tri:1 }, dur:700, ask:{ q:`Slide the marker back to <b>${st}</b>.`, keep:true, ms:700, ok:"go", opts:[["go", "Slide it for me"]], why:{ go:Yes(`one place on the line is the same ${R.g ? "size" : "money"} for both ${R.ws}.`), lo:`That is less than ${st}. Slide it further from 0.`, hi:`That is more than ${st}. Slide it closer to 0.` } } });
    const one = (id, k) => { const z = R[k], f = z.f, v = z.at, uu = R.g ? "$" : u, sh = R.g ? AH(z.sh, u) : AH(z.sh, "$"), ot = R.g ? cost(z.ot) : AH(z.ot, u), dv = opF(f); add(id, `${nm[k]}`, near0(f, 1) ? "It is on the picture." : `${dv} above and below.`, { ask:ansOne(R.g ? `What does ${st} of <b>${nm[k]}</b> cost?` : `How much of <b>${nm[k]}</b> does ${st} buy?`, sAmt(v, R), near0(f, 1) ? `the ${W} is ${st}.` : `${sh} ${dv} = ${st}, and ${ot} ${dv} ${exA(v, uu) ? "=" : "≈"} ${sAmt(v, R).replace("≈ ", "")}.`, v, uu, [[sAmt(r6(v * 10), R), "Check the size: that is 10 times too much.", r6(v * 10)], [sAmt(r6(v / 10), R), "Check the size: that is 10 times too little.", r6(v / 10)], R.g ? [cost(r6(z.ot - 1)), "That takes 1 away. Use the same ÷ above and below.", r6(z.ot - 1)] : [AH(r6(z.ot / 10), u), `That is ÷ 10. ${sh} ${dv} = ${st}.`, r6(z.ot / 10)], [sAmt(r6(v * 2), R), `Then ${sh} would go with ${R.g ? cost(r6(z.ot * 2)) : AH(r6(z.ot * 2), u)}.`, r6(v * 2)]]), w:[LINE(R.g ? `${nm[k]}: ${sAmt(v, R)} per ${st}` : `${nm[k]}: ${sAmt(v, R)} per dollar`, { gate:id })] }); };
    one("a", "A"); one("b", "B");
    const g = R.g, va = sAmt(A.at, R), vb = sAmt(B.at, R);
    add("best", "Which is the better buy?", `Both are for the same ${g ? "size" : "money"} now.`, { ask:askD(g ? `${st} costs ${va} in ${nm.A}, and ${vb} in ${nm.B}. Which is the better buy?` : `${st} buys ${va} of ${nm.A}, and ${vb} of ${nm.B}. Which is the better buy?`, [[nm[best], Yes(`${g ? `the same ${st} for less money` : `more for the same ${st}`}.${lookBack(best, nm)}`)], [nm[other], g ? `It costs more for the same ${st}.` : `You get less for the same ${st}.`], ["You can’t tell", `You can: both are for the same ${st}.`]]), w:[LINE(`${nm[best]} is the better buy`, { gate:"best" })] });
    if(q.ch){
      const xa = g ? A2H(A.per1, u) : cost(A.n100), xb = g ? A2H(B.per1, u) : cost(B.n100), h = AH(R.base, u), d1 = AH(1, "$"), hi = R[best], lo_ = R[other];
      add("oth", "Now the other way", g ? "This time, the money is the same." : "This time, the size is the same.", { dur:1400, ask:askD(g ? `${d1} buys ${xa} of ${nm.A} and ${xb} of ${nm.B}. Does that change your mind?` : `${h} costs ${xa} in ${nm.A} and ${xb} in ${nm.B}. Does that change your mind?`, [[`No: it is still ${nm[best]}`, Yes(g ? `it gives you more for the same ${d1}.` : `it costs less for the same ${h}.`)], [`Yes: now it is ${nm[other]}`, g ? `${nm[other]} has the smaller number, but it is how much you <b>get</b>. More is better.` : `${nm[other]} has the bigger number, but it is what you <b>pay</b>. Less is better.`]]), w:[LINE(g ? `For ${d1}: ${xa} or ${xb}` : `For ${h}: ${xa} or ${xb}`)] });
      if(set.what) add("rule", "Bigger or smaller?", "Think about what each number is.", { ask:askD("So when is the <b>smaller</b> number the better buy?", [["When it is a cost for the same amount", Yes("pay less for the same amount, or get more for the same money.")], ["When it is an amount for the same cost", "Then you want the bigger number: you get more for the same money."], ["Always", `Not for the amount you get for ${d1}.`]]) });
    }
    if(set.tem){ const v1 = plain0(g ? cost(R[other].at) : A2H(R[other].at, u)), v2 = plain0(g ? cost(R[best].at) : A2H(R[best].at, u)); add("bad", "What went wrong?", "Ask what the numbers mean.", { ask:askD(g ? `A student says: “${nm[other]}, because ${v1} is more than ${v2}.” What went wrong?` : `A student says: “${nm[R.cheap]}, because it has the lower price.” What went wrong?`, g ? [["More is worse here: it is what you pay", Yes(`${v1} and ${v2} are costs for the same ${st}.`)], [`${v1} isn’t more than ${v2}`, "It is more. But is more better?"], ["Nothing. That is right", `They would pay more for the same ${st}.`]] : [["The two prices are for different amounts", Yes(`${sizeH(q.A[0], R)} and ${sizeH(q.B[0], R)}.`)], [R.cheap === best ? "It isn’t the better buy" : `It has the higher price`, R.cheap === best ? "It is the better buy, but that isn’t the reason." : "It does have the lower price. That isn’t enough."], ["Nothing. That is a good reason", "A lower price can just mean that there is less in it."]]) }); }
    if(q.l === "spicy" && best === R.dear){ const U = USES[q.p], sm = R.cheap, need = r6(q[sm][0] * .8), a = q[sm][1], c = q[best][1], M = m => sizeH(m, R), waste = r6(q[best][0] - need);
      if(U) add("one", "Is it the one to buy?", "The better buy isn’t always the best choice.", { ask:askD(`${nm[best]} is the better buy. But Kai will only use about ${M(need)} before the rest ${U[0]}. Which one should he buy?`, [[nm[sm], Yes(`it is enough for him. He pays ${cost(a)}, not ${cost(c)}.`)], [nm[best], `He would pay ${cost(c)} and throw about ${M(waste)} away.`], ["It makes no difference", `He would pay ${cost(r6(c - a))} more, and use the same amount.`]]) });
      else add("one", "Is it the one to buy?", "The better buy isn’t always the best choice.", { ask:askD(`${nm[best]} is the better buy. What is a good reason to buy ${nm[sm]} <b>anyway</b>?`, [[`You only need ${M(need)}, and you have ${cost(r6(a + Math.min(1, (c - a) / 2)))} with you`, Yes(`${nm[sm]} is enough, and you can pay for it.`)], ["It has the lower price, so it is better value", `It costs more for each ${AH(R.base, u)}. A lower price isn’t better value.`], [`You need ${M(r6(q[best][0]))}`, `Then ${nm[best]} gives you that much for less money.`]]) }); }
    add("live", "Explore", "Drag the marker. Change a price or a size.", liveD());
  }
  const lookBack = (right, nm) => { const v = S.votes.look; return v == null ? "" : v === right ? " You called it." : ` Your first call was ${v === "=" ? "the same value" : nm[v]}.`; };

  /* ---------------- one pair of lines: along, with a stepping stone if it needs one ---------------- */
  const fA = R => v => A2H(v, R.u), fB = R => v => A2H(v, R.w);
  const hdN = R => [0, 1].map(i => { const u = i ? R.w : R.u; return `${R.n[i]}${cntR(u) || u === "$" && /dollars/i.test(R.n[i]) ? "" : ` (${u})`}`; });
  /* a number in the table: money keeps its two decimal places */
  const cellV = (v, u) => u === "$" ? money(v).slice(1) : vs(apV(v, u), 4);
  const tabW = (R, C) => ({ tab:true, h:() => tabR(hdN(R), C.filter(c => c[0] === "" || IDX[c[0]] != null && S.step >= IDX[c[0]]).map(c => { const t = c[0] === "" || told(c[0]), f = c[4] || 0; return [f === 0 && !t ? null : cellV(c[1], R.u), f === 1 && !t ? null : cellV(c[2], R.w), c[3] && (c[0] === "" || t) ? c[3] : "", c[5] && t]; })) });
  function ansOne(q1, right, why, v, u, L){ return Object.assign(askV(q1, [right, Yes(why)], v, L.filter(z => z && z[1] && (exA(z[2], u) && (okA(z[2], u) || !okA(v, u)) || !exA(v, u)) && z[2] > 0), { u }), { ms:1600 }); }
  const partOf = n => n === 2 ? "half" : n === 3 ? "a third" : n === 4 ? "a quarter" : n === 5 ? "a fifth" : FR(1, vs(n));
  function writeStep(add, id, r, a, b, o){
    const rev = cntR(b) || cntR(a) ? `${A_(r, b)} per\u00a0${a === "$" ? "dollar" : sgU(a)}` : a === "$" ? `${A_(r, b)}/$` : `${vs(r, 4)}\u00a0${b}/${a}`, bare = AH(r, a);
    add(id, "Write the rate", "“Per” means for each one.", Object.assign({ ask:askD("How do you write it?", [[rS(r, a, b), Yes(`${rP(r, a, b)} means ${AH(r, a)} for each ${AH(1, b)}.`)], [nw(rev), `That says ${AH(r, b)} for ${AH(1, a)}.`], [bare, `That is a distance. In how long?`]]), w:[LINE(rS(r, a, b), { gate:id })] }, o || {}));
  }
  /* the known line and the asked line */
  const side_ = R => { const f = R.H.f, A = fA(R), B = fB(R); return f ? { K:A, F:B, uF:R.w, uK:R.u } : { K:B, F:A, uF:R.u, uK:R.w }; };
  const colP = (R, L) => { const H = R.H, f = H.f, c = (id, k, v, w, hot) => f ? [id, k, v, w, 1, hot] : [id, v, k, w, 0, hot]; const o = [["", R.a, R.b]]; if(H.st != null) o.push(c("s1", H.st, H.fs, `÷ ${vs(H.d, 3)}`)); if(!(H.st != null && near0(H.st, H.kt))) o.push(c("ans", H.kt, H.ft, H.st != null ? `× ${vs(H.k, 3)}` : H.m >= 1 ? `× ${vs(H.m, 3)}` : `÷ ${vs(H.n, 3)}`, 1)); return tabW(R, o); };
  function slideTo(add, R, id, o){
    const H = R.H, { K } = side_(R), T = `<b>${o && o.T || K(H.kt)}</b>`, tb = H.f ? r6(H.ft) : H.kt, up = H.kt > H.k0; add(id || "sl", o && o.t || `${up ? "On" : "Back"} to ${plain0(o && o.T || K(H.kt))}`, "Drag the middle of the pair.", { hands:true, slide:{ from:R.b, to:tb, line:H.f }, dur:700, ask:{ q:`Slide the pair ${up ? "on" : "back"} to ${T}.`, keep:true, ms:700, ok:"go", opts:[["go", "Slide it for me"]], why:{ go:Yes(up ? `${H.f ? nw(A2(H.kt, R.u)) : K(H.kt)} is ${vs(H.m, 3)} times as far from 0 as ${K(H.k0)}.` : `${K(H.kt)} is ${partOf(H.n)} of the way from 0 to ${K(H.k0)}.`), lo:`That is less than ${K(H.kt)}. Slide it further from 0.`, hi:`That is more than ${K(H.kt)}. Slide it closer to 0.` } } });
  }
  const addBad = (S_, d) => `Try it on the zeros: it would say ${S_.F(d)} ${gW(d, S_.uF)} ${S_.K(d)}. 0 has to stay with 0.`;
  /* the steps that find the answer: how, ans — or sto, s1, ans */
  function goPath(add, R, o){
    const H = R.H, X = side_(R), { K, F, uF } = X, { k0, f0, kt, ft, st, fs, d, k, m } = H, D = r6(Math.abs(kt - k0)), up = kt > k0, KT = o.T || K(kt);
    if(st == null){
      const op = m >= 1 ? `× ${vs(m, 3)}` : `÷ ${vs(H.n, 3)}`, n = m >= 1 ? m : H.n;
      if(o.how !== false) add("how", "Above and below together", `From ${plain0(K(k0))} to ${plain0(KT)}.`, { ask:askD(`You need to get from ${K(k0)} to ${KT}. What can you do <b>above and below</b>?`, [[`${op} on both`, Yes(m >= 1 ? isInt(m) ? `${wN(m)} lots of the pair.` : `${vs(m)} lots of the pair.` : `${partOf(n)} of the pair.`)], [`${up ? "+" : "−"} ${vs(D, 2)} on both`, up ? addBad(X, D) : "Try it on the zeros. 0 has to stay with 0."], [`${op} on one, ${up ? "+" : "−"} ${vs(D, 2)} on the other`, "The pair has to stay together. Do the same above and below."]]) });
      add("ans", o.t || "What goes with it?", `${op} above and below.`, { ask:ansOne(o.q, F(ft), `${F(f0)} ${op}.`, ft, uF, [[F(r6(up ? f0 + D : f0 - D)), `That ${up ? "adds" : "takes away"} ${vs(D, 2)}. Use ${op} above and below.`, r6(up ? f0 + D : f0 - D)], [F(r6(f0 * (m >= 1 ? m + 1 : 1 / (n + 1)))), `Count again: ${K(k0)} ${op} = ${K(kt)}.`, r6(f0 * (m >= 1 ? m + 1 : 1 / (n + 1)))], [F(f0), `That goes with ${K(k0)}.`, f0], [F(r6(ft * 2)), `Then ${K(k0)} would go with ${F(r6(f0 * 2))}.`, r6(ft * 2)], [F(r6(m >= 1 ? f0 / m : f0 * n)), `That is the other way: ${m >= 1 ? "÷" : "×"} ${vs(n, 3)}. ${KT} is ${up ? "more" : "less"} than ${K(k0)}.`, r6(m >= 1 ? f0 / m : f0 * n)]]), w:o.w || [] }); return;
    }
    if(o.sto !== false) add("sto", "A stepping stone", `From ${plain0(K(k0))} to ${plain0(KT)}.`, { ask:Object.assign(askD(`${K(k0)} to ${KT} isn’t × a whole number. What works <b>above and below</b>?`, [[`${K(st)} first: ÷ ${vs(d, 3)}, then × ${vs(k, 3)}`, Yes(`${K(st)} fits into both ${K(k0)} and ${K(kt)}.`)], [`${K(r6(k0 * k))} first: × ${vs(k, 3)}, then ÷ ${vs(d, 3)}`, Yes(`that works too. We’ll go through ${K(st)}.`)], [`${up ? "Add" : "Take"} ${vs(D, 2)} ${up ? "to" : "from"} both`, up ? addBad(X, D) : "Try it on the zeros. 0 has to stay with 0."]]), { also:["b"], ms:900 }) });
    add("s1", plain0(K(st)), `÷ ${vs(d, 3)} above and below.`, { ask:ansOne(`What goes with <b>${K(st)}</b>?`, F(fs), `${F(f0)} ÷ ${vs(d, 3)}.`, fs, uF, [[F(r6(f0 - (k0 - st))), "That takes the same number from both. Divide both.", r6(f0 - (k0 - st))], [F(r6(f0 / k)), near0(d, k) ? "" : `That is ÷ ${vs(k, 3)}. ${K(k0)} ÷ ${vs(d, 3)} = ${K(st)}.`, near0(d, k) ? fs : r6(f0 / k)], [F(r6(fs * 10)), "Check the size: that is 10 times too much.", r6(fs * 10)], [F(r6(fs * 2)), `Then ${K(k0)} would go with ${F(r6(f0 * 2))}.`, r6(fs * 2)], [F(r6(f0 * d)), `That is × ${vs(d, 3)}. ${K(st)} is less than ${K(k0)}.`, r6(f0 * d)]]) });
    if(near0(st, kt)) return;
    add("ans", plain0(KT), `× ${vs(k, 3)} above and below.`, { ask:ansOne(o.q, F(ft), `${F(fs)} × ${vs(k, 3)}.`, ft, uF, [[F(r6(up ? f0 + D : f0 - D)), `That ${up ? "adds" : "takes away"} ${vs(D, 2)}. Use × and ÷ above and below.`, r6(up ? f0 + D : f0 - D)], [F(r6(fs * (k + 1))), `That is × ${vs(k + 1)}. ${K(st)} × ${vs(k, 3)} = ${K(kt)}.`, r6(fs * (k + 1))], [F(r6(f0 * k)), `That is ${F(f0)} × ${vs(k, 3)}. Start from the stepping stone, ${F(fs)}.`, r6(f0 * k)], [F(r6(ft * 10)), "Check the size: that is 10 times too much.", r6(ft * 10)], [F(f0), `That goes with ${K(k0)}.`, f0]]), w:o.w || [] });
  }

  /* ---------------- tab 2: distance, time and speed ---------------- */
  const WHO = { car:["A car travels", "it", "the car"], train:["A train travels", "it", "the train"], bike:["Zoe rides", "she", "Zoe"], own:["Someone travels", "they", "they"] };
  const tH = (q, R) => q.mn ? q.t > 60 ? hmH(q.t) : AH(q.t, "min") : AH(q.t, "h"), kmh = r => rS(r, "km", "h");
  function story2(q, R){ const w = WHO[q.c]; return q.f === "d" ? `${w[0]} at a steady ${kmh(q.r)} for ${tH(q, R)}.` : q.f === "t" ? `${w[0]} ${AH(R.d, "km")} at a steady ${kmh(q.r)}.` : `${w[0]} ${AH(R.d, "km")} in ${tH(q, R)}, at a steady speed.`; }
  const ask2 = (q, R) => { const w = WHO[q.c], do_ = q.c === "own" ? "do" : "does"; return q.f === "d" ? `How far ${do_} ${w[1]} go?` : q.f === "t" ? `How long does it take?` : `How fast ${q.c === "own" ? "are" : "is"} ${w[1]} going?`; };
  function stepsSdt(add, q, R, set){
    const { d, r, t } = R, f = q.f, T = tH(q, R), H = R.H, K1 = AH(1, "h"), over = q.mn && t > 60;
    if(set.what) add("find", "What are you looking for?", "Two of the three are given.", { ask:askD(`${story2(q, R)} What do you need to find?`, [["d", `A distance`, f === "d" ? Yes("you know the speed and the time.") : `You know the distance: ${AH(d, "km")}.`], ["t", "A time", f === "t" ? Yes("you know the distance and the speed.") : `You know the time: ${T}.`], ["s", "A speed", f === "s" ? Yes("you know the distance and the time.") : `You know the speed: ${kmh(r)}.`]].sort((x, y) => (y[0] === f) - (x[0] === f)).map(z => [z[1], z[2]])) });
    if(f !== "s") add("pair", "Where does a speed go?", "Kilometres go above the line, and time goes below it.", { ask:askD(`Where does <b>${kmh(r)}</b> go on the line?`, [[`${AH(r, "km")} with ${K1}`, Yes(`a speed is a <b>pair</b>: ${AH(r, "km")} for each ${K1}.`)], f === "d" ? [`${AH(r, "km")} with ${T}`, `Then the whole trip would be only ${AH(r, "km")}.`] : [`${AH(1, "km")} with ${AH(r, "h")}`, `That is ${AH(r, "h")} for each kilometre.`], [`${vs(r)} km, by itself`, `That is just a distance: ${AH(r, "km")} in how long?`]]) });
    else if(set.what) add("pair", "Where is the speed?", "Think about what km/h means.", { ask:askD("The speed in km/h is on this line too. Where?", [[`It is how many km go with ${K1}`, Yes("so slide the pair to 1 h.")], [`It is how many km go with ${T}`, "That is the distance."], [`It is how many h go with ${AH(1, "km")}`, "That is how long each kilometre takes."]]) });
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${f === "s" ? `${AH(d, "km")} goes with ${over ? `${T}, which is ${AH(t, "min")}` : T}.` : `${AH(r, "km")} goes with ${K1}${q.mn ? `, which is ${AH(60, "min")}` : ""}.`}<br>What goes with ${f === "t" ? AH(d, "km") : f === "d" ? over ? `${T}, or ${AH(t, "min")}` : T : q.mn ? `${K1}, or ${AH(60, "min")}` : K1}?`, w:[colP(R)] });
    if(easyL(q) && H.st == null) slideTo(add, R, "sl");
    goPath(add, R, { q:f === "s" ? `So how far ${q.c === "own" ? "do" : "does"} ${WHO[q.c][1]} go in <b>${q.mn ? AH(60, "min") : K1}</b>?` : ask2(q, R), t:f === "d" ? "The distance" : f === "t" ? "The time" : "What goes with 1 h?" });
    if(f === "t" && (!isInt(t) || over)){ const m = q.mn ? t : r6(t * 60), h = Math.floor(m / 60), x = r6(m - 60 * h), dec = r6(t - Math.floor(t)); add("hm", "Say it in hours and minutes", `1 h is 60 min.`, { ask:askD(q.mn ? `How long is ${AH(t, "min")}?` : `How long is ${AH(t, "h")}?`, q.mn ? [[hmH(m), Yes(`${vs(m)} = ${h * 60} + ${vs(x)}.`)], [nw(`${h}.${x}\u00a0h`), `An hour has 60 minutes, not 100. ${h}.${x} h isn’t ${h} h ${x} min.`], [hmH(m + 20 > 119 && h === 1 ? m - 20 : m + 20), `${h * 60} min is ${h} h. How many minutes are left?`]] : [[hmH(m), Yes(`${vs(dec)} of an hour is ${vs(x)} min.`)], [h ? nw(`${h}\u00a0h ${Math.round(dec * 100)}\u00a0min`) : AH(Math.round(dec * 100), "min"), `${vs(dec)} is ${partOf(r6(1 / dec))} of an hour, and an hour has 60 minutes.`], [h ? nw(`${h}\u00a0h ${Math.round(dec * 10)}\u00a0min`) : AH(Math.round(dec * 10), "min"), `${vs(dec)} of an hour is ${partOf(r6(1 / dec))} of 60 min.`]]), w:[LINE(`${q.mn ? AH(t, "min") : AH(t, "h")} = ${hmH(m)}`, { gate:"hm" })] }); }
    if(f === "s") writeStep(add, "wr", r, "km", "h");
    if(set.tem){ const w = WHO[q.c], tt = q.mn ? r6(t / 60) : t; if(f === "d" && !near0(tt, 1)){ const z = q.mn ? r6(r * t) : r6(r / t); add("bad", "What went wrong?", "Ask if the answer makes sense.", { ask:askD(q.mn ? `A student works out ${nw(`${vs(r)} × ${vs(t)} = ${vs(z)}`)}, and writes ${AH(z, "km")}. What went wrong?` : `A student works out ${nw(`${vs(r)} ÷ ${vs(t)} ${isInt(r6(z * 100)) ? "=" : "≈"} ${vs(z)}`)}, and writes ${isInt(r6(z * 100)) ? AH(z, "km") : A2H(z, "km")}. What went wrong?`, [q.mn ? [`${vs(r)} km is for an hour, not for a minute`, Yes(`in ${AH(1, "min")} ${w[1]} doesn’t go ${AH(r, "km")}.`)] : [tt > 1 ? `${T} is more than ${K1}, so it must be more than ${AH(r, "km")}` : `They divided by ${vs(t)}, but ${T} is half an hour`, Yes(tt > 1 ? "look at which side of the pair the mark is on." : `half an hour goes with half of ${AH(r, "km")}.`)], ["They wrote the wrong unit", "It should be km. The number is the problem."], ["Nothing. That is right", `Check it on the line: ${AH(r, "km")} goes with ${K1}.`]]) }); }
      if(f === "t"){ const z = r6(d * r); add("bad", "What went wrong?", "Ask if the answer makes sense.", { ask:askD(`A student works out ${nw(`${vs(d)} × ${vs(r)} = ${vs(z)}`)}, and writes ${AH(z, "h")}. What went wrong?`, [[`They need how many lots of ${AH(r, "km")} fit in ${AH(d, "km")}`, Yes(`each lot takes ${K1}.`)], ["They multiplied wrongly", "The multiplying is right. But is that what the question needs?"], ["Nothing. That is right", z > 48 ? `${AH(z, "h")} is more than ${vs(Math.floor((z - .01) / 24))} days.` : `${AH(z, "h")} is far too long for ${AH(d, "km")}.`]]) }); }
      if(f === "s" && !q.mn){ const z = r6(t / d); add("bad", "What went wrong?", "Ask what the number means.", { ask:askD(`A student works out ${nw(`${vs(t)} ÷ ${vs(d)} ${isInt(r6(z * 1e4)) ? "=" : "≈"} ${vs(z, 4)}`)}, and writes ${nw(`${vs(z, 4)} km/h`)}. What went wrong?`, [["That is how many hours for each km", Yes("km/h is how many km for each hour.")], ["They divided wrongly", "The dividing is right. It answers a different question."], ["Nothing. That is right", `At that speed ${w[2]} would hardly move.`]]) }); } }
    add("live", "Explore", "Change two of them. The line finds the third.", liveD());
  }
  function stepsBack(add, q, R, set){
    const { t1, t2, T, DD, av, mid } = R, D = q.D, a = q.a, b = q.b, w = WHO[q.c], km = v => AH(v, "km"), h = v => AH(v, "h"), slow = a < b ? a : b, tS_ = a < b ? t1 : t2, tF = a < b ? t2 : t1;
    add("pre", "What do you think?", "Decide first. We’ll check it at the end.", { ask:holdA(`There at ${kmh(a)}, and back at ${kmh(b)}. What is the average speed for the <b>whole trip</b>?`, [["lo", `Less than ${kmh(mid)}`], ["mid", `Exactly ${kmh(mid)}`], ["hi", `More than ${kmh(mid)}`]]) });
    add("t1", "On the way there", `${plain0(kmh(a))} is ${plain0(km(a))} with 1 h.`, { ask:ansOne(`How long does it take to go ${km(D)} at ${kmh(a)}?`, h(t1), `${vs(t1)} lots of ${km(a)} make ${km(D)}.`, t1, "h", [[h(t2), `That is for ${kmh(b)}.`, t2], [h(t1 + 1), `${h(t1 + 1)} would take ${w[1] === "she" ? "her" : "it"} ${km(a * (t1 + 1))}.`, t1 + 1], [h(r6(t1 * 2)), `That would be ${km(2 * D)}.`, r6(t1 * 2)], [h(t1 + 2), `That would be ${km(a * (t1 + 2))}.`, t1 + 2]]), w:[LINE(`There: ${km(D)} in ${h(t1)}`, { gate:"t1" })] });
    add("t2", "On the way back", `${plain0(kmh(b))} is ${plain0(km(b))} with 1 h.`, { ask:ansOne(`And ${km(D)} back at ${kmh(b)}?`, h(t2), `${vs(t2)} lots of ${km(b)} make ${km(D)}.`, t2, "h", [[h(t1), `That was at ${kmh(a)}.`, t1], [h(t2 + 1), `That would be ${km(b * (t2 + 1))}.`, t2 + 1], [h(r6(t2 * 2)), `That would be ${km(2 * D)}.`, r6(t2 * 2)], [h(t2 + 2), `That would be ${km(b * (t2 + 2))}.`, t2 + 2]]), w:[LINE(`Back: ${km(D)} in ${h(t2)}`, { gate:"t2" })] });
    add("tot", "The whole trip", "All the km, and all the hours.", { ask:askD("So what pair is the <b>whole trip</b>?", [[`${km(DD)} in ${h(T)}`, Yes(`${vs(D)} + ${vs(D)} = ${vs(DD)}, and ${vs(t1)} + ${vs(t2)} = ${vs(T)}.`)], [`${km(D)} in ${h(T)}`, "There and back is twice the distance."], [`${km(DD)} in ${h(r6(T / 2))}`, `The two times together are ${h(T)}.`]]), w:[LINE(`Whole trip: ${km(DD)} in ${h(T)}`, { gate:"tot" })] });
    add("ans", "What goes with 1 h?", `÷ ${vs(T)} above and below.`, { tipNow:() => `÷ ${vs(T)} above and below.${verdict("pre", { lo:`less than ${vs(mid)}`, mid:`exactly ${vs(mid)}`, hi:`more than ${vs(mid)}` }, "lo")}`, back:calledBack("pre", { lo:`less than ${vs(mid)}`, mid:`exactly ${vs(mid)}`, hi:`more than ${vs(mid)}` }, "lo"), ask:ansOne("So what is the average speed for the whole trip?", kmh(av), `${km(DD)} ÷ ${vs(T)} = ${km(av)} for each ${h(1)}.`, av, "km", [[kmh(mid), `That is halfway between ${vs(a)} and ${vs(b)}. Use the whole distance and the whole time.`, mid], [kmh(r6(D / T)), `That uses only ${km(D)}. ${cap(w[1])} went there and back.`, r6(D / T)], [kmh(a + b), "That adds the speeds.", a + b]]), w:[LINE(`Average speed: ${kmh(av)}`, { gate:"ans" })] });
    add("why", `Why isn’t it ${plain0(kmh(mid))}?`, "Look at the two times.", { ask:askD(`Why is it less than ${kmh(mid)}?`, [[`More of the time is at ${kmh(slow)}`, Yes(`${h(tS_)} at the slower speed, and only ${h(tF)} at the faster one.`)], [`More of the distance is at ${kmh(slow)}`, `It is ${km(D)} each way.`], ["The average has to be a whole number", isInt(av) && isInt(mid) ? `${vs(mid)} is a whole number too.` : "It doesn’t have to be."]]) });
    add("live", "Explore", "Change two of them. The line finds the third.", liveD());
  }

  /* ---------------- tab 3: rates around us ---------------- */
  const A1w = (n, u) => `1\u00a0${u}`;
  function stepsSay(add, q, R, set){
    const Z = R.Z, A = fA(R), B = fB(R), C = R.C, T0 = Z.T[0], TT = nw(A1w(1, T0[1])), rt = r6(R.r * R.t), inS = T0[1] === R.w ? "" : ` (${B(R.t)})`;
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${A(q.a)} ${gW(q.a, R.u)} ${B(q.b)}.`, w:[colP(R)] });
    add("use", "Which 1 is useful?", "Every one of them would be true.", { ask:askD(`Which <b>1</b> do people use for ${Z.w}?`, [[TT, Yes(`it is given in ${Z.per}.`)]].concat(Z.T.slice(1).map(z => { const v = R.r * z[0]; return [nw(A1w(1, z[1])), `In 1 ${z[1]} that is ${A2H(v, R.u)}${v < 1 && R.u !== "$" ? ", which is hard to picture" : v > 2500 ? ", which is a very big number" : ""}. It is true, but people don’t say it that way.`]; }))) });
    slideTo(add, R, "sl", { T:TT + inS });
    goPath(add, R, { T:TT + inS, how:q.a === 1 ? false : true, q:`So what goes with <b>${TT}</b>?`, t:`What goes with ${plain0(TT)}?` });
    add("wr", "Say it", "“Per” means for each one.", { ask:askD("How do you say it?", [[nw(`${R.u === "$" ? A_(rt, "$") : vs(rt, 3)} ${Z.per.replace(/^dollars /, "")}`), Yes(`${A(rt)} for each ${TT}.`)], [nw(`${R.u === "$" ? A_(q.a, "$") : vs(q.a, 3)} ${Z.per.replace(/^dollars /, "")}`), `${A(q.a)} was for ${B(q.b)}, not ${TT}.`], [A(rt), "In how long? A rate needs both units."]]), w:[LINE(`${R.u === "$" ? A_(rt, "$") : vs(rt, 3)} ${Z.per.replace(/^dollars /, "")}`, { gate:"wr" })] });
    add("live", "Explore", "Drag the pair along the line.", liveD());
  }
  /* 18 beats go with 15 s, 8 L goes with 100 km */
  const gW = (v, u) => cntR(u) && v !== 1 ? "go with" : "goes with", coV = u => cntR(u) ? "cost" : "costs";
  const PER1 = { fuel:(v, a) => `${v} is hard to picture. ${a} for ${AH(100, "km")} is easier.`, food:v => `${v} would be right too. Labels use ${AH(100, "g")} for every food, so it is easy to compare two of them.`, sugar:(v, a) => `${v} is hard to picture. Labels use ${AH(100, "mL")}, and ${a} is easier.` };
  function stepsPath(add, q, R, set){
    const A = fA(R), B = fB(R), C = R.C, H = R.H, { K, F } = side_(R);
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${A(q.a)} ${gW(q.a, R.u)} ${B(q.b)}.<br>What goes with ${K(H.kt)}?`, w:[colP(R)] });
    goPath(add, R, { q:q.f ? C.qb(A(q.t)) : C.qa(B(q.t)), t:plain0(K(H.kt)) });
    if(set.what && q.per && PER1[q.c]){ const v = r6(q.a / 100), z = smU(v, R.u); add("per1", `What about 1 ${R.w}?`, `Why is it given for 100 ${R.w}?`, { ask:Object.assign(askV(`And how much goes with just <b>${B(1)}</b>?`, [A(v), Yes(PER1[q.c](A(v), A(q.a)))], v, [[A(r6(v * 10)), "That goes with " + plain0(B(10)) + ".", r6(v * 10)], [A(r6(100 / q.a)), `That divides the wrong way: ${nw(`100 ÷ ${vs(q.a)}`)}.`, r6(Math.round(100 / q.a * 100) / 100)], [A(r6(v / 10)), `Then ${B(100)} would go with ${A(r6(v * 10))}.`, r6(v / 10)]]), { ms:1100 }), w:[LINE(`${A(v)} for each ${B(1)}`, { gate:"per1" })] }); }
    if(set.tem){ const d = r6(H.kt - H.k0), g = r6(H.f0 + d); if(g > 0 && !near0(g, H.ft) && okA(g, side_(R).uF)) add("bad", "What went wrong?", "Try it on the zeros.", { ask:askD(`A student says ${nw(`${vs(H.k0, 2)} ${d > 0 ? "+" : "−"} ${vs(Math.abs(d), 2)} = ${vs(H.kt, 2)}`)}, so ${nw(`${vs(H.f0, 2)} ${d > 0 ? "+" : "−"} ${vs(Math.abs(d), 2)} = ${vs(g, 2)}`)}. What went wrong?`, [[`${d > 0 ? "Adding" : "Taking away"} the same number breaks the pair`, Yes("0 has to stay with 0. Use × or ÷ above and below.")], [d > 0 ? "They added wrongly" : "They subtracted wrongly", "The working is right. The idea isn’t."], ["Nothing. That is right", `${K(H.kt)} is ${ratH(rat(H.kt, H.k0))} times ${K(H.k0)}, so ${F(H.f0)} needs the same ×.`]]) }); }
    add("live", "Explore", "Drag the pair along the line.", liveD());
  }
  const unk = u => u === "$" ? "dollars" : unW(u, 2);
  function stepsWhich(add, q, R, set){
    const C = R.C, H = R.H, { K, F, uK, uF } = side_(R), A = fA(R), B = fB(R), Q = q.z ? C.qb(A(q.x)) : C.qa(B(q.x)), o1 = r6(1 / H.fs);
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${A(q.a)} ${gW(q.a, R.u)} ${B(q.b)}.<br>${Q}`, w:[colP(R)] });
    add("use", "Which 1 helps?", "What do you know, and what do you want?", { ask:askD(`${Q} Which <b>1</b> would you find first?`, [[`What goes with ${K(1)}`, Yes(`then multiply by ${vs(q.x)}, because you know how many ${unk(uK)}.`)], [`What goes with ${F(1)}`, `That is ${A2H(o1, uK)}. You could divide by it, but you know how many ${unk(uK)}, not how many ${unk(uF)}.`], ["Neither: use the pair as it is", `There is no mark at ${K(H.kt)} yet, and it isn’t a whole number of times ${K(H.k0)}. Go through 1.`]]) });
    /* back to 1 on the line that is known */
    const X0 = R.H; { const s = Object.assign({}, X0, { kt:1, ft:X0.fs, m:r6(1 / X0.k0), n:X0.k0 }), R1 = Object.assign({}, R, { H:s }); slideTo(add, R1, "sl"); }
    goPath(add, R, { sto:false, q:Q, t:plain0(K(q.x)) });
    if(set.what) add("flip", "The other 1", `${plain0(F(1))} goes with ${plain0(A2H(o1, uK))}.`, { ask:askD(`${F(1)} goes with ${A2H(o1, uK)}. When would <b>that</b> be the useful one?`, [[`When you know how many ${unk(uF)}`, Yes(`multiply it by ${A2H(o1, uK)}.`)], [`When you know how many ${unk(uK)}`, `Then you use ${F(H.fs)} for each ${K(1)}, as we did here.`], ["Never: there is only one unit rate", "There are two, one for each amount."]]) });
    add("live", "Explore", "Drag the pair along the line.", liveD());
  }
  function stepsChain(add, q, R, set){
    const C = R.C, U = R.U, [a, b, d, x] = [q.a, q.b, q.d, q.x], X = v => A2H(v, U[0]), Y = v => A2H(v, U[1]), Z = v => A2H(v, U[2]), { y, zz, m, y1, z1 } = R, un = i => unk(U[i]), Un = [cap(un(0)), cap(un(1)), cap(un(2))];
    add("lnk", "Two rates", "Look for an amount that is in both.", { ask:askD(`${C.s(X(a), Y(b), Z(d))} Which amount is in <b>both</b> rates?`, [[Un[1], Yes(`so ${un(1)} are the link. Both rates can share one line.`)], [Un[0], `${Un[0]} are only in the first one.`], [Un[2], `${Un[2]} are only in the second one.`]]) });
    add("line", "One line for both", "The zeros all go together.", { dur:1300, say:`${X(a)} goes with ${Y(b)}, and ${Y(1)} goes with ${Z(d)}.<br>${C.q(X(x))}`, w:[{ tab:true, h:() => { const f = told("y"), g = told("z"); return tabR([Un[0], Un[1], Un[2]].slice(0, 2), [[vs(a, 3), vs(b, 3), ""]].concat(S.step >= IDX.y ? [[vs(x, 3), f ? vs(y, 3) : null, f ? `× ${vs(m, 3)}` : "", f]] : [])); } }] });
    add("y", `First: the ${un(1)}`, `× ${vs(m, 3)} above and below.`, { ask:ansOne(`How many ${un(1)} for ${X(x)}?`, Y(y), `${X(a)} × ${vs(m, 3)} = ${X(x)}, and ${Y(b)} × ${vs(m, 3)} = ${Y(y)}.`, y, U[1], [[Y(r6(b + (x - a))), `That adds ${vs(x - a)} to both.`, r6(b + (x - a))], [Y(r6(y * 2)), `That is for ${X(2 * x)}.`, r6(y * 2)], [Y(b), `That is for ${X(a)}.`, b], [Y(r6(y / 2)), `That is for ${X(r6(x / 2))}.`, r6(y / 2)]]), w:[LINE(`${X(x)} → ${Y(y)}`, { gate:"y" })] });
    add("z", `Then: the ${un(2)}`, `Each ${plain0(Y(1))} goes with ${plain0(Z(d))}.`, { ask:ansOne(C.q(X(x)), Z(zz), `${vs(y, 3)} × ${Z(d)}.`, zz, U[2], [[Z(r6(x * d)), `That multiplies the ${un(0)}. ${Z(d)} is for each ${unW(U[1], 1) || U[1]}.`, r6(x * d)], [Z(d), `That is for ${Y(1)}.`, d], [Z(r6(y + d)), `That adds. There are ${Y(y)}, and each one is ${Z(d)}.`, r6(y + d)], [Z(z1), `That is for ${X(a)}.`, z1], [Z(r6(zz / 2)), `That is for ${Y(r6(y / 2))}.`, r6(zz / 2)]]), w:[LINE(`${vs(y, 3)} × ${Z(d)} = ${Z(zz)}`, { gate:"z" })] });
    if(set.what) add("x1", "Leave out the middle", `What goes with ${plain0(X(a))}, under the line?`, { ask:ansOne(`Go straight from above the line to below it. What goes with <b>${X(a)}</b>?`, Z(z1), `${vs(b, 3)} × ${Z(d)}. The ${un(1)} have done their job.`, z1, U[2], [[Z(d), `That goes with ${Y(1)}.`, d], [Z(zz), `That goes with ${X(x)}.`, zz], [Z(r6(a * d)), `${Z(d)} is for each ${unW(U[1], 1)}, not for each ${unW(U[0], 1)}.`, r6(a * d)], [Z(r6(z1 * 2)), `That goes with ${X(2 * a)}.`, r6(z1 * 2)]]), w:[LINE(`New rate: ${Z(z1)} for ${X(a)}`, { gate:"x1" })] });
    add("live", "Explore", "Drag the marker along the line.", liveD());
  }

  /* ---------------- tab 4: is it a rate? ---------------- */
  const pr4 = (a, b, p) => `${AH(b, p.b[1])} and ${AH(a, p.a[1])}`, bad4 = p => r6(p.a[0] * 2);
  const say4 = p => { const [a, ua] = p.a, [b, ub] = p.b, B2 = AH(2 * b, ub), A1 = AH(a, ua), A2_ = AH(p.a2, ua); return p.k === "rate" ? `${AH(b, ub)} with ${A1}, and ${B2} with ${A2_}.<br>Both doubled, so the second pair <b>lines up</b>. It is a rate.` : p.k === "same" ? `${B2} still ${cntR(ub) ? "go" : "goes"} with ${A2_}.<br>Only one of them doubled, so the second pair <b>leans</b>.` : p.k === "inv" ? `${B2} ${cntR(ub) ? "go" : "goes"} with only ${A2_}.<br>One doubled and the other halved, so the pairs <b>cross</b>.` : p.k === "fee" ? `${B2} ${coV(ub)} ${A2_}, not ${AH(bad4(p), ua)}.<br>The second pair <b>leans</b>.` : `${B2} ${cntR(ub) ? "go" : "goes"} with about ${A2_}, not ${AH(bad4(p), ua)}.<br>The second pair <b>leans</b>.`; };
  function stepsDbl(add, q, R, set){
    const nth = ["First story", "Second story", "Third story"], ids = R.P.map((_, i) => "pc" + i);
    R.P.forEach((p, i) => { const right = p.k === "rate" ? "stack" : "line"; add("pt" + i, nth[i], "Drag the card to one side.", { si:i, hands:true, put:right, dur:900, ask:{ q:`${p.x}<br><b>${p.dq}</b>`, ms:700, keep:true, ok:right, opts:[["stack", "Yes, it doubles"], ["line", "No, it doesn’t"]], why:right === "stack" ? { stack:Yes(p.why), line:"Is there anything to pay first, or anything that would change? Try again." } : { line:Yes(p.why), stack:`Think about what really happens with ${plain0(AH(2 * p.b[0], p.b[1]))}. Try again.` } }, w:i ? [] : [listW(R, ids, p => p.k === "rate" ? [0, p.s] : [1, p.s], ["It doubles: a rate", "It doesn’t"])] });
      add("pc" + i, p.k === "rate" ? "It lines up" : p.k === "inv" ? "They cross" : "It leans", `${plain0(AH(p.b[0], p.b[1]))}, and then twice as ${cntR(p.b[1]) ? "many" : "much"}.`, { si:i, dur:1400, say:say4(p) }); });
    const f = R.P.find(p => p.k !== "rate"); add("tell", "How can you tell?", "Think about all three stories.", { ask:askD("How can you tell if two amounts make a rate?", [["Double one, and the other one doubles too", Yes("in a rate, twice as much goes with twice as much, three times as much with three times as much, and so on.")], ["When one gets bigger, so does the other", "That isn’t enough. Something can get bigger without doubling."], ["The story has two different units", `So did “${f.s}”, and it wasn’t a rate.`]]) });
    add("live", "Explore", "Make the price with something to pay first, or with nothing.", liveD());
  }
  const doC = u => cntR(u) ? "do" : "does", lotsN = m => m === 2 ? "twice" : m === 3 ? "3 times" : `${m} times`;
  function stepsFee(add, q, R, set){
    const { F, r, n, m } = q, Z = R.Z, u = R.w, c1 = R.c1, x = R.x, cx = R.cx, $ = v => AH(v, "$"), N = v => AH(v, u), bad = r6(c1 * m), one = unW(u, 1), W = { dbl:plain0($(bad)), ok:plain0($(cx)), no:plain0($(r6(r * x))) };
    add("pre", "What do you think?", "Decide first. We’ll check it soon.", { ask:holdA(`${N(n)} ${coV(u)} ${$(c1)}. What about ${lotsN(m)} as ${cntR(u) ? "many" : "much"}, <b>${N(x)}</b>?`, shufBy(q, [["dbl", $(bad)], ["ok", $(cx)], ["no", $(r6(r * x))]], "pre")) });
    add("z0", `What about ${plain0(N(0))}?`, "Start at the beginning.", { ask:ansOne(`What do you pay for <b>${nw(`0 ${u === "h" ? "h" : u}`)}</b>?`, $(F), low1(Z.z), F, "$", [[nw("$0"), `You still pay ${$(F)} ${Z.f}.`, 0.001], [$(r), `That is for each ${one}. This is ${Z.f}.`, r], [$(r6(F + r)), `That is for ${N(1)}.`, r6(F + r)]].map(z => z[2] === 0.001 ? [z[0], z[1], .01] : z)), w:[{ tab:true, h:() => tabR([`Cost ($)`, cap(cntR(u) ? u : `${R.n[1]} (${u})`)], [[told("z0") ? vs(F) : null, 0, ""], [vs(c1), vs(n), ""]].concat(S.step >= IDX.ans ? [[told("ans") ? vs(cx) : null, vs(x), "", told("ans")]] : [])) }] });
    add("sl", "Slide the money", `Put ${plain0($(F))} above 0.`, { hands:true, slide:{ from:0, to:F, fee:1 }, dur:700, ask:{ q:`Slide the money back until <b>${$(F)}</b> is above ${nw("0.")}`, keep:true, ms:700, ok:"go", opts:[["go", "Slide it for me"]], why:{ go:Yes(`now ${$(F)} goes with 0, and the two zeros <b>aren’t together</b>.`), lo:`That is less than ${$(F)}. Slide it further.`, hi:`That is more than ${$(F)}. Slide it back a little.` } } });
    add("ans", `So what ${doC(u)} ${plain0(N(x))} cost?`, `Pay ${plain0($(F))} first, and then ${plain0($(r))} each time.`, { tipNow:() => `Pay ${plain0($(F))} first, and then ${plain0($(r))} each time.${verdict("pre", W, "ok")}`, back:calledBack("pre", W, "ok"), ask:ansOne(`What ${doC(u)} <b>${N(x)}</b> cost?`, $(cx), `${nw(`${vs(x)} × ${A_(r, "$")} = ${A_(r6(r * x), "$")}`)}, and the ${$(F)} ${Z.f}.`, cx, "$", [[$(bad), `That is ${lotsN(m)} ${$(c1)}, so it pays the ${$(F)} ${lotsN(m)}.`, bad], [$(r6(r * x)), `That leaves out the ${$(F)} ${Z.f}.`, r6(r * x)], [$(r6((F + r) * x)), `That pays the ${$(F)} every time.`, r6((F + r) * x)]]), w:[LINE(`${A_(F, "$")} + ${vs(x)} × ${A_(r, "$")} = ${A_(cx, "$")}`, { gate:"ans" })] });
    if(set.what && !near0(r6(r * n), F)) add("prt", `Which part ${m === 2 ? "doubles" : "is 3 times as much"}?`, `${plain0($(c1))} is ${plain0($(F))} and ${plain0($(r6(r * n)))}.`, { ask:askD(`${$(c1)} is really two parts: ${$(F)} ${Z.f}, and ${$(r6(r * n))} for the ${unk(u)}. Which part ${m === 2 ? "doubles" : "becomes 3 times as much"}?`, [[`The ${$(r6(r * n))}`, Yes(`${$(r6(r * n))} becomes ${$(r6(r * x))}. That part is a rate: ${$(r)} per ${one}.`)], [`The ${$(F)}`, `You pay that once, however many ${unk(u)} there are.`], ["Both parts", `Then it would be ${$(bad)}.`]]) });
    add("live", "Explore", "Change the price. When does doubling work?", liveD());
  }
  function stepsTwo(add, q, R, set){
    const { F, r, n, n2 } = q, Z = R.Z, u = R.w, c1 = R.c1, c2 = R.c2, x = R.x, cx = R.cx, $ = v => AH(v, "$"), N = v => AH(v, u), one = unW(u, 1), dn = n2 - n, dc = r6(c2 - c1), e = v => isInt(r6(v * 100)) ? "=" : "≈", m2 = v => nw(money(Math.round(v * 100) / 100));
    add("rt", "Is it just a rate?", `Find the cost for each ${one}, both times.`, { ask:askD(`${N(n)} ${coV(u)} ${$(c1)}, and ${N(n2)} ${coV(u)} ${$(c2)}. Is there one price for each ${one}?`, [[`No: ${m2(c1 / n)}, and then ${m2(c2 / n2)}`, Yes(`${nw(`${A_(c1, "$")} ÷ ${n} ${e(c1 / n)} ${money(Math.round(c1 / n * 100) / 100)}`)}, and ${nw(`${A_(c2, "$")} ÷ ${n2} ${e(c2 / n2)} ${money(Math.round(c2 / n2 * 100) / 100)}`)}. There must be something else to pay.`)], [`Yes: ${cntR(u) ? "more" : "more"} costs more`, "It does cost more. But is it the same price for each one? Divide."], [`Yes: ${m2(c1 / n)} each time`, `Check the second one: ${nw(`${A_(c2, "$")} ÷ ${n2}`)}.`]]), w:[{ tab:true, h:() => tabR([`Cost ($)`, cap(cntR(u) ? u : `${R.n[1]} (${u})`)], (S.step >= IDX.st ? [[told("st") ? vs(F) : null, 0, "", told("st")]] : []).concat([[vs(c1), vs(n), ""], [vs(c2), vs(n2), ""]], S.step >= IDX.ans ? [[told("ans") ? vs(cx) : null, vs(x), "", told("ans")]] : [])) }] });
    add("dif", "What changed?", `From ${plain0(N(n))} to ${plain0(N(n2))}.`, { ask:ansOne(`${cntR(u) ? nw(`${dn} more ${u}`) : `${N(dn)} more`} cost${cntR(u) ? "" : "s"} ${$(dc)} more. So what does each extra ${one} cost?`, $(r), `${nw(`${A_(dc, "$")} ÷ ${dn} = ${A_(r, "$")}`)}.`, r, "$", [[$(dc), `That is for ${cntR(u) ? nw(`${dn} more ${u}`) : `${N(dn)} more`}.`, dc], [$(r6(dc * dn)), `That multiplies. Share the ${$(dc)} between ${N(dn)}.`, r6(dc * dn)], [$(r + 1), `${dn} × ${$(r + 1)} is ${$(r6(dn * (r + 1)))}.`, r + 1], [$(r6(r * 2)), `${dn} × ${$(r6(r * 2))} is ${$(r6(dn * r * 2))}.`, r6(r * 2)]]), w:[LINE(`${A_(dc, "$")} ÷ ${dn} = ${A_(r, "$")} for each ${one}`, { gate:"dif" })] });
    add("st", "What else do you pay?", `Go back from ${plain0(N(n))} to 0.`, { ask:ansOne(`${N(n)} at ${$(r)} each would be ${$(r6(n * r))}. But ${cntR(u) ? "they cost" : "it costs"} ${$(c1)}. So what do you pay for <b>${nw(`0 ${u}`)}</b>?`, $(F), `${nw(`${A_(c1, "$")} − ${A_(r6(n * r), "$")} = ${A_(F, "$")}`)}. ${Z.z}`, F, "$", [[nw("$0"), `Then ${N(n)} would cost only ${$(r6(n * r))}.`, .01], [$(r), `That is for each ${one}.`, r], [$(r6(n * r)), `That is the part for ${N(n)}.`, r6(n * r)]]), w:[LINE(`${A_(F, "$")} first`, { gate:"st" })] });
    add("ans", `So what ${doC(u)} ${plain0(N(x))} cost?`, `Pay ${plain0($(F))} first, and then ${plain0($(r))} each time.`, { ask:ansOne(`What ${doC(u)} <b>${N(x)}</b> cost?`, $(cx), `${nw(`${vs(x)} × ${A_(r, "$")} = ${A_(r6(r * x), "$")}`)}, and ${$(F)} first.`, cx, "$", [[$(r6(r * x)), `That leaves out the ${$(F)}.`, r6(r * x)], [$(r6(c2 + c1)), `That adds the first two costs, so it pays the ${$(F)} twice.`, r6(c2 + c1)], [$(r6((F + r) * x)), `That pays the ${$(F)} every time.`, r6((F + r) * x)]]), w:[LINE(`${A_(F, "$")} + ${vs(x)} × ${A_(r, "$")} = ${A_(cx, "$")}`, { gate:"ans" })] });
    add("live", "Explore", "Change the price. When does doubling work?", liveD());
  }

  /* ---------------- tab 5: stand it up ---------------- */
  const VW = "the graph";
  function stepsTrip(add, q, R, set){
    const P = q.P, D = R.D, n = P.length, w = nm5[q.c] || ["Your own trip", "Someone", "they"], km = v => AH(v, "km"), h = v => AH(v, "h"), stop = P.findIndex(z => z[0] === 0), it = w[2], home = !!q.home, ord = ["first", "second", "third"], sp = i => rS(Math.abs(P[i][0]), "km", "h"), D0 = D.slice(1), mv = P.map((z, i) => i).filter(i => P[i][0] !== 0), fast = mv.reduce((a, i) => Math.abs(P[i][0]) > Math.abs(P[a][0]) ? i : a, mv[0]), V = V5[q.c] || V5.car, single = n === 1, frm = home || n > 1 && P.some(z => z[0] < 0) ? " from home" : "";
    const rows = single ? ticks0(1, D[1][0], 1).map(x => [x, r6(P[0][0] * x)]).concat(isInt(D[1][0]) ? [] : [D[1]]) : D0; R.rows = rows;
    const pairs = rows.map(z => `${km(z[1])} at ${h(z[0])}`);
    add("line", "Pairs on one line", "The zeros go together.", { dur:1300, say:single ? `${w[1]} ${q.c === "bike" ? "rides" : "goes"} at a steady ${sp(0)}.<br>So it is ${listAnd(rows.map(z => `${km(z[1])} at ${h(z[0])}`))}.` : `How far${frm}, and when: ${listAnd(pairs)}.<br>${home ? "The pairs <b>cross</b>, so this is hard to read." : "They don’t all line up, because the speed changes."}`, w:[{ tab:true, h:() => tabR([`Distance (km)`, "Time (h)"], [[0, 0, ""]].concat(rows.map(z => [vs(z[1], 2), vs(z[0], 2), ""]))) }] });
    const PW = stop >= 0 ? { flat:"flat", down:"going down", gap:"a gap" } : single ? { line:"a straight line", curve:"a curve", flat:"a flat line" } : { a:"the first part", b:"the second part", s:"the same" }, pv = stop >= 0 ? "flat" : single ? "line" : Math.abs(P[0][0]) === Math.abs(P[1][0]) ? "s" : Math.abs(P[0][0]) > Math.abs(P[1][0]) ? "a" : "b";
    if(set.what) add("pred", "What will it look like?", "Next, the kilometres stand up, and each pair becomes a point.", { ask:holdA(stop >= 0 ? "What will the <b>stop</b> look like on the graph?" : single ? "What will the points make?" : "Which part will be <b>steeper</b>?", stop >= 0 ? [["flat", "A flat line"], ["down", "A line that goes down"], ["gap", "A gap in the line"]] : single ? [["line", "A straight line"], ["curve", "A curve"], ["flat", "A flat line"]] : [["a", "The first part"], ["b", "The second part"], ["s", "They will be the same"]]) });
    add("up", "Stand it up", "Take hold of the end of the line, and swing the kilometres up.", { hands:true, slide:{ from:0, to:1, up:1 }, dur:700, ask:{ q:"Swing the <b>kilometres</b> up until they stand on their zero.", keep:true, ms:700, ok:"go", opts:[["go", "Stand it up for me"]], why:{ go:Yes("every pair is a <b>point</b> now: across to its time, and up to its distance."), lo:"Not quite. Swing it all the way up.", hi:"Not quite." } } });
    add("join", "Join the points", "The graph is every pair, not just the marked ones.", { tipNow:() => `The graph is every pair, not just the marked ones.${set.what ? verdict("pred", PW, pv) : ""}`, back:set.what ? calledBack("pred", PW, pv) : null, dur:1600, lin:true, say:single ? `A steady speed makes a <b>straight line</b> from 0.` : stop >= 0 ? `${cap(it)} ${it === "they" ? "stop" : "stops"}, but time goes on. So the line is <b>flat</b>.` : `Each part is straight, because each speed is steady.` });
    const spd = i => { const [v, hr] = P[i], a = D[i], b = D[i + 1], dd = r6(Math.abs(b[1] - a[1])), sv = Math.abs(v), nm = single ? "" : `${ord[i]} part`, id = "sp" + i; add(id, single ? "How fast?" : `How fast is the ${nm}?`, hr === 1 ? "It takes 1 h." : `${plain0(km(dd))} in ${plain0(h(hr))}. What goes with 1 h?`, { ask:ansOne(`${single ? "The graph" : cap(`the ${nm}`)} goes ${v < 0 ? "down" : "up"} ${km(dd)} in ${h(hr)}. How fast is that?`, sp(i), hr === 1 ? `${km(dd)} in ${h(1)}.` : `${nw(`${vs(dd)} ÷ ${vs(hr)} = ${vs(sv)}`)}, so ${km(sv)} for each ${h(1)}.`, sv, "km", [hr === 1 ? null : [rS(dd, "km", "h"), `That is ${km(dd)} in ${h(hr)}, not in ${h(1)}.`, dd], b[1] > 0 && !near0(b[1], dd) ? [rS(b[1], "km", "h"), `${km(b[1])} is how far from the start. This part is ${km(dd)}.`, b[1]] : null, [rS(r6(sv / 2), "km", "h"), `Then it would be only ${km(r6(dd / 2))} in ${h(hr)}.`, r6(sv / 2)], [rS(r6(sv + 10), "km", "h"), `Then it would be ${km(r6((sv + 10) * hr))} in ${h(hr)}.`, r6(sv + 10)], [rS(r6(sv * 2), "km", "h"), `Then it would be ${km(r6(sv * 2 * hr))} in ${h(hr)}.`, r6(sv * 2)]].filter(Boolean)), w:[LINE(`${single ? "Speed" : cap(nm)}: ${sp(i)}`, { gate:id })] }); };
    if(single){
      spd(0);
      if(set.what) add("read", "Read the graph", "Find the time, go up to the line, and across.", { ask:ansOne(`How far has ${it} gone after <b>${h(1.5)}</b>?`, km(r6(P[0][0] * 1.5)), `halfway between ${km(P[0][0])} and ${km(2 * P[0][0])}.`, r6(P[0][0] * 1.5), "km", [[km(P[0][0]), `That is at ${h(1)}.`, P[0][0]], [km(r6(P[0][0] * 2)), `That is at ${h(2)}.`, r6(P[0][0] * 2)], [km(r6(P[0][0] + 1.5)), "Half an hour isn’t half a kilometre.", r6(P[0][0] + 1.5)]]) });
    } else {
      if(stop >= 0 && set.what) add("stop", "The flat part", `From ${plain0(h(D[stop][0]))} to ${plain0(h(D[stop + 1][0]))}.`, { ask:askD(`From ${h(D[stop][0])} to ${h(D[stop + 1][0])} the graph is flat. What is ${it === "they" ? "happening" : it === "she" ? "Zoe doing" : "the car doing"}?`, [["It has stopped".replace("It has", it === "she" ? "She has" : it === "they" ? "They have" : "It has"), Yes("time goes on, but the distance stays the same.")], ["Going along a flat road", `Then the distance would still change. Look at the kilometres: they stay at ${km(D[stop][1])}.`], ["Going at a steady speed", "A steady speed makes a sloping line. Here the distance doesn’t change."]]) });
      mv.forEach(spd);
      if(home){
        add("home", "The line goes down", "Look at what the upright line measures.", { ask:askD("In the last part, the line goes <b>down</b>. What does that mean?", [["Coming home", Yes("the distance from home gets smaller.")], ["Going down a hill", "The graph isn’t a picture of the road. Up on the graph means further from home."], ["Slowing down", "The speed is steady here: the line is straight."]]) });
        add("tot", "How far altogether?", "There and back.", { ask:ansOne("How far is the whole trip, there and back?", km(R.tot), `${nw(`${vs(D[1][1])} + ${vs(D[1][1])} = ${vs(R.tot)}`)}.`, R.tot, "km", [[km(D[1][1]), "That is how far from home it gets. Then it comes back.".replace("it gets", `${it} ${it === "they" ? "get" : "gets"}`).replace("it comes", `${it} ${it === "they" ? "come" : "comes"}`), D[1][1]], [AH(0, "km"), `At the end ${it} ${it === "they" ? "are" : "is"} 0 km from home, but ${it} went there and back.`, .001], [km(r6(R.tot * 1.5)), "Add the way there and the way back.", r6(R.tot * 1.5)]]) });
      } else if(mv.filter(i => P[i][0] === P[fast][0]).length < mv.length && mv.filter(i => P[i][0] === P[fast][0]).length === 1) add("fast", "Which part is fastest?", "You can see it without working it out.", { ask:askD("How can you <b>see</b> which part is fastest?", [[`It is the steepest: the ${ord[fast]} part`, Yes("steeper means more km for each hour.")], [`It ends the highest: the ${ord[n - 1]} part`, `High means far${frm || " from the start"}, not fast.`], [`It takes the longest time`, "A longer time doesn’t make it faster."]]) });
      if(q.l === "spicy" || q.l === "med" && isInt(r6(R.tot / R.T * 2))){ const a = r6(R.tot / R.T), ex = isInt(r6(a * 10)), X = ex ? rS(a, "km", "h") : nw(`≈ ${vs(a, 1)} km/h`), sp_ = mv.map(i => Math.abs(P[i][0])), md = r6(sp_.reduce((x, y) => x + y, 0) / sp_.length); add("av", "The whole trip", "All the km, and all the hours.", { ask:askV(`${km(R.tot)} in ${h(R.T)} altogether. What is the <b>average speed</b> for the whole trip?`, [X, Yes(`${nw(`${vs(R.tot)} ÷ ${vs(R.T)} ${ex ? "=" : "≈"} ${vs(a, 1)}`)}. The stop is part of the time.`)], ex ? a : r6(Math.round(a * 10) / 10), [[rS(md, "km", "h"), "That is halfway between the two speeds. Use the whole distance and the whole time.", md], stop >= 0 ? (z => [isInt(r6(z * 10)) ? rS(z, "km", "h") : nw(`≈ ${vs(z, 1)} km/h`), "That leaves out the stop. The whole trip includes it.", r6(Math.round(z * 10) / 10)])(R.tot / (R.T - P[stop][1])) : null, [rS(R.tot, "km", "h"), `That is the distance, in ${h(R.T)}.`, R.tot]]), w:[LINE(`Whole trip: ${X}`, { gate:"av" })] }); }
    }
    if(set.tem && !single && (stop >= 0 || home || fast !== n - 1)) add("bad", "What went wrong?", "Look at what the graph shows.", { ask:askD(stop >= 0 && !home ? stop < n - 1 ? "A student says: “The graph shows a hill, then a flat road, then another hill.” What went wrong?" : "A student says: “The graph shows a hill, and then a flat road.” What went wrong?" : home ? "A student says: “The graph goes up and then down, so it is a trip over a hill.” What went wrong?" : `A student says: “${cap(ord[n - 1])} part is fastest, because it is the highest.” What went wrong?`.replace("“First", "“The first").replace("“Second", "“The second"), stop >= 0 || home ? [["The graph isn’t a picture of the road", Yes("it shows how far, at each time.")], ["Roads can’t be that steep", "The slope isn’t a road at all. It is a speed."], ["Nothing. That is right", "Look at the names of the two axes: distance, and time."]] : [["High means far, not fast", Yes("fast is steep.")], ["It isn’t the highest", "It is the highest. But that isn’t what fast looks like."], ["Nothing. That is right", "Compare how far each part goes in 1 h."]]) });
    add("live", "Explore", "Drag the corners of the graph.", liveD());
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const DRAWP = { buy:pBuy, sdt:pPath, back:pBack, say:pPath, path:pPath, which:pPath, chain:pChain, dbl:pDbl, fee:pFee, two:pTwo, trip:pTrip };
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); if(k === S.step && !G.card){ G.hd = null; G.D = null; } (L ? LIVEP[S.set.tab] : DRAWP[S.q.kind])(sp, k, b, L); if(L) sp.forEach(s => { s.k = "L" + s.k; }); return sp; }
  const rvC = (k, id) => G.card || IDX[id] == null ? 0 : rv(k, id), pgC = (k, id, a, b) => G.card || IDX[id] == null ? 0 : pg(k, id, a, b), on = (k, id) => !G.card && IDX[id] != null && k >= IDX[id];
  const hd = (sp, key, x, y, c) => { (G.hd = G.hd || {})[key] = [x, y]; sp.push(hdlS(key, [x, y], c, G.u * .55)); };
  const mvOn = () => !!(S.mv && S.run && S.run.mv), setW = (k, W) => { if(k === S.step && !G.card) G.W1 = W; };
  const putId = k => ST[k] && ST[k].put ? ST[k].id : "", isPut = () => !!putId(S.step), isSl = () => !!(ST[S.step] && ST[S.step].slide);
  /* one picture fades as the next one comes in */
  const part = (sp, key, o, f) => { if(o < .01) return; const s0 = []; f(s0); s0.forEach(s => { s.k = key + s.k; s.o = (s.o == null ? 1 : s.o) * o; if(s.o > .01) sp.push(s); }); };

  /* ---------------- something the class slides: where it is on step k ---------------- */
  function slV(k, id){
    const i = IDX[id], s = ST[i].slide, v = S.votes[id]; if(k < i) return s.from;
    if(k === i){ if(S.drag && S.drag.sl && k === S.step) return S.drag.v; if(mvOn() && k === S.step) return lerp(S.mv.from, S.mv.to, ease(S.mv.t)); return v == null ? s.from : v === "go" ? s.to : S.slv && S.slv[id] != null ? S.slv[id] : s.from; }
    return k === i + 1 && v !== "go" ? lerp(v == null || !S.slv || S.slv[id] == null ? s.from : S.slv[id], s.to, ease(seg(G.e, 0, .6))) : s.to;
  }
  const slOpenAt = (k, id) => k === IDX[id] && S.votes[id] !== "go" && k === S.step;

  /* ---------------- tab 1 ---------------- */
  function pksS(sp, b, q, R, o){
    o = o || {}; const u = G.u, mx = Math.max(q.A[0], q.B[0]), H = Math.min(b.h - u * (G.card ? 3.4 : 5.4), u * 11.5), yF = b.y + (b.h - H - u * 4) / 2 + H, W = Math.min(b.w * .46, u * 13);
    ["A", "B"].forEach((k, i) => {
      const [m, c] = q[k], d = R[k].d, C = i ? CB.d : CB.b, x = b.x + b.w * (i ? .73 : .27), z = Math.max(.62, Math.pow(m / mx, .45)), kind = R.P.pk, h = H * z * (kind === "box" ? .84 : 1), w = Math.min(W * .84, h * (kind === "bottle" ? .56 : kind === "box" ? .95 : .72)), of = d && d.k === "offer", t1 = of ? A_(d.g, R.u) : d && d.k === "multi" ? `${d.n} × ${A_(d.g, R.u)}` : sizeT(m, R, d), t2 = of ? `${A_(r6(c / 2), "$")} each` : A_(c, "$"), us = o.used && o.used[0] === k ? o.used : o.used ? [k, Math.min(1, o.used[3] / m), o.used[2]] : null;
      if(of) [-1, 0, 1].forEach(j => { const w3 = Math.min(W / 3 * .94, w * .62); packS(sp, `pk${k}${j}`, x + j * W / 3, yF, w3, Math.min(h * .72, w3 * 1.5), kind, { nm:j > 0 ? "free" : k, t1, C, o:o.o, used:o.used ? clamp((o.used[3] - (j + 1) * d.g) / d.g, 0, 1) : null, t:o.used ? o.used[2] : 0 }); });
      else packS(sp, "pk" + k, x, yF, w, h, kind, { nm:k, t1, C, o:o.o, used:us ? us[1] : null, t:us ? us[2] : 0 });
      chipS(sp, "pc" + k, x, yF + u * 1.55, t2, { fs:u * 1.25, c:COL.line, f:"#fef9c3", o:o.o }); if(of) capS(sp, "po" + k, x, yF + u * 3.4, "Buy 2, get 1 free", { fs:u * 1.02, c:COL.step, o:o.o });
    });
  }
  /* what the marker says as it slides */
  const roundTo = (v, w) => { const s = [.01, .05, .1, .5, 1, 5, 10, 50].find(s => w / s <= 160) || 100; return r6(Math.round(v / s) * s); };
  function triBuy(sp, b, q, R, M0){
    /* M0 = { m: where the marker is, ma, mb: how much of each answer shows, both: the finished picture } */
    const g = R.g, su = g ? R.u : "$", ou = g ? "$" : R.u, sz = R.cnt ? cap(R.u) : "Size", M = { n:g ? ["A: cost", sz, "B: cost"] : ["A: size", "Money", "B: size"], win:Math.max(R.A.sh, R.B.sh), pts:[], tk:[], jm:[] }, q1 = v => A_(v, su), rm = R.sm;
    if(G.card){ M.top = 2.4; M.bot = 2.6; M.h = 5.6; }
    ["A", "B"].forEach(k => { const z = R[k], a = k === "A"; M.pts.push({ k, v:z.sh, [a ? "ta" : "tb"]:A_(z.ot, ou), tm:q1(z.sh), cm:a ? CB.b.c : CB.d.c, [a ? "b" : "a"]:0 }); });
    if(rm){ const z = M0.t; if(M0.ts > .01){ const a = rm.s === "A", w = { k:"t", v:R[rm.b].sh, [a ? "ta" : "tb"]:z > .3 ? A_(rm.tot, "$") : "?", [a ? "ca" : "cb"]:z > .3 ? COL.ans : COL.times, ct:COL.times, [a ? "b" : "a"]:0, o:M0.ts }; M.pts.push(w); if(z > 0) M.jm.push({ k:"a", on:a ? "t" : "b", v0:R[rm.s].sh, v1:R[rm.b].sh, w:`× ${rm.m}`, t:z }); } const n = Math.max(R.A.sh, R.B.sh); if(marks()) for(let i = R[rm.s].sh; i < n; i += R[rm.s].sh) M.tk.push({ v:i }); }
    else {
      if(marks() && g && !R.cnt) for(let v = R.base; v < M.win; v += R.base) M.tk.push({ v, o:.8, a:0, b:0 });
      if(M0.m != null){ const there = near0(M0.m, R.S), far = Math.abs(M0.m - M.win) / M.win < .05, z = { k:"m", v:M0.m, tm:there ? q1(R.S) : far ? "" : q1(roundTo(M0.m, M.win)), cm:COL.times, ct:COL.times, ta:M0.ma > .3 ? A2(R.A.at, ou) : there ? "?" : "", tb:M0.mb > .3 ? A2(R.B.at, ou) : there ? "?" : "", ca:M0.ma > .3 ? COL.ans : COL.times, cb:M0.mb > .3 ? COL.ans : COL.times }; M.pts.push(z); ["A", "B"].forEach(k => { const f = R[k].f, t = k === "A" ? M0.ma : M0.mb; if(t > 0 && !near0(f, 1)) M.jm.push({ k, on:k === "A" ? "t" : "b", v0:R[k].sh, v1:R.S, w:opF(f), t, o:M0.jo == null ? 1 : M0.jo }); }); }
      /* the marker sits on a mark of its own: the pair that is already there says it */
      if(M0.m != null) M.pts.forEach(p => { if(p.k !== "m" && near0(p.v, M0.m) && near0(M0.m, R.S)){ p.tm = ""; if(M0.ma > .3 && M0.mb > .3) p.ta = p.tb = ""; } });
    }
    return Object.assign({ win:M.win }, triS(sp, b, Object.assign(M, rm ? {} : { v0:M0.v0 || (R.g ? R.base : 1), t0:M0.v0 ? A_(M0.v0, su) : R.g ? A_(R.base, R.u) : "$1" })));
  }
  const otherW = (q, R) => { const q2 = Object.assign({}, q, { way:R.g ? "$" : "g" }); return [q2, derive(q2)]; };
  function pBuy(sp, k, b){
    const q = S.q, R = S.R, il = IDX.line, id = G.card ? "" : idAt(k);
    if(G.card || k < il){ pksS(sp, b, q, R); return; }
    if(k === il && G.e < 1) part(sp, "pp", 1 - seg(G.e, 0, .4), s => pksS(s, b, q, R)); const o0 = k === il ? seg(G.e, .35, 1) : 1;
    if(id === "one"){ const was = k > 0 && G.e < 1; if(was) lastTri(1 - seg(G.e, 0, .4)); const sm = R.cheap, need = r6(q[sm][0] * .8), t = rvC(k, "one"); part(sp, "pu", was ? seg(G.e, .35, .9) : 1, s => pksS(s, b, q, R, USES[q.p] && t > 0 ? { used:["A", need / q.A[0], t, need] } : {})); return; }
    if(R.sm){ const D = part2(() => ({ t:rvC(k, R.sm.s === "A" ? "a" : "b"), ts:on(k, "cnt") ? k === IDX.cnt ? seg(G.e, .3, .9) : 1 : 0 })); return; }
    if(IDX.oth != null && k >= IDX.oth){ const t = pgC(k, "oth", 0, 1); if(t < 1) first(1 - seg(t, 0, .45)); const [q2, R2] = otherW(q, R); part(sp, "o_", seg(t, .4, 1), s => triBuy(s, b, q2, R2, { m:R2.S, ma:1, mb:1 })); return; }
    first(o0);
    function part2(f){ part(sp, "", o0, s => triBuy(s, b, q, R, f())); }
    function first(o){ part(sp, "", o, s => { const m = IDX.sl != null && k >= IDX.sl ? slV(k, "sl") : null, D = triBuy(s, b, q, R, { m, ma:rvC(k, "a"), mb:rvC(k, "b") }); if(k === S.step && !G.card) G.D = D; if(m != null && slOpenAt(k, "sl")) hd(s, "sl", D.X(m / D.win), D.yH, COL.times); }); }
    function lastTri(o){ if(IDX.oth != null){ const [q2, R2] = otherW(q, R); part(sp, "o_", o, s => triBuy(s, b, q2, R2, { m:R2.S, ma:1, mb:1 })); } else part(sp, "", o, s => triBuy(s, b, q, R, { m:R.S, ma:1, mb:1 })); }
  }

  /* ---------------- tabs 2 and 3: one pair of lines, and the way along them ---------------- */
  function pPath(sp, k, b){
    const q = S.q, R = S.R, K = q.kind, H = R.H, f = H.f, card = G.card, T = v => A2(v, R.u), bT = f ? H.ft : H.kt, aT_ = f ? H.kt : H.ft, bS = H.st == null ? null : f ? H.fs : H.st, aS = H.st == null ? null : f ? H.st : H.fs, one1 = H.st != null && near0(H.st, H.kt), mn = K === "sdt" && q.mn, say = K === "say", T0 = say ? R.Z.T[0] : null;
    const Bt = v => say && near0(v, R.t) ? A1w(1, T0[1]) : A2(v, R.w), sb = v => mn && near0(v, 60) ? "1\u00a0h" : mn && v >= 100 && near0(v, q.t) ? hm(v) : say && near0(v, R.t) && T0[1] !== R.w ? A_(R.t, R.w) : "", M = { n:R.n, pts:[], tk:[], jm:[] };
    M.win = Math.max(R.b, bT, bS || 0); if(card){ M.top = 2.5; M.bot = 2.7; M.h = 3.4; }
    if(!card && IDX.line != null && k < IDX.line && k > 0){ /* before the line is used: just an empty one */ rateS(sp, b, { n:R.n, win:1, pts:[] }); return; }
    if(card && K === "sdt"){ /* the opening picture shows only what is given, not where the speed goes */ M.pts.push(q.f === "s" ? { k:"p", v:R.b, ta:T(R.a), tb:Bt(R.b) } : { k:"t", v:bT, ta:f ? T(aT_) : "?", tb:f ? "?" : Bt(bT), ca:COL.times, cb:COL.times }); rateS(sp, b, M); return; }
    M.pts.push({ k:"p", v:R.b, ta:T(R.a), tb:Bt(R.b), sb:sb(R.b), osb:1 });
    const hasS = IDX.sl != null && !card, toOne = hasS && K === "which", g = rvC(k, one1 ? "s1" : "ans"), g1 = rvC(k, "s1"), o = say ? rvC(k, "use") : card ? 1 : k === IDX.line ? seg(G.e, .4, .9) : 1;
    let Q = null; if(hasS && k >= IDX.sl){ const v = slV(k, "sl"), s = ST[IDX.sl].slide, there = near0(v, s.to), near = Math.abs(v - s.from) / Math.max(s.from, s.to) < .05; Q = { v, there, near, open:slOpenAt(k, "sl") }; }
    /* the mark we want */
    if(!(Q && Q.there && !toOne)) M.pts.push({ k:"t", v:bT, ta:f ? T(aT_) : g > .3 ? T(aT_) : "?", tb:f ? g > .3 ? Bt(bT) : "?" : Bt(bT), sb:f ? "" : sb(bT), osb:o, ca:!f && g > .3 ? COL.ans : COL.times, cb:f && g > .3 ? COL.ans : COL.times, o, oa:Q && !toOne && !f ? 0 : 1, ob:Q && !toOne && f ? 0 : 1, tie:Q && !toOne ? .001 : null });
    if(Q){
      const val = f ? r6(Q.v * R.r) : Q.v, u = f ? R.u : R.w, w = Q.near ? "" : Q.there ? toOne ? f ? T(1) : Bt(1) : f ? T(aT_) : Bt(bT) : marks() ? f ? A_(roundTo(val, M.win * R.r), u) : A_(roundTo(val, M.win), u) : "", G1 = toOne ? g1 : g, an = toOne ? f ? Bt(bS) : T(aS) : f ? Bt(bT) : T(aT_), kn = f ? "ta" : "tb", un = f ? "tb" : "ta";
      M.pts.push({ k:"m", v:Q.v, [kn]:w, [un]:Q.near ? "" : G1 > .3 ? an : "?", [f ? "cb" : "ca"]:G1 > .3 ? COL.ans : COL.times, [f ? "ca" : "cb"]:COL.times, sb:!f && Q.there && !toOne ? sb(bT) : "", osb:1, tie:1, ct:COL.times });
    }
    if(H.st == null){ const j = Math.max(g, rvC(k, "how")); if(j > 0) M.jm.push({ k:"a", v0:R.b, v1:bT, w:H.m >= 1 ? `× ${vs(H.m, 3)}` : `÷ ${vs(H.n, 3)}`, t:j }); }
    else {
      const sh = toOne ? 0 : Math.max(pgC(k, "s1", 0, .5), rvC(k, "sto") * .999); if(sh > 0 && !one1) M.pts.push({ k:"s", v:bS, ta:f || g1 > .3 ? T(aS) : "?", tb:!f || g1 > .3 ? Bt(bS) : "?", ca:!f && g1 > .3 ? COL.ans : COL.step, cb:f && g1 > .3 ? COL.ans : COL.step, o:sh });
      const hiB = R.b > bT, near = !hiB && (R.b - bS) < .4 * (bT - bS); if(g1 > 0) M.jm.push({ k:"a", v0:R.b, v1:bS, w:`÷ ${vs(H.d, 3)}`, t:g1, o:1 - (one1 ? 0 : near ? seg(g, 0, .5) : g * .45), lift:hiB ? 3.7 : 1.1 }); if(g > 0 && !one1) M.jm.push({ k:"b", v0:bS, v1:bT, w:`× ${vs(H.k, 3)}`, t:g, lift:hiB ? 1.1 : 3.7 }); if(!card){ M.top = 7.2; M.bot = 7.3; }
    }
    if(on(k, "per1") && rvC(k, "per1") > 0) M.pts.push({ k:"o", v:1, ta:T(r6(R.r)), tb:Bt(1), ca:COL.ans, cb:COL.ans, o:rvC(k, "per1") });
    const D = rateS(sp, b, M); if(k === S.step && !card) G.D = Object.assign({ win:M.win }, D); if(Q && Q.open) hd(sp, "sl", D.X(Q.v / M.win), D.y, COL.times);
  }
  /* there at one speed, and back at another */
  function pBack(sp, k, b){
    const q = S.q, R = S.R, T = R.T, km = v => A_(v, "km"), h = v => A_(v, "h"), M = { n:R.n, win:T, pts:[], jm:[], tk:[] }, g1 = rvC(k, "t1"), g2 = rvC(k, "t2"), gt = rvC(k, "tot"), ga = rvC(k, "ans"), at = on(k, "ans") ? pgC(k, "ans", 0, .4) : 0, wy = pgC(k, "why", 0, .5), leg = Math.max(1 - at, wy);
    if(G.card){ M.top = 4; M.bot = 2.4; M.h = 3; }
    M.pts.push({ k:"e", v:T, ta:gt > .3 ? km(R.DD) : "", tb:gt > .3 ? h(T) : "", o:1, tie:gt > .3 ? 1 : .001 });
    const x1 = G.card || leg > .01; if(x1){ const o = G.card ? 1 : leg; M.jm.push({ k:"u", v0:0, v1:T / 2, w:`${km(q.D)} at ${plain0(rS(q.a, "km", "h"))}`, fit:1, only:"t", c:CB.b.c, t:1, o, lift:1.7 }, { k:"v", v0:T / 2, v1:T, w:`${km(q.D)} at ${plain0(rS(q.b, "km", "h"))}`, fit:1, only:"t", c:CB.d.c, t:1, o, lift:1.7 }); if(g1 > 0) M.jm.push({ k:"w", v0:0, v1:R.t1, w:h(R.t1), only:"b", c:CB.b.c, t:g1, o, lift:1.7 }); if(g2 > 0) M.jm.push({ k:"x", v0:R.t1, v1:T, w:h(R.t2), only:"b", c:CB.d.c, t:g2, o, lift:1.7 }); if(g1 > 0) M.pts.push({ k:"c", v:R.t1, vt:T / 2, ta:"", tb:"", tie:1, ct:COL.unk, o:o * g1 }); }
    if(on(k, "ans")){ M.pts.push({ k:"o", v:1, ta:ga > .3 ? km(R.av) : "?", tb:h(1), ca:ga > .3 ? COL.ans : COL.times, cb:COL.times, o:k === IDX.ans ? seg(G.e, .3, .9) : 1, tie:1 - .75 * wy }); if(ga > 0 && wy < 1) M.jm.push({ k:"y", v0:T, v1:1, w:`÷ ${vs(T)}`, t:ga, o:1 - wy }); }
    rateS(sp, b, M);
  }
  /* two rates that share an amount */
  function pChain(sp, k, b){
    const q = S.q, R = S.R, U = R.U, A = (v, i) => A2(v, U[i]), gy = rvC(k, "y"), gz = rvC(k, "z"), g1 = rvC(k, "x1"), card = G.card, ln = on(k, "line"), o = card || !ln ? 0 : k === IDX.line ? seg(G.e, .4, .9) : 1, M = { v0:1, t0:A(1, 1), n:R.n, win:Math.max(R.y, q.b, 1), nc:[CB.b.i, COL.ink, CB.d.i], pts:[], jm:[] };
    if(card){ M.top = 2.4; M.bot = 2.6; M.h = 8.4; }
    M.pts.push({ k:"p", v:q.b, ta:A(q.a, 0), tm:A(q.b, 1), b:g1 > .3 ? 1 : 0, tb:g1 > .3 ? A(R.z1, 2) : "", cb:COL.ans }, { k:"o", v:1, tm:A(1, 1), tb:A(q.d, 2), a:0, cm:CB.d.c });
    if(!card) M.pts.push({ k:"t", v:R.y, ta:A(q.x, 0), tm:gy > .3 ? A(R.y, 1) : "?", tb:gz > .3 ? A(R.zz, 2) : on(k, "z") || gy > .3 && 0 ? "?" : "", ca:COL.times, cm:gy > .3 ? COL.ans : COL.times, cb:gz > .3 ? COL.ans : COL.times, ct:COL.times, o:ln ? o : 0, b:on(k, "z") ? 1 : 0 });
    M.sep = card || !ln ? 1 : k === IDX.line ? 1 - ease(seg(G.e, 0, .5)) : 0;   // two pairs of lines, until the class has found the amount that is in both
    if(gy > 0) M.jm.push({ k:"y", on:"t", v0:q.b, v1:R.y, w:`× ${vs(R.m, 3)}`, t:gy }); if(gz > 0) M.jm.push({ k:"z", on:"b", v0:1, v1:R.y, w:`× ${vs(R.y, 3)}`, t:gz }); triS(sp, b, M);
  }

  /* ---------------- tab 4: two places, and the cards that have been put there ---------------- */
  function zoneS(sp, key, Z, side, o){
    const u = G.u, c = o.bad ? COL.unk : o.ok ? COL.ans : COL.times, W = Z.x1 - Z.x0, cx = (Z.x0 + Z.x1) / 2, hot = o.hot || o.bad || o.ok, op = o.o == null ? 1 : o.o; if(op < .01) return;
    sp.push(rawS(key, `<rect x="${f1(Z.x0)}" y="${f1(Z.y0)}" width="${f1(W)}" height="${f1(Z.y1 - Z.y0)}" rx="12" fill="${hot ? c : "#fff"}" fill-opacity="${hot ? .1 : 1}" stroke="${c}" stroke-width="${hot ? 3.4 : 2}"${hot ? "" : ` stroke-dasharray="7 5"`}/>`, { z:0, o:op }));
    const t = side ? "It doesn’t" : "It doubles", s = side ? "not a rate" : "a rate", fs = Math.min(u * 1.2, (W - u) / txW(t, 1, "ui")), f2 = Math.min(u * .9, (W - u * .6) / txW(s, 1, "ui")); capS(sp, key + "t", cx, Z.y0 + u * 1.55, t, { fs, c:COL.ink, o:op }); capS(sp, key + "s", cx, Z.y0 + u * 2.65, s, { fs:f2, o:op });
    const y = Z.y0 + u * 4.5, w = Math.min(W * .62, u * 9), x0 = cx - w / 2, e = u * .62; let g = `<path d="M${f1(x0)} ${f1(y - e)}v${f1(2 * e)}M${f1(x0)} ${f1(y)}H${f1(x0 + w)}" stroke="${COL.line}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    [.42, .84].forEach((f, i) => { const xb = x0 + w * f, xt = side && i ? x0 + w * .6 : xb, d = u * 1.15; g += `<path d="M${f1(xt)} ${f1(y - e)}L${f1(xb)} ${f1(y + e)}" stroke="${side && i ? COL.unk : COL.line}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f1(xt)}" cy="${f1(y - d)}" r="${f1(u * .3)}" fill="${CB.b.c}"/><circle cx="${f1(xb)}" cy="${f1(y + d)}" r="${f1(u * .3)}" fill="${CB.d.c}"/>`; }); sp.push(rawS(key + "i", g, { z:1, o:op }));
  }
  function boardS(sp, b, M){
    if(innerHeight < 500 && !G.card) b = Object.assign({}, b, { h:Math.min(b.h, Math.max(230, innerHeight - 30)) });
    const u = G.u, gap = u * .8, tray = G.card ? u * .4 : u * 3.3, w = Math.min((b.w - gap) / 2, u * 17), h = Math.min(b.h - tray, u * (G.card ? 7 : 15)), x0 = b.x + (b.w - 2 * w - gap) / 2, y0 = b.y + Math.max(0, (b.h - tray - h) * .3), Z = { stack:{ x0, x1:x0 + w, y0, y1:y0 + h }, line:{ x0:x0 + w + gap, x1:x0 + 2 * w + gap, y0, y1:y0 + h } }, op = M.o == null ? 1 : M.o;
    ["stack", "line"].forEach((s, i) => zoneS(sp, "z" + s, Z[s], i, { hot:M.hot === s, bad:M.bad === s, ok:M.ok === s, o:op }));
    const cnt = { stack:0, line:0 }, y1 = y0 + u * 6.4, rowH = Math.min(u * 2.25, (h - u * 6.4) / 3), fit = (t, side, grip) => Math.min(u * 1.1, rowH * .56, (w - u * .5 - u * (grip ? 1.7 : .95)) / Math.max(.1, txW(t, 1, "ui"))), slot = side => [(Z[side].x0 + Z[side].x1) / 2, y1 + rowH * (cnt[side] + .5)];
    (M.docked || []).forEach(([p, side, key]) => { const c = slot(side); cnt[side]++; chipS(sp, "dk" + key, c[0], c[1], p.s, { fs:fit(p.s, side), c:COL.ans, f:"#f0fdf4", o:op }); });
    let cp = null, W = null; if(M.p){ const t = M.p.s, trayP = [b.x + b.w / 2, y0 + h + u * 1.8], put = a => a === "tray" ? trayP : typeof a === "string" ? slot(a) : a; cp = M.mv ? lerp2(put(M.mv[0]), put(M.mv[1]), M.mv[2]) : put(M.at || "tray"); const fs = Math.min(u * 1.18, (w - u * 2.2) / Math.max(.1, txW(t, 1, "ui"))); const c = chipS(sp, "chip", cp[0], cp[1], t, { fs, grip:M.grip !== false, lift:M.lift, c:M.bad ? COL.unk : M.ok ? COL.ans : COL.step, f:M.bad ? "#fdf2f8" : M.ok ? "#f0fdf4" : "#fff7ed", o:op }); W = { at:cp, chW:c.w, chH:c.h, places:["stack", "line"], zone:p => Z[p] }; }
    return W;
  }
  /* a pair, and twice as much of the bottom one: a rate lines up, anything else leans or crosses */
  function dblS(sp, b, p, t){
    const [a, ua] = p.a, [bb, ub] = p.b, vt = p.a2 / a * bb, rate = p.k === "rate", same = p.k === "same", g = seg(t, .35, .9), M = { n:p.n, win:2 * bb, pts:[{ k:"p", v:bb, ta:A_(a, ua), tb:A_(bb, ub), o:seg(t, 0, .3) }, { k:"q", v:2 * bb, ta:same ? "" : `${p.k === "slow" ? "about " : ""}${A_(p.a2, ua)}`, tb:A_(2 * bb, ub), ca:rate ? COL.ans : COL.unk, cb:COL.times, vt:rate ? null : vt, ct:rate ? COL.soft : COL.unk, o:g }], jm:[{ k:"b", v0:bb, v1:2 * bb, w:"× 2", only:"b", t:seg(t, .3, .8) }] };
    if(rate) M.jm.push({ k:"t", v0:bb, v1:2 * bb, w:"× 2", only:"t", t:seg(t, .3, .8) }); else if(p.k === "inv") M.jm.push({ k:"t", v0:bb, v1:vt, w:"÷ 2", only:"t", c:COL.unk, t:seg(t, .5, 1) }); rateS(sp, b, M);
  }
  function pDbl(sp, k, b){
    const R = S.R, n = R.P.length, st = ST[k], sd = p => p.k === "rate" ? "stack" : "line", dock = m => R.P.slice(0, m).map((p, i) => [p, sd(p), i]);
    if(G.card || k === 0){ boardS(sp, b, { docked:[] }); return; }
    if(st.put){
      const p = R.P[st.si], v = S.votes[st.id], M = { p, docked:dock(st.si) }; if(S.drag && S.drag.chip && k === S.step){ M.at = S.drag.at; M.lift = true; M.hot = S.drag.over; } else if(mvOn() && k === S.step) M.mv = [S.mv.from, S.mv.to, ease(S.mv.t)]; else M.at = v == null ? "tray" : v;
      if(v != null && !(S.drag && k === S.step)){ if(v === st.put){ M.ok = v; M.grip = false; } else M.bad = v; } if(k > 1 && G.e < 1){ part(sp, `${st.si - 1}_`, 1 - seg(G.e, 0, .4), s => dblS(s, b, R.P[st.si - 1], 1)); M.o = seg(G.e, .35, .9); } setW(k, boardS(sp, b, M)); return;
    }
    if(/^pc/.test(st.id)){ const o = 1 - seg(G.e, 0, .35); if(o > .01) boardS(sp, b, { docked:dock(st.si + 1), o }); part(sp, `${st.si}_`, 1, s => dblS(s, b, R.P[st.si], seg(G.e, .3, 1))); return; }
    const first = ST[k - 1] && /^pc/.test(ST[k - 1].id) && G.e < 1; if(first) part(sp, `${n - 1}_`, 1 - seg(G.e, 0, .4), s => dblS(s, b, R.P[n - 1], 1)); boardS(sp, b, { docked:dock(n), o:first ? seg(G.e, .35, .9) : 1 });
  }

  /* ---------------- tab 4: something to pay first ---------------- */
  function bigT(sp, key, b, names, cols, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op < .01) return; const n = cols.length, fs0 = u * 1.45, lw = Math.max(...names.map(t => txW(t, u * 1.05, "ui"))) + u * .9, cw0 = Math.max(...cols.map(c => c.slice(0, 2)).flat().filter(x => typeof x === "string").map(t => txW(t, fs0, "ui"))) + u * 1.3, z = Math.min(1, b.w / (lw + n * cw0)), cw = cw0 * z, fs = fs0 * z, rh = u * 2.9 * Math.min(1, z * 1.15), H = rh * names.length, x0 = b.x + (b.w - lw * z - n * cw) / 2 + lw * z, y0 = b.y + (b.h - H) * .36; let s = "";
    cols.forEach((c, i) => { const q = c[2] == null ? 1 : c[2]; names.forEach((_, j) => { s += `<rect x="${f1(x0 + i * cw)}" y="${f1(y0 + j * rh)}" width="${f1(cw)}" height="${f1(rh)}" fill="#fff" stroke="${COL.soft}" stroke-width="1.8" opacity="${q.toFixed(2)}"/>`; }); }); sp.push(rawS(key, s, { z:1, o:op }));
    names.forEach((t, j) => capS(sp, `${key}n${j}`, x0 - u * .5, y0 + rh * (j + .5) + u * .36, t, { a:"end", fs:u * 1.05 * z, c:[CB.b.i, CB.d.i][j] || COL.ink, o:op })); cols.forEach((c, i) => [0, 1].forEach(j => { if(c[j]) capS(sp, `${key}c${i}_${j}`, x0 + (i + .5) * cw, y0 + rh * (j + .5) + fs * .35, c[j], { fs, c:c[j] === "?" ? COL.times : c[3] === j ? COL.ans : COL.ink, o:op * (c[2] == null ? 1 : c[2]), halo:false }); }));
  }
  function pFee(sp, k, b){
    const q = S.q, R = S.R, { F, r, n } = q, x = R.x, $ = v => A_(v, "$"), N = v => A_(v, R.w), gz = rvC(k, "z0"), ga = rvC(k, "ans"), gp = rvC(k, "prt"), is = IDX.sl, tab = o => { const z = on(k, "z0") ? k === IDX.z0 ? seg(G.e, .2, .8) : 1 : 0, C = [[gz > .3 ? $(F) : "?", N(0), z, 0], [$(R.c1), N(n)], ["?", N(x)]]; bigT(sp, "ft", b, R.n, z > .01 ? C : C.slice(1), { o }); };
    if(G.card || k < is){ tab(1); return; } if(k === is && G.e < 1) tab(1 - seg(G.e, 0, .4)); const o = k === is ? seg(G.e, .35, .9) : 1;
    part(sp, "", o, s => { const v = slV(k, "sl"), M = { n:R.n, F, r, win:x, cur:v, pts:[{ k:"z", v:0, a:F, ta:$(F), tb:"", ca:COL.step, tie:1 }, { k:"p", v:n, a:R.c1, ta:$(R.c1), tb:N(n) }, { k:"t", v:x, a:R.cx, ta:on(k, "ans") ? ga > .3 ? $(R.cx) : "?" : "", tb:N(x), ca:ga > .3 ? COL.ans : COL.times, cb:COL.times, tie:on(k, "ans") ? 1 : 0 }], tk:[], jm:[] }; if(x <= 24) for(let i = 1; i < x; i++) M.tk.push({ v:i, a:F + r * i, ta:x <= 12 ? " " : "" });
      if(gp > 0) M.jm.push({ k:"a", on:"t", v0:0, v1:n, w:$(r6(r * n)), t:gp, lift:1.1 }, { k:"b", on:"t", v0:0, v1:x, w:$(r6(r * x)), t:seg(gp, .4, 1), c:COL.ans, lift:3.4 }); M.top = 7; const D = feeS(s, b, M); if(k === S.step){ G.D = Object.assign({ fee:true, win:F }, D); if(slOpenAt(k, "sl")) hd(s, "sl", D.XT(F), D.yT, COL.step); } });
  }
  function pTwo(sp, k, b){
    const q = S.q, R = S.R, { F, r, n, n2 } = q, x = R.x, $ = v => A_(v, "$"), N = v => A_(v, R.w), id = IDX.dif, gd = rvC(k, "dif"), gs = rvC(k, "st"), ga = rvC(k, "ans"), tab = o => bigT(sp, "ft", b, R.n, [[$(R.c1), N(n)], [$(R.c2), N(n2)]], { o });
    if(G.card || k < id){ tab(1); return; } if(k === id && G.e < 1) tab(1 - seg(G.e, 0, .4)); const o = k === id ? seg(G.e, .35, .9) : 1, ax = pgC(k, "ans", 0, .5);
    part(sp, "", o, s => { const M = { n:R.n, F, r, win:x, open:gs, pts:[{ k:"z", v:0, ta:on(k, "st") ? gs > .3 ? $(F) : "?" : "", tb:"", ca:gs > .3 ? COL.step : COL.times, tie:on(k, "st") ? 1 : 0 }, { k:"p", v:n, ta:$(R.c1), tb:N(n) }, { k:"q", v:n2, ta:$(R.c2), tb:N(n2) }, { k:"t", v:x, ta:ga > .3 ? $(R.cx) : "?", tb:N(x), ca:ga > .3 ? COL.ans : COL.times, cb:COL.times, o:ax }], tk:[], jm:[] }; if(x <= 24) for(let i = 1; i < x; i++) M.tk.push({ v:i, a:F + r * i, ta:" " });
      const jo = 1 - pgC(k, "st", 0, .4), t = Math.max(gd, k === id ? seg(G.e, .5, 1) : 1); if(jo > .01) M.jm.push({ k:"a", on:"t", v0:n, v1:n2, w:`+ ${$(r6(R.c2 - R.c1))}`, t, o:jo }, { k:"b", on:"b", v0:n, v1:n2, w:`+ ${N(n2 - n)}`, t, o:jo }); feeS(s, b, M); });
  }

  /* ---------------- tab 5: the line stands up ---------------- */
  function pTrip(sp, k, b){
    const q = S.q, R = S.R, D0 = R.D, single = q.P.length === 1, t = G.card ? 0 : IDX.up == null || k < IDX.up ? 0 : slV(k, "up"), hot = (() => { if(G.card) return -1; const id = idAt(k); if(id === "stop") return q.P.findIndex(z => z[0] === 0); if(id === "home") return q.P.length - 1; if(id === "fast" && S.votes.fast != null) return q.P.map((z, i) => [Math.abs(z[0]), i]).sort((x, y) => y[0] - x[0])[0][1]; return -1; })(), M = { n:["Distance (km)", "Time (h)"], X1:R.X1, Y1:R.Y1, xs:1, ys:R.ys, t, card:G.card, line:D0.map(z => ({ x:z[0], y:z[1] })), join:pgC(k, "join", 0, 1), hot };
    if(G.card){ M.n = ["Distance", "Time"]; } M.pts = (R.rows || D0.slice(1)).map((z, i) => ({ x:z[0], y:z[1], k:i, c:COL.times, o:G.card ? single ? 1 : 0 : on(k, "line") ? k === IDX.line ? seg(G.e, i * .15, i * .15 + .5) : 1 : 0, tie:G.card ? 1 : t >= 1 ? 1 - .65 * M.join : 1 })); M.pts.unshift({ x:0, y:0, k:"0", o:t >= .98 && !G.card ? 1 : 0, tie:0, c:COL.times });
    if(!G.card) q.P.forEach((z, i) => { const id = "sp" + i; if(IDX[id] != null && k === IDX[id]){ const e = Math.max(rvC(k, id)); if(e > 0) M.one = { i, t:e, wx:"1\u00a0h", wy:`${vs(Math.abs(z[0]))}\u00a0km` }; else M.hot = i; } });
    if(!G.card && IDX.read != null && k >= IDX.read){ const e = k === IDX.read ? rvC(k, "read") : 1; if(e > 0) M.pts.push({ x:1.5, y:r6(q.P[0][0] * 1.5), k:"r", c:COL.ans, o:e }); }
    const D = standS(sp, b, M); if(k === S.step && !G.card){ G.D = Object.assign({ up:true, win:1 }, D); if(IDX.up != null && slOpenAt(k, "up")) hd(sp, "sl", D.end[0], D.end[1], COL.times); }
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), prb = h => `<div class="prb">${h}</div>`, A = v => A2H(v, R.u), B = v => A2H(v, R.w), ln = () => fig(440, 150, 11);
    if(K === "buy") return { t:R.P.t, s:"Best buy", slot:prb(`<b class="cA">${R.nm.A}</b>: ${packT(q, R, "A")}.<br><b class="cB">${R.nm.B}</b>: ${packT(q, R, "B")}.`), fig:fig(440, 190, 11), note:"Which one is the better buy?" };
    if(K === "sdt") return { t:{ car:"A car trip", train:"A train trip", bike:"A bike ride", own:"Your own" }[q.c], s:"Speed, distance and time", slot:prb(story2(q, R)), fig:ln(), note:ask2(q, R) };
    if(K === "back") return { t:"There and back", s:"Average speed", slot:prb(`${WHO[q.c][0]} ${AH(q.D, "km")} at ${kmh(q.a)}, and comes back the same way at ${kmh(q.b)}.`), fig:fig(440, 150, 11), note:"What is the average speed for the whole trip?" };
    if(K === "say") return { t:R.C.t, s:"Which 1 is useful?", slot:prb(R.C.s(A(q.a), B(q.b))), fig:ln(), note:`Which <b>1</b> do people use for ${R.Z.w}?` };
    if(K === "path") return { t:R.C.t, s:q.per ? `A rate for every ${q.b}` : "Your own rate", slot:prb(R.C.s(A(q.a), B(q.b))), fig:ln(), note:q.f ? R.C.qb(A(q.t)) : R.C.qa(B(q.t)) };
    if(K === "which") return { t:R.C.t, s:"Which 1 helps?", slot:prb(R.C.s(A(q.a), B(q.b))), fig:ln(), note:q.z ? R.C.qb(A(q.x)) : R.C.qa(B(q.x)) };
    if(K === "chain") return { t:R.C.t, s:"Two rates", slot:prb(R.C.s(A2H(q.a, R.U[0]), A2H(q.b, R.U[1]), A2H(q.d, R.U[2]))), fig:fig(440, 196, 11), note:R.C.q(A2H(q.x, R.U[0])) };
    if(K === "dbl") return { t:"Three stories", s:"Is it a rate?", slot:prb(`${listAnd(R.P.map((p, i) => i ? low1(p.s) : p.s))}.`), fig:fig(440, 116, 11), note:"If one amount doubles, does the other one double too?" };
    if(K === "fee") return { t:R.Z.t, s:"Does doubling work?", slot:prb(R.Z.s(AH(q.F, "$"), AH(q.r, "$"))), note:`${AH(q.n, R.w)} cost${cntR(R.w) ? "" : "s"} ${AH(R.c1, "$")}. What about ${AH(R.x, R.w)}?` };
    if(K === "two") return { t:R.Z.t, s:"Is it just a rate?", slot:prb(`${AH(q.n, R.w)} cost${cntR(R.w) ? "" : "s"} ${AH(R.c1, "$")}. ${AH(q.n2, R.w)} cost${cntR(R.w) ? "" : "s"} ${AH(R.c2, "$")}.`), note:`What ${doC(R.w)} ${AH(R.x, R.w)} cost?` };
    const w = nm5[q.c] || ["Your own trip", "Someone"], P = q.P, n = P.length, it = w[2] || "they", vb = q.c === "bike" ? "rides" : "drives", pc = P.map(([v, h], i) => v === 0 ? `stops for ${AH(h, "h")}` : v < 0 ? `comes home at ${kmh(-v)}` : `${i ? "goes" : q.c === "bike" ? "rides" : "travels"} ${i ? "on " : ""}at ${kmh(v)} for ${AH(h, "h")}`); return { t:w[0], s:n === 1 ? "One steady speed" : `A trip in ${wN(n)} parts`, slot:prb(`${w[1]} ${listAnd(pc)}.`), fig:ln(), note:"What does the trip look like as a graph?" };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const CTX = [["fuel", 8, 100, 500, 25, "Petrol"], ["food", 1800, 100, 250, 10, "Food label"], ["yen", 1900, 20, 50, 1, "Yen"], ["pulse", 18, 15, 60, 5, "Pulse"], ["tap", 45, 5, 10, .5, "Tap"], ["pay", 96, 4, 8, .5, "Pay"]];
  function firstLive(){
    const q = S.q, R = S.R, t = S.set.tab, K = q.kind;
    if(t === 1){ const g = q.way !== "$", cnt = R.cnt, sz = cnt ? 1 : Math.max(q.A[0], q.B[0]) > 2500 ? 500 : 100; return { A:q.A.slice(), B:q.B.slice(), A0:q.A.slice(), B0:q.B.slice(), way:q.way || "g", ss:sz, sc:.5, x:g ? cnt ? Math.min(q.A[0], q.B[0]) : q.at || 100 : 1, ch:null }; }
    if(t === 2){ const h = K === "sdt" ? q.mn ? r6(q.t / 60) : q.t : 2, r = K === "sdt" ? q.r : q.a, bk = r <= 30; const t0 = Math.max(.5, Math.round(h * 2) / 2); return { f:K === "sdt" ? q.f : "d", r, t:t0, d:r6(r * t0), sr:bk ? 2 : 10, sd:bk ? 2 : 10, st:.5, bk, ch:null }; }
    if(t === 3){ if(K === "chain") return { chain:1, x:q.b, ch:null }; const i = CTX.findIndex(z => z[0] === q.c); return i >= 0 ? { i, x:CTX[i][2], ch:null } : q.c === "own" || i < 0 ? { i:-1, own:[q.c, q.a, q.b], x:q.b, ch:null } : { i:0, x:100, ch:null }; }
    if(t === 4){ const F = q.F || 4, r = q.r || 3, big = r >= 40, c = K === "dbl" ? "taxi" : q.c; return { c, w:q.pu || FEE[c].u, F, r, x:q.n && q.n <= 6 ? q.n : 4, sF:big ? 10 : 1, sr:big ? 10 : 1, ch:null }; }
    const bk = R.Y1 <= 100, D = R.D.slice(1).map(z => z.slice()); while(D.length < 3){ const z = D[D.length - 1]; D.push([z[0] + 1, z[1]]); } const sy = bk ? 5 : 10; return { bk, D:D.map((z, i) => [clamp(Math.round(z[0] * 2) / 2, .5 * (i + 1), 8), clamp(Math.round(z[1] / sy) * sy, 0, bk ? 80 : 400)]), sy, mx:bk ? 80 : 400, up:1, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  /* tab 1: the two packets as they are now */
  function buyL(L){ const q = { kind:"buy", p:S.q.p, pu:S.q.pu, A:L.A, B:L.B, way:L.way, at:S.q.at }, R = derive(q); R.S = L.x; ["A", "B"].forEach(k => { const z = R[k]; z.at = r6(z.ot * L.x / z.sh); }); R.tie = near0(R.A.unit, R.B.unit); return [q, R]; }
  const xMax = L => L.way === "$" ? Math.max(L.A[1], L.B[1]) : Math.max(L.A[0], L.B[0]), xStp = L => L.way === "$" ? .5 : S.R.cnt ? 1 : xMax(L) <= 1000 ? 25 : 50;
  const third = L => { if(L.f === "d") L.d = r6(L.r * L.t); else if(L.f === "t") L.t = r6(L.d / L.r); else L.r = r6(L.d / L.t); return L; }, tmT = t => { const m = r6(t * 60); return isInt(m) ? hm(m) : `≈ ${hm(Math.round(m))}`; };
  const cxL = L => L.i >= 0 ? CTX[L.i] : [L.own[0], L.own[1], L.own[2], r6(L.own[2] * 3), stpO(L.own[2]), "Your own"], stpO = b => [.1, .25, .5, 1, 2, 5, 10, 25, 50].filter(s => isInt(r6(b / s)) && b / s >= 4).pop() || r6(b / 4);
  const cL = (L, v) => r6(L.F + L.r * v), spd5 = L => [[0, 0]].concat(L.D).slice(0, 3).map((a, i) => { const b = L.D[i]; return r6((b[1] - a[1]) / (b[0] - a[0])); });
  const LIVEP = {
    1:(sp, k, b, L) => { const [q, R] = buyL(L), D = triBuy(sp, b, q, R, { m:L.x, ma:1, mb:1, jo:0, v0:xStp(L) }); G.D = D; hd(sp, "x", D.X(L.x / D.win), D.yH, COL.times); },
    2:(sp, k, b, L) => { const T = L.t, one = near0(T, 1), M = { n:["Distance", "Time"], win:Math.max(1, T), pts:[{ k:"o", v:1, ta:A2(L.r, "km"), tb:"1\u00a0h", ca:L.f === "s" ? COL.ans : CB.b.c, cb:CB.d.c }] }; if(!one) M.pts.push({ k:"t", v:T, ta:A2(L.d, "km"), tb:tmT(T), ca:L.f === "d" ? COL.ans : CB.b.c, cb:L.f === "t" ? COL.ans : CB.d.c }); rateS(sp, b, M); },
    3:(sp, k, b, L) => {
      if(L.chain){ const q = S.q, R = S.R, U = R.U, win = Math.max(R.y * 1.25, q.b * 2), M = { v0:xs3(L), t0:A2(xs3(L), U[1]), n:R.n, win, pts:[{ k:"m", v:L.x, ta:A2(r6(L.x * q.a / q.b), U[0]), tm:A2(L.x, U[1]), tb:A2(r6(L.x * q.d), U[2]), ca:COL.ans, cm:COL.times, cb:COL.ans, ct:COL.times }] }; const D = triS(sp, b, M); G.D = Object.assign({ win }, D); hd(sp, "x", D.X(L.x / win), D.yH, COL.times); return; }
      const z = cxL(L), C = RC[z[0]], r = z[1] / z[2], at = near0(L.x, z[2]), M = { n:C.n, win:z[3], pts:[{ k:"p", v:z[2], ta:A2(z[1], C.a), tb:A2(z[2], C.b), ca:COL.muted, cb:COL.muted }] }; if(at) M.pts = []; M.pts.push({ k:"x", v:L.x, ta:A2(r6(r * L.x), C.a), tb:A2(L.x, C.b), ca:COL.times, cb:COL.times, ct:COL.times }); const D = rateS(sp, b, M); G.D = Object.assign({ win:z[3] }, D); hd(sp, "x", D.X(L.x / z[3]), D.y, COL.times);
    },
    4:(sp, k, b, L) => { const Z = FEE[L.c], N = v => A_(v, L.w), x = L.x, M = { n:Z.n, F:L.F, r:L.r, win:2 * x, pts:[{ k:"p", v:x, ta:A_(cL(L, x), "$"), tb:N(x), ca:CB.b.c, cb:CB.d.c }, { k:"q", v:2 * x, ta:A_(cL(L, 2 * x), "$"), tb:N(2 * x), ca:COL.ans, cb:COL.times }], tk:[], jm:[{ k:"b", on:"b", v0:x, v1:2 * x, w:"× 2", t:1 }] }; if(L.F > 0) M.pts.unshift({ k:"z", v:0, a:L.F, ta:A_(L.F, "$"), tb:"", ca:COL.step }); for(let i = 1; i < 2 * x; i++) M.tk.push({ v:i, a:L.F + L.r * i, ta:" " }); feeS(sp, b, M); },
    5:(sp, k, b, L) => { const P = [[0, 0]].concat(L.D), X1 = 8, Y1 = L.mx, M = { n:["Distance (km)", "Time (h)"], X1, Y1, xs:1, ys:L.bk ? 10 : 50, t:L.up, line:P.map(z => ({ x:z[0], y:z[1] })), join:L.up > .97 ? 1 : 0, pts:P.map((z, i) => ({ x:z[0], y:z[1], k:i, c:COL.times, o:i || L.up > .97 ? 1 : 0, tie:L.up > .97 ? .3 : 1, dot:i ? 0 : 1 })) }; const D = standS(sp, b, M); G.D = Object.assign({ up:true, win:1 }, D); if(L.up > .97) P.slice(1).forEach((z, i) => hd(sp, "c" + i, D.X(z[0]), D.Y(z[1]), COL.times));  }
  };

  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const rgS = (a, z, s) => { const o = []; for(let v = a; v <= z + 1e-9; v = r6(v + s)) o.push(v); return o; };
  const lim1 = { c:[.5, 40] }, bnd = L => ({ m:[L.ss, S.R.cnt ? 24 : L.ss * 30] });
  const CH = {
    1:[() => { const L0 = needLive(), k = pick(["A", "B"]), o = k === "A" ? "B" : "A", nm = S.R.nm; return { h:`Change only the <b>price</b> of ${nm[k]}, so that they are the same value.`, chk:L => near0(L.A[1] / L.A[0], L.B[1] / L.B[0]) && L[k][0] === L0[k][0] && L[o][0] === L0[o][0] && near0(L[o][1], L0[o][1]) }; },
       () => { const L0 = needLive(), k = S.R.other, o = S.R.best, nm = S.R.nm; return { h:`Make ${nm[k]} the better buy by changing only its <b>size</b>.`, chk:L => L[k][1] / L[k][0] < L[o][1] / L[o][0] - 1e-9 && near0(L[k][1], L0[k][1]) && near0(L[o][1], L0[o][1]) && L[o][0] === L0[o][0] }; },
       () => { const L0 = needLive(), k = pick(["A", "B"]), [m, c] = L0[k], x = pick(L0.way === "$" ? [2, 3, 5] : S.R.cnt ? [2, 3, 5] : [200, 300, 500, 50]); if(x >= xMax(L0)) return { h:"", chk:() => true }; const st = L0.way === "$" ? AH(x, "$") : AH(x, S.R.u); return { h:L0.way === "$" ? `Slide to see what <b>${st}</b> buys in each ${S.R.w}.` : `Slide to see what <b>${st}</b> costs in each ${S.R.w}.`, chk:L => near0(L.x, x) && L.way === L0.way }; }],
    2:[() => { const L0 = needLive(), d = pick(L0.bk ? [24, 30, 36, 40] : [120, 180, 200, 240, 300]), t = pick([1.5, 2, 2.5, 3, 4]), r = d / t; if(!isInt(r6(r / L0.sr))) return { h:"", chk:() => true }; return { h:`Make a trip of <b>${AH(d, "km")}</b> that takes <b>${hmH(t * 60)}</b>.`, chk:L => near0(L.d, d) && near0(L.t, t) }; },
       () => { const L0 = needLive(), r = pick(L0.bk ? [12, 16, 18, 20, 24] : [50, 60, 80, 90, 100]), t = pick([.5, 1.5, 2.5, 3]); return { h:`Set it to <b>find the distance</b>. How far is ${hmH(t * 60)} at ${kmh(r)}?`, chk:L => L.f === "d" && near0(L.r, r) && near0(L.t, t) }; },
       () => { const L0 = needLive(), r = pick(L0.bk ? [12, 20] : [60, 100]), m = pick([10, 20, 30, 40, 50, 6, 12]), d = r * m / 60; if(!isInt(r6(d / L0.sd))) return { h:"", chk:() => true }; return { h:`At ${kmh(r)}, find a distance that takes <b>${AH(m, "min")}</b>.`, chk:L => near0(L.r, r) && near0(L.t, m / 60) }; }],
    3:[() => { const L0 = needLive(); if(L0.chain){ const q = S.q, U = S.R.U, xs = rgS(xs3(L0), mx3(L0), xs3(L0)), x = pick(xs.filter(x => !near0(x, L0.x) && exA(r6(x * q.d), U[2]))); return { h:`Slide to where the ${S.R.n[2].toLowerCase()} is <b>${A2H(r6(x * q.d), U[2])}</b>.`, chk:L => near0(L.x, x) }; } const z = cxL(L0), C = RC[z[0]], xs = rgS(z[4], z[3], z[4]).filter(x => !near0(x, z[2]) && exA(r6(z[1] / z[2] * x), C.a) && (!cntR(C.a) || isInt(r6(z[1] / z[2] * x)))); if(!xs.length) return { h:"", chk:() => true }; const x = pick(xs); return { h:`Slide to where the ${C.n[0].toLowerCase()} is <b>${A2H(r6(z[1] / z[2] * x), C.a)}</b>.`, chk:L => L.i === L0.i && near0(L.x, x) }; },
       () => { const L0 = needLive(); if(L0.chain) return { h:"", chk:() => true }; const z = pick(CTX), C = RC[z[0]], xs = rgS(z[4], z[3], z[4]).filter(x => !near0(x, z[2])), x = pick(xs); return { h:`Choose <b>${z[5]}</b>. ${C.qa(A2H(x, C.b))}`, chk:L => L.i >= 0 && CTX[L.i][0] === z[0] && near0(L.x, x) }; }],
    4:[() => ({ h:"Make <b>doubling work</b>.", chk:L => L.F === 0 }),
       () => { const L0 = needLive(), F = pick(rgS(1, 8, 1)) * L0.sF, r = pick(rgS(2, 9, 1)) * L0.sr, x = L0.x; return { h:`Make ${AH(x, L0.w)} cost <b>${AH(r6(F + r * x), "$")}</b>, with something to pay first.`, chk:L => L.x === x && L.F > 0 && near0(cL(L, x), F + r * x) }; },
       () => { const L0 = needLive(); return { h:`Keep ${AH(L0.x, L0.w)}. Make twice as ${cntR(L0.w) ? "many" : "much"} cost only <b>1½ times</b> as much.`, chk:L => L.x === L0.x && L.F > 0 && near0(cL(L, 2 * L.x), 1.5 * cL(L, L.x)) }; }],
    5:[() => { const h = pick([1, .5, 2]); return { h:`Make a trip with a stop of <b>${AH(h, "h")}</b> in the middle.`, chk:L => { const v = spd5(L); return v[1] === 0 && near0(L.D[1][0] - L.D[0][0], h) && v[0] > 0 && v[2] !== 0; } }; },
       () => ({ h:"Make the last part <b>twice as fast</b> as the first part, without coming back.", chk:L => { const v = spd5(L); return v[0] > 0 && near0(v[2], 2 * v[0]); } }),
       () => ({ h:"Make a trip that <b>comes home</b>, and that has a stop.", chk:L => { const v = spd5(L); return L.D[2][1] === 0 && v[1] === 0 && v[0] > 0; } }),
       () => { const L0 = needLive(), v = L0.bk ? pick([10, 15, 20]) : pick([50, 60, 80]); return { h:`Make the first part <b>${kmh(v)}</b> and the last part <b>${kmh(L0.bk ? v / 2 + (v === 15 ? .5 : 0) === 8 ? 10 : v / 2 : v / 2 === 25 ? 40 : v / 2)}</b>.`, chk:L => { const s = spd5(L), w = L0.bk ? v / 2 + (v === 15 ? .5 : 0) === 8 ? 10 : v / 2 : v / 2 === 25 ? 40 : v / 2; return near0(s[0], v) && near0(s[2], w); } }; }]
  };
  const xs3 = L => { const q = S.q; return S.R.U[1] === "$" ? 1 : S.R.U[1] === "L" ? .5 : 1; }, mx3 = L => Math.floor(Math.max(S.R.y * 1.25, S.q.b * 2) / xs3(L)) * xs3(L);
  function can(t, c){
    const L = needLive(), ok = z => c.chk(Object.assign({}, L, z));
    if(t === 1){ for(const x of rgS(xStp(L), xMax(L), xStp(L))) if(ok({ x })) return true; for(const k of ["A", "B"]){ const [lo, hi] = bnd(L).m; for(const c1 of rgS(.5, 40, .5)) if(ok({ [k]:[L[k][0], c1] })) return true; for(const m of rgS(lo, hi, L.ss)) if(ok({ [k]:[m, L[k][1]] })) return true; } return false; }
    if(t === 2){ const b = b2(L); for(const f of ["d", "t", "s"]){ const X = f === "d" ? [rgS(...b.r), rgS(...b.t)] : f === "t" ? [rgS(...b.r), rgS(...b.d)] : [rgS(...b.d), rgS(...b.t)]; for(const p of X[0]) for(const w of X[1]) if(ok(third(f === "d" ? { f, r:p, t:w } : f === "t" ? { f, r:p, d:w } : { f, d:p, t:w }))) return true; } return false; }
    if(t === 3){ if(L.chain) return rgS(xs3(L), mx3(L), xs3(L)).some(x => ok({ x })); return CTX.some((z, i) => rgS(z[4], z[3], z[4]).some(x => ok({ i, x }))) || L.i < 0 && (z => rgS(z[4], z[3], z[4]).some(x => ok({ x })))(cxL(L)); }
    if(t === 4){ for(const F of rgS(0, 12 * L.sF, L.sF)) for(const r of rgS(L.sr, 20 * L.sr, L.sr)) if(ok({ F, r })) return true; return false; }
    return true;
  }
  const b2 = L => ({ r:[L.sr, L.bk ? 40 : 140, L.sr], t:[.5, 8, .5], d:[L.sd, L.bk ? 120 : 600, L.sd] });
  function newChal(L, t){ for(let i = 0; i < 60; i++){ const c = pick(CH[t])(); if(c.h && !c.chk(L) && !(L.ch && L.ch.h === c.h) && can(t, c)) return c; } return null; }

  function liveCard(){
    const L = needLive(), t = S.set.tab, R = S.R, c = L.ch, done = c && c.chk(L), chal = chalB(L, c && c.h, done), nm = (i, x) => `<span class="${i ? "cB" : "cA"}">${x}</span>`;
    if(t === 1){
      const [q, Z] = buyL(L), g = L.way !== "$", at = g ? AH(L.x, R.u) : AH(L.x, "$"), va = g ? A2H(Z.A.at, "$") : A2H(Z.A.at, R.u), vb = g ? A2H(Z.B.at, "$") : A2H(Z.B.at, R.u), [lo, hi] = bnd(L).m, row = k => stepr("m" + k, nm(k === "B", `${R.nm[k]}: size`), AH(L[k][0], R.u), L[k][0] - L.ss < lo - 1e-9, L[k][0] + L.ss > hi + 1e-9) + stepr("c" + k, nm(k === "B", "price"), AH(L[k][1], "$"), L[k][1] - .5 < .5 - 1e-9, L[k][1] >= 40);
      return `<div class="ovBtns">${tog("wayg", g, R.cnt ? `Same number` : "Same size")}${tog("way$", !g, "Same money")}</div>${row("A")}${row("B")}${vsay(`${at}: ${nm(0, "A")} ${va}, ${nm(1, "B")} ${vb}.<br>${Z.tie ? "They are the <b>same value</b>." : `${R.nm[Z.best]} is the better buy.`}`, Z.tie ? "good" : "ask")}${chal}`;
    }
    if(t === 2){ const b = b2(L), F = { d:() => stepr("d", "Distance", AH(L.d, "km"), L.d <= b.d[0] + 1e-9, L.d >= b.d[1] - 1e-9), t:() => stepr("t", "Time", hmH(L.t * 60), L.t <= .5, L.t >= 8), s:() => stepr("r", "Speed", kmh(L.r), L.r <= b.r[0] + 1e-9, L.r >= b.r[1] - 1e-9) }, w = { d:["Distance", A2H(L.d, "km")], t:["Time", nw(tmT(L.t))], s:["Speed", nw(`${exA(L.r, "km") ? "" : "≈ "}${plain0(rS(exA(L.r, "km") ? L.r : apV(L.r, "km"), "km", "h"))}`)] }[L.f]; return `<div class="vHead">Find the</div><div class="ovBtns">${[["d", "Distance"], ["t", "Time"], ["s", "Speed"]].map(z => tog("f" + z[0], L.f === z[0], z[1])).join("")}</div>${["d", "t", "s"].filter(z => z !== L.f).map(z => F[z]()).join("")}<div class="bigN"><small>${w[0]}</small> ${w[1]}</div>${chal}`; }
    if(t === 3){ if(L.chain){ const q = S.q, U = R.U; return `<div class="vHead">Drag the marker</div>${vsay(`${A2H(r6(L.x * q.a / q.b), U[0])} → ${A2H(L.x, U[1])} → ${A2H(r6(L.x * q.d), U[2])}`, "ask")}${vsay(`${A2H(r6(q.b * q.d / q.a), U[2])} for each ${AH(1, U[0])}`)}${chal}`; } const z = cxL(L), C = RC[z[0]], r = z[1] / z[2]; return `<div class="pool">${CTX.map((y, i) => chip("cx", i, y[5], i === L.i ? " on" : "")).join("")}${L.i < 0 || L.own ? chip("cx", -1, "This one", L.i < 0 ? " on" : "") : ""}</div>${vsay(`${A2H(r6(r * L.x), C.a)} for ${A2H(L.x, C.b)}<br>${A2H(r6(r), C.a)} for ${AH(1, C.b)}`, "ask")}${chal}`; }
    if(t === 4){ const Z = FEE[L.c], a = cL(L, L.x), b = cL(L, 2 * L.x), one = unW(L.w, 1); return `${stepr("F", "To pay first", AH(L.F, "$"), L.F <= 0, L.F >= 12 * L.sF)}${stepr("r", `For each ${one}`, AH(L.r, "$"), L.r <= L.sr, L.r >= 20 * L.sr)}${stepr("x", cntR(L.w) ? cap(L.w) : R.n && !R.P ? R.n[1] : Z.n[1], AH(L.x, L.w), L.x <= 1, L.x >= 6)}${vsay(`${AH(L.x, L.w)}: ${AH(a, "$")}<br>${AH(2 * L.x, L.w)}: ${AH(b, "$")}${L.F === 0 ? ", which is <b>double</b>. It is a rate." : `, not ${AH(2 * a, "$")}.`}`, L.F === 0 ? "good" : "ask")}${chal}`; }
    const v = spd5(L), top = L.bk ? 40 : 110, nmP = ["First part", "Second part", "Third part"], sT = s => s === 0 ? "stopped" : `${nw(`${isInt(r6(s * 10)) ? "" : "≈ "}${vs(Math.abs(s), 1)}\u00a0km/h`)}${s < 0 ? ", coming back" : ""}`, fst = Math.max(...v.map(Math.abs)); return `<div class="spL">${v.map((s, i) => `<div><span>${nmP[i]}</span><b>${sT(s)}</b></div>`).join("")}</div>${fst > top + 1e-9 ? vsay(L.bk ? "That is very fast for a bike." : `That is faster than ${kmh(110)}. Could a car do that on this trip?`, "ask") : ""}<div class="ovBtns">${tog("up", L.up < .5, "Lay it down")}</div>${chal}${met(["Walk the Graph", "../../../../interactive-tools/stage-5/algebra/walk-the-graph/", "walk a graph, and match one"])}`;
  }

  /* ---------------- hands on the board ---------------- */
  const reach = () => Math.max(27, G.u * 1.9), nearH = p => G.hd ? Object.keys(G.hd).map(k => [k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  /* a pair can be held anywhere along the line that joins its marks; the money line anywhere along it; the line that turns, near its end */
  const onTie = p => { const D = G.D; if(!D || !G.hd || !Object.keys(G.hd).length) return null; const k = Object.keys(G.hd)[0]; if(D.fee) return p[0] > D.XT(0) - 8 && p[0] < D.x1 + 20 && p[1] > D.y - lnU() * 3.4 && p[1] < D.y + Math.max(24, lnU() * 1.6) ? [k] : null; if(D.up) return null; return Math.abs(p[0] - G.hd[k][0]) < reach() && p[1] > D.y - lnU() * 3.2 && p[1] < (D.yH ? D.yH + lnU() * 1.4 : D.y + lnU() * 3.2) ? [k] : null; };
  const onCard = p => { const W = G.W1; return !!(W && W.at && Math.abs(p[0] - W.at[0]) < Math.max(26, W.chW / 2 + 6) && Math.abs(p[1] - W.at[1]) < Math.max(24, W.chH * .8)); };
  const putOpen = () => isPut() && S.votes[curId()] !== ST[S.step].put, slOpen = () => isSl() && S.votes[curId()] !== "go", liveX = () => isS(S.step, "live") && (S.set.tab === 1 || S.set.tab === 3), liveC = () => isS(S.step, "live") && S.set.tab === 5 && needLive().up > .97;
  function handDown(p){
    if(!liveOn() || mvOn()) return false;
    if(putOpen()){ const W = G.W1; if(!W) return false; if(onCard(p)){ S.drag = { chip:true, at:W.at.slice(), off:[W.at[0] - p[0], W.at[1] - p[1]], over:"", p0:p }; REST.clear(); return true; } const z = placeAt(W, p); if(z){ S.drag = { tap:z, p0:p }; return true; } return false; }
    if(liveC()){ const h = nearH(p); if(!h) return false; S.drag = { cn:+h[0].slice(1), off:[G.hd[h[0]][0] - p[0], G.hd[h[0]][1] - p[1]] }; REST.clear(); return true; }
    if(slOpen() || liveX()){ if(liveX()) needLive(); const h = nearH(p) || onTie(p); if(!h) return false; const v = slOpen() ? slV(S.step, curId()) : needLive().x; S.drag = { sl:true, dx:G.hd[h[0]][0] - p[0], dy:G.hd[h[0]][1] - p[1], v, v0:v, p0:p, live:liveX() }; REST.clear(); return true; }
    return false;
  }
  function handMove(p){
    const D = S.drag, g = G.D; if(!D) return; if(D.tap){ if(dist(p, D.p0) > 12) D.tap = "no"; return; }
    if(D.chip){ D.at = [clamp(p[0] + D.off[0], 10, G.W - 10), clamp(p[1] + D.off[1], 10, G.H - 10)]; D.over = G.W1 ? placeAt(G.W1, D.at) || placeAt(G.W1, p) : ""; REST.clear(); return; }
    if(D.cn != null && g){ const L = needLive(), i = D.cn, x = g.ix(p[0] + D.off[0]), y = g.iy(p[1] + D.off[1]), lo = i ? L.D[i - 1][0] + .5 : .5, hi = i < 2 ? L.D[i + 1][0] - .5 : 8; L.D = L.D.map((z, j) => j === i ? [clamp(Math.round(x * 2) / 2, lo, hi), clamp(Math.round(y / L.sy) * L.sy, 0, L.mx)] : z); REST.clear(); return; }
    if(D.sl && g){
      if(g.fee) D.v = clamp(D.v0 + (D.p0[0] - p[0]) / g.px, 0, g.win * 1.8); else if(g.up){ const a = Math.atan2(-(p[1] + D.dy - g.o[1]), Math.max(1e-6, p[0] + D.dx - g.o[0])); D.v = clamp(a / (Math.PI / 2), 0, 1); }
      else { const f = clamp(g.f(p[0] + D.dx), 0, 1), v = f * g.win; if(D.live){ const L = needLive(), [s, m] = S.set.tab === 1 ? [xStp(L), xMax(L)] : L.chain ? [xs3(L), mx3(L)] : [cxL(L)[4], cxL(L)[3]]; L.x = clamp(r6(Math.round(v / s) * s), s, m); } else D.v = Math.max(v, g.win * .004); } REST.clear();
    }
  }
  const flyTo = (from, to) => { REST.clear(); if(reduceMotion) return; S.mv = { from, to, t:0 }; S.run = { mv:true }; wake(); };
  function handUp(){
    const D = S.drag; if(!D) return; S.drag = null; REST.clear(); if(D.live || D.cn != null) return;
    if(D.sl){ const id = curId(), s = ST[S.step].slide, g = G.D, done = r => { S.slv = Object.assign({}, S.slv, { [id]:D.v }); S.putFrom = D.v; vote(r); S.putFrom = null; }; if(s.up){ if(D.v > .6) done("go"); else if(D.v > .02) flyTo(D.v, 0); return; }
      if(s.fee){ if(Math.abs(D.v - s.from) * g.px < 6) return; done(Math.abs(D.v - s.to) * g.px <= Math.max(12, G.u * .9) ? "go" : D.v < s.to ? "lo" : "hi"); return; }
      const f = Math.abs(D.v - s.to) / g.win; if(Math.abs(D.v - s.from) / g.win < .02) return; done(f <= (marks() ? .035 : .05) ? "go" : D.v < s.to ? "lo" : "hi"); return; }
    if(isPut()){ const pl = D.chip ? D.over : D.tap !== "no" ? D.tap : "", from = D.chip ? D.at : null; if(pl){ S.putFrom = from; vote(pl); S.putFrom = null; } else if(D.chip) flyTo(from, S.votes[curId()] || "tray"); }
  }
  function handOver(p){ if(!liveOn()) return ""; if(putOpen()) return onCard(p) ? "grab" : G.W1 && placeAt(G.W1, p) ? "pointer" : ""; if(liveC()) return nearH(p) ? "grab" : ""; return (slOpen() || liveX()) && (nearH(p) || onTie(p)) ? "grab" : ""; }
  /* a choice on a card moves the card on the board too */
  const onVote0 = onVote, runStep0 = runStep; let putWas = {};
  onVote = function(id, v, first){
    const s = ST[IDX[id]];
    /* the class chooses what the two packets share, and the rest of the question follows it */
    if(id === "same" && (v === "a" || v === "b")){ const w = v === "a" ? "g" : "$"; if(S.q.way !== w){ S.q.way = w; S.R = derive(S.q); ["sl", "a", "b", "best", "oth", "rule", "bad"].forEach(x => { delete S.votes[x]; if(S.slv) delete S.slv[x]; }); rework(); } return; }
    if(s && s.put){ workFit = ""; const w = putWas[id + qKey]; putWas = { [id + qKey]:v }; if(!first && w === v && !S.putFrom) return; flyTo(S.putFrom || (first || !w ? "tray" : w), v); return; }
    if(s && s.slide){ workFit = ""; if(v === "go"){ const from = S.putFrom != null ? S.putFrom : S.slv && S.slv[id] != null && !first ? S.slv[id] : s.slide.from; if(!near0(from, s.slide.to)) flyTo(from, s.slide.to); } return; }
    onVote0(id, v, first);
  };
  runStep = function(dt){ if(S.run && S.run.mv){ if(!S.mv) return false; S.mv.t = Math.min(1, S.mv.t + dt / (typeof S.mv.to === "number" ? ST[S.step] && ST[S.step].slide && ST[S.step].slide.up ? 1500 : 900 : 480)); REST.clear(); if(S.mv.t >= 1){ S.mv = null; return false; } return true; } return runStep0(dt); };
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, d = +v, L = needLive(); REST.clear(); S.mv = null;
    if(act === "chal") L.ch = newChal(L, t);
    else if(t === 1){
      if(act === "wayg" || act === "way$"){ const w = act.slice(3); if(L.way !== w){ L.way = w; L.x = w === "$" ? 1 : S.R.cnt ? Math.min(L.A[0], L.B[0]) : S.q.at || 100; } }
      else { const k = act.slice(1), [lo, hi] = bnd(L).m; if(k === "A" || k === "B"){ const z = L[k].slice(); if(act[0] === "m") z[0] = clamp(r6(z[0] + d * L.ss), lo, hi); else z[1] = clamp(r6(Math.round((z[1] + d * .5) * 100) / 100), .5, 40); L[k] = z; } }
      L.x = clamp(L.x, Math.min(xStp(L), xMax(L)), xMax(L));
    }
    else if(t === 2){ const b = b2(L); if(act === "fd" || act === "ft" || act === "fs"){ L.f = act[1]; const sn = (v, z) => clamp(r6(Math.round(v / z[2]) * z[2]), z[0], z[1]); if(L.f !== "d") L.d = sn(L.d, b.d); if(L.f !== "t") L.t = sn(L.t, b.t); if(L.f !== "s") L.r = sn(L.r, b.r); } else if(act === "d" || act === "t" || act === "r") L[act] = clamp(r6(L[act] + d * b[act][2]), b[act][0], b[act][1]); third(L); }
    else if(t === 3){ if(act === "cx" && !L.chain){ L.i = d; if(d < 0 && !L.own) L.i = 0; L.x = cxL(L)[2]; } }
    else if(t === 4){ if(act === "F") L.F = clamp(L.F + d * L.sF, 0, 12 * L.sF); else if(act === "r") L.r = clamp(L.r + d * L.sr, L.sr, 20 * L.sr); else if(act === "x") L.x = clamp(L.x + d, 1, 6); }
    else if(act === "up"){ goLive({ up:L.up < .5 ? 1 : 0 }, 1200); }
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get A1w(){ return A1w; },
      get A2(){ return A2; },
      get A2H(){ return A2H; },
      get AH(){ return AH; },
      get A_(){ return A_; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CHN(){ return CHN; },
      get CNT(){ return CNT; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DLN(){ return DLN; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DRAWP(){ return DRAWP; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FEE(){ return FEE; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LIVEP(){ return LIVEP; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIXS(){ return MIXS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P1(){ return P1; },
      get P2(){ return P2; },
      get PCN(){ return PCN; },
      get PC_(){ return PC_; },
      get PER(){ return PER; },
      get PER1(){ return PER1; },
      get PN(){ return PN; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get RC(){ return RC; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RT(){ return RT; },
      get RTt(){ return RTt; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SAY(){ return SAY; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGL(){ return SGL; },
      get SMU(){ return SMU; },
      get SPD2(){ return SPD2; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STO(){ return STO; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get S_(){ return S_; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TR2(){ return TR2; },
      get TW(){ return TW; },
      get UN(){ return UN; },
      get USES(){ return USES; },
      get UW(){ return UW; },
      get UWR(){ return UWR; },
      get V5(){ return V5; },
      get VF(){ return VF; },
      get VW(){ return VW; },
      get WH(){ return WH; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get aA(){ return aA; },
      get aAH(){ return aAH; },
      get aH(){ return aH; },
      get aT(){ return aT; },
      get aX(){ return aX; },
      get absR(){ return absR; },
      get acrS(){ return acrS; },
      get addBad(){ return addBad; },
      get amH(){ return amH; },
      get amL(){ return amL; },
      get amLT(){ return amLT; },
      get amT(){ return amT; },
      get amX(){ return amX; },
      get amXL(){ return amXL; },
      get amtF(){ return amtF; },
      get amtS(){ return amtS; },
      get an(){ return an; },
      get ansOne(){ return ansOne; },
      get apV(){ return apV; },
      get asDec(){ return asDec; },
      get ask2(){ return ask2; },
      get askD(){ return askD; },
      get askR(){ return askR; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get b2(){ return b2; },
      get bad4(){ return bad4; },
      get barP(){ return barP; },
      get bigT(){ return bigT; },
      get bigU(){ return bigU; },
      get blend(){ return blend; },
      get bnd(){ return bnd; },
      get boardS(){ return boardS; },
      get boxAt(){ return boxAt; },
      get boxC(){ return boxC; },
      get boxJ(){ return boxJ; },
      get boxOf(){ return boxOf; },
      get boxP(){ return boxP; },
      get boxS(){ return boxS; },
      get braceS(){ return braceS; },
      get brkS(){ return brkS; },
      get buildSteps(){ return buildSteps; },
      get buyL(){ return buyL; },
      get buyW(){ return buyW; },
      get cL(){ return cL; },
      get calledBack(){ return calledBack; },
      get can(){ return can; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellV(){ return cellV; },
      get cents(){ return cents; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntR(){ return cntR; },
      get coV(){ return coV; },
      get colB(){ return colB; },
      get colP(){ return colP; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cxL(){ return cxL; },
      get dOf(){ return dOf; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dblS(){ return dblS; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dnlF(){ return dnlF; },
      get dnlS(){ return dnlS; },
      get doC(){ return doC; },
      get doN(){ return doN; },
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
      get exA(){ return exA; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fA(){ return fA; },
      get fB(){ return fB; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fadeF(){ return fadeF; },
      get fadeW(){ return fadeW; },
      get feeS(){ return feeS; },
      get firstLive(){ return firstLive; },
      get flipQ(){ return flipQ; },
      get flyTo(){ return flyTo; },
      get foot(){ return foot; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frmS(){ return frmS; },
      get gBtn(){ return gBtn; },
      get gW(){ return gW; },
      get gapOf(){ return gapOf; },
      get gcd(){ return gcd; },
      get ghoS(){ return ghoS; },
      get goPath(){ return goPath; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hcfL(){ return hcfL; },
      get hd(){ return hd; },
      get hdN(){ return hdN; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiV(){ return hiV; },
      get hitB(){ return hitB; },
      get hm(){ return hm; },
      get hmH(){ return hmH; },
      get holdA(){ return holdA; },
      get idAt(){ return idAt; },
      get inS(){ return inS; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isPut(){ return isPut; },
      get isS(){ return isS; },
      get isSl(){ return isSl; },
      get jmpS(){ return jmpS; },
      get kSig(){ return kSig; },
      get kmh(){ return kmh; },
      get labsS(){ return labsS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layB(){ return layB; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lim1(){ return lim1; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get listW(){ return listW; },
      get liveAt(){ return liveAt; },
      get liveC(){ return liveC; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveX(){ return liveX; },
      get lnS(){ return lnS; },
      get lnU(){ return lnU; },
      get lookBack(){ return lookBack; },
      get lotsN(){ return lotsN; },
      get low1(){ return low1; },
      get lvOf(){ return lvOf; },
      get lw(){ return lw; },
      get mT(){ return mT; },
      get makeQ(){ return makeQ; },
      get marks(){ return marks; },
      get met(){ return met; },
      get midS(){ return midS; },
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
      get mkFee(){ return mkFee; },
      get money(){ return money; },
      get mul(){ return mul; },
      get mvOn(){ return mvOn; },
      get mx3(){ return mx3; },
      get mxH(){ return mxH; },
      get nP(){ return nP; },
      get namL(){ return namL; },
      get nameS(){ return nameS; },
      get near0(){ return near0; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nm5(){ return nm5; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get okA(){ return okA; },
      get okBuy(){ return okBuy; },
      get okMin(){ return okMin; },
      get okQ(){ return okQ; },
      get on(){ return on; },
      get onAct(){ return onAct; },
      get onCard(){ return onCard; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onTie(){ return onTie; },
      get onVote(){ return onVote; },
      get onVote0(){ return onVote0; },
      get oneText(){ return oneText; },
      get oneW(){ return oneW; },
      get opF(){ return opF; },
      get optsL(){ return optsL; },
      get otherW(){ return otherW; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get overS(){ return overS; },
      get pBack(){ return pBack; },
      get pBuy(){ return pBuy; },
      get pChain(){ return pChain; },
      get pDbl(){ return pDbl; },
      get pE(){ return pE; },
      get pFee(){ return pFee; },
      get pH(){ return pH; },
      get pN(){ return pN; },
      get pPath(){ return pPath; },
      get pT(){ return pT; },
      get pTrip(){ return pTrip; },
      get pTwo(){ return pTwo; },
      get pX(){ return pX; },
      get packS(){ return packS; },
      get packT(){ return packT; },
      get part(){ return part; },
      get partN(){ return partN; },
      get partOf(){ return partOf; },
      get partW(){ return partW; },
      get pathR(){ return pathR; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgC(){ return pgC; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pksS(){ return pksS; },
      get plL(){ return plL; },
      get plS(){ return plS; },
      get placeAt(){ return placeAt; },
      get plain(){ return plain; },
      get plain0(){ return plain0; },
      get planP(){ return planP; },
      get plotAt(){ return plotAt; },
      get pr4(){ return pr4; },
      get putId(){ return putId; },
      get putOpen(){ return putOpen; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rP(){ return rP; },
      get rS(){ return rS; },
      get rTx(){ return rTx; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rateS(){ return rateS; },
      get rawS(){ return rawS; },
      get reach(){ return reach; },
      get readAmt(){ return readAmt; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renU(){ return renU; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rgS(){ return rgS; },
      get rightA(){ return rightA; },
      get ringG(){ return ringG; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roundTo(){ return roundTo; },
      get rows(){ return rows; },
      get rulS(){ return rulS; },
      get runStep(){ return runStep; },
      get runStep0(){ return runStep0; },
      get rv(){ return rv; },
      get rvC(){ return rvC; },
      get sAmt(){ return sAmt; },
      get sameU(){ return sameU; },
      get save(){ return save; },
      get say4(){ return say4; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setW(){ return setW; },
      get sgU(){ return sgU; },
      get shT(){ return shT; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideS(){ return sideS; },
      get side_(){ return side_; },
      get signed(){ return signed; },
      get simR(){ return simR; },
      get sizeH(){ return sizeH; },
      get sizeT(){ return sizeT; },
      get skewS(){ return skewS; },
      get slOpen(){ return slOpen; },
      get slOpenAt(){ return slOpenAt; },
      get slV(){ return slV; },
      get slideTo(){ return slideTo; },
      get smU(){ return smU; },
      get spd5(){ return spd5; },
      get spreadX(){ return spreadX; },
      get standS(){ return standS; },
      get stepr(){ return stepr; },
      get stepsBack(){ return stepsBack; },
      get stepsBuy(){ return stepsBuy; },
      get stepsChain(){ return stepsChain; },
      get stepsDbl(){ return stepsDbl; },
      get stepsFee(){ return stepsFee; },
      get stepsFor(){ return stepsFor; },
      get stepsPath(){ return stepsPath; },
      get stepsSay(){ return stepsSay; },
      get stepsSdt(){ return stepsSdt; },
      get stepsTrip(){ return stepsTrip; },
      get stepsTwo(){ return stepsTwo; },
      get stepsWhich(){ return stepsWhich; },
      get stopLive(){ return stopLive; },
      get story2(){ return story2; },
      get stpO(){ return stpO; },
      get stripS(){ return stripS; },
      get sumL(){ return sumL; },
      get sumS(){ return sumS; },
      get tH(){ return tH; },
      get tS(){ return tS; },
      get tabR(){ return tabR; },
      get tabW(){ return tabW; },
      get tabX(){ return tabX; },
      get third(){ return third; },
      get ticks0(){ return ticks0; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tmT(){ return tmT; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triBuy(){ return triBuy; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uW(){ return uW; },
      get unW(){ return unW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unk(){ return unk; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get worthS(){ return worthS; },
      get writeStep(){ return writeStep; },
      get wrongs(){ return wrongs; },
      get xMax(){ return xMax; },
      get xStp(){ return xStp; },
      get xs3(){ return xs3; },
      get zoneS(){ return zoneS; }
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

const f1q = v => v.toFixed(1), gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(f => f(g)).join("") + (inner || "")); }, PTH = p => `(${vs(p[0])}, ${vs(p[1])})`;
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
  return `<g class="mkH" tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${D !== "x" ? A(0, -1) + A(0, 1) : ""}${D !== "y" ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const padBtns = s => (s.btns ? s.btns(s.st) : []).map(b => `<div class="pbR" role="group" aria-label="${esc(plainT(b.lab))}"><span class="pbL">${b.lab}</span><span class="pbB">${b.opts.map(([v, w]) => { const on = s.st[b.k] === v, r = isDone(s) && s.ans && s.ans[b.k] === v && !(b.mute && b.mute(s)); return `<button type="button" class="cfB${on ? " on" : ""}${isDone(s) ? r ? " right" : on ? " wrong" : "" : ""}" data-pb="${b.k}|${v}" aria-pressed="${on}"${isDone(s) ? " disabled" : ""}><span>${w}</span></button>`; }).join("")}</span></div>`).join("");
const padMsg = s => s.tell ? s.tell(s.st) : "";
function padHTML(s){
  const done = isDone(s), pl = Object.assign({}, s.plane, { cls:"plotS mkS" + (s.tap ? " tapS" : ""), svgA:' id="plotS"', aria:s.plane.aria || "A grid. Drag what is on it, or choose it with the Tab key and move it with the arrow keys." });
  return `<div class="plotQ mk pad${done ? " done" : ""}">${gridF(pl, s.lay, `<g id="plotG">${padInner(s)}</g><g id="plotH">${padHands(s)}</g>`)}<div class="pbS" id="padB">${padBtns(s)}</div>` + (done ? "" : `<div class="plotF"><span id="plotM" aria-live="polite">${padMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`;
}
function bindPad(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = padInner(s); (s.hs || []).forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = padAt(s, H); if(!e) return; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = padMsg(s); $("plotX").disabled = !s.moved; $("padB").innerHTML = padBtns(s); bindB(); if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const bindB = () => $("padB").querySelectorAll("[data-pb]").forEach(b => b.addEventListener("click", () => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v) : Object.assign(cl(s.st), { [k]:v }); s.moved = true; redraw(); const n = $("padB").querySelector(`[data-pb="${k}|${v}"]`); if(n) n.focus({ preventScroll:true }); }));
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return [(e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z]; };
  const move = (i, x, y) => { const n = s.hs[i].put(cl(s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (X, Y) => { const D = (s.hs || []).map((H, i) => { const p = H.at(s.st), o = H.off || [0, 0]; return [Math.min(Math.hypot(g.X(clamp(p[0], x0, x1)) + o[0] - X, g.Y(clamp(p[1], y0, y1)) + o[1] - Y), H.near ? H.near(s.st, X, Y, g) + 6 : 1e9), i]; }).sort((a, b) => a[0] - b[0]); return D.length && D[0][0] <= (s.tap ? 24 : 34) ? D[0][1] : -1; };
  svg.addEventListener("pointerdown", e => {
    const [X, Y] = px(e), i = grab(X, Y); if(i < 0){ dr = { tap:true, X, Y }; return; }
    e.preventDefault(); const p = s.hs[i].at(s.st), [x, y] = g.un(X, Y); dr = { i, dx:p[0] - x, dy:p[1] - y, X, Y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  /* a finger on something that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && grab(...px(t)) >= 0) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || dr.tap) return; const [X, Y] = px(e), [x, y] = g.un(X, Y); if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i); });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; svg.classList.remove("drag"); if(!d || !d.tap || !s.tap) return; const [X, Y] = px(e); if(Math.hypot(X - d.X, Y - d.Y) > 9) return; const [x, y] = g.un(X, Y); if(x < x0 - .3 || x > x1 + .3 || y < y0 - .3 || y > y1 + .3) return; const n = s.tap(cl(s.st), x, y); if(n){ s.st = n; s.moved = true; redraw(); } });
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

/* =====================================================================
   WHAT THE RATES PAPERS SHARE — amounts and rates as they are written, a
   line with amounts above and below it, two packets with their prices, a
   distance–time graph, a graph to draw by dragging its points, and a form
   that asks for something else when its first choice changes. The amounts
   and the stories are the teaching tools': Can You Stack Them? (CY) and Is
   It Worth It? (IW).
   ===================================================================== */
/* Is It Worth It? knows a few more things that are counted (pizzas, turns, yen) */
const RX = IW || CY, { A_, AH, rS, unW, sgU, cntR, okA } = RX;
const cyQ = (q, o) => mqR("cy", q, Object.assign({ same:false }, o)), iwQ = (q, o) => mqR("iw", q, Object.assign({ same:false }, o));
/* the rate that is typed: 80 km/h, $3.50/kg */
const rF = (ans, a, b, L, o) => { const w = cntR(b) ? `per\u00a0${sgU(b)}` : null; return a === "$" ? Fr_(ans, L, Object.assign({ unit:w || `/${b}`, pre:"$" }, o || {})) : Fr_(ans, L, Object.assign({ unit:w ? `${a} ${w}` : `${a}/${b}` }, o || {})); };
const rRow = (lab, ans, a, b, L) => rowF(lab, rF(ans, a, b, L), a === "$" ? { pre:() => "$" } : {});
/* an amount that is typed after its $ */
const nA = (o, ans, u, L) => NUMQ(o, [Fa(ans, u, L)], u === "$" ? "$@0@" : "@0@"), nR = (o, ans, a, b, L) => NUMQ(o, [rF(ans, a, b, L)], a === "$" ? "$@0@" : "@0@");
const goR = (v, u) => cntR(u) && v !== 1 ? "go with" : "goes with", eqD = (t, v, dp) => near(v, r6(Math.round(v * 10 ** (dp || 2)) / 10 ** (dp || 2))) ? "=" : "≈", isC = v => isInt(r6(v * 100)), lowT = z => z.charAt(0).toLowerCase() + z.slice(1), pick2 = L => shuffle(L).slice(0, 2);
/* 135 min → 2 h 15 min */
const hmA = m => { const h = Math.floor(r6(m / 60)), r = r6(m - 60 * h); return nbH(h && r ? `${h}\u00a0h ${vs(r)}\u00a0min` : h ? `${h}\u00a0h` : `${vs(r)}\u00a0min`); };
/* times such as 1.5 h, said the way people say them */
const hW = h => isInt(h) ? AH(h, "h") : hmA(r6(h * 60)), kmHr = v => rS(v, "km", "h");
/* a line with its numbers above and below: M = [[where, above, below]…], names as short as they can be */
const lineR = (M, n, u) => dlineQ(M, { n:[u ? `${n[0]} (${u[0]})` : n[0], u ? `${n[1]} (${u[1]})` : n[1]], x0:u ? 128 : 0, aria:`A double number line: ${n[0]} above, ${n[1]} below` });
/* a ratio table with two rows: names and cells. A letter in a cell is something to find */
/* the row says what is counted (Tickets), so a cell says 3, not 3 tickets; a measurement keeps its unit */
const tabU = t => String(t).replace(/^(<span class="n[bw]">)?([\d.\u202f]+)[\s\u00a0]+[a-z]{4,}(<\/span>)?$/, "$2");
const tab2 = (n, C) => tabH(null, [0, 1].map(i => [n[i]].concat(C.map(c => /^[A-C]$/.test(c[i]) ? `<b class="qmL">${c[i]}</b>` : tabU(c[i])))), "rtT r2");

/* ---------- two packets with their prices ----------
   P = [{ n name, pk "bag" | "box" | "bottle" | "jar", s size, c price, x a line under the price }…] */
function packsQ(P, row){
  /* in a row: a small packet, with its size and its price beside it */
  if(row){ const C_ = [CB.b, CB.d], W1 = 208; let s = ""; P.forEach((p, i) => { const C = C_[i], x = 8 + i * (W1 + 14), S = `fill="${C.f}" stroke="${C.c}" stroke-width="2.4" stroke-linejoin="round"`, cx = x + 28, L = String(p.s).split("|"), z = Math.min(20, ...L.map(t => 132 / chW(t, 1)));
      s += p.pk === "bottle" ? `<path d="M${cx - 7} 8h14v11q0 5 9 9q5 3 5 9v33q0 5 -5 5h-32q-5 0 -5 -5v-33q0 -6 5 -9q9 -4 9 -9z" ${S}/>` : p.pk === "jar" ? `<rect x="${cx - 20}" y="10" width="40" height="10" rx="3" ${S}/><rect x="${cx - 24}" y="20" width="48" height="55" rx="8" ${S}/>` : p.pk === "bag" ? `<path d="M${cx - 25} 10l5 5l5 -5l5 5l5 -5l5 5l5 -5l5 5l5 -5l5 5l5 -5l3 60q0 5 -5 5h-46q-5 0 -5 -5z" ${S}/>` : `<rect x="${cx - 25}" y="10" width="50" height="65" rx="5" ${S}/><path d="M${cx - 25} 24h50" stroke="${C.c}" stroke-width="1.8" fill="none"/>`;
      s += txG(cx, 56, p.n.slice(-1), 22, C.i, "middle", "ui") + L.map((t, k) => txG(x + 66, 27 + k * 17, t, k ? Math.min(z, 15) : z, C.i, "start")).join(""); const pw = Math.max(66, chW(p.c, 19) + 18), y = L.length > 1 ? 52 : 40; s += `<rect x="${x + 64}" y="${y}" width="${f1n(pw)}" height="29" rx="7" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.6"/>` + txG(x + 64 + pw / 2, y + 21, p.c, 19, "#0f172a"); if(p.x) s += txG(x + 64, y + 45, p.x, 14, COLR.mut, "start", "ui"); });
    return svgQ(2 * W1 + 30, P.some(p => p.x) ? 94 : 84, s, "pkR", P.map(p => `${p.n}: ${String(p.s).replace("|", " ")} for ${p.c}${p.x ? `, ${p.x.toLowerCase()}` : ""}`).join(". ")); }
  const w = 150, g = 26, H0 = 118; let s = "", x = 8; const C_ = [CB.b, CB.d]; const sub = P.some(p => p.x);
  P.forEach((p, i) => { const C = C_[i], cx = x + w / 2, y = 34, S = `fill="${C.f}" stroke="${C.c}" stroke-width="2.6" stroke-linejoin="round"`;
    s += txG(cx, 20, p.n, 18, C.i, "middle", "ui");
    s += p.pk === "bottle" ? `<path d="M${cx - 12} ${y}h24v18q0 8 16 14q8 4 8 14v${H0 - 56}q0 8 -8 8h-56q-8 0 -8 -8v-${H0 - 56}q0 -10 8 -14q16 -6 16 -14z" ${S}/>` : p.pk === "jar" ? `<rect x="${cx - 34}" y="${y + 4}" width="68" height="16" rx="5" ${S}/><path d="M${cx - 38} ${y + 20}h76q8 4 8 12v${H0 - 42}q0 10 -10 10h-72q-10 0 -10 -10v-${H0 - 42}q0 -8 8 -12z" ${S}/>` : p.pk === "bag" ? `<path d="M${cx - 44} ${y + 4}l8 8l8 -8l9 8l9 -8l10 8l10 -8l9 8l9 -8l8 8l8 -8l6 ${H0 - 8}q0 6 -6 6h-88q-6 0 -6 -6z" ${S}/>` : `<rect x="${cx - 48}" y="${y + 4}" width="96" height="${H0 - 4}" rx="7" ${S}/><path d="M${cx - 48} ${y + 24}h96" stroke="${C.c}" stroke-width="1.8" fill="none"/>`;
    const L = String(p.s).split("|"), wid = { bottle:62, jar:82, bag:84, box:86 }[p.pk], z = Math.min(L.length > 1 ? 16 : 20, ...L.map(t => wid / chW(t, 1))), y0 = y + H0 * .62; L.forEach((t, k) => { s += txG(cx, y0 + (k - (L.length - 1) / 2) * 19 + 6, t, z, C.i, "middle"); });
    const pt = y + H0 + 12, pw = Math.max(74, chW(p.c, 21) + 22); s += `<rect x="${f1n(cx - pw / 2)}" y="${pt}" width="${f1n(pw)}" height="34" rx="8" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.8"/>` + txG(cx, pt + 24, p.c, 21, "#0f172a"); if(p.x) s += txG(cx, pt + 54, p.x, 14.5, COLR.mut, "middle", "ui"); x += w + g; });
  return svgQ(x - g + 8, 34 + H0 + 12 + 34 + (sub ? 26 : 8), s, "pkP", P.map(p => `${p.n}: ${String(p.s).replace("|", " ")} for ${p.c}`).join(". "));
}

/* ---------- distance–time graphs ----------
   P = [[speed, hours]…] (a speed of 0 is a stop, less than 0 is coming back) → D = [[time, distance]…]
   o: { d0 where it starts, lab letters on the parts, X, Y where the scales end, xg, yg one square, xe, ye how often a number is written, c colour, more:[{ D, c, h }] other people, bare no numbers } */
const dPts = (P, d0, t0) => { const D = [[t0 || 0, d0 || 0]]; P.forEach(([v, h]) => { const z = D[D.length - 1]; D.push([r6(z[0] + h), r6(z[1] + v * h)]); }); return D; };
PARSE_MSG.pad = "Drag the points first.";
const DTC = { a:"#0d9488", b:"#6d28d9" };
function dtScale(Ds, o){
  o = o || {}; const T = Math.max(...Ds.flat().map(z => z[0])), Y = Math.max(...Ds.flat().map(z => z[1])), flat = o.lab && Ds[0].some((p, i) => i && p[1] === Y && Ds[0][i - 1][1] === Y), xg = o.xg || (Ds.flat().some(z => !isInt(z[0])) || T <= 4 ? .5 : 1), X = o.X || Math.max(Math.ceil(T - 1e-9), 2), all = Ds.flat().map(z => z[1]), st = o.yg || [1, 2, 5, 10, 20, 25, 50].find(s => Y / s <= 10 && all.every(v => isInt(r6(v / s)))) || [1, 2, 5, 10, 20, 25, 50].find(s => Y / s <= 10) || 50;
  return { X, xg, xe:o.xe || Math.round(1 / xg), yg:st, ye:o.ye || (Y / st > 6 ? 2 : 1), Y:o.Y || (Math.ceil(Y / st - 1e-9) + (flat ? 1 : 0)) * st };
}
function dtPlane(Ds, o){
  o = o || {}; const z = dtScale(Ds, o), nx = z.X / z.xg, ny = z.Y / z.yg, W = o.W || 360, H = o.H || 220, sq = W / nx, sqy = H / ny;
  return Object.assign({ win:[0, z.X, 0, z.Y], xg:z.xg, yg:z.yg, xe:z.xe, ye:z.ye, sq, sqy, fs:14, xt:o.bare ? "Time" : "Time (h)", yt:o.bare ? "Distance from home" : o.yt || "Distance (km)", cls:"dtS" }, o.bare ? { xf:() => "", yf:() => "" } : {}, { aria:o.aria || "A distance–time graph" });
}
const plG2 = (g, D, c, o) => { o = o || {}; return `<polyline points="${D.map(p => f1n(g.X(p[0])) + "," + f1n(g.Y(p[1]))).join(" ")}" fill="none" stroke="${c}" stroke-width="${o.sw || 3.6}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>` + (o.dots === false ? "" : D.map(p => `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="${o.r || 5}" fill="${c}" stroke="#fff" stroke-width="1.6"/>`).join("")); };
function dtG(P, o){       // a letter for each part: o.lab
  o = o || {}; const D = Array.isArray(P[0]) && o.pts ? P : dPts(P, o.d0), Ds = [D].concat((o.more || []).map(z => z.D)), pl = dtPlane(Ds, o), g = planeGeo(pl); let h = "";
  (o.more || []).forEach(z => { h += plG2(g, z.D, z.c, { dots:o.dots !== false, dash:z.dash }); }); h += plG2(g, D, o.c || DTC.a, { dots:o.dots !== false });
  /* the letter of a part stands over its middle, on the side with more room */
  if(o.lab) D.slice(1).forEach((b, i) => { const a = D[i], up = b[1] >= a[1], flat = b[1] === a[1], x = g.X((a[0] + b[0]) / 2), y = g.Y((a[1] + b[1]) / 2); const rt = !flat && (!up || x - 30 < g.X(0)); h += txG(x + (flat ? 0 : rt ? 15 : -15), flat ? y - 12 : up && rt ? Math.min(y + 16, g.Y(0) - 7) : y - 6, "ABCDE"[i], 19, COLR.p, "middle", "halo ui"); });
  [{ D, c:o.c || DTC.a, h:o.h, at:o.at, a:o.a, dx:o.dx, dy:o.dy }].concat(o.more || []).forEach(z => { if(z.h){ const e = z.at || z.D[z.D.length - 1]; h += txG(clamp(g.X(e[0]) + (z.dx == null ? -8 : z.dx), 20, g.W - 6), clamp(g.Y(e[1]) + (z.dy == null ? -10 : z.dy), 16, g.H), z.h, 17, z.c, z.a || "end", "halo ui"); } });
  return planeSVG(pl, h);
}
/* a small one with no numbers, for a choice: P in a frame of 10 by 10 */
function miniG(P){
  const X = x => 26 + x * 17.6, Y = y => 122 - y * 9.4; let h = ""; for(let i = 1; i <= 5; i++) h += lnG(X(i * 2), Y(0), X(i * 2), Y(10), "#dbe3ee", 1); for(let i = 1; i <= 4; i++) h += lnG(X(0), Y(i * 2.5), X(10), Y(i * 2.5), "#dbe3ee", 1);
  h += `<path d="M26 14V122H212" fill="none" stroke="${COLR.line}" stroke-width="2"/><path d="M26 8l-4.5 9h9zM218 122l-9 -4.5v9z" fill="${COLR.line}"/>` + txG(44, 20, "Distance", 15.5, COLR.line, "start", "halo ui") + txG(114, 144, "Time", 15.5, COLR.line, "middle", "ui");
  return svgQ(222, 150, h + `<polyline points="${P.map(p => f1n(X(p[0])) + "," + f1n(Y(p[1]))).join(" ")}" fill="none" stroke="${DTC.a}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`, "dtS miG", "A small distance–time graph");
}
/* the words for a trip, a part at a time: [[words, speed, hours]…] → “rides 40 km in 2 h, stops for 1 h, and then rides 30 km in 1 h 30 min” */
const listTh = L => L.length < 2 ? L.join("") : L.length === 2 ? `${L[0]}, and then ${L[1]}` : `${L.slice(0, -1).join(", ")}, and then ${L[L.length - 1]}`;

/* ---------- a graph to draw: drag each point across to its time and up to its distance ----------
   o the question · D the right points (the first one stays) · z: { chk(points) → true or a message (when more than one graph is right), sx, sy the snaps, dt: { X, Y, xg, yg, … }, back:[{ D, c, h }] graphs that are there already, tell(points) } */
function DRAWQ(o, D, z){
  z = z || {}; const n = D.length - 1, pl = dtPlane([D].concat((z.back || []).map(b => b.D)), Object.assign({ W:372, H:232 }, z.dt || {})), [, X, , Y] = pl.win, sx = z.sx || pl.xg, sy = z.sy || pl.yg, st = { P:[D[0].slice()].concat(upTo(n).map(i => [r6(Math.round(X * (i + 1) / (n + 1) / sx) * sx), 0])) };
  for(let i = 1; i <= n; i++) if(st.P[i][0] <= st.P[i - 1][0]) st.P[i][0] = r6(st.P[i - 1][0] + sx);
  const nm = i => n === 1 ? "The end of the trip" : `Point ${i}`, hs = upTo(n).map(j => { const i = j + 1; return { name:nm(i), at:s => s.P[i], put:(s, x, y) => { const lo = s.P[i - 1][0] + sx, hi = i < n ? s.P[i + 1][0] - sx : X; if(lo > hi + 1e-9) return null; s.P[i] = [r6(clamp(Math.round(x / sx) * sx, lo, hi)), r6(clamp(Math.round(y / sy) * sy, 0, Y))]; return s; }, dir:"xy", c:DTC.b, step:[sx, sy], say:s => `${plainT(hW(s.P[i][0]))}, ${vs(s.P[i][1])} km` }; });
  const same = (a, b) => a.length === b.length && a.every((p, i) => near(p[0], b[i][0]) && near(p[1], b[i][1]));
  const it = PADQ(o, { plane:pl, lay:(z.back || []).map(b => g => plG2(g, b.D, b.c || COLR.soft, { dash:"8 6", dots:false, sw:3 }) + (b.h ? txG(g.X(b.D[b.D.length - 1][0]) - 8, g.Y(b.D[b.D.length - 1][1]) - 10, b.h, 16, COLR.mut, "end", "halo ui") : "")), st, hs, ans:{ P:D },
    draw:(s, g, how) => plG2(g, s.P, how === "ok" || how === "ans" ? COLR.ok : how === "bad" ? "#64748b" : DTC.a, { dash:how === "ans" ? null : how === "bad" ? "7 6" : null, dots:how === "ans" || how === "ok" }) + (how ? "" : `<circle cx="${f1n(g.X(s.P[0][0]))}" cy="${f1n(g.Y(s.P[0][1]))}" r="5.4" fill="${DTC.a}" stroke="#fff" stroke-width="1.6"/>`),
    tell:s => z.tell ? z.tell(s.P) : s.P.slice(1).map((p, i) => `<span class="nb">${n === 1 ? "" : `<i class="ptI">${i + 1}</i>`}${plainT(hW(p[0]))}, ${vs(p[1])} km</span>`).join(" &nbsp; "),
    chk:s => z.chk ? z.chk(s.P) : same(s.P, D) ? true : wrongD(s.P, D, z) }); it.sig = o.sig || JSON.stringify(D); it.steps[0].back1 = z.back ? z.back.map(b => ({ D:b.D, h:b.h, c:COLR.soft, dash:"8 6" })) : null; return it;
}
/* what is wrong with a drawing: the first part that isn't right */
function wrongD(P, D, z){
  const n = D.length - 1, nth = i => n === 1 ? "the trip" : `the ${["first", "second", "third", "fourth"][i - 1]} part`; if(P.slice(1).every(p => p[1] === 0)) return "Drag the points up to their distances as well as across.";
  for(let i = 1; i <= n; i++){ const p = P[i], d = D[i], a = P[i - 1], b = D[i - 1]; if(near(p[0], d[0]) && near(p[1], d[1])) continue; const mine = [r6(p[0] - a[0]), r6(p[1] - a[1])], want = [r6(d[0] - b[0]), r6(d[1] - b[1])];
    if(want[1] === 0 && mine[1] !== 0) return `In ${nth(i)} nobody moves, so the distance stays the same. Make it flat.`; if(want[1] < 0 && mine[1] >= 0) return `In ${nth(i)} the distance from the start gets smaller, so the line goes down.`;
    if(!near(mine[0], want[0])) return near(p[0], want[0]) && i > 1 ? `Point ${i} is at ${hW(p[0])}. But ${nth(i)} takes ${hW(want[0])} <b>more</b>, so it ends later.` : `Look at the time: ${nth(i)} should take ${hW(want[0])}, and yours takes ${hW(mine[0])}.`;
    return i > 1 && near(p[1], want[1]) && want[1] > 0 ? `Point ${i} is at ${AH(p[1], "km")}. But ${nth(i)} is ${AH(want[1], "km")} <b>more</b>.` : `Look at the distance at ${hW(d[0])}: yours is ${AH(p[1], "km")}.`; }
  return "";
}

/* ---------- a form whose other lines depend on its first choice ----------
   R0 the first row: every one of its choices is right. alt = { choice: rows } */
function ALTQ(o, R0, alt, def){ const it = FORMQ(o, [Object.assign({}, R0, { ans:null })]), s = it.steps[0]; s.alt = alt; s.def = def; it.calc = !!o.calc; return it; }
function swapAlt(it, s, v){ s.rows = [Object.assign({}, s.rows[0], { ans:v })].concat(s.alt[v]); s.fields = s.rows.map(r => r.field || null); s.vals = s.rows.map(() => ""); s.picks = { 0:v }; s.marks = null; if(it.mq){ it.mq = Object.assign({}, it.mq, { way:v }); picDirty = true; } }
/* =====================================================================
   DISTANCE–TIME GRAPHS (dt) — read one, find the speeds on it, match it
   with a story, and (from Medium) draw one by dragging its points. The
   model is the last tab of Is It Worth It?: the kilometres stand up off
   the line and every pair becomes a point. NESA dot points 12 to 14.
   ===================================================================== */
const DV = { walk:["walks", [3, 4, 5, 6], 5], bike:["rides", [10, 15, 20], 5], car:["drives", [40, 50, 60, 70, 80, 90, 100], 10] };
/* a trip. sh: g goes on, s stops, b comes all the way back. H how long the moving parts may take */
function dtMk(c, sh, H, o){
  o = o || {}; const V = DV[c][1], gap = c === "car" ? 20 : c === "bike" ? 5 : 1;
  return until(() => { let d = 0; const P = []; for(const k of sh){ if(k === "g"){ const v = pick(V), h = pick(H); P.push([v, h]); d = r6(d + v * h); } else if(k === "s") P.push([0, pick(o.Hs || (H.some(h => !isInt(h)) ? [.5, 1, 1.5] : [1, 2]))]); else { const h = pick(H); P.push([-r6(d / h), h]); d = 0; } } return P; },
    P => { const D = dPts(P), T = D[D.length - 1][0], Y = Math.max(...D.map(z => z[1])), z = dtScale([D]), mv = P.filter(p => p[0]); return T <= (o.T || 6) && Y <= (c === "walk" ? 16 : c === "bike" ? 60 : 300) && D.every(p => isInt(p[1]) && isInt(r6(p[1] / z.yg))) && P.every(p => isInt(p[0]) && (p[0] >= 0 || -p[0] <= Math.max(...V) && -p[0] >= Math.min(...V))) && mv.every((p, i) => !i || Math.abs(Math.abs(p[0]) - Math.abs(mv[i - 1][0])) >= gap) && (!o.ok || o.ok(P, D)); });
}
const dtC = l => pick(l === "sweet" ? ["bike", "walk", "bike"] : ["bike", "walk", "car", "car"]), dAt = (D, t) => { const i = D.findIndex((z, j) => j && z[0] >= t - 1e-9); if(i < 0) return D[D.length - 1][1]; const [a, b] = [D[i - 1], D[i]]; return r6(a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0])); };
const dkm = v => AH(v, "km"), PLACE = { walk:"home", bike:"home", car:"home" }, dtWho = () => pick(PEOPLE), nthP = (i, n) => n === 2 ? ["first", "second"][i] : n === 3 ? ["first", "middle", "last"][i] : ["first", "second", "third", "last"][i], LT = "ABCDE";
/* the model: the tool’s own graph for this trip */
const tripQ = (c, P, l, o) => iwQ({ kind:"trip", c:c === "walk" ? "own" : c, P, l:LVE[l], home:P.some(z => z[0] < 0) ? 1 : 0 }, o);
/* a part of the trip, in words */
const partW = (c, [v, h], who, o) => v === 0 ? `stops for ${hW(h)}` : o && o.sp ? v < 0 ? `${DV[c][0]} home at ${kmHr(-v)}` : `${DV[c][0]} at ${kmHr(v)} for ${hW(h)}` : v < 0 ? `${DV[c][0]} home in ${hW(h)}` : `${DV[c][0]} ${o && o.more ? `another ${dkm(r6(v * h))}` : dkm(r6(v * h))} in ${hW(h)}`;
const tripW = (c, P, who, o) => `${who} ${listTh(P.map((z, i) => partW(c, z, who, Object.assign({ more:i > 0 && P.slice(0, i).some(q => q[0] > 0) }, o))))}.`;

/* ---------- read it ---------- */
function dtRead(level){
  const c = dtC(level), sh = level === "sweet" ? pick(["g", "gs", "gg"]) : pick(["gsg", "gsb", "gg", "gb"]), P = dtMk(c, sh, level === "sweet" ? [1, 2, 3] : [1, 2, 1.5]); if(!P) return null; const D = dPts(P), T = D[D.length - 1][0], z = dtScale([D]), who = dtWho(), home = P.some(p => p[0] < 0);
  const f = level === "mild" && !home && half(), ts = upTo(Math.round(T / z.xg)).map(i => r6((i + 1) * z.xg)), t = pick(ts.filter(t => { const d = dAt(D, t), i = P.findIndex((p, j) => t <= D[j + 1][0] + 1e-9); return d > 0 && isInt(d) && isInt(r6(d / z.yg * 2)) && (level !== "sweet" || isInt(t)) && (!f || P[i][0] > 0 && !D.some(q => near(q[0], t))); })); if(t == null) return null; const d = dAt(D, t), pic = dtG(P), sig = [c, JSON.stringify(P), t, f].join();
  if(f) return nA({ cat:"dt-read", key:"rt", calc:false, q:`The graph shows ${who}’s trip. When is ${who} <b>${dkm(d)}</b> from home?`, pic, sig, why:() => `Go across from ${dkm(d)} to the graph, and then down. It is after ${hW(t)}.` }, t, "h", [[d, "That is the distance. Read the time under the graph."], [r6(t + z.xg), "Go straight down from the graph to the time."], [r6(t - z.xg), "Go straight down from the graph to the time."], [r6(t * 60), "That is in minutes. The answer is in hours."]]);
  return nA({ cat:"dt-read", key:"rd", calc:false, q:`The graph shows ${who}’s trip. How far from home is ${who} after <b>${hW(t)}</b>?`, pic, sig, why:() => `Go up from ${hW(t)} to the graph, and then across. It is at ${dkm(d)}.` }, d, "km", [[t, "That is the time. Read the distance on the side."], [D[D.length - 1][1], `That is at the end of the trip, after ${plainT(hW(T))}.`], [r6(d + z.yg), "Look at the numbers up the side again."], [r6(d - z.yg), "Look at the numbers up the side again."], [r6(d / 2), "Look at how much one square is worth."], [r6(d * 2), "Look at how much one square is worth."]]);
}
/* pairs from the graph into a table */
function dtTab(level){
  const c = dtC(level), P = dtMk(c, pick(["gg", "gsg", "gs"]), [1, 2], { T:5 }); if(!P) return null; const D = dPts(P), T = D[D.length - 1][0], z = dtScale([D]), ts = upTo(T).map(i => i + 1).filter(t => isInt(dAt(D, t)) && isInt(r6(dAt(D, t) / z.yg))); if(ts.length < 3) return null; const S = ts.slice(0, 4), k = shuffle(S.map((_, i) => i)).slice(0, 2).sort(), who = dtWho();
  return FORMQ({ cat:"dt-read", key:"tab", q:`This is ${who}’s trip. What are A and B in the table? ${tab2(["Time (h)", "Distance (km)"], S.map((t, i) => [vs(t), k.includes(i) ? "AB"[k.indexOf(i)] : vs(dAt(D, t))]))}`, pic:dtG(P), sig:[c, JSON.stringify(P), k].join(), why:() => k.map((i, j) => `After ${AH(S[i], "h")} the graph is at ${dkm(dAt(D, S[i]))}, so ${"AB"[j]} is ${vs(dAt(D, S[i]))}.`).join(" ") }, k.map((i, j) => rowA(`${"AB"[j]} =`, dAt(D, S[i]), "km", [[S[i], "That is the time."], [r6(dAt(D, S[i]) + z.yg), "Look at the numbers up the side again."], [r6(dAt(D, S[i]) - z.yg), "Look at the numbers up the side again."]])));
}
/* the stop */
function dtStop(level){
  const c = dtC(level), P = dtMk(c, level === "sweet" ? pick(["gsg", "gsg", "gsb"]) : pick(["gsg", "gsb"]), level === "sweet" ? [1, 2] : [1, 1.5, 2, .5]); if(!P) return null; const D = dPts(P), i = P.findIndex(p => !p[0]), [a, b] = [D[i], D[i + 1]], who = dtWho(), h = P[i][1], pic = dtG(P), sig = [c, JSON.stringify(P)].join(), why = () => `The flat part is the stop: time goes on, but the distance stays at ${dkm(a[1])}. It goes from ${hW(a[0])} to ${hW(b[0])}, so it lasts ${hW(h)}.`;
  const sl = [[b[0], `That is when ${who} sets off again.`], [a[0], `That is when ${who} stops.`], [a[1], "That is a distance."]];
  if(level === "sweet") return nA({ cat:"dt-read", key:"stop", calc:false, q:`${who} stops for a rest on this trip. How long is the rest?`, pic, sig, why }, h, "h", sl);
  return FORMQ({ cat:"dt-read", key:"stop2", q:`${who} stops for a rest on this trip.`, pic, sig, why }, [rowA("How far from home is the stop?", a[1], "km", [[D[D.length - 1][1], "That is the end of the trip."], [h, "That is a time."]]), rowA("How long is it?", h, "h", sl)]);
}

/* ---------- how fast? ---------- */
function dtSpeed(level){
  const c = level === "sweet" ? pick(["bike", "car", "bike"]) : pick(["bike", "car", "car"]), sh = level === "sweet" ? pick(["g", "gs"]) : level === "mild" ? pick(["gsg", "gg"]) : level === "medium" ? pick(["gsg", "gg"]) : "gsb", H = level === "sweet" ? [2, 3, 4] : level === "mild" ? [1, 2, 3] : [1.5, 2.5, .5, 2], P = dtMk(c, sh, H); if(!P) return null;
  const mv = P.map((p, i) => i).filter(i => P[i][0]), i = level === "spicy" ? P.length - 1 : level === "sweet" ? 0 : pick(mv.filter(j => P[j][1] !== 1).length ? mv.filter(j => P[j][1] !== 1) : mv), D = dPts(P), [v, h] = P[i], s = Math.abs(v), d = r6(s * h), who = c === "car" ? pick(PEOPLE) : "Zoe", n = P.length, one = n === 1; if(level !== "sweet" && h === 1) return null;
  const why = () => `${one ? "It" : `Part ${LT[i]}`} goes ${v < 0 ? "down" : "up"} ${dkm(d)} in ${hW(h)}. What goes with ${AH(1, "h")}? ${isInt(h) ? nbH(`${vs(d)} ÷ ${vs(h)} = ${vs(s)}`) : h === .5 ? nbH(`${vs(d)} × 2 = ${vs(s)}`) : `${hW(h)} is ${vs(h * 2)} half hours, with ${dkm(r6(d / h / 2))} in each`}, so it is ${kmHr(s)}.${v < 0 ? " The line goes down because the distance from home gets smaller." : ""}`;
  return nR(Object.assign({ cat:"dt-spd", key:level === "spicy" ? "home" : "sp", calc:false, q:one ? `The graph shows a trip at a steady speed. How fast is it?` : level === "spicy" ? `${who} ${DV[c][0]} out, stops, and then comes home. How fast is the trip <b>home</b>?` : `How fast is part <b>${LT[i]}</b> of this trip?`, pic:dtG(P, { lab:!one }), sig:[c, JSON.stringify(P), i].join(), why }, tripQ(c, P, level, { after:true, land:"sp" + i })), s, "km", "h",
    [[d, `That is how far it goes in ${plainT(hW(h))}.`], [r6(D[i + 1][1] / D[i + 1][0]), i ? `That is from the start of the trip. Look at part ${LT[i]} only: how far, and how long?` : "Check it again."], [r6(D[i + 1][1] / h), i ? `Part ${LT[i]} doesn’t start at 0 km. How far does it go?` : "Check it again."], [r6(d / D[i + 1][0]), i ? `Part ${LT[i]} doesn’t start at 0 h. How long does it take?` : "Check it again."], [r6(d * h), "Find what goes with 1 h."], [r6(h / d), "That divides the other way round."]].filter(z => z[1] !== "Check it again."));
}
/* which part is the fastest? */
function dtFast(level){
  const c = dtC("mild"), P = dtMk(c, level === "sweet" ? "gg" : pick(["ggg", "gsgg", "gsg"]), level === "sweet" ? [1, 2] : [1, 1.5, 2, .5], { ok:P => { const m = P.filter(p => p[0]).map(p => p[0]), f = Math.max(...m); return m.filter(v => v === f).length === 1 && m.filter(v => v === Math.min(...m)).length === 1; } }); if(!P) return null; const D = dPts(P), V = P.map(p => p[0]), slow = level === "mild" && half(.4), w = slow ? V.indexOf(Math.min(...V.filter(v => v))) : V.indexOf(Math.max(...V)), who = dtWho();
  const L = P.map((p, i) => i === w ? null : [`Part ${LT[i]}`, p[0] === 0 ? `Part ${LT[i]} is flat: ${who} has stopped.` : slow ? `Part ${LT[i]} is steeper than part ${LT[w]}, so it is faster.` : i === P.length - 1 ? `It ends the highest, so it is the furthest. But part ${LT[w]} is steeper.` : `Part ${LT[w]} is steeper.`]).filter(Boolean);
  return CH({ cat:"dt-spd", key:slow ? "slow" : "fast", q:slow ? `In which part is ${who} moving the <b>slowest</b>?` : `In which part is ${who} the <b>fastest</b>?`, pic:dtG(P, { lab:true }), sig:[c, JSON.stringify(P)].join(), why:() => `The ${slow ? "least steep part that isn’t flat" : "steepest part"} is ${LT[w]}: ${dkm(r6(P[w][0] * P[w][1]))} in ${hW(P[w][1])}. Steeper means more km for each hour.` }, [[`Part ${LT[w]}`]].concat(L), 4);
}

/* ---------- graphs and stories ----------
   shapes in a frame of 10 by 10. d what it says */
const SHP = {
  gsb:[[[0, 0], [3, 8], [6, 8], [10, 0]], "goes away, stops and comes back"], gs:[[[0, 0], [5, 8], [10, 8]], "goes away and then stops"], Gg:[[[0, 0], [3, 7], [10, 9.5]], "is fast at first and then slow"], gG:[[[0, 0], [7, 2.5], [10, 9.5]], "is slow at first and then fast"], gsg:[[[0, 0], [3.5, 4.5], [6, 4.5], [10, 9.5]], "goes, stops and goes on"],
  b:[[[0, 9], [10, 0]], "starts a long way away and comes home"], gb:[[[0, 0], [5, 8.5], [10, 0]], "goes away and comes straight back"], gbG:[[[0, 0], [2, 3], [4, 0], [10, 9.5]], "turns back near the start and then goes all the way"], g:[[[0, 0], [10, 9]], "keeps the same speed"], sg:[[[0, 0], [4, 0], [10, 9]], "waits at home first and then goes"], bs:[[[0, 9], [6, 0], [10, 0]], "comes home and then stays there"]
};
const STR = [
  ["gsb", n => `${n} walks to a friend’s house, stays for a while, and walks home.`], ["gsb", n => `${n} rides to the beach, has a swim, and rides home again.`], ["gs", n => `${n} walks to school, and stays there.`], ["gs", n => `${n} rides to the park, and then sits and reads.`], ["Gg", n => `${n} runs, gets tired, and walks the rest of the way.`], ["Gg", n => `${n} rides on a flat road, and then slowly up a long hill.`], ["gG", n => `${n} walks to the bus stop, and then goes on by bus.`], ["gG", n => `${n} drives slowly through a town, and then fast on the highway.`],
  ["gsg", n => `${n} rides, stops to fix a tyre, and then rides on.`], ["gsg", n => `${n} drives, stops for lunch, and then drives further.`], ["b", n => `${n} leaves a friend’s house, and walks home at a steady speed.`], ["gb", n => `${n} walks to the letterbox on the corner, and straight back home.`], ["gbG", n => `${n} sets off for school, goes back for a lunch box, and then goes all the way.`], ["sg", n => `${n} waits at home for the rain to stop, and then rides to the shops.`], ["bs", n => `${n} walks home from school, and stays at home.`]
];
const shpS = k => miniG(SHP[k][0]), LVS = { sweet:["gsb", "gs", "gsg", "gb"], mild:["Gg", "gG", "gsg", "gsb", "b", "sg", "gb"], medium:["gbG", "Gg", "gG", "bs", "sg", "b", "gb"], spicy:["gbG", "bs", "Gg", "sg", "b"] };
/* the graphs that are easy to mix up with this one */
const NEAR_ = { gsb:["gs", "gb", "gsg"], gs:["gsb", "gsg", "g"], Gg:["gG", "gs", "g"], gG:["Gg", "sg", "g"], gsg:["gs", "gsb", "Gg"], b:["g", "gb", "bs"], gb:["b", "gsb", "g"], gbG:["gb", "gsg", "gG"], sg:["gG", "gsg", "gs"], bs:["gs", "b", "gsb"] };
function dtMatch(level){
  const k = pick(LVS[level]), who = dtWho(), S = pick(STR.filter(s => s[0] === k))[1](who), W = NEAR_[k].slice(0, 3);
  return CH({ cat:"dt-sty", key:"match", gph:true, q:`${S} Which graph shows how far ${who} is from home?`, sig:"m" + k + plainT(S).length, why:() => `The right graph ${SHP[k][1]}.` }, [[{ svg:shpS(k), name:cap(SHP[k][1]) }]].concat(W.map(w => [{ svg:shpS(w), name:cap(SHP[w][1]) }, `That graph ${SHP[w][1]}.`])), level === "sweet" ? 3 : 4);
}
function dtStory(level){
  const k = pick(LVS[level]), who = dtWho(), W = NEAR_[k].concat(["gs", "gsb", "gb", "Gg"]).filter((w, i, L) => w !== k && w !== "g" && L.indexOf(w) === i).slice(0, 3), T = z => pick(STR.filter(s => s[0] === z))[1](who);
  return CH({ cat:"dt-sty", key:"story", q:`The graph shows how far ${who} is from home. Which story fits?`, pic:dtG(SHP[k][0], { pts:true, X:10, Y:10, xg:10 / 8, yg:2.5, bare:true, W:300, H:170 }), sig:"s" + k, why:() => `The graph ${SHP[k][1]}.` }, [[T(k)]].concat(W.map(w => [T(w), `That story ${SHP[w][1]}.`])), level === "sweet" ? 3 : 4);
}
/* what is happening in each part? */
function dtMean(level){
  const c = dtC(level), P = dtMk(c, level === "sweet" ? pick(["gsb", "gsg"]) : pick(["gsgb", "gsb", "gsgs", "gbs"]), [1, 2, 1.5], { T:7 }); if(!P) return null; const who = dtWho(), K = P.map(p => p[0] > 0 ? "g" : p[0] < 0 ? "b" : "s"), labs = [["g", "Going\u00a0away"], ["s", "Stopped"], ["b", "Coming\u00a0back"]], W = { g:"goes up, so the distance from home gets bigger", s:"is flat: time goes on, but the distance stays the same", b:"goes down, so the distance from home gets smaller" };
  return SORTQ({ cat:"dt-sty", key:"mean", keep:true, q:`The graph shows how far ${who} is from home. What is ${who} doing in each part?`, pic:dtG(P, { lab:true, yt:"Distance from home (km)" }), sig:[c, JSON.stringify(P)].join(), nudge:"Read what the upright line measures.", why:() => K.map((k, i) => K.indexOf(k) === i ? `${K.map((q, j) => q === k ? LT[j] : "").filter(Boolean).join(" and ")} ${K.filter(q => q === k).length > 1 ? W[k].replace("goes", "go").replace("is flat", "are flat") : W[k]}.` : "").filter(Boolean).join(" ") }, K.map((k, i) => [`Part ${LT[i]}`, k]), labs);
}
/* a graph that can’t be a trip */
function dtCan(level){
  const bad = pick([[[[0, 0], [4, 5], [4, 9], [10, 9]], "goes straight up: that is two places at the same time"], [[[0, 0], [7, 5], [4, 8.5], [10, 9.5]], "goes back to the left: that is going back in time"], [[[0, 0], [5, 3], [5, 9.5]], "goes straight up: that is two places at the same time"]]), W = shuffle(["gsb", "gs", "gsg", "gb", "b", "Gg"]).slice(0, 3);
  return CH({ cat:"dt-sty", key:"can", gph:true, q:"Three of these graphs could show a trip. Which one <b>can’t</b>?", sig:JSON.stringify(bad[0]), why:() => `The one that can’t ${bad[1]}. A graph can go up, down or along, but it always moves to the right.` }, [[{ svg:miniG(bad[0]), name:"A graph that " + bad[1].split(":")[0] }]].concat(W.map(w => [{ svg:shpS(w), name:cap(SHP[w][1]) }, `That can happen: it ${SHP[w][1]}.`])), 4);
}

/* ---------- two people ---------- */
function dtTwo(level){
  const [a, b] = pick2(PEOPLE), sp = level === "spicy";
  if(!sp){ const z = until(() => { const [r1, r2] = pick2([10, 15, 20, 25]), T = pick([2, 3, 4]); return { r1, r2, T }; }, z => Math.max(z.r1, z.r2) * z.T <= 80); if(!z) return null; const { r1, r2, T } = z, t = rnd(1, T - 1) + (half(.4) ? .5 : 0), D1 = [[0, 0], [T, r1 * T]], D2 = [[0, 0], [T, r2 * T]], gap = r6(Math.abs(r1 - r2) * t); if(!isInt(gap) || !isInt(r6(r1 * t / 5)) || !isInt(r6(r2 * t / 5)) || t >= T) return null; const F_ = r1 > r2 ? a : b, S_ = r1 > r2 ? b : a;
    return FORMQ({ cat:"dt-spd", key:"two", q:`${a} and ${b} leave the same place at the same time.`, pic:dtG(D1, { pts:true, dots:false, h:a, at:[T * .8, r1 * T * .8], dx:r1 > r2 ? -10 : 10, a:r1 > r2 ? "end" : "start", dy:r1 > r2 ? -8 : 20, more:[{ D:D2, c:DTC.b, dash:"11 7", h:b, at:[T * .8, r2 * T * .8], dx:r2 > r1 ? -10 : 10, a:r2 > r1 ? "end" : "start", dy:r2 > r1 ? -8 : 20 }], xg:.5, yg:Math.max(r1, r2) * T > 50 ? 10 : 5 }), sig:[r1, r2, T, t].join(), why:() => `After ${hW(t)}, ${F_} has gone ${dkm(r6(Math.max(r1, r2) * t))} and ${S_} ${dkm(r6(Math.min(r1, r2) * t))}, so they are ${dkm(gap)} apart. ${F_} is faster: ${kmHr(Math.max(r1, r2))}, not ${kmHr(Math.min(r1, r2))}.` },
      [rowPick("Who is faster?", [[F_], [S_, `${F_}’s line is steeper: more km for each hour.`]], half() ? [0, 1] : [1, 0]), rowA(`How far apart are they after ${hW(t)}?`, gap, "km", [[r6(r1 * t), `That is how far ${a} has gone.`], [r6(r2 * t), `That is how far ${b} has gone.`], [Math.abs(r1 - r2) * T, `That is after ${plainT(hW(T))}.`]]), rRow(`How fast is ${F_}?`, Math.max(r1, r2), "km", "h", [[Math.max(r1, r2) * T, `That is the distance after ${plainT(hW(T))}.`], [Math.min(r1, r2), `That is ${S_}.`]])]); }
  /* one leaves later and catches up, or they come from two towns */
  const from = half(), z = until(() => { if(from){ const L = pick([60, 80, 100, 120]), t = pick([1, 1.5, 2, 2.5]), d = pick([20, 30, 40, 50, 60]); return { L, t, d, r1:d / t, r2:(L - d) / t }; } const w = pick([.5, 1]), t = pick([2, 2.5, 3, 4]), d = pick([20, 30, 40, 60]); return { w, t, d, r1:d / t, r2:d / (t - w) }; }, z => [z.r1, z.r2].every(v => isInt(v) && v >= 8 && v <= 40) && z.r1 !== z.r2); if(!z) return null; const { t, d, r1, r2 } = z;
  if(from){ const T1 = z.L / r1, T2 = z.L / r2, X = Math.ceil(Math.min(Math.max(T1, T2), t + 1.5)), D1 = [[0, 0], [Math.min(T1, X), Math.min(z.L, r1 * X)]], D2 = [[0, z.L], [Math.min(T2, X), Math.max(0, z.L - r2 * X)]];
    return FORMQ({ cat:"dt-spd", key:"meet", q:`${a} rides from Ashfield to Birchwood, ${dkm(z.L)} away. ${b} leaves Birchwood at the same time and rides to Ashfield. (The towns are made up.)`, pic:dtG(D1, { pts:true, dots:false, h:a, at:[t * .5, d * .5], a:"start", dx:10, dy:16, more:[{ D:D2, c:DTC.b, dash:"11 7", h:b, at:[t * .5, z.L - r2 * t * .5], a:"start", dx:10, dy:-6 }], X, Y:z.L, xg:.5, yg:10, yt:"Distance from Ashfield (km)" }), sig:[z.L, t, d].join(), why:() => `The lines cross at ${hW(t)} and ${dkm(d)}, so they are in the same place then. ${b} has gone from ${dkm(z.L)} down to ${dkm(d)}: ${dkm(z.L - d)} in ${hW(t)}, which is ${kmHr(r2)}.` },
      [rowA("They meet after", t, "h", [[d, "That is the distance."]]), rowA("How far from Ashfield do they meet?", d, "km", [[z.L - d, "That is how far from Birchwood."], [t, "That is the time."]]), rRow(`${b}’s speed`, r2, "km", "h", [[r1, `That is ${a}.`], [r6(d / t), `${b} doesn’t start at 0 km. How far has ${b} gone when they meet?`]])]); }
  const X = Math.min(6, Math.ceil(t + 1)), e = until(() => X, v => true), D1 = [[0, 0], [e, r1 * e]], D2 = [[z.w, 0], [Math.min(e, z.w + Math.ceil(r1 * e / 10) * 10 / r2), Math.min(r2 * (e - z.w), Math.ceil(r1 * e / 10) * 10)]];
  return FORMQ({ cat:"dt-spd", key:"catch", q:`${a} sets off first. ${b} leaves the same place later, and goes the same way.`, pic:dtG(D1, { pts:true, dots:false, h:a, at:[t * .55, r1 * t * .55], a:"end", dx:-8, dy:-10, more:[{ D:D2, c:DTC.b, dash:"11 7", h:b, at:[z.w + (t - z.w) * .5, d * .5], a:"start", dx:12, dy:14 }], X:e, Y:Math.ceil(Math.max(r1 * e, D2[1][1]) / 10) * 10, xg:.5, yg:10 }), sig:[z.w, t, d].join(), why:() => `${b}’s line starts at ${hW(z.w)}. The lines cross at ${hW(t)}, ${dkm(d)} from the start. By then ${b} has been going for ${hW(r6(t - z.w))}, so the speed is ${kmHr(r2)}.` },
    [rowA(`How much later does ${b} leave?`, z.w, "h", [[z.w * 60, "That is in minutes. The answer is in hours."]]), rowA(`${b} catches up after`, t, "h", [[r6(t - z.w), `That is how long ${b} has been going. When is it on the graph?`], [d, "That is the distance."]]), rRow(`${b}’s speed`, r2, "km", "h", [[r1, `That is ${a}.`], [r6(d / t), `${b} left ${plainT(hW(z.w))} later, so it took less time.`]])]);
}

/* ---------- the whole trip ---------- */
function dtAvg(level){
  const c = pick(["bike", "car"]), sp = level === "spicy", P = dtMk(c, sp ? "gsb" : "gsg", [1, 1.5, 2, .5, 2.5], { ok:(P, D) => { const t = D[D.length - 1][0], d = sumR(P.map(p => Math.abs(p[0]) * p[1])); return isInt(r6(d / t)); } }); if(!P) return null; const D = dPts(P), T = D[D.length - 1][0], d = r6(sumR(P.map(p => Math.abs(p[0]) * p[1]))), av = r6(d / T), mv = P.filter(p => p[0]), md = r6((Math.abs(mv[0][0]) + Math.abs(mv[1][0])) / 2), st = P.find(p => !p[0])[1], who = c === "bike" ? "Zoe" : dtWho();
  const slA = [[md, "That is halfway between the two speeds. Use the whole distance and the whole time."], [r6(d / (T - st)), "The stop is part of the time."], [r6(D[1][1] / T), sp ? "There and back is twice as far." : "That is only the first part of the distance."]];
  const why = () => `${sp ? `There and back is ${nbH(`2 × ${dkm(D[1][1])}`)} = ${dkm(d)}` : `The whole trip is ${dkm(d)}`}, and it takes ${hW(T)}, with the stop. ${nbH(`${vs(d)} ÷ ${vs(T)} = ${vs(av)}`)}, so it is ${kmHr(av)}.`, o = { cat:"dt-avg", key:"avg", calc:true, q:`What is ${who}’s average speed for the <b>whole trip</b>?`, pic:dtG(P), sig:[c, JSON.stringify(P)].join(), why, ...tripQ(c, P, "spicy", { after:true, land:"av" }) };
  if(sp) return nR(Object.assign(o, { q:`${who} ${DV[c][0]} out, stops, and comes home. What is the average speed for the <b>whole trip</b>, there and back?` }), av, "km", "h", slA);
  return FORMQ(o, [rowA("Distance", d, "km", [[D[1][1], "That is only the first part."]]), rowA("Time", T, "h", [[r6(T - st), "The stop is part of the time."]]), rRow("Average speed", av, "km", "h", slA)]);
}
/* how far altogether, and how far from home? */
function dtTot(level){
  const c = pick(["bike", "car", "walk"]), P = dtMk(c, level === "spicy" ? "gsb" : pick(["gsb", "gb"]), [1, 1.5, 2, .5]); if(!P) return null; let P2 = P; if(half(.6)){ const last = P[P.length - 1], h = last[1]; P2 = until(() => { const e = pick([.5, 1, 1.5].filter(x => x < h)); return e ? P.slice(0, -1).concat([[last[0], e]]) : P; }, Q_ => { const D = dPts(Q_), z = dtScale([D]); return D.every(p => isInt(p[1]) && isInt(r6(p[1] / z.yg))); }) || P; }
  const D = dPts(P2), top = Math.max(...D.map(z => z[1])), e = D[D.length - 1][1], tot = r6(top + top - e), who = dtWho();
  return FORMQ({ cat:"dt-avg", key:"tot", q:`The graph shows how far ${who} is from home.`, pic:dtG(P2, { yt:"Distance from home (km)" }), sig:[c, JSON.stringify(P2)].join(), why:() => `${who} goes ${dkm(top)} out, and then ${dkm(r6(top - e))} back: ${dkm(tot)} altogether. That ends ${e ? dkm(e) : `at home, ${dkm(0)}`} from home.`.replace(`at home, ${dkm(0)} from home`, `at home`) }, [rowA("How far from home at the end?", e, "km", [[top, "That is the furthest away. Look at the end of the graph."], [tot, "That is how far altogether."]]), rowA("How far altogether?", tot, "km", [[top, "That is only the way out. The way back counts as well."], [e, "That is how far from home it ends."], [r6(top + e), "Coming back, count how much the graph goes down."]])]);
}

/* ---------- draw one ---------- */
function dtDraw(level){
  const c = pick(["bike", "bike", "car", "walk"]), who = dtWho(), sp = level === "spicy", sh = sp ? pick(["gsb", "gsg", "ggb"]) : pick(["gsg", "gsb", "gg", "gsg"]), P = dtMk(c, sh, sp ? [1, 1.5, 2, .5] : [1, 2, 1.5, 1], { T:5.5, ok:(P, D) => { const z = dtScale([D]); return D.every(p => isInt(r6(p[1] / z.yg))); } }); if(!P) return null; const D = dPts(P), T = D[D.length - 1][0], Y = Math.max(...D.map(z => z[1])), z = dtScale([D]), X = Math.min(6, Math.ceil(T + .5)), Yt = Math.ceil(Y / z.yg + 1) * z.yg, tb = !sp && half(.35), sig = [c, JSON.stringify(P), tb].join();
  const pts = `The points are ${listAnd(D.slice(1).map(p => nbH(`(${vs(p[0])} h, ${vs(p[1])} km)`)))}.`;
  return DRAWQ({ cat:"dt-draw", key:tb ? "dtab" : sp ? "dsp" : "dst", q:tb ? `Draw the graph of this trip. Drag each point to its place. ${tab2(["Time (h)", "Distance (km)"], D.map(p => [vs(p[0]), vs(p[1])]))}` : `${tripW(c, P, who, { sp })} Draw the graph of the distance from home.`, sig, why:() => tb ? pts : `${sp ? P.map((p, i) => p[0] > 0 ? `${kmHr(p[0])} for ${hW(p[1])} is ${dkm(r6(p[0] * p[1]))}.` : p[0] < 0 ? `${dkm(D[i][1])} home at ${kmHr(-p[0])} takes ${hW(p[1])}.` : "").filter(Boolean).join(" ") + " " : ""}${pts}` }, D, { dt:{ X, Y:Yt, xg:.5, yg:z.yg } });
}
/* draw another person’s trip on the same grid */
function dtDrawF(level){
  const v = pick(level === "medium" ? ["dbl", "half", "late"] : ["late", "less", "dbl2"]), a = pick(PEOPLE), b = pick(PEOPLE.filter(n => n !== a)), r = pick(v === "half" ? [20, 30] : v === "dbl" || v === "dbl2" ? [10, 15] : [10, 15, 20]), X = 4, T = v === "late" ? 3 : pick([3, 4]), A = [[0, 0], [T, r * T]], back = [{ D:A, h:a }];
  if(v === "dbl" || v === "half" || v === "dbl2"){ const m = v === "half" ? .5 : v === "dbl" ? 2 : 1.5, r2 = r6(r * m); if(!isInt(r2)) return null; const e = until(() => pick([2, 1, 3, 4]), t => r2 * t <= 60 && isInt(r2 * t / 5)); if(!e) return null; const Y = Math.max(60, r * T), D = [[0, 0], [e, r2 * e]], w = m === 2 ? "twice as fast" : m === .5 ? "half as fast" : "1½ times as fast";
    return DRAWQ({ cat:"dt-draw", key:"f" + v, q:`The dashed line is ${a}’s trip. ${b} leaves at the same time, and goes <b>${w}</b>. Drag the point to draw ${b}’s trip.`, sig:[v, r, T].join(), why:() => `${a} goes ${dkm(r)} in ${AH(1, "h")}, so ${b} goes ${dkm(r2)} in ${AH(1, "h")}. Any point on that line works, such as ${nbH(`(${vs(e)} h, ${vs(r2 * e)} km)`)}.` }, D, { back, dt:{ X, Y, xg:.5, yg:5, ye:2 }, chk:P => { const [t, d] = P[1]; if(d === 0) return "Drag the point up as well as across."; const s = d / t; return near(s, r2) ? true : near(s, r) ? `That is the same speed as ${a}.` : near(s, r / m) ? `That is ${m > 1 ? "slower" : "faster"} than ${a}, not ${m > 1 ? "faster" : "slower"}.` : `That is ${kmHr(cN2(s))}. ${a} goes at ${kmHr(r)}.`; } }); }
  if(v === "late"){ const w = level === "medium" ? 1 : pick([.5, 1.5]); if(!isInt(r * (4 - w) / 5) && w !== .5) return null; const e = 4, D = [[0, 0], [w, 0], [e, r6(r * (e - w))]]; if(!isInt(r6(D[2][1] / 5))) return null;
    return DRAWQ({ cat:"dt-draw", key:"flate", q:`The dashed line is ${a}’s trip. ${b} leaves <b>${hW(w)} later</b>, and goes at the <b>same speed</b>. Draw ${b}’s trip.`, sig:[v, r, w].join(), why:() => `${b} stays at ${dkm(0)} until ${hW(w)}. After that the line goes up just as steeply as ${a}’s, so the two lines are parallel: ${dkm(r)} for each hour.` }, D, { back, dt:{ X, Y:Math.max(r * 4, 60), xg:.5, yg:5, ye:2 }, chk:P => { const [p, q] = [P[1], P[2]]; if(p[1] !== 0) return `${b} hasn’t left yet at first, so the first part stays at 0 km.`; if(!near(p[0], w)) return `${b} should leave after ${hW(w)}. Yours leaves after ${hW(p[0])}.`; const s = (q[1] - p[1]) / (q[0] - p[0]); return near(s, r) ? true : `The time is right. But ${b} should go as fast as ${a}, ${kmHr(r)}, and yours goes at ${kmHr(cN2(s))}.`; } }); }
  const e = 3, up = 15; const D = [[0, 0], [e, r * e - up]]; if(D[1][1] <= 0) return null; return DRAWQ({ cat:"dt-draw", key:"fless", q:`The dashed line is ${a}’s trip. ${b} leaves at the same time, and is <b>${dkm(up)} behind</b> ${a} after ${AH(3, "h")}. Draw ${b}’s trip, at a steady speed.`, sig:[v, r].join(), why:() => `After ${AH(3, "h")} ${a} is at ${dkm(r * 3)}, so ${b} is at ${dkm(r * 3 - up)}. The line goes from 0 through that point.` }, D, { back:[{ D:[[0, 0], [4, r * 4]], h:a }], dt:{ X, Y:Math.max(60, r * 4), xg:.5, yg:5, ye:2 }, chk:P => { const [t, d] = P[1]; return near(d / t, (r * 3 - up) / 3) ? true : near(t, 3) ? `After ${AH(3, "h")} ${a} is at ${dkm(r * 3)}. How far along is ${b}?` : `Look at ${AH(3, "h")}: ${b} should be at ${dkm(r * 3 - up)} then.`; } });
}
const cN2 = v => r6(Math.round(v * 10) / 10);
/* any graph that fits */
function dtMake(level){
  const v = pick(["stop", "fast", "avg"]), who = dtWho(), seg = P => P.slice(1).map((p, i) => [r6(p[0] - P[i][0]), r6(p[1] - P[i][1])]), X = 5, base = { X, Y:80, xg:.5, yg:10, ye:2 };
  if(v === "stop"){ const T = 4, Y = pick([40, 50, 60]), h = pick([1, 1.5]), D = [[0, 0], [1.5, 30], [1.5 + h, 30], [T, Y]]; return DRAWQ({ cat:"dt-draw", key:"mstop", q:`Draw a trip for ${who} that <b>stops for ${hW(h)}</b>, and ends <b>${dkm(Y)}</b> from home after <b>${AH(T, "h")}</b>. There are many right answers.`, sig:v + Y + h, why:() => `The graph needs one flat part ${hW(h)} long, and its last point at ${nbH(`(${T} h, ${Y} km)`)}.` }, D, { dt:base, chk:P => { const e = P[P.length - 1]; if(!near(e[0], T) || !near(e[1], Y)) return `The last point should be at ${AH(T, "h")} and ${dkm(Y)}. Yours is at ${hW(e[0])} and ${dkm(e[1])}.`; const f = sumR(seg(P).filter(z => z[1] === 0).map(z => z[0])); return near(f, h) ? true : f === 0 ? "There is no stop yet. Make one part flat." : `Your trip stops for ${hW(f)}.`; } }); }
  if(v === "fast"){ const T = 4, Y = pick([50, 60, 70]), k = half(), D = k ? [[0, 0], [2, 10], [T, Y]] : [[0, 0], [2, Y - 10], [T, Y]]; return DRAWQ({ cat:"dt-draw", key:"mfast", q:`Draw a trip in two parts. The <b>${k ? "second" : "first"}</b> part is faster, and it ends <b>${dkm(Y)}</b> from home after <b>${AH(T, "h")}</b>. ${who} never stops. There are many right answers.`, sig:v + Y + k, why:() => `The ${k ? "second" : "first"} part has to be steeper, and the last point is at ${nbH(`(${T} h, ${Y} km)`)}.` }, D, { dt:base, chk:P => { const e = P[2], S = seg(P).map(z => z[1] / z[0]); if(!near(e[0], T) || !near(e[1], Y)) return `The last point should be at ${AH(T, "h")} and ${dkm(Y)}. Yours is at ${hW(e[0])} and ${dkm(e[1])}.`; if(S.some(s => near(s, 0))) return "One part is flat, so it is a stop."; if(S.some(s => s < 0)) return "One part goes back towards home. Both parts should go on."; return near(S[0], S[1]) ? "Both parts are just as steep, so the speed doesn’t change." : (S[1] > S[0]) === k ? true : `Your ${k ? "first" : "second"} part is steeper, so that one is faster.`; } }); }
  const r = pick([10, 15, 20]), D = [[0, 0], [1, r === 15 ? 30 : r + 10], [2, r === 15 ? 30 : r + 10], [r === 15 ? 4 : 3, r * (r === 15 ? 4 : 3)]]; return DRAWQ({ cat:"dt-draw", key:"mavg", q:`Draw a trip away from home with one stop, and an <b>average speed of ${kmHr(r)}</b> for the whole trip. There are many right answers.`, sig:v + r, why:() => `The whole distance divided by the whole time has to be ${r}. One that works ends at ${nbH(`(${vs(D[3][0])} h, ${vs(D[3][1])} km)`)}, with a flat part on the way.` }, D, { dt:base, chk:P => { const e = P[3], S = seg(P); if(!(e[1] > 0)) return "Drag the points up as well as across."; if(S.some(z => z[1] < 0)) return "One part goes back towards home. Every part should go away from home, or stop."; const f = S.filter(z => z[1] === 0).length; if(!f) return "There is no stop yet. Make one part flat."; return near(e[1] / e[0], r) ? true : `Yours goes ${dkm(e[1])} in ${hW(e[0])}. That is ${isInt(r6(e[1] / e[0])) ? "" : "about "}${kmHr(cN2(e[1] / e[0]))} on average.`; } });
}

/* ---------- always, sometimes, never ---------- */
const AS_DT = [
  ["A flat part means that nobody is moving.", "a", "Time goes on, but the distance stays the same."], ["A steeper line is a faster speed.", "a", "Steeper means more km for each hour. (That is true going up or coming back.)"], ["A steady speed makes a straight line.", "a", "The same distance is added every hour."],
  ["The graph starts at 0 km.", "s", "It doesn’t if the trip starts away from home."], ["The last part is the fastest.", "s", "It might be the highest without being the steepest."], ["The graph ends where it is highest.", "s", "It doesn’t if the trip comes back."],
  ["The line can go straight up.", "n", "That would be two places at the same time."], ["A line that goes down means going down a hill.", "n", "It means that the distance from home gets smaller."], ["You leave the stop out when you find the average speed for the whole trip.", "n", "The stop is part of the time."]
];
const dtAsn = level => asnQ({ cat:"dt-mis", key:"asn", q:"These are about distance–time graphs. Is each one always true, sometimes true or never true?" }, AS_DT, 3);

/* ---------- somebody says something that isn’t right ---------- */
const dtMs = (k, W) => dtG(SHP[k][0], { pts:true, X:10, Y:10, xg:10 / 8, yg:2.5, bare:true, W:W || 280, H:150 });
const dtMis = misQ("dt-mis", {
  hill:l => ({ pic:dtMs("gsb"), q:"The graph goes up, along and then down, so the trip goes over a hill.", L:[["The graph isn’t a picture of the road"], ["It goes down first", "It goes up first. But what does up mean here?"], ["The hill is flat at the top", "It isn’t a hill at all."], ["You can’t tell which way the graph goes", "You can: it goes from left to right."]], w:"Up means further from home. So this trip goes away, stops, and comes home." }),
  flat:l => ({ pic:dtMs("gsg"), q:"In the middle the graph is flat, so that part is on a flat road.", L:[["The distance doesn’t change there, so nobody is moving"], ["The road goes downhill there", "The graph doesn’t show hills."], ["It is the fastest part", "A flat part goes no distance at all."], ["The time stops there", "Time goes on: the line still moves to the right."]], w:"Time goes on, but the distance stays the same. So it is a stop." }),
  high:l => ({ pic:dtMs("Gg"), q:"The second part is faster, because it is higher.", L:[["Higher means further away, not faster"], ["The second part is lower", "It is higher. But what does that tell you?"], ["Both parts are the same speed", "One is steeper than the other."], ["The second part takes less time", "It takes more time."]], w:"The first part is steeper: it goes further for each hour. So the <b>first</b> part is faster." }),
  back:l => ({ pic:dtMs("gb"), q:"In the second part the line goes down, so it is slowing down.", L:[["Down means coming back, not slowing down"], ["It is speeding up", "The line is straight, so the speed is steady."], ["It has stopped", "A stop is flat."], ["It is going down a hill", "The graph isn’t a picture of the road."]], w:"The distance from home gets smaller. The line is straight, so the speed stays the same." }),
  avg:l => ({ q:`The trip was ${AH(60, "km")} in ${AH(3, "h")}, with a ${AH(1, "h")} stop. The average speed for the whole trip is ${kmHr(30)}, because the stop doesn’t count.`, L:[["The stop is part of the time for the whole trip"], ["You should add the stop on again", `It is in the ${AH(3, "h")} already.`], [`${nbH("60 ÷ 2")} isn’t 30`, "It is. But the whole trip took 3 h."], ["A trip with a stop has no average speed", "It has one: all the km, and all the hours."]], w:`All the km, and all the hours: ${nbH("60 ÷ 3 = 20")}, so it is ${kmHr(20)}. The ${kmHr(30)} is the average while moving.` }),
  from0:l => ({ pic:dtG([[20, 1], [0, 1], [15, 2]], { lab:true }), q:`Part C ends at ${dkm(50)}, after ${AH(4, "h")}. ${nbH("50 ÷ 4 = 12.5")}, so the speed in part C is ${kmHr(12.5)}.`, L:[["They used the whole trip, not just part C"], ["They should have multiplied", "What goes with 1 h? Divide."], ["Part C is a stop", "Part B is the stop."], [`Part C ends at ${dkm(30)}`, `It ends at ${dkm(50)}. Where does it start?`]], w:`Part C goes from ${dkm(20)} to ${dkm(50)}, which is ${dkm(30)}, in ${AH(2, "h")}. So the speed is ${kmHr(15)}. The ${kmHr(12.5)} is the average for the whole trip.` })
}, { sweet:["flat", "hill", "high"], mild:["high", "back", "hill", "flat"], medium:["back", "avg", "high"], spicy:["avg", "from0", "back"] });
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
