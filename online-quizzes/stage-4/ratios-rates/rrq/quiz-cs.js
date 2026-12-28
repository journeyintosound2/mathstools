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
ENG.hm = (function(HOOK){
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
     HOW MANY TIMES AS MUCH?: settings
     ===================================================================== */
  const STORE = "mmt.howManyTimesAsMuch.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Two ways to compare", 2:"Same mix?", 3:"A part of what?", 4:"Is it always?" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false };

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


  /* =====================================================================
     THE QUESTIONS. Every number in them is made up
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const nw = t => `<span class="nw">${t}</span>`, sumV = V => V.reduce((a, v) => a + v, 0);
  /* how many times as much, as HTML and on the board: 1½, 3, ⅔ */
  const tmX = (a, b) => { const r = rat(b, a); return r.d === 1 || !!VF[(r.n % r.d) + "/" + r.d]; }, tmH = (a, b) => { const r = rat(b, a); return nw(mxH(r.n, r.d)); }, tmT = (a, b) => tmX(a, b) ? ratT(rat(b, a)) : `${isInt(r6(b / a * 100)) ? "" : "≈ "}${vs(b / a, 2)}`, tmL = (a, b) => tmX(a, b) ? `= ${tmH(a, b)}` : `${isInt(r6(b / a * 100)) ? "=" : "≈"} ${vs(b / a, 2)}`, tmS = (a, b) => tmX(a, b) ? tmH(a, b) : `${isInt(r6(b / a * 10)) ? "" : "about "}${vs(b / a, 1)}`;

  /* ---------------- tab 1: two amounts ---------------- */
  const C1 = {
    goal:{ t:"Goals", u:"goals", n:["Mia", "Zoe"], q:(a, b) => `Mia scored ${a} this season. Zoe scored ${b}.`, more:"How many <b>more</b> goals did Zoe score than Mia?", times:"Zoe scored how many <b>times as many</b> goals as Mia?", r:["Mia’s goals", "Zoe’s goals"] },
    pets:{ t:"A shelter", u:"", du:"cats", n:["Dogs", "Cats"], q:(a, b) => `An animal shelter has ${a} dogs and ${b} cats.`, more:"How many <b>more</b> cats are there than dogs?", times:"How many <b>times as many</b> cats are there as dogs?", r:["dogs", "cats"] },
    rope:{ t:"Two ropes", u:"m", n:["Blue rope", "Red rope"], q:(a, b) => `A blue rope is ${a} long. A red rope is ${b} long.`, more:"How much <b>longer</b> is the red rope?", times:"The red rope is how many <b>times as long</b> as the blue rope?", r:["the blue length", "the red length"] },
    save:{ t:"Savings", u:"$", n:["Ben", "Ava"], q:(a, b) => `Ben has saved ${a}. Ava has saved ${b}.`, more:"How much <b>more</b> has Ava saved than Ben?", times:"Ava has saved how many <b>times as much</b> as Ben?", r:["Ben’s savings", "Ava’s savings"] },
    tank:{ t:"Two tanks", u:"L", n:["Small tank", "Big tank"], q:(a, b) => `A small tank holds ${a}. A big tank holds ${b}.`, more:"How much <b>more</b> does the big tank hold?", times:"The big tank holds how many <b>times as much</b> as the small tank?", r:["the small tank", "the big tank"] },
    mass:{ t:"A cat and a dog", u:"kg", n:["Cat", "Dog"], q:(a, b) => `A cat has a mass of ${a}. A dog has a mass of ${b}.`, more:"How much <b>heavier</b> is the dog?", times:"The dog is how many <b>times as heavy</b> as the cat?", r:["the cat’s mass", "the dog’s mass"] },
    own:{ t:"Your own", u:"", n:["Smaller", "Larger"], q:(a, b) => `Compare ${a} with ${b}.`, more:"How much <b>more</b> is the larger one?", times:"The larger one is how many <b>times as much</b> as the smaller one?", r:["the smaller one", "the larger one"] }
  };
  const P1 = { sweet:[[3, 6], [2, 8], [4, 12], [5, 10], [2, 6], [4, 8], [3, 12], [3, 9], [5, 15], [2, 10], [6, 12]], mild:[[4, 6], [2, 5], [6, 9], [4, 10], [6, 15], [8, 12], [10, 15], [2, 7], [4, 14], [6, 8], [3, 5], [6, 10], [4, 5], [4, 7], [8, 10], [4, 9], [3, 4]] };
  /* different units: the second one is written in the other unit */
  const C1U = {
    rib:{ t:"Ribbon and rope", n:["Ribbon", "Rope"], q:(a, b) => `A ribbon is ${a} long. A rope is ${b} long.`, r:["the ribbon", "the rope"], x:["The ribbon", "the rope"], as:"times as long as", more:"longer", d:[[50, "cm", 2, "m"], [60, "cm", 3, "m"], [20, "cm", 1, "m"], [40, "cm", 2, "m"]], h:[[80, "cm", 2, "m"], [1.5, "m", 60, "cm"], [2.5, "m", 75, "cm"]] },
    film:{ t:"A cartoon and a film", n:["Cartoon", "Film"], q:(a, b) => `A cartoon goes for ${a}. A film goes for ${b}.`, r:["the cartoon", "the film"], x:["The cartoon", "the film"], as:"times as long as", more:"longer", d:[[40, "min", 2, "h"], [30, "min", 2, "h"], [20, "min", 1, "h"], [30, "min", 1.5, "h"]], h:[[45, "min", 2, "h"], [40, "min", 1.5, "h"], [50, "min", 2, "h"]] },
    rice:{ t:"Bags of rice", n:["Bag", "Sack"], q:(a, b) => `A bag of rice has a mass of ${a}. A sack has a mass of ${b}.`, r:["the bag", "the sack"], x:["The bag", "the sack"], as:"times as heavy as", more:"heavier", d:[[500, "g", 2, "kg"], [200, "g", 1, "kg"], [500, "g", 3, "kg"], [250, "g", 1, "kg"]], h:[[750, "g", 2, "kg"], [400, "g", 1, "kg"], [800, "g", 3, "kg"]] },
    jug:{ t:"A glass and a jug", n:["Glass", "Jug"], q:(a, b) => `A glass holds ${a}. A jug holds ${b}.`, r:["the glass", "the jug"], x:["The glass", "the jug"], as:"times as big as", more:"bigger", d:[[250, "mL", 1, "L"], [200, "mL", 1, "L"], [250, "mL", 2, "L"], [300, "mL", 1.5, "L"]], h:[[400, "mL", 1, "L"], [300, "mL", 2, "L"], [240, "mL", 1, "L"]] },
    shop:{ t:"At the canteen", n:["Apple", "Wrap"], q:(a, b) => `An apple costs ${a}. A wrap costs ${b}.`, r:["the apple", "the wrap"], x:["The apple", "the wrap"], as:"times as dear as", more:"dearer", d:[[80, "c", 4, "$"], [50, "c", 3, "$"], [60, "c", 3, "$"], [90, "c", 4.5, "$"]], h:[[80, "c", 6, "$"], [75, "c", 5, "$"], [60, "c", 5, "$"]] },
    walk:{ t:"Two walks", n:["Sam’s walk", "Ava’s walk"], q:(a, b) => `Sam walks ${a}. Ava walks ${b}.`, r:["Sam’s walk", "Ava’s walk"], x:["Sam’s walk", "Ava’s walk"], as:"times as long as", more:"longer", d:[[400, "m", 2, "km"], [500, "m", 3, "km"], [250, "m", 1, "km"]], h:[[800, "m", 3, "km"], [1.2, "km", 900, "m"], [600, "m", 2.5, "km"]] },
    song:{ t:"An ad and a song", n:["Ad", "Song"], q:(a, b) => `An ad goes for ${a}. A song goes for ${b}.`, r:["the ad", "the song"], x:["The ad", "the song"], as:"times as long as", more:"longer", d:[[45, "s", 3, "min"], [30, "s", 3, "min"], [30, "s", 2.5, "min"]], h:[[40, "s", 3, "min"], [50, "s", 4, "min"], [25, "s", 3, "min"]] },
    own:{ t:"Your own", n:["First", "Second"], q:(a, b) => `Compare ${a} with ${b}.`, r:["the first", "the second"], x:["The first", "the second"], as:"times as much as", more:"bigger" }
  };
  /* three amounts */
  const C1T = {
    con:{ t:"Concrete", u:"buckets", n:["Cement", "Sand", "Gravel"], w:["cement", "sand", "gravel"], q:(a, b, c) => `A batch of concrete uses ${a} of cement, ${vs(b)} of sand and ${vs(c)} of gravel.`, d:[[1, 2, 4], [2, 4, 6], [1, 3, 6], [2, 3, 6], [3, 6, 9]] },
    mix:{ t:"Trail mix", u:"cups", n:["Nuts", "Seeds", "Fruit"], w:["nuts", "seeds", "dried fruit"], q:(a, b, c) => `A trail mix has ${a} of nuts, ${vs(b)} of seeds and ${vs(c)} of dried fruit.`, d:[[2, 3, 4], [4, 2, 6], [2, 6, 8], [4, 6, 10], [3, 2, 9]] },
    road:{ t:"On the road", u:"", n:["Bikes", "Buses", "Cars"], w:["bikes", "buses", "cars"], q:(a, b, c) => `In ten minutes, ${a} bikes, ${vs(b)} buses and ${vs(c)} cars go past.`, d:[[4, 2, 12], [6, 4, 12], [2, 3, 10], [6, 3, 18], [5, 2, 15]] },
    own:{ t:"Your own", u:"", n:["First", "Second", "Third"], w:["the first", "the second", "the third"], q:(a, b, c) => `Compare ${a}, ${vs(b)} and ${vs(c)}.` }
  };
  /* both grow by the same amount */
  const C1G = {
    pup:{ t:"Which grew more?", u:"kg", n:["Puppy", "Old dog"], x:["The puppy", "The old dog"], q:(a, b, e, f) => `A puppy goes from ${a} to ${b}. An old dog goes from ${e} to ${f}.`, ask:"Which one grew more?", did:"grew", d:[[4, 6, 14, 16], [2, 6, 12, 16], [3, 6, 15, 18], [4, 8, 16, 20]] },
    tree:{ t:"Which grew more?", u:"cm", n:["Bean plant", "Young tree"], x:["The bean plant", "The young tree"], q:(a, b, e, f) => `A bean plant grows from ${a} to ${b}. A young tree grows from ${e} to ${f}.`, ask:"Which one grew more?", did:"grew", d:[[5, 10, 20, 25], [2, 8, 12, 18], [4, 10, 15, 21], [6, 9, 15, 18]] },
    club:{ t:"Which grew more?", u:"members", n:["Chess club", "Choir"], x:["The chess club", "The choir"], q:(a, b, e, f) => `The chess club goes from ${a} to ${b}. The choir goes from ${e} to ${f}.`, ask:"Which one grew more?", did:"grew", d:[[4, 12, 16, 24], [5, 10, 25, 30], [6, 9, 12, 15], [8, 12, 20, 24]] }
  };
  function mk1(l){
    if(l === "sweet" || l === "mild"){ const [a, b] = pick(P1[l]); return { kind:"two", c:pick(["goal", "pets", "rope", "save", "tank", "mass"]), a, b, r:l === "mild" && Math.random() < .5 ? 1 : 0 }; }
    if(l === "med"){ if(Math.random() < .36){ const c = pick(["con", "mix", "road"]); return { kind:"tri", c, V:pick(C1T[c].d), o:pick([[0, 1, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1]]) }; } const c = pick(Object.keys(C1U).slice(0, -1)), z = pick(C1U[c].d); return { kind:"unit", c, a:z[0], ua:z[1], b:z[2], ub:z[3] }; }
    if(Math.random() < .5){ const c = pick(["pup", "tree", "club"]), z = pick(C1G[c].d); return { kind:"grow", c, a:z[0], b:z[1], e:z[2], f:z[3] }; }
    const c = pick(Object.keys(C1U).slice(0, -1)), z = pick(C1U[c].h); return { kind:"unit", c, a:z[0], ua:z[1], b:z[2], ub:z[3] };
  }

  /* ---------------- tab 2: the same mix? f, the first one’s share of the mix, decides the colour ---------------- */
  const C2 = {
    paint:{ t:"Green paint", k:"paint", u:"L", n:["Blue", "Yellow"], w:["blue", "yellow"], C:[CB.b, CB.y], q:(a, b) => `Green paint is mixed from ${a} of blue and ${b} of yellow.`, is:"the same green", up:"bluer", dn:"yellower", lo:"all yellow", hi:"all blue", cl:"#713f12", ch:"#ffffff" },
    cord:{ t:"Cordial", k:"cordial", u:"cups", n:["Cordial", "Water"], w:["cordial", "water"], C:[CB.r, CB.w], q:(a, b) => `A drink is mixed from ${a} of cordial and ${b} of water.`, is:"the same taste", up:"stronger", dn:"weaker", lo:"all water", hi:"all cordial", cl:"#0c4a6e", ch:"#ffffff" },
    cordm:{ t:"Cordial", k:"cordial", u:"mL", n:["Cordial", "Water"], w:["cordial", "water"], C:[CB.r, CB.w], q:(a, b) => `A drink is mixed from ${a} of cordial and ${b} of water.`, is:"the same taste", up:"stronger", dn:"weaker", lo:"all water", hi:"all cordial", cl:"#0c4a6e", ch:"#ffffff" },
    con:{ t:"Concrete", u:"buckets", n:["Cement", "Sand", "Gravel"], w:["cement", "sand", "gravel"], C:[CB.n, CB.y, CB.d], q:(a, b, c) => `A builder mixes ${a} of cement, ${b} of sand and ${c} of gravel.`, is:"the same mix" },
    mix:{ t:"Trail mix", u:"cups", n:["Nuts", "Seeds", "Fruit"], w:["nuts", "seeds", "dried fruit"], C:[CB.y, CB.g, CB.d], q:(a, b, c) => `A trail mix has ${a} of nuts, ${b} of seeds and ${c} of dried fruit.`, is:"the same mix" },
    own:{ t:"Your own", k:"paint", u:"L", n:["Blue", "Yellow"], w:["blue", "yellow"], C:[CB.b, CB.y], q:(a, b) => `Green paint is mixed from ${a} of blue and ${b} of yellow.`, is:"the same green", up:"bluer", dn:"yellower", lo:"all yellow", hi:"all blue", cl:"#713f12", ch:"#ffffff" },
    own3:{ t:"Your own", u:"cups", n:["Nuts", "Seeds", "Fruit"], w:["nuts", "seeds", "dried fruit"], C:[CB.y, CB.g, CB.d], q:(a, b, c) => `A trail mix has ${a} of nuts, ${b} of seeds and ${c} of dried fruit.`, is:"the same mix" }
  };
  const S2 = { mild:[[12, 18], [8, 12], [6, 9], [10, 15], [4, 6], [6, 15], [12, 8], [9, 6], [10, 4], [8, 20], [6, 10], [12, 16], [15, 6], [4, 12], [16, 12]], spicy:[[48, 72], [36, 84], [60, 45], [54, 36], [48, 30], [42, 63], [30, 75], [64, 48], [45, 75], [72, 60]], big:[[60, 240], [90, 210], [120, 300], [150, 250], [80, 200], [75, 225]], tri:[[6, 9, 12], [4, 8, 12], [6, 12, 18], [8, 12, 20], [10, 15, 20], [6, 8, 14], [9, 12, 15], [4, 6, 10]] };
  const W2 = { med:[["1.5", "2"], ["2.5", "1"], ["0.5", "2"], ["1.5", "2.5"], ["0.5", "1.5"], ["2.5", "4"], ["1.5", "3.5"], ["3", "4.5"], ["0.4", "1"], ["1.2", "2"], ["0.6", "1"], ["1", "0.8"]], spicy:[["1/2", "3/4"], ["2/3", "1/2"], ["1/3", "1/2"], ["1/4", "2"], ["1/2", "2/3"], ["3/4", "1 1/2"], ["2/3", "1"], ["3/4", "2/3"], ["1 1/3", "2"], ["2/5", "1/2"], ["1/3", "3/4"], ["3/4", "1/3"]] };
  const same3 = V => V.every(v => v === V[0]);
  function mk2(l){
    const two = () => pick(["paint", "cord"]);
    if(l === "sweet"){ const [a, b] = pick([[2, 3], [1, 2], [1, 4], [3, 2], [1, 3], [3, 1], [2, 5], [3, 4], [4, 1], [2, 1]]); const m = pick([2, 2, 3]); return { kind:"cut", c:two(), a, b, m, n:pick(m === 3 ? [2, 4, 5] : [3, 4, 5]) }; }
    if(l === "mild") return { kind:"simp", c:two(), V:pick(S2.mild) };
    if(l === "med"){ if(Math.random() < .5) return { kind:"simp", c:pick(["con", "mix"]), V:pick(S2.tri) }; const z = pick(W2.med); return { kind:"whole", c:two(), a:z[0], b:z[1] }; }
    if(Math.random() < .55){ const z = pick(W2.spicy); return { kind:"whole", c:two(), a:z[0], b:z[1] }; }
    return Math.random() < .5 ? { kind:"simp", c:"paint", V:pick(S2.spicy) } : { kind:"simp", c:"cordm", V:pick(S2.big) };
  }

  /* ---------------- tab 3: a part of the other, or of the whole ---------------- */
  const C3 = {
    marb:{ t:"A bag of marbles", s:"marbles", n:["Blue", "Red", "Yellow"], w:["blue marbles", "red marbles", "yellow marbles"], is:["blue", "red", "yellow"], all:"all the marbles", at:"in a bag", in:"In a bag, " },
    club:{ t:"A swimming club", s:"members", n:["Juniors", "Seniors", "Masters"], w:["juniors", "seniors", "masters"], is:["juniors", "seniors", "masters"], all:"all the members", at:"in a swimming club", in:"In a swimming club, " },
    fish:{ t:"A fish tank", s:"fish", n:["Guppies", "Tetras", "Goldfish"], w:["guppies", "tetras", "goldfish"], is:["guppies", "tetras", "goldfish"], all:"all the fish", at:"in a tank", in:"In a fish tank, " },
    farm:{ t:"A farm", s:"animals", n:["Goats", "Sheep", "Cows"], w:["goats", "sheep", "cows"], is:["goats", "sheep", "cows"], all:"all the animals", at:"on a farm", in:"On a farm, " }
  };
  C3.own = Object.assign({}, C3.marb, { t:"Your own" });
  const P3 = { sweet:[[2, 3], [1, 2], [1, 3], [3, 4], [2, 5], [1, 4], [3, 5], [1, 5]], mild:[[4, 6], [6, 9], [2, 4], [3, 9], [4, 10], [3, 2], [5, 3], [4, 1], [6, 4], [8, 4], [6, 10], [2, 8]], tri:[[2, 3, 5], [1, 2, 3], [3, 4, 2], [5, 2, 3], [2, 4, 3], [4, 1, 5], [3, 2, 1]] };
  function mk3(l){
    const c = pick(["marb", "club", "fish", "farm"]);
    if(l === "sweet" || l === "mild") return { kind:"part", c, V:pick(P3[l]) };
    if(l === "med"){ if(Math.random() < .4) return { kind:"part", c, V:pick(P3.tri) }; const z = pick([[3, 8], [2, 5], [3, 5], [1, 4], [5, 8], [3, 7], [4, 9], [1, 6], [3, 10], [2, 3], [5, 6], [2, 7]]); return { kind:"back", c, p:z[0], q:z[1] }; }
    if(Math.random() < .5) return { kind:"back3", c, F:pick([["1/2", "1/3"], ["1/2", "1/4"], ["1/3", "1/4"], ["1/2", "1/5"], ["2/5", "1/2"], ["1/4", "1/6"], ["3/8", "1/2"], ["1/3", "1/2"], ["2/5", "3/10"]]) };
    const z = pick([[2, 3], [3, 4], [2, 5], [3, 2], [5, 2], [4, 3], [5, 3], [3, 5], [5, 4]]); return { kind:"over", c, p:z[0], q:z[1] };
  }

  /* ---------------- tab 4: always, sometimes or never · which is stronger · make one to fit ----------------
     Each statement has two examples to try. V the mix it starts with, W the mix it turns into (or U, one that is poured in) */
  const AS = {
    dbl:{ s:"Double both numbers in a ratio, and it is still the same ratio.", a:"a", x:[{ V:[2, 3], W:[4, 6], h:"Double both" }, { V:[5, 1], W:[10, 2], h:"Double both" }], y:"Every box turns into two, in both bars.", no:{ s:"Look for one that changes. Every box turns into two, so none of them do.", n:"Both of the examples stayed the same." } },
    hlv:{ s:"Halve both numbers in a ratio, and it is still the same ratio.", a:"a", x:[{ V:[4, 6], W:[2, 3], h:"Halve both" }, { V:[3, 5], W:[1.5, 2.5], h:"Halve both" }], y:"It works even when the halves aren’t whole.", no:{ s:"Halves such as 1.5 are fine: the mix is still the same.", n:"Both of the examples stayed the same." } },
    swp:{ s:"Swap the two numbers in a ratio, and it is still the same ratio.", a:"s", x:[{ V:[2, 3], W:[3, 2], h:"Swap them" }, { V:[4, 4], W:[4, 4], h:"Swap them" }], y:"Only when the two numbers are equal.", no:{ a:"2 : 3 and 3 : 2 are different mixes.", n:"4 : 4 is still 4 : 4 when you swap it." } },
    add:{ s:n => `Add ${n} to both numbers in a ratio, and it is still the same ratio.`, a:"s", n:1, x:n => [{ V:[2, 3], W:[2 + n, 3 + n], h:`Add ${n} to both` }, { V:[2, 2], W:[2 + n, 2 + n], h:`Add ${n} to both` }], y:"Only when the two numbers are equal.", no:{ a:"2 : 3 changed.", n:"2 : 2 stayed the same." } },
    tot:{ s:"In a mix that is 2 : 3, there are 5 L of paint.", a:"s", x:[{ V:[2, 3], z:1, t:1 }, { V:[2, 3], z:4, t:1 }], y:"Only when every box is 1 L. The ratio doesn’t say how big a box is.", no:{ a:"With 4 L in every box there are 20 L.", n:"With 1 L in every box there are 5 L." } },
    hal:{ s:"If there is less blue than yellow, then blue is less than half of the mix.", a:"a", x:[{ V:[2, 3], fr:1 }, { V:[4, 5], fr:1 }], y:"The rest is always more than the blue.", no:{ s:"Can blue be half of the mix, with more yellow than blue? No.", n:"It was true for both of the examples." } },
    nev:{ s:nw(FR(2, 3)), a:"n", x:[{ V:[2, 3], nv:1 }, { V:[2, 1], nv:2 }], y:"The whole mix is always more than the yellow.", no:{ a:"Neither of the examples did both.", s:"It would need the yellow to be all of the mix. Then there is no blue." } },
    pour:{ s:"Pour two batches of the same green together, and it is still the same green.", a:"a", x:[{ V:[1, 2], U:[2, 4], W:[3, 6] }, { V:[2, 3], U:[4, 6], W:[6, 9] }], y:"There are more boxes, but still the same number of yellow for each blue.", no:{ s:"Both batches have the same ratio, so all of it does.", n:"Both of the examples stayed the same." } },
    mid:{ s:"Pour two different greens together, and the new green is in between them.", a:"a", x:[{ V:[1, 3], U:[3, 1], W:[4, 4] }, { V:[2, 1], U:[1, 4], W:[3, 5] }], y:"It can’t be bluer than the bluer one, or yellower than the yellower one.", no:{ s:"It can be closer to one than to the other, but it is always between them.", n:"It was in between both times." } },
    blu:{ s:"If there is more yellow than blue, adding 1 L of each makes it bluer.", a:"a", x:[{ V:[1, 3], W:[2, 4], h:"Add 1 L of each", up:1 }, { V:[4, 5], W:[5, 6], h:"Add 1 L of each", up:1 }], y:"1 more is a bigger change to the smaller number.", no:{ s:"The change can be small, but it is always there.", n:"It got bluer both times." } },
    cut:{ s:"Add 2 L of blue and 3 L of yellow, and it is still the same green.", a:"s", x:[{ V:[2, 3], W:[4, 6], h:"Add 2 and 3" }, { V:[1, 1], W:[3, 4], h:"Add 2 and 3" }], y:"Only when the mix was 2 : 3 to begin with.", no:{ a:"1 : 1 changed.", n:"2 : 3 stayed the same." } }
  };
  const A4 = { sweet:["dbl", "swp", "hlv"], mild:["add", "tot", "hal"], med:["nev", "pour"], spicy:["mid", "blu", "cut"] };
  const S4 = { mild:[[1, 2, 3, 8], [1, 3, 3, 12], [2, 3, 5, 9], [1, 4, 3, 8], [1, 2, 4, 6], [2, 5, 3, 10], [2, 3, 6, 9], [1, 3, 2, 9], [1, 5, 1, 8]], med:[[2, 5, 3, 8], [2, 3, 3, 5], [3, 4, 4, 5], [1, 3, 2, 7], [2, 7, 1, 3], [2, 5, 3, 7], [3, 4, 5, 7], [1, 4, 2, 7]] };
  function mk4(l){
    if(l === "mild" && Math.random() < .5 || l === "med" && Math.random() < .55){ const z = pick(S4[l]); return { kind:"strong", a:z[0], b:z[1], c:z[2], d:z[3] }; }
    if(l === "spicy" && Math.random() < .55){ const w = Math.random() < .6, z = pick(w ? [[3, 8], [2, 5], [2, 3], [1, 4], [3, 10], [5, 8], [3, 7], [5, 6]] : [[2, 3], [3, 4], [2, 5], [3, 2], [5, 2], [4, 3], [3, 5]]); return { kind:"fit", by:w ? "w" : "o", p:z[0], q:z[1] }; }
    const i = pick(A4[l]); return i === "add" ? { kind:"asn", i, n:rnd(1, 3) } : { kind:"asn", i };
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"two", c:"goal", a:3, b:6, r:0 }, mild:{ kind:"two", c:"goal", a:4, b:6, r:0 }, med:{ kind:"unit", c:"rib", a:50, ua:"cm", b:2, ub:"m" }, spicy:{ kind:"grow", c:"pup", a:4, b:6, e:14, f:16 } },
    2:{ sweet:{ kind:"cut", c:"paint", a:2, b:3, m:2, n:5 }, mild:{ kind:"simp", c:"paint", V:[12, 18] }, med:{ kind:"whole", c:"paint", a:"1.5", b:"2" }, spicy:{ kind:"whole", c:"cord", a:"1/2", b:"3/4" } },
    3:{ sweet:{ kind:"part", c:"marb", V:[2, 3] }, mild:{ kind:"part", c:"marb", V:[4, 6] }, med:{ kind:"back", c:"marb", p:3, q:8 }, spicy:{ kind:"over", c:"farm", p:2, q:3 } },
    4:{ sweet:{ kind:"asn", i:"dbl" }, mild:{ kind:"asn", i:"add", n:1 }, med:{ kind:"strong", a:2, b:5, c:3, d:8 }, spicy:{ kind:"fit", by:"w", p:3, q:8 } }
  };
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(q.kind + (q.i || "") !== lastK) break; } lastK = q.kind + (q.i || ""); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.c, q.a, q.b, q.r, q.ua, q.ub, q.V, q.o, q.e, q.f, q.m, q.n, q.p, q.q, q.F, q.i, q.d, q.by]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-RAT-C-01", "Solves problems involving ratios and rates, and analyses distance–time graphs", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "two"){ const C = R.C = C1[q.c], u = R.u = q.u != null ? q.u : C.u, f = v => u ? amH(v, u) : vs(v, 3); R.a = q.a; R.b = q.b; R.d = r6(q.b - q.a); R.f = f; R.fd = v => amH(v, u || C.du || ""); R.k = q.b / q.a; R.kH = tmH(q.a, q.b); R.txt = C.q(f(q.a), f(q.b)); R.V = [q.a, q.b]; R.C2 = [CB.b, CB.d]; return R; }
    if(K === "unit"){
      const C = R.C = C1U[q.c], z = sameU(q.a, q.ua, q.b, q.ub); R.V = [z.a, z.b]; R.u = z.u; R.f = z.f; R.bi = UN[q.ua][1] > UN[q.ub][1] ? 0 : 1; R.raw = [q.a, q.b]; R.us = [q.ua, q.ub]; R.g = hcfL(R.V); R.s = simR(R.V); R.H = [amH(q.a, q.ua), amH(q.b, q.ub)]; R.txt = C.q(R.H[0], R.H[1]); return R;
    }
    if(K === "tri"){ const C = R.C = C1T[q.c], V = R.V = q.V, u = q.u != null ? q.u : C.u; R.u = u; R.o = q.o; R.hi = V.indexOf(Math.max(...V)); R.lo = V.indexOf(Math.min(...V)); R.g = hcfL(V); R.s = simR(V); R.C2 = [CB.b, CB.d, CB.y]; const f = v => u ? amH(v, u) : vs(v); R.fv = v => u ? amH(v, u) : vs(v); R.txt = C.q(f(V[0]), V[1], V[2]); return R; }
    if(K === "grow"){ const C = R.C = C1G[q.c], f = v => amH(v, C.u); R.d = q.b - q.a; R.k1 = q.b / q.a; R.k2 = q.f / q.e; R.f = f; R.txt = C.q(C.u === "members" ? f(q.a) : f(q.a), C.u === "members" ? vs(q.b) : f(q.b), f(q.e), C.u === "members" ? vs(q.f) : f(q.f)); return R; }
    if(K === "cut"){ const C = R.C = C2[q.c]; R.u = C.u; R.V = [q.a, q.b]; R.f = q.a / (q.a + q.b); R.txt = C.q(amH(q.a, C.u), amH(q.b, C.u)); return R; }
    if(K === "simp"){ const C = R.C = C2[q.c], V = R.V = q.V, h = R.h = hcfL(V); R.u = C.u; R.s = simR(V); const pf = [2, 3, 5, 7, 11, 13].find(p => h % p === 0), big = R.big = Math.max(...V) > 90, p10 = big && h > 10 && h % 10 === 0; R.p = p10 ? 10 : pf && h > pf ? pf : 0; R.r1 = R.p ? V.map(v => v / R.p) : null; R.f = V.length === 2 ? V[0] / (V[0] + V[1]) : 0; R.txt = C.q(...V.map(v => amH(v, C.u))); return R; }
    if(K === "whole"){ const C = R.C = C2[q.c], A = [N_(q.a), N_(q.b)]; R.N = A; R.u = C.u; R.v = A.map(x => x.q.n / x.q.d); R.L = A.reduce((m, x) => lcm(m, x.q.d), 1); R.V = R.v.map(v => Math.round(v * R.L)); R.g = hcfL(R.V); R.s = simR(R.V); R.H = A.map(nmH); R.T = A.map(x => x.k === "d" ? nmT(x) : ratT(x.q)); R.dec = A.every(x => x.k === "d"); R.f = R.v[0] / (R.v[0] + R.v[1]); const am = i => `<span class="nw">${R.H[i]}\u00a0${C.u === "cups" ? R.v[i] <= 1 ? "cup" : "cups" : C.u}</span>`; R.am = am; R.txt = C.q(am(0), am(1)); return R; }
    if(K === "part"){ const C = R.C = C3[q.c], V = R.V = q.V, B = R.B = sumV(V); R.fr = V.map(v => rat(v, B)); R.C2 = [CB.b, CB.d, CB.y]; R.txt = `${C.in}the ratio of ${C.w[0]} to ${C.w[1]}${V.length > 2 ? ` to ${C.w[2]}` : ""} is ${RT(...V)}.`; return R; }
    if(K === "back"){ const C = R.C = C3[q.c]; R.V = [q.p, q.q - q.p]; R.B = q.q; R.C2 = [CB.b, CB.d]; R.txt = `${C.in}${FR(q.p, q.q)} of the ${C.s} are ${C.is[0]}. The rest are ${C.is[1]}.`; return R; }
    if(K === "back3"){ const C = R.C = C3[q.c], F = R.F = q.F.map(t => N_(t)), L = R.L = F.reduce((m, x) => lcm(m, x.d), 1), a = F[0].n * L / F[0].d, b = F[1].n * L / F[1].d; R.V = [a, b, L - a - b]; R.B = L; R.C2 = [CB.b, CB.d, CB.y]; R.txt = `${C.in}${nmH(F[0])} of the ${C.s} are ${C.is[0]} and ${nmH(F[1])} are ${C.is[1]}. The rest are ${C.is[2]}.`; return R; }
    if(K === "over"){ const C = R.C = C3[q.c], z = rat(q.p, q.q); R.V = [z.n, z.d]; R.B = z.n + z.d; R.kH = nw(mxH(z.n, z.d)); R.C2 = [CB.b, CB.d]; R.txt = `${C.in}there are ${R.kH} ${z.n > z.d ? "times " : ""}as many ${C.w[0]} as ${C.w[1]}.`; return R; }
    if(K === "asn"){ const A = R.A = AS[q.i], n = q.n || A.n; R.s = q.i === "nev" ? `Blue can be ${FR(2, 3)} of the yellow and ${FR(2, 3)} of the whole mix, both at once.` : typeof A.s === "function" ? A.s(n) : A.s; R.X = typeof A.x === "function" ? A.x(n) : A.x; R.C = C2.paint; return R; }
    if(K === "strong"){ const { a, b, c, d } = q; R.L = lcm(b, d); R.A = a * R.L / b; R.B = c * R.L / d; R.fa = a / (a + b); R.fb = c / (c + d); R.s = near0(R.A, R.B) ? "s" : R.A > R.B ? "a" : "b"; R.C = C2.cord; return R; }
    const w = q.by === "w"; R.s = w ? [q.p, q.q - q.p] : [q.p, q.q]; R.C = C2.paint; R.w = w; R.goal = `Blue is ${FR(q.p, q.q)} of ${w ? "the whole mix" : "the yellow"}.`; return R;
  }
  /* bluer or yellower, stronger or weaker */
  const shade = (C, f0, f1_) => near0(f0, f1_) ? C.is : f1_ > f0 ? C.up : C.dn, shr = V => V[0] / (V[0] + V[1]);

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["more", "times", "rat", "again", "unit", "big", "sim", "pair", "gr", "tA", "tB", "cut", "same", "batch", "add", "grp", "now", "oth", "whole", "frac", "rest", "box", "cts", "x1", "x2", "wat", "cA", "cB", "res", "also"];
  const STEPS = { two:stepsTwo, unit:stepsUnit, tri:stepsTri, grow:stepsGrow, cut:stepsCut, simp:stepsSimp, whole:stepsWhole, part:stepsPart, back:stepsBack, back3:stepsBack3, over:stepsOver, asn:stepsAsn, strong:stepsStrong, fit:stepsFit };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const RV2 = V => V.slice().reverse(), W2C = V => RT(...V), timesW = h => `${h} times`;
  const lots = n => n === 1 ? "once" : n === 2 ? "twice" : `${wN(n)} times`, inG = g => ({ 2:"twos", 3:"threes", 4:"fours", 5:"fives", 6:"sixes", 7:"sevens", 8:"eights", 9:"nines", 10:"tens", 12:"twelves" }[g] || `groups of ${g}`);
  const handS = (id, card, o) => Object.assign({ dur:900, hands:true, side:card, sideKey:id }, o || {});

  /* ---------------- tab 1 ---------------- */
  /* how many times one bar fits along the other, in words */
  function fitsW(a, b){ const r = rat(b, a), w = Math.floor(r.n / r.d), m = r.n % r.d; return m === 0 ? `${vs(b)} ÷ ${vs(a)}, and the blue bar fits ${lots(w)}.` : tmX(a, b) ? `the blue bar fits ${lots(w)}, and then ${FR(m, r.d)} of it.` : `${vs(b)} ÷ ${vs(a)}.`; }
  const timesL = (a, b, d) => { const k = b / a, up = Math.ceil(k - 1e-9), dn = Math.floor(k + 1e-9), L = [[timesW(vs(d, 2)), `That is how many <b>more</b>. ${vs(d, 2)} times ${vs(a, 2)} is ${vs(a * d, 2)}.`, d]]; if(up !== dn) L.push([timesW(up), `${up} times ${vs(a, 2)} is ${vs(up * a, 2)}. That is too much.`, up]); if(dn > 1 && up !== dn) L.push([timesW(dn), `${dn} times ${vs(a, 2)} is ${vs(dn * a, 2)}. There is some left over.`, dn]); if(b < 100) L.push([timesW(vs(b, 2)), `${vs(b, 2)} times ${vs(a, 2)} is ${vs(a * b, 2)}.`, b]); L.push([timesW(vs(k + 1, 2)), `${vs(k + 1, 2)} times ${vs(a, 2)} is ${vs(a * (k + 1), 2)}.`, k + 1]); if(k - .5 > 1.1) L.push([timesW(nw(mxH(...(z => [z.n, z.d])(rat(2 * b - a, 2 * a))))), "Lay the shorter bar along the longer one, and count.", k - .5]); return L; };
  function stepsTwo(add, q, R, set){
    const { C, a, b, d, k, kH, fd, f } = R, o = q.r ? 1 : 0, X = o ? [b, a] : [a, b], N = o ? RV2(C.r) : C.r;
    add("more", "How many more?", "Look at the gap at the end of the shorter bar.", { ask:askV(C.more, [fd(d), Yes(`${vs(b, 2)} − ${vs(a, 2)}.`)], d, [[fd(a + b), "That is both of them together.", a + b], [fd(b), `That is all of the red bar. How much of it is extra?`, b], [fd(a), "That is the blue bar.", a], [fd(d + 1), "Count the gap again.", d + 1]]), w:[LINE(`${vs(b, 2)} − ${vs(a, 2)} = ${vs(d, 2)} more`, { gate:"more" })] });
    add("times", "How many times as much?", "Lay the blue bar along the red one, end to end.", { ask:Object.assign(askV(C.times, [`${tmS(a, b)} times`, Yes(fitsW(a, b))], k, timesL(a, b, d)), { ms:1700 }), w:[LINE(`${vs(b, 2)} ÷ ${vs(a, 2)} ${tmL(a, b)}`, { gate:"times" })] });
    if(set.tem && isInt(d)) add("wr", "What went wrong?", "Check it on the bars.", { ask:askD(`A student says, “${vs(b, 2)} is ${d} times ${vs(a, 2)}, because it is ${d} more.” What went wrong?`, [[`${d} more isn’t ${d} times`, Yes(`${d} times ${vs(a, 2)} is ${vs(a * d, 2)}, not ${vs(b, 2)}.`)], ["Nothing. That is right", `${d} times ${vs(a, 2)} is ${vs(a * d, 2)}, not ${vs(b, 2)}.`], ["It isn’t more", `It is ${d} more. That part is right.`]]) });
    add("rat", "Write it as a ratio", "A ratio is about how many times, not how many more. The order matters.", { ask:askR(`What is the ratio of <b>${N[0]} to ${N[1]}</b>?`, [X, Yes("the same order as the words.")], [[RV2(X), `That is ${N[1]} to ${N[0]}. Keep the order of the words.`], [[X[0], a + b], `That compares ${N[0]} with both together.`], [[d, X[1]], "That uses how many more. Use the two amounts."], [[X[0], X[1] + d], "Use the two amounts."]]), w:[LINE(RT(...X), { gate:"rat", ans:true })] });
    if(set.what && (b + 10) / (a + 10) - 1 < .62 * (k - 1)){ const a2 = a + 10, b2 = b + 10, k2 = b2 / a2; add("again", "The same comparison?", `Still ${vs(d, 2)} apart.`, { ask:askD(`${vs(a2, 2)} and ${vs(b2, 2)} are also ${vs(d, 2)} apart. Is the red bar still ${tmS(a, b)} times as long as the blue one?`, [["No, it is fewer times as long", Yes(`${vs(b2, 2)} ÷ ${vs(a2, 2)} is ${isInt(r6(k2 * 10)) ? "" : "about "}${vs(k2, 1)}. The same gap matters less next to bigger amounts.`)], ["Yes, they are still the same distance apart", "The gap is the same. But how many times does the blue bar fit now?"], ["No, it is more times as long", "Look at how much of the blue bar the gap is now."]], { ms:1700 }), w:[LINE(`${vs(b2, 2)} ÷ ${vs(a2, 2)} ${isInt(r6(k2 * 100)) ? "=" : "≈"} ${vs(k2, 2)}`, { gate:"again" })] }); }
    add("live", "Explore", "Drag the end of either bar.", liveD());
  }
  const UE = { s:"a minute", min:"an hour", cm:"a metre", g:"a kilogram", mL:"a litre", m:"a kilometre", c:"a dollar", h:"a day", days:"a week", mm:"a centimetre", kg:"a tonne" };
  const KW = { l:"lengths", t:"lengths of time", m:"masses", v:"amounts of liquid", $:"amounts of money" };
  function stepsUnit(add, q, R, set){
    const { C, V, u, f, bi, raw, us, g, s, H } = R, si = 1 - bi, cv = raw[bi], cu = us[bi], N = V[bi], uw = uW(u, 2), pf = [2, 3, 5, 7].find(p => g % p === 0), per = UE[u] || amH(1, cu);
    add("yet", "Can you compare them yet?", "Look at the boxes.", { ask:askD("Can you write the ratio yet?", [["Not yet: the units don’t match", Yes(`one is in ${uW(us[0], 2)} and the other is in ${uW(us[1], 2)}, so the boxes aren’t the same size.`)], [`Yes: ${RT(...raw)}`, `That puts ${vs(raw[0])} ${uW(us[0], raw[0])} with ${vs(raw[1])} ${uW(us[1], raw[1])}. Is one ${uW(us[si], 1)} the same size as one ${uW(us[bi], 1)}?`], ["No, you can never compare them", `They are both ${KW[UN[u][0]]}. Change one of them so that the units match.`]]) });
    add("unit", "Make the boxes match", `Change ${uW(cu, 2)} to ${uw}.`, { ask:askV(`How many ${uw} are in ${amH(cv, cu)}?`, [amH(N, u), Yes(`${vs(cv)} × ${vs(f)}.`)], N, f === 60 ? [[amH(cv * 100, u), `There are 60 ${uw} in ${per}, not 100.`, cv * 100], [amH(cv * 10, u), `There are 60 ${uw} in ${per}, not 10.`, cv * 10], [amH(60, u), `That is ${per}.`, 60]] : [[amH(r6(cv * f / 10), u), `There are ${vs(f)} ${uw} in ${per}, not ${vs(f / 10)}.`, cv * f / 10], [amH(cv * f * 10, u), `There are ${vs(f)} ${uw} in ${per}, not ${vs(f * 10)}.`, cv * f * 10]]), w:[LINE(`${amH(cv, cu)} = ${amH(N, u)}`, { gate:"unit" })] });
    add("rat", "Write the ratio", "The same units, in the same order as the words.", { ask:askR(`What is the ratio of ${C.r[0]} to ${C.r[1]}?`, [V, Yes(`both are in ${uw} now.`)], [[raw, "Those are the numbers before the units matched."], [RV2(V), `That is ${C.r[1]} to ${C.r[0]}. Keep the order of the words.`], [[V[0], V[0] + V[1]], "That compares the first with both together."]]), w:[LINE(RT(...V), { gate:"rat", ans:g === 1 })] });
    if(g > 1){
      add("big", "The biggest box that fits", "It has to fit both bars exactly.", { ask:askV("What is the <b>biggest</b> box that fits both bars exactly?", [amH(g, u), Yes(`${vs(g)} goes into ${vs(V[0])} and into ${vs(V[1])}, and nothing bigger does.`)], g, [[amH(g / pf, u), "That fits both, but a bigger box fits too.", g / pf], [amH(2 * g, u), `${vs(2 * g)} doesn’t go into ${vs(V.find(v => v % (2 * g)))} exactly.`, 2 * g], g % 10 === 0 && g > 10 ? [amH(10, u), "That fits both, but a bigger box fits too.", 10] : [amH(1, u), "That fits both, but a bigger box fits too.", 1]]) });
      add("sim", "In simplest form", "Count the bigger boxes.", { ask:askR(`Use boxes of ${amH(g, u)}. What is the ratio of ${C.r[0]} to ${C.r[1]} now?`, [s, Yes(`${vs(V[0])} ÷ ${vs(g)} and ${vs(V[1])} ÷ ${vs(g)}.`)], [[simR(raw.map(v => r6(v * 100))), `That comes from ${RT(...raw)}, before the units matched.`], [RV2(s), "The boxes are right. Check the order."], [[s[0], s[0] + s[1]], "That compares the first with both together."], [[s[0], s[1] + 1], "Count the boxes again."]], { eq:true }), w:[LINE(`${RT(...V)} = ${RT(...s)}`, { gate:"sim", ans:true })] });
    }
    const w = simR(raw.map(v => r6(v * 100)));
    if(set.tem && !eqR(w, s)){ const hi = raw[0] > raw[1] ? 0 : 1, k = raw[hi] / raw[1 - hi], x = C.x.map(cap), y = C.r, kT = `${isInt(r6(k * 10)) ? "" : "about "}${vs(k, 1)}`; add("wr", "What does it say?", "Read the ratio back in words.", { ask:askD(`A student forgets the units and writes ${RT(...w)}. What does that say?`, [[`${x[hi]} is ${kT} ${C.as} ${y[1 - hi]}`, Yes(`the bars show that can’t be right.`)], [`${x[1 - hi]} is ${kT} ${C.as} ${y[hi]}`, "Which number is bigger? That one is the bigger amount."], [`${x[hi]} is ${kT} ${uW(us[hi], 2)} ${C.more}`, "A ratio says how many times, not how much more."]]) }); }
    if(set.what && g > 1) add("free", "Where did the units go?", `${RTt(...s)}`, { ask:askD(`Does ${RT(...s)} need units?`, [["No: it is true in any unit", Yes(`for every ${vs(s[0])} ${s[0] === 1 ? "box" : "boxes"} of one there ${s[1] === 1 ? "is" : "are"} ${vs(s[1])} of the other, whatever the box is.`)], [`Yes: ${uW(us[0], 2)}, because that is what they started in`, `Try it in ${uW(us[bi], 2)}: it is still ${RT(...s)}.`], [`Yes: ${amH(s[0], us[0])} to ${amH(s[1], us[1])}`, "Then the boxes wouldn’t be the same size."]]) });
    add("live", "Explore", "Drag the end of either bar.", liveD());
  }
  function stepsTri(add, q, R, set){
    const { C, V, o, hi, lo, g, s } = R, X = o.map(i => V[i]), N = o.map(i => C.w[i]), k = V[hi] / V[lo], r3 = X.slice().reverse(), sw = [X[1], X[0], X[2]];
    add("rat", "Three in one ratio", "Keep the order of the words.", { ask:askR(`What is the ratio of <b>${N[0]} to ${N[1]} to ${N[2]}</b>?`, [X, Yes("the same order as the words.")], [[V, `That is ${C.w[0]} to ${C.w[1]} to ${C.w[2]}.`], [r3, `That is ${N[2]} to ${N[1]} to ${N[0]}.`], [sw, `That is ${N[1]} first.`], [[X[0], X[2], X[1]], `That has ${N[2]} before ${N[1]}.`]]), w:[LINE(RT(...X), { gate:"rat", ans:g === 1 })] });
    add("times", "How many times as much?", `Lay one bar along the other.`, { ask:Object.assign(askV(q.c === "own" ? `${cap(C.w[hi])} is how many <b>times as much</b> as ${C.w[lo]}?` : C.u ? `How many <b>times as much</b> ${C.w[hi]} is there as ${C.w[lo]}?` : `How many <b>times as many</b> ${C.w[hi]} are there as ${C.w[lo]}?`, [`${tmS(V[lo], V[hi])} times`, Yes(`${vs(V[hi])} ÷ ${vs(V[lo])}.`)], k, timesL(V[lo], V[hi], V[hi] - V[lo])), { ms:1700 }), w:[LINE(`${vs(V[hi])} ÷ ${vs(V[lo])} ${tmL(V[lo], V[hi])}`, { gate:"times" })] });
    if(g > 1) add("sim", "In simplest form", `One box that fits all three: ${vs(g)}.`, { ask:askR(`Join the boxes in ${inG(g)}. What is ${RT(...X)} now?`, [o.map(i => s[i]), Yes(`each number ÷ ${g}.`)], [[X.map(v => v - g), `That takes ${g} off each one. Join them instead: divide by ${g}.`], [[X[0] / g, X[1] / g, X[2]], "Join the boxes in all three bars."], [o.map(i => s[i]).reverse(), "Check the order."]]), w:[LINE(`${RT(...X)} = ${RT(...o.map(i => s[i]))}`, { gate:"sim", ans:true })] });
    if(set.what){ const P = [0, 1, 2].filter(z => z !== hi), x = P[1], y = P[0]; add("pair", "Just two of them", "Leave the other one out.", { ask:askR(`What is the ratio of ${C.w[x]} to ${C.w[y]}, just those two?`, [[V[x], V[y]], Yes(`leaving out ${C.w[hi]} doesn’t change the other two.`)], [[[V[y], V[x]], `That is ${C.w[y]} to ${C.w[x]}.`], [[V[x], sumV(V)], "That compares it with all three."], [[V[x], V[hi]], `That is ${C.w[x]} to ${C.w[hi]}.`], [[V[x] + 1, V[y]], "Count the boxes again."]]) }); }
    add("live", "Explore", "Drag the end of either bar.", liveD());
  }
  function stepsGrow(add, q, R, set){
    const { C, d, k1, k2, f } = R, [A, B] = C.x, low = z => z.charAt(0).toLowerCase() + z.slice(1), W = { a:low(A), b:low(B), s:"it depends" };
    add("vote", "What do you think?", "You can change your mind later.", { ask:holdA(C.ask, [["a", A], ["b", B], ["s", "It depends how you compare"]]) });
    add("gr", "How many more?", "Look at the dashed part of each bar.", { ask:askD(`How much did each one ${C.u === "members" ? "gain" : "grow"}?`, [[`Both the same: ${f(d)}`, Yes(`${q.b} − ${q.a} and ${q.f} − ${q.e} are both ${d}.`)], [`${f(q.b)} and ${f(q.f)}`, "That is how big they are now."], [`${B} by more`, `${q.f} − ${q.e} is ${d}, the same as ${q.b} − ${q.a}.`]]), w:[LINE(`${q.b} − ${q.a} = ${d}, ${q.f} − ${q.e} = ${d}`, { gate:"gr" })] });
    const T = (id, X, a, b, k) => add(id, `${X}: how many times?`, "Lay the old bar along the new one.", { ask:Object.assign(askV(`${X} is now how many times ${C.u === "members" ? "as big as it was" : C.u === "kg" ? "as heavy as it was" : "as tall as it was"}?`, [`${tmS(a, b)} times`, Yes(`${b} ÷ ${a}.`)], tmX(a, b) ? k : Math.round(k * 10) / 10, timesL(a, b, d)), { ms:1600 }), w:[LINE(`${b} ÷ ${a} ${tmL(a, b)}`, { gate:id })] });
    T("tA", A, q.a, q.b, k1); T("tB", B, q.e, q.f, k2);
    add("res", "So which grew more?", "Say how you are comparing.", { ask:askD(C.ask, [[`By how many more, they are the same. By how many times, ${low(A)}`, Yes("both answers are true. Say which way you are comparing.")], [`${A}, whichever way you compare`, `By how many more, both grew by ${f(d)}.`], [`${B}, because ${f(q.f)} is the most`, "That is how big it is now, not how much it grew."]]), tipNow:() => `Say how you are comparing.${verdict("vote", W, "s")}` });
    add("live", "Explore", "Drag the end of either bar.", liveD());
  }

  /* ---------------- tab 2 ---------------- */
  function stepsCut(add, q, R, set){
    const { C, u } = R, { a, b, m, n } = q, un = v => amH(v, u), A = n * a, extra = A - a, S3 = { 2:"in half", 3:"into three" }[m] || `into ${m}`, f1_ = (a + 1) / (a + b + 2), eq1 = a === b;
    add("cut", "Cut every box", `Every box ${S3}, in both bars.`, { ask:askR(`Cut <b>every</b> box ${S3}. How many boxes are there of each now?`, [[m * a, m * b], Yes(`every box became ${wN(m)}.`)], [[[a + m, b + m], `That adds ${m} boxes to each. Every box turns into ${wN(m)}.`], [[m * a, b], `The ${C.w[1]} boxes were cut too.`], [[a, b], "Count the smaller boxes."], [[a, m * b], `The ${C.w[0]} boxes were cut too.`]]), w:[LINE(`${RT(a, b)} = ${RT(m * a, m * b)}`, { gate:"cut" })] });
    add("same", "Has the mix changed?", "Look at the length of each bar.", { ask:askD(`Is it still ${C.is}?`, [["Yes, exactly the same", Yes("nothing was poured in. The boxes are just smaller.")], ["No, there is more of it now", "There are more boxes, but each one is smaller. The bars are still as long as they were."], [`No, it is ${C.up}`, "Both bars were cut in the same way."]]) });
    add("batch", "A bigger batch", `${cap(wN(n))} batches of ${RTt(a, b)}.`, { ask:Object.assign(askV(`For a big batch, use <b>${un(A)}</b> of ${C.w[0]}. How much ${C.w[1]} keeps ${C.is}?`, [un(n * b), Yes(`that is ${wN(n)} batches, and ${n} × ${b} = ${n * b}.`)], n * b, [[un(b + extra), `That adds ${extra} to each. The mix would be ${shade(C, R.f, A / (A + b + extra))}.`, b + extra], [un(b), `That is enough for one batch.`, b], [un(A), `Then there would be as much ${C.w[1]} as ${C.w[0]}.`, A], [un((n + 1) * b), `That is ${n + 1} batches of ${C.w[1]}.`, (n + 1) * b], [un(n + b), `${n} batches means ${n} × ${b}, not ${n} + ${b}.`, n + b]]), { ms:1800 }), w:[LINE(`${RT(a, b)} = ${RT(A, n * b)}`, { gate:"batch", ans:true })] });
    if(set.tem && !eq1) add("add", "Add 1 to each instead?", "Watch the strip.", { ask:askD(`Add ${un(1)} of each to the first mix: ${RT(a + 1, b + 1)}. Is it still ${C.is}?`, [[`No, it is ${shade(C, R.f, f1_)}`, Yes(`1 more is a bigger change to ${Math.min(a, b)} than to ${Math.max(a, b)}.`)], ["Yes, both went up by 1", "The gap is the same, but the mix isn’t. Look at the strip."], [`No, it is ${shade(C, f1_, R.f)}`, `${cap(a < b ? C.w[0] : C.w[1])} had less to begin with, so 1 more matters more to it.`]]), w:[LINE(`${RT(a + 1, b + 1)} is ${shade(C, R.f, f1_)}`, { gate:"add" })] });
    if(set.what) add("rule", "What keeps a ratio the same?", "Think about what you did to the boxes.", { ask:askD(`What can you do to <b>both</b> numbers and still have ${C.is}?`, [["Multiply or divide both by the same number", Yes("cutting, joining and making more batches all do that.")], ["Add the same number to both", `${eq1 ? RT(1, 2) : RT(a, b)} and ${eq1 ? RT(2, 3) : RT(a + 1, b + 1)} aren’t the same mix.`], ["Anything, if you do it to both", "Adding the same number to both changes the mix."]]) });
    add("live", "Explore", "Match the mix, or make a new one.", liveD());
  }
  function stepsSimp(add, q, R, set){
    const { C, V, h, s, p, r1 } = R, T3_ = V.length > 2, both = T3_ ? "all three" : "both", all = T3_ ? listAnd(V.map(v => vs(v))) : `${vs(V[0])} and ${vs(V[1])}`, ord = T3_ ? "" : ` of ${C.w[0]} to ${C.w[1]}`, mn = Math.min(...V);
    if(p) add("grp", R.big ? "Bigger boxes" : "Join the boxes", R.big ? `Every box is ${amLT(p, R.u)}, in ${both} bars.` : `In ${inG(p)}, in ${both} bars.`, { ask:askR(R.big ? `Make every box ${amH(p, R.u)}. What is the ratio now?` : `Join the boxes in ${inG(p)}. What is the ratio now?`, [r1, Yes(`each number ÷ ${p}.`)], [[V.map(v => v - p), R.big ? `That takes ${p} off each. Divide by ${p}.` : `That takes ${p} off each. Every ${wN(p)} boxes turn into one.`], [T3_ ? [r1[0], r1[1], V[2]] : [r1[0], V[1]], `Join the boxes in ${both} bars.`], [RV2(r1), "Check the order."], [V, "Count the bigger boxes."]]), w:[LINE(`${RT(...V)} = ${RT(...r1)}`, { gate:"grp" })] });
    const V0 = p ? r1 : V, h0 = p ? h / p : h, m0 = Math.min(...V0), no = z => V0.find(v => v % z), f0 = [2, 3, 5, 7].find(z => h0 % z === 0 && z < h0), all0 = listAnd(V0.map(v => vs(v)));
    add("big", p ? "Can you join them again?" : "The biggest box that fits", `The new boxes have to fit ${both} bars exactly.`, { ask:askV(`What is the <b>biggest</b> number of boxes you can join ${p ? "now" : "into one"}, so that they fit ${both} bars exactly?`, [`${h0}`, Yes(`${h0} goes into ${all0}, and nothing bigger goes into ${both}.`)], h0, [f0 ? [`${f0}`, `${f0} fits ${both}, but a bigger group fits too.`, f0] : null, m0 !== h0 ? [`${m0}`, `${m0} doesn’t go into ${no(m0)} exactly.`, m0] : null, [`${2 * h0}`, `${2 * h0} doesn’t go into ${no(2 * h0)} exactly.`, 2 * h0], ["1", "Then nothing is joined. A bigger group fits too.", 1], [`${h0 + 1}`, `${h0 + 1} doesn’t go into ${no(h0 + 1)} exactly.`, h0 + 1]]) });
    add("sim", "In simplest form", "Now nothing bigger fits.", { ask:askR(`Join them in ${inG(h0)}. What is the ratio${ord} now?`, [s, Yes(`${listAnd(V0.map(v => nw(`${vs(v)} ÷ ${h0}`)))}.`)], [[V0, "Count the bigger boxes."], [RV2(s), "The numbers are right. Check the order."], [s.map((v, i) => i ? v + 1 : v), "Count the boxes again."], [V0.map(v => v - h0), `That takes ${h0} off each. Divide by ${h0}.`]]), w:[LINE(`${RT(...V0)} = ${RT(...s)}`, { gate:"sim", ans:true })] });
    if(p && set.what) add("one", "All in one go", `First ÷ ${p}, then ÷ ${h0}.`, { ask:askV(`What <b>one</b> number could you divide by, to go from ${RT(...V)} straight to ${RT(...s)}?`, [`${h}`, Yes(`÷ ${p} and then ÷ ${h0} is ÷ ${h}. It is the highest common factor of ${all}.`)], h, [[`${p + h0}`, `Two lots of joining multiply: ${p} × ${h0}, not ${p} + ${h0}.`, p + h0], [`${h0}`, `${V[0]} ÷ ${h0} is ${vs(V[0] / h0, 2)}, not ${s[0]}.`, h0], [`${p}`, `That only gets to ${RT(...r1)}.`, p], [`${2 * h}`, `${2 * h} doesn’t go into ${V.find(v => v % (2 * h))} exactly.`, 2 * h]]), w:[LINE(`÷ ${p}, then ÷ ${h0}, is ÷ ${h}`, { gate:"one" })] });
    if(set.tem && !same3(s)){ const x = R.big ? 10 * Math.floor((mn - 1) / 10) : mn - Math.min(...s), Z = V.map(v => v - x); if(x > 0 && !eqR(Z, V)) add("add", "Take the same from each?", T3_ ? "Compare the bars." : "Watch the strip.", { ask:askD(`Take ${x} off each one instead: ${RT(...Z)}. Is it still ${C.is}?`, [[T3_ ? "No, it is a different mix" : `No, it is ${shade(C, R.f, shr(Z))}`, Yes(`${x} is a bigger part of ${mn} than of ${Math.max(...V)}.`)], ["Yes, the same was taken from each", "The gaps are the same, but the mix isn’t."], [T3_ ? "Yes, because the numbers are smaller" : `No, it is ${shade(C, shr(Z), R.f)}`, T3_ ? "Smaller numbers can make the same mix, but only when you divide." : `Look at which one has lost more of what it had.`]]) }); }
    if(set.what) add("rule", "How do you know?", `Why does it stop at ${RTt(...s)}?`, { ask:askD(`How do you know ${RT(...s)} is the simplest form?`, [[`Only groups of 1 fit ${both}`, Yes(`no number bigger than 1 goes into ${listAnd(s.map(v => vs(v)))}.`)], ["The numbers are small", "So are 2 and 4, but they can still be joined in twos."], [`They aren’t ${T3_ ? "all" : "both"} even`, "3 and 9 aren’t even, but they can be joined in threes."]]) });
    add("live", "Explore", T3_ ? "Mix two colours of paint. Match the green." : "Match the mix, or make a new one.", liveD());
  }
  function stepsWhole(add, q, R, set){
    const { C, N, v, L, V, g, s, H, dec } = R, opt = [2, 3, 4, 5, 6, 8, 10, 12].filter(z => z !== L), good = z => v.every(x => isInt(r6(x * z))), bad = z => { const i = v.findIndex(x => !isInt(r6(x * z))), x = rat(N[i].q.n * z, N[i].q.d); return `${H[i]} × ${z} is ${dec ? vs(v[i] * z, 3) : nw(mxH(x.n, x.d))}. That isn’t whole yet.`; }, wr = opt.filter(z => !good(z)), alt = opt.find(z => good(z) && z <= 12);
    const a0 = askD("Cut every box into the same number of pieces. How many, so that <b>both</b> numbers are whole?", [[`${L}`, Yes(`${H[0]} × ${L} = ${V[0]}, and ${H[1]} × ${L} = ${V[1]}.`)], alt ? [`${alt}`, `That works too: ${RT(...v.map(x => vs(r6(x * alt))))}. But ${L} is enough.`] : null, wr.length ? [`${wr[L % 2 && wr.length > 1 ? 1 : 0]}`, bad(wr[L % 2 && wr.length > 1 ? 1 : 0])] : null, wr.length > 2 ? [`${wr[2]}`, bad(wr[2])] : null].filter(Boolean));
    if(alt) a0.also = [a0.opts[1][0]];
    add("big", "Cut them into whole boxes", dec ? "How many pieces turn the part of a box into whole ones?" : "Look at the bottom numbers.", { ask:a0 });
    add("now", "Count the pieces", `Every box is cut into ${L}.`, { ask:askR(`Cut every box into ${L}. What is ${nw(`${H[0]} : ${H[1]}`)} now?`, [V, Yes(`both numbers × ${L}.`)], [[[V[0], v[1] === 1 || isInt(v[1]) ? v[1] : V[1] + 1], isInt(v[1]) ? `The ${C.w[1]} boxes were cut too.` : "Count the pieces again."], [[isInt(v[0]) ? v[0] : V[0] + 1, V[1]], isInt(v[0]) ? `The ${C.w[0]} boxes were cut too.` : "Count the pieces again."], [RV2(V), "Check the order."], [V.map(x => x + L), `Multiply by ${L}. Don’t add ${L}.`]]), w:[LINE(`${H[0]} : ${H[1]} = ${RT(...V)}`, { gate:"now", ans:g === 1 })] });
    if(g > 1) add("sim", "In simplest form", `Join them in ${inG(g)}.`, { ask:askR(`Can ${RT(...V)} be simpler?`, [s, Yes(`${g} goes into both.`)], [[V, `${g} goes into both ${V[0]} and ${V[1]}.`], [RV2(s), "Check the order."], [V.map(x => x - g), `That takes ${g} off each. Divide by ${g}.`], [[s[0], s[1] + 1], "Count again."]]), w:[LINE(`${RT(...V)} = ${RT(...s)}`, { gate:"sim", ans:true })] });
    if(set.tem){
      const one = N.filter(x => !isInt(x.q.v)).length === 1, z = v.map((x, i) => +String(q[i ? "b" : "a"]).replace(".", ""));
      if(dec && one && !eqR(z, s)) add("wr", "What went wrong?", "Compare it with the bars.", { ask:askD(`A student leaves out the point and writes ${RT(...z)}. What went wrong?`, [["Only one of the numbers was multiplied by 10", Yes("do the same to both, or the mix changes.")], ["Nothing. Points don’t matter", `Is there ${vs(Math.max(z[0] / z[1], z[1] / z[0]), 1)} times as much of one as of the other?`], ["They should have added 10 to both", "Adding the same to both changes the mix."]]) });
      if(!dec && N.every(x => x.k === "f") && N[0].d !== N[1].d && !eqR([N[0].n, N[1].n], s)) add("wr", "Just the top numbers?", "Are the pieces the same size?", { ask:askD(`A student uses just the top numbers: ${RT(N[0].n, N[1].n)}. When would that be right?`, [["When the bottom numbers are the same", Yes("then the pieces are all the same size.")], ["Always", `Here it would be wrong: it is ${RT(...s)}.`], ["Never", `Try ${nw(`${FR(3, 8)} : ${FR(5, 8)}`)}. The pieces match, so it is ${RT(3, 5)}.`]]) });
    }
    if(set.what) add("same", "Has the mix changed?", "Look at the strip.", { ask:askD(`Is ${RT(...s)} still ${C.is} as ${nw(`${H[0]} : ${H[1]}`)}?`, [["Yes, exactly the same", Yes("both bars were cut in the same way.")], ["No, there is more of it now", "The numbers are bigger, but the pieces are smaller."], [`No, it is ${C.up}`, "Both bars were cut in the same way."]]) });
    add("live", "Explore", "Match the mix, or make a new one.", liveD());
  }

  /* ---------------- tab 3 ---------------- */
  const frE = (a, b) => { const r = rat(a, b); return r.d === b ? FR(a, b) : `${FR(a, b)} = ${r.d === 1 ? r.n : FR(r.n, r.d)}`; };
  function stepsPart(add, q, R, set){
    const { C, V, B, fr } = R, T3_ = V.length > 2, w = C.w;
    if(!T3_) add("oth", `Compare them with the ${w[1]}`, `The ${w[1]} are the whole bar here.`, { ask:askV(`The number of ${w[0]} is what fraction of the number of <b>${w[1]}</b>?`, [frE(V[0], V[1]), Yes(V[0] < V[1] ? `${V[0]} of the ${V[1]} boxes.` : `more than 1, because there are more ${w[0]} than ${w[1]}.`)], V[0] / V[1], [[frE(V[0], B), `That is out of ${C.all}. Compare with the ${w[1]}.`, V[0] / B], [frE(V[1], V[0]), "That is the other way round.", V[1] / V[0]], [frE(V[1], B), `That is the ${w[1]} out of ${C.all}.`, V[1] / B]]), w:[LINE(`${FR(V[0], V[1])}${rat(V[0], V[1]).d === V[1] ? "" : ` = ${rat(V[0], V[1]).d === 1 ? rat(V[0], V[1]).n : FR(rat(V[0], V[1]).n, rat(V[0], V[1]).d)}`} of the ${w[1]}`, { gate:"oth" })] });
    add("whole", "Put them in one line", "Now the whole is everything.", { ask:Object.assign(askV(`Slide the bars together. How many boxes are in <b>the whole</b>?`, [`${B}`, Yes(`${V.join(" + ")}.`)], B, [[`${Math.max(...V)}`, "That is only the longest bar.", Math.max(...V)], [`${V.reduce((a, v) => a * v, 1)}`, "Add them. The bars go end to end.", V.reduce((a, v) => a * v, 1)], [`${B + 1}`, "Count the boxes again.", B + 1], [`${V[0]}`, `That is only the ${w[0]}.`, V[0]]]), { ms:1500 }), w:[LINE(`${V.join(" + ")} = ${B} boxes`, { gate:"whole" })] });
    add("frac", "A part of the whole", `${V[0]} of the ${B} boxes.`, { ask:askV(`What fraction of <b>${C.all}</b> are ${C.is[0]}?`, [frE(V[0], B), Yes(`${V[0]} of all ${B} boxes.`)], V[0] / B, [[frE(V[0], V[1]), `That is out of the ${w[1]} only. The whole is ${B} boxes.`, V[0] / V[1]], [frE(V[1], B), `Those are the ${w[1]}.`, V[1] / B], [FR(1, B), "That is one box.", 1 / B], [frE(B - V[0], B), `Those are the ones that aren’t ${C.is[0]}.`, (B - V[0]) / B]]), w:[LINE(`${FR(V[0], B)}${fr[0].d === B ? "" : ` = ${FR(fr[0].n, fr[0].d)}`} of ${C.all}`, { gate:"frac", ans:true })] });
    if(set.tem && !T3_) add("wr", "Out of the wrong whole", "What is it a part of?", { ask:askD(`A student says, “The ratio is ${RT(...V)}, so ${FR(V[0], V[1])} of ${C.all} are ${C.is[0]}.” What went wrong?`, [[`${V[1]} is only the ${w[1]}, not everything`, Yes(`everything is ${V[0]} + ${V[1]} = ${B} boxes.`)], ["Nothing. That is right", `The whole is ${B} boxes, not ${V[1]}.`], [`It should be ${FR(V[1], V[0])}`, `That still leaves the ${w[0]} out of the whole.`]]) });
    if(!T3_ && V[0] < V[1]) add("who", "Who is right?", "A fraction of what?", { ask:askD(`Tia says, “It is ${FR(rat(V[0], V[1]).n, rat(V[0], V[1]).d)}.” Leo says, “It is ${FR(fr[0].n, fr[0].d)}.” Who is right about the ${w[0]}?`, [["Both, if they say what it is a part of", Yes(`${FR(rat(V[0], V[1]).n, rat(V[0], V[1]).d)} as many as the ${w[1]}, and ${FR(fr[0].n, fr[0].d)} of ${C.all}.`)], ["Only Tia", `Leo is right too: it is ${FR(fr[0].n, fr[0].d)} of ${C.all}.`], ["Only Leo", `Tia is right too, if she means compared with the ${w[1]}.`]]) });
    if(set.what) add("rest", T3_ ? "The rest" : `And the ${w[1]}?`, "All the fractions together make 1.", { ask:T3_ ? askV(`What fraction are <b>not</b> ${C.is[0]}?`, [frE(B - V[0], B), Yes(`1 − ${FR(V[0], B)}.`)], (B - V[0]) / B, [[frE(V[1], B), `Those are only the ${w[1]}.`, V[1] / B], [frE(V[0], B), `Those are the ${w[0]}.`, V[0] / B], [frE(V[0], B - V[0]), `That compares the ${w[0]} with the rest.`, V[0] / (B - V[0])], [frE(V[2], B), `Those are only the ${w[2]}.`, V[2] / B]]) : askV(`What fraction of ${C.all} are ${C.is[1]}?`, [frE(V[1], B), Yes(`${FR(V[0], B)} and ${FR(V[1], B)} make 1.`)], V[1] / B, [[frE(V[0], B), `Those are the ${w[0]}.`, V[0] / B], [frE(V[1], V[0]), `That is out of the ${w[0]} only.`, V[1] / V[0]], [FR(1, B), "That is one box.", 1 / B], [frE(V[0], V[1]), `That compares the ${w[0]} with the ${w[1]}.`, V[0] / V[1]]]), w:[LINE(T3_ ? `1 − ${FR(V[0], B)} = ${FR(B - V[0], B)}` : `${FR(V[0], B)} + ${FR(V[1], B)} = 1`, { gate:"rest" })] });
    add("live", "Explore", "Drag the join, or the end of the bar.", liveD());
  }
  function stepsBack(add, q, R, set){
    const { C, V, B } = R, { p } = q, r = V[1], w = C.w;
    add("box", "Draw the whole", "The bottom number says how many equal boxes.", { ask:askV(`How many equal boxes should <b>the whole</b> have?`, [`${B}`, Yes(`the fraction is out of ${B}.`)], B, [[`${p}`, `Those are just the ${w[0]}.`, p], [`${p + B}`, `The ${p} ${p === 1 ? "is" : "are"} already part of the ${B}.`, p + B], [`${r}`, `Those are just the ${w[1]}.`, r]]) });
    add("rest", "How many are left?", `${p} of the ${B} ${p === 1 ? "is" : "are"} taken.`, { ask:askV(`How many boxes are ${C.is[1]}?`, [`${r}`, Yes(`${B} − ${p}.`)], r, [[`${B}`, `That is the whole. ${p} of them ${p === 1 ? "is" : "are"} ${C.is[0]}.`, B], [`${p}`, `Those are ${C.is[0]}.`, p], [`${B + p}`, "Take away. The rest is what is left of the whole.", B + p]]), w:[LINE(`${B} − ${p} = ${r} boxes`, { gate:"rest" })] });
    add("rat", "Write the ratio", "Slide the bars apart and count.", { ask:Object.assign(askR(`What is the ratio of ${w[0]} to ${w[1]}?`, [V, Yes(`${p} ${p === 1 ? "box" : "boxes"} and ${r} ${r === 1 ? "box" : "boxes"}.`)], [[[p, B], `That compares the ${w[0]} with <b>all</b> of them.`], [RV2(V), "Check the order."], [[B, r], `That compares the whole with the ${w[1]}.`], [[p, r + 1], "Count again."]]), { ms:1500 }), w:[LINE(RT(...V) + (hcfL(V) > 1 ? ` = ${RT(...simR(V))}` : ""), { gate:"rat", ans:true })] });
    if(set.tem) add("wr", "Out of the wrong whole", `Read ${RTt(p, B)} back in words.`, { ask:askD(`A student writes ${RT(p, B)}. What does that say?`, [[`For every ${p} ${C.is[0]}, there are ${B} ${C.is[1]}`, Yes(`then there would be ${p + B} boxes, not ${B}.`)], [`${p} out of every ${B} are ${C.is[0]}`, `That is what the fraction ${FR(p, B)} says. A ratio compares the two parts.`], [`There are ${B} altogether`, `A ratio of ${RT(p, B)} has ${p} + ${B} = ${p + B} boxes.`]]) });
    if(set.what) add("oth", `Compare them with the ${w[1]}`, "A different whole, so a different fraction.", { ask:askV(`The number of ${w[0]} is what fraction of the number of ${w[1]}?`, [frE(p, r), Yes(`${p} ${p === 1 ? "box" : "boxes"} compared with ${r}.`)], p / r, [[frE(p, B), `That is out of ${C.all}.`, p / B], [frE(r, p), "That is the other way round.", r / p], [frE(r, B), `Those are the ${w[1]} out of ${C.all}.`, r / B]]), w:[LINE(`${FR(p, r)} of the ${w[1]}`, { gate:"oth" })] });
    add("live", "Explore", "Drag the join, or the end of the bar.", liveD());
  }
  function stepsBack3(add, q, R, set){
    const { C, V, B, F, L } = R, w = C.w, H = F.map(nmH), m = Math.max(F[0].d, F[1].d), wr = [F[0].d + F[1].d, m === L ? L * 2 : m, F[0].d * F[1].d].filter(z => z !== L), ok = z => F.every(x => z % x.d === 0), why = z => ok(z) ? `That works, but ${L} is enough.` : `You can’t cut ${H[z % F[0].d ? 0 : 1]} out of ${z} equal boxes.`;
    const a0 = askD(`How many equal boxes let you show <b>both</b> ${H[0]} and ${H[1]}?`, [[`${L}`, Yes(`${H[0]} is ${V[0]} of them, and ${H[1]} is ${V[1]}.`)]].concat(wr.concat([L + 1]).map(z => [`${z}`, why(z)]))); a0.also = a0.opts.filter(z => z[0] !== "a" && ok(+z[1])).map(z => z[0]);
    add("box", "Draw the whole", "Both fractions have to fit the same boxes.", { ask:a0 });
    add("cts", "How many are left?", `Use ${L} boxes.`, { ask:askV(`Use ${L} boxes. How many are ${C.is[2]}?`, [`${V[2]}`, Yes(`${L} − ${V[0]} − ${V[1]}.`)], V[2], [[`${L - V[0]}`, `Take the ${w[1]} away too.`, L - V[0]], [`${L - V[1]}`, `Take the ${w[0]} away too.`, L - V[1]], [`${V[0]}`, `Those are ${C.is[0]}.`, V[0]], [`${V[2] + 1}`, "Count again.", V[2] + 1]]), w:[LINE(`${H[0]} is ${V[0]}, ${H[1]} is ${V[1]}`, { gate:"cts" }), LINE(`${L} − ${V[0]} − ${V[1]} = ${V[2]}`, { gate:"cts" })] });
    add("rat", "Write the ratio", "Slide the bars apart and count.", { ask:Object.assign(askR(`What is the ratio of ${w[0]} to ${w[1]} to ${w[2]}?`, [V, Yes("count the boxes in each bar.")], [[[V[0], V[1], L], `${L} is the whole. The ${w[2]} are ${V[2]}.`], [[F[0].d, F[1].d, 1], "Those are the bottom numbers. Count the boxes."], [V.slice().reverse(), "Check the order."], [[V[1], V[0], V[2]], "Check the order."]]), { ms:1500 }), w:[LINE(RT(...V), { gate:"rat", ans:true })] });
    if(set.what) add("rest", `And the ${w[2]}?`, "All the fractions together make 1.", { ask:askV(`What fraction of ${C.all} are ${C.is[2]}?`, [frE(V[2], L), Yes(`${V[2]} of the ${L} boxes.`)], V[2] / L, [[frE(V[2], V[0] + V[1]), "That compares them with the others.", V[2] / (V[0] + V[1])], [frE(V[1], L), `Those are the ${w[1]}.`, V[1] / L], [frE(V[0], L), `Those are the ${w[0]}.`, V[0] / L], [FR(1, L), "That is one box.", 1 / L]]) });
    add("live", "Explore", "Drag the join, or the end of the bar.", liveD());
  }
  function stepsOver(add, q, R, set){
    const { C, V, B, kH } = R, [a, b] = V, w = C.w, up = a > b;
    add("box", "Draw both bars", `Draw the ${w[1]} as ${b} ${b === 1 ? "box" : "boxes"}.`, { ask:askV(`Draw the ${w[1]} with <b>${b}</b> ${b === 1 ? "box" : "boxes"}. How many of the same boxes do the ${w[0]} need?`, [`${a}`, Yes(up ? `${kH} times ${b} is ${a}.` : `${FR(a, b)} of ${b} is ${a}.`)], a, [[`${b}`, "Then there would be the same number of each.", b], [`${a + b}`, "That is both of them together.", a + b], [`${Math.abs(b - a)}`, "That is only the difference.", Math.abs(b - a)], [`${b * 2}`, `That is 2 times as many.`, b * 2]]), w:[LINE(RT(a, b), { gate:"box" })] });
    add("whole", "Put them in one line", "Now the whole is everything.", { ask:Object.assign(askV("How many boxes are in <b>the whole</b>?", [`${a + b}`, Yes(`${a} + ${b}.`)], a + b, [[`${b}`, `Those are only the ${w[1]}.`, b], [`${a}`, `Those are only the ${w[0]}.`, a], [`${a * b}`, "Add them. The bars go end to end.", a * b], [`${a + b + 1}`, "Count again.", a + b + 1]]), { ms:1500 }), w:[LINE(`${a} + ${b} = ${a + b} boxes`, { gate:"whole" })] });
    add("frac", "A part of the whole", "A different whole, so a different fraction.", { ask:askV(`What fraction of <b>${C.all}</b> are ${C.is[0]}?`, [frE(a, B), Yes(`${a} of all ${B} boxes.`)], a / B, [[frE(a, b), `That compares them with the ${w[1]}. The whole is ${B} boxes.`, a / b], [frE(b, B), `Those are the ${w[1]}.`, b / B], [frE(b, a), `That compares the ${w[1]} with the ${w[0]}.`, b / a]]), w:[LINE(`${FR(a, B)} of ${C.all}`, { gate:"frac", ans:true })] });
    if(set.what) add("who", "Can it be the same?", "Compare the two wholes.", { ask:askD(`Could the ${w[0]} be ${FR(a, b)} of the ${w[1]} <b>and</b> ${FR(a, b)} of ${C.all}?`, [["No, never", Yes(up ? `a part can’t be more than all of it.` : `there are always more ${C.s} than just ${w[1]}.`)], ["Yes, if there are enough of them", "However many there are, the whole is more than one part of it."], ["Yes, that is what it says", `It says ${FR(a, b)} times as many as the ${w[1]}. That isn’t out of everything.`]]) });
    add("live", "Explore", "Drag the join, or the end of the bar.", liveD());
  }

  /* ---------------- tab 4 ---------------- */
  const ASN = { a:"Always", s:"Sometimes", n:"Never" };
  /* what to ask about one example */
  function exAsk(x, i, R){
    const V = x.V, W = x.W, C = R.C, f0 = shr(V);
    if(x.t){ const v = sumV(V) * x.z; return askV(`Say every box is <b>${amH(x.z, "L")}</b>. How much paint is in the mix?`, [amH(v, "L"), Yes(`${sumV(V)} boxes of ${amH(x.z, "L")}.`)], v, x.z === 1 ? [[amH(3, "L"), "That is only the yellow.", 3], [amH(6, "L"), "Add the boxes. Don’t multiply them.", 6]] : [[amH(5, "L"), `Each box is ${amH(x.z, "L")} now, not ${amH(1, "L")}.`, 5], [amH(5 + x.z, "L"), "Every box is 4 L.", 5 + x.z]]); }
    if(x.fr){ const B = sumV(V); return askD(`Try ${RT(...V)}. How much of the mix is blue?`, [[`${FR(V[0], B)}, less than half`, Yes(`half of ${B} boxes would be ${vs(B / 2)}.`)], [`${FR(V[0], V[1])}, more than half`, `That is out of the yellow. The mix is ${B} boxes.`], [`${FR(V[1], B)}, more than half`, "That is the yellow."]]); }
    if(x.nv === 1) return askD(`Make blue ${FR(2, 3)} of the yellow: ${RT(2, 3)}. What fraction of the whole mix is blue?`, [[FR(2, 5), Yes("so it isn’t both.")], [FR(2, 3), "That is out of the yellow. There are 5 boxes in the whole mix."], [FR(3, 5), "That is the yellow."]]);
    if(x.nv === 2) return askD(`Now make blue ${FR(2, 3)} of the whole mix: ${RT(2, 1)}. How does blue compare with the yellow?`, [["There is 2 times as much blue", Yes("so it isn’t both.")], [`Blue is ${FR(2, 3)} of the yellow`, "The yellow is 1 box, and the blue is 2."], [`Blue is ${FR(1, 2)} of the yellow`, `That is the other way round.`]]);
    const same = eqR(V, W), sh = shade(C, f0, shr(W)), other = sh === C.up ? C.dn : C.up;
    if(x.U && !eqR(V, x.U)) return askD(`Pour ${RT(...V)} and ${RT(...x.U)} together to get ${RT(...W)}. Where is the new green on the strip?`, [["Between the two", Yes(`it is ${shade(C, f0, shr(W))} than ${RT(...V)}, and ${shade(C, shr(x.U), shr(W))} than ${RT(...x.U)}.`)], ["Bluer than both", "One of them has a smaller share of blue, and it pulls the mix back."], ["Yellower than both", "One of them has a bigger share of blue, and it pulls the mix back."]], { ms:1500 });
    const hd_ = x.U ? `Pour ${RT(...V)} and ${RT(...x.U)} together to get ${RT(...W)}.` : `Try ${RT(...V)}. ${x.h}, to get ${RT(...W)}.`;
    if(x.up) return askD(`${hd_} What happens to the green?`, [[`It gets ${sh}`, Yes(`blue goes from ${nw(`${FR(V[0], sumV(V))}`)} to ${nw(`${FR(W[0], sumV(W))}`)} of the mix.`)], [`It gets ${other}`, "Compare the shares of blue. Look at the strip."], ["It stays the same", "The gap is the same, but the mix isn’t."]], { ms:1500 });
    return askD(`${hd_} Is it the same green?`, same ? [["Yes, the same", Yes(x.U ? "there is the same amount of yellow for each blue." : eqR(V, [1, 1]) ? "half of it is blue, before and after." : `both numbers were ${W[0] > V[0] ? "multiplied" : "divided"} by ${vs(W[0] > V[0] ? W[0] / V[0] : V[0] / W[0])}.`)], ["No, it is bluer", "Look at the strip. The pointers are in the same place."], ["No, it is yellower", "Look at the strip. The pointers are in the same place."]] : [[`No, it is ${sh}`, Yes(`blue was ${FR(V[0], sumV(V))} of the mix, and now it is ${FR(W[0], sumV(W))}.`)], ["Yes, the same", "Look at the strip. The pointers aren’t in the same place."], [`No, it is ${other}`, "Compare the shares of blue."]], { ms:1500 });
  }
  /* one example, in one line of the working */
  function exLine(x, R){ const V = x.V, W = x.W, C = R.C; return x.t ? `${amH(x.z, "L")} in a box: ${amH(sumV(V) * x.z, "L")}` : x.fr ? `${RT(...V)}: blue is ${FR(V[0], sumV(V))}` : x.nv === 1 ? `${FR(2, 3)} of yellow, ${FR(2, 5)} of all` : x.nv ? `${FR(2, 3)} of all, 2 times yellow` : x.U && !eqR(V, x.U) ? `${RT(...V)}, ${RT(...W)}, ${RT(...x.U)}` : eqR(V, W) ? `${RT(...V)} = ${RT(...W)}` : `${RT(...V)} ≠ ${RT(...W)}`; }
  function stepsAsn(add, q, R, set){
    const A = R.A, [x1, x2] = R.X, W = { a:"always", s:"sometimes", n:"never" }, opts = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
    add("vote", "Always, sometimes or never?", "Decide first. Then test it.", { ask:Object.assign(holdA(`${R.s}<br>When is that true?`, opts), { keep:true }) });
    add("x1", "Try one", "Look at the picture before you decide.", { ask:exAsk(x1, 0, R), w:[LINE(exLine(x1, R), { gate:"x1" })] });
    add("x2", "Try a different one", "One example isn’t enough.", { ask:exAsk(x2, 1, R), w:[LINE(exLine(x2, R), { gate:"x2" })] });
    const why = { [A.a]:Yes(A.y.charAt(0).toLowerCase() + A.y.slice(1)) }; ["a", "s", "n"].forEach(z => { if(z !== A.a) why[z] = A.no[z]; });
    add("res", "So which is it?", "What did the two examples show?", { ask:{ q:`${R.s}<br>When is that true?`, opts, ok:A.a, why, keep:true, ms:600 }, tipNow:() => `What did the two examples show?${verdict("vote", W, A.a)}`, w:[SENT(`${ASN[A.a]}. ${A.y}`, { gate:"res", ans:true })] });
    add("live", "Explore", "Compare two mixes.", liveD());
  }
  function stepsStrong(add, q, R, set){
    const { a, b, c, d } = q, { L, A, B, s } = R, W = { a:"Jug A", b:"Jug B", s:"the same" }, ni = z => `${z % b ? b : d} doesn’t go into ${z} exactly.`;
    add("vote", "What do you think?", "Decide before you work it out.", { ask:holdA("Which drink tastes stronger?", [["a", `Jug A: ${RT(a, b)}`], ["b", `Jug B: ${RT(c, d)}`], ["s", "They taste the same"]]) });
    if(b !== d) add("wat", "Make the water the same", "Then you only have to compare the cordial.", { ask:askV(`Cut the boxes so that both jugs have the <b>same number of water boxes</b>. How many?`, [`${L}`, Yes(L === b || L === d ? `${L} is already in one jug, and the other one can be cut to match.` : `${b} and ${d} both go into ${L}.`)], L, [[`${b + d}`, ni(b + d), b + d], L !== Math.max(b, d) ? [`${Math.max(b, d)}`, ni(Math.max(b, d)), Math.max(b, d)] : [`${Math.min(b, d)}`, "Boxes can be cut into more. Start from the smaller number.", Math.min(b, d)], [`${L + Math.min(b, d)}`, ni(L + Math.min(b, d)), L + Math.min(b, d)]]) });
    const J = (id, nm, x, y, X) => { if(y === L) return; const m = L / y; add(id, `${nm}: ${L} water boxes`, `Cut every box in ${nm} into ${m} pieces.`, { ask:askV(`Cut every box in ${nm} into ${m} pieces. Then ${RT(x, y)} is ${nw(`? : ${L}`)}. How many cordial boxes?`, [`${X}`, Yes(`${x} × ${m}.`)], X, [[`${x}`, "The cordial boxes were cut too.", x], [`${x + L - y}`, `That adds ${L - y} to each. Multiply both by ${m}.`, x + L - y], [`${X + 1}`, "Count again.", X + 1], [`${m}`, `That is what each box is cut into.`, m]]), w:[LINE(`${nm}: ${RT(x, y)} = ${RT(X, L)}`, { gate:id })] }); };
    J("cA", "Jug A", a, b, A); J("cB", "Jug B", c, d, B);
    const mA = b === L ? "" : ` = ${RT(A, L)}`, win = s === "a" ? "Jug A" : s === "b" ? "Jug B" : "", lose = s === "a" ? "Jug B" : "Jug A";
    add("res", "Which is stronger?", "Now the water is the same.", { ask:askD("So which drink tastes stronger?", s === "s" ? [["They taste the same", Yes(`both have ${A} cordial boxes for ${L} of water.`)], ["Jug A", `For ${L} of water, both have ${A} of cordial.`], ["Jug B", `For ${L} of water, both have ${A} of cordial.`]] : [[win, Yes(`${Math.max(A, B)} is more than ${Math.min(A, B)}, for the same ${L} of water.`)], [lose, `For ${L} of water, ${lose} has ${Math.min(A, B)} of cordial and ${win} has ${Math.max(A, B)}.`], ["They taste the same", `For the same water, one has ${Math.max(A, B)} of cordial and the other has ${Math.min(A, B)}.`]]), tipNow:() => `Now the water is the same.${verdict("vote", W, s)}`, w:[SENT(s === "s" ? `Both have ${A} cordial boxes for ${L} water boxes.` : `${win} is stronger: ${Math.max(A, B)} cordial boxes, not ${Math.min(A, B)}, for ${L} water boxes.`, { gate:"res", ans:true })] });
    if(set.tem && a - c < 0 && s === "a") add("wr", "More cordial, so stronger?", "Stronger for the same water.", { ask:askD(`Jug B has more cordial: ${c} boxes, not ${a}. Why isn’t it stronger?`, [["It has more water too", Yes("what matters is how much cordial there is for the same water.")], ["It is stronger", `For ${L} of water it has ${B} of cordial, and Jug A has ${A}.`], ["Cordial isn’t the strong part", "It is. But it is mixed with a different amount of water."]]) });
    add("live", "Explore", "Change either jug.", liveD());
  }
  function stepsFit(add, q, R, set){
    const { s, w } = R, { p, q:Q } = q, [a, b] = s, B = a + b, x = 3;
    add("mk", "Make one to fit", "Change the boxes until it is true.", handS("mk", mkCard, {}));
    const wrong = w ? [[p, Q], `That is ${FR(p, Q)} of the <b>yellow</b>. The whole is ${p + Q} boxes.`] : [[p, Q - p > 0 ? Q - p : Q + p], Q - p > 0 ? `Blue would be ${frE(p, Q - p)} of the yellow.` : `The yellow has to be ${Q} for every ${p} blue.`];
    add("also", "Which others fit?", `${a} blue and ${b} yellow fits. What else does?`, { ask:askR(`${R.goal} ${RT(a, b)} fits. Which of these fits too?`, [[x * a, x * b], Yes(`that is ${RT(a, b)} with both numbers × ${x}.`)], [wrong, [[a + x, b + x], `That adds ${x} to each, so the mix changes.`], [[b, a], "That is the other way round."]], { eq:true }), w:[LINE(`${RT(a, b)} = ${RT(x * a, x * b)}`, { gate:"also" })] });
    add("res", "How many answers are there?", "Think about cutting every box.", { ask:askD("How many ratios fit?", [["As many as you like, but one simplest form", Yes(`every one of them is ${RT(a, b)} in simplest form.`)], ["Only one", `${RT(2 * a, 2 * b)} fits too, and so does ${RT(5 * a, 5 * b)}.`], ["Two or three", `You can multiply both numbers by anything: ${RT(10 * a, 10 * b)} fits.`]]), w:[LINE(`simplest form: ${RT(a, b)}`, { gate:"res", ans:true })] });
    if(set.what) add("oth", w ? "And of the yellow?" : "And of the whole?", "Say what it is a part of.", { ask:w ? askV(`Then blue is what fraction of the <b>yellow</b>?`, [frE(a, b), Yes(`${a} ${a === 1 ? "box" : "boxes"} compared with ${b}.`)], a / b, [[frE(a, B), "That is out of the whole mix.", a / B], [frE(b, a), "That is the other way round.", b / a], [frE(b, B), "That is the yellow, out of the whole mix.", b / B]]) : askV(`Then blue is what fraction of the <b>whole mix</b>?`, [frE(a, B), Yes(`${a} of all ${B} boxes.`)], a / B, [[frE(a, b), "That is out of the yellow.", a / b], [frE(b, B), "That is the yellow.", b / B], [frE(b, a), "That compares the yellow with the blue.", b / a]]) });
    add("live", "Explore", "Compare two mixes.", liveD());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const DRAWP = { two:pTwo, unit:pUnit, tri:pTri, grow:pGrow, cut:pCut, simp:pSimp, whole:pWhole, part:pPart, back:pPart, back3:pPart, over:pPart, asn:pAsn, strong:pStrong, fit:pFit };
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); G.hd = null; (L ? LIVEP[S.set.tab] : DRAWP[S.q.kind])(sp, k, b, L); const pre = L ? "L" : S.q.kind === "fit" && !G.card && k <= IDX.mk ? "M" : ""; if(pre) sp.forEach(s => { s.k = pre + s.k; }); return sp; }
  const rvC = (k, id) => G.card || IDX[id] == null ? 0 : rv(k, id), pgC = (k, id, a, b) => G.card || IDX[id] == null ? 0 : pg(k, id, a, b), mixY = (A, B, t) => A.map((v, i) => lerp(v, B[i], t)), IDK = "?", FRM = { f:"#ffffff", c:COL.times, i:COL.times }, OLD = CB.b;
  const cY = (Y, i, H, z) => Y[i] + H * G.u * z * .5;
  /* the gap at the end of the shorter bar, and what is written in it */
  function gapS(sp, key, F, a, b, t, d, o, pad){ o = o == null ? 1 : o; const a1 = a + (pad || 0) / F.s; ghoS(sp, key, F, a, b, COL.step, { f:"#fff7ed", o }); const w = t < .5 ? IDK : `${vs(d, 2)} more`, c = t < .5 ? COL.unk : COL.step; if(o < .3) return; inS(sp, key + "t", F, [[a1, b, w, c]], { fs:G.u * 1.15 }) || inS(sp, key + "t", F, [[a1, b, t < .5 ? IDK : `+${vs(d, 2)}`, c]], { fs:G.u * 1.05 }); }
  /* words in the middle under a bar */
  const under = (sp, key, F, n, t, c, o) => capS(sp, key, F.X(n / 2), F.y + F.h + G.u * 1.35, t, { fs:G.u * 1.15, c, o:o == null ? 1 : o });
  const ratF = (N, V, on) => { const L = []; N.forEach((x, i) => { if(i) L.push(tS(":")); L.push(tS(x[0], x[1])); }); L.push(tS("=")); V.forEach((v, i) => { if(i) L.push(tS(":")); L.push(tS(on ? vs(v, 3) : IDK, on ? N[i][1] : COL.unk)); }); return L; };

  /* ---------------- tab 1 ---------------- */
  function pTwo(sp, k, b){
    const R = S.R, q = S.q, { C, d, f } = R, u = G.u, a = q.a, B = q.b, mo = rvC(k, "more"), tm = rvC(k, "times"), rt = rvC(k, "rat"), g = pgC(k, "again", 0, .65), ag = rvC(k, "again"), a2 = a + 10, b2 = B + 10, tx = v => R.u ? amT(v, R.u) : vs(v, 3);
    const H1 = [.5, 3.1, .9, 3.1, 2.6, .01, .01, .01, .01, 2.7], H2 = [.3, 2.35, .55, 2.35, 2.35, 2.35, .55, 2.35, 2.1, 2.6], Y1 = rows(b, G.card ? [.3, 3.1, .9, 3.1, .3, 0, 0, 0, 0, 0] : H1), Y2 = rows(b, H2), Y = mixY(Y1, Y2, g), h = lerp(3.1 * Y1[10], 2.35 * Y2[10], g) * u;
    const L1 = layB(b, C.n, [[B, tx(a).length > tx(B).length ? tx(a) : tx(B)]], B), L2 = layB(b, C.n, [[b2, tx(b2)]], b2), s = lerp(L1.s, L2.s, g), pair = (tag, x, y, ya, yb, on, wm, wt, k_, o) => {
      const FA = amtF(L1.x, s, ya, h), FB = amtF(L1.x, s, yb, h); boxS(sp, "a" + tag, FA, x, 1, CB.b, { o }); boxS(sp, "b" + tag, FB, y, 1, CB.d, { o });
      nameS(sp, "na" + tag, FA, tag ? "" : C.n[0], L1, CB.b, o); nameS(sp, "nb" + tag, FB, tag ? "" : C.n[1], L1, CB.d, o); endS(sp, "ea" + tag, FA, y, tx(x), CB.b, { o }); endS(sp, "eb" + tag, FB, y, tx(y), CB.d, { o });
      if(k >= 1 && !G.card) gapS(sp, "g" + tag, FA, x, y, wm, y - x, o); if(on > 0){ frmS(sp, "f" + tag, FB, x, y / x, wt, CB.b, { o }); under(sp, "u" + tag, FB, y, wt < .6 ? "? times" : `${k_} times`, wt < .6 ? COL.unk : COL.start, o); }
    };
    pair("", a, B, Y[1], Y[3], G.card ? 0 : k >= IDX.times ? 1 : 0, mo, tm, tmT(a, B), 1); if(g > 0) pair("2", a2, b2, Y[5], Y[7], ag > 0 ? 1 : 0, 1, ag, `${isInt(r6(b2 / a2 * 100)) ? "" : "≈ "}${vs(b2 / a2, 2)}`, seg(g, .3, 1));
    if(!G.card && IDX.rat != null && k >= IDX.rat){ const N = [[C.n[0], COL.start], [C.n[1], CB.d.c]], V = [a, B]; foot(sp, b, Y[9] + u * 1.2, q.r ? ratF(N.slice().reverse(), [B, a], rt >= .5) : ratF(N, V, rt >= .5), 1 - g); }
  }
  function pUnit(sp, k, b){
    const R = S.R, { C, V, u:un, f, bi, raw, us, g, s, C2 } = R, u = G.u, t = rvC(k, "unit"), bg = rvC(k, "big"), sm = rvC(k, "sim"), rt = rvC(k, "rat"), CC2 = [CB.b, CB.d], Y = rows(b, G.card ? [.2, 3, 1.9, 3, 1.7] : [.3, 3, 2.1, 3, 2.2, 2.8]), z = Y[Y.length - 1], h = 3 * u * z, ext = Math.max(V[1 - bi], Math.ceil(raw[bi] - 1e-9) * f), T0 = raw.map((v, i) => amT(v, us[i])), T1 = V.map(v => amT(v, un)), wide_ = T0.concat(T1).reduce((a, x) => x.length > a.length ? x : a, ""), L = layB(b, C.n, [[ext, wide_]], ext), F = [0, 1].map(i => amtF(L.x, L.s, Y[1 + 2 * i], h));
    [0, 1].forEach(i => {
      if(i === bi && t < 1) boxC(sp, "b" + i, F[i], raw[i], f, f, t, CC2[i]); else if(sm > 0) boxJ(sp, "b" + i, F[i], V[i], 1, g, sm, CC2[i]); else boxS(sp, "b" + i, F[i], V[i], 1, CC2[i]); if(bg > 0 && sm < 1) ringG(sp, "r" + i, F[i], V[i], g, bg, 1 - sm);
      nameS(sp, "n" + i, F[i], C.n[i], L, CC2[i]); endS(sp, "e" + i, F[i], ext, i === bi && t >= .5 ? T1[i] : T0[i], CC2[i]);
      const bx = sm >= .5 ? amT(g, un) : i === bi && t < .5 ? amT(1, us[i]) : amT(1, un), px = (sm >= .5 ? g : i === bi && t < .5 ? f : 1) * L.s; capS(sp, "c" + i, F[i].X(0), F[i].y + h + u * 1.25, `each box is ${bx}${px < 2.6 ? ", too small to see" : ""}`, { a:"start", fs:u * .95, c:i === bi && t < .5 && !G.card ? COL.step : COL.muted });
    });
    if(!G.card && k >= IDX.rat) foot(sp, b, Y[5] + u * 1.3, sm >= .5 ? ratF([[C.n[0], COL.start], [C.n[1], CB.d.c]], s, true) : ratF([[C.n[0], COL.start], [C.n[1], CB.d.c]], V, rt >= .5));
  }
  function pTri(sp, k, b){
    const R = S.R, { C, V, g, s, o, hi, lo, C2 } = R, u = G.u, sm = rvC(k, "sim"), tm = rvC(k, "times"), rt = rvC(k, "rat"), pr = isS(k, "pair") ? pgC(k, "pair", 0, .6) : 0, Y = rows(b, G.card ? [.2, 2.5, .7, 2.5, .7, 2.5, .2] : [.4, 2.7, .85, 2.7, .85, 2.7, .9, 2.8]), z = Y[Y.length - 1], h = (G.card ? 2.5 : 2.7) * u * z, M = Math.max(...V), tx = v => R.u ? amT(v, R.u) : vs(v), L = layB(b, C.n, [[M, tx(M)]], M), F = V.map((v, i) => amtF(L.x, L.s, Y[1 + 2 * i], h));
    V.forEach((v, i) => { const op = i === hi ? 1 - .72 * pr : 1; if(sm > 0) boxJ(sp, "b" + i, F[i], v, 1, g, sm, C2[i], { o:op }); else boxS(sp, "b" + i, F[i], v, 1, C2[i], { o:op }); nameS(sp, "n" + i, F[i], C.n[i], L, C2[i], op); endS(sp, "e" + i, F[i], v, tx(v), C2[i], { o:op }); });
    if(isS(k, "times") && !G.card) frmS(sp, "f", F[hi], V[lo], V[hi] / V[lo], tm, C2[lo]);
    if(!G.card && k >= IDX.rat){ if(isS(k, "pair")){ const P = [0, 1, 2].filter(i => i !== hi), x = P[1], y = P[0]; foot(sp, b, Y[7] + u * 1.2, ratF([[C.n[x], C2[x].c], [C.n[y], C2[y].c]], [V[x], V[y]], rvC(k, "pair") >= .5)); } else foot(sp, b, Y[7] + u * 1.2, ratF(o.map(i => [C.n[i], C2[i].c]), o.map(i => sm >= .5 ? s[i] : V[i]), rt >= .5)); }
  }
  function pGrow(sp, k, b){
    const R = S.R, q = S.q, { C, d } = R, u = G.u, gr = rvC(k, "gr"), tA = rvC(k, "tA"), tB = rvC(k, "tB"), Y = rows(b, G.card ? [.1, 2, .3, 2, 1, 2, .3, 2, .1] : [.3, 2.35, .4, 2.35, 2.5, 2.35, .4, 2.35, 2.1]), z = Y[Y.length - 1], h = (G.card ? 2 : 2.35) * u * z, nm = [`${C.n[0]} before`, "now", `${C.n[1]} before`, "now"], tx = v => amT(v, C.u), L = layB(b, nm, [[q.f, tx(q.f)]], q.f, { cap:.34 }), F = [0, 1, 2, 3].map(i => amtF(L.x, L.s, Y[1 + 2 * i], h)), V = [q.a, q.b, q.e, q.f], CO = [CB.b, CB.b, CB.d, CB.d];
    V.forEach((v, i) => { boxS(sp, "b" + i, F[i], v, 1, CO[i]); nameS(sp, "n" + i, F[i], nm[i], L, CO[i]); endS(sp, "e" + i, F[i], V[i | 1], tx(v), CO[i]); });
    if(!G.card && IDX.gr != null && k >= IDX.gr){ gapS(sp, "g0", F[0], q.a, q.b, gr, d); gapS(sp, "g1", F[2], q.e, q.f, gr, d); }
    const one = (id, t, i, x, y) => { if(G.card || k < IDX[id]) return; frmS(sp, "f" + i, F[i], x, y / x, t, CO[i]); under(sp, "u" + i, F[i], y, t < .6 ? "? times" : `${tmT(x, y)} times`, t < .6 ? COL.unk : CO[i].c); }; one("tA", tA, 1, q.a, q.b); one("tB", tB, 3, q.e, q.f);
  }

  /* ---------------- tab 2: two bars, and the strip ---------------- */
  const HM = [.4, 3, .85, 3, 1.1, 2.3, 1.9, 2.4], HMc = [.2, 2.6, .7, 2.6, .9, 2.2, 1.6, .2];
  function mixB(sp, b, C, most, o){
    const u = G.u, Y = rows(b, G.card ? HMc : HM), z = Y[8], h = (G.card ? 2.6 : 3) * u * z, ends = o.ends || [], L = layB(b, C.n.slice(0, 2), ends.map(e => [o.endN || most, e]), most), F = [0, 1].map(i => amtF(L.x, L.s, Y[1 + 2 * i], h)); [0, 1].forEach(i => nameS(sp, "n" + i, F[i], C.n[i], L, C.C[i]));
    const sx = b.x + u * .8, sw = b.w - u * 1.6; return { F, L, Y, h, strip:marks => stripS(sp, "st", { x:sx, y:Y[6], w:sw, h:(G.card ? 1.6 : 1.9) * u * z }, C.k, marks, { lo:C.lo, hi:C.hi, cl:C.cl, ch:C.ch }) };
  }
  function pCut(sp, k, b){
    const R = S.R, q = S.q, { C, u:un, f } = R, { a, b:B, m, n } = q, M0 = Math.max(a, B), tx = v => amT(v, un), P = (id, x, y) => pgC(k, id, x, y), on = id => !G.card && IDX[id] != null && k >= IDX[id], inA = on("add"), inB = on("batch") && !inA, cu = rvC(k, "cut"), ba = rvC(k, "batch"), sa = rvC(k, "same"), ad = rvC(k, "add"), zb = P("batch", .2, .85), za = P("add", .15, .6), zx = inA ? 1 - P("add", 0, .2) : 1;
    const most = inA ? lerp(n * M0, M0 + 1, za) : inB ? lerp(M0, n * M0, zb) : M0, X = mixB(sp, b, C, most, { ends:[tx(n * M0), tx(n * M0)] }), V = [a, B], tc = inB || inA ? cu * (1 - (inA ? 1 : P("batch", 0, .2))) : cu;
    V.forEach((v, i) => {
      const F = X.F[i], c = C.C[i]; if(tc > 0) boxC(sp, "b" + i, F, v, 1, m, tc, c); else boxS(sp, "b" + i, F, v, 1, c);
      let e = v, t = tx(v); if(inB || inA && zx > 0){ const sh = inA ? zx : i ? ba : P("batch", .5, .9); if(sh > 0){ if(i && !inA) boxS(sp, "m" + i, F, Math.round((n - 1) * v * sh), 1, c, { at:v }); else boxS(sp, "m" + i, F, (n - 1) * v, 1, c, { at:v, o:sh }); } e = i ? lerp(v, n * v, inA ? sh : ba) : lerp(v, n * v, sh); t = i && !inA ? ba < .5 ? IDK : tx(n * v) : sh < .5 ? tx(v) : tx(n * v); frmS(sp, "f" + i, F, v, n, i ? ba : P("batch", .6, 1), FRM, { o:.95 * (inA ? zx : 1) }); }
      if(inA && zx <= 0){ const w = P("add", .55, .95); boxS(sp, "x" + i, F, 1, 1, c, { at:v, o:w }); ringG(sp, "xr" + i, amtF(F.X(v), F.s, F.y, F.h), 1, 1, w); e = v + w; t = tx(w < .5 ? v : v + 1); }
      endS(sp, "e" + i, F, e, t, t === IDK ? COL.unk : c);
    });
    const mk = [[f, RTt(a, B), 1, COL.ink]]; if(!G.card){ if(inA){ if(zx > 0 && ba > 0) mk.push([f, RTt(n * a, n * B), ba * zx, COL.ans, 1]); mk.push([shr([a + 1, B + 1]), RTt(a + 1, B + 1), ad, COL.step, 1]); } else if(inB) mk.push([f, RTt(n * a, n * B), ba, COL.ans, 1]); else if(sa > 0) mk.push([f, RTt(m * a, m * B), sa, COL.times, 1]); } X.strip(mk);
  }
  function pSimp(sp, k, b){
    const R = S.R, { C, V, h, s, p, f, u:un } = R, T3_ = V.length > 2, u = G.u, tx = v => amT(v, un), M = Math.max(...V), g1 = p ? rvC(k, "grp") : 0, bg = rvC(k, "big"), sm = rvC(k, "sim"), ad = rvC(k, "add"), inA = !G.card && IDX.add != null && k >= IDX.add, za = pgC(k, "add", 0, .6), x = R.big ? 10 * Math.floor((Math.min(...V) - 1) / 10) : Math.min(...V) - Math.min(...s);
    let F, X; if(T3_){ const Y = rows(b, G.card ? [.2, 2.5, .7, 2.5, .7, 2.5, .2] : [.4, 2.7, .85, 2.7, .85, 2.7, .9, 2.8]), hh = (G.card ? 2.5 : 2.7) * u * Y[Y.length - 1], L = layB(b, C.n, [[M, tx(M)]], M); F = V.map((v, i) => amtF(L.x, L.s, Y[1 + 2 * i], hh)); V.forEach((v, i) => nameS(sp, "n" + i, F[i], C.n[i], L, C.C[i])); X = { Y }; } else { X = mixB(sp, b, C, M, { ends:V.map(tx) }); F = X.F; }
    V.forEach((v, i) => {
      const c = C.C[i]; if(inA){ boxS(sp, "b" + i, F[i], v - x, 1, c); boxS(sp, "x" + i, F[i], x, 1, c, { at:v - x, o:1 - za }); if(za > .3) ghoS(sp, "g" + i, F[i], v - x, v, COL.unk, { o:za }); endS(sp, "e" + i, F[i], v, tx(za < .5 ? v : v - x), c); return; }
      if(sm > 0) p ? boxJ(sp, "b" + i, F[i], v / p, p, h / p, sm, c) : boxJ(sp, "b" + i, F[i], v, 1, h, sm, c); else if(g1 > 0) boxJ(sp, "b" + i, F[i], v, 1, p, g1, c); else boxS(sp, "b" + i, F[i], v, 1, c); if(bg > 0 && sm < 1) ringG(sp, "r" + i, F[i], v, h, bg, 1 - sm); endS(sp, "e" + i, F[i], v, tx(v), c);
    });
    if(T3_){ if(!G.card && k >= (IDX.grp || IDX.big)) foot(sp, b, X.Y[7] + u * 1.2, ratF(C.n.map((z, i) => [z, C.C[i].c]), inA ? za > .5 ? V.map(v => v - x) : s : sm >= .5 ? s : g1 >= .5 ? R.r1 : V, true)); return; }
    const mk = [[f, RTt(...V), 1, COL.ink]]; if(!G.card){ if(inA) mk.push([shr(V.map(v => v - x)), RTt(...V.map(v => v - x)), ad, COL.step, 1]); else if(sm > 0) mk.push([f, RTt(...s), sm, COL.ans, 1]); else if(g1 > 0) mk.push([f, RTt(...R.r1), g1, COL.times, 1]); } X.strip(mk);
  }
  function pWhole(sp, k, b){
    const R = S.R, { C, v, L, V, g, s, f, T, u:un } = R, bg = rvC(k, "big"), nw_ = rvC(k, "now"), sm = rvC(k, "sim"), t = nw_ > 0 ? lerp(.55, 1, nw_) : bg * .55, ce = Math.max(...v.map(x => Math.ceil(x - 1e-9))), tx = i => `${T[i]}\u00a0${un === "cups" ? v[i] <= 1 ? "cup" : "cups" : un}`, X = mixB(sp, b, C, ce, { ends:[tx(0), tx(1)] });
    v.forEach((x, i) => { const F = X.F[i], c = C.C[i]; if(sm > 0) boxJ(sp, "b" + i, F, V[i], 1 / L, g, sm, c); else boxC(sp, "b" + i, F, x, 1, L, t, c); endS(sp, "e" + i, F, sm > 0 || nw_ >= 1 ? ce : ce, tx(i), c); });
    const mk = [[f, `${T[0]} : ${T[1]}`, 1, COL.ink]]; if(!G.card){ if(sm > 0) mk.push([f, RTt(...s), sm, COL.ans, 1]); else if(nw_ > 0) mk.push([f, RTt(...V), nw_, g > 1 ? COL.times : COL.ans, 1]); } X.strip(mk);
  }

  /* ---------------- tab 3: the bars slide into one, and out again. t: 0 one under the other, 1 end to end ---------------- */
  function slideP(sp, b, V, N, CO, t, o){
    o = o || {}; const u = G.u, n = V.length, B = o.B || sumV(V), H = G.card ? [1.3].concat(...V.map(() => [2.3, .6])) : n > 2 ? [1.6, 2.6, .6, 2.6, .6, 2.6, 2.2, 2.9] : [1.8, 3.1, .8, 3.1, 2.4, 3], Y = rows(b, H), z = Y[Y.length - 1], h = (G.card ? 2.3 : n > 2 ? 2.6 : 3.1) * u * z, L = layB(b, N, [[B, ""]], B), x0 = lerp(L.x, b.x + u * .5, t), s = lerp(L.s, (b.w - u) / B, t), ym = n > 2 ? Y[3] : (Y[1] + Y[3]) / 2, F = []; let at = 0; const mid = []; V.reduce((a, v) => { mid.push(x0 + (a + v / 2) * s); return a + v; }, 0); const nx = spreadX(V.map((v, i) => [mid[i], txW(N[i], L.fs, "ui")]), b.x + 2, b.x + b.w - 2, u * .5);
    V.forEach((v, i) => {
      const y = lerp(Y[1 + 2 * i], ym, ease(seg(t, .5, 1))), dx = at * ease(seg(t, 0, .56)), f = amtF(x0 + dx * s, s, y, h), op = o.o ? o.o[i] == null ? 1 : o.o[i] : 1; F.push(f); if(!(o.skip && o.skip[i])) boxS(sp, "b" + i, f, v, 1, CO[i], { o:op });
      const c = CO[i], w = txW(N[i], L.fs, "ui"), px = L.x - u * .45 - w / 2, qx = nx[i], py = y + h / 2 + L.fs * .35, qy = ym - u * .55, e = t < .5 ? 0 : 1; if(!(o.noN && o.noN[i])) capS(sp, "n" + i, lerp(px, qx, e), lerp(py, qy, e), N[i], { fs:L.fs, c:c.i, o:op * (e ? seg(t, .86, 1) : 1 - seg(t, 0, .12)) }); at += v;
    });
    return { F, L, Y, h, z, s, x0, ym, nx, X:v => x0 + v * s, B };
  }
  /* names over short pieces would run into each other: then they are left out, and the colours say it */
  function pPart(sp, k, b){
    const R = S.R, q = S.q, K = q.kind, { C, V, B, C2 } = R, u = G.u, n = V.length, N = C.n.slice(0, n), bk = K === "back" || K === "back3", bx = rvC(k, "box"), rs = bk ? rvC(k, K === "back" ? "rest" : "cts") : 1, fr = rvC(k, "frac"), wh = rvC(k, "whole"), oth = rvC(k, "oth"), rst = bk && K === "back" ? 0 : rvC(k, "rest"), all = "the whole", t = bk ? G.card || k < IDX.rat ? 1 : 1 - pgC(k, "rat", .05, .9) : K === "over" || K === "part" ? G.card || k < IDX.whole ? 0 : pgC(k, "whole", .05, .9) : 0;
    if(bk && !G.card && k <= IDX.box && bx < 1 || G.card && bk){   // a whole that isn’t cut yet
      const X = slideP(sp, b, V, N, C2, 1, { skip:V.map(() => 1), noN:V.map(() => 1), o:V.map(() => 0) }), F = amtF(X.x0, X.s, X.ym, X.h); boxS(sp, "w0", F, 1, B, CB.n, { o:1 - bx }); if(bx > 0){ boxS(sp, "b0", F, V[0], 1, C2[0], { o:bx }); if(K === "back3") boxS(sp, "b1", F, V[1], 1, C2[1], { at:V[0], o:bx }); boxS(sp, "bz", F, B - V[0] - (K === "back3" ? V[1] : 0), 1, CB.n, { at:V[0] + (K === "back3" ? V[1] : 0), o:bx }); }
      if(bx < .5) inS(sp, "wt", F, [[0, B, G.card ? "the whole" : "the whole: how many boxes?", COL.muted, 1 - bx * 2]], { fs:u * 1.15 }); if(!G.card) brkS(sp, "br", X.X(0), X.X(B), X.ym + X.h + u * .35, bx < .5 ? "? boxes" : `${B} boxes`, { c:bx < .5 ? COL.unk : COL.line }); return;
    }
    const hide = bk && rs < 1 ? V.map((v, i) => i === n - 1 ? 1 : 0) : K === "over" && bx < 1 ? [1, 0] : null, X = slideP(sp, b, V, N, C2, t, { skip:hide, noN:hide }), F = X.F, last = n - 1;
    if(hide && bk){ const f = F[last]; boxS(sp, "bz", f, V[last], 1, CB.n, { o:1 - rs }); if(rs > 0) boxS(sp, "b" + last, f, V[last], 1, C2[last], { o:rs }); inS(sp, "qq", f, [[0, V[last], IDK, COL.unk, 1 - rs]], { fs:u * 1.5 }); if(rs > .5) capS(sp, "n" + last, X.nx[last], X.ym - u * .55, N[last], { fs:X.L.fs, c:C2[last].i, o:rs }); }
    if(hide && !bk){ const f = F[0]; if(bx > 0) boxS(sp, "b0", f, V[0], 1, C2[0], { o:bx }); if(!G.card && bx < .5) capS(sp, "qq", f.X(0) + u * .8, f.y + f.h / 2 + u * .55, IDK, { a:"start", fs:u * 1.6, c:COL.unk }); capS(sp, "n0", X.L.x - u * .45 - txW(N[0], X.L.fs, "ui") / 2, f.y + f.h / 2 + X.L.fs * .35, N[0], { fs:X.L.fs, c:C2[0].i }); }
    /* compared with the other bar: its length, dashed, round the first one */
    if(t < 1 && !G.card && n === 2 && isS(k, "oth")){ const o = (1 - t) * (oth > 0 ? 1 : .8); if(V[0] < V[1]) ghoS(sp, "gh", F[0], V[0], V[1], C2[1].c, { o, f:"#fef2f2" }); }
    if(t < .02 && !G.card) V.forEach((v, i) => { if(!(hide && hide[i])) endS(sp, "e" + i, F[i], i === 0 && n === 2 ? Math.max(v, V[1]) : v, String(v), C2[i], { o:1 - t * 50 }); });
    if(!G.card && t > 0){ const sh = bk || wh >= .5; brkS(sp, "br", X.X(0), X.X(B), X.ym + X.h + u * .35, sh ? `${B} boxes` : "? boxes", { c:sh ? COL.line : COL.unk, o:seg(t, bk ? .85 : .7, 1) }); }
    if(G.card) return;
    const yf = X.Y[X.Y.length - 2] + u * 1.35, r1 = rat(V[0], B), ro = rat(V[0], V[1]), sim = (a, bb, r) => a === r.n && bb === r.d ? [] : r.d === 1 ? [tS("="), tS(vs(r.n), COL.ans)] : [tS("="), ["f", r.n, r.d, COL.ans]], W2 = `\u00a0of the ${C.w[1]}`, WH = "\u00a0of the whole", fq = (on, a, bb, r, w) => on < .5 ? [tS(IDK, COL.unk), tS(w)] : [["f", a, bb, COL.ink]].concat(sim(a, bb, r), [tS(w)]);
    if(isS(k, "oth")) foot(sp, b, yf, fq(oth, V[0], V[1], ro, W2)); else if(IDX.rat != null && k >= IDX.rat) foot(sp, b, yf, ratF(N.map((x, i) => [x, C2[i].c]), V, rvC(k, "rat") >= .5), t < .3 ? 1 : 0);
    else if(isS(k, "who") && K === "part") foot(sp, b, yf, [["f", ro.n, ro.d, COL.ink], tS(W2), tS("\u00a0\u00a0"), ["f", r1.n, r1.d, COL.ink], tS(WH)]);
    else if(isS(k, "rest") && !bk) foot(sp, b, yf, n > 2 ? [tS("1", COL.ink), tS(MINUS), ["f", V[0], B, COL.ink], tS("="), rst < .5 ? tS(IDK, COL.unk) : ["f", B - V[0], B, COL.ans]] : [["f", V[0], B, COL.ink], tS("+"), rst < .5 ? tS(IDK, COL.unk) : ["f", V[1], B, COL.ans], tS("="), tS("1", COL.ink)]);
    else if(IDX.frac != null && k >= IDX.frac) foot(sp, b, yf, fq(fr, V[0], B, r1, WH));
  }

  /* ---------------- tab 4 ---------------- */
  /* four bars in two pairs, and the strip. A, B = [first, second]; o = { nm names, CO colours, sA, sB pixels for one box } */
  const H4 = [.2, 2.1, .3, 2.1, 1.25, 2.1, .3, 2.1, .9, 2.2, 1.7, 2.2], H4C = [.1, 1.9, .3, 1.9, .9, 1.9, .3, 1.9, .1];
  function lay4(b, nm, strip){ const u = G.u, Y = rows(b, strip ? H4 : H4C), z = Y[Y.length - 1], h = (strip ? 2.1 : 1.9) * u * z; return { Y, z, h, strip:(sp, C, marks) => stripS(sp, "st", { x:b.x + u * .8, y:Y[10], w:b.w - u * 1.6, h:1.7 * u * z }, C.k, marks, { lo:C.lo, hi:C.hi, cl:C.cl, ch:C.ch }) }; }
  function pAsn(sp, k, b){
    const R = S.R, C = R.C, u = G.u, i2 = !G.card && IDX.x2 != null && k >= IDX.x2, ch = i2 ? pgC(k, "x2", 0, .5) : 0, i = i2 && ch >= .5 ? 1 : 0, x = R.X[i], fade = i2 ? Math.abs(ch - .5) * 2 : 1, an = i ? rvC(k, "x2") : i2 ? 1 : rvC(k, "x1"), V = x.V, on = !G.card && k >= IDX.x1, kid = i ? "y" : "";
    if(x.t || x.fr || x.nv){
      const one = x.fr || x.nv, X = slideP(sp, b, V, C.n, C.C, one && on ? i ? 1 : pgC(k, "x1", .1, .8) : 0, { o:[fade, fade] }), B = sumV(V), yf = X.Y[X.Y.length - 2] + u * 1.35; if(!on) return;
      if(x.t){ V.forEach((v, j) => inS(sp, "in" + j + kid, X.F[j], Array.from({ length:v }, (_, z) => [z, z + 1, `${x.z} L`, C.C[j].i, fade]), { fs:u * 1.05 })); foot(sp, b, yf, [tS(`${B} boxes`, COL.ink), tS("×"), tS(`${x.z} L`, COL.ink), tS("="), an < .5 ? tS(IDK, COL.unk) : tS(`${B * x.z} L`, COL.ans)], fade); return; }
      const t1 = i ? 1 : pgC(k, "x1", .1, .8); if(t1 >= 1){ sp.push(lnS("half", [X.X(B / 2), X.ym - u * .3], [X.X(B / 2), X.ym + X.h + u * .4], COL.step, { sw:3, dash:"6 5", z:2, o:fade })); capS(sp, "halft", X.X(B / 2), X.ym + X.h + u * 1.7, "half of the mix", { c:COL.step, o:fade }); }
      foot(sp, b, yf, x.fr || x.nv === 1 ? [tS("blue is\u00a0"), an < .5 ? tS(IDK, COL.unk) : ["f", V[0], B, COL.ans], tS("\u00a0of the mix")] : [["f", 2, 3, COL.ink], tS("\u00a0of the mix, and"), an < .5 ? tS(IDK, COL.unk) : tS("2 times", COL.ans), tS("\u00a0the yellow")], fade); return;
    }
    const W = x.W, U = x.U, nm = ["Blue", "Yellow"], D = lay4(b, nm, !G.card), M = Math.max(...R.X.flatMap(z => [z.V[0] + (z.U ? z.U[0] : 0), z.V[1] + (z.U ? z.U[1] : 0)].concat(z.W || []))), gapU = U ? 1.1 : 0, L = layB(b, nm, [[M + (R.X[0].U ? 1.1 : 0), G.card ? "" : "00 : 0"]], M + (R.X[0].U ? 1.1 : 0)), Fr = j => amtF(L.x, L.s, D.Y[1 + 2 * j], D.h), gx = Math.max(...V) + gapU;
    [0, 1].forEach(j => { boxS(sp, "v" + j + kid, Fr(j), V[j], 1, C.C[j], { o:fade }); if(U) boxS(sp, "p" + j + kid, Fr(j), U[j], 1, C.C[j], { at:gx, o:fade }); nameS(sp, "n" + j, Fr(j), nm[j], L, C.C[j]); });
    if(!G.card && !U) capS(sp, "tv" + kid, b.x + b.w - u * .3, D.Y[1] + D.h * 1.15 + u * .2, RTt(...V), { a:"end", fs:u * 1.5, c:COL.ink, cls:"mt", o:fade }); if(G.card) return;
    const mk = [[shr(V), RTt(...V), fade, COL.ink]]; if(U && !eqR(U, V)) mk.push([shr(U), RTt(...U), fade, COL.ink]); if(on){ const p = i ? pgC(k, "x2", .5, .95) : pgC(k, "x1", .2, .9); [0, 1].forEach(j => { boxS(sp, "w" + j + kid, Fr(2 + j), W[j], 1, C.C[j], { o:p }); nameS(sp, "m" + j, Fr(2 + j), nm[j], L, C.C[j], p); }); capS(sp, "tw" + kid, b.x + b.w - u * .3, D.Y[5] + D.h * 1.15 + u * .2, RTt(...W), { a:"end", fs:u * 1.5, c:COL.step, cls:"mt", o:p }); mk.push([shr(W), RTt(...W), an * p, COL.step, 1]); } D.strip(sp, C, mk);
  }
  function pStrong(sp, k, b){
    const R = S.R, q = S.q, { a, b:B, c, d } = q, { L:Lw, C } = R, u = G.u, nm = ["A: cordial", "water", "B: cordial", "water"], D = lay4(b, nm, !G.card), M = Math.max(a, B, c, d), L = layB(b, nm, [[1, ""]], 1, { cap:.3 }), w = L.w, s0 = (w - u * 2.2) / M, wt = (w - u * 2.6) / Math.max(1, a / B, c / d), t = B === d ? 1 : pgC(k, "wat", .1, .9), sA = lerp(s0, B === d ? s0 : wt / B, t), sB = lerp(s0, B === d ? s0 : wt / d, t), cA = B === Lw ? 1 : rvC(k, "cA"), cB = d === Lw ? 1 : rvC(k, "cB"), CO = [CB.r, CB.w, CB.r, CB.w], V = [a, B, c, d], sm = !G.card && IDX.res != null && k >= IDX.res, rs = rvC(k, "res");
    V.forEach((v, i) => { const s = i < 2 ? sA : sB, m = Lw / (i < 2 ? B : d), F = amtF(L.x, s, D.Y[1 + 2 * i], D.h), cu = i < 2 ? cA : cB; if(m > 1 && cu > 0) boxC(sp, "b" + i, F, v, 1, m, cu, CO[i]); else boxS(sp, "b" + i, F, v, 1, CO[i]); nameS(sp, "n" + i, F, nm[i], L, CO[i]); endS(sp, "e" + i, F, v, vs(cu >= .5 && m > 1 ? v * m : v), CO[i]); });
    if(!G.card) D.strip(sp, C, sm ? [[R.fa, "Jug A", rs, COL.ink], [R.fb, "Jug B", rs, COL.step, 1]] : []);
  }
  function pFit(sp, k, b){
    const R = S.R, { w, s } = R, C = R.C, u = G.u, mk = !G.card && k <= IDX.mk ? needMk() : null, al = rvC(k, "also"), o3 = al > 0 && isS(k, "also") || IDX.res != null && k >= IDX.res && !G.card, V = G.card ? [1, 1] : mk ? [mk.a, mk.b] : s, B = sumV(V), X = slideP(sp, b, V, C.n, C.C, w ? 1 : 0, { skip:!mk && !G.card ? [1, 1] : null }), yf = X.Y[X.Y.length - 2] + u * 1.35;
    if(!mk && !G.card) V.forEach((v, i) => boxC(sp, "b" + i, X.F[i], v, 1, 3, isS(k, "also") ? al : 1, C.C[i])); if(G.card){ return; }
    const fq = (on, x, y, t) => [tS("blue is\u00a0"), on ? ["f", x, y, COL.ans] : tS(IDK, COL.unk), tS(t)]; if(w) brkS(sp, "br", X.X(0), X.X(B), X.ym + X.h + u * .35, `${mk || !o3 ? B : 3 * B} boxes`, {}); else if(!mk) V.forEach((v, i) => endS(sp, "e" + i, X.F[i], v, vs(o3 ? 3 * v : v), C.C[i])); else V.forEach((v, i) => endS(sp, "e" + i, X.F[i], v, vs(v), C.C[i]));
    if(isS(k, "oth")) foot(sp, b, yf, w ? fq(rvC(k, "oth") >= .5, V[0], V[1], "\u00a0of the yellow") : fq(rvC(k, "oth") >= .5, V[0], B, "\u00a0of the whole")); else foot(sp, b, yf, mk ? [tS("blue is\u00a0"), ["f", V[0], w ? B : V[1], COL.ink], tS(w ? "\u00a0of the whole" : "\u00a0of the yellow")] : [tS(RTt(...(o3 ? V.map(v => 3 * v) : V)), COL.ink), tS(o3 ? "=" : ""), tS(o3 ? RTt(...V) : "", COL.ans)].slice(0, o3 ? 3 : 1));
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, C = R.C, fig = (w, h, u) => cardFig(w, h, u), prb = h => `<div class="prb">${h}</div>`, bigR = (...L) => `<span class="rts">${L.join("")}</span>`;
    if(K === "two") return { t:C.t, s:"Compare two amounts", slot:prb(R.txt), fig:fig(440, 124, 12), note:"How many more? How many times as much?" };
    if(K === "unit") return { t:C.t, s:"Compare two amounts", slot:prb(R.txt), fig:fig(440, 142, 12), note:`What is the ratio of ${C.r[0]} to ${C.r[1]}?` };
    if(K === "tri") return { t:C.t, s:"Compare three amounts", slot:prb(R.txt), fig:fig(440, 146, 12), note:`What is the ratio of ${q.o.map(i => C.w[i]).join(" to ")}?` };
    if(K === "grow") return { t:C.t, s:"Compare before with now", slot:prb(R.txt), fig:fig(440, 160, 11), note:C.ask };
    if(K === "cut") return { t:C.t, s:"Is it the same mix?", slot:prb(R.txt), fig:fig(440, 150, 12), note:`The ratio of ${C.w[0]} to ${C.w[1]} is ${RT(q.a, q.b)}. What else is the same mix?` };
    if(K === "simp") return { t:C.t, s:"Simplest form", slot:prb(R.txt), fig:fig(440, 150, 12), note:`What is ${RT(...R.V)} in simplest form?` };
    if(K === "whole") return { t:C.t, s:"Simplest form", slot:prb(R.txt), fig:fig(440, 150, 12), note:`Write ${nw(`${R.H[0]} : ${R.H[1]}`)} with whole numbers.` };
    if(K === "part") return { t:C.t, s:"A part of what?", slot:prb(cap(R.txt)), fig:fig(440, R.V.length > 2 ? 150 : 116, 12), note:`What fraction of ${C.all} are ${C.is[0]}?` };
    if(K === "back" || K === "back3") return { t:C.t, s:"From a fraction to a ratio", slot:prb(cap(R.txt)), fig:fig(440, 96, 12), note:`What is the ratio of ${C.w.slice(0, R.V.length).join(" to ")}?` };
    if(K === "over") return { t:C.t, s:"A part of what?", slot:prb(cap(R.txt)), note:`What fraction of ${C.all} are ${C.is[0]}?` };
    if(K === "asn") return { t:"Always, sometimes or never?", s:"Decide, then test it", slot:prb(R.s), note:"When is that true?" };
    if(K === "strong") return { t:"Which is stronger?", s:"Cordial and water", slot:bigR(`<span><small>Jug A</small> ${RT(q.a, q.b)}</span>`, `<span><small>Jug B</small> ${RT(q.c, q.d)}</span>`), fig:fig(440, 160, 11), note:"The ratios are cordial to water. Which drink tastes stronger?" };
    return { t:"Make one to fit", s:"Blue and yellow paint", slot:prb(R.goal), note:"What could the ratio of blue to yellow be?" };
  }

  /* ---------------- make one to fit ---------------- */
  const MKM = 24;
  function needMk(){ if(S.mk && S.mk.key === qKey) return S.mk; S.mk = { key:qKey, a:1, b:1, got:[] }; return S.mk; }
  const mkOk = m => { const { p, q:Q } = S.q; return S.R.w ? near0(m.a / (m.a + m.b), p / Q) : near0(m.a / m.b, p / Q); };
  function mkCard(){
    const m = needMk(), R = S.R, ok = mkOk(m), r = R.w ? rat(m.a, m.a + m.b) : rat(m.a, m.b), n = m.got.length;
    return `<div class="goalT">${R.goal}</div>${stepr("ma", `<span class="cB">Blue</span>`, m.a, m.a <= 1, m.a >= MKM)}${stepr("mb", `<span class="cY">Yellow</span>`, m.b, m.b <= 1, m.b >= MKM)}<div class="bigN">${RT(m.a, m.b)}</div>${vsay(`${ok ? "It fits. " : ""}Blue is ${r.d === 1 ? r.n === 1 ? "equal to" : `${r.n} times` : `${FR(r.n, r.d)} of`} ${R.w ? "the whole" : "the yellow"}.${ok ? n < 2 ? " Can you find another one?" : " And another?" : ""}`, ok ? "good" : "ask")}${n ? vsay(`Found: ${m.got.map(z => RT(...z)).join(", ")}`, "ask") : ""}`;
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const hd = (sp, key, x, y, c) => { G.hd = G.hd || {}; G.hd[key] = [x, y]; if(liveOn() || S.step === IDX.live) sp.push(hdlS(key, [x, y], c, G.u * .55)); };
  const NICE = [.1, .2, .5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000], topOf = m => { const p = Math.pow(10, Math.floor(Math.log10(m))), f = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(z => z * p >= m - 1e-9); return r6(f * p); };
  const stepOf = (M, vals) => { const L = NICE.filter(z => vals.every(v => isInt(r6(v / z)))), ok = L.filter(z => z <= M / 14 && z >= M / 60); return ok.length ? ok[ok.length - 1] : L.filter(z => z <= M / 14).pop() || L[0] || 1; };
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind, t = S.set.tab;
    if(t === 1){
      let a, b, u = "", n; if(K === "two"){ a = q.a; b = q.b; u = R.u; n = R.C.n; } else if(K === "unit"){ [a, b] = R.V; u = R.u; n = R.C.n; } else if(K === "tri"){ const i = Math.min(R.lo, R.hi), j = Math.max(R.lo, R.hi); a = R.V[i]; b = R.V[j]; u = R.u; n = [R.C.n[i], R.C.n[j]]; } else { a = q.a; b = q.b; u = R.C.u; n = ["Before", "Now"]; }
      const cnt = Math.max(a, b) <= 20, M = cnt ? Math.max(12, topOf(1.4 * Math.max(a, b))) : topOf(1.4 * Math.max(a, b)); return { a, b, u, n, M, st:cnt && isInt(a) && isInt(b) ? 1 : stepOf(M, [a, b]), ch:null };
    }
    if(t === 2){ const two = R.C.k, V = K === "cut" ? [q.a, q.b] : R.s; let T = two ? V : [2, 3]; if(Math.max(...T) > 10) T = [2, 3]; return { a:1, b:1, T, M:24, c:two ? q.c : "paint", ch:null }; }
    if(t === 3){ const V = R.V, B = sumV(V); return { a:V[0], B:Math.min(B, 24), M:B <= 12 ? 16 : 24, ch:null }; }
    const V = K === "strong" ? [q.a, q.b, q.c, q.d] : K === "fit" ? [R.s[0], R.s[1], R.s[0] + 1, R.s[1] + 1] : [2, 3, 3, 4]; return { V, M:Math.max(...V) <= 8 ? 14 : 20, c:K === "strong" ? "cord" : "paint", ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const sTx = (v, u) => u ? amT(v, u) : vs(v, 3), L2C = L => C2[L.c];
  const LIVEP = {
    1:(sp, k, b, L) => {
      const u = G.u, Y = rows(b, [.6, 3.2, 1, 3.2, 2.6, 2.6]), h = 3.2 * u * Y[6], big = sTx(L.M, L.u), Z = layB(b, L.n, [[L.M, big]], L.M), F = [0, 1].map(i => amtF(Z.x, Z.s, Y[1 + 2 * i], h)), V = [L.a, L.b], CO = [CB.b, CB.d], lo = L.a <= L.b ? 0 : 1, hi = 1 - lo, eq = near0(L.a, L.b), kk = V[hi] / V[lo]; G.F = F[0];
      V.forEach((v, i) => { boxS(sp, "b" + i, F[i], r6(v / L.st), L.st, CO[i]); nameS(sp, "n" + i, F[i], L.n[i], Z, CO[i]); }); if(!eq){ gapS(sp, "g", F[lo], V[lo], V[hi], 1, r6(V[hi] - V[lo]), 1, G.u * .9); if(kk <= 24) frmS(sp, "f", F[hi], V[lo], kk, 1, CO[lo]); }
      under(sp, "u", F[1], Math.max(...V), eq ? "equal" : `${tmT(V[lo], V[hi])} times`, CO[eq ? 1 : lo].c); foot(sp, b, Y[5] + u * 1.1, ratF([[L.n[0], CB.b.c], [L.n[1], CB.d.c]], V, true));
      [0, 1].forEach(i => { endS(sp, "e" + i, F[i], Math.max(...V) + (u * .7) / Z.s, sTx(V[i], L.u), CO[i]); hd(sp, i ? "b" : "a", F[i].X(V[i]), F[i].y + h / 2, CO[i].c); });
    },
    2:(sp, k, b, L) => { const C = L2C(L), X = mixB(sp, b, C, L.M, { ends:[] }); G.F = X.F[0]; [L.a, L.b].forEach((v, i) => { boxS(sp, "b" + i, X.F[i], v, 1, C.C[i]); endS(sp, "e" + i, X.F[i], Math.min(v + .8, L.M - 1.2), String(v), C.C[i]); hd(sp, i ? "b" : "a", X.F[i].X(v), X.F[i].y + X.h / 2, C.C[i].c); }); const ok = eqR([L.a, L.b], L.T); X.strip([[shr(L.T), `target ${RTt(...L.T)}`, 1, COL.ink], [shr([L.a, L.b]), RTt(L.a, L.b), 1, ok ? COL.ans : COL.step, 1]]); },
    3:(sp, k, b, L) => {
      const u = G.u, C = S.R.C, V = [L.a, L.B - L.a], X = slideP(sp, b, V, C.n.slice(0, 2), [CB.b, CB.d], 1, { B:L.M }), r1 = rat(V[0], V[1]), r2 = rat(V[0], L.B); G.F = amtF(X.x0, X.s, X.ym, X.h);
      brkS(sp, "br", X.X(0), X.X(L.B), X.ym + X.h + u * .35, `${L.B} boxes`, {}); const yf = X.Y[X.Y.length - 2] + u * 1.35, sim = (a, bb, r) => a === r.n && bb === r.d ? [] : [tS("="), r.d === 1 ? tS(vs(r.n), COL.ans) : ["f", r.n, r.d, COL.ans]];
      foot(sp, b, yf, [["f", V[0], V[1], COL.ink]].concat(sim(V[0], V[1], r1), [tS(`\u00a0of the ${C.w[1]}`), tS("\u00a0\u00a0"), ["f", V[0], L.B, COL.ink]], sim(V[0], L.B, r2), [tS("\u00a0of the whole")])); hd(sp, "a", X.X(L.a), X.ym + X.h / 2, CB.b.c); hd(sp, "B", X.X(L.B), X.ym + X.h / 2, COL.times);
    },
    4:(sp, k, b, L) => {
      const u = G.u, C = L2C(L), cd = L.c !== "paint", nm = cd ? ["A: cordial", "water", "B: cordial", "water"] : ["A: blue", "yellow", "B: blue", "yellow"], D = lay4(b, nm, true), Z = layB(b, nm, [[L.M, ""]], L.M, { cap:.3 }), V = L.V; G.F = amtF(Z.x, Z.s, 0, 1);
      V.forEach((v, i) => { const F = amtF(Z.x, Z.s, D.Y[1 + 2 * i], D.h), c = C.C[i % 2]; boxS(sp, "b" + i, F, v, 1, c); nameS(sp, "n" + i, F, nm[i], Z, c); endS(sp, "e" + i, F, Math.min(v + .7, L.M - 1.2), String(v), c); hd(sp, "v" + i, F.X(v), F.y + D.h / 2, c.c); }); D.strip(sp, C, [[shr(V.slice(0, 2)), "A", 1, COL.ink], [shr(V.slice(2)), "B", 1, COL.step, 1]]);
    }
  };

  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const kT = L => L.b / L.a, sm2 = L => eqR([L.a, L.b], simR([Math.round(L.a / L.st), Math.round(L.b / L.st)])), is2 = (L, V) => eqR([L.a, L.b], V), A4_ = L => shr(L.V.slice(0, 2)), B4 = L => shr(L.V.slice(2));
  const CH = {
    1:[() => { const [n, d] = pick([[5, 2], [3, 2], [4, 1], [5, 4], [7, 2], [4, 3], [3, 1]]); return { h:`Make the red bar exactly <b>${nw(mxH(n, d))} times</b> as long as the blue bar.`, chk:L => near0(kT(L), n / d) }; }, () => { const L0 = needLive(), d = pick([3, 4, 5, 6]) * L0.st; return { h:`Make them <b>${sTx(d, L0.u)}</b> apart, with one 2 times the other.`, chk:L => near0(Math.abs(L.b - L.a), d) && (near0(kT(L), 2) || near0(kT(L), .5)) }; }, () => { const L0 = needLive(), d = r6(Math.abs(L0.b - L0.a)) || L0.st; return { h:`Keep them ${sTx(d, L0.u)} apart, but less than <b>${nw(mxH(5, 4))} times</b>.`, chk:L => near0(Math.abs(L.b - L.a), d) && Math.max(L.a, L.b) / Math.min(L.a, L.b) < 1.25 - 1e-9 }; }, () => { const V = pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 3], [5, 2]]), L0 = needLive(); return { h:`Make a ratio that is <b>${RT(...V)}</b> in simplest form, with bigger numbers.`, chk:L => is2(L, V) && !near0(L.a, V[0]) && L.a > V[0] * L0.st * .99 }; }],
    2:[() => ({ h:`Match the target, with <b>more than 10</b> boxes in one bar.`, chk:L => is2(L, L.T) && Math.max(L.a, L.b) > 10 }), () => { const C = L2C(needLive()); return { h:`Make it a little <b>${C.up}</b> than the target, with fewer than 10 boxes of ${C.w[0]}.`, chk:L => shr([L.a, L.b]) > shr(L.T) + 1e-9 && shr([L.a, L.b]) < shr(L.T) + .1 && L.a < 10 }; }, () => { const V = pick([[3, 4], [5, 2], [3, 1], [2, 5], [4, 5]]); return { h:`Make a mix that is <b>${RT(...V)}</b> in simplest form, with bigger numbers.`, chk:L => is2(L, V) && L.a > V[0] }; }, () => { const C = L2C(needLive()), n = pick([6, 9, 12]); return { h:`Match the target as closely as you can, with exactly <b>${n}</b> boxes of ${C.w[1]}.`, chk:L => L.b === n && [...Array(24).keys()].every(i => Math.abs(shr([i + 1, n]) - shr(L.T)) >= Math.abs(shr([L.a, n]) - shr(L.T)) - 1e-9) }; }],
    3:[() => { const [p, q] = pick([[1, 4], [2, 5], [3, 8], [1, 3], [3, 4], [2, 3], [5, 6], [3, 10]]), C = S.R.C; return { h:`Make the ${C.w[0]} <b>${FR(p, q)} of the whole</b>.`, chk:L => near0(L.a / L.B, p / q) }; }, () => { const [p, q] = pick([[1, 2], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), C = S.R.C; return { h:`Make as many as <b>${FR(p, q)} of the ${C.w[1]}</b>.`, chk:L => near0(L.a / (L.B - L.a), p / q) }; }, () => { const C = S.R.C; return { h:`Make <b>${nw(mxH(3, 2))} times</b> as many ${C.w[0]} as ${C.w[1]}, with more than 10 boxes.`, chk:L => near0(L.a / (L.B - L.a), 1.5) && L.B > 10 }; }, () => ({ h:`Make one fraction exactly <b>double</b> the other.`, chk:L => near0(L.a / (L.B - L.a), 2 * L.a / L.B) }), () => ({ h:`Make the first part <b>more than half</b> of the whole, by just one box.`, chk:L => near0(2 * L.a - L.B, 2) || near0(2 * L.a - L.B, 1) })],
    4:[() => ({ h:`Make A and B <b>the same mix</b>, with different numbers.`, chk:L => near0(A4_(L), B4(L)) && L.V[0] !== L.V[2] }), () => { const C = L2C(needLive()); return { h:`Make B <b>${C.up}</b> than A, with less ${C.w[0]} than A.`, chk:L => B4(L) > A4_(L) + 1e-9 && L.V[2] < L.V[0] }; }, () => { const C = L2C(needLive()); return { h:`Make B <b>${C.dn}</b> than A, with more ${C.w[0]} than A.`, chk:L => B4(L) < A4_(L) - 1e-9 && L.V[2] > L.V[0] }; }, () => { const C = L2C(needLive()), n = pick([2, 3, 4]); return { h:`Make B by adding <b>${n}</b> to both numbers in A, and make it ${C.dn}.`, chk:L => L.V[2] === L.V[0] + n && L.V[3] === L.V[1] + n && B4(L) < A4_(L) - 1e-9 }; }, () => { const C = L2C(needLive()), n = pick([2, 3, 4]); return { h:`Make B by adding <b>${n}</b> to both numbers in A, and keep ${C.is}.`, chk:L => L.V[2] === L.V[0] + n && L.V[3] === L.V[1] + n && near0(B4(L), A4_(L)) }; }]
  };
  function can(t, c){   // is there a way with these buttons?
    const L = needLive(), ok = z => c.chk(Object.assign({}, L, z)); if(t === 1){ const n = Math.round(L.M / L.st); for(let a = 1; a <= n; a++) for(let w = 1; w <= n; w++) if(ok({ a:r6(a * L.st), b:r6(w * L.st) })) return true; return false; }
    if(t === 2){ for(let a = 1; a <= L.M; a++) for(let w = 1; w <= L.M; w++) if(ok({ a, b:w })) return true; return false; }
    if(t === 3){ for(let B = 2; B <= L.M; B++) for(let a = 1; a < B; a++) if(ok({ a, B })) return true; return false; }
    const [a, b_, c0, d0] = L.V; for(let c1 = 1; c1 <= L.M; c1++) for(let d = 1; d <= L.M; d++) if(ok({ V:[a, b_, c1, d] }) || ok({ V:[c1, d, c0, d0] })) return true; for(let i = 0; i < 4000; i++){ const V = [rnd(1, L.M), rnd(1, L.M), 0, 0]; V[2] = V[0] + rnd(1, 4); V[3] = V[1] + V[2] - V[0]; if(V[2] <= L.M && V[3] <= L.M && ok({ V })) return true; } return false;
  }
  function newChal(L, t){ for(let i = 0; i < 80; i++){ const c = pick(CH[t])(); if(!c.chk(L) && !(L.ch && L.ch.h === c.h) && can(t, c)) return c; } return null; }

  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = c && c.chk(L), chal = chalB(L, c && c.h, done), CO = ["cB", "cD"], nm = (x, cl) => `<span class="${cl}">${x}</span>`;
    if(t === 1){
      const V = [L.a, L.b], lo = L.a <= L.b ? 0 : 1, hi = 1 - lo, d = r6(V[hi] - V[lo]), k = V[hi] / V[lo], r = simR(V.map(v => Math.round(v / L.st))), n = i => L.n[i];
      return `${stepr("sa", nm(n(0), CO[0]), sTx(L.a, L.u), L.a <= L.st + 1e-9, L.a >= L.M - 1e-9)}${stepr("sb", nm(n(1), CO[1]), sTx(L.b, L.u), L.b <= L.st + 1e-9, L.b >= L.M - 1e-9)}<div class="bigN">${RT(...V)}${eqR(V, r) && near0(V[0], r[0]) ? "" : ` <span class="nw">= ${RTt(...r)}</span>`}</div>${vsay(d === 0 ? "They are equal: 1 : 1." : `${n(hi)}: <b>${sTx(d, L.u)} more</b>,<br>and ${tmX(V[lo], V[hi]) || isInt(r6(k * 100)) ? "" : "about "}<b>${tmX(V[lo], V[hi]) ? tmH(V[lo], V[hi]) : vs(k, 2)} times</b> as much.`, "ask")}${chal}`;
    }
    if(t === 2){ const C = L2C(L), f = shr([L.a, L.b]), g = shr(L.T), ok = near0(f, g), cl = L.c === "paint" || L.c === "own" ? ["cB", "cY"] : ["cR", "cW"], r = simR([L.a, L.b]); return `${stepr("sa", nm(C.n[0], cl[0]), L.a, L.a <= 1, L.a >= L.M)}${stepr("sb", nm(C.n[1], cl[1]), L.b, L.b <= 1, L.b >= L.M)}<div class="ovBtns" style="margin-top:.3em">${chip("cut", 2, "Cut all in 2", "", 2 * Math.max(L.a, L.b) > L.M)}${chip("join", 2, "Join in twos", "", !!(L.a % 2 || L.b % 2))}</div><div class="bigN">${RT(L.a, L.b)}${r[0] === L.a ? "" : ` <span class="nw">= ${RTt(...r)}</span>`}</div>${vsay(ok ? `It matches: ${C.is}.` : `${cap(shade(C, g, f))} than the target.`, ok ? "good" : "ask")}${chal}`; }
    if(t === 3){ const C = S.R.C, b = L.B - L.a, r = simR([L.a, b]); return `${stepr("sa", nm(C.n[0], "cB"), L.a, L.a <= 1, L.a >= L.B - 1)}${stepr("sB", "The whole", L.B, L.B <= Math.max(2, L.a + 1), L.B >= L.M)}<div class="bigN">${RT(L.a, b)}${r[0] === L.a ? "" : ` <span class="nw">= ${RTt(...r)}</span>`}</div>${vsay(`${C.n[0]} to ${C.n[1].toLowerCase()}. The whole is ${L.B} boxes.`, "ask")}${chal}`; }
    const C = L2C(L), cl = L.c === "paint" ? ["cB", "cY"] : ["cR", "cW"], fA = A4_(L), fB = B4(L), nA = L.c === "paint" ? "Mix" : "Jug"; return `${L.V.map((v, i) => stepr("v" + i, nm(`${i % 2 ? "" : i ? "B: " : "A: "}${C.w[i % 2]}`, cl[i % 2]), v, v <= 1, v >= L.M)).join("")}${vsay(near0(fA, fB) ? `Both are ${C.is}: ${RT(...simR(L.V.slice(0, 2)))}.` : `${nA} B is <b>${shade(C, fA, fB)}</b> than ${nA} A.`, near0(fA, fB) ? "good" : "ask")}${chal}`;
  }

  /* ---------------- hands on the board ---------------- */
  const snap = (v, st, lo, hi) => clamp(r6(Math.round(v / st) * st), lo, hi), reach = () => Math.max(27, G.u * 1.9);
  const nearH = p => G.hd ? Object.keys(G.hd).map(k => [k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  function handDown(p){ if(!liveOn() || !isS(S.step, "live")) return false; needLive(); const h = nearH(p); if(!h) return false; S.drag = { k:h[0], dx:G.hd[h[0]][0] - p[0] }; return true; }
  function handMove(p){
    const D = S.drag, L = needLive(), t = S.set.tab; if(!D || !G.F) return; const v = G.F.V(p[0] + D.dx);
    if(t === 1) L[D.k] = snap(v, L.st, L.st, L.M); else if(t === 2) L[D.k] = snap(v, 1, 1, L.M); else if(t === 3){ if(D.k === "a") L.a = snap(v, 1, 1, L.B - 1); else L.B = snap(v, 1, L.a + 1, L.M); } else L.V[+D.k[1]] = snap(v, 1, 1, L.M);
  }
  function handUp(){}
  function handOver(p){ return liveOn() && isS(S.step, "live") && nearH(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const t = S.set.tab, d = +v; REST.clear();
    if(act === "ma" || act === "mb"){ const m = needMk(), z = act[1]; m[z] = clamp(m[z] + d, 1, MKM); if(mkOk(m) && !m.got.some(x => x[0] === m.a) && m.got.length < 4) m.got.push([m.a, m.b]); draw(); return; }
    const L = needLive();
    if(t === 1 && (act === "sa" || act === "sb")) L[act[1]] = snap(L[act[1]] + d * L.st, L.st, L.st, L.M);
    else if(t === 2 && (act === "sa" || act === "sb")) L[act[1]] = clamp(L[act[1]] + d, 1, L.M);
    else if(act === "cut"){ if(2 * Math.max(L.a, L.b) <= L.M){ L.a *= 2; L.b *= 2; } } else if(act === "join"){ if(!(L.a % 2 || L.b % 2)){ L.a /= 2; L.b /= 2; } }
    else if(act === "sa") L.a = clamp(L.a + d, 1, L.B - 1); else if(act === "sB") L.B = clamp(L.B + d, L.a + 1, L.M);
    else if(/^v\d$/.test(act)) L.V[+act[1]] = clamp(L.V[+act[1]] + d, 1, L.M);
    else if(act === "chal") L.ch = newChal(L, t);
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get A4(){ return A4; },
      get A4_(){ return A4_; },
      get AS(){ return AS; },
      get ASN(){ return ASN; },
      get B4(){ return B4; },
      get C1(){ return C1; },
      get C1G(){ return C1G; },
      get C1T(){ return C1T; },
      get C1U(){ return C1U; },
      get C2(){ return C2; },
      get C3(){ return C3; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DRAWP(){ return DRAWP; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRM(){ return FRM; },
      get G(){ return G; },
      get GR(){ return GR; },
      get H4(){ return H4; },
      get H4C(){ return H4C; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HM(){ return HM; },
      get HMc(){ return HMc; },
      get HOLD(){ return HOLD; },
      get IDK(){ return IDK; },
      get IDX(){ return IDX; },
      get KW(){ return KW; },
      get L2C(){ return L2C; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LIVEP(){ return LIVEP; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIXS(){ return MIXS; },
      get MKM(){ return MKM; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NICE(){ return NICE; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OLD(){ return OLD; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P1(){ return P1; },
      get P3(){ return P3; },
      get PCN(){ return PCN; },
      get PC_(){ return PC_; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RT(){ return RT; },
      get RTt(){ return RTt; },
      get RV(){ return RV; },
      get RV2(){ return RV2; },
      get S(){ return S; },
      get S2(){ return S2; },
      get S4(){ return S4; },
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
      get UE(){ return UE; },
      get UN(){ return UN; },
      get UW(){ return UW; },
      get VF(){ return VF; },
      get W2(){ return W2; },
      get W2C(){ return W2C; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get amH(){ return amH; },
      get amL(){ return amL; },
      get amLT(){ return amLT; },
      get amT(){ return amT; },
      get amX(){ return amX; },
      get amXL(){ return amXL; },
      get amtF(){ return amtF; },
      get amtS(){ return amtS; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askR(){ return askR; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxC(){ return boxC; },
      get boxJ(){ return boxJ; },
      get boxOf(){ return boxOf; },
      get boxP(){ return boxP; },
      get boxS(){ return boxS; },
      get brkS(){ return brkS; },
      get buildSteps(){ return buildSteps; },
      get cY(){ return cY; },
      get calledBack(){ return calledBack; },
      get can(){ return can; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endS(){ return endS; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqR(){ return eqR; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get exAsk(){ return exAsk; },
      get exLine(){ return exLine; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fitsW(){ return fitsW; },
      get foot(){ return foot; },
      get frE(){ return frE; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frmS(){ return frmS; },
      get gBtn(){ return gBtn; },
      get gapOf(){ return gapOf; },
      get gapS(){ return gapS; },
      get gcd(){ return gcd; },
      get ghoS(){ return ghoS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handS(){ return handS; },
      get handUp(){ return handUp; },
      get hcfL(){ return hcfL; },
      get hd(){ return hd; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get idAt(){ return idAt; },
      get inG(){ return inG; },
      get inS(){ return inS; },
      get inp(){ return inp; },
      get is2(){ return is2; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kT(){ return kT; },
      get labsS(){ return labsS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get lay4(){ return lay4; },
      get layB(){ return layB; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lots(){ return lots; },
      get lw(){ return lw; },
      get mT(){ return mT; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixB(){ return mixB; },
      get mixC(){ return mixC; },
      get mixC2(){ return mixC2; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mixY(){ return mixY; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkCard(){ return mkCard; },
      get mkOk(){ return mkOk; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nameS(){ return nameS; },
      get near0(){ return near0; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get needMk(){ return needMk; },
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
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pAsn(){ return pAsn; },
      get pCut(){ return pCut; },
      get pE(){ return pE; },
      get pFit(){ return pFit; },
      get pGrow(){ return pGrow; },
      get pH(){ return pH; },
      get pN(){ return pN; },
      get pPart(){ return pPart; },
      get pSimp(){ return pSimp; },
      get pStrong(){ return pStrong; },
      get pT(){ return pT; },
      get pTri(){ return pTri; },
      get pTwo(){ return pTwo; },
      get pUnit(){ return pUnit; },
      get pWhole(){ return pWhole; },
      get pX(){ return pX; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgC(){ return pgC; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planP(){ return planP; },
      get plotAt(){ return plotAt; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratF(){ return ratF; },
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
      get rv(){ return rv; },
      get rvC(){ return rvC; },
      get sTx(){ return sTx; },
      get same3(){ return same3; },
      get sameU(){ return sameU; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shade(){ return shade; },
      get shr(){ return shr; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get simR(){ return simR; },
      get slideP(){ return slideP; },
      get sm2(){ return sm2; },
      get snap(){ return snap; },
      get spreadX(){ return spreadX; },
      get stepOf(){ return stepOf; },
      get stepr(){ return stepr; },
      get stepsAsn(){ return stepsAsn; },
      get stepsBack(){ return stepsBack; },
      get stepsBack3(){ return stepsBack3; },
      get stepsCut(){ return stepsCut; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsGrow(){ return stepsGrow; },
      get stepsOver(){ return stepsOver; },
      get stepsPart(){ return stepsPart; },
      get stepsSimp(){ return stepsSimp; },
      get stepsStrong(){ return stepsStrong; },
      get stepsTri(){ return stepsTri; },
      get stepsTwo(){ return stepsTwo; },
      get stepsUnit(){ return stepsUnit; },
      get stepsWhole(){ return stepsWhole; },
      get stopLive(){ return stopLive; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get sumV(){ return sumV; },
      get tS(){ return tS; },
      get tabX(){ return tabX; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get timesL(){ return timesL; },
      get timesW(){ return timesW; },
      get tipOf(){ return tipOf; },
      get tmH(){ return tmH; },
      get tmL(){ return tmL; },
      get tmS(){ return tmS; },
      get tmT(){ return tmT; },
      get tmX(){ return tmX; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topOf(){ return topOf; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uW(){ return uW; },
      get under(){ return under; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get wrongs(){ return wrongs; }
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
   COMPARING AND SIMPLIFYING RATIOS (cs) — how many times as much, not how
   many more; the ratio in the order of the words; the same ratio; simplest
   form; a part of what? From How Many Times as Much? NESA dot points 1 to 3.
   ===================================================================== */
/* two kinds of things: [the two words, a sentence with both numbers in it] */
const CT2 = [["pies", "wraps", (a, b) => `A canteen sells ${a} pies and ${b} wraps.`], ["trumpets", "flutes", (a, b) => `A band has ${a} trumpets and ${b} flutes.`], ["cars", "bikes", (a, b) => `There are ${a} cars and ${b} bikes in a car park.`], ["ducks", "geese", (a, b) => `There are ${a} ducks and ${b} geese on a pond.`], ["novels", "comics", (a, b) => `A shelf holds ${a} novels and ${b} comics.`], ["wins", "losses", (a, b) => `A team has ${a} wins and ${b} losses this season.`], ["red tiles", "white tiles", (a, b) => `A pattern uses ${a} red tiles and ${b} white tiles.`], ["apples", "pears", (a, b) => `A crate holds ${a} apples and ${b} pears.`]];
const CT3 = [["cement", "sand", "gravel", (a, b, c) => `A batch of concrete uses ${a} buckets of cement, ${b} of sand and ${c} of gravel.`, 1], ["buses", "trucks", "cars", (a, b, c) => `In ten minutes, ${a} buses, ${b} trucks and ${c} cars go past.`], ["novels", "comics", "magazines", (a, b, c) => `A shelf holds ${a} novels, ${b} comics and ${c} magazines.`], ["apples", "pears", "plums", (a, b, c) => `A crate holds ${a} apples, ${b} pears and ${c} plums.`]];
/* “twice”, “three times” */
const twN = k => k === 2 ? "twice" : `${wordN(k)} times`;
const byG = g => `Divide each number by ${g}`;
const EQW = (V, g) => { const s = simR(V); return `${byG(g)}. Then ${EQR(V, s)}.`; };
/* what is usually wrong with a ratio in simplest form */
const slipS = V => { const s = simR(V), h = hcfL(V), p = [2, 3, 5, 7].find(p => h % p === 0), L = [[RV(V), "The numbers are right. Keep the order of the words."]]; if(V.length === 2){ const d = Math.abs(V[0] - V[1]); L.push([[V[0] / h, V[1]], "Divide both numbers, not just one."], [[V[0], V[1] / h], "Divide both numbers, not just one."], [[d, V[1]], "That uses how many more. A ratio compares the two amounts."], [[V[0], sumR(V)], "That compares one of them with both together."]); if(V[0] > h && V[1] > h) L.push([V.map(v => v - h), "Taking the same number from each changes the ratio. Divide instead."]); } else L.push([s.map((v, i) => i === 2 ? V[2] : v), "Divide all three numbers."]); return L.filter(z => z[0].every(v => v > 0) && !eqR(z[0], s) || z[0].length !== V.length); };

/* ---------- write a ratio ---------- */
function csRead(level){
  const [a, b] = until(() => [rnd(2, 7), rnd(2, 7)], z => z[0] !== z[1]), K = pick([[["blue circles", "red squares"], [0, 1]], [["red squares", "blue circles"], [1, 0]]]), V = K[1][0] ? [b, a] : [a, b];
  return RATQ({ cat:"cs-rat", key:"read", q:`What is ${rTo(K[0])}?`, pic:countQ([a, b], { sh:[0, 1], aria:"Blue circles and red squares, mixed up" }), sig:V.join(":") + K[1][0], why:() => `There are ${V[0]} ${K[0][0]} and ${V[1]} ${K[0][1]}, so it is ${RT(...V)}. The first word goes first.` }, V, { any:true, slips:[[[V[0], a + b], `That compares the ${K[0][0]} with all of the counters.`], [[a + b, V[1]], `That compares all of the counters with the ${K[0][1]}.`]] });
}
function csWords(level){
  if(level === "medium"){ const C = pick(CT3), V = until(() => { const L = [rnd(1, 9), rnd(1, 12), rnd(2, 15)].map(v => v * pick([1, 2, 3])); return L; }, L => new Set(L).size === 3 && hcfL(L) > 1 && Math.max(...L) <= 30 && Math.min(...L) > 1 && (!C[4] || L[0] < L[1])), o = pick([[2, 0, 1], [1, 2, 0], [2, 1, 0], [1, 0, 2]]), X = o.map(i => V[i]), h = hcfL(V), s = simR(X);
    return RATQ({ cat:"cs-rat", key:"words", q:`${C[3](...V)} Write ${rTo(o.map(i => C[i]))} in simplest form.`, why:() => `In the order of the words it is ${RT(...X)}. ${EQW(X, h)}` }, s, { simp:true, slips:[[V, `The order is ${o.map(i => C[i]).join(", ")}.`], [simR(V), `The order is ${o.map(i => C[i]).join(", ")}.`], ...slipS(X)] }); }
  const C = pick(CT2), sw = level === "sweet" || C[0] === "wins" ? pick([[0, 2, 3], [1, 3, 2]]) : pick([[1], [0]]), ord = sw[0], [a, b] = until(() => level === "sweet" ? [rnd(2, 12), rnd(2, 12)] : [rnd(1, 6), rnd(1, 6)].map((v, i, L) => v * (L.k || (L.k = pick([2, 3, 4, 5, 6])))), z => z[0] !== z[1] && (level === "sweet" ? cop(z) : hcfL(z) > 1 && Math.min(...z) > 1)), X = ord ? [b, a] : [a, b], W = ord ? [C[1], C[0]] : [C[0], C[1]], s = simR(X), h = hcfL(X);
  if(level === "sweet") return RATQ({ cat:"cs-rat", key:"words", q:`${C[2](a, b)} What is ${rTo(W)}?`, why:() => `${cap(W[0])} come first, so it is ${RT(...X)}.` }, X, { any:true, slips:[[[X[0], a + b], `That compares the ${W[0]} with everything.`]] });
  return RATQ({ cat:"cs-rat", key:"words", q:`${C[2](a, b)} Write ${rTo(W)} in simplest form.`, why:() => `It is ${RT(...X)}. ${EQW(X, h)}` }, s, { simp:true, slips:slipS(X) });
}
/* what does the sentence say? */
function csMatch(level){
  const C = pick(CT2.slice(0, 8)), k = rnd(2, 5), sw = half(), [x, y] = sw ? [C[1], C[0]] : [C[0], C[1]];      // k times as many x as y
  const V = sw ? [1, k] : [k, 1], q = `There are <b>${twN(k)} as many</b> ${x} as ${y}. What is ${rTo([C[0], C[1]])}?`;
  return CH({ cat:"cs-cmp", key:"match", q, sig:C[0] + k + sw, why:() => `For each of the ${y} there are ${k} ${x}. In the order of the words, that is ${RT(...V)}.` }, [[RT(...V)], [RT(...RV(V)), `That says there are more ${y}. Which are there more of?`], [RT(...(sw ? [1, k + 1] : [k + 1, 1])), `That is ${twN(k + 1)} as many.`], [RT(...(sw ? [k, 2 * k + 1] : [2 * k + 1, k])), `Test it. Is one of them ${twN(k)} the other?`]], 4);
}

/* ---------- how many times as much ---------- */
function csTimes(level){
  const q = levR(HM, 1, level === "sweet" ? "sweet" : "mild", (z, R) => z.kind === "two" && (level === "sweet" || !isInt(z.b / z.a)) && z.b - z.a !== z.b / z.a && [1, 2, 3, 4, 5].includes(rat(z.b, z.a).d)); if(!q) return null; const R = HM.derive(q), { a, b } = q, k = b / a, d = b - a, r = rat(b, a), wh = Math.floor(k);
  return NUMQ({ cat:"cs-cmp", key:"times", calc:false, q:`${R.txt} ${R.C.times.replace(/<\/?b>/g, "")}`, ...hmQ(q, { start:"times", stop:"times", land:"times" }), sig:[a, b].join(), why:() => `${vs(b)} ÷ ${vs(a)} = ${tmR(a, b)}. The blue bar fits ${r.d === 1 ? wh === 2 ? "twice" : `${wordN(wh)} times` : `${wh === 1 ? "once" : wh === 2 ? "twice" : `${wordN(wh)} times`}, and then ${FR(r.n % r.d, r.d)} of it`}.` }, [F(k, { al:"How many times", frac:r.d > 1, slips:slipL(k, [[d, `${vs(d)} is how many <b>more</b>. Divide to find how many times.`], [a / b, "That is the other way round: the smaller one as a part of the bigger one."], [r.d > 1 ? wh : null, "There is some left over. What part of the blue bar is it?"], [r.d > 1 ? wh + 1 : null, `${vs((wh + 1) * a)} is too much.`]]) })], "@0@ times");
}
/* does it ask how many more, or how many times? */
function csSort(level){
  const M_ = shuffle([["How much heavier is the dog than the cat?", "s"], ["How many more goals did Zoe score?", "s"], ["What is the difference in their heights?", "s"], ["How much longer is the film than the ad?", "s"]]).slice(0, 2), D = shuffle([["How many times as tall is the tree now?", "d"], ["The rope is how many times as long as the ribbon?", "d"], ["Ava has how many times as much as Ben?", "d"], ["How many of the small jugs fill the big jug?", "d"]]).slice(0, 2);
  return SORTQ({ cat:"cs-cmp", key:"sort", q:"To answer each question, do you subtract or divide?", nudge:"Is it asking how many more, or how many times?", why:() => "“How much more” is a difference, so subtract. “How many times as much” is what a ratio says, so divide." }, M_.concat(D), [["s", "Subtract"], ["d", "Divide"]]);
}
/* two things that grew by the same amount */
function csGrow(level){
  const C = pick([["puppy", "old dog", "kg", "as heavy", [[4, 6, 14, 16], [2, 6, 12, 16], [3, 6, 15, 18], [4, 8, 16, 20], [2, 5, 10, 13]]], ["bean plant", "young tree", "cm", "as tall", [[5, 10, 20, 25], [2, 8, 12, 18], [4, 10, 12, 18], [6, 9, 15, 18], [8, 10, 20, 22]]], ["new club", "old club", "members", "as big", [[10, 20, 40, 50], [8, 12, 40, 44], [20, 30, 50, 60], [15, 30, 60, 75]]]]), [a, b, e, f] = pick(C[4]), u = C[2], d = b - a, k1 = rat(b, a), k2 = rat(f, e);
  return FORMQ({ cat:"cs-cmp", key:"grow", q:`A ${C[0]} goes from ${aR(a, u)} to ${aR(b, u)}. An ${C[1]} goes from ${aR(e, u)} to ${aR(f, u)}.`.replace("An young", "A young"), ...(u === "members" ? { mq:null } : hmQ({ kind:"grow", c:u === "kg" ? "pup" : "tree", a, b, e, f }, { after:true, land:"res" })), sig:[a, b, e, f].join(), why:() => `Both went up by ${aR(d, u)}. The ${C[0]} is now ${tmR(a, b)} times ${C[3]} as it was, and the ${C[1]} is ${k2.d > 10 ? `about ${vs(Math.round(k2.v * 10) / 10)}` : tmR(e, f)} times.` },
    [rowA("Each one went up by", d, u, [[f - b, "That is the difference between the two of them now."]]), rowF(`The ${C[0]} is now how many times ${C[3]} as it was?`, F(k1.v, { frac:k1.d > 1, slips:slipL(k1.v, [[d, "That is how much more. Divide to find how many times."], [a / b, "That is the other way round."]]) })), rowOrd("By how many times, which one grew more?", [[`the ${C[0]}`, `Compare ${vs(b)} ÷ ${vs(a)} with ${vs(f)} ÷ ${vs(e)}.`], [`the ${C[1]}`, `Compare ${vs(b)} ÷ ${vs(a)} with ${vs(f)} ÷ ${vs(e)}.`], ["the same", `They grew by the same amount, but compare ${vs(b)} ÷ ${vs(a)} with ${vs(f)} ÷ ${vs(e)}.`]], 0)]);
}

/* ---------- the same ratio ---------- */
function csPaint(level){
  const P = { a:["Blue", "Yellow"], b:["Red", "Blue"] }, three = level === "medium" && half(.55), nm = three ? ["Blue", "Red", "Yellow"] : P[pick(["a", "b"])], C = nm.map(n => ({ Blue:CB.b, Yellow:CB.y, Red:CB.d })[n]), low = nm.map(n => n.toLowerCase());
  const V = three ? pick([[1, 2, 3], [1, 1, 2], [2, 1, 3], [1, 3, 2], [2, 2, 1], [1, 4, 1]]) : pick(level === "sweet" ? [[1, 2], [2, 3], [1, 3], [3, 1], [3, 2], [1, 4]] : [[2, 3], [3, 4], [1, 5], [3, 5], [5, 2], [2, 5]]), B = sumR(V), m = level === "sweet" ? 2 : B < 7 ? 3 : 2, N = B * m, sol = V.map(v => v * m);
  const word = !three && level === "medium", p = V[0], q0 = word ? `Colour the boxes so that ${FR(p / gcdR(p, B), B / gcdR(p, B))} of them are ${low[0]} and the rest are ${low[1]}. Then the ratio of ${low[0]} to ${low[1]} will be ${RTq("?", "?")}.` : `Colour the ${N} boxes so that ${low.join(" to ")} is ${RT(...V)}.`;
  return BDQ({ cat:word ? "cs-part" : "cs-same", key:"paint", q:word ? `Colour the ${N} boxes so that ${fr2(p, B)} of them are ${low[0]} and the rest are ${low[1]}.` : q0, sig:nm.join() + V.join(":") + word, why:() => word ? `${fr2(p, B)} of ${N} is ${sol[0]}, so ${sol[0]} are ${low[0]} and ${sol[1]} are ${low[1]}. As a ratio, that is ${RT(...sol)}, or ${RT(...simR(V))}.` : `Every ${B} boxes have ${V.map((v, i) => `${v} ${low[i]}`).join(", ").replace(/, ([^,]*)$/, " and $1")}. There are ${m} lots of ${B} in ${N}: ${listAnd(sol.map((v, i) => `${v} ${low[i]}`))}.` },
    { mode:"paint", N, C, nm, sol, chk:n => { if(n.every((v, i) => v === sol[i])) return true; if(!three && n[0] === sol[1] && n[1] === sol[0]) return `That is ${low[1]} to ${low[0]}. Keep the order of the words.`; if(n.some(v => !v)) return "Every colour has to be there."; return `That is ${RT(...simR(n))}.`; } });
}
function csSame(level){
  const V = pick(level === "sweet" ? [[2, 3], [1, 3], [3, 4], [1, 4], [2, 5]] : [[4, 6], [6, 9], [3, 5], [6, 8], [9, 12], [4, 10]]), s = simR(V), M_ = shuffle(level === "sweet" ? [2, 3, 5, 10] : [1, 2, 3, 4, 5, 7, 10]).filter(m => !(s[0] * m === V[0])).slice(0, level === "sweet" ? 2 : 3), OK = M_.map(m => s.map(v => v * m)), k = pick([1, 2, 3]);
  const W = [[V.map(v => v + k), `That adds ${k} to each number. The same number of <b>times</b> keeps the ratio.`], [RV(s).map(v => v * 2), "The numbers are the other way round."], [[V[0] * 2, V[1] * 3], "Both numbers have to be multiplied by the same number."], [[V[0] * 2, V[1]], "Only one of the numbers was doubled."]].filter(z => !eqR(z[0], V)), bad = shuffle(W).slice(0, level === "sweet" ? 3 : 3);
  const L = shuffle(OK.map(v => ({ h:RT(...v), ok:true })).concat(bad.map(z => ({ h:RT(...z[0]), ok:false, why:`${RT(...z[0])}: ${lc(z[1])}` })))); if(new Set(L.map(z => plainT(z.h))).size < L.length) return null;
  return BDQ({ cat:"cs-same", key:"same", q:`Choose <b>every</b> ratio that is the same as ${RT(...V)}.`, why:() => `${listAnd(OK.map(v => RT(...v)))} ${OK.length === 1 ? "is" : "are"} the same: multiply both numbers of ${RT(...s)} by the same number.${level === "sweet" ? "" : ` In simplest form they are all ${RT(...s)}.`}` }, { mode:"many", L });
}
/* one number is missing */
function csMiss(level){
  if(level === "medium" && half()){ const V = pick([[2, 3, 5], [1, 2, 4], [3, 4, 5], [2, 5, 6], [1, 3, 5], [4, 3, 2], [2, 7, 3]]), m = pick([3, 4, 5, 6, 8]), i = rnd(0, 2), O = [0, 1, 2].filter(z => z !== i), X = V.map(v => v * m);
    return NUMQ({ cat:"cs-same", key:"miss3", calc:false, q:"What are the missing numbers?", sig:V.join() + m + i, why:() => `${vs(V[i])} × ${m} = ${vs(X[i])}, so multiply every number by ${m}. Then ${EQR(V, X)}.` }, O.map(j => F(X[j], { al:`Number ${j + 1}`, w:"rtB", slips:slipL(X[j], [[V[j] + X[i] - V[i], `${vs(V[i])} × ${m} = ${vs(X[i])}. Multiply, don’t add.`]]) })), `${RT(...V)} = <span class="rtQ">${[0, 1, 2].map(j => j === i ? vs(X[j]) : `@${O.indexOf(j)}@`).join(' <b class="rtC">:</b> ')}</span>`); }
  const Z = until(() => { const s = pick(level === "sweet" ? [[2, 3], [1, 4], [3, 5], [3, 2], [2, 5], [1, 3], [5, 4]] : [[2, 3], [3, 4], [3, 5], [5, 2], [4, 7], [4, 5]]); let m1 = 1, m2;
    if(level === "sweet") m2 = rnd(2, 6); else if(level === "mild"){ m1 = pick([1, 2, 3]); m2 = m1 * rnd(2, 4) + (m1 > 1 && half() ? 1 : 0); if(half()) [m1, m2] = [m2, m1]; } else if(level === "medium"){ m1 = pick([2, 3, 4]); m2 = pick([3, 5, 7, 10]); } else { const z = pick([[[1.5, 2], 4], [[2.5, 1], 6], [[0.5, 3], 8], [[1.2, 2], 5], [[4, 2.5], 4], [[1.5, 5], 6], [[0.8, 3], 5], [[2.4, 1], 5], [[3, 3.5], 4], [[0.6, 2], 10]]); return { A:z[0], B:z[0].map(v => r6(v * z[1])), f:z[1] }; }
    return { A:s.map(v => v * m1), B:s.map(v => v * m2), s, m1, m2 }; }, z => z.A[0] !== z.B[0] && (level !== "medium" || !isInt(z.B[0] / z.A[0]) && !isInt(z.A[0] / z.B[0]))), i = rnd(0, 1), { A, B } = Z, f = B[0] / A[0], whole = isInt(r6(f)), ans = B[i], oth = B[1 - i];
  const T = [0, 1].map(j => j === i ? "@0@" : vs(B[j], 3)), add = r6(A[i] + oth - A[1 - i]);
  return NUMQ({ cat:"cs-same", key:"miss", calc:false, q:"What is the missing number?", ...(level === "sweet" && f <= 5 ? hmQ({ kind:"cut", c:"paint", a:A[0], b:A[1], m:f, n:f }, { after:true, land:"cut" }) : {}), sig:A.join() + B.join() + i, why:() => whole ? `${vs(A[1 - i], 3)} × ${vs(f)} = ${vs(oth, 3)}, so multiply ${vs(A[i], 3)} by ${vs(f)} as well. Then ${EQR(A, B)}.` : isInt(r6(1 / f)) ? `${vs(A[1 - i], 3)} ÷ ${vs(r6(1 / f))} = ${vs(oth, 3)}, so divide ${vs(A[i], 3)} by ${vs(r6(1 / f))} as well. Then ${EQR(A, B)}.` : `${RT(...A)} is ${RT(...Z.s)} in simplest form. Multiply both of those by ${Z.m2}, and ${EQR(A, B)}.` },
    [F(ans, { al:"The missing number", w:"rtB", slips:slipL(ans, [[add, "That adds the same number to each. Multiply or divide both by the same number."], [A[i], "That is the number in the first ratio."], [r6(oth * A[1 - i] / A[i]), "The numbers are the other way round."]]) })], `${RT(...A)} = <span class="rtQ">${T.join(' <b class="rtC">:</b> ')}</span>`);
}

/* ---------- simplest form ---------- */
function csSimp(level){
  if(level === "sweet" || level === "mild"){ const V = pick(level === "sweet" ? [[4, 6], [2, 8], [6, 4], [3, 9], [4, 10], [6, 9], [8, 2], [5, 10], [6, 8], [10, 4], [9, 3], [8, 12], [9, 12], [10, 15]] : [[12, 18], [15, 20], [16, 24], [18, 30], [24, 36], [20, 12], [28, 21], [30, 45], [14, 35], [27, 18], [16, 20], [21, 35], [32, 24], [45, 27], [40, 24], [22, 33]]), h = hcfL(V), s = simR(V), R = HM.derive({ kind:"simp", c:"paint", V }), st = R.p ? "grp" : "big";
    return RATQ({ cat:"cs-simp", key:"simp", q:`Write ${RT(...V)} in simplest form.`, ...hmQ({ kind:"simp", c:"paint", V }, { start:st, stop:st, land:"sim" }), why:() => `${h} goes into both numbers, and nothing bigger does. ${EQW(V, h)}` }, s, { simp:true, slips:slipS(V) }); }
  if(level === "medium"){ if(half()){ const V = pick([[6, 9, 15], [12, 8, 20], [10, 25, 15], [18, 12, 30], [14, 21, 28], [24, 36, 12], [16, 40, 24]]), h = hcfL(V); return RATQ({ cat:"cs-simp", key:"simp3", q:`Write ${RT(...V)} in simplest form.`, ...hmQ({ kind:"simp", c:"mix", V }, { after:true, land:"sim" }), why:() => `${h} goes into all three numbers. ${EQW(V, h)}` }, simR(V), { simp:true, slips:slipS(V) }); }
    const A = pick([[1.5, 2], [0.4, 1], [2.5, 1.5], [1.2, 2], [0.6, 0.9], [0.8, 1.2], [3.5, 2], [0.5, 2.5]]), V = A.map(v => Math.round(v * 10)), s = simR(V), h = hcfL(V);
    return RATQ({ cat:"cs-simp", key:"dec", q:`Write ${RTq(...A)} in simplest form. Use whole numbers.`, ...hmQ({ kind:"whole", c:"paint", a:String(A[0]), b:String(A[1]) }, { after:true, land:"sim" }), why:() => `Multiply both by 10, and ${EQR(A, V)}.${h > 1 ? ` Then divide both by ${h}. That is ${RT(...s)}.` : ""}` }, s, { simp:true, slips:[[[V[0], A[1]], "Multiply both numbers by 10, not just one."], [[A[0] * 10, A[1] * 10 / (isInt(A[1]) ? 10 : 1)], "Multiply both numbers by 10, not just one."]].filter(z => !eqR(z[0], s)) }); }
  const P = pick([[[1, 2], [3, 4]], [[1, 2], [1, 3]], [[2, 3], [1, 2]], [[3, 4], [2, 3]], [[1, 4], [2, 5]], [[3, 5], [1, 2]], [[5, 6], [1, 4]], [[2, 3], [5, 6]], [[3, 4], [1, 6]], [[1, 5], [1, 2]], [[4, 5], [2, 3]]]), L0 = lcmR(P[0][1], P[1][1]), V = P.map(z => z[0] * L0 / z[1]), s = simR(V), nm = P.map(z => FR(z[0], z[1]));
  return RATQ({ cat:"cs-simp", key:"frac", q:`Write <span class="nw">${nm[0]} : ${nm[1]}</span> in simplest form. Use whole numbers.`, ...hmQ({ kind:"whole", c:"cord", a:P[0].join("/"), b:P[1].join("/") }, { after:true, land:"now" }), sig:P.join("|"), why:() => `Multiply both by ${L0}, which ${P[0][1]} and ${P[1][1]} both go into. That is ${RT(...V)}.${hcfL(V) > 1 ? ` In simplest form that is ${RT(...s)}.` : ""}` }, s, { simp:true, slips:[[P.map(z => z[0]), "That uses only the top numbers. The parts aren’t the same size."], [P.map(z => z[1]), "That uses only the bottom numbers."]].filter(z => !eqR(z[0], s)) });
}
function csUnit(level){
  const q = levR(HM, 1, level === "spicy" ? "spicy" : "med", (z, R) => z.kind === "unit" && R.g > 1); if(!q) return null; const R = HM.derive(q), sw = half(.4), V = sw ? RV(R.V) : R.V, s = simR(V), raw = sw ? RV(R.raw) : R.raw, nr = sw ? RV(R.C.r) : R.C.r, bi = R.bi, w = simR(raw.map(v => Math.round(v * 100)));
  return RATQ({ cat:"cs-unit", key:"unit", q:`${R.txt} Write the ratio of <b>${nr[0]} to ${nr[1]}</b> in simplest form.`, ...hmQ(q, { start:"yet", stop:"unit", land:"sim" }), why:() => `Use the same unit for both: ${amH(q[bi ? "b" : "a"], R.us[bi])} is ${amH(R.V[bi], R.u)}. That is ${RT(...V)}, and dividing by ${vs(R.g)} gives ${RT(...s)}.` }, s, { simp:true, slips:[[raw, "The units aren’t the same yet. Change one of them first."], [w, "The units weren’t the same. Change one of them first."], ...slipS(V)].filter(z => !eqR(z[0], s)) });
}

/* ---------- a part of what? ---------- */
const PT2 = [["juniors", "seniors", "In a swimming club", "members", "club"], ["guppies", "tetras", "In a fish tank", "fish", "fish"], ["goats", "sheep", "On a farm", "animals", "farm"], ["blue marbles", "red marbles", "In a bag", "marbles", "marb"]];
function csPart(level){
  const C = pick(PT2), V = pick(level === "sweet" ? [[2, 3], [1, 3], [3, 4], [1, 4], [3, 5], [3, 2]] : [[4, 6], [3, 7], [5, 3], [2, 8], [6, 9], [5, 7], [8, 4]]), B = sumR(V), i = rnd(0, 1), g = gcdR(V[i], B);
  const o = { cat:"cs-part", key:"part", q:`${C[2]}, the ratio of ${C[0]} to ${C[1]} is ${RT(...V)}.`, ...hmQ({ kind:"part", c:C[4], V }, { start:"whole", stop:"whole", land:"frac" }), sig:C[4] + V.join() + i, why:() => `There are ${V[0]} + ${V[1]} = ${B} equal parts, and ${V[i]} of them are ${C[i]}: ${FR(V[i], B)}${g > 1 ? ` = ${FR(V[i] / g, B / g)}` : ""} of the ${C[3]}.${level === "mild" ? ` There are ${fr2(V[0], V[1])} as many ${C[0]} as ${C[1]}.` : ""}` };
  if(level === "sweet") return NUMQ(Object.assign(o, { calc:false, q:`${o.q} What fraction of the ${C[3]} are ${C[i]}?` }), [Ff(V[i], B, [[V[i] / V[1 - i], `That compares the ${C[i]} with the ${C[1 - i]}. Compare them with all of the ${C[3]}.`], [V[1 - i] / B, `That is the ${C[1 - i]}.`]])]);
  return FORMQ(o, [rowF(`What fraction of all the ${C[3]} are ${C[i]}?`, Ff(V[i], B, [[V[i] / V[1 - i], `That compares the ${C[i]} with the ${C[1 - i]}, not with everything.`], [V[1 - i] / B, `That is the ${C[1 - i]}.`]])), rowOrd(`Which sentence is true?`, [[`There are ${tmR(V[1], V[0])} ${V[0] > V[1] ? "times " : ""}as many ${C[0]} as ${C[1]}`, `Compare ${V[0]} with ${V[1]}.`], [`There are ${tmR(V[0], V[1])} ${V[1] > V[0] ? "times " : ""}as many ${C[0]} as ${C[1]}`, `Which are there more of?`]], 0)]);
}
/* true or not, for one ratio */
function csOf(level){
  const V = pick(level === "mild" ? [[2, 3], [1, 3], [3, 4], [1, 4]] : [[3, 5], [2, 5], [4, 3], [5, 2]]), [a, b] = V, B = a + b, C = ["blue", "yellow"], T = [[`${FR(a, B)} of the mix is blue`, "t"], [`${b % a === 0 && a > 1 || a === 1 ? `There is ${vs(b / a)} times as much yellow as blue` : `There is ${fr2(a, b)} ${a > b ? "times " : ""}as much blue as yellow`}`, "t"], [`In ${B * 2} L of the mix, ${a * 2} L is blue`, "t"], [`${FR(b, B)} of the mix is yellow`, "t"]], W = [[a < b ? `${FR(a, b)} of the mix is blue` : `${FR(b, a)} of the mix is yellow`, "f"], [`There is always ${pl_(Math.abs(b - a), "litre")} more ${a < b ? "yellow" : "blue"} than ${a < b ? "blue" : "yellow"}`, "f"], [`In 10 L of the mix, ${a} L is blue`, B === 10 ? "x" : "f"], [`There is always more ${a < b ? "blue" : "yellow"} than ${a < b ? "yellow" : "blue"}`, "f"]].filter(z => z[1] !== "x"), n = rnd(1, 3), L = shuffle(T).slice(0, n).concat(shuffle(W).slice(0, 4 - n));
  return SORTQ({ cat:"cs-part", key:"of", q:`A green paint is a mix of blue to yellow, ${RT(...V)}. True or false?`, ...hmQ({ kind:"part", c:"marb", V }, { mq:null }), sig:V.join() + L.map(z => z[0]).join(), nudge:"Draw the boxes. What is each fraction a part of?", why:() => `There are ${B} equal boxes, ${a} blue and ${b} yellow. So blue is ${FR(a, B)} of the mix.${L.some(z => /always \d/.test(z[0])) ? ` The difference is ${pl_(Math.abs(b - a), "box", "boxes")}, not always ${pl_(Math.abs(b - a), "litre")}.` : ""}` }, L, [["t", "True"], ["f", "False"]]);
}
function csBack(level){
  const C = pick(PT2);
  if(level === "medium"){ const [p, q] = pick([[3, 8], [2, 5], [3, 5], [1, 4], [5, 8], [3, 7], [4, 9], [3, 10], [2, 7], [1, 6]]), V = [p, q - p]; return RATQ({ cat:"cs-part", key:"back", q:`${C[2]}, ${FR(p, q)} of the ${C[3]} are ${C[0]}. The rest are ${C[1]}. What is ${rTo([C[0], C[1]])}?`, ...hmQ({ kind:"back", c:C[4], p, q }, { start:"box", stop:"box", land:"rat" }), why:() => `Think of ${q} equal parts, with ${p} for the ${C[0]}. That leaves ${q} − ${p} = ${q - p} for the ${C[1]}, so it is ${RT(...V)}.` }, V, { any:true, slips:[[[p, q], `${q} is all of the parts. How many are ${C[1]}?`], [[q - p, q], `That is the ${C[1]} and all of the parts.`]] }); }
  const F0 = pick([[[1, 2], [1, 3]], [[1, 2], [1, 4]], [[1, 3], [1, 4]], [[2, 5], [1, 2]], [[1, 4], [1, 6]], [[3, 8], [1, 2]], [[2, 5], [3, 10]], [[1, 2], [1, 5]]]), L0 = lcmR(F0[0][1], F0[1][1]), a = F0[0][0] * L0 / F0[0][1], b = F0[1][0] * L0 / F0[1][1], V = [a, b, L0 - a - b], N3 = { club:["juniors", "seniors", "masters"], fish:["guppies", "tetras", "goldfish"], farm:["goats", "sheep", "cows"], marb:["blue marbles", "red marbles", "yellow marbles"] }[C[4]], s = simR(V);
  return RATQ({ cat:"cs-part", key:"back3", q:`${C[2]}, ${FR(...F0[0])} of the ${C[3]} are ${N3[0]} and ${FR(...F0[1])} are ${N3[1]}. The rest are ${N3[2]}. Write ${rTo(N3)} in simplest form.`, ...hmQ({ kind:"back3", c:C[4], F:F0.map(z => z.join("/")) }, { start:"box", stop:"box", land:"rat" }), why:() => `Use ${L0} equal parts: ${FR(...F0[0])} is ${a} and ${FR(...F0[1])} is ${b}. That leaves ${L0 - a - b}, so it is ${RT(...V)}${hcfL(V) > 1 ? `, or ${RT(...s)}` : ""}.` }, s, { simp:true, slips:[[[F0[0][1], F0[1][1], 1], "Those are the bottom numbers. Cut the whole into parts that suit both fractions."], [[a, b, L0], `${L0} is all of the parts. How many are left?`]] });
}
function csOver(level){
  const C = pick(PT2), [n, d] = pick([[3, 2], [5, 2], [4, 3], [5, 3], [5, 4], [2, 3], [3, 4], [2, 5], [7, 4]]), V = [n, d], B = n + d;
  return FORMQ({ cat:"cs-part", key:"over", q:`${C[2]}, there are ${tmR(d, n)} ${n > d ? "times " : ""}as many ${C[0]} as ${C[1]}.`, ...hmQ({ kind:"over", c:C[4], p:n, q:d }, { start:"box", stop:"box", land:"frac" }), sig:[C[4], n, d].join(), why:() => `For every ${d} ${C[1]} there are ${n} ${C[0]}, so it is ${RT(...V)}. That is ${B} parts, so ${FR(n, B)} of the ${C[3]} are ${C[0]}.` },
    [rowPick(`The ratio of ${C[0]} to ${C[1]} is`, [[RT(...V)], [RT(...RV(V)), `Are there more ${C[0]} or more ${C[1]}?`], [RT(n, B), `That compares the ${C[0]} with everything.`]]), rowF(`What fraction of the ${C[3]} are ${C[0]}?`, Ff(n, B, [[n / d, `That compares them with the ${C[1]}, not with everything.`], [d / B, `That is the ${C[1]}.`]]))]);
}

/* ---------- which mix is stronger? ---------- */
const mixD = (V, u) => `${aR(V[0], u || "cups")} of cordial with ${V[1]} of water`;
function csStrong(level){
  if(level === "mild"){ const [a, b, c, d] = pick([[1, 2, 3, 8], [1, 3, 3, 12], [2, 3, 5, 9], [1, 4, 3, 8], [1, 2, 4, 6], [2, 5, 3, 10], [2, 3, 6, 9], [1, 5, 2, 8], [1, 3, 2, 9]]), k = d / b, A = a * k, s = near(A, c) ? 2 : A > c ? 0 : 1, sw = half() && s < 2, L = [`Jug ${sw ? "B" : "A"}`, `Jug ${sw ? "A" : "B"}`, "They taste the same"], X = sw ? [[c, d], [a, b]] : [[a, b], [c, d]];
    return CH({ cat:"cs-mix", key:"strong", q:`Jug A has ${mixD(X[0])}. Jug B has ${mixD(X[1])}. Which one is stronger?`, ...hmQ({ kind:"strong", a:X[0][0], b:X[0][1], c:X[1][0], d:X[1][1] }, { start:"wat", stop:"wat", land:"res" }), sig:[a, b, c, d, sw].join(), keep:true, right:0, why:() => `Make the water the same. Jug ${sw ? "B" : "A"} is ${RT(a, b)}, which is ${RT(A, d)}. The other is ${RT(c, d)}.${s === 2 ? " They are the same ratio." : ` For ${d} cups of water, ${s ? c : A} is more cordial than ${s ? A : c}.`}` }, [[L[s]], ...[0, 1, 2].filter(i => i !== s).map(i => [L[i], i === 2 ? "Make the amount of water the same in both, and then compare the cordial." : c > a && (i === 1) || i === 0 && a > c ? "It has more cordial, but it has more water too. Make the water the same first." : "Make the amount of water the same in both, and then compare the cordial."])]); }
  const [a, b, c, d] = until(() => pick([[2, 5, 3, 8], [2, 3, 3, 5], [3, 4, 4, 5], [1, 3, 2, 7], [2, 7, 1, 3], [2, 5, 3, 7], [3, 4, 5, 7], [1, 4, 2, 7], [3, 5, 5, 8], [4, 9, 3, 7]])), L0 = lcmR(b, d), A = a * L0 / b, B = c * L0 / d, w = A > B ? 0 : 1;
  return FORMQ({ cat:"cs-mix", key:"strong2", q:`Jug A has ${mixD([a, b])}. Jug B has ${mixD([c, d])}. Which one is stronger? Make the water the same to find out.`, ...hmQ({ kind:"strong", a, b, c, d }, { start:"wat", stop:"wat", land:"res" }), sig:[a, b, c, d].join(), why:() => `${EQR([a, b], [A, L0])} and ${EQR([c, d], [B, L0])}. For ${L0} cups of water, Jug ${"AB"[w]} has more cordial.` },
    [rowF(`Jug A: ${RT(a, b)} = ${RTq("?", L0)}`, Fr_(A, [[a + L0 - b, "Multiply both numbers by the same number. Don’t add."]])), rowF(`Jug B: ${RT(c, d)} = ${RTq("?", L0)}`, Fr_(B, [[c + L0 - d, "Multiply both numbers by the same number. Don’t add."]])), rowOrd("The stronger one is", [["Jug A", "Now the water is the same, so compare the cordial."], ["Jug B", "Now the water is the same, so compare the cordial."]], w)]);
}
function csOrd(level){
  const T = pick([[[1, 4], [1, 3], [2, 5], [1, 2]], [[2, 7], [1, 3], [3, 8], [3, 5]], [[1, 5], [1, 4], [2, 7], [3, 7]], [[1, 2], [3, 5], [2, 3], [3, 4]], [[2, 9], [1, 4], [1, 3], [4, 9]], [[3, 10], [1, 3], [2, 5], [5, 9]]]), L = shuffle(T.map((V, i) => { const k = pick([1, 2, 3]); return { h:RT(...V.map(v => v * k)), v:V[0] / V[1], V }; }));
  return BDQ({ cat:"cs-mix", key:"ord", q:`These are ratios of cordial to water. Click them in order, from the <b>weakest</b> to the <b>strongest</b>.`, why:() => { const D = T.reduce((m, V) => lcmR(m, V[1]), 1), S_ = L.slice().sort((a, b) => a.v - b.v); return `Compare them for the same amount of water, or as fractions of the water: ${S_.map(z => FR(...z.V)).join(", ")}${D <= 90 ? `. With ${D} cups of water: ${S_.map(z => vs(z.V[0] * D / z.V[1])).join(", ")}` : ""}.`; } }, { mode:"ord", L, ends:["weakest", "strongest"], sep:"→", whyO:(a, b) => `${a.h} is stronger than ${b.h}.` });
}

/* ---------- make one ---------- */
function csMake(level){
  if(level === "medium"){ const V = pick([[3, 4], [2, 5], [5, 3], [2, 7], [4, 3]]), n = pick([20, 30, 40]), k = Math.floor(n / Math.min(...V)) + 1, sol = V.map(v => v * k); return MAKEQ({ cat:"cs-same", key:"make", q:`Write a ratio that is the same as ${RT(...V)}. <b>Both</b> numbers must be more than ${n}.`, sig:V.join() + n, why:() => `Multiply both numbers by the same number. One that works is ${RT(...sol)}, with both numbers × ${k}.` }, V.map((v, i) => F(sol[i], { al:`Number ${i + 1}`, w:"rtB" })), '<span class="rtQ">@0@ <b class="rtC">:</b> @1@</span>', X => { if(!eqR(X, V)) return eqR(X, RV(V)) ? "The numbers are the other way round." : X[0] - V[0] === X[1] - V[1] ? "That adds the same number to each. Multiply instead." : `${RT(...X)} isn’t the same as ${RT(...V)}.`; return X.every(v => v > n) ? true : { nudge:`It is the same ratio, but both numbers must be more than ${n}.` }; }, sol); }
  const [p, q] = pick([[3, 8], [2, 5], [2, 7], [3, 10], [4, 9]]), n = pick([10, 12, 15]), k = Math.floor(n / p) + 1, sol = [p * k, (q - p) * k];
  return MAKEQ({ cat:"cs-part", key:"make2", q:`Make a green that is ${FR(p, q)} blue. Use <b>more than ${n} L</b> of blue. How much of each colour could you use?`, sig:[p, q, n].join(), why:() => `${FR(p, q)} blue means ${p} parts blue and ${q - p} parts yellow. One that works is ${sol[0]} L of blue and ${sol[1]} L of yellow, with ${k} L in every part.` }, [F(sol[0], { al:"Blue", unit:"L", w:"rtB" }), F(sol[1], { al:"Yellow", unit:"L", w:"rtB" })], "Blue @0@ and yellow @1@", X => { if(!eqR(X, [p, q - p])) return eqR(X, [p, q]) ? `${q} parts is the whole mix. How many parts are yellow?` : `Then blue is ${X.every(isInt) && X[0] + X[1] > 0 ? fr2(X[0], X[0] + X[1]) : "a different part"} of the mix.`; return X[0] > n ? true : { nudge:`That is the right green, but use more than ${n} L of blue.` }; }, sol);
}

/* ---------- always, sometimes, never ---------- */
const AS_CS = [
  ["Double both numbers in a ratio, and it is still the same ratio.", "a", "Doubling both keeps the ratio every time."], ["Two ratios that are the same have the same simplest form.", "a", "Every ratio has just one simplest form."], ["If there is less blue than yellow, then blue is less than half of the mix.", "a", "The rest is always more than the blue."],
  ["Swap the two numbers in a ratio, and it is still the same ratio.", "s", "Only when the two numbers are equal."], ["Add 1 to both numbers in a ratio, and it is still the same ratio.", "s", "Only when the two numbers are equal."], [`In a mix that is ${RT(2, 3)}, there are 5 L altogether.`, "s", "Only when every part is 1 L."], ["If the first number in a ratio is even, the ratio can be simplified.", "s", `You can simplify ${RT(4, 6)}, but not ${RT(4, 7)}.`],
  [`Blue is ${FR(2, 3)} of the yellow and ${FR(2, 3)} of the whole mix, both at once.`, "n", "The whole mix is always more than the yellow."], [`A ratio of ${RT(3, 5)} has a simpler form.`, "n", "Nothing except 1 goes into both 3 and 5, so it is in simplest form already."], [`Take 3 from both numbers of ${RT(6, 9)}, and it is still the same ratio.`, "n", `It is ${RT(3, 6)} then, which is ${RT(1, 2)}. The ratio ${RT(6, 9)} is ${RT(2, 3)}.`]
];
const csAsn = level => asnQ({ cat:"cs-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, AS_CS, 3);

/* ---------- somebody says something that isn’t right ---------- */
const csMis = misQ("cs-mis", {
  add:l => { const V = pick([[2, 3], [1, 4], [3, 5]]), W = V.map(v => v + 2), k = V.map(v => v * 2); return { q:`${RT(...W)} is the same as ${RT(...V)}, because I added 2 to each.`, L:[["Adding the same number to each changes the ratio"], ["The numbers should be the other way round", "The order is the same in both."], ["You can only add 1 to each", "Adding any number to each changes it, unless the two numbers are equal."], ["You should take 2 from each", "That changes the ratio too."]], w:`Multiply both numbers by the same number instead. Then ${RT(...k)} is the same as ${RT(...V)}, but ${RT(...W)} isn’t.` }; },
  whole:l => { const V = pick([[2, 3], [3, 4], [1, 3], [2, 5]]), B = sumR(V); return { q:`The ratio of blue to yellow is ${RT(...V)}, so ${FR(...V)} of the paint is blue.`, L:[[`${FR(...V)} compares blue with yellow, not with all of the paint`], ["The ratio is the wrong way round", "Blue comes first in the words and in the ratio."], [`It should be ${FR(V[1], V[0])}`, `Then there would be more blue than yellow.`], ["You can’t write a ratio as a fraction", "You can, if you say what it is a fraction of."]], w:`There are ${V[0]} + ${V[1]} = ${B} parts altogether, so ${FR(V[0], B)} of the paint is blue. Blue is ${FR(...V)} of the <b>yellow</b>.` }; },
  unit:l => { const z = pick([["50 cm", "2 m", 25, 1, "200 cm", [1, 4]], ["20 min", "1 h", 20, 1, "60 min", [1, 3]], ["500 g", "2 kg", 250, 1, "2000 g", [1, 4]]]); return { q:`The ratio of ${z[0]} to ${z[1]} is ${RT(z[2], z[3])}.`, L:[["The units aren’t the same"], ["It should be the other way round", "The order is right. Look at the units."], ["It isn’t in simplest form", `${RT(z[2], z[3])} can’t be simplified.`], ["You can’t compare them", "You can, once both have the same unit."]], w:`${z[1]} is ${z[4]}, so the ratio is ${RT(...z[5])}.` }; },
  more:l => { const [a, b] = pick([[4, 12], [5, 15], [3, 12], [2, 10]]), d = b - a, k = b / a; return { q:`Zoe scored ${b} and Mia scored ${a}. Zoe scored ${d} times as many.`, L:[[`${d} is how many more, not how many times`], ["They should have added", "Adding gives how many they scored together."], ["Mia scored more", `${b} is more than ${a}.`], [`It is ${k + 1} times as many`, `${k + 1} × ${a} is ${(k + 1) * a}.`]], w:`${b} ÷ ${a} = ${k}, so Zoe scored ${twN(k)} as many. She scored ${d} <b>more</b>.` }; },
  big:l => { const z = pick([[2, 5, 3, 10], [1, 2, 3, 8], [3, 4, 5, 8], [2, 3, 5, 9], [1, 3, 2, 9]]); return { q:`${mixD([z[0], z[1]])} is weaker than ${mixD([z[2], z[3]])}, because ${z[2]} is more than ${z[0]}.`, L:[["They forgot about the water"], [`${z[2]} isn’t more than ${z[0]}`, "It is. But there is more water with it too."], ["More cordial makes it weaker", "More cordial makes it stronger, if the water stays the same."], ["You can’t compare two drinks", "You can: make the water the same."]], w:`Make the water the same. Then ${RT(z[0], z[1])} is ${RT(z[0] * z[3] / z[1], z[3])}, and that has more cordial than ${RT(z[2], z[3])}.` }; },
  half:l => { const V = pick([[12, 18], [16, 24], [18, 30]]), h = hcfL(V); return { q:`${RT(...V)} in simplest form is ${RT(...V.map(v => v / 2))}, because I halved both.`, L:[["There is still a number that goes into both"], ["You can’t halve a ratio", "You can: dividing both by the same number keeps the ratio."], ["They should have taken 2 from each", "That changes the ratio."], ["Nothing goes into both numbers", `${V[0] / 2} and ${V[1] / 2}: try ${h / 2}.`]], w:`${RT(...V.map(v => v / 2))} is the same ratio, but ${h / 2} still goes into both. In simplest form it is ${RT(...simR(V))}.` }; },
  frac:l => ({ q:`<span class="nw">${FR(1, 2)} : ${FR(3, 4)}</span> is 1 : 3, because those are the top numbers.`, L:[["Halves and quarters aren’t the same size"], ["It should be 2 : 4", "Those are the bottom numbers."], ["You can’t have fractions in a ratio", "You can. Then change it to whole numbers."], ["It should be 3 : 1", "The order is right. Look at the size of the parts."]], w:`${FR(1, 2)} is ${FR(2, 4)}, so it is 2 quarters to 3 quarters, which is ${RT(2, 3)}.` })
}, { sweet:["more", "add"], mild:["add", "whole", "big"], medium:["whole", "unit", "half"], spicy:["frac", "unit", "whole"] });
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
