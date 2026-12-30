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
ENG.qw = (function(HOOK){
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
     IS THERE A QUICKER WAY?: settings
     ===================================================================== */
  const STORE = "mmt.isThereAQuickerWay.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Roll it out", 2:"Cut and push", 3:"Which way is quicker?", 4:"Nibble" };
  const SET0 = { tab:1, lev:"mix", team:"one", what:true, abc:true };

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


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], hf = Math.random, same = (a, b) => Math.abs(a - b) < 1e-6;
  const until = f => { for(let i = 0; i < 4000; i++){ const v = f(); if(v) return v; } return null; };
  const N = v => `<span class="nw">${vs(v, 2)}</span>`, U = (v, u) => `<span class="nw">${vs(v, 2)} ${u || "cm"}</span>`, EXS = h => `<span class="nw eqn">${h}</span>`, sumH = A => A.map(v => vs(v, 2)).join(" + "), pl = (n, w) => `${N(n)} ${w}${n === 1 ? "" : "s"}`;
  const sum = A => r6(A.reduce((a, b) => a + b, 0));

  /* ---------------- tab 1: a shape, one length for each class of side ----------------
     ht: a dashed length inside that isn't on the edge. ctx: a story. co: dollars a metre */
  const HP = [[5, 4], [5, 3], [10, 8], [10, 6], [6.5, 6], [7.5, 6]], KD = [[5, 8.5, 4, 10.5], [13, 15, 12, 14], [6.5, 10, 6, 10.5], [7.5, 10, 6, 12.5]], TH = [[6.5, 7.5, 6, 7], [6.5, 10, 6, 10.5], [5, 8.5, 4, 10.5]], TR = [[4, 5, 3], [3, 5, 4], [8, 10, 6], [6, 10, 8], [12, 13, 5]];
  const CTX = { kite:[["A kite has tape all the way round its edge.", "How long is the tape?", "cm", 10], ["A garden bed has the shape of a kite. It gets edging all the way round.", "How much edging is that?", "m", 1]], para:[["A garden bed is a parallelogram. It gets edging all the way round.", "How much edging is that?", "m", 1], ["A pocket is a parallelogram. It is sewn all the way round.", "How long is the line of stitches?", "cm", 1]], rhom:[["A tile is a rhombus, with a metal strip all the way round.", "How long is the strip?", "cm", 1]], itrap:[["The top of a classroom table is a trapezium. It has a rubber strip all the way round.", "How long is the strip?", "cm", 10], ["A garden bed is a trapezium. It gets edging all the way round.", "How much edging is that?", "m", 1]], trap:[["A block of land is a trapezium. It gets a fence all the way round.", "How long is the fence?", "m", 4], ["A garden bed is a trapezium. It gets edging all the way round.", "How much edging is that?", "m", 1]], itri:[["A flag is an isosceles triangle, with ribbon all the way round.", "How long is the ribbon?", "cm", 10]], reg6:[["A paver is a regular hexagon. It gets a painted line round its edge.", "How long is the line?", "cm", 5]], reg8:[["A sign is a regular octagon, with a white border all the way round its edge.", "How long is the border?", "cm", 10]] };
  function lenS(k, l){
    const big = l === "sweet" ? 10 : 12;
    return until(() => { let A, g = null; if(k === "sq" || k === "rhom" || /^reg/.test(k)) A = [k === "reg8" ? rnd(3, 5) : k === "reg6" ? rnd(3, 7) : rnd(4, big)]; else if(k === "rect" || k === "para" || k === "kite"){ A = [rnd(3, big), rnd(3, big)]; if(k !== "kite" && A[0] < A[1]) A.reverse(); if(k === "kite" && A[0] > A[1]) A.reverse(); } else if(k === "itri") A = [rnd(4, 10), rnd(5, big)]; else if(k === "itrap"){ const c = rnd(3, 8); A = [c + 2 * rnd(1, 3), rnd(4, 9), c]; } else { const [d, b, p] = pick(TR), c = rnd(3, 8); A = [c + p, b, c, d]; } if(!goodS(k, A)) return null; const P = sum(SHC[k].map(i => A[i])); return P > 48 || Math.max(...A) / Math.min(...A) > 4 || A.length === 2 && Math.abs(A[0] - A[1]) < 2 ? null : A; });
  }
  const angS = k => k === "rhom" ? pick([60, 65, 70, 115]) : k === "para" ? pick([55, 60, 65, 118]) : k === "kite" ? pick([88, 100, 110]) : 0;
  function mkRl(l){
    const K = { sweet:["rect", "rhom", "para", "para", "kite", "kite", "sq"], mild:["itrap", "itrap", "reg6", "reg5", "itri", "kite", "para"], med:["trap", "trap", "itrap", "kite", "para", "para"], spicy:["trap", "itrap", "kite", "para", "reg8", "reg6"] }[l], k = pick(K), q = { kind:"rl", sh:k, A:lenS(k, l), ang:angS(k), un:"cm" };
    if((l === "med" || l === "spicy") && hf() < .75){   /* a length that isn't on the edge */
      if(k === "para"){ const [b, h] = pick(HP), a = until(() => { const v = rnd(5, 12); return v !== b && v !== h && Math.abs(v - b) >= 1 && v > hyp(b, h) + 1 ? v : null; }); Object.assign(q, { A:[a, b], ang:Math.asin(h / b) * 180 / Math.PI, ht:h }); }
      else if(k === "kite"){ const [a, b, m, h] = pick(KD); Object.assign(q, { A:[a, b], ang:2 * Math.asin(m / a) * 180 / Math.PI, ht:h }); }
      else if(k === "trap"){ const [d, b, h, p] = pick(TH), c = until(() => { const v = rnd(3, 7); return [d, b, h, v + p].includes(v) ? null : v; }); Object.assign(q, { A:[r6(c + p), b, c, d], ht:h }); }
    }
    const cx = CTX[k]; if(cx && (l === "spicy" || l === "med" && hf() < .5 || l === "mild" && hf() < .3)){ const i = rnd(0, cx.length - 1), z = cx[i]; q.cx = i; q.un = z[2]; if(z[3] !== 1){ q.A = q.A.map(v => r6(v * z[3])); if(q.ht) q.ht = r6(q.ht * z[3]); } if(l === "spicy" && z[2] === "m") q.co = pick([4, 5, 6, 8, 12]); }
    if(sum(SHC[k].map(i => q.A[i])) > 60 * (q.cx != null ? CTX[k][q.cx][3] : 1)) return mkRl(l); return q;
  }
  /* backwards: the perimeter, and all the lengths but one. u: the class that isn't known */
  function mkBk(l){ const k = pick({ mild:["rhom", "rect", "reg6", "sq"], med:["para", "kite", "itri", "para"], spicy:["itrap", "itrap", "itri", "kite"] }[l] || ["rhom"]); return until(() => { const A = lenS(k, l), n = A.length, u = n === 1 ? 0 : k === "itrap" ? pick([0, 0, 1]) : k === "itri" ? pick([0, 1, 1]) : rnd(0, 1); return A ? { kind:"bk", sh:k, A, ang:angS(k), u, un:"cm" } : null; }); }
  /* the same wire, bent again */
  function mkRf(l){ return until(() => { const k = pick(["kite", "para", "itrap", "trap", "rect"]), A = lenS(k, l), to = pick(["rhom", "reg6", "etri", "sq", "reg5"]), P = sum(SHC[k].map(i => A[i])), s = P / SHC[to].length; return isInt(s * 2) && s >= 4 && !A.includes(s) ? { kind:"rf", sh:k, A, ang:angS(k), to, un:"cm" } : null; }); }

  /* ---------------- tab 2: a W by H card with something cut out ----------------
     tp: cn corners cut out square · sn a straight snip across a corner · nt a notch in a side · mx both. hd: which sides have no number */
  const SNP = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]];
  const cS = (at, u, v) => ({ t:"c", at, u, v }), nS_ = (at, p, w, d) => ({ t:"n", at, p, w, d });
  function mkCt(l, T){
    const big = l === "sweet" ? 10 : 14;
    return until(() => {
      const W = rnd(7, big), H = rnd(5, Math.min(W, l === "sweet" ? 7 : 10)); let C, tp = T;
      if(T === "cn"){ const at = l === "sweet" ? pick([1, 1, 2, 0]) : rnd(0, 3), al = at % 2 ? H : W, ac = at % 2 ? W : H; C = [cS(at, [rnd(2, al - 3)], [rnd(2, ac - 3)])]; }
      else if(T === "st"){ const k = l === "mild" ? 2 : pick([2, 3]), at = rnd(0, 3), al = at % 2 ? H : W, ac = at % 2 ? W : H, u = Array.from({ length:k }, () => rnd(1, 3)), v = Array.from({ length:k }, () => rnd(1, 3)); if(sum(u) > al - 2 || sum(v) > ac - 2) return null; C = [cS(at, u, v)]; tp = "cn"; }
      else if(T === "tt"){ const a = pick([[1, 2], [0, 3]]), d = rnd(2, H - 2), w1 = rnd(2, 5), w2 = rnd(2, 5); if(w1 + w2 > W - 2) return null; C = a[0] === 1 ? [cS(1, [d], [w1]), cS(2, [w2], [d])] : [cS(0, [w1], [d]), cS(3, [d], [w2])]; tp = "cn"; }
      else if(T === "sn"){ const [u, v, z] = pick(l === "sweet" ? SNP.slice(0, 2) : SNP), at = rnd(0, 3), al = at % 2 ? H : W, ac = at % 2 ? W : H; if(u > al - 2 || v > ac - 2) return null; C = [{ t:"s", at, u, v }]; }
      else { const at = l === "sweet" ? 2 : rnd(0, 3), al = at % 2 ? H : W, ac = at % 2 ? W : H, w = rnd(2, al - 4), p = rnd(1, al - w - 1), d = rnd(2, ac - 2); if(al < 7 || w === d) return null; C = [nS_(at, p, w, d)]; if(T === "e2"){ const w1 = rnd(2, 3), w2 = rnd(2, 3), g = rnd(1, 3); if(2 + w1 + w2 + g > al - 1) return null; const d2 = rnd(2, Math.min(5, ac - 2)); C = [nS_(at, 2, w1, d2), nS_(at, 2 + w1 + g, w2, d2)]; tp = "nt"; } if(T === "mx"){ const c = [1, 2, 3, 0][at], a2 = (at + 1) % 4, u = rnd(1, 3), v = rnd(1, 3), side = a2, al2 = side % 2 ? H : W, ac2 = side % 2 ? W : H; if(u > al2 - 2 || v > ac2 - 2) return null; /* the corner has to keep clear of the notch */ const far = at; C.push(cS(a2, [u], [v])); if(T === "mx"){ const end = al - p - w; if(end - 0 < 1) return null; } } }
      const q = { kind:"ct", tp, W, H, C, un:"cm" }, Z = cutZ(q); if(Z.S.some(s => s.len < 1) || Z.S.length > 12 || !simpleP(Z.P) || same(Z.per, Z.area)) return null; return q;
    });
  }
  /* no two sides that aren't neighbours may touch */
  function simpleP(P){ const n = P.length, A = P.map((p, i) => [p, P[(i + 1) % n]]); for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++){ if(j === i + 1 || i === 0 && j === n - 1) continue; const [a, b] = A[i], [c, d] = A[j], x0 = Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])), x1 = Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])), y0 = Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])), y1 = Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])); if(x0 <= x1 + 1e-9 && y0 <= y1 + 1e-9) return false; } return true; }
  const mk2 = l => l === "sweet" ? mkCt(l, pick(["cn", "cn", "nt", "sn"])) : l === "mild" ? mkCt(l, pick(["st", "tt", "st", "sn", "nt"])) : l === "med" ? mkCt(l, pick(["nt", "nt", "e2", "st", "sn"])) : hf() < .5 ? mkCb() : mkCt(l, pick(["mx", "mx", "e2"]));
  /* backwards: how deep is the slot? */
  function mkCb(){ return until(() => { const q = mkCt("med", "nt"); return q ? Object.assign(q, { kind:"cb" }) : null; }); }

  /* ---------------- tab 3: the same figure, worked out in different ways ----------------
     f, nx: a figure, either { g:"cut", W, H, C } or { g:"shp", sh, A, ang }. A adds every side, B pushes it out to a rectangle, C counts equal sides */
  const cutF = (W, H, C) => ({ g:"cut", W, H, C }), shpF = (sh, A, ang) => ({ g:"shp", sh, A, ang });
  const FZ = f => f.g === "cut" ? cutZ(f) : SHP(f.sh, f.A, f.ang), lensF = f => f.g === "cut" ? FZ(f).S.map(s => s.len) : FZ(f).L, perF = f => sum(lensF(f));
  /* a plus sign made of five equal squares, and longer ones */
  const plusF = s => cutF(3 * s, 3 * s, [0, 1, 2, 3].map(a => cS(a, [s], [s])));
  const allEq = f => new Set(lensF(f)).size === 1;
  const depF = f => sum(f.C.filter(c => c.t === "n").map(c => c.d));
  /* each way: h its line of working, n how many lengths it needs, v what it comes to, ok */
  function wayF(f, w, slip){
    const L = lensF(f), P = sum(L); if(w === "A") return { w, h:sumH(L), n:L.length, v:P, ok:true };
    if(w === "B"){ const bx = 2 * (f.W + f.H), d = f.g === "cut" ? depF(f) : 0, ns = f.C.filter(c => c.t === "n"), b = f.W === f.H ? `4 × ${vs(f.W)}` : `2 × (${vs(f.W)} + ${vs(f.H)})`, n = (f.W === f.H ? 1 : 2) + (d ? ns.length : 0); return slip || !d ? { w, h:b, n:f.W === f.H ? 1 : 2, v:bx, ok:!d } : { w, h:`${b} + ${ns.map(c => `2 × ${vs(c.d)}`).join(" + ")}`, n, v:bx + 2 * d, ok:true }; }
    if(allEq(f)) return { w, h:`${L.length} × ${vs(L[0])}`, n:1, v:P, ok:true }; if(f.g !== "shp") return null;
    const e = expR(f.sh, f.A); if(slip){ const [a, b] = f.A; return { w, h:`2 × (${vs(a)} + ${vs(b)})`, n:2, v:r6(2 * (a + b)), ok:false }; } return needZ(f.sh) === L.length ? null : { w, h:e.h, n:needZ(f.sh), v:e.v, ok:true };
  }
  const WHO = { A:"Ana", B:"Ben", C:"Cal" }, WHS = { A:"Ana’s", B:"Ben’s", C:"Cal’s" };
  const cutQ = (l, T) => { const q = mkCt(l, T); return q ? cutF(q.W, q.H, q.C) : null; };
  function mkWm(l){
    return until(() => {
      let f, nx, ws; if(l === "sweet" || l === "med" && hf() < .3){ f = cutQ(l, pick(l === "sweet" ? ["cn", "cn", "tt"] : ["st", "tt"])); const g = cutQ("sweet", "nt"); if(!f || !g) return null; ws = ["A", "B"]; nx = cutF(f.W, f.H, [notchIn(f.W, f.H)]); }
      else if(l === "mild"){ const k = pick(["kite", "para", "reg6", "reg5", "rhom"]); f = shpF(k, lenS(k, "sweet"), angS(k)); ws = ["A", "C"]; const t = pick(TR), c = rnd(3, 7); nx = shpF("trap", [c + t[2], t[1], c, t[0]]); if(!goodS("trap", nx.A)) return null; }
      else { const s = rnd(2, 5); f = plusF(s); ws = ["B", "C"]; nx = cutF(3 * s, 3 * s, [cS(1, [s], [s + 1]), cS(2, [s], [s])]); }
      if(!f || !nx) return null; const M = ws.map(w => wayF(f, w)); if(M.some(m => !m)) return null; return { kind:"wm", f, nx, ws };
    });
  }
  function notchIn(W, H){ let w = clamp(Math.round(W / 3), 2, 5), d = clamp(Math.round(H / 2), 2, 5); if(w === d) w === 2 ? w++ : w--; return nS_(2, Math.floor((W - w) / 2), w, d); }
  /* three ways, and one of them has a slip */
  function mkEr(l){
    return until(() => { if(hf() < .6){ const f = cutQ("med", pick(["nt", "e2"])); if(!f) return null; return { kind:"er", f, ws:["A", "B"], bad:"B" }; } const c = rnd(3, 8), A = [c + 2 * rnd(1, 3), rnd(4, 9), c]; return goodS("itrap", A) ? { kind:"er", f:shpF("itrap", A), ws:["A", "C"], bad:"C" } : null; });
  }
  const mk3 = l => l === "sweet" || l === "mild" ? mkWm(l) : l === "med" ? hf() < .55 ? mkWm(l) : mkEr(l) : hf() < .6 ? mkEr(l) : mkWm("med");

  /* ---------------- tab 4: a block of squares, and three bites ---------------- */
  const blockC = (w, h) => { const T = []; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) T.push(cK(x, y)); return T; };
  function mkNb(l){
    return until(() => { const w = rnd(4, l === "sweet" ? 5 : 6), h = rnd(3, 4); let T = blockC(w, h); const n0 = l === "sweet" ? 0 : l === "mild" ? 2 : 3; for(let i = 0; i < n0; i++){ const S1 = new Set(T), C = T.filter(k => okC(S1, k)); T = [...lessC(S1, pick(C))]; }
      const want = shuffle([1, 2, 3]), B = []; let S1 = new Set(T); for(const k of want){ const C = [...S1].filter(z => okC(S1, z) && openC(S1, z) === k); if(!C.length) return null; const z = pick(C); B.push(z); S1 = lessC(S1, z); } return { kind:"nb", w, h, T, B }; });
  }
  /* four marked squares: which one makes the edge shorter, and which one longer? */
  function mkNp(){ return until(() => { const w = rnd(4, 6), h = rnd(3, 4); let S1 = new Set(blockC(w, h)); for(let i = 0; i < rnd(3, 5); i++){ const C = [...S1].filter(z => okC(S1, z)); S1 = lessC(S1, pick(C)); } const by = k => shuffle([...S1].filter(z => okC(S1, z) && openC(S1, z) === k)), a = by(3), b = by(1), c = by(2); if(!a.length || !b.length || c.length < 2) return null; const M = shuffle([a[0], b[0], c[0], c[1]]); return { kind:"np", w, h, T:[...S1], M }; }); }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"rl", sh:"kite", A:[5, 8], ang:100, un:"cm" }, mild:{ kind:"rl", sh:"itrap", A:[10, 5, 6], un:"cm" }, med:{ kind:"rl", sh:"para", A:[9, 5], ang:Math.asin(.8) * 180 / Math.PI, ht:4, un:"cm" }, spicy:{ kind:"rf", sh:"kite", A:[6, 11], ang:100, to:"rhom", un:"cm" } },
    2:{ sweet:{ kind:"ct", tp:"cn", W:10, H:6, C:[cS(1, [3], [4])], un:"cm" }, mild:{ kind:"ct", tp:"cn", W:11, H:8, C:[cS(1, [2, 3], [3, 2])], un:"cm" }, med:{ kind:"ct", tp:"nt", W:12, H:7, C:[nS_(2, 4, 4, 3)], un:"cm" }, spicy:{ kind:"ct", tp:"mx", W:12, H:8, C:[nS_(0, 3, 3, 4), cS(1, [2], [5])], un:"cm" } },
    3:{ sweet:{ kind:"wm", f:cutF(10, 7, [cS(1, [2], [4])]), nx:cutF(10, 7, [nS_(2, 4, 2, 3)]), ws:["A", "B"] }, mild:{ kind:"wm", f:shpF("reg6", [7]), nx:shpF("trap", [9, 5, 6, 4]), ws:["A", "C"] }, med:{ kind:"er", f:cutF(12, 7, [nS_(2, 4, 4, 3)]), ws:["A", "B"], bad:"B" }, spicy:{ kind:"er", f:shpF("itrap", [12, 7, 6]), ws:["A", "C"], bad:"C" } },
    4:{ sweet:{ kind:"nb", w:5, h:4, T:blockC(5, 4), B:["4,3", "2,3", "3,3"] }, mild:{ kind:"nb", w:5, h:4, T:blockC(5, 4).filter(k => k !== "0,3" && k !== "4,0"), B:["2,3", "1,3", "4,2"] }, med:{ kind:"nb", w:6, h:4, T:blockC(6, 4).filter(k => !["5,3", "2,0", "5,2"].includes(k)), B:["3,3", "1,0", "4,3"] }, spicy:{ kind:"np", w:5, h:4, T:blockC(5, 4).filter(k => !["1,3", "4,3", "4,2", "2,0"].includes(k)), M:["0,3", "3,3", "0,1", "1,0"] } }
  };
  const mk1 = l => l === "sweet" ? mkRl(l) : l === "mild" ? hf() < .35 ? mkBk(l) : mkRl(l) : l === "med" ? hf() < .35 ? mkBk(l) : mkRl(l) : pick([mkRl, mkBk, mkRf, mkRf])(l), mk4 = l => l === "spicy" ? mkNp() : mkNb(l);
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : { 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l); return Object.assign({ tab:t, l }, q); }
  const kfQ = q => q.kind + (q.sh || "") + (q.tp || "") + (q.f ? q.f.sh || "" : "") + (q.C ? q.C.map(c => c.t).join("") : "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(kfQ(q) !== lastK) break; } lastK = kfQ(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => JSON.stringify([q.kind, q.sh, q.A, q.u, q.to, q.W, q.H, q.C, q.f, q.ws, q.w, q.h, q.T, q.B, q.M, q.cx, q.co]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LEN-C-01", "Applies knowledge of the perimeter of plane shapes and the circumference of circles to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  /* the quick way to write a shape's perimeter: with numbers, and with letters */
  function expR(k, A, L){ const c = SHC[k], n = c.length, [a, b, d, e] = L || A.map(v => vs(v, 2)), P = sum(c.map(i => A[i])), m = needZ(k); return { v:P, h:m === 1 ? `${n} × ${a}` : k === "itri" ? `${a} + 2 × ${b}` : k === "itrap" ? `${a} + ${d} + 2 × ${b}` : m === 2 ? `2 × (${a} + ${b})` : `${a} + ${b} + ${d} + ${e}` }; }
  function derive(q){
    if(q.kind === "rl" || q.kind === "bk" || q.kind === "rf"){ const Z = SHP(q.sh, q.A, q.ang), R = { Z, P:perZ(Z), n:Z.L.length, need:needZ(q.sh), e:expR(q.sh, q.A), rb:rollB(Z) }; if(q.kind === "rf"){ R.m = SHC[q.to].length; R.s = r6(R.P / R.m); R.Z2 = SHP(q.to, [R.s], q.to === "rhom" ? 65 : 0); } return R; }
    if(q.kind === "ct" || q.kind === "cb"){ const Z = cutZ(q), bits = bitsZ(q), d = depF(q); return { Z, P:Z.per, bx:Z.box, d, ext:Z.ext, bits, lost:r6(q.W * q.H - Z.area) }; }
    if(q.kind === "wm" || q.kind === "er"){ const M = q.ws.map(w => wayF(q.f, w, q.bad === w)); return { M, P:perF(q.f), P2:q.nx ? perF(q.nx) : 0, L:lensF(q.f) }; }
    if(q.kind === "nb"){ const Ts = [new Set(q.T)]; q.B.forEach(k => Ts.push(lessC(Ts[Ts.length - 1], k))); return { Ts, Ps:Ts.map(perC), op:q.B.map((k, i) => openC(Ts[i], k)) }; }
    const T = new Set(q.T); return { Ts:[T], Ps:[perC(T)], op:q.M.map(k => openC(T, k)) };
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["need", "oth", "exp", "val", "cut", "push", "few", "what", "how", "oth2", "tot", "side", "box", "ext", "dep", "whr", "cnt", "ans", "chg", "b1", "b2", "b3", "now", "wch", "wc2", "fix", "bad"];
  const STEPS = { rl:stepsRl, bk:stepsBk, rf:stepsRf, ct:stepsCt, cb:stepsCb, wm:stepsWm, er:stepsEr, nb:stepsNb, np:stepsNp };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, keep:true, why:{} }), EX = "Explore", nOf = q => q.l === "sweet" ? 3 : 4;
  /* the right number, then the wrong ones that are really different from it and from each other */
  const numA = (v, yes, L, lab) => { const F = lab || (z => N(z)), O_ = [[F(v), Yes(yes)]], sd = [v]; L.forEach(z => { if(!z) return; if(typeof z[0] === "string"){ O_.push(z); return; } const w = r6(z[0]); if(!isFinite(w) || w <= 0 || sd.some(s => same(s, w)) || !isInt(w * 2) && isInt(v * 2)) return; sd.push(w); O_.push([F(w), z[1]]); }); return O_; };
  /* the right sum, then sums that come to something else. [html, value, why] */
  const expA = (h, v, yes, L) => { const O_ = [[EXS(h), Yes(yes)]], sd = new Set([h]); L.forEach(z => { if(!z || same(z[1], v) || sd.has(z[0])) return; sd.add(z[0]); O_.push([EXS(z[0]), z[2]]); }); return O_; };

  /* ---------------- tab 1 ---------------- */
  const WHY1 = { 1:"every side is the same length, so one is enough.", kite:"the sides come in two equal pairs, so one of each is enough.", para:"opposite sides are equal, so one of each is enough.", rect:"opposite sides are equal, so one of each is enough.", itri:"two of the three sides are equal, so measure one of those and the base.", itrap:"only the two sloping sides are equal.", trap:"no two sides are equal, so you need all four." };
  const cmF = q => v => U(v, q.un), sName = q => SHN[q.sh];
  function wrongE(q, R){   /* the usual slips, as sums */
    const k = q.sh, [a, b, c, d] = q.A, A = q.A.map(v => vs(v, 2)), n = R.n; if(R.need === 1) return [[`2 × ${A[0]}`, 2 * a, `That is only ${N(2)} of the ${N(n)} sides.`], [`${A[0]} × ${A[0]}`, a * a, `That is ${N(a)} lots of ${N(a)}. There are ${N(n)} sides.`], [`${n - 1} × ${A[0]}`, (n - 1) * a, "Count the sides again. One is missing."], [`${n} + ${A[0]}`, n + a, `Each side is ${N(a)}, and there are ${N(n)} of them.`]];
    if(k === "itri") return [[`2 × (${A[0]} + ${A[1]})`, 2 * (a + b), "That counts the base twice. There is only one."], [`${A[0]} + ${A[1]}`, a + b, "One of the equal sides is missing."], [`3 × ${A[1]}`, 3 * b, "Only two of the sides are equal."]];
    if(k === "itrap") return [[`2 × (${A[0]} + ${A[1]})`, 2 * (a + b), `The top is ${N(c)}, not ${N(a)}. Only the sloping sides match.`], [`${A[0]} + ${A[1]} + ${A[2]}`, a + b + c, "One of the sloping sides is missing."], [`2 × (${A[0]} + ${A[2]})`, 2 * (a + c), "The sloping sides aren’t in that sum."]];
    if(k === "trap") return [[`2 × (${A[0]} + ${A[1]})`, 2 * (a + b), "Doubling works only when the sides come in equal pairs. These don’t."], [`2 × (${A[0]} + ${A[2]})`, 2 * (a + c), "Doubling works only when the sides come in equal pairs. These don’t."], [`${A[0]} + ${A[1]} + ${A[2]}`, a + b + c, "One side is missing."]];
    return [[`${A[0]} + ${A[1]}`, a + b, "That is only half way round."], [`2 × ${A[0]} + ${A[1]}`, 2 * a + b, `There are two sides of ${N(b)} as well.`], [`${A[0]} × ${A[1]}`, a * b, "Multiplying them doesn’t go round the edge."], [`4 × ${A[1]}`, 4 * b, "The four sides aren’t all equal."]];
  }
  const yesE = (q, R) => R.need === 1 ? `there are ${N(R.n)} equal sides.` : q.sh === "itri" ? "the base once, and the equal side twice." : q.sh === "itrap" ? "the bottom, the top, and two equal sloping sides." : q.sh === "trap" ? "there is nothing to double, so add all four." : "half way round is one of each, and the other half is the same.";
  function measured(q, R){ const seen = {}, O_ = []; R.Z.c.forEach((c, i) => { if(!seen[c]){ seen[c] = 1; O_.push(i); } }); return O_; }   /* the first side of each class */
  const askI = (q, R) => R.Z.c.findIndex((c, i) => R.Z.c.indexOf(c) < i);
  function whichA(q, R){   /* four little shapes to choose from: which one needs the most, or only one? */
    const one = R.need >= 3, pool = one ? ["rect", "kite", "itrap", "para", "itri"] : ["rhom", "kite", "rect", "itri", "para", "reg6", "itrap"], ok = one ? pick2(q, ["rhom", "reg5", "reg6"]) : "trap", W = shufBy(q, pool.filter(k => k !== q.sh && !(ok === "trap" && k === "itrap" && R.need === 3)), "wh").slice(0, 3), T = k => thumbE(k), Z = { rect:"Opposite sides are equal, so 2.", para:"Opposite sides are equal, so 2.", kite:"Two equal pairs, so 2.", itri:"Two of its sides are equal, so 2.", itrap:"Two of its sides are equal, so 3.", rhom:"All its sides are equal, so 1.", reg6:"All its sides are equal, so 1." };
    return askD(one ? "Which of these needs only one length?" : "Which of these needs the most lengths?", [["", one ? "Yes: all its sides are equal, so one is enough." : "Yes: no two of its sides are equal, so it needs all four.", T(ok)], ...W.map(k => ["", Z[k], T(k)])], { n:4 });
  }
  const pick2 = (q, A) => shufBy(q, A, "p2")[0];
  function stepsRl(add, q, R, set){
    const k = q.sh, F = cmF(q), nm = sName(q), M = measured(q, R), n = R.n, nd = R.need, A = q.A, P = R.P, W = wrongE(q, R), oi = askI(q, R), oc = R.Z.c[oi];
    const cnt = n <= 4 ? Array.from({ length:n }, (_, i) => i + 1) : [1, 2, 3, n], why = v => v < nd ? "Then there is a side you can’t be sure of." : "You could, but some of those are the same length. Look at the marks.";
    add("need", "How few will do?", nd === n && n === 4 ? "Marks would show which sides are equal. There are none." : "The marks show which sides are equal.", { ask:askD("How few sides can you measure, and still be sure of the perimeter?", [[N(nd), Yes(WHY1[nd === 1 ? 1 : k])], ...cnt.filter(v => v !== nd).map(v => [N(v), why(v)])], { n:4, keepN:1 }), w:[LINE(`${pl(nd, "length")} ${nd === 1 ? "is" : "are"} enough`, { gate:"need" })] });
    if(q.ht) add("ht", "Is it on the edge?", `The dashed line is ${F(q.ht)} long.`, { ask:askD(`Is the ${F(q.ht)} part of the perimeter?`, [["No", Yes(`it goes ${k === "kite" ? "through the middle" : "straight up the inside"}. The perimeter is only the edge.`)], ["Yes", "Run a finger round the edge. Do you go along the dashed line?"], ["Only half of it", "None of it is on the edge."]], { n:3 }) });
    if(nd < n) add("oth", "The other sides", `Now you have measured ${nd === 1 ? "one side" : `${N(nd)} sides`}.`, { ask:askD("How long is the side with the question mark?", numA(A[oc], nd === 1 ? "every side is the same." : `it has the same marks as the ${F(A[oc])} side.`, [...A.filter((v, i) => i !== oc).map(v => [v, "Look at the marks on that side."]), [A[oc] * 2, "That would be two of them."], [A[oc] + 1, "Equal sides have the same marks."], nd > 1 && [sum(A), "That is all of the lengths added together."]], F), { n:nOf(q) }) });
    add("roll", "Roll it out", `One full turn. Every side leaves its own length on the line.`, { dur:900 + 620 * n, lin:.05 });
    add("exp", "The quick way", nd === n ? "Nothing on the line matches." : "Look for pieces that match.", { ask:askD("Which sum makes the whole line?", expA(R.e.h, P, yesE(q, R), W), { n:nOf(q) }), w:[LINE(`P = ${R.e.h}`, { gate:"exp" })] });
    const nv = W.filter(z => !same(z[1], P)).map(z => [z[1], z[2]]);
    add("val", "Once round the edge", `${EXS(R.e.h)} is the whole line.`, { ask:askD(q.cx != null ? CTX[k][q.cx][1] : `What is the perimeter of the ${nm}?`, numA(P, `${EXS(R.e.h)} = ${N(P)}.`, [...nv, [P + (nd === 1 ? A[0] : 2), "Work it out again from the sum."]], F), { n:nOf(q) }), w:[LINE(`= ${U(P, q.un)}`, { gate:"val", ans:true })] });
    if(q.co) add("cost", "What will it cost?", `It costs $${q.co} for each metre.`, { ask:askD(`At $${q.co} a metre, how much is that?`, numA(P * q.co, `${N(P)} × ${N(q.co)} = ${money(P * q.co)}.`, [[P + q.co, "Each metre costs that much, so multiply."], [P / q.co, "Each metre costs that much, so multiply."], [sum(A) * q.co, "That pays for only some of the edge."], [P * q.co * 2, "That is twice round."]], v => `<span class="nw">${money(v)}</span>`), { n:nOf(q) }), w:[LINE(`${vs(P)} × $${q.co} = ${money(P * q.co)}`, { gate:"cost", ans:true })] });
    if(set.abc && (q.l === "med" || q.l === "spicy" || q.own) && nd < 4){ const Lt = ["a", "b", "c"].map(z => LV(z)), g = expR(k, [3, 5, 2].slice(0, nd), Lt).h.replace(/(\d) × (<i|\()/g, "$1$2"), [a, b, c] = Lt; add("gen", "For every one", `Call the lengths ${listAnd(Lt.slice(0, nd))}.`, { ask:askD(`What is the perimeter of any ${nm}?`, [[EXS(g), Yes(nd === 1 ? `${N(n)} equal sides, whatever ${a} is.` : k === "itri" || k === "itrap" ? "only the equal sides are doubled." : "one of each, twice.")], ...(nd === 1 ? [[EXS(`${a}<sup>${n}</sup>`), "That multiplies the sides together."], [EXS(`${n} + ${a}`), `There are ${N(n)} of them, so multiply.`], [EXS(`2${a}`), "That is only two sides."]] : k === "itri" ? [[EXS(`2(${a} + ${b})`), "That doubles the base too."], [EXS(`${a} + ${b}`), "One side is missing."], [EXS(`3${b}`), "Only two of the sides are equal."]] : k === "itrap" ? [[EXS(`2(${a} + ${b} + ${c})`), "Only the sloping sides are doubled."], [EXS(`${a} + ${b} + ${c}`), "One sloping side is missing."], [EXS(`2(${a} + ${b})`), "The top and the bottom aren’t equal."]] : [[EXS(`${a} + ${b}`), "That is half way round."], [EXS(`2${a} + ${b}`), `There are two ${b} sides as well.`], [EXS(`${a}${b}`), `That is ${a} times ${b}. It isn’t a length round the edge.`]])], { n:nOf(q) }), w:[LINE(`P = ${g}`, { gate:"gen" })] }); }
    add("whc", "Another shape", "Look at the marks before you choose.", { ask:whichA(q, R) });
    add("live", EX, "Choose a shape, and change its sides. Then roll it.", liveD());
  }
  function stepsBk(add, q, R, set){
    const k = q.sh, F = cmF(q), nm = sName(q), n = R.n, nd = R.need, A = q.A, P = R.P, u = q.u, x = A[u], pair = nd === 2 && k !== "itri", K = R.Z.c.map((c, i) => [c, A[c]]).filter(z => z[0] !== u).map(z => z[1]), o = K[0], m = R.Z.c.filter(c => c === u).length, rest = r6(P - sum(K));
    if(nd === 1) add("how", "What do you do first?", `The whole line is ${F(P)}.`, { ask:askD(`How do you get one side from ${F(P)}?`, [[EXS(`${vs(P)} ÷ ${n}`), Yes(`the line is ${N(n)} equal pieces.`)], [EXS(`${vs(P)} ÷ 2`), "That gives half way round."], [EXS(`${vs(P)} − ${n}`), "Share the line out. Don’t take the number of sides away."], [EXS(`${vs(P)} × ${n}`), "One side has to be shorter than the whole line."]], { n:nOf(q) }) });
    else if(pair) add("how", "What do you do first?", `The whole line is ${F(P)}, and two of its pieces are ${F(o)}.`, { ask:Object.assign(askD("Which of these gets you there?", [[`Halve ${N(P)}`, Yes(`half way round is one of each. Taking both ${N(o)}s off first works too.`)], [`Take both ${N(o)}s away from ${N(P)}`, Yes(`that leaves the two equal sides. Halving ${N(P)} first works too.`)], [`Take one ${N(o)} away from ${N(P)}`, `That leaves three sides: another ${N(o)}, and two you don’t know.`], [`Divide ${N(P)} by 4`, "The four sides aren’t all equal."]], { n:4 }), { also:["b"] }), w:[LINE(`${vs(P)} ÷ 2 = ${vs(P / 2)}`, { gate:"how" })] });
    else add("how", "What do you do first?", `The whole line is ${F(P)}.`, { ask:askD("What can you take off the line first?", [[EXS(sumH(K)), Yes(m > 1 ? "that leaves the two equal sides." : "that leaves the one you don’t know.")], K.length > 1 && [EXS(vs(K[0])), k === "itrap" && u === 0 ? "You know more than that. Both sloping sides, and the top." : "You know more than that."], [`Half of ${N(P)}`, "The two halves of this shape aren’t the same."], ["Nothing yet", "You know some of the pieces already."]].filter(Boolean), { n:nOf(q) }), w:[LINE(`${vs(P)} − ${K.length > 1 ? `(${sumH(K)})` : vs(K[0])} = ${vs(rest)}`, { gate:"how" })] });
    const wr = nd === 1 ? [[P / 2, "That is half way round."], [P - n, "Share it, don’t take away."], [P / (n - 1), "Count the sides again."], [x + 1, `${N(n)} of those is ${N((x + 1) * n)}.`]] : pair ? [[P - o, `That is what is left after one ${N(o)}. There are two of each side.`], [P - 2 * o, "That is both of the equal sides together."], [P / 2, `That is half way round. It has a ${N(o)} in it.`], [x + 1, `Then half way round would be ${N(x + 1 + o)}.`]] : [m > 1 && [rest, "That is both of the equal sides together."], m === 1 && [rest / 2, "There is only one of that side."], [P - K[0], "Take every side that you know off the line."], [x + 1, "Add them all up again to check."]];
    add("side", "The missing side", nd === 1 ? `${EXS(`${vs(P)} ÷ ${n}`)}` : pair ? `Half way round is ${F(P / 2)}, and ${F(o)} of that is taken.` : `${F(rest)} of the line is left${m > 1 ? ", for two equal sides" : ""}.`, { ask:askD(m > 1 && nd > 1 ? "How long is each of the sides marked with a question mark?" : nd === 1 ? "How long is each side?" : "How long is the side with the question mark?", numA(x, nd === 1 ? `${EXS(`${vs(P)} ÷ ${n} = ${vs(x)}`)}.` : pair ? `${EXS(`${vs(P / 2)} − ${vs(o)} = ${vs(x)}`)}.` : m > 1 ? `${EXS(`${vs(rest)} ÷ 2 = ${vs(x)}`)}.` : `${EXS(`${vs(P)} − ${K.length > 1 ? `(${sumH(K)})` : vs(K[0])} = ${vs(x)}`)}.`, wr, F), { n:nOf(q) }), w:[LINE(nd === 1 ? `${vs(P)} ÷ ${n} = ${U(x, q.un)}` : pair ? `${vs(P / 2)} − ${vs(o)} = ${U(x, q.un)}` : m > 1 ? `${vs(rest)} ÷ 2 = ${U(x, q.un)}` : `The missing side is ${U(x, q.un)}`, { gate:"side", ans:true })] });
    add("roll", "Roll it to check", `${EXS(`${sumH(R.Z.L)} = ${vs(P)}`)}`, { dur:900 + 620 * n, lin:.05 });
    if(nd === 1 && k !== "reg6") add("oth2", "Is that the only one?", `Every side is ${F(x)}.`, { ask:askD(`Do all ${k === "sq" ? "shapes with four " + vs(x) + " cm sides" : `rhombuses with a perimeter of ${F(P)}`} look the same?`, [["No", Yes(`${k === "sq" ? "a square can lean over and become a rhombus." : "it can lean over more, or less."} The sides stay ${F(x)}, and so does the perimeter.`)], ["Yes", "Imagine four sticks joined at the ends. Can you push it over?"]], { n:2 }) });
    else if(pair || k === "itri") add("oth2", "What if it were longer?", "Check it with the marks.", { ask:askD(k === "itri" ? `If the ${u ? "base" : "equal sides"} stayed the same and the perimeter were 2 cm more, how long would the missing side${m > 1 ? "s" : ""} be?` : `If the perimeter were ${F(P + 2)} in place of ${F(P)}, how long would the missing side be?`, numA(r6(x + 2 / m), m > 1 ? `the extra 2 is shared by two sides, 1 each.` : "all of the extra 2 goes to that one side.", [[x + 2, "The extra 2 is shared by two equal sides."], [x + 1, "There is only one of that side, so it gets all of the extra."], [x, "Then the perimeter would be the same as before."], [x + 4, "That is too much. Try adding up the sides."]], F), { n:nOf(q) }) });
    add("live", EX, "Choose a shape, and change its sides. Then roll it.", liveD());
  }
  function stepsRf(add, q, R, set){
    const F = cmF(q), nm = sName(q), n2 = SHN[q.to], P = R.P, m = R.m, s = R.s, W = wrongE(q, R), nv = W.filter(z => !same(z[1], P)).map(z => [z[1], z[2]]);
    add("roll", "Pull the wire straight", "Every side leaves its own length on the line.", { dur:900 + 620 * R.n, lin:.05 });
    add("tot", "How much wire?", "It goes round the edge once.", { ask:askD("How long is the wire?", numA(P, `${EXS(R.e.h)} = ${N(P)}.`, [...nv, [P + 2, "Work it out again from the sides."]], F), { n:nOf(q) }), w:[LINE(`Wire: ${R.e.h} = ${U(P, q.un)}`, { gate:"tot" })] });
    add("side", "Bend it again", `The same ${F(P)} makes ${anN(n2)}.`, { ask:askD(`How long is each side of the ${n2}?`, numA(s, `${EXS(`${vs(P)} ÷ ${m} = ${vs(s)}`)}. There are ${N(m)} equal sides.`, [[P / (m === 4 ? 3 : 4), `${cap(anN(n2))} has ${N(m)} sides.`], [P / 2, "That is half of the wire."], [q.A[0], `That was a side of the ${nm}.`], [q.A[1], `That was a side of the ${nm}.`], [s + 1, `${N(m)} of those would be ${F(m * (s + 1))}.`]], F), { n:nOf(q) }), w:[LINE(`${vs(P)} ÷ ${m} = ${U(s, q.un)}`, { gate:"side", ans:true })] });
    add("bend", "The same line, bent", `${cap(anN(nm))} and ${anN(n2)}, with one perimeter.`, { dur:900 + 620 * m, lin:.05 });
    add("sm", "What stayed the same?", "It is the same wire.", { ask:askD(`What is the same about the ${nm} and the ${n2}?`, [["The perimeter", Yes("it is one line, bent in two ways.")], ["The area", "Bending the wire can change how much is inside it."], ["The length of each side", `The sides were ${listAnd([...new Set(q.A)].map(v => N(v)))}, and now they are ${N(s)}.`], ["The number of sides", R.n === m ? `Both have ${N(m)}, but the wire could have made any number of sides. What had to stay the same?` : `One has ${N(R.n)}, and the other has ${N(m)}.`]], { n:nOf(q) }) });
    add("live", EX, "Choose a shape, and change its sides. Then roll it.", liveD());
  }

  /* ---------------- tab 2 ---------------- */
  const CALLW = { long:"too long", just:"just right", short:"too short" }, OKC = q => q.tp === "sn" ? "long" : q.tp === "cn" ? "just" : "short";
  const newE = (q, R) => R.Z.S.filter(s => s.cut != null), bitW = q => { const c = q.C[0]; return c.t === "c" ? "corner" : c.t === "s" ? "snip" : "notch"; };
  const boxH = q => q.W === q.H ? `4 × ${vs(q.W)}` : `2 × (${vs(q.W)} + ${vs(q.H)})`, notsH = q => q.C.filter(c => c.t === "n").map(c => `2 × ${vs(c.d)}`).join(" + ");
  function callA(q){ return holdA("What about the string now?", [["long", "Too long: some will be left over"], ["just", "Just right"], ["short", "Too short: it won’t reach"]]); }
  function stepsCt(add, q, R, set){
    const F = cmF(q), tp = q.tp, Z = R.Z, P = R.P, bx = R.bx, nw = newE(q, R), nl = sum(nw.map(s => s.len)), c = q.C[0], ns = q.C.filter(z => z.t === "n"), ok = OKC(q), two = q.C.length > 1, un = q.un, gone = c.t === "s" ? c.u + c.v : 0, lab = nw.map(s => s.len), sg = Z.S.map(s => s.len);
    add("call", "Will it still fit?", `The string goes round the whole card, exactly once.`, { ask:callA(q) });
    if(tp === "cn"){ const hs = sum(nw.filter(s => s.o === "h").map(s => s.len)), vsu = sum(nw.filter(s => s.o === "v").map(s => s.len)); add("cut", "Cut it out", `The pink edge is new. The card is ${pl(R.lost, "square")} smaller.`, { ask:askD("How long is the new edge altogether?", numA(nl, `${EXS(sumH(lab))} = ${N(nl)}. The edge that went was just as long.`, [[lab.length === 2 ? lab[0] * lab[1] : R.lost, "That is the area of the piece. Go along the pink edge."], [hs, "That is only the pieces that go across."], [vsu, "That is only the pieces that go up and down."], [2 * nl, "That goes round the whole piece that came out."], [nl + 1, "Add the pink pieces again."]], F), { n:nOf(q) }), w:[LINE(`New edge: ${sumH(lab)} = ${vs(nl)}`, { gate:"cut" })] });
      add("push", "Push it out", "", { tipNow:() => `Slide the pink pieces out to the string.${told("push") ? verdict("call", CALLW, ok) : ""}`, ask:askD("What has happened to the length of the edge?", [["It is the same", Yes("the pieces only moved. Nothing got longer or shorter.")], ["It is shorter", `The card is smaller, but the edge isn’t. Every piece that went has a new piece just as long.`], ["It is longer", "There are more corners, but the pieces still make the same rectangle."]], { n:3, ms:1700 }), w:[SENT("Pushed out, it is the rectangle again.", { gate:"push" })] }); }
    else if(tp === "sn"){ add("cut", "Cut it off", `One straight cut. The pink edge is ${F(nl)}.`, { ask:askD("How much edge went, and how much is new?", [[`${F(gone)} went, ${F(nl)} is new`, Yes(`${EXS(`${vs(c.u)} + ${vs(c.v)} = ${vs(gone)}`)}.`)], [`${F(nl)} went, ${F(nl)} is new`, `Two pieces of the edge went: ${N(c.u)} and ${N(c.v)}.`], [`${F(gone)} went, ${F(gone)} is new`, `The new edge is one straight cut, ${F(nl)} long.`], [`${F(nl)} went, ${F(gone)} is new`, "It is the other way round."]], { n:nOf(q) }), w:[LINE(`Went: ${vs(c.u)} + ${vs(c.v)} = ${vs(gone)}`, { gate:"cut" }), LINE(`New: ${vs(nl)}`, { gate:"cut" })] });
      add("push", "Push it out?", "", { tipNow:() => `The dashed pieces are what went.${told("push") ? verdict("call", CALLW, ok) : ""}`, ask:askD("Can the pink edge be pushed out to fill the corner?", [["No: it is too short", Yes(`straight across is the shortest way. It is ${F(gone - nl)} shorter than going round the corner.`)], ["Yes, exactly", `It is ${F(nl)}, and the corner needs ${F(gone)}.`], ["Yes, with some left over", `It is ${F(nl)}, and the corner needs ${F(gone)}.`]], { n:3 }), w:[LINE(`${vs(gone)} − ${vs(nl)} = ${vs(gone - nl)} shorter`, { gate:"push" })] }); }
    else { const fl = sum(ns.map(z => z.w)), many = ns.length > 1, wl = ns.map(z => z.d); add("cut", "Cut it out", `The pink edge is new. The card is ${pl(R.lost, "square")} smaller.`, { ask:askD("Which of the new pieces can be pushed out to the string?", [[many ? "The two floors" : two ? "The floor of the notch, and the corner" : "Only the floor of the notch", Yes(`${many ? "they fill the gaps they left" : two ? "they finish the rectangle again" : "it is just as long as the gap it left"}.`)], ["All of them", "Try it. Where would the walls of the notch go?"], [two && !many ? "Only the corner" : "None of them", `Slide the floor of the notch straight out. It is ${F(ns[0].w)}, and so is the gap.`], ["Only the walls", "The walls go in and out, not along the string."]], { n:nOf(q) }) });
      add("push", "Push it out", "", { tipNow:() => `${many ? "The floors have" : two ? "The floor and the corner have" : "The floor has"} gone out to the string.${told("push") ? verdict("call", CALLW, ok) : ""}`, ask:askD("What is left over?", numWalls(ns, F), { n:3 }), w:[LINE(`Left over: ${notsH(q)} = ${vs(R.ext)}`, { gate:"push" })] }); }
    const dec = decoy(q, R); if(q.l !== "sweet" && tp !== "sn") add("few", "How few will do?", "Think of the rectangle, and anything that is left over.", { ask:askD("Which lengths do you need for the perimeter?", fewA(q, R, F), { n:nOf(q) }) });
    const right = tp === "cn" ? `it is as long as the string: ${EXS(boxH(q))} = ${N(P)}.` : tp === "sn" ? `the string is ${N(bx)}, and this is ${N(bx - P)} less.` : `the string is ${N(bx)}, and there is ${N(R.ext)} more.`, wv = [[bx, `That is the string: ${EXS(boxH(q))}. The edge ${P > bx ? "has more in it" : "is shorter now"}.`], [r6(bx - nl), "The new edge counts too."], tp !== "sn" && tp !== "cn" && [bx + R.d, "A notch has two walls."], [Z.area, "That is the area. Go round the edge."], [q.W + q.H, "That is only half way round."], [r6(sum(sg.filter((v, i) => Z.S[i].on))), "The new edge counts too."], [P + 2, "Add the pieces again."]];
    const expH = tp === "cn" ? boxH(q) : tp === "sn" ? `${vs(bx)} − ${vs(gone)} + ${vs(nl)}` : `${boxH(q)} + ${notsH(q)}`;
    add("val", "Pull it straight", "The string is on top, and the edge is under it.", { dur:2600, ask:askD("How far is it round the edge now?", numA(P, right, wv, F), { n:nOf(q) }), w:[LINE(`P = ${expH}`, { gate:"val" }), LINE(`= ${U(P, un)}`, { gate:"val", ans:true })] });
    if(set.what){ const w = whatOf(q, R); add("what", "What if?", w.t, { ask:askD(w.q, w.a(F), { n:nOf(q) }) }); }
    add("live", EX, "Move the cut. Watch the edge and the area.", liveD());
  }
  function numWalls(ns, F){ const ds = ns.map(z => z.d), t = 2 * sum(ds); return ns.length > 1 ? [[`Four walls: ${F(t)}`, Yes("each notch leaves two walls.")], [`Two walls: ${F(t / 2)}`, "There are two notches, and each one has two walls."], ["Nothing", "The walls of the notches have nowhere to go."]] : [[`Two walls: ${F(t)}`, Yes(`${EXS(`2 × ${vs(ds[0])} = ${vs(t)}`)}. The string is that much too short.`)], [`One wall: ${F(ds[0])}`, "In one side and out the other. There are two walls."], ["Nothing", "The walls have nowhere to go."]]; }
  const decoy = (q, R) => null;
  function fewA(q, R, F){ const ns = q.C.filter(c => c.t === "n"), W = N(q.W), H = N(q.H), d = [...new Set(ns.map(c => c.d))], wd = ns.length ? N(ns[0].w) : null, all = `All ${N(R.Z.S.length)} of them`, sqr = q.W === q.H; if(q.tp === "cn"){ const s = newE(q, R).map(z => z.len), o = s.find(v => v !== q.W && v !== q.H); return [[sqr ? `Just ${W}` : `Just ${W} and ${H}`, Yes("the pieces push out to the rectangle.")], [all, "You could, but the rectangle needs only its width and its height."], [`${sqr ? W : `${W}, ${H}`} and ${N(o || s[0])}`, "The pink pieces are part of the rectangle’s edge, once they are pushed out."], sqr ? [`${W} and ${N(q.W - 1)}`, "It is a square, once it is pushed out."] : [`Just ${W}`, "That gives the top and the bottom. What about up and down?"]]; } return [[`${sqr ? W : `${W}, ${H}`} and ${listAnd(d.map(v => N(v)))}`, Yes(`the rectangle, and ${d.length > 1 ? "how deep each notch is" : ns.length > 1 ? "how deep the notches are" : "how deep the notch is"}.`)], [sqr ? `Just ${W}` : `Just ${W} and ${H}`, "That misses the walls that are left over."], [`${sqr ? W : `${W}, ${H}`} and ${wd}`, "How wide the notch is doesn’t matter: its floor pushes out."], [all, "You could, but some of them push out to the rectangle."]].filter((z, i) => i !== 2 || !d.includes(ns[0].w)); }
  /* what changes if the cut changes */
  function whatOf(q, R){
    const c = q.C[0], P = R.P, bx = R.bx, h = hashQ(q), al = c.at % 2 ? q.H : q.W, ac = c.at % 2 ? q.W : q.H;
    if(q.tp === "cn"){ const u = q.C.length > 1 || c.u.length > 1 ? null : [Math.min(al - 1, c.u[0] + 2), Math.min(ac - 1, c.v[0] + 1)], q2 = u ? Object.assign({}, q, { C:[cS(c.at, [u[0]], [u[1]])] }) : c.u.length > 1 ? Object.assign({}, q, { C:q.C.map(z => smS(z)) }) : Object.assign({}, q, { C:q.C.map(z => cS(z.at, z.u.map(v => v - 1), z.v.map(v => v - 1))) }); return { q2, t:"The same card, cut another way.", q:u ? `What if the piece were bigger: ${N(Math.max(...u))} by ${N(Math.min(...u))}?` : c.u.length > 1 ? "What if there were more, smaller steps in the same corner?" : "What if both pieces were smaller?", a:F => [[`Still ${F(P)}`, Yes("every corner cut like this pushes out to the same rectangle.")], [`More than ${F(P)}`, "Push the pieces out. What do they make?"], [`Less than ${F(P)}`, "The card has a different area, but push the pieces out. What do they make?"]] }; }
    if(q.tp === "sn") return { q2:Object.assign({}, q, { C:[cS(c.at, [c.u], [c.v])] }), t:"The same corner, cut out square.", q:"What if you cut the corner out square, and not straight across?", a:F => numA(bx, "both pieces push out, so the string fits again.", [[P, "That is with the straight cut. Now there are two new pieces."], [bx + 2, "Push the two new pieces out. Is anything left over?"], [bx - c.u - c.v, "The two new pieces count too."]], F) };
    const dq = dn => Object.assign({}, q, { C:q.C.map((z, i) => i ? z : Object.assign({}, z, { d:z.d + dn })) }), deep = h % 2 === 0 && c.d < ac - 2 && simpleP(cutZ(dq(1)).P) /* a deeper notch must not reach another cut */, wide = !deep && c.p + c.w + 1 < al && q.C.length === 1; if(deep || !wide) { const dn = deep ? 1 : -1, P2 = P + 2 * dn; return { q2:dq(dn), t:`The notch gets 1 cm ${deep ? "deeper" : "shallower"}.`, q:`What if ${q.C.filter(z => z.t === "n").length > 1 ? "the first" : "the"} notch were 1 cm ${deep ? "deeper" : "shallower"}?`, a:F => numA(P2, `both walls get 1 cm ${deep ? "longer" : "shorter"}.`, [[P + dn, "There are two walls."], [P, "The walls change, and they are left over."], [P - 2 * dn, `The walls get ${deep ? "longer" : "shorter"}, so the edge does too.`]], F) }; }
    return { q2:Object.assign({}, q, { C:[Object.assign({}, c, { w:c.w + 1 })] }), t:"The notch gets 1 cm wider.", q:"What if the notch were 1 cm wider?", a:F => numA(P, "a wider floor pushes out to fill a wider gap. Only the walls are left over.", [[P + 1, "The floor is longer, but the gap in the side is longer too."], [P + 2, "The walls haven’t changed."], [P - 1, "The gap is wider, but the floor pushes out to fill it."]], F) };
  }
  /* the same corner in as many steps as whole centimetres allow */
  const smS = z => { const a = sum(z.u), b = sum(z.v), m = Math.min(a, b), one = (t, i) => i === m - 1 ? t - m + 1 : 1; return cS(z.at, Array.from({ length:m }, (_, i) => one(a, m - 1 - i)), Array.from({ length:m }, (_, i) => one(b, i))); };
  const hashQ = q => { let h = 7; for(const ch of qSig(q)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  function stepsCb(add, q, R, set){
    const F = cmF(q), P = R.P, bx = R.bx, d = R.d;
    add("box", "Fill the notch in", "Imagine the card with no notch.", { ask:askD("How far would it be round the edge with no notch?", numA(bx, `${EXS(boxH(q))} = ${N(bx)}.`, [[q.W + q.H, "That is only half way round."], [q.W * q.H, "That is the area."], [P, "That is with the notch."], [bx + 2, "Work it out again."]], F), { n:nOf(q) }), w:[LINE(`No notch: ${boxH(q)} = ${vs(bx)}`, { gate:"box" })] });
    add("ext", "What is left over?", `With the notch, it is ${F(P)}.`, { ask:askD("How much of the edge is left over, once the floor is pushed out?", numA(2 * d, `${EXS(`${vs(P)} − ${vs(bx)} = ${vs(2 * d)}`)}.`, [[P, "That is the whole edge."], [d, "That is one wall. How much is left over altogether?"], [2 * d + q.C[0].w, "The floor isn’t left over. It fills the gap."], [2 * d + 2, "Take the string away from the edge."]], F), { n:nOf(q) }), w:[LINE(`Left over: ${vs(P)} − ${vs(bx)} = ${vs(2 * d)}`, { gate:"ext" })] });
    add("dep", "How deep is it?", `${F(2 * d)} is left over.`, { ask:askD("So how deep is the notch?", numA(d, `two walls share ${N(2 * d)}, so each is ${N(d)}.`, [[2 * d, "That is both walls together."], [q.C[0].w, "That is how wide it is."], [d + 1, "Two of those would be too much."], [d / 2, "There are two walls, not four."]], F), { n:nOf(q) }), w:[LINE(`${vs(2 * d)} ÷ 2 = ${U(d, q.un)}`, { gate:"dep", ans:true })] });
    add("val", "Pull it straight to check", `${EXS(`${boxH(q)} + 2 × ${vs(d)} = ${vs(P)}`)}`, { dur:2600 });
    add("wd", "Is there a length you didn’t use?", "Look at the picture again.", { ask:askD("Which length did you never need?", [[`How wide the notch is`, Yes("the floor fills the gap it left, whatever its width.")], [`How wide the card is`, "You used it for the rectangle."], ["How high the card is", "You used it for the rectangle."]], { n:3 }) });
    add("live", EX, "Move the cut. Watch the edge and the area.", liveD());
  }

  /* ---------------- tab 3 ---------------- */
  const whoH = w => `<b class="w${w}">${WHO[w]}</b>`, whoS = w => `<b class="w${w}">${WHS[w]}</b>`, figN = f => f.g === "shp" ? SHN[f.sh] : "shape", isPl = f => f.g === "cut" && allEq(f);
  function stepsWm(add, q, R, set){
    const [m0, m1] = R.M, [w0, w1] = q.ws, P = R.P, f = q.f, nx = q.nx, F = v => U(v), B = w1 === "B" || w0 === "B" ? wayF(f, "B") : null, tie = w0 === "B";
    add("same", "Two ways", "They both looked at the same shape.", { ask:holdA("Will they get the same answer?", [["y", "Yes, the same"], ["0", `No, ${WHS[w0]} will be more`], ["1", `No, ${WHS[w1]} will be more`]]) });
    if(w1 === "B" && !tie){ const nw = FZ(f).S.filter(s => s.cut != null), W2 = f.W; add("whr", "What has Ben done?", `${whoH("B")} uses only the ${N(f.W)} and the ${N(f.H)}.`, { ask:askD("What has Ben done with the pieces in the corner?", [["Pushed them out, to finish the rectangle", Yes("they line up with the sides, so they are counted already.")], ["Left them out, so he is too low", "Slide them out to the rectangle. They fill the gaps exactly."], ["Counted them twice", "Slide them out to the rectangle. Each one is counted once."]], { n:3, ms:1700 }) }); }
    else if(w1 === "C" && !tie){ const o1 = allEq(f); add("whr", "What has Cal done?", o1 ? `${whoH("C")} uses only the ${N(R.L[0])}.` : `${whoH("C")} uses only the ${listAnd([...new Set(f.A)].map(v => N(v)))}.`, { ask:askD(o1 ? `Where does Cal’s ${N(R.L.length)} come from?` : "Why does Cal double?", o1 ? [["It is the number of sides", Yes(`there are ${N(R.L.length)} sides of ${N(R.L[0])}.`)], ["It is how long a side is", `Each side is ${N(R.L[0])}.`], ["It is half way round", `Half way round would be ${N(P / 2)}.`]] : [["The second half is the same as the first", Yes(`half way round is ${EXS(`${vs(f.A[0])} + ${vs(f.A[1])}`)}.`)], ["Because it has two dimensions", "Look at the edge. Which pieces match?"], ["To get the area", "This is only the edge."]], { n:3 }) }); }
    else add("whr", "What has each one done?", `${whoH("B")} pushes it out. ${whoH("C")} counts sides.`, { ask:askD(`How wide is ${WHS.B} rectangle?`, numA(f.W, `three sides of ${N(R.L[0])} in a row.`, [[R.L[0], "That is one side. Push the corners out."], [2 * R.L[0], "Count the pieces across the bottom, once they are pushed out."], [4 * R.L[0], "Count the pieces across the bottom, once they are pushed out."]], F), { n:3, ms:1700 }) });
    const cW = (a, b) => `${WHO[w0]} ${N(a)}, ${WHO[w1]} ${N(b)}`; add("cnt", "How many lengths?", "The fewer you need, the fewer you can get wrong.", { ask:askD("How many lengths does each of them have to measure?", dd4(m0.w === "A" ? [[cW(m0.n, m1.n), Yes(`${whoH("A")} needs every side.`)], [cW(m1.n, m0.n), "It is the other way round."], [cW(m0.n, m0.n), `Look at ${WHS[w1]} sum. Which numbers are lengths?`], [cW(m0.n, m1.n + 1), m1.n === 1 ? `${WHO[w1]}’s other number isn’t a length. It says how many.` : `The 2 in ${WHS[w1]} sum isn’t a length. It says how many times.`]] : [[cW(1, 1), Yes(`${whoH("B")} needs how wide it is, and ${whoH("C")} needs one side.`)], [cW(4, 12), "Those say how many times. They aren’t lengths."], [cW(2, 1), "It is as high as it is wide, so one is enough."]]), { n:4 }), w:[LINE(`${WHO[w0]}: ${pl(m0.n, "length")}`, { gate:"cnt" }), LINE(`${WHO[w1]}: ${pl(m1.n, "length")}`, { gate:"cnt" })] });
    add("ans", "Work them out", "", { tipNow:() => `Two sums, for one edge.${told("ans") ? verdict("same", { y:"the same", "0":`${WHS[w0]} would be more`, "1":`${WHS[w1]} would be more` }, "y") : ""}`, ask:askD("So what is the perimeter?", numA(P, `both of them come to ${N(P)}.`, [[P / 2, "That is only half way round."], [f.g === "cut" ? FZ(f).area : P - R.L[0], f.g === "cut" ? "That is the area." : "One side is missing."], [P + 2, "Check it with the shorter sum."], [P - 2, "Check it with the shorter sum."]], F), { n:nOf(q) }), w:[LINE(`P = ${U(P)}`, { gate:"ans", ans:true })] });
    if(!tie){ const B2 = w1 === "B", d = B2 ? depF(nx) : 0; add("chg", "Now the shape changes", B2 ? `The same rectangle, but with a notch in the side.` : "Now it is a trapezium.", { ask:askD(B2 ? `Does ${EXS(boxH(nx))} still work?` : "Does Cal’s way still work?", B2 ? [["No: the walls of the notch are left over", Yes(`add ${EXS(`2 × ${vs(d)}`)} for the two walls.`)], ["Yes: it is the same rectangle", "Push the floor of the notch out. What is left over?"], ["No: you have to add every side now", `You can, but the rectangle and ${EXS(`2 × ${vs(d)}`)} is still quicker.`]] : [["No: no two sides are equal", Yes("there is nothing to double. Only Ana’s way works here.")], ["Yes: every shape has pairs", "Look at the four numbers."], ["Yes: four sides, so double two of them", "Doubling works only when the sides come in equal pairs."]], { n:3 }), w:[LINE(B2 ? `Now: ${boxH(nx)} + 2 × ${vs(d)} = ${vs(R.P2)}` : `Now: ${sumH(R.nxL = lensF(nx))} = ${vs(R.P2)}`, { gate:"chg" })] }); }
    else add("chg", "Now the shape changes", "One of the corners is a little bigger.", { ask:askD("Whose way still works?", [["Only Ben’s", Yes("it still pushes out to the same square. The sides aren’t all equal any more.")], ["Only Cal’s", "Count the sides that are still equal."], ["Both of them", "Cal needs every side to be equal. Are they?"], ["Neither", "Push the corners out. What do they make?"]], { n:4 }), w:[LINE(`Now: ${boxH(nx)} = ${vs(R.P2)}`, { gate:"chg" })] });
    const wn = w1 === "B" && !tie ? ["When is Ben’s way the quicker one?", [["When the pieces push out to a rectangle", Yes("then its width and its height are enough.")], ["Always", "What about the notch? Or a kite?"], ["When the shape has six sides", "It isn’t how many sides there are. A staircase could have 20."]]] : w1 === "C" && !tie ? ["When is Cal’s way the quicker one?", [["When some of the sides are equal", Yes("the more that are equal, the quicker it is.")], ["Always", "What about the trapezium?"], ["When there are four sides", "The trapezium has four sides too."]]] : ["Which way is better for the first shape?", [["Either: they both need one length", Yes("then choose the one you find easier to see.")], ["Ben’s, always", "Cal needed only one length as well."], ["Cal’s, always", "Ben needed only one length as well."]]];
    add("when", "So which is quicker?", "An efficient way needs few lengths, and few steps. It depends on the shape.", { ask:askD(wn[0], wn[1], { n:3 }) });
    add("live", EX, "Every length is covered. Uncover as few as you can.", liveD());
  }
  const dd4 = L => { const s = new Set(); return L.filter(z => { const k = z[0].replace(/<[^>]+>/g, ""); if(s.has(k)) return false; s.add(k); return true; }); };
  function stepsEr(add, q, R, set){
    const bw = q.bad, gw = q.ws.find(w => w !== bw), mb = R.M[q.ws.indexOf(bw)], mg = R.M[q.ws.indexOf(gw)], P = R.P, f = q.f, F = v => U(v), B = bw === "B", fx = wayF(f, bw), d = B ? depF(f) : 0, ns = B ? f.C.filter(c => c.t === "n") : [];
    add("bad", "They don’t agree", `${whoH(gw)} gets ${F(mg.v)}, and ${whoH(bw)} gets ${F(mb.v)}.`, { ask:askD("Who has made a mistake?", [[WHO[bw], Yes(B ? "something is missing from his sum." : "he has doubled two sides that don’t have a partner.")], [WHO[gw], "She has counted every side once. Follow them round."], ["Both of them", "Follow Ana’s sum round the edge, one side at a time."]], { n:3 }) });
    add("whr", "What went wrong?", `${whoH(bw)} wrote ${EXS(mb.h)}.`, { ask:askD(B ? "What did Ben miss?" : "What did Cal get wrong?", B ? [[ns.length > 1 ? "The walls of the notches" : "The two walls of the notch", Yes("the floor pushes out, but the walls are left over.")], [ns.length > 1 ? "The floors of the notches" : "The floor of the notch", ns.length > 1 ? "They push out to the rectangle, so they are counted." : "It pushes out to the rectangle, so it is counted."], ["Nothing: a notch doesn’t change it", "That is true for a corner. A notch has walls with nowhere to go."]] : [[`The top is ${N(f.A[2])}, not ${N(f.A[0])}`, Yes("only the sloping sides are equal.")], ["He should have multiplied the sides", "The perimeter is a sum of lengths."], ["He counted the sloping sides twice", "There are two of them, so that part is right."]], { n:3, ms:1700 }) });
    add("fix", "Put it right", B ? "Keep the rectangle, and add what is left over." : "Double only the sides that are equal.", { ask:askD(`Which sum puts ${WHS[bw]} way right?`, expA(fx.h, P, `it comes to ${N(P)}, the same as Ana’s.`, B ? [[`${boxH(f)} + ${ns.map(c => vs(c.d)).join(" + ")}`, mb.v + d, "Each notch has two walls."], [`${boxH(f)} − ${notsH(f).replace(/ \+ /g, " − ")}`, mb.v - 2 * d, "The walls make the edge longer, not shorter."], [`${boxH(f)} + 2 × ${vs(ns[0].w)}`, mb.v + 2 * ns[0].w, "The floor is counted already. It is the walls that are left over."]] : [[`2 × (${vs(f.A[2])} + ${vs(f.A[1])})`, 2 * (f.A[2] + f.A[1]), "Now the bottom is wrong."], [`${vs(f.A[0])} + ${vs(f.A[1])} + ${vs(f.A[2])}`, f.A[0] + f.A[1] + f.A[2], "One sloping side is missing."], [`2 × (${vs(f.A[0])} + ${vs(f.A[2])})`, 2 * (f.A[0] + f.A[2]), "The sloping sides aren’t in that sum."]]), { n:nOf(q) }), w:[LINE(`${WHO[bw]}: ${fx.h} = ${U(P)}`, { gate:"fix", ans:true })] });
    add("cnt", "Which would you use?", "Both sums are right now.", { ask:Object.assign(askD("Which way needs fewer lengths?", [[`${WHS[bw]}: ${N(fx.n)}, not ${N(mg.n)}`, Yes("fewer lengths, and fewer chances to slip. You do have to see the short cut first.")], [`${WHS[gw]}: she just adds`, `She has to know all ${N(mg.n)} lengths.`], ["They need the same number", `Ana needs ${N(mg.n)}. How many are in ${WHS[bw]} sum?`]], { n:3 }), {}), w:[LINE(`${WHO[gw]}: ${pl(mg.n, "length")}`, { gate:"cnt" }), LINE(`${WHO[bw]}: ${pl(fx.n, "length")}`, { gate:"cnt" })] });
    add("chk", "A way to check", "Two ways, and one answer.", { ask:askD("What is the best use of two different ways?", [["Do it one way, and check it the other", Yes("a slip in one won’t be in the other.")], ["Do it the same way twice", "You can make the same slip twice."], ["Take the answer that is bigger", "Bigger doesn’t mean right. Find the slip."]], { n:3 }) });
    add("live", EX, "Every length is covered. Uncover as few as you can.", liveD());
  }

  /* ---------------- tab 4 ---------------- */
  const CH = { 1:2, 2:0, 3:-2 }, chW = v => v === 0 ? "It stays the same" : `${N(Math.abs(v))} cm ${v > 0 ? "longer" : "shorter"}`, opW = k => k === 1 ? "1 side goes, and 3 new ones open up" : `${N(k)} sides go, and ${k === 3 ? "1 new one opens" : `${N(4 - k)} new ones open`} up`;
  const biteA = k => { const v = CH[k], O_ = [[chW(v), Yes(`${opW(k)}.`)]]; [0, 2, -2, -4, -1].filter(z => z !== v).slice(0, 3).forEach(z => O_.push([chW(z), z === -4 ? "It has 4 sides, but some of them were never on the edge." : `Count the pink square’s sides that are on the edge. There ${k === 1 ? "is" : "are"} ${N(k)}.`])); return O_; };
  function stepsNb(add, q, R, set){
    const P0 = R.Ps[0], T0 = R.Ts[0], nn = T0.size, bl = [...T0].filter(k => openC(T0, k) > 0).length, F = v => U(v);
    add("now", "Before the first bite", "Every square is 1 cm wide.", { ask:askD("How far is it round the edge?", numA(P0, nn === q.w * q.h ? `${EXS(`2 × (${q.w} + ${q.h})`)} = ${N(P0)}.` : "count the sides of the squares, not the squares.", [[bl, "That counts squares. A corner square has two sides on the edge."], [nn, "That is how many squares there are."], [P0 / 2, "That is half way round."], [P0 - 2, "Count the sides again, all the way round."]], F), { n:nOf(q) }), w:[LINE(`${pl(nn, "square")}, edge ${vs(P0)}`, { gate:"now" })] });
    q.B.forEach((k, i) => { const v = CH[R.op[i]]; add("b" + (i + 1), ["First bite", "Second bite", "Third bite"][i], `${pl(R.Ts[i].size, "square")}, and an edge of ${F(R.Ps[i])}.`, { ask:askD("Take the pink square. What happens to the edge?", biteA(R.op[i]), { n:nOf(q), ms:1700 }), w:[LINE(`${pl(R.Ts[i + 1].size, "square")}, edge ${vs(R.Ps[i + 1])}`, { gate:"b" + (i + 1), ans:i === 2 })] }); });
    add("rule", "Which bites make it longer?", "Think about the three bites.", { ask:askD("When does a bite make the edge longer?", [["When only 1 of its sides is on the edge", Yes("1 side goes, and 3 new ones open up.")], ["When it is a corner", "A corner has 2 sides on the edge. 2 go, and 2 new ones open up."], ["When 3 of its sides are on the edge", "Then 3 sides go, and only 1 new one opens up."], ["Every time", "The three bites did three different things."]], { n:nOf(q) }) });
    add("end", "Area and edge", `${pl(3, "square")} fewer than at the start.`, { ask:askD("The area went down with every bite. What about the edge?", [["It can go up, go down, or stay the same", Yes(`${N(P0)}, ${R.Ps.slice(1).map(v => N(v)).join(", ")}. A smaller area doesn’t mean a shorter edge.`)], ["It went down every time as well", `Look at the record: ${N(P0)}, then ${N(R.Ps[1])}.`], ["It never changes", `Look at the record: ${N(P0)}, ${R.Ps.slice(1).map(v => N(v)).join(", ")}.`]], { n:3 }) });
    add("live", EX, "Press a square on the edge to take it. The shape has to stay in one piece.", liveD());
  }
  const LTR = ["A", "B", "C", "D"];
  function stepsNp(add, q, R, set){
    const P0 = R.Ps[0], at = k => LTR[R.op.indexOf(k)], F = v => U(v), w = i => { const k = R.op[i]; return `${LTR[i]} has ${N(k)} ${k === 1 ? "side" : "sides"} on the edge. ${cap(opW(k))}.`; }, O_ = (k, yes) => [[at(k), Yes(yes)]].concat(LTR.filter((z, i) => R.op[i] !== k).map(z => [z, w(LTR.indexOf(z))]));
    add("now", "Before you bite", "Every square is 1 cm wide.", { ask:askD("How far is it round the edge?", numA(P0, "count the sides of the squares, not the squares.", [[[...R.Ts[0]].filter(k => openC(R.Ts[0], k) > 0).length, "That counts squares. Some of them have two or three sides on the edge."], [R.Ts[0].size, "That is how many squares there are."], [P0 - 2, "Count the sides again, all the way round."], [P0 + 2, "Count the sides again, all the way round."]], F), { n:4 }), w:[LINE(`${pl(R.Ts[0].size, "square")}, edge ${vs(P0)}`, { gate:"now" })] });
    add("wch", "Make it shorter", "Four squares are marked. You can take one.", { ask:Object.assign(askD("Which bite makes the edge shorter?", O_(3, "3 of its sides are on the edge. They all go, and 1 new one opens up."), { n:4 }), { keep:true }), w:[LINE(`Take ${at(3)}: edge ${vs(P0 - 2)}`, { gate:"wch" })] });
    add("wc2", "Make it longer", "The same shape again, with nothing taken.", { ask:Object.assign(askD("Which bite makes the edge longer?", O_(1, "only 1 of its sides is on the edge. It goes, and 3 new ones open up."), { n:4 }), { keep:true }), w:[LINE(`Take ${at(1)}: edge ${vs(P0 + 2)}`, { gate:"wc2" })] });
    add("jn", "Every join hides something", "One square on its own has 4 sides.", { ask:askD("Two squares are pushed together, side to side. How many sides do you lose?", numA(2, "one from each square, where they meet.", [[1, "Each of the squares loses one."], [4, "Only the two sides that touch are hidden."], [0, "Count them: 8 sides before, and 6 after."]].map(z => z[0] ? z : ["None", z[1]])), { n:4 }), w:[SENT("Edge: 4 for each square, less 2 for each join.", { gate:"jn" })] });
    add("big", "The longest edge", "Twelve squares, joined side to side.", { ask:askD("Which of these has the longest edge?", [["", "Yes: it has the fewest joins, only 11. Its edge is 26.", thumbC(blockC(12, 1))], ["", "17 joins hide 34 sides. Its edge is 14.", thumbC(blockC(4, 3))], ["", "16 joins hide 32 sides. Its edge is 16.", thumbC(blockC(6, 2))], ["", "14 joins hide 28 sides. Its edge is 20.", thumbC(ringC())]], { n:4 }) });
    add("live", EX, "Press a square on the edge to take it. The shape has to stay in one piece.", liveD());
  }
  const ringC = () => blockC(4, 4).filter(k => { const [x, y] = cXY(k); return x < 2 || y === 0 || y === 3; });   /* like a C: no hole, so there is only one edge */
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hits = []; G.HL = []; ({ rl:pRl, bk:pRl, rf:pRl, ct:pCt, cb:pCt, wm:pWm, er:pWm, nb:pNb, np:pNb })[S.q.kind](sp, k, b); return sp; }
  const SLATE = "#cbd5e1", PINKF = "#fce7f3", WCL = { A:"#0f766e", B:"#1d4ed8", C:"#b45309" }, WCF = { A:"#f0fdfa", B:"#eff6ff", C:"#fffbeb" };
  /* how many marks the sides of each class have: none when no other side is equal to them */
  const tkN = c => { const n = {}, m = {}; let k = 0; c.forEach(i => { n[i] = (n[i] || 0) + 1; }); Object.keys(n).sort().forEach(i => { m[i] = n[i] > 1 ? ++k : 0; }); return m; };
  /* a shape: o = { lab(i) → [words, how much of them shows, colour], off(i) how much of side i is gone, o, no marks } */
  function shapeE(sp, key, F, Z, P, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; const T = tkN(Z.c), n = P.length; fillE(sp, key + "f", F, P, { o:op, f:o.f });
    P.forEach((p, i) => { const l = o.lab ? o.lab(i) : null, c = Z.c[i], g = o.off ? o.off(i) : 0, a = F.P(p), z = F.P(P[(i + 1) % n]); if(g > .02) sp.push(lnS(key + "g" + i, a, z, COL.soft, { sw:2, dash:"5 5", o:op * g })); sideE(sp, key + i, a, z, { c:o.pale ? COL.soft : EL[c], n:T[c], h:l && l[0], ro:l ? l[1] : 0, hc:l && l[2] || ET[c], side:-1, o:op * (1 - g), no:o.no, sw:o.sw }); });
  }
  const cumL = (L, ord) => { const X = []; let x = 0; ord.forEach(i => { X[i] = x; x += L[i]; }); return X; }, rollT = (x, n) => { const v = x * n, i = Math.floor(v + 1e-9); return i >= n ? n : i + ease(v - i); };
  /* the pieces of the line, put together the quick way: their order, and the brackets under them [from, to, words] */
  function grpE(k, A, w){ const v = w || A.map(z => vs(z)), n = SHC[k].length, id = [...Array(n).keys()], nd = needZ(k); return nd === 1 ? { ord:id, br:[], all:`${n} × ${v[0]}` } : k === "itri" ? { ord:id, br:[[1, 3, `2 × ${v[1]}`]] } : k === "itrap" ? { ord:[0, 2, 1, 3], br:[[2, 4, `2 × ${v[1]}`]] } : nd === 2 ? { ord:id, br:[[0, 2, `${v[0]} + ${v[1]}`], [2, 4, `${v[k === "kite" ? 1 : 0]} + ${v[k === "kite" ? 0 : 1]}`]] } : { ord:id, br:[] }; }
  const GX = { rect:"2(~a~ + ~b~)", para:"2(~a~ + ~b~)", kite:"2(~a~ + ~b~)", itri:"~a~ + 2~b~", itrap:"~a~ + ~c~ + 2~b~" };   /* for every one */
  const LET = ["~a~", "~b~", "~c~", "~d~"], PNK = ET[3];
  /* the ground, and where things lie under it */
  function grdE(sp, F, b, o){ const y = F.Y(0) + elw() / 2 + 1; sp.push(lnS("grd", [b.x, y], [b.x + b.w, y], COL.line, { sw:2, o:o == null ? 1 : o, z:0 })); const sw = Math.max(8, G.u * .55); return { y, sw, yc:y + 2 + sw / 2, y1:y + 2 + sw + G.u * 1.5, y2:y + 2 + sw + G.u * 3.9 }; }
  const camR = (b, B) => { const u = G.u; return frE(b, B, { l:u * .9, r:u * .9, t:u * 1.2, b:u * 6.4, foot:.4 }); };
  /* a length inside the shape that isn’t on its edge */
  function innE(sp, F, q, Z, o){ if(!q.ht || o <= .02) return; const u = G.u, P = Z.P, a = q.sh === "kite" ? P[0] : [P[3][0], 0], z = q.sh === "kite" ? P[2] : P[3], p = F.P(a), r = F.P(z), g = u * .7; sp.push(lnS("ht", p, r, COL.line, { sw:2, dash:"6 5", o, z:2 })); if(q.sh !== "kite") sp.push(rawS("htr", `<path d="M${f1(p[0] + g)} ${f1(p[1] - elw() / 2)}V${f1(p[1] - g - elw() / 2)}H${f1(p[0])}" stroke="${COL.line}" stroke-width="1.8" fill="none"/>`, { o, z:2 })); const d = unit2(p, r), fs = u * 1.08, h = U_(q.ht), w = txW(h, fs) / 2, at = (t, s) => { const m = lerp2(p, r, t); return { x:m[0] - d[1] * s * (w + u * .5) * (Math.abs(d[1]) > .3 ? 1 : 0), y:m[1] + d[0] * s * (Math.abs(d[1]) > .3 ? 0 : u) + fs * .35 }; }, A = [at(.5, -1), at(.42, 1), at(.62, -1), at(.62, 1)]; sp.push(txS("htt", A[0].x, A[0].y, h, { fs, c:COL.line, alts:A.slice(1), pri:4, o })); }
  const U_ = (v, w) => `${vs(v)} ${w || S.q.un || "cm"}`;

  /* ---------------- tab 1 ---------------- */
  const spanR = (Z, x0) => { const B = rollB(Z); return x0 ? Object.assign({}, B, { x0:B.x0 + x0, x1:B.x1 + x0 }) : B; };
  function pRl(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLv1(sp, b, L); const at = i => G.card ? 0 : rv(k, i), bk = q.kind === "bk", rf = q.kind === "rf", Z = R.Z, n = R.n, P = R.P, F1 = camR(b, rf ? uni(spanR(Z), spanR(R.Z2)) : spanR(Z)), F0 = bk || rf && !G.card && k > IDX.roll ? F1 : frE(b, bndP(Z.P), { l:u * 3.6, r:u * 3.6, t:u * 2.4, b:u * 3 });
    const rp = G.card ? 0 : pg(k, "roll", 0, 1), cam = bk ? 1 : seg(rp, 0, .12), F = mixE(F0, F1, ease(cam)), t = rollT(seg(rp, .13, 1), n), D = grdE(sp, F, b), fl = 1 - seg(rp, .02, .12);
    /* numbers on the shape while it stands still */
    const nd = R.need, M = measured(q, R), oi = askI(q, R), nv = at("need"), ov = at("oth"), sv = at("side"), T_ = v => U_(v), lab = i => { const c = Z.c[i], v = q.A[c]; if(rf) return [T_(v), fl]; if(bk) return c === q.u ? n > 4 && i ? null : sv > .5 ? [T_(v), fl * seg(sv, .5, .8), PNK] : ["?", fl * (1 - seg(sv, .2, .5)), PNK] : [T_(v), fl]; if(nd === n || M.includes(i)) return [T_(v), nv * fl]; if(!G.card && IDX.oth != null && k >= IDX.oth && i === oi) return ov > .5 ? [T_(v), fl * seg(ov, .5, .8), PNK] : ["?", fl * (1 - seg(ov, .2, .5)), PNK]; return [T_(v), ov * fl]; };
    const gone = rf ? i => clamp((t - i) / .3, 0, 1) : null, Pt = rollZ(Z, t); if(rp > 0) shapeE(sp, "gh", F, Z, Z.P, { pale:1, o:(rf ? .55 : .3) * seg(rp, .13, .22), sw:2, no:0 }); const ro = rf ? 1 - seg(t, n - .4, n) : 1; shapeE(sp, "s", F, Z, Pt, { lab, off:gone, o:ro }); innE(sp, F, q, Z, fl);
    /* the line */
    const TK = tkN(Z.c), gv = at("exp"), G0 = grpE(q.sh, q.A), gen = at("gen"), X0 = cumL(Z.L, [...Array(n).keys()]), lt = v => vs(v), txt = c => gen > .5 ? LET[c] : lt(q.A[c]); let br = [], tot = null, cut2 = 0;
    if(bk){
      const h = at("how"), pair = nd === 2 && q.sh !== "itri", Or = nd === 1 || pair ? [...Array(n).keys()] : [...Array(n).keys()].sort((a, c) => (Z.c[a] === q.u ? 1 : 0) - (Z.c[c] === q.u ? 1 : 0)), X1 = cumL(Z.L, Or), back_ = seg(rp, 0, .12), A = Z.L.map((l, i) => { const un = Z.c[i] === q.u; return { x:lerp(X1[i], X0[i], back_), l, c:un ? mixC(SLATE, EL[Z.c[i]], sv) : EL[Z.c[i]], h:un ? sv > .5 ? lt(l) : "?" : lt(l), hc:un ? PNK : ET[Z.c[i]], o:h, ho:h, up:Math.sin(Math.PI * back_) * (X1[i] > X0[i] + .01 ? u * 1.1 : 0) }; });
      linE(sp, "p0", F, D.yc, [{ x:0, l:P, c:SLATE, o:1 - h }], { sw:D.sw }); linE(sp, "p", F, D.yc, A, { sw:D.sw }); const m = Or.filter(i => Z.c[i] === q.u).length; if(pair) br = [[0, P / 2, lt(P / 2)], [P / 2, P, lt(P / 2)]].map(z => z.concat(h)); else if(nd > 1 && m > 1) br = [[X1[Or[n - m]], P, lt(m * q.A[q.u]), h * (1 - seg(rp, 0, .1))]]; tot = [U_(P), 1];
    } else {
      const X1 = cumL(Z.L, G0.ord); cut2 = rf ? at("side") : 0; const A = Z.L.map((l, i) => ({ x:lerp(X0[i], X1[i], rf ? 0 : gv), l, c:EL[Z.c[i]], h:txt(Z.c[i]), hc:ET[Z.c[i]], n:0, o:(t >= n ? 1 : clamp((t - i) / .3, 0, 1)) * (1 - cut2), up:Math.sin(Math.PI * gv) * (X1[i] < X0[i] - .01 ? u * 1.2 : 0) })); linE(sp, "p", F, D.yc, A, { sw:D.sw });
      const lg = gen > .5 ? grpE(q.sh, q.A, LET) : G0; if(!rf || k <= IDX.tot){ const o = rf ? 0 : seg(gv, .6, 1); br = lg.br.map(z => { const i = lg.ord[z[0]], j = lg.ord[z[1] - 1]; return [X1[i], X1[j] + Z.L[j], z[2], o]; }); }
      const vv = at(rf ? "tot" : "val"), s0 = nd === 1 && !rf ? (gv > .5 ? lg.all.replace(/(\d) × ~/, "$1~") : "?") : "?", s1 = nd === 1 && !rf && gen <= .5 ? `${lg.all} = ${U_(P)}` : gen > .5 && nd === 1 ? s0 : U_(P); tot = [gen > .5 ? GX[q.sh] || `${n}~a~` : vv > .5 ? s1 : s0, seg(rp, .93, 1)];
    }
    if(rf && cut2 > 0){ const m = R.m, t2 = rollT(pg(k, "bend", .06, 1), m), bd = IDX.bend != null && k >= IDX.bend; linE(sp, "m", F, D.yc, Array.from({ length:m }, (_, i) => ({ x:i * R.s, l:R.s, c:EL[0], h:lt(R.s), hc:ET[0], o:cut2 * (1 - (bd ? clamp((t2 - i) / .3, 0, 1) : 0)) })), { sw:D.sw }); if(bd){ const e = pg(k, "bend", 0, .06); shapeE(sp, "z", F, R.Z2, rollZ(R.Z2, t2), { off:i => 1 - clamp((t2 - i) / .3, 0, 1), o:e, no:seg(t2, m - .5, m) }); const o = pg(k, "bend", .93, 1), mid = Q => { const B = bndP(Q); return [(B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2]; }, c1 = F.P(mid(Z.P)), c2 = F.P(mid(rollZ(R.Z2, m))); [[c1, "c1"], [c2, "c2"]].forEach(([c, id]) => sp.push(txS(id, c[0], c[1] + u * .4, U_(P), { fs:u * 1.05, c:COL.ink, fix:true, own:true, o }))); } }
    br.forEach((z, i) => brkE(sp, "b" + i, F, D.y1, z[0], z[1], z[2], { o:z[3], c:COL.line })); if(tot) brkE(sp, "tt", F, br.length && !rf ? D.y2 : D.y1, 0, P, tot[0], { o:tot[1], c:tot[0] === "?" ? PNK : COL.ans, fs:u * 1.2 });
  }
  /* Explore: a shape that can be changed, and rolled */
  const KS = ["rect", "rhom", "para", "kite", "itri", "itrap", "trap", "reg5", "reg6", "reg8"], CN = ["Amber", "Blue", "Teal", "Pink"], A0 = { rect:[8, 5], rhom:[6], para:[8, 5], kite:[5, 8], itri:[6, 7], itrap:[10, 5, 6], trap:[9, 5, 6, 4], reg5:[5], reg6:[5], reg8:[4] }, LO1 = 2, HI1 = 14;
  const ang0 = k => k === "rhom" ? 65 : k === "para" ? 60 : k === "kite" ? 100 : 0, stepU = (V, v) => V.find(z => z >= v - 1e-6) || V[V.length - 1];
  function boxR(Z){ const B = rollB(Z); return { x0:Math.min(-1, B.x0), x1:stepU([26, 34, 44, 56, 70, 90, 120], B.x1), y0:0, y1:stepU([6, 8, 11, 15, 20, 28, 36], B.y1) }; }
  function pLv1(sp, b, L){
    const u = G.u; if(L.g){ const Q = L.g, Z = SHP(Q.sh, Q.A, Q.ang), F = frE(b, bndP(Z.P), { l:u * 4, r:u * 4, t:u * 3, b:u * 3 }), on = Q.pick != null, seen = {}; shapeE(sp, "g", F, Z, Z.P, { lab:i => { const c = Z.c[i], f = !seen[c]; seen[c] = 1; return on && f ? [U_(Z.L[i], "cm"), 1] : null; } }); return; }
    const Z = SHP(L.k, L.A, L.ang), n = Z.P.length, F = camR(b, boxR(Z)), D = grdE(sp, F, b), t = L.t, P = perZ(Z), Q = rollZ(Z, t), X = cumL(Z.L, [...Array(n).keys()]); if(t > .01) shapeE(sp, "gh", F, Z, Z.P, { pale:1, o:.3, sw:2, no:0 });
    shapeE(sp, "s", F, Z, Q, { lab:i => t < .01 || t > n - .01 ? [vs(Z.L[i]), 1] : null }); linE(sp, "p", F, D.yc, Z.L.map((l, i) => ({ x:X[i], l, c:EL[Z.c[i]], h:vs(l), hc:ET[Z.c[i]], o:t >= n ? 1 : clamp((t - i) / .3, 0, 1) })), { sw:D.sw }); if(t >= n - .01) brkE(sp, "tt", F, D.y1, 0, P, U_(P, "cm"), { c:COL.ans, fs:u * 1.2 });
    if(S.go) return; if(t < .01 && (L.k === "rhom" || L.k === "para")){ const p = F.P(Z.P[3]); sp.push(hdlS("ln", p, EL[1], u * .5)); G.HL.push({ F, one:p, set:(x, y) => { L.ang = clamp(Math.round(Math.atan2(Math.max(.01, y), x) * 180 / Math.PI), 25, 155); } }); }
    /* the shape itself: push it along */
    const c = bndP(Q), m = F.P([(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2]); G.HL.push({ F, one:m, any:1, box:[F.X(c.x0), F.Y(c.y1), F.X(c.x1), F.Y(c.y0)], roll:1, set:x => { L.t = tOf(Z, x - (L.gx || 0)); } });
  }
  /* how far it has turned when it has gone a distance x along the ground */
  const tOf = (Z, x) => { const n = Z.L.length; if(x <= 0) return 0; for(let i = 0; i < n; i++){ if(x < Z.L[i]) return i + x / Z.L[i]; x -= Z.L[i]; } return n; }, xOf = (Z, t) => { let x = 0; const n = Z.L.length; for(let i = 0; i < n; i++) x += Z.L[i] * clamp(t - i, 0, 1); return x; };

  /* ---------------- tab 2 ---------------- */
  const colO = s => s.o === "v" ? EV : s.o === "s" ? ELF : EH, tcO = s => s.o === "v" ? ET[1] : s.o === "s" ? PNK : ET[0], strG = () => G.u * .62, rectQ = (F, W, H, g) => [[F.X(0) - g, F.Y(0) + g], [F.X(W) + g, F.Y(0) + g], [F.X(W) + g, F.Y(H) - g], [F.X(0) - g, F.Y(H) - g]];
  const RC4 = (W, H) => [[[0, 0], [W, 0]], [[W, 0], [W, H]], [[W, H], [0, H]], [[0, H], [0, 0]]];
  /* the straight cut, bent round the corner: it keeps its length. t from 0 (straight) to 1 (along both sides) */
  function bendP(s, K, t){ const [a, z] = [s.p, s.q], u = s.gone[0], l = s.len, m = lerp2(a, z, u / l), C = lerp2(m, K, t), d0 = headA(a, z), d1 = headA(K, z), r = l - Math.hypot(C[0] - a[0], C[1] - a[1]); let da = d1 - d0; while(da > Math.PI) da -= 2 * Math.PI; while(da < -Math.PI) da += 2 * Math.PI; const g = d0 + da * t; return [a, C, [C[0] + Math.cos(g) * r, C[1] + Math.sin(g) * r]]; }
  /* the edge of a card. o = { push(s) 0–1, lab(s) → [words, how much, colour] | null, o, col(s), bend } */
  function edgeS(sp, key, F, Z, o){
    const op = o.o == null ? 1 : o.o; Z.S.forEach((s, i) => { const t = s.to ? o.push(s) : 0, p = s.to ? lerp2(s.p, s.to[0], t) : s.p, z = s.to ? lerp2(s.q, s.to[1], t) : s.q, nw = s.cut != null, c = o.col ? o.col(s, t) : nw ? s.left || s.o === "s" ? ELF : mixC(ELF, colO(s), t) : colO(s), l = o.lab ? o.lab(s, i) : null;
      if(s.o === "s" && o.bend > .01){ const B = bendP(s, o.K, o.bend).map(F.P); sp.push(plS(key + i, B, c, { sw:elw(), z:2, o:op })); if(l) sideE(sp, key + "n" + i, B[0], B[2], { c:"none", sw:.1, h:l[0], ro:l[1], hc:l[2], side:1, o:op }); return; }
      sideE(sp, key + i, F.P(p), F.P(z), { c, h:l && l[0], ro:l ? l[1] : 0, hc:l && l[2] || (nw && t < .5 ? PNK : tcO(s)), side:o.gap && o.gap(s) < 0 ? 1 : -1, o:op, z:nw ? 3 : 2, gap:o.gap ? Math.abs(o.gap(s)) : 0 }); });
  }
  /* width and height, outside the string */
  function whS(sp, F, W, H, o, w){ const u = G.u, g = strG() + u * .35, fs = u * 1.12; if(o <= .02) return; sp.push(txS("dW", F.X(W / 2), F.Y(0) + g + fs * .95, U_(W, w), { fs, c:ET[0], fix:true, own:true, o }), txS("dH", F.X(W) + g + 2, F.Y(H / 2) + fs * .35, U_(H, w), { fs, c:ET[1], fix:true, own:true, a:"start", o })); }
  const kOf = (q, c) => [[q.W, 0], [q.W, q.H], [0, q.H], [0, 0]][c.at];
  function pCt(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLv2(sp, b, L); const { W, H } = q, Z = R.Z, P = R.P, bx = R.bx, cb = q.kind === "cb", at = i => G.card || IDX[i] == null ? 0 : rv(k, i), mg = { l:u * 3.4, r:u * 5, t:u * 2.6, b:u * (cb ? 4.8 : 3.4) }, F0 = frE(b, { x0:0, x1:W, y0:0, y1:H }, mg);
    if(!G.card && IDX.what != null && k === IDX.what){ const w = R.w2 || (R.w2 = (z => ({ z, Z:cutZ(z) }))(whatOf(q, R).q2)), e = rv(k, "what"); cardS(sp, "w", F0, W, H, w.Z, { cut:1 }); ropeE(sp, "str", rectQ(F0, W, H, strG()), { shut:1 }); edgeS(sp, "we", F0, w.Z, { push:s => e, lab:s => s.cut != null ? [vs(s.len), 1] : null }); whS(sp, F0, W, H, 1); return; }
    /* the two lines, at the same scale as the card above them */
    const mx = Math.max(bx, P), s = Math.min((b.w - u * 1.6) / mx, (b.h - u * 11.4) / H), yE = b.y + b.h - u * 4.4 - Math.max(0, b.h - H * s - u * 11.4) / 2, yS = yE - u * 1.75, FL = frM(s, b.x + (b.w - mx * s) / 2, yE), FC = frM(s, b.x + (b.w - W * s) / 2 - u, yS - u * 4.7), vp = G.card ? 0 : pg(k, "val", 0, 1), F = mixE(F0, FC, ease(seg(vp, 0, .28))), fs_ = seg(vp, .25, .62), fe = seg(vp, .42, 1);
    const ci = G.card || cb && 0 ? 0 : cb ? 1 : pg(k, "cut", 0, .8), nt = q.tp === "nt" || q.tp === "mx" || cb, pu = cb ? at("box") : nt ? at("cut") : at("push"), sn = q.C.find(c => c.t === "s"), bend = sn ? at("push") * (1 - seg(vp, 0, .2)) : 0, cin = G.card && cb ? 1 : ci; cardS(sp, "c", F, W, H, Z, { cut:cin, bits:R.bits, R, off:cb });
    /* the string, and then straight */
    const g = strG(), Q = rectQ(F, W, H, g), sL = [W, H, W, H]; if(fs_ <= 0) ropeE(sp, "str", Q, { shut:1 }); else { let x = 0; sL.forEach((l, i) => { const p = Q[i], z = Q[(i + 1) % 4], d = unit2(p, z), p2 = [p[0] + d[0] * g, p[1] + d[1] * g], z2 = [z[0] - d[0] * g, z[1] - d[1] * g], r = flyE(p2, z2, FL.X(x), yS, ease(seg(fs_, i * .12, i * .12 + .6))); ropeE(sp, "str" + i, r, {}); x += l; }); }
    whS(sp, F, W, H, 1);
    const nw = Z.S.filter(z => z.cut != null), dv = at("dep"), xv = at("ext"), lab = z => { if(z.cut == null) return null; if(cb && z.left) return dv > .5 ? [vs(z.len), seg(dv, .5, .8)] : ["?", 1 - seg(dv, .2, .5)]; return [vs(z.len), seg(cin, .6, 1) * (1 - seg(vp, .3, .5))]; };
    /* the pieces, one after another along the line: round the rectangle first, then what is left over */
    if(fe <= 0) edgeS(sp, "e", F, Z, { push:() => pu, lab, o:cin, bend, K:sn ? kOf(q, sn) : null }); else { const Or = Z.S.map((z, i) => [z, i]).sort((A, B_) => rk(A[0]) - rk(B_[0]) || A[1] - B_[1]), n = Or.length; let x = 0; Or.forEach(([z, i], j) => { const e = ease(seg(fe, j / n * .45, j / n * .45 + .55)), a = F.P(z.to ? lerp2(z.p, z.to[0], pu) : z.p), c = F.P(z.to ? lerp2(z.q, z.to[1], pu) : z.q), r = flyE(a, c, FL.X(x), yE, e), lo = z.left || z.o === "s", col = lo ? ELF : colO(z); sp.push(lnS("e" + i, r[0], r[1], col, { sw:lerp(elw(), Math.max(8, u * .55), e), z:3 })); if(e > .9){ const w = z.len * s, fs = u, tw = txW(vs(z.len), fs); if(w > tw * .8) sp.push(txS("el" + i, FL.X(x + z.len / 2), yE + u * 1.45, vs(z.len), { fs, c:lo ? PNK : tcO(z), fix:true, own:true, o:seg(e, .9, 1) })); } if(j) sp.push(lnS("ec" + i, [FL.X(x), yE - u * .3], [FL.X(x), yE + u * .3], "#fff", { sw:1.8, z:4, o:e >= 1 ? 1 : 0 })); x += z.len; }); }
    if(!G.card && IDX.val != null && k >= IDX.val){ const o = seg(vp, .9, 1), v = cb ? 1 : at("val"); capS(sp, "strT", FL.X(bx / 2), yS - u * .75, `the string: ${U_(bx)}`, { c:ROPE, o, fs:u * .95 }); brkE(sp, "tot", FL, yE + u * 1.8, 0, P, v > .5 ? U_(P) : "?", { o, c:v > .5 ? COL.ans : PNK, fs:u * 1.2 }); const df = r6(P - bx); if(df < 0) sp.push(lnS("gap", [FL.X(P) + 3, yE], [FL.X(bx), yE], COL.muted, { sw:2, dash:"4 4", o:o })); }
    if(sn && at("push") > 0 && vp < .2){ const z = nw[0], B = bendP(z, kOf(q, sn), 1), e = [z.q[0], z.q[1]], o = seg(at("push"), .8, 1) * (1 - seg(vp, 0, .15)), gl = r6(z.gone[0] + z.gone[1] - z.len); if(o > 0) sideE(sp, "gp", F.P(B[2]), F.P(e), { c:COL.muted, sw:2, dash:"4 4", h:`${vs(gl)} short`, hc:PNK, side:-1, o, z:3 }); }
    if(cb && !G.card){ const o = 1 - seg(vp, 0, .3); sp.push(txS("P", F.X(W / 2), F.Y(0) + u * 4.1, `the edge: ${U_(P)}`, { cls:"ui", fs:u * 1.02, c:COL.ink, fix:true, own:true, o })); }
  }
  const rk = z => z.left ? 9 : z.o === "s" ? 8 : z.s;
  /* the card: whole, with the cut marked, and then the bit comes out */
  function cardS(sp, key, F, W, H, Z, o){
    const u = G.u, c = o.cut; if(c < 1){ fillE(sp, key + "0", F, [[0, 0], [W, 0], [W, H], [0, H]], { o:1 - seg(c, .1, .3) }); RC4(W, H).forEach(([p, q], i) => sideE(sp, key + "r" + i, F.P(p), F.P(q), { c:i % 2 ? EV : EH, o:1 - seg(c, .2, .8) })); }
    if(c > 0) fillE(sp, key + "f", F, Z.P, { o:seg(c, 0, .1), c:COL.soft, sw:1.4 }); if(o.bits && c < 1) o.bits.forEach((B, i) => { const m = B.reduce((a, p) => [a[0] + p[0] / B.length, a[1] + p[1] / B.length], [0, 0]), dx = m[0] - W / 2, dy = m[1] - H / 2, h = Math.hypot(dx, dy) || 1, g = ease(seg(c, .1, 1)) * 2.6 * u / F.s, Q = B.map(p => [p[0] + dx / h * g, p[1] + dy / h * g]); fillE(sp, key + "b" + i, F, Q, { f:PINKF, c:ELF, sw:2, dash:"6 5", o:1 - seg(c, .45, 1), z:2 }); if(c <= 0){ const t = F.P(m); if(G.card || S.step <= 1) sp.push(txS(key + "x" + i, t[0], t[1] + u * .4, "cut", { cls:"ui", fs:Math.min(u, F.s * 1.1), c:PNK, own:true, fix:true, halo:false })); } });
  }
  function liveQ(L){ const { W, H } = L; return { W, H, C:[L.ty === "c" ? cS(1, [L.u], [L.v]) : L.ty === "s" ? { t:"s", at:1, u:L.u, v:L.v } : nS_(2, W - L.x0 - L.w, L.w, L.d)] }; }
  function pLv2(sp, b, L){
    const u = G.u, q = L.g ? L.g.q : liveQ(L), { W, H } = q, Z = cutZ(q), F = frE(b, { x0:0, x1:W, y0:0, y1:H }, { l:u * 3.4, r:u * 5, t:u * 2.6, b:u * 3.4 }), pu = L.g ? L.gp || 0 : L.pu, sn = q.C.find(c => c.t === "s"); cardS(sp, "c", F, W, H, Z, { cut:1 }); ropeE(sp, "str", rectQ(F, W, H, strG()), { shut:1 }); whS(sp, F, W, H, 1, "cm"); edgeS(sp, "e", F, Z, { push:() => pu, lab:s => s.cut != null && (!L.g || L.g.pick != null || q.C[0].t !== "s") ? [vs(s.len, 1), 1] : null, bend:sn ? pu : 0, K:sn ? kOf(q, sn) : null, gap:s => !L.g && L.ty === "n" && s.cut != null && s.o === "h" ? u * (L.d * F.s < u * 2.4 || L.w * F.s < u * 3.9 && L.d * F.s < u * 4 ? -.42 : .42) : 0 });   /* the number on the floor of a notch: clear of the dot, and under the line when the notch is small (2, 2, 2 side by side read as 222) */ if(L.g || S.go || pu > .01) return;
    const hd = (key, p, set) => { const c = F.P(p); sp.push(hdlS(key, c, ELF, u * .5)); G.HL.push({ F, one:c, set }); }, R_ = Math.round;
    if(L.ty === "c") hd("h0", [W - L.v, H - L.u], (x, y) => { L.v = clamp(R_(W - x), 1, W - 1); L.u = clamp(R_(H - y), 1, H - 1); }); else if(L.ty === "s"){ hd("h0", [W, H - L.u], (x, y) => { L.u = clamp(R_(H - y), 1, H - 1); }); hd("h1", [W - L.v, H], x => { L.v = clamp(R_(W - x), 1, W - 1); }); } else { hd("h0", [L.x0 + L.w / 2, H - L.d], (x, y) => { L.d = clamp(R_(H - y), 1, H - 1); L.x0 = clamp(R_(x - L.w / 2), 1, W - L.w - 1); }); hd("h1", [L.x0 + L.w, H], x => { L.w = clamp(R_(x) - L.x0, 1, W - L.x0 - 1); }); }
  }

  /* ---------------- tab 3 ---------------- */
  const fullS = (f, Z, o) => Z.S.some(s => s.on && s.o === o && s.len === (o === "h" ? f.W : f.H));
  const frFig = (b, f, Z) => { const u = G.u, ct = f.g === "cut", h = ct && !fullS(f, Z, "h"), v = ct && !fullS(f, Z, "v"); return frE(b, ct ? { x0:0, x1:f.W, y0:0, y1:f.H } : bndP(Z.P), { l:u * 3.4, r:u * (v ? 5 : 3.8), t:u * 2.3, b:u * (h ? 4.4 : 2.9), max:u * 5 }); };
  /* any figure with all its lengths. o = { push 0–1, hot 0–1 the walls left over, dim 0–1 the rectangle’s width and height, lab(i) } */
  function figE(sp, key, b, f, o){
    const u = G.u, Z = FZ(f), op = o.o == null ? 1 : o.o; if(op <= .01) return null; const ct = f.g === "cut", F = frFig(b, f, Z), n = ct && allEq(f) ? 1 : 0;
    if(!ct){ shapeE(sp, key, F, Z, Z.P, { lab:o.lab || (i => [vs(Z.L[i]), 1]), o:op }); return F; }
    fillE(sp, key + "f", F, Z.P, { o:op }); const p = o.push || 0; if(p > .02) sp.push(pgS(key + "r", [[0, 0], [f.W, 0], [f.W, f.H], [0, f.H]].map(F.P), { c:COL.soft, sw:1.8, dash:"6 5", o:op * p }));
    /* two walls close together are equal, so one number does for both */
    const no2 = new Set(); if(!o.lab) f.C.forEach((c, j) => { if(c.t !== "n" || c.w * F.s > u * 2.7) return; const w = Z.S.map((s, i) => s.left && s.cut === j ? i : -1).filter(i => i >= 0); if(w.length === 2) no2.add(w[1]); });
    Z.S.forEach((s, i) => { const t = s.to ? p : 0, a = s.to ? lerp2(s.p, s.to[0], t) : s.p, z = s.to ? lerp2(s.q, s.to[1], t) : s.q, l = o.lab ? o.lab(i) : no2.has(i) ? null : [vs(s.len), 1]; sideE(sp, key + i, F.P(a), F.P(z), { c:s.left && o.hot ? mixC(colO(s), ELF, o.hot) : colO(s), n, h:l && l[0], ro:l ? l[1] : 0, hc:l && l[2] || (s.left && o.hot > .5 ? PNK : tcO(s)), side:-1, o:op, z:s.to ? 3 : 2 }); });
    if(o.dim > .02){ const fs = u * 1.12, y = F.Y(0) + u * 2.3, x = F.X(f.W) + u * 2.7; if(!fullS(f, Z, "h")){ const d = dimP(F.X(0), F.X(f.W), y, 0); sp.push(rawS(key + "dw", d, { o:op * o.dim }), txS(key + "dwt", F.X(f.W / 2), y + fs * 1.05, vs(f.W), { fs, c:ET[0], fix:true, own:true, o:op * o.dim })); } if(!fullS(f, Z, "v")) sp.push(rawS(key + "dh", dimP(F.Y(f.H), F.Y(0), x, 1), { o:op * o.dim }), txS(key + "dht", x + u * .4, F.Y(f.H / 2) + fs * .35, vs(f.H), { fs, c:ET[1], a:"start", fix:true, own:true, o:op * o.dim })); }
    return F;
  }
  /* a width or a height, with an arrow at each end */
  const dimP = (a, z, c, v) => { const g = G.u * .32, P = (x, y) => v ? `${f1(y)} ${f1(x)}` : `${f1(x)} ${f1(y)}`; return `<path d="M${P(a + 2, c)}L${P(z - 2, c)}M${P(a + 2 + g, c - g)}L${P(a + 2, c)}L${P(a + 2 + g, c + g)}M${P(z - 2 - g, c - g)}L${P(z - 2, c)}L${P(z - 2 - g, c + g)}" stroke="${COL.muted}" stroke-width="1.8" fill="none"/>`; };
  /* what each person wrote. M = [{ w, h, r (what comes after), c }] */
  const rowH = () => G.u * 2.5;
  function waysS(sp, key, b, M, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .01) return; const rh = rowH(), nf = Math.max(u * 1.02, 11.5), nw = Math.max(...M.map(m => txW(WHO[m.w], nf, "ui"))) + u * 1.6, wd = M.map(m => Math.max(txW(m.h, 1), m.mx ? txW(m.mx, 1) : 0)), W = b.w - nw - u * 1.2, y0 = b.y + b.h - M.length * rh;
    M.forEach((m, i) => { const y = y0 + i * rh, fs = clamp(W / wd[i], 9.5, u * 1.3), c = WCL[m.w], x = b.x + nw; sp.push(rawS(key + "b" + i, `<rect x="${f1(b.x)}" y="${f1(y)}" width="${f1(b.w)}" height="${f1(rh - u * .35)}" rx="${f1(u * .5)}" fill="${m.bad ? "#fef2f2" : WCF[m.w]}" stroke="${m.bad ? COL.red : c}" stroke-width="${m.bad ? 2.2 : 1.4}"/><rect x="${f1(b.x)}" y="${f1(y)}" width="${f1(u * .45)}" height="${f1(rh - u * .35)}" rx="${f1(u * .22)}" fill="${c}"/>`, { o:op, z:0 }), txS(key + "n" + i, b.x + u * .9, y + (rh - u * .35) / 2 + nf * .35, WHO[m.w], { cls:"ui", fs:nf, c, a:"start", fix:true, own:true, halo:false, o:op })); sp.push(txS(key + "t" + i, x, y + (rh - u * .35) / 2 + fs * .35, m.h, { fs, c:COL.ink, a:"start", fix:true, own:true, halo:false, o:op })); });
  }
  const mut = h => h.replace(/(^|[+(] ?)(\d+) ×/g, "$1[m]$2 ×[/]");   /* how many times isn’t a length */
  function pWm(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLv3(sp, b, L); const at = i => G.card || IDX[i] == null ? 0 : rv(k, i), er = q.kind === "er", f = q.f, top = { x:b.x, y:b.y, w:b.w, h:b.h - 2 * rowH() - u * .4 }, cv = at("cnt"), B = q.ws.includes("B"), tie = q.ws[0] === "B", plus = f.g === "cut" && allEq(f);
    const hi = h => cv > .5 ? mut(h) : h, res = v => ` = ${vs(v)}`; if(er){
      const bw = q.bad, bv = at("bad"), wv = at("whr"), fx = at("fix"), wf = wayF(f, bw); figE(sp, "f", top, f, { push:B ? wv : 0, hot:B ? wv : 0, dim:B ? 1 : 0, lab:f.g === "shp" ? i => [vs(FZ(f).L[i]), 1, wv > .5 && i === 2 ? PNK : null] : null });
      waysS(sp, "w", b, q.ws.map((w, i) => { const m = R.M[i], bad = w === bw; return { w, h:bad && fx > .5 ? hi(wf.h) + res(wf.v) : (bad ? m.h : hi(m.h)) + res(m.v), bad:bad && bv > .5 && fx < .5, mx:bad ? wf.h + res(wf.v) : null }; })); return;
    }
    const cg = IDX.chg != null && k >= IDX.chg && !G.card ? pg(k, "chg", 0, .8) : 0, av = at("ans"), wv = at("whr"), cr = at("chg"); figE(sp, "f", top, f, { push:B ? wv : 0, dim:B ? (plus ? wv : 1) : 0, o:1 - seg(cg, .15, .55) });
    if(q.ws.includes("C") && wv > .02 && cg < .4) cntS(sp, top, f, wv * (1 - seg(cg, 0, .3)));
    if(cg > 0) figE(sp, "g", top, q.nx, { push:B ? cr : 0, hot:B ? cr : 0, dim:B ? 1 : 0, o:seg(cg, .3, .75) });
    waysS(sp, "w", b, q.ws.map((w, i) => { const m = R.M[i]; return { w, h:hi(m.h) + (av > .5 ? res(m.v) : ""), mx:m.h + res(m.v) }; }), { o:1 - seg(cg, .15, .55) });
    if(cg > 0) waysS(sp, "v", b, q.ws.map(w => { const n = wayF(q.nx, w), no = w === "C" ? "the sides aren’t all equal" : ""; return w === "A" ? { w, h:n.h + res(n.v) } : w === "B" ? { w, h:cr > .5 ? n.h + res(n.v) : `${boxH(q.nx)} ?`, mx:n.h + res(n.v) } : { w, h:cr > .5 ? tie ? "no: the sides aren’t all equal" : "no: no two sides are equal" : "?", mx:"no: the sides aren’t all equal" }; }), { o:seg(cg, .3, .75) });
  }
  /* counting the equal sides, or half way round */
  function cntS(sp, b, f, o){
    const u = G.u, Z = FZ(f), ct = f.g === "cut", F = frFig(b, f, Z), P = Z.P; if(allEq(f)){ const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); P.forEach((p, i) => { const z = P[(i + 1) % P.length], m = lerp2(p, z, .5), d = [z[0] - p[0], z[1] - p[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], g = u * .95 / F.s, t = seg(o, i / P.length * .7, i / P.length * .7 + .3), q = F.P([m[0] + n[0] * g, m[1] + n[1] * g]); if(t > 0) sp.push(txS("cn" + i, q[0], q[1] + u * .3, String(i + 1), { cls:"ui", fs:Math.max(u * .8, 10.6), c:COL.muted, fix:true, own:true, halo:false, o:t })); }); return; }
    const a = F.P(P[0]), z = F.P(P[2]); sp.push(lnS("hl", a, z, COL.muted, { sw:2, dash:"6 5", o }), dotS("ha", a, COL.ink, u * .34, { o }), dotS("hz", z, COL.ink, u * .34, { o })); const fs = Math.max(u * .92, 11), d = unit2(a, z), m = lerp2(a, z, .5), w = txW("half way", fs, "ui") / 2; sp.push(txS("ht_", m[0] + Math.abs(d[1]) * (w + u * .5), m[1] + Math.abs(d[0]) * u * 1.1 + fs * .35, "half way", { cls:"ui", fs, c:COL.muted, o, pri:2, alts:[{ x:m[0] - Math.abs(d[1]) * (w + u * .5), y:m[1] - Math.abs(d[0]) * u * 1.1 + fs * .35 }] }));
  }
  /* Perimeter golf: is the perimeter fixed by the lengths that are uncovered? */
  function rowsF(f){ const Z = FZ(f), n = lensF(f).length, A = [], z = () => Array(n).fill(0); if(f.g === "cut"){ const h = z(), v = z(); Z.S.forEach((s, i) => { if(s.o === "h") h[i] = Math.sign(s.q[0] - s.p[0]); else v[i] = Math.sign(s.q[1] - s.p[1]); }); A.push(h, v); if(allEq(f)) for(let i = 1; i < n; i++){ const r = z(); r[0] = 1; r[i] = -1; A.push(r); } } else Z.c.forEach((c, i) => { const j = Z.c.indexOf(c); if(j < i){ const r = z(); r[j] = 1; r[i] = -1; A.push(r); } }); return { n, A }; }
  function fixedP(f, un){
    const { n, A } = rowsF(f), M = A.concat(un.map(i => { const r = Array(n).fill(0); r[i] = 1; return r; })).map(r => r.slice()), T = Array(n).fill(1); let row = 0; for(let c = 0; c < n && row < M.length; c++){ let p = -1; for(let i = row; i < M.length; i++) if(Math.abs(M[i][c]) > 1e-9){ p = i; break; } if(p < 0) continue; [M[row], M[p]] = [M[p], M[row]]; const d = M[row][c]; for(let j = 0; j < n; j++) M[row][j] /= d; for(let i = 0; i < M.length; i++) if(i !== row && Math.abs(M[i][c]) > 1e-9){ const g = M[i][c]; for(let j = 0; j < n; j++) M[i][j] -= g * M[row][j]; } const g = T[c]; if(Math.abs(g) > 1e-9) for(let j = 0; j < n; j++) T[j] -= g * M[row][j]; row++; } return T.every(v => Math.abs(v) < 1e-7);
  }
  function parF(f){ const n = lensF(f).length, go = (s, m, A) => { if(!m) return fixedP(f, A) ? A : null; for(let i = s; i <= n - m; i++){ const r = go(i + 1, m - 1, A.concat(i)); if(r) return r; } return null; }; for(let m = 0; m <= n; m++){ const r = go(0, m, []); if(r) return r; } return null; }
  function pLv3(sp, b, L){
    const u = G.u, f = L.f, Z = FZ(f), ct = f.g === "cut", won = L.won, on = i => L.un.includes(i), F = figE(sp, "f", b, f, { push:won ? L.pu : 0, hot:won && ct ? L.pu : 0, dim:won && ct ? L.pu : 0, lab:i => on(i) ? [vs(lensF(f)[i]), 1] : won ? [vs(lensF(f)[i]), .45, COL.muted] : null }); if(won) return;
    /* every cover has its own place: outside its side if there is room, or just inside */
    const P = Z.P, n = P.length, r = Math.max(u * .82, 11), E = P.map((p, i) => [F.P(p), F.P(P[(i + 1) % n])]), C = []; E.forEach(([a, z], i) => { const d = unit2(a, z), g = r + elw() / 2 + 3; let best = null, bs = 1e9; [[.5, 1], [.34, 1], [.66, 1], [.5, -1], [.34, -1], [.66, -1]].forEach(([t, s], j) => { const m = lerp2(a, z, t), c = [m[0] - d[1] * g * s, m[1] + d[0] * g * s]; let v = j * .6; C.forEach(q => { const e = dist(q, c); if(e < 2 * r + 3) v += 100 * (2 * r + 3 - e); }); E.forEach(([p, q], k) => { if(k !== i && dSeg(c, p, q) < r + 2) v += 14; }); if(v < bs){ bs = v; best = c; } }); C.push(best); });
    P.forEach((p, i) => { if(on(i)) return; const [a, z] = E[i], c = C[i]; sp.push(rawS("q" + i, `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="#fff" stroke="${COL.line}" stroke-width="2"/><text x="${f1(c[0])}" y="${f1(c[1] + r * .42)}" font-size="${f1(r * 1.2)}" text-anchor="middle" class="ui" fill="${COL.line}">?</text>`, { z:4, keep:{ x0:c[0] - r, x1:c[0] + r, y0:c[1] - r, y1:c[1] + r } })); G.HL.push({ F, one:c, a, z, tap:() => { L.un.push(i); L.msg = null; } }); });
  }

  const CEF = "#fef3c7", CEG = "#fbbf24";
  /* ---------------- little pictures to choose from ---------------- */
  const THB = { rect:[9, 5.5], rhom:[6.5], para:[8, 5], kite:[5, 8], itri:[6, 7], itrap:[10, 5.4, 5], trap:[9, 5, 6, 4], reg5:[5], reg6:[4.4], etri:[8] }, THW = 120, THH = 76;
  function fitT(B){ const s = Math.min(86 / (B.x1 - B.x0), 50 / (B.y1 - B.y0)), ox = 65 - s * (B.x0 + B.x1) / 2, oy = 41 + s * (B.y0 + B.y1) / 2; return p => [ox + s * p[0], oy - s * p[1]]; }
  function thumbE(k){ const Z = SHP(k, THB[k], k === "kite" ? 110 : k === "rhom" ? 62 : 58), T = tkN(Z.c), f = fitT(bndP(Z.P)), Q = Z.P.map(f); let h = `<polygon points="${Q.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${CARD}" stroke="#334155" stroke-width="2.6" stroke-linejoin="round"/>`, d = ""; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], u = unit2(p, q), m = lerp2(p, q, .5), n = T[Z.c[i]]; for(let j = 0; j < n; j++){ const g = (j - (n - 1) / 2) * 4.2, x = m[0] + u[0] * g, y = m[1] + u[1] * g; d += `M${f1(x - u[1] * 5)} ${f1(y + u[0] * 5)}L${f1(x + u[1] * 5)} ${f1(y - u[0] * 5)}`; } }); return `<svg viewBox="0 0 ${THW} ${THH}" aria-hidden="true">${h}<path d="${d}" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`; }
  function thumbC(L){ const T = new Set(L), P = L.map(cXY), f = fitT({ x0:0, x1:Math.max(...P.map(p => p[0])) + 1, y0:0, y1:Math.max(...P.map(p => p[1])) + 1 }), s = f([1, 0])[0] - f([0, 0])[0]; return `<svg viewBox="0 0 ${THW} ${THH}" aria-hidden="true">${P.map(p => { const q = f([p[0], p[1] + 1]); return `<rect x="${f1(q[0])}" y="${f1(q[1])}" width="${f1(s)}" height="${f1(s)}" fill="${CEF}" stroke="${CEG}" stroke-width="1"/>`; }).join("")}<path d="${edgesC(T).map(e => { const a = f(e[0]), z = f(e[1]); return `M${f1(a[0])} ${f1(a[1])}L${f1(z[0])} ${f1(z[1])}`; }).join("")}" stroke="${EH}" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`; }

  /* ---------------- tab 4 ---------------- */
  function cellS(sp, key, F, T, o){ o = o || {}; let h = ""; T.forEach(k => { const [x, y] = cXY(k); h += `<rect x="${f1(F.X(x))}" y="${f1(F.Y(y + 1))}" width="${f1(F.s)}" height="${f1(F.s)}" fill="${o.f || CEF}" stroke="${CEG}" stroke-width="1.3"/>`; }); if(h) sp.push(rawS(key, h, { z:0, o:o.o == null ? 1 : o.o })); }
  const edI = s => s[0].join("_") + "a" + s[1].join("_");
  /* the edge, one centimetre at a time. e: how far it has gone from the edge of T0 to the edge of T1 */
  function edgC(sp, key, F, T0, T1, e, o){ const op = o && o.o != null ? o.o : 1, w = o && o.sw || Math.max(4, Math.min(G.u * .36, F.s * .16)), B = T1 ? new Set(edgesC(T1).map(edI)) : null, A = edgesC(T0), had = new Set(A.map(edI)), one = (s, c, z) => { const p = F.P(s[0]), q = F.P(s[1]), d = unit2(p, q), g = w * .72; sp.push(lnS(key + edI(s), [p[0] + d[0] * g, p[1] + d[1] * g], [q[0] - d[0] * g, q[1] - d[1] * g], c, { sw:w, o:op * z, z:2 })); }; A.forEach(s => one(s, EH, B && !B.has(edI(s)) ? 1 - seg(e, 0, .35) : 1)); if(T1 && e > 0) edgesC(T1).forEach(s => { if(!had.has(edI(s))) one(s, ELF, seg(e, .35, .8)); }); }
  /* one square on its way out */
  function liftS(sp, key, F, T, k, e, o){ const [x, y] = cXY(k), D = N4.filter(d => !T.has(cK(x + d[0], y + d[1]))), v = D.reduce((a, d) => [a[0] + d[0], a[1] + d[1]], [0, 0]), l = Math.hypot(...v) || 1, d = Math.hypot(...v) < .1 ? D[0] || [0, 1] : [v[0] / l, v[1] / l], g = ease(e) * 1.5, X = F.X(x + d[0] * g), Y = F.Y(y + 1 + d[1] * g), a = 1 - seg(e, .55, 1), t = o && o.t; if(a > .01) sp.push(rawS(key, `<rect x="${f1(X)}" y="${f1(Y)}" width="${f1(F.s)}" height="${f1(F.s)}" fill="#fbcfe8" stroke="${ELF}" stroke-width="2"/>${t ? `<text x="${f1(X + F.s / 2)}" y="${f1(Y + F.s / 2 + F.s * .19)}" font-size="${f1(F.s * .54)}" text-anchor="middle" class="ui" fill="#9d174d">${t}</text>` : ""}`, { z:e > 0 ? 3 : 1, o:a })); }
  const frC = (b, w, h) => { const u = G.u; return frE(b, { x0:0, x1:w, y0:0, y1:h }, { l:u * 2.4, r:u * 2.4, t:u * 2.4, b:u * 4.4, max:u * 5 }); }, sqN = n => `${n} ${n === 1 ? "square" : "squares"}`;
  function capC(sp, key, F, w, n, P, o){ const u = G.u, x = F.X(w / 2), y = F.Y(0) + u * 2, fs = Math.max(u * 1.2, 12.5); sp.push(txS(key + "p", x, y + fs * .5, `[m]edge[/] ${P}`, { cls:"ui", fs, c:P === "?" ? PNK : COL.ans, fix:true, own:true, o }), txS(key + "n", x, y + fs * 1.65, sqN(n), { cls:"ui", fs:fs * .84, c:COL.muted, fix:true, own:true, o })); }
  function pNb(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLv4(sp, b, L); const F = frC(b, q.w, q.h), at = i => G.card || IDX[i] == null ? 0 : rv(k, i), E = v => U_(v, "cm");
    if(q.kind === "nb"){
      if(!G.card && k >= IDX.end){ const nr = b.w < 480, n = 4, cw = nr ? b.w / 2 : b.w / n, ch = nr ? b.h / 2 : b.h; R.Ts.forEach((T, i) => { const bx = { x:b.x + (nr ? i % 2 : i) * cw, y:b.y + (nr ? Math.floor(i / 2) * ch : 0), w:cw, h:ch }, F_ = frE(bx, { x0:0, x1:q.w, y0:0, y1:q.h }, { l:u * .9, r:u * .9, t:u * .8, b:u * 4 }); cellS(sp, "c" + i, F_, T); edgC(sp, "d" + i, F_, T, null, 0, { sw:Math.max(3, F_.s * .13) }); const y = F_.Y(0) + u * 1.6, fs = Math.max(u * 1.05, 11.5); sp.push(txS("ep" + i, F_.X(q.w / 2), y + fs * .5, E(R.Ps[i]), { fs:fs * 1.15, c:COL.ans, fix:true, own:true }), txS("en" + i, F_.X(q.w / 2), y + fs * 1.7, sqN(T.size), { cls:"ui", fs:fs * .84, c:COL.muted, fix:true, own:true })); }); return; }
      let i = 0; if(!G.card) for(let j = 1; j <= 3; j++) if(k >= IDX["b" + j]) i = j; const j = i ? i - 1 : 0, e = i ? at("b" + i) : 0, T0 = R.Ts[j], T1 = i ? R.Ts[i] : null, pk = i ? q.B[j] : null, base = T1 ? T1 : T0; cellS(sp, "c", F, base); if(pk) liftS(sp, "lf" + i, F, T1, pk, e); edgC(sp, "e", F, T0, T1, e);
      const P = i && e > .5 ? R.Ps[i] : R.Ps[j]; if(!G.card) capC(sp, "cp", F, q.w, i && e > .5 ? T1.size : T0.size, i || at("now") > .5 ? E(P) : "?", 1); return;
    }
    if(!G.card && k >= IDX.jn){ const j = at("jn"), g = lerp(.9, 0, ease(j)), F2 = frE(b, { x0:0, x1:2.9, y0:0, y1:1 }, { l:u * 2, r:u * 2, t:u * 2, b:u * 5, max:u * 8 }), hid = 1 - seg(j, .8, 1); [0, 1].forEach(i => { const x0 = i ? 1.45 + g / 2 : .45 - g / 2, FX = frM(F2.s, F2.ox + x0 * F2.s, F2.oy); cellS(sp, "j" + i, FX, ["0,0"]); sidesC("0,0").forEach((s, t) => { const inn = i ? t === 3 : t === 1, p = FX.P(s[0]), z = FX.P(s[1]), d = unit2(p, z), w = Math.max(5, u * .42); sp.push(lnS(`js${i}${t}`, [p[0] + d[0] * w, p[1] + d[1] * w], [z[0] - d[0] * w, z[1] - d[1] * w], inn ? ELF : EH, { sw:w, o:inn ? hid : 1, z:2 })); }); }); const fs = Math.max(u * 1.2, 12.5); sp.push(txS("jt", b.x + b.w / 2, F2.Y(0) + u * 2.6, j > .5 ? `${2 * 4} − 2 = 6` : `4 + 4 = 8`, { fs:fs * 1.1, c:COL.ink, fix:true, own:true })); return; }
    const T = R.Ts[0], s = R.op.indexOf(3), g = R.op.indexOf(1), a = !G.card && isS(k, "wch") ? at("wch") : 0, c = !G.card && isS(k, "wc2") ? at("wc2") : 0, i = c > 0 || !G.card && isS(k, "wc2") ? g : s, e = Math.max(a, c), pk = e > 0 ? q.M[i] : null, T1 = pk ? lessC(T, pk) : null; cellS(sp, "c", F, T1 || T); edgC(sp, "e", F, T, T1, e); q.M.forEach((m, z) => { if(!G.card && k < IDX.wch) return; if(m === pk) liftS(sp, "mk" + z, F, T1, m, e, { t:LTR[z] }); else liftS(sp, "mk" + z, F, T, m, 0, { t:LTR[z] }); }); if(!G.card) capC(sp, "cp", F, q.w, e > .5 ? T.size - 1 : T.size, at("now") > .5 ? E(e > .5 ? perC(T1) : R.Ps[0]) : "?", 1);
  }
  function pLv4(sp, b, L){
    const V = L.g || L, T = new Set(V.T), F = frC(b, V.w, V.h), u = G.u; { let h = ""; for(let y = 0; y < V.h; y++) for(let x = 0; x < V.w; x++) h += `<rect x="${f1(F.X(x))}" y="${f1(F.Y(y + 1))}" width="${f1(F.s)}" height="${f1(F.s)}" fill="none" stroke="#e2e8f0" stroke-width="1.2" stroke-dasharray="4 4"/>`; sp.push(rawS("bg", h, { z:0 })); } cellS(sp, "c", F, T); edgC(sp, "e", F, T, null, 0); capC(sp, "cp", F, V.w, T.size, U_(perC(T), "cm"), 1);
    const last = V.last && !T.has(V.last) ? cXY(V.last) : null; if(last) sp.push(rawS("ls", `<rect x="${f1(F.X(last[0]) + 3)}" y="${f1(F.Y(last[1] + 1) + 3)}" width="${f1(F.s - 6)}" height="${f1(F.s - 6)}" rx="4" fill="none" stroke="${ELF}" stroke-width="2" stroke-dasharray="5 4"/>`, { z:1 })); if(L.g && (!L.g.left || L.g.wait)) return;
    T.forEach(k => { const [x, y] = cXY(k), c = F.P([x + .5, y + .5]); G.HL.push({ F, one:c, r:F.s / 2, k, tap:() => biteL(L, k) }); });
  }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, big = h => `<div class="num bigQ">${h}</div>`, u = q.un || "cm";
    if(K === "rl"){ const c = q.cx != null ? CTX[q.sh][q.cx] : null; return { t:"Roll it out", s:c ? "Its edge, as one straight line" : `${cap(anN(SHN[q.sh]))}`, slot:T(c ? `${c[0]} ${c[1]}` : "How far is it round the edge? And how few of its sides do you need to measure?"), fig:cardFig(400, 200, 12) }; }
    if(K === "bk"){ const o = q.A.map((v, i) => [v, i]).filter(z => z[1] !== q.u), one = R.need === 1; return { t:"Work backwards", s:cap(anN(SHN[q.sh])), slot:T(`The perimeter is ${U(R.P, u)}. ${one ? "How long is each side?" : `You know ${o.length > 1 ? "some of the sides" : "one of the lengths"}. What is the one you don’t know?`}`), fig:cardFig(400, 216, 12) }; }
    if(K === "rf") return { t:"One wire, two shapes", s:`${cap(anN(SHN[q.sh]))}, and then ${anN(SHN[q.to])}`, slot:T(`${cap(anN(SHN[q.sh]))} is made from one piece of wire. The same wire is pulled straight, and bent into ${anN(SHN[q.to])}. How long is each side?`), fig:cardFig(400, 190, 12) };
    if(K === "ct"){ const n = q.C.length; return { t:"Will the string still fit?", s:`${anA(q.W)} ${N(q.W)} by ${N(q.H)} card`, slot:T(`A string goes round the card exactly once. Then ${n > 1 ? "the marked pieces are" : "the marked piece is"} cut out. Will the string be too long, too short, or just right?`), fig:cardFig(400, 215, 12) }; }
    if(K === "cb") return { t:"How deep is the notch?", s:"Work backwards", slot:T(`${anA(q.W)} ${N(q.W)} by ${N(q.H)} card has a notch cut into it. All the way round its edge is ${U(R.P)}. How deep is the notch?`), fig:cardFig(400, 230, 12) };
    if(K === "wm") return { t:"Which way is quicker?", s:"One shape, and two ways to find its perimeter", slot:T(`${WHO[q.ws[0]]} and ${WHO[q.ws[1]]} both want the perimeter. Lengths are in centimetres.`), fig:cardFig(430, 270, 12) };
    if(K === "er") return { t:"They don’t agree", s:"One shape, two ways, and two answers", slot:T(`${WHO[q.ws[0]]} and ${WHO[q.ws[1]]} both want the perimeter. One of them has made a mistake. Lengths are in centimetres.`), fig:cardFig(430, 270, 12) };
    if(K === "nb") return { t:"Nibble", s:"Every square is 1 cm wide", slot:T("Three squares will be taken away, one at a time. Will the edge get longer, get shorter, or stay the same?"), fig:cardFig(400, 220, 12) };
    return { t:"Nibble", s:"Every square is 1 cm wide", slot:T("One square is going to be taken. Which one would make the edge shorter? Which one would make it longer?"), fig:cardFig(400, 220, 12) };
  }
  const anA = n => /^(8|11|18)$/.test(String(n)) ? "An" : "A";

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const TEAM = { n:[0, 0], turn:0, on:false }, TN = ["Blue", "Orange"];
  const teamR = (now, n, w) => `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${now === i ? " now" : ""}">${w ? w[i] : TN[i]}<b>${(n || TEAM.n)[i]}</b></span>`).join("")}</div>`, strR = L => `<div class="strk"><span>in a row</span><b>${L.str}</b><span>best ${L.best}</span></div>`;
  const segB = (A, on) => `<div class="segB${A.length > 2 ? " three" : ""}" role="group">${A.map(([v, t, a]) => `<button type="button" data-act="${a || "mode"}" data-v="${v}" aria-pressed="${v === on}"${v === on ? ` class="on"` : ""}>${t}</button>`).join("")}</div>`, cnt2 = A => `<div class="cnt2">${A.map(([w, v]) => `<div><small>${w}</small><b>${v}</b></div>`).join("")}</div>`;
  const lvN = () => LEVS.includes(S.q.l) ? S.q.l : "mild";
  function firstLive(){
    const q = S.q; if(q.tab === 1){ const ok = q.un === "cm" && q.A.every(v => isInt(v) && v >= LO1 && v <= HI1); return { k:q.sh, A:(ok ? q.A : A0[q.sh] || [6]).slice(), ang:q.ang ? Math.round(q.ang) : ang0(q.sh), t:0, ch:null, g:null, str:0, best:0 }; }
    if(q.tab === 2){ const W = q.W, H = q.H, c = q.C[0]; return { W, H, ty:c.t === "s" ? "s" : c.t === "n" ? "n" : "c", u:clamp(3, 1, H - 1), v:clamp(4, 1, W - 1), x0:Math.max(1, Math.round(W / 2) - 2), w:3, d:clamp(3, 1, H - 1), pu:0, ch:null, g:null, str:0, best:0 }; }
    if(q.tab === 3){ const L = { str:0, best:0, n:0 }; golfNew(L); return L; }
    return { w:5, h:4, T:blockC(5, 4), hist:[], last:null, msg:null, ch:null, g:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = { key:qKey }; Object.assign(S.live, firstLive()); return S.live; }

  /* ---- tab 1 ---- */
  const clN = (Z, c) => Z.c.filter(i => i === c).length, exS = (k, A) => `${expR(k, A).h} = ${vs(expR(k, A).v)} cm`;
  function shapeCard(){
    const L = needLive(); if(L.g) return fewCard(L); const Z = SHP(L.k, L.A, L.ang), n = Z.P.length, c = L.ch, done = okCh(c, L), can = (i, d) => { const A = L.A.slice(); A[i] += d; return A[i] >= LO1 && A[i] <= HI1 && goodS(L.k, A); };
    return `${segB([["mk", "Change it"], ["qk", "How few?"]], "mk")}<div class="ovBtns shp"><button type="button" class="ovChip" data-act="shp" data-v="-1" aria-label="The shape before">‹</button><b>${cap(SHN[L.k])}</b><button type="button" class="ovChip" data-act="shp" data-v="1" aria-label="The next shape">›</button></div>${L.A.map((v, i) => `<div class="stepr"><span class="s${i}">${clN(Z, i) > 1 ? `${clN(Z, i)} ${CN[i].toLowerCase()} sides` : `${CN[i]} side`}</span><button type="button" data-act="len" data-v="${i}-1" aria-label="${CN[i]}: shorter"${can(i, -1) ? "" : " disabled"}>−</button><b>${v}</b><button type="button" data-act="len" data-v="${i}1" aria-label="${CN[i]}: longer"${can(i, 1) ? "" : " disabled"}>+</button></div>`).join("")}<div class="ovBtns two">${chip("roll", 1, "Roll it", " go", L.t >= n)}<button type="button" class="ovChip" data-act="back0" data-v="1"${L.t > 0 ? "" : " disabled"}>Roll it back</button></div>${vsay(L.t >= n ? EXS(exS(L.k, L.A)) : L.k === "rhom" || L.k === "para" ? "Drag the shape to roll it. Drag the blue dot to lean it over." : "Drag the shape to roll it.", L.t >= n ? "good" : "ask")}${chalB(L, c && c.h, done)}`;
  }
  function fewNew(L){ const l = lvN(), K = { sweet:["rect", "rhom", "para", "kite", "sq", "itri"], mild:["rhom", "para", "kite", "itri", "itrap", "reg6", "trap"], med:["rhom", "para", "kite", "itri", "itrap", "reg5", "trap", "trap"], spicy:["rhom", "kite", "itri", "itrap", "itrap", "reg8", "trap", "etri"] }[l], was = L.g ? L.g.sh : ""; const k = until(() => { const z = pick(K); return z === was ? null : z; }); L.g = { sh:k, A:lenS(k, "mild"), ang:angS(k), pick:null }; }
  function fewCard(L){
    const Q = L.g, r = String(needZ(Q.sh)), P = Q.pick, st = v => P == null ? "" : v === r ? " ok" : v === P ? " no" : "";
    return `${segB([["mk", "Change it"], ["qk", "How few?"]], "qk")}${TEAM.on ? teamR(P == null ? TEAM.turn : -1) : strR(L)}<div class="taskL">What is the fewest sides you could measure, to be sure of the perimeter?</div><div class="ovBtns two">${["1", "2", "3", "4"].map(v => chip("pk", v, v, st(v), P != null)).join("")}</div>${P == null ? `<div class="tryL">The marks show which sides are equal.</div>` : `${vsay(`${P === r ? "Yes" : "It is " + r}: ${low1(WHY1[r === "1" ? 1 : Q.sh])}`, P === r ? "good" : "ask")}<div class="ovBtns">${chip("nxt", 1, "Another shape", " go")}</div>`}`;
  }
  const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);
  function chals1(L){
    const mk = (k, l) => { const A = lenS(k, l || "mild"); return { k, A, P:perZ(SHP(k, A, 65)) }; }, P0 = perZ(SHP(L.k, L.A, L.ang)), per = Q => perZ(SHP(Q.k, Q.A, Q.ang)), nm = pick(["kite", "para", "rect", "itri", "itrap", "trap"]), Z = mk(nm), y = mk("para"), T4 = 4 * rnd(4, 10);
    return [() => ({ h:`Make ${anN(SHN[nm])} with a perimeter of ${N(Z.P)} cm.`, ok:Q => Q.k === nm && per(Q) === Z.P }), () => ({ h:`Make a shape that needs only one length, with a perimeter of ${N(T4)} cm.`, ok:Q => needZ(Q.k) === 1 && per(Q) === T4 }), () => P0 <= 40 ? { h:`Keep the perimeter at ${N(P0)} cm, but make a different shape.`, ok:Q => Q.k !== L.k0_ && per(Q) === P0, k0:L.k } : null, () => ({ h:`Make a parallelogram with a perimeter of ${N(y.P)} cm, and one side of ${N(y.A[0])} cm.`, ok:Q => Q.k === "para" && per(Q) === y.P && Q.A.includes(y.A[0]) }), () => { const t = mk("trap"); return { h:`Make a shape that needs all four lengths, with a perimeter of ${N(t.P)} cm.`, ok:Q => needZ(Q.k) === 4 && per(Q) === t.P }; }, () => { const t = mk("itrap"); return { h:`Make a shape that needs three lengths, with a perimeter of ${N(t.P)} cm.`, ok:Q => needZ(Q.k) === 3 && per(Q) === t.P }; }];
  }

  /* ---- tab 2 ---- */
  function cutCard(){
    const L = needLive(); if(L.g) return fitCard_(L); const Z = cutZ(liveQ(L)), d = r6(Z.per - Z.box), a = L.ty, c = L.ch, done = okCh(c, L), sg = d > 1e-6 ? `The string is ${N(d)} cm too short.` : d < -1e-6 ? `The string is ${isInt(d) ? "" : "about "}${N(Math.round(-d * 10) / 10)} cm too long.` : "The string is just right.";
    const S1 = a === "n" ? stepr("cw", "Wide", L.w, L.w <= 1, L.x0 + L.w >= L.W - 1) + stepr("cd", "Deep", L.d, L.d <= 1, L.d >= L.H - 1) : stepr("cv", "Across", L.v, L.v <= 1, L.v >= L.W - 1) + stepr("cu", "Down", L.u, L.u <= 1, L.u >= L.H - 1);
    return `${segB([["mk", "Move the cut"], ["qk", "Does it fit?"]], "mk")}${segB([["c", "Corner", "ty"], ["n", "Notch", "ty"], ["s", "Snip", "ty"]], a)}${S1}${cnt2([[isInt(Z.per) ? "Edge" : "Edge, about", `${vs(Z.per, 1)} cm`], ["Area", `${vs(Z.area, 1)} cm<sup>2</sup>`]])}${vsay(sg, Math.abs(d) < 1e-6 ? "good" : "ask")}<div class="ovBtns">${tog("pu", L.pu > .5, a === "s" ? "Bend it round the corner" : "Push it out")}</div>${chalB(L, c && c.h, done)}`;
  }
  function fitNew(L){ const l = lvN(), was = L.g ? OKC2(L.g.q) : "", q = until(() => { const z = mkCt(l === "spicy" ? "med" : l, pick({ sweet:["cn", "nt", "sn"], mild:["st", "tt", "nt", "sn", "cn"], med:["st", "tt", "nt", "e2", "sn"], spicy:["st", "tt", "e2", "mx", "sn"] }[l])); return !z || OKC2(z) === was && hf() < .6 ? null : z; }); L.gp = 0; L.g = { q, pick:null }; }
  const OKC2 = q => { const Z = cutZ(q); return Z.per > Z.box + 1e-6 ? "short" : Z.per < Z.box - 1e-6 ? "long" : "just"; };
  function fitCard_(L){
    const q = L.g.q, Z = cutZ(q), r = OKC2(q), P = L.g.pick, st = v => P == null ? "" : v === r ? " ok" : v === P ? " no" : "", d = r6(Math.abs(Z.per - Z.box)), W = r === "just" ? "every new piece pushes out to the string." : r === "short" ? `the walls are left over, ${N(d)} cm of them.` : `the snip is ${N(d)} cm shorter than going round the corner.`;
    return `${segB([["mk", "Move the cut"], ["qk", "Does it fit?"]], "qk")}${TEAM.on ? teamR(P == null ? TEAM.turn : -1) : strR(L)}<div class="taskL">The string used to fit the whole card exactly. What about now?</div><div class="ovBtns col">${chip("pk", "long", "Too long", st("long"), P != null)}${chip("pk", "just", "Just right", st("just"), P != null)}${chip("pk", "short", "Too short", st("short"), P != null)}</div>${P == null ? `<div class="tryL">Say it before you press.</div>` : `${vsay(`${P === r ? "Yes" : cap(CALLW[r])}: ${W}`, P === r ? "good" : "ask")}<div class="ovBtns">${chip("nxt", 1, "Another card", " go")}</div>`}`;
  }
  function chals2(L){
    const { W, H } = L, Z = Q => cutZ(liveQ(Q)), u = rnd(1, H - 2), v = rnd(2, W - 2), d = rnd(1, H - 2), w = rnd(2, Math.max(2, W - 4)), sn = [[3, 4], [4, 3], [6, 8], [8, 6]].filter(z => z[0] < H && z[1] < W), D = sn.length ? pick(sn) : null, gl = D ? D[0] + D[1] - Math.hypot(...D) : 0;
    return [() => ({ h:`Cut out ${N(u * v)} squares, and keep the string just right.`, ok:Q => Q.ty === "c" && Q.u * Q.v === u * v }), () => ({ h:`Make the string ${N(2 * d)} cm too short.`, ok:Q => same(Z(Q).per - Z(Q).box, 2 * d) }), () => D ? { h:`Make the string exactly ${N(gl)} cm too long.`, ok:Q => same(Z(Q).box - Z(Q).per, gl) } : null, () => ({ h:`Cut out ${N(w * d)} squares, and make the string ${N(2 * d)} cm too short.`, ok:Q => Q.ty === "n" && Q.w * Q.d === w * d && Q.d === d }), () => ({ h:"Cut away more than half of the card, and keep the string just right.", ok:Q => Q.ty === "c" && Q.u * Q.v > W * H / 2 })];
  }

  /* ---- tab 3 ---- */
  function golfNew(L){
    const l = lvN(), K = { sweet:["cn", "tt", "para", "rhom", "rect", "kite"], mild:["st", "tt", "kite", "itrap", "plus", "reg6", "itri"], med:["nt", "nt", "st", "plus", "itrap", "trap", "e2"], spicy:["mx", "e2", "nt", "st", "plus", "mx"] }[l], was = L.f ? L.t_ : ""; let f = null, t = "";
    let tr = 0; f = until(() => { if(tr++ % 150 === 0) do t = pick(K); while(t === was); if(t === "plus") return plusF(rnd(2, 5)); if(SHC[t]) return shpF(t, lenS(t, "mild"), angS(t)); const z = mkCt(l === "sweet" ? "mild" : "med", t), g = z && cutF(z.W, z.H, z.C); return g && FZ(g).S.every(s => s.len >= 2) ? g : null; }); L.t_ = t; L.f = f; L.un = []; L.won = false; L.pu = 0; L.msg = null; L.par = parF(f).length; L.n++;
  }
  function quickH(f){ if(f.g === "shp") return expR(f.sh, f.A).h; return allEq(f) ? wayF(f, "C").h : wayF(f, "B").h; }
  function golfCard(){
    const L = needLive(), k = L.un.length, P = perF(L.f), tr = TEAM.on ? teamR(L.won ? -1 : TEAM.turn) : ""; if(L.won) return `${tr}<div class="bigP sm">${EXS(quickH(L.f))}</div>${vsay(`Yes, that is enough: the perimeter is ${N(P)} cm.`, "good")}<div class="tryL">You uncovered ${N(k)}. ${k > L.par ? `It can be done with ${N(L.par)}.` : "Nobody can do it with fewer."}</div><div class="ovBtns">${chip("gnew", 1, "Another shape", " go")}</div>`;
    return `${tr}<div class="taskL">Perimeter golf</div><div class="tryL">Every length is covered. Press a question mark to uncover it. Stop as soon as you can be sure of the perimeter.${TEAM.on ? " One point for each one more than you needed. The lowest score wins." : ""}</div>${cnt2([["Uncovered", vs(k)], ["Sides", vs(lensF(L.f).length)]])}<div class="ovBtns">${chip("enough", 1, "That’s enough", " go", !k)}${chip("gnew", 1, "Skip")}</div>${L.msg ? vsay(L.msg, "ask") : ""}`;
  }

  /* ---- tab 4 ---- */
  const BN = 6, P16 = 16;
  function biteL(L, k){
    const V = L.g || L, T = new Set(V.T); if(L.g && (!V.left || V.wait)) return; if(!okC(T, k)){ L.msg = openC(T, k) === 0 ? "None of its sides is on the edge. Start from the outside." : T.size === 1 ? "That is the last one." : "That would leave it in two pieces."; return; } const d = 4 - 2 * openC(T, k), P = perC(T); V.T = [...lessC(T, k)]; V.last = k; L.msg = null; V.d = d;
    if(!L.g){ L.hist.push([k, P]); return; } V.left--; V.turn = 1 - V.turn; if(!V.left){ endVs(L); return; } if(!TEAM.on && V.turn === 1){ V.wait = true; const id = qKey; setTimeout(() => { if(qKey !== id || !S.live || S.live.g !== V || !V.wait) return; const c = cpuBite(V); V.wait = false; if(c){ V.T = [...lessC(new Set(V.T), c)]; V.last = c; V.d = null; V.left--; V.turn = 0; if(!V.left) endVs(L); } hintKey = ""; draw(); }, reduceMotion ? 30 : 750); }
  }
  function endVs(L){ const V = L.g, P = perC(new Set(V.T)); V.win = P > P16 ? 0 : P < P16 ? 1 : -1; if(TEAM.on && V.win >= 0) TEAM.n[V.win === 0 ? V.lg : 1 - V.lg]++; }
  /* how many bites ahead Short looks, and how often it just takes any square: a class can win at Sweet and Mild, and has to be careful later */
  const CPU = { sweet:[1, .5], mild:[1, .25], med:[2, .12], spicy:[3, 0] };
  function cpuBite(V){ const val = (T, n, lng) => { if(!n) return 0; let b = null; T.forEach(k => { if(!okC(T, k)) return; const r = 4 - 2 * openC(T, k) + val(lessC(T, k), n - 1, !lng); if(b == null || (lng ? r > b : r < b)) b = r; }); return b == null ? 0 : b; }; const T = new Set(V.T), [dp, rn] = CPU[lvN()], n = Math.min(dp, V.left); let best = [], bv = 1e9; if(hf() < rn) return pick([...T].filter(k => okC(T, k))); T.forEach(k => { if(!okC(T, k)) return; const r = 4 - 2 * openC(T, k) + val(lessC(T, k), n - 1, true); if(r < bv - 1e-9){ bv = r; best = [k]; } else if(r === bv) best.push(k); }); return best.length ? pick(best) : null; }
  function vsNew(L){ L.g = { T:blockC(4, 4), w:4, h:4, left:BN, turn:0, last:null, win:null, wait:false, lg:L.g && TEAM.on ? 1 - L.g.lg : 0 }; L.msg = null; }
  function nibCard(){
    const L = needLive(); if(L.g) return vsCard(L); const T = new Set(L.T), c = L.ch, done = okCh(c, L), z = L.hist[L.hist.length - 1], P = perC(T), d = z ? P - z[1] : null, all = [L.w * L.h, 2 * (L.w + L.h)];
    return `${segB([["fr", "Nibble"], ["vs", "Long v Short"]], "fr")}${cnt2([["Squares", `${T.size}`], ["Edge", `${P} cm`]])}${L.msg ? vsay(L.msg, "ask") : d == null ? `<div class="tryL">Press a square on the edge to take it. It started with ${N(all[0])} squares, and an edge of ${N(all[1])} cm.</div>` : vsay(d ? `${N(Math.abs(d))} cm ${d > 0 ? "longer" : "shorter"}.` : "The edge stayed the same.", d > 0 ? "good" : "ask")}<div class="ovBtns two">${chip("undo", 1, "Put it back", "", !z)}${chip("fresh", 1, "Start again", "", !z)}</div>${chalB(L, c && c.h, done)}`;
  }
  function vsCard(L){
    const V = L.g, P = perC(new Set(V.T)), over = !V.left, nm = TEAM.on ? ["Long", "Short"].map((z, i) => `${TN[i === 0 ? V.lg : 1 - V.lg]} is ${z}`) : ["You are Long", "The computer is Short"], s = segB([["fr", "Nibble"], ["vs", "Long v Short"]], "vs"), who = V.turn === 0 ? "Long" : "Short", tm = V.turn === 0 ? V.lg : 1 - V.lg;
    return `${s}${TEAM.on ? teamR(over ? -1 : tm) : ""}<div class="tryL">${over ? "" : `${nm[0]}, and want${TEAM.on ? "s" : ""} more than ${N(P16)} cm. ${nm[1]}, and wants less.`}</div>${cnt2([["Bites left", vs(V.left)], ["Edge", `${P} cm`]])}${L.msg ? vsay(L.msg, "ask") : over ? vsay(V.win < 0 ? `${N(P16)} cm, just as it started. It is a draw.` : `${N(P)} cm. ${V.win === 0 ? "Long" : "Short"} wins${TEAM.on ? `: ${TN[V.win === 0 ? V.lg : 1 - V.lg]}` : V.win === 0 ? ". That’s you" : ""}.`, V.win === 0 && !TEAM.on || TEAM.on ? "good" : "ask") : vsay(V.wait ? "Short is thinking…" : `${TEAM.on ? `${TN[tm]}, ` : ""}${TEAM.on ? who : "Long"} to bite.`, "ask")}<div class="ovBtns">${chip("vsn", 1, over ? "Play again" : "Start again", over ? " go" : "")}</div>`;
  }
  /* bites taken at random from the block: whatever they make can be made again */
  function chals4(L){
    const run = m => { let T = new Set(blockC(L.w, L.h)); for(let i = 0; i < m; i++){ const C = [...T].filter(k => okC(T, k)); T = lessC(T, pick(C)); } return [T.size, perC(T)]; }, n0 = L.w * L.h, P0 = 2 * (L.w + L.h), sz = Q => Q.T.length, pr = Q => perC(new Set(Q.T));
    return [() => { const m = rnd(3, 5), z = run(m); return { h:`Take exactly ${N(m)} squares, and make the edge ${N(z[1])} cm.`, ok:Q => sz(Q) === z[0] && pr(Q) === z[1] }; }, () => { const m = rnd(2, 4); return { h:`Take exactly ${N(m)} squares, and keep the edge at ${N(P0)} cm.`, ok:Q => sz(Q) === n0 - m && pr(Q) === P0 }; }, () => ({ h:`Make the edge ${N(P0 + 6)} cm, with as many squares left as you can.`, ok:Q => pr(Q) === P0 + 6 }), () => ({ h:`Leave ${N(10)} squares, with an edge of ${N(22)} cm.`, ok:Q => sz(Q) === 10 && pr(Q) === 22 }), () => ({ h:`Leave ${N(12)} squares, with the shortest edge you can. It can be ${N(14)} cm.`, ok:Q => sz(Q) === 12 && pr(Q) === 14 })];
  }

  const okCh = (c, L) => !!(c && c.ok(L));
  function newChal(L){ const F = { 1:chals1, 2:chals2, 4:chals4 }[S.q.tab]; if(!F) return null; L.k0_ = L.k; for(let i = 0; i < 80; i++){ const c = pick(F(L))(); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  function liveCard(){ const t = S.q.tab; return t === 1 ? shapeCard() : t === 2 ? cutCard() : t === 3 ? golfCard() : nibCard(); }

  /* ---------------- hands on the board ---------------- */
  const nearR = () => Math.max(G.u * 1.7, 26), inBx = (h, p) => h.box && p[0] > h.box[0] - 6 && p[0] < h.box[2] + 6 && p[1] > h.box[1] - 6 && p[1] < h.box[3] + 6;
  const pickH = p => { let b = null, d = 1e9; G.HL.forEach((h, i) => { if(h.any) return; const e = h.a ? Math.min(dist(h.one, p), dSeg(p, h.a, h.z) + 6) : h.r ? Math.max(Math.abs(h.one[0] - p[0]), Math.abs(h.one[1] - p[1])) : dist(h.one, p); if(e < d && e < (h.r || nearR())){ d = e; b = i; } }); if(b == null) G.HL.forEach((h, i) => { if(inBx(h, p)) b = i; }); return b; };
  function handDown(p){
    if(!liveOn() || S.go || !G.HL.length) return false; const i = pickH(p); if(i == null) return false; const h = G.HL[i]; if(h.tap){ h.tap(); hintKey = ""; draw(); return false; } if(h.roll){ const L = needLive(), Z = SHP(L.k, L.A, L.ang); L.gx = h.F.ix(p[0]) - xOf(Z, L.t); S.drag = { i, off:[0, 0], p, tap:false }; return true; } S.drag = { i, off:[h.one[0] - p[0], h.one[1] - p[1]], p, tap:true }; return true;
  }
  function handMove(p){ const D = S.drag; if(!D) return; const h = G.HL[D.i]; if(!h || !h.set) return; if(D.tap){ if(dist(D.p, p) < 4) return; D.tap = false; } h.set(h.F.ix(p[0] + D.off[0]), h.F.iy(p[1] + D.off[1])); }
  /* a shape let go part of the way through a side finishes that side */
  function handUp(){ const L = S.live; if(!L || S.q.tab !== 1 || L.g) return; if(!isInt(L.t)){ const t = Math.round(L.t); L.t = L.t; setTimeout(() => goLive({ t }, 260, () => { hintKey = ""; }), 0); } }
  function handOver(p){ if(!liveOn() || !G.HL.length) return ""; const i = pickH(p); return i == null ? "" : G.HL[i].tap ? "pointer" : "grab"; }

  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v, t = S.q.tab; if(S.go){ if(["roll", "back0", "pk", "nxt", "pu"].includes(act)) return; S.go = null; if(t === 1) L.t = Math.round(L.t || 0); if(t === 2) L.pu = Math.round(L.pu); } REST.clear();
    if(act === "mode"){ if(v === "qk"){ if(!L.g) t === 1 ? fewNew(L) : fitNew(L); } else if(v === "vs"){ if(!L.g) vsNew(L); } else { if(L.g) L.g = null; L.msg = null; } }
    else if(act === "shp"){ const i = (KS.indexOf(L.k) + d + KS.length) % KS.length; L.k = KS[L.k === "sq" ? 1 : L.k === "etri" ? 4 : i]; L.A = A0[L.k].slice(); L.ang = ang0(L.k); L.t = 0; }
    else if(act === "len"){ const i = +v[0]; const A = L.A.slice(), n = SHC[L.k].length; A[i] += +v.slice(1); if(A[i] >= LO1 && A[i] <= HI1 && goodS(L.k, A)) L.A = A; L.t = L.t >= n ? n : 0; }
    else if(act === "roll"){ const n = SHC[L.k].length; goLive({ t:n }, 620 * (n - L.t), () => { hintKey = ""; }); return; } else if(act === "back0"){ goLive({ t:0 }, 380 * L.t, () => { hintKey = ""; }); return; }
    else if(act === "ty"){ L.ty = v; L.pu = 0; } else if(act === "cu") L.u = clamp(L.u + d, 1, L.H - 1); else if(act === "cv") L.v = clamp(L.v + d, 1, L.W - 1); else if(act === "cd") L.d = clamp(L.d + d, 1, L.H - 1); else if(act === "cw"){ L.w = clamp(L.w + d, 1, L.W - 1 - L.x0); } else if(act === "pu"){ goLive({ pu:L.pu > .5 ? 0 : 1 }, 800, () => { hintKey = ""; }); return; }
    else if(act === "pk"){ const Q = L.g; if(!Q || Q.pick != null) return; Q.pick = v; const ok = v === (t === 1 ? String(needZ(Q.sh)) : OKC2(Q.q)); if(TEAM.on){ if(ok) TEAM.n[TEAM.turn]++; TEAM.turn = 1 - TEAM.turn; } else if(ok){ L.str++; L.best = Math.max(L.best, L.str); } else L.str = 0; if(t === 2){ L.gp = 0; goLive({ gp:1 }, 1100, () => { hintKey = ""; }); hintKey = ""; draw(); return; } }
    else if(act === "nxt"){ if(t === 1) fewNew(L); else fitNew(L); }
    else if(act === "enough"){ if(fixedP(L.f, L.un)){ L.won = true; L.msg = null; if(TEAM.on){ TEAM.n[TEAM.turn] += L.un.length - L.par; TEAM.turn = 1 - TEAM.turn; } L.pu = 0; if(L.f.g === "cut"){ goLive({ pu:1 }, 1100, () => { hintKey = ""; }); hintKey = ""; draw(); return; } } else L.msg = L.un.length < L.par ? "Not yet. There is still a side that could be any length." : "Not yet. You have some lengths that say the same thing. Which side can’t you be sure of?"; }
    else if(act === "gnew") golfNew(L); else if(act === "undo"){ const z = L.hist.pop(); if(z) L.T = L.T.concat(z[0]); L.last = null; L.msg = null; } else if(act === "fresh"){ L.T = blockC(L.w, L.h); L.hist = []; L.last = null; L.msg = null; } else if(act === "vsn") vsNew(L);
    else if(act === "chal") L.ch = newChal(L);
    hintKey = ""; draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get A0(){ return A0; },
      get BN(){ return BN; },
      get CALLW(){ return CALLW; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CEF(){ return CEF; },
      get CEG(){ return CEG; },
      get CH(){ return CH; },
      get CN(){ return CN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CPU(){ return CPU; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DV(){ return DV; },
      get EH(){ return EH; },
      get EL(){ return EL; },
      get ELF(){ return ELF; },
      get EQ(){ return EQ; },
      get ET(){ return ET; },
      get EV(){ return EV; },
      get EX(){ return EX; },
      get EXS(){ return EXS; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FZ(){ return FZ; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GX(){ return GX; },
      get HC(){ return HC; },
      get HI1(){ return HI1; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HP(){ return HP; },
      get IDX(){ return IDX; },
      get KD(){ return KD; },
      get KS(){ return KS; },
      get LASTR(){ return LASTR; },
      get LET(){ return LET; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LO1(){ return LO1; },
      get LTR(){ return LTR; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get N(){ return N; },
      get N4(){ return N4; },
      get NB(){ return NB; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OKC(){ return OKC; },
      get OKC2(){ return OKC2; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P16(){ return P16; },
      get PCN(){ return PCN; },
      get PINKF(){ return PINKF; },
      get PN(){ return PN; },
      get PNK(){ return PNK; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get RC4(){ return RC4; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get ROB(){ return ROB; },
      get ROPE(){ return ROPE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SHC(){ return SHC; },
      get SHN(){ return SHN; },
      get SHP(){ return SHP; },
      get SLATE(){ return SLATE; },
      get SNP(){ return SNP; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get THB(){ return THB; },
      get THH(){ return THH; },
      get THW(){ return THW; },
      get TN(){ return TN; },
      get TR(){ return TR; },
      get TW(){ return TW; },
      get U(){ return U; },
      get U_(){ return U_; },
      get VF(){ return VF; },
      get WCF(){ return WCF; },
      get WCL(){ return WCL; },
      get WHO(){ return WHO; },
      get WHS(){ return WHS; },
      get WHY1(){ return WHY1; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get addP(){ return addP; },
      get allEq(){ return allEq; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get anA(){ return anA; },
      get anN(){ return anN; },
      get ang0(){ return ang0; },
      get angS(){ return angS; },
      get areaP(){ return areaP; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askI(){ return askI; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get barP(){ return barP; },
      get bendP(){ return bendP; },
      get bitW(){ return bitW; },
      get biteA(){ return biteA; },
      get biteL(){ return biteL; },
      get bitsZ(){ return bitsZ; },
      get blend(){ return blend; },
      get blockC(){ return blockC; },
      get bndP(){ return bndP; },
      get boxAt(){ return boxAt; },
      get boxH(){ return boxH; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get brkE(){ return brkE; },
      get buildSteps(){ return buildSteps; },
      get cK(){ return cK; },
      get cS(){ return cS; },
      get cXY(){ return cXY; },
      get callA(){ return callA; },
      get calledBack(){ return calledBack; },
      get camR(){ return camR; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capC(){ return capC; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardWrap(){ return cardWrap; },
      get cellS(){ return cellS; },
      get chW(){ return chW; },
      get chalB(){ return chalB; },
      get chals1(){ return chals1; },
      get chals2(){ return chals2; },
      get chals4(){ return chals4; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clN(){ return clN; },
      get clamp(){ return clamp; },
      get cmF(){ return cmF; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt2(){ return cnt2; },
      get cntS(){ return cntS; },
      get colO(){ return colO; },
      get cpuBite(){ return cpuBite; },
      get cumL(){ return cumL; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutCard(){ return cutCard; },
      get cutF(){ return cutF; },
      get cutQ(){ return cutQ; },
      get cutZ(){ return cutZ; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dd4(){ return dd4; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get decoy(){ return decoy; },
      get depF(){ return depF; },
      get derive(){ return derive; },
      get dimP(){ return dimP; },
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
      get edI(){ return edI; },
      get edgC(){ return edgC; },
      get edgeS(){ return edgeS; },
      get edgesC(){ return edgesC; },
      get elw(){ return elw; },
      get endVs(){ return endVs; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exS(){ return exS; },
      get exact(){ return exact; },
      get expA(){ return expA; },
      get expR(){ return expR; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fewA(){ return fewA; },
      get fewCard(){ return fewCard; },
      get fewNew(){ return fewNew; },
      get figE(){ return figE; },
      get figN(){ return figN; },
      get fillE(){ return fillE; },
      get firstLive(){ return firstLive; },
      get fitCard_(){ return fitCard_; },
      get fitNew(){ return fitNew; },
      get fitT(){ return fitT; },
      get fixedP(){ return fixedP; },
      get flyE(){ return flyE; },
      get frC(){ return frC; },
      get frE(){ return frE; },
      get frFig(){ return frFig; },
      get frM(){ return frM; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fullS(){ return fullS; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get golfCard(){ return golfCard; },
      get golfNew(){ return golfNew; },
      get goodS(){ return goodS; },
      get grdE(){ return grdE; },
      get grows(){ return grows; },
      get grpE(){ return grpE; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashQ(){ return hashQ; },
      get hdlS(){ return hdlS; },
      get headA(){ return headA; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hyp(){ return hyp; },
      get idAt(){ return idAt; },
      get inBx(){ return inBx; },
      get innE(){ return innE; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isPl(){ return isPl; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get kfQ(){ return kfQ; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lenS(){ return lenS; },
      get lensF(){ return lensF; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lessC(){ return lessC; },
      get liftS(){ return liftS; },
      get linE(){ return linE; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveQ(){ return liveQ; },
      get lnS(){ return lnS; },
      get low1(){ return low1; },
      get lvN(){ return lvN; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get measured(){ return measured; },
      get met(){ return met; },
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
      get mkBk(){ return mkBk; },
      get mkCb(){ return mkCb; },
      get mkCt(){ return mkCt; },
      get mkEr(){ return mkEr; },
      get mkNb(){ return mkNb; },
      get mkNp(){ return mkNp; },
      get mkRf(){ return mkRf; },
      get mkRl(){ return mkRl; },
      get mkWm(){ return mkWm; },
      get money(){ return money; },
      get mut(){ return mut; },
      get mxH(){ return mxH; },
      get nOf(){ return nOf; },
      get nS_(){ return nS_; },
      get nbC(){ return nbC; },
      get nearR(){ return nearR; },
      get needLive(){ return needLive; },
      get needZ(){ return needZ; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newE(){ return newE; },
      get nibCard(){ return nibCard; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get notchIn(){ return notchIn; },
      get notsH(){ return notsH; },
      get numA(){ return numA; },
      get numV(){ return numV; },
      get numWalls(){ return numWalls; },
      get okC(){ return okC; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneC(){ return oneC; },
      get oneText(){ return oneText; },
      get opW(){ return opW; },
      get openC(){ return openC; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pCt(){ return pCt; },
      get pLv1(){ return pLv1; },
      get pLv2(){ return pLv2; },
      get pLv3(){ return pLv3; },
      get pLv4(){ return pLv4; },
      get pN(){ return pN; },
      get pNb(){ return pNb; },
      get pRl(){ return pRl; },
      get pWm(){ return pWm; },
      get parF(){ return parF; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get perC(){ return perC; },
      get perF(){ return perF; },
      get perZ(){ return perZ; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick2(){ return pick2; },
      get pickH(){ return pickH; },
      get pillS(){ return pillS; },
      get pl(){ return pl; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get plusF(){ return plusF; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get quickH(){ return quickH; },
      get r6(){ return r6; },
      get rad(){ return rad; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get rectQ(){ return rectQ; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringC(){ return ringC; },
      get ringS(){ return ringS; },
      get rk(){ return rk; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get rollB(){ return rollB; },
      get rollT(){ return rollT; },
      get rollZ(){ return rollZ; },
      get roomK(){ return roomK; },
      get ropeE(){ return ropeE; },
      get rotP(){ return rotP; },
      get roundP(){ return roundP; },
      get rowH(){ return rowH; },
      get rowsF(){ return rowsF; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sName(){ return sName; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shapeCard(){ return shapeCard; },
      get shapeE(){ return shapeE; },
      get shpF(){ return shpF; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideE(){ return sideE; },
      get sideW(){ return sideW; },
      get sidesC(){ return sidesC; },
      get signed(){ return signed; },
      get simpleP(){ return simpleP; },
      get smS(){ return smS; },
      get snapP(){ return snapP; },
      get spanR(){ return spanR; },
      get sqN(){ return sqN; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepU(){ return stepU; },
      get stepr(){ return stepr; },
      get stepsBk(){ return stepsBk; },
      get stepsCb(){ return stepsCb; },
      get stepsCt(){ return stepsCt; },
      get stepsEr(){ return stepsEr; },
      get stepsFor(){ return stepsFor; },
      get stepsNb(){ return stepsNb; },
      get stepsNp(){ return stepsNp; },
      get stepsRf(){ return stepsRf; },
      get stepsRl(){ return stepsRl; },
      get stepsWm(){ return stepsWm; },
      get stopLive(){ return stopLive; },
      get strG(){ return strG; },
      get strR(){ return strR; },
      get sum(){ return sum; },
      get sumH(){ return sumH; },
      get sumS(){ return sumS; },
      get tOf(){ return tOf; },
      get tabX(){ return tabX; },
      get tcO(){ return tcO; },
      get teamR(){ return teamR; },
      get thumbC(){ return thumbC; },
      get thumbE(){ return thumbE; },
      get ticks(){ return ticks; },
      get ticksS(){ return ticksS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tkN(){ return tkN; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsCard(){ return vsCard; },
      get vsNew(){ return vsNew; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayF(){ return wayF; },
      get waysS(){ return waysS; },
      get whS(){ return whS; },
      get whatOf(){ return whatOf; },
      get whichA(){ return whichA; },
      get whoH(){ return whoH; },
      get whoS(){ return whoS; },
      get wholeS(){ return wholeS; },
      get winOf(){ return winOf; },
      get wrongE(){ return wrongE; },
      get xOf(){ return xOf; },
      get yesE(){ return yesE; },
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
   CUTS AND METHODS. A perimeter from as few lengths as you can. A piece
   cut from a corner: push it out, and the edge is as long as before. A
   notch: two walls are left over. Two ways to the same answer.
   ===================================================================== */
const SHL = { sweet:[["kite", [5, 8], 100], ["rect", [9, 4]], ["rhom", [7], 70], ["para", [8, 5], 60], ["itri", [6, 8]], ["kite", [4, 7], 104], ["para", [10, 6], 65], ["itri", [8, 7]]],
  mild:[["itrap", [10, 5, 6]], ["reg6", [6]], ["kite", [6, 11], 100], ["itri", [9, 12]], ["itrap", [14, 6, 8]], ["reg5", [8]], ["para", [13, 8], 62], ["itrap", [12, 7, 6]]],
  medium:[["para", [9, 5], 53.13010235415598, 4], ["para", [14, 10], 53.13010235415598, 8], ["para", [11, 7.5], 53.13010235415598, 6], ["para", [12, 13], 67.38013505195957, 12], ["para", [8.5, 5], 53.13010235415598, 4]] };
const shM = (z, l, e) => Object.assign({ tab:1, l, kind:"rl", sh:z[0], A:z[1], un:"cm" }, z[2] ? { ang:z[2] } : {}, z[3] ? { ht:z[3] } : {}, e || {}), Lof = (k, A) => LK.SHC[k].map(c => A[c]), perS = (k, A) => r6(Lof(k, A).reduce((a, b) => a + b, 0));
/* the sum the quicker way */
function sumS(k, A){ const [a, b, c] = A; return k === "rect" || k === "para" || k === "kite" ? sumH(`2 × (${nP(a)} + ${nP(b)})`) : k === "itri" ? sumH(`${nP(a)} + 2 × ${nP(b)}`) : k === "itrap" ? sumH(`${nP(a)} + ${nP(c)} + 2 × ${nP(b)}`) : k === "trap" ? sumH(Lof(k, A).map(nP).join(" + ")) : sumH(`${LK.SHC[k].length} × ${nP(a)}`); }
/* ---------- how far round? ---------- */
function cmPer(level){
  const z = pick(SHL[level] || SHL.medium), [k, A, ang, ht] = z, P = perS(k, A), seen = r6([...new Set(LK.SHC[k])].reduce((a, c) => a + A[c], 0)), u = level === "medium" && half() ? "m" : "cm";
  return NUMQ(qwQ(shM(z, LVE[level], { un:u }), { cat:"cm-per", key:"pr" + k, q:`What is the perimeter of this ${shN(k)}?${ht ? "" : lowL(level) ? " Equal sides have the same marks." : ""}`, start:"oth", stop:"oth", land:"val", only:["oth", "roll", "exp", "val"], pic:shapeP(k, A, ang, { ht, u, nt:1 }), calc:false,
    why:() => `${CLm[k]}${ht ? `, and the ${U(ht, u)} height isn’t on the edge` : ""}: ${sumS(k, A)} = <b>${U(P, u)}</b>.` }),
    [lenF(P, [[seen, `${wordN(LK.SHC[k].length - new Set(LK.SHC[k]).size) === "one" ? "One side has" : "Some sides have"} no number on ${wordN(LK.SHC[k].length - new Set(LK.SHC[k]).size) === "one" ? "it" : "them"}, but you still have to walk along ${wordN(LK.SHC[k].length - new Set(LK.SHC[k]).size) === "one" ? "it" : "them"}.`], ht ? [r6(P + ht), "The dashed line is inside. Nobody walks along it to go round the edge."] : null, ht ? [r6(P + 2 * ht), "The dashed line is inside. Nobody walks along it to go round the edge."] : null, k === "rect" ? [A[0] * A[1], "That is how many squares cover it. How far is it round the edge?"] : null, ht ? [r6(A[0] * ht), "That is the area. How far is it round the edge?"] : null], { unit:u })]);
}
/* ---------- tap as few sides as you can ---------- */
function cmNeed(level){
  const z = pick(level === "sweet" ? [["rect", [9, 5]], ["rhom", [6], 68], ["kite", [5, 8], 100], ["para", [9, 6], 62], ["itri", [7, 9]]] : [["itrap", [11, 6, 6.5]], ["reg6", [5]], ["trap", [12, 6, 6, 5]], ["itri", [7, 9]], ["kite", [6, 10], 98]].filter(z => LK.goodS(z[0], z[1]) || /^reg/.test(z[0]))), [k, A, ang] = z, Z = LQ.shape(k, A, ang), C = LK.SHC[k], n = Math.max(...C) + 1, V = C.map(c => upTo(n).map(i => i === c ? 1 : 0)), m = fewest(V), cnt = C.map(c => C.filter(x => x === c).length), many = [...new Set(C.filter((x, j) => cnt[j] > 1))];
  const G = edgePk(Z.E, Z.E.map((e, i) => [e, `side ${i + 1}`]), { W:300, H:210, tk:C.map((c, i) => cnt[i] > 1 ? many.indexOf(c) + 1 : 0), ra:k === "rect" ? Z.P.map((p, i) => [p, Z.P[(i + 1) % 4], Z.P[(i + 3) % 4]]) : [] });
  return PKQ({ cat:"cm-need", key:"nd" + k, q:`You have a ruler, and this ${shN(k)}. Tap <b>as few sides as you can</b>, so that measuring them is enough to find the perimeter.`, why:() => `${CLm[k]}, so ${wordN(m.length)} ${m.length === 1 ? "side is" : "sides are"} enough.` },
    { G, sol:m, what:["side", "sides"], how:"Tap a side. Tap it again to take it back.", uniq:false, none:"Tap a side first.", chk:on => { const ok = settles(V, on); if(ok && on.length === m.length) return true; if(ok) return { nudge:`That is enough to find it. Can you do it with fewer than ${wordN(on.length)}?` }; const c = [...new Set(on.map(i => C[i]))], r = C.filter(x => !c.includes(x)).length; return `${r === 1 ? "One side isn’t" : `${cap(wordN(r))} sides aren’t`} the same length as ${on.length === 1 ? "the one" : "any of the ones"} you measured.`; } });
}
/* the same for a shape with a piece cut out: which lengths can't you do without? */
const CUTS = { corner:() => ({ W:rnd(9, 13), H:rnd(6, 8), C:[{ t:"c", at:1, u:[rnd(2, 4)], v:[rnd(2, 3)] }] }), steps:() => { const a = rnd(2, 3), b = rnd(2, 3); return { W:rnd(11, 14), H:rnd(7, 9), C:[{ t:"c", at:1, u:[a, b], v:[rnd(2, 3), 2] }] }; }, two:() => ({ W:rnd(12, 14), H:rnd(7, 9), C:[{ t:"c", at:1, u:[rnd(2, 3)], v:[rnd(2, 3)] }, { t:"c", at:2, u:[rnd(2, 3)], v:[rnd(2, 4)] }] }),
  notch:() => { const w = rnd(3, 5), p = rnd(3, 4), W = p + w + rnd(3, 5); return { W, H:rnd(7, 9), C:[{ t:"n", at:2, p, w, d:rnd(2, 4) }] }; }, mix:() => { const w = rnd(3, 4), v = rnd(2, 3), p = v + rnd(2, 3), W = p + w + rnd(2, 4); return { W, H:rnd(8, 9), C:[{ t:"c", at:1, u:[rnd(3, 5)], v:[v] }, { t:"n", at:2, p, w, d:rnd(3, 4) }] }; } };
const cutM = (q, tp, l, e) => Object.assign({ tab:2, l, kind:"ct", tp, un:"cm" }, q, e || {});
/* which edges stand for which unknown lengths: across (even sides) and up */
function cutF(q){ const Z = LK.cutZ(q), S_ = Z.S, X = { 0:[1, 0], 1:[0, 1] }, nv = S_.length, id = []; S_.forEach((e, i) => { const d = [Math.sign(r6(e.q[0] - e.p[0])), Math.sign(r6(e.q[1] - e.p[1]))]; id.push(d); }); const R = [[], []]; const base = S_.map((e, i) => upTo(nv).map(j => j === i ? 1 : 0)); R[0] = upTo(nv).map(j => id[j][0]); R[1] = upTo(nv).map(j => id[j][1]); const walls = []; (q.C || []).forEach((c, ci) => { if(c.t !== "n") return; const w = S_.map((e, i) => e.cut === ci && e.left ? i : -1).filter(i => i >= 0); walls.push(upTo(nv).map(j => j === w[0] ? 1 : j === w[1] ? -1 : 0)); }); return { Z, base, rel:R.concat(walls), n:nv }; }
const setC = (F_, on) => { const A = on.map(i => F_.base[i]).concat(F_.rel), S = upTo(F_.n).map(() => 1); return rankM(A.concat([S])) === rankM(A); };
function cmNeedCut(level){
  const kd = level === "spicy" ? "mix" : pick(["notch", "steps"]), q = CUTS[kd](), F_ = cutF(q), Z = LQ.cutE(q), n = F_.n, m = kd === "notch" || kd === "mix" ? 3 : 2; let sol = null; for(let a = 0; a < n && !sol; a++) for(let b = a + 1; b < n && !sol; b++){ if(m === 2){ if(setC(F_, [a, b])) sol = [a, b]; } else for(let c = b + 1; c < n && !sol; c++) if(setC(F_, [a, b, c])) sol = [a, b, c]; } if(!sol) return null;
  const G = edgePk(Z.E, Z.E.map((e, i) => [e, `side ${i + 1}, ${Z.S[i].o === "h" ? "across" : "up and down"}`]), { W:360, H:220 });
  return PKQ({ cat:"cm-need", key:"nc" + kd, q:`Every corner of this shape is a right angle. Tap <b>as few sides as you can</b>, so that measuring them is enough to find the perimeter.`, why:() => m === 2 ? "Push the cut pieces out, and they finish the rectangle. Its longest side across and its longest side up are enough." : "Push the pieces out, and they finish the rectangle, but the two walls of the notch are left over. So: across, up, and one wall." },
    { G, sol, what:["side", "sides"], how:"Tap a side. Tap it again to take it back.", uniq:false, none:"Tap a side first.", chk:on => { const ok = setC(F_, on); if(ok && on.length === m) return true; if(ok) return { nudge:`That is enough to find it. Can you do it with fewer than ${wordN(on.length)}?` }; const S_ = Z.S, hw = i => S_[i].left, W_ = on.some(i => S_[i].o === "h" && Math.abs(S_[i].len - q.W) < 1e-9), H_ = on.some(i => S_[i].o === "v" && !hw(i) && Math.abs(S_[i].len - q.H) < 1e-9); return m === 3 && W_ && H_ && !on.some(hw) ? "That is enough for the rectangle. The walls of the notch are part of the edge as well." : W_ && !H_ ? "Now you know how far it is across. What about up and down?" : H_ && !W_ ? "Now you know how far it is up and down. What about across?" : "Those lengths leave something out."; } });
}
/* ---------- from the perimeter back to a side ---------- */
const BKL = { sweet:[["rhom", [6], 70, 0], ["sq", [9], 0, 0], ["rect", [8, 5], 0, 1], ["para", [7, 4], 62, 1], ["reg6", [4], 0, 0], ["etri", [9], 0, 0]], mild:[["kite", [7, 9], 100, 0], ["itri", [8, 11], 0, 0], ["rect", [13, 7], 0, 0], ["reg5", [12], 0, 0], ["itri", [10, 9], 0, 1], ["para", [12, 7], 62, 0]], medium:[["kite", [7, 9.5], 96, 0], ["itrap", [14, 6, 7], 0, 1], ["rect", [12.5, 8], 0, 1], ["itri", [9, 11.5], 0, 1], ["rhom", [8.5], 66, 0]], spicy:[["itrap", [13, 7.5, 8], 0, 1], ["itri", [10, 12.5], 0, 1], ["itrap", [15, 8, 9.5], 0, 2], ["kite", [6.5, 11], 98, 1]] };
function cmBack(level){
  const [k, A, ang, w] = pick(BKL[level]), P = perS(k, A), C = LK.SHC[k], n = C.filter(c => c === w).length, rest = r6(P - n * A[w]), ans = A[w], one = n === C.length;
  return NUMQ(qwQ(Object.assign({ tab:1, l:LVE[level], kind:"bk", sh:k, A, u:w, un:"cm" }, ang ? { ang } : {}), { cat:"cm-back", key:"bk" + k + w, q:`The perimeter of this ${shN(k)} is ${U(P)}. How long is ${n === 1 ? "the side" : "each side"} with the question mark?`, start:"how", stop:"how", land:"side", only:["how", "side", "roll"], pic:shapeP(k, A, ang, { ask:w, nt:1 }), calc:false,
    why:() => one ? `${CLm[k]}: ${sumH(`${nP(P)} ÷ ${n}`)} = <b>${U(ans)}</b>.` : `The sides you know come to ${U(rest)}. That leaves ${sumH(`${nP(P)} ${MINUS} ${nP(rest)}`)} = ${U(r6(P - rest))}${n === 1 ? `, so it is <b>${U(ans)}</b>.` : ` for ${wordN(n)} equal sides: <b>${U(ans)}</b> each.`}` }),
    [lenF(ans, [!one && n > 1 ? [r6(P - rest), `That is what is left for ${wordN(n)} equal sides together. How long is one?`] : null, one ? [r6(P / 2), "How many equal sides are there?"] : null, one && n !== 4 ? [r6(P / 4), `Count the sides: there are ${wordN(n)}.`] : null, !one ? [r6(P - A[1 - Math.min(w, 1)]), "Take away every side that you know, not only one of them."] : null, !one && n > 1 ? [r6(P - A.filter((a, i) => i !== w).reduce((a, b) => a + b, 0)), "Take away every side that you know. The marks show which ones are equal."] : null], { al:"The length of the side" })]);
}
/* ---------- a rectangle with something cut out: how far round now? ---------- */
const cutLab = (q, kd, dec) => (e, i) => { const S_ = LK.cutZ(q).S; if(kd === "two" && e.s === 3 && e.cut == null) return `${nP(e.len)} cm`; if(kd === "corner" || kd === "steps" || kd === "two") return e.cut != null ? `${nP(e.len)}` : Math.abs(e.len - q.W) < 1e-9 && e.o === "h" && e.s === 0 || Math.abs(e.len - q.H) < 1e-9 && e.o === "v" && e.s === 3 ? `${nP(e.len)} cm` : null; if(e.left) return e === S_.find(z => z.left) || i === S_.findIndex(z => z.left) ? nP(e.len) : null; return e.cut != null && !e.left ? nP(e.len) : (e.o === "h" && Math.abs(e.len - q.W) < 1e-9) || (e.o === "v" && e.s === (kd === "mix" ? 3 : 1) && e.cut == null) ? `${nP(e.len)} cm` : null; };
function cmCut(level){
  const kd = { sweet:"corner", mild:pick(["steps", "two"]), medium:"notch", spicy:"mix" }[level], q = CUTS[kd](), Z = LK.cutZ(q), P = Z.per, B = Z.box, tu = r6(q.C.filter(c => c.t === "c").reduce((a, c) => a + c.u.reduce((x, y) => x + y, 0) + c.v.reduce((x, y) => x + y, 0), 0)), N_ = q.C.find(c => c.t === "n");
  const T = kd === "corner" || kd === "steps" || kd === "two" ? "cn" : kd === "notch" ? "nt" : "mx";
  return NUMQ(qwQ(cutM(q, T, LVE[level]), { cat:"cm-cut", key:"ct" + kd + P, q:`A ${kd === "corner" ? "piece has been cut from the corner of this rectangle" : kd === "steps" ? "staircase has been cut from the corner of this rectangle" : kd === "two" ? "piece has been cut from two corners of this rectangle" : kd === "notch" ? "notch has been cut into this rectangle" : "notch and a corner have been cut out of this rectangle"}. What is the perimeter of the shape?`, start:"cut", stop:"cut", land:"val", only:["cut", "push", "few", "val"], same:false, pic:cutP(q, { lab:cutLab(q, kd) }), calc:false,
    why:() => N_ ? `Push the pieces out: they finish the rectangle, ${boxH(q.W, q.H)} = ${U(B)}. The two walls of the notch are left over, ${sumH(`2 × ${nP(N_.d)}`)}. So it is <b>${U(P)}</b>.` : `Push the cut pieces out, and they finish the rectangle${kd === "two" ? `, which is ${sumH(`${nP(r6(q.H - q.C[1].v[0]))} + ${q.C[1].v[0]}`)} = ${U(q.H)} high` : ""}: ${boxH(q.W, q.H)} = <b>${U(P)}</b>.` }),
    [lenF(P, [N_ ? [B, "The floor of the notch can be pushed out, but its two walls are left over. They are part of the edge."] : null, [r6(q.W * q.H), "That is an area. How far would you walk round the edge?"], [Z.area, "That is the area. How far would you walk round the edge?"], !N_ ? [r6(B - tu), "Nothing is lost from the edge: the new pieces are exactly as long as the ones that went."] : [r6(B - 2 * N_.d), "The notch puts two walls on the edge. It doesn’t take them off."], !N_ ? [r6(B + tu), "The new pieces take the place of the ones that went. Don’t count them twice."] : [r6(B + N_.d), "A notch has two walls."], [r6(q.W + q.H + tu), "Some sides have no number on them. You still have to walk along them."], [r6(q.W + q.H), "That is only half of the way round."]], { al:"The perimeter" })]);
}
/* ---------- the edge, and what is inside ---------- */
function cmWhat(level){
  const kd = pick(level === "sweet" ? ["corner", "notch"] : ["corner", "notch", "snip"]), W = rnd(9, 12), H = rnd(6, 8), q = kd === "corner" ? { W, H, C:[{ t:"c", at:1, u:[3], v:[rnd(2, 4)] }] } : kd === "notch" ? { W, H, C:[{ t:"n", at:2, p:3, w:rnd(3, 4), d:rnd(2, 4) }] } : { W, H, C:[{ t:"s", at:1, u:3, v:4 }] }, ok = { corner:1, notch:2, snip:0 }[kd];
  const wy = { corner:"The two new pieces are exactly as long as the two that went: push them out, and they finish the rectangle.", notch:"The floor of the notch is as long as the piece that went, and the two walls are extra.", snip:"The straight cut is shorter than going round by the corner." }[kd], pic2 = LQ.fig(LQ.cutE(q).E, { box:[[0, 0], [W, 0], [W, H], [0, H]], aria:"What is left of the rectangle" });
  return FORMQ({ cat:"cm-what", key:"wh" + kd, q:`A piece is cut ${kd === "corner" ? "from the corner of a rectangle" : kd === "notch" ? "out of the middle of one side of a rectangle" : "straight across the corner of a rectangle"}, and thrown away. What has happened to the shape that is left?`, pic:LQ.fig(LQ.cutE(q).E, { more:kd === "corner" ? [{ p:[W - q.C[0].v[0], H], q:[W, H], dash:1 }, { p:[W, H], q:[W, H - q.C[0].u[0]], dash:1 }] : kd === "snip" ? [{ p:[W - q.C[0].v, H], q:[W, H], dash:1 }, { p:[W, H], q:[W, H - q.C[0].u], dash:1 }] : [], aria:"What is left of the rectangle", W:300, H:190 }), why:() => `Something has gone, so there is less inside. ${wy}` },
    [rowOrd("The perimeter is now", [["shorter", wy], ["the same", wy], ["longer", wy]], ok), rowOrd("The area is now", [["smaller", null], ["the same", "Some of the shape was thrown away."], ["bigger", "Some of the shape was thrown away."]], 0)]);
}
/* ---------- which sum? ---------- */
function cmSum(level){
  const kd = level === "mild" ? "corner" : pick(["notch", "corner"]), q = CUTS[kd](), c = q.C[0], W = q.W, H = q.H, B = `2 × (${W} + ${H})`, u = c.u ? c.u[0] : c.w, v = c.v ? c.v[0] : c.d;
  return CH({ cat:"cm-sum", key:"su" + kd, q:"Which sum gives the perimeter of this shape?", two:true, pic:cutP(q, { lab:cutLab(q, kd) }), why:() => kd === "corner" ? `Push the two cut pieces out and they finish the rectangle, so it is ${sumH(B)}. The ${u} and the ${v} aren’t needed.` : `The floor of the notch finishes the rectangle, ${sumH(B)}, and the two walls are left over: ${sumH(`2 × ${v}`)}.` },
    kd === "corner" ? [[sumH(B)], [sumH(`${B} ${MINUS} (${u} + ${v})`), "The two new pieces take the place of the ones that went. Nothing is lost."], [sumH(`${B} + ${u} + ${v}`), "The two new pieces take the place of the ones that went. That counts them twice."], [sumH(`${W} × ${H} ${MINUS} ${u} × ${v}`), "That is the area."]]
      : [[sumH(`${B} + 2 × ${v}`)], [sumH(B), "The floor can be pushed out, but the two walls are left over."], [sumH(`${B} ${MINUS} 2 × ${v}`), "The walls are extra edge. They are added on."], [sumH(`${W} × ${H} ${MINUS} ${u} × ${v}`), "That is the area."]], 4);
}
/* ---------- how deep is the notch? ---------- */
function cmNotch(level){
  const W = rnd(8, 12), H = rnd(7, 10), p = 3, w = rnd(2, W - 5), d = pick([2, 3, 4, 2.5, 3.5, 4.5].filter(v => v < H - 1.5)), P = r6(2 * (W + H) + 2 * d), q = { W, H, C:[{ t:"n", at:0, p, w, d }] }, id = LK.cutZ(q).S.findIndex(e => e.left);
  return NUMQ(qwQ(Object.assign({ tab:2, l:"spicy", kind:"cb", tp:"nt", un:"cm" }, q), { cat:"cm-back", key:"no" + P + W, q:`A notch is cut into a rectangle that is ${U(W)} by ${U(H)}. The perimeter of the new shape is ${U(P)}. How deep is the notch?`, start:"box", stop:"box", land:"dep", only:["box", "ext", "dep", "wd"], pic:LQ.fig(LQ.cutE(q).E, { lab:LK.cutZ(q).S.map((e, i) => i === id ? "?" : e.o === "h" && e.s === 2 ? `${W} cm` : e.o === "v" && e.s === 1 ? `${H} cm` : null), ask:id, aria:"A rectangle with a notch in it" }), calc:false,
    why:() => `With no notch it would be ${boxH(W, H)} = ${U(2 * (W + H))}. The other ${U(r6(2 * d))} are the two walls, so the notch is <b>${U(d)}</b> deep. How wide it is doesn’t matter.` }), [lenF(d, [[r6(2 * d), "That is both of the walls together."], [r6(P - W - H), "Take away the whole way round the rectangle, not half of it."]], { al:"How deep the notch is" })]);
}
/* ---------- two ways to the same answer ---------- */
function cmTwo(level){
  const [a, b] = two2(), kd = level === "sweet" ? pick(["corner", "shape"]) : level === "mild" ? pick(["shape", "corner", "notch"]) : pick(["notch", "shape", "corner"]);
  let pic, long, good, bad, P, badP, wy, miss, few, nk = "";
  if(kd === "shape"){ const [k, A, ang] = pick([["kite", [6, 9], 100], ["para", [11, 7], 62], ["itrap", [12, 7, 6]], ["itri", [8, 11]]]), L = Lof(k, A); nk = k; P = perS(k, A); pic = shapeP(k, A, ang, { all:1, no:0 }); long = L.map(nP).join(" + "); good = plainT(sumS(k, A)); if(k === "itri"){ bad = `2 × (${A[0]} + ${A[1]})`; badP = 2 * (A[0] + A[1]); miss = `${bad} counts the side of ${U(A[0])} twice. There is only one.`; } else if(k === "itrap"){ bad = `2 × (${A[0]} + ${A[1]})`; badP = 2 * (A[0] + A[1]); miss = `${bad} makes the top as long as the bottom.`; } else { bad = `${A[0]} + ${A[1]}`; badP = A[0] + A[1]; miss = `${bad} is only one of each pair.`; } few = `${wordN(new Set(LK.SHC[k]).size)}, not ${wordN(L.length)}`; wy = CLm[k]; }
  else { const q = CUTS[kd](), Z = LK.cutZ(q), d = q.C[0].d; P = Z.per; pic = cutP(q, { lab:e => nP(e.len) }); long = Z.S.map(e => nP(e.len)).join(" + "); good = `2 × (${q.W} + ${q.H})${d ? ` + 2 × ${d}` : ""}`; bad = d ? `2 × (${q.W} + ${q.H})` : `2 × (${q.W} + ${q.H}) ${MINUS} ${r6(q.C[0].u[0] + q.C[0].v[0])}`; badP = d ? 2 * (q.W + q.H) : 2 * (q.W + q.H) - q.C[0].u[0] - q.C[0].v[0]; miss = d ? `${bad} leaves out the two walls of the notch.` : `The two new pieces are as long as the ones that went, so nothing is taken off.`; few = `${d ? "three" : "two"}, not ${wordN(Z.S.length)}`; wy = d ? "The floor of the notch is pushed out, and the walls are added" : "The two cut pieces are pushed out to finish the rectangle"; }
  const wrong = level === "sweet" ? false : level === "mild" ? half() : Math.random() < .7, w2 = wrong ? bad : good, head = `${workB(a, `${long} = ${nP(P)}`)}${workB(b, `${w2} = ${nP(wrong ? badP : P)}`)}`;
  if(level === "sweet") return FORMQ({ cat:"cm-two", key:"tw" + kd + nk, q:`Two ways to the perimeter:${head}`, pic, why:() => `${wy}, so ${b}’s way gives the same length with fewer numbers: ${few}.` }, [rowOrd("Who is right?", [[`Only ${a}`, `Work out ${b}’s sum, and look at what it counts.`], [`Only ${b}`, `${a} has added every side.`], ["Both of them", null]], 2), rowOrd("Whose way needs fewer lengths?", [[a, `Count the numbers that each of them had to measure.`], [b, null], ["They need the same", "Count the numbers that each of them had to measure."]], 1)]);
  const ok = wrong ? 0 : 2;
  return CH({ cat:"cm-two", key:"tw" + kd + nk + (wrong ? "x" : ""), q:`Two ways to the perimeter:${head}What do you say?`, pic, why:() => wrong ? `${a} added every side, so ${nP(P)} cm is right. ${cap(miss)}` : `Both of them are right. ${wy}, and that is quicker.` },
    wrong ? [[`${a} is right. ${b} ${kd === "notch" ? "forgot the walls of the notch" : kd === "corner" ? "took something off that is still there" : "didn’t count each side once"}.`], [`${b} is right. ${a} counted something twice.`, `${a} has one number for each side, and there are no others.`], ["Both are right.", `${nP(P)} and ${nP(badP)} can’t both be how far round it is.`], ["Both are wrong.", `${a} has added every side.`]]
      : [["Both are right, and " + b + "’s way needs fewer lengths."], [`Only ${a} is right, because every side has been added.`, `${b}’s sum gives the same length. ${wy}.`], [`Only ${b} is right.`, `${a} has added every side, so that is right too.`], ["Both are wrong.", `${a} has added every side.`]], 4);
}
/* ---------- take a square away ---------- */
const boxT = (w, h, off) => new Set([].concat(...upTo(w).map(x => upTo(h).map(y => `${x},${y}`))).filter(k => !(off || []).includes(k)));
function cmNib(level){
  const w = pick([4, 5]), h = 3, T = boxT(w, h, []), goal = pick(level === "sweet" ? [0, 2] : level === "mild" ? [2, 0, -2] : [2, -2]), pre = level === "sweet" ? 0 : level === "mild" ? 2 : 4; let U_ = T;
  for(let i = 0, t = 0; i < pre && t < 60; t++){ const A = [...U_].filter(k => LK.okC(U_, k)), k = pick(A); if(!k) break; U_ = LK.lessC(U_, k); i++; }
  if(goal === -2 && ![...U_].some(k => LK.okC(U_, k) && LK.openC(U_, k) === 3)) return null; const chg = k => 2 * (2 - LK.openC(U_, k)), sol = [...U_].findIndex(k => LK.okC(U_, k) && chg(k) === goal); if(sol < 0) return null; const G = LQ.cellsG(U_, { w, h, u:52 }), KS = [...U_], P0 = LK.perC(U_);
  const C = KS.map(k => { const [x, y] = LK.cXY(k); return { x:G.X(x), y:G.Y(y + 1), w:G.u, h:G.u, r:0, al:`the square ${x + 1} across and ${y + 1} up`, K:[["#e2c9a4", "#fff7ed"], ["#db2777", "#fbcfe8"], KOK, KBAD] }; }), edge = /<path d="[^"]*" stroke="#0f172a"[^>]*>/.exec(G.s)[0], g2 = goal === 0 ? "stays the same length" : goal > 0 ? "gets 2 cm longer" : "gets 2 cm shorter";
  return PKQ({ cat:"cm-nib", key:"nb" + goal, q:`Each square is 1 cm wide. Tap <b>one</b> square to take away, so that the perimeter <b>${g2}</b>.`, why:() => goal === 2 ? "A square with one side on the edge: that side goes, and three new ones come." : goal === 0 ? "A square with two sides on the edge, like a corner: two sides go, and two new ones come." : "A square with three sides on the edge: three go, and only one comes." },
    { G:{ W:G.W, H:G.H, bg:"", C, top:i => i === C.length - 1 ? edge : "" }, sol:[sol], one:true, uniq:false, what:["square", "squares"], how:"Tap a square.", none:"Tap a square first.", big:1.25, chk:on => { const k = KS[on[0]]; if(!LK.openC(U_, k)) return "That one is in the middle: it would leave a hole, with an edge of its own inside. Choose one on the edge."; if(!LK.okC(U_, k)) return { nudge:"That one would leave the shape in two pieces. Choose another one." }; const c = chg(k), o = LK.openC(U_, k); return c === goal ? true : `That square has ${wordN(o)} ${o === 1 ? "side" : "sides"} on the edge, so the perimeter ${c === 0 ? "stays the same" : `gets ${Math.abs(c)} cm ${c > 0 ? "longer" : "shorter"}`}.`; } });
}
/* ---------- how far round squares ---------- */
function cmCount(level){
  const w = rnd(3, 5), h = rnd(2, 3); let T = boxT(w, h, []); const pre = level === "sweet" ? rnd(1, 3) : rnd(3, 5); for(let i = 0; i < pre; i++){ const k = pick([...T].filter(k => LK.okC(T, k))); if(k) T = LK.lessC(T, k); } const P = LK.perC(T); if(P === T.size) return null;
  return NUMQ({ cat:"cm-per", key:"sq" + P, q:"Each square is 1 cm wide. What is the perimeter of this shape?", pic:LQ.cells(T, { w, h }), calc:false, why:() => `Go round the edge, and count the sides of squares that you pass: <b>${U(P)}</b>. There are ${T.size} squares inside, but that is the area.` }, [lenF(P, [[T.size, "That is how many squares there are: the area. How far is it round the edge?"], [4 * T.size, "Sides where two squares meet are inside. Nobody walks along them."]], { al:"The perimeter" })]);
}
/* ---------- drag a rectangle ---------- */
function cmRect(level){
  const s = pick({ sweet:[7, 8, 9, 10], mild:[9, 10, 11, 12], medium:[10, 11, 12, 13], spicy:[11, 12, 13] }[level]), P = 2 * s, V = 12, H = 8, Rs = []; for(let a = 1; a <= H; a++) if(s - a >= 1 && s - a <= V) Rs.push([a, s - a]);
  const f = level === "sweet" ? null : level === "mild" ? { t:" that is more than twice as wide as it is high", ok:(a, b) => b > 2 * a, no:"The perimeter is right. Now make it more than twice as wide as it is high." } : (() => { const [a, b] = pick(Rs.filter(([a, b]) => a > 1 && a !== b)); return { t:` and an area of <span class="nb">${a * b} cm²</span>`, ok:(x, y) => x * y === a * b, no:"The perimeter is right. The area isn’t: try another rectangle with the same perimeter." }; })(), sol = Rs.find(([a, b]) => !f || f.ok(a, b)); if(!sol) return null;
  return BDQ({ cat:"cm-rect", key:"re" + P, q:`Each square is 1 cm wide. Drag the corner to make a rectangle with a perimeter of <b>${U(P)}</b>${f ? f.t : ""}.`, why:() => `One side down and one side across have to make ${sumH(`${P} ÷ 2`)} = ${U(s)}. ${f ? `So ${U(sol[0])} by ${U(sol[1])} works.` : `${U(sol[0])} by ${U(sol[1])} is one of them.`}` },
    { mode:"rect", da:1, db:1, H, V, R0:[2, 3], sol, ask:"Drag the corner.", chk:(a, b) => { if(a + b === s) return !f || f.ok(a, b) ? true : { nudge:f.no }; return a * b === P ? `Yours has ${a * b} squares inside, but it is ${U(2 * (a + b))} round the edge.` : `Yours is ${U(2 * (a + b))} round the edge.`; } });
}
/* ---------- always, sometimes, never ---------- */
const CMA = [["A square and a rhombus with sides of the same length have the same perimeter.", "a", "Both have four sides of that length."], ["Cutting a rectangle out of the corner of a rectangle leaves its perimeter the same.", "a", "The two new pieces are as long as the two that went."], ["Cutting a notch into the middle of a side of a rectangle makes its perimeter longer.", "a", "The floor takes the place of the piece that went, and two walls are extra."], ["Two lengths are enough to find the perimeter of a parallelogram.", "a", "Its opposite sides are equal."],
  ["Two rectangles with the same area have the same perimeter.", "s", "4 by 3 and 6 by 2 both cover 12 squares, but one is 14 round and the other is 16."], ["When a piece is cut off a shape, its perimeter gets shorter.", "s", "A cut straight across a corner makes it shorter. A notch makes it longer."], ["If one rectangle has a longer perimeter than another, it has a bigger area too.", "s", "10 by 1 is 22 round, with an area of 10. 5 by 5 is only 20 round, with an area of 25."], ["The height of a parallelogram is as long as one of its sides.", "s", "Only when it leans just enough, or when it is a rectangle."],
  ["The perimeter of a rectangle is less than twice its longest side.", "n", "There are two of the longest side, and two more sides as well."], ["Cutting straight across the corner of a rectangle leaves its perimeter the same.", "n", "Straight across is always shorter than going round by the corner."], ["You need four different lengths to find the perimeter of a rhombus.", "n", "All four of its sides are the same."]];
const cmAsn = level => asnQ({ cat:"cm-asn", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Draw one where it is true, and try to draw one where it isn’t." }, CMA, 3);
/* ---------- the rule for any size ---------- */
function cmRule(level){
  if(level === "spicy"){ const q = CUTS.notch(), Z = LK.cutZ(q), L_ = Z.S.map((e, i) => e.o === "h" && e.s === 0 ? "l" : e.o === "v" && e.s === 1 ? "b" : e.left && i === Z.S.findIndex(z => z.left) ? "d" : e.cut != null && !e.left ? "w" : null); return CH({ cat:"cm-rule", key:"run", q:"Which rule gives the perimeter of this shape?", two:true, pic:LQ.fig(LQ.cutE(q).E, { lab:L_, cls:"lvP", aria:"A rectangle with a notch in it. The lengths are letters" }), why:() => `The floor of the notch finishes the rectangle, ${sumH(`2(${i_("l")} + ${i_("b")})`)}, and the two walls are left over: ${sumH(`2${i_("d")}`)}. The width ${i_("w")} isn’t needed.` }, [[sumH(`2(${i_("l")} + ${i_("b")}) + 2${i_("d")}`)], [sumH(`2(${i_("l")} + ${i_("b")})`), "The two walls of the notch are left over."], [sumH(`2(${i_("l")} + ${i_("b")}) + 2${i_("d")} + ${i_("w")}`), `The floor takes the place of the piece that went. That counts ${i_("w")} twice.`], [sumH(`${i_("l")}${i_("b")} ${MINUS} ${i_("d")}${i_("w")}`), "That is the area."]], 4); }
  const R_ = { kite:["2(a + b)", "ab", "a + b", "2a + b"], para:["2(a + b)", "ab", "a + b", "4a"], rhom:["4a", "a + 4", "2a", "a²"], itri:["a + 2b", "2(a + b)", "a + b", "3b"], itrap:["a + 2b + c", "2(a + b)", "a + b + c", "2(a + b + c)"] }, WY = { ab:"That is how you find the area of a rectangle.", "a²":"That is how you find the area of a square.", "a + b":"That is only some of the sides.", "2a":"That is only some of the sides.", "a + b + c":"The two sloping sides are both on the edge.", "2a + b":"That counts only one of the sides that are b long.", "4a":"Not all of the sides are a long.", "a + 4":"That adds 4 to one side. There are four sides, each a long.", "2(a + b)":"Look at the marks. Which sides are equal, and which side has no partner?", "3b":"Not all of the sides are b long.", "2(a + b + c)":"Only the sloping sides come twice." };
  const k = pick(Object.keys(R_)), z = pick(SHL.sweet.concat(SHL.mild).filter(z => z[0] === k)), H = t => sumH(t.replace(/[abc](?![a-z])/g, m => i_(m)));
  return CH({ cat:"cm-rule", key:"ru" + k, q:`The marks show which sides are equal. Which rule gives the perimeter of this ${shN(k)}, whatever its size?`, two:true, pic:shapeP(k, z[1], z[2], { let:["a", "b", "c"], cls:"lvP" }), why:() => `${CLm[k]}. Walk round it, and collect the same letters: <b>${H(R_[k][0])}</b>.` }, R_[k].map((t, i) => i ? [H(t), String(WY[t]).replace(/\b([abc])\b(?= long)/g, m => i_(m))] : [H(t)]), 4);
}
/* ---------- the same wire, bent again ---------- */
function cmWire(level){
  const [k, A, ang, to] = pick(level === "mild" ? [["rect", [9, 5], 0, "sq"], ["rect", [11, 7], 0, "reg6"], ["kite", [5, 10], 100, "etri"], ["para", [10, 6], 62, "sq"]] : [["kite", [6, 11], 100, "rhom"], ["itrap", [13, 7, 6], 0, "etri"], ["para", [12, 7.5], 62, "reg6"], ["itri", [9, 12.5], 0, "reg5"]]), P = perS(k, A), n = LK.SHC[to].length, v = r6(P / n);
  return NUMQ(qwQ(Object.assign({ tab:1, l:"spicy", kind:"rf", sh:k, A, to, un:"cm" }, ang ? { ang } : {}), { cat:"cm-wire", key:"wi" + k + to, q:`A piece of wire makes this ${shN(k)}. It is bent again, to make ${shA(to)}. How long is each side of the ${shN(to)}?`, start:"roll", stop:"roll", land:"side", only:["roll", "tot", "side", "bend"], pic:shapeP(k, A, ang, { nt:1 }), calc:!Number.isInteger(v), why:() => `The wire is ${sumS(k, A)} = ${U(P)}. Shared by ${wordN(n)} equal sides, that is ${sumH(`${nP(P)} ÷ ${n}`)} = <b>${U(v)}</b>.` }),
    [lenF(v, [[P, "That is the whole wire. Share it out."], [r6(P / 4 === v ? P / 3 : P / 4), `How many sides does ${shA(to)} have?`], [r6(A.reduce((a, b) => a + b, 0) / n), "Some sides of the first shape have no number on them. The wire goes along them too."]], { al:"The length of each side" })]);
}
/* ---------- edging a garden ---------- */
function cmCost(level){
  const z = pick(level === "medium" ? [["para", [9, 7.5], 53.13010235415598, 6], ["para", [14, 5], 53.13010235415598, 4], ["para", [12.5, 10], 53.13010235415598, 8]] : [["itrap", [16, 7.5, 9]], ["para", [11, 6.5], 67.38013505195957, 6], ["kite", [7.5, 12], 100]]), [k, A, ang, ht] = z, P = perS(k, A), c = pick(level === "medium" ? [4, 6, 8] : [4.5, 6.5, 12.5]), g = level === "spicy" && half() ? pick([1.2, 0.9]) : 0, L_ = r6(P - g), T = r6(L_ * c);
  return NUMQ({ cat:"cm-cost", key:"co" + k + P, q:`This garden needs edging all the way round${g ? `, but not across a gate that is ${U(g, "m")} wide` : ""}. Edging is ${D$(c)} a metre. How much is it altogether?`, pic:shapeP(k, A, ang, { ht, u:"m" }), calc:true, why:() => `The perimeter is ${sumS(k, A)} = ${U(P, "m")}${g ? `, less the gate: ${U(L_, "m")}` : ""}. ${sumH(`${nP(L_)} × ${c === Math.round(c) ? c : c.toFixed(2)}`)} = <b>${D$(T)}</b>.` },
    [Fn(L_, { unit:"m", al:"Metres of edging" }, [g ? [P, "Leave the gate out."] : null, ht ? [r6(P + ht), "The dashed line is inside the garden. It isn’t on the edge."] : null, ht ? [r6(A[0] * ht), "That is the area of the garden."] : null, [r6(A.reduce((a, b) => a + b, 0)), "The sides with no number on them need edging as well."]]), Fn(T, { al:"The cost in dollars" }, [g ? [r6(P * c), "Leave the gate out."] : null, [r6(A.reduce((a, b) => a + b, 0) * c), "The sides with no number on them need edging as well."]])], `${LBw("Edging:")} @0@ |${LBw("Cost:")} <span class="unitS">$</span>@1@`);
}
/* ---------- somebody's mistake ---------- */
const CMM = {
  part:level => { const [k, A, ang] = pick(SHL.sweet.filter(z => z[0] !== "rhom")), s = A.reduce((a, b) => a + b, 0), P = perS(k, A); return { q:`The perimeter of this ${shN(k)} is ${U(s)}.`, pic:shapeP(k, A, ang, { nt:1 }), w:`${CLm[k]}, so there are more sides than numbers. The perimeter is ${U(P)}.`, L:[["Only the sides with numbers were added"], ["The numbers should be multiplied", "That would be an area."], ["The shape has no perimeter until every side has a number", `${CLm[k]}, so the numbers are enough.`]] }; },
  area:level => { const W = rnd(5, 9), H = rnd(3, 4); return { q:`The perimeter is ${W} × ${H} = ${W * H} cm.`, pic:shapeP("rect", [W, H], 0, {}), w:`${W} × ${H} counts the squares inside, in cm². Round the edge it is ${boxH(W, H)} = ${U(2 * (W + H))}.`, L:[["That is how many squares are inside, not how far it is round the edge"], ["The sum is worked out wrongly", `${W} × ${H} is ${W * H}. But is it a length?`], ["It should be doubled", `Doubling ${W * H} doesn’t give the way round either.`]] }; },
  cut:level => { const q = CUTS.corner(), u = q.C[0].u[0], v = q.C[0].v[0]; return { q:`A ${u} by ${v} piece is gone, so the perimeter is shorter.`, pic:cutP(q, { lab:cutLab(q, "corner") }), w:`The two new pieces are ${U(u)} and ${U(v)}, exactly as long as the ones that went. The perimeter is still ${U(per2(q.W, q.H))}.`, L:[["The new edge is just as long as the edge that went"], ["The perimeter is longer now", "Compare the two new pieces with the two that went."], ["You can’t tell without measuring every side", "Push the two new pieces out. What do they make?"]] }; },
  ht:level => { const [k, A, ang, ht] = pick(SHL.medium), P = perS(k, A); return { q:`${nP(A[0])} + ${nP(ht)} + ${nP(A[0])} + ${nP(ht)} = ${U(r6(2 * (A[0] + ht)))} round the edge.`, pic:shapeP(k, A, ang, { ht }), w:`The dashed line is the height. It is inside, and nobody walks along it. The perimeter is ${U(P)}.`, L:[["The height was used in place of the sloping side"], ["The numbers should be multiplied", "That would be the area."], [`The height should be added only once`, "Is the height on the edge at all?"]] }; },
  wall:level => { const q = CUTS.notch(), d = q.C[0].d; return { q:`Push the floor of the notch out. That makes the rectangle, so it is ${boxH(q.W, q.H)} = ${U(per2(q.W, q.H))}.`, pic:cutP(q, { lab:cutLab(q, "notch") }), w:`The floor finishes the rectangle, but the two walls are part of the edge too: ${U(per2(q.W, q.H))} + ${sumH(`2 × ${d}`)} = ${U(per2(q.W, q.H) + 2 * d)}.`, L:[["The two walls of the notch were left out"], ["The floor of the notch can’t be pushed out", "It is exactly as long as the gap."], ["The notch should be taken off", "Taking away a piece doesn’t take away edge here."]] }; }
};
const cmMis = misQ("cm-mis", CMM, { sweet:["part", "area"], mild:["part", "cut", "area"], medium:["ht", "wall", "cut"], spicy:["wall", "ht"] });
const CM_PLAN = () => ({
  sweet:[cmNeed, cmPer, cmBack, cmCut, cmWhat, cmNib, cmRect, cmTwo, cmCount, cmMis],
  mild:[cmNeed, cmPer, cmCut, cmBack, cmSum, cmNib, cmRect, cmTwo, cmAsn, cmWire],
  medium:[cmPer, cmNeedCut, cmCut, cmWhat, cmTwo, cmRule, cmRect, cmCost, cmAsn, cmMis],
  spicy:[cmNotch, cmNeedCut, cmCut, cmRule, cmTwo, cmWire, cmNib, cmBack, cmAsn, cmCost]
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
