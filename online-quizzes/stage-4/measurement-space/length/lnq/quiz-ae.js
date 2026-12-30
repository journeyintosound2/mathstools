/* =====================================================================
   LENGTH — STUDENT QUIZZES (2026-12-30)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/length-quiz/parts/*.js and pics.js, the card, the marking
   and the page of the Multistage Probability family
   (tools/probability-a-quiz, which has them from tools/fractions-quiz and
   tools/linear-quiz), the shared calculator (tools/quiz-frame/calc), and
   the engines of the teaching tools Is There a Quicker Way? (ENG.qw), How
   Far From the Middle? (ENG.hf), Is It Always 3 and a Bit? (ENG.ib), How
   Many Turns? (ENG.ht), What Fraction of the Way Round? (ENG.wf) and What
   Is on the Edge? (ENG.we), cut and wrapped by engines.py. Fix an engine
   in its tool (or in tools/relate), then re-run tools/length-quiz/build.py.

   Four pages, one engine (window.LNQ.scope): Cuts and Methods (cm) ·
   Circles and π (cp) · Arcs and Edges (ae) · Mixed (mix). Each runs Sweet
   to Spicy, ten questions. Stage 4: MA4-LEN-C-01.

   A length is something you could walk along. Before any rule: what is on
   the edge, which lengths are the same, and which can't be left out?

   SWEET: whole numbers and no π. "3 and a bit", "between 30 and 40", "the
   crust is 22 cm". Mild: π comes in, to one decimal place or left as it
   is. From Medium: exact, and then about how long. An exact length is typed into a frame,
   [ ]π + [ ] cm, so nobody needs a π on the keyboard.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own picture for that question, with Show me ▸
   / ◀. Sweet and Mild: it is always there. Medium and Spicy: it comes when
   a student asks for it (recorded). Before checking, it stops short of the
   answer; after checking the whole story is there.

   The calculator (the MMT-100AU) is there from Mild, where π has to be
   worked out, on the questions that need it (it.calc).

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, tapped or
   dragged is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"length-mixed-student-quiz", title:"Length: Mixed", short:"Mixed", mastery:"length-mixed" }, window.LNQ || {});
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
const SETQ = { lev:"mix", stp:false };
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
ENG.lk = (function(){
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
  /* ================= relate/edge.js: every perimeter is one line, bent (Stage 4 Length) =================
     After parts.js. A shape is Z = { P:[points, anticlockwise, y up], L:[side lengths], c:[class of each side] }: sides of the same class are equal,
     and get the same marks and the same colour. Side 0 lies on the ground from (0, 0).
       shapes     SHP(kind, lengths, turn) sq rect rhom para kite itri etri itrap trap reg5 reg6 reg8 · SHN its name, SHC which sides are equal, needZ how few lengths fix the perimeter
       rolling    rollZ(Z, t) the shape after t sides have come down (t = n is one full turn), exactly as a wheel rolls: each side keeps its length and is left behind on the ground · rollB the room that takes
       cards      a W by H card with bits cut out: cutZ({ W, H, C:[…] }) → sides with where each one goes when it is pushed out (to), or that it can’t be (left:true)
                  C: { t:"c", at:0…3, u:[…], v:[…] } a corner (0 bottom right, then anticlockwise) cut in steps · { t:"n", at:0…3 side, p, w, d } a notch · { t:"s", at, u, v } a straight snip
       frames     frE(box, bounds, o) fits a picture and keeps it to scale · mixE glides between two (a camera, so nothing changes length on its own)
       drawing    fillE, sideE (a side, its marks, its number outside), linE (pieces on the edge line), brkE a bracket under it (lo: its words never start to the left of this), ropeE a string, flyE a side on its way from the shape to the line
       squares    cells as "x,y": edgesC the sides of the edge, openC how many of a square’s sides are open, perC, okC can it be taken and leave one piece
     Colours: classes amber, blue, teal, pink. Purple is kept for curved edges (later phases). */
  const EL = ["#d97706", "#2563eb", "#0d9488", "#db2777"], ET = ["#b45309", "#1d4ed8", "#0f766e", "#be185d"], EH = "#d97706", EV = "#2563eb", ELF = "#db2777", ROPE = "#92400e", CARD = "#fff7ed";
  const hyp = (a, b) => Math.sqrt(Math.max(0, a * a - b * b)), rad = d => d * Math.PI / 180, addP = (p, q, k) => [p[0] + q[0] * (k == null ? 1 : k), p[1] + q[1] * (k == null ? 1 : k)];
  const SHN = { sq:"square", rect:"rectangle", rhom:"rhombus", para:"parallelogram", kite:"kite", itri:"isosceles triangle", etri:"equilateral triangle", itrap:"isosceles trapezium", trap:"trapezium", reg5:"regular pentagon", reg6:"regular hexagon", reg8:"regular octagon" };
  const SHC = { sq:[0, 0, 0, 0], rhom:[0, 0, 0, 0], rect:[0, 1, 0, 1], para:[0, 1, 0, 1], kite:[0, 1, 1, 0], itri:[0, 1, 1], etri:[0, 0, 0], itrap:[0, 1, 2, 1], trap:[0, 1, 2, 3], reg5:Array(5).fill(0), reg6:Array(6).fill(0), reg8:Array(8).fill(0) };
  const anN = n => /^(isos|equi|oct)/.test(n) ? `an ${n}` : `a ${n}`;
  /* A = one length for each class. ang: the angle at the bottom left corner, where a shape has a choice */
  function SHP(k, A, ang){
    const [a, b, c, d] = A, cl = SHC[k], th = rad(ang || 65); let P;
    if(k === "sq") P = [[0, 0], [a, 0], [a, a], [0, a]]; else if(k === "rect") P = [[0, 0], [a, 0], [a, b], [0, b]];
    else if(k === "rhom" || k === "para"){ const s = k === "rhom" ? a : b, w = [s * Math.cos(th), s * Math.sin(th)]; P = [[0, 0], [a, 0], [a + w[0], w[1]], w]; }
    else if(k === "kite"){ const al = rad(ang || 96), D = [a * Math.cos(al), a * Math.sin(al)], M = [(a + D[0]) / 2, D[1] / 2], m = Math.hypot(...M), g = hyp(b, a * Math.sin(al / 2)); P = [[0, 0], [a, 0], [M[0] + M[0] / m * g, M[1] + M[1] / m * g], D]; }
    else if(k === "itri") P = [[0, 0], [a, 0], [a / 2, hyp(b, a / 2)]];
    else if(k === "itrap"){ const x = (a - c) / 2, h = hyp(b, x); P = [[0, 0], [a, 0], [a - x, h], [x, h]]; }
    else if(k === "trap"){ const p = a - c, x = (d * d - b * b + p * p) / (2 * p), h = hyp(d, x); P = [[0, 0], [a, 0], [x + c, h], [x, h]]; }
    else { const n = cl.length, e = 2 * Math.PI / n; P = [[0, 0]]; for(let i = 0; i < n - 1; i++) P.push(addP(P[i], [Math.cos(e * i), Math.sin(e * i)], a)); }
    return { k, P, c:cl, L:cl.map(i => A[i]), A:A.slice() };
  }
  /* can those lengths be drawn, and does the shape look like what it is called? */
  function goodS(k, A){ const [a, b, c, d] = A; if(A.some(v => !(v > 0))) return false; if(k === "rect" || k === "para") return a !== b; if(k === "kite") return b !== a && b > a * .78; if(k === "itri") return a !== b && b > a * .56; if(k === "itrap") return a > c && hyp(b, (a - c) / 2) > b * .55 && b !== a && b !== c; if(k === "trap"){ const p = a - c; if(p <= 0 || b + d <= p || Math.abs(b - d) >= p) return false; const x = (d * d - b * b + p * p) / (2 * p); return x >= -1e-9 && x <= p + 1e-9 && hyp(d, x) > 1.6 && new Set(A).size === 4; } return true; }
  const perZ = Z => r6(Z.L.reduce((a, b) => a + b, 0)), needZ = k => new Set(SHC[k]).size;
  /* ---- rolling ---- */
  const rotP = (p, o, a) => { const x = p[0] - o[0], y = p[1] - o[1], c = Math.cos(a), s = Math.sin(a); return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
  const headA = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  function rollZ(Z, t){
    const n = Z.P.length, i = Math.min(n, Math.floor(t + 1e-9)), f = clamp(t - i, 0, 1), j = i % n, at = v => Z.P[(v + n) % n]; let S0 = 0; for(let m = 0; m < i; m++) S0 += Z.L[m % n];
    const h = headA(at(j), at(j + 1)), A = at(j); let P = Z.P.map(p => { const q = rotP(p, A, -h); return [q[0] - A[0] + S0, q[1] - A[1]]; });
    if(f > 0){ const o = [S0 + Z.L[j], 0]; let ex = headA(at(j + 1), at(j + 2)) - h; while(ex <= 0) ex += 2 * Math.PI; while(ex > 2 * Math.PI) ex -= 2 * Math.PI; P = P.map(p => rotP(p, o, -ex * f)); }
    return P;
  }
  const ROB = new Map();
  function rollB(Z){ const key = JSON.stringify(Z.P); let r = ROB.get(key); if(r) return r; r = { x0:0, x1:perZ(Z), y0:0, y1:0 }; const n = Z.P.length; for(let i = 0; i <= n * 6; i++) rollZ(Z, i / 6).forEach(p => { r.x0 = Math.min(r.x0, p[0]); r.x1 = Math.max(r.x1, p[0]); r.y1 = Math.max(r.y1, p[1]); }); if(ROB.size > 60) ROB.clear(); ROB.set(key, r); return r; }
  const bndP = P => ({ x0:Math.min(...P.map(p => p[0])), x1:Math.max(...P.map(p => p[0])), y0:Math.min(...P.map(p => p[1])), y1:Math.max(...P.map(p => p[1])) });

  /* ---- a card with bits cut out ---- */
  const DV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function cutZ(q){
    const { W, H } = q, C = q.C || [], S_ = [], V0 = [[0, 0], [W, 0], [W, H], [0, H]], len = [W, H, W, H], sum = A => A.reduce((a, b) => a + b, 0);
    const cor = at => C.findIndex(c => (c.t === "c" || c.t === "s") && c.at === at), use = at => { const i = cor(at); if(i < 0) return [0, 0]; const c = C[i]; return c.t === "s" ? [c.u, c.v] : [sum(c.u), sum(c.v)]; };   // [along the side coming in, along the side going out]
    for(let s = 0; s < 4; s++){
      const d = DV[s], n = DV[(s + 1) % 4], a = use((s + 3) % 4)[1], z = use(s)[0], from = addP(V0[s], d, a), o = s % 2 ? "v" : "h"; let p = from, x = a;
      const put = (dir, l, e) => { if(l <= 1e-9) return; const q2 = addP(p, dir, l); S_.push(Object.assign({ p, q:q2, len:r6(l) }, e)); p = q2; };
      C.map((c, i) => [c, i]).filter(([c]) => c.t === "n" && c.at === s).sort((u, v) => u[0].p - v[0].p).forEach(([c, i]) => { put(d, c.p - x, { o, on:true, s }); put(n, c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); const f = p; put(d, c.w, { o, cut:i, to:[addP(f, n, -c.d), addP(addP(f, d, c.w), n, -c.d)], s }); put([-n[0], -n[1]], c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); x = c.p + c.w; });
      put(d, len[s] - z - x, { o, on:true, s }); const i = cor(s); if(i < 0) continue; const c = C[i], K = V0[(s + 1) % 4];
      if(c.t === "s"){ const q2 = addP(K, n, c.v); S_.push({ p, q:q2, len:r6(Math.hypot(c.u, c.v)), o:"s", cut:i, gone:[c.u, c.v] }); p = q2; }
      else { let dn = 0, dd = 0; const tu = sum(c.u); c.u.forEach((u, j) => { const f = p; put(n, c.v[j], { o:o === "h" ? "v" : "h", cut:i, to:[addP(f, d, tu - dd), addP(addP(f, n, c.v[j]), d, tu - dd)], s:(s + 1) % 4 }); dn += c.v[j]; const g = p; put(d, u, { o, cut:i, to:[addP(g, n, -dn), addP(addP(g, d, u), n, -dn)], s }); dd += u; }); }
    }
    return { W, H, S:S_, P:S_.map(z => z.p), per:r6(S_.reduce((a, z) => a + z.len, 0)), box:2 * (W + H), ext:r6(2 * sum(C.filter(c => c.t === "n").map(c => c.d))), area:areaP(S_.map(z => z.p)) };
  }
  const areaP = P => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return r6(Math.abs(a) / 2); };
  /* the bits that come out, as outlines */
  function bitsZ(q){ const V0 = [[0, 0], [q.W, 0], [q.W, q.H], [0, q.H]]; return (q.C || []).map(c => { const d = DV[c.at], n = DV[(c.at + 1) % 4], K = V0[(c.at + 1) % 4]; if(c.t === "n"){ const a = addP(V0[c.at], d, c.p), b = addP(a, d, c.w); return [a, b, addP(b, n, c.d), addP(a, n, c.d)]; } if(c.t === "s") return [addP(K, d, -c.u), K, addP(K, n, c.v)]; const tu = c.u.reduce((a, b) => a + b, 0); let p = addP(K, d, -tu); const O_ = [p]; c.u.forEach((u, j) => { p = addP(p, n, c.v[j]); O_.push(p); p = addP(p, d, u); O_.push(p); }); O_.push(K); return O_; }); }

  /* ---- unit squares ---- */
  const cK = (x, y) => x + "," + y, cXY = k => k.split(",").map(Number), N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], nbC = (T, k) => { const [x, y] = cXY(k); return N4.filter(d => T.has(cK(x + d[0], y + d[1]))).length; }, openC = (T, k) => 4 - nbC(T, k), perC = T => [...T].reduce((a, k) => a + openC(T, k), 0);
  const oneC = T => { const A = [...T]; if(!A.length) return true; const S0 = new Set([A[0]]), Q = [A[0]]; while(Q.length){ const [x, y] = cXY(Q.pop()); N4.forEach(d => { const k = cK(x + d[0], y + d[1]); if(T.has(k) && !S0.has(k)){ S0.add(k); Q.push(k); } }); } return S0.size === T.size; };
  const lessC = (T, k) => { const U = new Set(T); U.delete(k); return U; }, okC = (T, k) => T.has(k) && T.size > 1 && openC(T, k) > 0 && oneC(lessC(T, k));
  /* the four sides of a square, each as [p, q], anticlockwise from the bottom; and which are part of the edge */
  const sidesC = k => { const [x, y] = cXY(k); return [[[x, y], [x + 1, y], [0, -1]], [[x + 1, y], [x + 1, y + 1], [1, 0]], [[x + 1, y + 1], [x, y + 1], [0, 1]], [[x, y + 1], [x, y], [-1, 0]]]; }, edgesC = T => { const O_ = []; T.forEach(k => { const [x, y] = cXY(k); sidesC(k).forEach(s => { if(!T.has(cK(x + s[2][0], y + s[2][1]))) O_.push([s[0], s[1], k]); }); }); return O_; };

  /* ================= relate/disc.js: circles, their parts, and pieces cut from them (Stage 4 Length) =================
     After edge.js. A place on a circle is a heading in degrees, anticlockwise from the right; the centre is (0, 0) unless it says otherwise.
       places     onC(a, r, c) the point at heading a · swp(a, b) how far round from a to b, anticlockwise, 0 to 360 · gapA(a, b) the smaller way, 0 to 180 · chL(d, r) the length of a chord that takes d degrees
       edges      an edge is a list of parts, in order round the shape: LN(p, q, name) a straight part, AC(c, r, a0, a1, name) an arc (a1 < a0 goes clockwise: a hollow edge)
                  PCE({ k, r, a, o, … }) → { E:the parts, J:joins that are no longer on the edge, S:how much of it is straight }
                  k: sec a sector · seg a segment · wip part of a ring · bit a semicircle with a semicircle bitten out · win a rectangle and a semicircle · con a triangle and a semicircle · trk two semicircles and a rectangle · qsq a square and a quadrant
       drawing    diskS a circle · arcS an arc · wedD, segD a sector or segment shaded · rimS a point on the circle with its letter outside it (out: further out, when a dot to drag sits on the point · turn: radians clockwise, to keep clear of the letter next to it) · pieceS a piece with its edge · flyD a part of the edge on its way to the line: an arc straightens and keeps its length · thumbD a small picture
     Colours are roles: a radius is blue, any other straight edge amber, an arc purple, a join grey and dotted. */
  const RADC = "#2563eb", RADT = "#1d4ed8", CHC = "#d97706", CHT = "#b45309", ARC = "#7c3aed", ARCT = "#6d28d9", PCF = "#f5f3ff", JNC = "#94a3b8", DGR = Math.PI / 180;
  const onC = (a, r, c) => [(c ? c[0] : 0) + r * Math.cos(a * DGR), (c ? c[1] : 0) + r * Math.sin(a * DGR)], nrm = a => ((a % 360) + 360) % 360, swp = (a, b) => nrm(b - a), gapA = (a, b) => { const d = swp(a, b); return d > 180 ? 360 - d : d; }, chL = (d, r) => 2 * r * Math.sin(d * DGR / 2), hdg = (x, y) => nrm(Math.atan2(y, x) / DGR);
  const arcP = (c, r, a0, a1) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), P = []; for(let i = 0; i <= n; i++) P.push(onC(a0 + (a1 - a0) * i / n, r, c)); return P; };
  const LN = (p, q, n) => ({ t:"l", p, q, n, len:Math.hypot(q[0] - p[0], q[1] - p[1]) }), AC = (c, r, a0, a1, n) => ({ t:"a", c, r, a0, a1, n:n || "arc", len:r * Math.abs(a1 - a0) * DGR }), ptsE = e => e.t === "l" ? [e.p, e.q] : arcP(e.c, e.r, e.a0, e.a1), outE = E => { const P = []; E.forEach(e => { ptsE(e).forEach((p, i) => { if(!P.length || i > 0 || Math.hypot(P[P.length - 1][0] - p[0], P[P.length - 1][1] - p[1]) > 1e-6) P.push(p); }); }); return P; };
  function PCE(z){
    const { k, r } = z, a = z.a, o = z.o || 0, C = [0, 0]; let E, J = [];
    if(k === "sec"){ const A = onC(o, r), B = onC(o + a, r); E = [LN(C, A, "radius"), AC(C, r, o, o + a), LN(B, C, "radius")]; }
    else if(k === "seg"){ const A = onC(o, r), B = onC(o + a, r); E = [AC(C, r, o, o + a), LN(B, A, Math.abs(a - 180) < 1e-6 ? "diameter" : "chord")]; }
    else if(k === "wip"){ const i = z.i; E = [AC(C, r, o, o + a, "outer arc"), LN(onC(o + a, r), onC(o + a, i), "straight"), AC(C, i, o + a, o, "inner arc"), LN(onC(o, i), onC(o, r), "straight")]; }
    else if(k === "bit"){ const h = r / 2; E = [LN(onC(o + 180, r), C, "radius"), AC(onC(o, h), h, o + 180, o, "inner arc"), AC(C, r, o, o + 180, "outer arc")]; }
    else if(k === "win"){ const h = z.h; E = [LN([-r, -h], [r, -h], "straight"), LN([r, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [-r, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "con"){ const h = Math.sqrt(z.s * z.s - r * r); E = [LN([0, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [0, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "trk"){ const w = z.w / 2; E = [LN([-w, -r], [w, -r], "straight"), AC([w, 0], r, -90, 90), LN([w, r], [-w, r], "straight"), AC([-w, 0], r, 90, 270)]; J = [LN([w, -r], [w, r], "join"), LN([-w, r], [-w, -r], "join")]; }
    else { E = [LN([-r, 0], [0, 0], "straight"), LN([0, 0], [r, 0], "radius"), AC(C, r, 0, 90), LN([0, r], [-r, r], "straight"), LN([-r, r], [-r, 0], "straight")]; J = [LN([0, 0], [0, r], "join")]; }
    return { E, J, S:r6(E.reduce((s, e) => s + (e.t === "l" ? e.len : 0), 0)), A:E.reduce((s, e) => s + (e.t === "a" ? e.len : 0), 0) };
  }
  const bndE = E => { const P = outE(E), X = P.map(p => p[0]), Y = P.map(p => p[1]); return { x0:Math.min(...X), x1:Math.max(...X), y0:Math.min(...Y), y1:Math.max(...Y) }; }, colE = e => e.t === "a" ? ARC : /^radius/.test(e.n) ? RADC : CHC, tcE = e => e.t === "a" ? ARCT : /^radius/.test(e.n) ? RADT : CHT;

  /* ================= relate/joins.js: shapes made of two shapes, and a walk round the edge (Stage 4 Length) =================
     After edge.js and disc.js. A shape is its edge, in order round it (LN and AC from disc.js), and what is inside.
       shapes     JN(z) → { E the edge · J the joins, which nobody walks along · F the two shapes, as corners to fill · C a piece that has been cut out }
                  z.k: sec a sector { r, a, o where it starts } · sem a semicircle { d } · qua a quarter circle { r } · win a rectangle with a semicircle on top { w, h } · bit the same semicircle cut out of it { w, h } · con a triangle with a semicircle on it { r, s } · qsq a square and a quarter circle { r }
                       trk two straights and two half circles { w a straight, d across } · rrc a rectangle with round corners { w, h, r } · two semicircles in a row { p:[diameters] } · dsg any two shapes { a, w, h, b, e, i which side, cut, fl turned over }
                  rec, tri (equal sides), sem and qua can be a or b of dsg; sdJ(z) its straight sides · okJ(z) does the cut-out fit?
       lengths    each part has v, its length as { n, k }: n + kπ · smV(E) all of them · nmV(v) a number · txV(v, u) "6π + 12 cm" · bxJ(Z) the room it needs
       walking    onE(E, s) → { p, h, i } a place s along the edge, the heading there, and which part it is · tmE(E) when each part is walked, and when it lands · antS an ant, seen from above
       the line   frJ(b, B, C, o) the picture above and the line below it (the picture can be bigger, up to 2.2 times: W.sl is the scale of the line. o.free: as big as it fits · o.l, o.r: room beside the line for a name and a total) · lnJ the parts laid end to end · flyJ a part on its way down
     Colours are roles, as in disc.js: a radius is blue, any other straight edge amber, an arc purple, a join grey and dotted. */
  const kV = k => ({ n:0, k:r6(k) }), nV_ = n => ({ n:r6(n), k:0 }), adV = (a, b) => ({ n:r6(a.n + b.n), k:r6(a.k + b.k) }), nmV = v => v.n + v.k * Math.PI, smV = E => E.reduce((s, e) => adV(s, e.v), { n:0, k:0 });
  const pV = k => `${Math.abs(k - 1) < 1e-6 ? "" : vs(k)}π`, txV = (v, u) => `${v.k && v.n ? `${pV(v.k)} + ${vs(v.n)}` : v.k ? pV(v.k) : vs(v.n)}${u ? ` ${u}` : ""}`;
  const LNv = (p, q, n, v) => { const e = LN(p, q, n); e.v = nV_(v == null ? e.len : v); return e; }, ACv = (c, r, a0, a1, n) => { const e = AC(c, r, a0, a1, n); e.v = kV(r * Math.abs(a1 - a0) / 180); return e; };
  const TR3 = Math.sqrt(3) / 2;
  function JN(z){
    const k = z.k, C = [0, 0]; let E, J = [], F = null, X = null;
    if(k === "sec"){ const o = z.o || 0, r = z.r, A = onC(o, r), B = onC(o + z.a, r); E = [LNv(C, A, "radius", r), ACv(C, r, o, o + z.a), LNv(B, C, "radius", r)]; }
    else if(k === "sem"){ const r = z.d / 2; E = [LNv([-r, 0], [r, 0], "diameter", z.d), ACv(C, r, 0, 180)]; }
    else if(k === "qua"){ const r = z.r; E = [LNv(C, [r, 0], "radius", r), ACv(C, r, 0, 90), LNv([0, r], C, "radius", r)]; }
    else if(k === "win"){ const r = z.w / 2, h = z.h; E = [LNv([-r, -h], [r, -h], "straight", z.w), LNv([r, -h], [r, 0], "straight", h), ACv(C, r, 0, 180), LNv([-r, 0], [-r, -h], "straight", h)]; J = [LNv([-r, 0], [r, 0], "join", z.w)]; F = [[[-r, -h], [r, -h], [r, 0], [-r, 0]], arcP(C, r, 0, 180)]; }
    else if(k === "bit"){ const r = z.w / 2, h = z.h; E = [LNv([-r, -h], [r, -h], "straight", z.w), LNv([r, -h], [r, 0], "straight", h), ACv(C, r, 0, -180, "inner arc"), LNv([-r, 0], [-r, -h], "straight", h)]; J = [LNv([-r, 0], [r, 0], "join", z.w)]; X = arcP(C, r, 180, 360); }
    else if(k === "con"){ const r = z.r, h = Math.sqrt(z.s * z.s - r * r); E = [LNv([0, -h], [r, 0], "straight", z.s), ACv(C, r, 0, 180), LNv([-r, 0], [0, -h], "straight", z.s)]; J = [LNv([-r, 0], [r, 0], "join", 2 * r)]; F = [[[0, -h], [r, 0], [-r, 0]], arcP(C, r, 0, 180)]; }
    else if(k === "qsq"){ const r = z.r; E = [LNv([-r, 0], C, "straight", r), LNv(C, [r, 0], "radius", r), ACv(C, r, 0, 90), LNv([0, r], [-r, r], "straight", r), LNv([-r, r], [-r, 0], "straight", r)]; J = [LNv(C, [0, r], "join", r)]; F = [[[-r, 0], C, [0, r], [-r, r]], [C].concat(arcP(C, r, 0, 90))]; }
    else if(k === "trk"){ const w = z.w / 2, r = z.d / 2; E = [LNv([-w, -r], [w, -r], "straight", z.w), ACv([w, 0], r, -90, 90), LNv([w, r], [-w, r], "straight", z.w), ACv([-w, 0], r, 90, 270)]; J = [LNv([w, -r], [w, r], "join", z.d), LNv([-w, r], [-w, -r], "join", z.d)]; F = [[[-w, -r], [w, -r], [w, r], [-w, r]], arcP([w, 0], r, -90, 90), arcP([-w, 0], r, 90, 270)]; }
    else if(k === "rrc"){ const a = z.w / 2, b = z.h / 2, r = z.r, x = a - r, y = b - r; E = [LNv([-x, -b], [x, -b], "straight", 2 * x), ACv([x, -y], r, -90, 0), LNv([a, -y], [a, y], "straight", 2 * y), ACv([x, y], r, 0, 90), LNv([x, b], [-x, b], "straight", 2 * x), ACv([-x, y], r, 90, 180), LNv([-a, y], [-a, -y], "straight", 2 * y), ACv([-x, -y], r, 180, 270)]; }
    else if(k === "two"){ const D = z.p.reduce((s, v) => s + v, 0); let x = -D / 2; E = []; z.p.forEach(d => { E.push(ACv([x + d / 2, 0], d / 2, 180, 0, "arc")); x += d; }); }
    else return dsgJ(z);
    return { E, J, F:F || [outE(E)], C:X };
  }
  /* ---------------- any two shapes, joined along a whole side ---------------- */
  function bsJ(a, w, h){
    if(a === "rec") return [LNv([0, 0], [w, 0], "straight", w), LNv([w, 0], [w, h], "straight", h), LNv([w, h], [0, h], "straight", w), LNv([0, h], [0, 0], "straight", h)];
    if(a === "tri"){ const T = [w / 2, w * TR3]; return [LNv([0, 0], [w, 0], "straight", w), LNv([w, 0], T, "straight", w), LNv(T, [0, 0], "straight", w)]; }
    if(a === "sem") return [LNv([0, 0], [w, 0], "diameter", w), ACv([w / 2, 0], w / 2, 0, 180)];
    return [LNv([0, 0], [w, 0], "radius", w), ACv([0, 0], w, 0, 90), LNv([0, w], [0, 0], "radius", w)];
  }
  const sdJ = z => bsJ(z.a, z.w, z.h).map((e, i) => e.t === "l" ? i : -1).filter(i => i >= 0), okJ = z => !z.cut || z.a === "rec" && (z.b === "sem" || z.b === "qua") && (L => { const o = z.i % 2 ? z.w : z.h; return z.b === "sem" ? o > L / 2 + 1e-6 : o > L + 1e-6; })(z.i % 2 ? z.h : z.w);
  function dsgJ(z){
    const B = bsJ(z.a, z.w, z.h); if(!z.b || !B[z.i] || B[z.i].t !== "l") return { E:B, J:[], F:[outE(B)], C:null };
    const s = B[z.i], p = s.p, q = s.q, L = s.v.n, u = [(q[0] - p[0]) / s.len, (q[1] - p[1]) / s.len], g = z.cut ? -1 : 1, n = [u[1] * g, -u[0] * g], at = (a, b) => [p[0] + u[0] * a + n[0] * b, p[1] + u[1] * a + n[1] * b], hd = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DGR; let A;
    if(z.b === "sem"){ const c = at(L / 2, 0), a0 = hd(c, p); A = [ACv(c, L / 2, a0, a0 + 180 * g, z.cut ? "inner arc" : "arc")]; }
    else if(z.b === "qua"){ if(z.fl){ const a0 = hd(q, p); A = [ACv(q, L, a0, a0 + 90 * g, z.cut ? "inner arc" : "arc"), LNv(at(L, L), q, "radius", L)]; } else { const a0 = hd(p, at(0, L)); A = [LNv(p, at(0, L), "radius", L), ACv(p, L, a0, a0 + 90 * g, z.cut ? "inner arc" : "arc")]; } }
    else if(z.b === "rec") A = [LNv(p, at(0, z.e), "straight", z.e), LNv(at(0, z.e), at(L, z.e), "straight", L), LNv(at(L, z.e), q, "straight", z.e)];
    else { const T = at(L / 2, L * TR3); A = [LNv(p, T, "straight", L), LNv(T, q, "straight", L)]; }
    /* a quarter circle cut out of a corner takes a piece of the next side with it */
    if(z.cut && z.b === "qua"){ const m = B.length, k = z.fl ? (z.i + 1) % m : (z.i + m - 1) % m, c = z.fl ? q : p, t = z.fl ? at(L, L) : at(0, L), o = B[k], ad = outE(A), E = B.slice(); E[k] = z.fl ? LNv(t, o.q, "straight", o.v.n - L) : LNv(o.p, t, "straight", o.v.n - L); E[z.i] = A.find(e => e.t === "a"); return { E, J:[LNv(p, q, "join", L), LNv(c, t, "join", L)], F:[outE(E)], C:ad }; }
    const E = B.slice(0, z.i).concat(A, B.slice(z.i + 1)), ad = outE(A); return { E, J:[LNv(p, q, "join", L)], F:z.cut ? [outE(E)] : [outE(B), ad], C:z.cut ? ad : null };
  }
  const bxJ = (Z, m) => { const P = [].concat(...Z.F).concat(Z.E.length ? outE(Z.E) : []), X = P.map(p => p[0]), Y = P.map(p => p[1]), g = m || 0; return { x0:Math.min(...X) - g, x1:Math.max(...X) + g, y0:Math.min(...Y) - g, y1:Math.max(...Y) + g }; };

  /* ---------------- walking ---------------- */
  function onE(E, s){ let i = 0; while(i < E.length - 1 && s > E[i].len + 1e-9){ s -= E[i].len; i++; } const e = E[i], t = clamp(s / e.len, 0, 1); if(e.t === "l") return { p:lerp2(e.p, e.q, t), h:Math.atan2(e.q[1] - e.p[1], e.q[0] - e.p[0]) / DGR, i, t }; const a = e.a0 + (e.a1 - e.a0) * t; return { p:onC(a, e.r, e.c), h:a + (e.a1 > e.a0 ? 90 : -90), i, t }; }
  /* the walk takes most of the time, and each part goes down to the line as soon as it has been walked. t 0–1 → s how far the ant has gone, fl(i) how far down part i is */
  const tmE = E => { const T = E.reduce((a, e) => a + e.len, 0), W = .84, B = []; let c = 0; E.forEach(e => { c += e.len; B.push(c / T * W); }); return { T, s:t => Math.min(1, t / W) * T, fl:(i, t) => seg(t, B[i], B[i] + 1 - W) }; };
  return { SHN, SHC, SHP, goodS, perZ, needZ, anN, cutZ, bitsZ, areaP, cK, cXY, nbC, openC, perC, oneC, lessC, okC, sidesC, edgesC, onC, arcP, LN, AC, LNv, ACv, outE, ptsE, chL, JN, sdJ, okJ, bxJ, nmV, smV, txV, hyp };
})();
ENG.wf = (function(HOOK){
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
     WHAT FRACTION OF THE WAY ROUND?: settings
     ===================================================================== */
  const STORE = "mmt.whatFractionRound.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"The gate", 2:"What fraction?", 3:"Any angle", 4:"Back again" };
  const SET0 = { tab:1, lev:"mix", team:"one", num:true };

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


  /* ================= relate/edge.js: every perimeter is one line, bent (Stage 4 Length) =================
     After parts.js. A shape is Z = { P:[points, anticlockwise, y up], L:[side lengths], c:[class of each side] }: sides of the same class are equal,
     and get the same marks and the same colour. Side 0 lies on the ground from (0, 0).
       shapes     SHP(kind, lengths, turn) sq rect rhom para kite itri etri itrap trap reg5 reg6 reg8 · SHN its name, SHC which sides are equal, needZ how few lengths fix the perimeter
       rolling    rollZ(Z, t) the shape after t sides have come down (t = n is one full turn), exactly as a wheel rolls: each side keeps its length and is left behind on the ground · rollB the room that takes
       cards      a W by H card with bits cut out: cutZ({ W, H, C:[…] }) → sides with where each one goes when it is pushed out (to), or that it can’t be (left:true)
                  C: { t:"c", at:0…3, u:[…], v:[…] } a corner (0 bottom right, then anticlockwise) cut in steps · { t:"n", at:0…3 side, p, w, d } a notch · { t:"s", at, u, v } a straight snip
       frames     frE(box, bounds, o) fits a picture and keeps it to scale · mixE glides between two (a camera, so nothing changes length on its own)
       drawing    fillE, sideE (a side, its marks, its number outside), linE (pieces on the edge line), brkE a bracket under it (lo: its words never start to the left of this), ropeE a string, flyE a side on its way from the shape to the line
       squares    cells as "x,y": edgesC the sides of the edge, openC how many of a square’s sides are open, perC, okC can it be taken and leave one piece
     Colours: classes amber, blue, teal, pink. Purple is kept for curved edges (later phases). */
  const EL = ["#d97706", "#2563eb", "#0d9488", "#db2777"], ET = ["#b45309", "#1d4ed8", "#0f766e", "#be185d"], EH = "#d97706", EV = "#2563eb", ELF = "#db2777", ROPE = "#92400e", CARD = "#fff7ed";
  const hyp = (a, b) => Math.sqrt(Math.max(0, a * a - b * b)), rad = d => d * Math.PI / 180, addP = (p, q, k) => [p[0] + q[0] * (k == null ? 1 : k), p[1] + q[1] * (k == null ? 1 : k)];
  const SHN = { sq:"square", rect:"rectangle", rhom:"rhombus", para:"parallelogram", kite:"kite", itri:"isosceles triangle", etri:"equilateral triangle", itrap:"isosceles trapezium", trap:"trapezium", reg5:"regular pentagon", reg6:"regular hexagon", reg8:"regular octagon" };
  const SHC = { sq:[0, 0, 0, 0], rhom:[0, 0, 0, 0], rect:[0, 1, 0, 1], para:[0, 1, 0, 1], kite:[0, 1, 1, 0], itri:[0, 1, 1], etri:[0, 0, 0], itrap:[0, 1, 2, 1], trap:[0, 1, 2, 3], reg5:Array(5).fill(0), reg6:Array(6).fill(0), reg8:Array(8).fill(0) };
  const anN = n => /^(isos|equi|oct)/.test(n) ? `an ${n}` : `a ${n}`;
  /* A = one length for each class. ang: the angle at the bottom left corner, where a shape has a choice */
  function SHP(k, A, ang){
    const [a, b, c, d] = A, cl = SHC[k], th = rad(ang || 65); let P;
    if(k === "sq") P = [[0, 0], [a, 0], [a, a], [0, a]]; else if(k === "rect") P = [[0, 0], [a, 0], [a, b], [0, b]];
    else if(k === "rhom" || k === "para"){ const s = k === "rhom" ? a : b, w = [s * Math.cos(th), s * Math.sin(th)]; P = [[0, 0], [a, 0], [a + w[0], w[1]], w]; }
    else if(k === "kite"){ const al = rad(ang || 96), D = [a * Math.cos(al), a * Math.sin(al)], M = [(a + D[0]) / 2, D[1] / 2], m = Math.hypot(...M), g = hyp(b, a * Math.sin(al / 2)); P = [[0, 0], [a, 0], [M[0] + M[0] / m * g, M[1] + M[1] / m * g], D]; }
    else if(k === "itri") P = [[0, 0], [a, 0], [a / 2, hyp(b, a / 2)]];
    else if(k === "itrap"){ const x = (a - c) / 2, h = hyp(b, x); P = [[0, 0], [a, 0], [a - x, h], [x, h]]; }
    else if(k === "trap"){ const p = a - c, x = (d * d - b * b + p * p) / (2 * p), h = hyp(d, x); P = [[0, 0], [a, 0], [x + c, h], [x, h]]; }
    else { const n = cl.length, e = 2 * Math.PI / n; P = [[0, 0]]; for(let i = 0; i < n - 1; i++) P.push(addP(P[i], [Math.cos(e * i), Math.sin(e * i)], a)); }
    return { k, P, c:cl, L:cl.map(i => A[i]), A:A.slice() };
  }
  /* can those lengths be drawn, and does the shape look like what it is called? */
  function goodS(k, A){ const [a, b, c, d] = A; if(A.some(v => !(v > 0))) return false; if(k === "rect" || k === "para") return a !== b; if(k === "kite") return b !== a && b > a * .78; if(k === "itri") return a !== b && b > a * .56; if(k === "itrap") return a > c && hyp(b, (a - c) / 2) > b * .55 && b !== a && b !== c; if(k === "trap"){ const p = a - c; if(p <= 0 || b + d <= p || Math.abs(b - d) >= p) return false; const x = (d * d - b * b + p * p) / (2 * p); return x >= -1e-9 && x <= p + 1e-9 && hyp(d, x) > 1.6 && new Set(A).size === 4; } return true; }
  const perZ = Z => r6(Z.L.reduce((a, b) => a + b, 0)), needZ = k => new Set(SHC[k]).size;
  /* ---- rolling ---- */
  const rotP = (p, o, a) => { const x = p[0] - o[0], y = p[1] - o[1], c = Math.cos(a), s = Math.sin(a); return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
  const headA = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  function rollZ(Z, t){
    const n = Z.P.length, i = Math.min(n, Math.floor(t + 1e-9)), f = clamp(t - i, 0, 1), j = i % n, at = v => Z.P[(v + n) % n]; let S0 = 0; for(let m = 0; m < i; m++) S0 += Z.L[m % n];
    const h = headA(at(j), at(j + 1)), A = at(j); let P = Z.P.map(p => { const q = rotP(p, A, -h); return [q[0] - A[0] + S0, q[1] - A[1]]; });
    if(f > 0){ const o = [S0 + Z.L[j], 0]; let ex = headA(at(j + 1), at(j + 2)) - h; while(ex <= 0) ex += 2 * Math.PI; while(ex > 2 * Math.PI) ex -= 2 * Math.PI; P = P.map(p => rotP(p, o, -ex * f)); }
    return P;
  }
  const ROB = new Map();
  function rollB(Z){ const key = JSON.stringify(Z.P); let r = ROB.get(key); if(r) return r; r = { x0:0, x1:perZ(Z), y0:0, y1:0 }; const n = Z.P.length; for(let i = 0; i <= n * 6; i++) rollZ(Z, i / 6).forEach(p => { r.x0 = Math.min(r.x0, p[0]); r.x1 = Math.max(r.x1, p[0]); r.y1 = Math.max(r.y1, p[1]); }); if(ROB.size > 60) ROB.clear(); ROB.set(key, r); return r; }
  const bndP = P => ({ x0:Math.min(...P.map(p => p[0])), x1:Math.max(...P.map(p => p[0])), y0:Math.min(...P.map(p => p[1])), y1:Math.max(...P.map(p => p[1])) });

  /* ---- a card with bits cut out ---- */
  const DV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function cutZ(q){
    const { W, H } = q, C = q.C || [], S_ = [], V0 = [[0, 0], [W, 0], [W, H], [0, H]], len = [W, H, W, H], sum = A => A.reduce((a, b) => a + b, 0);
    const cor = at => C.findIndex(c => (c.t === "c" || c.t === "s") && c.at === at), use = at => { const i = cor(at); if(i < 0) return [0, 0]; const c = C[i]; return c.t === "s" ? [c.u, c.v] : [sum(c.u), sum(c.v)]; };   // [along the side coming in, along the side going out]
    for(let s = 0; s < 4; s++){
      const d = DV[s], n = DV[(s + 1) % 4], a = use((s + 3) % 4)[1], z = use(s)[0], from = addP(V0[s], d, a), o = s % 2 ? "v" : "h"; let p = from, x = a;
      const put = (dir, l, e) => { if(l <= 1e-9) return; const q2 = addP(p, dir, l); S_.push(Object.assign({ p, q:q2, len:r6(l) }, e)); p = q2; };
      C.map((c, i) => [c, i]).filter(([c]) => c.t === "n" && c.at === s).sort((u, v) => u[0].p - v[0].p).forEach(([c, i]) => { put(d, c.p - x, { o, on:true, s }); put(n, c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); const f = p; put(d, c.w, { o, cut:i, to:[addP(f, n, -c.d), addP(addP(f, d, c.w), n, -c.d)], s }); put([-n[0], -n[1]], c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); x = c.p + c.w; });
      put(d, len[s] - z - x, { o, on:true, s }); const i = cor(s); if(i < 0) continue; const c = C[i], K = V0[(s + 1) % 4];
      if(c.t === "s"){ const q2 = addP(K, n, c.v); S_.push({ p, q:q2, len:r6(Math.hypot(c.u, c.v)), o:"s", cut:i, gone:[c.u, c.v] }); p = q2; }
      else { let dn = 0, dd = 0; const tu = sum(c.u); c.u.forEach((u, j) => { const f = p; put(n, c.v[j], { o:o === "h" ? "v" : "h", cut:i, to:[addP(f, d, tu - dd), addP(addP(f, n, c.v[j]), d, tu - dd)], s:(s + 1) % 4 }); dn += c.v[j]; const g = p; put(d, u, { o, cut:i, to:[addP(g, n, -dn), addP(addP(g, d, u), n, -dn)], s }); dd += u; }); }
    }
    return { W, H, S:S_, P:S_.map(z => z.p), per:r6(S_.reduce((a, z) => a + z.len, 0)), box:2 * (W + H), ext:r6(2 * sum(C.filter(c => c.t === "n").map(c => c.d))), area:areaP(S_.map(z => z.p)) };
  }
  const areaP = P => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return r6(Math.abs(a) / 2); };
  /* the bits that come out, as outlines */
  function bitsZ(q){ const V0 = [[0, 0], [q.W, 0], [q.W, q.H], [0, q.H]]; return (q.C || []).map(c => { const d = DV[c.at], n = DV[(c.at + 1) % 4], K = V0[(c.at + 1) % 4]; if(c.t === "n"){ const a = addP(V0[c.at], d, c.p), b = addP(a, d, c.w); return [a, b, addP(b, n, c.d), addP(a, n, c.d)]; } if(c.t === "s") return [addP(K, d, -c.u), K, addP(K, n, c.v)]; const tu = c.u.reduce((a, b) => a + b, 0); let p = addP(K, d, -tu); const O_ = [p]; c.u.forEach((u, j) => { p = addP(p, n, c.v[j]); O_.push(p); p = addP(p, d, u); O_.push(p); }); O_.push(K); return O_; }); }

  /* ---- frames ---- */
  const frM = (s, ox, oy) => ({ s, ox, oy, X:x => ox + s * x, Y:y => oy - s * y, P:p => [ox + s * p[0], oy - s * p[1]], ix:x => (x - ox) / s, iy:y => (oy - y) / s });
  /* o = { l, r, t, b room kept for words, max the biggest one unit can be, foot:true stand it at the bottom } */
  function frE(b, B, o){ o = o || {}; const l = o.l || 0, r = o.r || 0, t = o.t || 0, z = o.b || 0, w = Math.max(20, b.w - l - r), h = Math.max(20, b.h - t - z), bw = B.x1 - B.x0 || 1, bh = B.y1 - B.y0 || 1, s = Math.min(w / bw, h / bh, o.max || 1e9), sy = h - bh * s; return frM(s, b.x + l + (w - bw * s) / 2 - B.x0 * s, b.y + t + h - (o.foot ? Math.min(sy, sy * (o.foot === true ? 0 : o.foot)) : sy / 2) + B.y0 * s); }
  const mixE = (A, B, t) => t <= 0 ? A : t >= 1 ? B : frM(lerp(A.s, B.s, t), lerp(A.ox, B.ox, t), lerp(A.oy, B.oy, t));

  /* ---- drawing ---- */
  const fillE = (sp, key, F, P, o) => { o = o || {}; const Q = P.map(F.P); sp.push(pgS(key, Q, { fill:o.f || CARD, c:o.c || "none", sw:o.sw || 1.5, dash:o.dash, o:o.o == null ? 1 : o.o, z:o.z || 0 })); };
  const elw = () => Math.max(3.4, G.u * .27);
  const ticksS = (p, q, n, c, w) => { if(!n) return ""; const d = unit2(p, q), m = lerp2(p, q, .5), g = G.u * .34, l = G.u * .46; let h = ""; for(let i = 0; i < n; i++){ const k = (i - (n - 1) / 2) * g, x = m[0] + d[0] * k, y = m[1] + d[1] * k; h += `M${f1(x - d[1] * l)} ${f1(y + d[0] * l)}L${f1(x + d[1] * l)} ${f1(y - d[0] * l)}`; } return `<path d="${h}" stroke="${c || COL.ink}" stroke-width="${f1(w || Math.max(2, G.u * .13))}" stroke-linecap="round" fill="none"/>`; };
  /* a side: p, q on the screen. o = { c, n ticks, h its number, hc colour of the number, side 1 or −1 (which side its number goes), o, sw, dash, ro how much of the number shows, gap further off the line (a dot to drag sits on it) } */
  function sideE(sp, key, p, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .01) return; const sw = o.sw || elw(); sp.push(Object.assign(lnS(key, p, q, o.c, { sw, dash:o.dash, o:op, z:o.z == null ? 2 : o.z }))); if(o.n) sp.push(rawS(key + "k", ticksS(p, q, o.n), { z:3, o:op * (o.no == null ? 1 : o.no) }));
    if(o.h && (o.ro == null || o.ro > .02)){ const d = unit2(p, q), s = o.side || 1, nx = d[1] * s, ny = -d[0] * s, fs = o.fs || u * 1.12, w = txW(o.h, fs) / 2, g = sw / 2 + u * (o.n ? .62 : .34) + (o.gap || 0), off = Math.abs(nx) * w + Math.abs(ny) * fs * .42 + g, at = (t, k) => { const m = lerp2(p, q, t), z = k * off; return { x:m[0] + nx * z, y:m[1] + ny * z + fs * .35 }; }, A = [at(.5, 1), at(.36, 1), at(.64, 1)]; if(o.in !== false) A.push(at(.5, -1), at(.35, -1), at(.65, -1)); A.forEach((a, i) => { a.pen = i > 2 ? 6 : i ? 1 : 0; });
      sp.push(txS(key + "t", A[0].x, A[0].y, o.h, { fs, c:o.hc || o.c, alts:A.slice(1), pri:o.pri || 6, o:op * (o.ro == null ? 1 : o.ro), z:4, own:!!o.own, fix:!!o.fix })); }
  }
  /* pieces laid on the line. T = [{ x, l, c, h, n, o }] in units from 0; y the height of the line on the screen */
  function linE(sp, key, F, y, T, o){
    o = o || {}; const u = G.u, sw = o.sw || Math.max(7, u * .5), fs = o.fs || u; T.forEach((z, i) => { const op = z.o == null ? 1 : z.o; if(op <= .01) return; const x0 = F.X(z.x), x1 = F.X(z.x + z.l), yy = y - (z.up || 0); sp.push(rawS(key + i, `<rect x="${f1(x0)}" y="${f1(yy - sw / 2)}" width="${f1(Math.max(1, x1 - x0))}" height="${f1(sw)}" fill="${z.c}" stroke="#fff" stroke-width="1.6"/>` + (z.n ? ticksS([x0, yy], [x1, yy], z.n, "#fff", Math.max(1.8, u * .11)).replace(/<path/, `<path transform="translate(0 0)"`) : ""), { z:2, o:op, lines:[{ x1:x0, y1:yy, x2:x1, y2:yy }] }));
      if(z.h){ const w = txW(z.h, fs), f = Math.min(1, (x1 - x0 + fs * .5) / Math.max(1, w)); if(f > .62) sp.push(txS(key + "t" + i, (x0 + x1) / 2, yy + sw / 2 + fs * (.95 + (z.dn || 0)), z.h, { fs:fs * Math.min(1, f), c:z.hc || z.c, fix:true, own:true, o:op * (z.ho == null ? 1 : z.ho), z:4 })); } });
  }
  const brkE = (sp, key, F, y, a, b, h, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, x0 = F.X(a) + 2, x1 = F.X(b) - 2, d = o.up ? -1 : 1, g = u * .42 * d, m = (x0 + x1) / 2; sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(y)}V${f1(y + g)}H${f1(x1)}V${f1(y)}M${f1(m)} ${f1(y + g)}V${f1(y + g * 1.9)}" stroke="${o.c || COL.muted}" stroke-width="2" fill="none"/>`, { z:2, o:op })); if(h) sp.push(txS(key + "t", o.lo == null ? m : Math.max(m, o.lo + txW(h, o.fs || u * 1.05) / 2), o.up ? y + g * 1.9 - u * .3 : y + g * 1.9 + u * 1.02, h, { fs:o.fs || u * 1.05, c:o.c || COL.ink, fix:true, own:true, o:op, z:4 })); };
  /* a string round a shape, or straight: dashes that look twisted */
  const ropeE = (sp, key, Q, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const w = Math.max(3, G.u * .24), d = Q.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("") + (o.shut ? "Z" : ""); sp.push(rawS(key, `<path d="${d}" stroke="${ROPE}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#fcd9a8" stroke-width="${f1(w * .42)}" stroke-dasharray="${f1(w * 1.1)} ${f1(w * 1.3)}" fill="none" stroke-linejoin="round"/>`, { z:o.z == null ? 1 : o.z, o:op, lines:Q.map((p, i) => i || o.shut ? { x1:Q[(i || Q.length) - 1][0], y1:Q[(i || Q.length) - 1][1], x2:p[0], y2:p[1] } : null).filter(Boolean) })); };
  /* side i of a shape on its way to its place on the line: it slides and turns, and keeps its length. Screen points in, screen points out */
  function flyE(p, q, x, y, t){ if(t <= 0) return [p, q]; const L = dist(p, q), a = Math.atan2(q[1] - p[1], q[0] - p[0]), m = lerp2(p, q, .5), e = [x + L / 2, y], c = lerp2(m, e, t); let b = a; while(b > Math.PI / 2 + 1e-9) b -= Math.PI; while(b < -Math.PI / 2 - 1e-9) b += Math.PI; const g = b * (1 - t), f = [Math.cos(g) * L / 2, Math.sin(g) * L / 2]; return [[c[0] - f[0], c[1] - f[1]], [c[0] + f[0], c[1] + f[1]]]; }

  /* ---- unit squares ---- */
  const cK = (x, y) => x + "," + y, cXY = k => k.split(",").map(Number), N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], nbC = (T, k) => { const [x, y] = cXY(k); return N4.filter(d => T.has(cK(x + d[0], y + d[1]))).length; }, openC = (T, k) => 4 - nbC(T, k), perC = T => [...T].reduce((a, k) => a + openC(T, k), 0);
  const oneC = T => { const A = [...T]; if(!A.length) return true; const S0 = new Set([A[0]]), Q = [A[0]]; while(Q.length){ const [x, y] = cXY(Q.pop()); N4.forEach(d => { const k = cK(x + d[0], y + d[1]); if(T.has(k) && !S0.has(k)){ S0.add(k); Q.push(k); } }); } return S0.size === T.size; };
  const lessC = (T, k) => { const U = new Set(T); U.delete(k); return U; }, okC = (T, k) => T.has(k) && T.size > 1 && openC(T, k) > 0 && oneC(lessC(T, k));
  /* the four sides of a square, each as [p, q], anticlockwise from the bottom; and which are part of the edge */
  const sidesC = k => { const [x, y] = cXY(k); return [[[x, y], [x + 1, y], [0, -1]], [[x + 1, y], [x + 1, y + 1], [1, 0]], [[x + 1, y + 1], [x, y + 1], [0, 1]], [[x, y + 1], [x, y], [-1, 0]]]; }, edgesC = T => { const O_ = []; T.forEach(k => { const [x, y] = cXY(k); sidesC(k).forEach(s => { if(!T.has(cK(x + s[2][0], y + s[2][1]))) O_.push([s[0], s[1], k]); }); }); return O_; };


  /* ================= relate/disc.js: circles, their parts, and pieces cut from them (Stage 4 Length) =================
     After edge.js. A place on a circle is a heading in degrees, anticlockwise from the right; the centre is (0, 0) unless it says otherwise.
       places     onC(a, r, c) the point at heading a · swp(a, b) how far round from a to b, anticlockwise, 0 to 360 · gapA(a, b) the smaller way, 0 to 180 · chL(d, r) the length of a chord that takes d degrees
       edges      an edge is a list of parts, in order round the shape: LN(p, q, name) a straight part, AC(c, r, a0, a1, name) an arc (a1 < a0 goes clockwise: a hollow edge)
                  PCE({ k, r, a, o, … }) → { E:the parts, J:joins that are no longer on the edge, S:how much of it is straight }
                  k: sec a sector · seg a segment · wip part of a ring · bit a semicircle with a semicircle bitten out · win a rectangle and a semicircle · con a triangle and a semicircle · trk two semicircles and a rectangle · qsq a square and a quadrant
       drawing    diskS a circle · arcS an arc · wedD, segD a sector or segment shaded · rimS a point on the circle with its letter outside it (out: further out, when a dot to drag sits on the point · turn: radians clockwise, to keep clear of the letter next to it) · pieceS a piece with its edge · flyD a part of the edge on its way to the line: an arc straightens and keeps its length · thumbD a small picture
     Colours are roles: a radius is blue, any other straight edge amber, an arc purple, a join grey and dotted. */
  const RADC = "#2563eb", RADT = "#1d4ed8", CHC = "#d97706", CHT = "#b45309", ARC = "#7c3aed", ARCT = "#6d28d9", PCF = "#f5f3ff", JNC = "#94a3b8", DGR = Math.PI / 180;
  const onC = (a, r, c) => [(c ? c[0] : 0) + r * Math.cos(a * DGR), (c ? c[1] : 0) + r * Math.sin(a * DGR)], nrm = a => ((a % 360) + 360) % 360, swp = (a, b) => nrm(b - a), gapA = (a, b) => { const d = swp(a, b); return d > 180 ? 360 - d : d; }, chL = (d, r) => 2 * r * Math.sin(d * DGR / 2), hdg = (x, y) => nrm(Math.atan2(y, x) / DGR);
  const arcP = (c, r, a0, a1) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), P = []; for(let i = 0; i <= n; i++) P.push(onC(a0 + (a1 - a0) * i / n, r, c)); return P; };
  const LN = (p, q, n) => ({ t:"l", p, q, n, len:Math.hypot(q[0] - p[0], q[1] - p[1]) }), AC = (c, r, a0, a1, n) => ({ t:"a", c, r, a0, a1, n:n || "arc", len:r * Math.abs(a1 - a0) * DGR }), ptsE = e => e.t === "l" ? [e.p, e.q] : arcP(e.c, e.r, e.a0, e.a1), outE = E => { const P = []; E.forEach(e => { ptsE(e).forEach((p, i) => { if(!P.length || i > 0 || Math.hypot(P[P.length - 1][0] - p[0], P[P.length - 1][1] - p[1]) > 1e-6) P.push(p); }); }); return P; };
  function PCE(z){
    const { k, r } = z, a = z.a, o = z.o || 0, C = [0, 0]; let E, J = [];
    if(k === "sec"){ const A = onC(o, r), B = onC(o + a, r); E = [LN(C, A, "radius"), AC(C, r, o, o + a), LN(B, C, "radius")]; }
    else if(k === "seg"){ const A = onC(o, r), B = onC(o + a, r); E = [AC(C, r, o, o + a), LN(B, A, Math.abs(a - 180) < 1e-6 ? "diameter" : "chord")]; }
    else if(k === "wip"){ const i = z.i; E = [AC(C, r, o, o + a, "outer arc"), LN(onC(o + a, r), onC(o + a, i), "straight"), AC(C, i, o + a, o, "inner arc"), LN(onC(o, i), onC(o, r), "straight")]; }
    else if(k === "bit"){ const h = r / 2; E = [LN(onC(o + 180, r), C, "radius"), AC(onC(o, h), h, o + 180, o, "inner arc"), AC(C, r, o, o + 180, "outer arc")]; }
    else if(k === "win"){ const h = z.h; E = [LN([-r, -h], [r, -h], "straight"), LN([r, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [-r, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "con"){ const h = Math.sqrt(z.s * z.s - r * r); E = [LN([0, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [0, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "trk"){ const w = z.w / 2; E = [LN([-w, -r], [w, -r], "straight"), AC([w, 0], r, -90, 90), LN([w, r], [-w, r], "straight"), AC([-w, 0], r, 90, 270)]; J = [LN([w, -r], [w, r], "join"), LN([-w, r], [-w, -r], "join")]; }
    else { E = [LN([-r, 0], [0, 0], "straight"), LN([0, 0], [r, 0], "radius"), AC(C, r, 0, 90), LN([0, r], [-r, r], "straight"), LN([-r, r], [-r, 0], "straight")]; J = [LN([0, 0], [0, r], "join")]; }
    return { E, J, S:r6(E.reduce((s, e) => s + (e.t === "l" ? e.len : 0), 0)), A:E.reduce((s, e) => s + (e.t === "a" ? e.len : 0), 0) };
  }
  const bndE = E => { const P = outE(E), X = P.map(p => p[0]), Y = P.map(p => p[1]); return { x0:Math.min(...X), x1:Math.max(...X), y0:Math.min(...Y), y1:Math.max(...Y) }; }, colE = e => e.t === "a" ? ARC : /^radius/.test(e.n) ? RADC : CHC, tcE = e => e.t === "a" ? ARCT : /^radius/.test(e.n) ? RADT : CHT;

  /* ---------------- drawing ---------------- */
  const diskS = (sp, key, F, c, r, o) => { o = o || {}; const p = F.P(c); sp.push({ t:"cir", k:key, x:p[0], y:p[1], r:r * F.s, fill:o.f || "none", c:o.c || COL.line, sw:o.sw || 2.6, dash:o.dash, o:o.o == null ? 1 : o.o, z:o.z == null ? 1 : o.z }); };
  const arcS = (sp, key, F, c, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(plS(key, arcP(c, r, a0, a1).map(F.P), o.c || ARC, { sw:o.sw || elw(), dash:o.dash, o:op, z:o.z || 2, soft:o.soft })); };
  const wedD = (sp, key, F, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(rawS(key, polyD([[0, 0]].concat(arcP([0, 0], r, a0, a1)).map(F.P), o.f || "#dbeafe"), { o:op, z:0 })); };
  const segD = (sp, key, F, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(rawS(key, polyD(arcP([0, 0], r, a0, a1).map(F.P), o.f || "#fde68a"), { o:op, z:0 })); };
  const polyD = (P, f, s, w) => `<path d="${P.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("")}Z" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w || 2}" stroke-linejoin="round"` : ""}/>`;
  /* a point on the circle, with its letter just outside */
  function rimS(sp, key, F, a, r, name, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, p = F.P(onC(a, r)), fs = o.fs || u * 1.12, d = [Math.cos(a * DGR), -Math.sin(a * DGR)], at = (g, t) => { const h = (t || 0) + (o.turn || 0), c = Math.cos(h), s = Math.sin(h), e = [d[0] * c - d[1] * s, d[0] * s + d[1] * c]; return { x:p[0] + e[0] * g, y:p[1] + e[1] * g + fs * .36 }; };
    if(o.dot !== false) sp.push(dotS(key, p, COL.ink, u * .26, { o:op })); if(name){ const g = fs * .62 + u * (o.out || .55), q = at(g); sp.push(txS(key + "t", q.x, q.y, name, { fs, c:o.c || COL.ink, alts:[at(g, .5), at(g, -.5), at(g * 1.35), at(g, .85), at(g, -.85), at(g * 1.75)], pri:4, o:op })); }
  }
  /* the centre: O sits on the side where nothing is drawn. busy: the headings of the lines that leave it */
  function midS(sp, F, busy, o){ o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, p = F.P(o.c || [0, 0]), fs = u * 1.08, g = u * .95, B = busy || [], at = a => ({ x:p[0] + Math.cos(a * DGR) * g, y:p[1] - Math.sin(a * DGR) * g + fs * .36 }); let best = 225, m = -1; for(let a = 0; a < 360; a += 15){ const d = B.length ? Math.min(...B.map(b => gapA(a, b))) : 180 - gapA(a, 225), v = Math.min(d, 75) - gapA(a, 225) * .02; if(v > m){ m = v; best = a; } } const q = at(best); sp.push(dotS((o.k || "O") + "d", p, COL.ink, u * .24, { o:op }), txS((o.k || "O") + "t", q.x, q.y, o.name || "O", { fs, c:o.tc || COL.ink, alts:[at(best + 40), at(best - 40), at(best + 90)], pri:4, o:op })); }
  /* a straight part and its number. side: 1 to the left of p → q, −1 to the right */
  function barS(sp, key, F, p, q, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const P = F.P(p), Q = F.P(q), u = G.u; sp.push(lnS(key, P, Q, o.c || CHC, { sw:o.sw || elw(), dash:o.dash, o:op, z:o.z || 2 }));
    if(o.h){ const d = unit2(P, Q), fs = o.fs || u * 1.05, w = txW(o.h, fs, o.cls) / 2, at = (t, s) => { const m = lerp2(P, Q, t), n = [d[1] * s, -d[0] * s], g = u * .42 + Math.abs(n[0]) * w + Math.abs(n[1]) * fs * .5; return { x:m[0] + n[0] * g, y:m[1] + n[1] * g + fs * .36 }; }, s = o.side || 1, A = [at(.5, s), at(.5, -s), at(.36, s), at(.64, s), at(.36, -s), at(.64, -s)]; sp.push(txS(key + "h", A[0].x, A[0].y, o.h, { fs, cls:o.cls || "mt", c:o.tc || CHT, alts:A.slice(1), pri:o.pri || 4, o:op * (o.ho == null ? 1 : o.ho) })); }
  }
  /* a piece and its edge. o = { f fill, lab(e, i) → [words, how much of them, colour], hide(i) this part has gone, lift [dx, dy] in units, pl 0–1 how plain its edge still is } */
  function pieceS(sp, key, F, Z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const L = o.lift || [0, 0], M = p => F.P([p[0] + L[0], p[1] + L[1]]), F2 = { s:F.s, P:M, X:F.X, Y:F.Y }, u = G.u; sp.push(rawS(key + "f", polyD(outE(Z.E).map(M), o.f || PCF), { o:op * (o.fo == null ? 1 : o.fo), z:0 }));
    (Z.J || []).forEach((e, i) => { if(o.jo > .01) sp.push(lnS(key + "j" + i, M(e.p), M(e.q), JNC, { sw:2.2, dash:"3 5", o:op * o.jo, z:1 })); });
    Z.E.forEach((e, i) => {
      const g = o.hide ? o.hide(i) : 0, l = o.lab ? o.lab(e, i) : null, kc = o.pl > .01 ? mixC(colE(e), COL.line, o.pl) : colE(e); if(g > .02) sp.push(plS(key + "g" + i, ptsE(e).map(M), COL.faint, { sw:2, dash:"5 5", o:op * g, z:1, soft:true })); if(g >= .98) return;
      if(e.t === "l") barS(sp, key + i, F2, e.p, e.q, { c:kc, o:op * (1 - g), h:l && l[0], ho:l ? l[1] : 0, tc:l && l[2] || tcE(e), side:o.side || 1, cls:l && l[3] });
      else { sp.push(plS(key + i, ptsE(e).map(M), kc, { sw:elw(), o:op * (1 - g), z:2 })); if(l && l[1] > .01){ const m = (e.a0 + e.a1) / 2, inn = e.a1 < e.a0, fs = u * 1.0, w = txW(l[0], fs, l[3]) / 2, at = (h, s) => { const p = M(onC(h, e.r, e.c)), d = [Math.cos(h * DGR) * s, -Math.sin(h * DGR) * s], z = u * .5 + Math.abs(d[0]) * w + Math.abs(d[1]) * fs * .55; return { x:p[0] + d[0] * z, y:p[1] + d[1] * z + fs * .36 }; }, q = Math.min(24, Math.abs(e.a1 - e.a0) * .2), s = inn ? -1 : 1, A = [at(m, s), at(m + q, s), at(m - q, s), at(m, -s)]; sp.push(txS(key + i + "h", A[0].x, A[0].y, l[0], { fs, cls:l[3] || "mt", c:l[2] || tcE(e), alts:A.slice(1), pri:4, o:op * (1 - g) * l[1] })); } }
    });
  }
  /* part e of an edge, t of the way to the line at height y, where it starts at x (screen points). It never changes length: an arc uncurls as it goes */
  function flyD(F, e, x, y, t, lift){
    const M = p => F.P(lift ? [p[0] + lift[0], p[1] + lift[1]] : p), L = e.len * F.s, m = (e.a0 + e.a1) / 2, up = e.t === "a" && e.a1 < e.a0 ? -1 : 1; let c, h, k;
    if(e.t === "l"){ const p = M(e.p), q = M(e.q); c = lerp2(p, q, .5); h = Math.atan2(q[1] - p[1], q[0] - p[0]); k = 0; } else { c = M(onC(m, e.r, e.c)); h = Math.atan2(-Math.cos(m * DGR) * up, -Math.sin(m * DGR) * up); k = -up / (e.r * F.s); }
    while(h > Math.PI / 2 + 1e-9){ h -= Math.PI; k = -k; } while(h < -Math.PI / 2 - 1e-9){ h += Math.PI; k = -k; }
    const q = lerp2(c, [x + L / 2, y], t), g = h * (1 - t), kk = k * (1 - t), n = e.t === "l" || t >= 1 ? 1 : 40, P = []; for(let i = 0; i <= n; i++){ const s = (i / n - .5) * L; P.push(Math.abs(kk * L) < 1e-4 ? [q[0] + Math.cos(g) * s, q[1] + Math.sin(g) * s] : [q[0] + (Math.sin(g + kk * s) - Math.sin(g)) / kk, q[1] - (Math.cos(g + kk * s) - Math.cos(g)) / kk]); } return P;
  }
  /* a small picture of a piece, to choose from */
  function thumbD(z, o){ o = o || {}; const W = 104, H = 78, Z = PCE(z), full = o.ring && ["sec", "seg", "bit"].includes(z.k), B = full ? { x0:-z.r, x1:z.r, y0:-z.r, y1:z.r } : bndE(Z.E), s = Math.min((W - 14) / (B.x1 - B.x0), (H - 12) / (B.y1 - B.y0)), f = p => [W / 2 + (p[0] - (B.x0 + B.x1) / 2) * s, H / 2 - (p[1] - (B.y0 + B.y1) / 2) * s]; let h = ""; if(full){ const c = f([0, 0]); h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(z.r * s)}" fill="none" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="4 4"/>`; } h += polyD(outE(Z.E).map(f), PCF); (Z.J || []).forEach(e => { const p = f(e.p), q = f(e.q); h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${JNC}" stroke-width="1.6" stroke-dasharray="3 4"/>`; }); Z.E.forEach(e => { h += `<path d="${ptsE(e).map(f).map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("")}" fill="none" stroke="${o.plain ? "#334155" : colE(e)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`; }); return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${h}</svg>`; }


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], hf = Math.random, same = (a, b) => Math.abs(a - b) < 1e-6, PI = Math.PI;
  const until = f => { for(let i = 0; i < 4000; i++){ const v = f(); if(v) return v; } return null; }, rd1 = v => r6(Math.round(v * 10 + 1e-9) / 10), rd2 = v => r6(Math.round(v * 100 + 1e-9) / 100), rd0 = v => Math.round(v + 1e-9);
  /* numbers as words on the page: N a number · U with its unit · UA "≈ 207.3 cm" · U2 "≈ 2.07 m" · EXS a sum that stays on one line if it can */
  const fxD = (v, dp) => { const t = (Math.round(v * Math.pow(10, dp) + 1e-9) / Math.pow(10, dp)).toFixed(dp), i = t.indexOf("."); return i < 0 ? vs(+t) : vs(+t.slice(0, i)) + t.slice(i); }, V1 = v => fxD(v, 1), V2 = v => fxD(v, 2);
  const N = v => `<span class="nw">${vs(v, 3)}</span>`, U = (v, u) => `<span class="nw">${vs(v, 2)} ${u || "cm"}</span>`, UA = (v, u) => `<span class="nw">≈ ${V1(v)} ${u || "cm"}</span>`, U2 = (v, u) => `<span class="nw">≈ ${V2(v)} ${u || "m"}</span>`, Lt = n => `<span class="nw">${n}</span>`;
  const EXS1 = h => `<span class="nw eqn">${h}</span>`, EXS = h => { const i = h.search(/[ \u00a0][=≈][ \u00a0]/); return i > 0 && h.replace(/<[^>]*>/g, "").length > 17 ? `${EXS1(h.slice(0, i))} ${EXS1(h.slice(i + 1))}` : EXS1(h); }, EQV = (h, v) => EXS(`${h} = ${vs(v, 2)}`), EQ1 = (h, v) => EXS(`${h} ≈ ${V1(v)}`), BIT = "3 and a bit", BIT6 = "6 and a bit";
  const apx = (x, r) => Math.abs(x - r) < 1e-9 ? "=" : "≈";

  /* degrees · an exact length in π · a fraction in its lowest terms, and a/360 as it stands */
  const Dg = a => `<span class="nw">${vs(a, 1)}°</span>`, pT = k => `${same(k, 1) ? "" : vs(k)}π`, piU = (k, u) => `<span class="nw">${pT(k)} ${u || "cm"}</span>`, Fq = (n, d) => { const r = rat(n, d); return r.d === 1 ? N(r.n) : `<span class="nw">${FR(vs(r.n), vs(r.d))}</span>`; }, F36 = a => FR(vs(a, 1), 360), Fr = (n, d) => `<span class="nw">${FR(n, d)}</span>`;
  const TH = `<i class="pt">θ</i>`, LL = `<i class="pt">l</i>`, RR = `<i class="pt">r</i>`;

  /* ---------------- tab 1: the same turn, further out ---------------- */
  const NMS = [["Ana", "Ben", "Cal"], ["Mia", "Omar", "Zoe"], ["Eli", "Ruby", "Sam"]];
  const mkGt = () => ({ kind:"gt", r:pick([[2, 4, 6], [1, 2, 4], [1.5, 3, 6], [1, 2, 3], [2, 4, 8]]), a:pick([60, 90, 90, 120]), nm:pick(NMS) });
  /* the end of something that turns: r long, through a degrees. The arc is always a whole or a half number of π */
  const GWS = [["gt", 2, 90], ["gt", 4, 90], ["gt", 6, 90], ["gt", 3, 60], ["gt", 6, 60], ["gt", 3, 120], ["gt", 6, 120], ["gt", 4, 45], ["gt", 5, 180], ["bm", 4, 90], ["bm", 6, 90], ["bm", 3, 90], ["dr", 80, 90], ["dr", 90, 90], ["dr", 60, 90], ["dr", 90, 120], ["cr", 30, 60], ["cr", 20, 90], ["cr", 30, 120], ["cr", 24, 45], ["cr", 40, 180]], mkGw = () => { const [c, r, a] = pick(GWS); return { kind:"gw", c, r, a, u:c === "dr" ? "cm" : "m" }; };
  /* one person's distance is known. The other is k times as far from the post */
  const mkGc = () => until(() => { const r = pick([1, 1.5, 2, 3, 4]), k = pick([1.5, 2, 2.5, 3, 4]), s = rnd(3, 12) / 2, R2 = r6(r * k), a = s / r / DGR; return R2 <= 8 && isInt(R2 * 2) && a > 50 && a < 165 && isInt(s * k * 10) ? { kind:"gc", r, k, s, nm:pick(NMS).slice(0, 2) } : null; });
  /* two gates, the same walk */
  const GSS = [[2, 90, 3], [2, 90, 2], [3, 120, 2], [2, 180, 3], [3, 60, 2], [1, 180, 4], [2, 135, 3], [2, 180, 4], [3, 120, 3], [4, 90, 1.5], [1.5, 120, 4]], mkGs = () => { const [r, a, k] = pick(GSS); return { kind:"gs", r, a, k, nm:pick(NMS).slice(0, 2) }; };

  /* ---------------- tab 2: what fraction? ---------------- */
  const RND_ = [["a hoop", "hp", [240, 180, 360], "cm"], ["a round cake", "ck", [60, 72, 90, 80], "cm"], ["a plate", "pl", [72, 60, 84], "cm"], ["a cup", "cu", [24], "cm"], ["a round pond", "pd", [24, 36, 12, 40], "m"]];
  const mkWf = () => until(() => { const [n, k, Cs, u] = pick(RND_), C = pick(Cs), a = pick([180, 120, 90, 90, 72, 60, 60, 45, 30]), p = 360 / a, m = p === 2 ? .5 : rnd(2, p - 1); return isInt(C / p) && isInt(C / p * m) ? { kind:"wf", n, k, C, u, a, m } : null; });
  const WBS = [["wp", 45, 120], ["wp", 60, 90], ["wp", 48, 90], ["wp", 42, 120], ["pz", 15, 60], ["pz", 18, 45], ["pz", 16, 45], ["pz", 18, 60], ["pz", 15, 72], ["sw", 3, 60], ["sw", 2, 90], ["sw", 3, 120], ["fn", 20, 180], ["fn", 24, 150], ["fn", 18, 120], ["fn", 30, 150]], mkWb = () => { const [c, r, a] = pick(WBS); return { kind:"wb", c, r, a, u:c === "sw" ? "m" : "cm" }; };
  /* the long hand of a clock: h long, m minutes */
  const mkWc = () => until(() => { const h = pick([6, 9, 10, 12, 15, 18]), m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50]), k = h * m / 30; return isInt(k) && k > 1 ? { kind:"wc", h, m } : null; });
  /* the rest of the circle, from one arc */
  const WRS = [60, 90, 120, 45, 72, 40, 36, 30, 144, 80, 150, 100], mkWr = () => until(() => { const a = pick(WRS), s = rnd(2, 20), t = (360 - a) / a; return isInt(s * t) && isInt(t * 10) ? { kind:"wr", a, s, u:pick(["cm", "m"]) } : null; });

  /* ---------------- tab 3: any angle ---------------- */
  const mkOn = () => ({ kind:"on", a:pick([20, 40, 40, 60, 80, 100, 140, 160]), C:pick([180, 720, 90, 1080]) });
  const AFS = [[9, 40], [9, 20], [9, 80], [9, 100], [9, 140], [9, 160], [18, 50], [18, 70], [18, 10], [5, 36], [10, 36], [5, 108], [10, 108], [5, 144], [12, 75], [12, 15], [12, 105], [12, 165], [6, 150], [15, 24], [15, 48], [15, 84]], mkAf = () => { const [r, a] = pick(AFS); return { kind:"af", r, a, u:pick(["cm", "cm", "m"]) }; };
  const FMS = [[12, 75], [9, 100], [6, 150], [8, 135], [8, 225], [18, 50], [36, 35], [18, 70], [9, 160], [9, 140], [9, 200], [12, 105], [6, 210], [15, 84], [20, 63], [10, 126], [24, 15], [4, 315]], mkFm = () => { const [r, a] = pick(FMS); return { kind:"fm", r, a }; };
  /* somebody's working: hd used the radius once only · ar squared it · up turned the fraction over · pc put it over 100 */
  const WHO = ["Leo", "Mia", "Omar", "Ruby", "Eli", "Zara"], msV = (e, r, a) => ({ hd:r * a / 360, ar:r * r * a / 360, up:720 * r / a, pc:2 * r * a / 100 }[e]), mkMs = () => until(() => { const [r, a] = pick(AFS), e = pick(["hd", "ar", "up", "pc"]); return a >= 30 && isInt(msV(e, r, a) * 2) ? { kind:"ms", r, a, e, who:pick(WHO) } : null; });
  const mkEq = () => { const [r, a] = pick([[9, 40], [9, 80], [6, 150], [12, 75], [9, 100], [18, 50], [10, 72], [5, 144]]); return { kind:"eq", r, a }; };

  /* ---------------- tab 4: back again ---------------- */
  const mkBa = () => until(() => { const C = pick([12, 20, 24, 30, 36, 40, 60, 72]), a = pick([90, 180, 60, 120, 72, 45, 36, 30]), b = pick([120, 90, 60, 180, 240, 270, 72, 144, 45, 36]); return a !== b && isInt(C * a / 360) && isInt(C * b / 360) ? { kind:"ba", C, a, b } : null; });
  const BGS = [["sw", 3, 60], ["sw", 2, 90], ["sw", 4, 45], ["sw", 3, 120], ["dl", 6, 60], ["dl", 9, 40], ["dl", 12, 30], ["dl", 5, 72], ["dl", 9, 80], ["dl", 10, 36], ["dl", 18, 50], ["dl", 12, 75], ["dl", 8, 135], ["dl", 6, 150]], mkBg = () => { const [c, r, a] = pick(BGS); return { kind:"bg", c, r, a, u:c === "sw" ? "m" : "cm" }; };
  const BRS = [["bn", 20, 60], ["bn", 30, 90], ["bn", 50, 45], ["bn", 15, 40], ["bn", 40, 120], ["bn", 25, 72], ["cs", 12, 45], ["cs", 15, 60], ["cs", 20, 72], ["cs", 14, 40], ["cs", 16, 90]], mkBr = () => { const [c, s, a] = pick(BRS); return { kind:"br", c, s, a, u:c === "bn" ? "m" : "cm" }; };
  const mkBq = () => until(() => { const r = rnd(5, 30), s = rnd(4, 60), a = s / r / DGR; return s !== r && isInt(s / r * 10) && rd0(s / rd1(2 * PI * r) * 360) === rd0(a) && a > 25 && a < 300 && Math.abs(a - Math.round(a)) > .06 && Math.abs(a / 90 - Math.round(a / 90)) > .06 ? { kind:"bq", r, s } : null; });
  /* the angle of the Sun, and a distance along the ground in kilometres. R the radius as it is measured now */
  const BES = [["the Earth", 7.2, 800, 6371], ["the Earth", 7.2, 800, 6371], ["the Moon", 10, 303, 1737], ["Mars", 12, 710, 3390]], mkBe = () => { const [p, a, s, R] = pick(BES); return { kind:"be", p, a, s, R }; };
  const mkB1 = () => ({ kind:"b1", r:pick([5, 8, 10, 12, 20]) });

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"gt", r:[2, 4, 6], a:90, nm:NMS[0] }, mild:{ kind:"gw", c:"gt", r:4, a:90, u:"m" }, med:{ kind:"gc", r:2, k:2.5, s:3, nm:["Ana", "Ben"] }, spicy:{ kind:"gs", r:2, a:90, k:3, nm:["Ana", "Ben"] } },
    2:{ sweet:{ kind:"wf", n:"a cup", k:"cu", C:24, u:"cm", a:90, m:3 }, mild:{ kind:"wb", c:"pz", r:15, a:60, u:"cm" }, med:{ kind:"wc", h:9, m:20 }, spicy:{ kind:"wr", a:60, s:7, u:"cm" } },
    3:{ sweet:{ kind:"on", a:40, C:180 }, mild:{ kind:"af", r:9, a:40, u:"cm" }, med:{ kind:"fm", r:12, a:75 }, spicy:{ kind:"ms", r:9, a:80, e:"ar", who:"Leo" } },
    4:{ sweet:{ kind:"ba", C:24, a:90, b:120 }, mild:{ kind:"bg", c:"sw", r:3, a:60, u:"m" }, med:{ kind:"br", c:"bn", s:20, a:60, u:"m" }, spicy:{ kind:"be", p:"the Earth", a:7.2, s:800, R:6371 } }
  };
  const mk1 = l => ({ sweet:mkGt, mild:mkGw, med:mkGc, spicy:mkGs })[l](), mk2 = l => ({ sweet:mkWf, mild:mkWb, med:mkWc, spicy:mkWr })[l]();
  const mk3 = l => l === "sweet" ? mkOn() : l === "mild" ? mkAf() : l === "med" ? mkFm() : hf() < .66 ? mkMs() : mkEq(), mk4 = l => l === "sweet" ? mkBa() : l === "mild" ? mkBg() : l === "med" ? (hf() < .55 ? mkBr() : mkBq()) : hf() < .5 ? mkBe() : mkB1();
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : { 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l); return Object.assign({ tab:t, l }, q); }
  const qSig = q => JSON.stringify(Object.keys(q).filter(k => !["tab", "l", "own"].includes(k)).sort().map(k => [k, q[k]])), kfQ = qSig;
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; for(let i = 0; i < 8; i++){ q = atLev(t, l); if(kfQ(q) !== lastK) break; } lastK = kfQ(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LEN-C-01", "Applies knowledge of the perimeter of plane shapes and the circumference of circles to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const K = q.kind, arc = (r, a) => r6(r * a / 180);   /* how many π */
    if(K === "gt") return { k:q.r.map(v => arc(v, q.a)), x:r6(q.r[2] / q.r[0]) }; if(K === "gw" || K === "wb" || K === "af" || K === "fm" || K === "eq") return { all:2 * q.r, k:arc(q.r, q.a), f:rat(q.a, 360) };
    if(K === "gc") return { R:r6(q.r * q.k), T:r6(q.s * q.k), a:q.s / q.r / DGR }; if(K === "gs") return { R:r6(q.r * q.k), b:r6(q.a / q.k), k:arc(q.r, q.a), n:r6(360 * q.k / q.a) };
    if(K === "wf") return { s:q.C * q.a / 360, p:360 / q.a, b:q.a * q.m, t:q.C * q.a / 360 * q.m }; if(K === "wc") return { a:6 * q.m, all:2 * q.h, k:r6(q.h * q.m / 30), f:rat(q.m, 60) };
    if(K === "wr") return { b:360 - q.a, t:r6((360 - q.a) / q.a), v:r6(q.s * (360 - q.a) / q.a), C:r6(q.s * 360 / q.a) }; if(K === "on") return { o:q.C / 360, s:q.C / 360 * q.a };
    if(K === "ms"){ const { r, a } = q; return { all:2 * r, k:arc(r, a), f:rat(a, 360), w:r6(msV(q.e, r, a)) }; }
    if(K === "ba") return { s:q.C * q.a / 360, t:q.C * q.b / 360, f:rat(q.a, 360), g:rat(q.b, 360) }; if(K === "bg") return { all:2 * q.r, k:arc(q.r, q.a), f:rat(q.a, 360) };
    if(K === "br") return { t:r6(360 / q.a), C:r6(q.s * 360 / q.a), r:q.s * 360 / q.a / 2 / PI }; if(K === "bq"){ const C = 2 * PI * q.r; return { C, f:q.s / C, a:q.s / C * 360 }; }
    if(K === "be") return { n:r6(360 / q.a), C:r6(q.s * 360 / q.a), r:q.s * 360 / q.a / 2 / PI }; if(K === "b1") return { a:180 / PI }; return {};
  }
  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["fr", "al", "va", "ap", "md", "an", "tw", "th", "sy", "k", "b", "no", "dt", "wh", "ln", "mo", "ck", "hf", "rs", "tm", "d1", "a1", "c1", "ru", "su", "tl", "m", "o", "rb", "f4", "s2", "rd", "pl", "ro", "ot"];
  const EX = "Explore";
  const liveT = t => Object.assign({}, liveD(), { tipNow:() => { const L = S.live && S.live.key === qKey ? S.live : null, m = L ? L.m : ""; return { sg:"Swing the gate. Then move the people along it.", ww:"How far out is each of them? And how far does each gate turn?", al:"Drag the point round the circle, or along the line.", hm:"How much of the way round is it? There are no numbers on it.", sw:"Change the turn, and change the circle.", ss:"Work out where to stop. Then stop there.", st:"The string stays the same length. The circle changes.", wa:"You know the arc and the circle. What is the angle?" }[m] || "Try something. Say what you expect first."; } });
  const STEPS = { gt:stepsGt, gw:stepsGw, gc:stepsGc, gs:stepsGs, wf:stepsWf, wb:stepsWb, wc:stepsWc, wr:stepsWr, on:stepsOn, af:stepsAf, fm:stepsFm, ms:stepsMs, eq:stepsEq, ba:stepsBa, bg:stepsBg, br:stepsBr, bq:stepsBq, be:stepsBe, b1:stepsB1 };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, keep:true, why:{} }), WD = t => `<span class="uiL">${t}</span>`;
  /* the right number, then the wrong ones that are really different from it and from each other */
  const numA = (v, yes, L, lab) => { const F = lab || (z => N(z)), O_ = [[F(v), Yes(yes)]], sd = [v]; L.forEach(z => { if(!z) return; if(typeof z[0] === "string"){ O_.push(z); return; } const w = r6(z[0]); if(!isFinite(w) || w <= 0 || sd.some(s => same(s, w) || F(s) === F(w))) return; sd.push(w); O_.push([F(w), z[1]]); }); return O_; };
  /* the same for fractions: [n, d, why]. A wrong one that is worth the same as the right one is left out */
  const frcA = (n, d, yes, L) => { const O_ = [[Fq(n, d), Yes(yes)]], sd = [n / d]; L.forEach(z => { if(!z) return; const v = z[0] / z[1]; if(sd.some(s => same(s, v))) return; sd.push(v); O_.push([z[3] ? Fr(z[0], z[1]) : Fq(z[0], z[1]), z[2]]); }); return O_; };
  const Rt = t => `Right: ${t}`, pA = (k, yes, L, u) => numA(k, yes, L, z => piU(z, u)), the_ = s => s.replace(/^an? /, "the "), tmS = v => v === 2 ? "twice" : `${vs(v)} times`, TmS = v => cap(tmS(v));
  /* one part of so many: a quarter, a sixth. Other fractions stay as numbers */
  const unitW = p => p === 2 ? "half" : p <= 12 && isInt(p) ? `${an(p)} ${partW(p)}` : null, ofW = (n, d) => d === 1 ? vs(n) : `${FR(n, d)}`;

  /* ---------------- tab 1: the gate ---------------- */
  function stepsGt(add, q, R, set){
    const [A, B, C] = q.nm, [r1, r2, r3] = q.r, V = { a:A, b:B, c:C, d:"they all walk the same" };
    add("pre", "What do you think?", `${A}, ${B} and ${C} hold on to a gate. They push it round, all together.`, { ask:holdA("Who will walk furthest?", [["a", `${A}, next to the post`], ["b", `${B}, in between`], ["c", `${C}, at the end`], ["d", "They all walk the same"]]) });
    add("sw", "Swing it", "", { dur:3400, lin:true, tipNow:() => doneS("sw") ? `${C} walked furthest.${verdict("pre", V, "c")}` : "Watch the three paths on the ground." });
    add("an", "The turn", "Look at the angle at the post.", { ask:askD("Who turned through the biggest angle?", [["Nobody: it was the same for all of them", Rt(`they were on one gate, and it turned ${Dg(q.a)}.`)], [`${C}, at the end`, `${C} walked further. Did the gate bend?`], [`${A}, next to the post`, `${A} walked a tighter curve. Did the gate bend?`]], { n:3 }), w:[LINE(`${WD("everyone turned")} ${vs(q.a)}°`, { gate:"an" })] });
    add("tw", "The walk", `${B} is ${vs(r2)} m from the post, and ${A} is ${vs(r1)} m from it.`, { ask:askD(`How far does ${B} walk?`, [[`${TmS(r2 / r1)} as far as ${A}`, Yes(`${r2 / r1 === 2 ? "twice" : `${vs(r2 / r1)} times`} as far out, so ${B}’s circle is ${tmS(r2 / r1)} as big.`)], [`Just as far as ${A}`, "They turned just as far. Are their paths the same length?"], [`${vs(r6(r2 - r1))} m further than ${A}`, `${B} is ${vs(r6(r2 - r1))} m further out. Lay the paths side by side.`]], { n:3, ms:2600 }), w:[LINE(`${WD(`${tmS(r2 / r1)} as far out → ${tmS(r2 / r1)} as far to walk`)}`, { gate:"tw", ans:true })] });
    add("th", "The end of the gate", `${C} is ${vs(r3)} m from the post.`, { ask:askD(`How far does ${C} walk, compared with ${A}?`, numA(R.x, `${EQV(`${vs(r3)} ÷ ${vs(r1)}`, R.x)}.`, [[r6(r3 - r1), `${C} is ${vs(r6(r3 - r1))} m further out. How many times as far out is that?`], [r6(r3 / r2), `That is ${C} compared with ${B}.`], [r6(R.x * 2), `Start with ${A}: ${vs(r1)} m from the post.`]], z => `${TmS(z)} as far`), { n:3 }), w:[LINE(WD(`${tmS(R.x)} as far out → ${tmS(R.x)} as far to walk`), { gate:"th" })] });
    add("live", EX, "", liveT(1));
  }
  /* something that turns: its name, its end, what it does */
  const GWN = { gt:{ n:"A gate", it:"the gate", v:"swings through", e:"the end of the gate" }, bm:{ n:"A boom gate", it:"the boom gate", v:"goes up through", e:"the end of the boom" }, dr:{ n:"A door", it:"the door", v:"opens through", e:"the edge of the door" }, cr:{ n:"The arm of a crane", it:"the arm", v:"turns through", e:"the end of the arm" } };
  const frWhy = (a, p) => `${EXS(`${vs(a)} ÷ 360`)}, and ${isInt(p) ? `${vs(p)} of these make a whole turn` : "then make the fraction simpler"}.`;
  function frAsk(a, q1){ const f = rat(a, 360), p = 360 / a; return askD(q1, frcA(f.n, f.d, frWhy(a, p), [[a, 100, "A whole turn is 360°, not 100.", 1], [a, 180, "180° is only half a turn."], [f.n, f.d + 1, `${isInt(p) ? `How many lots of ${vs(a)}° are there in 360°?` : "Divide by the same number, top and bottom."}`], [1, a, `That is 1 out of ${vs(a)}. How many degrees are there in a whole turn?`, 1], [f.d, f.n * f.d + 1, "Compare the angle with 360°."]]), { n:4 }); }
  function stepsGw(add, q, R, set){
    const { r, a, u } = q, Z = GWN[q.c], f = R.f, C = R.all;
    add("fr", "How much of a turn?", "A whole turn is 360°.", { ask:frAsk(a, `What fraction of a whole turn is ${Dg(a)}?`), w:[LINE(`${WD("fraction")} = ${F36(a)} = ${FR(f.n, f.d)}`, { gate:"fr" })] });
    add("al", "If it went all the way round", `${cap(Z.e)} is ${U(r, u)} from the middle.`, { ask:askD(`How far would it go in a whole turn?`, pA(C, `${EXS(`2 × π × ${vs(r)} = ${pT(C)}`)}.`, [[r, `That only goes half way round. ${N(r)} is the radius.`], [r * r, "That is the area inside the circle."], [`<span class="nw">${vs(C)} ${u}</span>`, "That goes straight across, not round."], [2 * C, "That goes round twice."]], u), { n:4, ms:2000 }), w:[LINE(`${WD("all the way round")} = 2 × π × ${vs(r)} = ${pT(C)} ${u}`, { gate:"al" })] });
    add("va", "But it only turns this far", `All the way round is ${piU(C, u)}, and this is ${Fq(f.n, f.d)} of a turn.`, { ask:askD(`How far does ${Z.e} go, exactly?`, pA(R.k, `${EXS(`${FR(f.n, f.d)} of ${pT(C)} = ${pT(R.k)}`)}.`, [[`<span class="nw">${vs(a)} ${u}</span>`, `${vs(a)} is how far it turns, in degrees. You want a length.`], [r6(C - R.k), "That is the rest of the circle, the part it doesn’t do."], [r6(C * f.d / f.n), "That is more than all the way round."], [r6(R.k / 2), `That starts from ${piU(r, u)}, which is only half way round.`]], u), { n:4, ms:1800 }), w:[LINE(`${WD("arc")} = ${FR(f.n, f.d)} × ${pT(C)} = ${pT(R.k)} ${u}`, { gate:"va", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how far is that?", numA(rd1(R.k * PI), `${EXS(`${pT(R.k)} ≈ ${V1(R.k * PI)}`)}.`, [[rd1(R.k * 3), "That is with exactly 3. Use the π button."], [rd1(C * PI), "That is all the way round."], [rd1(R.k + PI), `${pT(R.k)} means ${vs(R.k)} × π, not ${vs(R.k)} + π.`], [rd1(R.k * PI * 2), "That is twice as far."]], z => UA(z, u)), { n:4 }), w:[LINE(`${WD("arc")} ≈ ${V1(R.k * PI)} ${u}`, { gate:"ap" })] });
    add("md", "Half way along", `Now look at a point half way along ${Z.it}.`, { ask:askD("How far does that point go?", [[`Half as far: ${piU(r6(R.k / 2), u)}`, Yes("it turns through the same angle, on a circle that is half as big.")], [`Just as far: ${piU(R.k, u)}`, "It turns just as far. Is its circle just as big?"], [`A quarter as far: ${piU(r6(R.k / 4), u)}`, "Its circle has half the radius. What does that do to the distance round it?"]], { n:3 }) });
    add("live", EX, "", liveT(1));
  }
  function stepsGc(add, q, R, set){
    const [A, B] = q.nm, { r, k, s } = q, T = R.T, m = v => U(v, "m");
    add("k", "How do they compare?", `${A} is ${m(r)} from the post, and ${B} is ${m(R.R)} from it.`, { ask:askD(`How many times as far from the post is ${B}?`, numA(k, `${EQV(`${vs(R.R)} ÷ ${vs(r)}`, k)}.`, [[same(R.R - r, 1) ? 0 : r6(R.R - r), `That is how many metres further out ${B} is. How many times ${m(r)} is ${m(R.R)}?`], [r6(rd2(r / R.R)), "That is the other way round."], [r6(k + 1), `${vs(k + 1)} × ${vs(r)} is ${vs(r6((k + 1) * r))}, which is too much.`]], z => `${N(z)} times`), { n:3 }), w:[LINE(`${vs(R.R)} ÷ ${vs(r)} = ${vs(k)}`, { gate:"k" })] });
    add("b", `So ${B} walks…`, `${A} walks ${m(s)}.`, { ask:askD(`How far does ${B} walk?`, numA(T, `${vs(k)} times as far out, so ${vs(k)} times as far to walk.`, [[r6(s + R.R - r), `That adds the ${m(r6(R.R - r))} between them. Compare by multiplying.`], [s, "They turn just as far, but their circles are different."], [r6(rd2(s / k)), `${B} is further out. Is that a longer walk, or a shorter one?`], [r6(s + k), `Multiply by ${vs(k)}, instead of adding it.`]], z => m(z)), { n:4, ms:2400 }), w:[LINE(`${vs(k)} × ${vs(s)} = ${vs(T)} m`, { gate:"b", ans:true })] });
    add("no", "What did you need?", "Look back at what you used.", { ask:askD("Which of these didn’t you need?", [["The angle, and π", Yes("both walks are the same fraction of their own circles.")], [`How far ${B} is from the post`, `You used that to find ${N(k)}.`], [`How far ${A} walks`, `You multiplied that by ${N(k)}.`]], { n:3 }) });
    add("dt", "Turn it twice as far", "Now the gate turns through twice the angle.", { ask:askD("What happens to the two walks?", [["Both of them are twice as long", Yes(`${A} walks ${m(2 * s)}, and ${B} walks ${m(2 * T)}.`)], [`Only ${B}’s gets longer`, "They are on the same gate."], ["Both of them get 2 m longer", "Twice the angle is twice the fraction of the circle."]], { n:3, ms:1800 }), w:[LINE(`${WD("still")} ${vs(2 * T)} ÷ ${vs(2 * s)} = ${vs(k)}`, { gate:"dt" })] });
    add("live", EX, "", liveT(1));
  }
  function stepsGs(add, q, R, set){
    const [A, B] = q.nm, { r, a, k } = q, V = { a:"a smaller angle", b:"the same angle", c:"a bigger angle" }, f = rat(a, 360), C2 = 2 * R.R, g = rat(R.b, 360);
    add("pre", "What do you think?", `${A} is ${U(r, "m")} from the post of one gate, and ${B} is ${U(R.R, "m")} from the post of another. They walk exactly the same distance.`, { ask:holdA(`What angle does ${B}’s gate turn through?`, [["a", `A smaller angle than ${A}’s`], ["b", "The same angle"], ["c", `A bigger angle than ${A}’s`]]) });
    add("fr", `First, ${A}’s walk`, `${A}’s gate turns through ${Dg(a)}, and she is ${U(r, "m")} from the post.`.replace("she is", `${A} is`), { ask:askD(`How far does ${A} walk, exactly?`, pA(R.k, `${EXS(`${FR(f.n, f.d)} of ${pT(2 * r)} = ${pT(R.k)}`)}.`, [[2 * r, "That is all the way round."], [r6(R.k / 2), `All the way round is ${EXS(`2 × π × ${vs(r)}`)}.`], [`<span class="nw">${vs(a)} m</span>`, "That is the angle, in degrees."], [r6(R.k * 2), `What fraction of a turn is ${Dg(a)}?`]], "m"), { n:4, ms:2000 }), w:[LINE(`${WD(`${A} walks`)} ${FR(f.n, f.d)} × ${pT(2 * r)} = ${pT(R.k)} m`, { gate:"fr" })] });
    add("wh", `Now ${B}’s circle`, `All the way round ${B}’s circle is ${EXS(`2 × π × ${vs(R.R)} = ${pT(C2)}`)} metres.`, { ask:askD(`${B} walks ${piU(R.k, "m")} as well. What fraction of the way round is that?`, frcA(g.n, g.d, `${EXS(`${pT(R.k)} ÷ ${pT(C2)}`)}. The π divides out.`, [[f.n, f.d, `That is ${A}’s fraction. ${B}’s circle is bigger.`], [R.k, R.R, `That compares it with ${piU(R.R, "m")}, which is only half way round.`], [g.n * 2, g.d, "That is twice as much."], [g.n, g.d * 2, "That is half as much."]]), { n:4 }), w:[LINE(`${pT(R.k)} ÷ ${pT(C2)} = ${FR(g.n, g.d)}`, { gate:"wh" })] });
    add("an", "So what is the angle?", `It is ${Fq(g.n, g.d)} of a whole turn.`, { tipNow:() => `It is ${Fq(g.n, g.d)} of a whole turn.${told("an") ? verdict("pre", V, "a") : ""}`, ask:askD(`What angle does ${B}’s gate turn through?`, numA(R.b, `${EXS(`${FR(g.n, g.d)} of 360° = ${vs(R.b)}°`)}.`, [[r6(a * k), `That is ${vs(k)} times ${A}’s angle. ${B} would walk much further.`], [a, `${B}’s circle is bigger, so the same angle is a longer walk.`], [r6(R.b * 2), "That is twice as much."], [r6(rd1(R.b / 2)), "That is half as much."]], z => Dg(z)), { n:4, ms:2200 }), w:[LINE(`${FR(g.n, g.d)} × 360° = ${vs(R.b)}°`, { gate:"an", ans:true })] });
    add("sy", "Look at the two gates", `${B} is ${tmS(k)} as far from the post as ${A}.`, { ask:askD("How do the angles compare?", [[`${B}’s is ${A}’s ÷ ${vs(k)}`, Yes(`${EXS(`${vs(a)} ÷ ${vs(k)} = ${vs(R.b)}`)}. A bigger circle needs a smaller turn.`)], [`${B}’s is ${A}’s × ${vs(k)}`, `${EXS(`${vs(a)} × ${vs(k)} = ${vs(r6(a * k))}`)}. Is that ${B}’s angle?`], [`${B}’s is ${A}’s − ${vs(r6(R.R - r))}`, "Compare by dividing, not by taking away."]], { n:3 }), w:[LINE(WD(`${tmS(k)} as far out, same walk → angle ÷ ${vs(k)}`), { gate:"sy" })] });
    add("live", EX, "", liveT(1));
  }

  /* ---------------- tab 2: what fraction? ---------------- */
  function stepsWf(add, q, R, set){
    const { C, a, u, m } = q, it = the_(q.n), p = R.p, s = R.s, f = rat(a, 360);
    add("fr", "What fraction?", `This piece of the edge is called an arc. It takes ${Dg(a)} at the middle, and all the way round is 360°.`, { ask:frAsk(a, "What fraction of the way round is the arc?"), w:[LINE(`${vs(a)} ÷ 360 = ${FR(f.n, f.d)}`, { gate:"fr" })] });
    add("ln", "How long is it?", `${cap(it)} is ${U(C, u)} all the way round.`, { ask:askD("How long is the arc?", numA(s, `${EQV(`${vs(C)} ÷ ${vs(p)}`, s)}.`, [[a, "That is the angle, in degrees. How long is the arc?"], [C - s, "That is the rest of the edge."], [r6(s * 2), `That is twice as long. How many of these arcs make ${U(C, u)}?`], [r6(rd1(s / 2)), "That is only half of the arc."]], z => U(z, u)), { n:4, ms:2400 }), w:[LINE(`${WD("arc")} = ${vs(C)} ÷ ${vs(p)} = ${vs(s)} ${u}`, { gate:"ln", ans:true })] });
    add("mo", m < 1 ? "Half of that angle" : `Now ${wN(m)} of them`, m < 1 ? `The angle is only ${Dg(R.b)} now.` : `${cap(wN(m))} lots of ${Dg(a)} is ${Dg(R.b)}.`, { ask:askD("How long is the arc now?", numA(R.t, m < 1 ? `half the angle, half the arc.` : `${EQV(`${vs(m)} × ${vs(s)}`, R.t)}. ${TmS(m)} the angle, ${tmS(m)} the arc.`, [[s, "That was the arc before. The angle has changed."], [m < 1 ? r6(s * 2) : r6(s + m), m < 1 ? "The angle got smaller." : `That is ${vs(s)} + ${vs(m)}. How many lots of ${N(s)} are there?`], [R.b, "That is the angle, in degrees."], [C, "That is all the way round."]], z => U(z, u)), { n:4, ms:1800 }), w:[LINE(m < 1 ? `${vs(s)} ÷ 2 = ${vs(R.t)} ${u}` : `${vs(m)} × ${vs(s)} = ${vs(R.t)} ${u}`, { gate:"mo" })] });
    add("sy", "Say it", "", { tipNow:() => "It works for any circle.", ask:askD("How do you find how long an arc is?", [["Find what fraction of the way round it is, and take that fraction of the whole edge", Yes("the angle tells you the fraction.")], ["Take the angle away from the whole edge", "Degrees and centimetres are different things."], ["It is the same as the angle", `${vs(a)}° is a turn. The arc is a length.`]], { n:3 }), w:[LINE(WD("arc = fraction of the way round × the whole edge"), { gate:"sy" })] });
    add("live", EX, "", liveT(2));
  }
  const WBN = { wp:{ q:"How far does the tip of the wiper go?", s:"A windscreen wiper", w:"from the tip to where it turns" }, pz:{ q:"How long is the crust?", s:"A slice of pizza", w:"from the point to the crust" }, sw:{ q:"How far does the seat go?", s:"A swing", w:"from the top to the seat" }, fn:{ q:"How long is its curved edge?", s:"A paper fan", w:"from the bottom to the edge" } };
  function stepsWb(add, q, R, set){
    const { r, a, u } = q, Z = WBN[q.c], f = R.f, C = R.all;
    add("fr", "What fraction?", "All the way round is 360°.", { ask:frAsk(a, `What fraction of the way round is ${Dg(a)}?`), w:[LINE(`${WD("fraction")} = ${F36(a)} = ${FR(f.n, f.d)}`, { gate:"fr" })] });
    add("al", "The whole circle", `It is ${U(r, u)} ${Z.w}.`, { ask:askD("How long is the whole circle?", pA(C, `${EXS(`2 × π × ${vs(r)} = ${pT(C)}`)}.`, [[r, `That is half way round. ${N(r)} is the radius.`], [r * r, "That is the area inside the circle."], [`<span class="nw">${vs(C)} ${u}</span>`, "That goes straight across, not round."], [2 * C, "That goes round twice."]], u), { n:4, ms:2000 }), w:[LINE(`${WD("whole circle")} = 2 × π × ${vs(r)} = ${pT(C)} ${u}`, { gate:"al" })] });
    add("va", "The arc", `The arc is ${Fq(f.n, f.d)} of ${piU(C, u)}.`, { ask:askD(`${Z.q} Leave π in.`, pA(R.k, `${EXS(`${FR(f.n, f.d)} × ${pT(C)} = ${pT(R.k)}`)}.`, [[`<span class="nw">${vs(a)} ${u}</span>`, `${vs(a)}° is the angle. You want a length.`], [r6(C - R.k), "That is the rest of the circle."], [r6(R.k / 2), `That is ${Fq(f.n, f.d)} of only half the circle.`], [r6(C * f.d / f.n), "That is more than the whole circle."]], u), { n:4, ms:2200 }), w:[LINE(`${WD("arc")} = ${FR(f.n, f.d)} × ${pT(C)} = ${pT(R.k)} ${u}`, { gate:"va", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is that?", numA(rd1(R.k * PI), `${EXS(`${pT(R.k)} ≈ ${V1(R.k * PI)}`)}.`, [[rd1(R.k * 3), "That is with exactly 3. Use the π button."], [rd1(C * PI), "That is the whole circle."], [rd1(R.k + PI), `${pT(R.k)} means ${vs(R.k)} × π, not ${vs(R.k)} + π.`], [rd1(R.k * PI * 2), "That is twice as long."]], z => UA(z, u)), { n:4 }), w:[LINE(`${WD("arc")} ≈ ${V1(R.k * PI)} ${u}`, { gate:"ap" })] });
    ckS(add, r, a, u, R.k * PI);
    add("live", EX, "", liveT(2));
  }
  /* in your head: the whole circle is 6 and a bit radii, so the arc is a bit more than a ÷ 60 of them */
  function ckS(add, r, a, u, L){
    const n = r6(a / 60), e = rd1(n * r), nT = n === 1 ? "1 radius" : `${vs(n)} radii`, eq = same(e, n * r) ? "" : "about ", bit = x => `a bit more than ${U(x, u)}`; if(n < .5 || !(isInt(n * 4) || isInt(n * 10))) return;
    add("ck", "Does it make sense?", n === 1 ? `All the way round is ${BIT6} radii, and ${Dg(60)} is one sixth of the way.` : `All the way round is ${BIT6} radii. ${Dg(a)} is ${EXS(`${vs(a)} ÷ 60 = ${vs(n)}`)} lots of 60°.`, { ask:askD("So the arc should be…", [[`a bit more than ${nT}`, Yes(`${n === 1 ? "" : `${EXS(`${vs(n)} × ${vs(r)} = ${vs(n * r)}`)}, so `}${eq}${bit(e)}. It is ${UA(L, u)}.`)], [n === .5 ? "a bit more than 1 radius" : `a bit more than ${vs(2 * n)} radii`, `That would be ${Dg(2 * a)}.`], ["exactly 3 radii", "Half way round is 3 and a bit radii."], [`a bit less than ${n === 1 ? "half a radius" : `${vs(r6(n / 2))} radii`}`, "6 radii don’t quite reach all the way round. One of them takes just under 60°."]], { n:3 }) });
  }
  function stepsWc(add, q, R, set){
    const { h, m } = q, f = R.f, C = R.all, k = R.k;
    add("fr", "What fraction?", "The long hand goes all the way round in 60 minutes.", { ask:askD(`How much of the way round does it go in ${N(m)} minutes?`, frcA(f.n, f.d, `${EXS(`${vs(m)} ÷ 60`)}.`, [[m, 100, "There are 60 minutes in an hour, not 100.", 1], [m, 360, "That mixes minutes with degrees.", 1], [60 - m, 60, "That is the rest of the hour."], [1, m, `That is 1 part out of ${vs(m)}.`, 1]]), { n:4, ms:2400 }), w:[LINE(`${WD("fraction")} = ${FR(m, 60)} = ${FR(f.n, f.d)}`, { gate:"fr" })] });
    add("an", "What angle is that?", `It is ${Fq(f.n, f.d)} of the way round.`, { ask:askD("What angle does the hand turn through?", numA(R.a, `${EXS(`${FR(f.n, f.d)} of 360° = ${vs(R.a)}°`)}. That is 6° for each minute.`, [[m, "That is how many minutes. The hand turns 6° in each one."], [360 - R.a, "That is the rest of the turn."], [r6(R.a / 2), "That is half as much."], [m * 5, "It goes 360° in 60 minutes. How many degrees is that for each minute?"]], z => Dg(z)), { n:4 }), w:[LINE(`${FR(f.n, f.d)} × 360° = ${vs(R.a)}°`, { gate:"an" })] });
    add("va", "How far does its tip go?", `The hand is ${U(h)} long, so all the way round is ${piU(C)}.`, { ask:askD("How far does the tip go, exactly?", pA(k, `${EXS(`${FR(f.n, f.d)} × ${pT(C)} = ${pT(k)}`)}.`, [[r6(k / 2), `That is ${Fq(f.n, f.d)} of only half the circle.`], [`<span class="nw">${vs(R.a)} cm</span>`, "That is the angle, in degrees."], [r6(C - k), "That is the rest of the way round."], [r6(C * m / 100), "There are 60 minutes in an hour, not 100."]]), { n:4, ms:2200 }), w:[LINE(`${WD("arc")} = ${FR(f.n, f.d)} × ${pT(C)} = ${pT(k)} cm`, { gate:"va", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how far is that?", numA(rd1(k * PI), `${EXS(`${pT(k)} ≈ ${V1(k * PI)}`)}.`, [[rd1(k * 3), "That is with exactly 3. Use the π button."], [rd1(C * PI), "That is the whole hour."], [rd1(k + PI), `${pT(k)} means ${vs(k)} × π.`], [rd1(k * PI * 2), "That is twice as far."]], z => UA(z)), { n:4 }), w:[LINE(`${WD("arc")} ≈ ${V1(k * PI)} cm`, { gate:"ap" })] });
    add("hf", "A ladybird on the hand", "A ladybird sits half way along the hand.", { ask:askD(`How does its ride compare, in those ${N(m)} minutes?`, [["The same angle, and half the distance", Yes(`its circle is half as big: ${piU(r6(k / 2))}.`)], ["Half the angle, and half the distance", "The hand doesn’t bend. Everything on it turns together."], ["The same angle, and the same distance", "Is the circle it goes round the same size?"]], { n:3 }) });
    add("live", EX, "", liveT(2));
  }
  function stepsWr(add, q, R, set){
    const { a, s, u } = q, b = R.b, t = R.t, C = R.C;
    add("rs", "The rest of it", `The short arc takes ${Dg(a)}.`, { ask:askD("What angle does the rest of the circle take?", numA(b, `${EQV(`360 − ${vs(a)}`, b)}.`, [[180 - a, "That would be half a circle altogether."], [a, "That is the short arc again."], [360, "That is the whole circle, with the short arc in it."], [b - 10, `Check your taking away: 360 − ${vs(a)}.`]], z => Dg(z)), { n:4 }), w:[LINE(`360° − ${vs(a)}° = ${vs(b)}°`, { gate:"rs" })] });
    add("tm", "Compare the angles", `${Dg(b)}, and ${Dg(a)}.`, { ask:askD(`How many times as big as ${Dg(a)} is ${Dg(b)}?`, numA(t, `${EQV(`${vs(b)} ÷ ${vs(a)}`, t)}.`, [[r6(t + 1), `That is the whole circle: ${EXS(`360 ÷ ${vs(a)}`)}.`], [b - a, "That is how many degrees more. Divide."], [r6(rd2(a / b)), "That is the other way round."], [r6(t * 2), `${EXS(`${vs(r6(t * 2))} × ${vs(a)}`)} is too much.`]], z => `${N(z)} times`), { n:4 }), w:[LINE(`${vs(b)} ÷ ${vs(a)} = ${vs(t)}`, { gate:"tm" })] });
    add("va", "So the long arc is…", `The short arc is ${U(s, u)} long.`, { ask:askD("How long is the rest of the circle?", numA(R.v, `${EQV(`${vs(t)} × ${vs(s)}`, R.v)}. ${vs(t)} times the angle, ${vs(t)} times the arc.`, [[C, "That is the whole circle. Take the short arc off."], [r6(s + t), `That adds ${vs(t)}. Multiply.`], [b, "That is the angle, in degrees."], [r6(360 - s), "That takes a length away from an angle."]], z => U(z, u)), { n:4, ms:2000 }), w:[LINE(`${WD("the rest")} = ${vs(t)} × ${vs(s)} = ${vs(R.v)} ${u}`, { gate:"va", ans:true })] });
    add("no", "What did you need?", "You found a long arc, from a short one.", { ask:askD("Did you need the radius, or π?", [["No, neither of them", Rt("arcs of one circle compare just as their angles do.")], ["Yes, the radius", "Look back. Where did you use it?"], ["Yes, π", "Look back. Where did you use it?"]], { n:3 }) });
    add("live", EX, "", liveT(2));
  }

  /* ---------------- tab 3: any angle ---------------- */
  function stepsOn(add, q, R, set){
    const { a, C } = q, s = R.s;
    add("d1", "One degree", "This circle is 360 cm round, and a whole turn is 360°.", { ask:askD("How long is the arc for 1°?", numA(1, "360 cm shared into 360 equal parts.", [[360, "That is the whole circle."], [.01, "There are 360 of them, not 100 to a centimetre."], [3.6, "Share 360 cm between 360 degrees."]], z => U(z)), { n:3 }), w:[LINE(`${WD("1°")} → 360 ÷ 360 = 1 cm`, { gate:"d1" })] });
    add("a1", `Now ${vs(a)}°`, "Each degree takes 1 cm.", { ask:askD(`How long is the arc for ${Dg(a)}?`, numA(a, `${N(a)} lots of 1 cm.`, [[360 - a, "That is the rest of the circle."], [r6(rd1(360 / a)), `That is how many of these arcs fit round the circle.`], [360 + a, "An arc can’t be longer than the whole circle."], [1, "That was for 1°."]], z => U(z)), { n:4, ms:2200 }), w:[LINE(`${WD(`${vs(a)}°`)} → ${vs(a)} × 1 = ${vs(a)} cm`, { gate:"a1" })] });
    add("c1", C > 360 ? "A bigger circle" : "A smaller circle", `This one is ${U(C)} round.`, { ask:askD(`How long is the arc for ${Dg(a)} now?`, numA(s, C > 360 ? `the circle is ${vs(C / 360)} times as big, so the arc is ${vs(C / 360)} times as long.` : `the circle is ${C === 180 ? "half" : an(360 / C) + " " + partW(360 / C)} as big, so the arc is too.`, [[a, "That was for the circle that is 360 cm round."], [r6(rd1(a * 360 / C)), C > 360 ? "The circle is bigger. Is the arc shorter?" : "The circle is smaller. Is the arc longer?"], [C - s, "That is the rest of the circle."], [r6(Math.abs(C - a)), "That mixes centimetres with degrees."]], z => U(z)), { n:4, ms:2400 }), w:[LINE(`${WD(`${vs(a)}°`)} → ${FR(vs(a), 360)} × ${vs(C)} = ${vs(s)} cm`, { gate:"c1", ans:true })] });
    add("sy", "Degrees, and centimetres", "Look back at the two circles.", { ask:askD("When are the angle and the arc the same number?", [["Only when the circle is 360 cm round", Yes("then each degree takes exactly 1 cm.")], ["Always", `On the second circle, ${vs(a)}° went with ${vs(s)} cm.`], ["When the angle is small", "Try 1° on the second circle. Is its arc 1 cm?"]], { n:3 }), w:[LINE(WD("1° always takes 1 part out of 360"), { gate:"sy" })] });
    add("live", EX, "", liveT(3));
  }
  const allWrong = (r, u) => [[r, `That is half way round. ${N(r)} is the radius.`], [r * r, "That is the area inside the circle."], [`<span class="nw">${vs(2 * r)} ${u}</span>`, "That goes straight across, not round."], [4 * r, "That goes round twice."]];
  const apS = (add, k, C, u) => add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is the arc?", numA(rd1(k * PI), `${EXS(`${pT(k)} ≈ ${V1(k * PI)}`)}.`, [[rd1(k * 3), "That is with exactly 3. Use the π button."], [rd1(C * PI), "That is the whole circle."], [rd1(k + PI), k === 1 ? "π is about 3.14. There is nothing to add." : `${pT(k)} means ${vs(k)} × π, not ${vs(k)} + π.`], [rd1(k * PI * 2), "That is twice as long."]], z => UA(z, u)), { n:4 }), w:[LINE(`${WD("arc")} ≈ ${V1(k * PI)} ${u}`, { gate:"ap" })] });
  function stepsAf(add, q, R, set){
    const { r, a, u } = q, C = R.all, k = R.k;
    add("d1", "One degree", "A whole turn is 360°.", { ask:askD("What fraction of the way round is 1°?", [[Fr(1, 360), Yes("360 of them make a whole turn.")], [Fr(1, 100), "Is a whole turn 100°?"], [Fr(1, 60), "60 of these are only 60°."], [Fr(1, 180), "That is for half a turn."]], { n:4 }), w:[LINE(`${WD("1°")} is ${FR(1, 360)} ${WD("of the way round")}`, { gate:"d1" })] });
    add("fr", `So ${vs(a)}° is…`, `1° is ${Fr(1, 360)} of the way round.`, { ask:askD(`What fraction of the way round is ${Dg(a)}?`, [[Fr(a, 360), Yes(`${vs(a)} of those parts.${R.f.n === a ? "" : ` You can also write ${Fq(a, 360)}.`}`)], [Fr(1, a), `That is one part out of ${vs(a)}.`], [Fr(a, 100), "There are 360° in a whole turn, not 100."], [Fr(360, a), "That is more than the whole circle."]], { n:4, ms:1800 }), w:[LINE(`${WD(`${vs(a)}°`)} is ${FR(vs(a), 360)} ${WD("of the way round")}`, { gate:"fr" })] });
    add("al", "The whole circle", `The radius is ${U(r, u)}.`, { ask:askD("How long is the whole circle?", pA(C, `${EXS(`2 × π × ${vs(r)} = ${pT(C)}`)}.`, allWrong(r, u), u), { n:4, ms:1800 }), w:[LINE(`${WD("whole circle")} = 2 × π × ${vs(r)} = ${pT(C)} ${u}`, { gate:"al" })] });
    add("va", "The arc", `The arc is ${Fr(a, 360)} of ${piU(C, u)}.`, { ask:askD("How long is the arc, exactly?", pA(k, `${EXS(`${FR(vs(a), 360)} × ${pT(C)} = ${pT(k)}`)}.`, [[r6(C - k), "That is the rest of the circle."], [`<span class="nw">${vs(a)} ${u}</span>`, `${vs(a)}° is the angle. You want a length.`], [r6(k / 2), `That is ${Fr(a, 360)} of only half the circle.`], [r6(k * 2), "That is twice as long."]], u), { n:4, ms:2200 }), w:[LINE(`${WD("arc")} = ${FR(vs(a), 360)} × ${pT(C)} = ${pT(k)} ${u}`, { gate:"va", ans:true })] });
    apS(add, k, C, u); add("live", EX, "", liveT(3));
  }
  const RULE = `${LL} = ${FR(TH, 360)} × 2π${RR}`;
  function stepsFm(add, q, R, set){
    const { r, a } = q, C = R.all, k = R.k, Lg = k * PI;
    add("ru", "Which rule?", `Call the arc ${LL}, the angle ${TH} and the radius ${RR}.`, { ask:askD("Which rule gives the length of the arc?", [[EXS1(RULE), Yes(`${FR(TH, 360)} is the fraction, and 2π${RR} is the whole edge.`)], [EXS1(`${LL} = ${FR(TH, 360)} × π${RR}<sup>2</sup>`), `π${RR}<sup>2</sup> is an area.`], [EXS1(`${LL} = ${FR(360, TH)} × 2π${RR}`), "That fraction is upside down. It makes the arc longer than the whole edge."], [EXS1(`${LL} = ${FR(TH, 360)} × π${RR}`), `π${RR} is only half way round.`]], { n:4 }), w:[LINE(RULE, { gate:"ru" })] });
    add("su", "Put the numbers in", `${TH} is ${Dg(a)}, and ${RR} is ${U(r)}.`, { ask:askD("Which one is right?", [[EXS1(`${FR(vs(a), 360)} × 2 × π × ${vs(r)}`), Yes(`the fraction, then the whole edge.`)], [EXS1(`${FR(vs(a), 360)} × 2 × π × ${vs(2 * r)}`), `${N(2 * r)} is the diameter. The rule already has a 2 in it.`], [EXS1(`${FR(vs(a), 100)} × 2 × π × ${vs(r)}`), "There are 360° in a whole turn, not 100."], [EXS1(`${FR(vs(r), vs(a))} × 2 × π × 360`), `${TH} goes over 360, and ${RR} goes with 2π.`]], { n:4 }), w:[LINE(`${LL} = ${FR(vs(a), 360)} × 2 × π × ${vs(r)}`, { gate:"su" })] });
    add("va", "Work it out", `The whole edge is ${piU(C)}.`, { ask:askD("How long is the arc, exactly?", pA(k, `${EXS(`${FR(vs(a), 360)} × ${pT(C)} = ${pT(k)}`)}.`, [[r6(k / 2), "Did you leave out the 2?"], [r6(C - k), "That is the rest of the circle."], [`<span class="nw">${vs(k)} cm</span>`, "Where did the π go?"], [r6(k * 2), "That is twice as long."]]), { n:4, ms:2400 }), w:[LINE(`${LL} = ${pT(k)} cm`, { gate:"va", ans:true })] });
    apS(add, k, C, "cm"); ckS(add, r, a, "cm", Lg); add("live", EX, "", liveT(3));
  }
  /* what each of them wrote */
  const msW = (q, h) => ({ hd:`${FR(vs(q.a), 360)} × π × ${vs(q.r)}`, ar:`${FR(vs(q.a), 360)} × π × ${vs(q.r)}<sup>2</sup>`, up:`${FR(360, vs(q.a))} × 2 × π × ${vs(q.r)}`, pc:`${FR(vs(q.a), 100)} × 2 × π × ${vs(q.r)}` })[q.e];
  function stepsMs(add, q, R, set){
    const { r, a, e, who } = q, C = R.all, k = R.k, B = { hd:["The 2 is missing", "half of the edge", `${EXS(`π × ${vs(r)}`)} is only half way round.`], ar:["The radius was squared", "an area", `${EXS(`π × ${vs(r)}<sup>2</sup>`)} is the area inside the circle.`], up:["The fraction is upside down", "", `${Fr(360, a)} is more than 1.`], pc:["It is over 100, not 360", "", "a whole turn is 360°."] }, NO = { hd:"Look again: the 2 is there.", ar:`Look again: is ${N(r)} squared?`, up:`Look again: ${N(a)} is on the top.`, pc:"Look again: what is on the bottom of the fraction?" };
    add("wh", "Find the mistake", `${who} wrote ${EXS1(msW(q))}, and got ${piU(R.w)}.`, { ask:askD(`What went wrong?`, [[B[e][0], Yes(B[e][2])], ...["hd", "ar", "up", "pc"].filter(z => z !== e).map(z => [B[z][0], z === "hd" && e === "ar" ? `The 2 is missing. But what does ${vs(r)}<sup>2</sup> measure?` : NO[z]])], { n:4 }) });
    add("va", "Put it right", `The whole edge is ${piU(C)}.`, { ask:askD("How long is the arc really?", pA(k, `${EXS(`${FR(vs(a), 360)} × 2 × π × ${vs(r)} = ${pT(k)}`)}.`, [[R.w, `That is what ${who} got.`], [r6(C - k), "That is the rest of the circle."], [r6(k * 2), "That is twice as long."], [r6(k / 2), "That is half as long."]]), { n:4, ms:2400 }), w:[LINE(`${WD("arc")} = ${FR(vs(a), 360)} × 2 × π × ${vs(r)}`, { gate:"va" }), LINE(`${WD("arc")} = ${pT(k)} cm`, { gate:"va", ans:true })] });
    const e1 = rd1(a / 60 * r), T = e === "up" ? [["It is longer than the whole circle", `${piU(R.w)} is more than ${piU(C)}. An arc is only a part of it.`]] : e === "pc" ? a >= 100 ? [[a === 100 ? "It is as long as the whole circle" : "It is longer than the whole circle", `${piU(R.w)}, and the whole circle is ${piU(C)}.`]] : [[`It is more than a quarter of the circle, but ${Dg(a)} is less than a quarter turn`, `a quarter turn is 90°.`]] : e === "ar" ? [["Centimetres times centimetres makes square centimetres", "that measures an area, not a length."]] : [[`60° takes a bit more than 1 radius, so ${Dg(a)} takes a bit more than ${U(e1)}`, `${piU(R.w)} is only ${UA(R.w * PI)}.`]];
    add("tl", `How could ${who} have noticed?`, `${piU(R.w)} is ${UA(R.w * PI)}.`, { ask:askD("What gives it away?", [[T[0][0], Yes(T[0][1])], ["There is a π in the answer", `An exact answer has a π in it: ${piU(k)}.`], ["The answer is not a whole number", "The length of an arc doesn’t have to be a whole number."]], { n:3 }) });
    add("live", EX, "", liveT(3));
  }
  function stepsEq(add, q, R, set){
    const { r, a } = q, C = R.all, k = R.k, hs = r6(a / 180);
    add("rb", "Ruby’s rule", `Ruby uses ${EXS1(RULE)}.`, { ask:askD("What does she get, exactly?", pA(k, `${EXS(`${FR(vs(a), 360)} × ${pT(C)} = ${pT(k)}`)}.`, [[r6(k / 2), `2π${RR} is ${piU(C)}, not ${piU(r)}.`], [r6(C - k), "That is the rest of the circle."], [r6(k * 2), "That is twice as long."], [C, "That is the whole circle."]]), { n:4, ms:2000 }), w:[LINE(`${WD("Ruby")} ${FR(vs(a), 360)} × 2 × π × ${vs(r)} = ${pT(k)}`, { gate:"rb" })] });
    add("m", "Mia’s rule", `Mia uses the diameter: ${EXS1(`${FR(TH, 360)} × π × <i class="pt">d</i>`)}.`, { ask:askD("What does she get?", [[`${piU(k)}, the same`, Yes(`the diameter is ${U(2 * r)}, and ${EXS(`π × ${vs(2 * r)} = ${pT(C)}`)}.`)], [`${piU(r6(k * 2))}, twice as much`, `The diameter is twice the radius. But there is no 2 in Mia’s rule.`], [`${piU(r6(k / 2))}, half as much`, `The 2 is hiding in the diameter: 2 × ${vs(r)} = ${vs(2 * r)}.`]], { n:3 }), w:[LINE(`${WD("Mia")} ${FR(vs(a), 360)} × π × ${vs(2 * r)} = ${pT(k)}`, { gate:"m" })] });
    add("o", "Omar’s rule", `Omar uses ${EXS1(`${FR(TH, 180)} × π × ${RR}`)}.`, { ask:askD("What does he get?", [[`${piU(k)}, the same`, Yes(`it is the same part of a turn, seen as a part of half a turn: ${Fr(a, 180)} of ${piU(r)}.`)], [`${piU(r6(k / 2))}, half as much`, `${Fr(a, 180)} is twice as big as ${Fr(a, 360)}.`], [`${piU(r6(k * 2))}, twice as much`, `${pT(1)} × ${vs(r)} is only half way round.`]], { n:3, ms:2000 }), w:[LINE(`${WD("Omar")} ${FR(vs(a), 180)} × π × ${vs(r)} = ${pT(k)}`, { gate:"o" })] });
    add("f4", "One more", `Eli uses ${EXS1(`${FR(TH, 180)} × 2π${RR}`)}.`, { ask:askD("Does Eli’s rule work as well?", [["No: it makes the arc twice as long", Yes("180° is half a turn, so it goes with half of the edge.")], ["Yes: it is the same rule again", `Try 180°. ${Fr(180, 180)} is 1, so the arc would be the whole circle.`], ["No: it makes the arc half as long", `${Fr(a, 180)} is bigger than ${Fr(a, 360)}.`]], { n:3 }), w:[LINE(WD("360° goes with the whole edge, 180° with half of it"), { gate:"f4" })] });
    add("live", EX, "", liveT(3));
  }

  /* ---------------- tab 4: back again ---------------- */
  function stepsBa(add, q, R, set){
    const { C, a, b } = q, { s, t, f, g } = R;
    add("fr", "What fraction?", `The arc is ${U(s)} long, and the whole circle is ${U(C)}.`, { ask:askD("What fraction of the way round is the arc?", frcA(f.n, f.d, `${EXS(`${vs(s)} out of ${vs(C)}`)}.`, [[s, C - s, `That compares it with the rest of the circle, ${U(C - s)}.`], [1, s, `That is 1 out of ${vs(s)}.`, 1], [s, 360, "That puts centimetres over degrees.", 1], [f.n, f.d + 1, `How many times does ${U(s)} go into ${U(C)}?`], [f.d, C, `Divide ${vs(s)} by ${vs(C)}.`]]), { n:4, ms:2000 }), w:[LINE(`${FR(vs(s), vs(C))} = ${FR(f.n, f.d)} ${WD("of the way round")}`, { gate:"fr" })] });
    add("an", "So what is the angle?", "The whole turn is 360°.", { ask:askD("What angle does the arc take?", numA(a, `${EXS(`${FR(f.n, f.d)} of 360° = ${vs(a)}°`)}.`, [[s, "That is how long the arc is."], [360 - a, "That is the rest of the turn."], [f.d, `Find ${Fq(f.n, f.d)} of 360°.`], [r6(a / 2), "That is out of 180°. A whole turn is 360°."], [r6(a * 2), "That is twice as much."]], z => Dg(z)), { n:4 }), w:[LINE(`${FR(f.n, f.d)} × 360° = ${vs(a)}°`, { gate:"an", ans:true })] });
    add("s2", "Another arc", `On the same circle, another arc takes ${Dg(b)}.`, { ask:askD("How long is it?", numA(t, `${Fq(g.n, g.d)} of ${U(C)}.`, [[C - t, "That is the rest of the circle."], [s, "That is the first arc."], [b, "That is the angle, in degrees."], [r6(t / 2), "That is half as long."], [r6(t * 2), "That is twice as long."]], z => U(z)), { n:4, ms:2000 }), w:[LINE(`${FR(g.n, g.d)} × ${vs(C)} = ${vs(t)} cm`, { gate:"s2" })] });
    add("sy", "Say it", "", { tipNow:() => "You know the arc and the whole circle.", ask:askD("How do you find the angle?", [["Find what fraction the arc is, and take that fraction of 360°", Yes("the angle and the arc are the same fraction of their wholes.")], ["Take the arc away from 360", "Centimetres and degrees are different things."], ["Multiply the arc by 360", "Divide by the whole circle as well."]], { n:3 }) });
    add("live", EX, "", liveT(4));
  }
  function stepsBg(add, q, R, set){
    const { r, a, u, c } = q, { all:C, k, f } = R, it = c === "sw" ? "the seat" : "the arc";
    add("al", "The whole circle", c === "sw" ? `The ropes are ${U(r, u)} long.` : `The radius is ${U(r, u)}.`, { ask:askD("How long is the whole circle?", pA(C, `${EXS(`2 × π × ${vs(r)} = ${pT(C)}`)}.`, allWrong(r, u), u), { n:4, ms:1800 }), w:[LINE(`${WD("whole circle")} = 2 × π × ${vs(r)} = ${pT(C)} ${u}`, { gate:"al" })] });
    add("fr", "What fraction?", `${c === "sw" ? "The seat goes" : "The arc is"} ${piU(k, u)}.`, { ask:askD("What fraction of the whole circle is that?", frcA(f.n, f.d, `${EXS(`${pT(k)} ÷ ${pT(C)}`)}. The π divides out.`, [[k, r, `That compares it with ${piU(r, u)}, which is only half way round.`], [f.n, 2 * f.d, "That is half as much."], [f.d, f.n * f.d + 1, `Compare ${pT(k)} with ${pT(C)}.`], [1, C, `That is for ${piU(1, u)}.`]]), { n:4, ms:2000 }), w:[LINE(`${pT(k)} ÷ ${pT(C)} = ${FR(f.n, f.d)}`, { gate:"fr" })] });
    add("an", "So what is the angle?", `It is ${Fq(f.n, f.d)} of a whole turn.`, { ask:askD(c === "sw" ? "What angle does the swing go through?" : "What angle does the arc take?", numA(a, `${EXS(`${FR(f.n, f.d)} of 360° = ${vs(a)}°`)}.`, [[r6(a * 2), "That is twice as much."], [r6(a / 2), "That is out of 180°. A whole turn is 360°."], [360 - a, "That is the rest of the turn."], [f.d, `Find ${Fq(f.n, f.d)} of 360°.`]], z => Dg(z)), { n:4 }), w:[LINE(`${FR(f.n, f.d)} × 360° = ${vs(a)}°`, { gate:"an", ans:true })] });
    add("ro", c === "sw" ? "A swing with longer ropes" : "A bigger circle", c === "sw" ? `Now the ropes are ${U(2 * r, u)} long, and the seat goes just as far.` : `Now the radius is ${U(2 * r, u)}, and the arc is just as long.`, { ask:askD("What happens to the angle?", [[`It halves: ${Dg(a / 2)}`, Yes("the same length is half as much of a circle that is twice as long.")], [`It doubles: ${Dg(2 * a)}`, `Then ${it} would go much further.`], [`It stays ${Dg(a)}`, `On the bigger circle, ${Dg(a)} takes twice the length.`]], { n:3, ms:2200 }) });
    add("live", EX, "", liveT(4));
  }
  function stepsBr(add, q, R, set){
    const { s, a, u, c } = q, { t, C, r } = R, bn = c === "bn";
    add("tm", "How many of them?", `${bn ? "The bend" : "The crust"} takes ${Dg(a)} at the middle.`, { ask:askD("How many arcs like this make a whole circle?", numA(t, `${EQV(`360 ÷ ${vs(a)}`, t)}.`, [[r6(180 / a), "That makes only half a circle."], [r6(t + 1), `${EXS(`${vs(t + 1)} × ${vs(a)}`)} is more than 360.`], [r6(100 / a > 1.5 ? rd1(100 / a) : 0), "A whole turn is 360°, not 100."], [r6(t * 2), "That goes round twice."]], z => N(z)), { n:4 }), w:[LINE(`360 ÷ ${vs(a)} = ${vs(t)}`, { gate:"tm" })] });
    add("al", "The whole circle", `Each one is ${U(s, u)} long.`, { ask:askD("How long is the whole circle?", numA(C, `${EQV(`${vs(t)} × ${vs(s)}`, C)}.`, [[r6(C / 2), "That is half of it."], [r6(rd1(s * a / 360)), `That is a part of the arc. The whole circle is longer than ${U(s, u)}.`], [r6(s + 360), "That adds a length to an angle."], [r6(C + s), "That is one arc too many."]], z => U(z, u)), { n:4, ms:2200 }), w:[LINE(`${WD("whole circle")} = ${vs(t)} × ${vs(s)} = ${vs(C)} ${u}`, { gate:"al" })] });
    add("rd", "Back to the middle", `The whole circle is ${U(C, u)}, and it is 2π${RR}.`, { ask:askD("About how long is the radius?", numA(rd1(r), `${EQ1(`${vs(C)} ÷ (2π)`, r)}.`, [[rd1(2 * r), "That is the diameter. Halve it."], [rd1(r / 2), "Divide by 2π, once."], [rd1(C / 2), "That divides by 2 only. Divide by π as well."], [rd1(C / 2 * PI), "That multiplies by π. Divide by it."]], z => UA(z, u)), { n:4, ms:1800 }), w:[LINE(`${RR} = ${vs(C)} ÷ (2π) ≈ ${V1(r)} ${u}`, { gate:"rd", ans:true })] });
    add("ck", "Check it", "Go forward again, with the radius that you found.", { ask:askD(`Which sum should give about ${U(s, u)}?`, [[EXS1(`${FR(vs(a), 360)} × 2 × π × ${V1(r)}`), Yes("the fraction, then the whole edge.")], [EXS1(`${FR(360, vs(a))} × 2 × π × ${V1(r)}`), "That is more than the whole circle."], [EXS1(`${FR(vs(a), 360)} × π × ${V1(r)}`), "That uses only half of the edge."]], { n:3 }) });
    add("live", EX, "", liveT(4));
  }
  function stepsBq(add, q, R, set){
    const { r, s } = q, { C, f, a } = R, pc = rd2(f), n = rd1(s / r), up = rd0(n * 60);
    add("al", "The whole circle", `The radius is ${U(r)}.`, { ask:askD("About how long is the whole circle?", numA(rd1(C), `${EQ1(`2 × π × ${vs(r)}`, C)}.`, [[rd1(C / 2), "That is only half way round."], [rd1(PI * r * r), "That is the area inside it."], [2 * r, "That goes straight across, not round."], [rd1(2 * C), "That goes round twice."]], z => UA(z)), { n:4, ms:1800 }), w:[LINE(`${WD("whole circle")} = 2 × π × ${vs(r)} ≈ ${V1(C)} cm`, { gate:"al" })] });
    add("fr", "What fraction?", `The arc is ${U(s)}, and the whole circle is ${UA(C)}.`, { ask:askD("Which sum gives the fraction of the way round?", [[EXS1(`${vs(s)} ÷ ${V1(C)}`), Yes(`${EXS1(`≈ ${vs(rd2(f))}`)}.`)], [EXS1(`${V1(C)} ÷ ${vs(s)}`), "That is how many of these arcs fit round the circle."], [EXS1(`${vs(s)} ÷ 360`), "That divides centimetres by degrees."], [EXS1(`${vs(s)} ÷ ${vs(r)}`), "That is how many radii long the arc is."]], { n:4, ms:2000 }), w:[LINE(`${vs(s)} ÷ ${V1(C)} ≈ ${vs(pc)}`, { gate:"fr" })] });
    add("an", "So what is the angle?", "Keep the whole number in your calculator, and give the nearest degree.", { ask:askD("About what angle does the arc take?", numA(rd0(a), `${EXS1(`${vs(s)} ÷ (2 × π × ${vs(r)})`)} of 360° is about ${N(rd0(a))}°.`, [[rd0(a / 2), "That is out of 180°. A whole turn is 360°."], [rd0(360 - a), "That is the rest of the turn."], [rd0(f * 100), "That is a percentage. A whole turn is 360°."], [rd0(a * 2) < 360 ? rd0(a * 2) : 0, "That is twice as much."]], z => `<span class="nw">≈ ${vs(z)}°</span>`), { n:4 }), w:[LINE(`${WD("angle")} ≈ ${vs(rd0(a))}°`, { gate:"an", ans:true })] });
    if(same(n, s / r) && n !== 1) add("ck", "Does it make sense?", `The arc is ${EXS(`${vs(s)} ÷ ${vs(r)} ${apx(n, s / r)} ${vs(n)}`)} radii long.`, { ask:askD("An arc that is 1 radius long takes just under 60°. So this one takes…", [[`a bit less than ${Dg(up)}`, Yes(`${EXS(`${vs(n)} × 60 = ${vs(up)}`)}, and you found ${N(rd0(a))}°.`)], [`a bit more than ${Dg(up)}`, "Each radius takes a bit less than 60°."], [`a bit less than ${Dg(rd0(up / 2))}`, `${EXS(`${vs(n)} × 60`)} is more than that.`]], { n:3 }) });
    add("live", EX, "", liveT(4));
  }
  const KM = v => `<span class="nw">${vs(v)} km</span>`;
  function stepsBe(add, q, R, set){
    const { p, a, s, R:R0 } = q, { n, C, r } = R, E_ = p === "the Earth", tmN = vs(n);
    add("pl", "The angle at the middle", "The Sun is so far away that its rays reach both places side by side: they are parallel.", { ask:askD(`What is the angle at the middle of ${p}?`, [[Dg(a), Yes("alternate angles between parallel lines are equal.")], [Dg(r6(90 - a)), "The stick points straight at the middle. Follow its line down."], [Dg(r6(2 * a)), "Look for the Z shape."], ["You can’t tell", "The rays are parallel. Look for equal angles."]], { n:4, ms:1800 }), w:[LINE(`${WD("angle at the middle")} = ${vs(a)}°`, { gate:"pl" })] });
    add("tm", "How many of them?", `The arc between the two places takes ${Dg(a)}.`, { ask:askD(`How many of these arcs go right round ${p}?`, numA(n, `${EQV(`360 ÷ ${vs(a)}`, n)}.`, [[r6(n / 2), "That only goes half way round."], [r6(rd1(100 / a)), "A whole turn is 360°, not 100."], [r6(n * 2), "That goes round twice."], [r6(n - 5), `${EXS(`${vs(n - 5)} × ${vs(a)}`)} is less than 360.`]], z => N(z)), { n:4 }), w:[LINE(`360 ÷ ${vs(a)} = ${tmN}`, { gate:"tm" })] });
    add("al", `Right round ${p}`, `The two places are about ${KM(s)} apart.`, { ask:askD(`About how far is it right round ${p}?`, numA(C, `${EQV(`${tmN} × ${vs(s)}`, C)}.`, [[r6(C / 2), "That is only half way round."], [r6(s * 360), `That is ${vs(s)} km for every degree. It is ${vs(s)} km for ${vs(a)}°.`], [r6(C / 10), `Check your multiplying: ${EXS(`${tmN} × ${vs(s)}`)}.`], [r6(rd0(s * a)), `That multiplies a distance by an angle.`]], z => KM(z)), { n:4, ms:2600 }), w:[LINE(`${tmN} × ${vs(s)} = ${vs(C)} km`, { gate:"al", ans:true })] });
    add("rd", "Down to the middle", `Right round is about ${KM(C)}, and it is 2π${RR}.`, { ask:askD(`About how far is it to the middle of ${p}?`, numA(rd0(r / 10) * 10, `${EXS(`${vs(C)} ÷ (2π) ≈ ${vs(rd0(r / 10) * 10)}`)}. ${E_ ? "Today’s measurements give" : "It has been measured as"} about ${KM(R0)}.`, [[rd0(r / 5) * 10, "That is right through, from one side to the other."], [rd0(r / 20) * 10, "Divide by 2π, once."], [C / 2, "That divides by 2 only. Divide by π as well."], [C, "That is right round."]], z => `<span class="nw">≈ ${vs(z)} km</span>`), { n:4, ms:1800 }), w:[LINE(`${vs(C)} ÷ (2π) ≈ ${vs(rd0(r / 10) * 10)} km`, { gate:"rd" })] });
    add("no", "What did it take?", `Now you know how far it is round ${p}, and how far it is to the middle.`, { ask:askD("What did somebody have to measure?", [["One angle, and one distance along the ground", Yes("the rest is fractions of a circle.")], ["The distance all the way round", `You worked that out: ${EXS(`${tmN} × ${vs(s)}`)}.`], ["The distance to the Sun", "All you need is that it is very far away."]], { n:3 }) });
    add("live", EX, "", liveT(4));
  }
  function stepsB1(add, q, R, set){
    const { r } = q, V = { a:"less than 60°", b:"exactly 60°", c:"more than 60°", d:"that it depends on the circle" };
    add("pre", "What do you think?", `A string is as long as the radius, ${U(r)}. It is bent along the edge of the circle.`, { ask:holdA("What angle does it take at the middle?", [["a", "Less than 60°"], ["b", "Exactly 60°"], ["c", "More than 60°"], ["d", "It depends on the circle"]]) });
    add("tm", "How many strings?", "Lay more strings along the edge, one after another.", { ask:askD("How many of them does it take to go all the way round?", [["6 and a bit", Yes(`${EXS1("2 × π ≈ 6.28")}. The whole edge is 2π${RR}.`)], ["Exactly 6", `The whole edge is 2 × π × ${vs(r)}. Is that 6 × ${vs(r)}?`], ["3 and a bit", "That only goes half way round."], [`${vs(2 * r)}`, "The answer doesn’t depend on how many centimetres the radius is."]], { n:4, ms:3000 }), w:[LINE(`2 × π × ${vs(r)} ÷ ${vs(r)} = 2π ≈ 6.28`, { gate:"tm" })] });
    add("an", "So each string takes…", "", { tipNow:() => `${told("an") ? `${verdict("pre", V, "a").trim()} ` : ""}The strings share the whole turn, 360°.`, ask:askD("What angle does one string take?", [[`${EXS1("360 ÷ (2π)")} ${EXS1("≈ 57.3°")}`, Yes("6 strings of exactly 60° would use up all 360°, with no bit left.")], [`${EXS1("360 ÷ 6 = 60°")}`, "It takes 6 and a bit strings to go round, not 6."], [`${EXS1("360 ÷ π")} ${EXS1("≈ 114.6°")}`, "It takes 2π strings to go all the way round."]], { n:3 }), w:[LINE(`360° ÷ (2π) ≈ 57.3°`, { gate:"an", ans:true })] });
    add("ot", "Another circle", `Now take a circle with a radius of ${U(2 * r)}, and a string that is ${U(2 * r)} long.`, { ask:askD("What angle does that string take?", [["The same, about 57.3°", Yes("2π radii go round every circle.")], ["Twice as much", "The string is twice as long. So is the edge."], ["Half as much", "The edge is twice as long. So is the string."]], { n:3, ms:2000 }) });
    add("live", EX, "", liveT(4));
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hits = []; G.HL = []; ({ gt:pGt, gw:pGw, gc:pGc, gs:pGs, wf:pWf, wb:pWb, wc:pWc, wr:pWr, on:pOn, af:pAf, fm:pAf, ms:pMs, eq:pAf, ba:pBa, bg:pBg, br:pBr, bq:pBq, be:pBe, b1:pB1 })[S.q.kind](sp, k, b); return sp; }
  const TEALC = "#0d9488", TEALT = "#0f766e", PINK = "#db2777", PINKT = "#be185d", ARC2 = "#ddd6fe", ARCM = "#a78bfa", SEC = "#ede9fe", WOOD = "#b45309";
  const Us = (v, u) => `${vs(v, 2)} ${u || "cm"}`, Ua = (v, u) => `≈ ${V1(v)} ${u || "cm"}`, pS = (k, u) => `${pT(k)} ${u || "cm"}`, dgS = a => `${vs(a, 1)}°`, at0 = (k, i) => G.card || IDX[i] == null ? 0 : rv(k, i), on_ = (k, i) => isS(k, i) || atS(k, i);
  const W_ = (sp, key, x, y, t, o) => { if(o && o.o != null && o.o <= .01) return; sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .98, c:COL.line, fix:true, own:true }, o || {}))); };
  /* words that must stay inside the room b: the type gets smaller when they are too long */
  const Wf = (sp, key, b, x, y, t, o) => { o = Object.assign({ cls:"ui", fs:G.u * .98 }, o || {}); const a = o.a || "middle", mx = a === "start" ? b.x + b.w - x : a === "end" ? x - b.x : 2 * Math.min(x - b.x, b.x + b.w - x), w = txW(t, o.fs, o.cls); if(w > mx && a === "middle"){ const h = Math.min(w, b.w - 2) / 2; if(w > b.w - 2) o.fs *= (b.w - 2) / w; x = clamp(x, b.x + h, b.x + b.w - h); } else if(w > mx) o.fs *= Math.max(.5, mx / w); W_(sp, key, x, y, t, o); };
  const polar = (F, a, r) => F.P(onC(a, r)), SW = () => elw() * 1.25;

  /* the picture above, and one long line below it, to the same scale. C the line, B the picture. o = { lh room for the line, yb how far the line is from the bottom, tp, sw, pw } */
  function frD(b, B, C, o){ o = o || {}; const u = G.u, lh = u * (o.lh == null ? 6.2 : o.lh), tp = u * (o.tp == null ? .6 : o.tp), s = Math.min((b.w - u * (o.pw == null ? 4 : o.pw)) / C, (b.h - lh - tp) / (B.y1 - B.y0), (b.w - u * (o.sw == null ? 3 : o.sw)) / (B.x1 - B.x0)), F = frM(s, b.x + b.w / 2 - (B.x0 + B.x1) / 2 * s, b.y + tp + (b.h - lh - tp) / 2 + (B.y0 + B.y1) / 2 * s), x0 = b.x + (b.w - C * s) / 2 + u * (o.dx || 0); return { F, s, x0, y:b.y + b.h - u * (o.yb == null ? 2.7 : o.yb), X:v => x0 + v * s }; }
  /* words along a line that push each other apart instead of landing on top of each other. L = [[x, words, colour, how much, class], …] */
  function sprS(sp, key, b, y, L, fs, gap){
    const A = L.map((z, i) => ({ i, x:z[0], w:txW(z[1], fs, z[4] || "mt") })).filter(z => L[z.i][3] == null || L[z.i][3] > .01).sort((p, q) => p.x - q.x), g = gap || fs * .5; let f = 1; const tot = A.reduce((s, z) => s + z.w + g, -g); if(tot > b.w) f = b.w / tot; A.forEach(z => { z.w *= f; z.p = clamp(z.x, b.x + z.w / 2, b.x + b.w - z.w / 2); });
    for(let n = 0; n < 40; n++){ let mv = 0; for(let i = 1; i < A.length; i++){ const d = A[i - 1].p + A[i - 1].w / 2 + g * f + A[i].w / 2 - A[i].p; if(d > .2){ A[i - 1].p -= d / 2; A[i].p += d / 2; mv = 1; } } A.forEach(z => { z.p = clamp(z.p, b.x + z.w / 2, b.x + b.w - z.w / 2); }); if(!mv) break; }
    A.forEach(z => { const q = L[z.i]; W_(sp, key + z.i, z.p, y, q[1], { cls:q[4] || "mt", fs:fs * f, c:q[1] === "?" ? PINKT : q[2] || COL.line, o:q[3] }); });
  }
  /* the edge as one line: degrees above it, lengths below it. o = { a how much of it is the arc (degrees), un 0–1 it has arrived, M marks [[degrees, above, below, colour, how much], …], n cuts, seg pieces } */
  function edgL(sp, b, W, C, o){
    const u = G.u, y = W.y, w = Math.max(9, u * .62), op = o.un == null ? 1 : seg(o.un, .96, 1), X = d => W.X(C * d / 360); if(op <= 0) return; sp.push(rawS("eln", `<rect x="${f1(X(0))}" y="${f1(y - w / 2)}" width="${f1(C * W.s)}" height="${f1(w)}" fill="${ARC2}"/>`, { z:1, o:op }));
    if(o.a > 0) sp.push(rawS("ela", `<rect x="${f1(X(o.a0 || 0))}" y="${f1(y - w / 2)}" width="${f1(Math.max(1.5, X(o.a) - X(0)))}" height="${f1(w)}" fill="${o.ac || ARC}"/>`, { z:2, o:op * (o.ao == null ? 1 : o.ao) }));
    if(o.n){ let h = ""; const st = 360 / o.n; for(let i = 1; i < o.n - 1e-6; i++) h += `M${f1(X(i * st))} ${f1(y - w / 2)}v${f1(w)}`; if(h) sp.push(rawS("elc", `<path d="${h}" stroke="#fff" stroke-width="2"/>`, { z:3, o:op })); }
    const T = [], Z = []; o.M.forEach(([d, t, z, c, q], i) => { q = (q == null ? 1 : q) * op; if(q <= .01) return; const x = X(d); sp.push(lnS("elm" + i, [x, y - w / 2 - u * .42], [x, y + w / 2 + u * .42], c || COL.line, { sw:2.8, z:3, o:q })); if(t != null) T.push([x, t, c, q]); if(z != null) Z.push([x, z, c, q]); });
    sprS(sp, "elt", b, y - w / 2 - u * .75, T, u * 1.05); sprS(sp, "elz", b, y + w / 2 + u * 1.5, Z, u * 1.08);
  }
  /* the angle at the middle, with its number: inside when there is room for it, outside the rim when there isn’t */
  function angS(sp, F, r, a0, a1, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .01 || Math.abs(a1 - a0) < .5) return; const R = r * F.s, sw = Math.abs(a1 - a0), k = o.k || "", rr = Math.min(R * .3, u * (sw < 50 ? 2.6 : 1.5)), c = o.c || F.P([0, 0]), m = (a0 + a1) / 2, P = arcP([0, 0], rr / F.s, a0, a1).map(p => [c[0] + p[0] * F.s, c[1] - p[1] * F.s]); sp.push(plS("agl" + k, P, o.col || COL.line, { sw:2.4, z:3, o:op })); if(!t) return;
    const fs = o.fs || u * 1.08, w = txW(t.replace(/~/g, ""), fs) / 2 + u * .25, hh = fs * .5, wd = Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh, need = Math.max(o.from ? o.from * F.s + wd + u * .35 : 0, sw >= 180 ? rr + Math.max(w, hh) + u * .1 : Math.max(rr + u * .3 + Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh, (Math.abs(Math.sin(m * DGR)) * w + Math.abs(Math.cos(m * DGR)) * hh) / Math.tan(Math.min(sw, 178) / 2 * DGR))), ins = !o.opp && need + wd < R * (o.from ? 1 : .97), d = o.opp ? -(u * 1.1 + Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh) : ins ? need : R * (o.rim || 1) + u * .75 + Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh;
    W_(sp, "agt" + k, clamp(c[0] + Math.cos(m * DGR) * d, w + 1, Math.max(w + 1, G.W - w - 1)), Math.max(c[1] - Math.sin(m * DGR) * d + fs * .36, fs * .92), t, { cls:"mt", fs, c:t === "?" ? PINKT : COL.ink, o:op });
  }
  /* will the label of an angle that points straight up have to sit outside the circle? */
  const agOut = (F, r, a, t) => { const u = G.u, fs = u * 1.08, w = txW(t, fs) / 2 + u * .25, hh = fs * .5, R = r * F.s; return Math.max(Math.min(R * .3, u * (a < 50 ? 2.6 : 1.5)) + u * .3 + hh, w / Math.tan(Math.min(a, 178) / 2 * DGR)) + hh >= R * .97; };
  /* a circle, one arc of it, and the edge laid out as a line.
     o = { r, u the unit, h0 where the arc starts, d 1 anticlockwise or −1, a its angle, sho how much of the arc is drawn on the circle (0–1), rim the circle: 1 or 0, rd words for the radius, ang words for the angle, un 0–1 the whole edge has gone down to the line, ar 0–1 the arc has,
           M marks on the line, n cuts, bg(F), fg(F), B its room, sp spokes, lp room round it } */
  function dial(sp, b, o){
    const u = G.u, r = o.r, C = 2 * PI * r, d = o.d || 1, h0 = o.h0 || 0, a = o.a, m = r * (o.mg || 1.04), B = o.B || { x0:-m, x1:m, y0:-m, y1:m }, W = o.W ? o.W : G.card || o.line === false ? { F:frE(b, B, { l:u * (o.cl || 2.2), r:u * (o.cl || 2.2), t:u * .7, b:u * (o.cb || .7) }) } : frD(b, B, C, { sw:o.sw || 9, lh:o.lh, pw:o.pw, yb:o.yb, tp:o.tp }), F = W.F, h1 = h0 + d * a, un = o.un || 0, ar = o.ar || 0;
    if(o.bg) o.bg(F, W); if(o.sec !== false && a > 0) wedD(sp, "sec", F, r, h0, h1, { f:o.sf || SEC, o:o.so == null ? 1 : o.so }); if(o.rim !== false) diskS(sp, "rim", F, [0, 0], r, { c:un > 0 ? ARC2 : o.rc || ARCM, sw:elw(), dash:o.rdash || null, z:1, o:o.ro });
    if(o.sp > .01){ let h = ""; const p = F.P([0, 0]); for(let i = 1; i < 360 / a - 1e-6; i++){ const e = polar(F, h0 + d * a * i, r); h += `M${f1(p[0])} ${f1(p[1])}L${f1(e[0])} ${f1(e[1])}`; } sp.push(rawS("spk", `<path d="${h}" stroke="${ARCM}" stroke-width="${a < 20 ? 1 : 1.8}"${a < 20 ? "" : ` stroke-dasharray="4 5"`}/>`, { z:1, o:o.sp })); }
    if(o.fg) o.fg(F, W); if(a > 0){ if(o.rads !== false){ sp.push(lnS("rd0", F.P([0, 0]), polar(F, h0, r), RADC, { sw:elw(), z:2, o:o.raO })); sp.push(lnS("rd1", F.P([0, 0]), polar(F, h1, r), RADC, { sw:elw(), z:2, o:o.raO })); } if(o.sho !== 0) arcS(sp, "arc", F, [0, 0], r, h0, h0 + d * a * (o.sho == null ? 1 : o.sho), { c:o.acl || ARC, sw:SW(), z:3 }); if(o.ang) angS(sp, F, r, Math.min(h0, h1), Math.max(h0, h1), o.ang, { o:o.ago, from:o.angF, rim:o.angR }); }
    if(o.rd) radL(sp, F, h0, r, o.rd, d, o.rdc); sp.push(dotS("o", F.P([0, 0]), COL.ink, u * .26, { z:4 }));
    if(!G.card && o.line !== false){ if(un > 0 && un < 1) sp.push(plS("unr", flyD(F, AC([0, 0], r, h0, h0 + d * 360), W.X(0), W.y, ease(un)), ARC2, { sw:Math.max(9, u * .62), z:1 })); if(ar > 0 && ar < 1) sp.push(plS("arr", flyD(F, AC([0, 0], r, h0, h1), W.X(0), W.y, ease(ar)), ARC, { sw:SW() * 1.2, z:4 })); edgL(sp, b, W, C, { un:o.un == null ? 1 : un, a:o.la == null ? a : o.la, ao:o.lao == null ? (o.ar == null ? 1 : ar >= 1 ? 1 : 0) : o.lao, M:o.M || [], n:o.n }); }
    return W;
  }
  /* words along a radius, on the side away from the arc */
  function radL(sp, F, h, r, t, d, c){ const u = G.u, fs = u * 1.05, n = (h - d * 90) * DGR, w = txW(t.replace(/~/g, ""), fs) / 2, g = u * .55 + Math.abs(Math.cos(n)) * w + Math.abs(Math.sin(n)) * fs * .42, o = F.P([0, 0]), R = r * F.s - u * .35, at = v => { const p = polar(F, h, r * v), x = p[0] + Math.cos(n) * g - o[0], y = p[1] - Math.sin(n) * g - o[1]; return Math.hypot(Math.abs(x) + w, Math.abs(y) + fs * .4) < R; }, v = [.54, .46, .38, .3, .22].find(at) || .54, p = polar(F, h, r * v); W_(sp, "rdt", p[0] + Math.cos(n) * g, p[1] - Math.sin(n) * g + fs * .36, t, { cls:"mt", fs, c:t === "?" ? PINKT : c || RADT }); }

  /* ---------------- tab 1: gates, from above ---------------- */
  const PPC = ["#14b8a6", "#f59e0b", "#f472b6"];
  /* somebody holding on, seen from above, facing the way they walk. h: that heading */
  const perS = (sp, key, p, h, w, i, o) => sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(-h)})"><ellipse rx="${f1(w * .3)}" ry="${f1(w * .52)}" fill="${PPC[i % 3]}" stroke="#334155" stroke-width="1.6"/><circle r="${f1(w * .26)}" fill="#fff" stroke="#334155" stroke-width="1.6"/><path d="M${f1(w * .17)} ${f1(-w * .1)}L${f1(w * .36)} 0L${f1(w * .17)} ${f1(w * .1)}Z" fill="#334155"/></g>`, { z:5, o:o == null ? 1 : o }));
  /* the gate itself, L long, at heading h */
  function gateS(sp, key, F, L, h, o){ o = o || {}; const p = F.P(o.c || [0, 0]), l = L * F.s, w = Math.max(5, G.u * .42), n = Math.max(2, Math.round(L)); let s = `<rect x="0" y="${f1(-w / 2)}" width="${f1(l)}" height="${f1(w)}" rx="2" fill="#fde7c7" stroke="${WOOD}" stroke-width="1.8"/>`; for(let i = 1; i < n; i++) s += `<path d="M${f1(l * i / n)} ${f1(-w / 2)}V${f1(w / 2)}" stroke="${WOOD}" stroke-width="1.5"/>`; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(-h)})">${s}</g><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(w * .95)}" fill="#78350f" stroke="#fff" stroke-width="1.6"/>`, { z:o.z == null ? 4 : o.z, o:o.o == null ? 1 : o.o })); }
  /* how far each person walked, one under another. R = [{ i, n name, l length, t 0–1 it has arrived, w words, q marks every so long, e the arc it came from }] */
  function rowL(sp, b, W, R, o){
    o = o || {}; const u = G.u, g = u * (o.g || 2), y0 = W.y - (R.length - 1) * g; R.forEach((z, j) => { const y = y0 + j * g, w = Math.max(8, u * .55); if(z.nm !== false){ perS(sp, "rp" + j, [W.X(0) - u * 1.2, y], 90, u * 1.05, z.i, z.no); W_(sp, "rn" + j, W.X(0) - u * 2.1, y + u * .35, z.n, { a:"end", fs:u * .98, o:z.no }); } if(z.t > 0 && z.t < 1 && z.e) sp.push(plS("rf" + j, flyD(z.F || W.F, z.e, W.X(0), y, ease(z.t), z.lift), ARC, { sw:SW() * 1.1, z:4 })); if(z.t >= 1){ sp.push(rawS("rl" + j, `<rect x="${f1(W.X(0))}" y="${f1(y - w / 2)}" width="${f1(z.l * W.s)}" height="${f1(w)}" fill="${ARC}"/>`, { z:2 })); if(z.q && z.qo > 0){ let h = ""; for(let v = z.q; v < z.l - 1e-6; v += z.q) h += `M${f1(W.X(v))} ${f1(y - w / 2)}v${f1(w)}`; if(h) sp.push(rawS("rq" + j, `<path d="${h}" stroke="#fff" stroke-width="2.6"/>`, { z:3, o:z.qo })); } }
      const wd = z.w; if(wd){ const x = W.X(z.t >= 1 ? z.l : 0) + u * .6; Wf(sp, "rw" + j, b, x, y + u * .37, wd, { a:"start", cls:z.ui ? "ui" : "mt", c:wd === "?" ? PINKT : ARCT, fs:u * 1.04, o:z.wo }); } });
  }
  const secB = (r, a, h0, m) => { const P = [[0, 0]].concat(arcP([0, 0], r, h0, h0 + a)), B = { x0:Math.min(...P.map(p => p[0])), x1:Math.max(...P.map(p => p[0])), y0:Math.min(...P.map(p => p[1])), y1:Math.max(...P.map(p => p[1])) }; return { x0:B.x0 - m, x1:B.x1 + m, y0:B.y0 - m, y1:B.y1 + m }; };
  function pGt(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { r, a, nm } = q, r3 = r[2], sw = G.card ? 0 : pg(k, "sw"), A = a * sw, L = r.map(v => v * a * DGR), B = secB(r3, a, 0, r3 * .12), W = G.card ? { F:frE(b, B, { l:u, r:u, t:u * .5, b:u * 2.2 }) } : frD(b, B, L[2], { lh:7.6, yb:1.5, pw:10.5, sw:3, dx:1.8 }), F = W.F, tw = at0(k, "tw"), th = at0(k, "th"), an = at0(k, "an"), pw = clamp(Math.min(...r.map((v, i) => v - (i ? r[i - 1] : 0))) * F.s * .8, u * .9, u * 2);
    if(!G.card && on_(k, "an")) wedD(sp, "sec", F, r3, 0, A, { f:SEC, o:an }); if(sw < 1 && !G.card || sw >= 1) gateS(sp, "g0", F, r3 * 1.03, 0, { o:.28, z:0 }); if(sw < 1) gateS(sp, "g1", F, r3 * 1.03, a, { o:.16, z:0 }); r.forEach((v, i) => { arcS(sp, "pa" + i, F, [0, 0], v, 0, A, { c:ARC, sw:elw(), z:2 }); });
    gateS(sp, "gate", F, r3 * 1.03, A); r.forEach((v, i) => perS(sp, "p" + i, polar(F, A, v), A + 90, pw, i));
    if(on_(k, "an")) angS(sp, F, r3, 0, A, an > .5 ? dgS(a) : "?", { opp:true });
    if(G.card || k === 0 || !on_(k, "an")) { const gp = Math.min(F.X(r[1]) - F.X(r[0]), F.X(r[2]) - F.X(r[1])), two = Math.max(...nm.map(z => txW(z, u * .98))) > gp * .94; r.forEach((v, i) => { const p = polar(F, A, v); if(G.card || sw <= 0) W_(sp, "pn" + i, p[0], p[1] + pw * .62 + u * (two && i === 1 ? 2.1 : 1.02), nm[i]); }); }
    if(G.card) return; const x = R.x; rowL(sp, b, W, r.map((v, i) => { const t = i < 2 ? tw : th, r_ = v / r[0]; return { i, n:nm[i], l:L[i], t:seg(t, 0, .7), e:AC([0, 0], v, 0, a), q:L[0], qo:seg(t, .7, 1), w:i === 0 ? null : t >= 1 ? `× ${vs(r6(r_))}` : on_(k, i < 2 ? "tw" : "th") ? "?" : null, no:on_(k, i < 2 ? "tw" : "th") ? 1 : 0 }; }).filter((z, i) => on_(k, "tw")));
  }
  /* a gate, a boom gate, a door or a crane. The end is r from the middle; the whole circle is there to compare with */
  function pGw(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { r, a, c } = q, uu = q.u, C = 2 * PI * r, al = at0(k, "al"), va = at0(k, "va"), ap = at0(k, "ap"), md = at0(k, "md"), fr = at0(k, "fr"), mq = on_(k, "md");
    const bg = F => { const p = F.P([0, 0]), R_ = r * F.s; if(c === "bm") sp.push(rawS("grd", `<path d="M${f1(F.X(-r * 1.04))} ${f1(p[1] + R_ * .2)}H${f1(F.X(r * 1.04))}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/><rect x="${f1(p[0] - u * .5)}" y="${f1(p[1])}" width="${f1(u)}" height="${f1(R_ * .2)}" fill="#475569"/>`, { z:0 })); if(c === "dr") sp.push(rawS("wal", `<path d="M${f1(F.X(-r * 1.04))} ${f1(p[1])}H${f1(p[0] - u * .3)}" stroke="#94a3b8" stroke-width="${f1(u * .7)}"/><path d="M${f1(F.X(r * 1.03))} ${f1(p[1])}h${f1(R_ * .12)}" stroke="#94a3b8" stroke-width="${f1(u * .7)}"/>`, { z:0 })); };
    const fg = F => { if(c === "gt" || c === "dr"){ gateS(sp, "g0", F, r, 0, { o:.3, z:0 }); gateS(sp, "gate", F, r, a); } else if(c === "bm"){ const p = F.P([0, 0]), l = r * F.s, w = Math.max(6, u * .5); [[0, .28, "z0", 0], [a, 1, "bm", 4]].forEach(([h, o, key, z]) => { let s = ""; for(let i = 0; i < 8; i++) s += `<rect x="${f1(l * i / 8)}" y="${f1(-w / 2)}" width="${f1(l / 8 + .4)}" height="${f1(w)}" fill="${i % 2 ? "#fff" : "#ef4444"}"/>`; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(-h)})">${s}<rect y="${f1(-w / 2)}" width="${f1(l)}" height="${f1(w)}" fill="none" stroke="#991b1b" stroke-width="1.5"/></g>`, { o, z })); }); } else { const p = F.P([0, 0]), l = r * F.s, w = Math.max(7, u * .6); [[0, .28, "z0", 0], [a, 1, "crn", 4]].forEach(([h, o, key, z]) => { let s = `<rect y="${f1(-w / 2)}" x="${f1(-l * .16)}" width="${f1(l * 1.16)}" height="${f1(w)}" fill="#fef08a" stroke="#a16207" stroke-width="1.7"/>`; for(let i = -1; i < 9; i++) s += `<path d="M${f1(l * i / 9)} ${f1(-w / 2)}L${f1(l * (i + 1) / 9)} ${f1(w / 2)}" stroke="#a16207" stroke-width="1.3"/>`; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(-h)})">${s}<rect x="${f1(-l * .24)}" y="${f1(-w)}" width="${f1(l * .13)}" height="${f1(2 * w)}" fill="#475569"/></g><rect x="${f1(p[0] - w)}" y="${f1(p[1] - w)}" width="${f1(2 * w)}" height="${f1(2 * w)}" rx="3" fill="#64748b" stroke="#fff" stroke-width="1.5"/>`, { o, z })); }); } if(mq){ arcS(sp, "ha", F, [0, 0], r / 2, 0, a, { c:TEALC, sw:SW(), z:5 }); sp.push(dotS("hp", polar(F, a, r / 2), TEALC, u * .36, { z:6 })); } sp.push(dotS("ep", polar(F, a, r), PINK, u * .36, { z:6 })); };
    const W = dial(sp, b, { r, a, rim:G.card ? false : true, rdash:al > 0 ? null : "5 6", rc:ARC2, rads:false, rd:Us(r, uu), ang:dgS(a), angF:mq ? r * .5 : 0, B:G.card ? secB(r, a, 0, r * .12) : null, bg, fg, sp:G.card ? 0 : isInt(360 / a) ? fr : 0, un:al, ar:va, sho:1, lh:mq ? 7.8 : 6.2, yb:mq ? 4.3 : 2.7, M:[[0, "0°", "0"], [a, dgS(a), va > .9 ? `${pS(R.k, uu)}${ap > .5 ? ` ${Ua(R.k * PI, uu)}` : ""}` : on_(k, "va") ? "?" : null, ARCT, on_(k, "va") ? 1 : 0], [360, "360°", pS(2 * r, uu)]] });
    if(mq && md > 0){ const y = W.y + u * 3.1, l = r / 2 * a * DGR, t = seg(md, 0, .8); if(t < 1) sp.push(plS("hf", flyD(W.F, AC([0, 0], r / 2, 0, a), W.X(0), y, ease(t)), TEALC, { sw:SW() * 1.1, z:4 })); else { sp.push(lnS("hl", [W.X(0), y], [W.X(l), y], TEALC, { sw:Math.max(8, u * .55), z:2 })); W_(sp, "ht", W.X(l) + u * .6, y + u * .37, pS(R.k / 2, uu), { a:"start", cls:"mt", c:TEALT, fs:u * 1.05 }); } }
  }
  /* two people on one gate: one distance is known */
  function pGc(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { r, s } = q, R2 = R.R, a = R.a, kk = at0(k, "k"), bt = at0(k, "b"), dt = at0(k, "dt"), z = ease(dt), A = a * (1 + z), mx = Math.min(2 * a, 340), B = secB(R2, on_(k, "dt") ? mx : a, 0, R2 * .14), B0 = secB(R2, a, 0, R2 * .14), L = G.card ? 0 : 2 * R.T, W0 = c => frD(b, c ? secB(R2, mx, 0, R2 * .14) : B0, c ? 2 * R.T : R.T, { lh:7, yb:1.6, pw:13, sw:3, dx:.8 }), t0 = pg(k, "dt", 0, .5); let W;
    if(G.card) W = { F:frE(b, B0, { l:u, r:u * 3, t:u * .6, b:u * 2.6 }) }; else if(!on_(k, "dt")) W = W0(0); else { const p = W0(0), c = W0(1), t = isS(k, "dt") ? ease(t0) : 1, F = mixE(p.F, c.F, t), x0 = lerp(p.x0, c.x0, t); W = { F, s:F.s, x0, y:lerp(p.y, c.y, t), X:v => x0 + v * F.s }; }
    const F = W.F, pw = clamp(Math.min(r, R2 - r) * F.s * .8, u * .9, u * 1.8); wedD(sp, "sec", F, R2, 0, A, { f:SEC }); gateS(sp, "g0", F, R2 * 1.04, 0, { o:.3, z:0 }); [r, R2].forEach((v, i) => arcS(sp, "pa" + i, F, [0, 0], v, 0, A, { c:ARC, sw:elw(), z:2 })); gateS(sp, "gate", F, R2 * 1.04, A); [r, R2].forEach((v, i) => perS(sp, "p" + i, polar(F, A, v), A + 90, pw, i));
    /* how far out each of them is, below the closed gate */
    const y1 = F.Y(0) + u * 1.15, dim = (key, v, y, t) => { sp.push(rawS(key, `<path d="M${f1(F.X(0))} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(F.X(0))} ${f1(y)}H${f1(F.X(v))}M${f1(F.X(v))} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${RADC}" stroke-width="2.4" fill="none"/>`, { z:2 })); W_(sp, key + "t", F.X(v) + u * .5, y + u * .36, t, { a:"start", cls:"mt", c:RADT, fs:u }); }; dim("d1", r, y1, Us(r, "m")); dim("d2", R2, y1 + u * 1.25, Us(R2, "m")); if(G.card) return;
    if(kk > 0 && k >= IDX.k){ let h = ""; for(let i = 1; i < q.k + 1e-6; i++) h += `M${f1(F.X(r * i))} ${f1(y1 + u * .85)}v${f1(u * .8)}`; sp.push(rawS("kt", `<path d="${h}" stroke="${PINK}" stroke-width="3"/>`, { z:3, o:kk })); }
    rowL(sp, b, W, [{ i:0, n:q.nm[0], l:s * (1 + z), t:1, w:Us(z > .9 ? 2 * s : s, "m") }, { i:1, n:q.nm[1], l:R.T * (1 + z), t:seg(bt, 0, .7), e:AC([0, 0], R2, 0, a), q:s * (1 + z), qo:seg(bt, .7, 1), w:bt >= 1 ? Us(z > .9 ? 2 * R.T : R.T, "m") : on_(k, "b") ? "?" : null, no:on_(k, "b") ? 1 : 0 }], { g:2.2 });
  }
  /* two gates of different lengths, and the same walk */
  function pGs(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { r, a } = q, R2 = R.R, fr = at0(k, "fr"), wh = at0(k, "wh"), an = at0(k, "an"), sy = at0(k, "sy"), l = r * a * DGR, g = r * .5, w = 2 * r + 2 * R2 + g, B = { x0:-r * 1.05, x1:2 * R2 + r + g, y0:-R2 * 1.04, y1:R2 * 1.04 }, W = G.card ? { F:frE(b, { x0:Math.min(0, r * Math.cos(a * DGR)), x1:r + g * 1.6 + R2 * 1.05, y0:-r * .1, y1:r * (a >= 90 ? 1 : Math.sin(a * DGR)) * 1.15 }, { l:u, r:u, t:u, b:u * 1.6 }) } : frD(b, B, l, { lh:5.2, yb:1.6, pw:12, sw:2, tp:.6, dx:1.4 }), F = W.F, cA = [0, 0], cB = [G.card ? r + g * 1.4 : r + g + R2, 0], Fb = frM(F.s, F.X(cB[0]), F.Y(0)), hB = G.card ? 0 : R.b;
    const one = (key, F1, rr, ang, i, A, rl, sh) => { if(!G.card) diskS(sp, "rm" + key, F1, [0, 0], rr, { c:ARC2, sw:2.4, dash:"5 6", z:0 }); if(ang > 0){ wedD(sp, "sc" + key, F1, rr, 0, ang, { f:SEC, o:sh }); arcS(sp, "ar" + key, F1, [0, 0], rr, 0, ang, { c:ARC, sw:SW(), z:3, o:sh }); } gateS(sp, "go" + key, F1, rr, 0, { o:ang > 0 && sh > 0 ? .3 : 1, z:0 }); if(ang > 0) gateS(sp, "gt" + key, F1, rr, ang, { o:sh }); perS(sp, "pp" + key, polar(F1, ang * (sh > .5 ? 1 : 0), rr), ang * (sh > .5 ? 1 : 0) + 90, clamp(rr * F.s * .3, u * .9, u * 1.7), i); if(A) angS(sp, F1, rr, 0, ang, A, { k:key, o:sh }); Wf(sp, "rl" + key, b, F1.X(rr / 2), F1.Y(0) + u * 1.25, rl, { cls:"mt", c:RADT, fs:u * Math.min(1.02, Math.max(.82, rr * F.s / u / 2.6)) }); W_(sp, "nm" + key, F1.X(rr / 2) , F1.Y(0) + u * 2.3, q.nm[i], { fs:u * .96, o:G.card ? 0 : 1 }); };
    one("a", F, r, a, 0, dgS(a), Us(r, "m"), 1); one("b", Fb, R2, hB, 1, on_(k, "an") ? an > .5 ? dgS(R.b) : "?" : null, Us(R2, "m"), on_(k, "wh") ? wh : 0); if(G.card) return;
    rowL(sp, b, W, [{ i:0, n:q.nm[0], l, t:seg(fr, 0, .8), e:AC([0, 0], r, 0, a), w:fr >= 1 ? pS(R.k, "m") : on_(k, "fr") ? "?" : null, no:on_(k, "fr") ? 1 : 0 }, { i:1, n:q.nm[1], l, t:seg(wh, .2, 1), F:Fb, e:AC([0, 0], R2, 0, R.b), w:on_(k, "wh") ? pS(R.k, "m") : null, no:on_(k, "wh") ? 1 : 0 }]);
  }

  /* ---------------- tab 2: what fraction? ---------------- */
  /* something round, seen from above */
  function obS(sp, F, r, k){ const p = F.P([0, 0]), R = r * F.s, C_ = (v, f, s, w) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(R * v)}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w || 1.6}"` : ""}/>`; const s = k === "hp" ? C_(.93, "none", "#f0abfc", R * .1) : k === "ck" ? C_(.985, "#fbcfe8", "#be185d", 2) + Array.from({ length:12 }, (_, i) => `<circle cx="${f1(p[0] + R * .86 * Math.cos((i + .5) * PI / 6))}" cy="${f1(p[1] + R * .86 * Math.sin((i + .5) * PI / 6))}" r="${f1(R * .055)}" fill="#fff" stroke="#f472b6"/>`).join("") : k === "pl" ? C_(.985, "#f8fafc", "#94a3b8", 2) + C_(.68, "#fff", "#cbd5e1", 2) : k === "cu" ? C_(.985, "#ccfbf1", "#0f766e", 2) + C_(.86, "#eac9a4") : k === "pd" ? C_(.985, "#bae6fd", "#0369a1", 2) + C_(.6, "none", "#7dd3fc", 2) : C_(.985, "#fff"); sp.push(rawS("ob", s, { z:0 })); }
  function pWf(sp, k, b){
    const q = S.q, R = S.R, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const { C, a, u, m } = q, fr = at0(k, "fr"), ln = at0(k, "ln"), mo = at0(k, "mo"), mq = on_(k, "mo"), A = a + (R.b - a) * mo;
    dial(sp, b, { r:C / 2 / PI, a:A, bg:F => obS(sp, F, C / 2 / PI, q.k), sf:"rgba(196,181,253,.62)", ang:dgS(mo > .5 ? R.b : a), rim:!G.card, rc:ARC2, sp:mo > 0 && m > 1 || m < 1 && mq ? 0 : fr, un:G.card ? 0 : on_(k, "ln") ? seg(ln, 0, .5) : 0, ar:mo > 0 ? 1 : seg(ln, .5, 1), n:R.p, M:[[0, "0°", "0"], [A, dgS(mo > .5 || mo === 0 ? A : a), mo > 0 ? mo >= 1 ? Us(R.t, u) : "" : ln >= 1 ? mq ? "?" : Us(R.s, u) : on_(k, "ln") ? "?" : null, ARCT, mq && mo > 0 && mo < 1 ? 0 : 1], [360, "360°", Us(C, u)]] });
  }
  /* the picture that goes with an arc: a wiper, a slice of pizza, a swing, a fan, a bend in a road, a crust */
  const CTX = { wp:{ h:a => 90 + a / 2, d:-1 }, pz:{ h:a => 90 + a / 2, d:-1 }, cs:{ h:a => 90 + a / 2, d:-1 }, fn:{ h:a => 90 + a / 2, d:-1 }, bn:{ h:a => 90 + a / 2, d:-1 }, sw:{ h:a => 270 - a / 2, d:1 }, dl:{ h:() => 0, d:1 } };
  function ctxS(sp, F, r, a, c, o){
    o = o || {}; const u = G.u, p = F.P([0, 0]), R = r * F.s, Z = CTX[c], h0 = Z.h(a), h1 = h0 + Z.d * a, op = o.o == null ? 1 : o.o, E = h => polar(F, h, r), pth = (P, f, s, w) => `<path d="${P.map((v, i) => `${i ? "L" : "M"}${f1(v[0])} ${f1(v[1])}`).join("")}${f ? "Z" : ""}" fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"` : ""}/>`, sec = (r0, r1, f) => { const A = arcP([0, 0], r1, h0, h1).map(F.P), B = r0 > 0 ? arcP([0, 0], r0, h1, h0).map(F.P) : [p]; return pth(A.concat(B), f); };
    if(c === "wp"){ const top = E(90)[1] - u * .5, x0 = E(h0)[0] - u * .8, x1 = E(h1)[0] + u * .8; sp.push(rawS("ctx", `<path d="M${f1(x0 - u * .4)} ${f1(p[1] + u * .1)}L${f1(x0 + u * .5)} ${f1(top)}H${f1(x1 - u * .5)}L${f1(x1 + u * .4)} ${f1(p[1] + u * .1)}Z" fill="#e0f2fe" stroke="#475569" stroke-width="2.4" stroke-linejoin="round"/>`, { z:-1, o:op })); const e = E(h1), i = polar(F, h1, r * .3); sp.push(rawS("ctf", `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(e[0])} ${f1(e[1])}" stroke="#334155" stroke-width="${f1(Math.max(3, u * .26))}"/><path d="M${f1(i[0])} ${f1(i[1])}L${f1(e[0])} ${f1(e[1])}" stroke="#0f172a" stroke-width="${f1(Math.max(6, u * .5))}" stroke-linecap="round"/>`, { z:3, o:op })); }
    else if(c === "pz" || c === "cs"){ const n = Math.max(2, Math.round(a / 14)); let s = c === "pz" ? sec(0, r * .98, "#fde68a") + sec(r * .88, r * 1, "#d97706") : sec(r * .88, r * 1, "#d97706"); if(c === "pz") for(let i = 0; i < n; i++){ const v = polar(F, h0 + Z.d * a * (i + .5) / n, r * (i % 2 ? .5 : .74)); s += `<circle cx="${f1(v[0])}" cy="${f1(v[1])}" r="${f1(R * .065)}" fill="#dc2626" stroke="#991b1b"/>`; } sp.push(rawS("ctx", s, { z:0, o:op })); }
    else if(c === "fn"){ const n = Math.round(a / 15); let s = ""; for(let i = 0; i < n; i++){ const A = polar(F, h0 + Z.d * a * i / n, r), M = polar(F, h0 + Z.d * a * (i + 1) / n, r); s += pth([p, A, M], i % 2 ? "#fecdd3" : "#fda4af"); } sp.push(rawS("ctx", s, { z:0, o:op })); }
    else if(c === "bn"){ const w = R * .13, t = (h, s) => { const v = E(h), dx = -Math.sin(h * DGR) * s, dy = -Math.cos(h * DGR) * s, L = R * .5; return [v[0] + dx * L, v[1] + dy * L]; }, P = [t(h0, 1)].concat(arcP([0, 0], r, h0, h1).map(F.P), [t(h1, -1)]); sp.push(rawS("ctx", pth(P, null, "#94a3b8", w) + `<path d="${P.map((v, i) => `${i ? "L" : "M"}${f1(v[0])} ${f1(v[1])}`).join("")}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 6"/>`, { z:0, o:op })); }
    else if(c === "sw"){ const L = polar(F, 270, r); sp.push(rawS("ctx", `<path d="M${f1(p[0] - R * .42)} ${f1(p[1])}H${f1(p[0] + R * .42)}" stroke="#78350f" stroke-width="${f1(Math.max(5, u * .45))}" stroke-linecap="round"/>`, { z:1, o:op })); const seat = (h, key, q) => { const e = E(h), t = -(h - 270), z = Math.max(u * .7, Math.min(R * .13, u * 1.5)); sp.push(rawS(key, `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(t)})"><path d="M${f1(-z)} 0H${f1(z)}" stroke="#7c2d12" stroke-width="${f1(z * .3)}" stroke-linecap="round"/><path d="M${f1(-z * .1)} ${f1(-z * .3)}L${f1(-z * .1)} ${f1(-z * 1.2)}M${f1(-z * .1)} ${f1(-z * .3)}L${f1(z * .8)} ${f1(-z * .2)}L${f1(z * 1.1)} ${f1(z * .5)}" stroke="#0f766e" stroke-width="${f1(z * .42)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${f1(-z * .1)}" cy="${f1(-z * 1.75)}" r="${f1(z * .4)}" fill="#fff" stroke="#334155" stroke-width="1.6"/></g>`, { z:5, o:op * q })); }; seat(h0, "st0", .3); seat(h1, "st1", 1); }
  }
  /* the room that an arc and its picture need */
  function ctxB(r, a, c){ if(c === "dl") return { x0:-r * 1.04, x1:r * 1.04, y0:-r * 1.04, y1:r * 1.04 }; const B = secB(r, a, Math.min(CTX[c].h(a), CTX[c].h(a) + CTX[c].d * a), r * .1); if(c === "bn"){ B.x0 -= r * .4; B.x1 += r * .4; B.y0 -= r * .1; } return B; }
  function pWb(sp, k, b){
    const q = S.q, R = S.R, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const { r, a, u, c } = q, al = at0(k, "al"), va = at0(k, "va"), ap = at0(k, "ap"), Z = CTX[c];
    dial(sp, b, { r, a, h0:Z.h(a), d:Z.d, B:G.card ? ctxB(r, a, c) : null, cl:3, cb:1.6, bg:F => ctxS(sp, F, r, a, c), sf:c === "wp" ? "#f0f9ff" : "rgba(255,255,255,0)", rads:c !== "sw" || true, rim:!G.card, rc:ARC2, rdash:al > 0 ? null : "5 6", rd:Us(r, u), ang:dgS(a), un:al, ar:va, M:[[0, "0°", "0"], [a, dgS(a), va > .9 ? `${pS(R.k, u)}${ap > .5 ? ` ${Ua(R.k * PI, u)}` : ""}` : on_(k, "va") ? "?" : null, ARCT, on_(k, "va") ? 1 : 0], [360, "360°", pS(2 * r, u)]] });
  }
  /* a clock. m how much bigger the face is than the hand */
  function clkS(sp, F, r, A, o){ o = o || {}; const u = G.u, p = F.P([0, 0]), M = r * 1.24 * F.s; let h = `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(M - 1)}" fill="#fffdf5" stroke="#475569" stroke-width="${f1(Math.max(3, u * .28))}"/>`; for(let i = 0; i < 60; i++){ const g = i * 6 * DGR, r1 = M * .955, r0 = M * (i % 5 ? .925 : .885); if(i % 5 && M < u * 5.5) continue; h += `<path d="M${f1(p[0] + Math.sin(g) * r0)} ${f1(p[1] - Math.cos(g) * r0)}L${f1(p[0] + Math.sin(g) * r1)} ${f1(p[1] - Math.cos(g) * r1)}" stroke="#475569" stroke-width="${i % 5 ? 1.3 : 3}"/>`; } sp.push(rawS("clk", h, { z:-1 })); const e = polar(F, 90 - A, r), hh = polar(F, 90 - 300 - A / 12, r * .5); sp.push(rawS("hnd", `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(hh[0])} ${f1(hh[1])}" stroke="#94a3b8" stroke-width="${f1(Math.max(4, u * .4))}" stroke-linecap="round"/>`, { z:1, o:o.ho == null ? 1 : o.ho })); sp.push(rawS("mnh", `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(e[0])} ${f1(e[1])}" stroke="#1e293b" stroke-width="${f1(Math.max(4, u * .36))}" stroke-linecap="round"/>`, { z:4 })); }
  const bugS = (sp, key, p, z, o) => sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${f1(z)})"><circle r="1" fill="#dc2626" stroke="#1e293b" stroke-width=".14"/><path d="M0-1V1" stroke="#1e293b" stroke-width=".14"/><circle cy="-.95" r=".42" fill="#1e293b"/><circle cx="-.45" cy="-.1" r=".2" fill="#1e293b"/><circle cx=".45" cy="-.1" r=".2" fill="#1e293b"/><circle cx="-.4" cy=".5" r=".17" fill="#1e293b"/><circle cx=".4" cy=".5" r=".17" fill="#1e293b"/></g>`, { z:6, o:o == null ? 1 : o }));
  function pWc(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const { h, m } = q, fr = at0(k, "fr"), an = at0(k, "an"), va = at0(k, "va"), ap = at0(k, "ap"), hf_ = at0(k, "hf"), hq = on_(k, "hf"), A = G.card ? R.a : R.a * (on_(k, "fr") ? isS(k, "fr") ? fr : 1 : 0), vq = on_(k, "va");
    const W = dial(sp, b, { r:h, a:A, h0:90, d:-1, mg:1.26, sw:7, B:null, bg:F => clkS(sp, F, h, A), sf:SEC, rads:false, rim:false, rd:Us(h), angR:1.3, angF:hq ? h * .5 : 0, ang:G.card || !on_(k, "an") ? null : an > .5 ? dgS(R.a) : "?", un:vq ? seg(va, 0, .5) : 0, ar:seg(va, .5, 1), lh:hq ? 7.8 : 6.2, yb:hq ? 4.3 : 2.7, M:[[0, "0 min", "0"], [R.a, `${vs(m)} min`, va > .9 ? `${pS(R.k)}${ap > .5 ? ` ${Ua(R.k * PI)}` : ""}` : vq ? "?" : null, ARCT], [360, "60 min", pS(2 * h)]], fg:F => { sp.push(lnS("st0", F.P([0, 0]), polar(F, 90, h), COL.soft, { sw:2, dash:"5 5", z:2 })); if(hq){ arcS(sp, "ha", F, [0, 0], h / 2, 90, 90 - R.a, { c:TEALC, sw:SW(), z:5, o:1 }); bugS(sp, "bug", polar(F, 90 - R.a, h / 2), Math.max(u * .55, h * F.s * .055)); } } });
    if(hf_ > 0){ const y = W.y + u * 3.1, l = h / 2 * R.a * DGR, t = seg(hf_, 0, .8); if(t < 1) sp.push(plS("hfl", flyD(W.F, AC([0, 0], h / 2, 90, 90 - R.a), W.X(0), y, ease(t)), TEALC, { sw:SW() * 1.1, z:4 })); else { sp.push(lnS("hl", [W.X(0), y], [W.X(l), y], TEALC, { sw:Math.max(8, u * .55), z:2 })); W_(sp, "ht", W.X(l) + u * .6, y + u * .37, pS(r6(R.k / 2)), { a:"start", cls:"mt", c:TEALT, fs:u * 1.05 }); } }
  }
  /* one short arc is known: what about the rest? */
  function pWr(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const { a, s } = q, uu = q.u, r = R.C / 2 / PI, rs = at0(k, "rs"), tm = at0(k, "tm"), va = at0(k, "va"), h0 = 90 + a / 2, rq = on_(k, "rs"), rc = "#0ea5e9", rt = "#0369a1";
    const W = dial(sp, b, { r, a, h0, d:-1, rim:false, ang:dgS(a), un:null, line:!G.card, la:a, M:[[0, "0°"], [a, dgS(a)], [360, "360°"]], fg:F => { arcS(sp, "rst", F, [0, 0], r, h0, h0 + 360 - a, { c:rc, sw:SW(), z:2 }); const p = polar(F, 90, r); W_(sp, "stx", p[0], p[1] - u * (agOut(F, r, a, dgS(a)) ? 2.1 : .75), Us(s, uu), { cls:"mt", c:ARCT, fs:u * 1.05 }); const p2 = polar(F, 270, r); if(G.card) W_(sp, "rtx", p2[0], p2[1] - u * .8, "?", { cls:"mt", c:PINKT, fs:u * 1.2 }); if(rq) { const fs = u * 1.05, m = polar(F, 270, r * .42); W_(sp, "rag", m[0], m[1] + fs * .36, rs > .5 ? dgS(R.b) : "?", { cls:"mt", fs, c:rs > .5 ? rt : PINKT }); } }, tp:a <= 45 ? 3.2 : 1.9, mg:1.02, cl:a <= 45 ? 3.2 : 2.2 }); if(G.card) return;
    const y = W.y, w = Math.max(9, u * .62), X = d => W.X(R.C * d / 360); sp.push(rawS("elr", `<rect x="${f1(X(a))}" y="${f1(y - w / 2)}" width="${f1(X(360) - X(a))}" height="${f1(w)}" fill="${rc}"/>`, { z:2 })); if(tm > 0){ let h = ""; for(let i = 2; i < 360 / a - 1e-6; i++) if(i - 1 <= tm * (360 / a)) h += `M${f1(X(a * i))} ${f1(y - w * .9)}v${f1(w * 1.8)}`; if(h) sp.push(rawS("elk", `<path d="${h}" stroke="#fff" stroke-width="3"/>`, { z:3 })); }
    sprS(sp, "elv", b, y + w / 2 + u * 1.5, [[(X(0) + X(a)) / 2, Us(s, uu), ARCT, 1], [(X(a) + X(360)) / 2, va > .5 ? Us(R.v, uu) : "?", rt, on_(k, "rs") ? 1 : 1]], u * 1.08);
  }

  /* ---------------- tab 3: any angle ---------------- */
  function pOn(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { a, C } = q, r1 = 360 / 2 / PI, r2 = C / 2 / PI, M = Math.max(r1, r2), m = M * 1.04, d1 = at0(k, "d1"), a1 = at0(k, "a1"), c1 = at0(k, "c1"), cq = on_(k, "c1");
    if(G.card){ dial(sp, b, { r:r1, a:0, bg:F => {} }); const F = frE(b, { x0:-r1, x1:r1, y0:-r1, y1:r1 }, { l:u * 2.2, r:u * 2.2, t:u * .7, b:u * .7 }); W_(sp, "ct", F.X(0), F.Y(0) - u * .6, "360 cm round", { c:ARCT, fs:u * 1.05 }); return; }
    const z = cq ? isS(k, "c1") ? ease(pg(k, "c1", 0, .6)) : 1 : 0, f1_ = c => frD(b, { x0:-c * 1.04, x1:c * 1.04, y0:-c * 1.04, y1:c * 1.04 }, 2 * PI * c, { lh:c === r1 && !z ? 10.4 : 10.4, yb:7.5, sw:7 }), A_ = f1_(r1), B_ = f1_(M), F = mixE(A_.F, B_.F, z), x0 = lerp(A_.x0, B_.x0, z), W = { F, s:F.s, x0, y:A_.y, X:v => x0 + v * F.s }, A = a1 > 0 ? a * a1 : d1 > 0 ? 1 : 0;
    diskS(sp, "rim", F, [0, 0], r1, { c:ARCM, sw:elw(), z:1 }); if(A > 0){ if(A > 1) wedD(sp, "sec", F, cq ? Math.max(r1, r2 * z) : r1, 0, A, { f:SEC }); sp.push(lnS("rd0", F.P([0, 0]), polar(F, 0, cq && r2 > r1 ? lerp(r1, r2, z) : r1), RADC, { sw:elw(), z:2 })); if(A > 1) sp.push(lnS("rd1", F.P([0, 0]), polar(F, A, cq && r2 > r1 ? lerp(r1, r2, z) : r1), RADC, { sw:elw(), z:2 })); arcS(sp, "arc", F, [0, 0], r1, 0, A, { c:ARC, sw:SW(), z:3 }); if(A > 1) angS(sp, F, cq ? Math.max(r1, r2 * z) : r1, 0, A, a1 > .9 ? dgS(a) : null, { from:cq ? Math.min(r1, lerp(r1, r2, z)) * (r2 < r1 / 3 ? 1.4 : 1) : 0 }); else { const p = polar(F, .5, r1); W_(sp, "o1", p[0] + u * .8, p[1] + u * .36, "1°", { a:"start", cls:"mt", fs:u * 1.05 }); } }
    if(cq){ diskS(sp, "rm2", F, [0, 0], r2, { c:"#7dd3fc", sw:elw(), z:1, o:z }); arcS(sp, "ar2", F, [0, 0], r2, 0, a, { c:"#0284c7", sw:SW(), z:3, o:z }); } sp.push(dotS("o", F.P([0, 0]), COL.ink, u * .26, { z:4 }));
    edgL(sp, b, W, 360, { a:A, M:[[0, "0°", "0"], ...(A > 0 && A <= 1 ? [[1, "1°", d1 > .9 ? "1 cm" : null, ARCT]] : a1 > 0 || on_(k, "a1") ? [[a, dgS(a), a1 > .9 ? Us(a) : on_(k, "a1") ? "?" : null, ARCT, 1]] : []), [360, "360°", "360 cm"]] });
    if(cq){ const y2 = W.y + u * 4.4, w = Math.max(9, u * .62), X = v => W.X(v); sp.push(rawS("l2", `<rect x="${f1(X(0))}" y="${f1(y2 - w / 2)}" width="${f1(C * F.s)}" height="${f1(w)}" fill="#bae6fd"/><rect x="${f1(X(0))}" y="${f1(y2 - w / 2)}" width="${f1(R.s * F.s)}" height="${f1(w)}" fill="#0284c7"/>`, { z:1, o:z })); [[0], [R.s], [C]].forEach(([v], i) => sp.push(lnS("l2m" + i, [X(v), y2 - w / 2 - u * .42], [X(v), y2 + w / 2 + u * .42], i === 1 ? "#0369a1" : COL.line, { sw:2.8, z:3, o:z }))); sprS(sp, "l2t", b, y2 + w / 2 + u * 1.45, [[X(0), "0", null, z], [X(R.s), c1 > .8 ? Us(R.s) : "?", "#0369a1", z], [X(C), Us(C), null, z]], u * 1.05); }
  }
  function pAf(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { r, a, kind:K } = q, uu = q.u || "cm", ap = at0(k, "ap"), fm = K === "fm", eq = K === "eq", al = fm ? at0(k, "su") : eq ? seg(at0(k, "rb"), 0, .5) : at0(k, "al"), va = eq ? seg(at0(k, "rb"), .5, 1) : at0(k, "va"), vq = on_(k, eq ? "rb" : "va"), one = K === "af" && !on_(k, "fr") && !G.card, f4 = eq ? at0(k, "f4") : 0, ang = fm && !on_(k, "su") && !G.card ? "~θ~" : dgS(a), rw = fm && !on_(k, "su") && !G.card ? "~r~" : Us(r, uu), fr = K === "af" ? at0(k, "fr") : 1, d1 = at0(k, "d1");
    const W = dial(sp, b, { r, a:one ? d1 > 0 ? 1.4 : 0 : K === "af" && isS(k, "fr") ? Math.max(1.4, a * fr) : a, ang:one || K === "af" && isS(k, "fr") && fr < .9 ? null : ang, rc:ARC2, rd:one ? null : rw, un:al, ar:va, lao:va >= 1 ? 1 : 0, M:[[0, "0°", "0"], [a, dgS(a), va > .9 ? `${pS(R.k, uu)}${ap > .5 ? ` ${Ua(R.k * PI, uu)}` : ""}` : vq ? "?" : null, ARCT, vq ? 1 : 0], ...(f4 > 0 && 2 * a < 350 ? [[2 * a, `Eli: ${dgS(2 * a)}`, pS(2 * R.k), PINKT, f4]] : []), [360, "360°", pS(2 * r, uu)]] });
    if(one && d1 > .5){ const p = polar(W.F, .7, r); W_(sp, "o1", p[0] + u * .8, p[1] + u * .36, "1°", { a:"start", cls:"mt", fs:u * 1.1, o:seg(d1, .5, 1) }); let h = ""; for(let i = 0; i < 360; i += 10){ const e = polar(W.F, i, r), f = polar(W.F, i, r * .965); h += `M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}`; } sp.push(rawS("tk10", `<path d="${h}" stroke="${ARCM}" stroke-width="1.6"/>`, { z:1, o:d1 })); }
    if(f4 > 0) arcS(sp, "eli", W.F, [0, 0], r, a, 2 * a, { c:PINK, sw:SW(), z:3, o:f4, dash:"7 5" });
  }
  /* somebody's answer, laid along the same line as the circle */
  function pMs(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { r, a, who } = q, va = at0(k, "va"), vq = on_(k, "va"), C = 2 * PI * r;
    const W = dial(sp, b, { r, a, ang:dgS(a), rc:ARC2, rd:Us(r), un:null, ar:va, lh:8.4, yb:4.8, M:[[0, "0°", "0"], [a, dgS(a), va > .9 ? pS(R.k) : vq ? "?" : null, ARCT, vq ? 1 : 0], [360, "360°", pS(2 * r)]] }); if(G.card) return;
    const y = W.y + u * 3.3, L = R.w * PI, mx = Math.min(W.X(L), b.x + b.w - u * 1.2), off = W.X(L) > mx + 1; sp.push(rawS("wrg", `<path d="M${f1(W.X(0))} ${f1(y)}H${f1(mx)}" stroke="${PINK}" stroke-width="${f1(Math.max(6, u * .4))}"/>${off ? `<path d="M${f1(mx - u * .1)} ${f1(y - u * .62)}L${f1(mx + u * .95)} ${f1(y)}L${f1(mx - u * .1)} ${f1(y + u * .62)}Z" fill="${PINK}"/>` : ""}`, { z:2 })); Wf(sp, "wrt", b, off ? (W.X(0) + mx) / 2 : W.X(L / 2), y + u * 1.45, `${who}: ${pS(R.w)}`, { c:PINKT, fs:u * 1.02 });
  }

  /* ---------------- tab 4: back again ---------------- */
  function pBa(sp, k, b){
    const q = S.q, R = S.R, lv = liveAt(k); if(lv) return pLv4(sp, b, lv); const { C, a, b:b2 } = q, r = C / 2 / PI, fr = at0(k, "fr"), an = at0(k, "an"), s2 = at0(k, "s2"), sq = on_(k, "s2"), A = sq ? lerp(a, b2, s2) : a;
    dial(sp, b, { r, a:A, ang:sq ? dgS(s2 > .5 ? b2 : a) : an > .5 ? dgS(a) : "?", rc:ARC2, un:null, sp:sq ? 0 : isInt(360 / a) ? fr : 0, n:sq ? 0 : fr > .5 && isInt(360 / a) ? 360 / a : 0, M:[[0, "0°", "0"], [A, sq ? dgS(s2 > .5 ? b2 : a) : an > .5 ? dgS(a) : on_(k, "an") || k < IDX.an ? "?" : null, sq ? s2 >= 1 ? Us(R.t) : s2 > 0 ? "" : Us(R.s) : Us(R.s), ARCT, s2 > 0 && s2 < 1 ? 0 : 1], [360, "360°", Us(C)]], fg:F => { if(G.card){ const p = polar(F, a / 2, r); W_(sp, "stx", p[0] + G.u * .7, p[1], Us(R.s), { a:"start", cls:"mt", c:ARCT }); } }, cl:4 });
  }
  function pBg(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv4(sp, b, lv); const { r, a, u:uu, c } = q, al = at0(k, "al"), fr = at0(k, "fr"), an = at0(k, "an"), ro = at0(k, "ro"), rq = on_(k, "ro"), Z = CTX[c], rr = r * (1 + ro), A = a / (1 + ro), W0 = v => frD(b, { x0:-v * 1.04, x1:v * 1.04, y0:-v * 1.04, y1:v * 1.04 }, 2 * PI * v, { sw:9 }), W = G.card ? null : W0(rr), n = isInt(360 / a) ? 360 / a : 0;
    dial(sp, b, { W, r:rr, a:A, h0:Z.h(A), d:Z.d, B:G.card && c === "sw" ? { x0:-r * .9, x1:r * .9, y0:-r * 1.16, y1:r * .1 } : null, cl:4, cb:1.6, bg:F => { if(rq && ro > .02) arcS(sp, "old", F, [0, 0], r, 0, 360, { c:COL.faint, sw:2, dash:"4 6", z:0 }); if(c === "sw") ctxS(sp, F, rr, A, c); }, sf:c === "sw" ? "#f5f3ff" : SEC, rim:!G.card || c === "dl", rc:ARC2, rdash:al > 0 ? null : "5 6", rd:Us(ro > .5 ? 2 * r : r, uu), ang:rq ? ro > .5 ? dgS(a / 2) : dgS(a) : an > .5 ? dgS(a) : "?", un:rq ? 1 : al, ar:rq || al >= 1 ? 1 : al > .98 ? 1 : 0, lao:al >= 1 ? 1 : 0, sp:rq ? 0 : n ? fr : 0, n:rq ? 0 : fr > .5 ? n : 0,
      M:[[0, "0°", "0"], [A, rq ? ro >= 1 ? dgS(a / 2) : ro > 0 ? null : dgS(a) : an > .5 ? dgS(a) : "?", pS(R.k, uu), ARCT, al >= 1 ? 1 : 0], [360, "360°", pS(2 * r * (ro > .5 ? 2 : 1), uu)]], fg:F => { if(G.card || al < 1){ const m = Z.h(A) + Z.d * A / 2, p = polar(F, m, rr), t = pS(R.k, uu), w = txW(t, u * 1.02) / 2; W_(sp, "stx", p[0] + Math.cos(m * DGR) * (w + u * .6), p[1] - Math.sin(m * DGR) * u * 1.1 + u * .36, t, { cls:"mt", c:ARCT, fs:u * 1.02 }); } } });
  }
  function pBr(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv4(sp, b, lv); const { s, a, u:uu, c } = q, r = R.r, tm = at0(k, "tm"), al = at0(k, "al"), rd = at0(k, "rd"), Z = CTX[c], n = isInt(R.t) ? R.t : 0;
    dial(sp, b, { r, a, h0:Z.h(a), d:Z.d, B:G.card ? ctxB(r, a, c) : null, cl:3, cb:1.6, bg:F => ctxS(sp, F, r, a, c), sf:"rgba(237,233,254,.55)", rim:!G.card, ro:tm, rc:ARC2, rads:true, raO:.9, rd:on_(k, "rd") || G.card ? rd > .5 ? Ua(r, uu) : "?" : null, ang:dgS(a), un:al, ar:al, sp:n ? tm : 0, n:al > .9 ? n : 0, M:[[0, "0°", "0"], [a, dgS(a), Us(s, uu), ARCT], [360, "360°", al > .9 ? Us(R.C, uu) : "?"]], fg:F => { if(G.card || al < 1){ const p = polar(F, 90, r); W_(sp, "stx", p[0], p[1] - u * ((c === "bn" ? 1.1 + r * F.s * .065 / u : .75) + (agOut(F, r, a, dgS(a)) ? 1.35 : 0)), Us(s, uu), { cls:"mt", c:ARCT, fs:u * 1.05 }); } }, tp:a <= 45 ? 3.3 : 2 });
  }
  function pBq(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv4(sp, b, lv); const { r, s } = q, al = at0(k, "al"), fr = at0(k, "fr"), an = at0(k, "an"), ck = at0(k, "ck"), n = s / r;
    dial(sp, b, { r, a:R.a, rc:ARC2, rd:Us(r), ang:an > .5 ? `≈ ${vs(rd0(R.a))}°` : "?", un:al, ar:al, cl:4, M:[[0, "0°", "0"], [R.a, an > .5 ? `≈ ${vs(rd0(R.a))}°` : "?", Us(s), ARCT], [360, "360°", Ua(R.C)]], fg:F => { if(G.card || al < 1){ const m = Math.min(R.a / 2, 60), p = polar(F, m, r); W_(sp, "stx", p[0] + u * .8, p[1] - u * .1, Us(s), { a:"start", cls:"mt", c:ARCT, fs:u * 1.05 }); } if(ck > 0){ let h = ""; for(let i = 1; i <= Math.floor(n + 1e-9); i++){ const g = i / DGR, e = polar(F, g, r), o = F.P([0, 0]); h += `M${f1(o[0])} ${f1(o[1])}L${f1(e[0])} ${f1(e[1])}`; } sp.push(rawS("rds", `<path d="${h}" stroke="${RADC}" stroke-width="2" stroke-dasharray="5 5"/>`, { z:2, o:ck })); } } });
  }
  /* ---- how big is the Earth? ---- */
  const PLN = { "the Earth":["#bae6fd", "#0369a1", "Alexandria", "Syene"], "the Moon":["#e2e8f0", "#475569", "B", "A"], "Mars":["#fed7aa", "#9a3412", "B", "A"] };
  function pBe(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv4(sp, b, lv); const { p, a, s } = q, [fc, ec, nB, nA] = PLN[p], pl = at0(k, "pl"), tm = at0(k, "tm"), al = at0(k, "al"), rd = at0(k, "rd"), far = on_(k, "tm") ? isS(k, "tm") ? ease(pg(k, "tm", 0, .6)) : 1 : 0;
    if(far < 1){ const al_ = 30, o = 1 - far, h = b.h - u * (G.card ? 5.9 : 7), Rp = h / 1.02, cx = b.x + b.w / 2 + Rp * Math.sin(al_ * DGR) * .42, cy = b.y + u * (G.card ? 4.9 : 5.6) + Rp, P = (g, r) => [cx + Math.cos(g * DGR) * r, cy - Math.sin(g * DGR) * r], F = { s:1, P:z => [cx + z[0], cy - z[1]] }, A = P(90, Rp), B = P(90 + al_, Rp), st = Math.max(u * 1.9, Rp * .17), Bt = P(90 + al_, Rp + st), At = P(90, Rp + st), top = b.y + u * .4, O = [cx, cy];
      const L = Math.max(b.x + 2, cx - Rp * .98), M = Math.min(b.x + b.w - 2, cx + Rp * .62), g0 = Math.acos(clamp((L - cx) / Rp, -1, 1)) / DGR, g1 = Math.acos(clamp((M - cx) / Rp, -1, 1)) / DGR; sp.push(rawS("pl", polyD([O].concat(arcP([0, 0], Rp, g1, g0).map(F.P)), fc), { z:0, o:o * .8 })); sp.push(plS("ple", arcP([0, 0], Rp, g1, g0).map(F.P), ec, { sw:2.6, o, z:1 })); sp.push(plS("arc", arcP([0, 0], Rp, 90, 90 + al_).map(F.P), ARC, { sw:SW(), z:3, o }));
      const ray = (key, x, y0, y1, w) => sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(y1 - u * .3)}" stroke="#f59e0b" stroke-width="${w || 2.6}"/><path d="M${f1(x)} ${f1(y1)}l${f1(-u * .34)} ${f1(-u * .75)}h${f1(u * .68)}z" fill="#f59e0b"/>`, { z:2, o })); ray("ry1", cx, top + u * 1.1, At[1] - 2); ray("ry2", Bt[0], top + u * 1.1, Bt[1] - 2); const xm = (cx + Bt[0]) / 2, yM = cy - Math.sqrt(Math.max(0, Rp * Rp - (xm - cx) * (xm - cx))); ray("ry3", xm, top + u * 1.1, yM - u * .3, 1.8); W_(sp, "sun", (cx + Bt[0]) / 2, top + u * .55, "rays from the Sun", { c:CHT, fs:u * .95, o });
      sp.push(lnS("sA", A, At, "#78350f", { sw:Math.max(4, u * .3), z:3, o })); sp.push(lnS("sB", B, Bt, "#78350f", { sw:Math.max(4, u * .3), z:3, o })); sp.push(lnS("oA", O, A, RADC, { sw:2.4, dash:"6 5", z:2, o })); sp.push(lnS("oB", O, B, RADC, { sw:2.4, dash:"6 5", z:2, o })); sp.push(dotS("o", O, COL.ink, u * .26, { z:4, o }));
      /* the ray goes on past the top of the stick: that is where the angle is seen */
      const yb = Bt[1] + st * .98; sp.push(lnS("ry2b", Bt, [Bt[0], yb], "#f59e0b", { sw:2, dash:"4 4", z:2, o })); const am = st * .62, ap_ = []; for(let i = 0; i <= 12; i++){ const g = (270 + al_ * i / 12) * DGR; ap_.push([Bt[0] + Math.cos(g + 0) * am, Bt[1] - Math.sin(g) * am]); } sp.push(plS("agB", ap_, COL.line, { sw:2.2, z:4, o })); W_(sp, "agBt", Bt[0] - u * .5, Bt[1] + u * .5, dgS(a), { a:"end", cls:"mt", fs:u * 1.08, o });
      angS(sp, { s:1, P:z => [cx + z[0], cy - z[1]] }, Rp, 90, 90 + al_, pl > .5 ? dgS(a) : "?", { o }); const nb = P(90 + al_ + 4, Rp), na = P(90, Rp); if(nb[0] - u * 1.3 - txW(nB, u) * 1.08 > Math.max(b.x, 0) + 6) W_(sp, "nB", nb[0] - u * 1.3, nb[1] + u * .7, nB, { a:"end", fs:u, o, c:ec }); else { const z = P(90 + al_ + 17, Rp * .84); W_(sp, "nB", Math.max(txW(nB, u) * .54 + 6, z[0]), z[1], nB, { fs:u, o, c:ec }); } W_(sp, "nA", na[0] + u * .8, na[1] - u * .5, nA, { a:"start", fs:u, o, c:ec }); const md = P(90 + al_ / 2, Rp * .9); W_(sp, "dsT", md[0], md[1] + u * .4, `${vs(s)} km`, { cls:"mt", c:ARCT, fs:u * Math.min(1.02, 2 * Rp * .9 * Math.sin(al_ / 2 * DGR) / txW(`${vs(s)} km`, u, "mt") * .92), o }); if(!G.card) W_(sp, "nts", b.x + b.w / 2, b.y + b.h - u * .1, "The angle is drawn bigger than it is.", { c:COL.muted, fs:u * .92, o }); if(far <= 0) return; }
    const S2 = []; dial(S2, b, { r:R.r, a, h0:90, d:1, rc:ARC2, bg:F => { diskS(S2, "wld", F, [0, 0], R.r, { f:fc, c:ec, sw:1.6, z:-1 }); }, un:on_(k, "tm") ? 1 : 0, ar:1, sp:tm, n:tm > .5 ? R.n : 0, ang:dgS(a), rd:on_(k, "rd") ? rd > .5 ? `≈ ${vs(rd0(R.r / 10) * 10)} km` : "?" : null, M:[[0, "0°", "0"], [a, dgS(a), `${vs(s)} km`, ARCT], [360, "360°", al > .8 ? `${vs(R.C)} km` : on_(k, "al") ? "?" : null]] }); S2.forEach(z => { z.o = (z.o == null ? 1 : z.o) * far; sp.push(z); });
  }
  /* ---- a string as long as the radius ---- */
  function pB1(sp, k, b){
    const q = S.q, u = G.u, lv = liveAt(k); if(lv) return pLv4(sp, b, lv); const r = q.r, tm = at0(k, "tm"), an = at0(k, "an"), ot = at0(k, "ot"), oq = on_(k, "ot"), zo = oq ? isS(k, "ot") ? ease(pg(k, "ot", 0, .6)) : 1 : 0, W0 = v => frD(b, { x0:-v * 1.04, x1:v * 1.04, y0:-v * 1.04, y1:v * 1.04 }, 2 * PI * r, { sw:9 }), A_ = G.card ? null : W0(r), W = !A_ ? null : { ...A_, F:mixE(A_.F, W0(2 * r).F, zo) }, n = Math.max(1, tm * 2 * PI), one = 1 / DGR;
    const W1 = dial(sp, b, { W, r, a:one, rc:ARC2, rd:oq ? null : Us(r), rads:true, angF:oq ? r * zo : 0, angR:oq ? 2 : 1, ang:an > .5 ? "≈ 57.3°" : k <= 1 || G.card || on_(k, "an") ? "?" : null, line:oq ? false : undefined, un:null, la:0, M:[[0, "0°", "0"], ...(tm > 0 ? [1, 2, 3, 4, 5, 6].map(i => [i * one, an > .5 && i === 1 ? "≈ 57.3°" : null, null, null, n >= i ? 1 : 0]) : []), [360, "360°", tm >= 1 ? "2π radii" : null]], fg:F => { for(let i = 1; i < Math.ceil(n - 1e-9); i++) arcS(sp, "sg" + i, F, [0, 0], r, i * one, Math.min(n, i + 1, 2 * PI) * one, { c:i >= 6 ? PINK : i % 2 ? ARCM : ARC, sw:SW(), z:3 }); if(oq){ wedD(sp, "sc2", F, 2 * r, 0, one, { f:"#f5f3ff", o:zo }); diskS(sp, "rm2", F, [0, 0], 2 * r, { c:ARC2, sw:elw(), z:0, o:zo }); arcS(sp, "ar2", F, [0, 0], 2 * r, 0, one, { c:"#0284c7", sw:SW(), z:3, o:zo }); sp.push(lnS("r21", polar(F, 0, r), polar(F, 0, 2 * r), RADC, { sw:elw(), z:2, o:zo }), lnS("r22", polar(F, one, r), polar(F, one, 2 * r), RADC, { sw:elw(), z:2, o:zo })); const p = polar(F, one / 2, 2 * r); Wf(sp, "s2", b, p[0] + u * .8, p[1] + u * .3, Us(2 * r), { a:"start", cls:"mt", c:"#0369a1", fs:u * 1.05, o:zo }); W_(sp, "rd2", F.X(r), F.Y(0) + u * 1.3, Us(2 * r), { cls:"mt", c:RADT, fs:u * 1.05, o:zo }); } if(G.card || !on_(k, "tm")){ const p = polar(F, one / 2, r); W_(sp, "s1", p[0] + u * .8, p[1] + u * .1, Us(r), { a:"start", cls:"mt", c:ARCT, fs:u * 1.05 }); } } });
    if(!G.card && !oq){ const X = v => W1.X(v * r), y = W1.y, w = Math.max(9, u * .62); for(let i = 0; i < Math.ceil(n - 1e-9); i++){ const e = Math.min(n, i + 1, 2 * PI); sp.push(rawS("ls" + i, `<rect x="${f1(X(i))}" y="${f1(y - w / 2)}" width="${f1(X(e) - X(i))}" height="${f1(w)}" fill="${i >= 6 ? PINK : i % 2 ? ARCM : ARC}"/>`, { z:2 })); if(i < 6 && n >= i + 1) W_(sp, "ln" + i, X(i + .5), y + w / 2 + u * 1.35, String(i + 1), { cls:"mt", c:ARCT, fs:u * 1.02 }); } }
  }
  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const TEAM = { n:[0, 0], turn:0, on:false }, TN = ["Blue", "Orange"];
  const teamR = now => `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${now === i ? " now" : ""}">${TN[i]}<b>${TEAM.n[i]}</b></span>`).join("")}</div>`, strR = L => `<div class="strk"><span>in a row</span><b>${L.str}</b><span>best ${L.best}</span></div>`, scoR = (L, over) => TEAM.on ? teamR(over ? -1 : TEAM.turn) : strR(L);
  const segB = (A, on, act) => `<div class="segB${A.length > 2 ? " three" : ""}" role="group">${A.map(([v, t]) => `<button type="button" data-act="${act || "mode"}" data-v="${v}" aria-pressed="${v === on}"${v === on ? ` class="on"` : ""}>${t}</button>`).join("")}</div>`, cnt2 = A => `<div class="cnt2">${A.map(([w, v]) => `<div${v.replace(/<span class="f[nd]">[^<]*<\/span>/g, "0").replace(/<[^>]*>/g, "").length >= 7 ? ` class="lg"` : ""}><small>${w}</small><b>${v}</b></div>`).join("")}</div>`;
  const lvN = () => LEVS.includes(S.q.l) ? S.q.l : "mild", okCh = (c, L) => !!(c && c.ok(L)), gT = L => S.go && S.go.to.gt != null ? L.gt : L.g ? L.g.t : 0, numOn = () => S.set.num !== false;
  const score = (L, ok) => { if(TEAM.on){ if(ok) TEAM.n[TEAM.turn]++; TEAM.turn = 1 - TEAM.turn; } else if(ok){ L.str++; L.best = Math.max(L.best, L.str); } else L.str = 0; };
  function firstLive(){
    const t = S.q.tab, L = { str:0, best:0, ch:null, g:null }; if(t === 1){ L.m = "sg"; L.a = 90; L.r1 = 2; L.r2 = 4; } else if(t === 2){ L.m = "al"; L.C = 36; L.a = 120; } else if(t === 3){ L.m = "sw"; L.r = 12; L.a = 75; } else { L.m = "st"; L.s = 30; L.r = 15; } return L;
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = { key:qKey }; Object.assign(S.live, firstLive()); return S.live; }
  const again_ = (act, t) => `<div class="ovBtns">${chip(act, 1, t || "Another one", " go")}</div>`, stOf = (g, v) => g.pick == null ? "" : v === g.a ? " ok" : v === g.pick ? " no" : "", arcL = (r, a) => r * a * DGR;

  /* ---- tab 1 ---- */
  const M1 = [["sg", "Swing the gate"], ["ww", "Who walked further?"]], RG = 6;
  function wwNew(L){
    const l = lvN(), was = L.g && L.g.k, sm = hf() < { sweet:0, mild:.33, med:.16, spicy:.28 }[l]; L.g = until(() => {
      const h = v => v / 2, r1 = l === "sweet" ? rnd(2, 6) : h(rnd(3, 13)), a1 = pick(l === "sweet" ? [45, 60, 90, 120, 180] : l === "mild" ? [30, 45, 60, 90, 120, 180] : [30, 40, 45, 50, 60, 75, 80, 90, 100, 120, 135, 150, 180]); let r2, a2;
      if(l === "sweet"){ const s = hf(); if(s < .45){ a2 = a1; r2 = rnd(2, 7); } else { r2 = r1; a2 = pick([45, 60, 90, 120, 180]); } if(a1 === a2 && r1 === r2) return null; }
      else if(l === "mild"){ const s = hf(); if(s < .45){ r2 = 2 * r1; a2 = a1 / 2; } else if(s < .7){ r2 = 2 * r1; a2 = a1 / 3; } else { r2 = 3 * r1; a2 = a1 / 2; } }
      else { r2 = h(rnd(3, 14)); a2 = pick([30, 40, 45, 50, 60, 75, 80, 90, 100, 120, 135, 150, 180]); if(r1 === r2 || a1 === a2) return null; }
      if(r2 > 7 || r1 > 7 || a2 < 20 || !isInt(a2)) return null; const p = r1 * a1, z = r2 * a2, q = Math.max(p, z) / Math.min(p, z); if(same(p, z) !== sm) return null; if(sm ? false : l === "med" ? q < 1.2 || q > 1.7 : l === "spicy" ? q < 1.06 || q > 1.2 : q < 1.15) return null;
      if((l === "med" || l === "spicy") && !same(p, z) && (r1 > r2) === (a1 > a2)) return null; const f = hf() < .5, g = { k:[r1, a1, r2, a2].join(), r:f ? [r1, r2] : [r2, r1], an:f ? [a1, a2] : [a2, a1] }; if(g.k === was) return null; const P = g.r.map((v, i) => v * g.an[i]); g.a = same(P[0], P[1]) ? "s" : P[0] > P[1] ? "a" : "b"; return g;
    }); Object.assign(L.g, { pick:null, t:0, nm:pick(NMS).slice(0, 2) }); L.gt = 0;
  }
  function card1(){
    const L = needLive(); if(L.m === "sg"){ const c = L.ch, done = okCh(c, L), d = [arcL(L.r1, L.a), arcL(L.r2, L.a)]; return `${segB(M1, "sg")}${stepr("ga", "Turn", dgS(L.a), L.a <= 0, L.a >= 180)}${stepr("g1", "Ana", `${vs(L.r1)} m`, L.r1 <= .5, L.r1 >= RG)}${stepr("g2", "Ben", `${vs(L.r2)} m`, L.r2 <= .5, L.r2 >= RG)}${numOn() ? cnt2([["Ana walks", L.a ? Ua(d[0], "m") : "0 m"], ["Ben walks", L.a ? Ua(d[1], "m") : "0 m"]]) : ""}${chalB(L, c && c.h, done)}`; }
    const g = L.g, over = g.pick != null, w = g.r.map((r, i) => arcL(r, g.an[i])); return `${segB(M1, "ww")}${scoR(L, over)}<div class="taskL">Each of them holds the end of a gate. Who walks further?</div><div class="ovBtns three">${chip("ww", "a", g.nm[0], stOf(g, "a"), over)}${chip("ww", "b", g.nm[1], stOf(g, "b"), over)}${chip("ww", "s", "The same", stOf(g, "s"), over)}</div>${over && !S.go ? `${vsay(`${g.pick === g.a ? "Yes" : "Look again"}: ${g.a === "s" ? `they both walk ${UA(w[0], "m")}` : `${g.nm[0]} walks about ${N(rd1(w[0]))} m, and ${g.nm[1]} about ${N(rd1(w[1]))} m`}.`, g.pick === g.a ? "good" : "ask")}${again_("wwnx")}` : ""}`;
  }
  function chals1(L){ const k = pick([2, 3, 4, 1.5, 2.5]), m = rnd(4, 17), w = v => [arcL(v.r1, v.a), arcL(v.r2, v.a)], z = pick([[2, 90], [3, 60], [3, 120], [4, 45], [6, 30], [4, 135], [6, 90]]), T = r6(z[0] * z[1] / 180); return [() => ({ h:`Make Ben walk ${N(k)} times as far as Ana.`, ok:Q => Q.a > 0 && same(Q.r2, k * Q.r1) }), () => ({ h:`Make Ana walk ${U(m, "m")}, to the nearest metre.`, ok:Q => rd0(w(Q)[0]) === m }), () => ({ h:`Make Ben walk about 1 metre further than Ana.`, ok:Q => Math.abs(w(Q)[1] - w(Q)[0] - 1) < .06 }), () => ({ h:`Make Ana walk exactly ${piU(T, "m")}.`, ok:Q => same(Q.r1 * Q.a / 180, T) }), () => ({ h:`Make them walk more than ${U(25, "m")} between them, with less than half a turn.`, ok:Q => Q.a < 180 && w(Q)[0] + w(Q)[1] > 25 }), () => ({ h:`Make Ana walk half as far as Ben, and Ben less than ${U(5, "m")}.`, ok:Q => Q.a > 0 && same(Q.r2, 2 * Q.r1) && w(Q)[1] < 5 })]; }
  function pLv1(sp, b, L){
    const u = G.u; if(L.m === "sg"){ const { a, r1, r2 } = L, B = { x0:-RG * 1.1, x1:RG * 1.1, y0:-RG * .1, y1:RG * 1.12 }, W = frD(b, B, RG * PI, { lh:5, yb:1.5, pw:9, sw:1, dx:1.6, tp:.3 }), F = W.F, pw = clamp(F.s * .9, u * 1.1, u * 1.9); wedD(sp, "sec", F, RG, 0, a, { f:"#f5f3ff" }); sp.push(plS("gr", arcP([0, 0], RG, 0, 180).map(F.P), COL.faint, { sw:1.6, dash:"4 6", z:0, soft:true })); gateS(sp, "g0", F, RG, 0, { o:.25, z:0 }); [r1, r2].forEach((r, i) => arcS(sp, "pa" + i, F, [0, 0], r, 0, a, { c:ARC, sw:elw(), z:2 })); gateS(sp, "gate", F, RG, a); [[r1, 0, "r1"], [r2, 1, "r2"]].forEach(([r, i, key]) => { const p = polar(F, a, r); perS(sp, "p" + i, p, a + 90, pw, i); G.HL.push({ F, one:p, r:Math.max(pw, 22), set:(x, y) => { const h = a * DGR; L[key] = clamp(Math.round((x * Math.cos(h) + y * Math.sin(h)) * 2) / 2, .5, RG); } }); });
      const e = polar(F, a, RG * 1.055); sp.push(hdlS("hg", e, PINK, u * .55)); G.HL.push({ F, one:e, set:(x, y) => { let h = Math.atan2(y, x) / DGR; if(h < -90) h = 180; L.a = clamp(Math.round(h / 5) * 5, 0, 180); } }); if(a > 0) angS(sp, F, Math.max(2.5, Math.min(r1, r2)) * 1.4, 0, a, numOn() ? dgS(a) : null, a <= 180 ? { opp:true } : {}); const wd = i => numOn() && a > 0 ? Ua(arcL([r1, r2][i], a), "m") : null; rowL(sp, b, W, [0, 1].map(i => ({ i, n:["Ana", "Ben"][i], l:arcL([r1, r2][i], a), t:1, w:W.X(arcL([r1, r2][i], a)) + txW(wd(i) || "", u * 1.04) + u < b.x + b.w ? wd(i) : null })), { g:2.1 }); return; }
    const g = L.g, t = gT(L), over = g.pick != null, R1 = g.r[0], R2 = g.r[1], gp = 2.4, need = i => g.an[i] > 90 ? g.r[i] : .5, x1 = need(0), wA = x1 + R1, wB = need(1) + R2, H = Math.max(...g.r.map((r, i) => g.an[i] >= 90 ? r : r * Math.sin(g.an[i] * DGR))), l = g.r.map((r, i) => arcL(r, g.an[i])), W = frD(b, { x0:0, x1:wA + wB + gp, y0:-.9, y1:H * 1.12 + .3 }, Math.max(...l), { lh:5.2, yb:1.5, pw:13, sw:2, dx:1.6 }), F = W.F, cs = [[x1, 0], [wA + gp + need(1), 0]];
    [0, 1].forEach(i => { const Q = frM(F.s, F.X(cs[i][0]), F.Y(0)), r = g.r[i], a = g.an[i]; wedD(sp, "sc" + i, Q, r, 0, a, { f:SEC }); gateS(sp, "g0" + i, Q, r, 0, { o:.3, z:0 }); arcS(sp, "ar" + i, Q, [0, 0], r, 0, a, { c:ARC, sw:SW(), z:3 }); gateS(sp, "gt" + i, Q, r, a); perS(sp, "pp" + i, polar(Q, a, r), a + 90, clamp(F.s * .9, u * 1.1, u * 1.8), i); angS(sp, Q, r, 0, a, dgS(a), { k:i }); Wf(sp, "rl" + i, b, Q.X(r / 2), Q.Y(0) + u * 1.35, Us(r, "m"), { cls:"mt", c:RADT, fs:u * Math.min(1.05, Math.max(.75, r * F.s / u / 2.8)) }); });
    rowL(sp, b, W, [0, 1].map(i => { const Q = frM(F.s, F.X(cs[i][0]), F.Y(0)); return { i, n:g.nm[i], l:l[i], t:over ? seg(t, 0, .85) : 0, F:Q, e:AC([0, 0], g.r[i], 0, g.an[i]), w:t >= 1 ? Ua(l[i], "m") : null }; }), { g:2.1 });
  }

  /* ---- tab 2 ---- */
  const M2 = [["al", "Along the line"], ["hm", "How much of the way?"]], frN = a => { const f = rat(a, 360); return f.d <= 36 ? f.d === 1 ? vs(f.n) : FR(vs(f.n), vs(f.d)) : `≈ ${V2(a / 360)}`; };
  const HMP = { sweet:[[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [1, 8]], mild:[[1, 4], [1, 3], [1, 6], [2, 3], [5, 6], [3, 8], [1, 8], [3, 4]], med:[[1, 5], [2, 5], [3, 5], [3, 8], [5, 8], [1, 10], [7, 8], [5, 12], [3, 10]], spicy:[[2, 5], [3, 5], [5, 8], [7, 12], [5, 12], [3, 8], [7, 10], [7, 8], [5, 6], [2, 7], [3, 10]] };
  const HMA = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 8], [3, 8], [5, 8], [7, 8], [1, 10], [3, 10], [7, 10], [9, 10], [5, 12], [7, 12], [2, 7], [1, 12]];
  function hmNew(L){ const l = lvN(), was = L.g && L.g.k; L.g = until(() => { const f = pick(HMP[l]), v = f[0] / f[1], gap = { sweet:.16, mild:.12, med:.09, spicy:.04 }[l], far = { sweet:1, mild:.6, med:.35, spicy:.2 }[l], O_ = [f]; shuffle(HMA.filter(z => z[1] <= (l === "sweet" ? 8 : 12))).forEach(z => { const w = z[0] / z[1]; if(O_.length < 4 && Math.abs(w - v) <= far && O_.every(o => Math.abs(o[0] / o[1] - w) >= gap)) O_.push(z); }); if(O_.length < 4 || f.join("/") === was) return null; return { k:f.join("/"), f, a:f.join("/"), o:O_.sort((p, q) => p[0] / p[1] - q[0] / q[1]), h0:l === "sweet" ? 90 : rnd(0, 71) * 5 }; }); Object.assign(L.g, { pick:null, t:0 }); L.gt = 0; }
  function card2(){
    const L = needLive(); if(L.m === "al"){ const c = L.ch, done = okCh(c, L), s = L.C * L.a / 360; return `${segB(M2, "al")}${stepr("la", "Angle", dgS(L.a), L.a <= 0, L.a >= 360)}${stepr("lc", "All round", `${vs(L.C)} cm`, L.C <= 12, L.C >= 120)}<div class="ovBtns two">${chip("lj", -30, `${MINUS} 30°`, "", L.a <= 0)}${chip("lj", 30, "+ 30°", "", L.a >= 360)}</div>${numOn() ? cnt2([["Fraction", frN(L.a)], ["Arc", isInt(s * 100) ? Us(s) : Ua(s)]]) : ""}${chalB(L, c && c.h, done)}`; }
    const g = L.g, over = g.pick != null, a = g.f[0] / g.f[1] * 360; return `${segB(M2, "hm")}${scoR(L, over)}<div class="taskL">How much of the way round is the thick arc?</div><div class="ovBtns two">${g.o.map(z => chip("hm", z.join("/"), Fr(z[0], z[1]), stOf(g, z.join("/")), over)).join("")}</div>${over && !S.go ? `${vsay(`${g.pick === g.a ? "Yes" : "Look again"}: it takes ${isInt(a) ? Dg(a) : `about ${N(rd0(a))}°`}, and ${Fr(g.f[0], g.f[1])} of 360° is ${isInt(a) ? N(a) : `about ${N(rd0(a))}`}.`, g.pick === g.a ? "good" : "ask")}${again_("hmnx")}` : ""}`;
  }
  function chals2(L){ const f = pick([[1, 3], [1, 6], [5, 6], [3, 8], [5, 12], [2, 5], [7, 10], [2, 3], [1, 8]]), s = rnd(4, 24), z = pick([[90, 20], [60, 8], [120, 15], [45, 9], [72, 12], [180, 32], [30, 7], [270, 45]]); return [() => ({ h:`Make an arc that is ${Fr(f[0], f[1])} of the way round.`, ok:Q => same(Q.a, 360 * f[0] / f[1]) }), () => ({ h:`Make the arc exactly ${U(s)} long.`, ok:Q => same(Q.C * Q.a / 360, s) }), () => ({ h:`Find the circle where ${Dg(z[0])} takes exactly ${U(z[1])}.`, ok:Q => Q.a === z[0] && same(Q.C * Q.a / 360, z[1]) }), () => ({ h:`Make an arc between ${Fr(3, 4)} and ${Fr(4, 5)} of the way round.`, ok:Q => Q.a > 270 && Q.a < 288 }), () => ({ h:"Find the circle where the arc, in centimetres, is always one fifth of the angle.", ok:Q => Q.a > 0 && Q.C === 72 }), () => ({ h:`Make the rest of the circle 3 times as long as the arc.`, ok:Q => Q.a === 90 })]; }
  const turnA = (L, x, y, st, mx) => { let h = Math.atan2(y, x) / DGR; if(h < 0) h += 360; h = Math.round(h / st) * st; if(L.a > 270 && h < 90) h = mx; if(L.a < 90 && h > 270) h = 0; return clamp(h, 0, mx); };
  function pLv2(sp, b, L){
    const u = G.u; if(L.m === "al"){ const { C, a } = L, r = 1, W = dial(sp, b, { r, a, rc:ARCM, ang:a > 0 && numOn() ? dgS(a) : null, un:null, M:[[0, "0°", "0"], [a, a > 0 && a < 360 && numOn() ? dgS(a) : null, a > 0 && a < 360 && numOn() ? isInt(C * a / 3.6) ? Us(C * a / 360) : Ua(C * a / 360) : null, ARCT], [360, "360°", Us(C)]] }), F = W.F, p = polar(F, a, r), x = W.X(2 * PI * a / 360); if(a <= 0) sp.push(lnS("rd0", F.P([0, 0]), polar(F, 0, r), RADC, { sw:elw(), z:2 })); sp.push(hdlS("hc", p, PINK, u * .55)); G.HL.push({ F, one:p, set:(X, Y) => { L.a = turnA(L, X, Y, 5, 360); } }); sp.push(hdlS("hl", [x, W.y], PINK, u * .55)); G.HL.push({ F:{ ix:v => (v - W.X(0)) / (W.X(2 * PI) - W.X(0)) * 360, iy:v => v }, one:[x, W.y], set:v => { L.a = clamp(Math.round(v / 5) * 5, 0, 360); } }); return; }
    const g = L.g, t = gT(L), a = g.f[0] / g.f[1] * 360, over = g.pick != null; dial(sp, b, { r:1, a, h0:g.h0, rc:ARC2, un:over ? seg(t, 0, .5) : 0, ar:over ? seg(t, .5, 1) : 0, ang:over && t >= 1 ? isInt(a) ? dgS(a) : `≈ ${vs(rd0(a))}°` : null, n:t >= 1 ? g.f[1] : 0, M:[[0, "0°", null], [a, isInt(a) ? dgS(a) : `≈ ${vs(rd0(a))}°`, `${g.f[0]}/${g.f[1]}`, ARCT, t >= 1 ? 1 : 0], [360, "360°", null]] });
  }

  /* ---- tab 3 ---- */
  const M3 = [["sw", "Sweep it"], ["ss", "Stop the sweep"]], swA = L => S.go && L.m === "ss" && S.go.to.gt != null ? 360 * S.go.t : L.g ? L.g.x : 0;
  function ssNew(L, keep){ if(keep){ Object.assign(L.g, { x:0, on:false }); return; } const l = lvN(), was = L.g && L.g.k0; L.g = until(() => { let g; if(l === "sweet"){ const C = pick([24, 36, 40, 48, 60, 72, 80]), s = rnd(2, C - 2); g = { C, s, w:s * 360 / C }; if(!isInt(g.w / 15)) return null; } else if(l === "mild"){ const [r, a] = pick(AFS.concat([[6, 60], [6, 90], [4, 90], [12, 30], [8, 90], [10, 72], [9, 120], [6, 210], [8, 135]])); g = { r, k:r6(r * a / 180), w:a }; } else { const r = rnd(4, 20), s = rnd(4, 90); g = { r, s, w:s / arcL(r, 1) }; } g.k0 = [g.C, g.r, g.s, g.k].join(); return g.w < 25 || g.w > (l === "spicy" ? 330 : 300) || g.k0 === was ? null : g; }); Object.assign(L.g, { x:0, on:false, res:[], first:null, sp:l === "spicy" ? 4200 : 5600 }); L.gt = 0; }
  const ssR = g => g.C ? g.C / 2 / PI : g.r, ssT = g => g.C ? U(g.s) : g.k != null ? piU(g.k) : U(g.s), ssL = g => arcL(ssR(g), g.w), ssO = g => arcL(ssR(g), g.x) - ssL(g);
  function card3(){
    const L = needLive(); if(L.m === "sw"){ const c = L.ch, done = okCh(c, L), k = r6(L.r * L.a / 180); return `${segB(M3, "sw")}${stepr("wa", "Angle", dgS(L.a), L.a <= 0, L.a >= 360)}${stepr("wr", "Radius", `${vs(L.r)} cm`, L.r <= 2, L.r >= 20)}<div class="ovBtns two">${chip("wj", -30, `${MINUS} 30°`, "", L.a <= 0)}${chip("wj", 30, "+ 30°", "", L.a >= 360)}</div>${numOn() ? cnt2([["Whole circle", pS(2 * L.r)], ["Arc", L.a ? isInt(k * 2) ? pS(k) : Ua(k * PI) : "0 cm"]]) : ""}${chalB(L, c && c.h, done)}`; }
    const g = L.g, two = TEAM.on, last = g.res.length, x = ssO(g), done2 = g.on && two && last === 2; return `${segB(M3, "ss")}${two ? teamR(done2 ? -1 : TEAM.turn) : L.bss != null ? `<div class="strk"><span>your closest</span><b>${outT(L.bss)}</b></div>` : ""}${!g.on ? `<div class="taskL">${g.C ? `The circle is ${U(g.C)} round.` : `The radius is ${U(g.r)}.`} Stop when the arc is ${ssT(g)} long.</div>${S.go ? `<div class="ovBtns">${chip("stp", 1, "Stop!", " go")}</div>` : `${stepr("sx", "The point", "", g.x <= 0, g.x >= 360)}<div class="ovBtns two">${chip("stg", 1, "Sweep", g.x > 0 ? "" : " go", reduceMotion)}${chip("stc", 1, "Check", g.x > 0 ? " go" : "", g.x <= 0)}</div>`}` : `${vsay(Math.abs(x) < .05 ? "Right on it!" : `${cap(outT(x))} too ${x > 0 ? "far" : "short"}.`, Math.abs(x) <= ssL(g) * .06 ? "good" : "ask")}<div class="tryL">You stopped at ${N(rd0(g.x))}°. It takes ${isInt(g.w) ? Dg(g.w) : `about ${N(rd0(g.w))}°`}.${done2 ? ` ${same(Math.abs(g.res[0]), Math.abs(g.res[1])) ? "It is a draw." : `${TN[g.win]} was closer.`}` : ""}</div>${two && last === 1 ? again_("ssn", `Now ${TN[TEAM.turn]}`) : `<div class="ovBtns two">${two ? "" : chip("ssn", 1, "Try again")}${chip("ssnx", 1, "Another one", " go")}</div>`}`}`;
  }
  const outT = v => { const a = Math.abs(v); return a < .1 ? `${vs(rd1(a * 10))} mm` : `${V1(a)} cm`; };
  function chals3(L){ const K = v => v.r * v.a / 180, k = pick([2, 3, 4, 5, 6, 8]), z = pick([[12, 90, 9], [6, 180, 9], [10, 90, 15], [8, 135, 12], [5, 144, 8], [20, 45, 10], [18, 50, 15]]); return [() => ({ h:"Make the arc as long as the radius, to the nearest degree.", ok:Q => Q.a === 57 }), () => ({ h:"Make the arc twice as long as the radius, to the nearest degree.", ok:Q => Q.a === 115 }), () => ({ h:`Make the arc exactly ${piU(k)}.`, ok:Q => same(K(Q), k) }), () => ({ h:`Make an arc longer than ${U(40)}, with an angle smaller than ${Dg(120)}.`, ok:Q => Q.a < 120 && K(Q) * PI > 40 }), () => ({ h:`Make the arc that ${Dg(z[1])} cuts off when the radius is ${U(z[0])}, but with a radius of ${U(z[2])}.`, ok:Q => Q.r === z[2] && same(K(Q), z[0] * z[1] / 180) })]; }
  function pLv3(sp, b, L){
    const u = G.u; if(L.m === "sw"){ const { r, a } = L, k = r6(r * a / 180), W0 = frD(b, { x0:-20.8, x1:20.8, y0:-20.8, y1:20.8 }, 40 * PI, { sw:3 }), W = W0, X0 = W.x0; const W1 = dial(sp, b, { W, r, a, rc:ARCM, rd:numOn() && r * W.s > txW(Us(r), u * 1.05) * 1.4 ? Us(r) : null, ang:a > 0 && numOn() ? dgS(a) : null, un:null, M:[[0, "0°", "0"], [a, null, a > 0 && a < 360 && numOn() ? isInt(k * 2) ? pS(k) : Ua(k * PI) : null, ARCT], [360, "360°", pS(2 * r)]] }), p = polar(W.F, a, r); if(a <= 0) sp.push(lnS("rd0", W.F.P([0, 0]), polar(W.F, 0, r), RADC, { sw:elw(), z:2 })); sp.push(hdlS("hc", p, PINK, u * .55)); G.HL.push({ F:W.F, one:p, set:(X, Y) => { L.r = clamp(Math.round(Math.hypot(X, Y)), 2, 20); L.a = turnA(L, X, Y, 1, 360); } }); return; }
    const g = L.g, r = ssR(g), x = swA(L), W = dial(sp, b, { r, a:x, rc:ARC2, un:null, la:g.on ? x : 0, rd:g.r ? Us(g.r) : null, ang:null, M:[[0, "0", null], ...(g.on ? [[g.w, null, ssT(g).replace(/<[^>]*>/g, ""), PINKT]] : []), [360, "360°", g.C ? Us(g.C) : null]] }), F = W.F; if(x <= 0) sp.push(lnS("rd0", F.P([0, 0]), polar(F, 0, r), RADC, { sw:elw(), z:2 }));
    if(g.on){ sp.push(lnS("tgt", F.P([0, 0]), polar(F, g.w, r * 1.05), PINK, { sw:3, dash:"6 5", z:3 })); if(TEAM.on && g.res.length === 2 && g.xs){ const q = polar(F, g.xs[0], r); sp.push(dotS("fst", q, (g.first || 0) ? "#f59e0b" : "#2563eb", u * .4, { z:5 })); } }
    const p = polar(F, x, r); sp.push(hdlS("hc", p, TEAM.on ? TEAM.turn ^ (g.on ? 1 : 0) ? "#f59e0b" : "#2563eb" : PINK, u * .55)); if(!g.on && !S.go) G.HL.push({ F, one:p, set:(X, Y) => { const o = { a:g.x }; g.x = turnA(o, X, Y, 1, 360); } });
  }

  /* ---- tab 4 ---- */
  const M4 = [["st", "The same string"], ["wa", "Which angle?"]], stA = L => L.s / L.r / DGR;
  function waNew(L){ const l = lvN(), was = L.g && L.g.k0; L.g = until(() => { let g; if(l === "sweet"){ const C = pick([12, 16, 20, 24, 30, 36, 40, 60, 72]), a = pick([30, 36, 45, 60, 72, 90, 120, 180, 270]); g = { C, s:C * a / 360, a }; if(!isInt(g.s)) return null; } else if(l === "mild"){ const [r, a] = pick(AFS.concat([[6, 60], [6, 90], [4, 90], [12, 30], [8, 90], [9, 120]])); g = { r, k:r6(r * a / 180), a }; } else { const r = rnd(4, 20), s = rnd(4, 80), a = s / arcL(r, 1); if(a < 25 || a > 320) return null; g = { r, s, a:rd0(a) }; } g.k0 = [g.C, g.r, g.s, g.k].join(); if(g.k0 === was) return null; const f = l === "spicy" ? [.8, .88, 1.13, 1.25] : l === "med" ? [.5, .7, 1.35, 2] : [.5, 2, 1.5, .75, 1 / 3], O_ = [g.a]; shuffle(f).forEach(z => { const v = rd0(g.a * z); if(O_.length < 4 && v >= 10 && v < 350 && O_.every(o => Math.abs(o - v) >= (l === "spicy" ? 5 : 12))) O_.push(v); }); return O_.length < 4 ? null : Object.assign(g, { o:O_.sort((p, q) => p - q) }); }); Object.assign(L.g, { pick:null, t:0, ap:l === "med" || l === "spicy" }); L.gt = 0; }
  const waT = g => g.k != null ? piU(g.k) : U(g.s);
  function card4(){
    const L = needLive(); if(L.m === "st"){ const c = L.ch, done = okCh(c, L), a = stA(L); return `${segB(M4, "st")}${stepr("ts", "String", `${vs(L.s)} cm`, L.s <= 10, L.s >= 60)}${stepr("tr", "Radius", `${vs(L.r)} cm`, L.r <= rMin(L.s), L.r >= 60)}<div class="ovBtns two">${chip("th", .5, "Half the radius", "", L.r / 2 < rMin(L.s))}${chip("th", 2, "Twice the radius", "", L.r * 2 > 60)}</div>${numOn() ? cnt2([["Angle", `≈ ${V1(a)}°`], ["All round", Ua(2 * PI * L.r)]]) : ""}${chalB(L, c && c.h, done)}`; }
    const g = L.g, over = g.pick != null; return `${segB(M4, "wa")}${scoR(L, over)}<div class="taskL">${g.C ? `The circle is ${U(g.C)} round` : `The radius is ${U(g.r)}`}, and the string is ${waT(g)}. What angle will it take?</div><div class="ovBtns two">${g.o.map(v => chip("wg", v, `${g.ap ? "≈ " : ""}${v}°`, over ? v === g.a ? " ok" : v === g.pick ? " no" : "" : "", over)).join("")}</div>${over && !S.go ? `${vsay(`${g.pick === g.a ? "Yes" : "Look again"}: it is ${g.ap ? "about " : ""}${g.C ? Fq(g.s, g.C) : g.k != null ? Fq(g.k, 2 * g.r) : N(rd2(g.s / 2 / PI / g.r))} of the way round.`, g.pick === g.a ? "good" : "ask")}${again_("wanx")}` : ""}`;
  }
  const rMin = s => Math.ceil(s / 2 / PI * 2 - 1e-9) / 2, RS = v => clamp(Math.round(v * 2) / 2, 1, 60);
  function chals4(L){ const a0 = pick([90, 120, 60, 45, 72]), s0 = pick([20, 30, 40, 50]); return [() => ({ h:"Make the string go half way round, as close as you can.", ok:Q => Math.abs(Q.r - Q.s / PI) <= .2501 }), () => ({ h:`Make the string take just under ${Dg(60)}.`, ok:Q => stA(Q) < 60 && stA(Q) > 56 }), () => ({ h:`Take a string ${U(s0)} long, and make it take about ${Dg(a0)}, to within 3°.`, ok:Q => Q.s === s0 && Math.abs(stA(Q) - a0) < 3 }), () => ({ h:`Make the string take less than ${Dg(20)}.`, ok:Q => stA(Q) < 20 }), () => ({ h:`Find the smallest circle that a string ${U(60)} long can go round without overlapping.`, ok:Q => Q.s === 60 && Q.r === rMin(60) }), () => ({ h:"Make the string twice as long as the radius.", ok:Q => Q.s === 2 * Q.r })]; }
  function pLv4(sp, b, L){
    const u = G.u; if(L.m === "st"){ const { s, r } = L, a = stA(L); if(!S.drag || !L.Rv) L.Rv = Math.max(r * 1.4, 12); const V = L.Rv, B = { x0:-V, x1:V * 1.02, y0:-V, y1:V }, W = frD(b, B, 60, { lh:4.4, yb:1.9, sw:4, pw:4 }), F = W.F, C = 2 * PI * r; dial(sp, b, { W, r, a:Math.min(a, 360), line:false, rc:ARC2, rd:numOn() && r * F.s > txW(Us(r), u * 1.05) * 1.4 ? Us(r) : null, ang:numOn() ? `≈ ${V1(a)}°` : null }); const w = Math.max(9, u * .62); sp.push(rawS("sl", `<rect x="${f1(W.X(0))}" y="${f1(W.y - w / 2)}" width="${f1(s * F.s)}" height="${f1(w)}" fill="${ARC}"/>`, { z:2 })); Wf(sp, "slt", b, W.X(s / 2), W.y - w / 2 - u * .6, `the string: ${vs(s)} cm`, { c:ARCT, fs:u }); const p = polar(F, 0, r); sp.push(hdlS("hr", p, PINK, u * .55)); G.HL.push({ F, one:p, set:x => { L.r = Math.max(rMin(L.s), RS(Math.min(x, V * .98))); } }); return; }
    const g = L.g, r = g.C ? g.C / 2 / PI : g.r, t = gT(L), over = g.pick != null, C = 2 * PI * r, l = g.k != null ? g.k * PI : g.s, a = l / r / DGR, W = frD(b, { x0:-r * 1.05, x1:r * 1.05, y0:-r * 1.05, y1:r * 1.05 }, C, { lh:4.4, yb:1.9, sw:8 }), F = W.F, w = Math.max(9, u * .62), e = AC([0, 0], r, 0, a), tx = waT(g).replace(/<[^>]*>/g, "");
    dial(sp, b, { W, r, a:over && t >= 1 ? a : 0, line:false, rc:ARC2, ang:t >= 1 ? `${g.ap ? "≈ " : ""}${vs(rd0(a))}°` : null, sp:0 }); if(t < 1) sp.push(lnS("rd0", F.P([0, 0]), F.P([r, 0]), RADC, { sw:elw(), z:2 })); if(g.r) radL(sp, F, 0, r, Us(g.r), 1); else W_(sp, "ct", F.X(0), F.Y(r * -.42), `round ${Us(g.C)}`, { c:ARCT }); if(t > 0 && t < 1) sp.push(plS("fl", flyD(F, e, W.X(0), W.y, ease(1 - t)), ARC, { sw:SW() * 1.2, z:4 })); if(t <= 0) sp.push(rawS("sl", `<rect x="${f1(W.X(0))}" y="${f1(W.y - w / 2)}" width="${f1(l * F.s)}" height="${f1(w)}" fill="${ARC}"/>`, { z:2 })); Wf(sp, "slt", b, W.X(l / 2), W.y - w / 2 - u * .6, `the string: ${tx}`, { c:ARCT, fs:u, o:t > 0 && t < 1 ? 0 : 1 }); if(t >= 1) sp.push(rawS("slg", `<rect x="${f1(W.X(0))}" y="${f1(W.y - w / 2)}" width="${f1(l * F.s)}" height="${f1(w)}" fill="none" stroke="${ARCM}" stroke-width="2" stroke-dasharray="5 4"/>`, { z:2 }));
  }
  function newChal(L){ const F = { 1:chals1, 2:chals2, 3:chals3, 4:chals4 }[S.q.tab]; for(let i = 0; i < 80; i++){ const c = pick(F(L))(); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  function liveCard(){ return { 1:card1, 2:card2, 3:card3, 4:card4 }[S.q.tab](); }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, F = (v, u) => U(v, u || q.u || "cm"), fig = (w, h) => cardFig(w, h, 12), [A, B, C_] = q.nm || [];
    if(K === "gt") return { t:"One gate, three people", s:"The same turn", slot:T(`${A}, ${B} and ${C_} are ${F(q.r[0], "m")}, ${F(q.r[1], "m")} and ${F(q.r[2], "m")} from the post. They push the gate round, all together. Who walks furthest?`), fig:fig(400, 230) };
    if(K === "gw") return { t:"How far does the end go?", s:"A part of a turn", slot:T(`${GWN[q.c].n} is ${F(q.r)} long. It ${GWN[q.c].v} ${Dg(q.a)}. How far does its end go?`), fig:fig(400, 230) };
    if(K === "gc") return { t:"Two on one gate", s:"You know one of the walks", slot:T(`${A} is ${F(q.r, "m")} from the post, and ${B} is ${F(R.R, "m")} from it. They push the gate, and ${A} walks ${F(q.s, "m")}. How far does ${B} walk?`), fig:fig(400, 230) };
    if(K === "gs") return { t:"Two gates", s:"The same walk", slot:T(`${A}’s gate is ${F(q.r, "m")} long and turns through ${Dg(q.a)}. ${B}’s gate is ${F(R.R, "m")} long, and ${B} walks exactly as far as ${A}. What angle does it turn through?`), fig:fig(420, 200) };
    if(K === "wf") return { t:"What fraction of the way round?", s:"No calculator needed", slot:T(`${q.own ? "A circle" : cap(q.n.replace(/^an? /, "this "))} is ${F(q.C)} all the way round. An arc of it takes ${Dg(q.a)} at the middle. How long is the arc?`), fig:fig(400, 230) };
    if(K === "wb") return { t:WBN[q.c].q.replace(/\?$/, "") + "?", s:"Exactly, and roughly", slot:T({ wp:`${WBN.wp.s} is ${F(q.r)} long. It turns through ${Dg(q.a)}. How far does its tip go?`, pz:`${WBN.pz.s} is ${F(q.r)} from the point to the crust. The angle at the point is ${Dg(q.a)}. How long is the crust?`, sw:`The ropes of a swing are ${F(q.r)} long. It swings through ${Dg(q.a)}, from one end to the other. How far does the seat go?`, fn:`A paper fan is ${F(q.r)} from the bottom to the edge. It opens through ${Dg(q.a)}. How long is its curved edge?` }[q.c]), fig:fig(400, 230) };
    if(K === "wc") return { t:"Round the clock", s:"The tip of the long hand", slot:T(`The long hand of a clock is ${F(q.h)}. How far does its tip go in ${N(q.m)} minutes?`), fig:fig(400, 230) };
    if(K === "wr") return { t:"The rest of the circle", s:"From one arc to the other", slot:T(`An arc is ${F(q.s)} long, and it takes ${Dg(q.a)}. How long is the rest of the circle?`), fig:fig(400, 230) };
    if(K === "on") return { t:"One degree at a time", s:"No calculator needed", slot:T(`A circle is ${F(360)} round. How long is the arc for 1°? And for ${Dg(q.a)}? What if the circle were a different size?`), fig:fig(400, 230) };
    if(K === "af") return { t:"Any angle at all", s:"Start with one degree", slot:T(`A circle has a radius of ${F(q.r)}. How long is the arc that takes ${Dg(q.a)}?`), fig:fig(400, 230) };
    if(K === "fm") return { t:"One rule for every arc", s:"Which rule, and why?", slot:T(`A circle has a radius of ${F(q.r)}. Use a rule to find the length of the arc that takes ${Dg(q.a)}.`), fig:fig(400, 230) };
    if(K === "ms") return { t:"Something isn’t right", s:"Find the mistake", slot:T(`${q.who} wanted the length of this arc, and wrote ${EXS1(msW(q))} = ${piU(R.w)}. That isn’t right. What went wrong?`), fig:fig(400, 220) };
    if(K === "eq") return { t:"Are they the same rule?", s:"Three people, three rules", slot:T(`Ruby, Mia and Omar each write the rule for an arc in a different way. Try all three with a radius of ${F(q.r)} and an angle of ${Dg(q.a)}.`), fig:fig(400, 220) };
    if(K === "ba") return { t:"From the arc to the angle", s:"No calculator needed", slot:T(`A circle is ${F(q.C)} all the way round. An arc of it is ${F(R.s)} long. What angle does the arc take?`), fig:fig(400, 230) };
    if(K === "bg") return q.c === "sw" ? { t:"What angle does it swing through?", s:"From the arc to the angle", slot:T(`The ropes of a swing are ${F(q.r)} long. The seat goes exactly ${piU(R.k, q.u)} from one end to the other. What angle does it swing through?`), fig:fig(400, 240) } : { t:"What angle does it take?", s:"From the arc to the angle", slot:T(`A circle has a radius of ${F(q.r)}. An arc of it is exactly ${piU(R.k, q.u)} long. What angle does the arc take?`), fig:fig(400, 230) };
    if(K === "br") return q.c === "bn" ? { t:"A bend in the road", s:"From the arc to the radius", slot:T(`A bend in a road is an arc ${F(q.s)} long. It takes ${Dg(q.a)} at the middle of the circle. How far away is the middle?`), fig:fig(400, 230) } : { t:"Only the crust is left", s:"From the arc to the radius", slot:T(`Somebody left a pizza crust ${F(q.s)} long. The slice had an angle of ${Dg(q.a)}. What was the radius of the pizza?`), fig:fig(400, 230) };
    if(K === "bq") return { t:"Angles that don’t come out evenly", s:"From the arc to the angle", slot:T(`A circle has a radius of ${F(q.r)}. A string ${F(q.s)} long is laid along its edge. What angle does it take?`), fig:fig(400, 230) };
    if(K === "be") return { t:`How big is ${q.p}?`, s:q.p === "the Earth" ? "Eratosthenes did it more than 2200 years ago" : "The same idea, on another world", slot:T(q.p === "the Earth" ? `At noon on the longest day, the Sun was straight above Syene, in Egypt. In Alexandria, about ${KM(800)} away, a stick had a shadow: the Sun was ${Dg(7.2)} away from straight up.` : `At one place, the Sun is straight above. At another place, about ${KM(q.s)} away, it is ${Dg(q.a)} away from straight up.`), fig:fig(420, 230) };
    return { t:"As long as the radius", s:"What angle does it take?", slot:T(`A circle has a radius of ${F(q.r, "cm")}. A string ${F(q.r, "cm")} long is bent along its edge.`), fig:fig(400, 230) };
  }

  /* ---------------- hands on the board ---------------- */
  const nearR = () => Math.max(G.u * 1.7, 26);
  const pickH = p => { let b = null, d = 1e9; G.HL.forEach((h, i) => { const e = dist(h.one, p); if(e < d && e < (h.r || nearR())){ d = e; b = i; } }); return b; };
  function handDown(p){ if(!liveOn() || S.go || !G.HL.length) return false; const i = pickH(p); if(i == null) return false; const h = G.HL[i]; if(h.tap){ h.tap(); return false; } S.drag = { i, off:[h.one[0] - p[0], h.one[1] - p[1]], p, tap:true }; return true; }
  function handMove(p){ const D = S.drag; if(!D) return; const h = G.HL[D.i]; if(!h || !h.set) return; if(D.tap){ if(dist(D.p, p) < 4) return; D.tap = false; } h.set(h.F.ix(p[0] + D.off[0]), h.F.iy(p[1] + D.off[1])); }
  function handUp(){}
  function handOver(p){ if(!liveOn() || !G.HL.length) return ""; const i = pickH(p); return i == null ? "" : G.HL[i].tap ? "pointer" : "grab"; }


  const goT = (L, ms, ex) => { L.gt = 0; goLive({ gt:1 }, ms, () => { if(L.g) L.g.t = 1; hintKey = ""; }); hintKey = ""; draw(); };
  const NEW = { ww:wwNew, hm:hmNew, ss:ssNew, wa:waNew };
  function stopS(L){ const g = L.g; if(!g || g.on) return; g.on = true; const x = ssO(g); if(TEAM.on){ g.xs = (g.xs || []).concat(g.x); g.res = g.res.concat(x); if(g.res.length === 1) g.first = TEAM.turn; TEAM.turn = 1 - TEAM.turn; if(g.res.length === 2){ const [a, b] = g.res.map(Math.abs); if(!same(a, b)){ g.win = (a < b ? 0 : 1) ^ g.first; TEAM.n[g.win]++; } } } else L.bss = L.bss == null ? Math.abs(x) : Math.min(L.bss, Math.abs(x)); }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v;
    if(act === "stp"){ if(!S.go || !L.g) return; L.g.x = 360 * S.go.t; S.go = null; L.gt = 0; REST.clear(); stopS(L); hintKey = ""; draw(); return; }
    if(S.go) return; REST.clear();
    if(act === "mode"){ if(v === L.m) return; L.m = v; L.g = null; L.ch = null; if(NEW[v]) NEW[v](L); }
    else if(act === "ga") L.a = clamp(L.a + 5 * d, 0, 180); else if(act === "g1") L.r1 = clamp(L.r1 + d / 2, .5, RG); else if(act === "g2") L.r2 = clamp(L.r2 + d / 2, .5, RG);
    else if(act === "la" || act === "lj" || act === "wa" || act === "wj") L.a = clamp(L.a + d, 0, 360); else if(act === "lc") L.C = clamp(L.C + d, 12, 120); else if(act === "wr") L.r = clamp(L.r + d, 2, 20);
    else if(act === "ts"){ L.s = clamp(L.s + d, 10, 60); L.r = Math.max(L.r, rMin(L.s)); } else if(act === "tr") L.r = clamp(L.r + d / 2, rMin(L.s), 60); else if(act === "th"){ const r = RS(L.r * d); if(r >= rMin(L.s)) L.r = r; }
    else if(act === "ww" || act === "hm" || act === "wg"){ const g = L.g, p = act === "wg" ? d : v; if(!g || g.pick != null) return; g.pick = p; score(L, p === g.a); goT(L, act === "hm" ? 2200 : 1700); return; }
    else if(act === "wwnx") wwNew(L); else if(act === "hmnx") hmNew(L); else if(act === "wanx") waNew(L);
    else if(act === "sx"){ if(L.g && !L.g.on) L.g.x = clamp(Math.round(L.g.x) + d, 0, 360); } else if(act === "stc"){ if(!L.g || L.g.on || L.g.x <= 0) return; stopS(L); }
    else if(act === "stg"){ const g = L.g; if(!g || g.on || reduceMotion) return; g.x = 0; L.gt = 0; goLive({ gt:1 }, g.sp, () => { g.x = 360; L.gt = 0; stopS(L); hintKey = ""; }); hintKey = ""; draw(); return; }
    else if(act === "ssn") ssNew(L, 1); else if(act === "ssnx") ssNew(L);
    else if(act === "chal") L.ch = newChal(L);
    hintKey = ""; draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AC(){ return AC; },
      get AFS(){ return AFS; },
      get ARC(){ return ARC; },
      get ARC2(){ return ARC2; },
      get ARCM(){ return ARCM; },
      get ARCT(){ return ARCT; },
      get BES(){ return BES; },
      get BGS(){ return BGS; },
      get BIT(){ return BIT; },
      get BIT6(){ return BIT6; },
      get BRS(){ return BRS; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CHC(){ return CHC; },
      get CHT(){ return CHT; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DGR(){ return DGR; },
      get DIR8(){ return DIR8; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DV(){ return DV; },
      get Dg(){ return Dg; },
      get EH(){ return EH; },
      get EL(){ return EL; },
      get ELF(){ return ELF; },
      get EQ(){ return EQ; },
      get EQ1(){ return EQ1; },
      get EQV(){ return EQV; },
      get ET(){ return ET; },
      get EV(){ return EV; },
      get EX(){ return EX; },
      get EXS(){ return EXS; },
      get EXS1(){ return EXS1; },
      get F1(){ return F1; },
      get F36(){ return F36; },
      get FIRST(){ return FIRST; },
      get FMS(){ return FMS; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get Fq(){ return Fq; },
      get Fr(){ return Fr; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GSS(){ return GSS; },
      get GWN(){ return GWN; },
      get GWS(){ return GWS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HMA(){ return HMA; },
      get HMP(){ return HMP; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get JNC(){ return JNC; },
      get KM(){ return KM; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LL(){ return LL; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get Lt(){ return Lt; },
      get M1(){ return M1; },
      get M2(){ return M2; },
      get M3(){ return M3; },
      get M4(){ return M4; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get N(){ return N; },
      get N4(){ return N4; },
      get NB(){ return NB; },
      get NEW(){ return NEW; },
      get NMS(){ return NMS; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCE(){ return PCE; },
      get PCF(){ return PCF; },
      get PCN(){ return PCN; },
      get PI(){ return PI; },
      get PINK(){ return PINK; },
      get PINKT(){ return PINKT; },
      get PLN(){ return PLN; },
      get PN(){ return PN; },
      get PPC(){ return PPC; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get RADC(){ return RADC; },
      get RADT(){ return RADT; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RG(){ return RG; },
      get RN(){ return RN; },
      get RND_(){ return RND_; },
      get ROB(){ return ROB; },
      get ROPE(){ return ROPE; },
      get RR(){ return RR; },
      get RS(){ return RS; },
      get RULE(){ return RULE; },
      get RV(){ return RV; },
      get Rt(){ return Rt; },
      get S(){ return S; },
      get SEC(){ return SEC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHC(){ return SHC; },
      get SHN(){ return SHN; },
      get SHP(){ return SHP; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SW(){ return SW; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEALC(){ return TEALC; },
      get TEALT(){ return TEALT; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TN(){ return TN; },
      get TW(){ return TW; },
      get TmS(){ return TmS; },
      get U(){ return U; },
      get U2(){ return U2; },
      get UA(){ return UA; },
      get Ua(){ return Ua; },
      get Us(){ return Us; },
      get V1(){ return V1; },
      get V2(){ return V2; },
      get VF(){ return VF; },
      get WBN(){ return WBN; },
      get WBS(){ return WBS; },
      get WD(){ return WD; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get WOOD(){ return WOOD; },
      get WRS(){ return WRS; },
      get W_(){ return W_; },
      get Wf(){ return Wf; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get addP(){ return addP; },
      get agOut(){ return agOut; },
      get again_(){ return again_; },
      get allWrong(){ return allWrong; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get anN(){ return anN; },
      get angS(){ return angS; },
      get apS(){ return apS; },
      get apx(){ return apx; },
      get arcL(){ return arcL; },
      get arcP(){ return arcP; },
      get arcS(){ return arcS; },
      get areaP(){ return areaP; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get at0(){ return at0; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get barP(){ return barP; },
      get barS(){ return barS; },
      get bitsZ(){ return bitsZ; },
      get blend(){ return blend; },
      get bndE(){ return bndE; },
      get bndP(){ return bndP; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get brkE(){ return brkE; },
      get bugS(){ return bugS; },
      get buildSteps(){ return buildSteps; },
      get cK(){ return cK; },
      get cXY(){ return cXY; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get card1(){ return card1; },
      get card2(){ return card2; },
      get card3(){ return card3; },
      get card4(){ return card4; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chL(){ return chL; },
      get chalB(){ return chalB; },
      get chals1(){ return chals1; },
      get chals2(){ return chals2; },
      get chals3(){ return chals3; },
      get chals4(){ return chals4; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get ckS(){ return ckS; },
      get clamp(){ return clamp; },
      get clkS(){ return clkS; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt2(){ return cnt2; },
      get colE(){ return colE; },
      get ctxB(){ return ctxB; },
      get ctxS(){ return ctxS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutZ(){ return cutZ; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dgS(){ return dgS; },
      get dial(){ return dial; },
      get diskS(){ return diskS; },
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
      get edgL(){ return edgL; },
      get edgesC(){ return edgesC; },
      get elw(){ return elw; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fillE(){ return fillE; },
      get firstLive(){ return firstLive; },
      get flyD(){ return flyD; },
      get flyE(){ return flyE; },
      get frAsk(){ return frAsk; },
      get frD(){ return frD; },
      get frE(){ return frE; },
      get frM(){ return frM; },
      get frN(){ return frN; },
      get frWhy(){ return frWhy; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frcA(){ return frcA; },
      get fxD(){ return fxD; },
      get gBtn(){ return gBtn; },
      get gT(){ return gT; },
      get gapA(){ return gapA; },
      get gateS(){ return gateS; },
      get gcd(){ return gcd; },
      get goT(){ return goT; },
      get goodS(){ return goodS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get headA(){ return headA; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hitB(){ return hitB; },
      get hmNew(){ return hmNew; },
      get holdA(){ return holdA; },
      get hyp(){ return hyp; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kfQ(){ return kfQ; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lessC(){ return lessC; },
      get linE(){ return linE; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveT(){ return liveT; },
      get lnS(){ return lnS; },
      get lvN(){ return lvN; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midS(){ return midS; },
      get miniGraph(){ return miniGraph; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixE(){ return mixE; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkAf(){ return mkAf; },
      get mkB1(){ return mkB1; },
      get mkBa(){ return mkBa; },
      get mkBe(){ return mkBe; },
      get mkBg(){ return mkBg; },
      get mkBq(){ return mkBq; },
      get mkBr(){ return mkBr; },
      get mkEq(){ return mkEq; },
      get mkFm(){ return mkFm; },
      get mkGc(){ return mkGc; },
      get mkGs(){ return mkGs; },
      get mkGt(){ return mkGt; },
      get mkGw(){ return mkGw; },
      get mkMs(){ return mkMs; },
      get mkOn(){ return mkOn; },
      get mkWb(){ return mkWb; },
      get mkWc(){ return mkWc; },
      get mkWf(){ return mkWf; },
      get mkWr(){ return mkWr; },
      get money(){ return money; },
      get msV(){ return msV; },
      get msW(){ return msW; },
      get mxH(){ return mxH; },
      get nbC(){ return nbC; },
      get nearR(){ return nearR; },
      get needLive(){ return needLive; },
      get needZ(){ return needZ; },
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
      get nrm(){ return nrm; },
      get numA(){ return numA; },
      get numOn(){ return numOn; },
      get numV(){ return numV; },
      get obS(){ return obS; },
      get ofW(){ return ofW; },
      get okC(){ return okC; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onC(){ return onC; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get on_(){ return on_; },
      get oneC(){ return oneC; },
      get oneText(){ return oneText; },
      get openC(){ return openC; },
      get optsL(){ return optsL; },
      get outE(){ return outE; },
      get outT(){ return outT; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pA(){ return pA; },
      get pAf(){ return pAf; },
      get pB1(){ return pB1; },
      get pBa(){ return pBa; },
      get pBe(){ return pBe; },
      get pBg(){ return pBg; },
      get pBq(){ return pBq; },
      get pBr(){ return pBr; },
      get pGc(){ return pGc; },
      get pGs(){ return pGs; },
      get pGt(){ return pGt; },
      get pGw(){ return pGw; },
      get pLv1(){ return pLv1; },
      get pLv2(){ return pLv2; },
      get pLv3(){ return pLv3; },
      get pLv4(){ return pLv4; },
      get pMs(){ return pMs; },
      get pN(){ return pN; },
      get pOn(){ return pOn; },
      get pS(){ return pS; },
      get pT(){ return pT; },
      get pWb(){ return pWb; },
      get pWc(){ return pWc; },
      get pWf(){ return pWf; },
      get pWr(){ return pWr; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get perC(){ return perC; },
      get perS(){ return perS; },
      get perZ(){ return perZ; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get piU(){ return piU; },
      get pick(){ return pick; },
      get pickH(){ return pickH; },
      get pieceS(){ return pieceS; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get polar(){ return polar; },
      get polyD(){ return polyD; },
      get ptS(){ return ptS; },
      get ptsE(){ return ptsE; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rMin(){ return rMin; },
      get rad(){ return rad; },
      get radL(){ return radL; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rd0(){ return rd0; },
      get rd1(){ return rd1; },
      get rd2(){ return rd2; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rimS(){ return rimS; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get rollB(){ return rollB; },
      get rollZ(){ return rollZ; },
      get roomK(){ return roomK; },
      get ropeE(){ return ropeE; },
      get rotP(){ return rotP; },
      get roundP(){ return roundP; },
      get rowL(){ return rowL; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scoR(){ return scoR; },
      get score(){ return score; },
      get secB(){ return secB; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get segD(){ return segD; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideE(){ return sideE; },
      get sideW(){ return sideW; },
      get sidesC(){ return sidesC; },
      get signed(){ return signed; },
      get snapP(){ return snapP; },
      get sprS(){ return sprS; },
      get ssL(){ return ssL; },
      get ssNew(){ return ssNew; },
      get ssO(){ return ssO; },
      get ssR(){ return ssR; },
      get ssT(){ return ssT; },
      get stA(){ return stA; },
      get stOf(){ return stOf; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsAf(){ return stepsAf; },
      get stepsB1(){ return stepsB1; },
      get stepsBa(){ return stepsBa; },
      get stepsBe(){ return stepsBe; },
      get stepsBg(){ return stepsBg; },
      get stepsBq(){ return stepsBq; },
      get stepsBr(){ return stepsBr; },
      get stepsEq(){ return stepsEq; },
      get stepsFm(){ return stepsFm; },
      get stepsFor(){ return stepsFor; },
      get stepsGc(){ return stepsGc; },
      get stepsGs(){ return stepsGs; },
      get stepsGt(){ return stepsGt; },
      get stepsGw(){ return stepsGw; },
      get stepsMs(){ return stepsMs; },
      get stepsOn(){ return stepsOn; },
      get stepsWb(){ return stepsWb; },
      get stepsWc(){ return stepsWc; },
      get stepsWf(){ return stepsWf; },
      get stepsWr(){ return stepsWr; },
      get stopLive(){ return stopLive; },
      get stopS(){ return stopS; },
      get strR(){ return strR; },
      get sumS(){ return sumS; },
      get swA(){ return swA; },
      get swp(){ return swp; },
      get tabX(){ return tabX; },
      get tcE(){ return tcE; },
      get teamR(){ return teamR; },
      get the_(){ return the_; },
      get thumbD(){ return thumbD; },
      get ticks(){ return ticks; },
      get ticksS(){ return ticksS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tmS(){ return tmS; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get turnA(){ return turnA; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitW(){ return unitW; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waNew(){ return waNew; },
      get waT(){ return waT; },
      get wake(){ return wake; },
      get wedD(){ return wedD; },
      get wholeS(){ return wholeS; },
      get winOf(){ return winOf; },
      get wwNew(){ return wwNew; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);
ENG.we = (function(HOOK){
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
     WHAT IS ON THE EDGE?: settings
     ===================================================================== */
  const STORE = "mmt.whatIsOnTheEdge.v1";
  const STU = false;
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Walk the edge", 2:"Join two", 3:"Round the bends", 4:"Design studio" };
  const SET0 = { tab:1, lev:"mix", team:"one", num:true };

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


  /* ================= relate/edge.js: every perimeter is one line, bent (Stage 4 Length) =================
     After parts.js. A shape is Z = { P:[points, anticlockwise, y up], L:[side lengths], c:[class of each side] }: sides of the same class are equal,
     and get the same marks and the same colour. Side 0 lies on the ground from (0, 0).
       shapes     SHP(kind, lengths, turn) sq rect rhom para kite itri etri itrap trap reg5 reg6 reg8 · SHN its name, SHC which sides are equal, needZ how few lengths fix the perimeter
       rolling    rollZ(Z, t) the shape after t sides have come down (t = n is one full turn), exactly as a wheel rolls: each side keeps its length and is left behind on the ground · rollB the room that takes
       cards      a W by H card with bits cut out: cutZ({ W, H, C:[…] }) → sides with where each one goes when it is pushed out (to), or that it can’t be (left:true)
                  C: { t:"c", at:0…3, u:[…], v:[…] } a corner (0 bottom right, then anticlockwise) cut in steps · { t:"n", at:0…3 side, p, w, d } a notch · { t:"s", at, u, v } a straight snip
       frames     frE(box, bounds, o) fits a picture and keeps it to scale · mixE glides between two (a camera, so nothing changes length on its own)
       drawing    fillE, sideE (a side, its marks, its number outside), linE (pieces on the edge line), brkE a bracket under it (lo: its words never start to the left of this), ropeE a string, flyE a side on its way from the shape to the line
       squares    cells as "x,y": edgesC the sides of the edge, openC how many of a square’s sides are open, perC, okC can it be taken and leave one piece
     Colours: classes amber, blue, teal, pink. Purple is kept for curved edges (later phases). */
  const EL = ["#d97706", "#2563eb", "#0d9488", "#db2777"], ET = ["#b45309", "#1d4ed8", "#0f766e", "#be185d"], EH = "#d97706", EV = "#2563eb", ELF = "#db2777", ROPE = "#92400e", CARD = "#fff7ed";
  const hyp = (a, b) => Math.sqrt(Math.max(0, a * a - b * b)), rad = d => d * Math.PI / 180, addP = (p, q, k) => [p[0] + q[0] * (k == null ? 1 : k), p[1] + q[1] * (k == null ? 1 : k)];
  const SHN = { sq:"square", rect:"rectangle", rhom:"rhombus", para:"parallelogram", kite:"kite", itri:"isosceles triangle", etri:"equilateral triangle", itrap:"isosceles trapezium", trap:"trapezium", reg5:"regular pentagon", reg6:"regular hexagon", reg8:"regular octagon" };
  const SHC = { sq:[0, 0, 0, 0], rhom:[0, 0, 0, 0], rect:[0, 1, 0, 1], para:[0, 1, 0, 1], kite:[0, 1, 1, 0], itri:[0, 1, 1], etri:[0, 0, 0], itrap:[0, 1, 2, 1], trap:[0, 1, 2, 3], reg5:Array(5).fill(0), reg6:Array(6).fill(0), reg8:Array(8).fill(0) };
  const anN = n => /^(isos|equi|oct)/.test(n) ? `an ${n}` : `a ${n}`;
  /* A = one length for each class. ang: the angle at the bottom left corner, where a shape has a choice */
  function SHP(k, A, ang){
    const [a, b, c, d] = A, cl = SHC[k], th = rad(ang || 65); let P;
    if(k === "sq") P = [[0, 0], [a, 0], [a, a], [0, a]]; else if(k === "rect") P = [[0, 0], [a, 0], [a, b], [0, b]];
    else if(k === "rhom" || k === "para"){ const s = k === "rhom" ? a : b, w = [s * Math.cos(th), s * Math.sin(th)]; P = [[0, 0], [a, 0], [a + w[0], w[1]], w]; }
    else if(k === "kite"){ const al = rad(ang || 96), D = [a * Math.cos(al), a * Math.sin(al)], M = [(a + D[0]) / 2, D[1] / 2], m = Math.hypot(...M), g = hyp(b, a * Math.sin(al / 2)); P = [[0, 0], [a, 0], [M[0] + M[0] / m * g, M[1] + M[1] / m * g], D]; }
    else if(k === "itri") P = [[0, 0], [a, 0], [a / 2, hyp(b, a / 2)]];
    else if(k === "itrap"){ const x = (a - c) / 2, h = hyp(b, x); P = [[0, 0], [a, 0], [a - x, h], [x, h]]; }
    else if(k === "trap"){ const p = a - c, x = (d * d - b * b + p * p) / (2 * p), h = hyp(d, x); P = [[0, 0], [a, 0], [x + c, h], [x, h]]; }
    else { const n = cl.length, e = 2 * Math.PI / n; P = [[0, 0]]; for(let i = 0; i < n - 1; i++) P.push(addP(P[i], [Math.cos(e * i), Math.sin(e * i)], a)); }
    return { k, P, c:cl, L:cl.map(i => A[i]), A:A.slice() };
  }
  /* can those lengths be drawn, and does the shape look like what it is called? */
  function goodS(k, A){ const [a, b, c, d] = A; if(A.some(v => !(v > 0))) return false; if(k === "rect" || k === "para") return a !== b; if(k === "kite") return b !== a && b > a * .78; if(k === "itri") return a !== b && b > a * .56; if(k === "itrap") return a > c && hyp(b, (a - c) / 2) > b * .55 && b !== a && b !== c; if(k === "trap"){ const p = a - c; if(p <= 0 || b + d <= p || Math.abs(b - d) >= p) return false; const x = (d * d - b * b + p * p) / (2 * p); return x >= -1e-9 && x <= p + 1e-9 && hyp(d, x) > 1.6 && new Set(A).size === 4; } return true; }
  const perZ = Z => r6(Z.L.reduce((a, b) => a + b, 0)), needZ = k => new Set(SHC[k]).size;
  /* ---- rolling ---- */
  const rotP = (p, o, a) => { const x = p[0] - o[0], y = p[1] - o[1], c = Math.cos(a), s = Math.sin(a); return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
  const headA = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  function rollZ(Z, t){
    const n = Z.P.length, i = Math.min(n, Math.floor(t + 1e-9)), f = clamp(t - i, 0, 1), j = i % n, at = v => Z.P[(v + n) % n]; let S0 = 0; for(let m = 0; m < i; m++) S0 += Z.L[m % n];
    const h = headA(at(j), at(j + 1)), A = at(j); let P = Z.P.map(p => { const q = rotP(p, A, -h); return [q[0] - A[0] + S0, q[1] - A[1]]; });
    if(f > 0){ const o = [S0 + Z.L[j], 0]; let ex = headA(at(j + 1), at(j + 2)) - h; while(ex <= 0) ex += 2 * Math.PI; while(ex > 2 * Math.PI) ex -= 2 * Math.PI; P = P.map(p => rotP(p, o, -ex * f)); }
    return P;
  }
  const ROB = new Map();
  function rollB(Z){ const key = JSON.stringify(Z.P); let r = ROB.get(key); if(r) return r; r = { x0:0, x1:perZ(Z), y0:0, y1:0 }; const n = Z.P.length; for(let i = 0; i <= n * 6; i++) rollZ(Z, i / 6).forEach(p => { r.x0 = Math.min(r.x0, p[0]); r.x1 = Math.max(r.x1, p[0]); r.y1 = Math.max(r.y1, p[1]); }); if(ROB.size > 60) ROB.clear(); ROB.set(key, r); return r; }
  const bndP = P => ({ x0:Math.min(...P.map(p => p[0])), x1:Math.max(...P.map(p => p[0])), y0:Math.min(...P.map(p => p[1])), y1:Math.max(...P.map(p => p[1])) });

  /* ---- a card with bits cut out ---- */
  const DV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function cutZ(q){
    const { W, H } = q, C = q.C || [], S_ = [], V0 = [[0, 0], [W, 0], [W, H], [0, H]], len = [W, H, W, H], sum = A => A.reduce((a, b) => a + b, 0);
    const cor = at => C.findIndex(c => (c.t === "c" || c.t === "s") && c.at === at), use = at => { const i = cor(at); if(i < 0) return [0, 0]; const c = C[i]; return c.t === "s" ? [c.u, c.v] : [sum(c.u), sum(c.v)]; };   // [along the side coming in, along the side going out]
    for(let s = 0; s < 4; s++){
      const d = DV[s], n = DV[(s + 1) % 4], a = use((s + 3) % 4)[1], z = use(s)[0], from = addP(V0[s], d, a), o = s % 2 ? "v" : "h"; let p = from, x = a;
      const put = (dir, l, e) => { if(l <= 1e-9) return; const q2 = addP(p, dir, l); S_.push(Object.assign({ p, q:q2, len:r6(l) }, e)); p = q2; };
      C.map((c, i) => [c, i]).filter(([c]) => c.t === "n" && c.at === s).sort((u, v) => u[0].p - v[0].p).forEach(([c, i]) => { put(d, c.p - x, { o, on:true, s }); put(n, c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); const f = p; put(d, c.w, { o, cut:i, to:[addP(f, n, -c.d), addP(addP(f, d, c.w), n, -c.d)], s }); put([-n[0], -n[1]], c.d, { o:o === "h" ? "v" : "h", left:true, cut:i }); x = c.p + c.w; });
      put(d, len[s] - z - x, { o, on:true, s }); const i = cor(s); if(i < 0) continue; const c = C[i], K = V0[(s + 1) % 4];
      if(c.t === "s"){ const q2 = addP(K, n, c.v); S_.push({ p, q:q2, len:r6(Math.hypot(c.u, c.v)), o:"s", cut:i, gone:[c.u, c.v] }); p = q2; }
      else { let dn = 0, dd = 0; const tu = sum(c.u); c.u.forEach((u, j) => { const f = p; put(n, c.v[j], { o:o === "h" ? "v" : "h", cut:i, to:[addP(f, d, tu - dd), addP(addP(f, n, c.v[j]), d, tu - dd)], s:(s + 1) % 4 }); dn += c.v[j]; const g = p; put(d, u, { o, cut:i, to:[addP(g, n, -dn), addP(addP(g, d, u), n, -dn)], s }); dd += u; }); }
    }
    return { W, H, S:S_, P:S_.map(z => z.p), per:r6(S_.reduce((a, z) => a + z.len, 0)), box:2 * (W + H), ext:r6(2 * sum(C.filter(c => c.t === "n").map(c => c.d))), area:areaP(S_.map(z => z.p)) };
  }
  const areaP = P => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return r6(Math.abs(a) / 2); };
  /* the bits that come out, as outlines */
  function bitsZ(q){ const V0 = [[0, 0], [q.W, 0], [q.W, q.H], [0, q.H]]; return (q.C || []).map(c => { const d = DV[c.at], n = DV[(c.at + 1) % 4], K = V0[(c.at + 1) % 4]; if(c.t === "n"){ const a = addP(V0[c.at], d, c.p), b = addP(a, d, c.w); return [a, b, addP(b, n, c.d), addP(a, n, c.d)]; } if(c.t === "s") return [addP(K, d, -c.u), K, addP(K, n, c.v)]; const tu = c.u.reduce((a, b) => a + b, 0); let p = addP(K, d, -tu); const O_ = [p]; c.u.forEach((u, j) => { p = addP(p, n, c.v[j]); O_.push(p); p = addP(p, d, u); O_.push(p); }); O_.push(K); return O_; }); }

  /* ---- frames ---- */
  const frM = (s, ox, oy) => ({ s, ox, oy, X:x => ox + s * x, Y:y => oy - s * y, P:p => [ox + s * p[0], oy - s * p[1]], ix:x => (x - ox) / s, iy:y => (oy - y) / s });
  /* o = { l, r, t, b room kept for words, max the biggest one unit can be, foot:true stand it at the bottom } */
  function frE(b, B, o){ o = o || {}; const l = o.l || 0, r = o.r || 0, t = o.t || 0, z = o.b || 0, w = Math.max(20, b.w - l - r), h = Math.max(20, b.h - t - z), bw = B.x1 - B.x0 || 1, bh = B.y1 - B.y0 || 1, s = Math.min(w / bw, h / bh, o.max || 1e9), sy = h - bh * s; return frM(s, b.x + l + (w - bw * s) / 2 - B.x0 * s, b.y + t + h - (o.foot ? Math.min(sy, sy * (o.foot === true ? 0 : o.foot)) : sy / 2) + B.y0 * s); }
  const mixE = (A, B, t) => t <= 0 ? A : t >= 1 ? B : frM(lerp(A.s, B.s, t), lerp(A.ox, B.ox, t), lerp(A.oy, B.oy, t));

  /* ---- drawing ---- */
  const fillE = (sp, key, F, P, o) => { o = o || {}; const Q = P.map(F.P); sp.push(pgS(key, Q, { fill:o.f || CARD, c:o.c || "none", sw:o.sw || 1.5, dash:o.dash, o:o.o == null ? 1 : o.o, z:o.z || 0 })); };
  const elw = () => Math.max(3.4, G.u * .27);
  const ticksS = (p, q, n, c, w) => { if(!n) return ""; const d = unit2(p, q), m = lerp2(p, q, .5), g = G.u * .34, l = G.u * .46; let h = ""; for(let i = 0; i < n; i++){ const k = (i - (n - 1) / 2) * g, x = m[0] + d[0] * k, y = m[1] + d[1] * k; h += `M${f1(x - d[1] * l)} ${f1(y + d[0] * l)}L${f1(x + d[1] * l)} ${f1(y - d[0] * l)}`; } return `<path d="${h}" stroke="${c || COL.ink}" stroke-width="${f1(w || Math.max(2, G.u * .13))}" stroke-linecap="round" fill="none"/>`; };
  /* a side: p, q on the screen. o = { c, n ticks, h its number, hc colour of the number, side 1 or −1 (which side its number goes), o, sw, dash, ro how much of the number shows, gap further off the line (a dot to drag sits on it) } */
  function sideE(sp, key, p, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .01) return; const sw = o.sw || elw(); sp.push(Object.assign(lnS(key, p, q, o.c, { sw, dash:o.dash, o:op, z:o.z == null ? 2 : o.z }))); if(o.n) sp.push(rawS(key + "k", ticksS(p, q, o.n), { z:3, o:op * (o.no == null ? 1 : o.no) }));
    if(o.h && (o.ro == null || o.ro > .02)){ const d = unit2(p, q), s = o.side || 1, nx = d[1] * s, ny = -d[0] * s, fs = o.fs || u * 1.12, w = txW(o.h, fs) / 2, g = sw / 2 + u * (o.n ? .62 : .34) + (o.gap || 0), off = Math.abs(nx) * w + Math.abs(ny) * fs * .42 + g, at = (t, k) => { const m = lerp2(p, q, t), z = k * off; return { x:m[0] + nx * z, y:m[1] + ny * z + fs * .35 }; }, A = [at(.5, 1), at(.36, 1), at(.64, 1)]; if(o.in !== false) A.push(at(.5, -1), at(.35, -1), at(.65, -1)); A.forEach((a, i) => { a.pen = i > 2 ? 6 : i ? 1 : 0; });
      sp.push(txS(key + "t", A[0].x, A[0].y, o.h, { fs, c:o.hc || o.c, alts:A.slice(1), pri:o.pri || 6, o:op * (o.ro == null ? 1 : o.ro), z:4, own:!!o.own, fix:!!o.fix })); }
  }
  /* pieces laid on the line. T = [{ x, l, c, h, n, o }] in units from 0; y the height of the line on the screen */
  function linE(sp, key, F, y, T, o){
    o = o || {}; const u = G.u, sw = o.sw || Math.max(7, u * .5), fs = o.fs || u; T.forEach((z, i) => { const op = z.o == null ? 1 : z.o; if(op <= .01) return; const x0 = F.X(z.x), x1 = F.X(z.x + z.l), yy = y - (z.up || 0); sp.push(rawS(key + i, `<rect x="${f1(x0)}" y="${f1(yy - sw / 2)}" width="${f1(Math.max(1, x1 - x0))}" height="${f1(sw)}" fill="${z.c}" stroke="#fff" stroke-width="1.6"/>` + (z.n ? ticksS([x0, yy], [x1, yy], z.n, "#fff", Math.max(1.8, u * .11)).replace(/<path/, `<path transform="translate(0 0)"`) : ""), { z:2, o:op, lines:[{ x1:x0, y1:yy, x2:x1, y2:yy }] }));
      if(z.h){ const w = txW(z.h, fs), f = Math.min(1, (x1 - x0 + fs * .5) / Math.max(1, w)); if(f > .62) sp.push(txS(key + "t" + i, (x0 + x1) / 2, yy + sw / 2 + fs * (.95 + (z.dn || 0)), z.h, { fs:fs * Math.min(1, f), c:z.hc || z.c, fix:true, own:true, o:op * (z.ho == null ? 1 : z.ho), z:4 })); } });
  }
  const brkE = (sp, key, F, y, a, b, h, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, x0 = F.X(a) + 2, x1 = F.X(b) - 2, d = o.up ? -1 : 1, g = u * .42 * d, m = (x0 + x1) / 2; sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(y)}V${f1(y + g)}H${f1(x1)}V${f1(y)}M${f1(m)} ${f1(y + g)}V${f1(y + g * 1.9)}" stroke="${o.c || COL.muted}" stroke-width="2" fill="none"/>`, { z:2, o:op })); if(h) sp.push(txS(key + "t", o.lo == null ? m : Math.max(m, o.lo + txW(h, o.fs || u * 1.05) / 2), o.up ? y + g * 1.9 - u * .3 : y + g * 1.9 + u * 1.02, h, { fs:o.fs || u * 1.05, c:o.c || COL.ink, fix:true, own:true, o:op, z:4 })); };
  /* a string round a shape, or straight: dashes that look twisted */
  const ropeE = (sp, key, Q, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const w = Math.max(3, G.u * .24), d = Q.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("") + (o.shut ? "Z" : ""); sp.push(rawS(key, `<path d="${d}" stroke="${ROPE}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#fcd9a8" stroke-width="${f1(w * .42)}" stroke-dasharray="${f1(w * 1.1)} ${f1(w * 1.3)}" fill="none" stroke-linejoin="round"/>`, { z:o.z == null ? 1 : o.z, o:op, lines:Q.map((p, i) => i || o.shut ? { x1:Q[(i || Q.length) - 1][0], y1:Q[(i || Q.length) - 1][1], x2:p[0], y2:p[1] } : null).filter(Boolean) })); };
  /* side i of a shape on its way to its place on the line: it slides and turns, and keeps its length. Screen points in, screen points out */
  function flyE(p, q, x, y, t){ if(t <= 0) return [p, q]; const L = dist(p, q), a = Math.atan2(q[1] - p[1], q[0] - p[0]), m = lerp2(p, q, .5), e = [x + L / 2, y], c = lerp2(m, e, t); let b = a; while(b > Math.PI / 2 + 1e-9) b -= Math.PI; while(b < -Math.PI / 2 - 1e-9) b += Math.PI; const g = b * (1 - t), f = [Math.cos(g) * L / 2, Math.sin(g) * L / 2]; return [[c[0] - f[0], c[1] - f[1]], [c[0] + f[0], c[1] + f[1]]]; }

  /* ---- unit squares ---- */
  const cK = (x, y) => x + "," + y, cXY = k => k.split(",").map(Number), N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], nbC = (T, k) => { const [x, y] = cXY(k); return N4.filter(d => T.has(cK(x + d[0], y + d[1]))).length; }, openC = (T, k) => 4 - nbC(T, k), perC = T => [...T].reduce((a, k) => a + openC(T, k), 0);
  const oneC = T => { const A = [...T]; if(!A.length) return true; const S0 = new Set([A[0]]), Q = [A[0]]; while(Q.length){ const [x, y] = cXY(Q.pop()); N4.forEach(d => { const k = cK(x + d[0], y + d[1]); if(T.has(k) && !S0.has(k)){ S0.add(k); Q.push(k); } }); } return S0.size === T.size; };
  const lessC = (T, k) => { const U = new Set(T); U.delete(k); return U; }, okC = (T, k) => T.has(k) && T.size > 1 && openC(T, k) > 0 && oneC(lessC(T, k));
  /* the four sides of a square, each as [p, q], anticlockwise from the bottom; and which are part of the edge */
  const sidesC = k => { const [x, y] = cXY(k); return [[[x, y], [x + 1, y], [0, -1]], [[x + 1, y], [x + 1, y + 1], [1, 0]], [[x + 1, y + 1], [x, y + 1], [0, 1]], [[x, y + 1], [x, y], [-1, 0]]]; }, edgesC = T => { const O_ = []; T.forEach(k => { const [x, y] = cXY(k); sidesC(k).forEach(s => { if(!T.has(cK(x + s[2][0], y + s[2][1]))) O_.push([s[0], s[1], k]); }); }); return O_; };


  /* ================= relate/disc.js: circles, their parts, and pieces cut from them (Stage 4 Length) =================
     After edge.js. A place on a circle is a heading in degrees, anticlockwise from the right; the centre is (0, 0) unless it says otherwise.
       places     onC(a, r, c) the point at heading a · swp(a, b) how far round from a to b, anticlockwise, 0 to 360 · gapA(a, b) the smaller way, 0 to 180 · chL(d, r) the length of a chord that takes d degrees
       edges      an edge is a list of parts, in order round the shape: LN(p, q, name) a straight part, AC(c, r, a0, a1, name) an arc (a1 < a0 goes clockwise: a hollow edge)
                  PCE({ k, r, a, o, … }) → { E:the parts, J:joins that are no longer on the edge, S:how much of it is straight }
                  k: sec a sector · seg a segment · wip part of a ring · bit a semicircle with a semicircle bitten out · win a rectangle and a semicircle · con a triangle and a semicircle · trk two semicircles and a rectangle · qsq a square and a quadrant
       drawing    diskS a circle · arcS an arc · wedD, segD a sector or segment shaded · rimS a point on the circle with its letter outside it (out: further out, when a dot to drag sits on the point · turn: radians clockwise, to keep clear of the letter next to it) · pieceS a piece with its edge · flyD a part of the edge on its way to the line: an arc straightens and keeps its length · thumbD a small picture
     Colours are roles: a radius is blue, any other straight edge amber, an arc purple, a join grey and dotted. */
  const RADC = "#2563eb", RADT = "#1d4ed8", CHC = "#d97706", CHT = "#b45309", ARC = "#7c3aed", ARCT = "#6d28d9", PCF = "#f5f3ff", JNC = "#94a3b8", DGR = Math.PI / 180;
  const onC = (a, r, c) => [(c ? c[0] : 0) + r * Math.cos(a * DGR), (c ? c[1] : 0) + r * Math.sin(a * DGR)], nrm = a => ((a % 360) + 360) % 360, swp = (a, b) => nrm(b - a), gapA = (a, b) => { const d = swp(a, b); return d > 180 ? 360 - d : d; }, chL = (d, r) => 2 * r * Math.sin(d * DGR / 2), hdg = (x, y) => nrm(Math.atan2(y, x) / DGR);
  const arcP = (c, r, a0, a1) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), P = []; for(let i = 0; i <= n; i++) P.push(onC(a0 + (a1 - a0) * i / n, r, c)); return P; };
  const LN = (p, q, n) => ({ t:"l", p, q, n, len:Math.hypot(q[0] - p[0], q[1] - p[1]) }), AC = (c, r, a0, a1, n) => ({ t:"a", c, r, a0, a1, n:n || "arc", len:r * Math.abs(a1 - a0) * DGR }), ptsE = e => e.t === "l" ? [e.p, e.q] : arcP(e.c, e.r, e.a0, e.a1), outE = E => { const P = []; E.forEach(e => { ptsE(e).forEach((p, i) => { if(!P.length || i > 0 || Math.hypot(P[P.length - 1][0] - p[0], P[P.length - 1][1] - p[1]) > 1e-6) P.push(p); }); }); return P; };
  function PCE(z){
    const { k, r } = z, a = z.a, o = z.o || 0, C = [0, 0]; let E, J = [];
    if(k === "sec"){ const A = onC(o, r), B = onC(o + a, r); E = [LN(C, A, "radius"), AC(C, r, o, o + a), LN(B, C, "radius")]; }
    else if(k === "seg"){ const A = onC(o, r), B = onC(o + a, r); E = [AC(C, r, o, o + a), LN(B, A, Math.abs(a - 180) < 1e-6 ? "diameter" : "chord")]; }
    else if(k === "wip"){ const i = z.i; E = [AC(C, r, o, o + a, "outer arc"), LN(onC(o + a, r), onC(o + a, i), "straight"), AC(C, i, o + a, o, "inner arc"), LN(onC(o, i), onC(o, r), "straight")]; }
    else if(k === "bit"){ const h = r / 2; E = [LN(onC(o + 180, r), C, "radius"), AC(onC(o, h), h, o + 180, o, "inner arc"), AC(C, r, o, o + 180, "outer arc")]; }
    else if(k === "win"){ const h = z.h; E = [LN([-r, -h], [r, -h], "straight"), LN([r, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [-r, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "con"){ const h = Math.sqrt(z.s * z.s - r * r); E = [LN([0, -h], [r, 0], "straight"), AC(C, r, 0, 180), LN([-r, 0], [0, -h], "straight")]; J = [LN([-r, 0], [r, 0], "join")]; }
    else if(k === "trk"){ const w = z.w / 2; E = [LN([-w, -r], [w, -r], "straight"), AC([w, 0], r, -90, 90), LN([w, r], [-w, r], "straight"), AC([-w, 0], r, 90, 270)]; J = [LN([w, -r], [w, r], "join"), LN([-w, r], [-w, -r], "join")]; }
    else { E = [LN([-r, 0], [0, 0], "straight"), LN([0, 0], [r, 0], "radius"), AC(C, r, 0, 90), LN([0, r], [-r, r], "straight"), LN([-r, r], [-r, 0], "straight")]; J = [LN([0, 0], [0, r], "join")]; }
    return { E, J, S:r6(E.reduce((s, e) => s + (e.t === "l" ? e.len : 0), 0)), A:E.reduce((s, e) => s + (e.t === "a" ? e.len : 0), 0) };
  }
  const bndE = E => { const P = outE(E), X = P.map(p => p[0]), Y = P.map(p => p[1]); return { x0:Math.min(...X), x1:Math.max(...X), y0:Math.min(...Y), y1:Math.max(...Y) }; }, colE = e => e.t === "a" ? ARC : /^radius/.test(e.n) ? RADC : CHC, tcE = e => e.t === "a" ? ARCT : /^radius/.test(e.n) ? RADT : CHT;

  /* ---------------- drawing ---------------- */
  const diskS = (sp, key, F, c, r, o) => { o = o || {}; const p = F.P(c); sp.push({ t:"cir", k:key, x:p[0], y:p[1], r:r * F.s, fill:o.f || "none", c:o.c || COL.line, sw:o.sw || 2.6, dash:o.dash, o:o.o == null ? 1 : o.o, z:o.z == null ? 1 : o.z }); };
  const arcS = (sp, key, F, c, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(plS(key, arcP(c, r, a0, a1).map(F.P), o.c || ARC, { sw:o.sw || elw(), dash:o.dash, o:op, z:o.z || 2, soft:o.soft })); };
  const wedD = (sp, key, F, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(rawS(key, polyD([[0, 0]].concat(arcP([0, 0], r, a0, a1)).map(F.P), o.f || "#dbeafe"), { o:op, z:0 })); };
  const segD = (sp, key, F, r, a0, a1, o) => { o = o || {}; const op = o.o == null ? 1 : o.o; if(op > .01 && Math.abs(a1 - a0) > .2) sp.push(rawS(key, polyD(arcP([0, 0], r, a0, a1).map(F.P), o.f || "#fde68a"), { o:op, z:0 })); };
  const polyD = (P, f, s, w) => `<path d="${P.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("")}Z" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w || 2}" stroke-linejoin="round"` : ""}/>`;
  /* a point on the circle, with its letter just outside */
  function rimS(sp, key, F, a, r, name, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, p = F.P(onC(a, r)), fs = o.fs || u * 1.12, d = [Math.cos(a * DGR), -Math.sin(a * DGR)], at = (g, t) => { const h = (t || 0) + (o.turn || 0), c = Math.cos(h), s = Math.sin(h), e = [d[0] * c - d[1] * s, d[0] * s + d[1] * c]; return { x:p[0] + e[0] * g, y:p[1] + e[1] * g + fs * .36 }; };
    if(o.dot !== false) sp.push(dotS(key, p, COL.ink, u * .26, { o:op })); if(name){ const g = fs * .62 + u * (o.out || .55), q = at(g); sp.push(txS(key + "t", q.x, q.y, name, { fs, c:o.c || COL.ink, alts:[at(g, .5), at(g, -.5), at(g * 1.35), at(g, .85), at(g, -.85), at(g * 1.75)], pri:4, o:op })); }
  }
  /* the centre: O sits on the side where nothing is drawn. busy: the headings of the lines that leave it */
  function midS(sp, F, busy, o){ o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const u = G.u, p = F.P(o.c || [0, 0]), fs = u * 1.08, g = u * .95, B = busy || [], at = a => ({ x:p[0] + Math.cos(a * DGR) * g, y:p[1] - Math.sin(a * DGR) * g + fs * .36 }); let best = 225, m = -1; for(let a = 0; a < 360; a += 15){ const d = B.length ? Math.min(...B.map(b => gapA(a, b))) : 180 - gapA(a, 225), v = Math.min(d, 75) - gapA(a, 225) * .02; if(v > m){ m = v; best = a; } } const q = at(best); sp.push(dotS((o.k || "O") + "d", p, COL.ink, u * .24, { o:op }), txS((o.k || "O") + "t", q.x, q.y, o.name || "O", { fs, c:o.tc || COL.ink, alts:[at(best + 40), at(best - 40), at(best + 90)], pri:4, o:op })); }
  /* a straight part and its number. side: 1 to the left of p → q, −1 to the right */
  function barS(sp, key, F, p, q, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const P = F.P(p), Q = F.P(q), u = G.u; sp.push(lnS(key, P, Q, o.c || CHC, { sw:o.sw || elw(), dash:o.dash, o:op, z:o.z || 2 }));
    if(o.h){ const d = unit2(P, Q), fs = o.fs || u * 1.05, w = txW(o.h, fs, o.cls) / 2, at = (t, s) => { const m = lerp2(P, Q, t), n = [d[1] * s, -d[0] * s], g = u * .42 + Math.abs(n[0]) * w + Math.abs(n[1]) * fs * .5; return { x:m[0] + n[0] * g, y:m[1] + n[1] * g + fs * .36 }; }, s = o.side || 1, A = [at(.5, s), at(.5, -s), at(.36, s), at(.64, s), at(.36, -s), at(.64, -s)]; sp.push(txS(key + "h", A[0].x, A[0].y, o.h, { fs, cls:o.cls || "mt", c:o.tc || CHT, alts:A.slice(1), pri:o.pri || 4, o:op * (o.ho == null ? 1 : o.ho) })); }
  }
  /* a piece and its edge. o = { f fill, lab(e, i) → [words, how much of them, colour], hide(i) this part has gone, lift [dx, dy] in units, pl 0–1 how plain its edge still is } */
  function pieceS(sp, key, F, Z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const L = o.lift || [0, 0], M = p => F.P([p[0] + L[0], p[1] + L[1]]), F2 = { s:F.s, P:M, X:F.X, Y:F.Y }, u = G.u; sp.push(rawS(key + "f", polyD(outE(Z.E).map(M), o.f || PCF), { o:op * (o.fo == null ? 1 : o.fo), z:0 }));
    (Z.J || []).forEach((e, i) => { if(o.jo > .01) sp.push(lnS(key + "j" + i, M(e.p), M(e.q), JNC, { sw:2.2, dash:"3 5", o:op * o.jo, z:1 })); });
    Z.E.forEach((e, i) => {
      const g = o.hide ? o.hide(i) : 0, l = o.lab ? o.lab(e, i) : null, kc = o.pl > .01 ? mixC(colE(e), COL.line, o.pl) : colE(e); if(g > .02) sp.push(plS(key + "g" + i, ptsE(e).map(M), COL.faint, { sw:2, dash:"5 5", o:op * g, z:1, soft:true })); if(g >= .98) return;
      if(e.t === "l") barS(sp, key + i, F2, e.p, e.q, { c:kc, o:op * (1 - g), h:l && l[0], ho:l ? l[1] : 0, tc:l && l[2] || tcE(e), side:o.side || 1, cls:l && l[3] });
      else { sp.push(plS(key + i, ptsE(e).map(M), kc, { sw:elw(), o:op * (1 - g), z:2 })); if(l && l[1] > .01){ const m = (e.a0 + e.a1) / 2, inn = e.a1 < e.a0, fs = u * 1.0, w = txW(l[0], fs, l[3]) / 2, at = (h, s) => { const p = M(onC(h, e.r, e.c)), d = [Math.cos(h * DGR) * s, -Math.sin(h * DGR) * s], z = u * .5 + Math.abs(d[0]) * w + Math.abs(d[1]) * fs * .55; return { x:p[0] + d[0] * z, y:p[1] + d[1] * z + fs * .36 }; }, q = Math.min(24, Math.abs(e.a1 - e.a0) * .2), s = inn ? -1 : 1, A = [at(m, s), at(m + q, s), at(m - q, s), at(m, -s)]; sp.push(txS(key + i + "h", A[0].x, A[0].y, l[0], { fs, cls:l[3] || "mt", c:l[2] || tcE(e), alts:A.slice(1), pri:4, o:op * (1 - g) * l[1] })); } }
    });
  }
  /* part e of an edge, t of the way to the line at height y, where it starts at x (screen points). It never changes length: an arc uncurls as it goes */
  function flyD(F, e, x, y, t, lift){
    const M = p => F.P(lift ? [p[0] + lift[0], p[1] + lift[1]] : p), L = e.len * F.s, m = (e.a0 + e.a1) / 2, up = e.t === "a" && e.a1 < e.a0 ? -1 : 1; let c, h, k;
    if(e.t === "l"){ const p = M(e.p), q = M(e.q); c = lerp2(p, q, .5); h = Math.atan2(q[1] - p[1], q[0] - p[0]); k = 0; } else { c = M(onC(m, e.r, e.c)); h = Math.atan2(-Math.cos(m * DGR) * up, -Math.sin(m * DGR) * up); k = -up / (e.r * F.s); }
    while(h > Math.PI / 2 + 1e-9){ h -= Math.PI; k = -k; } while(h < -Math.PI / 2 - 1e-9){ h += Math.PI; k = -k; }
    const q = lerp2(c, [x + L / 2, y], t), g = h * (1 - t), kk = k * (1 - t), n = e.t === "l" || t >= 1 ? 1 : 40, P = []; for(let i = 0; i <= n; i++){ const s = (i / n - .5) * L; P.push(Math.abs(kk * L) < 1e-4 ? [q[0] + Math.cos(g) * s, q[1] + Math.sin(g) * s] : [q[0] + (Math.sin(g + kk * s) - Math.sin(g)) / kk, q[1] - (Math.cos(g + kk * s) - Math.cos(g)) / kk]); } return P;
  }
  /* a small picture of a piece, to choose from */
  function thumbD(z, o){ o = o || {}; const W = 104, H = 78, Z = PCE(z), full = o.ring && ["sec", "seg", "bit"].includes(z.k), B = full ? { x0:-z.r, x1:z.r, y0:-z.r, y1:z.r } : bndE(Z.E), s = Math.min((W - 14) / (B.x1 - B.x0), (H - 12) / (B.y1 - B.y0)), f = p => [W / 2 + (p[0] - (B.x0 + B.x1) / 2) * s, H / 2 - (p[1] - (B.y0 + B.y1) / 2) * s]; let h = ""; if(full){ const c = f([0, 0]); h += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(z.r * s)}" fill="none" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="4 4"/>`; } h += polyD(outE(Z.E).map(f), PCF); (Z.J || []).forEach(e => { const p = f(e.p), q = f(e.q); h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${JNC}" stroke-width="1.6" stroke-dasharray="3 4"/>`; }); Z.E.forEach(e => { h += `<path d="${ptsE(e).map(f).map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("")}" fill="none" stroke="${o.plain ? "#334155" : colE(e)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`; }); return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${h}</svg>`; }


  /* ================= relate/joins.js: shapes made of two shapes, and a walk round the edge (Stage 4 Length) =================
     After edge.js and disc.js. A shape is its edge, in order round it (LN and AC from disc.js), and what is inside.
       shapes     JN(z) → { E the edge · J the joins, which nobody walks along · F the two shapes, as corners to fill · C a piece that has been cut out }
                  z.k: sec a sector { r, a, o where it starts } · sem a semicircle { d } · qua a quarter circle { r } · win a rectangle with a semicircle on top { w, h } · bit the same semicircle cut out of it { w, h } · con a triangle with a semicircle on it { r, s } · qsq a square and a quarter circle { r }
                       trk two straights and two half circles { w a straight, d across } · rrc a rectangle with round corners { w, h, r } · two semicircles in a row { p:[diameters] } · dsg any two shapes { a, w, h, b, e, i which side, cut, fl turned over }
                  rec, tri (equal sides), sem and qua can be a or b of dsg; sdJ(z) its straight sides · okJ(z) does the cut-out fit?
       lengths    each part has v, its length as { n, k }: n + kπ · smV(E) all of them · nmV(v) a number · txV(v, u) "6π + 12 cm" · bxJ(Z) the room it needs
       walking    onE(E, s) → { p, h, i } a place s along the edge, the heading there, and which part it is · tmE(E) when each part is walked, and when it lands · antS an ant, seen from above
       the line   frJ(b, B, C, o) the picture above and the line below it (the picture can be bigger, up to 2.2 times: W.sl is the scale of the line. o.free: as big as it fits · o.l, o.r: room beside the line for a name and a total) · lnJ the parts laid end to end · flyJ a part on its way down
     Colours are roles, as in disc.js: a radius is blue, any other straight edge amber, an arc purple, a join grey and dotted. */
  const kV = k => ({ n:0, k:r6(k) }), nV_ = n => ({ n:r6(n), k:0 }), adV = (a, b) => ({ n:r6(a.n + b.n), k:r6(a.k + b.k) }), nmV = v => v.n + v.k * Math.PI, smV = E => E.reduce((s, e) => adV(s, e.v), { n:0, k:0 });
  const pV = k => `${Math.abs(k - 1) < 1e-6 ? "" : vs(k)}π`, txV = (v, u) => `${v.k && v.n ? `${pV(v.k)} + ${vs(v.n)}` : v.k ? pV(v.k) : vs(v.n)}${u ? ` ${u}` : ""}`;
  const LNv = (p, q, n, v) => { const e = LN(p, q, n); e.v = nV_(v == null ? e.len : v); return e; }, ACv = (c, r, a0, a1, n) => { const e = AC(c, r, a0, a1, n); e.v = kV(r * Math.abs(a1 - a0) / 180); return e; };
  const TR3 = Math.sqrt(3) / 2;
  function JN(z){
    const k = z.k, C = [0, 0]; let E, J = [], F = null, X = null;
    if(k === "sec"){ const o = z.o || 0, r = z.r, A = onC(o, r), B = onC(o + z.a, r); E = [LNv(C, A, "radius", r), ACv(C, r, o, o + z.a), LNv(B, C, "radius", r)]; }
    else if(k === "sem"){ const r = z.d / 2; E = [LNv([-r, 0], [r, 0], "diameter", z.d), ACv(C, r, 0, 180)]; }
    else if(k === "qua"){ const r = z.r; E = [LNv(C, [r, 0], "radius", r), ACv(C, r, 0, 90), LNv([0, r], C, "radius", r)]; }
    else if(k === "win"){ const r = z.w / 2, h = z.h; E = [LNv([-r, -h], [r, -h], "straight", z.w), LNv([r, -h], [r, 0], "straight", h), ACv(C, r, 0, 180), LNv([-r, 0], [-r, -h], "straight", h)]; J = [LNv([-r, 0], [r, 0], "join", z.w)]; F = [[[-r, -h], [r, -h], [r, 0], [-r, 0]], arcP(C, r, 0, 180)]; }
    else if(k === "bit"){ const r = z.w / 2, h = z.h; E = [LNv([-r, -h], [r, -h], "straight", z.w), LNv([r, -h], [r, 0], "straight", h), ACv(C, r, 0, -180, "inner arc"), LNv([-r, 0], [-r, -h], "straight", h)]; J = [LNv([-r, 0], [r, 0], "join", z.w)]; X = arcP(C, r, 180, 360); }
    else if(k === "con"){ const r = z.r, h = Math.sqrt(z.s * z.s - r * r); E = [LNv([0, -h], [r, 0], "straight", z.s), ACv(C, r, 0, 180), LNv([-r, 0], [0, -h], "straight", z.s)]; J = [LNv([-r, 0], [r, 0], "join", 2 * r)]; F = [[[0, -h], [r, 0], [-r, 0]], arcP(C, r, 0, 180)]; }
    else if(k === "qsq"){ const r = z.r; E = [LNv([-r, 0], C, "straight", r), LNv(C, [r, 0], "radius", r), ACv(C, r, 0, 90), LNv([0, r], [-r, r], "straight", r), LNv([-r, r], [-r, 0], "straight", r)]; J = [LNv(C, [0, r], "join", r)]; F = [[[-r, 0], C, [0, r], [-r, r]], [C].concat(arcP(C, r, 0, 90))]; }
    else if(k === "trk"){ const w = z.w / 2, r = z.d / 2; E = [LNv([-w, -r], [w, -r], "straight", z.w), ACv([w, 0], r, -90, 90), LNv([w, r], [-w, r], "straight", z.w), ACv([-w, 0], r, 90, 270)]; J = [LNv([w, -r], [w, r], "join", z.d), LNv([-w, r], [-w, -r], "join", z.d)]; F = [[[-w, -r], [w, -r], [w, r], [-w, r]], arcP([w, 0], r, -90, 90), arcP([-w, 0], r, 90, 270)]; }
    else if(k === "rrc"){ const a = z.w / 2, b = z.h / 2, r = z.r, x = a - r, y = b - r; E = [LNv([-x, -b], [x, -b], "straight", 2 * x), ACv([x, -y], r, -90, 0), LNv([a, -y], [a, y], "straight", 2 * y), ACv([x, y], r, 0, 90), LNv([x, b], [-x, b], "straight", 2 * x), ACv([-x, y], r, 90, 180), LNv([-a, y], [-a, -y], "straight", 2 * y), ACv([-x, -y], r, 180, 270)]; }
    else if(k === "two"){ const D = z.p.reduce((s, v) => s + v, 0); let x = -D / 2; E = []; z.p.forEach(d => { E.push(ACv([x + d / 2, 0], d / 2, 180, 0, "arc")); x += d; }); }
    else return dsgJ(z);
    return { E, J, F:F || [outE(E)], C:X };
  }
  /* ---------------- any two shapes, joined along a whole side ---------------- */
  function bsJ(a, w, h){
    if(a === "rec") return [LNv([0, 0], [w, 0], "straight", w), LNv([w, 0], [w, h], "straight", h), LNv([w, h], [0, h], "straight", w), LNv([0, h], [0, 0], "straight", h)];
    if(a === "tri"){ const T = [w / 2, w * TR3]; return [LNv([0, 0], [w, 0], "straight", w), LNv([w, 0], T, "straight", w), LNv(T, [0, 0], "straight", w)]; }
    if(a === "sem") return [LNv([0, 0], [w, 0], "diameter", w), ACv([w / 2, 0], w / 2, 0, 180)];
    return [LNv([0, 0], [w, 0], "radius", w), ACv([0, 0], w, 0, 90), LNv([0, w], [0, 0], "radius", w)];
  }
  const sdJ = z => bsJ(z.a, z.w, z.h).map((e, i) => e.t === "l" ? i : -1).filter(i => i >= 0), okJ = z => !z.cut || z.a === "rec" && (z.b === "sem" || z.b === "qua") && (L => { const o = z.i % 2 ? z.w : z.h; return z.b === "sem" ? o > L / 2 + 1e-6 : o > L + 1e-6; })(z.i % 2 ? z.h : z.w);
  function dsgJ(z){
    const B = bsJ(z.a, z.w, z.h); if(!z.b || !B[z.i] || B[z.i].t !== "l") return { E:B, J:[], F:[outE(B)], C:null };
    const s = B[z.i], p = s.p, q = s.q, L = s.v.n, u = [(q[0] - p[0]) / s.len, (q[1] - p[1]) / s.len], g = z.cut ? -1 : 1, n = [u[1] * g, -u[0] * g], at = (a, b) => [p[0] + u[0] * a + n[0] * b, p[1] + u[1] * a + n[1] * b], hd = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DGR; let A;
    if(z.b === "sem"){ const c = at(L / 2, 0), a0 = hd(c, p); A = [ACv(c, L / 2, a0, a0 + 180 * g, z.cut ? "inner arc" : "arc")]; }
    else if(z.b === "qua"){ if(z.fl){ const a0 = hd(q, p); A = [ACv(q, L, a0, a0 + 90 * g, z.cut ? "inner arc" : "arc"), LNv(at(L, L), q, "radius", L)]; } else { const a0 = hd(p, at(0, L)); A = [LNv(p, at(0, L), "radius", L), ACv(p, L, a0, a0 + 90 * g, z.cut ? "inner arc" : "arc")]; } }
    else if(z.b === "rec") A = [LNv(p, at(0, z.e), "straight", z.e), LNv(at(0, z.e), at(L, z.e), "straight", L), LNv(at(L, z.e), q, "straight", z.e)];
    else { const T = at(L / 2, L * TR3); A = [LNv(p, T, "straight", L), LNv(T, q, "straight", L)]; }
    /* a quarter circle cut out of a corner takes a piece of the next side with it */
    if(z.cut && z.b === "qua"){ const m = B.length, k = z.fl ? (z.i + 1) % m : (z.i + m - 1) % m, c = z.fl ? q : p, t = z.fl ? at(L, L) : at(0, L), o = B[k], ad = outE(A), E = B.slice(); E[k] = z.fl ? LNv(t, o.q, "straight", o.v.n - L) : LNv(o.p, t, "straight", o.v.n - L); E[z.i] = A.find(e => e.t === "a"); return { E, J:[LNv(p, q, "join", L), LNv(c, t, "join", L)], F:[outE(E)], C:ad }; }
    const E = B.slice(0, z.i).concat(A, B.slice(z.i + 1)), ad = outE(A); return { E, J:[LNv(p, q, "join", L)], F:z.cut ? [outE(E)] : [outE(B), ad], C:z.cut ? ad : null };
  }
  const bxJ = (Z, m) => { const P = [].concat(...Z.F).concat(Z.E.length ? outE(Z.E) : []), X = P.map(p => p[0]), Y = P.map(p => p[1]), g = m || 0; return { x0:Math.min(...X) - g, x1:Math.max(...X) + g, y0:Math.min(...Y) - g, y1:Math.max(...Y) + g }; };

  /* ---------------- walking ---------------- */
  function onE(E, s){ let i = 0; while(i < E.length - 1 && s > E[i].len + 1e-9){ s -= E[i].len; i++; } const e = E[i], t = clamp(s / e.len, 0, 1); if(e.t === "l") return { p:lerp2(e.p, e.q, t), h:Math.atan2(e.q[1] - e.p[1], e.q[0] - e.p[0]) / DGR, i, t }; const a = e.a0 + (e.a1 - e.a0) * t; return { p:onC(a, e.r, e.c), h:a + (e.a1 > e.a0 ? 90 : -90), i, t }; }
  /* the walk takes most of the time, and each part goes down to the line as soon as it has been walked. t 0–1 → s how far the ant has gone, fl(i) how far down part i is */
  const tmE = E => { const T = E.reduce((a, e) => a + e.len, 0), W = .84, B = []; let c = 0; E.forEach(e => { c += e.len; B.push(c / T * W); }); return { T, s:t => Math.min(1, t / W) * T, fl:(i, t) => seg(t, B[i], B[i] + 1 - W) }; };
  /* an ant from above, w long, facing heading h. st: where its legs are (0–1, over and over) */
  function antS(sp, key, p, h, w, st, o){
    const a = Math.sin(st * Math.PI * 2) * .12, L = (x, d, s) => `M${f1(x * w)} 0L${f1((x + d + a * s) * w)} ${f1(-.2 * w)}L${f1((x + d * 1.5 + a * s) * w)} ${f1(-.32 * w)}M${f1(x * w)} 0L${f1((x + d - a * s) * w)} ${f1(.2 * w)}L${f1((x + d * 1.5 - a * s) * w)} ${f1(.32 * w)}`, c = "#7f1d1d";
    sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(-h)})"><path d="${L(.1, .1, 1)}${L(0, 0, -1)}${L(-.08, -.12, 1)}M${f1(.36 * w)} ${f1(-.05 * w)}L${f1(.52 * w)} ${f1(-.16 * w)}M${f1(.36 * w)} ${f1(.05 * w)}L${f1(.52 * w)} ${f1(.16 * w)}" stroke="${c}" stroke-width="${f1(Math.max(1.2, w * .045))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${f1(-.29 * w)}" rx="${f1(.21 * w)}" ry="${f1(.15 * w)}" fill="${c}"/><ellipse rx="${f1(.12 * w)}" ry="${f1(.09 * w)}" fill="${c}"/><circle cx="${f1(.27 * w)}" r="${f1(.12 * w)}" fill="${c}"/><circle cx="${f1(.31 * w)}" cy="${f1(-.05 * w)}" r="${f1(.025 * w)}" fill="#fff"/><circle cx="${f1(.31 * w)}" cy="${f1(.05 * w)}" r="${f1(.025 * w)}" fill="#fff"/></g>`, { z:6, o:o == null ? 1 : o }));
  }

  /* ---------------- the edge, laid out as one line ---------------- */
  function frJ(b, B, C, o){
    o = o || {}; const u = G.u, lh = u * (o.lh == null ? 5.6 : o.lh), tp = u * (o.tp == null ? 1.5 : o.tp), sw = u * (o.sw == null ? 6 : o.sw), L_ = u * (o.l || 0), R_ = u * (o.r || 0), sl = (b.w - (o.l || o.r ? L_ + R_ : u * (o.pw == null ? 3 : o.pw))) / C, sp = Math.min((b.h - lh - tp) / (B.y1 - B.y0), (b.w - sw) / (B.x1 - B.x0)), s = o.free ? sp : Math.min(sp, sl * 2.2), l = Math.min(sl, s);
    const F = frM(s, b.x + b.w / 2 - (B.x0 + B.x1) / 2 * s, b.y + tp + (b.h - lh - tp) / 2 + (B.y0 + B.y1) / 2 * s), x0 = b.x + L_ + (b.w - L_ - R_ - C * l) / 2; return { F, s, sl:l, x0, y:b.y + b.h - u * (o.yb == null ? 2.4 : o.yb), X:v => x0 + v * l };
  }
  function flyJ(W, e, x, y, t, F0){
    const F = F0 || W.F, M = F.P, m = (e.a0 + e.a1) / 2, up = e.t === "a" && e.a1 < e.a0 ? -1 : 1, sc = lerp(F.s, W.sl, t), L = e.len * sc; let c, h, k;
    if(e.t === "l"){ const p = M(e.p), q = M(e.q); c = lerp2(p, q, .5); h = Math.atan2(q[1] - p[1], q[0] - p[0]); k = 0; } else { c = M(onC(m, e.r, e.c)); h = Math.atan2(-Math.cos(m * DGR) * up, -Math.sin(m * DGR) * up); k = -up / (e.r * sc); }
    while(h > Math.PI / 2 + 1e-9){ h -= Math.PI; k = -k; } while(h < -Math.PI / 2 - 1e-9){ h += Math.PI; k = -k; }
    const q = lerp2(c, [x + e.len * W.sl / 2, y], t), g = h * (1 - t), kk = k * (1 - t), n = e.t === "l" || t >= 1 ? 1 : 40, P = []; for(let i = 0; i <= n; i++){ const s = (i / n - .5) * L; P.push(Math.abs(kk * L) < 1e-4 ? [q[0] + Math.cos(g) * s, q[1] + Math.sin(g) * s] : [q[0] + (Math.sin(g + kk * s) - Math.sin(g)) / kk, q[1] - (Math.cos(g + kk * s) - Math.cos(g)) / kk]); } return P;
  }
  const clE = e => e.t === "a" ? ARC : /^(radius|diameter)/.test(e.n) ? RADC : CHC, ctE = e => e.t === "a" ? ARCT : /^(radius|diameter)/.test(e.n) ? RADT : CHT;
  /* parts end to end. o = { key, y, x0 where they start (a length), t(i) 0–1 how far down part i is, F the picture they come from, lab(e, i) → words under it, lo how much of the words, tot words for all of it, to how much of that, max the longest it can be (a mark), op } */
  function lnJ(sp, b, W, E, o){
    const u = G.u, K = o.key || "l", y = o.y == null ? W.y : o.y, w = Math.max(9, u * .62), op = o.op == null ? 1 : o.op; let x = o.x0 || 0; const T = []; if(op <= .01) return x;
    E.forEach((e, i) => { const t = o.t ? o.t(i) : 1, a = W.X(x), z = W.X(x + e.len); if(t > 0 && t < 1) sp.push(plS(K + "f" + i, flyJ(W, e, a, y, ease(t), o.F), clE(e), { sw:elw() * 1.3, z:5, o:op })); if(t >= 1) sp.push(rawS(K + "r" + i, `<rect x="${f1(a + (i || o.x0 ? .8 : 0))}" y="${f1(y - w / 2)}" width="${f1(Math.max(1, z - a - .8))}" height="${f1(w)}" fill="${clE(e)}"/>`, { z:2, o:op })); const l = o.lab ? o.lab(e, i) : null; if(l) T.push([(a + z) / 2, l, ctE(e), op * (t >= 1 ? 1 : 0) * (o.lo == null ? 1 : o.lo), o.ui ? "ui" : "mt"]); x += e.len; });
    if(T.length) sprS(sp, K + "t", b, y + w / 2 + u * 1.3, T, u * (o.fs || 1.04));
    if(o.tot && o.to > .01){ const a = W.X(o.x0 || 0), z = W.X(x), h = y - w / 2 - u * .75; sp.push(rawS(K + "b", `<path d="M${f1(a)} ${f1(h + u * .4)}V${f1(h)}H${f1(z)}V${f1(h + u * .4)}" fill="none" stroke="${COL.line}" stroke-width="2.2"/>`, { z:2, o:op * o.to })); const t = o.tot, fs = u * 1.14, tw = txW(t, fs) / 2; sp.push(txS(K + "T", clamp((a + z) / 2, b.x + tw, Math.max(b.x + tw, b.x + b.w - tw)), h - u * .38, t, { fs, cls:"mt", c:t === "?" ? COL.unk : COL.ink, fix:true, own:true, o:op * o.to })); }
    return x;
  }
  /* words along a line that push each other apart instead of landing on top of each other. L = [[x, words, colour, how much, class], …] */
  function sprS(sp, key, b, y, L, fs, gap){
    const A = L.map((z, i) => ({ i, x:z[0], w:txW(z[1], fs, z[4] || "mt") })).filter(z => L[z.i][3] == null || L[z.i][3] > .01).sort((p, q) => p.x - q.x), g = gap || fs * .5; let f = 1; const tot = A.reduce((s, z) => s + z.w + g, -g); if(tot > b.w) f = b.w / tot; A.forEach(z => { z.w *= f; z.p = clamp(z.x, b.x + z.w / 2, b.x + b.w - z.w / 2); });
    for(let n = 0; n < 40; n++){ let mv = 0; for(let i = 1; i < A.length; i++){ const d = A[i - 1].p + A[i - 1].w / 2 + g * f + A[i].w / 2 - A[i].p; if(d > .2){ A[i - 1].p -= d / 2; A[i].p += d / 2; mv = 1; } } A.forEach(z => { z.p = clamp(z.p, b.x + z.w / 2, b.x + b.w - z.w / 2); }); if(!mv) break; }
    A.forEach(z => { const q = L[z.i]; if(q[3] != null && q[3] <= .01) return; sp.push(txS(key + z.i, z.p, y, q[1], { cls:q[4] || "mt", fs:fs * f, c:q[1] === "?" ? COL.unk : q[2] || COL.line, o:q[3] == null ? 1 : q[3], fix:true, own:true })); });
  }


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], hf = Math.random, same = (a, b) => Math.abs(a - b) < 1e-6, PI = Math.PI;
  const until = f => { for(let i = 0; i < 4000; i++){ const v = f(); if(v) return v; } return null; }, rd1 = v => r6(Math.round(v * 10 + 1e-9) / 10), rd2 = v => r6(Math.round(v * 100 + 1e-9) / 100), rd0 = v => Math.round(v + 1e-9);
  /* numbers as words on the page: N a number · U with its unit · UA "≈ 207.3 cm" · U2 "≈ 2.07 m" · EXS a sum that stays on one line if it can */
  const fxD = (v, dp) => { const t = (Math.round(v * Math.pow(10, dp) + 1e-9) / Math.pow(10, dp)).toFixed(dp), i = t.indexOf("."); return i < 0 ? vs(+t) : vs(+t.slice(0, i)) + t.slice(i); }, V1 = v => fxD(v, 1), V2 = v => fxD(v, 2);
  const N = v => `<span class="nw">${vs(v, 3)}</span>`, U = (v, u) => `<span class="nw">${vs(v, 2)} ${u || "cm"}</span>`, UA = (v, u) => `<span class="nw">≈ ${V1(v)} ${u || "cm"}</span>`, U2 = (v, u) => `<span class="nw">≈ ${V2(v)} ${u || "m"}</span>`, Lt = n => `<span class="nw">${n}</span>`;
  const EXS1 = h => `<span class="nw eqn">${h}</span>`, EXS = h => { const i = h.search(/[ \u00a0][=≈][ \u00a0]/); return i > 0 && h.replace(/<[^>]*>/g, "").length > 17 ? `${EXS1(h.slice(0, i))} ${EXS1(h.slice(i + 1))}` : EXS1(h); }, EQV = (h, v) => EXS(`${h} = ${vs(v, 2)}`), EQ1 = (h, v) => EXS(`${h} ≈ ${V1(v)}`), BIT = "3 and a bit", BIT6 = "6 and a bit";
  const apx = (x, r) => Math.abs(x - r) < 1e-9 ? "=" : "≈";

  /* degrees · an exact length in π · a fraction in its lowest terms, and a/360 as it stands */
  const Dg = a => `<span class="nw">${vs(a, 1)}°</span>`, pT = k => `${same(k, 1) ? "" : vs(k)}π`, piU = (k, u) => `<span class="nw">${pT(k)} ${u || "cm"}</span>`, Fq = (n, d) => { const r = rat(n, d); return r.d === 1 ? N(r.n) : `<span class="nw">${FR(vs(r.n), vs(r.d))}</span>`; }, F36 = a => FR(vs(a, 1), 360), Fr = (n, d) => `<span class="nw">${FR(n, d)}</span>`;
  const TH = `<i class="pt">θ</i>`, LL = `<i class="pt">l</i>`, RR = `<i class="pt">r</i>`;

  const NMS = [["Ana", "Ben", "Cal"], ["Zoe", "Omar", "Mia"], ["Ruby", "Eli", "Sam"]];
  const pq = v => txV(v), PQ = (v, u) => `<span class="nw">${txV(v)} ${u || "cm"}</span>`, NK = (n, k) => ({ n:r6(n), k:r6(k) });

  /* ---------------- tab 1: walk the edge ---------------- */
  /* a slice of pizza, r from the point to the crust. The crust is s, to the nearest centimetre and very nearly exact */
  const SLS = [[14, 90, 22], [7, 90, 11], [14, 45, 11], [21, 60, 22], [21, 30, 11], [28, 45, 22], [12, 105, 22], [9, 70, 11], [18, 70, 22], [15, 84, 22], [10, 63, 11], [20, 63, 22], [10, 126, 22]], mkSl = () => { const [r, a, s] = pick(SLS); return { kind:"sl", r, a, s }; };
  /* half of a circle, or a quarter of one */
  const HQS = [["sem", "half a round table", 120, "cm"], ["sem", "a protractor", 10, "cm"], ["sem", "a doormat", 80, "cm"], ["sem", "a window", 60, "cm"], ["sem", "a slice of watermelon", 24, "cm"], ["sem", "a fan", 40, "cm"], ["sem", "a flower bed", 6, "m"], ["qua", "a corner shelf", 30, "cm"], ["qua", "a corner table", 60, "cm"], ["qua", "a flower bed", 4, "m"], ["qua", "a sandpit", 3, "m"], ["qua", "a slice of cake", 12, "cm"], ["qua", "a corner cupboard", 40, "cm"]], mkHq = () => { const [sh, n, d, u] = pick(HQS); return { kind:"hq", sh, n, d, u }; };
  const SES = [[9, 40], [9, 80], [9, 100], [18, 50], [10, 36], [5, 108], [10, 108], [12, 75], [12, 105], [6, 150], [15, 48], [15, 84], [8, 135], [9, 160], [20, 63], [18, 70], [9, 140], [10, 72]], mkSe = () => { const [r, a] = pick(SES); return { kind:"se", r, a }; };
  const mkWi = () => until(() => { const r = rnd(5, 20), s = rnd(5, 60), C = rd1(2 * PI * r), a = s / r / DGR; return a > 28 && a < 300 && rd0(s / C * 360) === rd0(a) && Math.abs(a - Math.round(a)) > .06 && Math.abs(a / 90 - Math.round(a / 90)) > .05 ? { kind:"wi", r, L:s + 2 * r } : null; });
  const CUS = [[9, 80, 2], [12, 90, 3], [10, 72, 2], [6, 150, 3], [15, 120, 3], [12, 60, 2], [12, 120, 4], [8, 90, 2], [9, 120, 2], [18, 100, 4], [10, 108, 3], [15, 96, 4]], mkCu = () => { const [r, a, n] = pick(CUS); return { kind:"cu", r, a, n }; };

  /* ---------------- tab 2: join two ---------------- */
  /* w across, h down the side. The half circle on the top is s round, very nearly exactly */
  const JRS = [[14, 22], [7, 11], [28, 44], [21, 33]], mkJr = () => until(() => { const [w, s] = pick(JRS), h = rnd(Math.ceil(w * .45), Math.ceil(w * 1.4)); return h !== w && h !== s ? { kind:"jr", w, h, s, n:pick(["birdhouse", "door", "bookmark"]) } : null; });
  const JWS = [["a window", 80, 100, "cm"], ["a window", 60, 90, "cm"], ["a doorway", 90, 160, "cm"], ["a bookmark", 6, 14, "cm"], ["a mirror", 40, 70, "cm"], ["a cat flap", 20, 15, "cm"], ["a garden bed", 4, 6, "m"], ["a garden bed", 3, 5, "m"], ["a letterbox flap", 30, 8, "cm"], ["a headboard", 140, 50, "cm"]], mkJw = () => { const [n, w, h, u] = pick(JWS); return { kind:"jw", n, w, h, u }; };
  const mkJm = () => hf() < .5 ? (z => ({ kind:"jm", c:"con", r:z[0], s:z[1] }))(pick([[3, 9], [3, 10], [4, 12], [4, 11], [5, 13], [2, 7], [6, 15]])) : { kind:"jm", c:"qsq", r:pick([4, 6, 8, 10, 12, 20]) };
  const mkBt = () => { const [w, h] = pick([[8, 6], [10, 8], [12, 10], [14, 10], [20, 16], [6, 5], [16, 12], [8, 10], [10, 12]]); return { kind:"bt", w, h }; };
  const mkTw = () => ({ kind:"tw", p:pick([[8, 4], [6, 6], [10, 2], [6, 4], [12, 8], [10, 6], [14, 6], [4, 4, 4], [6, 4, 2], [10, 4]]) });

  /* ---------------- tab 3: round the bends ---------------- */
  const TKS = [[85, 115, 2000], [80, 120, 2000], [100, 100, 2000], [60, 40, 1000], [75, 50, 1000], [50, 50, 1000], [90, 110, 2000], [70, 30, 1000], [40, 60, 1000]], mkTk = () => { const [w, b, D] = pick(TKS); return { kind:"tk", w, b, D }; };
  const TLS = [["trk", 60, 40, "m"], ["trk", 50, 30, "m"], ["trk", 40, 20, "m"], ["trk", 70, 50, "m"], ["trk", 80, 60, "m"], ["blt", 60, 20, "cm"], ["blt", 50, 16, "cm"], ["blt", 80, 24, "cm"], ["blt", 40, 10, "cm"], ["blt", 3, 1, "m"]], mkTl = () => { const [c, w, d, u] = pick(TLS); return { kind:"tl", c, w, d, u }; };
  const LNS = [[60, 40, 1], [50, 30, 1], [40, 20, 2], [80, 50, 1.5], [70, 50, 1], [60, 30, 2], [50, 40, .5]], mkLn = () => { const [w, d, g] = pick(LNS); return { kind:"ln", w, d, g, nm:pick(NMS).slice(0, 2) }; };
  const RRS = [["a table top", 120, 80, 10, "cm"], ["a table top", 160, 90, 20, "cm"], ["a tray", 50, 30, 5, "cm"], ["a phone", 15, 7, 1, "cm"], ["a chopping board", 40, 25, 3, "cm"], ["a pool", 20, 10, 2, "m"], ["a mirror", 60, 40, 8, "cm"], ["a skating rink", 60, 30, 8, "m"]], mkRr = () => { const [n, w, h, r, u] = pick(RRS); return { kind:"rr", n, w, h, r, u }; };
  /* the real rules: World Athletics. Two straights of 84.39 m, an inside edge with a radius of 36.5 m, lanes 1.22 m wide. Lane 1 is measured 0.30 m from its inside edge, and the others 0.20 m */
  const TK = { w:84.39, r:36.5, g:1.22, a:.3, b:.2 }, rL = n => r6(TK.r + TK.g * (n - 1) + (n === 1 ? TK.a : TK.b)), lapL = n => 2 * TK.w + 2 * PI * rL(n), mkSt = () => ({ kind:"st", n:pick([2, 2, 3, 4, 5, 6, 8]) });

  /* ---------------- tab 4: the studio ---------------- */
  /* N metres of edging, and a first garden to look at */
  const DS0 = [{ a:"rec", w:12, h:8, b:"sem", i:0 }, { a:"rec", w:10, h:9, b:"sem", i:2 }, { a:"rec", w:14, h:7, b:"sem", i:1 }, { a:"tri", w:12, h:12, b:"sem", i:2 }, { a:"rec", w:8, h:8, b:"qua", i:0 }, { a:"qua", w:12, h:12, b:"rec", e:5, i:0 }, { a:"sem", w:14, h:7, b:"rec", e:6, i:0 }, { a:"sem", w:12, h:6, b:"tri", i:0 }], DSC = [{ a:"rec", w:12, h:10, b:"sem", i:2, cut:1 }, { a:"rec", w:14, h:9, b:"sem", i:0, cut:1 }, { a:"rec", w:10, h:12, b:"sem", i:1, cut:1 }];
  const mkDs = l => ({ kind:"ds", lv:l, N:l === "sweet" ? pick([50, 40, 60]) : pick([50, 40, 45, 55, 60]), g:JSON.parse(JSON.stringify(pick(l === "spicy" ? DSC : DS0))), x:l === "spicy" ? pick([null, [20, 10], [30, 6], [24, 8], [26, 5], [40, 4]]) : null });

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"sl", r:14, a:90, s:22 }, mild:{ kind:"hq", sh:"sem", n:"half a round table", d:120, u:"cm" }, med:{ kind:"se", r:9, a:40 }, spicy:{ kind:"cu", r:12, a:90, n:3 } },
    2:{ sweet:{ kind:"jr", w:14, h:10, s:22, n:"birdhouse" }, mild:{ kind:"jw", n:"a window", w:80, h:100, u:"cm" }, med:{ kind:"jm", c:"con", r:3, s:10 }, spicy:{ kind:"bt", w:12, h:10 } },
    3:{ sweet:{ kind:"tk", w:85, b:115, D:2000 }, mild:{ kind:"tl", c:"trk", w:60, d:40, u:"m" }, med:{ kind:"ln", w:60, d:40, g:1, nm:["Zoe", "Omar"] }, spicy:{ kind:"st", n:2 } },
    4:{ sweet:{ kind:"ds", lv:"sweet", N:50, g:{ a:"rec", w:12, h:8, b:"sem", i:0 }, x:null }, mild:{ kind:"ds", lv:"mild", N:50, g:{ a:"rec", w:10, h:9, b:"sem", i:2 }, x:null }, med:{ kind:"ds", lv:"med", N:50, g:{ a:"rec", w:8, h:8, b:"qua", i:0 }, x:null }, spicy:{ kind:"ds", lv:"spicy", N:50, g:{ a:"rec", w:12, h:10, b:"sem", i:2, cut:1 }, x:[20, 10] } }
  };
  const mk1 = l => l === "sweet" ? mkSl() : l === "mild" ? mkHq() : l === "med" ? mkSe() : hf() < .5 ? mkCu() : mkWi(), mk2 = l => l === "sweet" ? mkJr() : l === "mild" ? mkJw() : l === "med" ? mkJm() : hf() < .55 ? mkBt() : mkTw();
  const mk3 = l => l === "sweet" ? mkTk() : l === "mild" ? mkTl() : l === "med" ? (hf() < .6 ? mkLn() : mkRr()) : mkSt(), mk4 = mkDs;
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : { 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l); return Object.assign({ tab:t, l }, q); }
  const qSig = q => JSON.stringify(Object.keys(q).filter(k => !["tab", "l", "own"].includes(k)).sort().map(k => [k, q[k]])), kfQ = qSig;
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; for(let i = 0; i < 8; i++){ q = atLev(t, l); if(kfQ(q) !== lastK) break; } lastK = kfQ(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LEN-C-01", "Applies knowledge of the perimeter of plane shapes and the circumference of circles to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  const shQ = q => { const K = q.kind; return K === "sl" || K === "se" || K === "cu" ? { k:"sec", r:q.r, a:q.a, o:90 - q.a / 2 } : K === "wi" ? { k:"sec", r:q.r, a:(q.L - 2 * q.r) / q.r / DGR, o:0 } : K === "hq" ? q.sh === "sem" ? { k:"sem", d:q.d } : { k:"qua", r:q.d } : K === "jr" || K === "jw" ? { k:"win", w:q.w, h:q.h } : K === "jm" ? q.c === "con" ? { k:"con", r:q.r, s:q.s } : { k:"qsq", r:q.r } : K === "bt" ? { k:"win", w:q.w, h:q.h } : K === "tw" ? { k:"two", p:q.p } : K === "tk" ? { k:"trk", w:q.w, d:2 * q.b / PI } : K === "tl" || K === "ln" ? { k:"trk", w:q.w, d:q.d } : K === "rr" ? { k:"rrc", w:q.w, h:q.h, r:q.r } : K === "st" ? { k:"trk", w:TK.w, d:2 * TK.r } : Object.assign({ k:"dsg" }, q.g); };
  function derive(q){
    const K = q.kind, Z = JN(shQ(q)), v = smV(Z.E), R = { Z, v, t:nmV(v) };
    if(K === "sl") return Object.assign(R, { t:2 * q.r + q.s, t2:2 * q.r + 2 * q.s }); if(K === "hq") return Object.assign(R, { all:q.sh === "sem" ? q.d : 2 * q.d, r:q.sh === "sem" ? q.d / 2 : q.d, st:q.sh === "sem" ? q.d : 2 * q.d });
    if(K === "se") return Object.assign(R, { all:2 * q.r, f:rat(q.a, 360), k2:2 * v.k }); if(K === "wi"){ const s = q.L - 2 * q.r, C = 2 * PI * q.r; return Object.assign(R, { s, C, a:s / C * 360 }); }
    if(K === "cu") return Object.assign(R, { b:q.a / q.n, k1:r6(v.k / q.n), v2:NK(2 * q.r * q.n, v.k), d:2 * q.r * (q.n - 1) }); if(K === "jr") return Object.assign(R, { pr:2 * (q.w + q.h), ps:q.w + q.s, sum:2 * (q.w + q.h) + q.w + q.s, t:q.w + 2 * q.h + q.s });
    if(K === "jw") return Object.assign(R, { r:q.w / 2 }); if(K === "jm") return Object.assign(R, q.c === "con" ? { j:2 * q.r, A:NK(2 * q.s + 2 * q.r, 0), B:NK(2 * q.r, q.r), st:2 * q.s, aw:q.r } : { j:q.r, A:NK(4 * q.r, 0), B:NK(2 * q.r, q.r / 2), st:4 * q.r, aw:r6(q.r / 2) });
    if(K === "bt") return Object.assign(R, { Zc:JN({ k:"bit", w:q.w, h:q.h }), re:2 * (q.w + q.h) }); if(K === "tw"){ const D = q.p.reduce((a, b) => a + b, 0); return Object.assign(R, { D, big:JN({ k:"two", p:[D] }) }); }
    if(K === "tk") return Object.assign(R, { t:2 * (q.w + q.b), n:q.D / (2 * (q.w + q.b)) }); if(K === "tl") return R; if(K === "ln") return Object.assign(R, { d2:r6(q.d + 2 * q.g), df:2 * PI * q.g, Z2:JN({ k:"trk", w:q.w, d:q.d + 2 * q.g }) });
    if(K === "rr") return Object.assign(R, { st:2 * (q.w - 2 * q.r) + 2 * (q.h - 2 * q.r), sq:2 * (q.w + q.h), sv:8 * q.r - 2 * PI * q.r }); if(K === "st") return Object.assign(R, { r1:rL(1), rn:rL(q.n), l1:lapL(1), ln:lapL(q.n), sg:lapL(q.n) - lapL(1) });
    return R;
  }
  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["ed", "su", "tw", "pc", "ar", "ap", "hf", "li", "db", "st", "al", "an", "nr", "bg", "ct", "ho", "jn", "ms", "ta", "wa", "wb", "wh", "bu", "bi", "re", "sm", "mo", "sh", "lp", "nl", "wd", "df", "sg", "cn", "sl", "sv", "ra", "ln", "hl", "nx", "br"];
  const EX = "Explore";
  const liveT = t => Object.assign({}, liveD(), { tipNow:() => { const L = S.live && S.live.key === qKey ? S.live : null, m = L ? L.m : ""; return { sl:"Change the slice. Which parts of its edge change?", we:"Look at the straight edges as well as the crust.", jo:"Change the sizes, then cut it out instead.", te:"Tap every line that is on the edge. Leave the others alone.", la:"Change the track, and change the lanes.", sg:"Work out how much further the outside runner goes. Then drag the runner to a fair start.", ds:"" }[m] || (S.q.kind === "ds" ? briefT(S.q) : "Try something. Say what you expect first."); } });
  const STEPS = { sl:stepsSl, hq:stepsHq, se:stepsSe, wi:stepsWi, cu:stepsCu, jr:stepsJr, jw:stepsJw, jm:stepsJm, bt:stepsBt, tw:stepsTw, tk:stepsTk, tl:stepsTl, ln:stepsLn, rr:stepsRr, st:stepsSt, ds:stepsDs };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, keep:true, why:{} }), WD = t => `<span class="uiL">${t}</span>`;
  /* the right number, then the wrong ones that are really different from it and from each other */
  const numA = (v, yes, L, lab) => { const F = lab || (z => N(z)), O_ = [[F(v), Yes(yes)]], sd = [v]; L.forEach(z => { if(!z) return; if(typeof z[0] === "string"){ O_.push(z); return; } const w = r6(z[0]); if(!isFinite(w) || w <= 0 || sd.some(s => same(s, w) || F(s) === F(w))) return; sd.push(w); O_.push([F(w), z[1]]); }); return O_; };
  /* the same for fractions: [n, d, why]. A wrong one that is worth the same as the right one is left out */
  const frcA = (n, d, yes, L) => { const O_ = [[Fq(n, d), Yes(yes)]], sd = [n / d]; L.forEach(z => { if(!z) return; const v = z[0] / z[1]; if(sd.some(s => same(s, v))) return; sd.push(v); O_.push([z[3] ? Fr(z[0], z[1]) : Fq(z[0], z[1]), z[2]]); }); return O_; };
  const Rt = t => `Right: ${t}`, pA = (k, yes, L, u) => numA(k, yes, L, z => piU(z, u)), the_ = s => s.replace(/^an? /, "the "), tmS = v => v === 2 ? "twice" : `${vs(v)} times`, TmS = v => cap(tmS(v));
  /* one part of so many: a quarter, a sixth. Other fractions stay as numbers */
  const unitW = p => p === 2 ? "half" : p <= 12 && isInt(p) ? `${an(p)} ${partW(p)}` : null, ofW = (n, d) => d === 1 ? vs(n) : `${FR(n, d)}`;

  /* the same for exact lengths, n + kπ. A wrong one that is worth the same as the right one is left out */
  const exA = (v, yes, L, u) => { const O_ = [[PQ(v, u), Yes(yes)]], sd = [nmV(v)]; L.forEach(z => { if(!z) return; const w = NK(z[0], z[1]), x = nmV(w); if(!(x > 0) || w.n < 0 || w.k < 0 || sd.some(s => same(s, x))) return; sd.push(x); O_.push([PQ(w, u), z[2]]); }); return O_; };
  const PX = v => EXS1(txV(v)), wX = v => txV(v);   /* an exact length in a sentence, and in the working */

  /* ---------------- tab 1: walk the edge ---------------- */
  function stepsSl(add, q, R, set){
    const { r, s } = q;
    add("ed", "What will it walk along?", "An ant walks once round the edge of this slice.", { ask:askD("What does the ant walk along?", [["The crust, and both of the straight cuts", Yes("all three of them are on the edge of the slice.")], ["Only the crust", "Then it would stop at the end of the crust. It has to get back to the start."], ["The crust, and one of the cuts", "One cut gets it from the point to the crust. How does it get back?"], ["All the way round the pizza", "Only this slice is left."]], { n:4 }) });
    add("wk", "Walk it", "", { dur:6600, lin:true, tipNow:() => doneS("wk") ? "Three parts, one after the other. That line is the whole edge." : "Each part goes down to the line as soon as the ant has walked it.", w:[LINE(`${WD("cut, crust, cut")}`, { gate:"wk" })] });
    add("su", "How far is that?", "The three parts are on the line now.", { ask:askD("How long is the whole edge?", numA(R.t, `${EXS(`${vs(r)} + ${vs(s)} + ${vs(r)} = ${vs(R.t)}`)}.`, [[r + s, "That is the crust and only one of the cuts."], [s, "That is only the crust."], [2 * r, "That is only the two cuts."], [2 * s + r, `There is one crust, and there are two cuts of ${U(r)}.`]], z => U(z)), { n:4 }), w:[LINE(`${vs(r)} + ${vs(s)} + ${vs(r)} = ${vs(R.t)} cm`, { gate:"su", ans:true })] });
    add("tw", "Two slices, side by side", "Push another slice like it up against this one. Now they are one shape.", { ask:askD("How long is the edge of the two together?", numA(R.t2, `${EXS(`${vs(r)} + ${vs(s)} + ${vs(s)} + ${vs(r)} = ${vs(R.t2)}`)}. The cuts in the middle aren’t on the edge any more.`, [[2 * R.t, `That counts the two cuts in the middle as well. Would the ant walk along them?`], [R.t2 + r, "Would the ant walk along the middle?"], [2 * s, "That is only the crusts."], [R.t2 - r, "There is still a cut on each side."]], z => U(z)), { n:4, ms:3200 }), w:[LINE(`${vs(r)} + ${vs(s)} + ${vs(s)} + ${vs(r)} = ${vs(R.t2)} cm`, { gate:"tw" })] });
    add("live", EX, "", liveT(1));
  }
  function stepsHq(add, q, R, set){
    const sm = q.sh === "sem", { d, u } = q, k = R.v.k, st = R.st, it = the_(q.n).replace(/^a /, "the ").replace(/^half the /, "half the "), It = q.own ? sm ? "The half circle" : "The quarter circle" : cap(it.replace(/^the half /, "half "));
    add("pc", "What is on its edge?", sm ? `It is ${U(d, u)} straight across.` : `Each straight side is ${U(d, u)}.`, { ask:askD(`What is the edge made of?`, sm ? [["Half of a circle, and the diameter", Yes("one curved part and one straight part.")], ["Half of a circle", "That is only the curved part. Does it get back to where it started?"], ["Half of a circle, and the radius", "The straight part goes all the way across."], ["A whole circle", "Only half of the circle is there."]] : [["A quarter of a circle, and two radii", Yes("one curved part and two straight parts.")], ["A quarter of a circle", "That is only the curved part. Does it get back to where it started?"], ["A quarter of a circle, and one radius", "One radius gets you to the corner. How do you get back?"], ["A quarter of a circle, and the diameter", "Both of the straight parts go to the middle of the circle."]], { n:4 }) });
    add("ar", "The curved part", sm ? `The whole circle would be ${EXS(`π × ${vs(d)} = ${pT(d)}`)} ${u} round.` : `The whole circle would be ${EXS(`2 × π × ${vs(d)} = ${pT(2 * d)}`)} ${u} round.`, { ask:askD("How long is the curved part, exactly?", pA(k, `${EXS(`${sm ? FR(1, 2) : FR(1, 4)} of ${pT(R.all)} = ${pT(k)}`)}.`, [[R.all, "That is the whole circle."], [r6(k / 2), sm ? "That is a quarter of the circle." : "That is an eighth of the circle."], [r6(k * 2), sm ? "That is the whole circle." : "That is half of the circle."], [`<span class="nw">${vs(d)} ${u}</span>`, "That is a straight part."], [r6(R.r * R.r * (sm ? .5 : .25)), "That is the area inside it."]], u), { n:4 }), w:[LINE(`${WD("curved")} = ${sm ? FR(1, 2) : FR(1, 4)} × ${pT(R.all)} = ${pT(k)} ${u}`, { gate:"ar" })] });
    add("su", "The whole edge", "", { tipNow:() => `The curved part is ${piU(k, u)}.${sm ? ` The straight part is ${U(d, u)}.` : ` There are two straight parts of ${U(d, u)}.`}`, ask:askD("How long is the whole edge, exactly?", exA(R.v, `${sm ? "the curved part and the straight part" : "the curved part and both straight parts"}, added together.`, [[0, k, "That is only the curved part."], [0, r6(k + st), `${pT(k)} means ${vs(k)} lots of π. The ${vs(st)} isn’t lots of π, so they can’t be added into one number like that.`], sm ? [d / 2, k, "The straight part goes all the way across."] : [d, k, "There are two straight parts."], [st, R.all, "That uses the whole circle."]], u), { n:4, ms:4200 }), w:[LINE(`${WD("edge")} = ${sm ? `${pT(k)} + ${vs(d)}` : `${pT(k)} + ${vs(d)} + ${vs(d)} = ${txV(R.v)}`} ${u}`, { gate:"su", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is that?", numA(rd1(R.t), `${EXS(`${txV(R.v)} ≈ ${V1(R.t)}`)}.`, [[rd1(k * PI), "That is only the curved part."], [rd1((k + st) * PI), `That is ${pT(k + st)}. Only the ${vs(k)} is multiplied by π.`], [rd1(k + PI + st), `${pT(k)} means ${vs(k)} × π.`], [rd1(k * 3 + st), "That is with exactly 3. Use the π button."]], z => UA(z, u)), { n:4 }), w:[LINE(`${WD("edge")} ≈ ${V1(R.t)} ${u}`, { gate:"ap" })] });
    add("hf", sm ? "Half of the edge?" : "A quarter of the edge?", `The edge of the whole circle is ${piU(R.all, u)}.`, { ask:askD(sm ? "Half a circle: is its edge half as long?" : "A quarter of a circle: is its edge a quarter as long?", [[`No, it is longer than ${sm ? "half" : "a quarter"}`, Yes(`the curved part is exactly ${sm ? "half" : "a quarter"}. The straight ${sm ? `cut is` : `cuts are`} new edge, ${U(st, u)} of it.`)], [`Yes, exactly ${sm ? "half" : "a quarter"}`, "That is true of the curved part. What about the straight part?"], [`No, it is shorter than ${sm ? "half" : "a quarter"}`, `The curved part alone is ${sm ? "half" : "a quarter"} of it.`]], { n:3 }), w:[LINE(`${txV(R.v)} > ${pT(k)}`, { gate:"hf" })] });
    add("live", EX, "", liveT(1));
  }
  function stepsSe(add, q, R, set){
    const { r, a } = q, f = R.f, k = R.v.k, C = R.all;
    add("ar", "First, the arc", `The angle is ${Dg(a)}, and the radius is ${U(r)}.`, { ask:askD("How long is the arc, exactly?", pA(k, `${EXS(`${F36(a)} × 2 × π × ${vs(r)} = ${pT(k)}`)}.`, [[r6(k / 2), `All the way round is 2 × π × ${vs(r)}, not π × ${vs(r)}.`], [C, "That is all the way round."], [r6(k * 2), "That is twice as long."], [`<span class="nw">${vs(a)} cm</span>`, "That is the angle, in degrees."], [r6(C - k), "That is the arc that isn’t there."]]), { n:4 }), w:[LINE(`${WD("arc")} = ${F36(a)} × ${pT(C)} = ${pT(k)} cm`, { gate:"ar" })] });
    add("su", "Now the whole edge", "Walk all the way round it.", { ask:askD("How long is the whole edge, exactly?", exA(R.v, "the arc, and both of the straight sides.", [[0, k, "That is only the arc. Does it get back to where it started?"], [r, k, "There are two straight sides."], [0, r6(k + 2 * r), `${pT(k)} and ${vs(2 * r)} are different kinds of number. Keep them apart.`], [2 * r, C, "That uses the whole circle."]]), { n:4, ms:4200 }), w:[LINE(`${WD("edge")} = ${pT(k)} + ${vs(r)} + ${vs(r)} = ${txV(R.v)} cm`, { gate:"su", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is that?", numA(rd1(R.t), `${EXS(`${txV(R.v)} ≈ ${V1(R.t)}`)}.`, [[rd1(k * PI), "That is only the arc."], [rd1((k + 2 * r) * PI), `Only the ${vs(k)} is multiplied by π.`], [rd1(k * PI + r), "There are two straight sides."], [rd1(k + PI + 2 * r), `${pT(k)} means ${vs(k)} × π.`]], z => UA(z)), { n:4 }), w:[LINE(`${WD("edge")} ≈ ${V1(R.t)} cm`, { gate:"ap" })] });
    add("li", "One number, or two?", `Somebody wrote ${EXS1(`${txV(R.v)} = ${pT(r6(k + 2 * r))}`)}.`, { ask:askD("Is that right?", [[`No: ${pT(r6(k + 2 * r))} is about ${V1((k + 2 * r) * PI)}`, Yes(`only the ${vs(k)} is multiplied by π. The ${vs(2 * r)} is just ${vs(2 * r)}.`)], [`Yes: ${vs(k)} + ${vs(2 * r)} = ${vs(r6(k + 2 * r))}`, `Work both of them out with the calculator. Are they the same?`], ["You can’t tell without a calculator", `π is a bit more than 3. Could ${vs(2 * r)} lots of 3 be the same as ${vs(2 * r)}?`]], { n:3 }), w:[LINE(`${pT(k)} + ${vs(2 * r)} ≠ ${pT(r6(k + 2 * r))}`, { gate:"li" })] });
    add("db", "Open it twice as wide", `The angle is ${Dg(2 * a)} now. The radius hasn’t changed.`, { ask:askD("How long is the edge now?", exA(NK(2 * r, R.k2), "only the arc is twice as long. The straight sides haven’t changed.", [[4 * r, R.k2, "The arc is twice as long. Are the straight sides?"], [4 * r, k, "The straight sides haven’t changed. The arc has."], [2 * r, k, "That was the edge before."], [0, R.k2, "That is only the arc."]]), { n:4, ms:2600 }), w:[LINE(`${WD(`with ${vs(2 * a)}°:`)} ${pT(R.k2)} + ${vs(2 * r)} cm`, { gate:"db" })] });
    add("live", EX, "", liveT(1));
  }
  function stepsWi(add, q, R, set){
    const { r, L } = q, s = R.s, C1 = rd1(R.C), A = rd0(R.a);
    add("st", "How much is left for the arc?", `The wire is ${U(L)} long, and each straight side takes ${U(r)}.`, { ask:askD("How long is the arc?", numA(s, `${EXS(`${vs(L)} − ${vs(r)} − ${vs(r)} = ${vs(s)}`)}.`, [[L - r, "There are two straight sides."], [L, "That is the whole wire. Some of it is in the straight sides."], [2 * r, "That is the two straight sides."], [r6(s / 2), "That shares what is left between two. There is only one arc."]], z => U(z)), { n:4 }), w:[LINE(`${WD("arc")} = ${vs(L)} − 2 × ${vs(r)} = ${vs(s)} cm`, { gate:"st" })] });
    add("al", "The whole circle", `The radius is ${U(r)}.`, { ask:askD("About how far is it all the way round that circle?", numA(C1, `${EXS(`2 × π × ${vs(r)} ≈ ${V1(R.C)}`)}.`, [[rd1(PI * r), "That is only half way round."], [rd1(PI * r * r), "That is the area inside the circle."], [rd1(PI * L), `The wire is ${U(L)}. Use the radius.`], [rd1(2 * r * 3), "That is with exactly 3. Use the π button."]], z => UA(z)), { n:4 }), w:[LINE(`${WD("all the way round")} ≈ ${V1(R.C)} cm`, { gate:"al" })] });
    add("an", "What fraction of it?", `The arc is ${U(s)}, out of about ${U(C1)}.`, { ask:askD("What is the angle, to the nearest degree?", numA(A, `${EXS(`${vs(s)} ÷ ${V1(R.C)} × 360 ≈ ${vs(A)}`)}.`, [[rd0(L / R.C * 360), "That uses the whole wire. Only the arc is on the circle."], [rd0(R.a / 2), "That is half as big. Look at the whole circle again."], [rd0(s / R.C * 100), "A whole turn is 360°, not 100."], [rd0(Math.min(R.a * 2, 355)), "That is twice as big."], [s, "That is the length of the arc."]], z => `<span class="nw">≈ ${vs(z)}°</span>`), { n:4 }), w:[LINE(`${WD("angle")} ≈ ${vs(s)} ÷ ${V1(R.C)} × 360 ≈ ${vs(A)}°`, { gate:"an", ans:true })] });
    add("nr", "A narrower circle", `Use the same wire, with straight sides of ${U(r - 1)}.`, { ask:askD("What happens to the angle?", [["It gets bigger", Yes(`the arc gets ${U(2)} more, and the circle is smaller. Both of them open it out.`)], ["It gets smaller", `The wire that isn’t in the straight sides has to go somewhere.`], ["It stays the same, because it is the same wire", "The edge stays the same. Does the shape?"]], { n:3, ms:1600 }) });
    add("live", EX, "", liveT(1));
  }
  function stepsCu(add, q, R, set){
    const { r, a, n } = q, k = R.v.k, W = { a:"longer", b:"the same", c:"shorter" }, nw = wN(n);
    add("pre", "What do you think?", `Cut this slice into ${nw} equal slices. Then measure round every one of them.`, { ask:holdA(`Altogether, will the edges of the ${nw} slices be…`, [["a", "longer than the edge of the big slice?"], ["b", "the same?"], ["c", "shorter?"]]) });
    add("bg", "The big slice", `The angle is ${Dg(a)}, and the radius is ${U(r)}.`, { ask:askD("How long is its edge, exactly?", exA(R.v, `${EXS(`${F36(a)} × ${pT(2 * r)} = ${pT(k)}`)}, and two straight sides of ${U(r)}.`, [[0, k, "That is only the crust."], [r, k, "There are two straight sides."], [2 * r, 2 * r, "That uses the whole circle."], [2 * r, r6(k / 2), `All the way round is 2 × π × ${vs(r)}.`]]), { n:4, ms:3600 }), w:[LINE(`${WD("big slice")} = ${pT(k)} + ${vs(2 * r)} cm`, { gate:"bg" })] });
    add("ct", n === 2 ? "One cut" : `${cap(wN(n - 1))} cuts`, `Each cut goes from the point to the crust, ${U(r)}.`, { ask:askD("How much new edge does one cut make?", numA(2 * r, `there is a new edge on each side of the cut.`, [[r, "Look at both sides of the cut."], [`None: a cut has no width`, "It takes no pizza away. But can an ant walk along it now?"], [4 * r, `One cut has two sides.`]], z => U(z)), { n:3, ms:2200 }), w:[LINE(`${WD("each cut:")} 2 × ${vs(r)} = ${vs(2 * r)} cm`, { gate:"ct" })] });
    add("su", `All ${nw} of them`, "", { tipNow:() => `The big slice was ${PQ(R.v)}.${told("su") ? verdict("pre", W, "a") : ""}`, ask:askD(`What do the ${nw} edges come to altogether?`, exA(R.v2, `${n === 2 ? "one cut adds" : `${wN(n - 1)} cuts add`} ${EXS(n === 2 ? vs(R.d) : `${vs(n - 1)} × ${vs(2 * r)} = ${vs(R.d)}`)} cm.`, [[2 * r, k, "That was the big slice. The cuts have made new edges."], [2 * r * n, r6(k * n), "The crust hasn’t grown. It is only in more pieces."], [r6(2 * r + r * (n - 1)), k, "Each cut makes two new edges."], [2 * r, r6(k * n), "The crust hasn’t grown. What about the straight sides?"]]), { n:4 }), w:[LINE(`${WD("altogether")} = ${pT(k)} + ${vs(R.v2.n)} cm`, { gate:"su", ans:true })] });
    add("ho", "What changed, and what didn’t?", "Look at the crust, and look at the straight sides.", { ask:askD(`What if you cut it into ${vs(n * 2)} slices instead?`, [["The crust stays the same, and the straight sides get longer", Yes(`always ${pT(k)} of crust, and ${EXS(`${vs(n * 2)} × ${vs(2 * r)} = ${vs(4 * r * n)}`)} cm of straight sides.`)], ["Everything gets longer", "Put the slices back together. Is there more crust than before?"], ["Everything stays the same, because it is the same pizza", "There is just as much pizza. Is there just as much edge?"]], { n:3 }) });
    add("live", EX, "", liveT(1));
  }

  /* ---------------- tab 2: join two ---------------- */
  function stepsJr(add, q, R, set){
    const { w, h, s } = q, V = { a:`${vs(R.sum)} cm`, b:`less than ${vs(R.sum)} cm`, c:`more than ${vs(R.sum)} cm` };
    add("pre", "What do you think?", `The rectangle is ${U(R.pr)} round, and the half circle is about ${U(R.ps)} round. Push them together.`, { ask:holdA("How long will the edge of the new shape be?", [["a", `${EXS(`${vs(R.pr)} + ${vs(R.ps)} = ${vs(R.sum)}`)} cm`], ["b", "Less than that"], ["c", "More than that"]]) });
    add("jn", "Push them together", "", { tipNow:() => "Where they meet, there is only the middle of the shape.", ask:askD("Which lines aren’t on the edge any more?", [["Both of the lines where they meet", Yes("one from each shape. Nobody can walk along them now.")], ["Only one of the lines where they meet", "Each shape had its own line there."], ["None of them", "Could the ant still walk along the line in the middle?"]], { n:3 }) });
    add("su", "Walk round it", `The half circle’s curved part is about ${U(s)}.`, { ask:askD("How long is the edge now?", numA(R.t, `${EXS(`${vs(w)} + ${vs(h)} + ${vs(s)} + ${vs(h)} = ${vs(R.t)}`)}.`, [[R.sum, "That counts the line in the middle twice."], [R.t + w, "That still counts the line in the middle."], [R.t - h, "There is a side on the left and a side on the right."], [R.t - w, "The bottom is on the edge too."]], z => U(z)), { n:4, ms:4600 }), w:[LINE(`${vs(w)} + ${vs(h)} + ${vs(s)} + ${vs(h)} = ${vs(R.t)} cm`, { gate:"su", ans:true })] });
    add("ms", "Where did the rest go?", "", { tipNow:() => `The two edges were ${U(R.sum)} altogether. Now there is ${U(R.t)}.${verdict("pre", V, "b")}`, ask:askD(`What happened to the other ${vs(2 * w)} cm?`, [[`It was the join: ${vs(w)} + ${vs(w)}`, Yes("the join was on both edges, so it goes twice.")], [`It was the bottom and the top of the rectangle`, "The bottom is still there."], ["The shapes got smaller", "They are the same size as before. Only the edge has changed."]], { n:3 }), w:[LINE(`${vs(R.sum)} − ${vs(w)} − ${vs(w)} = ${vs(R.t)} cm`, { gate:"ms" })] });
    add("live", EX, "", liveT(2));
  }
  function stepsJw(add, q, R, set){
    const { w, h, u } = q, k = R.v.k, T = R.v, x = u === "m" ? 1 : 10;
    add("pc", "What is on the edge?", `It is a rectangle with half a circle on top. It is ${U(w, u)} across, and the straight sides are ${U(h, u)}.`, { ask:askD("What is the edge made of?", [["3 straight lines, and half a circle", Yes("the line between the two shapes is inside.")], ["4 straight lines, and half a circle", "One of those lines is in the middle. Is it on the edge?"], ["3 straight lines, and a whole circle", "Only half of the circle is there."], ["2 straight lines, and half a circle", "Look at the bottom."]], { n:4, ms:1500 }) });
    add("ar", "The curved part", "The half circle goes all the way across the top.", { ask:askD("How long is the curved part, exactly?", pA(k, `the circle is ${U(w, u)} across, so half of it is ${EXS(`${FR(1, 2)} × ${pT(w)} = ${pT(k)}`)}.`, [[w, `${U(w, u)} is right across the circle, so ${pT(w)} is the whole circle.`], [2 * w, `${U(w, u)} is the diameter, not the radius.`], [r6(k / 2), "That is only a quarter of the circle."], [`<span class="nw">${vs(w)} ${u}</span>`, "That goes straight across. The curve is longer."]], u), { n:4 }), w:[LINE(`${WD("curved")} = ${FR(1, 2)} × ${pT(w)} = ${pT(k)} ${u}`, { gate:"ar" })] });
    add("su", "The whole edge", "Walk all the way round it.", { ask:askD("How long is the whole edge, exactly?", exA(T, `${EXS(`${pT(k)} + ${vs(h)} + ${vs(w)} + ${vs(h)}`)}.`, [[2 * w + 2 * h, k, "That counts the line in the middle."], [w + h, k, "There is a straight side on the left and one on the right."], [0, r6(k + T.n), `Only the ${vs(k)} is multiplied by π.`], [2 * h, k, "The bottom is on the edge too."], [T.n, w, "That uses the whole circle."]], u), { n:4, ms:4600 }), w:[LINE(`${WD("edge")} = ${pT(k)} + ${vs(h)} + ${vs(w)} + ${vs(h)}`, { gate:"su" }), LINE(`${WD("edge")} = ${txV(T)} ${u}`, { gate:"su", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is that?", numA(rd1(R.t), `${EXS(`${txV(T)} ≈ ${V1(R.t)}`)}.`, [[rd1((k + T.n) * PI), `Only the ${vs(k)} is multiplied by π.`], [rd1(R.t + w), "That counts the line in the middle."], [rd1(k * PI), "That is only the curved part."], [rd1(k * 3 + T.n), "That is with exactly 3. Use the π button."]], z => UA(z, u)), { n:4 }), w:[LINE(`${WD("edge")} ≈ ${V1(R.t)} ${u}`, { gate:"ap" })] });
    add("ta", `Make it ${vs(x)} ${u} taller`, "It is still the same width.", { ask:askD("How much longer is the edge?", numA(2 * x, "both of the straight sides are longer. Nothing else has changed.", [[x, "There are two straight sides."], [4 * x, "The bottom and the curved part haven’t changed."], [rd1(x * PI), "Is the curved part any longer?"]], z => U(z, u)), { n:3, ms:1500 }) });
    add("live", EX, "", liveT(2));
  }
  function stepsJm(add, q, R, set){
    const cn = q.c === "con", { r } = q, T = R.v, k = T.k, SM = NK(R.A.n + R.B.n, R.B.k);
    add("pc", "What is on the edge?", cn ? `Half a circle sits on a triangle. Both long sides of the triangle are ${U(q.s)}, and the half circle has a radius of ${U(r)}.` : `A quarter of a circle sits against a square. Each side of the square is ${U(r)}.`, { ask:askD("What is the edge made of?", cn ? [["2 straight lines, and half a circle", Yes("the line where they meet is inside.")], ["3 straight lines, and half a circle", "One of those lines is in the middle. Is it on the edge?"], ["2 straight lines, and a whole circle", "Only half of the circle is there."]] : [["4 straight lines, and a quarter of a circle", Yes(`3 sides of the square, and one radius of the quarter circle.`)], ["5 straight lines, and a quarter of a circle", "One of those lines is in the middle. Is it on the edge?"], ["3 straight lines, and a quarter of a circle", "Look along the bottom. It goes past the square."]], { n:3 }) });
    add("wa", "One way: walk round it", "", { tipNow:() => `The curved part is ${EXS(cn ? `${FR(1, 2)} × ${pT(2 * r)} = ${pT(k)}` : `${FR(1, 4)} × ${pT(2 * r)} = ${pT(k)}`)} cm.`, ask:askD("How long is the edge, exactly?", exA(T, cn ? `${EXS(`${pT(k)} + ${vs(q.s)} + ${vs(q.s)}`)}.` : `${EXS(`${pT(k)} + 4 × ${vs(r)}`)}.`, [[T.n + R.j, k, "That counts the line in the middle."], [cn ? q.s : 3 * r, k, cn ? "The triangle has two long sides on the edge." : "Look along the bottom again."], [0, r6(k + T.n), `Only the ${vs(k)} is multiplied by π.`], [T.n, 2 * r, "That uses the whole circle."]]), { n:4, ms:4200 }), w:[LINE(`${WD("walk round")} = ${txV(T)} cm`, { gate:"wa", ans:true })] });
    add("wb", "Another way: start with both edges", `The ${cn ? "triangle" : "square"} is ${U(R.A.n)} round. The ${cn ? "half" : "quarter"} circle is ${PQ(R.B)} round.`, { ask:askD(`That is ${PX(SM)} altogether. What do you take off?`, [[`${U(2 * R.j)}: the join, twice`, Yes(`the join was on both edges. ${EXS(`${txV(SM)} − ${vs(2 * R.j)} = ${txV(T)}`)}.`)], [`${U(R.j)}: the join, once`, `That leaves ${PX(NK(SM.n - R.j, SM.k))}. Which of the two shapes still has the join in it?`], ["Nothing", "Then the join is counted, and it isn’t on the edge."]], { n:3, ms:2600 }), w:[LINE(`${WD("both")} = ${vs(R.A.n)} + ${txV(R.B)} = ${txV(SM)}`, { gate:"wb" }), LINE(`${txV(SM)} − 2 × ${vs(R.j)} = ${txV(T)} cm`, { gate:"wb" })] });
    add("wh", "Which way for this shape?", "Count the lengths that you need for each way.", { ask:askD("Which one takes less work here?", [["Walking round it", Yes(cn ? "3 lengths to add. The other way adds 5, then takes 2 off." : "5 lengths to add. The other way adds 7, then takes 2 off.")], ["Starting with both edges", "Count again: how many lengths does it add, and how many does it take off?"], ["They take just as much work", "Count the lengths that each one uses."]], { n:3 }) });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is the edge?", numA(rd1(R.t), `${EXS(`${txV(T)} ≈ ${V1(R.t)}`)}.`, [[rd1((k + T.n) * PI), `Only the ${vs(k)} is multiplied by π.`], [rd1(R.t + R.j), "That counts the line in the middle."], [rd1(k * PI), "That is only the curved part."], [rd1(k * 2 * PI + T.n), "That curved part is twice as long."]], z => UA(z)), { n:4 }), w:[LINE(`${WD("edge")} ≈ ${V1(R.t)} cm`, { gate:"ap" })] });
    add("live", EX, "", liveT(2));
  }
  function stepsBt(add, q, R, set){
    const { w, h } = q, T = R.v, k = T.k, V = { a:"the one with the half circle on top", b:"the one with the bite out of it", c:"neither" }, x = k * PI - w;
    add("pre", "What do you think?", `Both rectangles are ${U(w)} by ${U(h)}, and both half circles are the same size.`, { ask:holdA("Which one has the longer edge?", [["a", "The one with the half circle on top"], ["b", "The one with the bite out of it"], ["c", "They are the same"]]) });
    add("bu", "The half circle on top", `The half circle is ${U(w)} across.`, { ask:askD("How long is the edge, exactly?", exA(T, `${EXS(`${pT(k)} + ${vs(h)} + ${vs(w)} + ${vs(h)}`)}.`, [[T.n + w, k, "That counts the line in the middle."], [T.n, w, "That uses the whole circle."], [w + h, k, "There are two sides."], [0, r6(k + T.n), `Only the ${vs(k)} is multiplied by π.`]]), { n:4, ms:4200 }), w:[LINE(`${WD("on top")} = ${txV(T)} cm`, { gate:"bu" })] });
    add("bi", "The bite", "Now walk round the one with the bite out of it.", { tipNow:() => `Now walk round the one with the bite out of it.${told("bi") ? verdict("pre", V, "c") : ""}`, ask:askD("How long is its edge, exactly?", exA(T, "the same bottom, the same two sides and the same half circle.", [[T.n + w, k, "The top of the rectangle isn’t there any more."], [T.n + w, 0, "That was the rectangle before the bite. Walk along the curve."], [T.n, 0, "The ant has to walk along the curve as well."], [T.n, r6(k / 2), "The curve is half of a circle, just like before."]]), { n:4, ms:4200 }), w:[LINE(`${WD("bite")} = ${txV(T)} cm`, { gate:"bi", ans:true })] });
    add("wh", "Why?", "Lay the two edges one above the other.", { ask:askD("Why are they the same?", [["The same curve has taken the place of the same straight line", Yes("it doesn’t matter which way the curve bends.")], ["The two shapes have the same area", "One has more inside it than the other. Look at them again."], ["It is only luck, with these numbers", `Which of the parts would be different with other numbers?`]], { n:3 }) });
    add("re", "And the plain rectangle?", `Before that, the rectangle was ${U(R.re)} round.`, { ask:askD("A bite takes something away. What does it do to the edge?", [[`Makes it longer, by about ${V1(x)} cm`, Yes(`${EXS(`${pT(k)} − ${vs(w)} ≈ ${V1(x)}`)}. The curve is longer than the straight line it replaced.`)], [`Makes it shorter, by ${vs(w)} cm`, "The straight line has gone, but something has taken its place."], ["Nothing: it stays the same", `Which is longer, the curve or the straight line?`]], { n:3 }), w:[LINE(`${pT(k)} − ${vs(w)} ≈ ${V1(x)} cm`, { gate:"re" })] });
    add("live", EX, "", liveT(2));
  }
  function stepsTw(add, q, R, set){
    const { p } = q, D = R.D, n = p.length, V = { a:"the one big arc", b:`the ${wN(n)} small ones`, c:"neither" }, L = p.map(d => pT(r6(d / 2)));
    add("pre", "What do you think?", `An ant goes from A to B. It can go over one big half circle, or over ${wN(n)} small ones.`, { ask:holdA("Which way is shorter?", [["a", "Over the big one"], ["b", `Over the ${wN(n)} small ones`], ["c", "They are the same"]]) });
    add("bg", "Over the big one", `From A to B is ${U(D)} in a straight line.`, { ask:askD("How long is the big arc, exactly?", pA(r6(D / 2), `${EXS(`${FR(1, 2)} × ${pT(D)} = ${pT(r6(D / 2))}`)}.`, [[D, "That is a whole circle."], [r6(D / 4), "That is a quarter of a circle."], [`<span class="nw">${vs(D)} cm</span>`, "That is the straight line."], [2 * D, `${U(D)} is the diameter, not the radius.`]]), { n:4, ms:2400 }), w:[LINE(`${WD("big")} = ${pT(r6(D / 2))} cm`, { gate:"bg" })] });
    add("sm", "Over the small ones", `The small ones are ${p.slice(0, -1).map(d => vs(d)).join(", ")} and ${U(p[n - 1])} across.`, { tipNow:() => `The small ones are ${p.slice(0, -1).map(d => vs(d)).join(", ")} and ${U(p[n - 1])} across.${told("sm") ? verdict("pre", V, "c") : ""}`, ask:askD("How long are they altogether?", pA(r6(D / 2), `${EXS(`${L.join(" + ")} = ${pT(r6(D / 2))}`)}.`, [[D, "Those are whole circles. The ant only goes over the top half of each one."], [r6(p[0] / 2), "That is only the first one."], [r6(D / 4), "Half of each circle, not a quarter."], [r6(D / 2 + 1), `Add them again: ${L.join(", ")}.`]]), { n:4, ms:3000 }), w:[LINE(`${WD("small")} = ${L.join(" + ")} = ${pT(r6(D / 2))} cm`, { gate:"sm", ans:true })] });
    add("wh", "Is it always like that?", "Change where the small ones meet.", { ask:askD("Will the two ways still be the same?", [["Yes, always", Yes(`each arc is half of π times its own diameter, and the small diameters add up to the big one.`)], ["Only if the small ones are the same size", same(p[0], p[1]) ? "Try one that is 1 cm across, and one that takes up the rest." : "These ones aren’t the same size, and it worked."], ["No, it was only luck", `Add the diameters of the small ones. What do you get?`]], { n:3 }) });
    add("mo", "A hundred tiny ones", "Now imagine 100 tiny half circles in a row, from A to B.", { ask:askD("How long is the way over all of them?", [[`Still ${pT(r6(D / 2))} cm, about ${V1(D * PI / 2)} cm`, Yes(`it looks almost like the straight line, but every tiny bump is still half a circle.`)], [`${vs(D)} cm, like the straight line`, `It looks like a straight line. But each bump is about 1.57 times as long as it is wide.`], ["Much longer, because there are 100 of them", "There are 100, but each one is tiny."]], { n:3 }) });
    add("live", EX, "", liveT(2));
  }
  /* ---------------- tab 3: round the bends ---------------- */
  const M_ = v => U(v, "m"), F2 = v => v.toFixed(2), UF = v => `<span class="nw">${F2(v)} m</span>`, UaF = v => `<span class="nw">about ${F2(v)} m</span>`;
  function stepsTk(add, q, R, set){
    const { w, b, D } = q, T = R.t;
    add("pc", "What is one lap?", `Each straight is ${M_(w)}. Each bend is about ${M_(b)}, measured along the inside line.`, { ask:askD("What does a runner go along in one lap?", [["2 straights and 2 bends", Yes("straight, bend, straight, bend, and back to the start.")], ["1 straight and 1 bend", "That gets the runner to the other side. How far is it back to the start?"], ["2 straights and 1 bend", "There is a bend at each end."], ["4 straights and 2 bends", "Follow the line with your finger. Count as you go."]], { n:4 }) });
    add("su", "How far is one lap?", "Run round it once.", { ask:askD("How far is it round the track?", numA(T, `${EXS(`${vs(w)} + ${vs(b)} + ${vs(w)} + ${vs(b)} = ${vs(T)}`)}.`, [[w + b, "That is only half way round."], [2 * w + b, "There are two bends."], [2 * b, "That is only the bends."], [w + 2 * b, "There are two straights."]], z => M_(z)), { n:4, ms:5200 }), w:[LINE(`${vs(w)} + ${vs(b)} + ${vs(w)} + ${vs(b)} = ${vs(T)} m`, { gate:"su", ans:true })] });
    add("cr", "Slide the bends together", "Take the straights away, and push the two ends together.", { ask:askD("What do the two bends make?", [[`One whole circle, ${vs(2 * b)} m round`, Yes(`each bend is half of it. ${EXS(`2 × ${vs(b)} = ${vs(2 * b)}`)}.`)], ["Half of a circle", "That is only one of the bends."], [`Two whole circles, ${vs(2 * b)} m round`, "Each bend turns you round half way."]], { n:3, ms:2400 }), w:[LINE(`${vs(2 * w)} + ${vs(2 * b)} = ${vs(T)} m`, { gate:"cr" })] });
    add("nl", `How many laps is ${vs(D)} m?`, `One lap is ${M_(T)}.`, { ask:askD(`How many laps are there in ${M_(D)}?`, numA(R.n, `${EXS(`${vs(D)} ÷ ${vs(T)} = ${vs(R.n)}`)}.`, [[R.n * 2, `That is with ${M_(w + b)}, which is only half a lap.`], [R.n + 1, `${EXS(`${vs(R.n + 1)} × ${vs(T)} = ${vs((R.n + 1) * T)}`)}. That is too far.`], [r6(R.n / 2), `${EXS(`${vs(r6(R.n / 2))} × ${vs(T)} = ${vs(R.n / 2 * T)}`)}. That isn’t far enough.`], [R.n - 1, `${EXS(`${vs(R.n - 1)} × ${vs(T)} = ${vs((R.n - 1) * T)}`)}. That isn’t far enough.`]], z => N(z)), { n:4 }), w:[LINE(`${vs(D)} ÷ ${vs(T)} = ${vs(R.n)} ${WD("laps")}`, { gate:"nl" })] });
    add("live", EX, "", liveT(3));
  }
  function stepsTl(add, q, R, set){
    const { w, d, u } = q, B = q.c === "blt", en = B ? "ends" : "bends", x = u === "m" && !B ? 10 : u === "m" ? 1 : 10, T = R.v;
    add("cr", B ? "Push the rollers together" : "Slide the bends together", B ? `A belt goes round two rollers. Each roller is ${U(d, u)} across, and their middles are ${U(w, u)} apart.` : `Each straight is ${U(w, u)}, and it is ${U(d, u)} from one straight to the other.`, { ask:askD(B ? "The belt goes round both ends. What do the two curved parts make?" : "What do the two bends make?", [[`One whole circle, ${U(d, u)} across`, Yes("each end is half of it.")], [`Two whole circles, ${U(d, u)} across`, B ? "The belt only touches half of each roller." : "Each bend turns you round half way."], [`One whole circle, ${U(2 * d, u)} across`, `${U(d, u)} is already all the way across.`]], { n:3, ms:2400 }) });
    add("ar", `Both ${en}`, `Together the two ${en} make a circle that is ${U(d, u)} across.`, { ask:askD(`How long are both ${en} together, exactly?`, pA(d, `${EXS(`π × ${vs(d)} = ${pT(d)}`)}.`, [[2 * d, `${U(d, u)} is the diameter, not the radius.`], [d / 2, `That is only one of the ${en}.`], [`<span class="nw">${vs(d)} ${u}</span>`, "That goes straight across, not round."], [r6(d * d / 4), "That is the area inside the circle."]], u), { n:4 }), w:[LINE(`${WD(`both ${en}`)} = π × ${vs(d)} = ${pT(d)} ${u}`, { gate:"ar" })] });
    add("su", B ? "The whole belt" : "The whole lap", B ? "Go all the way round it." : "Run all the way round it.", { ask:askD(B ? "How long is the belt, exactly?" : "How far is one lap, exactly?", exA(T, `two straight parts of ${U(w, u)}, and the circle.`, [[w, d, "There are two straight parts."], [0, 2 * w + d, `Only the ${vs(d)} is multiplied by π.`], [2 * w + 2 * d, d, `The lines from one straight to the other aren’t on the edge.`], [2 * w, d / 2, `That is only one of the ${en}.`], [2 * w, 2 * d, `Together the ${en} make one circle, not two.`]], u), { n:4, ms:5200 }), w:[LINE(`${WD(B ? "belt" : "lap")} = 2 × ${vs(w)} + ${pT(d)} = ${txV(T)} ${u}`, { gate:"su", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is that?", numA(rd1(R.t), `${EXS(`${txV(T)} ≈ ${V1(R.t)}`)}.`, [[rd1((2 * w + d) * PI), `Only the ${vs(d)} is multiplied by π.`], [rd1(w + d * PI), "There are two straight parts."], [rd1(2 * w + d * PI / 2), `There is a curved part at each end.`], [rd1(2 * w + 2 * d * PI), `Together the ${en} make one circle, not two.`]], z => UA(z, u)), { n:4 }), w:[LINE(`${WD(B ? "belt" : "lap")} ≈ ${V1(R.t)} ${u}`, { gate:"ap" })] });
    add("nx", B ? "Move the rollers apart" : "Longer straights", B ? `Move one roller ${U(x, u)} further away.` : `Make both straights ${U(x, u)} longer. The ${en} stay the same.`, { ask:askD(B ? "How much longer does the belt need to be?" : "How much further is a lap?", numA(2 * x, `there are two straight parts, and the ${en} haven’t changed.`, [[x, "There are two straight parts."], [4 * x, `The ${en} haven’t changed.`], [rd1(x * PI), `The ${en} haven’t changed. Only the straight parts have.`]], z => U(z, u)), { n:3, ms:1600 }), w:[LINE(`2 × ${vs(x)} = ${vs(2 * x)} ${u} ${WD(B ? "longer" : "further")}`, { gate:"nx" })] });
    add("live", EX, "", liveT(3));
  }
  function stepsLn(add, q, R, set){
    const { w, d, g } = q, [A, B] = q.nm, V = { a:`${vs(g)} m`, b:`about ${V1(R.df)} m`, c:"that it depends on the track" };
    add("pre", "What do you think?", `${A} runs along the inside line. ${B} runs ${M_(g)} further out, all the way round.`, { ask:holdA(`How much further does ${B} run in one lap?`, [["a", M_(g)], ["b", UA(rd1(R.df), "m")], ["c", "It depends how big the track is"]]) });
    add("lp", `${A}’s lap`, `The straights are ${M_(w)}. ${A}’s bends are ${M_(d)} across.`, { ask:askD(`How far does ${A} run, exactly?`, exA(R.v, "two straights, and two bends that make one circle.", [[w, d, "There are two straights."], [2 * w, 2 * d, `${M_(d)} is the diameter, not the radius.`], [2 * w, d / 2, "That is only one of the bends."], [0, 2 * w + d, `Only the ${vs(d)} is multiplied by π.`]], "m"), { n:4, ms:4600 }), w:[LINE(`${WD(A)} = ${txV(R.v)} m`, { gate:"lp" })] });
    add("wd", `${B}’s bends`, `${B} is ${M_(g)} outside the line, on both sides of the track.`, { ask:askD(`How far across are ${B}’s bends?`, numA(R.d2, `${EXS(`${vs(g)} + ${vs(d)} + ${vs(g)} = ${vs(R.d2)}`)}.`, [[r6(d + g), `${B} is ${M_(g)} further out on both sides.`], [d, `That is ${A}’s.`], [r6(d + 4 * g), `${B} is only ${M_(g)} further out on each side.`]], z => M_(z)), { n:3 }), w:[LINE(`${WD(`${B}’s bends`)} = ${vs(d)} + 2 × ${vs(g)} = ${vs(R.d2)} m`, { gate:"wd" })] });
    add("nl", `${B}’s lap`, `${B}’s bends are ${M_(R.d2)} across. The straights are still ${M_(w)}.`, { ask:askD(`How far does ${B} run, exactly?`, exA(NK(2 * w, R.d2), "the straights are the same length. Only the circle is bigger.", [[r6(2 * w + 2 * g), R.d2, `${B}’s straights are just as long as ${A}’s.`], [2 * w, d, `That is ${A}’s lap.`], [2 * w, r6(2 * R.d2), `${M_(R.d2)} is the diameter, not the radius.`]], "m"), { n:4, ms:4600 }), w:[LINE(`${WD(B)} = ${txV(NK(2 * w, R.d2))} m`, { gate:"nl" })] });
    add("df", "How much further?", "", { tipNow:() => `${told("df") ? `${verdict("pre", V, "b").trim()} ` : ""}The straights cancel out.`, ask:askD(`How much further does ${B} run?`, [[`${piU(2 * g, "m")}, about ${V1(R.df)} m`, Yes(`${EXS(`${pT(R.d2)} − ${pT(d)} = ${pT(2 * g)}`)}.`)], [`${M_(2 * g)}`, `The bends are ${M_(2 * g)} further across. How much further round is that?`], [`${piU(g, "m")}, about ${V1(R.df / 2)} m`, `${B} is ${M_(g)} further out on both sides.`]], { n:3 }), w:[LINE(`${pT(R.d2)} − ${pT(d)} = ${pT(2 * g)} ≈ ${V1(R.df)} m`, { gate:"df", ans:true })] });
    add("sg", "Make it fair", `${A} and ${B} race for one lap, to the same finish line.`, { ask:askD(`Where should ${B} start?`, [[`About ${V1(R.df)} m in front of ${A}`, Yes("then they both run just as far.")], [`Next to ${A}`, `Then ${B} runs about ${V1(R.df)} m further.`], [`About ${V1(R.df)} m behind ${A}`, `${B}’s lap is already longer. Would that help?`]], { n:3, ms:3000 }) });
    add("re", "Now a much bigger track", `Think of a track ten times as big. ${B} is still ${M_(g)} further out.`, { ask:askD(`How much further does ${B} run now?`, [[`Still about ${V1(R.df)} m`, Yes(`${vs(2 * g)} more metres across is always ${pT(2 * g)} more metres round.`)], ["Ten times as much", `The laps are much longer. But how much further across are ${B}’s bends than ${A}’s?`], ["Hardly anything", `Work it out: how much further across are ${B}’s bends than ${A}’s?`]], { n:3 }) });
    add("live", EX, "", liveT(3));
  }
  function stepsRr(add, q, R, set){
    const { w, h, r, u } = q, a = w - 2 * r, b = h - 2 * r, it = the_(q.n);
    add("cn", "Slide the corners together", `${cap(q.n)} is ${U(w, u)} by ${U(h, u)}. Its corners are rounded: each one is part of a circle with a radius of ${U(r, u)}.`, { ask:askD("What do the four corners make?", [[`One whole circle, with a radius of ${U(r, u)}`, Yes("each corner is a quarter of it.")], [`Half of a circle`, "Each corner is a quarter of a circle. How many corners are there?"], ["Four whole circles", "Each corner is only a quarter of a circle."]], { n:3, ms:2600 }) });
    add("sl", "The straight parts", `Each corner takes ${U(r, u)} off the end of a side.`, { ask:askD("How long are the straight parts altogether?", numA(R.st, `${EXS(`2 × ${vs(a)} + 2 × ${vs(b)} = ${vs(R.st)}`)}.`, [[R.sq, "That is with square corners. Each side is shorter than that."], [R.sq - 4 * r, "Each side loses some at both ends."], [a + b, "There are two long sides and two short sides."], [R.sq - 2 * r, "All four sides are shorter, at both ends."]], z => U(z, u)), { n:4, ms:1500 }), w:[LINE(`${WD("straight")} = 2 × ${vs(a)} + 2 × ${vs(b)} = ${vs(R.st)} ${u}`, { gate:"sl" })] });
    add("su", "The whole edge", `Now go all the way round ${it}.`, { ask:askD("How long is the whole edge, exactly?", exA(R.v, "the four straight parts, and one circle.", [[R.sq, 2 * r, "That uses the full length of every side. The corners have replaced some of it."], [R.st, r, `The radius is ${U(r, u)}, so all the way round is 2 × π × ${vs(r)}.`], [0, R.st + 2 * r, `Only the ${vs(2 * r)} is multiplied by π.`], [R.st, 8 * r, "That is four whole circles."]], u), { n:4, ms:5000 }), w:[LINE(`${WD("edge")} = ${txV(R.v)} ${u}`, { gate:"su", ans:true })] });
    add("ap", "Roughly", "Use the π button. Give one decimal place.", { ask:askD("About how long is that?", numA(rd1(R.t), `${EXS(`${txV(R.v)} ≈ ${V1(R.t)}`)}.`, [[rd1(R.sq + 2 * r * PI), "That uses the full length of every side."], [rd1((R.st + 2 * r) * PI), `Only the ${vs(2 * r)} is multiplied by π.`], [rd1(R.st + r * PI), "That is only half of the circle."], [rd1(R.st), "That is only the straight parts."]], z => UA(z, u)), { n:4 }), w:[LINE(`${WD("edge")} ≈ ${V1(R.t)} ${u}`, { gate:"ap" })] });
    add("sv", "Square corners, or round ones?", `With square corners the edge would be ${U(R.sq, u)}.`, { ask:askD("What does rounding the corners do to the edge?", [[`Makes it shorter, by about ${V1(R.sv)} ${u}`, Yes("each curve cuts a corner off, and that is a short cut.")], ["Makes it longer, because a curve is longer than a straight line", "Longer than the straight line between its ends. But the corner went out and round."], ["Nothing: it stays the same", `Compare ${U(R.sq, u)} with ${UA(R.t, u)}.`]], { n:3, ms:1500 }), w:[LINE(`${vs(R.sq)} − (${txV(R.v)}) ≈ ${V1(R.sv)} ${u}`, { gate:"sv" })] });
    add("live", EX, "", liveT(3));
  }
  function stepsSt(add, q, R, set){
    const { n } = q, r1 = R.r1, rn = R.rn, sw = 2 * TK.w;
    add("ra", "Lane 1", `The straights are ${UF(TK.w)}. The inside edge of lane 1 has a radius of ${UF(TK.r)} on the bends. Nobody runs right on the edge, so lane 1 is measured ${UF(TK.a)} out from it.`, { ask:askD("What radius do you use for lane 1?", numA(r1, `${EXS(`${F2(TK.r)} + ${F2(TK.a)} = ${F2(r1)}`)}.`, [[TK.r, "That is the inside edge. The runner is a little further out."], [r6(TK.r - TK.a), "The runner is outside that edge, not inside it."], [r6(TK.r + TK.g), "That is the outside edge of lane 1."]], z => UF(z)), { n:4 }), w:[LINE(`${WD("lane 1:")} ${F2(TK.r)} + ${F2(TK.a)} = ${F2(r1)} m`, { gate:"ra" })] });
    add("lp", "One lap in lane 1", "Two straights, and two bends that make one circle.", { ask:askD("How far is one lap in lane 1?", numA(r6(+F2(R.l1)), `${EXS1(`2 × ${F2(TK.w)} + 2π × ${F2(r1)}`)} ${EXS1(`≈ ${F2(R.l1)}`)}.`, [[r6(+F2(sw + PI * r1)), "That is only one of the bends."], [r6(+F2(TK.w + 2 * PI * r1)), "There are two straights."], [r6(+F2(2 * PI * r1)), "That is only the bends."], [r6(+F2(sw + 2 * PI * TK.r)), "That is along the inside edge. Use the lane 1 radius."]], z => UaF(z)), { n:4, ms:5200 }), w:[LINE(`2 × ${F2(TK.w)} + 2π × ${F2(r1)} ≈ ${F2(R.l1)} m`, { gate:"lp" })] });
    add("nl", `Now lane ${n}`, `Every lane is ${UF(TK.g)} wide. From lane 2 on, lanes are measured ${UF(TK.b)} out from their inside edge.`, { ask:askD(`What radius do you use for lane ${n}?`, numA(rn, `${EXS(`${F2(TK.r)} + ${n === 2 ? F2(TK.g) : `${n - 1} × ${F2(TK.g)}`} + ${F2(TK.b)} = ${F2(rn)}`)}.`, [[r6(rn + TK.g), `There ${n === 2 ? "is only 1 lane" : `are only ${n - 1} lanes`} inside lane ${n}.`], [r6(rn - TK.b), `That is the inside edge of lane ${n}.`], [r6(rn + TK.a - TK.b), `Only lane 1 uses ${UF(TK.a)}.`], [r1, "That is lane 1."]], z => UF(z)), { n:4 }), w:[LINE(`${WD(`lane ${n}:`)} ${F2(TK.r)} + ${n === 2 ? F2(TK.g) : `${n - 1} × ${F2(TK.g)}`} + ${F2(TK.b)} = ${F2(rn)} m`, { gate:"nl" })] });
    add("df", `One lap in lane ${n}`, "The straights are the same length.", { ask:askD(`How far is one lap in lane ${n}?`, numA(r6(+F2(R.ln)), `${EXS1(`2 × ${F2(TK.w)} + 2π × ${F2(rn)}`)} ${EXS1(`≈ ${F2(R.ln)}`)}.`, [[r6(+F2(sw + PI * rn)), "That is only one of the bends."], [r6(+F2(TK.w + 2 * PI * rn)), "There are two straights."], [r6(+F2(R.l1 + rn - r1)), `Lane ${n} is ${UF(r6(rn - r1))} further out. That isn’t how much further round it is.`], [r6(+F2(2 * PI * rn)), "That is only the bends."]], z => UaF(z)), { n:4, ms:5200 }), w:[LINE(`2 × ${F2(TK.w)} + 2π × ${F2(rn)} ≈ ${F2(R.ln)} m`, { gate:"df" })] });
    add("sg", "The stagger", "In a 400 m race, every runner stays in one lane for the whole lap, and they all finish at the same line.", { ask:askD(`How far in front of lane 1 does lane ${n} start?`, numA(r6(+F2(R.sg)), `${EXS(`${F2(R.ln)} − ${F2(R.l1)} = ${F2(R.sg)}`)}. This is how a real track is marked.`, [[r6(+F2(rn - r1)), `Lane ${n} is that much further out. How much further round is it?`], [r6(+F2(R.sg / 2)), "That is for one bend. A lap has two."], [r6(+F2(2 * R.sg)), "Subtract one lap from the other."]], z => UaF(z)), { n:3, ms:3200 }), w:[LINE(`${F2(R.ln)} − ${F2(R.l1)} = ${F2(R.sg)} m`, { gate:"sg", ans:true })] });
    add("hl", "What about 200 m?", "A 200 m race starts at the beginning of a bend. It is one bend, and then one straight.", { ask:askD(`How far in front does lane ${n} start in a 200 m race?`, [[`Half as far: ${UaF(R.sg / 2)}`, Yes("the extra distance is all in the bends, and there is only one of them.")], [`Just as far: ${UaF(R.sg)}`, "That is for two bends."], ["Next to lane 1, because it is a short race", "There is still a bend, and the outside of it is longer."]], { n:3 }), w:[LINE(`${F2(R.sg)} ÷ 2 ${same(+F2(R.sg) / 2, +F2(R.sg / 2)) ? "=" : "≈"} ${F2(R.sg / 2)} m`, { gate:"hl" })] });
    add("live", EX, "", liveT(3));
  }

  /* ---------------- tab 4: the studio ---------------- */
  const SHPN = { rec:"rectangle", tri:"triangle", sem:"half circle", qua:"quarter circle" }, vP = v => v.k && v.n ? txV(v) : v.k ? pV(v.k) : vs(v.n), lsE = E => E.map(e => vP(e.v)).join(" + ");
  const briefT = q => q.lv === "spicy" && q.x ? `Make a garden with an edge of exactly ${PQ(NK(q.x[0], q.x[1]), "m")}. Can you find another one?` : `You have ${M_(q.N)} of edging. Design a garden that uses as much of it as you can.${q.lv === "sweet" ? "" : q.lv === "mild" ? " The tool gives you the lengths, and you add them up." : " You work out how long the edge is."}`;
  function stepsDs(add, q, R, set){
    const g = q.g, Z = R.Z, T = R.v, L = Z.J[0].v.n, cut = !!g.cut, sweet = q.lv === "sweet", N_ = q.N, lf = N_ - R.t, a1 = rd1(R.t), l1 = rd1(Math.abs(r6(N_ - a1))), cv = Z.E.find(e => e.t === "a"), st = Z.E.filter(e => e.t === "l").map(e => vs(e.v.n)), ok = lf >= 0, jn = cut ? "the line across the gap" : "the line where they meet";
    const nm = cut ? `This garden is a rectangle, with a ${SHPN[g.b]} cut out of it for a pond.` : `This garden is a ${SHPN[g.a]} joined to a ${SHPN[g.b]}.`;
    add("jn", "Which lines need edging?", `You have ${M_(N_)} of edging to put round a garden. ${nm}`, { ask:askD("Which line doesn’t need any edging?", [[cap(jn), Yes(cut ? "nothing is there any more. The edging goes along the curve." : "there is garden on both sides of it.")], ["The curved one", "That is on the outside of the garden."], ["None: they all need it", cut ? "Look at the gap. Is the garden still there?" : "Is there a line with garden on both sides of it?"]], { n:3, ms:1500 }) });
    if(!sweet) add("su", "How much edging, exactly?", "Go all the way round it.", { ask:askD("How long is the edge, exactly?", exA(T, `${EXS(`${lsE(Z.E)} = ${txV(T)}`)}.`, [[T.n + L, T.k, `That counts ${jn}.`], [0, r6(T.n + T.k), `Only the ${vs(T.k)} is multiplied by π.`], [T.n, r6(T.k * 2), g.a === "qua" || g.b === "qua" ? "That is too much of the circle. It is a quarter of one." : "That uses the whole circle."], [T.n, r6(T.k / 2), "That is only half of the curve."], [r6(T.n - L), T.k, "Count the straight parts again."]], "m"), { n:4, ms:5000 }), w:[LINE(`${lsE(Z.E)} = ${txV(T)} m`, { gate:"su" })] });
    add("ap", sweet ? "How much edging?" : "Roughly", sweet ? `The curved part is about ${UA(nmV(cv.v), "m").replace(/≈ ?/, "")}.` : "Use the π button. Give one decimal place.", { ask:askD("About how much edging does it need?", numA(a1, sweet ? `${EXS(`${st.join(" + ")} + ${V1(nmV(cv.v))} = ${V1(R.t)}`)}.` : `${EXS(`${txV(T)} ≈ ${V1(R.t)}`)}.`, [[rd1(R.t + L), `That counts ${jn}.`], [rd1(nmV(cv.v)), "That is only the curved part."], sweet ? [rd1(R.t - Z.E.find(e => e.t === "l").v.n), "One of the straight parts is missing."] : [rd1((T.n + T.k) * PI), `Only the ${vs(T.k)} is multiplied by π.`], sweet ? [T.n, "That is only the straight parts."] : [rd1(T.n + T.k * 2 * PI), "That is too much of the circle."]], z => UA(z, "m")), { n:4, ms:sweet ? 5000 : 0 }), w:[LINE(`${sweet ? `${st.join(" + ")} + ${V1(nmV(cv.v))} =` : `${txV(T)} ≈`} ${V1(R.t)} m`, { gate:"ap", ans:true })] });
    add("br", `Is ${vs(N_)} m enough?`, "", { tipNow:() => `It needs about ${V1(R.t)} m, and you have ${M_(N_)}.`, ask:askD(`Can you go round it with ${M_(N_)}?`, [[ok ? `Yes, with about ${V1(l1)} m left` : `No, it is about ${V1(l1)} m too long`, Yes(`${EXS(ok ? `${vs(N_)} − ${V1(a1)} = ${V1(l1)}` : `${V1(a1)} − ${vs(N_)} = ${V1(l1)}`)}.`)], [ok ? `No, it is about ${V1(l1)} m too long` : `Yes, with about ${V1(l1)} m left`, "Which is more: what you have, or what you need?"], [ok ? "Yes, with nothing left" : `Yes, it is just enough`, `Compare ${V1(R.t)} with ${vs(N_)}.`]], { n:3, ms:900 }), w:[LINE(ok ? `${vs(N_)} − ${V1(a1)} = ${V1(l1)} m ${WD("left")}` : `${V1(a1)} − ${vs(N_)} = ${V1(l1)} m ${WD("too long")}`, { gate:"br" })] });
    add("live", "The design studio", "", liveT(4));
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hits = []; G.HL = []; ({ sl:pSl, hq:pHq, se:pSe, wi:pWi, cu:pCu, jr:pJr, jw:pJw, jm:pJm, bt:pBt, tw:pTw, tk:pTk, tl:pTl, ln:pLn, rr:pRr, st:pSt, ds:pDs })[S.q.kind](sp, k, b); return sp; }
  const TEALC = "#0d9488", TEALT = "#0f766e", PINK = "#db2777", PINKT = "#be185d", ARC2 = "#ddd6fe", ARCM = "#a78bfa", F1C = "#eff6ff", F2C = "#fef3c7", PZC = "#fde68a";
  const Us = (v, u) => `${vs(v, 2)} ${u || "cm"}`, Ua = (v, u) => `≈ ${V1(v)} ${u || "cm"}`, pS = (k, u) => `${pT(k)} ${u || "cm"}`, dgS = a => `${vs(a, 1)}°`, at0 = (k, i) => G.card || IDX[i] == null ? 0 : rv(k, i), on_ = (k, i) => isS(k, i) || atS(k, i);
  const W_ = (sp, key, x, y, t, o) => { if(o && o.o != null && o.o <= .01) return; sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .98, c:COL.line, fix:true, own:true }, o || {}))); };
  /* words that must stay inside the room b: the type gets smaller when they are too long */
  const Wf = (sp, key, b, x, y, t, o) => { o = Object.assign({ cls:"ui", fs:G.u * .98 }, o || {}); const a = o.a || "middle", mx = a === "start" ? b.x + b.w - x : a === "end" ? x - b.x : 2 * Math.min(x - b.x, b.x + b.w - x), w = txW(t, o.fs, o.cls); if(w > mx && a === "middle"){ const h = Math.min(w, b.w - 2) / 2; if(w > b.w - 2) o.fs *= (b.w - 2) / w; x = clamp(x, b.x + h, b.x + b.w - h); } else if(w > mx) o.fs *= Math.max(.5, mx / w); W_(sp, key, x, y, t, o); };
  const polar = (F, a, r) => F.P(onC(a, r)), SW = () => elw() * 1.25;

  /* the angle at the middle, with its number: inside when there is room for it, outside the rim when there isn’t */
  function angS(sp, F, r, a0, a1, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .01 || Math.abs(a1 - a0) < .5) return; const R = r * F.s, sw = Math.abs(a1 - a0), k = o.k || "", rr = Math.min(R * .3, u * (sw < 50 ? 2.6 : 1.5)), c = o.c || F.P([0, 0]), m = (a0 + a1) / 2, P = arcP([0, 0], rr / F.s, a0, a1).map(p => [c[0] + p[0] * F.s, c[1] - p[1] * F.s]); sp.push(plS("agl" + k, P, o.col || COL.line, { sw:2.4, z:3, o:op })); if(!t) return;
    const fs = o.fs || u * 1.08, w = txW(t.replace(/~/g, ""), fs) / 2 + u * .25, hh = fs * .5, wd = Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh, need = Math.max(o.from ? o.from * F.s + wd + u * .35 : 0, sw >= 180 ? rr + Math.max(w, hh) + u * .1 : Math.max(rr + u * .3 + Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh, (Math.abs(Math.sin(m * DGR)) * w + Math.abs(Math.cos(m * DGR)) * hh) / Math.tan(Math.min(sw, 178) / 2 * DGR))), ins = !o.opp && need + wd < R * (o.from ? 1 : .97), d = o.opp ? -(u * 1.1 + Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh) : ins ? need : R * (o.rim || 1) + u * .75 + Math.abs(Math.cos(m * DGR)) * w + Math.abs(Math.sin(m * DGR)) * hh;
    W_(sp, "agt" + k, clamp(c[0] + Math.cos(m * DGR) * d, w + 1, Math.max(w + 1, G.W - w - 1)), Math.max(c[1] - Math.sin(m * DGR) * d + fs * .36, fs * .92), t, { cls:"mt", fs, c:t === "?" ? PINKT : COL.ink, o:op });
  }
  /* words along a radius, on the side away from the arc */
  function radL(sp, F, h, r, t, d, c){ const u = G.u, fs = u * 1.05, n = (h - d * 90) * DGR, w = txW(t.replace(/~/g, ""), fs) / 2, g = u * .55 + Math.abs(Math.cos(n)) * w + Math.abs(Math.sin(n)) * fs * .42, o = F.P([0, 0]), R = r * F.s - u * .35, at = v => { const p = polar(F, h, r * v), x = p[0] + Math.cos(n) * g - o[0], y = p[1] - Math.sin(n) * g - o[1]; return Math.hypot(Math.abs(x) + w, Math.abs(y) + fs * .4) < R; }, v = [.54, .46, .38, .3, .22].find(at) || .54, p = polar(F, h, r * v); W_(sp, "rdt", p[0] + Math.cos(n) * g, p[1] - Math.sin(n) * g + fs * .36, t, { cls:"mt", fs, c:t === "?" ? PINKT : c || RADT }); }

  /* part of an edge part, from its start, t 0–1 */
  const prtE = (e, t) => t >= 1 ? e : e.t === "l" ? LN(e.p, lerp2(e.p, e.q, t), e.n) : AC(e.c, e.r, e.a0, e.a0 + (e.a1 - e.a0) * t, e.n);
  /* words beside a part of the edge, on the outside. o.up: the outside of an arc is always away from its middle */
  function labS(sp, key, F, e, t, o){
    o = o || {}; if(!t || o.o != null && o.o <= .01) return; const u = G.u, fs = o.fs || u * 1.05, w = txW(t.replace(/~/g, ""), fs) / 2, at = o.at == null ? .5 : o.at; let p, n;
    if(e.t === "l"){ p = lerp2(e.p, e.q, at); const d = [e.q[0] - e.p[0], e.q[1] - e.p[1]], l = Math.hypot(d[0], d[1]); n = [d[1] / l, -d[0] / l]; } else { const a = lerp(e.a0, e.a1, at), g = o.up || e.a1 > e.a0 ? 1 : -1; p = onC(a, e.r, e.c); n = [Math.cos(a * DGR) * g, Math.sin(a * DGR) * g]; }
    if(o.in) n = [-n[0], -n[1]]; const q = F.P(p), g = u * (o.g == null ? .55 : o.g) + Math.abs(n[0]) * w + Math.abs(n[1]) * fs * .42, b = o.b, x = q[0] + n[0] * g, y = q[1] - n[1] * g + fs * .36; W_(sp, key, b ? clamp(x, b.x + w, Math.max(b.x + w, b.x + b.w - w)) : clamp(x, w + 2, Math.max(w + 2, G.W - w - 2)), y, t, { cls:"mt", fs, c:t === "?" ? PINKT : o.c || ctE(e), o:o.o });
  }
  /* a shape. o = { f the fills, c 0–1 its edge has its colours, s how far it has been walked (a length), j 0–1 the joins are shown to be inside, lab(e, i) words beside each part, jl words for the join, off a shift, o how much of all of it } */
  function shpS(sp, key, F0, Z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const F = o.off ? frM(F0.s, F0.ox + o.off[0] * F0.s, F0.oy - o.off[1] * F0.s) : F0, c = o.c == null ? 0 : o.c, j = o.j == null ? 0 : o.j, f = o.f || [F1C, F2C, F2C]; let acc = 0;
    if(!o.nf) Z.F.forEach((P, i) => sp.push(rawS(key + "f" + i, polyD(P.map(F.P), f[i % f.length]), { z:0, o:op * (o.fo == null ? 1 : o.fo) })));
    if(!o.nj) Z.J.forEach((e, i) => { if(j < 1) sp.push(plS(key + "k" + i, ptsE(e).map(F.P), COL.line, { sw:2.8, z:1, o:op * (1 - j) })); if(j > 0) sp.push(plS(key + "j" + i, ptsE(e).map(F.P), "#94a3b8", { sw:2.4, dash:"3 6", z:1, o:op * j })); if(o.jl) labS(sp, key + "jl" + i, F, e, o.jl, { c:COL.muted, o:op, in:o.ji, b:o.b }); });
    Z.E.forEach((e, i) => { if(c < 1) sp.push(plS(key + "e" + i, ptsE(e).map(F.P), COL.line, { sw:o.tw ? Math.min(2, o.tw) : 2.8, z:1, o:op })); const d = o.s == null ? 0 : clamp((o.s - acc) / e.len, 0, 1); acc += e.len; if(c > 0) sp.push(plS(key + "c" + i, ptsE(e).map(F.P), clE(e), { sw:o.tw || elw(), z:2, o:op * c })); else if(d > 0) sp.push(plS(key + "w" + i, ptsE(prtE(e, d)).map(F.P), clE(e), { sw:o.tw ? o.tw * 1.2 : SW(), z:2, o:op })); if(o.lab){ const t = o.lab(e, i); if(t) labS(sp, key + "t" + i, F, e, t, { up:o.up, o:op, b:o.b, c:o.lc ? o.lc(e) : null, fs:o.fs }); } });
  }
  /* the walk: the ant (or a runner) goes round Z, t 0–1, and the parts go down to the line. o = lnJ’s, with run a runner of that number, wk false: no walker when it is over */
  function wlkS(sp, b, W, Z, t, o){
    o = o || {}; const M = tmE(Z.E), s = M.s(t), F = o.F || W.F, u = G.u, on = t > 0; if(on && t < 1 || o.sit){ const q = onE(Z.E, Math.min(s, M.T - 1e-6)); o.run != null ? runN(sp, "wkr" + o.run, F, q, o.rw || u * 1.15, o.run, o.ro) : antS(sp, "ant", F.P(q.p), q.h, clamp(u * 1.9, 22, 44), s * F.s / 60 % 1); }
    if(on || o.all) return lnJ(sp, b, W, Z.E, Object.assign({ t:i => o.all ? 1 : M.fl(i, t), F }, o)); return 0;
  }
  /* somebody running, seen from above */
  const PPC = ["#14b8a6", "#f59e0b", "#f472b6", "#60a5fa", "#a3e635", "#c084fc", "#fb7185", "#facc15"], runS = (sp, key, p, h, w, i, o) => sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(-h)})"><path d="M${f1(-w * .1)} ${f1(-w * .5)}L${f1(w * .34)} ${f1(-w * .62)}M${f1(w * .1)} ${f1(w * .5)}L${f1(-w * .34)} ${f1(w * .62)}" stroke="#334155" stroke-width="${f1(Math.max(2, w * .16))}" stroke-linecap="round"/><ellipse rx="${f1(w * .28)}" ry="${f1(w * .5)}" fill="${PPC[i % 8]}" stroke="#334155" stroke-width="1.6"/><circle r="${f1(w * .25)}" fill="#fff" stroke="#334155" stroke-width="1.6"/><path d="M${f1(w * .14)} ${f1(-w * .1)}L${f1(w * .34)} 0L${f1(w * .14)} ${f1(w * .1)}Z" fill="#334155"/></g>`, { z:6, o:o == null ? 1 : o }));
  /* a runner at a place e (from onE), off pixels to the outside, so that two of them side by side don’t cover each other */
  const runN = (sp, key, F, e, w, i, off, o) => { const p = F.P(e.p), h = e.h * DGR, d = off || 0; runS(sp, key, [p[0] + Math.sin(h) * d, p[1] + Math.cos(h) * d], e.h, w, i, o); }, sideO = (w, gap) => Math.max(0, (w * 1.02 - gap) / 2), thinL = gap => clamp(gap * .42, 1.8, elw());
  /* mix two frames */
  const mixJ = (A, B, t) => { if(t <= 0) return A; if(t >= 1) return B; const F = mixE(A.F, B.F, t), sl = lerp(A.sl, B.sl, t), x0 = lerp(A.x0, B.x0, t); return { F, s:F.s, sl, x0, y:lerp(A.y, B.y, t), X:v => x0 + v * sl }; };
  const crdF = (b, B, o) => { o = o || {}; const u = G.u; return { F:frE(b, B, { l:u * (o.l == null ? 3.4 : o.l), r:u * (o.r == null ? 3.4 : o.r), t:u * (o.t == null ? 1.6 : o.t), b:u * (o.b == null ? 1.8 : o.b) }) }; };
  /* a name in front of a row of lengths */
  const rowN = (sp, key, W, y, t, o, x) => W_(sp, key, W.X(x || 0) - G.u * .6, y + G.u * .35, t, { a:"end", fs:G.u * .98, o:o == null ? 1 : o });
  /* toppings, so that a slice looks like pizza */
  function pzS(sp, key, F, z, o){ const n = Math.max(2, Math.round(z.a / 14)), R = z.r * F.s; let s = polyD(arcP([0, 0], z.r, z.o, z.o + z.a).concat(arcP([0, 0], z.r * .9, z.o + z.a, z.o)).map(F.P), "#e9a23b"); const sm_ = R < G.u * 10; for(let i = 0; i < n; i++){ if(sm_ && i % 2) continue; const v = F.P(onC(z.o + z.a * (.5 + ((i + .5) / n - .5) * .82), z.r * (i % 2 ? .48 : .76))); s += `<circle cx="${f1(v[0])}" cy="${f1(v[1])}" r="${f1(R * .06)}" fill="#dc2626" stroke="#991b1b"/>`; } sp.push(rawS(key, s, { z:0, o:o == null ? 1 : o })); }

  /* ---------------- tab 1: walk the edge ---------------- */
  function pSl(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { r, a, s } = q, z = shQ(q), Z = R.Z, cT = e => e.t === "a" ? `${vs(s)} cm` : `${vs(r)} cm`, cT0 = e => e.t === "a" ? `about ${vs(s)} cm` : `${vs(r)} cm`;
    if(G.card){ const W = crdF(b, bxJ(Z)); shpS(sp, "a", W.F, Z, { f:[PZC], lab:cT0 }); pzS(sp, "pz", W.F, z); return; }
    const z1 = Object.assign({}, z, { o:90 }), z2 = Object.assign({}, z, { o:90 - a }), A1 = JN(z1), A2 = JN(z2), E2 = [A2.E[0], A2.E[1], A1.E[1], A1.E[2]], Z2 = { E:E2, J:[LNv([0, 0], [0, r], "join", r)], F:A2.F.concat(A1.F) }, B2 = bxJ(Z2), W0 = frJ(b, bxJ(Z), R.t), W1 = frJ(b, B2, R.t2), on = on_(k, "tw"), m = isS(k, "tw") ? ease(pg(k, "tw", 0, .45)) : 1;
    if(!on){ const t = pg(k, "wk"), su = at0(k, "su"); shpS(sp, "a", W0.F, Z, { f:[PZC], c:t >= 1 ? 1 : t > 0 ? 0 : at0(k, "ed"), s:t > 0 ? tmE(Z.E).s(t) : null, lab:cT0 }); pzS(sp, "pz", W0.F, z); if(!on_(k, "wk")) antS(sp, "ant", W0.F.P([0, 0]), z.o, clamp(u * 1.9, 22, 44), 0); wlkS(sp, b, W0, Z, t, { lab:cT, tot:on_(k, "su") ? su > .5 ? `${vs(R.t)} cm` : "?" : null, to:1 }); return; }
    /* the second slice slides in beside the first */
    const W = mixJ(W0, W1, m), rt = lerp(z.o, 90, m), sl = isS(k, "tw") ? ease(pg(k, "tw", .4, 1)) : 1, tw = at0(k, "tw"), za = Object.assign({}, z, { o:rt }), Za = JN(za), d = (1 - sl) * r * .5, off = [d, 0]; const Fb = frM(W.F.s, W.F.ox + off[0] * W.F.s, W.F.oy);
    if(sl < 1){ shpS(sp, "a", W.F, Za, { f:[PZC], c:1 }); pzS(sp, "pz", W.F, za); if(m >= 1 || sl > 0){ shpS(sp, "b", Fb, A2, { f:["#fcd34d"], c:1, o:seg(sl, 0, .3) }); pzS(sp, "pb", Fb, z2, seg(sl, 0, .3)); } lnJ(sp, b, W0, Z.E, { lab:cT, op:1 - seg(m, 0, .6) }); return; }
    shpS(sp, "a", W.F, Z2, { f:["#fcd34d", PZC], c:tw > 0 ? tw >= 1 ? 1 : 0 : 0, s:tmE(E2).s(tw), j:tw, lab:cT0 }); pzS(sp, "pz", W.F, za); pzS(sp, "pb", W.F, z2); wlkS(sp, b, W, { E:E2 }, tw, { lab:cT, tot:tw > .9 ? `${vs(R.t2)} cm` : null, to:seg(tw, .9, 1) });
  }
  /* the rest of the circle, to compare with */
  const ghoS = (sp, F, c, r, o, key) => { const p = F.P(c); if(o > .01) sp.push({ t:"cir", k:key || "gho", x:p[0], y:p[1], r:r * F.s, fill:"none", c:ARC2, sw:2.6, dash:"5 6", o, z:0 }); };
  const HQF = { "half a round table":"#f1ddc3", "a protractor":"#e0f2fe", "a doormat":"#d6c3a5", "a window":"#dbeafe", "a slice of watermelon":"#fda4af", "a fan":"#fecdd3", "a flower bed":"#dcfce7", "a corner shelf":"#f1ddc3", "a corner table":"#f1ddc3", "a sandpit":"#fde9b8", "a slice of cake":"#fbcfe8", "a corner cupboard":"#f1ddc3" };
  function pHq(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { d, u:uu } = q, Z = R.Z, sm = q.sh === "sem", f = [HQF[q.n] || F1C], ar = at0(k, "ar"), su = at0(k, "su"), ap = at0(k, "ap"), hq = at0(k, "hf"), aT = on_(k, "ar") ? ar > .5 ? pS(R.v.k, uu) : "?" : null, lab = e => e.t === "a" ? aT : Us(d, uu);
    if(G.card){ const W = crdF(b, bxJ(Z)); shpS(sp, "a", W.F, Z, { f, lab }); return; } const W = frJ(b, bxJ(Z), R.t, { lh:8, yb:2.4, tp:2 }), c = su > 0 && su < 1 ? 0 : at0(k, "pc"); ghoS(sp, W.F, [0, 0], R.r, on_(k, "ar") && k < IDX.su ? 1 : 0);
    shpS(sp, "a", W.F, Z, { f, c, s:su > 0 && su < 1 ? tmE(Z.E).s(su) : null, lab }); wlkS(sp, b, W, Z, su, { lab:e => e.t === "a" ? pS(R.v.k, uu) : Us(d, uu), tot:su > .9 ? `${txV(R.v)}${ap > .5 ? ` ≈ ${V1(R.t)}` : ""} ${uu}` : null, to:seg(su, .9, 1) });
    if(on_(k, "hf")){ const y = W.y - u * 3.5; lnJ(sp, b, W, [AC([0, 0], R.r, 0, sm ? 180 : 90)], { key:"h", y, op:hq }); Wf(sp, "hn", b, W.X(R.v.k * PI) + u * .5, y + u * .36, sm ? "half of that" : "a quarter of that", { a:"start", o:hq, c:ARCT }); }
  }
  function pSe(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { r, a } = q, Z = R.Z, ar = at0(k, "ar"), su = at0(k, "su"), ap = at0(k, "ap"), li = at0(k, "li"), db = at0(k, "db"), T2 = 2 * r + R.k2 * PI, f = [F1C], z = shQ(q);
    if(G.card){ const W = crdF(b, bxJ(Z)); shpS(sp, "a", W.F, Z, { f, lab:(e, i) => i === 0 ? Us(r) : null }); angS(sp, W.F, r, z.o, z.o + a, dgS(a)); return; }
    const o_ = { lh:6.6, tp:2 }, Bc = bxJ(Z), W0 = frJ(b, Bc, R.t, o_); let W = W0, A = a, zz = z, Z1 = Z; if(on_(k, "db")){ const m = isS(k, "db") ? ease(pg(k, "db")) : 1; A = a * (1 + m); zz = { k:"sec", r, a:A, o:90 - A / 2 }; Z1 = JN(zz); W = mixJ(W0, frJ(b, bxJ(JN({ k:"sec", r, a:2 * a, o:90 - a })), T2, o_), m); }
    if(!on_(k, "su") || isS(k, "ar")) ghoS(sp, W.F, [0, 0], r, isS(k, "ar") ? 1 : 0); const wk = su > 0 && su < 1, aT = on_(k, "db") ? db > .5 ? pS(R.k2) : "?" : on_(k, "ar") ? ar > .5 ? pS(R.v.k) : "?" : null;
    shpS(sp, "a", W.F, Z1, { f, c:wk ? 0 : on_(k, "su") ? su : ar, s:wk ? tmE(Z.E).s(su) : null, lab:(e, i) => e.t === "a" ? aT : i === 2 && (A > 250 || Math.abs(A - 180) < 70 && r * W.F.s < u * 6) ? null : Us(r) }); angS(sp, W.F, r, zz.o, zz.o + A, dgS(rd0(A)));
    if(isS(k, "li")){ const C = (R.v.k + 2 * r) * PI, sl = (b.w - u * 3) / C, X0 = b.x + (b.w - C * sl) / 2, Wl = { F:W.F, sl, x0:X0, y:W.y, X:v => X0 + v * sl }; lnJ(sp, b, Wl, Z.E, { y:W.y - u * 2.6, key:"l1" }); Wf(sp, "l1n", b, Wl.X(R.t) + u * .5, W.y - u * 2.25, `${txV(R.v)} cm`, { a:"start", cls:"mt", c:COL.ink }); if(li > 0) lnJ(sp, b, Wl, [AC([0, 0], (R.v.k + 2 * r) / 2, 0, 360 * li)], { key:"l2" }); Wf(sp, "l2n", b, Wl.X(C / 2), W.y + u * 1.6, `${pT(R.v.k + 2 * r)} cm`, { cls:"mt", c:ARCT, o:li }); return; }
    const E = on_(k, "db") ? Z1.E : Z.E, k_ = on_(k, "db"); wlkS(sp, b, W, { E }, su, { all:k_, lab:e => e.t === "a" ? k_ ? db > .5 ? pS(R.k2) : "" : pS(R.v.k) : Us(r), tot:k_ ? db > .5 ? `${txV(NK(2 * r, R.k2))} cm` : "?" : su > .9 ? `${txV(R.v)}${ap > .5 ? ` ≈ ${V1(R.t)}` : ""} cm` : null, to:k_ ? 1 : seg(su, .9, 1) });
  }
  /* one wire, straight along the bottom and bent into a slice above it */
  function pWi(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { L } = q, nr = at0(k, "nr"), r = q.r - nr, s = L - 2 * r, A = s / r / DGR, z = { k:"sec", r, a:A, o:90 - A / 2 }, Z = JN(z), st = at0(k, "st"), al = at0(k, "al"), an = at0(k, "an"), sT = on_(k, "nr") ? nr > .5 ? Us(q.L - 2 * q.r + 2) : "?" : on_(k, "st") ? st > .5 ? Us(R.s) : "?" : null, m = q.r;
    if(G.card){ const W = crdF(b, bxJ(Z), { b:3.4 }); shpS(sp, "a", W.F, Z, { f:["#fff"], lab:(e, i) => i === 0 ? Us(r) : null, c:1 }); W_(sp, "wl", b.x + b.w / 2, b.y + b.h - u * .5, `one piece of wire, ${vs(L)} cm`); return; }
    const W = frJ(b, { x0:-m, x1:m, y0:-m, y1:m }, L, { tp:1.6, lh:5.4 }); ghoS(sp, W.F, [0, 0], r, on_(k, "al") ? 1 : 0); if(al > 0 && k < IDX.nr) labS(sp, "gt", W.F, AC([0, 0], r, 90 + A / 2 + 34, 90 + A / 2 + 36), `all round ≈ ${V1(R.C)} cm`, { o:al, c:ARCT, b });
    shpS(sp, "a", W.F, Z, { f:["#f8fafc"], c:1, lab:(e, i) => e.t === "a" ? sT : i === 2 && A > 180 ? null : nr > .5 ? Us(q.r - 1) : on_(k, "nr") && nr > 0 ? null : Us(q.r) }); angS(sp, W.F, r, z.o, z.o + A, on_(k, "nr") ? nr > .5 ? `≈ ${vs(rd0((R.s + 2) / (q.r - 1) / DGR))}°` : `≈ ${vs(rd0(R.a))}°` : on_(k, "an") ? an > .5 ? `≈ ${vs(rd0(R.a))}°` : "?" : null);
    lnJ(sp, b, W, Z.E, { lab:e => e.t === "a" ? sT || "" : nr > 0 && nr < 1 ? "" : Us(nr > .5 ? q.r - 1 : q.r), tot:`${vs(L)} cm of wire`, to:1 });
  }
  /* cutting a slice into n */
  function pCu(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv1(sp, b, lv); const { r, a, n } = q, Z = R.Z, z = shQ(q), bg = at0(k, "bg"), ct = at0(k, "ct"), su = at0(k, "su"), T2 = nmV(R.v2), z1 = i => ({ k:"sec", r, a:R.b, o:z.o + a - R.b * (i + 1) }), ex = r * .16;
    if(G.card){ const W = crdF(b, bxJ(Z)); shpS(sp, "a", W.F, Z, { f:[PZC], lab:(e, i) => i === 0 ? Us(r) : null }); pzS(sp, "pz", W.F, z); angS(sp, W.F, r, z.o, z.o + a, dgS(a)); return; }
    const B = bxJ(Z, ex * 1.2), W = frJ(b, B, T2, { lh:8.6, yb:1.5, l:4.8, r:.6, tp:2 }), W2 = W, y1 = W.y - u * 3.4, wk = bg > 0 && bg < 1, cq = on_(k, "ct"), op1 = isS(k, "ct") ? ct : cq ? 1 : 0, opn = i => { const m = on_(k, "su") ? isS(k, "su") ? ease(pg(k, "su")) : 1 : 0; return i < 1 ? Math.max(op1, m) : m; };
    if(!cq){ shpS(sp, "a", W.F, Z, { f:[PZC], c:wk ? 0 : bg, s:wk ? tmE(Z.E).s(bg) : null, lab:(e, i) => e.t === "a" ? bg > .9 ? pS(R.v.k) : null : Us(r) }); pzS(sp, "pz", W.F, z); angS(sp, W.F, r, z.o, z.o + a, dgS(a)); }
    else for(let i = 0; i < n; i++){ const zi = z1(i), Zi = JN(zi), M = z.o + a / 2, sh = (() => { let x = 0; for(let c = 0; c < n - 1; c++){ const g = opn(c) * ex / 2; x += i <= c ? -g : g; } return x; })(), F = frM(W.F.s, W.F.ox + sh * W.F.s, W.F.oy); shpS(sp, "a" + i, F, Zi, { f:[PZC], c:0 }); Zi.E.forEach((e, j) => { const cut = e.t === "l" && !(i === 0 && j === 2 || i === n - 1 && j === 0), l = i <= 0 && j === 0 || i === 1 && j === 2, o = cut ? l ? op1 : on_(k, "su") ? opn(1) : 0 : 1; if(o > 0) sp.push(plS("ae" + i + j, ptsE(e).map(F.P), cut ? PINK : clE(e), { sw:elw(), z:2, o })); }); pzS(sp, "pz" + i, F, zi); if(i === 0 && isS(k, "ct") && ct > .5) if(r * W.F.s < u * 10) labS(sp, "c0", F, AC([0, 0], r, zi.o - 1, zi.o), `${Us(r)} each`, { c:PINKT, o:ct, b, g:.8 }); else { labS(sp, "c0", F, Zi.E[0], Us(r), { in:true, c:PINKT, at:.72, o:ct, fs:u * .9 }); labS(sp, "c1", frM(W.F.s, W.F.ox + ex / 2 * op1 * W.F.s, W.F.oy), JN(z1(1)).E[2], Us(r), { in:true, c:PINKT, at:.28, o:ct, fs:u * .9 }); } }
    /* the edges: the big slice, then all of the small ones. The crust first, then the straight sides */
    const E1 = [Z.E[1], Z.E[0], Z.E[2]]; if(bg > 0){ const M = tmE(Z.E), id = [1, 0, 2]; lnJ(sp, b, W2, E1, { key:"l1", y:y1, t:i => M.fl(id[i], bg), F:W.F, lab:(e, i) => e.t === "a" ? pS(R.v.k) : i === 1 && bg >= 1 ? null : null }); rowN(sp, "n1", W2, y1, "1 slice", 1); if(bg >= 1) Wf(sp, "r1", b, W2.X(R.t) + u * .5, y1 + u * .36, `${txV(R.v)} cm`, { a:"start", cls:"mt", c:COL.ink }); }
    if(on_(k, "su")){ const E3 = []; for(let i = 0; i < n; i++) E3.push(JN(z1(i)).E[1]); for(let i = 0; i < 2 * n; i++) E3.push(LNv([0, 0], [r, 0], "radius", r)); rowN(sp, "n2", W2, W.y - u * .4, `${n} slices`, 1); if(su > 0){ let x = 0; const w = Math.max(9, u * .62); E3.forEach((e, i) => { const o = seg(su, i / E3.length * .8, i / E3.length * .8 + .2), cut = i >= n + 2; if(o > 0) sp.push(rawS("s" + i, `<rect x="${f1(W2.X(x) + .6)}" y="${f1(W.y - u * .4 - w / 2)}" width="${f1(Math.max(1, e.len * W2.sl - 1.4))}" height="${f1(w)}" fill="${cut ? PINK : clE(e)}"/>`, { z:2, o })); x += e.len; }); if(su >= 1) Wf(sp, "r2", b, W2.X(T2 / 2), W.y + u * 1.15, `${txV(R.v2)} cm`, { cls:"mt", c:COL.ink }); } else W_(sp, "r2", W2.X(0) + u, W.y, "?", { cls:"mt", c:PINKT, fs:u * 1.2 }); }
  }

  /* ---------------- tab 2: join two ---------------- */
  const ART = { "door":"#e7b98a", "birdhouse":"#fcd9a5", "bookmark":"#c7d2fe", "a window":"#bae6fd", "a doorway":"#e7b98a", "a bookmark":"#c7d2fe", "a mirror":"#dbeafe", "a cat flap":"#e7b98a", "a garden bed":"#bbf7d0", "a letterbox flap":"#e2e8f0", "a headboard":"#fbcfe8" }, ART2 = { "a garden bed":"#dcfce7", "a window":"#e0f2fe" };
  /* a few lines, so that it looks like what it is. Nothing here is on the edge, so it is faint */
  function artS(sp, key, F, w, h, n, o){
    const u = G.u, P = (x, y) => { const p = F.P([x, y]); return `${f1(p[0])} ${f1(p[1])}`; }, s = F.s, L = (d, c, k) => `<path d="${d}" stroke="${c}" stroke-width="${f1(k)}" fill="none" stroke-linecap="round"/>`; let t = "";
    if(/window/.test(n)) t = L(`M${P(0, -h * .96)}L${P(0, w * .47)}M${P(-w * .47, -h * .5)}L${P(w * .47, -h * .5)}`, "#fff", Math.max(3, u * .3)); else if(/door/.test(n)){ const p = F.P([w * .36, -h * .55]); t = `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(3, w * s * .035))}" fill="#7c2d12"/>`; }
    else if(n === "birdhouse"){ const p = F.P([0, -h * .35]), q = F.P([0, -h * .35 - w * .26]); t = `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(w * s * .15)}" fill="#78350f"/><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(w * s * .035)}" fill="#92400e"/>`; } else if(/mirror/.test(n)) t = L(`M${P(-w * .28, -h * .55)}L${P(w * .02, -h * .1)}M${P(-w * .12, -h * .62)}L${P(w * .16, -h * .2)}`, "#fff", Math.max(3, u * .3)); else if(/garden/.test(n)) t = flwS(F, [[-w * .3, -h * .3], [w * .3, -h * .25], [-w * .05, w * .2], [w * .22, -h * .72], [-w * .25, -h * .78]], Math.min(w, h) * .07);
    if(t) sp.push(rawS(key, t, { z:0, o:o == null ? 1 : o }));
  }
  function flwS(F, L, r){ const C = ["#f472b6", "#facc15", "#fb7185", "#c084fc", "#fff"], R = Math.max(3.5, r * F.s); return L.map((z, i) => { const p = F.P(z); return [0, 1, 2, 3, 4].map(j => `<circle cx="${f1(p[0] + Math.cos(j * 72 * DGR) * R * .62)}" cy="${f1(p[1] + Math.sin(j * 72 * DGR) * R * .62)}" r="${f1(R * .42)}" fill="${C[i % 4]}"/>`).join("") + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(R * .36)}" fill="#fef9c3" stroke="#ca8a04" stroke-width=".8"/>`; }).join(""); }
  /* a rectangle with a half circle above it, g apart. st = shpS’s for both */
  function aptS(sp, F, w, h, g, st){ const r = w / 2, A = JN({ k:"dsg", a:"rec", w, h }), B = JN({ k:"sem", d:w }); shpS(sp, "ra", F, A, Object.assign({ off:[-r, -h - g / 2] }, st, { f:[st.f[0]] })); shpS(sp, "sb", F, B, Object.assign({ off:[0, g / 2] }, st, { f:[st.f[1]], lab:null })); }
  const grW = 1.5, isJ = e => e.n === "join" || e.n === "gone";
  /* both edges in one row, with the join, that was on both of them, at the end. out 0–1 the joins are crossed off */
  function botS(sp, b, W, E, J, y, o){ const u = G.u, w = Math.max(9, u * .62); let x = 0; E.forEach((e, i) => { sp.push(rawS("bo" + i, `<rect x="${f1(W.X(x) + (i ? .8 : 0))}" y="${f1(y - w / 2)}" width="${f1(Math.max(1, e.len * W.sl - 1.6))}" height="${f1(w)}" fill="${clE(e)}"/>`, { z:2, o:o.op })); x += e.len; }); J.forEach((v, i) => { const X = W.X(x), Y = W.X(x + v); sp.push(rawS("bj" + i, `<rect x="${f1(X + .8)}" y="${f1(y - w / 2)}" width="${f1(Y - X - 1.6)}" height="${f1(w)}" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`, { z:2, o:o.op })); if(o.out > 0) sp.push(rawS("bx" + i, `<path d="M${f1(X + 3)} ${f1(y - w * .9)}L${f1(X + 3 + (Y - X - 6) * o.out)} ${f1(y - w * .9 + w * 1.8 * o.out)}" stroke="${PINK}" stroke-width="3" stroke-linecap="round"/>`, { z:4, o:o.op })); x += v; }); return x; }
  function pJr(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const { w, h, s } = q, Z = R.Z, f = [ART[q.n], F2C], g0 = w * .22, lab = e => e.t === "a" ? `about ${vs(s)} cm` : null, E_ = [["straight", w, 0], ["straight", h, 1]];
    const lb = i => i === 0 ? `${vs(w)} cm` : i === 1 ? `${vs(h)} cm` : null, B = bxJ(Z); B.y0 -= g0 / 2; B.y1 += g0 / 2;
    if(G.card){ const W = crdF(b, B); aptS(sp, W.F, w, h, g0, { f, lab:(e, i) => lb(i) }); return; }
    const ms = on_(k, "ms"), Wa = frJ(b, B, R.sum, { lh:9, yb:2.3, tp:1.6 }), W = Wa, m = pg(k, "jn"), g = g0 * (1 - ease(m)), jn = at0(k, "jn"), su = at0(k, "su"), msr = at0(k, "ms"), wk = su > 0 && su < 1;
    if(g > 0) aptS(sp, W.F, w, h, g, { f, lab:(e, i) => lb(i) }); else { shpS(sp, "a", W.F, Z, { f, c:wk ? 0 : on_(k, "su") && su > 0 ? 1 : 0, s:wk ? tmE(Z.E).s(su) : null, j:jn, lab:(e, i) => e.t === "a" ? on_(k, "su") ? lab(e) : null : i === 0 ? `${vs(w)} cm` : i === 1 ? `${vs(h)} cm` : null }); artS(sp, "art", W.F, w, h, q.n); }
    if(on_(k, "su")){ wlkS(sp, b, W, Z, su, { lab:e => e.t === "a" ? Us(s) : Us(e.v.n), tot:!ms && su > .9 ? `${vs(R.t)} cm` : null, to:seg(su, .9, 1) }); if(ms){ const y = W.y - u * 2.5; botS(sp, b, W, Z.E, [w, w], y, { op:1, out:msr }); Wf(sp, "bt", b, W.X(R.sum / 2), y - u * .95, `both edges: ${vs(R.sum)} cm`, {}); } }
  }
  function pJw(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const { w, h, u:uu, n } = q, f = [ART[n] || F1C, ART2[n] || F2C], x = uu === "m" ? 1 : 10, ta = at0(k, "ta"), ar = at0(k, "ar"), su = at0(k, "su"), ap = at0(k, "ap"), Z0 = R.Z, H = h + x * ta, Z = ta > 0 ? JN({ k:"win", w, h:H }) : Z0, wk = su > 0 && su < 1, pc = at0(k, "pc");
    const aT = on_(k, "ar") ? ar > .5 ? pS(R.v.k, uu) : "?" : null, lab = (e, i) => e.t === "a" ? aT : i === 0 ? Us(w, uu) : i === 1 ? on_(k, "ta") && ta > 0 ? ta >= 1 ? Us(h + x, uu) : null : Us(h, uu) : null;
    if(G.card){ const W = crdF(b, bxJ(Z)); shpS(sp, "a", W.F, Z, { f, lab }); artS(sp, "art", W.F, w, h, n); return; }
    const o_ = { lh:7.8, tp:2 }, W0 = frJ(b, bxJ(Z0), R.t, o_), W = on_(k, "ta") ? mixJ(W0, frJ(b, bxJ(JN({ k:"win", w, h:h + x })), R.t + 2 * x, o_), isS(k, "ta") ? ease(pg(k, "ta")) : 1) : W0; ghoS(sp, W.F, [0, 0], w / 2, on_(k, "ar") && !on_(k, "su") ? 1 : 0);
    shpS(sp, "a", W.F, Z, { f, c:wk ? 0 : on_(k, "su") ? su : pc, s:wk ? tmE(Z.E).s(su) : null, j:pc, lab }); artS(sp, "art", W.F, w, H, n); const c1 = Z.E.map(e => e.len);
    wlkS(sp, b, W, Z, su, { all:on_(k, "ta"), lab:(e, i) => e.t === "a" ? pS(R.v.k, uu) : i === 0 ? Us(w, uu) : ta > 0 && ta < 1 ? "" : Us(ta >= 1 ? h + x : h, uu), tot:on_(k, "ta") ? ta >= 1 ? `${txV(NK(R.v.n + 2 * x, R.v.k))} ${uu}` : null : su > .9 ? `${txV(R.v)}${ap > .5 ? ` ≈ ${V1(R.t)}` : ""} ${uu}` : null, to:on_(k, "ta") ? 1 : seg(su, .9, 1) });
    if(ta > 0){ const F = W.F, mk = (key, xx) => sp.push(lnS(key, F.P([xx, -h]), F.P([xx, -H]), PINK, { sw:elw() * 1.3, z:4 })); mk("p1", w / 2); mk("p2", -w / 2); }
  }
  const CNA = (sp, F, r, s) => { const h = Math.sqrt(s * s - r * r), n = 5; let d = ""; for(let i = 1; i < n; i++){ const t = i / n, a = F.P([-r + 2 * r * t, 0]), bb = F.P([lerp(-r, 0, t), -h * t]), c = F.P([lerp(r, 0, t), -h * t]), a2 = F.P([r - 2 * r * t, 0]); d += `M${f1(a[0])} ${f1(a[1])}L${f1(bb[0])} ${f1(bb[1])}M${f1(a2[0])} ${f1(a2[1])}L${f1(c[0])} ${f1(c[1])}`; } sp.push(rawS("wfl", `<path d="${d}" stroke="#d9a35b" stroke-width="1.4" opacity=".7"/>`, { z:0 })); };
  function pJm(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const cn = q.c === "con", { r } = q, Z = R.Z, f = cn ? ["#fbd9a5", "#fbcfe8"] : [F1C, F2C], pc = at0(k, "pc"), wa = at0(k, "wa"), wb = at0(k, "wb"), ap = at0(k, "ap"), wk = wa > 0 && wa < 1, T2 = nmV(R.A) + nmV(R.B), g0 = r * .3;
    const lab = (e, i) => cn ? i === 0 ? Us(q.s) : e.t === "a" ? null : null : i === 0 ? Us(r) : null, rT = Us(r);
    if(G.card){ const W = crdF(b, bxJ(Z)); shpS(sp, "a", W.F, Z, { f, lab }); if(cn){ CNA(sp, W.F, r, q.s); radC(sp, W.F, r, rT); } return; }
    const B = bxJ(Z); if(cn){ B.y0 -= g0 / 2; B.y1 += g0 / 2; } else { B.x0 -= g0 / 2; B.x1 += g0 / 2; } const W = frJ(b, B, T2, { lh:9, yb:2.3, tp:1.8 }), sep = isS(k, "wb") || isS(k, "wh") ? isS(k, "wb") ? ease(pg(k, "wb")) : 1 : 0, g = g0 * sep;
    if(g > 0){ const J = Z.J[0], tri = cn ? { E:[Z.E[0], LNv([r, 0], [-r, 0], "join", 2 * r), Z.E[2]], J:[], F:[Z.F[0]] } : { E:[Z.E[0], LNv([0, 0], [0, r], "join", r), Z.E[3], Z.E[4]], J:[], F:[Z.F[0]] }, cir = cn ? { E:[LNv([-r, 0], [r, 0], "join", 2 * r), Z.E[1]], J:[], F:[Z.F[1]] } : { E:[Z.E[1], Z.E[2], LNv([0, r], [0, 0], "join", r)], J:[], F:[Z.F[1]] }, dv = cn ? [0, 1] : [1, 0]; [[tri, -1, 0], [cir, 1, 1]].forEach(([S_, m, i]) => { const off = [dv[0] * m * g / 2, dv[1] * m * g / 2]; shpS(sp, "p" + i, W.F, S_, { f:[f[i]], off, c:0 }); S_.E.forEach((e, j) => { const F = frM(W.F.s, W.F.ox + off[0] * W.F.s, W.F.oy - off[1] * W.F.s); sp.push(plS("pe" + i + j, ptsE(e).map(F.P), isJ(e) ? "#64748b" : clE(e), { sw:elw(), z:2 })); }); }); }
    else { shpS(sp, "a", W.F, Z, { f, c:wk ? 0 : on_(k, "wa") ? wa : pc, s:wk ? tmE(Z.E).s(wa) : null, j:pc, lab }); if(cn){ CNA(sp, W.F, r, q.s); radC(sp, W.F, r, rT); } }
    const bw = on_(k, "wb"); wlkS(sp, b, W, Z, wa, { lab:e => e.t === "a" ? pS(R.v.k) : Us(e.v.n), tot:!bw && wa > .9 ? `${txV(R.v)} cm` : null, to:seg(wa, .9, 1) });
    if(bw){ const y = W.y - u * 2.5; botS(sp, b, W, Z.E, [R.j, R.j], y, { op:1, out:wb }); Wf(sp, "bt", b, W.X(T2 / 2), y - u * .95, wb > .5 ? `both edges, with the join twice: ${txV(NK(R.A.n + R.B.n, R.B.k))} cm` : "both edges", {}); } if(isS(k, "ap") && ap > .5) Wf(sp, "apx", b, W.X(R.t) + u * .7, W.y + u * .36, `≈ ${V1(R.t)} cm`, { a:"start", cls:"mt", c:COL.ink });
  }
  /* the radius of a scoop */
  const radC = (sp, F, r, t) => { const u = G.u, p = F.P([0, 0]), q = F.P(onC(60, r)), fs = u; sp.push(lnS("rc", p, q, RADC, { sw:2.4, dash:"5 4", z:2 })); sp.push(dotS("ro", p, COL.ink, u * .2, { z:3 })); const m = lerp2(p, q, .55); W_(sp, "rct", m[0] - u * .5, m[1], t, { a:"end", cls:"mt", c:RADT, fs }); };
  function pBt(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const { w, h } = q, r = w / 2, g = w * .28, Z = R.Z, Zc = R.Zc, bu = at0(k, "bu"), bi = at0(k, "bi"), re = at0(k, "re"), B = { x0:-r, x1:w + g + r, y0:-h, y1:r }, off = [w + g, 0], f = [F1C, F2C], lab = (e, i) => i === 0 ? Us(w) : i === 1 ? Us(h) : null;
    if(G.card){ const W = crdF(b, B, { l:1, r:3 }); shpS(sp, "a", W.F, Z, { f, lab:(e, i) => i === 0 ? Us(w) : null }); shpS(sp, "b", W.F, Zc, { f, off, lab }); return; }
    const W = frJ(b, B, R.t, { lh:on_(k, "re") ? 9.4 : 8.6, yb:on_(k, "re") ? 1.4 : 2.2, tp:.6, l:4.2, r:txW(`${txV(R.v)} cm`, u) / u + 1, sw:9 }), W2 = W, Fb = frM(W.F.s, W.F.ox + off[0] * W.F.s, W.F.oy), w1 = bu > 0 && bu < 1, w2 = bi > 0 && bi < 1, r3 = on_(k, "re"), y1 = r3 ? W.y - u * 5.2 : W.y - u * 3.2, y2 = r3 ? W.y - u * 2.8 : W.y;
    shpS(sp, "a", W.F, Z, { f, c:w1 ? 0 : bu, s:w1 ? tmE(Z.E).s(bu) : null, j:bu, lab:(e, i) => i === 0 ? Us(w) : i === 3 ? Us(h) : null }); shpS(sp, "b", W.F, Zc, { f, off, c:w2 ? 0 : bi, s:w2 ? tmE(Zc.E).s(bi) : null, j:bi, lab });
    const lb = e => e.t === "a" ? pS(R.v.k) : Us(e.v.n), tt = (key, y, t, o) => Wf(sp, key, b, W2.X(R.t) + u * .5, y + u * .36, t, { a:"start", cls:"mt", c:t === "?" ? PINKT : COL.ink, o }); if(on_(k, "bu")){ rowN(sp, "n1", W2, y1, "on top", 1); wlkS(sp, b, W2, Z, bu, { key:"l1", y:y1, F:W.F, lab:r3 ? null : on_(k, "bi") ? null : lb }); if(bu > .9) tt("r1", y1, `${txV(R.v)} cm`, seg(bu, .9, 1)); } if(on_(k, "bi")){ rowN(sp, "n2", W2, y2, "bite", 1); wlkS(sp, b, W2, Zc, bi, { key:"l2", y:y2, F:Fb, lab:r3 ? null : lb }); if(bi > .9) tt("r2", y2, `${txV(R.v)} cm`, seg(bi, .9, 1)); }
    if(r3){ const E = [LNv([0, 0], [w, 0], "straight", w), LNv([0, 0], [h, 0], "straight", h), LNv([0, 0], [w, 0], "straight", w), LNv([0, 0], [h, 0], "straight", h)]; rowN(sp, "n3", W2, W.y - u * .4, "plain", 1); lnJ(sp, b, W2, E, { key:"l3", y:W.y - u * .4, op:1 }); Wf(sp, "r3", b, W2.X(R.t) + u * .5, W.y - u * .04, `${vs(R.re)} cm`, { a:"start", cls:"mt", c:COL.ink }); if(re > 0){ const x0 = W2.X(R.re), x1 = W2.X(R.t); sp.push(rawS("gap", `<rect x="${f1(x0)}" y="${f1(W.y - u * .75)}" width="${f1((x1 - x0) * re)}" height="${f1(u * .7)}" fill="none" stroke="${PINK}" stroke-width="2.4" stroke-dasharray="4 3"/>`, { z:3 })); } }
  }
  /* from A to B over half circles. p their diameters */
  function twS(sp, key, F, p, o){ o = o || {}; const Z = JN({ k:"two", p }); if(p.length > 24){ const P = outE(Z.E).map(F.P); sp.push(plS(key + "m", P, o.col || ARC, { sw:Math.max(2, elw() * .6), z:2, o:o.o })); return Z; } shpS(sp, key, F, Z, Object.assign({ nf:true, nj:true, up:true }, o)); return Z; }
  function pTw(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv2(sp, b, lv); const D = R.D, bg = at0(k, "bg"), sm = at0(k, "sm"), wh = at0(k, "wh"), mo = at0(k, "mo"), h = D / 2, B = { x0:-h, x1:h, y0:-D * .1, y1:h }, big = R.big, L = D / 2 * PI, n0 = q.p.length;
    const p2 = n0 === 2 ? [q.p[0] > D * .5 ? D * .25 : D * .75, 0] : [D * .15, D * .25, 0]; p2[n0 - 1] = D - p2.reduce((a, c) => a + c, 0); let p = q.p.map((v, i) => lerp(v, p2[i], isS(k, "wh") ? wh : on_(k, "wh") ? 1 : 0)); if(on_(k, "mo")){ const N_ = isS(k, "mo") && mo < 1 ? Math.max(2, Math.round(Math.pow(100, clamp(mo * 1.1, .15, 1)))) : 100; p = mo > 0 ? Array.from({ length:N_ }, () => D / N_) : p; }
    const W = G.card ? crdF(b, B, { b:2.6 }) : frJ(b, B, L, { lh:7.2, yb:1.4, l:3.8, r:txW(pS(D / 2), u) / u + 1, tp:1 }), F = W.F, pA_ = F.P([-h, 0]), pB = F.P([h, 0]), w1 = bg > 0 && bg < 1, w2 = sm > 0 && sm < 1; sp.push(lnS("bas", pA_, pB, "#94a3b8", { sw:2, dash:"3 6", z:0 }));
    shpS(sp, "big", F, big, { nf:true, nj:true, up:true, c:w1 ? 0 : G.card ? 0 : bg, s:w1 ? tmE(big.E).s(bg) : null }); const Z = twS(sp, "sm", F, p, { c:w2 ? 0 : G.card ? 0 : on_(k, "wh") ? 1 : sm, s:w2 ? tmE(R.Z.E).s(sm) : null });
    [[pA_, "A"], [pB, "B"]].forEach(([z, t], i) => { sp.push(dotS("pt" + i, z, COL.ink, u * .3, { z:5 })); W_(sp, "pn" + i, z[0], z[1] + u * 1.5, t, { cls:"ui", fs:u * 1.1, c:COL.ink }); }); if(!on_(k, "wh")){ let x = -h; const T = q.p.map(d => { const v = [F.X(x + d / 2), Us(d), CHT, 1]; x += d; return v; }); sprS(sp, "pd", { x:pA_[0] + u, w:pB[0] - pA_[0] - 2 * u }, pA_[1] + u * 1.4, T, u); } if(G.card) return;
    const W2 = W, y1 = W.y - u * 2.9, y2 = W.y - u * .5, tt = (key, y, o) => Wf(sp, key, b, W2.X(L) + u * .5, y + u * .36, pS(D / 2), { a:"start", cls:"mt", c:COL.ink, o });
    if(on_(k, "bg")){ rowN(sp, "n1", W2, y1, "big", 1); wlkS(sp, b, W2, big, bg, { key:"l1", y:y1, F }); if(bg > .9) tt("r1", y1, seg(bg, .9, 1)); } if(on_(k, "sm")){ rowN(sp, "n2", W2, y2, "small", 1); if(on_(k, "wh") && (p.length > 24 || true) && k >= IDX.wh) lnJ(sp, b, W2, Z.E.length > 24 ? [AC([0, 0], h, 0, 180)] : Z.E, { key:"l2", y:y2, F }); else wlkS(sp, b, W2, R.Z, sm, { key:"l2", y:y2, F, lab:e => pS(e.v.k) }); if(sm > .9 || on_(k, "wh")) tt("r2", y2, 1); }
  }

  /* ---------------- tab 3: round the bends ---------------- */
  /* a running track from above: grass inside, then n lanes, g wide */
  const TRC = "#f2b8a0", GRS = "#dcfce7";
  function trkS(sp, F, w, d, g, n, o){ o = o || {}; const P = v => outE(JN({ k:"trk", w, d:d + 2 * v }).E).map(F.P); let s = polyD(P(g * n), TRC) + polyD(P(0), GRS); if(o.ln !== false && g * F.s > 3) for(let i = 1; i < n; i++) s += `<path d="${P(g * i).map((v, j) => `${j ? "L" : "M"}${f1(v[0])} ${f1(v[1])}`).join("")}Z" fill="none" stroke="#fff" stroke-width="${g * F.s > 8 ? 1.8 : 1.2}"/>`; sp.push(rawS("trk", s, { z:-1, o:o.o })); }
  /* a length across, with its words in the middle of it */
  function dimS(sp, key, F, p, q, t, o){ o = o || {}; const a = F.P(p), c = F.P(q), u = G.u, l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, n = [-(c[1] - a[1]) / l * u * .4, (c[0] - a[0]) / l * u * .4], x = o.c || CHC; sp.push(rawS(key, `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}M${f1(a[0] - n[0])} ${f1(a[1] - n[1])}L${f1(a[0] + n[0])} ${f1(a[1] + n[1])}M${f1(c[0] - n[0])} ${f1(c[1] - n[1])}L${f1(c[0] + n[0])} ${f1(c[1] + n[1])}" stroke="${x}" stroke-width="2.4" fill="none"${o.dash ? ` stroke-dasharray="6 5"` : ""}/>`, { z:1, o:o.o })); if(!t) return; const fs = u * 1.05, w = txW(t, fs) / 2 + u * .35, m = lerp2(a, c, o.at == null ? .5 : o.at); sp.push(rawS(key + "b", `<rect x="${f1(m[0] - w)}" y="${f1(m[1] - fs * .72)}" width="${f1(2 * w)}" height="${f1(fs * 1.44)}" rx="4" fill="${o.bg || GRS}"/>`, { z:2, o:o.o })); W_(sp, key + "t", m[0], m[1] + fs * .36, t, { cls:"mt", fs, c:t === "?" ? PINKT : o.tc || CHT, o:o.o }); }
  const strt = Z => onE(Z.E, 0);
  function pTk(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { w, b:bd } = q, d = 2 * bd / PI, Z = R.Z, g = Math.min(1.22, d * .025), n = 6, m0 = g * n, B = bxJ(Z, m0), lab = e => e.t === "a" ? `about ${vs(bd)} m` : Us(w, "m");
    if(G.card){ const W = crdF(b, B, { l:1, r:1, t:.6, b:.8 }); trkS(sp, W.F, w, d, g, n); shpS(sp, "a", W.F, Z, { nf:true, nj:true }); inL(sp, W.F, Z, lab, b); return; }
    const pc = at0(k, "pc"), su = at0(k, "su"), cr = at0(k, "cr"), nl = at0(k, "nl"), wk = su > 0 && su < 1, T = R.t, W = frJ(b, B, T, { lh:6.4, tp:.6, sw:2, free:true });
    if(isS(k, "cr") || isS(k, "nl")){ const m = isS(k, "cr") ? cr : 1; bndS(sp, W, w, d, m, m > .9 ? `${vs(2 * bd)} m` : null, null, "", b); } else { trkS(sp, W.F, w, d, g, n); shpS(sp, "a", W.F, Z, { nf:true, nj:true, c:wk ? 0 : on_(k, "su") ? su : pc, s:wk ? tmE(Z.E).s(su) : null }); inL(sp, W.F, Z, lab, b); const e = strt(Z); if(!wk) runS(sp, "wkr0", W.F.P(e.p), e.h, u * 1.15, 0); }
    if(isS(k, "nl")){ const C = q.D, sl = (b.w - u * 4) / C, x0 = b.x + (b.w - C * sl) / 2, Wn = { X:v => x0 + v * sl, sl }, w_ = Math.max(9, u * .62); if(nl > 0) for(let i = 0; i < R.n; i++){ const o = seg(nl, i / R.n * .8, i / R.n * .8 + .2); if(o > 0) sp.push(rawS("lp" + i, `<rect x="${f1(Wn.X(i * T) + 1)}" y="${f1(W.y - w_ / 2)}" width="${f1(T * sl - 2)}" height="${f1(w_)}" fill="${ARC}"/>`, { z:2, o })); } else sp.push(rawS("lp", `<rect x="${f1(Wn.X(0))}" y="${f1(W.y - w_ / 2)}" width="${f1(C * sl)}" height="${f1(w_)}" fill="#e2e8f0" stroke="#94a3b8"/>`, { z:2 })); Wf(sp, "lpt", b, Wn.X(C / 2), W.y - u * .95, `${vs(C)} m`, { cls:"mt", c:COL.ink }); sprS(sp, "lpl", b, W.y + u * 1.5, Array.from({ length:R.n }, (_, i) => [Wn.X((i + .5) * T), `${vs(T)} m`, ARCT, nl > .8 ? 1 : 0]), u); return; }
    wlkS(sp, b, W, Z, su, { run:0, rw:u * 1.15, lab:e => e.t === "a" ? `${vs(bd)} m` : Us(w, "m"), tot:su > .9 ? `${vs(T)} m` : null, to:seg(su, .9, 1) });
  }
  /* words for the parts of a track, on the grass */
  function inL(sp, F, Z, lab, b){ const u = G.u; Z.E.forEach((e, i) => { const t = lab(e, i); if(t) labS(sp, "in" + i, F, e, t, { in:true, b, g:.7 }); }); }
  /* the two ends of a track slide together. m 0–1 */
  function bndS(sp, W, w, d, m, t, uu, c, b){ const F = W.F, u = G.u, r = d / 2, x = w / 2 * (1 - m), y = F.P([0, 0]), wd = `rgba(220,252,231,${c === "blt" ? 0 : 1})`; [["l", -1], ["r", 1]].forEach(([k_, s]) => { const e = AC([s * x, 0], r, s > 0 ? -90 : 90, s > 0 ? 90 : 270); sp.push(rawS("bf" + k_, polyD(ptsE(e).map(F.P), c === "blt" ? "#f1f5f9" : GRS), { z:0 })); sp.push(plS("be" + k_, ptsE(e).map(F.P), ARC, { sw:SW(), z:3 })); if(m < 1) sp.push(lnS("bj" + k_, F.P([s * x, -r]), F.P([s * x, r]), "#94a3b8", { sw:2, dash:"3 6", z:1 })); }); [-1, 1].forEach(s => sp.push(lnS("bs" + s, F.P([-w / 2, s * r]), F.P([w / 2, s * r]), CHC, { sw:elw(), z:1, o:Math.max(0, .9 - m * 1.1) }))); if(t) labS(sp, "bt", F, AC([0, 0], r, 0, 90), t, { b, o:seg(m, .9, 1), c:ARCT }); if(m >= 1 && uu) dimS(sp, "bd", F, [-r, 0], [r, 0], `${vs(d, 1)} ${uu}`, { c:RADC, tc:RADT, bg:c === "blt" ? "#f1f5f9" : GRS }); }
  const rolS = (sp, F, w, d) => { const r = d / 2 * F.s; let s = ""; [-1, 1].forEach(i => { const p = F.P([i * w / 2, 0]); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * .97)}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * .16)}" fill="#64748b"/>` + [0, 72, 144, 216, 288].map(a => { const q = [p[0] + Math.cos(a * DGR) * r * .55, p[1] + Math.sin(a * DGR) * r * .55]; return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r * .13)}" fill="#cbd5e1"/>`; }).join(""); }); sp.push(rawS("rol", s, { z:0 })); };
  function pTl(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { w, d, u:uu } = q, bl = q.c === "blt", x = uu === "m" && !bl ? 10 : uu === "m" ? 1 : 10, nx = at0(k, "nx"), w1 = w + x * (on_(k, "nx") ? nx : 0), Z = nx > 0 ? JN({ k:"trk", w:w1, d }) : R.Z, g = Math.min(1.22, d * .03), n = 5, Bf = z => bxJ(z, bl ? 0 : g * n), cr = at0(k, "cr"), ar = at0(k, "ar"), su = at0(k, "su"), ap = at0(k, "ap"), wk = su > 0 && su < 1;
    const bk = F => bl ? rolS(sp, F, w1, d) : trkS(sp, F, w1, d, g, n), lb = F => { [0, 2].forEach(i => { if(i === 0 || !G.card) labS(sp, "in" + i, F, Z.E[i], on_(k, "nx") && nx > 0 ? nx >= 1 ? Us(w + x, uu) : null : Us(w, uu), { in:!bl, b, g:bl ? .55 : .7 }); }); dimS(sp, "dm", F, [bl ? 0 : w1 * .28, -d / 2], [bl ? 0 : w1 * .28, d / 2], Us(d, uu), { c:"#64748b", tc:RADT, dash:true, bg:bl ? "#fff" : GRS }); };
    if(G.card){ const W = crdF(b, Bf(R.Z), { l:1, r:1, t:bl ? 1.8 : .6, b:bl ? 1.8 : .8 }); bk(W.F); shpS(sp, "a", W.F, Z, { nf:true, nj:true }); lb(W.F); return; }
    const o_ = { lh:6.4, tp:bl ? 2 : .6, sw:2, free:true }, W0 = frJ(b, Bf(R.Z), R.t, o_), W = on_(k, "nx") ? mixJ(W0, frJ(b, Bf(JN({ k:"trk", w:w + x, d })), R.t + 2 * x, o_), isS(k, "nx") ? ease(pg(k, "nx")) : 1) : W0;
    if(isS(k, "cr") && cr > 0 || isS(k, "ar")){ const m = isS(k, "cr") ? cr : 1; bndS(sp, W, w, d, m, on_(k, "ar") ? ar > .5 ? pS(d, uu) : "?" : null, uu, q.c, b); return; }
    bk(W.F); shpS(sp, "a", W.F, Z, { nf:true, nj:true, c:wk ? 0 : on_(k, "su") ? su : 0, s:wk ? tmE(Z.E).s(su) : null }); lb(W.F); if(!bl && !wk && on_(k, "su")){ const e = strt(Z); runS(sp, "wkr0", W.F.P(e.p), e.h, u * 1.15, 0); }
    wlkS(sp, b, W, Z, su, { all:on_(k, "nx"), run:bl ? null : 0, lab:e => e.t === "a" ? pS(d / 2, uu) : nx > 0 ? nx >= 1 ? Us(w + x, uu) : "" : Us(w, uu), tot:on_(k, "nx") ? nx >= 1 ? `${txV(NK(R.v.n + 2 * x, R.v.k))} ${uu}` : null : su > .9 ? `${txV(R.v)}${ap > .5 ? ` ≈ ${V1(R.t)}` : ""} ${uu}` : null, to:on_(k, "nx") ? 1 : seg(su, .9, 1) });
    if(nx > 0) [-1, 1].forEach(s => sp.push(lnS("ex" + s, W.F.P([w1 / 2 - x * nx, s * d / 2]), W.F.P([w1 / 2, s * d / 2]), PINK, { sw:SW() * 1.1, z:4 })));
  }
  /* two rows with a runner in front of each */
  const rowR = (sp, W, y, i, n) => { const u = G.u; runS(sp, "rr" + i, [W.X(0) - u * 1.1, y], 90, u * 1.02, i); W_(sp, "rn" + i, W.X(0) - u * 2, y + u * .35, n, { a:"end", fs:u * .98 }); };
  function pLn(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { w, d, g } = q, Z = R.Z, Z2 = R.Z2, T2 = nmV(NK(2 * w, R.d2)), B = bxJ(Z2, g * .5), bk = F => { trkS(sp, F, w, d - g, g, 2, {}); }, lb = F => { labS(sp, "in0", F, Z.E[0], Us(w, "m"), { in:true, b, g:.7 }); }, rw = clamp((G.card ? 1.2 : 1.3) * u * .9, 12, 26);
    if(G.card){ const W = crdF(b, B, { l:.6, r:.6, t:.5, b:.8 }); bk(W.F); [Z, Z2].forEach((z, i) => shpS(sp, "ab"[i], W.F, z, { nf:true, nj:true, tw:thinL(g * W.F.s) })); lb(W.F); dimS(sp, "dm", W.F, [w * .28, -d / 2], [w * .28, d / 2], Us(d, "m"), { c:"#64748b", tc:RADT, dash:true }); return; }
    const W = frJ(b, B, T2, { lh:7.6, yb:1.3, l:5, r:txW(`${txV(NK(2 * w, R.d2))} m`, u) / u + 1, tp:.4, sw:1, free:true }), W2 = W, F = W.F, lp = at0(k, "lp"), wd = at0(k, "wd"), nl = at0(k, "nl"), df = at0(k, "df"), sg = at0(k, "sg"), a1 = lp > 0 && lp < 1, a2 = nl > 0 && nl < 1, y1 = W.y - u * 3, y2 = W.y - u * .5;
    bk(F); const tw = thinL(g * F.s), ro = sideO(rw, g * F.s); shpS(sp, "a", F, Z, { nf:true, nj:true, tw, c:a1 ? 0 : lp, s:a1 ? tmE(Z.E).s(lp) : null }); shpS(sp, "b", F, Z2, { nf:true, nj:true, tw, c:a2 ? 0 : nl, s:a2 ? tmE(Z2.E).s(nl) : null }); lb(F); if(on_(k, "wd") && k <= IDX.nl) dimS(sp, "d2", F, [w * .22, -R.d2 / 2], [w * .22, R.d2 / 2], wd > .5 ? Us(R.d2, "m") : "?", { c:"#64748b", tc:RADT, dash:true }); dimS(sp, "dm", F, [-w * .22, -d / 2], [-w * .22, d / 2], Us(d, "m"), { c:"#64748b", tc:RADT, dash:true });
    const e1 = strt(Z), s2 = on_(k, "sg") ? R.df * (isS(k, "sg") ? sg : 1) : 0, e2 = onE(Z2.E, s2); if(!a1) runN(sp, "wkr0", F, e1, rw, 0, -ro); if(!a2) runN(sp, "wkr1", F, e2, rw, 1, ro); if(on_(k, "sg")){ sp.push(lnS("fin", F.P([-w / 2, -d / 2 + g * .5]), F.P([-w / 2, -d / 2 - g * 1.5]), COL.ink, { sw:3, z:3 })); if(s2 > 0) sp.push(plS("ahd", outE([prtE(Z2.E[0], Math.min(1, s2 / Z2.E[0].len))]).map(F.P), PINK, { sw:elw() * 1.4, z:4 })); }
    const lbl = (key, y, t, o) => Wf(sp, key, b, W2.X(T2) + u * .6, y + u * .36, t, { a:"start", cls:"mt", c:t === "?" ? PINKT : COL.ink, o }); if(on_(k, "lp")){ rowR(sp, W2, y1, 0, q.nm[0]); wlkS(sp, b, W2, Z, lp, { key:"l1", y:y1, run:0, rw, ro:-ro, F }); if(lp > .9) lbl("t1", y1, `${txV(R.v)} m`, seg(lp, .9, 1)); } if(on_(k, "nl")){ rowR(sp, W2, y2, 1, q.nm[1]); wlkS(sp, b, W2, Z2, nl, { key:"l2", y:y2, run:1, rw, ro, F }); if(nl > .9) lbl("t2", y2, `${txV(NK(2 * w, R.d2))} m`, seg(nl, .9, 1)); }
    if(df > 0){ const x0 = W2.X(R.t), x1 = W2.X(T2), h = Math.max(9, u * .62); sp.push(rawS("dfr", `<rect x="${f1(x0)}" y="${f1(y1 - h / 2)}" width="${f1((x1 - x0) * df)}" height="${f1(h)}" fill="none" stroke="${PINK}" stroke-width="2.4" stroke-dasharray="4 3"/>`, { z:3 })); if(df > .8) Wf(sp, "dft", b, (x0 + x1) / 2, y1 - u * .8, `≈ ${V1(R.df)} m`, { cls:"mt", c:PINKT, o:seg(df, .8, 1) }); }
  }
  const RRF = { "a pool":"#bae6fd", "a mirror":"#dbeafe", "a skating rink":"#e0f2fe", "a phone":"#e2e8f0", "a tray":"#fecdd3" };
  function pRr(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { w, h, r, u:uu } = q, Z = R.Z, a = w / 2, c = h / 2, f = [RRF[q.n] || "#f1ddc3"], cn = at0(k, "cn"), sl = at0(k, "sl"), su = at0(k, "su"), ap = at0(k, "ap"), sv = at0(k, "sv"), wk = su > 0 && su < 1, B = bxJ(Z);
    const dm = (F, o) => { dimS(sp, "dw", F, [-a, 0], [a, 0], Us(w, uu), { c:"#64748b", tc:CHT, bg:f[0], at:.35, o }); dimS(sp, "dh", F, [a * .62, -c], [a * .62, c], Us(h, uu), { c:"#64748b", tc:CHT, bg:f[0], at:.3, o }); }, rad = F => { const p = [a - r, c - r], q_ = onC(45, r, p); sp.push(lnS("rr", F.P(p), F.P(q_), RADC, { sw:2.4, z:3 })); sp.push(dotS("ro", F.P(p), COL.ink, u * .2, { z:3 })); const e = F.P(p); W_(sp, "rt", e[0] - u * .4, e[1] + u * 1.05, Us(r, uu), { a:"end", cls:"mt", c:RADT, fs:u }); };
    if(G.card){ const W = crdF(b, B, { l:1, r:1, t:.8, b:1 }); shpS(sp, "a", W.F, Z, { f }); dm(W.F); rad(W.F); return; }
    const W = frJ(b, B, R.sq, { lh:9.2, tp:1, sw:8, free:true }), F = W.F;
    if(isS(k, "cn") && cn > 0){ sp.push(rawS("gh", polyD(Z.F[0].map(F.P), f[0]), { z:-1, o:.35 })); [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([x, y, a0], i) => { const p = [x * (a - r) * (1 - cn), y * (c - r) * (1 - cn)]; sp.push(rawS("cw" + i, polyD([p].concat(arcP(p, r, a0, a0 + 90)).map(F.P), "#ddd6fe"), { z:1 })); sp.push(plS("ca" + i, arcP(p, r, a0, a0 + 90).map(F.P), ARC, { sw:SW(), z:3 })); }); if(cn >= 1){ sp.push(lnS("rr", F.P([0, 0]), F.P([r, 0]), RADC, { sw:elw(), z:4 })); labS(sp, "crt", F, AC([0, 0], r, 0, 90), `radius ${vs(r)} ${uu}`, { b, c:RADT }); } return; }
    shpS(sp, "a", F, Z, { f, c:wk ? 0 : on_(k, "su") ? su : at0(k, "cn"), s:wk ? tmE(Z.E).s(su) : null, lab:(e, i) => on_(k, "sl") && (i === 0 || i === 2) ? sl > .5 ? Us(e.v.n, uu) : "?" : null }); if(!on_(k, "su")){ dm(F, 1); } rad(F);
    if(on_(k, "sv")){ const P = [[a, c, -1, -1], [-a, c, 1, -1], [-a, -c, 1, 1], [a, -c, -1, 1]]; P.forEach(([x, y, i, j], n) => sp.push(plS("sq" + n, [[x + i * r, y], [x, y], [x, y + j * r]].map(F.P), PINK, { sw:elw() * .8, dash:"5 4", z:3 }))); const y = W.y - u * 2.7, E = [w, h, w, h].map(v => LNv([0, 0], [v, 0], "straight", v)); lnJ(sp, b, W, E, { key:"ls", y }); Wf(sp, "lst", b, W.X(R.sq / 2), y - u * .85, `square corners: ${vs(R.sq)} ${uu}`, {}); if(sv > 0){ const x0 = W.X(R.t), x1 = W.X(R.sq), h_ = Math.max(9, u * .62); sp.push(rawS("svr", `<rect x="${f1(x0)}" y="${f1(W.y - h_ / 2)}" width="${f1(Math.max(2, (x1 - x0) * sv))}" height="${f1(h_)}" fill="none" stroke="${PINK}" stroke-width="2.4" stroke-dasharray="4 3"/>`, { z:3 })); } }
    wlkS(sp, b, W, Z, su, { all:on_(k, "sv"), lab:(e, i) => e.t === "a" ? null : i < 4 ? Us(e.v.n, uu) : Us(e.v.n, uu), tot:on_(k, "sv") ? null : su > .9 ? `${txV(R.v)}${ap > .5 ? ` ≈ ${V1(R.t)}` : ""} ${uu}` : null, to:seg(su, .9, 1) }); if(on_(k, "sv")) Wf(sp, "lrt", b, W.X(R.t / 2), W.y + u * (3.0 - .6), "", {});
  }
  function pSt(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv3(sp, b, lv); const { n } = q, w = TK.w, d = 2 * TK.r, B = bxJ(R.Z, TK.g * 8 + .5), Z1 = JN({ k:"trk", w, d:2 * R.r1 }), Zn = JN({ k:"trk", w, d:2 * R.rn }), T = R.ln, rw = clamp(u * 1.05, 12, 24);
    if(G.card){ const W = crdF(b, B, { l:.4, r:.4, t:.3, b:.5 }); trkS(sp, W.F, w, d, TK.g, 8); labS(sp, "in0", W.F, R.Z.E[0], "84.39 m", { in:true, b, g:.6 }); const r = 36.5; dimS(sp, "rd", W.F, [w / 2, 0], onC(0, r, [w / 2, 0]), "36.5 m", { c:RADC, tc:RADT }); return; }
    const nar = G.W < 600, W = frJ(b, B, T, { lh:nar ? 12.5 : 7.4, yb:1.2, l:5.4, r:7.2, tp:.2, sw:.6, free:true }), F = W.F, W2 = W, ra = at0(k, "ra"), lp = at0(k, "lp"), nl = at0(k, "nl"), df = at0(k, "df"), sg = at0(k, "sg"), a1 = lp > 0 && lp < 1, a2 = df > 0 && df < 1, y1 = W.y - u * 2.8, y2 = W.y - u * .5, hv = on_(k, "hl");
    trkS(sp, F, w, d, TK.g, 8); const tw = Math.max(2.2, thinL(TK.g * F.s)), ro = sideO(rw, (R.rn - R.r1) * F.s); if(on_(k, "lp")) shpS(sp, "a", F, Z1, { nf:true, nj:true, tw, c:a1 ? 0 : lp, s:a1 ? tmE(Z1.E).s(lp) : null }); if(on_(k, "df")) shpS(sp, "b", F, Zn, { nf:true, nj:true, tw, c:a2 ? 0 : df, s:a2 ? tmE(Zn.E).s(df) : null });
    /* a closer look at the lanes, on the grass */
    const iw = nar ? b.w - u : Math.min(w * F.s * .98, u * 34), fh = d * F.s, cp = nar || fh > u * 9.4, ih = nar ? u * 3 : clamp(fh - u * (cp ? 6.4 : 5), u * 1.5, u * 3), ix = nar ? b.x + u * .5 : F.X(0) - iw / 2, iy = nar ? W.y - u * 9.6 : F.Y(0) - ih / 2 - u * (cp ? .6 : -.1), nn = on_(k, "nl") ? n : 1, r0 = TK.r - .55, r9 = TK.r + TK.g * nn + .35, X = v => ix + (v - r0) / (r9 - r0) * iw; let s = `<rect x="${f1(X(r0))}" y="${f1(iy)}" width="${f1(X(TK.r) - X(r0))}" height="${f1(ih)}" fill="#86efac"/><rect x="${f1(X(TK.r))}" y="${f1(iy)}" width="${f1(X(r9) - X(TK.r))}" height="${f1(ih)}" fill="#e98a6b"/>`; for(let i = 0; i <= nn; i++) s += `<path d="M${f1(X(TK.r + TK.g * i))} ${f1(iy)}v${f1(ih)}" stroke="#fff" stroke-width="${i ? 3.4 : 5}"/>`; sp.push(rawS("ins", s, { z:2 }));
    const mk = (key, v, t, o, c) => { if(o > .01) sp.push(lnS(key, [X(v), iy - u * .3], [X(v), iy + ih + u * .3], c, { sw:3.2, dash:"6 4", z:4, o })); }; const T1 = [[X(TK.r), `${F2(TK.r)} m`, COL.line, 1]]; if(on_(k, "ra") && ra > .5) T1.push([X(R.r1), `${F2(R.r1)} m`, RADT, 1]); if(nn > 1) T1.push([X(TK.r + TK.g * (n - 1)), nl > .5 ? `${F2(TK.r + TK.g * (n - 1))} m` : null, COL.line, nl > .5 ? 1 : 0]); if(on_(k, "nl") && nl > .5) T1.push([X(R.rn), `${F2(R.rn)} m`, RADT, 1]); mk("m1", R.r1, "", 1, RADC); if(on_(k, "nl")) mk("mn", R.rn, "", 1, RADC); const top = T1.filter((z, i) => i % 2 === 0 && z[1]), bot = T1.filter((z, i) => i % 2 === 1 && z[1]), ib = nar ? b : { x:F.X(-w / 2) - u * 3, w:w * F.s + u * 6 }; sprS(sp, "it", ib, iy - u * .75, top, u); sprS(sp, "ib", ib, iy + ih + u * 1.35, bot, u); sprS(sp, "il", { x:ix, w:iw }, iy + ih / 2 + u * .36, Array.from({ length:nn }, (_, i) => [X(TK.r + TK.g * (i + .72)), `${nn < 4 ? "lane " : ""}${i + 1}`, "#7c2d12", nn < 6 || i === 0 || i === nn - 1 ? 1 : 0, "ui"]), u * .9);
    if(nar ? k <= IDX.ra : cp) Wf(sp, "icp", ib, ix + iw / 2, iy + ih + u * 2.75, "how far each line is from the middle of the bend", { c:COL.muted, fs:u * .86 });
    /* the start, and the laps */
    const e1 = strt(Z1), s2 = on_(k, "sg") ? R.sg * (isS(k, "sg") ? sg : 1) : 0; if(hv){ const s0 = w + PI * R.r1 , sn = w + PI * R.rn, h1 = onE(Z1.E, w), h2 = onE(Zn.E, w + R.sg / 2 * at0(k, "hl")); runN(sp, "wkr0", F, h1, rw, 0, -ro); runN(sp, "wkr1", F, h2, rw, 1, ro); } else { if(on_(k, "lp") && !a1) runN(sp, "wkr0", F, e1, rw, 0, -ro); const e2 = onE(Zn.E, s2); if(on_(k, "df") && !a2) runN(sp, "wkr1", F, e2, rw, 1, ro); if(s2 > 0) sp.push(plS("ahd", ptsE(prtE(Zn.E[0], s2 / w)).map(F.P), PINK, { sw:elw() * 1.4, z:4 })); }
    const lbl = (key, y, t, o) => Wf(sp, key, b, W2.X(T) + u * .6, y + u * .36, t, { a:"start", cls:"mt", c:COL.ink, o }); if(on_(k, "lp")){ rowR(sp, W2, y1, 0, "lane 1"); wlkS(sp, b, W2, Z1, lp, { key:"l1", y:y1, run:0, rw, ro:-ro, F }); if(lp > .9) lbl("t1", y1, `≈ ${F2(R.l1)} m`, seg(lp, .9, 1)); } if(on_(k, "df")){ rowR(sp, W2, y2, 1, `lane ${n}`); wlkS(sp, b, W2, Zn, df, { key:"l2", y:y2, run:1, rw, ro, F }); if(df > .9) lbl("t2", y2, `≈ ${F2(R.ln)} m`, seg(df, .9, 1)); }
    if(on_(k, "sg") && sg > 0){ const x0 = W2.X(R.l1), x1 = W2.X(T), h = Math.max(9, u * .62); sp.push(rawS("dfr", `<rect x="${f1(x0)}" y="${f1(y1 - h / 2)}" width="${f1((x1 - x0) * sg)}" height="${f1(h)}" fill="none" stroke="${PINK}" stroke-width="2.4" stroke-dasharray="4 3"/>`, { z:3 })); }
  }

  /* ---------------- tab 4: the studio ---------------- */
  const GRN = "#bbf7d0", PND = "#bae6fd";
  /* a garden: the lawn, a few flowers, and the pond that has been cut out of it */
  const inP = (P, q) => { let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++) if((P[i][1] > q[1]) !== (P[j][1] > q[1]) && q[0] < (P[j][0] - P[i][0]) * (q[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  function gdnS(sp, key, F, Z, g, o){ const op = o == null ? 1 : o; if(Z.C) sp.push(rawS(key + "p", polyD(Z.C.map(F.P), PND), { z:-1, o:op })); const L = []; let r = 9; Z.F.forEach((P, n) => { const X = P.map(p => p[0]), Y = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), m = Math.min(x1 - x0, y1 - y0) * .09; r = Math.min(r, m); [[.3, .3], [.66, .24], [.5, .62], [.2, .7], [.78, .68]].forEach(([a, c]) => { const q = [x0 + (x1 - x0) * a, y0 + (y1 - y0) * c]; if([[0, 0], [m * 1.6, 0], [-m * 1.6, 0], [0, m * 1.6], [0, -m * 1.6]].every(d => inP(P, [q[0] + d[0], q[1] + d[1]]))) L.push(q); }); }); sp.push(rawS(key + "w", flwS(F, L, r * .5), { z:0, o:op })); }
  function pDs(sp, k, b){
    const q = S.q, R = S.R, u = G.u, lv = liveAt(k); if(lv) return pLv4(sp, b, lv); const Z = R.Z, g = q.g, jn = at0(k, "jn"), su = at0(k, "su"), ap = at0(k, "ap"), br = at0(k, "br"), wi = on_(k, "su") ? su : ap, wk = wi > 0 && wi < 1, f = [GRN, "#d9f99d"], C = Math.max(q.N, R.t), aW = v => V1(nmV(v)), apx = q.lv === "sweet";
    const lab = (e, i) => e.t === "a" ? apx && on_(k, "ap") ? `about ${aW(e.v)} m` : null : e.n === "radius" && g.a !== "qua" ? null : Us(e.v.n, "m");
    if(G.card){ const W = crdF(b, bxJ(Z)); shpS(sp, "a", W.F, Z, { f, lab }); gdnS(sp, "g", W.F, Z, g); return; }
    const bq = on_(k, "br"), W = frJ(b, bxJ(Z), C, { lh:8.6, yb:2.3, tp:1.8 }); shpS(sp, "a", W.F, Z, { f, c:wk ? 0 : wi > 0 ? 1 : 0, s:wk ? tmE(Z.E).s(wi) : null, j:jn, lab }); gdnS(sp, "g", W.F, Z, g);
    wlkS(sp, b, W, Z, wi, { lab:e => e.t === "a" ? apx || ap > .5 && on_(k, "ap") ? `≈ ${aW(e.v)} m` : pS(e.v.k, "m") : Us(e.v.n, "m"), tot:bq ? null : wi > .9 ? ap > .5 ? `≈ ${V1(R.t)} m` : `${txV(R.v)} m` : null, to:seg(wi, .9, 1) }); if(bq || k < IDX.ap && false) edgR(sp, b, W, q.N, W.y - u * 2.4, `${vs(q.N)} m of edging`, br, R.t);
  }
  /* the edging that you have, as a roll laid out straight. left 0–1 shows what is left, or what is missing, against a length of t */
  function edgR(sp, b, W, n, y, t, left, len){ const u = G.u, h = Math.max(9, u * .62), x0 = W.X(0), x1 = W.X(n); sp.push(rawS("edr", `<rect x="${f1(x0)}" y="${f1(y - h / 2)}" width="${f1(x1 - x0)}" height="${f1(h)}" rx="2" fill="#a16207"/><path d="M${f1(x0)} ${f1(y)}H${f1(x1)}" stroke="#facc15" stroke-width="1.6" stroke-dasharray="7 6"/>`, { z:2 })); Wf(sp, "edt", b, (x0 + x1) / 2, y - u * .85, t, {}); if(left > 0 && Math.abs(len - n) > .04){ const a = W.X(Math.min(n, len)), c = W.X(Math.max(n, len)), yy = len < n ? W.y : y; sp.push(rawS("edl", `<rect x="${f1(a)}" y="${f1(yy - h / 2)}" width="${f1(Math.max(2, (c - a) * left))}" height="${f1(h)}" fill="none" stroke="${PINK}" stroke-width="2.4" stroke-dasharray="4 3"/>`, { z:3 })); } }
  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const TEAM = { n:[0, 0], turn:0, on:false }, TN = ["Blue", "Orange"];
  const teamR = now => `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${now === i ? " now" : ""}">${TN[i]}<b>${TEAM.n[i]}</b></span>`).join("")}</div>`, strR = L => `<div class="strk"><span>in a row</span><b>${L.str}</b><span>best ${L.best}</span></div>`, scoR = (L, over) => TEAM.on ? teamR(over ? -1 : TEAM.turn) : strR(L);
  const segB = (A, on, act) => `<div class="segB${A.length > 2 ? " three" : ""}" role="group">${A.map(([v, t]) => `<button type="button" data-act="${act || "mode"}" data-v="${v}" aria-pressed="${v === on}"${v === on ? ` class="on"` : ""}>${t}</button>`).join("")}</div>`, cnt2 = A => { const big = A.some(([, v]) => v.replace(/<span class="f[nd]">[^<]*<\/span>/g, "0").replace(/<[^>]*>/g, "").length >= 7) ? ` class="lg"` : ""; return `<div class="cnt2">${A.map(([w, v]) => `<div${big}><small>${w}</small><b>${v}</b></div>`).join("")}</div>`; };
  const lvN = () => LEVS.includes(S.q.l) ? S.q.l : "mild", okCh = (c, L) => !!(c && c.ok(L)), gT = L => S.go && S.go.to.gt != null ? L.gt : L.g ? L.g.t : 0, numOn = () => S.set.num !== false;
  const score = (L, ok) => { if(TEAM.on){ if(ok) TEAM.n[TEAM.turn]++; TEAM.turn = 1 - TEAM.turn; } else if(ok){ L.str++; L.best = Math.max(L.best, L.str); } else L.str = 0; };
  function firstLive(){
    const t = S.q.tab, L = { str:0, best:0, ch:null, g:null }; if(t === 1){ L.m = "sl"; L.r = 7; L.a = 90; } else if(t === 2){ L.m = "jo"; L.w = 8; L.h = 6; L.b = "sem"; L.cut = 0; } else if(t === 3){ L.m = "la"; L.w = 80; L.d = 60; L.g_ = 1; } else { L.m = "ds"; L.d = fixG(STU ? { a:"rec", w:10, h:6, b:"" } : JSON.parse(JSON.stringify(S.q.g))); L.x = S.q.x; L.chk = null; L.ans = ""; } return L;
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = { key:qKey }; Object.assign(S.live, firstLive()); return S.live; }
  const again_ = (act, t) => `<div class="ovBtns">${chip(act, 1, t || "Another one", " go")}</div>`, stOf = (g, v) => g.pick == null ? "" : v === g.a ? " ok" : v === g.pick ? " no" : "";
  const secZ = (r, a) => JN({ k:"sec", r, a, o:0 }), edS = (r, a) => 2 * r + r * a * DGR, V3 = v => isInt(v.k * 100) && isInt(v.n * 100) ? txV(v) : null, exL = (v, u) => V3(v) ? `${V3(v)} ${u || "cm"}` : Ua(nmV(v), u);

  /* ---- tab 1 ---- */
  const M1 = [["sl", "Make a slice"], ["we", "Which edge?"]], RM = 10;
  function weNew(L){
    const l = lvN(), was = L.g && L.g.k; L.g = until(() => {
      const A = l === "sweet" ? [45, 60, 90, 120, 180] : [30, 40, 45, 60, 72, 80, 90, 100, 120, 135, 150, 180, 210, 240, 270], a1 = pick(A), r1 = rnd(3, 9); let a2 = pick(A), r2 = rnd(3, 9); if(l === "sweet"){ if(hf() < .5) a2 = a1; else r2 = r1; } if(a1 === a2 && r1 === r2) return null;
      const e1 = edS(r1, a1), e2 = edS(r2, a2), c1 = r1 * a1, c2 = r2 * a2, q = Math.max(e1, e2) / Math.min(e1, e2), tr = (c1 > c2) !== (e1 > e2) && Math.abs(c1 - c2) > 40; if(l === "mild" ? q < 1.18 || !(r1 > r2) !== !(a1 > a2) && hf() < .5 : l === "med" ? q < 1.1 || q > 1.8 || !tr : l === "spicy" ? q < 1.04 || q > 1.16 || (r1 > r2) === (a1 > a2) : q < 1.12) return null; const g = { k:[r1, a1, r2, a2].join(), r:[r1, r2], an:[a1, a2], a:e1 > e2 ? "a" : "b" }; return g.k === was ? null : g;
    }); Object.assign(L.g, { pick:null, t:0 }); L.gt = 0;
  }
  function card1(){
    const L = needLive(); if(L.m === "sl"){ const c = L.ch, done = okCh(c, L), v = NK(2 * L.r, L.r * L.a / 180); return `${segB(M1, "sl")}${stepr("sa", "Angle", dgS(L.a), L.a <= 10, L.a >= 350)}${stepr("sr", "Radius", `${vs(L.r)} cm`, L.r <= 2, L.r >= RM)}<div class="ovBtns two">${chip("sj", -30, `${MINUS} 30°`, "", L.a <= 10)}${chip("sj", 30, "+ 30°", "", L.a >= 350)}</div>${numOn() ? cnt2([["Arc", Ua(v.k * PI)], ["Whole edge", Ua(nmV(v))]]) : ""}${chalB(L, c && c.h, done)}`; }
    const g = L.g, over = g.pick != null, e = g.r.map((r, i) => edS(r, g.an[i])); return `${segB(M1, "we")}${scoR(L, over)}<div class="taskL">An ant walks once round each slice. Which walk is longer?</div><div class="ovBtns two">${chip("we", "a", "Slice A", stOf(g, "a"), over)}${chip("we", "b", "Slice B", stOf(g, "b"), over)}</div>${over && !S.go ? `${vsay(`${g.pick === g.a ? "Yes" : "Look again"}: A is about ${N(rd1(e[0]))} cm, and B is about ${N(rd1(e[1]))} cm.`, g.pick === g.a ? "good" : "ask")}${again_("wenx")}` : ""}`;
  }
  function chals1(L){ const z = pick([[6, 90], [10, 90], [8, 45], [9, 120], [6, 150], [5, 108], [10, 72], [9, 80], [8, 135], [6, 210]]), T = NK(2 * z[0], z[0] * z[1] / 180), t2 = until(() => { const r = rnd(4, 10), a = rnd(30, 300), e = edS(r, a); return Math.abs(e - Math.round(e)) < .06 ? Math.round(e) : null; }) || 30, r3 = rnd(5, 10); return [() => ({ h:`Make a slice with an edge of exactly ${PQ(T)}.`, ok:Q => Q.r === z[0] && Q.a === z[1] }), () => ({ h:`Make an edge that is ${U(t2)} long, to within a millimetre.`, ok:Q => Math.abs(edS(Q.r, Q.a) - t2) <= .1 }), () => ({ h:"Make the arc longer than the two straight sides together.", ok:Q => Q.a > 115 }), () => ({ h:"Make all three parts of the edge the same length, as nearly as you can.", ok:Q => Q.a === 57 }), () => ({ h:`Make the arc half as long as one straight side, as nearly as you can.`, ok:Q => Q.a === 29 || Q.a === 28 }), () => ({ h:`Take a radius of ${U(r3)}. Make the whole edge as near to ${U(4 * r3)} as you can.`, ok:Q => Q.r === r3 && Q.a === 115 })]; }
  function pLv1(sp, b, L){
    const u = G.u; if(L.m === "sl"){ const { r, a } = L, B = { x0:-RM * 1.02, x1:RM * 1.02, y0:-RM * 1.02, y1:RM * 1.02 }, W = frJ(b, B, 2 * RM + 350 * DGR * RM, { lh:4.6, tp:.4, sw:2, free:true }), F = W.F, Z = secZ(r, a); ghoS(sp, F, [0, 0], r, 1); shpS(sp, "a", F, Z, { f:[F1C], c:1 }); const n = numOn(); if(r * F.s > u * 3) angS(sp, F, r, 0, a, n ? dgS(a) : null); lnJ(sp, b, W, Z.E, { lab:n ? e => e.t === "a" ? Ua(e.len) : Us(r) : null, tot:n ? exL(NK(2 * r, r * a / 180)) : null, to:1 }); const p = polar(F, a, r); sp.push(hdlS("hc", p, PINK, u * .55)); G.HL.push({ F, one:p, set:(x, y) => { let h = Math.atan2(y, x) / DGR; if(h < 0) h += 360; h = Math.round(h); if(L.a > 260 && h < 90) h = 350; if(L.a < 100 && h > 270) h = 10; L.a = clamp(h, 10, 350); L.r = clamp(Math.round(Math.hypot(x, y)), 2, RM); } }); return; }
    const g = L.g, t = gT(L), over = g.pick != null, Zs = [0, 1].map(i => { const a = g.an[i]; return JN({ k:"sec", r:g.r[i], a, o:90 - a / 2 }); }), bx = Zs.map(z => bxJ(z)), gp = 2.4, H0 = Math.min(bx[0].y0, bx[1].y0), H1 = Math.max(bx[0].y1, bx[1].y1), w0 = bx[0].x1 - bx[0].x0, w1 = bx[1].x1 - bx[1].x0, e = g.r.map((r, i) => edS(r, g.an[i])), W = frJ(b, { x0:0, x1:w0 + w1 + gp, y0:H0, y1:H1 }, Math.max(...e), { lh:7.4, yb:1.4, l:1.8, r:6, tp:2 }), F = W.F, ox = [-bx[0].x0, w0 + gp - bx[1].x0], W2 = W;
    [0, 1].forEach(i => { const Q = frM(F.s, F.X(ox[i]), F.Y(0)), Z = Zs[i], r = g.r[i], a = g.an[i], y = W.y - (1 - i) * u * 2.5, tt = clamp(t * 2 - i * .9, 0, 1); shpS(sp, "s" + i, Q, Z, { f:[i ? F2C : F1C], c:over ? 1 : 0 }); labS(sp, "rl" + i, Q, Z.E[0], Us(r), { b, at:a > 150 ? .6 : .5 }); angS(sp, Q, r, 90 - a / 2, 90 + a / 2, dgS(a), { k:i }); const q = F.Y(H0) + u * .2; W_(sp, "nm" + i, Q.X((bx[i].x0 + bx[i].x1) / 2), Q.Y(bx[i].y0) + u * (a > 150 ? 2.4 : 1.35), i ? "B" : "A", { fs:u * 1.15, c:COL.ink }); if(over){ rowN(sp, "rn" + i, W2, y, i ? "B" : "A", 1); wlkS(sp, b, W2, Z, tt, { key:"l" + i, y, F:Q }); if(tt >= 1) Wf(sp, "rw" + i, b, W2.X(e[i]) + u * .5, y + u * .36, Ua(e[i]), { a:"start", cls:"mt", c:COL.ink }); } });
  }

  /* ---- tab 2 ---- */
  const M2 = [["jo", "Join it"], ["te", "Tap the edge"]], joG = L => ({ a:"rec", w:L.w, h:L.h, b:L.b, i:2, cut:L.cut ? 1 : 0 }), joZ = L => dsgJ(joG(L)), joV = L => smV(joZ(L).E), okCt = L => okJ(Object.assign(joG(L), { cut:1 }));
  /* shapes to tap: E the edge, J lines that are inside, X lines that only help you to draw it */
  function teS(l){
    const w = pick([8, 10, 12]), h = pick([5, 6, 7]), win = () => JN({ k:"win", w, h }), D = (o, i) => dsgJ(Object.assign({ a:"rec", w, h, b:"sem", i:2 }, o)), rt = Z => Z; let Z; const prt = cut => { const d = r6(w * .5), r = d / 2, x = w / 2; return { E:[LNv([-x, 0], [x, 0], "straight", w), LNv([x, 0], [x, h], "straight", h), LNv([x, h], [r, h], "straight"), cut ? ACv([0, h], r, 0, -180, "inner arc") : ACv([0, h], r, 0, 180), LNv([-r, h], [-x, h], "straight"), LNv([-x, h], [-x, 0], "straight", h)], J:[LNv([-r, h], [r, h], "join", d)], F:null }; }, prF = cut => { const z = prt(cut); z.F = [outE(z.E)]; return z; };
    const x_ = (Z, L) => Object.assign(Z, { X:L.map(z => LNv(z[0], z[1], "help")) }), S1 = { a:win, b:() => JN({ k:"con", r:4, s:11 }), c:() => JN({ k:"trk", w:10, d:6 }), d:() => D({ i:1 }), e:() => D({ a:"tri", i:2, w:9 }) }, S2 = { a:() => JN({ k:"qsq", r:7 }), b:() => D({ b:"qua", w:7, h:5, i:0 }), c:() => D({ b:"tri", w:7, h:6, i:2 }), d:() => D({ a:"sem", b:"rec", w:11, e:5, i:0 }), e:() => x_({ ...JN({ k:"sec", r:9, a:110, o:35 }) }, [[[0, 0], onC(90, 9)]]) }, S3 = { a:() => prF(0), b:() => x_(JN({ k:"trk", w:10, d:6 }), [[[-8, 0], [8, 0]]]), c:() => x_(win(), [[[0, -h], [0, w / 2]]]), d:() => { const z = JN({ k:"con", r:5, s:12 }), q = Math.sqrt(119); return x_(z, [[[0, 0], [0, -q]]]); }, e:() => x_(D({ b:"qua", w:7, h:6, i:1 }), []) };
    const SP = { a:() => prF(1), b:() => D({ cut:1, w:12, h:9 }), c:() => D({ cut:1, b:"qua", w:8, h:11 }), d:() => x_(prF(1), [[[0, 0], [0, h - w * .25]]]), e:() => x_(D({ cut:1, w:10, h:9 }), [[[5, 0], [5, 4]]]) }, P = l === "sweet" ? S1 : l === "mild" ? S2 : l === "med" ? S3 : SP; const id = pick(Object.keys(P)); Z = P[id](); Z.X = Z.X || []; return { id:l + id, Z };
  }
  function teNew(L){ const l = lvN(), was = L.g && L.g.id; L.g = until(() => { const g = teS(l); return g.id === was ? null : g; }); const Z = L.g.Z; Object.assign(L.g, { pick:null, t:0, P:Z.E.map(e => ({ e, on:true })).concat(Z.J.concat(Z.X).map(e => ({ e, on:false }))), sel:{} }); L.gt = 0; }
  const teOk = g => g.P.every((z, i) => !!g.sel[i] === z.on), nSel = g => Object.values(g.sel).filter(Boolean).length;
  function card2(){
    const L = needLive(); if(L.m === "jo"){ const c = L.ch, done = okCh(c, L), v = joV(L), can = okCt(L); return `${segB(M2, "jo")}${segB([["sem", "Half circle"], ["qua", "Quarter"]], L.b, "jb")}${segB([["0", "Stuck on"], ["1", "Cut out"]], String(L.cut ? 1 : 0), "jc")}${L.cut || can ? "" : `<div class="tryL">It doesn’t fit inside yet. Make the rectangle taller.</div>`}${stepr("jw", "Across", `${vs(L.w)} cm`, L.w <= 2, L.w >= 14)}${stepr("jh", "Down", `${vs(L.h)} cm`, L.h <= 1 || L.cut && !okCt({ ...L, h:L.h - 1 }), L.h >= 14)}${numOn() ? cnt2([["Exactly", V3(v)], ["Roughly", Ua(nmV(v))]]) : ""}${chalB(L, c && c.h, done)}`; }
    const g = L.g, over = g.pick != null, n = nSel(g), miss = over ? g.P.filter((z, i) => z.on && !g.sel[i]).length : 0, ex = over ? g.P.filter((z, i) => !z.on && g.sel[i]).length : 0, say = teOk(g) ? `Yes: ${wN(g.Z.E.length)} parts. An ant would walk along all of them, and nothing else.` : `${ex ? `${ex === 1 ? "One of those lines is" : "Some of those lines are"} inside the shape, not on its edge.` : ""}${ex && miss ? " " : ""}${miss ? `${miss === 1 ? "One part" : `${cap(wN(miss))} parts`} of the edge ${miss === 1 ? "is" : "are"} missing.` : ""}`;
    return `${segB(M2, "te")}${scoR(L, over)}<div class="taskL">Tap every line that is on the edge of the coloured shape.</div>${over ? S.go ? "" : `${vsay(say, teOk(g) ? "good" : "ask")}${again_("tenx")}` : `<div class="cntr">${n ? `${n} tapped` : "nothing tapped yet"}</div><div class="ovBtns two">${chip("tecl", 1, "Clear", "", !n)}${chip("teck", 1, "Check", n ? " go" : "", !n)}</div>`}`;
  }
  function chals2(L){ const mk = (cut, b) => until(() => { const Q = { w:rnd(2, 7) * 2, h:rnd(2, 13), b, cut }; return cut && !okCt(Q) ? null : Q; }), A = mk(0, "sem"), B = mk(1, "sem"), C = mk(0, "qua"), tg = Q => { const v = joV(Q); return [v, W => { const z = joV(W); return same(z.n, v.n) && same(z.k, v.k); }]; }, [va, oa] = tg(A), [vb, ob] = tg(B), [vc, oc] = tg(C), t = rnd(30, 60); return [() => ({ h:`Make a shape with an edge of exactly ${PQ(va)}.`, ok:oa }), () => ({ h:`Cut something out, and make the edge exactly ${PQ(vb)}.`, ok:Q => Q.cut && ob(Q) }), () => ({ h:`Use a quarter circle. Make the edge exactly ${PQ(vc)}.`, ok:Q => Q.b === "qua" && oc(Q) }), () => ({ h:"Make the curved part longer than all of the straight parts together.", ok:Q => { const v = joV(Q); return v.k * PI > v.n; } }), () => ({ h:`Make the edge between ${N(t)} and ${U(t + 1)} long.`, ok:Q => { const v = nmV(joV(Q)); return v >= t && v <= t + 1; } }), () => ({ h:"Cut a quarter circle out, and see what happens to the edge of the rectangle. Make a cut-out edge that is less than 1 cm different from it.", ok:Q => Q.cut && Math.abs(nmV(joV(Q)) - 2 * (Q.w + Q.h)) < 1 })]; }
  function pLv2(sp, b, L){
    const u = G.u; if(L.m === "jo"){ const { w, h } = L, Z = joZ(L), X = L.cut ? 0 : L.b === "sem" ? 7 : 14; if(!S.drag || !L.Rv) L.Rv = { x0:-1, x1:Math.max(w + 1, 11), y0:-1, y1:Math.max(h + (L.cut ? 0 : L.b === "sem" ? w / 2 : w) + 1, 11) }; const W = frJ(b, L.Rv, Math.max(60, nmV(joV(L)) * 1.02), { lh:6.7, tp:.6, sw:4 }), F = W.F, n = numOn(); shpS(sp, "a", F, Z, { f:[F1C, F2C], c:1, j:1, lab:n ? (e, i) => i === 0 ? Us(w) : i === 1 ? Us(h) : null : null }); if(L.cut) sp.push(rawS("cut", polyD(Z.C.map(F.P), "#fff"), { z:-1 })); lnJ(sp, b, W, Z.E, { lab:n ? e => e.t === "a" ? pS(e.v.k) : Us(e.v.n) : null, tot:n ? `${txV(joV(L))} cm` : null, to:1 }); const p = F.P([w, h]); sp.push(hdlS("hw", p, PINK, u * .55)); G.HL.push({ F, one:p, set:(x, y) => { L.w = clamp(Math.round(x), 2, 14); L.h = clamp(Math.round(y), 1, 14); if(L.cut) while(!okCt(L) && L.h < 14) L.h++; if(L.cut && !okCt(L)) L.w = Math.max(2, L.b === "sem" ? 14 : 13); } }); return; }
    const g = L.g, Z = g.Z, t = gT(L), over = g.pick != null, T = nmV(smV(Z.E)), W = frJ(b, bxJ(Z), T, { lh:5, tp:1, sw:4 }), F = W.F; Z.F.forEach((P, i) => sp.push(rawS("f" + i, polyD(P.map(F.P), [F1C, F2C, F2C][i % 3]), { z:0 }))); if(Z.C) sp.push(rawS("cut", polyD(Z.C.map(F.P), "#fff"), { z:-1 }));
    g.P.forEach((z, i) => { const P = ptsE(z.e).map(F.P), on = !!g.sel[i], gone = !z.on; sp.push(plS("te" + i, P, over ? z.on ? on ? clE(z.e) : PINK : on ? "#94a3b8" : "#cbd5e1" : on ? "#2563eb" : COL.line, { sw:over ? z.on ? elw() * 1.2 : 2.6 : on ? elw() * 1.6 : elw() * .75, z:on ? 3 : 2, dash:over && z.on && !on ? "7 6" : null })); if(over && gone && on){ const m = P[P.length >> 1 ? (P.length - 1) >> 1 : 0], c = P.length === 2 ? lerp2(P[0], P[1], .5) : m, k = u * .5; sp.push(rawS("tx" + i, `<path d="M${f1(c[0] - k)} ${f1(c[1] - k)}L${f1(c[0] + k)} ${f1(c[1] + k)}M${f1(c[0] + k)} ${f1(c[1] - k)}L${f1(c[0] - k)} ${f1(c[1] + k)}" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>`, { z:5 })); }
      if(!over && !S.go){ const l = P.length === 2 ? Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) : z.e.len * F.s, n = Math.max(1, Math.floor(l / (u * 1.7))); for(let j = 0; j < n; j++){ const q = F.P(onE([z.e], z.e.len * (j + .5) / n).p); G.HL.push({ F, one:q, r:Math.max(u * 1.35, 20), tap:() => { g.sel[i] = !g.sel[i]; hintKey = ""; draw(); } }); } } });
    if(over) wlkS(sp, b, W, Z, t, {});
  }

  /* ---- tab 3 ---- */
  const M3 = [["la", "Two lanes"], ["sg", "Fair start"]], laV = (w, d) => 2 * w + PI * d;
  function sgNew(L, keep){ if(keep){ Object.assign(L.g, { x:0, on:false, t:0 }); L.gt = 0; return; } const l = lvN(), was = L.g && L.g.k; L.g = until(() => { const g = { w:pick([50, 60, 80, 100]), d:pick([30, 40, 50, 60]), g:pick(l === "sweet" ? [1, 2] : l === "mild" ? [1, 1.5, 2, 3] : l === "med" ? [1.2, 1.25, .8, 1.5, 2.5, 1.8] : [1.22, 2.44, 3.66, 1.1]), nm:pick(NMS).slice(0, 2) }; g.k = [g.w, g.d, g.g].join(); g.r = l === "spicy" ? pick([1, .5]) : 1; g.w0 = r6(2 * PI * g.g * g.r); return g.k === was ? null : g; }); Object.assign(L.g, { x:0, on:false, res:[], first:null, t:0 }); L.gt = 0; }
  const sgM = 30, sgO = g => g.x - g.w0, offT = v => { const a = Math.abs(v); return a < .995 ? `${vs(rd0(a * 100))} cm` : `${V1(a)} m`; };
  function card3(){
    const L = needLive(); if(L.m === "la"){ const c = L.ch, done = okCh(c, L), a = laV(L.w, L.d), e = laV(L.w, L.d + 2 * L.g_); return `${segB(M3, "la")}${stepr("lw", "Straight", `${vs(L.w)} m`, L.w <= 0, L.w >= 120)}${stepr("ld", "Across", `${vs(L.d)} m`, L.d <= 10, L.d >= 90)}${stepr("lg", "Further out", `${vs(L.g_)} m`, L.g_ <= .5, L.g_ >= 5)}${numOn() ? cnt2([["Inside", Ua(a, "m")], ["Outside", Ua(e, "m")]]) + `<div class="cnt2 one"><div><small>Outside runs this much further</small><b>${Ua(e - a, "m")}</b></div></div>` : ""}${chalB(L, c && c.h, done)}`; }
    const g = L.g, two = TEAM.on, last = g.res.length, x = sgO(g), d2 = g.on && two && last === 2; return `${segB(M3, "sg")}${two ? teamR(d2 ? -1 : TEAM.turn) : L.bss != null ? `<div class="strk"><span>your closest</span><b>${offT(L.bss)}</b></div>` : ""}${!g.on ? `<div class="taskL">${g.nm[1]} runs ${M_(g.g)} further out than ${g.nm[0]}. They race ${g.r === 1 ? "for one lap" : "along one straight and one bend"}. Give ${g.nm[1]} a fair start.</div>${stepr("sx", "In front by", `${g.x ? V1(g.x) : 0} m`, g.x <= 0, g.x >= sgM)}<div class="ovBtns">${chip("sgck", 1, "Start the race", g.x > 0 ? " go" : "", g.x <= 0)}</div>` : S.go ? `<div class="taskL">They are running at the same speed.</div>` : `${vsay(Math.abs(x) < .1 ? "A fair start! They finish together." : `${g.nm[x > 0 ? 1 : 0]} wins by ${offT(x)}.`, Math.abs(x) <= .35 ? "good" : "ask")}<div class="tryL">A fair start is about ${UA(g.w0, "m").replace(/≈ ?/, "")} in front.${d2 ? ` ${same(Math.abs(g.res[0]), Math.abs(g.res[1])) ? "It is a draw." : `${TN[g.win]} was closer.`}` : ""}</div>${two && last === 1 ? again_("sgn", `Now ${TN[TEAM.turn]}`) : `<div class="ovBtns two">${two ? "" : chip("sgn", 1, "Try again")}${chip("sgnx", 1, "Another one", " go")}</div>`}`}`;
  }
  function chals3(L){ const T = pick([200, 250, 300, 400]), g = pick([1, 2, 3, 4]); return [() => ({ h:`Make the outside runner go exactly ${piU(2 * g, "m")} further.`, ok:Q => same(Q.g_, g) }), () => ({ h:`Make the inside lap about ${M_(T)}, to within 2 metres.`, ok:Q => Math.abs(laV(Q.w, Q.d) - T) <= 2 }), () => ({ h:"Make the outside runner go more than 20 m further.", ok:Q => 2 * PI * Q.g_ > 20 }), () => ({ h:"Take the straights away. Is the difference still the same?", ok:Q => Q.w === 0 }), () => ({ h:"Make the inside lap twice as long as its two bends together, as nearly as you can.", ok:Q => Math.abs(2 * Q.w / (PI * Q.d) - 1) < .03 }), () => ({ h:"Make the outside runner go about 10 m further, to within half a metre.", ok:Q => Math.abs(2 * PI * Q.g_ - 10) <= .5 })]; }
  function pLv3(sp, b, L){
    const u = G.u; if(L.m === "la"){ const { w, d, g_:g } = L, T2 = laV(w, d + 2 * g); const B = { x0:-(w + d) / 2 - g * 1.5, x1:(w + d) / 2 + g * 1.5, y0:-d / 2 - g * 1.5, y1:d / 2 + g * 1.5 }, W = frJ(b, B, T2, { lh:5.8, yb:1.2, l:2, r:6.6, sw:1, tp:.4, free:true }), F = W.F, W2 = W, Z = JN({ k:"trk", w:w || 1e-6, d }), Z2 = JN({ k:"trk", w:w || 1e-6, d:d + 2 * g }), rw = clamp(u * 1.1, 12, 24), n = numOn(), clean = z => ({ ...z, E:z.E.filter(e => e.len > 1e-3) }); trkS(sp, F, w || 1e-6, d - g, g, 2); const ro = sideO(rw, g * F.s); [Z, Z2].forEach((z, i) => shpS(sp, "z" + i, F, clean(z), { nf:true, nj:true, tw:thinL(g * F.s), c:1 })); [0, 1].forEach(i => runN(sp, "r" + i, F, { p:[-w / 2, -(d / 2 + i * g)], h:0 }, rw, i, i ? ro : -ro));
      if(n){ if(w) labS(sp, "wl", F, Z.E[0], Us(w, "m"), { in:true, b, g:.7 }); dimS(sp, "dm", F, [w * .3, -d / 2], [w * .3, d / 2], Us(d, "m"), { c:"#64748b", tc:RADT, dash:true }); } [Z, Z2].forEach((z, i) => { const y = W.y - (1 - i) * u * 2.1, E = clean(z).E; runS(sp, "q" + i, [W2.X(0) - u * 1.1, y], 90, u * 1.02, i); lnJ(sp, b, W2, E, { key:"l" + i, y }); if(n) Wf(sp, "t" + i, b, W2.X(i ? T2 : laV(w, d)) + u * .5, y + u * .36, Ua(i ? T2 : laV(w, d), "m"), { a:"start", cls:"mt", c:COL.ink }); }); return; }
    const g = L.g, t = gT(L), D = g.d, d2 = D + 2 * g.g, Z = JN({ k:"trk", w:g.w, d:D }), Z2 = JN({ k:"trk", w:g.w, d:d2 }), B = bxJ(Z2, g.g * .6), W = { F:frE(b, B, { l:u * .5, r:u * .5, t:u * .4, b:u * 2.6 }) }, F = W.F, rw = clamp(u * 1.15, 13, 26), l1 = laV(g.w, D) * g.r, run = g.on ? t : 0, hs = g.r === 1; trkS(sp, F, g.w, D - g.g, g.g, 2); [Z, Z2].forEach((z, i) => shpS(sp, "z" + i, F, z, { nf:true, nj:true, tw:thinL(g.g * F.s) }));
    /* a half race starts at the beginning of a bend and finishes at the end of the straight */
    const s0 = hs ? 0 : g.w, tot2 = laV(g.w, d2), at = (z, s, T) => onE(z.E, ((s % T) + T) % T), p1 = at(Z, s0 + run * l1, laV(g.w, D)), p2 = at(Z2, s0 + g.x + run * l1, tot2), fx = hs ? [-g.w / 2, -1] : [-g.w / 2, 1]; if(!hs){ /* one bend and one straight end at the far left of the other straight */ } sp.push(lnS("fin", F.P([fx[0], fx[1] * (D / 2 - g.g * .5)]), F.P([fx[0], fx[1] * (d2 / 2 + g.g * .5)]), COL.ink, { sw:3.4, z:3 })); Wf(sp, "fnt", b, F.X(fx[0]), F.Y(fx[1] * (D / 2 - g.g * .5)) + (hs ? -u * 1.7 : u * 1.4), hs ? "start and finish" : "finish", { a:"middle" }); if(!hs){ sp.push(lnS("sta", F.P([g.w / 2, -(D / 2 - g.g * .5)]), F.P([g.w / 2, -(d2 / 2 + g.g * .5)]), COL.ink, { sw:3.4, dash:"5 4", z:3 })); W_(sp, "stt", F.X(g.w / 2), F.Y(-(D / 2 - g.g * .5)) - u * 1.7, "start", { a:"middle" }); }
    dimS(sp, "dm", F, [g.w * .3, -D / 2], [g.w * .3, D / 2], Us(D, "m"), { c:"#64748b", tc:RADT, dash:true }); labS(sp, "wl", F, Z.E[hs ? 2 : 2], Us(g.w, "m"), { in:true, b, g:.7 }); const ro = sideO(rw, g.g * F.s); runN(sp, "r0", F, p1, rw, 0, -ro); runN(sp, "r1", F, p2, rw, 1, ro); if(!g.on && !S.go){ const q = F.P(p2.p); sp.push(hdlS("hs", q, PINK, u * .5)); const F2_ = F; G.HL.push({ F, one:q, set:(X, Y) => { let bs = 0, bd = 1e9; for(let s = 0; s <= sgM; s += .1){ const z = at(Z2, s0 + s, tot2).p, e = Math.hypot(z[0] - X, z[1] - Y); if(e < bd){ bd = e; bs = s; } } g.x = rd1(bs); } }); }
    if(g.x > 0 && run <= 0){ const P = []; for(let i = 0; i <= 20; i++) P.push(F.P(at(Z2, s0 + g.x * i / 20, tot2).p)); sp.push(plS("ahd", P, PINK, { sw:elw() * 1.2, z:4 })); } Wf(sp, "nmr", b, b.x + b.w / 2, b.y + b.h - u * .7, `${g.nm[1]} is ${g.x ? V1(g.x) : 0} m in front`, { fs:u * 1.05 }); if(TEAM.on && g.on && g.res.length === 2 && g.xs){ const q = F.P(at(Z2, s0 + g.xs[0], tot2).p); sp.push(dotS("fst", q, (g.first || 0) ? "#f59e0b" : "#2563eb", u * .4, { z:5 })); }
  }

  /* ---- tab 4: the studio ---- */
  const A1 = ["rec", "tri", "sem", "qua"], B1 = ["", "sem", "qua", "rec", "tri"], KEEP = [], dsZ = L => JN(Object.assign({ k:"dsg" }, L.d)), isFl = d => d.b === "qua";
  /* a design that can be drawn: the side is a straight one, and a cut-out fits */
  function fixG(d){ d.w = clamp(d.w || 10, 2, 24); d.h = clamp(d.h || 6, 2, 24); d.e = clamp(d.e || 5, 1, 15); const s = sdJ(d); if(!s.includes(d.i)) d.i = s[d.a === "rec" ? 2 : s.length - 1]; if(d.cut && !okJ(Object.assign({}, d, { cut:1 }))) d.cut = 0; if(!d.b) d.cut = 0; return d; }
  const canCut = d => d.b && okJ(Object.assign({}, d, { cut:1 }));
  const icN = { "":"nothing", rec:"a rectangle", tri:"a triangle", sem:"a half circle", qua:"a quarter circle" }, icS = k => `<svg viewBox="0 0 24 18" aria-hidden="true" width="26" height="20">${k === "rec" ? `<rect x="3" y="3" width="18" height="12" rx="1"/>` : k === "tri" ? `<path d="M12 2 21 16H3Z"/>` : k === "sem" ? `<path d="M3 14a9 9 0 0 1 18 0Z"/>` : k === "qua" ? `<path d="M5 16V2a14 14 0 0 1 14 14Z"/>` : `<path d="M6 9h12" stroke="currentColor" stroke-width="2.4"/>`}</svg>`;
  const icR = (act, A, on, w) => `<div class="icR" role="group" aria-label="${w}"><span>${w}</span>${A.map(k => `<button type="button" class="${k === on ? "on" : ""}" data-act="${act}" data-v="${k || "no"}" aria-pressed="${k === on}" aria-label="${icN[k]}" title="${cap(icN[k])}">${icS(k)}</button>`).join("")}</div>`;
  /* what a wrong total could come from */
  function slipG(L, x){
    const Z = dsZ(L), v = smV(Z.E), t = nmV(v), J = Z.J.reduce((s, e) => s + e.v.n, 0), near = (a, b) => Math.abs(a - b) <= Math.max(.12, b * .004), C = Z.E.filter(e => e.t === "a"), tr = []; if(near(x, t)) return { ok:1 }; if(J && !L.d.cut){ tr.push([t + J, "You have counted the line where they meet. Is there garden on both sides of it?"], [t + 2 * J, "You have counted the line where they meet, twice. It isn’t on the edge at all."]); } if(J && L.d.cut) tr.push([t + J, "You have counted the straight line across the gap. Nothing is there any more."]);
    if(C.length){ const c = C.reduce((s, e) => s + e.len, 0), [m, w] = C.length === 1 && /inner|arc/.test(C[0].n) && Math.abs(Math.abs(C[0].a1 - C[0].a0) - 90) < 1 ? [4, "a quarter"] : [2, "half"]; tr.push([t - c + c * m, `That uses a whole circle. Here it is only ${w} of one.`], [t - c, "The curved part is missing."], [t + c, "The curved part is twice as long as it should be. Did you use the radius, or the diameter?"], [t - c / 2, "The curved part is only half as long as it should be. Did you use the radius, or the diameter?"], [t - c + c * 3 / PI, "That is with exactly 3 for π. Use the π button."], [nmV({ n:0, k:v.n + v.k }), "Only the curved part is multiplied by π. The straight parts aren’t."], [c, "That is only the curved part."]); }
    [...new Set(Z.E.filter(e => e.t === "l").map(e => e.v.n))].forEach(n => tr.push([t - n, `Something ${M_(n)} long is missing. Go all the way round, and tick each part off.`], [t + n, `There is ${M_(n)} too much. Go all the way round, and tick each part off.`])); const h = tr.find(z => near(x, z[0])); return { say:h ? h[1] : x < t ? "That is too short. Go all the way round, and tick each part off as you add it." : "That is too long. Go all the way round, and tick each part off as you add it." };
  }
  const edT = v => v.k ? Ua(nmV(v), "m") : Us(v.n, "m"), lfT = (v, n) => { const t = Math.abs(n - nmV(v)); return v.k ? V1(t) : vs(r6(t)); };
  const lvD = () => S.q.lv || lvN(), hidN = l => l === "med" || l === "spicy";
  function card4(){
    const L = needLive(), d = L.d, l = lvD(), Z = dsZ(L), v = smV(Z.E), t = nmV(v), N_ = S.q.N, sd = sdJ(d), k = L.chk, x = l === "spicy" && L.x ? NK(L.x[0], L.x[1]) : null, lf = N_ - t, cc = canCut(d), left = Math.abs(lf) < .05 ? "Every bit of it is used!" : lf > 0 ? `${lfT(v, N_)} m of edging left over.` : `It is ${lfT(v, N_)} m too long.`;
    let res = ""; if(l === "sweet") res = cnt2([["Edge", edT(v)], [lf >= 0 ? "Left over" : "Too long by", `${lfT(v, N_)} m`]]); else if(x) res = `<div class="ovBtns">${chip("dck", 1, "Check my edge", " go")}</div>${k ? vsay(k.ok ? `Yes! ${PQ(v, "m")}. Is there another way to do it?` : `This edge is ${V3(v) ? PQ(v, "m") : UA(t, "m")}.`, k.ok ? "good" : "ask") : ""}`; else res = `<div class="ansR"><label for="dsA">Edge&nbsp;≈</label><input id="dsA" inputmode="decimal" autocomplete="off" spellcheck="false" value="${esc(L.ans)}"><span>m</span>${chip("dck", 1, "Check", " go")}</div>${k ? vsay(k.ok ? `Yes: ${V3(v) ? PQ(v, "m") : UA(t, "m")}. ${left}` : k.say, k.ok ? "good" : "ask") : ""}`;
    return `${icR("d1", A1, d.a, "Start with")}${icR("d2", B1, d.b || "", "Then add")}${d.b ? `<div class="ovBtns ${isFl(d) && sd.length > 1 ? "three" : "two"}">${d.a === "rec" && (d.b === "sem" || d.b === "qua") ? chip("dc", d.cut ? 0 : 1, d.cut ? "Stick it on" : "Cut it out", "", !d.cut && !cc) : ""}${sd.length > 1 ? chip("di", 1, "Next side") : ""}${isFl(d) ? chip("df", 1, "Flip it") : ""}</div>` : ""}${stepr("dw", d.a === "qua" ? "Radius" : "Across", `${vs(d.w)} m`, d.w <= 2, d.w >= 24)}${d.a === "rec" ? stepr("dh", "Down", `${vs(d.h)} m`, d.h <= 2, d.h >= 24) : ""}${d.b === "rec" ? stepr("de", "Sticks out", `${vs(d.e)} m`, d.e <= 1, d.e >= 15) : ""}${res}<div class="ovBtns three dkr">${chip("dkp", 1, KEEP.length >= 4 ? "4 kept" : `Keep it${KEEP.length ? ` (${KEEP.length})` : ""}`, "", KEEP.length >= 4)}${chip("dpr", 1, "Print")}${STU ? chip("dre", 1, "Start again") : chip("dqr", 1, "Devices")}</div>`;
  }
  function chals4(){ return []; }
  function pLv4(sp, b, L){
    const u = G.u, d = L.d, l = lvD(), Z = dsZ(L), v = smV(Z.E), t = nmV(v), N_ = S.q.N, x = l === "spicy" && L.x, shw = l === "sweet" || l === "mild" || L.chk && L.chk.ok, C = x ? Math.max(t, 1) : Math.max(N_, t); if(!S.drag || !L.Rv || S.drag.tap){ const B = bxJ(Z, 1), cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, w = Math.max(B.x1 - B.x0, 15), h = Math.max(B.y1 - B.y0, 11); L.Rv = { x0:cx - w / 2, x1:cx + w / 2, y0:cy - h / 2, y1:cy + h / 2 }; }
    const W = frJ(b, L.Rv, C, { lh:shw ? x ? 5.8 : 8.7 : x ? 2 : 5.3, yb:shw ? 2.3 : -.1, tp:1.7, sw:3 }), F = W.F, X0 = Math.ceil(F.ix(b.x)), X1 = Math.floor(F.ix(b.x + b.w)), yt = F.iy(b.y), yb_ = F.iy(b.y + b.h - u * (shw ? x ? 5 : 7.4 : x ? 1 : 4)), Y1 = Math.floor(yt), Y0 = Math.ceil(yb_); let gr = ""; if(F.s > 5) for(let i = X0; i <= X1; i++) gr += `M${f1(F.X(i))} ${f1(F.Y(Y1))}V${f1(F.Y(Y0))}`; if(F.s > 5) for(let i = Y0; i <= Y1; i++) gr += `M${f1(F.X(X0))} ${f1(F.Y(i))}H${f1(F.X(X1))}`; sp.push(rawS("grd", `<path d="${gr}" stroke="#e2e8f0" stroke-width="1" fill="none"/>`, { z:-2 }));
    const seen = {}, lab = (e, i) => { if(e.t === "a") return l === "mild" || l === "sweet" ? null : null; const k = `${e.n}${e.v.n}${Math.abs(e.p[0] - e.q[0]) > Math.abs(e.p[1] - e.q[1])}`; if(e.n === "radius" && d.a !== "qua" && !d.cut && seen["w"]) return null; if(seen[k]) return null; seen[k] = 1; return Us(e.v.n, "m"); }; shpS(sp, "a", F, Z, { f:[GRN, "#d9f99d"], c:1, j:1, lab }); gdnS(sp, "g", F, Z, d);
    if(d.b && Z.J.length && !Z.E.some(e => e.t === "l" && same(e.v.n, Z.J[0].v.n))) labS(sp, "jn", F, Z.J[0], Us(Z.J[0].v.n, "m"), { c:COL.muted, in:true, b });
    if(shw) lnJ(sp, b, W, Z.E, { lab:e => e.t === "a" ? Ua(e.len, "m") : Us(e.v.n, "m") });  if(!x) edgR(sp, b, W, N_, W.y - u * 2.5, `${vs(N_)} m of edging`, shw ? 1 : 0, t);
    const xL = F.ix(b.x + u * .8), xR = F.ix(b.x + b.w - u * .8), yT = F.iy(b.y + u * 1.5), yB = yb_, hp = (key, pt, set) => { const p = F.P(pt); sp.push(hdlS(key, p, PINK, u * .55)); G.HL.push({ F, one:p, set:(X, Y) => { set(X, Y); fixG(d); for(let i = 0; i < 24; i++){ const z = bxJ(dsZ(L)); if(z.x1 <= xR && z.y1 <= yT && z.x0 >= xL && z.y0 >= yB || d.w <= 2 && d.h <= 2) break; if((z.x1 > xR || z.x0 < xL || d.a !== "rec") && d.w > 2) d.w--; else if(d.h > 2) d.h--; else d.w--; fixG(d); } L.chk = null; } }); }, R_ = (x, a, c) => clamp(Math.round(x), a, c); if(d.a === "rec") hp("h1", [d.w, d.h], (X, Y) => { const c = d.cut; d.w = R_(X, 2, 24); d.h = R_(Y, 2, 24); }); else if(d.a === "tri") hp("h1", [d.w, 0], X => { d.w = R_(X, 2, 24); }); else if(d.a === "sem") hp("h1", [d.w, 0], X => { d.w = R_(X, 2, 24); }); else hp("h1", [d.w, 0], X => { d.w = R_(X, 2, 24); });
  }
  function newChal(L){ const F = { 1:chals1, 2:chals2, 3:chals3, 4:chals4 }[S.q.tab]; for(let i = 0; i < 80; i++){ const A = F(L); if(!A.length) return null; const c = pick(A)(); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  function liveCard(){ return { 1:card1, 2:card2, 3:card3, 4:card4 }[S.q.tab](); }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  const TKN = { trk:["Once round the track", "Exactly, and roughly"], blt:["A belt round two rollers", "Exactly, and roughly"] };
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, F = (v, u) => U(v, u || q.u || "cm"), fig = (w, h) => cardFig(w, h, 12), [A, B] = q.nm || [], Nm = q.n && typeof q.n === "string" ? cap(q.n) : "";
    if(K === "sl") return { t:"Walk round a slice", s:"Whole numbers, with no π", slot:T(`This slice of pizza is ${F(q.r)} from the point to the crust, and its crust is about ${F(q.s)} long. An ant walks once round the edge. How far does it go?`), fig:fig(400, 230) };
    if(K === "hq") return q.sh === "sem" ? { t:"Half a circle", s:"Exactly, and roughly", slot:T(`${Nm} is exactly half of a circle. It is ${F(q.d)} straight across. How long is its whole edge?`), fig:fig(400, 220) } : { t:"A quarter of a circle", s:"Exactly, and roughly", slot:T(`${Nm} is exactly a quarter of a circle. Each straight side is ${F(q.d)}. How long is its whole edge?`), fig:fig(400, 230) };
    if(K === "se") return { t:"All the way round a sector", s:"An arc and two radii", slot:T(`A sector is a slice of a circle. This one has a radius of ${F(q.r)} and an angle of ${Dg(q.a)}. How long is its whole edge?`), fig:fig(400, 230) };
    if(K === "wi") return { t:"Bend a wire", s:"From the edge to the angle", slot:T(`A piece of wire is ${F(q.L)} long. It is bent to make the edge of a sector with a radius of ${F(q.r)}. What is the angle of the sector?`), fig:fig(400, 240) };
    if(K === "cu") return { t:"Cut it up", s:"The same pizza, more edge?", slot:T(`This slice has a radius of ${F(q.r)} and an angle of ${Dg(q.a)}. It is cut into ${wN(q.n)} equal slices. An ant walks round every one of them. How far is that altogether?`), fig:fig(400, 230) };
    if(K === "jr") return { t:"Push them together", s:"Whole numbers, with no π", slot:T(`A ${q.n} is made from a rectangle, ${F(q.w)} by ${F(q.h)}, and a half circle that fits along its top. The curved part is about ${F(q.s)}. How long is the edge of the whole ${q.n}?`), fig:fig(400, 250) };
    if(K === "jw") return { t:"Two shapes in one", s:"Exactly, and roughly", slot:T(`${Nm} is a rectangle with half a circle on top. It is ${F(q.w)} across, and its straight sides are ${F(q.h)}. How long is its edge?`), fig:fig(400, 250) };
    if(K === "jm") return q.c === "con" ? { t:"Two ways to do it", s:"An ice-cream shape", slot:T(`Half a circle sits on a triangle. The radius is ${F(q.r, "cm")}, and both long sides are ${F(q.s, "cm")}. How long is the edge? Find it in two ways.`), fig:fig(400, 250) } : { t:"Two ways to do it", s:"A square and a quarter circle", slot:T(`A quarter of a circle sits against a square with sides of ${F(q.r, "cm")}. How long is the edge? Find it in two ways.`), fig:fig(420, 210) };
    if(K === "bt") return { t:"Stuck on, or cut out?", s:"The same half circle", slot:T(`Two rectangles are ${F(q.w, "cm")} by ${F(q.h, "cm")}. One has a half circle added on top. The other has the same half circle cut out of it. Which one has the longer edge?`), fig:fig(420, 230) };
    if(K === "tw") return { t:"The long way, or the bumpy way?", s:"From A to B", slot:T(`An ant wants to get from A to B. It can go over one big half circle, or over ${wN(q.p.length)} small ones. Which way is shorter?`), fig:fig(400, 220) };
    if(K === "tk") return { t:"Once round the track", s:"Whole numbers, with no π", slot:T(`A running track has two straights of ${F(q.w, "m")} and two bends of about ${F(q.b, "m")}. How far is one lap?`), fig:fig(420, 210) };
    if(K === "tl") return q.c === "trk" ? { t:"Once round the track", s:"Exactly, and roughly", slot:T(`A track has two straights of ${F(q.w)}. It is ${F(q.d)} from one straight to the other, and each bend is half of a circle. How far is one lap?`), fig:fig(420, 210) } : { t:"A belt round two rollers", s:"Exactly, and roughly", slot:T(`Two rollers are ${F(q.d)} across. Their middles are ${F(q.w)} apart. A belt goes tightly round both of them. How long is the belt?`), fig:fig(420, 200) };
    if(K === "ln") return { t:"Is it a fair race?", s:"One lap, side by side", slot:T(`${A} runs along the inside line of this track. ${B} runs ${F(q.g, "m")} further out. They run one lap. How much further does ${B} run?`), fig:fig(420, 210) };
    if(K === "rr") return { t:"Round the corners", s:"Straight parts, and a circle in four pieces", slot:T(`${Nm} is ${F(q.w)} by ${F(q.h)}. Its corners are rounded, with a radius of ${F(q.r)}. How long is its edge?`), fig:fig(420, 230) };
    if(K === "st") return { t:"Mark out a real race", s:"400 metres, to the centimetre", slot:T(`On a real running track, the lanes don’t start side by side. How far in front of lane 1 does lane ${q.n} have to start in a 400 m race?`), fig:fig(420, 220) };
    return { t:"Is there enough edging?", s:"Then design one of your own", slot:T(`You have ${F(q.N, "m")} of edging to put round this garden. Is that enough?${q.g.cut ? " A piece has been cut out of it for a pond." : ""}`), fig:fig(400, 240) };
  }

  /* ---------------- hands on the board ---------------- */
  const nearR = () => Math.max(G.u * 1.7, 26);
  const pickH = p => { let b = null, d = 1e9; G.HL.forEach((h, i) => { const e = dist(h.one, p); if(e < d && e < (h.r || nearR())){ d = e; b = i; } }); return b; };
  function handDown(p){ if(!liveOn() || S.go || !G.HL.length) return false; const i = pickH(p); if(i == null) return false; const h = G.HL[i]; if(h.tap){ h.tap(); return false; } S.drag = { i, off:[h.one[0] - p[0], h.one[1] - p[1]], p, tap:true }; return true; }
  function handMove(p){ const D = S.drag; if(!D) return; const h = G.HL[D.i]; if(!h || !h.set) return; if(D.tap){ if(dist(D.p, p) < 4) return; D.tap = false; } h.set(h.F.ix(p[0] + D.off[0]), h.F.iy(p[1] + D.off[1])); }
  function handUp(){}
  function handOver(p){ if(!liveOn() || !G.HL.length) return ""; const i = pickH(p); return i == null ? "" : G.HL[i].tap ? "pointer" : "grab"; }


  const goT = (L, ms, ex) => { L.gt = 0; goLive({ gt:1 }, ms, () => { if(L.g) L.g.t = 1; hintKey = ""; }); hintKey = ""; draw(); };
  const NEW = { we:weNew, te:teNew, sg:sgNew };
  /* a change to the garden. A change of size that would make the pond too big doesn’t happen */
  function dsC(L, f, size){ const o = Object.assign({}, L.d), n = Object.assign({}, o); f(n); if(size && n.cut && !okJ(n)) return; L.d = fixG(n); L.chk = null; L.ans = ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v; if(S.go) return; REST.clear();
    if(act === "mode"){ if(v === L.m) return; L.m = v; L.g = null; L.ch = null; if(NEW[v]) NEW[v](L); }
    else if(act === "sa" || act === "sj") L.a = clamp(L.a + d, 10, 350); else if(act === "sr") L.r = clamp(L.r + d, 2, RM);
    else if(act === "we"){ const g = L.g; if(!g || g.pick != null) return; g.pick = v; score(L, v === g.a); goT(L, 4200); return; } else if(act === "wenx") weNew(L);
    else if(act === "jb"){ L.b = v; if(L.cut && !okCt(L)) L.cut = 0; } else if(act === "jc"){ if(d && !okCt(L)) return; L.cut = d; } else if(act === "jw"){ const w = clamp(L.w + d, 2, 14); if(L.cut && !okCt(Object.assign({}, L, { w }))) return; L.w = w; } else if(act === "jh"){ const h = clamp(L.h + d, 1, 14); if(L.cut && !okCt(Object.assign({}, L, { h }))) return; L.h = h; }
    else if(act === "tecl"){ if(L.g) L.g.sel = {}; } else if(act === "teck"){ const g = L.g; if(!g || g.pick != null || !nSel(g)) return; g.pick = 1; score(L, teOk(g)); goT(L, 5000); return; } else if(act === "tenx") teNew(L);
    else if(act === "lw") L.w = clamp(L.w + 5 * d, 0, 120); else if(act === "ld") L.d = clamp(L.d + 2 * d, 10, 90); else if(act === "lg") L.g_ = clamp(r6(L.g_ + d / 10), .5, 5);
    else if(act === "sx"){ if(L.g && !L.g.on) L.g.x = clamp(rd1(L.g.x + d / 10), 0, sgM); } else if(act === "sgck"){ const g = L.g; if(!g || g.on || g.x <= 0) return; g.on = true; const x = sgO(g); if(TEAM.on){ g.xs = (g.xs || []).concat(g.x); g.res = g.res.concat(x); if(g.res.length === 1) g.first = TEAM.turn; TEAM.turn = 1 - TEAM.turn; if(g.res.length === 2){ const [a, b] = g.res.map(Math.abs); if(!same(a, b)){ g.win = (a < b ? 0 : 1) ^ g.first; TEAM.n[g.win]++; } } } else L.bss = L.bss == null ? Math.abs(x) : Math.min(L.bss, Math.abs(x)); goT(L, 5200); return; }
    else if(act === "sgn") sgNew(L, 1); else if(act === "sgnx") sgNew(L);
    else if(act === "d1") dsC(L, n => { n.a = v; n.cut = 0; n.i = -1; }); else if(act === "d2") dsC(L, n => { n.b = v === "no" ? "" : v; n.fl = 0; }); else if(act === "dc") dsC(L, n => { n.cut = d; }); else if(act === "di") dsC(L, n => { const s = sdJ(n); n.i = s[(s.indexOf(n.i) + 1) % s.length]; }); else if(act === "df") dsC(L, n => { n.fl = n.fl ? 0 : 1; });
    else if(act === "dw") dsC(L, n => { n.w = clamp(n.w + d, 2, 24); }, 1); else if(act === "dh") dsC(L, n => { n.h = clamp(n.h + d, 2, 24); }, 1); else if(act === "de") dsC(L, n => { n.e = clamp(n.e + d, 1, 15); }, 1);
    else if(act === "dck"){ const Q = S.q, v_ = smV(dsZ(L).E); if(lvD() === "spicy" && L.x) L.chk = { ok:same(v_.n, L.x[0]) && same(v_.k, L.x[1]) }; else { const t = $("dsA") ? $("dsA").value : L.ans, x = numO(t); L.ans = t; L.chk = x == null ? { say:"Type a number of metres, such as 46.8." } : slipG(L, x); } }
    else if(act === "dkp"){ if(KEEP.length < 4) KEEP.push({ d:Object.assign({}, L.d), N:S.q.N, x:lvD() === "spicy" ? L.x : null }); } else if(act === "dre"){ KEEP.length = 0; L.d = fixG({ a:"rec", w:10, h:6, b:"" }); L.chk = null; L.ans = ""; }
    else if(act === "dpr"){ prtD(L); return; } else if(act === "dqr"){ qrBox(); return; }
    else if(act === "chal") L.ch = newChal(L);
    hintKey = ""; draw();
  }
  /* Enter in the answer box is Check */
  HOOK.on("keydown", e => { if(e.target && e.target.id === "dsA" && e.key === "Enter"){ e.preventDefault(); e.stopPropagation(); onAct("dck", "1"); const i = $("dsA"); if(i) i.focus(); } }, true);

  /* ---------------- the designs, on paper ---------------- */
  function drwS(W, H, u, f){ const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e, HL:G.HL, hits:G.hits }, ch = chips; let out = ""; Object.assign(G, { W, H, u, wide:false, card:true, e:1, HL:[], hits:[] }); try { const sp = []; f(sp, { x:2, y:2, w:W - 4, h:H - 4 }); const L = [[], [], [], [], []]; chips = []; sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; } return `<svg viewBox="0 0 ${W} ${H}">${out}</svg>`; }
  function prtD(L){
    const cur = { d:Object.assign({}, L.d), N:S.q.N, x:lvD() === "spicy" ? L.x : null }, A = KEEP.length ? KEEP.slice() : [cur], ln = n => `<i class="pl"></i>`.repeat(n), fg = z => { const Z = JN(Object.assign({ k:"dsg" }, z.d)), seen = {}; return drwS(360, 250, 13, (sp, b) => { const F = frE(b, bxJ(Z), { l:36, r:36, t:22, b:24 }); shpS(sp, "a", F, Z, { f:["#f1f5f9"], c:0, j:1, lab:e => { if(e.t === "a") return null; const k = `${e.v.n}${Math.abs(e.p[0] - e.q[0]) > Math.abs(e.p[1] - e.q[1])}`; if(seen[k]) return null; seen[k] = 1; return Us(e.v.n, "m"); }, lc:() => "#0f172a" }); }); };
    const pg_ = A.map((z, i) => ({ z, i })).reduce((P, z) => { if(!P.length || P[P.length - 1].length === 2) P.push([]); P[P.length - 1].push(z); return P; }, []), hd = `<div class="ph"><b>My garden designs</b><span>Name: <i class="pn"></i></span></div>`;
    const h = pg_.map(P => `<section>${hd}${P.map(({ z, i }) => `<div class="pd"><h3>Garden ${i + 1}</h3><div class="pr"><div class="pf">${fg(z)}</div><div class="pw"><p>${z.x ? `The edge has to be exactly ${txV(NK(z.x[0], z.x[1]))} m.` : `There is ${vs(z.N)} m of edging.`}</p><p>Each part of the edge:</p>${ln(5)}</div></div><p>Exactly: <i class="pb"></i> m &emsp; Roughly: <i class="pb"></i> m${z.x ? "" : ` &emsp; Edging left over: <i class="pb"></i> m`}</p>${z.d.b ? `<p>How did you know which lines to leave out?</p>${ln(2)}` : ""}</div>`).join("")}</section>`).join("") + (STU ? "" : `<section class="pa"><div class="ph"><b>Answers</b><span>My garden designs</span></div>${A.map((z, i) => { const v = smV(JN(Object.assign({ k:"dsg" }, z.d)).E), t = nmV(v), l = z.N - t; return `<p><b>Garden ${i + 1}</b>&emsp;${v.k ? `${V3(v) ? `${txV(v)} m, which is about ` : "about "}${V1(t)}` : vs(v.n)} m.${z.x ? "" : l >= 0 ? ` ${v.k ? "About " : ""}${lfT(v, z.N)} m of edging is left over.` : ` It is ${v.k ? "about " : ""}${lfT(v, z.N)} m too long.`}</p>`; }).join("")}</section>`);
    let o = $("prtS"); if(!o){ o = document.createElement("div"); o.id = "prtS"; document.body.appendChild(o); } o.innerHTML = h; document.body.classList.add("prt"); const off = () => { document.body.classList.remove("prt"); window.removeEventListener("afterprint", off); }; HOOK.on("afterprint", off); window.print(); setTimeout(off, 60000);
  }
  const qrBox = () => {};
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get A1(){ return A1; },
      get AC(){ return AC; },
      get ACv(){ return ACv; },
      get ARC(){ return ARC; },
      get ARC2(){ return ARC2; },
      get ARCM(){ return ARCM; },
      get ARCT(){ return ARCT; },
      get ART(){ return ART; },
      get ART2(){ return ART2; },
      get B1(){ return B1; },
      get BIT(){ return BIT; },
      get BIT6(){ return BIT6; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CHC(){ return CHC; },
      get CHT(){ return CHT; },
      get CNA(){ return CNA; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CUS(){ return CUS; },
      get DEFQ(){ return DEFQ; },
      get DGR(){ return DGR; },
      get DIR8(){ return DIR8; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DS0(){ return DS0; },
      get DSC(){ return DSC; },
      get DV(){ return DV; },
      get Dg(){ return Dg; },
      get EH(){ return EH; },
      get EL(){ return EL; },
      get ELF(){ return ELF; },
      get EQ(){ return EQ; },
      get EQ1(){ return EQ1; },
      get EQV(){ return EQV; },
      get ET(){ return ET; },
      get EV(){ return EV; },
      get EX(){ return EX; },
      get EXS(){ return EXS; },
      get EXS1(){ return EXS1; },
      get F1(){ return F1; },
      get F1C(){ return F1C; },
      get F2(){ return F2; },
      get F2C(){ return F2C; },
      get F36(){ return F36; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get Fq(){ return Fq; },
      get Fr(){ return Fr; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GRN(){ return GRN; },
      get GRS(){ return GRS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HQF(){ return HQF; },
      get HQS(){ return HQS; },
      get IDX(){ return IDX; },
      get JN(){ return JN; },
      get JNC(){ return JNC; },
      get JRS(){ return JRS; },
      get JWS(){ return JWS; },
      get KEEP(){ return KEEP; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LL(){ return LL; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LN(){ return LN; },
      get LNS(){ return LNS; },
      get LNv(){ return LNv; },
      get LV(){ return LV; },
      get Lt(){ return Lt; },
      get M1(){ return M1; },
      get M2(){ return M2; },
      get M3(){ return M3; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get M_(){ return M_; },
      get N(){ return N; },
      get N4(){ return N4; },
      get NB(){ return NB; },
      get NEW(){ return NEW; },
      get NK(){ return NK; },
      get NMS(){ return NMS; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCE(){ return PCE; },
      get PCF(){ return PCF; },
      get PCN(){ return PCN; },
      get PI(){ return PI; },
      get PINK(){ return PINK; },
      get PINKT(){ return PINKT; },
      get PN(){ return PN; },
      get PND(){ return PND; },
      get PPC(){ return PPC; },
      get PQ(){ return PQ; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PX(){ return PX; },
      get PZC(){ return PZC; },
      get RAD(){ return RAD; },
      get RADC(){ return RADC; },
      get RADT(){ return RADT; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RM(){ return RM; },
      get RN(){ return RN; },
      get ROB(){ return ROB; },
      get ROPE(){ return ROPE; },
      get RR(){ return RR; },
      get RRF(){ return RRF; },
      get RRS(){ return RRS; },
      get RV(){ return RV; },
      get Rt(){ return Rt; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SES(){ return SES; },
      get SET0(){ return SET0; },
      get SHC(){ return SHC; },
      get SHN(){ return SHN; },
      get SHP(){ return SHP; },
      get SHPN(){ return SHPN; },
      get SLS(){ return SLS; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STU(){ return STU; },
      get SW(){ return SW; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEALC(){ return TEALC; },
      get TEALT(){ return TEALT; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TK(){ return TK; },
      get TKN(){ return TKN; },
      get TKS(){ return TKS; },
      get TLS(){ return TLS; },
      get TN(){ return TN; },
      get TR3(){ return TR3; },
      get TRC(){ return TRC; },
      get TW(){ return TW; },
      get TmS(){ return TmS; },
      get U(){ return U; },
      get U2(){ return U2; },
      get UA(){ return UA; },
      get UF(){ return UF; },
      get Ua(){ return Ua; },
      get UaF(){ return UaF; },
      get Us(){ return Us; },
      get V1(){ return V1; },
      get V2(){ return V2; },
      get V3(){ return V3; },
      get VF(){ return VF; },
      get WD(){ return WD; },
      get WL(){ return WL; },
      get W_(){ return W_; },
      get Wf(){ return Wf; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get adV(){ return adV; },
      get addP(){ return addP; },
      get again_(){ return again_; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get anN(){ return anN; },
      get angS(){ return angS; },
      get antS(){ return antS; },
      get aptS(){ return aptS; },
      get apx(){ return apx; },
      get arcP(){ return arcP; },
      get arcS(){ return arcS; },
      get areaP(){ return areaP; },
      get artS(){ return artS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get at0(){ return at0; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get barP(){ return barP; },
      get barS(){ return barS; },
      get bitsZ(){ return bitsZ; },
      get blend(){ return blend; },
      get bndE(){ return bndE; },
      get bndP(){ return bndP; },
      get bndS(){ return bndS; },
      get botS(){ return botS; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get briefT(){ return briefT; },
      get brkE(){ return brkE; },
      get bsJ(){ return bsJ; },
      get buildSteps(){ return buildSteps; },
      get bxJ(){ return bxJ; },
      get cK(){ return cK; },
      get cXY(){ return cXY; },
      get calledBack(){ return calledBack; },
      get canCut(){ return canCut; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get card1(){ return card1; },
      get card2(){ return card2; },
      get card3(){ return card3; },
      get card4(){ return card4; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chL(){ return chL; },
      get chalB(){ return chalB; },
      get chals1(){ return chals1; },
      get chals2(){ return chals2; },
      get chals3(){ return chals3; },
      get chals4(){ return chals4; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clE(){ return clE; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt2(){ return cnt2; },
      get colE(){ return colE; },
      get crdF(){ return crdF; },
      get ctE(){ return ctE; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutZ(){ return cutZ; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dgS(){ return dgS; },
      get dimS(){ return dimS; },
      get diskS(){ return diskS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drwS(){ return drwS; },
      get dsC(){ return dsC; },
      get dsZ(){ return dsZ; },
      get dsgJ(){ return dsgJ; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edS(){ return edS; },
      get edT(){ return edT; },
      get edgR(){ return edgR; },
      get edgesC(){ return edgesC; },
      get elw(){ return elw; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exA(){ return exA; },
      get exL(){ return exL; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fillE(){ return fillE; },
      get firstLive(){ return firstLive; },
      get fixG(){ return fixG; },
      get flwS(){ return flwS; },
      get flyD(){ return flyD; },
      get flyE(){ return flyE; },
      get flyJ(){ return flyJ; },
      get frE(){ return frE; },
      get frJ(){ return frJ; },
      get frM(){ return frM; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frcA(){ return frcA; },
      get fxD(){ return fxD; },
      get gBtn(){ return gBtn; },
      get gT(){ return gT; },
      get gapA(){ return gapA; },
      get gcd(){ return gcd; },
      get gdnS(){ return gdnS; },
      get ghoS(){ return ghoS; },
      get goT(){ return goT; },
      get goodS(){ return goodS; },
      get grW(){ return grW; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get headA(){ return headA; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hidN(){ return hidN; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hyp(){ return hyp; },
      get icN(){ return icN; },
      get icR(){ return icR; },
      get icS(){ return icS; },
      get idAt(){ return idAt; },
      get inL(){ return inL; },
      get inP(){ return inP; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isFl(){ return isFl; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isJ(){ return isJ; },
      get isS(){ return isS; },
      get joG(){ return joG; },
      get joV(){ return joV; },
      get joZ(){ return joZ; },
      get kV(){ return kV; },
      get kfQ(){ return kfQ; },
      get laV(){ return laV; },
      get labS(){ return labS; },
      get lapL(){ return lapL; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lessC(){ return lessC; },
      get lfT(){ return lfT; },
      get linE(){ return linE; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveT(){ return liveT; },
      get lnJ(){ return lnJ; },
      get lnS(){ return lnS; },
      get lsE(){ return lsE; },
      get lvD(){ return lvD; },
      get lvN(){ return lvN; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midS(){ return midS; },
      get miniGraph(){ return miniGraph; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixE(){ return mixE; },
      get mixF(){ return mixF; },
      get mixJ(){ return mixJ; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkBt(){ return mkBt; },
      get mkCu(){ return mkCu; },
      get mkDs(){ return mkDs; },
      get mkHq(){ return mkHq; },
      get mkJm(){ return mkJm; },
      get mkJr(){ return mkJr; },
      get mkJw(){ return mkJw; },
      get mkLn(){ return mkLn; },
      get mkRr(){ return mkRr; },
      get mkSe(){ return mkSe; },
      get mkSl(){ return mkSl; },
      get mkSt(){ return mkSt; },
      get mkTk(){ return mkTk; },
      get mkTl(){ return mkTl; },
      get mkTw(){ return mkTw; },
      get mkWi(){ return mkWi; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nSel(){ return nSel; },
      get nV_(){ return nV_; },
      get nbC(){ return nbC; },
      get nearR(){ return nearR; },
      get needLive(){ return needLive; },
      get needZ(){ return needZ; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmV(){ return nmV; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nrm(){ return nrm; },
      get numA(){ return numA; },
      get numOn(){ return numOn; },
      get numV(){ return numV; },
      get ofW(){ return ofW; },
      get offT(){ return offT; },
      get okC(){ return okC; },
      get okCh(){ return okCh; },
      get okCt(){ return okCt; },
      get okJ(){ return okJ; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onC(){ return onC; },
      get onE(){ return onE; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get on_(){ return on_; },
      get oneC(){ return oneC; },
      get oneText(){ return oneText; },
      get openC(){ return openC; },
      get optsL(){ return optsL; },
      get outE(){ return outE; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pA(){ return pA; },
      get pBt(){ return pBt; },
      get pCu(){ return pCu; },
      get pDs(){ return pDs; },
      get pHq(){ return pHq; },
      get pJm(){ return pJm; },
      get pJr(){ return pJr; },
      get pJw(){ return pJw; },
      get pLn(){ return pLn; },
      get pLv1(){ return pLv1; },
      get pLv2(){ return pLv2; },
      get pLv3(){ return pLv3; },
      get pLv4(){ return pLv4; },
      get pN(){ return pN; },
      get pRr(){ return pRr; },
      get pS(){ return pS; },
      get pSe(){ return pSe; },
      get pSl(){ return pSl; },
      get pSt(){ return pSt; },
      get pT(){ return pT; },
      get pTk(){ return pTk; },
      get pTl(){ return pTl; },
      get pTw(){ return pTw; },
      get pV(){ return pV; },
      get pWi(){ return pWi; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get perC(){ return perC; },
      get perZ(){ return perZ; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get piU(){ return piU; },
      get pick(){ return pick; },
      get pickH(){ return pickH; },
      get pieceS(){ return pieceS; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get polar(){ return polar; },
      get polyD(){ return polyD; },
      get pq(){ return pq; },
      get prtD(){ return prtD; },
      get prtE(){ return prtE; },
      get ptS(){ return ptS; },
      get ptsE(){ return ptsE; },
      get pzS(){ return pzS; },
      get qSig(){ return qSig; },
      get qrBox(){ return qrBox; },
      get r6(){ return r6; },
      get rL(){ return rL; },
      get rad(){ return rad; },
      get radC(){ return radC; },
      get radL(){ return radL; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rd0(){ return rd0; },
      get rd1(){ return rd1; },
      get rd2(){ return rd2; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rimS(){ return rimS; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get rolS(){ return rolS; },
      get rollB(){ return rollB; },
      get rollZ(){ return rollZ; },
      get roomK(){ return roomK; },
      get ropeE(){ return ropeE; },
      get rotP(){ return rotP; },
      get roundP(){ return roundP; },
      get rowN(){ return rowN; },
      get rowR(){ return rowR; },
      get runN(){ return runN; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scoR(){ return scoR; },
      get score(){ return score; },
      get sdJ(){ return sdJ; },
      get secZ(){ return secZ; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get segD(){ return segD; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgM(){ return sgM; },
      get sgNew(){ return sgNew; },
      get sgO(){ return sgO; },
      get shQ(){ return shQ; },
      get shpS(){ return shpS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideE(){ return sideE; },
      get sideO(){ return sideO; },
      get sideW(){ return sideW; },
      get sidesC(){ return sidesC; },
      get signed(){ return signed; },
      get slipG(){ return slipG; },
      get smV(){ return smV; },
      get snapP(){ return snapP; },
      get sprS(){ return sprS; },
      get stOf(){ return stOf; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsBt(){ return stepsBt; },
      get stepsCu(){ return stepsCu; },
      get stepsDs(){ return stepsDs; },
      get stepsFor(){ return stepsFor; },
      get stepsHq(){ return stepsHq; },
      get stepsJm(){ return stepsJm; },
      get stepsJr(){ return stepsJr; },
      get stepsJw(){ return stepsJw; },
      get stepsLn(){ return stepsLn; },
      get stepsRr(){ return stepsRr; },
      get stepsSe(){ return stepsSe; },
      get stepsSl(){ return stepsSl; },
      get stepsSt(){ return stepsSt; },
      get stepsTk(){ return stepsTk; },
      get stepsTl(){ return stepsTl; },
      get stepsTw(){ return stepsTw; },
      get stepsWi(){ return stepsWi; },
      get stopLive(){ return stopLive; },
      get strR(){ return strR; },
      get strt(){ return strt; },
      get sumS(){ return sumS; },
      get swp(){ return swp; },
      get tabX(){ return tabX; },
      get tcE(){ return tcE; },
      get teNew(){ return teNew; },
      get teOk(){ return teOk; },
      get teS(){ return teS; },
      get teamR(){ return teamR; },
      get the_(){ return the_; },
      get thinL(){ return thinL; },
      get thumbD(){ return thumbD; },
      get ticks(){ return ticks; },
      get ticksS(){ return ticksS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tmE(){ return tmE; },
      get tmS(){ return tmS; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get trkS(){ return trkS; },
      get tsp(){ return tsp; },
      get twS(){ return twS; },
      get txS(){ return txS; },
      get txV(){ return txV; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitW(){ return unitW; },
      get until(){ return until; },
      get vP(){ return vP; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wX(){ return wX; },
      get wake(){ return wake; },
      get weNew(){ return weNew; },
      get wedD(){ return wedD; },
      get wholeS(){ return wholeS; },
      get winOf(){ return winOf; },
      get wlkS(){ return wlkS; },
      get ynumS(){ return ynumS; }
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
  } catch(e){ if(window.__LNQ_DEBUG__) console.error(e); out = ""; }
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
   LQ: THE PICTURES (tools/length-quiz/pics.js), as strings, for a card and
   for paper. A shape is its edge, in order round it: ENG.lk (tools/relate/
   edge.js, disc.js, joins.js) has the shapes and their exact lengths.
     poly   a shape with straight sides as an edge · cutE a card with bits
            cut out of it, as an edge
     fig    any edge, to scale, with its lengths written outside it
     figG   the same as parts: { W, H, s, P(point), E(edge) → its path }
     disc   a circle and lines drawn in it
     cells  squares on a grid, with the edge drawn round them
     line   the edge laid out as one line, in its parts
     tube   something round that is taller than it is wide
     race   two lanes of a track
   Colours are the tools’ own: a radius is blue, any other straight edge
   amber, an arc purple, a join grey and dotted, and what is asked pink.
   ===================================================================== */
const LQ = (() => {
  const K = ENG.lk, B = ENG.bits, vs = B.vs, r6 = B.r6, f1 = v => (Math.round(v * 10) / 10).toString(), C = { rad:"#1d4ed8", st:"#b45309", arc:"#6d28d9", ink:"#0f172a", line:"#334155", mut:"#475569", ask:"#db2777", ok:"#15803d", fill:"#fff7ed", f2:"#eff6ff", join:"#94a3b8" }, DG = Math.PI / 180;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const tw = (t, fs) => [...String(t)].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " ? .28 : /[−+=<>×÷≈]/.test(c) ? .62 : /[iljtf]/.test(c) ? .33 : /[mwMW]/.test(c) ? .86 : .56), 0) * fs;
  /* ---------- edges ---------- */
  const poly = (P, L, names) => P.map((p, i) => K.LNv(p, P[(i + 1) % P.length], names ? names[i] : "straight", L ? L[i] : null));
  const shape = (k, A, ang) => { const Z = K.SHP(k, A, ang); return Object.assign(Z, { E:poly(Z.P, Z.L) }); };
  const cutE = q => { const Z = K.cutZ(q); return Object.assign(Z, { E:Z.S.map(z => K.LNv(z.p, z.q, "straight", z.len)) }); };
  const turn = (E, a) => { const c = Math.cos(a * DG), s = Math.sin(a * DG), R = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; return E.map(e => e.t === "l" ? Object.assign({}, e, { p:R(e.p), q:R(e.q) }) : Object.assign({}, e, { c:R(e.c), a0:e.a0 + a, a1:e.a1 + a })); };
  const roleC = e => e.t === "a" ? C.arc : /^radius/.test(e.n) ? C.rad : C.st;
  const mid = e => { if(e.t === "l"){ const d = [e.q[0] - e.p[0], e.q[1] - e.p[1]], L = Math.hypot(d[0], d[1]) || 1; return { m:[(e.p[0] + e.q[0]) / 2, (e.p[1] + e.q[1]) / 2], n:[d[1] / L, -d[0] / L] }; } const a = (e.a0 + e.a1) / 2, s = e.a1 >= e.a0 ? 1 : -1; return { m:K.onC(a, e.r, e.c), n:[Math.cos(a * DG) * s, Math.sin(a * DG) * s] }; };
  /* ---------- a figure. Z: { E, J, F, C } or a list of edges.
     o.lab[i] words for edge i (null: none) · o.lc[i] their colour · o.in[i] written inside · o.tk[i] how many marks · o.ask an edge with a ? · o.W, o.H the room · o.max the biggest a unit may be
     o.col the edge in the tools’ colours (after an answer) · o.J the joins drawn · o.jl words on the first join · o.more lines inside: [{ p, q, t, c, dash, s (which side its words go), off }] · o.ra corners: [[p, a, b]] · o.dots [p] · o.pts [[p, letter, dx, dy]] · o.fs · o.hatch what is cut out ---------- */
  function figG(Z, o){
    o = o || {}; const E = Array.isArray(Z) ? Z : Z.E, J = Array.isArray(Z) ? [] : Z.J || [], bw = !!o.bw, fs = o.fs || 19, W = o.W || 330, H = o.H || 210, T = E.concat(J).concat((o.more || []).map(m => ({ t:"l", p:m.p, q:m.q }))).concat(o.box ? poly(o.box) : []);
    const A = [].concat(...T.map(K.ptsE)), x0 = Math.min(...A.map(p => p[0])), x1 = Math.max(...A.map(p => p[0])), y0 = Math.min(...A.map(p => p[1])), y1 = Math.max(...A.map(p => p[1])), s = Math.min(W / (x1 - x0 || 1), H / (y1 - y0 || 1), o.max || 60), P0 = p => [(p[0] - x0) * s, (y1 - p[1]) * s], R = [[0, 0, (x1 - x0) * s, (y1 - y0) * s]], TX = [];
    const say = (x, y, t, c, k) => { const w = tw(t, fs) / 2, h = fs * .5; R.push([x - w, y - h, x + w, y + h]); TX.push([x, y, t, c, k]); };
    const beside = (m, n, t, c, off) => { const [x, y] = P0(m), w = tw(t, fs) / 2, h = fs * .5, d = (off == null ? 8 : off) + Math.abs(n[0]) * w + Math.abs(n[1]) * h; say(x + n[0] * d, y - n[1] * d, t, c); };
    E.forEach((e, i) => { const t = o.ask === i ? "?" : o.lab && o.lab[i]; if(!t) return; const g = mid(e), k = o.in && o.in[i] ? -1 : 1; beside(g.m, [g.n[0] * k, g.n[1] * k], t, o.ask === i ? C.ask : bw ? C.ink : o.lc && o.lc[i] || roleC(e), e.t === "a" ? 9 : 8); });
    if(o.jl && J[0]){ const g = mid(J[0]); beside(g.m, o.jn || [0, -1], o.jl, bw ? C.ink : C.mut, 6); }
    (o.more || []).forEach(m => { if(m.t){ const d = [m.q[0] - m.p[0], m.q[1] - m.p[1]], L = Math.hypot(d[0], d[1]) || 1, k = m.s || 1; beside([(m.p[0] + m.q[0]) / 2, (m.p[1] + m.q[1]) / 2], [d[1] / L * k, -d[0] / L * k], m.t, bw ? C.ink : m.c || C.mut, m.off == null ? 6 : m.off); } });
    (o.pts || []).forEach(([p, t, dx, dy]) => { const [x, y] = P0(p); say(x + (dx || 0), y + (dy == null ? -14 : dy), t, C.ink); });
    const pad = 7, bx = [Math.min(...R.map(r => r[0])) - pad, Math.min(...R.map(r => r[1])) - pad, Math.max(...R.map(r => r[2])) + pad, Math.max(...R.map(r => r[3])) + pad], P = p => { const q = P0(p); return [q[0] - bx[0], q[1] - bx[1]]; };
    const path = e => { if(e.t === "l"){ const a = P(e.p), b = P(e.q); return `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } const a = P(K.onC(e.a0, e.r, e.c)), b = P(K.onC(e.a1, e.r, e.c)), sw = Math.abs(e.a1 - e.a0); if(sw >= 359.9){ const c = P(e.c), r = f1(e.r * s); return `M${f1(c[0] - e.r * s)} ${f1(c[1])}a${r} ${r} 0 1 0 ${f1(2 * e.r * s)} 0a${r} ${r} 0 1 0 ${f1(-2 * e.r * s)} 0`; } return `M${f1(a[0])} ${f1(a[1])}A${f1(e.r * s)} ${f1(e.r * s)} 0 ${sw > 180 ? 1 : 0} ${e.a1 > e.a0 ? 0 : 1} ${f1(b[0])} ${f1(b[1])}`; };
    const area = L => "M" + L.map(p => { const q = P(p); return `${f1(q[0])} ${f1(q[1])}`; }).join("L") + "Z"; let h = "";
    if(!o.open){ if(!Array.isArray(Z) && Z.F && Z.F.length > 1 && !bw) Z.F.forEach((F, i) => { h += `<path d="${area(F)}" fill="${i ? (o.f2 || C.f2) : (o.f || C.fill)}"/>`; }); else h += `<path d="${area(K.outE(E))}" fill="${bw ? "#fff" : o.f || C.fill}"/>`; }
    J.forEach(e => { if(o.J !== 0) h += `<path d="${path(e)}" fill="none" stroke="${bw ? "#4b5563" : C.join}" stroke-width="${o.J === 2 ? 2.6 : 2.2}"${o.J === 2 ? "" : ' stroke-dasharray="3 5"'} stroke-linecap="round"/>`; });
    if(!o.noE) E.forEach(e => { h += `<path d="${path(e)}" fill="none" stroke="${o.col && !bw ? roleC(e) : o.ec || C.ink}" stroke-width="${o.col ? 4 : o.ew || 2.6}" stroke-linecap="round" stroke-linejoin="round"/>`; });
    (o.more || []).forEach(m => { const a = P(m.p), b = P(m.q); h += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${bw ? C.line : m.c || C.mut}" stroke-width="${m.w || 2}" fill="none"${m.dash ? ' stroke-dasharray="6 5"' : ""} stroke-linecap="round"/>`; });
    (o.ra || []).forEach(([p, a, b]) => { const u = q => { const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]); return [d[0] / L * 11 / s, d[1] / L * 11 / s]; }, x = u(a), y = u(b), g = [[p[0] + x[0], p[1] + x[1]], [p[0] + x[0] + y[0], p[1] + x[1] + y[1]], [p[0] + y[0], p[1] + y[1]]].map(P); h += `<path d="M${g.map(q => `${f1(q[0])} ${f1(q[1])}`).join("L")}" fill="none" stroke="${C.mut}" stroke-width="1.6"/>`; });
    if(o.tk) E.forEach((e, i) => { const n = o.tk[i]; if(!n) return; const g = mid(e), m = P(g.m), d = [-g.n[1], g.n[0]], l = 7; for(let j = 0; j < n; j++){ const k = (j - (n - 1) / 2) * 5.5, x = m[0] + d[0] * k, y = m[1] - d[1] * k; h += `<path d="M${f1(x + g.n[0] * l)} ${f1(y - g.n[1] * l)}L${f1(x - g.n[0] * l)} ${f1(y + g.n[1] * l)}" stroke="${C.line}" stroke-width="2.2"/>`; } });
    (o.dots || []).forEach(p => { const q = P(p); h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3.6" fill="${C.ink}"/>`; });
    TX.forEach(([x, y, t, c]) => { h += `<text x="${f1(x - bx[0])}" y="${f1(y - bx[1] + fs * .35)}" font-size="${fs}" text-anchor="middle" class="halo" fill="${c}">${t}</text>`; });
    return { W:bx[2] - bx[0], H:bx[3] - bx[1], s:h, P, k:s, path, TX:TX.map(([x, y, t]) => [x - bx[0], y - bx[1], t]), E, J };
  }
  const svg = (g, cls, aria) => `<svg class="pcPic lnP ${cls || ""}" viewBox="0 0 ${f1(g.W)} ${f1(g.H)}" style="--fw:${Math.round(g.W * 1.06)}px" role="img" aria-label="${esc(aria || "A shape and its lengths")}">${g.s}</svg>`;
  const fig = (Z, o) => svg(figG(Z, o), o && o.cls, o && o.aria);
  /* ---------- a circle, and what is drawn in it. L: [["rad", a], ["dia", a], ["cho", a, b], ["arc", a, b], ["sec", a, b], ["seg", a, b]] · o.r on the screen · o.lab [[words, x, y, colour]] in radii from the centre · o.c the colours, one for each ---------- */
  const DC = { rad:C.rad, dia:C.st, cho:"#0f766e", arc:C.arc, sec:"#2563eb", seg:"#0f766e", qua:"#2563eb", sem:C.st };
  function discG(L, o){
    o = o || {}; const r = o.r || 92, m = o.m == null ? 16 : o.m, fs = o.fs || 18, X = a => m + r + r * Math.cos(a * DG), Y = a => m + r - r * Math.sin(a * DG), c = m + r; let h = `<circle cx="${c}" cy="${c}" r="${r}" fill="${o.f || "#fff"}" stroke="${o.arcOnly ? "#94a3b8" : C.ink}" stroke-width="${o.arcOnly ? 2 : 2.6}"/>`, t = "";
    const arc = (a, b) => { const w = ((b - a) % 360 + 360) % 360 || 360; return `A${r} ${r} 0 ${w > 180 ? 1 : 0} 0 ${f1(X(b))} ${f1(Y(b))}`; };
    L.forEach(([k, a, b], i) => { const cl = o.bw ? C.ink : o.c && o.c[i] || DC[k], ln = `fill="none" stroke="${cl}" stroke-width="4" stroke-linecap="round"`;
      if(k === "rad") h += `<path d="M${c} ${c}L${f1(X(a))} ${f1(Y(a))}" ${ln}/>`; else if(k === "dia") h += `<path d="M${f1(X(a))} ${f1(Y(a))}L${f1(X(a + 180))} ${f1(Y(a + 180))}" ${ln}/>`; else if(k === "cho") h += `<path d="M${f1(X(a))} ${f1(Y(a))}L${f1(X(b))} ${f1(Y(b))}" ${ln}/>`; else if(k === "arc") h += `<path d="M${f1(X(a))} ${f1(Y(a))}${arc(a, b)}" ${ln.replace('"4"', '"5.5"')}/>`;
      else { const sg = k === "seg" || k === "sem", f = o.bw ? "#d1d5db" : { sec:"#bfdbfe", qua:"#bfdbfe", seg:"#99f6e4", sem:"#fed7aa" }[k]; h += `<path d="M${sg ? `${f1(X(a))} ${f1(Y(a))}` : `${c} ${c}L${f1(X(a))} ${f1(Y(a))}`}${arc(a, b)}Z" fill="${f}" stroke="${cl}" stroke-width="3" stroke-linejoin="round"/>`; } });
    if(o.dot !== false) t += `<circle cx="${c}" cy="${c}" r="4" fill="${C.ink}"/>`;
    (o.lab || []).forEach(([w, x, y, cl]) => { t += `<text x="${f1(c + x * r)}" y="${f1(c - y * r + fs * .35)}" font-size="${fs}" text-anchor="middle" class="halo" fill="${o.bw ? C.ink : cl || C.ink}">${w}</text>`; });
    return { W:2 * c, H:2 * c, s:h + t, c, r, X, Y };
  }
  const disc = (L, o) => svg(discG(L, o), "dcP " + (o && o.cls || ""), o && o.aria || "A circle and one of its parts");
  /* ---------- squares: T a set of "x,y" · o.pk squares in pink · o.nm letters on them ---------- */
  function cellsG(T, o){
    o = o || {}; const A = [...T].map(K.cXY).concat((o.also || []).map(K.cXY)), x1 = o.w || Math.max(...A.map(p => p[0])) + 1, y1 = o.h || Math.max(...A.map(p => p[1])) + 1, u = o.u || Math.min(46, 330 / x1, 230 / y1), m = 8, X = x => m + x * u, Y = y => m + (y1 - y) * u; let h = `<rect x="${m}" y="${m}" width="${f1(x1 * u)}" height="${f1(y1 * u)}" fill="none" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 4"/>`;
    T.forEach(k => { const [x, y] = K.cXY(k), P = o.pk && o.pk.includes(k); h += `<rect x="${f1(X(x))}" y="${f1(Y(y + 1))}" width="${f1(u)}" height="${f1(u)}" fill="${P ? o.bw ? "#d1d5db" : "#fbcfe8" : o.bw ? "#fff" : C.fill}" stroke="${o.bw ? "#9ca3af" : "#e2c9a4"}" stroke-width="1"/>`; if(o.nm && o.nm[k]) h += `<text x="${f1(X(x + .5))}" y="${f1(Y(y + .5) + 7)}" font-size="20" text-anchor="middle" fill="${C.ink}">${o.nm[k]}</text>`; });
    let e = ""; K.edgesC(T).forEach(([p, q]) => { e += `M${f1(X(p[0]))} ${f1(Y(p[1]))}L${f1(X(q[0]))} ${f1(Y(q[1]))}`; }); h += `<path d="${e}" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
    return { W:x1 * u + 2 * m, H:y1 * u + 2 * m, s:h, u, X, Y, x1, y1 };
  }
  const cells = (T, o) => svg(cellsG(T, o), "clP", o && o.aria || "Squares, with the edge drawn round them");
  /* ---------- the edge as one line. L: [{ n how long to draw it, t words, c colour }] ---------- */
  function line(L, o){ o = o || {}; const W = o.W || 400, T = L.reduce((a, z) => a + z.n, 0), k = (W - 16) / T, fs = o.fs || 17; let x = 8, h = ""; L.forEach((z, i) => { const w = z.n * k; h += `<rect x="${f1(x + 1)}" y="8" width="${f1(w - 2)}" height="12" rx="2" fill="${o.bw ? (i % 2 ? "#6b7280" : "#111827") : z.c || C.st}"/>`; if(z.t) h += `<text x="${f1(x + w / 2)}" y="${22 + fs}" font-size="${fs}" text-anchor="middle" fill="${o.bw ? C.ink : z.c || C.st}">${z.t}</text>`; x += w; }); return `<svg class="pcPic lnP liP" viewBox="0 0 ${W} ${30 + fs}" style="--fw:${W}px" role="img" aria-label="The edge, laid out as one line">${h}</svg>`; }
  /* ---------- a tall round thing, true to scale. d across, h tall · o.b how many balls are in it ---------- */
  function tube(d, h, o){ o = o || {}; const s = Math.min(210 / h, 150 / d), w = d * s, H = h * s, e = w * .13, x = 60, y = 14 + e, c = x + w / 2; let g = `<path d="M${f1(x)} ${f1(y)}V${f1(y + H)}A${f1(w / 2)} ${f1(e)} 0 0 0 ${f1(x + w)} ${f1(y + H)}V${f1(y)}" fill="${o.bw ? "#fff" : "#eff6ff"}" stroke="${C.ink}" stroke-width="2.4"/>`; for(let i = 0; i < (o.b || 0); i++) g += `<circle cx="${f1(c)}" cy="${f1(y + H - w / 2 - i * w)}" r="${f1(w / 2 - 1.5)}" fill="${o.bw ? "#e5e7eb" : "#d9f99d"}" stroke="#4d7c0f" stroke-width="1.6"/>`;
    g += `<ellipse cx="${f1(c)}" cy="${f1(y)}" rx="${f1(w / 2)}" ry="${f1(e)}" fill="${o.b ? "none" : "#fff"}" stroke="${C.ink}" stroke-width="2.4"/>`; const fs = 18; let W = x + w + 16; if(o.hl){ const X = x + w + 18; g += `<path d="M${f1(X - 5)} ${f1(y)}h10M${f1(X - 5)} ${f1(y + H)}h10M${f1(X)} ${f1(y)}v${f1(H)}" stroke="${C.st}" stroke-width="2" fill="none"/><text x="${f1(X + 11)}" y="${f1(y + H / 2 + 6)}" font-size="${fs}" fill="${o.bw ? C.ink : C.st}">${o.hl}</text>`; W = X + 18 + tw(o.hl, fs); }
    let Ht = y + H + e + 10; if(o.dl){ const Y = y + H + e + 14; g += `<path d="M${f1(x)} ${f1(Y - 5)}v10M${f1(x + w)} ${f1(Y - 5)}v10M${f1(x)} ${f1(Y)}h${f1(w)}" stroke="${C.rad}" stroke-width="2" fill="none"/><text x="${f1(c)}" y="${f1(Y + 23)}" font-size="${fs}" text-anchor="middle" fill="${o.bw ? C.ink : C.rad}">${o.dl}</text>`; Ht = Y + 32; } const x0 = Math.min(x, c - tw(o.dl || "", fs) / 2) - 10;
    return `<svg class="pcPic lnP tbP" viewBox="${f1(x0)} 0 ${f1(W - x0)} ${f1(Ht)}" style="--fw:${Math.round(W - x0)}px" role="img" aria-label="${esc(o.aria || "Something round, seen from the side")}">${g}</svg>`; }
  /* ---------- two lanes of a track: w the straights, d across the bends, g the gap. o.t words: { w, d, g } ---------- */
  function race(w, d, g, o){ o = o || {}; const A = K.JN({ k:"trk", w, d }), O = K.JN({ k:"trk", w, d:d + 2 * g }), G = figG(O, { W:o.W || 390, H:200, open:1, J:0, box:[[-w / 2 - d / 2 - g, -d / 2 - g], [w / 2 + d / 2 + g, d / 2 + g]], more:[], noE:1 }); let h = ""; const ring = (Z, c, sw) => Z.E.map(e => `<path d="${G.path(e)}" fill="none" stroke="${o.bw ? C.ink : c}" stroke-width="${sw}"${o.bw && Z === O ? ' stroke-dasharray="7 5"' : ""} stroke-linecap="round"/>`).join("");
    h += ring(O, "#c2410c", 3.4) + ring(A, C.rad, 3.4); const T = (p, t, c, dy) => { const q = G.P(p); return `<text x="${f1(q[0])}" y="${f1(q[1] + (dy || 0) + 6)}" font-size="18" text-anchor="middle" class="halo" fill="${o.bw ? C.ink : c}">${t}</text>`; }, t = o.t || {}; if(t.w) h += T([0, -d / 2], t.w, C.st, -14); if(t.d){ const a = G.P([w / 2, -d / 2]), b = G.P([w / 2, d / 2]); h += `<path d="M${f1(a[0])} ${f1(a[1])}V${f1(b[1])}" stroke="${C.join}" stroke-width="2" stroke-dasharray="3 5"/>`; h += T([w / 2, 0], t.d, C.mut, 0); }
    if(t.g){ const a = G.P([0, d / 2]), b = G.P([0, d / 2 + g]); h += `<path d="M${f1(a[0])} ${f1(a[1])}V${f1(b[1])}" stroke="${C.ask}" stroke-width="3"/><text x="${f1(a[0])}" y="${f1(a[1] + 20)}" font-size="17" text-anchor="middle" class="halo" fill="${o.bw ? C.ink : C.ask}">${t.g}</text>`; } (o.key || []).forEach(([w, c], i, L) => { h += T([0, 0], w, c, (i - (L.length - 1) / 2) * 26); }); return svg({ W:G.W, H:G.H, s:h }, "rcP", o.aria || "Two lanes of a track"); }
  return { K, C, poly, shape, cutE, turn, roleC, mid, figG, fig, svg, discG, disc, cellsG, cells, line, tube, race, tw, f1 };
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
function numW(z, fs){ if(z.k === "t") return chW(z.t, fs * .8); const s = z.neg || z.k === "f" && z.n < 0 ? chW(MINUS, fs) : 0, fw = (n, d, f) => Math.max(chW(n, f), chW(d, f)) + f * .3; return z.k === "f" ? s + fw(Math.abs(z.n), z.d, fs * .82) : z.k === "m" ? s + chW(z.w, fs) + fs * .08 + fw(z.n, z.d, fs * .74) : chW(nmT(z).replace(/\u0307/g, ""), fs); }
function numG(x, y, z, fs, c, halo){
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
const fixAt = s => s.X.map((z, i) => s.fix && s.fix[i] != null ? s.fix[i] : null), isFx = (s, i) => !!(s.fix && s.fix[i] != null), nT = z => z.k === "t" ? z.t : nmT(z);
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
/* cards in order: the ones not used yet, then the row they make */
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].q.v - s.L[b].q.v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(s.L[i].face ? s.L[i].t : nmT(s.L[i]))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${s.L[i].face || nmH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${z.face || nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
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
    const tol = s.tol || 1e-6, mk = s.X.map((z, i) => Math.abs(s.at[i] - z.q.v) <= tol + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; const z = s.X[w], v = s.at[w]; return bad(s.whyX && s.whyX(w, v) || `${nmH(z)} is further to the ${v < z.q.v ? "right" : "left"}.`); }
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:`Click every card, the ${s.ends ? s.ends[0] : "smallest"} first.` }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:s.ends ? `That is from the ${s.ends[1]} to the ${s.ends[0]}. Turn it round.` : "That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`); }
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
   WHAT THE FOUR PAPERS SHARE. A length has its unit, always. A radius is
   blue, any other straight edge amber, an arc purple, a join grey and
   dotted (the tools' colours). An exact length is n + kπ.
   ===================================================================== */
const KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"], LK = ENG.lk, PI = Math.PI;
Object.assign(VIEW, { qw:"Is There a Quicker Way?", hf:"How Far From the Middle?", ib:"Is It Always 3 and a Bit?", ht:"How Many Turns?", wf:"What Fraction of the Way Round?", we:"What Is on the Edge?" });
const tQ = eng => (mq, o) => mqOf(eng, Object.assign({}, mq), Object.assign({ view:VIEW[eng] }, o)), qwQ = tQ("qw"), hfQ = tQ("hf"), ibQ = tQ("ib"), htQ = tQ("ht"), wfQ = tQ("wf"), weQ = tQ("we");
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const nP = v => vs(v, 4), U = (v, u) => `<span class="nb">${nP(v)} ${u || "cm"}</span>`, d1 = v => vs(rd(v, 1).toFixed(1), 1).includes(".") ? vs(rd(v, 1), 1) : `${vs(rd(v, 1), 1)}.0`, U1 = (v, u) => `<span class="nb">${d1(v)} ${u || "cm"}</span>`, nm1 = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2), D$ = v => `<span class="nb">$${Number.isInteger(r6(v)) ? vs(v) : v.toFixed(2)}</span>`;
/* exact lengths */
const xT = (v, u) => LK.txV({ n:r6(v.n || 0), k:r6(v.k || 0) }, u), xH = (v, u) => `<span class="nw">${xT(v, u === "" ? "" : u || "cm")}</span>`, xN = v => (v.n || 0) + (v.k || 0) * PI, abT = (v, u) => `about ${U1(xN(v), u)}`, sumH = t => `<span class="nw">${t}</span>`, FRh = (a, b) => `<span class="nw">${FR(a, b)}</span>`, DEG = a => `<span class="nb">${nP(a)}°</span>`, LBw = t => `<span class="ansW">${t}</span>`, PIw = `<span class="unitS piS">π</span>`, UNw = u => `<span class="unitS">${u}</span>`;
/* a length that has to be rounded. v: { n, k }. 3.14 in place of π is told so, and doesn't cost the question */
const F314 = "That looks like it was worked out with 3.14. Use the π button: it knows more digits.", F227 = "That looks like it was worked out with 22 ÷ 7. Use the π button: it is closer to π.";
function apF(v, L, o){ o = Object.assign({ dp:1, w:"sm", al:"The length, to 1 decimal place" }, o || {}); const a = rd(xN(v), o.dp), al = p => rd((v.n || 0) + (v.k || 0) * p, o.dp), nu = o.inv ? [] : [[al(3.14), F314], [al(22 / 7), F227]].filter(z => Math.abs(z[0] - a) > 1e-9).map(([x, msg]) => ({ x, msg })); return Fn(a, Object.assign({ nudges:nu }, o), L); }
/* the answer to something ÷ π: 3.14 makes it a little too big */
const dvF = (c, L, o) => { const a = rd(c / PI, 1), b = [[rd(c / 3.14, 1), F314], [rd(c * 7 / 22, 1), F227]].filter(z => Math.abs(z[0] - a) > 1e-9).map(([x, msg]) => ({ x, msg })); return Fn(a, Object.assign({ dp:1, w:"sm", nudges:b, al:"The length, to 1 decimal place" }, o || {}), L); };
/* an exact length typed into its frame, and (z.ab) about how long as well. sk, sn: slips for the number of πs and for the straight part */
function exQ(o, v, u, sk, sn, z){ z = z || {}; const k = r6(v.k), n = r6(v.n || 0), F_ = [Fn(k, { al:"The number in front of π", w:"sm" }, [n ? [n, "That is the straight part. It goes in the second box."] : null, [rd(k * PI, 1), "Leave π in. How many π is it?"], [rd(k * PI, 2), "Leave π in. How many π is it?"]].concat(sk || []).filter(Boolean))]; let t = `${z.ab ? LBw("Exactly:") : ""} @0@ ${PIw}`;
  if(n){ F_.push(Fn(n, { al:"The straight part", w:"sm" }, [[k, "That is the curved part. It goes in front of π."]].concat(sn || []).filter(Boolean))); t += ` <span class="eqS">+</span> @1@`; } t += ` ${UNw(u)}`; if(z.ab){ F_.push(apF(v, z.sl)); t += n ? `|${LBw("About:")} @${F_.length - 1}@ ${UNw(u)}` : `<span class="abW">${LBw("About:")} @${F_.length - 1}@ ${UNw(u)}</span>`; }
  return NUMQ(Object.assign({ calc:!!z.ab }, o), F_, t); }
const lenF = (v, L, o) => Fn(v, Object.assign({ unit:"cm", al:"The length" }, o || {}), L);
/* ---------- things to tap on a picture: an edge (or any line) of a figure, a little fatter than it is drawn ---------- */
const TBAR = [["#0f172a", "#0f172a"], ["#db2777", "#db2777"], ["#15803d", "#15803d"], ["#dc2626", "#dc2626"]];
function bandE(G, e, w){
  if(e.t === "l"){ const p = G.P(e.p), q = G.P(e.q), d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / d * w, (q[0] - p[0]) / d * w], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return { x:m[0] - 1, y:m[1] - 1, w:2, h:2, K:TBAR, d:`M${f1n(p[0] + n[0])} ${f1n(p[1] + n[1])}L${f1n(q[0] + n[0])} ${f1n(q[1] + n[1])}L${f1n(q[0] - n[0])} ${f1n(q[1] - n[1])}L${f1n(p[0] - n[0])} ${f1n(p[1] - n[1])}Z`, dist:(x, y) => { const t = clamp(((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / d / d, 0, 1); return Math.hypot(x - p[0] - t * (q[0] - p[0]), y - p[1] - t * (q[1] - p[1])); } }; }
  const c = G.P(e.c), r = e.r * G.k, a0 = Math.min(e.a0, e.a1), a1 = Math.max(e.a0, e.a1), at = (a, R) => [c[0] + R * Math.cos(a * PI / 180), c[1] - R * Math.sin(a * PI / 180)], big = a1 - a0 > 180 ? 1 : 0, P = [at(a0, r + w), at(a1, r + w), at(a1, r - w), at(a0, r - w)].map(p => p.map(f1n).join(" ")), m = at((a0 + a1) / 2, r);
  return { x:m[0] - 1, y:m[1] - 1, w:2, h:2, K:TBAR, d:`M${P[0]}A${f1n(r + w)} ${f1n(r + w)} 0 ${big} 0 ${P[1]}L${P[2]}A${f1n(r - w)} ${f1n(r - w)} 0 ${big} 1 ${P[3]}Z`, dist:(x, y) => { const A = Math.atan2(c[1] - y, x - c[0]) * 180 / PI, k = [A, A + 360, A - 360, A + 720].some(t => t >= a0 && t <= a1); if(k) return Math.abs(Math.hypot(x - c[0], y - c[1]) - r); return Math.min(...[a0, a1].map(t => { const q = at(t, r); return Math.hypot(x - q[0], y - q[1]); })); } };
}
/* Z: { E, J } or edges. T: which lines can be tapped, as [edge, words]. The nearest one within 18 is the one that is meant */
function edgePk(Z, T, o){ o = Object.assign({ W:400, H:250, noE:1, J:0 }, o || {}); const G = LQ.figG(Z, o), C = T.map(([e, al]) => Object.assign(bandE(G, e, 2.6), { al })), D = T.map(([e, al], i) => i); C.forEach((c, i) => { c.hit = (x, y) => { const d = C.map(z => z.dist(x, y)), k = d.indexOf(Math.min(...d)); return k === i && d[i] < 20; }; }); return { W:G.W, H:G.H, bg:G.s, C, top:() => "", fig:G }; }
/* cards with a picture on each, to tap. L: [[svg group { W, H, s }, words]] */
function cardPk(L, o){ o = o || {}; const per = o.per || L.length, w = o.w || 150, h = o.h || 120, g = 12, R = Math.ceil(L.length / per), S = L.map(([q]) => Math.min((w - 18) / q.W, (h - 18) / q.H, 1.15)), C = L.map(([q, al], i) => ({ x:4 + (i % per) * (w + g), y:4 + Math.floor(i / per) * (h + g), w, h, r:12, al, K:[["#94a3b8", "#fff"], ["#1d4ed8", "#eff6ff"], ["#15803d", "#f0fdf4"], ["#dc2626", "#fef2f2"]] })); return { W:per * (w + g) - g + 8, H:R * (h + g) - g + 8, bg:"", C, top:i => { const q = L[i][0], k = S[i], c = C[i]; return `<g transform="translate(${f1n(c.x + (w - q.W * k) / 2)} ${f1n(c.y + (h - q.H * k) / 2)}) scale(${k.toFixed(3)})">${q.s}</g>`; } }; }
/* ---------- which lengths settle the perimeter? Each edge as a list of numbers (how much of each unknown length it is). Does what was chosen settle the sum, and could it be done with fewer? ---------- */
function rankM(M){ const A = M.map(r => r.slice()), n = A.length ? A[0].length : 0; let r = 0; for(let c = 0; c < n && r < A.length; c++){ let p = r; for(let i = r; i < A.length; i++) if(Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i; if(Math.abs(A[p][c]) < 1e-9) continue; [A[r], A[p]] = [A[p], A[r]]; for(let i = 0; i < A.length; i++) if(i !== r){ const f = A[i][c] / A[r][c]; for(let j = c; j < n; j++) A[i][j] -= f * A[r][j]; } r++; } return r; }
const sumV = V => V[0].map((x, j) => V.reduce((a, v) => a + v[j], 0)), settles = (V, on) => { const S = sumV(V), A = on.map(i => V[i]); return A.length > 0 && rankM(A.concat([S])) === rankM(A); };
function fewest(V){ const n = V.length; for(let k = 1; k <= n; k++){ const at = (s, i) => { if(s.length === k) return settles(V, s) ? s : null; for(let j = i; j < n; j++){ const r = at(s.concat(j), j + 1); if(r) return r; } return null; }; const r = at([], 0); if(r) return r; } return upTo(n); }
/* what the side of a shape is called in the plural, and how many of its sides have to be measured */
const shN = k => LK.SHN[k], shA = k => LK.anN(LK.SHN[k]), CLm = { sq:"All four sides are equal", rhom:"All four sides are equal", rect:"Opposite sides are equal", para:"Opposite sides are equal", kite:"The sides come in two equal pairs, next to each other", itri:"Two sides are equal", etri:"All three sides are equal", itrap:"The two sloping sides are equal", trap:"No two sides are equal", reg5:"All five sides are equal", reg6:"All six sides are equal", reg8:"All eight sides are equal" };
/* a shape on a card: o.show which classes of side have their length on, o.u unit, o.ask which class has the ?, o.no: no marks */
function shapeP(k, A, ang, o){
  o = o || {}; const Z = LQ.shape(k, A, ang), n = Z.E.length, seen = new Set(), lab = Z.c.map((c, i) => { if(o.all) return `${nP(A[c])}${o.bare ? "" : ` ${o.u || "cm"}`}`; if(seen.has(c)) return null; seen.add(c); if(o.let) return o.let[c]; if(o.ask === c) return "?"; return o.hide && o.hide.includes(c) ? null : `${nP(A[c])} ${o.u || "cm"}`; }), cnt = Z.c.map(c => Z.c.filter(x => x === c).length), more = [], ra = [];
  if(o.ht){ const a = Z.P[0], b = Z.P[3], f = [b[0], 0]; more.push({ p:f, q:b, t:`${nP(o.ht)} ${o.u || "cm"}`, dash:1, s:1, off:5 }); ra.push([f, [f[0] + 1, 0], b]); }
  if(k === "rect" || k === "sq") Z.P.forEach((p, i) => ra.push([p, Z.P[(i + 1) % n], Z.P[(i + n - 1) % n]]));
  return LQ.fig(Z.E, Object.assign({ lab, lc:o.ask != null ? Z.c.map(c => c === o.ask ? LQ.C.ask : null) : null, tk:o.no ? null : Z.c.map((c, i) => cnt[i] > 1 && !(k === "rect" || k === "sq" && o.nt) ? [...new Set(Z.c.filter((x, j) => cnt[j] > 1))].indexOf(c) + 1 : 0), more, ra, aria:`${cap(shA(k))}` }, o));
}
/* a rectangle with something cut out of it. o.lab: words for each edge, or a function (edge, index) → words */
function cutP(q, o){ o = o || {}; const Z = LQ.cutE(q), f = o.lab || (e => `${nP(e.len)} ${o.u || "cm"}`); return LQ.fig(Z.E, Object.assign({ aria:"A rectangle with a piece cut out of it" }, o, { lab:Z.S.map((e, i) => f(e, i)) })); }
/* its edges as amounts of W, H and the cuts */
function cutV(q){ const Z = LK.cutZ(q); return Z.S; }
const per2 = (W, H) => 2 * (W + H), boxH = (W, H) => sumH(`2 × (${nP(W)} + ${nP(H)})`), workB = (who, t) => `<span class="claim"><b>${who}:</b> <span class="nw">${t}</span></span>`;
const i_ = t => `<i class="lv">${t}</i>`;
/* =====================================================================
   ARCS AND EDGES. What fraction of the way round? An arc is that fraction
   of the whole circle. Then the edge: which lines would you walk along? A
   join isn't one of them. Exact lengths, and about how long.
   ===================================================================== */
const TAU = "2π", FRW = { 2:"half", 3:"a third", 4:"a quarter", 5:"a fifth", 6:"a sixth", 8:"an eighth", 10:"a tenth", 12:"a twelfth", 9:"a ninth" };
/* an arc on its circle: r, angle a, where it starts; lab words */
function arcP2(a, o){ o = o || {}; const s0 = o.o == null ? pick([0, 20, 40, 200, 220]) : o.o, m = s0 + a / 2, g = LQ.discG(o.sec ? [["sec", s0, s0 + a]] : [["arc", s0, s0 + a], ["rad", s0], ["rad", s0 + a]], { r:o.R || 88, arcOnly:1, c:o.sec ? [COLF.ink] : [o.ac || LQ.C.arc, LQ.C.rad, LQ.C.rad] }), c = g.c, r = g.r, X = (d, k) => c + d * Math.cos(k * PI / 180), Y = (d, k) => c - d * Math.sin(k * PI / 180), q = Math.min(24, r * .3); let h = g.s, bx = [0, 0, g.W, g.H]; if(o.a !== 0) h += `<path d="M${f1n(X(q, s0))} ${f1n(Y(q, s0))}A${q} ${q} 0 ${a > 180 ? 1 : 0} 0 ${f1n(X(q, s0 + a))} ${f1n(Y(q, s0 + a))}" fill="none" stroke="${COLF.mut}" stroke-width="2"/>`;
  const say = (x, y, t, cl) => { h += txG(x, y + 6, t, 18, cl, "middle", "halo"); const w = LQ.tw(t, 18) / 2 + 5; bx = [Math.min(bx[0], x - w), Math.min(bx[1], y - 14), Math.max(bx[2], x + w), Math.max(bx[3], y + 14)]; };
  if(o.a !== 0) say(X(a > 200 ? q + 22 : Math.max(q + 20, 34 + (a < 50 ? 18 : 0)), m), Y(a > 200 ? q + 18 : Math.max(q + 16, 34 + (a < 50 ? 18 : 0)), m), o.at || `${nP(a)}°`, o.aa ? LQ.C.ask : COLF.mut); if(o.arc) say(X(r + 14 + LQ.tw(o.arc, 18) / 2 * Math.abs(Math.cos(m * PI / 180)), m), Y(r + 17, m), o.arc, o.ax ? LQ.C.ask : LQ.C.arc); if(o.rad){ const e = s0 + a, d = r * .56, nx = -Math.sin(e * PI / 180), ny = Math.cos(e * PI / 180), k = 13 + LQ.tw(o.rad, 18) / 2 * Math.abs(nx); say(X(d, e) + nx * k, Y(d, e) - ny * k, o.rad, LQ.C.rad); }
  return `<svg class="pcPic lnP" viewBox="${f1n(bx[0])} ${f1n(bx[1])} ${f1n(bx[2] - bx[0])} ${f1n(bx[3] - bx[1])}" style="--fw:${Math.round((bx[2] - bx[0]) * 1.12)}px" role="img" aria-label="${esc(o.aria || "Part of a circle, with its angle")}">${h}</svg>`; }
/* ---------- what fraction of the way round? ---------- */
function aeFrac(level){
  const a = pick(level === "sweet" ? [90, 180, 120, 60, 270, 45, 240] : [40, 72, 80, 100, 150, 36, 300, 20]), q = rat(a, 360), s0 = pick([0, 0, 90, 180]);
  return NUMQ({ cat:"ae-frac", key:"fr" + a, q:`What fraction of the way round the circle is this arc?${level === "sweet" ? "" : " Use its simplest form."}`, pic:arcP2(a, { o:s0 }), calc:false, why:() => `All the way round is 360°, so it is ${FRh(a, 360)}${a !== q.n || q.d !== 360 ? ` = <b>${FRh(q.n, q.d)}</b>` : ""} of the way round.` }, [Fq(q, { al:"The fraction of the way round", noW:true, simp:level !== "sweet", slips:[[rat(a, 180), "180° is only half of the way round. All the way is 360°."], [rat(a, 100), "All the way round is 360°, not 100."], [rat(360 - a, 360), "That is the rest of the circle."]] })]);
}
/* ---------- an arc, from how far it is all the way round ---------- */
const RNDC = [["a cup", "cu", [24, 28, 30, 36], "cm"], ["a tree", "tr", [60, 72, 90, 120], "cm"], ["a pond", "po", [24, 36, 48, 60], "m"], ["a clock", "cl", [60, 72, 90, 120], "cm"]];
function aeArcC(level){
  const q = tryQ(() => { const [n, k, L, u] = pick(RNDC), C = pick(L), a = pick([180, 120, 90, 90, 60, 60, 45, 270, 240]); return Number.isInteger(C * a / 360) && C * a / 360 > 2 ? { n, k, C, u, a, v:C * a / 360 } : null; }, z => z); if(!q) return null; const { n, k, C, u, a, v } = q, f = rat(a, 360), unit = f.n === 1;
  return NUMQ(unit ? wfQ({ tab:2, l:"sweet", kind:"wf", n, k:"cu", C, u, a, m:f.d === 2 ? .5 : 2 }, { cat:"ae-arc", key:"ac" + C + a, q:`It is ${U(C, u)} all the way round ${n}. How long is the marked part?`, start:"fr", stop:"fr", land:"ln", only:["fr", "ln"], pic:arcP2(a, { arc:"?", ax:1 }), same:false, calc:false, why:() => `${DEG(a)} is ${FRW[f.d]} of the way round, and ${sumH(`${C} ÷ ${f.d}`)} = <b>${U(v, u)}</b>.` }) : { cat:"ae-arc", key:"ac" + C + a, q:`It is ${U(C, u)} all the way round ${n}. How long is the marked part?`, pic:arcP2(a, { arc:"?", ax:1 }), calc:false, why:() => `${DEG(a)} is ${FRh(f.n, f.d)} of the way round. ${sumH(`${C} ÷ ${f.d} × ${f.n}`)} = <b>${U(v, u)}</b>.` },
    [lenF(v, [[C - v, "That is the rest of the way round."], [f.n > 1 ? C / f.d : C / 2, f.n > 1 ? `That is ${FRh(1, f.d)} of the way round. The arc is ${wordN(f.n)} of those.` : "What fraction of 360° is the angle?"], [f.n > 1 ? null : C / (f.d === 4 ? 3 : 4), "What fraction of 360° is the angle?"], [a, "That is how many degrees the arc takes, not how long it is."]], { unit:u, al:"The length of the arc" })]);
}
/* ---------- an arc, with π left in ---------- */
const ARX = { mild:[[15, 60], [12, 90], [9, 120], [8, 90], [6, 60], [10, 180], [12, 45], [9, 40], [6, 120], [18, 60]], medium:[[9, 80], [12, 75], [10, 72], [9, 100], [6, 150], [18, 50], [15, 48], [12, 210], [5, 144]], spicy:[[7.5, 48], [4.5, 160], [9, 230], [12, 285], [10, 252], [7, 270], [2.5, 72], [6, 330]] };
function aeArc(level, ab){
  if(level === "medium" && !ab && half()){ const [h, m] = pick([[9, 20], [12, 25], [6, 35], [15, 10], [18, 5], [12, 40], [9, 50], [10, 15]]), k = h * m / 30, a = 6 * m; return exQ(wfQ({ tab:2, l:"med", kind:"wc", h, m }, { cat:"ae-arc", key:"ck" + h + m, q:`The minute hand of a clock is ${U(h)} long. How far does its tip go in ${m} minutes, exactly?`, start:"fr", stop:"fr", land:"va", only:["fr", "an", "va", "ap"], pic:arcP2(a, { o:90 - a, rad:`${h} cm`, a:0, aria:"A clock hand, and how far its tip goes" }), why:() => `In ${m} minutes it goes ${FRh(rat(m, 60).n, rat(m, 60).d)} of the way round. All the way is ${sumH(`2 × π × ${h}`)} = ${xH({ k:2 * h })}, so the tip goes <b>${xH({ k })}</b>.` }), { k }, "cm", [[2 * h, "That is all the way round: a whole hour."], [r6(k / 2), "All the way round is 2 × π × the length of the hand."], [r6(h * m / 60 * h), "Squaring gives an area."]]); }
  const [r, a] = pick(ARX[level]), k = r6(2 * r * a / 360), f = rat(a, 360), u = pick(["cm", "cm", "m"]); if(k === 0) return null;
  return exQ(level === "mild" ? wfQ({ tab:2, l:"mild", kind:"wb", c:"pz", r, a, u }, { cat:"ae-arc", key:"ax" + r + a, q:`How long is this arc, exactly? Leave π in.`, start:"fr", stop:"al", land:"va", only:["fr", "al", "va"], pic:arcP2(a, { rad:`${nP(r)} ${u}`, arc:"?", ax:1 }), same:false, why:() => `${DEG(a)} is ${FRh(f.n, f.d)} of the way round. All the way round is ${sumH(`2 × π × ${r}`)} = ${xH({ k:2 * r }, u)}, so the arc is <b>${xH({ k }, u)}</b>.` })
      : wfQ({ tab:3, l:"mild", kind:"af", r, a, u }, { cat:"ae-arc", key:"ay" + r + a, q:ab ? `How long is this arc, exactly, and about how long is that? (1 decimal place)` : `How long is this arc, exactly? Leave π in.`, start:"d1", stop:"d1", land:ab ? "ap" : "va", only:["d1", "fr", "al", "va", "ap"], pic:arcP2(a, { rad:`${nP(r)} ${u}`, arc:"?", ax:1 }), same:false, why:() => `It is ${FRh(a, 360)} of the way round, and all the way round is ${xH({ k:2 * r }, u)}: exactly <b>${xH({ k }, u)}</b>${ab ? `, which is about <b>${U1(k * PI, u)}</b>` : ""}.` }), { k }, u, [[r6(2 * r), "That is all the way round the circle."], [r6(k / 2), "All the way round is 2 × π × the radius, not π × the radius."], [r6(r * r * a / 360), "Squaring gives an area."], [r6(2 * r - k), "That is the rest of the circle."]], null, ab ? { ab:1, sl:[[rd(k * PI / 2, 1), "All the way round is 2 × π × the radius."], [rd(r * r * a / 360 * PI, 1), "Squaring gives an area."]] } : {});
}
const aeArcA = level => aeArc(level, true);
/* ---------- from an arc back to its angle ---------- */
function aeAng(level){
  if(level === "sweet"){ const q = tryQ(() => { const C = pick([12, 20, 24, 30, 36, 40, 60, 72]), a = pick([90, 180, 60, 120, 72, 45, 36]); return Number.isInteger(C * a / 360) && C * a / 360 > 1 ? { C, a, s:C * a / 360 } : null; }, z => z), { C, a, s } = q, n = 360 / a; return NUMQ(wfQ({ tab:4, l:"sweet", kind:"ba", C, a, b:a === 90 ? 180 : 90 }, { cat:"ae-ang", key:"ba" + C + a, q:`A circle is ${U(C)} all the way round. An arc of it is ${U(s)} long. What angle does the arc take at the centre?`, start:"fr", stop:"fr", land:"an", only:["fr", "an"], pic:arcP2(a, { at:"?", aa:1, arc:`${s} cm` }), calc:false, why:() => `${s} is ${FRW[n] || FRh(1, n)} of ${C}, so the angle is ${FRW[n] || FRh(1, n)} of 360°: <b>${DEG(a)}</b>.` }), [Fn(a, { unit:"°", al:"The angle in degrees" }, [[360 - a, "That is the angle for the rest of the circle."], [s, "That is how long the arc is."], [n, `Yes, ${wordN(n)} of them make a circle. So how many degrees is each one?`]])]); }
  if(level === "mild"){ const [r, a] = pick([[3, 60], [4, 90], [2, 90], [3, 120], [6, 60], [4, 45], [4.5, 80], [6, 30], [4.5, 40]]), k = r6(r * a / 180), n = 360 / a; return NUMQ(wfQ({ tab:4, l:"mild", kind:"bg", c:"sw", r, a, u:"m" }, { cat:"ae-ang", key:"bg" + r + a, q:`A swing is ${U(r, "m")} long. Its seat goes along an arc that is exactly ${xH({ k }, "m")}. What angle does it swing through?`, start:"al", stop:"fr", land:"an", only:["al", "fr", "an"], pic:arcP2(a, { o:270 - a / 2, at:"?", aa:1, arc:xT({ k }, "m"), rad:`${r} m`, aria:"A swing and the arc it makes" }), same:false, calc:false, why:() => `The whole circle would be ${xH({ k:2 * r }, "m")}. ${xH({ k }, "m")} is ${FRh(rat(a, 360).n, rat(a, 360).d)} of that, and the same fraction of 360° is <b>${DEG(a)}</b>.` }), [Fn(a, { unit:"°", al:"The angle in degrees" }, [[a / 2, `The whole circle is 2 × π × ${r}.`], [2 * a, "Compare it with the whole circle, not half of it."], [n, "That is how many of them go all the way round."]])]); }
  if(level === "medium"){ const [s, a, u] = pick([[20, 60, "m"], [12, 90, "cm"], [15, 72, "cm"], [30, 120, "m"], [25, 45, "m"], [18, 40, "cm"]]), n = 360 / a, C = s * n, r = C / (2 * PI); return NUMQ(wfQ({ tab:4, l:"med", kind:"br", c:"bn", s, a, u }, { cat:"ae-ang", key:"br" + s + a, q:`A bend in a path is ${U(s, u)} long, and it takes ${DEG(a)} at the centre. How long is the whole circle, and about how long is its radius? (1 decimal place)`, start:"card", stop:"card", land:"rd", only:["tm", "al", "rd", "ck"], pic:arcP2(a, { arc:`${s} ${u}`, rad:"?" }), calc:true, why:() => `${DEG(a)} goes into 360° ${wordN(n)} times, so the whole circle is ${sumH(`${n} × ${s}`)} = <b>${U(C, u)}</b>. Then ${sumH(`${C} ÷ (2 × π)`)} ≈ <b>${U1(r, u)}</b>.` }), [Fn(C, { al:"The whole circle", w:"sm" }, [[s / n, "The arc is only a part of the circle. The circle is longer."]]), Fn(rd(r, 1), { al:"The radius, to 1 decimal place", w:"sm", dp:1, nudges:[[rd(C / 6.28, 1), F314], [rd(C * 7 / 44, 1), F227]].filter(z => Math.abs(z[0] - rd(r, 1)) > 1e-9).map(([x, msg]) => ({ x, msg })) }, [[rd(C / PI, 1), "That is right across. The radius is half of it."]])], `${LBw("Circle:")} @0@ ${UNw(u)}|${LBw("Radius:")} @1@ ${UNw(u)}`); }
  const q = tryQ(() => { const r = rnd(6, 30), s = rnd(5, 60), a = s / r * 180 / PI; return s !== r && a > 30 && a < 300 && Math.abs(a - Math.round(a)) > .06 && Math.abs(a - Math.round(a)) < .44 && Math.abs(a / 90 - Math.round(a / 90)) > .06 && Math.round(s / rd(2 * PI * r, 1) * 360) === Math.round(a) ? { r, s, a } : null; }, z => z), { r, s, a } = q; return NUMQ(wfQ({ tab:4, l:"med", kind:"bq", r, s }, { cat:"ae-ang", key:"bq" + r + s, q:`An arc is ${U(s)} long, on a circle with a radius of ${U(r)}. What angle does it take at the centre, to the nearest degree?`, start:"al", stop:"al", land:"an", only:["al", "fr", "an", "ck"], pic:arcP2(Math.min(300, a), { at:"?", aa:1, arc:`${s} cm`, rad:`${r} cm` }), calc:true, why:() => `The whole circle is ${sumH(`2 × π × ${r}`)} ≈ ${U1(2 * PI * r)}. The arc is ${sumH(`${s} ÷ ${d1(2 * PI * r)}`)} of that, and ${sumH(`${s} ÷ ${d1(2 * PI * r)} × 360`)} ≈ <b>${DEG(Math.round(a))}</b>.` }), [Fn(Math.round(a), { unit:"°", dp:0, al:"The angle, to the nearest degree" }, [[Math.round(2 * a), "That compares it with half of the circle. All the way round is 2 × π × the radius."], [Math.round(a / 2), "All the way round is 2 × π × the radius, once."], [Math.round(360 - a), "That is the angle for the rest of the circle."]])]);
}
/* ---------- the same angle, further out ---------- */
function gateP(R, a, nm, o){ o = o || {}; const M = Math.max(...R), s = 210 / M, x0 = 24, y0 = 220, P = (r, t) => [x0 + r * s * Math.cos(t * PI / 180), y0 - r * s * Math.sin(t * PI / 180)]; let h = `<path d="M${x0} ${y0}H${x0 + 222}" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path d="M${x0} ${y0}L${P(M * 1.05, a).map(f1n).join(" ")}" stroke="#d6a06b" stroke-width="4" stroke-linecap="round"/>`; R.forEach((r, i) => { const p = P(r, 0), q = P(r, a), c = [COLF.a, LQ.C.arc, "#0f766e"][i]; h += `<path d="M${p.map(f1n).join(" ")}A${f1n(r * s)} ${f1n(r * s)} 0 0 0 ${q.map(f1n).join(" ")}" fill="none" stroke="${c}" stroke-width="3.4"/><circle cx="${f1n(p[0])}" cy="${f1n(p[1])}" r="6" fill="${c}"/>` + txG(p[0], p[1] + 23, nm[i], 16, c, "middle", "ui"); }); h += `<circle cx="${x0}" cy="${y0}" r="6.500" fill="${COLF.ink}"/>`; return svgQ(262, 252, h, "lnP", `A gate from above, with ${nm.length === 3 ? "three" : "two"} people holding it`, ' style="--fw:270px"'); }
function aeGate(level){
  const nm = shuffle(PEOPLE).slice(0, 3);
  if(level === "sweet"){ const [r, s, a] = pick([[[2, 4, 6], 3, 90], [[2, 4, 6], 2, 60], [[1, 2, 3], 2, 120], [[1, 2, 4], 2, 120], [[2, 4, 8], 3, 90], [[2, 4, 8], 2, 60], [[1, 2, 3], 1, 60], [[2, 4, 6], 4, 120]]), w = pick([1, 2]), k = r[w] / r[0]; return NUMQ(wfQ({ tab:1, l:"sweet", kind:"gt", r, a, nm }, { cat:"ae-gate", key:"gt" + r + w, q:`Three people push a gate: ${nm[0]} is ${U(r[0], "m")} from its post, ${nm[1]} is ${U(r[1], "m")} from it, and ${nm[2]} is ${U(r[2], "m")}. ${nm[0]} walks about ${U(s, "m")}. About how far does ${nm[w]} walk?`, start:"sw", stop:"sw", land:w === 1 ? "tw" : "th", only:["sw", "an", "tw", "th"], pic:gateP(r, a, nm), why:() => `They all turn through the same angle. ${nm[w]} is ${wordN(k)} times as far from the post, so ${nm[w]}’s arc is ${wordN(k)} times as long: <b>${U(k * s, "m")}</b>.` }), [Fn(k * s, { unit:"m", al:`How far ${nm[w]} walks` }, [[s, "They turn through the same angle, but they aren’t the same distance from the post."], [s + r[w] - r[0], `${nm[w]} isn’t just a few metres further out. How many times as far from the post?`]])]); }
  if(level === "mild"){ const [r, a] = pick([[4, 90], [3, 120], [6, 60], [4, 135], [5, 180], [6, 90]]), k = r6(r * a / 180); return exQ(wfQ({ tab:1, l:"mild", kind:"gw", c:"gt", r, a, u:"m" }, { cat:"ae-gate", key:"gw" + r + a, q:`A gate is ${U(r, "m")} wide. It opens through ${DEG(a)}. How far does its end go, exactly?`, start:"fr", stop:"al", land:"va", only:["fr", "al", "va"], pic:arcP2(a, { o:0, rad:`${r} m`, arc:"?", ax:1, aria:"A gate that opens, from above" }), same:false, why:() => `${DEG(a)} is ${FRh(rat(a, 360).n, rat(a, 360).d)} of a whole turn. A whole turn would be ${xH({ k:2 * r }, "m")}, so it goes <b>${xH({ k }, "m")}</b>.` }), { k }, "m", [[2 * r, "That is a whole turn."], [r6(k / 2), "A whole turn is 2 × π × the width of the gate."], [r6(r * r * a / 360), "Squaring gives an area."]]); }
  const [r, k, s] = pick([[2, 2.5, 3], [2, 1.5, 4], [1.5, 2, 2.5], [3, 1.5, 5], [2, 3, 2.5], [4, 1.5, 6], [1, 2.5, 1.2]]), R2 = r6(r * k); return NUMQ(wfQ({ tab:1, l:"med", kind:"gc", r, k, s, nm:nm.slice(0, 2) }, { cat:"ae-gate", key:"gc" + r + k, q:`${nm[0]} pushes a gate ${U(r, "m")} from its post, and ${nm[1]} pushes it ${U(R2, "m")} from its post. ${nm[0]} walks ${U(s, "m")}. How far does ${nm[1]} walk?`, start:"k", stop:"k", land:"b", only:["k", "b", "no"], pic:gateP([r, R2], s / r * 180 / PI, nm.slice(0, 2)), calc:false, why:() => `${sumH(`${nP(R2)} ÷ ${nP(r)}`)} = ${nP(k)}, so ${nm[1]} is ${nP(k)} times as far out, and goes ${nP(k)} times as far: <b>${U(r6(k * s), "m")}</b>. You don’t need the angle.` }), [Fn(r6(k * s), { unit:"m", al:`How far ${nm[1]} walks` }, [[r6(s + R2 - r), `Further out means so many <b>times</b> as far, not so many metres more.`], [s, "The angle is the same, but the arcs aren’t."]])]);
}
/* ---------- which lines would you walk along? ---------- */
const JS = { win:() => ({ k:"win", w:8, h:5 }), con:() => ({ k:"con", r:4, s:9 }), qsq:() => ({ k:"qsq", r:6 }), bit:() => ({ k:"bit", w:9, h:8 }), trk:() => ({ k:"trk", w:9, d:6 }), sem2:() => ({ k:"dsg", a:"rec", w:10, h:6, b:"sem", i:1 }), qua:() => ({ k:"dsg", a:"rec", w:9, h:6, b:"qua", i:1 }), tri:() => ({ k:"dsg", a:"rec", w:9, h:7, b:"tri", i:2 }), cut:() => ({ k:"dsg", a:"rec", w:11, h:8, b:"sem", i:2, cut:1 }) };
function aeTap(level){
  const kd = pick({ sweet:["win", "sem2", "tri"], mild:["win", "con", "trk", "qsq"], medium:["qsq", "qua", "con", "trk"], spicy:["bit", "cut", "qua"] }[level]), Z = LK.JN(JS[kd]()), T = Z.E.map(e => [e, e.t === "a" ? "a curved line" : "a straight line"]).concat(Z.J.map(e => [e, "a line across the shape"])), n = Z.E.length, G = edgePk(Z, T, { W:300, H:235 }), cutS = kd === "bit" || kd === "cut";
  return PKQ({ cat:"ae-tap", key:"et" + kd, q:cutS ? "A half circle has been <b>cut out</b> of this rectangle. An ant walks once round the edge. Tap every line that it walks along." : "Two shapes have been <b>joined</b>. An ant walks once round the edge of the new shape. Tap every line that it walks along.".replace("Two shapes have", kd === "trk" ? "Three shapes have" : "Two shapes have"), why:() => cutS ? "The straight line across the gap has gone, and the curve is there in its place." : `The line where they meet is inside the new shape. Nobody walks along it.` },
    { G, sol:upTo(n), what:["line", "lines"], how:"Tap each line. Tap again to take it back.", big:1.25, none:"Tap a line first.", chk:on => { const x = on.filter(i => i >= n).length, m = upTo(n).filter(i => !on.includes(i)); if(!x && !m.length) return true; return x ? cutS ? "Part of it goes across the gap, where there is nothing left to walk on." : "One of those is where the shapes meet. It is inside now." : `There ${m.length === 1 ? "is one more line" : `are ${wordN(m.length)} more lines`} on the way round.`; } });
}
/* ---------- what is it made of? ---------- */
function aeWhat(level){
  const Q_ = [["sector", [["sec", 20, 90]], "Two straight lines and a curve", "Two radii and an arc."], ["segment", [["seg", 30, 150]], "One straight line and a curve", "A chord and an arc."], ["semicircle", [["sem", 0, 180]], "One straight line and a curve", "The diameter and half of the circle."], ["quadrant", [["qua", 0, 90]], "Two straight lines and a curve", "Two radii at right angles, and a quarter of the circle."]], z = pick(level === "sweet" ? Q_ : Q_), O_ = ["Two straight lines and a curve", "One straight line and a curve", "Only a curve", "Three straight lines"];
  return CH({ cat:"ae-what", key:"mk" + z[0], q:`What is the edge of this ${z[0]} made of?`, pic:LQ.disc(z[1], { r:90, aria:`A ${z[0]}` }), why:() => z[3] }, [[z[2]]].concat(O_.filter(t => t !== z[2]).map(t => [t, t === "Only a curve" ? "To go all the way round this piece, you have to come back along something straight." : t === "Three straight lines" ? "One part of the edge is a piece of the circle." : "Put your finger on the edge, and go all the way round. How many straight lines did you follow?"])), 4);
}
/* ---------- the edge of a sector ---------- */
const SEW = [[14, 90, 22], [12, 90, 19], [10, 90, 16], [9, 120, 19], [21, 60, 22], [15, 60, 16], [20, 45, 16], [8, 135, 19], [6, 120, 13]], SEX = [[9, 40], [9, 80], [12, 60], [6, 120], [10, 72], [12, 75], [15, 48], [8, 135], [18, 50], [6, 150], [12, 30]];
function aeEdge(level){
  if(level === "sweet"){ const [r, a, s] = pick(SEW), P = 2 * r + s; return NUMQ(weQ({ tab:1, l:"sweet", kind:"sl", r, a, s }, { cat:"ae-edge", key:"sl" + r, q:`This is a slice of pizza. Its crust is about ${U(s)} long. About how far is it all the way round the slice?`, start:"ed", stop:"ed", land:"su", only:["ed", "wk", "su"], pic:LQ.fig(LK.JN({ k:"sec", r, a, o:90 - a / 2 }), { lab:[`${r} cm`, `${s} cm`, null], aria:"A slice of pizza" }), why:() => `The crust, and both of the straight cuts: ${sumH(`${s} + ${r} + ${r}`)} = <b>${U(P)}</b>.` }), [lenF(P, [[s + r, "There are two straight cuts, one on each side."], [2 * r, "The crust is on the edge as well."], [r * s, "To find how far it is round, the lengths are added."]], { al:"All the way round the slice" })]); }
  if(level === "mild"){ const sem = half(), [n, d] = sem ? pick([["half a round table", 120], ["a protractor", 10], ["half a pizza", 30], ["a half-moon mat", 80]]) : pick([["a quarter of a pie", 24], ["a fan", 40], ["a corner shelf", 60], ["a quarter of a cake", 20]]), r = d / 2, k = sem ? r : r / 2, v = { k, n:d }; return exQ(weQ({ tab:1, l:"mild", kind:"hq", sh:sem ? "sem" : "qua", n:"a shape", d:sem ? d : r, u:"cm" }, { cat:"ae-edge", key:"hq" + sem + d, q:`This is ${n}. How long is its <b>whole</b> edge, exactly?`, start:"pc", stop:"ar", land:"su", only:["pc", "ar", "su", "ap"], pic:LQ.fig(LK.JN(sem ? { k:"sem", d } : { k:"qua", r }), { lab:sem ? [`${d} cm`] : [`${r} cm`], aria:cap(n) }), same:false, why:() => `The curved part is ${sem ? "half" : "a quarter"} of ${xH({ k:d })}, which is ${xH({ k })}. ${sem ? `The straight part is the diameter, ${U(d)}` : `The straight part is two radii, ${U(d)}`}: <b>${xH(v)}</b> altogether.` }), v, "cm", [[d, `That is the whole circle. This is only ${sem ? "half" : "a quarter"} of it.`], [2 * k, sem ? "That is the whole circle." : "That is half of the circle."], [r * r / 2, "Squaring gives an area."]], [[r, sem ? "The straight part goes right across: a diameter." : "There are two straight sides."]]); }
  const [r, a] = pick(SEX), k = r6(r * a / 180), v = { k, n:2 * r }; if(level === "medium") return exQ(weQ({ tab:1, l:"med", kind:"se", r, a }, { cat:"ae-edge", key:"se" + r + a, q:`What is the perimeter of this sector, exactly, and about how long is that? (1 decimal place)`, start:"card", stop:"ar", land:"ap", only:["ar", "su", "ap", "li"], pic:arcP2(a, { sec:1, rad:`${r} cm`, aria:`A sector of ${a} degrees` }), calc:true, why:() => `The arc is ${FRh(a, 360)} of ${xH({ k:2 * r })}, which is ${xH({ k })}, and there are two radii: exactly <b>${xH(v)}</b>, or about <b>${U1(xN(v))}</b>.` }), v, "cm", [[2 * r, "That is the whole circle."], [r6(k / 2), "The whole circle is 2 × π × the radius."]], [[r, "There are two radii on the edge."]], { ab:1, sl:[[rd(k * PI, 1), "That is only the arc. The two radii are on the edge too."], [rd(k * PI + r, 1), "There are two radii on the edge."], [rd((k + 2 * r) * PI, 1), "Only the curved part is multiplied by π."]] });
  /* cut into slices: all the edges together */
  const R = pick([6, 9, 12, 15]), A = pick([90, 180, 60]), n = pick([2, 3, 4]), K = r6(R * A / 180), V = { k:K, n:2 * R * n }; return exQ(weQ({ tab:1, l:"spicy", kind:"cu", r:R, a:A, n }, { cat:"ae-edge", key:"cu" + R + n, q:`This ${DEG(A)} sector is cut into ${wordN(n)} equal slices. What do the perimeters of the ${wordN(n)} slices come to altogether, exactly?`, start:"bg", stop:"bg", land:"su", only:["bg", "ct", "su", "ho"], pic:LQ.fig(LK.JN({ k:"sec", r:R, a:A, o:90 - A / 2 }), { lab:[`${R} cm`], more:upTo(n - 1).map(i => { const t = 90 - A / 2 + A * (i + 1) / n; return { p:[0, 0], q:[R * Math.cos(t * PI / 180), R * Math.sin(t * PI / 180)], dash:1 }; }), aria:`A sector of ${A} degrees, cut into ${n} slices` }), why:() => `The arcs of the slices still make the arc of the big one, ${xH({ k:K })}. Each slice has two radii, so there are ${2 * n} of them: ${U(2 * R * n)}. Altogether it is <b>${xH(V)}</b>.` }), V, "cm", [[r6(K * n), "The slices share the arc of the big sector. It isn’t there once for each slice."]], [[2 * R, "Every cut makes two new edges."], [R * (n + 1), "Each cut is on the edge of two slices, one on each side."]]);
}
/* ---------- joined shapes ---------- */
function aeJoin(level){
  if(level === "sweet"){ const [w, h, s] = pick([[14, 10, 22], [10, 8, 16], [20, 12, 31], [12, 9, 19], [16, 6, 25], [7, 10, 11]]), P = w + 2 * h + s; return NUMQ(weQ({ tab:2, l:"sweet", kind:"jr", w, h, s, n:"birdhouse" }, { cat:"ae-join", key:"jr" + w, q:`A half circle is joined to a rectangle to make a birdhouse. The curved part is about ${U(s)} long. About how far is it round the whole shape?`, start:"card", stop:"jn", land:"su", only:["jn", "su", "ms"], pic:LQ.fig(LK.JN({ k:"win", w, h }), { lab:[`${w} cm`, `${h} cm`, `${s} cm`, null], aria:"A rectangle with a half circle on top" }), why:() => `Walk round it: ${sumH(`${w} + ${h} + ${s} + ${h}`)} = <b>${U(P)}</b>. The line where they meet is inside.` }), [lenF(P, [[P + w, "The line where they meet isn’t on the edge. Nobody walks along it."], [P + 2 * w, "The line where they meet isn’t on the edge any more, for either of them."], [w + h + s, "One side has no number on it, but it is on the edge."]], { al:"All the way round" })]); }
  if(level === "mild"){ const [n, w, h, u] = pick([["a window", 80, 100, "cm"], ["a garden arch", 4, 2, "m"], ["a gravestone", 60, 70, "cm"], ["a tunnel", 6, 4, "m"], ["a mirror", 40, 50, "cm"]]), v = { k:w / 2, n:w + 2 * h }; return exQ(weQ({ tab:2, l:"mild", kind:"jw", n, w, h, u }, { cat:"ae-join", key:"jw" + w, q:`This is the shape of ${n}: a rectangle with half a circle on top. How far is it all the way round, exactly?`, start:"pc", stop:"ar", land:"su", only:["pc", "ar", "su", "ap"], pic:LQ.fig(LK.JN({ k:"win", w, h }), { lab:[`${w} ${u}`, `${h} ${u}`, null, null], aria:"A rectangle with a half circle on top" }), same:false, why:() => `The curve is half of ${xH({ k:w }, u)}, which is ${xH({ k:w / 2 }, u)}. Then there are three straight sides, ${sumH(`${w} + ${h} + ${h}`)} = ${U(w + 2 * h, u)}: <b>${xH(v, u)}</b>.` }), v, u, [[w, "That is a whole circle. There is only half of one."], [w / 4, `The circle is ${w} across, so half of its edge is ${w / 2}π.`]], [[2 * w + 2 * h, "The line where they meet isn’t on the edge."], [w + h, "One side has no number on it, but it is on the edge."]]); }
  if(level === "medium"){ const con = half(), [r, s] = con ? pick([[3, 10], [4, 12], [5, 13], [6, 15], [2, 7]]) : [pick([4, 6, 8, 10, 12]), 0], v = con ? { k:r, n:2 * s } : { k:r / 2, n:4 * r }; return exQ(weQ({ tab:2, l:"med", kind:"jm", c:con ? "con" : "qsq", r, s:s || undefined }, { cat:"ae-join", key:"jm" + con + r, q:`${con ? "A triangle and half a circle are joined, like an ice cream" : "A square and a quarter of a circle are joined"}. How long is the edge, exactly, and about how long is that? (1 decimal place)`, start:"card", stop:"pc", land:"ap", only:["pc", "wa", "wb", "ap"], pic:LQ.fig(LK.JN(con ? { k:"con", r, s } : { k:"qsq", r }), { lab:con ? [`${s} cm`, null, `${s} cm`] : [`${r} cm`], jl:con ? `${2 * r} cm` : null, jn:[0, -1], aria:con ? "A triangle with a half circle on top" : "A square with a quarter circle beside it", tk:con ? null : [1, 0, 0, 1, 1] }), calc:true, why:() => con ? `The two sides of the triangle are ${U(2 * s)}, and half of the circle is ${xH({ k:r })}. The ${U(2 * r)} line is inside. Exactly <b>${xH(v)}</b>, about <b>${U1(xN(v))}</b>.` : `Three sides of the square and one radius are on the edge, ${U(4 * r)}, and the curve is a quarter of ${xH({ k:2 * r })}. Exactly <b>${xH(v)}</b>, about <b>${U1(xN(v))}</b>.` }), v, "cm", [[2 * v.k, con ? "That is the whole circle. Only half of it is on the edge." : "That is half of a circle."]], con ? [[2 * s + 2 * r, "The line across is inside. Nobody walks along it."]] : [[3 * r, "The bottom of the quarter circle is on the edge as well."], [5 * r, "The line where they meet isn’t on the edge."]], { ab:1, sl:[] }); }
  const [w, h] = pick([[12, 10], [10, 8], [14, 10], [8, 10], [20, 16]]), v = { k:w / 2, n:w + 2 * h }; return exQ(weQ({ tab:2, l:"spicy", kind:"bt", w, h }, { cat:"ae-join", key:"bt" + w, q:`Half a circle has been cut out of the top of this rectangle. What is the perimeter of what is left, exactly, and about how long is that? (1 decimal place)`, start:"bi", stop:"bi", land:"bi", only:["bi", "wh", "re"], after:true, pic:LQ.fig(LK.JN({ k:"bit", w, h }), { lab:[`${w} cm`, `${h} cm`], J:1, aria:"A rectangle with a half circle cut out of the top" }), calc:true, why:() => `The top has gone, and half of a circle that is ${U(w)} across is there in its place: ${xH({ k:w / 2 })}. With the other three sides it is exactly <b>${xH(v)}</b>, about <b>${U1(xN(v))}</b>.` }), v, "cm", [[w, "That is a whole circle. There is only half of one."]], [[2 * w + 2 * h, "The top of the rectangle isn’t there any more."]], { ab:1, sl:[[rd(2 * w + 2 * h - xN({ k:w / 2 }), 1), "The curve isn’t taken off. It is a new part of the edge."]] });
}
/* ---------- stuck on, or cut out ---------- */
function aeCut(level){
  const [w, h] = pick([[12, 10], [10, 8], [14, 10], [8, 10]]), G1 = LQ.figG(LK.JN({ k:"win", w, h }), { W:150, H:170 }), G2 = LQ.figG(LK.JN({ k:"bit", w, h }), { W:150, H:120, J:0 }), Wd = G1.W + G2.W + 40, Ht = Math.max(G1.H, G2.H) + 26, pic = svgQ(Wd, Ht, `<g transform="translate(0 ${f1n(Ht - 26 - G1.H)})">${G1.s}</g><g transform="translate(${f1n(G1.W + 40)} ${f1n(Ht - 26 - G2.H)})">${G2.s}</g>` + txG(G1.W / 2, Ht - 5, "A", 18, COLF.ink) + txG(G1.W + 40 + G2.W / 2, Ht - 5, "B", 18, COLF.ink), "lnP", "A: a half circle stuck on a rectangle. B: the same half circle cut out of the same rectangle", ` style="--fw:${Math.round(Wd * 1.05)}px"`);
  if(level === "spicy" && half()){ const p = pick([[8, 4], [10, 6], [6, 4, 2], [5, 5, 5], [12, 6]]), D = p.reduce((a, b) => a + b, 0); return CH(p.length < 3 ? weQ({ tab:2, l:"spicy", kind:"tw", p }, { cat:"ae-cut", key:"tw" + D, q:`From one end to the other: one ant goes over the big half circle, and one goes over the ${wordN(p.length)} small ones. Which way is shorter?`, start:"card", stop:"card", land:"wh", only:["bg", "sm", "wh"], pic:twoP(p), same:false, why:() => `The big one is half of ${sumH(`${D}π`)}. The small ones are half of ${sumH(p.map(d => `${d}π`).join(" + "))}, which is the same.` }) : { cat:"ae-cut", key:"tw" + D, q:`From one end to the other: one ant goes over the big half circle, and one goes over the ${wordN(p.length)} small ones. Which way is shorter?`, pic:twoP(p), why:() => `The big one is half of ${sumH(`${D}π`)}. The small ones are half of ${sumH(p.map(d => `${d}π`).join(" + "))}, which is the same.` }, [["Neither: they are exactly the same"], ["Over the small ones", "They are lower, but there are more of them. Work out both, with π left in."], ["Over the big one", "Work out both, with π left in."], ["It depends on how big the small ones are", "As long as they fit along the same line, π is multiplied by the same number."]], 4); }
  return CH({ cat:"ae-cut", key:"bt", q:`The same half circle is stuck on a rectangle (A), and cut out of the same rectangle (B). Which shape has the longer perimeter?`, pic, why:() => "Three straight sides, and the same curve in place of the top: the edges are exactly the same length. Only the areas are different." }, [["Neither: they are the same length"], ["A, because it is bigger", "It has more inside. But go round both edges: which parts are different?"], ["B, because the curve goes in", "Going in or out, the curve is just as long."], ["A, because a piece of B is missing", "A piece of its area is missing. What is there in its place on the edge?"]], 4);
}
const twoP = p => { const D = p.reduce((a, b) => a + b, 0), s = 330 / D, y = 176; let x = 10, h = `<path d="M10 ${y}A165 165 0 0 1 340 ${y}" fill="none" stroke="${COLF.a}" stroke-width="3.6"/><path d="M4 ${y}H346" stroke="${COLF.soft}" stroke-width="2" stroke-dasharray="3 5"/>`; p.forEach(d => { const w = d * s; h += `<path d="M${f1n(x)} ${y}A${f1n(w / 2)} ${f1n(w / 2)} 0 0 1 ${f1n(x + w)} ${y}" fill="none" stroke="${LQ.C.arc}" stroke-width="3.6"/>` + txG(x + w / 2, y + 24, `${d} cm`, 17, COLF.ink); x += w; }); return svgQ(350, 206, h, "lnP", "One big half circle, and small half circles along the same line", ' style="--fw:360px"'); };
/* ---------- running tracks ---------- */
function aeTrack(level){
  if(level === "sweet"){ const [w, b, D] = pick([[85, 115, 2000], [80, 120, 2000], [60, 90, 1500], [100, 150, 1000], [90, 110, 1200], [70, 80, 900]]), L = 2 * (w + b); return NUMQ(weQ({ tab:3, l:"sweet", kind:"tk", w, b, D }, { cat:"ae-track", key:"tk" + w, q:`Each straight of this track is ${U(w, "m")}, and each bend is ${U(b, "m")} long. How far is one lap, and how many laps make ${U(D, "m")}?`, start:"pc", stop:"pc", land:"nl", only:["pc", "su", "cr", "nl"], pic:LQ.fig(LK.JN({ k:"trk", w:100, d:70 }), { lab:[`${w} m`, `${b} m`, null, null], J:0, W:290, aria:"A running track" }), why:() => `Two straights and two bends: ${sumH(`2 × ${w} + 2 × ${b}`)} = <b>${U(L, "m")}</b>. Then ${sumH(`${D} ÷ ${L}`)} = <b>${D / L} laps</b>.` }), [Fn(L, { al:"One lap, in metres", w:"sm" }, [[w + b, "There are two straights and two bends in a lap."], [2 * w + b, "There is a bend at each end."]]), Fn(D / L, { al:"The number of laps", w:"sm" }, [[D / (w + b), "A lap is two straights and two bends."]])], `${LBw("One lap:")} @0@ ${UNw("m")}|${LBw("Laps:")} @1@`); }
  if(level === "mild"){ const [w, d] = pick([[60, 40], [50, 30], [80, 50], [100, 64], [70, 44]]), v = { k:d, n:2 * w }; return exQ(weQ({ tab:3, l:"mild", kind:"tl", c:"trk", w, d, u:"m" }, { cat:"ae-track", key:"tl" + w, q:`This track has two straights and two half circles. How far is one lap, exactly?`, start:"cr", stop:"cr", land:"su", only:["cr", "ar", "su", "ap"], pic:LQ.fig(LK.JN({ k:"trk", w, d }), { lab:[`${w} m`], more:[{ p:[w / 2, -d / 2], q:[w / 2, d / 2], t:`${d} m`, dash:1, s:-1, off:4 }], J:0, W:300, aria:"A running track" }), why:() => `The two bends make one whole circle, ${U(d, "m")} across: ${xH({ k:d }, "m")}. With two straights it is <b>${xH(v, "m")}</b>.` }), v, "m", [[d / 2, "There are two half circles. Together they make a whole one."], [2 * d, "The bends are already as wide as the whole circle. Don’t double it."]], [[w, "There are two straights."], [2 * w + 2 * d, "Nobody runs across the ends. Those lines aren’t on the track."]]); }
  if(level === "medium"){ const g = pick([1, 1, 1.5, 2]), nm = two2(), w = pick([60, 70, 80]), d = pick([40, 44, 50]); return exQ(weQ({ tab:3, l:"med", kind:"ln", w, d, g, nm }, { cat:"ae-track", key:"ln" + g, q:`${nm[0]} runs one lap along the blue line. ${nm[1]} runs beside ${nm[0]}, ${U(g, "m")} further out all the way. How much further does ${nm[1]} run, exactly, and about how far is that? (1 decimal place)`, start:"card", stop:"wd", land:"df", only:["lp", "wd", "nl", "df"], pic:LQ.race(w, d, Math.max(3.5, g * 2.6), { t:{ w:`${w} m`, d:`${d} m`, g:`${nP(g)} m` } }), same:false, calc:true, why:() => `The straights are the same. The bends make a circle that is ${U(2 * g, "m")} further across, so ${nm[1]} runs exactly <b>${xH({ k:2 * g }, "m")}</b> further, about <b>${U1(2 * g * PI, "m")}</b>.` }), { k:2 * g }, "m", [[g, "The outside circle is wider on both sides."], [r6(4 * g), "The two bends make one circle, not two."], [d + 2 * g, "That is all of the bends. How much further is it than for the other runner?"]], null, { ab:1, sl:[[rd(g * PI, 1), "The outside circle is wider on both sides."]] }); }
  const w = pick([1.1, 1.2, 1.22, 1.25]), n = pick([2, 3, 4]), v = 2 * (n - 1) * w; return NUMQ({ cat:"ae-track", key:"sg" + n, q:`Every lane of a track is ${U(w, "m")} wide. For a race of one lap, how far in front of lane 1 does lane ${n} have to start, to 1 decimal place?`, pic:LQ.race(80, 50, 6, { key:[["lane 1", COLF.a], [`lane ${n}`, "#c2410c"]] }), calc:true, why:() => `Lane ${n} is ${n === 2 ? "one lane" : `${wordN(n - 1)} lanes`} further out, so its circle has a radius ${U(r6((n - 1) * w), "m")} longer. Once round that is ${sumH(`2 × π × ${nP(r6((n - 1) * w))}`)} ≈ <b>${U1(v * PI, "m")}</b> further.` }, [apF({ k:r6(v) }, [[rd(v * PI / 2, 1), "The two bends make a whole circle, with a longer radius."], n > 2 ? [rd(2 * w * PI, 1), `That is for one lane. Lane ${n} is ${wordN(n - 1)} lanes further out.`] : [r6((n - 1) * w), "That is how far apart the lanes are. How much further is it round?"], [rd(2 * n * w * PI, 1), `Lane ${n} is only ${wordN(n - 1)} ${n === 2 ? "lane" : "lanes"} further out than lane 1.`]], { unit:"m", al:"How far in front, in metres" })]);
}
/* ---------- twice the angle ---------- */
function aeTwice(level){
  const [r, a] = pick([[9, 40], [6, 60], [12, 45], [9, 60], [10, 72], [6, 90], [12, 75]]), k = r6(r * a / 180);
  return CH(weQ({ tab:1, l:"med", kind:"se", r, a }, { cat:"ae-twice", key:"tw" + r + a, q:`The perimeter of a ${DEG(a)} sector is ${xH({ k, n:2 * r })}. The angle is made twice as big, and the radius stays the same. What is the perimeter now?`, start:"card", stop:"ar", land:"db", only:["ar", "su", "db"], pic:arcP2(a, { sec:1, rad:`${r} cm`, aria:"A sector" }), row:false, two:true, calc:false, why:() => `The arc is twice as long, ${xH({ k:2 * k })}. The two radii are still there, and they are no longer: ${xH({ k:2 * k, n:2 * r })}.` }), [[xH({ k:2 * k, n:2 * r })], [xH({ k:2 * k, n:4 * r }), "Only the arc gets longer. The two radii are the same as before."], [xH({ k, n:4 * r }), "Which part of the edge grows when the angle does: the arc, or the radii?"], [xH({ k:4 * k, n:2 * r }), "Twice the angle is twice the arc, not 4 times."]], 4);
}
/* ---------- which sum? ---------- */
function aeSum(level){
  const [r, a] = pick([[12, 75], [9, 40], [10, 72], [9, 100], [15, 48], [7, 90]]), ed = level !== "mild", S_ = `${FRh(a, 360)} × 2 × π × ${r}`, N1 = t => `<span class="nw">${t}</span>`;
  return CH(ed ? { cat:"ae-sum", key:"se", q:"Which one gives the <b>perimeter</b> of this sector?", two:true, pic:arcP2(a, { sec:1, rad:`${r} cm` }), why:() => `The arc is ${N1(S_)}, and the two radii are on the edge as well.` } : wfQ({ tab:3, l:"med", kind:"fm", r, a }, { cat:"ae-sum", key:"su", q:"Which one gives the length of this arc?", two:true, start:"card", stop:"card", land:"va", only:["su", "va", "ap"], pic:arcP2(a, { rad:`${r} cm`, arc:"?", ax:1 }), why:() => `All the way round is ${sumH(`2 × π × ${r}`)}, and the arc is ${FRh(a, 360)} of that.` }),
    ed ? [[N1(`${S_} + 2 × ${r}`)], [N1(S_), "That is only the arc."], [N1(`${S_} + ${r}`), "There are two radii on the edge."], [N1(`${FRh(a, 360)} × π × ${r}<sup>2</sup>`), "That is the area of the sector."]] : [[N1(S_)], [N1(`${FRh(a, 360)} × π × ${r}`), "All the way round is 2 × π × the radius."], [N1(`${FRh(a, 360)} × π × ${r}<sup>2</sup>`), "Squaring gives an area."], [N1(`${FRh(360, a)} × 2 × π × ${r}`), "That is more than the whole circle."]], 4);
}
/* ---------- a wire made into a sector · the rest of the circle ---------- */
function aeBack(level){
  if(half()){ const [a, s] = pick([[60, 7], [90, 6], [120, 8], [72, 5], [40, 3], [45, 4]]), n = 360 / a - 1; return NUMQ(wfQ({ tab:2, l:"spicy", kind:"wr", a, s, u:"cm" }, { cat:"ae-arc", key:"wr" + a, q:`A ${DEG(a)} arc is ${U(s)} long. How long is the <b>rest</b> of the circle?`, start:"rs", stop:"rs", land:"va", only:["rs", "tm", "va", "no"], pic:arcP2(a, { arc:`${s} cm` }), calc:false, why:() => `The rest takes ${sumH(`360 ${MINUS} ${a}`)} = ${DEG(360 - a)}, which is ${nP(n)} times as much: ${sumH(`${nP(n)} × ${s}`)} = <b>${U(r6(n * s))}</b>. You don’t need the radius.` }), [lenF(r6(n * s), [[r6((n + 1) * s), "That is the whole circle. Leave out the arc that you started with."], [360 - a, "That is how many degrees the rest takes."]], { al:"The rest of the circle" })]); }
  const [r, a] = pick([[9, 40], [12, 60], [6, 120], [10, 72], [15, 48], [18, 50], [9, 80]]), k = r6(r * a / 180); return NUMQ({ cat:"ae-back", key:"wi" + r + a, q:`The perimeter of a sector is exactly ${xH({ k, n:2 * r })}. What is its radius, and what is its angle?`, pic:LQ.fig(LK.JN({ k:"sec", r, a, o:90 - a / 2 }), { lab:["?"], lc:[LQ.C.ask], W:230, H:190, aria:"A sector" }), calc:false, why:() => `The straight part is two radii, so the radius is <b>${U(r)}</b>. The arc is ${xH({ k })}, out of ${xH({ k:2 * r })} all the way round: ${FRh(rat(a, 360).n, rat(a, 360).d)} of 360° is <b>${DEG(a)}</b>.` }, [Fn(r, { al:"The radius", w:"sm" }, [[2 * r, "That is both of the radii."], [k, "That is in the curved part. Which part is straight?"]]), Fn(a, { al:"The angle in degrees", w:"sm" }, [[a / 2, "All the way round is 2 × π × the radius."], [2 * a, "Compare the arc with all the way round the circle."]])], `${LBw("Radius:")} @0@ ${UNw("cm")}|${LBw("Angle:")} @1@ ${UNw("°")}`);
}
/* ---------- always, sometimes, never ---------- */
const AEA = [["Everyone holding the same gate turns through the same angle.", "a", "The gate is straight, so it all turns together."], ["If the angle stays the same and the radius is twice as long, the arc is twice as long.", "a", "It is the same fraction of a circle that is twice as far round."], ["When two shapes are joined, the line where they meet is not on the edge of the new shape.", "a", "It is inside now."], ["Half a circle has a perimeter that is more than half of the circle’s.", "a", "It has half of the circle, and the diameter as well."],
  ["A longer arc has a bigger angle.", "s", "On the same circle it does. On a bigger circle, a small angle can have a long arc."], ["The number of degrees in an arc is the same as its length in centimetres.", "s", "Only when the whole circle is 360 cm round."], ["Cutting a curved piece out of the side of a shape makes its perimeter longer.", "s", "Out of a straight side it does. Out of a corner, it can make it shorter."],
  ["Twice the angle makes the perimeter of a sector twice as long.", "n", "The arc is twice as long, but the two radii stay the same."], ["The perimeter of a sector is as long as its arc.", "n", "The two radii are on the edge too."], ["An arc of 90° is half of a circle.", "n", "It is a quarter: 360 ÷ 90 = 4."], ["In lane 2 of a track, one lap is as long as in lane 1.", "n", "The bends of lane 2 make a bigger circle."]];
const aeAsn = level => asnQ({ cat:"ae-asn", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Draw one where it is true, and try to draw one where it isn’t." }, AEA, 3);
/* ---------- somebody's mistake ---------- */
const AEM = {
  cr:level => { const [r, a, s] = pick(SEW); return { q:`The crust is ${s} cm, so it is ${s} cm all the way round the slice.`, pic:LQ.fig(LK.JN({ k:"sec", r, a, o:90 - a / 2 }), { lab:[`${r} cm`, `${s} cm`, `${r} cm`], aria:"A slice of pizza" }), w:`An ant walks along the crust and both of the cuts: ${sumH(`${s} + ${r} + ${r}`)} = ${U(s + 2 * r)}.`, L:[["The two straight cuts are on the edge as well"], ["The crust isn’t on the edge", "It is the curved part of the edge."], ["Only one of the cuts should be added", "The ant comes back along the other one."]] }; },
  jo:level => { const [w, h, s] = pick([[14, 10, 22], [10, 8, 16], [20, 12, 31]]); return { q:`The rectangle is ${2 * (w + h)} cm round and the half circle is ${w + s} cm round, so together it is ${2 * (w + h) + w + s} cm.`, pic:LQ.fig(LK.JN({ k:"win", w, h }), { lab:[`${w} cm`, `${h} cm`, `${s} cm`, null], aria:"A rectangle with a half circle on top" }), w:`The ${U(w)} line where they meet was counted for both of them, and it is on the edge of neither now. It is ${U(w + 2 * h + s)}.`, L:[["The line where they meet was counted twice, and it isn’t on the edge at all"], ["The two numbers should be multiplied", "These are lengths, end to end."], ["The line where they meet should be taken off once", "It was counted for the rectangle and for the half circle."]] }; },
  hf:level => { const d = pick([10, 20, 30]); return { q:`Round the whole circle is ${d}π cm, so round half of it is ${d / 2}π cm.`, pic:LQ.fig(LK.JN({ k:"sem", d }), { lab:[`${d} cm`], aria:"Half a circle" }), w:`Half of the circle’s edge is ${xH({ k:d / 2 })}, but the straight side is part of the edge too: ${xH({ k:d / 2, n:d })}.`, L:[["The straight side is on the edge as well"], [`It should be ${d / 4}π`, `Half of ${d}π is ${d / 2}π. But what else is on the edge?`], ["Nothing: half a circle has half the edge", "Go all the way round it with your finger."]] }; },
  add:level => { const [r, a] = pick([[9, 40], [12, 60], [6, 120], [10, 72]]), k = r6(r * a / 180); return { q:`The edge of this sector is ${xT({ k, n:2 * r })} = ${nP(k + 2 * r)}π cm.`, pic:arcP2(a, { sec:1, rad:`${r} cm` }), w:`${xH({ k })} and ${U(2 * r)} can’t be put together: one is so many πs, and the other is a plain number. It is about ${U1(k * PI + 2 * r)}.`, L:[["Only one of the parts is multiplied by π"], [`The ${2 * r} shouldn’t be there`, "It is the two radii, and they are on the edge."], ["π should be left out", "Then the arc would be the wrong length."]] }; },
  sq:level => { const [r, a] = pick([[6, 60], [9, 80], [12, 75]]); return { q:`The arc is ${a}/360 × π × ${r}² cm long.`, pic:arcP2(a, { rad:`${r} cm`, arc:"?", ax:1 }), w:`Centimetres times centimetres makes square centimetres. An arc is a length: ${FRh(a, 360)} of ${sumH(`2 × π × ${r}`)}.`, L:[["That gives an area, not a length"], ["The angle should be out of 180", "All the way round is 360°."], ["The radius should be halved", "Is the answer a length or an area?"]] }; }
};
const aeMis = misQ("ae-mis", AEM, { sweet:["cr", "jo"], mild:["hf", "jo", "cr"], medium:["add", "sq", "hf"], spicy:["add", "sq"] });
const AE_PLAN = () => ({
  sweet:[aeGate, aeFrac, aeArcC, aeAng, aeWhat, aeEdge, aeTap, aeJoin, aeTrack, aeMis],
  mild:[aeFrac, aeArc, aeAng, aeGate, aeTap, aeEdge, aeJoin, aeTrack, aeSum, aeMis],
  medium:[aeArcA, aeArc, aeAng, aeGate, aeTwice, aeEdge, aeJoin, aeTrack, aeTap, aeAsn],
  spicy:[aeArcA, aeAng, aeBack, aeCut, aeEdge, aeJoin, aeTrack, aeSum, aeAsn, aeMis]
});
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: whole numbers, things to tap,
   and "3 and a bit". Mild: one decimal place, and steps and two corners.
   Medium: notches, exact lengths, letters, and going back. Spicy: two
   things at once, and what is always true. The model is beside the
   question at Sweet and Mild; at Medium and Spicy a student asks for it.
   ===================================================================== */
const PLANS_Q = {
  cm:typeof CM_PLAN === "undefined" ? null : CM_PLAN(),
  cp:typeof CP_PLAN === "undefined" ? null : CP_PLAN(),
  ae:typeof AE_PLAN === "undefined" ? null : AE_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["cm", "cp", "ae", "cm", "cp", "ae", "mx", "cp", "ae", "mx"], mild:["cm", "cp", "ae", "mx", "cp", "ae", "cm", "mx", "ae", "mx"], medium:["mx", "cm", "cp", "ae", "mx", "cp", "ae", "mx", "ae", "mx"], spicy:["cm", "ae", "mx", "cp", "ae", "mx", "cp", "ae", "mx", "mx"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__LNQ_DEBUG__) console.error(e); } } return last; };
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
  if(g){ const q = canAsk(it); $("gateP").innerHTML = q ? it.askW || "Stuck? The picture can help." : "Check your answer first. Then the picture shows why."; $("gateBtn").hidden = !q; $("gateBtn").textContent = it.askB || "Show the picture"; $("gateSm").hidden = !q; $("board").textContent = ""; if(E) E.reset(); renderHint(); panelHead(); return; }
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
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}${!s.wide && s.rows.every(r => plainT(r.h).length <= 16) ? " inl" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "bd" || s.t === "pk" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : s.t === "pk" ? " isBd m-pk" : s.over ? " isOv" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic || it.settled && it.pic2 ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic || it.settled && it.pic2) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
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
   the teacher's reports, and what each level says. These are saved with a
   student's result, so an id never changes.
   ===================================================================== */
const CAT_NAMES = {
  "cm-need":"Which lengths do you need?", "cm-per":"Perimeter of a shape", "cm-back":"From a perimeter to a side", "cm-cut":"Perimeter when a piece is cut out", "cm-what":"What a cut does to perimeter and area", "cm-nib":"Take away a square", "cm-rect":"Make a rectangle", "cm-two":"Two methods", "cm-sum":"Which sum?", "cm-rule":"Which rule?", "cm-wire":"The same wire, bent again", "cm-cost":"Edging and its cost", "cm-asn":"Always, sometimes or never? Perimeter", "cm-mis":"Explaining mistakes with perimeter",
  "cp-tap":"Parts of a circle", "cp-name":"Naming parts of a circle", "cp-rad":"Radius and diameter", "cp-up":"Round or up?", "cp-btw":"Between 3 and 4 diameters", "cp-scale":"Circles that grow", "cp-circ":"Circumference", "cp-back":"From round to across", "cp-tab":"A circle measured badly", "cp-turn":"Turns of a wheel", "cp-more":"A little more rope", "cp-rule":"Which ones give the circumference?", "cp-two":"Two circles or one?", "cp-asn":"Always, sometimes or never? Circles", "cp-mis":"Explaining mistakes with circles",
  "ae-frac":"What fraction of the way round?", "ae-arc":"Length of an arc", "ae-ang":"From an arc to its angle", "ae-gate":"The same angle, further out", "ae-what":"What is the edge made of?", "ae-tap":"Which lines are on the edge?", "ae-edge":"Perimeter of a sector", "ae-join":"Perimeter of joined shapes", "ae-cut":"Stuck on or cut out", "ae-track":"Running tracks", "ae-twice":"Twice the angle", "ae-sum":"Which sum? Arcs", "ae-back":"Wire made into a sector", "ae-asn":"Always, sometimes or never? Arcs", "ae-mis":"Explaining mistakes with arcs and edges",
  "mx-ord":"Put perimeters in order", "mx-kind":"Which length do you need?", "mx-same":"The same perimeter?", "mx-rule":"Match the rule", "mx-cost":"Problems with a fence", "mx-ex":"Exact, or about?"
};
const SUB = {
  cm:"Ten questions on perimeter. Which lengths do you need, and what does a cut do to the edge?",
  cp:"Ten questions on circles. How many times its width is it round?",
  ae:"Ten questions on arcs, sectors and joined shapes. What is on the edge?",
  mix:"Ten questions from the whole topic: perimeters, circles, arcs and joined shapes."
};
const DESC = {
  cm:{ sweet:"Tap the sides you need. Cut a corner off, and see what the edge does.", mild:"Staircases, two methods, and wire bent into new shapes.", medium:"Notches, heights that aren’t on the edge, and rules with letters.", spicy:"Work back to a depth, and say what is always true." },
  cp:{ sweet:"Name the parts. Round a circle is 3 and a bit times across it.", mild:"Circumference to 1 decimal place, wheels, and a table with a mistake in it.", medium:"Exact answers with π left in, and going back from round to across.", spicy:"Circles that touch, wheels on wheels, and one more metre of rope." },
  ae:{ sweet:"Fractions of the way round, and what an ant walks along.", mild:"Arcs in terms of π, windows, and running tracks.", medium:"Exact and about. Twice the angle isn’t twice the edge.", spicy:"Find the angle, cut a curve out, and give lane 2 a fair start." },
  mix:{ sweet:"Whole numbers, and things to tap.", mild:"Choose the way in, to 1 decimal place.", medium:"Exact lengths, and choosing which length matters.", spicy:"Several steps, and nothing says which rule." }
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
  const D = MMT_DOCK({ key:"mmt.lengthQuiz.calc", input:() => lastInput, opened:() => { if(Q.levelKey) Q.calcUsed = true; },
    put:(inp, t) => { const it = cur(); if(!it) return false; const s = it.steps[0]; if(inp.dataset.fr != null){ const A = [...$("qCard").querySelectorAll(`[data-fr="${inp.dataset.fr}"]`)]; A.forEach(e => { e.value = ""; }); A[0].value = t; s.vals[+inp.dataset.fr] = t; lastInput = A[0]; } else { inp.value = t; s.vals[+inp.dataset.v] = t; } } });
  const atLevel = () => D.allowed && !!Q.levelKey && Q.levelKey !== "sweet", no = () => { const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. You can do it without.", "warn"); };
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed || Q.levelKey === "sweet" ? "off" : Q.calcUsed ? "used" : "unused")]);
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
window.__LNQ__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, rowPk, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
