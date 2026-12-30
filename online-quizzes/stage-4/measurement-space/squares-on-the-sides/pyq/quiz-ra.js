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
ENG.cr = (function(HOOK){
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
     IS THE CORNER RIGHT?: settings
     A length is on an edge, in cm. An area is inside a square, in cm². Testing a corner is always the same three moves: which side is the longest, do the two smaller squares fill the biggest, and what does that say about the corner that faces it?
     ===================================================================== */
  const STORE = "mmt.cornerRight.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Too big, too small?", 2:"Triads", 3:"Make it bigger", 4:"Theorem or converse?" };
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
     1  { k:"tr", z, r, fl } three sides, given as the areas of their squares, in any order: is the corner that faces the longest one a right angle? · { k:"ln", L, z } the same in words, with letters: z = the squares of L0L1, L1L2, L0L2 · { k:"me", a, b, c } c was measured to the nearest tenth · { k:"op", a, b } which lengths could the third side be?
     2  { k:"cd", c } two square number cards that make another · { k:"ck", n } is it a triad? · { k:"wn", z, x } right‑angled, but not a triad · { k:"mi", n } one number of three isn't known (0) · { k:"bd", r } a border of r × r small squares · { k:"od" } can all three be odd?
     3  { k:"bg", n, x } every side x times as long · { k:"fm", n } which smaller one is it made from? · { k:"qk", n, x, miss } find a side with no squares · { k:"ad", n, p } add p to every side · { k:"nm", n, x } a near miss, made bigger
     4  { k:"wy", t, n, miss, r, fl } theorem or converse? · { k:"cx", c } the same, from life · { k:"ar", n } the area needs a right angle first · { k:"qd", s } a four‑sided figure: one, and then the other · { k:"wr", e, n, w } which line goes wrong? · { k:"rv", n } why does it work backwards? · { k:"bk", i } which backwards statements are true?
     ===================================================================== */
  /* a triangle is turned so that no side follows the edge of the screen: that would help the eye */
  const sq2 = v => n9(v * v), CN = [BL, OR, PL], CW3 = ["blue", "orange", "purple"], TURN = [25, -30, 115, 150, 205, -65, 40], flip = () => Math.random() < .5, S3 = L => L.map(sq2), mixL = L => { const b = L.slice(); for(let i = b.length - 1; i > 0; i--){ const j = rnd(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const gcd3 = n => gcd(gcd(n[0], n[1]), n[2]), listH = (L, w = "and") => L.length < 2 ? String(L[0]) : `${L.slice(0, -1).join(", ")} ${w} ${L[L.length - 1]}`, ang1 = g => `${rd1(g).toFixed(isInt(rd1(g)) && Math.abs(g - Math.round(g)) < 1e-9 ? 0 : 1)}°`;
  /* what a right angle looks like in words: v is "r", "n" or "w" */
  const VW = { r:"a right angle", n:"narrower than a right angle", w:"wider than a right angle" }, FIT = { r:"just right", n:"too big", w:"too small" };
  /* from life. th: the corner is known, and a side is wanted · cv: three lengths are known, and the corner is wanted */
  const CXT = [
    { t:"cv", u:"cm", n:[30, 40, 50], f:"rc", s:n => `A picture frame is ${n[0]} wide and ${n[1]} high. From corner to corner it measures ${n[2]}.`, a:"Is its corner a right angle?", w:"the corner of the frame" },
    { t:"th", u:"cm", n:[60, 32, 68], miss:2, f:"rc", s:n => `A screen is a rectangle, ${n[0]} wide and ${n[1]} high.`, a:"How far is it from corner to corner?", w:"the distance from corner to corner", y:"it is a rectangle, and the corners of a rectangle are right angles" },
    { t:"cv", u:"cm", n:[90, 216, 235], f:"rc", s:n => `A door frame is ${n[0]} wide and ${n[1]} high. From corner to corner it measures ${n[2]}.`, a:"Is its corner a right angle?", w:"the corner of the door frame" },
    { t:"th", u:"m", n:[2.5, 6, 6.5], miss:1, f:"wl", dec:"ladder", s:n => `A ladder ${n[2]} long leans on a vertical wall. Its foot is on level ground, ${n[0]} from the wall.`, a:"How far up the wall does it reach?", w:"the height it reaches", y:"a vertical wall and level ground meet at a right angle" },
    { t:"cv", u:"m", n:[3, 4, 5], f:"rc", s:n => `The edges of a garden bed are ${n[0]} and ${n[1]} long. The distance between their ends is ${n[2]}.`, a:"Is its corner a right angle?", w:"the corner of the garden bed" },
    { t:"th", u:"m", n:[5, 12, 13], miss:2, f:"wl", dec:"pole", s:n => `A flagpole ${n[1]} high stands straight up from level ground. A wire goes from its top to a peg ${n[0]} from its foot.`, a:"How long is the wire?", w:"the length of the wire", y:"the pole stands straight up from level ground" },
    { t:"cv", u:"cm", n:[20, 21, 28], f:"tr", s:n => `The two arms of a shelf bracket are ${n[0]} and ${n[1]} long. Their ends are ${n[2]} apart.`, a:"Is its corner a right angle?", w:"the corner of the bracket" },
    { t:"th", u:"m", n:[150, 80, 170], miss:2, f:"rc", s:n => `A park is a rectangle, ${n[0]} long and ${n[1]} wide. A path goes straight across it, from corner to corner.`, a:"How long is the path?", w:"the length of the path", y:"it is a rectangle, and the corners of a rectangle are right angles" },
    { t:"cv", u:"cm", n:[60, 91, 109], f:"rc", s:n => `A table top is ${n[0]} wide and ${n[1]} long. From corner to corner it measures ${n[2]}.`, a:"Is its corner a right angle?", w:"the corner of the table top" },
    { t:"th", u:"m", n:[2.4, 1, 2.6], miss:2, f:"rc", s:n => `A gate is a rectangle, ${n[0]} wide and ${n[1]} high. It needs a brace from corner to corner.`, a:"How long is the brace?", w:"the length of the brace", y:"it is a rectangle, and the corners of a rectangle are right angles" },
    { t:"cv", u:"cm", n:[40, 42, 58], f:"tr", s:n => `Two edges of a flag are ${n[0]} and ${n[1]} long. Its third edge is ${n[2]}.`, a:"Does the flag have a right angle?", w:"the corner between the two shorter edges" },
    { t:"cv", u:"m", n:[9, 12, 14.8], f:"rc", s:n => `Two edges of a court are marked ${n[0]} and ${n[1]} from the same corner. The two marks are ${n[2]} apart.`, a:"Is that corner a right angle?", w:"the corner of the court" }
  ];
  const unL = (v, u) => `${nS(v)} ${u}`, unA = (v, u) => `${nS(v)} ${u}²`;
  const CXO = (u, n) => ({ t:"cv", u, n, f:"rc", s:z => `Two edges that meet at a corner are ${z[0]} and ${z[1]} long. The distance between their ends is ${z[2]}.`, a:"Is that corner a right angle?", w:"the corner" });
  /* statements, and the same thing backwards. b: is the backwards one always true? */
  const BKS = [
    { P:"It is a square", Q:"it has four equal sides", s:"4 equal sides → a square", b:false, y:"a rhombus has four equal sides as well, and it need not have right angles." },
    { P:"A triangle has three equal sides", Q:"it has three equal angles", s:"3 equal angles → 3 equal sides", b:true, y:"three equal angles are 60° each, and then the sides are equal too." },
    { P:"A whole number is a multiple of 4", Q:"it is even", s:"even → a multiple of 4", b:false, y:"6 is even, and it isn’t a multiple of 4." },
    { P:"A whole number ends in 0", Q:"it is a multiple of 10", s:"a multiple of 10 → ends in 0", b:true, y:"every multiple of 10 ends in 0." },
    { P:"It is a rectangle", Q:"its diagonals are the same length", s:"equal diagonals → a rectangle", b:false, y:"some other shapes have equal diagonals too, such as an isosceles trapezium." },
    { P:"A triangle has two equal sides", Q:"it has two equal angles", s:"2 equal angles → 2 equal sides", b:true, y:"if two angles match, the sides that face them match." },
    { P:"A whole number is odd", Q:"its square is odd", s:"an odd square → an odd number", b:true, y:"an even number has an even square, so an odd square can only come from an odd number." },
    { P:"A number is 5", Q:"its square is 25", s:"a square of 25 → 5", b:false, y:"the square of −5 is 25 as well." }
  ];
  const THM = { P:"The corner is a right angle", Q:"The two smaller squares fill the biggest one" };
  function derive(q){
    if(q.z && q.k !== "wn"){ const T = tri3(q.z, q.r, q.fl); return Object.assign(T, { z:q.z, W:winT([T.T]), l:q.z.map(rN) }); }
    if(q.k === "me"){ const z = [sq2(q.a), sq2(q.b), sq2(q.c)], T = tri3(z), p = n9(q.c - .05), r = n9(q.c + .05); return Object.assign(T, { p, r, P2:sq2(p), R2:sq2(r), C2:z[2], in:T.S > sq2(p) && T.S < sq2(r), lo:n9(q.c - .1), hi:n9(q.c + .1), W:winT([T.T]) }); }
    if(q.k === "op"){ const { a, b } = q, S1 = sq2(a) + sq2(b), D = sq2(b) - sq2(a), lo = b - a + 1, hi = a + b - 1, mk = []; for(let c = lo; c <= hi; c++) mk.push([c, kindOf(a, b, c)]); const w1 = mk.filter(m => m[1] === "w" && m[0] < b).map(m => m[0]), w2 = mk.filter(m => m[1] === "w" && m[0] > b).map(m => m[0]), nn = mk.filter(m => m[1] === "n").map(m => m[0]); return { a, b, S:S1, D, lo, hi, mk, c:Math.sqrt(S1), w1, w2, nn, sm:Math.max(...w1), ac:nn[nn.length - 1] }; }
    if(q.k === "cd"){ const c = q.c, ok = []; c.forEach((x, i) => c.slice(i + 1).forEach(y => { if(perf(x + y)) ok.push([x, y]); })); return { c, ok, best:ok[0], tri3:tri3([ok[0][0], ok[0][1], ok[0][0] + ok[0][1]]) }; }
    if(q.k === "ck"){ const T = tri3(S3(q.n)); return Object.assign(T, { n:T.s.map(Math.round), W:winT([T.T]), yes:T.v === "r" }); }
    if(q.k === "wn"){ const T = tri3(q.z); return Object.assign(T, { W:winT([T.T]), l:T.A.map(rN) }); }
    if(q.k === "mi"){ const m = q.n.indexOf(0), kn = q.n.filter(v => v), hy = m === 2, M = hy ? sq2(kn[0]) + sq2(kn[1]) : sq2(kn[1]) - sq2(kn[0]), r = Math.sqrt(M), yes = isInt(n9(r)), z = hy ? [sq2(kn[0]), sq2(kn[1]), M] : [M, sq2(kn[0]), sq2(kn[1])], T = tri3(z); return Object.assign(T, { m, kn, hy, M, r, yes, fl_:Math.floor(r + 1e-9), W:winT([T.T]) }); }
    if(q.k === "bd"){ const r = q.r, n = (r * r - 1) / 2; return { r, n, b:r * r, o:n + 1 }; }
    if(q.k === "od") return {};
    if(q.k === "bg" || q.k === "nm"){ const n = q.n, x = q.x, T = tri3(S3(n)), T2 = tri3(S3(n.map(v => n9(v * x)))); return { n, x, T, T2, N:T.s.map(n9), M:T.s.map(v => n9(v * x)), W:winT([T2.T]), W0:winT([T.T]) }; }
    if(q.k === "fm"){ const f = gcd3(q.n), n = q.n.map(v => v / f), T = tri3(S3(n)), T2 = tri3(S3(q.n)); return { f, n:T.s.map(Math.round), N:T2.s.map(Math.round), T, T2, W:winT([T2.T]), yes:T.v === "r" }; }
    if(q.k === "qk"){ const N = q.n.map(v => n9(v * q.x)), m = q.miss, T = tri3(S3(N)); return { N, m, kn:[0, 1, 2].filter(i => i !== m), T, W:winT([T.T]), v:N[m] }; }
    if(q.k === "ad"){ const N = q.n.map(v => v + q.p), T = tri3(S3(q.n)), T2 = tri3(S3(N)); return { n:q.n, N, T, T2, W:winT([T2.T]), W0:winT([T.T]) }; }
    if(q.k === "wy"){ const T = tri3(S3(q.n), q.r, q.fl); return Object.assign(T, { W:winT([T.T]), th:q.t === "th", m:q.miss }); }
    if(q.k === "cx"){ const C = q.c >= 0 ? CXT[q.c] : CXO(q.u, q.n), n = C.n, T = tri3(S3(n)), th = C.t === "th", A = S3(n), g = th ? 90 : T.v === "r" ? 90 : Math.acos((A[0] + A[1] - A[2]) / (2 * n[0] * n[1])) / RADN, P = { A:[0, 0], B:[n[0], 0], D:[n[1] * cs_(g), n[1] * sn_(g)] }; if(C.f === "rc") P.C = vA(P.B, P.D); return { C, n, u:C.u, th, A, S:n9(A[0] + A[1]), d:n9(A[0] + A[1] - A[2]), v:T.v, g, P, W:boxW(Object.values(P)), m:C.miss, M:th ? A[C.miss] : null }; }
    if(q.k === "ar"){ const T = tri3(S3(q.n)); return Object.assign(T, { W:winT([T.T]), n:T.s.map(Math.round), ar:n9(q.n[0] * q.n[1] / 2) }); }
    if(q.k === "qd"){ const [a, b, c, d] = q.s, X = a * a + b * b, x = Math.sqrt(X), S1 = X + c * c, D2 = d * d, P = { A:[0, a], B:[0, 0], C:[b, 0] }, cg = (X + c * c - D2) / (2 * x * c), g = Math.abs(S1 - D2) < 1e-9 ? 90 : Math.acos(cg) / RADN, ca = Math.atan2(a, -b) / RADN, t = ca - g; P.D = [b + c * cs_(t), c * sn_(t)]; return { X, S:S1, D2, P, W:boxW(Object.values(P)), yes:S1 === D2, x, g }; }
    if(q.k === "wr"){ const T = tri3(S3(q.n), 0); return Object.assign(T, { W:winT([T.T]) }); }
    if(q.k === "rv"){ const A = S3(q.n); return { n:q.n, A, S:A[2] }; }
    if(q.k === "bk") return { L:q.i.map(i => BKS[i]) };
    return {};
  }
  const qSig = q => JSON.stringify([q.tab, q.l, q.k, q.z, q.r, q.fl, q.L, q.a, q.b, q.c, q.n, q.x, q.miss, q.p, q.t, q.s, q.e, q.w, q.i, q.own && q.own.n]);
  const okQ = () => ({ ok:true });

  const VTX = ["PQR", "XYZ", "KLM", "DEF", "RST", "ABC"], tu = q => Object.assign(q, { r:pick(TURN), fl:flip() }), mz = L => mixL(S3(L));
  /* sides: clearly too small, clearly too big, and just right · and the near ones, that an eye can't settle */
  const SM = [[4, 5, 8], [5, 6, 9], [4, 6, 9], [3, 6, 8], [5, 7, 10], [3, 5, 7]], BG = [[5, 6, 7], [6, 7, 8], [5, 7, 8], [4, 6, 6.5], [7, 8, 9], [6, 6, 7]].filter(L => L.every(isInt)), RT = [[6, 8, 10], [5, 12, 13], [3, 4, 5], [9, 12, 15], [8, 15, 17]], NR = [[4, 7, 8], [8, 9, 12], [4, 8, 9], [7, 11, 13], [6, 7, 9], [5, 7, 9], [6, 9, 11], [7, 9, 11], [8, 12, 14]];
  const TRD = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20], [10, 24, 26], [9, 40, 41], [12, 35, 37], [15, 20, 25], [16, 30, 34]], NTR = [[5, 6, 8], [7, 8, 11], [9, 10, 13], [6, 13, 14], [8, 9, 12], [10, 11, 15], [7, 14, 16], [12, 13, 18], [9, 13, 16]];
  const CDS = [[9, 16, 36, 49], [25, 64, 100, 144], [36, 49, 64, 100], [64, 100, 121, 225], [16, 49, 81, 144], [4, 9, 16, 81], [36, 100, 144, 576], [49, 64, 121, 576]];   /* exactly one pair in each makes another square number */
  const QDS = [[3, 4, 12, 13], [2, 3, 6, 7], [1, 2, 2, 3], [4, 6, 12, 14], [8, 6, 24, 26], [9, 12, 8, 17], [2, 4, 4, 6], [3, 4, 6, 8], [4, 5, 6, 9], [12, 9, 20, 25]];
  const GEN = {
    1:{ sweet:() => ({ k:"tr", z:mz(pick(pick([SM, BG, RT]))), r:0, fl:false }), mild:() => tu({ k:"tr", z:mz(pick(flip() ? NR : pick([SM, BG, RT, RT]))) }), med:() => pick([() => tu({ k:"ln", L:pick(VTX), z:mz(pick([[2.5, 6, 6.5], [1.5, 2, 2.5], [3.5, 12, 12.5], [4.5, 6, 7.5], [2.4, 3.2, 4], [3.6, 4.8, 6], [2.5, 4, 4.5], [3.5, 5, 6], [4.5, 6, 7], [2.8, 4.5, 5.3]])) }), () => tu({ k:"ln", L:pick(VTX), z:mixL(pick([[5, 11, 16], [7, 9, 16], [13, 36, 49], [6, 10, 16], [8, 17, 25], [6, 8, 16], [10, 14, 25], [12, 25, 36]])) }), () => { const [a, b, c] = pick([[4, 5, 6.4], [5, 6, 7.8], [3, 7, 7.6], [6, 7, 9.3], [4, 6, 7.3], [5, 8, 9.4], [4, 7, 8.1], [6, 9, 10.7]]); return { k:"me", a, b, c }; }])(), spicy:() => { const [a, b] = pick([[6, 8], [5, 12], [9, 12], [3, 4], [8, 15]]); return { k:"op", a, b }; } },
    2:{ sweet:() => ({ k:"cd", c:pick(CDS) }), mild:() => ({ k:"ck", n:mixL(pick(flip() ? TRD : NTR)) }), med:() => flip() ? (([z, x]) => ({ k:"wn", z, x }))(pick([[[2.25, 4, 6.25], 2], [[6.25, 36, 42.25], 2], [[.81, 1.44, 2.25], 10], [[.64, 2.25, 2.89], 10], [[20.25, 36, 56.25], 2], [[2, 7, 9], 0], [[5, 11, 16], 0], [[7, 9, 16], 0]])) : { k:"mi", n:pick([[20, 21, 0], [0, 24, 25], [9, 40, 0], [0, 15, 17], [12, 35, 0], [0, 12, 20], [8, 9, 0], [0, 11, 14], [10, 11, 0], [28, 45, 0], [0, 35, 37]]) }, spicy:() => Math.random() < .75 ? { k:"bd", r:pick([5, 7, 9, 11]) } : { k:"od" } },
    3:{ sweet:() => ({ k:"bg", n:pick([[3, 4, 5], [5, 12, 13], [3, 4, 5]]), x:pick([2, 3]) }), mild:() => flip() ? { k:"bg", n:pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), x:pick([3, 4, 5, 10]) } : { k:"fm", n:pick([[15, 20, 25], [30, 40, 50], [18, 24, 30], [25, 60, 65], [10, 24, 26], [21, 28, 35], [24, 45, 51], [10, 15, 20], [12, 18, 21], [20, 25, 35], [40, 75, 85]]) }, med:() => { const [n, x] = pick([[[3, 4, 5], 6], [[3, 4, 5], 8], [[3, 4, 5], .5], [[3, 4, 5], 1.5], [[3, 4, 5], 20], [[5, 12, 13], 3], [[5, 12, 13], .5], [[8, 15, 17], 2], [[5, 12, 13], 10], [[7, 24, 25], 2], [[3, 4, 5], .1]]); return { k:"qk", n, x, miss:pick([2, 2, 0, 1]) }; }, spicy:() => flip() ? { k:"ad", n:pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]), p:pick([1, 2, 10]) } : { k:"nm", n:pick([[4, 7, 8], [8, 9, 12], [4, 8, 9], [7, 11, 13]]), x:pick([2, 3, 10]) } },
    4:{ sweet:() => { const n = pick([[6, 8, 10], [3, 4, 5], [5, 12, 13], [9, 12, 15], [8, 15, 17]]); return flip() ? tu({ k:"wy", t:"th", n, miss:pick([2, 2, 0, 1]) }) : tu({ k:"wy", t:"cv", n:pick([n, pick([[5, 6, 8], [6, 7, 9], [4, 5, 6]])]), miss:null }); }, mild:() => ({ k:"cx", c:rnd(0, CXT.length - 1) }), med:() => pick([() => ({ k:"ar", n:pick([[9, 12, 15], [8, 15, 17], [10, 24, 26], [12, 16, 20], [7, 24, 25], [20, 21, 29], [6, 8, 10]]) }), () => ({ k:"qd", s:pick(QDS) }), () => { const e = pick(["lg", "sd", "rd", "op", "db"]); return { k:"wr", e, w:rnd(0, 5), n:pick({ lg:[[5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]], sd:[[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]], rd:[[4, 7, 8], [8, 9, 12], [7, 11, 13], [4, 8, 9]], op:[[9, 12, 15], [6, 8, 10], [5, 12, 13], [8, 15, 17]], db:[[3, 4, 5], [6, 8, 10], [5, 12, 13]] }[e]) }; }])(), spicy:() => flip() ? { k:"rv", n:pick([[5, 12, 13], [3, 4, 5], [8, 15, 17], [6, 8, 10], [20, 21, 29]]) } : { k:"bk", i:mixL([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4) } }
  };
  const FIRST = {
    1:{ sweet:{ k:"tr", z:[25, 64, 16], r:0, fl:false }, mild:{ k:"tr", z:[49, 16, 64], r:25, fl:false }, med:{ k:"ln", L:"PQR", z:[42.25, 6.25, 36], r:25, fl:false }, spicy:{ k:"op", a:6, b:8 } },
    2:{ sweet:{ k:"cd", c:[9, 16, 36, 49] }, mild:{ k:"ck", n:[17, 8, 15] }, med:{ k:"wn", z:[2.25, 4, 6.25], x:2 }, spicy:{ k:"bd", r:5 } },
    3:{ sweet:{ k:"bg", n:[3, 4, 5], x:2 }, mild:{ k:"bg", n:[5, 12, 13], x:3 }, med:{ k:"qk", n:[3, 4, 5], x:6, miss:2 }, spicy:{ k:"ad", n:[3, 4, 5], p:1 } },
    4:{ sweet:{ k:"wy", t:"th", n:[6, 8, 10], miss:2, r:0, fl:false }, mild:{ k:"cx", c:0 }, med:{ k:"qd", s:[3, 4, 12, 13] }, spicy:{ k:"rv", n:[5, 12, 13] } }
  };
  /* the first few questions of a level go through its kinds in a sensible order; after that they are mixed */
  const NEXT = { "1sweet":[{ k:"tr", z:[36, 25, 49], r:0, fl:false }, { k:"tr", z:[64, 36, 100], r:0, fl:false }], "1mild":[{ k:"tr", z:[144, 64, 81], r:-30, fl:false }, { k:"tr", z:[225, 81, 144], r:205, fl:false }, { k:"tr", z:[81, 64, 16], r:115, fl:false }], "1med":[{ k:"me", a:4, b:5, c:6.4 }, { k:"ln", L:"XYZ", z:[5, 16, 11], r:-30, fl:false }, { k:"me", a:6, b:7, c:9.3 }], "2sweet":[{ k:"cd", c:[36, 49, 64, 100] }], "2mild":[{ k:"ck", n:[8, 12, 9] }], "2med":[{ k:"mi", n:[20, 21, 0] }, { k:"mi", n:[8, 9, 0] }, { k:"wn", z:[2, 7, 9], x:0 }], "2spicy":[{ k:"od" }, { k:"bd", r:7 }], "3sweet":[{ k:"bg", n:[3, 4, 5], x:3 }], "3mild":[{ k:"fm", n:[15, 20, 25] }, { k:"fm", n:[10, 15, 20] }], "3med":[{ k:"qk", n:[3, 4, 5], x:.5, miss:2 }, { k:"qk", n:[5, 12, 13], x:2, miss:0 }], "3spicy":[{ k:"nm", n:[4, 7, 8], x:10 }], "4sweet":[{ k:"wy", t:"cv", n:[5, 12, 13], miss:null, r:25, fl:false }, { k:"wy", t:"cv", n:[5, 6, 8], miss:null, r:0, fl:true }], "4mild":[{ k:"cx", c:1 }, { k:"cx", c:2 }, { k:"cx", c:3 }], "4med":[{ k:"wr", e:"lg", n:[5, 12, 13], w:0 }, { k:"ar", n:[9, 12, 15] }, { k:"qd", s:[2, 3, 6, 7] }, { k:"wr", e:"rd", n:[4, 7, 8], w:2 }], "4spicy":[{ k:"bk", i:[0, 1, 2, 7] }] }, SEEN = {};
  const atLev = (t, l, i) => { if(!FIRST[1][l]) l = "sweet"; const cp = z => JSON.parse(JSON.stringify(z)), key = t + l; if(i === 0){ SEEN[key] = 0; return Object.assign({ tab:t, l }, cp(FIRST[t][l])); } const N = NEXT[key] || [], n = SEEN[key] || 0; SEEN[key] = n + 1; return Object.assign({ tab:t, l }, n < N.length ? cp(N[n]) : GEN[t][l]()); };
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = q => ["MA4-PYT-C-01", ["The converse: does the triangle have a right angle?", "Is a set of three whole numbers a Pythagorean triad?", "Multiples of a Pythagorean triad", "Pythagoras’ theorem, or its converse?"][q.tab - 1]];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  /* a sum never breaks across two lines */
  const KS = t => typeof t !== "string" ? t : NB(t).replace(/(\d(?:<\/span>)?) ([+\u2212]) (?=\d|<)/g, "$1\u00a0$2\u00a0").replace(/(<\/sup>) ([+\u2212]) (?=\w)/g, "$1\u00a0$2\u00a0");
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ if(!a.keep && !Object.getOwnPropertyDescriptor(a, "q").get) a.q = KS(a.q); a.opts.forEach(z => { z[1] = KS(z[1]); }); Object.keys(a.why || {}).forEach(k => { a.why[k] = KS(a.why[k]); }); } add1(id, t, tip, o); }; ({ tr:stTr, ln:stLn, me:stMe, op:stOp, cd:stCd, ck:stCk, wn:stWn, mi:stMi, bd:stBd, od:stOd, bg:stBg, fm:stFm, qk:stQk, ad:stAd, nm:stNm, wy:stWy, cx:stCx, ar:stAr, qd:stQd, wr:stWr, rv:stRv, bk:stBk })[q.k](add, q, R, set); add("live", "Explore", ["Change a side, or open the corner. Decide before you press.", "Move the dot. Which places are a whole number from the corner?", "Make it bigger, and watch the areas.", "Theorem, or converse? Decide before you press."][q.tab - 1], liveD()); }
  const cellOn = q => q.l === "sweet" || S.set.cell, picOn = () => S.set.sqs;
  /* the triangle, with or without its squares. Before there are any squares it has the board to itself */
  const wT = (T, k) => { const W = boxW(ptsT(T)), w = W.x1 - W.x0, h = W.y1 - W.y0, e = Math.max(w, h) * (k == null ? .1 : k); return { x0:W.x0 - e, x1:W.x1 + e, y0:W.y0 - e, y1:W.y1 + e }; };
  const sdT = (T, W, o) => Object.assign({ m:"sd", T, W, lo:true, mg:1.9, lv:true, gw:true }, o), triO = (T, o) => sdT(T, wT(T), Object.assign({ sq:[0, 0, 0] }, o));
  const ara = L => L.map(v => v == null ? null : typeof v === "string" ? v : cmA(v)), slA = A => A.map(sL), one1 = (i, v) => [0, 1, 2].map(j => j === i ? v : null);
  /* areas in their colours, for the working and the questions */
  const AC = (i, v) => `<span class="${["cA", "cU", "cS"][i]} nw">${cmA(v)}</span>`, AJ = v => `<span class="nw eqn">${cmA(v)}</span>`, NC = (i, v) => `<span class="${["cA", "cU", "cS"][i]} nw">${typeof v === "string" ? v : nS(v)}</span>`;
  const js = (A, o) => Object.assign({ m:"js", A, jn:0, al:ara(A) }, o), sumN = A => `${nS(A[0])} + ${nS(A[1])}`, sumEq = A => H(`${nS(A[0])} + ${nS(A[1])} = ${nS(n9(A[0] + A[1]))}`), sqN = v => `${/√/.test(v) ? `(${v})` : v}^2`;
  /* something the class does with its hands: S.fd = { key, [step]: … } */
  const fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({ msg:"", mv:0 }, z || {})); };
  const TIP = t => `<div class="bTip">${t}</div>`, MSG = t => `<div class="bMsg">${t}</div>`;
  /* a question the class answers with its hands. "Show me" does it for them */
  function handAsk(id, ask, body, why, raw){ const A = { ms:1300, keep:true, ok:"done", opts:[["done", "Show me"]], why:{ done:raw ? why : Yes(why) } }; Object.defineProperty(A, "q", { get(){ return S.votes[id] != null ? ask : body(); }, set(){}, enumerable:true }); return A; }
  /* a guess that is only judged later */
  const HELD = (q, L, ok) => ({ q, keep:true, hold:true, opts:L, ok, why:{} });
  /* a question in words only: a button brings the picture */
  function askPic(s0, L, o){ const K = askD(s0, L, o), q0 = noOrph(KS(s0)), b = `<div class="ovBtns bBtn">${chip("shw", 1, "Show the picture")}</div>`; Object.defineProperty(K, "q", { get:() => q0 + (shown() ? "" : b), set(){}, enumerable:true }); return K; }
  const PICK = { ln:"wh", qk:"sp", mi:"ar" }, shown = () => true || picOn() || !!(PICK[S.q.k] && okd(PICK[S.q.k])), blank = { m:"no" }, picOr = f => () => shown() ? f() : blank;
  /* the three ways it can go, as answers. The right one is always first here; the board mixes them */
  const ways = (v, W, Y) => [v, ...["r", "n", "w"].filter(k => k !== v)].map(k => [W[k], Y[k]]);

  /* ---------------- 1: three sides ---------------- */
  const hgW = T => { const P = []; for(let g = 14; g <= 168; g += 14) P.push(...ptsT(Object.assign({}, T, { g }))); const W = boxW(P), e = Math.max(W.x1 - W.x0, W.y1 - W.y0) * .07; return { x0:W.x0 - e, x1:W.x1 + e, y0:W.y0 - e, y1:W.y1 + e }; };
  const near = R => R.v !== "r" && Math.abs(R.g - 90) < 3.2;
  const CLOSE = "Close isn’t the same. For a right angle they have to match exactly.";
  function whyW(R){ const [a, b, c] = R.A, S1 = R.S; return { r:R.v === "r" ? Yes("the two smaller squares fill the biggest one, so the corner is a right angle. This is the <b>converse</b> of Pythagoras’ theorem: the theorem, backwards.") : CLOSE, n:R.v === "n" ? Yes(`with a right angle, the ${PL()} square would be ${AJ(S1)}. It is only ${AJ(c)}, so the corner isn’t open far enough.`) : R.v === "r" ? "A narrower corner has a smaller purple square than that. This one matches exactly." : `Close the corner, and the ${PL()} square shrinks. This one is bigger than ${AJ(S1)}.`, w:R.v === "w" ? Yes(`with a right angle, the ${PL()} square would be ${AJ(S1)}. It is ${AJ(c)}, so the corner is open too far.`) : R.v === "r" ? "A wider corner has a bigger purple square than that. This one matches exactly." : `Open the corner, and the ${PL()} square grows. This one is smaller than ${AJ(S1)}.`, z:a + b }; }
  /* join the two smaller squares and hold them next to the biggest */
  function addCp(add, R, o){ const [a, b, c] = R.A, am = Math.abs(R.d), S1 = R.S, W = { r:"Just right", n:"Too big", w:"Too small" }, no = `Together they are ${AJ(S1)}. The biggest is ${AJ(c)}.`;
    add("cp", o && o.t || "Too small, too big, just right?", "Join the two smaller squares.", { dur:1700, st0:js(R.A, { cell:true }), ask:askD(`Join the ${BL()} square and the ${OR()} square. Next to the ${PL()} one, are they too small, too big or just right?`, ways(R.v, W, { r:R.v === "r" ? Yes(`${sumEq(R.A)}, and the biggest is ${nS(c)}.`) : no, n:R.v === "n" ? Yes(`by ${AJ(am)}. ${sumEq(R.A)}, and the biggest is only ${nS(c)}.`) : no, w:R.v === "w" ? Yes(`by ${AJ(am)}. ${sumEq(R.A)}, and the biggest is ${nS(c)}.`) : no })), stV:v => js(R.A, { cell:true, jn:1, df:v === "a" ? 1 : 0 }), fin:() => js(R.A, { cell:true, jn:1, df:1 }), w:[LINE(`Together: ${NC(0, a)} + ${NC(1, b)} = ${H(nS(S1))}`, { gate:"cp" }), LINE(`Biggest: ${NC(2, c)}`, { gate:"cp" }), LINE(H(S1 === c ? `${nS(S1)} = ${nS(c)}` : `${nS(S1)} ≠ ${nS(c)}`), { gate:"cp" })] }); }
  function addSo(add, R, P, o){ const W = { r:"It is a right angle", n:"It is narrower than a right angle", w:"It is wider than a right angle" }; add("so", "So what is the corner?", o && o.tip || "The corner that faces the longest side.", { st0:P({ on1:1 }), ask:askD(R.v === "r" ? "The two smaller squares are just right. What does that say about the corner?" : `The two smaller squares are ${FIT[R.v]}. What does that say about the corner?`, ways(R.v, W, whyW(R))), fin:() => P({ on1:1, ra:1 }), stV:v => P({ on1:1, ra:v === "a" ? 1 : 0 }), w:[LINE(R.v === "r" ? "A right angle, by the converse" : "Not a right angle", { gate:"so", ans:true })] }); }
  function stTr(add, q, R, set){
    const sw = q.l === "sweet" || S.set.stp, [a, b, c] = R.A, X = R.A.map(rCm), role = [0, 1, 2].map(i => R.at.indexOf(i)), ls = on => ({ m:"ls", s:q.z.map(Math.sqrt), h:q.z.map(sL), c:on ? role : [null, null, null] }), P0 = o => triO(R.T, Object.assign({ sl:slA(R.A) }, o)), P = o => sdT(R.T, R.W, Object.assign({ al:ara(R.A), cell:cellOn(q), sl:null }, o)), HW = hgW(R.T), fd = () => fdOf("bd", { g:R.g > 92 ? 48 : 132 }), hg = () => { const T = Object.assign({}, R.T, { g:fd().g }); return sdT(T, HW, { sq:[0, 0, 0], sl:[sL(a), sL(b), cmL(rd1(Math.sqrt(third(T))))], hd:"b" }); };
    add("lo", "The longest side", "Which side would the right angle face?", { st0:ls(0), ask:askD("If this triangle has a right angle, which side does the right angle face?", [[`The ${X[2]} side`, Yes("the hypotenuse is always the longest side. So the other two sides meet at the corner to test.")], [`The ${X[0]} side`, "A right angle faces the biggest square. Is that one the biggest?"], ["It could be any of them", "The hypotenuse is always the longest side. Which side is that?"]]), stV:v => ls(v === "a"), fin:() => ls(1), w:[LINE(`Longest side: ${NC(2, X[2])}`, { gate:"lo" })] });
    if(sw) add("bd", "Build it", "Two sides, pinned at one corner.", { hands:true, dur:900, sl:{ id:"bd", k:"hg" }, st0:hg, ask:handAsk("bd", `Open the corner until its ends are ${X[2]} apart.`, () => `The ${NC(0, X[0])} side and the ${NC(1, X[1])} side are pinned together at one corner. <b>Drag the orange end until the ends are ${X[2]} apart.</b>${TIP(`Now: ${cmL(rd1(Math.sqrt(third(Object.assign({}, R.T, { g:fd().g })))))}`)}`, "three lengths make only one triangle. You can turn it or flip it, but its corners stay the same.", 0), stV:() => P0(), fin:() => P0() });
    else add("bd", "Build it", "Three lengths make only one triangle.", { dur:900, st0:P0(), fin:() => P0() });
    add("ey", "By eye", "Only look. No sums yet.", { dur:500, st0:P0({ hi:[1, 1, 0] }), ask:HELD(`Look at the corner where the ${BL()} and ${OR()} sides meet. What do you think it is?`, [["n", "Narrower than a right angle"], ["r", "A right angle"], ["w", "Wider than a right angle"]], R.v) });
    if(q.l === "sweet") add("sq", "Make the squares", "How big is each one?", { dur:900, st0:P0(), ask:askD(`How big is the square on the ${X[2]} side?`, [[AJ(c), Yes(`${H(`${rN(c)}^2 = ${nS(c)}`)}. The other two are ${AJ(a)} and ${AJ(b)}.`)], [AJ(n9(2 * R.s[2])), `That is 2 × ${rN(c)}. How many rows of ${rN(c)} are there?`], [AJ(n9(4 * R.s[2])), "That is the distance all the way round it."]]), stV:v => v === "a" ? P() : P0(), fin:() => P(), w:[LINE(`Squares: ${AC(0, a)}, ${AC(1, b)}, ${AC(2, c)}`, { gate:"sq" })] });
    else add("sq", "Make the squares", "Which one goes on its own?", { dur:900, st0:P({ al:null }), ask:askD("Which areas do you compare?", [[`${H(sumN(R.A))} with ${H(nS(c))}`, Yes(`the biggest square goes on its own.`)], [`${H(`${nS(Math.min(a, b))} + ${nS(c)}`)} with ${H(nS(Math.max(a, b)))}`, `The biggest square is ${AJ(c)}. It goes on its own.`], [`${H(`${rN(a)} + ${rN(b)}`)} with ${H(rN(c))}`, "Those are lengths. That only tells you whether the sides reach."]]), stV:v => P(v === "a" ? {} : { al:null }), fin:() => P(), w:[LINE(`Squares: ${AC(0, a)}, ${AC(1, b)}, ${AC(2, c)}`, { gate:"sq" })] });
    addCp(add, R); addSo(add, R, P);
    if(set.oth) add("ms", "Measure it", near(R) ? "An eye can’t settle this one." : "Now look at the corner again.", { dur:900, st0:P({ an:ang1(R.g), te:1, ra:1 }), tipNow:() => `It measures ${R.v === "r" ? "90°" : ang1(R.g)}.${near(R) && S.votes.ey === "r" ? " You said a right angle. An eye can’t settle this one, but the areas can." : verdict("ey", VW, R.v)}`, tip:`It measures ${ang1(R.g)}. You said a right angle. An eye can’t settle this one, but the areas can.`, w:[LINE(`The corner measures ${R.v === "r" ? "90°" : ang1(R.g)}`)] });
    if(set.what){
      if(R.v !== "r"){ const T9 = Object.assign({}, R.T, { g:90 }), S1 = R.S, ex = isRt(S1), P9 = sdT(T9, winT([T9, R.T]), { al:ara([a, b, S1]), ra:1, cell:false, sl:[null, null, sL(S1)] }); add("fx", "Make it right", `Keep the ${X[0]} and ${X[1]} sides.`, { dur:900, st0:P(), ask:askD(`Keep the two shorter sides. How long should the ${PL()} side be, to make a right angle?`, [[ex ? `${H(`√{${nS(a)} + ${nS(b)}}`)} = ${rCm(S1)}` : `${H(`√{${nS(a)} + ${nS(b)}}`)}, about ${rd1(Math.sqrt(S1)).toFixed(1)} cm`, Yes(`its square must be ${sumEq(R.A)}.`)], [`${H(`${nS(R.s[0])} + ${nS(R.s[1])}`)} = ${cmL(n9(R.s[0] + R.s[1]))}`, "That is the two sides end to end, so the corner would be flat."], [`${H(`${nS(a)} + ${nS(b)}`)} = ${cmL(S1)}`, `The number is right, but it is an area. How long is the side of a ${AJ(S1)} square?`]]), stV:v => v === "a" ? P9 : P(), fin:() => P9, w:[LINE(`For a right angle: ${rCm(S1)}`, { gate:"fx" })] }); }
      else add("fx", "A little longer", "Think of the corner opening.", { st0:P({ ra:1 }), ask:askD(`Suppose the ${PL()} side were a little longer, and the other two stayed the same. What would happen to the corner?`, [["It would open wider", Yes("its ends would be further apart, and the two smaller squares would be too small.")], ["It would close a little", "Its ends have to be further apart. Which way does the corner move?"], ["It would stay a right angle", "Three new lengths make a new triangle. Would the squares still match?"]]) });
    }
  }
  function stLn(add, q, R, set){
    const L = q.L, nm = [side2(L[0], L[1]), side2(L[1], L[2]), side2(L[0], L[2])], [i, j, k] = R.at, nB = nm[i], nO = nm[j], nP = nm[k], K = [...L].find(x => !nP.includes(x)), ot = [...L].filter(x => x !== K), V = [K, [...nB].find(x => x !== K), [...nO].find(x => x !== K)], [a, b, c] = R.A, S1 = R.S, am = nS(Math.abs(R.d)), P0 = o => picOr(() => triO(R.T, Object.assign({ sl:slA(R.A), vt:V }, o))), P = o => picOr(() => sdT(R.T, R.W, Object.assign({ al:ara(R.A), vt:V }, o))), pw = (x, y) => `${x}^2 + ${y}^2`, dbl = n9(2 * R.s[2]);
    add("wh", "Which corner?", "Sketch it. Mark the longest side.", { st0:P0(), ask:askPic("Which angle could be a right angle?", [[`The angle at ${K}`, Yes(`it is opposite ${nP}, and ${nP} is the longest side.`)], [`The angle at ${ot[0]}`, `The angle at ${ot[0]} is opposite ${nm.find(z => !z.includes(ot[0]))}. Is that the longest side?`], [`The angle at ${ot[1]}`, `The angle at ${ot[1]} is opposite ${nm.find(z => !z.includes(ot[1]))}. Is that the longest side?`]]), w:[LINE(`Longest side: ${nP}, so test the angle at ${K}`, { gate:"wh" })] });
    add("sm", "The two shorter sides", "Square them first, and then join.", { st0:P0(), ask:askPic("Which line starts the test?", [[`${H(`${pw(nB, nO)} =`)} ${H(`${nS(a)} + ${nS(b)}`)}`, Yes(`that makes ${nS(S1)}. These are the two shorter sides, and they meet at ${K}.`)], [`${H(`${pw(nP, nO)} =`)} ${H(`${nS(c)} + ${nS(b)}`)}`, `${nP} is the longest side, so its square goes on its own.`], [H(`${nB} + ${nO} = ${rN(a)} + ${rN(b)}`), "Those are lengths. Compare the areas of the squares."]]), stV:v => v === "a" ? P()() : P0()(), fin:P(), w:[LINE(H(`${pw(nB, nO)} = ${nS(S1)}`), { gate:"sm" })] });
    add("cm", "The longest side", "Square it, and compare.", { st0:P(), ask:askPic(`And the square on ${nP}?`, [[`${H(`${nP}^2 = ${nS(c)}`)}. ${R.v === "r" ? "The same" : "Not the same"}`, Yes(R.v === "r" ? "the two smaller squares are just right." : `the two smaller squares are ${FIT[R.v]}, by ${am} cm².`)], [`${H(`${nP}^2 = ${nS(c)}`)}. ${R.v === "r" ? "Not the same" : "The same"}`, `Compare ${nS(S1)} with ${nS(c)}.`], [`${H(`${nP}^2 = ${isRt(c) ? nS(dbl) : nS(sq2(c))}`)}. Not the same`, isRt(c) ? `That is 2 × ${rN(c)}. Squaring is ${rN(c)} × ${rN(c)}.` : `${H(`${rN(c)} × ${rN(c)} = ${nS(c)}`)}.`]]), stV:v => P(v === "a" ? { on1:1 } : {})(), fin:P({ on1:1 }), w:[LINE(H(`${nP}^2 = ${nS(c)}`), { gate:"cm" })] });
    add("so", "Say it", "A full sentence, with a reason.", { st0:P({ on1:1 }), ask:askPic("Which conclusion is right?", R.v === "r" ? [[`${H(`${pw(nB, nO)} =`)} ${H(`${nP}^2`)}, so the angle at ${K} is a right angle`, Yes("that is the converse of Pythagoras’ theorem.")], [`${H(`${pw(nB, nO)} =`)} ${H(`${nP}^2`)}, so the angle at ${ot[0]} is a right angle`, `The right angle is opposite the longest side, ${nP}.`], [`${H(`${pw(nB, nO)} =`)} ${H(`${nP}^2`)}, so ${nP} is a right angle`, `${nP} is a side. Which corner does it face?`]] : [[`${H(`${pw(nB, nO)} ≠`)} ${H(`${nP}^2`)}, so triangle ${L} has no right angle`, Yes("if it had one, the two smaller squares would have matched the biggest one.")], [`The angle at ${K} isn’t a right angle, but another one could be`, `A right angle always faces the longest side. If it isn’t at ${K}, there isn’t one.`], [`They are only ${am} apart, so the angle at ${K} is a right angle`, CLOSE]]), stV:v => P({ on1:1, ra:v === "a" ? 1 : 0 })(), fin:P({ ra:1 }), w:[LINE(R.v === "r" ? `Right angle at ${K}` : "No right angle", { gate:"so", ans:true })] });
    if(set.oth) add("ms", "Measure it", "Does the drawing agree?", { dur:900, st0:() => sdT(R.T, R.W, { al:ara(R.A), vt:V, an:ang1(R.g), te:1, ra:1 }), tipNow:() => `The angle at ${K} measures ${R.v === "r" ? "90°" : ang1(R.g)}.`, w:[LINE(`Angle at ${K}: ${R.v === "r" ? "90°" : ang1(R.g)}`)] });
    if(set.what) add("on", "Only one test?", "What about the other two corners?", { st0:() => sdT(R.T, R.W, { al:ara(R.A), vt:V, ra:1 }), ask:askD("Do you have to test the other two corners?", [["No. A right angle can only face the longest side", Yes("so one test settles the whole triangle.")], ["Yes, each corner needs its own test", "Suppose a shorter side had the biggest square. Could it still be shorter?"], ["Only when the first corner isn’t a right angle", "A right angle always faces the longest side. Which corner does that leave?"]]) });
  }
  function stMe(add, q, R, set){
    const { a, b, c } = q, S1 = n9(sq2(a) + sq2(b)), C2 = R.C2, X = rCm(S1), P = o => sdT(R.T, R.W, Object.assign({ al:ara([sq2(a), sq2(b), null]), da:[0, 0, 1], sl:[null, null, cmL(c)] }, o)), D = o => Object.assign({ m:"dn", lo:R.lo, hi:R.hi, x:c }, o), rg = `${nS(R.p)} cm to ${nS(R.r)} cm`, ar = `${nS(R.P2)} cm² to ${nS(R.R2)} cm²`;
    add("cm", "Do they match?", `Square ${a}, ${b} and ${c}.`, { st0:P(), ask:askD(`For a right angle, the square on the third side has to be ${sumEq([a * a, b * b])} cm². It was measured as ${cmL(c)}. Is ${H(`${nS(c)}^2`)} equal to ${S1}?`, [[`No, it is ${nS(C2)}`, Yes(`${H(`${nS(c)} × ${nS(c)} = ${nS(C2)}`)}. But a measured length is never exact.`)], ["Yes, exactly", `Work out ${nS(c)} × ${nS(c)} in full.`], [`No, it is ${nS(n9(2 * c))}`, `That is 2 × ${nS(c)}.`]]), stV:v => P(v === "a" ? { al:ara([sq2(a), sq2(b), C2]), da:null } : {}), fin:() => P({ al:ara([sq2(a), sq2(b), C2]), da:null }), w:[LINE(`Needed: ${H(`${a}^2 + ${b}^2 = ${S1}`)}`), LINE(`Measured: ${H(`${nS(c)}^2 = ${nS(C2)}`)}`, { gate:"cm" })] });
    add("rg", "What could it really be?", "It was read off a ruler, to the nearest tenth.", { st0:D(), ask:askD(`The ruler says ${cmL(c)}, to the nearest tenth. What could the true length be?`, [[`From ${rg}`, Yes(`every length in there is closer to ${nS(c)} than to ${nS(R.lo)} or ${nS(R.hi)}.`)], [`From ${nS(R.lo)} cm to ${nS(R.hi)} cm`, `${nS(n9(R.hi - .01))} would be read as ${nS(R.hi)}, not ${nS(c)}.`], [`Only ${cmL(c)}`, "Nobody can cut or draw a side that exactly."]]), stV:v => D(v === "a" ? { band:[R.p, R.r] } : {}), fin:() => D({ band:[R.p, R.r] }), w:[LINE(`Really: ${rg}`, { gate:"rg" })] });
    add("ar", "Square the two ends", `Is ${S1} in there?`, { st0:D({ band:[R.p, R.r] }), ask:askD(`A right angle needs a square of ${AJ(S1)}. Could the third side have one?`, R.in ? [[`Yes, it could be anything from ${ar}`, Yes(`${S1} is in there.`)], [`No, it is ${AJ(C2)}`, "That is the square of the reading. The true length could be a little longer or shorter."], ["No, a measured side never works", "Square the shortest and the longest it could be."]] : [[`No, it can only be from ${ar}`, Yes(`${S1} isn’t in there.`)], ["Yes, any measured side could be right", "Square the shortest and the longest it could be."], [`Yes, ${nS(C2)} is close to ${S1}`, "Is it close enough? Square the shortest and the longest it could be."]]), stV:v => D(v === "a" ? { band:[R.p, R.r], ar:1, tg:S1 } : { band:[R.p, R.r] }), fin:() => D({ band:[R.p, R.r], ar:1, tg:S1 }), w:[LINE(`Its square: ${ar}`, { gate:"ar" })] });
    add("so", "What can you say?", "Be fair to the ruler.", { st0:D({ band:[R.p, R.r], ar:1, tg:S1 }), ask:askD("So what can you say about the corner?", R.in ? [["It could be a right angle", Yes("the areas agree as well as the ruler can. They don’t prove it.")], ["It is a right angle", `The third side could be ${nS(n9(R.r - .02))} cm. Would that still match?`], ["It isn’t a right angle", `The third side could be exactly ${X}. Would the ruler know?`]] : [["It isn’t a right angle", Yes("even the best reading of the ruler doesn’t match.")], ["It could be a right angle", `For that, ${S1} would have to be in the green and purple part.`.replace("green and purple", "shaded")], ["You can’t tell with a ruler", "The ruler isn’t exact, but it is good enough to rule this one out."]]), w:[LINE(R.in ? "It could be a right angle" : "Not a right angle", { gate:"so", ans:true })] });
    if(set.what) add("bt", "How could you be surer?", "You still have only a ruler.", { ask:askD("What would settle it better?", [["Make the triangle bigger, and measure again", Yes("the ruler is still out by the same small amount, and on a bigger triangle that matters less.")], ["Use a calculator", "A calculator can’t make the measurement any better."], ["Measure the same side again, and keep the longest reading", "That chooses the answer you want."]]) });
  }
  function stOp(add, q, R, set){
    const { a, b, S:S1, D, lo, hi, w1, w2, nn, sm, ac } = R, rt = isRt(S1), X = Math.sqrt(S1), O = (c, mk, o) => Object.assign({ m:"op", a, b, c, mk:mk || [], cl:1 }, o), M = f => R.mk.filter(f), m1 = M(m => m[1] === "r"), m2 = m1.concat(M(m => m[0] > X)), m3 = m2.concat(M(m => m[1] === "n")), Al = R.mk, d2 = 1e3 + D, rng = L => L.length === 1 ? String(L[0]) : L.length === 2 ? `${L[0]} or ${L[1]}` : `${L[0]} to ${L[L.length - 1]}`, st0c = Math.round((lo + hi) / 2) === X ? lo + 2 : Math.round((lo + hi) / 2);
    add("rg", "How long could it be?", "It has to make a triangle.", { st0:O(st0c, [], { cl:0 }), ask:askD("The third side is a whole number of centimetres. What are the shortest and the longest it can be?", [[`${lo} cm and ${hi} cm`, Yes(`at ${b - a} cm or ${a + b} cm the triangle would be flat.`)], [`${b - a} cm and ${a + b} cm`, "At those lengths the sides lie flat on top of each other, or end to end."], [`1 cm and ${a + b} cm`, `Try 1 cm. Does it reach from one end to the other?`]]), stV:v => O(v === "a" ? hi : st0c, [], { cl:0 }), fin:() => O(hi, [], { cl:0 }), w:[LINE(`Third side: ${lo} cm to ${hi} cm`, { gate:"rg" })] });
    add("rt", "Just right", "Join the two squares you know.", { st0:O(st0c, [], { cl:0 }), ask:askD("Which whole number gives a right angle?", [[cmL(X), Yes(`${H(`${a}^2 + ${b}^2 = ${S1}`)}, and ${H(`${X}^2 = ${S1}`)}.`)], [cmL(a + b - 1 === X ? a + b - 2 : a + b - 1), `Its square is ${sq2(a + b - 1 === X ? a + b - 2 : a + b - 1)}. It should be ${S1}.`], [cmL(b + 1 === X ? b + 2 : b + 1), `Its square is ${sq2(b + 1 === X ? b + 2 : b + 1)}. It should be ${S1}.`]]), stV:v => v === "a" ? O(X, m1) : O(st0c, [], { cl:0 }), fin:() => O(X, m1), w:[LINE(`Right angle: ${X} cm`, { gate:"rt" })] });
    add("wd", "Longer than that", "What happens to the corner?", { st0:O(w2[0], m1, { cl:0 }), ask:askD(`Now the third side is ${rng(w2)} cm. What sort of corner faces it?`, [["Wider than a right angle", Yes(`its square is more than ${S1}, so the two smaller ones are too small.`)], ["Narrower than a right angle", "The ends are further apart. Has the corner opened or closed?"], ["Still a right angle", `Only ${X} cm has a square of ${S1} cm².`]]), stV:v => O(w2[0], v === "a" ? m2 : m1, { cl:v === "a" ? 1 : 0 }), fin:() => O(w2[0], m2), w:[LINE(`Wide corner: ${rng(w2)} cm`, { gate:"wd" })] });
    if(ac != null && ac < X){ const L = [a, b, ac].sort((x, y) => x - y); add("nr", "A little shorter", `Now ${ac} cm.`, { st0:O(ac, m2, { cl:0 }), ask:askD(`Now the third side is ${ac} cm. Is any corner a right angle, or wider?`, [["No, all three are narrower", Yes(`the biggest corner faces the ${L[2]} cm side, and ${H(`${L[0]}^2 + ${L[1]}^2`)} is more than ${H(`${L[2]}^2`)}. It is an acute‑angled triangle.`)], ["Yes, one of them is wider", `The biggest corner faces the ${L[2]} cm side. Compare ${sq2(L[0]) + sq2(L[1])} with ${sq2(L[2])}.`], ["Yes, one of them is a right angle", `Compare ${sq2(L[0]) + sq2(L[1])} with ${sq2(L[2])}.`]]), stV:v => O(ac, v === "a" ? m3 : m2, { cl:v === "a" ? 1 : 0 }), fin:() => O(ac, m3), w:[LINE(`All narrow: ${rng(nn)} cm`, { gate:"nr" })] }); }
    add("sm", "Shorter still", `Now ${sm} cm. Which side is the longest?`, { st0:O(sm, m3, { cl:0 }), ask:askD(`Now the third side is ${sm} cm. What do you find?`, [[`A wide corner, facing the ${b} cm side`, Yes(`now the ${b} cm side is the longest, and ${H(`${a}^2 + ${sm}^2 = ${a * a + sm * sm}`)} is less than ${b * b}.`)], [`A wide corner, facing the ${sm} cm side`, `The widest corner faces the longest side. Which side is that now?`], ["No wide corner", `Test the corner that faces the ${b} cm side: compare ${a * a} + ${sm * sm} with ${b * b}.`]]), stV:v => O(sm, v === "a" ? Al : m3, { cl:v === "a" ? 1 : 0 }), fin:() => O(sm, Al), w:[LINE(`Wide again: ${rng(w1)} cm`, { gate:"sm" })] });
    if(set.what) add("tw", "One more right angle", "It isn’t a whole number.", { st0:O(sm, Al), ask:askD(`Between ${sm} cm and ${sm + 1} cm there is one more right angle. How long is the third side there?`, [[`${H(`√{${D}} cm`)}, about ${rd1(Math.sqrt(D)).toFixed(1)} cm`, Yes(`now the ${b} cm side is the hypotenuse, and ${H(`${b}^2 - ${a}^2 = ${D}`)}.`)], [`${H(`√{${S1}} cm`)}, which is ${X} cm`, "That is the one you have already."], [`${sm}.5 cm`, `Its square is ${nS(sq2(sm + .5))}. With ${a * a} it makes ${nS(n9(sq2(sm + .5) + a * a))}, not ${b * b}.`]]), stV:v => v === "a" ? O(d2, Al.concat([[d2, "r"]])) : O(sm, Al), fin:() => O(d2, Al.concat([[d2, "r"]])), w:[LINE(`And ${H(`√{${D}} cm`)}`, { gate:"tw", ans:true })] }); void rt;
  }

  /* ---------------- 2: triads ---------------- */
  const roots3 = n => `${n[0]}, ${n[1]}, ${n[2]}`;
  /* which two square numbers is it between? */
  const btw = S1 => { const f = Math.floor(Math.sqrt(S1) + 1e-9); return `${f}² = ${f * f} and ${f + 1}² = ${(f + 1) * (f + 1)}`; };
  function stCd(add, q, R, set){
    const fd = () => fdOf("pk", { p:[] }), pic = P => { if(!P.length) return { m:"no", w:"Choose two cards" }; if(P.length === 1){ const s = Math.sqrt(P[0]), T = { a:s, b:s, g:90, r:0 }; return sdT(T, winT([T]), { al:[cmA(P[0]), null, null], sq:[1, 0, 0], tri:false, slk:true, sl:[cmL(s), null, null], cell:true }); } const T = tri3([P[0], P[1], P[0] + P[1]]), S1 = T.S; return sdT(T.T, winT([T.T]), { al:ara(T.A), sl:[sL(T.A[0]), sL(T.A[1]), sL(S1)], da:perf(S1) ? null : [0, 0, 1], cell:true, ra:1 }); };
    const n = R.best.map(Math.sqrt), T = tri3([R.best[0], R.best[1], R.best[0] + R.best[1]]), N = T.s.map(Math.round), P = o => sdT(T.T, winT([T.T]), Object.assign({ al:ara(T.A), sl:slA(T.A), cell:true, ra:1 }, o)), pk = () => { const p = fd().p; return p.length === 2 && perf(p[0] + p[1]) ? tri3([p[0], p[1], p[0] + p[1]]) : T; }, NN = () => pk().s.map(Math.round); void n;
    add("pk", "Find a pair", "Two square numbers that join to make another.", { hands:true, dur:700, sl:{ id:"pk", k:"cd" }, st0:() => pic(fd().p), ask:handAsk("pk", "Which two square numbers join to make another square number?", () => { const f = fd(); return `Every card is a square number. <b>Choose two that join to make another square number.</b><div class="ncs">${q.c.map(v => `<button type="button" class="ovChip${f.p.includes(v) ? " on" : ""}" data-act="cdx" data-v="${v}" aria-pressed="${f.p.includes(v)}">${v}</button>`).join("")}</div>${f.msg ? MSG(f.msg) : TIP("Try a pair. The third square shows what they make.")}`; }, `${sumEq(T.A)}, and ${T.S} = ${N[2]}².`), stV:() => { const t = pk(); return sdT(t.T, winT([t.T]), { al:ara(t.A), sl:slA(t.A), cell:true, ra:1 }); }, w:[LINE("Two square numbers that make another", { gate:"pk" })] });
    add("tr", "The triad", "A Pythagorean triad is three whole numbers: the sides, not the areas.", { st0:P(), ask:askD(`${sumEq(T.A)}. Three whole numbers whose squares fit like this are a <b>Pythagorean triad</b>. Which three numbers are the triad?`, [[roots3(N), Yes(`they are the sides: ${H(`${N[0]}^2 + ${N[1]}^2 = ${N[2]}^2`)}.`)], [roots3(T.A), "Those are the three areas. The triad is the three sides."], [`${N[0]}, ${N[1]}, ${T.S}`, `${T.S} is the area of the biggest square. How long is its side?`]]), w:[LINE(`Triad: ${roots3(N)}`, { gate:"tr", ans:true })] });
    add("cn", "What do you know?", "Look at the triangle it makes.", { st0:P(), ask:askD(`What can you be sure of, for a triangle with sides of ${N[0]} cm, ${N[1]} cm and ${N[2]} cm?`, [["It has a right angle", Yes(`its two smaller squares fill the biggest one. The right angle faces the ${N[2]} cm side.`)], ["Two of its sides are equal", `${N[0]}, ${N[1]} and ${N[2]} are all different.`], ["It has no right angle", `Compare ${T.S} with ${H(`${N[2]}^2`)}.`]]), w:[LINE("It makes a right angle", { gate:"cn" })] });
    if(set.what){ const h = hsh(qSig(q)), [x, y, z] = [[4, 5, 6], [5, 6, 8], [6, 7, 9], [2, 3, 4], [7, 8, 10]][h % 5], X = tri3(S3([x, y, z])), P2 = o => sdT(X.T, winT([X.T]), Object.assign({ al:ara(X.A), sl:slA(X.A), cell:true }, o)); add("nt", "Is this one a triad?", `Three whole numbers: ${x}, ${y}, ${z}.`, { st0:P2(), ask:askD(`Is ${x}, ${y}, ${z} a Pythagorean triad?`, [[`No: ${H(`${x * x} + ${y * y} = ${x * x + y * y}`)}, not ${z * z}`, Yes(`the squares don’t fit, so it isn’t a triad.`)], ["Yes: they are three whole numbers", "Whole numbers aren’t enough. Do their squares fit?"], [`Yes: ${H(`${x} + ${y} = ${x + y}`)}, more than ${z}`, "That only tells you that they make a triangle."]]), stV:v => P2(v === "a" ? { on1:1 } : {}), fin:() => P2({ on1:1 }) }); }
  }
  function stCk(add, q, R, set){
    const [x, y, z] = R.n, [a, b, c] = R.A, S1 = R.S, role = [0, 1, 2].map(i => R.at.indexOf(i)), ls = on => ({ m:"ls", s:q.n, h:q.n.map(String), c:on ? role : [null, null, null] }), am = Math.abs(R.d), P = o => sdT(R.T, R.W, Object.assign({ al:ara(R.A), sl:slA(R.A), cell:S.set.cell }, o)), J = o => js(R.A, Object.assign({ jn:1, df:1 }, o)), sm = `${H(`${x}^2 + ${y}^2 = ${S1}`)}`, bg = H(`${z}^2 = ${c}`);
    add("bg", "The biggest number", "Which square goes on its own?", { st0:ls(0), ask:askD(`Is ${roots3(q.n)} a Pythagorean triad? Which number’s square goes on its own?`, [[String(z), Yes("the biggest number makes the biggest square.")], [String(q.n[2] === z ? y : q.n[2]), "The biggest square goes on its own. Which number makes it?"], [String(q.n[2] === x ? y : x), "The order they are written in doesn’t matter. Which number is the biggest?"]]), stV:v => ls(v === "a"), fin:() => ls(1), w:[LINE(`Biggest: ${NC(2, z)}`, { gate:"bg" })] });
    add("sm", "The other two", "Square first, and then join.", { st0:P({ al:ara([a, b, null]), da:[0, 0, 1] }), ask:askD(`What do the squares of ${x} and ${y} make together?`, [[String(S1), Yes(`${x} × ${x} = ${a}, ${y} × ${y} = ${b}, and ${sumEq(R.A)}.`)], [`${(x + y) * (x + y)}`, `That is ${x + y}². Square each number first, and then join.`], [`${2 * x + 2 * y}`, "That doubles each number. Squaring multiplies it by itself."]]), stV:v => P(v === "a" ? { al:ara([a, b, null]), da:[0, 0, 1] } : { al:null, da:[0, 0, 1] }), w:[LINE(sm, { gate:"sm" })] });
    add("cm", "Is it a triad?", `Now square ${z}.`, { dur:1500, st0:js(R.A, { jn:1, al:ara([a, b, null]) }), ask:askD(`${bg}. So is ${roots3([x, y, z])} a Pythagorean triad?`, R.v === "r" ? [["Yes", Yes(`${S1} = ${c}, and all three are whole numbers.`)], ["No", `Compare ${S1} with ${c}.`], ["You can’t tell without drawing it", "The areas are exact. They tell you more than a drawing."]] : [["No", Yes(`${S1} isn’t ${c}. It is ${am} too ${R.d > 0 ? "big" : "small"}.`)], [am < 5 ? "Yes, it is close enough" : "Yes, they are all whole numbers", am < 5 ? CLOSE : "Whole numbers aren’t enough. The squares have to fit."], ["You can’t tell without drawing it", "The areas are exact. They tell you more than a drawing."]]), stV:v => js(R.A, { jn:1, df:v === "a" ? 1 : 0 }), fin:() => J(), w:[LINE(bg, { gate:"cm" }), LINE(R.v === "r" ? `${S1} = ${c}, so it is a triad` : `${S1} ≠ ${c}, so it isn’t a triad`, { gate:"cm", ans:true })] });
    if(set.what) add("jf", "Give a reason", "Which one would convince someone?", { st0:J(), ask:askD("Which reason is good enough?", R.v === "r" ? [[`${H(`${x}^2 + ${y}^2 = ${S1}`)} and ${H(`${z}^2 = ${c}`)}`, Yes("it shows both sides, worked out separately, and they match.")], [`${x}, ${y} and ${z} are whole numbers`, `So are 4, 5 and 6, and they aren’t a triad.`], [`${H(`${x} + ${y} = ${x + y}`)}, and that is more than ${z}`, "That only shows that they make a triangle."]] : [[`${H(`${x}^2 + ${y}^2 = ${S1}`)}, but ${H(`${z}^2 = ${c}`)}`, Yes("it shows both sides, worked out separately, and they don’t match.")], [`${H(`${x} + ${y} = ${x + y}`)}, and not ${z}`, "Even in 3, 4, 5 the lengths don’t add. It is the areas that have to."], ["They aren’t in the list of triads", "No list has them all. Test the squares."]]) });
    if(set.oth) add("ms", "Draw it", R.v === "r" ? "A triad makes a right angle." : "No triad, and no right angle.", { dur:1100, st0:P({ ra:1, an:ang1(R.g) }), w:[LINE(`Its biggest corner measures ${R.v === "r" ? "90°" : ang1(R.g)}`)] });
  }
  function stWn(add, q, R, set){
    const [a, b, c] = R.A, n = R.A.map(rN), H3 = R.A.map(v => H(rN(v))), L3 = `${H3[0]}, ${H3[1]}, ${H3[2]}`, dec = !!q.x, P = o => sdT(R.T, R.W, Object.assign({ al:ara(R.A), sl:slA(R.A) }, o)), bad = R.A.filter(v => !perf(v)).map(rN);
    add("ra", "Is there a right angle?", "Square the sides, and compare.", { st0:P({ al:null }), ask:askD(`A triangle has sides of ${H3.map(z => z.replace(/<\/span>$/, " cm</span>")).join(", ")}. Does it have a right angle?`, [["Yes", Yes(`${H(`${nS(a)} + ${nS(b)} = ${nS(c)}`)}. The two smaller squares fill the biggest one.`)], ["No", "Square each side in full, and compare again."], ["Only whole‑number sides can make a right angle", "Any two lengths can meet at a right angle."]]), stV:v => P(v === "a" ? { on1:1, ra:1 } : { al:null }), fin:() => P({ on1:1, ra:1 }), w:[LINE(H(`${nS(a)} + ${nS(b)} = ${nS(c)}`), { gate:"ra" }), LINE("A right angle", { gate:"ra" })] });
    add("tr", "Is it a triad?", "What does a triad need?", { st0:P({ ra:1 }), ask:askD(`So is ${L3} a Pythagorean triad?`, [[`No, ${bad.length === 1 ? `${H(bad[0])} isn’t a whole number` : bad.length === 3 ? "they aren’t whole numbers" : `${H(bad[0])} and ${H(bad[1])} aren’t whole numbers`}`, Yes("a triad is three <b>whole</b> numbers whose squares fit.")], ["Yes, the squares fit", "They do, so there is a right angle. But what sort of numbers make a triad?"], ["No, the squares don’t fit", `${H(`${nS(a)} + ${nS(b)}`)} is exactly ${nS(c)}.`]]), w:[LINE("Not a triad: not all whole numbers", { gate:"tr", ans:true })] });
    if(dec){ const M = R.s.map(v => n9(v * q.x)), T2 = tri3(S3(M)), k2 = q.x === 2 ? 4 : 5; add("mk", "Make one from it", "Make every side the same number of times as long.", { dur:1100, st0:P({ ra:1 }), ask:askD(`Make this triangle bigger, so that every side is a whole number of centimetres. Which triad do you get?`, [[`${roots3(M)}`, Yes(`every side is ${twc(q.x)} as long, and it still has a right angle.`)], [`${roots3(R.s.map(v => Math.ceil(v - 1e-9)))}`, "That rounds each side. The squares don’t fit any more."], [`${roots3(M.map(v => v + 1))}`, "Multiply every side by the same number. Adding changes the shape."]]), stV:v => v === "a" ? sdT(T2.T, winT([T2.T]), { al:ara(T2.A), sl:slA(T2.A), ra:1 }) : P({ ra:1 }), fin:() => sdT(T2.T, winT([T2.T]), { al:ara(T2.A), sl:slA(T2.A), ra:1 }), w:[LINE(`× ${q.x}: ${roots3(M)}, a triad`, { gate:"mk" })] }); void k2; }
    if(set.what) add("lg", "Which way round?", "One of these is always true.", { st0:P({ ra:1 }), ask:askD("Which sentence is always true?", [["Every triad makes a right‑angled triangle", Yes("its squares fit. That is what makes it a triad.")], ["The sides of every right‑angled triangle are a triad", `Not this one: ${L3}.`], ["Three whole numbers that make a triangle are a triad", "4, 5, 6 make a triangle, and 16 + 25 isn’t 36."]]) }); void n;
  }
  function stMi(add, q, R, set){
    const { m, kn, hy, M, r, yes, fl_ } = R, [p, s] = kn, P = o => picOr(() => sdT(R.T, R.W, Object.assign({ ra:1, da:[0, 1, 2].map(i => R.A[i] === M && (hy ? i === 2 : R.A.indexOf(M) === i) ? 1 : 0), al:R.A.map((v, i) => v === M && (hy ? i === 2 : R.A.indexOf(M) === i) ? "?" : cmA(v)) }, o))), PD = o => picOr(() => sdT(R.T, R.W, Object.assign({ ra:1, al:ara(R.A), sl:R.A.map((v, i) => sL(v)) }, o)));
    add("wh", "Join, or take away?", `Is the missing number the biggest?`, { st0:P(), ask:askPic(hy ? `The two smaller numbers of a triad would be ${p} and ${s}. How do you find the biggest?` : `The biggest number of a triad would be ${s}, and another is ${p}. How do you find the third?`, [[hy ? `Join their squares` : `Take ${H(`${p}^2`)} away from ${H(`${s}^2`)}`, Yes(hy ? "the two smaller squares fill the biggest one." : `the square of ${s} is the biggest, and the square of ${p} is a part of it.`)], [hy ? `Take ${H(`${p}^2`)} away from ${H(`${s}^2`)}` : "Join their squares", hy ? "That would leave something smaller. The missing number is the biggest." : `That would be bigger than ${H(`${s}^2`)}, and ${s} is the biggest.`], [hy ? `Work out ${p} + ${s}` : `Work out ${s} ${MINUS} ${p}`, "Use the squares, not the numbers themselves."]]), w:[LINE(hy ? "Missing: the biggest" : "Missing: one of the smaller two", { gate:"wh" })] });
    add("ar", "Its square", "Use a calculator if you like.", { st0:P(), ask:askPic("So what is the square of the missing number?", [[String(M), Yes(`${H(hy ? `${p * p} + ${s * s} = ${M}` : `${s * s} - ${p * p} = ${M}`)}.`)], [String(hy ? Math.abs(s * s - p * p) : s * s + p * p), hy ? "That takes one from the other. Join them." : "That joins them. Take one away."], [String(hy ? (p + s) * (p + s) : (s - p) * (s - p)), `That is ${hy ? `(${p} + ${s})²` : `(${s} ${MINUS} ${p})²`}. Square each number first.`]]), stV:v => v === "a" ? PD({ sl:null })() : P()(), fin:PD({ sl:null }), w:[LINE(H(hy ? `${p}^2 + ${s}^2 = ${M}` : `${s}^2 - ${p}^2 = ${M}`), { gate:"ar" })] });
    add("tr", "Is there a triad?", "Is it a square number?", { st0:PD({ sl:null }), ask:askPic(`Is ${M} a square number?`, yes ? [[`Yes, ${r} × ${r} = ${M}`, Yes(`so ${roots3([...kn, r].sort((x, y) => x - y))} is a triad.`)], [`No, no whole number makes ${M}`, `Try ${r} × ${r}.`], [`Yes, ${r + 1} × ${r + 1} = ${M}`, `${r + 1} × ${r + 1} is ${(r + 1) * (r + 1)}.`]] : [[`No, it is between ${btw(M)}`, Yes(`so no whole number goes with ${p} and ${s}${hy ? " as the biggest" : ""}.`)], [`Yes, ${fl_} × ${fl_} = ${M}`, `${fl_} × ${fl_} is ${fl_ * fl_}.`], [`Yes, ${fl_ + 1} × ${fl_ + 1} = ${M}`, `${fl_ + 1} × ${fl_ + 1} is ${(fl_ + 1) * (fl_ + 1)}.`]]), stV:v => v === "a" ? PD()() : PD({ sl:null })(), fin:PD(), w:[LINE(yes ? `${M} = ${r}², so the triad is ${roots3([...kn, r].sort((x, y) => x - y))}` : `${M} isn’t a square number: no triad`, { gate:"tr", ans:true }), ...(set.oth ? [{ h:keyRow(["sqrt", ...keysOf(M), "eq"], yes ? String(r) : null), gate:"tr" }] : [])] });
    if(set.what) add("st", "Is there still a triangle?", yes ? "What do you know about it?" : "Not a triad. But what about a triangle?", { st0:PD(), ask:yes ? askD(`What can you say about a triangle with sides ${roots3([...kn, r].sort((x, y) => x - y))}?`, [["It has a right angle", Yes(`facing the ${Math.max(s, r)} side. That is the converse.`)], ["It might have a right angle", "Its squares fit exactly, so there is no “might”."], ["Its biggest corner is wider than a right angle", "The two smaller squares would then be too small. They fit."]]) : askD(`Is there a right‑angled triangle with ${hy ? `shorter sides ${p} and ${s}` : `a hypotenuse of ${s} and a side of ${p}`}?`, [[`Yes, and its third side is ${H(`√{${M}}`)}`, Yes("any two lengths can do that. It just isn’t a triad, because its third side isn’t a whole number.")], ["No, because there is no triad", "A triad needs whole numbers. Does a right angle?"], ["Only if you round the third side", "Rounding would spoil the right angle."]]) });
  }
  function stBd(add, q, R, set){
    const { r, n, b, o } = R, B0 = z => Object.assign({ m:"bd", n:4, r:3, un:0 }, z), big = r <= 7, B1 = z => big ? Object.assign({ m:"bd", n, r, un:0 }, z) : B0({ un:1, al:["4² = 16", "3² = 9", "5² = 25"] });
    add("bo", "Put a border on it", "Count the small squares.", { st0:B0({ al:["4 by 4", null, null] }), ask:askD(`Here is a 4 by 4 square. A border of small squares makes it 5 by 5. How many small squares are in the border?`, [["9", Yes("25 − 16 = 9. Or 5 along the top and 4 down the side.")], ["8", "Don’t forget the one in the corner."], ["10", "The one in the corner is in the top row and in the side. Count it once."]]), w:[LINE(`Border: 5 + 4 = 9`, { gate:"bo" })] });
    add("un", "Move the border", "Can it make a square of its own?", { st0:B0({ al:["4² = 16", null, null] }), ask:askD("Can the 9 small squares of the border make a square of their own?", [["Yes, 3 by 3", Yes(`so 3² and 4² together make 5². That is the triad 3, 4, 5.`)], ["No, they only make a strip", "9 is a square number. What is its side?"], ["Yes, 9 by 9", "That would need 81 of them."]], { ms:2600 }), stV:v => v === "a" ? B0({ un:1, al:["4² = 16", "3² = 9", "5² = 25"] }) : B0({ al:["4² = 16", null, null] }), fin:() => B0({ un:1, al:["4² = 16", "3² = 9", "5² = 25"] }), w:[LINE(H("3^2 + 4^2 = 5^2"), { gate:"un" })] });
    add("nx", `A border of ${b}`, `${b} is a square number too: ${r} × ${r}.`, { st0:B0({ un:1, al:["4² = 16", "3² = 9", "5² = 25"] }), ask:askD(`Now the border has ${H(`${r} × ${r} = ${b}`)} small squares. Which square does it go round?`, [[`${n} by ${n}`, Yes(`the border has ${n + 1} along the top and ${n} down the side, and ${n + 1} + ${n} = ${b}.`)], [`${o} by ${o}`, `Its border would have ${o + 1} + ${o} = ${2 * o + 1}.`], [`${b - 1} by ${b - 1}`, `Its border would have ${b} + ${b - 1} = ${2 * b - 1}. Split ${b} into two whole numbers that are next to each other.`]]), stV:v => v === "a" ? B1(big ? { al:[`${n} by ${n}`, null, null] } : {}) : B0({ un:1, al:["4² = 16", "3² = 9", "5² = 25"] }), fin:() => B1(big ? { al:[`${n} by ${n}`, null, null] } : {}), w:[LINE(`${b} = ${n} + ${n + 1}`, { gate:"nx" })] });
    add("tr", "So the triad is…", "Three squares again.", { st0:B1(big ? { al:[`${n} by ${n}`, null, null] } : {}), ask:askD("Which triad does it make?", [[`${r}, ${n}, ${o}`, Yes(`${H(`${b} + ${n * n} = ${o * o}`)}, and ${H(`${o}^2 = ${o * o}`)}.`)], [`${r}, ${n - 1}, ${n}`, `Then the border would have ${n} + ${n - 1} = ${2 * n - 1}.`], [`${b}, ${n}, ${o}`, `${b} is the area of the small square. How long is its side?`]], { ms:2600 }), stV:v => v === "a" && big ? B1({ un:1, al:[`${n}² = ${n * n}`, `${r}² = ${b}`, `${o}² = ${o * o}`] }) : B1(big ? { al:[`${n} by ${n}`, null, null] } : {}), fin:() => big ? B1({ un:1, al:[`${n}² = ${n * n}`, `${r}² = ${b}`, `${o}² = ${o * o}`] }) : B1(), w:[LINE(`Triad: ${r}, ${n}, ${o}`, { gate:"tr", ans:true })] });
    if(set.what) add("al", "Does it always work?", "Which numbers can you start with?", { ask:askD(`You started with 3, and then with ${r}. Which whole numbers can you start with?`, [["Every odd number from 3 on", Yes("an odd number has an odd square, and an odd number always splits into two whole numbers that are next to each other. So there is no end to the triads.")], ["Every whole number from 3 on", "Try 4. 4 × 4 = 16. Which two whole numbers next to each other make 16?"], ["Only 3, 5, 7 and 9", `Try 11. 11 × 11 = 121 = 60 + 61.`]]) });
  }
  function stOd(add, q, R, set){
    const N0 = { m:"no", w:"Try some on paper" }, PR = (L, o) => Object.assign({ m:"pr", L, pr:0, jn:0 }, o);
    add("gu", "What do you think?", "Try a few first.", { st0:N0, ask:HELD("In 3, 4, 5 there is one even number. Could a triad have three <b>odd</b> numbers?", [["y", "Yes"], ["n", "No"], ["m", "Only with big numbers"]], "n") });
    add("sq", "Odd squares", "3 × 3, 5 × 5, 7 × 7.", { st0:PR([3, 5]), stV:v => PR([3, 5], { pr:v === "a" ? 1 : 0 }), fin:() => PR([3, 5], { pr:1 }), ask:askD("Take any odd number, and square it. What do you always get?", [["An odd number", Yes("9, 25, 49, 81. An odd number of rows, with an odd number in each, always leaves one over when you pair them up.")], ["An even number", "Work out 3 × 3 and 5 × 5."], ["It depends on the number", "Try four of them. What do they have in common?"]]), w:[LINE("odd × odd = odd", { gate:"sq" })] });
    add("jn", "Join two of them", "Each one has one left over.", { st0:PR([3, 5], { pr:1 }), stV:v => PR([3, 5], { pr:1, jn:v === "a" ? 1 : 0 }), fin:() => PR([3, 5], { pr:1, jn:1 }), ask:askD("Join two odd squares. What do you always get?", [["An even number", Yes("the two left over make a pair. 9 + 25 = 34.")], ["An odd number", "Work out 9 + 25 and 9 + 49."], ["A square number", "9 + 25 = 34, and 34 isn’t a square number."]]), w:[LINE("odd + odd = even", { gate:"jn" })] });
    add("so", "So could all three be odd?", "Think about the biggest square.", { st0:PR([3, 5], { pr:1, jn:1 }), tipNow:() => told("so") ? `No.${verdict("gu", { y:"yes", n:"no", m:"only with big numbers" }, "n")}` : "Think about the biggest square.", tip:"No. You said only with big numbers. Look again.", ask:askD("The two smaller numbers are odd. Could the biggest be odd too?", [["No, its square would have to be even", Yes("and an odd number never has an even square.")], ["Yes, if it is big enough", "However big it is, an odd number has an odd square."], ["Yes, 3, 5, 7 is a triad", "9 + 25 = 34, and 7² = 49."]]), w:[LINE("Never three odd numbers", { gate:"so", ans:true })] });
    if(set.what) add("hw", "How many are even?", "Look at some triads: 3, 4, 5 and 6, 8, 10 and 5, 12, 13.", { st0:PR([3, 5], { pr:1, jn:1 }), ask:askD("So how many of the three numbers can be even?", [["One, or all three", Yes("one in 3, 4, 5, and all three in 6, 8, 10. If two are even, the third has to be even as well.")], ["Exactly one", "What about 6, 8, 10?"], ["Exactly two", "even + even is even, and even + odd is odd. Can only two be even?"]]) });
  }

  /* ---------------- 3: make it bigger ---------------- */
  const twc = x => x === 2 ? "twice" : `${nS(x)} times`, mkS = (R, o) => sdT(R.T2.T, R.W, Object.assign({ ra:1, sl:R.M.map(v => cmL(v)) }, o));
  function stBg(add, q, R, set){
    const { n, x, N, M, T, T2 } = R, k2 = x * x, sw = q.l === "sweet" || S.set.stp, fd = () => fdOf("dr", { f:1 }), Wt = wT(T2.T, .14), AT = f => Object.assign({}, T.T, { a:T.T.a * f, b:T.T.b * f }), S0 = o => sdT(T.T, Wt, Object.assign({ sq:[0, 0, 0], ra:1, sl:N.map(v => cmL(v)) }, o)), S2 = o => sdT(T2.T, Wt, Object.assign({ sq:[0, 0, 0], ra:1, sl:M.map(v => cmL(v)) }, o)), lot = i => `${k2} × ${nS(T.A[i])}`, two = x === 2 ? "twice" : `${x} times`;
    if(sw) add("dr", "Stretch it", `Every side ${two} as long.`, { hands:true, sl:{ id:"dr", k:"sc" }, st0:() => sdT(AT(fd().f), Wt, { sq:[0, 0, 0], ra:1, sl:N.map(v => cmL(rd1(v * fd().f))), hd:"b" }), ask:handAsk("dr", `Make every side ${two} as long.`, () => `This triangle is a triad: ${roots3(N)}. <b>Drag the orange dot until every side is ${two} as long.</b>${TIP(rd1(fd().f) === 1 ? "Now: the same size" : `Now: ${nS(rd1(fd().f))} times as long`)}`, "every side grew by the same number of times, so its shape hasn’t changed."), stV:() => S2({ sl:null }), fin:() => S2({ sl:null }) });
    else add("dr", "Stretch it", `Every side ${two} as long.`, { dur:1300, st0:S2({ sl:null }), w:[LINE(`Start: ${roots3(N)}`)] });
    add("sd", "The new sides", `Each one is ${two} as long.`, { st0:S2({ sl:null }), ask:askD(`${roots3(N)} cm, with every side ${two} as long. What are the new sides?`, [[`${roots3(M)} cm`, Yes(`${N[0]} × ${x}, ${N[1]} × ${x} and ${N[2]} × ${x}.`)], [`${roots3(N.map(v => v + x))} cm`, `That adds ${x} to each side. “${x === 2 ? "Twice" : `${x} times`} as long” multiplies.`], [`${roots3(T.A)} cm`, "Those are the areas of the squares."]]), stV:v => S2(v === "a" ? {} : { sl:null }), fin:() => S2(), w:[LINE(`Sides × ${x}: ${roots3(M)}`, { gate:"sd" })] });
    add("ar", "The new squares", "Count the copies along each side.", { dur:1100, st0:mkS(R, { al:null }), ask:askD(`Every side is ${two} as long. How many times as big is every square?`, [[`${k2} times`, Yes(`${x} copies along, and ${x} rows of them.`)], [`${x} times`, `That is one row of copies. How many rows are there?`], [`${x * k2} times`, `Count the copies in one square: ${x} rows of ${x}.`]]), stV:v => mkS(R, { mk:x, al:v === "a" ? [lot(0), lot(1), lot(2)] : null }), fin:() => mkS(R, { mk:x, al:[lot(0), lot(1), lot(2)] }), w:[LINE(`Areas × ${k2}`, { gate:"ar" })] });
    add("ft", "Do they still fit?", "Every square grew by the same number of times.", { st0:mkS(R, { mk:x, al:[lot(0), lot(1), lot(2)] }), ask:askD(`${sumEq(T.A)}. Now there are ${k2} lots of each square. Do the two smaller ones still fill the biggest?`, [["Yes, exactly", Yes(`${k2} lots of ${nS(T.A[0])} and ${k2} lots of ${nS(T.A[1])} make ${k2} lots of ${nS(T.A[2])}.`)], ["No, they are too big now", `The biggest square grew ${k2} times as big as well.`], ["No, they are too small now", `The two smaller squares grew ${k2} times as big as well.`]]), stV:v => mkS(R, { mk:x, al:v === "a" ? ara(T2.A) : [lot(0), lot(1), lot(2)] }), fin:() => mkS(R, { mk:x, al:ara(T2.A) }), w:[LINE(sumEq(T2.A), { gate:"ft" })] });
    add("tr", "So what is it?", "Whole numbers whose squares fit.", { st0:mkS(R, { mk:x, al:ara(T2.A) }), ask:askD(`So what is ${roots3(M)}?`, [["Another Pythagorean triad", Yes("every multiple of a triad is a triad.")], [`Not a triad, only a bigger ${roots3(N)}`, "Three whole numbers whose squares fit are a triad. Are these?"], ["You can’t tell without squaring them", `You know how many times as big the squares are. Do they still fit?`]]), w:[LINE(`${roots3(M)} is a triad`, { gate:"tr", ans:true })] });
    if(set.oth) add("ck", "Check it", "Square the new sides.", { dur:700, st0:mkS(R, { al:ara(T2.A), on1:1 }), w:[chkL(H(`${M[0]}^2 + ${M[1]}^2 = ${nS(T2.A[0])} + ${nS(T2.A[1])} = ${nS(T2.S)}`)), chkL(H(`${M[2]}^2 = ${nS(T2.A[2])}`))] });
    if(set.what){ const y = x === 10 ? 100 : 10, Z = N.map(v => v * y); add("mr", "Without any squares", "Which triad is it made from?", { ask:askD(`Is ${roots3(Z)} a triad?`, [[`Yes, it is ${roots3(N)} with every side ${y} times as long`, Yes("there is no need to square anything.")], ["No, the numbers are too big", "Is there a biggest triad?"], [`No, because ${N[0]} + ${N[1]} isn’t ${N[2]}`, "It is the squares that have to fit, not the sides."]]) }); }
  }
  function stFm(add, q, R, set){
    const { f, n, N, T, T2, yes } = R, L = roots3(N), pr = [2, 3, 5, 7, 4, 6, 10].filter(d => d !== f && !N.every(v => v % d === 0)), P = o => sdT(T2.T, R.W, Object.assign({ sl:N.map(v => cmL(v)) }, o)), SMl = o => sdT(T.T, winT([T.T]), Object.assign({ sl:n.map(v => cmL(v)), al:ara(T.A) }, o)), ad2 = N.map(v => v - f), [x, y, z] = n, LS = { m:"ls", s:N, h:N.map(String), c:[null, null, null] };
    add("cf", "What goes into all three?", "Look for the biggest number that does.", { st0:LS, ask:askD(`${L}. What is the biggest whole number that goes into all three?`, [[String(f), Yes(`${N[0]} = ${f} × ${n[0]}, ${N[1]} = ${f} × ${n[1]} and ${N[2]} = ${f} × ${n[2]}.`)], [String(pr[0]), `Does ${pr[0]} go into ${N.find(v => v % pr[0])}?`], [String(pr[1]), `Does ${pr[1]} go into ${N.find(v => v % pr[1])}?`]]), w:[LINE(`All three: ${f} × something`, { gate:"cf" })] });
    add("sm", "Make it smaller", `Divide every side by ${f}.`, { st0:LS, ask:askD("So which smaller triangle is it made from?", [[roots3(n), Yes(`every side is ${f === 2 ? "twice" : `${f} times`} as long as in ${roots3(n)}.`)], [roots3(ad2), `That takes ${f} away from each side. It has to be the same number of times.`], [`${n[0]}, ${n[1]}, ${N[2]}`, `Divide all three by ${f}.`]]), stV:v => v === "a" ? P({ mk:f }) : LS, fin:() => P({ mk:f }), w:[LINE(`Made from ${roots3(n)}: every side × ${f}`, { gate:"sm" })] });
    add("ck", "Test the small one", "Its squares are easier.", { st0:SMl({ al:null }), ask:askD(`Is ${roots3(n)} a triad?`, yes ? [[`Yes: ${H(`${x * x} + ${y * y} = ${z * z}`)}`, Yes(`and ${H(`${z}^2 = ${z * z}`)}.`)], [`No: ${H(`${x} + ${y} = ${x + y}`)}, not ${z}`, "It is the squares that have to fit."], ["No, the numbers are too small", "There is no smallest size for a square. Do they fit?"]] : [[`No: ${H(`${x * x} + ${y * y} = ${x * x + y * y}`)}, not ${z * z}`, Yes("the squares don’t fit.")], ["Yes, they are three whole numbers", "Whole numbers aren’t enough. Do their squares fit?"], [`Yes: ${H(`${x} + ${y} = ${x + y}`)}, ${x + y > z ? "more" : "less"} than ${z}`, "That is about lengths. Compare the squares."]]), stV:v => SMl(v === "a" ? { on1:1, ra:1 } : { al:null }), fin:() => SMl({ on1:1, ra:1 }), w:[LINE(yes ? H(`${x * x} + ${y * y} = ${z * z}`) : H(`${x * x} + ${y * y} ≠ ${z * z}`), { gate:"ck" })] });
    add("so", "And the big one?", "Same shape, different size.", { dur:900, st0:P({ mk:f }), ask:askD(`So is ${L} a triad?`, yes ? [["Yes", Yes(`its squares are ${f * f} times as big, all three of them, so they still fit.`)], ["No", `Every square is ${f * f} times as big. Do they still fit?`], ["Only if you square all three first", "You could, but there is no need. What happens to all three squares?"]] : [["No", Yes(`its squares are ${f * f} times as big, all three of them, so they still don’t fit.`)], ["Yes", `The small one doesn’t fit. Every square is ${f * f} times as big. Could that mend it?`], ["You can’t tell from the small one", "They are the same shape. If one has a right angle, so has the other."]]), stV:v => P({ mk:f, ra:v === "a" ? 1 : 0, al:v === "a" ? ara(T2.A) : null }), fin:() => P({ mk:f, ra:1, al:ara(T2.A) }), w:[LINE(yes ? `${L} is a triad` : `${L} isn’t a triad`, { gate:"so", ans:true })] });
    if(set.oth) add("ms", "Measure it", "The same corner as in the small one.", { dur:700, st0:P({ ra:1, an:ang1(T2.g), al:ara(T2.A) }), w:[chkL(yes ? H(`${nS(T2.A[0])} + ${nS(T2.A[1])} = ${nS(T2.A[2])}`) : H(`${nS(T2.A[0])} + ${nS(T2.A[1])} ≠ ${nS(T2.A[2])}`))] });
  }
  function stQk(add, q, R, set){
    const { N, m, kn, v } = R, n = q.n, x = q.x, u1 = N[kn[0]], u2 = N[kn[1]], n1 = n[kn[0]], n2 = n[kn[1]], hy = m === 2, P = o => picOr(() => triO(R.T.T, Object.assign({ ra:1, sl:N.map((w, i) => i === m ? "?" : cmL(w)) }, o))), Pd = o => picOr(() => sdT(R.T.T, R.W, Object.assign({ ra:1, sl:N.map(w => cmL(w)) }, o))), tl = nS(x), oth = [[3, 4, 5], [5, 12, 13], [8, 15, 17]].filter(z => z[0] !== n[0]), add2 = n9(n[m] + (u2 - n2)), sm = hy ? n9(u1 + u2) : n9(Math.abs(u2 - u1)), xs = [n9(x * 2), n9(x + 1), x < 1 ? 2 : n9(x + 2)];
    add("sp", "Which triad?", "Look for numbers you know.", { st0:P(), ask:askPic(`Which triad are ${nS(u1)} and ${nS(u2)} part of, made bigger or smaller?`, [[roots3(n), Yes(`${nS(u1)} = ${tl} × ${n1}, and ${nS(u2)} = ${tl} × ${n2}.`)], [roots3(oth[0]), `Is there one number that turns ${oth[0][kn[0]]} into ${nS(u1)}, and ${oth[0][kn[1]]} into ${nS(u2)}?`], [roots3(oth[1]), `Is there one number that turns ${oth[1][kn[0]]} into ${nS(u1)}, and ${oth[1][kn[1]]} into ${nS(u2)}?`]]), w:[LINE(`Made from ${roots3(n)}`, { gate:"sp" })] });
    add("tm", "How many times?", `From ${n1} to ${nS(u1)}, and from ${n2} to ${nS(u2)}.`, { st0:P(), ask:askD(`How many times as long is every side as in ${roots3(n)}?`, [[tl, Yes(`${tl} × ${n1} = ${nS(u1)}, and ${tl} × ${n2} = ${nS(u2)}.`)], [nS(xs[0]), `${nS(xs[0])} × ${n1} = ${nS(n9(xs[0] * n1))}.`], [nS(xs[1]), `${nS(xs[1])} × ${n1} = ${nS(n9(xs[1] * n1))}.`]]), w:[LINE(`Every side × ${tl}`, { gate:"tm" })] });
    add("sd", "The missing side", "No squares needed.", { st0:P(), ask:askD(`So how long is the ${hy ? "hypotenuse" : "missing side"}?`, [[cmL(v), Yes(`${tl} × ${n[m]} = ${nS(v)}.`)], [cmL(sm), hy ? "That adds the two sides. The hypotenuse is a short cut, so it is shorter than that." : "That takes one side from the other. Use the triad."], [cmL(add2 > 0 && add2 !== v ? add2 : n9(v + 1)), add2 > 0 && add2 !== v ? `That adds the same amount to each side. It has to be ${tl} times.` : `${tl} × ${n[m]} again.`]]), stV:z => z === "a" ? triO(R.T.T, { ra:1, sl:N.map(w => cmL(w)) }) : P()(), fin:() => triO(R.T.T, { ra:1, sl:N.map(w => cmL(w)) }), w:[LINE(`${tl} × ${n[m]} = ${cmL(v)}`, { gate:"sd", ans:true })] });
    if(set.oth) add("ck", "Check it", "With the squares, this once.", { dur:900, st0:() => sdT(R.T.T, R.W, { ra:1, al:ara(S3(N)), sl:N.map(w => cmL(w)) }), w:[chkL(H(`${nS(sq2(N[0]))} + ${nS(sq2(N[1]))} = ${nS(sq2(N[2]))}`))] });
    if(set.what) add("tp", "Take care", "Where is the hypotenuse?", { ask:askD("Another triangle has sides of 3 cm and 5 cm <b>next to</b> its right angle. Is its third side 4 cm?", [[`No, it is ${H("√{34} cm")}`, Yes("in 3, 4, 5 the 5 is the hypotenuse. Here it isn’t: 9 + 25 = 34.")], ["Yes, it is 3, 4, 5", "Which side is the hypotenuse in 3, 4, 5? And which one is it here?"], ["You can’t tell", "Two sides and a right angle settle the triangle. Join the squares."]]) });
  }
  function stAd(add, q, R, set){
    const { n, N, T, T2 } = R, p = q.p, A = T2.A, am = Math.abs(T2.d), P0 = o => sdT(T.T, R.W, Object.assign({ ra:1, sq:[0, 0, 0], W:wT(T2.T), sl:n.map(v => cmL(v)) }, o)), P = o => sdT(T2.T, R.W, Object.assign({ sl:N.map(v => cmL(v)), al:ara(A) }, o)), P1 = o => triO(T2.T, Object.assign({ sl:N.map(v => cmL(v)) }, o)), ft = i => `${n[i]} → ${N[i]}`, t0 = N[0] / n[0], t2 = N[2] / n[2], f2 = v => String(rd1(v, 2));
    add("pr", "What do you think?", `Add ${p} cm to every side.`, { st0:P0(), ask:HELD(`${roots3(n)} has a right angle. Add ${p} cm to <b>every</b> side, to make ${roots3(N)}. What happens to the right angle?`, [["r", "It stays a right angle"], ["n", "The corner gets narrower"], ["w", "The corner gets wider"]], "n") });
    add("cp", "Test it", "Square the new sides.", { dur:1300, st0:js(A, { jn:0 }), ask:askD(`Join the two smaller squares: ${H(sumN(A))}. The biggest is ${H(`${N[2]}^2 = ${nS(A[2])}`)}. What do you find?`, [["Too big", Yes(`by ${cmA(am)}. ${sumEq(A)}, and that is more than ${nS(A[2])}.`)], ["Just right", `${sumEq(A)}. Is that ${nS(A[2])}?`], ["Too small", `${sumEq(A)}. Is that less than ${nS(A[2])}?`]]), stV:v => js(A, { jn:1, df:v === "a" ? 1 : 0 }), fin:() => js(A, { jn:1, df:1 }), w:[LINE(H(`${sumN(A)} = ${nS(T2.S)}`), { gate:"cp" }), LINE(H(`${N[2]}^2 = ${nS(A[2])}`), { gate:"cp" })] });
    add("so", "So the corner…", "Too big means…", { dur:900, st0:P({ on1:1 }), tipNow:() => told("so") ? `Narrower: ${ang1(T2.g)}.${verdict("pr", { r:"it stays a right angle", n:"narrower", w:"wider" }, "n")}` : "Too big means…", tip:`Narrower: ${ang1(T2.g)}. You said it stays a right angle. Look again.`, ask:askD("So what happened to the corner?", [["It got narrower", Yes(`it is ${ang1(T2.g)} now. Adding the same amount changes the shape.`)], ["It stayed a right angle", CLOSE], ["It got wider", "The two smaller squares are too big for the third one. Has the corner opened or closed?"]]), stV:v => P(v === "a" ? { on1:1, an:ang1(T2.g) } : { on1:1 }), fin:() => P({ on1:1, an:ang1(T2.g) }), w:[LINE(`${roots3(N)} isn’t a triad`, { gate:"so", ans:true })] });
    add("wy", "Why doesn’t adding work?", "Compare the short side with the long one.", { st0:P1(), ask:askD("Multiplying every side keeps the right angle. Why doesn’t adding?", [[`Adding ${p} stretches a short side more than a long one`, Yes(`${ft(0)} is about ${f2(t0)} times as long, but ${ft(2)} is only about ${f2(t2)} times.`)], [`${p} is too small a number to add`, `Try adding 100. ${n[0] + 100}² + ${n[1] + 100}² is ${nS(sq2(n[0] + 100) + sq2(n[1] + 100))}, and ${n[2] + 100}² is ${nS(sq2(n[2] + 100))}.`], ["Adding only works for areas", "The areas didn’t get the same amount added. What happened to the shape?"]]), w:[LINE("Multiply every side: same shape", { gate:"wy" }), LINE("Add to every side: new shape", { gate:"wy" })] });
    if(set.what) add("on", "Keep adding", "What does the shape get close to?", { st0:P1(), ask:askD("Keep adding the same amount to every side, again and again. What does the triangle look more and more like?", [["A triangle with three equal sides", Yes(`${n[0] + 1000}, ${n[1] + 1000} and ${n[2] + 1000} are nearly the same, so every corner gets close to 60°.`)], ["A right‑angled triangle again", `Compare ${n[0] + 1000}, ${n[1] + 1000} and ${n[2] + 1000}.`], ["A flat triangle", "For that, the two shorter sides would have to add up to the longest."]]) });
  }
  const nearM = T => Math.abs(T.g - 90) < 3;
  function stNm(add, q, R, set){
    const { N, M, T, T2, x } = R, k2 = x * x, d = Math.abs(T.d), big = T.d > 0, P = o => sdT(T.T, R.W0, Object.assign({ sl:N.map(v => cmL(v)), al:ara(T.A) }, o)), PB = o => sdT(T2.T, R.W, Object.assign({ sl:M.map(v => cmL(v)), al:ara(T2.A) }, o)), g = ang1(T.g), wd = big ? "too big" : "too small", nr = nearM(T), ol = nr ? "only " : "";
    add("df", nr ? "A near miss, made bigger" : "A miss, made bigger", `${roots3(N)} misses by ${ol}${cmA(d)}.`, { dur:900, st0:P({ on1:1 }), ask:askD(`In ${roots3(N)}, the two smaller squares are ${wd} by ${ol}${cmA(d)}. Make every side ${twc(x)} as long. How much do they miss by now?`, [[cmA(d * k2), Yes(`every area is ${k2} times as big, and so is what is ${big ? "left over" : "missing"}.`)], [cmA(d * x), `The sides are ${twc(x)} as long. How many times as big is an area?`], [`Still ${cmA(d)}`, `Work it out: ${H(`${nS(T2.A[0])} + ${nS(T2.A[1])}`)}, and ${H(`${M[2]}^2 = ${nS(T2.A[2])}`)}.`]]), stV:v => v === "a" ? PB({ on1:1 }) : P({ on1:1 }), fin:() => PB({ on1:1 }), w:[LINE(`${roots3(N)}: ${cmA(d)} ${wd}`), LINE(`${roots3(M)}: ${cmA(d * k2)} ${wd}`, { gate:"df" })] });
    add("an", "And the corner?", `It was ${g}.`, { st0:PB(), ask:askD(`The corner of ${roots3(N)} is ${g}. What is the corner of ${roots3(M)}?`, [["Exactly the same", Yes(`still ${g}. It is the same shape, only bigger.`)], ["Further from a right angle", "Every side is the same number of times as long. Has the shape changed?"], ["Closer to a right angle", "Every side is the same number of times as long. Has the shape changed?"]]), stV:v => PB(v === "a" ? { an:g } : {}), fin:() => PB({ an:g }), w:[LINE(`Both corners: ${g}`, { gate:"an", ans:true })] });
    add("so", "Is it a bigger miss?", "Compare the miss with the squares.", { st0:PB({ an:g }), ask:askD(`${cmA(d * k2)} sounds worse than ${cmA(d)}. Is ${roots3(M)} further from a right angle?`, [["No. The squares are bigger too", Yes(`${d} out of ${T.A[2]} is the same as ${d * k2} out of ${nS(T2.A[2])}.`)], ["Yes, it misses by more", "By more square centimetres, yes. But look at the two corners."], ["No, because both have whole‑number sides", "That doesn’t matter here. What happened to all the areas?"]]), w:[LINE(`${d * k2} out of ${nS(T2.A[2])} is ${d} out of ${T.A[2]}`, { gate:"so" })] });
    if(set.what) add("cl", "Which is closest?", "Don’t only look at how much it misses by.", { ask:askD("Which triangle is the closest to having a right angle?", [["40, 70, 81, which misses by 61 cm²", Yes("61 out of 6561 is less than 1 out of 64. Its corner is about 90.6°.")], ["4, 7, 8, which misses by 1 cm²", "1 out of 64 is a bigger share than 61 out of 6561. Its corner is about 89.0°."], ["4, 5, 6, which misses by 5 cm²", "5 out of 36 is a big share. Its corner is about 82.8°."]]) });
  }

  /* ---------------- 4: theorem or converse? ---------------- */
  const pq = (z, o) => Object.assign({ m:"pq", P:z.P, Q:z.Q, up:["", 0, null], dn:["", 0, null] }, o), PQT = o => pq(THM, Object.assign({ up:["the theorem", 1, null], dn:["its converse", 1, null] }, o)), PTh = o => PQT({ up:["the theorem", 2, null] }), PCv = o => PQT({ dn:["its converse", 2, null] });
  const askWay = th => askD("So which one do you need?", th ? [["Pythagoras’ theorem", Yes("the right angle is known, so the squares fit. Use them to find a side.")], ["Its converse", "The converse starts from three sides, and ends at the corner. Where do you start this time?"], ["Neither of them", "There are three sides and a corner in this question. Which do you know?"]] : [["Its converse", Yes("start from the three sides. If their squares fit, the corner is a right angle.")], ["Pythagoras’ theorem", "The theorem starts from a right angle. Do you know there is one?"], ["Neither of them", "There are three sides and a corner in this question. Which do you know?"]]);
  function stWy(add, q, R, set){
    const { th, m } = R, [a, b, c] = R.A, X = R.s.map(v => cmL(n9(v))), kn = th ? [0, 1, 2].filter(i => i !== m) : [0, 1, 2], P0 = o => triO(R.T, Object.assign({ sl:[0, 1, 2].map(i => th && i === m ? "?" : X[i]), ra:th ? 1 : 0, qa:th ? 0 : 1 }, o)), P1 = o => sdT(R.T, R.W, Object.assign({ al:ara(R.A), sl:X, ra:th || R.v === "r" ? 1 : 0, cell:cellOn(q) }, o)), hy = m === 2, M = th ? R.A[m] : 0, [i, j] = hy ? [0, 1] : [2, 1 - (m || 0)];
    add("kn", "What do you know?", "Look at the corner first.", { st0:P0(), ask:askD("What do you know for sure?", th ? [["The right angle, and two sides", Yes("the box in the corner says so.")], ["All three sides", "Count the sides that have a length."], ["Only two sides", "What does the small box in the corner mean?"]] : [["All three sides", Yes("and nobody has said anything about the corner.")], ["The right angle, and three sides", "It may look like one. Is there a box in the corner?"], ["Only that it is a triangle", "Look at the edges. What is written on them?"]]), w:[LINE(th ? "Known: a right angle and two sides" : "Known: three sides", { gate:"kn" })] });
    add("wt", "What do you want?", "Look for the question mark.", { st0:P0(), ask:askD("And what does the question mark ask for?", th ? [["How long a side is", Yes(hy ? "it is the hypotenuse." : "it is one of the two shorter sides.")], ["Whether the corner is a right angle", "The box in the corner has told you that already."], ["How big the triangle is", "The question mark is on one of the sides."]] : [["Whether the corner is a right angle", Yes("the corner faces the longest side.")], ["How long a side is", "All three sides are known."], ["How big the triangle is", "The question mark is in the corner."]]), w:[LINE(th ? "Wanted: a side" : "Wanted: is the corner a right angle?", { gate:"wt" })] });
    add("wh", "Theorem or converse?", "The same two facts, two ways round.", { dur:700, st0:PQT(), ask:askWay(th), stV:v => v === "a" ? th ? PTh() : PCv() : PQT(), fin:() => th ? PTh() : PCv(), w:[LINE(th ? "Right angle → the squares fit: the theorem" : "The squares fit → right angle: the converse", { gate:"wh" })] });
    if(th) add("do", "Use it", hy ? "Join the two areas." : "Take one area away.", { dur:900, st0:P1({ al:R.A.map((v, z) => z === m ? "?" : cmA(v)), da:one1(m, 1).map(z => z || 0), sl:X.map((v, z) => z === m ? "?" : v) }), ask:askD("So how long is the side?", [[X[m], Yes(`${H(`${nS(R.A[i])} ${hy ? "+" : "-"} ${nS(R.A[j])} = ${nS(M)}`)}, and ${H(`√{${nS(M)}} = ${nS(n9(R.s[m]))}`)}.`)], [cmL(M), "That is its square. How long is the side of that square?"], [cmL(n9(hy ? R.s[0] + R.s[1] : R.s[2] - R.s[1 - m])), hy ? "That joins the sides. Join the squares." : "That takes one side from the other. Use the squares."]]), stV:v => v === "a" ? P1() : P1({ al:R.A.map((v2, z) => z === m ? "?" : cmA(v2)), da:one1(m, 1).map(z => z || 0), sl:X.map((v2, z) => z === m ? "?" : v2) }), fin:() => P1(), w:[LINE(`The side is ${X[m]}`, { gate:"do", ans:true })] });
    else add("do", "Use it", "Join the two smaller squares, and compare.", { dur:900, st0:P1({ ra:0 }), ask:askD("So is the corner a right angle?", R.v === "r" ? [["Yes", Yes(`${sumEq(R.A)}, and ${H(`${nS(n9(R.s[2]))}^2 = ${nS(c)}`)}.`)], ["No", `Compare ${nS(a)} + ${nS(b)} with ${nS(c)}.`], ["You can’t tell", "You know all three sides. That is enough."]] : [["No", Yes(`${sumEq(R.A)}, but ${H(`${nS(n9(R.s[2]))}^2 = ${nS(c)}`)}.`)], ["Yes", `Compare ${nS(a)} + ${nS(b)} with ${nS(c)}.`], ["You can’t tell", "You know all three sides. That is enough."]]), stV:v => P1(v === "a" ? { on1:1 } : { ra:0 }), fin:() => P1({ on1:1 }), w:[LINE(R.v === "r" ? "The corner is a right angle" : "The corner isn’t a right angle", { gate:"do", ans:true })] });
    if(set.what) add("sy", "Say it both ways", "Which sentence is the converse?", { st0:PQT(), ask:askD("Which of these is the <b>converse</b>?", [["“The squares fit, so it is a right angle.”", Yes("it goes from the squares to the corner.")], ["“It is a right angle, so the squares fit.”", "That goes from the corner to the squares. It is the theorem."], ["“It is a right angle, so it is 90°.”", "That is only what a right angle means."]]), stV:v => v === "a" ? PCv() : PQT(), fin:() => PCv() }); void kn;
  }
  /* a picture of something from life. No letters */
  function figC(R, o){ const C = R.C, th = R.th, m = R.m, lb = i => th && i === m && !(o && o.sh) ? "?" : unL(R.n[i], R.u), ra = th || o && o.ra; return { m:"ct", P:R.P, W:R.W, sl:[lb(0), lb(1), lb(2)], ra:ra ? 1 : 0, qa:ra || o && o.qa === 0 ? 0 : 1, dec:C.dec || null }; }
  function stCx(add, q, R, set){
    const { C, n, u, th, A, S:S1, v, m, M } = R, F0 = o => figC(R, o), aA = i => unA(A[i], u), hy = m === 2, [i, j] = th ? hy ? [0, 1] : [2, 1 - m] : [0, 1], sumO = `${H(`${nS(A[0])} + ${nS(A[1])} = ${nS(S1)}`)}`, ex = Math.sqrt(S1), W = C.w, exT = isRt(S1) ? unL(n9(ex), u) : unL([1, 2, 3].map(d => rd1(ex, d)).find(w => w !== n[2]) || n9(ex), u), AB = isRt(S1) ? "" : "about ";
    add("kn", "What do you know?", "Is the corner known, or wanted?", { st0:F0(), ask:askD("Is there a right angle that you can be sure of?", th ? [["Yes", Yes(`${C.y}.`)], ["No, that is what we want to know", "Read it again. What are you asked for?"], ["No, it only looks like one", "It isn’t only the picture. Which words tell you?"]] : [["No, that is what we want to know", Yes("only three lengths are known.")], ["Yes, it looks like one", "Looking isn’t enough. Do the words say so?"], ["Yes, corners like that always are", "They are meant to be. Is this one?"]]), w:[LINE(th ? "Known: a right angle" : "Known: three lengths", { gate:"kn" })] });
    add("wh", "Theorem or converse?", "The same two facts, two ways round.", { dur:700, st0:PQT(), ask:askWay(th), stV:z => z === "a" ? th ? PTh() : PCv() : PQT(), fin:() => th ? PTh() : PCv(), w:[LINE(th ? "Pythagoras’ theorem" : "The converse", { gate:"wh" })] });
    if(th){
      add("st", "Set it out", hy ? "Is it the longest side?" : "Which side is the hypotenuse?", { dur:700, st0:F0(), ask:askD(`Which line finds ${W}?`, [[`${H(`${nS(A[i])} ${hy ? "+" : "-"} ${nS(A[j])} =`)} ${H(nS(M))}`, Yes(hy ? "it is the hypotenuse, so join the two squares." : `the ${unL(n[2], u)} side is the hypotenuse, so take a square away from its square.`)], [`${H(hy ? `${nS(Math.max(A[0], A[1]))} - ${nS(Math.min(A[0], A[1]))} =` : `${nS(A[2])} + ${nS(A[1 - m])} =`)} ${H(nS(hy ? n9(Math.abs(A[0] - A[1])) : n9(A[2] + A[1 - m])))}`, hy ? "That takes one away. Is the side you want the longest?" : "That joins them. Is the side you want the longest?"], [H(hy ? `${nS(n[0])} + ${nS(n[1])} = ${nS(n9(n[0] + n[1]))}` : `${nS(n[2])} - ${nS(n[1 - m])} = ${nS(n9(n[2] - n[1 - m]))}`), "Those are the lengths. Use their squares."]]), w:[LINE(`Its square: ${H(`${nS(A[i])} ${hy ? "+" : "-"} ${nS(A[j])} = ${nS(M)}`)}`, { gate:"st" }), { h:keyRow(["sqrt", ...keysOf(nS(M)), "eq"], nS(n[m])), gate:"st" }] });
      add("an", "Answer the question", "With its unit.", { st0:F0(), ask:askD(C.a, [[unL(n[m], u), Yes(`${H(`√{${nS(M)}} = ${nS(n[m])}`)}, so ${W} is ${unL(n[m], u)}.`)], [unA(M, u), "That is the area of its square. The question asks for a length."], [unL(n9(M / 2), u), `That is half of ${nS(M)}. What times itself makes ${nS(M)}?`]]), stV:z => z === "a" ? F0({ sh:1 }) : F0(), fin:() => F0({ sh:1 }), w:[LINE(unL(n[m], u), { gate:"an", ans:true })] });
      if(set.what) add("rs", "Is it sensible?", "Look at the lengths.", { st0:F0({ sh:1 }), ask:askD(`${unL(n[m], u)}. How can you tell that this is about right?`, hy ? [[`It is longer than ${unL(Math.max(n[0], n[1]), u)}, and shorter than ${unL(n9(n[0] + n[1]), u)}`, Yes("a hypotenuse is the longest side, and a short cut.")], ["It is a whole number, or nearly", "Most real lengths aren’t."], ["It is longer than both sides together", `Both sides together are ${unL(n9(n[0] + n[1]), u)}.`]] : [[`It is shorter than ${unL(n[2], u)}`, Yes("the hypotenuse is the longest side.")], [`It is longer than ${unL(n[2], u)}`, "Is it? The hypotenuse has to be the longest."], ["It is a whole number, or nearly", "Most real lengths aren’t."]]) });
    } else {
      add("st", "Set it out", "Two sides, worked out separately.", { dur:700, st0:F0(), ask:askD("Which working is a proper test?", [[`${H(`${nS(A[0])} + ${nS(A[1])} =`)} ${H(nS(S1))}, and ${H(`${nS(n[2])}^2 = ${nS(A[2])}`)}`, Yes("each side is worked out on its own. Then you compare.")], [`${H(`${nS(n[0])}^2 + ${nS(n[1])}^2 =`)} ${H(`${nS(n[2])}^2`)}, so it is a right angle`, "That says they are equal before anyone has checked."], [`${H(`${nS(n[0])} + ${nS(n[1])} =`)} ${H(nS(n9(n[0] + n[1])))}, and that isn’t ${nS(n[2])}`, "Those are lengths. Compare the squares."]]), w:[LINE(sumO, { gate:"st" }), LINE(H(`${nS(n[2])}^2 = ${nS(A[2])}`), { gate:"st" })] });
      add("an", "Answer the question", "In a sentence.", { dur:900, st0:F0(), ask:askD(C.a, v === "r" ? [["Yes, the squares match", Yes(`${W} is a right angle, by the converse.`)], ["No, the squares don’t match", `Compare ${nS(S1)} with ${nS(A[2])}.`], ["You can’t tell from three lengths", "Three lengths make only one triangle, so they settle its corners."]] : [["No, the squares don’t match", Yes(`${nS(S1)} isn’t ${nS(A[2])}. ${W[0].toUpperCase() + W.slice(1)} is ${VW[v]}.`)], ["Yes, it is close enough", `It should be ${AB}${exT}, not ${unL(n[2], u)}.`], ["You can’t tell from three lengths", "Three lengths make only one triangle, so they settle its corners."]]), stV:z => z === "a" ? F0({ ra:v === "r" ? 1 : 0, qa:0 }) : F0(), fin:() => F0({ ra:v === "r" ? 1 : 0, qa:0 }), w:[LINE(v === "r" ? "Yes, it is a right angle" : "No, it isn’t a right angle", { gate:"an", ans:true })] });
      if(set.what && v !== "r"){ const D9 = n9(rd1(ex, 2)); add("mk", "Put it right", `Keep ${unL(n[0], u)} and ${unL(n[1], u)}.`, { ask:askD(`What should the ${unL(n[2], u)} length be, for a right angle?`, [[isRt(S1) ? exT : `About ${exT}`, Yes(`${H(`√{${nS(S1)}} ${isRt(S1) ? "=" : "≈"} ${exT.split(" ")[0]}`)}.`)], [unL(n9(n[0] + n[1]), u), "Then the corner would be flat."], [unL(n9(n[2] + (n[2] - D9)), u), "Which way do you have to move it?"]]) }); }
      else if(set.what) add("mk", "Does it need all three?", "What if you measured only two lengths?", { ask:askD(`Could you test the corner with only ${unL(n[0], u)} and ${unL(n[1], u)}?`, [["No, you need the third length as well", Yes("two sides can meet at any angle. The third side settles it.")], ["Yes, their squares tell you", "Open and close the corner. Do those two squares change?"], ["Yes, if you have a calculator", "The calculator needs all three lengths."]]) });
    }
  }
  function stAr(add, q, R, set){
    const [a, b, c] = R.n, [A, B, C2] = R.A, X = R.ar, P0 = o => triO(R.T, Object.assign({ sl:[cmL(a), cmL(b), cmL(c)], qa:1 }, o)), P1 = o => sdT(R.T, R.W, Object.assign({ al:ara(R.A), sl:[cmL(a), cmL(b), cmL(c)] }, o));
    add("nd", "What do you need first?", "The area is ½ × base × height.", { st0:P0(), ask:askD("The base and the height of a triangle have to meet at a right angle. Can you use two of these sides?", [["Only if two of them meet at a right angle. Test that first", Yes("nobody has said that there is one.")], ["Yes, any two of them", "Try it with a corner that is nearly closed. Is its area the same?"], ["No, you always need a height that is inside", "In a right‑angled triangle, one side is the height."]]), w:[LINE("Needed first: a right angle", { gate:"nd" })] });
    add("cv", "Test the corner", "Theorem or converse?", { dur:900, st0:P1({ ra:0 }), ask:askD("Is there a right angle?", [[`Yes: ${sumEq(R.A)}, and ${H(`${c}^2 = ${C2}`)}`, Yes("the converse. The three sides are known, and the corner is wanted.")], [`No: ${H(`${a} + ${b} = ${a + b}`)}, and not ${c}`, "Compare the squares, not the sides."], [`No: ${H(`${A} + ${C2} = ${A + C2}`)}, and not ${B}`, `The biggest square goes on its own. Which one is that?`]]), stV:v => P1(v === "a" ? { ra:1, on1:1 } : { ra:0 }), fin:() => P1({ ra:1, on1:1 }), w:[LINE(`${H(`${A} + ${B} = ${C2}`)}, so a right angle`, { gate:"cv" })] });
    add("ar", "Now the area", "Which two sides meet at it?", { dur:700, st0:P0({ qa:0, ra:1 }), ask:askD("So what is the area of the triangle?", [[cmA(X), Yes(`${H(`½ × ${a} × ${b} = ${X}`)}. These are the two sides that meet at the right angle.`)], [cmA(n9(b * c / 2)), `That uses the ${c} cm side. Which corner is the right angle?`], [cmA(a * b), "That is the rectangle. The triangle is half of it."]]), w:[LINE(`Area = ${H(`½ × ${a} × ${b}`)} = ${cmA(X)}`, { gate:"ar", ans:true })] });
    if(set.what) add("wh", "What did the converse do?", "Look back.", { st0:P0({ qa:0, ra:1 }), ask:askD("Why did you need the converse here?", [["To be sure of the right angle, before using it", Yes("a picture that looks right isn’t a reason.")], ["To find the length of a side", "All three were known."], ["To find the area of the squares", "The squares were the test. What did they show?"]]), stV:v => v === "a" ? PCv() : P0({ qa:0, ra:1 }), fin:() => PCv() });
  }
  function stQd(add, q, R, set){
    const [a, b, c, d] = q.s, { X, S:S1, D2, yes } = R, F0 = o => Object.assign({ m:"fg", p:R.P, W:R.W, tri:["ABC", "ACD"], ra:["ABC"], sl:{ AB:cmL(a), BC:cmL(b), CD:cmL(c), AD:cmL(d) }, qa:"C", qb:"AD" }, o), xs = isRt(X), am = Math.abs(S1 - D2);
    add("fs", "Where do you start?", "Two triangles share a side.", { st0:F0(), ask:askD("You want to know whether angle ACD is a right angle. What must you find first?", [["The square on AC", Yes("AC is a side of both triangles. Triangle ABC has a right angle, so start there.")], ["The square on CD", `CD is ${c} cm. Its square is ${c * c} cm² straight away.`], ["The size of angle D", "The converse uses the three sides of triangle ACD. Which one is missing?"]]), stV:v => F0(v === "a" ? { lit:0, hi:["AC"] } : {}), fin:() => F0({ lit:0, hi:["AC"] }), w:[LINE("Shared side: AC", { gate:"fs" })] });
    add("ac", "The first triangle", "Its right angle is known: the theorem.", { st0:F0({ lit:0, hi:["AC"] }), ask:askD("How big is the square on AC?", [[cmA(X), Yes(`${H(`${a}^2 + ${b}^2 = ${a * a} + ${b * b}`)}. ${xs ? `AC is ${nS(Math.sqrt(X))} cm, but its square is all you need.` : `You don’t need AC itself, which is ${rCm(X)}. Its square is all you need.`}`)], [cmA((a + b) * (a + b)), `That is ${H(`(${a} + ${b})^2`)}. Square each side first.`], [cmA(Math.abs(b * b - a * a) || 2 * a * b), "AC is the hypotenuse of triangle ABC. Join the two squares."]]), stV:v => F0(v === "a" ? { lit:0, hi:["AC"], sl:{ AB:cmL(a), BC:cmL(b), CD:cmL(c), AD:cmL(d), AC:sL(X) } } : { lit:0, hi:["AC"] }), fin:() => F0({ lit:0, hi:["AC"], sl:{ AB:cmL(a), BC:cmL(b), CD:cmL(c), AD:cmL(d), AC:sL(X) } }), w:[LINE(H(`AC^2 = ${a * a} + ${b * b} = ${X}`), { gate:"ac" })] });
    const F2 = o => F0(Object.assign({ lit:1, hi:["AD"], sl:{ CD:cmL(c), AD:cmL(d), AC:sL(X), AB:cmL(a), BC:cmL(b) } }, o));
    add("cv", "The second triangle", "Its three sides are known: the converse.", { st0:F2(), ask:askD(`Which test goes with triangle ACD?`, [[`${H(`${X} + ${c * c} = ${S1}`)}, and ${H(`${d}^2 = ${D2}`)}`, Yes("AD is the longest side of triangle ACD, so its square goes on its own.")], [`${H(`${X} + ${D2} = ${X + D2}`)}, and ${H(`${c}^2 = ${c * c}`)}`, `Which side of triangle ACD is the longest?`], [`${H(`${a * a} + ${b * b} = ${X}`)}, and ${H(`${d}^2 = ${D2}`)}`, "That mixes the two triangles. Which three sides does ACD have?"]]), w:[LINE(H(`${X} + ${c * c} = ${S1}`), { gate:"cv" }), LINE(H(`${d}^2 = ${D2}`), { gate:"cv" })] });
    add("so", "So is it a right angle?", "Compare the two.", { st0:F2(), ask:askD("Is angle ACD a right angle?", yes ? [["Yes", Yes(`${S1} = ${D2}, so the corner that faces AD is a right angle.`)], ["No", `Compare ${S1} with ${D2}.`], ["Only if AC is a whole number", "Its square is a whole number, and squares are all you compare."]] : [["No", Yes(`${S1} isn’t ${D2}. The two smaller squares are too ${S1 > D2 ? "big" : "small"}, by ${am} cm².`)], ["Yes, it is close enough", CLOSE], ["Only if AC is a whole number", "Its square is all you compare."]]), stV:v => F2(v === "a" ? { qa:null, ra:yes ? ["ABC", "ACD"] : ["ABC"] } : {}), fin:() => F2({ qa:null, ra:yes ? ["ABC", "ACD"] : ["ABC"] }), w:[LINE(yes ? "Angle ACD is a right angle" : "Angle ACD isn’t a right angle", { gate:"so", ans:true })] });
    if(set.what) add("wh", "Which did you use?", "Look back at both triangles.", { st0:F2({ qa:null, lit:null, ra:yes ? ["ABC", "ACD"] : ["ABC"] }), ask:askD("Which did you use, and in what order?", [["The theorem, and then the converse", Yes("a right angle gave you a square. Then three squares told you about a corner.")], ["The converse, and then the theorem", "What did you know about triangle ABC at the start?"], ["The theorem, twice", "In triangle ACD, did you know that there was a right angle?"]]), stV:v => v === "a" ? PQT({ up:["the theorem", 2, null], dn:["its converse", 2, null] }) : F2({ qa:null, lit:null, ra:yes ? ["ABC", "ACD"] : ["ABC"] }), fin:() => PQT({ up:["the theorem", 2, null], dn:["its converse", 2, null] }) });
  }
  /* wrong working, a line at a time */
  function wrongC(q, R){
    const [a, b, c] = R.s.map(v => Math.round(v)), [A, B, C2] = R.A, S1 = R.S, V = z => z.replace(/\^2/g, "^{2}").replace(/ - /g, ` ${MINUS} `), rt = Math.sqrt(S1);
    return { lg:() => ({ L:[V(`${a}^2 + ${c}^2 = ${A} + ${C2} = ${A + C2}`), V(`${b}^2 = ${B}`), "Not a right angle"], bad:0, o:[a, c, b], why:"The biggest square wasn’t on its own", y:`${c} is the longest side. So test ${H(`${a}^2 + ${b}^2`)} against ${H(`${c}^2`)}.`, no:[["The sides were added, not squared", "Line 1 squares each side correctly."], ["There is nothing wrong with it", "Which side is the longest?"]], ans:"It is a right angle", ax:"It isn’t a right angle", nx:`Test it again: ${sumEq(R.A)}, and ${H(`${c}^2`)}?`, fy:`${sumEq(R.A)}, and ${H(`${c}^2 = ${C2}`)}.`, sh:`Line 1: put ${c}² on its own` }),
      sd:() => ({ L:[V(`${a} + ${b} = ${a + b}`), `${a + b} ≠ ${c}`, "Not a right angle"], bad:0, o:[a, b, c], why:"The sides were compared, not their squares", y:"in every triangle the two shorter sides add up to more than the longest one. It is the squares that show a right angle.", no:[["The adding is wrong", `${a} + ${b} is ${a + b}.`], ["The longest side wasn’t on its own", `${c} is on its own.`]], ans:"It is a right angle", ax:"It isn’t a right angle", nx:`Test the squares: ${sumEq(R.A)}, and ${H(`${c}^2`)}?`, fy:`${sumEq(R.A)}, and ${H(`${c}^2 = ${C2}`)}.`, sh:"Line 1: square each side first" }),
      rd:() => ({ L:[V(`${a}^2 + ${b}^2 = ${A} + ${B} = ${S1}`), `√{${S1}} = ${c}`, "A right angle"], bad:1, o:[a, b, c], why:"The root was rounded", y:`${H(`√{${S1}}`)} is about ${rd1(rt, 2)}, not ${c}. Compare ${S1} with ${H(`${c}^2 = ${C2}`)} and there is nothing to round.`, no:[["The squares are wrong", `${a} × ${a} = ${A}, and ${b} × ${b} = ${B}.`], ["The areas should be taken away", "The two smaller squares are joined. That is right."]], ans:"It isn’t a right angle", ax:"It is a right angle", nx:`Compare ${S1} with ${C2}.`, fy:`${S1} isn’t ${C2}. The corner measures ${ang1(R.g)}.`, sh:`Line 2: ${S1} ≠ ${C2}` }),
      op:() => ({ L:[V(`${a}^2 + ${b}^2 = ${A} + ${B} = ${S1}`), V(`${c}^2 = ${C2}. They match`), `The right angle faces the ${b} cm side`], bad:2, o:[a, b, c], why:"The right angle is in the wrong corner", y:`it faces the longest side, and that is the ${c} cm one.`, no:[["The squares don’t match", `${S1} and ${C2} are the same.`], ["You can’t say where it is", "It faces the biggest square."]], ans:`Where the ${a} cm and ${b} cm sides meet`, ax:`Where the ${a} cm and ${c} cm sides meet`, nx:"So which corner is the right angle?", fy:`that corner faces the ${c} cm side.`, sh:`Line 3: it faces the ${c} cm side` }),
      db:() => ({ L:[V(`${a}^2 + ${b}^2 = ${2 * a} + ${2 * b} = ${2 * a + 2 * b}`), V(`${c}^2 = ${2 * c}`), "Not a right angle"], bad:0, o:[a, b, c], why:"The sides were doubled, not squared", y:`${H(`${a}^2`)} is ${a} × ${a} = ${A}, not 2 × ${a}.`, no:[["The longest side wasn’t on its own", `${c} is on its own, in line 2.`], ["The areas should be taken away", "The two smaller squares are joined. That is right."]], ans:"It is a right angle", ax:"It isn’t a right angle", nx:`Test it again: ${sumEq(R.A)}, and ${H(`${c}^2`)}?`, fy:`${sumEq(R.A)}, and ${H(`${c}^2 = ${C2}`)}.`, sh:`Line 1: ${A} + ${B} = ${S1}` }) }[q.e]();
  }
  function stWr(add, q, R, set){
    const W = wrongC(q, R), who = WHO[q.w % 6], g = W.bad, S0 = o => triO(R.T, Object.assign({ sl:R.s.map(v => cmL(n9(v))), qa:1 }, o)), G0 = () => ({ m:"wk", L:W.L, bad:null, S:S0() }), Gb = () => ({ m:"wk", L:W.L, bad:g, S:S0() }), G1 = o => sdT(R.T, R.W, Object.assign({ al:ara(R.A), sl:R.s.map(v => cmL(n9(v))), ra:R.v === "r" ? 1 : 0 }, o)), no = i => i < g ? "That line is right. Check it." : "By then it had already gone wrong. Look further up.", ord = [0, 1, 2].filter(i => i !== g);
    add("fd", "Find the line", `Check each line of ${who}’s working.`, { st0:G0(), ask:askD(`${who} is testing a triangle with sides of ${W.o.map(v => `${v} cm`).join(", ")}. Which line goes wrong <b>first</b>?`, [[`Line ${g + 1}`, Yes(`line ${g + 1} is where it goes wrong.`)], [`Line ${ord[0] + 1}`, no(ord[0])], [`Line ${ord[1] + 1}`, no(ord[1])]]), stV:v => v === "a" ? Gb() : G0(), fin:() => Gb(), w:[LINE(`${who}’s line ${g + 1} is wrong`, { gate:"fd" })] });
    add("wy", "What went wrong?", "Say it to the person next to you first.", { st0:Gb(), ask:askD(`What went wrong in line ${g + 1}?`, [[W.why, Yes(W.y)], ...W.no]), w:[LINE(W.sh, { gate:"wy" })] });
    add("fx", "Put it right", g ? `Go on from line ${g}.` : "Start again from the three sides.", { st0:Gb(), ask:askD(W.nx, [[W.ans, Yes(W.fy)], [W.ax, q.e === "op" ? "Which side is the longest? The right angle faces it." : `Compare ${R.S} with ${R.A[2]}.`], ["You can’t tell", "You know all three sides. That is enough."]]), stV:v => v === "a" ? G1({ on1:1 }) : Gb(), fin:() => G1({ on1:1 }), w:[LINE(W.ans, { gate:"fx", ans:true })] });
    if(set.oth) add("ms", "Measure it", "Does the drawing agree?", { dur:700, st0:G1({ an:ang1(R.g) }), w:[LINE(`The corner measures ${R.v === "r" ? "90°" : ang1(R.g)}`)] });
  }
  function stRv(add, q, R, set){
    const [a, b, c] = q.n, [A, B, C2] = R.A, ls3 = [cmL(a), cmL(b), cmL(c)], Tt = o => Object.assign({ m:"tt", s:[a, b, c], jn:0, r:20, l1:ls3, l2:[cmL(a), cmL(b), "?"], q:1 }, o);
    add("bk", "Backwards", "One example is enough to say no.", { dur:600, st0:pq(BKS[0], { up:["true", 1, true], dn:["backwards?", 1, null] }), ask:askD("Every square has four equal sides. Backwards: if a shape has four equal sides, must it be a square?", [["No, it could be a rhombus", Yes("so a true sentence isn’t always true backwards. The backwards one needs a reason of its own.")], ["Yes", "Push a square over a little. Are its sides still equal? Is it still a square?"], ["Only if it is drawn carefully", "However carefully you draw it, a rhombus has four equal sides."]]), stV:v => pq(BKS[0], v === "a" ? { up:["true", 1, true], dn:["backwards", 1, false] } : { up:["true", 1, true], dn:["backwards?", 1, null] }), fin:() => pq(BKS[0], { up:["true", 1, true], dn:["backwards", 1, false] }), w:[LINE("Backwards needs its own reason", { gate:"bk" })] });
    add("tw", "Make a second triangle", "This one has a right angle, because we made it so.", { dur:900, st0:Tt({ on2:false }), ask:askD(`Our triangle has sides of ${a} cm, ${b} cm and ${c} cm, and we don’t know its corner. Make another one: ${a} cm and ${b} cm, with a <b>right angle</b> between them. How big is the square on its third side?`, [[cmA(C2), Yes(`it has a right angle, so the theorem works: ${H(`${A} + ${B} = ${C2}`)}.`)], ["You can’t tell", "You made a right angle on purpose. What does the theorem say?"], [cmA((a + b) * (a + b)), `That is ${H(`(${a} + ${b})^2`)}. Square each side first.`]]), stV:v => v === "a" ? Tt() : Tt({ on2:false }), fin:() => Tt(), w:[LINE(`New triangle: ${H(`${A} + ${B} = ${C2}`)}`, { gate:"tw" })] });
    add("sd", "Its third side", "From the area to the side.", { st0:Tt(), ask:askD("So how long is the third side of the new triangle?", [[cmL(c), Yes("the same as in our triangle.")], [cmL(a + b), "That is the two sides end to end."], [cmL(C2), `${C2} is the area of its square.`]]), stV:v => Tt(v === "a" ? { l2:ls3 } : {}), fin:() => Tt({ l2:ls3 }), w:[LINE(`Its third side: ${cmL(c)}`, { gate:"sd" })] });
    add("sm", "Compare the two", "Three sides each.", { dur:600, st0:Tt({ l2:ls3 }), ask:askD(`Both triangles have sides of ${a} cm, ${b} cm and ${c} cm. What does that tell you?`, [["They are the same triangle", Yes("three lengths make only one triangle. You found that when you built one.")], ["They have the same area, but could be different shapes", "Try to build two different triangles from the same three strips."], ["Nothing yet", "How many different triangles can you build from three lengths?"]], { ms:1900 }), stV:v => Tt(v === "a" ? { l2:null, jn:1, q:0 } : { l2:ls3 }), fin:() => Tt({ l2:null, jn:1, q:0 }), w:[LINE("Same three sides, so the same triangle", { gate:"sm" })] });
    add("so", "So our corner is…", "Now we know why.", { dur:700, st0:Tt({ l2:null, jn:1, q:0 }), ask:askD("So what is the corner of our triangle?", [["A right angle, for certain", Yes("so the converse is true: if the squares fit, the corner is a right angle.")], ["Probably a right angle", "The two triangles are exactly the same. What is the corner of the new one?"], ["We still have to measure it", "The new triangle was made with a right angle, and ours is the same."]]), stV:v => v === "a" ? PQT({ up:["the theorem", 1, true], dn:["its converse", 2, true] }) : Tt({ l2:null, jn:1, q:0 }), fin:() => PQT({ up:["the theorem", 1, true], dn:["its converse", 2, true] }), w:[LINE("The converse is true as well", { gate:"so", ans:true })] });
    if(set.what) add("no", "And when they don’t fit?", "This one is harder than it looks.", { st0:PQT({ up:["the theorem", 1, true], dn:["its converse", 1, true] }), ask:askD("The squares <b>don’t</b> fit, so there is no right angle. Which one tells you that?", [["The theorem", Yes("with a right angle, they would have to fit. They don’t, so there isn’t one.")], ["The converse", "The converse only speaks when the squares do fit."], ["Neither, you have to measure", "Suppose there were a right angle. What would the theorem say about the squares?"]]), stV:v => PQT(v === "a" ? { up:["the theorem", 2, true], dn:["its converse", 1, true] } : { up:["the theorem", 1, true], dn:["its converse", 1, true] }), fin:() => PQT({ up:["the theorem", 2, true], dn:["its converse", 1, true] }) });
  }
  function stBk(add, q, R, set){
    const L = R.L, fd = () => fdOf("bk", { i:0, done:[] }), cur = () => L[Math.min(fd().i, L.length - 1)], low = s => /^x/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
    add("bk", "True backwards?", "Every one of them is true forwards.", { hands:true, dur:500, sl:{ id:"bk", k:"bk" }, st0:() => pq(cur(), { up:["true", 1, true], dn:["backwards?", 1, null], lv:true }), ask:handAsk("bk", "Which of these are true backwards?", () => { const f = fd(), c = cur(); return `<b>${f.i + 1} of ${L.length}.</b> ${c.P}, so ${low(c.Q)}. Is it always true backwards?${f.msg ? MSG(f.msg) : TIP("One example is enough to say no.")}<div class="ovBtns bBtn">${chip("bky", 1, "Always true")}${chip("bkn", 1, "Not always")}</div>`; }, (n => `${n} of the ${L.length} ${n === 1 ? "is" : "are"} always true backwards, and ${L.length - n} ${L.length - n === 1 ? "isn’t" : "aren’t"}.`)(L.filter(z => z.b).length)), stV:() => { const c = L[L.length - 1]; return pq(c, { up:["true", 1, true], dn:["backwards", 1, c.b], lv:true }); }, w:L.map(z => LINE(`${z.s}: ${z.b ? "always" : "not always"}`, { gate:"bk" })) });
    add("nm", "It has a name", "The converse.", { st0:PQT(), ask:askD("A sentence that has been turned round like this is called its <b>converse</b>. If a sentence is true, what about its converse?", [["It could be true or false. It needs its own reason", Yes("some of yours were always true backwards, and some weren’t.")], ["It is always true too", "Look back at the ones that were “not always”."], ["It is always false", "Look back at the ones that were “always”."]]), w:[LINE("A converse needs its own reason", { gate:"nm" })] });
    add("py", "Pythagoras, backwards", "From the squares to the corner.", { st0:PQT(), ask:askD("Which sentence is the converse of Pythagoras’ theorem?", [["If the squares fit, there is a right angle", Yes("and this converse is true.")], ["If there is a right angle, the squares fit", "That is the theorem itself."], ["If the squares don’t fit, there is a right angle", "Turn the theorem round. Don’t change it to “don’t”."]]), stV:v => v === "a" ? PQT({ up:["the theorem", 1, true], dn:["its converse", 2, true] }) : PQT(), fin:() => PQT({ up:["the theorem", 1, true], dn:["its converse", 2, true] }), w:[LINE("Squares fit → right angle", { gate:"py", ans:true })] });
    if(set.what) add("us", "When do you use it?", "Three sides, or a corner?", { st0:PQT({ up:["the theorem", 1, true], dn:["its converse", 2, true] }), ask:askD("Which question needs the converse?", [["Is a triangle with sides 20, 21 and 29 right‑angled?", Yes("the sides are known, and the corner is wanted.")], ["How long is the diagonal of a 20 by 21 rectangle?", "A rectangle has right angles. That is known already."], ["What is the area of a 20 by 21 rectangle?", "That is 20 × 21."]]) });
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const noS = (sp, b, A, B, t, o) => { capS(sp, "noT", b.x + b.w / 2, b.y + b.h / 2, B.w || "Sketch it on paper", { o:(o && o.o) == null ? 1 : o.o, fs:G.u * 1.1 }); };
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z, still = z => Object.assign({}, z, { hd:null });
  const cardSt = () => { const q = S.q, R = S.R; if(/^(ln|qk|mi|od|cd)$/.test(q.k)) return { m:"no" }; if(q.k === "bg") return triO(R.T.T, { ra:1, sl:R.N.map(v => cmL(v)) }); if(q.k === "rv") return PQT(); if(/^(tr|wn)$/.test(q.k)){ const z = q.k === "tr" ? q.z : R.A; return { m:"ls", s:z.map(Math.sqrt), h:z.map(sL), c:[null, null, null] }; } return still(f0(ST[1].st0)); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? f0(ST[k].fin) : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { sd:sdX, js:jsS, ls:lsS, op:opS, bd:bdS, tg:tgS, tt:ttS, pq:pqS, dn:dnS, pr:prS, ct:ctS, fg:fgX, wk:wkS, no:noS };
  const J2 = (a, b) => JSON.stringify(a) === JSON.stringify(b), sameF = (A, B) => A.m === B.m && (A.m === "no" ? A.w === B.w : A.m === "sd" ? A.lv && B.lv || wEq(A.W, B.W) || J2(A.T, B.T) : A.m === "js" ? J2(A.A, B.A) : A.m === "ls" ? J2(A.s, B.s) : A.m === "op" ? A.a === B.a && A.b === B.b : A.m === "bd" ? A.n === B.n && A.r === B.r : A.m === "pq" ? A.P === B.P && A.Q === B.Q : A.m === "tt" || A.m === "tg" || A.m === "dn" ? true : /^(wk|pr)$/.test(A.m) ? J2(A.L, B.L) : A.m === "ct" ? J2(A.P, B.P) : J2(A.p, B.p));
  const hasQ = Z => Z.T && (!Z.sq || Z.sq[0]) && Z.tri !== false;
  function drawS(sp, b, A, B, t, o){
    if(b.h < 182 && S.calc){ if(!o || o.o == null || o.o > .5) capS(sp, "tiny", b.x + b.w / 2, b.y + b.h / 2, "Close the calculator to see the picture", { o:1, fs:G.u }); return; }   /* no room for a picture worth looking at */
    if(!sameF(A, B)){
      if(t < 1 && (A.m === "sd" && B.m === "js" && hasQ(A) || A.m === "js" && B.m === "sd" && hasQ(B))){ mjS(sp, b, still(A), still(B), t); return; }
      if(t < 1) M1[A.m](sp, b, still(A), still(A), 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }

  /* ---------------- hands: the end of a side (it opens the corner, or stretches the triangle), or the dot on the map ---------------- */
  function hnd(){ const s = ST[S.step]; if(!s || !atRest()) return null; if(s.sl && S.votes[s.id] == null) return Object.assign({ f:fdOf(s.sl.id) }, s.sl); if(isS(S.step, "live") && liveOn()) return { k:["l1", "l2", "l3", "l4"][S.set.tab - 1], live:true, f:needLive() }; return null; }
  const moved = () => { REST.clear(); topSig = ""; };
  function whereH(p){
    const h = hnd(), u = G.u; if(!h || S.run) return null; const by = z => dist(p, z) < Math.max(36, u * 2);
    if(/^(hg|sc|l1|l3)$/.test(h.k) && G.sg && by(G.sg.p)) return { h, w:/^(hg|l1)$/.test(h.k) ? "g" : "f", off:[G.sg.p[0] - p[0], G.sg.p[1] - p[1]] };
    if(h.k === "l2" && G.tg && by(G.tg.p)) return { h, w:"m", off:[G.tg.p[0] - p[0], G.tg.p[1] - p[1]] };
    return null;
  }
  function handDown(p){ const z = whereH(p); if(!z) return false; S.drag = z; return true; }
  function handMove(p){
    const z = S.drag; if(!z) return; const f = z.h.f, q = [p[0] + z.off[0], p[1] + z.off[1]];
    if(z.w === "m"){ if(!G.tg) return; const v = G.tg.F.V(q), x = clamp(Math.round(v[0]), 1, G.tg.N), y = clamp(Math.round(v[1]), 1, G.tg.N); if(x !== f.x || y !== f.y){ f.x = x; f.y = y; l2got(f); moved(); } return; }
    if(!G.sg) return; const v = G.sg.F.V(q), T = G.sg.T; if(T.fl) v[0] = -v[0];
    if(z.w === "g"){
      let g = Math.atan2(v[1], v[0]) / RADN - (T.r || 0); while(g < -60) g += 360; while(g >= 300) g -= 360; g = clamp(g > 235 ? 14 : g, 14, 168);
      if(z.h.live){ const c = clamp(rd1(Math.sqrt(third({ a:f.a, b:f.b, g }))), Math.max(f.a, f.b), n9(f.a + f.b - .5)); if(c !== f.c){ f.c = c; moved(); } return; }
      const R = S.R, w = f.g; f.g = g; moved(); if((w - R.g) * (g - R.g) <= 0 || Math.abs(g - R.g) < .35){ f.g = R.g; S.drag = null; vote("done"); } return;
    }
    const k = Math.hypot(v[0], v[1]); if(z.h.live){ const n = clamp(Math.round(2 * k / f.n[1]) / 2, .5, 3); if(n !== f.k){ f.k = n; moved(); } return; }
    const R = S.R, s = clamp(k / R.N[1], .5, R.x * 1.12); f.f = Math.abs(s - R.x) < .045 * R.x ? R.x : s; moved(); if(f.f === R.x){ S.drag = null; vote("done"); }
  }
  function handUp(){ const z = S.drag; S.drag = null; if(!z) return; moved(); draw(); }
  function handOver(p){ return whereH(p) ? "grab" : ""; }

  /* ---------------- each step's picture ---------------- */
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40)); if(k === S.step && !G.card) G.sg = G.tg = null;
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); if(c.m === "no"){ sp.push(rawS("blank", "", { z:0 })); return sp; } drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, lm ? still(B) : B, lm ? ease(lm.t) : 1); return sp; }
    const A = still(disS(k - 1)), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? still(liveSt(needLive())) : still(B), G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ const lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, lm ? still(B) : B, lm ? ease(lm.t) : 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || still(B) : still(B)), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card, and the line across the top ---------------- */
  const Q = t => `<b class="stQ">${t}</b>`;
  const qLine = (q, R) => {
    switch(q.k){
      case "tr": return `A triangle has sides of ${listH(q.z.map(rCm))}. ${Q("Does it have a right angle?")}`;
      case "ln": { const L = q.L, n = [side2(L[0], L[1]), side2(L[1], L[2]), side2(L[0], L[2])]; return `In triangle ${L}, ${listH(q.z.map((v, i) => `${n[i]} = ${rCm(v)}`))}. ${Q("Does it have a right angle? Give a reason.")}`; }
      case "me": return `Two sides of a triangle are exactly ${cmL(q.a)} and ${cmL(q.b)}. The third was measured with a ruler: ${cmL(q.c)}, to the nearest tenth. ${Q("Could it have a right angle?")}`;
      case "op": return `Two sides of a triangle are ${cmL(q.a)} and ${cmL(q.b)}. The third is a whole number of centimetres. ${Q("Which lengths make a right angle, or a wider corner?")}`;
      case "cd": return `${listH(q.c)} are square numbers. ${Q("Which two join to make another square number?")}`;
      case "ck": return `${roots3(q.n)}. ${Q("Is it a Pythagorean triad?")}`;
      case "wn": return `A triangle has sides of ${listH(R.A.map(rCm))}. ${Q("Is it right‑angled? Is it a triad?")}`;
      case "mi": return R.hy ? `The two smaller numbers are ${R.kn[0]} and ${R.kn[1]}. ${Q("Is there a whole number that makes them a Pythagorean triad?")}` : `The biggest number is ${R.kn[1]}, and another is ${R.kn[0]}. ${Q("Is there a whole number that makes them a Pythagorean triad?")}`;
      case "bd": return `Put a border of small squares round a square. ${Q(`Can the border make a square of its own? Try one with ${R.b} small squares.`)}`;
      case "od": return `3, 4, 5 and 5, 12, 13 and 8, 15, 17 are Pythagorean triads. ${Q("Could a triad have three odd numbers?")}`;
      case "bg": return `${roots3(R.N)} is a Pythagorean triad. Make every side ${twc(q.x)} as long. ${Q("Is it still a triad?")}`;
      case "fm": return `${roots3(q.n)}. ${Q("Is it a triad? Find out without squaring the big numbers.")}`;
      case "qk": return R.m === 2 ? `The two sides next to a right angle are ${cmL(R.N[0])} and ${cmL(R.N[1])}. ${Q("How long is the hypotenuse? Find it without squaring.")}` : `The hypotenuse of a right‑angled triangle is ${cmL(R.N[2])}, and another side is ${cmL(R.N[1 - R.m])}. ${Q("How long is the third side? Find it without squaring.")}`;
      case "ad": return `${roots3(q.n)} is a Pythagorean triad. Add ${q.p} to every number: ${roots3(R.N)}. ${Q("Is it still a triad?")}`;
      case "nm": return `${roots3(R.N)} ${nearM(R.T) ? "is a near miss" : "isn’t a triad"}. Make every side ${twc(q.x)} as long: ${roots3(R.M)}. ${Q("Is that a bigger miss?")}`;
      case "wy": return `${R.th ? `A right‑angled triangle. Two of its sides are known.` : "A triangle. All three of its sides are known."} ${Q("Pythagoras’ theorem, or its converse?")}`;
      case "cx": return `${R.C.s(R.n.map(v => unL(v, R.u)))} ${Q(R.C.a)}`;
      case "ar": return `A triangle has sides of ${listH(q.n.map(v => cmL(v)))}. ${Q("What is its area?")}`;
      case "qd": return `In the figure ABCD, angle B is a right angle. AB = ${cmL(q.s[0])}, BC = ${cmL(q.s[1])}, CD = ${cmL(q.s[2])} and AD = ${cmL(q.s[3])}. ${Q("Is angle ACD a right angle?")}`;
      case "wr": return `${WHO[q.w % 6]} tested a triangle with sides of ${listH(wrongC(q, R).o.map(v => cmL(v)))}. ${Q("What went wrong?")}`;
      case "rv": return `The theorem says: with a right angle, the squares fit. ${Q("Why does it work backwards as well?")}`;
      case "bk": return `Some true sentences are still true when you turn them round, and some aren’t. ${Q("Which ones are?")}`;
    } return ""; };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lev === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("levSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });
  const PAGES = `<a class="prn" href="pages.html" target="_blank" rel="noopener">Pages to print</a>`;
  const CT = { tr:["Three sides", `Guess by eye first. Then test it with areas. ${PAGES}`], ln:["In words", "Sketch the triangle, and mark the longest side."], me:["A measured side", "A ruler is never exact."], op:["Two sides are fixed", "The third side opens and closes the corner."],
    cd:["Square number cards", `Each card is the area of a square. ${PAGES}`], ck:["Is it a triad?", "Three whole numbers, in any order."], wn:["Right‑angled, or a triad?", "They aren’t quite the same thing."], mi:["One number is missing", "Is it the biggest, or not?"], bd:["A border of squares", "Try it on grid paper as well."], od:["Odd and even", "Try some on paper first."],
    bg:["Make it bigger", "What happens to the sides? And to the squares?"], fm:["Which one is it made from?", "Look for a number that goes into all three."], qk:["A quick way", "Do you know a triad like that?"], ad:["Add, or multiply?", "Guess first."], nm:["Not quite", "How far out is it?"],
    wy:["What do you know?", "And what do you want to know?"], cx:["From life", "Is the corner known, or wanted?"], ar:["The area of a triangle", "What do you need first?"], qd:["Two triangles", "They share a side."], wr:["Someone’s working", "Read it line by line."], rv:["Why does it work backwards?", "A sentence can be true one way round only."], bk:["Turn it round", "One example is enough to say no."] };
  function cardParts(){ const q = S.q, z = CT[q.k], c = cardSt(); return { t:z[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, S.R)}</div>`, fig:c.m === "no" ? "" : cardFig(440, 226, 10.5), note:`${z[1]}<br>${lvlH()}` }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const MAPN = 24, MGOT = [];   /* the triads this class has found on the map stay there */
  const l2got = L => { if(perf(sq2(L.x) + sq2(L.y)) && !MGOT.some(p => p[0] === L.x && p[1] === L.y)) MGOT.push([L.x, L.y]); };
  /* questions to sort: t the theorem, c its converse, b both */
  const SORT = [
    ...CXT.map(C => ({ h:`${C.s(C.n.map(v => unL(v, C.u)))} ${C.a}`, a:C.t === "th" ? "t" : "c", y:C.t === "th" ? `The corner is known: ${C.y}. A side is wanted.` : "Three lengths are known. The corner is wanted." })),
    { h:"A square has sides of 5 cm. How long is its diagonal?", a:"t", y:"A square has right angles, and a side is wanted." },
    { h:"Is a triangle with sides of 7 cm, 24 cm and 25 cm right‑angled?", a:"c", y:"Three sides are known. The corner is wanted." },
    { h:"The hypotenuse of a triangle is 10 cm, and another side is 6 cm. How long is the third side?", a:"t", y:"Only a right‑angled triangle has a hypotenuse, so the right angle is known." },
    { h:"In triangle KLM, KL² + LM² = KM². What can you say about angle L?", a:"c", y:"It goes from the squares to the corner." },
    { h:"A triangle has sides of 9 cm, 12 cm and 15 cm. What is its area?", a:"c", y:"The area needs a right angle first, and only the sides are known." },
    { h:"ABCD has a right angle at B, with AB = 3 cm and BC = 4 cm. CD = 12 cm and AD = 13 cm. Is angle ACD a right angle?", a:"b", y:"The theorem gives the square on AC. Then the converse tests angle ACD." },
    { h:"PQRS has a right angle at Q, with PQ = 2 cm and QR = 3 cm. RS = 6 cm and PS = 7 cm. Is angle PRS a right angle?", a:"b", y:"The theorem gives the square on PR. Then the converse tests angle PRS." }
  ];
  const newSt = last => { let i = rnd(0, SORT.length - 1); while(i === last) i = rnd(0, SORT.length - 1); return { i, done:null }; };
  function firstLive(){
    const q = S.q, R = S.R; if(q.tab === 1){ const s = q.k === "tr" ? R.s.map(n9) : [5, 6, 8], ok = s.every(v => isInt(2 * v)) && s[2] <= 12 && s[2] <= s[0] + s[1] - .5; return ok ? { a:s[0], b:s[1], c:s[2], cmp:0, ang:0, ch:null } : { a:5, b:6, c:8, cmp:0, ang:0, ch:null }; }
    if(q.tab === 2) return { x:9, y:7, ray:0, ch:null }; if(q.tab === 3) return { n:[3, 4, 5], k:1, ch:null }; return Object.assign({ n:0, t:0, ch:null }, newSt(-1));
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const l1T = L => { const A = [sq2(L.a), sq2(L.b), sq2(L.c)], S1 = n9(A[0] + A[1]), d = n9(S1 - A[2]), g = d === 0 ? 90 : Math.acos(clamp(d / (2 * L.a * L.b), -1, 1)) / RADN; return { A, S:S1, d, g, v:d === 0 ? "r" : d > 0 ? "n" : "w", T:{ a:L.a, b:L.b, g, r:0 } }; };
  let L1W = { k:"" }; const l1W = L => { const k = `${L.a}|${L.b}`; if(L1W.k !== k){ const m = Math.max(L.a, L.b), c1 = n9(L.a + L.b - .5), T = []; for(let i = 0; i <= 10; i++) T.push(l1T({ a:L.a, b:L.b, c:lerp(m, c1, i / 10) }).T); L1W = { k, W:winT(T) }; } return L1W.W; };
  function liveSt(L){
    const t = S.set.tab;
    if(t === 1){ const z = l1T(L); return sdT(z.T, l1W(L), { al:ara(z.A), sl:[cmL(L.a), cmL(L.b), cmL(L.c)], on1:L.cmp ? 1 : 0, an:L.ang ? z.v === "r" ? "90°" : ang1(z.g) : null, ra:L.ang ? 1 : 0, hd:"b" }); }
    if(t === 2){ const M = sq2(L.x) + sq2(L.y), ok = perf(M); return { m:"tg", N:MAPN, x:L.x, y:L.y, got:MGOT.slice(), ray:L.ray, hd:true, lc:rN(M), ok }; }
    if(t === 3){ const z = tri3(S3(L.n.map(v => v * L.k))), T0 = tri3(S3(L.n.map(v => v * 3))); return sdT(z.T, winT([T0.T]), { al:ara(z.A), sl:L.k >= 1.5 ? z.s.map(v => cmL(n9(v))) : null, ra:1, mk:isInt(L.k) && L.k > 1 ? L.k : null, hd:"b" }); }
    const Z = SORT[L.i], a = Z.a, d = L.done != null; return PQT({ up:["the theorem", d && a !== "c" ? 2 : 1, null], dn:["its converse", d && a !== "t" ? 2 : 1, null] });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `Three sides, and one corner to test. ${Q("Narrower, wider, or a right angle? Decide first.")}` : t === 2 ? `The dot is ${L.x} across and ${L.y} up. ${Q("Is it a whole number from the corner?")}` : t === 3 ? `${roots3(L.n)}, made bigger or smaller. ${Q("What happens to the squares?")}` : SORT[L.i].h.replace(/([^.?]*\?)$/, (m, z) => ` ${Q(z.trim())}`); }
  const seg2 = (act, opts, cur) => `<div class="sgB">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const tgl = (act, on, w, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}">${w}</button>`;
  const BASE = [[3, 4, 5], [5, 12, 13], [4, 7, 8]];
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const z = l1T(L), mx = Math.max(L.a, L.b), am = cmA(Math.abs(z.d)); h = `${stepr("la", BL("Blue"), cmL(L.a), L.a <= 2, L.a >= 10)}${stepr("lb", OR("Orange"), cmL(L.b), L.b <= 2, L.b >= 10)}${stepr("lc", PL("Purple"), cmL(L.c), L.c <= mx, L.c >= n9(L.a + L.b - .5))}<div class="sgB">${tgl("cmp", L.cmp, "Compare the squares")}${tgl("ang", L.ang, "Measure the corner")}</div>${L.cmp || L.ang ? vsay(`${L.cmp ? `${nS(z.A[0])} + ${nS(z.A[1])} = ${nS(z.S)}. The biggest is ${nS(z.A[2])}: ${z.v === "r" ? "just right" : `${FIT[z.v]}, by ${am}`}.` : ""}${L.ang ? ` The corner is ${z.v === "r" ? "90°" : ang1(z.g)}.` : ""}`.trim(), z.v === "r" ? "good" : "ask") : TIP("Drag the orange end to open the corner a little at a time.")}`; }
    else if(t === 2){ const M = sq2(L.x) + sq2(L.y), ok = perf(M), r = Math.sqrt(M), f = Math.floor(r); h = `${stepr("mx", BL("Across"), L.x, L.x <= 1, L.x >= MAPN)}${stepr("my", OR("Up"), L.y, L.y <= 1, L.y >= MAPN)}${vsay(ok ? `${H(`${L.x * L.x} + ${L.y * L.y} = ${M}`)}, and that is ${r}². A triad: ${roots3([L.x, L.y, r].sort((x, y) => x - y))}.` : `${H(`${L.x * L.x} + ${L.y * L.y} = ${M}`)}. That is between ${f}² = ${f * f} and ${f + 1}² = ${(f + 1) * (f + 1)}.`, ok ? "good" : "ask")}<div class="sgB">${tgl("ray", L.ray, "Line through the dot")}</div>${MGOT.length ? `<div class="bTip">Found so far: ${MGOT.length}</div><div class="got">${MGOT.slice(-6).map(p => `<span>${roots3([...p, Math.round(Math.hypot(p[0], p[1]))].sort((x, y) => x - y))}</span>`).join("")}</div>` : TIP("Every triad you find leaves a green dot.")}`; }
    else if(t === 3){ const A = S3(L.n), k2 = n9(L.k * L.k), d = A[0] + A[1] - A[2]; h = `${seg2("bs", BASE.map((n, i) => [i, roots3(n)]), BASE.findIndex(n => J2(n, L.n)))}${stepr("kk", "Every side ×", nS(L.k), L.k <= .5, L.k >= 3)}${cmpT([["", ""], [BL("Blue"), ""], [OR("Orange"), ""], [PL("Purple"), ""]], [["Side", ...L.n.map(v => nS(v * L.k))], ["Area", ...A.map(v => nS(n9(v * k2)))]])}${vsay(L.k === 1 ? d ? `A near miss: ${cmA(d)} left over. The corner is ${ang1(tri3(A).g)}.` : `The two smaller squares fill the biggest one.` : d ? `Every area is ${nS(k2)} times as big. Left over: ${cmA(n9(d * k2))}. The corner is still ${ang1(tri3(A).g)}.` : `Every area is ${nS(k2)} times as big, so they still fit.${L.k !== 1 && isInt(L.n[0] * L.k) && isInt(L.n[1] * L.k) && isInt(L.n[2] * L.k) ? ` ${roots3(L.n.map(v => v * L.k))} is a triad.` : ""}`, d ? "ask" : "good")}`; }
    else { const Z = SORT[L.i], d = L.done; h = `${d == null ? `<div class="ovBtns bBtn">${chip("gt", 1, "The theorem")}${chip("gc", 1, "Its converse")}${chip("gb", 1, "Both")}</div>${TIP("Theorem: arms out, like a right angle. Converse: arms crossed. Both: stand up.")}` : `${vsay(`${d ? "Yes" : "No"}: ${{ t:"the theorem", c:"the converse", b:"both" }[Z.a]}. ${Z.y}`, d ? "good" : "ask")}<div class="ovBtns bBtn">${chip("gx", 1, "Another one", " go")}</div>`}<div class="bTip">Right so far: ${L.n} of ${L.t}</div>`; return h; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  const CH = {
    1:[() => { const [a, b] = pick([[6, 8], [4.5, 6], [6, 2.5], [8, 6], [2.5, 6]]); return { h:`Make a <b>right angle</b> with shorter sides of ${cmL(a)} and ${cmL(b)}.`, chk:L => L.a === a && L.b === b && l1T(L).d === 0 }; }, () => ({ h:"Use three <b>whole numbers</b>. Miss a right angle by exactly <b>1 cm²</b>.", chk:L => [L.a, L.b, L.c].every(isInt) && Math.abs(l1T(L).d) === 1 }), () => ({ h:"Make a corner between <b>85° and 90°</b> that isn’t a right angle.", chk:L => { const g = l1T(L).g; return g > 85 && g < 90; } }), () => ({ h:"Make the two smaller squares <b>too small, by more than 20 cm²</b>.", chk:L => l1T(L).d < -20 }), () => ({ h:"Make a corner <b>between 90° and 92°</b>, but not 90°.", chk:L => { const g = l1T(L).g; return g > 90 && g < 92; } })],
    2:[() => ({ h:"Find a triad with a <b>15</b> in it.", chk:L => { const M = Math.hypot(L.x, L.y); return isInt(n9(M)) && [L.x, L.y, n9(M)].includes(15); } }), () => ({ h:"Find a triad that isn’t made from <b>3, 4, 5</b>.", chk:L => { const M = n9(Math.hypot(L.x, L.y)); return isInt(M) && !J2([Math.min(L.x, L.y) * 4, Math.max(L.x, L.y) * 3], [Math.max(L.x, L.y) * 3, Math.max(L.x, L.y) * 3]); } }), () => ({ h:"Find <b>three green dots on one straight line</b> through the corner.", chk:() => MGOT.some(p => MGOT.filter(r => r[0] * p[1] === r[1] * p[0]).length >= 3) }), () => ({ h:"Find a place that is <b>exactly 25</b> from the corner, and isn’t 15 and 20.", chk:L => sq2(L.x) + sq2(L.y) === 625 && Math.min(L.x, L.y) !== 15 }), () => ({ h:"Miss by <b>1</b>: find a place where the two squares make one more than a square number.", chk:L => perf(sq2(L.x) + sq2(L.y) - 1) && L.x > 1 && L.y > 1 })],
    3:[() => ({ h:"Make the purple square exactly <b>100 cm²</b>.", chk:L => n9(sq2(L.n[2] * L.k)) === 100 }), () => ({ h:"Make every area <b>9 times</b> as big.", chk:L => L.k === 3 }), () => ({ h:"Use 4, 7, 8. Have exactly <b>9 cm²</b> left over.", chk:L => L.n[0] === 4 && L.k === 3 }), () => ({ h:"Make a right‑angled triangle whose sides are <b>not</b> all whole numbers.", chk:L => L.n[0] !== 4 && !L.n.every(v => isInt(v * L.k)) }), () => ({ h:"Make a blue side of <b>12.5 cm</b>.", chk:L => L.n[0] * L.k === 12.5 })]
  };
  function newChal(L){ const P = CH[S.set.tab]; if(!P) return null; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  /* ---------------- buttons ---------------- */
  function glide(A, B, ms){ moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } }
  function onAct(act, v){
    if(act === "keys"){ playOn(String(v).split(",")); return; }
    if(act === "shw"){ S.shw = qKey; moved(); draw(); return; }
    const h = hnd(), R = S.R; if(!h) return; const f = h.f; S.lm = null;
    if(!h.live){
      const A = still(preS(S.step));
      if(act === "cdx"){ const n = +v; f.p = f.p.includes(n) ? f.p.filter(z => z !== n) : f.p.length >= 2 ? [n] : [...f.p, n]; f.msg = ""; if(f.p.length === 2){ const S1 = f.p[0] + f.p[1]; if(perf(S1)){ f.p.sort((x, y) => x - y); moved(); vote("done"); return; } f.msg = `${H(`${f.p[0]} + ${f.p[1]} = ${S1}`)}, and that is between ${btw(S1)}. Not a square number.`; } glide(A, still(preS(S.step)), 600); draw(); return; }
      if(act === "bky" || act === "bkn"){ const c = R.L[f.i], say = act === "bky"; if(say === c.b){ f.i++; f.msg = ""; if(f.i >= R.L.length){ moved(); vote("done"); return; } } else f.msg = c.b ? `Try to find one where it goes wrong. ${c.y[0].toUpperCase() + c.y.slice(1)}` : `Not this one: ${c.y}`; glide(A, still(preS(S.step)), 500); draw(); return; }
      return;
    }
    const L = f, A = still(liveSt(L)); let ms = 480;
    if(act === "chal") L.ch = newChal(L);
    else if(act === "la" || act === "lb"){ const k = act[1]; L[k] = clamp(n9(L[k] + .5 * +v), 2, 10); L.c = clamp(L.c, Math.max(L.a, L.b), n9(L.a + L.b - .5)); } else if(act === "lc") L.c = clamp(n9((+v > 0 ? Math.floor(L.c * 2 + 1e-9) + 1 : Math.ceil(L.c * 2 - 1e-9) - 1) / 2), Math.max(L.a, L.b), n9(L.a + L.b - .5));
    else if(act === "cmp" || act === "ang") L[act] = L[act] ? 0 : 1;
    else if(act === "mx" || act === "my"){ const k = act[1]; L[k] = clamp(L[k] + +v, 1, MAPN); l2got(L); ms = 260; stSig = ""; } else if(act === "ray") L.ray = L.ray ? 0 : 1;
    else if(act === "bs"){ L.n = BASE[+v]; } else if(act === "kk") L.k = clamp(n9(L.k + .5 * +v), .5, 3);
    else if(act === "gt" || act === "gc" || act === "gb"){ if(L.done != null) return; L.done = act[1] === SORT[L.i].a; L.t++; if(L.done) L.n++; } else if(act === "gx"){ Object.assign(L, newSt(L.i)); stSig = ""; }
    glide(A, still(liveSt(L)), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = still(f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt0){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt0 / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt0); };
  function onDraw(){ showStory(); const s = ST[S.step], tl = !!(s && isS(S.step, "live") && S.set.tab !== 4); if($("app").classList.contains("tallB") !== tl) $("app").classList.toggle("tallB", tl); }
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
      get BASE(){ return BASE; },
      get BG(){ return BG; },
      get BKS(){ return BKS; },
      get BL(){ return BL; },
      get CC(){ return CC; },
      get CDS(){ return CDS; },
      get CH(){ return CH; },
      get CLOSE(){ return CLOSE; },
      get CN(){ return CN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get CW3(){ return CW3; },
      get CXO(){ return CXO; },
      get CXT(){ return CXT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FIT(){ return FIT; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GEN(){ return GEN; },
      get GR(){ return GR; },
      get H0(){ return H0; },
      get HATP(){ return HATP; },
      get HC(){ return HC; },
      get HELD(){ return HELD; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get J2(){ return J2; },
      get KC(){ return KC; },
      get KS(){ return KS; },
      get L1W(){ return L1W; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LNC(){ return LNC; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get M1(){ return M1; },
      get MAPN(){ return MAPN; },
      get MC(){ return MC; },
      get MGOT(){ return MGOT; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MSG(){ return MSG; },
      get NB(){ return NB; },
      get NC(){ return NC; },
      get NEXT(){ return NEXT; },
      get NOMEM(){ return NOMEM; },
      get NR(){ return NR; },
      get NTR(){ return NTR; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OR(){ return OR; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PAGES(){ return PAGES; },
      get PCN(){ return PCN; },
      get PCv(){ return PCv; },
      get PICK(){ return PICK; },
      get PL(){ return PL; },
      get PN(){ return PN; },
      get PQT(){ return PQT; },
      get PT(){ return PT; },
      get PTh(){ return PTh; },
      get PU(){ return PU; },
      get Q(){ return Q; },
      get QDS(){ return QDS; },
      get RAD(){ return RAD; },
      get RADN(){ return RADN; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RT(){ return RT; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S3(){ return S3; },
      get SDC(){ return SDC; },
      get SDN(){ return SDN; },
      get SEEN(){ return SEEN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SM(){ return SM; },
      get SORT(){ return SORT; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TGC(){ return TGC; },
      get THM(){ return THM; },
      get TIP(){ return TIP; },
      get TRC(){ return TRC; },
      get TRD(){ return TRD; },
      get TRF(){ return TRF; },
      get TURN(){ return TURN; },
      get TW(){ return TW; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get VTX(){ return VTX; },
      get VW(){ return VW; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get about(){ return about; },
      get absR(){ return absR; },
      get addCp(){ return addCp; },
      get addSo(){ return addSo; },
      get allIn(){ return allIn; },
      get an(){ return an; },
      get ang1(){ return ang1; },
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
      get askWay(){ return askWay; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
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
      get btw(){ return btw; },
      get buildSteps(){ return buildSteps; },
      get bxP(){ return bxP; },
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
      get cellOn(){ return cellOn; },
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
      get cutT(){ return cutT; },
      get cvS(){ return cvS; },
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
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get fgS(){ return fgS; },
      get fgX(){ return fgX; },
      get figC(){ return figC; },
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
      get gcd3(){ return gcd3; },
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
      get hasQ(){ return hasQ; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hgW(){ return hgW; },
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
      get l1T(){ return l1T; },
      get l2got(){ return l2got; },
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
      get lsS(){ return lsS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get lz(){ return lz; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midP(){ return midP; },
      get miniC(){ return miniC; },
      get missFx(){ return missFx; },
      get missMv(){ return missMv; },
      get mixAdd(){ return mixAdd; },
      get mixB(){ return mixB; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixL(){ return mixL; },
      get mixT(){ return mixT; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mjS(){ return mjS; },
      get mkS(){ return mkS; },
      get money(){ return money; },
      get moved(){ return moved; },
      get mqS(){ return mqS; },
      get mxH(){ return mxH; },
      get mz(){ return mz; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get near(){ return near; },
      get nearM(){ return nearM; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newSt(){ return newSt; },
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
      get opM(){ return opM; },
      get opS(){ return opS; },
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
      get pq(){ return pq; },
      get pqS(){ return pqS; },
      get prS(){ return prS; },
      get preS(){ return preS; },
      get ptsT(){ return ptsT; },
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
      get rlF(){ return rlF; },
      get rlS(){ return rlS; },
      get rlX(){ return rlX; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roots3(){ return roots3; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sL(){ return sL; },
      get sameF(){ return sameF; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sdF(){ return sdF; },
      get sdS(){ return sdS; },
      get sdT(){ return sdT; },
      get sdX(){ return sdX; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get showStory(){ return showStory; },
      get shown(){ return shown; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get side2(){ return side2; },
      get signed(){ return signed; },
      get slA(){ return slA; },
      get sn_(){ return sn_; },
      get splitB(){ return splitB; },
      get sq2(){ return sq2; },
      get sqA(){ return sqA; },
      get sqB(){ return sqB; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqN(){ return sqN; },
      get sqOut(){ return sqOut; },
      get sqP(){ return sqP; },
      get sqS(){ return sqS; },
      get sqsT(){ return sqsT; },
      get stAd(){ return stAd; },
      get stAr(){ return stAr; },
      get stB(){ return stB; },
      get stBd(){ return stBd; },
      get stBg(){ return stBg; },
      get stBk(){ return stBk; },
      get stCd(){ return stCd; },
      get stCk(){ return stCk; },
      get stCx(){ return stCx; },
      get stFm(){ return stFm; },
      get stG(){ return stG; },
      get stLn(){ return stLn; },
      get stMe(){ return stMe; },
      get stMi(){ return stMi; },
      get stNm(){ return stNm; },
      get stOd(){ return stOd; },
      get stOp(){ return stOp; },
      get stQd(){ return stQd; },
      get stQk(){ return stQk; },
      get stR(){ return stR; },
      get stRv(){ return stRv; },
      get stS(){ return stS; },
      get stSig(){ return stSig; },
      get stTr(){ return stTr; },
      get stWn(){ return stWn; },
      get stWr(){ return stWr; },
      get stWy(){ return stWy; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get still(){ return still; },
      get stopLive(){ return stopLive; },
      get sumEq(){ return sumEq; },
      get sumN(){ return sumN; },
      get sumS(){ return sumS; },
      get swapW(){ return swapW; },
      get tabX(){ return tabX; },
      get tgG(){ return tgG; },
      get tgS(){ return tgS; },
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
      get tri3(){ return tri3; },
      get triO(){ return triO; },
      get tsp(){ return tsp; },
      get ttS(){ return ttS; },
      get tu(){ return tu; },
      get twS(){ return twS; },
      get twc(){ return twc; },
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
      get ways(){ return ways; },
      get whenCalc(){ return whenCalc; },
      get whereH(){ return whereH; },
      get wholeS(){ return wholeS; },
      get whyW(){ return whyW; },
      get winT(){ return winT; },
      get wkS(){ return wkS; },
      get wrapU(){ return wrapU; },
      get wrongC(){ return wrongC; },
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
   RIGHT-ANGLED? Test a corner with three squares. The two smaller ones
   together are too small, too big, or just right. When they are just
   right, the corner between them is a right angle.
   ===================================================================== */
const S3Q = L => L.map(v => sq2(v)), RAK = { w:[[4, 5, 8], [5, 6, 9], [4, 6, 9], [3, 6, 8], [5, 7, 10], [3, 5, 7]], n:[[5, 6, 7], [6, 7, 8], [5, 7, 8], [7, 8, 9], [6, 6, 7], [4, 5, 6]], r:[[6, 8, 10], [5, 12, 13], [3, 4, 5], [9, 12, 15], [8, 15, 17]] }, NEAR = [[4, 7, 8, "n"], [8, 9, 12, "n"], [4, 8, 9, "w"], [7, 11, 13, "n"], [6, 7, 9, "n"], [5, 7, 9, "w"], [6, 9, 11, "w"], [7, 9, 11, "n"], [8, 12, 14, "n"]];
const KNDW = { r:"a right angle", w:"wider than a right angle", n:"narrower than a right angle" }, KNDF = { r:"just right", w:"too small", n:"too big" }, kdOf = L => { const d = r6(sq2(L[0]) + sq2(L[1]) - sq2(L[2])); return Math.abs(d) < 1e-9 ? "r" : d < 0 ? "w" : "n"; }, cms = (L, u) => { const T = L.map(v => Lc(v, u)); return `${T[0]}, ${T[1]} and ${T[2]}`; };
const trQ = (level, L, t, o) => crQ(MQT({ tab:1, k:"tr", l:level === "sweet" ? "sweet" : "mild", z:shuffle(S3Q(L)) }, t), Object.assign({ start:"lo", stop:"lo", help:["lo"], land:"so", only:["lo", "sq", "cp", "so"], pic:"" }, o)), CTN = [25, -30, 115, 150, 205, -65, 40], ctn = () => ({ r:pick(CTN), fl:half() });
const tstW = (L, u) => { const [a, b, c] = L, k = kdOf(L); return `${nP(sq2(a))} + ${nP(sq2(b))} = ${nP(r6(sq2(a) + sq2(b)))}, and the biggest square is ${nP(sq2(c))} ${u || "cm"}². The two smaller ones are <b>${KNDF[k]}</b>`; };
const sumF = (L, u) => Fn(r6(sq2(L[0]) + sq2(L[1])), { unit:`${u || "cm"}²`, w:"sm" }, [[r6(L[0] + L[1]), "Those are the sides. Square each one first, and then join them."], [r6(2 * L[0] + 2 * L[1]), "A square’s area is its side times itself, not times 2."], [r6(sq2(L[0]) + sq2(L[2])), "The biggest square goes on its own. Join the other two."], [r6(sq2(L[1]) + sq2(L[2])), "The biggest square goes on its own. Join the other two."], [r6((L[0] + L[1]) ** 2), "Square each one first, and then join them."]]), bigF = (L, u) => Fn(sq2(L[2]), { unit:`${u || "cm"}²`, w:"sm" }, [[r6(2 * L[2]), `${nP(L[2])} × ${nP(L[2])}, not ${nP(L[2])} × 2.`]]);
const kindR = (L, lab) => { const k = kdOf(L), S = nP(r6(sq2(L[0]) + sq2(L[1]))), B = nP(sq2(L[2])), m = `Compare ${S} with ${B}. ${k === "r" ? "They match exactly." : k === "w" ? "The two smaller squares are too small, so the third side is longer than a right angle needs." : "The two smaller squares are too big, so the third side is shorter than a right angle needs."}`; return rowOrd(lab || "So that corner is", ["w", "r", "n"].map(z => [KNDW[z], m]), ["w", "r", "n"].indexOf(k)); };
/* ---------- which side goes on its own? ---------- */
function raLong(level){
  const L = pick(RAK.r.concat(RAK.n.slice(0, 3), [[7, 24, 25], [20, 21, 29]])), z = shuffle(L), sq = half();
  return CH(crQ({ tab:1, k:"tr", l:"mild", z:S3Q(z), r:0, fl:false }, { cat:"py-clong", key:"lg" + L[2] + sq, q:sq ? `You are testing a triangle with sides of ${cms(z)}. Which square goes on its own?` : `A triangle has sides of ${cms(z)}. If one corner is a right angle, which side does it face?`, row:true, start:"card", stop:"card", land:"lo", only:["lo", "sq"], pic:"", why:() => `Only the longest side can face a right angle, because its square is made of both of the others. So it is <b>${sq ? `the square on the ${L[2]} cm side` : Lc(L[2])}</b>.` }), [L[2], L[1], L[0]].map((v, i) => i ? [sq ? `The one on the ${v} cm side` : Lc(v), `${v} cm isn’t the longest side. The biggest square goes on its own.`] : [sq ? `The one on the ${v} cm side` : Lc(v)]), 3);
}
/* ---------- too small, too big, just right ---------- */
function raKind(level){
  const L = pick(level === "sweet" ? RAK[pick(["w", "n", "r"])] : half() ? NEAR.map(z => z.slice(0, 3)) : RAK[pick(["w", "n", "r"])]), z = shuffle(L), t = level === "sweet" ? SWT : ctn();
  return FORMQ(trQ(level, L, t, { cat:"py-ckind", key:"kd" + L.join(""), q:`A triangle has sides of ${cms(z)}. What sort of corner is between the two shorter sides?`, why:() => `${tstW(L)}, so the corner is <b>${KNDW[kdOf(L)]}</b>.` }), [rowF("The two smaller squares together", sumF(L)), rowF("The biggest square", bigF(L)), kindR(L)]);
}
/* the areas are given */
function raArea(level){
  const L = pick(RAK[pick(["w", "n", "r", "r"])]), A = S3Q(L), k = kdOf(L), W = { r:["A right angle"], w:["Wider than a right angle"], n:["Narrower than a right angle"] }, y = `${A[0]} + ${A[1]} = ${A[0] + A[1]}, and the biggest is ${A[2]}.`;
  return CH(trQ("sweet", L, SWT, { cat:"py-ctest", key:"ar" + A[2] + A[0], q:`The squares on the sides of a triangle are ${A_(A[0])}, ${A_(A[1])} and ${A_(A[2])}. What is the corner between the two smaller ones?`, start:"card", stop:"card", land:"cp", why:() => `${y} The two smaller ones are ${KNDF[k]}, so the corner is <b>${KNDW[k]}</b>.` }), [W[k]].concat(["r", "w", "n"].filter(z => z !== k).map(z => [W[z][0], `${y} ${z === "r" ? "For a right angle they have to match exactly." : k === "r" ? "They match exactly." : "Think of the corner opening. Does the biggest square grow, or shrink?"}`])), 3);
}
/* ---------- the whole test, with yes or no ---------- */
const DEC3 = [[1.5, 2, 2.5], [2.5, 6, 6.5], [1.6, 3, 3.4], [2, 4.8, 5.2], [1.5, 3.6, 3.9], [2.4, 3.2, 4], [1.4, 4.8, 5]], DECN = [[1.5, 2.5, 3], [2.4, 3.5, 4.2], [3.1, 4.2, 5.2], [2.2, 3.8, 4.4], [1.8, 2.6, 3.2], [4.5, 5.5, 7.1]];
function raTest(level){
  if(level === "spicy"){
    const [A, ok] = pick([[[7, 9, 16], 1], [[5, 11, 16], 1], [[13, 36, 49], 1], [[8, 17, 25], 1], [[6, 10, 15], 0], [[5, 20, 25], 1], [[7, 18, 26], 0], [[3, 8, 11], 1], [[12, 13, 24], 0], [[10, 25, 36], 0]]), z = shuffle(A), S = A[0] + A[1]; return FORMQ({ cat:"py-ctest", key:"su" + A.join(""), q:`A triangle has sides of ${rC(z[0])}, ${rC(z[1])} and ${rC(z[2])}. Does it have a right angle?`, pic:"", calc:true, why:() => `A root sign asks for the side of a square, so the three squares are ${A.join(", ")} cm². ${A[0]} + ${A[1]} = ${S}${ok ? ", exactly the biggest one, so <b>there is a right angle</b>" : `, not ${A[2]}, so <b>there is no right angle</b>`}.` }, [rowF("The two smaller squares together", Fn(S, { unit:"cm²", w:"sm" }, [[r6(A[0] + A[2]), "The biggest square goes on its own."], [r6(A[1] + A[2]), "The biggest square goes on its own."], [A[0] * A[0] + A[1] * A[1], "The square on a side of √n cm is n cm²."]])), rowF("The biggest square", Fn(A[2], { unit:"cm²", w:"sm" }, [])), rowYN("So is there a right angle?", ok, ok ? `${S} and ${A[2]} match exactly.` : `${S} and ${A[2]} are close, but they don’t match.`)]);
  }
  const L = level === "mild" ? pick(half() ? [[7, 24, 25], [8, 15, 17], [12, 16, 20], [20, 21, 29]].slice(0, 3) : NEAR.map(z => z.slice(0, 3))) : pick(half() ? DEC3 : DECN), k = kdOf(L), z = shuffle(L), ok = k === "r";
  return FORMQ(trQ("mild", L, ctn(), { cat:"py-ctest", key:"ts" + L.join(""), calc:level === "medium", q:`A triangle has sides of ${cms(z)}. Does it have a right angle?`, start:"lo", stop:"lo", why:() => `${tstW(L)}, so ${ok ? "<b>there is a right angle</b>, facing the longest side" : "<b>there is no right angle</b>"}.` }), [rowF("The two smaller squares together", sumF(L)), rowF("The biggest square", bigF(L)), rowYN("So is there a right angle?", ok, `${nP(r6(sq2(L[0]) + sq2(L[1])))} and ${nP(sq2(L[2]))} ${ok ? "match exactly." : "don’t match. Close isn’t enough."}`)]);
}
/* ---------- make it right ---------- */
function raFix(level){
  const L = pick(RAK.w.concat(NEAR.map(z => z.slice(0, 3)))), M = L[0] * L[0] + L[1] * L[1]; if(isRt(M)) return null;
  return rootQ(trQ("mild", L, ctn(), { cat:"py-ckind", key:"fx" + M + L[2], q:`A triangle has sides of ${cms(L)}, and no right angle. Keep the two shorter sides. How long does the longest side have to be to make a right angle, exactly?`, start:"sq", stop:"sq", land:"fx", only:["lo", "sq", "cp", "fx"], calc:false, why:() => `For a right angle, the third square is as big as the other two together: ${L[0] * L[0]} + ${L[1] * L[1]} = ${M}. So the side has to be <b>${rC(M)}</b>, about ${d1(Math.sqrt(M))} cm.` }), M, [[L[2] * L[2], "That is its square now, and it doesn’t fit. What do the other two make?"], [L[0] + L[1], "Those are the sides. Under the root sign goes the area."]]);
}
/* ---------- two cards that join ---------- */
function crdPk(C){ const w = 84, g = 14, W = C.length * (w + g) - g + 16; return { W, H:w + 18, bg:"", C:C.map((v, i) => ({ x:8 + i * (w + g), y:8, w, h:w, r:9, al:`the card ${v}` })), top:i => txG(8 + i * (w + g) + w / 2, 8 + w / 2 + 9, String(C[i]), 27, "#0f172a", "middle") }; }
function raPair(level){
  const C = shuffle(pick(level === "sweet" ? [[9, 16, 36, 49], [36, 64, 16, 49], [9, 16, 25, 64], [25, 144, 36, 49], [16, 9, 81, 4], [64, 36, 25, 81]] : [[81, 144, 49, 25, 100], [64, 225, 100, 36, 121], [144, 256, 81, 49, 169], [49, 576, 100, 36, 121], [81, 1600, 64, 144, 49]])), P = []; C.forEach((v, i) => C.slice(i + 1).forEach(w => { if(isInt(Math.sqrt(v + w))) P.push([v, w]); })); if(!P.length) return null; const [p, q] = P[0].slice().sort((x, y) => x - y), S = p + q;
  return PKQ({ cat:"py-triad", key:"pr" + S, q:"Every card is a square number. Tap two that join to make <b>another</b> square number.", pic2:areasP([p, q]).replace("null", ""), why:() => P.map(z => { const [p, q] = z.slice().sort((x, y) => x - y), S = p + q; return `${p} + ${q} = ${S}, and ${S} = ${Math.sqrt(S)} × ${Math.sqrt(S)}. So a triangle with sides of ${Math.sqrt(p)}, ${Math.sqrt(q)} and ${Math.sqrt(S)} has a right angle: <b>${Math.sqrt(p)}, ${Math.sqrt(q)}, ${Math.sqrt(S)}</b> is a Pythagorean triad.`; }).join(`<br>Another pair works too. `) }, { G:crdPk(C), sol:[C.indexOf(p), C.indexOf(q)], what:["card", "cards"], how:"Tap two cards.", uniq:false, max:2, big:1.1, none:"Tap two cards first.", chk:on => { if(on.length !== 2) return { invalid:"Tap two cards." }; const s = C[on[0]] + C[on[1]]; return isInt(Math.sqrt(s)) ? true : `${C[on[0]]} + ${C[on[1]]} = ${s}, and that isn’t a square number: ${flr(s)} × ${flr(s)} = ${flr(s) ** 2}, and ${flr(s) + 1} × ${flr(s) + 1} = ${(flr(s) + 1) ** 2}.`; } });
}
/* ---------- is it a triad? ---------- */
function raTriad(level){
  const Y = shuffle(level === "sweet" ? [[3, 4, 5], [6, 8, 10], [5, 12, 13]] : [[8, 15, 17], [9, 12, 15], [7, 24, 25], [5, 12, 13], [20, 21, 29], [12, 16, 20]]).slice(0, 2), N = shuffle(level === "sweet" ? [[4, 5, 6], [2, 3, 4], [5, 6, 7], [3, 5, 6]] : [[7, 8, 10], [9, 10, 13], [6, 9, 11], [10, 11, 15], [8, 9, 12]]).slice(0, level === "medium" ? 1 : 2), D = level === "medium" ? [pick(DEC3)] : [];
  const L = shuffle(Y.map(v => [v, 1, `${v[0] ** 2} + ${v[1] ** 2} = ${v[2] ** 2}, and ${xx(v[2])}.`]).concat(N.map(v => [v, 0, `${v[0] ** 2} + ${v[1] ** 2} = ${v[0] ** 2 + v[1] ** 2}, but ${xx(v[2])}.`]), D.map(v => [v, 0, "It makes a right angle, but a triad is three <b>whole</b> numbers."])));
  return SORTQ({ cat:"py-triad", key:"tr", keep:true, q:"Three whole numbers are a Pythagorean triad when the two smaller squares join to make the biggest. Which of these are triads?", nudge:"Square all three. Do the two smaller ones make the biggest?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [NW(z[0].map(nP).join(", ")), z[1] ? "y" : "n"]), [["y", "A triad"], ["n", "Not a triad"]]);
}
/* ---------- finish the triad ---------- */
function raComp(level){
  const [n, m] = pick(level === "mild" ? [[[8, 15, 17], 2], [[5, 12, 13], 0], [[9, 12, 15], 2], [[12, 16, 20], 2], [[9, 12, 15], 1], [[6, 8, 10], 0]] : [[[20, 21, 29], 2], [[9, 40, 41], 2], [[12, 35, 37], 2], [[11, 60, 61], 0], [[9, 40, 41], 0], [[7, 24, 25], 0], [[28, 45, 53], 2], [[8, 15, 17], 0]]), kn = [0, 1, 2].filter(i => i !== m).map(i => n[i]), M = n[m], z = n.slice(); z[m] = 0;
  return NUMQ(crQ({ tab:2, k:"mi", l:"med", n:z }, { cat:"py-tcomp", key:"cm" + n[2] + m, q:m === 2 ? `The two smaller numbers of a Pythagorean triad are ${kn[0]} and ${kn[1]}. What is the biggest?` : `The biggest number of a Pythagorean triad is ${kn[1]}, and another one is ${kn[0]}. What is the third?`, start:"wh", stop:"wh", land:"tr", only:["wh", "ar", "tr"], pic:"", calc:level !== "mild", why:() => m === 2 ? `${kn[0] ** 2} + ${kn[1] ** 2} = ${M * M}, and ${xx(M)}. So the biggest is <b>${M}</b>.` : `${kn[1] ** 2} ${MINUS} ${kn[0] ** 2} = ${M * M}, and ${xx(M)}. So the third is <b>${M}</b>.` }), [Fn(M, { al:"The missing number" }, [[M * M, "That is its square. Which number has that square?"], [m === 2 ? kn[0] + kn[1] : kn[1] - kn[0], "Square them first. The squares fit, and not the numbers."], [m === 2 ? rd(Math.sqrt(Math.abs(kn[1] ** 2 - kn[0] ** 2)), 1) : rd(Math.hypot(kn[0], kn[1]), 1), m === 2 ? "The biggest square is made of the other two, so join them." : "The biggest number is known. Take one square from the other."]])], "@0@");
}
/* ---------- made bigger ---------- */
function raBig(level){
  if(level === "sweet"){ const n = pick([[3, 4, 5], [5, 12, 13]]), x = pick(n[0] === 3 ? [2, 3, 5, 10] : [2, 10]), N = n.map(v => v * x), sl = v => [[v + x, `Every side is ${x} times as long. Multiply, don’t add.`]]; return NUMQ(crQ({ tab:3, k:"bg", l:"sweet", n, x }, { cat:"py-big", key:"bg" + x + n[0], q:`${n.join(", ")} is a triad. Make every side ${x === 2 ? "twice" : `${x} times`} as long. Which triad do you get?`, start:"card", stop:"card", land:"ft", only:["sd", "ar", "ft"], pic:"", calc:false, why:() => `${n.map(v => `${x} × ${v} = ${v * x}`).join(", ")}. Every square is ${x * x} times as big, so they still fit: <b>${N.join(", ")}</b>.` }), n.map((v, i) => Fn(N[i], { al:["The first number", "The second number", "The third number"][i], w:"sm" }, sl(v))), "@0@ , @1@ , @2@"); }
  if(level === "mild"){ const n = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), f = pick(n[0] === 3 ? [4, 5, 6, 7, 8, 9, 11, 20] : [2, 3, 4, 5]), N = n.map(v => v * f); return FORMQ(crQ({ tab:3, k:"fm", l:"mild", n:N }, { cat:"py-big", key:"fm" + f + n[0], q:`Is ${N.join(", ")} a triad? Make it smaller first, so that the squares are easy.`, start:"card", stop:"card", land:"so", only:["cf", "sm", "ck", "so"], pic:"", why:() => `Divide all three by ${f}: ${n.join(", ")}. ${n[0] ** 2} + ${n[1] ** 2} = ${n[2] ** 2}, so that is a triad, and <b>${N.join(", ")} is one as well</b>.` }), [rowF("The biggest whole number that goes into all three", Fn(f, { w:"sm" }, [2, 3, 4, 5, 6, 10].filter(d => d < f && f % d === 0).map(d => [d, `${d} goes into all three, but is there a bigger number that does?`]))), rowPick("So it is made from", [[n.join(", ")], [n[0] === 3 ? "5, 12, 13" : "3, 4, 5", `Divide each one by ${f}.`], [n[0] === 8 ? "7, 24, 25" : "8, 15, 17", `Divide each one by ${f}.`]]), rowYN("Is it a triad?", true, "When every side is the same number of times as long, the squares still fit.")]); }
  const n = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), x = pick(n[0] === 3 ? [6, 7, 8, 9, 12, 20, .5, 1.5] : n[0] === 5 ? [3, 4, 5, 10, .5] : [2, 3, 10, .5]), m = rnd(0, 2), N = n.map(v => r6(v * x)), k = [0, 1, 2].filter(i => i !== m);
  return NUMQ(crQ({ tab:3, k:"qk", l:"med", n, x, miss:m }, { cat:"py-big", key:"qk" + x + n[0] + m, q:`${m === 2 ? `The shorter sides of a right-angled triangle are ${Lc(N[0])} and ${Lc(N[1])}. How long is the hypotenuse?` : `The hypotenuse of a right-angled triangle is ${Lc(N[2])}, and another side is ${Lc(N[1 - m])}. How long is the third side?`} Look for a triad first.`, start:"sp", stop:"sp", land:"sd", only:["sp", "tm", "sd"], pic:"", calc:true, why:() => `It is ${n.join(", ")} with every side ${nP(x)} times as long: ${nP(N[k[0]])} = ${nP(x)} × ${n[k[0]]}, and ${nP(N[k[1]])} = ${nP(x)} × ${n[k[1]]}. So the missing side is ${nP(x)} × ${n[m]} = <b>${Lc(N[m])}</b>.` }), [sideF(N[m], [[n[m], `That is the side of the ${n.join(", ")} triangle. This one is ${nP(x)} times as big.`], [r6(m === 2 ? N[0] + N[1] : N[2] - N[1 - m]), "Those are the sides. Which triad are they part of?"], [r6(N[m] * N[m]), "That is the area of its square."]])], "@0@");
}
/* ---------- the theorem, or its converse? ---------- */
const CVT = [["The two shorter sides of a right-angled triangle are known, and you want the third.", "t", "The right angle is known, and a side is wanted: the theorem."], ["All three sides are known, and you want to know if there is a right angle.", "c", "The sides are known, and the corner is wanted: the converse."], ["A ladder leans on a vertical wall. How far up does it reach?", "t", "The wall and the ground make a right angle, so use the theorem to find a side."], ["Three edges of a kite frame are measured. Is one corner a right angle?", "c", "The corner is wanted: the converse."], ["A screen is a rectangle. How far is it from corner to corner?", "t", "A rectangle has right angles, so use the theorem to find a side."], ["Two walls and the distance between their ends are measured. Do the walls meet at a right angle?", "c", "The corner is wanted: the converse."], ["Is a triangle with sides of 20 cm, 21 cm and 29 cm right-angled?", "c", "The corner is wanted: the converse."], ["How long is the slanted side of a right-angled ramp?", "t", "The right angle is known, and a side is wanted: the theorem."]];
function raConv(level){
  if(level === "mild") return CH(crQ({ tab:4, k:"wy", l:"sweet", t:"cv", n:[6, 8, 10], miss:2, r:0, fl:false }, { mq:null, cat:"py-conv", key:"cv1", q:`${CLAIM(nm1(), "The sides are 6 cm, 8 cm and 10 cm. 36 + 64 = 100, so there is a right angle.")}Which one is being used?`, pic:"", why:() => "The squares fit, <b>so</b> there is a right angle: that is the converse. The theorem goes the other way. There is a right angle, so the squares fit." }), [["The converse: the squares fit, so there is a right angle"], ["The theorem: there is a right angle, so the squares fit", "Was the right angle known at the start?"], ["Neither: it was measured", "Nothing was measured with a protractor."]], 3);
  const L = shuffle(shuffle(CVT.filter(z => z[1] === "t")).slice(0, 2).concat(shuffle(CVT.filter(z => z[1] === "c")).slice(0, 2)));
  return SORTQ({ cat:"py-conv", key:"cv4", keep:true, q:"Do you need Pythagoras’ theorem, or its converse?", nudge:"Is the right angle known already? Or is that the question?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["t", "The theorem"], ["c", "Its converse"]]);
}
/* true backwards? */
const BKT = [["If a shape is a square, it has four equal sides.", 0, "A rhombus has four equal sides as well."], ["If a triangle has three equal sides, it has three equal angles.", 1, "Three equal angles are 60° each, and then the sides are equal."], ["If a whole number is a multiple of 4, it is even.", 0, "6 is even, and it isn’t a multiple of 4."], ["If a triangle has two equal sides, it has two equal angles.", 1, "If two angles match, the sides that face them match."], ["If a shape is a rectangle, its diagonals are the same length.", 0, "An isosceles trapezium has equal diagonals too."], ["If a triangle has a right angle, the two smaller squares fill the biggest.", 1, "That is the converse of Pythagoras’ theorem, and it is always true."], ["If a whole number ends in 0, it is a multiple of 10.", 1, "Every multiple of 10 ends in 0."], ["If a triangle has three equal angles, it has a 60° angle.", 0, "A triangle with angles of 30°, 60° and 90° has one as well."]];
function raBack(level){ const L = shuffle(shuffle(BKT.filter(z => z[1])).slice(0, 2).concat(shuffle(BKT.filter(z => !z[1])).slice(0, 2))); return SORTQ({ cat:"py-conv", key:"bk", keep:true, q:"All of these are true. Turn each one round. Is it still always true?", nudge:"Swap the two parts, and then look for one example that breaks it.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1] ? "y" : "n"]), [["y", "Still true"], ["n", "Not always"]]); }
function raWhy(level){
  return CH(crQ({ tab:4, k:"rv", l:"spicy", n:[5, 12, 13] }, { cat:"py-conv", key:"wy", q:"A triangle has sides of 5 cm, 12 cm and 13 cm, and its squares fit. To prove that it has a right angle, make a second triangle: put a right angle between 5 cm and 12 cm. What does that show?", start:"tw", stop:"tw", land:"sm", only:["tw", "sd", "sm", "so"], pic:"", why:() => "The theorem says that the second triangle’s third side is 13 cm. So the two triangles have the same three sides, and they are the same triangle. The first one has a right angle too." }), [["Its third side is 13 cm as well, so the two triangles are the same"], ["Its third side is 17 cm, so the two triangles are different", "5 + 12 = 17 is the way round the corner."], ["Nothing: you can’t be sure without a protractor", "A protractor can’t tell 90° from 90.1°. Three sides make only one triangle."]], 3);
}
/* ---------- somebody's test: which line goes wrong? ---------- */
const TL = {
  big:([a, b, c]) => [[`${a}^2 + ${c}^2 = ${a * a} + ${c * c} = ${a * a + c * c}`, `The longest side is ${c} cm, so its square goes on its own.`], `${b}^2 = ${b * b}`, `${a * a + c * c} is not equal to ${b * b}`, "So there is no right angle"],
  dbl:([a, b, c]) => [[`${a}^2 + ${b}^2 = ${2 * a} + ${2 * b} = ${2 * a + 2 * b}`, `The sides were doubled. ${a} × ${a} = ${a * a}, and ${b} × ${b} = ${b * b}.`], `${c}^2 = ${2 * c}`, `${2 * a + 2 * b} is not equal to ${2 * c}`, "So there is no right angle"],
  two:([a, b, c]) => [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`, [`${c}^2 = ${2 * c}`, `${c} was doubled. ${c} × ${c} = ${c * c}.`], `${a * a + b * b} is not equal to ${2 * c}`, "So there is no right angle"],
  add:([a, b, c]) => [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`, `${c}^2 = ${c * c}`, `${a * a + b * b} is equal to ${c * c}`, ["So there is no right angle", "They match exactly, so there is a right angle."]],
  cls:([a, b, c]) => [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`, `${c}^2 = ${c * c}`, `${a * a + b * b} is close to ${c * c}`, ["So there is a right angle", "Close isn’t enough. They have to match exactly."]],
  wid:L => { const [a, b, c] = L, k = kdOf(L), S = a * a + b * b; return [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${S}`, `${c}^2 = ${c * c}`, `${S} is ${k === "w" ? "less" : "more"} than ${c * c}`, [`So the corner is ${k === "w" ? "narrower" : "wider"} than 90°`, k === "w" ? "The third side is longer than a right angle needs, so the corner is wider." : "The third side is shorter than a right angle needs, so the corner is narrower."]]; }
};
function raLine(level){
  const k = pick(level === "mild" ? ["big", "dbl", "cls"] : level === "medium" ? ["big", "two", "cls", "add", "wid"] : ["wid", "cls", "big", "two"]), L = pick(k === "cls" ? [[4, 7, 8], [8, 9, 12], [4, 8, 9], [6, 7, 9]] : k === "wid" ? RAK.w.concat(RAK.n) : [[5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]), W = TL[k](L), at = W.findIndex(Array.isArray), T = W.map(z => Array.isArray(z) ? z[0] : z), z = shuffle(L), ok = kdOf(L);
  return PKQ({ cat:"py-cwork", key:"ln" + k, q:`${nm1()} is testing a triangle with sides of ${cms(z)}. Tap the first line that is wrong.`, pic:"", why:() => `${W[at][1]} ${k === "add" || k === "cls" || k === "wid" ? "" : `${tstW(L)}, so ${ok === "r" ? "there is a right angle" : "there is no right angle"}.`}`.trim() }, { G:linePk(T, { w:430 }), sol:[at], what:["line", "lines"], how:"Tap one line.", one:true, big:1.15, none:"Tap one of the lines first.", chk:on => on[0] === at ? true : on[0] < at ? "Nothing is wrong with that line." : "That line follows from the ones above it. Something went wrong before it." });
}
/* ---------- from life ---------- */
const CTX = [["cm", (a, b, c) => `A picture frame is ${a} wide and ${b} high. From corner to corner it measures ${c}.`, "Is its corner a right angle?", { sweet:[[30, 40, 50], [60, 80, 100], [30, 40, 52], [50, 120, 130]], mild:[[20, 21, 29], [40, 42, 58], [20, 30, 36], [28, 45, 53]], medium:[[33, 56, 65], [45, 60, 74], [36, 77, 85], [48, 64, 81]] }],
  ["m", (a, b, c) => `The two edges of a garden bed are ${a} and ${b} long. The distance between their ends is ${c}.`, "Is its corner a right angle?", { sweet:[[3, 4, 5], [6, 8, 10], [5, 6, 8], [4, 5, 7]], mild:[[5, 12, 13], [8, 15, 17], [6, 7, 9], [7, 9, 11]], medium:[[2.4, 3.2, 4], [1.5, 3.6, 3.9], [2.5, 3.5, 4.4], [3.3, 4.4, 5.6]] }],
  ["m", (a, b, c) => `Two edges of a court are marked ${a} and ${b} from the same corner. The two marks are ${c} apart.`, "Is that corner a right angle?", { sweet:[[3, 4, 5], [6, 8, 11], [5, 12, 13], [3, 4, 6]], mild:[[9, 12, 15], [7, 11, 13], [12, 16, 20], [8, 12, 14]], medium:[[4.5, 6, 7.5], [2.8, 4.5, 5.3], [3.5, 5, 6.2], [9, 12, 14.8]] }],
  ["cm", (a, b, c) => `The two arms of a shelf bracket are ${a} and ${b} long. Their ends are ${c} apart.`, "Is its corner a right angle?", { sweet:[[6, 8, 10], [9, 12, 15], [5, 7, 10], [6, 7, 8]], mild:[[15, 20, 25], [20, 21, 28], [12, 16, 21], [7, 24, 25]], medium:[[16, 30, 34], [18, 25, 31], [21, 28, 35], [17, 24, 29]] }]];
function raStory(level){
  const [u, t, q, T] = pick(CTX), L = pick(T[level] || T.medium), k = kdOf(L), ok = k === "r", low = lowL(level);
  return FORMQ(crQ({ tab:4, k:"cx", l:"mild", c:-1, u, n:L }, { cat:"py-cctx", key:"st" + L.join(""), calc:!low, askB:"Show the picture", askW:"Stuck? See the corner in the story.", q:`${t(...L.map(v => Lc(v, u)))} ${q}`, start:"kn", stop:"kn", land:"an", only:["kn", "st", "an"], pic:"", why:() => `${tstW(L, u)}, so <b>${ok ? "it is a right angle" : "it isn’t a right angle"}</b>.${ok ? "" : ` It is a little ${k === "w" ? "wider" : "narrower"}.`}`.replace("It is a little", r6(Math.abs(sq2(L[0]) + sq2(L[1]) - sq2(L[2]))) > .2 * sq2(L[2]) ? "It is" : "It is a little") }), [rowF("The two smaller squares together", sumF(L, u)), rowF("The biggest square", bigF(L, u)), rowYN("Is it a right angle?", ok, `${nP(r6(sq2(L[0]) + sq2(L[1])))} and ${nP(sq2(L[2]))} ${ok ? "match exactly." : "don’t match."}`)]);
}
/* ---------- measured sides ---------- */
function raMe(level){
  const [a, b] = pick([[4, 5], [5, 6], [3, 7], [4, 7], [5, 7], [6, 7], [2, 5]]), S = a * a + b * b, tru = Math.sqrt(S), inn = half(), c = r6(rd(tru, 1) + (inn ? 0 : pick([-.2, .2, .3]))), lo = r6(c - .05), hi = r6(c + .05), yes = lo * lo < S && S < hi * hi; if(yes !== inn || Math.abs(tru - lo) < .008 || Math.abs(tru - hi) < .008 || isRt(S)) return null;
  const R = `The true length is between ${nP(lo)} cm and ${nP(hi)} cm, so its square is between ${vs(r6(lo * lo), 4)} and ${vs(r6(hi * hi), 4)}.`;
  return CH(crQ({ tab:1, k:"me", l:"med", a, b, c }, { cat:"py-ctest", key:"me" + a + b + c, q:`The two shorter sides of a triangle are exactly ${a} cm and ${b} cm. The third side is measured as ${c.toFixed(1)} cm, to the nearest tenth. Could there be a right angle?`, start:"cm", stop:"cm", land:"ar", only:["cm", "rg", "ar", "so"], askB:"Show the picture", pic:"", calc:true, why:() => `${R} A right angle needs ${S}, so <b>${yes ? "there could be a right angle, but the ruler can’t say for certain" : "there is no right angle"}</b>.` }), yes ? [["There could be, but the ruler can’t say for certain"], ["No, because the square of " + c.toFixed(1) + " isn’t " + S, "The ruler gave it only to the nearest tenth. What could it really be?"], ["Yes, for certain", `The ruler gave it only to the nearest tenth. Only one length, ${RAD(S)} cm, makes a right angle exactly.`]] : [["No, even allowing for the ruler"], ["There could be, but the ruler can’t say for certain", `${R} Is ${S} in there?`], ["Yes, for certain", `${c.toFixed(1)} × ${c.toFixed(1)} = ${nP(sq2(c))}, and a right angle needs ${S}.`]], 3);
}
/* ---------- two triangles: one and then the other ---------- */
function raQuad(level){
  const [a, b, c, d] = pick([[3, 4, 12, 13], [6, 8, 24, 26], [9, 12, 8, 17], [5, 12, 9, 16], [3, 4, 6, 8], [12, 16, 15, 25], [2, 3, 6, 7], [1, 4, 8, 9], [2, 4, 5, 7], [3, 5, 6, 8]]), X = a * a + b * b, S = X + c * c, D = d * d, ok = S === D;
  return FORMQ(crQ({ tab:4, k:"qd", l:"med", s:[a, b, c, d] }, { cat:"py-cctx", key:"qd" + d + c, calc:true, askB:"Show the picture", askW:"Stuck? See which triangle comes first.", sideBy:true, q:`ABCD has a right angle at B. AB = ${a} cm, BC = ${b} cm, CD = ${c} cm and AD = ${d} cm. Is angle ACD a right angle?`, start:"fs", stop:"fs", land:"so", only:["fs", "ac", "cv", "so"], pic:PY.two({ ab:Math.max(a, b * .5), bc:Math.max(b, a * .5), cd:Math.min(c, 2 * Math.hypot(a, b)), g:Math.acos((S - D) / (2 * Math.sqrt(X) * c)) * 180 / Math.PI, W:260, H:230, fs:17, lab:{ AB:{ t:String(a), c:"a" }, BC:{ t:String(b), c:"b" }, CD:{ t:String(c) }, AD:{ t:String(d) } } }), why:() => `The square on AC is ${a * a} + ${b * b} = ${X}. Then ${X} + ${c * c} = ${S}, and the square on AD is ${D}. ${ok ? "They match, so <b>angle ACD is a right angle</b>" : "They don’t match, so <b>angle ACD isn’t a right angle</b>"}.` }), [
    rowF("The square on AC", Fn(X, { unit:"cm²", w:"sm" }, [[a + b, "Those are the sides. Join their squares."]])), rowF("The squares on AC and CD together", Fn(S, { unit:"cm²", w:"sm" }, [[X * X + c * c, `${X} is a square already. Don’t square it again.`]])), rowF("The square on AD", Fn(D, { unit:"cm²", w:"sm" }, [[2 * d, `${d} × ${d}, not ${d} × 2.`]])), rowYN("So is it a right angle?", ok, `${S} and ${D} ${ok ? "match exactly." : "don’t match."}`)]);
}
function raTri(level){
  const n = pick([[9, 12, 15], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 16, 20], [10, 24, 26]]), z = shuffle(n), ar = n[0] * n[1] / 2; return NUMQ(crQ({ tab:4, k:"ar", l:"med", n }, { cat:"py-cctx", key:"ar" + n[2], q:`A triangle has sides of ${cms(z)}. What is its area? (Test for a right angle first.)`, start:"nd", stop:"nd", land:"ar", only:["nd", "cv", "ar"], pic:"", calc:true, why:() => `${n[0] ** 2} + ${n[1] ** 2} = ${n[2] ** 2}, and ${xx(n[2])}, so the ${n[0]} cm and ${n[1]} cm sides meet at a right angle. The area is half of ${n[0]} × ${n[1]}: <b>${A_(ar)}</b>.` }), [areaF(ar, [[2 * ar, "That is the whole rectangle. A triangle is half of it."], [n[1] * n[2] / 2, `The base and the height have to meet at the right angle. The ${n[2]} cm side faces it.`], [n[0] * n[2] / 2, `The base and the height have to meet at the right angle. The ${n[2]} cm side faces it.`], [n[0] + n[1] + n[2], "That is the distance round it."]])], "@0@");
}
/* ---------- what if? ---------- */
function raNear(level){
  const n = pick([[4, 7, 8], [8, 9, 12], [4, 8, 9]]), x = 10, k = kdOf(n), d = Math.abs(n[0] ** 2 + n[1] ** 2 - n[2] ** 2); return CH(crQ({ tab:3, k:"nm", l:"spicy", n, x }, { cat:"py-big", key:"nm" + n[2], q:`The squares of ${n.join(", ")} miss by only ${A_(d)}. Make every side 10 times as long, and they miss by ${A_(100 * d)}. What happens to the corner?`, start:"df", stop:"df", land:"an", only:["df", "an", "so"], pic:"", why:() => "Every side is the same number of times as long, so the triangle keeps its shape. The miss is 100 times as big, but so is every square. <b>The corner stays the same.</b>" }), [["It stays the same"], ["It moves further from a right angle", "The miss is 100 times as big, and so are the squares. Has the shape changed?"], ["It becomes a right angle", "It would have to match exactly."]], 3);
}
function raAdd(level){
  const n = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), p = pick([1, 2]), N = n.map(v => v + p), S = N[0] ** 2 + N[1] ** 2, B = N[2] ** 2; return CH(crQ({ tab:3, k:"ad", l:"spicy", n, p }, { cat:"py-big", key:"ad" + n[2] + p, q:`${n.join(", ")} has a right angle. Add ${p} cm to every side, to make ${N.join(", ")}. What is the corner now?`, start:"pr", stop:"pr", land:"so", only:["pr", "cp", "so", "wy"], pic:"", calc:true, why:() => `${N[0] ** 2} + ${N[1] ** 2} = ${S}, and ${N[2]} × ${N[2]} = ${B}. The two smaller squares are too big, so the corner is <b>narrower than a right angle</b>. Multiplying keeps the shape, and adding doesn’t.` }), [["Narrower than a right angle"], ["Still a right angle", `Test it: ${N[0] ** 2} + ${N[1] ** 2} = ${S}, and ${N[2]} × ${N[2]} = ${B}.`], ["Wider than a right angle", `${S} is more than ${B}. So is the third side longer than a right angle needs, or shorter?`]], 3);
}
function raOpen(level){
  const [a, b, c] = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [3, 4, 5]]); return FORMQ(crQ({ tab:1, k:"op", l:"spicy", a, b }, { cat:"py-ckind", key:"op" + c, askB:"Show the picture", askW:"Stuck? See the third side change.", calc:true, q:`Two sides of a triangle are ${a} cm and ${b} cm. The third side is a <b>whole number</b> of centimetres. Look at the corner between the ${a} cm and ${b} cm sides.`, start:"rg", stop:"rg", land:"wd", only:["rt", "wd", "rg"], pic:"", why:() => `${a * a} + ${b * b} = ${c * c}, so ${Lc(c)} makes a right angle. Anything longer makes it wider, from ${Lc(c + 1)}. It has to be less than ${a} + ${b} = ${a + b} cm, or the two sides don’t reach.` }), [rowF("It is a right angle when the third side is", Fn(c, { unit:"cm", w:"sm" }, [[c * c, "That is the area of its square."], [a + b, "Then the triangle is flat."]])), rowF("The shortest that makes a wider corner", Fn(c + 1, { unit:"cm", w:"sm" }, [[c, "That is exactly a right angle."]])), rowF("The longest that still makes a triangle", Fn(a + b - 1, { unit:"cm", w:"sm" }, [[a + b, "Then the triangle is flat: the two sides only just reach."]]))]);
}
const raOdd = level => CH(crQ({ tab:2, k:"od", l:"spicy" }, { mq:null, cat:"py-triad", key:"od", q:"Could all three numbers of a Pythagorean triad be odd?", pic:"", why:() => "An odd number times an odd number is odd, and two odd numbers join to make an even one. So the biggest square would be even, and it can’t be the square of an odd number." }), [["No: two odd squares join to make an even number"], ["Yes: 3, 5, 7 is one", "9 + 25 = 34, and 7 × 7 = 49."], ["Yes, but nobody has found one yet", "Is an odd square odd or even? What do two of them make together?"]], 3);
/* ---------- somebody made a mistake ---------- */
const RAM = {
  close:() => { const [a, b, c] = pick(NEAR), S = a * a + b * b; return { q:`The sides are ${a}, ${b} and ${c} cm. ${S} is so close to ${c * c} that there must be a right angle.`, L:[["Close isn’t enough. They have to match exactly."], [`${a} × ${a} + ${b} × ${b} isn’t ${S}.`, "The sums are right."], ["The three sides should be added first.", "It is their squares that are compared."]], w:`${S} isn’t ${c * c}. The corner looks like a right angle, but it is a little ${S < c * c ? "wider" : "narrower"}: <b>not a right angle</b>.` }; },
  big:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { q:`The sides are ${a}, ${c} and ${b} cm. ${a * a} + ${c * c} isn’t ${b * b}, so there is no right angle.`, L:[["The biggest square has to go on its own."], [`${a * a} + ${c * c} is ${b * b}.`, `${a * a} + ${c * c} = ${a * a + c * c}.`], ["You can only test with a protractor.", "Three squares are enough, and they are exact."]], w:`${a * a} + ${b * b} = ${c * c}, so there <b>is</b> a right angle. It faces the ${c} cm side.` }; },
  sides:() => { const [a, b, c] = pick([[3, 4, 7], [5, 6, 11], [4, 5, 9]]); return { q:`${a} + ${b} = ${c}, so a triangle with sides of ${a}, ${b} and ${c} cm has a right angle.`, L:[["The sides were joined. The test joins the squares on them."], [`${a} + ${b} isn’t ${c}.`, "The sum is right."], ["The sides should be whole numbers.", "They are."]], w:`${a * a} + ${b * b} = ${a * a + b * b}, and ${xx(c)}. In fact, these sides only make a <b>flat line</b>.` }; },
  tri:() => { const [a, b, c] = pick(DEC3); return { q:`${nP(a)}, ${nP(b)}, ${nP(c)} is a Pythagorean triad, because the squares fit.`, L:[["A triad is three whole numbers."], ["The squares don’t fit.", `${nP(sq2(a))} + ${nP(sq2(b))} = ${nP(sq2(c))}, so they do.`], ["A triad needs an even number.", "Read what a triad is again."]], w:`The squares fit, so a triangle with those sides has a right angle. But the numbers aren’t all whole, so it <b>isn’t a triad</b>.` }; },
  plus:() => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10]]); return { q:`${a}, ${b}, ${c} is a triad, so ${a + 1}, ${b + 1}, ${c + 1} is one as well.`, L:[["Adding the same to each side changes the shape. Multiplying doesn’t."], [`${a}, ${b}, ${c} isn’t a triad.`, `${a * a} + ${b * b} = ${c * c}, so it is.`], ["It should be made smaller, and not bigger.", "It isn’t about bigger or smaller."]], w:`${(a + 1) ** 2} + ${(b + 1) ** 2} = ${(a + 1) ** 2 + (b + 1) ** 2}, but ${xx(c + 1)}. <b>${2 * a}, ${2 * b}, ${2 * c}</b> is a triad: every side is twice as long.` }; },
  eye:() => { const [a, b, c] = pick([[7, 11, 13], [4, 7, 8], [6, 9, 11]]); const S = a * a + b * b; return { q:"It looks like a right angle, so it is one.", pic:triP({ a, b, g:Math.acos((S - c * c) / 2 / a / b) * 180 / Math.PI, r:0, nora:true, sl:[`${a} cm`, `${b} cm`, `${c} cm`], pl:1 }), L:[["An eye can’t tell 89° from 90°. Test the squares."], ["It is much too wide to be one.", "It does look close. How could you be sure?"], ["The sides should be measured in millimetres.", "The unit doesn’t matter. What do the squares say?"]], w:`${a * a} + ${b * b} = ${S}, and ${xx(c)}. They don’t match, so it <b>isn’t a right angle</b>.` }; },
  conv:() => ({ q:"The squares fit, so by Pythagoras’ theorem there is a right angle.", L:[["That is the converse. The theorem starts with the right angle."], ["The squares never fit exactly.", "They do, for every right-angled triangle."], ["Nothing: it doesn’t matter what it is called.", "The conclusion is right, but the reason names the wrong one."]], w:"The theorem: there is a right angle, so the squares fit. <b>The converse</b>: the squares fit, so there is a right angle." })
};
const raMis = misQ("py-cmis", RAM, { sweet:["sides", "big", "close"], mild:["close", "big", "eye", "plus"], medium:["tri", "eye", "big", "plus"], spicy:["conv", "tri", "close", "plus"] });
const RA_PLAN = () => ({
  sweet:[raLong, raKind, raPair, raArea, raTriad, raKind, raBig, raStory, raPair, raMis],
  mild:[raTest, raTriad, raComp, raKind, raBig, raFix, raStory, or2(raConv, raLong), or2(raPair, raLine), raMis],
  medium:[raTest, raLine, raComp, raConv, raBig, raStory, raMe, or2(raQuad, raTri), raTriad, raMis],
  spicy:[raTest, or2(raOpen, raNear), raBack, raQuad, raMe, or2(raAdd, raOdd), raWhy, raTri, raLine, raMis]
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
