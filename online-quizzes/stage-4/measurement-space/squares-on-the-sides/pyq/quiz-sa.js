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
ENG.hb = (function(HOOK){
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
     HOW BIG IS THE SQUARE? settings
     A length is on an edge, in cm. An area is inside a shape, in cm². The class finds how across and up make the area;
     it isn't named here, and the words of the next tool aren't used.
     ===================================================================== */
  const STORE = "mmt.howBigSquare.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Side to area", 2:"Area to side", 3:"Tilted squares", 4:"Which can you make?" };
  const SET0 = { tab:1, lev:"sweet", what:true, oth:true, cell:false, liv:true };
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


  /* =====================================================================
     NUMBERS AND HOW THEY ARE WRITTEN
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Mia", "Ravi", "Noah", "Zara", "Leo", "Isla"];
  const perf = n => { const r = Math.round(Math.sqrt(n)); return r * r === n; }, fixd = (v, d) => v.toFixed(d), about = (v, d) => vs(+v.toFixed(d), d);
  /* the maths of a short text as HTML: ^2 an index, √{20} a root */
  const H0 = s => String(s).replace(/√\{([^}]*)\}/g, (m, x) => `<span class="rz">√</span>${RAD(x)}`).replace(/\^2/g, "<sup>2</sup>").replace(/-/g, MINUS), H = s => `<span class="nw eqn">${H0(s)}</span>`;
  const rN = A => perf(A) ? nS(Math.sqrt(A)) : `√{${nS(A)}}`, rCm = A => H(`${rN(A)} cm`), sL = A => `${rN(A)} cm`;   // the side of a square with area A: exact, as HTML, and for the board
  const cA = v => `<span class="cA">${nS(v)} cm</span>`, cU = v => `<span class="cU">${nS(v)} cm</span>`, acr = (a, b) => `<span class="nw"><span class="cA">${a}</span> across, <span class="cU">${b}</span> up</span>`, pr = (a, b) => `${a} across, ${b} up`;
  const okd = id => { const s = ST[IDX[id]]; return IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && (s.ask ? S.votes[id] != null && rightA(s.ask, S.votes[id]) : S.pr > .6)); }, chkL = (h, o) => LINE(`<span class="chkB">${h} <span class="tk">✓</span></span>`, o);
  /* the calculator's keys: a line of them, and a button that presses them on the MMT-100AU */
  const KC = { sqrt:["√"], eq:["=", "eq"], dot:["·", "d"], sq:["x²"] }, keysOf = s => [...String(s)].map(z => z === "." ? "dot" : z), keysH = K => `<span class="keys">${K.map(k => `<span class="kc ${KC[k] ? KC[k][1] || "" : "d"}">${KC[k] ? KC[k][0] : k}</span>`).join("")}</span>`;
  const keyRow = (K, res) => `<div class="kRow">${keysH(K)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-act="keys" data-v="${K.join(",")}">&#9654; Press</button></div>`, lcd = v => String(+v.toPrecision(10));

  /* =====================================================================
     THE QUESTIONS
     1  { k:"cnt", s } count the squares · { k:"half", s } a side such as 2.5 · { k:"calc", s } the x² key · { k:"dbl", s, m } sides m times as long · { k:"next", n } from n² to the ones beside it
     2  { k:"sq", A } a square number · { k:"bt", A } between two · { k:"dp", A } exact, and as a decimal · { k:"two", s } two squares make one · { k:"tms", s, m } m × m times the area
     3  { k:"tl", a, b } a square that leans, a across and b up · { k:"wd", a, b } the same, in words only · { k:"mid", a, b } four triangles round a square
     4  { k:"mk", T } make an area · { k:"all", lo, hi } make them all · { k:"pat", a, b } what do across and up tell you? · { k:"can", N } can it be made? · { k:"two", N } two ways
     ===================================================================== */
  /* every way to write N as two square numbers added, the bigger one first */
  const ways = N => { const o = []; for(let b = 0; 2 * b * b <= N; b++){ const a2 = N - b * b; if(perf(a2)) o.push([Math.round(Math.sqrt(a2)), b]); } return o; }, makeable = N => ways(N).length > 0;
  const nextM = N => { let n = N + 1; while(!makeable(n)) n++; return n; };
  function derive(q){
    if(q.tab === 1){ if(q.k === "next") return { n:q.n, A:q.n * q.n }; const s = q.s, w = Math.floor(s); return { s, w, A:sqA(s), wd:q.k === "cnt" ? Math.max(s, 4) : q.k === "dbl" ? s * q.m : w + 1, rs:q.k === "cnt" ? 2 : q.k === "dbl" ? s : 0, bb:q.k === "half" ? 3.4 : 2.2 }; }
    if(q.tab === 2){ if(q.k === "two" || q.k === "tms") return { s:q.s, A:q.s * q.s }; const r = Math.sqrt(q.A), n = Math.floor(r); return { A:q.A, r, n, wd:n + (perf(q.A) ? 2 : 2), rs:0 }; }
    if(q.tab === 3 || q.k === "pat"){ const { a, b } = q; return { a, b, n:a + b, box:(a + b) * (a + b), T:n9(a * b / 2), A:a * a + b * b, d:Math.abs(a - b) }; }
    if(q.k === "mk") return { T:q.T, W:ways(q.T) }; if(q.k === "all"){ const L = []; for(let v = q.lo; v <= q.hi; v++) if(makeable(v)) L.push(v); return { L, no:[...Array(q.hi - q.lo + 1).keys()].map(i => i + q.lo).filter(v => !L.includes(v)) }; } return { N:q.N, W:ways(q.N) };
  }
  const qSig = q => JSON.stringify([q.tab, q.l, q.k, q.s, q.m, q.n, q.A, q.a, q.b, q.T, q.lo, q.hi, q.N]);
  const okQ = () => ({ ok:true });

  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], nonP = (a, b) => { const o = []; for(let i = a; i <= b; i++) if(!perf(i)) o.push(i); return o; };
  const GEN = {
    1:{ sweet:() => ({ k:"cnt", s:rnd(3, 7) }), mild:() => Math.random() < .55 ? { k:"half", s:rnd(2, 6) + .5 } : { k:"cnt", s:rnd(8, 12) }, med:() => Math.random() < .55 ? pick([{ k:"dbl", s:rnd(3, 9), m:2 }, { k:"dbl", s:rnd(2, 6), m:3 }, { k:"dbl", s:rnd(2, 5), m:4 }]) : { k:"calc", s:until(() => n9(rnd(21, 97) / 10), v => !isInt(v) && !isInt(v * 2), 3.2) }, spicy:() => Math.random() < .7 ? { k:"next", n:10 * rnd(2, 9) } : { k:"half", s:rnd(7, 11) + .5 } },
    2:{ sweet:() => ({ k:"sq", A:Math.pow(rnd(3, 10), 2) }), mild:() => ({ k:"bt", A:pick(nonP(5, 63)) }), med:() => ({ k:"dp", A:until(() => pick(nonP(10, 160)), v => !isInt(n9(+Math.sqrt(v).toFixed(1))), 55) }), spicy:() => Math.random() < .6 ? { k:"two", s:rnd(2, 10) } : pick([{ k:"tms", s:rnd(2, 6), m:2 }, { k:"tms", s:rnd(2, 5), m:3 }]) },
    3:{ sweet:() => { const [a, b] = pick([[1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [2, 2]]); return { k:"tl", a, b }; }, mild:() => { const [a, b] = pick([[3, 2], [2, 3], [4, 1], [1, 4], [4, 2], [2, 4], [3, 3]]); return { k:"tl", a, b }; }, med:() => { const [a, b] = pick([[4, 3], [3, 4], [5, 2], [2, 5], [5, 3], [5, 1], [4, 4], [6, 1], [6, 2], [3, 5]]); return { k:"tl", a, b }; }, spicy:() => { const [a, b] = until(() => [rnd(3, 9), rnd(1, 7)], z => z[0] !== z[1] && z[0] + z[1] <= 13 && z[0] + z[1] >= 6, [7, 4]); return a > b && Math.random() < .4 ? { k:"mid", a, b } : { k:"wd", a, b }; } },
    4:{ sweet:() => ({ k:"mk", T:pick([2, 5, 8, 10, 13]) }), mild:() => pick([{ k:"all", lo:1, hi:10 }, { k:"all", lo:11, hi:20 }]), med:() => { const [a, b] = pick([[5, 3], [4, 3], [5, 2], [6, 1], [5, 4], [6, 3], [7, 2], [6, 5], [7, 1], [8, 3]]); return { k:"pat", a, b }; }, spicy:() => Math.random() < .3 ? { k:"two", N:pick([25, 50, 65, 85]) } : { k:"can", N:pick(Math.random() < .5 ? [26, 29, 34, 37, 40, 41, 45, 52, 53, 58, 61, 68, 73, 74, 80, 90] : [21, 22, 23, 24, 27, 28, 30, 33, 35, 38, 42, 43, 44, 46, 47, 48, 54, 55, 60, 63]) } }
  };
  const FIRST = {
    1:{ sweet:{ k:"cnt", s:5 }, mild:{ k:"half", s:2.5 }, med:{ k:"dbl", s:6, m:2 }, spicy:{ k:"next", n:30 } },
    2:{ sweet:{ k:"sq", A:49 }, mild:{ k:"bt", A:20 }, med:{ k:"dp", A:55 }, spicy:{ k:"two", s:5 } },
    3:{ sweet:{ k:"tl", a:2, b:1 }, mild:{ k:"tl", a:3, b:2 }, med:{ k:"tl", a:4, b:3 }, spicy:{ k:"wd", a:7, b:4 } },
    4:{ sweet:{ k:"mk", T:5 }, mild:{ k:"all", lo:1, hi:10 }, med:{ k:"pat", a:5, b:3 }, spicy:{ k:"can", N:45 } }
  };
  const atLev = (t, l, i) => { if(!FIRST[1][l]) l = "sweet"; return Object.assign({ tab:t, l }, i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : GEN[t][l]()); };
  const makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = q => q.tab < 3 ? ["MA4-IND-C-01", "Squares, square numbers and square roots"] : ["MA4-PYT-C-01", "Areas and sides of squares: the ground for the next tool"];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  /* a sum never breaks across two lines */
  const KS = t => typeof t !== "string" ? t : NB(t).replace(/(\d(?:<\/span>)?) ([+\u2212]) (?=\d|<)/g, "$1\u00a0$2\u00a0").replace(/(\d\u00a0[+\u2212]\u00a0[\d.]+)\u00a0([+\u2212]\u00a0[\d.]+\u00a0[+\u2212])/g, "$1 $2");
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ if(!a.keep && !Object.getOwnPropertyDescriptor(a, "q").get) a.q = KS(a.q); a.opts.forEach(z => { z[1] = KS(z[1]); }); Object.keys(a.why).forEach(k => { a.why[k] = KS(a.why[k]); }); } add1(id, t, tip, o); }; [steps1, steps2, steps3, steps4][q.tab - 1](add, q, R, set); add("live", "Explore", ["Pull the corner of the square, or press − and +.", "Choose an area. Then pull the corner until it fits.", "Drag the corner to another dot. Drag the middle to move the square.", "Drag the corner from dot to dot. Every new area is kept."][q.tab - 1], liveD()); }
  const cellOn = q => q.l === "sweet" || S.set.cell;
  const gr = (q, R, o) => Object.assign({ m:"gr", wd:R.wd, rs:R.rs, bb:R.bb, cell:cellOn(q), s:R.s, sb:R.s == null ? null : cmL(R.s), wl:q.tab === 2 ? sL(q.k === "bt" || q.k === "dp" ? q.A : 32) : cmL(R.wd > 9 ? 12.5 : R.s != null && !isInt(R.s) ? 2.5 : 5) }, o);

  /* ---------------- 1: side to area ---------------- */
  const keyA = (K, dis, q) => `${keyRow(K, dis)}${q}`;
  function steps1(add, q, R, set){ ({ cnt:stCnt, half:stHalf, calc:stCalc, dbl:stDbl, next:stNext })[q.k](add, q, R, set); }
  function stCnt(add, q, R, set){
    const { s, A } = R, n = nS(s), G0 = o => gr(q, R, o), F1 = { al:cmA(A) }, strip = { w:2, h:s, al:cmA(2 * s), sb:"2 cm" }, t = s + 1, nest = [...Array(Math.min(s, 6)).keys()].map(i => ({ s:s <= 6 ? i + 1 : s - 5 + i, lab:String(Math.pow(s <= 6 ? i + 1 : s - 5 + i, 2)), c:SQC.k }));
    add("mean", "How many squares?", "Look at one row first.", { st0:G0({}), ask:askD(q.l === "sweet" ? "Each small square is 1 cm by 1 cm. How many of them are in the whole square?" : "How many squares, each 1 cm by 1 cm, would fit in it?", [[vs(A), Yes(`${n} rows, with ${n} in each row. ${n} × ${n} = ${vs(A)}.`)], [vs(2 * s), `That is ${n} + ${n}: only two rows.`], [vs(4 * s), "That is the distance all the way round, in centimetres."], [vs(A + s), "That is one row too many."]], { ms:s > 7 ? 2200 : 1700 }), stV:v => v === "a" ? G0({ rows:s, al:cmA(A) }) : G0(v === "b" && s !== 2 ? { rows:2 } : {}), fin:() => G0({ rows:s, al:cmA(A) }), w:[LINE(`Side: ${n} cm`), LINE(H(`${n} × ${n} = ${vs(A)}`), { gate:"mean" })] });
    add("wr", "A shorter way to write it", "The same number, used twice.", { st0:G0(F1), ask:askD(`What is a shorter way to write ${H(`${n} × ${n}`)}?`, [[H(`${n}^2`), Yes(`say “${n} squared”. It is the square on a side of ${n}. ${H(`${n} × 2`)} is only the strip beside it.`)], [H(`${n} × 2`), `That is a strip, only 2 cm wide. Its area is ${vs(2 * s)} cm².`], [H(`${n} + ${n}`), `That is ${vs(2 * s)}, the same as ${n} × 2.`]]), stV:v => G0(Object.assign({ rt:strip }, F1)), fin:() => G0(Object.assign({ rt:strip }, F1)), w:[LINE(H(`${n}^2 = ${vs(A)}`), { gate:"wr", ans:true })] });
    add("un", "cm or cm²?", "A line, or the space inside?", { st0:G0(F1), ask:askD(`Which units belong with the ${n} and the ${vs(A)}?`, [[`${n} cm and ${vs(A)} cm²`, Yes("a side is a length, so it is measured in centimetres. An area is counted in squares that are 1 cm by 1 cm.")], [`${n} cm and ${vs(A)} cm`, `${vs(A)} cm is a length: a line ${vs(A)} cm long. It doesn’t say how big the square is inside.`], [`${n} cm² and ${vs(A)} cm²`, "A side is a line. It has no squares in it to count."]]), w:[LINE(`Area: ${vs(A)} cm²`, { gate:"un" })] });
    if(set.what) add("agr", "When are they the same?", "Try each one in both.", { st0:G0(Object.assign({ rt:strip }, F1)), ask:askD(`${H(`${n}^2 = ${vs(A)}`)}, but ${H(`${n} × 2 = ${vs(2 * s)}`)}. Is there a side where the square and the strip have the same area?`, [["Yes, 2 cm", Yes(`${H("2^2")} and ${H("2 × 2")} are both 4. For any longer side, the square is bigger.`)], ["No, the square is always bigger", `Not always. With a side of 1 cm, the square is 1 cm² and the strip is 2 cm².`], ["Yes, 4 cm", `${H("4^2 = 16")}, but ${H("4 × 2 = 8")}.`]]), stV:v => { const x = { a:2, b:1, c:4 }[v]; return G0({ s:x, sb:cmL(x), al:cmA(x * x), rt:{ w:2, h:x, al:cmA(2 * x), sb:"2 cm" } }); } });
    add("sn", "Square numbers", "Can it be made into equal rows and columns?", { st0:G0(F1), ask:askD(`${vs(A)} is called a square number, because ${vs(A)} small squares make a square. Which of these is a square number too?`, [[vs(t * t), Yes(`${t} rows of ${t}.`)], [vs(t * (t - 1)), `${vs(t * (t - 1))} makes ${t - 1} rows of ${t}. That isn’t a square.`], [vs(t * (t - 2)), `${vs(t * (t - 2))} makes ${t - 2} rows of ${t}. That isn’t a square.`]]), stV:v => G0(v === "a" ? { gh:nest } : F1), fin:() => G0({ gh:nest }), w:[LINE("1, 4, 9, 16, 25, 36, … are the square numbers.", { gate:"sn" })] });
  }
  function estS(add, q, R, id){ const { s, w } = R, a = w * w, b = (w + 1) * (w + 1), G2 = [{ s:w, lab:cmA(a), at:"i" }, { s:w + 1, lab:cmA(b), at:"t" }]; add(id, "Between which two?", "Think of squares you know.", { st0:gr(q, R, {}), ask:askD(`Its side is between ${w} cm and ${w + 1} cm. So its area is between…`, [[`${a} cm² and ${b} cm²`, Yes(`${H(`${w}^2 = ${a}`)} and ${H(`${w + 1}^2 = ${b}`)}.`)], [`${w} cm² and ${w + 1} cm²`, "Those are the sides. Square them to get the areas."], [`${2 * w} cm² and ${2 * w + 2} cm²`, "Those are the sides doubled, not squared."]]), stV:v => gr(q, R, v === "a" ? { gh:G2 } : {}), fin:() => gr(q, R, { gh:G2 }), w:[LINE(`Between ${a} cm² and ${b} cm²`, { gate:id })] }); }
  function stHalf(add, q, R, set){
    const { s, w, A } = R, h = n9(w / 2), c = .25, W2 = w * w, D = L => gr(q, R, { cell:true, dc:{ w, f:.5, L }, cap:"The number in each part is its area, in cm²" }), who = WHO[hsh(s) % 6], t = s + 1, tw = w + 1; estS(add, q, R, "est");
    add("prt", "What is left out?", "Look for the parts with no number.", { st0:D([nS(W2), "", "", "0.25"]), ask:askD(`${who} works out ${H(`${w}^2 + 0.5^2`)}, and gets ${nS(n9(W2 + c))} cm². What has been left out?`, [["The two strips", Yes(`the side is ${w} + 0.5, so there is a strip on two sides as well.`)], ["Nothing", "Look again. Some of the square has no number in it."], ["The small corner", `The corner is ${H("0.5 × 0.5 = 0.25")}. That has been counted.`]]), stV:v => D(v === "a" ? [nS(W2), "?", "?", "0.25"] : [nS(W2), "", "", "0.25"]), fin:() => D([nS(W2), "?", "?", "0.25"]) });
    add("str", "One strip", `It is ${w} cm long, and 0.5 cm wide.`, { st0:D([nS(W2), "?", "?", "0.25"]), ask:askD("What is the area of one strip?", [[cmA(h), Yes(`half of ${w}. It is ${w} half squares.`)], [cmA(w), "It would be if the strip were 1 cm wide. It is only half of that."], [cmA(.5), "That is only half of one square."], [cmA(n9(w + .5)), `That is ${w} + 0.5. Multiply to find an area.`]]), stV:v => D(v === "a" ? [nS(W2), nS(h), nS(h), "0.25"] : [nS(W2), "?", "?", "0.25"]), fin:() => D([nS(W2), nS(h), nS(h), "0.25"]) });
    add("tot", "Put it together", "Four parts.", { st0:D([nS(W2), nS(h), nS(h), "0.25"]), ask:askD(`So what is ${H(`${nS(s)}^2`)}?`, [[nS(A), Yes(`${W2} + ${nS(h)} + ${nS(h)} + 0.25 = ${nS(A)}.`)], [nS(n9(W2 + c)), "That leaves out both strips."], [nS(n9(W2 + h + c)), "There are two strips, not one."]]), w:[LINE(H(`${W2} + ${nS(h)} + ${nS(h)} + 0.25`), { gate:"tot" }), LINE(H(`${nS(s)}^2 = ${nS(A)}`), { gate:"tot" }), LINE(`Area: ${nS(A)} cm²`, { gate:"tot", ans:true })] });
    if(set.what) add("trk", "A quick way", "The two strips fit together.", { st0:D([nS(W2), nS(h), nS(h), "0.25"]), ask:askD(`Two half strips make a whole one, so ${H(`${nS(s)}^2 = ${w} × ${w + 1} + 0.25`)}. Use that to find ${H(`${nS(t)}^2`)}.`, [[nS(sqA(t)), Yes(`${tw} × ${tw + 1} = ${tw * (tw + 1)}, and 0.25 more.`)], [nS(tw * (tw + 1)), `That is ${tw} × ${tw + 1}. The corner is still missing: 0.25.`], [nS(n9(tw * tw + c)), `That is ${tw} × ${tw} + 0.25. It leaves out the two strips.`]]) });
  }
  function stCalc(add, q, R, set){
    const { s, w, A } = R, K = keysOf(nS(s)).concat(["sq", "eq"]); estS(add, q, R, "est");
    add("key", "The square key", "Then check it is between them.", { st0:gr(q, R, {}), ask:askD(keyA(K, lcd(A), "What is the area?"), [[cmA(A), Yes(`that is between ${w * w} and ${(w + 1) * (w + 1)}, as we said.`)], [cmL(A), "The number is right. But an area is counted in squares: cm²."], [cmA(n9(2 * s)), `That is ${nS(s)} doubled. It isn’t between ${w * w} and ${(w + 1) * (w + 1)}.`]]), stV:v => gr(q, R, v === "a" ? { al:cmA(A) } : {}), fin:() => gr(q, R, { al:cmA(A) }), w:[LINE(H(`${nS(s)}^2 = ${nS(A)}`), { gate:"key" }), LINE(`Area: ${nS(A)} cm²`, { gate:"key", ans:true })] });
    add("bk", "Back again", "Undo the squaring.", { st0:gr(q, R, { al:cmA(A) }), ask:askD(`Suppose you only knew the area, ${nS(A)} cm². What question would take you back to the side?`, [[`Which number times itself is ${nS(A)}?`, Yes(`${H(`${nS(s)} × ${nS(s)} = ${nS(A)}`)}. The next part, Area to side, starts from there.`)], [`What is half of ${nS(A)}?`, `Half of it is ${nS(n9(A / 2))}. A square with that side is much too big.`], [`What is ${nS(A)} ÷ 4?`, "That would work for the distance all the way round, not for the area."]]) });
  }
  function stDbl(add, q, R, set){
    const { s, A } = R, m = q.m, B = s * m, D = o => gr(q, R, Object.assign({ s:B, sb:cmL(B), rt:{ w:s, h:s, al:cmA(A), sb:cmL(s) } }, o)), k = m === 2 ? 5 : 10, r = m === 3 ? 4 : 3, tm = m === 2 ? "twice" : `${m} times`;
    add("tms", "How many cover it?", "Lay the small tile on the big one.", { st0:D({}), ask:askD(`Each side of the big tile is ${tm} as long. How many small tiles cover it?`, [[String(m * m), Yes(`${m} across and ${m} up. Its area is ${m * m} times as much.`)], [String(m), `${m} of them cover only one row.`], m > 2 ? [String(2 * m), `That is only 2 rows of ${m}.`] : ["8", "There are only 2 rows, with 2 in each row."]]), stV:v => D(v === "a" ? { blk:{ d:s, k:m } } : { blk:{ d:s, k:m, n:v === "b" ? m : m > 2 ? 2 * m : 4 } }), fin:() => D({ blk:{ d:s, k:m } }), w:[LINE(`Sides: ${tm} as long`), LINE(`Area: ${m} × ${m} = ${m * m} times as much`, { gate:"tms", ans:true })] });
    add("ar", "Its area", "Use the small tile, or square the side.", { st0:D({ blk:{ d:s, k:m } }), ask:askD(`The small tile is ${A} cm². What is the area of the big one?`, [[cmA(B * B), Yes(`${m * m} × ${A} = ${B * B}. And ${H(`${B}^2 = ${B * B}`)}.`)], [cmA(m * A), `That is ${m} × ${A}: one row of tiles.`], [cmA(4 * B), "That is the distance all the way round, in cm."], [cmA(2 * B), `That is ${B} + ${B}.`]]), stV:v => D(v === "a" ? { al:cmA(B * B) } : { blk:{ d:s, k:m } }), fin:() => D({ al:cmA(B * B) }), w:[LINE(H(`${B}^2 = ${B * B}`), { gate:"ar" })] });
    add("gen", "Even longer", "How many across? How many up?", { st0:D({ al:cmA(B * B) }), ask:askD(`What if the sides were ${k} times as long as the small tile’s?`, [[`${k * k} times the area`, Yes(`${k} rows of ${k}.`)], [`${k} times the area`, "That is only one row."], [`${2 * k} times the area`, "That is only two rows."]]) });
    if(set.what) add("rev", "Backwards", "Which square number is it?", { st0:D({ al:cmA(B * B) }), ask:askD(`Another tile has ${r * r} times the area of the small one. How long are its sides?`, [[cmL(r * s), Yes(`${r * r} = ${r} × ${r}, so the sides are ${r} times as long.`)], [cmL(r * r * s), `Sides ${r * r} times as long would give ${r * r * r * r} times the area.`], [cmL(s + r), `The sides are ${r} times as long, not ${r} cm longer.`]]) });
  }
  function stNext(add, q, R, set){
    const { n, A } = R, N = vs(n), up = (n + 1) * (n + 1), dn = (n - 1) * (n - 1), g = o => Object.assign({ m:"gn", n, d:1, L:[vs(A)] }, o), g2 = o => Object.assign({ m:"gn", n, d:-1, L:["", N, vs(n - 1)] }, o), z = n / 10 % 2 ? 25 : 15, Z = z * z;
    add("add", "One more on each side", "Where does the extra go?", { st0:g({ ex:0 }), ask:askD(`A ${N} by ${N} square has an area of ${vs(A)}. How much more is ${H(`${n + 1}^2`)}?`, [[`${N} + ${N} + 1`, Yes("a strip on one side, a strip on top, and the corner.")], [`${N} + ${N}`, "That leaves a hole in the corner."], ["1", "One more on the side makes a whole strip, not one square."]]), stV:v => g(v === "a" ? { L:[vs(A), N, N, "1"] } : v === "b" ? { L:[vs(A), N, N, "?"] } : { L:[vs(A)] }), fin:() => g({ L:[vs(A), N, N, "1"] }), w:[LINE(H(`${n}^2 = ${vs(A)}`))] });
    add("tot", "Add it up", "No calculator.", { st0:g({ L:[vs(A), N, N, "1"] }), ask:askD(`So what is ${H(`${n + 1}^2`)}?`, [[vs(up), Yes(`${vs(A)} + ${N} + ${N} + 1.`)], [vs(up - 1), "That leaves out the corner."], [vs(A + 1), "That adds only the corner."]]), w:[LINE(H(`${n + 1}^2 = ${vs(A)} + ${2 * n + 1} = ${vs(up)}`), { gate:"tot", ans:true })] });
    add("les", "One less", "Take one strip off, then look at the other.", { st0:g2({}), ask:askD(`Now go the other way. What is ${H(`${n - 1}^2`)}?`, [[vs(dn), Yes(`${vs(A)} ${MINUS} ${N} ${MINUS} ${n - 1}. The second strip is 1 shorter, because its corner has already gone.`)], [vs(dn - 1), `That is ${vs(A)} ${MINUS} ${N} ${MINUS} ${N}. It takes the corner away twice.`], [vs(dn + n - 1), "That takes away only one strip."]]), stV:v => g2(v === "a" ? { L:[vs(dn), N, vs(n - 1)] } : {}), fin:() => g2({ L:[vs(dn), N, vs(n - 1)] }), w:[LINE(H(`${n - 1}^2 = ${vs(A)} ${MINUS} ${2 * n - 1} = ${vs(dn)}`), { gate:"les", ans:true })] });
    add("use", "Use it", "Two strips and a corner.", { st0:g({ n:z, L:[vs(Z), String(z), String(z), "1"] }), ask:askD(`${H(`${z}^2 = ${Z}`)}. What is ${H(`${z + 1}^2`)}?`, [[vs(Z + 2 * z + 1), Yes(`${Z} + ${z} + ${z} + 1.`)], [vs(Z + 2 * z), "That leaves out the corner."], [vs(Z + z + 1), "There are two strips, not one."]]) });
    if(set.what) add("odd", "From one square to the next", "How much is added each time?", { st0:{ m:"gr", wd:5, rs:0, cell:true, s:5, wl:"5 cm", gh:[1, 2, 3, 4, 5].map(i => ({ s:i, lab:String(i * i), c:SQC.k })) }, ask:askD("1, 4, 9, 16, 25, … What is added each time?", [["3, 5, 7, 9, …", Yes("two strips and a corner. The strips get 1 longer each time, so it is always 2 more than last time.")], ["3 every time", "1 + 3 = 4, but 4 + 3 = 7, not 9."], ["4, 8, 12, 16, …", "1 + 4 = 5, not 4."]]) });
  }

  /* ---------------- 2: area to side ---------------- */
  /* a corner pulled by the class: S.fd = { key, [step]: { s, tr, msg, mv } } or { a, b, ox, oy, got, seen, msg } */
  const fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({ tr:[], msg:"", mv:0 }, z || {})); };
  const TIP = t => `<div class="bTip">${t}</div>`, MSG = t => `<div class="bMsg">${t}</div>`;
  /* a question the class answers with its hands. "Show me" does it for them */
  function handAsk(id, ask, body, why, raw){ const A = { ms:1000, keep:true, ok:"done", opts:[["done", "Show me"]], why:{ done:raw ? why : Yes(why) } }; Object.defineProperty(A, "q", { get(){ return S.votes[id] != null ? ask : body(); }, set(){}, enumerable:true }); return A; }
  function steps2(add, q, R, set){ ({ sq:stSq, bt:stBt, dp:stDp, two:stTwo, tms:stTms })[q.k](add, q, R, set); }
  const cc2 = v => `${nS(v)} × ${nS(v)} = ${vs(n9(v * v), 4)}`;
  function pullB(id, fd, A, ask, go){ return `${ask}${stepr("ps", "Side", cmL(fd.s), fd.s <= 1, fd.s >= S.R.wd)}${fd.msg ? MSG(fd.msg) : TIP("Drag the purple ring, or press − and +.")}<div class="ovBtns bBtn">${chip("pgo", 1, go, " go")}</div>`; }
  const pullS = (q, R, fd) => gr(q, R, { s:fd.s, sb:cmL(fd.s), al:S.set.liv || fd.sh ? cmA(sqA(fd.s)) : "?", hd:true });
  function stSq(add, q, R, set){
    const { A, r } = R, a = vs(A), h = n9(A / 2), f = n9(A / 4), G0 = o => gr(q, R, Object.assign({ s:r, sb:cmL(r), al:cmA(A) }, o)), t = r === 8 ? 9 : 8, T = t * t, s0 = r === 3 ? 5 : 3;
    add("pull", `Make ${a} cm²`, "Bigger, or smaller?", { hands:true, sl:{ id:"pull", k:"gr" }, st0:() => pullS(q, R, fdOf("pull", { s:s0 })), ask:handAsk("pull", `Pull the corner until the area is ${a} cm².`, () => pullB("pull", fdOf("pull", { s:s0 }), A, `Pull the corner until the area is <b>${a} cm²</b>.`, "That’s it"), `a side of ${r} cm gives ${r} × ${r} = ${a} squares.`), stV:() => G0({}), fin:() => G0({}), w:[LINE(`Area: ${a} cm²`), LINE(H(`${r} × ${r} = ${a}`), { gate:"pull" })] });
    add("how", "Without pulling", "You know the area. What do you ask?", { st0:G0({ sb:"?" }), ask:askD(`Suppose you only know the area, ${a} cm². Which question finds the side?`, [[`Which number times itself is ${a}?`, Yes(`${r}, because ${r} × ${r} = ${a}.`)], [`What is half of ${a}?`, `${cc2(h)}. That is much too big.`], [`What is ${a} ÷ 4?`, `That works for the distance all the way round. For the area, ${cc2(f)}.`]]) });
    add("rt", "A sign for that question", "It asks for the side.", { st0:G0({}), ask:askD(`${H(`√{${a}}`)} means: the side of the square with an area of ${a}. We say “the square root of ${a}”. What is ${H(`√{${a}}`)}?`, [[String(r), Yes(`${H(`${r}^2 = ${a}`)}, so ${H(`√{${a}} = ${r}`)}. One goes from the side to the area, and the other comes back.`)], [nS(h), `That is half of ${a}.`], [vs(A * A), `That is ${a} squared: the area of a square with a side of ${a}.`]]), w:[LINE(`${H(`√{${a}} = ${r}`)}`, { gate:"rt" }), LINE(`Side: ${r} cm`, { gate:"rt", ans:true })] });
    if(set.what) add("oth", "Another square", "Side, or area?", { st0:G0({}), ask:askD(`A square has an area of ${T} cm². How long is its side?`, [[cmL(t), Yes(`${t} × ${t} = ${T}.`)], [cmA(t), `The number is right. But a side is a length: ${t} cm.`], [cmL(T / 4), `${cc2(T / 4)}, not ${T}.`]]), stV:v => gr(q, R, { wd:Math.max(R.wd, t), s:v === "c" ? r : t, sb:cmL(v === "c" ? r : t), al:cmA(v === "c" ? A : T) }) });
  }
  function stBt(add, q, R, set){
    const { A, r, n } = R, a = vs(A), lo = n * n, hi = (n + 1) * (n + 1), GH = [{ s:n, lab:cmA(lo), at:"i" }, { s:n + 1, lab:cmA(hi), at:"t" }], G0 = o => gr(q, R, Object.assign({ s:r, sb:"?", al:cmA(A), gh:GH }, o)), jp = gr(q, R, { s:n, sb:cmL(n), al:cmA(lo), gh:[GH[1]] }), h = n + .5, h2 = sqA(h), nr = A < h2 ? n : n + 1, ot = A < h2 ? n + 1 : n, s0 = n > 2 ? 2 : 1, k = n + 2 > 9 ? 5 : n + 2, kA = k * k + (k > 4 ? 4 : 2);
    add("pull", `Can you make ${a}?`, "Try a side, then a longer one.", { hands:true, sl:{ id:"pull", k:"gr" }, st0:() => pullS(q, R, fdOf("pull", { s:s0 })), ask:handAsk("pull", `Can a whole number of centimetres make an area of ${a} cm²?`, () => pullB("pull", fdOf("pull", { s:s0 }), A, `Pull the corner. Can you make an area of exactly <b>${a} cm²</b>?`, "No, it jumps past it"), `No. ${n} by ${n} is ${lo}, and ${n + 1} by ${n + 1} is ${hi}. It jumps past ${a}.`, true), stV:() => jp, fin:() => jp, w:[LINE(`Area: ${a} cm²`), LINE(`${H(`${n}^2 = ${lo}`)} is too small`, { gate:"pull" }), LINE(`${H(`${n + 1}^2 = ${hi}`)} is too big`, { gate:"pull" })] });
    add("is", "Is there one?", "Let the square grow slowly.", { st0:jp, ask:askD(`Is there a square with an area of exactly ${a} cm²?`, [["Yes, in between", Yes(`as the side grows from ${n} cm to ${n + 1} cm, the area grows from ${lo} to ${hi}. It passes ${a} on the way.`)], [`No, ${a} isn’t a square number`, `Its side isn’t a whole number. But the side can be anywhere between ${n} cm and ${n + 1} cm.`], ["Only a rectangle", `A rectangle can have an area of ${a} cm², and so can a square.`]], { ms:1900 }), stV:v => v === "a" ? G0({}) : jp, fin:() => G0({}) });
    add("nm", "Its side, exactly", "Use the sign that asks for the side.", { st0:G0({}), ask:askD(`The area is ${a} cm². How do we write its side exactly?`, [[rCm(A), Yes(`${H(`√{${a}}`)} is the number that gives ${a} when it is multiplied by itself. It is a real length, between ${n} cm and ${n + 1} cm.`)], [cmL(n9(A / 2)), `${cc2(n9(A / 2))}. That is half of ${a}, not its square root.`], [H(`√{${a}} cm²`), `A side is a length: cm, not cm².`]]), stV:v => G0(v === "a" ? { sb:sL(A) } : {}), fin:() => G0({ sb:sL(A) }), w:[LINE(`Side: ${rCm(A)}`, { gate:"nm", ans:true })] });
    add("nr", "About how long?", `Halfway is ${nS(h)} cm.`, { st0:G0({ sb:sL(A) }), ask:askD(`Is ${rCm(A)} nearer to ${n} cm or ${n + 1} cm?`, [[cmL(nr), Yes(`${nS(h)} × ${nS(h)} = ${nS(h2)}. That is ${A < h2 ? "more" : "less"} than ${a}, so the side is ${A < h2 ? "less" : "more"} than ${nS(h)} cm.`)], [cmL(ot), `Try halfway: ${nS(h)} × ${nS(h)} = ${nS(h2)}. Is ${a} more than that, or less?`], ["Exactly halfway", `Halfway is ${nS(h)}, and ${nS(h)} × ${nS(h)} = ${nS(h2)}, not ${a}.`]]), stV:v => G0({ sb:sL(A), gh:[{ s:h, lab:"", c:COL.unk }, GH[1]] }), fin:() => G0({ sb:sL(A) }), w:[LINE(A < h2 ? `Between ${n} cm and ${nS(h)} cm` : `Between ${nS(h)} cm and ${n + 1} cm`, { gate:"nr" })] });
    if(set.what) add("bet", "Which one fits?", "Square the two sides.", { st0:G0({ sb:sL(A) }), ask:askD(`Which area belongs to a square with a side between ${k} cm and ${k + 1} cm?`, [[cmA(kA), Yes(`it is between ${k * k} and ${(k + 1) * (k + 1)}.`)], [cmA(2 * k + 1), `That is ${k} + ${k + 1}. Its side is about ${about(Math.sqrt(2 * k + 1), 1)} cm.`], [cmA((k + 1) * (k + 1) + 2), `${k + 1} by ${k + 1} is already ${(k + 1) * (k + 1)}, so its side is more than ${k + 1} cm.`]]) });
  }
  function stDp(add, q, R, set){
    const { A, r, n } = R, a = vs(A), lo = n * n, hi = (n + 1) * (n + 1), G0 = o => gr(q, R, Object.assign({ s:r, sb:"?", al:cmA(A) }, o)), GH = [{ s:n, lab:cmA(lo), at:"i" }, { s:n + 1, lab:cmA(hi), at:"t" }], g = r.toFixed(1), g2 = sqA(+g), cut = (Math.floor(r * 10) / 10).toFixed(1), oth = +g > r ? cut : (+cut + .1).toFixed(1), nx = Math.floor(r * 100 + 1e-9) % 10, d3 = r.toFixed(3), K = ["sqrt"].concat(keysOf(A), ["eq"]), hf = Math.floor(A / 2), t = n9(n + .5), t2 = sqA(t);
    add("est", "Estimate first", "Between which two squares?", { st0:G0({}), ask:askD(`The area is ${a} cm². Between which two whole numbers is the side?`, [[`${n} cm and ${n + 1} cm`, Yes(`${H(`${n}^2 = ${lo}`)} is less than ${a}, and ${H(`${n + 1}^2 = ${hi}`)} is more.`)], [`${n + 1} cm and ${n + 2} cm`, `${H(`${n + 1}^2 = ${hi}`)}. That is already more than ${a}.`], [`${hf} cm and ${hf + 1} cm`, `That is about half of ${a}. A ${hf} by ${hf} square has an area of ${vs(hf * hf)} cm².`]]), stV:v => G0(v === "a" ? { gh:GH } : {}), fin:() => G0({ gh:GH }), w:[LINE(`Area: ${a} cm²`), LINE(`Between ${n} cm and ${n + 1} cm`, { gate:"est" })] });
    add("ex", "Exactly", "Square each one.", { st0:G0({ gh:GH }), ask:askD("Which of these is the side exactly?", [[rCm(A), Yes(`its square is exactly ${a}. That is what the sign means.`)], [cmL(+g), `${nS(+g)} × ${nS(+g)} = ${nS(g2)}. That is close to ${a}, but it isn’t ${a}.`], [`${d3} cm`, `${d3} × ${d3} is very close to ${a}, but not exactly ${a}.`]]), stV:v => G0({ gh:GH, sb:v === "a" ? sL(A) : "?" }), fin:() => G0({ sb:sL(A) }), w:[LINE(`Side: ${rCm(A)}, exactly`, { gate:"ex", ans:true })] });
    add("key", "As a decimal", "Your estimate says if it is sensible.", { st0:G0({ sb:sL(A) }), ask:askD(keyA(K, lcd(r), "What is the side to 1 decimal place?"), [[`${g} cm`, Yes(`the next digit is ${nx}, so ${nx >= 5 ? "round up" : `the ${g.slice(-1)} stays`}. It is between ${n} and ${n + 1}, as we said.`)], [`${oth} cm`, `Look at the next digit. It is ${nx}.`], [`${r.toFixed(2)} cm`, "That is 2 decimal places."]]), w:[LINE(`Side: about ${g} cm`, { gate:"key" })] });
    if(set.what) add("lng", "Which is longer?", "Compare the areas.", { st0:G0({ sb:sL(A), gh:[{ s:t, lab:"", c:COL.unk }] }), ask:askD(`Which is longer, ${rCm(A)} or ${nS(t)} cm? No calculator.`, [[A > t2 ? rCm(A) : cmL(t), Yes(`${nS(t)} × ${nS(t)} = ${nS(t2)}, and ${A > t2 ? `${a} is more than that` : `that is more than ${a}`}. The bigger square has the longer side.`)], [A > t2 ? cmL(t) : rCm(A), `Compare the squares: ${nS(t2)} cm² and ${a} cm².`], ["They are the same", `Then their squares would have the same area. They are ${nS(t2)} cm² and ${a} cm².`]]) });
  }
  function stTwo(add, q, R, set){
    const { s, A } = R, B = 2 * A, c = Math.sqrt(B), W = o => Object.assign({ m:"tw", s, p:0, a1:cmA(A) }, o), nn = Math.floor(c);
    add("tot", "Every piece is used", "Nothing is added, and nothing is lost.", { st0:W({}), ask:askD("Cut the two squares up, and use every piece to make one big square. What will its area be?", [[cmA(B), Yes(`${A} + ${A}. Moving pieces doesn’t change the area.`)], [cmA(4 * A), `That is a square with sides of ${2 * s} cm. It would take four of the small squares.`], [cmA(A), "That is only one of them."]]), w:[LINE(`${A} cm² + ${A} cm² = ${B} cm²`, { gate:"tot" })] });
    add("cut", "Where would you cut?", "The big square needs four equal sides.", { st0:W({}), ask:askD("Which cuts will work?", [["From corner to corner", Yes("each square makes two triangles. Watch them move on the next step.")], ["Straight across the middle", `That makes four rectangles, each ${s} cm by ${nS(s / 2)} cm. They won’t make a square.`], ["No cuts. Push them together", `That makes a rectangle, ${2 * s} cm by ${s} cm.`]]), stV:v => W({ p:v === "a" ? 1 : 0 }), fin:() => W({ p:1 }) });
    add("sd", "One big square", "Its area first, then its side.", { dur:2600, st0:W({ p:2, al:cmA(B), sl:"?" }), ask:askD(`Now the area is ${B} cm². How long is its side?`, [[rCm(B), Yes(`${H(`√{${B}} × √{${B}} = ${B}`)}. That is about ${about(c, 1)} cm.`)], [cmL(2 * s), `A square with sides of ${2 * s} cm has an area of ${vs(4 * A)} cm².`], [cmL(A), `That is half of ${B}. ${A} × ${A} = ${vs(A * A)}.`], [cmL(s), `That is the side of a small square.`]]), stV:v => W({ p:2, al:cmA(B), sl:v === "a" ? sL(B) : "?" }), fin:() => W({ p:2, al:cmA(B), sl:sL(B) }), w:[LINE(`Side: ${rCm(B)}`, { gate:"sd", ans:true }), LINE(`About ${about(c, 1)} cm`, { gate:"sd" })] });
    add("dg", "Where was that length?", "Go back to the cuts.", { dur:2200, st0:W({ p:1, a1:null }), ask:askD(`Where was a length of ${rCm(B)} in the small squares?`, [["From corner to corner", Yes(`each side of the big square was a cut. So a square with sides of ${s} cm is exactly ${H(`√{${B}} cm`)} from corner to corner.`)], ["Along a side", `Each side is ${s} cm.`], ["All the way round", `That is ${4 * s} cm.`]]), stV:v => W({ p:1, a1:null, dg:v === "a" ? sL(B) : null }), fin:() => W({ p:1, a1:null, dg:sL(B) }) });
    if(set.what) add("nxt", "Another pair", "Double the area, then find the side.", { st0:W({ p:1, a1:null, dg:sL(B) }), ask:askD(`Two squares with sides of ${s + 1} cm make one big square. How long is its side?`, [[rCm(2 * (s + 1) * (s + 1)), Yes(`${(s + 1) * (s + 1)} + ${(s + 1) * (s + 1)} = ${2 * (s + 1) * (s + 1)}.`)], [cmL(2 * (s + 1)), `Then its area would be ${vs(4 * (s + 1) * (s + 1))} cm²: four small squares.`], [rCm((s + 1) * (s + 1) * 4 - (s + 1) * (s + 1)), `That is three small squares.`]]) });
  }
  function stTms(add, q, R, set){
    const { s, A } = R, m = q.m, M = m * m, B = s * m, g = o => gr(q, { wd:B, rs:s, s:B }, Object.assign({ sb:"?", al:cmA(M * A), rt:{ w:s, h:s, al:cmA(A), sb:cmL(s) } }, o));
    add("tms", "Area to side", "How many go along one side?", { st0:g({}), ask:askD(`The big square has ${M} times the area. How many times as long are its sides?`, [[`${m} times`, Yes(`${m} rows of ${m} make ${M}.`)], [`${M} times`, `Then the area would be ${M} × ${M} = ${M * M} times as much.`], [m === 2 ? "8 times" : "3 cm more, not 3 times", m === 2 ? "Then the area would be 64 times as much." : `${s} + 3 = ${s + 3}, and ${s + 3} × ${s + 3} = ${(s + 3) * (s + 3)}, not ${M * A}.`]]), stV:v => g(v === "a" ? { blk:{ d:s, k:m } } : {}), fin:() => g({ blk:{ d:s, k:m } }), w:[LINE(`Area: ${M} times as much`), LINE(`Sides: ${m} times as long`, { gate:"tms", ans:true })] });
    add("sd", "Its side", "Check it by squaring.", { st0:g({ blk:{ d:s, k:m } }), ask:askD("So how long is a side of the big square?", [[cmL(B), Yes(`${B} × ${B} = ${B * B}, and ${M} × ${A} = ${B * B}.`)], [cmL(M * s), `${M * s} × ${M * s} = ${vs(M * s * M * s)}, not ${B * B}.`], [cmL(n9(B * B / 2)), `That is half of ${B * B}.`], [cmL(B + s), `${B + s} × ${B + s} = ${vs((B + s) * (B + s))}, not ${B * B}.`]]), stV:v => g(v === "a" ? { sb:cmL(B) } : { blk:{ d:s, k:m } }), fin:() => g({ sb:cmL(B) }), w:[LINE(H(`√{${B * B}} = ${B}`), { gate:"sd" })] });
    add("dbl", "What if it only doubles?", "Two small squares, made into one.", { st0:g({ sb:cmL(B) }), ask:askD("Another square has only twice the area of the small one. Its sides are…", [["longer, but not twice as long", Yes("about 1.4 times as long, because 1.4 × 1.4 = 1.96. That is nearly 2.")], ["twice as long", "Sides twice as long give 4 times the area."], ["1 cm longer", `${s + 1} × ${s + 1} = ${(s + 1) * (s + 1)}. Twice the area is ${2 * A}.`]]), stV:v => v === "a" ? g({ s:s * Math.SQRT2, sb:sL(2 * A), al:cmA(2 * A) }) : g({ sb:cmL(B) }) });
  }

  /* ---------------- 3: tilted squares ---------------- */
  const dt = (q, R, o) => { const { a, b } = R, n = a + b, x = n < 5 ? 2 : 1; return Object.assign({ m:"dt", nx:n + 2 * x, ny:n + (n < 9 ? 1 : 0), ox:b + x, oy:0, a, b, nd:5.4, gl:q.l === "sweet" || S.set.cell }, o); };
  const isH = v => Math.abs(v - .5) < 1e-9 ? "half a square centimetre" : cmA(v);
  function steps3(add, q, R, set){ (q.k === "mid" ? stMid : stTl)(add, q, R, set); }
  function stTl(add, q, R, set){
    const { a, b, n, box, T, A, d } = R, wd = q.k === "wd", hid = () => wd && S.shw !== qKey, D = o => dt(q, R, Object.assign({ sq:!hid() }, hid() ? { dots:false } : {}, o)), ba = cmA(box), t4 = n9(4 * T), whole = perf(A), root = Math.sqrt(A), lo = Math.floor(root), sd = sL(A), T2 = cmA(T);
    const AX = `${cA(a)} across`, UX = `${cU(b)} up`, tlS = T2, shC = wd ? `<div class="ovBtns bBtn">${chip("shw", 1, "Show the picture")}</div>` : "", askW = (s0, L) => { const K = askD(s0, L); if(wd){ const q0 = noOrph(KS(s0)); Object.defineProperty(K, "q", { get:() => q0 + (true ? "" : shC), set(){}, enumerable:true }); } return K; };
    if(wd) add("sk", "Draw it first", "Dots, or a sketch. Then put a square around it.", { st0:() => D({ ru:1 }), ask:askW(`On paper, draw a side that goes ${AX} and ${UX}. Then draw an upright square around the whole thing. How long are the sides of that upright square?`, [[cmL(n), Yes(`each of its sides is made of ${a} and ${b}.`)], [cmL(a), "The whole square has to fit inside. It sticks out past that."], [cmL(a * b), "Along one side you add the two lengths. You don’t multiply."], [cmL(Math.max(a, b) + n), "That is more than it needs."]]), stV:v => D(v === "a" ? { ru:1, bx:1, bs:cmL(n) } : { ru:1 }), fin:() => D({ ru:1, bx:1, bs:cmL(n), ba }), w:[LINE(`Around it: ${n} cm by ${n} cm, ${ba}`, { gate:"sk" })] });
    else {
      add("cn", "Can you count its side?", "Look along the slanted side.", { st0:D({ ru:1 }), ask:askD(`One side goes ${AX} and ${UX}. How long is that side?`, [["We can’t tell yet", Yes("the dots are 1 cm apart across and up, but not along a slant. We’ll find its area first.")], [cmL(a), `That is only how far across it goes. It goes up as well.`], [cmL(n), `That is ${a} across and then ${b} up: the long way round. The slanted side is shorter.`], [cmL(b), "That is only how far up it goes."]]), w:[] });
      add("bx", "Put a square around it", "An upright square is easy to measure.", { st0:D({ ru:1, bx:1 }), ask:askD("Here is an upright square around it. What is the area of the upright square?", [[ba, Yes(`each side is ${a} + ${b} = ${n} cm, and ${H(`${n}^2 = ${box}`)}.`)], [cmA(a * a + b * b), `Its sides are ${a} + ${b} = ${n} cm. Square the ${n}.`], [cmA(4 * n), `That is ${n} + ${n} + ${n} + ${n}, the distance all the way round.`], [cmA(2 * n), `That is ${n} + ${n}. Square the ${n}.`]]), stV:v => D(v === "a" ? { ru:1, bx:1, bs:cmL(n), ba } : { ru:1, bx:1, bs:cmL(n) }), fin:() => D({ ru:1, bx:1, bs:cmL(n), ba }), w:[LINE(`Around it: ${n} cm by ${n} cm, ${ba}`, { gate:"bx" })] });
    }
    const B1 = o => D(Object.assign({ ru:1, bx:1, bs:cmL(n), ba }, o));
    add("tr", "One corner", "It is half of something easy.", { st0:() => B1(wd ? {} : { tr:1, rc:1 }), ask:askW(wd ? `Each corner is a triangle, ${cA(a)} by ${cU(b)}. What is the area of one of them?` : `Four corners are left over. Each one is a triangle, ${cA(a)} by ${cU(b)}. What is the area of one?`, [[T2, Yes(`it is half of a ${a} by ${b} rectangle: half of ${a * b}.`)], [cmA(a * b), `That is the whole ${a} by ${b} rectangle. The triangle is half of it.`], [cmA(n), `That is ${a} + ${b}. Multiply to find an area.`], [cmA(n9(T / 2)), "That is half of the triangle."], [cmA(a * b + 1), "Count the rectangle again."]]), stV:v => B1(v === "a" ? { tr:1, rc:1, tl:tlS } : { tr:1, rc:1 }), fin:() => B1({ tr:1, tl:tlS }), w:[LINE(`Four corners: 4 × ${nS(T)} = ${nS(t4)} cm²`, { gate:"tr" })] });
    add("tk", "Take them away", "All four of them.", { st0:() => B1({ tr:1, tl:tlS }), ask:askW("Take the four corners away. What is the area of the tilted square?", [[cmA(A), Yes(`${box} ${MINUS} ${nS(t4)} = ${A}.`)], [cmA(n9(box - T)), "That takes away only one corner."], [cmA(n9(box - 8 * T) > 0 ? box - 8 * T : n9(box - 2 * T)), box - 8 * T > 0 ? "That takes away four whole rectangles. Each corner is only half of one." : "That takes away only two corners."], [cmA(t4), "That is the four corners. What is left?"]]), stV:v => D(v === "a" ? { sq:true, bx:1, tr:1, tl:tlS, out:1, al:cmA(A) } : { ru:1, bx:1, bs:cmL(n), ba, tr:1, tl:tlS }), fin:() => D({ sq:true, bx:1, tr:1, out:1, al:cmA(A) }), w:[LINE(H(`${box} ${MINUS} ${nS(t4)} = ${A}`), { gate:"tk" }), LINE(`Area: ${A} cm²`, { gate:"tk", ans:true })] });
    add("sd", "Now its side", "You know the area. What do you ask?", { st0:() => D({ sq:true, al:cmA(A), sl:"?" }), ask:askD(`The area is ${A} cm². So how long is its side?`, whole ? [[cmL(root), Yes(`exactly, because ${root} × ${root} = ${A}. It doesn’t follow the dots, and it is still a whole number.`)], [cmL(n), `That is ${a} + ${b}, the long way round. ${n} × ${n} = ${box}, not ${A}.`], [cmL(n9(A / 2)), `${cc2(n9(A / 2))}. That is half of ${A}.`]] : [[rCm(A), Yes(`which number times itself is ${A}? It is between ${lo} and ${lo + 1}: about ${about(root, 1)} cm.`)], [cmL(A), `The ${A} is an area. A square with sides of ${A} cm is much bigger.`], [cmL(n), `That is ${a} + ${b}, the long way round. ${n} × ${n} = ${box}, not ${A}.`], [cmL(n9(A / 2)), `${cc2(n9(A / 2))}. That is half of ${A}.`]]), stV:v => D({ sq:true, al:cmA(A), sl:v === "a" ? sd : "?" }), fin:() => D({ sq:true, al:cmA(A), sl:sd }), w:[LINE(`Side: ${rCm(A)}${whole ? "" : `, about ${about(root, 1)} cm`}`, { gate:"sd", ans:true })] });
    if(set.oth) add("ot", "Check it another way", "Each corner swings in, half a turn about the middle of a side.", { dur:2600, st0:() => D({ sq:true, bx:1, tr:1, sw:1, tl:tlS, md:d ? "?" : null }), ask:askD(`The four corners fit inside the tilted square. What is left in the middle?`, d ? [[`A ${d} by ${d} square`, Yes(`its side is ${Math.max(a, b)} ${MINUS} ${Math.min(a, b)} = ${d} cm. And ${nS(t4)} + ${d * d} = ${A}, the same as before.`)], ["Nothing", "Look in the middle. There is a gap."], [`A ${Math.min(a, b) === d ? Math.max(a, b) : Math.min(a, b)} by ${Math.min(a, b) === d ? Math.max(a, b) : Math.min(a, b)} square`, `Its side is what is left of ${Math.max(a, b)} when you take away ${Math.min(a, b)}.`]] : [["Nothing", Yes(`the four corners fill it: 4 × ${nS(T)} = ${A}.`)], ["A 1 by 1 square", "Look in the middle. The four corners meet."], [`A ${a === 1 ? 2 : a} by ${a === 1 ? 2 : a} square`, "Look in the middle. The four corners meet."]]), stV:() => D({ sq:true, bx:1, tr:1, sw:1, tl:tlS, md:d ? cmA(d * d) : null }), fin:() => D({ sq:true, bx:1, tr:1, sw:1, tl:tlS, md:d ? cmA(d * d) : null }), w:[chkL(H(d ? `${nS(t4)} + ${d * d} = ${A}` : `4 × ${nS(T)} = ${A}`), { gate:"ot" })] });
    if(set.what && !wd){ const a2 = b + (a === b ? 1 : 0), b2 = a, A2 = a2 * a2 + b2 * b2; if(a !== b) add("tu", "Lean it the other way", "Which lengths have changed?", { st0:() => D({ al:cmA(A) }), ask:askD(`Now a side that goes ${cA(b)} across and ${cU(a)} up. Is its area bigger, smaller or the same?`, [["The same", Yes(`it has the same square around it, and the same four corners. It leans the other way.`)], ["Bigger", "What are the sides of the upright square around it?"], ["Smaller", "What are the sides of the upright square around it?"]]), stV:v => v === "a" ? dt(q, { a:b, b:a }, { al:cmA(A), bx:1, nx:dt(q, R, {}).nx, ox:a + (n < 5 ? 2 : 1) }) : D({ al:cmA(A) }) }); void A2; }
  }
  function stMid(add, q, R, set){
    const { a, b, T, A, d } = R, D = o => dt(q, R, Object.assign({ dots:false, tr:1, sw:1, md:"?" }, o)), t4 = n9(4 * T), root = Math.sqrt(A), whole = perf(A), T2 = cmA(T);
    add("md", "The square in the middle", `Look at one ${a} cm side.`, { st0:D({ ri:1 }), ask:askD(`Four triangles, each ${cA(a)} by ${cU(b)}, fit round a square. How long is a side of the square in the middle?`, [[cmL(d), Yes(`one triangle’s ${a} cm side lies along the next triangle’s ${b} cm side and a side of the middle square: ${a} ${MINUS} ${b} = ${d}. Its area is ${d} × ${d} = ${d * d} cm².`)], [cmL(b), `That is the ${b} cm side of a triangle.`], [cmL(a + b), `That is ${a} + ${b}. The side of the middle square is shorter than ${a} cm.`], [cmL(a), `That is the ${a} cm side of a triangle.`]]), stV:v => D(v === "a" ? { ri:1, md:cmA(d * d) } : { ri:1 }), fin:() => D({ ri:1, md:cmA(d * d) }), w:[LINE(`Middle: ${d} cm by ${d} cm, ${cmA(d * d)}`, { gate:"md" })] });
    add("tr", "One triangle", "Half of a rectangle.", { st0:D({ ri:1, md:cmA(d * d) }), ask:askD("What is the area of one triangle?", [[T2, Yes(`half of ${a} × ${b}.`)], [cmA(a * b), `That is the whole ${a} by ${b} rectangle.`], [cmA(a + b), `That is ${a} + ${b}. Multiply to find an area.`], [cmA(4 * T), "That is all four of them."]]), stV:v => D(v === "a" ? { md:cmA(d * d), tl:T2 } : { ri:1, md:cmA(d * d) }), fin:() => D({ md:cmA(d * d), tl:T2 }), w:[LINE(`Four triangles: 4 × ${nS(T)} = ${nS(t4)} cm²`, { gate:"tr" })] });
    add("tk", "Put it together", "Five pieces.", { st0:D({ md:cmA(d * d), tl:T2 }), ask:askD("What is the area of the whole square?", [[cmA(A), Yes(`${nS(t4)} + ${d * d} = ${A}.`)], [cmA(n9(T + d * d)), "That has only one triangle in it."], [cmA(t4), "That leaves out the middle."], [cmA(n9(8 * T + d * d)), "That uses whole rectangles. Each triangle is half of one."]]), w:[LINE(H(`${nS(t4)} + ${d * d} = ${A}`), { gate:"tk" }), LINE(`Area: ${A} cm²`, { gate:"tk", ans:true })] });
    add("sd", "Its side", "It is the slanted side of a triangle.", { st0:D({ md:cmA(d * d), tl:T2, sl:"?" }), ask:askD(`So how long is a side of the whole square?`, [[whole ? cmL(root) : rCm(A), Yes(whole ? `${root} × ${root} = ${A}.` : `about ${about(root, 1)} cm. It is also the slanted side of a triangle that is ${a} cm by ${b} cm.`)], [cmL(a + b), `That is ${a} + ${b}. ${a + b} × ${a + b} = ${(a + b) * (a + b)}, not ${A}.`], [cmL(n9(A / 4)), `${A} ÷ 4 is for the distance all the way round.`], [cmL(A), `The ${A} is an area.`]]), stV:v => D({ md:cmA(d * d), tl:T2, sl:v === "a" ? sL(A) : "?" }), fin:() => D({ md:cmA(d * d), tl:T2, sl:sL(A) }), w:[LINE(`Side: ${rCm(A)}`, { gate:"sd", ans:true })] });
    if(set.oth) add("ot", "Check it another way", "Swing the triangles out.", { dur:2600, st0:dt(q, R, { dots:false, bx:1, bs:cmL(a + b), tr:1, tl:T2, al:cmA(A) }), ask:askD("The triangles swing out to the corners of an upright square. What is the area of the upright square?", [[cmA((a + b) * (a + b)), Yes(`${a + b} × ${a + b}. And ${(a + b) * (a + b)} ${MINUS} ${nS(t4)} = ${A}, the same as before.`)], [cmA(A), "That is the tilted square inside it."], [cmA(4 * (a + b)), "That is the distance all the way round."]]), stV:v => dt(q, R, { dots:false, bx:1, bs:cmL(a + b), tr:1, tl:T2, al:cmA(A), ba:v === "a" ? cmA((a + b) * (a + b)) : null }), fin:() => dt(q, R, { dots:false, bx:1, bs:cmL(a + b), tr:1, tl:T2, al:cmA(A), ba:cmA((a + b) * (a + b)) }), w:[chkL(H(`${(a + b) * (a + b)} ${MINUS} ${nS(t4)} = ${A}`), { gate:"ot" })] });
  }

  /* ---------------- 4: which can you make? ---------------- */
  /* the dots for a hunt: 9 by 8 of them where squares are taken apart, 8 by 7 where they are collected */
  const HG = { get nx(){ return S.set.tab === 3 ? 8 : 7; }, get ny(){ return S.set.tab === 3 ? 7 : 6; } }, hd = o => Object.assign({ m:"dt", nx:HG.nx, ny:HG.ny, mr:2.6, gl:S.q.l === "sweet" || S.set.cell }, o);
  /* a square that fits on the hunting dots, in the middle */
  const place = (a, b, nx, ny) => ({ a, b, ox:clamp(Math.floor((nx - a - b) / 2) + b, b, nx - a), oy:clamp(Math.floor((ny - a - b) / 2), 0, ny) });
  const at0 = (a, b) => { const n = a + b, nx = Math.max(HG.nx, n), ny = Math.max(HG.ny, n); return Object.assign({ m:"dt", nx, ny, nd:S.q.k === "pat" ? 5.4 : 3.6, gl:S.q.l === "sweet" || S.set.cell }, place(a, b, nx, ny)); };
  const areaD = f => f.a * f.a + f.b * f.b, seenD = f => S.set.liv || f.seen === `${f.a},${f.b}`, dtH = (f, o) => hd(Object.assign({ a:f.a, b:f.b, ox:f.ox, oy:f.oy, ru:1, hd:true, al:seenD(f) ? cmA(areaD(f)) : "?" }, o));
  const dtB = (f, msg, go, btns) => `${stepr("da", `<span class="cA">Across</span>`, f.a, !fitAB(f.a - 1, f.b), !fitAB(f.a + 1, f.b))}${stepr("db", `<span class="cU">Up</span>`, f.b, !fitAB(f.a, f.b - 1), !fitAB(f.a, f.b + 1))}${f.msg ? MSG(f.msg) : msg ? TIP(msg) : ""}<div class="ovBtns bBtn">${seenD(f) ? "" : chip("see", 1, "Show its area")}${go ? chip("dgo", 1, go, " go") : ""}${btns || ""}</div>`;
  const fitAB = (a, b) => a >= 0 && b >= 0 && a + b >= 1 && a + b <= HG.ny;
  const tabP = L => `<table class="prT"><tr><th class="cA">Across</th><th class="cU">Up</th><th class="cS">Area</th></tr>${L.map(z => `<tr><td class="cA">${z[0]}</td><td class="cU">${z[1]}</td><td>${z[2] == null ? z[0] * z[0] + z[1] * z[1] : z[2]}</td></tr>`).join("")}</table>`;
  const gotOf = (lo, hi) => { const g = {}; for(let v = lo; v <= hi; v++){ const w = ways(v)[0]; if(w) g[v] = w; } return g; };
  const RULE = "Square how far across. Square how far up. Add them.";
  function steps4(add, q, R, set){ ({ mk:stMk, all:stAll, pat:stPat, can:stCan, two:stTwoW })[q.k](add, q, R, set); }
  function stMk(add, q, R, set){
    const { T, W } = R, [a, b] = W[0], P = o => Object.assign(at0(a, b), { ru:1, al:cmA(T) }, o), WR = { 2:[[2, 1], [2, 0]], 5:[[3, 1], [2, 2]], 8:[[3, 1], [2, 1]], 10:[[3, 2], [2, 2]], 13:[[3, 3], [4, 1]] }[T] || [[a + 1, b], [a, b + 1]], X = T <= 5 ? { r:3, o:[[2, [1, 1]], [4, [2, 0]]] } : { r:6, o:[[5, [2, 1]], [9, [3, 0]]] };
    add("mk", `Make ${T} cm²`, "It doesn’t have to be upright.", { hands:true, sl:{ id:"mk", k:"dt" }, st0:() => dtH(fdOf("mk", Object.assign(place(1, 0, HG.nx, HG.ny), { got:{} }))), ask:handAsk("mk", `Make a square with an area of ${T} cm².`, () => { const f = fdOf("mk", Object.assign(place(1, 0, HG.nx, HG.ny), { got:{} })); return `Drag the corner from dot to dot. Make a square with an area of <b>${T} cm²</b>.${dtB(f, "Drag the purple ring, or press − and +.", "That’s it")}`; }, `${acr(a, b)} has an area of ${T} cm².`), stV:() => P({}), fin:() => P({}), w:[LINE(`Area: ${T} cm²`), LINE(acr(a, b), { gate:"mk", ans:true })] });
    add("ck", "Is it really?", "Take the four corners away.", { st0:P({ bx:1, bs:cmL(a + b), ba:cmA((a + b) * (a + b)), tr:1, tl:cmA(n9(a * b / 2)) }), ask:askD(`The upright square around it is ${a + b} by ${a + b}. Each corner is half of a ${a} by ${b} rectangle. Which sum gives the area?`, [[H(`${(a + b) * (a + b)} ${MINUS} 4 × ${nS(n9(a * b / 2))}`), Yes(`that is ${T}.`)], [H(`${(a + b) * (a + b)} ${MINUS} ${nS(n9(a * b / 2))}`), "That takes away only one corner. There are four."], [H(`${(a + b) * (a + b)} ${MINUS} 4 × ${a * b}`), "Each corner is only half of a rectangle."]]), stV:v => v === "a" ? P({ bx:1, tr:1, out:1 }) : P({ bx:1, bs:cmL(a + b), ba:cmA((a + b) * (a + b)), tr:1, tl:cmA(n9(a * b / 2)) }), fin:() => P({ bx:1, tr:1, out:1 }), w:[LINE(H(`${(a + b) * (a + b)} ${MINUS} ${nS(2 * a * b)} = ${T}`), { gate:"ck" })] });
    add("up", "Upright squares only", "No leaning this time.", { st0:at0(3, 0), ask:askD("If every square has to be upright, with its corners on dots, which areas can you make?", [["1, 4, 9, 16, …", Yes("the square numbers. To make any others, the square has to lean.")], ["1, 2, 3, 4, …", "Try 2. No whole number times itself makes 2."], ["2, 4, 6, 8, …", "A side of 1 makes 1, and a side of 3 makes 9."]]), stV:v => Object.assign(at0(3, 0), { al:v === "a" ? cmA(9) : null, ru:v === "a" ? 1 : 0 }) });
    if(set.what) add("nx", "One can’t be made", "Try them on dot paper.", { st0:P({}), ask:askD("One of these areas can’t be made on dots, even with a square that leans. Which one?", [[cmA(X.r), Yes("you can look for it, but it isn’t there. The Mild questions find out which ones can be made, and why.")]].concat(X.o.map(([v, z]) => [cmA(v), `${acr(z[0], z[1])} makes ${v}.`]))), stV:v => { const z = v === "b" ? X.o[0] : v === "c" ? X.o[1] : null; return z ? Object.assign(at0(z[1][0], z[1][1]), { al:cmA(z[0]), ru:1 }) : P({}); } });
    void WR;
  }
  const huntT = (f, R) => R.L.filter(v => f.got[v]).length;
  function stAll(add, q, R, set){
    const { lo, hi } = q, { L, no } = R, f0 = () => fdOf("hunt", Object.assign(place(1, 0, HG.nx, HG.ny), { got:lo === 1 && S.set.liv ? { 1:[1, 0] } : {} })), ch = o => Object.assign({ lo, hi, got:gotOf(lo, hi) }, o), end = (z, o) => Object.assign(at0(z[0], z[1]), { ru:1, al:cmA(z[0] * z[0] + z[1] * z[1]), ch:ch(o) }), EX = lo === 1 ? [[2, 1], [3, 1], [2, 2]] : [[3, 2], [4, 1], [4, 2]], e0 = EX[1], e1 = lo === 1 ? [3, 2] : [5, 1], A1 = e1[0] * e1[0] + e1[1] * e1[1], bad = no[no.length - 1], X = lo === 1 ? 7 : 19;
    add("hunt", `Which ones, ${lo} to ${hi}?`, "Work in teams. Every new area is kept.", { hands:true, sl:{ id:"hunt", k:"dt" }, st0:() => { const f = f0(), A = areaD(f); return dtH(f, { ch:{ lo, hi, got:f.got, on:seenD(f) && A >= lo && A <= hi ? A : null } }); }, ask:handAsk("hunt", `Which areas from ${lo} to ${hi} can you make?`, () => { const f = f0(), n = huntT(f, R); return `Drag the corner from dot to dot. Which areas from ${lo} to ${hi} can you make?${dtB(f, `${n} so far.`, "That’s all of them")}`; }, `${listAnd(L.map(String))}.`), stV:() => end(e0, { no:true }), fin:() => end(e0, { no:true }), w:[LINE(`Can be made: ${L.join(", ")}`, { gate:"hunt", ans:true }), LINE(`Can’t be made: ${no.join(", ")}`, { gate:"hunt" })] });
    add("pat", "Across, up and area", "Look down each column.", { st0:end(e0, { no:true }), ask:askD(`${tabP(EX)}What do you do with across and up to get the area?`, [["Square each one, then add", Yes(`${EX.map(([a, b]) => `${a * a} + ${b * b} = ${a * a + b * b}`).join(", ")}.`)], ["Add them, then square", `${EX[0][0]} + ${EX[0][1]} = ${EX[0][0] + EX[0][1]}, and ${EX[0][0] + EX[0][1]} squared is ${Math.pow(EX[0][0] + EX[0][1], 2)}. That is the upright square around it.`], ["Multiply them, then double", `${EX[0][0]} × ${EX[0][1]} × 2 = ${2 * EX[0][0] * EX[0][1]}, not ${EX[0][0] * EX[0][0] + EX[0][1] * EX[0][1]}.`]]), w:[LINE(H(`${e0[0]}^2 + ${e0[1]}^2 = ${e0[0] * e0[0] + e0[1] * e0[1]}`), { gate:"pat" }), SENT(RULE, { gate:"pat" })] });
    add("try", "Does it work again?", "Say it first. Then look.", { st0:Object.assign(at0(e1[0], e1[1]), { ru:1, al:"?", ch:ch({ no:true }) }), ask:askD(`${acr(e1[0], e1[1])}. What will its area be?`, [[cmA(A1), Yes(`${e1[0] * e1[0]} + ${e1[1] * e1[1]}. The square around it says the same: ${Math.pow(e1[0] + e1[1], 2)} ${MINUS} ${2 * e1[0] * e1[1]} = ${A1}.`)], [cmA(Math.pow(e1[0] + e1[1], 2)), "That is the upright square around it."], [cmA(2 * (e1[0] + e1[1])), "That doubles each one. Square them."]]), stV:v => Object.assign(at0(e1[0], e1[1]), { ru:1, al:v === "a" ? cmA(A1) : "?", ch:ch({ no:true }) }), fin:() => Object.assign(at0(e1[0], e1[1]), { ru:1, al:cmA(A1), ch:ch({ no:true }) }) });
    add("why", `Why can’t you make ${X}?`, "Which square numbers could you use?", { st0:end(e0, { no:true }), ask:askD(`Why can’t a square on dots have an area of ${X} cm²?`, [[`No two square numbers add up to ${X}`, Yes(lo === 1 ? `0, 1 and 4 are the only ones small enough, and ${[0, 1, 4].map(v => `${v} needs ${X - v}`).join(", ")}.` : `0, 1, 4, 9 and 16 are the only ones small enough, and ${[0, 1, 4, 9, 16].map(v => `${v} needs ${X - v}`).join(", ")}.`)], [`${X} is an odd number`, `${lo === 1 ? "5 is odd, and 2 across, 1 up makes it" : "13 is odd, and 3 across, 2 up makes it"}.`], ["The dots don’t go far enough", `A bigger sheet only makes bigger squares.`]]) });
    if(set.what) add("nx", "What comes next?", "Try two square numbers.", { st0:end(e0, { no:true }), ask:askD(`After ${hi}, what is the next area that can be made?`, [[cmA(nextM(hi)), Yes(`${wayW(nextM(hi))}.`)], ...[1, 2, 3, 4, 5].map(i => hi + i).filter(v => v !== nextM(hi)).slice(0, 2).map(v => [cmA(v), makeable(v) ? `It can be made, but ${nextM(hi)} comes first.` : `No two square numbers add up to ${v}.`])]) });
    void bad;
  }
  const wayW = N => { const [a, b] = ways(N)[0]; return b ? `${a * a} + ${b * b} = ${N}, so ${pr(a, b)}` : `${a} × ${a} = ${N}, so ${pr(a, 0)}`; };
  function stPat(add, q, R, set){
    const { a, b, n, box, T, A } = R, ch = o => Object.assign({ lo:1, hi:20, got:gotOf(1, 20), no:true }, o), end = o => Object.assign(at0(3, 2), { ru:1, al:cmA(13), ch:ch({}) }, o), P = o => Object.assign(at0(a, b), { ru:1, al:"?" }, o), sm = [17, 18, 20, 10, 13, 5].find(v => v !== A), sw = ways(sm)[0], t4 = n9(4 * T);
    add("pat", "Across, up and area", "Test your rule on every row.", { st0:end({}), ask:askD(`${tabP([[2, 1], [3, 1], [3, 2], [4, 1]])}What do you do with across and up to get the area?`, [["Square each one, then add", Yes("4 + 1 = 5, 9 + 1 = 10, 9 + 4 = 13 and 16 + 1 = 17.")], ["Add them, then square", "3 + 2 = 5, and 5 squared is 25. That is the upright square around it."], ["Multiply them, then double", "3 × 2 × 2 = 12, not 13."]]), w:[SENT(RULE, { gate:"pat" })] });
    add("use", "Use it", "Square each one first.", { st0:P({}), ask:askD(`${acr(a, b)}. What is the area?`, [[cmA(A), Yes(`${a * a} + ${b * b} = ${A}.`)], [cmA(box), `That is ${n} squared: the upright square around it.`], [cmA(2 * n), `That is ${2 * a} + ${2 * b}. Square them. Don’t double them.`], [cmA(a * b), `That is a ${a} by ${b} rectangle.`]]), stV:v => P(v === "a" ? { al:cmA(A) } : {}), fin:() => P({ al:cmA(A) }), w:[LINE(H(`${a}^2 + ${b}^2 = ${a * a} + ${b * b}`), { gate:"use" }), LINE(`Area: ${A} cm²`, { gate:"use", ans:true })] });
    if(set.oth) add("ck", "Check it another way", "The upright square, less its corners.", { st0:P({ al:cmA(A), bx:1, bs:cmL(n), tr:1, tl:cmA(T) }), ask:askD(`The square around it is ${n} by ${n}. How much do the four corners take away?`, [[cmA(t4), Yes(`${box} ${MINUS} ${nS(t4)} = ${A}. Both ways agree.`)], [cmA(T), "That is one corner."], [cmA(8 * T), `Each corner is half of a ${a} by ${b} rectangle.`]]), stV:v => P(v === "a" ? { al:cmA(A), bx:1, bs:cmL(n), ba:cmA(box), tr:1, tl:cmA(T), out:1 } : { al:cmA(A), bx:1, bs:cmL(n), tr:1, tl:cmA(T) }), fin:() => P({ al:cmA(A), bx:1, bs:cmL(n), ba:cmA(box), tr:1, out:1 }), w:[chkL(H(`${box} ${MINUS} ${nS(t4)} = ${A}`), { gate:"ck" })] });
    add("sd", "Its side", "Area to side.", { st0:P({ al:cmA(A), sl:"?" }), ask:askD("How long is its side, exactly?", [[perf(A) ? cmL(Math.sqrt(A)) : rCm(A), Yes(perf(A) ? `${Math.sqrt(A)} × ${Math.sqrt(A)} = ${A}.` : `about ${about(Math.sqrt(A), 1)} cm.`)], [cmL(n), `That is ${a} across and then ${b} up: the long way round.`], [cmL(A), `The ${A} is an area.`]]), stV:v => P({ al:cmA(A), sl:v === "a" ? sL(A) : "?" }), fin:() => P({ al:cmA(A), sl:sL(A) }), w:[LINE(`Side: ${perf(A) ? cmL(Math.sqrt(A)) : rCm(A)}`, { gate:"sd" })] });
    add("bak", "Backwards", "Which two square numbers?", { st0:end({ al:null, ch:ch({ on:sm }), a:0, b:0, ru:0 }), ask:askD(`How far across and up is a square with an area of ${sm} cm²?`, [[pr(sw[0], sw[1]), Yes(`${sw[0] * sw[0]} + ${sw[1] * sw[1]} = ${sm}.`)], ...bakX(sm, sw)]), stV:v => v === "a" ? Object.assign(at0(sw[0], sw[1]), { ru:1, al:cmA(sm), ch:ch({ on:sm }) }) : end({ al:null, ch:ch({ on:sm }), a:0, b:0, ru:0 }) });
    if(set.what) add("alw", "Every time?", "How could we be sure?", { st0:P({ al:cmA(A) }), ask:askD("The rule has worked for every square we tried. Can we be sure that it always works?", [["Not yet. We need a reason", Yes("trying more squares only gives more examples. Squares on the Sides, the next tool, shows why.")], ["Yes, we tried enough", "There could be one that we haven’t tried."], ["No, it is a coincidence", "It has worked for every one so far. There may be a reason."]]) });
  }
  const bakX = (N, w) => { const [a, b] = w, o = [[a * a, b * b, `Those are the squares. The sides are ${a} and ${b}.`]], c = [[a, b + 1], [a + 1, b], [a - 1, b + 1]].find(z => z[0] * z[0] + z[1] * z[1] !== N && !(z[0] === a * a && z[1] === b * b)); o.push([c[0], c[1], `${c[0] * c[0]} + ${c[1] * c[1]} = ${c[0] * c[0] + c[1] * c[1]}, not ${N}.`]); return o.map(z => [pr(z[0], z[1]), z[2]]); };
  function stCan(add, q, R, set){
    const { N, W } = R, yes = W.length > 0, r = Math.floor(Math.sqrt(N)), sqN = []; for(let i = 0; i <= r; i++) sqN.push(i * i); const w = W[0], half = N / 2, m = nextM(N), P = (z, o) => Object.assign(at0(z[0], z[1]), { ru:1, al:cmA(z[0] * z[0] + z[1] * z[1]) }, o), blank = Object.assign(at0(yes ? w[0] : ways(m)[0][0], yes ? w[1] : ways(m)[0][1]), { a:0, b:0, ru:0 }), rest = v => N - v;
    const near = sqN.slice().reverse().filter(v => v && !perf(rest(v)) && rest(v) > 0), nx = near[0], no2 = `${nx} + ${rest(nx)}`, L = sqN.filter(v => v * 2 <= N).reverse(), tb = `<table class="prT"><tr><th>One square</th><th>What is left</th></tr>${sqN.slice().reverse().filter(v => v * 2 >= N).map(v => `<tr><td>${v}</td><td>${rest(v)}${perf(rest(v)) ? " ✓" : ""}</td></tr>`).join("")}</table>`; void L; void half;
    add("can", `Can you make ${N}?`, "Look for two square numbers that add up to it.", { st0:Object.assign({}, blank), ask:askD(`Can a square on dots have an area of ${N} cm²?`, yes ? [[`Yes: ${w[0] * w[0]} + ${w[1] * w[1]}`, Yes(`both are square numbers: ${w[0]} squared and ${w[1]} squared.`)], [`Yes: ${no2}`, `${rest(nx)} isn’t a square number.`], ["No", `Take away ${w[0] * w[0]}. What is left?`]] : [["No", Yes(`take away each square number in turn. What is left is never a square number.`)], [`Yes: ${no2}`, `${rest(nx)} isn’t a square number.`], near[1] ? [`Yes: ${near[1]} + ${rest(near[1])}`, `${rest(near[1])} isn’t a square number.`] : ["Yes, with a big enough sheet", "A bigger sheet only makes bigger squares."]]), stV:v => yes && v === "a" ? P(w) : Object.assign({}, blank, { al:null }), fin:() => yes ? P(w) : Object.assign({}, blank, { al:null }), w:yes ? [LINE(H(`${w[0]}^2 + ${w[1]}^2 = ${N}`), { gate:"can", ans:true })] : [LINE(`No two square numbers add up to ${N}.`, { gate:"can", ans:true })] });
    if(yes){
      add("ab", "Across and up", "A length, not an area.", { st0:Object.assign({}, blank, { al:null }), ask:askD(`${H(`${w[0] * w[0]} + ${w[1] * w[1]} = ${N}`)}. How far across and up does its side go?`, [[pr(w[0], w[1]), Yes(`${w[0]} × ${w[0]} = ${w[0] * w[0]}, and ${w[1]} × ${w[1]} = ${w[1] * w[1]}. Up first and then across works too.`)], ...bakX(N, w)]), stV:v => v === "a" ? P(w) : Object.assign({}, blank, { al:null }), fin:() => P(w), w:[LINE(acr(w[0], w[1]), { gate:"ab" })] });
      add("sd", "Its side", "Area to side.", { st0:P(w, { sl:"?" }), ask:askD("How long is its side, exactly?", [[rCm(N), Yes(`about ${about(Math.sqrt(N), 1)} cm.`)], [cmL(w[0] + w[1]), `That is ${w[0]} across and then ${w[1]} up: the long way round.`], [cmL(n9(N / 4)), `${N} ÷ 4 is for the distance all the way round.`]]), stV:v => P(w, { sl:v === "a" ? sL(N) : "?" }), fin:() => P(w, { sl:sL(N) }), w:[LINE(`Side: ${rCm(N)}`, { gate:"sd" })] });
    } else add("all", "How can we be sure?", "Only a few need checking.", { st0:Object.assign({}, blank, { al:null }), ask:askD(`${tb}Why is it enough to check only these?`, [["In any pair, one is at least half", Yes(`the two add up to ${N}, so one of them is ${nS(half)} or more. We have checked every square number from there to ${N}.`)], ["Smaller ones aren’t square numbers", "They are. 1, 4 and 9 are square numbers."], ["It isn’t. Check the small ones too", "If a small one worked, the number that goes with it would be in this table."]]) });
    add("nx", "The next one", "Try each number in turn.", { st0:yes ? P(w) : Object.assign({}, blank, { al:null }), ask:askD(`What is the next area after ${N} that can be made?`, [[cmA(m), Yes(`${wayW(m)}.`)], ...[1, 2, 3, 4, 5].map(i => N + i).filter(v => v !== m).slice(0, 2).map(v => [cmA(v), makeable(v) ? `It can be made, but ${m} comes first.` : `No two square numbers add up to ${v}.`])]), stV:v => v === "a" ? P(ways(m)[0]) : yes ? P(w) : Object.assign({}, blank, { al:null }) });
  }
  function stTwoW(add, q, R, set){
    const { N, W } = R, big = W.reduce((p, z) => z[0] + z[1] > p[0] + p[1] ? z : p, W[0]), D = (z, o) => { const n = big[0] + big[1]; return Object.assign({ m:"dt", nx:n + 2, ny:n, nd:3.6, gl:S.set.cell }, place(z[0], z[1], n + 2, n), { ru:1, al:cmA(N) }, o); }, [u, v] = W, c = [[v[0] - 1, v[1] + 1], [v[0], v[1] + 1], [v[0] + 1, v[1]]].filter(z => z[0] * z[0] + z[1] * z[1] !== N), whole = perf(N), r = Math.sqrt(N);
    add("an", "Another one", "Look for two more square numbers.", { st0:D(u), ask:askD(`${acr(u[0], u[1])} makes ${N} cm². Which other square has an area of ${N} cm²?`, [[pr(v[0], v[1]), Yes(`${v[0] * v[0]} + ${v[1] * v[1]} = ${N}.`)], ...c.slice(0, 2).map(z => [pr(z[0], z[1]), `${z[0] * z[0]} + ${z[1] * z[1]} = ${z[0] * z[0] + z[1] * z[1]}, not ${N}.`])]), stV:x => x === "a" ? D(v) : D(u), fin:() => D(v), w:[LINE(H(`${u[0]}^2 + ${u[1]}^2 = ${N}`)), LINE(H(`${v[0]}^2 + ${v[1]}^2 = ${N}`), { gate:"an", ans:true })] });
    add("sm", "Compare their sides", "They have the same area.", { st0:D(v, { sl:"?" }), ask:askD("What can you say about the sides of the two squares?", [[whole ? `They are both ${r} cm` : `They are both ${H(`√{${N}} cm`)}`, Yes(`squares with the same area have the same side.${whole ? ` So this slanted side is exactly ${r} cm.` : ""} Turn one of them and it fits on the other.`)], ["The one that leans more has a longer side", "Then it would have a bigger area too."], ["You can’t tell", "The areas are the same. What does that say about the sides?"]]), stV:x => D(v, { sl:x === "a" ? sL(N) : "?" }), fin:() => D(v, { sl:sL(N) }), w:[LINE(`Side: ${whole ? cmL(r) : rCm(N)}`, { gate:"sm" })] });
    const O = [25, 50, 65, 85].filter(z => z !== N), t = O[hsh(N) % 3], tw = ways(t); add("mr", "Find two more", "Two ways for one number.", { st0:D(v, { sl:sL(N) }), ask:askD(`${pr(tw[0][0], tw[0][1])} makes ${t} cm². What else does?`.replace(/^./, z => z.toUpperCase()), [[pr(tw[1][0], tw[1][1]), Yes(`${tw[1][0] * tw[1][0]} + ${tw[1][1] * tw[1][1]} = ${t}.`)], ...[[tw[1][0] - 1, tw[1][1] + 1], [tw[1][0], tw[1][1] + 1], [tw[1][0] + 1, tw[1][1]]].filter(z => z[0] * z[0] + z[1] * z[1] !== t).slice(0, 2).map(z => [pr(z[0], z[1]), `${z[0] * z[0]} + ${z[1] * z[1]} = ${z[0] * z[0] + z[1] * z[1]}, not ${t}.`])]) });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const q = S.q, R = S.R, z = Object.assign({}, f0(ST[1].st0), { hd:false }); return q.tab === 2 && q.A ? gr(q, R, { s:R.r, sb:"?", al:cmA(q.A) }) : q.tab === 3 && q.k === "tl" ? dt(q, R, {}) : q.k === "mk" || q.k === "all" ? Object.assign(at0(2, 1), { al:"?", ru:0 }, q.k === "mk" ? { a:0, b:0, al:null } : q.k === "all" ? { ch:{ lo:q.lo, hi:q.hi, got:{} } } : {}) : q.k === "pat" ? Object.assign(at0(q.a, q.b), { ru:1, al:"?" }) : z; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { gr:grS, gn:gnS, tw:twS, dt:dtS }, sameF = (A, B) => A.m === B.m && (A.m === "gr" ? A.wd === B.wd && A.rs === B.rs : A.m === "dt" ? A.nx === B.nx && A.ny === B.ny && !!A.ch === !!B.ch && (A.dots === false) === (B.dots === false) : A.m === "gn" ? A.d === B.d && A.n === B.n : true);
  function drawS(sp, b, A, B, t, o){
    if(!sameF(A, B)){ if(t < 1) M1[A.m](sp, b, Object.assign({}, A, { hd:false }), Object.assign({}, A, { hd:false }), 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }

  /* ---------------- hands: a corner pulled on the grid, or dragged from dot to dot. G.cg and G.dg are the squares under the hand ---------------- */
  function hnd(){ const s = ST[S.step]; if(!s || !atRest()) return null; if(s.sl && S.votes[s.id] == null) return { k:s.sl.k, id:s.id, f:fdOf(s.sl.id) }; if(isS(S.step, "live") && liveOn()) return { k:S.set.tab < 3 ? "gr" : "dt", live:true, f:needLive() }; return null; }
  const moved = () => { REST.clear(); topSig = ""; };
  const stepG = h => h.live ? S.set.tab === 1 ? .5 : h.f.st : 1, topG = h => h.live ? S.set.tab === 1 ? h.f.wd - .5 : wd2(h.f) : S.R.wd;
  function setG(h, v){ const st = stepG(h), s = clamp(n9(Math.round(v / st) * st), h.live && S.set.tab === 1 ? .5 : st, topG(h)); if(s === h.f.s) return; h.f.s = s; h.f.mv = 1; h.f.msg = ""; if(h.f.tr && !h.f.tr.includes(s)) h.f.tr.push(s); moved(); }
  /* the edges of the dots now on the board */
  const edge = () => G.dg ? { lo:G.dg.F.lo, hi:G.dg.F.hi } : { lo:[0, 0], hi:[HG.nx, HG.ny] }, fitsD = (f, a, b, ox, oy) => { const E = edge(); return a >= 0 && b >= 0 && a + b >= 1 && ox - b >= E.lo[0] && ox + a <= E.hi[0] && oy >= E.lo[1] && oy + a + b <= E.hi[1]; };
  function setD(f, a, b, ox, oy){ if(!fitsD(f, a, b, ox, oy)) return false; if(a === f.a && b === f.b && ox === f.ox && oy === f.oy) return true; if(a !== f.a || b !== f.b){ f.msg = ""; f.mv = 1; } f.a = a; f.b = b; f.ox = ox; f.oy = oy; moved(); return true; }
  function keepD(f){ if(!f.got) return; const A = areaD(f); if(seenD(f) && !f.got[A]) f.got[A] = [f.a, f.b]; }
  const inPoly = (p, P) => { let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++) if((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  function whereH(p){
    const h = hnd(), u = G.u; if(!h || S.run) return null; if(h.k === "gr"){ if(!G.cg) return null; const F = G.cg.F, c = [F.X(G.cg.s), F.Y(G.cg.s)]; return dist(p, c) < Math.max(34, u * 1.8) || p[0] > F.x0 && p[0] < c[0] && p[1] < F.y && p[1] > c[1] ? { h, w:"g", off:[c[0] - p[0], c[1] - p[1]] } : null; }
    if(!G.dg) return null; const { F, P } = G.dg, v = F.V(p), r = [Math.round(v[0]), Math.round(v[1])]; if(dist(p, P[1]) < Math.max(26, u * 1.4)) return { h, w:"c", off:[P[1][0] - p[0], P[1][1] - p[1]] }; if(inPoly(p, P)) return { h, w:"m", off:[h.f.ox - v[0], h.f.oy - v[1]] };
    return dist(p, F.P(r[0], r[1])) < F.U * .42 && fitsD(h.f, r[0] - h.f.ox, r[1] - h.f.oy, h.f.ox, h.f.oy) ? { h, w:"t", at:r } : null;
  }
  function handDown(p){ const z = whereH(p); if(!z) return false; if(z.w === "t"){ setD(z.h.f, z.at[0] - z.h.f.ox, z.at[1] - z.h.f.oy, z.h.f.ox, z.h.f.oy); z.w = "c"; z.off = [0, 0]; } S.drag = z; return true; }
  function handMove(p){ const z = S.drag; if(!z) return; const h = z.h, f = h.f; if(z.w === "g"){ if(G.cg) setG(h, G.cg.F.V([p[0] + z.off[0], p[1] + z.off[1]])); return; } if(!G.dg) return; if(z.w === "c"){ const v = G.dg.F.V([p[0] + z.off[0], p[1] + z.off[1]]), a = Math.round(v[0]) - f.ox, b = Math.round(v[1]) - f.oy; setD(f, Math.max(0, a), Math.max(0, b), f.ox, f.oy); } else { const v = G.dg.F.V(p), E = edge(), ox = clamp(Math.round(v[0] + z.off[0]), E.lo[0] + f.b, E.hi[0] - f.a), oy = clamp(Math.round(v[1] + z.off[1]), E.lo[1], E.hi[1] - f.a - f.b); setD(f, f.a, f.b, ox, oy); } }
  function handUp(){ const z = S.drag; S.drag = null; if(z && z.h.k === "dt") keepD(z.h.f); if(z && z.h.live) settle(z.h.f); moved(); draw(); }
  function handOver(p){ const z = whereH(p); return !z ? "" : z.w === "t" ? "pointer" : "grab"; }
  /* a new across or up from a button: the square moves over if it has to, so that it stays on the dots */
  function stepD(f, da, db){ const a = f.a + da, b = f.b + db, E = edge(); if(!fitAB(a, b)) return; setD(f, a, b, clamp(f.ox, E.lo[0] + b, E.hi[0] - a), clamp(f.oy, E.lo[1], E.hi[1] - a - b)); keepD(f); }

  /* ---------------- each step's picture ---------------- */
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40)); if(k === S.step && !G.card) G.cg = G.dg = null;
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); if(G.card && c.m === "gr" && !c.rt) c.rs = 0; drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? Object.assign({}, liveSt(needLive()), { hd:false }) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card, and the line across the top ---------------- */
  const Q = t => `<b class="stQ">${t}</b>`;
  const qLine = (q, R) => {
    if(q.tab === 1) return q.k === "next" ? `${H(`${q.n}^2 = ${vs(R.A)}`)}. ${Q(`What is ${H(`${q.n + 1}^2`)}? No calculator.`)}` : q.k === "dbl" ? `A small tile has sides of ${q.s} cm. A big tile has sides of ${q.s * q.m} cm. ${Q("How many times as much does it cover?")}` : `A square has sides of ${nS(q.s)} cm. ${Q("How big is it? What is its area?")}`;
    if(q.tab === 2) return q.k === "two" ? `Two squares have sides of ${q.s} cm. Cut them up, and make one big square. ${Q("How long is its side?")}` : q.k === "tms" ? `A square has sides of ${q.s} cm. A big square has ${q.m * q.m} times the area. ${Q("How long are its sides?")}` : `A square has an area of ${vs(q.A)} cm². ${Q("How long is its side?")}`;
    if(q.tab === 3) return q.k === "mid" ? `Four triangles, each ${q.a} cm by ${q.b} cm, fit round a small square. ${Q("How big is the whole square?")}` : q.k === "wd" ? `The side of a tilted square goes ${acr(q.a, q.b)}. The dots are 1 cm apart. ${Q("What is its area?")}` : `This square leans over. The dots are 1 cm apart. ${Q("What is its area?")}`;
    return q.k === "mk" ? `The dots are 1 cm apart. ${Q(`Make a square with an area of ${q.T} cm².`)}` : q.k === "all" ? `Squares on dots, 1 cm apart. ${Q(`Which areas from ${q.lo} to ${q.hi} can you make?`)}` : q.k === "pat" ? `The side of a square goes ${acr(q.a, q.b)}. ${Q("Is there a quick way to find its area?")}` : q.k === "can" ? `Squares on dots, 1 cm apart. ${Q(`Can you make an area of ${q.N} cm²?`)}` : `Squares on dots, 1 cm apart. ${Q(`How many different ways can you make ${q.N} cm²?`)}`;
  };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lev === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("levSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });
  const CT = { cnt:["How many squares?", "Think about the rows."], half:["In between", "It isn’t a whole number of squares. Which squares is it between?"], calc:["With a calculator", "What would be a sensible answer?"], dbl:["Longer sides", "Say a number before you start."], next:["Next door", "Picture the square. What would you add?"], sq:["Start from the area", "You know what is inside. What do you ask?"], bt:["Start from the area", `Is ${"it"} a whole number of centimetres?`], dp:["Exactly, and about", "Which two whole numbers is it between?"], two:["Two into one", "What stays the same when you move the pieces?"], tms:["A bigger square", "Say a number before you start."], tl:["A square that leans", "Could you count the squares inside it?"], wd:["One side only", "Draw it, or sketch it, on paper."], mid:["Four triangles", "What is the small square in the middle?"], mk:["Make it", "It doesn’t have to be upright."], all:["The hunt", "Guess first: how many of them?"], pat:["A quick way", "What could across and up tell you?"], can:["Can it be made?", "Vote before you start."], two4:["More than one way", "Can two squares lean differently and have the same area?"] };
  function cardParts(){ const q = S.q, z = CT[q.tab === 4 && q.k === "two" ? "two4" : q.k]; return { t:z[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, S.R)}</div>`, fig:cardFig(440, q.k === "all" ? 210 : 200, 10.5), note:`${z[1]}<br>${lvlH()}` }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  function firstLive(){
    const q = S.q, R = S.R; if(q.tab === 1){ const s = q.s && q.s <= 12 ? isInt(q.s * 2) ? q.s : Math.round(q.s) : 5; return { s, wd:s > 6 ? 12.5 : 7, st:false, ne:false, ch:null }; }
    if(q.tab === 2) return { A:q.A && q.A <= 150 ? q.A : 20, s:3, st:1, sh:false, ch:null };
    const p = q.tab === 3 && fitAB(q.a, q.b) ? [q.a, q.b] : [2, 1], f = Object.assign(place(p[0], p[1], HG.nx, HG.ny), { vw:"bx", ch:null, seen:"", msg:"" }); if(q.tab === 4){ f.got = {}; const h = S.fd && S.fd.key === qKey && S.fd.hunt; if(h) Object.assign(f.got, h.got); void R; } return f;
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); if(S.set.tab === 4) keepD(S.live); return S.live; }
  const wd2 = L => Math.max(4, Math.ceil(Math.sqrt(L.A)) + 1);
  function settle(L){ if(S.set.tab === 1) L.wd = L.s > 6 ? 12.5 : 7; }
  function liveSt(L){
    const t = S.set.tab; if(t === 1) return { m:"gr", wd:L.wd, rs:2, wl:"12.5 cm", cell:true, s:L.s, sb:cmL(L.s), al:cmA(sqA(L.s)), hd:true, rt:L.st ? { w:2, h:L.s, al:cmA(n9(2 * L.s)), sb:"2 cm" } : null, gh:L.ne ? [...Array(Math.min(12, Math.floor(L.s))).keys()].map(i => ({ s:i + 1, lab:String((i + 1) * (i + 1)), c:SQC.k })) : null };
    if(t === 2) return { m:"gr", wd:wd2(L), rs:0, wl:"12.5 cm", cell:true, s:L.s, sb:cmL(L.s), al:cmA(sqA(L.s)), hd:true, gh:L.sh ? [{ s:Math.sqrt(L.A), lab:`${cmA(L.A)}, side ${sL(L.A)}`, at:"t", c:COL.unk }] : null };
    const A = areaD(L), n = L.a + L.b, up = !L.a || !L.b, B = { m:"dt", nx:HG.nx, ny:HG.ny, mr:2.6, gl:S.set.cell || S.q.l === "sweet", a:L.a, b:L.b, ox:L.ox, oy:L.oy, hd:true };
    if(t === 4) return Object.assign(B, { ru:1, al:seenD(L) ? cmA(A) : "?", ch:{ lo:1, hi:20, got:L.got, on:seenD(L) ? A : null } });
    if(up || L.vw === "no") return Object.assign(B, { ru:1, al:cmA(A) }); const T = cmA(n9(L.a * L.b / 2)); return Object.assign(B, L.vw === "bx" ? { ru:1, bx:1, bs:cmL(n), tr:1, tl:T, al:cmA(A) } : { tr:1, sw:1, tl:T, md:L.a === L.b ? null : cmA((L.a - L.b) * (L.a - L.b)) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `A square with sides of ${nS(L.s)} cm. ${Q("How big is it?")}` : t === 2 ? `A square has an area of ${L.A} cm². ${Q("How long is its side?")}` : t === 3 ? `${acr(L.a, L.b)}. ${Q("How big is the square?")}` : `Squares on dots, 1 cm apart. ${Q("Which areas from 1 to 20 can you make?")}`; }
  const seg2 = (act, opts, cur) => `<div class="sgB">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const tgl = (act, on, w) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="1" aria-pressed="${!!on}">${w}</button>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "", go = "";
    if(t === 1){ const a = sqA(L.s), d = n9(2 * L.s); h = `<div class="eqBig">${H(`${nS(L.s)}^2 = ${nS(a)}`)}</div>${stepr("s1", "Side", cmL(L.s), L.s <= .5, L.s >= 12)}<div class="sgB">${tgl("strip", L.st, "The strip")}${tgl("nest", L.ne, "Squares inside")}</div>${L.st ? vsay(`${H(`${nS(L.s)} × 2 = ${nS(d)}`)}. The square is ${a === d ? "the same size as" : a > d ? "bigger than" : "smaller than"} the strip.`, a === d ? "good" : "ask") : isInt(L.s) ? vsay(`${nS(a)} is a square number: ${nS(L.s)} ${L.s === 1 ? "row" : "rows"} of ${nS(L.s)}.`, "good") : vsay(`It is between ${H(`${Math.floor(L.s)}^2 = ${Math.pow(Math.floor(L.s), 2)}`)} and ${H(`${Math.ceil(L.s)}^2 = ${Math.pow(Math.ceil(L.s), 2)}`)}.`, "ask")}`; }
    else if(t === 2){ const a = sqA(L.s), nx = n9(L.s + L.st), a2 = sqA(nx), inn = a < L.A && a2 > L.A; h = `<div class="eqBig">${H(`Area = ${L.A} cm²`)}</div>${stepr("a2", "Area", cmA(L.A), L.A <= 1, L.A >= 150)}${stepr("s2", "Side", cmL(L.s), L.s <= L.st, L.s >= wd2(L))}${vsay(a === L.A ? `${cc2(L.s)}, exactly.` : `${cc2(L.s)}: too ${a < L.A ? "small" : "big"}.${inn ? ` And ${cc2(nx)} is too big, so the side is between them.` : ""}`, a === L.A || inn ? "good" : "ask")}<div class="sgB">${seg2("st2", [["1", "1 cm steps"], ["0.1", "0.1 cm steps"]], String(L.st)).replace(/^<div class="sgB">|<\/div>$/g, "")}</div>`; go = chip("sh2", 1, L.sh ? "Hide the exact side" : "Show it exactly"); }
    else if(t === 3){ const A = areaD(L), n = L.a + L.b, up = !L.a || !L.b, T = n9(L.a * L.b / 2), d = Math.abs(L.a - L.b); h = `${dtB(L, "", "")}${seg2("vw", [["bx", "Around it"], ["in", "Cut it up"], ["no", "Neither"]], L.vw)}${up ? vsay(`An upright square: ${n} × ${n} = ${A} cm².`, "good") : L.vw === "bx" ? vsay(`${n} × ${n} = ${n * n}. Four corners: 4 × ${nS(T)} = ${nS(4 * T)}.<br>${n * n} ${MINUS} ${nS(4 * T)} = ${A} cm²`, "good") : L.vw === "in" ? vsay(`Four triangles: 4 × ${nS(T)} = ${nS(4 * T)}. ${d ? `Middle: ${d} × ${d} = ${d * d}.<br>${nS(4 * T)} + ${d * d} = ${A} cm²` : "Nothing in the middle."}`, "good") : vsay(`Area: ${A} cm²`, "good")}<div class="key2 lvlN">Side: ${rCm(A)}${perf(A) ? "" : `, about ${about(Math.sqrt(A), 1)} cm`}</div>`; }
    else { const n = Object.keys(L.got).filter(v => +v <= 20).length; h = `${dtB(L, `${n} of the areas from 1 to 20 so far.`, "")}`; go = chip("clr", 1, "Start again", "", n < 2); }
    return `${h}${chalB(L, c && c.h, done, go)}`;
  }
  const isT = (L, N) => areaD(L) === N && seenD(L);
  const CH = {
    1:[() => { const n = rnd(3, 11); return { h:`Make an area of <b>${n * n} cm²</b>.`, chk:L => L.s === n }; }, () => ({ h:"Make the square and the strip <b>the same size</b>.", chk:L => L.s === 2 && L.st }), () => { const n = rnd(2, 5); return { h:`Make <b>four times</b> the area of a square with sides of ${n} cm.`, chk:L => L.s === 2 * n }; }, () => { const n = rnd(2, 8); return { h:`Make an area <b>between ${n * n} and ${(n + 1) * (n + 1)}</b>.`, chk:L => L.s > n && L.s < n + 1 }; }, () => ({ h:"Make a square <b>smaller</b> than 1 cm².", chk:L => L.s < 1 }), () => ({ h:"Make a square number that is also an <b>even</b> number, bigger than 50.", chk:L => isInt(L.s) && L.s % 2 === 0 && L.s > 7 })],
    2:[L => perf(L.A) ? null : { h:`Find the side of ${L.A} cm² <b>to 1 decimal place</b>.`, chk:Z => Z.A === L.A && Math.abs(Z.s - Math.sqrt(L.A)) < .05 }, () => { const n = rnd(3, 10); return { h:`Choose an area with a side <b>between ${n} and ${n + 1}</b> cm.`, chk:Z => Z.A > n * n && Z.A < (n + 1) * (n + 1) }; }, () => ({ h:"Choose an area whose side is a <b>whole number</b>, and pull the corner to it.", chk:Z => perf(Z.A) && sqA(Z.s) === Z.A }), () => { const n = rnd(2, 6), A = 2 * n * n; return { h:`Two squares with sides of ${n} cm make one. Choose <b>its area</b>, and find its side to 1 decimal place.`, chk:Z => Z.A === A && Math.abs(Z.s - Math.sqrt(A)) < .051 }; }],
    3:[() => { const N = pick([5, 10, 13, 17, 20, 8, 18]); return { h:`Make a square with an area of <b>${N} cm²</b>.`, chk:L => areaD(L) === N }; }, () => ({ h:"Make a square with <b>nothing in the middle</b> when you cut it up.", chk:L => L.a === L.b && L.vw === "in" }), () => ({ h:"Make a square with a <b>1 by 1</b> square in the middle.", chk:L => Math.abs(L.a - L.b) === 1 && L.a > 0 && L.b > 0 && L.vw === "in" }), () => { const [n, m] = pick([[5, 13], [5, 17], [4, 10], [6, 20], [6, 26]]); return { h:`Fit a square inside a <b>${n} by ${n}</b> square so that its area is ${m} cm².`, chk:L => L.a + L.b === n && areaD(L) === m }; }, () => ({ h:"Four corners that are <b>1 cm²</b> each.", chk:L => L.a * L.b === 2 })],
    4:[() => { const N = pick([5, 10, 13, 17, 20, 18, 8]); return { h:`Make <b>${N} cm²</b>.`, chk:L => isT(L, N) }; }, () => ({ h:"Make an <b>odd</b> area that isn’t a square number.", chk:L => seenD(L) && areaD(L) % 2 === 1 && !perf(areaD(L)) }), () => ({ h:"Find <b>all 12</b> areas from 1 to 20 that can be made.", chk:L => Object.keys(L.got).filter(v => +v <= 20).length === 12 }), () => ({ h:"Make an area <b>bigger than 20</b> that isn’t a square number.", chk:L => seenD(L) && areaD(L) > 20 && !perf(areaD(L)) }), () => { const [a, b] = pick([[1, 4], [1, 3], [2, 3], [2, 4], [1, 2]]); return { h:`Make the area of ${b} across, ${a} up. But <b>lean it the other way</b>.`, chk:L => L.a === a && L.b === b }; }]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  function onAct(act, v){
    if(act === "keys"){ playOn(String(v).split(",")); return; }
    if(act === "shw"){ S.shw = qKey; moved(); draw(); return; }
    const h = hnd(), s = ST[S.step], R = S.R; if(!h) return;
    if(!h.live){
      const f = h.f;
      if(act === "ps") setG(h, f.s + +v);
      else if(act === "pgo"){ const A = S.q.A, a = f.s * f.s, say = `${f.s} by ${f.s} is ${a} cm²`; if(S.q.k === "sq"){ if(a === A){ vote("done"); return; } f.msg = S.set.liv ? `${say}. Make the square ${a < A ? "bigger" : "smaller"}.` : `Count again. Is ${f.s} rows of ${f.s} ${A} squares?`; } else { if(f.tr.concat([f.s]).includes(R.n) && f.tr.concat([f.s]).includes(R.n + 1)){ vote("done"); return; } f.msg = `${say}: too ${a < A ? "small" : "big"}. Try a side that is ${a < A ? "longer" : "shorter"} first.`; } }
      else if(act === "da") stepD(f, +v, 0); else if(act === "db") stepD(f, 0, +v); else if(act === "see"){ f.seen = `${f.a},${f.b}`; keepD(f); }
      else if(act === "dgo"){ const A = areaD(f); if(S.q.k === "mk"){ if(A === S.q.T){ f.seen = `${f.a},${f.b}`; vote("done"); return; } f.msg = S.set.liv ? `That one is ${A} cm². Make it ${A < S.q.T ? "bigger" : "smaller"}.` : `Not that one. Check it with a square around it.`; } else { keepD(f); const n = R.L.length - huntT(f, R); if(!n){ vote("done"); return; } f.msg = `There ${n === 1 ? "is one more" : `are ${wN(n)} more`} to find. Has the square leaned both ways?`.replace(" Has the square leaned both ways?", n > 3 ? " Let the square lean." : " Try a long lean, and a square with equal steps."); } }
      moved(); draw(); return;
    }
    const L = h.f, t = S.set.tab, A = Object.assign({}, liveSt(L), { hd:false }); S.lm = null;
    if(act === "chal") L.ch = newChal(L);
    else if(act === "s1"){ setG(h, L.s + .5 * +v); if(L.s === L.wd - .5 && +v > 0 && L.wd < 10) L.wd = 12.5; settle(L); } else if(act === "strip") L.st = !L.st; else if(act === "nest") L.ne = !L.ne;
    else if(act === "a2"){ L.A = clamp(L.A + +v, 1, 150); L.s = Math.min(L.s, wd2(L)); } else if(act === "s2") setG(h, L.s + L.st * +v); else if(act === "st2"){ L.st = +v; if(L.st === 1) L.s = Math.max(1, Math.round(L.s)); } else if(act === "sh2") L.sh = !L.sh;
    else if(act === "da") stepD(L, +v, 0); else if(act === "db") stepD(L, 0, +v); else if(act === "vw") L.vw = v; else if(act === "see"){ L.seen = `${L.a},${L.b}`; keepD(L); } else if(act === "clr"){ L.got = {}; Object.assign(L, place(1, 0, HG.nx, HG.ny), { seen:"" }); keepD(L); }
    void t; const B = Object.assign({}, liveSt(L), { hd:false }); moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms:/^(s1|s2|da|db)$/.test(act) ? 280 : act === "vw" ? 1500 : 620 }; S.run = { lm:true }; wake(); } draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0), { hd:false });
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt0){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt0 / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt0); };
  function onDraw(){ showStory(); }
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
      get CC(){ return CC; },
      get CH(){ return CH; },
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
      get H0(){ return H0; },
      get HC(){ return HC; },
      get HG(){ return HG; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KC(){ return KC; },
      get KS(){ return KS; },
      get LASTR(){ return LASTR; },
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
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q(){ return Q; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RULE(){ return RULE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TGC(){ return TGC; },
      get TIP(){ return TIP; },
      get TRC(){ return TRC; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get about(){ return about; },
      get absR(){ return absR; },
      get acr(){ return acr; },
      get an(){ return an; },
      get areaD(){ return areaD; },
      get areaS(){ return areaS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get at0(){ return at0; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get bakX(){ return bakX; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get buildSteps(){ return buildSteps; },
      get bxP(){ return bxP; },
      get cA(){ return cA; },
      get cU(){ return cU; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cc2(){ return cc2; },
      get cellOn(){ return cellOn; },
      get cellP(){ return cellP; },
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
      get curId(){ return curId; },
      get curveS(){ return curveS; },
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
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dt(){ return dt; },
      get dtB(){ return dtB; },
      get dtE(){ return dtE; },
      get dtF(){ return dtF; },
      get dtH(){ return dtH; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edge(){ return edge; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get estS(){ return estS; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fitAB(){ return fitAB; },
      get fitsD(){ return fitsD; },
      get fixd(){ return fixd; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gnS(){ return gnS; },
      get gotOf(){ return gotOf; },
      get gr(){ return gr; },
      get grE(){ return grE; },
      get grF(){ return grF; },
      get grS(){ return grS; },
      get grows(){ return grows; },
      get halfT(){ return halfT; },
      get handAsk(){ return handAsk; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hd(){ return hd; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hnd(){ return hnd; },
      get hsh(){ return hsh; },
      get huntT(){ return huntT; },
      get idAt(){ return idAt; },
      get inPoly(){ return inPoly; },
      get inp(){ return inp; },
      get isH(){ return isH; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isT(){ return isT; },
      get keepD(){ return keepD; },
      get keyA(){ return keyA; },
      get keyRow(){ return keyRow; },
      get keysH(){ return keysH; },
      get keysOf(){ return keysOf; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcd(){ return lcd; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnS(){ return lnS; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get makeable(){ return makeable; },
      get met(){ return met; },
      get midP(){ return midP; },
      get miniC(){ return miniC; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get moved(){ return moved; },
      get mxH(){ return mxH; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nextM(){ return nextM; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nonP(){ return nonP; },
      get numV(){ return numV; },
      get okQ(){ return okQ; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneSq(){ return oneSq; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pathP(){ return pathP; },
      get pctT(){ return pctT; },
      get perf(){ return perf; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get pr(){ return pr; },
      get preS(){ return preS; },
      get pullB(){ return pullB; },
      get pullS(){ return pullS; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rCm(){ return rCm; },
      get rN(){ return rN; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sL(){ return sL; },
      get sameF(){ return sameF; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seenD(){ return seenD; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setD(){ return setD; },
      get setG(){ return setG; },
      get setTab(){ return setTab; },
      get settle(){ return settle; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get splitB(){ return splitB; },
      get sqA(){ return sqA; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqP(){ return sqP; },
      get sqS(){ return sqS; },
      get stAll(){ return stAll; },
      get stBt(){ return stBt; },
      get stCalc(){ return stCalc; },
      get stCan(){ return stCan; },
      get stCnt(){ return stCnt; },
      get stDbl(){ return stDbl; },
      get stDp(){ return stDp; },
      get stHalf(){ return stHalf; },
      get stMid(){ return stMid; },
      get stMk(){ return stMk; },
      get stNext(){ return stNext; },
      get stPat(){ return stPat; },
      get stR(){ return stR; },
      get stSig(){ return stSig; },
      get stSq(){ return stSq; },
      get stTl(){ return stTl; },
      get stTms(){ return stTms; },
      get stTwo(){ return stTwo; },
      get stTwoW(){ return stTwoW; },
      get stepD(){ return stepD; },
      get stepG(){ return stepG; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swapW(){ return swapW; },
      get tabP(){ return tabP; },
      get tabX(){ return tabX; },
      get tgl(){ return tgl; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topG(){ return topG; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get twS(){ return twS; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayW(){ return wayW; },
      get ways(){ return ways; },
      get wd2(){ return wd2; },
      get whenCalc(){ return whenCalc; },
      get whereH(){ return whereH; },
      get wholeS(){ return wholeS; },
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
   SQUARES, AREAS AND SIDES: how big is a square, and how long is its
   side? A square number is the area of a square; its square root is the
   side. A tilted square has an area too, and so a side that isn't whole.
   ===================================================================== */
const TLT = { sweet:[[1, 1], [2, 2]], mild:[[2, 1], [3, 1], [3, 2], [1, 2], [1, 3]], medium:[[4, 1], [4, 2], [4, 3], [3, 2], [5, 2], [2, 4]], spicy:[[5, 1], [5, 3], [6, 2], [4, 3], [5, 4]] };
const dotP = (a, b, o) => { const n = a + b; return PY.dots(Object.assign({ nx:Math.max(6, n + 2), ny:n + 1, u:n > 7 ? 30 : 36, S:[{ p:[b + Math.floor((Math.max(6, n + 2) - n) / 2), 0.5 | 0], v:[a, b], k:"c", t:"?" }] }, o)); };
/* ---------- how big is it? ---------- */
function saArea(level){
  if(level === "sweet"){
    const s = rnd(3, 6); return NUMQ(hbQ({ tab:1, k:"cnt", s }, { cat:"sa-area", key:"up" + s, q:`Each small square on the grid is 1 cm². How big is the purple square?`, start:"mean", stop:"mean", land:"mean", only:["mean", "un"], pic:PY.dots({ nx:s + 2, ny:s + 1, u:32, cells:1, S:[{ p:[1, 0], v:[s, 0], k:"c", t:null }] }), calc:false,
      why:() => `There are ${s} rows of ${s} small squares. ${xx(s)}, so the area is <b>${A_(s * s)}</b>.` }), [areaF(s * s, [[4 * s, "That is the distance all the way round, in centimetres. How many small squares fill it?"], [2 * s, `That is ${s} + ${s}. Count the rows: there are ${s} rows, with ${s} in each.`], [s, "That is the length of one side. How many small squares fill it?"]])], "@0@");
  }
  const [a, b] = pick(TLT[level]), A = a * a + b * b, n = a + b, t = a * b / 2;
  return NUMQ(hbQ({ tab:3, k:"tl", a, b, l:level === "medium" ? "med" : level }, { cat:"sa-area", key:"tl" + A, q:`The dots are 1 cm apart. How big is the tilted square?`, start:"cn", stop:level === "mild" ? "tr" : "bx", help:["cn", "bx", "tr"], land:"tk", only:["cn", "bx", "tr", "tk", "sd"], pic:dotP(a, b), calc:false,
    why:() => `The upright square round it is ${n} × ${n} = ${A_(n * n)}. Each corner triangle is half of a ${a} by ${b} rectangle: ${A_(t)}. ${n * n} ${MINUS} 4 × ${nP(t)} = <b>${A_(A)}</b>.` }), [areaF(A, [[n * n, "That is the upright square round it. Take the four corners away."], [n * n - t, "There are four corners to take away, not one."], [n * n - 4 * a * b, `Each corner is only half of a ${a} by ${b} rectangle.`], [Math.max(a, b) ** 2, "A slanted side is longer than it looks. Put an upright square round it."]])], "@0@");
}
/* a tilted square made of halves: count */
function saHalf(level){
  const [a, b] = pick(TLT.sweet), A = 2 * a * a; return NUMQ(hbQ({ tab:3, k:"tl", a, b }, { cat:"sa-area", key:"hf" + a, q:`Each small square on the grid is 1 cm². How big is the tilted square?`, start:"cn", stop:"tr", help:["cn", "bx", "tr"], land:"tk", only:["cn", "bx", "tr", "tk"], pic:PY.dots({ nx:2 * a + 2, ny:2 * a + 1, u:a > 1 ? 34 : 50, cells:1, S:[{ p:[a + 1, 0], v:[a, b], k:"c", t:null }] }), calc:false,
    why:() => a === 1 ? `It is four halves of a small square. Two halves make 1 cm², so the area is <b>${A_(2)}</b>.` : `It has 4 whole small squares in the middle, and 8 halves round the edge. 4 + 4 = <b>${A_(8)}</b>.` }), [areaF(A, a === 1 ? [[4, "Those are half squares. How many whole ones do four halves make?"], [1, "Look at the four pieces. Each one is half of a small square."]] : [[4, "Those are the whole ones. Now add the halves round the edge."], [12, "Some of those pieces are only halves. Two halves make 1 cm²."], [16, "That is the upright square round it. The corners are outside."]])], "@0@");
}
/* the box, the corners, and what is left */
function saCut(level){
  const [a, b] = pick(level === "mild" ? [[2, 1], [3, 2], [4, 1], [1, 2]] : [[4, 3], [5, 2], [3, 2], [5, 4], [6, 1]]), n = a + b, t = a * b / 2, A = a * a + b * b;
  return FORMQ(hbQ({ tab:3, k:"tl", a, b }, { cat:"sa-cut", key:"ct" + A, q:`Work out the area of the tilted square. The dots are 1 cm apart.`, start:"cn", stop:"bx", help:["cn"], land:"tk", only:["cn", "bx", "tr", "tk"], stepT:{ bx:["Put a square around it", "How long is each side of the upright square?"] }, pic:dotP(a, b, { box:[Math.floor((Math.max(6, n + 2) - n) / 2), 0, n], cor:1 }),
    why:() => `The upright square is ${n} × ${n} = ${n * n}. Four corners of ${A_(t)} each make ${A_(4 * t)}. ${n * n} ${MINUS} ${nP(4 * t)} = <b>${A_(A)}</b>.` }), [
    rowF("The upright square round it", Fn(n * n, { unit:"cm²", w:"sm" }, [[4 * n, "That is the distance round it. How many square centimetres are inside?"], [2 * n, `The side is ${n} cm. ${n} rows of ${n}.`]])),
    rowF("All four corners together", Fn(4 * t, { unit:"cm²", w:"sm" }, [[t, "That is one corner. There are four."], [4 * a * b, `Each corner is half of a ${a} by ${b} rectangle.`], [a * b, `Two corners make a ${a} by ${b} rectangle. How many corners are there?`]])),
    rowF("The tilted square", Fn(A, { unit:"cm²", w:"sm" }, [[n * n - t, "Take all four corners away."]]))]);
}
/* ---------- from the area back to the side ---------- */
function saSide(level){
  if(level === "sweet"){ const s = rnd(4, 10), A = s * s; return NUMQ(hbQ({ tab:2, k:"sq", A }, { cat:"sa-side", key:"sd" + A, q:`A square has an area of ${A_(A)}. How long is each side?`, start:"how", stop:"how", land:"rt", only:["how", "rt"], pic:sqrP(s, `${A} cm²`, "?"), calc:false, why:() => `Which number times itself makes ${A}? ${xx(s)}, so each side is <b>${Lc(s)}</b>.` }), [sideF(s, [[A / 2, `Half of ${A} is ${nP(A / 2)}, but ${nP(A / 2)} × ${nP(A / 2)} is much more than ${A}.`], [A / 4, `A quarter works for the distance all the way round. For an area, ask: which number times itself makes ${A}?`], [A, `${A} is the area. The side is a length.`]])], "@0@"); }
  if(level === "mild"){ const s = pick([4, 5, 6, 7, 8, 9, 11, 12]), A = s * s, k = pick([0, 1]); return NUMQ(hbQ({ tab:2, k:"sq", A }, { cat:"sa-root", key:"rt" + A, q:k ? `What is ${NW(RAD(A))}?` : `The side of a square is ${NW(`${RAD(A)} cm`)} long. How long is that?`, start:"how", stop:"how", land:"rt", only:["how", "rt"], pic:sqrP(s, "?", rT(A) === String(s) ? `√${A} cm` : "?"), calc:false, why:() => `${RAD(A)} asks: how long is the side of a square with an area of ${A_(A)}? ${xx(s)}, so ${NW(`${RAD(A)} = <b>${s}</b>`)}.` }), [Fn(s, k ? {} : { unit:"cm" }, [[A / 2, "The root sign doesn’t mean halve. It asks for the side of a square with that area."], [A * A, "That squares it. The root sign goes the other way, from the area back to the side."]])], "@0@"); }
  if(level === "medium"){ const A = pick([20, 30, 40, 55, 60, 70, 75, 90, 110, 130, 150]); return rootQ(hbQ({ tab:2, k:"dp", A, l:"med" }, { cat:"sa-exact", key:"dp" + A, q:`A square has an area of ${A_(A)}. How long is its side, exactly, and to 1 decimal place?`, start:"est", stop:"est", help:["est"], land:"key", only:["est", "ex", "key"], pic:sqrP(Math.sqrt(A), `${A} cm²`, "?"), calc:true, why:() => `The side is exactly ${rC(A)}: that is what the root sign means. As a decimal it is about <b>${Lc(rd(Math.sqrt(A), 1))}</b>, between ${flr(A)} and ${flr(A) + 1}.` }), A, [[rd(Math.sqrt(A), 1), "Under the root sign goes the area."], [A / 2, "Don’t halve it. Under the root sign goes the area."]], { dp:1, sl:[[A / 2, "That is half of the area. Which number times itself is close to it?"], [A / 4, "That is a quarter of the area. Which number times itself is close to it?"]] }); }
  const [A, s] = pick([[0.25, .5], [0.49, .7], [0.81, .9], [2.25, 1.5], [6.25, 2.5], [0.09, .3], [1.44, 1.2], [12.25, 3.5], [0.04, .2], [1.21, 1.1]]);
  return NUMQ({ cat:"sa-side", key:"dc" + A, q:`A square has an area of ${A_(A)}. How long is its side?`, pic:"", calc:false, why:() => `${nP(s)} × ${nP(s)} = ${nP(A)}, so the side is <b>${Lc(s)}</b>.${A < 1 ? " Its side is longer than 1 cm would suggest: when a number is less than 1, its square root is bigger than it." : ""}`.replace(" Its side is longer than 1 cm would suggest: when a number is less than 1, its square root is bigger than it.", " When a number is between 0 and 1, its square root is bigger than it is.") }, [sideF(s, [[A / 2, "Don’t halve it. Which number times itself makes it?"], [r6(s / 10), `Check it: ${nP(s / 10)} × ${nP(s / 10)} = ${vs(r6(s * s / 100), 6)}.`], [r6(s * 10), `Check it: ${nP(s * 10)} × ${nP(s * 10)} = ${nP(s * s * 100)}.`]])], "@0@");
}
/* one square with its area inside and its side underneath */
function sqrP(s, a, l, o){ o = o || {}; const u = 128, w = u + 120; return svgQ(w, u + 44, `<rect x="60" y="8" width="${u}" height="${u}" fill="#ede9fe" stroke="#6d28d9" stroke-width="3"/>` + (a ? PY.tx(60 + u / 2, 8 + u / 2, a, 23, a === "?" ? "#db2777" : "#4c1d95", { w:800 }) : "") + (l ? PY.tx(60 + u / 2, u + 28, l, 21, /\?/.test(l) ? "#db2777" : "#0f172a") : ""), "sqrP", `A square${a && a !== "?" ? ` with an area of ${a}` : ""}`); }
/* ---------- between two whole numbers ---------- */
const btN = level => pick(level === "mild" ? [5, 7, 8, 10, 12, 14, 18, 20, 22, 27, 30, 33, 40, 45, 50, 55, 60] : [68, 75, 90, 95, 105, 118, 130, 150, 160, 175, 200]);
function saBet(level){
  const A = btN(level), lo = flr(A), hi = lo + 1;
  return NUMQ(hbQ({ tab:2, k:"dp", A, l:"med" }, { cat:"sa-bet", key:"bt" + A, q:`A square has an area of ${A_(A)}. Between which two whole numbers is its side?`, start:"est", stop:"est", land:"est", only:["est", "ex"], pic:sqrP(1, `${A} cm²`, "?"), calc:false,
    why:() => `${xx(lo)} is too small, and ${xx(hi)} is too big. ${A} is between them, so the side, ${rC(A)}, is between <b>${lo} cm and ${hi} cm</b>.` }), [Fn(lo, { al:"The smaller whole number", unit:"cm", w:"sm" }, [[lo * lo, "Those are the areas. What are the sides of those two squares?"], [lo - 1, `Try ${lo}: ${xx(lo)}. That still isn’t too big.`]]), Fn(hi, { al:"The bigger whole number", unit:"cm", w:"sm" }, [[hi * hi, "Those are the areas. What are the sides of those two squares?"], [hi + 1, `Try ${hi}: ${xx(hi)}. That is already too big.`]])], `@0@ <span class="uw">and</span> @1@`);
}
/* ---------- where does the root go? ---------- */
function saLine(level){
  const N = level === "mild" ? shuffle([[5, 3, 7], [10, 8, 12], [17, 20, 24], [27, 30, 33]])[0] : null, pickR = (lo, n) => { const o = []; for(let i = 0; i < 400 && o.length < n; i++){ const v = rnd(lo * lo + 1, (lo + 4) * (lo + 4) - 1); if(!isRt(v) && o.every(w => Math.abs(Math.sqrt(w) - Math.sqrt(v)) > .55)) o.push(v); } return o; }, lo = level === "mild" ? rnd(1, 4) : rnd(3, 8), L = pickR(lo, level === "mild" ? 2 : 3); void N; if(L.length < 2) return null;
  return BDQ({ cat:"sa-line", key:"ln", q:`Put each length where it goes on the number line. Close is good enough.`, why:() => L.slice().sort((a, b) => a - b).map(v => { const f = flr(v), m = (f + .5) * (f + .5); return `<span class="whyN">${NW(`${RAD(v)} is between ${f} and ${f + 1}`)}: ${v} is ${v < m ? "less" : "more"} than ${nP(f + .5)} × ${nP(f + .5)} = ${nP(m)}, so it is ${v < m ? "before" : "past"} halfway.</span>`; }).join("") },
    { mode:"line", a:lo, b:lo + 4, small:.5, big:[0, 1, 2, 3, 4].map(i => lo + i), X:L.map(rCard), tol:.2, whyX:(i, v) => { const A = L[i]; return `Your ${RAD(A)} is at about ${d1(v)}, and ${d1(v)} × ${d1(v)} is about ${Math.round(v * v)}. That is ${v * v > A ? "too big" : "too small"}.`; } });
}
/* ---------- in order ---------- */
function saOrd(level){
  const mk = level === "mild" ? () => { const a = rnd(2, 6); return [nCard(a), rCard(pick([1, 2, 3]) + a * a), nCard(a + 1), rCard((a + 1) * (a + 1) + rnd(1, 3))]; } : level === "medium" ? () => { const a = rnd(3, 8); return [rCard(a * a + rnd(1, 2)), nCard(r6(a + .5)), rCard((a + 1) * (a + 1) - 1), nCard(a + 1)]; } : () => { const a = rnd(3, 9); return [nCard(r6(a + .1)), rCard(a * a + 2 * a - 1), nCard(r6(a + .5)), rCard(a * a + rnd(1, 2) + 1), nCard(a + 1)]; };
  let L = null; for(let i = 0; i < 200 && !L; i++){ const Z = mk(), V = Z.map(z => z.q.v); if(V.every((v, j) => V.every((w, k) => k <= j || Math.abs(v - w) > .06))) L = Z; } if(!L) return null; L = shuffle(L);
  return BDQ({ cat:"sa-line", key:"or", q:"Put these lengths in order, the shortest first. (They are all in centimetres.)", why:() => `Compare the squares on them: ${L.slice().sort((a, b) => a.q.v - b.q.v).map(z => NW(`${z.k === "r" ? RAD(z.t) : nP(z.q.v)} &rarr; ${nP(z.k === "r" ? z.A : sq2(z.q.v))} cm²`)).join(", ")}. The longer the side, the bigger the square.` }, { mode:"ord", L, ends:["shortest", "longest"], whyO:(x, y) => { const f = z => z.k === "r" ? RAD(z.t) : nP(z.q.v), g = z => nP(z.k === "r" ? z.A : sq2(z.q.v)); return `${f(x)} isn’t shorter than ${f(y)}: the square on ${f(x)} is ${g(x)} cm², and the square on ${f(y)} is ${g(y)} cm².`; } });
}
/* ---------- make one ---------- */
function saMake(level){
  const T = pick({ sweet:[2, 4, 8, 9], mild:[5, 10, 8, 13], medium:[13, 17, 20, 18], spicy:[25, 26, 29, 25] }[level]), up = isRt(T), tilt = level === "spicy" && up, W = tilt ? waysOf(T)[0] : up ? [Math.sqrt(T), 0] : waysOf(T)[0], n = W[0] + W[1], [nx, ny] = level === "sweet" ? [6, 5] : n > 6 ? [8, 7] : [7, 6];
  return dotsQ({ cat:"sa-make", key:"mk" + T, q:`Make a square with an area of ${A_(T)}${tilt ? ", but not an upright one" : ""}. The dots are 1 cm apart.`, pic:"", why:() => up && !tilt ? `${xx(Math.sqrt(T))}, so the sides are ${Lc(Math.sqrt(T))}.` : `Go ${W[0]} across and ${W[1]} up for the first side. Then ${W[0]} × ${W[0]} + ${W[1]} × ${W[1]} = <b>${A_(T)}</b>.` }, T, nx, ny, W, { cells:level === "sweet", tilt, u:nx > 7 ? 42 : 46 });
}
/* ---------- twice as long ---------- */
function saDbl(level){
  if(level === "sweet"){ const s = rnd(2, 5); return NUMQ(hbQ({ tab:1, k:"dbl", s, m:2 }, { cat:"sa-dbl", key:"db" + s, q:`The big square’s sides are twice as long as the small one’s. How many of the small squares would cover it?`, start:"tms", stop:"tms", land:"tms", only:["tms", "ar"], pic:dblP(s, 2), calc:false, why:() => `Two go across and two go up: <b>4</b>. The side is 2 times as long, and the area is 4 times as big: ${A_(s * s)} and ${A_(4 * s * s)}.` }), [Fn(4, { al:"How many small squares" }, [[2, "Two would only cover half of it. It is twice as long, and twice as high."]])], "@0@"); }
  if(level === "mild"){ const s = rnd(2, 5), m = pick([2, 3]); return NUMQ(hbQ({ tab:1, k:"dbl", s, m }, { cat:"sa-dbl", key:"dm" + s + m, q:`A square has an area of ${A_(s * s)}. Another square has sides ${m === 2 ? "twice" : "3 times"} as long. How big is it?`, start:"tms", stop:"tms", land:"ar", only:["tms", "ar"], pic:dblP(s, m), calc:false, why:() => `${m} small squares go across and ${m} go up, so ${m * m} of them cover it. ${m * m} × ${s * s} = <b>${A_(m * m * s * s)}</b>.` }), [areaF(m * m * s * s, [[m * s * s, `That is only ${m} times as big. It is ${m} times as long, <b>and</b> ${m} times as high.`], [m * s, "That is its side. How big is the square?"]])], "@0@"); }
  if(level === "medium"){ const s = rnd(2, 6), m = pick([2, 3]); return NUMQ(hbQ({ tab:2, k:"tms", s, m, l:"spicy" }, { cat:"sa-dbl", key:"da" + s + m, q:`One square is ${m * m} times as big as another. The small one has sides of ${Lc(s)}. How long are the sides of the big one?`, start:"tms", stop:"tms", land:"sd", only:["tms", "sd"], pic:"", calc:false, why:() => `${m * m} small squares fit in ${m} rows of ${m}. So the big side is ${m} times as long: ${m} × ${s} = <b>${Lc(m * s)}</b>.` }), [sideF(m * s, [[m * m * s, `A side ${m * m} times as long would make a square ${m * m * m * m} times as big.`], [m * m * s * s, "That is its area. How long is a side?"]])], "@0@"); }
  const s = rnd(2, 6), k = pick([2, 3, 5]); return rootQ(hbQ({ tab:2, k:"two", s:k === 2 ? s : 4, l:"spicy" }, { cat:"sa-dbl", key:"dr" + s + k, q:`A square has sides of ${Lc(s)}. Another square is ${k === 2 ? "twice" : `${k} times`} as big. How long are its sides, exactly?`, mq:k === 2 ? { tab:2, k:"two", s, l:"spicy" } : null, start:"tot", stop:"tot", land:"sd", only:["tot", "cut", "sd"], pic:"", calc:false, why:() => `The first square is ${A_(s * s)}. ${k} × ${s * s} = ${A_(k * s * s)}, so the side is <b>${rC(k * s * s)}</b>. That is less than ${k} times as long.` }), k * s * s, [[k * s, `That would be a side ${k} times as long, and a square ${k * k} times as big. Which <b>area</b> is ${k} times ${s * s}?`], [k * k * s * s, `That square is ${k * k} times as big.`], [s * s, "That is the first square."]]);
}
const dblP = (s, m) => { const u = m * s > 12 ? 11 : m * s > 8 ? 15 : 19, a = s * u, b = a * m, W = a + b + 60; let h = ""; const R = (x, y, n, c, f) => { h += `<rect x="${x}" y="${y}" width="${n * u}" height="${n * u}" fill="${f}" stroke="${c}" stroke-width="2.600"/>`; for(let i = 1; i < n; i++) h += `<path d="M${x + i * u} ${y}v${n * u}M${x} ${y + i * u}h${n * u}" stroke="${c}" stroke-width=".8" opacity=".45"/>`; }; R(10, 10, s * m, "#6d28d9", "#ede9fe"); R(b + 44, 10 + b - a, s, "#c2410c", "#ffedd5"); return svgQ(W, b + 44, h + PY.tx(10 + b / 2, b + 28, `${s * m} cm`, 19, "#0f172a") + PY.tx(b + 44 + a / 2, b + 28, `${s} cm`, 19, "#0f172a"), "dblP", `A square with sides of ${s * m} cm, and one with sides of ${s} cm`); };
/* ---------- across, up, and the area ---------- */
function saPat(level){
  if(level !== "spicy"){ const [a, b] = pick([[3, 2], [4, 1], [4, 3], [5, 2], [5, 1], [6, 1], [5, 3]]), A = a * a + b * b; return NUMQ(hbQ({ tab:4, k:"pat", a, b, l:"med" }, { cat:"sa-pat", key:"pt" + A, q:`A line on dot paper goes ${a} cm across and ${b} cm up. A square is drawn on it. How big is the square?`, start:"use", stop:"use", land:"use", only:["use", "ck", "sd"], stepT:{ use:["Across, up and area", "Square each one first."] }, pic:PY.dots({ nx:a + 2, ny:b + 1, u:38, seg:[[1, 0], [1 + a, b]] }), calc:false, why:() => `Square the two lengths, and join them: ${a * a} + ${b * b} = <b>${A_(A)}</b>. The upright square round it, without its four corners, gives the same: ${(a + b) * (a + b)} ${MINUS} ${2 * a * b} = ${A}.` }), [areaF(A, [[(a + b) * (a + b), `That is ${a + b} × ${a + b}, the upright square round it. Take its four corners away.`], [a * b, `That is a ${a} by ${b} rectangle.`], [2 * (a + b), "Square means times itself, not times 2."]])], "@0@"); }
  const T = pick([13, 17, 20, 26, 29, 34, 37, 41, 45, 53]), w = waysOf(T).filter(z => z[0] !== z[1])[0];
  return MAKEQ({ cat:"sa-pat", key:"pb" + T, q:`A tilted square on dot paper has an area of ${A_(T)}. How far across and how far up does its side go?`, pic:"", why:() => `Look for two square numbers that make ${T}: ${w[0] * w[0]} + ${w[1] * w[1]} = ${T}. So it goes <b>${w[0]} cm one way and ${w[1]} cm the other</b>.` }, [Fn(w[0], { al:"How far across", w:"sm", unit:"cm" }), Fn(w[1], { al:"How far up", w:"sm", unit:"cm" })], `@0@ <span class="uw">across, and</span> @1@ <span class="uw">up</span>`, ([p, q]) => { const [x, y] = [p.x, q.x]; if(x < 0 || y < 0 || !isInt(x) || !isInt(y)) return "The dots are 1 cm apart, so both have to be whole numbers."; if(x * x + y * y === T) return true; if(x + y === T) return `The two <b>squares</b> make ${T}, not the two lengths.`; return `${x} × ${x} + ${y} × ${y} = ${x * x + y * y}, not ${T}.`; });
}
/* ---------- which ones can be made, and what is true ---------- */
function saCan(level){
  const Y = shuffle([2, 5, 8, 10, 13, 17, 18, 20, 26, 29]).slice(0, 2), N = shuffle([3, 6, 7, 11, 12, 14, 15, 19, 21, 22]).slice(0, 2), L = shuffle(Y.map(v => [v, 1]).concat(N.map(v => [v, 0])));
  return SORTQ({ cat:"sa-pat", key:"cn", keep:true, q:`Can you make a square with this area on dot paper, with a dot at each corner? The dots are 1 cm apart, and the square may be tilted.`, nudge:"Look for two square numbers that make it. (0 is a square number too.)", why:() => whyN(L.map(([v, y]) => y ? `${v} = ${waysOf(v)[0].map(k => k * k).join(" + ")}, so go ${waysOf(v)[0].join(" across and ")} up.` : `No two square numbers make ${v}.`)) }, L.map(([v, y]) => [A_(v), y ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
function saWhole(level){
  const P = shuffle([16, 25, 36, 49, 64, 81, 100, 121, 144]).slice(0, 2), N = shuffle([10, 12, 18, 20, 24, 32, 40, 50, 60, 72, 90, 99]).slice(0, 2), L = shuffle(P.map(v => [v, 1]).concat(N.map(v => [v, 0])));
  return SORTQ({ cat:"sa-root", key:"wh", keep:true, q:"Each of these is the area of a square. Is its side a whole number of centimetres?", nudge:"Ask of each one: is there a whole number that makes it when it is multiplied by itself?", why:() => whyN(L.map(([v, y]) => y ? `${xx(Math.sqrt(v))}.` : `${flr(v)} × ${flr(v)} = ${flr(v) ** 2} is too small, and ${flr(v) + 1} × ${flr(v) + 1} = ${(flr(v) + 1) ** 2} is too big.`)) }, L.map(([v, y]) => [A_(v), y ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
const saTrue = level => asnQ({ cat:"sa-root", key:"as", q:"Is it always true, sometimes true, or never true?" }, level === "medium" ? [
  ["A longer side makes a bigger square.", "a", "Always: more fits along, and more fits up."], ["The side of a square is a whole number of centimetres.", "s", `Sometimes. A square of ${A_(9)} has a side of 3 cm, but a square of ${A_(10)} doesn’t have a whole side.`], ["A square with sides twice as long is twice as big.", "n", "Never: it is 4 times as big."],
  ["The square root of a number tells you the side of a square with that area.", "a", "Always. That is what the root sign asks for."], ["Half of the area gives the side.", "s", "Only for 4 cm²: half of 4 is 2, and 2 × 2 = 4. It doesn’t work for any other square."], ["A square number is the area of a square with a whole side.", "a", "Always: that is why it is called a square number."]] : [
  ["The square root of a number is smaller than the number.", "s", `Sometimes. ${RAD(9)} = 3, but ${RAD("0.25")} = 0.5, which is bigger than 0.25.`], [`${RAD("a")} + ${RAD("b")} is the same as ${RAD("a + b")}. (Neither of them is 0.)`, "n", `Never. ${RAD(9)} + ${RAD(16)} = 7, but ${RAD(25)} = 5.`], ["If one square is 9 times as big as another, its side is 3 times as long.", "a", "Always: 3 across and 3 up make 9."],
  ["A tilted square on dot paper has a side that is a whole number.", "s", `Sometimes: 3 across and 4 up has an area of ${A_(25)}, so its side is 5 cm. Most of them don’t.`], ["Two squares of the same size can be cut up to make one square twice as big.", "a", "Always: cut each one from corner to corner, and put the four pieces together."], ["A square with a side of 0.5 cm has an area bigger than 0.5 cm².", "n", "Never: 0.5 × 0.5 = 0.25."]]);
/* ---------- the next square ---------- */
function saNext(level){
  const n = level === "mild" ? rnd(5, 12) : pick([15, 20, 25, 30, 40, 50]), A = n * n; return NUMQ(hbQ({ tab:1, k:"next", n, l:"mild" }, { cat:"sa-next", key:"nx" + n, q:`A square made of small tiles is ${n} by ${n}. How many <b>more</b> tiles make it ${n + 1} by ${n + 1}?`, start:"add", stop:"add", help:["add"], land:"tot", only:["add", "tot"], stepT:{ add:["One more on each side", "A strip on the top, a strip on the side, and the corner."] }, pic:"", calc:false,
    why:() => `A strip of ${n} on the top, a strip of ${n} on the side, and 1 in the corner: ${n} + ${n} + 1 = <b>${2 * n + 1}</b>. (${n} × ${n} = ${A}, and ${n + 1} × ${n + 1} = ${A + 2 * n + 1}.)` }), [Fn(2 * n + 1, { al:"How many more" }, [[2 * n, "That is the two strips. What goes in the corner?"], [2 * n + 2, "The corner was counted twice."], [(n + 1) * (n + 1), "That is how many there are altogether. How many more is that?"], [4, "It grows by one on each side, so whole strips are added."]])], "@0@");
}
/* ---------- two squares, one square ---------- */
function saTwo(level){
  const s = pick(level === "sweet" ? [2, 3, 4, 5] : [3, 4, 5, 6]), A = s * s; return NUMQ(hbQ({ tab:2, k:"two", s, l:"spicy" }, { cat:"sa-dbl", key:"tw" + s, q:`Two paper squares are ${A_(A)} each. They are cut up, and all of the pieces make one big square. How big is it?`, start:"tot", stop:"cut", help:["cut"], land:"sd", only:["tot", "cut", "sd"], stepT:{ cut:["Where would you cut?", "Each one from corner to corner."] }, pic:"", calc:false, why:() => `Nothing is added and nothing is lost: ${A} + ${A} = <b>${A_(2 * A)}</b>.` }), [areaF(2 * A, [[4 * A, "That needs four of the small squares. There are only two."], [A, "That is only one of them."]])], "@0@");
}
/* ---------- somebody made a mistake ---------- */
const SAM = {
  twice:() => { const s = pick([5, 6, 7, 8, 9]); return { q:`A square with sides of ${s} cm has an area of ${2 * s} cm².`, L:[[`${s} was doubled. The area is ${s} × ${s}.`], [`The unit should be cm, not cm².`, "An area is measured in square centimetres, so the unit is right."], [`The sides should be added: ${4 * s} cm².`, "All four sides added is the distance round it, not the area."]], w:`${s} rows of ${s} small squares: ${xx(s)}, so the area is <b>${A_(s * s)}</b>.` }; },
  half:() => { const s = pick([6, 8, 10, 12]), A = s * s; return { q:`A square has an area of ${A} cm², so its side is ${A / 2} cm.`, L:[["The area was halved. Which number times itself makes it?"], ["It should have been divided by 4.", "That works for the distance round it, not for the area."], ["It should have been doubled.", "That makes it even bigger."]], w:`${A / 2} × ${A / 2} is far more than ${A}. ${xx(s)}, so the side is <b>${Lc(s)}</b>.` }; },
  slant:() => { const [a, b] = pick([[2, 1], [3, 1], [3, 2]]); return { q:`The slanted side goes past ${a} dots, so it is ${a} cm long, and the area is ${a * a} cm².`, pic:dotP(a, b, {}), L:[["From dot to dot on a slant is more than 1 cm."], ["The dots at the corners weren’t counted.", "It isn’t about how many dots. The spaces on a slant are longer than 1 cm."], ["A tilted square doesn’t have an area.", "Every square covers some paper, tilted or not."]], w:`It goes ${a} across and ${b} up, and that is longer than ${a} cm. The area is ${a * a} + ${b * b} = <b>${A_(a * a + b * b)}</b>.` }; },
  unit:() => { const s = pick([4, 5, 7, 9]), A = s * s; return { q:`The area is ${A} cm², so the side is ${NW(`${RAD(A)} = ${s} cm²`)}.`, L:[["The side is a length, so it is in cm."], [`${RAD(A)} isn’t ${s}.`, `${xx(s)}, so the number is right.`], ["The area should be in cm.", "An area is in square centimetres, so that part is right."]], w:`An area is in cm², and a side is in cm. The side is <b>${Lc(s)}</b>.` }; },
  round:() => { const A = pick([20, 30, 40, 50]), v = rd(Math.sqrt(A), 1); return { q:`The side of a square of ${A} cm² is exactly ${v} cm.`, L:[["It was rounded. Only the root sign gives it exactly."], [`It should be ${nP(A / 2)} cm.`, "That is half of the area."], ["A square of that size doesn’t have a side.", "Every square has a side, even when it isn’t a whole number."]], w:`${v} × ${v} = ${nP(sq2(v))}, not ${A}. Exactly, the side is <b>${rC(A)}</b>.` }; },
  corner:() => { const [a, b] = pick([[3, 1], [3, 2], [4, 1]]), n = a + b; return { q:`The upright square is ${n * n} cm², and each corner is ${a} × ${b} = ${a * b} cm². So the tilted square is ${n * n} ${MINUS} ${4 * a * b} = ${n * n - 4 * a * b} cm².`, pic:dotP(a, b, { box:[Math.floor((Math.max(6, n + 2) - n) / 2), 0, n], cor:1 }), L:[["Each corner is half of a rectangle."], ["There are only two corners to take away.", "There is one at each corner of the upright square: four."], [`The upright square is ${4 * n} cm².`, `Its sides are ${n} cm, and ${n} × ${n} = ${n * n}.`]], w:`A corner is half of a ${a} by ${b} rectangle: ${A_(a * b / 2)}. ${n * n} ${MINUS} 4 × ${nP(a * b / 2)} = <b>${A_(a * a + b * b)}</b>.` }; },
  add:() => { const [x, y] = pick([[9, 16], [36, 64], [25, 144]]); return { q:`${NW(`${RAD(x)} + ${RAD(y)} = ${RAD(x + y)}`)}, because ${x} + ${y} = ${x + y}.`, L:[["Adding two sides isn’t the same as adding two areas."], [`${x} + ${y} isn’t ${x + y}.`, "The sum is right."], ["Roots can’t be added.", `They can: ${RAD(x)} is ${rt_(x)}, and ${RAD(y)} is ${rt_(y)}.`]], w:`${RAD(x)} + ${RAD(y)} = ${rt_(x)} + ${rt_(y)} = ${rt_(x) + rt_(y)}, but ${RAD(x + y)} = ${rt_(x + y)}.` }; },
  small:() => { const [A, s] = pick([[.25, .5], [.49, .7], [.81, .9], [.36, .6]]); return { q:`${NW(`${RAD(A)}`)} can’t be ${s}, because a square root is always smaller than the number.`, L:[["Between 0 and 1, the square root is bigger."], [`${s} × ${s} isn’t ${A}.`, `${s} × ${s} = ${A}, so it is.`], ["Decimals don’t have square roots.", "They do: a square can have an area of less than 1 cm²."]], w:`${s} × ${s} = ${A}, so ${NW(`${RAD(A)} = <b>${s}</b>`)}. Part of a part is smaller, so the area is less than the side.` }; }
};
const saMis = misQ("sa-mis", SAM, { sweet:["twice", "half"], mild:["half", "slant", "unit"], medium:["round", "corner", "unit"], spicy:["add", "small", "corner", "round"] });
/* which of these is closest? */
function saClose(level){
  const A = pick([20, 30, 45, 55, 70, 77, 85, 95]), v = Math.sqrt(A), a = Math.floor(v * 10) / 10, b = r6(a + .1), ok = A - a * a < b * b - A ? a : b, o = ok === a ? b : a; if(Math.abs((A - a * a) - (b * b - A)) < .15) return null;
  return CH({ cat:"sa-bet", key:"cl" + A, q:`${d1(a)} × ${d1(a)} = ${nP(sq2(a))}, and ${d1(b)} × ${d1(b)} = ${nP(sq2(b))}. What is ${NW(RAD(A))}, to 1 decimal place?`, row:true, pic:"", why:() => `${A} is closer to ${nP(sq2(ok))} than to ${nP(sq2(o))}, so ${RAD(A)} is about <b>${d1(ok)}</b>.` }, [[d1(ok)], [d1(o), `${nP(sq2(o))} is further from ${A}.`], [d1(r6(ok + (ok === a ? -.1 : .1))), "The two squares are on each side of the area, so it is one of those two."], [nP(A / 2), "That is half of it."]], 4);
}
const SA_PLAN = () => ({
  sweet:[saArea, saHalf, saSide, saMake, saDbl, saSide, saTwo, saWhole, saMake, saMis],
  mild:[saArea, saCut, saSide, saMake, saBet, saLine, saNext, saDbl, or2(saOrd, saWhole), saMis],
  medium:[saPat, saSide, saMake, saLine, saBet, saDbl, saTrue, saOrd, or2(saCut, saNext), saMis],
  spicy:[saMake, saSide, saPat, saCan, saDbl, saTrue, saClose, saOrd, saArea, saMis]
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
