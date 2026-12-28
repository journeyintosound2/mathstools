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
ENG.cy = (function(HOOK){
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
     CAN YOU STACK THEM?: settings
     ===================================================================== */
  const STORE = "mmt.canYouStackThem.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Stack or line up?", 2:"What goes with 1?", 3:"Along, then across", 4:"New names for the marks" };
  const SET0 = { tab:1, lev:"mix", ctx:"all", mk:"lev", what:true, tem:false };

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


  /* =====================================================================
     THE QUESTIONS. Every amount in them is made up
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const nw = t => `<span class="nw">${t}</span>`, Q_ = t => `“${t}”`, plain0 = h => String(h).replace(/<[^>]+>/g, ""), low1 = z => z.charAt(0).toLowerCase() + z.slice(1);
  const cents = v => isInt(r6(v * 100)), okA = (v, u) => u === "$" ? cents(v) : cntR(u) ? isInt(v) : isInt(r6(v * 1000));

  /* ---------------- tab 1: a story, and pairs of amounts from it ----------------
     k: "r" the same unit · "c" the same kind of thing, but a different unit · "t" different kinds, so a rate. sum: what the two make together, if that means something. s: the simplest way to say the rate */
  const pR = (a, b, u, n, same, sum) => ({ k:"r", a:[a, u], b:[b, u], n, same, sum }), pT_ = (a, ua, b, ub, n, s) => ({ k:"t", a:[a, ua], b:[b, ub], n, s:s || [r6(a / b), 1] }), pC = (a, ua, b, ub, n, same) => ({ k:"c", a:[a, ua], b:[b, ub], n, same });
  const SPL = [[1, 2], [2, 1], [3, 1], [1, 3], [3, 2], [2, 3], [4, 1], [5, 1]];
  const T1 = {
    bus:{ t:"A bus trip", X:() => { const h = pick([2, 3, 4]), r = pick([60, 70, 75, 80]), D = h * r, S_ = SPL.filter(z => isInt(D / (z[0] + z[1]) / 5)), [p, q] = pick(S_); return [h, r, D * p / (p + q), D * q / (p + q), pick([15, 20, 30, 40])]; },
      g:([h, r, F, G_, s]) => ({ x:`A bus drives ${AH(h * r, "km")} in ${AH(h, "h")}. ${AH(F, "km")} is on the highway, and ${AH(G_, "km")} is on small roads. The bus also stops for ${AH(s, "min")}.`, P:[pT_(h * r, "km", h, "h", ["Distance", "Time"]), pR(F, G_, "km", ["Highway", "Small roads"], "distances in kilometres", A_(h * r, "km")), pC(s, "min", h, "h", ["Stopped", "Driving"], "times")] }) },
    muesli:{ t:"A big batch of muesli", X:() => { const [a, b] = pick([[3, 2], [4, 1], [4, 3], [5, 2], [3, 1], [6, 4], [4, 2]]); return [a, b, pick([2, 2.5, 3, 4]), pick([250, 500, 200, 400])]; },
      g:([a, b, c, d]) => ({ x:`Zoe mixes ${AH(a, "kg")} of oats with ${AH(b, "kg")} of nuts. The oats cost ${AH(r6(a * c), "$")}. Then she adds ${AH(d, "g")} of seeds.`, P:[pR(a, b, "kg", ["Oats", "Nuts"], "masses in kilograms", A_(a + b, "kg")), pT_(r6(a * c), "$", a, "kg", ["Cost", "Oats"]), pC(d, "g", b, "kg", ["Seeds", "Nuts"], "masses")] }) },
    zoo:{ t:"A trip to the zoo", X:() => pick([[48, 42, 2, 6], [54, 36, 2, 9], [60, 30, 2, 6], [50, 40, 2, 9], [75, 60, 3, 9], [81, 54, 3, 9], [80, 40, 3, 8], [72, 63, 3, 9], [40, 50, 2, 6], [30, 60, 2, 9]]).concat([pick([8, 10, 12, 15])]),
      g:([a, b, n, t, p]) => ({ x:`${AH(a, "girls")} and ${AH(b, "boys")} go to the zoo with ${AH(t, "teachers")}. The ${vs(a + b)} students fill ${AH(n, "buses")}, and their tickets cost ${AH((a + b) * p, "$")}.`, P:[Object.assign(pR(a, b, "students", ["Girls", "Boys"], "students", A_(a + b, "students")), { a:[a, "girls"], b:[b, "boys"] }), pT_(a + b, "students", n, "buses", ["Students", "Buses"]), pT_((a + b) * p, "$", a + b, "tickets", ["Cost", "Tickets"]), Object.assign(pR(a + b, t, "people", ["Students", "Teachers"], "people", A_(a + b + t, "people")), { a:[a + b, "students"], b:[t, "teachers"] })] }) },
    pond:{ t:"Filling a pond", X:() => { const m = pick([4, 5, 6, 8, 10]), r = pick([10, 12, 15]), L = m * r, k = pick([10, 15, 20, 30, 40].filter(k => k < L && gcd(k, L) >= 5)); return [L, m, k, pick([1, 2])]; },
      g:([L, m, k, h]) => ({ x:`A hose puts ${AH(L, "L")} of water into a pond in ${AH(m, "min")}. A bucket puts in another ${AH(k, "L")}. Cleaning the pond took ${AH(h, "h")}.`, P:[pR(L, k, "L", ["Hose", "Bucket"], "volumes in litres", A_(L + k, "L")), pT_(L, "L", m, "min", ["Water", "Time"]), pC(m, "min", h, "h", ["Filling", "Cleaning"], "times")] }) },
    paint:{ t:"Painting a room", X:() => { const [a, b] = pick([[1, 2], [2, 3], [1, 3], [1, 4], [2, 4], [3, 2], [2, 1]]); return [a, b, pick([10, 12, 15, 16]), pick([250, 500, 200])]; },
      g:([a, b, r, d]) => ({ x:`Leo mixes ${AH(a, "L")} of blue paint with ${AH(b, "L")} of white. The mix covers ${AH((a + b) * r, "m²")} of wall. He has ${AH(d, "mL")} of black left over.`, P:[pR(a, b, "L", ["Blue", "White"], "volumes in litres", A_(a + b, "L")), pT_((a + b) * r, "m²", a + b, "L", ["Area", "Paint"]), pC(d, "mL", a, "L", ["Black", "Blue"], "volumes")] }) },
    run:{ t:"Training for a fun run", X:() => { const [k, m] = pick([[6, 30], [4, 20], [5, 25], [6, 36], [8, 40], [4, 24], [5, 30], [10, 60]]); return [k, m, pick([1, 2, 3].filter(w => w < k)), pick([400, 500, 200])]; },
      g:([k, m, w, l]) => ({ x:`Ava runs ${AH(k, "km")} in ${AH(m, "min")}, and then walks ${AH(w, "km")}. One lap of the oval is ${AH(l, "m")}.`, P:[pR(k, w, "km", ["Run", "Walk"], "distances in kilometres", A_(k + w, "km")), pT_(k, "km", m, "min", ["Distance", "Time"], [1, m / k]), pC(l, "m", w, "km", ["One lap", "Walk"], "distances")] }) },
    fruit:{ t:"At the fruit stall", X:() => { const [a, b] = pick([[3, 2], [4, 2], [5, 2], [2, 3], [4, 3], [5, 3], [3, 1]]), p = pick([3, 4, 3.5, 2.5]), q = pick([4, 5, 4.5, 6].filter(q => q !== p)); return [a, r6(a * p), b, r6(b * q), pick([500, 250, 200, 400])]; },
      g:([a, p, b, q, g]) => ({ x:`Omar buys ${AH(a, "kg")} of apples for ${AH(p, "$")} and ${AH(b, "kg")} of pears for ${AH(q, "$")}. He also buys ${AH(g, "g")} of grapes.`, P:[pR(a, b, "kg", ["Apples", "Pears"], "masses in kilograms", A_(a + b, "kg")), pT_(p, "$", a, "kg", ["Cost", "Apples"]), pT_(q, "$", b, "kg", ["Cost", "Pears"]), pR(p, q, "$", ["Apples", "Pears"], "amounts of money in dollars", A_(r6(p + q), "$")), pC(g, "g", b, "kg", ["Grapes", "Pears"], "masses")] }) },
    net:{ t:"A netball season", X:() => { const [w, l] = pick([[9, 3], [8, 4], [6, 4], [10, 5], [7, 3], [9, 6], [12, 3], [8, 2]]), r = pick([30, 35, 40, 45]), n = w + l; return [w, l, n * r, n * r - n * pick([5, 10])]; },
      g:([w, l, f, a]) => ({ x:`A netball team wins ${AH(w, "games")} and loses ${AH(l, "games")}. In those ${AH(w + l, "games")} it scores ${AH(f, "goals")} and lets in ${AH(a, "goals")}.`, P:[pR(w, l, "games", ["Won", "Lost"], "games", A_(w + l, "games")), pT_(f, "goals", w + l, "games", ["Goals", "Games"]), pR(f, a, "goals", ["Scored", "Let in"], "goals", A_(f + a, "goals"))] }) },
    phone:{ t:"A new phone", X:() => { const s = pick([4, 5, 6, 8, 10]), r = pick([8, 12, 15, 20]), [p, v] = pick([[90, 30], [80, 20], [60, 40], [75, 25], [120, 40]]), [u, f] = pick([[40, 24], [48, 16], [32, 96], [80, 48], [96, 32]]); return [p, v, s * r, s, u, f]; },
      g:([p, v, M, s, u, f]) => ({ x:`A phone has ${AH(p, "photos")} and ${AH(v, "videos")} on it. ${AH(u, "GB")} of its storage is used and ${AH(f, "GB")} is free. It downloads ${AH(M, "MB")} in ${AH(s, "s")}.`, P:[Object.assign(pR(p, v, "files", ["Photos", "Videos"], "files", `${vs(p + v)} files`), { a:[p, "photos"], b:[v, "videos"] }), pT_(M, "MB", s, "s", ["Data", "Time"]), pR(u, f, "GB", ["Used", "Free"], "storage in gigabytes", A_(u + f, "GB"))] }) }
  };
  const MILD1 = ["zoo", "fruit", "net", "phone"], MED1 = ["bus", "muesli", "pond", "paint", "run", "fruit"];
  /* the tricky ones: pairs that look like one thing and are the other */
  const TR = [
    Object.assign(pR(1, 12, "m", ["Up", "Along"], "lengths in metres", null), { x:`A ramp goes up ${AH(1, "m")} for every ${AH(12, "m")} along.` }),
    Object.assign(pT_(8, "L", 100, "km", ["Petrol", "Distance"], [8, 100]), { x:`A car uses ${AH(8, "L")} of petrol for every ${AH(100, "km")}.` }),
    Object.assign(pC(50, "mL", 1, "L", ["Cleaner", "Water"], "volumes"), { x:`Mix ${AH(50, "mL")} of cleaner with ${AH(1, "L")} of water.` }),
    Object.assign(pT_(25, "g", 250, "mL", ["Sugar", "Drink"], [10, 100]), { x:`There is ${AH(25, "g")} of sugar in ${AH(250, "mL")} of a drink.`, dw:"Grams measure mass and millilitres measure volume." }),
    Object.assign(pR(20, 80, "g", ["Protein", "The rest"], "masses in grams", A_(100, "g")), { x:`In a bag of nuts there is ${AH(20, "g")} of protein and ${AH(80, "g")} of everything else.` }),
    Object.assign(pT_(3, "goals", 90, "min", ["Goals", "Time"], [1, 30]), { x:`A team scores ${AH(3, "goals")} in ${AH(90, "min")}.` }),
    Object.assign(pR(1, 25, "people", ["Teachers", "Students"], "people", A_(26, "people")), { a:[1, "teachers"], b:[25, "students"], x:`There is ${AH(1, "teachers")} for every ${AH(25, "students")}.` }),
    Object.assign(pT_(450, "people", 3, "km²", ["People", "Area"]), { x:`${AH(450, "people")} live in ${AH(3, "km²")} of a town.` }),
    Object.assign(pC(45, "min", 3, "h", ["Ads", "Shows"], "times"), { x:`One night a TV channel has ${AH(45, "min")} of ads and ${AH(3, "h")} of shows.` }),
    Object.assign(pR(6, 24, "days", ["Rainy", "Dry"], "days", A_(30, "days")), { x:`In June it rains on ${AH(6, "days")}. The other ${AH(24, "days")} are dry.` }),
    Object.assign(pT_(84, "mm", 6, "days", ["Rain", "Time"]), { x:`${AH(84, "mm")} of rain falls in ${AH(6, "days")}.`, dw:"Millimetres measure how deep the rain is. Days measure time." }),
    Object.assign(pC(40, "cm", 2, "m", ["Plant", "Fence"], "lengths"), { x:`A plant is ${AH(40, "cm")} tall. The fence behind it is ${AH(2, "m")} tall.` })
  ];
  /* one amount and three others: r makes a ratio with it, t makes the rate that is asked for, x makes some other rate */
  const MT = [
    { b:[45, "min"], r:[3, "h"], t:[30, "km"], x:[12, "$"], q:"Which one tells you <b>how fast</b> something goes?", kind:"times", n:["Bike", "Movie"], m:["Distance", "Time"], w:[`The ${AH(3, "h")} is a movie.`, `The ${AH(30, "km")} is how far the bike goes.`, `The ${AH(12, "$")} is what it costs to borrow the bike for that long.`], s:`Sam rides a bike for ${AH(45, "min")}.`, one:[2, 3] },
    { b:[500, "g"], r:[2, "kg"], t:[6, "$"], x:[10, "min"], q:"Which one tells you <b>the price</b>?", kind:"masses", n:["Cheese", "Pasta"], m:["Cost", "Cheese"], s:`Ella buys ${AH(500, "g")} of cheese.`, w:[`The ${AH(2, "kg")} is pasta.`, `The ${AH(6, "$")} is what the cheese costs.`, `The ${AH(10, "min")} is how long she waits in line.`], one:[1.2, 100] },
    { b:[200, "m"], r:[1, "km"], t:[40, "s"], x:[8, "$"], q:"Which one tells you <b>how fast</b> someone goes?", kind:"distances", n:["Race", "Warm-up"], m:["Distance", "Time"], s:`Max runs a ${AH(200, "m")} race.`, w:[`The ${AH(1, "km")} is his warm-up.`, `The ${AH(40, "s")} is his time.`, `The ${AH(8, "$")} is what it costs to enter.`], one:[5, 1], top:1 },
    { b:[750, "mL"], r:[3, "L"], t:[5, "s"], x:[4, "$"], q:"Which one tells you <b>how fast</b> the water comes out?", kind:"volumes", n:["Bottle", "Bucket"], m:["Water", "Time"], s:`Ruby fills a ${AH(750, "mL")} bottle at a tap.`, w:[`The ${AH(3, "L")} is a bucket she fills next.`, `The ${AH(5, "s")} is how long the bottle takes.`, `The ${AH(4, "$")} is what the bottle cost.`], one:[150, 1], top:1 },
    { b:[40, "cm"], r:[2, "m"], t:[8, "weeks"], x:[5, "$"], q:"Which one tells you <b>how fast</b> the plant grows?", kind:"lengths", n:["Plant", "Fence"], m:["Growth", "Time"], s:`A plant grows ${AH(40, "cm")}.`, w:[`The ${AH(2, "m")} is the height of the fence.`, `The ${AH(8, "weeks")} is how long it takes to grow that much.`, `The ${AH(5, "$")} is what the plant cost.`], one:[5, 1], top:1 },
    { b:[90, "s"], r:[3, "min"], t:[18, "L"], x:[60, "MB"], q:"Which one tells you <b>how fast</b> the water comes out?", kind:"times", n:["Bucket", "Song"], m:["Water", "Time"], s:`A bucket takes ${AH(90, "s")} to fill.`, w:[`The ${AH(3, "min")} is a song on the radio.`, `The ${AH(18, "L")} is how much the bucket holds.`, `The ${AH(60, "MB")} is what a phone downloads in that time.`], one:[1, 5] }
  ];
  const KIND = { t:"time", l:"length", m:"mass", v:"volume", $:"money" }, kindU = u => UN[u] ? UN[u][0] : cntR(u) ? "n" : u;

  /* ---------------- tab 2: what goes with 1? ---------------- */
  const ONE2 = { sweet:["car", "tap", "tick", "print", "type", "bus", "paint", "pay"], mild:["apple", "juice", "rope", "pay", "run", "down", "heart", "bike", "paint", "car"] };
  const TWO = { apple:[[10, 4], [5, 2], [12, 3], [8, 5], [16, 4], [15, 6], [20, 5], [10, 8]], juice:[[5, 4], [10, 4], [8, 5], [6, 3], [12, 3]], rope:[[5, 2], [10, 4], [8, 2], [6, 3], [20, 4], [12, 6]], jog:[[6, 30], [4, 20], [3, 12], [6, 24], [5, 20], [10, 50], [8, 40], [2, 8]], jug:[[5, 20], [10, 40], [6, 30], [8, 40], [4, 16], [12, 60], [3, 12]] };
  const HF = [["car", [60, 70, 80, 90, 100], [1.5, 2.5, .5]], ["pay", [18, 20, 24, 26], [1.5, 2.5, 3.5]], ["apple", [3, 4, 5, 6], [.5, 1.5, 2.5]], ["juice", [2, 3, 4], [.5, 1.5, 2.5]], ["rope", [2, 3, 4], [1.5, 2.5, 3.5]], ["tap", [8, 10, 12, 14], [.5, 1.5, 2.5]], ["paint", [12, 14, 16], [.5, 1.5, 2.5]], ["type", [40, 50, 60], [1.5, 2.5, .5]]], HS = [["apple", [4, 6, 8], [.75, 1.25, 1.75, .25]], ["juice", [2, 4, 6], [.75, 1.25, 1.75]], ["rope", [2, 4, 6], [.75, 1.25, 2.25]], ["paint", [12, 16], [.75, 1.25, 1.75]], ["car", [60, 80, 100], [.75, 1.25, 1.75]]];
  const spOK = c => S.set.ctx !== "speed" || RC[c].what === "speed" && c !== "down";
  function mk2(l){
    const cs = L => { const a = L.filter(spOK); return a.length ? a : ["car", "bike", "run"]; };
    if(l === "sweet" || l === "mild") return until(() => { const c = pick(cs(ONE2[l])), r = pick(RC[c].r), b = pick(RC[c].B.filter(b => l !== "sweet" || b <= 4)); return { kind:"one", c, a:r6(r * b), b }; }, q => okA(q.a, RC[q.c].a) && (l !== "sweet" || isInt(q.a)) && q.b > 1, { kind:"one", c:"car", a:240, b:3 });
    const half = L => until(() => { const z = pick(L.filter(z => spOK(z[0]))), r = pick(z[1]), b = pick(z[2]); return { kind:"half", c:z[0], a:r6(r * b), b }; }, q => okA(q.a, RC[q.c].a) && (RC[q.c].a === "$" || isInt(q.a)), { kind:"half", c:"car", a:120, b:1.5 });
    const two = () => { const c = pick(cs(Object.keys(TWO)).filter(c => TWO[c])) || "jog", [a, b] = pick(TWO[c]); return { kind:"two", c, a, b, z:rnd(0, 1) }; };
    return Math.random() < (l === "med" ? .5 : .6) ? two() : half(l === "med" ? HF : HS);
  }

  /* ---------------- tab 3: along, then across ---------------- */
  const ST3 = [[4, 6], [4, 10], [6, 9], [6, 10], [4, 14], [6, 15], [8, 12], [10, 15], [9, 12], [6, 4], [9, 6], [10, 4], [3, 5], [2, 5], [3, 4], [5, 4], [2, 7]];
  const ALG = [["roll", 4, 6, 3], ["roll", 5, 6, 2], ["roll", 4, 6, 4], ["apple", 10, 3, 4], ["apple", 8, 3, 3], ["juice", 5, 3, 3], ["juice", 7, 3, 2], ["type", 100, 3, 3], ["paint", 40, 3, 4], ["tap", 20, 3, 5], ["car", 200, 3, 3]], ACR = [["pay", 22, 4, 7], ["pay", 25, 3, 7], ["apple", 3, 4, 7], ["apple", 4, 3, 8], ["tap", 9, 4, 7], ["tap", 12, 3, 5], ["tick", 12, 5, 8], ["tick", 11, 4, 9], ["type", 40, 3, 5], ["juice", 2, 3, 8], ["juice", 3, 4, 9], ["print", 15, 4, 9], ["car", 80, 3, 5], ["car", 90, 2, 5], ["run", 6, 5, 12], ["bike", 15, 2, 5]];
  const ODD = [["apple", 3, [2, 3, 5, 6]], ["tick", 12, [2, 3, 4, 6]], ["tap", 8, [2, 3, 5, 6]], ["juice", 2.5, [2, 4, 6, 8]], ["pay", 20, [2, 3, 4, 5]], ["paint", 12, [1, 2, 4, 5]], ["rope", 1.5, [2, 4, 6, 8]], ["car", 80, [1, 2, 3, 5]], ["run", 5, [4, 6, 8, 10]], ["print", 15, [2, 3, 4, 6]], ["bike", 15, [1, 2, 3, 4]]];
  function mk3(l){
    const cs = L => { const a = L.filter(spOK); return a.length ? a : ["car", "bike", "run"]; };
    if(l === "sweet" || l === "mild") return until(() => { const sw = l === "sweet", c = pick(cs(sw ? ["tick", "tap", "print", "car", "type", "paint", "bus"] : ["apple", "juice", "rope", "run", "down", "heart", "pay", "bike"])), r = pick(RC[c].r), b = pick(sw ? [2, 3, 4] : [2, 3, 4, 5]), m = pick([2, 3, 4, 5]); return { kind:"along", c, a:r6(r * b), b, m, f:sw ? 0 : rnd(0, 1) }; }, q => okA(q.a, RC[q.c].a) && okA(r6(q.a * q.m), RC[q.c].a) && q.b * q.m <= (cntR(RC[q.c].b) ? 20 : 15) && !(RC[q.c].b === "h" && q.b * q.m > (q.c === "pay" ? 15 : 8)) && q.a / q.b !== q.m, { kind:"along", c:"car", a:160, b:2, m:3, f:0 });
    if(l === "med") return until(() => { const c = pick(cs(["apple", "juice", "tap", "type", "paint", "tick", "rope", "print", "car", "bike"])), [b, t] = pick(ST3), r = pick(RC[c].r); return { kind:"stone", c, a:r6(r * b), b, t, f:Math.random() < .3 ? 1 : 0 }; }, q => okA(q.a, RC[q.c].a) && okA(r6(q.a / q.b * q.t), RC[q.c].a) && okA(r6(q.a / q.b * gcd(q.b, q.t)), RC[q.c].a) && !(RC[q.c].b === "h" && Math.max(q.b, q.t) > 8), { kind:"stone", c:"apple", a:12, b:4, t:6, f:0 });
    if(Math.random() < .4){ const z = pick(ODD.filter(z => spOK(z[0]))), j = rnd(1, 3), r = z[1], d = (r < 3 ? pick([1, -1]) : r < 10 ? pick([1, 2, -2]) : r < 30 ? pick([4, -4, 5]) : pick([20, -20, 10])); return { kind:"odd", c:z[0], r, B:z[2].slice(), j, d }; }
    return Math.random() < .5 ? (z => ({ kind:"pick", c:z[0], a:z[1], b:z[2], t:z[2] * z[3], w:0 }))(pick(ALG.filter(z => spOK(z[0])))) : (z => ({ kind:"pick", c:z[0], a:r6(z[1] * z[2]), b:z[2], t:z[3], w:1 }))(pick(ACR.filter(z => spOK(z[0]))));
  }

  /* ---------------- tab 4: new names for the marks: r ua for each 1 ub, to va for each 1 vb ---------------- */
  const N4 = {
    sweet:[["tap", [2, 3, 4, 5, 6, 8], "L", "min", "mL", "min"], ["run", [4, 5, 6, 7], "m", "s", "cm", "s"], ["bike", [12, 15, 18, 20], "km", "h", "m", "h"], ["apple", [3, 4, 4.5, 5.5, 3.5], "$", "kg", "c", "kg"], ["car", [60, 80, 90, 100], "km", "h", "m", "h"]],
    mild:[["tap", [6, 8, 10, 12, 15], "L", "min", "L", "h"], ["print", [15, 20, 25, 30], "pages", "min", "pages", "h"], ["heart", [60, 70, 72, 75, 80], "beats", "min", "beats", "h"], ["down", [5, 8, 12, 15], "MB", "s", "MB", "min"], ["run", [4, 5, 6, 7, 8], "m", "s", "m", "min"], ["car", [60, 90, 75, 105], "km", "h", "km", "min"], ["train", [120, 150], "km", "h", "km", "min"], ["type", [1800, 2400, 3000], "words", "h", "words", "min"], ["pay", [18, 24, 30, 21], "$", "h", "$", "min"]],
    med:[["car", [72, 54, 90, 108], "km", "h", "m", "s"], ["train", [108, 126, 144], "km", "h", "m", "s"], ["bike", [18, 36, 27], "km", "h", "m", "s"], ["tap", [3, 6, 9, 12, 15, 18], "L", "min", "mL", "s"], ["car", [60, 90, 75, 84], "km", "h", "m", "min"]],
    spicy:[["run", [5, 10, 7.5, 2.5], "m", "s", "km", "h"], ["car", [15, 20, 25, 30], "m", "s", "km", "h"], ["train", [30, 35, 40], "m", "s", "km", "h"], ["tap", [50, 100, 150, 200, 250, 25], "mL", "s", "L", "min"], ["pay", [30, 35, 40, 45, 50], "c", "min", "$", "h"]]
  };
  const SPD = z => z[2] === "km" || z[2] === "m" && z[3] === "s";
  function mk4(l){ const L = N4[l].filter(z => S.set.ctx !== "speed" || SPD(z)), z = pick(L); return { kind:"nm", c:z[0], r:pick(z[1]), ua:z[2], ub:z[3], va:z[4], vb:z[5] }; }

  /* ---------------- tab 1 again ---------------- */
  function mk1(l){
    const few = V => Math.max(...V) <= 25 && (Math.min(...V) === 1 || Math.max(...V) <= 15);   // few enough boxes to see
    const sto = (st, want) => until(() => sto1(st, want), q => { const P = T1[q.st].g(q.x).P; return q.L.every(i => i != null && (P[i].k === "t" || few(ratioOf(P[i]).V))); }, JSON.parse(JSON.stringify(FIRST[1][want === 2 ? "sweet" : want === "c" ? "med" : "mild"]))), sto1 = (st, want) => { const x = T1[st].X(), P = T1[st].g(x).P, by = k => shuffle(P.map((p, i) => i).filter(i => P[i].k === k)), r = by("r"), t = by("t"), c = by("c"); let L; if(want === 2) L = [r[0], t[0]]; else if(want === "c") L = [r[0], t[0], c[0]]; else { const o = shuffle(r.slice(1).concat(t.slice(1))); L = [r[0], t[0], o[0]]; } return { kind:"sort", st, x, L:shuffle(L) }; };
    if(l === "sweet") return sto(pick(Object.keys(T1)), 2); if(l === "mild") return sto(pick(MILD1), 3); if(l === "med") return sto(pick(MED1), "c");
    if(Math.random() < .4) return { kind:"mate", i:rnd(0, MT.length - 1), o:rnd(0, 5) };
    return until(() => ({ kind:"sort", st:"tr", x:[], L:shuffle(TR.map((_, i) => i)).slice(0, 3) }), q => { const K = q.L.map(i => TR[i].k); return K.includes("t") && K.some(k => k !== "t"); }, { kind:"sort", st:"tr", x:[], L:[0, 3, 2] });
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"sort", st:"bus", x:[3, 80, 160, 80, 30], L:[1, 0] }, mild:{ kind:"sort", st:"zoo", x:[48, 42, 2, 6, 12], L:[0, 1, 3] }, med:{ kind:"sort", st:"bus", x:[3, 80, 160, 80, 30], L:[1, 0, 2] }, spicy:{ kind:"sort", st:"tr", x:[], L:[3, 0, 2] } },
    2:{ sweet:{ kind:"one", c:"car", a:240, b:3 }, mild:{ kind:"one", c:"apple", a:10, b:4 }, med:{ kind:"two", c:"jog", a:6, b:30, z:0 }, spicy:{ kind:"two", c:"apple", a:10, b:4, z:0 } },
    3:{ sweet:{ kind:"along", c:"tick", a:24, b:2, m:4, f:0 }, mild:{ kind:"along", c:"apple", a:10, b:4, m:3, f:0 }, med:{ kind:"stone", c:"apple", a:14, b:4, t:6, f:0 }, spicy:{ kind:"pick", c:"pay", a:88, b:4, t:7, w:1 } },
    4:{ sweet:{ kind:"nm", c:"tap", r:3, ua:"L", ub:"min", va:"mL", vb:"min" }, mild:{ kind:"nm", c:"run", r:5, ua:"m", ub:"s", va:"m", vb:"min" }, med:{ kind:"nm", c:"car", r:72, ua:"km", ub:"h", va:"m", vb:"s" }, spicy:{ kind:"nm", c:"car", r:20, ua:"m", ub:"s", va:"km", vb:"h" } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const mk = [mk1, mk2, mk3, mk4][t - 1]; let q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : mk(l);
    if(i === 0 && t > 1 && S.set.ctx === "speed" && (q.kind === "nm" ? !SPD([q.c, 0, q.ua, q.ub]) : !spOK(q.c))) q = mk(l); return Object.assign({ tab:t, l }, q);
  }
  const kSig = q => q.kind + (q.c || "") + (q.st || "") + (q.i == null ? "" : q.i) + (q.va || "") + (q.vb || "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(kSig(q) !== lastK) break; } lastK = kSig(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.st, q.x, q.L, q.i, q.o, q.c, q.a, q.b, q.z, q.m, q.f, q.t, q.w, q.r, q.B, q.j, q.d, q.ua, q.ub, q.va, q.vb, q.w0]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-RAT-C-01", "Solves problems involving ratios and rates, and analyses distance–time graphs", false];

  /* ---------------- what follows from the question ---------------- */
  /* a pair of the same kind: both in the smaller unit, and the simplest ratio */
  function ratioOf(p){ const s = p.k === "c" ? sameU(p.a[0], p.a[1], p.b[0], p.b[1]) : { a:p.a[0], b:p.b[0], u:p.a[1] }, V = simR([Math.round(s.a * 100), Math.round(s.b * 100)]), z = r6(s.a / V[0]); return { V, z, u:p.k === "r" && p.a[1] !== p.b[1] ? p.same : s.u, s }; }
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "sort"){
      let G_; if(q.st === "tr") G_ = { t:"Three pairs", x:"", P:TR }; else if(q.st === "own"){ const [a, ua, b, ub, nm] = q.x, same = ua === ub, kd = !same && UN[ua] && UN[ub] && UN[ua][0] === UN[ub][0]; const p = same || nm ? pR(a, b, ua, ["First", "Second"], nm || (cntR(ua) ? ua : `in ${unW(ua, 2)}`), null) : kd ? pC(a, ua, b, ub, ["First", "Second"], { t:"times", l:"lengths", m:"masses", v:"volumes", $:"amounts of money" }[UN[ua][0]]) : pT_(a, ua, b, ub, ["Top", "Bottom"], [a, b]); if(same || nm){ p.a = [a, ua]; p.b = [b, ub]; } G_ = { t:"Your own", x:"", P:[p] }; }
      else { G_ = T1[q.st].g(q.x); G_.t = T1[q.st].t; }
      R.t = G_.t; R.x = G_.x; R.P = q.L.map(i => { const p = Object.assign({}, G_.P[i]); p.own = q.st === "own"; if(p.k !== "t") p.R = ratioOf(p); return p; }); return R;
    }
    if(K === "mate"){ const m = R.m = MT[q.i], s = sameU(m.b[0], m.b[1], m.r[0], m.r[1]), top = !!m.top, up = m.one && m.m; R.t = "Pick a partner"; const p = pC(m.b[0], m.b[1], m.r[0], m.r[1], m.n, m.kind); p.R = ratioOf(p); const t = top ? pT_(m.b[0], m.b[1], m.t[0], m.t[1], m.m, m.one) : pT_(m.t[0], m.t[1], m.b[0], m.b[1], m.m, m.one); R.P = [p, t]; return R; }
    const C = R.C = RC[q.c]; if(q.c === "own" && q.w0){ C.a = q.w0[0]; C.b = q.w0[1]; C.n = q.w0.map(u => ({ $:"Cost", t:"Time", l:"Length", m:"Mass", v:"Volume" })[UN[u] ? UN[u][0] : ""] || cap(u)); }
    if(K === "nm"){
      R.ua = q.ua; R.ub = q.ub; R.va = q.va; R.vb = q.vb; const kb = UN[q.ub] && UN[q.vb] ? UN[q.ub][1] / UN[q.vb][1] : 1; R.sh = kb > 1; R.lo = kb < 1; R.k = kb >= 1 ? kb : Math.round(1 / kb); R.n60 = R.k === 1 ? 0 : R.k === 60 ? 1 : 2;
      R.A = r6(renIf(q.r, q.ua, q.va)); R.a2 = q.ua !== q.va; R.big = R.sh ? q.ub : q.vb; R.sml = R.sh ? q.vb : q.ub; R.ans = R.sh ? r6(R.A / R.k) : R.lo ? r6(R.A * R.k) : R.A;
      /* every place the pair is seen: how many of the small bottom unit, and the top amount in both names */
      R.names = q.ua === "$" || q.ua === "c" ? ["Cost", ""] : null; return R;
    }
    R.u = C.a; R.w = C.b; R.r = K === "odd" ? q.r : q.a / q.b; R.n = C.n; R.a = q.a; R.b = q.b;
    if(K === "half"){ const d = isInt(r6(q.b * 2)) ? 2 : 4; R.d = d; R.m = Math.round(q.b * d); R.st = r6(1 / d); R.sa = r6(q.a / R.m); }
    if(K === "two"){ R.o = smU(r6(1 / R.r), C.b); R.o1 = r6(1 / R.r); R.s = smU(R.r, C.a); }
    if(K === "along"){ R.t = r6(q.b * q.m); R.ta = r6(q.a * q.m); }
    if(K === "stone"){ const g = gcd(q.b, q.t); R.g = g; R.sa = r6(q.a / q.b * g); R.m = q.b / g; R.k = q.t / g; R.t = q.t; R.ta = r6(R.r * q.t); }
    if(K === "pick"){ R.t = q.t; R.ta = r6(q.a * q.t / q.b); R.m = r6(q.t / q.b); }
    if(K === "odd"){ R.T = q.B.map((b, i) => [r6(q.r * b + (i === q.j ? q.d : 0)), b]); R.rs = R.T.map(z => r6(z[0] / z[1])); }
    return R;
  }
  const renIf = (v, a, b) => a === b ? v : renU(v, a, b);

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["how", "ans", "ans2", "s1", "s2", "acr", "na", "nb", "sto", "way", "fix", "t36", "odd", "chk"];
  const STEPS = { sort:stepsSort, mate:stepsMate, one:stepsOne, half:stepsHalf, two:stepsTwo, along:stepsAlong, stone:stepsStone, pick:stepsPick, odd:stepsOdd, nm:stepsNm };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const easyL = q => q.l === "sweet" || q.l === "mild", marks = () => S.set.mk === "all" || S.set.mk !== "none" && easyL(S.q);
  const gateW = (L, id) => L.map(x => Object.assign(x, { gate:id }));

  /* ---------------- tab 1: does one box fit both? ---------------- */
  const forE = p => { const [a, b] = p.s, u = p.b[1]; return b === 1 && !p.own ? `${AH(a, p.a[1])} for each ${unW(u, 1)}` : `${AH(a, p.a[1])} for each ${AH(b, u)}`; };
  const diffK = p => p.dw || (cntR(p.a[1]) && cntR(p.b[1]) && p.own ? `There is no one name here for both ${p.a[1]} and ${p.b[1]}.` : "") || `${cap(unW(p.a[1], 2))} and ${unW(p.b[1], 2)} measure different things.`, two_ = p => `${AH(...p.a)} and ${AH(...p.b)}`;
  function putAsk(p, first){
    const right = p.k === "t" ? "line" : "stack", u1 = AH(1, p.a[1]), u2 = AH(1, p.b[1]);
    return { q:first, ms:700, keep:true, ok:right, opts:[["stack", "They stack"], ["line", "They line up"]], why:
      p.k === "t" ? { line:Yes(`${low1(diffK(p))} No box fits both.`), stack:`One box would have to be ${u1} and ${u2} at the same time. Try again.` }
      : p.k === "r" ? { stack:Yes(`both are ${p.same}. One box fits both.`), line:`You could line them up. But both are ${p.same}, so one box fits both. Try again.` }
      : { stack:Yes(`both are ${p.same}. Change one of the units, and one box fits both.`), line:`The units look different, but both are ${p.same}. You can change one of them. Try again.` } };
  }
  function pcSay(p){
    if(p.k === "t") return `You can’t add ${AH(...p.a)} and ${AH(...p.b)}. Each side of the line keeps its own unit.<br><b>${forE(p)}</b>`;
    const { V, z, u, s } = p.R, r = nw(`${vs(s.a, 3)} : ${vs(s.b, 3)}`), sim = near0(s.a, V[0]) ? `<b>${RT(...V)}</b>` : `<b>${r} = ${RT(...V)}</b>`;
    if(p.k === "c"){ const big = UN[p.a[1]][1] > UN[p.b[1]][1] ? 0 : 1, w = big ? p.b : p.a, sm = big ? s.b : s.a; return `${AH(...w)} is ${AH(sm, u)}.<br>Now one box fits both: ${sim}, with no units.`; }
    return `One box fits both: ${sim}, with no units.${p.sum ? `<br>Together they make ${nw(p.sum)}.` : ""}`;
  }
  /* what has been sorted so far, in two lists */
  const listW = (R, ids) => ({ tab:true, h:() => { const L = [[], []]; R.P.forEach((p, i) => { if(!doneS(ids[i]) && !(S.step > IDX[ids[i]])) return; L[p.k === "t" ? 1 : 0].push(p.k === "t" ? forE(p) : `${two_(p)}<br>${RT(...p.R.V)}`); }); const c = (h, a) => `<div><b>${h}</b>${a.map(x => `<span>${x}</span>`).join("") || "<span>…</span>"}</div>`; return `<div class="two2">${c("Ratio: one box fits both", L[0])}${c("Rate: two units", L[1])}</div>`; } });
  function stepsSort(add, q, R, set){
    const n = R.P.length, own = q.st === "own", nth = ["First pair", "Second pair", "Third pair"];
    R.P.forEach((p, i) => {
      add("pt" + i, n > 1 ? nth[i] : "Does it stack?", "Drag the card to one side.", { si:i, hands:true, put:p.k === "t" ? "line" : "stack", dur:900, ask:putAsk(p, `${p.x ? `${p.x}<br>` : ""}${two_(p)}: does one box fit both?`), w:i ? [] : [listW(R, R.P.map((_, j) => "pc" + j))] });
      add("pc" + i, p.k === "t" ? "A rate" : "A ratio", p.k === "t" ? "The zeros go together." : p.k === "c" ? "The same unit first, then the boxes." : "Every box is the same size.", { si:i, dur:p.k === "c" ? 1900 : 1300, say:pcSay(p) });
    });
    const r = R.P.find(p => p.k !== "t"), t = R.P.find(p => p.k === "t");
    if(set.what && r && t && !own){ const num = t.s[1] === 1 ? vs(t.s[0], 2) : `${vs(t.s[0], 2)} for each ${vs(t.s[1])}`; add("drop", "Leave out the units", "Try it with the units covered up.", { ask:askD("Mia forgets to write the units. Which one still makes sense?", [[RT(...r.R.V), Yes(`${vs(r.R.V[0])} ${r.R.V[0] === 1 ? "box" : "boxes"} for every ${vs(r.R.V[1])}, whatever the box is.`)], [num, `${num} what? A rate needs both of its units.`], ["Neither of them", `${RT(...r.R.V)} does. It compares boxes of the same size.`]]) }); }
    if(!own) add("dif", "How can you tell?", `Think about ${n > 2 ? "all three pairs" : "both pairs"}.`, { ask:askD("How can you tell if two amounts will stack?", [["They can both be written in the same unit", Yes("two amounts that can have the same unit make a <b>ratio</b>. If they can’t, they make a <b>rate</b>.")], [q.st === "tr" ? "Both are in the same sentence" : "They come from the same story", q.st === "tr" ? "All of these pairs were. Some of them didn’t stack." : "All of these pairs came from one story. Some of them didn’t stack."], ["They are about the same size", r && t ? `Size doesn’t matter. ${two_(r)} stack, and ${two_(t)} don’t.` : "Size doesn’t matter."]]) });
    add("live", "Explore", "Choose any two amounts.", liveD());
  }
  function stepsMate(add, q, R, set){
    const m = R.m, B = AH(...m.b), [p, t] = R.P;
    add("mr", "Make a ratio", "Which one could use the same box?", { ask:askD(`${m.s} Which one makes a <b>ratio</b> with the ${B}?`, [[AH(...m.r), Yes(`both are ${m.kind}. They can be written in the same unit.`)], [AH(...m.t), `${two_(t)} measure different things, so that is a rate.`], [AH(...m.x), `${AH(...m.b)} and ${AH(...m.x)} measure different things, so that is a rate.`]]), w:[listW(R, ["p0", "p1"])] });
    add("p0", "A ratio", "The same unit first, then the boxes.", { si:0, dur:1900, say:pcSay(p) });
    add("mt", "Now make a rate", "Two different kinds of amount.", { ask:askD(m.q, [[AH(...m.t), Yes(`${two_(t)} go together. ${m.w[1]}`)], [AH(...m.r), `That made a ratio: both are ${m.kind}.`], [AH(...m.x), "That makes a rate too, but not this one."]]) });
    add("p1", "A rate", "The zeros go together.", { si:1, dur:1300, say:pcSay(t) });
    add("dec", "What decides it?", `The ${plain0(B)} was in both of them.`, { ask:askD(`The ${B} was in a ratio, and then in a rate. What decides which one it is?`, [["The amount it is paired with", Yes("it takes two amounts to make a ratio or a rate.")], [`Its unit, ${unW(m.b[1], 2)}`, `The unit was ${unW(m.b[1], 2)} both times.`], ["How big it is", "It was the same size both times."]]) });
    add("live", "Explore", "Choose any two amounts.", liveD());
  }

  /* ---------------- pairs of amounts on one line ---------------- */
  const fA = R => v => AH(v, R.u), fB = R => v => AH(v, R.w);
  /* the ratio table in the working: a column arrives with its step, with a “?” until it has been answered. C = [[id, top, bottom, words over it, which one is asked for (0 or 1)], …] */
  const hdN = R => [0, 1].map(i => { const u = i ? R.w : R.u; return `${R.n[i]}${cntR(u) ? "" : ` (${u})`}`; });
  const tabW = (R, C) => ({ tab:true, h:() => tabR(hdN(R), C.filter(c => c[0] === "" || IDX[c[0]] != null && S.step >= IDX[c[0]]).map(c => { const t = c[0] === "" || told(c[0]), f = c[4] || 0; return [f === 0 && !t ? null : vs(c[1], 4), f === 1 && !t ? null : vs(c[2], 4), c[3] && (c[0] === "" || t) ? c[3] : "", c[5] && t]; })) });
  const partOf = n => n === 2 ? "half" : n === 3 ? "a third" : n === 4 ? "a quarter" : n === 5 ? "a fifth" : FR(1, vs(n));
  function slideStep(add, id, t, R, from, to, unit, of, o){
    const T = `<b>${AH(to[1], to[2])}</b>`; add(id, t, marks() ? "Drag the middle of the pair." : "Drag the middle of the pair. How far back does it go?", Object.assign({ hands:true, slide:{ from, to:to[0], line:to[3] || 0 }, dur:700, ask:{ q:`Slide the pair back to ${T}.`, keep:true, ms:700, ok:"go", opts:[["go", "Slide it for me"]], why:{ go:Yes(`${AH(to[1], to[2])} is ${of === 2 ? "halfway" : `${partOf(of)} of the way`} from 0 to ${unit}.`), lo:`That is less than ${AH(to[1], to[2])}. Slide it further from 0.`, hi:`That is more than ${AH(to[1], to[2])}. Slide it closer to 0.` } } }, o || {}));
  }
  /* what goes with 1? */
  function ansOne(q1, right, why, v, u, L){ return Object.assign(askV(q1, [right, Yes(why)], v, L.filter(z => z && okA(z[2], u) && z[2] > 0), { u }), { ms:1600 }); }
  function writeStep(add, id, r, a, b, o){
    const rev = cntR(b) || cntR(a) ? `${A_(r, b)} per\u00a0${a === "$" ? "dollar" : sgU(a)}` : a === "$" ? `${A_(r, b)}/$` : `${vs(r, 4)}\u00a0${b}/${a}`, bare = AH(r, a);
    add(id, "Write the rate", "“Per” means for each one.", Object.assign({ ask:askD("How do you write it?", [[rS(r, a, b), Yes(`${rP(r, a, b)} means ${AH(r, a)} for each ${AH(1, b)}.`)], [nw(rev), `That says ${AH(r, b)} for ${AH(1, a)}.`], [bare, `For how ${cntR(b) ? "many " + b : "much " + ({ h:"time", min:"time", s:"time", weeks:"time" }[b] || "of it")}? A rate needs both units.`]]), w:[LINE(`Unit rate: ${rS(r, a, b)}`, { gate:id })] }, o || {}));
  }
  const lineSay = (R, a, b) => `${AH(a, R.u)} goes with ${AH(b, R.w)}.`;
  function stepsOne(add, q, R, set){
    const A = fA(R), B = fB(R), { a, b, r } = R, d = b - 1;
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:lineSay(R, a, b), w:[tabW(R, [["", a, b], ["ans", r, 1, `÷ ${b}`]])] });
    slideStep(add, "sl", "Back to 1", R, b, [1, 1, R.w], B(b), b);
    add("how", "Above and below together", `${plain0(B(b))} became ${plain0(B(1))}.`, { ask:askD(`${B(b)} ÷ ${b} = ${B(1)}. What happens to ${A(a)}?`, [[`It is ÷ ${b} too`, Yes("the same ÷ above and below keeps the pair together.")], [`It goes down by ${d} too`, `Taking ${d} from both breaks the pair. It would be ${A(r6(a - d))} for just ${B(1)}.`], [`It stays at ${A(a)}`, `Then ${B(1)} and ${B(b)} would both go with ${A(a)}.`]]) });
    add("ans", `What goes with ${plain0(B(1))}?`, "The same ÷ above and below.", { ask:ansOne(`So what goes with <b>${B(1)}</b>?`, A(r), `${A(a)} ÷ ${b}.`, r, R.u, [[A(r6(a - d)), `That takes ${d} from both. Divide both by ${b}.`, r6(a - d)], [A(r6(a / 2)), b === 2 ? "" : `That goes with half of ${B(b)}.`, b === 2 ? r : r6(a / 2)], [A(r6(a * b)), `That is × ${b}. ${B(1)} is less than ${B(b)}, so it goes with less.`, r6(a * b)], [A(r6(r * 2)), `Then ${B(b)} would go with ${A(r6(r * 2 * b))}.`, r6(r * 2)]]) });
    if(set.what) writeStep(add, "wr", r, R.u, R.w);
    if(set.tem){ const v = r6(b / a), ex = isInt(r6(v * 1e4)); add("bad", "What went wrong?", "Look at what each number is for.", { ask:askD(`A student works out ${nw(`${b} ÷ ${vs(a, 2)} ${ex ? "=" : "≈"} ${vs(v, 4)}`)} and writes ${nw(`${R.u === "$" ? `$${vs(v, 4)}` : `${vs(v, 4)} ${R.u}`}${cntR(R.w) ? ` per ${sgU(R.w)}` : `/${R.w}`}`)}. What went wrong?`, [[`That is how ${cntR(R.w) ? "many " + R.w : "much " + ({ h:"time", min:"time", s:"time" }[R.w] || "of it")} for ${A(1)}`, Yes(`it is ${ex ? "" : "about "}${vs(v, 4)} ${R.w} for ${A(1)}. For ${B(1)}, divide by ${b}.`)], ["Nothing. That is right", `Then ${B(b)} would only go with about ${R.u === "$" ? `$${vs(v * b, 2)}` : `${vs(v * b, 2)} ${R.u}`}.`], ["They should multiply", `${B(1)} is less than ${B(b)}, so it goes with less than ${A(a)}.`]]) }); }
    if(marks()) add("all", "Every mark", "The marks are the same distance apart.", { dur:1200, say:`Every extra ${B(1)} goes with another <b>${A(r)}</b>.` });
    add("live", "Explore", "Drag the pair along the line.", liveD());
  }
  function stepsHalf(add, q, R, set){
    const A = fA(R), B = fB(R), { a, b, r, d, m, st, sa } = R, up = r6(b * d), gap = r6(Math.abs(1 - b)), less = b > 1;
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${lineSay(R, a, b)}<br>What goes with ${B(1)}?`, w:[tabW(R, m === 1 ? [["", a, b], ["ans", r, 1, `× ${d}`]] : [["", a, b], ["s1", sa, st, `÷ ${m}`], ["ans", r, 1, `× ${d}`]])] });
    if(m > 1){
      add("sto", "A stepping stone", `Get from ${plain0(B(b))} to ${plain0(B(1))}.`, { ask:Object.assign(askD(`${B(b)} to ${B(1)} isn’t an easy step. What works <b>above and below</b>?`, [[`${B(st)} first: ÷ ${m}, then × ${d}`, Yes(`${B(st)} fits into both ${B(b)} and ${B(1)}.`)], [`${B(up)} first: × ${d}, then ÷ ${m}`, Yes(`that works too. We’ll go through ${B(st)}.`)], [less ? `Take ${vs(gap)} from both` : `Add ${vs(gap)} to both`, `Try it on the zeros. 0 has to stay with 0.`]]), { also:["b"], ms:900 }) });
      add("s1", plain0(B(st)), `÷ ${m} above and below.`, { ask:ansOne(`What goes with <b>${B(st)}</b>?`, A(sa), `${A(a)} ÷ ${m}.`, sa, R.u, [[A(r6(a / d)), m === d ? "" : `That is ÷ ${d}. ${B(b)} ÷ ${m} = ${B(st)}.`, m === d ? sa : r6(a / d)], [A(r6(a * st)), `That is ${A(a)} × ${vs(st)}. ${B(st)} is ${partOf(m)} of ${B(b)}.`, r6(a * st)], [A(r6(a - (b - st))), "That takes the same amount from both. Divide both.", r6(a - (b - st))], [A(r6(sa * 2)), `Then ${B(b)} would go with ${A(r6(sa * 2 * m))}.`, r6(sa * 2)], [A(a), `That goes with ${B(b)}.`, a]]) });
    }
    add("ans", `What goes with ${plain0(B(1))}?`, `× ${d} above and below.`, { ask:ansOne(`Now, what goes with <b>${B(1)}</b>?`, A(r), m > 1 ? `${A(sa)} × ${d}.` : `${B(b)} × ${d} = ${B(1)}, and ${A(a)} × ${d} = ${A(r)}.`, r, R.u, [[A(r6(a * b)), `That is ${vs(a, 2)} × ${vs(b)}. ${less ? `${B(1)} is less than ${B(b)}, so it goes with less.` : `${B(1)} is more than ${B(b)}, so it goes with more.`}`, r6(a * b)], [A(r6(a + (1 - b))), `That ${less ? "takes the same number from" : "adds the same number to"} both.`, r6(a + (1 - b))], [A(r6(a / d)), `Don’t divide again. ${m > 1 ? `${B(st)}` : `${B(b)}`} × ${d} = ${B(1)}.`, r6(a / d)], [A(r6(r * 2)), `Then ${B(b)} would go with ${A(r6(r * 2 * b))}.`, r6(r * 2)], [A(a), `That goes with ${B(b)}.`, a]]) });
    if(set.what) writeStep(add, "wr", r, R.u, R.w);
    add("live", "Explore", "Drag the pair along the line.", liveD());
  }
  function stepsTwo(add, q, R, set){
    const A = fA(R), B = fB(R), { a, b, r, o, o1, s } = R, sA = AH(...s), oB = AH(...o), sm = s[1] !== R.u, om = o[1] !== R.w, uA = R.u === "$" ? "$1" : `1 ${R.u}`, n2 = z => cents(z) ? z : NaN;
    const wA = (v, w) => [AH(v, s[1]), w, v], wB = (v, w) => [AH(v, o[1]), w, v];
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${lineSay(R, a, b)}<br>There are <b>two</b> ways to ask what goes with 1.`, w:[tabW(R, [["", a, b], ["ans", r, 1, `÷ ${b}`], ["ans2", 1, o1, `÷ ${a}`, 1]])] });
    slideStep(add, "sl", `Back to ${plain0(B(1))}`, R, b, [1, 1, R.w], B(b), b);
    add("ans", `What goes with ${plain0(B(1))}?`, "The same ÷ above and below.", { ask:ansOne(`What goes with <b>${B(1)}</b>?`, sA, `${A(a)} ÷ ${b}${sm ? ` = ${A(r)}, which is ${sA}` : ""}.`, s[0], s[1], [sm ? wA(r6(s[0] / 10), `${A(a)} ÷ ${b} = ${A(r)}. There are 1000 ${s[1]} in ${uA}.`) : wA(r6(a - (b - 1)), `That takes ${b - 1} from both. Divide both by ${b}.`), sm ? wA(r6(s[0] * 10), `There are 1000 ${s[1]} in ${uA}, so ${A(r)} is ${sA}.`) : wA(r6(a / 2), b === 2 ? "" : `That goes with half of ${B(b)}.`), wA(r6(s[0] * 2), `Then ${B(b)} would go with ${A(r6(r * 2 * b))}.`)].filter(z => z[1])), w:[LINE(`${sA} for each ${unW(R.w, 1)}`, { gate:"ans" })] });
    slideStep(add, "sl2", `Now back to ${uA}`, R, b, [o1, 1, R.u, 1], A(a), a);
    add("ans2", `What goes with ${uA}?`, "The same ÷ above and below.", { ask:ansOne(`What goes with <b>${nw(uA)}</b>?`, oB, `${B(b)} ÷ ${a}${om ? ` = ${B(o1)}, which is ${oB}` : ""}.`, o[0], o[1], [om ? wB(r6(o[0] / 10), `${B(b)} ÷ ${a} = ${B(o1)}. There are ${vs(UN[R.w][1] / UN[o[1]][1])} ${o[1]} in ${B(1)}.`) : wB(r6(b - (a - 1)), `That takes ${a - 1} from both. Divide both by ${a}.`), om ? wB(r6(o[0] * 10), `${B(b)} ÷ ${a} = ${B(o1)}. There are ${vs(UN[R.w][1] / UN[o[1]][1])} ${o[1]} in ${B(1)}.`) : wB(r6(o[0] * 2), `Then ${A(a)} would go with ${B(r6(o1 * 2 * a))}.`), wB(r6(o[0] / 2), `Then ${A(a)} would only go with ${B(r6(o1 / 2 * a))}.`)]), w:[LINE(`${oB} for each ${R.u === "$" ? "dollar" : unW(R.u, 1)}`, { gate:"ans2" })] });
    if(set.what){
      const N = q.z ? r6(a * 1.5) === Math.round(a * 1.5) && a % 2 === 0 ? a * 1.5 : a * 2 : b === 5 ? 7 : R.w === "min" || R.w === "s" ? b + (b === 45 ? 5 : 10) : b + 3, c1 = `${sA} for each ${unW(R.w, 1)}`, c2 = `${oB} for each ${R.u === "$" ? "dollar" : unW(R.u, 1)}`;
      add("use", "Which one helps?", "Look at what each one is for.", { ask:askD(`${q.z ? R.C.qb(A(N)) : R.C.qa(B(N))} Which one can you just multiply by ${vs(N)}?`, [[q.z ? c2 : c1, Yes(`${vs(N)} lots of ${q.z ? oB : sA}.`)], [q.z ? c1 : c2, q.z ? `That is for each ${unW(R.w, 1)}. You know how ${R.u === "$" ? "many dollars" : `many ${unW(R.u, 2)}`}.` : `That is for each ${R.u === "$" ? "dollar" : unW(R.u, 1)}. You know how many ${unW(R.w, 2)}.`], ["Both of them", "One is for each " + (R.u === "$" ? "dollar" : unW(R.u, 1)) + ", and the other is for each " + unW(R.w, 1) + "."]]) });
      if(q.l === "spicy"){ add("prd", "Two rates, one story", "Use the same units in both.", { ask:askV(`In ${unW(R.u, 2)} and ${unW(R.w, 2)}, the rates are ${vs(r, 4)} and ${vs(o1, 4)}. What is ${nw(`${vs(r, 4)} × ${vs(o1, 4)}`)}?`, ["1", Yes("each one undoes the other. They are reciprocals.")], 1, [[vs(r6(r + o1), 4), "That adds them.", r6(r + o1)], ["10", `One is ${vs(a)} ÷ ${vs(b)}, and the other is ${vs(b)} ÷ ${vs(a)}. They undo each other.`, 10], ["0", "Neither of them is 0.", 0]]), w:[LINE(`${vs(r, 4)} × ${vs(o1, 4)} = 1`, { gate:"prd" })] }); }
    }
    add("live", "Explore", "Drag the pair along the line.", liveD());
  }

  /* ---------------- tab 3 ---------------- */
  /* f 0: a bottom amount is known and the top one is asked for; f 1: the other way round */
  function sides(q, R){ const f = q.f || 0, A = fA(R), B = fB(R), ta = R.ta, t = R.t; return f ? { f, K:A, F:B, k0:R.a, kt:ta, f0:R.b, ft:t, uK:R.u, uF:R.w, nK:R.n[0], nF:R.n[1], q:R.C.qb(A(ta)) } : { f, K:B, F:A, k0:R.b, kt:t, f0:R.a, ft:ta, uK:R.w, uF:R.u, nK:R.n[1], nF:R.n[0], q:R.C.qa(B(t)) }; }
  const addBad = (H, d) => `Try it on the zeros: it would say ${H.F(d)} goes with ${H.K(d)}. 0 has to stay with 0.`;
  function acrSteps(add, q, R, H, set, o){
    const A = fA(R), B = fB(R), { a, b, r } = R, d = r6(a - b), R_ = vs(r, 4), dn = H.f === 1, ex = isInt(r6(r * 1e4));
    add("acr", "Now go across", `From the ${R.n[1].toLowerCase()} below the line to the ${R.n[0].toLowerCase()} above it.`, { ask:Object.assign(askD(`What takes ${B(b)} <b>across</b> to ${A(a)}, and works at every mark?`, [[`× ${R_}`, Yes(`that is the unit rate, ${rS(r, R.u, R.w)}.`)], [d > 0 ? `+ ${vs(d, 2)}` : `− ${vs(-d, 2)}`, `It works at this mark only. ${d > 0 ? `At 0 it would give ${vs(d, 2)}.` : `At 0 it would be less than 0.`}`], [`÷ ${R_}`, `That goes the other way, from the ${R.n[0].toLowerCase()} down.`]]), { ms:1200 }), w:[LINE(`Across: ${rS(r, R.u, R.w)}`, { gate:"acr" })] });
    add("chk", "The same answer", "Across, at the new mark.", { dur:1500, say:`${dn ? `${nw(`${vs(H.kt, 4)} ÷ ${R_} = ${vs(H.ft, 4)}`)}, so <b>${H.F(H.ft)}</b>` : `${nw(`${vs(H.kt, 4)} × ${R_} = ${vs(H.ft, 4)}`)}, so <b>${H.F(H.ft)}</b>`}.<br>Along and across land on the same mark.`, w:[LINE(dn ? `${vs(H.kt, 4)} ÷ ${R_} = ${vs(H.ft, 4)}` : `${vs(H.kt, 4)} × ${R_} = ${vs(H.ft, 4)}`)] });
  }
  const temAdd = (add, H, sg) => { const d = r6(H.kt - H.k0), g = r6(H.f0 + d), up = d > 0, D = vs(Math.abs(d), 2), s = up ? "+" : "−"; if(g > 0 && !near0(g, H.ft) && okA(g, H.uF)) add("bad", "What went wrong?", "Try it on the zeros.", { ask:askD(`A student says ${nw(`${vs(H.k0, 2)} ${s} ${D} = ${vs(H.kt, 2)}`)}, so ${nw(`${vs(H.f0, 2)} ${s} ${D} = ${vs(g, 2)}`)}. What went wrong?`, [[`${up ? "Adding" : "Taking"} the same number breaks the pair`, Yes(`0 has to stay with 0. Use × or ÷ above and below.`)], [`They ${up ? "added" : "subtracted"} wrongly`, `${nw(`${vs(H.f0, 2)} ${s} ${D}`)} is ${vs(g, 2)}. The ${up ? "adding" : "subtracting"} isn’t the problem.`], ["Nothing. That is right", `${H.K(H.kt)} is ${ratH(rat(H.kt, H.k0))} times ${H.K(H.k0)}, so ${H.F(H.f0)} needs the same ×.`]]) }); };
  function stepsAlong(add, q, R, set){
    const H = sides(q, R), { K, F, k0, kt, f0, ft, uF } = H, m = q.m, d = r6(kt - k0), col = H.f ? [["", R.a, R.b], ["ans", R.ta, R.t, `× ${m}`, 1, 1]] : [["", R.a, R.b], ["ans", R.ta, R.t, `× ${m}`, 0, 1]];
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${lineSay(R, R.a, R.b)}<br>What goes with ${K(kt)}?`, w:[tabW(R, col)] });
    add("how", "Along the line", `From ${plain0(K(k0))} to ${plain0(K(kt))}.`, { ask:askD(`You need to get from ${K(k0)} to ${K(kt)}. What can you do <b>above and below</b>?`, [[`× ${m} on both`, Yes(`${wN(m)} lots of the pair.`)], [`+ ${vs(d, 2)} on both`, addBad(H, d)], [`× ${m} on one, + ${vs(d, 2)} on the other`, "The pair has to stay together. Do the same × to both."]]) });
    add("ans", "What goes with it?", `× ${m} above and below.`, { ask:ansOne(H.q, F(ft), `${F(f0)} × ${m}.`, ft, uF, [[F(r6(f0 + d)), `That adds ${vs(d, 2)}. Use × ${m} above and below.`, r6(f0 + d)], [F(r6(f0 * (m + 1))), `That is × ${m + 1}. Count again: ${K(k0)} × ${m} = ${K(kt)}.`, r6(f0 * (m + 1))], [F(r6(f0 * (m - 1))), m > 2 ? `That is × ${m - 1}. Count again: ${K(k0)} × ${m} = ${K(kt)}.` : `That is the pair you started with.`, r6(f0 * (m - 1))]]) });
    if(set.tem) temAdd(add, H);
    acrSteps(add, q, R, H, set); add("live", "Explore", "Get to a new mark.", liveD());
  }
  function stepsStone(add, q, R, set){
    const H = sides(q, R), { K, F, k0, kt, f0, ft, uF } = H, { m, k, g } = R, ks = r6(k0 / m), fs_ = r6(f0 / m), d = r6(kt - k0), one = !H.f && g !== 1, D = Math.abs(d);
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${lineSay(R, R.a, R.b)}<br>What goes with ${K(kt)}?`, w:[tabW(R, [["", R.a, R.b], ["s1", R.sa, R.g, `÷ ${m}`, H.f], ["ans", R.ta, R.t, `× ${k}`, H.f, 1]])] });
    const alt = one ? [`${K(1)} first: ÷ ${vs(k0)}, then × ${vs(kt)}`, Yes(`that works too. We’ll go through ${K(ks)}.`)] : [`${K(r6(k0 * k))} first: × ${k}, then ÷ ${m}`, Yes(`that works too. We’ll go through ${K(ks)}.`)];
    add("sto", "A stepping stone", `From ${plain0(K(k0))} to ${plain0(K(kt))}.`, { ask:Object.assign(askD(`${K(k0)} to ${K(kt)} isn’t × a whole number. What works <b>above and below</b>?`, [[`${K(ks)} first: ÷ ${m}, then × ${k}`, Yes(`${K(ks)} fits into both ${K(k0)} and ${K(kt)}.`)], alt, [d > 0 ? `Add ${vs(D, 2)} to both` : `Take ${vs(D, 2)} from both`, d > 0 ? addBad(H, D) : "Try it on the zeros. 0 has to stay with 0."]]), { also:["b"], ms:900 }) });
    add("s1", plain0(K(ks)), `÷ ${m} above and below.`, { ask:ansOne(`What goes with <b>${K(ks)}</b>?`, F(fs_), `${F(f0)} ÷ ${m}.`, fs_, uF, [[F(r6(f0 - (k0 - ks))), "That takes the same number from both. Divide both.", r6(f0 - (k0 - ks))], [F(r6(f0 / k)), m === k ? "" : `That is ÷ ${k}. ${K(k0)} ÷ ${m} = ${K(ks)}.`, m === k ? fs_ : r6(f0 / k)], [F(r6(fs_ * 2)), `Then ${K(k0)} would go with ${F(r6(fs_ * 2 * m))}.`, r6(fs_ * 2)], [F(r6(f0 * m)), `That is × ${m}. ${K(ks)} is less than ${K(k0)}.`, r6(f0 * m)]]) });
    add("ans", plain0(K(kt)), `× ${k} above and below.`, { ask:ansOne(H.q, F(ft), `${F(fs_)} × ${k}.`, ft, uF, [[F(r6(f0 + d)), d > 0 ? `That adds ${vs(D, 2)} to both.` : `That takes ${vs(D, 2)} from both.`, r6(f0 + d)], [F(r6(f0 * k)), `That is ${F(f0)} × ${k}. Start from the stepping stone, ${F(fs_)}.`, r6(f0 * k)], [F(r6(fs_ * (k + 1))), `That is × ${k + 1}. ${K(ks)} × ${k} = ${K(kt)}.`, r6(fs_ * (k + 1))], [F(f0), `That goes with ${K(k0)}.`, f0]]) });
    if(set.tem) temAdd(add, H);
    acrSteps(add, q, R, H, set); add("live", "Explore", "Get to a new mark.", liveD());
  }
  const recT = v => { const s = vs(v, 4), t = String(r6(v)); if(isInt(r6(v * 1e4))) return s; const m = /^(\d+\.\d{3})/.exec((Math.floor(v * 1000 + 1e-6) / 1000).toFixed(3)); return m ? m[1] + "…" : s; };
  function stepsPick(add, q, R, set){
    const A = fA(R), B = fB(R), { a, b, r, t, ta, m } = R, w = q.w, rr = recT(r), mm = recT(m), money_ = R.u === "$";
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${lineSay(R, a, b)}<br>What goes with ${B(t)}?`, w:[tabW(R, [["", a, b], ["ans", ta, t, w ? "" : `× ${mm}`, 0, 1]])] });
    add("way", "Which way?", "Both ways give the same answer.", { ask:Object.assign(askD(`Both ways work. Which one uses only <b>whole numbers</b>?`, [w ? [`Across: × ${rr}`, Yes(`${vs(a)} ÷ ${b} = ${rr}, the rate for ${B(1)}. Along would be × ${mm}.`)] : [`Along: × ${mm}`, Yes(`${b} × ${mm} = ${t}. Across would be × ${rr}.`)], w ? [`Along: × ${mm}`, `${t} ÷ ${b} = ${mm}. It works, but it isn’t a whole number.`] : [`Across: × ${rr}`, `${vs(a)} ÷ ${b} = ${rr}. It works, but it isn’t a whole number.`], [`Neither`, w ? `Try ${vs(a)} ÷ ${b}.` : `Try ${t} ÷ ${b}.`]]), { ms:1300 }), w:w ? [LINE(`Across: ${rS(r, R.u, R.w)}`, { gate:"way" })] : [LINE(`Along: ${t} ÷ ${b} = ${mm}`, { gate:"way" })] });
    add("ans", "Use it", w ? "Across, at the new mark." : "The same × above and below.", { ask:ansOne(R.C.qa(B(t)), A(ta), w ? `${t} × ${A(r)}.` : `${A(a)} × ${mm}.`, ta, R.u, [[A(r6(a + (t - b))), `That adds ${t - b} to both.`, r6(a + (t - b))], [A(r6(w ? r * (t + 1) : a * (m + 1))), w ? `That is for ${B(t + 1)}.` : `That is × ${vs(m + 1)}. ${b} × ${mm} = ${t}.`, r6(w ? r * (t + 1) : a * (m + 1))], [A(r6(w ? r * (t - 1) : a * (m - 1))), w ? `That is for ${B(t - 1)}.` : m > 2 ? `That is × ${vs(m - 1)}. ${b} × ${mm} = ${t}.` : "That is the pair you started with.", r6(w ? r * (t - 1) : a * (m - 1))]]), w:[LINE(w ? `${t} × ${vs(r, 4)} = ${vs(ta, 4)}` : `${vs(a, 2)} × ${mm} = ${vs(ta, 4)}`, { gate:"ans" })] });
    if(set.tem && !w && !isInt(r6(r * 100))){ const z = Math.round(r * 100) / 100, y = r6(z * t); add("bad", "What went wrong?", "Look at the first line of their working.", { ask:askD(`A student writes ${nw(`${vs(a)} ÷ ${b} = ${vs(z)}`)}, then ${nw(`${t} × ${vs(z)} = ${vs(y)}`)}. Why isn’t it ${vs(ta)}?`, [["They rounded too soon", Yes(`${vs(a)} ÷ ${b} is ${rr}, not exactly ${vs(z)}. The small error is multiplied by ${t}.`)], ["They divided the wrong way round", `${vs(a)} ÷ ${b} is the right way round: ${R.n[0].toLowerCase()} for each ${unW(R.w, 1)}.`], ["Across doesn’t work here", "It always works. The rate just isn’t a neat decimal."]]) }); }
    add("chk", "The other way", "It still works.", { dur:1500, say:w ? `Along: ${nw(`${t} ÷ ${b} = ${mm}`)}<br>${nw(`${vs(a, 4)} × ${isInt(r6(m * 1e4)) ? vs(m, 4) : `${t} ÷ ${b}`} = ${vs(ta, 4)}`)}, so <b>${A(ta)}</b>.<br>The same mark.` : `Across: ${nw(`${A_(a, R.u)} ÷ ${b}`)} is about ${A(Math.round(r * 100) / 100)} for each ${unW(R.w, 1)}.<br>The same mark, but not as neat.` });
    add("live", "Explore", "Get to a new mark.", liveD());
  }
  function stepsOdd(add, q, R, set){
    const A = fA(R), B = fB(R), T = R.T, j = q.j, p = i => `${A(T[i][0])} for ${B(T[i][1])}`, right = r6(q.r * T[j][1]), div = i => nw(`${vs(T[i][0], 2)} ÷ ${vs(T[i][1])} ${isInt(r6(R.rs[i] * 100)) ? "=" : "≈"} ${vs(R.rs[i], 2)}`);
    add("odd", "One doesn’t fit", "Go across: divide each pair.", { ask:Object.assign(askD("Three of these are at the same rate. Which one <b>isn’t</b>?", [[p(j), Yes(`${div(j)}. The others are all ${rS(q.r, R.u, R.w)}.`)]].concat(T.map((_, i) => i).filter(i => i !== j).map(i => [p(i), `${div(i)}. Two of the others give ${vs(q.r, 2)} as well.`])), { n:4 }), { ms:900 }), w:[{ tab:true, h:() => tabR(hdN(R), T.map((z, i) => [vs(z[0], 2), vs(z[1]), told("odd") ? vs(R.rs[i], 2) : "", told("odd") && i === j ? "bad" : ""])) }] });
    add("lean", "On one line", "The zeros go together.", { dur:1700, say:`Three of the pairs line up. ${p(j)} <b>leans</b>: its two halves aren’t in the same place.` });
    add("fix", "Fix it", `Use the rate, ${plain0(rS(q.r, R.u, R.w))}.`, { ask:Object.assign(ansOne(`What should go with <b>${B(T[j][1])}</b>?`, A(right), `${vs(T[j][1])} × ${A(q.r)}.`, right, R.u, [[A(T[j][0]), "That is the one that leans.", T[j][0]], [A(r6(right - q.d)), "That leans the other way.", r6(right - q.d)], [A(r6(right + q.r)), `That goes with ${B(T[j][1] + 1)}.`, r6(right + q.r)]]), { ms:1300 }), w:[LINE(`${vs(T[j][1])} × ${vs(q.r, 2)} = ${vs(right, 2)}`, { gate:"fix" })] });
    add("live", "Explore", "Get to a new mark.", liveD());
  }

  /* ---------------- tab 4: new names for the marks ---------------- */
  function stepsNm(add, q, R, set){
    const { ua, ub, va, vb, sh, lo, k, A:NA, a2, n60, big, sml, ans } = R, r = q.r, C = R.C, f0 = v => AH(v, ua), f1_ = v => AH(v, va), b1 = AH(1, ub), old = rS(r, ua, ub), neu = rS(ans, va, vb), sp = SPD([q.c, 0, ua, ub]), ka = a2 ? r6(UN[ua][1] / UN[va][1]) : 1;
    add("line", "Line them up", "The zeros go together.", { dur:1100, say:`${lineSay({ u:ua, w:ub }, r, 1)}<br>We want it in <b>${nw(`${va}/${vb}`)}</b>.`, w:[LINE(old)] });
    if(set.what && !easyL(q) && !near0(ans, r)) add("pre", "What do you think?", "Decide first. We’ll check it at the end.", { ask:holdA(`Will the number for <b>${nw(`${va}/${vb}`)}</b> be bigger or smaller than ${vs(r, 2)}?`, [["up", "Bigger"], ["dn", "Smaller"]]) });
    const nameA = () => { const V = sh || !lo ? r : r6(r * k), T = sh || !lo ? NA : ans; add("na", `A new name for ${plain0(f0(V))}`, "Nothing moves. The mark gets a new name.", { ask:Object.assign(askV(`How many ${unW(va, 2)} is <b>${f0(V)}</b>?`, [f1_(T), Yes(ka >= 1 ? `there are ${vs(ka)} ${unW(va, 2)} in ${AH(1, ua)}.` : `there are ${vs(1 / ka)} ${unW(ua, 2)} in ${AH(1, va)}.`)], T, [[f1_(r6(T * 10)), ka >= 1 ? `There are ${vs(ka)} ${unW(va, 2)} in ${AH(1, ua)}, not ${vs(ka * 10)}.` : `There are ${vs(1 / ka)} ${unW(ua, 2)} in ${AH(1, va)}, not ${vs(.1 / ka)}.`, r6(T * 10)], [f1_(r6(T / 10)), ka >= 1 ? `There are ${vs(ka)} ${unW(va, 2)} in ${AH(1, ua)}, not ${vs(ka / 10)}.` : `There are ${vs(1 / ka)} ${unW(ua, 2)} in ${AH(1, va)}, not ${vs(10 / ka)}.`, r6(T / 10)], [f1_(V), "The number has to change. It is the mark that stays.", V]]), { ms:1100 }), w:[LINE(`${f0(V)} = ${f1_(T)}`, { gate:"na" })] }); };
    if(a2 && !lo) nameA();
    if(n60){ const K = k === 60 ? [[60, ""], [100, `There aren’t 100 ${unW(sml, 2)} in ${AH(1, big)}.`], [3600, `That is 60 × 60. ${AH(1, big)} is just 60 ${unW(sml, 2)}.`], [24, "That is hours in a day."]] : [[3600, ""], [60, `That is the minutes in an hour. Each minute has 60 seconds.`], [360, "60 × 60 is 3600."], [6000, "There are 60 seconds in a minute, not 100."]];
      add("nb", `${sh ? "A new name for" : "How far is"} ${plain0(AH(1, big))}${sh ? "" : "?"}`, sh ? "Nothing moves. The mark gets a new name." : "Count in the smaller unit.", { ask:Object.assign(askV(`How many ${unW(sml, 2)} are in <b>${AH(1, big)}</b>?`, [AH(k, sml), Yes(k === 60 ? `${AH(1, big)} is 60 ${unW(sml, 2)}.` : `60 minutes, and 60 seconds in each one.`)], k, K.slice(1).map(z => [AH(z[0], sml), z[1], z[0]])), { ms:1100 }), w:[LINE(`${AH(1, big)} = ${AH(k, sml)}`, { gate:"nb" })] }); }
    if(set.what && !lo) add("same", "Did anything move?", "Look at the marks.", { ask:askD(`${a2 && n60 ? "The numbers are" : "The number is"} bigger now. ${sp ? "Did it get faster?" : "Did the rate change?"}`, [[a2 && n60 ? "No: the marks only have new names" : "No: the mark only has a new name", Yes(`${a2 ? `${f0(r)} is ${f1_(NA)}` : `${b1} is ${AH(k, sml)}`}. It is the same mark.`)], [`Yes: ${a2 ? `${vs(NA)} is more than ${vs(r, 2)}` : `${vs(k)} is more than 1`}`, a2 && n60 ? "The numbers are bigger because the units are smaller. Nothing moved." : "The number is bigger because the unit is smaller. Nothing moved."], [sp ? "Yes: it takes less time now" : "Yes: the marks are further apart", sp ? "The mark is in the same place. It takes the same time." : "The marks are just where they were."]]) });
    /* 60 at a time */
    if(n60){
      const mid = n60 === 2, sg = sh ? "÷" : "×", v0 = sh ? NA : r, v1 = r6(sh ? v0 / 60 : v0 * 60), v2 = r6(sh ? v1 / 60 : v1 * 60), fu = sh ? f1_ : f0, uu = sh ? va : ua;
      const st = (id, x, y, to) => add(id, sh ? `Slide back to ${to}` : `Slide on to ${to}`, `${sg} 60 above and below.${sh ? " Then look closer." : ""}`, { dur:2300, ask:ansOne(`What goes with <b>${nw(to)}</b>?`, fu(y), `${fu(x)} ${sg} 60.`, y, uu, sh ? [[fu(r6(y * 10)), `That is ÷ 6. ${fu(x)} ÷ 60 is ${fu(y)}.`, r6(y * 10)], [fu(r6(y / 10)), `That is ÷ 600.`, r6(y / 10)], [fu(r6(x / 100)), "That is ÷ 100. There are 60 seconds in a minute, and 60 minutes in an hour.", r6(x / 100)], [fu(r6(y * 2)), `Then × 60 would be ${fu(r6(y * 120))}.`, r6(y * 2)], [fu(r6(x * 60)), `That is × 60. ${nw(to)} is less, so it goes with less.`, r6(x * 60)]] : [[fu(r6(x * 100)), "That is × 100. There are 60 seconds in a minute, and 60 minutes in an hour.", r6(x * 100)], [fu(r6(x * 6)), "That is × 6.", r6(x * 6)], [fu(r6(x / 60)), `That is ÷ 60. ${nw(to)} is more, so it goes with more.`, r6(x / 60)], [fu(r6(y * 10)), "That is × 600.", r6(y * 10)]]), w:[LINE(`${fu(x)} ${sg} 60 = ${fu(y)}`, { gate:id })] });
      if(mid){ st("s1", v0, v1, "1 min"); st("s2", v1, v2, sh ? "1 s" : "1 h"); } else st("s1", v0, v1, plain0(AH(1, vb)));
    }
    if(a2 && lo) nameA();
    const pv = near0(ans, r) || easyL(q) || !set.what ? "" : ans > r ? "up" : "dn";
    add("wr", "Write the rate", "Write both units.", { tipNow:() => `Both units, for each 1.${pv ? verdict("pre", { up:"bigger", dn:"smaller" }, pv) : ""}`, back:pv ? calledBack("pre", { up:"bigger", dn:"smaller" }, pv) : null, ask:askD(`So how do you write ${old} now?`, [[neu, Yes(`${rP(ans, va, vb)}.`)], [a2 ? rS(ans, ua, vb) : rS(ans, va, ub), a2 ? `It is ${unW(va, 2)} above the line now.` : `It is for ${AH(1, vb)} now.`], a2 && n60 ? [rS(ans, va, ub), `It is for ${AH(1, vb)} now.`] : [nw(`${vs(ans, 4)} ${vb}/${cntR(va) ? sgU(va) : va}`), `That says ${vs(ans, 4)} ${unW(vb, ans === 1 ? 1 : 2)} for each ${unW(va, 1)}.`]]), w:[LINE(`${old} = ${neu}`, { gate:"wr" })] });
    if(set.what) add("fst", sp ? "Which is faster?" : "Which is more?", "Look at the units, not just the numbers.", { ask:askD(sp ? `Which is faster, ${old} or ${neu}?` : `Which is the greater rate, ${old} or ${neu}?`, [["They are the same", Yes(n60 ? `both pairs are on the same line.` : "it is the same mark, with a new name.")], [r > ans ? old : neu, `${vs(Math.max(r, ans), 2)} is the bigger number, but look at the units.`], [r > ans ? neu : old, n60 ? `Both pairs are on the same line. ${sp ? "It is the same speed." : "It is the same rate."}` : "It is the same mark, with a new name."]]) });
    if(set.what && q.l === "spicy" && ua === "m" && ub === "s" && vb === "h"){
      const X = trio(q); add("t36", "Look for a pattern", "Each one was worked out the same way.", { dur:1200, ask:Object.assign(askD(`What <b>one</b> number takes ${nw("m/s")} to ${nw("km/h")} every time?`, [["× 3.6", Yes(`${vs(X[0], 2)} × 3.6 = ${vs(r6(X[0] * 3.6), 2)}, and so on.`)], [`+ ${vs(r6(X[0] * 2.6), 2)}`, `It works for ${vs(X[0], 2)}, but not for ${vs(X[1], 2)}.`], ["× 60", `${vs(X[0], 2)} × 60 is ${vs(X[0] * 60)}.`]]), { ms:900 }), w:[LINE(`${nw("m/s")} × 3.6 = ${nw("km/h")}`, { gate:"t36" })] });
      add("w36", "Where is it from?", "Look back at the working.", { ask:askD("Where does 3.6 come from?", [["× 3600 for the seconds, then ÷ 1000 for the metres", Yes("3600 ÷ 1000 = 3.6. You can always work it out again.")], ["60 minutes, and 60 seconds in each one", "That is 3600. The metres become kilometres too."], ["3.6 seconds in an hour", "There are 3600 seconds in an hour."]]) });
    }
    add("live", "Explore", "Choose the units and the rate.", liveD());
  }
  const trio = q => [q.r].concat([5, 10, 20, 25].filter(x => x !== q.r).slice(0, 2)).sort((a, b) => a - b);

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const DRAWP = { sort:pSort, mate:pMate, one:pRate, half:pRate, two:pRate, along:pRate, stone:pRate, pick:pRate, odd:pOdd, nm:pNm };
  function sceneRaw(k){ const sp = [], b = roomK(k), L = liveAt(k); if(k === S.step && !G.card){ G.hd = null; G.D = null; } (L ? LIVEP[S.set.tab] : DRAWP[S.q.kind])(sp, k, b, L); if(L) sp.forEach(s => { s.k = "L" + s.k; }); return sp; }
  const rvC = (k, id) => G.card || IDX[id] == null ? 0 : rv(k, id), pgC = (k, id, a, b) => G.card || IDX[id] == null ? 0 : pg(k, id, a, b), on = (k, id) => !G.card && IDX[id] != null && k >= IDX[id];
  const hd = (sp, key, x, y, c) => { (G.hd = G.hd || {})[key] = [x, y]; sp.push(hdlS(key, [x, y], c, G.u * .55)); };

  /* ---------------- something on its way, or being dragged ---------------- */
  const mvOn = () => !!(S.mv && S.run && S.run.mv), setW = (k, W) => { if(k === S.step && !G.card) G.W1 = W; };
  const putId = k => ST[k] && ST[k].put ? ST[k].id : "", isPut = () => !!putId(S.step), isSl = () => !!(ST[S.step] && ST[S.step].slide);

  /* ---------------- tab 1: two places, and the cards that have been put there ---------------- */
  function zoneS(sp, key, Z, side, o){
    const u = G.u, c = o.bad ? COL.unk : o.ok ? COL.ans : COL.times, W = Z.x1 - Z.x0, cx = (Z.x0 + Z.x1) / 2, hot = o.hot || o.bad || o.ok, op = o.o == null ? 1 : o.o; if(op < .01) return;
    sp.push(rawS(key, `<rect x="${f1(Z.x0)}" y="${f1(Z.y0)}" width="${f1(W)}" height="${f1(Z.y1 - Z.y0)}" rx="12" fill="${hot ? c : "#fff"}" fill-opacity="${hot ? .1 : 1}" stroke="${c}" stroke-width="${hot ? 3.4 : 2}"${hot ? "" : ` stroke-dasharray="7 5"`}/>`, { z:0, o:op }));
    const t = side ? "They line up" : "They stack", s = side ? "one above, one below" : "one box fits both", fs = Math.min(u * 1.2, (W - u) / txW(t, 1, "ui")), f2 = Math.min(u * .9, (W - u * .6) / txW(s, 1, "ui")); capS(sp, key + "t", cx, Z.y0 + u * 1.55, t, { fs, c:COL.ink, o:op }); capS(sp, key + "s", cx, Z.y0 + u * 2.65, s, { fs:f2, o:op });
    const y = Z.y0 + u * 3.5, w = Math.min(W * .62, u * 9), x0 = cx - w / 2, h = u * 1.05; let g = "";
    if(!side){ [[0, 3, CB.b], [1, 2, CB.d]].forEach(([r, n, C]) => { for(let i = 0; i < n; i++) g += `<rect x="${f1(x0 + i * w / 3 + 1)}" y="${f1(y + r * (h + u * .3))}" width="${f1(w / 3 - 2)}" height="${f1(h)}" rx="3" fill="${C.f}" stroke="${C.c}" stroke-width="1.6"/>`; }); }
    else { const ym = y + u * 1.15, e = u * .62; g += `<path d="M${f1(x0)} ${f1(ym - e)}v${f1(2 * e)}M${f1(x0)} ${f1(ym)}H${f1(x0 + w)}M${f1(x0 + w * .72)} ${f1(ym - e)}v${f1(2 * e)}" stroke="${COL.line}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; [[-1, CB.b], [1, CB.d]].forEach(([d, C]) => { g += `<rect x="${f1(x0 + w * .72 - u * .9)}" y="${f1(ym + (d < 0 ? -u * 1.42 : u * .68))}" width="${f1(u * 1.8)}" height="${f1(u * .74)}" rx="3" fill="${C.f}" stroke="${C.c}" stroke-width="1.6"/>`; }); }
    sp.push(rawS(key + "i", g, { z:1, o:op }));
  }
  const pairT = p => `${A_(...p.a)} and ${A_(...p.b)}`;
  /* the board with its two places. M = { at a card: "tray", "stack", "line" or [x, y], mv, zones: how much they show, hot, bad, docked:[[pair, side]], p the pair on the card } */
  function boardS(sp, b, M){
    if(innerHeight < 500 && !G.card) b = Object.assign({}, b, { h:Math.min(b.h, Math.max(230, innerHeight - 30)) });
    const u = G.u, gap = u * .8, tray = G.card ? u * .4 : u * 3.3, w = Math.min((b.w - gap) / 2, u * 17), h = Math.min(b.h - tray, u * (G.card ? 7 : 15)), x0 = b.x + (b.w - 2 * w - gap) / 2, y0 = b.y + Math.max(0, (b.h - tray - h) * .3), Z = { stack:{ x0, x1:x0 + w, y0, y1:y0 + h }, line:{ x0:x0 + w + gap, x1:x0 + 2 * w + gap, y0, y1:y0 + h } }, op = M.o == null ? 1 : M.o;
    ["stack", "line"].forEach((s, i) => zoneS(sp, "z" + s, Z[s], i, { hot:M.hot === s, bad:M.bad === s, ok:M.ok === s, o:op }));
    const cnt = { stack:0, line:0 }, y1 = y0 + u * 6.2, rowH = Math.min(u * 2.25, (h - u * 6.2) / 3), fit = (t, side, grip) => Math.min(u * 1.1, (w - u * .5 - u * (grip ? 1.7 : .95)) / Math.max(.1, txW(t, 1, "ui"))), slot = side => [(Z[side].x0 + Z[side].x1) / 2, y1 + rowH * (cnt[side] + .5)];
    (M.docked || []).forEach(([p, side, key]) => { const c = slot(side), t = pairT(p); cnt[side]++; chipS(sp, "dk" + key, c[0], c[1], t, { fs:fit(t, side), c:COL.ans, f:"#f0fdf4", o:op }); });
    let cp = null, W = null; if(M.p){ const t = pairT(M.p), trayP = [b.x + b.w / 2, y0 + h + u * 1.8], put = a => a === "tray" ? trayP : typeof a === "string" ? slot(a) : a; cp = M.mv ? lerp2(put(M.mv[0]), put(M.mv[1]), M.mv[2]) : put(M.at || "tray"); const fs = Math.min(u * 1.18, fit(t, "", true)); const c = chipS(sp, "chip", cp[0], cp[1], t, { fs, grip:M.grip !== false, lift:M.lift, c:M.bad ? COL.unk : M.ok ? COL.ans : COL.step, f:M.bad ? "#fdf2f8" : M.ok ? "#f0fdf4" : "#fff7ed", o:op }); W = { at:cp, chW:c.w, chH:c.h, places:["stack", "line"], zone:p => Z[p] }; }
    return W;
  }
  function pSort(sp, k, b){
    const R = S.R, n = R.P.length, st = ST[k], side = p => p.k === "t" ? "line" : "stack", dock = m => R.P.slice(0, m).map((p, i) => [p, side(p), i]);
    if(G.card || k === 0){ boardS(sp, b, { docked:[] }); return; }
    if(st.put){
      const p = R.P[st.si], v = S.votes[st.id], M = { p, docked:dock(st.si) }; if(S.drag && S.drag.chip && k === S.step){ M.at = S.drag.at; M.lift = true; M.hot = S.drag.over; } else if(mvOn() && k === S.step) M.mv = [S.mv.from, S.mv.to, ease(S.mv.t)]; else M.at = v == null ? "tray" : v;
      if(v != null && !(S.drag && k === S.step)){ if(v === st.put) { M.ok = v; M.grip = false; } else M.bad = v; } if(k > 1 && G.e < 1){ const s0 = []; pairS(s0, b, R.P[st.si - 1], 1); s0.forEach(s => { s.k = `${st.si - 1}_${s.k}`; s.o = (s.o == null ? 1 : s.o) * (1 - seg(G.e, 0, .4)); if(s.o > .01) sp.push(s); }); M.o = seg(G.e, .35, .9); } setW(k, boardS(sp, b, M)); return;
    }
    if(/^pc/.test(st.id)){ const o = 1 - seg(G.e, 0, .35); if(o > .01) boardS(sp, b, { docked:dock(st.si + 1), o }); const s0 = []; pairS(s0, b, R.P[st.si], seg(G.e, .3, 1)); s0.forEach(s => { s.k = `${st.si}_${s.k}`; sp.push(s); }); return; }
    const first = ST[k - 1] && /^pc/.test(ST[k - 1].id) && G.e < 1; if(first){ const s0 = []; pairS(s0, b, R.P[n - 1], 1); s0.forEach(s => { s.k = `${n - 1}_${s.k}`; s.o = (s.o == null ? 1 : s.o) * (1 - seg(G.e, 0, .4)); if(s.o > .01) sp.push(s); }); } boardS(sp, b, { docked:dock(n), o:first ? seg(G.e, .35, .9) : 1 });
  }
  /* one amount in the middle, and three it could go with */
  function mateS(sp, b, m, got, o){
    const u = G.u, op = o == null ? 1 : o; if(op < .01) return; const ord = shufBy(S.q, ["r", "t", "x"], "mt"), y0 = b.y + b.h * .24, y1 = b.y + b.h * .66, X = i => b.x + b.w * (i + .5) / 3, x0 = b.x + b.w / 2; let s = "";
    ord.forEach((z, i) => { const t = got[z] || 0; s += `<path d="M${f1(x0)} ${f1(y0)}L${f1(X(i))} ${f1(y1)}" stroke="${t > .01 ? COL.ans : COL.faint}" stroke-width="${t > .01 ? 4 : 2.4}"${t > .01 ? "" : ` stroke-dasharray="6 6"`} fill="none"/>`; }); sp.push(rawS("ml", s, { z:0, o:op }));
    const fs = Math.min(u * 1.5, b.w / 3 / 5.2), c1 = chipS(sp, "m0", x0, y0, A_(...m.b), { fs:fs * 1.1, o:op }); ord.forEach((z, i) => { const t = got[z] || 0; chipS(sp, "m" + z, X(i), y1, A_(...m[z]), { fs, c:t > .01 ? COL.ans : COL.line, f:t > .01 ? "#f0fdf4" : "#fff", o:op }); });
  }
  function pMate(sp, k, b){
    const m = S.R.m, id = G.card ? "" : idAt(k), P = S.R.P, a = S.votes.mr != null, c = S.votes.mt != null, fade = (i, o) => { const s0 = []; pairS(s0, b, P[i], 1); s0.forEach(s => { s.k = `${i}_${s.k}`; s.o = (s.o == null ? 1 : s.o) * o; if(s.o > .01) sp.push(s); }); };
    if(id === "p0" || id === "p1"){ const i = +id[1], o = 1 - seg(G.e, 0, .35), s0 = []; mateS(sp, b, m, i ? { r:1, t:1 } : { r:1 }, o); pairS(s0, b, P[i], seg(G.e, .3, 1)); s0.forEach(s => { s.k = `${i}_${s.k}`; sp.push(s); }); return; }
    const back = (id === "mt" || id === "dec") && G.e < 1; if(back) fade(id === "mt" ? 0 : 1, 1 - seg(G.e, 0, .4)); const o = back ? seg(G.e, .35, .9) : 1;
    if(id === "dec"){ boardS(sp, b, { docked:[[P[0], "stack", 0], [P[1], "line", 1]], o }); return; }
    mateS(sp, b, m, id === "mr" ? { r:a ? 1 : 0 } : id === "mt" ? { r:1, t:c ? 1 : 0 } : {}, o);
  }
  /* a pair as it really is: two bars made of the same boxes, or one line with an amount above it and one below. t from 0 to 1 */
  function pairS(sp, b, p, t){
    const u = G.u;
    if(p.k === "t"){
      const [sa, sb] = p.s, same = near0(sa, p.a[0]) && near0(sb, p.b[0]), q = seg(t, .55, 1), win = Math.max(p.b[0], sb);
      rateS(sp, b, { n:p.n, win, z0:"0", pts:[{ k:"p", v:p.b[0], ta:A_(...p.a), tb:A_(...p.b), o:seg(t, 0, .4) }].concat(same ? [] : [{ k:"s", v:sb, ta:A_(sa, p.a[1]), tb:A_(sb, p.b[1]), ca:COL.ans, cb:COL.ans, o:q }]), top:3.6, bot:4 }); return;
    }
    const { V, z, u:un, s } = p.R, C = [CB.b, CB.d], H = [1.6, 3.2, 1.5, 3.2, 1.6, 2.6], Y = rows(b, H, .3), zz = Y[Y.length - 1], h = Math.min(3.2 * u * zz, u * 4.6), cv = p.k === "c" ? seg(t, .3, .5) : 1, cut = p.k === "c" ? seg(t, .5, .8) : seg(t, .2, .7), lab = i => p.k === "c" ? cv > .5 ? A_(i ? s.b : s.a, un) : A_(...(i ? p.b : p.a)) : A_(...(i ? p.b : p.a)), sumT = p.sum && G.wide && !G.card ? p.sum : "", room = sumT ? txW(sumT, u * 1.12, "ui") + u * 2.4 : 0, mx = Math.max(...V);
    const L = layB({ x:b.x, y:b.y, w:b.w - room, h:b.h }, p.n, V.map((v, i) => [v, lab(i).length > A_(...(i ? p.b : p.a)).length ? lab(i) : A_(...(i ? p.b : p.a))]), mx, { cap:.28 }), sc = Math.min(L.s, u * 6), F = [0, 1].map(i => amtF(L.x, sc, Y[1 + 2 * i], h));
    F.forEach((f, i) => { boxS(sp, "w" + i, f, 1, V[i], C[i], { o:(1 - cut) * seg(t, 0, .2) }); boxS(sp, "b" + i, f, V[i], 1, C[i], { o:cut }); nameS(sp, "n" + i, f, p.n[i], L, C[i], seg(t, 0, .2)); endS(sp, "e" + i, f, V[i], lab(i), p.k === "c" && cv > .5 && lab(i) !== A_(...(i ? p.b : p.a)) ? COL.ans : C[i], { o:seg(t, 0, .2) }); });
    if(sumT){ const x = Math.max(...V.map((v, i) => F[i].X(v) + u * .6 + txW(lab(i), u * 1.2, "ui"))) + u * .4; braceS(sp, "sb", x, F[0].y, F[1].y + h, COL.line, seg(t, .7, 1)); capS(sp, "st", x + u * 1.1, (F[0].y + F[1].y + h) / 2 + u * .4, sumT, { a:"start", fs:u * 1.12, c:COL.line, o:seg(t, .7, 1), z:3 }); }
    const nn = near0(s.a, V[0]), r0 = [tS(vs(s.a, 3)), tS(":"), tS(vs(s.b, 3))]; foot(sp, b, Y[5] + u * 1.5, (nn ? [] : r0.concat([tS("=")])).concat([tS(RTt(...V), COL.ans)]), seg(t, .75, 1), "pf");
    if(!nn && !G.card){ const tx = `1 box = ${A_(z, un)}`; capS(sp, "bx1", b.x + b.w / 2, Y[4] + u * .9, tx, { fs:u * 1.05, c:COL.times, o:seg(t, .75, 1) }); }
  }

  /* ---------------- tabs 2 and 3: pairs of amounts on one line ---------------- */
  /* where a pair is that the class slides back: from, on its way, let go too early, or there */
  function slV(k, id){
    const i = IDX[id], s = ST[i].slide, v = S.votes[id]; if(k < i) return s.from;
    if(k === i){ if(S.drag && S.drag.sl && k === S.step) return S.drag.v; if(mvOn() && k === S.step) return lerp(S.mv.from, S.mv.to, ease(S.mv.t)); return v == null ? s.from : v === "go" ? s.to : S.slv && S.slv[id] != null ? S.slv[id] : s.from; }
    return k === i + 1 && v !== "go" ? lerp(v == null || !S.slv || S.slv[id] == null ? s.from : S.slv[id], s.to, ease(seg(G.e, 0, .6))) : s.to;
  }
  function slideP(k, id, R, key){
    /* the pair that slides: its marks say “?” on the line that is asked for */
    const s = ST[IDX[id]].slide, v = slV(k, id), at = k === IDX[id], there = near0(v, s.to), top = !!s.line, un = top ? R.u : R.w, val = top ? r6(v * R.r) : v, near = Math.abs(v - s.from) / s.from < .06, known = there ? A_(1, un) : marks() ? A_(Math.round(val * 10) / 10, un) : "?";
    return { p:{ k:key, v, o:1, oa:near ? 0 : 1, ob:near ? 0 : 1, tie:1, ct:COL.times, [top ? "ta" : "tb"]:known, [top ? "tb" : "ta"]:"?", ca:COL.times, cb:COL.times }, v, open:at && S.votes[id] !== "go" && k === S.step };
  }
  function pRate(sp, k, b){
    const q = S.q, R = S.R, K = q.kind, T = v => A_(v, R.u), Bt = v => A_(v, R.w), M = { n:R.n, pts:[], tk:[], jm:[], ac:[] }, card = G.card, one = K === "one" || K === "half" || K === "two", tgt = R.t;
    M.win = K === "half" ? Math.max(1, R.b) : one ? R.b : Math.max(R.b, tgt, K === "stone" ? R.g : 0);
    if(card){ M.top = 2.5; M.bot = 2.7; M.h = 3.4; }
    const e0 = card || k === 0 ? 1 : 1, base = { k:"p", v:R.b, ta:T(R.a), tb:Bt(R.b), o:e0 }; M.pts.push(base);
    if(K === "one"){
      const all = IDX.all != null ? pgC(k, "all", .2, .9) : 0; if(marks()) for(let i = 1; i < R.b; i++) M.tk.push({ v:i, tb:Bt(i), ta:T(r6(R.r * i)), oa:all });
      if(on(k, "sl")){ const Q = slideP(k, "sl", R, "m"), g = rvC(k, "ans"); if(g > .3){ Q.p.ta = T(R.r); Q.p.ca = COL.ans; } M.pts.push(Q.p); M.H = Q; const j = Math.max(rvC(k, "how"), g); if(j > 0) M.jm.push({ v0:R.b, v1:1, w:`÷ ${R.b}`, t:j }); }
    } else if(K === "two"){
      if(on(k, "sl")){ const Q = slideP(k, "sl", R, "m"), g = rvC(k, "ans"), dim = on(k, "sl2") ? 1 - pgC(k, "sl2", 0, .4) : 1; if(g > .3){ Q.p.ta = A_(...R.s); Q.p.ca = COL.ans; } M.pts.push(Q.p); M.H = Q; if(g > 0 && dim > .01) M.jm.push({ k:"a", v0:R.b, v1:1, w:`÷ ${R.b}`, t:g, o:dim }); }
      if(on(k, "sl2")){ const Q = slideP(k, "sl2", R, "n"), g = rvC(k, "ans2"); if(g > .3){ Q.p.tb = A_(...R.o); Q.p.cb = COL.ans; } M.pts.push(Q.p); M.H = Q; if(g > 0) M.jm.push({ k:"b", v0:R.b, v1:R.o1, w:`÷ ${vs(R.a)}`, t:g }); }
    } else if(K === "half"){
      const s1 = on(k, "s1"), g1 = rvC(k, "s1"), g = rvC(k, "ans"), sh = on(k, "sto") ? Math.max(pgC(k, "s1", 0, .5), rvC(k, "sto") * .999) : 0;
      if(!card) M.pts.push({ k:"m", v:1, ta:g > .3 ? T(R.r) : "?", tb:Bt(1), ca:g > .3 ? COL.ans : COL.times, cb:COL.times, o:on(k, "line") ? k === IDX.line ? seg(G.e, .4, .9) : 1 : 0 });
      if(R.m > 1 && sh > 0){ M.pts.push({ k:"s", v:R.st, ta:g1 > .3 ? T(R.sa) : "?", tb:Bt(R.st), ca:g1 > .3 ? COL.ans : COL.step, cb:COL.step, o:sh }); if(g1 > 0) M.jm.push({ k:"a", v0:R.b, v1:R.st, w:`÷ ${R.m}`, t:g1, o:1 - g * .45, lift:R.b - R.st > 1 - R.st ? 3.7 : 1.1 }); }
      if(g > 0) M.jm.push({ k:"b", v0:R.m > 1 ? R.st : R.b, v1:1, w:`× ${R.d}`, t:g, lift:R.m > 1 && 1 - R.st >= R.b - R.st ? 3.7 : 1.1 }); if(!card){ M.top = 7.2; M.bot = 7.3; }
    } else {
      const H = sides(q, R), f = H.f, g = rvC(k, "ans"), W1 = K === "pick" && q.w, know = f ? T(R.ta) : Bt(tgt), got = f ? Bt(tgt) : T(R.ta), o = card ? 1 : on(k, "line") ? k === IDX.line ? seg(G.e, .4, .9) : 1 : 0;
      M.pts.push({ k:"t", v:tgt, ta:f ? know : g > .3 ? got : "?", tb:f ? g > .3 ? got : "?" : know, ca:!f && g > .3 ? COL.ans : f ? COL.times : COL.times, cb:f && g > .3 ? COL.ans : COL.times, o });
      const ac = rvC(k, W1 ? "way" : "acr"), ck = K === "pick" ? pgC(k, "chk", .2, .8) : pgC(k, "chk", .2, .8), dimJ = 1 - .72 * Math.max(ac * (W1 ? 0 : 1), 0);
      if(K === "along"){ const j = Math.max(g, rvC(k, "how")); if(j > 0) M.jm.push({ k:"a", v0:R.b, v1:tgt, w:`× ${q.m}`, t:j, o:dimJ }); }
      if(K === "stone"){ const sh = Math.max(pgC(k, "s1", 0, .5), rvC(k, "sto") * .999), g1 = rvC(k, "s1"); if(sh > 0) M.pts.push({ k:"s", v:R.g, ta:f || g1 > .3 ? T(R.sa) : "?", tb:f ? g1 > .3 ? Bt(R.g) : "?" : Bt(R.g), ca:!f && g1 > .3 ? COL.ans : COL.step, cb:f && g1 > .3 ? COL.ans : COL.step, o:sh }); if(g1 > 0) M.jm.push({ k:"a", v0:R.b, v1:R.g, w:`÷ ${R.m}`, t:g1, o:(1 - g * .45) * dimJ, lift:R.b > tgt ? 3.7 : 1.1 }); if(g > 0) M.jm.push({ k:"b", v0:R.g, v1:tgt, w:`× ${R.k}`, t:g, o:dimJ, lift:R.b > tgt ? 1.1 : 3.7 }); if(!card){ M.top = 7.2; M.bot = 7.3; } }
      if(K === "pick" && !q.w && g > 0) M.jm.push({ k:"a", v0:R.b, v1:tgt, w:`× ${recT(R.m)}`, t:g });
      const aw = `× ${recT(R.r)}`; if(ac > 0) M.ac.push({ k:"a", v:R.b, w:aw, t:ac });
      if(W1){ if(g > 0) M.ac.push({ k:"b", v:tgt, w:aw, t:g }); if(ck > 0) M.jm.push({ k:"a", v0:R.b, v1:tgt, w:`× ${recT(R.m)}`, t:ck }); }
      else if(K === "pick"){ if(ck > 0) M.ac.push({ k:"a", v:R.b, w:aw, t:ck }, { k:"b", v:tgt, w:aw, t:ck }); }
      else if(ck > 0) M.ac.push({ k:"b", v:tgt, w:f ? `÷ ${recT(R.r)}` : aw, dn:!!f, t:ck });
    }
    if(M.ac.length){ const lo = Math.min(R.b, tgt); M.ac.forEach(z => { z.left = near0(z.v, lo); }); }   // the words on the first arrow go to its left, so they never meet the words on the second
    const D = rateS(sp, b, M); if(k === S.step && !card) G.D = Object.assign({ win:M.win }, D);
    if(M.H && M.H.open) hd(sp, "sl", D.X(M.H.v / M.win), D.y, COL.times);
  }

  /* ---------------- a table on the board ---------------- */
  function bigT(sp, key, b, names, cols, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op < .01) return; const n = cols.length, fs0 = u * 1.45, lw = Math.max(...names.map(t => txW(t, u * 1.05, "ui"))) + u * .9, cw0 = Math.max(...cols.flat().filter(x => typeof x === "string").map(t => txW(t, fs0, "ui"))) + u * 1.3, z = Math.min(1, b.w / (lw + n * cw0)), cw = cw0 * z, fs = fs0 * z, rh = u * 2.9 * Math.min(1, z * 1.15), H = rh * names.length, x0 = b.x + (b.w - lw * z - n * cw) / 2 + lw * z, y0 = o.y != null ? o.y : b.y + (b.h - H) * .36; let s = "";
    cols.forEach((c, i) => { names.forEach((_, j) => { s += `<rect x="${f1(x0 + i * cw)}" y="${f1(y0 + j * rh)}" width="${f1(cw)}" height="${f1(rh)}" fill="${o.hot === i ? "#fce7f3" : "#fff"}" stroke="${COL.soft}" stroke-width="1.8"/>`; }); }); sp.push(rawS(key, s, { z:1, o:op }));
    names.forEach((t, j) => capS(sp, `${key}n${j}`, x0 - u * .5, y0 + rh * (j + .5) + u * .36, t, { a:"end", fs:u * 1.05 * z, c:(o.cn || [CB.b.i, CB.d.i])[j] || COL.ink, o:op })); cols.forEach((c, i) => c.forEach((t, j) => { if(t) capS(sp, `${key}c${i}_${j}`, x0 + (i + .5) * cw, y0 + rh * (j + .5) + fs * .35, t, { fs, c:o.hot === i ? COL.unk : COL.ink, o:op, halo:false }); }));
    return y0 + H;
  }
  function pOdd(sp, k, b){
    const R = S.R, q = S.q, T = R.T, A = v => A_(v, R.u), B = v => A_(v, R.w), lean = pgC(k, "lean", 0, 1), hot = !G.card && S.votes.odd != null && on(k, "odd") ? q.j : -1, tab = 1 - seg(lean, 0, .3);
    if(tab > .01) bigT(sp, "ot", b, R.n, T.map(z => [A(z[0]), B(z[1])]), { o:tab, hot }); if(lean <= .2) return;
    const fx = rvC(k, "fix"), ok = r6(q.r * T[q.j][1]), at = lerp(T[q.j][0], ok, fx) / q.r; rateS(sp, b, { n:R.n, win:Math.max(...T.map(z => z[1]), ...T.map(z => z[0] / q.r)), pts:T.map((z, i) => ({ k:"o" + i, v:z[1], ta:i === q.j && fx > .5 ? A(ok) : A(z[0]), tb:B(z[1]), ca:i === q.j ? fx > .5 ? COL.ans : COL.unk : CB.b.c, cb:i === q.j ? fx > .5 ? COL.ans : COL.unk : CB.d.c, vt:i === q.j && fx < .999 ? at : null, ct:i === q.j ? COL.unk : COL.soft, o:seg(lean, .3, .8) })) });
  }

  /* ---------------- tab 4: every mark gets a new name ---------------- */
  /* v is counted in the smaller of the two bottom units */
  function pNm(sp, k, b){
    const q = S.q, R = S.R, { ua, ub, va, vb, sh, lo, a2, n60, sml, big } = R, r = q.r, na = rvC(k, "na"), nb = rvC(k, "nb"), card = G.card, C = R.C, K = R.k, M = { n:C.n, pts:[], tk:[], jm:[] }, e1 = pgC(k, "s1", 0, 1), e2 = pgC(k, "s2", 0, 1), tA = (v, u) => A_(v, u);
    if(card){ M.top = 2.5; M.bot = 2.7; M.h = 3.4; }
    if(IDX.t36 != null && !card && k >= IDX.t36){ const t = pgC(k, "t36", .1, .7), X = trio(q); bigT(sp, "pt", b, ["m/s", "km/h"], X.map(x => [vs(x, 2), vs(r6(x * 3.6), 2)]), { o:t, cn:[COL.ink, COL.ink] }); if(t > .9) return; const s0 = []; pNmLines(s0, k); s0.forEach(s => { s.o = (s.o == null ? 1 : s.o) * (1 - seg(G.e, 0, .4)); if(s.o > .01) sp.push(s); }); return; }
    pNmLines(sp, k);
    function pNmLines(sp, k){
      if(!lo){
        /* the pair at 1 of the old unit, then 60 times closer, once or twice */
        const zoom = e => seg(e, .52, .95), slide = e => ease(seg(e, .04, .42)), w1 = K / 60, w2 = K / 3600, win = K * Math.pow(1 / 60, zoom(e1) + zoom(e2)); M.win = win;
        const topA = v => na > .5 || !a2 ? tA(v, va) : tA(renIf(v, va, ua), ua);
        M.pts.push({ k:"p", v:K, ta:a2 && na > .5 ? tA(R.A, va) : tA(r, ua), tb:nb > .5 ? tA(K, sml) : tA(1, ub), sa:a2 ? tA(r, ua) : "", osa:na, sb:n60 ? tA(1, ub) : "", osb:nb, ca:na > .5 ? COL.ans : CB.b.c, cb:nb > .5 ? COL.ans : CB.d.c });
        [.25, .5, .75].forEach(f => M.tk.push({ v:K * f, o:.7 }));
        if(on(k, "s1")){ const g = rvC(k, "s1"), v = lerp(K, w1, slide(e1)), v1 = r6(R.A / 60), sec = n60 === 2; M.pts.push({ k:"m", v, ta:g > .3 ? topA(v1) : "?", tb:sec ? tA(60, sml) : tA(1, vb), sb:sec ? "1 min" : "", ca:g > .3 ? COL.ans : COL.times, cb:COL.times, ct:COL.times, oa:seg(e1, .18, .3), ob:seg(e1, .18, .3), osb:seg(zoom(e1), .3, .7), tie:1 }); const jo = 1 - seg(zoom(e1), 0, .3); if(jo > .01) M.jm.push({ k:"a", v0:K, v1:w1, w:"÷ 60", t:slide(e1), o:jo }); M.zc = e1; }
        if(on(k, "s2")){ const g = rvC(k, "s2"), v = lerp(w1, w2, slide(e2)); M.pts.push({ k:"n", v, ta:g > .3 ? topA(R.ans) : "?", tb:tA(1, sml), ca:g > .3 ? COL.ans : COL.times, cb:COL.times, ct:COL.times, oa:seg(e2, .18, .3), ob:seg(e2, .18, .3), tie:1 }); const jo = 1 - seg(zoom(e2), 0, .3); if(jo > .01) M.jm.push({ k:"b", v0:w1, v1:w2, w:"÷ 60", t:slide(e2), o:jo }); M.zc = e2; }
      } else {
        const zoom = e => seg(e, .04, .48), hop = e => ease(seg(e, .5, .92)), win = Math.pow(60, zoom(e1) + zoom(e2)), v1 = r6(r * 60), v2 = r6(v1 * 60); M.win = win;
        M.pts.push({ k:"p", v:1, ta:tA(r, ua), tb:tA(1, ub), o:1 - seg(zoom(e2), .1, .6) }); [.25, .5, .75].forEach(f => { M.tk.push({ v:f * Math.pow(60, n60 && k >= IDX.s1 ? k >= (IDX.s2 == null ? 1e9 : IDX.s2) ? 2 : 1 : 0), o:.7 * (on(k, "s1") && G.e < 1 && (k === IDX.s1 || k === IDX.s2) ? seg(G.e, .6, 1) : 1) }); });
        const last = n60 === 2 ? "s2" : "s1", end = (id, v, val, e, key) => { const g = rvC(k, id), L = id === last, fin = L && a2 && na > .5, h = hop(e); M.pts.push({ k:key, v, ta:fin ? tA(R.ans, va) : g > .3 ? tA(val, ua) : "?", tb:L ? tA(1, vb) : tA(60, sml), sb:L ? tA(n60 === 2 ? 3600 : 60, sml) : "1 min", osb:id === "s1" && n60 === 2 ? 1 - seg(zoom(e2), 0, .4) : 1, sa:L && a2 ? tA(val, ua) : "", osa:L ? na : 0, ca:g > .3 ? COL.ans : COL.times, cb:COL.times, ct:COL.times, o:h, tie:1 }); M.jm.push({ k:key, v0:v / 60, v1:v, w:"× 60", t:h, o:id === "s1" && n60 === 2 ? 1 - zoom(e2) : 1 }); };
        if(on(k, "s1")){ end("s1", 60, v1, e1, "m"); M.zf = e1; } if(on(k, "s2")){ end("s2", 3600, v2, e2, "n"); M.zf = e2; }
      }
      rateS(sp, b, M); if(card) return; const z = M.zc != null ? seg(M.zc, .6, .95) : M.zf != null ? seg(M.zf, .1, .45) : 0, at = k === IDX.s1 || k === IDX.s2; if(z > .01 && at) capS(sp, "zm", b.x + b.w / 2, b.y + b.h - G.u * .5, M.zc != null ? "60 times closer" : "60 times further out", { c:COL.times, fs:G.u * 1.05, o:z });
    }
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => cardFig(w, h, u), prb = h => `<div class="prb">${h}</div>`, A = v => AH(v, R.u), B = v => AH(v, R.w), ln = () => fig(440, 150, 11);
    if(K === "sort") return q.st === "own" ? { t:R.t, s:"Stack or line up?", slot:prb(two_(R.P[0])), fig:fig(440, 116, 11), note:"Does one box fit both, or do they line up, one above and one below?" } : q.st === "tr" ? { t:R.t, s:"Stack or line up?", slot:prb("Each one gives you two amounts. Some of them look like one thing and are really the other."), fig:fig(440, 116, 11), note:"Does one box fit both, or do they line up, one above and one below?" } : { t:R.t, s:"Stack or line up?", slot:prb(R.x), note:"Which of these amounts can you stack, and which line up?" };
    if(K === "mate") return { t:R.t, s:"Make a ratio, then make a rate", slot:prb(`${R.m.s} ${shufBy(q, [0, 1, 2], "mt").map(i => R.m.w[i]).join(" ")}`), note:`The same ${AH(...R.m.b)} can be in a ratio and in a rate.` };
    if(K === "one" || K === "half") return { t:R.C.t, s:"What goes with 1?", slot:prb(R.C.s(A(R.a), B(R.b))), fig:ln(), note:`What goes with ${B(1)}?` };
    if(K === "two") return { t:R.C.t, s:"Two unit rates", slot:prb(R.C.s(A(R.a), B(R.b))), fig:ln(), note:`What goes with ${B(1)}? And what goes with ${nw(R.u === "$" ? "$1" : `1 ${R.u}`)}?` };
    if(K === "along" || K === "stone" || K === "pick"){ const H = sides(q, R); return { t:R.C.t, s:K === "pick" ? "Along or across?" : "Along, then across", slot:prb(`${R.C.s(A(R.a), B(R.b))}`), fig:ln(), note:H.q }; }
    if(K === "odd") return { t:R.C.t, s:"Which one doesn’t fit?", slot:prb(`${listAnd(R.T.map(z => `${A(z[0])} for ${B(z[1])}`))}.`), note:"Three of these are at the same rate. One of them isn’t." };
    return { t:R.C.t, s:"New names for the marks", slot:prb(R.C.s(AH(q.r, q.ua), AH(1, q.ub)).replace(/^(.)/, z => z)), fig:ln(), note:`What is ${rS(q.r, q.ua, q.ub)} in ${nw(`${q.va}/${q.vb}`)}?` };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  /* tab 1: things from one day. Any two of them make a ratio or a rate */
  const POOL = [
    { t:"A bus trip", L:[[24, "$", "for a ticket", "Ticket"], [240, "km", "driven", "Driven"], [60, "km", "of it on small roads", "Small roads"], [80, "L", "of fuel", "Fuel"], [3, "h", "driving", "Driving"], [45, "min", "stopped", "Stopped"]] },
    { t:"A cooking class", L:[[12, "$", "of cheese", "Cost"], [500, "g", "of cheese", "Cheese"], [2, "kg", "of flour", "Flour"], [250, "mL", "of cream", "Cream"], [1, "L", "of milk", "Milk"], [40, "min", "in the oven", "Oven"]] },
    { t:"A fun run", L:[[5, "$", "to enter", "Entry"], [6, "km", "of running", "Run"], [400, "m", "of walking", "Walk"], [750, "mL", "of water", "Water"], [30, "min", "running", "Running"], [90, "s", "resting", "Resting"]] }
  ];
  const redP = (a, b) => { const g = gcd(Math.round(a * 100), Math.round(b * 100)); return [r6(a * 100 / g), r6(b * 100 / g)]; };
  function poolPair(L){ const P = POOL[L.p].L, [i, j] = [L.i, L.j].sort((x, y) => x - y), a = P[i], b = P[j]; if(a[1] === b[1] || kindU(a[1]) === kindU(b[1])){ const p = (a[1] === b[1] ? pR(a[0], b[0], a[1], [a[3], b[3]], "", null) : pC(a[0], a[1], b[0], b[1], [a[3], b[3]], "")); p.R = ratioOf(p); return p; } const s = redP(a[0], b[0]); return pT_(a[0], a[1], b[0], b[1], [a[3], b[3]], s); }
  const nSt = v => { const L = [.01, .02, .05, .1, .2, .25, .5, 1, 2, 5, 10, 20, 50, 100].filter(s => isInt(r6(v / s)) && v / s >= 5); return L.length ? L[L.length - 1] : v; };
  /* tab 4: the units each line can have, and one press of the button, in the smallest units */
  const FAM = { km:["km", "m"], m:["km", "m"], cm:["m", "cm"], L:["L", "mL"], mL:["L", "mL"], $:["$", "c"], c:["$", "c"] }, FAB = { h:["h", "min", "s"], min:["h", "min", "s"], s:["h", "min", "s"], kg:["kg", "g"] };
  const baseR = (r, a, b) => r * (UN[a] ? UN[a][1] : 1) / UN[b][1], fromR = (x, a, b) => r6(x / (UN[a] ? UN[a][1] : 1) * UN[b][1]);
  const STP4 = { car:[9, "km", "h"], train:[9, "km", "h"], run:[.5, "m", "s"], bike:[3, "km", "h"], tap:[.6, "L", "min"], pay:[3, "$", "h"], heart:[6, "beats", "min"], print:[6, "pages", "min"], type:[6, "words", "min"], down:[1, "MB", "s"], apple:[.5, "$", "kg"] };
  function firstLive(){
    const q = S.q, R = S.R, t = S.set.tab, K = q.kind;
    if(t === 1){ const p = K === "mate" ? 2 : { bus:0, zoo:0, phone:0, muesli:1, fruit:1, paint:1, pond:1, run:2, net:2, tr:0, own:1 }[q.st] || 0; return { p, i:[4, 1, 1][p], j:[5, 2, 2][p], ch:null }; }
    if(t === 2 || t === 3){
      const C = R.C, c0 = K === "odd" ? [R.T[0][0], R.T[0][1]] : [R.a, R.b], a = q.j === 0 ? R.T[1][0] : c0[0], b = q.j === 0 ? R.T[1][1] : c0[1];
      if(t === 3) return { a, b, L:[[a, b, ""]], sel:0, ch:null };
      const sb = isInt(b) ? b >= 16 ? 2 : 1 : isInt(r6(b * 2)) ? .5 : .25, sa = R.u === "$" ? a >= 40 ? 2 : .5 : a >= 100 ? 10 : a >= 40 ? 2 : 1; return { a, b, x:b, sa, sb, a0:a, b0:b, mb:Math.max(b * 2, 6), ma:Math.max(a * 3, 20), ch:null };
    }
    const st = STP4[q.c] || [q.r / 8, q.ua, q.ub], x = baseR(q.r, q.ua, q.ub); return { x, x0:x, st:baseR(...st), ua:q.va, ub:q.vb, A:FAM[q.ua] || [q.ua], B:FAB[q.ub] || [q.ub], ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const rL = L => r6(L.a / L.b), smA = (v, u) => { let g = 0; while(v < 1 && SMU[u] && g++ < 3){ const w = SMU[u]; v = v * UN[u][1] / UN[w][1]; u = w; } return [v, u]; }, about = (v, u) => isInt(r6(v * (u === "$" ? 100 : 1000))) ? A_(v, u) : `≈ ${u === "$" ? money(v) : `${vs(v, v < 1 ? 3 : 2)}\u00a0${u}`}`, aboutH = (v, u) => nw(about(v, u));
  /* where the pair can stop while it is dragged */
  const xSt = L => L.b > 30 ? 1 : L.b > 12 ? .5 : L.b > 4 ? .25 : .1, val4 = L => fromR(L.x, L.ua, L.ub);
  /* the last few pairs: as many as there is room for in the table */
  const lastC = L => { const C = L.L.slice(-4), w = c => Math.max(vs(c[0], 4).length, vs(c[1], 4).length, /pair/.test(c[2]) ? 5 : 0); return C.length > 3 && C.reduce((a, c) => a + w(c), 0) > 11 ? C.slice(C.slice(1).reduce((a, c) => a + w(c), 0) > 13 ? 2 : 1) : C.length === 3 && C.reduce((a, c) => a + w(c), 0) > 13 ? C.slice(1) : C; };
  const LIVEP = {
    1:(sp, k, b, L) => pairS(sp, b, poolPair(L), 1),
    2:(sp, k, b, L) => {
      const R = S.R, r = rL(L), at = near0(L.x, L.b), M = { n:R.n, win:L.b, pts:[{ k:"p", v:L.b, ta:A_(L.a, R.u), tb:A_(L.b, R.w) }], tk:[] }; if(L.b <= 12) for(let i = 1; i < L.b; i++) M.tk.push({ v:i, o:.7 });
      if(!at) M.pts.push({ k:"x", v:L.x, ta:about(r6(r * L.x), R.u), tb:A_(L.x, R.w), ca:COL.times, cb:COL.times, ct:COL.times }); const D = rateS(sp, b, M); G.D = Object.assign({ win:L.b }, D); hd(sp, "x", D.X(L.x / L.b), D.y, COL.times);
    },
    3:(sp, k, b, L) => {
      const R = S.R, C = lastC(L), n = C.length - 1, win = Math.max(...C.map(c => c[1])), M = { n:R.n, win, pts:C.map((c, i) => ({ k:"m" + (L.L.length - C.length + i), v:c[1], ta:A_(c[0], R.u), tb:A_(c[1], R.w), ca:i === n ? COL.ans : COL.muted, cb:i === n ? COL.ans : COL.muted })), jm:[] }; if(n > 0 && C[n][2] && !/pair/.test(C[n][2])) M.jm.push({ k:"j", v0:C[n - 1][1], v1:C[n][1], w:C[n][2], t:1 }); rateS(sp, b, M);
    },
    4:(sp, k, b, L) => { const v = val4(L), u = L.ua, half = L.ub; rateS(sp, b, { n:S.R.C.n, win:1, pts:[{ k:"p", v:1, ta:about(v, u), tb:A_(1, half), ca:COL.ans, cb:COL.ans }], tk:[{ v:.5, ta:about(r6(v / 2), u), tb:half === "h" ? "30 min" : half === "min" ? "30 s" : `½\u00a0${half}` }, { v:.25, o:.7 }, { v:.75, o:.7 }] }); }
  };

  /* things to make. Each one is found by looking through what the buttons can do, so it can be done */
  const forP = p => { const [a, b] = p.s; return b === 1 ? `${AH(a, p.a[1])} for each ${unW(p.b[1], 1)}` : `${AH(a, p.a[1])} for each ${AH(b, p.b[1])}`; };
  const allP = L => { const n = POOL[L.p].L.length, o = []; for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++) o.push(Object.assign({}, L, { i, j })); return o; };
  const reach3 = L => { const seen = new Map([[r6(L.b), 0]]); let F = [r6(L.b)]; for(let d = 1; d <= 3; d++){ const N = []; F.forEach(b => MV.forEach(m => { const z = r6(b * m[1]); if(okM(L, z) && !seen.has(z)){ seen.set(z, d); N.push(z); } })); F = N; } return seen; };
  const CH = {
    1:[() => { const L0 = needLive(), z = pick(allP(L0).filter(x => poolPair(x).k !== "t")), V = poolPair(z).R.V; return { h:`Find two amounts that make the ratio <b>${RT(...V)}</b>.`, chk:L => { const p = poolPair(L); return p.k !== "t" && eqR(p.R.V, V); } }; },
       () => { const L0 = needLive(), z = pick(allP(L0).filter(x => poolPair(x).k === "t" && poolPair(x).s[1] <= 60)), p0 = poolPair(z); return { h:`Find the rate <b>${forP(p0)}</b>.`, chk:L => { const p = poolPair(L); return p.k === "t" && p.a[1] === p0.a[1] && p.b[1] === p0.b[1] && near0(p.s[0], p0.s[0]) && near0(p.s[1], p0.s[1]); } }; },
       () => ({ h:"Find two amounts that stack <b>only after you change a unit</b>.", chk:L => poolPair(L).k === "c" }),
       () => { const L0 = needLive(), a = POOL[L0.p].L[rnd(0, 5)], P = allP(L0).filter(x => POOL[L0.p].L[x.i] === a || POOL[L0.p].L[x.j] === a); return { h:`Find a <b>rate</b> that uses the ${AH(a[0], a[1])}.`, chk:L => { const q = POOL[L.p].L; return poolPair(L).k === "t" && (q[L.i] === a || q[L.j] === a); } }; }],
    2:[() => { const L0 = needLive(), R = S.R, r = pick([.5, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20, 40, 60].filter(r => { const x = r / rL(L0); return x > .4 && x < 2.5 && !near0(x, 1) && (R.u === "$" || !cntR(R.u) || isInt(r)); })); if(!r) return { h:"", chk:() => true }; return { h:`Change the pair so that the rate is <b>${rS(r, R.u, R.w)}</b>, but don’t use ${AH(1, R.w)}.`, chk:L => near0(rL(L), r) && !near0(L.b, 1) }; },
       () => { const L0 = needLive(), R = S.R, f = pick([.25, .5, .75, .2, .4, .6, .8]), y = r6(L0.a0 * f); return { h:`Keep ${AH(L0.a0, R.u)} for ${AH(L0.b0, R.w)}. Slide to where the ${R.n[0].toLowerCase()} is <b>${AH(y, R.u)}</b>.`, chk:L => near0(L.a, L0.a0) && near0(L.b, L0.b0) && near0(r6(rL(L) * L.x), y) }; },
       () => { const L0 = needLive(), R = S.R, x = r6(L0.b0 * pick([.25, .5, .75, .2, .4, .6, .8])); return { h:`Keep ${AH(L0.a0, R.u)} for ${AH(L0.b0, R.w)}. Slide to <b>${AH(x, R.w)}</b>.`, chk:L => near0(L.a, L0.a0) && near0(L.b, L0.b0) && near0(L.x, x) }; }],
    3:[() => { const L0 = needLive(), R = S.R, Q = [...reach3(L0)].filter(z => z[1] >= 2 && (isInt(z[0]) || isInt(r6(z[0] * 2)))), z = pick(Q.length ? Q : [[L0.b * 2, 1]]); return { h:`Get to <b>${AH(z[0], R.w)}</b>${z[1] > 1 ? `. It can be done in ${z[1]} moves` : ""}.`, chk:L => L.L.length > 1 && near0(L.L[L.L.length - 1][1], z[0]) }; },
       () => { const L0 = needLive(), R = S.R, r = r6(L0.a / L0.b), Q = [...reach3(L0)].filter(z => z[1] >= 2 && okA(r6(z[0] * r), R.u) && isInt(r6(z[0] * r * 2))), z = pick(Q.length ? Q : [[L0.b * 2, 1]]); return { h:`Get to where the ${R.n[0].toLowerCase()} is <b>${AH(r6(z[0] * L0.a / L0.b), R.u)}</b>.`, chk:L => L.L.length > 1 && near0(L.L[L.L.length - 1][1], z[0]) }; }],
    4:[() => { const L0 = needLive(), us = [], q = S.q; L0.A.forEach(a => L0.B.forEach(b => us.push([a, b]))); const T = []; for(let i = 1; i <= 12; i++) us.forEach(z => { const x = r6(L0.st * i), v = fromR(x, ...z); if(Math.abs(x / L0.x0 - 1) < .9 && !near0(x, L0.x) && isInt(r6(v * 2)) && v >= 1) T.push([x, z, v]); }); if(!T.length) return { h:"", chk:() => true }; const t = pick(T), o = us.filter(z => z[0] !== t[1][0] || z[1] !== t[1][1]), w = pick(o.length ? o : us); return { h:`Make it <b>${rS(t[2], ...t[1])}</b>, but leave the picture in ${unW(w[0], 2)} and ${unW(w[1], 2)}.`, chk:L => L.ua === w[0] && L.ub === w[1] && Math.abs(L.x - t[0]) < 1e-6 * t[0] }; }]
  };
  function can(t, c){
    const L = needLive(), ok = z => c.chk(Object.assign({}, L, z));
    if(t === 1) return allP(L).some(ok);
    if(t === 2){ for(let b = L.sb; b <= L.mb + 1e-9; b = r6(b + L.sb)) for(let a = L.sa; a <= L.ma + 1e-9; a = r6(a + L.sa)) if(ok({ a, b, x:b })) return true; for(let x = xSt(L); x <= L.b0 + 1e-9; x = r6(x + xSt(L))) if(ok({ a:L.a0, b:L.b0, x })) return true; return false; }
    if(t === 3) return [...reach3(L).keys()].some(b => ok({ L:[[0, 0, ""], [r6(b * L.a / L.b), b, ""]] }));
    return L.A.some(a => L.B.some(b => { for(let i = 1; i <= 40; i++) if(ok({ ua:a, ub:b, x:r6(L.st * i) })) return true; return false; }));
  }
  function newChal(L, t){ for(let i = 0; i < 60; i++){ const c = pick(CH[t])(); if(c.h && !c.chk(L) && !(L.ch && L.ch.h === c.h) && can(t, c)) return c; } return null; }

  /* the moves in tab 3: [name, what the pair is multiplied by] */
  const MV = [["× 2", 2], ["× 3", 3], ["× 5", 5], ["× 10", 10], ["÷ 2", 1 / 2], ["÷ 3", 1 / 3], ["÷ 5", 1 / 5], ["÷ 10", 1 / 10]];
  const okM = (L, b) => { const a = r6(b * L.a / L.b), R = S.R; return b >= L.b / 40 - 1e-9 && b <= L.b * 40 + 1e-9 && isInt(r6(b * 100)) && (R.u === "$" ? isInt(r6(a * 100)) : isInt(r6(a * 100))) && Math.abs(a / L.a - b / L.b) < 1e-6 && (!cntR(R.w) || isInt(b)) && (!cntR(R.u) || isInt(a)); };
  function liveCard(){
    const L = needLive(), t = S.set.tab, R = S.R, c = L.ch, done = c && c.chk(L), chal = chalB(L, c && c.h, done), nm = (i, x) => `<span class="${i ? "cB" : "cA"}">${x}</span>`;
    if(t === 1){ const P = POOL[L.p], p = poolPair(L); return `<div class="vHead">${P.t}: choose two</div><div class="pool">${P.L.map((z, i) => chip("pk", i, `${AH(z[0], z[1])} ${z[2]}`, i === L.i || i === L.j ? " on" : "")).join("")}</div>${vsay(p.k === "t" ? `A <b>rate</b>: ${forP(p)}.` : `A <b>ratio</b>: <b>${RT(...p.R.V)}</b>.${p.k === "c" ? " One unit had to change first." : ""}`, p.k === "t" ? "ask" : "good")}${chal}`; }
    if(t === 2){ const r = rL(L), a1 = aboutH(...smA(L.a / L.b, R.u)); return `${stepr("a", nm(0, R.n[0]), AH(L.a, R.u), L.a <= L.sa + 1e-9, L.a >= L.ma - 1e-9)}${stepr("b", nm(1, R.n[1]), AH(L.b, R.w), L.b <= L.sb + 1e-9, L.b >= L.mb - 1e-9)}${vsay(`${a1} for ${AH(1, R.w)}<br>${aboutH(...smA(L.b / L.a, R.w))} for ${AH(1, R.u)}`, "ask")}${chal}`; }
    if(t === 3){ const n = L.L.length - 1, cur = L.L[n], C = lastC(L); return `${tabR(hdN(R), C.map((z, i) => [vs(z[0], 4), vs(z[1], 4), z[2], i === C.length - 1]))}<div class="ovBtns">${MV.map((m, i) => chip("mv", i, m[0], "", !okM(L, r6(cur[1] * m[1])))).join("")}${n ? chip("add", 1, "+ the first pair", "", !okM(L, r6(cur[1] + L.b))) + chip("undo", 1, "Undo") : ""}</div>${chal}`; }
    const v = val4(L), T = (act, L1, on_) => `<div class="ovBtns">${L1.map(u => tog(act + u, u === on_, u)).join("")}</div>`; return `${L.A.length > 1 ? `<div class="vHead">${R.C.n[0]} in</div>${T("ua", L.A, L.ua)}` : ""}<div class="vHead">${R.C.n[1]} in</div>${T("ub", L.B, L.ub)}<div class="bigN">${nw(`${about(v, L.ua)}/${L.ub}`)}</div>${stepr("x", "Change it", "", L.x <= L.st * 1.001, L.x >= L.x0 * 3)}${chal}`;
  }

  /* ---------------- hands on the board ---------------- */
  const reach = () => Math.max(27, G.u * 1.9), nearH = p => G.hd ? Object.keys(G.hd).map(k => [k, dist(p, G.hd[k])]).filter(z => z[1] < reach()).sort((a, b) => a[1] - b[1])[0] : null;
  /* a pair can be held anywhere along the line that joins its marks */
  const onTie = p => { const D = G.D; if(!D || !G.hd) return null; const k = Object.keys(G.hd)[0]; return k && Math.abs(p[0] - G.hd[k][0]) < reach() && Math.abs(p[1] - D.y) < lnU() * 3.2 ? [k] : null; };
  const onCard = p => { const W = G.W1; return !!(W && W.at && Math.abs(p[0] - W.at[0]) < Math.max(26, W.chW / 2 + 6) && Math.abs(p[1] - W.at[1]) < Math.max(24, W.chH * .8)); };
  const putOpen = () => isPut() && S.votes[curId()] !== ST[S.step].put, slOpen = () => isSl() && S.votes[curId()] !== "go", live2 = () => isS(S.step, "live") && S.set.tab === 2;
  function handDown(p){
    if(!liveOn() || mvOn()) return false;
    if(putOpen()){ const W = G.W1; if(!W) return false; if(onCard(p)){ S.drag = { chip:true, at:W.at.slice(), off:[W.at[0] - p[0], W.at[1] - p[1]], over:"", p0:p }; REST.clear(); return true; } const z = placeAt(W, p); if(z){ S.drag = { tap:z, p0:p }; return true; } return false; }
    if(slOpen() || live2()){ if(live2()) needLive(); const h = nearH(p) || onTie(p); if(!h) return false; S.drag = { sl:true, dx:G.hd[h[0]][0] - p[0], v:slOpen() ? slV(S.step, curId()) : needLive().x, live:live2() }; REST.clear(); return true; }
    return false;
  }
  function handMove(p){
    const D = S.drag; if(!D) return; if(D.tap){ if(dist(p, D.p0) > 12) D.tap = "no"; return; }
    if(D.chip){ D.at = [clamp(p[0] + D.off[0], 10, G.W - 10), clamp(p[1] + D.off[1], 10, G.H - 10)]; D.over = G.W1 ? placeAt(G.W1, D.at) || placeAt(G.W1, p) : ""; REST.clear(); return; }
    if(D.sl && G.D){ const f = clamp(G.D.f(p[0] + D.dx), 0, 1), v = f * G.D.win; if(D.live){ const L = needLive(), s = xSt(L); L.x = clamp(r6(Math.round(v / s) * s), s, L.b); } else D.v = Math.max(v, G.D.win * .004); REST.clear(); }
  }
  const flyTo = (from, to) => { REST.clear(); if(reduceMotion) return; S.mv = { from, to, t:0 }; S.run = { mv:true }; wake(); };
  function handUp(){
    const D = S.drag; if(!D) return; S.drag = null; REST.clear(); if(D.live) return;
    if(D.sl){ const id = curId(), s = ST[S.step].slide, f = Math.abs(D.v - s.to) / G.D.win; S.slv = Object.assign({}, S.slv, { [id]:D.v }); if(Math.abs(D.v - s.from) / G.D.win < .02) return; S.putFrom = D.v; vote(f <= (marks() ? .035 : .055) ? "go" : D.v < s.to ? "lo" : "hi"); S.putFrom = null; return; }
    if(isPut()){ const pl = D.chip ? D.over : D.tap !== "no" ? D.tap : "", from = D.chip ? D.at : null; if(pl){ S.putFrom = from; vote(pl); S.putFrom = null; } else if(D.chip) flyTo(from, S.votes[curId()] || "tray"); }
  }
  function handOver(p){ if(!liveOn()) return ""; if(putOpen()) return onCard(p) ? "grab" : G.W1 && placeAt(G.W1, p) ? "pointer" : ""; return (slOpen() || live2()) && (nearH(p) || onTie(p)) ? "grab" : ""; }
  /* a choice on a card moves the card on the board too */
  const onVote0 = onVote, runStep0 = runStep; let putWas = {};
  onVote = function(id, v, first){
    const s = ST[IDX[id]];
    if(s && s.put){ workFit = ""; const w = putWas[id + qKey]; putWas = { [id + qKey]:v }; if(!first && w === v && !S.putFrom) return; flyTo(S.putFrom || (first || !w ? "tray" : w), v); return; }
    if(s && s.slide){ workFit = ""; if(v === "go"){ const from = S.putFrom != null ? S.putFrom : S.slv && S.slv[id] != null && !first ? S.slv[id] : s.slide.from; if(!near0(from, s.slide.to)) flyTo(from, s.slide.to); } return; }
    onVote0(id, v, first);
  };
  runStep = function(dt){ if(S.run && S.run.mv){ if(!S.mv) return false; S.mv.t = Math.min(1, S.mv.t + dt / (typeof S.mv.to === "number" ? 900 : 480)); REST.clear(); if(S.mv.t >= 1){ S.mv = null; return false; } return true; } return runStep0(dt); };
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, d = +v, L = needLive(); REST.clear(); S.mv = null;
    if(act === "chal") L.ch = newChal(L, t);
    else if(t === 1){ if(act === "pk" && d !== L.i && d !== L.j){ L.i = L.j; L.j = d; } }
    else if(t === 2){ if(act === "a") L.a = clamp(r6(L.a + d * L.sa), L.sa, L.ma); else if(act === "b"){ const at = near0(L.x, L.b); L.b = clamp(r6(L.b + d * L.sb), L.sb, L.mb); if(at || L.x > L.b) L.x = L.b; else { const s = xSt(L); L.x = clamp(r6(Math.round(L.x / s) * s), s, L.b); } } }
    else if(t === 3){ const cur = L.L[L.L.length - 1], go = (b, w) => { if(okM(L, b)) L.L = L.L.concat([[r6(b * L.a / L.b), b, w]]).slice(-30); }; if(act === "mv") go(r6(cur[1] * MV[d][1]), MV[d][0]); else if(act === "add") go(r6(cur[1] + L.b), "+ pair"); else if(act === "undo" && L.L.length > 1) L.L = L.L.slice(0, -1); }
    else if(/^ua/.test(act)) L.ua = act.slice(2); else if(/^ub/.test(act)) L.ub = act.slice(2); else if(act === "x"){ const n = L.x / L.st, i = isInt(r6(n)) ? Math.round(n) + d : d > 0 ? Math.ceil(n) : Math.floor(n); L.x = L.st * clamp(i, 1, Math.floor(L.x0 * 3 / L.st)); }
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACR(){ return ACR; },
      get AH(){ return AH; },
      get ALG(){ return ALG; },
      get A_(){ return A_; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CNT(){ return CNT; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DLN(){ return DLN; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DRAWP(){ return DRAWP; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FAB(){ return FAB; },
      get FAM(){ return FAM; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HF(){ return HF; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HS(){ return HS; },
      get IDX(){ return IDX; },
      get KIND(){ return KIND; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LIVEP(){ return LIVEP; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MED1(){ return MED1; },
      get MILD1(){ return MILD1; },
      get MINUS(){ return MINUS; },
      get MIXS(){ return MIXS; },
      get MN(){ return MN; },
      get MT(){ return MT; },
      get MV(){ return MV; },
      get N4(){ return N4; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ODD(){ return ODD; },
      get ONE2(){ return ONE2; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PC_(){ return PC_; },
      get PN(){ return PN; },
      get POOL(){ return POOL; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q_(){ return Q_; },
      get RAD(){ return RAD; },
      get RC(){ return RC; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RT(){ return RT; },
      get RTt(){ return RTt; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGL(){ return SGL; },
      get SMU(){ return SMU; },
      get SPD(){ return SPD; },
      get SPL(){ return SPL; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get ST3(){ return ST3; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP4(){ return STP4; },
      get T1(){ return T1; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TR(){ return TR; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get UN(){ return UN; },
      get UW(){ return UW; },
      get UWR(){ return UWR; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get aA(){ return aA; },
      get aAH(){ return aAH; },
      get aH(){ return aH; },
      get aT(){ return aT; },
      get aX(){ return aX; },
      get about(){ return about; },
      get aboutH(){ return aboutH; },
      get absR(){ return absR; },
      get acrS(){ return acrS; },
      get acrSteps(){ return acrSteps; },
      get addBad(){ return addBad; },
      get allP(){ return allP; },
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
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askR(){ return askR; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get baseR(){ return baseR; },
      get bigT(){ return bigT; },
      get blend(){ return blend; },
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
      get calledBack(){ return calledBack; },
      get can(){ return can; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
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
      get diffK(){ return diffK; },
      get dist(){ return dist; },
      get dnlF(){ return dnlF; },
      get dnlS(){ return dnlS; },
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
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fA(){ return fA; },
      get fB(){ return fB; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fadeF(){ return fadeF; },
      get firstLive(){ return firstLive; },
      get flyTo(){ return flyTo; },
      get foot(){ return foot; },
      get forE(){ return forE; },
      get forP(){ return forP; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frmS(){ return frmS; },
      get fromR(){ return fromR; },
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
      get hcfL(){ return hcfL; },
      get hd(){ return hd; },
      get hdN(){ return hdN; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiV(){ return hiV; },
      get hitB(){ return hitB; },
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
      get kindU(){ return kindU; },
      get labsS(){ return labsS; },
      get lastC(){ return lastC; },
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
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get lineSay(){ return lineSay; },
      get listAnd(){ return listAnd; },
      get listW(){ return listW; },
      get live2(){ return live2; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lnU(){ return lnU; },
      get low1(){ return low1; },
      get lw(){ return lw; },
      get mT(){ return mT; },
      get makeQ(){ return makeQ; },
      get marks(){ return marks; },
      get mateS(){ return mateS; },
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
      get money(){ return money; },
      get mvOn(){ return mvOn; },
      get mxH(){ return mxH; },
      get nP(){ return nP; },
      get nSt(){ return nSt; },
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
      get okA(){ return okA; },
      get okM(){ return okM; },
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
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get overS(){ return overS; },
      get pC(){ return pC; },
      get pE(){ return pE; },
      get pH(){ return pH; },
      get pMate(){ return pMate; },
      get pN(){ return pN; },
      get pNm(){ return pNm; },
      get pOdd(){ return pOdd; },
      get pR(){ return pR; },
      get pRate(){ return pRate; },
      get pSort(){ return pSort; },
      get pT(){ return pT; },
      get pT_(){ return pT_; },
      get pX(){ return pX; },
      get pairS(){ return pairS; },
      get pairT(){ return pairT; },
      get partN(){ return partN; },
      get partOf(){ return partOf; },
      get partW(){ return partW; },
      get pcSay(){ return pcSay; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgC(){ return pgC; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plL(){ return plL; },
      get plS(){ return plS; },
      get placeAt(){ return placeAt; },
      get plain(){ return plain; },
      get plain0(){ return plain0; },
      get planP(){ return planP; },
      get plotAt(){ return plotAt; },
      get poolPair(){ return poolPair; },
      get putAsk(){ return putAsk; },
      get putId(){ return putId; },
      get putOpen(){ return putOpen; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rL(){ return rL; },
      get rP(){ return rP; },
      get rS(){ return rS; },
      get rTx(){ return rTx; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rateS(){ return rateS; },
      get ratioOf(){ return ratioOf; },
      get rawS(){ return rawS; },
      get reach(){ return reach; },
      get reach3(){ return reach3; },
      get readAmt(){ return readAmt; },
      get readNum(){ return readNum; },
      get recT(){ return recT; },
      get redP(){ return redP; },
      get reduceMotion(){ return reduceMotion; },
      get renIf(){ return renIf; },
      get renU(){ return renU; },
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
      get sameU(){ return sameU; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get setW(){ return setW; },
      get sgU(){ return sgU; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideS(){ return sideS; },
      get sides(){ return sides; },
      get signed(){ return signed; },
      get simR(){ return simR; },
      get skewS(){ return skewS; },
      get slOpen(){ return slOpen; },
      get slV(){ return slV; },
      get slideP(){ return slideP; },
      get slideStep(){ return slideStep; },
      get smA(){ return smA; },
      get smU(){ return smU; },
      get spOK(){ return spOK; },
      get spreadX(){ return spreadX; },
      get stepr(){ return stepr; },
      get stepsAlong(){ return stepsAlong; },
      get stepsFor(){ return stepsFor; },
      get stepsHalf(){ return stepsHalf; },
      get stepsMate(){ return stepsMate; },
      get stepsNm(){ return stepsNm; },
      get stepsOdd(){ return stepsOdd; },
      get stepsOne(){ return stepsOne; },
      get stepsPick(){ return stepsPick; },
      get stepsSort(){ return stepsSort; },
      get stepsStone(){ return stepsStone; },
      get stepsTwo(){ return stepsTwo; },
      get stopLive(){ return stopLive; },
      get stripS(){ return stripS; },
      get sumL(){ return sumL; },
      get sumS(){ return sumS; },
      get tS(){ return tS; },
      get tabR(){ return tabR; },
      get tabW(){ return tabW; },
      get tabX(){ return tabX; },
      get temAdd(){ return temAdd; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trio(){ return trio; },
      get tsp(){ return tsp; },
      get two_(){ return two_; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uW(){ return uW; },
      get unW(){ return unW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get val4(){ return val4; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get worthS(){ return worthS; },
      get writeStep(){ return writeStep; },
      get wrongs(){ return wrongs; },
      get xSt(){ return xSt; },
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
   RATES AND THEIR UNITS (ru) — do the amounts stack, what goes with 1,
   how a rate is written, along the line and across it, and the same rate
   in different units. From Can You Stack Them? NESA dot points 7 to 9.
   ===================================================================== */
const dYq = q => CY.derive(q), yC = q => CY.RC[q.c], yA = (q, v) => AH(v, yC(q).a), yB = (q, v) => AH(v, yC(q).b), oneB = q => AH(1, yC(q).b);
/* the model beside a question: the pairs are on the line at Sweet and Mild; at Medium “Stuck?” goes as far as the step before the answer; at Spicy it opens after checking */
const mdY = (q, l, stop, o) => cyQ(q, Object.assign(l === "spicy" ? { after:true } : l === "medium" ? { start:"line", stop:stop || "line" } : { start:"line", stop:stop || "line", help:stop ? [stop] : null }, o || {}));

/* ---------- ratio or rate? ---------- */
function ruSort(level){
  const three = level !== "sweet", q = levR(CY, 1, level, (z, R) => z.kind === "sort" && z.L.length === (three ? 3 : 2) && (level === "sweet" || level === "mild" ? R.P.every(p => p.k !== "c") : R.P.some(p => p.k === "c") || level === "medium" && half(.3)) && R.P.some(p => p.k === "t") && R.P.some(p => p.k !== "t")); if(!q) return null; const R = dYq(q), tr = q.st === "tr";
  const why1 = p => p.k === "t" ? `${lowT(unW(p.a[1], 2))} and ${unW(p.b[1], 2)}: a rate` : p.k === "c" ? `both can be in ${unW(p.R.u, 2)}: a ratio, ${RT(...p.R.V)}` : `both are ${cntR(p.a[1]) && p.a[1] !== p.b[1] ? p.same : unW(p.a[1], 2)}: a ratio, ${RT(...p.R.V)}`;
  return SORTQ({ cat:"ru-rr", key:"sort", q:tr ? "Is each pair a <b>ratio</b> or a <b>rate</b>?" : `${R.x} Is each pair a <b>ratio</b> or a <b>rate</b>?`, sig:[q.st, q.L.join(), JSON.stringify(q.x)].join(), ...cyQ(q, { after:true, land:"dif" }), nudge:"Could both amounts have the same unit?", why:() => `${R.P.map(p => `${tr ? "" : `${AH(...p.a)} and ${AH(...p.b)}, `}${why1(p)}`).map(cap).join(". ")}.` },
    R.P.map(p => [tr ? p.x : `${AH(...p.a)} and ${AH(...p.b)}`, p.k === "t" ? "t" : "r"]), [["r", "Ratio"], ["t", "Rate"]]);
}

/* ---------- what does a rate say? ---------- */
const RUM = [["car", 80], ["car", 60], ["bike", 15], ["tap", 12], ["apple", 4], ["pay", 22], ["type", 45], ["print", 20], ["rope", 3], ["juice", 2.5], ["run", 6], ["down", 12]];
function ruMean(level){
  const [c, r] = pick(RUM), { a, b, n } = CY.RC[c], A = AH(r, a), B1 = AH(1, b), T = rS(r, a, b), be = cntR(a) ? "are" : "is";
  return CH({ cat:"ru-wr", key:"mean", q:`${{ car:"A car goes at", bike:"Zoe rides at", tap:"A tap runs at", apple:"Apples cost", pay:"Leo is paid", type:"Ivy types at", print:"A printer prints at", rope:"Rope costs", juice:"Juice costs", run:"Max runs at", down:"A phone downloads at" }[c]} <b>${T}</b>. What does that tell you?`, sig:c + r, why:() => `The line in ${T} means <b>for each 1</b>, so it is ${A} for each ${B1}.` },
    [[`There ${be} ${A} for each ${B1}`], [`There ${cntR(b) ? "are" : "is"} ${AH(r, b)} for each ${AH(1, a)}`, `The units are the other way round: it is ${A}, not ${AH(r, b)}.`], [`There ${be} ${A} altogether`, `It could be for much more than ${B1}.`], level === "sweet" ? null : ["You need both amounts to tell", `The rate has both: ${A} and ${B1}.`]], 3);
}

/* ---------- what goes with 1? ---------- */
const ruSl = (q, r) => [[r6(q.a * q.b), `That multiplies. Going back to ${plainT(oneB(q))} makes both amounts smaller.`], [r6(q.b / q.a), "That divides the other way round."], [q.a, `That goes with ${plainT(yB(q, q.b))}.`], [r6(q.a - q.b), `You can’t take ${unW(yC(q).b, 2)} away from ${unW(yC(q).a, 2)}.`], [r6(r / 10), "Check the place value."], [r6(r * 10), "Check the place value."]];
function ruOne(level){
  if(level === "medium" || level === "spicy"){
    const q = levR(CY, 2, level, z => z.kind === "half" && isC(z.a / z.b) && (z.c !== "train" || true)); if(!q) return null; const R = dYq(q), C = yC(q), r = r6(R.r), { m, st, sa, d } = R;
    return nA({ cat:"ru-one", key:"half", calc:false, q:`${C.s(yA(q, q.a), yB(q, q.b))} ${C.qa(oneB(q))}`, sig:[q.c, q.a, q.b].join(), ...mdY(q, level, "s1", { land:"ans" }), why:() => m === 1 ? `There are ${d} lots of ${yB(q, q.b)} in ${oneB(q)}, and ${nbH(`${yA(q, q.a)} × ${d}`)} = ${yA(q, r)}.` : `${yB(q, q.b)} is ${wordN(m)} lots of ${yB(q, st)}. ${nbH(`${yA(q, q.a)} ÷ ${m}`)} = ${yA(q, sa)} goes with ${yB(q, st)}. Then × ${d} gives ${yA(q, r)} for ${oneB(q)}.` }, r, C.a,
      [[r6(q.a / m), `That goes with ${plainT(yB(q, st))}.`], [r6(q.a * q.b), `That multiplies. ${q.b < 1 ? `Divide by ${vs(q.b)} instead.` : `Going back to ${plainT(oneB(q))} makes both amounts smaller.`}`], [q.a, `That goes with ${plainT(yB(q, q.b))}.`], [r6(q.b / q.a), "That divides the other way round."], [r6(q.a * d), `${plainT(yB(q, q.b))} isn’t ${plainT(yB(q, st))}. How many of those are there?`], [r6(q.a - q.b), `You can’t take ${unW(C.b, 2)} away from ${unW(C.a, 2)}.`]]);
  }
  const q = levR(CY, 2, level, z => z.kind === "one"); if(!q) return null; const R = dYq(q), C = yC(q), r = r6(R.r);
  return nA({ cat:"ru-one", key:"one", calc:false, q:`${C.s(yA(q, q.a), yB(q, q.b))} ${C.qa(oneB(q))}`, sig:[q.c, q.a, q.b].join(), ...mdY(q, level, level === "sweet" ? "how" : "line", { land:"ans" }), why:() => `Divide both amounts by ${vs(q.b)}: ${nbH(`${yA(q, q.a)} ÷ ${vs(q.b)}`)} = ${yA(q, r)}. So it is ${rS(r, C.a, C.b)}.` }, r, C.a, ruSl(q, r));
}
/* how is it written? */
function ruWrite(level){
  const q = levR(CY, 2, level === "sweet" ? "sweet" : "mild", (z, R) => z.kind === "one" && z.c !== "bus" && z.c !== "tick" && isC(z.b / z.a) !== null); if(!q) return null; const C = yC(q), r = r6(q.a / q.b), Q_ = `${C.s(yA(q, q.a), yB(q, q.b))}`, W = rS(r, C.a, C.b), why = () => `${nbH(`${yA(q, q.a)} ÷ ${vs(q.b)}`)} = ${yA(q, r)} goes with ${oneB(q)}. That is written ${W}.`, up = C.a === "$" ? `${AH(r, C.b)} for each $1` : rS(r, C.b, C.a);
  const M = mdY(q, level, "line", { land:"ans" }), sig = "w" + [q.c, q.a, q.b].join();
  if(level === "sweet") return CH({ cat:"ru-wr", key:"wr", q:`${Q_} Which is the rate?`, sig, ...M, why }, [[W], [up, `That has the units the other way round: ${AH(r, C.b)} for each ${AH(1, C.a)}.`], [rS(q.a, C.a, C.b), `${yA(q, q.a)} goes with ${yB(q, q.b)}, not ${oneB(q)}.`], [yA(q, r), `A rate needs both units: ${yA(q, r)} for each what?`]], 4);
  const U = (a, b) => a === "$" ? `$ for each ${sgU(b)}` : b === "$" ? `${a} for each $1` : `${a}/${b}`;
  return FORMQ({ cat:"ru-wr", key:"wr2", q:`${Q_} Write the rate, with its units.`, sig, ...M, why }, [rowF("The number", Fr_(r, ruSl(q, r))), rowPick("The units", [[U(C.a, C.b)], [U(C.b, C.a), `${yA(q, r)} goes with ${oneB(q)}, so ${unW(C.a, 2)} come first.`], [C.a === "$" ? "just $" : `just ${C.a}`, "A rate needs both units."]])]);
}
/* both of the 1s */
function ruBoth(level){
  const q = levR(CY, 2, "med", (z, R) => z.kind === "two"); if(!q) return null; const R = dYq(q), C = yC(q), [s, su] = R.s, [o, ou] = R.o, A1 = AH(1, C.a), B1 = oneB(q);
  const t = pick([3, 4, 5, 7]), wantB = half(), rows = [rowA(`${B1} goes with`, s, su, [[o, "That is what goes with the other 1."], [r6(R.r * 100), "Check the units."]]), rowA(`${A1} goes with`, o, ou, [[s, "That is what goes with the other 1."]])];
  rows[0].lab = `What goes with ${B1}?`; rows[1].lab = `What goes with ${A1}?`;
  return FORMQ({ cat:"ru-one", key:"two", q:C.s(yA(q, q.a), yB(q, q.b)), sig:[q.c, q.a, q.b, wantB, t].join(), ...mdY(q, level, "line", { land:"ans2" }), why:() => `${nbH(`${yA(q, q.a)} ÷ ${vs(q.b)}`)} = ${AH(s, su)} for ${B1}. ${nbH(`${yB(q, q.b)} ÷ ${vs(q.a)}`)} = ${AH(o, ou)} for ${A1}.` },
    [...rows, rowPick(`Which one would you <b>multiply by ${t}</b>, to find what goes with ${wantB ? AH(t, C.a) : AH(t, C.b)}?`, [[`What goes with ${wantB ? A1 : B1}`], [`What goes with ${wantB ? B1 : A1}`, `You know how many ${unW(wantB ? C.a : C.b, 2)}, so use what goes with 1 of those.`]])]);
}

/* ---------- along the line ---------- */
const ruAlS = (q, R, f) => f ? [[r6(q.b + R.ta - q.a), "That adds the same to both. Multiply both by the same number."], [R.ta, "That is the amount you know."], [r6(q.b * R.ta), "That multiplies too much."]] : [[r6(q.a + R.t - q.b), "That adds the same to both. Multiply both by the same number."], [r6(q.a * R.t), `${plainT(yA(q, q.a))} goes with ${plainT(yB(q, q.b))}, not ${plainT(oneB(q))}.`], [q.a, `That goes with ${plainT(yB(q, q.b))}.`]];
function ruLine(level){
  const q = levR(CY, 3, level, (z, R) => z.kind === "along" && z.m >= 2 && z.m <= 5 && yC(z).a !== "beats"); if(!q) return null; const R = dYq(q), C = yC(q), f = q.f, w = R.t * 1.02;
  return nA({ cat:"ru-use", key:"line", calc:false, q:`${C.s(yA(q, q.a), yB(q, q.b))} What is the <b>?</b> on the line?`, pic:lineR([[q.b / w, A_(q.a, C.a), A_(q.b, C.b)], [R.t / w, f ? A_(R.ta, C.a) : "?", f ? "?" : A_(R.t, C.b)]], C.n), sig:[q.c, q.a, q.b, q.m, f].join(), ...cyQ(q, { after:true, land:"chk" }), why:() => f ? `${nbH(`${yA(q, q.a)} × ${q.m}`)} = ${yA(q, R.ta)}, so ${nbH(`${yB(q, q.b)} × ${q.m}`)} = ${yB(q, R.t)}.` : `${nbH(`${yB(q, q.b)} × ${q.m}`)} = ${yB(q, R.t)}, so ${nbH(`${yA(q, q.a)} × ${q.m}`)} = ${yA(q, R.ta)}.` }, f ? R.t : R.ta, f ? C.b : C.a, ruAlS(q, R, f));
}
/* a table with two gaps: along one way, then through a stepping stone or back to 1 */
function ruTab(level){
  const L = level === "sweet" ? [["tick", 12, 2, [4, 6]], ["tap", 8, 2, [4, 10]], ["type", 40, 2, [4, 8]], ["print", 15, 2, [6, 10]], ["roll", .5, 4, [8, 20]], ["car", 80, 1, [2, 4]]] : level === "mild" ? [["apple", 3.5, 2, [4, 6]], ["juice", 2.5, 2, [6, 8]], ["tap", 9, 4, [2, 20]], ["rope", 1.5, 4, [2, 12]], ["pay", 21, 2, [6, 1]], ["heart", 70, 1, [3, 5]]] : [["apple", 3.5, 4, [6, 10]], ["juice", 2.5, 6, [9, 4]], ["tap", 9, 4, [6, 14]], ["tick", 13, 6, [4, 9]], ["paint", 12, 4, [10, 6]], ["rope", 2.5, 6, [10, 4]], ["pay", 23, 4, [6, 10]]], [c, r, b, T] = pick(L), C = CY.RC[c], fl = level !== "sweet" && half(), [t1, t2] = shuffle(T), a = r6(r * b), a1 = r6(r * t1), a2 = r6(r * t2);
  const cells = [[t1, a1, 0], [t2, a2, fl]].sort((x, y) => x[0] - y[0]), P = [[A_(a, C.a), A_(b, C.b)]].concat(cells.map(([t, x, z], i) => z ? [A_(x, C.a), "AB"[i]] : ["AB"[i], A_(t, C.b)]));
  const rs = cells.map(([t, x, z], i) => z ? rowA(`${"AB"[i]} =`, t, C.b, [[r6(b + x - a), "Multiply both by the same number. Don’t add."], [r6(x / b), "Divide by what goes with 1, not by the first amount."]]) : rowA(`${"AB"[i]} =`, x, C.a, [[r6(a + t - b), "Multiply both by the same number. Don’t add."], [r6(a * t), `${plainT(AH(a, C.a))} goes with ${plainT(AH(b, C.b))}, not ${plainT(AH(1, C.b))}.`]]));
  const say = ([t, x, z], i) => { const m = r6(t / b), n = r6(b / t), op = isInt(m) ? `× ${vs(m)}` : isInt(n) ? `÷ ${vs(n)}` : ""; return op ? `${"AB"[i]}: ${op} on both, so it is ${z ? AH(t, C.b) : AH(x, C.a)}.` : `${"AB"[i]}: ${AH(r, C.a)} goes with ${AH(1, C.b)}, so it is ${z ? `${nbH(`${AH(x, C.a)} ÷ ${AH(r, C.a)}`)} = ${AH(t, C.b)}` : `${nbH(`${vs(t)} × ${AH(r, C.a)}`)} = ${AH(x, C.a)}`}.`; };
  return FORMQ({ cat:"ru-use", key:"tab", q:`${C.s(AH(a, C.a), AH(b, C.b))} The rate stays the same. What are A and B?`, pic:tab2(C.n, P), sig:[c, r, b, cells.join()].join(), why:() => cells.map(say).join(" ") }, rs);
}
/* the rate is known: across the line */
function ruUse(level){
  const L = level === "mild" ? [["apple", [3, 4, 5], [4, 6, 7]], ["tap", [8, 9, 12], [5, 6, 7]], ["car", [70, 80, 90], [3, 4, 5]], ["pay", [20, 22, 25], [3, 4, 6]], ["type", [40, 45, 50], [3, 5, 6]], ["paint", [10, 12, 15], [3, 4, 5]]] : level === "medium" ? [["apple", [3.5, 4.5, 2.5], [6, 4, 8]], ["juice", [2.5, 3.5], [6, 8, 5]], ["rope", [1.5, 2.5], [7, 9, 12]], ["pay", [23, 26], [6, 7]], ["car", [85, 95], [3, 4]], ["bike", [14, 16], [2.5, 3.5]]] : [["apple", [3.6, 4.5, 5.2], [2.5, 3.5, 1.5]], ["pay", [24, 26], [3.5, 6.5]], ["rope", [1.2, 2.4], [7.5, 12.5]], ["car", [84, 96], [2.5, 3.25]], ["paint", [14, 16], [2.5, 3.75]]], [c, rs, ts] = pick(L), C = CY.RC[c], r = pick(rs), t = pick(ts), x = r6(r * t), f = half(level === "mild" ? .35 : .55) ? 1 : 0; if(!okA(x, C.a)) return null;
  const q = { kind:"along", c, a:r, b:1, m:t, f, l:LVE[level] }, T = rS(r, C.a, C.b), intro = `${{ apple:"Apples cost", juice:"Juice costs", rope:"Rope costs", pay:"Leo is paid", tap:"A tap runs at", car:"A car goes at a steady", bike:"Zoe rides at a steady", type:"Ivy types at", paint:"Paint covers" }[c]} ${T}.`;
  return nA({ cat:"ru-use", key:f ? "back" : "use", calc:level === "spicy", q:`${intro} ${f ? C.qb(AH(x, C.a)) : C.qa(AH(t, C.b))}`, sig:[c, r, t, f].join(), ...(isInt(t) ? mdY(q, level, "line", { land:"ans" }) : {}), why:() => f ? `Each ${AH(1, C.b)} goes with ${AH(r, C.a)}. How many lots of ${AH(r, C.a)} are in ${AH(x, C.a)}? ${nbH(`${vs(x)} ÷ ${vs(r)} = ${vs(t)}`)}, so ${AH(t, C.b)}.` : `Each ${AH(1, C.b)} goes with ${AH(r, C.a)}, and ${nbH(`${vs(t)} × ${AH(r, C.a)}`)} = ${AH(x, C.a)}.` }, f ? t : x, f ? C.b : C.a,
    f ? [[r6(x * r), "That multiplies. How many lots of the rate fit?"], [r6(r / x), "That divides the other way round."], [r6(x - r), "Divide, don’t take away."]] : [[r6(r + t), "Multiply, don’t add."], [r6(t / r), "Multiply: every 1 needs the same amount."], [r6(r / t), "Multiply: every 1 needs the same amount."]]);
}

/* ---------- the same rate? ---------- */
function ruSame(level){
  const L = level === "sweet" ? [["tap", 6, 2], ["tick", 10, 2], ["type", 40, 2], ["car", 80, 2], ["roll", .5, 4], ["paint", 10, 2]] : [["apple", 3.5, 4], ["tap", 9, 4], ["rope", 2.5, 4], ["juice", 1.5, 6], ["pay", 22, 4], ["print", 15, 4]], [c, r, b] = pick(L), C = CY.RC[c], a = r6(r * b), P = (x, y) => `${AH(x, C.a)} with ${AH(y, C.b)}`, ms = shuffle(level === "sweet" ? [2, 3, 4, .5] : [.5, 1.5, 2.5, 3, .25]).filter(m => okA(r6(a * m), C.a) && okA(r6(b * m), C.b) && r6(b * m) >= 1 && isInt(r6(b * m))).slice(0, 2), k = pick([2, 1, 3]);
  const W = [[r6(a + k), r6(b + k), `adds ${k} to both. The same number of times keeps the rate.`], [r6(a * 2), b, "only one of the amounts doubled."], [r6(a * 2), r6(b * 3), "one is doubled and the other is multiplied by 3."], [a, r6(b * 2), "only one of the amounts doubled."]].filter(z => !near(z[0] / z[1], r) && okA(z[0], C.a) && okA(z[1], C.b)), bad = [W[0]].concat(shuffle(W.slice(1)).slice(0, 1)); if(ms.length < 2 || bad.some(z => !z)) return null;
  const G = shuffle(ms.map(m => ({ h:P(r6(a * m), r6(b * m)), ok:true })).concat(bad.map(z => ({ h:P(z[0], z[1]), ok:false, why:`${P(z[0], z[1])}: that ${z[2].startsWith("adds") ? z[2] : `isn’t the same rate, because ${z[2]}`}` }))));
  return BDQ({ cat:"ru-use", key:"same", q:`${C.s(AH(a, C.a), AH(b, C.b))} Choose <b>every</b> pair that is the same rate.`, why:() => `All of them have to be ${rS(r, C.a, C.b)}. ${cap(listAnd(ms.slice().sort((x, y) => x - y).map(m => P(r6(a * m), r6(b * m)))))} are both the pair ${P(a, b)} with the same × or ÷ on both.` }, { mode:"many", L:G });
}
/* one pair doesn’t belong */
function ruOdd(level){
  const q = levR(CY, 3, "spicy", z => z.kind === "odd"); if(!q) return null; const R = dYq(q), C = yC(q), T = R.T, P = z => `${AH(z[0], C.a)} with ${AH(z[1], C.b)}`, r = q.r, good = r6(r * T[q.j][1]), why = () => `The others are all ${rS(r, C.a, C.b)}. ${cap(AH(T[q.j][1], C.b))} should go with ${nbH(`${vs(T[q.j][1])} × ${AH(r, C.a)}`)} = ${AH(good, C.a)}, not ${AH(T[q.j][0], C.a)}.`, wy = i => `${P(T[i])} is ${rS(r, C.a, C.b)}, like two of the others.`;
  const o = { cat:"ru-use", key:"odd", q:`${{ apple:"Apples", tick:"Movie tickets", tap:"A tap", juice:"Orange juice", pay:"A weekend job", paint:"Paint for a fence", rope:"Rope", car:"A car trip", run:"A run", print:"A printer", bike:"A bike ride" }[q.c]}: three of these pairs are the same rate. Which one <b>doesn’t belong</b>?`, pic:tab2(C.n, T.map(z => [A_(z[0], C.a), A_(z[1], C.b)])), sig:[q.c, q.B.join(), q.j, q.d].join(), ...cyQ(q, { after:true, land:"fix" }), why };
  const L = [[P(T[q.j])]].concat(T.map((z, i) => i === q.j ? null : [P(z), wy(i)]).filter(Boolean));
  if(level === "medium") return CH(o, L, 4);
  return FORMQ(Object.assign(o, { q:o.q.replace("Which one <b>doesn’t belong</b>?", "One doesn’t belong.") }), [rowPick("Which one?", L), rowA(`What should go with ${AH(T[q.j][1], C.b)}?`, good, C.a, [[T[q.j][0], "That is what is there now."], [r, `That goes with ${plainT(AH(1, C.b))}.`]])]);
}

/* ---------- the same rate in different units ---------- */
const ruN = (a, b) => a === "$" ? `$ for each ${b}` : `${a}/${b}`, N60 = "There are 60 seconds in a minute, and 60 minutes in an hour.";
function ruUnit(level){
  const q = levR(CY, 4, level, (z, R) => z.kind === "nm" && (level !== "medium" || z.vb === "min" || z.c === "tap") && (level !== "spicy" || z.vb !== "h" || z.ua === "c")); if(!q) return null; const R = dYq(q), { ua, ub, va, vb, r } = { ua:q.ua, ub:q.ub, va:q.va, vb:q.vb, r:q.r }, ans = R.ans, ka = ua !== va, kb = ub !== vb, A2 = R.A;
  const S1 = ka ? `${AH(r, ua)} is ${AH(A2, va)}` : "", S2 = kb ? R.sh ? `${AH(1, ub)} is ${AH(R.k, vb)}, so divide by ${vs(R.k)}` : `there are ${vs(R.k)} lots of ${AH(1, ub)} in ${AH(1, vb)}, so multiply by ${vs(R.k)}` : `${AH(1, ub)} stays the same`;
  const f = near(R.k, 1) ? 0 : R.k;
  return nR({ cat:"ru-unit", key:"u" + (ka ? "a" : "") + (kb ? "b" : ""), calc:level === "medium" || level === "spicy", q:`${{ tap:"A tap runs at", run:"Max runs at", bike:"Zoe rides at", apple:"Apples cost", car:"A car goes at", train:"A train goes at", print:"A printer prints at", heart:"A heart beats at", down:"A phone downloads at", type:"Ivy types at", pay:"Leo is paid" }[q.c]} ${rS(r, ua, ub)}. What is that in <b>${ruN(va, vb)}</b>?`, sig:[q.c, r, ua, ub, va, vb].join(), ...mdY(q, level, ka && kb ? "na" : "line", { land:"wr" }), why:() => `${S1 ? cap(S1) : cap(S2)}${S1 ? `, and ${S2}` : ""}. So it is ${rS(ans, va, vb)}.` }, ans, va, vb,
    [[r, `That is the number for ${ruN(ua, ub)}. The ${ka ? unW(ua, 2) : unW(ub, 2)} changed.`], [f && r6(R.sh ? A2 * f : A2 / f), R.sh ? `In 1 ${unW(vb, 1)} there is less than in 1 ${unW(ub, 1)}, so divide.` : `In 1 ${unW(vb, 1)} there is more than in 1 ${unW(ub, 1)}, so multiply.`], [f > 60 && r6(R.sh ? A2 / 60 : A2 * 60), N60], [ka && kb && A2, "That only changes one of the units."], [ka && r6(r / (A2 / r)), "Change to the smaller unit by multiplying."], [ka && r6(ans * 10), "Check the place value."], [ka && r6(ans / 10), "Check the place value."]].filter(z => z[0]));
}
/* km/h and m/s: both units change */
function ruKmh(level){
  const med = level === "medium", q = levR(CY, 4, level, z => z.kind === "nm" && ["car", "train", "bike", "run"].includes(z.c) && z.ua !== z.va && z.ub !== z.vb && (med ? z.va === "m" && z.vb === "s" : z.va === "km" && z.vb === "h")); if(!q) return null; const R = dYq(q), r = q.r, who = { car:"A car goes at", train:"A train goes at", bike:"Zoe rides at", run:"Max runs at" }[q.c], sig = [q.c, r, q.va].join();
  if(med) return FORMQ({ cat:"ru-kms", key:"kms", calc:true, q:`${who} ${kmHr(r)}. What is that in <b>m/s</b>?`, sig, ...mdY(q, level, "line", { land:"wr" }), keys:`${r * 1000}/3600=`, why:() => `${AH(r, "km")} is ${AH(r * 1000, "m")}, and ${AH(1, "h")} is ${AH(3600, "s")}. ${nbH(`${vs(r * 1000)} ÷ 3600 = ${vs(R.ans)}`)}, so it is ${rS(R.ans, "m", "s")}.` },
    [rowA(`${AH(r, "km")} is`, r * 1000, "m", [[r * 100, "There are 1000 m in 1 km."], [r, "Change the kilometres to metres."]]), rowA(`${AH(1, "h")} is`, 3600, "s", [[60, "That is how many minutes."], [360, "60 × 60 is 3600."], [6000, "60 × 60 is 3600."]]), rRow("So the speed is", R.ans, "m", "s", [[r6(r * 1000 / 60), "That is metres for each <b>minute</b>."], [r6(r / 3.6 * 10), "Check the place value."], [r6(r * 3.6), "In 1 second a car goes less far than in 1 hour, so divide."]])]);
  return nR({ cat:"ru-kms", key:"skm", calc:true, q:`${who} ${rS(r, "m", "s")}. What is that in <b>km/h</b>?`, sig, ...mdY(q, level, null, { land:"wr" }), keys:`${r}*3600/1000=`, why:() => `In 1 h there are ${AH(3600, "s")}, and ${nbH(`3600 × ${AH(r, "m")}`)} = ${AH(r6(r * 3600), "m")}, which is ${AH(R.ans, "km")}. So it is ${kmHr(R.ans)}.` }, R.ans, "km", "h", [[r6(r * 3600), "That is metres for each hour. Change it to kilometres."], [r6(r * 60), "That is metres for each minute."], [r6(r * 60 / 1000), "That is kilometres for each <b>minute</b>."], [r6(r / 3.6), "In 1 hour you go much further than in 1 second, so the number gets bigger here."], [r6(r * 36), "Check the place value."]]);
}
/* why does the number change? */
function ruWhy(level){
  const v = pick(["small", "big", "min"]);
  if(v === "small"){ const [k, m] = pick([[90, 25], [72, 20], [108, 30], [54, 15]]); return CH({ cat:"ru-unit", key:"why", q:`${kmHr(k)} is the same speed as ${rS(m, "m", "s")}. Why is the second number smaller?`, sig:"s" + k, why:() => `In 1 second a car only goes ${AH(m, "m")}. In 1 hour, which is 3600 seconds, it goes ${AH(k * 1000, "m")}, or ${AH(k, "km")}.` }, [["A second is so short that not many metres go by"], [`${rS(m, "m", "s")} is slower`, "They are the same speed."], ["Metres are shorter than kilometres", "That would make the number <b>bigger</b>: it takes more metres to measure the same distance."], ["You always divide when the units change", "Sometimes you multiply. It depends on the units."]], 4); }
  if(v === "big"){ const r = pick([5, 6, 8]); return CH({ cat:"ru-unit", key:"why", q:`${rS(r, "L", "min")} is the same as ${rS(r * 1000, "mL", "min")}. Why is the second number bigger?`, sig:"b" + r, why:() => `The same water is measured in millilitres. There are 1000 of them in every litre, so ${AH(r, "L")} is ${AH(r * 1000, "mL")}.` }, [["Millilitres are smaller, so it takes more of them"], ["The tap runs faster", "The tap hasn’t changed. Only the unit has."], ["Millilitres are bigger", "1000 mL make 1 L, so each one is much smaller."], ["There is more time", "It is still for 1 minute."]], 4); }
  const r = pick([6, 8, 12]); return CH({ cat:"ru-unit", key:"why", q:`${rS(r, "L", "min")} is the same as ${rS(r * 60, "L", "h")}. Why is the second number bigger?`, sig:"m" + r, why:() => `An hour is 60 minutes, and ${AH(r, "L")} comes out in each one: ${nbH(`60 × ${r} = ${r * 60}`)}.` }, [["An hour is longer, so more water comes out"], ["The tap runs faster", "The tap hasn’t changed. Only the time that is written has."], ["Hours are smaller than minutes", "An hour is 60 minutes."], ["The litres are smaller", "The litres are the same."]], 4);
}
/* three speeds in different units */
function ruOrd(level){
  const L = until(() => { const m = shuffle([5, 10, 15, 20, 25, 30]).slice(0, 3); return m; }), V = shuffle([0, 1, 2]), H = [[v => rS(v, "m", "s")], [v => kmHr(r6(v * 3.6))], [v => rS(v * 60, "m", "min")]];
  /* so that the numbers alone would put them in the wrong order */
  const z = until(() => { const m = shuffle([5, 10, 15, 20, 25, 30]).slice(0, 3), n = [m[0], r6(m[1] * 3.6), m[2] * 60], o1 = [0, 1, 2].sort((a, b) => m[a] - m[b]).join(), o2 = [0, 1, 2].sort((a, b) => n[a] - n[b]).join(); return o1 !== o2 ? m : null; }); void L; void V; if(!z) return null;
  const it = BDQ({ cat:"ru-kms", key:"ord", q:"Put these speeds in order, from the slowest to the fastest.", sig:z.join(), why:() => { const S = [[z[0], H[0][0](z[0])], [z[1], H[1][0](z[1])], [z[2], H[2][0](z[2])]].sort((a, b) => a[0] - b[0]); return `In m/s they are ${listAnd(S.map(s => s[0] === z[0] ? s[1] : `${s[1]} = ${rS(s[0], "m", "s")}`))}.`; } }, { mode:"ord", ends:["slowest", "fastest"], L:shuffle(z.map((v, i) => ({ h:H[i][0](v), v }))), whyO:(a, b) => `${a.h} is ${rS(a.v, "m", "s")}, and ${b.h} is ${rS(b.v, "m", "s")}.` }); it.calc = true; return it;
}

/* ---------- make one ---------- */
function ruMake(level){
  if(half()){ const [r, k] = pick([[12, 5], [15, 4], [20, 3], [10, 6], [30, 2], [6, 10]]), sol = [3, 3 * k]; return MAKEQ({ cat:"ru-one", key:"make", q:`A bike goes at a steady <b>${kmHr(r)}</b> for <b>less than 1 hour</b>. Write a distance and a time that fit.`, sig:"k" + r, why:() => `${AH(r, "km")} goes with ${AH(60, "min")}, so ${AH(1, "km")} goes with ${AH(k, "min")}. One pair that works is ${AH(sol[0], "km")} in ${AH(sol[1], "min")}.` }, [F(sol[0], { al:"Distance", unit:"km", w:"rtB" }), F(sol[1], { al:"Time", unit:"min", w:"rtB" })], "@0@ in @1@", ([d, t]) => { if(!(d > 0 && t > 0)) return { nudge:"Use numbers bigger than 0." }; if(!near(d * 60 / t, r)) return near(d / t, r) ? `That is ${AH(r, "km")} for each <b>minute</b>.` : isC(d * 60 / t) ? `That is ${kmHr(r6(d * 60 / t))}.` : "That is a different speed."; return t < 60 ? true : { nudge:"That is the right speed, but the time has to be less than 60 min." }; }, sol); }
  const [r, c] = pick([[2.5, "apples"], [3.5, "pears"], [1.5, "potatoes"], [4.5, "grapes"]]), n = pick([10, 12, 15]), k = until(() => rnd(4, 20), z => isInt(r6(z * r)) && z * r > n && z * r < n + 12), sol = [k, r6(k * r)]; if(!k) return null;
  return MAKEQ({ cat:"ru-one", key:"make2", q:`${cap(c)} cost <b>${rS(r, "$", "kg")}</b>. Write a mass and a cost that fit. The cost must be a <b>whole number</b> of dollars, more than ${AH(n, "$")}.`, sig:"p" + r + n, why:() => `Every ${AH(1, "kg")} adds ${AH(r, "$")}. One pair that works is ${AH(sol[0], "kg")} for ${AH(sol[1], "$")}.` }, [F(sol[0], { al:"Mass", unit:"kg", w:"rtB" }), F(sol[1], { al:"Cost in dollars", w:"rtB" })], "@0@ for $@1@", ([m, x]) => { if(!(m > 0 && x > 0)) return { nudge:"Use numbers bigger than 0." }; if(!near(x / m, r)) return isC(x / m) ? `That is ${rS(r6(x / m), "$", "kg")}.` : "That is a different price."; return !isInt(x) ? { nudge:"The price is right, but the cost has to be a whole number of dollars." } : x > n ? true : { nudge:`The price is right, but the cost has to be more than ${AH(n, "$")}.` }; }, sol);
}

/* ---------- always, sometimes, never ---------- */
const AS_RU = [
  ["A rate compares two different kinds of amount.", "a", "If both could have the same unit, it would be a ratio."], ["At a steady speed, twice the time goes with twice the distance.", "a", "Both are multiplied by 2, so it is the same rate."], ["When you change km/h to m/s, the number gets smaller.", "a", "A second is much shorter than an hour, so fewer metres go by."],
  ["What goes with 1 is a whole number.", "s", `${AH(6, "$")} for ${AH(2, "kg")} is ${AH(3, "$")} for each. But ${AH(7, "$")} for ${AH(2, "kg")} is ${AH(3.5, "$")}.`], ["If the unit of time gets longer, the unit of distance gets longer too.", "s", "It does from m/s to km/h, but not from m/s to m/min."], ["The number in a rate is bigger than 1.", "s", `${rS(80, "km", "h")} is, but ${rS(.5, "$", "km")} isn’t.`],
  ["You can leave the units out of a rate.", "n", "80 could be km/h, m/s or dollars for each hour."], ["You can add 5 to both amounts, and it is still the same rate.", "n", "To keep the rate, multiply both by the same number."], ["You can stack 3 km on top of 2 h.", "n", "Kilometres and hours are different kinds of amount."]
];
const ruAsn = level => asnQ({ cat:"ru-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, AS_RU, 3);

/* ---------- somebody says something that isn’t right ---------- */
const ruMis = misQ("ru-mis", {
  tot:l => { const [a, b] = pick([[240, 3], [160, 2], [280, 4], [180, 3]]), r = a / b; return { q:`A car goes ${AH(a, "km")} in ${AH(b, "h")}. Its speed is ${kmHr(a)}.`, L:[[`${AH(a, "km")} is for ${AH(b, "h")}, not ${AH(1, "h")}`], [`The speed is ${rS(b, "km", "h")}`, `${b} is how many hours.`], ["You can’t find a speed from this", "You can. Find what goes with 1 h."], [`It should be ${AH(a, "km")} and nothing else`, "A speed needs both units."]], w:`${nbH(`${AH(a, "km")} ÷ ${b}`)} = ${AH(r, "km")} goes with ${AH(1, "h")}, so the speed is ${kmHr(r)}.` }; },
  noU:l => { const [a, b, r] = pick([[36, 4, 9], [40, 5, 8], [24, 3, 8]]); return { q:`A tap gives ${AH(a, "L")} in ${AH(b, "min")}. The rate is ${r}.`, L:[[`${r} what, for each what? The units are missing`], [`They should have multiplied`, `${a} × ${b} doesn’t give what goes with 1.`], [`The rate is ${b}`, `${b} is how many minutes.`], [`${a} ÷ ${b} isn’t ${r}`, "It is. Look at what is missing."]], w:`The rate is ${rS(r, "L", "min")}: ${AH(r, "L")} for each ${AH(1, "min")}. Without its units it could mean anything.` }; },
  add:l => { const [a, b, k] = pick([[10, 4, 2], [12, 3, 2], [15, 6, 3], [9, 2, 2]]), r = a / b; return { q:`${AH(b, "kg")} of apples costs ${AH(a, "$")}, so ${AH(b + k, "kg")} costs ${AH(a + k, "$")}.`, L:[[`Adding ${k} to both changes the price of each kilogram`], ["They should have taken away", "That changes the price of each kilogram too."], [`${AH(b + k, "kg")} costs ${AH(a, "$")}`, "More apples cost more."], ["Apples are always the same price", "Then every kilogram has to cost the same. Does it?"]], w:`${AH(b, "kg")} for ${AH(a, "$")} is ${rS(r, "$", "kg")}. So ${AH(b + k, "kg")} costs ${nbH(`${b + k} × ${AH(r, "$")}`)} = ${AH(r6((b + k) * r), "$")}.` }; },
  flip:l => { const [a, b] = pick([[20, 5], [30, 6], [24, 8], [12, 4]]), r = a / b; return { q:`${AH(b, "kg")} of rice costs ${AH(a, "$")}. That is ${AH(r, "kg")} for each dollar.`, L:[["The number is right, but the units are the wrong way round"], ["They should have multiplied", `${a} ÷ ${b} is right. Look at what the ${r} means.`], [`It is ${AH(a, "$")} for each kilogram`, `${AH(a, "$")} is for ${AH(b, "kg")}.`], ["You can’t divide dollars by kilograms", "You can. It gives a price."]], w:`${nbH(`${AH(a, "$")} ÷ ${b}`)} = ${AH(r, "$")}, so it is <b>${rS(r, "$", "kg")}</b>. Each dollar buys only ${AH(r6(b / a), "kg") .replace("0.2\u00a0kg", "200\u00a0g").replace("0.25\u00a0kg", "250\u00a0g")}.`.replace(/0\.333\d*\u00a0kg/, "⅓\u00a0kg") }; },
  one:l => { const k = pick([72, 90, 54, 36]); return { q:`${kmHr(k)} is ${rS(k * 1000, "m", "s")}, because ${AH(k, "km")} is ${AH(k * 1000, "m")}.`, L:[["They changed the kilometres, but not the hours"], [`${AH(k, "km")} is ${AH(k * 100, "m")}`, "There are 1000 m in 1 km."], ["They should have changed it to centimetres", "The metres are right."], ["The two speeds can’t be compared", "They can. They are the same kind of rate."]], w:`${AH(k * 1000, "m")} is right, but it takes ${AH(3600, "s")}, not ${AH(1, "s")}. ${nbH(`${vs(k * 1000)} ÷ 3600 = ${vs(k / 3.6)}`)}, so it is ${rS(r6(k / 3.6), "m", "s")}.` }; },
  sixty:l => { const k = pick([90, 72, 54]); return { q:`${kmHr(k)} is ${AH(k * 1000, "m")} each hour. I divided by 60, so it is ${rS(r6(k * 1000 / 60), "m", "s")}.`, L:[["That is for each minute, not each second"], ["They should have multiplied by 60", "In a shorter time the car goes less far, so divide."], [`${AH(k, "km")} isn’t ${AH(k * 1000, "m")}`, "It is."], ["You divide by 100 to change hours", "An hour is 60 minutes."]], w:`Dividing by 60 goes from hours to minutes: ${rS(r6(k * 1000 / 60), "m", "min")}. Divide by 60 again for seconds: ${rS(r6(k / 3.6), "m", "s")}.` }; },
  same:l => { const z = pick([["Mix 50 mL of cleaner with 1 L of water.", "mL and L", "1000 mL", [1, 20], "volumes"], ["A plant is 40 cm tall, and the fence is 2 m tall.", "cm and m", "200 cm", [1, 5], "lengths"], ["The ads last 45 min, and the shows last 3 h.", "min and h", "180 min", [1, 4], "times"]]); return { q:`${z[0]} That is a rate, because ${z[1]} are different units.`, L:[[`They are both ${z[4]}, so they can have the same unit`], ["A rate has the same units", "A rate has two different kinds of unit."], ["It isn’t a ratio or a rate", "It is one of them."], ["The numbers are too far apart", "The size of the numbers doesn’t matter."]], w:`Change one of them, so that both have the same unit: the second one is ${z[2]}. So it is a <b>ratio</b>, ${RT(...z[3])}.` }; },
  slow:l => ({ q:`${rS(20, "m", "s")} is slower than ${kmHr(50)}, because 20 is less than 50.`, L:[["The units aren’t the same, so the numbers can’t be compared yet"], ["20 is more than 50", "It isn’t. Look at the units."], ["m/s is always faster", "Not always. Change them to the same units."], ["You can’t compare two speeds", "You can, once they have the same units."]], w:`${rS(20, "m", "s")} is ${kmHr(72)}. That is <b>faster</b> than ${kmHr(50)}.` })
}, { sweet:["tot", "noU"], mild:["add", "noU", "flip"], medium:["one", "flip", "same", "add"], spicy:["sixty", "slow", "same"] });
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
