/* =====================================================================
   PYTHAGORAS — STUDENT QUIZZES (rebuilt 2026-12-29)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/pythagoras-quiz/parts/*.js and pics.js, the card, the
   marking and the page of the Multistage Probability family
   (tools/probability-a-quiz, which has them from tools/fractions-quiz and
   tools/linear-quiz), the shared calculator (tools/quiz-frame/calc), and
   the engines of the teaching tools How Big Is the Square? (ENG.hb),
   Squares on the Sides (ENG.ss), The Missing Square (ENG.ms), Is the
   Corner Right? (ENG.cr) and The Short Cut (ENG.sc), cut and wrapped by
   engines.py. Fix an engine in its tool (or in tools/relate), then re-run
   tools/pythagoras-quiz/build.py.

   Five pages, one engine (window.PYQ.scope): Squares, Areas and Sides (sa)
   · The Hypotenuse and the Theorem (th) · Find a Side (fs) · Right-Angled?
   (ra) · Mixed (mix). Each runs Sweet to Spicy, ten questions.
   Stage 4: MA4-PYT-C-01, and the square roots of MA4-IND-C-01.

   This is a topic about AREA. Pythagoras' theorem compares three areas, so
   an area always has its unit (cm²), the missing area comes before the
   missing side, and a side is found by asking how long a square is.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own squares for that question, with Show me ▸
   / ◀. Sweet and Mild: the squares are always there. Medium and Spicy: the
   squares come when a student asks for them (recorded). Before checking,
   the model stops short of the answer; after checking the whole story is
   there.

   The calculator (the MMT-100AU) is there from Medium, on the questions
   that need it (it.calc).

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, tapped or
   dragged is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"pythagoras-mixed-student-quiz", title:"Pythagoras: Mixed", short:"Mixed", mastery:"pythagoras-mixed" }, window.PYQ || {});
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
const SETQ = { lev:"mix", what:true, oth:true, cell:true, liv:true, stp:false, sqs:true, ltr:true };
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
ENG.pt = (function(){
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
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcdef"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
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
  return { lcm, HC, facs, partN, pN, an, cmpQ, fH, mxH, FN, MN, DN, RN, PCN, nmT, nmH, decOf, decT, dotH, N_ };
})();
ENG.ms = (function(HOOK){
  "use strict";
  const NOMEM = { getItem:() => null, setItem(){}, removeItem(){} };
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
     THE MISSING SQUARE: settings
     A length is on an edge, in cm. An area is inside a square, in cm². Finding a side is always the same three moves: which square is missing, how big is it, and how long is its side?
     ===================================================================== */
  const STORE = "mmt.missingSquare.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Areas only", 2:"Side to side", 3:"Exact or about?", 4:"What went wrong?" };
  const SET0 = { tab:1, lev:"sweet", what:true, oth:true, cell:false, stp:false, sqs:false };
  const LVW = { sweet:"Sweet", mild:"Mild", med:"Medium", spicy:"Spicy" };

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
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcdef"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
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


  /* ================= relate/sqline.js: a square on the number line (Stage 4 Equations, 28 December 2026) =================
     After parts.js. x is a place on the line. The square stands on the stretch between 0 and x, so its side is how far x is from 0 and its area is x². Both are true to scale.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       sqS  { m:"sq", R, mx, x, al, sl, hd, two, pts, gh, tg }   R: the line goes from −R to R (or lo, hi) · mx the longest side there has to be room for · x where the square is (null: none) · al its area, as words · sl its side
              hd: x can be dragged (G.sl is then the line under the hand) · two:[−3, 3] a square on each side · pts:[{ x, lab, no }] answers under the line · gh:[{ s, lab, at }] dashed squares · tg:{ s, lab } a square of a wanted area
       zmS  { m:"zm", c, rows:[[0, 5], [3, 4], [3.1, 3.2]], n, x, tr, sg, tg, hf, sq }   closing in on a root: one line under another, x below each line and x² above it · n how many rows there will be · tr places tried on the last row
              xq the square of x on the first line · sg:[a, b] the part it is in · tg the wanted area's mark, on every row · hf the halfway mark · sq squares on the first line · nm its name
       cpS  { m:"cp", a, d, lab, tot, one }   a equal squares (or a part 1/d of one) with their area, and one of them picked out · miniC(kind, a) small pictures to choose from
       cvS  { m:"cv", c, R }   the areas stood up side by side: their tops make a curve, and a flat line at c meets it twice, once or never */
  const n9 = v => Math.round(v * 1e9) / 1e9, sqA = v => n9(v * v), nS = v => vs(v, 9), SQC = { f:"#ede9fe", s:"#7c3aed", k:"#5b21b6", t:"#fce7f3", ts:"#db2777", tk:"#9d174d", g:"#dcfce7", gs:"#16a34a", gk:"#14532d" };
  /* pieces with keys: what is in both pictures stays, the rest fades */
  function mixK(sp, A, B, t, op){ const sg = E => JSON.stringify(E.map(s => [s.svg, s.h, s.x, s.y, s.list, s.c])); op = op == null ? 1 : op; Object.keys(A).forEach(k => { if(t < 1 && (!B[k] || sg(A[k]) !== sg(B[k]))) A[k].forEach(s => sp.push(Object.assign({}, s, { k:s.k + "~", o:(s.o == null ? 1 : s.o) * op * (1 - seg(t, 0, .45)), hide:null }))); }); Object.keys(B).forEach(k => { const same = t >= 1 || A[k] && sg(A[k]) === sg(B[k]); B[k].forEach(s => sp.push(Object.assign({}, s, { o:(s.o == null ? 1 : s.o) * op * (same ? 1 : seg(t, .45, 1)) }))); }); }
  const boxR = (x, y, w, h, f, c, sw, d, rx) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}${rx ? ` rx="${rx}"` : ""}/>`;
  const pillS = (k, x, y, h, fs, f, s, c, o) => { const p = txS(k, x, y, h, Object.assign({ fs, bg:f, bc:s, c, fix:true, own:true, z:4 }, o || {})), b = boxOf(p); p.hide = { x0:b.x0 - 5, x1:b.x1 + 5, y0:b.y0, y1:b.y1 }; return p; };

  function sqF(b, M){
    const u = G.u, lo = M.lo == null ? -M.R : M.lo, hi = M.hi == null ? M.R : M.hi, bot = u * 3.6, top = u * 1.7, U = Math.min((b.w - u * 1.4) / (hi - lo), (b.h - bot - top) / M.mx), w = U * (hi - lo), x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - top - M.mx * U) * .45;
    return { U, lo, hi, y, x0, x1:x0 + w, X:v => x0 + (v - lo) * U, V:x => lo + (x - x0) / U };
  }
  /* the square itself, with its unit squares */
  function oneSq(F, x, f, c, k, dash){
    const s = Math.abs(x) * F.U, X0 = F.X(0), l = x < 0 ? X0 - s : X0; if(s < .6) return "";
    let g = ""; if(F.U > 5 && !dash) for(let i = 1; i < Math.abs(x) - 1e-9; i++){ const q = i * F.U, xx = x < 0 ? X0 - q : X0 + q; g += `M${f1(xx)} ${f1(F.y)}V${f1(F.y - s)}M${f1(l)} ${f1(F.y - q)}H${f1(l + s)}`; }
    return boxR(l, F.y - s, s, s, f, c, dash ? 2 : 2.6, dash) + (g ? `<path d="${g}" stroke="${c}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : "");
  }
  function sqLab(sp, key, F, x, al, col, op, small, pair){
    if(!al || op < .02) return; const u = G.u, s = Math.abs(x) * F.U, cx = F.X(x / 2), num = al.replace(/^area /, ""), fit = w => s > w + u * .7; let fs = Math.min(u * (small ? 1.15 : 1.4), 30), h = al; if(!fit(txW(h, fs)) || s < fs * 1.5) h = num;
    const ins = fit(txW(h, fs)) && s > fs * 1.5; if(!ins) h = al; const sd = pair && !ins && txW(h, u * 1.05) > s - 2; sp.push(txS(key, sd ? F.X(0) + (x < 0 ? -4 : 4) : cx, ins ? F.y - s / 2 + fs * .34 : F.y - s - u * .55, h, { fs:ins ? fs : u * 1.05, c:col, a:sd ? x < 0 ? "end" : "start" : "middle", fix:true, own:true, z:3, o:op, halo:!ins }));
  }
  function lineNums(F, fs, sm){ const w = Math.max(txW(nS(Math.ceil(F.lo)), fs), txW(nS(Math.floor(F.hi)), fs)) + 7, st = [1, 2, 5, 10, 20, 50].find(z => z * F.U > w) || 100, L = []; let s = ""; for(let i = Math.ceil(F.lo); i <= F.hi + 1e-9; i++){ const x = F.X(i), big = i % st === 0; s += `<path d="M${f1(x)} ${f1(F.y - (i === 0 ? G.u * .75 : G.u * .3))}V${f1(F.y + (i === 0 ? G.u * .75 : big ? G.u * .42 : G.u * .25))}" stroke="${i === 0 ? COL.ink : COL.line}" stroke-width="${i === 0 ? 3 : 1.8}"/>`; if(big) L.push({ x, y:F.y + G.u * 1.72, h:nS(i), a:"middle" }); if(sm && F.U * sm > 7) for(let j = sm; j < 1 - 1e-9; j += sm) if(i + j < F.hi) s += `<path d="M${f1(F.X(i + j))} ${f1(F.y)}V${f1(F.y + G.u * .2)}" stroke="${COL.soft}" stroke-width="1.3"/>`; } return [s, L]; }
  function sqS(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, mv = (k, d) => A[k] == null && B[k] == null ? d : lerp(A[k] == null ? B[k] : A[k], B[k] == null ? A[k] : B[k], t), M = { R:mv("R", 5), mx:mv("mx", 5) }; if(A.lo != null || B.lo != null) Object.assign(M, { lo:mv("lo", 0), hi:mv("hi", 5) }); const F = sqF(b, M), ky = o.key || "";
    const [ln, L] = lineNums(F, u * .95, B.sm); sp.push(rawS(ky + "sqL", `<path d="M${f1(F.x0 - u * .5)} ${f1(F.y)}H${f1(F.x1 + u * .5)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>${ln}`, { z:2, o:op }), { t:"nums", k:ky + "sqN", list:L, fs:u * .95, o:op, z:1 });
    const parts_ = S1 => { const E = {}; (S1.gh || []).forEach((g, i) => { const s = g.s * F.U, sm = i === 0; E["g" + r6(g.s)] = [rawS(ky + "gh" + r6(g.s), oneSq(F, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), txS(ky + "gl" + r6(g.s), sm ? F.X(0) + u * .55 : F.X(g.s), sm ? F.y - u * .75 : F.y - s - u * .5, g.lab, { fs:u * 1.05, c:"#475569", a:sm ? "start" : "end", fix:true, own:true, z:3 })]; });
      if(S1.tg){ const g = S1.tg, q = []; sqLab(q, ky + "tgl", F, g.s, g.lab, SQC.tk, 1); E.tg = [rawS(ky + "tg", oneSq(F, g.s, SQC.t, SQC.ts, 0), { z:0 })].concat(q); }
      if(S1.two) S1.two.forEach(v => { const q = []; sqLab(q, ky + "twl" + (v < 0 ? "n" : "p"), F, v, S1.al2, SQC.gk, 1, false, S1.two.length > 1); E["w" + r6(v)] = [rawS(ky + "tw" + (v < 0 ? "n" : "p"), oneSq(F, v, SQC.g, SQC.gs, 0), { z:0 })].concat(q); });
      const P = S1.pts || [], close = P.length > 1 && F.X(P[1].x) - F.X(P[0].x) < txW(P[0].lab, u * 1.05) / 2 + txW(P[1].lab, u * 1.05) / 2 + u * 1.3; P.forEach((p, i) => { const x = F.X(p.x), no = p.no, dx = close ? (i ? 1 : -1) * (txW(p.lab, u * 1.05) / 2 + u * .5 - Math.min(u, Math.abs(p.x) * F.U)) : 0; E["p" + r6(p.x) + p.lab + (no ? "n" : "")] = [no ? rawS(ky + "pd" + i, `<path d="M${f1(x - u * .42)} ${f1(F.y - u * .42)}l${f1(u * .84)} ${f1(u * .84)}m0 ${f1(-u * .84)}l${f1(-u * .84)} ${f1(u * .84)}" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/>`, { z:3 }) : dotS(ky + "pd" + i, [x, F.y], COL.ans, u * .42, { z:3 }), pillS(ky + "pl" + i, (w => clamp(x + dx, b.x + w, b.x + b.w - w))(txW(p.lab, u * 1.05) / 2 + u * .4), F.y + u * 2, p.lab, u * 1.05, no ? "#f1f5f9" : "#dcfce7", no ? "#cbd5e1" : "#86efac", no ? "#64748b" : "#14532d")]; });
      if(S1.say) E.say = [txS(ky + "say", b.x + b.w / 2, b.y + u * 1.25, S1.say, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
      return E; };
    mixK(sp, A === B ? {} : parts_(A), parts_(B), A === B ? 1 : t, op);
    /* the square at x: it slides from one place to the other, and its numbers are only there when it is still */
    const xa = A.x == null ? B.x : A.x, xb = B.x == null ? A.x : B.x; if(xb != null){
      const x = lerp(xa, xb, t), qa = A.x == null ? seg(t, .3, .9) : B.x == null ? 1 - seg(t, .1, .7) : 1, go = Math.abs(xa - xb) > 1e-9, la = go ? 1 - seg(t, 0, .15) : 1, lb = go ? seg(t, .85, 1) : 1; sp.push(rawS(ky + "sq", oneSq(F, x, SQC.f, SQC.s, 0), { z:0, o:op * qa }));
      const lab = (M1, xx, q, z) => { if(q < .02) return; sqLab(sp, ky + "sqA" + z, F, xx, M1.al, SQC.k, op * q * qa); if(M1.sl && Math.abs(xx) * F.U > u * 1.5) sp.push(txS(ky + "sqS" + z, F.X(xx) + (xx < 0 ? -1 : 1) * u * .5, F.y - Math.abs(xx) * F.U / 2 + u * .35, M1.sl, { fs:u * 1.05, c:SQC.k, a:xx < 0 ? "end" : "start", fix:true, own:true, z:3, o:op * q * qa })); if(M1.xl !== false) { const h = M1.xl || `~x~ = ${nS(xx)}`, w = txW(h, u * 1.05) / 2 + u * .4, px = clamp(F.X(xx), b.x + w, b.x + b.w - w), low = (M1.pts || []).some(p => Math.abs(F.X(p.x) - px) < w + txW(p.lab, u * 1.05) / 2 + u * .5); sp.push(pillS(ky + "sqX" + z, px, F.y + u * (low ? 3.2 : 1.86), h, u * 1.05, "#f5f3ff", "#c4b5fd", SQC.k, { o:op * q * qa })); } };
      if(!go) { const same = A.al === B.al && A.sl === B.sl; if(same || t >= 1) lab(B, xb, 1, ""); else { lab(A, xa, 1 - seg(t, 0, .5), "a"); lab(B, xb, seg(t, .5, 1), ""); } } else { lab(A, xa, la, "a"); lab(B, xb, lb, ""); }
      if(B.hd && t >= 1){ sp.push(hdlS(ky + "sqH", [F.X(xb), F.y], COL.live, u * .56)); } else sp.push(dotS(ky + "sqD", [F.X(x), F.y], SQC.s, u * .42, { o:op * qa, z:4 }));
    }
    if(B.hd && t >= 1 && op === 1) G.sl = { F, y:F.y, x:xb, h:Math.abs(xb) * F.U };
    return F;
  }

  /* ---------------- closing in: rows of lines, each one ten times closer ---------------- */
  const dpR = r => { const w = r[1] - r[0]; return w > 1.5 ? 0 : w > .5 ? 1 : w > .05 ? 2 : w > .005 ? 3 : 4; }, stR = r => { const w = r[1] - r[0]; return w > 1.5 ? 1 : n9(w / 10); }, fxT = (v, r) => { const d = dpR(r), s = Math.abs(v).toFixed(d); return (v < 0 ? MINUS : "") + (Math.abs(v - r[0]) < 1e-9 || Math.abs(v - r[1]) < 1e-9 ? String(+s) : s); };
  function zmG(b, M){
    const u = G.u, n = M.rows.length, big = M.sq ? b.h * (n > 2 ? .3 : n > 1 ? .42 : .64) : 0, rh = (b.h - big) / n, mL = u * 3.7, mR = u * 1.7, x0 = b.x + mL, x1 = b.x + b.w - mR;
    return M.rows.map((r, i) => { let X0 = x0, X1 = x1; const y = b.y + big + rh * i + (i === 0 && M.sq ? Math.min(rh - u * 2.1, u * (n > 1 ? 1.4 : 2)) : Math.min(rh - u * 2.1, Math.max(u * 3.7, rh * .6))); if(i === 0 && M.sq){ const U = Math.min((x1 - x0) / (r[1] - r[0]), (y - b.y - u * 1.9) / Math.sqrt(M.c) * (Math.sqrt(M.c) / Math.max(Math.sqrt(M.c), M.gm || 0))), w = U * (r[1] - r[0]); X0 = x0 + (x1 - x0 - w) / 2; X1 = X0 + w; } return { r, i, y, x0:X0, x1:X1, U:(X1 - X0) / (r[1] - r[0]), X:v => X0 + (v - r[0]) / (r[1] - r[0]) * (X1 - X0), V:x => r[0] + (x - X0) / (X1 - X0) * (r[1] - r[0]) }; });
  }
  const zmR = f => Object.assign(f, { U:(f.x1 - f.x0) / (f.r[1] - f.r[0]), X:v => f.x0 + (v - f.r[0]) / (f.r[1] - f.r[0]) * (f.x1 - f.x0), V:x => f.r[0] + (x - f.x0) / (f.x1 - f.x0) * (f.r[1] - f.r[0]) });
  function zmE(b, M, F){
    F = F || zmG(b, M); const u = G.u, E = {}, rt = (M.neg ? -1 : 1) * Math.sqrt(M.c), fs = u * .92, cA = v => sqA(v) < M.c ? "#1d4ed8" : sqA(v) > M.c ? "#c2410c" : COL.ans;
    F.forEach((f, i) => {
      const last = i === F.length - 1, st = stR(f.r), N = Math.round((f.r[1] - f.r[0]) / st), px = f.U * st, wL = Math.max(...[f.r[0], f.r[1]].map(v => txW(fxT(v + (dpR(f.r) ? st : 0), f.r), fs))) + 5, every = px > wL ? 1 : px * 2 > wL ? 2 : 5; let s = `<path d="M${f1(f.x0 - u * .35)} ${f1(f.y)}H${f1(f.x1 + u * .35)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const L = [];
      for(let j = 0; j <= N; j++){ const v = n9(f.r[0] + j * st), x = f.X(v), e = j === 0 || j === N || v === 0; s += `<path d="M${f1(x)} ${f1(f.y - u * (e ? .5 : .28))}V${f1(f.y + u * (e ? .5 : .28))}" stroke="${e ? COL.line : COL.soft}" stroke-width="${e ? 2.6 : 1.6}"/>`; if(j % every === 0 && (N - j >= every || j === N) || j === N) L.push({ x, y:f.y + u * 1.55, h:fxT(v, f.r), a:"middle" }); }
      E["r" + i] = [rawS("zr" + i, s, { z:2 }), { t:"nums", k:"zn" + i, list:L, fs, z:1, x:f.x0 }, txS("zx" + i, i === 0 && M.sq ? f.x0 - u * 1.1 : b.x + u * 1.6, f.y + u * 1.55, "~x~", { fs:u * 1.02, c:COL.times, a:"end", fix:true, own:true, z:3 }), ...(i === 0 && M.sq ? [] : [txS("zA" + i, b.x + u * 1.9, f.y - u * .95, "~x~^{2}", { fs:u * 1.02, c:COL.tealD, a:"end", fix:true, own:true, z:3 })])];
      /* the areas above the line: the two ends, and every place that was tried */
      const T = i === 0 && M.sq ? [] : [...new Set([f.r[0], f.r[1]].concat(last ? (M.tr || []).concat(M.x == null ? [] : [M.x], M.sg || []) : F[i + 1] ? F[i + 1].r : []).map(n9))].filter(v => !(last && M.hf === v) && v >= f.r[0] - 1e-9 && v <= f.r[1] + 1e-9).sort((a, c) => a - c); let pv = -1e9, up = 0;
      T.forEach(v => { const h = nS(sqA(v)), w = txW(h, fs), sd = last && M.sg ? v === n9(M.sg[0]) ? -1 : v === n9(M.sg[1]) ? 1 : 0 : last && M.tg && Math.abs(f.X(v) - f.X(rt)) < w / 2 + 5 ? Math.sign(v - rt) : 0, x = f.X(v) + sd * (w / 2 - u * .25); if(x - w / 2 < pv + 5){ up = up ? 0 : 1; } else up = 0; if(!up) pv = x + w / 2; if(up && last && M.hf != null) return; E["a" + i + "_" + v + (up ? "u" : "")] = [txS("za" + i + "_" + v, x, f.y - u * (.95 + up * 1.1), h, { fs, c:cA(v), fix:true, own:true, z:3 })].concat(up ? [rawS("zq" + i + "_" + v, `<path d="M${f1(x)} ${f1(f.y - u * 1.9)}V${f1(f.y - u * .5)}" stroke="#cbd5e1" stroke-width="1.2"/>`, { z:0 })] : []); });
      const sg = last ? M.sg : F[i + 1] && F[i + 1].r; if(sg) E["s" + i + "_" + sg[0] + "_" + sg[1]] = [rawS("zs" + i, `<path d="M${f1(f.X(sg[0]))} ${f1(f.y)}H${f1(f.X(sg[1]))}" stroke="${SQC.ts}" stroke-opacity=".5" stroke-width="${f1(u * .62)}"/>`, { z:1 })];
      if(!last){ const g = F[i + 1], a = f.X(g.r[0]), c = f.X(g.r[1]), y1 = f.y + u * 2, y2 = g.y - u * 2.1; if(y2 > y1 + 3) E["z" + i] = [rawS("zz" + i, `<path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}H${f1(g.x1)}L${f1(c)} ${f1(y1)}Z" fill="${SQC.ts}" fill-opacity=".07"/><path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}M${f1(c)} ${f1(y1)}L${f1(g.x1)} ${f1(y2)}" stroke="${SQC.ts}" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>`, { z:0 })]; }
      if(M.tg && rt >= f.r[0] - 1e-9 && rt <= f.r[1] + 1e-9 && !(i === 0 && M.sq)){ const x = f.X(rt), h = M.nm && last ? M.nm : null; E["t" + i + (h || "")] = [rawS("zt" + i, `<path d="M${f1(x)} ${f1(f.y - u * 2.75)}V${f1(f.y + u * .55)}" stroke="${SQC.ts}" stroke-width="2.8"/>`, { z:3 }), pillS("zp" + i, clamp(x, f.x0, f.x1), f.y - u * 3, nS(M.c), u * .98, SQC.t, "#f9a8d4", SQC.tk)].concat(h ? [pillS("zh" + i, x, f.y + u * 1.72, h, u * 1.02, SQC.t, "#f9a8d4", SQC.tk)] : []); }
      if(last && M.hf != null){ const x = f.X(M.hf), h = nS(sqA(M.hf)); E["h" + i] = [rawS("zf" + i, `<path d="M${f1(x)} ${f1(f.y - u * 1.75)}V${f1(f.y + u * .7)}" stroke="${COL.times}" stroke-width="2.6" stroke-dasharray="4 3"/>`, { z:3 }), pillS("zg" + i, x, f.y - u * 2.02, h, u * .92, "#f5f3ff", "#c4b5fd", SQC.k), pillS("zk" + i, x, f.y + u * 1.62, nS(M.hf), u * .92, "#f5f3ff", "#c4b5fd", SQC.k)]; }
      if(last && M.mk) M.mk.forEach((v, j) => { E["m" + v] = [dotS("zm" + j, [f.X(v), f.y], COL.times, u * .36, { z:3 })]; });
      if(last && M.x != null){ const x = f.X(M.x); E["x"] = [M.hd ? hdlS("zH", [x, f.y], COL.live, u * .52) : dotS("zD", [x, f.y], SQC.s, u * .4, { z:4 }), pillS("zX", x, f.y + u * 1.62, fxT(M.x, f.r), u * .98, "#f5f3ff", "#c4b5fd", SQC.k)]; if(M.hd) G.sl = { F:f, y:f.y, x:M.x, h:0 }; }
      if(i === 0 && M.sq && M.xq && M.x != null && !(M.tq && M.x === 0)){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; sqLab(q, "zXl", S0, M.x, `area ${nS(sqA(M.x))}`, SQC.k, 1); E.xq = [rawS("zXq", oneSq(S0, M.x, SQC.f, SQC.s, 0), { z:0 })].concat(q); }
      if(i === 0 && M.sq){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; (M.gh || []).forEach((g, j) => { E["g" + g.s] = [rawS("zgh" + j, oneSq(S0, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), j === 0 ? txS("zgl0", S0.X(0) + u * .45, f.y - u * .55, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 }) : txS("zgl1", S0.X(g.s) + u * .4, f.y - g.s * S0.U + u * .75, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 })]; }); if(M.tq && M.xq && M.x != null) E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), "none", SQC.ts, 0, "7 5"), { z:1 })]; else if(M.tq){ sqLab(q, "zql", S0, Math.sqrt(M.c), `area ${nS(M.c)}`, SQC.tk, 1, true); E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), SQC.t, SQC.ts, 0), { z:0 })].concat(q); } }
    });
    return E;
  }
  /* the rows that are in both pictures glide to their new places */
  function zmS(sp, b, A, B, t, o){
    if(A === B || t >= 1){ mixK(sp, {}, zmE(b, B), 1, o && o.o); return; }
    const FA = zmG(b, A), FB = zmG(b, B), mix = (P, Q) => P.map((f, i) => { const g = Q[i]; if(!g || g.r[0] !== f.r[0] || g.r[1] !== f.r[1]) return f; const [a, c] = P === FA ? [f, g] : [g, f]; return zmR(Object.assign({}, f, { y:lerp(a.y, c.y, t), x0:lerp(a.x0, c.x0, t), x1:lerp(a.x1, c.x1, t) })); }); mixK(sp, zmE(b, Object.assign({}, A, { hd:false }), mix(FA, FB)), zmE(b, B, mix(FB, FA)), t, o && o.o);
  }

  /* ---------------- equal squares ---------------- */
  function cpG(b, M){ const u = G.u, d = M.d || 0, n = d ? 1 : M.a, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min((b.w - u * 2) / (cols * 1.1), (b.h - u * 6.4) / (rows * 1.1), u * (d ? 15 : 9.5)), g = s * .1, w = cols * s + (cols - 1) * g, h = rows * s + (rows - 1) * g, x0 = b.x + (b.w - w) / 2, y0 = b.y + u * 3.2 + Math.max(0, (b.h - u * 6.4 - h) / 2); return { s, g, w, h, x0, y0, n, d, P:Array.from({ length:n }, (_, i) => [x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g)]) }; }
  function cpE(b, M){
    const u = G.u, g = cpG(b, M), E = {}, fs = Math.min(u * 1.7, g.s * .34);
    if(g.d){ const w = g.s / g.d, all = M.one, [x, y] = g.P[0]; E["d" + (all ? 1 : 0)] = [rawS("cd", boxR(x, y, g.s, g.s, all ? SQC.f : "#fff", SQC.s, 2.6, all ? "" : "7 5") + boxR(x, y, w, g.s, SQC.f, SQC.s, 2.6) + Array.from({ length:g.d - 1 }, (_, i) => `<path d="M${f1(x + w * (i + 1))} ${f1(y)}V${f1(y + g.s)}" stroke="${SQC.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`).join(""), { z:1 }), all ? txS("cl", x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:SQC.k, fix:true, own:true, z:3, bg:"#ede9fe" }) : txS("cl", x + w / 2, y + g.s / 2 + fs * .35, M.lab, { fs:Math.min(fs, w * .5), c:SQC.k, fix:true, own:true, z:3 })]; }
    else g.P.forEach(([x, y], i) => { const off = M.one && i > 0; E["c" + i + (off ? "o" : "") + M.lab] = [rawS("cq" + i, boxR(x, y, g.s, g.s, off ? "#f8fafc" : SQC.f, off ? COL.faint : SQC.s, off ? 2 : 2.6, off ? "6 5" : ""), { z:1 }), txS("ct" + i, x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:off ? COL.soft : SQC.k, fix:true, own:true, z:3, halo:false })]; });
    if(M.tot){ const y = g.y0 - u * .75, x0 = g.x0, x1 = g.d && !M.one ? g.x0 + g.s / g.d : g.x0 + (M.one && !g.d ? g.s : g.w); E["t" + M.tot + (M.one ? 1 : 0)] = [rawS("cb", `<path d="M${f1(x0)} ${f1(y + u * .4)}V${f1(y)}H${f1(x1)}V${f1(y + u * .4)}" stroke="${COL.soft}" stroke-width="2.2" fill="none"/>`, { z:1 }), txS("cT", Math.max((x0 + x1) / 2, b.x + txW(M.tot, u * 1.25) / 2 + 4), y - u * .55, M.tot, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3 })]; }
    if(M.cap) E["k" + M.cap] = [txS("cC", b.x + b.w / 2, g.y0 + g.h + u * 1.9, M.cap, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
    return E;
  }
  const cpS = (sp, b, A, B, t, o) => mixK(sp, A === B || t >= 1 ? {} : cpE(b, A), cpE(b, B), A === B ? 1 : t, o && o.o);
  /* small ones to choose from: n equal squares, one square n times as wide, a strip n wide and x high, part of a square */
  function miniC(kind, n, w, h){
    w = w || 210; h = h || 74; const c = SQC.s, T = (x, y, s, fs) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs}" text-anchor="middle" style="font-family:var(--mathFont);font-weight:700" fill="${SQC.k}">${s}</text>`, x2 = `<tspan font-style="italic">x</tspan><tspan dy="-.42em" font-size=".66em">2</tspan>`, xi = `<tspan font-style="italic">x</tspan>`; let s = "";
    if(kind === "sqs"){ const a = Math.min(h * .62, (w - 12) / (n * 1.14)), W = n * a * 1.14 - a * .14, x0 = (w - W) / 2, y = (h - a) / 2; for(let i = 0; i < n; i++) s += boxR(x0 + i * a * 1.14, y, a, a, SQC.f, c, 2) + (a > 17 ? T(x0 + i * a * 1.14 + a / 2, y + a / 2 + 5, x2, Math.min(16, a * .52).toFixed(1)) : ""); }
    else if(kind === "big"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + a * i / n)} ${f1(y)}V${f1(y + a)}M${f1(x)} ${f1(y + a * i / n)}H${f1(x + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; s += T(x + a / 2, h - 1, n + xi, 13) + T(x + a + 14, y + a / 2 + 4, n + xi, 13); }
    else if(kind === "strip"){ const W = Math.min(w * .7, 26 * n), a = h * .2, x = (w - W) / 2, y = h * .32; s += boxR(x, y, W, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + W * i / n)} ${f1(y)}V${f1(y + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; for(let i = 0; i < n; i++) s += T(x + W * (i + .5) / n, y + a + 15, xi, 14); s += T(x - 10, y + a / 2 + 5, "1", 13); }
    else if(kind === "part"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y, a / n, a, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    else { const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y + a - a / n, a / n, a / n, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  }

  /* ---------------- the areas stood up ---------------- */
  function cvS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, u = G.u, M = B, R = M.R, top = Math.max(R * R, M.c * 1.08), lo = Math.min(0, M.c * 1.5), H = b.h - u * 4.6, k = H / (top - lo), U = (b.w - u * 3.4) / (2 * R), cx = b.x + b.w / 2 + u * .4, y0 = b.y + u * 1.8 + top * k, X = v => cx + v * U, Y = a => y0 - a * k, n = Math.floor(R), st = U * 1 > u * 1.7 ? 1 : 2; let s = "";
    for(let i = -n; i <= n; i++){ const h = i * i * k * seg(t, .1 + .3 * Math.abs(i) / (n + 1), .6 + .3 * Math.abs(i) / (n + 1)); if(i) s += boxR(X(i) - U * .3, y0 - h, U * .6, h, SQC.f, SQC.s, 1.8); }
    s += `<path d="M${f1(X(-R))} ${f1(y0)}H${f1(X(R))}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; sp.push(rawS("cvB", s, { z:0, o:op })); const L = []; for(let i = -n; i <= n; i++) if(i % st === 0) L.push({ x:X(i), y:y0 + u * 1.5, h:nS(i), a:"middle" }); sp.push({ t:"nums", k:"cvN", list:L, fs:u * .95, o:op, z:1 });
    const q = seg(t, .6, 1), P = []; for(let i = 0; i <= 80; i++){ const x = lerp(-R, R, i / 80); P.push([X(x), Y(x * x)]); } sp.push(plS("cvC", P, COL.times, { sw:3.4, z:2, soft:true, o:op * q }));
    sp.push(rawS("cvL", `<path d="M${f1(X(-R))} ${f1(Y(M.c))}H${f1(X(R))}" stroke="${SQC.ts}" stroke-width="3"/>`, { z:2, o:op * q }), txS("cvT", M.c < 0 ? X(-R) : X(0), Y(M.c) - u * (M.c ? .55 : 1.5), `area ${nS(M.c)}`, { fs:u * 1.05, c:SQC.tk, a:M.c < 0 ? "start" : "middle", fix:true, own:true, z:3, o:op * q }));
    if(M.c >= 0){ const r = Math.sqrt(M.c); (r > 1e-9 ? [-r, r] : [0]).forEach((v, i) => { const lb = M.labs ? M.labs[i] : nS(v); sp.push(dotS("cvD" + i, [X(v), Y(M.c)], COL.ans, u * .42, { z:3, o:op * q }), rawS("cvG" + i, `<path d="M${f1(X(v))} ${f1(Y(M.c))}V${f1(y0)}" stroke="${COL.ans}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:2, o:op * q }), pillS("cvP" + i, X(v) + (r > 1e-9 && 2 * r * U < txW(lb, u * 1.02) + u * 1.4 ? (i ? 1 : -1) * (txW(lb, u * 1.02) / 2 + u * .5 - r * U) : 0), y0 + u * 1.6, lb, u * 1.02, "#dcfce7", "#86efac", "#14532d", { o:op * q })); }); }
  }


  /* ================= relate/dots.js: squares on a grid and on dots (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js and sqline.js. A length is written on an edge, in cm. An area is written inside a shape, in cm². Everything is true to scale unless it says so.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       grS  { m:"gr", wd, rs, s, cell, sb, al, rows, rt, gh, blk, dc, hd }   an upright square with a side of s. wd: the longest side there has to be room for · rs room beside it, in cm
              cell the 1 cm squares are drawn · sb its side, as words (on two edges) · al its area, as words · rows how many rows have been counted · hd the corner can be dragged (G.cg is then the square under the hand)
              rt:{ w, h, al, sb, sl } a shape beside it · gh:[{ s, lab, at:"r" in the corner | "t" above | "i" inside }] dashed squares · blk:{ d, k, n } k by k smaller squares with a side of d, n of them picked out · dc:{ w, f, L:[main, side strip, top strip, corner] } its four parts when the side is w + f
       gnS  { m:"gn", n, d, L:[square, strip, strip, corner], tot }   one more on each side (d 1), or one less (d −1); not to scale, and it says so
       twS  { m:"tw", s, p, al, sl }   two equal squares: p 0 as they are, 1 cut along a diagonal, 2 the four pieces make one square
       dtS  { m:"dt", nx, ny, ox, oy, a, b, … }   a square on dots 1 cm apart: its side goes a across and b up from the dot (ox, oy)
              gl grid lines · ru how far across and up, ri the same on a triangle that has swung in · al its area · sl its side · sq false: only its side · bx the upright square around it, bs the side of that, ba its area · tr the four corner triangles, tl the area of each · out they are taken away
              rc the rectangle one of them is half of · sw 0 → 1 they swing in, half a turn about the middle of each side · md the area of the square left in the middle · hd its corner can be dragged (G.dg) · ch:{ lo, hi, got:{ area:[a, b] }, on, no } the areas made so far */
  const cmL = v => `${nS(v)} cm`, cmA = v => `${nS(v)} cm²`, LNC = { a:COL.start, b:COL.step }, TRC = { f:"#ffe4e6", s:"#e11d48", k:"#9f1239" }, TGC = { f:"#fef3c7", s:"#d97706", k:"#92400e" };
  const pathP = (P, f, c, sw, d) => `<path d="M${P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${f}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  const halfT = (p, c, t) => { const r = t * Math.PI, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; }, midP = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  /* an area, as large as its shape has room for; null when there is no room */
  function areaS(key, x, y, h, w, ht, o){ o = o || {}; const u = G.u, fs = Math.min(o.mx || u * 1.45, w / (txW(h, 1) + .55), ht / 1.35); return fs < Math.max(9.5, u * (o.mn || .66)) ? null : o.bare ? txS(key, x, y + fs * .34, h, Object.assign({ fs, c:SQC.k, fix:true, own:true, z:4 }, o)) : pillS(key, x, y + fs * .32, h, fs, "#fff", o.bc || SQC.s, o.c || SQC.k, Object.assign({}, o)); }
  /* the words that change between two states: the old ones go, then the new ones come */
  const swapW = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .35), "~"); if(b) f(b, seg(t, .55, 1), ""); };

  /* ---------------- an upright square on a grid ---------------- */
  function grF(b, M){
    const u = G.u, mL = txW(M.wl || "10 cm", u * 1.15) + u * 1.1, gp = M.rs ? u * 2.6 : 0, mB = u * (M.bb || 2.2), mT = u * (M.tp || 1.1), H = M.wd, fU = m => Math.max(.5, Math.min((b.w - mL - m - gp) / (M.wd + (M.rs || 0)), (b.h - mB - mT) / H, u * 7)), mR = M.rs ? Math.max(u * .8, u * 2.7 - M.rs * fU(u * .8) / 2) : u * 1.8;
    const U = fU(mR), w = U * (M.wd + (M.rs || 0)) + gp, x0 = b.x + mL + Math.max(0, b.w - mL - mR - w) / 2, y = b.y + b.h - mB - Math.max(0, b.h - mB - mT - H * U) / 2;
    return { U, gp, x0, y, rx:x0 + M.wd * U + gp, X:v => x0 + v * U, Y:v => y - v * U, V:p => Math.max((p[0] - x0) / U, (y - p[1]) / U) };
  }
  function cellP(x0, y0, w, h, U){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x0 + i * U)} ${f1(y0)}V${f1(y0 - h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x0)} ${f1(y0 - i * U)}H${f1(x0 + w * U)}`; return g; }
  function grE(F, M){
    const u = G.u, E = {}, U = F.U, s = M.s, X = F.X, Y = F.Y;
    if(M.gh) M.gh.forEach((g, i) => { const c = g.c || COL.line, q = g.s * U, L = [rawS("ghr" + i, boxR(F.x0, Y(g.s), q, q, "none", c, 2.2, "7 5"), { z:2 })], fs = Math.min(u, Math.max(9.6, U * .62)); if(g.lab && (g.at === "t" || g.at === "i" || U > 12)){ const at = g.at || "r"; L.push(at === "t" ? txS("ghl" + i, X(g.s), Y(g.s) - u * .42, g.lab, { fs:u, a:"end", c, fix:true, own:true }) : at === "i" ? txS("ghl" + i, X(0) + u * .5, Y(g.s) + u * 1.2, g.lab, { fs:u, a:"start", c, fix:true, own:true }) : txS("ghl" + i, X(g.s) - U * .5, Y(g.s - .5) + fs * .35, g.lab, { fs, c, fix:true, own:true })); } E["gh" + g.s] = L; });
    if(M.rt){ const r = M.rt, w = r.w * U, h = r.h * U, x = M.s == null ? F.rx : X(M.s) + F.gp, fs = Math.min(u * 1.1, 28); E.rt = [rawS("rtB", boxR(x, F.y - h, w, h, TGC.f, TGC.s, 2.6) + (M.cell && U > 6 ? `<path d="${cellP(x, F.y, r.w, r.h, U)}" stroke="${TGC.s}" stroke-opacity=".4" stroke-width="1.2" fill="none"/>` : ""), { z:1 })];
      if(r.al){ const p = areaS("rtA", x + w / 2, F.y - h / 2, r.al, w, h, { bc:TGC.s, c:TGC.k, mx:u * 1.2 }) || pillS("rtA", x + w / 2, F.y - h - u * .75, r.al, u * 1.05, "#fff", TGC.s, TGC.k); E.rt.push(p); }
      if(r.sb) E.rt.push(txS("rtS", x + w / 2, F.y + u * 1.45, r.sb, { fs, c:COL.ink, fix:true, own:true })); if(r.sl) E.rt.push(txS("rtL", x - u * .45, F.y - h / 2 + fs * .35, r.sl, { fs, a:"end", c:COL.ink, fix:true, own:true })); }
    if(M.blk){ const { d, k, n } = M.blk, D = d * U; let g = ""; for(let j = 0; j < k; j++) for(let i = 0; i < k; i++) if(n == null || j * k + i < n) g += boxR(X(i * d), Y((j + 1) * d), D, D, n == null ? "none" : "rgba(124,58,237,.2)", SQC.s, 2.4); E["blk" + (n == null ? "" : n)] = [rawS("blk", g, { z:2 })];
      if(D > u * 1.3) for(let j = 0; j < k; j++) for(let i = 0; i < k; i++) if(n == null || j * k + i < n) E["blk" + (n == null ? "" : n)].push(txS("bk" + (j * k + i), X((i + .5) * d), Y((j + .5) * d) + Math.min(u * 1.2, D * .4) * .35, String(j * k + i + 1), { fs:Math.min(u * 1.2, D * .42), c:SQC.k, fix:true, own:true })); }
    if(M.dc){ const { w, f, L } = M.dc, W = w * U, D = f * U, C = [["#ede9fe", SQC.s], ["#fef3c7", TGC.s], ["#fef3c7", TGC.s], ["#dcfce7", SQC.gs]], fs = Math.min(u * 1.15, D * .62);
      E.dc = [rawS("dcB", boxR(X(0), Y(w), W, W, C[0][0], C[0][1], 2.2) + boxR(X(w), Y(w), D, W, C[1][0], C[1][1], 2.2) + boxR(X(0), Y(w + f), W, D, C[2][0], C[2][1], 2.2) + boxR(X(w), Y(w + f), D, D, C[3][0], C[3][1], 2.2) + (M.cell && U > 9 ? `<path d="${cellP(X(0), F.y, w + f, w + f, U)}" stroke="${SQC.s}" stroke-opacity=".22" stroke-width="1.1" fill="none"/>` : ""), { z:1 })];
      if(L[0]) E.dc.push(txS("dc0", X(w / 2), Y(w / 2) + u * .5, L[0], { fs:Math.min(u * 1.5, W * .5), c:SQC.k, fix:true, own:true })); const inn = Math.max(...[L[1], L[2]].map(h => h ? txW(h, 1) : 0)) * Math.max(9.6, u * .8) < D - 4, f2 = Math.min(fs, (D - 4) / Math.max(.5, ...[L[1], L[2]].map(h => h ? txW(h, 1) : 0)));
      if(L[1]) E.dc.push(inn ? txS("dc1", X(w + f / 2), Y(w / 2) + f2 * .35, L[1], { fs:f2, c:TGC.k, fix:true, own:true }) : txS("dc1", X(w + f) + u * .45, Y(w / 2) + u * .35, L[1], { fs:u, a:"start", c:TGC.k, fix:true, own:true })); if(L[2]) E.dc.push(inn ? txS("dc2", X(w / 2), Y(w + f / 2) + f2 * .35, L[2], { fs:f2, c:TGC.k, fix:true, own:true }) : txS("dc2", X(w / 2), Y(w + f) - u * .4, L[2], { fs:u, c:TGC.k, fix:true, own:true }));
      if(L[3]) E.dc.push(txW(L[3], u * .72) < D - 3 ? txS("dc3", X(w + f / 2), Y(w + f / 2) + Math.min(u, D / txW(L[3], 1.15)) * .35, L[3], { fs:Math.min(u, D / txW(L[3], 1.15)), c:SQC.gk, fix:true, own:true }) : txS("dc3", X(w + f) + u * .45, Y(w + f / 2) + u * .35, L[3], { fs:u, a:"start", c:SQC.gk, fix:true, own:true })); }
    return E;
  }
  function grS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, F = grF(b, B), at = (p, q) => lerp(p == null ? q : p, q, t), s = A.s == null || B.s == null ? B.s : at(A.s, B.s), U = F.U, z = t >= 1;
    if(s != null){
      const q = s * U, x = F.x0, y = F.y - q, fd = B.dc ? .0 : A.dc && !z ? seg(t, .3, .9) : 1, fd2 = B.dc && !z ? 1 - seg(t, .1, .6) : fd;
      if(fd2 > .01) sp.push(rawS("grB", boxR(x, y, q, q, B.f || SQC.f, SQC.s, 2.8) + (B.cell && U > 6 ? `<path d="${cellP(x, F.y, s, s, U)}" stroke="${SQC.s}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : ""), { z:0, o:op * fd2 }));
      const r0 = A.rows || 0, r1 = B.rows || 0; if(r0 || r1){ const r = z ? r1 : at(r0, r1), n = Math.min(s, r), fs = Math.min(u * 1.02, U * .7); if(n > .01) sp.push(rawS("grR", `<rect x="${f1(x)}" y="${f1(F.y - n * U)}" width="${f1(q)}" height="${f1(n * U)}" fill="${SQC.s}" opacity=".18"/>`, { z:0, o:op })); for(let i = 1; i <= n + 1e-6; i++) sp.push(txS("grc" + i, F.X(s) + u * .4, F.Y(i - .5) + fs * .35, nS(n9(i * s)), { fs, a:"start", c:i === s ? SQC.k : COL.muted, fix:true, own:true, o:op })); }
      const fs = Math.min(u * 1.2, 30); swapW(A.sb, B.sb, t, (h, p, k) => { if(p > .02) sp.push(txS("grS" + k, x + q / 2, F.y + u * 1.5, h, { fs, c:COL.ink, fix:true, own:true, o:op * p }), txS("grT" + k, x - u * .5, F.y - q / 2 + fs * .35, h, { fs, a:"end", c:COL.ink, fix:true, own:true, o:op * p })); });
      swapW(A.al, B.al, t, (h, p, k) => { if(p < .02) return; const a = areaS("grA" + k, x + q / 2, F.y - q / 2, h, q, q, { o:op * p }) || pillS("grA" + k, x + q / 2, y - u * .8, h, u * 1.1, "#fff", SQC.s, SQC.k, { o:op * p }); sp.push(a); });
      if(B.hd && z && op === 1 && !G.card){ G.cg = { F, s, wd:B.wd }; sp.push(hdlS("grH", [F.X(s), F.Y(s)], SQC.s, u * .62)); }
    }
    mixK(sp, grE(F, A), grE(F, B), t, op); if(B.cap) capS(sp, "grC", b.x + b.w / 2, F.y + u * 2.9, B.cap, { o:op });
  }

  /* ---------------- one more, or one less, on each side ---------------- */
  function gnS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, M = B, N = 8, less = M.d < 0, mL = u * 3, mB = u * 3.6, mT = u * 2.4, U = Math.min((b.w - mL - u * 2.6) / (N + 1), (b.h - mB - mT) / (N + 1), u * 2.6), S0 = N * U, T = S0 + U, x0 = b.x + mL + (b.w - mL - u * 2.6 - T) / 2, y0 = b.y + mT + T + Math.max(0, b.h - mB - mT - T) / 2, fs = Math.min(u * 1.15, U * .72), L = M.L || [], G1 = {}, C = less ? TRC : TGC, dash = "6 5";
    const E = Q => { const e = {}, l = Q.L || []; 
      const add = (k, h, x, y, f, c) => { if(h) e["l" + k + h] = [txS("gn" + k, x, y + f * .35, h, { fs:f, c, fix:true, own:true })]; }; add(0, l[0], x0 + S0 / 2, y0 - S0 / 2, u * 1.5, SQC.k); if(Q.ex !== 0){ add(1, l[1], x0 + S0 + U / 2, y0 - S0 / 2, fs, C.k); add(2, l[2], x0 + S0 / 2, y0 - S0 - U / 2, fs, C.k); if(!less) add(3, l[3], x0 + S0 + U / 2, y0 - S0 - U / 2, fs, SQC.gk); }
      return e; };
    void G1; void L; const eA = A.ex === 0 ? 0 : 1, ex = lerp(eA, M.ex === 0 ? 0 : 1, t), bx = (id, x, y, w, h, f, k, d, g) => { if(g > .01) sp.push(rawS(id, boxR(x, y, w, h, f, k, 2.2, d), { z:1, o:op * Math.min(1, g * 2.2) })); }, g1 = seg(ex, 0, .5), g2 = seg(ex, .2, .7), g3 = seg(ex, .65, 1), far = U * 1.6;
    /* the strips slide on, one beside the square and one on top, and then the corner drops into the gap */
    if(less){ bx("gnR", x0 + S0, y0 - T, U, T, C.f, C.s, dash, 1); bx("gnU", x0, y0 - T, S0, U, C.f, C.s, dash, 1); } else { bx("gnR", x0 + S0 + far * (1 - ease(g1)), y0 - S0, U, S0, C.f, C.s, "", g1); bx("gnU", x0, y0 - T - far * (1 - ease(g2)), S0, U, C.f, C.s, "", g2); bx("gnC", x0 + S0 + far * .6 * (1 - ease(g3)), y0 - T - far * .6 * (1 - ease(g3)), U, U, SQC.g, SQC.gs, "", g3); }
    sp.push(rawS("gnB", boxR(x0, y0 - S0, S0, S0, SQC.f, SQC.s, 2.8), { z:1, o:op }));
    mixK(sp, E(A), E(B), eA === (M.ex === 0 ? 0 : 1) ? t : seg(t, .75, 1), op); const nm = less ? [nS(M.n - 1), "1"] : [nS(M.n), "1"], one = ex > .75, o1 = op * seg(ex, .75, 1); sp.push(txS("gnx", x0 + S0 / 2, y0 + u * 1.5, nm[0], { fs:u * 1.15, fix:true, own:true, o:op }), txS("gny", x0 - u * .5, y0 - S0 / 2 + u * .4, nm[0], { fs:u * 1.15, a:"end", fix:true, own:true, o:op })); if(one) sp.push(txS("gnx1", x0 + S0 + U / 2, y0 + u * 1.5, nm[1], { fs:u * 1.15, fix:true, own:true, o:o1 }), txS("gny1", x0 - u * .5, y0 - S0 - U / 2 + u * .4, nm[1], { fs:u * 1.15, a:"end", fix:true, own:true, o:o1 }));
    capS(sp, "gnc", b.x + b.w / 2, y0 + u * 3, "Not drawn to scale", { fs:u * .9, o:op });
  }

  /* ---------------- two equal squares make one ---------------- */
  function twS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, s = B.s, p = A.p == null ? B.p : lerp(A.p, B.p, t), g = .35 * s, c = s * Math.SQRT2, mB = u * 2.6, mT = u * 2, U = Math.min((b.w - u * 5) / (2 * s + g), (b.h - mB - mT) / c, u * 14 / s), cx = b.x + b.w / 2, y0 = b.y + mT + (b.h - mB - mT + c * U) / 2, w = (2 * s + g) * U, x1 = cx - w / 2, q = s * U, x2 = x1 + q + g * U, yb = y0 - (c * U - q) / 2, m = ease(clamp(p - 1, 0, 1)), C = [cx, y0 - c * U / 2], H = c * U / 2;
    /* a piece: where its right angle is, which way the middle of its long side is from there, and where that has to go */
    const P = [[[x1 + q, yb], 135, 180], [[x1, yb - q], 315, 360], [[x2 + q, yb], 135, 90], [[x2, yb - q], 315, 270]], F = [SQC.f, "#ddd6fe", "#dbeafe", "#bfdbfe"], K = [SQC.s, SQC.s, COL.start, COL.start]; let svg = "";
    if(p < 1 - 1e-9 || (p <= 1 && m === 0)){ svg += boxR(x1, yb - q, q, q, SQC.f, SQC.s, 2.6) + boxR(x2, yb - q, q, q, "#dbeafe", COL.start, 2.6); }
    if(p > .02){ if(m === 0){ const cu = clamp(p, 0, 1); [[x1, SQC.s], [x2, COL.start]].forEach(([x, k]) => { svg += `<path d="M${f1(x)} ${f1(yb)}L${f1(x + q * cu)} ${f1(yb - q * cu)}" stroke="${k}" stroke-width="3" stroke-dasharray="8 6" fill="none"/>`; }); } else svg = ""; }
    if(m > 0) svg = P.map(([R, a0, a1], i) => { const an = lerp(a0, a1, m) * Math.PI / 180, r = [lerp(R[0], C[0], m), lerp(R[1], C[1], m)], hx = Math.cos(an), hy = -Math.sin(an), M0 = [r[0] + hx * H, r[1] + hy * H]; return pathP([r, [M0[0] - hy * H, M0[1] + hx * H], [M0[0] + hy * H, M0[1] - hx * H]], F[i], K[i], 2.4); }).join("");
    sp.push(rawS("twB", svg, { z:1, o:op })); const fs = Math.min(u * 1.2, 30), e0 = 1 - seg(p, 1, 1.25), e2 = seg(p, 1.75, 2);
    if(e0 > .02){ sp.push(txS("tw1", x1 + q / 2, yb + u * 1.5, cmL(s), { fs, fix:true, own:true, o:op * e0 }), txS("tw2", x2 + q / 2, yb + u * 1.5, cmL(s), { fs, fix:true, own:true, o:op * e0 })); if(B.a1) [x1, x2].forEach((x, i) => sp.push(pillS("twa" + i, x + q / 2, yb - q / 2 + u * .4, B.a1, u * 1.1, "#fff", i ? COL.start : SQC.s, i ? "#1e3a8a" : SQC.k, { o:op * e0 }))); }
    if(e2 > .02){ if(B.al) sp.push(pillS("twA", C[0], C[1] + u * .45, B.al, u * 1.35, "#fff", SQC.s, SQC.k, { o:op * e2 })); if(B.sl) sp.push(txS("twS", C[0], y0 + u * 1.55, B.sl, { fs, c:COL.ink, fix:true, own:true, o:op * e2 })); }
    if(B.dg && m === 0) sp.push(txS("twD", x1 + q * .5 - u * .5, yb - q * .5 - u * .5, B.dg, { fs:u * 1.05, a:"end", c:SQC.k, fix:true, own:true, o:op, rot:0 }));
  }

  /* ---------------- a square on dots ---------------- */
  function dtF(b, M){
    const u = G.u, mL = u * 1.6, mB = u * 2.4, mT = u * (M.mt || 1.9), h = b.h - mB - mT, fR = m => Math.min((b.w - mL - m) / M.nx, h / M.ny, u * 5); let mR = u * (M.mr || 1.6);
    /* room on its right for what is written there (nd) */
    if(M.nd) for(let i = 0; i < 4; i++){ const s = u * M.nd - mR - (M.nx - M.ox - M.a) * fR(mR); if(s > 0) mR += s; } const w = b.w - mL - mR, U = fR(mR), nx = Math.max(M.nx, Math.floor(w / U + .02)), ny = Math.max(M.ny, Math.floor(h / U + .02)), dx = Math.floor((nx - M.nx) / 2), dy = Math.floor((ny - M.ny) / 2), x0 = b.x + mL + (w - nx * U) / 2 + dx * U, y0 = b.y + mT + h - (h - ny * U) / 2 - dy * U;
    return { U, X:x => x0 + x * U, Y:y => y0 - y * U, P:(x, y) => [x0 + x * U, y0 - y * U], V:p => [(p[0] - x0) / U, (y0 - p[1]) / U], lo:[-dx, -dy], hi:[nx - dx, ny - dy] };
  }
  const sqP = M => { const { ox, oy, a, b } = M; return [[ox, oy], [ox + a, oy + b], [ox + a - b, oy + a + b], [ox - b, oy + a]]; }, bxP = M => { const { ox, oy, a, b } = M; return [[ox + a, oy], [ox + a, oy + a + b], [ox - b, oy + a + b], [ox - b, oy]]; };
  function dtE(F, M){
    const u = G.u, E = {}, U = F.U, { a, b, ox, oy } = M, P = sqP(M).map(p => F.P(...p)), C = bxP(M).map(p => F.P(...p)), n = a + b, fs = Math.min(u * 1.15, 28), T = (k, x, y, h, c, an, z) => txS(k, x, y, h, Object.assign({ fs, c, a:an || "middle", fix:true, own:true, z:4 }, z || {}));
    if(!n) return E; const lin = (p, q, c) => `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`;
    if(M.bx) E.bx = [rawS("dtX", boxR(F.X(ox - b), F.Y(oy + n), n * U, n * U, M.tr ? "none" : "rgba(148,163,184,.1)", COL.line, 2.8, "9 6"), { z:2 })];
    if(M.ru){ E.ru = []; if(a) E.ru.push(rawS("dtRa", lin(P[0], C[0], LNC.a), { z:3 }), T("dtA", (P[0][0] + C[0][0]) / 2, P[0][1] + u * 1.35, cmL(a), LNC.a)); if(b) E.ru.push(rawS("dtRb", lin(C[0], P[1], LNC.b), { z:3 }), T("dtBl", C[0][0] + u * .8, (C[0][1] + P[1][1]) / 2 + fs * .35, cmL(b), LNC.b, "start", { bg:"#fff" })); }
    if(M.bs && b){ E.bs = [T("dtB2", F.X(ox - b / 2), F.Y(oy) + u * 1.35, cmL(b), LNC.b), rawS("dtR2", lin(F.P(ox - b, oy), P[0], LNC.b), { z:3 })]; const y = F.Y(oy + n) - u * .5, xa = F.X(ox - b), xb = F.X(ox + a); E["bt" + M.bs] = [rawS("dtBr", `<path d="M${f1(xa)} ${f1(y + u * .3)}V${f1(y)}H${f1(xb)}V${f1(y + u * .3)}" stroke="${COL.line}" stroke-width="2" fill="none"/>`, { z:2 }), T("dtBs", (xa + xb) / 2, y - u * .38, M.bs, COL.ink)]; }
    if(M.ri){ const c = F.P(ox, oy + b); E.ri = [rawS("dtRi", lin(c, P[1], LNC.a) + lin(c, P[0], LNC.b), { z:3 }), T("dtIa", c[0] + a * U * .36, c[1] + u * 1.2, cmL(a), LNC.a), T("dtIb", c[0] - u * .45, (c[1] + P[0][1]) / 2 + fs * .35 - b * U * .12, cmL(b), LNC.b, "end")]; }
    if(M.rc) E.rc = [rawS("dtRc", boxR(P[0][0], P[1][1], a * U, b * U, "rgba(253,230,138,.55)", TGC.s, 2.4, "6 4"), { z:2 })];
    if(M.md != null && a !== b){ const x0 = Math.min(ox, ox + a - b), y0 = Math.min(oy + a, oy + b), k = Math.abs(a - b), p = M.md ? areaS("dtM", F.X(x0 + k / 2), F.Y(y0 + k / 2), M.md, k * U, k * U, { bare:true, c:SQC.gk, mx:u * 1.25, mn:.6 }) : null; E["md" + M.md] = [rawS("dtMb", boxR(F.X(x0), F.Y(y0 + k), k * U, k * U, SQC.g, SQC.gs, 2.6), { z:2 })]; if(M.md) E["md" + M.md].push(p || txS("dtM", F.X(x0 + k / 2), F.Y(y0 + k / 2), M.md, { fs:u, c:SQC.gk, fix:true, own:true, z:4 })); }
    return E;
  }
  function dtS(sp, b0, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, fsL = Math.min(u * 1.15, 28); let b = b0;
    if(B.ch){ const [bd, bc] = splitB(b0, B.ch); b = bd; chS(sp, bc, B.ch, op); }
    const F = dtF(b, B), U = F.U, l = k => lerp(A[k] == null ? B[k] : A[k], B[k], t), M = Object.assign({}, B, { a:l("a"), b:l("b"), ox:l("ox"), oy:l("oy") }), P = sqP(M).map(p => F.P(...p)), C = bxP(M).map(p => F.P(...p)), n = M.a + M.b;
    /* the dots, and the grid if it is wanted */
    let g = "", d = ""; const r = clamp(U * .055, 1.7, 3.6); if(B.dots !== false){ for(let i = F.lo[0]; i <= F.hi[0]; i++) for(let j = F.lo[1]; j <= F.hi[1]; j++) d += `<circle cx="${f1(F.X(i))}" cy="${f1(F.Y(j))}" r="${f1(r)}"/>`; if(B.gl){ for(let i = F.lo[0]; i <= F.hi[0]; i++) g += `M${f1(F.X(i))} ${f1(F.Y(F.lo[1]))}V${f1(F.Y(F.hi[1]))}`; for(let j = F.lo[1]; j <= F.hi[1]; j++) g += `M${f1(F.X(F.lo[0]))} ${f1(F.Y(j))}H${f1(F.X(F.hi[0]))}`; } sp.push(rawS("dtD", (g ? `<path d="${g}" stroke="${COL.grid}" stroke-width="1.4"/>` : "") + `<g fill="${COL.soft}">${d}</g>`, { z:0, o:op })); }
    if(!n) return;
    /* its square */
    const oA = A.sq === false ? 0 : 1, oB = B.sq === false ? 0 : 1, oS = z ? oB : lerp(oA, oB, t); if(oS > .02) sp.push(rawS("dtQ", pathP(P, B.tr && B.sw === 1 ? "none" : "rgba(221,214,254,.82)", SQC.s, 3), { z:1, o:op * oS })); if(oS < .98) sp.push(rawS("dtQ1", `<path d="M${f1(P[0][0])} ${f1(P[0][1])}L${f1(P[1][0])} ${f1(P[1][1])}" stroke="${SQC.s}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${f1(P[0][0])}" cy="${f1(P[0][1])}" r="6" fill="${SQC.s}"/><circle cx="${f1(P[1][0])}" cy="${f1(P[1][1])}" r="6" fill="${SQC.s}"/>`, { z:2, o:op * (1 - oS) }));
    /* the corner triangles: where they are, and on their way in */
    const tA = A.tr ? 1 : 0, tB = B.tr ? 1 : 0, wA = A.sw || 0, wB = B.sw || 0, fA = A.out ? .28 : 1, fB = B.out ? .28 : 1, nw = !tA && tB && wB !== wA, od = tA && !tB && wB !== wA, /* new corners are seen in their places first, and then swing; going back, they swing out before they go */
      sw = z ? wB : lerp(wA, wB, nw ? seg(t, .3, 1) : od ? seg(t, 0, .7) : t), oT = z ? tB * fB : nw ? fB * seg(t, 0, .25) : od ? fA * (1 - seg(t, .75, 1)) : lerp(tA * fA, tB * fB, t);
    if(oT > .02 && M.a && M.b){ const mT = Math.max(4, u * .3), kT = B.tl == null ? "" : String(Array.isArray(B.tl) ? B.tl[0] : B.tl), fT = kT ? Math.min(u * 1.05, 26, ...[[M.a, M.b], [M.b, M.a]].map(([h, v]) => (1 - mT / (h * U) - mT / (v * U)) / (txW(kT, 1) / (h * U) + .82 / (v * U)))) : 0; P.forEach((p, i) => { const q = P[(i + 1) % 4], c = C[i], m = midP(p, q), w = clamp(sw * 1.6 - i * .2, 0, 1), e = ease(w), Q = [p, q, c].map(v => halfT(v, m, -e)), k = B.tl == null ? null : Array.isArray(B.tl) ? B.tl[i] : B.tl; sp.push(rawS("dtT" + i, pathP(Q, TRC.f, TRC.s, 2.4, B.out ? "6 5" : ""), { z:2, o:op * oT }));
      /* its area: beside its right angle, where there is most room, or else outside that corner */
      if(k && (z || k === (Array.isArray(A.tl) ? A.tl[i] : A.tl) && wA === wB)){ const op2 = op * (B.out ? .55 : 1) * (z ? 1 : oT); if(fT > Math.max(9.5, u * .7)){ const d1 = unit2(Q[2], Q[0]), d2 = unit2(Q[2], Q[1]), sx = d1[0] + d2[0] > 0 ? 1 : -1, sy = d1[1] + d2[1] > 0 ? 1 : -1, wd = txW(k, fT); sp.push(txS("dtL" + i, Q[2][0] + sx * (mT + wd / 2), Q[2][1] + sy * (mT + fT * .4) + fT * .36, k, { fs:fT, c:TRC.k, fix:true, own:true, z:4, o:op2 })); } else if(!sw){ const sx = i === 0 || i === 1 ? 1 : -1, up = i === 1 || i === 2; if(c[0] + sx * (u * .35 + txW(k, u)) > 2 && c[0] + sx * (u * .35 + txW(k, u)) < G.W - 2) sp.push(txS("dtL" + i, c[0] + sx * u * .35, c[1] + (up ? -u * .3 : u * 1), k, { fs:Math.min(fsL, u * .95), a:sx > 0 ? "start" : "end", c:TRC.k, fix:true, own:true, z:4, o:op2 })); } } }); }
    mixK(sp, A.a === B.a && A.b === B.b && A.ox === B.ox && A.oy === B.oy ? dtE(F, A) : {}, dtE(F, B), t, op);
    /* its area, its side, and the area of the square around it */
    const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2, inn = Math.hypot(M.a, M.b) * U; swapW(A.al, B.al, t, (h, p, k) => { if(p < .02 || oS < .5) return; const s = areaS("dtS" + k, cx, cy, h, inn * .92, inn * .7, { mx:u * 1.4, o:op * p }); if(s) sp.push(s); else { const y = Math.min(...P.map(q => q[1])) - u * .9; sp.push(pillS("dtS" + k, cx, y, h, u * 1.05, "#fff", SQC.s, SQC.k, { o:op * p })); } });
    swapW(A.sl, B.sl, t, (h, p, k) => { if(p < .02) return; const m = midP(P[2], P[3]), v = unit2([cx, cy], m), alt = [midP(P[1], P[2]), midP(P[3], P[0])].map(q => { const w = unit2([cx, cy], q); return { x:q[0] + w[0] * u * .9 + (w[0] > 0 ? txW(h, fsL) / 2 : -txW(h, fsL) / 2), y:q[1] + w[1] * u * .9 + fsL * .35 }; }); sp.push(txS("dtSl" + k, m[0] + v[0] * u * .9 - txW(h, fsL) / 2 * (v[0] < -.2 ? 1 : v[0] > .2 ? -1 : 0), m[1] + v[1] * u * .9 + fsL * .35 * (v[1] < -.5 ? 0 : 1), h, { fs:fsL, c:SQC.k, own:true, z:4, o:op * p, alts:alt, pri:2 })); });
    swapW(A.ba, B.ba, t, (h, p, k) => { if(p > .02) sp.push(pillS("dtBa" + k, F.X(B.ox + B.a) + u * .7, F.Y(B.oy + n) + u * .9, h, u * 1.1, "#fff", COL.line, COL.ink, { a:"start", o:op * p })); });
    if(B.hd && z && op === 1 && !G.card){ G.dg = { F, M:B, P }; sp.push(dotS("dtO", P[0], SQC.s, u * .34), hdlS("dtH", P[1], SQC.s, u * .62)); }
  }

  /* ---------------- the areas made so far ---------------- */
  function splitB(b, ch){ const n = ch.hi - ch.lo + 1, u = G.u; if(b.w > b.h * 1.25){ const w = clamp(b.w * .36, u * 9, u * 17); return [{ x:b.x, y:b.y, w:b.w - w - u, h:b.h }, { x:b.x + b.w - w, y:b.y, w, h:b.h, col:n > 30 ? 6 : n > 10 ? 4 : 2 }]; } const h = Math.min(b.h * .34, u * (n > 10 ? 7.6 : 5.6)); return [{ x:b.x, y:b.y, w:b.w, h:b.h - h - u * .4 }, { x:b.x, y:b.y + b.h - h, w:b.w, h, col:n > 30 ? 13 : n > 10 ? 10 : 10 }]; }
  function chS(sp, b, ch, op){
    const u = G.u, n = ch.hi - ch.lo + 1, col = b.col, row = Math.ceil(n / col), hd = u * (ch.ab === false ? 1.7 : 2.7), g = Math.max(3, u * .28), w = Math.min((b.w - g * (col - 1)) / col, u * 5), h = Math.min((b.h - hd - g * (row - 1)) / row, w * .92, u * 3.4), T0 = ch.t || "Areas we have made, in cm²", ttl = b.w / txW(T0, 1, "ui") < Math.max(9.6, u * .8) ? "Areas made, in cm²" : T0, W = col * w + (col - 1) * g, ab = ch.ab !== false && h * .3 > 9.4 && w > u * 2.1, x0 = b.x + (b.w - W) / 2, y0 = b.y + hd + Math.max(0, b.h - hd - row * h - (row - 1) * g) / 2; let s = "";
    capS(sp, "chT", b.x + b.w / 2, y0 - u * (ab ? 1.5 : .55), ttl, { fs:Math.min(Math.max(9.6, u * .92), b.w / txW(ttl, 1, "ui")), o:op });
    if(ab) capS(sp, "chU", b.x + b.w / 2, y0 - u * .45, "[b]across[/], [o]up[/]", { fs:Math.max(9.6, u * .84), o:op });
    for(let i = 0; i < n; i++){ const v = ch.lo + i, x = x0 + (i % col) * (w + g), y = y0 + Math.floor(i / col) * (h + g), p = ch.got[v], no = !p && ch.no, two = p && ab, f = Math.min(h * (two ? .44 : .56), w * .46, u * 1.35); s += boxR(x, y, w, h, p ? SQC.g : no ? "#f1f5f9" : "#fff", v === ch.on ? SQC.s : p ? SQC.gs : COL.faint, v === ch.on ? 3.4 : 1.8, "", 7) + (no ? `<path d="M${f1(x + w * .2)} ${f1(y + h * .22)}L${f1(x + w * .8)} ${f1(y + h * .78)}" stroke="${COL.faint}" stroke-width="2.4"/>` : "");
      sp.push(txS("ch" + v, x + w / 2, y + (two ? h * .46 : h / 2 + f * .35), String(v), { fs:f, c:p ? SQC.gk : no ? COL.soft : COL.ink, fix:true, own:true, halo:false, o:op })); if(two) sp.push(txS("cp" + v, x + w / 2, y + h * .86, `[b]${p[0]}[/]  [o]${p[1]}[/]`, { fs:Math.min(h * .3, u * .95), fix:true, own:true, halo:false, o:op })); }
    sp.push(rawS("chB", s, { z:1, o:op }));
  }


  /* ================= relate/sides.js: a triangle, the squares on its sides, and the two smaller squares cut up to fill the biggest (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js, sqline.js and dots.js. A length is written on an edge, in cm. An area is written inside a square, in cm². Everything is true to scale. The first side is blue, the second orange, and the third purple.
       a triangle   T = { a, b, g, r, fl } two sides that meet at a corner of g degrees, the first one turned r degrees, fl flipped over · or { c, th, ps, x, y, fl } right‑angled, with its longest side kept still (hOf(T) makes one from the first kind)
                    ptsT(T) → [corner, end of the first side, end of the second] · sqsT(P) the three squares · third(T) the area of the third square · winT([T, …], more points) the room it all needs
       cutting      perT(P) the cut through the centre of the longer side's square: five pieces, and the slide that takes each one into the biggest square (Henry Perigal's cut) · twoT(P) two equal squares, each cut along a diagonal · frT(a, b) four triangles in a frame, and their other places
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t).
       sdS  { m:"sd", T, W, … }   sq:[1, 1, 1] which squares are drawn (gw: they grow out from their sides) · da:[0, 0, 1] dashed: not known yet · nu all three grey · cell 1 cm squares · al:[…] areas · sl:[…] side lengths or letters (lo: beside their edges, not on them, while there are no squares · slk: written even when there is no triangle) · ra the right‑angle box · an the corner's size · te the corner of a page held against it · vt:["C", "A", "B"] letters at the corners
              hy the word hypotenuse on the third side · hi:[…] sides made heavy · jn 0 the squares lie apart, 1 joined · one:{ gap, over } the one square that the two smaller ones make, laid on the third · tri false: no triangle
              pz:{ k:"per" | "two", at:[0 … 1], free:{ i:[x, y] } } the pieces, each on its way or wherever it was put down · hd "b" the end of the second side can be dragged, "ab" the ends of both, "c" the corner (G.sg) · pc the pieces can be dragged (G.pz)
       frS  { m:"fr", a, b, W, at, free, al:[middle, blue, orange], sl, pc, gh }   four triangles in a frame, and what they leave
       fgS  { m:"fg", p:{ A:[x, y], … }, W, tri:["ABC", …], ra:["ABC", …] right angle at the middle letter, hi:["AC", …], sl:{ AB:"7 cm" }, no:"D" points with no letter }   a figure made of triangles, with no squares */
  const SDC = [{ f:"#dbeafe", s:"#2563eb", k:"#1e3a8a" }, { f:"#ffedd5", s:"#ea580c", k:"#7c2d12" }, { f:SQC.f, s:SQC.s, k:SQC.k }], SDN = { f:"#f1f5f9", s:"#64748b", k:"#334155" }, TRF = { f:"#ffe4e6", s:"#1e293b" }, RADN = Math.PI / 180;
  const cs_ = d => Math.cos(d * RADN), sn_ = d => Math.sin(d * RADN), vA = (p, q) => [p[0] + q[0], p[1] + q[1]], vS = (p, q) => [p[0] - q[0], p[1] - q[1]], vK = (p, k) => [p[0] * k, p[1] * k], vD = (p, q) => p[0] * q[0] + p[1] * q[1], cenP = P => vK(P.reduce(vA, [0, 0]), 1 / P.length);
  const polyA = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  function ptsT(T){
    let L; const x = T.x || 0, y = T.y || 0;
    if(T.c != null){ const h = T.c / 2, d = [cs_(T.ps) * h, sn_(T.ps) * h], q = T.ps - 2 * (90 - T.th); L = [[x + cs_(q) * h, y + sn_(q) * h], [x + d[0], y + d[1]], [x - d[0], y - d[1]]]; }
    else { const r = T.r || 0; L = [[x, y], [x + T.a * cs_(r), y + T.a * sn_(r)], [x + T.b * cs_(r + T.g), y + T.b * sn_(r + T.g)]]; }
    return T.fl ? L.map(p => [-p[0], p[1]]) : L;
  }
  function hOf(T){ if(T.c != null) return T; const L = ptsT(Object.assign({}, T, { fl:false })), [, A, B] = L, m = midP(A, B); return { c:dist(A, B), th:Math.atan2(T.b, T.a) / RADN, ps:Math.atan2(A[1] - B[1], A[0] - B[0]) / RADN, x:m[0], y:m[1], fl:T.fl }; }
  const legs = T => T.c != null ? [T.c * cs_(T.th), T.c * sn_(T.th)] : [T.a, T.b], third = T => T.c != null ? n9(T.c * T.c) : n9(T.a * T.a + T.b * T.b - 2 * T.a * T.b * (T.g === 90 ? 0 : cs_(T.g)));
  const sqOut = (P, Q, I) => { const d = vS(Q, P); let n = [-d[1], d[0]]; if(vD(n, vS(midP(P, Q), I)) < 0) n = [-n[0], -n[1]]; return [P, Q, vA(Q, n), vA(P, n)]; };
  const sqsT = P => [sqOut(P[0], P[1], P[2]), sqOut(P[0], P[2], P[1]), sqOut(P[1], P[2], P[0])];
  function mixT(A, B, t){ if(t >= 1 || A === B) return B; if(t <= 0) return A; if((A.c == null) !== (B.c == null)){ if((A.c != null || A.g === 90) && (B.c != null || B.g === 90)){ A = hOf(A); B = hOf(B); } else return t < .5 ? A : B; } if(!!A.fl !== !!B.fl) return t < .5 ? A : B; const o = Object.assign({}, B); Object.keys(B).forEach(k => { if(typeof B[k] === "number" && typeof A[k] === "number") o[k] = lerp(A[k], B[k], t); }); return o; }
  const boxW = L => ({ x0:Math.min(...L.map(p => p[0])), x1:Math.max(...L.map(p => p[0])), y0:Math.min(...L.map(p => p[1])), y1:Math.max(...L.map(p => p[1])) }), winT = (Ts, more) => boxW([].concat(...Ts.map(T => [].concat(...sqsT(ptsT(T))))).concat(more || []));
  /* lying apart: the two smaller ones side by side, and the biggest above them */
  function apartT(T){ const P = ptsT(T), s = [dist(P[0], P[1]), dist(P[0], P[2]), dist(P[1], P[2])], W = winT([T]), g = Math.max(...s) * .13, w = s[0] + s[1] + g, h = Math.max(s[0], s[1]) + g + s[2], x = (W.x0 + W.x1) / 2, y = (W.y0 + W.y1) / 2 - h / 2; return [[x - w / 2 + s[0] / 2, y + s[0] / 2], [x + w / 2 - s[1] / 2, y + s[1] / 2], [x, y + h - s[2] / 2]].map((c, i) => ({ c, s:s[i] })); }
  const apPts = T => [].concat(...apartT(T).map(z => [[z.c[0] - z.s / 2, z.c[1] - z.s / 2], [z.c[0] + z.s / 2, z.c[1] + z.s / 2]]));
  /* the one square that the two smaller ones make, laid along the third side */
  const oneT = P => { const [C, A, B] = P, s = Math.hypot(dist(C, A), dist(C, B)), d = unit2(A, B), Q = vA(A, vK(d, s)); return sqOut(A, Q, C); };

  /* ---------------- cutting: each piece has its corners, the slide that takes it home, and the square it came from ---------------- */
  function halfP(poly, f){ const o = []; poly.forEach((P, i) => { const Q = poly[(i + 1) % poly.length], p = f(P), q = f(Q); if(p >= -1e-12) o.push(P); if(p > 1e-12 && q < -1e-12 || p < -1e-12 && q > 1e-12) o.push(lerp2(P, Q, p / (p - q))); }); return o; }
  function perT(P){
    const [C, A, B] = P, S3 = sqsT(P), i = dist(C, B) >= dist(C, A) ? 1 : 0, BS = S3[i], SS = S3[1 - i], O_ = midP(BS[0], BS[2]), u = unit2(B, A), v = [-u[1], u[0]], M = midP(S3[2][0], S3[2][2]), L = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([x, y]) => { const pts = halfP(halfP(BS, p => x * vD(vS(p, O_), u)), p => y * vD(vS(p, O_), v)); let K = null, w = 1e18; S3[2].forEach(q => { const z = x * vD(q, u) + y * vD(q, v); if(z < w - 1e-9){ w = z; K = q; } }); L.push({ pts, T:vS(K, O_), s:i }); });
    L.push({ pts:SS, T:vS(M, midP(SS[0], SS[2])), s:1 - i }); return { L, i, O:O_, u, v, half:dist(A, B) / 2 };
  }
  function twoT(P){ const [C, A, B] = P, S3 = sqsT(P), M = midP(S3[2][0], S3[2][2]), a = S3[0], b = S3[1], pc = (K, X, Y, s) => ({ pts:[K, X, Y], T:vS(M, K), s }); void A; void B; void C; return { L:[pc(a[0], a[1], a[3], 0), pc(a[2], a[1], a[3], 0), pc(b[1], b[0], b[2], 1), pc(b[3], b[0], b[2], 1)] }; }   // a[0] = b[0] = the corner
  const cutT = (k, P) => k === "two" ? twoT(P) : perT(P);
  function frT(a, b){ const s = a + b; return { s, L:[{ pts:[[0, 0], [a, 0], [0, b]], T:[0, 0] }, { pts:[[a, 0], [s, 0], [s, a]], T:[0, b] }, { pts:[[s, a], [s, s], [b, s]], T:[-b, -a] }, { pts:[[b, s], [0, s], [0, b]], T:[a, 0] }], mid:[[a, 0], [s, a], [b, s], [0, b]], sa:[[0, b], [a, b], [a, s], [0, s]], sb:[[a, 0], [s, 0], [s, b], [a, b]] }; }
  const offP = (z, L) => L.map((p, i) => z.free && z.free[i] ? z.free[i] : vK(p.T, z.at[i] || 0)), inP = (z, i) => !(z.free && z.free[i]) && z.at[i] >= 1, allIn = (z, n) => [...Array(n).keys()].every(i => inP(z, i));

  /* ---------------- drawing ---------------- */
  const wEq = (A, B) => A && B && ["x0", "x1", "y0", "y1"].every(k => Math.abs(A[k] - B[k]) < 1e-6);
  function sdF(b, W, m){ const u = G.u, e = m == null ? 1 : m, mx = u * 1.1 * e, my = u * 1.05 * e, w = W.x1 - W.x0, h = W.y1 - W.y0, U = Math.max(1, Math.min((b.w - 2 * mx) / w, (b.h - 2 * my) / h, u * 6.5)), x0 = b.x + (b.w - w * U) / 2, y1 = b.y + (b.h + h * U) / 2; const X = v => x0 + (v - W.x0) * U, Y = v => y1 - (v - W.y0) * U; return { U, X, Y, P:p => [X(p[0]), Y(p[1])], V:p => [(p[0] - x0) / U + W.x0, (y1 - p[1]) / U + W.y0] }; }
  function gridP(Q, n){ let g = ""; for(let i = 1; i < n - 1e-9; i++){ const t = i / n; [[0, 1, 3, 2], [0, 3, 1, 2]].forEach(([a, b, c, d]) => { const p = lerp2(Q[a], Q[b], t), q = lerp2(Q[c], Q[d], t); g += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }); } return g; }
  /* the small square in a right angle at K, between K → X and K → Y (screen points) */
  const raD = (K, X, Y, s) => { const p = unit2(K, X), q = unit2(K, Y), a = vA(K, vK(p, s)), c = vA(K, vK(q, s)), d = vA(a, vK(q, s)); return `M${f1(a[0])} ${f1(a[1])}L${f1(d[0])} ${f1(d[1])}L${f1(c[0])} ${f1(c[1])}`; };
  const upr = d => { let a = Math.atan2(d[1], d[0]) / RADN; if(a > 90) a -= 180; if(a <= -90) a += 180; return a; };
  /* a length on an edge: a white label that sits on the line itself. When a square is drawn, a length goes on its outside edge, clear of the triangle (n: which way is out); a letter stays on the triangle's own side */
  function edgeS(key, p, q, h, c, o, n){ const u = G.u, L = dist(p, q), fs = clamp(Math.min(u * 1.08, (L - 4) / (txW(h, 1) + .7)), 10.5, 28), m = midP(p, q), x = n ? n[0] * (txW(h, fs) / 2 + fs * .5 + 2) : 0; const w = txW(h, fs) / 2 + fs * .5 + 2, y = m[1] + fs * .33; return pillS(key, G.W > 2 * w ? clamp(m[0] + x, w, G.W - w) : m[0] + x, clamp(y, fs * 1.05 + 2, G.H - fs * .5 - 2), h, fs, "#fff", c.s, c.k, o || {}); }
  function areaL(sp, key, Q, h, c, op, sh){   // Q: four screen corners · sh: its side is written beside it as well, so a label that doesn't fit inside keeps clear of that
    const s = dist(Q[0], Q[1]), z = cenP(Q), a = areaS(key, z[0], z[1], h, s * .94, s * .94, { bc:c.s, c:c.k, o:op, mn:.62 });
    if(a){ sp.push(a); return; } const m = midP(Q[2], Q[3]), n = unit2(midP(Q[0], Q[1]), m), u = G.u, w = txW(h, u) / 2 + u * .5; const dy = sh ? (Math.abs(n[0]) > Math.abs(n[1]) ? -1 : n[1]) * u * 1.9 : 0; const B0 = G.sdb, y0 = m[1] + n[1] * u * 1.05 + u * .3 + dy; let x = m[0] + n[0] * (w * Math.abs(n[0]) + u * .8), y = y0;
    if(B0 && y + u * 1.3 > B0.y + B0.h){ y = z[1]; x = z[0] - s / 2 - w - 4; if(x - w < B0.x + 2) x = z[0] + s / 2 + w + 4; }   /* no room under it, so beside it */
    sp.push(pillS(key, B0 && B0.w > 2 * w + 8 ? clamp(x, B0.x + w + 2, B0.x + B0.w - w - 2) : x, y, h, u, "#fff", c.s, c.k, { o:op }));
  }
  const lz = (A, k, i) => A[k] ? A[k][i] || null : null;
  function sdS(sp, b, A, B, t, o){
    G.sdb = b; const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, F = sdF(b, mixW(A.W, B.W, t), lerp(A.mg == null ? 1.35 : A.mg, B.mg == null ? 1.35 : B.mg, t)), T = mixT(A.T, B.T, t), P = ptsT(T), Z = P.map(F.P), S3 = sqsT(P), num = (k, d) => lerp(A[k] == null ? d : A[k], B[k] == null ? d : B[k], t), jn = num("jn", 1), nu = num("nu", 0), arr = (k, i, d) => lerp(A[k] ? A[k][i] || 0 : d, B[k] ? B[k][i] || 0 : d, t), AP = jn < 1 ? apartT(T) : null;
    const len = [dist(P[0], P[1]), dist(P[0], P[2]), dist(P[1], P[2])], C = SDC.map(c => nu > 0 ? { f:mixC(c.f, SDN.f, nu), s:mixC(c.s, SDN.s, nu), k:mixC(c.k, SDN.k, nu) } : c), PZ = B.pz || A.pz, Q3 = [];
    [0, 1, 2].forEach(i => {
      let Q = S3[i].map(F.P); if(AP){ const c0 = F.P(AP[i].c), c1 = cenP(Q), h = AP[i].s * F.U / 2, e = vS(Q[1], Q[0]); let a = Math.atan2(e[1], e[0]) / RADN; a = ((a % 90) + 135) % 90 - 45; const c = lerp2(c0, c1, jn), ro = a * jn, k0 = [[-h, h], [h, h], [h, -h], [-h, -h]].map(p => [c[0] + p[0] * cs_(ro) - p[1] * sn_(ro), c[1] + p[0] * sn_(ro) + p[1] * cs_(ro)]); if(jn < .999) Q = k0; }
      const a = arr("sq", i, 1) * op, da = arr("da", i, 0), gw = (A.gw || B.gw) && !z ? arr("sq", i, 1) : 1; if(gw < 1) Q = [Q[0], Q[1], lerp2(Q[1], Q[2], gw), lerp2(Q[0], Q[3], gw)]; Q3.push(Q); if(a < .01) return; const cut = PZ && i < 2, cl = lerp(A.cell ? 1 : 0, B.cell ? 1 : 0, t);
      sp.push(rawS("sd" + i, pathP(Q, cut ? "#fff" : da > .01 ? mixC(C[i].f, "#ffffff", da * .8) : C[i].f, C[i].s, i === 2 && PZ ? 3.4 : 2.6, cut ? "6 5" : da > .5 ? "8 6" : null) + (cl > .02 && da < .5 && F.U > 5.5 && isInt(n9(len[i])) && len[i] > 1 ? `<path d="${gridP(Q, Math.round(len[i]))}" stroke="${C[i].s}" stroke-opacity="${(.36 * cl).toFixed(2)}" stroke-width="1.2" fill="none"/>` : ""), { z:0, o:a }));
    });
    const tr = lerp(A.tri === false ? 0 : 1, B.tri === false ? 0 : 1, t) * (jn < 1 ? seg(jn, .82, 1) : 1) * op; if(tr > .01) sp.push(rawS("sdT", pathP(Z, TRF.f, TRF.s, 2.8), { z:1, o:tr, lines:[[0, 1], [0, 2], [1, 2]].map(([i, j]) => ({ x1:Z[i][0], y1:Z[i][1], x2:Z[j][0], y2:Z[j][1] })) }));
    const E3 = [[0, 1], [0, 2], [1, 2]]; [0, 1, 2].forEach(i => { const v = arr("hi", i, 0); if(v * op > .02) sp.push(lnS("sdh" + i, Z[E3[i][0]], Z[E3[i][1]], SDC[i].s, { sw:Math.max(5, u * .36), o:v * op, z:2 })); });
    /* the corner: a box when it is a right angle, or its size */
    const rs = Math.min(u * .95, Math.min(len[0], len[1]) * F.U * .3), rt = Math.abs(vD(vS(P[1], P[0]), vS(P[2], P[0]))) < 1e-6 * len[0] * len[1], ro = num("ra", 0) * tr; if(ro > .01 && rt) sp.push(rawS("sdR", `<path d="${raD(Z[0], Z[1], Z[2], rs)}" fill="#fff" stroke="${TRF.s}" stroke-width="2.4"/>`, { z:2, o:ro }));
    const te = num("te", 0) * tr; if(te > .01){ const d = unit2(Z[0], Z[1]), n0 = [d[1], -d[0]], s = vD(n0, vS(Z[2], Z[0])) < 0 ? -1 : 1, n = vK(n0, s), k = Math.min(Math.min(len[0], len[1]) * F.U * .86, u * 5); sp.push(rawS("sdt", `<path d="M${[Z[0], vA(Z[0], vK(d, k)), vA(vA(Z[0], vK(d, k)), vK(n, k)), vA(Z[0], vK(n, k))].map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="rgba(250,204,21,.22)" stroke="#ca8a04" stroke-width="2.2" stroke-dasharray="6 4"/>`, { z:2, o:te })); }
    swapW(A.an, B.an, t, (h, p, k) => { if(p < .02 || tr < .02) return; const g = angT(T), r = Math.min(u * 1.5, Math.min(len[0], len[1]) * F.U * .42), a0 = Math.atan2(Z[1][1] - Z[0][1], Z[1][0] - Z[0][0]), d1 = unit2(Z[0], Z[1]), d2 = unit2(Z[0], Z[2]), cr = d1[0] * d2[1] - d1[1] * d2[0], md = Math.abs(cr) < 1e-6 ? [-d1[1], d1[0]] : unit2([0, 0], vA(d1, d2)), e = vA(Z[0], vK(d2, r)), s = vA(Z[0], vK(d1, r)); void a0;
      if(!rt) sp.push(rawS("sdA" + k, `<path d="M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 ${cr > 0 ? 1 : 0} ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRF.s}" stroke-width="2.2"/>`, { z:2, o:p * tr }));
      const q = r + u * (g < 50 ? 1.9 : 1.15), fs = u; sp.push(pillS("sdn" + k, Z[0][0] + md[0] * q, Z[0][1] + md[1] * q + fs * .33, h, fs, "#fff", "#94a3b8", COL.ink, { o:p * tr })); });
    /* the one square the two smaller ones make */
    const oa = num("on1", 0) * tr; if(oa > .01){ const O1 = oneT(P).map(F.P), s1 = Math.hypot(len[0], len[1]), d = s1 - len[2], big = Q3[2], [q0, q1] = d > 0 ? [O1, big] : [big, O1], lab = Math.abs(d) < .02 ? null : d > 0 ? "left over" : "gap", w = Math.abs(d) * F.U;
      sp.push(rawS("sdO", pathP(O1, "rgba(34,197,94,.26)", "#15803d", 3, "7 5") + (lab ? `<path fill-rule="evenodd" d="M${[q0, q1].map(Q => Q.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")).join("ZM")}Z" fill="${d > 0 ? "rgba(34,197,94,.5)" : "url(#sdHat)"}"/>` : "") + `<defs><pattern id="sdHat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fff1f2"/><rect width="3.4" height="9" fill="#fb7185"/></pattern></defs>`, { z:1, o:oa }));
      if(lab && B.on1){ const m = lerp2(q0[2], q0[1], .5), c = cenP(q0), n = unit2(c, midP(q0[1], q0[2])), fs = u; void m; const at = w > fs * 1.5 ? lerp2(midP(q0[1], q0[2]), midP(q1[1], q1[2]), .5) : vA(midP(q0[1], q0[2]), vK(n, u * 1.1)); sp.push(pillS("sdol", at[0], at[1] + fs * .33, lab, fs, "#fff", d > 0 ? "#15803d" : "#e11d48", d > 0 ? "#14532d" : "#9f1239", { o:oa * (z ? 1 : seg(t, .5, 1)), cls:"ui" })); } }
    /* the pieces */
    if(PZ && op === 1){ const k = PZ.k, L = cutT(k, P).L, z0 = { at:L.map(() => 0) }, a = offP(A.pz || z0, L), c = offP(B.pz || z0, L), n = L.map((p, i) => lerp2(a[i], c[i], t)), up = L.map((p, i) => dist(a[i], c[i]) > .01 && !z ? Math.sin(Math.PI * t) : 0), pcs = [], ord = [...L.keys()].sort((i, j) => (B.pz && B.pz.top === i ? 1 : 0) - (B.pz && B.pz.top === j ? 1 : 0));
      ord.forEach(i => { const p = L[i], Q = p.pts.map(q => F.P(vA(q, n[i]))), sd = SDC[p.s], ln = p.pts.length === 4 && polyA(p.pts) > .99 * len[p.s] * len[p.s]; pcs[i] = { Q, T:p.T, n:n[i] }; const g = (B.cell || A.cell) && F.U > 5.5 ? cellCut(p.pts, S3[p.s], len[p.s], n[i], F) : ""; void ln; sp.push(rawS("pz" + i, (up[i] ? `<path d="M${Q.map(q => `${f1(q[0] + 3 * up[i])} ${f1(q[1] + 5 * up[i])}`).join("L")}Z" fill="rgba(15,23,42,.18)"/>` : "") + pathP(Q, sd.f, sd.s, 2.4) + g, { z:2, o:A.pz && B.pz ? 1 : A.pz ? 1 - t : t })); });
      if(B.pc && z && !G.card) G.pz = { F, L:pcs, big:Q3[2] }; }
    /* words: areas, sides, letters */
    [0, 1, 2].forEach(i => { const a = arr("sq", i, 1) * op; swapW(lz(A, "al", i), lz(B, "al", i), t, (h, p, k) => { if(p * a > .02) areaL(sp, "sal" + i + k, Q3[i], h, C[i], p * a, !!(lz(B, "sl", i) && plain(lz(B, "sl", i)).length > 2)); }); const tl = A.slk || B.slk ? op : tr; swapW(lz(A, "sl", i), lz(B, "sl", i), t, (h, p, k) => { if(p * tl > .02){ const out = arr("sq", i, 1) > .5 && plain(h).length > 2; sp.push(edgeS("ssl" + i + k, out ? Q3[i][3] : Z[E3[i][0]], out ? Q3[i][2] : Z[E3[i][1]], h, C[i], { o:p * tl }, out || B.lo && arr("sq", i, 1) <= .5 ? unit2(Q3[i][0], Q3[i][3]) : null)); } }); });
    const hy = num("hy", 0) * tr; if(hy > .01){ const p = Z[1], q = Z[2], d = unit2(p, q), out = unit2(midP(p, q), cenP(S3[2].map(F.P))), s2 = arr("sq", 2, 1) > .5, far = B.sl && B.sl[2] ? 1.75 : .95, fs = Math.min(u * 1.1, dist(p, q) / (txW("hypotenuse", 1, "ui") + .4)), m = vA(midP(p, q), vK(out, fs * far + 3)), ro2 = upr(d); void s2; sp.push(txS("sdhy", m[0] + sn_(ro2) * -fs * .34, m[1] + cs_(ro2) * fs * .34, "hypotenuse", { cls:"ui", fs, c:SDC[2].k, rot:ro2, fix:true, own:true, z:4, o:hy })); }
    if(B.vt || A.vt) swapW(A.vt ? A.vt.join("|") : null, B.vt ? B.vt.join("|") : null, t, (h, p, k) => { const c = cenP(Z); h.split("|").forEach((w, i) => { const n = unit2(c, Z[i]), q = vA(Z[i], vK(n, u * 1.05)); sp.push(txS("svt" + i + k, q[0], q[1] + u * .36, w, { fs:u * 1.2, c:COL.ink, fix:true, own:true, z:4, o:p * tr })); }); });
    if(z && op === 1 && !G.card){ if(B.hd === "ab"){ G.sg = { F, T, P, hs:[1, 2].map(i => ({ i, p:Z[i] })) }; [1, 2].forEach(i => sp.push(hdlS("sdH" + i, Z[i], SDC[i - 1].s, u * .62))); } else if(B.hd){ const i = B.hd === "b" ? 2 : 0; G.sg = { F, T, i, p:Z[i], P }; if(B.arc) sp.push(rawS("sdc", B.arc(F), { z:0 })); sp.push(hdlS("sdH", Z[i], i === 2 ? SDC[1].s : TRF.s, u * .62)); } }
  }
  const angT = T => T.c != null ? 90 : T.g;
  /* the 1 cm lines on a piece, carried along with it */
  function cellCut(pts, Q, s, off, F){ if(!isInt(n9(s)) || s < 2) return ""; let g = ""; const n = Math.round(s), clip = (a, b) => { let t0 = 0, t1 = 1; const ar = pts.reduce((v, p, i) => { const q = pts[(i + 1) % pts.length]; return v + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1; for(let i = 0; i < pts.length; i++){ const p = pts[i], q = pts[(i + 1) % pts.length], e = vS(q, p), nn = [-e[1] * ar, e[0] * ar], fa = vD(nn, vS(a, p)), fb = vD(nn, vS(b, p)); if(fa < 0 && fb < 0) return null; if(fa < 0) t0 = Math.max(t0, fa / (fa - fb)); else if(fb < 0) t1 = Math.min(t1, fa / (fa - fb)); } return t1 - t0 > 1e-6 ? [lerp2(a, b, t0), lerp2(a, b, t1)] : null; };
    for(let i = 1; i < n; i++) [[0, 1, 3, 2], [0, 3, 1, 2]].forEach(([a, b, c, d]) => { const r = clip(lerp2(Q[a], Q[b], i / n), lerp2(Q[c], Q[d], i / n)); if(r){ const p = F.P(vA(r[0], off)), q = F.P(vA(r[1], off)); g += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; } }); return g ? `<path d="${g}" stroke="#475569" stroke-opacity=".34" stroke-width="1.1" fill="none"/>` : ""; }

  /* ---------------- four triangles in a frame ---------------- */
  function frS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, a = lerp(A.a, B.a, t), c = lerp(A.b, B.b, t), R = frT(a, c), F = sdF(b, B.W, B.sl ? Math.max(1.9, 1.08 * Math.max(...B.sl.map(h => txW(h, 1))) + .8) : 1.9), Q = P => P.map(F.P), s = R.s, L = R.L, oA = offP(A, L), oB = offP(B, L), off = L.map((p, i) => lerp2(oA[i], oB[i], t)), dn = S1 => allIn(S1, 4) ? 1 : 0, st = S1 => L.every((p, i) => !p.T[0] && !p.T[1] || !(S1.free && S1.free[i]) && !(S1.at[i] > 0)) ? 1 : 0, two = z ? dn(B) : lerp(dn(A), dn(B), t) * (dn(A) && dn(B) ? 1 : seg(t, .7, 1)), one = z ? st(B) : st(A) && st(B) ? 1 : st(A) ? 1 - seg(t, 0, .3) : st(B) ? seg(t, .7, 1) : 0;
    sp.push(rawS("frB", pathP(Q([[0, 0], [s, 0], [s, s], [0, s]]), "#f8fafc", COL.ink, 3.2), { z:0, o:op }));
    if(one > .01) sp.push(rawS("frM", pathP(Q(R.mid), SDC[2].f, SDC[2].s, 2.4), { z:0, o:op * one })); if(two > .01) sp.push(rawS("fr2", pathP(Q(R.sa), SDC[0].f, SDC[0].s, 2.4) + pathP(Q(R.sb), SDC[1].f, SDC[1].s, 2.4), { z:0, o:op * two }));
    if(B.gh && !two) sp.push(rawS("frG", L.map(p => pathP(Q(p.pts.map(q => vA(q, p.T))), "none", "#94a3b8", 1.8, "5 5")).join(""), { z:1, o:op * (z ? 1 : A.gh ? 1 : t) }));
    const pcs = []; [...L.keys()].sort((i, j) => (B.top === i ? 1 : 0) - (B.top === j ? 1 : 0)).forEach(i => { const P = Q(L[i].pts.map(q => vA(q, off[i]))), mv = !z && dist(oA[i], oB[i]) > .01 ? Math.sin(Math.PI * t) : 0; pcs[i] = { Q:P, T:L[i].T, n:off[i] }; sp.push(rawS("frT" + i, (mv ? `<path d="M${P.map(q => `${f1(q[0] + 3 * mv)} ${f1(q[1] + 5 * mv)}`).join("L")}Z" fill="rgba(15,23,42,.18)"/>` : "") + pathP(P, "#fecdd3", TRF.s, 2.4) + (B.ra ? `<path d="${raD(P[i ? 1 : 0], P[i ? 0 : 1], P[2], Math.min(u * .7, Math.min(a, c) * F.U * .26))}" fill="none" stroke="${TRF.s}" stroke-width="1.8"/>` : ""), { z:1, o:op })); });
    if(B.pc && z && !G.card) G.pz = { F, L:pcs, fr:true };
    if(B.rg && z){ const M = Q(R.mid); [0, 1, 2, 3].forEach(i => sp.push(rawS("frr" + i, `<path d="${raD(M[i], M[(i + 1) % 4], M[(i + 3) % 4], Math.min(u, s * F.U * .07))}" fill="#fff" stroke="${SDC[2].s}" stroke-width="2.4"/>`, { z:2 }))); }
    const al = (S1, i) => S1.al ? S1.al[i] || null : null; [[R.mid, one, 2], [R.sa, two, 0], [R.sb, two, 1]].forEach(([P, v, c1], i) => { swapW(al(A, i), al(B, i), t, (h, p, k) => { if(p * v > .02) areaL(sp, "frl" + i + k, Q(P), h, SDC[c1], p * v * op); }); });
    const sl = B.sl; if(sl){ const ed = (key, p, q, h, c1, dx, dy) => { const m = midP(F.P(p), F.P(q)), fs = Math.min(u * 1.08, 28); sp.push(txS(key, m[0] + dx, m[1] + dy + fs * .35, h, { fs, a:dx < 0 ? "end" : dx > 0 ? "start" : "middle", c:SDC[c1].k, fix:true, own:true, o:op * (z || A.sl ? 1 : t) })); }; ed("fs0", [0, 0], [a, 0], sl[0], 0, 0, u * 1.05); ed("fs1", [a, 0], [s, 0], sl[1], 1, 0, u * 1.05); ed("fs2", [0, 0], [0, c], sl[1], 1, -u * .5, 0); ed("fs3", [0, c], [0, s], sl[0], 0, -u * .5, 0); }
  }
  const frW = (a, b) => ({ x0:0, x1:a + b, y0:0, y1:a + b });

  /* ---------------- a figure made of triangles ---------------- */
  function fgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, F = sdF(b, B.W, 2.1), p = {}; Object.keys(B.p).forEach(k => { p[k] = F.P(A.p[k] ? lerp2(A.p[k], B.p[k], t) : B.p[k]); }); const all = cenP(Object.values(p));
    B.tri.forEach((w, i) => sp.push(rawS("fgt" + i, pathP([...w].map(k => p[k]), (B.lit == null || B.lit === i) ? TRF.f : "#f8fafc", TRF.s, 2.8), { z:0, o:op, lines:[[0, 1], [1, 2], [2, 0]].map(([x, y]) => ({ x1:p[w[x]][0], y1:p[w[x]][1], x2:p[w[y]][0], y2:p[w[y]][1] })) })));
    (B.ra || []).forEach((w, i) => { const [X, K, Y] = [...w].map(k => p[k]), s = Math.min(u * .9, Math.min(dist(K, X), dist(K, Y)) * .28); sp.push(rawS("fgr" + i, `<path d="${raD(K, X, Y, s)}" fill="#fff" stroke="${TRF.s}" stroke-width="2.3"/>`, { z:1, o:op })); });
    const H = S1 => { const E = {}; (S1.hi || []).forEach(w => { const c = SDC[2]; E["h" + w] = [lnS("fgh" + w, p[w[0]], p[w[1]], c.s, { sw:Math.max(5.5, u * .4), z:1 })]; }); return E; }; mixK(sp, H(A), H(B), t, op);
    Object.keys(p).forEach(k => { if(B.no && B.no.includes(k)) return; const n = dist(all, p[k]) < 2 ? [0, -1] : unit2(all, p[k]); sp.push(txS("fgv" + k, p[k][0] + n[0] * u * 1.15, p[k][1] + n[1] * u * 1.15 + u * .38, k, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3, o:op })); });
    if(B.sl) Object.keys(B.sl).forEach(w => { const x = p[w[0]], y = p[w[1]], c = (B.hi || []).includes(w) ? SDC[2] : { s:"#94a3b8", k:COL.ink }; sp.push(edgeS("fgs" + w, x, y, B.sl[w], c, { o:op })); });
  }


  /* ================= relate/missing.js: the missing square, and its side (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js, sqline.js, dots.js and sides.js. Blue is the first side, orange the second, purple the third (the one that faces the right angle).
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t).
       stS  { m:"st", A:[blue, orange, purple], miss, pos, free, ms, al, cell, pc }   the three squares pulled out into strips, all equally wide, so a strip is as long as its square is big
              miss which one isn't known · pos "w" the loose strip waits underneath, where the missing one will be drawn, "e" at the end of the other one, "c" laid on top of it · free:[along, down] while it is in a hand · ms 0 the missing strip isn't drawn, 1 dashed, 2 filled in · pc the loose strip can be dragged (G.st)
       mqS  from the triangle to the strips and back: every square changes its shape and keeps its share of the area
       btS  { m:"bt", S, L:[parts of blue, parts of orange], d, cut, al, one }   the biggest square as a strip, cut into equal parts (and one part of a different size, d), over the two smaller ones
       rlS  { m:"rl", a, b, miss, hi, sw, tri, val, sl, zn, mk, lens, xl, hd }   the triangle stands on a ruler, one side along it. sw 0 → 1: the hypotenuse swings down onto the ruler · zn:[6, 7] a part of the ruler, with the areas for its ends · lens:[6.3, 6.5] that part again, ten times as big · mk:[{ x, lab }] places marked on the lens
              hd the end of the hypotenuse can be dragged (G.rg)
       lnS  { m:"ln", k:[a, b] | [known, longest], miss, zn, bars, cl:[{ v, lab, ok }] }   how long could the missing side be? the lengths laid along a line, the part where it could be, and claims */
  const missMv = m => m === 2 ? 1 : 1 - m, missFx = m => m === 2 ? 0 : 2, posOK = m => m === 2 ? "e" : "c";
  function stG(b, S1){
    const u = G.u, A = S1.A, m = S1.miss, mv = missMv(m), fx = missFx(m), tot = A[fx] + A[mv], k = (b.w - u * 2.4) / tot, th = clamp(b.h * .24, u * 2.2, u * 5), gp = clamp(b.h * .13, u * 1.7, u * 3.2), y0 = b.y + (b.h - 2 * th - gp) * .46, x0 = b.x + (b.w - tot * k) / 2, row = i => y0 + i * (th + gp);
    const P = { fix:[x0, row(0)], w:[x0 + (tot - A[mv]) * k * (m === 2 ? .3 : .5), row(1)], e:[x0 + A[fx] * k, row(0)], c:[m === 0 ? x0 + A[0] * k : x0, row(0)], miss:[m === 1 ? x0 + A[0] * k : x0, row(1)] };
    return { u, k, th, gp, x0, tot, mv, fx, m, P, row };
  }
  /* the three strips of a state, as boxes: middle, width, height, turn, how solid, how dashed */
  function stB(b, S1){
    const g = stG(b, S1), A = S1.A, L = [], put = (i, p, h, o) => { L[i] = { cx:p[0] + A[i] * g.k / 2, cy:p[1] + g.th / 2, w:A[i] * g.k, h, ro:0, o:1, d:0, i, ...o }; };
    put(g.fx, g.P.fix, g.th); const fr = S1.free, p = fr ? [g.P.w[0] + fr[0] * g.k, g.P.w[1] + fr[1] * g.th] : g.P[S1.pos || "w"]; put(g.mv, p, !fr && S1.pos === "c" ? g.th * .66 : g.th, { up:fr ? 1 : 0 });
    put(g.m, g.P.miss, g.th, { o:S1.ms ? 1 : 0, d:S1.ms === 1 ? 1 : 0 }); return { L, g };
  }
  const mixB = (p, q, t) => { const e = (a, c) => Math.exp(lerp(Math.log(Math.max(.01, a)), Math.log(Math.max(.01, c)), t)); return { cx:lerp(p.cx, q.cx, t), cy:lerp(p.cy, q.cy, t), w:e(p.w, q.w), h:e(p.h, q.h), ro:lerp(p.ro, q.ro, t), o:lerp(p.o, q.o, t), d:lerp(p.d, q.d, t), up:lerp(p.up || 0, q.up || 0, t), i:p.i }; };
  function boxB(sp, key, B, op, cell, k, z){
    if(B.o * op < .02) return; const c = cs_(B.ro), s = sn_(B.ro), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [B.cx + x * B.w / 2 * c - y * B.h / 2 * s, B.cy + x * B.w / 2 * s + y * B.h / 2 * c]), C = SDC[B.i]; let g = "";
    if(cell && k > 6.5 && B.d < .5){ const n = Math.round(B.w / k); for(let i = 1; i < n; i++){ const x = B.cx - B.w / 2 + i * k; g += `M${f1(x)} ${f1(B.cy - B.h / 2)}V${f1(B.cy + B.h / 2)}`; } }
    sp.push(rawS(key, (B.up > .02 ? pathP(P.map(p => [p[0] + 3 * B.up, p[1] + 6 * B.up]), "rgba(15,23,42,.18)", "none", 0) : "") + pathP(P, mixC(C.f, "#ffffff", B.d * .8), C.s, 2.6, B.d > .5 ? "8 6" : null) + (g ? `<path d="${g}" stroke="${C.s}" stroke-opacity=".3" stroke-width="1.1" fill="none"/>` : ""), { z, o:B.o * op }));
  }
  /* a strip's area: inside it, or beside it when it is too short. up: above it, or under it */
  function labB(sp, key, B, h, op, under, b){ if(!h || op * B.o < .02) return; const u = G.u, C = SDC[B.i], fs = Math.min(u * 1.25, B.h * .52), w = txW(h, fs) + fs * 1.1; if(w < B.w) sp.push(pillS(key, B.cx, B.cy + fs * .33, h, fs, "#fff", C.s, C.k, { o:op * B.o })); else { const f2 = u * 1.05, w2 = txW(h, f2) / 2 + u * .5; sp.push(pillS(key, clamp(B.cx, b.x + w2, b.x + b.w - w2), under ? B.cy + B.h / 2 + u * 1.15 : B.cy - B.h / 2 - u * .5, h, f2, "#fff", C.s, C.k, { o:op * B.o })); } }
  function stS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, a = stB(b, A), c = stB(b, B), g = c.g, L = c.L.map((q, i) => mixB(a.L[i], q, t)), cell = B.cell;
    const gd = lerp(A.ms ? 1 : 0, B.ms ? 1 : 0, t); if(gd > .02){ const M = c.L[g.m], x = [M.cx - M.w / 2, M.cx + M.w / 2], y = g.row(0) + g.th; sp.push(rawS("stg", x.map(v => `<path d="M${f1(v)} ${f1(y)}V${f1(g.row(1))}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`).join(""), { z:0, o:gd * op })); }
    [g.fx, g.m, g.mv].forEach((i, n) => boxB(sp, "st" + i, L[i], op, cell, g.k, n < 2 ? 0 : 2));
    [0, 1, 2].forEach(i => swapW(lz(A, "al", i), lz(B, "al", i), t, (h, p, k) => { let Q = L[i]; const cov = i === 2 && g.m !== 2 && B.pos === "c" && !B.free; if(cov){ const v = B.A[g.mv] * g.k; Q = Object.assign({}, Q, { w:Q.w - v, cx:Q.cx + (g.m === 1 ? v / 2 : -v / 2) }); }
      labB(sp, "stl" + i + k, Q, cov ? h : h, p * op, i === g.mv && (B.pos === "w" || !B.pos) || i === g.m, b); }));
    if(B.pc && z && op === 1 && !G.card){ const M = L[g.mv]; G.st = { g, b, M, S:B }; sp.push(rawS("sth", `<g fill="${SDC[g.mv].s}">${[-1, 0, 1].map(j => `<circle cx="${f1(M.cx + j * G.u * .5)}" cy="${f1(M.cy + M.h / 2 - G.u * .42)}" r="${f1(G.u * .13)}"/>`).join("")}</g>`, { z:3 })); }
  }
  /* the squares of the triangle picture, as boxes in the same form */
  function sqB(b, S1){ const F = sdF(b, S1.W, S1.mg == null ? 1.35 : S1.mg), Z = sqsT(ptsT(S1.T)).map(Q => Q.map(F.P)); return Z.map((Q, i) => { const c = cenP(Q), s = dist(Q[0], Q[1]), e = vS(Q[1], Q[0]); let a = Math.atan2(e[1], e[0]) / RADN; a = ((a % 90) + 135) % 90 - 45; return { cx:c[0], cy:c[1], w:s, h:s, ro:a, o:S1.sq ? S1.sq[i] : 1, d:S1.da && S1.da[i] ? 1 : 0, i }; }); }
  function mqS(sp, b, A, B, t){
    const back = A.m === "st", S1 = back ? A : B, S0 = back ? B : A, v = back ? 1 - t : t, tr = seg(v, 0, .3), q = sqB(b, S0), s = stB(b, S1), L = s.L.map((z, i) => mixB(q[i], z, ease(seg(v, .12, 1)))); L[s.g.m].o = lerp(q[s.g.m].o, S1.ms ? 1 : 0, S1.ms ? 1 : seg(v, .05, .4));
    if(tr < 1) sdS(sp, b, Object.assign({}, S0, { sq:[0, 0, 0], al:null, hd:null }), Object.assign({}, S0, { sq:[0, 0, 0], al:null, hd:null }), 1, { o:1 - tr });
    [s.g.fx, s.g.m, s.g.mv].forEach((i, n) => boxB(sp, "st" + i, L[i], 1, false, s.g.k, n < 2 ? 1 : 2));
    [0, 1, 2].forEach(i => { const h = lz(S1, "al", i) || lz(S0, "al", i); labB(sp, "stl" + i, L[i], h, L[i].o, i !== s.g.fx, b); });
  }

  /* ---------------- equal parts ---------------- */
  function btS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, [m, n] = B.L, d = B.d || 0, one = (B.S - d) / (m + n), k = (b.w - u * 2.4) / B.S, x0 = b.x + u * 1.2, th = clamp(b.h * .22, u * 2.4, u * 4.8), gp = clamp(b.h * .1, u * 1.6, u * 3), y0 = b.y + (b.h - 2 * th - gp) / 2 + u * .3, y1 = y0 + th + gp, X = v => x0 + v * k, cut = lerp(A.cut ? 1 : 0, B.cut ? 1 : 0, t), w0 = m * one, C = SDC;
    sp.push(rawS("bt2", boxR(x0, y0, B.S * k, th, C[2].f, C[2].s, 2.8), { z:0, o:op }), rawS("bt0", boxR(x0, y1, w0 * k, th, C[0].f, C[0].s, 2.8), { z:0, o:op }), rawS("bt1", boxR(X(w0), y1, (B.S - w0) * k, th, C[1].f, C[1].s, 2.8), { z:0, o:op }));
    sp.push(rawS("btg", `<path d="M${f1(x0)} ${f1(y0 + th)}V${f1(y1)}M${f1(X(B.S))} ${f1(y0 + th)}V${f1(y1)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:0, o:op }));
    if(cut > .02){ let p = ""; for(let i = 1; i <= m + n - (d ? 0 : 1); i++) p += `M${f1(X(i * one))} ${f1(y0)}v${f1(th)}${i === m ? "" : `M${f1(X(i * one))} ${f1(y1)}v${f1(th)}`}`; sp.push(rawS("btc", (d ? boxR(X(B.S - d), y0, d * k, th, "#fef3c7", "#d97706", 2.2) + boxR(X(B.S - d), y1, d * k, th, "#fef3c7", "#d97706", 2.2) : "") + `<path d="${p}" stroke="${COL.ink}" stroke-width="2.4" stroke-dasharray="7 5" fill="none"/>`, { z:1, o:cut * op })); }
    const fs = Math.min(u * 1.2, th * .46), lab = (key, x, y, h, c, w, dy) => { const W = txW(h, fs) + fs; if(W < w) sp.push(pillS(key, x, y + fs * .33, h, fs, "#fff", c.s, c.k, { o:op })); else sp.push(pillS(key, clamp(x, b.x + W / 2, b.x + b.w - W / 2), dy, h, fs, "#fff", c.s, c.k, { o:op })); };
    const E = S1 => { const e = {}; const q = []; [[S1.al && S1.al[2], x0 + B.S * k / 2, y0, C[2], B.S * k, -1], [S1.al && S1.al[0], X(w0 / 2), y1, C[0], w0 * k, 1], [S1.al && S1.al[1], X(w0 + (B.S - w0) / 2), y1, C[1], (B.S - w0) * k, 1]].forEach(([h, x, y, c, w, s], i) => { if(!h) return; const sp0 = sp.length; lab("btl" + i, x, s < 0 ? y - u * 1.1 : y + th + u * .95, h, c, 1e9); q.push(sp.pop()); void sp0; e["l" + i + h] = [q.pop()]; });
      if(S1.one){ const L = []; for(let i = 0; i < m + n; i++) if(one * k > txW(S1.one, fs * .9) + 8) L.push(txS("bto" + i, X((i + .5) * one), y0 + th / 2 + fs * .33, S1.one, { fs:fs * .9, c:C[2].k, fix:true, own:true, z:3 })); if(d && d * k > txW(cmA(d), fs * .8) + 6) L.push(txS("btd", X(B.S - d / 2), y0 + th / 2 + fs * .3, cmA(d), { fs:fs * .8, c:"#92400e", fix:true, own:true, z:3 })); e["o" + S1.one] = L; } return e; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
  }

  /* ---------------- on a ruler ---------------- */
  function rlF(b, S1){ const u = G.u, ht = S1.b, hi = S1.hi, bot = u * 4.7, U = Math.min((b.w - u * 2.6) / hi, (b.h - bot - u * 1.7) / (ht + .1)), w = U * hi, x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - u * 1.7 - (ht + .1) * U) * .35; return { U, x0, y, X:v => x0 + v * U, Y:v => y - v * U, P:p => [x0 + p[0] * U, y - p[1] * U] }; }
  const rlX = S1 => S1.miss === 2 ? Math.hypot(S1.a, S1.b) : S1.a;   // the side being measured. For a shorter side, a is that side and it lies along the ruler already
  function tickP(F, y, lo, hi, st, len){ let p = ""; const n = Math.round((hi - lo) / st); for(let i = 0; i <= n; i++){ const v = lo + i * st, l = len(i, n9(v)); if(l) p += `M${f1(F(v))} ${f1(y)}v${f1(l)}`; } return p; }
  function rlS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, F = rlF(b, B), x = rlX(B), hy = B.miss === 2, ph0 = Math.atan2(B.b, B.a) / RADN, sw = lerp(A.sw || 0, B.sw || 0, t), C = SDC, tri = lerp(A.tri == null ? 1 : A.tri, B.tri == null ? 1 : B.tri, t) * op, big = Math.hypot(B.a, B.b);
    const mm = F.U >= 34, h2 = u * 2.15, e = u * .55;
    sp.push(rawS("rlR", `<rect x="${f1(F.x0 - e)}" y="${f1(F.y)}" width="${f1(B.hi * F.U + 2 * e)}" height="${f1(h2)}" rx="4" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/><path d="${tickP(F.X, F.y, 0, B.hi, mm ? .1 : .5, (i, v) => isInt(v) ? u * .85 : isInt(n9(v * 2)) ? u * .58 : u * .34)}" stroke="#713f12" stroke-width="${mm ? 1.25 : 1.6}" fill="none"/>`, { z:0, o:op }), { t:"nums", k:"rlN", list:Array.from({ length:B.hi + 1 }, (_, i) => ({ x:F.X(i), y:F.y + u * 1.82, h:String(i), a:"middle" })), fs:u * .92, o:op, z:1 });
    if(F.U > u * 2.4) capS(sp, "rlc", F.X(.5), F.y + u * 1.75, "cm", { fs:u * .9, c:"#854d0e", o:op });
    const Pa = [F.X(B.a), F.y], Pb = [F.X(B.a), F.Y(B.b)], P0 = [F.x0, F.y], c1 = hy ? C[0] : C[1], c0 = hy ? C[0] : C[0]; void c1; void c0;
    const cr = hy ? [0, 1, 2] : B.miss === 0 ? [0, 1, 2] : [1, 0, 2];   // colours of: along the ruler, up, the slope
    if(tri > .02){ const g = 1 - .62 * (hy ? sw : 0); sp.push(rawS("rlT", pathP([P0, Pa, Pb], TRF.f, "none", 0) + `<path d="${raD(Pa, P0, Pb, Math.min(u * .9, Math.min(B.a, B.b) * F.U * .3))}" fill="#fff" stroke="${TRF.s}" stroke-width="2.2"/>`, { z:1, o:tri * g }), lnS("rlb", Pa, Pb, C[cr[1]].s, { sw:4, z:2, o:tri * g }), lnS("rla", P0, Pa, C[cr[0]].s, { sw:hy ? 4 : 6, z:2, o:tri * (hy ? g : 1) })); if(!hy) sp.push(lnS("rlh", P0, Pb, C[2].s, { sw:4, z:2, o:tri })); }
    const ph = ph0 * (1 - sw), E = hy ? F.P([big * cs_(ph), big * sn_(ph)]) : Pb;
    if(hy){ if(sw > .01 || B.hd) sp.push(rawS("rlA", `<path d="M${f1(Pb[0])} ${f1(Pb[1])}A${f1(big * F.U)} ${f1(big * F.U)} 0 0 1 ${f1(F.X(big))} ${f1(F.y)}" fill="none" stroke="${C[2].s}" stroke-opacity=".5" stroke-width="2.2" stroke-dasharray="6 5"/>`, { z:1, o:op * (tri > .02 ? 1 : tri) })); sp.push(lnS("rlh", P0, E, C[2].s, { sw:Math.max(5, u * .34), z:3, o:op })); }
    const mx = F.X(x), on = hy ? seg(sw, .97, 1) : B.xl || A.xl ? 1 : 0; if(on > .02) sp.push(rawS("rlM", `<path d="M${f1(mx)} ${f1(F.y - u * .35)}V${f1(F.y + h2)}" stroke="${C[hy ? 2 : B.miss].s}" stroke-width="2.8"/>`, { z:3, o:on * op }));
    /* words */
    const L3 = S1 => { const Q = {}, sl = S1.sl || [], sL = S1.sw || 0, fT = S1.tri === 0 ? 0 : 1; if(fT){ if(sl[0]) Q["a" + sl[0]] = [pillS("rl0", (P0[0] + Pa[0]) / 2 + (hy ? B.a * F.U * .16 : 0), F.y - u * .55, sl[0], Math.min(u * 1.02, B.a * F.U / (txW(sl[0], 1) + 1.4)), "#fff", C[cr[0]].s, C[cr[0]].k)]; if(sl[1]){ const w = txW(sl[1], u * 1.02) + u, r = Pa[0] + w + 4 < b.x + b.w; Q["b" + sl[1]] = [pillS("rl1", Pa[0] + (r ? w / 2 + u * .2 : -w / 2 - u * .2), (Pa[1] + Pb[1]) / 2 + (hy && sL ? -u * .8 : 0), sl[1], u * 1.02, "#fff", C[cr[1]].s, C[cr[1]].k)]; } }
      if(sl[2] && (fT || sL)){ const w = txW(sl[2], u * 1.1) / 2 + u * .55; let p; if(sL >= 1) p = [clamp(F.X(big) + w * .2, b.x + w, b.x + b.w - w), F.y - u * 1.25]; else { const m = midP(P0, Pb), n = unit2([0, 0], [P0[1] - Pb[1], Pb[0] - P0[0]].map((v, i) => i ? -Math.abs(v) : -Math.abs(v))); p = [Math.max(b.x + w, m[0] + n[0] * (u * .9 + w * .7)), m[1] + n[1] * u * 1.2 + u * .3]; } if(sL === 0 || sL >= 1) Q["h" + sl[2] + (sL >= 1 ? "s" : "")] = [pillS("rl2", p[0], p[1], sl[2], u * 1.1, "#fff", C[2].s, C[2].k)]; }
      if(S1.zn){ const [p, q] = S1.zn; Q["z" + p + q] = [rawS("rlz", `<rect x="${f1(F.X(p))}" y="${f1(F.y)}" width="${f1((q - p) * F.U)}" height="${f1(h2)}" fill="${C[hy ? 2 : B.miss].s}" fill-opacity=".2"/>`, { z:0 })].concat([p, q].map((v, i) => { const h = `${nS(v)}^{2} = ${nS(sqA(v))}`, fs = u * .95, w = txW(h, fs) + u, gap = (q - p) * F.U, dx = gap < w + 6 ? (i ? 1 : -1) * (w + 8 - gap) / 2 : 0; return pillS("rlq" + i, clamp(F.X(v) + dx, b.x + w / 2, b.x + b.w - w / 2), F.y + h2 + u * 1.35, h, fs, "#fff", COL.soft, COL.ink); })); }
      if(S1.xl && !S1.zn){ const w = txW(S1.xl, u * 1.05) / 2 + u * .5; Q["x" + S1.xl] = [pillS("rlx", clamp(mx, b.x + w, b.x + b.w - w), F.y + h2 + u * 1.35, S1.xl, u * 1.05, C[hy ? 2 : B.miss].f, C[hy ? 2 : B.miss].s, C[hy ? 2 : B.miss].k)]; }
      if(S1.lens) Q["l" + JSON.stringify([S1.lens, S1.mk, S1.hf])] = lensE(b, F, S1, x, C[hy ? 2 : B.miss], h2); return Q; };
    mixK(sp, A === B ? {} : L3(A), L3(B), A === B ? 1 : t, op);
    if(B.hd && z && op === 1 && !G.card){ G.rg = { F, big, ph0, p:E }; sp.push(hdlS("rlH", E, C[2].s, u * .62)); }
  }
  /* a part of the ruler, much bigger. The numbers under it, and the areas of the squares with those sides under them */
  function lensE(b, F, S1, x, c, h2){
    void h2; const u = G.u, [lo, hi] = S1.lens, fs = u * .98, mk = S1.mk || [], wM = m => Math.max(txW(nS(m.x), fs * 1.08), m.lab ? txW(m.lab, fs * .88) : 0) / 2, eg = Math.max(u * .6, ...mk.filter(m => m.x === lo || m.x === hi).map(m => wM(m) + u * .4)), x0 = b.x + eg + 2, x1 = b.x + b.w - eg - 2, k = (x1 - x0) / (hi - lo), X = v => x0 + (v - lo) * k, top = b.y + u * 1.2, room = F.y - top, y = top + Math.max(u * 2.7, Math.min(room * .42, u * 5.4)), H1 = u * 3.7, st = n9((hi - lo) / 20) <= .0101 ? .01 : .1, yb = Math.min(y + H1, F.y - u * .7);
    const E = [rawS("lnA", `<path d="M${f1(F.X(lo))} ${f1(F.y)}L${f1(x0 - eg)} ${f1(yb)}H${f1(x1 + eg)}L${f1(F.X(hi))} ${f1(F.y)}Z" fill="${c.s}" fill-opacity=".08" stroke="${c.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`, { z:0 }), rawS("lnB", `<rect x="${f1(x0 - eg)}" y="${f1(y)}" width="${f1(x1 - x0 + 2 * eg)}" height="${f1(yb - y)}" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.2"/><path d="${tickP(X, y, lo, hi, st, (i, v) => isInt(n9(v * 10)) ? u * 1.05 : isInt(n9(v * 20)) ? u * .75 : u * .42)}" stroke="#713f12" stroke-width="1.8" fill="none"/>`, { z:1 }), lnS("lnX", [X(x), y - u * 1.5], [X(x), y + u * 1.05], c.s, { sw:3.4, z:3 })];
    const w = txW(S1.val, u * 1.15) / 2 + u * .55; E.push(pillS("lnV", clamp(X(x), b.x + w, b.x + b.w - w), y - u * 1.75, S1.val, u * 1.15, "#fff", c.s, c.k));
    mk.forEach((m, i) => { const cl = m.c || (sqA(m.x) < n9(x * x) ? "#1d4ed8" : "#c2410c"), h = nS(m.x), w1 = wM(m) + 2, px = clamp(X(m.x), b.x + w1 + 2, b.x + b.w - w1 - 2); E.push(txS("lnm" + i, px, y + u * 2.02, h, { fs:fs * 1.08, c:COL.ink, fix:true, own:true, z:3 })); if(m.lab) E.push(txS("lna" + i, px, y + u * 3.18, m.lab, { fs:fs * .88, c:cl, fix:true, own:true, z:3 })); });
    return E;
  }

  /* ---------------- how long could it be? ---------------- */
  const lnR = S1 => S1.miss === 2 ? { lo:Math.max(...S1.k), up:n9(S1.k[0] + S1.k[1]) } : { lo:n9(S1.k[1] - S1.k[0]), up:S1.k[1] };
  function lnGS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, hy = B.miss === 2, { lo, up } = lnR(B), M = Math.ceil(up * 1.42), x0 = b.x + u * 1.4, x1 = b.x + b.w - u * 1.8, k = (x1 - x0) / M, X = v => x0 + v * k, bh = clamp(b.h * .1, u * 1.25, u * 2.1), y0 = b.y + clamp(b.h * .1, u * .8, u * 3), y1 = y0 + bh + u * 1.3, y = Math.min(b.y + b.h - u * 6.2, Math.max(y1 + bh + u * 2.6, b.y + b.h * .6)), C = SDC, big = B.k[0] >= B.k[1] ? 0 : 1, kn = hy ? null : 1 - B.miss;
    const st = [1, 2, 5, 10].find(s => s * k > txW(String(M), u * .92) + u * .6) || 20, L = []; let g = ""; for(let i = 0; i <= M; i++){ g += `<path d="M${f1(X(i))} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.line}" stroke-width="1.7"/>`; if(i % st === 0) L.push({ x:X(i), y:y + u * 1.5, h:String(i), a:"middle" }); }
    sp.push(rawS("lnL", `<path d="M${f1(x0)} ${f1(y)}H${f1(x1 + u * .9)}m${f1(-u * .55)} ${f1(-u * .35)}l${f1(u * .55)} ${f1(u * .35)}l${f1(-u * .55)} ${f1(u * .35)}" stroke="${COL.line}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${g}`, { z:1, o:op }), { t:"nums", k:"lnN", list:L, fs:u * .92, o:op, z:1 });
    const bar = (key, a, c, yy, col, h, z1) => { const fs = Math.min(u * .98, bh * .66), wd = (c - a) * k, E = [rawS(key, boxR(X(a), yy, wd, bh, col.f, col.s, 2.4), { z:0 })]; if(wd > txW(h, fs) + 6) E.push(txS(key + "t", X((a + c) / 2), yy + bh / 2 + fs * .34, h, { fs, c:col.k, fix:true, own:true, z:3 })); void z1; return E; };
    const Q = S1 => { const E = {}; if(S1.bars){ const [p, q] = S1.k; if(hy){ E.b1 = bar("lb1", 0, lo, y0, C[big], cmL(lo)); if(S1.bars > 1){ E.b2 = bar("lb2", 0, p, y1, C[0], cmL(p)).concat(bar("lb3", p, up, y1, C[1], cmL(q))); } } else { E.b1 = bar("lb1", 0, up, y0, C[2], cmL(up)); if(S1.bars > 1) E.b2 = bar("lb2", lo, up, y1, C[kn], cmL(p)); }
        const dr = (key, v, yy) => rawS(key, `<path d="M${f1(X(v))} ${f1(yy + bh)}V${f1(y)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:0 }); E.d1 = [dr("ld1", hy ? lo : up, y0)]; if(S1.bars > 1) E.d2 = [dr("ld2", hy ? up : lo, y1)]; }
      if(S1.zn){ const w = (up - lo) * k; E.zn = [rawS("lz", `<rect x="${f1(X(lo))}" y="${f1(y - u * .75)}" width="${f1(w)}" height="${f1(u * 1.5)}" fill="#86efac" fill-opacity=".55" stroke="#16a34a" stroke-width="2"/>`, { z:0 })]; if(w > txW("could be", u * .86, "ui") + 8 && S1.zn > 1) E.zn.push(txS("lzt", X((lo + up) / 2), y - u * 1.05, "could be", { cls:"ui", fs:u * .86, c:"#14532d", fix:true, own:true, z:3 })); }
      let row = [-1e9, -1e9]; (S1.cl || []).slice().sort((p, q) => p.v - q.v).forEach(c => { const off = c.v > M, x = off ? x1 + u * .4 : X(c.v), h = c.lab, fs = u * 1.02, w = txW(h, fs) + u * .9, i = x - w / 2 > row[0] + 5 ? 0 : 1; const px = clamp(x, b.x + w / 2, b.x + b.w - w / 2); row[i] = px + w / 2; const cc = c.ok == null ? ["#fff", C[hy ? 2 : B.miss].s, C[hy ? 2 : B.miss].k] : c.ok ? ["#dcfce7", "#16a34a", "#14532d"] : ["#ffe4e6", "#e11d48", "#9f1239"], yy = y + u * (3.1 + i * 1.75); E["c" + c.v + c.ok] = [rawS("lc" + c.v, `<path d="M${f1(lerp(x, px, .5))} ${f1(y + u * 1.78)}L${f1(px)} ${f1(yy - u * .7)}" stroke="${cc[1]}" stroke-width="2.4"/>`, { z:0 }), off ? rawS("lo" + c.v, "", { z:0 }) : dotS("lq" + c.v, [x, y], cc[1], u * .4, { z:4 }), pillS("lp" + c.v, px, yy, off ? `${h} →` : h, off ? fs * .96 : fs, cc[0], cc[1], cc[2])]; });
      return E; };
    mixK(sp, A === B ? {} : Q(A), Q(B), A === B ? 1 : t, op);
  }

  /* ---------------- someone's working, a line at a time, beside the triangle it is about: { m:"wk", L:[lines], bad: which line is wrong (null: not said yet), S: the sdS picture } ---------------- */
  function wkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, L = B.L, n = L.length, w1 = fs => Math.max(...L.map(h => txW(h, fs))) + fs * 3.6, fS = Math.min(u * 1.4, (b.w - u * 13.5) / w1(1)), side = fS > u * .92, wide = b.w, fs = side ? fS : clamp(wide / w1(1), u * .8, u * 1.4), pw = Math.min(w1(fs), wide), lh = fs * 2.05, ph = lh * n + fs * .9, b2 = side ? { x:b.x + pw + u * .8, y:b.y, w:b.w - pw - u * .8, h:b.h } : { x:b.x, y:b.y + ph + u * .6, w:b.w, h:b.h - ph - u * .6 }, px = side ? b.x : b.x + (b.w - pw) / 2, py = side ? b.y + Math.max(0, (b.h - ph) * .42) : b.y;
    let g = `<rect x="${f1(px)}" y="${f1(py)}" width="${f1(pw)}" height="${f1(ph)}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="2"/><path d="M${f1(px + fs * 1.9)} ${f1(py)}V${f1(py + ph)}" stroke="#fca5a5" stroke-width="1.8"/>`; for(let i = 0; i < n; i++) g += `<path d="M${f1(px + 2)} ${f1(py + lh * (i + 1) + fs * .3)}H${f1(px + pw - 2)}" stroke="#dbeafe" stroke-width="1.6"/>`;
    sp.push(rawS("wkP", g, { z:0, o:op })); L.forEach((h, i) => { const y = py + lh * (i + 1); sp.push(txS("wkn" + i, px + fs * .95, y - fs * .1, String(i + 1), { fs:fs * .86, c:"#64748b", cls:"ui", fix:true, own:true, z:2, o:op }), txS("wkl" + i, px + fs * 2.5, y - fs * .1, h, { fs, a:"start", c:COL.ink, fix:true, own:true, z:2, o:op })); });
    const E = S1 => { if(S1.bad == null) return {}; const y = py + lh * S1.bad; return { ["b" + S1.bad]:[rawS("wkb", `<rect x="${f1(px + 3)}" y="${f1(y + fs * .42)}" width="${f1(pw - 6)}" height="${f1(lh - fs * .24)}" rx="5" fill="#fecdd3" fill-opacity=".6" stroke="#e11d48" stroke-width="2"/>`, { z:1 })] }; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
    if(B.S && b2.h > u * 8.5 && b2.w > u * 8) sdS(sp, b2, A.S || B.S, B.S, t, o);
  }


  /* =====================================================================
     NUMBERS AND HOW THEY ARE WRITTEN
     ===================================================================== */
  const side2 = (a, b) => a < b ? a + b : b + a;
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Mia", "Ravi", "Noah", "Zara", "Leo", "Isla"];
  const perf = n => { const r = Math.round(Math.sqrt(n)); return r * r === n; }, fixd = (v, d) => v.toFixed(d), about = (v, d) => vs(+v.toFixed(d), d);
  /* the maths of a short text as HTML: ^2 an index, √{20} a root */
  const H0 = s => String(s).replace(/√\{([^}]*)\}/g, (m, x) => `<span class="rz">√</span>${RAD(x)}`).replace(/\^2/g, "<sup>2</sup>").replace(/-/g, MINUS), H = s => `<span class="nw eqn">${H0(s)}</span>`;
  /* the side of a square with area A, exactly: a number when it has two decimal places or fewer, and a root when it hasn't */
  const isRt = A => isInt(n9(Math.sqrt(A) * 100)), rN = A => isRt(A) ? nS(n9(Math.sqrt(A))) : `√{${nS(A)}}`, rCm = A => H(`${rN(A)} cm`), sL = A => `${rN(A)} cm`;   // sL for the board, rCm as HTML
  const flr = A => Math.floor(Math.sqrt(A) + 1e-9), rd1 = (v, d) => +v.toFixed(d == null ? 1 : d);
  /* the three colours, and the words that go with them */
  const BL = (t = "blue") => `<span class="cA">${t}</span>`, OR = (t = "orange") => `<span class="cU">${t}</span>`, PL = (t = "purple") => `<span class="cS">${t}</span>`, it = t => `<i class="lv">${t}</i>`, it2 = t => `<span class="nw eqn">${it(t)}<sup>2</sup></span>`;
  const okd = id => { const s = ST[IDX[id]]; return IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && (s.ask ? S.votes[id] != null && rightA(s.ask, S.votes[id]) : S.pr > .6)); }, chkL = (h, o) => LINE(`<span class="chkB">${h} <span class="tk">✓</span></span>`, o);
  /* the calculator's keys: a line of them, and a button that presses them on the MMT-100AU */
  const KC = { sqrt:["√"], eq:["=", "eq"], dot:["·", "d"], sq:["x²"], add:["+"], sub:["−"], div:["÷"], ansk:["Ans"], sd:["S⇔D"] }, keysOf = s => [...String(s)].map(z => z === "." ? "dot" : z), keysH = K => `<span class="keys">${K.map(k => `<span class="kc ${KC[k] ? KC[k][1] || "" : "d"}">${KC[k] ? KC[k][0] : k}</span>`).join("")}</span>`;
  const keysO = K => keysH(K) + "&#8203;&#8203;";   // as an answer: one to a line
  const keyRow = (K, res) => `<div class="kRow">${keysH(K)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-act="keys" data-v="${K.join(",")}">&#9654; Press</button></div>`, lcd = v => String(+v.toPrecision(10));
  /* =====================================================================
     THE QUESTIONS. A = [blue, orange] areas on the two sides that meet at the right angle, and miss says which square isn't known: 0 blue, 1 orange, 2 purple (the one that faces the right angle)
     1  { k:"ar", A, miss, r, fl } two areas are known · { k:"ln", L, A, miss, r, fl } the same, named by the corners, in words · { k:"pt", t:"iso" | "rat" | "dif", S, n } only the biggest is known, and how the other two compare
     2  { k:"sd", A, miss, r, fl } from two sides to the third, with the areas in full · { k:"eq", A, miss, v, r, fl } the same with x² · { k:"ts", S } two equal sides · { k:"db", b } the hypotenuse is twice as long as one side · { k:"sr", A, miss } sides that are roots
     3  { k:"ab", A } swing the hypotenuse down onto a ruler · { k:"rd", A, miss } to the nearest tenth · { k:"cl", A, miss, dp } on the calculator · { k:"er", a, b, h } don’t round too soon · { k:"mk", n, p, q, w } draw a line exactly √n cm long
     4  { k:"cb", s, miss } could it be? · { k:"wr", e, A, miss, w } which line goes wrong? · { k:"am", a, b } it depends · { k:"nr", a, b, g } no right angle
     ===================================================================== */
  const sq2 = v => n9(v * v), CW3 = ["blue", "orange", "purple"], CN = [BL, OR, PL], TURN = [0, 25, -30, 90, 115, 150, 180, 205, -65], flip = () => Math.random() < .5;
  const triA = (q, A) => ({ a:Math.sqrt((A || q.A)[0]), b:Math.sqrt((A || q.A)[1]), g:90, r:q.r || 0, fl:!!q.fl });
  function derive(q){
    if(q.A){
      const S1 = n9(q.A[0] + q.A[1]), A = [q.A[0], q.A[1], S1], m = q.miss == null ? 2 : q.miss, kn = [0, 1, 2].filter(i => i !== m), T = triA(q), s = A.map(Math.sqrt), hy = m === 2, x = s[m];
      return { A, S:S1, m, hy, kn, T, W:winT([T]), s, x, M:A[m], op:hy ? n9(Math.abs(A[0] - A[1])) : n9(A[2] + A[1 - m]), sm:hy ? n9(s[0] + s[1]) : n9(s[2] - s[1 - m]) };
    }
    if(q.k === "pt"){ const L = q.t === "iso" ? [1, 1] : q.t === "rat" ? [1, q.n] : [1, 1], d = q.t === "dif" ? q.n : 0, one = n9((q.S - d) / (L[0] + L[1])), x = n9(L[0] * one), y = n9(q.S - x), T = { a:Math.sqrt(x), b:Math.sqrt(y), g:90, r:0 }; return { L, d, one, x, y, n:L[0] + L[1], S:q.S, T, W:winT([T]), A:[x, y, q.S] }; }
    if(q.k === "ts"){ const h = q.S, S1 = sq2(h), x = n9(S1 / 2), T = { a:Math.sqrt(x), b:Math.sqrt(x), g:90, r:q.r || 0 }; return { h, S:S1, x, A:[x, x, S1], T, W:winT([T]) }; }
    if(q.k === "db"){ const O = sq2(q.b), x = n9(O / 3), T = { a:Math.sqrt(x), b:q.b, g:90, r:0 }; return { O, x, S:n9(4 * x), A:[x, O, n9(4 * x)], T, W:winT([T]) }; }
    if(q.k === "er"){ const X = sq2(q.a) + sq2(q.b), Y = sq2(q.h) - X, xr = rd1(Math.sqrt(X)), Y2 = n9(sq2(q.h) - sq2(xr)), p = { B:[0, 0], A:[q.a, 0], C:[0, q.b], D:null }, x = Math.sqrt(X), y = Math.sqrt(Y), d = vS(p.C, p.A), n = vK([d[1], -d[0]], y / x), D0 = vA(p.C, n), D1 = vS(p.C, n); p.D = D0[0] > D1[0] ? D0 : D1; return { X, Y, x, y, xr, Y2, yr:Math.sqrt(Y2), p, W:boxW(Object.values(p)) }; }
    if(q.k === "mk"){ const pl = q.w === "+", A = pl ? [sq2(q.p), sq2(q.q), q.n] : [q.n, sq2(q.q), sq2(q.p)]; return { A, x:Math.sqrt(q.n), hi:Math.max(4, Math.ceil(pl ? Math.sqrt(q.n) : Math.sqrt(q.n)) + 1) }; }
    if(q.k === "cb"){ const hy = q.miss === 2, k = q.s, lim = lnR({ miss:q.miss, k }), M = hy ? sq2(k[0]) + sq2(k[1]) : sq2(k[1]) - sq2(k[0]); return Object.assign({ hy, k, M, x:Math.sqrt(M), m:q.miss }, lim, { C:claims(q, lim, M) }); }
    if(q.k === "am"){ const [a, b] = [q.a, q.b]; return { a, b, S:sq2(a) + sq2(b), D:sq2(b) - sq2(a), A:[sq2(a), sq2(b)], T1:{ a, b, g:90, r:0 }, T2:{ a, b:Math.sqrt(sq2(b) - sq2(a)), g:90, r:0 } }; }
    if(q.k === "nr"){ const T = { a:q.a, b:q.b, g:q.g, r:0 }, S1 = sq2(q.a) + sq2(q.b); return { S:S1, T, X:third(T), T9:{ a:q.a, b:q.b, g:90, r:0 }, W:winT([T, { a:q.a, b:q.b, g:90, r:0 }]), A:[sq2(q.a), sq2(q.b)] }; }
    return {};
  }
  /* claims about a side: two that could be right (one of them is), and some that can't */
  function claims(q, L, M){
    const hy = q.miss === 2, k = q.s, x = isRt(M) ? n9(Math.sqrt(M)) : rd1(Math.sqrt(M)), C = [], add = (v, ok, why) => { v = rd1(v); if(v > 0 && !C.some(c => Math.abs(c.v - v) < .35)) C.push({ v, ok, why }); };
    add(x, true, "");
    if(hy){ add(L.up, false, `${nS(k[0])} + ${nS(k[1])} = ${nS(L.up)}. The two sides would lie flat, end to end, and there would be no triangle.`); add(M, false, `${nS(M)} is the area of the square, in cm². No side is that long.`); add(Math.max(1, L.lo - 1.5), false, `The ${nS(L.lo)} cm side would be longer than the hypotenuse.`); const e = [.35, .7, .8, .25].map(f => rd1(L.lo + (L.up - L.lo) * f)).find(v => Math.abs(v - x) > .9 && v - L.lo > .4 && L.up - v > .4); if(e) add(e, true, ""); }
    else { add(Math.sqrt(sq2(k[0]) + sq2(k[1])), false, `That is longer than the hypotenuse, which is ${nS(k[1])} cm.`); add(M, M < L.up && M > L.lo, `${nS(M)} is the area of the square, in cm². The hypotenuse is only ${nS(k[1])} cm.`); add(L.lo > .9 ? L.lo : -1, false, `${nS(L.lo)} + ${nS(k[0])} = ${nS(k[1])}. The two shorter sides would only just reach, so the triangle would be flat.`); const e = [.5, .3, .75, .2].map(f => rd1(L.lo + (L.up - L.lo) * f)).find(v => Math.abs(v - x) > .9 && v - L.lo > .4 && L.up - v > .4); if(e) add(e, true, ""); }
    const ord = shufBy(q, C, "cl"); return ord;
  }
  const qSig = q => JSON.stringify([q.tab, q.l, q.k, q.A, q.miss, q.r, q.fl, q.L, q.t, q.S, q.n, q.v, q.b, q.a, q.h, q.p, q.q, q.w, q.s, q.e, q.g, q.dp]);
  const okQ = () => ({ ok:true });

  const VTX = ["PQR", "XYZ", "KLM", "DEF", "RST", "ABC"], LETX = ["x", "y", "h", "d", "w"], tu = q => Object.assign(q, { r:pick(TURN), fl:flip() });
  const AR1 = [[9, 16, 2], [16, 9, 0], [8, 10, 2], [20, 5, 2], [9, 25, 1], [12, 13, 0], [4, 9, 2], [18, 7, 1], [25, 11, 0], [16, 20, 2]], AR2 = [[20, 45, 2], [35, 14, 1], [28, 36, 0], [50, 31, 2], [64, 17, 1], [40, 65, 2], [52, 29, 0], [18, 63, 1]];
  const TRI = [[6, 8], [8, 6], [5, 12], [12, 5], [9, 12], [8, 15], [3, 4]], HY2 = [[4, 5], [2, 3], [5, 6], [3, 7], [4, 7], [6, 7], [5, 8], [3, 8], [6, 5]], LG2 = [[7, 3], [6, 4], [9, 5], [8, 3], [9, 4], [8, 5], [10, 7], [7, 5]], DC = [[1.5, 2], [2.5, 6], [4.5, 6], [3.5, 12]];
  /* a question from its two known sides: hy(a, b) both shorter sides, lg(c, a, which) the hypotenuse and one shorter side */
  const hyA = ([a, b]) => ({ A:[sq2(a), sq2(b)], miss:2 }), lgA = ([c, a], m) => m ? { A:[sq2(a), n9(sq2(c) - sq2(a))], miss:1 } : { A:[n9(sq2(c) - sq2(a)), sq2(a)], miss:0 }, any = () => flip() ? hyA(pick(HY2)) : lgA(pick(LG2), rnd(0, 1));
  /* two triangles in a row where rounding the first answer spoils the second one */
  const ERB = (() => { const L = []; for(let a = 2; a <= 8; a++) for(let b = a + 1; b <= 9; b++) for(let h = b + 1; h <= 13; h++){ const X = a * a + b * b, Y = h * h - X; if(isRt(X) || Y < 2 || isRt(Y)) continue; const r = rd1(Math.sqrt(X)), Y2 = h * h - r * r; if(Y2 > 0 && rd1(Math.sqrt(Y2)) !== rd1(Math.sqrt(Y)) && Math.sqrt(Y) > 1.2) L.push([a, b, h]); } return L; })();
  const GEN = {
    1:{ sweet:() => { const [x, y, m] = pick(AR1); return { k:"ar", A:[x, y], miss:m }; }, mild:() => { const [x, y, m] = pick(AR2); return tu({ k:"ar", A:flip() ? [x, y] : [y, x], miss:m === 2 ? 2 : flip() ? 0 : 1 }); }, med:() => { const [x, y] = pick([[12.5, 20], [8.5, 14], [30, 18.4], [6.25, 12.25], [45, 27], [33, 19.5]]); return tu({ k:"ln", L:pick(VTX), A:[x, y], miss:rnd(0, 2) }); }, spicy:() => pick([() => ({ k:"pt", t:"iso", S:pick([18, 32, 50, 72, 98, 45]) }), () => { const n = pick([2, 3, 4]); return { k:"pt", t:"rat", S:(n + 1) * pick([5, 8, 9, 12]), n }; }, () => { const n = pick([4, 6, 10, 12]); return { k:"pt", t:"dif", S:n + 2 * pick([7, 12, 15, 20]), n }; }])() },
    2:{ sweet:() => { const p = pick(TRI), m = pick([2, 2, 0, 1]); return Object.assign({ k:"sd", r:pick([0, 0, 90, 180]), fl:flip() }, hyA(p), { miss:m }); }, mild:() => tu(Object.assign({ k:"sd" }, flip() ? hyA(pick(HY2)) : flip() ? lgA(pick(LG2), rnd(0, 1)) : Object.assign(hyA(pick(DC)), { miss:rnd(0, 2) }))), med:() => tu(Object.assign({ k:"eq", v:pick(LETX) }, any())), spicy:() => pick([() => ({ k:"ts", S:pick([10, 6, 8, 12, 9]) }), () => ({ k:"db", b:pick([3, 6, 9, 12]) }), () => { const [x, y, m] = pick([[7, 9, 2], [11, 25, 2], [13, 36, 2], [5, 11, 2], [6, 25, 1], [16, 14, 0], [8, 17, 2]]); return tu({ k:"sr", A:[x, y], miss:m }); }])() },
    3:{ sweet:() => Object.assign({ k:"ab" }, hyA(pick([[4, 5], [2, 3], [3, 5], [4, 6], [5, 6], [3, 6], [2, 5], [4, 7], [3, 7]]))), mild:() => Object.assign({ k:"rd" }, any()), med:() => until(() => Object.assign({ k:"cl", dp:rnd(1, 2) }, any()), q => { const x = Math.sqrt(n9(q.miss === 2 ? q.A[0] + q.A[1] : q.A[q.miss])); return !isRt(x * x) && !/0$/.test(x.toFixed(q.dp)); }, Object.assign({ k:"cl", dp:2 }, hyA([5, 6]))), spicy:() => pick([() => { const [a, b, h] = pick(ERB); return { k:"er", a, b, h }; }, () => { const [n, p, q, w] = pick([[13, 2, 3, "+"], [10, 1, 3, "+"], [29, 2, 5, "+"], [7, 4, 3, "-"], [15, 4, 1, "-"], [11, 6, 5, "-"], [21, 5, 2, "-"], [17, 1, 4, "+"]]); return { k:"mk", n, p, q, w }; }])() },
    4:{ sweet:() => flip() ? { k:"cb", s:pick([[5, 7], [4, 6], [6, 9], [5, 8], [7, 9]]), miss:2 } : { k:"cb", s:pick([[6, 10], [5, 9], [7, 12], [5, 13], [8, 11]]), miss:rnd(0, 1) }, mild:() => { const e = pick(["db", "op", "op", "hf", "ar", "ad"]); return tu(Object.assign({ k:"wr", e, w:rnd(0, 5) }, e === "ad" || e === "ar" || e === "db" ? hyA(pick(HY2)) : e === "hf" ? any() : any())); }, med:() => { const e = pick(["rt", "su", "hy", "dm", "ap"]); return tu(Object.assign({ k:"wr", e, w:rnd(0, 5), v:pick(LETX) }, e === "su" || e === "hy" ? lgA(pick(LG2), rnd(0, 1)) : hyA(pick(HY2)))); }, spicy:() => pick([() => { const [a, b] = pick([[3, 4], [5, 12], [4, 6], [5, 7], [6, 8]]); return { k:"am", a, b }; }, () => { const [a, b, g] = pick([[5, 7, 75], [4, 6, 110], [6, 8, 70], [5, 6, 115]]); return { k:"nr", a, b, g }; }])() }
  };
  const FIRST = {
    1:{ sweet:{ k:"ar", A:[9, 16], miss:2 }, mild:{ k:"ar", A:[28, 36], miss:0, r:25, fl:false }, med:{ k:"ln", L:"PQR", A:[12.5, 20], miss:2, r:0, fl:false }, spicy:{ k:"pt", t:"iso", S:50 } },
    2:{ sweet:{ k:"sd", A:[36, 64], miss:2, r:0, fl:false }, mild:{ k:"sd", A:[16, 25], miss:2, r:0, fl:false }, med:{ k:"eq", v:"x", A:[16, 25], miss:2, r:0, fl:false }, spicy:{ k:"ts", S:10 } },
    3:{ sweet:{ k:"ab", A:[16, 25], miss:2 }, mild:{ k:"rd", A:[25, 36], miss:2 }, med:{ k:"cl", A:[25, 36], miss:2, dp:2 }, spicy:{ k:"mk", n:13, p:2, q:3, w:"+" } },
    4:{ sweet:{ k:"cb", s:[5, 7], miss:2 }, mild:{ k:"wr", e:"ad", A:[16, 25], miss:2, w:0, r:0, fl:false }, med:{ k:"wr", e:"rt", A:[16, 25], miss:2, w:1, v:"x", r:0, fl:false }, spicy:{ k:"am", a:3, b:4 } }
  };
  /* the first few questions of a level go through its kinds in a sensible order; after that they are mixed */
  const NEXT = { "1sweet":[{ k:"ar", A:[9, 25], miss:1 }, { k:"ar", A:[8, 10], miss:2 }], "1mild":[{ k:"ar", A:[20, 45], miss:2, r:150, fl:false }], "1med":[{ k:"ln", L:"XYZ", A:[45, 27], miss:0, r:115, fl:false }], "1spicy":[{ k:"pt", t:"rat", S:48, n:3 }, { k:"pt", t:"dif", S:40, n:10 }], "2sweet":[{ k:"sd", A:[25, 144], miss:1, r:0, fl:false }], "2mild":[{ k:"sd", A:[40, 9], miss:0, r:25, fl:false }, { k:"sd", A:[2.25, 4], miss:2, r:90, fl:false }], "2med":[{ k:"eq", v:"h", A:[49, 32], miss:1, r:-30, fl:false }], "2spicy":[{ k:"db", b:6 }, { k:"sr", A:[7, 9], miss:2, r:0, fl:false }], "3mild":[{ k:"rd", A:[40, 9], miss:0 }], "3spicy":[{ k:"er", a:ERB[0][0], b:ERB[0][1], h:ERB[0][2] }, { k:"mk", n:7, p:4, q:3, w:"-" }], "4sweet":[{ k:"cb", s:[6, 10], miss:1 }], "4mild":[{ k:"wr", e:"op", A:[25, 144], miss:1, w:2, r:0, fl:false }, { k:"wr", e:"hf", A:[25, 36], miss:2, w:4, r:25, fl:false }], "4med":[{ k:"wr", e:"su", A:[32, 49], miss:0, w:3, v:"d", r:0, fl:false }, { k:"wr", e:"ap", A:[25, 36], miss:2, w:5, v:"x", r:-30, fl:false }], "4spicy":[{ k:"nr", a:5, b:7, g:75 }] }, SEEN = {};
  const atLev = (t, l, i) => { if(!FIRST[1][l]) l = "sweet"; const cp = z => JSON.parse(JSON.stringify(z)), key = t + l; if(i === 0){ SEEN[key] = 0; return Object.assign({ tab:t, l }, cp(FIRST[t][l])); } const N = NEXT[key] || [], n = SEEN[key] || 0; SEEN[key] = n + 1; return Object.assign({ tab:t, l }, n < N.length ? cp(N[n]) : GEN[t][l]()); };
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = q => ["MA4-PYT-C-01", ["Two squares are known. Find the third", "An unknown side of a right-angled triangle", "Exact answers, and answers as decimals", "Checking a side, and finding mistakes"][q.tab - 1]];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  /* a sum never breaks across two lines */
  const KS = t => typeof t !== "string" ? t : NB(t).replace(/(\d(?:<\/span>)?) ([+\u2212]) (?=\d|<)/g, "$1\u00a0$2\u00a0").replace(/(\d\u00a0[+\u2212]\u00a0[\d.]+)\u00a0([+\u2212]\u00a0[\d.]+\u00a0[+\u2212])/g, "$1 $2");
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ if(!a.keep && !Object.getOwnPropertyDescriptor(a, "q").get) a.q = KS(a.q); a.opts.forEach(z => { z[1] = KS(z[1]); }); Object.keys(a.why || {}).forEach(k => { a.why[k] = KS(a.why[k]); }); } add1(id, t, tip, o); }; ({ ar:stAr, ln:stLn, pt:stPt, sd:stSd, eq:stEq, ts:stTs, db:stDb, sr:stSr, ab:stAb, rd:stRd, cl:stCl, er:stEr, mk:stMk, cb:stCb, wr:stWr, am:stAm, nr:stNr })[q.k](add, q, R, set); add("live", "Explore", ["Choose which square is missing, and change the other two.", "Change the triangle. Find the third side yourself first.", "Drag the dot along the ruler until the area is right.", "Could it be? Decide before you press."][q.tab - 1], liveD()); }
  const cellOn = q => q.l === "sweet" || S.set.cell, picOn = () => S.set.sqs;
  /* the triangle with its squares. The missing one is dashed until it has been found */
  const sd = (q, R, o) => Object.assign({ m:"sd", T:R.T, W:R.W, ra:1, lo:true, cell:cellOn(q), mg:1.9 }, o), only = (m, v) => [0, 1, 2].map(i => i === m ? v : null), dash = m => [0, 1, 2].map(i => i === m ? 1 : 0);
  /* before there are any squares, the triangle has the board to itself. The view moves back as they grow */
  const wT = (T, k) => { const W = boxW(ptsT(T)), w = W.x1 - W.x0, h = W.y1 - W.y0, e = Math.max(w, h) * (k == null ? .1 : k); return { x0:W.x0 - e, x1:W.x1 + e, y0:W.y0 - e, y1:W.y1 + e }; };
  const alK = (R, v) => R.A.map((a, i) => i === R.m ? v == null ? null : typeof v === "string" ? v : cmA(v) : cmA(a)), slK = (R, v) => R.A.map((a, i) => i === R.m ? v == null ? null : v : sL(a));
  /* the strips */
  const st = (q, R, o) => Object.assign({ m:"st", A:R.A, miss:R.m, pos:"w", ms:0, cell:cellOn(q) && R.A.every(isInt), al:alK(R, null) }, o), stD = (q, R, v, o) => st(q, R, Object.assign({ pos:posOK(R.m), ms:v == null || v === "?" ? 1 : 2, al:alK(R, v == null ? "?" : v) }, o));
  const ara = (...a) => a.map(v => v == null ? null : typeof v === "string" ? v : cmA(v)), lens = (...a) => a.map(v => v == null ? null : typeof v === "string" ? v : cmL(v));
  /* areas in their colours, for the working */
  const AC = (i, v) => `<span class="${["cA", "cU", "cS"][i]} nw">${cmA(v)}</span>`, AJ = (i, v) => `<span class="nw eqn">${cmA(v)}</span>`;
  /* the sum for the missing area, in full: 36 cm² + 64 cm² = 100 cm² */
  const sumW = (R, f, tot) => { const F = f || AJ, [i, j] = R.hy ? [0, 1] : [2, 1 - R.m]; return `${F(i, R.A[i])} ${R.hy ? "+" : MINUS} ${F(j, R.A[j])}${tot === false ? "" : `<wbr> = ${F(R.m, R.M)}`}`; }, sumX = (R, tot) => { const [i, j] = R.hy ? [0, 1].sort((x, y) => R.A[y] - R.A[x]) : [2, 1 - R.m]; return `${AJ(i, R.A[i])} ${R.hy ? MINUS : "+"} ${AJ(j, R.A[j])}${tot === false ? "" : `<wbr> = ${AJ(0, R.op)}`}`; };
  const NMS = R => CN[R.m](), nam = R => ["the blue side", "the orange side", "the hypotenuse"][R.m];
  /* something the class does with its hands: S.fd = { key, [step]: … } */
  const fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({ msg:"", mv:0 }, z || {})); };
  const TIP = t => `<div class="bTip">${t}</div>`, MSG = t => `<div class="bMsg">${t}</div>`;
  /* a question the class answers with its hands. "Show me" does it for them */
  function handAsk(id, ask, body, why, raw){ const A = { ms:1500, keep:true, ok:"done", opts:[["done", "Show me"]], why:{ done:raw ? why : Yes(why) } }; Object.defineProperty(A, "q", { get(){ return S.votes[id] != null ? ask : body(); }, set(){}, enumerable:true }); return A; }
  /* a question in words only: a button brings the picture */
  function askPic(s0, L, o){ const K = askD(s0, L, o), q0 = noOrph(KS(s0)), b = `<div class="ovBtns bBtn">${chip("shw", 1, "Show the picture")}</div>`; Object.defineProperty(K, "q", { get:() => q0 + (shown() || o && o.id && S.votes[o.id] != null ? "" : b), set(){}, enumerable:true }); return K; }
  /* words only: the class sketches first. The picture comes when they press for it, or when the first question about it is right */
  const PICK = { ln:"bg", pt:"sh", ts:"eq", db:"fr", sr:"sq", er:"x2", am:"t1" }, shown = () => true || picOn() || !!(PICK[S.q.k] && okd(PICK[S.q.k])), blank = { m:"no" }, picOr = f => () => shown() ? f() : blank;

  /* ---------------- 1: areas only ---------------- */
  /* pull the squares out into strips, and put the loose one where it shows the missing area */
  function addStrip(add, q, R, from){
    const fd = () => fdOf("st", { free:null }), mv = missMv(R.m), fx = missFx(R.m); void from;
    add("st", "Strips", "Every square is a strip now. All the strips are equally wide.", { hands:true, dur:2200, sl:{ id:"st", k:"st" }, st0:() => st(q, R, { pos:"w", free:fd().free, pc:true }), ask:handAsk("st", `Where does the ${CN[mv]()} strip go, to show how big the missing square is?`, () => `A longer strip is a bigger area. <b>Drag the ${CN[mv]()} strip to show how big the missing square is.</b>${fd().msg ? MSG(fd().msg) : TIP("End to end with the other one, or on top of it?")}<div class="ovBtns bBtn">${chip("se", 1, "Put it at the end")}${chip("sc", 1, "Lay it on top")}</div>`, R.hy ? `end to end, the two strips are as long as the missing one. <b>Join the two areas.</b>` : `the missing one is what still shows. <b>Take the ${CN[mv]()} area away from the ${PL()} one.</b>`), stV:() => stD(q, R), fin:() => stD(q, R), w:[LINE(R.hy ? "Join two areas" : "Take one area away", { gate:"st" })] }); void fx;
  }
  const badSt = R => { const mv = missMv(R.m); return R.hy ? `What still shows is only ${cmA(Math.abs(n9(R.A[0] - R.A[1])))}. The missing square is the biggest one. Is that long enough?` : `End to end they make ${cmA(n9(R.A[2] + R.A[mv]))}. That is more than the ${PL()} square, and the missing one is smaller than that.`; };
  const wichQ = (q, R) => askD(`Two of the areas are known. Which square is missing?`, [[R.hy ? "The biggest one" : "One of the two smaller ones", Yes(R.hy ? "it faces the right angle. The other two fill it." : `the biggest square faces the right angle, and that is the ${PL()} one. It is ${cmA(R.S)}.`)], [R.hy ? "One of the two smaller ones" : "The biggest one", R.hy ? "Start at the right angle, and go straight across the triangle. Which square do you meet?" : `The biggest square faces the right angle. Is that the dashed one?`], ["You can’t tell without the sides", "The right angle tells you. Which square does it face?"]]);
  function stAr(add, q, R, set){
    const sweet = q.l === "sweet" || S.set.stp, G0 = o => sd(q, R, Object.assign({ da:dash(R.m), al:alK(R, "?") }, o)), dn = o => sd(q, R, Object.assign({ al:alK(R, R.M) }, o)), o2 = R.hy ? [R.A[0], R.S + 9] : [R.A[1 - R.m], R.M], T2 = R.hy ? { a:Math.sqrt(o2[0]), b:3 * Math.sqrt(1) } : null; void T2;
    add("wh", "Which one is missing?", "Find the right angle first.", { st0:G0(), ask:wichQ(q, R), stV:v => v === "a" ? G0({ hi:only(R.m, 1).map(z => z || 0) }) : G0(), fin:() => G0({ hi:only(R.m, 1).map(z => z || 0) }), w:[LINE(`Known: ${AC(R.kn[0], R.A[R.kn[0]])} and ${AC(R.kn[1], R.A[R.kn[1]])}`), LINE(`Missing: ${R.hy ? "the biggest" : "a smaller one"}`, { gate:"wh" })] });
    if(sweet) addStrip(add, q, R);
    else add("st", "Join, or take away?", "Is the missing one bigger than both, or a part of the biggest?", { dur:900, st0:G0(), ask:askD("Which sum finds the missing area?", [[sumW(R, null, false), Yes(R.hy ? "the two smaller squares fill the biggest one, so join them." : `the ${CN[1 - R.m]()} square is a part of the ${PL()} one. Take it away, and the missing one is left.`)], [sumX(R, false), R.hy ? "That is what is left when one is taken from the other. The missing square is the biggest one." : `That would be bigger than the ${PL()} square, and the ${PL()} one is the biggest.`], ["You need the sides first", "The areas are enough. No sides are needed."]]), stV:v => v === "a" ? stD(q, R) : G0(), fin:() => stD(q, R) });
    add("ar", "How big is it?", R.hy ? "Join the two areas." : "Take one away from the other.", { st0:stD(q, R), ask:askD("How big is the missing square?", [[cmA(R.M), Yes(`${sumW(R)}.`)], [cmA(R.op), R.hy ? "That takes one from the other. The strips went end to end." : `That joins them. The missing square is a part of the ${PL()} one.`], [cmA(n9(R.S / 2) === R.M || n9(R.S / 2) === R.op ? n9(R.M + 10) : R.hy ? n9(R.S - 10 > 0 && R.S - 10 !== R.op ? R.S - 10 : R.S + 10) : n9(R.S / 2)), R.hy || n9(R.S / 2) === R.M ? "Check the sum. Try it again, tens first." : `That is half of ${nS(R.S)}. The two smaller squares aren’t the same size.`]]), stV:v => stD(q, R, v === "a" ? R.M : null), fin:() => stD(q, R, R.M), w:[LINE(`Area = ${sumW(R, AC)}`, { gate:"ar", ans:true })] });
    if(set.oth) add("ck", "Check it", "Look at all three squares.", { dur:1700, st0:dn(), ask:askD(R.hy ? `Take the ${BL()} square away from the ${PL()} one. What should be left?` : `Join the ${BL()} square and the ${OR()} square. What should you get?`, [[R.hy ? cmA(R.A[1]) : cmA(R.S), Yes(R.hy ? `${nS(R.S)} ${MINUS} ${nS(R.A[0])} = ${nS(R.A[1])}, the ${OR()} square.` : `${nS(R.A[0])} + ${nS(R.A[1])} = ${nS(R.S)}, the ${PL()} square.`)], [R.hy ? cmA(n9(R.S + R.A[0])) : cmA(n9(R.S + R.M)), R.hy ? "That adds it on. Take it away." : `The ${PL()} square is what they make. Don’t add it in.`], [cmA(R.hy ? R.A[0] : R.A[0]), R.hy ? "That is the one you took away." : `That is only the ${BL()} one.`]]), w:[chkL(H(R.hy ? `${nS(R.S)} - ${nS(R.A[0])} = ${nS(R.A[1])}` : `${nS(R.A[0])} + ${nS(R.A[1])} = ${nS(R.S)}`), { gate:"ck" })] });
    if(set.what){
      const h = hsh(qSig(q)), Z = R.hy ? [[12, 40], [15, 26], [30, 51], [24, 60]][h % 4] : [[12, 15], [30, 9], [24, 17], [13, 22]][h % 4], A2 = R.hy ? [Z[0], Z[1] - Z[0]] : Z, R2 = derive({ A:A2, miss:R.hy ? 1 : 2, r:[65, -30, 200][h % 3], fl:h % 2 === 0 }), G2 = v => sd(q, R2, { da:v == null ? dash(R2.m) : null, al:alK(R2, v == null ? "?" : v), cell:false });
      add("ot", "Another triangle", "Join, or take away?", { st0:G2(), ask:askD(`On this one, how big is the ${NMS(R2)} square?`, [[cmA(R2.M), Yes(R2.hy ? `it is the biggest this time, so join them: ${nS(A2[0])} + ${nS(A2[1])}.` : `the ${PL()} one is the biggest this time, so take away: ${nS(R2.S)} ${MINUS} ${nS(A2[0])}.`)], [cmA(R2.op), R2.hy ? "That takes one from the other. Which square faces the right angle?" : `That is bigger than the ${PL()} square. Which square faces the right angle?`], [cmA(n9(R2.S / 2) === R2.M ? n9(R2.M + 4) : n9(R2.S / 2)), n9(R2.S / 2) === R2.M ? "Check the sum again." : `That is half of ${nS(R2.S)}. The two smaller squares aren’t the same size.`]]), stV:v => G2(v === "a" ? R2.M : null), fin:() => G2(R2.M) });
    }
  }
  function stLn(add, q, R, set){
    const L = q.L, V = [L[1], L[0], L[2]], nm = [side2(V[0], V[1]), side2(V[0], V[2]), side2(V[1], V[2])], P = o => picOr(() => sd(q, R, Object.assign({ cell:false, vt:V, da:dash(R.m), al:alK(R, "?") }, o))), D = o => picOr(() => sd(q, R, Object.assign({ cell:false, vt:V, al:alK(R, R.M) }, o))), kn = R.kn;
    add("bg", "The biggest square", "Sketch the triangle. Mark the right angle.", { st0:P(), ask:askPic(`The right angle is at ${L[1]}. Which side has the biggest square?`, [[nm[2], Yes(`it is opposite ${L[1]}, so it faces the right angle. It is the hypotenuse.`)], [nm[0], `${nm[0]} starts at ${L[1]}, so it is an arm of the right angle.`], [nm[1], `${nm[1]} starts at ${L[1]}, so it is an arm of the right angle.`]]), w:[LINE(`Right angle at ${L[1]}. Biggest square: on ${nm[2]}`, { gate:"bg" })] });
    add("st", "Join, or take away?", `Is ${nm[R.m]} the hypotenuse?`, { st0:P(), ask:askPic(`Which sum finds the square on ${nm[R.m]}?`, [[sumW(R, null, false), Yes(R.hy ? `the squares on ${nm[0]} and ${nm[1]} fill the one on ${nm[2]}.` : `the square on ${nm[1 - R.m]} is a part of the biggest one. Take it away.`)], [sumX(R, false), R.hy ? `The square on ${nm[2]} is the biggest of the three.` : `That is bigger than the square on ${nm[2]}, which is the biggest of the three.`], ["You need the sides first", "The areas are enough. No sides are needed."]]) });
    add("ar", "How big is it?", "Write the units.", { st0:P(), ask:askPic(`How big is the square on ${nm[R.m]}?`, [[cmA(R.M), Yes(`${sumW(R)}.`)], [cmA(R.op), R.hy ? "That takes one from the other." : "That joins them. It is bigger than the biggest square."], [cmL(R.M), "The number is right, but a square has an area. Which unit does an area need?"]]), stV:v => v === "a" ? D()() : P()(), fin:D(), w:[LINE(`Square on ${nm[R.m]} = ${sumW(R)}`, { gate:"ar", ans:true })] });
    if(set.what){ const lo = flr(R.M), sq = isRt(R.M); add("sd", "Its side", "What do you ask, when you know the area?", { st0:D(), ask:askPic(`So how long is ${nm[R.m]}?`, sq ? [[rCm(R.M), Yes(`${rN(R.M)} × ${rN(R.M)} = ${nS(R.M)}.`)], [cmL(n9(R.M / 2)), "That is half of the area."], [cmL(n9(R.M / 4)), "That works for the distance all the way round, not for the area."]] : [[rCm(R.M), Yes(`that is exact. It is between ${lo} cm and ${lo + 1} cm, because ${lo * lo} is less than ${nS(R.M)}, and ${(lo + 1) * (lo + 1)} is more.`)], [cmL(n9(R.M / 2)), `That is half of ${nS(R.M)}. Try it: ${nS(n9(R.M / 2))} × ${nS(n9(R.M / 2))} is far too big.`], [cmL(R.M), `The ${nS(R.M)} is an area. Which length, times itself, makes ${nS(R.M)}?`]]), w:[LINE(`${nm[R.m]} = ${rCm(R.M)}`, { gate:"sd" })] }); } void kn;
  }
  function stPt(add, q, R, set){
    const { S:S1, one, x, y, n, d } = R, iso = q.t === "iso", rat_ = q.t === "rat", bt = o => Object.assign({ m:"bt", S:S1, L:R.L, d }, o), al = (a, b) => [a == null ? "?" : cmA(a), b == null ? "?" : cmA(b), cmA(S1)], P = o => picOr(() => bt(Object.assign({ al:al() }, o))), nw = ["", "", "two", "three", "four", "five"][q.n] || q.n;
    const T0 = iso ? `The ${BL()} and ${OR()} squares are the same size.` : rat_ ? `The ${OR()} square is ${nw} times as big as the ${BL()} one.` : `The ${OR()} square is ${cmA(q.n)} bigger than the ${BL()} one.`;
    add("sh", "Share it out", "The two smaller squares fill the biggest one.", { st0:P(), ask:askPic(iso ? `The ${PL()} square is ${cmA(S1)}, and the other two are the same size. How do you find them?` : rat_ ? `The ${OR()} square is ${nw} times as big as the ${BL()} one. How many ${BL()} squares would fill the ${PL()} one?` : `The ${OR()} square is ${cmA(q.n)} bigger than the ${BL()} one. What could you do first?`, iso ? [["Cut the area in half", Yes("two equal squares fill the biggest one, so each of them is half of it.")], ["Halve the side of the purple square", `Half the side makes a square only a quarter as big. The ${PL()} square’s <b>area</b> is shared.`], ["You need one more number", "The two are equal, and together they fill the biggest. That is enough."]] : rat_ ? [[String(n), Yes(`1 for the ${BL()} square itself, and ${q.n} more to make the ${OR()} one.`)], [String(q.n), `That fills only the ${OR()} square. The ${BL()} one goes in as well.`], [String(sq2(q.n)), `The areas are compared here, not the sides. There is nothing to square.`]] : [[`Take away ${cmA(q.n)}, and halve what is left`, Yes(`without the extra ${cmA(q.n)}, the two squares are the same size.`)], [`Halve ${cmA(S1)}, and add ${cmA(q.n)}`, `Try it: ${nS(S1 / 2)} and ${nS(S1 / 2 + q.n)} make more than ${nS(S1)}.`], ["You need one more number", "The total and the difference are enough."]]), stV:v => P(v === "a" ? { cut:1 } : {})(), fin:P({ cut:1 }), w:[LINE(`Together: ${AC(2, S1)}`), LINE(iso ? "Two equal parts" : rat_ ? `${n} equal parts` : `${nS(S1)} ${MINUS} ${nS(q.n)} = ${nS(S1 - q.n)}, in two equal parts`, { gate:"sh" })] });
    add("ar", "How big are they?", "Check that they fill it.", { st0:P({ cut:1 }), ask:askPic(iso ? "How big is each of the smaller squares?" : `How big are the ${BL()} and ${OR()} squares?`, iso ? [[cmA(one), Yes(`half of ${S1}. And ${nS(one)} + ${nS(one)} = ${S1}.`)], [cmA(n9(S1 / 4)), "That is a quarter. Two of those only fill half of it."], [cmA(S1), "One square the size of the biggest leaves no room for the other."]] : rat_ ? [[`${nS(x)} cm² and ${nS(y)} cm²`, Yes(`${S1} ÷ ${n} = ${nS(one)}, and ${q.n} × ${nS(one)} = ${nS(y)}.`)], [`${nS(n9(S1 / q.n))} cm² and ${nS(S1)} cm²`, `Then the ${OR()} square alone fills the ${PL()} one. How many equal parts are there?`], [`${nS(n9(S1 / 2))} cm² each`, `Then they would be the same size.`]] : [[`${nS(x)} cm² and ${nS(y)} cm²`, Yes(`${nS(S1 - d)} ÷ 2 = ${nS(x)}, and ${nS(x)} + ${d} = ${nS(y)}.`)], [`${nS(n9(S1 / 2 - d))} cm² and ${nS(n9(S1 / 2 + d))} cm²`, `They do make ${S1}, but one is ${2 * d} cm² bigger than the other.`], [`${nS(n9(S1 / 2))} cm² and ${nS(n9(S1 / 2 + d))} cm²`, `Together they make more than ${S1}.`]]), stV:v => P(v === "a" ? { cut:1, al:al(x, y), one:cmA(one) } : { cut:1 })(), fin:P({ cut:1, al:al(x, y), one:cmA(one) }), w:[LINE(iso ? `Each one: ${H(`${S1} ÷ 2 = ${nS(one)}`)} cm²` : rat_ ? `${cap("blue")}: ${H(`${S1} ÷ ${n} = ${nS(one)}`)} cm²` : `${cap("blue")}: ${H(`${nS(S1 - d)} ÷ 2 = ${nS(x)}`)} cm²`, { gate:"ar", ans:true })].concat(iso ? [] : [LINE(`${cap("orange")}: ${cmA(y)}`, { gate:"ar", ans:true })]) });
    add("sd", "Their sides", "From each area, back to its side.", { st0:P({ cut:1, al:al(x, y), one:cmA(one) }), ask:askPic(iso ? "How long is each of the shorter sides?" : `How long are the two shorter sides?`, iso ? [[rCm(one), Yes(isRt(one) ? `${rN(one)} × ${rN(one)} = ${nS(one)}.` : `exactly. It is between ${flr(one)} cm and ${flr(one) + 1} cm.`)], [cmL(n9(one / 2)), "That is half of its area."], [H(`${rN(S1)} ÷ 2 cm`), isRt(S1) ? `That halves the hypotenuse: ${nS(n9(Math.sqrt(S1) / 2))} cm and ${nS(n9(Math.sqrt(S1) / 2))} cm would only just reach, and lie flat.` : "That halves the hypotenuse. Two sides that long would only just reach, and lie flat."]] : [[`${rCm(x)} and ${rCm(y)}`, Yes("each side times itself makes its area.")], [`${cmL(n9(x / 2))} and ${cmL(n9(y / 2))}`, "Those are half of each area."], [`${cmL(x)} and ${cmL(y)}`, "Those are the areas. How long is a side?"]]), stV:v => v === "a" ? picOr(() => sd(q, R, { cell:false, sl:[sL(x), sL(y), null], al:ara(x, y, S1) }))() : P({ cut:1, al:al(x, y), one:cmA(one) })(), fin:picOr(() => sd(q, R, { cell:false, sl:[sL(x), sL(y), null], al:ara(x, y, S1) })), w:[LINE(iso ? `Each side: ${rCm(one)}` : `Sides: ${rCm(x)} and ${rCm(y)}`, { gate:"sd" })] });
    if(set.what) add("tw", rat_ ? "How many times as long?" : "Areas and sides", "Compare the sides now.", { ask:askD(rat_ ? `The ${OR()} square is ${nw} times as big. Is its side ${nw} times as long?` : iso ? `The ${PL()} square is twice as big as the ${BL()} one. Is its side twice as long?` : `The ${OR()} square is ${cmA(q.n)} bigger. Is its side ${cmL(q.n)} longer?`, [["No, it is less than that", Yes(rat_ && q.n === 4 ? "it is only 2 times as long, because 2 × 2 = 4." : iso ? "a square with sides twice as long is 4 times as big." : rat_ ? `sides ${nw} times as long would make a square ${sq2(q.n)} times as big.` : `the sides are about ${nS(rd1(Math.sqrt(x)))} cm and ${nS(rd1(Math.sqrt(y)))} cm.`)], ["Yes, the same", rat_ ? `Try sides of 1 cm and ${q.n} cm. Their squares are 1 cm² and ${sq2(q.n)} cm².` : iso ? "Try sides of 1 cm and 2 cm. Their squares are 1 cm² and 4 cm²." : `Work out both sides, and compare them.`], ["No, it is more than that", rat_ || iso ? "Try sides of 1 cm and 2 cm. How do their squares compare?" : "Work out both sides, and compare them."]]) });
  }
  /* ---------------- 2: side to side ---------------- */
  const sName = (R, i) => ["one shorter side", "the other shorter side", "the hypotenuse"][i], dblT = (R, f) => R.kn.map(i => cmA(n9(f * R.s[i]))).join(" and "), knA = (R, F) => R.kn.map(i => (F || AJ)(i, R.A[i])).join(" and "), rootKn = R => R.kn.some(i => !isRt(R.A[i]));
  /* what the third side has to be between: only then can there be a triangle */
  const senseQ = (R, X) => { const [p, r] = R.kn.map(i => R.s[i]), c = R.hy ? [Math.max(p, r), p + r] : [R.s[2] - R.s[1 - R.m], R.s[2]], bg = nS(n9(Math.max(p, r))), sm = nS(n9(R.sm)); void c; return askD(R.hy ? `The hypotenuse came out as ${X}. How do you know that this is about right, without working it out again?` : `The missing side came out as ${X}. How do you know that this is about right, without working it out again?`, R.hy ? [[`It is longer than ${bg} cm, and shorter than ${nS(n9(p))} + ${nS(n9(r))}`, Yes(`the hypotenuse is the longest side, and it is shorter than ${sm} cm, the way round by the corner.`)], [`It is the same as ${nS(n9(p))} + ${nS(n9(r))}`, `${nS(n9(p))} + ${nS(n9(r))} = ${sm}. A side that long would make the triangle flat.`], [`It is shorter than ${bg} cm`, "The hypotenuse is the longest side."]] : [[`It is shorter than ${nS(n9(R.s[2]))} cm, the hypotenuse`, Yes(`the hypotenuse is the longest side. And with the ${nS(n9(R.s[1 - R.m]))} cm side, it is more than long enough to reach.`)], [`It is longer than ${nS(n9(R.s[2]))} cm`, "The hypotenuse is the longest side. This one is a shorter side."], [`It is ${nS(n9(R.s[2]))} ${MINUS} ${nS(n9(R.s[1 - R.m]))}`, `That is ${sm} cm. The two shorter sides would only just reach, and lie flat.`]]); };
  function stSd(add, q, R, set){
    const drag = q.l === "sweet" || S.set.stp, whole = isRt(R.M), X = rCm(R.M), Q = "?", noS = o => sd(q, R, Object.assign({ sq:[0, 0, 0], W:wT(R.T), gw:true, sl:slK(R, Q) }, o)), G0 = o => sd(q, R, Object.assign({ gw:true, sl:slK(R, Q), da:dash(R.m), al:alK(R, Q) }, o)), dn = o => sd(q, R, Object.assign({ sl:slK(R, Q), al:alK(R, R.M) }, o)), fin = o => sd(q, R, Object.assign({ sl:slK(R, sL(R.M)), al:alK(R, R.M) }, o)), ks = R.kn.map(i => cmL(n9(R.s[i]))).join(" and "), lo = flr(R.M);
    add("wh", "Which side is missing?", "Find the right angle first.", { st0:noS(), ask:askD(`You know two sides: ${ks}. Which side is missing?`, [[R.hy ? "The hypotenuse. Its square is the biggest" : "A shorter side. Its square is a part of the biggest", Yes(R.hy ? "it faces the right angle, so the other two squares fill its square." : `the hypotenuse is ${cmL(n9(R.s[2]))}. The missing side is an arm of the right angle.`)], [R.hy ? "A shorter side. Its square is a part of the biggest" : "The hypotenuse. Its square is the biggest", R.hy ? "Does it touch the right angle, or face it?" : "The hypotenuse faces the right angle. Does this side face it, or touch it?"], ["You can’t tell until you measure it", "The right angle tells you. The side that faces it is the hypotenuse."]]), stV:v => v === "a" ? noS({ hi:only(R.m, 1).map(z => z || 0) }) : noS(), fin:() => noS({ hi:only(R.m, 1).map(z => z || 0) }), w:[LINE(`Sides: ${ks}`), LINE(`Missing: ${R.hy ? "the hypotenuse" : "a shorter side"}`, { gate:"wh" })] });
    add("sq", "Make the squares", "Every side makes a square.", { st0:noS({ hi:only(R.m, 1).map(z => z || 0) }), ask:askD(`Make a square on each side you know. How big are they?`, [[knA(R), Yes(R.kn.map(i => H(`${nS(n9(R.s[i]))}^2 = ${nS(R.A[i])}`)).join(" and ") + ".")], [dblT(R, 2), `Those are the sides doubled. ${H(`${nS(n9(R.s[R.kn[0]]))}^2`)} is ${nS(n9(R.s[R.kn[0]]))} × ${nS(n9(R.s[R.kn[0]]))}.`], [dblT(R, 4), "Those are the distances round the outside. How many square centimetres are inside?"]]), stV:v => v === "a" ? G0() : noS({ hi:only(R.m, 1).map(z => z || 0) }), fin:() => G0(), w:[LINE(`Squares: ${knA(R, AC)}`, { gate:"sq" })] });
    if(drag) addStrip(add, q, R);
    const lenS = R.hy ? `${ks.replace(" and ", " + ")} = ${cmL(n9(R.sm))}` : `${cmL(n9(R.s[2]))} ${MINUS} ${cmL(n9(R.s[1 - R.m]))} = ${cmL(n9(R.sm))}`;
    add("ar", "Write it in full", R.hy ? "Join two areas." : "Take one area away.", { dur:drag ? 900 : 1100, st0:drag ? stD(q, R) : G0(), ask:askD("Which line finds the area of the missing square?", [[sumW(R), Yes(R.hy ? "the two smaller squares fill the biggest one." : `the missing square is what is left of the ${PL()} one.`)], [sumX(R), R.hy ? "That is what is left when one is taken from the other. The missing square is the biggest." : `That is bigger than the ${PL()} square. The missing one is a part of it.`], [`<span class="eqn">${lenS}</span>`, "Those are lengths. Lengths don’t fill a square. Join or take away the <b>areas</b>."]]), stV:v => stD(q, R, v === "a" ? R.M : null), fin:() => stD(q, R, R.M), w:[LINE(`Area = ${sumW(R, AC)}`, { gate:"ar" })] });
    add("sd", "Back to its side", "The area is known. The side isn’t, yet.", { dur:1900, st0:dn(), ask:askD(`The missing square is ${cmA(R.M)}. How long is its side?`, whole ? [[X, Yes(`${rN(R.M)} × ${rN(R.M)} = ${nS(R.M)}. The square root of ${nS(R.M)} is ${rN(R.M)}.`)], [cmL(n9(R.M / 2)), `That is half of ${nS(R.M)}. Which length, times itself, makes ${nS(R.M)}?`], [cmL(n9(R.M / 4)), "That works for the distance round the outside, not for the area."], [cmL(R.M), `The ${nS(R.M)} is an area. Which length, times itself, makes ${nS(R.M)}?`]] : [[X, Yes(`the side of a square with an area of ${nS(R.M)} cm². It isn’t a whole number, so leave it as a root: that is exact.`)], [cmL(n9(R.M / 2)), `That is half of ${nS(R.M)}. Try it: ${nS(n9(R.M / 2))} × ${nS(n9(R.M / 2))}<wbr> = ${nS(sq2(n9(R.M / 2)))}.`], [cmL(R.M), `The ${nS(R.M)} is an area. Which length, times itself, makes ${nS(R.M)}?`]]), stV:v => v === "a" ? fin() : dn(), fin:() => fin(), w:[LINE(whole ? `Side = ${H(`√{${nS(R.M)}} cm`)} = ${X}` : `Side = ${X}`, { gate:"sd", ans:true })] });
    if(!whole) add("bt", "About how long?", "Which squares is it between?", { st0:fin(), ask:askD(`Between which two whole numbers is ${H(rN(R.M))}?`, [[`${lo} and ${lo + 1}`, Yes(`${H(`${lo}^2 = ${lo * lo}`)} and ${H(`${lo + 1}^2 = ${(lo + 1) * (lo + 1)}`)}, and ${nS(R.M)} is between them.`)], [`${lo + 1} and ${lo + 2}`, `${H(`${lo + 1}^2 = ${(lo + 1) * (lo + 1)}`)}. That is already more than ${nS(R.M)}.`], lo > 1 ? [`${lo - 1} and ${lo}`, `${H(`${lo}^2 = ${lo * lo}`)}. That is still less than ${nS(R.M)}.`] : [`${n9(R.M / 2 - .5)} and ${n9(R.M / 2 + .5)}`, "Those are close to half of it. Square them, and compare."]]), w:[LINE(`Between ${lo} cm and ${lo + 1} cm`, { gate:"bt" })] });
    if(set.oth) add("ok", "Does it make sense?", "Look at the whole triangle.", { st0:fin(), ask:senseQ(R, whole ? X : `${X}, about ${rd1(R.x)} cm`) });
  }
  function stEq(add, q, R, set){
    const v = q.v, V = it(v), V2 = it2(v), sh = picOn(), al2 = R.A.map((a, i) => i === R.m ? `~${v}~^{2}` : cmA(a)), G0 = o => sd(q, R, Object.assign(sh ? { sl:slK(R, `~${v}~`), al:al2, da:dash(R.m) } : { sq:[0, 0, 0], W:wT(R.T), gw:true, sl:slK(R, `~${v}~`) }, { cell:cellOn(q) }, o)), Gs = o => sd(q, R, Object.assign({ gw:true, sl:slK(R, `~${v}~`), al:al2, da:dash(R.m) }, o)), Gd = o => sd(q, R, Object.assign({ sl:slK(R, `~${v}~`), al:alK(R, R.M) }, o)), Gf = o => sd(q, R, Object.assign({ sl:slK(R, sL(R.M)), al:alK(R, R.M) }, o)), N = i => isRt(R.A[i]) ? nS(n9(R.s[i])) : null, [i, j] = R.hy ? [0, 1] : [2, 1 - R.m], a = N(i), b = N(j), d1 = rd1(R.x), K = R.hy ? [...keysOf(a), "sq", "add", ...keysOf(b), "sq", "eq"] : [...keysOf(a), "sq", "sub", ...keysOf(b), "sq", "eq"], ex = lcd(R.x);
    add("e1", "Write the equation", "The biggest square is as big as the other two together.", { st0:G0(), ask:askD(`The missing side is ${V} cm. Which equation says what the three squares do?`, R.hy ? [[H(`${V}^2 = ${a}^2 + ${b}^2`), Yes(`${V} is the hypotenuse, so ${V2} is the biggest square, and the other two fill it.`)], [H(`${b}^2 = ${a}^2 + ${V}^2`), `That says the square on the ${b} cm side is the biggest. Which side faces the right angle?`], [H(`${V} = ${a} + ${b}`), "Those are lengths. The areas add up, not the sides."]] : [[H(`${a}^2 = ${V}^2 + ${b}^2`), Yes(`the hypotenuse is ${a} cm, so ${H(`${a}^2`)} is the biggest square, and the other two fill it.`)], [H(`${V}^2 = ${a}^2 + ${b}^2`), `That says the square on ${V} is the biggest. Which side faces the right angle?`], [H(`${a} = ${V} + ${b}`), "Those are lengths. The areas add up, not the sides."]]), stV:v2 => v2 === "a" ? Gs() : G0(), fin:() => Gs(), w:[LINE(H(R.hy ? `${V}^2 = ${a}^2 + ${b}^2` : `${a}^2 = ${V}^2 + ${b}^2`), { gate:"e1" })] });
    const q1 = nS(R.A[i]), q2 = nS(R.A[j]), D1 = nS(n9(2 * R.s[i])), D2 = nS(n9(2 * R.s[j]));
    add("e2", "Square the numbers", "Each number becomes an area.", { st0:Gs(), ask:askD("What comes next?", R.hy ? [[H(`${V}^2 = ${q1} + ${q2}`), Yes(`${a} × ${a} = ${q1} and ${b} × ${b} = ${q2}.`)], [H(`${V}^2 = ${D1} + ${D2}`), `Those are doubled. ${H(`${a}^2`)} means ${a} × ${a}.`], [H(`${V}^2 = ${nS(n9(R.sm))}^2`), `Square each one first. A square with sides of ${nS(n9(R.sm))} is much too big.`]] : [[H(`${q1} = ${V}^2 + ${q2}`), Yes(`${a} × ${a} = ${q1} and ${b} × ${b} = ${q2}.`)], [H(`${D1} = ${V}^2 + ${D2}`), `Those are doubled. ${H(`${a}^2`)} means ${a} × ${a}.`], [H(`${q1} = ${V} + ${q2}`), `${V2} is still the area of a square. Keep the small 2.`]]), w:[LINE(H(R.hy ? `${V}^2 = ${q1} + ${q2}` : `${q1} = ${V}^2 + ${q2}`), { gate:"e2" })] });
    add("e3", `Find ${V2}`, R.hy ? "Join the areas." : `What is left when ${q2} is taken away?`, { st0:Gs(), ask:askD(R.hy ? `So what is ${V2}?` : `Get ${V2} on its own. What is it?`, [[H(`${V}^2 = ${nS(R.M)}`), Yes(R.hy ? `${q1} + ${q2}. The square on ${V} has an area of ${nS(R.M)} cm².` : `take ${q2} from both sides: ${q1} ${MINUS} ${q2}. The square on ${V} has an area of ${nS(R.M)} cm².`)], [H(`${V}^2 = ${nS(R.op)}`), R.hy ? "That takes one from the other. The equation says plus." : `That adds ${q2}. It is on the same side as ${V2}, so take it away from both sides.`], [H(`${V} = ${nS(R.M)}`), `${nS(R.M)} is the area. ${V} is only the side of that square.`]]), stV:v2 => v2 === "a" ? Gd() : Gs(), fin:() => Gd(), w:[LINE(H(R.hy ? `${V}^2 = ${nS(R.M)}` : `${V}^2 = ${q1} - ${q2} = ${nS(R.M)}`), { gate:"e3" })] });
    add("e4", `Find ${V}`, "From the area, back to its side.", { st0:Gd(), ask:askD(`${H(`${V}^2 = ${nS(R.M)}`)}. What is ${V}, exactly?`, [[H(`${V} = ${rN(R.M)}`), Yes(`the side of a square with an area of ${nS(R.M)}. A length can’t be negative, so there is only one answer.`)], [H(`${V} = ${nS(n9(R.M / 2))}`), `That halves it. ${nS(n9(R.M / 2))} × ${nS(n9(R.M / 2))} isn’t ${nS(R.M)}.`], isRt(R.M) ? [H(`${V} = ${nS(R.M)}`), `That is still ${V2}.`] : [H(`${V} = ${d1}`), `${d1} × ${d1} = ${nS(sq2(d1))}, not ${nS(R.M)}. It is close, but it isn’t exact.`]]), stV:v2 => v2 === "a" ? Gf() : Gd(), fin:() => Gf(), w:[LINE(H(`${V} = ${rN(R.M)}`), { gate:"e4", ans:true })] });
    if(!isRt(R.M)) add("e5", "As a decimal", "The MMT-100AU can do both parts.", { st0:Gf(), ask:askD(`${keyRow(K, nS(R.M))}${keyRow(["sqrt", "ansk", "eq", "sd"], ex)}What is ${V} to 1 decimal place?`, [[`${d1.toFixed(1)} cm`, Yes(`the first line is the area, ${nS(R.M)} cm². The second line is its side.`)], [`${(R.x < d1 ? d1 - .1 : d1 + .1).toFixed(1)} cm`, "Look at the second decimal place. Does it round up, or stay?"], [cmL(nS(R.M)), "That is the area, from the first line."]]), w:[LINE(`${V} ≈ ${d1.toFixed(1)}. The side is about ${d1.toFixed(1)} cm`, { gate:"e5" })] });
    if(set.what) add("mn", "Which part of the picture?", "Point to it.", { st0:Gf(), ask:askD(`In ${H(R.hy ? `${V}^2 = ${q1} + ${q2}` : `${q1} = ${V}^2 + ${q2}`)}, what is the ${q2}?`, [[`The area of the ${CN[j]()} square`, Yes(`${cmA(R.A[j])}. Every number in that line is an area.`)], [`The length of the ${CN[j]()} side`, `That side is ${b} cm. Its square is ${q2} cm².`], ["The distance round the triangle", "Look for a square with sides of " + b + " cm."]]) });
    if(set.oth) add("ok", "Does it make sense?", "Look at the whole triangle.", { st0:Gf(), ask:senseQ(R, isRt(R.M) ? rCm(R.M) : `about ${d1} cm`) });
  }
  function stTs(add, q, R, set){
    const { h, S:S1, x } = R, X = rCm(x), P = o => picOr(() => sd(q, R, Object.assign({ cell:false, al:["?", "?", cmA(S1)], sl:["~x~", "~x~", cmL(h)], da:[1, 1, 0] }, o))), D = o => P(Object.assign({ al:ara(x, x, S1), da:null }, o));
    add("eq", "Write what you know", "Sketch the triangle and its squares.", { st0:P({ al:null }), ask:askPic(`A right‑angled triangle has two equal sides, and its hypotenuse is ${h} cm. Call each equal side ${it("x")} cm. Which equation fits?`, [[H(`${it("x")}^2 + ${it("x")}^2 = ${h}^2`), Yes(`two equal squares fill the ${PL()} one.`)], [H(`${it("x")} + ${it("x")} = ${h}`), `Then the two sides would lie flat along the hypotenuse. The areas add up, not the sides.`], [H(`${it("x")}^2 = ${h}^2 + ${h}^2`), `That makes the square on ${it("x")} the biggest. Which side is the hypotenuse?`]]), stV:v => v === "a" ? P()() : P({ al:null })(), fin:P(), w:[LINE(H(`${it("x")}^2 + ${it("x")}^2 = ${S1}`), { gate:"eq" })] });
    add("hv", "Share the area", "Two equal squares, one total.", { st0:P(), ask:askPic(`The two equal squares fill ${cmA(S1)}. How big is each one?`, [[cmA(x), Yes(`half of ${S1}.`)], [cmA(n9(S1 / 4)), `That is the square on half of the hypotenuse. Two of them fill only half of ${S1} cm².`], [cmA(n9(2 * S1)), "Each one is a part of the biggest square."]]), stV:v => v === "a" ? D()() : P()(), fin:D(), w:[LINE(H(`2${it("x")}^2 = ${S1}`), { gate:"hv" }), LINE(H(`${it("x")}^2 = ${nS(x)}`), { gate:"hv" })] });
    add("sd", "Back to its side", "Exactly.", { st0:D(), ask:askPic("So how long is each of the equal sides?", [[X, Yes(`about ${rd1(Math.sqrt(x))} cm.`)], [cmL(n9(h / 2)), `Two sides of ${nS(n9(h / 2))} cm would only just reach along the ${h} cm side.`], [cmL(n9(x / 2)), `That is half of ${nS(x)}. Which length, times itself, makes ${nS(x)}?`]]), stV:v => D(v === "a" ? { sl:[sL(x), sL(x), cmL(h)] } : {})(), fin:D({ sl:[sL(x), sL(x), cmL(h)] }), w:[LINE(H(`${it("x")} = ${rN(x)}`) + `, about ${rd1(Math.sqrt(x))}`, { gate:"sd", ans:true })] });
    if(set.oth) add("ck", "Check it", "Put the two squares together again.", { st0:D({ sl:[sL(x), sL(x), cmL(h)] }), ask:askPic("Which line checks it?", [[`<span class="eqn">${H(`(√{${nS(x)}})^2 + (√{${nS(x)}})^2`)}<wbr> = ${nS(x)} + ${nS(x)}<wbr> = ${S1}</span>`, Yes(`and ${H(`${h}^2 = ${S1}`)}.`)], [`<span class="eqn">${H(`√{${nS(x)}} + √{${nS(x)}}`)} = ${H(`√{${S1}}`)}</span>`, `${rd1(Math.sqrt(x))} + ${rd1(Math.sqrt(x))} is about ${rd1(2 * Math.sqrt(x))}, not ${h}. Roots don’t join like that.`], [H(`${nS(x)} + ${nS(x)} = ${h}`), `${nS(x)} + ${nS(x)} = ${S1}, and that is an area.`]]) });
    if(set.what) add("db", "Twice as big", "What if the hypotenuse were twice as long?", { ask:askD(`The hypotenuse grows from ${h} cm to ${2 * h} cm, and the other two stay equal. What happens to them?`, [["They are twice as long", Yes(`each square is 4 times as big, ${nS(4 * x)} cm², and ${H(`√{${nS(4 * x)}}`)} is 2 × ${H(rN(x))}.`)], ["They are 4 times as long", "The areas are 4 times as big. What does that do to a side?"], ["You can’t tell", `Try it: ${H(`${2 * h}^2 = ${4 * S1}`)}, and half of that is ${nS(2 * S1)}.`]]) });
  }
  function stDb(add, q, R, set){
    const { O, x, S:S1 } = R, B = o => Object.assign({ m:"bt", S:S1, L:[1, 3], d:0, al:["?", cmA(O), "?"] }, o), P = o => picOr(() => sd(q, R, Object.assign({ cell:false, al:["?", cmA(O), "?"], da:[1, 0, 1], sl:["~x~", cmL(q.b), "2~x~"] }, o))), D = v => picOr(() => B(v)), fn = picOr(() => sd(q, R, { cell:false, al:ara(x, O, S1), sl:[sL(x), cmL(q.b), sL(S1)] })), X = it("x");
    add("fr", "Compare the squares", "One side is twice as long as another.", { st0:P(), ask:askPic(`The hypotenuse is twice as long as the ${BL()} side. How many ${BL()} squares would fill the ${PL()} one?`, [["4", Yes("2 along each side, so 2 × 2.")], ["2", "The side is 2 times as long. Draw a square on each, and count."], ["You need a number", "Try sides of 1 cm and 2 cm. How do their squares compare?"]]), stV:v => v === "a" ? D({ cut:1 })() : P()(), fin:D({ cut:1 }), w:[LINE(`${cap("purple")} = 4 × blue`, { gate:"fr" })] });
    add("th", `The ${q.b} cm side`, "What does the orange square fill?", { st0:D({ cut:1 }), ask:askPic(`One of the four is the ${BL()} square itself. So how many ${BL()} squares make the ${OR()} one?`, [["3", Yes(`4 ${MINUS} 1. And the ${OR()} square is ${q.b} × ${q.b} = ${O} cm².`)], ["2", "4 altogether, and 1 is blue. How many are left?"], ["4", `Then the ${OR()} square alone would fill the ${PL()} one.`]]), w:[LINE(`3 × blue = ${cmA(O)}`, { gate:"th" })] });
    add("ar", "One of them", `Share ${O} into 3.`, { st0:D({ cut:1 }), ask:askPic(`So how big are the ${BL()} square and the ${PL()} square?`, [[`${nS(x)} cm² and ${nS(S1)} cm²`, Yes(`${O} ÷ 3 = ${nS(x)}, and 4 × ${nS(x)} = ${nS(S1)}.`)], [`${nS(n9(O / 4))} cm² and ${O} cm²`, `${O} cm² is only 3 of the 4 parts.`], [`${nS(x)} cm² and ${nS(2 * x)} cm²`, `The ${PL()} square is 4 of them, not 2.`]]), stV:v => D(v === "a" ? { cut:1, al:ara(x, O, S1), one:cmA(x) } : { cut:1 })(), fin:D({ cut:1, al:ara(x, O, S1), one:cmA(x) }), w:[LINE(`${cap("blue")}: ${cmA(x)}. ${cap("purple")}: ${cmA(S1)}`, { gate:"ar" })] });
    add("sd", "Back to the sides", "Exactly.", { st0:D({ cut:1, al:ara(x, O, S1), one:cmA(x) }), ask:askPic(`How long are the ${BL()} side and the hypotenuse?`, [[`${rCm(x)} and ${rCm(S1)}`, Yes(`about ${rd1(Math.sqrt(x))} cm and ${rd1(Math.sqrt(S1))} cm. The hypotenuse is twice as long.`)], [`${cmL(x)} and ${cmL(S1)}`, "Those are the areas. How long is a side of each square?"], [`${cmL(n9(x / 2))} and ${cmL(n9(S1 / 2))}`, "Those are half of each area."]]), stV:v => v === "a" ? fn() : D({ cut:1, al:ara(x, O, S1), one:cmA(x) })(), fin:fn, w:[LINE(`Sides: ${rCm(x)} and ${rCm(S1)}`, { gate:"sd", ans:true })] });
    if(set.oth) add("ck", "With x²", "The same thing, written with a letter.", { st0:fn, ask:askPic(`Call the ${BL()} side ${X}, so the hypotenuse is ${H(`2${X}`)}. Which equation says the same?`, [[H(`4${X}^2 = ${X}^2 + ${O}`), Yes(`take ${it2("x")} from both sides: ${H(`3${X}^2 = ${O}`)}. That is what you did with the squares.`)], [H(`2${X}^2 = ${X}^2 + ${O}`), `The square on ${H(`2${X}`)} is ${H(`2${X} × 2${X}`)}.`], [H(`2${X} = ${X} + ${q.b}`), "The areas add up, not the sides."]]) });
    void set;
  }
  function stSr(add, q, R, set){
    const nmS = i => rCm(R.A[i]), kn = R.kn, G0 = o => picOr(() => sd(q, R, Object.assign({ cell:false, sq:[0, 0, 0], W:wT(R.T), gw:true, sl:slK(R, "?") }, o))), Gs = o => picOr(() => sd(q, R, Object.assign({ cell:false, gw:true, sl:slK(R, "?"), al:alK(R, "?"), da:dash(R.m) }, o))), Gf = o => picOr(() => sd(q, R, Object.assign({ cell:false, sl:slK(R, sL(R.M)), al:alK(R, R.M) }, o))), rt = kn.filter(i => !isRt(R.A[i])), z = rt[0];
    add("sq", "Squares first", "A root is the side of a square. How big is that square?", { st0:G0(), ask:askPic(`A right‑angled triangle has ${R.hy ? `shorter sides of ${nmS(0)} and ${nmS(1)}` : `a hypotenuse of ${nmS(2)} and a shorter side of ${nmS(1 - R.m)}`}. How big is the square on the ${nmS(z)} side?`, [[cmA(R.A[z]), Yes(`${H(`√{${nS(R.A[z])}}`)} is the side of a square with an area of ${nS(R.A[z])}. You don’t need a calculator.`)], [cmA(sq2(R.A[z])), `That squares ${nS(R.A[z])}. The side is ${H(`√{${nS(R.A[z])}}`)}, so ${nS(R.A[z])} is the area already.`], [cmA(n9(2 * R.A[z])), "That doubles it."]]), stV:v => v === "a" ? Gs()() : G0()(), fin:Gs(), w:[LINE(`Squares: ${knA(R, AC)}`, { gate:"sq" })] });
    add("ar", "The missing square", R.hy ? "Is it the biggest?" : "Is it a part of the biggest?", { st0:Gs(), ask:askPic("How big is the missing square?", [[cmA(R.M), Yes(`${sumW(R)}.`)], [cmA(R.op), R.hy ? "That takes one from the other." : "That is bigger than the biggest square."], [cmA(isRt(R.M) ? n9(R.M + 3) : n9(R.M + 2)), "Work the areas out again. One of them is a root squared."]]), stV:v => v === "a" ? Gs({ al:alK(R, R.M), da:null })() : Gs()(), fin:Gs({ al:alK(R, R.M), da:null }), w:[LINE(`Area = ${sumW(R)}`, { gate:"ar" })] });
    add("sd", "Back to its side", "Exactly.", { st0:Gs({ al:alK(R, R.M), da:null }), ask:askPic("How long is the missing side?", [[rCm(R.M), Yes(isRt(R.M) ? "a whole number, from a side that wasn’t one." : `about ${rd1(R.x)} cm.`)], [cmL(R.M), "That is the area."], [cmL(n9(R.M / 2)), "That is half of the area."]]), stV:v => v === "a" ? Gf()() : Gs({ al:alK(R, R.M), da:null })(), fin:Gf(), w:[LINE(`Side = ${rCm(R.M)}`, { gate:"sd", ans:true })] });
    if(set.what){ const [p, r] = kn.map(i => R.s[i]), jo = R.hy ? p + r : Math.abs(R.s[2] - R.s[1 - R.m]); add("no", "Can you skip the squares?", "Try it with decimals.", { st0:Gf(), ask:askPic(`Is ${H(`${rN(R.M)} = ${R.hy ? `${rN(R.A[0])} + ${rN(R.A[1])}` : `${rN(R.A[2])} - ${rN(R.A[1 - R.m])}`}`)}?`, [["No", Yes(`the right side is about ${rd1(jo)}, and the left side is ${isRt(R.M) ? rN(R.M) : `about ${rd1(R.x)}`}. The areas join, and the sides don’t.`)], ["Yes", `The right side is about ${rd1(jo)}. Compare it with ${isRt(R.M) ? rN(R.M) : rd1(R.x)}.`], ["Only for whole numbers", "Try 3, 4 and 5. Is 3 + 4 the same as 5?"]]) }); }
  }

  /* ---------------- 3: exact or about? ---------------- */
  const PAPR = "Draw it and measure it on paper first. Then here.";
  /* the triangle on a ruler. For the hypotenuse, blue lies along it; for a shorter side, the missing side does */
  const rl = (q, R, o) => { const hy = R.hy, m = R.m, a = hy ? R.s[0] : R.x, b = hy ? R.s[1] : R.s[1 - m]; return Object.assign({ m:"rl", a, b, miss:m, hi:Math.max(3, Math.ceil(R.x + (hy ? .35 : 1))), val:`√{${nS(R.M)}}`, sl:hy ? [cmL(n9(a)), cmL(n9(b)), "?"] : ["?", cmL(n9(b)), cmL(n9(R.s[2]))] }, o); };
  const rlN = (q, R, h, o) => rl(q, R, Object.assign({ sl:R.hy ? [cmL(n9(R.s[0])), cmL(n9(R.s[1])), h] : [h, cmL(n9(R.s[1 - R.m])), cmL(n9(R.s[2]))] }, o));
  const tenth = x => { const t = Math.floor(x * 10 + 1e-9) / 10; return [n9(t), n9(t + .1)]; }, eq2 = v => `${H(`${nS(v)}^2 = ${nS(sq2(v))}`)}`;
  function stAb(add, q, R, set){
    const x = R.x, M = R.M, lo = flr(M), d1 = rd1(x), u1 = sq2(d1), X = rCm(M), fd = () => fdOf("sw", { t:0 }), dn = o => rlN(q, R, sL(M), Object.assign({ sw:1, xl:null }, o)), un = d1 > x ? "a little too big" : "a little too small", oth = n9(d1 > x ? d1 - .1 : d1 + .1), W = [Math.max(0, n9(d1 - .1)), n9(d1 + .1)];
    add("bt", "Before you measure", PAPR, { st0:rlN(q, R, "?"), ask:askD(`The two squares are ${nS(R.A[0])} cm² and ${nS(R.A[1])} cm², so the square on the hypotenuse is ${cmA(M)}. Between which two whole numbers is the hypotenuse?`, [[`${lo} cm and ${lo + 1} cm`, Yes(`${H(`${lo}^2 = ${lo * lo}`)} and ${H(`${lo + 1}^2 = ${(lo + 1) * (lo + 1)}`)}.`)], [`${lo + 1} cm and ${lo + 2} cm`, `${H(`${lo + 1}^2 = ${(lo + 1) * (lo + 1)}`)}. That is already more than ${M}.`], [`${Math.floor(M / 2)} cm and ${Math.floor(M / 2) + 1} cm`, `Half of ${M} is about there. Which length, times itself, makes ${M}?`]]), stV:v => rlN(q, R, "?", v === "a" ? { zn:[lo, lo + 1] } : {}), fin:() => rlN(q, R, "?", { zn:[lo, lo + 1] }), w:[LINE(`Area = ${nS(R.A[0])} cm² + ${nS(R.A[1])} cm² = ${cmA(M)}`), LINE(`Between ${lo} cm and ${lo + 1} cm`, { gate:"bt" })] });
    add("sw", "Swing it down", "It turns about the zero of the ruler, and stays the same length.", { hands:true, sl:{ id:"sw", k:"sw" }, st0:() => rlN(q, R, "?", { sw:fd().t, hd:true }), ask:handAsk("sw", "Swing the hypotenuse down onto the ruler.", () => `<b>Drag the end of the hypotenuse down onto the ruler.</b>${fd().msg ? MSG(fd().msg) : TIP("It stays the same length all the way.")}<div class="ovBtns bBtn">${chip("swg", 1, "Swing it down")}</div>`, `now you can read its length.`), stV:() => rlN(q, R, "?", { sw:1 }), fin:() => rlN(q, R, "?", { sw:1 }) });
    add("rr", "Read the ruler", "Each small mark is 0.1 cm, or 1 mm.", { st0:rlN(q, R, "?", { sw:1 }), ask:askD("How long is it, to the nearest millimetre?", [[`${d1.toFixed(1)} cm`, Yes(`${Math.round(d1 * 10)} mm.`)], [`${(lo + Math.round((d1 - lo) * 10) / 100).toFixed(2)} cm`, `Each small mark is a tenth of a centimetre, so ${Math.round((d1 - lo) * 10)} marks past ${lo} is ${d1.toFixed(1)}.`], [`${(Math.abs(oth - lo) < .01 || oth > lo + .99 ? n9(d1 + (d1 > lo + .5 ? -.2 : .2)) : oth).toFixed(1)} cm`, `Count the small marks after ${lo}.`]]), stV:v => rlN(q, R, "?", { sw:1, xl:v === "a" ? `about ${d1.toFixed(1)} cm` : null }), fin:() => rlN(q, R, "?", { sw:1, xl:`about ${d1.toFixed(1)} cm` }), w:[LINE(`On the ruler: about ${d1.toFixed(1)} cm`, { gate:"rr" })] });
    add("lk", "Is it exactly that?", "Test it with its square.", { st0:rlN(q, R, "?", { sw:1, xl:`about ${d1.toFixed(1)} cm` }), ask:askD(`${H(`${d1.toFixed(1)} × ${d1.toFixed(1)} = ${nS(u1)}`)}. Is the hypotenuse exactly ${d1.toFixed(1)} cm long?`, [[`No, that square is ${un}`, Yes(`it should be ${M} cm². The end isn’t quite on the mark, but it is too close to see on a ruler.`)], ["Yes, the ruler shows it", `Then its square would be ${nS(u1)} cm², and it is ${M} cm². A ruler can’t show less than about a millimetre.`], [`No, it is exactly ${oth.toFixed(1)} cm`, `${H(`${oth.toFixed(1)} × ${oth.toFixed(1)} = ${nS(sq2(oth))}`)}. That is even further away.`]]), stV:v => v === "a" ? dn({ tri:0, lens:W, mk:[{ x:W[0], lab:cmA(sq2(W[0])) }, { x:d1, lab:cmA(u1) }, { x:W[1], lab:cmA(sq2(W[1])) }] }) : rlN(q, R, "?", { sw:1, xl:`about ${d1.toFixed(1)} cm` }), fin:() => dn({ tri:0, lens:W, mk:[{ x:W[0], lab:cmA(sq2(W[0])) }, { x:d1, lab:cmA(u1) }, { x:W[1], lab:cmA(sq2(W[1])) }] }), w:[LINE(`${H(`${d1.toFixed(1)}^2 = ${nS(u1)}`)}, not ${M}`, { gate:"lk" })] });
    add("ex", "Write it exactly", "Which one has a square of exactly the right size?", { st0:dn(), ask:askD("How do you write the exact length?", [[X, Yes(`its square is exactly ${M} cm². The decimal would never end.`)], [`${d1.toFixed(1)} cm`, `Its square is ${nS(u1)} cm², not ${M} cm².`], [`${x.toFixed(3)} cm`, `That is closer, but its square is about ${(+x.toFixed(3) * +x.toFixed(3)).toFixed(3)} cm², not ${M}.`]]), w:[LINE(`Exactly: ${X}`, { gate:"ex", ans:true }), LINE(`About: ${d1.toFixed(1)} cm`, { gate:"ex" })] });
    if(set.what) add("jb", "Which one do you need?", "Exact, or about?", { ask:askD(`You are cutting a straw to be the hypotenuse. Which length do you use?`, [[`About ${d1.toFixed(1)} cm`, Yes("nobody can cut closer than a millimetre or so. The exact answer is for working things out.")], [`Exactly ${H(rN(M))} cm`, `Where is ${H(rN(M))} on your ruler? You need a decimal to find the place.`], ["Neither of them", "One of them is easy to find on a ruler."]]) });
  }
  function stRd(add, q, R, set){
    const x = R.x, M = R.M, lo = flr(M), [t0, t1] = tenth(x), h = n9(t0 + .05), h2 = sq2(h), d1 = rd1(x), X = rCm(M), up = d1 === t1, nmX = H(rN(M)), L1 = o => rlN(q, R, sL(M), Object.assign({ sw:1 }, o)), z1 = { tri:0, lens:[lo, lo + 1], mk:[{ x:lo, lab:nS(lo * lo) }, { x:lo + 1, lab:nS(sq2(lo + 1)) }] }, near = v => (lo + 1 - v) < .16 || v - lo < .16, z2 = { tri:0, lens:[lo, lo + 1], mk:[lo, t0, t1, lo + 1].filter((v, i) => i === 1 || i === 2 || !near(i ? t1 : t0)).map(v => ({ x:v, lab:v === t0 || v === t1 ? "" : nS(sq2(v)) })) }, z3 = { tri:0, lens:[t0, t1], mk:[{ x:t0, lab:cmA(sq2(t0)) }, { x:h, lab:"halfway" , c:"#475569" }, { x:t1, lab:cmA(sq2(t1)) }] }, z4 = { tri:0, lens:[t0, t1], mk:[{ x:t0, lab:cmA(sq2(t0)) }, { x:h, lab:cmA(h2) }, { x:t1, lab:cmA(sq2(t1)) }] };
    add("ex", "Exactly", "Its square first.", { st0:rlN(q, R, "?", {}), ask:askD(`${R.hy ? `The shorter sides are ${cmL(n9(R.s[0]))} and ${cmL(n9(R.s[1]))}` : `The hypotenuse is ${cmL(n9(R.s[2]))}, and one shorter side is ${cmL(n9(R.s[1 - R.m]))}`}. How long is the third side, exactly?`, [[X, Yes(`${sumW(R)}.`)], [rCm(R.op), R.hy ? "That takes one area from the other. Which side is the biggest square on?" : `That is longer than the hypotenuse.`], [cmL(n9(R.sm)), R.hy ? "That joins the sides. Join their squares." : "That takes one side from the other. Take away the areas."]]), stV:v => v === "a" ? L1(R.hy ? {} : {}) : rlN(q, R, "?", {}), fin:() => L1(), w:[LINE(`Area = ${sumW(R)}`, { gate:"ex" }), LINE(`Side = ${X}`, { gate:"ex", ans:true })] });
    add("bt", "Whole numbers first", "Squares you know.", { st0:L1(), ask:askD(`Between which two whole numbers is ${nmX}?`, [[`${lo} and ${lo + 1}`, Yes(`${H(`${lo}^2 = ${lo * lo}`)} and ${H(`${lo + 1}^2 = ${(lo + 1) * (lo + 1)}`)}.`)], [`${lo + 1} and ${lo + 2}`, `${H(`${lo + 1}^2 = ${(lo + 1) * (lo + 1)}`)}. That is already more than ${nS(M)}.`], [`${lo - 1} and ${lo}`, `${H(`${lo}^2 = ${lo * lo}`)}. That is still less than ${nS(M)}.`]]), stV:v => v === "a" ? L1(z1) : L1(), fin:() => L1(z1), w:[LINE(`Between ${lo} and ${lo + 1}`, { gate:"bt" })] });
    add("tn", "Now the tenths", "Try some squares on the calculator.", { st0:L1(z1), ask:askD(`Between which two tenths is ${nmX}?`, [[`${t0.toFixed(1)} and ${t1.toFixed(1)}`, Yes(`${eq2(t0)}, which is less than ${nS(M)}, and ${eq2(t1)}, which is more.`)], [`${n9(t0 + .1).toFixed(1)} and ${n9(t1 + .1).toFixed(1)}`, `${eq2(t1)}. That is already more than ${nS(M)}.`], [`${n9(t0 - .1).toFixed(1)} and ${t0.toFixed(1)}`, `${eq2(t0)}. That is still less than ${nS(M)}.`]]), stV:v => v === "a" ? L1(z2) : L1(z1), fin:() => L1(z2), w:[LINE(`Between ${t0.toFixed(1)} and ${t1.toFixed(1)}`, { gate:"tn" })] });
    add("hf", "Which tenth is nearer?", "Test halfway.", { st0:L1(z3), ask:askD(`Halfway between ${t0.toFixed(1)} and ${t1.toFixed(1)} is ${h.toFixed(2)}, and ${H(`${h.toFixed(2)}^2 = ${nS(h2)}`)}. So which tenth is ${nmX} nearer to?`, [[d1.toFixed(1), Yes(`${nS(h2)} is ${h2 > M ? "more" : "less"} than ${nS(M)}, so ${nmX} is ${h2 > M ? "less" : "more"} than ${h.toFixed(2)}. It is on the ${d1.toFixed(1)} side.`)], [(up ? t0 : t1).toFixed(1), `Compare ${nS(h2)} with ${nS(M)}. Is halfway too big, or too small?`], ["It is exactly halfway", `Then ${H(`${h.toFixed(2)}^2`)} would be ${nS(M)}.`]]), stV:() => L1(z4), fin:() => L1(z4), w:[LINE(`${H(`${h.toFixed(2)}^2 = ${nS(h2)}`)}, ${h2 > M ? "too big" : "too small"}`, { gate:"hf" })] });
    add("wr", "Write it", "Which sign?", { st0:L1(), ask:askD("Which line is true?", [[H(`${rN(M)} ≈ ${d1.toFixed(1)}`), Yes("≈ means “is about”. It is right to 1 decimal place.")], [H(`${rN(M)} = ${d1.toFixed(1)}`), `${H(`${d1.toFixed(1)}^2 = ${nS(sq2(d1))}`)}, not ${nS(M)}. They are close, but not equal.`], [H(`${rN(M)} = ${nS(n9(M / 2))}`), `That is half of ${nS(M)}.`]]), w:[LINE(`Side ≈ ${d1.toFixed(1)} cm`, { gate:"wr" })] });
    if(set.oth) add("ck", "Check on the calculator", "Press the keys.", { st0:L1(), ask:askD(`${keyRow(["sqrt", ...keysOf(nS(M)), "eq", "sd"], lcd(x))}Does the calculator agree with ${d1.toFixed(1)}?`, [["Yes, to 1 decimal place", Yes(`${lcd(x)} rounds to ${d1.toFixed(1)}.`)], ["No, it shows more digits", `Round what it shows to 1 decimal place.`], ["No, it should show a root", "S⇔D changes the root into a decimal."]]) });
  }
  function stCl(add, q, R, set){
    const x = R.x, M = R.M, dp = q.dp, X = rCm(M), d1 = rd1(x), g = x.toFixed(dp), dn = Math.pow(10, -dp), alt = (+(x < +g ? +g - dn : +g + dn)).toFixed(dp), ex = lcd(x), hid = o => sd(q, R, Object.assign({ cell:false, sl:slK(R, "?"), al:alK(R, "?"), da:dash(R.m) }, o)), G1 = o => sd(q, R, Object.assign({ cell:false, sl:slK(R, sL(M)), al:alK(R, M) }, o)), nx = x.toFixed(9).split(".")[1][dp], pw = dp === 1 ? "1 decimal place" : `${dp} decimal places`, K1 = [...keysOf(nS(M))];
    add("ex", "Exactly", "Squares first.", { st0:hid(), ask:askD(`How long is the missing side, exactly?`, [[X, Yes(`${sumW(R)}.`)], [rCm(R.op), R.hy ? "That takes one area from the other." : "That is longer than the hypotenuse."], [cmL(n9(R.sm)), R.hy ? "That joins the sides, not the areas." : "That takes one side from the other. Take away the areas."]]), stV:v => v === "a" ? G1() : hid(), fin:() => G1(), w:[LINE(`Side = ${X}`, { gate:"ex", ans:true })] });
    add("ky", "As a decimal", "Which keys?", { st0:G1(), ask:askD(`Which keys turn ${H(rN(M))} into a decimal?`, [[keysO(["sqrt", ...K1, "eq", "sd"]), Yes(`the root of the area is the side. S⇔D changes the root into a decimal.`)], [keysO([...K1, "sq", "eq"]), `That squares ${nS(M)}. It is an area already.`], [keysO([...K1, "div", "2", "eq"]), `That halves ${nS(M)}.`]]), w:[LINE("On the screen: " + `<span class="lcdR">${ex}</span>`, { gate:"ky" })] });
    add("ds", "Is that all of it?", "A screen has only so much room.", { st0:G1(), ask:askD(`${keyRow(["sqrt", ...K1, "eq", "sd"], ex)}Is the number on the screen exactly ${H(rN(M))}?`, [["No, the screen has run out of room", Yes(`the decimals of ${H(rN(M))} go on for ever, and never repeat. Only ${H(rN(M))} itself is exact.`)], ["Yes, calculators are exact", "They round to fit the screen."], [`No, ${H(rN(M))} is ${d1}`, `${d1} is rounded even more.`]]) });
    add("rd", "Round it", "Look at the next digit.", { st0:G1(), ask:askD(`${H(rN(M))} = ${ex.slice(0, 2 + dp + 3)}… How long is the side, to ${pw}?`, [[`${g} cm`, Yes(`the next digit is ${nx}, so ${+nx >= 5 ? "round up" : `the ${g.slice(-1)} stays`}.`)], [`${alt} cm`, `The next digit is ${nx}. Is that 5 or more?`], [`${x.toFixed(dp === 1 ? 2 : 1)} cm`, `Count the digits after the decimal point. That has ${dp === 1 ? 2 : 1}.`]]), w:[LINE(`Side ≈ ${g} cm`, { gate:"rd" })] });
    if(set.what) add("us", "Exact, or about?", "Which jobs need which?", { st0:G1(), ask:askD("Which job is fine with the rounded answer?", [["Cutting a piece of wood that long", Yes("a saw and a ruler aren’t exact. The other two need the root.")], ["Using the side in the next part of a question", "Rounding now can spoil the last answer. Keep the root until the end."], ["Writing the exact length", `Only ${X} is exact.`]]) });
    if(set.oth) add("ck", "Check it", "Square the rounded answer.", { st0:G1(), ask:askD(`${H(`${g}^2 = ${nS(sq2(+g))}`)}. Why isn’t it ${nS(M)}?`, [[`${g} is rounded`, Yes(`it is close to ${nS(M)}, so the answer is sensible. A more careful decimal would be closer still.`)], ["Something went wrong", `The difference is only ${nS(n9(Math.abs(sq2(+g) - M)))}. What does rounding do?`], [`The area isn’t really ${nS(M)}`, `The area came from ${sumW(R, null, false)}. That is exact.`]]) });
  }
  function stEr(add, q, R, set){
    const { a, b, h } = q, { X, Y, x, y, xr, Y2, yr } = R, F = o => picOr(() => Object.assign({ m:"fg", p:R.p, W:R.W, tri:["ABC", "ACD"], ra:["ABC", "ACD"], sl:{ AB:cmL(a), BC:cmL(b), AD:cmL(h), CD:"?" } }, o)), y1 = rd1(y).toFixed(1), y2 = rd1(yr).toFixed(1), who = WHO[hsh(qSig(q)) % 6];
    add("x2", "The side they share", "Do you need its length?", { st0:F({ lit:0, hi:["AC"] }), ask:askPic(`Two right‑angled triangles share the side AC. The first has shorter sides of ${a} cm and ${b} cm. How big is the square on AC?`, [[cmA(X), Yes(`${H(`${a}^2 + ${b}^2 = ${a * a} + ${b * b}`)}. Leave it as an area.`)], [cmA(Math.abs(b * b - a * a)), "AC faces the right angle at B, so its square is the biggest of that triangle’s three."], [cmA(sq2(a + b)), `That squares ${a} + ${b}. Square each side first, and then join.`]]), w:[LINE(`Square on AC = ${cmA(X)}`, { gate:"x2" })] });
    add("y2", "The second triangle", "Its right angle is at C.", { st0:F({ lit:1, hi:["AD"] }), ask:askPic(`In the second triangle, AD is ${h} cm and the right angle is at C. How big is the square on CD?`, [[cmA(Y), Yes(`${H(`${h}^2 - ${X} = ${h * h} - ${X}`)}. You never needed the length of AC.`)], [cmA(h * h + X), "AD is the hypotenuse, so its square is the biggest. CD’s square is a part of it."], ["You need the length of AC first", `You have the square on AC already. It is ${X} cm².`]]), w:[LINE(`Square on CD = ${h * h} cm² ${MINUS} ${X} cm² = ${cmA(Y)}`, { gate:"y2" })] });
    add("sd", "Now the side", "Round once, at the end.", { st0:F({ lit:1, hi:["CD"] }), ask:askPic("How long is CD, to 1 decimal place?", [[`${y1} cm`, Yes(`${H(rN(Y))} = ${(Math.floor(y * 1000 + 1e-9) / 1000).toFixed(3)}…`)], [cmL(n9(Y / 2)), `That is half of ${Y}.`], [`${y2} cm`, "Close, but something was rounded too early. Use the areas."]]), stV:v => F(v === "a" ? { lit:1, hi:["CD"], sl:{ AB:cmL(a), BC:cmL(b), AD:cmL(h), CD:sL(Y) } } : { lit:1, hi:["CD"] })(), fin:F({ lit:1, hi:["CD"], sl:{ AB:cmL(a), BC:cmL(b), AD:cmL(h), CD:sL(Y) } }), w:[LINE(`CD = ${rCm(Y)} ≈ ${y1} cm`, { gate:"sd", ans:true })] });
    add("er", "Rounding too soon", `${who} did it another way.`, { st0:F({ sl:{ AB:cmL(a), BC:cmL(b), AD:cmL(h), CD:sL(Y) } }), ask:askPic(`${who} rounded AC to ${xr.toFixed(1)} cm first, and got ${y2} cm for CD. What went wrong?`, [[`${H(`${xr.toFixed(1)}^2`)} is ${nS(sq2(xr))}, not ${X}`, Yes(`so the square on CD came out as ${nS(Y2)} cm², not ${Y} cm². A small slip at the start grew.`)], [`${who} should have added`, "Taking away is right here. AD is the hypotenuse."], ["Nothing, both are right", `${y1} and ${y2} are both to 1 decimal place, and they are different.`]]), w:[LINE(`${H(`${xr.toFixed(1)}^2 = ${nS(sq2(xr))}`)}, not ${X}`, { gate:"er" })] });
    if(set.what) add("al", "A rule to keep", "What would you tell someone else?", { ask:askD("Which rule would have helped?", [["Keep the area, and find the side last", Yes("the area is exact. If you do need the side, keep it as a root.")], ["Always use 2 decimal places", "That makes the slip smaller, but it is still there."], ["Never use a calculator", "The calculator is fine. It was the rounding, too soon."]]) });
  }
  function stMk(add, q, R, set){
    const { n, p, q:r, w } = q, pl = w === "+", x = R.x, d1 = rd1(x).toFixed(1), X = H(`√{${n}} cm`), m = pl ? 2 : 0, T = pl ? { a:p, b:r, g:90, r:0 } : { a:x, b:r, g:90, r:0 }, Rm = { T, W:winT([T]) }, one = [0, 1, 2].map(i => i === m ? 1 : 0), S0 = o => Object.assign({ m:"rl", a:pl ? p : x, b:r, miss:m, hi:R.hi, val:`√{${n}}`, sl:pl ? [cmL(p), cmL(r), "?"] : ["?", cmL(r), cmL(p)] }, o), L = pl ? { sw:1, sl:[cmL(p), cmL(r), `√{${n}} cm`] } : { sl:[`√{${n}} cm`, cmL(r), cmL(p)] };
    /* the square on the line that is wanted, and then the two squares that make it */
    const sqO = o => sd(q, Rm, Object.assign({ cell:false, tri:false, ra:0, sq:one, slk:true, W:(() => { const Z = boxW(sqsT(ptsT(T))[m]), e = (Z.x1 - Z.x0) * .3; return { x0:Z.x0 - e, x1:Z.x1 + e, y0:Z.y0 - e, y1:Z.y1 + e }; })(), sl:only(m, `√{${n}} cm`) }, o)), sqA3 = o => sd(q, Rm, Object.assign({ cell:false, slk:true, al:pl ? ara(p * p, r * r, n) : ara(n, r * r, p * p), sl:only(m, `√{${n}} cm`) }, o)), odd = pl ? [[n - 1, 1], [n - 2, 2], [n - 3, 3]].filter(z => !(perf(z[0]) && perf(z[1]))) : [];
    add("ar", "Think of its square", "A ruler has no mark for it.", { st0:sqO({ al:only(m, "?") }), ask:askD(`You want to draw a line exactly ${X} long. A ruler has no mark for that. How big is the square on the line?`, [[cmA(n), Yes(`${H(`√{${n}}`)} is the side of a square with an area of ${n}.`)], [cmA(n * n), `That squares ${n}. The line is ${H(`√{${n}}`)}, and its square is ${n}.`], [cmL(n9(n / 2)), "That is a length. How much does the square cover?"]]), stV:v => sqO({ al:only(m, v === "a" ? cmA(n) : "?") }), fin:() => sqO({ al:only(m, cmA(n)) }), w:[LINE(`Its square: ${cmA(n)}`, { gate:"ar" })] });
    add("tw", "Two square numbers", pl ? "Two that join to make it." : "One take away another.", { dur:1500, st0:sqO({ al:only(m, cmA(n)) }), ask:askD(pl ? `A right‑angled triangle joins two squares into one. Which two square numbers make ${n}?` : `No two square numbers add to ${n}. But one square can be taken away from another. Which two?`, pl ? [[`${p * p} + ${r * r}`, Yes(`${H(`${p}^2 + ${r}^2 = ${n}`)}.`)], ...odd.slice(0, 2).map(z => [`${z[0]} + ${z[1]}`, `They make ${n}. But are they both square numbers?`])] : [[`${p * p} ${MINUS} ${r * r}`, Yes(`${H(`${p}^2 - ${r}^2 = ${n}`)}.`)], [`${n + 2} ${MINUS} 2`, `That makes ${n}. But are they both square numbers?`], [`${n + 3} ${MINUS} 3`, `That makes ${n}. But are they both square numbers?`]]), stV:v => v === "a" ? sqA3() : sqO({ al:only(m, cmA(n)) }), fin:() => sqA3(), w:[LINE(H(`${p * p} ${pl ? "+" : "-"} ${r * r} = ${n}`), { gate:"tw" })] });
    add("tr", "So which triangle?", "What do you draw?", { st0:sqA3(), ask:askD(`Which right‑angled triangle has a side of exactly ${X}?`, pl ? [[`Shorter sides of ${p} cm and ${r} cm`, Yes(`the hypotenuse is exactly ${X}.`)], [`Shorter sides of ${p * p} cm and ${r * r} cm`, `Those are the areas. The sides are ${p} cm and ${r} cm.`], [`A hypotenuse of ${Math.max(p, r)} cm, and a side of ${Math.min(p, r)} cm`, `Then the third square is ${Math.max(p, r) ** 2} ${MINUS} ${Math.min(p, r) ** 2} = ${Math.max(p, r) ** 2 - Math.min(p, r) ** 2} cm².`]] : [[`A hypotenuse of ${p} cm, and a side of ${r} cm`, Yes(`the other side is exactly ${X}.`)], [`Shorter sides of ${p} cm and ${r} cm`, `Then the third square is ${p * p} + ${r * r} = ${p * p + r * r} cm².`], [`A hypotenuse of ${p * p} cm, and a side of ${r * r} cm`, `Those are the areas. The sides are ${p} cm and ${r} cm.`]]), stV:v => v === "a" ? sqA3({ sl:pl ? [cmL(p), cmL(r), `√{${n}} cm`] : L.sl }) : sqA3(), fin:() => sqA3({ sl:pl ? [cmL(p), cmL(r), `√{${n}} cm`] : L.sl }), w:[LINE(pl ? `Shorter sides: ${p} cm and ${r} cm` : `Hypotenuse ${p} cm, one side ${r} cm`, { gate:"tr", ans:true })] });
    add("rl", "Where is it on the ruler?", pl ? "Swing it down." : "It lies along the ruler already.", { dur:pl ? 1600 : 700, st0:S0({ sl:pl ? [cmL(p), cmL(r), `√{${n}} cm`] : L.sl }), ask:askD("Draw it, and measure it. About how long is it?", [[`${d1} cm`, Yes(`to the nearest millimetre. Exactly, it is ${X}.`)], [`${(+d1 + (x > Math.floor(x) + .5 ? -.4 : .4)).toFixed(1)} cm`, `Square it: ${nS(sq2(rd1(+d1 + (x > Math.floor(x) + .5 ? -.4 : .4))))}. That is too far from ${n}.`], [cmL(n9(n / 2)), `That is half of ${n}.`]]), stV:v => S0(v === "a" ? Object.assign({}, L, { xl:`about ${d1} cm` }) : { sl:L.sl }), fin:() => S0(Object.assign({}, L, { xl:`about ${d1} cm` })), w:[LINE(`${H(`√{${n}}`)} ≈ ${d1}`, { gate:"rl" })] });
    if(set.what) add("an", "Another one", pl ? "Two square numbers." : "One square number take away another.", { ask:askD(pl ? `How would you draw a line exactly ${H("√{20} cm")} long?` : `How would you draw a line exactly ${H("√{12} cm")} long?`, pl ? [["Shorter sides of 2 cm and 4 cm", Yes(H("4 + 16 = 20") + ".")], ["Shorter sides of 10 cm and 10 cm", `Their squares are 100 cm² each, so the hypotenuse is ${H("√{200} cm")}.`], ["Shorter sides of 4 cm and 5 cm", H("16 + 25 = 41") + "."]] : [["A hypotenuse of 4 cm, and a side of 2 cm", Yes(H("16 - 4 = 12") + ".")], ["A hypotenuse of 12 cm, and a side of 1 cm", H("144 - 1 = 143") + "."], ["Shorter sides of 4 cm and 2 cm", H("16 + 4 = 20") + "."]]) });
  }

  /* ---------------- 4: what went wrong? ---------------- */
  const cbN = (R, id) => R.hy ? "the hypotenuse" : "the missing side", ln = (R, o) => Object.assign({ m:"ln", k:R.k, miss:R.m, cl:[] }, o);
  const cards5 = (C, i, got) => `<div class="cards5">${C.map((c, j) => `<span class="${got > j ? c.ok ? "y" : "n" : j === i ? "on" : ""}">${cmL(c.v)}</span>`).join("")}</div>`;
  function stCb(add, q, R, set){
    const { k, lo, up, C, M, x, hy } = R, [p, r] = k, X = rCm(M), d1 = rd1(x), fd = () => fdOf("so", { i:0 }), nw = cbN(R), oks = C.filter(c => c.ok), ex = isRt(M), T = { a:hy ? p : Math.sqrt(R.m === 0 ? M : p * p), b:hy ? r : Math.sqrt(R.m === 1 ? M : p * p), g:90, r:0 }, R2 = { T, W:winT([T]) }, tri = o => sd(q, R2, Object.assign({ cell:false, sq:[0, 0, 0], W:o && o.sq ? R2.W : wT(T), sl:hy ? [cmL(p), cmL(r), "?"] : R.m === 0 ? ["?", cmL(p), cmL(r)] : [cmL(p), "?", cmL(r)] }, o)), clN = n => C.slice(0, n).map(c => ({ v:c.v, lab:cmL(c.v), ok:c.ok })), big = Math.max(p, r), sml = Math.min(p, r);
    add("lo", hy ? "It must be longer than…" : "It must be shorter than…", "No sums yet. Think about the shape.", { st0:tri(), ask:hy ? askD("Its square is the biggest of the three. So the hypotenuse must be longer than…", [[cmL(big), Yes("it is longer than each of the other two sides.")], [cmL(n9(p + r)), "That is both sides, end to end. The hypotenuse is a short cut between their ends."], [cmL(sml), `It is, but you can say more. It is longer than the ${big} cm side as well.`]]) : askD("The missing side is an arm of the right angle. So it must be shorter than…", [[cmL(r), Yes("the hypotenuse is the longest side.")], [cmL(p), "Is there any reason for that? One of the two shorter sides can be longer than the other."], [cmL(n9(r - p)), `Then with the ${p} cm side it wouldn’t reach from one end of the ${r} cm side to the other.`]]), stV:v => v === "a" ? ln(R, { bars:1 }) : tri(), fin:() => ln(R, { bars:1 }), w:[LINE(hy ? `Longer than ${big} cm` : `Shorter than ${r} cm`, { gate:"lo" })] });
    add("up", hy ? "…and shorter than" : "…and longer than", hy ? "What if the corner were opened flat?" : "It has to reach.", { st0:ln(R, { bars:1 }), ask:hy ? askD(`Going from one end to the other round the corner is ${p} cm and then ${r} cm. So the hypotenuse must be shorter than…`, [[cmL(up), Yes(`straight across is shorter than ${p} + ${r}.`)], [cmL(p * r), "That multiplies them. How long is the way round the corner?"], [cmL(big), "The hypotenuse is longer than that."]]) : askD(`The ${p} cm side and the missing side go all the way round the corner. Together they must be longer than ${r} cm. So the missing side is longer than…`, [[cmL(lo), Yes(`${p} + ${lo} = ${r} would only just reach, and lie flat.`)], [cmL(r), "The missing side is shorter than the hypotenuse."], [cmL(n9(p + r)), "That would be longer than the hypotenuse."]]), stV:v => v === "a" ? ln(R, { bars:2, zn:2 }) : ln(R, { bars:1 }), fin:() => ln(R, { bars:2, zn:2 }), w:[LINE(hy ? `Shorter than ${up} cm` : `Longer than ${lo} cm`, { gate:"up" })] });
    add("so", "Could it be?", `Five people worked out ${nw}.`, { hands:true, sl:{ id:"so", k:"so" }, st0:() => ln(R, { bars:2, zn:2, cl:clN(fd().i) }), ask:handAsk("so", `Which of these could be ${nw}?`, () => { const f = fd(), c = C[Math.min(f.i, C.length - 1)]; return `Could ${nw} be <b>${cmL(c.v)}</b>?${cards5(C, f.i, f.i)}${f.msg ? MSG(f.msg) : TIP("Look at the line. Don’t work it out.")}<div class="ovBtns bBtn">${chip("cy", 1, "It could be")}${chip("cn", 1, "It can’t be")}</div>`; }, `only ${oks.length === 2 ? "two of them fit" : "one of them fits"}. The others can’t be right, whatever the working says.`), stV:() => ln(R, { bars:2, zn:2, cl:clN(C.length) }), fin:() => ln(R, { bars:2, zn:2, cl:clN(C.length) }), w:[LINE(`Could be: ${oks.map(c => cmL(c.v)).join(" or ")}`, { gate:"so" })] });
    const wOp = hy ? Math.abs(r * r - p * p) : r * r + p * p, oth = oks.find(c => Math.abs(c.v - (ex ? n9(x) : d1)) > .01);
    add("wh", oth ? "Which one is it?" : "Now work it out", "Squares, and then a side.", { st0:ln(R, { bars:2, zn:2, cl:clN(C.length) }), ask:askD(`${oth ? "Two of them could be right. Only one is." : "Check it with the squares."} How long is ${nw}?`, [[ex ? X : `${X}, about ${d1} cm`, Yes(hy ? `${H(`${p}^2 + ${r}^2`)}<wbr> = ${p * p} + ${r * r}<wbr> = ${M}.` : `${H(`${r}^2 - ${p}^2`)}<wbr> = ${r * r} ${MINUS} ${p * p}<wbr> = ${M}.`)], oth ? [cmL(oth.v), `Its square is ${nS(sq2(oth.v))} cm². It should be ${M} cm².`] : [cmL(n9(M / 2)), `That is half of ${M}.`], [`${H(`√{${wOp}} cm`)}`, hy ? "That takes one area from the other." : "That joins the areas. It is longer than the hypotenuse."]]), stV:v => tri(v === "a" ? { sq:[1, 1, 1], al:hy ? ara(p * p, r * r, M) : R.m === 0 ? ara(M, p * p, r * r) : ara(p * p, M, r * r), sl:hy ? [cmL(p), cmL(r), sL(M)] : R.m === 0 ? [sL(M), cmL(p), cmL(r)] : [cmL(p), sL(M), cmL(r)] } : { sq:[1, 1, 1], da:dash(R.m) }), fin:() => tri({ sq:[1, 1, 1], al:hy ? ara(p * p, r * r, M) : R.m === 0 ? ara(M, p * p, r * r) : ara(p * p, M, r * r), sl:hy ? [cmL(p), cmL(r), sL(M)] : R.m === 0 ? [sL(M), cmL(p), cmL(r)] : [cmL(p), sL(M), cmL(r)] }), w:[LINE(ex ? `It is ${X}` : `It is ${X}, about ${d1} cm`, { gate:"wh", ans:true })] });
    if(set.what) add("us", "When would you use this?", "It takes a few seconds.", { ask:askD("When is this check useful?", [["Every time you find a side", Yes("it catches joining when you should take away, forgetting the root, and joining the sides.")], ["Only when the numbers are big", "It works for any right‑angled triangle."], ["Only when you have no calculator", "A calculator can’t tell you that you pressed the wrong keys."]]) });
  }
  /* wrong working, a line at a time: L the lines, bad which one goes wrong first, val the answer it gives, why what happened, and the wrong reasons that sound right */
  const sumT = R => { const [i, j] = R.hy ? [0, 1] : [2, 1 - R.m]; return `${cmA(R.A[i])} ${R.hy ? "+" : MINUS} ${cmA(R.A[j])} = ${cmA(R.M)}`; };
  function wrongW(q, R){
    const e = q.e, V = q.v ? it(q.v) : "", v = q.v ? `~${q.v}~` : "", TX = z => z.replace(/\^2/g, "^{2}").replace(/ - /g, ` ${MINUS} `), M = R.M, s = i => nS(n9(R.s[i])), A = i => nS(R.A[i]), [i, j] = R.hy ? [0, 1] : [2, 1 - R.m], Sq = `Squares: ${cmA(R.A[i])} and ${cmA(R.A[j])}`, area = z => `Area = ${z}`, side = z => `Side = ${z}`, rt = z => `√{${nS(z)}} cm${isRt(z) ? ` = ${nS(n9(Math.sqrt(z)))} cm` : `, about ${rd1(Math.sqrt(z))} cm`}`;
    const W = {
      db:() => { const p = n9(2 * R.s[0]), r = n9(2 * R.s[1]), T = n9(p + r); return { L:[`Squares: ${cmA(p)} and ${cmA(r)}`, area(`${cmA(p)} + ${cmA(r)} = ${cmA(T)}`), side(rt(T))], bad:0, val:Math.sqrt(T), why:"The sides were doubled, not squared", y:`${H(`${s(0)}^2`)} is ${s(0)} × ${s(0)} = ${A(0)}, not 2 × ${s(0)}.`, no:[["The areas should be taken away", "The missing side is the hypotenuse, so joining is right."], ["The root was forgotten", "The last line does take a root."]] }; },
      op:() => ({ L:[Sq, area(R.hy ? `${cmA(R.A[1] > R.A[0] ? R.A[1] : R.A[0])} ${MINUS} ${cmA(R.A[1] > R.A[0] ? R.A[0] : R.A[1])} = ${cmA(R.op)}` : `${cmA(R.A[2])} + ${cmA(R.A[1 - R.m])} = ${cmA(R.op)}`), side(rt(R.op))], bad:1, val:Math.sqrt(R.op), why:R.hy ? "The areas were taken away. They should be joined" : "The areas were joined. One should be taken away", y:R.hy ? "the missing side is the hypotenuse, so its square is the biggest." : `the hypotenuse is ${s(2)} cm. Its square is the biggest, and the missing one is a part of it.`, no:[["The sides were doubled, not squared", `${s(i)} × ${s(i)} = ${A(i)}. The squares are right.`], ["The root was forgotten", "The last line does take a root."]] }),
      hf:() => ({ L:[Sq, area(sumT(R)), side(`${nS(M)} ÷ 2 = ${nS(n9(M / 2))} cm`)], bad:2, val:n9(M / 2), why:"The area was halved. It needs a square root", y:`which length, times itself, makes ${nS(M)}? ${nS(n9(M / 2))} × ${nS(n9(M / 2))} is ${nS(sq2(n9(M / 2)))}.`, no:[["The areas should be " + (R.hy ? "taken away" : "joined"), R.hy ? "The missing side is the hypotenuse, so joining is right." : "The missing side is a shorter side, so taking away is right."], ["The sides were doubled, not squared", "The squares in line 1 are right."]] }),
      ar:() => ({ L:[Sq, area(sumT(R)), side(cmL(M))], bad:2, val:M, why:"The area was given as the side", y:`${nS(M)} cm² is the area of the square. Its side is ${rCm(M)}.`, no:[["The sum is wrong", `${sumW(R)}. That is right.`], ["The sides were doubled, not squared", "The squares in line 1 are right."]] }),
      ad:() => ({ L:[`Join: ${s(0)} cm + ${s(1)} cm = ${cmL(n9(R.sm))}`, area(`${TX(`${nS(n9(R.sm))}^2`)} = ${cmA(sq2(R.sm))}`), side(`${TX(`√{${nS(sq2(R.sm))}} cm`)} = ${cmL(n9(R.sm))}`)], bad:0, val:R.sm, why:"The sides were joined, and then squared", y:`a square with sides of ${nS(n9(R.sm))} cm is bigger than the two squares together. Square each side first, and then join.`, no:[["The areas should be taken away", "The missing side is the hypotenuse, so joining is right. But join what?"], ["The root was forgotten", "The last line does take a root."]] }),
      rt:() => ({ L:[TX(`${v}^2 = ${s(0)}^2 + ${s(1)}^2`), TX(`${v} = ${s(0)} + ${s(1)}`), TX(`${v} = ${nS(n9(R.sm))}`)], bad:1, val:R.sm, why:"The root was taken part by part, not of the total", y:`first join the areas, ${A(0)} + ${A(1)} = ${nS(M)}, and then take one root of the whole lot.`, no:[["The equation is wrong", `${V} is the hypotenuse. Line 1 is right.`], ["It should be take away", "The missing side is the hypotenuse, so joining is right."]] }),
      su:() => ({ L:[TX(`${s(2)}^2 = ${v}^2 + ${s(1 - R.m)}^2`), TX(`${v}^2 = ${s(2)}^2 - ${s(1 - R.m)}^2 = ${nS(n9(R.sm))}^2`), TX(`${v} = ${nS(n9(R.sm))}`)], bad:1, val:R.sm, why:"The sides were taken away before they were squared", y:`${H(`${s(2)}^2 - ${s(1 - R.m)}^2`)} is ${A(2)} ${MINUS} ${A(1 - R.m)} = ${nS(M)}, and ${H(`${nS(n9(R.sm))}^2`)} is only ${nS(sq2(R.sm))}.`, no:[["It should be plus", `The hypotenuse is ${s(2)} cm, so taking away is right.`], ["The equation is wrong", "The biggest square is on its own on one side. Line 1 is right."]] }),
      hy:() => ({ L:[TX(`${v}^2 = ${s(2)}^2 + ${s(1 - R.m)}^2`), TX(`${v}^2 = ${A(2)} + ${A(1 - R.m)} = ${nS(R.op)}`), TX(`${v} = √{${nS(R.op)}} ≈ ${rd1(Math.sqrt(R.op))}`)], bad:0, val:Math.sqrt(R.op), why:`The equation says that ${V} is the hypotenuse`, y:`the hypotenuse is ${s(2)} cm. It should be ${H(`${s(2)}^2 = ${V}^2 + ${s(1 - R.m)}^2`)}.`, no:[["The numbers were doubled, not squared", `${s(2)} × ${s(2)} = ${A(2)}. The squares are right.`], ["The root was forgotten", "The last line does take a root."]] }),
      dm:() => { const p = n9(2 * R.s[0]), r = n9(2 * R.s[1]), T = n9(p + r); return { L:[TX(`${v}^2 = ${s(0)}^2 + ${s(1)}^2`), TX(`${v}^2 = ${nS(p)} + ${nS(r)} = ${nS(T)}`), TX(`${v} = √{${nS(T)}} ≈ ${rd1(Math.sqrt(T))}`)], bad:1, val:Math.sqrt(T), why:"The numbers were doubled, not squared", y:`${H(`${s(0)}^2 = ${A(0)}`)} and ${H(`${s(1)}^2 = ${A(1)}`)}.`, no:[["The equation is wrong", `${V} is the hypotenuse. Line 1 is right.`], ["It should be take away", "The missing side is the hypotenuse, so joining is right."]] }; },
      ap:() => ({ L:[TX(`${v}^2 = ${A(0)} + ${A(1)}`), TX(`${v}^2 = ${nS(M)}`), TX(`${v} = √{${nS(M)}} = ${rd1(R.x).toFixed(1)}`)], bad:2, val:null, why:`${rd1(R.x).toFixed(1)} is only about right`, y:`${H(`${rd1(R.x).toFixed(1)}^2 = ${nS(sq2(rd1(R.x)))}`)}, not ${nS(M)}. Write ${H(`${V} = √{${nS(M)}} ≈ ${rd1(R.x).toFixed(1)}`)}.`, no:[["The root is wrong", `${H(`√{${nS(M)}}`)} is right. Look at what comes after it.`], ["The sum is wrong", `${A(0)} + ${A(1)} = ${nS(M)}. That is right.`]] })
    }[e](); W.sh = { db:"Doubled, not squared", op:R.hy ? "Join the areas, don’t take away" : "Take away, don’t join", hf:"Find the root, don’t halve", ar:"An area isn’t a side", ad:"Square first, and then join", rt:"One root, of the total", su:"Square first, then take away", hy:`${V} isn’t the hypotenuse`, dm:"Doubled, not squared", ap:"About, not equal" }[e]; return W;
  }
  function stWr(add, q, R, set){
    const W = wrongW(q, R), who = WHO[q.w % 6], short = !!q.v, lb = v => short ? `~${q.v}~` : v, S0 = o => sd(q, R, Object.assign({ cell:false, sq:picOn() ? [1, 1, 1] : [0, 0, 0], W:picOn() ? R.W : wT(R.T), gw:true, da:dash(R.m), sl:slK(R, lb("?")) }, o)), G0 = o => ({ m:"wk", L:W.L, bad:null, S:S0(o) }), Gb = o => ({ m:"wk", L:W.L, bad:W.bad, S:S0(o) }), G1 = o => sd(q, R, Object.assign({ cell:false, sl:slK(R, sL(R.M)), al:alK(R, R.M) }, o)), LL = { k:R.hy ? [n9(R.s[0]), n9(R.s[1])] : [n9(R.s[1 - R.m]), n9(R.s[2])], m:R.m }, lim = lnR({ miss:R.m, k:LL.k }), v1 = W.val == null ? null : rd1(W.val), val = v1 == null ? "" : isRt(sq2(W.val)) || isInt(n9(W.val * 10)) ? cmL(v1) : `about ${v1} cm`, long = v1 != null && v1 >= lim.up - 1e-9, sh = v1 != null && v1 <= lim.lo + 1e-9, X = rCm(R.M);
    const g = W.bad, no = i => i < g ? "That line is right. Check it with the picture." : "By then it had already gone wrong. Look further up.", ord = [0, 1, 2].filter(i => i !== g);
    add("fd", "Find the line", `Check each line of ${who}’s working.`, { st0:G0(), ask:Object.assign(askD(`This is ${who}’s working. Which line goes wrong <b>first</b>?`, [[`Line ${g + 1}`, Yes(`line ${g + 1} is where it goes wrong.`)], [`Line ${ord[0] + 1}`, no(ord[0])], [`Line ${ord[1] + 1}`, no(ord[1])]]), {}), stV:v => v === "a" ? Gb() : G0(), fin:() => Gb(), w:[LINE(`${who}’s line ${g + 1} is wrong`, { gate:"fd" })] });
    add("wy", "What went wrong?", "Say it to the person next to you first.", { st0:Gb(), ask:askD(`What went wrong in line ${g + 1}?`, [[W.why, Yes(W.y)], ...W.no]), w:[LINE(W.sh, { gate:"wy" })] });
    const mid = v1 != null && !long && !sh; if(set.oth && mid) add("tl", "Could it be?", "Look at the lengths. Don’t work it out.", { st0:Gb(), ask:askD(`${who}’s answer is ${val}. Could the missing side be that long?`, [["It could be, so this check doesn’t catch it", Yes(`${v1} is between ${nS(lim.lo)} and ${nS(lim.up)}. The check catches many mistakes, but not every one.`)], [`No, it is ${lim.up === LL.k[1] ? `longer than ${cmL(lim.up)}` : `longer than ${cmL(lim.up)}, the way round the corner`}`, `${v1} is less than ${nS(lim.up)}.`], [`No, it is shorter than ${cmL(lim.lo)}`, `${v1} is more than ${nS(lim.lo)}.`]]), stV:v => v === "a" ? ln(LL, { bars:2, zn:2, cl:[{ v:v1, lab:cmL(v1), ok:null }] }) : Gb(), fin:() => ln(LL, { bars:2, zn:2, cl:[{ v:v1, lab:cmL(v1), ok:null }] }) }); else if(set.oth && v1 != null) add("tl", "How could you tell?", "Without working it out again.", { st0:Gb(), ask:askD(`${who}’s answer is ${val}. How can you tell that it can’t be right?`, R.hy ? (long ? [[`The way round the corner is only ${cmL(lim.up)}`, Yes(`the hypotenuse is a short cut, so it is shorter than that.`)], [`It is shorter than the ${cmL(lim.lo)} side`, `${v1} is more than ${nS(lim.lo)}. What is it too long for?`], ["You can’t tell", `How far is it round the corner? ${nS(LL.k[0])} + ${nS(LL.k[1])}.`]] : [[`It is shorter than the ${cmL(lim.lo)} side`, Yes("the hypotenuse is the longest side.")], [`It is longer than ${cmL(lim.up)}, the way round the corner`, `${v1} is less than ${nS(lim.up)}. What is it too short for?`], ["You can’t tell", "Which side should be the longest?"]]) : (long ? [[`It is longer than the hypotenuse, ${cmL(lim.up)}`, Yes("the hypotenuse is the longest side.")], [`It is too short to reach`, `${v1} is more than ${nS(lim.up)}. What is it too long for?`], ["You can’t tell", "Which side should be the longest?"]] : [[`${nS(LL.k[0])} + ${v1} only just makes ${nS(LL.k[1])}, so the triangle would be flat`, Yes("the two shorter sides together have to be longer than the hypotenuse.")], ["It is longer than the hypotenuse", `${v1} is less than ${nS(lim.up)}.`], ["You can’t tell", "Put the two shorter sides end to end. How far do they reach?"]])), stV:v => v === "a" ? ln(LL, { bars:R.hy === long ? 2 : 1, zn:R.hy === long ? 2 : 0, cl:[{ v:v1, lab:val.replace("about ", ""), ok:false }] }) : Gb(), fin:() => ln(LL, { bars:R.hy === long ? 2 : 1, zn:R.hy === long ? 2 : 0, cl:[{ v:v1, lab:val.replace("about ", ""), ok:false }] }) });
    const ok1 = !short ? { db:Sq0(R), op:`Area = ${sumW(R)}`, hf:`Side = ${X}`, ar:`Side = ${X}`, ad:Sq0(R) }[q.e] : { rt:H(`${it(q.v)}^2 = ${nS(R.A[0])} + ${nS(R.A[1])}`), su:H(`${it(q.v)}^2 = ${nS(R.A[2])} - ${nS(R.A[1 - R.m])}`), hy:H(`${nS(n9(R.s[2]))}^2 = ${it(q.v)}^2 + ${nS(n9(R.s[1 - R.m]))}^2`), dm:H(`${it(q.v)}^2 = ${nS(R.A[0])} + ${nS(R.A[1])}`), ap:H(`${it(q.v)} = √{${nS(R.M)}} ≈ ${rd1(R.x).toFixed(1)}`) }[q.e];
    add("fx", "Put it right", g ? `Go on from line ${g}.` : "Start again from the sides.", { st0:Gb(q.e === "ap" ? { sl:slK(R, sL(R.M)) } : {}), ask:askD(`So how long is the missing side?`, [[isRt(R.M) ? X : `${X}, about ${rd1(R.x)} cm`, Yes(`${sumW(R)}, and its side is ${X}.`)], [isRt(R.op) ? rCm(R.op) : `${rCm(R.op)}, about ${rd1(Math.sqrt(R.op))} cm`, R.hy ? "That takes one area from the other." : "That is longer than the hypotenuse."], [cmL(n9(R.sm)), R.hy ? "That joins the sides, not the areas." : "That takes one side from the other. Take away the areas."]]), stV:v => v === "a" ? G1() : Gb(), fin:() => G1(), w:[...(q.e === "hf" || q.e === "ar" ? [] : [LINE(`Line ${g + 1}: ${ok1}`, { gate:"fx" })]), LINE(`Side = ${X}`, { gate:"fx", ans:true })] });
  }
  const Sq0 = R => `squares of ${R.kn.map(i => cmA(R.A[i])).join(" and ")}`;
  function stAm(add, q, R, set){
    const { a, b, S:S1, D, A } = R, h = hsh(qSig(q)), n1 = WHO[h % 6], n2 = WHO[(h + 2) % 6], X1 = rCm(S1), X2 = rCm(D), W1 = winT([R.T1, R.T2]), ab = v => isRt(v) ? rCm(v) : `${rCm(v)}, about ${rd1(Math.sqrt(v))} cm`, P1 = o => picOr(() => sd(q, { T:R.T1, W:W1 }, Object.assign({ cell:false, lv:true, sl:[cmL(a), cmL(b), "?"] }, o))), P2 = o => picOr(() => sd(q, { T:R.T2, W:W1 }, Object.assign({ cell:false, lv:true, sl:[cmL(a), "?", cmL(b)] }, o)));
    add("wh", "Who is right?", "Sketch it. Where is the right angle?", { ask:askD(`A right‑angled triangle has a side of ${a} cm and a side of ${b} cm. ${n1} says the third side is ${X1}. ${n2} says it is ${X2}. Who is right?`, [["Either of them could be", Yes("nobody has said where the right angle is.")], [n1, `${n1} is right if both sides are next to the right angle. Does the question say that?`], [n2, `${n2} is right if the ${b} cm side is the hypotenuse. Does the question say that?`]]), w:[LINE("There are two answers", { gate:"wh", ans:true })] });
    add("t1", `When is ${n1} right?`, "Which side is the hypotenuse?", { st0:P1({ sq:[0, 0, 0], W:wT(R.T1), gw:true }), ask:askPic(`When is the third side ${X1}?`, [["When the third side is the hypotenuse", Yes(`${H(`${a}^2 + ${b}^2 = ${A[0]} + ${A[1]} = ${S1}`)}.`)], [`When the ${b} cm side is the hypotenuse`, `Then ${H(`${b}^2 = ${A[1]}`)} is the biggest square, and the third is a part of it.`], ["Always", `Try the ${b} cm side as the hypotenuse.`]]), stV:v => P1(v === "a" ? { al:ara(A[0], A[1], S1), sl:[cmL(a), cmL(b), sL(S1)] } : { sq:[0, 0, 0], W:wT(R.T1), gw:true })(), fin:P1({ al:ara(A[0], A[1], S1), sl:[cmL(a), cmL(b), sL(S1)] }), w:[LINE(`Third side longest: ${ab(S1)}`, { gate:"t1" })] });
    add("t2", `When is ${n2} right?`, "Which side is the hypotenuse?", { st0:P2({ sq:[0, 0, 0], W:wT(R.T2), gw:true }), ask:askPic(`When is the third side ${X2}?`, [[`When the ${b} cm side is the hypotenuse`, Yes(`${H(`${b}^2 - ${a}^2 = ${A[1]} - ${A[0]} = ${D}`)}.`)], ["When the third side is the hypotenuse", "Then its square would be the biggest, and you would join the areas."], ["Never", `${H(`${b}^2 - ${a}^2 = ${D}`)}. Which triangle is that?`]]), stV:v => P2(v === "a" ? { al:ara(A[0], D, A[1]), sl:[cmL(a), sL(D), cmL(b)] } : { sq:[0, 0, 0], W:wT(R.T2), gw:true })(), fin:P2({ al:ara(A[0], D, A[1]), sl:[cmL(a), sL(D), cmL(b)] }), w:[LINE(`${b} cm side longest: ${ab(D)}`, { gate:"t2" })] });
    add("t3", "Is there a third answer?", `What about the ${a} cm side?`, { ask:askD(`Could the ${a} cm side be the hypotenuse?`, [["No", Yes(`the hypotenuse is the longest side, and there is already a side of ${b} cm.`)], ["Yes", `Then its square, ${A[0]} cm², would have to be bigger than ${A[1]} cm².`], ["Only if the triangle is turned round", "Turning a triangle doesn’t change its sides."]]) });
    if(set.what) add("tl", "What was missing?", "Write a better question.", { ask:askD("Which words would leave only one answer?", [[`“… and its hypotenuse is ${b} cm.”`, Yes("say which side is the hypotenuse, or where the right angle is.")], ["“… and it is drawn to scale.”", "That is still true of both triangles."], ["“… find the exact length.”", `${X1} and ${X2} are both exact.`]]) });
  }
  function stNr(add, q, R, set){
    const { a, b, g } = q, wide = g > 90, who = WHO[hsh(qSig(q)) % 6], A = R.A, S1 = R.S, X = rCm(S1), G0 = o => sd(q, R, Object.assign({ cell:false, sl:[cmL(a), cmL(b), "?"], an:`${g}°` }, o)), G9 = o => sd(q, R, Object.assign({ T:R.T9, cell:false, sl:[cmL(a), cmL(b), null], an:null }, o)), c3 = rd1(Math.sqrt(R.X));
    add("us", "Can you use it?", "Look at the corner.", { st0:G0(), ask:askD(`The angle between the ${a} cm and ${b} cm sides is ${g}°. ${who} writes ${H(`${it("x")}^2 = ${a}^2 + ${b}^2`)}. Is that right?`, [["No, there is no right angle", Yes(`the two smaller squares fill the third one only when the corner is 90°.`)], ["Yes, it works for every triangle", "Open the corner, or close it. The two known squares stay the same. Does the third one?"], ["Yes, but only for the exact answer", "Exact or rounded, it needs a right angle."]]), w:[LINE("No right angle, so the areas don’t match", { gate:"us" })] });
    add("bg", wide ? "Longer, or shorter?" : "Longer, or shorter?", "Think of the corner opening and closing.", { st0:G0(), ask:askD(`With a right angle, the third side would be ${X}, about ${rd1(Math.sqrt(S1))} cm. With ${g}°, is it longer or shorter than that?`, [[wide ? "Longer" : "Shorter", Yes(wide ? "the corner is wider than a right angle, so its ends are further apart." : "the corner is narrower than a right angle, so its ends are closer together.")], [wide ? "Shorter" : "Longer", wide ? "Open a corner wider. What happens to the gap between its ends?" : "Close a corner a little. What happens to the gap between its ends?"], ["The same", `Then the angle wouldn’t matter. Compare ${g}° with 90°.`]]), stV:v => v === "a" ? G0({ al:ara(A[0], A[1], cmA(rd1(R.X))), sl:[cmL(a), cmL(b), null] }) : G9({ al:ara(A[0], A[1], S1) }), fin:() => G0({ al:ara(A[0], A[1], cmA(rd1(R.X))), sl:[cmL(a), cmL(b), null] }), w:[LINE(`${wide ? "Longer" : "Shorter"} than ${X}`, { gate:"bg", ans:true })] }); void c3;
    add("ck", "What do you check first?", "Before any squares.", { st0:G0({ al:ara(A[0], A[1], cmA(rd1(R.X))), sl:[cmL(a), cmL(b), null] }), ask:askD("What must you know before you use Pythagoras’ theorem?", [["That the triangle has a right angle", Yes("a box in the corner, 90°, or a reason, such as the corner of a rectangle.")], ["That the sides are whole numbers", `Sides such as 2.5 cm and ${H("√{7} cm")} are fine.`], ["That the longest side is at the bottom", "It works whichever way the triangle is turned."]]) });
    if(set.what) add("lk", "Which of these is safe?", "Which one must have a right angle?", { ask:askD("In which one can you be sure of a right angle?", [["Across a rectangle, from corner to corner", Yes("the sides of a rectangle meet at right angles, so its diagonal is a hypotenuse.")], ["A triangle that looks right‑angled", "Looking isn’t enough. 88° looks like 90°."], ["A triangle with sides of 5 cm, 6 cm and 7 cm", H("25 + 36 = 61") + ", and " + H("7^2 = 49") + ". The squares don’t match."]]) });
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const noS = (sp, b, A, B, t, o) => { capS(sp, "noT", b.x + b.w / 2, b.y + b.h / 2, S.q.tab === 4 && !/^(am|nr)$/.test(S.q.k) ? "" : "Sketch it on paper", { o:(o && o.o) == null ? 1 : o.o, fs:G.u * 1.1 }); };
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z, still = z => Object.assign({}, z, { hd:null, pc:false });
  const cardSt = () => { const q = S.q, R = S.R; return /^(pt|ts|db|sr|er|am|ln)$/.test(q.k) ? { m:"no" } : /^(cb|mk)$/.test(q.k) ? Object.assign({}, still(f0(ST[1].st0))) : still(f0(ST[1].st0)) ; void R; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? f0(ST[k].fin) : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { sd:sdS, st:stS, bt:btS, rl:rlS, ln:lnGS, fg:fgS, sq:sqS, wk:wkS, no:noS };
  const sameF = (A, B) => A.m === B.m && (A.m === "no" || (A.m === "sd" ? A.lv && B.lv || wEq(A.W, B.W) || JSON.stringify(A.T) === JSON.stringify(B.T) : A.m === "st" ? JSON.stringify([A.A, A.miss]) === JSON.stringify([B.A, B.miss]) || A.lv && B.lv : A.m === "bt" ? A.S === B.S : A.m === "rl" ? A.lv && B.lv || A.a === B.a && A.b === B.b && A.miss === B.miss : A.m === "wk" ? JSON.stringify([A.L, A.S && A.S.sl]) === JSON.stringify([B.L, B.S && B.S.sl]) : A.m === "ln" ? A.miss === B.miss && JSON.stringify(A.k) === JSON.stringify(B.k) : JSON.stringify(A.p) === JSON.stringify(B.p)));
  function drawS(sp, b, A, B, t, o){
    if(b.h < 182 && S.calc){ if(!o || o.o == null || o.o > .5) capS(sp, "tiny", b.x + b.w / 2, b.y + b.h / 2, "Close the calculator to see the picture", { o:1, fs:G.u }); return; }   /* no room for a picture worth looking at */
    if(!sameF(A, B)){
      if(t < 1 && (A.m === "sd" && B.m === "st" && A.T && (!A.sq || A.sq[0]) || A.m === "st" && B.m === "sd" && (!B.sq || B.sq[0]))){ mqS(sp, b, A, B, t); return; }
      if(t < 1) M1[A.m](sp, b, still(A), still(A), 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }

  /* ---------------- hands: a strip, the end of the hypotenuse, or the dot on the ruler ---------------- */
  function hnd(){ const s = ST[S.step]; if(!s || !atRest()) return null; if(s.sl && S.votes[s.id] == null) return Object.assign({ f:fdOf(s.sl.id) }, s.sl); if(isS(S.step, "live") && liveOn()) return { k:["ls", "l2", "lr", "l4"][S.set.tab - 1], live:true, f:needLive() }; return null; }
  const moved = () => { REST.clear(); topSig = ""; };
  function whereH(p){
    const h = hnd(), u = G.u; if(!h || S.run) return null;
    if(h.k === "st" && G.st){ const M = G.st.M, g = u * .5; if(Math.abs(p[0] - M.cx) < Math.max(M.w / 2 + g, 24) && Math.abs(p[1] - M.cy) < Math.max(M.h / 2 + g, 24)) return { h, w:"s", from:p, n:(h.f.free || [0, 0]).slice() }; return null; }
    if(h.k === "sw" && G.rg && dist(p, G.rg.p) < Math.max(36, u * 2)) return { h, w:"r", off:[G.rg.p[0] - p[0], G.rg.p[1] - p[1]] };
    if(h.k === "l2" && G.sg && G.sg.hs){ const z = G.sg.hs.slice().sort((a, c) => dist(p, a.p) - dist(p, c.p))[0]; if(dist(p, z.p) < Math.max(34, u * 1.9)) return { h, w:"t", i:z.i, off:[z.p[0] - p[0], z.p[1] - p[1]] }; }
    if(h.k === "lr" && G.sl && Math.abs(p[0] - G.sl.F.X(G.sl.x)) < Math.max(30, u * 1.7) && Math.abs(p[1] - G.sl.y) < Math.max(34, u * 2.2)) return { h, w:"x", off:G.sl.F.X(G.sl.x) - p[0] };
    return null;
  }
  function handDown(p){ const z = whereH(p); if(!z) return false; if(z.w === "s"){ z.h.f.free = z.n; z.h.f.msg = ""; moved(); } S.drag = z; return true; }
  function handMove(p){
    const z = S.drag; if(!z) return; const f = z.h.f;
    if(z.w === "s"){ if(!G.st) return; const g = G.st.g; f.free = [z.n[0] + (p[0] - z.from[0]) / g.k, z.n[1] + (p[1] - z.from[1]) / g.th]; moved(); return; }
    if(z.w === "r"){ if(!G.rg) return; const q = [p[0] + z.off[0], p[1] + z.off[1]], F = G.rg.F, a = Math.atan2(F.y - q[1], q[0] - F.x0) / RADN, t = clamp(1 - a / G.rg.ph0, 0, 1); f.t = t > .985 ? 1 : t; f.msg = ""; moved(); if(f.t === 1){ S.drag = null; vote("done"); } return; }
    if(z.w === "t"){ if(!G.sg) return; const F = G.sg.F, v = F.V([p[0] + z.off[0], p[1] + z.off[1]]), a = clamp(Math.round(2 * v[z.i - 1]) / 2, 1, 9), k = z.i === 1 ? "a" : "b"; if(a !== f[k]){ f[k] = a; moved(); } return; }
    if(z.w === "x"){ if(!G.sl) return; const x = clamp(Math.round(G.sl.F.V(p[0] + z.off) * 10) / 10, .5, 14.5); if(x !== f.x){ f.x = n9(x); moved(); } }
  }
  function dropS(f, R){
    const g = G.st && G.st.g, m = R.m; if(!g || !f.free) return null; const M = { x:g.P.w[0] + f.free[0] * g.k, y:g.P.w[1] + f.free[1] * g.th, w:R.A[g.mv] * g.k }, x0 = g.P.fix[0], x1 = x0 + R.A[g.fx] * g.k, tol = Math.max(26, g.th * .7), near = Math.abs(M.y - g.P.fix[1]) < g.th * .95; if(!near) return null;
    if(Math.abs(M.x - x1) < tol || Math.abs(M.x + M.w - x0) < tol) return "e"; const ov = Math.min(M.x + M.w, x1) - Math.max(M.x, x0); void m; return ov > .45 * Math.min(M.w, x1 - x0) ? "c" : null;
  }
  function putS(f, R, way){ if(way === posOK(R.m)){ f.free = null; moved(); vote("done"); return true; } const A = still(preS(S.step)); f.free = null; f.msg = badSt(R); glide(A, still(preS(S.step)), 600); return false; }
  function handUp(){ const z = S.drag; S.drag = null; if(!z) return; const f = z.h.f; if(z.w === "s"){ const way = dropS(f, S.R); if(way){ if(!putS(f, S.R, way)) draw(); return; } } moved(); draw(); }
  function handOver(p){ return whereH(p) ? "grab" : ""; }

  /* ---------------- each step's picture ---------------- */
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40)); if(k === S.step && !G.card) G.sg = G.st = G.rg = G.sl = null;
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); if(G.card && c.m === "no") return sp; drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, lm ? still(B) : B, lm ? ease(lm.t) : 1); return sp; }
    const A = still(disS(k - 1)), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? still(liveSt(needLive())) : still(B), G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ const lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, lm ? still(B) : B, lm ? ease(lm.t) : 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || still(B) : still(B)), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card, and the line across the top ---------------- */
  const Q = t => `<b class="stQ">${t}</b>`;
  const qLine = (q, R) => {
    const two = i => cmL(n9(R.s[i])), sd3 = () => R.hy ? `The two sides next to the right angle are ${two(0)} and ${two(1)}.` : `The hypotenuse is ${two(2)}, and another side is ${two(1 - R.m)}.`; switch(q.k){
      case "ar": return `Two of the squares are ${cmA(R.A[R.kn[0]])} and ${cmA(R.A[R.kn[1]])}. ${Q("How big is the missing one?")}`;
      case "ln": { const L = q.L, n = [side2(L[1], L[0]), side2(L[1], L[2]), side2(L[0], L[2])]; return `Triangle ${L} has a right angle at ${L[1]}. The square on ${n[R.kn[0]]} is ${cmA(R.A[R.kn[0]])}, and the square on ${n[R.kn[1]]} is ${cmA(R.A[R.kn[1]])}. ${Q(`How big is the square on ${n[R.m]}?`)}`; }
      case "pt": return `The biggest square on a right‑angled triangle is ${cmA(R.S)}. ${q.t === "iso" ? "The other two are the same size." : q.t === "rat" ? `One of the others is ${["", "", "two", "three", "four"][q.n]} times as big as the other.` : `One of the others is ${cmA(q.n)} bigger than the other.`} ${Q("How big are they?")}`;
      case "sd": case "eq": return `A right‑angled triangle. ${sd3()} ${Q("How long is the third side?")}`;
      case "ts": return `A right‑angled triangle has two equal sides, and its hypotenuse is ${cmL(q.S)}. ${Q("How long are the equal sides?")}`;
      case "db": return `The hypotenuse is twice as long as one of the other sides. The third side is ${cmL(q.b)}. ${Q("How long are the two you don’t know?")}`;
      case "sr": return R.hy ? `The two sides next to the right angle are ${rCm(R.A[0])} and ${rCm(R.A[1])}. ${Q("How long is the hypotenuse?")}` : `The hypotenuse is ${rCm(R.A[2])}, and another side is ${rCm(R.A[1 - R.m])}. ${Q("How long is the third side?")}`;
      case "ab": return `${sd3()} ${Q("How long is the hypotenuse? Measure it, and work it out.")}`;
      case "rd": return `${sd3()} ${Q("How long is the third side, to the nearest tenth?")}`;
      case "cl": return `${sd3()} ${Q("How long is the third side? Exactly, and as a decimal.")}`;
      case "er": return `Triangle ABC has a right angle at B, with AB = ${cmL(q.a)} and BC = ${cmL(q.b)}. Triangle ACD has a right angle at C, with AD = ${cmL(q.h)}. ${Q("How long is CD?")}`;
      case "mk": return `You have a ruler, and the corner of a page. ${Q(`Draw a line exactly ${H(`√{${q.n}} cm`)} long.`)}`;
      case "cb": return `${R.hy ? `The two sides next to the right angle are ${cmL(q.s[0])} and ${cmL(q.s[1])}.` : `The hypotenuse is ${cmL(q.s[1])}, and another side is ${cmL(q.s[0])}.`} ${Q("How long could the third side be?")}`;
      case "wr": return `${sd3()} ${WHO[q.w % 6]} worked out the third side. ${Q("What went wrong?")}`;
      case "am": return `A right‑angled triangle has a side of ${cmL(q.a)} and a side of ${cmL(q.b)}. ${Q("How long is the third side?")}`;
      case "nr": return `Two sides of a triangle are ${cmL(q.a)} and ${cmL(q.b)}, and the angle between them is ${q.g}°. ${Q("Does Pythagoras’ theorem find the third side?")}`;
    } return ""; };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lev === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("levSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });
  const PAGES = `<a class="prn" href="pages.html" target="_blank" rel="noopener">Pages to print</a>`;
  const CT = { ar:["One is missing", "Is it the biggest, or a part of the biggest?"], ln:["In words", "Sketch the triangle, and mark the right angle."], pt:["Share the area", "The two smaller squares fill the biggest one."], sd:["From sides to a side", "Go by way of the squares."], eq:["With x²", "Every number in the equation is an area."], ts:["Two equal sides", "Sketch it, with its squares."], db:["Twice as long", "How many times as big is its square?"], sr:["Sides that are roots", "What is a root the side of?"],
    ab:["Measure it, and work it out", `Draw it and measure it on paper first. ${PAGES}`], rd:["To the nearest tenth", "Which squares is it between?"], cl:["Exact, then a decimal", "Have a calculator ready."], er:["Two triangles", "What do they share?"], mk:["No mark on the ruler", `Draw it on paper as well. ${PAGES}`], cb:["Could it be?", "You don’t need to work it out yet."], wr:["Someone’s working", "Read it line by line."], am:["Read it carefully", "Is there only one triangle like that?"], nr:["Look at the corner", "What does Pythagoras’ theorem need?"] };
  function cardParts(){ const q = S.q, z = CT[q.k], c = cardSt(); return { t:z[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, S.R)}</div>`, fig:c.m === "no" ? "" : cardFig(440, 226, 10.5), note:`${z[1]}<br>${lvlH()}` }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const newCb = v => { const hy = Math.random() < .6, k = hy ? [rnd(3, 9), rnd(3, 9)] : (() => { const c = rnd(6, 13); return [rnd(3, c - 2), c]; })(), m = hy ? 2 : 1, q = { tab:4, l:"live" + Math.random(), k:"cb", s:k, miss:m }, R = derive(q), c = pick(R.C); void v; return { kk:k, m, c, M:R.M, done:null }; };
  function firstLive(){
    const q = S.q, R = S.R; if(q.tab === 1){ const ok = q.k === "ar" && R.A.every(isInt); return { m:ok ? R.m : 2, x:ok ? R.A[0] : 9, y:ok ? R.A[1] : 16, sh:0, vw:"st", ch:null }; }
    if(q.tab === 2){ const ok = R.s && R.s.slice(0, 2).every(v => isInt(n9(2 * v)) && v <= 9); return { a:ok ? n9(R.s[0]) : 4, b:ok ? n9(R.s[1]) : 5, m:ok ? R.m : 2, sh:0, ch:null }; }
    if(q.tab === 3){ const n = R.A && q.k !== "mk" ? Math.round(R.M) : q.n || 41; return { n:n > 1 && n < 200 && !perf(n) ? n : 41, x:Math.max(1, flr(n)), z:0, ch:null }; }
    return Object.assign({ n:0, t:0, ch:null }, newCb());
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  /* Explore 1: two areas are chosen. x and y are always the blue one and the orange one; the known pair depends on m */
  const l1 = L => ({ A:[L.x, L.y, n9(L.x + L.y)], m:L.m, hy:L.m === 2 }), l2X = L => { const A = [sq2(L.a), sq2(L.b)], S1 = n9(A[0] + A[1]); return { A:[A[0], A[1], S1], M:[A[0], A[1], S1][L.m], s:[L.a, L.b, Math.sqrt(S1)] }; };
  function liveSt(L){
    const t = S.set.tab, tg = (z, o) => Object.assign({ lv:true }, z, o);
    if(t === 1){ const R = l1(L), al = R.A.map((v, i) => i === L.m && !L.sh ? "?" : cmA(v)); if(L.vw === "st") return tg({ m:"st", A:R.A, miss:L.m, pos:posOK(L.m), ms:L.sh ? 2 : 1, al, cell:false }); const T = { a:Math.sqrt(L.x), b:Math.sqrt(L.y), g:90, r:0 }; return tg({ m:"sd", T, W:winT([T]), ra:1, mg:1.9, al, da:L.sh ? null : dash(L.m) }); }
    if(t === 2){ const z = l2X(L), T = { a:L.a, b:L.b, g:90, r:0 }, k = [0, 1, 2].filter(i => i !== L.m), X = L.sh > 2 ? sL(z.M) : "?"; return tg({ m:"sd", T, W:L.sh ? winT([T, { a:6, b:6, g:90, r:0 }]) : wT({ a:9, b:9, g:90, r:0 }, .06), ra:1, mg:1.9, gw:true, sq:[0, 1, 2].map(() => L.sh ? 1 : 0), da:L.sh > 1 ? null : dash(L.m), al:L.sh ? z.A.map((v, i) => i === L.m && L.sh < 2 ? "?" : cmA(v)) : null, sl:[0, 1, 2].map(i => i === L.m ? X : i === 2 ? sL(z.A[2]) : cmL(z.s[i])), hd:L.sh ? null : "ab" }); void k; }
    if(t === 3){ const A = n9(L.x * L.x), hi = Math.max(5, flr(L.n) + 2); return tg({ m:"sq", lo:0, hi, mx:Math.max(Math.sqrt(L.n), Math.min(L.x, hi)) + .4, x:Math.min(L.x, hi), al:cmA(A), hd:true, xl:cmL(L.x), gh:[], tg:null, sm:.1 }); }
    const hy = L.m === 2; return tg({ m:"ln", k:L.kk, miss:L.m, bars:L.done == null ? 0 : 2, zn:L.done == null ? 0 : 2, cl:[{ v:L.c.v, lab:cmL(L.c.v), ok:L.done == null ? null : L.c.ok }] }); void hy;
  }
  function liveStory(){ const L = needLive(); return [`Two squares are known, and one is missing. ${Q("Join, or take away?")}`, `A new right‑angled triangle each time. ${Q("Find the missing side before you press.")}`, `A square has an area of ${cmA(L.n)}. ${Q("How long is its side?")}`, L.m === 2 ? `The two sides next to the right angle are ${cmL(L.kk ? L.kk[0] : 1)} and ${cmL(L.kk ? L.kk[1] : 1)}. ${Q(`Could the hypotenuse be ${cmL(L.c ? L.c.v : 1)}?`)}` : `The hypotenuse is ${cmL(L.kk ? L.kk[1] : 1)}, and another side is ${cmL(L.kk ? L.kk[0] : 1)}. ${Q(`Could the third side be ${cmL(L.c ? L.c.v : 1)}?`)}`][S.set.tab - 1]; }
  const seg2 = (act, opts, cur) => `<div class="sgB">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const tgl = (act, on, w, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}">${w}</button>`;
  const missB = m => seg2("ms", [[2, PL("Purple")], [0, BL("Blue")], [1, OR("Orange")]], m);
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const R = l1(L), M = R.A[L.m], [i, j] = R.hy ? [0, 1] : [2, 1 - L.m], big = L.m === 2 ? null : R.A[2]; h = `${TIP("Which one is missing?")}${missB(L.m)}${L.m !== 0 ? stepr("ax", BL("Blue"), cmA(L.x), L.x <= 1, L.x >= 99 || big != null && L.y <= 1) : ""}${L.m !== 1 ? stepr("ay", OR("Orange"), cmA(L.y), L.y <= 1, L.y >= 99 || big != null && L.x <= 1) : ""}${L.m !== 2 ? stepr("as", PL("Purple"), cmA(R.A[2]), (L.m === 0 ? L.x : L.y) <= 1, R.A[2] >= 150) : ""}${L.sh ? vsay(`Missing area = ${AC(i, R.A[i])} ${R.hy ? "+" : MINUS} ${AC(j, R.A[j])}<wbr> = ${AC(L.m, M)}`, "good") : ""}<div class="sgB">${tgl("shw1", L.sh, L.sh ? "Hide the answer" : "Show the answer")}${tgl("vw", L.vw === "sd", L.vw === "sd" ? "Show the strips" : "Show the triangle")}</div>`; }
    else if(t === 2){ const z = l2X(L), hy = L.m === 2, [i, j] = hy ? [0, 1] : [2, 1 - L.m], w = isRt(z.M); h = `${TIP("Which one is missing?")}${missB(L.m)}${stepr("la", BL("Blue"), L.m === 0 && L.sh < 3 ? "?" : cmL(L.a), L.a <= 1, L.a >= 9)}${stepr("lb", OR("Orange"), L.m === 1 && L.sh < 3 ? "?" : cmL(L.b), L.b <= 1, L.b >= 9)}${L.sh > 1 ? `<div class="bTip">Missing area = ${AC(i, z.A[i])} ${hy ? "+" : MINUS} ${AC(j, z.A[j])}<wbr> = ${AC(L.m, z.M)}</div>` : ""}${L.sh > 2 ? vsay(`Side = ${rCm(z.M)}${w ? "" : `, about ${rd1(Math.sqrt(z.M))} cm`}`, "good") : ""}<div class="ovBtns bBtn">${chip("rev", 1, ["Make the squares", "Find the missing area", "Back to its side", "Hide it all"][L.sh], " go")}</div>`; }
    else if(t === 3){ const A = n9(L.x * L.x), d = n9(A - L.n), nr = rd1(Math.sqrt(L.n)); h = `${stepr("nn", "Area", cmA(L.n), L.n <= 2, L.n >= 150)}${stepr("xx", "Side", cmL(L.x), L.x <= .5, L.x >= 14)}<div class="kn"><span>Its square</span><span>${H(`${nS(L.x)}^2 = ${nS(A)}`)}</span></div>${vsay(d === 0 ? `Exactly ${L.n} cm². So ${H(`√{${L.n}} = ${nS(L.x)}`)}.` : L.x === nr ? `${nS(Math.abs(d))} cm² ${d > 0 ? "too big" : "too small"}. No other tenth is closer, so ${H(`√{${L.n}} ≈ ${nr.toFixed(1)}`)}.` : `${nS(Math.abs(d))} cm² ${d > 0 ? "too big" : "too small"}.`, d === 0 || L.x === nr ? "good" : "ask")}<div class="kRow"><button type="button" class="kplay" data-act="keys" data-v="${["sqrt", ...keysOf(L.n), "eq", "sd"].join(",")}">&#9654; ${H(`√{${L.n}}`)} on the calculator</button></div>`; }
    else { const hy = L.m === 2, lim = lnR({ miss:L.m, k:L.kk }), d = L.done; h = `<div class="bigA">${cmL(L.c.v)}</div>${d == null ? `<div class="ovBtns bBtn">${chip("gy", 1, "It could be")}${chip("gn", 1, "It can’t be")}</div>${TIP("Stand up if it could be. Stay seated if it can’t.")}` : `${vsay(`${d ? "Yes" : "No"}. ${L.c.ok ? `It is between ${cmL(lim.lo)} and ${cmL(lim.up)}. ${Math.abs(L.c.v - Math.sqrt(L.M)) < .06 ? `And it is right: ${rCm(L.M)}${isRt(L.M) ? "" : ` is about ${rd1(Math.sqrt(L.M))} cm`}.` : `But it isn’t right: the side is ${rCm(L.M)}${isRt(L.M) ? "" : `, about ${rd1(Math.sqrt(L.M))} cm`}.`}` : L.c.why}`, d ? "good" : "ask")}<div class="ovBtns bBtn">${chip("gx", 1, "Another one", " go")}</div>`}<div class="bTip">Right so far: ${L.n} of ${L.t}</div>`; void hy; return h; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  const CH = {
    1:[() => { const n = rnd(20, 60); return { h:`Make the missing square <b>${n} cm²</b>, by <b>joining</b> two areas.`, chk:L => L.m === 2 && L.x + L.y === n }; }, () => { const n = rnd(12, 40); return { h:`Make the missing square <b>${n} cm²</b>, by <b>taking away</b>.`, chk:L => L.m !== 2 && [L.x, L.y][L.m] === n }; }, () => ({ h:"Take away, and leave <b>exactly half</b> of the purple square.", chk:L => L.m !== 2 && L.x === L.y }), () => ({ h:"Make the missing square <b>3 times as big</b> as one of the squares you know.", chk:L => { const A = [L.x, L.y, L.x + L.y], M = A[L.m]; return A.some((v, i) => i !== L.m && v * 3 === M); } })],
    2:[() => { const [a, b] = pick([[2, 3], [1, 3], [2, 5], [4, 5], [3, 7], [2, 7]]), n = a * a + b * b; return { h:`Make a hypotenuse of exactly <b>${H(`√{${n}} cm`)}</b>.`, chk:L => sq2(L.a) + sq2(L.b) === n }; }, () => ({ h:"Find a triangle with <b>three whole‑number sides</b>.", chk:L => isInt(L.a) && isInt(L.b) && isInt(n9(Math.hypot(L.a, L.b))) }), () => { const n = rnd(5, 9); return { h:`Make a hypotenuse <b>between ${n} cm and ${n + 1} cm</b>, without two equal sides.`, chk:L => { const c = Math.hypot(L.a, L.b); return c > n && c < n + 1 && L.a !== L.b; } }; }, () => ({ h:"Make the hypotenuse <b>less than 0.3 cm longer</b> than another side.", chk:L => Math.hypot(L.a, L.b) - Math.max(L.a, L.b) < .3 })],
    3:[() => { const n = until(() => rnd(10, 140), v => !perf(v), 30); return { h:`Find the side of a square of <b>${n} cm²</b>, to the nearest tenth.`, n, chk:L => L.n === n && L.x === rd1(Math.sqrt(n)) }; }, () => ({ h:"Find an area whose side is <b>between 7.3 cm and 7.4 cm</b>.", chk:L => Math.sqrt(L.n) > 7.3 && Math.sqrt(L.n) < 7.4 }), () => { const n = until(() => rnd(8, 60), v => !perf(v), 24); return { h:`Two areas: ${n} cm² and ${4 * n > 150 ? n + 1 : 4 * n} cm². Set the area to the one with the <b>${4 * n > 150 ? "slightly longer" : "twice as long"}</b> side.`, chk:L => L.n === (4 * n > 150 ? n + 1 : 4 * n) }; }]
  };
  function newChal(L){ const P = CH[S.set.tab] || []; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  /* ---------------- buttons ---------------- */
  function glide(A, B, ms){ moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } }
  function onAct(act, v){
    if(act === "keys"){ playOn(String(v).split(",")); return; }
    if(act === "shw"){ S.shw = qKey; moved(); draw(); return; }
    const h = hnd(), s = ST[S.step], R = S.R; if(!h) return; const f = h.f; S.lm = null;
    if(!h.live){
      if(act === "se" || act === "sc"){ if(!putS(f, R, act === "se" ? "e" : "c")) draw(); return; }
      if(act === "swg"){ vote("done"); return; }
      if(act === "cy" || act === "cn"){ const c = R.C[f.i], say = act === "cy"; if(say === c.ok){ f.i++; f.msg = ""; if(f.i >= R.C.length){ moved(); vote("done"); return; } } else f.msg = c.ok ? `Look at the green part of the line. ${cmL(c.v)} is inside it.` : c.why; }
      moved(); draw(); void s; return;
    }
    const L = f, A = still(liveSt(L)); let ms = 520;
    if(act === "chal"){ L.ch = newChal(L); if(L.ch && L.ch.n){ L.n = L.ch.n; L.x = Math.max(1, flr(L.n) - 1); } }
    else if(act === "ms"){ L.m = +v; L.sh = 0; } else if(act === "ax"){ const d = +v; if(L.m === 1){ const S1 = L.x + L.y; L.x = clamp(L.x + d, 1, S1 - 1); L.y = S1 - L.x; } else L.x = clamp(L.x + d, 1, 99); } else if(act === "ay"){ const d = +v; if(L.m === 0){ const S1 = L.x + L.y; L.y = clamp(L.y + d, 1, S1 - 1); L.x = S1 - L.y; } else L.y = clamp(L.y + d, 1, 99); } else if(act === "as"){ const d = +v; if(L.m === 0) L.x = clamp(L.x + d, 1, 149); else L.y = clamp(L.y + d, 1, 149); }
    else if(act === "shw1") L.sh = L.sh ? 0 : 1; else if(act === "vw"){ L.vw = L.vw === "st" ? "sd" : "st"; ms = 1300; }
    else if(act === "la" || act === "lb"){ const k = act[1]; L[k] = clamp(n9(L[k] + .5 * +v), 1, 9); if(!(L.sh > 0)) L.sh = 0; } else if(act === "rev") L.sh = (L.sh + 1) % 4;
    else if(act === "nn"){ L.n = clamp(L.n + +v, 2, 150); L.x = Math.min(L.x, Math.max(5, flr(L.n) + 2)); } else if(act === "xx") L.x = n9(clamp(Math.round((L.x + .1 * +v) * 10) / 10, .5, Math.max(5, flr(L.n) + 2)));
    else if(act === "gy" || act === "gn"){ if(L.done != null) return; L.done = (act === "gy") === L.c.ok; L.t++; if(L.done) L.n++; } else if(act === "gx"){ Object.assign(L, newCb()); stSig = ""; }
    glide(A, still(liveSt(L)), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = still(f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt0){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt0 / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt0); };
  function onDraw(){ showStory(); const s = ST[S.step], tl = !!(s && isS(S.step, "live") && S.set.tab === 2); if($("app").classList.contains("tallB") !== tl) $("app").classList.toggle("tallB", tl); }
  function dynText(){ return null; }

  /* ---------------- the calculator presses its own keys ---------------- */
  function whenCalc(f){ const fr = $("calcFrame"), go = () => { try { const w = fr.contentWindow; if(w && w.MMTCalc){ f(w); return true; } } catch(e){} return false; }; if(go()) return; let n = 0; const t = setInterval(() => { if(go() || ++n > 80) clearInterval(t); }, 100); }
  function playOn(keys){ if(!dockOk()){ const url = CALC_URL + "?play=" + Date.now() + "#keys=" + keys.join(","); let w = null; try { w = window.open(url, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(url, "_blank"); return; } if(!S.calc) setCalc(true); whenCalc(w => w.MMTCalc.play(keys, { clear:true })); }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AC(){ return AC; },
      get AJ(){ return AJ; },
      get AR1(){ return AR1; },
      get AR2(){ return AR2; },
      get BL(){ return BL; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CN(){ return CN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get CW3(){ return CW3; },
      get DC(){ return DC; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get ERB(){ return ERB; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GEN(){ return GEN; },
      get GR(){ return GR; },
      get H0(){ return H0; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HY2(){ return HY2; },
      get IDX(){ return IDX; },
      get KC(){ return KC; },
      get KS(){ return KS; },
      get LASTR(){ return LASTR; },
      get LETX(){ return LETX; },
      get LG2(){ return LG2; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LNC(){ return LNC; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MSG(){ return MSG; },
      get NB(){ return NB; },
      get NEXT(){ return NEXT; },
      get NMS(){ return NMS; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OR(){ return OR; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PAGES(){ return PAGES; },
      get PAPR(){ return PAPR; },
      get PCN(){ return PCN; },
      get PICK(){ return PICK; },
      get PL(){ return PL; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q(){ return Q; },
      get RAD(){ return RAD; },
      get RADN(){ return RADN; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SDC(){ return SDC; },
      get SDN(){ return SDN; },
      get SEEN(){ return SEEN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get Sq0(){ return Sq0; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TGC(){ return TGC; },
      get TIP(){ return TIP; },
      get TRC(){ return TRC; },
      get TRF(){ return TRF; },
      get TRI(){ return TRI; },
      get TURN(){ return TURN; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VTX(){ return VTX; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get about(){ return about; },
      get absR(){ return absR; },
      get addStrip(){ return addStrip; },
      get alK(){ return alK; },
      get allIn(){ return allIn; },
      get an(){ return an; },
      get angT(){ return angT; },
      get any(){ return any; },
      get apPts(){ return apPts; },
      get apartT(){ return apartT; },
      get ara(){ return ara; },
      get areaL(){ return areaL; },
      get areaS(){ return areaS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askPic(){ return askPic; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get badSt(){ return badSt; },
      get barP(){ return barP; },
      get blank(){ return blank; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxB(){ return boxB; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get boxW(){ return boxW; },
      get btS(){ return btS; },
      get buildSteps(){ return buildSteps; },
      get bxP(){ return bxP; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cards5(){ return cards5; },
      get cbN(){ return cbN; },
      get cellCut(){ return cellCut; },
      get cellOn(){ return cellOn; },
      get cellP(){ return cellP; },
      get cenP(){ return cenP; },
      get chS(){ return chS; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkL(){ return chkL; },
      get claims(){ return claims; },
      get clamp(){ return clamp; },
      get cmA(){ return cmA; },
      get cmL(){ return cmL; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get cs_(){ return cs_; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutT(){ return cutT; },
      get cvS(){ return cvS; },
      get dSeg(){ return dSeg; },
      get dash(){ return dash; },
      get dashA(){ return dashA; },
      get dblT(){ return dblT; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dropS(){ return dropS; },
      get dtE(){ return dtE; },
      get dtF(){ return dtF; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edgeS(){ return edgeS; },
      get eq2(){ return eq2; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get fgS(){ return fgS; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fixd(){ return fixd; },
      get flip(){ return flip; },
      get flr(){ return flr; },
      get frS(){ return frS; },
      get frT(){ return frT; },
      get frW(){ return frW; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get glide(){ return glide; },
      get gnS(){ return gnS; },
      get grE(){ return grE; },
      get grF(){ return grF; },
      get grS(){ return grS; },
      get gridP(){ return gridP; },
      get grows(){ return grows; },
      get hOf(){ return hOf; },
      get halfP(){ return halfP; },
      get halfT(){ return halfT; },
      get handAsk(){ return handAsk; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hnd(){ return hnd; },
      get hsh(){ return hsh; },
      get hyA(){ return hyA; },
      get idAt(){ return idAt; },
      get inP(){ return inP; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isRt(){ return isRt; },
      get isS(){ return isS; },
      get it(){ return it; },
      get it2(){ return it2; },
      get keyRow(){ return keyRow; },
      get keysH(){ return keysH; },
      get keysO(){ return keysO; },
      get keysOf(){ return keysOf; },
      get knA(){ return knA; },
      get l1(){ return l1; },
      get l2X(){ return l2X; },
      get labB(){ return labB; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcd(){ return lcd; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get legs(){ return legs; },
      get lens(){ return lens; },
      get lensE(){ return lensE; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lgA(){ return lgA; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get ln(){ return ln; },
      get lnGS(){ return lnGS; },
      get lnR(){ return lnR; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get lz(){ return lz; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midP(){ return midP; },
      get miniC(){ return miniC; },
      get missB(){ return missB; },
      get missFx(){ return missFx; },
      get missMv(){ return missMv; },
      get mixAdd(){ return mixAdd; },
      get mixB(){ return mixB; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixT(){ return mixT; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get moved(){ return moved; },
      get mqS(){ return mqS; },
      get mxH(){ return mxH; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get nam(){ return nam; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newCb(){ return newCb; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get noS(){ return noS; },
      get numV(){ return numV; },
      get offP(){ return offP; },
      get okQ(){ return okQ; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneSq(){ return oneSq; },
      get oneT(){ return oneT; },
      get oneText(){ return oneText; },
      get only(){ return only; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pathP(){ return pathP; },
      get pctT(){ return pctT; },
      get perT(){ return perT; },
      get perf(){ return perf; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get picOn(){ return picOn; },
      get picOr(){ return picOr; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get polyA(){ return polyA; },
      get posOK(){ return posOK; },
      get preS(){ return preS; },
      get ptsT(){ return ptsT; },
      get putS(){ return putS; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rCm(){ return rCm; },
      get rN(){ return rN; },
      get raD(){ return raD; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rd1(){ return rd1; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rl(){ return rl; },
      get rlF(){ return rlF; },
      get rlN(){ return rlN; },
      get rlS(){ return rlS; },
      get rlX(){ return rlX; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rootKn(){ return rootKn; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sL(){ return sL; },
      get sName(){ return sName; },
      get sameF(){ return sameF; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sd(){ return sd; },
      get sdF(){ return sdF; },
      get sdS(){ return sdS; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get senseQ(){ return senseQ; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get showStory(){ return showStory; },
      get shown(){ return shown; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get side2(){ return side2; },
      get signed(){ return signed; },
      get slK(){ return slK; },
      get sn_(){ return sn_; },
      get splitB(){ return splitB; },
      get sq2(){ return sq2; },
      get sqA(){ return sqA; },
      get sqB(){ return sqB; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqOut(){ return sqOut; },
      get sqP(){ return sqP; },
      get sqS(){ return sqS; },
      get sqsT(){ return sqsT; },
      get st(){ return st; },
      get stAb(){ return stAb; },
      get stAm(){ return stAm; },
      get stAr(){ return stAr; },
      get stB(){ return stB; },
      get stCb(){ return stCb; },
      get stCl(){ return stCl; },
      get stD(){ return stD; },
      get stDb(){ return stDb; },
      get stEq(){ return stEq; },
      get stEr(){ return stEr; },
      get stG(){ return stG; },
      get stLn(){ return stLn; },
      get stMk(){ return stMk; },
      get stNr(){ return stNr; },
      get stPt(){ return stPt; },
      get stR(){ return stR; },
      get stRd(){ return stRd; },
      get stS(){ return stS; },
      get stSd(){ return stSd; },
      get stSig(){ return stSig; },
      get stSr(){ return stSr; },
      get stTs(){ return stTs; },
      get stWr(){ return stWr; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get still(){ return still; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get sumW(){ return sumW; },
      get sumX(){ return sumX; },
      get swapW(){ return swapW; },
      get tabX(){ return tabX; },
      get tenth(){ return tenth; },
      get tgl(){ return tgl; },
      get third(){ return third; },
      get tickP(){ return tickP; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triA(){ return triA; },
      get tsp(){ return tsp; },
      get tu(){ return tu; },
      get twS(){ return twS; },
      get twoT(){ return twoT; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get upr(){ return upr; },
      get vA(){ return vA; },
      get vD(){ return vD; },
      get vK(){ return vK; },
      get vS(){ return vS; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wEq(){ return wEq; },
      get wN(){ return wN; },
      get wT(){ return wT; },
      get wake(){ return wake; },
      get whenCalc(){ return whenCalc; },
      get whereH(){ return whereH; },
      get wholeS(){ return wholeS; },
      get wichQ(){ return wichQ; },
      get winT(){ return winT; },
      get wkS(){ return wkS; },
      get wrongW(){ return wrongW; },
      get zmE(){ return zmE; },
      get zmG(){ return zmG; },
      get zmR(){ return zmR; },
      get zmS(){ return zmS; }
  };
})(HOOK);
ENG.sc = (function(HOOK){
  "use strict";
  const NOMEM = { getItem:() => null, setItem(){}, removeItem(){} };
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
     THE SHORT CUT: settings
     Every problem is the same three moves: where is the right-angled triangle, which of its squares is missing, and how long is that square's side? After that comes the question that was asked.
     ===================================================================== */
  const STORE = "mmt.shortCut.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Around or across?", 2:"Find the triangle", 3:"Make a triangle", 4:"Not only squares" };
  const SET0 = { tab:1, lev:"sweet", what:true, oth:true, ltr:false, sqs:false };
  const LVW = { sweet:"Sweet", mild:"Mild", med:"Medium", spicy:"Spicy" };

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
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcdef"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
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


  /* ================= relate/sqline.js: a square on the number line (Stage 4 Equations, 28 December 2026) =================
     After parts.js. x is a place on the line. The square stands on the stretch between 0 and x, so its side is how far x is from 0 and its area is x². Both are true to scale.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       sqS  { m:"sq", R, mx, x, al, sl, hd, two, pts, gh, tg }   R: the line goes from −R to R (or lo, hi) · mx the longest side there has to be room for · x where the square is (null: none) · al its area, as words · sl its side
              hd: x can be dragged (G.sl is then the line under the hand) · two:[−3, 3] a square on each side · pts:[{ x, lab, no }] answers under the line · gh:[{ s, lab, at }] dashed squares · tg:{ s, lab } a square of a wanted area
       zmS  { m:"zm", c, rows:[[0, 5], [3, 4], [3.1, 3.2]], n, x, tr, sg, tg, hf, sq }   closing in on a root: one line under another, x below each line and x² above it · n how many rows there will be · tr places tried on the last row
              xq the square of x on the first line · sg:[a, b] the part it is in · tg the wanted area's mark, on every row · hf the halfway mark · sq squares on the first line · nm its name
       cpS  { m:"cp", a, d, lab, tot, one }   a equal squares (or a part 1/d of one) with their area, and one of them picked out · miniC(kind, a) small pictures to choose from
       cvS  { m:"cv", c, R }   the areas stood up side by side: their tops make a curve, and a flat line at c meets it twice, once or never */
  const n9 = v => Math.round(v * 1e9) / 1e9, sqA = v => n9(v * v), nS = v => vs(v, 9), SQC = { f:"#ede9fe", s:"#7c3aed", k:"#5b21b6", t:"#fce7f3", ts:"#db2777", tk:"#9d174d", g:"#dcfce7", gs:"#16a34a", gk:"#14532d" };
  /* pieces with keys: what is in both pictures stays, the rest fades */
  function mixK(sp, A, B, t, op){ const sg = E => JSON.stringify(E.map(s => [s.svg, s.h, s.x, s.y, s.list, s.c])); op = op == null ? 1 : op; Object.keys(A).forEach(k => { if(t < 1 && (!B[k] || sg(A[k]) !== sg(B[k]))) A[k].forEach(s => sp.push(Object.assign({}, s, { k:s.k + "~", o:(s.o == null ? 1 : s.o) * op * (1 - seg(t, 0, .45)), hide:null }))); }); Object.keys(B).forEach(k => { const same = t >= 1 || A[k] && sg(A[k]) === sg(B[k]); B[k].forEach(s => sp.push(Object.assign({}, s, { o:(s.o == null ? 1 : s.o) * op * (same ? 1 : seg(t, .45, 1)) }))); }); }
  const boxR = (x, y, w, h, f, c, sw, d, rx) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}${rx ? ` rx="${rx}"` : ""}/>`;
  const pillS = (k, x, y, h, fs, f, s, c, o) => { const p = txS(k, x, y, h, Object.assign({ fs, bg:f, bc:s, c, fix:true, own:true, z:4 }, o || {})), b = boxOf(p); p.hide = { x0:b.x0 - 5, x1:b.x1 + 5, y0:b.y0, y1:b.y1 }; return p; };

  function sqF(b, M){
    const u = G.u, lo = M.lo == null ? -M.R : M.lo, hi = M.hi == null ? M.R : M.hi, bot = u * 3.6, top = u * 1.7, U = Math.min((b.w - u * 1.4) / (hi - lo), (b.h - bot - top) / M.mx), w = U * (hi - lo), x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - top - M.mx * U) * .45;
    return { U, lo, hi, y, x0, x1:x0 + w, X:v => x0 + (v - lo) * U, V:x => lo + (x - x0) / U };
  }
  /* the square itself, with its unit squares */
  function oneSq(F, x, f, c, k, dash){
    const s = Math.abs(x) * F.U, X0 = F.X(0), l = x < 0 ? X0 - s : X0; if(s < .6) return "";
    let g = ""; if(F.U > 5 && !dash) for(let i = 1; i < Math.abs(x) - 1e-9; i++){ const q = i * F.U, xx = x < 0 ? X0 - q : X0 + q; g += `M${f1(xx)} ${f1(F.y)}V${f1(F.y - s)}M${f1(l)} ${f1(F.y - q)}H${f1(l + s)}`; }
    return boxR(l, F.y - s, s, s, f, c, dash ? 2 : 2.6, dash) + (g ? `<path d="${g}" stroke="${c}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : "");
  }
  function sqLab(sp, key, F, x, al, col, op, small, pair){
    if(!al || op < .02) return; const u = G.u, s = Math.abs(x) * F.U, cx = F.X(x / 2), num = al.replace(/^area /, ""), fit = w => s > w + u * .7; let fs = Math.min(u * (small ? 1.15 : 1.4), 30), h = al; if(!fit(txW(h, fs)) || s < fs * 1.5) h = num;
    const ins = fit(txW(h, fs)) && s > fs * 1.5; if(!ins) h = al; const sd = pair && !ins && txW(h, u * 1.05) > s - 2; sp.push(txS(key, sd ? F.X(0) + (x < 0 ? -4 : 4) : cx, ins ? F.y - s / 2 + fs * .34 : F.y - s - u * .55, h, { fs:ins ? fs : u * 1.05, c:col, a:sd ? x < 0 ? "end" : "start" : "middle", fix:true, own:true, z:3, o:op, halo:!ins }));
  }
  function lineNums(F, fs, sm){ const w = Math.max(txW(nS(Math.ceil(F.lo)), fs), txW(nS(Math.floor(F.hi)), fs)) + 7, st = [1, 2, 5, 10, 20, 50].find(z => z * F.U > w) || 100, L = []; let s = ""; for(let i = Math.ceil(F.lo); i <= F.hi + 1e-9; i++){ const x = F.X(i), big = i % st === 0; s += `<path d="M${f1(x)} ${f1(F.y - (i === 0 ? G.u * .75 : G.u * .3))}V${f1(F.y + (i === 0 ? G.u * .75 : big ? G.u * .42 : G.u * .25))}" stroke="${i === 0 ? COL.ink : COL.line}" stroke-width="${i === 0 ? 3 : 1.8}"/>`; if(big) L.push({ x, y:F.y + G.u * 1.72, h:nS(i), a:"middle" }); if(sm && F.U * sm > 7) for(let j = sm; j < 1 - 1e-9; j += sm) if(i + j < F.hi) s += `<path d="M${f1(F.X(i + j))} ${f1(F.y)}V${f1(F.y + G.u * .2)}" stroke="${COL.soft}" stroke-width="1.3"/>`; } return [s, L]; }
  function sqS(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, mv = (k, d) => A[k] == null && B[k] == null ? d : lerp(A[k] == null ? B[k] : A[k], B[k] == null ? A[k] : B[k], t), M = { R:mv("R", 5), mx:mv("mx", 5) }; if(A.lo != null || B.lo != null) Object.assign(M, { lo:mv("lo", 0), hi:mv("hi", 5) }); const F = sqF(b, M), ky = o.key || "";
    const [ln, L] = lineNums(F, u * .95, B.sm); sp.push(rawS(ky + "sqL", `<path d="M${f1(F.x0 - u * .5)} ${f1(F.y)}H${f1(F.x1 + u * .5)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>${ln}`, { z:2, o:op }), { t:"nums", k:ky + "sqN", list:L, fs:u * .95, o:op, z:1 });
    const parts_ = S1 => { const E = {}; (S1.gh || []).forEach((g, i) => { const s = g.s * F.U, sm = i === 0; E["g" + r6(g.s)] = [rawS(ky + "gh" + r6(g.s), oneSq(F, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), txS(ky + "gl" + r6(g.s), sm ? F.X(0) + u * .55 : F.X(g.s), sm ? F.y - u * .75 : F.y - s - u * .5, g.lab, { fs:u * 1.05, c:"#475569", a:sm ? "start" : "end", fix:true, own:true, z:3 })]; });
      if(S1.tg){ const g = S1.tg, q = []; sqLab(q, ky + "tgl", F, g.s, g.lab, SQC.tk, 1); E.tg = [rawS(ky + "tg", oneSq(F, g.s, SQC.t, SQC.ts, 0), { z:0 })].concat(q); }
      if(S1.two) S1.two.forEach(v => { const q = []; sqLab(q, ky + "twl" + (v < 0 ? "n" : "p"), F, v, S1.al2, SQC.gk, 1, false, S1.two.length > 1); E["w" + r6(v)] = [rawS(ky + "tw" + (v < 0 ? "n" : "p"), oneSq(F, v, SQC.g, SQC.gs, 0), { z:0 })].concat(q); });
      const P = S1.pts || [], close = P.length > 1 && F.X(P[1].x) - F.X(P[0].x) < txW(P[0].lab, u * 1.05) / 2 + txW(P[1].lab, u * 1.05) / 2 + u * 1.3; P.forEach((p, i) => { const x = F.X(p.x), no = p.no, dx = close ? (i ? 1 : -1) * (txW(p.lab, u * 1.05) / 2 + u * .5 - Math.min(u, Math.abs(p.x) * F.U)) : 0; E["p" + r6(p.x) + p.lab + (no ? "n" : "")] = [no ? rawS(ky + "pd" + i, `<path d="M${f1(x - u * .42)} ${f1(F.y - u * .42)}l${f1(u * .84)} ${f1(u * .84)}m0 ${f1(-u * .84)}l${f1(-u * .84)} ${f1(u * .84)}" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/>`, { z:3 }) : dotS(ky + "pd" + i, [x, F.y], COL.ans, u * .42, { z:3 }), pillS(ky + "pl" + i, (w => clamp(x + dx, b.x + w, b.x + b.w - w))(txW(p.lab, u * 1.05) / 2 + u * .4), F.y + u * 2, p.lab, u * 1.05, no ? "#f1f5f9" : "#dcfce7", no ? "#cbd5e1" : "#86efac", no ? "#64748b" : "#14532d")]; });
      if(S1.say) E.say = [txS(ky + "say", b.x + b.w / 2, b.y + u * 1.25, S1.say, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
      return E; };
    mixK(sp, A === B ? {} : parts_(A), parts_(B), A === B ? 1 : t, op);
    /* the square at x: it slides from one place to the other, and its numbers are only there when it is still */
    const xa = A.x == null ? B.x : A.x, xb = B.x == null ? A.x : B.x; if(xb != null){
      const x = lerp(xa, xb, t), qa = A.x == null ? seg(t, .3, .9) : B.x == null ? 1 - seg(t, .1, .7) : 1, go = Math.abs(xa - xb) > 1e-9, la = go ? 1 - seg(t, 0, .15) : 1, lb = go ? seg(t, .85, 1) : 1; sp.push(rawS(ky + "sq", oneSq(F, x, SQC.f, SQC.s, 0), { z:0, o:op * qa }));
      const lab = (M1, xx, q, z) => { if(q < .02) return; sqLab(sp, ky + "sqA" + z, F, xx, M1.al, SQC.k, op * q * qa); if(M1.sl && Math.abs(xx) * F.U > u * 1.5) sp.push(txS(ky + "sqS" + z, F.X(xx) + (xx < 0 ? -1 : 1) * u * .5, F.y - Math.abs(xx) * F.U / 2 + u * .35, M1.sl, { fs:u * 1.05, c:SQC.k, a:xx < 0 ? "end" : "start", fix:true, own:true, z:3, o:op * q * qa })); if(M1.xl !== false) { const h = M1.xl || `~x~ = ${nS(xx)}`, w = txW(h, u * 1.05) / 2 + u * .4, px = clamp(F.X(xx), b.x + w, b.x + b.w - w), low = (M1.pts || []).some(p => Math.abs(F.X(p.x) - px) < w + txW(p.lab, u * 1.05) / 2 + u * .5); sp.push(pillS(ky + "sqX" + z, px, F.y + u * (low ? 3.2 : 1.86), h, u * 1.05, "#f5f3ff", "#c4b5fd", SQC.k, { o:op * q * qa })); } };
      if(!go) { const same = A.al === B.al && A.sl === B.sl; if(same || t >= 1) lab(B, xb, 1, ""); else { lab(A, xa, 1 - seg(t, 0, .5), "a"); lab(B, xb, seg(t, .5, 1), ""); } } else { lab(A, xa, la, "a"); lab(B, xb, lb, ""); }
      if(B.hd && t >= 1){ sp.push(hdlS(ky + "sqH", [F.X(xb), F.y], COL.live, u * .56)); } else sp.push(dotS(ky + "sqD", [F.X(x), F.y], SQC.s, u * .42, { o:op * qa, z:4 }));
    }
    if(B.hd && t >= 1 && op === 1) G.sl = { F, y:F.y, x:xb, h:Math.abs(xb) * F.U };
    return F;
  }

  /* ---------------- closing in: rows of lines, each one ten times closer ---------------- */
  const dpR = r => { const w = r[1] - r[0]; return w > 1.5 ? 0 : w > .5 ? 1 : w > .05 ? 2 : w > .005 ? 3 : 4; }, stR = r => { const w = r[1] - r[0]; return w > 1.5 ? 1 : n9(w / 10); }, fxT = (v, r) => { const d = dpR(r), s = Math.abs(v).toFixed(d); return (v < 0 ? MINUS : "") + (Math.abs(v - r[0]) < 1e-9 || Math.abs(v - r[1]) < 1e-9 ? String(+s) : s); };
  function zmG(b, M){
    const u = G.u, n = M.rows.length, big = M.sq ? b.h * (n > 2 ? .3 : n > 1 ? .42 : .64) : 0, rh = (b.h - big) / n, mL = u * 3.7, mR = u * 1.7, x0 = b.x + mL, x1 = b.x + b.w - mR;
    return M.rows.map((r, i) => { let X0 = x0, X1 = x1; const y = b.y + big + rh * i + (i === 0 && M.sq ? Math.min(rh - u * 2.1, u * (n > 1 ? 1.4 : 2)) : Math.min(rh - u * 2.1, Math.max(u * 3.7, rh * .6))); if(i === 0 && M.sq){ const U = Math.min((x1 - x0) / (r[1] - r[0]), (y - b.y - u * 1.9) / Math.sqrt(M.c) * (Math.sqrt(M.c) / Math.max(Math.sqrt(M.c), M.gm || 0))), w = U * (r[1] - r[0]); X0 = x0 + (x1 - x0 - w) / 2; X1 = X0 + w; } return { r, i, y, x0:X0, x1:X1, U:(X1 - X0) / (r[1] - r[0]), X:v => X0 + (v - r[0]) / (r[1] - r[0]) * (X1 - X0), V:x => r[0] + (x - X0) / (X1 - X0) * (r[1] - r[0]) }; });
  }
  const zmR = f => Object.assign(f, { U:(f.x1 - f.x0) / (f.r[1] - f.r[0]), X:v => f.x0 + (v - f.r[0]) / (f.r[1] - f.r[0]) * (f.x1 - f.x0), V:x => f.r[0] + (x - f.x0) / (f.x1 - f.x0) * (f.r[1] - f.r[0]) });
  function zmE(b, M, F){
    F = F || zmG(b, M); const u = G.u, E = {}, rt = (M.neg ? -1 : 1) * Math.sqrt(M.c), fs = u * .92, cA = v => sqA(v) < M.c ? "#1d4ed8" : sqA(v) > M.c ? "#c2410c" : COL.ans;
    F.forEach((f, i) => {
      const last = i === F.length - 1, st = stR(f.r), N = Math.round((f.r[1] - f.r[0]) / st), px = f.U * st, wL = Math.max(...[f.r[0], f.r[1]].map(v => txW(fxT(v + (dpR(f.r) ? st : 0), f.r), fs))) + 5, every = px > wL ? 1 : px * 2 > wL ? 2 : 5; let s = `<path d="M${f1(f.x0 - u * .35)} ${f1(f.y)}H${f1(f.x1 + u * .35)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const L = [];
      for(let j = 0; j <= N; j++){ const v = n9(f.r[0] + j * st), x = f.X(v), e = j === 0 || j === N || v === 0; s += `<path d="M${f1(x)} ${f1(f.y - u * (e ? .5 : .28))}V${f1(f.y + u * (e ? .5 : .28))}" stroke="${e ? COL.line : COL.soft}" stroke-width="${e ? 2.6 : 1.6}"/>`; if(j % every === 0 && (N - j >= every || j === N) || j === N) L.push({ x, y:f.y + u * 1.55, h:fxT(v, f.r), a:"middle" }); }
      E["r" + i] = [rawS("zr" + i, s, { z:2 }), { t:"nums", k:"zn" + i, list:L, fs, z:1, x:f.x0 }, txS("zx" + i, i === 0 && M.sq ? f.x0 - u * 1.1 : b.x + u * 1.6, f.y + u * 1.55, "~x~", { fs:u * 1.02, c:COL.times, a:"end", fix:true, own:true, z:3 }), ...(i === 0 && M.sq ? [] : [txS("zA" + i, b.x + u * 1.9, f.y - u * .95, "~x~^{2}", { fs:u * 1.02, c:COL.tealD, a:"end", fix:true, own:true, z:3 })])];
      /* the areas above the line: the two ends, and every place that was tried */
      const T = i === 0 && M.sq ? [] : [...new Set([f.r[0], f.r[1]].concat(last ? (M.tr || []).concat(M.x == null ? [] : [M.x], M.sg || []) : F[i + 1] ? F[i + 1].r : []).map(n9))].filter(v => !(last && M.hf === v) && v >= f.r[0] - 1e-9 && v <= f.r[1] + 1e-9).sort((a, c) => a - c); let pv = -1e9, up = 0;
      T.forEach(v => { const h = nS(sqA(v)), w = txW(h, fs), sd = last && M.sg ? v === n9(M.sg[0]) ? -1 : v === n9(M.sg[1]) ? 1 : 0 : last && M.tg && Math.abs(f.X(v) - f.X(rt)) < w / 2 + 5 ? Math.sign(v - rt) : 0, x = f.X(v) + sd * (w / 2 - u * .25); if(x - w / 2 < pv + 5){ up = up ? 0 : 1; } else up = 0; if(!up) pv = x + w / 2; if(up && last && M.hf != null) return; E["a" + i + "_" + v + (up ? "u" : "")] = [txS("za" + i + "_" + v, x, f.y - u * (.95 + up * 1.1), h, { fs, c:cA(v), fix:true, own:true, z:3 })].concat(up ? [rawS("zq" + i + "_" + v, `<path d="M${f1(x)} ${f1(f.y - u * 1.9)}V${f1(f.y - u * .5)}" stroke="#cbd5e1" stroke-width="1.2"/>`, { z:0 })] : []); });
      const sg = last ? M.sg : F[i + 1] && F[i + 1].r; if(sg) E["s" + i + "_" + sg[0] + "_" + sg[1]] = [rawS("zs" + i, `<path d="M${f1(f.X(sg[0]))} ${f1(f.y)}H${f1(f.X(sg[1]))}" stroke="${SQC.ts}" stroke-opacity=".5" stroke-width="${f1(u * .62)}"/>`, { z:1 })];
      if(!last){ const g = F[i + 1], a = f.X(g.r[0]), c = f.X(g.r[1]), y1 = f.y + u * 2, y2 = g.y - u * 2.1; if(y2 > y1 + 3) E["z" + i] = [rawS("zz" + i, `<path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}H${f1(g.x1)}L${f1(c)} ${f1(y1)}Z" fill="${SQC.ts}" fill-opacity=".07"/><path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}M${f1(c)} ${f1(y1)}L${f1(g.x1)} ${f1(y2)}" stroke="${SQC.ts}" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>`, { z:0 })]; }
      if(M.tg && rt >= f.r[0] - 1e-9 && rt <= f.r[1] + 1e-9 && !(i === 0 && M.sq)){ const x = f.X(rt), h = M.nm && last ? M.nm : null; E["t" + i + (h || "")] = [rawS("zt" + i, `<path d="M${f1(x)} ${f1(f.y - u * 2.75)}V${f1(f.y + u * .55)}" stroke="${SQC.ts}" stroke-width="2.8"/>`, { z:3 }), pillS("zp" + i, clamp(x, f.x0, f.x1), f.y - u * 3, nS(M.c), u * .98, SQC.t, "#f9a8d4", SQC.tk)].concat(h ? [pillS("zh" + i, x, f.y + u * 1.72, h, u * 1.02, SQC.t, "#f9a8d4", SQC.tk)] : []); }
      if(last && M.hf != null){ const x = f.X(M.hf), h = nS(sqA(M.hf)); E["h" + i] = [rawS("zf" + i, `<path d="M${f1(x)} ${f1(f.y - u * 1.75)}V${f1(f.y + u * .7)}" stroke="${COL.times}" stroke-width="2.6" stroke-dasharray="4 3"/>`, { z:3 }), pillS("zg" + i, x, f.y - u * 2.02, h, u * .92, "#f5f3ff", "#c4b5fd", SQC.k), pillS("zk" + i, x, f.y + u * 1.62, nS(M.hf), u * .92, "#f5f3ff", "#c4b5fd", SQC.k)]; }
      if(last && M.mk) M.mk.forEach((v, j) => { E["m" + v] = [dotS("zm" + j, [f.X(v), f.y], COL.times, u * .36, { z:3 })]; });
      if(last && M.x != null){ const x = f.X(M.x); E["x"] = [M.hd ? hdlS("zH", [x, f.y], COL.live, u * .52) : dotS("zD", [x, f.y], SQC.s, u * .4, { z:4 }), pillS("zX", x, f.y + u * 1.62, fxT(M.x, f.r), u * .98, "#f5f3ff", "#c4b5fd", SQC.k)]; if(M.hd) G.sl = { F:f, y:f.y, x:M.x, h:0 }; }
      if(i === 0 && M.sq && M.xq && M.x != null && !(M.tq && M.x === 0)){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; sqLab(q, "zXl", S0, M.x, `area ${nS(sqA(M.x))}`, SQC.k, 1); E.xq = [rawS("zXq", oneSq(S0, M.x, SQC.f, SQC.s, 0), { z:0 })].concat(q); }
      if(i === 0 && M.sq){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; (M.gh || []).forEach((g, j) => { E["g" + g.s] = [rawS("zgh" + j, oneSq(S0, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), j === 0 ? txS("zgl0", S0.X(0) + u * .45, f.y - u * .55, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 }) : txS("zgl1", S0.X(g.s) + u * .4, f.y - g.s * S0.U + u * .75, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 })]; }); if(M.tq && M.xq && M.x != null) E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), "none", SQC.ts, 0, "7 5"), { z:1 })]; else if(M.tq){ sqLab(q, "zql", S0, Math.sqrt(M.c), `area ${nS(M.c)}`, SQC.tk, 1, true); E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), SQC.t, SQC.ts, 0), { z:0 })].concat(q); } }
    });
    return E;
  }
  /* the rows that are in both pictures glide to their new places */
  function zmS(sp, b, A, B, t, o){
    if(A === B || t >= 1){ mixK(sp, {}, zmE(b, B), 1, o && o.o); return; }
    const FA = zmG(b, A), FB = zmG(b, B), mix = (P, Q) => P.map((f, i) => { const g = Q[i]; if(!g || g.r[0] !== f.r[0] || g.r[1] !== f.r[1]) return f; const [a, c] = P === FA ? [f, g] : [g, f]; return zmR(Object.assign({}, f, { y:lerp(a.y, c.y, t), x0:lerp(a.x0, c.x0, t), x1:lerp(a.x1, c.x1, t) })); }); mixK(sp, zmE(b, Object.assign({}, A, { hd:false }), mix(FA, FB)), zmE(b, B, mix(FB, FA)), t, o && o.o);
  }

  /* ---------------- equal squares ---------------- */
  function cpG(b, M){ const u = G.u, d = M.d || 0, n = d ? 1 : M.a, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min((b.w - u * 2) / (cols * 1.1), (b.h - u * 6.4) / (rows * 1.1), u * (d ? 15 : 9.5)), g = s * .1, w = cols * s + (cols - 1) * g, h = rows * s + (rows - 1) * g, x0 = b.x + (b.w - w) / 2, y0 = b.y + u * 3.2 + Math.max(0, (b.h - u * 6.4 - h) / 2); return { s, g, w, h, x0, y0, n, d, P:Array.from({ length:n }, (_, i) => [x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g)]) }; }
  function cpE(b, M){
    const u = G.u, g = cpG(b, M), E = {}, fs = Math.min(u * 1.7, g.s * .34);
    if(g.d){ const w = g.s / g.d, all = M.one, [x, y] = g.P[0]; E["d" + (all ? 1 : 0)] = [rawS("cd", boxR(x, y, g.s, g.s, all ? SQC.f : "#fff", SQC.s, 2.6, all ? "" : "7 5") + boxR(x, y, w, g.s, SQC.f, SQC.s, 2.6) + Array.from({ length:g.d - 1 }, (_, i) => `<path d="M${f1(x + w * (i + 1))} ${f1(y)}V${f1(y + g.s)}" stroke="${SQC.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`).join(""), { z:1 }), all ? txS("cl", x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:SQC.k, fix:true, own:true, z:3, bg:"#ede9fe" }) : txS("cl", x + w / 2, y + g.s / 2 + fs * .35, M.lab, { fs:Math.min(fs, w * .5), c:SQC.k, fix:true, own:true, z:3 })]; }
    else g.P.forEach(([x, y], i) => { const off = M.one && i > 0; E["c" + i + (off ? "o" : "") + M.lab] = [rawS("cq" + i, boxR(x, y, g.s, g.s, off ? "#f8fafc" : SQC.f, off ? COL.faint : SQC.s, off ? 2 : 2.6, off ? "6 5" : ""), { z:1 }), txS("ct" + i, x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:off ? COL.soft : SQC.k, fix:true, own:true, z:3, halo:false })]; });
    if(M.tot){ const y = g.y0 - u * .75, x0 = g.x0, x1 = g.d && !M.one ? g.x0 + g.s / g.d : g.x0 + (M.one && !g.d ? g.s : g.w); E["t" + M.tot + (M.one ? 1 : 0)] = [rawS("cb", `<path d="M${f1(x0)} ${f1(y + u * .4)}V${f1(y)}H${f1(x1)}V${f1(y + u * .4)}" stroke="${COL.soft}" stroke-width="2.2" fill="none"/>`, { z:1 }), txS("cT", Math.max((x0 + x1) / 2, b.x + txW(M.tot, u * 1.25) / 2 + 4), y - u * .55, M.tot, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3 })]; }
    if(M.cap) E["k" + M.cap] = [txS("cC", b.x + b.w / 2, g.y0 + g.h + u * 1.9, M.cap, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
    return E;
  }
  const cpS = (sp, b, A, B, t, o) => mixK(sp, A === B || t >= 1 ? {} : cpE(b, A), cpE(b, B), A === B ? 1 : t, o && o.o);
  /* small ones to choose from: n equal squares, one square n times as wide, a strip n wide and x high, part of a square */
  function miniC(kind, n, w, h){
    w = w || 210; h = h || 74; const c = SQC.s, T = (x, y, s, fs) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs}" text-anchor="middle" style="font-family:var(--mathFont);font-weight:700" fill="${SQC.k}">${s}</text>`, x2 = `<tspan font-style="italic">x</tspan><tspan dy="-.42em" font-size=".66em">2</tspan>`, xi = `<tspan font-style="italic">x</tspan>`; let s = "";
    if(kind === "sqs"){ const a = Math.min(h * .62, (w - 12) / (n * 1.14)), W = n * a * 1.14 - a * .14, x0 = (w - W) / 2, y = (h - a) / 2; for(let i = 0; i < n; i++) s += boxR(x0 + i * a * 1.14, y, a, a, SQC.f, c, 2) + (a > 17 ? T(x0 + i * a * 1.14 + a / 2, y + a / 2 + 5, x2, Math.min(16, a * .52).toFixed(1)) : ""); }
    else if(kind === "big"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + a * i / n)} ${f1(y)}V${f1(y + a)}M${f1(x)} ${f1(y + a * i / n)}H${f1(x + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; s += T(x + a / 2, h - 1, n + xi, 13) + T(x + a + 14, y + a / 2 + 4, n + xi, 13); }
    else if(kind === "strip"){ const W = Math.min(w * .7, 26 * n), a = h * .2, x = (w - W) / 2, y = h * .32; s += boxR(x, y, W, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + W * i / n)} ${f1(y)}V${f1(y + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; for(let i = 0; i < n; i++) s += T(x + W * (i + .5) / n, y + a + 15, xi, 14); s += T(x - 10, y + a / 2 + 5, "1", 13); }
    else if(kind === "part"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y, a / n, a, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    else { const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y + a - a / n, a / n, a / n, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  }

  /* ---------------- the areas stood up ---------------- */
  function cvS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, u = G.u, M = B, R = M.R, top = Math.max(R * R, M.c * 1.08), lo = Math.min(0, M.c * 1.5), H = b.h - u * 4.6, k = H / (top - lo), U = (b.w - u * 3.4) / (2 * R), cx = b.x + b.w / 2 + u * .4, y0 = b.y + u * 1.8 + top * k, X = v => cx + v * U, Y = a => y0 - a * k, n = Math.floor(R), st = U * 1 > u * 1.7 ? 1 : 2; let s = "";
    for(let i = -n; i <= n; i++){ const h = i * i * k * seg(t, .1 + .3 * Math.abs(i) / (n + 1), .6 + .3 * Math.abs(i) / (n + 1)); if(i) s += boxR(X(i) - U * .3, y0 - h, U * .6, h, SQC.f, SQC.s, 1.8); }
    s += `<path d="M${f1(X(-R))} ${f1(y0)}H${f1(X(R))}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; sp.push(rawS("cvB", s, { z:0, o:op })); const L = []; for(let i = -n; i <= n; i++) if(i % st === 0) L.push({ x:X(i), y:y0 + u * 1.5, h:nS(i), a:"middle" }); sp.push({ t:"nums", k:"cvN", list:L, fs:u * .95, o:op, z:1 });
    const q = seg(t, .6, 1), P = []; for(let i = 0; i <= 80; i++){ const x = lerp(-R, R, i / 80); P.push([X(x), Y(x * x)]); } sp.push(plS("cvC", P, COL.times, { sw:3.4, z:2, soft:true, o:op * q }));
    sp.push(rawS("cvL", `<path d="M${f1(X(-R))} ${f1(Y(M.c))}H${f1(X(R))}" stroke="${SQC.ts}" stroke-width="3"/>`, { z:2, o:op * q }), txS("cvT", M.c < 0 ? X(-R) : X(0), Y(M.c) - u * (M.c ? .55 : 1.5), `area ${nS(M.c)}`, { fs:u * 1.05, c:SQC.tk, a:M.c < 0 ? "start" : "middle", fix:true, own:true, z:3, o:op * q }));
    if(M.c >= 0){ const r = Math.sqrt(M.c); (r > 1e-9 ? [-r, r] : [0]).forEach((v, i) => { const lb = M.labs ? M.labs[i] : nS(v); sp.push(dotS("cvD" + i, [X(v), Y(M.c)], COL.ans, u * .42, { z:3, o:op * q }), rawS("cvG" + i, `<path d="M${f1(X(v))} ${f1(Y(M.c))}V${f1(y0)}" stroke="${COL.ans}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:2, o:op * q }), pillS("cvP" + i, X(v) + (r > 1e-9 && 2 * r * U < txW(lb, u * 1.02) + u * 1.4 ? (i ? 1 : -1) * (txW(lb, u * 1.02) / 2 + u * .5 - r * U) : 0), y0 + u * 1.6, lb, u * 1.02, "#dcfce7", "#86efac", "#14532d", { o:op * q })); }); }
  }


  /* ================= relate/dots.js: squares on a grid and on dots (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js and sqline.js. A length is written on an edge, in cm. An area is written inside a shape, in cm². Everything is true to scale unless it says so.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       grS  { m:"gr", wd, rs, s, cell, sb, al, rows, rt, gh, blk, dc, hd }   an upright square with a side of s. wd: the longest side there has to be room for · rs room beside it, in cm
              cell the 1 cm squares are drawn · sb its side, as words (on two edges) · al its area, as words · rows how many rows have been counted · hd the corner can be dragged (G.cg is then the square under the hand)
              rt:{ w, h, al, sb, sl } a shape beside it · gh:[{ s, lab, at:"r" in the corner | "t" above | "i" inside }] dashed squares · blk:{ d, k, n } k by k smaller squares with a side of d, n of them picked out · dc:{ w, f, L:[main, side strip, top strip, corner] } its four parts when the side is w + f
       gnS  { m:"gn", n, d, L:[square, strip, strip, corner], tot }   one more on each side (d 1), or one less (d −1); not to scale, and it says so
       twS  { m:"tw", s, p, al, sl }   two equal squares: p 0 as they are, 1 cut along a diagonal, 2 the four pieces make one square
       dtS  { m:"dt", nx, ny, ox, oy, a, b, … }   a square on dots 1 cm apart: its side goes a across and b up from the dot (ox, oy)
              gl grid lines · ru how far across and up, ri the same on a triangle that has swung in · al its area · sl its side · sq false: only its side · bx the upright square around it, bs the side of that, ba its area · tr the four corner triangles, tl the area of each · out they are taken away
              rc the rectangle one of them is half of · sw 0 → 1 they swing in, half a turn about the middle of each side · md the area of the square left in the middle · hd its corner can be dragged (G.dg) · ch:{ lo, hi, got:{ area:[a, b] }, on, no } the areas made so far */
  const cmL = v => `${nS(v)} cm`, cmA = v => `${nS(v)} cm²`, LNC = { a:COL.start, b:COL.step }, TRC = { f:"#ffe4e6", s:"#e11d48", k:"#9f1239" }, TGC = { f:"#fef3c7", s:"#d97706", k:"#92400e" };
  const pathP = (P, f, c, sw, d) => `<path d="M${P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${f}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  const halfT = (p, c, t) => { const r = t * Math.PI, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; }, midP = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  /* an area, as large as its shape has room for; null when there is no room */
  function areaS(key, x, y, h, w, ht, o){ o = o || {}; const u = G.u, fs = Math.min(o.mx || u * 1.45, w / (txW(h, 1) + .55), ht / 1.35); return fs < Math.max(9.5, u * (o.mn || .66)) ? null : o.bare ? txS(key, x, y + fs * .34, h, Object.assign({ fs, c:SQC.k, fix:true, own:true, z:4 }, o)) : pillS(key, x, y + fs * .32, h, fs, "#fff", o.bc || SQC.s, o.c || SQC.k, Object.assign({}, o)); }
  /* the words that change between two states: the old ones go, then the new ones come */
  const swapW = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .35), "~"); if(b) f(b, seg(t, .55, 1), ""); };

  /* ---------------- an upright square on a grid ---------------- */
  function grF(b, M){
    const u = G.u, mL = txW(M.wl || "10 cm", u * 1.15) + u * 1.1, gp = M.rs ? u * 2.6 : 0, mB = u * (M.bb || 2.2), mT = u * (M.tp || 1.1), H = M.wd, fU = m => Math.max(.5, Math.min((b.w - mL - m - gp) / (M.wd + (M.rs || 0)), (b.h - mB - mT) / H, u * 7)), mR = M.rs ? Math.max(u * .8, u * 2.7 - M.rs * fU(u * .8) / 2) : u * 1.8;
    const U = fU(mR), w = U * (M.wd + (M.rs || 0)) + gp, x0 = b.x + mL + Math.max(0, b.w - mL - mR - w) / 2, y = b.y + b.h - mB - Math.max(0, b.h - mB - mT - H * U) / 2;
    return { U, gp, x0, y, rx:x0 + M.wd * U + gp, X:v => x0 + v * U, Y:v => y - v * U, V:p => Math.max((p[0] - x0) / U, (y - p[1]) / U) };
  }
  function cellP(x0, y0, w, h, U){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x0 + i * U)} ${f1(y0)}V${f1(y0 - h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x0)} ${f1(y0 - i * U)}H${f1(x0 + w * U)}`; return g; }
  function grE(F, M){
    const u = G.u, E = {}, U = F.U, s = M.s, X = F.X, Y = F.Y;
    if(M.gh) M.gh.forEach((g, i) => { const c = g.c || COL.line, q = g.s * U, L = [rawS("ghr" + i, boxR(F.x0, Y(g.s), q, q, "none", c, 2.2, "7 5"), { z:2 })], fs = Math.min(u, Math.max(9.6, U * .62)); if(g.lab && (g.at === "t" || g.at === "i" || U > 12)){ const at = g.at || "r"; L.push(at === "t" ? txS("ghl" + i, X(g.s), Y(g.s) - u * .42, g.lab, { fs:u, a:"end", c, fix:true, own:true }) : at === "i" ? txS("ghl" + i, X(0) + u * .5, Y(g.s) + u * 1.2, g.lab, { fs:u, a:"start", c, fix:true, own:true }) : txS("ghl" + i, X(g.s) - U * .5, Y(g.s - .5) + fs * .35, g.lab, { fs, c, fix:true, own:true })); } E["gh" + g.s] = L; });
    if(M.rt){ const r = M.rt, w = r.w * U, h = r.h * U, x = M.s == null ? F.rx : X(M.s) + F.gp, fs = Math.min(u * 1.1, 28); E.rt = [rawS("rtB", boxR(x, F.y - h, w, h, TGC.f, TGC.s, 2.6) + (M.cell && U > 6 ? `<path d="${cellP(x, F.y, r.w, r.h, U)}" stroke="${TGC.s}" stroke-opacity=".4" stroke-width="1.2" fill="none"/>` : ""), { z:1 })];
      if(r.al){ const p = areaS("rtA", x + w / 2, F.y - h / 2, r.al, w, h, { bc:TGC.s, c:TGC.k, mx:u * 1.2 }) || pillS("rtA", x + w / 2, F.y - h - u * .75, r.al, u * 1.05, "#fff", TGC.s, TGC.k); E.rt.push(p); }
      if(r.sb) E.rt.push(txS("rtS", x + w / 2, F.y + u * 1.45, r.sb, { fs, c:COL.ink, fix:true, own:true })); if(r.sl) E.rt.push(txS("rtL", x - u * .45, F.y - h / 2 + fs * .35, r.sl, { fs, a:"end", c:COL.ink, fix:true, own:true })); }
    if(M.blk){ const { d, k, n } = M.blk, D = d * U; let g = ""; for(let j = 0; j < k; j++) for(let i = 0; i < k; i++) if(n == null || j * k + i < n) g += boxR(X(i * d), Y((j + 1) * d), D, D, n == null ? "none" : "rgba(124,58,237,.2)", SQC.s, 2.4); E["blk" + (n == null ? "" : n)] = [rawS("blk", g, { z:2 })];
      if(D > u * 1.3) for(let j = 0; j < k; j++) for(let i = 0; i < k; i++) if(n == null || j * k + i < n) E["blk" + (n == null ? "" : n)].push(txS("bk" + (j * k + i), X((i + .5) * d), Y((j + .5) * d) + Math.min(u * 1.2, D * .4) * .35, String(j * k + i + 1), { fs:Math.min(u * 1.2, D * .42), c:SQC.k, fix:true, own:true })); }
    if(M.dc){ const { w, f, L } = M.dc, W = w * U, D = f * U, C = [["#ede9fe", SQC.s], ["#fef3c7", TGC.s], ["#fef3c7", TGC.s], ["#dcfce7", SQC.gs]], fs = Math.min(u * 1.15, D * .62);
      E.dc = [rawS("dcB", boxR(X(0), Y(w), W, W, C[0][0], C[0][1], 2.2) + boxR(X(w), Y(w), D, W, C[1][0], C[1][1], 2.2) + boxR(X(0), Y(w + f), W, D, C[2][0], C[2][1], 2.2) + boxR(X(w), Y(w + f), D, D, C[3][0], C[3][1], 2.2) + (M.cell && U > 9 ? `<path d="${cellP(X(0), F.y, w + f, w + f, U)}" stroke="${SQC.s}" stroke-opacity=".22" stroke-width="1.1" fill="none"/>` : ""), { z:1 })];
      if(L[0]) E.dc.push(txS("dc0", X(w / 2), Y(w / 2) + u * .5, L[0], { fs:Math.min(u * 1.5, W * .5), c:SQC.k, fix:true, own:true })); const inn = Math.max(...[L[1], L[2]].map(h => h ? txW(h, 1) : 0)) * Math.max(9.6, u * .8) < D - 4, f2 = Math.min(fs, (D - 4) / Math.max(.5, ...[L[1], L[2]].map(h => h ? txW(h, 1) : 0)));
      if(L[1]) E.dc.push(inn ? txS("dc1", X(w + f / 2), Y(w / 2) + f2 * .35, L[1], { fs:f2, c:TGC.k, fix:true, own:true }) : txS("dc1", X(w + f) + u * .45, Y(w / 2) + u * .35, L[1], { fs:u, a:"start", c:TGC.k, fix:true, own:true })); if(L[2]) E.dc.push(inn ? txS("dc2", X(w / 2), Y(w + f / 2) + f2 * .35, L[2], { fs:f2, c:TGC.k, fix:true, own:true }) : txS("dc2", X(w / 2), Y(w + f) - u * .4, L[2], { fs:u, c:TGC.k, fix:true, own:true }));
      if(L[3]) E.dc.push(txW(L[3], u * .72) < D - 3 ? txS("dc3", X(w + f / 2), Y(w + f / 2) + Math.min(u, D / txW(L[3], 1.15)) * .35, L[3], { fs:Math.min(u, D / txW(L[3], 1.15)), c:SQC.gk, fix:true, own:true }) : txS("dc3", X(w + f) + u * .45, Y(w + f / 2) + u * .35, L[3], { fs:u, a:"start", c:SQC.gk, fix:true, own:true })); }
    return E;
  }
  function grS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, F = grF(b, B), at = (p, q) => lerp(p == null ? q : p, q, t), s = A.s == null || B.s == null ? B.s : at(A.s, B.s), U = F.U, z = t >= 1;
    if(s != null){
      const q = s * U, x = F.x0, y = F.y - q, fd = B.dc ? .0 : A.dc && !z ? seg(t, .3, .9) : 1, fd2 = B.dc && !z ? 1 - seg(t, .1, .6) : fd;
      if(fd2 > .01) sp.push(rawS("grB", boxR(x, y, q, q, B.f || SQC.f, SQC.s, 2.8) + (B.cell && U > 6 ? `<path d="${cellP(x, F.y, s, s, U)}" stroke="${SQC.s}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : ""), { z:0, o:op * fd2 }));
      const r0 = A.rows || 0, r1 = B.rows || 0; if(r0 || r1){ const r = z ? r1 : at(r0, r1), n = Math.min(s, r), fs = Math.min(u * 1.02, U * .7); if(n > .01) sp.push(rawS("grR", `<rect x="${f1(x)}" y="${f1(F.y - n * U)}" width="${f1(q)}" height="${f1(n * U)}" fill="${SQC.s}" opacity=".18"/>`, { z:0, o:op })); for(let i = 1; i <= n + 1e-6; i++) sp.push(txS("grc" + i, F.X(s) + u * .4, F.Y(i - .5) + fs * .35, nS(n9(i * s)), { fs, a:"start", c:i === s ? SQC.k : COL.muted, fix:true, own:true, o:op })); }
      const fs = Math.min(u * 1.2, 30); swapW(A.sb, B.sb, t, (h, p, k) => { if(p > .02) sp.push(txS("grS" + k, x + q / 2, F.y + u * 1.5, h, { fs, c:COL.ink, fix:true, own:true, o:op * p }), txS("grT" + k, x - u * .5, F.y - q / 2 + fs * .35, h, { fs, a:"end", c:COL.ink, fix:true, own:true, o:op * p })); });
      swapW(A.al, B.al, t, (h, p, k) => { if(p < .02) return; const a = areaS("grA" + k, x + q / 2, F.y - q / 2, h, q, q, { o:op * p }) || pillS("grA" + k, x + q / 2, y - u * .8, h, u * 1.1, "#fff", SQC.s, SQC.k, { o:op * p }); sp.push(a); });
      if(B.hd && z && op === 1 && !G.card){ G.cg = { F, s, wd:B.wd }; sp.push(hdlS("grH", [F.X(s), F.Y(s)], SQC.s, u * .62)); }
    }
    mixK(sp, grE(F, A), grE(F, B), t, op); if(B.cap) capS(sp, "grC", b.x + b.w / 2, F.y + u * 2.9, B.cap, { o:op });
  }

  /* ---------------- one more, or one less, on each side ---------------- */
  function gnS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, M = B, N = 8, less = M.d < 0, mL = u * 3, mB = u * 3.6, mT = u * 2.4, U = Math.min((b.w - mL - u * 2.6) / (N + 1), (b.h - mB - mT) / (N + 1), u * 2.6), S0 = N * U, T = S0 + U, x0 = b.x + mL + (b.w - mL - u * 2.6 - T) / 2, y0 = b.y + mT + T + Math.max(0, b.h - mB - mT - T) / 2, fs = Math.min(u * 1.15, U * .72), L = M.L || [], G1 = {}, C = less ? TRC : TGC, dash = "6 5";
    const E = Q => { const e = {}, l = Q.L || []; 
      const add = (k, h, x, y, f, c) => { if(h) e["l" + k + h] = [txS("gn" + k, x, y + f * .35, h, { fs:f, c, fix:true, own:true })]; }; add(0, l[0], x0 + S0 / 2, y0 - S0 / 2, u * 1.5, SQC.k); if(Q.ex !== 0){ add(1, l[1], x0 + S0 + U / 2, y0 - S0 / 2, fs, C.k); add(2, l[2], x0 + S0 / 2, y0 - S0 - U / 2, fs, C.k); if(!less) add(3, l[3], x0 + S0 + U / 2, y0 - S0 - U / 2, fs, SQC.gk); }
      return e; };
    void G1; void L; const eA = A.ex === 0 ? 0 : 1, ex = lerp(eA, M.ex === 0 ? 0 : 1, t), bx = (id, x, y, w, h, f, k, d, g) => { if(g > .01) sp.push(rawS(id, boxR(x, y, w, h, f, k, 2.2, d), { z:1, o:op * Math.min(1, g * 2.2) })); }, g1 = seg(ex, 0, .5), g2 = seg(ex, .2, .7), g3 = seg(ex, .65, 1), far = U * 1.6;
    /* the strips slide on, one beside the square and one on top, and then the corner drops into the gap */
    if(less){ bx("gnR", x0 + S0, y0 - T, U, T, C.f, C.s, dash, 1); bx("gnU", x0, y0 - T, S0, U, C.f, C.s, dash, 1); } else { bx("gnR", x0 + S0 + far * (1 - ease(g1)), y0 - S0, U, S0, C.f, C.s, "", g1); bx("gnU", x0, y0 - T - far * (1 - ease(g2)), S0, U, C.f, C.s, "", g2); bx("gnC", x0 + S0 + far * .6 * (1 - ease(g3)), y0 - T - far * .6 * (1 - ease(g3)), U, U, SQC.g, SQC.gs, "", g3); }
    sp.push(rawS("gnB", boxR(x0, y0 - S0, S0, S0, SQC.f, SQC.s, 2.8), { z:1, o:op }));
    mixK(sp, E(A), E(B), eA === (M.ex === 0 ? 0 : 1) ? t : seg(t, .75, 1), op); const nm = less ? [nS(M.n - 1), "1"] : [nS(M.n), "1"], one = ex > .75, o1 = op * seg(ex, .75, 1); sp.push(txS("gnx", x0 + S0 / 2, y0 + u * 1.5, nm[0], { fs:u * 1.15, fix:true, own:true, o:op }), txS("gny", x0 - u * .5, y0 - S0 / 2 + u * .4, nm[0], { fs:u * 1.15, a:"end", fix:true, own:true, o:op })); if(one) sp.push(txS("gnx1", x0 + S0 + U / 2, y0 + u * 1.5, nm[1], { fs:u * 1.15, fix:true, own:true, o:o1 }), txS("gny1", x0 - u * .5, y0 - S0 - U / 2 + u * .4, nm[1], { fs:u * 1.15, a:"end", fix:true, own:true, o:o1 }));
    capS(sp, "gnc", b.x + b.w / 2, y0 + u * 3, "Not drawn to scale", { fs:u * .9, o:op });
  }

  /* ---------------- two equal squares make one ---------------- */
  function twS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, s = B.s, p = A.p == null ? B.p : lerp(A.p, B.p, t), g = .35 * s, c = s * Math.SQRT2, mB = u * 2.6, mT = u * 2, U = Math.min((b.w - u * 5) / (2 * s + g), (b.h - mB - mT) / c, u * 14 / s), cx = b.x + b.w / 2, y0 = b.y + mT + (b.h - mB - mT + c * U) / 2, w = (2 * s + g) * U, x1 = cx - w / 2, q = s * U, x2 = x1 + q + g * U, yb = y0 - (c * U - q) / 2, m = ease(clamp(p - 1, 0, 1)), C = [cx, y0 - c * U / 2], H = c * U / 2;
    /* a piece: where its right angle is, which way the middle of its long side is from there, and where that has to go */
    const P = [[[x1 + q, yb], 135, 180], [[x1, yb - q], 315, 360], [[x2 + q, yb], 135, 90], [[x2, yb - q], 315, 270]], F = [SQC.f, "#ddd6fe", "#dbeafe", "#bfdbfe"], K = [SQC.s, SQC.s, COL.start, COL.start]; let svg = "";
    if(p < 1 - 1e-9 || (p <= 1 && m === 0)){ svg += boxR(x1, yb - q, q, q, SQC.f, SQC.s, 2.6) + boxR(x2, yb - q, q, q, "#dbeafe", COL.start, 2.6); }
    if(p > .02){ if(m === 0){ const cu = clamp(p, 0, 1); [[x1, SQC.s], [x2, COL.start]].forEach(([x, k]) => { svg += `<path d="M${f1(x)} ${f1(yb)}L${f1(x + q * cu)} ${f1(yb - q * cu)}" stroke="${k}" stroke-width="3" stroke-dasharray="8 6" fill="none"/>`; }); } else svg = ""; }
    if(m > 0) svg = P.map(([R, a0, a1], i) => { const an = lerp(a0, a1, m) * Math.PI / 180, r = [lerp(R[0], C[0], m), lerp(R[1], C[1], m)], hx = Math.cos(an), hy = -Math.sin(an), M0 = [r[0] + hx * H, r[1] + hy * H]; return pathP([r, [M0[0] - hy * H, M0[1] + hx * H], [M0[0] + hy * H, M0[1] - hx * H]], F[i], K[i], 2.4); }).join("");
    sp.push(rawS("twB", svg, { z:1, o:op })); const fs = Math.min(u * 1.2, 30), e0 = 1 - seg(p, 1, 1.25), e2 = seg(p, 1.75, 2);
    if(e0 > .02){ sp.push(txS("tw1", x1 + q / 2, yb + u * 1.5, cmL(s), { fs, fix:true, own:true, o:op * e0 }), txS("tw2", x2 + q / 2, yb + u * 1.5, cmL(s), { fs, fix:true, own:true, o:op * e0 })); if(B.a1) [x1, x2].forEach((x, i) => sp.push(pillS("twa" + i, x + q / 2, yb - q / 2 + u * .4, B.a1, u * 1.1, "#fff", i ? COL.start : SQC.s, i ? "#1e3a8a" : SQC.k, { o:op * e0 }))); }
    if(e2 > .02){ if(B.al) sp.push(pillS("twA", C[0], C[1] + u * .45, B.al, u * 1.35, "#fff", SQC.s, SQC.k, { o:op * e2 })); if(B.sl) sp.push(txS("twS", C[0], y0 + u * 1.55, B.sl, { fs, c:COL.ink, fix:true, own:true, o:op * e2 })); }
    if(B.dg && m === 0) sp.push(txS("twD", x1 + q * .5 - u * .5, yb - q * .5 - u * .5, B.dg, { fs:u * 1.05, a:"end", c:SQC.k, fix:true, own:true, o:op, rot:0 }));
  }

  /* ---------------- a square on dots ---------------- */
  function dtF(b, M){
    const u = G.u, mL = u * 1.6, mB = u * 2.4, mT = u * (M.mt || 1.9), h = b.h - mB - mT, fR = m => Math.min((b.w - mL - m) / M.nx, h / M.ny, u * 5); let mR = u * (M.mr || 1.6);
    /* room on its right for what is written there (nd) */
    if(M.nd) for(let i = 0; i < 4; i++){ const s = u * M.nd - mR - (M.nx - M.ox - M.a) * fR(mR); if(s > 0) mR += s; } const w = b.w - mL - mR, U = fR(mR), nx = Math.max(M.nx, Math.floor(w / U + .02)), ny = Math.max(M.ny, Math.floor(h / U + .02)), dx = Math.floor((nx - M.nx) / 2), dy = Math.floor((ny - M.ny) / 2), x0 = b.x + mL + (w - nx * U) / 2 + dx * U, y0 = b.y + mT + h - (h - ny * U) / 2 - dy * U;
    return { U, X:x => x0 + x * U, Y:y => y0 - y * U, P:(x, y) => [x0 + x * U, y0 - y * U], V:p => [(p[0] - x0) / U, (y0 - p[1]) / U], lo:[-dx, -dy], hi:[nx - dx, ny - dy] };
  }
  const sqP = M => { const { ox, oy, a, b } = M; return [[ox, oy], [ox + a, oy + b], [ox + a - b, oy + a + b], [ox - b, oy + a]]; }, bxP = M => { const { ox, oy, a, b } = M; return [[ox + a, oy], [ox + a, oy + a + b], [ox - b, oy + a + b], [ox - b, oy]]; };
  function dtE(F, M){
    const u = G.u, E = {}, U = F.U, { a, b, ox, oy } = M, P = sqP(M).map(p => F.P(...p)), C = bxP(M).map(p => F.P(...p)), n = a + b, fs = Math.min(u * 1.15, 28), T = (k, x, y, h, c, an, z) => txS(k, x, y, h, Object.assign({ fs, c, a:an || "middle", fix:true, own:true, z:4 }, z || {}));
    if(!n) return E; const lin = (p, q, c) => `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`;
    if(M.bx) E.bx = [rawS("dtX", boxR(F.X(ox - b), F.Y(oy + n), n * U, n * U, M.tr ? "none" : "rgba(148,163,184,.1)", COL.line, 2.8, "9 6"), { z:2 })];
    if(M.ru){ E.ru = []; if(a) E.ru.push(rawS("dtRa", lin(P[0], C[0], LNC.a), { z:3 }), T("dtA", (P[0][0] + C[0][0]) / 2, P[0][1] + u * 1.35, cmL(a), LNC.a)); if(b) E.ru.push(rawS("dtRb", lin(C[0], P[1], LNC.b), { z:3 }), T("dtBl", C[0][0] + u * .8, (C[0][1] + P[1][1]) / 2 + fs * .35, cmL(b), LNC.b, "start", { bg:"#fff" })); }
    if(M.bs && b){ E.bs = [T("dtB2", F.X(ox - b / 2), F.Y(oy) + u * 1.35, cmL(b), LNC.b), rawS("dtR2", lin(F.P(ox - b, oy), P[0], LNC.b), { z:3 })]; const y = F.Y(oy + n) - u * .5, xa = F.X(ox - b), xb = F.X(ox + a); E["bt" + M.bs] = [rawS("dtBr", `<path d="M${f1(xa)} ${f1(y + u * .3)}V${f1(y)}H${f1(xb)}V${f1(y + u * .3)}" stroke="${COL.line}" stroke-width="2" fill="none"/>`, { z:2 }), T("dtBs", (xa + xb) / 2, y - u * .38, M.bs, COL.ink)]; }
    if(M.ri){ const c = F.P(ox, oy + b); E.ri = [rawS("dtRi", lin(c, P[1], LNC.a) + lin(c, P[0], LNC.b), { z:3 }), T("dtIa", c[0] + a * U * .36, c[1] + u * 1.2, cmL(a), LNC.a), T("dtIb", c[0] - u * .45, (c[1] + P[0][1]) / 2 + fs * .35 - b * U * .12, cmL(b), LNC.b, "end")]; }
    if(M.rc) E.rc = [rawS("dtRc", boxR(P[0][0], P[1][1], a * U, b * U, "rgba(253,230,138,.55)", TGC.s, 2.4, "6 4"), { z:2 })];
    if(M.md != null && a !== b){ const x0 = Math.min(ox, ox + a - b), y0 = Math.min(oy + a, oy + b), k = Math.abs(a - b), p = M.md ? areaS("dtM", F.X(x0 + k / 2), F.Y(y0 + k / 2), M.md, k * U, k * U, { bare:true, c:SQC.gk, mx:u * 1.25, mn:.6 }) : null; E["md" + M.md] = [rawS("dtMb", boxR(F.X(x0), F.Y(y0 + k), k * U, k * U, SQC.g, SQC.gs, 2.6), { z:2 })]; if(M.md) E["md" + M.md].push(p || txS("dtM", F.X(x0 + k / 2), F.Y(y0 + k / 2), M.md, { fs:u, c:SQC.gk, fix:true, own:true, z:4 })); }
    return E;
  }
  function dtS(sp, b0, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, fsL = Math.min(u * 1.15, 28); let b = b0;
    if(B.ch){ const [bd, bc] = splitB(b0, B.ch); b = bd; chS(sp, bc, B.ch, op); }
    const F = dtF(b, B), U = F.U, l = k => lerp(A[k] == null ? B[k] : A[k], B[k], t), M = Object.assign({}, B, { a:l("a"), b:l("b"), ox:l("ox"), oy:l("oy") }), P = sqP(M).map(p => F.P(...p)), C = bxP(M).map(p => F.P(...p)), n = M.a + M.b;
    /* the dots, and the grid if it is wanted */
    let g = "", d = ""; const r = clamp(U * .055, 1.7, 3.6); if(B.dots !== false){ for(let i = F.lo[0]; i <= F.hi[0]; i++) for(let j = F.lo[1]; j <= F.hi[1]; j++) d += `<circle cx="${f1(F.X(i))}" cy="${f1(F.Y(j))}" r="${f1(r)}"/>`; if(B.gl){ for(let i = F.lo[0]; i <= F.hi[0]; i++) g += `M${f1(F.X(i))} ${f1(F.Y(F.lo[1]))}V${f1(F.Y(F.hi[1]))}`; for(let j = F.lo[1]; j <= F.hi[1]; j++) g += `M${f1(F.X(F.lo[0]))} ${f1(F.Y(j))}H${f1(F.X(F.hi[0]))}`; } sp.push(rawS("dtD", (g ? `<path d="${g}" stroke="${COL.grid}" stroke-width="1.4"/>` : "") + `<g fill="${COL.soft}">${d}</g>`, { z:0, o:op })); }
    if(!n) return;
    /* its square */
    const oA = A.sq === false ? 0 : 1, oB = B.sq === false ? 0 : 1, oS = z ? oB : lerp(oA, oB, t); if(oS > .02) sp.push(rawS("dtQ", pathP(P, B.tr && B.sw === 1 ? "none" : "rgba(221,214,254,.82)", SQC.s, 3), { z:1, o:op * oS })); if(oS < .98) sp.push(rawS("dtQ1", `<path d="M${f1(P[0][0])} ${f1(P[0][1])}L${f1(P[1][0])} ${f1(P[1][1])}" stroke="${SQC.s}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${f1(P[0][0])}" cy="${f1(P[0][1])}" r="6" fill="${SQC.s}"/><circle cx="${f1(P[1][0])}" cy="${f1(P[1][1])}" r="6" fill="${SQC.s}"/>`, { z:2, o:op * (1 - oS) }));
    /* the corner triangles: where they are, and on their way in */
    const tA = A.tr ? 1 : 0, tB = B.tr ? 1 : 0, wA = A.sw || 0, wB = B.sw || 0, fA = A.out ? .28 : 1, fB = B.out ? .28 : 1, nw = !tA && tB && wB !== wA, od = tA && !tB && wB !== wA, /* new corners are seen in their places first, and then swing; going back, they swing out before they go */
      sw = z ? wB : lerp(wA, wB, nw ? seg(t, .3, 1) : od ? seg(t, 0, .7) : t), oT = z ? tB * fB : nw ? fB * seg(t, 0, .25) : od ? fA * (1 - seg(t, .75, 1)) : lerp(tA * fA, tB * fB, t);
    if(oT > .02 && M.a && M.b){ const mT = Math.max(4, u * .3), kT = B.tl == null ? "" : String(Array.isArray(B.tl) ? B.tl[0] : B.tl), fT = kT ? Math.min(u * 1.05, 26, ...[[M.a, M.b], [M.b, M.a]].map(([h, v]) => (1 - mT / (h * U) - mT / (v * U)) / (txW(kT, 1) / (h * U) + .82 / (v * U)))) : 0; P.forEach((p, i) => { const q = P[(i + 1) % 4], c = C[i], m = midP(p, q), w = clamp(sw * 1.6 - i * .2, 0, 1), e = ease(w), Q = [p, q, c].map(v => halfT(v, m, -e)), k = B.tl == null ? null : Array.isArray(B.tl) ? B.tl[i] : B.tl; sp.push(rawS("dtT" + i, pathP(Q, TRC.f, TRC.s, 2.4, B.out ? "6 5" : ""), { z:2, o:op * oT }));
      /* its area: beside its right angle, where there is most room, or else outside that corner */
      if(k && (z || k === (Array.isArray(A.tl) ? A.tl[i] : A.tl) && wA === wB)){ const op2 = op * (B.out ? .55 : 1) * (z ? 1 : oT); if(fT > Math.max(9.5, u * .7)){ const d1 = unit2(Q[2], Q[0]), d2 = unit2(Q[2], Q[1]), sx = d1[0] + d2[0] > 0 ? 1 : -1, sy = d1[1] + d2[1] > 0 ? 1 : -1, wd = txW(k, fT); sp.push(txS("dtL" + i, Q[2][0] + sx * (mT + wd / 2), Q[2][1] + sy * (mT + fT * .4) + fT * .36, k, { fs:fT, c:TRC.k, fix:true, own:true, z:4, o:op2 })); } else if(!sw){ const sx = i === 0 || i === 1 ? 1 : -1, up = i === 1 || i === 2; if(c[0] + sx * (u * .35 + txW(k, u)) > 2 && c[0] + sx * (u * .35 + txW(k, u)) < G.W - 2) sp.push(txS("dtL" + i, c[0] + sx * u * .35, c[1] + (up ? -u * .3 : u * 1), k, { fs:Math.min(fsL, u * .95), a:sx > 0 ? "start" : "end", c:TRC.k, fix:true, own:true, z:4, o:op2 })); } } }); }
    mixK(sp, A.a === B.a && A.b === B.b && A.ox === B.ox && A.oy === B.oy ? dtE(F, A) : {}, dtE(F, B), t, op);
    /* its area, its side, and the area of the square around it */
    const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2, inn = Math.hypot(M.a, M.b) * U; swapW(A.al, B.al, t, (h, p, k) => { if(p < .02 || oS < .5) return; const s = areaS("dtS" + k, cx, cy, h, inn * .92, inn * .7, { mx:u * 1.4, o:op * p }); if(s) sp.push(s); else { const y = Math.min(...P.map(q => q[1])) - u * .9; sp.push(pillS("dtS" + k, cx, y, h, u * 1.05, "#fff", SQC.s, SQC.k, { o:op * p })); } });
    swapW(A.sl, B.sl, t, (h, p, k) => { if(p < .02) return; const m = midP(P[2], P[3]), v = unit2([cx, cy], m), alt = [midP(P[1], P[2]), midP(P[3], P[0])].map(q => { const w = unit2([cx, cy], q); return { x:q[0] + w[0] * u * .9 + (w[0] > 0 ? txW(h, fsL) / 2 : -txW(h, fsL) / 2), y:q[1] + w[1] * u * .9 + fsL * .35 }; }); sp.push(txS("dtSl" + k, m[0] + v[0] * u * .9 - txW(h, fsL) / 2 * (v[0] < -.2 ? 1 : v[0] > .2 ? -1 : 0), m[1] + v[1] * u * .9 + fsL * .35 * (v[1] < -.5 ? 0 : 1), h, { fs:fsL, c:SQC.k, own:true, z:4, o:op * p, alts:alt, pri:2 })); });
    swapW(A.ba, B.ba, t, (h, p, k) => { if(p > .02) sp.push(pillS("dtBa" + k, F.X(B.ox + B.a) + u * .7, F.Y(B.oy + n) + u * .9, h, u * 1.1, "#fff", COL.line, COL.ink, { a:"start", o:op * p })); });
    if(B.hd && z && op === 1 && !G.card){ G.dg = { F, M:B, P }; sp.push(dotS("dtO", P[0], SQC.s, u * .34), hdlS("dtH", P[1], SQC.s, u * .62)); }
  }

  /* ---------------- the areas made so far ---------------- */
  function splitB(b, ch){ const n = ch.hi - ch.lo + 1, u = G.u; if(b.w > b.h * 1.25){ const w = clamp(b.w * .36, u * 9, u * 17); return [{ x:b.x, y:b.y, w:b.w - w - u, h:b.h }, { x:b.x + b.w - w, y:b.y, w, h:b.h, col:n > 30 ? 6 : n > 10 ? 4 : 2 }]; } const h = Math.min(b.h * .34, u * (n > 10 ? 7.6 : 5.6)); return [{ x:b.x, y:b.y, w:b.w, h:b.h - h - u * .4 }, { x:b.x, y:b.y + b.h - h, w:b.w, h, col:n > 30 ? 13 : n > 10 ? 10 : 10 }]; }
  function chS(sp, b, ch, op){
    const u = G.u, n = ch.hi - ch.lo + 1, col = b.col, row = Math.ceil(n / col), hd = u * (ch.ab === false ? 1.7 : 2.7), g = Math.max(3, u * .28), w = Math.min((b.w - g * (col - 1)) / col, u * 5), h = Math.min((b.h - hd - g * (row - 1)) / row, w * .92, u * 3.4), T0 = ch.t || "Areas we have made, in cm²", ttl = b.w / txW(T0, 1, "ui") < Math.max(9.6, u * .8) ? "Areas made, in cm²" : T0, W = col * w + (col - 1) * g, ab = ch.ab !== false && h * .3 > 9.4 && w > u * 2.1, x0 = b.x + (b.w - W) / 2, y0 = b.y + hd + Math.max(0, b.h - hd - row * h - (row - 1) * g) / 2; let s = "";
    capS(sp, "chT", b.x + b.w / 2, y0 - u * (ab ? 1.5 : .55), ttl, { fs:Math.min(Math.max(9.6, u * .92), b.w / txW(ttl, 1, "ui")), o:op });
    if(ab) capS(sp, "chU", b.x + b.w / 2, y0 - u * .45, "[b]across[/], [o]up[/]", { fs:Math.max(9.6, u * .84), o:op });
    for(let i = 0; i < n; i++){ const v = ch.lo + i, x = x0 + (i % col) * (w + g), y = y0 + Math.floor(i / col) * (h + g), p = ch.got[v], no = !p && ch.no, two = p && ab, f = Math.min(h * (two ? .44 : .56), w * .46, u * 1.35); s += boxR(x, y, w, h, p ? SQC.g : no ? "#f1f5f9" : "#fff", v === ch.on ? SQC.s : p ? SQC.gs : COL.faint, v === ch.on ? 3.4 : 1.8, "", 7) + (no ? `<path d="M${f1(x + w * .2)} ${f1(y + h * .22)}L${f1(x + w * .8)} ${f1(y + h * .78)}" stroke="${COL.faint}" stroke-width="2.4"/>` : "");
      sp.push(txS("ch" + v, x + w / 2, y + (two ? h * .46 : h / 2 + f * .35), String(v), { fs:f, c:p ? SQC.gk : no ? COL.soft : COL.ink, fix:true, own:true, halo:false, o:op })); if(two) sp.push(txS("cp" + v, x + w / 2, y + h * .86, `[b]${p[0]}[/]  [o]${p[1]}[/]`, { fs:Math.min(h * .3, u * .95), fix:true, own:true, halo:false, o:op })); }
    sp.push(rawS("chB", s, { z:1, o:op }));
  }


  /* ================= relate/sides.js: a triangle, the squares on its sides, and the two smaller squares cut up to fill the biggest (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js, sqline.js and dots.js. A length is written on an edge, in cm. An area is written inside a square, in cm². Everything is true to scale. The first side is blue, the second orange, and the third purple.
       a triangle   T = { a, b, g, r, fl } two sides that meet at a corner of g degrees, the first one turned r degrees, fl flipped over · or { c, th, ps, x, y, fl } right‑angled, with its longest side kept still (hOf(T) makes one from the first kind)
                    ptsT(T) → [corner, end of the first side, end of the second] · sqsT(P) the three squares · third(T) the area of the third square · winT([T, …], more points) the room it all needs
       cutting      perT(P) the cut through the centre of the longer side's square: five pieces, and the slide that takes each one into the biggest square (Henry Perigal's cut) · twoT(P) two equal squares, each cut along a diagonal · frT(a, b) four triangles in a frame, and their other places
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t).
       sdS  { m:"sd", T, W, … }   sq:[1, 1, 1] which squares are drawn (gw: they grow out from their sides) · da:[0, 0, 1] dashed: not known yet · nu all three grey · cell 1 cm squares · al:[…] areas · sl:[…] side lengths or letters (lo: beside their edges, not on them, while there are no squares · slk: written even when there is no triangle) · ra the right‑angle box · an the corner's size · te the corner of a page held against it · vt:["C", "A", "B"] letters at the corners
              hy the word hypotenuse on the third side · hi:[…] sides made heavy · jn 0 the squares lie apart, 1 joined · one:{ gap, over } the one square that the two smaller ones make, laid on the third · tri false: no triangle
              pz:{ k:"per" | "two", at:[0 … 1], free:{ i:[x, y] } } the pieces, each on its way or wherever it was put down · hd "b" the end of the second side can be dragged, "ab" the ends of both, "c" the corner (G.sg) · pc the pieces can be dragged (G.pz)
       frS  { m:"fr", a, b, W, at, free, al:[middle, blue, orange], sl, pc, gh }   four triangles in a frame, and what they leave
       fgS  { m:"fg", p:{ A:[x, y], … }, W, tri:["ABC", …], ra:["ABC", …] right angle at the middle letter, hi:["AC", …], sl:{ AB:"7 cm" }, no:"D" points with no letter }   a figure made of triangles, with no squares */
  const SDC = [{ f:"#dbeafe", s:"#2563eb", k:"#1e3a8a" }, { f:"#ffedd5", s:"#ea580c", k:"#7c2d12" }, { f:SQC.f, s:SQC.s, k:SQC.k }], SDN = { f:"#f1f5f9", s:"#64748b", k:"#334155" }, TRF = { f:"#ffe4e6", s:"#1e293b" }, RADN = Math.PI / 180;
  const cs_ = d => Math.cos(d * RADN), sn_ = d => Math.sin(d * RADN), vA = (p, q) => [p[0] + q[0], p[1] + q[1]], vS = (p, q) => [p[0] - q[0], p[1] - q[1]], vK = (p, k) => [p[0] * k, p[1] * k], vD = (p, q) => p[0] * q[0] + p[1] * q[1], cenP = P => vK(P.reduce(vA, [0, 0]), 1 / P.length);
  const polyA = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  function ptsT(T){
    let L; const x = T.x || 0, y = T.y || 0;
    if(T.c != null){ const h = T.c / 2, d = [cs_(T.ps) * h, sn_(T.ps) * h], q = T.ps - 2 * (90 - T.th); L = [[x + cs_(q) * h, y + sn_(q) * h], [x + d[0], y + d[1]], [x - d[0], y - d[1]]]; }
    else { const r = T.r || 0; L = [[x, y], [x + T.a * cs_(r), y + T.a * sn_(r)], [x + T.b * cs_(r + T.g), y + T.b * sn_(r + T.g)]]; }
    return T.fl ? L.map(p => [-p[0], p[1]]) : L;
  }
  function hOf(T){ if(T.c != null) return T; const L = ptsT(Object.assign({}, T, { fl:false })), [, A, B] = L, m = midP(A, B); return { c:dist(A, B), th:Math.atan2(T.b, T.a) / RADN, ps:Math.atan2(A[1] - B[1], A[0] - B[0]) / RADN, x:m[0], y:m[1], fl:T.fl }; }
  const legs = T => T.c != null ? [T.c * cs_(T.th), T.c * sn_(T.th)] : [T.a, T.b], third = T => T.c != null ? n9(T.c * T.c) : n9(T.a * T.a + T.b * T.b - 2 * T.a * T.b * (T.g === 90 ? 0 : cs_(T.g)));
  const sqOut = (P, Q, I) => { const d = vS(Q, P); let n = [-d[1], d[0]]; if(vD(n, vS(midP(P, Q), I)) < 0) n = [-n[0], -n[1]]; return [P, Q, vA(Q, n), vA(P, n)]; };
  const sqsT = P => [sqOut(P[0], P[1], P[2]), sqOut(P[0], P[2], P[1]), sqOut(P[1], P[2], P[0])];
  function mixT(A, B, t){ if(t >= 1 || A === B) return B; if(t <= 0) return A; if((A.c == null) !== (B.c == null)){ if((A.c != null || A.g === 90) && (B.c != null || B.g === 90)){ A = hOf(A); B = hOf(B); } else return t < .5 ? A : B; } if(!!A.fl !== !!B.fl) return t < .5 ? A : B; const o = Object.assign({}, B); Object.keys(B).forEach(k => { if(typeof B[k] === "number" && typeof A[k] === "number") o[k] = lerp(A[k], B[k], t); }); return o; }
  const boxW = L => ({ x0:Math.min(...L.map(p => p[0])), x1:Math.max(...L.map(p => p[0])), y0:Math.min(...L.map(p => p[1])), y1:Math.max(...L.map(p => p[1])) }), winT = (Ts, more) => boxW([].concat(...Ts.map(T => [].concat(...sqsT(ptsT(T))))).concat(more || []));
  /* lying apart: the two smaller ones side by side, and the biggest above them */
  function apartT(T){ const P = ptsT(T), s = [dist(P[0], P[1]), dist(P[0], P[2]), dist(P[1], P[2])], W = winT([T]), g = Math.max(...s) * .13, w = s[0] + s[1] + g, h = Math.max(s[0], s[1]) + g + s[2], x = (W.x0 + W.x1) / 2, y = (W.y0 + W.y1) / 2 - h / 2; return [[x - w / 2 + s[0] / 2, y + s[0] / 2], [x + w / 2 - s[1] / 2, y + s[1] / 2], [x, y + h - s[2] / 2]].map((c, i) => ({ c, s:s[i] })); }
  const apPts = T => [].concat(...apartT(T).map(z => [[z.c[0] - z.s / 2, z.c[1] - z.s / 2], [z.c[0] + z.s / 2, z.c[1] + z.s / 2]]));
  /* the one square that the two smaller ones make, laid along the third side */
  const oneT = P => { const [C, A, B] = P, s = Math.hypot(dist(C, A), dist(C, B)), d = unit2(A, B), Q = vA(A, vK(d, s)); return sqOut(A, Q, C); };

  /* ---------------- cutting: each piece has its corners, the slide that takes it home, and the square it came from ---------------- */
  function halfP(poly, f){ const o = []; poly.forEach((P, i) => { const Q = poly[(i + 1) % poly.length], p = f(P), q = f(Q); if(p >= -1e-12) o.push(P); if(p > 1e-12 && q < -1e-12 || p < -1e-12 && q > 1e-12) o.push(lerp2(P, Q, p / (p - q))); }); return o; }
  function perT(P){
    const [C, A, B] = P, S3 = sqsT(P), i = dist(C, B) >= dist(C, A) ? 1 : 0, BS = S3[i], SS = S3[1 - i], O_ = midP(BS[0], BS[2]), u = unit2(B, A), v = [-u[1], u[0]], M = midP(S3[2][0], S3[2][2]), L = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([x, y]) => { const pts = halfP(halfP(BS, p => x * vD(vS(p, O_), u)), p => y * vD(vS(p, O_), v)); let K = null, w = 1e18; S3[2].forEach(q => { const z = x * vD(q, u) + y * vD(q, v); if(z < w - 1e-9){ w = z; K = q; } }); L.push({ pts, T:vS(K, O_), s:i }); });
    L.push({ pts:SS, T:vS(M, midP(SS[0], SS[2])), s:1 - i }); return { L, i, O:O_, u, v, half:dist(A, B) / 2 };
  }
  function twoT(P){ const [C, A, B] = P, S3 = sqsT(P), M = midP(S3[2][0], S3[2][2]), a = S3[0], b = S3[1], pc = (K, X, Y, s) => ({ pts:[K, X, Y], T:vS(M, K), s }); void A; void B; void C; return { L:[pc(a[0], a[1], a[3], 0), pc(a[2], a[1], a[3], 0), pc(b[1], b[0], b[2], 1), pc(b[3], b[0], b[2], 1)] }; }   // a[0] = b[0] = the corner
  const cutT = (k, P) => k === "two" ? twoT(P) : perT(P);
  function frT(a, b){ const s = a + b; return { s, L:[{ pts:[[0, 0], [a, 0], [0, b]], T:[0, 0] }, { pts:[[a, 0], [s, 0], [s, a]], T:[0, b] }, { pts:[[s, a], [s, s], [b, s]], T:[-b, -a] }, { pts:[[b, s], [0, s], [0, b]], T:[a, 0] }], mid:[[a, 0], [s, a], [b, s], [0, b]], sa:[[0, b], [a, b], [a, s], [0, s]], sb:[[a, 0], [s, 0], [s, b], [a, b]] }; }
  const offP = (z, L) => L.map((p, i) => z.free && z.free[i] ? z.free[i] : vK(p.T, z.at[i] || 0)), inP = (z, i) => !(z.free && z.free[i]) && z.at[i] >= 1, allIn = (z, n) => [...Array(n).keys()].every(i => inP(z, i));

  /* ---------------- drawing ---------------- */
  const wEq = (A, B) => A && B && ["x0", "x1", "y0", "y1"].every(k => Math.abs(A[k] - B[k]) < 1e-6);
  function sdF(b, W, m){ const u = G.u, e = m == null ? 1 : m, mx = u * 1.1 * e, my = u * 1.05 * e, w = W.x1 - W.x0, h = W.y1 - W.y0, U = Math.max(1, Math.min((b.w - 2 * mx) / w, (b.h - 2 * my) / h, u * 6.5)), x0 = b.x + (b.w - w * U) / 2, y1 = b.y + (b.h + h * U) / 2; const X = v => x0 + (v - W.x0) * U, Y = v => y1 - (v - W.y0) * U; return { U, X, Y, P:p => [X(p[0]), Y(p[1])], V:p => [(p[0] - x0) / U + W.x0, (y1 - p[1]) / U + W.y0] }; }
  function gridP(Q, n){ let g = ""; for(let i = 1; i < n - 1e-9; i++){ const t = i / n; [[0, 1, 3, 2], [0, 3, 1, 2]].forEach(([a, b, c, d]) => { const p = lerp2(Q[a], Q[b], t), q = lerp2(Q[c], Q[d], t); g += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }); } return g; }
  /* the small square in a right angle at K, between K → X and K → Y (screen points) */
  const raD = (K, X, Y, s) => { const p = unit2(K, X), q = unit2(K, Y), a = vA(K, vK(p, s)), c = vA(K, vK(q, s)), d = vA(a, vK(q, s)); return `M${f1(a[0])} ${f1(a[1])}L${f1(d[0])} ${f1(d[1])}L${f1(c[0])} ${f1(c[1])}`; };
  const upr = d => { let a = Math.atan2(d[1], d[0]) / RADN; if(a > 90) a -= 180; if(a <= -90) a += 180; return a; };
  /* a length on an edge: a white label that sits on the line itself. When a square is drawn, a length goes on its outside edge, clear of the triangle (n: which way is out); a letter stays on the triangle's own side */
  function edgeS(key, p, q, h, c, o, n){ const u = G.u, L = dist(p, q), fs = clamp(Math.min(u * 1.08, (L - 4) / (txW(h, 1) + .7)), 10.5, 28), m = midP(p, q), x = n ? n[0] * (txW(h, fs) / 2 + fs * .5 + 2) : 0; const w = txW(h, fs) / 2 + fs * .5 + 2, y = m[1] + fs * .33; return pillS(key, G.W > 2 * w ? clamp(m[0] + x, w, G.W - w) : m[0] + x, clamp(y, fs * 1.05 + 2, G.H - fs * .5 - 2), h, fs, "#fff", c.s, c.k, o || {}); }
  function areaL(sp, key, Q, h, c, op, sh){   // Q: four screen corners · sh: its side is written beside it as well, so a label that doesn't fit inside keeps clear of that
    const s = dist(Q[0], Q[1]), z = cenP(Q), a = areaS(key, z[0], z[1], h, s * .94, s * .94, { bc:c.s, c:c.k, o:op, mn:.62 });
    if(a){ sp.push(a); return; } const m = midP(Q[2], Q[3]), n = unit2(midP(Q[0], Q[1]), m), u = G.u, w = txW(h, u) / 2 + u * .5; const dy = sh ? (Math.abs(n[0]) > Math.abs(n[1]) ? -1 : n[1]) * u * 1.9 : 0; const B0 = G.sdb, y0 = m[1] + n[1] * u * 1.05 + u * .3 + dy; let x = m[0] + n[0] * (w * Math.abs(n[0]) + u * .8), y = y0;
    if(B0 && y + u * 1.3 > B0.y + B0.h){ y = z[1]; x = z[0] - s / 2 - w - 4; if(x - w < B0.x + 2) x = z[0] + s / 2 + w + 4; }   /* no room under it, so beside it */
    sp.push(pillS(key, B0 && B0.w > 2 * w + 8 ? clamp(x, B0.x + w + 2, B0.x + B0.w - w - 2) : x, y, h, u, "#fff", c.s, c.k, { o:op }));
  }
  const lz = (A, k, i) => A[k] ? A[k][i] || null : null;
  function sdS(sp, b, A, B, t, o){
    G.sdb = b; const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, F = sdF(b, mixW(A.W, B.W, t), lerp(A.mg == null ? 1.35 : A.mg, B.mg == null ? 1.35 : B.mg, t)), T = mixT(A.T, B.T, t), P = ptsT(T), Z = P.map(F.P), S3 = sqsT(P), num = (k, d) => lerp(A[k] == null ? d : A[k], B[k] == null ? d : B[k], t), jn = num("jn", 1), nu = num("nu", 0), arr = (k, i, d) => lerp(A[k] ? A[k][i] || 0 : d, B[k] ? B[k][i] || 0 : d, t), AP = jn < 1 ? apartT(T) : null;
    const len = [dist(P[0], P[1]), dist(P[0], P[2]), dist(P[1], P[2])], C = SDC.map(c => nu > 0 ? { f:mixC(c.f, SDN.f, nu), s:mixC(c.s, SDN.s, nu), k:mixC(c.k, SDN.k, nu) } : c), PZ = B.pz || A.pz, Q3 = [];
    [0, 1, 2].forEach(i => {
      let Q = S3[i].map(F.P); if(AP){ const c0 = F.P(AP[i].c), c1 = cenP(Q), h = AP[i].s * F.U / 2, e = vS(Q[1], Q[0]); let a = Math.atan2(e[1], e[0]) / RADN; a = ((a % 90) + 135) % 90 - 45; const c = lerp2(c0, c1, jn), ro = a * jn, k0 = [[-h, h], [h, h], [h, -h], [-h, -h]].map(p => [c[0] + p[0] * cs_(ro) - p[1] * sn_(ro), c[1] + p[0] * sn_(ro) + p[1] * cs_(ro)]); if(jn < .999) Q = k0; }
      const a = arr("sq", i, 1) * op, da = arr("da", i, 0), gw = (A.gw || B.gw) && !z ? arr("sq", i, 1) : 1; if(gw < 1) Q = [Q[0], Q[1], lerp2(Q[1], Q[2], gw), lerp2(Q[0], Q[3], gw)]; Q3.push(Q); if(a < .01) return; const cut = PZ && i < 2, cl = lerp(A.cell ? 1 : 0, B.cell ? 1 : 0, t);
      sp.push(rawS("sd" + i, pathP(Q, cut ? "#fff" : da > .01 ? mixC(C[i].f, "#ffffff", da * .8) : C[i].f, C[i].s, i === 2 && PZ ? 3.4 : 2.6, cut ? "6 5" : da > .5 ? "8 6" : null) + (cl > .02 && da < .5 && F.U > 5.5 && isInt(n9(len[i])) && len[i] > 1 ? `<path d="${gridP(Q, Math.round(len[i]))}" stroke="${C[i].s}" stroke-opacity="${(.36 * cl).toFixed(2)}" stroke-width="1.2" fill="none"/>` : ""), { z:0, o:a }));
    });
    const tr = lerp(A.tri === false ? 0 : 1, B.tri === false ? 0 : 1, t) * (jn < 1 ? seg(jn, .82, 1) : 1) * op; if(tr > .01) sp.push(rawS("sdT", pathP(Z, TRF.f, TRF.s, 2.8), { z:1, o:tr, lines:[[0, 1], [0, 2], [1, 2]].map(([i, j]) => ({ x1:Z[i][0], y1:Z[i][1], x2:Z[j][0], y2:Z[j][1] })) }));
    const E3 = [[0, 1], [0, 2], [1, 2]]; [0, 1, 2].forEach(i => { const v = arr("hi", i, 0); if(v * op > .02) sp.push(lnS("sdh" + i, Z[E3[i][0]], Z[E3[i][1]], SDC[i].s, { sw:Math.max(5, u * .36), o:v * op, z:2 })); });
    /* the corner: a box when it is a right angle, or its size */
    const rs = Math.min(u * .95, Math.min(len[0], len[1]) * F.U * .3), rt = Math.abs(vD(vS(P[1], P[0]), vS(P[2], P[0]))) < 1e-6 * len[0] * len[1], ro = num("ra", 0) * tr; if(ro > .01 && rt) sp.push(rawS("sdR", `<path d="${raD(Z[0], Z[1], Z[2], rs)}" fill="#fff" stroke="${TRF.s}" stroke-width="2.4"/>`, { z:2, o:ro }));
    const te = num("te", 0) * tr; if(te > .01){ const d = unit2(Z[0], Z[1]), n0 = [d[1], -d[0]], s = vD(n0, vS(Z[2], Z[0])) < 0 ? -1 : 1, n = vK(n0, s), k = Math.min(Math.min(len[0], len[1]) * F.U * .86, u * 5); sp.push(rawS("sdt", `<path d="M${[Z[0], vA(Z[0], vK(d, k)), vA(vA(Z[0], vK(d, k)), vK(n, k)), vA(Z[0], vK(n, k))].map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="rgba(250,204,21,.22)" stroke="#ca8a04" stroke-width="2.2" stroke-dasharray="6 4"/>`, { z:2, o:te })); }
    swapW(A.an, B.an, t, (h, p, k) => { if(p < .02 || tr < .02) return; const g = angT(T), r = Math.min(u * 1.5, Math.min(len[0], len[1]) * F.U * .42), a0 = Math.atan2(Z[1][1] - Z[0][1], Z[1][0] - Z[0][0]), d1 = unit2(Z[0], Z[1]), d2 = unit2(Z[0], Z[2]), cr = d1[0] * d2[1] - d1[1] * d2[0], md = Math.abs(cr) < 1e-6 ? [-d1[1], d1[0]] : unit2([0, 0], vA(d1, d2)), e = vA(Z[0], vK(d2, r)), s = vA(Z[0], vK(d1, r)); void a0;
      if(!rt) sp.push(rawS("sdA" + k, `<path d="M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 ${cr > 0 ? 1 : 0} ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRF.s}" stroke-width="2.2"/>`, { z:2, o:p * tr }));
      const q = r + u * (g < 50 ? 1.9 : 1.15), fs = u; sp.push(pillS("sdn" + k, Z[0][0] + md[0] * q, Z[0][1] + md[1] * q + fs * .33, h, fs, "#fff", "#94a3b8", COL.ink, { o:p * tr })); });
    /* the one square the two smaller ones make */
    const oa = num("on1", 0) * tr; if(oa > .01){ const O1 = oneT(P).map(F.P), s1 = Math.hypot(len[0], len[1]), d = s1 - len[2], big = Q3[2], [q0, q1] = d > 0 ? [O1, big] : [big, O1], lab = Math.abs(d) < .02 ? null : d > 0 ? "left over" : "gap", w = Math.abs(d) * F.U;
      sp.push(rawS("sdO", pathP(O1, "rgba(34,197,94,.26)", "#15803d", 3, "7 5") + (lab ? `<path fill-rule="evenodd" d="M${[q0, q1].map(Q => Q.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")).join("ZM")}Z" fill="${d > 0 ? "rgba(34,197,94,.5)" : "url(#sdHat)"}"/>` : "") + `<defs><pattern id="sdHat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fff1f2"/><rect width="3.4" height="9" fill="#fb7185"/></pattern></defs>`, { z:1, o:oa }));
      if(lab && B.on1){ const m = lerp2(q0[2], q0[1], .5), c = cenP(q0), n = unit2(c, midP(q0[1], q0[2])), fs = u; void m; const at = w > fs * 1.5 ? lerp2(midP(q0[1], q0[2]), midP(q1[1], q1[2]), .5) : vA(midP(q0[1], q0[2]), vK(n, u * 1.1)); sp.push(pillS("sdol", at[0], at[1] + fs * .33, lab, fs, "#fff", d > 0 ? "#15803d" : "#e11d48", d > 0 ? "#14532d" : "#9f1239", { o:oa * (z ? 1 : seg(t, .5, 1)), cls:"ui" })); } }
    /* the pieces */
    if(PZ && op === 1){ const k = PZ.k, L = cutT(k, P).L, z0 = { at:L.map(() => 0) }, a = offP(A.pz || z0, L), c = offP(B.pz || z0, L), n = L.map((p, i) => lerp2(a[i], c[i], t)), up = L.map((p, i) => dist(a[i], c[i]) > .01 && !z ? Math.sin(Math.PI * t) : 0), pcs = [], ord = [...L.keys()].sort((i, j) => (B.pz && B.pz.top === i ? 1 : 0) - (B.pz && B.pz.top === j ? 1 : 0));
      ord.forEach(i => { const p = L[i], Q = p.pts.map(q => F.P(vA(q, n[i]))), sd = SDC[p.s], ln = p.pts.length === 4 && polyA(p.pts) > .99 * len[p.s] * len[p.s]; pcs[i] = { Q, T:p.T, n:n[i] }; const g = (B.cell || A.cell) && F.U > 5.5 ? cellCut(p.pts, S3[p.s], len[p.s], n[i], F) : ""; void ln; sp.push(rawS("pz" + i, (up[i] ? `<path d="M${Q.map(q => `${f1(q[0] + 3 * up[i])} ${f1(q[1] + 5 * up[i])}`).join("L")}Z" fill="rgba(15,23,42,.18)"/>` : "") + pathP(Q, sd.f, sd.s, 2.4) + g, { z:2, o:A.pz && B.pz ? 1 : A.pz ? 1 - t : t })); });
      if(B.pc && z && !G.card) G.pz = { F, L:pcs, big:Q3[2] }; }
    /* words: areas, sides, letters */
    [0, 1, 2].forEach(i => { const a = arr("sq", i, 1) * op; swapW(lz(A, "al", i), lz(B, "al", i), t, (h, p, k) => { if(p * a > .02) areaL(sp, "sal" + i + k, Q3[i], h, C[i], p * a, !!(lz(B, "sl", i) && plain(lz(B, "sl", i)).length > 2)); }); const tl = A.slk || B.slk ? op : tr; swapW(lz(A, "sl", i), lz(B, "sl", i), t, (h, p, k) => { if(p * tl > .02){ const out = arr("sq", i, 1) > .5 && plain(h).length > 2; sp.push(edgeS("ssl" + i + k, out ? Q3[i][3] : Z[E3[i][0]], out ? Q3[i][2] : Z[E3[i][1]], h, C[i], { o:p * tl }, out || B.lo && arr("sq", i, 1) <= .5 ? unit2(Q3[i][0], Q3[i][3]) : null)); } }); });
    const hy = num("hy", 0) * tr; if(hy > .01){ const p = Z[1], q = Z[2], d = unit2(p, q), out = unit2(midP(p, q), cenP(S3[2].map(F.P))), s2 = arr("sq", 2, 1) > .5, far = B.sl && B.sl[2] ? 1.75 : .95, fs = Math.min(u * 1.1, dist(p, q) / (txW("hypotenuse", 1, "ui") + .4)), m = vA(midP(p, q), vK(out, fs * far + 3)), ro2 = upr(d); void s2; sp.push(txS("sdhy", m[0] + sn_(ro2) * -fs * .34, m[1] + cs_(ro2) * fs * .34, "hypotenuse", { cls:"ui", fs, c:SDC[2].k, rot:ro2, fix:true, own:true, z:4, o:hy })); }
    if(B.vt || A.vt) swapW(A.vt ? A.vt.join("|") : null, B.vt ? B.vt.join("|") : null, t, (h, p, k) => { const c = cenP(Z); h.split("|").forEach((w, i) => { const n = unit2(c, Z[i]), q = vA(Z[i], vK(n, u * 1.05)); sp.push(txS("svt" + i + k, q[0], q[1] + u * .36, w, { fs:u * 1.2, c:COL.ink, fix:true, own:true, z:4, o:p * tr })); }); });
    if(z && op === 1 && !G.card){ if(B.hd === "ab"){ G.sg = { F, T, P, hs:[1, 2].map(i => ({ i, p:Z[i] })) }; [1, 2].forEach(i => sp.push(hdlS("sdH" + i, Z[i], SDC[i - 1].s, u * .62))); } else if(B.hd){ const i = B.hd === "b" ? 2 : 0; G.sg = { F, T, i, p:Z[i], P }; if(B.arc) sp.push(rawS("sdc", B.arc(F), { z:0 })); sp.push(hdlS("sdH", Z[i], i === 2 ? SDC[1].s : TRF.s, u * .62)); } }
  }
  const angT = T => T.c != null ? 90 : T.g;
  /* the 1 cm lines on a piece, carried along with it */
  function cellCut(pts, Q, s, off, F){ if(!isInt(n9(s)) || s < 2) return ""; let g = ""; const n = Math.round(s), clip = (a, b) => { let t0 = 0, t1 = 1; const ar = pts.reduce((v, p, i) => { const q = pts[(i + 1) % pts.length]; return v + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1; for(let i = 0; i < pts.length; i++){ const p = pts[i], q = pts[(i + 1) % pts.length], e = vS(q, p), nn = [-e[1] * ar, e[0] * ar], fa = vD(nn, vS(a, p)), fb = vD(nn, vS(b, p)); if(fa < 0 && fb < 0) return null; if(fa < 0) t0 = Math.max(t0, fa / (fa - fb)); else if(fb < 0) t1 = Math.min(t1, fa / (fa - fb)); } return t1 - t0 > 1e-6 ? [lerp2(a, b, t0), lerp2(a, b, t1)] : null; };
    for(let i = 1; i < n; i++) [[0, 1, 3, 2], [0, 3, 1, 2]].forEach(([a, b, c, d]) => { const r = clip(lerp2(Q[a], Q[b], i / n), lerp2(Q[c], Q[d], i / n)); if(r){ const p = F.P(vA(r[0], off)), q = F.P(vA(r[1], off)); g += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; } }); return g ? `<path d="${g}" stroke="#475569" stroke-opacity=".34" stroke-width="1.1" fill="none"/>` : ""; }

  /* ---------------- four triangles in a frame ---------------- */
  function frS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, a = lerp(A.a, B.a, t), c = lerp(A.b, B.b, t), R = frT(a, c), F = sdF(b, B.W, B.sl ? Math.max(1.9, 1.08 * Math.max(...B.sl.map(h => txW(h, 1))) + .8) : 1.9), Q = P => P.map(F.P), s = R.s, L = R.L, oA = offP(A, L), oB = offP(B, L), off = L.map((p, i) => lerp2(oA[i], oB[i], t)), dn = S1 => allIn(S1, 4) ? 1 : 0, st = S1 => L.every((p, i) => !p.T[0] && !p.T[1] || !(S1.free && S1.free[i]) && !(S1.at[i] > 0)) ? 1 : 0, two = z ? dn(B) : lerp(dn(A), dn(B), t) * (dn(A) && dn(B) ? 1 : seg(t, .7, 1)), one = z ? st(B) : st(A) && st(B) ? 1 : st(A) ? 1 - seg(t, 0, .3) : st(B) ? seg(t, .7, 1) : 0;
    sp.push(rawS("frB", pathP(Q([[0, 0], [s, 0], [s, s], [0, s]]), "#f8fafc", COL.ink, 3.2), { z:0, o:op }));
    if(one > .01) sp.push(rawS("frM", pathP(Q(R.mid), SDC[2].f, SDC[2].s, 2.4), { z:0, o:op * one })); if(two > .01) sp.push(rawS("fr2", pathP(Q(R.sa), SDC[0].f, SDC[0].s, 2.4) + pathP(Q(R.sb), SDC[1].f, SDC[1].s, 2.4), { z:0, o:op * two }));
    if(B.gh && !two) sp.push(rawS("frG", L.map(p => pathP(Q(p.pts.map(q => vA(q, p.T))), "none", "#94a3b8", 1.8, "5 5")).join(""), { z:1, o:op * (z ? 1 : A.gh ? 1 : t) }));
    const pcs = []; [...L.keys()].sort((i, j) => (B.top === i ? 1 : 0) - (B.top === j ? 1 : 0)).forEach(i => { const P = Q(L[i].pts.map(q => vA(q, off[i]))), mv = !z && dist(oA[i], oB[i]) > .01 ? Math.sin(Math.PI * t) : 0; pcs[i] = { Q:P, T:L[i].T, n:off[i] }; sp.push(rawS("frT" + i, (mv ? `<path d="M${P.map(q => `${f1(q[0] + 3 * mv)} ${f1(q[1] + 5 * mv)}`).join("L")}Z" fill="rgba(15,23,42,.18)"/>` : "") + pathP(P, "#fecdd3", TRF.s, 2.4) + (B.ra ? `<path d="${raD(P[i ? 1 : 0], P[i ? 0 : 1], P[2], Math.min(u * .7, Math.min(a, c) * F.U * .26))}" fill="none" stroke="${TRF.s}" stroke-width="1.8"/>` : ""), { z:1, o:op })); });
    if(B.pc && z && !G.card) G.pz = { F, L:pcs, fr:true };
    if(B.rg && z){ const M = Q(R.mid); [0, 1, 2, 3].forEach(i => sp.push(rawS("frr" + i, `<path d="${raD(M[i], M[(i + 1) % 4], M[(i + 3) % 4], Math.min(u, s * F.U * .07))}" fill="#fff" stroke="${SDC[2].s}" stroke-width="2.4"/>`, { z:2 }))); }
    const al = (S1, i) => S1.al ? S1.al[i] || null : null; [[R.mid, one, 2], [R.sa, two, 0], [R.sb, two, 1]].forEach(([P, v, c1], i) => { swapW(al(A, i), al(B, i), t, (h, p, k) => { if(p * v > .02) areaL(sp, "frl" + i + k, Q(P), h, SDC[c1], p * v * op); }); });
    const sl = B.sl; if(sl){ const ed = (key, p, q, h, c1, dx, dy) => { const m = midP(F.P(p), F.P(q)), fs = Math.min(u * 1.08, 28); sp.push(txS(key, m[0] + dx, m[1] + dy + fs * .35, h, { fs, a:dx < 0 ? "end" : dx > 0 ? "start" : "middle", c:SDC[c1].k, fix:true, own:true, o:op * (z || A.sl ? 1 : t) })); }; ed("fs0", [0, 0], [a, 0], sl[0], 0, 0, u * 1.05); ed("fs1", [a, 0], [s, 0], sl[1], 1, 0, u * 1.05); ed("fs2", [0, 0], [0, c], sl[1], 1, -u * .5, 0); ed("fs3", [0, c], [0, s], sl[0], 0, -u * .5, 0); }
  }
  const frW = (a, b) => ({ x0:0, x1:a + b, y0:0, y1:a + b });

  /* ---------------- a figure made of triangles ---------------- */
  function fgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, F = sdF(b, B.W, 2.1), p = {}; Object.keys(B.p).forEach(k => { p[k] = F.P(A.p[k] ? lerp2(A.p[k], B.p[k], t) : B.p[k]); }); const all = cenP(Object.values(p));
    B.tri.forEach((w, i) => sp.push(rawS("fgt" + i, pathP([...w].map(k => p[k]), (B.lit == null || B.lit === i) ? TRF.f : "#f8fafc", TRF.s, 2.8), { z:0, o:op, lines:[[0, 1], [1, 2], [2, 0]].map(([x, y]) => ({ x1:p[w[x]][0], y1:p[w[x]][1], x2:p[w[y]][0], y2:p[w[y]][1] })) })));
    (B.ra || []).forEach((w, i) => { const [X, K, Y] = [...w].map(k => p[k]), s = Math.min(u * .9, Math.min(dist(K, X), dist(K, Y)) * .28); sp.push(rawS("fgr" + i, `<path d="${raD(K, X, Y, s)}" fill="#fff" stroke="${TRF.s}" stroke-width="2.3"/>`, { z:1, o:op })); });
    const H = S1 => { const E = {}; (S1.hi || []).forEach(w => { const c = SDC[2]; E["h" + w] = [lnS("fgh" + w, p[w[0]], p[w[1]], c.s, { sw:Math.max(5.5, u * .4), z:1 })]; }); return E; }; mixK(sp, H(A), H(B), t, op);
    Object.keys(p).forEach(k => { if(B.no && B.no.includes(k)) return; const n = dist(all, p[k]) < 2 ? [0, -1] : unit2(all, p[k]); sp.push(txS("fgv" + k, p[k][0] + n[0] * u * 1.15, p[k][1] + n[1] * u * 1.15 + u * .38, k, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3, o:op })); });
    if(B.sl) Object.keys(B.sl).forEach(w => { const x = p[w[0]], y = p[w[1]], c = (B.hi || []).includes(w) ? SDC[2] : { s:"#94a3b8", k:COL.ink }; sp.push(edgeS("fgs" + w, x, y, B.sl[w], c, { o:op })); });
  }


  /* ================= relate/missing.js: the missing square, and its side (Stage 4 Pythagoras, 28 December 2026) =================
     After parts.js, sqline.js, dots.js and sides.js. Blue is the first side, orange the second, purple the third (the one that faces the right angle).
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t).
       stS  { m:"st", A:[blue, orange, purple], miss, pos, free, ms, al, cell, pc }   the three squares pulled out into strips, all equally wide, so a strip is as long as its square is big
              miss which one isn't known · pos "w" the loose strip waits underneath, where the missing one will be drawn, "e" at the end of the other one, "c" laid on top of it · free:[along, down] while it is in a hand · ms 0 the missing strip isn't drawn, 1 dashed, 2 filled in · pc the loose strip can be dragged (G.st)
       mqS  from the triangle to the strips and back: every square changes its shape and keeps its share of the area
       btS  { m:"bt", S, L:[parts of blue, parts of orange], d, cut, al, one }   the biggest square as a strip, cut into equal parts (and one part of a different size, d), over the two smaller ones
       rlS  { m:"rl", a, b, miss, hi, sw, tri, val, sl, zn, mk, lens, xl, hd }   the triangle stands on a ruler, one side along it. sw 0 → 1: the hypotenuse swings down onto the ruler · zn:[6, 7] a part of the ruler, with the areas for its ends · lens:[6.3, 6.5] that part again, ten times as big · mk:[{ x, lab }] places marked on the lens
              hd the end of the hypotenuse can be dragged (G.rg)
       lnS  { m:"ln", k:[a, b] | [known, longest], miss, zn, bars, cl:[{ v, lab, ok }] }   how long could the missing side be? the lengths laid along a line, the part where it could be, and claims */
  const missMv = m => m === 2 ? 1 : 1 - m, missFx = m => m === 2 ? 0 : 2, posOK = m => m === 2 ? "e" : "c";
  function stG(b, S1){
    const u = G.u, A = S1.A, m = S1.miss, mv = missMv(m), fx = missFx(m), tot = A[fx] + A[mv], k = (b.w - u * 2.4) / tot, th = clamp(b.h * .24, u * 2.2, u * 5), gp = clamp(b.h * .13, u * 1.7, u * 3.2), y0 = b.y + (b.h - 2 * th - gp) * .46, x0 = b.x + (b.w - tot * k) / 2, row = i => y0 + i * (th + gp);
    const P = { fix:[x0, row(0)], w:[x0 + (tot - A[mv]) * k * (m === 2 ? .3 : .5), row(1)], e:[x0 + A[fx] * k, row(0)], c:[m === 0 ? x0 + A[0] * k : x0, row(0)], miss:[m === 1 ? x0 + A[0] * k : x0, row(1)] };
    return { u, k, th, gp, x0, tot, mv, fx, m, P, row };
  }
  /* the three strips of a state, as boxes: middle, width, height, turn, how solid, how dashed */
  function stB(b, S1){
    const g = stG(b, S1), A = S1.A, L = [], put = (i, p, h, o) => { L[i] = { cx:p[0] + A[i] * g.k / 2, cy:p[1] + g.th / 2, w:A[i] * g.k, h, ro:0, o:1, d:0, i, ...o }; };
    put(g.fx, g.P.fix, g.th); const fr = S1.free, p = fr ? [g.P.w[0] + fr[0] * g.k, g.P.w[1] + fr[1] * g.th] : g.P[S1.pos || "w"]; put(g.mv, p, !fr && S1.pos === "c" ? g.th * .66 : g.th, { up:fr ? 1 : 0 });
    put(g.m, g.P.miss, g.th, { o:S1.ms ? 1 : 0, d:S1.ms === 1 ? 1 : 0 }); return { L, g };
  }
  const mixB = (p, q, t) => { const e = (a, c) => Math.exp(lerp(Math.log(Math.max(.01, a)), Math.log(Math.max(.01, c)), t)); return { cx:lerp(p.cx, q.cx, t), cy:lerp(p.cy, q.cy, t), w:e(p.w, q.w), h:e(p.h, q.h), ro:lerp(p.ro, q.ro, t), o:lerp(p.o, q.o, t), d:lerp(p.d, q.d, t), up:lerp(p.up || 0, q.up || 0, t), i:p.i }; };
  function boxB(sp, key, B, op, cell, k, z){
    if(B.o * op < .02) return; const c = cs_(B.ro), s = sn_(B.ro), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [B.cx + x * B.w / 2 * c - y * B.h / 2 * s, B.cy + x * B.w / 2 * s + y * B.h / 2 * c]), C = SDC[B.i]; let g = "";
    if(cell && k > 6.5 && B.d < .5){ const n = Math.round(B.w / k); for(let i = 1; i < n; i++){ const x = B.cx - B.w / 2 + i * k; g += `M${f1(x)} ${f1(B.cy - B.h / 2)}V${f1(B.cy + B.h / 2)}`; } }
    sp.push(rawS(key, (B.up > .02 ? pathP(P.map(p => [p[0] + 3 * B.up, p[1] + 6 * B.up]), "rgba(15,23,42,.18)", "none", 0) : "") + pathP(P, mixC(C.f, "#ffffff", B.d * .8), C.s, 2.6, B.d > .5 ? "8 6" : null) + (g ? `<path d="${g}" stroke="${C.s}" stroke-opacity=".3" stroke-width="1.1" fill="none"/>` : ""), { z, o:B.o * op }));
  }
  /* a strip's area: inside it, or beside it when it is too short. up: above it, or under it */
  function labB(sp, key, B, h, op, under, b){ if(!h || op * B.o < .02) return; const u = G.u, C = SDC[B.i], fs = Math.min(u * 1.25, B.h * .52), w = txW(h, fs) + fs * 1.1; if(w < B.w) sp.push(pillS(key, B.cx, B.cy + fs * .33, h, fs, "#fff", C.s, C.k, { o:op * B.o })); else { const f2 = u * 1.05, w2 = txW(h, f2) / 2 + u * .5; sp.push(pillS(key, clamp(B.cx, b.x + w2, b.x + b.w - w2), under ? B.cy + B.h / 2 + u * 1.15 : B.cy - B.h / 2 - u * .5, h, f2, "#fff", C.s, C.k, { o:op * B.o })); } }
  function stS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, a = stB(b, A), c = stB(b, B), g = c.g, L = c.L.map((q, i) => mixB(a.L[i], q, t)), cell = B.cell;
    const gd = lerp(A.ms ? 1 : 0, B.ms ? 1 : 0, t); if(gd > .02){ const M = c.L[g.m], x = [M.cx - M.w / 2, M.cx + M.w / 2], y = g.row(0) + g.th; sp.push(rawS("stg", x.map(v => `<path d="M${f1(v)} ${f1(y)}V${f1(g.row(1))}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`).join(""), { z:0, o:gd * op })); }
    [g.fx, g.m, g.mv].forEach((i, n) => boxB(sp, "st" + i, L[i], op, cell, g.k, n < 2 ? 0 : 2));
    [0, 1, 2].forEach(i => swapW(lz(A, "al", i), lz(B, "al", i), t, (h, p, k) => { let Q = L[i]; const cov = i === 2 && g.m !== 2 && B.pos === "c" && !B.free; if(cov){ const v = B.A[g.mv] * g.k; Q = Object.assign({}, Q, { w:Q.w - v, cx:Q.cx + (g.m === 1 ? v / 2 : -v / 2) }); }
      labB(sp, "stl" + i + k, Q, cov ? h : h, p * op, i === g.mv && (B.pos === "w" || !B.pos) || i === g.m, b); }));
    if(B.pc && z && op === 1 && !G.card){ const M = L[g.mv]; G.st = { g, b, M, S:B }; sp.push(rawS("sth", `<g fill="${SDC[g.mv].s}">${[-1, 0, 1].map(j => `<circle cx="${f1(M.cx + j * G.u * .5)}" cy="${f1(M.cy + M.h / 2 - G.u * .42)}" r="${f1(G.u * .13)}"/>`).join("")}</g>`, { z:3 })); }
  }
  /* the squares of the triangle picture, as boxes in the same form */
  function sqB(b, S1){ const F = sdF(b, S1.W, S1.mg == null ? 1.35 : S1.mg), Z = sqsT(ptsT(S1.T)).map(Q => Q.map(F.P)); return Z.map((Q, i) => { const c = cenP(Q), s = dist(Q[0], Q[1]), e = vS(Q[1], Q[0]); let a = Math.atan2(e[1], e[0]) / RADN; a = ((a % 90) + 135) % 90 - 45; return { cx:c[0], cy:c[1], w:s, h:s, ro:a, o:S1.sq ? S1.sq[i] : 1, d:S1.da && S1.da[i] ? 1 : 0, i }; }); }
  function mqS(sp, b, A, B, t){
    const back = A.m === "st", S1 = back ? A : B, S0 = back ? B : A, v = back ? 1 - t : t, tr = seg(v, 0, .3), q = sqB(b, S0), s = stB(b, S1), L = s.L.map((z, i) => mixB(q[i], z, ease(seg(v, .12, 1)))); L[s.g.m].o = lerp(q[s.g.m].o, S1.ms ? 1 : 0, S1.ms ? 1 : seg(v, .05, .4));
    if(tr < 1) sdS(sp, b, Object.assign({}, S0, { sq:[0, 0, 0], al:null, hd:null }), Object.assign({}, S0, { sq:[0, 0, 0], al:null, hd:null }), 1, { o:1 - tr });
    [s.g.fx, s.g.m, s.g.mv].forEach((i, n) => boxB(sp, "st" + i, L[i], 1, false, s.g.k, n < 2 ? 1 : 2));
    [0, 1, 2].forEach(i => { const h = lz(S1, "al", i) || lz(S0, "al", i); labB(sp, "stl" + i, L[i], h, L[i].o, i !== s.g.fx, b); });
  }

  /* ---------------- equal parts ---------------- */
  function btS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, [m, n] = B.L, d = B.d || 0, one = (B.S - d) / (m + n), k = (b.w - u * 2.4) / B.S, x0 = b.x + u * 1.2, th = clamp(b.h * .22, u * 2.4, u * 4.8), gp = clamp(b.h * .1, u * 1.6, u * 3), y0 = b.y + (b.h - 2 * th - gp) / 2 + u * .3, y1 = y0 + th + gp, X = v => x0 + v * k, cut = lerp(A.cut ? 1 : 0, B.cut ? 1 : 0, t), w0 = m * one, C = SDC;
    sp.push(rawS("bt2", boxR(x0, y0, B.S * k, th, C[2].f, C[2].s, 2.8), { z:0, o:op }), rawS("bt0", boxR(x0, y1, w0 * k, th, C[0].f, C[0].s, 2.8), { z:0, o:op }), rawS("bt1", boxR(X(w0), y1, (B.S - w0) * k, th, C[1].f, C[1].s, 2.8), { z:0, o:op }));
    sp.push(rawS("btg", `<path d="M${f1(x0)} ${f1(y0 + th)}V${f1(y1)}M${f1(X(B.S))} ${f1(y0 + th)}V${f1(y1)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:0, o:op }));
    if(cut > .02){ let p = ""; for(let i = 1; i <= m + n - (d ? 0 : 1); i++) p += `M${f1(X(i * one))} ${f1(y0)}v${f1(th)}${i === m ? "" : `M${f1(X(i * one))} ${f1(y1)}v${f1(th)}`}`; sp.push(rawS("btc", (d ? boxR(X(B.S - d), y0, d * k, th, "#fef3c7", "#d97706", 2.2) + boxR(X(B.S - d), y1, d * k, th, "#fef3c7", "#d97706", 2.2) : "") + `<path d="${p}" stroke="${COL.ink}" stroke-width="2.4" stroke-dasharray="7 5" fill="none"/>`, { z:1, o:cut * op })); }
    const fs = Math.min(u * 1.2, th * .46), lab = (key, x, y, h, c, w, dy) => { const W = txW(h, fs) + fs; if(W < w) sp.push(pillS(key, x, y + fs * .33, h, fs, "#fff", c.s, c.k, { o:op })); else sp.push(pillS(key, clamp(x, b.x + W / 2, b.x + b.w - W / 2), dy, h, fs, "#fff", c.s, c.k, { o:op })); };
    const E = S1 => { const e = {}; const q = []; [[S1.al && S1.al[2], x0 + B.S * k / 2, y0, C[2], B.S * k, -1], [S1.al && S1.al[0], X(w0 / 2), y1, C[0], w0 * k, 1], [S1.al && S1.al[1], X(w0 + (B.S - w0) / 2), y1, C[1], (B.S - w0) * k, 1]].forEach(([h, x, y, c, w, s], i) => { if(!h) return; const sp0 = sp.length; lab("btl" + i, x, s < 0 ? y - u * 1.1 : y + th + u * .95, h, c, 1e9); q.push(sp.pop()); void sp0; e["l" + i + h] = [q.pop()]; });
      if(S1.one){ const L = []; for(let i = 0; i < m + n; i++) if(one * k > txW(S1.one, fs * .9) + 8) L.push(txS("bto" + i, X((i + .5) * one), y0 + th / 2 + fs * .33, S1.one, { fs:fs * .9, c:C[2].k, fix:true, own:true, z:3 })); if(d && d * k > txW(cmA(d), fs * .8) + 6) L.push(txS("btd", X(B.S - d / 2), y0 + th / 2 + fs * .3, cmA(d), { fs:fs * .8, c:"#92400e", fix:true, own:true, z:3 })); e["o" + S1.one] = L; } return e; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
  }

  /* ---------------- on a ruler ---------------- */
  function rlF(b, S1){ const u = G.u, ht = S1.b, hi = S1.hi, bot = u * 4.7, U = Math.min((b.w - u * 2.6) / hi, (b.h - bot - u * 1.7) / (ht + .1)), w = U * hi, x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - u * 1.7 - (ht + .1) * U) * .35; return { U, x0, y, X:v => x0 + v * U, Y:v => y - v * U, P:p => [x0 + p[0] * U, y - p[1] * U] }; }
  const rlX = S1 => S1.miss === 2 ? Math.hypot(S1.a, S1.b) : S1.a;   // the side being measured. For a shorter side, a is that side and it lies along the ruler already
  function tickP(F, y, lo, hi, st, len){ let p = ""; const n = Math.round((hi - lo) / st); for(let i = 0; i <= n; i++){ const v = lo + i * st, l = len(i, n9(v)); if(l) p += `M${f1(F(v))} ${f1(y)}v${f1(l)}`; } return p; }
  function rlS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, F = rlF(b, B), x = rlX(B), hy = B.miss === 2, ph0 = Math.atan2(B.b, B.a) / RADN, sw = lerp(A.sw || 0, B.sw || 0, t), C = SDC, tri = lerp(A.tri == null ? 1 : A.tri, B.tri == null ? 1 : B.tri, t) * op, big = Math.hypot(B.a, B.b);
    const mm = F.U >= 34, h2 = u * 2.15, e = u * .55;
    sp.push(rawS("rlR", `<rect x="${f1(F.x0 - e)}" y="${f1(F.y)}" width="${f1(B.hi * F.U + 2 * e)}" height="${f1(h2)}" rx="4" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/><path d="${tickP(F.X, F.y, 0, B.hi, mm ? .1 : .5, (i, v) => isInt(v) ? u * .85 : isInt(n9(v * 2)) ? u * .58 : u * .34)}" stroke="#713f12" stroke-width="${mm ? 1.25 : 1.6}" fill="none"/>`, { z:0, o:op }), { t:"nums", k:"rlN", list:Array.from({ length:B.hi + 1 }, (_, i) => ({ x:F.X(i), y:F.y + u * 1.82, h:String(i), a:"middle" })), fs:u * .92, o:op, z:1 });
    if(F.U > u * 2.4) capS(sp, "rlc", F.X(.5), F.y + u * 1.75, "cm", { fs:u * .9, c:"#854d0e", o:op });
    const Pa = [F.X(B.a), F.y], Pb = [F.X(B.a), F.Y(B.b)], P0 = [F.x0, F.y], c1 = hy ? C[0] : C[1], c0 = hy ? C[0] : C[0]; void c1; void c0;
    const cr = hy ? [0, 1, 2] : B.miss === 0 ? [0, 1, 2] : [1, 0, 2];   // colours of: along the ruler, up, the slope
    if(tri > .02){ const g = 1 - .62 * (hy ? sw : 0); sp.push(rawS("rlT", pathP([P0, Pa, Pb], TRF.f, "none", 0) + `<path d="${raD(Pa, P0, Pb, Math.min(u * .9, Math.min(B.a, B.b) * F.U * .3))}" fill="#fff" stroke="${TRF.s}" stroke-width="2.2"/>`, { z:1, o:tri * g }), lnS("rlb", Pa, Pb, C[cr[1]].s, { sw:4, z:2, o:tri * g }), lnS("rla", P0, Pa, C[cr[0]].s, { sw:hy ? 4 : 6, z:2, o:tri * (hy ? g : 1) })); if(!hy) sp.push(lnS("rlh", P0, Pb, C[2].s, { sw:4, z:2, o:tri })); }
    const ph = ph0 * (1 - sw), E = hy ? F.P([big * cs_(ph), big * sn_(ph)]) : Pb;
    if(hy){ if(sw > .01 || B.hd) sp.push(rawS("rlA", `<path d="M${f1(Pb[0])} ${f1(Pb[1])}A${f1(big * F.U)} ${f1(big * F.U)} 0 0 1 ${f1(F.X(big))} ${f1(F.y)}" fill="none" stroke="${C[2].s}" stroke-opacity=".5" stroke-width="2.2" stroke-dasharray="6 5"/>`, { z:1, o:op * (tri > .02 ? 1 : tri) })); sp.push(lnS("rlh", P0, E, C[2].s, { sw:Math.max(5, u * .34), z:3, o:op })); }
    const mx = F.X(x), on = hy ? seg(sw, .97, 1) : B.xl || A.xl ? 1 : 0; if(on > .02) sp.push(rawS("rlM", `<path d="M${f1(mx)} ${f1(F.y - u * .35)}V${f1(F.y + h2)}" stroke="${C[hy ? 2 : B.miss].s}" stroke-width="2.8"/>`, { z:3, o:on * op }));
    /* words */
    const L3 = S1 => { const Q = {}, sl = S1.sl || [], sL = S1.sw || 0, fT = S1.tri === 0 ? 0 : 1; if(fT){ if(sl[0]) Q["a" + sl[0]] = [pillS("rl0", (P0[0] + Pa[0]) / 2 + (hy ? B.a * F.U * .16 : 0), F.y - u * .55, sl[0], Math.min(u * 1.02, B.a * F.U / (txW(sl[0], 1) + 1.4)), "#fff", C[cr[0]].s, C[cr[0]].k)]; if(sl[1]){ const w = txW(sl[1], u * 1.02) + u, r = Pa[0] + w + 4 < b.x + b.w; Q["b" + sl[1]] = [pillS("rl1", Pa[0] + (r ? w / 2 + u * .2 : -w / 2 - u * .2), (Pa[1] + Pb[1]) / 2 + (hy && sL ? -u * .8 : 0), sl[1], u * 1.02, "#fff", C[cr[1]].s, C[cr[1]].k)]; } }
      if(sl[2] && (fT || sL)){ const w = txW(sl[2], u * 1.1) / 2 + u * .55; let p; if(sL >= 1) p = [clamp(F.X(big) + w * .2, b.x + w, b.x + b.w - w), F.y - u * 1.25]; else { const m = midP(P0, Pb), n = unit2([0, 0], [P0[1] - Pb[1], Pb[0] - P0[0]].map((v, i) => i ? -Math.abs(v) : -Math.abs(v))); p = [Math.max(b.x + w, m[0] + n[0] * (u * .9 + w * .7)), m[1] + n[1] * u * 1.2 + u * .3]; } if(sL === 0 || sL >= 1) Q["h" + sl[2] + (sL >= 1 ? "s" : "")] = [pillS("rl2", p[0], p[1], sl[2], u * 1.1, "#fff", C[2].s, C[2].k)]; }
      if(S1.zn){ const [p, q] = S1.zn; Q["z" + p + q] = [rawS("rlz", `<rect x="${f1(F.X(p))}" y="${f1(F.y)}" width="${f1((q - p) * F.U)}" height="${f1(h2)}" fill="${C[hy ? 2 : B.miss].s}" fill-opacity=".2"/>`, { z:0 })].concat([p, q].map((v, i) => { const h = `${nS(v)}^{2} = ${nS(sqA(v))}`, fs = u * .95, w = txW(h, fs) + u, gap = (q - p) * F.U, dx = gap < w + 6 ? (i ? 1 : -1) * (w + 8 - gap) / 2 : 0; return pillS("rlq" + i, clamp(F.X(v) + dx, b.x + w / 2, b.x + b.w - w / 2), F.y + h2 + u * 1.35, h, fs, "#fff", COL.soft, COL.ink); })); }
      if(S1.xl && !S1.zn){ const w = txW(S1.xl, u * 1.05) / 2 + u * .5; Q["x" + S1.xl] = [pillS("rlx", clamp(mx, b.x + w, b.x + b.w - w), F.y + h2 + u * 1.35, S1.xl, u * 1.05, C[hy ? 2 : B.miss].f, C[hy ? 2 : B.miss].s, C[hy ? 2 : B.miss].k)]; }
      if(S1.lens) Q["l" + JSON.stringify([S1.lens, S1.mk, S1.hf])] = lensE(b, F, S1, x, C[hy ? 2 : B.miss], h2); return Q; };
    mixK(sp, A === B ? {} : L3(A), L3(B), A === B ? 1 : t, op);
    if(B.hd && z && op === 1 && !G.card){ G.rg = { F, big, ph0, p:E }; sp.push(hdlS("rlH", E, C[2].s, u * .62)); }
  }
  /* a part of the ruler, much bigger. The numbers under it, and the areas of the squares with those sides under them */
  function lensE(b, F, S1, x, c, h2){
    void h2; const u = G.u, [lo, hi] = S1.lens, fs = u * .98, mk = S1.mk || [], wM = m => Math.max(txW(nS(m.x), fs * 1.08), m.lab ? txW(m.lab, fs * .88) : 0) / 2, eg = Math.max(u * .6, ...mk.filter(m => m.x === lo || m.x === hi).map(m => wM(m) + u * .4)), x0 = b.x + eg + 2, x1 = b.x + b.w - eg - 2, k = (x1 - x0) / (hi - lo), X = v => x0 + (v - lo) * k, top = b.y + u * 1.2, room = F.y - top, y = top + Math.max(u * 2.7, Math.min(room * .42, u * 5.4)), H1 = u * 3.7, st = n9((hi - lo) / 20) <= .0101 ? .01 : .1, yb = Math.min(y + H1, F.y - u * .7);
    const E = [rawS("lnA", `<path d="M${f1(F.X(lo))} ${f1(F.y)}L${f1(x0 - eg)} ${f1(yb)}H${f1(x1 + eg)}L${f1(F.X(hi))} ${f1(F.y)}Z" fill="${c.s}" fill-opacity=".08" stroke="${c.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`, { z:0 }), rawS("lnB", `<rect x="${f1(x0 - eg)}" y="${f1(y)}" width="${f1(x1 - x0 + 2 * eg)}" height="${f1(yb - y)}" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.2"/><path d="${tickP(X, y, lo, hi, st, (i, v) => isInt(n9(v * 10)) ? u * 1.05 : isInt(n9(v * 20)) ? u * .75 : u * .42)}" stroke="#713f12" stroke-width="1.8" fill="none"/>`, { z:1 }), lnS("lnX", [X(x), y - u * 1.5], [X(x), y + u * 1.05], c.s, { sw:3.4, z:3 })];
    const w = txW(S1.val, u * 1.15) / 2 + u * .55; E.push(pillS("lnV", clamp(X(x), b.x + w, b.x + b.w - w), y - u * 1.75, S1.val, u * 1.15, "#fff", c.s, c.k));
    mk.forEach((m, i) => { const cl = m.c || (sqA(m.x) < n9(x * x) ? "#1d4ed8" : "#c2410c"), h = nS(m.x), w1 = wM(m) + 2, px = clamp(X(m.x), b.x + w1 + 2, b.x + b.w - w1 - 2); E.push(txS("lnm" + i, px, y + u * 2.02, h, { fs:fs * 1.08, c:COL.ink, fix:true, own:true, z:3 })); if(m.lab) E.push(txS("lna" + i, px, y + u * 3.18, m.lab, { fs:fs * .88, c:cl, fix:true, own:true, z:3 })); });
    return E;
  }

  /* ---------------- how long could it be? ---------------- */
  const lnR = S1 => S1.miss === 2 ? { lo:Math.max(...S1.k), up:n9(S1.k[0] + S1.k[1]) } : { lo:n9(S1.k[1] - S1.k[0]), up:S1.k[1] };
  function lnGS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, hy = B.miss === 2, { lo, up } = lnR(B), M = Math.ceil(up * 1.42), x0 = b.x + u * 1.4, x1 = b.x + b.w - u * 1.8, k = (x1 - x0) / M, X = v => x0 + v * k, bh = clamp(b.h * .1, u * 1.25, u * 2.1), y0 = b.y + clamp(b.h * .1, u * .8, u * 3), y1 = y0 + bh + u * 1.3, y = Math.min(b.y + b.h - u * 6.2, Math.max(y1 + bh + u * 2.6, b.y + b.h * .6)), C = SDC, big = B.k[0] >= B.k[1] ? 0 : 1, kn = hy ? null : 1 - B.miss;
    const st = [1, 2, 5, 10].find(s => s * k > txW(String(M), u * .92) + u * .6) || 20, L = []; let g = ""; for(let i = 0; i <= M; i++){ g += `<path d="M${f1(X(i))} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.line}" stroke-width="1.7"/>`; if(i % st === 0) L.push({ x:X(i), y:y + u * 1.5, h:String(i), a:"middle" }); }
    sp.push(rawS("lnL", `<path d="M${f1(x0)} ${f1(y)}H${f1(x1 + u * .9)}m${f1(-u * .55)} ${f1(-u * .35)}l${f1(u * .55)} ${f1(u * .35)}l${f1(-u * .55)} ${f1(u * .35)}" stroke="${COL.line}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${g}`, { z:1, o:op }), { t:"nums", k:"lnN", list:L, fs:u * .92, o:op, z:1 });
    const bar = (key, a, c, yy, col, h, z1) => { const fs = Math.min(u * .98, bh * .66), wd = (c - a) * k, E = [rawS(key, boxR(X(a), yy, wd, bh, col.f, col.s, 2.4), { z:0 })]; if(wd > txW(h, fs) + 6) E.push(txS(key + "t", X((a + c) / 2), yy + bh / 2 + fs * .34, h, { fs, c:col.k, fix:true, own:true, z:3 })); void z1; return E; };
    const Q = S1 => { const E = {}; if(S1.bars){ const [p, q] = S1.k; if(hy){ E.b1 = bar("lb1", 0, lo, y0, C[big], cmL(lo)); if(S1.bars > 1){ E.b2 = bar("lb2", 0, p, y1, C[0], cmL(p)).concat(bar("lb3", p, up, y1, C[1], cmL(q))); } } else { E.b1 = bar("lb1", 0, up, y0, C[2], cmL(up)); if(S1.bars > 1) E.b2 = bar("lb2", lo, up, y1, C[kn], cmL(p)); }
        const dr = (key, v, yy) => rawS(key, `<path d="M${f1(X(v))} ${f1(yy + bh)}V${f1(y)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:0 }); E.d1 = [dr("ld1", hy ? lo : up, y0)]; if(S1.bars > 1) E.d2 = [dr("ld2", hy ? up : lo, y1)]; }
      if(S1.zn){ const w = (up - lo) * k; E.zn = [rawS("lz", `<rect x="${f1(X(lo))}" y="${f1(y - u * .75)}" width="${f1(w)}" height="${f1(u * 1.5)}" fill="#86efac" fill-opacity=".55" stroke="#16a34a" stroke-width="2"/>`, { z:0 })]; if(w > txW("could be", u * .86, "ui") + 8 && S1.zn > 1) E.zn.push(txS("lzt", X((lo + up) / 2), y - u * 1.05, "could be", { cls:"ui", fs:u * .86, c:"#14532d", fix:true, own:true, z:3 })); }
      let row = [-1e9, -1e9]; (S1.cl || []).slice().sort((p, q) => p.v - q.v).forEach(c => { const off = c.v > M, x = off ? x1 + u * .4 : X(c.v), h = c.lab, fs = u * 1.02, w = txW(h, fs) + u * .9, i = x - w / 2 > row[0] + 5 ? 0 : 1; const px = clamp(x, b.x + w / 2, b.x + b.w - w / 2); row[i] = px + w / 2; const cc = c.ok == null ? ["#fff", C[hy ? 2 : B.miss].s, C[hy ? 2 : B.miss].k] : c.ok ? ["#dcfce7", "#16a34a", "#14532d"] : ["#ffe4e6", "#e11d48", "#9f1239"], yy = y + u * (3.1 + i * 1.75); E["c" + c.v + c.ok] = [rawS("lc" + c.v, `<path d="M${f1(lerp(x, px, .5))} ${f1(y + u * 1.78)}L${f1(px)} ${f1(yy - u * .7)}" stroke="${cc[1]}" stroke-width="2.4"/>`, { z:0 }), off ? rawS("lo" + c.v, "", { z:0 }) : dotS("lq" + c.v, [x, y], cc[1], u * .4, { z:4 }), pillS("lp" + c.v, px, yy, off ? `${h} →` : h, off ? fs * .96 : fs, cc[0], cc[1], cc[2])]; });
      return E; };
    mixK(sp, A === B ? {} : Q(A), Q(B), A === B ? 1 : t, op);
  }

  /* ---------------- someone's working, a line at a time, beside the triangle it is about: { m:"wk", L:[lines], bad: which line is wrong (null: not said yet), S: the sdS picture } ---------------- */
  function wkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, L = B.L, n = L.length, w1 = fs => Math.max(...L.map(h => txW(h, fs))) + fs * 3.6, fS = Math.min(u * 1.4, (b.w - u * 13.5) / w1(1)), side = fS > u * .92, wide = b.w, fs = side ? fS : clamp(wide / w1(1), u * .8, u * 1.4), pw = Math.min(w1(fs), wide), lh = fs * 2.05, ph = lh * n + fs * .9, b2 = side ? { x:b.x + pw + u * .8, y:b.y, w:b.w - pw - u * .8, h:b.h } : { x:b.x, y:b.y + ph + u * .6, w:b.w, h:b.h - ph - u * .6 }, px = side ? b.x : b.x + (b.w - pw) / 2, py = side ? b.y + Math.max(0, (b.h - ph) * .42) : b.y;
    let g = `<rect x="${f1(px)}" y="${f1(py)}" width="${f1(pw)}" height="${f1(ph)}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="2"/><path d="M${f1(px + fs * 1.9)} ${f1(py)}V${f1(py + ph)}" stroke="#fca5a5" stroke-width="1.8"/>`; for(let i = 0; i < n; i++) g += `<path d="M${f1(px + 2)} ${f1(py + lh * (i + 1) + fs * .3)}H${f1(px + pw - 2)}" stroke="#dbeafe" stroke-width="1.6"/>`;
    sp.push(rawS("wkP", g, { z:0, o:op })); L.forEach((h, i) => { const y = py + lh * (i + 1); sp.push(txS("wkn" + i, px + fs * .95, y - fs * .1, String(i + 1), { fs:fs * .86, c:"#64748b", cls:"ui", fix:true, own:true, z:2, o:op }), txS("wkl" + i, px + fs * 2.5, y - fs * .1, h, { fs, a:"start", c:COL.ink, fix:true, own:true, z:2, o:op })); });
    const E = S1 => { if(S1.bad == null) return {}; const y = py + lh * S1.bad; return { ["b" + S1.bad]:[rawS("wkb", `<rect x="${f1(px + 3)}" y="${f1(y + fs * .42)}" width="${f1(pw - 6)}" height="${f1(lh - fs * .24)}" rx="5" fill="#fecdd3" fill-opacity=".6" stroke="#e11d48" stroke-width="2"/>`, { z:1 })] }; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
    if(B.S && b2.h > u * 8.5 && b2.w > u * 8) sdS(sp, b2, A.S || B.S, B.S, t, o);
  }


  /* ================= relate/corner.js: is the corner right? the converse, triads, and a triangle made bigger (Stage 4 Pythagoras, 29 December 2026) =================
     After parts.js, sqline.js, dots.js, sides.js and missing.js. Blue and orange are the two sides that meet at the corner being tested. Purple is the longest side, which faces it.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       tri3([area, area, area], r, fl)   three sides, as the areas of their squares, in any order → { A:[blue, orange, purple], s, S: the two smaller together, d: S less the biggest, v:"r" | "n" | "w" a right angle, a narrower corner, a wider one, g its size, T for sdS, at: which place each came from }
       lsS  { m:"ls", s, h, c:[0, 1, 2 or null] }   three lengths, one under another, before there is a triangle
       jsS  { m:"js", A, jn, al, df, cell }   the three squares as strips, all equally wide: the two smaller ones end to end under the biggest · jn 0 apart → 1 joined · df what is left over, or the gap (and the two ends much bigger, when it is small) · mjS from the triangle's squares to the strips and back
       sdX  what sdS draws, and mk:k each square cut into k by k copies of a smaller one · sm:T0 the smaller triangle inside · qa a "?" in the corner, with an arc that gives nothing away
       opS  { m:"op", a, b, c, mk:[[c, kind]], sq, cl }   two sides are fixed and the third is c: the triangle, and a line of every length the third side could be, marked "r" "n" "w"
       bdS  { m:"bd", n, r, un, al }   an n by n square with a border of small squares, and the r by r square that the border makes. un 0 → 1: they move across
       tgS  { m:"tg", N, x, y, got:[[x, y]], ray, hd }   a map of triads: how far is (x, y) from the corner?
       ttS  { m:"tt", s:[a, b, c], jn, l1, l2, q }   a triangle with an unknown corner, and a right‑angled one made from the same two sides. jn 0 → 1: one slides onto the other
       pqS  { m:"pq", P, Q, up:[word, on, true?], dn:[word, on, true?] }   if P then Q, and the same backwards
       ctS, prS, fgX  something from life · odd squares in pairs · a figure with a "?" in one corner
       dnS  { m:"dn", lo, hi, x, band, tg, ar }   a measured length, everything it could really be, and the squares of those lengths */
  const VC = { r:{ s:"#15803d", f:"#dcfce7", k:"#14532d" }, w:{ s:"#e11d48", f:"#ffe4e6", k:"#9f1239" }, n:{ s:"#4f46e5", f:"#e0e7ff", k:"#312e81" } };
  function tri3(z, r, fl){ const at = [0, 1, 2].sort((i, j) => z[i] - z[j] || i - j), [i, j] = [at[0], at[1]].sort((p, q) => p - q), A = [z[i], z[j], z[at[2]]], s = A.map(Math.sqrt), S1 = n9(A[0] + A[1]), d = n9(S1 - A[2]), g = d === 0 ? 90 : Math.acos(clamp(d / (2 * s[0] * s[1]), -1, 1)) / RADN; return { A, s, S:S1, d, v:d === 0 ? "r" : d > 0 ? "n" : "w", g, T:{ a:s[0], b:s[1], g, r:r || 0, fl:!!fl }, at:[i, j, at[2]] }; }

  /* ---------------- three lengths ---------------- */
  function lsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, M = Math.max(...B.s), k = Math.min((b.w - u * 3) / M, u * 5.5), gp = clamp(b.h / 4, u * 2.2, u * 4.4), y0 = b.y + b.h / 2 - gp, x0 = b.x + (b.w - M * k) / 2, GR = { s:"#64748b", k:"#334155" };
    const E = S1 => { const Q = {}; S1.s.forEach((v, i) => { const c = S1.c[i] == null ? GR : SDC[S1.c[i]], y = y0 + i * gp, w = v * k, fs = Math.min(u * 1.15, 26), e = u * .55; Q[i + "|" + S1.c[i]] = [rawS("ls" + i, `<path d="M${f1(x0)} ${f1(y - e)}V${f1(y + e)}M${f1(x0 + w)} ${f1(y - e)}V${f1(y + e)}" stroke="${c.s}" stroke-width="3" stroke-linecap="round"/><path d="M${f1(x0)} ${f1(y)}H${f1(x0 + w)}" stroke="${c.s}" stroke-width="${f1(Math.max(5, u * .36))}"/>`, { z:0 }), pillS("lsl" + i, x0 + w / 2, y + fs * .33, S1.h[i], fs, "#fff", c.s, c.k)]; }); return Q; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
  }

  /* ---------------- the strips ---------------- */
  function jsG(b, S1){
    const u = G.u, [p, q, c] = S1.A, tot = Math.max(p + q, c), gx = u * 1.3, k = (b.w - u * 2.2 - gx) / tot, d = n9(p + q - c), ln = Math.abs(d) > 0 && Math.abs(d) * k < Math.max(30, u * 2), th = clamp(b.h * (ln ? .155 : .2), u * 1.9, u * 4.4), gp = clamp(b.h * .1, u * 1.7, u * 3), low = ln ? u * 1.7 + Math.max(u * 4.4, th * 1.6) : u * 2, y0 = b.y + Math.max(u * .4, (b.h - 2 * th - gp - low) * .5), x0 = b.x + (b.w - tot * k) / 2; return { u, k, d, ln, th, gp, y0, y1:y0 + th + gp, x0, tot, gx, p, q, c };
  }
  const jsB = (g, jn) => [[g.x0 - (1 - jn) * g.gx / 2, g.y1, g.p], [g.x0 + g.p * g.k + (1 - jn) * g.gx / 2, g.y1, g.q], [g.x0, g.y0, g.c]].map(([x, y, v], i) => ({ cx:x + v * g.k / 2, cy:y + g.th / 2, w:v * g.k, h:g.th, ro:0, o:1, d:0, i }));
  const HATP = id => `<defs><pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fff1f2"/><rect width="3.4" height="9" fill="#fb7185"/></pattern></defs>`;
  function jsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, g = jsG(b, B), u = g.u, jn = lerp(A.jn == null ? 1 : A.jn, B.jn == null ? 1 : B.jn, t), L = jsB(g, jn), df = lerp(A.df ? 1 : 0, B.df ? 1 : 0, t), X = v => g.x0 + v * g.k, yb = g.y1 + g.th;
    [2, 0, 1].forEach(i => boxB(sp, "st" + i, L[i], op, B.cell && [g.p, g.q, g.c].every(isInt), g.k, 0));
    [0, 1, 2].forEach(i => swapW(lz(A, "al", i), lz(B, "al", i), t, (h, p, k) => labB(sp, "stl" + i + k, L[i], h, p * op, i < 2, b)));
    if(df > .02){
      const s = n9(g.p + g.q), [e0, e1] = [Math.min(s, g.c), Math.max(s, g.c)], over = g.d > 0, c = g.d === 0 ? VC.r : over ? VC.n : VC.w; let q = `<path d="M${f1(X(g.c))} ${f1(g.y0 - u * .35)}V${f1(yb + u * .35)}" stroke="${c.s}" stroke-width="2.6" stroke-dasharray="7 5"/>`;
      if(g.d) q += HATP("jsHat") + `<rect x="${f1(X(e0))}" y="${f1(g.y1)}" width="${f1((e1 - e0) * g.k)}" height="${f1(g.th)}" fill="${over ? "rgba(79,70,229,.5)" : "url(#jsHat)"}" stroke="${c.s}" stroke-width="2"/>`;
      sp.push(rawS("jsd", q, { z:1, o:df * op }));
      const lab = g.d === 0 ? "just right" : `${over ? "left over" : "gap"} ${cmA(Math.abs(g.d))}`, fs = u * 1.08, w = txW(lab, fs, "ui") / 2 + u * .7;
      if(!g.ln) sp.push(pillS("jsl", clamp(X((e0 + e1) / 2), b.x + w, b.x + b.w - w), yb + u * 1.5, lab, fs, "#fff", c.s, c.k, { o:df * op, cls:"ui" }));
      else {
        const a = Math.max(0, Math.floor(e0) - 3), z = e1 + (over ? .6 : .6), wl = Math.min(b.w - u * 3, u * 30), kl = wl / (z - a), yl = yb + u * 1.7, hl = Math.max(u * 4.4, g.th * 1.6), r = (hl - u * .8) / 2, xl = clamp(X(e1) - wl + u, b.x + 2, b.x + b.w - wl - 2), XL = v => xl + (v - a) * kl, y1 = yl + u * .3, y2 = y1 + r + u * .2, ce = (y, to, sd, from) => { let h = `<rect x="${f1(XL(a))}" y="${f1(y)}" width="${f1((to - a) * kl)}" height="${f1(r)}" fill="${SDC[sd].f}" stroke="${SDC[sd].s}" stroke-width="2.4"/>`; for(let i = Math.ceil(a + 1e-9); i < to - 1e-9; i++) h += `<path d="M${f1(XL(i))} ${f1(y)}v${f1(r)}" stroke="${SDC[sd].s}" stroke-opacity=".55" stroke-width="1.6"/>`; void from; return h; };
        let v = HATP("jsHa2") + `<path d="M${f1(X(a))} ${f1(yb)}L${f1(xl - 3)} ${f1(yl)}V${f1(yl + hl)}H${f1(xl + wl + 3)}V${f1(yl)}L${f1(X(z))} ${f1(yb)}Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="6 4"/>${ce(y1, g.c, 2)}${ce(y2, s, 1)}`; v += over ? `<rect x="${f1(XL(g.c))}" y="${f1(y2)}" width="${f1((s - g.c) * kl)}" height="${f1(r)}" fill="rgba(79,70,229,.5)" stroke="${c.s}" stroke-width="2.4"/>` : `<rect x="${f1(XL(s))}" y="${f1(y2)}" width="${f1((g.c - s) * kl)}" height="${f1(r)}" fill="url(#jsHa2)" stroke="${c.s}" stroke-width="2.4"/>`;
        sp.push(rawS("jsL", v, { z:1, o:df * op }), pillS("jsl", clamp(XL(a) + w + u * .3, xl + w, b.x + b.w - w), y2 + r / 2 + fs * .33, lab, fs, "#fff", c.s, c.k, { o:df * op, cls:"ui" }));
      }
    }
  }
  function mjS(sp, b, A, B, t){
    const back = A.m === "js", S1 = back ? A : B, S0 = back ? B : A, v = back ? 1 - t : t, tr = seg(v, 0, .3), q = sqB(b, S0), g = jsG(b, S1), s = jsB(g, S1.jn == null ? 1 : S1.jn), L = s.map((z, i) => mixB(q[i], z, ease(seg(v, .12, 1)))), bare = Object.assign({}, S0, { sq:[0, 0, 0], al:null, hd:null, mk:null, on1:0, qa:0 });
    if(tr < 1) sdS(sp, b, bare, bare, 1, { o:1 - tr }); [2, 0, 1].forEach(i => boxB(sp, "st" + i, L[i], 1, false, g.k, i === 2 ? 1 : 2)); [0, 1, 2].forEach(i => { const h = lz(S1, "al", i) || lz(S0, "al", i); labB(sp, "stl" + i, L[i], h, L[i].o, i < 2, b); });
  }

  /* ---------------- the triangle and its squares, with a little more on top ---------------- */
  function sdX(sp, b, A, B, t, o){
    sdS(sp, b, A, B, t, o); const op = (o && o.o) == null ? 1 : o.o, mk = lerp(A.mk ? 1 : 0, B.mk ? 1 : 0, t), qa = lerp(A.qa ? 1 : 0, B.qa ? 1 : 0, t); if(mk < .02 && qa < .02) return;
    const u = G.u, F = sdF(b, mixW(A.W, B.W, t), lerp(A.mg == null ? 1.35 : A.mg, B.mg == null ? 1.35 : B.mg, t)), P = ptsT(mixT(A.T, B.T, t)), Z = P.map(F.P);
    if(mk > .02){ const k = B.mk || A.mk; let g = ""; sqsT(P).forEach((Q, i) => { g += `<path d="${gridP(Q.map(F.P), k)}" stroke="${SDC[i].s}" stroke-width="${k > 5 ? 1.4 : k > 3 ? 1.8 : 2.6}" fill="none"/>`; }); if(k <= 6){ let q = ""; for(let i = 1; i < k; i++){ const s = i / k, p = [lerp2(Z[0], Z[1], s), lerp2(Z[0], Z[2], s), lerp2(Z[1], Z[2], s), lerp2(Z[1], Z[0], s), lerp2(Z[2], Z[0], s), lerp2(Z[2], Z[1], s)]; q += `M${f1(p[0][0])} ${f1(p[0][1])}L${f1(p[1][0])} ${f1(p[1][1])}M${f1(p[2][0])} ${f1(p[2][1])}L${f1(p[3][0])} ${f1(p[3][1])}M${f1(p[4][0])} ${f1(p[4][1])}L${f1(p[5][0])} ${f1(p[5][1])}`; } g += `<path d="${q}" stroke="${TRF.s}" stroke-opacity=".7" stroke-width="1.6" fill="none"/>`; } sp.push(rawS("sdM", g, { z:1, o:mk * op })); }
    if(qa > .02){ const r = Math.min(u * 1.5, Math.min(dist(Z[0], Z[1]), dist(Z[0], Z[2])) * .36), p = vA(Z[0], vK(unit2(Z[0], Z[1]), r)), q = vA(Z[0], vK(unit2(Z[0], Z[2]), r)), d1 = unit2(Z[0], Z[1]), d2 = unit2(Z[0], Z[2]), cr = d1[0] * d2[1] - d1[1] * d2[0], n = unit2([0, 0], vA(d1, d2)), at = vA(Z[0], vK(n, r + u * .95)); sp.push(rawS("sdq", `<path d="M${f1(p[0])} ${f1(p[1])}A${f1(r)} ${f1(r)} 0 0 ${cr > 0 ? 1 : 0} ${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${TRF.s}" stroke-width="2.4"/>`, { z:2, o:qa * op }), pillS("sdqt", at[0], at[1] + u * .36, "?", u * 1.1, "#fef9c3", "#ca8a04", "#713f12", { o:qa * op })); }
  }

  /* ---------------- two sides fixed, and every length the third could be ---------------- */
  const kindOf = (a, b, c) => { const z = [a, b, c].map(sqA).sort((p, q) => p - q), d = n9(z[0] + z[1] - z[2]); return Math.abs(d) < 1e-6 ? "r" : d > 0 ? "n" : "w"; };
  const opM = c => c >= 1e3 ? Math.sqrt(c - 1e3) : c;   // 1000 + n stands for √n
  function opS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, a = B.a, h = B.b, c = lerp(opM(A.c), opM(B.c), t), M = a + h + 1, lh = u * 5.6, x0 = b.x + u * 1.3, x1 = b.x + b.w - u * 1.3, k = (x1 - x0) / M, X = v => x0 + v * k, y = b.y + b.h - lh + u * 1.7, th = b.h - lh - u * 1.1, U = Math.min(th / h, (b.w - u * 4) / (Math.max(a, h) + h * .62)), g = Math.acos(clamp((a * a + h * h - c * c) / (2 * a * h), -1, 1)), cx = b.x + (b.w - (Math.max(a, h) - h * .62) * U) / 2 + 0, by = b.y + u * .5 + th, P = [[cx, by], [cx + a * U, by], [cx + h * U * Math.cos(g), by - h * U * Math.sin(g)]], z = t >= 1, kd = kindOf(a, h, opM(B.c)), big = c >= h ? 0 : 1;
    sp.push(rawS("opT", pathP(P, TRF.f, "none", 0), { z:0, o:op }), lnS("opa", P[0], P[1], SDC[0].s, { sw:4.5, z:1, o:op }), lnS("opb", P[0], P[2], SDC[1].s, { sw:4.5, z:1, o:op }), lnS("opc", P[1], P[2], "#0f766e", { sw:4.5, z:1, o:op }));
    if(z && B.cl){ const K = P[big ? 1 : 0], [E1, E2] = big ? [P[0], P[2]] : [P[1], P[2]], r = Math.min(u * 1.3, Math.min(dist(K, E1), dist(K, E2)) * .34), C = VC[kd]; if(kd === "r") sp.push(rawS("opR", `<path d="${raD(K, E1, E2, r * .8)}" fill="#fff" stroke="${C.s}" stroke-width="3"/>`, { z:2, o:op })); else { const p = vA(K, vK(unit2(K, E1), r)), q = vA(K, vK(unit2(K, E2), r)), d1 = unit2(K, E1), d2 = unit2(K, E2), cr = d1[0] * d2[1] - d1[1] * d2[0]; sp.push(rawS("opR", `<path d="M${f1(p[0])} ${f1(p[1])}A${f1(r)} ${f1(r)} 0 0 ${cr > 0 ? 1 : 0} ${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${C.s}" stroke-width="4"/>`, { z:2, o:op })); } }
    const lb = (key, p, q, s, C) => { const L = dist(p, q), fs = Math.min(u * 1.1, 26), n = midP(p, q); if(L > 6) sp.push(pillS(key, clamp(n[0], b.x + u * 2, b.x + b.w - u * 2), n[1] + fs * .33, s, fs, "#fff", C.s, C.k, { o:op })); }; lb("opla", P[0], P[1], cmL(a), SDC[0]); lb("oplb", P[0], P[2], cmL(h), SDC[1]); if(z || A.c === B.c) lb("oplc", P[1], P[2], B.lc || (B.c >= 1e3 ? `√{${B.c - 1e3}} cm` : cmL(B.c)), { s:"#0f766e", k:"#134e4a" });
    const st = k > txW("88", u * .9) + 5 ? 1 : 2; let s = `<path d="M${f1(x0)} ${f1(y)}H${f1(x1 + u * .5)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const L = []; for(let i = 0; i <= M; i++){ s += `<path d="M${f1(X(i))} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.line}" stroke-width="1.8"/>`; if(i % st === 0) L.push({ x:X(i), y:y + u * 1.55, h:String(i), a:"middle" }); }
    sp.push(rawS("opL", s, { z:0, o:op }), { t:"nums", k:"opN", list:L, fs:Math.max(u * .9, 10.4), o:op, z:1 }, capS_(sp, "opW", b.x + b.w / 2, y + u * 3.25, "the third side, in cm", u * .84, op));
    const E = S1 => { const Q = {}; (S1.mk || []).forEach(([v, kk]) => { const C = VC[kk]; Q["m" + v] = [rawS("opm" + v, `<circle cx="${f1(X(opM(v)))}" cy="${f1(y)}" r="${f1(Math.min(u * .5, k * .42))}" fill="${C.s}" stroke="#fff" stroke-width="2"/>`, { z:2 })]; }); return Q; }; mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
    if(B.cur !== false) sp.push(rawS("opq", `<path d="M${f1(X(c))} ${f1(y - u * .75)}l${f1(-u * .45)} ${f1(-u * .75)}h${f1(u * .9)}Z" fill="#0f766e"/>`, { z:3, o:op }));
  }
  const capS_ = (sp, k, x, y, h, fs, op) => txS(k, x, y, h, { cls:"ui", fs:Math.max(fs, 10.4), c:"#475569", fix:true, own:true, o:op, z:2 });

  /* ---------------- a border of small squares ---------------- */
  function bdG(b, n, r){ const u = G.u, N = n + 1, gp = Math.max(1.6, N * .12), wide = b.w / b.h > .9 || r > 4, tw = wide ? N + gp + r : N, thh = wide ? N : N + gp + r, U = Math.min((b.w - u * 1.6) / tw, (b.h - u * 4.4) / thh, u * 4.2), x0 = b.x + (b.w - tw * U) / 2, y0 = b.y + (b.h - thh * U) / 2 - u * .3; return { U, N, x0, y0, bx:wide ? x0 + (N + gp) * U : x0 + (N - r) / 2 * U, by:wide ? y0 + (N - r) * U : y0 + (N + gp) * U }; }
  function bdS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, { n, r } = B, g = bdG(b, n, r), U = g.U, un = lerp(A.un || 0, B.un || 0, t), nb = lerp(A.nb ? 1 : 0, B.nb ? 1 : 0, t), X = i => g.x0 + i * U, Y = j => g.y0 + j * U, C = SDC; let s = `<rect x="${f1(X(0))}" y="${f1(Y(1))}" width="${f1(n * U)}" height="${f1(n * U)}" fill="${C[1].f}" stroke="${C[1].s}" stroke-width="2.6"/>`, q = ""; if(U > 5) for(let i = 1; i < n; i++) q += `M${f1(X(i))} ${f1(Y(1))}V${f1(Y(n + 1))}M${f1(X(0))} ${f1(Y(1 + i))}H${f1(X(n))}`;
    sp.push(rawS("bdA", s + `<path d="${q}" stroke="${C[1].s}" stroke-opacity=".32" stroke-width="1.2" fill="none"/>` + `<rect x="${f1(X(0))}" y="${f1(Y(0))}" width="${f1(g.N * U)}" height="${f1(g.N * U)}" fill="none" stroke="${C[2].s}" stroke-width="3" ${un > .5 ? `stroke-dasharray="8 6"` : ""}/>`, { z:0, o:op }));
    if(nb < 1){ const m = 2 * n + 1, L = []; for(let i = 0; i < m; i++){ const p = i <= n ? [X(i), Y(0)] : [X(n), Y(i - n)], e = [g.bx + (i % r) * U, g.by + (r - 1 - Math.floor(i / r)) * U], v = clamp(un * 1.9 - .9 * i / m, 0, 1), f = ease(v); L.push(`<rect x="${f1(lerp(p[0], e[0], f) + .6)}" y="${f1(lerp(p[1], e[1], f) - Math.sin(Math.PI * f) * U * .8 + .6)}" width="${f1(U - 1.2)}" height="${f1(U - 1.2)}" fill="${C[0].f}" stroke="${C[0].s}" stroke-width="${U > 12 ? 1.8 : 1.1}"/>`); } sp.push(rawS("bdB", L.join(""), { z:1, o:op * (1 - nb) })); }
    const al = (S1, i) => S1.al ? S1.al[i] || null : null, put = (key, i, x, y, w, c) => swapW(al(A, i), al(B, i), t, (h, p, k) => { if(p < .02) return; const fs = Math.min(u * 1.2, w ? w / (txW(h, 1) + 1) : 99); sp.push(pillS(key + k, clamp(x, b.x + txW(h, fs) / 2 + fs, b.x + b.w - txW(h, fs) / 2 - fs), y + fs * .33, h, Math.max(fs, 11), "#fff", c.s, c.k, { o:p * op })); });
    put("bdl0", 0, X(n / 2), Y(1 + n / 2), n * U, C[1]); put("bdl1", 1, g.bx + r * U / 2, g.by + r * U + u * 1.15, 0, C[0]); put("bdl2", 2, X(g.N / 2), Y(g.N) + u * 1.15, 0, C[2]);
  }

  /* ---------------- the map of triads ---------------- */
  function tgG(b, N){ const u = G.u, U = Math.min((b.w - u * 3.4) / N, (b.h - u * 3.6) / N), x0 = b.x + (b.w - N * U) / 2 + u * .7, y0 = b.y + (b.h + N * U) / 2 - u * .5; return { U, X:v => x0 + v * U, Y:v => y0 - v * U, V:p => [(p[0] - x0) / U, (y0 - p[1]) / U] }; }
  function tgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, N = B.N, F = tgG(b, N), x = lerp(A.x, B.x, t), y = lerp(A.y, B.y, t), st = F.U * 2 > txW("24", u * .85) + 4 ? 2 : 4; let g = ""; for(let i = 0; i <= N; i++) g += `M${f1(F.X(i))} ${f1(F.Y(0))}V${f1(F.Y(N))}M${f1(F.X(0))} ${f1(F.Y(i))}H${f1(F.X(N))}`;
    sp.push(rawS("tgG", `<path d="${g}" stroke="#cbd5e1" stroke-width="1" fill="none"/><path d="M${f1(F.X(0))} ${f1(F.Y(N))}V${f1(F.Y(0))}H${f1(F.X(N))}" stroke="${COL.line}" stroke-width="2.6" fill="none"/>`, { z:0, o:op }));
    const L = []; for(let i = 0; i <= N; i += st){ L.push({ x:F.X(i), y:F.Y(0) + u * 1.2, h:String(i), a:"middle" }); if(i) L.push({ x:F.X(0) - u * .4, y:F.Y(i) + u * .3, h:String(i), a:"end" }); } sp.push({ t:"nums", k:"tgN", list:L, fs:Math.max(u * .85, 10.4), o:op, z:1 });
    if(B.ray) sp.push(rawS("tgr", (() => { const m = Math.max(B.x, B.y), k = N / m; return `<path d="M${f1(F.X(0))} ${f1(F.Y(0))}L${f1(F.X(B.x * k))} ${f1(F.Y(B.y * k))}" stroke="#7c3aed" stroke-width="2.4" stroke-dasharray="7 6" stroke-opacity=".55"/>`; })(), { z:1, o:op }));
    const P = [[0, 0], [x, 0], [x, y]].map(p => [F.X(p[0]), F.Y(p[1])]); sp.push(rawS("tgT", pathP(P, "rgba(255,228,230,.75)", "none", 0) + `<path d="${raD(P[1], P[0], P[2], Math.min(u * .8, Math.min(x, y) * F.U * .3))}" fill="#fff" stroke="${TRF.s}" stroke-width="2"/>`, { z:1, o:op }), lnS("tga", P[0], P[1], SDC[0].s, { sw:4.5, z:2, o:op }), lnS("tgb", P[1], P[2], SDC[1].s, { sw:4.5, z:2, o:op }), lnS("tgc", P[0], P[2], SDC[2].s, { sw:4.5, z:2, o:op }));
    sp.push(rawS("tgF", (B.got || []).map(p => `<circle cx="${f1(F.X(p[0]))}" cy="${f1(F.Y(p[1]))}" r="${f1(Math.max(4.5, F.U * .34))}" fill="#16a34a" stroke="#fff" stroke-width="1.6"/>`).join(""), { z:3, o:op }));
    if(B.lc){ const fs = u * 1.1, w = txW(B.lc, fs) / 2 + u * .5, up = P[2][1] - u * 2.3 > b.y; sp.push(pillS("tgl", clamp(P[2][0], F.X(0) + w + 3, b.x + b.w - w), up ? P[2][1] - u * 1.15 : P[2][1] + u * 1.9, B.lc, fs, B.ok ? VC.r.f : "#fff", B.ok ? VC.r.s : SDC[2].s, B.ok ? VC.r.k : SDC[2].k, { o:op })); }
    if(B.hd && t >= 1 && op === 1 && !G.card){ G.tg = { F, p:P[2], N }; sp.push(hdlS("tgH", P[2], SDC[2].s, u * .6)); }
  }

  /* ---------------- two triangles from the same two sides ---------------- */
  function ttS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, T = tri3(B.s.map(sqA)), P = ptsT(Object.assign({}, T.T, { r:B.r || 0 })), W = boxW(P), w = W.x1 - W.x0, h = W.y1 - W.y0, side = b.w > b.h * 1.15, bw = side ? b.w / 2 : b.w, bh = side ? b.h : b.h / 2, U = Math.min((bw - u * 5) / w, (bh - u * 4.4) / h), jn = ease(lerp(A.jn || 0, B.jn || 0, t)), c1 = side ? [b.x + bw / 2, b.y + b.h / 2] : [b.x + b.w / 2, b.y + bh / 2], c2 = side ? [b.x + bw * 1.5, b.y + b.h / 2] : [b.x + b.w / 2, b.y + bh * 1.5], md = [b.x + b.w / 2, b.y + b.h / 2], at = (c, p) => [c[0] + (p[0] - (W.x0 + W.x1) / 2) * U, c[1] - (p[1] - (W.y0 + W.y1) / 2) * U], q1 = lerp2(c1, md, jn), q2 = lerp2(c2, md, jn), Z1 = P.map(p => at(q1, p)), Z2 = P.map(p => at(q2, p)), s2 = B.on2 === false ? lerp(A.on2 === false ? 0 : 1, 0, t) : lerp(A.on2 === false ? 0 : 1, 1, t), E3 = [[0, 1], [0, 2], [1, 2]];
    const draw1 = (key, Z, L, L0, fill, a, dash) => { if(a < .02) return; sp.push(rawS(key + "T", pathP(Z, fill, "none", 0), { z:0, o:a * op })); E3.forEach(([i, j], n) => sp.push(lnS(key + "e" + n, Z[i], Z[j], SDC[n].s, Object.assign({ sw:4.5, z:1, o:a * op }, dash ? { dash:"9 6" } : {})))); [0, 1, 2].forEach(n => swapW(L0 && L0[n], L && L[n], t, (h, p, k) => { if(p * a < .02) return; const [i, j] = E3[n], m = midP(Z[i], Z[j]), c = cenP(Z), nn = unit2(c, m), fs = Math.min(u * 1.08, 25), w1 = txW(h, fs) / 2 + fs * .5; sp.push(pillS(key + "l" + n + k, clamp(m[0] + nn[0] * w1 * .9, b.x + w1, b.x + b.w - w1), m[1] + nn[1] * u * .9 + fs * .33, h, fs, "#fff", SDC[n].s, SDC[n].k, { o:p * a * op })); })); };
    draw1("ta", Z1, B.l1, A.l1, TRF.f, 1); draw1("tb", Z2, B.l2, A.l2, "rgba(220,252,231,.6)", s2 * (B.jn && t >= 1 ? 1 : 1), false);
    const box = (key, Z, a) => { if(a > .02) sp.push(rawS(key, `<path d="${raD(Z[0], Z[1], Z[2], u * .95)}" fill="#fff" stroke="${VC.r.s}" stroke-width="3"/>`, { z:2, o:a * op })); }; box("tbR", Z2, s2); const q = lerp(A.q ? 1 : 0, B.q ? 1 : 0, t); if(q > .02){ const n = unit2(Z1[0], cenP(Z1)); sp.push(pillS("taq", Z1[0][0] + n[0] * u * 1.7, Z1[0][1] + n[1] * u * 1.7 + u * .36, "?", u * 1.15, "#fef9c3", "#ca8a04", "#713f12", { o:q * op })); }
    const nm = (key, Z, h, a) => { if(a < .02) return; const y = Math.min(...Z.map(p => p[1])) - u * 1.5; sp.push(txS(key, (Math.min(...Z.map(p => p[0])) + Math.max(...Z.map(p => p[0]))) / 2, Math.max(b.y + u * .9, y), h, { cls:"ui", fs:u, c:"#475569", fix:true, own:true, z:3, o:a * op })); }; nm("tan", Z1, "our triangle", 1 - jn); nm("tbn", Z2, "made with a right angle", s2 * (1 - jn));
  }

  /* ---------------- if … then …, and backwards ---------------- */
  function wrapU(h, fs, w){ const L = [""]; h.split(" ").forEach(z => { const c = L[L.length - 1], n = c ? c + " " + z : z; if(c && txW(n, fs, "ui") > w) L.push(z); else L[L.length - 1] = n; }); return L; }
  function pqS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, side = b.w > u * 27, bw = side ? Math.min(b.w * .345, u * 16) : Math.min(b.w - u, u * 22), md = side ? b.w * .86 > bw * 2 + u * 7 ? Math.min(b.w - 2 * bw - 4, u * 14) : b.w - 2 * bw - 4 : u * 4.6, fs = clamp(u * 1.1, 11, 25);
    const LP = wrapU(B.P, fs, bw - u * 1.4), LQ = wrapU(B.Q, fs, bw - u * 1.4), hh = L => L.length * fs * 1.36 + u * 1.5, h1 = side ? Math.max(hh(LP), hh(LQ), u * 6.6) : hh(LP), h2 = side ? h1 : hh(LQ), x1 = side ? b.x + (b.w - 2 * bw - md) / 2 : b.x + (b.w - bw) / 2, x2 = side ? x1 + bw + md : x1, y1 = side ? b.y + (b.h - h1) / 2 : b.y + Math.max(2, (b.h - h1 - h2 - md) / 2), y2 = side ? y1 : y1 + h1 + md;
    const box = (key, x, y, h, L) => { sp.push(rawS(key, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(bw)}" height="${f1(h)}" rx="12" fill="#fff" stroke="#94a3b8" stroke-width="2.2"/>`, { z:0, o:op })); const y0 = y + (h - L.length * fs * 1.36) / 2 + fs * 1.02; L.forEach((s, i) => sp.push(txS(key + i, x + bw / 2, y0 + i * fs * 1.36, s, { cls:"ui", fs, c:COL.ink, fix:true, own:true, z:2, o:op }))); }; box("pqP", x1, y1, h1, LP); box("pqQ", x2, y2, h2, LQ);
    const arr = (S1, k) => { const [w, on, v] = S1[k]; if(!on) return []; const c = v === true ? VC.r : v === false ? VC.w : on === 2 ? { s:"#7c3aed", k:"#5b21b6" } : { s:"#94a3b8", k:"#475569" }, sw = on === 2 ? 6 : 4, a = u * .62, f = k === "up", E = []; if(side){ const p = x1 + bw + 7, q = x2 - 7, y = y1 + h1 / 2 + u * (f ? -1.6 : 2.15), [s, e] = f ? [p, q] : [q, p], d = f ? 1 : -1; E.push(rawS("pqa" + k, `<path d="M${f1(s)} ${f1(y)}H${f1(e)}m${f1(-d * a)} ${f1(-a * .75)}l${f1(d * a)} ${f1(a * .75)}l${f1(-d * a)} ${f1(a * .75)}" fill="none" stroke="${c.s}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:1 }), txS("pqw" + k, (p + q) / 2, y - u * .7, w, { cls:"ui", fs:Math.min(fs, (q - p) / (txW(w, 1, "ui") + .1)), c:c.k, fix:true, own:true, z:2 })); if(v != null) E.push(txS("pqv" + k, (p + q) / 2, y + u * 1.35, v ? "always true" : "not always", { cls:"ui", fs:fs * .8, c:c.k, fix:true, own:true, z:2 })); }
      else { const x = b.x + b.w * (f ? .3 : .7), p = y1 + h1 + 6, q = y2 - 6, [s, e] = f ? [p, q] : [q, p], d = f ? 1 : -1, r = w.length > 9 ? .86 : 1; E.push(rawS("pqa" + k, `<path d="M${f1(x)} ${f1(s)}V${f1(e)}m${f1(-a * .75)} ${f1(-d * a)}l${f1(a * .75)} ${f1(d * a)}l${f1(a * .75)} ${f1(-d * a)}" fill="none" stroke="${c.s}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:1 }), txS("pqw" + k, x + (f ? -u : u) * .9, (p + q) / 2 + (v != null ? -u * .15 : fs * .3), w, { cls:"ui", fs:fs * r, a:f ? "end" : "start", c:c.k, fix:true, own:true, z:2 })); if(v != null) E.push(txS("pqv" + k, x + (f ? -u : u) * .9, (p + q) / 2 + u * 1.05, v ? "always true" : "not always", { cls:"ui", fs:fs * .76, a:f ? "end" : "start", c:c.k, fix:true, own:true, z:2 })); } return E; };
    const E = S1 => { const Q = {}; ["up", "dn"].forEach(k => { if(S1[k] && S1[k][1]) Q[k + JSON.stringify(S1[k])] = arr(S1, k); }); return Q; }; mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
  }

  /* ---------------- a measured length ---------------- */
  function dnS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, x0 = b.x + u * 2.6, x1 = b.x + b.w - u * 2.6, X = v => x0 + (v - B.lo) / (B.hi - B.lo) * (x1 - x0), y = b.y + b.h * .52, fs = clamp(Math.min(u * 1.1, (x1 - x0) / 30), 11, 26); let s = `<path d="M${f1(x0 - u * .6)} ${f1(y)}H${f1(x1 + u * .6)}" stroke="${COL.line}" stroke-width="3.4" stroke-linecap="round"/>`; const n = Math.round((B.hi - B.lo) * 100); for(let i = 0; i <= n; i++){ const v = n9(B.lo + i / 100), e = isInt(n9(v * 10)) ? .75 : isInt(n9(v * 20)) ? .52 : .28; s += `<path d="M${f1(X(v))} ${f1(y - u * e)}V${f1(y + u * e)}" stroke="${COL.line}" stroke-width="1.8"/>`; }
    sp.push(rawS("dnL", s, { z:1, o:op }), capS_(sp, "dnw", b.x + b.w / 2, Math.min(b.y + b.h - u * .5, y + u * 4.7), "length of the third side, in cm", u * .84, op));
    const E = S1 => { const Q = {}, C = SDC[2], vs1 = [B.lo, S1.x, B.hi].concat(S1.band ? S1.band : []); vs1.forEach(v => { const on = v === S1.x; Q["v" + v + on] = [txS("dnv" + v, X(v), y + u * 2.05, nS(v), { fs:on ? fs * 1.12 : fs, c:on ? C.k : COL.ink, fix:true, own:true, z:3 })]; if(S1.ar) Q["a" + v] = [txS("dna" + v, X(v), y - u * (S1.band && S1.band.includes(v) ? 1.4 : 1.4), nS(sqA(v)), { fs:Math.max(fs * .88, 10.6), c:C.k, fix:true, own:true, z:3 })]; }); Q.x = [dotS("dnx", [X(S1.x), y], C.s, u * .42, { z:4 })];
      if(S1.band){ const [p, q] = S1.band; Q.bd = [rawS("dnb", `<rect x="${f1(X(p))}" y="${f1(y - u * .62)}" width="${f1(X(q) - X(p))}" height="${f1(u * 1.24)}" fill="${C.s}" fill-opacity=".22" stroke="${C.s}" stroke-width="2"/>`, { z:0 })]; }
      if(S1.ar) Q.cw = [capS_(sp, "dnc", b.x + b.w / 2, y - u * (S1.tg ? 6.1 : 3), "its square, in cm²", u * .84, 1)];
      if(S1.tg){ const v = Math.sqrt(S1.tg), xx = clamp(X(v), x0 - u, x1 + u), h = cmA(S1.tg); Q.tg = [rawS("dnt", `<path d="M${f1(xx)} ${f1(y + u * .5)}V${f1(y - u * 3)}" stroke="${VC.r.s}" stroke-width="3" stroke-dasharray="6 4"/>`, { z:2 }), pillS("dntl", clamp(xx, b.x + txW(h, fs) / 2 + u, b.x + b.w - txW(h, fs) / 2 - u), y - u * 3.6, h, fs * 1.05, VC.r.f, VC.r.s, VC.r.k)]; } return Q; };
    mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op);
  }
  /* ---------------- something from life, with one corner: { m:"ct", P:{ A, B, D (and C) }, W, sl:[AB, AD, BD], ra, qa, dec:"ladder" | "pole" }. The labels keep outside the shape ---------------- */
  function ctS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, w0 = Math.max(txW(B.sl[1], u * 1.1), txW(A.sl[1], u * 1.1)) + u * 1.5, W = B.W, dw = W.x1 - W.x0, dh = W.y1 - W.y0, tp = B.dec === "pole" ? u * 1.4 : u * .7, bt = u * 2.6, U = Math.min((b.w - 2 * w0) / dw, (b.h - tp - bt) / dh), x0 = b.x + (b.w - dw * U) / 2, y1 = b.y + tp + (b.h - tp - bt + dh * U) / 2, F = p => [x0 + (p[0] - W.x0) * U, y1 - (p[1] - W.y0) * U], K = F(B.P.A), X = F(B.P.B), Y = F(B.P.D), C = SDC;
    let g = ""; if(B.dec) g += `<path d="M${f1(b.x + 4)} ${f1(K[1] + 3)}H${f1(b.x + b.w - 4)}" stroke="#a16207" stroke-width="5"/>`; if(B.dec === "ladder") g += `<rect x="${f1(K[0] - u * .9)}" y="${f1(b.y + 2)}" width="${f1(u * .9)}" height="${f1(K[1] - b.y)}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>`; if(B.dec === "pole") g += `<path d="M${f1(Y[0])} ${f1(Y[1])}h${f1(-u * 2.2)}l${f1(u * .5)} ${f1(u * .65)}l${f1(-u * .5)} ${f1(u * .65)}h${f1(u * 2.2)}Z" fill="#fde68a" stroke="#d97706" stroke-width="2"/>`;
    if(B.P.C){ const Z = F(B.P.C); g += `<path d="M${[K, X, Z, Y].map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="#f8fafc" stroke="#64748b" stroke-width="7" stroke-linejoin="round"/>`; }
    sp.push(rawS("ctG", g + pathP([K, X, Y], TRF.f, "none", 0), { z:0, o:op }), lnS("cta", K, X, C[0].s, { sw:5, z:1, o:op }), lnS("ctb", K, Y, C[1].s, { sw:5, z:1, o:op }), lnS("ctc", X, Y, C[2].s, { sw:5, z:1, o:op }));
    const ra = lerp(A.ra ? 1 : 0, B.ra ? 1 : 0, t), qa = lerp(A.qa ? 1 : 0, B.qa ? 1 : 0, t), r = Math.min(u * 1.3, Math.min(dist(K, X), dist(K, Y)) * .3); if(ra > .02) sp.push(rawS("ctR", `<path d="${raD(K, X, Y, r * .8)}" fill="#fff" stroke="${TRF.s}" stroke-width="2.4"/>`, { z:2, o:ra * op }));
    if(qa > .02){ const d1 = unit2(K, X), d2 = unit2(K, Y), p = vA(K, vK(d1, r)), q = vA(K, vK(d2, r)), at = vA(K, vK(unit2([0, 0], vA(d1, d2)), r + u * .9)); sp.push(rawS("ctq", `<path d="M${f1(p[0])} ${f1(p[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${TRF.s}" stroke-width="2.4"/>`, { z:2, o:qa * op }), pillS("ctqt", at[0], at[1] + u * .36, "?", u * 1.05, "#fef9c3", "#ca8a04", "#713f12", { o:qa * op })); }
    const fs = Math.min(u * 1.1, 26), put = (i, x, y, al) => swapW(A.sl[i], B.sl[i], t, (h, p, k) => { const w = txW(h, fs) / 2 + fs * .55; sp.push(pillS("ctl" + i + k, clamp(x + al * (w + u * .35), b.x + w, b.x + b.w - w), y + fs * .33, h, fs, "#fff", C[i].s, C[i].k, { o:p * op })); }); put(0, (K[0] + X[0]) / 2, K[1] + u * 1.35, 0); put(1, Math.min(K[0], (K[0] + Y[0]) / 2) - (B.dec === "ladder" ? u * .9 : 0), (K[1] + Y[1]) / 2, -1); put(2, (X[0] + Y[0]) / 2, (X[1] + Y[1]) / 2, B.P.C ? 0 : .8);
  }

  /* ---------------- odd squares: dots in pairs, and the one left over. { m:"pr", L:[3, 5], pr:1 the pairs are drawn, jn:1 the two left over make a pair } ---------------- */
  function prS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, L = B.L, g = 1.8, tw = L.reduce((x, n) => x + n, 0) + g * (L.length - 1), mx = Math.max(...L), U = Math.min((b.w - u * 2) / tw, (b.h - u * 3.4) / mx, u * 2.6), x0 = b.x + (b.w - tw * U) / 2, y0 = b.y + (b.h - mx * U) / 2 - u * .6, pr = lerp(A.pr || 0, B.pr || 0, t), jn = lerp(A.jn || 0, B.jn || 0, t); let d = "", c = "", ox = x0; const one = [];
    L.forEach((n, z) => { const X = i => ox + (i + .5) * U, Y = j => y0 + (mx - n + j + .5) * U, r = U * .4, cap = (i, j, k, l) => `<rect x="${f1(X(i) - r)}" y="${f1(Y(j) - r)}" width="${f1(X(k) - X(i) + 2 * r)}" height="${f1(Y(l) - Y(j) + 2 * r)}" rx="${f1(r)}" fill="${SDC[z % 2].f}" stroke="${SDC[z % 2].s}" stroke-width="2"/>`; for(let j = 0; j < n; j++) for(let i = 0; i < n; i++) d += `<circle cx="${f1(X(i))}" cy="${f1(Y(j))}" r="${f1(U * .24)}" fill="${i === n - 1 && j === n - 1 && pr > .5 ? "#e11d48" : SDC[z % 2].s}"/>`; for(let j = 0; j < n; j++) for(let i = 0; i + 1 < n; i += 2) c += cap(i, j, i + 1, j); for(let j = 0; j + 1 < n; j += 2) c += cap(n - 1, j, n - 1, j + 1); one.push([X(n - 1), Y(n - 1)]); sp.push(pillS("prl" + z, ox + n * U / 2, y0 + mx * U + u * 1.5, `${n}^{2} = ${n * n}`, u * 1.1, "#fff", SDC[z % 2].s, SDC[z % 2].k, { o:op })); ox += (n + g) * U; });
    if(pr > .02) sp.push(rawS("prc", c, { z:0, o:pr * op })); if(jn > .02 && one.length > 1){ const r = U * .44; sp.push(rawS("prj", `<path d="M${f1(one[0][0])} ${f1(one[0][1])}L${f1(one[1][0])} ${f1(one[1][1])}" stroke="#fda4af" stroke-width="${f1(2 * r)}" stroke-linecap="round" stroke-opacity=".55"/>`, { z:0, o:jn * op })); } sp.push(rawS("prd", d, { z:1, o:op }));
  }

  /* ---------------- a figure made of triangles, with a "?" in one corner: qa the letter, qb the two letters the corner opens towards (B and D if it isn't said) ---------------- */
  function fgX(sp, b, A, B, t, o){
    fgS(sp, b, A, B, t, o); const v = lerp(A.qa ? 1 : 0, B.qa ? 1 : 0, t) * ((o && o.o) == null ? 1 : o.o), S1 = B.qa ? B : A; if(v < .02 || !S1.qa) return; const u = G.u, F = sdF(b, B.W, 2.1), K = F.P(B.p[S1.qa]), [X, Y] = [...(S1.qb || "BD")].map(k => F.P(B.p[k])), r = Math.min(u * 1.4, Math.min(dist(K, X), dist(K, Y)) * .3), p = vA(K, vK(unit2(K, X), r)), q = vA(K, vK(unit2(K, Y), r)), d1 = unit2(K, X), d2 = unit2(K, Y), cr = d1[0] * d2[1] - d1[1] * d2[0], at = vA(K, vK(unit2([0, 0], vA(d1, d2)), r + u * .85));
    sp.push(rawS("fgq", `<path d="M${f1(p[0])} ${f1(p[1])}A${f1(r)} ${f1(r)} 0 0 ${cr > 0 ? 1 : 0} ${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${TRF.s}" stroke-width="2.4"/>`, { z:2, o:v }), pillS("fgqt", at[0], at[1] + u * .36, "?", u * 1.05, "#fef9c3", "#ca8a04", "#713f12", { o:v }));
  }


  /* ================= relate/short.js: problems from life, two triangles, and shapes that aren't squares (Stage 4 Pythagoras, 29 December 2026) =================
     After parts.js, sqline.js, dots.js, sides.js, missing.js and corner.js. The right angle is at the corner where the blue and the orange sides meet. Purple is the longest side, which faces it.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       scS  what sdX draws (a triangle, its squares), with something from life behind it. { m:"sc", dec, dc:1 how strongly the scene shows, dp:{ … }, T, W, … }   T's first side runs along the ground, its second straight up
              dec  "park" "ladder" "slide" "gate" "tv" "board" "pole" "kite" "boat" "road" "tree" "door" "posts" "tent" "net" "rhom" "alt" "grid"
              rn   how far two walkers have gone from the end of the first side: one straight across, one round the corner · hs:["x" | "a" | "b"] things a hand can move (G.sh): the end of the first side, or the two points on a grid
       shS  { m:"sh", T, W, kd:"half" | "rect" | "semi" | "equi" | "strip" | "circ" | "badge", k, on:[1, 1, 1], gs, al, sl, fd, gn, tl }   a shape on every side. gs 1: the square it is part of, dashed · fd 0 → 1: the biggest one folds back over the triangle · gn 1: what is left of the smaller two, and the triangle, go green
       x3S  { m:"x3", A:[area, area, area], n:how many are joined, al, tl }   blocks end to end, and one block as long as all of them
       bxS  { m:"bx", l, w, h, fl, up, rod, ant, way, sl:{ l, w, h, d, r } }   a box that can be turned (S.bxA): the triangle on its floor, the one standing up in it, and the rod · or an ant, and its way over two faces
       bcS  { m:"bc", N, on:[…], hi }   rectangles with the same walk round, and what cutting across saves
       pzS  { m:"pz", d:[…], hi }   round things, true to scale
       skT(a, b, [words])   a small sketch of a right-angled triangle, for an answer to choose: a along the ground, b straight up, and the words on the first side, the second and the longest */
  const LIFE = { grass:"#dcfce7", grassS:"#86efac", path:"#fde68a", wood:"#b45309", woodF:"#fcd34d", wall:"#e2e8f0", wallS:"#94a3b8", soil:"#a16207", sea:"#e0f2fe", ink:"#334155" };
  const TEAL = { f:"#ccfbf1", s:"#0f766e", k:"#134e4a" };
  /* a person, seen from the front, with their feet at p */
  const perS = (p, h, c) => { const r = h * .17, x = p[0], y = p[1]; return `<path d="M${f1(x - r)} ${f1(y)}L${f1(x)} ${f1(y - h * .4)}L${f1(x + r)} ${f1(y)}M${f1(x)} ${f1(y - h * .38)}V${f1(y - h * .68)}M${f1(x - r * 1.3)} ${f1(y - h * .5)}L${f1(x)} ${f1(y - h * .64)}L${f1(x + r * 1.3)} ${f1(y - h * .5)}" stroke="${c}" stroke-width="${f1(Math.max(2.6, h * .11))}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${f1(x)}" cy="${f1(y - h * .84)}" r="${f1(r)}" fill="${c}"/>`; };
  function lifS(F, T, S1, b){
    const u = G.u, P = ptsT(T), [K, X, Y] = P, a = dist(K, X), h = dist(K, Y), dx = unit2(K, X), dy = unit2(K, Y), dp = S1.dp || {}, L = (x, y) => F.P([K[0] + dx[0] * x + dy[0] * y, K[1] + dx[1] * x + dy[1] * y]), sx = dx[0] < 0 ? -1 : 1, M = Math.max(a, h), px = 1 / F.U, D = S1.dec, pt = p => `${f1(p[0])} ${f1(p[1])}`, ln = (p, q, c, w, d) => `<path d="M${pt(p)}L${pt(q)}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"${d ? ` stroke-dasharray="${d}"` : ""}/>`, rc = (x0, y0, x1, y1, f, s, w, d) => pathP([L(x0, y0), L(x1, y0), L(x1, y1), L(x0, y1)], f, s, w, d), gr = (y, l, r) => ln(L(-(l == null ? .3 : l) * M, y || 0), L(a + (r == null ? .22 : r) * M, y || 0), LIFE.soil, 5), Z = [K, X, Y].map(F.P), th = clamp(u * .55, 6, 15); let g = "";
    const rail = (p, q, w, n) => { const d = unit2(p, q), m = [-d[1] * w, d[0] * w], N = Math.max(3, Math.round(dist(p, q) / (n || u * 1.5))); let s = ""; for(let i = 1; i < N; i++){ const c = lerp2(p, q, i / N); s += `M${pt(vA(c, m))}L${pt(vS(c, m))}`; } return `<path d="M${pt(vA(p, m))}L${pt(vA(q, m))}M${pt(vS(p, m))}L${pt(vS(q, m))}${s}" stroke="${LIFE.wood}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`; };
    if(D === "park"){ const ct = dp.c; g = rc(0, 0, a, h, ct ? "#fef3c7" : LIFE.grass, ct ? "#d97706" : LIFE.grassS, 2) + (ct ? ln(L(a / 2, 0), L(a / 2, h), "#fcd34d", 3) : "") + `<path d="M${pt(Z[1])}L${pt(Z[0])}L${pt(Z[2])}" stroke="${LIFE.path}" stroke-width="${f1(th * 1.5)}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>` + ln(Z[1], Z[2], ct ? "#fde68a" : "#bbf7d0", th * 1.3); if(!ct) [[.78, .82], [.62, .9], [.88, .62]].forEach(([x, y]) => { const c = L(a * x, h * y), r = clamp(Math.min(a, h) * F.U * .055, 5, 17); g += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="#4ade80" stroke="#15803d" stroke-width="1.6"/>`; }); }
    else if(D === "ladder"){ const w = u * 1.1 * px; g = rc(-w, 0, 0, h * 1.12, LIFE.wall, LIFE.wallS, 1.8) + gr(0, .16) + (dp.gh ? ln(L(dp.gh[0], 0), L(0, dp.gh[1]), "#d6b58a", 5, "9 8") : "") + rail(Z[1], Z[2], th * .55); }
    else if(D === "slide"){ const w = u * .9 * px; g = gr(0, .2) + rail(L(-w, 0), L(-w, h), th * .6) + ln(L(-w * 1.7, h), L(0, h), LIFE.ink, 5) + ln(Z[2], Z[1], "#fb923c", th * 1.5) + ln(Z[2], Z[1], "#fed7aa", th * .6) + perS(L(-w * .6, h), clamp(u * 2.1, 22, 46), "#1d4ed8"); }
    else if(D === "gate"){ let s = ""; for(let i = 1; i < 6; i++) s += ln(L(a * i / 6, 0), L(a * i / 6, h), "#d6b58a", 3); g = gr(-h * .1, .12, .12) + rc(-u * .75 * px, -h * .1, 0, h * 1.14, "#92400e", "#78350f", 1.5) + rc(a, -h * .1, a + u * .75 * px, h * 1.14, "#92400e", "#78350f", 1.5) + rc(0, 0, a, h, "#fef3c7", LIFE.wood, 5) + s + ln(Z[1], Z[2], LIFE.wood, th * .95); }
    else if(D === "tv" || D === "board"){ const m = u * .42 * px, tv = D === "tv"; g = rc(-m, -m, a + m, h + m, tv ? "#1e293b" : "#cbd5e1", tv ? "#0f172a" : "#64748b", 1.6) + rc(0, 0, a, h, tv ? "#dbeafe" : "#ffffff", tv ? "#1e293b" : "#94a3b8", 1.4) + ln(Z[1], Z[2], tv ? "#93c5fd" : "#cbd5e1", 4, "10 8"); }
    else if(D === "pole"){ const q = L(0, h); g = gr(0, .28) + ln(Z[0], Z[2], "#64748b", th * .7) + `<path d="M${pt(q)}h${f1(-sx * u * 2.4)}l${f1(sx * u * .5)} ${f1(u * .7)}l${f1(-sx * u * .5)} ${f1(u * .7)}h${f1(sx * u * 2.4)}Z" fill="#fde68a" stroke="#d97706" stroke-width="1.8" stroke-linejoin="round"/>` + ln(Z[1], Z[2], "#475569", 2.6) + ln(vA(Z[1], [-3, -u * .5]), vA(Z[1], [3, u * .3]), LIFE.wood, 5); }
    else if(D === "kite"){ const r = clamp(u * 1.15, 10, 26), q = Z[2]; g = gr(0, .16) + ln(Z[0], Z[2], "#94a3b8", 2.2, "7 7") + ln(Z[1], Z[2], "#475569", 2.2) + `<path d="M${f1(q[0])} ${f1(q[1] - r)}L${f1(q[0] + r * .8)} ${f1(q[1])}L${f1(q[0])} ${f1(q[1] + r * 1.3)}L${f1(q[0] - r * .8)} ${f1(q[1])}Z" fill="#fca5a5" stroke="#b91c1c" stroke-width="2" stroke-linejoin="round"/>` + perS(Z[1], clamp(u * 2.4, 24, 52), "#1d4ed8"); }
    else if(D === "boat"){ const q = Z[2], r = clamp(u * .95, 9, 22), e = .2 * M, n0 = L(a - r * 1.4 * px, h * .72), nl = u * 2.4; g = rc(-e, -e, a + e, h + e, LIFE.sea, "#bae6fd", 1.6) + ln(Z[1], Z[0], "#0284c7", 2.6, "9 8") + ln(Z[0], Z[2], "#0284c7", 2.6, "9 8") + `<circle cx="${f1(Z[1][0])}" cy="${f1(Z[1][1])}" r="6" fill="#0369a1"/><path d="M${f1(q[0] - r)} ${f1(q[1])}h${f1(2 * r)}l${f1(-r * .4)} ${f1(r * .55)}h${f1(-r * 1.2)}ZM${f1(q[0])} ${f1(q[1] - r * .15)}v${f1(-r * 1.2)}l${f1(r * .8)} ${f1(r * 1.05)}Z" fill="#fff" stroke="#075985" stroke-width="2" stroke-linejoin="round"/>`; if(dp.N) g += ln([n0[0], n0[1]], [n0[0], n0[1] - nl], LIFE.ink, 2.6) + `<path d="M${f1(n0[0])} ${f1(n0[1] - nl - u * .45)}l${f1(-u * .3)} ${f1(u * .7)}h${f1(u * .6)}Z" fill="${LIFE.ink}"/>`; }
    else if(D === "road"){ const w = th * 2.1, e = u * 1.4 * px; g = ln(L(-e, 0), L(a + e, 0), "#cbd5e1", w) + ln(L(0, -e), L(0, h + e), "#cbd5e1", w) + ln(L(-e, 0), L(a + e, 0), "#fff", 2, "10 9") + ln(L(0, -e), L(0, h + e), "#fff", 2, "10 9"); [Z[1], Z[2]].forEach(p => { const r = clamp(u * .55, 6, 13); g += `<circle cx="${f1(p[0] - r)}" cy="${f1(p[1])}" r="${f1(r * .8)}" fill="none" stroke="${LIFE.ink}" stroke-width="2.6"/><circle cx="${f1(p[0] + r)}" cy="${f1(p[1])}" r="${f1(r * .8)}" fill="none" stroke="${LIFE.ink}" stroke-width="2.6"/><path d="M${f1(p[0] - r)} ${f1(p[1])}L${f1(p[0] - r * .3)} ${f1(p[1] - r)}H${f1(p[0] + r * .7)}L${f1(p[0] + r)} ${f1(p[1])}" stroke="${LIFE.ink}" stroke-width="2.6" fill="none"/>`; }); }
    else if(D === "tree"){ const r = clamp(M * F.U * .1, 12, 40), q = lerp2(Z[2], Z[1], .8); g = gr(0, .24) + ln(Z[0], Z[2], LIFE.wood, th * 1.35) + ln(Z[2], Z[1], LIFE.wood, th * 1.05); [[.96, .2], [.82, .55], [.7, .25], [.86, -.15]].forEach(([v, n]) => { const p = lerp2(Z[2], Z[1], v), d = unit2(Z[2], Z[1]), m = [-d[1] * r * n, d[0] * r * n]; g += `<circle cx="${f1(p[0] + (sx > 0 ? m[0] : -m[0]))}" cy="${f1(p[1] - Math.abs(m[1]) * .6)}" r="${f1(r * .72)}" fill="#86efac" fill-opacity=".85" stroke="#15803d" stroke-width="1.4"/>`; }); void q; }
    else if(D === "door"){ const m = u * .5 * px; g = gr(0, .5, .5) + rc(-m, 0, a + m, h + m, "#e2e8f0", "#64748b", 1.6) + rc(0, 0, a, h, "#f0f9ff", "#64748b", 2.4) + ln(Z[1], Z[2], LIFE.wood, th * .9, "13 9"); }
    else if(D === "posts"){ const y0 = -dp.h; g = gr(y0, .18, .18) + ln(L(0, y0), L(0, h), "#92400e", th * 1.1) + ln(L(a, y0), L(a, 0), "#92400e", th * 1.1) + ln(Z[1], Z[2], "#475569", 3); }
    else if(D === "tent"){ g = gr(0, (a + .16 * M) / M, .16) + pathP([L(-a, 0), L(0, h), L(a, 0)], dp.f || "#fef3c7", "#b45309", 4.5) + (dp.nc ? "" : ln(Z[0], Z[2], "#b45309", 2.4, "8 7")); }
    else if(D === "net"){ const w = dp.w; g = rc(0, 0, a, w, "#f5f3ff", "#64748b", 2.4) + rc(0, w, a, h, "#ecfeff", "#64748b", 2.4) + ln(L(0, w), L(a, w), "#64748b", 2.6, "9 7"); const q = Z[1], r = clamp(u * .3, 3.5, 8); g += [-1, 0, 1].map(i => `<circle cx="${f1(q[0] + i * r * 1.5)}" cy="${f1(q[1] - r)}" r="${f1(r * (i ? .85 : .7))}" fill="#1e293b"/>`).join("") + `<circle cx="${f1(Z[2][0])}" cy="${f1(Z[2][1])}" r="${f1(r * 1.7)}" fill="#f472b6" stroke="#9d174d" stroke-width="2"/>`; }
    else if(D === "rhom"){ g = pathP([L(a, 0), L(0, h), L(-a, 0), L(0, -h)], "#f0f9ff", "#0369a1", 3.2) + ln(L(-a, 0), L(a, 0), "#0369a1", 2.2, "8 7") + ln(L(0, -h), L(0, h), "#0369a1", 2.2, "8 7"); }
    else if(D === "alt"){ g = pathP([L(a, 0), L(0, h), L(-dp.e, 0)], "#f0f9ff", "#0369a1", 3.2) + ln(Z[0], Z[2], "#0369a1", 2.2, "8 7"); }
    else if(D === "grid"){ const W = dp.G; let s = ""; for(let x = W[0]; x <= W[1]; x++) s += `M${pt(F.P([x, W[2]]))}L${pt(F.P([x, W[3]]))}`; for(let y = W[2]; y <= W[3]; y++) s += `M${pt(F.P([W[0], y]))}L${pt(F.P([W[1], y]))}`; g = `<path d="${s}" stroke="#cbd5e1" stroke-width="1.4" fill="none"/>`; }
    void b; return g;
  }
  function scS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, F = scF(b, mixW(A.W, B.W, t), lerp(A.mg == null ? 1.35 : A.mg, B.mg == null ? 1.35 : B.mg, t)), T = mixT(A.T, B.T, t), P = ptsT(T), Z = P.map(F.P), dc = lerp(A.dc == null ? 1 : A.dc, B.dc == null ? 1 : B.dc, t) * op, dp = A.dp && B.dp ? Object.assign({}, B.dp, ...Object.keys(B.dp).map(k => typeof B.dp[k] === "number" && typeof A.dp[k] === "number" ? { [k]:lerp(A.dp[k], B.dp[k], t) } : {})) : B.dp;
    if(dc > .01) sp.push(rawS("scD", lifS(F, T, { dec:B.dec, dp }, b), { z:0, o:dc }));
    const big = Math.max(B.W.x1 - B.W.x0, B.W.y1 - B.W.y0), kk = big > 60 ? 40 / big : 1, SC = (z, L) => Object.fromEntries(Object.entries(z).map(([k, v]) => [k, L.includes(k) && typeof v === "number" ? v * kk : v])), N = S1 => Object.assign({}, S1, { hd:S1.hd === "ab" ? "ab" : null, T:SC(S1.T, ["a", "b", "c", "x", "y"]), W:SC(S1.W, ["x0", "x1", "y0", "y1"]) }); /* sdX never draws smaller than 1 pixel to a unit, so long lengths are made shorter first */ sdX(sp, b, N(A), N(B), t, o);
    /* words of its own, beside something in the scene: xl:[{ k, p:[x, y], h, n:[x, y] which way to stand clear of it, c }] */
    if(A.xl || B.xl){ const E = S1 => { const Q = {}; (S1.xl || []).forEach(z => { const q = F.P(z.p), fs = Math.min(u * 1.08, 27), w = txW(z.h, fs) / 2 + fs * .55, n = z.n || [0, 0], c = z.c == null ? { s:"#64748b", k:"#1e293b" } : SDC[z.c]; Q[z.k + z.h] = [pillS("xl" + z.k, clamp(q[0] + n[0] * (w + u * .4), b.x + w, b.x + b.w - w), clamp(q[1] - n[1] * u * 1.35 + fs * .33, b.y + fs, b.y + b.h - 4), z.h, fs, "#fff", c.s, c.k)]; }); return Q; }; mixK(sp, A === B ? {} : E(A), E(B), A === B ? 1 : t, op); }
    /* two points on a grid, with their names */
    if(B.dec === "grid"){ const nm = (key, p, h, i) => { if(!h) return; const q = F.P(p), up = i ? -1 : 1, fs = u * 1.05; sp.push(rawS(key + "d", `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(clamp(u * .36, 5, 9))}" fill="#0f172a"/>`, { z:3, o:op }), pillS(key, clamp(q[0], b.x + txW(h, fs) / 2 + 8, b.x + b.w - txW(h, fs) / 2 - 8), q[1] + up * u * 1.45 + fs * .33, h, fs, "#fff", "#94a3b8", COL.ink, { o:op })); }, D2 = B.dp; nm("gpA", A.dp && A.dp.A ? lerp2(A.dp.A, D2.A, t) : D2.A, D2.na, 0); nm("gpB", A.dp && A.dp.B ? lerp2(A.dp.B, D2.B, t) : D2.B, D2.nb, 1);
      if(D2.cn && t >= 1) D2.cn.forEach((p, i) => { const q = F.P(p); sp.push(rawS("gpc" + i, `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(clamp(u * .5, 7, 13))}" fill="#fff" stroke="#7c3aed" stroke-width="2.6" stroke-dasharray="4 3"/>`, { z:3, o:op })); }); }
    /* where the corners are, for a question the board can answer */
    if(t >= 1 && op === 1 && !G.card && B.pk) G.hits = B.pk.map(([v, p]) => { const q = F.P(p); return { v, pts:[[q[0] - 3, q[1]], [q[0] + 3, q[1]]] }; });
    if(B.pk && !G.card) B.pk.forEach(([v, p]) => { const q = F.P(p); sp.push(rawS("pk" + v, `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(clamp(u * .62, 9, 16))}" fill="rgba(124,58,237,.16)" stroke="#7c3aed" stroke-width="2.8"/>`, { z:3, o:op * (t < 1 ? A.pk ? 1 : t : 1) })); });
    /* the two walkers */
    if(A.rn != null || B.rn != null){ const d = lerp(A.rn || 0, B.rn || 0, t), [K, X, Y] = P, a = dist(K, X), h = dist(K, Y), c = dist(X, Y), d1 = Math.min(d, c), d2 = Math.min(d, a + h), p1 = lerp2(X, Y, d1 / c), p2 = d2 <= a ? lerp2(X, K, d2 / a) : lerp2(K, Y, (d2 - a) / h), Q = p => F.P(p), hh = clamp(u * 2.2, 24, 50), pth = L => `M${L.map(p => { const q = Q(p); return `${f1(q[0])} ${f1(q[1])}`; }).join("L")}`, w = clamp(u * .5, 6, 12);
      sp.push(rawS("rnT", (d1 > 0 ? `<path d="${pth([X, p1])}" stroke="#7c3aed" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"/>` : "") + (d2 > 0 ? `<path d="${pth(d2 <= a ? [X, p2] : [X, K, p2])}" stroke="#0f766e" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : ""), { z:2, o:op }), rawS("rnP", perS(Q(p2), hh, "#115e59") + perS(Q(p1), hh, "#5b21b6"), { z:3, o:op })); }
    if(t >= 1 && op === 1 && !G.card && B.hs){ const H1 = { x:[Z[1], SDC[0].s], a:B.dp && B.dp.A ? [F.P(B.dp.A), "#0f172a"] : null, b:B.dp && B.dp.B ? [F.P(B.dp.B), "#0f172a"] : null }; G.sh = { F, L:B.hs.map(k => ({ k, p:H1[k][0] })) }; B.hs.forEach(k => sp.push(hdlS("shh" + k, H1[k][0], H1[k][1], u * .62))); }
  }

  /* a window of the plane, as big as it fits: 1000 m has to fit on the board as well as 3 cm */
  function scF(b, W, m){ const u = G.u, e = m == null ? 1 : m, w = W.x1 - W.x0, h = W.y1 - W.y0, U = Math.max(1e-3, Math.min((b.w - 2.2 * u * e) / w, (b.h - 2.1 * u * e) / h, u * 6.5)), x0 = b.x + (b.w - w * U) / 2, y1 = b.y + (b.h + h * U) / 2, X = v => x0 + (v - W.x0) * U, Y = v => y1 - (v - W.y0) * U; return { U, X, Y, P:p => [X(p[0]), Y(p[1])], V:p => [(p[0] - x0) / U + W.x0, (y1 - p[1]) / U + W.y0] }; }

  /* ---------------- a shape on every side ---------------- */
  const SHK = { half:.5, rect:.5, semi:Math.PI / 8, equi:Math.sqrt(3) / 4, circ:Math.PI / 4 };
  function shP(kd, s, k){ if(kd === "half") return [[0, 0], [1, 0], [0, 1]]; if(kd === "rect") return [[0, 0], [1, 0], [1, .5], [0, .5]]; if(kd === "equi") return [[0, 0], [1, 0], [.5, Math.sqrt(3) / 2]]; if(kd === "strip") return [[0, 0], [1, 0], [1, k / s], [0, k / s]]; if(kd === "badge") return [[0, 0], [1, 0], [1, .62], [.5, 1], [0, .62]]; const L = [], full = kd === "circ"; for(let i = 0; i <= 48; i++){ const g = Math.PI * i / 48 * (full ? 2 : 1); L.push([.5 + .5 * Math.cos(g), .5 * Math.sin(g)]); } return L; }
  /* where the words go in each shape: c its middle, d how much room there is outwards, w along the side */
  const shRoom = { half:{ c:[.33, .33], d:.6, w:.6 }, rect:{ c:[.5, .25], d:.5, w:.95 }, semi:{ c:[.5, .22], d:.44, w:.8 }, equi:{ c:[.5, .29], d:.52, w:.62 }, circ:{ c:[.5, .25], d:.5, w:.8 }, badge:{ c:[.5, .4], d:.78, w:.9 } }, shOut = { half:.5, rect:.5, semi:.5, equi:.87, circ:.5, badge:1 };
  /* just the room that the shapes need, without their squares */
  function shW(T, kd, k){ const P = ptsT(T), L = P.slice(); sqsT(P).forEach(Q => { const s = dist(Q[0], Q[1]), d = vS(Q[1], Q[0]), n = vS(Q[3], Q[0]); shP(kd, s, k).forEach(([x, y]) => L.push(vA(Q[0], vA(vK(d, x), vK(n, y))))); }); return boxW(L); }
  function shS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, W = mixW(A.W, B.W, t), F = scF(b, W, 1.6), T = mixT(A.T, B.T, t), P = ptsT(T), Z = P.map(F.P), S3 = sqsT(P), E3 = [[0, 1], [0, 2], [1, 2]], len = E3.map(([i, j]) => dist(P[i], P[j])), arr = (k, i, d) => lerp(A[k] ? A[k][i] || 0 : d, B[k] ? B[k][i] || 0 : d, t), num = (k, d) => lerp(A[k] == null ? d : A[k], B[k] == null ? d : B[k], t), fd = num("fd", 0), gs = num("gs", 0), gn = num("gn", 0), Q3 = S3.map(Q => Q.map(F.P)), at = [], GN = { f:"#bbf7d0", s:"#15803d" };
    if(gs > .01) sp.push(rawS("shG", Q3.map((Q, i) => pathP(Q, SDC[i].f, SDC[i].s, 1.8, "6 5")).join(""), { z:0, o:gs * .6 * op }));
    [0, 1, 2].forEach(i => { const Q = S3[i], s = len[i], d = vS(Q[1], Q[0]), n = vK(vS(Q[3], Q[0]), i === 2 ? 1 - 2 * fd : 1), L = shP(B.kd, s, B.k), wp = ([x, y]) => F.P(vA(Q[0], vA(vK(d, x), vK(n, y)))), v = arr("on", i, 1) * op, c = SDC[i], fo = i === 2 ? fd : 0, R = B.kd === "strip" ? { c:[.5, B.k / s / 2], d:B.k / s, w:.95 } : shRoom[B.kd], f = fo > .01 ? mixC(c.f, "#f1f5f9", fo) : c.f, st = fo > .01 ? mixC(c.s, "#94a3b8", fo) : c.s;
      at[i] = { p:wp(R.c), d:R.d * s * F.U, w:R.w * s * F.U, far:wp([.5, B.kd === "strip" ? B.k / s : shOut[B.kd]]), n:unit2(wp([.5, 0]), wp([.5, 1])) };
      if(v > .01) sp.push(rawS("shp" + i, pathP(L.map(wp), gn > .01 && i < 2 ? mixC(f, GN.f, gn) : f, gn > .01 && i < 2 ? mixC(st, GN.s, gn) : st, 2.6), { z:i === 2 && fo > 0 ? 1 : 0, o:v * (B.kd === "circ" ? .86 : 1) })); });
    sp.push(rawS("shT", pathP(Z, gn > .01 ? mixC(TRF.f, GN.f, gn) : TRF.f, TRF.s, 2.8) + `<path d="${raD(Z[0], Z[1], Z[2], Math.min(u * .9, Math.min(len[0], len[1]) * F.U * .26))}" fill="#fff" stroke="${TRF.s}" stroke-width="2.2"/>`, { z:1, o:op * (B.kd === "circ" ? .9 : 1), lines:E3.map(([i, j]) => ({ x1:Z[i][0], y1:Z[i][1], x2:Z[j][0], y2:Z[j][1] })) }));
    [0, 1, 2].forEach(i => { const v = arr("on", i, 1) * op, q = at[i], nx = Math.abs(q.n[0]), ny = Math.abs(q.n[1]);
      swapW(lz(A, "al", i), lz(B, "al", i), t, (h, p, k) => { if(p * v < .02) return; const w1 = txW(h, 1) + .6, fs = Math.min(u * 1.25, q.d * .94 / (nx * w1 + ny * 1.35), q.w / (ny * w1 + nx * 1.35)), inn = fs >= Math.max(10, u * .74), g = u, w = txW(h, g) / 2 + g * .6, K = Z[E3[i][0]], c = inn ? q.p : gs > .3 ? ny > nx && i < 2 ? vA(midP(Q3[i][0], Q3[i][3]), [Math.sign(Q3[i][0][0] - Q3[i][1][0] || -1) * (w + 5), 0]) : vA(vA(K, vK(vS(Q3[i][1], Q3[i][0]), .15)), vK(vS(Q3[i][3], Q3[i][0]), .74)) : vA(q.far, [q.n[0] * (w + 5), q.n[1] * g * 1.15]); sp.push(pillS("shl" + i + k, clamp(c[0], b.x + w, b.x + b.w - w), clamp(c[1] + (inn ? fs : g) * .33, b.y + g * 1.1, b.y + b.h - 4), h, inn ? fs : g, "#fff", SDC[i].s, SDC[i].k, { o:p * v })); });
      /* a length goes on the far edge of the square, when there is one. If not, the three are spread out along the sides, so that they keep clear of each other */
      swapW(lz(A, "sl", i), lz(B, "sl", i), t, (h, p, k) => { if(p * op < .02) return; const X = Z[E3[i][0]], Y = Z[E3[i][1]], fs = clamp(Math.min(u * 1.08, (dist(X, Y) - 4) / (txW(h, 1) + .7)), 10.5, 28), w = txW(h, fs) / 2 + fs * .5 + 2; let c = lerp2(X, Y, [.5, .64, .36][i]); if(gs > .3) c = vA(midP(Q3[i][2], Q3[i][3]), [q.n[0] * w, 0]); else if(B.kd === "strip") c = vA(q.far, [q.n[0] * w, q.n[1] * fs * .3]); sp.push(pillS("shs" + i + k, clamp(c[0], b.x + w, b.x + b.w - w), clamp(c[1] + fs * .33, b.y + fs * 1.05, b.y + b.h - 4), h, fs, "#fff", SDC[i].s, SDC[i].k, { o:p * op })); }); });
    if(A.tl || B.tl) swapW(A.tl, B.tl, t, (h, p, k) => { if(p * op < .02) return; const c = lerp2(cenP(Z), Z[0], .06), fs = Math.min(u * 1.2, Math.min(len[0], len[1]) * F.U * .72 / (txW(h, 1) + .7)); if(fs > 9.5) sp.push(pillS("shtl" + k, c[0], c[1] + fs * .33, h, fs, "#fff", "#15803d", "#14532d", { o:p * op })); });
    if(z && op === 1 && !G.card && B.hd === "ab"){ G.sg = { F, T, P, hs:[1, 2].map(i => ({ i, p:Z[i] })) }; [1, 2].forEach(i => sp.push(hdlS("sdH" + i, Z[i], SDC[i - 1].s, u * .62))); }
  }

  /* ---------------- blocks end to end ---------------- */
  function x3S(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, L = B.A, tot = L.reduce((x, y) => x + y, 0), n = lerp(A.n, B.n, t), gap = u * 1.1, U = (b.w - u * 2 - gap * (L.length - 1)) / tot, th = clamp(b.h * .2, u * 2, u * 4.6), y0 = b.y + (b.h - th * 2 - u * 2.6) / 2, y1 = y0 + th + u * 2.6, C3 = [SDC[0], SDC[1], TEAL]; let x = b.x + u; const x00 = x;
    L.forEach((v, i) => { const g = i ? gap * (1 - clamp(n - i, 0, 1)) : 0, w = v * U; x += g; sp.push(rawS("x3" + i, `<rect x="${f1(x)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(th)}" fill="${C3[i].f}" stroke="${C3[i].s}" stroke-width="2.6"/>`, { z:0, o:op })); const h = (B.al || L.map(nS))[i], fs = Math.min(u * 1.2, (w - 6) / (txW(h, 1) + .5)); const cx = x + w / 2; if(fs > Math.max(10, u * .66)) sp.push(txS("x3l" + i, cx, y0 + th / 2 + fs * .35, h, { fs, c:C3[i].k, fix:true, own:true, o:op })); else sp.push(txS("x3l" + i, clamp(cx, b.x + u, b.x + b.w - txW(h, u) / 2 - 4), y0 - u * .45 - (i === 2 && w < txW(h, u) * 1.3 ? u * 1.1 : 0), h, { fs:u, c:C3[i].k, fix:true, own:true, o:op })); x += w; });
    [2, 3].filter(k => k <= L.length).forEach(k => { const v = clamp(1 - Math.abs(n - k), 0, 1); if(v < .02) return; const w = L.slice(0, k).reduce((p, q) => p + q, 0) * U, tl = B.tl && B.n === k ? B.tl : A.tl && A.n === k ? A.tl : null; sp.push(rawS("x3t" + k, `<rect x="${f1(x00)}" y="${f1(y1)}" width="${f1(w)}" height="${f1(th)}" fill="${SDC[2].f}" stroke="${SDC[2].s}" stroke-width="2.8"/>`, { z:0, o:op * v })); if(tl){ const fs = Math.min(u * 1.25, (w - 8) / (txW(tl, 1) + .5)), inn = fs > Math.max(10, u * .66); sp.push(txS("x3tl" + k, inn ? x00 + w / 2 : clamp(x00 + w / 2, x00 + txW(tl, u) / 2, 1e9), inn ? y1 + th / 2 + fs * .35 : y1 + th + u * 1.2, tl, { fs:inn ? fs : u, c:SDC[2].k, fix:true, own:true, o:op * v })); } });
  }

  /* ---------------- a box ---------------- */
  const bxQ = (l, w, h, g) => { const c = cs_(g), s = sn_(g), e = .46, z = Math.sqrt(1 - e * e); return ([x, y, k]) => { const X = x - l / 2, Y = y - w / 2; return [X * c - Y * s, (X * s + Y * c) * e + k * z]; }; };
  function bxS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, { l, w, h } = B, g = S.bxA == null ? 24 : S.bxA, pr = bxQ(l, w, h, g), V = [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0], [0, 0, h], [l, 0, h], [l, w, h], [0, w, h]], R0 = Math.hypot(l, w) / 2, W = { x0:-R0, x1:R0, y0:-R0 * .46, y1:R0 * .46 + h * Math.sqrt(1 - .46 * .46) }, F = scF(b, W, 1.7), Q = V.map(p => F.P(pr(p))), num = k => lerp(A[k] || 0, B[k] || 0, t), fl = num("fl"), up = num("up"), rod = num("rod"), all = cenP(Q);
    /* the corner at the back of the floor, and the edges it hides */
    const dep = p => (p[0] - l / 2) * sn_(g) + (p[1] - w / 2) * cs_(g), bk = [0, 1, 2, 3].sort((i, j) => dep(V[j]) - dep(V[i]))[0], E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]; let s = pathP([0, 1, 2, 3].map(i => Q[i]), "#f8fafc", "none", 0) + pathP([4, 5, 6, 7].map(i => Q[i]), "rgba(226,232,240,.35)", "none", 0); E.forEach(([i, j]) => { const hid = i === bk || j === bk; s += `<path d="M${f1(Q[i][0])} ${f1(Q[i][1])}L${f1(Q[j][0])} ${f1(Q[j][1])}" stroke="${hid ? "#94a3b8" : "#334155"}" stroke-width="${hid ? 2 : 3}"${hid ? ' stroke-dasharray="6 6"' : ""} stroke-linecap="round" fill="none"/>`; });
    sp.push(rawS("bxE", s, { z:1, o:op })); /* the rod goes from corner 0 to corner 6; the floor's right angle is at 1, and the standing one at 2 */
    const RA = (K, X, Y, n) => { const k3 = V[K], m = v => { const d = [0, 1, 2].map(i => V[v][i] - k3[i]), L = Math.hypot(...d); return d.map(q => q / L * n); }, p = m(X), q = m(Y), at3 = (...z) => F.P(pr([0, 1, 2].map(i => k3[i] + z.reduce((x, y) => x + y[i], 0)))), a1 = at3(p), a2 = at3(p, q), a3 = at3(q); return `<path d="M${f1(a1[0])} ${f1(a1[1])}L${f1(a2[0])} ${f1(a2[1])}L${f1(a3[0])} ${f1(a3[1])}" stroke="#1e293b" stroke-width="2.4" fill="none"/>`; }, rs = Math.min(l, w, h) * .24;
    if(fl > .01) sp.push(rawS("bxF", pathP([Q[0], Q[1], Q[2]], "rgba(191,219,254,.7)", "#2563eb", 2.2) + `<path d="M${f1(Q[0][0])} ${f1(Q[0][1])}L${f1(Q[2][0])} ${f1(Q[2][1])}" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/>` + RA(1, 0, 2, rs), { z:0, o:fl * op }));
    if(up > .01) sp.push(rawS("bxU", pathP([Q[0], Q[2], Q[6]], "rgba(254,205,211,.62)", "#e11d48", 2.2) + `<path d="M${f1(Q[0][0])} ${f1(Q[0][1])}L${f1(Q[2][0])} ${f1(Q[2][1])}" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/>` + RA(2, 0, 6, rs), { z:2, o:up * op }));
    if(rod > .01) sp.push(rawS("bxR", `<path d="M${f1(Q[0][0])} ${f1(Q[0][1])}L${f1(Q[6][0])} ${f1(Q[6][1])}" stroke="${SDC[2].s}" stroke-width="${f1(Math.max(6, u * .42))}" stroke-linecap="round"/>`, { z:2, o:rod * op }));
    /* an ant at the bottom corner, a crumb at the corner furthest away, and the way over the front and the top */
    const an = num("ant"), wy = num("way"); if(an > .01){ const m = l * h / (h + w), M = F.P(pr([m, 0, h])), r = clamp(u * .27, 3.2, 7), q = Q[0]; if(wy > .01) sp.push(rawS("bxW", `<path d="M${f1(Q[0][0])} ${f1(Q[0][1])}L${f1(M[0])} ${f1(M[1])}L${f1(Q[6][0])} ${f1(Q[6][1])}" stroke="${SDC[2].s}" stroke-width="${f1(Math.max(5, u * .34))}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`, { z:2, o:wy * op })); sp.push(rawS("bxA", [-1, 0, 1].map(i => `<circle cx="${f1(q[0] - r * 1.2 + i * r * 1.5)}" cy="${f1(q[1] - r * .9)}" r="${f1(r * (i ? .9 : .75))}" fill="#1e293b"/>`).join("") + `<circle cx="${f1(Q[6][0])}" cy="${f1(Q[6][1])}" r="${f1(r * 1.6)}" fill="#f472b6" stroke="#9d174d" stroke-width="2"/>`, { z:3, o:an * op })); }
    const SL = S1 => S1.sl || {}, put = (key, i, j, c, out) => swapW(SL(A)[key], SL(B)[key], t, (hh, p, k) => { if(p * op < .02) return; const m = midP(Q[i], Q[j]), n = out ? unit2(all, m) : [0, 0], fs = Math.min(u * 1.08, 25), wd = txW(hh, fs) / 2 + fs * .6; sp.push(pillS("bxl" + key + k, clamp(m[0] + n[0] * (wd + 2) * .9, b.x + wd, b.x + b.w - wd), clamp(m[1] + n[1] * fs * .95 + fs * .33, b.y + fs, b.y + b.h - 4), hh, fs, "#fff", c.s, c.k, { o:p * op })); }), GR = { s:"#64748b", k:"#1e293b" }, ne = [[0, 1], [3, 2]].sort((p, q) => dep(midV(V, p)) - dep(midV(V, q)))[0], we = [[1, 2], [0, 3]].sort((p, q) => dep(midV(V, p)) - dep(midV(V, q)))[0], he = [[0, 4], [1, 5], [2, 6], [3, 7]].sort((p, q) => pr(V[q[0]])[0] - pr(V[p[0]])[0])[0];
    put("l", ne[0], ne[1], GR, 1); put("w", we[0], we[1], GR, 1); put("h", he[0], he[1], GR, 1); put("d", 0, 2, TEAL); put("r", 0, 6, SDC[2]);
    if(t >= 1 && op === 1 && !G.card) G.bx = { b };
  }
  const midV = (V, [i, j]) => [0, 1, 2].map(k => (V[i][k] + V[j][k]) / 2);

  /* ---------------- the same walk round, and what cutting across saves ---------------- */
  const saveO = (a, c) => a + c - Math.hypot(a, c);
  function bcS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, N = B.N, n = 9, cw = (b.w - u) / n, mx = saveO(N / 2, N / 2), rh = Math.min(cw * .8, u * 4.4), y1 = b.y + b.h - rh - u * 2.5, H = y1 - b.y - u * 2.4;
    for(let i = 1; i <= n; i++){ const a = N * i / 10, c = N - a, x = b.x + u * .5 + cw * (i - .5), on = lerp(A.on.includes(i) ? 1 : 0, B.on.includes(i) ? 1 : 0, t), k = rh / N * 1.15, s = saveO(a, c), hh = H * s / mx * on, hi = B.hi === i;
      sp.push(rawS("bcr" + i, `<rect x="${f1(x - a * k / 2)}" y="${f1(b.y + b.h - u * 1.1 - rh / 2 - c * k / 2)}" width="${f1(a * k)}" height="${f1(c * k)}" fill="${LIFE.grass}" stroke="#16a34a" stroke-width="1.8"/><path d="M${f1(x - a * k / 2)} ${f1(b.y + b.h - u * 1.1 - rh / 2 + c * k / 2)}L${f1(x + a * k / 2)} ${f1(b.y + b.h - u * 1.1 - rh / 2 - c * k / 2)}" stroke="${SDC[2].s}" stroke-width="2.4"/>`, { z:0, o:op * (on > .5 ? 1 : .55) }));
      if(on > .01){ sp.push(rawS("bcb" + i, `<rect x="${f1(x - cw * .36)}" y="${f1(y1 - hh)}" width="${f1(cw * .72)}" height="${f1(hh)}" rx="4" fill="${hi ? "#c4b5fd" : SDC[2].f}" stroke="${SDC[2].s}" stroke-width="${hi ? 3 : 2}"/>`, { z:0, o:op })); const fs = Math.min(u * 1.02, cw * .98 / txW("29.3", 1)); sp.push(txS("bct" + i, x, y1 - hh - u * .4, (Math.round(s * 10) / 10).toFixed(1), { fs, c:SDC[2].k, fix:true, own:true, o:op * on })); } }
    sp.push(rawS("bcx", `<path d="M${f1(b.x)} ${f1(y1)}H${f1(b.x + b.w)}" stroke="#475569" stroke-width="2.4"/>`, { z:0, o:op })); capS(sp, "bcc", b.x + b.w / 2, b.y + u * 1, "Metres saved by cutting across", { o:op, fs:u * .95 });
  }

  /* ---------------- round things ---------------- */
  function pzS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, D = B.d, tot = D.reduce((x, y) => x + y, 0), gp = u * 1.7, U = Math.min((b.w - gp * (D.length + 1)) / tot, (b.h - u * 3.4) / Math.max(...D)), w = tot * U + gp * (D.length - 1); let x = b.x + (b.w - w) / 2; const y = b.y + (b.h - u * 1.6) / 2;
    D.forEach((d, i) => { const r = d * U / 2, c = x + r, on = lerp(A.hi && A.hi.includes(i) ? 1 : 0, B.hi && B.hi.includes(i) ? 1 : 0, t); let s = `<circle cx="${f1(c)}" cy="${f1(y)}" r="${f1(r)}" fill="#fcd34d" stroke="#b45309" stroke-width="5"/>`; for(let k = 0; k < 4; k++){ const g = Math.PI * k / 4 + .2; s += `<path d="M${f1(c - r * Math.cos(g))} ${f1(y - r * Math.sin(g))}L${f1(c + r * Math.cos(g))} ${f1(y + r * Math.sin(g))}" stroke="#d97706" stroke-width="1.8"/>`; } [[.45, .3], [-.4, .42], [-.32, -.42], [.38, -.4], [0, .02]].forEach(([p, q]) => { s += `<circle cx="${f1(c + p * r)}" cy="${f1(y + q * r)}" r="${f1(r * .13)}" fill="#ef4444" stroke="#b91c1c" stroke-width="1.3"/>`; }); if(on > .01) s += `<circle cx="${f1(c)}" cy="${f1(y)}" r="${f1(r + 7)}" fill="none" stroke="#16a34a" stroke-width="5" stroke-opacity="${on.toFixed(2)}"/>`; sp.push(rawS("pz" + i, s, { z:0, o:op })); const h = B.sl[i]; sp.push(pillS("pzl" + i, c, Math.min(y + r + u * 1.55, b.y + b.h - 6), h, u * 1.1, "#fff", SDC[i].s, SDC[i].k, { o:op })); x += 2 * r + gp; });
  }

  /* ---------------- a small sketch ---------------- */
  function skT(a, h, L){
    const W = 210, H1 = 100, r = Math.min(112 / a, 62 / h), w = a * r, k = h * r, x0 = (W - w) / 2 - 2, y1 = 74, K = [x0, y1], X = [x0 + w, y1], Y = [x0, y1 - k], P = [K, X, Y], tx = (x, y, s, an, c) => { const m = String(s), wd = m.length * 9 + 9, x1 = an === "start" ? x : an === "end" ? x - wd : x - wd / 2; return `<rect x="${f1(x1)}" y="${f1(y - 14.5)}" width="${f1(wd)}" height="20" rx="5" fill="#fff"/><text x="${f1(x1 + wd / 2)}" y="${f1(y + 1)}" text-anchor="middle" font-size="17" font-weight="800" font-family="var(--uiFont)" fill="${c}">${m}</text>`; };
    return `<svg viewBox="0 0 ${W} ${H1}" aria-hidden="true"><path d="M${P.map(p => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="#fff1f2" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/><path d="${raD(K, X, Y, 9)}" fill="#fff" stroke="#1e293b" stroke-width="2"/>${tx(x0 + w / 2, y1 + 20, L[0], "middle", SDC[0].k)}${tx(x0 - 5, y1 - k / 2 + 5, L[1], "end", SDC[1].k)}${tx(x0 + w / 2 + 7, y1 - k / 2 - 2, L[2], "start", SDC[2].k)}</svg>`;
  }


  /* =====================================================================
     NUMBERS AND HOW THEY ARE WRITTEN
     ===================================================================== */
  const side2 = (a, b) => a < b ? a + b : b + a;
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Mia", "Ravi", "Noah", "Zara", "Leo", "Isla"];
  const perf = n => { const r = Math.round(Math.sqrt(n)); return r * r === n; }, fixd = (v, d) => v.toFixed(d), about = (v, d) => vs(+v.toFixed(d), d);
  /* the maths of a short text as HTML: ^2 an index, √{20} a root */
  const H0 = s => String(s).replace(/√\{([^}]*)\}/g, (m, x) => `<span class="rz">√</span>${RAD(x)}`).replace(/\^2/g, "<sup>2</sup>").replace(/-/g, MINUS), H = s => `<span class="nw eqn">${H0(s)}</span>`;
  /* the side of a square with area A, exactly: a number when it has two decimal places or fewer, and a root when it hasn't */
  const isRt = A => isInt(n9(Math.sqrt(A) * 100)), rN = A => isRt(A) ? nS(n9(Math.sqrt(A))) : `√{${nS(A)}}`, rCm = A => H(`${rN(A)} cm`), sL = A => `${rN(A)} cm`;   // sL for the board, rCm as HTML
  const flr = A => Math.floor(Math.sqrt(A) + 1e-9), rd1 = (v, d) => +v.toFixed(d == null ? 1 : d);
  /* the three colours, and the words that go with them */
  const BL = (t = "blue") => `<span class="cA">${t}</span>`, OR = (t = "orange") => `<span class="cU">${t}</span>`, PL = (t = "purple") => `<span class="cS">${t}</span>`, it = t => `<i class="lv">${t}</i>`, it2 = t => `<span class="nw eqn">${it(t)}<sup>2</sup></span>`;
  const okd = id => { const s = ST[IDX[id]]; return IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && (s.ask ? S.votes[id] != null && rightA(s.ask, S.votes[id]) : S.pr > .6)); }, chkL = (h, o) => LINE(`<span class="chkB">${h} <span class="tk">✓</span></span>`, o);
  /* the calculator's keys: a line of them, and a button that presses them on the MMT-100AU */
  const KC = { sqrt:["√"], eq:["=", "eq"], dot:["·", "d"], sq:["x²"], add:["+"], sub:["−"], div:["÷"], ansk:["Ans"], sd:["S⇔D"] }, keysOf = s => [...String(s)].map(z => z === "." ? "dot" : z), keysH = K => `<span class="keys">${K.map(k => `<span class="kc ${KC[k] ? KC[k][1] || "" : "d"}">${KC[k] ? KC[k][0] : k}</span>`).join("")}</span>`;
  const keysO = K => keysH(K) + "&#8203;&#8203;";   // as an answer: one to a line
  const keyRow = (K, res) => `<div class="kRow">${keysH(K)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-act="keys" data-v="${K.join(",")}">&#9654; Press</button></div>`, lcd = v => String(+v.toPrecision(10));
  /* =====================================================================
     THE QUESTIONS
     1  { k:"wk", a, b, p, w } a rectangle a by b: how much shorter is it straight across? · { k:"wb", a, c, w } straight across and one side are known · { k:"wy", a, b } why is it always shorter? · { k:"bs", N } the same walk round: which rectangle saves the most?
     2  { k:"st", i } a story from STO, one triangle · { k:"sl", c, f, g } a ladder c long slides: its foot goes from f to g · { k:"br", a, b } a tree breaks b up, and its tip lands a out · { k:"ap", v, t, u } two riders leave a crossroads
     3  { k:"gr", P, Q } two places on a grid · { k:"is", s, w, z } two equal sides · { k:"pl", d, h, H } two posts · { k:"rh", d, e } a rhombus, from its diagonals · { k:"tt", n } two triangles that share a side · { k:"hb", h, s, r } a triangle with its height drawn · { k:"bx", l, w, h } a rod in a box · { k:"nt", l, w, h } a path over two faces
     4  { k:"sf", n, kd } the same shape on every side · { k:"no", n, kk } strips that are all equally wide · { k:"pz", d } two round ones, or one? · { k:"an", n, f } any shape at all · { k:"lu", n } two crescents
     ===================================================================== */
  const sq2 = v => n9(v * v), CN = [BL, OR, PL], flip = () => Math.random() < .5, S3 = L => L.map(sq2), listH = (L, w = "and") => L.length < 2 ? String(L[0]) : `${L.slice(0, -1).join(", ")} ${w} ${L[L.length - 1]}`;
  const unL = (v, u) => `${nS(v)} ${u}`, unA = (v, u) => `${nS(v)} ${u}²`;
  /* the side of a square with area A: exact when it stops, and about, to d decimal places, when it doesn't */
  const ex1 = A => isRt(A), lnV = (A, d = 1) => ex1(A) ? n9(Math.sqrt(A)) : rd1(Math.sqrt(A), d), lnT = (A, u, d = 1) => ex1(A) ? unL(lnV(A), u) : `about ${lnV(A, d).toFixed(d)} ${u}`, lnS_ = (A, u, d = 1) => ex1(A) ? unL(lnV(A), u) : `${lnV(A, d).toFixed(d)} ${u}`;
  /* a rectangle to walk round. c: 1 a court */
  const PLC = [["A park", 0], ["A field", 0], ["A car park", 1], ["A basketball court", 1], ["A volleyball court", 1], ["A hockey field", 0], ["An indoor soccer court", 1], ["A garden", 0]];
  const PRS = [["Mia", "Ravi"], ["Noah", "Zara"], ["Isla", "Leo"], ["Omar", "Grace"], ["Ruby", "Sam"]];
  /* stories. n: along the ground, straight up, and the longest side (0 is wanted) · nm: what each one is · ra: why it is a right angle · s: the story · q: the question · a: the answer · x: one more question */
  const STO = [
    { id:"slide", dec:"slide", u:"m", n:[4, 3, 0], nm:["the distance along the ground", "the ladder", "the slide"], ra:"The ladder stands straight up from level ground", s:"The ladder of a slide is 3 m high. It is 4 m along the ground from the foot of the ladder to the end of the slide.", q:"How long is the slide?", a:"The slide is", x:["Another slide is twice as high, and it ends twice as far out. How long is it?", ["10 m", Yes("every side is twice as long.")], ["20 m", "That would be four times as long. The areas are four times as big. What about the sides?"], ["7 m", "That is 5 + 2. Doubling isn’t adding 2."]] },
    { id:"ribbon", dec:"board", u:"cm", n:[80, 60, 0], nm:["the bottom of the board", "the side of the board", "the ribbon"], ra:"The board is a rectangle, so its corners are right angles", s:"A noticeboard is a rectangle, 80 cm wide and 60 cm high. A ribbon goes straight across it, from corner to corner.", q:"How long is the ribbon?", a:"The ribbon is", x:["A second ribbon joins the other two corners. How long is it?", ["100 cm as well", Yes("the two diagonals of a rectangle are the same length.")], ["Shorter than 100 cm", "It makes a triangle with sides of 80 cm and 60 cm too."], ["140 cm", "That is 80 + 60: two edges of the board, not a straight line across."]] },
    { id:"wire", dec:"pole", u:"m", n:[5, 12, 0], nm:["the distance along the ground", "the flagpole", "the wire"], ra:"The flagpole stands straight up from level ground", s:"A flagpole is 12 m high. A wire goes from its top to a peg in the ground, 5 m from its foot.", q:"How long is the wire?", a:"The wire is", x:["The peg is moved a little further out. What happens to the wire?", ["It has to be longer", Yes("the pole hasn’t changed, and the square on the ground is bigger.")], ["It has to be shorter", "Is the peg now nearer to the top of the pole, or further from it?"], ["It stays the same length", "The square on the ground is bigger now. What does that do to the biggest square?"]] },
    { id:"peg", dec:"pole", u:"m", n:[0, 12, 15], nm:["the distance along the ground", "the flagpole", "the wire"], ra:"The flagpole stands straight up from level ground", s:"A wire 15 m long goes from the top of a flagpole to a peg in the ground. The flagpole is 12 m high.", q:"How far is the peg from the foot of the pole?", a:"The peg is", e:" from the foot of the pole", x:["There are four pegs, all with wires 15 m long. Where are they?", ["All 9 m from the foot of the pole", Yes("each wire makes the same triangle, so the pegs lie on a circle.")], ["At four different distances", "Each triangle has a side of 12 m and a hypotenuse of 15 m."], ["All in one straight line", "How many places are 9 m from the pole?"]] },
    { id:"kite", dec:"kite", u:"m", n:[30, 0, 50], nm:["the distance along the ground", "the height of the kite", "the string"], ra:"The height is measured straight down to level ground", s:"Zara pegs the end of a kite string to the ground. The string is 50 m long, and the wind pulls it straight. The kite is above a spot 30 m from the peg.", q:"How high is the kite?", a:"The kite is", e:" high", x:["Really, a long string sags a little. So how high is the kite?", ["A little less than 40 m", Yes("the straight distance from the peg to the kite is a little less than 50 m.")], ["A little more than 40 m", "If the string sags, is the kite nearer to the peg, or further away?"], ["Still exactly 40 m", "The 50 m is along the string. Is that the straight distance?"]] },
    { id:"boat", dec:"boat", fl:1, N:1, u:"km", n:[12, 5, 0], nm:["the way east", "the way north", "the straight way back"], ra:"East and north are at right angles", s:"A boat sails 12 km east, and then 5 km north.", q:"How far is it from where it started, in a straight line?", a:"It is", e:" from where it started", x:["Another boat goes 5 km north first, and then 12 km east. Where does it finish?", ["At the same place", Yes("it goes round the other two sides of the same rectangle.")], ["Further from the start", "Draw both. What shape do the two trips make?"], ["Nearer to the start", "Draw both. What shape do the two trips make?"]] },
    { id:"north", dec:"boat", fl:1, N:1, u:"km", n:[8, 0, 10], nm:["the way east", "the way north", "the straight way back"], ra:"East and north are at right angles", s:"A boat sails 8 km east, and then turns and sails north. When it stops, it is 10 km from where it started, in a straight line.", q:"How far north did it sail?", a:"It sailed", e:" north", x:["It goes straight back to where it started. How far has it sailed altogether?", ["24 km", Yes("8 + 6 + 10 = 24.")], ["20 km", "That is only the straight way, there and back. It didn’t go out that way."], ["14 km", "That is the way out. What about the way back?"]] },
    { id:"lad5", dec:"ladder", u:"m", n:[1.4, 0, 5], nm:["the distance along the ground", "the height up the wall", "the ladder"], ra:"The wall goes straight up from level ground", s:"A ladder 5 m long leans on a wall. Its foot is 1.4 m from the wall.", q:"How far up the wall does it reach?", a:"It reaches", e:" up the wall" },
    { id:"lad65", dec:"ladder", u:"m", n:[1.6, 0, 6.5], nm:["the distance along the ground", "the height up the wall", "the ladder"], ra:"The wall goes straight up from level ground", s:"A ladder 6.5 m long leans on a wall. Its foot is 1.6 m from the wall.", q:"How far up the wall does it reach?", a:"It reaches", e:" up the wall", x:["Safety advice is to put the foot 1 m out for every 4 m up. Is this ladder about right?", ["Yes", Yes("4 × 1.6 is 6.4, and it reaches 6.3 m.")], ["No, its foot is much too close", "What is 4 × 1.6? How far up does it reach?"], ["No, its foot is much too far out", "What is 4 × 1.6? How far up does it reach?"]] },
    { id:"gate", dec:"gate", u:"m", n:[3.6, 1.2, 0], nm:["the bottom of the gate", "the side of the gate", "the brace"], ra:"The gate is a rectangle, so its corners are right angles", s:"A farm gate is a rectangle, 3.6 m long and 1.2 m high. It has a brace from corner to corner.", q:"How long is the brace?", a:"The brace is", x:["Without the brace, the gate can lean over. What does the brace fix?", ["The size of the corners", Yes("three fixed lengths make only one triangle, so the corners can’t change.")], ["The length of the sides", "The sides are already made of wood. What can still change when a rectangle leans?"], ["Nothing", "Think of four strips joined at their ends. Do they stay a rectangle?"]] },
    { id:"tv", dec:"tv", u:"cm", n:[120, 68, 0], nm:["the bottom of the screen", "the side of the screen", "the distance from corner to corner"], ra:"The screen is a rectangle, so its corners are right angles", s:"A TV is sold by the distance across its screen, from corner to corner. This screen is 120 cm wide and 68 cm high.", q:"What is its size?", a:"Its size is" },
    { id:"boat2", dec:"boat", fl:1, N:1, u:"km", n:[8.5, 6.2, 0], nm:["the way east", "the way north", "the straight way back"], ra:"East and north are at right angles", s:"A boat sails 8.5 km east, and then 6.2 km north.", q:"How far is it from where it started, in a straight line?", a:"It is", e:" from where it started", x:["The boat goes 10 km every hour. About how long does the straight way back take?", ["A little more than 1 hour", Yes("10.5 km at 10 km every hour.")], ["About an hour and a half", "That is for the way it came: 8.5 + 6.2."], ["Less than 1 hour", "How far does it go in 1 hour?"]] },
    { id:"wire2", dec:"pole", u:"m", n:[7, 9, 0], nm:["the distance along the ground", "the pole", "the wire"], ra:"The pole stands straight up from level ground", s:"A pole is 9 m high. A wire goes from its top to a peg in the ground, 7 m from its foot.", q:"How long is the wire?", a:"The wire is" },
    { id:"kite2", dec:"kite", u:"m", n:[20, 0, 45], nm:["the distance along the ground", "the height of the kite", "the string"], ra:"The height is measured straight down to level ground", s:"Leo pegs the end of a kite string to the ground. The string is 45 m long, and the wind pulls it straight. The kite is above a spot 20 m from the peg.", q:"How high is the kite?", a:"The kite is", e:" high" },
    { id:"slide2", dec:"slide", u:"m", n:[3.5, 2.2, 0], nm:["the distance along the ground", "the ladder", "the slide"], ra:"The ladder stands straight up from level ground", s:"The ladder of a slide is 2.2 m high. It is 3.5 m along the ground from the foot of the ladder to the end of the slide.", q:"How long is the slide?", a:"The slide is" },
    { id:"tvh", dec:"tv", u:"cm", n:[105, 0, 121], nm:["the bottom of the screen", "the side of the screen", "the distance from corner to corner"], ra:"The screen is a rectangle, so its corners are right angles", s:"A TV screen is 121 cm from corner to corner. It is 105 cm wide.", q:"How high is the screen?", a:"The screen is", e:" high" },
    /* in words */
    { id:"safe", dec:"ladder", u:"m", n:[.9, 3.6, 0], nm:["the distance along the ground", "the height up the wall", "the ladder"], ra:"The wall goes straight up from level ground", s:"A ladder has to reach 3.6 m up a wall. To be safe, its foot goes 1 m out for every 4 m up, so it is 0.9 m from the wall. Ladders are sold 3 m, 3.5 m, 4 m and 4.5 m long.", q:"Which is the shortest one that will do?", a:"The ladder has to be", dc:["Which ladder should you buy?", ["The 4 m one", Yes("3.5 m is just too short, so this time you round up.")], ["The 3.5 m one", "It is shorter than 3.7 m, so it won’t reach."], ["The 4.5 m one", "It would do. Is there a shorter one that will?"]], li:"Buy the 4 m ladder" },
    { id:"door", dec:"door", d:2, u:"m", n:[.8, 2.1, 0], nm:["the width of the doorway", "the height of the doorway", "the way across the doorway"], ra:"The doorway is a rectangle, so its corners are right angles", s:"A round table top is 2.2 m across. The doorway is 0.8 m wide and 2.1 m high.", q:"Will the table top go through?", a:"From corner to corner, the doorway is", dc:["Will the table top go through?", ["Yes, if it is tilted", Yes("2.2 m is a little less than 2.25 m, so it just fits across the corners.")], ["No, 2.2 m is more than 2.1 m", "That is standing straight up. Which way across the doorway is the longest?"], ["Yes, any way up", "Standing straight up, it needs 2.2 m. The doorway is 2.1 m high."]], li:"It goes through if it is tilted" },
    { id:"post", dec:"pole", u:"m", n:[1.5, 0, 3.9], nm:["the distance along the ground", "the post", "the wire"], ra:"The post stands straight up from level ground", s:"A wire 3.9 m long goes from the top of a post to a peg in the ground. The peg is 150 cm from the foot of the post.", q:"How high is the post?", a:"The post is", e:" high", pre:["Look at the units", "One is in metres, and the other isn’t.", "Before you draw it: how many metres is 150 cm?", ["1.5 m", Yes("there are 100 cm in 1 m. Now both lengths are in metres.")], ["15 m", "Is that longer than the wire?"], ["0.15 m", "That is 15 cm."]] },
    { id:"tvm", dec:"tv", u:"cm", n:[121, 0, 139], nm:["the bottom of the screen", "the side of the screen", "the distance from corner to corner"], ra:"The screen is a rectangle, so its corners are right angles", s:"A TV screen is 139 cm from corner to corner. It is 121 cm wide, and the TV is 4 cm thick.", q:"How high is the screen?", a:"The screen is", e:" high", pre:["What do you need?", "Not every number is part of the triangle.", "Which number isn’t a side of the triangle?", ["4 cm", Yes("how thick the TV is doesn’t change its screen.")], ["121 cm", "That is the bottom of the screen."], ["139 cm", "That is the distance across the screen."]] },
    { id:"brace", dec:"gate", u:"m", n:[3, 1.2, 0], nm:["the bottom of the gate", "the side of the gate", "the brace"], ra:"The gate is a rectangle, so its corners are right angles", s:"A gate is a rectangle, 3 m long and 1.2 m high. It needs a brace from corner to corner. Timber is sold in lengths of 2.4 m, 3 m, 3.6 m and 4.2 m.", q:"Which length should you buy?", a:"The brace is", dc:["Which length of timber should you buy?", ["3.6 m, and cut it", Yes("it is the shortest one that is long enough.")], ["3 m", "That is as long as the bottom of the gate. The brace is longer."], ["4.2 m, and cut it", "It would do. Is there a shorter one that will?"]], li:"Buy 3.6 m, and cut it" },
    { id:"round", dec:"boat", u:"km", n:[24, 7, 0], nm:["the way west", "the way north", "the straight way back"], ra:"West and north are at right angles", s:"A boat sails 24 km west, and then 7 km north. Then it sails straight back to where it started.", q:"How far does it sail altogether?", a:"The straight way back is", dc:["So how far does it sail altogether?", ["56 km", Yes("24 + 7 + 25 = 56.")], ["25 km", "That is only the way back."], ["31 km", "That is only the way out."]], li:"56 km altogether" },
  ];
  const stI = id => STO.findIndex(z => z.id === id), LVS = { sweet:["slide", "ribbon", "wire", "peg", "kite", "boat", "north"], mild:["lad5", "lad65", "gate", "tv", "boat2", "wire2", "kite2", "slide2", "tvh"], med:["safe", "door", "post", "tvm", "brace", "round"] };
  /* a story of someone's own */
  const OWS = { ladder:{ dec:"ladder", nm:["the distance along the ground", "the height up the wall", "the ladder"], ra:"The wall goes straight up from level ground" }, wire:{ dec:"pole", nm:["the distance along the ground", "the pole", "the wire"], ra:"The pole stands straight up from level ground" }, screen:{ dec:"tv", nm:["the bottom of the screen", "the side of the screen", "the distance from corner to corner"], ra:"The screen is a rectangle, so its corners are right angles" }, gate:{ dec:"gate", nm:["the bottom of the gate", "the side of the gate", "the brace"], ra:"The gate is a rectangle, so its corners are right angles" } };
  const owS = o => { const Z = OWS[o.w], m = o.n.indexOf(0), cap = t => t[0].toUpperCase() + t.slice(1), k = [0, 1, 2].filter(i => i !== m); return Object.assign({ u:o.u, n:o.n, s:`${cap(Z.nm[k[0]])} is ${unL(o.n[k[0]], o.u)}, and ${Z.nm[k[1]]} is ${unL(o.n[k[1]], o.u)}.`, q:`How long is ${Z.nm[m]}?`.replace("How long is the distance", "What is the distance").replace("How long is the height", "What is the height"), a:`${cap(Z.nm[m])} is` }, Z); };
  const stoOf = q => q.i < 0 ? owS(q.o) : STO[q.i];

  /* a right-angled triangle with one side wanted: areas, the missing one, and the working */
  function pyR(n, m, u, d = 1){ const kn = [0, 1, 2].filter(i => i !== m), hy = m === 2, A = S3(n.map(v => v || 0)), M = n9(hy ? A[0] + A[1] : A[2] - A[1 - m]); A[m] = M; const s = A.map(Math.sqrt); return { n, m, u, hy, kn, A, M, s, i:hy ? 0 : 2, j:hy ? 1 : 1 - m, ex:ex1(M), v:Math.sqrt(M), V:lnV(M, d), t:lnT(M, u, d), d, T:{ a:s[0], b:s[1], g:90, r:0 } }; }
  const SHN = { half:["half‑square", "half‑squares", "half", .5], rect:["half‑square", "half‑squares", "half", .5], semi:["semicircle", "semicircles", "about 39%", Math.PI / 8], equi:["equilateral triangle", "equilateral triangles", "about 43%", Math.sqrt(3) / 4] };
  function derive(q){
    if(q.k === "wk"){ const R = pyR([q.a, q.b, 0], 2, "m"), rn = q.a + q.b; return Object.assign(R, { rn:n9(rn), sv:rd1(rn - R.V), sx:rn - R.v }); }
    if(q.k === "wb"){ const R = pyR([q.a, 0, q.c], 1, "m"), rn = q.a + R.v; return Object.assign(R, { rn, rnV:n9(q.a + R.V), sv:rd1(q.a + R.V - q.c), sx:rn - q.c }); }
    if(q.k === "wy") return Object.assign(pyR([q.a, q.b, 0], 2, "cm"), { a:q.a, b:q.b });
    if(q.k === "bs"){ const N = q.N, at = i => { const a = n9(N * i / 10), b = n9(N - a), A = n9(a * a + b * b); return { i, a, b, A, c:Math.sqrt(A), s:N - Math.sqrt(A) }; }; return { N, at }; }
    if(q.k === "st"){ const Z = stoOf(q), m = Z.n.indexOf(0), R = pyR(Z.n, m, Z.u, Z.d); if(Z.fl) R.T.fl = true; return Object.assign(R, { Z }); }
    if(q.k === "sl"){ const R1 = pyR([q.f, 0, q.c], 1, "m"), R2 = pyR([q.g, 0, q.c], 1, "m"), dn = n9(R1.V - R2.V), out = n9(q.g - q.f); return { R1, R2, dn, out, T:R1.T, c:q.c }; }
    if(q.k === "br"){ const R = pyR([q.a, q.b, 0], 2, "m"); return Object.assign(R, { tot:n9(q.b + R.V) }); }
    if(q.k === "ap"){ const n = [n9(q.v[0] * q.t), n9(q.v[1] * q.t), 0], R = pyR(n, 2, "km"); return Object.assign(R, { one:n9(R.V / q.t) }); }
    if(q.k === "gr"){ const { P, Q } = q, lo = P[1] <= Q[1] ? P : Q, hi = lo === P ? Q : P, a = Math.abs(P[0] - Q[0]), b = Math.abs(P[1] - Q[1]), R = pyR([a, b, 0], 2, "km"), fl = lo[0] < hi[0]; Object.assign(R.T, { x:fl ? -hi[0] : hi[0], y:lo[1], fl }); return Object.assign(R, { lo, hi, a, b, K:[hi[0], lo[1]], K2:[lo[0], hi[1]], lb:lo === P ? ["A", "B"] : ["B", "A"] }); }
    if(q.k === "is"){ const R = pyR([n9(q.w / 2), 0, q.s], 1, q.u || (q.z ? "m" : "cm")); return Object.assign(R, { ar:n9(q.w * R.v / 2) }); }
    if(q.k === "pl"){ const R = pyR([q.d, n9(q.H - q.h), 0], 2, "m"); return R; }
    if(q.k === "rh"){ const R = pyR([n9(q.d / 2), n9(q.e / 2), 0], 2, "cm"); return Object.assign(R, { per:R.ex ? n9(4 * R.V) : rd1(4 * R.v) }); }
    if(q.k === "tt"){ const [x, y, z] = q.n, S1 = x * x + y * y, S2 = S1 + z * z, X = Math.sqrt(S1), P = { A:[0, x], B:[0, 0], C:[y, 0] }, ca = Math.atan2(x, -y) / RADN, t = ca - 90; P.D = [y + z * cs_(t), z * sn_(t)]; return { S1, S2, X, V:Math.sqrt(S2), P, W:boxW(Object.values(P)), rnd:rd1(X) }; }
    if(q.k === "hb"){ const L = pyR([0, q.h, q.s], 0, "cm"), R2 = pyR([0, q.h, q.r], 0, "cm"); L.T.fl = true; return { L, R2, T:R2.T, bc:n9(L.V + R2.V), ar:n9((L.V + R2.V) * q.h / 2) }; }
    if(q.k === "bx"){ const F2 = q.L * q.L + q.w * q.w, D2 = F2 + q.h * q.h; return { F2, D2, V:Math.sqrt(D2), ex:ex1(D2), t:lnT(D2, "cm") }; }
    if(q.k === "nt"){ const L = [q.L, q.w, q.h].sort((x, y) => y - x), [l, w, h] = L, o = [[w + h, l], [l + h, w], [l + w, h]].map(([x, y]) => ({ x, y, A:x * x + y * y })), R = pyR([l, w + h, 0], 2, "cm"); R.T.fl = true; return Object.assign(R, { l, w, h, o }); }
    if(q.k === "sf"){ const f = SHN[q.kd][3], R = pyR(q.n, 2, "cm"), e = R.A.map(v => v * f), whole = e.every(v => isInt(n9(v * 2))), dc = [2, 1, 3, 0, 4, 5].find(d => { const [x, y, z] = e.map(v => rd1(v, d)); return Math.abs(x + y - z) < 1e-9; }); return Object.assign(R, { f, e, dc, eT:e.map(v => whole ? nS(n9(v)) : v.toFixed(dc)), whole }); }   // rounded so that the two smaller ones still add up to the biggest
    if(q.k === "no"){ const R = pyR(q.n, 2, "cm"), e = R.s.map(v => n9(v * q.kk)); return Object.assign(R, { e }); }
    if(q.k === "pz"){ const [a, b, c] = q.d, S1 = a * a + b * b, C2 = c * c; return { a, b, c, S1, C2, v:S1 === C2 ? "s" : S1 > C2 ? "t" : "o", T:{ a, b, g:90, r:0 } }; }
    if(q.k === "an"){ const R = pyR(q.n, 2, "cm"), e = R.A.map(v => n9(v * q.f)); return Object.assign(R, { e, f:q.f }); }
    if(q.k === "lu"){ const R = pyR(q.n, 2, "cm"); return Object.assign(R, { ar:n9(q.n[0] * q.n[1] / 2) }); }
    return {};
  }
  const qSig = q => JSON.stringify([q.tab, q.l, q.k, q.a, q.b, q.c, q.p, q.w, q.N, q.i, q.f, q.g, q.v, q.t, q.P, q.Q, q.s, q.d, q.h, q.H, q.e, q.n, q.r, q.L, q.kd, q.kk, q.o]);
  const okQ = () => ({ ok:true });

  const wkO = ([a, b, p]) => ({ k:"wk", a, b, p:p == null ? pick([0, 1, 2]) : p, w:rnd(0, 4) }), wbO = ([c, a]) => ({ k:"wb", c, a, w:rnd(0, 4) });
  const WKS = [[40, 30], [80, 60], [24, 10], [120, 50], [15, 8, 7], [12, 9, 7], [60, 45], [48, 20]], WKM = [[28, 15, 3], [18, 9, 4], [91.4, 55, 5], [40, 20, 6], [70, 45], [35, 20], [64, 41], [52, 38]], WBM = [[65, 25], [50, 14], [41, 9], [100, 28], [50, 20], [40, 15], [90, 50], [30, 12], [85, 40]];
  const GRW = 13, grO = (a, b) => { const x0 = rnd(0, GRW - a), y0 = rnd(0, 9 - b), up = flip(), P = [x0, up ? y0 : y0 + b], Q = [x0 + a, up ? y0 + b : y0]; return flip() ? { k:"gr", P, Q } : { k:"gr", P:Q, Q:P }; };
  const GEN = {
    1:{ sweet:() => wkO(pick(WKS)), mild:() => wkO(pick(WKM)), med:() => wbO(pick(WBM)), spicy:() => flip() ? { k:"wy", a:pick([3, 4, 5]), b:pick([6, 7, 8]) } : { k:"bs", N:pick([100, 40, 200, 60]) } },
    2:{ sweet:() => ({ k:"st", i:stI(pick(LVS.sweet)) }), mild:() => ({ k:"st", i:stI(pick(LVS.mild)) }), med:() => ({ k:"st", i:stI(pick(LVS.med)) }), spicy:() => pick([() => { const [c, f, g] = pick([[6.5, 2.5, 3.9], [5, 1.4, 3], [10, 2.8, 6], [6.5, 1.6, 3.3], [5, 3, 4], [6.5, 3.9, 5.2], [2.5, .7, 1.5]]); return { k:"sl", c, f, g }; }, () => { const [a, b] = pick([[4, 3], [12, 5], [8, 6], [6, 2.5], [2.4, 1]]); return { k:"br", a, b }; }, () => { const [v, t] = pick([[[20, 15], 2], [[24, 10], 1.5], [[16, 12], 3], [[24, 18], .5]]); return { k:"ap", v, t, w:rnd(0, 4) }; }])() },
    3:{ sweet:() => grO(...pick([[4, 3], [3, 4], [8, 6], [6, 8], [12, 5]])), mild:() => pick([() => { const z = rnd(0, 1), [s, w] = pick(z ? [[5, 8], [6.5, 12], [2.5, 4], [4.5, 8], [5, 9]] : [[5, 6], [13, 10], [10, 12], [6.5, 5], [8, 9], [7, 6]]); return { k:"is", s, w, z }; }, () => { const [d, h, H] = pick([[12, 4, 9], [8, 2, 8], [15, 3, 11], [4, 2, 5], [10, 3, 7.5], [9, 2.4, 6]]); return { k:"pl", d, h, H }; }, () => { const [d, e] = pick([[24, 10], [8, 6], [30, 16], [16, 12], [14, 10]]); return { k:"rh", d, e }; }])(), med:() => flip() ? { k:"tt", n:pick([[2, 3, 6], [1, 2, 2], [4, 4, 7], [2, 6, 9], [6, 6, 7], [8, 9, 12], [2, 10, 11], [1, 4, 8]]) } : (([h, s, r]) => ({ k:"hb", h, s, r }))(pick([[12, 13, 15], [8, 10, 17], [12, 13, 20], [24, 25, 26], [15, 17, 25], [24, 25, 30]])), spicy:() => flip() ? (([l, w, h]) => ({ k:"bx", L:l, w, h }))(pick([[12, 4, 3], [6, 3, 2], [12, 9, 8], [14, 5, 2], [11, 10, 2], [30, 20, 15]])) : (([l, w, h]) => ({ k:"nt", L:l, w, h }))(pick([[8, 4, 2], [12, 3, 2], [15, 5, 3], [24, 4, 3], [12, 5, 4]])) },
    4:{ sweet:() => ({ k:"sf", n:pick([[3, 4, 5], [6, 8, 10], [4, 3, 5], [5, 12, 13], [9, 12, 15]]).slice(0, 2).concat(0), kd:pick(["half", "rect"]) }), mild:() => ({ k:"sf", n:pick([[6, 8], [5, 12], [9, 12], [8, 15]]).concat(0), kd:"semi" }), med:() => pick([() => ({ k:"no", n:pick([[3, 4], [6, 8], [5, 12]]).concat(0), kk:2 }), () => ({ k:"pz", d:pick([[25, 30, 40], [20, 30, 35], [30, 40, 50], [18, 24, 30], [25, 25, 36], [20, 25, 30]]) }), () => ({ k:"sf", n:pick([[6, 8], [5, 12]]).concat(0), kd:"equi" })])(), spicy:() => flip() ? { k:"lu", n:pick([[6, 8], [5, 12], [3, 4], [9, 12]]).concat(0) } : { k:"an", n:pick([[6, 8], [5, 12], [9, 12]]).concat(0), f:pick([.8, .6, .7]) } }
  };
  const FIRST = {
    1:{ sweet:{ k:"wk", a:40, b:30, p:0, w:0 }, mild:{ k:"wk", a:28, b:15, p:3, w:1 }, med:{ k:"wb", c:65, a:25, w:2 }, spicy:{ k:"wy", a:3, b:7 } },
    2:{ sweet:{ k:"st", i:stI("slide") }, mild:{ k:"st", i:stI("lad65") }, med:{ k:"st", i:stI("safe") }, spicy:{ k:"sl", c:6.5, f:2.5, g:3.9 } },
    3:{ sweet:{ k:"gr", P:[2, 1], Q:[10, 7] }, mild:{ k:"is", s:5, w:8, z:1 }, med:{ k:"tt", n:[2, 3, 6] }, spicy:{ k:"bx", L:12, w:4, h:3 } },
    4:{ sweet:{ k:"sf", n:[6, 8, 0], kd:"half" }, mild:{ k:"sf", n:[6, 8, 0], kd:"semi" }, med:{ k:"no", n:[3, 4, 0], kk:2 }, spicy:{ k:"lu", n:[6, 8, 0] } }
  };
  /* the first few questions of a level go through its kinds in a sensible order; after that they are mixed */
  const NEXT = { "1sweet":[{ k:"wk", a:24, b:10, p:1, w:1 }, { k:"wk", a:15, b:8, p:7, w:2 }], "1mild":[{ k:"wk", a:18, b:9, p:4, w:3 }, { k:"wk", a:91.4, b:55, p:5, w:4 }], "1med":[{ k:"wb", c:50, a:20, w:3 }, { k:"wb", c:41, a:9, w:4 }], "1spicy":[{ k:"bs", N:100 }],
    "2sweet":["wire", "peg", "boat", "kite", "ribbon", "north"].map(id => ({ k:"st", i:stI(id) })), "2mild":["gate", "tv", "kite2", "boat2", "tvh", "lad5"].map(id => ({ k:"st", i:stI(id) })), "2med":["door", "post", "round", "brace", "tvm"].map(id => ({ k:"st", i:stI(id) })), "2spicy":[{ k:"br", a:4, b:3 }, { k:"ap", v:[20, 15], t:2, w:0 }],
    "3sweet":[{ k:"gr", P:[1, 6], Q:[4, 2] }, { k:"gr", P:[13, 7], Q:[1, 2] }], "3mild":[{ k:"pl", d:12, h:4, H:9 }, { k:"rh", d:24, e:10 }, { k:"is", s:8, w:9, z:0 }], "3med":[{ k:"hb", h:12, s:13, r:15 }, { k:"tt", n:[1, 4, 8] }], "3spicy":[{ k:"nt", L:8, w:4, h:2 }],
    "4sweet":[{ k:"sf", n:[3, 4, 0], kd:"rect" }], "4mild":[{ k:"sf", n:[5, 12, 0], kd:"semi" }], "4med":[{ k:"pz", d:[25, 30, 40] }, { k:"sf", n:[6, 8, 0], kd:"equi" }, { k:"pz", d:[20, 30, 35] }], "4spicy":[{ k:"an", n:[6, 8, 0], f:.8 }] };
  const SEEN = {};
  const atLev = (t, l, i) => { if(!FIRST[1][l]) l = "sweet"; const cp = z => JSON.parse(JSON.stringify(z)), key = t + l; if(i === 0){ SEEN[key] = 0; return Object.assign({ tab:t, l }, cp(FIRST[t][l])); } const N = NEXT[key] || [], n = SEEN[key] || 0; SEEN[key] = n + 1; return Object.assign({ tab:t, l }, n < N.length ? cp(N[n]) : GEN[t][l]()); };
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = q => q.k === "bx" || q.k === "nt" ? ["MA5-TRG-P-01", q.k === "bx" ? "Goes further: the longest rod in a box" : "Goes further: the shortest way over a box"] : ["MA4-PYT-C-01", ["Problems with Pythagoras’ theorem: how much shorter is it to cut across?", "Problems with Pythagoras’ theorem: find the right‑angled triangle", "Problems with Pythagoras’ theorem: make a right‑angled triangle", "Goes further than the dot points: shapes that aren’t squares"][q.tab - 1]];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  /* a sum never breaks across two lines */
  const KS = t => typeof t !== "string" ? t : NB(t).replace(/(\d(?:<\/span>)?) ([+\u2212]) (?=\d|<)/g, "$1\u00a0$2\u00a0").replace(/(<\/sup>) ([+\u2212]) (?=\w)/g, "$1\u00a0$2\u00a0");
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ if(!a.keep && !Object.getOwnPropertyDescriptor(a, "q").get) a.q = KS(a.q); a.opts.forEach(z => { z[1] = KS(z[1]); }); Object.keys(a.why || {}).forEach(k => { a.why[k] = KS(a.why[k]); }); } add1(id, t, tip, o); }; ({ wk:stWk, wb:stWb, wy:stWy, bs:stBs, st:stSt, sl:stSl, br:stBr, ap:stAp, gr:stGr, is:stIs, pl:stPl, rh:stRh, tt:stTt, hb:stHb, bx:stBx, nt:stNt, sf:stSf, no:stNo, pz:stPz, an:stAn, lu:stLu })[q.k](add, q, R, set); add("live", "Explore", ["Change the two sides. How much does cutting across save?", "Slide the foot of the ladder. What does the top do?", "Move the two places. How far apart are they?", "Change the triangle, or the shape on its sides."][q.tab - 1], liveD()); }
  const picOn = () => S.set.sqs, ltrOn = q => S.set.ltr || q.l === "med" || q.l === "spicy";
  const wT = (T, k) => { const W = boxW(ptsT(T)), w = W.x1 - W.x0, h = W.y1 - W.y0, e = Math.max(w, h) * (k == null ? .1 : k); return { x0:W.x0 - e, x1:W.x1 + e, y0:W.y0 - e, y1:W.y1 + e }; };
  const ara = (L, u) => L.map(v => v == null ? null : typeof v === "string" ? v : unA(v, u || "cm")), one1 = (i, v) => [0, 1, 2].map(j => j === i ? v : null), anW = w => `${/^[aeiou]/.test(w) ? "an" : "a"} ${w}`, js = (A, o) => Object.assign({ m:"js", A, jn:0, al:ara(A) }, o);
  /* areas and lengths in their colours, for the working and the questions */
  const AC = (i, v, u) => `<span class="${["cA", "cU", "cS"][i]} nw">${unA(v, u)}</span>`, AJ = (v, u) => `<span class="nw eqn">${unA(v, u)}</span>`, LJ = (v, u) => `<span class="nw eqn">${unL(v, u)}</span>`, NC = (i, v) => `<span class="${["cA", "cU", "cS"][i]} nw">${typeof v === "string" ? v : nS(v)}</span>`;
  /* something the class does with its hands: S.fd = { key, [step]: … } */
  const fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({ msg:"", mv:0 }, z || {})); };
  const TIP = t => `<div class="bTip">${t}</div>`;
  /* a question the class answers with its hands. "Show me" does it for them */
  function handAsk(id, ask, body, why, raw){ const A = { ms:1300, keep:true, ok:"done", opts:[["done", "Show me"]], why:{ done:raw ? why : Yes(why) } }; Object.defineProperty(A, "q", { get(){ return S.votes[id] != null ? ask : body(); }, set(){}, enumerable:true }); return A; }
  /* a guess that is only judged later, and what it turned out to be */
  const HELD = (q, L, ok) => ({ q, keep:true, hold:true, opts:L, ok, why:{} });
  const gJ = (ok, words) => { const v = S.votes.gs; return v == null ? "" : v === ok ? " Your guess was right." : ` You guessed: ${words[v]}.`; };
  /* a question in words only: a button brings the picture. It comes by itself once the sketch is chosen */
  const PICK = { st:"sk", wb:"sk" }, shown = () => true || picOn() || !(S.q.l === "med" && PICK[S.q.k]) || okd(PICK[S.q.k]), blank = { m:"no" }, picOr = f => () => shown() ? f() : blank;
  function askPic(s0, L, o){ const K = askD(s0, L, o), q0 = noOrph(KS(s0)), b = `<div class="ovBtns bBtn">${chip("shw", 1, "Show the picture")}</div>`; Object.defineProperty(K, "q", { get:() => q0 + (shown() ? "" : b), set(){}, enumerable:true }); return K; }

  /* ---------------- the scene, and the triangle in it ---------------- */
  /* how much room each scene needs, as places measured along the ground and straight up from the right angle */
  const RM = { park:(a, h) => [[0, 0], [a, h]], ladder:(a, h, M) => [[-.13 * M, 0], [a + .05 * M, 0], [0, h * 1.1]], slide:(a, h, M) => [[-.2 * M, 0], [a + .05 * M, 0], [0, h + .24 * M]], gate:(a, h, M) => [[-.05 * M, -.1 * h], [a + .05 * M, h * 1.14]], tv:(a, h, M) => [[-.02 * M, -.02 * M], [a + .02 * M, h + .02 * M]], board:(a, h, M) => [[-.02 * M, -.02 * M], [a + .02 * M, h + .02 * M]], pole:(a, h, M) => [[-.22 * M, 0], [a + .05 * M, 0], [0, h * 1.04]], kite:(a, h, M) => [[-.12 * M, 0], [a + .08 * M, 0], [0, h + .1 * M]], boat:(a, h, M) => [[-.16 * M, -.16 * M], [a + .16 * M, h + .16 * M]], road:(a, h, M) => [[-.12 * M, -.12 * M], [a + .1 * M, h + .1 * M]], tree:(a, h, M) => [[-.12 * M, 0], [a + .16 * M, 0], [0, h * 1.05]], door:(a, h, M) => [[-.03 * M, 0], [a + .03 * M, h + .04 * M]], posts:(a, h, M, dp) => [[-.05 * M, -dp.h], [a + .05 * M, h]], tent:(a, h) => [[-a, 0], [a, h]], net:(a, h) => [[0, 0], [a, h]], rhom:(a, h) => [[-a, -h], [a, h]], alt:(a, h, M, dp) => [[-dp.e, 0], [a, h]] };
  function scW(T, dec, dp){ if(dec === "grid"){ const [x0, x1, y0, y1] = dp.G; return { x0, x1, y0, y1 }; } const [K, X, Y] = ptsT(T), a = dist(K, X), h = dist(K, Y), dx = unit2(K, X), dy = unit2(K, Y); return boxW(RM[dec](a, h, Math.max(a, h), dp || {}).concat([[a, 0], [0, h]]).map(([x, y]) => [K[0] + dx[0] * x + dy[0] * y, K[1] + dx[1] * x + dy[1] * y])); }
  /* the scene by itself: sl on its edges, and no triangle yet */
  const scO = (T, dec, dp, o) => Object.assign({ m:"sc", dec, dp:dp || {}, T, W:scW(T, dec, dp), dc:1, sq:[0, 0, 0], tri:false, slk:true, lo:true, mg:2.2, lv:true, gw:true }, o);
  const triO = (T, dec, dp, o) => scO(T, dec, dp, Object.assign({ tri:true, ra:1, dc:.42 }, o));
  /* the triangle with its squares, the scene faint behind it */
  const sqO = (T, dec, dp, o) => scO(T, dec, dp, Object.assign({ tri:true, ra:1, sq:[1, 1, 1], dc:.16, W:winT([T]), mg:1.9, xl:null }, o));
  /* the words on the three sides: the one that is wanted is "?" until it is found */
  const slR = (R, on) => R.n.map((v, i) => i === R.m ? on ? lnS_(R.M, R.u, R.d) : "?" : unL(v, R.u));
  const alR = (R, on) => R.A.map((v, i) => i === R.m && !on ? "?" : unA(v, R.u));

  /* ---------------- the middle of every problem: which square is missing, and how long is its side? ---------------- */
  /* P(o) the picture · w what is wanted, as "the slide" · on what its square stands, as "on the slide" */
  const HL = t => H(String(t).replace(/[abcx]/g, m => it(m)).replace(/ ([+-]) /g, "\u00a0$1\u00a0"));   // a line of maths with its letters in italics
  const op2 = R => `${nS(R.A[R.i])} ${R.hy ? "+" : "-"} ${nS(R.A[R.j])}`, x2T = R => `x^2 = ${nS(R.n[R.i])}^2 ${R.hy ? "+" : "-"} ${nS(R.n[R.j])}^2`;
  function pyAdd(add, q, R, P, w, o){
    o = o || {}; const { A, n, u, hy, i, j, M } = R, S1 = n9(A[i] + A[j]), D = n9(Math.abs(A[i] - A[j])), lw = hy ? n9(n[i] + n[j]) : n9(n[i] - n[j]), cW = [BL, OR, PL][R.m], F0 = o2 => P(Object.assign({ al:alR(R), sl:slR(R), da:one1(R.m, 1) }, o2)), F1 = o2 => P(Object.assign({ al:alR(R, 1), sl:slR(R), da:null }, o2)), F2 = o2 => P(Object.assign({ al:alR(R, 1), sl:slR(R, 1), da:null }, o2)), sq = !R.ex, id = o.id || "", ask = o.pic ? askPic : askD;
    if(ltrOn(q)) add(id + "eq", "Write it down", "Which square is it, the biggest or one of the smaller two?", { dur:1000, st0:F0(), ask:ask(`Let ${/^the (height|distance|width)/.test(w) ? w : `the length of ${w}`} be ${it("x")}. Which line is right?`, [[HL(x2T(R)), Yes(hy ? `${it("x")} faces the right angle, so its square is the biggest: the other two joined.` : `${it("x")} is one of the shorter sides, so its square is the biggest one with the other taken away.`)], [HL(`x^2 = ${nS(n[i])}^2 ${hy ? "-" : "+"} ${nS(n[j])}^2`), hy ? "Taking away finds a shorter side. Which side is the hypotenuse here?" : `Joining finds the hypotenuse. Which side is the hypotenuse here?`], [HL(`x = ${nS(n[i])} ${hy ? "+" : "-"} ${nS(n[j])}`), "Those are lengths. The areas are what fit together."]]), w:[LINE(HL(x2T(R)), { gate:id + "eq" })] });
    else add(id + "ar", "The missing square", hy ? "It is the biggest one. What fills it?" : "It is one of the smaller two. What is left?", { dur:1000, st0:F0(), ask:ask(`How big is the ${cW()} square, the one on ${w}?`, [[`${H(`${op2(R)} =`)} ${AJ(M, u)}`, Yes(hy ? "the two smaller squares fill the biggest one." : "take the square you know away from the biggest one.")], [hy ? `${H(`${nS(Math.max(A[i], A[j]))} - ${nS(Math.min(A[i], A[j]))} =`)} ${AJ(D, u)}` : `${H(`${nS(A[i])} + ${nS(A[j])} =`)} ${AJ(S1, u)}`, hy ? "The missing square is the biggest one. Can it be smaller than one of the others?" : `The biggest square is ${AJ(A[2], u)}. Can this one be bigger than that?`], [`${H(`${nS(n[i])} ${hy ? "+" : "-"} ${nS(n[j])} =`)} ${AJ(lw, u)}`, `${nS(n[i])} and ${nS(n[j])} are lengths. Use the areas of their squares.`]]), stV:v => v === "a" ? F1() : F0(), fin:() => F1(), w:[LINE(`Missing square: ${H(`${op2(R)} = ${nS(M)}`)} ${u}²`, { gate:id + "ar" })] });
    /* two wrong answers that aren’t the right one in disguise */
    const nL = v => v >= 1000 || isInt(n9(v * 10)) ? nS(rd1(v)) : rd1(v).toFixed(1), hfT = nL(M / 2), ab = R.ex ? "" : "about ", WL = [[nS(M), "", `That is the number of square ${u === "m" ? "metres" : u === "km" ? "kilometres" : "centimetres"}. You want the side of the square.`], [hfT, ab, `Halving isn’t the same as finding the side. Try it: ${hfT} × ${hfT}.`], [nL(lw), "", `That is ${nS(n[i])} ${hy ? "+" : "−"} ${nS(n[j])}. The areas are what fit together, not the lengths.`], [nL(2 * R.v), ab, `Try it: ${nL(2 * R.v)} × ${nL(2 * R.v)}.`]].filter((z, k, Q9) => Math.abs(+z[0].replace(/[^\d.]/g, "") - R.v) > .06 && Q9.findIndex(y => y[0] === z[0]) === k).slice(0, 2);
    add(id + "ln", sq ? "How long is it, about?" : "How long is it?", sq ? "Between which two whole numbers is it?" : "How long is the side of that square?", { dur:1000, st0:ltrOn(q) ? F0() : F1(), ask:ask(`${ltrOn(q) ? `${HL(`x^2 = ${op2(R)}`)} ${H(`= ${nS(M)}`)}. ` : ""}So ${/^the (height|distance|width)/.test(w) ? "what" : "how long"} is ${w}?`, [[R.t, Yes(R.ex ? `${H(`${nS(R.V)} × ${nS(R.V)} = ${nS(M)}`)}.` : `${H(`√{${nS(M)}}`)} is ${cut3(R.v)}…, and that rounds to ${R.V.toFixed(R.d)}.`)], ...WL.map(z => [`${z[1]}${z[0]} ${u}`, z[2]])]), stV:v => v === "a" ? F2() : F1(), fin:() => F2(), w:[LINE(`${ltrOn(q) ? `${HL("x =")} ` : "Its side: "}${H(`√{${nS(M)}}${R.ex ? ` = ${nS(R.V)}` : ""}`)}${R.ex ? ` ${u}` : ""}`, { gate:id + "ln" }), R.ex ? null : LINE(keyRow(["sqrt", ...keysOf(nS(M)), "eq"], lcd(R.v)), { gate:id + "ln" }), R.ex ? null : LINE(`About ${R.V.toFixed(R.d)} ${u}, to ${R.d} decimal place${R.d > 1 ? "s" : ""}`, { gate:id + "ln" })].filter(Boolean) });
    return { F0, F1, F2 };
  }
  const cut3 = v => (Math.floor(v * 1e3 + 1e-9) / 1e3).toFixed(3);
  /* does it make sense? the third side always lies between the other two taken away and the other two together */
  function snAdd(add, R, P, w, tip){ const { n, hy, i, j, u } = R, b = Math.max(n[i], n[j]), s = Math.min(n[i], n[j]), sum = `${nS(n[i])} + ${nS(n[j])} <wbr>=\u00a0${unL(n9(b + s), u)}`, dif = `${nS(n[2])} − ${nS(n[j])} <wbr>=\u00a0${unL(n9(n[2] - n[j]), u)}`; add("sn", "Does it make sense?", tip || "Check it without a calculator.", { st0:P, ask:askD(`${w[0].toUpperCase() + w.slice(1)} is ${R.t}. How can you tell that this makes sense?`, hy ? [[`It is between ${unL(b, u)} and ${sum}`, Yes("it is the longest side, and it is shorter than going round the other two.")], [b === s ? `It is less than ${unL(b, u)}` : `It is between ${unL(s, u)} and ${unL(b, u)}`, "It is the hypotenuse, so it has to be the longest side of all."], [`It is more than ${sum}`, "That is the length of the other two, end to end. Going straight is shorter."]] : [[`It is between ${dif} and ${unL(n[2], u)}`, Yes("it is shorter than the hypotenuse, and long enough for the sides to reach.")], [`It is more than ${unL(n[2], u)}`, `${unL(n[2], u)} is the hypotenuse, the longest side of all.`], [`It is less than ${dif}`, `Then the two shorter sides, end to end, would be less than ${unL(n[2], u)}. Could they reach?`]]) }); }

  /* ---------------- 1: around or across? ---------------- */
  const nice = v => { const s = v >= 100 ? 10 : v >= 30 ? 5 : v >= 5 ? 1 : .5; return Math.max(s, n9(Math.round(v / s) * s)); };
  function guess3(v, q, u){ const k = hsh(qSig(q)) % 3, f = [[.45, 1, 1.6], [1, 1.7, 2.5], [.3, .62, 1]][k], L = f.map(x => nice(v * x)); if(new Set(L).size < 3){ const s = v >= 5 ? 2 : 1; L[0] = nice(Math.max(.5, v - s)); L[1] = nice(v); L[2] = nice(v + s); } const ok = "abc"[L.reduce((m, x, i) => Math.abs(x - v) < Math.abs(L[m] - v) ? i : m, 0)]; return { L:L.map((x, i) => ["abc"[i], `About ${unL(x, u)}`]), ok, words:Object.fromEntries(L.map((x, i) => ["abc"[i], `about ${unL(x, u)}`])) }; }
  const race = (R, S9, o) => S9(Object.assign({ sq:[0, 0, 0], al:null, dc:1, tri:true }, o));
  function stWk(add, q, R, set){
    const [who, oth] = PRS[q.w], dp = { c:PLC[q.p][1] }, u = "m", P0 = o => scO(R.T, "park", dp, Object.assign({ sl:slR(R) }, o)), PT = o => triO(R.T, "park", dp, Object.assign({ sl:slR(R) }, o)), P = o => sqO(R.T, "park", dp, o), [K, X, Y] = ptsT(R.T), pk = [["a", K], ["b", X], ["c", Y]], G3 = guess3(R.sx, q, u), c = R.V, RC = v => triO(R.T, "park", dp, { dc:1, sl:slR(R, 1), rn:v });
    add("gs", "Guess", "How much shorter is it to cut across?", { st0:P0(), ask:HELD("How much shorter is it to cut across than to walk round? Only look, and guess.", G3.L, G3.ok) });
    add("ra", "Find the triangle", "Two sides, and the way across.", { dur:800, st0:P0({ pk }), ask:askD(`The two sides and the way across make a triangle. Where is its right angle?`, [["At the corner of the rectangle", Yes("every corner of a rectangle is a right angle. So the way across is the hypotenuse.")], [`Where ${who} starts`, "The way across cuts that corner in two. Is what is left still a right angle?"], [`Where ${who} finishes`, "The way across cuts that corner in two. Is what is left still a right angle?"]], { board:true }), stV:v => v === "a" ? PT() : P0({ pk }), fin:() => PT(), w:[LINE("Right angle: the corner", { gate:"ra" })] });
    pyAdd(add, q, R, P, "the way across");
    add("sv", "Walk it", "Who gets there first?", { dur:900, st0:RC(0), tipNow:() => `It is ${unL(R.sv, u)} shorter to cut across.${gJ(G3.ok, G3.words)}`, ask:askD(`${who} cuts across, and ${oth} walks round. They start together, at the same speed. When ${who} gets there, how far does ${oth} still have to go?`, [[unL(R.sv, u), Yes(`${nS(R.rn)} − ${R.ex ? nS(c) : c.toFixed(1)} = ${nS(R.sv)}.${R.ex ? "" : " It is about that."}`)], [`${R.ex ? unL(c, u) : `${c.toFixed(1)} m`}`, `${oth} has already walked as far as ${who} has.`], ["Nothing: they arrive together", `${oth} walks ${nS(q.a)} + ${nS(q.b)} = ${unL(R.rn, u)} altogether.`]], { ms:3200 }), stV:v => v === "a" ? RC(R.v) : RC(0), fin:() => RC(R.v), w:[LINE(`Round: ${H(`${nS(q.a)} + ${nS(q.b)} = ${nS(R.rn)}`)} m`, { gate:"sv" }), LINE(`${R.ex ? "" : "About "}${unL(R.sv, u)} shorter`, { gate:"sv", ans:true })] });
    if(set.oth) snAdd(add, R, () => PT({ dc:.42, sl:slR(R, 1) }), "the way across");
    if(set.what){
      if(q.l === "sweet") add("al", "Always?", "Think about any rectangle.", { st0:PT({ sl:slR(R, 1) }), ask:askD("Is it shorter to cut straight across every rectangle?", [["Yes, every rectangle", Yes("any two sides of a triangle are longer together than the third side.")], ["Not a long, thin one", "Try 100 m by 1 m. Is the way across more than 101 m?"], ["Not a square one", `Try ${unL(q.b, u)} by ${unL(q.b, u)}. Is the way across more than ${unL(n9(2 * q.b), u)}?`]]) });
      else { const t = R.sx / 1.4, tr = Math.round(t); add("tm", "How much time?", "How many lots of 1.4 m is it?", { st0:RC(R.v), ask:askD(`${who} walks about 1.4 m every second. About how much time does cutting across save?`, [[`About ${tr} seconds`, Yes(`${nS(R.sv)} ÷ 1.4 is about ${tr}.`)], [`About ${Math.round(R.v / 1.4)} seconds`, "That is the time to walk all the way across."], [`About ${Math.round(R.sv * 1.4) === tr ? tr + 6 : Math.round(R.sv * 1.4)} seconds`, "That is 1.4 lots of the distance. In 1 second you go more than 1 m."]]) }); }
    }
  }
  /* which sketch? three small pictures, each with its words in different places */
  const skL = (R, wd) => { const f = wd || (i => i === R.m ? "?" : unL(R.n[i], R.u)); return [f(0), f(1), f(2)]; };
  function askSk(R, w, L0){
    const L = L0 || skL(R), k = R.s[0] / R.s[1], a = clamp(k, .85, 2), P3 = R.m === 2 ? [[0, 1, 2], [0, 2, 1], [2, 1, 0]] : R.m === 1 ? [[0, 1, 2], [0, 2, 1], [2, 1, 0]] : [[0, 1, 2], [0, 2, 1], [2, 1, 0]], big = L[2], WY = R.m === 2 ? [`Here ${L[1]} is the longest side. Is it?`, `Here ${L[0]} is the longest side. Is it?`] : [`Here ${big} is one of the shorter sides. Is it?`, `Here ${big} is one of the shorter sides. Is it?`];
    return askPic("Draw it on paper first. Which of these fits the story?", P3.map((o, i) => [`<span class="skw">Sketch</span>`, i ? WY[i - 1] : Yes("the right angle is between the two shorter sides, and each length is in its place."), skT(a, 1, o.map(j => L[j]))]));
  }
  function stWb(add, q, R, set){
    const [who, oth] = PRS[q.w], u = "m", dp = {}, P0 = picOr(() => scO(R.T, "park", dp, { sl:slR(R) })), PT = o => triO(R.T, "park", dp, Object.assign({ sl:slR(R) }, o)), P = o => sqO(R.T, "park", dp, o), c = q.c, RC = v => triO(R.T, "park", dp, { dc:1, sl:slR(R, 1), rn:v }), VT = R.ex ? nS(R.V) : R.V.toFixed(1);
    add("sk", "Draw it", "Where do the two lengths go?", { dur:800, st0:P0, ask:askSk(R, "the other side"), stV:v => v === "a" ? PT() : P0(), fin:() => PT() });
    pyAdd(add, q, R, P, "the other side");
    add("rd", "All the way round", "Two sides, end to end.", { st0:PT({ dc:1, sl:slR(R, 1) }), ask:askD("So how far is it round the two sides?", [[`${R.ex ? "" : "About "}${unL(R.rnV, u)}`, Yes(`${nS(q.a)} + ${VT} = ${nS(R.rnV)}.`)], [`${R.ex ? "" : "About "}${unL(n9(q.c + q.a), u)}`, "That adds the way across. It isn’t part of walking round."], [`${R.ex ? "" : "About "}${unL(n9(2 * R.rnV), u)}`, "That is all four sides. Going round takes only two."]]), w:[LINE(`Round: ${H(`${nS(q.a)} + ${VT} = ${nS(R.rnV)}`)} m`, { gate:"rd" })] });
    add("sv", "Walk it", "Who gets there first?", { dur:900, st0:RC(0), ask:askD(`${who} cuts across, and ${oth} walks round, at the same speed. When ${who} gets there, how far does ${oth} still have to go?`, [[`${R.ex ? "" : "About "}${unL(R.sv, u)}`, Yes(`${nS(R.rnV)} − ${nS(c)} = ${nS(R.sv)}.`)], [unL(c, u), `${oth} has already walked as far as ${who} has.`], [`${R.ex ? "" : "About "}${unL(n9(c - q.a), u)}`, `That is ${nS(c)} − ${nS(q.a)}. How far does ${oth} walk altogether?`]], { ms:3200 }), stV:v => v === "a" ? RC(q.c) : RC(0), fin:() => RC(q.c), w:[LINE(`${R.ex ? "" : "About "}${unL(R.sv, u)} longer to walk round`, { gate:"sv", ans:true })] });
    if(set.oth) snAdd(add, R, () => PT({ sl:slR(R, 1) }), "the other side");
  }
  function stWy(add, q, R, set){
    const { a, b } = q, W = frW(a, b), L = ["a", "b"], F = o => Object.assign({ m:"fr", a, b, W, at:[0, 0, 0, 0], sl:L, al:[null, null, null], ra:1 }, o), P0 = scO(R.T, "park", {}, { sl:["a", "b", "c"], dc:1 });
    add("gs", "Guess", "For which rectangles is it true?", { st0:P0, ask:HELD(`A rectangle has sides ${it("a")} and ${it("b")}, and it is ${it("c")} straight across. When is it shorter to cut across?`, [["a", "For every rectangle"], ["b", "Only when it is long and thin"], ["c", "Only when it is nearly a square"]], "a") });
    add("fr", "Put a square on each walk", `The walk round is ${it("a")} + ${it("b")}. Make a square that wide.`, { dur:900, st0:F(), ask:askD(`This frame is a square, ${it("a")} + ${it("b")} wide. Four copies of the triangle fit in its corners. What is the square in the middle?`, [[`The square on the way across, ${HL("c^2")}`, Yes(`each of its sides is a hypotenuse, ${it("c")}.`)], [`The square on the walk round, ${HL("(a + b)^2")}`, "That is the whole frame."], [`The rectangle, ${it("a")} × ${it("b")}`, "It has four equal sides. Which side of the triangle is each one?"]]), stV:v => F(v === "a" ? { al:["c²", null, null] } : {}), fin:() => F({ al:["c²", null, null] }), w:[LINE(`Frame: ${HL("(a + b)^2")}`), LINE(`Middle: ${HL("c^2")}`, { gate:"fr" })] });
    add("so", "Which is wider?", "Compare the two squares.", { st0:F({ al:["c²", null, null] }), tipNow:() => `The frame is always bigger, by four triangles.${gJ("a", { a:"for every rectangle", b:"only when it is long and thin", c:"only when it is nearly a square" })}`, ask:askD("The frame is the middle square and four triangles. What does that say about the two walks?", [[`${it("a")} + ${it("b")} is always more than ${it("c")}`, Yes("the bigger square has the longer side, and there are always four triangles left over.")], [`${it("a")} + ${it("b")} is sometimes less than ${it("c")}`, "Then the frame would be smaller than the square inside it."], [`${it("a")} + ${it("b")} is the same as ${it("c")}`, "Then the two squares would be the same size. What about the triangles?"]]), w:[LINE(`${HL("a + b > c")}, always`, { gate:"so", ans:true })] });
    add("by", "How much bigger is the frame?", "Put the four triangles together.", { dur:1400, st0:F({ al:["c²", null, null] }), ask:askD(`Each triangle has an area of ${HL("½ab")}. How much bigger is the frame than the middle square?`, [[HL("2ab"), Yes(`four halves make two whole rectangles, and the rest is ${HL("a^2 + b^2")}.`)], [HL("ab"), "Two triangles make one rectangle. How many triangles are there?"], [HL("4ab"), "Each triangle is only half of a rectangle."]]), stV:v => v === "a" ? F({ at:[1, 1, 1, 1], al:[null, "a²", "b²"] }) : F({ al:["c²", null, null] }), fin:() => F({ at:[1, 1, 1, 1], al:[null, "a²", "b²"] }), w:[LINE(`${HL("(a + b)^2 = c^2 + 2ab")}`, { gate:"by" })] });
    if(set.what) add("zr", "When does it hardly matter?", "Which rectangle has tiny triangles?", { st0:F({ al:["c²", null, null] }), ask:askD("Which rectangle saves you almost nothing?", [["A very long, thin one", Yes(`when ${it("b")} is tiny, the four triangles are tiny too.`)], ["A square one", "Then the triangles are as big as they can be."], ["A very big one", "Make every side twice as long. What happens to the saving?"]]) });
  }
  function stBs(add, q, R){
    const N = q.N, B = (on, hi) => ({ m:"bc", N, on, hi }), s5 = R.at(5), s3 = R.at(3), s1 = R.at(1), f = v => rd1(v).toFixed(1), m = v => `${f(v)} m`, W3 = { a:"a square", b:"a long, thin one", c:"none of them, they all save the same" };
    add("gs", "Guess", `Every one is ${unL(N, "m")} round two sides.`, { st0:B([]), ask:HELD(`Each rectangle is ${unL(N, "m")} round two sides. Which one saves the most when you cut across?`, [["a", "The square one"], ["b", "A long, thin one"], ["c", "They all save the same"]], "a") });
    const one = (id, t, tip, Z, from, to) => { const kk = H(`${nS(Z.a)}^2 + ${nS(Z.b)}^2 = ${nS(Z.A)}`); add(id, t, tip, { dur:800, st0:B(from), ask:askD(`${unL(Z.a, "m")} by ${unL(Z.b, "m")}: ${kk}. About how much does cutting across save?`, [[m(Z.s), Yes(`it is about ${m(Z.c)} across, and ${N} − ${f(Z.c)} = ${f(N - rd1(Z.c))}.`)], [m(Z.c), "That is the way across. How much shorter is it than the walk round?"], ["Nothing", `The way across is the side of a ${nS(Z.A)} m² square. Is that ${unL(N, "m")}?`]]), stV:v => B(v === "a" ? to : from, v === "a" ? Z.i : null), fin:() => B(to, Z.i), w:[LINE(`${nS(Z.a)} by ${nS(Z.b)}: saves ${m(Z.s)}`, { gate:id }), LINE(keyRow(["sqrt", ...keysOf(nS(Z.A)), "eq"], lcd(Z.c)), { gate:id })] }); };
    one("t5", "A square", `Both sides are ${unL(N / 2, "m")}.`, s5, [], [5]); one("t3", "Not a square", "Is it more, or less?", s3, [5], [3, 5, 7]); one("t1", "Long and thin", "What do you expect?", s1, [3, 5, 7], [1, 3, 5, 7, 9]);
    add("so", "So which saves the most?", "Look at the whole pattern.", { dur:900, st0:B([1, 3, 5, 7, 9]), tipNow:() => `The square saves the most.${gJ("a", W3)}`, ask:askD("Which rectangle saves the most?", [["The square", Yes("the closer it is to a square, the more it saves.")], ["The long, thin one", `It saves only ${m(s1.s)}. The way across is nearly as long as its long side.`], ["They all save the same", `Compare ${m(s1.s)} with ${m(s5.s)}.`]]), stV:v => B(v === "a" ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 3, 5, 7, 9], v === "a" ? 5 : null), fin:() => B([1, 2, 3, 4, 5, 6, 7, 8, 9], 5), w:[LINE("The square saves the most", { gate:"so", ans:true })] });
    add("pc", "How much, at the very most?", "Think of it as a part of the walk.", { st0:B([1, 2, 3, 4, 5, 6, 7, 8, 9], 5), ask:askD(`The square saves about ${m(s5.s)} of ${unL(N, "m")}. What would a square ten times as big save?`, [["The same part of the walk: about 29%", Yes("every length is ten times as big, so the saving is too. 29% is the most you can ever save.")], ["A bigger part of the walk", "The walk is ten times as long as well."], ["A smaller part of the walk", "Every length is ten times as big. What happens to the saving?"]]) });
  }

  /* ---------------- 2: find the triangle ---------------- */
  const CNR = { slide:["At the foot of the ladder", "At the end of the slide", "At the top of the slide"], board:["Where two edges of the board meet", "Where the ribbon starts", "Where the ribbon ends"], tv:["Where the bottom of the screen meets its side", "At the other end of the bottom", "At the top of the side"], gate:["Where the bottom of the gate meets its side", "At the other end of the bottom", "At the top of the side"], pole:["At the foot of the pole", "At the peg", "At the top of the pole"], kite:["On the ground, under the kite", "At the peg", "At the kite"], boat:["Where the boat turns", "Where the boat starts", "Where the boat stops"], ladder:["At the foot of the wall", "At the foot of the ladder", "At the top of the ladder"], door:["Where the side of the doorway meets the floor", "At the other side of the floor", "At the top of the side"] };
  const OUT = "Hold the corner of a page there. Is it that wide?";
  function stSt(add, q, R, set){
    const Z = R.Z, med = q.l === "med", dp = Z.dec === "boat" ? { N:1 } : {}, [n0, n1, n2] = Z.nm, w = Z.nm[R.m], P0f = o => scO(R.T, Z.dec, dp, Object.assign({ sl:slR(R) }, o)), P0 = o => med ? picOr(() => P0f(o))() : P0f(o), PT = o => triO(R.T, Z.dec, dp, Object.assign({ sl:slR(R) }, o)), P = o => sqO(R.T, Z.dec, dp, o), [K, X, Y] = ptsT(R.T), pk = [["a", K], ["b", X], ["c", Y]], cn = CNR[Z.dec], ans = `${Z.a} ${R.t}${Z.e || ""}`;
    if(Z.pre) add("pr", Z.pre[0], Z.pre[1], { st0:() => P0(), ask:askPic(Z.pre[2], Z.pre.slice(3)) });
    if(med) add("sk", "Draw it", "Which side faces the right angle?", { dur:800, st0:() => P0(), ask:askSk(R, w), stV:v => v === "a" ? PT() : P0(), fin:() => PT() });
    else {
      add("ra", "Find the triangle", "Look for a right angle.", { dur:800, st0:P0({ pk }), ask:askD("There is a right‑angled triangle in this story. Where is its right angle?", [[cn[0], Yes(`${Z.ra[0].toLowerCase() + Z.ra.slice(1)}.`)], [cn[1], OUT], [cn[2], OUT]], { board:true }), stV:v => v === "a" ? PT() : P0({ pk }), fin:() => PT(), w:[LINE(`Right angle: ${cn[0][0].toLowerCase() + cn[0].slice(1)}`, { gate:"ra" })] });
      add("hy", "Which side is the hypotenuse?", "It faces the right angle.", { st0:PT(), ask:askD("Which side of the triangle is the hypotenuse?", [[n2[0].toUpperCase() + n2.slice(1), Yes(R.m === 2 ? "it faces the right angle, so its square is the biggest one. That is the one you want." : "it faces the right angle, so its square is the biggest one. You know that one.")], [n0[0].toUpperCase() + n0.slice(1), "It is one of the two sides that make the right angle."], [n1[0].toUpperCase() + n1.slice(1), "It is one of the two sides that make the right angle."]]), stV:v => PT(v === "a" ? { hi:[0, 0, 1] } : {}), fin:() => PT({ hi:[0, 0, 1] }), w:[LINE(`Hypotenuse: ${PL(n2)}`, { gate:"hy" })] });
    }
    pyAdd(add, q, R, P, w);
    if(Z.dc) add("dc", "Answer the question", "Go back to the story.", { dur:800, st0:PT({ dc:1, sl:slR(R, 1) }), ask:askD(Z.dc[0], Z.dc.slice(1)), w:[LINE(Z.li, { gate:"dc", ans:true })] });
    else add("an", "Answer the question", "Go back to the story.", { dur:800, st0:PT({ dc:1, sl:slR(R, 1) }), tip:`${ans}.`, w:[LINE(`${ans}`, { ans:true })] });
    if(set.oth) snAdd(add, R, () => PT({ sl:slR(R, 1) }), w);
    if(set.what && Z.x) add("wx", "What if…?", "No calculator for this one.", { st0:PT({ dc:1, sl:slR(R, 1) }), ask:askD(Z.x[0], Z.x.slice(1)) });
  }
  /* a ladder that slides */
  function stSl(add, q, R, set){
    const { R1, R2, dn, out, c } = R, u = "m", TT = (f, h) => ({ a:f, b:h, g:90, r:0 }), W = scW(TT(q.g, R1.v), "ladder"), hOf_ = f => Math.sqrt(c * c - f * f), L = (f, h, o) => triO(TT(f, h), "ladder", o && o.dp || {}, Object.assign({ W, dc:1 }, o)), gh = { gh:[q.f, R1.v] }, L1 = o => L(q.f, R1.v, Object.assign({ sl:[unL(q.f, u), "?", unL(c, u)] }, o)), L2 = (o, on) => L(q.g, R2.v, Object.assign({ dp:gh, sl:[unL(q.g, u), on ? unL(R2.V, u) : "?", unL(c, u)] }, o)), fd = () => fdOf("mv", { f:q.f }), mvS = () => { const f = fd().f; return L(f, hOf_(f), { dp:gh, sl:[null, "?", unL(c, u)], xl:[{ k:"f", p:[f / 2, 0], h:unL(rd1(f), u), n:[0, -1], c:0 }], hs:["x"] }); }, W3 = { a:`less than ${unL(out, u)}`, b:`exactly ${unL(out, u)}`, c:`more than ${unL(out, u)}` }, ok = dn < out - 1e-9 ? "a" : dn > out + 1e-9 ? "c" : "b";
    const eqn = Z => H(`${nS(c)}^2 - ${nS(Z.n[0])}^2 = ${nS(Z.M)}`), up = (id, t, tip, Z, st0, st1, ln) => add(id, t, tip, { dur:900, st0, ask:askD(`${H(`${nS(c)}^2 - ${nS(Z.n[0])}^2 =`)} ${H(nS(Z.M))}. So how far up the wall does it reach?`, [[unL(Z.V, u), Yes(`${H(`√{${nS(Z.M)}} = ${nS(Z.V)}`)}.`)], [unL(Z.M, u), "That is an area, in square metres. How long is its side?"], [unL(n9(c - Z.n[0]), u), `That is ${nS(c)} − ${nS(Z.n[0])}. Take the areas away, not the lengths.`]]), stV:v => v === "a" ? st1 : st0, fin:() => st1, w:[LINE(`${ln}: ${eqn(Z)}`), LINE(`It reaches ${unL(Z.V, u)}`, { gate:id })] });
    add("gs", "Guess", "Does the top move as far as the foot?", { st0:L1(), ask:HELD(`The foot of the ladder slides out another ${unL(out, u)}. How far does the top slide down?`, [["a", `Less than ${unL(out, u)}`], ["b", `Exactly ${unL(out, u)}`], ["c", `More than ${unL(out, u)}`]], ok) });
    up("t1", "Before it slides", "The ladder is the hypotenuse.", R1, L1(), L1({ sl:[unL(q.f, u), unL(R1.V, u), unL(c, u)] }), "Before");
    add("mv", "Slide it", "The ladder keeps its length.", { hands:true, dur:800, sl:{ id:"mv", k:"lf" }, st0:mvS, ask:handAsk("mv", `Slide the foot out to ${unL(q.g, u)}.`, () => `<b>Drag the foot of the ladder out to ${unL(q.g, u)}.</b> The dashed line is where it was.${TIP(`Now: ${unL(rd1(fd().f), u)} from the wall`)}`, `its foot is ${nS(q.f)} + ${nS(out)} = ${unL(q.g, u)} from the wall now, and the ladder is still ${unL(c, u)} long.`), stV:() => L2(), fin:() => L2() });
    up("t2", "After it slides", "The same ladder, and a new triangle.", R2, L2(), L2({}, 1), "After");
    add("df", "So how far did the top move?", "Compare before with after.", { st0:L2({}, 1), tipNow:() => `The top slid down ${unL(dn, u)}.${gJ(ok, W3)}`, ask:askD(`The foot moved ${unL(out, u)}. How far did the top move?`, [[`${unL(dn, u)}`, Yes(`${nS(R1.V)} − ${nS(R2.V)} = ${nS(dn)}.`)], dn === out ? [unL(n9(dn + .5), u), `${nS(R1.V)} − ${nS(R2.V)}.`] : [unL(out, u), "That is how far the foot moved."], [unL(R2.V, u), "That is how high it reaches now."]]), w:[LINE(`Top: ${nS(R1.V)} − ${nS(R2.V)} = ${unL(dn, u)} down`, { gate:"df", ans:true })] });
    if(set.what) add("wx", "And if it keeps sliding?", "Try it in Explore as well.", { st0:L2({}, 1), ask:askD("The foot keeps sliding out, a little at a time. What does the top do?", [["It drops more and more each time", Yes("near the ground, a small slide of the foot makes a big drop at the top. That is why a ladder’s foot must not slip.")], ["It drops the same amount each time", "Try it: slide the foot out 1 m at a time, and work out the height each time."], ["It drops less and less each time", "Think of the ladder nearly flat on the ground. How much does the foot move in the last metre of the drop?"]]) });
  }
  /* a tree that snapped */
  function stBr(add, q, R, set){
    const u = "m", P0 = o => scO(R.T, "tree", {}, Object.assign({ sl:slR(R) }, o)), PT = o => triO(R.T, "tree", {}, Object.assign({ sl:slR(R) }, o)), P = o => sqO(R.T, "tree", {}, o), [K, X, Y] = ptsT(R.T), pk = [["a", K], ["b", X], ["c", Y]];
    add("ra", "Find the triangle", "The tree grew straight up.", { dur:800, st0:P0({ pk }), ask:askD("Where is the right angle?", [["At the foot of the tree", Yes("the tree grew straight up from level ground.")], ["Where the tip landed", OUT], ["Where the tree snapped", OUT]], { board:true }), stV:v => v === "a" ? PT() : P0({ pk }), fin:() => PT() });
    pyAdd(add, q, R, P, "the part that fell");
    add("to", "So how tall was the tree?", "What was the tree made of?", { dur:800, st0:PT({ dc:1, sl:slR(R, 1) }), ask:askD("How tall was the tree before it snapped?", [[unL(R.tot, u), Yes(`${nS(q.b)} m is still standing, and ${nS(R.V)} m fell: ${nS(q.b)} + ${nS(R.V)} = ${nS(R.tot)}.`)], [unL(R.V, u), "That is only the part that fell. What about the part still standing?"], [unL(n9(q.a + q.b), u), "The ground isn’t part of the tree."]]), w:[LINE(`${nS(q.b)} + ${nS(R.V)} = ${unL(R.tot, u)} tall`, { gate:"to", ans:true })] });
    if(set.what) add("wx", "Now backwards", "Try each answer. Which one works?", { st0:PT({ dc:1, sl:null }), ask:askD("Another tree was 18 m tall. It snapped, and its tip landed 12 m from its foot. How high up did it snap?", [["5 m", Yes(`13 m fell, and ${H("5^2 + 12^2 = 13^2")}.`)], ["6 m", `Then 12 m fell. Is ${H("6^2 + 12^2")} equal to ${H("12^2")}?`], ["9 m", `Then 9 m fell. Could it reach the ground 12 m away?`]]) });
  }
  /* two riders */
  function stAp(add, q, R, set){
    const u = "km", [who, oth] = PRS[q.w || 0], hT = q.t === .5 ? "half an hour" : `${nS(q.t)} hours`, P0 = o => scO(R.T, "road", {}, Object.assign({ sl:["?", "?", "?"] }, o)), PT = o => triO(R.T, "road", {}, Object.assign({ sl:slR(R), dc:.6 }, o)), P = o => sqO(R.T, "road", {}, o), [a, b] = R.n;
    add("d1", "How far does each one go?", `${hT[0].toUpperCase() + hT.slice(1)}.`, { dur:800, st0:P0(), ask:askD(`${who} rides east at ${nS(q.v[0])} km/h, and ${oth} rides north at ${nS(q.v[1])} km/h. How far has each one gone after ${hT}?`, [[`${unL(a, u)} and ${unL(b, u)}`, Yes(`${nS(q.v[0])} × ${nS(q.t)} = ${nS(a)}, and ${nS(q.v[1])} × ${nS(q.t)} = ${nS(b)}.`)], [`${unL(q.v[0], u)} and ${unL(q.v[1], u)}`, "That is how far they go in 1 hour."], [`${unL(n9(q.v[0] + q.t), u)} and ${unL(n9(q.v[1] + q.t), u)}`, "Multiply the speed by the time."]]), stV:v => v === "a" ? PT() : P0(), fin:() => PT(), w:[LINE(`East ${unL(a, u)}, north ${unL(b, u)}`, { gate:"d1" })] });
    pyAdd(add, q, R, P, "the distance between them");
    add("on", "After 1 hour?", "Every side changes in the same way.", { st0:PT({ dc:1, sl:slR(R, 1) }), ask:askD(q.t < 1 ? "They keep riding. How far apart will they be after 1 hour?" : "How far apart were they after only 1 hour?", [[unL(R.one, u), Yes(`${H(`${nS(q.v[0])}^2 + ${nS(q.v[1])}^2 = ${nS(n9(sq2(q.v[0]) + sq2(q.v[1])))}`)}, and that is ${H(`${nS(R.one)}^2`)}.`)], [unL(n9(q.v[0] + q.v[1]), u), "That is the way round by the crossroads. How far is it in a straight line?"], [unL(n9(q.v[0] - q.v[1]), u), "They aren’t riding in the same direction."]]), w:[LINE(`After 1 hour: ${unL(R.one, u)}`, { gate:"on", ans:true })] });
    if(set.what) add("wx", "How fast does the gap grow?", `${nS(R.one)} km after 1 hour. What about after 2, and 3?`, { st0:PT({ dc:1, sl:slR(R, 1) }), ask:askD("How fast are they getting further apart?", [[`${nS(R.one)} km every hour, all the time`, Yes("twice the time makes every side twice as long, so the gap grows steadily.")], ["Faster and faster", `After 2 hours it is ${unL(n9(2 * R.one), u)}. How much did it grow in the second hour?`], ["Slower and slower", `After 2 hours it is ${unL(n9(2 * R.one), u)}. How much did it grow in the second hour?`]]) });
  }

  /* ---------------- 3: make a triangle ---------------- */
  function stGr(add, q, R, set){
    const u = "km", { K, K2, lo, hi, a, b } = R, G9 = [0, 14, 0, 9], pt = p => `(${p[0]}, ${p[1]})`, dpA = o => Object.assign({ G:G9, A:q.P, B:q.Q, na:"A", nb:"B" }, o), base = { mg:1.5, W:{ x0:-.4, x1:14.4, y0:-1.2, y1:10.2 }, lo:true }, dpN = o => { const d = dpA(o); return lo === q.P ? d : Object.assign(d, { A:q.Q, B:q.P, na:"B", nb:"A" }); }, P0 = o => scO(R.T, "grid", dpN(), Object.assign({}, base, { sl:null }, o)), PT = (sl, o) => triO(R.T, "grid", dpN(), Object.assign({}, base, { dc:1, sl }, o)), P = o => sqO(R.T, "grid", dpN({ na:null, nb:null }), Object.assign({ dc:.35 }, o)), bad = [Math.round((lo[0] + hi[0]) / 2), lo[1]];
    const PK = { pk:[["a", K], ["b", bad], ["c", [K[0], hi[1] + (hi[1] < 9 ? 1 : -1)]]] };
    add("cr", "Make a right angle", "Go straight across, and then straight up.", { dur:900, st0:P0(PK), ask:askD("There is no triangle yet. Which place makes a right‑angled triangle with A and B?", [[pt(K), Yes("it is level with one place, and straight below the other.")], [pt(bad), "Join it to A and to B. Do the two lines make a right angle?"], [pt([K[0], hi[1] + (hi[1] < 9 ? 1 : -1)]), "It is straight above or below one of them. Is it level with the other one?"]], { board:true }), stV:v => v === "a" ? PT(null) : P0(PK), fin:() => PT(null), w:[LINE(`Corner at ${pt(K)}`, { gate:"cr" })] });
    add("sd", "How long are the two sides?", "Count the spaces, not the points.", { dur:700, st0:PT(null), ask:askD("One square is 1 km. How far is it across, and how far up?", [[`${unL(a, u)} across and ${unL(b, u)} up`, Yes(`${Math.max(lo[0], hi[0])} − ${Math.min(lo[0], hi[0])} = ${a}, and ${hi[1]} − ${lo[1]} = ${b}.`)], [`${unL(a + 1, u)} across and ${unL(b + 1, u)} up`, "That counts the points. How many spaces are there between them?"], hi[0] - a === hi[1] - b && [0, 1].includes(hi[0] - a) ? [`${unL(b, u)} across and ${unL(a, u)} up`, "Which way is across, and which way is up?"] : [`${unL(hi[0], u)} across and ${unL(hi[1], u)} up`, `That is how far ${R.lb[1]} is from the corner of the map, not from ${R.lb[0]}.`]]), stV:v => PT(v === "a" ? slR(R) : null), fin:() => PT(slR(R)), w:[LINE(`Across ${unL(a, u)}, up ${unL(b, u)}`, { gate:"sd" })] });
    pyAdd(add, q, R, P, "the straight way from A to B");
    add("an", "Answer the question", "Go back to the map.", { dur:800, st0:PT(slR(R, 1)), tip:`From A to B is ${R.t} in a straight line.`, w:[LINE(`From A to B: ${R.t}`, { ans:true })] });
    if(set.what) add("wx", "Another corner?", "There is one more place that would do.", { dur:800, st0:PT(slR(R, 1)), ask:askD(`What if the corner were at ${pt(K2)} instead?`, [["The same distance, from the same size triangle", Yes("the two triangles are the two halves of one rectangle.")], ["A longer distance", "Which two lengths would that triangle have?"], ["It wouldn’t be a right angle", `Is ${pt(K2)} level with one place, and straight above the other?`]]) });
    if(set.oth) snAdd(add, R, () => PT(slR(R, 1)), "the straight way");
  }
  /* two equal sides: cut it down the middle */
  function stIs(add, q, R, set){
    const u = R.u, dp = { f:q.z ? "#fef3c7" : "#fff1f2" }, a = R.n[0], what = q.z ? "the height of the roof" : "the height of the triangle", wL = [{ k:"b", p:[0, 0], h:unL(q.w, u), n:[0, -1] }], T = R.T, both = [{ k:"l", p:[-a / 2, R.v / 2], h:unL(q.s, u), n:[-.75, .3] }, { k:"r", p:[a / 2, R.v / 2], h:unL(q.s, u), n:[.75, .3] }], P0 = o => scO(T, "tent", dp, Object.assign({ sl:[null, null, null], xl:both.concat(wL) }, o)), PT = (sl, o) => triO(T, "tent", dp, Object.assign({ dc:.8, sl }, o)), P = o => sqO(T, "tent", dp, o);
    add("ct", "Make a right angle", "Where can you cut it?", { dur:900, st0:Object.assign(P0(), { dp:Object.assign({}, dp, { nc:1 }) }), ask:askD(`This triangle has two sides of ${unL(q.s, u)}, and no right angle. How can you make one?`, [["Cut it from the top straight down to the bottom", Yes("the two halves match, so the cut meets the bottom at a right angle, right in the middle.")], ["Cut it from one bottom corner to the middle of the other side", "Is there a right angle anywhere on that cut?"], ["You can’t, so you can’t use Pythagoras’ theorem", "Fold it so that the two equal sides match. What does the fold make at the bottom?"]]), stV:v => v === "a" ? PT(["?", "?", unL(q.s, u)]) : Object.assign(P0(), { dp:Object.assign({}, dp, { nc:1 }) }), fin:() => PT(["?", "?", unL(q.s, u)]), w:[LINE("Cut it in half, straight down", { gate:"ct" })] });
    add("hf", "The bottom of one half", `The whole bottom is ${unL(q.w, u)}.`, { st0:PT(["?", "?", unL(q.s, u)]), ask:askD("How long is the bottom of each half?", [[unL(a, u), Yes(`half of ${nS(q.w)}.`)], [unL(q.w, u), "That is the whole bottom. The cut goes through the middle of it."], [unL(n9(q.w * 2), u), "Each half is smaller than the whole."]]), stV:v => PT(v === "a" ? slR(R) : ["?", "?", unL(q.s, u)]), fin:() => PT(slR(R)), w:[LINE(`Half the bottom: ${unL(a, u)}`, { gate:"hf" })] });
    pyAdd(add, q, R, P, what);
    add("an", "Answer the question", "Go back to the whole shape.", { dur:800, st0:PT(slR(R, 1)), tip:`${what[0].toUpperCase() + what.slice(1)} is ${R.t}.`, w:[LINE(`Height: ${R.t}`, { ans:true })] });
    if(set.what) add("wx", q.z ? "How much wall is it?" : "Its area", "Now you know its height.", { st0:PT(slR(R, 1)), ask:askD(q.z ? "The end of the roof is this triangle. What is its area?" : "What is the area of the whole triangle?", [[`${R.ex ? "" : "About "}${unA(R.ex ? R.ar : rd1(R.ar), u)}`, Yes(R.ex ? `half of ${nS(q.w)} × ${nS(R.V)}.` : `half of ${nS(q.w)} × ${cut3(R.v)}… Use the whole calculator answer, not ${R.V.toFixed(1)}.`)], [`${R.ex ? "" : "About "}${unA(R.ex ? n9(R.ar * 2) : rd1(R.ar * 2), u)}`, "That is the rectangle around it. A triangle is half of that."], [unA(n9(q.w * q.s / 2), u), "That uses the sloping side. The height goes straight up."]]), w:[LINE(`Area: ${R.ex ? "" : "about "}${unA(R.ex ? R.ar : rd1(R.ar), u)}`, { gate:"wx" })] });
    if(set.oth) snAdd(add, R, () => PT(slR(R, 1)), what);
  }
  /* two posts and a wire */
  function stPl(add, q, R, set){
    const u = "m", b = R.n[1], dp = { h:q.h }, T = R.T, pL = [{ k:"s", p:[q.d, -q.h / 2], h:unL(q.h, u), n:[.9, 0] }, { k:"t", p:[0, b / 2 - q.h / 2], h:unL(q.H, u), n:[-.9, 0] }, { k:"g", p:[q.d / 2, -q.h], h:unL(q.d, u), n:[0, -.9] }], pM = [pL[0], pL[2]], pE = pM.concat([{ k:"u", p:[0, -q.h / 2], h:unL(q.h, u), n:[-.9, 0] }]), P0 = scO(T, "posts", dp, { sl:[null, null, "?"], xl:pL, mg:2.8 }), PT = (sl, o) => triO(T, "posts", dp, Object.assign({ dc:.8, sl, mg:2.8 }, o)), P = o => sqO(T, "posts", dp, o);
    add("ct", "Make a right angle", "Which line would be level?", { dur:900, st0:P0, ask:askD("The wire is one side of a right‑angled triangle. Where are the other two?", [["A level line from the top of the short post, and the rest of the tall post", Yes("a level line meets a post that stands straight up at a right angle.")], ["The ground, and the tall post", "Then the wire would have to go down to the ground. Where does it end?"], ["The two posts", "They stand side by side. Do they meet?"]]), stV:v => v === "a" ? PT(["?", "?", "?"], { xl:pM }) : P0, fin:() => PT(["?", "?", "?"], { xl:pM }), w:[LINE("Draw a level line", { gate:"ct" })] });
    add("sd", "The two shorter sides", "One is as long as the ground between the posts.", { st0:PT(["?", "?", "?"], { xl:pM }), ask:askD("How long are they?", [[`${unL(q.d, u)} and ${unL(b, u)}`, Yes(`the tall post is ${nS(q.H)} − ${nS(q.h)} = ${unL(b, u)} higher than the short one.`)], [`${unL(q.d, u)} and ${unL(q.H, u)}`, "Only the part of the tall post above the level line is in the triangle."], [`${unL(q.d, u)} and ${unL(n9(q.H + q.h), u)}`, "Is the triangle taller than the tall post?"]]), stV:v => v === "a" ? PT(slR(R), { xl:pE }) : PT(["?", "?", "?"], { xl:pM }), fin:() => PT(slR(R), { xl:pE }), w:[LINE(`Up: ${nS(q.H)} − ${nS(q.h)} = ${unL(b, u)}`, { gate:"sd" })] });
    pyAdd(add, q, R, P, "the wire");
    add("an", "Answer the question", "Go back to the posts.", { dur:800, st0:PT(slR(R, 1), { xl:pE, dc:1 }), tip:`The wire is ${R.t} long.`, w:[LINE(`The wire is ${R.t}`, { ans:true })] });
    if(set.what) add("wx", "What if…?", "What stays the same?", { st0:PT(slR(R, 1), { xl:pE, dc:1 }), ask:askD("Both posts are made 2 m taller. What happens to the wire?", [["Nothing: it is the same length", Yes("the difference between the posts hasn’t changed, and nor has the ground between them.")], ["It is 2 m longer", "Draw the new triangle. How high is it now?"], ["It is a little shorter", "Draw the new triangle. How high is it now?"]]) });
    if(set.oth) snAdd(add, R, () => PT(slR(R, 1)), "the wire");
  }
  /* a rhombus, from its diagonals */
  function stRh(add, q, R, set){
    const u = "cm", [a, b] = R.n, T = R.T, dL = [{ k:"d", p:[-a * .45, 0], h:unL(q.d, u), n:[0, .8] }, { k:"e", p:[0, -b * .45], h:unL(q.e, u), n:[.9, 0] }], P0 = scO(T, "rhom", {}, { sl:[null, null, "?"], xl:dL }), PT = (sl, o) => triO(T, "rhom", {}, Object.assign({ dc:.8, sl }, o)), P = o => sqO(T, "rhom", {}, o);
    add("ct", "Find the right angle", "Its two diagonals are drawn.", { dur:900, st0:P0, ask:askD(`This is a rhombus. Its diagonals are ${unL(q.d, u)} and ${unL(q.e, u)}. Where are there right angles?`, [["Where the diagonals cross", Yes("the diagonals of a rhombus cross at right angles, and cut each other in half. That makes four matching triangles.")], ["At the four corners", "Only a square rhombus has those."], ["There aren’t any", "Fold a rhombus along one diagonal, and then the other. What do the folds make?"]]), stV:v => v === "a" ? PT(["?", "?", "?"]) : P0, fin:() => PT(["?", "?", "?"]), w:[LINE("Right angles where the diagonals cross", { gate:"ct" })] });
    add("sd", "One of the four triangles", "The diagonals cut each other in half.", { st0:PT(["?", "?", "?"]), ask:askD("How long are its two shorter sides?", [[`${unL(a, u)} and ${unL(b, u)}`, Yes("each one is half of a diagonal.")], [`${unL(q.d, u)} and ${unL(q.e, u)}`, "Those are the whole diagonals."], [`${unL(n9(a / 2), u)} and ${unL(n9(b / 2), u)}`, "That is a quarter of each diagonal."]]), stV:v => PT(v === "a" ? slR(R) : ["?", "?", "?"]), fin:() => PT(slR(R)), w:[LINE(`Half of each: ${unL(a, u)} and ${unL(b, u)}`, { gate:"sd" })] });
    pyAdd(add, q, R, P, "the side of the rhombus");
    add("an", "Answer the question", "All four sides are equal.", { dur:800, st0:PT(slR(R, 1)), tip:`Each side of the rhombus is ${R.t}.`, w:[LINE(`Each side: ${R.t}`, { ans:true })] });
    if(set.what) add("wx", "All the way round", "It has four of them.", { st0:PT(slR(R, 1)), ask:askD("How far is it all the way round the rhombus?", [[`${R.ex ? "" : "About "}${unL(R.ex ? R.per : rd1(4 * R.v), u)}`, Yes("four equal sides.")], [`${R.ex ? "" : "About "}${unL(R.ex ? n9(2 * R.V) : rd1(2 * R.v), u)}`, "That is only two of the sides."], [unL(n9(q.d + q.e), u), "Those are the two diagonals, across the middle."]]) });
    if(set.oth) snAdd(add, R, () => PT(slR(R, 1)), "the side of the rhombus");
  }

  /* two triangles that share a side */
  function stTt(add, q, R, set){
    const u = "cm", [x, y, z] = q.n, { S1, S2, V } = R, F = o => Object.assign({ m:"fg", p:R.P, W:R.W, tri:["ABC", "ACD"], ra:["ABC", "ACD"], lit:null, sl:Object.fromEntries(Object.entries(Object.assign({ AB:unL(x, u), BC:unL(y, u), CD:unL(z, u), AD:"?" }, o && o.s)).filter(e => e[1])) }, o), B3 = (n, tl) => ({ m:"x3", A:[x * x, y * y, z * z], n, tl }), rt = `√{${S1}}`;
    add("sh", "Which side do they share?", "Two right angles, so two triangles.", { st0:F({ s:{ AC:"?" } }), ask:askD("The figure is made of two right‑angled triangles. Which side is in both of them?", [["AC", Yes("it is the hypotenuse of triangle ABC, and one of the shorter sides of triangle ACD.")], ["AD", "Only triangle ACD has that side."], ["BC", "Only triangle ABC has that side."]]), stV:v => F(v === "a" ? { hi:["AC"], s:{ AC:"?" } } : { s:{ AC:"?" } }), fin:() => F({ hi:["AC"], s:{ AC:"?" } }), w:[LINE("They share AC", { gate:"sh" })] });
    add("s1", "The first triangle", "Triangle ABC. AC is its hypotenuse.", { dur:1100, st0:F({ hi:["AC"], lit:0, s:{ AC:"?" } }), ask:askD("How big is the square on AC?", [[`${H(`${x}^2 + ${y}^2`)} ${H(`= ${S1}`)} cm²`, Yes("the two smaller squares fill it.")], [`${H(`(${x} + ${y})^2`)} ${H(`= ${sq2(x + y)}`)} cm²`, "Square each side first, and then join the areas."], [`${H(`${Math.max(x, y)}^2 - ${Math.min(x, y)}^2`)} ${H(`= ${Math.abs(x * x - y * y)}`)} cm²`, "AC faces the right angle at B, so its square is the biggest one."]].map((o, i) => i === 2 && x === y ? [`${H(`${x}^2`)} ${H(`= ${x * x}`)} cm²`, "That is only one of the two smaller squares."] : o)), stV:v => v === "a" ? B3(2, `${S1} cm²`) : F({ hi:["AC"], lit:0, s:{ AC:"?" } }), fin:() => B3(2, `${S1} cm²`), w:[LINE(H(`AC^2 = ${x}^2 + ${y}^2 = ${S1}`), { gate:"s1" })] });
    add("nd", "Do you need AC?", "What goes into the second triangle?", { st0:F({ hi:["AC"], lit:1, s:{ AC:"?" } }), ask:askD(`${H(`AC = ${rt}`)}, and that never stops as a decimal. Do you need to work it out?`, [[`No. The second triangle needs only its square, ${S1}`, Yes("finding a root and then squaring it brings you straight back to the area.")], ["Yes, to 1 decimal place", `Then you would square it again: ${rd1(R.X).toFixed(1)}² is ${nS(sq2(rd1(R.X)))}, not ${S1}.`], ["Yes, to the nearest whole number", `Then you would square it again: ${Math.round(R.X)}² is ${sq2(Math.round(R.X))}, not ${S1}.`]]), w:[LINE(`Keep the area: ${S1} cm²`, { gate:"nd" })] });
    add("s2", "The second triangle", "Triangle ACD. AD is its hypotenuse.", { dur:1100, st0:B3(2, `${S1} cm²`), ask:askD("How big is the square on AD?", [[`${H(`${S1} + ${z}^2`)} ${H(`= ${S2}`)} cm²`, Yes("the square on AC joins the square on CD.")], [`${H(`${S1}^2 + ${z}^2`)} ${H(`= ${S1 * S1 + z * z}`)} cm²`, `${S1} is already the area of a square. Don’t square it again.`], [`${H(`${S1} + ${z}`)} ${H(`= ${S1 + z}`)} cm²`, `${z} cm is a length. Its square is ${z * z} cm².`]]), stV:v => v === "a" ? B3(3, `${S2} cm²`) : B3(2, `${S1} cm²`), fin:() => B3(3, `${S2} cm²`), w:[LINE(H(`AD^2 = ${S1} + ${z * z} = ${S2}`), { gate:"s2" })] });
    add("ln", "So how long is AD?", "The side of that square.", { dur:900, st0:F({ hi:["AD"], lit:1, s:{ AC:null } }), ask:askD(`${H(`AD^2 = ${S2}`)}. How long is AD?`, [[unL(V, u), Yes(`${H(`${V} × ${V} = ${S2}`)}.`)], [unL(S2, u), "That is the area of its square."], [unL(n9(S2 / 2), u), "Halving isn’t the same as finding the side."]]), stV:v => F({ hi:["AD"], lit:1, s:{ AC:null, AD:v === "a" ? unL(V, u) : "?" } }), fin:() => F({ hi:["AD"], lit:null, s:{ AC:null, AD:unL(V, u) } }), w:[LINE(`AD = ${unL(V, u)}`, { gate:"ln", ans:true })] });
    if(set.what) add("wx", "In one line", "Look back at the areas.", { st0:B3(3, `${S2} cm²`), ask:askD("Which one line does it all?", [[`${H("AD^2 =")} ${H(`${x}^2 + ${y}^2 + ${z}^2`)}`, Yes("three squares, end to end, fill the square on AD.")], [`${H("AD =")} ${H(`${x} + ${y} + ${z}`)}`, "That is the long way round by B and C."], [`${H("AD^2 =")} ${H(`(${x} + ${y} + ${z})^2`)}`, "Square each side first, and then join the areas."]]) });
  }
  /* a triangle with its height drawn */
  function stHb(add, q, R, set){
    const u = "cm", { L, R2, bc, ar } = R, dp = { e:L.V }, W = scW(R2.T, "alt", dp), hL = { k:"h", p:[0, q.h * .42], h:unL(q.h, u), n:[0, 0] }, lL = { k:"l", p:[-L.V / 2, q.h / 2], h:unL(q.s, u), n:[-.8, .3] }, rL = { k:"r", p:[R2.V / 2, q.h / 2], h:unL(q.r, u), n:[.8, .3] }, bL = (i, h) => ({ k:"b" + i, p:[i ? R2.V / 2 : -L.V / 2, 0], h, n:[0, -1] }), P0 = xl => scO(R2.T, "alt", dp, { sl:[null, null, null], xl:[hL, lL, rL].concat(xl || []) }), PA = (Z, xl) => triO(Z.T, "alt", { e:Z === L ? R2.V : L.V }, { W, dc:1, sl:null, xl:[hL, lL, rL].concat(xl || []) }), SQ = Z => o => sqO(Z.T, "alt", { e:Z === L ? R2.V : L.V }, o);
    add("ct", "How many triangles?", "A height always makes right angles.", { st0:P0([bL(0, "?"), bL(1, "?")]), ask:askD(`The two sloping sides of a triangle are ${unL(q.s, u)} and ${unL(q.r, u)}, and its height is ${unL(q.h, u)}. How can you find the bottom?`, [["As two right‑angled triangles, one each side of the height", Yes("find the bottom of each one, and then add them.")], ["As one right‑angled triangle", `Is the angle at the top a right angle? Compare ${H(`${nS(q.s)}^2 + ${nS(q.r)}^2`)} with the square on the bottom, once you know it.`], [`By adding ${nS(q.s)} and ${nS(q.r)}`, "The bottom is a straight line, and that is shorter than going over the top."]]), w:[LINE("Two right‑angled triangles", { gate:"ct" })] });
    pyAdd(add, q, L, SQ(L), "the bottom of the left part", { id:"L" }); pyAdd(add, q, R2, SQ(R2), "the bottom of the right part", { id:"R" });
    add("to", "The whole bottom", "Put the two parts together.", { dur:900, st0:P0([bL(0, unL(L.V, u)), bL(1, unL(R2.V, u))]), ask:askD("So how long is the whole bottom?", [[unL(bc, u), Yes(`${nS(L.V)} + ${nS(R2.V)} = ${nS(bc)}.`)], [unL(n9(R2.V - L.V), u), "The two parts are on opposite sides of the height, so they join."], [unL(R2.V, u), "That is only the right part."]]), w:[LINE(`${nS(L.V)} + ${nS(R2.V)} = ${unL(bc, u)}`, { gate:"to", ans:true })] });
    if(set.what) add("wx", "Its area", "You have the bottom and the height.", { st0:P0([bL(0, unL(L.V, u)), bL(1, unL(R2.V, u))]), ask:askD("What is the area of the whole triangle?", [[unA(ar, u), Yes(`half of ${nS(bc)} × ${nS(q.h)}.`)], [unA(n9(ar * 2), u), "That is a rectangle. A triangle is half of it."], [unA(n9(q.s * q.r / 2), u), "That would need the two sloping sides to meet at a right angle."]]), w:[LINE(`Area: ${unA(ar, u)}`, { gate:"wx" })] });
  }
  /* the longest rod in a box */
  function stBx(add, q, R, set){
    const u = "cm", { L:l, w, h } = q, { F2, D2, V, ex, t } = R, tT = ex ? unL(V, u) : `${rd1(V).toFixed(1)} ${u}`, B = o => Object.assign({ m:"bx", l, w, h, sl:Object.assign({ l:unL(l, u), w:unL(w, u), h:unL(h, u) }, o && o.s) }, o), B3 = (n, tl) => ({ m:"x3", A:[l * l, w * w, h * h], n, tl });
    add("gs", "Where does it go?", "Drag the box to turn it.", { dur:800, st0:B(), ask:askD(`A box is ${unL(l, u)} by ${unL(w, u)} by ${unL(h, u)}. Where is the longest straight rod that fits inside it?`, [["From a bottom corner to the opposite top corner", Yes("no other two points of the box are further apart.")], ["Along the longest edge", "Tilt it. Is there more room from corner to corner?"], ["Across the bottom, from corner to corner", "That is longer than an edge. What if one end is lifted to the top?"]]), stV:v => B(v === "a" ? { rod:1, s:{ r:"?" } } : {}), fin:() => B({ rod:1, s:{ r:"?" } }), w:[LINE("Corner to opposite corner", { gate:"gs" })] });
    add("fl", "First, across the bottom", "The bottom of the box is a rectangle.", { dur:900, st0:B({ rod:1, fl:1, s:{ r:"?", d:"?" } }), ask:askD("The teal line goes across the bottom. How big is the square on it?", [[`${H(`${l}^2 + ${w}^2`)} ${H(`= ${F2}`)} cm²`, Yes("the corner of the bottom is a right angle.")], [`${H(`${l}^2 + ${w}^2 + ${h}^2`)} ${H(`= ${D2}`)} cm²`, "The height isn’t part of the bottom of the box."], [`${H(`(${l} + ${w})^2`)} ${H(`= ${sq2(l + w)}`)} cm²`, "Square each side first, and then join the areas."]]), stV:v => v === "a" ? B3(2, `${F2} cm²`) : B({ rod:1, fl:1, s:{ r:"?", d:"?" } }), fin:() => B3(2, `${F2} cm²`), w:[LINE(`Bottom: ${H(`${l}^2 + ${w}^2 = ${F2}`)}`, { gate:"fl" })] });
    add("up", "Then the triangle standing up", "The teal line, an upright edge, and the rod.", { dur:900, st0:B({ rod:1, up:1, s:{ r:"?", l:null, w:null, d:`${F2} cm² square` } }), ask:askD("The teal line, an upright edge and the rod make another triangle. Where is its right angle?", [["Where the upright edge meets the bottom", Yes("the edge stands straight up, so it is at right angles to every line across the bottom.")], ["Where the rod meets the bottom", "The rod leans. Which line stands straight up?"], ["Where the rod meets the top", "The rod leans. Which line stands straight up?"]]), w:[LINE("Right angle under the upright edge", { gate:"up" })] });
    add("sq", "The square on the rod", "Join two squares again.", { dur:1100, st0:B3(2, `${F2} cm²`), ask:askD("So how big is the square on the rod?", [[`${H(`${F2} + ${h}^2`)} ${H(`= ${D2}`)} cm²`, Yes("the square on the teal line joins the square on the upright edge.")], [`${H(`${F2}^2 + ${h}^2`)} ${H(`= ${F2 * F2 + h * h}`)} cm²`, `${F2} is already the area of a square. Don’t square it again.`], [`${H(`${F2} + ${h}`)} ${H(`= ${F2 + h}`)} cm²`, `${h} cm is a length. Its square is ${h * h} cm².`]]), stV:v => v === "a" ? B3(3, `${D2} cm²`) : B3(2, `${F2} cm²`), fin:() => B3(3, `${D2} cm²`), w:[LINE(`Rod: ${H(`${F2} + ${h * h} = ${D2}`)}`, { gate:"sq" })] });
    add("ln", "So how long is it?", "The side of that square.", { dur:900, st0:B({ rod:1, up:.6, fl:.6, s:{ r:"?" } }), ask:askD("How long is the longest rod?", [[t, Yes(ex ? `${H(`${V} × ${V} = ${D2}`)}.` : `${H(`√{${D2}}`)} is ${cut3(V)}…`)], [unL(D2, u), "That is the area of its square."], [unL(l + w + h, u), "That is along three edges, one after another."]]), stV:v => B({ rod:1, up:.6, fl:.6, s:{ r:v === "a" ? tT : "?" } }), fin:() => B({ rod:1, up:.6, fl:.6, s:{ r:tT } }), w:[ex ? null : LINE(keyRow(["sqrt", ...keysOf(D2), "eq"], lcd(V)), { gate:"ln" }), LINE(`The rod: ${t}`, { gate:"ln", ans:true })].filter(Boolean) });
    if(set.what) add("wx", "In one line", "Look back at the areas.", { st0:B3(3, `${D2} cm²`), ask:askD("Which one line does it all?", [[`${HL("x^2 =")} ${HL(`${l}^2 + ${w}^2 + ${h}^2`)}`, Yes("three squares, end to end, fill the square on the rod.")], [`${HL("x =")} ${HL(`${l} + ${w} + ${h}`)}`, "That is along three edges."], [`${HL("x^2 =")} ${HL(`(${l} + ${w} + ${h})^2`)}`, "Square each edge first, and then join the areas."]]) });
  }
  /* the shortest way over two faces of a box */
  function stNt(add, q, R, set){
    const u = "cm", { l, w, h, o } = R, B = o2 => Object.assign({ m:"bx", l, w, h, ant:1, sl:{ l:unL(l, u), w:unL(w, u), h:unL(h, u) } }, o2), T = R.T, dp = { w:h }, xl = [{ k:"h", p:[0, h / 2], h:unL(h, u), n:[.9, 0] }, { k:"w", p:[0, h + w / 2], h:unL(w, u), n:[.9, 0] }], N0 = scO(T, "net", dp, { sl:[unL(l, u), null, null], xl }), PT = (sl, o2) => triO(T, "net", dp, Object.assign({ dc:.8, sl }, o2)), P = o2 => sqO(T, "net", dp, o2), ot = [o[1], o[2]].map(z => Math.sqrt(z.A));
    add("gs", "Guess", "It can’t go through the box. Drag the box to turn it.", { st0:B(), ask:HELD(`An ant walks on the outside of a box, ${unL(l, u)} by ${unL(w, u)} by ${unL(h, u)}, from one corner to the corner furthest away. Which way is the shortest?`, [["a", "Straight over two faces"], ["b", "Along three edges"], ["c", "Along the longest edge, and then across the end"]], "a") });
    add("un", "Open it flat", "The front, and the top.", { dur:900, st0:N0, tipNow:() => `On the flat, the shortest way is a straight line over the two faces.${gJ("a", { a:"straight over two faces", b:"along three edges", c:"along the longest edge, and then across the end" })}`, ask:askD("Open out the front and the top, flat. What does the shortest way look like now?", [["One straight line, over the fold", Yes("on a flat surface, straight is always the shortest.")], ["Two lines that meet in the middle of the fold", "Is a bent way ever shorter than a straight one?"], ["A line along the edge of the paper", "Is there a shorter way than round the corner?"]]), stV:v => v === "a" ? PT(["?", "?", "?"], { xl, sl:[unL(l, u), null, "?"] }) : N0, fin:() => PT(null, { xl, sl:[unL(l, u), null, "?"] }), w:[LINE("Flat, it is one straight line", { gate:"un" })] });
    add("sd", "The two shorter sides", "One of them goes over the fold.", { st0:PT(null, { xl, sl:[unL(l, u), null, "?"] }), ask:askD("How long are the other two sides of its triangle?", [[`${unL(l, u)} and ${unL(w + h, u)}`, Yes(`${h} + ${w} = ${w + h}, over both faces.`)], [`${unL(l, u)} and ${unL(w, u)}`, "The way goes over both faces."], [`${unL(l, u)} and ${unL(w * h, u)}`, "Put the two faces end to end. Is that adding, or multiplying?"]]), stV:v => PT(v === "a" ? slR(R) : null, v === "a" ? {} : { xl, sl:[unL(l, u), null, "?"] }), fin:() => PT(slR(R)), w:[LINE(`Sides: ${unL(l, u)} and ${w} + ${h} = ${unL(w + h, u)}`, { gate:"sd" })] });
    pyAdd(add, q, R, P, "the shortest way");
    if(set.what) add("wx", "Other ways to open it", "Different faces make a different rectangle.", { st0:PT(slR(R, 1)), ask:askD("There are two other ways to open two faces out. Are those ways shorter?", [[`No: about ${rd1(ot[0]).toFixed(1)} cm and ${rd1(ot[1]).toFixed(1)} cm`, Yes("the shortest way comes from joining the two shorter edges.")], ["No, all three ways are the same", `Try ${l} + ${h} and ${w}: ${H(`${l + h}^2 + ${w}^2 = ${o[1].A}`)}.`], ["Yes, one of them is shorter", `Try ${l} + ${h} and ${w}: ${H(`${l + h}^2 + ${w}^2 = ${o[1].A}`)}.`]]) });
    add("an", "Answer the question", "Fold it up again.", { dur:800, st0:B({ way:1 }), tip:`The shortest way over the box is ${R.t}.`, w:[LINE(`The shortest way: ${R.t}`, { ans:true })] });
  }

  /* ---------------- 4: not only squares ---------------- */
  function stSf(add, q, R, set){
    const u = "cm", [nm, pl, fr] = SHN[q.kd], { e, eT, f, whole, A } = R, W = winT([R.T]), P = o => Object.assign({ m:"sh", T:R.T, W, kd:q.kd, on:[1, 1, 1], sl:R.s.map(v => unL(n9(v), u)) }, o), al = eT.map(v => `${v} cm²`), ap = whole ? "" : "about ", js9 = o => js(e, Object.assign({ al }, o));
    add("fr", "One shape, and its square", "How much of the square does it cover?", { dur:800, st0:P({ gs:1 }), ask:askD(`Each side has ${anW(nm)} on it. How much of the square on that side does ${anW(nm)} cover?`, q.kd === "semi" ? [["Less than half of it: about 39%", Yes("a circle covers about 79% of the square around it, and this is half of a circle.")], ["Exactly half of it", "It reaches only half way out, and its corners are cut off as well."], ["More than half of it", "It reaches only half way out."]] : q.kd === "equi" ? [["Less than half of it: about 43%", Yes("a triangle is half of its base × its height, and here the height is only about 87% of the base.")], ["Exactly half of it", "That would need a triangle as high as the square."], ["More than half of it", "A triangle is only half of its base × its height."]] : [["Half of it", Yes(q.kd === "half" ? "the diagonal cuts the square into two matching halves." : "it is as wide as the square, and half as high.")], ["A quarter of it", "How many of them make the whole square?"], ["All of it", "Look at the dashed square."]]), w:[LINE(`Each ${nm}: ${fr} of its square`, { gate:"fr" })] });
    add("ar", "The two smaller ones", "Find each area.", { dur:800, st0:P({ gs:.5 }), ask:askD(`The two smaller squares are ${AJ(A[0], u)} and ${AJ(A[1], u)}. How big are the two smaller ${pl}?`, [[`${whole ? "" : "About "}${eT[0]} cm² and ${eT[1]} cm²`, Yes(whole ? `half of ${nS(A[0])}, and half of ${nS(A[1])}.` : q.kd === "semi" ? `half of ${H("π × r^2")} each time. Their radii are ${nS(R.s[0] / 2)} cm and ${nS(R.s[1] / 2)} cm.` : `0.433 × ${nS(A[0])}, and 0.433 × ${nS(A[1])}.`)], [`${whole ? "" : "About "}${whole ? nS(n9(R.s[0] / 2)) : n9(R.s[0] * f).toFixed(R.dc)} cm² and ${whole ? nS(n9(R.s[1] / 2)) : n9(R.s[1] * f).toFixed(R.dc)} cm²`, "That uses the lengths. Use the areas of the squares."], [`${nS(A[0])} cm² and ${nS(A[1])} cm²`, "Those are the whole squares."]]), stV:v => P({ gs:.5, al:v === "a" ? [al[0], al[1], "?"] : null }), fin:() => P({ gs:.5, al:[al[0], al[1], "?"] }), w:[LINE(`The two smaller: ${eT[0]} and ${eT[1]} cm²`, { gate:"ar" })] });
    add("jn", "Join them", "Do they fill the biggest one?", { dur:1700, st0:js9(), ask:askD(`The biggest ${nm} is ${whole ? "" : "about "}${eT[2]} cm². Do the two smaller ones fill it exactly?`, [["Yes", Yes(`${H(`${eT[0]} + ${eT[1]} = ${eT[2]}`)}.`)], ["No, they are too small", `Add ${eT[0]} and ${eT[1]}.`], ["No, they are too big", `Add ${eT[0]} and ${eT[1]}.`]]), stV:v => js9(v === "a" ? { jn:1 } : {}), fin:() => js9({ jn:1 }), w:[LINE(H(`${eT[0]} + ${eT[1]} = ${eT[2]}`), { gate:"jn", ans:true })] });
    add("wy", "Why does it work?", "Think about the squares.", { dur:900, st0:P({ gs:1, al }), ask:askD("Why do they still fit?", [[`Each ${nm} is the same part of its own square`, Yes("the two smaller squares fill the biggest one, so the same part of each one fits as well.")], ["Any three shapes would fit", "What if the biggest side had only a tiny one on it?"], ["It is luck, because of these numbers", "Try another right‑angled triangle in Explore."]]), w:[LINE("The same part of each square", { gate:"wy" })] });
    if(set.what) add("wx", "What else would work?", "Which shapes could you put on the sides?", { st0:P({ gs:.5 }), ask:askD("Which of these would fit as well?", [["Any one shape, made bigger or smaller to match each side", Yes("then it covers the same part of each square.")], ["Only shapes with straight sides", "Try semicircles in Explore."], ["Any shapes at all, as long as they touch the sides", "What about a tall one, a short one and a round one?"]]) });
  }
  function stNo(add, q, R, set){
    const u = "cm", { e, A } = R, k = q.kk, s = R.s.map(v => n9(v)), one = v => isInt(n9(v * 10)), T1 = v => one(v) ? nS(v) : rd1(v).toFixed(1), ab = one(e[2]) ? "" : "about ", s2 = `${one(s[2]) ? "" : "about "}${T1(s[2])}`, W = winT([R.T]), P = o => Object.assign({ m:"sh", T:R.T, W, kd:"strip", k, on:[1, 1, 1], sl:s.map(v => `${T1(v)} ${u}`) }, o), al = e.map(v => `${T1(v)} cm²`), js9 = o => js(e, Object.assign({ al }, o)), S1 = n9(e[0] + e[1]);
    add("gs", "Guess", "They are all rectangles.", { st0:P(), ask:HELD(`Every side has a strip on it, ${unL(k, u)} wide. Do the two smaller strips fill the biggest one exactly?`, [["a", "Yes, exactly"], ["b", "No, they are too small"], ["c", "No, they are too big"]], "c") });
    add("ar", "Join them", "Find each area.", { dur:1700, st0:js9({ al:null }), tipNow:() => `They are too big, by ${ab}${T1(n9(S1 - e[2]))} cm².${gJ("c", { a:"yes, exactly", b:"no, they are too small", c:"no, they are too big" })}`, ask:askD(`The strips are ${nS(s[0])} × ${k}, ${nS(s[1])} × ${k} and ${s2} × ${k}. What do you find?`, [[`${H(`${nS(e[0])} + ${nS(e[1])} = ${nS(S1)}`)}, and the biggest is ${ab}${T1(e[2])}. Too big`, Yes("they don’t fit this time.")], [`${H(`${nS(A[0])} + ${nS(A[1])} = ${nS(A[2])}`)}. They fit`, "Those are the squares. How big are the strips?"], [`${H(`${nS(e[0])} + ${nS(e[1])} = ${nS(S1)}`)}, and the biggest is ${nS(S1)}. They fit`, `The biggest strip is ${s2} × ${k}.`]]), stV:v => js9(v === "a" ? { jn:1, df:1 } : { al:null }), fin:() => js9({ jn:1, df:1 }), w:[LINE(H(`${nS(e[0])} + ${nS(e[1])} = ${nS(S1)}`), { gate:"ar" }), LINE(`Biggest: ${ab}${T1(e[2])}`, { gate:"ar" })] });
    add("wy", "What went wrong?", "Compare each strip with its square.", { dur:800, st0:P({ gs:1 }), ask:askD("Why don’t they fit?", [["They aren’t the same shape: each one is a different part of its square", Yes(`${k} out of ${nS(s[0])}, ${k} out of ${nS(s[1])} and ${k} out of ${s2}.`)], ["The triangle doesn’t have a right angle", `${H(`${nS(A[0])} + ${nS(A[1])} = ${nS(A[2])}`)}, so it does.`], ["Rectangles never fit", "What about rectangles that are half as high as they are wide?"]]), w:[LINE("Not the same part of each square", { gate:"wy", ans:true })] });
    add("fx", "How could you fix it?", "Keep the strip on the shortest side.", { dur:900, st0:P({ gs:1 }), ask:askD(`Keep the ${nS(s[0])} by ${k} strip. How wide should the strip on the longest side be?`, [[`${isInt(n9(s[2] * k / s[0] * 10)) ? "" : "About "}${nS(rd1(s[2] * k / s[0]))} cm`, Yes("then each strip has the same shape, and they fit.")], [unL(k, u), "That is what you have now."], [`${isInt(n9(s[0] * k / s[2] * 10)) ? "" : "About "}${T1(s[0] * k / s[2])} cm`, "That is narrower. The longest side is longer, so its strip has to be wider."], [`${ab}${T1(n9(k + s[2] - s[0]))} cm`, `That adds ${T1(n9(s[2] - s[0]))}. To keep the shape, multiply.`]]) });
  }
  function stPz(add, q, R, set){
    const u = "cm", { a, b, c, S1, C2, v } = R, dP = o => Object.assign({ m:"pz", d:[a, b, c], sl:[a, b, c].map(x => unL(x, u)) }, o), W = shW(R.T, "circ"), sh = o => Object.assign({ m:"sh", T:R.T, W, kd:"circ", on:[1, 1, 1], sl:[unL(a, u), unL(b, u), null] }, o), X = Math.sqrt(S1), V3 = { t:"The two smaller ones are more.", o:"The big one is more.", s:"They are the same." }, ok = { t:"a", o:"b", s:"c" }[v], J = [a * a, b * b, c * c];
    add("gs", "Guess", "They are all round, and equally thick.", { st0:dP(), ask:HELD(`Two pizzas are ${unL(a, u)} and ${unL(b, u)} across. One big one is ${unL(c, u)} across. Which is more pizza: the two smaller ones, or the big one?`, [["a", "The two smaller ones"], ["b", "The big one"], ["c", "They are the same"]], ok) });
    add("cr", "Put them round a corner", "Lay the two distances across at a right angle.", { dur:900, st0:sh({ on:[1, 1, 0] }), ask:askD(`Make a right angle from ${unL(a, u)} and ${unL(b, u)}. Then draw a pizza on the hypotenuse. What do you know about it?`, [["It is as much pizza as the other two together", Yes("circles are all the same shape, so each one covers the same part of its square.")], ["It is more pizza than the other two together", "Each circle covers about 79% of its square. How do the three squares compare?"], ["You can’t tell without π", "Each circle covers the same part of its square. How do the three squares compare?"]]), stV:v2 => sh({ on:[1, 1, v2 === "a" ? 1 : 0], sl:[unL(a, u), unL(b, u), v2 === "a" ? "?" : null] }), fin:() => sh({ sl:[unL(a, u), unL(b, u), "?"] }), w:[LINE("Same shape, so compare the squares", { gate:"cr" })] });
    add("cp", "Compare the squares", "No need to use π.", { dur:1700, st0:js(J, { al:J.map(x => cmA(x)) }), tipNow:() => `${V3[v]}${gJ(ok, { a:"the two smaller ones", b:"the big one", c:"they are the same" })}`, ask:askD(`The squares on the two smaller ones make ${H(`${nS(a * a)} + ${nS(b * b)} = ${nS(S1)}`)}. The square on the big one is ${H(`${c}^2 = ${nS(C2)}`)}. So which is more?`, [["t", "o", "s"].map(z => [{ t:"The two smaller ones", o:"The big one", s:"They are the same" }[z], z === v ? Yes(v === "s" ? "the two areas are equal." : `${nS(Math.max(S1, C2))} is more than ${nS(Math.min(S1, C2))}.`) : `Compare ${nS(S1)} with ${nS(C2)}.`])].flat().sort((x, y) => (y[1].startsWith("Yes") ? 1 : 0) - (x[1].startsWith("Yes") ? 1 : 0))), stV:v2 => js(J, v2 === "a" ? { jn:1, df:v === "s" ? 0 : 1 } : {}), fin:() => js(J, { jn:1, df:v === "s" ? 0 : 1 }), w:[LINE(H(`${nS(a * a)} + ${nS(b * b)} = ${nS(S1)}`), { gate:"cp" }), LINE(H(`${c}^2 = ${nS(C2)}`), { gate:"cp" }), LINE(V3[v].slice(0, -1), { gate:"cp", ans:true })] });
    if(set.what) add("wx", "What size would match?", "The side of that square.", { dur:800, st0:sh({ sl:[unL(a, u), unL(b, u), "?"] }), ask:askD("How far across is one pizza that is exactly as much as the two smaller ones?", [[`${ex1(S1) ? unL(X, u) : `About ${rd1(X).toFixed(1)} cm`}`, Yes(`${H(`√{${nS(S1)}}`)}${ex1(S1) ? ` = ${nS(X)}` : ` is ${cut3(X)}…`}.`)], [unL(a + b, u), "That would be much more. Doubling the distance across makes 4 times as much."], [unL(n9((a + b) / 2), u), "That is half way between them."]]), stV:v2 => sh({ sl:[unL(a, u), unL(b, u), v2 === "a" ? lnS_(S1, u) : "?"] }) });
  }
  /* any shape at all */
  function stAn(add, q, R, set){
    const u = "cm", { e, A, f } = R, W = winT([R.T]), pc = `${Math.round(f * 100)}%`, P = o => Object.assign({ m:"sh", T:R.T, W, kd:"badge", on:[1, 1, 1], sl:["a", "b", "c"] }, o), al = e.map(v => cmA(v)), js9 = o => js(e, Object.assign({ al }, o));
    add("nm", "With numbers first", `Each badge covers ${pc} of its square.`, { dur:800, st0:P({ gs:1, sl:R.s.map(v => unL(n9(v), u)) }), ask:askD(`A badge covers ${pc} of the square around it. The three squares are ${listH(A.map(v => cmA(v)))}. How big are the badges?`, [[listH(al), Yes(`${nS(f)} times each square.`)], [listH(R.s.map(v => cmA(n9(v * f)))), "That uses the lengths. Use the areas of the squares."], [listH(A.map(v => cmA(n9(v * (1 - f))))), "That is the part of each square that the badge leaves."]]), stV:v => P({ gs:1, al:v === "a" ? al : null, sl:R.s.map(z => unL(n9(z), u)) }), fin:() => P({ gs:1, al, sl:R.s.map(z => unL(n9(z), u)) }), w:[LINE(H(`${nS(e[0])} + ${nS(e[1])} = ${nS(e[2])}`), { gate:"nm" })] });
    add("lt", "Now with letters", `The sides are ${it("a")}, ${it("b")} and ${it("c")}.`, { dur:800, st0:P({ gs:1 }), ask:askD(`On any right‑angled triangle, what is the area of the badge on side ${it("a")}?`, [[HL(`${nS(f)}a^2`), Yes(`${pc} of the square, ${HL("a^2")}.`)], [HL(`${nS(f)}a`), `The square on that side is ${HL("a^2")}, not ${it("a")}.`], [HL(`(${nS(f)}a)^2`), `That makes the side ${nS(f)} times as long first.`]]), stV:v => P({ gs:1, al:v === "a" ? [`${nS(f)}a²`, `${nS(f)}b²`, `${nS(f)}c²`] : null }), fin:() => P({ gs:1, al:[`${nS(f)}a²`, `${nS(f)}b²`, `${nS(f)}c²`] }), w:[LINE(`Badges: ${HL(`${nS(f)}a^2`)}, ${HL(`${nS(f)}b^2`)}, ${HL(`${nS(f)}c^2`)}`, { gate:"lt" })] });
    add("jn", "Join the two smaller ones", "What do they have in common?", { dur:900, st0:P({ gs:1, al:[`${nS(f)}a²`, `${nS(f)}b²`, `${nS(f)}c²`] }), ask:askD("Join the two smaller badges. Which line shows that they fill the biggest one?", [[`${HL(`${nS(f)}a^2 + ${nS(f)}b^2 =`)} ${HL(`${nS(f)}(a^2 + b^2) =`)} ${HL(`${nS(f)}c^2`)}`, Yes(`Pythagoras’ theorem says that ${HL("a^2 + b^2 = c^2")}.`)], [`${HL(`${nS(f)}a^2 + ${nS(f)}b^2 =`)} ${HL(`${nS(n9(2 * f))}c^2`)}`, `${nS(f)} lots of ${HL("a^2")} and ${nS(f)} lots of ${HL("b^2")} are ${nS(f)} lots of both together.`], [`${HL(`${nS(f)}a^2 + ${nS(f)}b^2 =`)} ${HL(`${nS(f)}(a + b)^2`)}`, `Is ${HL("(a + b)^2")} the same as ${HL("a^2 + b^2")}?`]]), w:[LINE(HL(`${nS(f)}(a^2 + b^2) = ${nS(f)}c^2`), { gate:"jn", ans:true })] });
    add("wx", "What does it need?", "Nothing here depends on the badge.", { st0:js9({ jn:1 }), ask:askD(`What would change if the badge covered a different part of its square, instead of ${pc}?`, [[`Only the ${nS(f)}. They would still fit`, Yes("any shape works, as long as all three are the same shape.")], ["They would stop fitting", `Put another number where the ${nS(f)} is. Does the line still work?`], ["It would work only for some triangles", `The line uses only ${HL("a^2 + b^2 = c^2")}. Which triangles is that true for?`]]) });
  }
  /* two crescents */
  function stLu(add, q, R, set){
    const u = "cm", W = shW(R.T, "semi"), s = R.s.map(v => n9(v)), sF = [unL(s[0], u), unL(s[1], u), null], P = o => Object.assign({ m:"sh", T:R.T, W, kd:"semi", on:[1, 1, 1], sl:s.map(v => unL(v, u)) }, o), ar = cmA(R.ar);
    add("se", "Three semicircles", "They are all the same shape.", { st0:P(), ask:askD("How do the two smaller semicircles compare with the biggest one?", [["Together, they fill it exactly", Yes("each one covers the same part of its own square.")], ["Together, they are smaller", `Compare the squares: ${H(`${nS(R.A[0])} + ${nS(R.A[1])}`)} and ${H(nS(R.A[2]))}.`], ["Together, they are bigger", `Compare the squares: ${H(`${nS(R.A[0])} + ${nS(R.A[1])}`)} and ${H(nS(R.A[2]))}.`]]), w:[LINE("Two smaller = the biggest", { gate:"se" })] });
    add("fd", "Fold the biggest one over", "It passes through the right angle.", { dur:1500, st0:P(), ask:askD("Fold the biggest semicircle back over the triangle. Two grey pieces are covered twice. What are they?", [["Part of the biggest semicircle, and part of the smaller two", Yes("so take the same two grey pieces away from both.")], ["Part of the triangle", "They are outside the triangle."], ["Part of the crescents", "The crescents are the coloured parts that still show."]]), stV:() => P({ fd:1 }), fin:() => P({ fd:1 }), w:[LINE("The same two grey pieces are in both", { gate:"fd" })] });
    add("lv", "What is left?", "Take the grey pieces away from both.", { dur:800, st0:P({ fd:1 }), ask:askD("From the two smaller semicircles, that leaves the two crescents. What does it leave from the biggest one?", [["The triangle", Yes("so the two crescents together are exactly as big as the triangle. They are both green now.")], ["Nothing", "Look inside the big grey curve. What else is there?"], ["Two more crescents", "Look inside the big grey curve, away from the grey pieces."]]), stV:v => P({ fd:1, gn:v === "a" ? 1 : 0 }), fin:() => P({ fd:1, gn:1 }), w:[LINE("Two crescents = the triangle", { gate:"lv" })] });
    add("ar", "So how big are the crescents?", "The triangle is easy.", { dur:800, st0:P({ fd:1, gn:1 }), ask:askD("What is the area of the two crescents together?", [[ar, Yes(`the triangle is half of ${nS(s[0])} × ${nS(s[1])}. The crescents have curved edges, and there is no π in their area.`)], [cmA(n9(s[0] * s[1])), "That is a rectangle. The triangle is half of it."], [cmA(n9(s[0] * s[2] / 2)), `${unL(s[2], u)} is the hypotenuse. Which two sides meet at the right angle?`]]), stV:v => P(v === "a" ? { fd:1, gn:1, tl:ar, sl:sF } : { fd:1, gn:1 }), fin:() => P({ fd:1, gn:1, tl:ar, sl:sF }), w:[LINE(`Two crescents: ${ar}`, { gate:"ar", ans:true })] });
    if(set.what) add("hi", "Who found this?", "About 1000 years ago.", { st0:P({ fd:1, gn:1, tl:ar, sl:sF }), tip:"Ibn al‑Haytham, who lived in Basra and then Cairo about 1000 years ago, wrote about these two crescents. More than 1400 years before him, Hippocrates of Chios had found the one for two equal sides." });
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const noS = (sp, b, A, B, t, o) => { capS(sp, "noT", b.x + b.w / 2, b.y + b.h / 2, B.w || "Sketch it on paper", { o:(o && o.o) == null ? 1 : o.o, fs:G.u * 1.1 }); };
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z, still = z => Object.assign({}, z, { hd:null });
  const cardSt = () => { const q = S.q; if(PICK[q.k] && q.l === "med" && !picOn()) return { m:"no" }; const Z = Object.assign({}, still(f0(ST[1].st0)), { pk:null }); if(Z.rn != null) delete Z.rn; return Z; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? f0(ST[k].fin) : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { sc:scS, sd:sdX, js:jsS, sh:shS, x3:x3S, bx:bxS, bc:bcS, pz:pzS, fr:frS, fg:fgX, no:noS };
  const J2 = (a, b) => JSON.stringify(a) === JSON.stringify(b), dpK = d => d ? [d.G, d.c, d.f, d.w] : null, sameF = (A, B) => A.m === B.m && (A.m === "no" ? A.w === B.w : A.m === "sc" ? A.dec === B.dec && !!A.T.fl === !!B.T.fl && J2(dpK(A.dp), dpK(B.dp)) : A.m === "sh" ? A.kd === B.kd : A.m === "js" ? J2(A.A, B.A) : A.m === "x3" ? J2(A.A, B.A) : A.m === "bx" ? A.l === B.l && A.w === B.w && A.h === B.h : A.m === "bc" ? A.N === B.N : A.m === "pz" ? J2(A.d, B.d) : A.m === "fr" ? A.a === B.a && A.b === B.b : A.m === "fg" ? J2(A.p, B.p) : J2(A.p, B.p));
  function drawS(sp, b, A, B, t, o){
    if(b.h < 182 && S.calc){ if(!o || o.o == null || o.o > .5) capS(sp, "tiny", b.x + b.w / 2, Math.min(b.y + b.h / 2, G.H - 10), "Close the calculator to see the picture", { o:1, fs:Math.min(G.u, b.w * .84 * 30 / txW("Close the calculator to see the picture", 30)) }); return; }   /* no room for a picture worth looking at */
    if(!sameF(A, B)){
      if(t < 1) M1[A.m](sp, b, still(A), still(A), 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }

  /* ---------------- hands: the ends of the sides, the foot of a ladder, two places on a grid, or a box to turn ---------------- */
  function hnd(){ const s = ST[S.step]; if(!s || !atRest()) return null; if(s.sl && S.votes[s.id] == null) return Object.assign({ f:fdOf(s.sl.id) }, s.sl); if(isS(S.step, "live") && liveOn()) return { k:["l1", "l2", "l3", "l4"][S.set.tab - 1], live:true, f:needLive() }; return null; }
  const moved = () => { REST.clear(); topSig = ""; };
  function whereH(p){
    if(S.run) return null; const h = hnd(), u = G.u, by = z => dist(p, z) < Math.max(36, u * 2), off = z => [z[0] - p[0], z[1] - p[1]];
    if(h && /^l[14]$/.test(h.k) && G.sg && G.sg.hs){ const H1 = G.sg.hs.slice().sort((x, y) => dist(p, x.p) - dist(p, y.p))[0]; if(by(H1.p)) return { h, w:H1.i === 1 ? "a" : "b", off:off(H1.p) }; }
    if(h && /^(lf|l2|l3)$/.test(h.k) && G.sh){ const H1 = G.sh.L.slice().sort((x, y) => dist(p, x.p) - dist(p, y.p))[0]; if(by(H1.p)) return { h, w:H1.k === "x" ? "f" : H1.k === "a" ? "A" : "B", off:off(H1.p) }; }
    if(G.bx && atRest()){ const b = G.bx.b; if(p[0] > b.x && p[0] < b.x + b.w && p[1] > b.y && p[1] < b.y + b.h) return { w:"t", x:p[0], g:S.bxA == null ? 24 : S.bxA }; }
    return null;
  }
  function handDown(p){ const z = whereH(p); if(!z) return false; S.drag = z; return true; }
  function handMove(p){
    const z = S.drag; if(!z) return; if(z.w === "t"){ S.bxA = clamp(z.g + (p[0] - z.x) * .35, 6, 84); moved(); return; }
    const f = z.h.f, q = [p[0] + z.off[0], p[1] + z.off[1]];
    if(z.w === "a" || z.w === "b"){ if(!G.sg) return; const v = G.sg.F.V(q), n = z.w === "a" ? v[0] : v[1], [lo, hi, st] = z.h.k === "l1" ? [5, 40, 1] : [2, 12, .5], x = clamp(n9(Math.round(n / st) * st), lo, hi); if(x !== f[z.w]){ f[z.w] = x; if(f.rn) f.rn = 0; moved(); } return; }
    if(!G.sh) return; const v = G.sh.F.V(q);
    if(z.w === "f"){ if(z.h.live){ const x = clamp(rd1(v[0]), .5, n9(f.c - .1)); if(x !== f.f){ f.f = x; moved(); } return; } const Q0 = S.q, x = clamp(v[0], Q0.f, Q0.g * 1.06); f.f = Math.abs(x - Q0.g) < .06 * (Q0.g - Q0.f) + .03 ? Q0.g : x; moved(); if(f.f === Q0.g){ S.drag = null; vote("done"); } return; }
    const P = [clamp(Math.round(v[0]), 0, 14), clamp(Math.round(v[1]), 0, 9)], o = f[z.w === "A" ? "Q" : "P"], k = z.w === "A" ? "P" : "Q"; if((P[0] !== f[k][0] || P[1] !== f[k][1]) && P[0] !== o[0] && P[1] !== o[1]){ f[k] = P; moved(); }
  }
  function handUp(){ const z = S.drag; if(!z) return; const L = z.h && z.h.live && z.h.k === "l4" ? z.h.f : null, A = L && still(liveSt(L)); S.drag = null; moved(); if(L) glide(A, still(liveSt(L)), 380); draw(); }
  function handOver(p){ return whereH(p) ? "grab" : ""; }

  /* ---------------- each step's picture ---------------- */
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40)); if(k === S.step && !G.card){ G.sg = G.sh = G.bx = null; G.hits = []; }
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); if(c.m === "no"){ sp.push(rawS("blank", "", { z:0 })); return sp; } drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, lm ? still(B) : B, lm ? ease(lm.t) : 1); return sp; }
    const A = still(disS(k - 1)), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? still(liveSt(needLive())) : still(B), G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ const lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, lm ? still(B) : B, lm ? ease(lm.t) : 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || still(B) : still(B)), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card, and the line across the top ---------------- */
  const Q = t => `<b class="stQ">${t}</b>`;
  const qLine = (q, R) => {
    const u = "m"; switch(q.k){
      case "wk": return `${PLC[q.p][0]} is a rectangle, ${unL(q.a, u)} by ${unL(q.b, u)}. ${PRS[q.w][0]} goes from one corner to the opposite corner. ${Q("How much shorter is it to cut across than to walk round two sides?")}`;
      case "wb": return `A field is a rectangle. Straight across it, from corner to corner, is ${unL(q.c, u)}. One side is ${unL(q.a, u)} long. ${Q("How much longer is it to walk round two sides?")}`;
      case "wy": return `You can walk round two sides of a rectangle, or cut straight across. ${Q("Is it always shorter to cut across? Why?")}`;
      case "bs": return `Round two sides, every one of these rectangles is ${unL(q.N, u)}. ${Q("Which one saves the most when you cut across?")}`;
      case "st": return `${R.Z.s} ${Q(R.Z.q)}`;
      case "sl": return `A ladder ${unL(q.c, u)} long leans on a wall, with its foot ${unL(q.f, u)} from the wall. The foot slides out another ${unL(R.out, u)}. ${Q("How far does the top slide down?")}`;
      case "br": return `A storm snaps a tree ${unL(q.b, u)} above the ground. The top part tips over, still joined on, and its tip lands ${unL(q.a, u)} from the foot of the tree. ${Q("How tall was the tree?")}`;
      case "ap": return `${PRS[q.w || 0][0]} and ${PRS[q.w || 0][1]} leave a crossroads together. ${PRS[q.w || 0][0]} rides east at ${nS(q.v[0])} km/h, and ${PRS[q.w || 0][1]} rides north at ${nS(q.v[1])} km/h. ${Q(`How far apart are they after ${q.t === .5 ? "half an hour" : `${nS(q.t)} hours`}?`)}`;
      case "gr": return `A is at (${q.P[0]}, ${q.P[1]}) and B is at (${q.Q[0]}, ${q.Q[1]}). One square on the map is 1 km wide. ${Q("How far is it from A to B, in a straight line?")}`;
      case "is": return q.z ? `The end of a roof is a triangle. Its two sloping sides are ${unL(q.s, R.u)} each, and it is ${unL(q.w, R.u)} wide at the bottom. ${Q("How high is it?")}` : `A triangle has two sides of ${unL(q.s, R.u)}, and its third side is ${unL(q.w, R.u)}. ${Q("How high is it?")}`;
      case "pl": return `Two posts stand ${unL(q.d, u)} apart on level ground. One is ${unL(q.h, u)} high, and the other is ${unL(q.H, u)} high. A wire joins their tops. ${Q("How long is the wire?")}`;
      case "rh": return `The diagonals of a rhombus are ${cmL(q.d)} and ${cmL(q.e)}. ${Q("How long is each side of the rhombus?")}`;
      case "tt": return `ABC and ACD are right‑angled triangles, joined along AC. AB = ${cmL(q.n[0])}, BC = ${cmL(q.n[1])} and CD = ${cmL(q.n[2])}. ${Q("How long is AD?")}`;
      case "hb": return `Two sides of a triangle are ${cmL(q.s)} and ${cmL(q.r)}. From where they meet, it is ${cmL(q.h)} straight down to the third side. ${Q("How long is the third side?")}`;
      case "bx": return `A box is ${cmL(q.L)} by ${cmL(q.w)} by ${cmL(q.h)}. ${Q("What is the longest straight rod that fits inside it?")}`;
      case "nt": return `An ant walks on the outside of a closed box, ${cmL(R.l)} by ${cmL(R.w)} by ${cmL(R.h)}, from one corner to the corner furthest away. ${Q("How long is the shortest way?")}`;
      case "sf": return `Each side of a right‑angled triangle has ${anW(SHN[q.kd][0])} on it. The two shorter sides are ${cmL(q.n[0])} and ${cmL(q.n[1])}. ${Q("Do the two smaller ones still fill the biggest one?")}`;
      case "no": return `Each side of a right‑angled triangle has a strip on it, ${cmL(q.kk)} wide. The two shorter sides are ${cmL(q.n[0])} and ${cmL(q.n[1])}. ${Q("Do the two smaller strips fill the biggest one?")}`;
      case "pz": return `Two round pizzas are ${cmL(q.d[0])} and ${cmL(q.d[1])} across. One big one is ${cmL(q.d[2])} across. ${Q("Which is more pizza: the two smaller ones, or the big one?")}`;
      case "an": return `The same badge is on every side of a right‑angled triangle, made bigger or smaller to match. ${Q("Do the two smaller ones always fill the biggest one? Why?")}`;
      case "lu": return `Each side of a right‑angled triangle has a semicircle on it. Fold the biggest one back over the triangle, and two crescents are left. ${Q("How big are the two crescents together?")}`;
    } return ""; };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lev === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("levSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });
  const PAGES = `<a class="prn" href="pages.html" target="_blank" rel="noopener">Pages to print</a>`;
  const CT = { wk:["Cut across?", `Guess first. Then measure one yourself. ${PAGES}`], wb:["Across, and one side", "Draw it on paper first."], wy:["Always shorter?", "Try a few on paper first."], bs:["The same walk round", "Which would you choose?"],
    st:["A story", "Look for the right angle."], sl:["The ladder slips", "What stays the same?"], br:["The snapped tree", "Draw it on paper first."], ap:["Two riders", "Which way does each one go?"],
    gr:["Two places on a map", "Where could a right angle go?"], is:["Two equal sides", "There is no right angle yet."], pl:["A wire between two posts", "Where could a right angle go?"], rh:["A rhombus", "What do its diagonals do?"], tt:["Two triangles", "They share a side."], hb:["A triangle and its height", "There are two triangles in it."], bx:["A rod in a box", "Find a real box, and try it."], nt:["The ant on the box", "Find a real box, and open it flat."],
    sf:["The same shape on every side", "Not squares this time."], no:["A strip on every side", "Look at them closely."], pz:["Two smaller, or one big?", "Guess first."], an:["Any shape at all?", "It could be any badge you like."], lu:["Two crescents", "Curved edges, and no π."] };
  { const w = CT.st; w[1] = `Look for the right angle. ${PAGES}`; }
  function cardParts(){ const q = S.q, z = CT[q.k], c = cardSt(); return { t:z[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, S.R)}</div>`, fig:c.m === "no" ? "" : cardFig(440, 226, 10.5), note:`${q.k === "st" && q.l === "med" ? "Draw it on paper first." : z[1]}<br>${lvlH()}` }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function firstLive(){
    const q = S.q, t = q.tab; if(t === 1){ const ok = q.k === "wk" && [q.a, q.b].every(v => isInt(v) && v >= 5 && v <= 40); return { a:ok ? q.a : 28, b:ok ? q.b : 15, rn:0, ch:null }; }
    if(t === 2){ const c = q.k === "sl" && [5, 6.5, 10].includes(q.c) ? q.c : 6.5; return { c, f:c === 5 ? 1.4 : c === 10 ? 2.8 : 1.6, ch:null }; }
    if(t === 3) return q.k === "gr" ? { P:q.P.slice(), Q:q.Q.slice(), ch:null } : { P:[2, 1], Q:[6, 4], ch:null };
    return { a:q.n && q.n[0] <= 12 ? q.n[0] : 6, b:q.n && q.n[1] <= 12 ? q.n[1] : 8, kd:q.k === "sf" ? q.kd === "rect" ? "half" : q.kd : q.k === "no" ? "strip" : "semi", ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const LW = { x0:0, x1:40, y0:0, y1:40 }, LG = { x0:-.4, x1:14.4, y0:-.6, y1:9.6 }, exA = A => isRt(A) ? nS(n9(Math.sqrt(A))) : rd1(Math.sqrt(A)).toFixed(1);
  const SHF = { half:.5, semi:Math.PI / 8, equi:Math.sqrt(3) / 4, strip:0, sq:1, circ:Math.PI / 4 }, shA = (L, s) => L.kd === "strip" ? 2 * s : SHF[L.kd] * s * s, L4 = L => [L.a, L.b, Math.hypot(L.a, L.b)];
  function gridT(P, Q9){ const lo = P[1] <= Q9[1] ? P : Q9, hi = lo === P ? Q9 : P, fl = lo[0] < hi[0]; return { a:Math.abs(P[0] - Q9[0]), b:hi[1] - lo[1], g:90, r:0, x:fl ? -hi[0] : hi[0], y:lo[1], fl }; }
  function liveSt(L){
    const t = S.set.tab;
    if(t === 1){ const T = { a:L.a, b:L.b, g:90, r:0 }, c = Math.hypot(L.a, L.b); return Object.assign(triO(T, "park", { c:0 }, { W:LW, dc:1, sl:[unL(L.a, "m"), unL(L.b, "m"), `${exA(L.a * L.a + L.b * L.b)} m`], hd:"ab" }), L.rn ? { rn:Math.min(L.rn, 1) * c, hd:null } : {}); }
    if(t === 2){ const h = Math.sqrt(L.c * L.c - L.f * L.f); return triO({ a:L.f, b:h, g:90, r:0 }, "ladder", {}, { W:{ x0:-L.c * .12, x1:L.c * 1.02, y0:0, y1:L.c * 1.06 }, dc:1, sl:[null, `${exA(n9(L.c * L.c - L.f * L.f))} m`, unL(L.c, "m")], xl:[{ k:"f", p:[L.f / 2, 0], h:unL(L.f, "m"), n:[0, -1], c:0 }], hs:["x"] }); }
    if(t === 3){ const T = gridT(L.P, L.Q), A = T.a * T.a + T.b * T.b; return triO(T, "grid", { G:[0, 14, 0, 9], A:L.P, B:L.Q, na:"A", nb:"B" }, { W:LG, mg:1.6, dc:1, sl:[nS(T.a), nS(T.b), exA(A)], hs:["a", "b"] }); }
    const s = L4(L), T = { a:L.a, b:L.b, g:90, r:0 }, m = Math.max(L.a, L.b), W = S.drag && L.wz ? L.wz : L.wz = winT([{ a:Math.max(6, m), b:Math.max(6, m), g:90, r:0 }]); /* the board keeps its size while a hand is on it */ return { m:"sh", T, W, kd:L.kd === "sq" ? "strip" : L.kd, k:2, on:[1, 1, 1], gs:L.kd === "strip" ? 0 : .6, al:s.map(v => `${rd1(shA(L, v)).toFixed(1)}`), hd:"ab" };
  }
  function liveStory(){ const t = S.set.tab; return t === 1 ? `Walk round two sides of a park, or cut straight across. ${Q("Which park saves the most of the walk?")}` : t === 2 ? `The ladder keeps its length. Slide its foot in or out. ${Q("How far does the top move?")}` : t === 3 ? `One square is 1 km. ${Q("How far is it from A to B, in a straight line?")}` : `A shape on every side of a right‑angled triangle. ${Q("Do the two smaller ones fill the biggest one?")}`; }
  const seg2 = (act, opts, cur) => `<div class="sgB">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const A = L.a * L.a + L.b * L.b, ex = isRt(A), rn = L.a + L.b, sv = rn - Math.sqrt(A); h = `${stepr("la", BL("Along"), unL(L.a, "m"), L.a <= 5, L.a >= 40)}${stepr("lb", OR("Up"), unL(L.b, "m"), L.b <= 5, L.b >= 40)}${cmpT([["", ""], ["Round", ""], [PL("Across"), ""], ["Saves", ""]], [["Metres", nS(rn), exA(A), ex ? nS(n9(sv)) : rd1(sv).toFixed(1)]])}${vsay(`Cutting across saves about ${Math.round(100 * sv / rn)}% of the walk.`, "ask")}<div class="ovBtns bBtn">${chip("go", 1, L.rn ? "Back to the start" : "Walk it")}</div>`; }
    else if(t === 2){ const M = n9(L.c * L.c - L.f * L.f), hh = Math.sqrt(M), k = hh / L.f; h = `${seg2("lc", [[5, "5 m"], [6.5, "6.5 m"], [10, "10 m"]], L.c)}${stepr("lf", BL("Foot"), unL(L.f, "m"), L.f <= .5, L.f >= L.c - .1)}${vsay(`${H(`${nS(L.c)}^2 - ${nS(L.f)}^2 = ${nS(M)}`)}. The top is ${isRt(M) ? "" : "about "}${exA(M)} m up.`, "ask")}${TIP(`That is ${rd1(k).toFixed(1)} m up for every 1 m out.`)}`; }
    else if(t === 3){ const T = gridT(L.P, L.Q), A = T.a * T.a + T.b * T.b, ex = perf(A); h = `${cmpT([["", ""], [BL("Across"), ""], [OR("Up"), ""], [PL("A to B"), ""]], [["Side", T.a, T.b, exA(A)], ["Square", T.a * T.a, T.b * T.b, A]])}${vsay(ex ? `${A} is a square number, so it is exactly ${Math.sqrt(A)} km.` : `${H(`√{${A}}`)} is between ${Math.floor(Math.sqrt(A))} and ${Math.floor(Math.sqrt(A)) + 1}.`, ex ? "good" : "ask")}${TIP("Drag A or B.")}`; }
    else { const s = L4(L), e = s.map(v => shA(L, v)), S1 = e[0] + e[1], fit = Math.abs(S1 - e[2]) < 1e-9; h = `${seg2("kd", [["half", "Half squares"], ["semi", "Semicircles"]], L.kd)}${seg2("kd", [["equi", "Triangles"], ["strip", "Strips 2 cm wide"]], L.kd)}${stepr("la", BL("Blue"), cmL(L.a), L.a <= 2, L.a >= 12)}${stepr("lb", OR("Orange"), cmL(L.b), L.b <= 2, L.b >= 12)}${vsay(fit ? `The two smaller ones fill the biggest one, however you change the triangle.` : `${rd1(e[0]).toFixed(1)} + ${rd1(e[1]).toFixed(1)} is more than ${rd1(e[2]).toFixed(1)}. They don’t fit.`, fit ? "good" : "ask")}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  const savO = L => L.a + L.b - Math.hypot(L.a, L.b), dAB = L => { const T = gridT(L.P, L.Q); return T.a * T.a + T.b * T.b; }, topO = L => Math.sqrt(L.c * L.c - L.f * L.f);
  const CH = {
    1:[() => ({ h:"Save exactly <b>20 m</b>.", chk:L => Math.abs(savO(L) - 20) < 1e-9 }), () => ({ h:"Save more than <b>29%</b> of the walk.", chk:L => savO(L) / (L.a + L.b) > .29 }), () => ({ h:"Save less than <b>12%</b> of the walk.", chk:L => savO(L) / (L.a + L.b) < .12 }), () => ({ h:"Make a park that is exactly <b>25 m</b> straight across.", chk:L => L.a * L.a + L.b * L.b === 625 }), () => ({ h:"Save exactly <b>4 m</b>, with a way across that is a whole number.", chk:L => Math.abs(savO(L) - 4) < 1e-9 }), () => ({ h:"The walk round is <b>42 m</b>, and the way across is <b>30 m</b>.", chk:L => L.a + L.b === 42 && L.a * L.a + L.b * L.b === 900 })],
    2:[() => ({ h:"Use the 6.5 m ladder. Put its top exactly <b>6 m</b> up.", chk:L => L.c === 6.5 && Math.abs(topO(L) - 6) < 1e-9 }), () => ({ h:"Use the 10 m ladder. Put its top exactly <b>8 m</b> up.", chk:L => L.c === 10 && Math.abs(topO(L) - 8) < 1e-9 }), () => ({ h:"Make the top as high as the foot is far out, to <b>within 10 cm</b>.", chk:L => Math.abs(topO(L) - L.f) <= .1 }), () => ({ h:"Set it safely: about <b>4 m up for every 1 m out</b>.", chk:L => Math.abs(topO(L) / L.f - 4) < .15 }), () => ({ h:"Use the 5 m ladder. Put its top <b>1.4 m</b> up.", chk:L => L.c === 5 && Math.abs(topO(L) - 1.4) < 1e-9 })],
    3:[() => ({ h:"Put A and B exactly <b>5 km</b> apart.", chk:L => dAB(L) === 25 }), () => ({ h:"Put A and B exactly <b>13 km</b> apart.", chk:L => dAB(L) === 169 }), () => ({ h:"Make the square on the way from A to B <b>50 km²</b>.", chk:L => dAB(L) === 50 }), () => ({ h:"Put A and B between <b>7 km and 7.1 km</b> apart, but not exactly 7.", chk:L => dAB(L) > 49 && dAB(L) < 50.41 }), () => ({ h:"Put A and B exactly <b>10 km</b> apart, with B lower than A.", chk:L => dAB(L) === 100 && L.Q[1] < L.P[1] })],
    4:[() => ({ h:"Use semicircles. Make the orange one <b>9 times</b> as big as the blue one.", chk:L => L.kd === "semi" && L.b === 3 * L.a }), () => ({ h:"Use half‑squares. Make the biggest one exactly <b>50 cm²</b>.", chk:L => L.kd === "half" && Math.abs(L.a * L.a + L.b * L.b - 100) < 1e-9 }), () => ({ h:"Find a shape that <b>doesn’t</b> fit.", chk:L => L.kd === "strip" }), () => ({ h:"Use half‑squares. Make the biggest one exactly <b>twice</b> as big as the blue one.", chk:L => L.kd === "half" && L.a === L.b }), () => ({ h:"Use triangles. Make the orange one <b>4 times</b> as big as the blue one.", chk:L => L.kd === "equi" && L.b === 2 * L.a })]
  };
  function newChal(L){ const P = CH[S.set.tab]; if(!P) return null; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  /* ---------------- buttons ---------------- */
  function glide(A, B, ms){ moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } }
  function onAct(act, v){
    if(act === "keys"){ playOn(String(v).split(",")); return; }
    if(act === "shw"){ S.shw = qKey; moved(); draw(); return; }
    const h = hnd(); if(!h || !h.live) return; S.lm = null;
    const L = h.f, A = still(liveSt(L)), t = S.set.tab; let ms = 480;
    if(act === "chal") L.ch = newChal(L);
    else if(act === "la" || act === "lb"){ const k = act[1], [lo, hi, st] = t === 1 ? [5, 40, 1] : [2, 12, .5]; L[k] = clamp(n9(L[k] + st * +v), lo, hi); L.rn = 0; }
    else if(act === "go"){ L.rn = L.rn ? 0 : 1; if(!L.rn) A.rn = null; else A.rn = 0; ms = 3000; if(!L.rn) ms = 300; }
    else if(act === "lc"){ L.c = +v; L.f = clamp(L.f, .5, n9(L.c - .1)); } else if(act === "lf") L.f = clamp(n9(L.f + .1 * +v), .5, n9(L.c - .1));
    else if(act === "kd") L.kd = v;
    glide(A, still(liveSt(L)), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = still(f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt0){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt0 / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt0); };
  function onDraw(){ showStory(); const s = ST[S.step], tl = !!(s && isS(S.step, "live") && S.set.tab !== 0); if($("app").classList.contains("tallB") !== tl) $("app").classList.toggle("tallB", tl); }
  function dynText(){ return null; }

  /* ---------------- the calculator presses its own keys ---------------- */
  function whenCalc(f){ const fr = $("calcFrame"), go = () => { try { const w = fr.contentWindow; if(w && w.MMTCalc){ f(w); return true; } } catch(e){} return false; }; if(go()) return; let n = 0; const t = setInterval(() => { if(go() || ++n > 80) clearInterval(t); }, 100); }
  function playOn(keys){ if(!dockOk()){ const url = CALC_URL + "?play=" + Date.now() + "#keys=" + keys.join(","); let w = null; try { w = window.open(url, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(url, "_blank"); return; } if(!S.calc) setCalc(true); whenCalc(w => w.MMTCalc.play(keys, { clear:true })); }

  HOOK.on("click", e => { const b = e.target.closest('[data-act="keys"]'); if(!b) return; e.stopPropagation(); if(lensOpen()) setLens(false); playOn(b.dataset.v.split(",")); });

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AC(){ return AC; },
      get AJ(){ return AJ; },
      get BL(){ return BL; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CN(){ return CN; },
      get CNR(){ return CNR; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GEN(){ return GEN; },
      get GR(){ return GR; },
      get GRW(){ return GRW; },
      get H0(){ return H0; },
      get HATP(){ return HATP; },
      get HC(){ return HC; },
      get HELD(){ return HELD; },
      get HIDE(){ return HIDE; },
      get HL(){ return HL; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get J2(){ return J2; },
      get KC(){ return KC; },
      get KS(){ return KS; },
      get L4(){ return L4; },
      get LASTR(){ return LASTR; },
      get LG(){ return LG; },
      get LIFE(){ return LIFE; },
      get LINE(){ return LINE; },
      get LJ(){ return LJ; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LNC(){ return LNC; },
      get LV(){ return LV; },
      get LVS(){ return LVS; },
      get LVW(){ return LVW; },
      get LW(){ return LW; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NC(){ return NC; },
      get NEXT(){ return NEXT; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OR(){ return OR; },
      get ORD(){ return ORD; },
      get OUT(){ return OUT; },
      get OVS(){ return OVS; },
      get OWS(){ return OWS; },
      get PAGES(){ return PAGES; },
      get PCN(){ return PCN; },
      get PICK(){ return PICK; },
      get PL(){ return PL; },
      get PLC(){ return PLC; },
      get PN(){ return PN; },
      get PRS(){ return PRS; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q(){ return Q; },
      get RAD(){ return RAD; },
      get RADN(){ return RADN; },
      get REST(){ return REST; },
      get RM(){ return RM; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S3(){ return S3; },
      get SDC(){ return SDC; },
      get SDN(){ return SDN; },
      get SEEN(){ return SEEN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHF(){ return SHF; },
      get SHK(){ return SHK; },
      get SHN(){ return SHN; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get ST(){ return ST; },
      get STO(){ return STO; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEAL(){ return TEAL; },
      get TENS(){ return TENS; },
      get TGC(){ return TGC; },
      get TIP(){ return TIP; },
      get TRC(){ return TRC; },
      get TRF(){ return TRF; },
      get TW(){ return TW; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get WBM(){ return WBM; },
      get WHO(){ return WHO; },
      get WKM(){ return WKM; },
      get WKS(){ return WKS; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get about(){ return about; },
      get absR(){ return absR; },
      get alR(){ return alR; },
      get allIn(){ return allIn; },
      get an(){ return an; },
      get anW(){ return anW; },
      get angT(){ return angT; },
      get apPts(){ return apPts; },
      get apartT(){ return apartT; },
      get ara(){ return ara; },
      get areaL(){ return areaL; },
      get areaS(){ return areaS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askPic(){ return askPic; },
      get askSk(){ return askSk; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get bcS(){ return bcS; },
      get bdG(){ return bdG; },
      get bdS(){ return bdS; },
      get blank(){ return blank; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxB(){ return boxB; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get boxW(){ return boxW; },
      get btS(){ return btS; },
      get buildSteps(){ return buildSteps; },
      get bxP(){ return bxP; },
      get bxQ(){ return bxQ; },
      get bxS(){ return bxS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get capS_(){ return capS_; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cellCut(){ return cellCut; },
      get cellP(){ return cellP; },
      get cenP(){ return cenP; },
      get chS(){ return chS; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkL(){ return chkL; },
      get clamp(){ return clamp; },
      get cmA(){ return cmA; },
      get cmL(){ return cmL; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get cs_(){ return cs_; },
      get ctS(){ return ctS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cut3(){ return cut3; },
      get cutT(){ return cutT; },
      get cvS(){ return cvS; },
      get dAB(){ return dAB; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get dnS(){ return dnS; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpK(){ return dpK; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtE(){ return dtE; },
      get dtF(){ return dtF; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edgeS(){ return edgeS; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get ex1(){ return ex1; },
      get exA(){ return exA; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get fgS(){ return fgS; },
      get fgX(){ return fgX; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fixd(){ return fixd; },
      get flip(){ return flip; },
      get flr(){ return flr; },
      get frS(){ return frS; },
      get frT(){ return frT; },
      get frW(){ return frW; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gJ(){ return gJ; },
      get gcd(){ return gcd; },
      get glide(){ return glide; },
      get gnS(){ return gnS; },
      get grE(){ return grE; },
      get grF(){ return grF; },
      get grO(){ return grO; },
      get grS(){ return grS; },
      get gridP(){ return gridP; },
      get gridT(){ return gridT; },
      get grows(){ return grows; },
      get guess3(){ return guess3; },
      get hOf(){ return hOf; },
      get halfP(){ return halfP; },
      get halfT(){ return halfT; },
      get handAsk(){ return handAsk; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hnd(){ return hnd; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inP(){ return inP; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isRt(){ return isRt; },
      get isS(){ return isS; },
      get it(){ return it; },
      get it2(){ return it2; },
      get js(){ return js; },
      get jsB(){ return jsB; },
      get jsG(){ return jsG; },
      get jsS(){ return jsS; },
      get keyRow(){ return keyRow; },
      get keysH(){ return keysH; },
      get keysO(){ return keysO; },
      get keysOf(){ return keysOf; },
      get kindOf(){ return kindOf; },
      get labB(){ return labB; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcd(){ return lcd; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get legs(){ return legs; },
      get lensE(){ return lensE; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lifS(){ return lifS; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get listH(){ return listH; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnGS(){ return lnGS; },
      get lnR(){ return lnR; },
      get lnS(){ return lnS; },
      get lnS_(){ return lnS_; },
      get lnT(){ return lnT; },
      get lnV(){ return lnV; },
      get lsS(){ return lsS; },
      get ltrOn(){ return ltrOn; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get lz(){ return lz; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midP(){ return midP; },
      get midV(){ return midV; },
      get miniC(){ return miniC; },
      get missFx(){ return missFx; },
      get missMv(){ return missMv; },
      get mixAdd(){ return mixAdd; },
      get mixB(){ return mixB; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixT(){ return mixT; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mjS(){ return mjS; },
      get money(){ return money; },
      get moved(){ return moved; },
      get mqS(){ return mqS; },
      get mxH(){ return mxH; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nice(){ return nice; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get noS(){ return noS; },
      get numV(){ return numV; },
      get offP(){ return offP; },
      get okQ(){ return okQ; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get one1(){ return one1; },
      get oneSq(){ return oneSq; },
      get oneT(){ return oneT; },
      get oneText(){ return oneText; },
      get op2(){ return op2; },
      get opM(){ return opM; },
      get opS(){ return opS; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get owS(){ return owS; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pathP(){ return pathP; },
      get pctT(){ return pctT; },
      get perS(){ return perS; },
      get perT(){ return perT; },
      get perf(){ return perf; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get picOn(){ return picOn; },
      get picOr(){ return picOr; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get polyA(){ return polyA; },
      get posOK(){ return posOK; },
      get pqS(){ return pqS; },
      get prS(){ return prS; },
      get preS(){ return preS; },
      get ptsT(){ return ptsT; },
      get pyAdd(){ return pyAdd; },
      get pyR(){ return pyR; },
      get pzS(){ return pzS; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rCm(){ return rCm; },
      get rN(){ return rN; },
      get raD(){ return raD; },
      get race(){ return race; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rd1(){ return rd1; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rlF(){ return rlF; },
      get rlS(){ return rlS; },
      get rlX(){ return rlX; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sL(){ return sL; },
      get sameF(){ return sameF; },
      get savO(){ return savO; },
      get save(){ return save; },
      get saveO(){ return saveO; },
      get sayIt(){ return sayIt; },
      get scF(){ return scF; },
      get scO(){ return scO; },
      get scS(){ return scS; },
      get scW(){ return scW; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sdF(){ return sdF; },
      get sdS(){ return sdS; },
      get sdX(){ return sdX; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shA(){ return shA; },
      get shOut(){ return shOut; },
      get shP(){ return shP; },
      get shRoom(){ return shRoom; },
      get shS(){ return shS; },
      get shW(){ return shW; },
      get showStory(){ return showStory; },
      get shown(){ return shown; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get side2(){ return side2; },
      get signed(){ return signed; },
      get skL(){ return skL; },
      get skT(){ return skT; },
      get slR(){ return slR; },
      get snAdd(){ return snAdd; },
      get sn_(){ return sn_; },
      get splitB(){ return splitB; },
      get sq2(){ return sq2; },
      get sqA(){ return sqA; },
      get sqB(){ return sqB; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqO(){ return sqO; },
      get sqOut(){ return sqOut; },
      get sqP(){ return sqP; },
      get sqS(){ return sqS; },
      get sqsT(){ return sqsT; },
      get stAn(){ return stAn; },
      get stAp(){ return stAp; },
      get stB(){ return stB; },
      get stBr(){ return stBr; },
      get stBs(){ return stBs; },
      get stBx(){ return stBx; },
      get stG(){ return stG; },
      get stGr(){ return stGr; },
      get stHb(){ return stHb; },
      get stI(){ return stI; },
      get stIs(){ return stIs; },
      get stLu(){ return stLu; },
      get stNo(){ return stNo; },
      get stNt(){ return stNt; },
      get stPl(){ return stPl; },
      get stPz(){ return stPz; },
      get stR(){ return stR; },
      get stRh(){ return stRh; },
      get stS(){ return stS; },
      get stSf(){ return stSf; },
      get stSig(){ return stSig; },
      get stSl(){ return stSl; },
      get stSt(){ return stSt; },
      get stTt(){ return stTt; },
      get stWb(){ return stWb; },
      get stWk(){ return stWk; },
      get stWy(){ return stWy; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get still(){ return still; },
      get stoOf(){ return stoOf; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swapW(){ return swapW; },
      get tabX(){ return tabX; },
      get tgG(){ return tgG; },
      get tgS(){ return tgS; },
      get third(){ return third; },
      get tickP(){ return tickP; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topO(){ return topO; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tri3(){ return tri3; },
      get triO(){ return triO; },
      get tsp(){ return tsp; },
      get ttS(){ return ttS; },
      get twS(){ return twS; },
      get twoT(){ return twoT; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unA(){ return unA; },
      get unL(){ return unL; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get upr(){ return upr; },
      get vA(){ return vA; },
      get vD(){ return vD; },
      get vK(){ return vK; },
      get vS(){ return vS; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wEq(){ return wEq; },
      get wN(){ return wN; },
      get wT(){ return wT; },
      get wake(){ return wake; },
      get wbO(){ return wbO; },
      get whenCalc(){ return whenCalc; },
      get whereH(){ return whereH; },
      get wholeS(){ return wholeS; },
      get winT(){ return winT; },
      get wkO(){ return wkO; },
      get wkS(){ return wkS; },
      get wrapU(){ return wrapU; },
      get x2T(){ return x2T; },
      get x3S(){ return x3S; },
      get zmE(){ return zmE; },
      get zmG(){ return zmG; },
      get zmR(){ return zmR; },
      get zmS(){ return zmS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const CHX = ENG.pt;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => glueP(NB0(String(t))).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const plainT = h => String(h).replace(/<span class="fd">/g, "/").replace(/<[^>]+>/g, "");   /* 1/5, not 15 */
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
  } catch(e){ if(window.__PYQ_DEBUG__) console.error(e); out = ""; }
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
   PICTURES ON THE CARD (tools/pythagoras-quiz/pics.js; shared with the
   worksheet). Every picture is drawn to scale, the same way the teaching
   tool draws it: one shorter side blue, the other orange, the hypotenuse
   purple, the unknown pink, the answer green.
     PY.tri   a triangle (right-angled, from its two shorter sides and an
              orientation, or any triangle from its three sides), with
              labels on its sides, the corners' letters, the right-angle
              mark, angle labels, and sides to click (pick the hypotenuse).
     PY.sqs   the same triangle with a square on each side, an area (or ?)
              inside each square, the side lengths inside the triangle.
     PY.grid  the tilted square on a grid inside its (a + b) square, with
              the four corner triangles to take away.
     PY.puzGeo / PY.puzSVG  the cut-and-move puzzle (Perigal's pieces): four
              pieces and a small square to drag into the square on the
              hypotenuse.
     PY.dots  squares drawn on dot paper, with the box round a tilted one
              and its corner triangles, or a line to build a square on.
     PY.two   two right-angled triangles that share a side.
   A root in a label is drawn, not typed: write it as √41.
   Labels are boxes placed by the side's outward (or inward) normal, so
   the words never touch the lines; the picture is laid out at a trial
   size, labels and all, and the size is searched for so the whole
   picture fills the frame.
   ===================================================================== */
const PY = (() => {
  const COL = { a:"#1d4ed8", b:"#c2410c", c:"#6d28d9", aS:"#2563eb", bS:"#ea580c", cS:"#7c3aed",
    aF:"rgba(37,99,235,.16)", bF:"rgba(234,88,12,.16)", cF:"rgba(124,58,237,.10)", unk:"#db2777", unkF:"rgba(219,39,119,.08)",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", ans:"#15803d", bad:"#dc2626", pick:"#7c3aed", grid:"#e2e8f0", line:"#334155" };
  const KC = { a:COL.a, b:COL.b, c:COL.c, u:COL.unk, k:COL.ink, m:COL.muted, g:COL.ans };
  const KS = { a:COL.aS, b:COL.bS, c:COL.cS, u:COL.unk, k:COL.line, m:COL.soft, g:COL.ans };
  const KF = { a:COL.aF, b:COL.bF, c:COL.cF, u:COL.unkF, k:"rgba(148,163,184,.12)", m:"rgba(148,163,184,.1)", g:"rgba(34,197,94,.14)" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const len = v => Math.hypot(v[0], v[1]);
  const midp = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const cenOf = ps => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pts = ps => ps.map(p => f1(p[0]) + "," + f1(p[1])).join(" ");
  /* rough width of a label at size fs */
  const tw = (s, fs, ui) => { const t = String(s), rt = (t.match(/√/g) || []).length; if(rt) return tw(t.replace(/√/g, ""), fs, ui) + rt * fs * .66 + ((/√([\d.]+)/.exec(t) || ["", ""])[1].match(/1/g) || []).length * fs * .2; const sm = (t.match(/[²′″°√]/g) || []).length, nar = (t.match(/[ .,1il]/g) || []).length; return (t.length - sm - nar) * fs * (ui ? .58 : .56) + sm * fs * .34 + nar * fs * .3; };
  const EDGE = { AB:["A", "B", "C"], BC:["B", "C", "A"], CA:["C", "A", "B"] };
  function outN(p1, p2, cen){
    const d = nrm(sub(p2, p1)); let n = [-d[1], d[0]];
    const m = midp(p1, p2);
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  /* where a w × h box goes so its nearest edge is gap outside (or, with -1, inside) the side */
  function boxBy(p1, p2, cen, w, h, gap, sgn){
    const m = midp(p1, p2), n = mul(outN(p1, p2, cen), sgn || 1);
    const d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + gap;
    return [m[0] + n[0] * d, m[1] + n[1] * d];
  }
  const tx = (x, y, s, fs, col, o) => {
    o = o || {};
    const it = /^[a-zA-Z]$/.test(s) || o.it;
    if(/√/.test(s)){ const m = /^(.*?)√([\d.]+|[a-z])(.*)$/.exec(String(s)); if(m){
      const W = tw(s, fs), a = tw(m[1], fs), n = tw(m[2], fs) + (m[2].match(/1/g) || []).length * fs * .2, k = fs * .56, x0 = x - W / 2 + a, b = y + fs * .34, tp = b - fs * .84, A = `font-size="${f1(fs)}" fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}`;
      return `<g>${m[1] ? `<text x="${f1(x0)}" y="${f1(b)}" text-anchor="end" ${A} xml:space="preserve">${escT(m[1].replace(/ $/, "\u00a0"))}</text>` : ""}<path d="M${f1(x0 + k * .06)} ${f1(b - fs * .26)}l${f1(k * .2)} ${f1(-fs * .07)}l${f1(k * .27)} ${f1(fs * .36)}L${f1(x0 + k)} ${f1(tp)}H${f1(x0 + k + n + fs * .08)}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(1.3, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/><text x="${f1(x0 + k + fs * .03)}" y="${f1(b)}" ${A}${/[a-z]/.test(m[2]) ? ' font-style="italic"' : ""}>${escT(m[2])}</text>${m[3] ? `<text x="${f1(x0 + k + n + fs * .1)}" y="${f1(b)}" ${A} xml:space="preserve">${escT(m[3].replace(/^ /, "\u00a0"))}</text>` : ""}</g>`; } }
    const lu = /^([a-z]) (cm|m)$/.exec(String(s)), body = lu ? `<tspan font-style="italic">${lu[1]}</tspan> ${lu[2]}` : escT(s);
    return `<text x="${f1(x)}" y="${f1(y + fs * .34)}" text-anchor="middle" font-size="${f1(fs)}"${it ? ' font-style="italic"' : ""} fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}${o.cls ? ` class="${o.cls}"` : ""}>${body}</text>`;
  };
  /* turned and flipped as the tool does it: o = { r:degrees, m:mirror first } */
  function orientP(p, o){
    if(!o) return p;
    let x = p[0], y = p[1]; if(o.m) x = -x;
    const a = (o.r || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  }
  /* a right-angled triangle: C the right angle, CA along (h), CB up (v) */
  function rt(h, v, ori){ const P = { C:[0, 0], A:[h, 0], B:[0, v] }; Object.keys(P).forEach(k => { P[k] = orientP(P[k], ori); }); return P; }
  /* any triangle from its three sides: AB along the bottom */
  function bySides(ab, bc, ca, ori){
    const x = (ab * ab + ca * ca - bc * bc) / (2 * ab), y = Math.sqrt(Math.max(0, ca * ca - x * x));
    const P = { A:[0, 0], B:[ab, 0], C:[x, y] }; Object.keys(P).forEach(k => { P[k] = orientP(P[k], ori); }); return P;
  }
  /* the square on the side PQ, outwards (away from R) */
  function sqOut(P, Q, R){
    const d = sub(Q, P); let n = [-d[1], d[0]];
    if((midp(P, Q)[0] - R[0]) * n[0] + (midp(P, Q)[1] - R[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return [P, Q, add(Q, n), add(P, n)];
  }
  /* search the scale: the largest that keeps the whole picture, labels and all, inside the frame */
  function fit(W, H, pad, ext, layout){
    let lo = 1e-3, hi = Math.max(W, H) * 2 / Math.max(1e-6, ext), Lb = null;
    for(let k = 0; k < 28; k++){
      const s = (lo + hi) / 2, L = layout(s), w = L.bb[2] - L.bb[0], h = L.bb[3] - L.bb[1];
      if(w <= W - 2 * pad && h <= H - 2 * pad){ lo = s; Lb = L; } else hi = s;
    }
    const L = Lb || layout(lo);
    L.dx = (W - (L.bb[2] - L.bb[0])) / 2 - L.bb[0]; L.dy = (H - (L.bb[3] - L.bb[1])) / 2 - L.bb[1];
    return L;
  }
  const bbOf = (points, boxes) => {
    const xs = points.map(p => p[0]).concat(boxes.map(b => b[0]), boxes.map(b => b[2])), ys = points.map(p => p[1]).concat(boxes.map(b => b[1]), boxes.map(b => b[3]));
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const extOf = P => { const v = Object.values(P); return Math.max(...v.map(p => p[0])) - Math.min(...v.map(p => p[0])) + Math.max(...v.map(p => p[1])) - Math.min(...v.map(p => p[1])); };
  /* the small square at the right angle */
  function raMark(C, A, B, q){
    const u1 = nrm(sub(A, C)), v1 = nrm(sub(B, C));
    q = Math.min(q, len(sub(A, C)) * .2, len(sub(B, C)) * .2);
    return `<path d="M${f1(C[0] + u1[0] * q)} ${f1(C[1] + u1[1] * q)} L${f1(C[0] + u1[0] * q + v1[0] * q)} ${f1(C[1] + u1[1] * q + v1[1] * q)} L${f1(C[0] + v1[0] * q)} ${f1(C[1] + v1[1] * q)}" fill="none" stroke="#475569" stroke-width="1.8"/>`;
  }

  /* ---------------- the triangle ----------------
     o: { P:{ A, B, C } (maths: y up), ra:"C" (the right angle, or null), labs:{ AB:{ t, c:"a"|"b"|"c"|"u"|"g"|"k", in } },
          L:{ A:"P", … } letters, angs:{ A:{ t, c } }, pick, sel, bad, right (the side to show green once settled),
          W, H, fs, fill, aria, cls } */
  function tri(o){
    o = o || {};
    const W = o.W || 440, H = o.H || 270, P0 = o.P, fs = o.fs || 17, lab = o.labs || {};
    const layout = s => {
      const T = p => [p[0] * s, -p[1] * s];
      const A = T(P0.A), B = T(P0.B), C = T(P0.C), V = { A, B, C }, cen = cenOf([A, B, C]);
      const boxes = [], items = [];
      const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(EDGE).forEach(g => {
        const v = lab[g]; if(!v || v.t == null || v.t === "") return;
        const [p, q] = [V[EDGE[g][0]], V[EDGE[g][1]]], w = tw(v.t, fs);
        const c = boxBy(p, q, cen, w, fs, 6, v.in ? -1 : 1);
        items.push({ t:"lab", at:c, s:v.t, c:KC[v.c || "k"], w:v.w }); box(c, w, fs);
      });
      if(o.L) Object.keys(o.L).forEach(k => { const p = V[k], d = nrm(sub(p, cen)), c = [p[0] + d[0] * fs * 1.05, p[1] + d[1] * fs * 1.05]; items.push({ t:"let", at:c, s:o.L[k] }); box(c, fs * 1.1, fs); });
      if(o.angs) Object.keys(o.angs).forEach(k => {
        const p = V[k], others = Object.keys(V).filter(x => x !== k).map(x => V[x]);
        const b = nrm(add(nrm(sub(others[0], p)), nrm(sub(others[1], p)))), short = Math.min(len(sub(others[0], p)), len(sub(others[1], p)));
        const r = Math.min(24, short * .26), t = o.angs[k].t, w = tw(t, fs * .92), dd = Math.max(r + fs * .85, w * .75 + 6);
        const c = dd < short * .62 ? add(p, mul(b, dd)) : add(p, mul(b, -(fs * .9 + w * .3)));
        items.push({ t:"ang", V:p, P1:others[0], P2:others[1], r, at:c, s:t, col:o.angs[k].c ? KC[o.angs[k].c] : COL.muted }); box(c, w, fs);
      });
      return { A, B, C, V, cen, items, bb:bbOf([A, B, C], boxes) };
    };
    const L = fit(W, H, 6, extOf(P0), layout);
    const m = p => [p[0] + L.dx, p[1] + L.dy];
    const V = { A:m(L.V.A), B:m(L.V.B), C:m(L.V.C) };
    let h = `<svg class="pcPic pyTri${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A triangle")}">`;
    h += `<polygon points="${pts([V.A, V.B, V.C])}" fill="${o.fill || "#f8fafc"}" stroke="none"/>`;
    const sideCol = g => {
      if(o.pick){ if(o.right) return g === o.right ? COL.ans : g === o.sel ? COL.bad : COL.soft; if(o.bad && g === o.sel && g === o.bad) return COL.bad; return g === o.sel ? COL.pick : COL.ink; }
      return lab[g] && lab[g].line ? KS[lab[g].line] : COL.ink;
    };
    const sideW = g => o.pick && (g === o.sel || g === o.right) ? 4.6 : lab[g] && lab[g].bold ? 3.6 : 2.6;
    Object.keys(EDGE).forEach(g => {
      const p = V[EDGE[g][0]], q = V[EDGE[g][1]], dash = lab[g] && lab[g].dash ? ' stroke-dasharray="9 6"' : "";
      h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${sideCol(g)}" stroke-width="${sideW(g)}" stroke-linecap="round"${dash}/>`;
    });
    if(o.ra){ const k = o.ra, oth = Object.keys(V).filter(x => x !== k); h += raMark(V[k], V[oth[0]], V[oth[1]], 15); }
    L.items.forEach(it => {
      const at = m(it.at);
      if(it.t === "lab") h += tx(at[0], at[1], it.s, fs, it.c, { w:it.w });
      else if(it.t === "let") h += tx(at[0], at[1], it.s, fs * 1.02, COL.muted, { it:true });
      else if(it.t === "ang"){
        const Vp = m(it.V), a1 = Math.atan2(m(it.P1)[1] - Vp[1], m(it.P1)[0] - Vp[0]), a2 = Math.atan2(m(it.P2)[1] - Vp[1], m(it.P2)[0] - Vp[0]);
        let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
        const e1 = [Vp[0] + it.r * Math.cos(a1), Vp[1] + it.r * Math.sin(a1)], e2 = [Vp[0] + it.r * Math.cos(a2), Vp[1] + it.r * Math.sin(a2)];
        h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(it.r)} ${f1(it.r)} 0 0 ${d > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${it.col}" stroke-width="2"/>`;
        h += tx(at[0], at[1], it.s, fs * .92, it.col);
      }
    });
    /* sides to click: a wide invisible line */
    if(o.pick) Object.keys(EDGE).forEach(g => {
      const p = V[EDGE[g][0]], q = V[EDGE[g][1]];
      const lockAttr = o.right ? "" : ` tabindex="0" role="button" aria-label="Side ${o.L ? o.L[EDGE[g][0]] + o.L[EDGE[g][1]] : g}"`;
      h += `<g class="tSide${o.right ? " done" : ""}" data-g="${g}"${lockAttr}><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="transparent" stroke-width="30" stroke-linecap="round"/></g>`;
    });
    return h + `</svg>`;
  }

  /* ---------------- the squares on the sides ----------------
     o: { P, ra, sq:{ AB:{ t, k:"a"|"b"|"c"|"u" } }, side:{ AB:{ t, c } } (just inside the square, or on its far edge with far), W, H, fs, aria } */
  function sqs(o){
    const W = o.W || 440, H = o.H || 300, P0 = o.P, fs0 = o.fs || 17, side = o.side || {};
    const SQ0 = {}; Object.keys(EDGE).forEach(g => { if(o.sq[g]) SQ0[g] = sqOut(P0[EDGE[g][0]], P0[EDGE[g][1]], P0[EDGE[g][2]]); });
    const all = Object.values(P0).concat(...Object.values(SQ0));
    const ext = Math.max(...all.map(p => p[0])) - Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[1])) - Math.min(...all.map(p => p[1]));
    const layout = s => {
      const T = p => [p[0] * s, -p[1] * s];
      const V = { A:T(P0.A), B:T(P0.B), C:T(P0.C) }, cen = cenOf([V.A, V.B, V.C]), boxes = [], items = [], sqs = {};
      const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(SQ0).forEach(g => {
        const q = SQ0[g].map(T), L0 = len(sub(q[1], q[0])), cq = cenOf(q), t = o.sq[g].t;
        sqs[g] = q;
        if(t == null || t === "") return;
        let fs = Math.min(fs0 * 1.1, L0 * .5), w = tw(t, fs);
        if(w > L0 * .84){ fs = fs * L0 * .84 / w; w = tw(t, fs); }
        if(fs >= 11){ items.push({ t:"sql", at:cq, s:t, fs, k:o.sq[g].k }); return; }
        /* too small to write in: just past the square's outer edge */
        fs = Math.min(fs0, 15); w = tw(t, fs);
        const n = nrm(sub(cq, midp(q[0], q[1]))), om = midp(q[2], q[3]), d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs / 2 + 5;
        const c = add(om, mul(n, d)); items.push({ t:"sql", at:c, s:t, fs, k:o.sq[g].k, out:true }); box(c, w, fs);
      });
      Object.keys(side).forEach(g => {
        const v = side[g]; if(!v || v.t == null) return;
        const p = V[EDGE[g][0]], q = V[EDGE[g][1]], fs = fs0 * .92, w = tw(v.t, fs);
        /* a side with its square drawn on it: the length goes just inside the square, against the side (inside a thin triangle two lengths would collide) */
        if(o.far && SQ0[g]){ const S = sqs[g], n0 = nrm(sub(cenOf(S), midp(p, q))), om = midp(S[2], S[3]), dd = Math.abs(n0[0]) * w / 2 + Math.abs(n0[1]) * fs / 2 + 5, at = add(om, mul(n0, dd)); items.push({ t:"lab", at, s:v.t, fs, c:KC[v.c || "k"] }); box(at, w, fs); return; }     /* boxes stand on the squares: the length goes on the far edge */
        const inSq = !!SQ0[g] && len(sub(p, q)) > w + 10;
        const c = boxBy(p, q, cen, w, fs, inSq ? 5 : 4, inSq ? 1 : -1);
        items.push({ t:"lab", at:c, s:v.t, fs, c:KC[v.c || "k"] });
      });
      return { V, sqs, items, bb:bbOf([V.A, V.B, V.C].concat(...Object.values(sqs)), boxes) };
    };
    const L = fit(W, H, 6, ext, layout);
    const m = p => [p[0] + L.dx, p[1] + L.dy];
    const V = { A:m(L.V.A), B:m(L.V.B), C:m(L.V.C) };
    if(o.out){ o.out.W = W; o.out.H = H; o.out.at = {}; Object.keys(L.sqs).forEach(g => { o.out.at[g] = m(cenOf(L.sqs[g])); }); o.out.w = {}; Object.keys(L.sqs).forEach(g => { o.out.w[g] = len(sub(L.sqs[g][1], L.sqs[g][0])); }); }
    let h = `<svg class="pcPic pySqs" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A right-angled triangle with a square on each side")}">`;
    Object.keys(L.sqs).forEach(g => { const k = o.sq[g].k; h += `<polygon points="${pts(L.sqs[g].map(m))}" fill="${KF[k]}" stroke="${KS[k]}" stroke-width="2"${k === "u" ? ' stroke-dasharray="7 5"' : ""}/>`; });
    h += `<polygon points="${pts([V.A, V.B, V.C])}" fill="#fff" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if(o.ra){ const k = o.ra, oth = Object.keys(V).filter(x => x !== k); h += raMark(V[k], V[oth[0]], V[oth[1]], 13); }
    L.items.forEach(it => {
      const at = m(it.at);
      if(it.t === "sql") h += tx(at[0], at[1], it.s, it.fs, KC[it.k], { w:800 });
      else h += tx(at[0], at[1], it.s, it.fs, it.c);
    });
    return h + `</svg>`;
  }

  /* ---------------- the tilted square on a grid ----------------
     o: { a, b, t (the tilted square's label), dims, W } — the (a + b) square, its four corner triangles, the tilted square */
  function grid(o){
    const a = o.a, b = o.b, s = a + b, W = o.W || 320, pad = 34, cell = (W - pad * 2) / s, H = W;
    const P = p => [pad + p[0] * cell, H - pad - p[1] * cell];
    let h = `<svg class="pcPic pyGrid" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || `A tilted square on a grid, inside a ${s} by ${s} square`)}">`;
    for(let i = 0; i <= s; i++){
      const x = pad + i * cell, y = pad + i * cell;
      h += `<line x1="${f1(x)}" y1="${pad}" x2="${f1(x)}" y2="${f1(H - pad)}" stroke="${COL.grid}" stroke-width="1"/><line x1="${pad}" y1="${f1(y)}" x2="${f1(W - pad)}" y2="${f1(y)}" stroke="${COL.grid}" stroke-width="1"/>`;
    }
    const corners = [[[0, 0], [b, 0], [0, a]], [[b, 0], [s, 0], [s, b]], [[s, b], [s, s], [a, s]], [[a, s], [0, s], [0, a]]];
    corners.forEach(t => { h += `<polygon points="${pts(t.map(P))}" fill="rgba(100,116,139,.18)" stroke="rgba(100,116,139,.55)" stroke-width="1.2"/>`; });
    const tilt = [[b, 0], [s, b], [a, s], [0, a]].map(P);
    h += `<polygon points="${pts(tilt)}" fill="${COL.cF}" stroke="${COL.cS}" stroke-width="2.4"/>`;
    h += `<rect x="${pad}" y="${pad}" width="${f1(s * cell)}" height="${f1(s * cell)}" fill="none" stroke="${COL.line}" stroke-width="2"/>`;
    if(o.t != null){ const c = cenOf(tilt), fs = Math.min(26, cell * 1.6); h += tx(c[0], c[1], o.t, fs, o.t === "?" ? COL.unk : COL.c, { w:800 }); }
    if(o.dims !== false){
      const fs = 15, tk = (x, y, w, hh) => `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + w)}" y2="${f1(y + hh)}" stroke="${COL.muted}" stroke-width="1.4"/>`;
      const yb = H - pad + 6, xl = pad - 6;
      h += tk(pad, yb, 0, 8) + tk(pad + b * cell, yb, 0, 8) + tk(pad + s * cell, yb, 0, 8);
      h += tx(pad + b * cell / 2, yb + 14, String(b), fs, COL.b) + tx(pad + (b + a / 2) * cell, yb + 14, String(a), fs, COL.a);
      h += tk(xl, H - pad, -8, 0) + tk(xl, H - pad - a * cell, -8, 0) + tk(xl, pad, -8, 0);
      h += tx(xl - 14, H - pad - a * cell / 2, String(a), fs, COL.a) + tx(xl - 14, H - pad - (a + b / 2) * cell, String(b), fs, COL.b);
    }
    return h + `</svg>`;
  }

  /* ---------------- the cut-and-move puzzle ----------------
     perigal(a, b): the square on the longer shorter side cut through its centre into four equal pieces,
     each of which SLIDES (no turning) into a corner of the square on the hypotenuse; the other square fills the middle.
     puzGeo lays it out in px (y down); puzSVG draws it with each piece moved by off[i] (in px). */
  function perigal(a, b){
    const c = Math.hypot(a, b), T = { C:[0, 0], A:[b, 0], B:[0, a] }, dot = (p, q) => p[0] * q[0] + p[1] * q[1], sqOn = (P, Q, I) => sqOut(P, Q, I);
    const cut = (poly, f) => { const out = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], u = f(p), v = f(q); if(u >= -1e-9) out.push(p); if((u > 1e-9 && v < -1e-9) || (u < -1e-9 && v > 1e-9)){ const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return out; };
    const sqA = sqOn(T.C, T.B, T.A), sqB = sqOn(T.C, T.A, T.B), sqC = sqOn(T.A, T.B, T.C), big = b >= a ? "b" : "a", BS = big === "b" ? sqB : sqA, SS = big === "b" ? sqA : sqB, O = midp(BS[0], BS[2]);
    const u = [(T.A[0] - T.B[0]) / c, (T.A[1] - T.B[1]) / c], v = [-u[1], u[0]], pieces = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([su, sv], i) => {
      const poly = cut(cut(BS, p => su * dot(sub(p, O), u)), p => sv * dot(sub(p, O), v)); let K = sqC[0], best = 1e18;
      sqC.forEach(q => { const sc = su * dot(q, u) + sv * dot(q, v); if(sc < best - 1e-9){ best = sc; K = q; } });
      pieces.push({ i, pts:poly, T:sub(K, O) });
    });
    return { T, a, b, c, sqA, sqB, sqC, big, pieces, small:{ pts:SS, T:sub(midp(sqC[0], sqC[2]), midp(SS[0], SS[2])) } };
  }
  function puzGeo(a, b, W, H){
    W = W || 460; H = H || 340;
    const Pg = perigal(a, b), T = Pg.T;
    const all = [T.A, T.B, T.C].concat(Pg.sqA, Pg.sqB, Pg.sqC);
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]), pad = 10;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 + y1 * s;
    const P = p => [ox + p[0] * s, oy - p[1] * s], V = v => [v[0] * s, -v[1] * s];
    const pieces = Pg.pieces.map(pc => ({ pts:pc.pts.map(P), T:V(pc.T) })).concat([{ pts:Pg.small.pts.map(P), T:V(Pg.small.T), small:true }]);
    return { W, H, s, a, b, big:Pg.big, tri:[T.A, T.B, T.C].map(P), sqA:Pg.sqA.map(P), sqB:Pg.sqB.map(P), sqC:Pg.sqC.map(P), pieces,
      tol:Math.max(14, s * Math.min(a, b) * .22) };
  }
  /* st: { off:[[dx, dy] × 5] (px), placed:[bool × 5], sel }; o: { key (all placed, the answer), labels (the areas), numbers (paper: piece numbers), cut (paper: dashed cut lines) } */
  function puzSVG(G, st, o){
    o = o || {};
    const bigK = G.big, smallK = bigK === "a" ? "b" : "a";
    const pcF = ["rgba(234,88,12,.34)", "rgba(234,88,12,.22)", "rgba(234,88,12,.44)", "rgba(234,88,12,.28)"], pcFA = ["rgba(37,99,235,.34)", "rgba(37,99,235,.22)", "rgba(37,99,235,.44)", "rgba(37,99,235,.28)"];
    const fills = bigK === "b" ? pcF : pcFA;
    let h = `<svg class="pcPic pyPuz${o.paper ? " paper" : ""}" viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="${escT(o.aria || "The squares on the sides of a right-angled triangle, cut into pieces")}">`;
    h += `<polygon points="${pts(G.sqC)}" fill="${COL.cF}" stroke="${COL.cS}" stroke-width="2.2" stroke-dasharray="${o.paper ? "none" : "8 5"}"/>`;
    const SA = { a:G.sqA, b:G.sqB };
    ["a", "b"].forEach(k => { h += `<polygon points="${pts(SA[k])}" fill="${o.paper ? KF[k] : "rgba(241,245,249,.7)"}" stroke="${o.cut ? "none" : o.paper ? KS[k] : COL.faint}" stroke-width="${o.paper ? 2 : 1.6}"${o.paper ? "" : ' stroke-dasharray="5 4"'}/>`; });
    h += `<polygon points="${pts(G.tri)}" fill="#fff" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    { const C = G.tri[2]; h += raMark(C, G.tri[0], G.tri[1], 12); }
    if(o.cut){
      /* the two cuts through the centre of the square being cut, drawn for paper */
      /* every edge of the five pieces once (an edge two pieces share would be drawn twice and its dashes would fill in) */
      const seen = new Set(), K = p => `${Math.round(p[0] * 2)},${Math.round(p[1] * 2)}`;
      G.pieces.forEach(pc => pc.pts.forEach((p, j) => {
        const q = pc.pts[(j + 1) % pc.pts.length], k = [K(p), K(q)].sort().join("|");
        if(seen.has(k)) return; seen.add(k);
        h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${COL.ink}" stroke-width="1.5" stroke-dasharray="6 4" stroke-linecap="round"/>`;
      }));
    }
    G.pieces.forEach((pc, i) => {
      const off = o.key ? pc.T : (st && st.off[i]) || [0, 0], done = o.key || (st && st.placed[i]);
      const fill = pc.small ? KF[smallK].replace(".16", ".34") : fills[i % 4], stroke = pc.small ? KS[smallK] : KS[bigK];
      if(o.paper && !o.key){
        if(o.numbers){ const c = cenOf(pc.pts); h += `<text x="${f1(c[0])}" y="${f1(c[1] + 5)}" text-anchor="middle" font-size="14" font-weight="800" fill="${COL.ink}">${pc.small ? "5" : i + 1}</text>`; }
        return;
      }
      const tr = `translate(${f1(off[0])} ${f1(off[1])})`;
      const lab = o.numbers ? (() => { const c = cenOf(pc.pts); return `<text x="${f1(c[0])}" y="${f1(c[1] + 5)}" text-anchor="middle" font-size="14" font-weight="800" fill="${COL.ink}">${pc.small ? "5" : i + 1}</text>`; })() : "";
      h += `<g class="pzP${done ? " placed" : ""}${st && st.sel === i ? " sel" : ""}" data-i="${i}" transform="${tr}"${o.key || o.paper ? "" : ` tabindex="0" role="button" aria-label="${pc.small ? "The small square" : "Piece " + (i + 1)}${done ? ", in place" : ""}"`}>`
        + `<polygon points="${pts(pc.pts)}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>${lab}</g>`;
    });
    if(o.labels && !o.key){
      const L = o.labels, fsl = 16;
      [["a", G.sqA], ["b", G.sqB], ["c", G.sqC]].forEach(([k, q]) => { if(L[k] == null) return; const c = cenOf(q), wl = tw(L[k], fsl) + 10; h += (L[k] && !o.paper ? `<rect class="pzL" x="${f1(c[0] - wl / 2)}" y="${f1(c[1] - fsl * .75)}" width="${f1(wl)}" height="${f1(fsl * 1.5)}" rx="5" fill="#fff" opacity=".9"/>` : "") + `<text x="${f1(c[0])}" y="${f1(c[1] + fsl * .34)}" text-anchor="middle" font-size="${fsl}" font-weight="800" fill="${KC[k === "c" && L.cU ? "u" : k]}" class="pzL" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">${escT(L[k])}</text>`; });
    }
    return h + `</svg>`;
  }

  /* ---------------- squares on dot paper ----------------
     o: { nx, ny (the last dot across and up), u (px between dots), S:[{ p:[x, y], v:[across, up], k, t (its label), side (words on its first side) }], box:[x, y, size] (dashed, round a tilted square), cor: shade the corner triangles of S[0], cells: faint lines too, seg:[[x, y], [x, y], words], num: number the unit } */
  const sqPts = z => { const [x, y] = z.p, [a, b] = z.v; return [[x, y], [x + a, y + b], [x + a - b, y + b + a], [x - b, y + a]]; };
  function dots(o){
    const u = o.u || 34, pad = 16, W = o.nx * u + 2 * pad, H = o.ny * u + 2 * pad, P = p => [pad + p[0] * u, H - pad - p[1] * u]; let h = "";
    if(o.cells) for(let i = 0; i <= Math.max(o.nx, o.ny); i++){ if(i <= o.nx) h += `<line x1="${f1(pad + i * u)}" x2="${f1(pad + i * u)}" y1="${pad}" y2="${f1(H - pad)}" stroke="${COL.grid}" stroke-width="1.2"/>`; if(i <= o.ny) h += `<line y1="${f1(pad + i * u)}" y2="${f1(pad + i * u)}" x1="${pad}" x2="${f1(W - pad)}" stroke="${COL.grid}" stroke-width="1.2"/>`; }
    (o.S || []).forEach((z, i) => {
      const q = sqPts(z); if(o.cor && i === 0){ const xs = q.map(p => p[0]), ys = q.map(p => p[1]), c = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)], [Math.min(...xs), Math.max(...ys)]]; q.forEach((p, j) => { const n = q[(j + 1) % 4], C = c.find(k => (k[0] === p[0] && k[1] === n[1]) || (k[0] === n[0] && k[1] === p[1])); if(C) h += `<polygon points="${pts([p, n, C].map(P))}" fill="rgba(100,116,139,.2)" stroke="rgba(100,116,139,.6)" stroke-width="1.2"/>`; }); }
      h += `<polygon points="${pts(q.map(P))}" fill="${KF[z.k || "a"]}" stroke="${KS[z.k || "a"]}" stroke-width="3" stroke-linejoin="round"/>`;
    });
    if(o.box){ const [x, y, n] = o.box, a = P([x, y + n]); h += `<rect x="${f1(a[0])}" y="${f1(a[1])}" width="${f1(n * u)}" height="${f1(n * u)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-dasharray="7 5"/>`; }
    for(let i = 0; i <= o.nx; i++) for(let j = 0; j <= o.ny; j++){ const p = P([i, j]); h += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="2.7" ry="2.7" fill="#64748b"/>`; }
    if(o.seg){ const [a, b, t] = o.seg, p = P(a), q = P(b); h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${COL.aS}" stroke-width="4" stroke-linecap="round"/>`; if(t){ const c = boxBy(p, q, [p[0], q[1]], tw(t, 17), 17, 6, 1); h += tx(c[0], c[1], t, 17, COL.a); } }
    (o.S || []).forEach(z => { const q = sqPts(z).map(P), c = cenOf(q); if(z.t != null){ const L = Math.hypot(...z.v) * u, fs = Math.min(z.fs || 21, L * .84 / Math.max(.1, tw(z.t, 1))), w = tw(z.t, fs) + 8; h += (o.cells || L > 60 ? `<rect x="${f1(c[0] - w / 2)}" y="${f1(c[1] - fs * .66)}" width="${f1(w)}" height="${f1(fs * 1.32)}" rx="5" fill="#fff" opacity=".88"/>` : "") + tx(c[0], c[1], z.t, fs, KC[z.k || "a"], { w:800 }); } });
    return `<svg class="pcPic pyDots" viewBox="0 0 ${f1(W)} ${f1(H)}" role="img" aria-label="${escT(o.aria || "Squares on dot paper")}" style="--dw:${Math.round(W * (o.big || 1))}px">${h}</svg>`;
  }
  /* ---------------- two right-angled triangles that share a side ----------------
     ABC has its right angle at B, and ACD its right angle at C. o: { ab, bc, cd, lab:{ AB, BC, CD, AC, AD }, L:"ABCD", g: the angle ACD, when it isn’t given as a right angle (drawn without a mark) } */
  function two(o){
    const { ab, bc, cd } = o, ac = Math.hypot(ab, bc), n = o.L || "ABCD", B = [0, 0], A = [0, ab], C = [bc, 0], gz = ((o.g == null ? 90 : o.g) - 90) * Math.PI / 180, d0 = [(A[1] - C[1]) / ac, (C[0] - A[0]) / ac], d = [d0[0] * Math.cos(gz) + d0[1] * Math.sin(gz), d0[1] * Math.cos(gz) - d0[0] * Math.sin(gz)], D = [C[0] + d[0] * cd, C[1] + d[1] * cd], fs = o.fs || 18, W = o.W || 440, H = o.H || 290, lab = o.lab || {};
    const E = { AB:[A, B, C], BC:[B, C, A], AC:[A, C, B], CD:[C, D, A], AD:[A, D, C] }, all = [A, B, C, D];
    const layout = s => { const T = p => [p[0] * s, -p[1] * s], boxes = [], it = [], cen = cenOf(all.map(T)); const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(E).forEach(k => { const v = lab[k]; if(!v) return; const [p, q, r] = E[k].map(T), w = tw(v.t, fs), c = boxBy(p, q, r, w, fs, 6, 1); it.push({ at:c, s:v.t, c:KC[v.c || "k"] }); box(c, w, fs); });
      if(o.nm !== false) all.forEach((p, i) => { const q = T(p), dd = nrm(sub(q, cen)), c = [q[0] + dd[0] * fs * 1.02, q[1] + dd[1] * fs * 1.02]; it.push({ at:c, s:n[i], c:COL.muted, l:1 }); box(c, fs, fs); }); return { it, bb:bbOf(all.map(T), boxes), s }; };
    const ex = all.map(p => p[0]), ey = all.map(p => p[1]), L = fit(W, H, 6, Math.max(...ex) - Math.min(...ex) + Math.max(...ey) - Math.min(...ey), layout), m = p => [p[0] * L.s + L.dx, -p[1] * L.s + L.dy], ln = (p, q, c, w, ds) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${ds ? ` stroke-dasharray="${ds}"` : ""}/>`;
    const V = all.map(m); let h = `<polygon points="${pts([V[0], V[1], V[2]])}" fill="#f8fafc"/><polygon points="${pts([V[0], V[2], V[3]])}" fill="#f1f5f9"/>`;
    Object.keys(E).forEach(k => { const [p, q] = E[k].map(m); h += ln(p, q, lab[k] && lab[k].line ? KS[lab[k].line] : COL.ink, lab[k] && lab[k].line ? 4 : 2.6); });
    h += raMark(V[1], V[0], V[2], 15) + (o.g == null ? raMark(V[2], V[0], V[3], 15) : ""); L.it.forEach(z => { h += tx(z.at[0] + L.dx, z.at[1] + L.dy, z.s, fs, z.c, z.l ? { it:true } : {}); });
    return `<svg class="pcPic pyTwo" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "Two right-angled triangles that share a side")}">${h}</svg>`;
  }
  return { tri, sqs, grid, dots, two, sqPts, perigal, puzGeo, puzSVG, rt, bySides, orientP, sqOut, raMark, fit, EDGE, COL, KC, KS, KF, tw, tx, f1 };
})();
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
    view:o.view || "", askW:o.askW || "", askB:o.askB || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
   WHAT THE FOUR PAPERS SHARE: exact numbers, the pictures on a card (a
   bar cut into parts, a number line, a rectangle on squares), and the
   words. A number is { k, …, q:{ n, d, v } }, kept the way it is written
   (tools/relate/parts.js): FN(3, 4) · MN(1, 1, 2) · DN("0.45") · PCN("45")
   · RN("0.", "3").
   ===================================================================== */
const FX = CHX;
const { lcm, HC, facs, partN, pN, an, cmpQ, fH, mxH, FN, MN, DN, RN, PCN, nmT, nmH, decOf, decT, dotH, N_ } = FX, gcdF = ENG.bits.gcd;
const COLF = { a:"#1d4ed8", aF:"#bfdbfe", b:"#c2410c", bF:"#fed7aa", t:"#0f766e", tF:"#99f6e4", p:"#6d28d9", pF:"#ddd6fe", ok:"#15803d", okF:"#bbf7d0", bad:"#dc2626", badF:"#fecaca", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569", grid:"#cbd5e1" };
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = () => Math.random() < .5;
/* exact arithmetic */
const Rq = (n, d) => rat(n, d == null ? 1 : d), rAdd = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d), rMul = (a, b) => rat(a.n * b.n, a.d * b.d), rDiv = (a, b) => rat(a.n * b.d, a.d * b.n), floQ = r => Math.floor(r.n / r.d + 1e-12), frcQ = r => rSub(r, Rq(floQ(r))), sameQ = (a, b) => a.n === b.n && a.d === b.d, qOf = t => N_(t).q, prop = (n, d) => gcdF(n, d) === 1;
/* a full stop, a comma or a question mark stays on the line of the fraction before it */
const FRP = `<span class="fr"><span class="fn">[^<]*</span><span class="fd">[^<]*</span></span>`, FRSTOP = new RegExp(`((?:<span class="nw">(?:[^<]|${FRP}|<span class="rd">[^<]*</span>)*</span>)|${FRP})([.,?;:]+)`, "g");
function glueP(s){ return String(s).replace(FRSTOP, '<span class="nb">$1$2</span>'); }
/* a value as a whole number, a fraction or a mixed number · as a decimal */
const vH = r => { const h = mxH(r.n, r.d); return r.d > 1 && Math.abs(r.n) > r.d ? `<span class="nw">${h}</span>` : h; }, dH = r => `<span class="nw">${dotH(decT(r))}</span>`, wH = (w, n, d) => n ? `<span class="nw">${w ? vs(w) : ""}${FR(n, d)}</span>` : vs(w), wS = (w, n, d) => n ? w ? `${w} ${n}/${d}` : `${n}/${d}` : String(w), nH = t => nmH(N_(t));
const j3 = (a, op, b) => `<span class="nw">${a} ${op} ${b}</span>`, decOK = (r, k) => { const D = decOf(r); return !D.rep && D.s.length <= (k || 3); };
/* a proper fraction in its simplest form */
const frR = (lo, hi, ok) => { for(let i = 0; i < 4000; i++){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(prop(n, d) && (!ok || ok(n, d))) return [n, d]; } return [1, 2]; };
/* words */
const plainM = h => plainT(String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^")).replace(/\s/g, "");
const listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], partsW = d => partN(d, 2), isA = n => n === 1 ? "is" : "are", SAYS = (who, h) => `${who} says: “${h}”`;
/* a fraction with a box in it, for the words of an answer */
const FRB = (top, bot) => `<span class="fr frT0"><span class="fn">${top}</span><span class="fd">${bot}</span></span>`;

/* ---------- fields and choices ---------- */
/* a fraction, a mixed number or a whole number, in three boxes. ans: an exact value. o: den (it has to be in these parts), mixd (as a mixed number), simp (in simplest form), slips [[value, message], …] */
const Fq = (ans, o) => { o = o || {}; const z = Object.assign({ fr:true, al:"Your answer" }, o); z.slips = (o.slips || []).filter(Boolean).map(([x, m]) => ({ x:typeof x === "number" ? x : x.v, msg:m })).filter(s => isFinite(s.x) && Math.abs(s.x - ans.v) > 1e-9); return F(ans.v, z); };
/* a number; slips as [[value, message], …] */
const Fn = (ans, o, L) => F(ans, Object.assign({ al:"Your answer", slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
/* a line of a form: a choice, the right one first · yes or no · a number · a fraction */
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
/* choices that keep their order: L = [[words, why not]…], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* somebody says something that isn’t right: what went wrong? z: { q, L:[[right reason], [wrong, why]…], w, pic, mq… } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(pick(PEOPLE), z.q)}That isn’t right. What went wrong?`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* statements: is it always true, sometimes true or never true? B[l] = [[words, "a" | "s" | "n"], …] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers of your own." }, o), L.map(z => [z[0], z[1]]), AS_N); };

/* ---------- a number written in a picture: its middle at (x, y) ---------- */
const chW = (t, fs) => [...String(t)].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === "%" ? .85 : c === " " ? .28 : /[−+=<>×÷]/.test(c) ? .62 : /[ilj]/.test(c) ? .3 : /[mwMW]/.test(c) ? .86 : .56), 0) * fs;
const txG = (x, y, t, fs, c, a, cls) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${f1n(fs)}" text-anchor="${a || "middle"}" fill="${c || COLF.ink}"${cls ? ` class="${cls}"` : ""}>${t}</text>`;
function numW(z, fs){ if(z.k === "r") return PY.tw("√" + z.t, fs); if(z.k === "t") return chW(z.t, fs * .8); const s = z.neg || z.k === "f" && z.n < 0 ? chW(MINUS, fs) : 0, fw = (n, d, f) => Math.max(chW(n, f), chW(d, f)) + f * .3; return z.k === "f" ? s + fw(Math.abs(z.n), z.d, fs * .82) : z.k === "m" ? s + chW(z.w, fs) + fs * .08 + fw(z.n, z.d, fs * .74) : chW(nmT(z).replace(/\u0307/g, ""), fs); }
function numG(x, y, z, fs, c, halo){
  if(z.k === "r") return PY.tx(x, y, "√" + z.t, fs, c || COLF.ink);
  if(z.k === "t") return txG(x, y + fs * .28, z.t, fs * .8, c, "middle", "ui");
  const W = numW(z, fs), neg = z.neg || z.k === "f" && z.n < 0, H = halo ? "halo" : ""; let x0 = x - W / 2, h = "";
  const stack = (xa, n, d, f) => { const w = Math.max(chW(n, f), chW(d, f)) + f * .3, m = xa + w / 2; return txG(m, y - f * .28, n, f, c, "middle", H) + txG(m, y + f * .98, d, f, c, "middle", H) + `<line x1="${f1n(xa + 1)}" x2="${f1n(xa + w - 1)}" y1="${f1n(y)}" y2="${f1n(y)}" stroke="${c || COLF.ink}" stroke-width="${f1n(Math.max(1.4, f * .085))}"/>`; };
  if(z.k === "f" || z.k === "m"){ if(neg){ h += txG(x0, y + fs * .34, MINUS, fs, c, "start", H); x0 += chW(MINUS, fs); } if(z.k === "m"){ h += txG(x0, y + fs * .34, z.w, fs, c, "start", H); x0 += chW(z.w, fs) + fs * .08; } return h + stack(x0, Math.abs(z.n), z.d, fs * (z.k === "m" ? .74 : .82)); }
  const t = nmT(z), clean = t.replace(/\u0307/g, ""); h += txG(x, y + fs * .34, clean, fs, c, "middle", H); let i = 0; for(const ch of t){ if(ch === "\u0307"){ const cx = x - W / 2 + chW(clean.slice(0, i - 1), fs) + chW(clean[i - 1], fs) / 2; h += `<circle cx="${f1n(cx)}" cy="${f1n(y - fs * .5)}" r="${f1n(fs * .075)}" fill="${c || COLF.ink}"/>`; } else i++; } return h;
}
const svgQ = (W, H, h, cls, aria, a) => `<svg class="pcPic fqP ${cls || ""}" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${esc(aria || "A picture for this question")}"${a || ""}>${h}</svg>`;

/* ---------- bars. Each: { n of d shaded, W wholes, c, f colours, lab (a number or words in front), g groups of g marked, no: not shaded, on: [parts shaded] } ---------- */
let CLIP = 0;
function barG(x, y, w, h, b){
  const W = b.W || 1, gap = W > 1 ? Math.min(14, w * .025) : 0, uw = (w - gap * (W - 1)) / W, pw = uw / b.d, c = b.c || COLF.a, f = b.f || COLF.aF; let s = "";
  for(let k = 0; k < W; k++){ const X = x + k * (uw + gap); s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(uw)}" height="${f1n(h)}" fill="#fff"/>`;
    const a = b.on ? null : Math.max(0, Math.min(b.d, b.n - k * b.d)); if(b.on) upTo(b.d).forEach(i => { if(b.on.includes(k * b.d + i)) s += `<rect x="${f1n(X + i * pw)}" y="${f1n(y)}" width="${f1n(pw)}" height="${f1n(h)}" fill="${f}"/>`; }); else if(!b.no && a) s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(a * pw)}" height="${f1n(h)}" fill="${f}"/>`;
    for(let i = 1; i < b.d; i++){ const g = b.g && i % b.g === 0; s += `<line x1="${f1n(X + i * pw)}" x2="${f1n(X + i * pw)}" y1="${f1n(y)}" y2="${f1n(y + h)}" stroke="${g ? COLF.ink : c}" stroke-width="${g ? 2.6 : pw < 9 ? .9 : 1.5}"/>`; }
    s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(uw)}" height="${f1n(h)}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>`; }
  return s;
}
function barsQ(L, o){
  o = o || {}; const W = o.W || 440, h = o.h || (L.length > 2 ? 34 : L.length > 1 ? 44 : 54), gy = o.gap || 16, lw = o.lw != null ? o.lw : L.some(b => b.lab) ? Math.max(...L.map(b => b.lab ? typeof b.lab === "string" ? chW(b.lab, 15) + 14 : numW(b.lab, 22) + 16 : 0)) : 4; let y = 8, s = "";
  L.forEach(b => { if(b.lab) s += typeof b.lab === "string" ? txG(lw - 10, y + h / 2 + 5, b.lab, 15, COLF.mut, "end", "ui") : numG(lw / 2 - 2, y + h / 2, b.lab, 22, b.c || COLF.ink); s += barG(lw, y, W - lw - 4, h, b); if(b.under) s += txG(lw + (W - lw) / 2, y + h + 17, b.under, 14, COLF.mut, "middle", "ui"); y += h + gy + (b.under ? 14 : 0); });
  return svgQ(W, y - gy + 8, s, "barsP", o.aria);
}
/* ---------- a number line. o: { a, b, small, big:[values], lab(v), at:[[value, words or a number, colour]], arrow:[value] } ---------- */
function lineG(o, W, y){
  const x0 = 22, x1 = W - 22, X = v => x0 + (v - o.a) / (o.b - o.a) * (x1 - x0), V = x => o.a + (x - x0) / (x1 - x0) * (o.b - o.a); let s = `<line x1="${x0 - 12}" x2="${x1 + 12}" y1="${y}" y2="${y}" stroke="${COLF.line}" stroke-width="3" stroke-linecap="round"/>`;
  if(o.small) for(let i = Math.ceil(o.a / o.small - 1e-6); i * o.small <= o.b + 1e-6; i++) s += `<line x1="${f1n(X(i * o.small))}" x2="${f1n(X(i * o.small))}" y1="${y - 7}" y2="${y + 7}" stroke="${COLF.mut}" stroke-width="1.6"/>`;
  (o.big || upTo(Math.round(o.b - o.a) + 1).map(i => o.a + i)).forEach(v => { s += `<line x1="${f1n(X(v))}" x2="${f1n(X(v))}" y1="${y - 11}" y2="${y + 11}" stroke="${COLF.line}" stroke-width="2.8"/>`; const t = o.lab ? o.lab(v) : vs(v, 3); s += typeof t === "string" ? txG(X(v), y + 30, t, 17, COLF.mut) : numG(X(v), y + 33, t, 17, COLF.mut); });
  return { X, V, s };
}
function lineQ(o){
  const W = o.W || 460, up = (o.at || []).length ? 62 : o.arrow ? 46 : 18, y = up, g = lineG(o, W, y); let s = g.s;
  (o.arrow || []).forEach((v, i) => { const x = g.X(v), c = i ? COLF.b : COLF.p; s += `<path d="M${f1n(x)} ${y - 10}l-8 -13h5v-17h6v17h5z" fill="${c}"/>`; });
  (o.at || []).forEach(([v, t, c]) => { const x = g.X(v); s += `<line x1="${f1n(x)}" x2="${f1n(x)}" y1="${y - 4}" y2="${y - 26}" stroke="${c || COLF.a}" stroke-width="2.4"/><circle cx="${f1n(x)}" cy="${y}" r="5.5" fill="${c || COLF.a}" stroke="#fff" stroke-width="1.6"/>` + (typeof t === "string" ? txG(x, y - 32, t, 18, c || COLF.a) : numG(x, y - 42, t, 19, c || COLF.a)); });
  return svgQ(W, y + 46, s, "lineP", o.aria || "A number line");
}
/* ---------- a rectangle on squares: da rows and db columns in one whole square, H whole squares down and V across, na rows of nb shaded. o.cut: cut at the whole numbers; o.lab: [down, across]; o.hot: [a, b], pink from row a and column b on ---------- */
function rectG(o, x, y, u){
  const { da, db, na, nb } = o, H = o.H || Math.ceil(na / da), V = o.V || Math.ceil(nb / db), w = V * u, h = H * u, px = u / db, py = u / da; let s = `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(w)}" height="${f1n(h)}" fill="#fff"/>`;
  if(!o.no) s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(nb * px)}" height="${f1n(na * py)}" fill="${COLF.aF}"/>`;
  if(o.hot){ const [a0, b0] = o.hot; s += `<rect x="${f1n(x + b0 * px)}" y="${f1n(y + a0 * py)}" width="${f1n((nb - b0) * px)}" height="${f1n((na - a0) * py)}" fill="#fbcfe8"/>`; }
  const L = (x1, y1, x2, y2, c, k, d) => `<line x1="${f1n(x1)}" y1="${f1n(y1)}" x2="${f1n(x2)}" y2="${f1n(y2)}" stroke="${c}" stroke-width="${k}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  if(!o.bare){ for(let i = 1; i < V * db; i++) if(i % db) s += L(x + i * px, y, x + i * px, y + h, "#93a4ba", px < 9 ? .7 : 1.1); for(let j = 1; j < H * da; j++) if(j % da) s += L(x, y + j * py, x + w, y + j * py, "#93a4ba", py < 9 ? .7 : 1.1); }
  for(let i = 0; i <= V; i++) s += L(x + i * u, y, x + i * u, y + h, COLF.line, 2.2, o.bare && i && i < V ? "6 4" : ""); for(let j = 0; j <= H; j++) s += L(x, y + j * u, x + w, y + j * u, COLF.line, 2.2, o.bare && j && j < H ? "6 4" : "");
  if(!o.no) s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(nb * px)}" height="${f1n(na * py)}" fill="none" stroke="${COLF.a}" stroke-width="3"/>`;
  return { s, w, h };
}
function rectQ(o){
  const H = o.H || Math.ceil(o.na / o.da), V = o.V || Math.ceil(o.nb / o.db), u = o.u || Math.min(190, 380 / V, 230 / H), lx = o.lab ? 54 : 6, ly = o.lab ? 40 : 6, g = rectG(Object.assign({}, o, { H, V }), lx, ly, u); let s = g.s;
  if(o.lab){ const [a, b] = o.lab, sa = a.q.v * u, sb = b.q.v * u; s += numG(lx - 24, ly + sa / 2, a, 21, COLF.a) + numG(lx + sb / 2, ly - 20, b, 21, COLF.a); }
  if(o.in) o.in.forEach(([a, b, t, c]) => { s += typeof t === "string" ? txG(lx + b * u, ly + a * u + 7, t, 21, c || COLF.p) : numG(lx + b * u, ly + a * u, t, 19, c || COLF.p); });
  return svgQ(lx + g.w + 8, ly + g.h + 8, s, "rectP", o.aria || "A rectangle on squares");
}
/* ---------- a hundred square with so many hundredths shaded, a column at a time ---------- */
function hundQ(L){ const u = 150, gap = 40; let s = ""; L.forEach((z, k) => { const x = 6 + k * (u + gap), c = u / 10; s += `<rect x="${x}" y="6" width="${u}" height="${u}" fill="#fff"/>`; const full = Math.floor(z.n / 10), r = z.n % 10; if(full) s += `<rect x="${x}" y="6" width="${full * c}" height="${u}" fill="${z.f || COLF.aF}"/>`; if(r) s += `<rect x="${x + full * c}" y="6" width="${c}" height="${r * c}" fill="${z.f || COLF.aF}"/>`; for(let i = 1; i < 10; i++) s += `<path d="M${x + i * c} 6v${u}M${x} ${6 + i * c}h${u}" stroke="#93a4ba" stroke-width="1"/>`; s += `<rect x="${x}" y="6" width="${u}" height="${u}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>`; if(z.lab) s += txG(x + u / 2, u + 26, z.lab, 16, COLF.mut, "middle", "ui"); }); return svgQ(12 + L.length * u + (L.length - 1) * gap, u + 34, s, "hundP", "Squares cut into hundredths"); }
/* ---------- an addition pyramid: each brick is the sum of the two under it. rows from the top, null for an empty brick, "?" for the one to find ---------- */
function pyrQ(R){ const bw = 104, bh = 52, W = R.length * (bw + 6) + 10; let s = ""; R.forEach((r, i) => { const x0 = (W - r.length * (bw + 6) + 6) / 2, y = 6 + i * (bh + 6); r.forEach((z, j) => { const x = x0 + j * (bw + 6), qm = z === "?"; s += `<rect x="${f1n(x)}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${qm ? "#fdf2f8" : z ? "#eff6ff" : "#fff"}" stroke="${qm ? "#db2777" : COLF.soft}" stroke-width="${qm ? 2.6 : 1.8}"${z || qm ? "" : ' stroke-dasharray="6 4"'}/>` + (qm ? txG(x + bw / 2, y + bh / 2 + 9, "?", 27, "#db2777") : z ? numG(x + bw / 2, y + bh / 2, z, 24, COLF.ink) : ""); }); }); return svgQ(W, 6 + R.length * (bh + 6) + 2, s, "pyrP", "A pyramid of bricks"); }
/* what a calculator shows */
const calcScr = (top, res) => `<span class="cscr"><span>${top}</span><b>${res}</b></span>`;
/* the boards of the four tools, in the parts a question uses */
/* the four teaching tools, as the model’s panel names them */
const VIEW = {};
/* =====================================================================
   A FRACTION IN ITS OWN BOXES: the whole number, the top and the bottom.
   What is typed is kept as one string, "2 3/4", and read by readNum. A
   whole answer can be typed in the first box as well (2 3/4, 2.75).
   ===================================================================== */
const frOf = raw => { const t = String(raw == null ? "" : raw), m = /^(.*?)(?:\s|^)([^\s/]*)\/([^\s/]*)$/.exec(t); return m ? { w:m[1].trim(), n:m[2], d:m[3] } : { w:t, n:"", d:"" }; };
const frJ = p => p.n || p.d ? `${p.w} ${p.n}/${p.d}`.trim() : p.w;
function frBox(s, i, lock, m){
  const f = s.fields[i], v = frOf(s.vals[i]), al = esc(f.al || "Your answer"), one = (k, x, c, lab) => `<input class="cell ans ${c}${m || ""}" data-fr="${i}" data-p="${k}" inputmode="${k === "w" ? "decimal" : "numeric"}" maxlength="${k === "w" ? 9 : 4}" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(x)}"${lock ? " readonly" : ""} aria-label="${al}: ${lab}">`;
  return `<span class="frI${lock ? " done" : ""}">${f.noW ? "" : one("w", v.w, "frW", "the whole number")}<span class="frS">${one("n", v.n, "frN", "the top number")}<i class="frL"></i>${one("d", v.d, "frD", "the bottom number")}</span></span>`;
}
function bindFr(card, it, s){
  const sel = i => [...card.querySelectorAll(`[data-fr="${i}"]`)], put = i => { const p = { w:"", n:"", d:"" }; sel(i).forEach(e => { p[e.dataset.p] = e.value.trim(); }); s.vals[i] = frJ(p); };
  card.querySelectorAll("[data-fr]:not([readonly])").forEach(inp => {
    const i = +inp.dataset.fr, k = inp.dataset.p, go = z => { const e = sel(i).find(x => x.dataset.p === z); if(e){ e.focus(); e.select(); } return !!e; };
    inp.addEventListener("focus", () => { lastInput = sel(i)[0]; Calc.paint(); if(inp.classList.contains("wrong")) setTimeout(() => { if(document.activeElement === inp) inp.select(); }, 0); });
    inp.addEventListener("input", () => { put(i); sel(i).forEach(e => e.classList.remove("right", "wrong")); });
    inp.addEventListener("keydown", e => {
      const a0 = inp.selectionStart === 0 && inp.selectionEnd === 0, aZ = inp.selectionStart === inp.value.length;
      if(e.key === "/" && k === "n" || e.key === "ArrowDown" && k === "n" || e.key === " " && k === "n"){ e.preventDefault(); go("d"); }
      else if(e.key === "ArrowUp" && k === "d"){ e.preventDefault(); go("n"); }
      else if((e.key === " " || e.key === "ArrowRight" && aZ) && k === "w"){ e.preventDefault(); go("n"); }
      else if(e.key === "/" && k === "w"){ e.preventDefault(); const t = inp.value.trim().split(/\s+/), n = sel(i).find(x => x.dataset.p === "n"); if(n && !n.value){ n.value = t.pop() || ""; inp.value = t.join(" "); put(i); } go("d"); }
      else if(e.key === "ArrowLeft" && a0 && k !== "w"){ e.preventDefault(); go("w"); }
      else if(e.key === "Backspace" && !inp.value && k !== "w"){ e.preventDefault(); go(k === "d" ? "n" : "w"); }
      else if(e.key === "Enter"){ e.preventDefault(); if(isDone(s)){ next(); return; } if(k === "n" && inp.value && !(sel(i).find(x => x.dataset.p === "d") || {}).value){ go("d"); return; } nextBox(card, s, inp); }
    });
  });
}
/* Enter: on to the next empty box, or check */
function nextBox(card, s, inp){ const A = [...card.querySelectorAll("input:not([readonly])")], ix = e => +(e.dataset.fr != null ? e.dataset.fr : e.dataset.v), me = ix(inp), ne = A.slice(A.indexOf(inp) + 1).find(e => ix(e) !== me && empty(s.vals[ix(e)])); if(ne) ne.focus(); else check(); }
/* =====================================================================
   MARKING A FRACTION. The same amount written another way is right, unless
   the question says how to write it; then it is a nudge, which is free.
   ===================================================================== */
function markF(f, raw){
  if(!f.fr && !f.test) return markNum(f, raw);
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const t = String(raw).trim(); if(/(^|\s)\//.test(t) || /\/$/.test(t)) return { invalid:"A fraction needs a number on the top and one on the bottom." };
  const r = readNum(t); if(r.err) return { invalid:r.err === "zero" ? "The bottom of a fraction can’t be 0: you can’t cut a whole into no parts." : f.fr ? "Type a whole number, a top and a bottom. Leave out what you don’t need." : PARSE_MSG[r.err] || PARSE_MSG.num };
  const two = /\s\d+\/\d+$/.test(t), pt = two ? +t.match(/\s(\d+)\/(\d+)$/)[1] / +t.match(/\/(\d+)$/)[1] : 0;
  if(f.test){ const z = f.test(r, t); if(z === true) return { ok:true }; return z && z.nudge ? { nudge:z.nudge } : z && z.invalid ? { invalid:z.invalid } : { ok:false, why:z || null }; }
  if(eqv(r.x, f.ans)){
    if(f.den && !(r.frac && r.fd === f.den)) return { nudge:f.denN || `That is the same amount. Now write it in ${partsW(f.den)}.` };
    if(two && pt >= 1) return { nudge:"That is the right amount, but the fraction part makes another whole. Put it with the wholes." };
    if(f.mixd && r.frac && !two && Math.abs(r.fn) > r.fd) return { nudge:"That is the same amount. Now write it as a mixed number." };
    if(f.imp && !(r.frac && !two)) return { nudge:"That is the same amount. Now write it with no whole number in front." };
    if(f.simp && r.frac && (gcdQ(r.fn, r.fd) > 1)) return { nudge:"That is the same amount. Now write it in its simplest form." };
    return { ok:true };
  }
  if(!r.frac && r.dpW >= 1 && Math.abs(r.x - f.ans) <= .51 * Math.pow(10, -r.dpW)) return { nudge:"That has been rounded. A fraction is exact: write it as a fraction." };
  const sl = (f.slips || []).find(o => Math.abs(r.x - o.x) <= 1e-6 * Math.max(1, Math.abs(o.x))); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
/* numbers that a student finds: they are tested together. chk([{ x, frac, fn, fd, raw }]) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; return it; };
function markMake(it, s){
  const one = s.fields.map((f, i) => { const raw = s.vals[i]; if(empty(raw)) return { invalid:PARSE_MSG.vals }; const t = String(raw).trim(); if(f.fr && (/(^|\s)\//.test(t) || /\/$/.test(t))) return { invalid:"A fraction needs a number on the top and one on the bottom." }; const r = readNum(t); if(r.err) return { invalid:r.err === "zero" ? "The bottom of a fraction can’t be 0." : "Type a number in every box." }; return Object.assign({ raw:t, two:/\s\d+\/\d+$/.test(t) }, r); });
  const bad = one.find(r => r.invalid); if(bad) return bad; const c = s.chk(one);
  return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : c && c.invalid ? { invalid:c.invalid } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* =====================================================================
   AN ANSWER THAT IS MADE (bd): one board, four ways
     bar   shade the parts of a bar: click them, or press and slide
     line  put numbers on a number line
     ord   click cards in order, the smallest first
     rect  drag the corner of a rectangle on squares
   What is made is tested (chk), never compared with ours. sol is one that
   works, shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"", W:460 }, z))), s = it.steps[0]; if(s.mode === "bar") s.on = (s.on0 || []).slice(); if(s.mode === "line") s.at = fixAt(s); if(s.mode === "ord") s.seq = []; if(s.mode === "rect") s.R = s.R0 ? s.R0.slice() : [1, 1]; s.sel1 = null; it.calc = false; return it; };
/* numbers that are on the line already, and stay there (fix) */
const fixAt = s => s.X.map((z, i) => s.fix && s.fix[i] != null ? s.fix[i] : null), isFx = (s, i) => !!(s.fix && s.fix[i] != null), nT = z => z.k === "t" ? z.t : z.k === "r" ? "√" + z.t : nmT(z);
const barB = s => { const W = s.wh || 1, gap = W > 1 ? 14 : 0, x = 8, w = (s.W - 16 - gap * (W - 1)) / W, N = s.d * W, rows = 1; return { W, gap, x, y:14, w, h:74, pw:w / s.d, N, H:102, xy:i => { const k = Math.floor(i / s.d); return [x + k * (w + gap) + (i % s.d) * (w / s.d), 14]; }, rows }; };
const lineB = s => { const y = 150, H = 196, x0 = 30, x1 = s.W - 30, X = v => x0 + (v - s.a) / (s.b - s.a) * (x1 - x0), V = x => s.a + (x - x0) / (x1 - x0) * (s.b - s.a); return { y, H, x0, x1, X, V, tray:i => [s.W * (i + 1) / (s.X.length + 1), 30] }; };
/* where the labels stand: on the line under their numbers, and higher when they would cover each other */
function lineSpots(s, at){ const g = lineB(s), P = s.X.map((z, i) => ({ i, on:at[i] != null, x:at[i] == null ? g.tray(i)[0] : g.X(at[i]), y:30, w:numW(z, 21) + 18 })), L = P.filter(p => p.on).sort((a, b) => a.x - b.x), rows = [[], []]; L.forEach(p => { const cx = clamp(p.x, p.w / 2 + 3, s.W - p.w / 2 - 3); let r = rows.findIndex(R => R.every(q => Math.abs(q.cx - cx) > (q.w + p.w) / 2 + 4)); if(r < 0) r = 1; p.cx = cx; p.y = r ? 78 - 21 : 110 - 5; p.r = r; rows[r].push(p); }); P.forEach(p => { if(!p.on) p.cx = p.x; }); return P; }
const pillG = (p, z, c, sel, fx) => `<g${fx ? "" : ` class="bdH" data-h="${p.i}" tabindex="0" role="slider"`} aria-label="${esc(nT(z))}" transform="translate(${f1n(p.cx)} ${f1n(p.y)})"><rect x="${f1n(-p.w / 2)}" y="-20" width="${f1n(p.w)}" height="40" rx="11" fill="${c[1]}" stroke="${c[0]}" stroke-width="${sel ? 3.4 : 2.2}"/>${numG(0, 0, z, 21, c[0])}</g>`;
const GCOL = ["#475569", "#f1f5f9"], PCOL = [["#1d4ed8", "#eff6ff"], ["#c2410c", "#fff7ed"], ["#6d28d9", "#f5f3ff"], ["#0f766e", "#f0fdfa"]];
function bdG(s){
  const done = isDone(s), ok = !!s.last; let h = "";
  if(s.mode === "bar"){ const g = barB(s), on = done && !ok ? s.sol : s.on, c = done ? [COLF.ok, COLF.okF] : s.mk ? [COLF.bad, COLF.badF] : [COLF.a, COLF.aF];
    for(let k = 0; k < g.W; k++) h += `<rect x="${f1n(g.x + k * (g.w + g.gap))}" y="${g.y}" width="${f1n(g.w)}" height="${g.h}" fill="#fff"/>`;
    upTo(g.N).forEach(i => { const [x, y] = g.xy(i); h += `<rect class="bdP" data-i="${i}" x="${f1n(x)}" y="${y}" width="${f1n(g.pw)}" height="${g.h}" fill="${on.includes(i) ? c[1] : "#fff"}"/>`; });
    for(let k = 0; k < g.W; k++){ const X = g.x + k * (g.w + g.gap); for(let i = 1; i < s.d; i++){ const G2 = s.g && i % s.g === 0; h += `<line x1="${f1n(X + i * g.pw)}" x2="${f1n(X + i * g.pw)}" y1="${g.y}" y2="${g.y + g.h}" stroke="${G2 ? COLF.ink : c[0]}" stroke-width="${G2 ? 3 : 1.5}"/>`; } h += `<rect x="${f1n(X)}" y="${g.y}" width="${f1n(g.w)}" height="${g.h}" rx="3" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`; }
    if(s.cur != null && !done){ const [x, y] = g.xy(s.cur); h += `<rect x="${f1n(x + 2)}" y="${y + 2}" width="${f1n(g.pw - 4)}" height="${g.h - 4}" fill="none" stroke="#f59e0b" stroke-width="3"/>`; }
    return h; }
  if(s.mode === "line"){ const g = lineB(s), at = done && !ok ? s.X.map(z => z.q.v) : s.at; h += lineG({ a:s.a, b:s.b, small:s.small, big:s.big, lab:s.lab }, s.W, g.y).s.replace(/^/, "");
    lineSpots(s, at).forEach(p => { const z = s.X[p.i], bad = !done && s.mk && s.mk[p.i] === false, c = done ? [COLF.ok, "#f0fdf4"] : bad ? [COLF.bad, "#fef2f2"] : isFx(s, p.i) ? GCOL : PCOL[p.i % 4]; if(p.on) h += `<line x1="${f1n(p.x)}" x2="${f1n(p.x)}" y1="${f1n(p.y + 20)}" y2="${g.y}" stroke="${c[0]}" stroke-width="2.2"/><circle cx="${f1n(p.x)}" cy="${g.y}" r="6" fill="${c[0]}" stroke="#fff" stroke-width="1.8"/>`; }); lineSpots(s, at).forEach(p => { const z = s.X[p.i], bad = !done && s.mk && s.mk[p.i] === false; h += pillG(p, z, done ? [COLF.ok, "#f0fdf4"] : bad ? [COLF.bad, "#fef2f2"] : isFx(s, p.i) ? GCOL : PCOL[p.i % 4], s.sel1 === p.i, isFx(s, p.i)); });
    return h; }
  /* a rectangle */
  const u = rectB(s).u, R = done && !ok ? s.sol : s.R, B = rectB(s), g = rectG({ da:s.da, db:s.db, na:R[0], nb:R[1], H:s.H, V:s.V }, B.x, B.y, u); h += done || s.mk ? g.s.split(COLF.aF).join(done ? COLF.okF : COLF.badF).split(`stroke="${COLF.a}"`).join(`stroke="${done ? COLF.ok : COLF.bad}"`) : g.s;
  const L = [DN(dT3(R[0] / s.da)), DN(dT3(R[1] / s.db))], fm = s.fr ? [xq(rat(R[0], s.da)), xq(rat(R[1], s.db))] : L, cx = B.x + R[1] / s.db * u, cy = B.y + R[0] / s.da * u; h += numG(B.x - 27, B.y + (cy - B.y) / 2, fm[0], 19, done ? COLF.ok : COLF.a) + numG(B.x + (cx - B.x) / 2, B.y - (s.fr ? 27 : 18), fm[1], 19, done ? COLF.ok : COLF.a);
  if(!done) h += `<g class="bdH" data-h="0" tabindex="0" role="slider" aria-label="The corner of the rectangle. Use the arrow keys."><circle cx="${f1n(cx)}" cy="${f1n(cy)}" r="12" fill="${COLF.a}" stroke="#fff" stroke-width="3"/><path d="M${f1n(cx - 5)} ${f1n(cy + 1)}l5 5l5 -5M${f1n(cx + 1)} ${f1n(cy - 5)}l5 5" fill="none" stroke="#fff" stroke-width="0"/></g>`;
  return h;
}
const dT3 = v => String(r6(v)), xq = r => { const w = floQ(r), n = r.n - w * r.d; return r.d === 1 ? DN(String(r.n)) : w ? MN(w, n, r.d) : FN(r.n, r.d); };
const rectB = s => { const u = Math.min((s.W - 80) / s.V, 250 / s.H), w = u * s.V; return { u, x:Math.max(56, (s.W - w) / 2 + 16), y:s.fr ? 54 : 40, w, h:u * s.H, Ht:(s.fr ? 64 : 50) + u * s.H + 8 }; };
const bdH = s => s.mode === "bar" ? barB(s).H : s.mode === "line" ? lineB(s).H : rectB(s).Ht;
function bdMsg(s){
  if(s.say) return `<b class="nSay">${s.say}</b>`;
  if(s.mode === "bar") return s.on.length ? `<b>${s.on.length}</b> of the ${s.d * (s.wh || 1)} parts ${isA(s.on.length)} shaded.` : "Click the parts, or press and slide.";
  if(s.mode === "line"){ const k = s.at.filter(v => v == null).length; return k ? s.X.length === 1 || s.fix ? "Drag it onto the line." : `Drag ${k === s.X.length ? "each one" : k === 1 ? "the last one" : `the other ${wordN(k)}`} onto the line.` : "Drag one again to move it."; }
  if(s.mode === "rect") return s.ask || "Drag the corner.";
  return "";
}
const nmHR = z => z.k === "t" ? `<span class="oW">${z.t}</span>` : z.k === "r" ? RAD(z.t) : FX.nmH(z);
/* cards in order: the ones not used yet, then the row they make */
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].q.v - s.L[b].q.v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(nmT(s.L[i]))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${nmH(s.L[i])}</button>`;
  const nmH = nmHR, nmT = nT; return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
}
const bdHTML = (it, s) => { const done = isDone(s); if(s.mode === "ord") return `<div class="plotQ ordQ${done ? " done" : ""}" id="ordQ">${ordHTML(s)}</div>`;
  return `<div class="plotQ bdQ m-${s.mode}${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${s.W} ${f1n(bdH(s))}" role="group"${s.mode === "bar" && !done ? ' tabindex="0"' : ""} aria-label="${esc({ bar:"A bar to shade. Use the arrow keys and the space bar.", line:"A number line. Drag each number onto it, or use the arrow keys.", rect:"Squares. Drag the corner of the rectangle, or use the arrow keys." }[s.mode])}"><g id="bdG">${bdG(s)}</g>${done ? "" : `<rect id="bdHit" width="${s.W}" height="${f1n(bdH(s))}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${bdMsg(s)}</span>${s.mode === "rect" ? "" : `<button type="button" class="plotX" id="bdC">Clear</button>`}</div>`}</div>`; };
function bindBd(s){
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const svg = $("bdS"), G1 = $("bdG"), Ht = bdH(s); let D = null;
  const draw = keep => { G1.innerHTML = bdG(s); $("bdM").innerHTML = bdMsg(s); if(keep != null){ const e = G1.querySelector(`[data-h="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.W, r.height / Ht); return [(e.clientX - r.left - (r.width - s.W * z) / 2) / z, (e.clientY - r.top - (r.height - Ht * z) / 2) / z]; };
  const partAt = p => { const g = barB(s); if(p[1] < g.y - 6 || p[1] > g.y + g.h + 6) return null; for(let i = 0; i < g.N; i++){ const [x] = g.xy(i); if(p[0] >= x && p[0] < x + g.pw) return i; } return null; };
  const pillAt = p => { let b = null; lineSpots(s, s.at).forEach(q => { if(isFx(s, q.i)) return; const dx = Math.max(Math.abs(p[0] - q.cx) - q.w / 2, 0), dy = Math.max(Math.abs(p[1] - q.y) - 20, 0), d = Math.hypot(dx, dy); if(d < 14 && (!b || d < b[1])) b = [q.i, d]; if(q.on){ const e = Math.hypot(p[0] - q.x, p[1] - lineB(s).y); if(e < 18 && (!b || e < b[1])) b = [q.i, e]; } }); return b ? b[0] : null; };
  const corner = () => { const B = rectB(s); return [B.x + s.R[1] / s.db * B.u, B.y + s.R[0] / s.da * B.u]; };
  const snapV = v => { const z = s.snap ? Math.round(v / s.snap) * s.snap : v; return r6(clamp(z, s.a, s.b)); };
  const setPart = (i, on) => { const k = s.on.indexOf(i); if(on && k < 0) s.on.push(i); if(!on && k >= 0) s.on.splice(k, 1); };
  const grab = p => s.mode === "bar" ? partAt(p) : s.mode === "line" ? pillAt(p) : Math.hypot(p[0] - corner()[0], p[1] - corner()[1]) < 34 || inRect(p) ? 0 : null;
  const inRect = p => { const B = rectB(s); return p[0] > B.x - 4 && p[0] < B.x + B.w + 14 && p[1] > B.y - 4 && p[1] < B.y + B.h + 14; };
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), h = grab(p); if(h == null){ if(s.mode === "line" && s.sel1 != null && Math.abs(p[1] - lineB(s).y) < 46){ s.at[s.sel1] = snapV(lineB(s).V(p[0])); s.sel1 = null; s.mk = null; s.say = ""; draw(); } return; }
    e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} s.mk = null; s.say = "";
    if(s.mode === "bar"){ D = { on:!s.on.includes(h), last:h }; setPart(h, D.on); s.cur = null; draw(); }
    else if(s.mode === "line"){ const q = lineSpots(s, s.at)[h]; D = { h, dx:(s.at[h] == null ? q.cx : q.x) - p[0], from:p, mv:false }; svg.classList.add("drag"); }
    else { D = { h:0 }; svg.classList.add("drag"); toR(p); }
  });
  const toR = p => { const B = rectB(s), nb = clamp(Math.round((p[0] - B.x) / B.u * s.db), 1, s.V * s.db), na = clamp(Math.round((p[1] - B.y) / B.u * s.da), 1, s.H * s.da); if(na !== s.R[0] || nb !== s.R[1]){ s.R = [na, nb]; draw(); } };
  svg.addEventListener("pointermove", e => {
    const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = grab(p) != null ? s.mode === "bar" ? "pointer" : "grab" : ""; return; }
    if(s.mode === "bar"){ const i = partAt(p); if(i != null && i !== D.last){ const a = Math.min(i, D.last), b = Math.max(i, D.last); for(let k = a; k <= b; k++) setPart(k, D.on); D.last = i; draw(); } }
    else if(s.mode === "rect") toR(p);
    else { if(!D.mv && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 6) return; D.mv = true; s.sel1 = null; const v = snapV(lineB(s).V(p[0] + D.dx)); if(v !== s.at[D.h]){ s.at[D.h] = v; draw(); } }
  });
  const up = () => { const d = D; D = null; svg.classList.remove("drag"); if(d && s.mode === "line" && !d.mv){ s.sel1 = s.sel1 === d.h ? null : d.h; s.say = s.sel1 == null ? "" : "Now click where it goes on the line."; draw(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on something to move works the picture; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && grab(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => {
    const dir = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1 }[e.key]; s.say = "";
    if(s.mode === "bar"){ const N = s.d * (s.wh || 1); if(dir){ e.preventDefault(); s.cur = clamp((s.cur == null ? (dir > 0 ? -1 : 1) : s.cur) + dir, 0, N - 1); draw(); } else if((e.key === " " || e.key === "Enter") && s.cur != null){ e.preventDefault(); e.stopPropagation(); s.mk = null; setPart(s.cur, !s.on.includes(s.cur)); draw(); } return; }
    const h = e.target.closest && e.target.closest("[data-h]"); if(!h || !dir) return; e.preventDefault(); s.mk = null;
    if(s.mode === "line"){ const i = +h.dataset.h; s.at[i] = snapV((s.at[i] == null ? (s.snap ? s.a : (s.a + s.b) / 2) : s.at[i]) + dir * (s.snap || (s.b - s.a) / 100)); draw(i); }
    else { const v = e.key === "ArrowUp" || e.key === "ArrowDown"; s.R = [clamp(s.R[0] + (v ? dir : 0), 1, s.H * s.da), clamp(s.R[1] + (v ? 0 : dir), 1, s.V * s.db)]; draw(0); }
  });
  if($("bdC")) $("bdC").addEventListener("click", () => { if(s.mode === "bar") s.on = []; else s.at = fixAt(s); s.sel1 = null; s.mk = null; s.say = ""; s.cur = null; draw(); });
}
function markBd(it, s){
  const bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "bar"){ if(!s.on.length) return { invalid:"Shade some parts first." }; const c = s.chk(s.on.length, s.on); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; s.mk = 1; return bad(c); }
  if(s.mode === "line"){ if(s.at.some(v => v == null)) return { invalid:s.X.length === 1 || s.fix ? "Drag the marker onto the line first." : "Put every number on the line first." };
    const tol = s.tol || 1e-6, mk = s.X.map((z, i) => Math.abs(s.at[i] - z.q.v) <= tol + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; const z = s.X[w], v = s.at[w]; return bad(s.whyX && s.whyX(w, v) || `${nmHR(z)} is further to the ${v < z.q.v ? "right" : "left"}.`); }
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:"Click every card, the smallest first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmHR(sq[k - 1])} isn’t less than ${nmHR(sq[k])}.`); }
  const [a, b] = s.R, c = s.chk(a, b); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; s.mk = 1; return bad(c);
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field && !r.field.fr) && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span>${f.fr ? frBox({ fields:s.rows.map(z => z.field), vals:s.vals }, i, lock, m) : `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="${f.neg ? "text" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">`}${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 18 : 26);
    return `<div class="fmR${gph ? " gph" : long ? " long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""}" role="group" aria-label="${esc(plainT(r.lab))}"><span class="fmL">${r.lab}</span><span class="fmB" style="--n:${r.opts.length}">${r.opts.map(z => { const on = s.picks[i] === z[0], k = lock && r.ans === z[0] ? " right" : on ? m : ""; return `<button class="cfB${on ? " on" : ""}${k}" type="button" data-cf="${i}|${z[0]}" aria-pressed="${on}"${lock ? " disabled" : ""}${gph ? ` aria-label="${esc(z[1].name || "A graph")}"` : ""}>${typeof z[1] === "string" ? `<span>${NB(z[1])}</span>` : z[1].svg}</button>`; }).join("")}</span></div>`; }).join("")}${s.tip && !lock ? `<div class="typeHint">${s.tip}</div>` : ""}</div>`;
}
function markForm(it, s){
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markF(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* =====================================================================
   AN ANSWER THAT IS TAPPED (pk): squares of a grid, ends of a tree, faces
   to paint. G = { W, H, bg, C:[{ x, y, w, h, al, r }], top(i) } · chk(on) →
   true, a message, or { nudge } · sol: one that works
   ===================================================================== */
const PKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "pk", Object.assign({ why:o.why, on:[], say:"", what:["square", "squares"] }, z))); it.steps[0].on = (z.on0 || []).slice(); it.calc = false; return it; };
/* just these, and no others */
const onlyC = (sol, w, extra, miss) => on => { const S = new Set(sol), x = on.filter(i => !S.has(i)).length, m = sol.filter(i => !on.includes(i)).length; if(!x && !m) return true; const a = x ? `${cap(wordN(x))} of the ${w[1]} you chose ${x === 1 ? "doesn’t" : "don’t"} count.` : "", b = m ? `${x ? "And there" : "There"} ${m === 1 ? "is one more" : `are ${wordN(m)} more`} to find.` : ""; return `${a} ${b} ${x && extra ? extra : m && miss ? miss : ""}`.replace(/\s+/g, " ").trim(); };
/* a row of things to paint: T = words on them */
const rowPk = (T, o) => { o = o || {}; const w = o.w || 40, h = o.h || 46, g = o.g == null ? 6 : o.g, per = o.per || T.length, R = Math.ceil(T.length / per), W = per * (w + g) - g + 12, C = T.map((t, i) => ({ x:6 + (i % per) * (w + g) + (Math.floor(i / per) === R - 1 && T.length % per ? (per - T.length % per) * (w + g) / 2 : 0), y:6 + Math.floor(i / per) * (h + g), w, h, r:9, al:String(t) })); return { W, H:R * (h + g) - g + 12, bg:"", C, top:i => o.art ? o.art(C[i].x + w / 2, C[i].y + h / 2, i) : txG(C[i].x + w / 2, C[i].y + h / 2 + 7, T[i], o.fs || 21, COLF.ink) }; };
function pkG(s){
  const G = s.G, done = isDone(s), ok = !!s.last, on = new Set(s.on), sol = new Set(done && !ok ? s.sol : s.on); let h = G.bg + (G.over ? G.over([...sol], done ? 2 : s.mk ? 3 : 1) : ""), t = "";
  G.C.forEach((c, i) => { const O = on.has(i), z = sol.has(i), st = done ? z ? 2 : O ? 3 : 0 : O ? s.mk && s.mk.has(i) ? 3 : 1 : 0, K = (c.K || [["#94a3b8", "#fff"], [COLF.a, COLF.aF], KOK, KBAD])[st], a = `fill="${K[1]}" stroke="${K[0]}" stroke-width="${st ? 3 : 1.4}"`; h += c.d ? `<path d="${c.d}" ${a} stroke-linejoin="round"/>` : `<rect x="${f1n(c.x + (st ? 1.5 : 0))}" y="${f1n(c.y + (st ? 1.5 : 0))}" width="${f1n(c.w - (st ? 3 : 0))}" height="${f1n(c.h - (st ? 3 : 0))}" rx="${c.r || 0}" ${a}/>`;
    if(st && c.w > 26) t += `<path d="${st === 3 ? `M${f1n(c.x + c.w - 13)} ${f1n(c.y + 5)}l7 7m0 -7l-7 7` : `M${f1n(c.x + c.w - 14)} ${f1n(c.y + 9)}l3 3.500 5.500 -7`}" fill="none" stroke="${K[0]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; });
  if(G.frame) h += `<rect x="${G.frame[0]}" y="${G.frame[1]}" width="${G.frame[2]}" height="${G.frame[3]}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`;
  G.C.forEach((c, i) => { t += G.top(i); }); if(s.cur != null && !done){ const c = G.C[s.cur]; t += c.d ? `<path d="${c.d}" fill="none" stroke="#f59e0b" stroke-width="4.500"/>` : `<rect x="${f1n(c.x + 2)}" y="${f1n(c.y + 2)}" width="${f1n(c.w - 4)}" height="${f1n(c.h - 4)}" rx="${c.r || 0}" fill="none" stroke="#f59e0b" stroke-width="3.400"/>`; }
  return h + t;
}
const pkMsg = s => s.say ? s.say : s.on.length ? s.one ? "Tap another one to change it." : `<b>${s.on.length}</b> ${s.on.length === 1 ? s.what[0] : s.what[1]} chosen.` : s.how || "Tap to choose. Tap again to take it back.";
const pkHTML = (it, s) => { const done = isDone(s); return `<div class="plotQ bdQ m-pk${done ? " done" : ""}" style="--pkW:${Math.round(s.G.W * (s.big || 1.16))}px"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${f1n(s.G.W)} ${f1n(s.G.H)}" role="group"${done ? "" : ' tabindex="0"'} aria-label="${esc(s.aria || "Things to choose. Use the arrow keys to move and the space bar to choose.")}"><g id="bdG">${pkG(s)}</g></svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${pkMsg(s)}</span><button type="button" class="plotX" id="bdC">Clear</button></div>`}</div>`; };
function bindPk(s){
  const svg = $("bdS"), G1 = $("bdG"), C = s.G.C, draw = () => { G1.innerHTML = pkG(s); $("bdM").innerHTML = pkMsg(s) + (s.cur != null ? `<span class="srO"> ${esc(C[s.cur].al)}${s.on.includes(s.cur) ? ", chosen" : ""}</span>` : ""); }; let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.G.W, r.height / s.G.H), x = (e.clientX - r.left - (r.width - s.G.W * z) / 2) / z, y = (e.clientY - r.top - (r.height - s.G.H * z) / 2) / z; const i = C.findIndex(c => c.hit ? c.hit(x, y) : x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); return i < 0 ? null : i; };
  const set = (i, on) => { const k = s.on.indexOf(i); if(on && k < 0){ if(s.one) s.on.length = 0; if(s.max && s.on.length >= s.max) return; s.on.push(i); } if(!on && k >= 0) s.on.splice(k, 1); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const i = at(e); if(i == null) return; if(e.pointerType === "mouse"){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} } s.mk = null; s.cur = null; D = { on:!s.on.includes(i), last:i, id:i, touch:e.pointerType !== "mouse", x:e.clientX, y:e.clientY }; if(!D.touch){ set(i, D.on); draw(); } });
  svg.addEventListener("pointermove", e => { if(!D){ if(e.pointerType === "mouse") svg.style.cursor = at(e) != null ? "pointer" : ""; return; } if(D.touch) return; const i = at(e); if(i != null && i !== D.last){ set(i, D.on); D.last = i; draw(); } });
  /* a finger taps; when it moves it scrolls the page */
  svg.addEventListener("pointerup", e => { if(D && D.touch && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 12){ set(D.id, D.on); draw(); } D = null; }); svg.addEventListener("pointercancel", () => { D = null; });
  svg.addEventListener("keydown", e => {
    const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key];
    if(d){ e.preventDefault(); if(s.cur == null) s.cur = 0; else { const a = C[s.cur], ax = a.x + a.w / 2, ay = a.y + a.h / 2; let b = null; C.forEach((c, i) => { if(i === s.cur) return; const dx = c.x + c.w / 2 - ax, dy = c.y + c.h / 2 - ay, f = dx * d[0] + dy * d[1], o = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if(f < 3) return; const v = f + o * 3; if(!b || v < b[1]) b = [i, v]; }); if(b) s.cur = b[0]; } draw(); }
    else if((e.key === " " || e.key === "Enter") && s.cur != null){ e.preventDefault(); e.stopPropagation(); s.mk = null; set(s.cur, !s.on.includes(s.cur)); draw(); }
  });
  $("bdC").addEventListener("click", () => { s.on = []; s.mk = null; s.cur = null; draw(); });
}
function markPk(it, s){
  if(!s.on.length) return { invalid:s.none || `Choose at least one ${s.what[0]} first.` }; const c = s.chk(s.on.slice().sort((a, b) => a - b)); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; if(c && c.invalid) return { invalid:c.invalid };
  s.mk = s.uniq === false ? s.max ? new Set(s.on) : null : new Set(s.on.filter(i => !s.sol.includes(i))); return { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
/* =====================================================================
   NUMBERS TYPED WHERE THEY GO: boxes that stand on a picture (over). at:
   the middle of each box, in the picture's own measure
   ===================================================================== */
const OVQ = (o, fields, P, at) => { const it = NUMQ(o, fields, "@0@"); it.steps[0].over = { P, at }; it.calc = !!o.calc; return it; };
const overH = (s, box) => { const { P, at } = s.over; return `<div class="ovq" style="--ow:${Math.round(P.W * 1.12)}px">${svgQ(P.W, P.H, P.s, "ovP", P.aria)}${at.map(([x, y], i) => `<span class="ovB${s.fields[i].fr ? " fr1" : ""}" style="left:${(x / P.W * 100).toFixed(2)}%;top:${(y / P.H * 100).toFixed(2)}%">${box(i)}</span>`).join("")}</div>`; };
/* =====================================================================
   WHAT THE FIVE PAPERS SHARE. A length is on an edge, in cm; an area is
   inside a shape, in cm². The first side is blue, the second orange, the
   third purple; what is missing is pink; an answer is green.
   ===================================================================== */
const KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"];
Object.assign(VIEW, { hb:"How Big Is the Square?", ss:"Squares on the Sides", ms:"The Missing Square", cr:"Is the Corner Right?", sc:"The Short Cut" });
const tQ = eng => (mq, o) => mqOf(eng, Object.assign({}, mq), Object.assign({ view:VIEW[eng] }, o)), hbQ = tQ("hb"), ssQ = tQ("ss"), msQ = tQ("ms"), crQ = tQ("cr"), scQ = (mq, o) => tQ("sc")(mq, Object.assign({ askB:"Show the picture", askW:"Stuck? See the right-angled triangle." }, o));
const sq2 = v => r6(v * v), rt_ = v => r6(Math.sqrt(v)), isRt = v => Math.abs(Math.sqrt(v) * 100 - Math.round(Math.sqrt(v) * 100)) < 1e-7, flr = v => Math.floor(Math.sqrt(v) + 1e-9), nP = v => vs(v, 4);
const A_ = v => `<span class="nb">${nP(v)} cm²</span>`, Lc = (v, u) => `<span class="nb">${nP(v)} ${u || "cm"}</span>`, x2 = t => `<span class="nw">${t}<sup>2</sup></span>`, RZ = `<span class="rz">√</span>`, rH = v => isRt(v) ? nP(rt_(v)) : RZ + RAD(nP(v)), rC = (v, u) => `<span class="nw">${rH(v)} ${u || "cm"}</span>`, rT = v => isRt(v) ? nP(rt_(v)) : "√" + nP(v), d1 = v => (Math.round(v * 10 + 1e-9) / 10).toFixed(1), dpT = (v, k) => rd(v, k).toFixed(k);
const eqL = (...L) => `<span class="wkL">${L.map(t => `<span class="nw">${t}</span>`).join("")}</span>`, it_ = t => `<i class="lv">${t}</i>`, xx = (s, op) => `<span class="nw">${nP(s)} × ${nP(s)} = ${nP(sq2(s))}</span>`;
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const COLW = ["blue", "orange", "purple"], KW = ["a", "b", "c"], TURN = [0, 25, -30, 90, 115, 150, 180, 205, -65], SWT = { r:0, fl:false }, turn = () => ({ r:pick(TURN), fl:half() }), nm1 = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
const TRIADS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]], VTX = ["PQR", "XYZ", "KLM", "DEF", "RST", "ABC"];
/* whole sides whose third side isn't whole */
const PR = [[4, 5], [2, 3], [5, 6], [3, 7], [4, 7], [6, 7], [5, 8], [3, 5], [4, 6], [6, 5], [7, 4], [5, 7], [8, 5], [3, 6]], LG = [[7, 3], [6, 4], [9, 5], [8, 3], [9, 4], [8, 5], [10, 7], [7, 5], [6, 5], [10, 4]];

/* ---------- a triangle, turned as the tool turns it. z = { a, b (the two shorter sides, or any two), g (the angle between them, 90), r, fl, sl:[words on each side], al:[words in each square], u: which one is missing, L:"CAB" letters, W, H } ---------- */
const triV = z => { const D = Math.PI / 180, r = z.r || 0, g = z.g == null ? 90 : z.g, f = z.fl ? -1 : 1; return { C:[0, 0], A:[f * z.a * Math.cos(r * D), z.a * Math.sin(r * D)], B:[f * z.b * Math.cos((r + g) * D), z.b * Math.sin((r + g) * D)] }; }, EK = ["CA", "BC", "AB"];
function triP(z){
  const P = triV(z), k = i => z.u === i ? "u" : KW[i], ra = z.g == null || z.g === 90 ? "C" : null, L = z.L ? { C:z.L[0], A:z.L[1], B:z.L[2] } : null, aria = z.aria || (ra ? "A right-angled triangle" : "A triangle") + (z.al ? " with a square on each side" : "");
  if(z.al){ const sq = {}, side = {}; EK.forEach((e, i) => { if(z.al[i] !== false) sq[e] = { t:z.al[i], k:k(i) }; if(z.sl && z.sl[i]) side[e] = { t:z.sl[i], c:k(i) }; }); return PY.sqs({ P, ra, sq, side, W:z.W || 440, H:z.H || 330, fs:z.fs || 19, aria, out:z.out, far:z.far }); }
  const labs = {}; EK.forEach((e, i) => { if(z.sl && z.sl[i] != null) labs[e] = { t:z.sl[i], c:z.pl ? "k" : k(i), line:z.pl ? null : k(i), bold:!z.pl }; });
  return PY.tri({ P, ra:z.nora ? null : ra, labs, L, W:z.W || 420, H:z.H || 250, fs:z.fs || 20, aria, angs:z.angs });
}
const cmT = v => v == null ? null : v === "?" ? "?" : `${nP(v)} cm`, caT = v => v == null ? null : v === "?" ? "?" : `${nP(v)} cm²`, rcT = v => `${rT(v)} cm`;
/* the plain triangle for Medium and Spicy, and the squares for Sweet and Mild: A = [area, area], u: which one is missing */
const sidesP = (A, u, o) => { o = o || {}; const T = [A[0], A[1], r6(A[0] + A[1])]; return triP(Object.assign({ a:Math.sqrt(A[0]), b:Math.sqrt(A[1]), sl:T.map((v, i) => i === u ? o.v || "?" : rcT(v)), u, pl:0 }, o)); };
const areasP = (A, u, o) => { const T = [A[0], A[1], r6(A[0] + A[1])]; return triP(Object.assign({ a:Math.sqrt(A[0]), b:Math.sqrt(A[1]), al:T.map((v, i) => i === u ? "?" : caT(v)), u }, o || {})); };
/* the same turned triangle for the tool and the card */
const MQT = (q, t) => Object.assign({}, q, { r:t.r, fl:t.fl });

/* ---------- a side to tap ---------- */
const SBAR = [["#0f172a", "#0f172a"], ["#7c3aed", "#7c3aed"], ["#15803d", "#15803d"], ["#dc2626", "#dc2626"]];
function sidePk(z){
  const P0 = triV(z), W = z.W || 420, H = z.H || 260, V0 = [P0.C, P0.A, P0.B], xs = V0.map(p => p[0]), ys = V0.map(p => p[1]), pad = 34, s = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs)), (H - 2 * pad) / (Math.max(...ys) - Math.min(...ys))), ox = W / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * s, oy = H / 2 + (Math.max(...ys) + Math.min(...ys)) / 2 * s, T = p => [ox + p[0] * s, oy - p[1] * s], [C, A, B] = V0.map(T), E = [[C, A, B], [C, B, A], [A, B, C]], NM = ["the first side", "the second side", "the third side"];
  const right = z.g == null || z.g === 90, bg = `<polygon points="${[C, A, B].map(p => p.map(f1n).join(",")).join(" ")}" fill="#f8fafc"/>${right ? PY.raMark(C, A, B, 19) : ""}`;
  const L = z.L ? [C, A, B].map((p, i) => { const c = [(C[0] + A[0] + B[0]) / 3, (C[1] + A[1] + B[1]) / 3], d = Math.hypot(p[0] - c[0], p[1] - c[1]); return PY.tx(p[0] + (p[0] - c[0]) / d * 19, p[1] + (p[1] - c[1]) / d * 19, z.L[i], 20, "#64748b", { it:true }); }).join("") : "";
  return { W, H, bg:bg + L, C:E.map(([p, q], i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / d * 2.4, (q[0] - p[0]) / d * 2.4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return { x:m[0] - 1, y:m[1] - 1, w:2, h:2, al:NM[i], K:SBAR, d:`M${f1n(p[0] + n[0])} ${f1n(p[1] + n[1])}L${f1n(q[0] + n[0])} ${f1n(q[1] + n[1])}L${f1n(q[0] - n[0])} ${f1n(q[1] - n[1])}L${f1n(p[0] - n[0])} ${f1n(p[1] - n[1])}Z`, hit:(x, y) => { const t = ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / d / d; if(t < .06 || t > .94) return false; return Math.hypot(x - p[0] - t * (q[0] - p[0]), y - p[1] - t * (q[1] - p[1])) < 17; } }; }), top:() => "" };
}
/* ---------- dots to tap: a square is made of its four corners ---------- */
function dotPk(nx, ny, o){
  o = o || {}; const u = o.u || 46, pad = 20, W = nx * u + 2 * pad, H = ny * u + 2 * pad, C = [], XY = []; for(let j = ny; j >= 0; j--) for(let i = 0; i <= nx; i++){ XY.push([i, j]); C.push({ x:pad + i * u - 13, y:H - pad - j * u - 13, w:26, h:26, al:`the dot ${i} across and ${j} up`, K:[["#64748b", "#64748b"], ["#1d4ed8", "#1d4ed8"], ["#15803d", "#15803d"], ["#dc2626", "#dc2626"]] }); }
  C.forEach(c => { const x = c.x + 13, y = c.y + 13; c.d = `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z`; c.hit = (px, py) => Math.hypot(px - x, py - y) < u * .46; });
  let bg = ""; if(o.cells) for(let i = 0; i <= Math.max(nx, ny); i++){ if(i <= nx) bg += `<path d="M${pad + i * u} ${pad}V${H - pad}" stroke="#e2e8f0" stroke-width="1.2"/>`; if(i <= ny) bg += `<path d="M${pad} ${pad + i * u}H${W - pad}" stroke="#e2e8f0" stroke-width="1.2"/>`; }
  bg += `<path d="M${pad} ${H - 5}h${u}m-6 -3.500l6 3.500l-6 3.500" stroke="#64748b" stroke-width="1.600" fill="none"/>` + txG(pad + u + 8, H - 1, "1 cm", 13, "#475569", "start", "ui");
  return { W, H:H + 2, XY, bg, C, top:() => "", over:(on, st) => { if(on.length < 2) return ""; const P = ordP(on.map(i => XY[i])).map(p => `${pad + p[0] * u},${H - pad - p[1] * u}`).join(" "), K = [["#2563eb", "rgba(37,99,235,.16)"], ["#15803d", "rgba(34,197,94,.18)"], ["#dc2626", "rgba(220,38,38,.12)"]][st - 1]; return `<polygon points="${P}" fill="${on.length > 2 ? K[1] : "none"}" stroke="${K[0]}" stroke-width="3" stroke-linejoin="round"/>`; } };
}
/* corners in order round the middle · what four corners make: { ok, A } */
function ordP(P){ const c = [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; return P.slice().sort((p, q) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(q[1] - c[1], q[0] - c[0])); }
function quadOf(P){ const O = ordP(P), E = O.map((p, i) => { const q = O[(i + 1) % 4]; return [q[0] - p[0], q[1] - p[1]]; }), L = E.map(e => e[0] * e[0] + e[1] * e[1]), D = E.map((e, i) => e[0] * E[(i + 1) % 4][0] + e[1] * E[(i + 1) % 4][1]); return { eq:L.every(v => v === L[0]), ra:D.every(v => v === 0), A:L[0], ok:L.every(v => v === L[0]) && D.every(v => v === 0), up:E[0][0] === 0 || E[0][1] === 0 }; }
/* across and up for an area on dots, both more than 0 for a tilted one */
const waysOf = A => { const o = []; for(let a = 1; a * a <= A; a++) for(let b = 0; b <= a; b++) if(a * a + b * b === A) o.push([a, b]); return o; };
/* four dots for a square of area T. tilt: it has to be tilted */
function dotsQ(o, T, nx, ny, w, z){
  z = z || {}; const G = dotPk(nx, ny, { cells:z.cells, u:z.u }), [a, b] = w, x0 = Math.floor((nx - (a + b)) / 2) + b, y0 = Math.floor((ny - (a + b)) / 2), S = PY.sqPts({ p:[x0, y0], v:[a, b] }), at = p => G.XY.findIndex(q => q[0] === p[0] && q[1] === p[1]), sol = S.map(at);
  return PKQ(o, { G, sol, what:["dot", "dots"], how:"Tap four dots: the corners of your square.", big:z.big || 1.05, uniq:false, max:4, none:"Tap four dots first: the corners of your square.", chk:on => {
    if(on.length !== 4) return { invalid:on.length < 4 ? `A square has four corners. Tap ${wordN(4 - on.length)} more.` : "A square has only four corners. Tap a dot again to take it back." };
    const q = quadOf(on.map(i => G.XY[i])); if(!q.ok) return { nudge:q.eq ? "The sides are equal, but the corners aren’t right angles. Try again." : "That isn’t a square yet. All four sides have to be the same length, with right angles at the corners." };
    if(q.A !== T) return `Your square is ${A_(q.A)}.`; if(z.tilt && q.up) return { nudge:"The area is right. This time, make one that is tilted." }; return true; } });
}
/* ---------- a root on a card or on a line ---------- */
const rCard = n => ({ k:"r", t:nP(n), A:n, q:{ n:Math.round(Math.sqrt(n) * 1e7), d:1e7, v:Math.sqrt(n) } }), nCard = v => DN(String(v));
/* ---------- exact: the number under the root sign · and about how much, to dp places ---------- */
const rootQ = (o, n, slips, z) => { z = z || {}; const f = Fn(n, { al:"The number under the root sign", w:"sm" }, slips); return NUMQ(o, z.dp == null ? [f] : [f, Fn(rd(Math.sqrt(n), z.dp), { al:"As a decimal", w:"sm", dp:z.dp }, z.sl)], `<span class="ansW">${z.lab || "Exactly:"}</span> ${RAD("@0@")}<span class="unitS">${z.u || "cm"}</span>${z.dp == null ? "" : `<span class="ansW mid">${z.lab2 || "About:"}</span> @1@<span class="unitS">${z.u || "cm"}</span>`}`); };
const areaF = (v, L, o) => Fn(v, Object.assign({ unit:"cm²", al:"The area in square centimetres" }, o || {}), L), sideF = (v, L, o) => Fn(v, Object.assign({ unit:"cm", al:"The length in centimetres" }, o || {}), L);
/* a line of somebody's working, on a card to tap */
const supS = t => String(t).replace(/(^|[^a-z])x(?![a-z])/g, '$1<tspan font-style="italic">x</tspan>').split(/\^2/).map((p, i, A) => i < A.length - 1 ? `${p}<tspan dy="-.42em" font-size=".66em">2</tspan><tspan dy=".28em">\u200a</tspan>` : p).join("");
const linePk = (T, o) => { const w = (o && o.w) || 400, h = 46, g = 8, n = T.length; return { W:w + 52, H:n * (h + g) - g + 12, bg:T.map((t, i) => txG(20, 6 + i * (h + g) + h / 2 + 6, i + 1, 17, "#64748b", "middle", "ui")).join(""), C:T.map((t, i) => ({ x:40, y:6 + i * (h + g), w, h, r:10, al:`line ${i + 1}: ${t.replace(/\^2/g, " squared")}` })), top:i => txG(58, 6 + i * (h + g) + h / 2 + 7, supS(T[i]), 21, "#0f172a", "start") }; };
/* the board is a triangle's strips: two areas end to end, or one laid on the other */
const sumH = (hy, S, A, B) => hy ? `<span class="nw">${nP(A)} + ${nP(B)} = ${nP(S)}</span>` : `<span class="nw">${nP(S)} ${MINUS} ${nP(A)} = ${nP(B)}</span>`;
/* boxes standing on the squares themselves: fields for some of the three squares, words in the others */
function onSqQ(o, z, F3){
  const out = {}, svg = triP(Object.assign({ W:460, H:360, far:true }, z, { al:F3.map((f, i) => f ? "" : z.al[i]), out })), at = [], F_ = []; F3.forEach((f, i) => { if(f){ at.push(out.at[EK[i]]); F_.push(f); } });
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""), it = OVQ(o, F_, { W:460, H:z.H || 360, s:inner, aria:"A right-angled triangle with a square on each side. Type the areas in the squares." }, at); it.pic = ""; it.same = false; return it;
}

/* =====================================================================
   THE CUT-AND-MOVE PUZZLE goes first, then the question about it. Drag
   the pieces (or Tab and Enter) into the square on the hypotenuse.
   ===================================================================== */
const withPuz = (it, a, b, q, labels) => { it.puz = { a, b, off:upTo(5).map(() => [0, 0]), placed:upTo(5).map(() => false), done:false, helped:false, msg:null }; it.qPuz = q; it.puzLabels = labels; it.puzG = PY.puzGeo(a, b, 460, 350); return it; };
const puzOpen = it => !!(it.puz && !it.puz.done && !it.settled), puzO = it => ({ labels:it.puzLabels, aria:"The squares on the sides of a right-angled triangle. Drag the pieces into the purple square." });
const puzIn = it => `<div class="puzIn">${PY.puzSVG(it.puzG, it.puz, puzO(it))}</div>`, puzEnd = it => `<div class="qPic puzDone">${PY.puzSVG(it.puzG, null, Object.assign(puzO(it), { key:true }))}</div>`, puzN = it => `<b>${it.puz.placed.filter(Boolean).length}</b> of 5 in place`;
const puzCard = it => `<div class="qBody puzzle"><div class="qText">${it.qPuz}</div>${puzIn(it)}<div class="puzBar"><span class="puzCount">${puzN(it)}</span><button class="puzHelp" type="button" id="puzHelp">Show me</button></div><div class="fb" id="fb" aria-live="polite"></div></div>`;
function puzFinish(it){ const P = it.puz; P.done = true; P.msg = null; if(!P.helped && !P.keyed) confetti(.45); paint(); setPrompt(P.helped ? "The pieces fill the purple square. Now the question." : "<b>It fits!</b> No gaps, and nothing left over. Now the question.", P.helped ? "hint" : "good"); focusAnswer(); }
function puzRedraw(){ const it = cur(), box = $("qCard").querySelector(".puzIn"); if(!box) return; box.outerHTML = puzIn(it); $("qCard").querySelector(".puzCount").innerHTML = puzN(it); bindPuz(); }
function puzPlace(i, force){
  const it = cur(), P = it.puz, G = it.puzG, T = G.pieces[i].T, o = P.off[i];
  if(force || Math.hypot(o[0] - T[0], o[1] - T[1]) <= G.tol){ P.off[i] = T.slice(); P.placed[i] = true; if(force) P.keyed = true; P.msg = null; }
  else P.msg = G.pieces.some((pc, j) => j !== i && Math.hypot(o[0] - (pc.T[0] + pc.pts[0][0] - G.pieces[i].pts[0][0]), o[1] - (pc.T[1] + pc.pts[0][1] - G.pieces[i].pts[0][1])) < G.tol * 2) ? "That place is for another piece. Try a different corner: the pieces slide, and never turn." : null;
  if(P.placed.every(Boolean)) return puzFinish(it); puzRedraw(); setPrompt(P.msg || "", P.msg ? "hint" : "");
}
function bindPuz(){
  const it = cur(), P = it.puz, svg = $("qCard").querySelector(".puzIn svg"), G = it.puzG; if(!svg) return; let D = null;
  const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x:0, y:0 }; };
  const lim = (i, o) => { const Z = G.pieces[i].pts, c = [Z.reduce((a, p) => a + p[0], 0) / Z.length, Z.reduce((a, p) => a + p[1], 0) / Z.length]; return [clamp(c[0] + o[0], 4, G.W - 4) - c[0], clamp(c[1] + o[1], 4, G.H - 4) - c[1]]; };
  svg.querySelectorAll(".pzP:not(.placed)").forEach(g => {
    const i = +g.dataset.i, put = () => g.setAttribute("transform", `translate(${f1n(P.off[i][0])} ${f1n(P.off[i][1])})`);
    g.addEventListener("pointerdown", e => { e.preventDefault(); const p = at(e); D = { i, x:p.x, y:p.y, o:P.off[i].slice() }; try{ g.setPointerCapture(e.pointerId); } catch(z){} g.classList.add("drag"); });
    g.addEventListener("pointermove", e => { if(!D || D.i !== i) return; const p = at(e); P.off[i] = lim(i, [D.o[0] + p.x - D.x, D.o[1] + p.y - D.y]); put(); });
    const up = () => { if(!D || D.i !== i) return; D = null; g.classList.remove("drag"); puzPlace(i); }; g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
    g.addEventListener("keydown", e => { const mv = { ArrowLeft:[-6, 0], ArrowRight:[6, 0], ArrowUp:[0, -6], ArrowDown:[0, 6] }[e.key]; if(mv){ e.preventDefault(); P.off[i] = lim(i, [P.off[i][0] + mv[0], P.off[i][1] + mv[1]]); put(); } else if(e.key === "Enter" || e.key === " "){ e.preventDefault(); puzPlace(i, true); const n = $("qCard").querySelector(".pzP:not(.placed)"); if(n) n.focus({ preventScroll:true }); } });
  });
  $("puzHelp").onclick = () => {
    if(P.done || P.anim) return; P.helped = true; P.anim = true; const from = P.off.map(o => o.slice()), t0 = performance.now(), dur = reduceMotion ? 0 : 1200;
    (function step(now){ const k = dur ? clamp((now - t0) / dur, 0, 1) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; G.pieces.forEach((pc, i) => { if(!P.placed[i]) P.off[i] = [0, 1].map(j => from[i][j] + (pc.T[j] - from[i][j]) * e); }); const box = $("qCard").querySelector(".puzIn"); if(box && cur() === it) box.querySelectorAll(".pzP").forEach(g => { const o = P.off[+g.dataset.i]; g.setAttribute("transform", `translate(${f1n(o[0])} ${f1n(o[1])})`); }); if(k < 1 && cur() === it) return requestAnimationFrame(step); P.anim = false; P.placed = P.placed.map(() => true); if(cur() === it) puzFinish(it); else P.done = true; })(t0);
  };
}
/* =====================================================================
   FIND A SIDE. Three squares, and one is missing. Find how big it is
   first: join the two smaller ones, or take one from the biggest. Then
   ask how long its side is.
   ===================================================================== */
const TR3 = { sweet:[[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 9, 15]], mild:[[9, 12, 15], [8, 15, 17], [12, 16, 20], [12, 5, 13], [15, 20, 25], [24, 7, 25]] }, sA = v => v * v;
const sdQ = (level, A, miss, t, o) => msQ(MQT({ tab:2, k:"sd", l:level === "sweet" ? "sweet" : "mild", A, miss }, t), Object.assign({ start:"wh", stop:"sq", help:["wh", "sq"], land:"sd", only:["wh", "sq", "ar", "sd"] }, o)), fsT = level => level === "sweet" ? SWT : turn();
const HYW = (A, u) => `The missing square is the biggest, so it is made of the other two: ${nP(A[0])} + ${nP(A[1])} = ${nP(r6(A[0] + A[1]))} ${u || "cm"}².`, SHW = (S, B, u) => `The missing square is only a part of the biggest one, so take the other away: ${nP(S)} ${MINUS} ${nP(B)} = ${nP(r6(S - B))} ${u || "cm"}².`;
const hyT = (a, b, u) => `The shorter sides are ${Lc(a, u)} and ${Lc(b, u)}.`, shT = (c, a, u) => `The hypotenuse is ${Lc(c, u)}, and another side is ${Lc(a, u)}.`;
/* ---------- the missing square ---------- */
function fsArea(level){
  let A = pick({ sweet:[[9, 16], [36, 64], [16, 20], [25, 40], [10, 15], [30, 45], [64, 36]], mild:[[28, 36], [17, 45], [24, 50], [32, 19], [55, 26], [49, 15]], medium:[[12.5, 20], [7.5, 30], [18.4, 31.6]] }[level]); if(half()) A = [A[1], A[0]]; const S = r6(A[0] + A[1]), miss = half() ? 2 : level === "sweet" ? 1 : rnd(0, 1), t = fsT(level), T = [A[0], A[1], S], K = [0, 1, 2].filter(i => i !== miss).map(i => T[i]);
  return NUMQ(msQ(MQT({ tab:1, k:"ar", l:level === "sweet" ? "sweet" : "mild", A, miss }, t), { cat:"py-farea", key:"ar" + S + miss, q:"How big is the missing square on this right-angled triangle?", start:"wh", stop:level === "sweet" ? "st" : "wh", help:["wh", "st"], land:"ar", only:["wh", "st", "ar", "ck"], pic:areasP(A, miss, t), calc:false, why:() => (miss === 2 ? HYW(A) : SHW(S, T[1 - miss])).replace(/= ([\d.\u2009]+) cm²/, "= <b>$1 cm²</b>") }),
    [areaF(T[miss], miss === 2 ? [[Math.abs(A[0] - A[1]), "You took one from the other. The missing square faces the right angle, so it is made of both of them."], [S / 2, "It is as big as both of them together, not halfway between."]] : [[r6(S + T[1 - miss]), "You joined them. The missing square doesn’t face the right angle, so it is only a part of the biggest one."], [S / 2, "The two smaller squares don’t have to be the same size."]])], "@0@");
}
/* ---------- set out: two squares, the missing one, and its side ---------- */
function fsSet(level, hy){
  const [a, b, c] = pick(TR3[level]), A = [a * a, b * b], t = fsT(level), miss = hy ? 2 : rnd(0, 1), known = hy ? [a, b] : [c, [b, a][miss]], M = [a, b, c][miss], dbl = v => [2 * v, `The area is ${v} × ${v}, not ${v} × 2.`];
  return FORMQ(sdQ(level, A, miss, t, { cat:hy ? "py-fhyp" : "py-fshort", key:"st" + c + miss, q:`${hy ? hyT(a, b) : shT(c, known[1])} How long is the ${hy ? "hypotenuse" : "third side"}? Work through the squares.`, start:"wh", stop:"wh", help:["wh"], pic:sidesP(A, miss, t), why:() => `${hy ? HYW(A) : SHW(c * c, known[1] * known[1])} ${xx(M)}, so the side is <b>${Lc(M)}</b>.` }), [
    rowF(`The square on the ${known[0]} cm side`, Fn(known[0] ** 2, { unit:"cm²", w:"sm" }, [dbl(known[0])])), rowF(`The square on the ${known[1]} cm side`, Fn(known[1] ** 2, { unit:"cm²", w:"sm" }, [dbl(known[1])])),
    rowF("The missing square", Fn(M * M, { unit:"cm²", w:"sm" }, [hy ? [Math.abs(a * a - b * b), "The hypotenuse has the biggest square. Join the other two."] : [c * c + known[1] ** 2, "The hypotenuse has the biggest square, and the missing one is a part of it. Take away."]])),
    rowF("So the missing side", Fn(M, { unit:"cm", w:"sm" }, [[M * M / 2, "Don’t halve the area. Which number times itself makes it?"], [M * M, "That is the area. How long is its side?"]]))]);
}
const fsSetH = level => fsSet(level, true), fsSetS = level => fsSet(level, false);
/* ---------- just the side, a whole number ---------- */
function fsSide(level, hy){
  const [a, b, c] = pick(TR3[level]), A = [a * a, b * b], t = fsT(level), miss = hy ? 2 : rnd(0, 1), k = [b, a][miss], M = [a, b, c][miss];
  return NUMQ(sdQ(level, A, miss, t, { cat:hy ? "py-fhyp" : "py-fshort", key:"sd" + c + miss, q:`${hy ? hyT(a, b) : shT(c, k)} How long is the ${hy ? "hypotenuse" : "third side"}?`, pic:sidesP(A, miss, t), calc:false, why:() => `${hy ? HYW(A) : SHW(c * c, k * k)} ${xx(M)}, so the side is <b>${Lc(M)}</b>.` }), [sideF(M, hy ? [[a + b, "That adds the sides. Only the areas of their squares join."], [M * M, "That is the area of its square. How long is the side?"], [M * M / 2, "Don’t halve the area. Which number times itself makes it?"]] : [[c - k, "That takes one side from the other. Take the areas away, and then find the side."], [M * M, "That is the area of its square. How long is the side?"], [M * M / 2, "Don’t halve the area. Which number times itself makes it?"], [c + k, "That adds the sides. The hypotenuse is the longest side, so the answer has to be shorter than it."]])], "@0@");
}
const fsHyp = level => fsSide(level, true), fsShort = level => fsSide(level, false);
/* any two sides whose third side isn't whole: [A, miss, known sides, M] */
const anyP = level => { const hy = half(), dec = level === "medium" && half(); if(hy){ const [a, b] = dec ? pick([[2.4, 3.5], [1.5, 2.6], [6.2, 4.8], [3.7, 5.1], [7.5, 2.9]]) : pick(level === "medium" ? [[8, 11], [7, 12], [9, 14], [6, 13], [10, 7]] : PR); return { hy, A:[sq2(a), sq2(b)], miss:2, k:[a, b], M:r6(sq2(a) + sq2(b)) }; } const [c, a] = dec ? pick([[6.5, 4.2], [9.3, 5.8], [7.4, 3.1], [12.5, 9.6]]) : pick(level === "medium" ? [[14, 9], [15, 11], [13, 8], [16, 7], [12, 5]] : LG), m = rnd(0, 1), M = r6(sq2(c) - sq2(a)), A = m ? [sq2(a), M] : [M, sq2(a)]; return { hy, A, miss:m, k:[c, a], M }; };
const anyT = z => z.hy ? hyT(z.k[0], z.k[1]) : shT(z.k[0], z.k[1]), anyW = z => z.hy ? HYW(z.A) : SHW(sq2(z.k[0]), sq2(z.k[1])), anyN = z => z.hy ? "hypotenuse" : "third side";
/* ---------- exactly, with a root sign ---------- */
function fsExact(level){
  const z = anyP(level), t = turn(), [p, q] = z.k; if(isRt(z.M)) return null;
  return rootQ(sdQ("mild", z.A, z.miss, t, { cat:"py-exact", key:"ex" + z.M, q:`${anyT(z)} How long is the ${anyN(z)}, exactly?`, pic:sidesP(z.A, z.miss, t), calc:false, why:() => `${anyW(z)} So the side is exactly <b>${rC(z.M)}</b>.` }), z.M, z.hy ? [[p + q, "That adds the sides. Under the root sign goes the area: join the two squares."], [2 * p + 2 * q, "Square each side: times itself, not times 2."], [r6(Math.abs(sq2(p) - sq2(q))), "The missing square is the biggest, so join the other two."], [r6((p + q) ** 2), "Square each side first, and then join them."]] : [[r6(sq2(p) + sq2(q)), "The missing square is only a part of the biggest one, so take away."], [r6(p - q), "That takes the sides away. Under the root sign goes the area."], [r6((p - q) ** 2), "Square each side first, and then take away."]]);
}
/* ---------- between two whole numbers ---------- */
function fsBtw(level){
  const z = anyP("mild"), t = turn(), lo = flr(z.M), hi = lo + 1; if(isRt(z.M)) return null;
  return NUMQ(sdQ("mild", z.A, z.miss, t, { cat:"py-btw", key:"bt" + z.M, q:`${anyT(z)} Between which two whole numbers is the ${anyN(z)}?`, land:"bt", only:["wh", "sq", "ar", "sd", "bt"], pic:sidesP(z.A, z.miss, t), calc:false, why:() => `${anyW(z)} ${xx(lo)} is too small, and ${xx(hi)} is too big, so the side is between <b>${lo} cm and ${hi} cm</b>.` }), [Fn(lo, { al:"The smaller whole number", unit:"cm", w:"sm" }, [[lo * lo, "Those are areas. What are the sides of those two squares?"], [z.M - 1, "Those are areas. How long is the side of a square that big?"]]), Fn(hi, { al:"The bigger whole number", unit:"cm", w:"sm" }, [[hi * hi, "Those are areas. What are the sides of those two squares?"], [z.M + 1, "Those are areas. How long is the side of a square that big?"]])], `@0@ <span class="uw">and</span> @1@`);
}
/* ---------- as a decimal ---------- */
function fsDec(level){
  const z = anyP("medium"), t = turn(), [p, q] = z.k; if(isRt(z.M)) return null; const v = rd(Math.sqrt(z.M), 1);
  return NUMQ(msQ(MQT({ tab:2, k:"eq", v:"x", l:"med", A:z.A, miss:z.miss }, t), { cat:"py-dec", key:"dc" + z.M, q:`${anyT(z)} How long is the ${anyN(z)}, to 1 decimal place?`, start:"e2", stop:"e2", land:"e5", only:["e1", "e2", "e3", "e4", "e5"], pic:sidesP(z.A, z.miss, t), calc:true, why:() => `${anyW(z)} The side is ${rC(z.M)}, and that is about <b>${dpT(Math.sqrt(z.M), 1)} cm</b>.` }), [sideF(v, z.hy ? [[r6(p + q), "That adds the sides. Square them first, and join the areas."], [r6(z.M / 2), "Don’t halve the area. Use the root key."], [rd(Math.sqrt(Math.abs(sq2(p) - sq2(q))), 1), "You took one square from the other. The hypotenuse has the biggest square, so join them."], [z.M, "That is the area of its square. How long is the side?"]] : [[r6(p - q), "That takes the sides away. Square them first."], [rd(Math.sqrt(sq2(p) + sq2(q)), 1), "You joined the squares, and the answer is longer than the hypotenuse. Take away."], [r6(z.M / 2), "Don’t halve the area. Use the root key."], [z.M, "That is the area of its square. How long is the side?"]], { dp:1 })], "@0@");
}
/* ---------- written as equations ---------- */
const ln2 = (l, p, op, q) => NW(`${x2(l)} = ${x2(p)} ${op} ${x2(q)}`).replace(/<span class="nw">(?=[^<]*<i|\d)/g, "<span>");
function fsWhich(level){
  if(level === "spicy"){
    const [p, q, h] = shuffle(pick([["p", "q", "r"], ["d", "e", "f"], ["k", "m", "n"]])), [a, b] = pick([[4, 5], [3, 5], [5, 4]]), t = turn(), P = it_(p), Qq = it_(q), H = it_(h), R2 = (x, op, y) => RAD(`${x}<sup>2</sup> ${op} ${y}<sup>2</sup>`);
    return CH({ cat:"py-which", key:"wl", q:`Which one gives the length of side ${P}?`, two:true, pic:triP(Object.assign({ a, b, sl:[p, q, h] }, t)), why:() => `Side ${H} faces the right angle, so ${ln2(P, H, MINUS, Qq)}. The side is the root of the whole of that: <b>${NW(`${P} = ${R2(H, MINUS, Qq)}`)}</b>.` }, [[NW(`${P} = ${R2(H, MINUS, Qq)}`)], [NW(`${P} = ${R2(H, "+", Qq)}`), `Side ${H} is the hypotenuse, so the square on ${P} is only a part of the square on ${H}.`], [NW(`${P} = ${H} ${MINUS} ${Qq}`), "Those are the sides. Only the areas can be taken away."], [NW(`${P} = ${R2(Qq, MINUS, H)}`), `That takes the biggest square from a smaller one. Which side faces the right angle?`]], 4);
  }
  const z = anyP("mild"), t = turn(), [p, q] = z.k, v = pick(["x", "y", "h", "d", "w"]), X = it_(v);
  return CH(msQ(MQT({ tab:2, k:"eq", v:v === "x" || v === "h" ? v : "x", l:"med", A:z.A, miss:z.miss }, t), { cat:"py-which", key:"wh" + z.M, q:`Which equation is right for the side ${X} cm?`, two:true, start:"e1", stop:"e1", land:"e2", only:["e1", "e2"], pic:sidesP(z.A, z.miss, Object.assign({ v:`${v} cm` }, t)), why:() => `${z.hy ? `The side ${X} faces the right angle, so its square is the other two joined` : `The ${p} cm side faces the right angle, so the square on ${X} is what is left of the ${p} cm square`}: <b>${ln2(X, p, z.hy ? "+" : MINUS, q)}</b>.` }),
    z.hy ? [[ln2(X, p, "+", q)], [ln2(X, Math.max(p, q), MINUS, Math.min(p, q)), `The side ${X} faces the right angle, so its square is the biggest.`], [NW(`${X} = ${p} + ${q}`), "Those are the sides. Only the areas of their squares join."], [ln2(p, X, "+", q), `That puts the ${p} cm square on its own. Is it the biggest?`]] : [[ln2(X, p, MINUS, q)], [ln2(X, p, "+", q), `The ${p} cm side faces the right angle. The square on ${X} is only a part of its square.`], [NW(`${X} = ${p} ${MINUS} ${q}`), "Those are the sides. Only the areas can be taken away."], [ln2(X, q, MINUS, p), "That takes the biggest square from a smaller one."]], 4);
}
function fsEqn(level){
  const z = anyP(level === "spicy" ? "medium" : "mild"), t = turn(), [p, q] = z.k, X = it_("x"); if(isRt(z.M)) return null; const op = z.hy ? "+" : MINUS, P2 = sq2(p), Q2 = sq2(q);
  return NUMQ(msQ(MQT({ tab:2, k:"eq", v:"x", l:"med", A:z.A, miss:z.miss }, t), { cat:"py-exact", key:"eq" + z.M, q:`${anyT(z)} The ${anyN(z)} is ${X} cm. Fill in the working.`, start:"e1", stop:"e1", land:"e4", only:["e1", "e2", "e3", "e4"], sideBy:true, pic:sidesP(z.A, z.miss, Object.assign({ v:"x cm", W:260, H:250 }, t)), calc:!isInt(z.M), why:() => `Square the two sides you know: ${nP(P2)} and ${nP(Q2)}. ${z.hy ? "Join them" : "Take the smaller from the bigger"}: ${nP(z.M)}. That is an area, so the side is ${rC(z.M)}.` }),
    [Fn(P2, { al:"The first square", w:"sm" }, [[2 * p, `${nP(p)} × ${nP(p)}, not ${nP(p)} × 2.`]]), Fn(Q2, { al:"The second square", w:"sm" }, [[2 * q, `${nP(q)} × ${nP(q)}, not ${nP(q)} × 2.`]]), Fn(z.M, { al:"x squared", w:"sm" }, []), Fn(z.M, { al:"The number under the root sign", w:"sm" }, [[r6(z.M / 2), "The root sign says it already. Don’t halve it."]])], `<span class="wkF">${x2(X)} = ${x2(nP(p))} ${op} ${x2(nP(q))}</span>|<span class="wkF">${x2(X)} =</span> @0@ <span class="wkF">${op}</span> @1@|<span class="wkF">${x2(X)} =</span> @2@|<span class="wkF">${X} =</span> ${RAD("@3@")}`);
}
/* ---------- could it be? ---------- */
function fsSense(level){
  const hy = level === "sweet" || half(), S = hy ? pick([[5, 7], [4, 6], [6, 9], [5, 8], [7, 9], [3, 7]]) : pick([[6, 10], [5, 9], [7, 12], [5, 13], [8, 11]]), [a, b] = S, tru = Math.sqrt(hy ? a * a + b * b : b * b - a * a), lo = hy ? b : b - a, hi = hy ? a + b : b, tv = rd(tru, 1);
  const inn = [r6(lo + (hi - lo) * .85), r6(lo + (hi - lo) * .15), r6((lo + hi) / 2)].map(v => rd(v, 1)).filter(v => v > lo + .2 && v < hi - .2 && Math.abs(v - tv) > .35), out = hy ? [[r6(b - pick([.5, 1, 1.5])), `It has to be longer than ${b} cm, because its square is the biggest.`], [a + b, `The way round the corner is ${a + b} cm, and the straight way is shorter.`], [a * a + b * b, "That is the area of its square."]] : [[r6(b + pick([.5, 1, 1.5])), `It has to be shorter than the hypotenuse, ${b} cm.`], [rd(Math.sqrt(a * a + b * b), 1), `It has to be shorter than the hypotenuse, ${b} cm.`], b - a > 1.5 ? [r6(b - a - 1), `${a} + ${nP(r6(b - a - 1))} is less than ${b}, so it doesn’t reach.`] : null].filter(Boolean);
  if(!inn.length) return null; const L = shuffle([[tv, 1, `${nP(tv)} cm is between ${lo} cm and ${hi} cm.`], (v => [v, 1, `${nP(v)} cm is between ${lo} cm and ${hi} cm.`])(pick(inn))].concat(shuffle(out).slice(0, 2).map(o => [o[0], 0, o[1]])));
  return SORTQ(msQ({ tab:4, k:"cb", l:"sweet", s:[a, b], miss:hy ? 2 : 1 }, { cat:"py-sense", key:"sn" + a + b, keep:true, q:`${hy ? hyT(a, b) : shT(b, a)} Don’t work out the ${hy ? "hypotenuse" : "third side"}. Which of these could it be?`, start:"lo", stop:"lo", help:["lo", "up"], land:"up", only:["lo", "up", "wh"], pic:"", nudge:hy ? "How long is the longest side you know? How far is it round the corner?" : "Which side is the longest? Would the two shorter ones reach?", why:() => whyN(L.map(z => z[2])) }), L.map(z => [Lc(z[0]), z[1] ? "y" : "n"]), [["y", "It could be"], ["n", "It can’t be"]]);
}
/* ---------- stories: [the tool's picture, the words, the question]. n = along, up, across · m = the one that is wanted ---------- */
const STY = {
  ladU:{ w:"ladder", m:1, t:(a, b, c) => `A ladder ${c} long leans on a wall. Its foot is ${a} from the wall.`, q:"How far up the wall does it reach?" },
  ladL:{ w:"ladder", m:2, t:(a, b) => `A ladder reaches ${b} up a wall. Its foot is ${a} from the wall.`, q:"How long is the ladder?" },
  ladF:{ w:"ladder", m:0, t:(a, b, c) => `A ladder ${c} long reaches ${b} up a wall.`, q:"How far is its foot from the wall?" },
  wirL:{ w:"wire", m:2, t:(a, b) => `A pole is ${b} high. A wire goes from its top to a peg in the ground, ${a} from its foot.`, q:"How long is the wire?" },
  wirA:{ w:"wire", m:0, t:(a, b, c) => `A wire ${c} long goes from the top of a pole to a peg in the ground. The pole is ${b} high.`, q:"How far is the peg from the foot of the pole?" },
  wirH:{ w:"wire", m:1, t:(a, b, c) => `A wire ${c} long goes from the top of a pole to a peg in the ground, ${a} from its foot.`, q:"How high is the pole?" },
  scrD:{ w:"screen", m:2, t:(a, b) => `A screen is ${a} wide and ${b} high.`, q:"How far is it from corner to corner?" },
  scrH:{ w:"screen", m:1, t:(a, b, c) => `A screen is ${c} from corner to corner. It is ${a} wide.`, q:"How high is it?" },
  gatB:{ w:"gate", m:2, t:(a, b) => `A gate is a rectangle, ${a} long and ${b} high.`, q:"How long is a brace from corner to corner?" }
};
const FXS = [[0, "The ladder of a slide is 3 m high. It is 4 m along the ground from the foot of the ladder to the end of the slide.", "How long is the slide?", [4, 3, 5], 2, "m"], [4, "A kite string is 50 m long, and the wind pulls it straight. The kite is above a spot 30 m from the end of the string.", "How high is the kite?", [30, 40, 50], 1, "m"], [5, "A boat sails 12 km east, and then 5 km north.", "How far is it from where it started, in a straight line?", [12, 5, 13], 2, "km"], [6, "A boat sails 8 km east, and then turns north. When it stops, it is 10 km from where it started, in a straight line.", "How far north did it sail?", [8, 6, 10], 1, "km"], [1, "A noticeboard is 80 cm wide and 60 cm high. A ribbon goes straight across it, from corner to corner.", "How long is the ribbon?", [80, 60, 100], 2, "cm"]];
const SWN = { wirL:[[5, 12, 13, "m"], [8, 6, 10, "m"], [9, 12, 15, "m"], [6, 8, 10, "m"]], wirA:[[5, 12, 13, "m"], [6, 8, 10, "m"], [9, 12, 15, "m"]], wirH:[[6, 8, 10, "m"], [5, 12, 13, "m"], [8, 6, 10, "m"]], scrD:[[80, 60, 100, "cm"], [120, 90, 150, "cm"], [40, 30, 50, "cm"], [48, 36, 60, "cm"]], scrH:[[80, 60, 100, "cm"], [120, 90, 150, "cm"], [60, 45, 75, "cm"]] },
  MLN = { wirL:[[7, 9, 0, "m"], [4, 9, 0, "m"], [5, 8, 0, "m"], [3, 8, 0, "m"]], wirH:[[4, 0, 9, "m"], [5, 0, 9, "m"], [3, 0, 8, "m"]], ladU:[[1, 0, 5, "m"], [1, 0, 4, "m"], [2, 0, 7, "m"]], ladL:[[1, 4, 0, "m"], [2, 7, 0, "m"], [1, 3, 0, "m"]], scrD:[[8, 5, 0, "cm"], [9, 5, 0, "cm"], [7, 4, 0, "cm"]] },
  MDN = { ladU:[[1.5, 0, 6, "m"], [1.2, 0, 5, "m"], [1.4, 0, 5.5, "m"], [1.6, 0, 6.5, "m"]], ladL:[[1.2, 4.7, 0, "m"], [.8, 3.1, 0, "m"], [1.3, 5, 0, "m"]], wirL:[[3.5, 7.2, 0, "m"], [4.5, 8, 0, "m"], [2.8, 6.5, 0, "m"]], wirH:[[3.2, 0, 7.5, "m"], [4.5, 0, 9, "m"]], scrD:[[121, 68, 0, "cm"], [102, 58, 0, "cm"], [89, 50, 0, "cm"]], scrH:[[121, 0, 139, "cm"], [96, 0, 110, "cm"], [105, 0, 121, "cm"]], gatB:[[3.2, 1.4, 0, "m"], [2.7, 1.2, 0, "m"], [3.6, 1.3, 0, "m"]] };
const stW = (n, m, u) => m === 2 ? HYW([sq2(n[0]), sq2(n[1])], u) : SHW(sq2(n[2]), sq2(n[1 - m]), u), stS = (n, m) => { const k = [0, 1, 2].filter(i => i !== m).map(i => n[i]), hy = m === 2; return hy ? [[r6(k[0] + k[1]), "That is the way round the corner. The straight way is shorter. Square the sides first."], [r6(Math.abs(k[0] - k[1])), "Square each side first. Then join the areas."]] : [[r6(k[1] - k[0]), "That takes one side from the other. Square them first."], [r6(k[0] + k[1]), "That is longer than the longest side."]]; };
function fsStory(level){
  if(level === "sweet" && half()){ const [i, t, q, n, m, u] = pick(FXS), M = n[m]; return NUMQ(scQ({ tab:2, k:"st", l:"sweet", i }, { cat:"py-story", key:"fx" + i, q:`${t} ${q}`, start:"ra", stop:"eq", help:["ra", "hy", "eq"], land:"ln", only:["ra", "hy", "eq", "ln"], pic:"", calc:false, why:() => `${stW(n, m, u)} ${xx(M)}, so it is <b>${Lc(M, u)}</b>.` }), [Fn(M, { unit:u, al:"The length" }, stS(n, m).concat([[M * M, "That is the area of its square. How long is its side?"]]))], "@0@"); }
  const T = level === "sweet" ? SWN : level === "mild" ? MLN : MDN, k = pick(Object.keys(T)), Z = STY[k], r = pick(T[k]), u = r[3], m = Z.m, n = r.slice(0, 3); if(n.indexOf(0) < 0) n[m] = 0; const kn = [0, 1, 2].filter(i => i !== m), M2 = r6(m === 2 ? sq2(n[0]) + sq2(n[1]) : sq2(n[2]) - sq2(n[1 - m])), L = n.map(v => Lc(v, u)), low = lowL(level);
  const o = scQ({ tab:2, k:"st", l:"mild", i:-1, o:{ w:Z.w, n, u } }, { cat:"py-story", key:k + M2, q:`${Z.t(...L)} ${Z.q}`, start:low ? "ra" : "hy", stop:low ? "eq" : "hy", help:["ra", "hy", "eq"], land:"ln", only:["ra", "hy", "eq", "ln", "sn"], askW:"Stuck? See the triangle in the story.", pic:"", calc:level === "medium" });
  if(level === "sweet"){ const M = rt_(M2); return NUMQ(Object.assign(o, { calc:false, why:() => `${stW(n, m, u)} ${xx(M)}, so it is <b>${Lc(M, u)}</b>.` }), [Fn(M, { unit:u, al:"The length" }, stS(n, m).concat([[M * M, "That is the area of its square. How long is its side?"]]))], "@0@"); }
  if(level === "mild") return rootQ(Object.assign(o, { q:`${Z.t(...L)} ${Z.q} Answer exactly.`, calc:false, why:() => `${stW(n, m, u)} So it is exactly <b>${rC(M2, u)}</b>, a little ${sq2(Math.round(Math.sqrt(M2))) > M2 ? "less" : "more"} than ${Lc(Math.round(Math.sqrt(M2)), u)}.` }), M2, (m === 2 ? [[r6(n[0] + n[1]), "Under the root sign goes the area of the missing square: join the other two."]] : [[r6(sq2(n[2]) + sq2(n[1 - m])), "The longest side is known, so the missing square is a part of its square. Take away."]]), { u });
  if(isRt(M2) && !isInt(rt_(M2) * 10)) return null; const V = rd(Math.sqrt(M2), 1); return NUMQ(Object.assign(o, { q:`${Z.t(...L)} ${Z.q} Answer to 1 decimal place.`, calc:true, why:() => `${stW(n, m, u)} Its side is ${isRt(M2) ? "" : "about "}<b>${dpT(Math.sqrt(M2), 1)} ${u}</b>.` }), [Fn(V, { unit:u, al:"The length", dp:1 }, stS(n, m).concat([[M2, "That is the area of its square. How long is its side?"], [rd(Math.sqrt(kn.reduce((s, i) => s + sq2(n[i]), 0)), 1), "You joined the squares, and that is longer than the longest side. Take away."]]))], "@0@");
}
/* ---------- a story with a decision at the end ---------- */
function fsBuy(level){
  const w = pick(["lad", "gat", "door"]);
  if(w === "door"){ const D = pick([2.2, 2.4, 2.3]), ok = D < 2.247; return CH(scQ({ tab:2, k:"st", l:"med", i:17 }, { cat:"py-story", key:"dr" + D, q:`A round table top is ${Lc(D, "m")} across. The doorway is 0.8 m wide and 2.1 m high. Will the table top go through?`, start:"sk", stop:"sk", land:"ln", only:["sk", "eq", "ln"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `From corner to corner, the doorway is ${NW(RAD("0.8² + 2.1²".replace(/²/g, "<sup>2</sup>")))}, about 2.25 m. The table top is ${nP(D)} m, so <b>${ok ? "it goes through if it is tilted" : "it won’t go through"}</b>.` }), ok ? [["Yes, if it is tilted"], ["No", "Which way across the doorway is the longest?"], ["Yes, any way up", `Standing straight up, it needs ${nP(D)} m, and the doorway is 2.1 m high.`]] : [["No"], ["Yes, if it is tilted", "How long is it from corner to corner of the doorway? Work it out."], ["Yes, any way up", `Standing straight up, it needs ${nP(D)} m, and the doorway is 2.1 m high.`]], 3); }
  const L = w === "lad", [a, b] = pick(L ? [[.9, 3.6], [1, 4], [.8, 3.2], [.7, 2.8]] : [[3, 1.2], [2.4, 1.2], [3.6, 1.2], [2.7, 1.1]]), S = L ? [3, 3.5, 4, 4.5] : [2.4, 3, 3.6, 4.2], c = Math.hypot(a, b), ok = S.find(v => v >= c), nx = S[S.indexOf(ok) + 1]; if(ok == null) return null;
  return CH(scQ({ tab:2, k:"st", l:"med", i:-1, o:{ w:L ? "ladder" : "gate", n:[a, b, 0], u:"m" } }, { cat:"py-story", key:"by" + a, q:L ? `A ladder has to reach ${Lc(b, "m")} up a wall, with its foot ${Lc(a, "m")} from the wall. Which is the shortest ladder that will do?` : `A gate is a rectangle, ${Lc(a, "m")} long and ${Lc(b, "m")} high. It needs a brace from corner to corner. Which is the shortest piece of timber that will do?`, row:true, start:"sk", stop:"sk", land:"ln", only:["sk", "eq", "ln"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `${HYW([sq2(a), sq2(b)], "m")} Its side is about ${dpT(c, 2)} m. ${ok === S[0] ? "" : `${nP(S[S.indexOf(ok) - 1])} m is too short, so `}${ok === S[0] ? "The" : "the"} shortest that will do is <b>${Lc(ok, "m")}</b>.` }), S.map(v => v === ok ? [Lc(v, "m")] : [Lc(v, "m"), v < c ? "Too short. How long does it have to be?" : "It would do, but is there a shorter one?"]).sort((x, y) => x.length - y.length), 4);
}
/* ---------- make a right-angled triangle first ---------- */
const mrO = (mq, cat, key, q, o) => scQ(Object.assign({ tab:3 }, mq), Object.assign({ cat, key, q, start:"ct", stop:"ct", help:["ct"], land:"ln", only:["ct", "hf", "sd", "eq", "ln"], askW:"Stuck? See where the right-angled triangle is.", pic:"", calc:false }, o));
function fsRoof(level){
  const [s, w] = pick([[5, 8], [5, 6], [13, 24], [13, 10], [10, 12], [10, 16], [17, 16], [15, 24]]), h = Math.sqrt(s * s - w * w / 4), hw = w / 2; return NUMQ(mrO({ k:"is", l:"mild", s, w, z:0 }, "py-more", "is" + s + w, `A triangle has two equal sides of ${Lc(s)}, and its base is ${Lc(w)}. How high is it?`, { start:"ct", stop:"ct", why:() => `Cut it down the middle. Each half is a right-angled triangle with a base of ${Lc(hw)}. ${s * s} ${MINUS} ${hw * hw} = ${h * h}, so the height is <b>${Lc(h)}</b>.` }), [sideF(h, [[rd(Math.sqrt(Math.abs(s * s - w * w)), 1), "The right-angled triangle is only half of it, so its base is only half as long."], [s - hw, "Square them first."], [h * h, "That is the area of its square. How long is its side?"]])], "@0@");
}
function fsPosts(level){
  const [d, h, H] = pick([[12, 4, 9], [8, 3, 9], [4, 2, 5], [15, 3, 11], [6, 2, 10], [24, 5, 12]]), e = H - h, c = Math.hypot(d, e); return NUMQ(mrO({ k:"pl", l:"mild", d, h, H }, "py-more", "pl" + d, `Two posts stand ${Lc(d, "m")} apart on level ground. One is ${Lc(h, "m")} high, and the other is ${Lc(H, "m")} high. How long is a straight wire between their tops?`, { why:() => `A level line from the top of the short post makes a right-angled triangle, ${Lc(d, "m")} along and ${H} ${MINUS} ${h} = ${Lc(e, "m")} up. ${d * d} + ${e * e} = ${c * c}, so the wire is <b>${Lc(c, "m")}</b>.` }), [Fn(c, { unit:"m", al:"The length of the wire" }, [[rd(Math.hypot(d, H), 1), "The triangle starts at the top of the short post, not on the ground. How much higher is the tall post?"], [d + e, "That is the way round. The wire is straight, so it is shorter."], [d, "The wire slopes, so it is longer than the level line."]])], "@0@");
}
function fsWalk(level){
  const [a, b, c] = pick([[40, 30, 50], [80, 60, 100], [24, 7, 25], [12, 5, 13], [15, 8, 17], [20, 15, 25]]); return NUMQ(scQ({ tab:1, k:"wk", l:"sweet", a, b, p:0, w:rnd(0, 4) }, { cat:"py-more", key:"wk" + a, q:`A park is a rectangle, ${Lc(a, "m")} by ${Lc(b, "m")}. How much shorter is it to cut straight across than to walk round two of its sides?`, start:"ra", stop:"eq", help:["ra", "eq"], land:"sv", only:["ra", "eq", "ln", "sv"], pic:"", calc:false, why:() => `${a * a} + ${b * b} = ${c * c}, so the way across is ${Lc(c, "m")}. Round two sides is ${a} + ${b} = ${a + b} m. That is <b>${Lc(a + b - c, "m")}</b> further.` }), [Fn(a + b - c, { unit:"m", al:"How much shorter" }, [[c, "That is the way across. How much shorter is it than walking round?"], [a + b, "That is the way round. How long is the way across?"]])], "@0@");
}
function fsMap(level){
  const [a, b] = pick([[8, 6], [3, 4], [4, 3], [12, 5], [6, 8]]), c = Math.hypot(a, b), x0 = rnd(0, 13 - a), y0 = rnd(0, 9 - b), up = half(); return NUMQ(scQ({ tab:3, k:"gr", l:"sweet", P:[x0, up ? y0 : y0 + b], Q:[x0 + a, up ? y0 + b : y0] }, { cat:"py-more", key:"gr" + a, q:"Two towns, A and B, are on a map. Each square on the map is 1 km across. How far is it from A to B in a straight line?", start:"card", stop:"cr", help:["cr"], land:"ln", only:["cr", "sd", "eq", "ln"], pic:"", calc:false, why:() => `Go ${Lc(a, "km")} across and ${Lc(b, "km")} up or down: that makes a right angle. ${a * a} + ${b * b} = ${c * c}, so it is <b>${Lc(c, "km")}</b> straight there.` }), [Fn(c, { unit:"km", al:"The distance" }, [[a + b, "That is the way round the corner. The straight way is shorter."], [Math.max(a, b), "Slanted squares are longer than they look. Make a right-angled triangle."]])], "@0@");
}
function fsRhom(level){
  const [d, e, s] = pick([[24, 10, 13], [16, 12, 10], [30, 16, 17], [48, 14, 25], [32, 24, 20]]); return NUMQ(mrO({ k:"rh", l:"mild", d, e }, "py-more", "rh" + d, `The diagonals of a rhombus are ${Lc(d)} and ${Lc(e)}. They cross at right angles, and cut each other in half. How long is each side of the rhombus?`, { calc:true, why:() => `The diagonals make four right-angled triangles with shorter sides of ${Lc(d / 2)} and ${Lc(e / 2)}. ${d * d / 4} + ${e * e / 4} = ${s * s}, so each side is <b>${Lc(s)}</b>.` }), [sideF(s, [[2 * s, "Each triangle has only half of each diagonal."], [rd(Math.hypot(d, e), 1), "Each triangle has only half of each diagonal."], [d / 2 + e / 2, "Square them first, and then join the areas."]])], "@0@");
}
function fsBase(level){
  const [h, s, r] = pick([[12, 13, 15], [8, 10, 17], [12, 15, 20], [24, 25, 26], [8, 17, 10], [15, 17, 25]]), x = Math.sqrt(s * s - h * h), y = Math.sqrt(r * r - h * h); return NUMQ(mrO({ k:"hb", l:"med", h, s, r }, "py-more", "hb" + h + s, `The two sloping sides of a triangle are ${Lc(s)} and ${Lc(r)}. Its height is ${Lc(h)}, and the height lands on the base. How long is the base?`, { land:"to", only:["ct", "Leq", "Lln", "Req", "Rln", "to"], calc:true, why:() => `The height makes two right-angled triangles. ${s * s} ${MINUS} ${h * h} = ${x * x}, so one part is ${Lc(x)}. ${r * r} ${MINUS} ${h * h} = ${y * y}, so the other is ${Lc(y)}. The base is <b>${Lc(x + y)}</b>.` }), [sideF(x + y, [[x, "That is only one part of the base."], [y, "That is only one part of the base."], [Math.abs(x - y), "The height lands on the base, so the two parts go end to end."], [rd(Math.hypot(s, r), 1), "This triangle may not have a right angle. Use its height to make two that do."]])], "@0@");
}
function fsShare(level){
  const [p, q, r, s] = pick([[2, 3, 6, 7], [1, 2, 2, 3], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 5, 14, 15]]), S1 = p * p + q * q; return NUMQ(scQ({ tab:3, k:"tt", l:"med", n:[p, q, r] }, { cat:"py-more", key:"tt" + s + p, q:`The right angles are at B and C. AB = ${p} cm, BC = ${q} cm and CD = ${r} cm. How long is AD?`, start:"sh", stop:"sh", land:"ln", only:["sh", "s1", "nd", "s2", "ln"], pic:PY.two({ ab:Math.max(p, 2.2), bc:Math.max(q, 2.6), cd:Math.min(r, 6), lab:{ AB:{ t:`${p} cm`, c:"a" }, BC:{ t:`${q} cm`, c:"b" }, CD:{ t:`${r} cm` }, AD:{ t:"?", c:"u" } } }), calc:true, why:() => `The square on AC is ${p * p} + ${q * q} = ${S1} cm². There is no need to find AC. ${S1} + ${r * r} = ${s * s}, so AD is <b>${Lc(s)}</b>.` }), [sideF(s, [[rd(Math.sqrt(S1), 1), "That is AC. Now use triangle ACD."], [s * s, "That is the area of its square. How long is AD?"], [p + q + r, "That is the way round. Square the sides first."], [rd(Math.sqrt(q * q + r * r), 1), "BC isn’t a side of triangle ACD. Use the square on AC."]])], "@0@");
}
/* ---------- roots for sides ---------- */
function fsRoot(level){
  const hy = half(), A = pick(hy ? [[7, 9], [11, 25], [20, 16], [13, 36], [15, 49], [32, 4], [19, 81]] : [[16, 25], [9, 4], [36, 9], [4, 9], [49, 4], [25, 36], [81, 4]]), S = A[0] + A[1], M = Math.sqrt(hy ? S : A[0]), k = Math.sqrt(A[1]), t = turn();
  return NUMQ(msQ(MQT({ tab:2, k:"sr", l:"spicy", A, miss:hy ? 2 : 0 }, t), { cat:hy ? "py-fhyp" : "py-fshort", key:"rs" + S, q:`${hy ? `The shorter sides are ${rC(A[0])} and ${Lc(k)}. How long is the hypotenuse?` : `The hypotenuse is ${rC(S)}, and another side is ${Lc(k)}. How long is the third side?`}`, start:"sq", stop:"sq", land:"sd", only:["sq", "ar", "sd"], pic:sidesP(A, hy ? 2 : 0, t), calc:true, why:() => hy ? `The square on ${rC(A[0])} is ${A_(A[0])}: that is what the root sign means. ${A[0]} + ${A[1]} = ${S}, so the hypotenuse is <b>${Lc(M)}</b>.` : `The square on ${rC(S)} is ${A_(S)}: that is what the root sign means. ${S} ${MINUS} ${A[1]} = ${A[0]}, so the side is <b>${Lc(M)}</b>.` }), [sideF(M, [[hy ? A[0] + k : S - k, `The square on ${RAD(hy ? A[0] : S)} is ${hy ? A[0] : S}, but the other side has to be squared as well.`], [M * M, "That is the area of its square. How long is the side?"], hy ? [rd(Math.sqrt(A[0]) + k, 1), "That adds the sides. Join the areas."] : [rd(Math.sqrt(S) - k, 1), "That takes the sides away. Take the areas away."]])], "@0@");
}
function fsIso(level){
  if(half()){ const S = pick([4, 6, 8, 10, 12, 14]), M = S * S / 2; return rootQ(msQ({ tab:2, k:"ts", l:"spicy", S }, { cat:"py-exact", key:"is" + S, q:`A right-angled triangle has two equal sides, and its hypotenuse is ${Lc(S)}. How long is each of the equal sides, exactly?`, start:"eq", stop:"eq", land:"sd", only:["eq", "hv", "sd"], pic:"", calc:false, why:() => `The square on the hypotenuse is ${A_(S * S)}. The other two are equal, so each one is half of it: ${A_(M)}. Each side is <b>${rC(M)}</b>.` }), M, [[S / 2, "Half of the hypotenuse is a length. Share the <b>area</b> of its square instead."], [S * S, "That is the whole of the biggest square. Share it between the two."], [2 * S * S, "The two equal squares are each smaller than the biggest one."]]); }
  const b = pick([3, 6, 9, 12]), M = b * b / 3; return rootQ(msQ({ tab:2, k:"db", l:"spicy", b }, { cat:"py-exact", key:"db" + b, q:`In a right-angled triangle, the hypotenuse is twice as long as the shortest side. The third side is ${Lc(b)}. How long is the shortest side, exactly?`, start:"fr", stop:"fr", land:"sd", only:["fr", "th", "ar", "sd"], pic:"", calc:false, why:() => `Twice as long means 4 times the area. So the ${b * b} cm² square is as big as 3 of the smallest squares, and each of those is ${b * b} ÷ 3 = ${A_(M)}. The side is <b>${rC(M)}</b>.` }), M, [[b * b, "That is the square on the third side. How many of the smallest squares would fill it?"], [b * b / 4, "The biggest square is 4 of the smallest ones. One of them is the smallest itself, so how many are left for the third side?"], [b * b / 2, "Twice as long means 4 times the area, not twice."]]);
}
/* ---------- longer stories ---------- */
function fsSlip(level){
  const [c, f, g] = pick([[6.5, 2.5, 3.9], [5, 1.4, 3], [10, 2.8, 6], [5, 3, 4], [6.5, 3.9, 5.2], [2.5, .7, 1.5]]), h1 = r6(Math.sqrt(c * c - f * f)), h2 = r6(Math.sqrt(c * c - g * g)), an = r6(h1 - h2); return NUMQ(scQ({ tab:2, k:"sl", l:"spicy", c, f, g }, { cat:"py-story", key:"sl" + c + f, q:`A ladder ${Lc(c, "m")} long leans on a wall, with its foot ${Lc(f, "m")} from the wall. The foot slips out until it is ${Lc(g, "m")} from the wall. How far does the top slip down?`, start:"t1", stop:"t1", land:"df", only:["t1", "mv", "t2", "df"], askW:"Stuck? See the ladder before it slips.", pic:"", calc:true, why:() => `Before: ${nP(sq2(c))} ${MINUS} ${nP(sq2(f))} = ${nP(sq2(h1))}, so it reaches ${Lc(h1, "m")}. After: ${nP(sq2(c))} ${MINUS} ${nP(sq2(g))} = ${nP(sq2(h2))}, so it reaches ${Lc(h2, "m")}. The top slips <b>${Lc(an, "m")}</b>.` }), [Fn(an, { unit:"m", al:"How far the top slips" }, [[r6(g - f), "That is how far the foot moved. The top doesn’t move the same distance."], [h1, "That is how far up it was at first. How far up is it after it slips?"], [h2, "That is how far up it is after it slips. How far up was it at first?"]])], "@0@");
}
function fsTree(level){
  const [a, b, t] = pick([[4, 3, 8], [12, 5, 18], [8, 6, 16], [6, 2.5, 9], [2.4, 1, 3.6], [3.6, 1.5, 5.4], [15, 8, 25]]); return NUMQ(scQ({ tab:2, k:"br", l:"spicy", a, b }, { cat:"py-story", key:"br" + a, q:`A tree snaps ${Lc(b, "m")} above level ground. The top part stays joined, and its tip touches the ground ${Lc(a, "m")} from the foot of the tree. How tall was the tree?`, start:"ra", stop:"ra", land:"to", only:["ra", "eq", "ln", "to"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `${nP(sq2(a))} + ${nP(sq2(b))} = ${nP(sq2(t - b))}, so the part that fell is ${Lc(r6(t - b), "m")} long. The tree was ${nP(b)} + ${nP(r6(t - b))} = <b>${Lc(t, "m")}</b>.` }), [Fn(t, { unit:"m", al:"The height of the tree" }, [[r6(t - b), "That is only the part that fell. What is still standing?"], [r6(a + b), "Square the two sides first, to find the part that fell."]])], "@0@");
}
function fsRide(level){
  const [u, v, t, c] = pick([[20, 15, 2, 50], [12, 9, 2, 30], [16, 12, 1.5, 30], [24, 10, 2, 52], [15, 8, 2, 34], [12, 5, 3, 39]]), [x, y] = two2(); return NUMQ(scQ({ tab:2, k:"ap", l:"spicy", v:[u, v], t, w:rnd(0, 4) }, { cat:"py-story", key:"ap" + u, q:`${x} rides east from a crossroads at ${u} km/h, and ${y} rides north at ${v} km/h. How far apart are they after ${nP(t)} hours, in a straight line?`, start:"d1", stop:"d1", help:["d1"], land:"ln", only:["d1", "eq", "ln"], askW:"Stuck? See the triangle in the story.", pic:"", calc:true, why:() => `${x} has gone ${Lc(u * t, "km")}, and ${y} has gone ${Lc(v * t, "km")}, at right angles. ${sq2(u * t)} + ${sq2(v * t)} = ${c * c}, so they are <b>${Lc(c, "km")}</b> apart.` }), [Fn(c, { unit:"km", al:"The distance between them" }, [[(u + v) * t, "That is the way round, by the crossroads. The straight way is shorter."], [r6(c / t), "That is after 1 hour."]])], "@0@");
}
function fsRod(level){
  const [l, w, h, d] = pick([[12, 4, 3, 13], [6, 3, 2, 7], [8, 4, 1, 9], [9, 6, 2, 11], [12, 9, 8, 17], [6, 6, 3, 9], [15, 10, 6, 19]]); return NUMQ(scQ({ tab:3, k:"bx", l:"spicy", L:l, w, h }, { cat:"py-more", key:"bx" + d, q:`A box is ${l} cm long, ${w} cm wide and ${h} cm high inside. How long is the longest straight rod that fits in it?`, start:"gs", stop:"gs", land:"ln", only:["gs", "fl", "up", "sq", "ln"], askW:"Stuck? See where the rod goes.", pic:"", calc:true, why:() => `Across the bottom, the square is ${l * l} + ${w * w} = ${l * l + w * w}. Stand a second triangle on that line: ${l * l + w * w} + ${h * h} = ${d * d}. So the rod is <b>${Lc(d)}</b>.` }), [sideF(d, [[rd(Math.hypot(l, w), 1), "That one lies flat on the bottom. Can one end go up into a top corner?"], [l, "It doesn’t have to lie along an edge."], [l + w + h, "That goes along three edges. The rod is straight."]])], "@0@");
}
function fsEarly(level){
  const [a, b, h] = pick([[2, 6, 10], [3, 5, 9], [1, 6, 9], [2, 5, 8], [4, 5, 11], [3, 7, 12]]), X = a * a + b * b, Y = h * h - X, v = rd(Math.sqrt(Y), 1), w = rd(Math.sqrt(h * h - sq2(rd(Math.sqrt(X), 1))), 1); return NUMQ({ cat:"py-more", key:"er" + h, q:`The right angles are at B and C. AB = ${a} cm, BC = ${b} cm and AD = ${h} cm. How long is CD, to 1 decimal place?`, pic:PY.two({ ab:Math.max(a, 2.4), bc:Math.max(b, 3), cd:5, lab:{ AB:{ t:`${a} cm`, c:"a" }, BC:{ t:`${b} cm`, c:"b" }, AD:{ t:`${h} cm` }, CD:{ t:"?", c:"u" } } }), calc:true, why:() => `The square on AC is ${a * a} + ${b * b} = ${X} cm². Keep it as an area. AD is the hypotenuse of triangle ACD, so ${h * h} ${MINUS} ${X} = ${Y}, and CD is about <b>${dpT(Math.sqrt(Y), 1)} cm</b>.` }, [sideF(v, [w !== v ? [w, "Very close. AC was rounded too soon. Keep the square on it, and round only at the end."] : null, [rd(Math.sqrt(h * h + X), 1), "AD faces the right angle at C, so it is the hypotenuse. Take away."], [rd(Math.sqrt(X), 1), "That is AC. Now use triangle ACD."]].filter(Boolean), { dp:1 })], "@0@");
}
/* ---------- tap the first line that goes wrong ---------- */
const sg = v => vs(v, 4), WL = {
  dbl:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, [`x^2 = ${2 * a} + ${2 * b}`, `The sides were doubled. ${a} × ${a} = ${a * a}, and ${b} × ${b} = ${b * b}.`], `x^2 = ${2 * a + 2 * b}`, `x is about ${d1(Math.sqrt(2 * a + 2 * b))}`],
  hlf:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, `x^2 = ${a * a} + ${b * b}`, `x^2 = ${a * a + b * b}`, [`x = ${sg((a * a + b * b) / 2)}`, "The area was halved. The side is its square root."]],
  add:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, [`x^2 = ${a + b}^2`, "The sides were joined before they were squared. Only the areas join."], `x^2 = ${(a + b) ** 2}`, `x = ${a + b}`],
  par:(a, b) => [`x^2 = ${a}^2 + ${b}^2`, `x^2 = ${a * a} + ${b * b}`, [`x = ${a} + ${b}`, "The root was taken of each part. Join the areas first: it is the root of the total."], `x = ${a + b}`],
  opp:(c, a) => [[`x^2 = ${c}^2 + ${a}^2`, `The ${c} cm side is the hypotenuse, so its square is the biggest. Take the other one away.`], `x^2 = ${c * c} + ${a * a}`, `x^2 = ${c * c + a * a}`, `x is about ${d1(Math.hypot(c, a))}`],
  hls:(c, a) => [`x^2 = ${c}^2 ${MINUS} ${a}^2`, `x^2 = ${c * c} ${MINUS} ${a * a}`, `x^2 = ${c * c - a * a}`, [`x = ${sg((c * c - a * a) / 2)}`, "The area was halved. The side is its square root."]],
  sub:(c, a) => [`x^2 = ${c}^2 ${MINUS} ${a}^2`, [`x^2 = ${c - a}^2`, "The sides were taken away before they were squared. Square first."], `x^2 = ${(c - a) ** 2}`, `x = ${c - a}`]
};
function fsLine(level){
  const hy = half(), k = pick(hy ? level === "mild" ? ["dbl", "hlf", "add"] : ["par", "hlf", "add", "dbl"] : level === "mild" ? ["opp", "hls"] : ["opp", "sub", "hls"]), [p, q] = hy ? pick([[5, 7], [4, 6], [6, 7], [5, 8], [7, 4]]) : pick([[9, 5], [8, 3], [10, 7], [9, 4], [7, 5]]), L = WL[k](p, q), at = L.findIndex(Array.isArray), T = L.map(z => Array.isArray(z) ? z[0] : z), W = L[at][1], M = hy ? p * p + q * q : p * p - q * q, who = nm1();
  return PKQ({ cat:"py-fwork", key:"ln" + k, q:`${hy ? hyT(p, q) : shT(p, q)} ${who} works out the ${hy ? "hypotenuse" : "third side"}, ${it_("x")} cm. Tap the first line that is wrong.`, pic:"", why:() => `${W} It should end with ${NW(`${it_("x")} = ${rH(M)}`)}${isRt(M) ? "" : `, about ${d1(Math.sqrt(M))}`}.` }, { G:linePk(T), sol:[at], what:["line", "lines"], how:"Tap one line.", one:true, big:1.15, none:"Tap one of the lines first.", chk:on => on[0] === at ? true : on[0] < at ? "Nothing is wrong with that line." : "That line follows from the one above it. Something went wrong before it." });
}
/* ---------- somebody made a mistake ---------- */
const FSM = {
  add:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`The shorter sides are ${a} cm and ${b} cm, so the hypotenuse is ${a + b} cm.`, pic:triP({ a, b, sl:[`${a} cm`, `${b} cm`, "?"], u:2 }), L:[["The sides were added. It is the areas of the squares that join."], [`They should have been taken away: ${Math.abs(b - a)} cm.`, "The hypotenuse is the longest side."], ["You can’t find it without measuring.", "The squares tell you."]], w:`${a * a} + ${b * b} = ${c * c}, so the hypotenuse is <b>${Lc(c)}</b>. The way round the corner, ${a + b} cm, is longer.` }; },
  stop:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`${a * a} + ${b * b} = ${c * c}, so the hypotenuse is ${c * c} cm.`, pic:triP({ a, b, sl:[`${a} cm`, `${b} cm`, "?"], u:2 }), L:[[`${c * c} is the area of its square. The side still has to be found.`], [`${a * a} + ${b * b} isn’t ${c * c}.`, "The sum is right."], [`It should be ${b * b} ${MINUS} ${a * a}.`, "The missing square is the biggest, so joining is right."]], w:`Which number times itself makes ${c * c}? The hypotenuse is <b>${Lc(c)}</b>.` }; },
  half:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), hf = nP(c * c / 2); return { q:`The missing square is ${c * c} cm², so its side is ${hf} cm.`, L:[["The area was halved. Which number times itself makes it?"], ["It should have been divided by 4.", "That works for the distance round it, not for its area."], ["Its side should be doubled.", `Then it would be even longer. Try ${hf} × ${hf}.`]], w:`${xx(c)}, so its side is <b>${Lc(c)}</b>.` }; },
  long:() => { const [c, a] = pick([[10, 6], [13, 5], [9, 5], [8, 3]]), w = d1(Math.hypot(c, a)), M = c * c - a * a; return { q:`The hypotenuse is ${c} cm and another side is ${a} cm. So the third side is about ${w} cm.`, pic:sidesP([a * a, M], 1), L:[["The third side came out longer than the hypotenuse. The squares were joined, not taken away."], ["It should have been written with a root sign.", "That wouldn’t help. Compare it with the hypotenuse."], ["The two sides should have been added.", `That gives ${a + c} cm, even longer than the hypotenuse.`]], w:`${c * c} ${MINUS} ${a * a} = ${M}, so the third side is <b>${rC(M)}</b>${isRt(M) ? "" : `, about ${d1(Math.sqrt(M))} cm`}.` }; },
  exact:() => { const [a, b] = pick([[4, 5], [5, 6], [2, 3], [3, 7]]), M = a * a + b * b, v = d1(Math.sqrt(M)); return { q:`The hypotenuse is exactly ${v} cm.`, pic:sidesP([a * a, b * b], 2), L:[[`${v} was rounded. Exactly, it is ${rC(M)}.`], [`${M} isn’t the area of its square.`, `${a * a} + ${b * b} = ${M}, so it is.`], ["A side can’t be a decimal.", "It can. But is this one exact?"]], w:`${v} × ${v} = ${nP(sq2(+v))}, not ${M}. So ${v} cm is close, and <b>${rC(M)}</b> is exact.` }; },
  parts:() => { const [a, b] = pick([[4, 5], [5, 7], [3, 5]]), M = a * a + b * b; return { q:`${NW(`${it_("x")} = ${RAD(`${a * a} + ${b * b}`)}`)}, so ${NW(`${it_("x")} = ${a} + ${b} = ${a + b}`)}.`, L:[["The root was taken of each part. It is the root of the total."], [`${RAD(a * a)} isn’t ${a}.`, `${xx(a)}, so it is.`], ["It should be a take-away.", "Nothing says which side is missing. Look at the working."]], w:`${a * a} + ${b * b} = ${M} first. So ${NW(`${it_("x")} = ${RAD(M)}`)}, about <b>${d1(Math.sqrt(M))}</b>.` }; },
  isos:() => { const [s, w] = pick([[5, 6], [13, 10], [10, 12], [17, 16]]), h = Math.sqrt(s * s - w * w / 4); return { q:`Two sides of this triangle are ${s} cm, and the base is ${w} cm. Its height is ${NW(`${RAD(`${s * s} ${MINUS} ${w * w}`)} cm`)}.`, L:[["The right-angled triangle has only half of the base."], ["The squares should have been joined.", `The ${s} cm side faces the right angle, so taking away is right.`], ["This triangle has no height.", "Every triangle has a height. Where does it land?"]], w:`Half of the base is ${w / 2} cm. ${s * s} ${MINUS} ${w * w / 4} = ${h * h}, so the height is <b>${Lc(h)}</b>.` }; },
  which:() => { const [a, b] = pick([[3, 4], [6, 8], [5, 12]]), c = Math.hypot(a, b), M = b * b - a * a; return { q:`Two sides of a right-angled triangle are ${a} cm and ${b} cm, so the third side has to be ${c} cm.`, L:[[`The ${b} cm side could be the hypotenuse.`], [`${a * a} + ${b * b} isn’t ${c * c}.`, "The sum is right."], ["Two sides aren’t enough to find the third.", "They are, once you know which one faces the right angle."]], w:`If ${a} cm and ${b} cm are the shorter sides, the third is ${Lc(c)}. If ${b} cm is the hypotenuse, the third side is <b>${rC(M)}</b>, about ${d1(Math.sqrt(M))} cm.` }; }
};
const fsMis = misQ("py-fmis", FSM, { sweet:["add", "stop", "half"], mild:["long", "stop", "exact", "half"], medium:["long", "exact", "parts"], spicy:["parts", "isos", "which"] });
const FS_PLAN = () => ({
  sweet:[fsArea, fsSetH, fsStory, fsArea, fsSetS, fsHyp, fsSense, fsShort, or2(fsMap, fsWalk), fsMis],
  mild:[fsArea, fsExact, fsStory, fsBtw, fsSetS, or2(fsRoof, fsPosts), fsExact, fsSense, fsLine, fsMis],
  medium:[fsWhich, fsEqn, fsDec, fsStory, fsSense, or2(fsRhom, fsShare), fsBuy, fsDec, fsLine, fsMis],
  spicy:[fsRoot, or2(fsSlip, fsTree), fsIso, or2(fsBase, fsShare), fsWhich, fsRod, or2(fsRide, fsEarly), fsLine, fsRoot, fsMis]
});
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: squares you can count, and
   triads. Mild: roots between two whole numbers, and turned triangles.
   Medium: letters, decimals and stories. Spicy: work backwards, two steps,
   and what is always true. The squares are beside the question at Sweet
   and Mild; at Medium and Spicy a student asks for them.
   ===================================================================== */
const or2 = (f, g) => Object.assign(level => (half() ? f(level) || g(level) : g(level) || f(level)), { two:[f, g] });
const PLANS_Q = {
  sa:typeof SA_PLAN === "undefined" ? null : SA_PLAN(),
  th:typeof TH_PLAN === "undefined" ? null : TH_PLAN(),
  fs:typeof FS_PLAN === "undefined" ? null : FS_PLAN(),
  ra:typeof RA_PLAN === "undefined" ? null : RA_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["sa", "th", "fs", "ra", "sa", "th", "fs", "ra", "mx", "fs"], mild:["sa", "th", "fs", "ra", "mx", "sa", "th", "fs", "ra", "mx"], medium:["fs", "th", "ra", "mx", "sa", "fs", "ra", "mx", "th", "mx"], spicy:["fs", "ra", "mx", "sa", "th", "mx", "ra", "fs", "mx", "mx"] };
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "") + "|" + (it.steps[0].mode ? JSON.stringify([it.steps[0].L, it.steps[0].X, it.steps[0].d, it.steps[0].sol]) : (it.steps[0].tpl || "") + (it.steps[0].rows || []).map(r => r.lab || r.h).join("/")) + "|" + (it.pic || "").length;
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__PYQ_DEBUG__) console.error(e); } } return last; };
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
const onRequest = () => !lowL(Q.levelKey);
/* a model that explains the answer comes after it: the panel waits */
const gated = it => !!(it && it.mq && !it.settled && (it.after || onRequest() && !it.modelOpen)), canAsk = it => !!(it && it.mq && !it.settled && !it.after && !it.modelOpen);
/* Sweet and Mild: the steps are there to press. Medium: on request. Spicy: only after checking */
const figOnly = () => false;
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
const DROPS = new Set(["call", "live"]);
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
  if(g){ const q = canAsk(it); $("gateP").innerHTML = q ? it.askW || "Stuck? The squares can help." : "Check your answer first. Then the picture shows why."; $("gateBtn").hidden = !q; $("gateBtn").textContent = it.askB || "Show the squares"; $("gateSm").hidden = !q; $("board").textContent = ""; if(E) E.reset(); renderHint(); panelHead(); return; }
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
$("gateBtn").addEventListener("click", () => { if(!canAsk(MQ)) return; MQ.modelOpen = MQ.modelUsed = true; hintKey = ""; paint(); });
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
    let res = s.fields.map((f, i) => markF(f, s.vals[i]));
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
  if(s.t === "pk") return markPk(it, s);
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
  if(s.sel == null) return { invalid:"Choose an answer first." };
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
    if(!it.mq || gated(it) || !E || !hasHelp(it)) return setPrompt("", "");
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
  if(s.t === "pk") return pkHTML(it, s);
  if(s.t === "cf"){
    const B = (i, v, w) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}|${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}${s.rows.every(r => plainT(r.h).length <= 16) ? " inl" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc"){
    const G1 = s.gph;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${G1 ? " gph" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = lock && o.ok ? " right" : "", L = "ABCDEFGH"[i];
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${lock ? " disabled" : ""}${G1 ? ` aria-label="Choice ${L}${o.h.name ? ": " + esc(o.h.name) : ""}"` : ""}><span class="key">${L}</span>${G1 ? o.h.svg : `<span class="mo">${NB(o.h)}</span>`}</button>`;
    }).join("") + `</div>`;
  }
  const box = i => { if(s.t === "num" && s.fields[i].fr) return frBox(s, i, lock, s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "") + (s.fields[i].unit ? `<span class="unitS">${s.fields[i].unit}</span>` : ""); const f = s.t === "eqn" ? { w:"eqnI" } : s.fields[i], m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);
  const nf = false, tf = s.fields.some(f => f.fr) && !lock;
  if(s.over) return overH(s, box);
  return s.tpl.split("|").map(L => L.includes("<") ? L : L.replace(/[A-Za-z][A-Za-z ]{2,}/g, m => m.replace(/^(.*?)( *)$/, '<span class="uw">$1</span>$2'))).map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  Calc.sync(it); loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  if(puzOpen(it)){ $("qCard").innerHTML = puzCard(it); setPrompt(it.puz.msg || "", "hint"); bindPuz(); paintModel(); if(fitBoard()) paintModel(); fitPic(); $("prevBtn").disabled = Q.i === 0; $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →"; $("nextBtn").classList.remove("ready"); return; }
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "bd" || s.t === "pk" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : s.t === "pk" ? " isBd m-pk" : s.over ? " isOv" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic || it.puz || it.settled && it.pic2 ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.puz) h += puzEnd(it); else if(it.pic || it.settled && it.pic2) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  lastInput = card.querySelector("input:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(isDone(s)){ next(); return; }
      nextBox(card, s, inp);
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
  if(s.t === "bd" && !isDone(s)) bindBd(s);
  if(s.t === "pk" && !isDone(s)) bindPk(s);
  bindFr(card, it, s);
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
function focusAnswer(){ const el = $("qCard").querySelector("input:not([readonly])"); if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true }); }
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
  const it = cur(), s = it.steps[0]; if(isDone(s) || puzOpen(it)) return;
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
   the teacher's reports, and what each level says. A kind that was in the
   quizzes before keeps its id (py-…), so that results go on together.
   ===================================================================== */
const CAT_NAMES = {
  "sa-area":"How big is the square?", "sa-cut":"A tilted square: the box and its corners", "sa-side":"From an area to a side", "sa-root":"What a square root is", "sa-exact":"A side, exactly and as a decimal", "sa-bet":"Between two whole numbers", "sa-line":"Roots on a number line and in order", "sa-make":"Making a square on dot paper", "sa-dbl":"Sides and areas that grow", "sa-pat":"Across, up and area", "sa-next":"From one square to the next", "sa-mis":"Explaining mistakes with squares",
  "py-hyp":"Which side is the hypotenuse?", "py-long":"The longest side", "py-sq":"The squares on the sides", "py-fit":"Do the two smaller squares fill the biggest?", "py-puz":"Cut and move: why it is true", "py-frame":"Four triangles in a frame", "py-words":"The theorem in words", "py-rule":"The theorem in symbols", "py-asn":"Always, sometimes or never?", "py-two":"Two triangles that share a side", "py-tmis":"Explaining mistakes with the theorem",
  "py-farea":"The missing square", "py-fhyp":"Find the hypotenuse", "py-fshort":"Find a shorter side", "py-exact":"Exact answers (square roots)", "py-btw":"Between which whole numbers?", "py-dec":"As a decimal", "py-which":"Which equation finds the side?", "py-sense":"Does the answer make sense?", "py-story":"Find a side in a story", "py-more":"Two steps to a side", "py-fwork":"Which line goes wrong?", "py-fmis":"Explaining mistakes with a missing side",
  "py-ctest":"Is there a right angle?", "py-ckind":"Wider, narrower, or a right angle?", "py-clong":"Which square goes on its own?", "py-triad":"Pythagorean triads", "py-tcomp":"Complete a triad", "py-big":"Triads made bigger", "py-conv":"The theorem or its converse?", "py-cwork":"Which line goes wrong?", "py-cctx":"Is it a right angle? In a story", "py-cmis":"Explaining mistakes with the converse",
  "py-way":"Join, take away, or test?", "py-prob":"Problems: draw it first"
};
const SUB = {
  sa:"Ten questions on squares. How big is it? How long is its side?",
  th:"Ten questions on the three squares of a right-angled triangle.",
  fs:"Ten questions on finding a side. Find the missing square first.",
  ra:"Ten questions on testing a corner with three squares.",
  mix:"Ten questions from the whole topic: squares, the theorem, a missing side, and a corner to test."
};
const DESC = {
  sa:{ sweet:"Count the square centimetres. Go back from the area to the side.", mild:"Tilted squares, and sides that aren’t whole numbers.", medium:"Exact lengths and decimals. Across, up and area.", spicy:"Work backwards, and say what is always true." },
  th:{ sweet:"Find the longest side. Move the pieces of two squares.", mild:"Turned triangles, a missing square, and other letters.", medium:"Sides named by their corners, and the reason it works.", spicy:"Rearrange it, and use it twice." },
  fs:{ sweet:"Join two squares, or take one away. Whole answers.", mild:"Exact answers with a root sign, and about how long.", medium:"Equations, decimals and stories. A calculator is there.", spicy:"Two steps, roots for sides, and longer stories." },
  ra:{ sweet:"Too small, too big, or just right?", mild:"Triads, and triads made bigger.", medium:"Set out a test, and find the line that goes wrong.", spicy:"Measured sides, and why the converse needs its own reason." },
  mix:{ sweet:"Squares you can count, and whole answers.", mild:"Turned triangles and square roots.", medium:"Choose the way in. Stories and decimals.", spicy:"Several steps, and nothing says which theorem." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
/* =====================================================================
   THE CALCULATOR: the site's MMT-100AU, docked.
   Written from tools/quiz-frame/calc/dock.js, the one source: change it
   there, then build the quizzes again (README beside it).
   o = { key:  where "open or closed" is remembered (localStorage),
         input: () => the answer box used last (or null),
         put:   (box, text, value) => puts the result in that box, false if it can't,
         opened: () => runs when a student opens it,
         stats: true: the Statistics results can be tapped to put one in the answer
                (n, Σx, Σx², x̄, σx, sx; the quartiles and the median are left out: they are what the quiz asks for),
         statPut: () => runs when a statistic is put in }
   ===================================================================== */
const MMT_DOCK = o => {
  const id = x => document.getElementById(x), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  let open = false, pos = null;
  const frame = () => id("calcFrame");
  const win = () => { try{ return frame().contentWindow || null; } catch(e){ return null; } };
  const api = () => { try{ return win().MMTCalc || null; } catch(e){ return null; } };
  const box = () => { const b = o.input(); return b && !b.readOnly && !b.disabled && document.contains(b) ? b : null; };
  function size(){
    const el = id("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const room = innerHeight - (el.offsetHeight - frame().offsetHeight) - 24;
    const h = Math.round(Math.min(room, lim(small ? innerHeight * .62 : innerHeight - 150, 360, 640)));
    el.style.setProperty("--ch", h + "px"); el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = id("calc"); if(!pos){ el.style.left = el.style.top = el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = lim(pos.x, 6, innerWidth - r.width - 6); pos.y = lim(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){ if(allowed) id("calcPut").disabled = !box(); }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open) o.opened();
    id("calc").hidden = !open;
    const b = id("calcBtn"); b.setAttribute(b.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", String(open)); b.classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", "/calculator/?embed=1");
    if(!quiet){ try{ localStorage.setItem(o.key, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); if(!quiet) focusIt(); }
  }
  /* with a keyboard and a mouse, what is typed next goes to the calculator */
  function focusIt(){ if(!matchMedia("(hover:hover) and (pointer:fine)").matches) return; try{ win().focus(); } catch(e){} }
  const shake = () => { const b = id("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); };
  /* as few digits as it needs: 1016.5, not 1016.4999999999999 */
  const plain = v => String(+v.toPrecision(11));
  function put(v){
    const b = box(); if(!b) return false;
    if(v == null || !isFinite(v)){ shake(); return false; }
    if(o.put(b, plain(v), v) === false) return false;
    b.classList.remove("right", "wrong"); b.focus({ preventScroll:true });
    const cell = b.closest(".cell") || b; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
    return true;
  }
  /* the frame has loaded: Escape closes it, and a Statistics result can be tapped */
  function ready(){
    const w = win(), d = w && w.document; if(!d || !w.MMTCalc) return;
    d.addEventListener("keydown", e => { if(e.key === "Escape"){ toggle(false); const b = box(); if(b) b.focus({ preventScroll:true }); } });
    if(open && document.activeElement === frame()) focusIt();
    const tab = o.stats && d.getElementById("statResTable"); if(!tab) return;
    const st = d.createElement("style");
    st.textContent = "#statResTable tr:nth-child(n+7){display:none}#statResTable tr{cursor:pointer}#statResTable tr:hover td{background:rgba(22,163,74,.16)}"
      + "#statResTable td:last-child::after{content:' ↵';opacity:.55}.mmtTap{margin:.5em 0 0;font-size:4.4cqw;font-weight:700;text-align:center}";
    d.head.append(st);
    const p = d.createElement("p"); p.className = "mmtTap"; p.textContent = "Tap a result to put it in your answer."; tab.after(p);
    tab.addEventListener("click", e => {
      const tr = e.target.closest("tr"); if(!tr) return;
      const v = parseFloat(tr.cells[1].textContent.replace(/−/g, "-").replace(/[\s\u00a0\u202f]/g, ""));
      if(isFinite(v) && put(v) && o.statPut) o.statPut();
    });
  }
  function build(){
    if(!allowed){ id("calcBtn").hidden = true; id("calc").hidden = true; return; }
    frame().addEventListener("load", ready);
    id("calcBtn").addEventListener("click", () => toggle());
    id("calcClose").addEventListener("click", () => toggle(false));
    id("calcPut").addEventListener("mousedown", e => e.preventDefault());
    id("calcPut").addEventListener("click", () => { const c = api(); if(c) put(c.value); });
    /* a new question, or another box: can the result go anywhere? */
    if(id("qCard")) new MutationObserver(paint).observe(id("qCard"), { childList:true, subtree:true });
    document.addEventListener("focusin", paint);
    const head = id("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = id("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    const stop = () => { dg = null; }; head.addEventListener("pointerup", stop); head.addEventListener("pointercancel", stop);
    document.addEventListener("keydown", e => {
      if(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.target && e.target.isContentEditable) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !id("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(o.key); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, put, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
};
const Calc = (() => {
  let may = false;
  const D = MMT_DOCK({ key:"mmt.probabilityQuiz.calc", input:() => lastInput, opened:() => { if(Q.levelKey) Q.calcUsed = true; },
    put:(inp, t) => { const it = cur(); if(!it) return false; const s = it.steps[0]; if(inp.dataset.fr != null){ const A = [...$("qCard").querySelectorAll(`[data-fr="${inp.dataset.fr}"]`)]; A.forEach(e => { e.value = ""; }); A[0].value = t; s.vals[+inp.dataset.fr] = t; lastInput = A[0]; } else { inp.value = t; s.vals[+inp.dataset.v] = t; } } });
  const atLevel = () => D.allowed && !!Q.levelKey && !lowL(Q.levelKey), no = () => { const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. You can do it without.", "warn"); };
  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $("calcBtn"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle("off", !may); b.setAttribute("aria-disabled", String(!may)); b.title = may ? "Calculator on or off (C)" : "No calculator for this one"; if(D.open && !may) D.toggle(false, true); }
  function build(){
    /* the dock's own button and C key wait for these two */
    $("calcBtn").addEventListener("click", e => { if(!may && !D.open){ e.stopImmediatePropagation(); no(); } }, true);
    document.addEventListener("keydown", e => { if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !may && !D.open && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || "")){ e.stopImmediatePropagation(); no(); } }, true);
    D.build(); if(D.open) D.toggle(false, true); $("calcBtn").hidden = true;
  }
  return { build, toggle:on => { if(on && !may) return no(); D.toggle(on); }, paint:D.paint, allowed:D.allowed, sync, atLevel, keepOnScreen:D.keepOnScreen, get open(){ return D.open; }, get api(){ return D.api; } };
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
  if(!onRequest()) return "model:beside";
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
window.__PYQ__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, rowPk, puzOpen, puzPlace, quadOf, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
