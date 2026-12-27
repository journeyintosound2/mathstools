/* =====================================================================
   INTEGERS — STUDENT QUIZZES (2026-12-27)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/integers-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), and the engines
   of the teaching tools How Far, Which Way? (ENG.hf), What Is the Minus
   Doing? (ENG.wm), Why Is It Positive? (ENG.wp) and Where Do the
   Brackets Go? (ENG.wd), cut and wrapped by engines.py. Fix an engine in
   its tool (or in tools/relate), then re-run tools/integers-quiz/build.py.

   Five pages, one engine (window.ITQ.scope): Size and Order (so) · Signs
   and Stories (ss) · Multiplying and Dividing (md) · Order of Operations
   (bo) · Mixed (mix). Each runs Sweet to Spicy, ten questions. Stage 4:
   MA4-INT-C-01.

   Some answers are MADE: numbers are put on a line, every integer that
   fits is chosen, cards are put in order, a number sentence is written,
   or brackets are put in. Any right answer is right: the answer is
   tested, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking. (Jeff, 27 Dec 2026.)

   The calculator is the site's MMT-100AU, there from Medium, and only on
   questions where the class says the sign and a rough size first.

   "Two negatives make a positive" is only ever said by someone who is
   wrong, and there is no acronym for the order of operations.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, dragged
   or chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"integers-mixed-student-quiz", title:"Integers: Mixed", short:"Mixed", mastery:"integers-mixed" }, window.ITQ || {});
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
/* what every teaching tool is told before one of its questions is loaded */
const SETQ = { what:false, tem:false, lev:"mix", pics:"both" };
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
ENG.bk = (function(){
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

  const absI = Math.abs, IN = v => `<span class="nw">${vs(v)}</span>`;
  /* ================= relate/brk.js: a row of numbers and signs, and where its brackets are (the Integers series) =================
     After parts.js and ints.js.  A row is E = { N:[−3, 5, −2, 4], O:["+", "*", "-"], B:[[0, 1]] }: the numbers, what is between them, and the pairs of brackets (from number 0 to number 1). A value
     is exact: a whole number, or { n, d }. Dividing by 0 gives null. A negative number’s own brackets are not in B; they are written when they are needed.
       what it says   bkTree(E) which two parts are joined, and when: a join is { i, j, k, op, a, b, lv } · bkJoins(E) the joins in the order they are done · bkV(E) its value · bkFold(E, join) the row with that join done
                      bkRows(E) every row down to the answer · bkSame(E, F) are they equal whatever the numbers are? · bkNeed(E, m) does it need pair m? · bkPlaces(n, most) every way to put brackets in
       writing        bkT(E) on the board · bkH(E, value) in a card, with the brackets in purple, and a line may break before a sign · bkTuck(html) keeps a full stop with its row · bkVT, bkVH a value · bkTok(E) the pieces, one by one · bkRead("(−8 + 2) / −3") → E or { err }
       the picture    bkLay(E, x, y, fs) where each piece goes · bkRowS draws them, bkMix(A, L, t) glides from one row to another · joinS the joins under them: o.t how many are done, o.ask the one with a ? */
  const BK = { "+":"+", "-":MINUS, "*":"×", "/":"÷" }, bkF = (n, d) => { if(!d) return null; if(d < 0){ n = -n; d = -d; } const g = gcd(absI(n), d) || 1; return { n:n / g || 0, d:d / g }; }, bkQ = v => typeof v === "number" ? { n:v, d:1 } : v, bkN = q => q && q.d === 1 ? q.n : q;
  const bkDo = (op, x, y) => { x = bkQ(x); y = bkQ(y); return !x || !y ? null : bkN(op === "+" ? bkF(x.n * y.d + y.n * x.d, x.d * y.d) : op === "-" ? bkF(x.n * y.d - y.n * x.d, x.d * y.d) : op === "*" ? bkF(x.n * y.n, x.d * y.d) : bkF(x.n * y.d, x.d * y.n)); };
  const bkNum = v => typeof v === "number" ? v : v ? v.n / v.d : NaN, bkEq = (a, b) => a == null || b == null ? a == b : bkNum(a) === bkNum(b);
  /* a pair that says nothing: round one number, or round the whole row */
  const bkTidy = E => { const n = E.N.length, seen = new Set(); return { N:E.N, O:E.O, B:(E.B || []).filter(([a, b]) => { const k = a + "," + b; if(a >= b || a === 0 && b === n - 1 || seen.has(k)) return false; seen.add(k); return true; }) }; };
  function bkTree(E){
    const go = (lo, hi, whole) => {
      const it = [], op = []; let i = lo;
      while(i <= hi){ const g = E.B.filter(b => b[0] === i && b[1] <= hi && !(b[0] === lo && b[1] === hi && whole)).sort((a, b) => b[1] - a[1])[0]; if(g){ it.push(go(g[0], g[1], true)); i = g[1] + 1; } else { it.push({ i, j:i, leaf:true, lv:0, v:E.N[i] }); i++; } if(i <= hi) op.push(i - 1); }
      const run = S1 => { for(let z = 0; z < op.length;){ if(S1.includes(E.O[op[z]])){ const a = it[z], b = it[z + 1], k = op[z], o = E.O[k]; it.splice(z, 2, { i:a.i, j:b.j, k, op:o, a, b, lv:1 + Math.max(a.lv, b.lv), v:bkDo(o, a.v, b.v) }); op.splice(z, 1); } else z++; } };
      run(["*", "/"]); run(["+", "-"]); return it[0];
    };
    return go(0, E.N.length - 1, true);
  }
  const bkJoins = E => { const L = [], go = t => { if(t.leaf) return; go(t.a); go(t.b); L.push(t); }; go(bkTree(E)); return L; }, bkV = E => bkTree(E).v;
  const bkFold = (E, t) => { const d = t.j - t.i, mv = x => x <= t.i ? x : x >= t.j ? x - d : t.i; return bkTidy({ N:[...E.N.slice(0, t.i), t.v, ...E.N.slice(t.j + 1)], O:[...E.O.slice(0, t.i), ...E.O.slice(t.j)], B:E.B.map(([a, b]) => [mv(a), mv(b)]) }); };
  const bkRows = E => { const L = [E]; let x = E; while(x.N.length > 1){ const J = bkJoins(x)[0]; if(J.v == null) break; x = bkFold(x, J); L.push(x); } return L; };
  /* equal whatever the numbers are: tried with three sets of numbers, worked out mod a prime */
  const BKP = 1000003, bkMul = (a, b) => a * b % BKP, bkInv = a => { let r = 1, e = BKP - 2; a %= BKP; while(e){ if(e & 1) r = bkMul(r, a); a = bkMul(a, a); e >>= 1; } return r; }, BKR = [[7, 31, 113, 577, 1009, 40009], [90001, 17, 5003, 271, 65537, 11], [401, 77777, 19, 30011, 5, 123457]];
  const bkMod = (E, R) => { const go = t => { if(t.leaf) return R[t.i]; const x = go(t.a), y = go(t.b); return t.op === "+" ? (x + y) % BKP : t.op === "-" ? (x - y + BKP) % BKP : t.op === "*" ? bkMul(x, y) : bkMul(x, bkInv(y)); }; return go(bkTree(E)); };
  const bkSame = (E, F) => E.N.length === F.N.length && BKR.every(R => bkMod(E, R) === bkMod(F, R)), bkOff = (E, m) => ({ N:E.N, O:E.O, B:E.B.filter((x, i) => i !== m) }), bkNeed = (E, m) => !bkSame(E, bkOff(E, m)), bkOn = (E, B) => ({ N:E.N, O:E.O, B });
  const bkX = (a, b) => a[0] < b[0] && b[0] <= a[1] && a[1] < b[1] || b[0] < a[0] && a[0] <= b[1] && b[1] < a[1];   // two pairs that cross
  const PLM = new Map();
  function bkPlaces(n, most){
    const key = n + "/" + most; if(PLM.has(key)) return PLM.get(key); const P = []; for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++) if(j - i < n - 1) P.push([i, j]);
    const out = [[]], go = (from, B) => { if(B.length >= most) return; for(let z = from; z < P.length; z++){ if(B.some(b => bkX(b, P[z]))) continue; const C = B.concat([P[z]]); out.push(C); go(z + 1, C); } }; go(0, []); PLM.set(key, out); return out;
  }

  /* ---------------- writing it ---------------- */
  const bkVT = v => v == null ? "?" : typeof v === "number" ? vs(v) : ratT({ n:v.n, d:v.d, v:v.n / v.d }), bkVH = v => v == null ? "?" : typeof v === "number" ? IN(v) : `<span class="nw">${v.n < 0 ? MINUS : ""}${absI(v.n) > v.d ? vs(Math.floor(absI(v.n) / v.d)) : ""}${FR(vs(absI(v.n) % v.d), vs(v.d))}</span>`;
  /* the pieces in order: { t the words, k "(" ")" "n" or "o", i which number or sign, p which pair }. A pair with another pair inside it is written [ ] */
  function bkTok(E){
    const T = [], big = E.B.map(b => E.B.some(c => c !== b && c[0] >= b[0] && c[1] <= b[1])), L = E.B.map((b, p) => ({ b, p, w:b[1] - b[0] }));
    E.N.forEach((v, i) => {
      const op = L.filter(z => z.b[0] === i).sort((a, b) => b.w - a.w), cl = L.filter(z => z.b[1] === i).sort((a, b) => a.w - b.w); op.forEach(z => T.push({ t:big[z.p] ? "[" : "(", k:"(", p:z.p, i }));
      const own = bkNum(v) < 0 && i > 0 && !op.length; T.push({ t:own ? `(${bkVT(v)})` : bkVT(v), k:"n", i, own }); cl.forEach(z => T.push({ t:big[z.p] ? "]" : ")", k:")", p:z.p, i })); if(i < E.O.length) T.push({ t:BK[E.O[i]], k:"o", i });
    }); return T;
  }
  const bkT = E => bkTok(E).map(z => z.k === "o" ? ` ${z.t} ` : z.t).join("");
  function bkH(E, r, o){
    o = o || {}; let out = "", cur = ""; const end = () => { if(cur) out += (out ? " " : "") + `<span class="nw">${cur}</span>`; cur = ""; };
    bkTok(E).forEach(z => { if(z.k === "o"){ end(); cur = z.t + " "; } else cur += z.k === "n" ? z.t : `<b class="gb${o.dim === z.p ? " dm" : ""}">${z.t}</b>`; }); end(); return `<span class="eqn bkx">${o.eq ? out.replace(/^<span class="nw">/, `<span class="nw">= `) : out}${r === undefined ? "" : ` <span class="nw">= ${bkVH(r)}</span>`}<!--e--></span>`;
  }
  /* a full stop or a question mark after a row goes inside it, so that it never starts the next line */
  const bkTuck = s => typeof s === "string" ? s.replace(/((?:<\/span>)*)<!--e--><\/span>([.,?;:]+)/g, (m, a, p) => a ? `${`<b class="pu">${p}</b>`}${a}</span>` : m) : s;
  /* as it is typed: 1 to 8 numbers with + − × ÷ between them, and brackets. Brackets round one number are its own */
  function bkRead(txt){
    const s = String(txt || "").replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×xX·∙]/g, "*").replace(/[÷:]/g, "/").replace(/[\[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, ""), bad = m => ({ err:m }); let i = 0; const N = [], O = [], B = []; let fail = "";
    const item = () => {
      if(s[i] === "("){ i++; const a = N.length; expr(); if(fail) return; if(s[i] !== ")"){ fail = "A bracket isn’t closed."; return; } i++; if(N.length - 1 > a) B.push([a, N.length - 1]); return; }
      const m = s.slice(i).match(/^[+-]?\d{1,6}(?!\d)/); if(!m){ fail = i >= s.length ? "Something is missing at the end." : s[i] === ")" ? "There is a bracket with nothing to close." : /^[+-]\(/.test(s.slice(i)) ? "Put a number in front of that bracket." : `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } N.push(+m[0] || 0); i += m[0].length;
    };
    const expr = () => { item(); while(!fail && i < s.length && s[i] !== ")"){ if(s[i] === "(") O.push("*"); else if(/[-+*/]/.test(s[i])) O.push(s[i++]); else { fail = `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } item(); } };
    if(!s) return bad("Type some numbers with signs between them."); if(/\d\s+\d/.test(String(txt))) return bad("There is no sign between two of the numbers."); expr(); if(!fail && i < s.length) fail = "There is a bracket with nothing to close."; if(fail) return bad(fail); return bkTidy({ N, O, B });
  }
  return { BK, bkDo, bkNum, bkEq, bkTree, bkJoins, bkV, bkRows, bkSame, bkNeed, bkOn, bkX, bkPlaces, bkVT, bkVH, bkTok, bkT, bkH, bkTuck, bkRead };
})();
ENG.wd = (function(HOOK){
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
     WHERE DO THE BRACKETS GO?: settings
     ===================================================================== */
  const STORE = "mmt.whereDoTheBracketsGo.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Move brackets", 2:"Hidden brackets", 3:"Stories", 4:"Calculator" };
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


  /* ================= relate/ints.js: integers on a number line that stands up, lies flat, and swings over at zero (the Integers series) =================
     After stage.js, bits.js, steps.js and parts.js.
       the line   lineI(b, r, t, o) the frame: b the room, r = [a, b] the numbers at its ends, t from 0 (upright) to 1 (flat). F.P(v, off) the point beside v: off > 0 is the side the
                  numbers are on (right of an upright line, under a flat one), off < 0 the side for things and cards. F.V(p) the number level with a point. nlI draws it: st the marks,
                  nb the numbers (a step, a list or a function), turning keeps every mark and number on its own place; no, zo and z0 fade the numbers, zero and its number
       on it      armI an arrow from zero (its length is the size, the way it points is the direction) · pinI a number on a card, joined to its place · archI v going over zero to −v
       words      CTX the six situations: temp, sea, lift, bank, golf, time. Each has its zero, its two directions, and how a number (f for the page, ft for the board), a size and a comparison are said
       numbers    symR(m) an even range that holds ±m · stepI(F) how often a number fits beside the line, tickI(F) a mark · zoomR closing in on part of the line · IN a number in the text, never broken from its sign · oppV(v) the opposite */
  const IN = v => `<span class="nw">${vs(v)}</span>`, oppV = v => v === 0 ? 0 : -v, absI = Math.abs, wayW = v => v > 0 ? "positive" : v < 0 ? "negative" : "zero", LTGT = (a, b) => a < b ? "&lt;" : a > b ? "&gt;" : "=", ltgt = (a, b) => a < b ? "<" : a > b ? ">" : "=";
  const plU = (n, one, many) => `${vs(n)}\u00a0${n === 1 ? one : many}`;
  const CTX = {
    temp:{ t:"Temperature", zero:"0°C", z2:"zero", up:"Above zero", dn:"Below zero", u1:"degree", ft:v => vs(v) + "°C", size:n => plU(n, "degree", "degrees"), more:"warmer", less:"colder", mst:"warmest", lst:"coldest", what:"temperature" },
    sea:{ t:"Sea level", zero:"sea level", z2:"sea level", up:"Above sea level", dn:"Below sea level", u1:"m", ft:v => vs(v) + "\u00a0m", size:n => `${vs(n)}\u00a0m`, more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"height" },
    lift:{ t:"In a lift", zero:"the ground floor", z2:"the ground floor", up:"Above the ground floor", dn:"Below the ground floor", u1:"floor", ft:v => "floor\u00a0" + vs(v), size:n => plU(n, "floor", "floors"), more:"higher", less:"lower", mst:"highest", lst:"lowest", what:"floor" },
    bank:{ t:"Money", zero:"$0", z2:"$0", up:"Money to spend", dn:"Money owed", u1:"$1", ft:v => money(v), size:n => `$${vs(n)}`, more:"has more money", less:"has less money", mst:"most money", lst:"least money", what:"balance" },
    golf:{ t:"Golf", zero:"par", z2:"par", up:"Over par", dn:"Under par", u1:"shot", ft:v => vs(v), size:n => plU(n, "shot", "shots"), more:"took more shots", less:"took fewer shots", mst:"most shots", lst:"fewest shots", what:"score" },
    time:{ t:"A rocket launch", zero:"lift-off", z2:"lift-off", up:"After lift-off", dn:"Before lift-off", u1:"second", ft:v => vs(v) + "\u00a0s", size:n => plU(n, "second", "seconds"), more:"later", less:"earlier", mst:"latest", lst:"earliest", what:"time", flat:true }
  };
  Object.values(CTX).forEach(c => { c.f = v => `<span class="nw">${c.ft(v)}</span>`; });
  const symR = m => { const M = [6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200].find(x => x >= m * 1.02) || Math.ceil(m * 1.1 / 100) * 100; return [-M, M]; };
  /* closing in on part of the line: t from 0 (all of it) to 1, at an even rate of zoom */
  function zoomR(w0, w1, t){ if(!w1 || t <= 0) return w0; if(t >= 1) return w1; const a = w0[1] - w0[0], z = w1[1] - w1[0], w = a * Math.pow(z / a, t), l = lerp(w0[0], w1[0], (a - w) / (a - z || 1)); return [l, l + w]; }
  const STEPS_I = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];

  function lineI(b, r, t, o){
    o = o || {}; const u = G.u, e = t, L0 = Math.max(60, b.h - u * 2.6), L1 = Math.max(60, b.w - u * 3), n = r[1] - r[0], s = lerp(L0 / n, L1 / n, e), th = e * Math.PI / 2, d = [Math.sin(th), -Math.cos(th)], m = [Math.cos(th), Math.sin(th)], c = (r[0] + r[1]) / 2;
    const C0 = [b.x + b.w * (o.fx == null ? .5 : o.fx), b.y + b.h / 2], C1 = [b.x + b.w / 2, b.y + b.h * (o.fy == null ? .56 : o.fy)], C = lerp2(C0, C1, e), Z = [C[0] - d[0] * c * s, C[1] - d[1] * c * s];
    return { Z, d, m, s, t:e, a:r[0], b:r[1], s0:L0 / n, s1:L1 / n, box:b, P:(v, off) => [Z[0] + d[0] * v * s + m[0] * (off || 0), Z[1] + d[1] * v * s + m[1] * (off || 0)], V:p => ((p[0] - Z[0]) * d[0] + (p[1] - Z[1]) * d[1]) / s, off:p => (p[0] - Z[0]) * m[0] + (p[1] - Z[1]) * m[1] };
  }
  /* how often a number fits beside the line: for the way it lies now, or for both ways when it is going to turn */
  function stepI(F, o){ o = o || {}; const fs = o.fs || G.u * .92, w = Math.max(txW(vs(F.a), fs), txW(vs(F.b), fs)), up = F.t < 1 || o.both, fl = F.t > 0 || o.both; return STEPS_I.find(k => (!up || k * F.s0 >= fs * 1.3) && (!fl || k * F.s1 >= w + fs * .55) && (!o.of || k % o.of === 0)) || STEPS_I[STEPS_I.length - 1]; }
  const tickI = (F, k) => [1, 2, 5, 10, 20, 50, 100].find(x => x >= (k || 1) && x * Math.min(F.s0, F.s1) >= 5) || 100;
  /* where the middle of a word goes, so that it clears the line whichever way the line lies */
  const sideI = (F, v, h, fs, off, cls) => { const w = txW(h, fs, cls), g = off < 0 ? -1 : 1, k = absI(off), p = F.P(v, g * lerp(k + w / 2, k + fs * .5, F.t)); return [p[0], p[1] + fs * .34]; };
  function nlI(sp, key, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, fs = o.fs || u * .92, st = o.st || 1, nb = o.nb == null ? stepI(F) : o.nb, L = [], q = (v, z) => { const a = F.P(v, -z), c = F.P(v, z); return `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`; }, e0 = F.P(F.a - u * .85 / F.s), e1 = F.P(F.b + u * .85 / F.s);
    const on = typeof nb === "function" ? nb : Array.isArray(nb) ? v => nb.includes(v) : v => nb > 0 && isInt(v / nb); let mi = "", ma = "";
    for(let i = Math.ceil(F.a / st - 1e-9); i * st <= F.b + 1e-9; i++){ const v = i * st; if(v === 0) continue; if(on(v)){ L.push(v); ma += q(v, u * .46); } else mi += q(v, u * .27); }
    if(Array.isArray(nb)) nb.forEach(v => { if(v && !L.includes(v)){ L.push(v); ma += q(v, u * .46); } });
    const tip = (p, g) => { const h = u * .62, w = u * .34; return `M${f1(p[0] + g * F.d[0] * h)} ${f1(p[1] + g * F.d[1] * h)}L${f1(p[0] + F.m[0] * w)} ${f1(p[1] + F.m[1] * w)}L${f1(p[0] - F.m[0] * w)} ${f1(p[1] - F.m[1] * w)}Z`; };
    sp.push(rawS(key, `<path class="tk" d="${mi || "M0 0"}" stroke="${COL.soft}" stroke-width="1.6" fill="none"/><path class="tk" d="${ma || "M0 0"}" stroke="${COL.line}" stroke-width="2.3" fill="none"/><line x1="${f1(e0[0])}" y1="${f1(e0[1])}" x2="${f1(e1[0])}" y2="${f1(e1[1])}" stroke="${COL.line}" stroke-width="3"/><path d="${tip(e1, 1)}${tip(e0, -1)}" fill="${COL.line}"/>`, { z:1, o:op, lines:[{ x1:e0[0], y1:e0[1], x2:e1[0], y2:e1[1] }] }));
    const no = o.no == null ? 1 : o.no, lab = o.lab || vs, zo = o.zo == null ? 1 : o.zo;
    const in0 = F.a <= 0 && F.b >= 0; if(in0) sp.push(rawS(key + "z", `<path class="tk" d="${q(0, u * .72)}" stroke="${COL.ink}" stroke-width="4" stroke-linecap="round"/>`, { z:1, o:op * zo }));
    /* av: [[v, words, opacity], …] cards that sit among the numbers. A number they cover gives way */
    const under = (v, w) => 1 - Math.max(0, ...(o.av || []).map(([x, h, z]) => absI(x - v) * F.s < lerp(fs * 1.55, (txW(h, u * 1.18) + w) / 2 + u * .5, F.t) ? z == null ? 1 : z : 0));
    L.concat(in0 ? [0] : []).forEach(v => { const h = lab(v), z = v === 0, f = z ? fs * 1.12 : fs, p = sideI(F, v, h, f, u * .78), gv = under(v, txW(h, f)); if(gv <= .02) return; sp.push(txS(key + "n" + v, p[0], p[1], h, { fs:f, c:z ? COL.ink : COL.muted, fix:true, own:true, z:2, o:op * gv * (z ? zo * (o.z0 == null ? 1 : o.z0) : no) })); });
  }
  /* an arrow from zero to v, beside the line. part: how much of it is there; lab: what is written beside it */
  function armI(sp, key, F, v, off, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(!v || part <= .01 || op <= .01) return; const a = F.P(0, off), z = F.P(v * part, off);
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.4, G.u * .26), h0:false, z:2, o:op }));
    if(o.lab){ const fs = o.fs || G.u * 1.02, p = sideI(F, v * part / 2, plain(o.lab), fs, off + (off < 0 ? -1 : 1) * G.u * .42, "ui"); sp.push(txS(key + "t", p[0], p[1], o.lab, { fs, c, cls:"ui", fix:!o.alts, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* a number on a card, joined to its place on the line. lv: how far out it sits (0, 1, 2) */
  const pinW = (h, fs, cls) => txW(h, fs, cls) + fs * .9, pinF = o => (o && o.fs) || G.u * 1.18;
  function pinAt(F, v, h, o){ o = o || {}; const fs = pinF(o), w = pinW(h, fs, o.cls), hh = fs * 1.55, g = o.gap == null ? G.u * 1.25 : o.gap, lv = o.lv || 0, st = lerp(w + G.u * .5, hh + G.u * .4, F.t), off = o.at == null ? g + lerp(w, hh, F.t) / 2 + lv * st : o.at; return { p:F.P(v, -off), w, h:hh, fs, off }; }
  function pinI(sp, key, F, v, h, c, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return null; const Q = pinAt(F, v, h, o), p = o.p || Q.p, q = F.P(v), dv = [q[0] - p[0], q[1] - p[1]], k = Math.min(1, Math.min(Q.w / 2 / Math.max(1e-6, absI(dv[0])), Q.h / 2 / Math.max(1e-6, absI(dv[1])))), a = [p[0] + dv[0] * k, p[1] + dv[1] * k];
    if(o.stem !== 0) sp.push(lnS(key + "s", a, q, c, { sw:2.2, z:2, o:op * (o.stem == null ? 1 : o.stem), dash:o.dash }), dotS(key + "d", q, c, G.u * .3, { z:3, o:op * (o.stem == null ? 1 : o.stem) }));
    sp.push(rawS(key + "b", `<rect x="${f1(p[0] - Q.w / 2)}" y="${f1(p[1] - Q.h / 2)}" width="${f1(Q.w)}" height="${f1(Q.h)}" rx="${f1(Q.h * .26)}" fill="${o.f || "#fff"}" stroke="${o.sc || c}" stroke-width="${o.sel ? 3.6 : 2.3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`, { z:3, o:op, keep:{ x0:p[0] - Q.w / 2, x1:p[0] + Q.w / 2, y0:p[1] - Q.h / 2, y1:p[1] + Q.h / 2 } }), txS(key + "t", p[0], p[1] + Q.fs * .34, h, { fs:Q.fs, c, cls:o.cls, halo:false, fix:true, own:true, z:4, o:op }));
    return { x:p[0], y:p[1], w:Q.w, h:Q.h, tip:q };
  }
  /* two pins that would touch: the one further out goes to the next row */
  const apartI = (F, a, b, wa, wb, fs) => absI(a - b) * F.s < lerp(fs * 1.8, (wa + wb) / 2 + G.u * .3, F.t);
  /* v goes over zero to −v, a part t of the way. The arch is as wide as the trip and no taller than the room */
  function archP(F, v, t, room){ const A = Math.PI * t, w = absI(v), h = Math.min(w * F.s, room); return F.P(v * Math.cos(A), -h * Math.sin(A)); }
  function archI(sp, key, F, v, t, c, room, o){
    o = o || {}; if(!v || t <= .005) return; const P = []; for(let i = 0; i <= 30; i++) P.push(archP(F, v, t * i / 30, room)); sp.push(plS(key, P, c, { sw:2.4, dash:"7 6", z:1, soft:true, o:o.o == null ? .75 : o.o }));
    if(t < .995) sp.push(dotS(key + "d", P[30], c, G.u * .32, { z:4 })); else sp.push(dotS(key + "e", F.P(-v), c, G.u * .3, { z:3 }));
  }
  const archRoom = F => Math.max(G.u * 2, lerp(Math.min(F.Z[0] - F.box.x, F.box.w * .46), F.Z[1] - F.box.y, F.t) - G.u * .9);
  /* equal jumps along the line, each with what it is worth. part: how many of them are there yet */
  function hopsI(sp, key, F, from, step, n, c, part, lab){
    const h = Math.min(absI(step) * F.s * .5, G.u * 1.5), fs = G.u * .82, T = n * (part == null ? 1 : part); let d = ""; const A = v => { const p = F.P(v); return `${f1(p[0])} ${f1(p[1])}`; };
    for(let i = 0; i < n; i++){ const t = clamp(T - i, 0, 1); if(t <= 0) break; const a = from + i * step, z = a + step * t, m = F.P((a + z) / 2, -h * 1.9 * Math.min(1, t * 1.2)); d += `M${A(a)}Q${f1(m[0])} ${f1(m[1])} ${A(z)}`; if(lab && t >= 1){ const p = sideI(F, a + step / 2, lab, fs, -h - G.u * .2); if(absI(step) * F.s > lerp(fs * 1.15, txW(lab, fs) + 4, F.t)) sp.push(txS(key + "t" + i, p[0], p[1], lab, { fs, c, fix:true, own:true, z:3 })); } }
    if(d) sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`, { z:2 }));
  }
  /* from a to b, with how far it is */
  function spanI(sp, key, F, a, b, off, c, lab, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, part = o.part == null ? 1 : o.part; if(op <= .01 || part <= .01) return; const z = lerp(a, b, part), e = G.u * .42, A = F.P(a, off - e), B = F.P(a, off + e), C = F.P(z, off - e), D = F.P(z, off + e);
    sp.push(lnS(key, F.P(a, off), F.P(z, off), c, { sw:2.8, z:2, o:op }), lnS(key + "a", A, B, c, { sw:2.8, z:2, o:op }), lnS(key + "b", C, D, c, { sw:2.8, z:2, o:op }));
    if(lab){ const fs = o.fs || G.u * 1.12, p = sideI(F, (a + z) / 2, plain(lab), fs, off + (off < 0 ? -1 : 1) * G.u * .5, "ui"); sp.push(txS(key + "t", p[0], p[1], lab, { fs, c, cls:"ui", fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }


  /* ================= relate/zpairs.js: adding and subtracting integers as arrows on a flat line, and as tiles under the steps they match (the Integers series) =================
     After ints.js. One tile is one step of the line, and sits right under it: 1s in the top row, −1s in the bottom row. A 1 over a −1 is a zero pair, and on the line it is one step there and one step back.
       numbers    sgZ(v) its sign · colS(v) blue above zero, orange below · filS(v) the same, pale · opZ(q) q.a + q.b or q.a − q.b · shortZ(q) how many zero pairs a subtraction needs, haveZ(q) how many tiles of the right kind are there already · spanZ(q) every place the arrows go
       the room   roomZ(b, r, o) the frame (a lineI) with rows of arrows over the line and tiles under it: o = { arr, til, rows, top, bot }. F.ay(row) and F.ty(row) are the heights of an arrow and of a row of tiles
       pieces     tilesI(sp, key, F, from, to, sign, o) a run of tiles, laid from one number towards another: part how much of it, gh from 0 (there) to 1 (taken out: only a dashed edge), dx, dy, seam a line between runs · ringsI round zero pairs ·
                  arrZ an arrow in a row above the line · turnZ an arrow that turns round on its tail · rowT(sp, key, x, y, [[words, colour, opacity] …], fs) one line of maths, each part with its own colour
       the whole  duoS(sp, F, q, P) a sum at any moment. P = { a1, b1 how much of each number is in, ring zero pairs marked, zp zero pairs put in, tk taken out, fin the answer, arr, til, cap words under the tiles } */
  const sgZ = v => v < 0 ? -1 : v > 0 ? 1 : 0, colS = v => v < 0 ? COL.step : COL.start, filS = v => v < 0 ? "#ffedd5" : "#dbeafe";
  const opZ = q => q.op === "+" ? q.a + q.b : q.a - q.b, haveZ = q => sgZ(q.a) === sgZ(q.b) ? absI(q.a) : 0, shortZ = q => Math.max(0, absI(q.b) - haveZ(q));
  /* a subtraction that is short: the zero pairs go from a to here and back */
  const farZ = q => { const s = sgZ(q.b), n = shortZ(q); return haveZ(q) ? q.a + s * n : q.a - s * n; };
  const spanZ = q => { const P = [0, q.a, opZ(q)]; if(q.op === "-"){ if(shortZ(q)) P.push(farZ(q)); P.push(q.a + q.b); } return [Math.min(...P), Math.max(...P)]; };
  function winZ(lo, hi, least){ const n = hi - lo, p = Math.max(1, Math.round(n * .05)); lo -= p; hi += p; const m = least || 10; while(hi - lo < m) hi - 0 <= 0 - lo ? hi++ : lo--; return [lo, hi]; }
  function roomZ(b, r, o){
    o = o || {}; const u = G.u, s0 = Math.max(60, b.w - u * 3) / (r[1] - r[0]), th = o.til === false ? 0 : clamp(s0 * .92, u * 1.05, u * 1.95), g = u * .3, rows = o.arr === false ? 0 : o.rows || 2, top = o.top == null ? u * 2.7 : o.top, bot = o.bot || 0, up0 = rows ? u * 1.1 + rows * u * 2.05 : u * 1, dn = th ? u * 2.35 + th * 2 + g + u * 1.5 : u * 2.2, T = top + up0 + dn + bot, k = T > b.h && rows ? clamp((b.h - top - dn - bot - u * 1.1) / (rows * u * 2.05), .6, 1) : 1, up = rows ? u * 1.1 + rows * u * 2.05 * k : up0, free = Math.max(0, b.h - top - up - dn - bot), y = b.y + top + up + free * .5;
    const F = lineI(b, r, 1, { fy:(y - b.y) / b.h }); return Object.assign(F, { th, tg:g, k, ay:row => -(u * 1.35 + row * u * 2.05 * k), ty:row => u * 2.35 + row * (th + g), top:b.y + top * .5 + free * .22 });
  }
  function tilesI(sp, key, F, a, z, s, o){
    o = o || {}; const n = absI(z - a), part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o, gh = o.gh || 0; if(n < 1e-6 || part <= .005 || op <= .01 || !F.th) return;
    const d = sgZ(z - a), row = o.row == null ? s > 0 ? 0 : 1 : o.row, h = F.th, y = F.Z[1] + F.ty(row) + (o.dy || 0), c = colS(s), f = filS(s), big = F.s >= 17, each = F.s >= 9, X = v => F.Z[0] + v * F.s + (o.dx || 0); let a1 = "", a2 = "", tx = "";
    const box = (x0, w, oq) => { const i = Math.min(1.6, w * .07); a1 += `<rect class="tz" x="${f1(x0 + i)}" y="${f1(y)}" width="${f1(Math.max(.5, w - 2 * i))}" height="${f1(h)}" rx="${f1(Math.min(h, w) * .2)}"${oq < 1 ? ` opacity="${oq.toFixed(2)}"` : ""}/>`; };
    if(each) for(let i = 0; i < Math.round(n); i++){ const t = clamp(part * n - i, 0, 1); if(t <= 0) break; const L = Math.min(a + d * i, a + d * (i + 1)); box(X(L), F.s, t); if(big && t > .5) tx += `<text class="mt" x="${f1(X(L + .5))}" y="${f1(y + h * .5 + Math.min(h * .5, F.s * .46) * .34)}" font-size="${f1(Math.min(h * .5, F.s * .46))}" text-anchor="middle" fill="${c}">${s < 0 ? MINUS + "1" : "1"}</text>`; }
    else box(X(Math.min(a, a + d * n * part)), n * part * F.s, 1);
    a2 = a1;
    sp.push(rawS(key, `${gh < 1 ? `<g fill="${f}" stroke="${c}" stroke-width="${each ? 1.7 : 2.2}" opacity="${(1 - gh).toFixed(3)}">${a1}</g><g opacity="${(1 - gh).toFixed(3)}">${tx}</g>` : ""}${gh > 0 ? `<g fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 3" opacity="${(gh * .55).toFixed(3)}">${a2}</g>` : ""}`, { z:2, o:op }));
    if(!each && gh < .5 && n * part * F.s > G.u * 1.6) sp.push(txS(key + "n", X(a + d * n * part / 2), y + h * .5 + G.u * .36, vs(s * Math.round(n * part)), { fs:G.u * 1.02, c, halo:false, fix:true, own:true, z:3, o:op * (1 - gh * 2) }));
  }
  function ringsI(sp, key, F, a, z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, n = Math.round(absI(z - a)); if(!n || op <= .01 || !F.th) return; const u = G.u, y0 = F.Z[1] + F.ty(0) - u * .22, h = 2 * F.th + F.tg + u * .44, lo = Math.min(a, z), one = F.s >= 14; let d = "";
    for(let i = 0; i < (one ? n : 1); i++){ const x = F.Z[0] + (lo + i) * F.s, w = one ? F.s : n * F.s, g = one ? Math.min(1.2, w * .04) : -2; d += `<rect class="rz" x="${f1(x + g)}" y="${f1(y0)}" width="${f1(w - 2 * g)}" height="${f1(h)}" rx="${f1(Math.min(w * .3, u * .5))}"/>`; }
    sp.push(rawS(key, `<g fill="#ccfbf1" stroke="${COL.tealD}" stroke-width="2.2">${d}</g>`, { z:1, o:op }));
    if(o.cap){ const fs = u * .98, w = txW(o.cap, fs, "ui"), x = clamp(F.Z[0] + (lo + n / 2) * F.s, F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "t", x, y0 + h + u * 1.12, o.cap, { fs, c:COL.tealD, cls:"ui", fix:true, own:true, o:op })); }
  }
  /* from x0 to x1 in a row above the line */
  function arrZ(sp, key, F, x0, x1, row, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(x0 === x1 || part <= .01 || op <= .01) return; const u = G.u, off = typeof row === "number" ? F.ay(row) : row[0], x = lerp(x0, x1, part), a = F.P(x0, off), z = F.P(x, off);
    if(o.drop !== false) sp.push(lnS(key + "d", F.P(x, off), F.P(x, -u * .3), "#94a3b8", { sw:1.6, dash:"2 4", z:1, o:op * .8 }));
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.2, u * .24), h0:false, dash:o.dash, z:2, o:op }), dotS(key + "o", a, c, u * .2, { z:2, o:op }));
    if(o.lab){ const fs = o.fs || u * 1.05, w = txW(o.lab, fs), m = clamp((a[0] + z[0]) / 2, F.box.x + w / 2, F.box.x + F.box.w - w / 2); sp.push(txS(key + "t", m, a[1] - u * .42, o.lab, { fs, c, fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* an arrow of v that stands at x turns round on its tail: t from 0 (v) to 1 (−v) */
  function turnZ(sp, key, F, x, v, t, row, o){
    o = o || {}; const u = G.u, off = F.ay(row), A = Math.PI * t, w = absI(v) * F.s, h = Math.min(w, o.room || u * 5), a = F.P(x, off), z = [a[0] + sgZ(v) * w * Math.cos(A), a[1] - h * Math.sin(A)], c = mixC(colS(v), colS(-v), seg(t, .35, .65)), P = []; for(let i = 0; i <= 24; i++){ const B = A * i / 24; P.push([a[0] + sgZ(v) * w * Math.cos(B), a[1] - h * Math.sin(B)]); }
    if(t > .02) sp.push(plS(key + "p", P, "#94a3b8", { sw:2, dash:"3 6", z:1, soft:true, o:.8 })); sp.push(linS(key, a, z, c, { sw:Math.max(3.2, u * .24), h0:false, z:3 }), dotS(key + "o", a, c, u * .24, { z:3 }));
    return { a, z, c };
  }
  function rowT(sp, key, x, y, L, fs, o){
    o = o || {}; const g = fs * .26, W = L.map(z => txW(z[0], fs, z[3])), w = W.reduce((a, v) => a + v, 0) + g * (L.length - 1); let at = x - w / 2; const B = [];
    L.forEach((z, i) => { const c = at + W[i] / 2; if((z[2] == null ? 1 : z[2]) > .01) sp.push(txS(key + i, c, y, z[0], { fs, c:z[1] || COL.ink, cls:z[3], fix:true, own:true, z:3, o:(z[2] == null ? 1 : z[2]) * (o.o == null ? 1 : o.o) })); B.push({ x:c, y, w:W[i] }); at += W[i] + g; }); return B;
  }

  /* ---------------- a sum at any moment ---------------- */
  function duoS(sp, F, q, P){
    const u = G.u, { a, b, op } = q, r = opZ(q), s1 = sgZ(a), s2 = sgZ(b), A = P.arr !== false, T = P.til !== false, f = P.fin || 0, a1 = P.a1 == null ? 1 : P.a1, b1 = P.b1 || 0, zp = P.zp || 0, tk = P.tk || 0, rg = P.ring || 0, dim = 1 - .62 * f, K = P.key || "";
    /* two runs end to end, that go in one after the other */
    const run2 = (key, x0, xm, x1, s, part, g0, g1, o) => { const n0 = absI(xm - x0), n1 = absI(x1 - xm), t = part * (n0 + n1); if(n0) tilesI(sp, K + key + "0", F, x0, xm, s, Object.assign({ part:clamp(t / n0, 0, 1), gh:g0 }, o)); if(n1) tilesI(sp, K + key + "1", F, xm, x1, s, Object.assign({ part:clamp((t - n0) / n1, 0, 1), gh:g1 }, o)); };
    if(op === "+"){
      const p = s1 * s2 < 0 ? Math.min(absI(a), absI(b)) : 0;
      if(T){ if(p) ringsI(sp, K + "rg", F, a, a - s1 * p, { o:rg * (1 - f * .75), cap:P.cap === false ? "" : `${p} zero ${p === 1 ? "pair" : "pairs"}` }); run2("ta", 0, a - s1 * p, a, s1, a1, 0, f); run2("tb", a, a + s2 * p, a + b, s2, b1, f, 0); }
      if(A){ arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1), o:dim }); arrZ(sp, K + "ab", F, a, a + b, 1, colS(b), { part:b1, lab:vs(b), lo:seg(b1, .6, 1), o:dim }); }
    } else {
      const n = shortZ(q), hv = haveZ(q), m = farZ(q);
      if(!n){
        if(T){ run2("ta", 0, r, a, s1, a1, 0, tk); if(P.mark && r !== a) markI(sp, K + "mk", F, r, a, s1, P.mark * (1 - tk)); }
        if(A){ arrZ(sp, K + "aa", F, 0, tk > 0 ? lerp(a, r, tk) : a, 0, colS(a), { part:a1, lab:tk < .5 ? vs(a) : r ? vs(r) : "", lo:tk > 0 ? absI(tk - .5) * 2 : seg(a1, .6, 1), o:r === 0 && tk > .9 ? 0 : 1 }); if(tk > 0) arrZ(sp, K + "at", F, r, a, 1, colS(b), { dash:"6 5", lab:P.out || "", o:tk * .75, drop:false }); }
      } else {
        const stay = -s2, go = hv ? 1 : 0, sl = go ? seg(tk, .45, 1) : 0, gt = go ? seg(tk, 0, .5) : tk, o1 = seg(zp, 0, .5), o2 = seg(zp, .5, 1);
        if(T){
          if(zp > 0) ringsI(sp, K + "rg", F, a, m, { o:seg(zp, .7, 1) * (1 - seg(tk, 0, .3)), cap:P.cap === false ? "" : `${n} zero ${n === 1 ? "pair" : "pairs"}` });
          if(a) tilesI(sp, K + "ta", F, 0, a, s1, { part:a1, gh:go ? gt : 0 });
          if(P.mark && hv) markI(sp, K + "mk", F, 0, a, s1, P.mark * (1 - gt));
          tilesI(sp, K + "to", F, a, m, go ? s2 : stay, { part:o1, gh:go ? gt : 0 });
          tilesI(sp, K + "tk", F, m, a, go ? stay : s2, { part:o2, gh:go ? 0 : gt, dx:-m * F.s * sl });
        }
        if(A){
          if(a) arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1) * (go ? 1 - gt * .4 : 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          arrZ(sp, K + "ao", F, a, m, 1, colS(go ? s2 : stay), { part:o1, lab:vs((go ? s2 : stay) * n), lo:seg(o1, .6, 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          const d = -m * sl; arrZ(sp, K + "ak", F, m + d, a + d, [lerp(F.ay(2), F.ay(0), sl)], colS(go ? stay : s2), { part:o2, lab:vs((go ? stay : s2) * n), lo:seg(o2, .6, 1), dash:!go && gt > .5 ? "6 5" : "", o:go ? 1 : 1 - gt * .55 });
        }
      }
    }
    if(f > 0){ if(r) sp.push(linS(K + "rs", F.P(0), F.P(r * f), COL.ans, { sw:Math.max(5, u * .34), h0:false, z:3 })); sp.push(dotS(K + "rd", F.P(r * f), COL.ans, u * .36, { z:4, o:seg(f, .3, .8) })); const h = vs(r), fs = u * 1.28, p = sideI(F, r, h, fs, u * .72); sp.push(txS(K + "rn", p[0], p[1], h, { fs, c:COL.ans, bg:"#dcfce7", bc:COL.ans, fix:true, own:true, z:4, o:seg(f, .6, 1) })); }
  }
  /* the tiles that could be taken out, marked */
  function markI(sp, key, F, a, z, s, op){ if(op <= .01 || !F.th || a === z) return; const u = G.u, lo = Math.min(a, z), y = F.Z[1] + F.ty(s > 0 ? 0 : 1); sp.push(rawS(key, `<rect x="${f1(F.Z[0] + lo * F.s - 2)}" y="${f1(y - 3)}" width="${f1(absI(z - a) * F.s + 4)}" height="${f1(F.th + 6)}" rx="${f1(u * .4)}" fill="none" stroke="${COL.live}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:3, o:op })); }


  /* ================= relate/brk.js: a row of numbers and signs, and where its brackets are (the Integers series) =================
     After parts.js and ints.js.  A row is E = { N:[−3, 5, −2, 4], O:["+", "*", "-"], B:[[0, 1]] }: the numbers, what is between them, and the pairs of brackets (from number 0 to number 1). A value
     is exact: a whole number, or { n, d }. Dividing by 0 gives null. A negative number’s own brackets are not in B; they are written when they are needed.
       what it says   bkTree(E) which two parts are joined, and when: a join is { i, j, k, op, a, b, lv } · bkJoins(E) the joins in the order they are done · bkV(E) its value · bkFold(E, join) the row with that join done
                      bkRows(E) every row down to the answer · bkSame(E, F) are they equal whatever the numbers are? · bkNeed(E, m) does it need pair m? · bkPlaces(n, most) every way to put brackets in
       writing        bkT(E) on the board · bkH(E, value) in a card, with the brackets in purple, and a line may break before a sign · bkTuck(html) keeps a full stop with its row · bkVT, bkVH a value · bkTok(E) the pieces, one by one · bkRead("(−8 + 2) / −3") → E or { err }
       the picture    bkLay(E, x, y, fs) where each piece goes · bkRowS draws them, bkMix(A, L, t) glides from one row to another · joinS the joins under them: o.t how many are done, o.ask the one with a ? */
  const BK = { "+":"+", "-":MINUS, "*":"×", "/":"÷" }, bkF = (n, d) => { if(!d) return null; if(d < 0){ n = -n; d = -d; } const g = gcd(absI(n), d) || 1; return { n:n / g || 0, d:d / g }; }, bkQ = v => typeof v === "number" ? { n:v, d:1 } : v, bkN = q => q && q.d === 1 ? q.n : q;
  const bkDo = (op, x, y) => { x = bkQ(x); y = bkQ(y); return !x || !y ? null : bkN(op === "+" ? bkF(x.n * y.d + y.n * x.d, x.d * y.d) : op === "-" ? bkF(x.n * y.d - y.n * x.d, x.d * y.d) : op === "*" ? bkF(x.n * y.n, x.d * y.d) : bkF(x.n * y.d, x.d * y.n)); };
  const bkNum = v => typeof v === "number" ? v : v ? v.n / v.d : NaN, bkEq = (a, b) => a == null || b == null ? a == b : bkNum(a) === bkNum(b);
  /* a pair that says nothing: round one number, or round the whole row */
  const bkTidy = E => { const n = E.N.length, seen = new Set(); return { N:E.N, O:E.O, B:(E.B || []).filter(([a, b]) => { const k = a + "," + b; if(a >= b || a === 0 && b === n - 1 || seen.has(k)) return false; seen.add(k); return true; }) }; };
  function bkTree(E){
    const go = (lo, hi, whole) => {
      const it = [], op = []; let i = lo;
      while(i <= hi){ const g = E.B.filter(b => b[0] === i && b[1] <= hi && !(b[0] === lo && b[1] === hi && whole)).sort((a, b) => b[1] - a[1])[0]; if(g){ it.push(go(g[0], g[1], true)); i = g[1] + 1; } else { it.push({ i, j:i, leaf:true, lv:0, v:E.N[i] }); i++; } if(i <= hi) op.push(i - 1); }
      const run = S1 => { for(let z = 0; z < op.length;){ if(S1.includes(E.O[op[z]])){ const a = it[z], b = it[z + 1], k = op[z], o = E.O[k]; it.splice(z, 2, { i:a.i, j:b.j, k, op:o, a, b, lv:1 + Math.max(a.lv, b.lv), v:bkDo(o, a.v, b.v) }); op.splice(z, 1); } else z++; } };
      run(["*", "/"]); run(["+", "-"]); return it[0];
    };
    return go(0, E.N.length - 1, true);
  }
  const bkJoins = E => { const L = [], go = t => { if(t.leaf) return; go(t.a); go(t.b); L.push(t); }; go(bkTree(E)); return L; }, bkV = E => bkTree(E).v;
  const bkFold = (E, t) => { const d = t.j - t.i, mv = x => x <= t.i ? x : x >= t.j ? x - d : t.i; return bkTidy({ N:[...E.N.slice(0, t.i), t.v, ...E.N.slice(t.j + 1)], O:[...E.O.slice(0, t.i), ...E.O.slice(t.j)], B:E.B.map(([a, b]) => [mv(a), mv(b)]) }); };
  const bkRows = E => { const L = [E]; let x = E; while(x.N.length > 1){ const J = bkJoins(x)[0]; if(J.v == null) break; x = bkFold(x, J); L.push(x); } return L; };
  /* equal whatever the numbers are: tried with three sets of numbers, worked out mod a prime */
  const BKP = 1000003, bkMul = (a, b) => a * b % BKP, bkInv = a => { let r = 1, e = BKP - 2; a %= BKP; while(e){ if(e & 1) r = bkMul(r, a); a = bkMul(a, a); e >>= 1; } return r; }, BKR = [[7, 31, 113, 577, 1009, 40009], [90001, 17, 5003, 271, 65537, 11], [401, 77777, 19, 30011, 5, 123457]];
  const bkMod = (E, R) => { const go = t => { if(t.leaf) return R[t.i]; const x = go(t.a), y = go(t.b); return t.op === "+" ? (x + y) % BKP : t.op === "-" ? (x - y + BKP) % BKP : t.op === "*" ? bkMul(x, y) : bkMul(x, bkInv(y)); }; return go(bkTree(E)); };
  const bkSame = (E, F) => E.N.length === F.N.length && BKR.every(R => bkMod(E, R) === bkMod(F, R)), bkOff = (E, m) => ({ N:E.N, O:E.O, B:E.B.filter((x, i) => i !== m) }), bkNeed = (E, m) => !bkSame(E, bkOff(E, m)), bkOn = (E, B) => ({ N:E.N, O:E.O, B });
  const bkX = (a, b) => a[0] < b[0] && b[0] <= a[1] && a[1] < b[1] || b[0] < a[0] && a[0] <= b[1] && b[1] < a[1];   // two pairs that cross
  const PLM = new Map();
  function bkPlaces(n, most){
    const key = n + "/" + most; if(PLM.has(key)) return PLM.get(key); const P = []; for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++) if(j - i < n - 1) P.push([i, j]);
    const out = [[]], go = (from, B) => { if(B.length >= most) return; for(let z = from; z < P.length; z++){ if(B.some(b => bkX(b, P[z]))) continue; const C = B.concat([P[z]]); out.push(C); go(z + 1, C); } }; go(0, []); PLM.set(key, out); return out;
  }

  /* ---------------- writing it ---------------- */
  const bkVT = v => v == null ? "?" : typeof v === "number" ? vs(v) : ratT({ n:v.n, d:v.d, v:v.n / v.d }), bkVH = v => v == null ? "?" : typeof v === "number" ? IN(v) : `<span class="nw">${v.n < 0 ? MINUS : ""}${absI(v.n) > v.d ? vs(Math.floor(absI(v.n) / v.d)) : ""}${FR(vs(absI(v.n) % v.d), vs(v.d))}</span>`;
  /* the pieces in order: { t the words, k "(" ")" "n" or "o", i which number or sign, p which pair }. A pair with another pair inside it is written [ ] */
  function bkTok(E){
    const T = [], big = E.B.map(b => E.B.some(c => c !== b && c[0] >= b[0] && c[1] <= b[1])), L = E.B.map((b, p) => ({ b, p, w:b[1] - b[0] }));
    E.N.forEach((v, i) => {
      const op = L.filter(z => z.b[0] === i).sort((a, b) => b.w - a.w), cl = L.filter(z => z.b[1] === i).sort((a, b) => a.w - b.w); op.forEach(z => T.push({ t:big[z.p] ? "[" : "(", k:"(", p:z.p, i }));
      const own = bkNum(v) < 0 && i > 0 && !op.length; T.push({ t:own ? `(${bkVT(v)})` : bkVT(v), k:"n", i, own }); cl.forEach(z => T.push({ t:big[z.p] ? "]" : ")", k:")", p:z.p, i })); if(i < E.O.length) T.push({ t:BK[E.O[i]], k:"o", i });
    }); return T;
  }
  const bkT = E => bkTok(E).map(z => z.k === "o" ? ` ${z.t} ` : z.t).join("");
  function bkH(E, r, o){
    o = o || {}; let out = "", cur = ""; const end = () => { if(cur) out += (out ? " " : "") + `<span class="nw">${cur}</span>`; cur = ""; };
    bkTok(E).forEach(z => { if(z.k === "o"){ end(); cur = z.t + " "; } else cur += z.k === "n" ? z.t : `<b class="gb${o.dim === z.p ? " dm" : ""}">${z.t}</b>`; }); end(); return `<span class="eqn bkx">${o.eq ? out.replace(/^<span class="nw">/, `<span class="nw">= `) : out}${r === undefined ? "" : ` <span class="nw">= ${bkVH(r)}</span>`}<!--e--></span>`;
  }
  /* a full stop or a question mark after a row goes inside it, so that it never starts the next line */
  const bkTuck = s => typeof s === "string" ? s.replace(/((?:<\/span>)*)<!--e--><\/span>([.,?;:]+)/g, (m, a, p) => a ? `${`<b class="pu">${p}</b>`}${a}</span>` : m) : s;
  /* as it is typed: 1 to 8 numbers with + − × ÷ between them, and brackets. Brackets round one number are its own */
  function bkRead(txt){
    const s = String(txt || "").replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×xX·∙]/g, "*").replace(/[÷:]/g, "/").replace(/[\[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, ""), bad = m => ({ err:m }); let i = 0; const N = [], O = [], B = []; let fail = "";
    const item = () => {
      if(s[i] === "("){ i++; const a = N.length; expr(); if(fail) return; if(s[i] !== ")"){ fail = "A bracket isn’t closed."; return; } i++; if(N.length - 1 > a) B.push([a, N.length - 1]); return; }
      const m = s.slice(i).match(/^[+-]?\d{1,6}(?!\d)/); if(!m){ fail = i >= s.length ? "Something is missing at the end." : s[i] === ")" ? "There is a bracket with nothing to close." : /^[+-]\(/.test(s.slice(i)) ? "Put a number in front of that bracket." : `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } N.push(+m[0] || 0); i += m[0].length;
    };
    const expr = () => { item(); while(!fail && i < s.length && s[i] !== ")"){ if(s[i] === "(") O.push("*"); else if(/[-+*/]/.test(s[i])) O.push(s[i++]); else { fail = `I can’t read this part: ${s.slice(i, i + 6).replace(/-/g, MINUS)}`; return; } item(); } };
    if(!s) return bad("Type some numbers with signs between them."); if(/\d\s+\d/.test(String(txt))) return bad("There is no sign between two of the numbers."); expr(); if(!fail && i < s.length) fail = "There is a bracket with nothing to close."; if(fail) return bad(fail); return bkTidy({ N, O, B });
  }

  /* ---------------- the picture: the row, and the joins under it ----------------
     bkLay gives each piece its place: { T, X:[the middle of each piece], xn:[the middle of each number], w } */
  const bkGap = z => z.k === "o" ? .3 : 0;
  function bkW(E, fs){ return bkTok(E).reduce((a, z) => a + txW(z.t, fs) + 2 * bkGap(z) * fs, 0); }
  function bkLay(E, x, y, fs){ const T = bkTok(E), w = bkW(E, fs), X = [], xn = [], xo = []; let at = x - w / 2; T.forEach(z => { const g = bkGap(z) * fs, zw = txW(z.t, fs); at += g; const c = at + zw / 2; X.push(c); if(z.k === "n") xn[z.i] = c; if(z.k === "o") xo[z.i] = c; at += zw + g; }); return { T, X, xn, xo, w, x, y, fs, E }; }
  /* part of the way from one row to another with the same numbers: the numbers and signs glide, and new brackets fade in */
  const bkId = (E, z) => z.k === "n" || z.k === "o" ? z.k + z.i : z.k + E2k(E.B[z.p]);
  function bkMix(A, L, t){ if(!A || t >= 1 || A.E.N.length !== L.E.N.length) return L; const at = new Map(A.T.map((z, i) => [bkId(A.E, z), A.X[i]])), X = [], xn = [], xo = [], op = []; L.T.forEach((z, i) => { const a = at.get(bkId(L.E, z)), x = a == null ? L.X[i] : lerp(a, L.X[i], t); X.push(x); op.push(a == null ? t : 1); if(z.k === "n") xn[z.i] = x; if(z.k === "o") xo[z.i] = x; }); return Object.assign({}, L, { X, xn, xo, op, x:lerp(A.x, L.x, t), w:lerp(A.w, L.w, t), y:lerp(A.y, L.y, t) }); }
  function bkRowS(sp, key, L, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .01) return; L.T.forEach((z, i) => { const id = bkId(L.E, z), br = z.k === "(" || z.k === ")", d = o.pin && br && o.pin(L.E.B[z.p]); sp.push(txS(`${key}${id}`, L.X[i], L.y, z.t, { fs:L.fs, c:o.col ? o.col(z) : br ? d || COL.times : COL.ink, fix:true, own:true, halo:false, z:3, o:op * (L.op ? L.op[i] : 1) })); });
  }
  const E2k = b => b[0] + "_" + b[1];
  /* the joins: a line from each part, the sign where they meet, and what they make. o.dy between levels, o.t how many joins are done (2.5: the third is half way), o.ask shows a ? for the join being done, o.last the colour of the last one */
  function joinS(sp, key, L, o){
    const u = G.u, J = bkJoins(L.E), dy = o.dy, fs = o.fs || Math.min(L.fs * .92, u * 1.35), t = o.t == null ? J.length : o.t, op = o.o == null ? 1 : o.o, P = new Map(), shp = n => n.leaf ? n.i : `(${shp(n.a)}${shp(n.b)})`, at = n => n.leaf ? [L.xn[n.i], L.y + L.fs * .34] : P.get(n); if(op <= .01) return P;
    J.forEach((n, m) => { const x = (at(n.a)[0] + at(n.b)[0]) / 2; P.set(n, [x, L.y + L.fs * .34 + n.lv * dy]); });
    const r = Math.min(u * .62, dy * .24), sg = dy >= u * 2.1;
    J.forEach((n, m) => {
      const p = clamp(t - m, 0, 1); if(p <= .01) return; const [x, y] = P.get(n), k = shp(n), A = at(n.a), Bp = at(n.b), ya = A[1] + (n.a.leaf ? 0 : fs * .42), yb = Bp[1] + (n.b.leaf ? 0 : fs * .42), ym = y - fs * 1.02 - (sg ? r : 0), on = m === Math.ceil(t) - 1 && o.live !== false, c = on ? COL.live : "#94a3b8", w = ease(seg(p, 0, .55)), f = seg(p, .55, 1), z = m === J.length - 1 ? o.last || COL.ans : colS(bkNum(n.v) || 0);
      const leg = (X, Y) => { const y2 = lerp(Y, ym, w); return `M${f1(X)} ${f1(Y)}C${f1(X)} ${f1(lerp(Y, y2, .6))} ${f1(lerp(X, x, w * .9))} ${f1(lerp(Y, y2, .55))} ${f1(lerp(X, x, w))} ${f1(y2)}`; };
      sp.push(rawS(`${key}l${k}`, `<path d="${leg(A[0], ya)}${leg(Bp[0], yb)}" fill="none" stroke="${c}" stroke-width="${f1(on ? Math.max(2.8, u * .19) : 2)}" stroke-linecap="round"/>`, { z:1, o:op }));
      if(sg) sp.push(rawS(`${key}s${k}`, `<circle cx="${f1(x)}" cy="${f1(ym)}" r="${f1(r)}" fill="#fff" stroke="${c}" stroke-width="2"/><text class="mt" x="${f1(x)}" y="${f1(ym + r * .62)}" font-size="${f1(r * 1.75)}" text-anchor="middle" fill="${on ? COL.live : COL.line}">${BK[n.op]}</text>`, { z:2, o:op * seg(p, .35, .6) }));
      const h = o.ask && on ? "?" : bkVT(n.v); if(f > .01 || o.ask && on) sp.push(txS(`${key}v${k}`, x, y + fs * .3, h, { fs, c:h === "?" ? COL.unk : z, bg:h === "?" ? "#fce7f3" : m === J.length - 1 ? o.lastB || "#dcfce7" : filS(bkNum(n.v) || 1), bc:h === "?" ? COL.unk : z, fix:true, own:true, z:3, o:op * (h === "?" ? w : f) }));
    });
    return P;
  }


  /* =====================================================================
     WORDS AND SYMBOLS
     ===================================================================== */
  const NAMES = ["Ana", "Ben", "Cleo", "Dan", "Ella", "Finn", "Grace", "Hugo", "Isla", "Jack", "Kiri", "Leo", "Mia", "Noah", "Omar", "Priya"];
  const NW = t => `<span class="nw">${t}</span>`, numB = v => v < 0 ? `(${vs(v)})` : vs(v), EX = (N, O, B) => ({ N, O, B:B || [] }), H = (E, r) => bkH(E, r), eqW = (a, op, b, r) => NW(`${vs(a)} ${BK[op]} ${numB(b)}${r == null ? "" : ` = ${bkVT(r)}`}`);
  /* part of a row, from number i to number j, with the brackets inside it */
  const partE = (E, i, j) => bkTidy({ N:E.N.slice(i, j + 1), O:E.O.slice(i, j), B:E.B.filter(b => b[0] >= i && b[1] <= j && !(b[0] === i && b[1] === j)).map(b => [b[0] - i, b[1] - i]) }), PH = (E, i, j) => bkH(partE(E, i, j)), isMD = o => o === "*" || o === "/", isI = v => typeof v === "number";
  /* a fraction with a row of numbers on top and one below; pre = [c, op] goes in front of it */
  const barH = q => { const t = bkH(q.T), d = bkH(q.D), f = `<span class="fr"><span class="fn">\u2063${t}</span><span class="fd">${d}\u2063</span></span>`;   /* the marks (they can’t be seen) say where the top starts and where the bottom ends, so that 6 − 14/2 and (6 − 14)/2 are two different choices */ return q.pre ? `<span class="nw eqn">${vs(q.pre[0])} ${BK[q.pre[1]]} ${f}</span>` : f; };
  /* the same thing on one line: E, with the brackets that the bar stands for */
  function lineOf(q){ const p = q.pre ? 1 : 0, t = q.T.N.length, d = q.D.N.length, N = [...(p ? [q.pre[0]] : []), ...q.T.N, ...q.D.N], O = [...(p ? [q.pre[1]] : []), ...q.T.O, "/", ...q.D.O], B = []; if(t > 1) B.push([p, p + t - 1]); if(d > 1) B.push([p + t, p + t + d - 1]); return { N, O, B }; }
  const same2 = (E, F) => E.N.length === F.N.length && E.N.every((v, i) => bkEq(v, F.N[i])) && E.O.join() === F.O.join();
  const BOX = `<span class="bx">?</span>`;

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], pm = p => Math.random() < (p == null ? .5 : p) ? 1 : -1, two = (f, bad) => { for(let i = 0; i < 900; i++){ const z = f(); if(!bad(z)) return z; } return null; };
  const nz = (a, b) => { let v; do v = rnd(a, b); while(!v); return v; }, negs = N => N.filter(v => v < 0).length, vals = (N, O, mx) => bkPlaces(N.length, mx).map(B => bkV(EX(N, O, B)));
  /* ---------------- tab 1: move the brackets ---------------- */
  const FORMS = { a:[["+", "-"], ["*"], 0], b:[["*"], ["+", "-"], 1], c:[["-"], ["+", "-"], 1], d:[["/"], ["*"], 1], e:[["/"], ["+", "-"], 1], f:[["+", "-"], ["/"], 0] };
  function twoQ(fs, ng, mx){
    return () => { const q = two(() => { const [o1, o2, at] = FORMS[pick(fs)], O = [pick(o1), pick(o2)], N = [nz(-9, 9), nz(-9, 9), nz(-9, 9)]; if(O[0] === "/") N[0] = nz(-6, 6) * N[1]; if(O[1] === "/") N[1] = nz(-6, 6) * N[2]; return { kind:"two", N, O, b:[at, at + 1] }; },
      q => { const n = negs(q.N), A = bkV(EX(q.N, q.O)), B = bkV(EX(q.N, q.O, [q.b])), C = q.N.map(absI); return !ng.includes(n) || !isI(A) || !isI(B) || A === B || A === -B || absI(A) > mx || absI(B) > mx || C[0] === C[1] || C[1] === C[2] || Math.max(...C) > 24 || C.includes(1) || !A || !B || q.O[0] === "/" && q.O[1] === "*" && C[1] === C[0]; }); return q || { kind:"two", N:[2, 3, -4], O:["+", "*"], b:[0, 1] }; };
  }
  /* make a number: n numbers, up to two pairs of brackets. need: how many pairs it takes */
  function tarQ(n, need){
    return () => {
      const q = two(() => {
        const O = Array.from({ length:n - 1 }, () => pick(["+", "-", "*", "*", n > 4 ? "+" : "-"])), N = Array.from({ length:n }, () => nz(-6, 9)); if(Math.random() < .25){ const k = rnd(0, n - 2); O[k] = "/"; N[k] = nz(-5, 5) * N[k + 1]; }
        const P = bkPlaces(n, 2), V = P.map(B => bkV(EX(N, O, B))), v0 = V[0], one = new Set(V.filter((v, i) => P[i].length <= 1)); let I = P.map((B, i) => i).filter(i => P[i].length === need && V[i] !== v0 && (need < 2 || !one.has(V[i])) && absI(V[i]) <= 60); if(!I.length || !P.every((B, i) => isI(V[i]) && absI(V[i]) <= 200)) return null; const i = pick(I);
        const red = P.filter(B => B.length === need + 1 && P[i].every(b => B.some(c => c[0] === b[0] && c[1] === b[1]))).map(B => B.find(c => !P[i].some(b => c[0] === b[0] && c[1] === b[1]))).filter(r => { const E = EX(N, O, [...P[i], r]); return !bkNeed(E, E.B.length - 1) && P[i].every((b, m) => bkNeed(E, m) && !bkEq(bkV(bkOff(E, m)), V[i])); });
        return { kind:"tar", N, O, t:V[i], sol:P[i], red:red.length ? pick(red) : null };
      }, z => !z || negs(z.N) < 1 || negs(z.N) > 2 || z.N.filter(v => absI(v) === 1).length > 0 || new Set(z.O).size < 2 || !z.O.some(isMD) || new Set(z.N.map(absI)).size < n || Math.max(...z.N.map(absI)) > 20 || new Set(vals(z.N, z.O, 2)).size < 4 || need < 2 && !z.red);
      return q || (need < 2 ? FIRST[1].med : FIRST[1].spicy);
    };
  }
  const mk1 = l => ({ sweet:[twoQ(["a", "a", "b"], [1], 60)], mild:[twoQ(["a", "b", "c", "d", "e", "f"], [1, 2], 80), twoQ(["c", "d"], [1, 2], 80)], med:[tarQ(4, 1)], spicy:[tarQ(4, 2), tarQ(5, 2)] })[l];
  /* ---------------- tab 2: brackets you can’t see ---------------- */
  function barQ(o){
    return () => two(() => {
      const c = nz(-9, 9), r = nz(-9, 9), dbl = o.D === 2; let D = EX([c], []);
      if(dbl){ const op = pick(["+", "-", "*"]), a = nz(-9, 9), b = nz(-9, 9); D = EX([a, b], [op]); }
      const dv = bkV(D), v = dv * r; let T; if(o.T === 1) T = EX([v], []); else { const op = pick(o.tx ? ["*", "+", "-"] : ["+", "-"]), b = nz(-12, 12); if(op === "*"){ if(v % b) return null; T = EX([v / b, b], ["*"]); } else T = EX([op === "+" ? v - b : v + b, b], [op]); }
      return { kind:"bar", T, D, wr:!!o.wr, pre:o.pre ? [nz(-9, 12), pick(["-", "-", "+"])] : null };
    }, q => {
      if(!q) return true; const N = [...q.T.N, ...q.D.N], dv = bkV(q.D), tv = bkV(q.T), E = lineOf(q), E0 = bkOn(E, []), x = bkV(E), y = bkV(E0), n = negs(N), A = N.map(absI); if(!dv || !tv || absI(dv) < 2 || absI(dv) > 12 || absI(tv) > 60 || absI(tv) === absI(dv) || A.some(a => a < 2 || a > 40) || new Set(A).size < A.length || y == null || bkEq(x, y) || !isI(x) || !x || absI(x) > 12 || n < (o.ng || [1])[0] || n > (o.ng || [1, 1])[1]) return true;
      if(o.int && !isI(y)) return true; if(q.T.O[0] === "*" && q.D.N.length < 2) return true; if(q.pre && (absI(x) === absI(q.pre[0]) || !bkV(E))) return true; return bkSame(E, E0) || absI(bkNum(y)) === absI(x) || barWrong(q, { E }).some(z => bkEq(bkV(z[0]), x));
    });
  }
  /* from one line to a fraction */
  function revQ(){ return two(() => { const f = pick([0, 0, 1, 1, 2]), c = nz(-6, 6), a = nz(-30, 30), b = nz(-20, 20); return { kind:"rev", f, E:f === 0 ? EX([a, b, c], [pick(["+", "-"]), "/"], [[0, 1]]) : f === 1 ? EX([a, b, c], [pick(["+", "-"]), "/"]) : EX([a, b, c], ["/", "*"], [[1, 2]]) }; }, q => { const E = q.E, x = bkV(E), y = bkV(q.f === 1 ? bkOn(E, [[0, 1]]) : bkOn(E, [])), A = E.N.map(absI), n = negs(E.N); return !isI(x) || !isI(y) || x === y || absI(x) < 2 || absI(x) > 30 || absI(y) > 60 || !x || !y || A.some(a => a < 2) || new Set(A).size < 3 || n < 1 || n > 2; }); }
  const mk2 = l => ({ sweet:[barQ({ T:2, D:1, ng:[1, 1], int:1 })], mild:[barQ({ T:2, D:2, ng:[1, 2], tx:0 }), barQ({ T:2, D:1, ng:[2, 3] })], med:[barQ({ T:2, D:1, ng:[1, 3], wr:1 }), barQ({ T:2, D:2, ng:[1, 3], wr:1, tx:1 }), barQ({ T:1, D:2, ng:[1, 2], wr:1 })], spicy:[barQ({ T:2, D:1, ng:[1, 2], wr:1, pre:1 }), revQ, revQ] })[l];
  /* ---------------- tab 3: two-step stories ----------------
     onc: s once, then r every time, n times · evr: a and b every time · mix: s once, a and b every time · avg: the mean of L */
  const styQ = f => () => {
    let q; if(f === "onc"){ do { const c = pick(["temp", "temp", "bank", "sea", "lift"]); q = two(() => ({ c, n:rnd(3, 6), ...(c === "temp" ? { s:nz(-6, 12), r:pick([-1, -1, 1]) * rnd(2, 5) } : c === "bank" ? { s:rnd(4, 24), r:-rnd(3, 9) } : c === "sea" ? { s:-rnd(2, 9), r:pick([-1, -1, 1]) * rnd(2, 6) } : { s:rnd(3, 10), r:-rnd(2, 3) }) }), z => { const v = z.s + z.r * z.n, A = [absI(z.s), absI(z.r), z.n]; return new Set(A).size < 3 || !v || A[0] < 2 || z.c === "lift" && v < -6 || z.c === "sea" && v > 0 || z.c === "temp" && z.r > 0 && z.s > 0 || z.c === "bank" && v > 0 || absI(v) > 30; }); } while(!q); }
    if(f === "evr"){ const c = pick(["bank", "temp", "game"]); q = two(() => ({ c, a:rnd(2, 12), b:rnd(3, 16), n:rnd(3, 6) }), z => z.a >= z.b || new Set([z.a, z.b, z.n]).size < 3 || (z.b - z.a) * z.n > 40 || z.b - z.a < 2 || c === "temp" && z.b > 12); }
    if(f === "mix"){ const c = pick(["bank", "temp", "game"]); q = two(() => ({ c, s:rnd(4, 24), a:rnd(2, 12), b:rnd(3, 16), n:rnd(3, 5) }), z => z.a >= z.b || new Set([z.a, z.b, z.n, z.s]).size < 4 || z.b - z.a < 2 || z.s + (z.a - z.b) * z.n >= 0 || z.s + (z.a - z.b) * z.n < -30 || c === "temp" && (z.b > 12 || z.s > 14)); }
    if(f === "avg"){ const c = pick(["temp", "temp", "game"]), k = pick([3, 3, 4]); q = two(() => { const L = Array.from({ length:k }, () => nz(-9, 6)), t = L.reduce((a, b) => a + b, 0); return { c, L, t }; }, z => z.t % k || !z.t || z.t > 0 || new Set(z.L.map(absI)).size < k || negs(z.L) < 2 || negs(z.L) === k || z.L.some(v => absI(v) < 2 || absI(v) === k) || z.L.includes(z.t / k)); if(q) delete q.t; }
    return q ? Object.assign({ kind:"sty", f, w:pick(NAMES) }, q) : JSON.parse(JSON.stringify(FIRST[3].sweet));
  };
  const fitQ = () => { const q = two(() => ({ c:pick(["bank", "game"]), a:rnd(4, 14), b:rnd(5, 18), n:rnd(3, 6) }), z => z.a >= z.b || new Set([z.a, z.b, z.n]).size < 3 || (z.b - z.a) * z.n > 40 || z.a - z.b + z.n === 0); return Object.assign({ kind:"fit", f:pick(["onc", "evr"]), w:pick(NAMES) }, q); };
  const mk3 = l => ({ sweet:[styQ("onc")], mild:[styQ("evr"), styQ("evr"), styQ("onc")], med:[styQ("avg"), styQ("mix"), styQ("mix")], spicy:[fitQ] })[l];
  /* ---------------- tab 4: on the calculator ----------------
     N the numbers, R the same numbers made rough. form: "m" (a ± b) × c, "b" (a ± b) over c, "d" (a ± b) over (c ± d) */
  const near = (r, k) => { const s = sgZ(r), a = absI(r), p = a >= 100 ? 100 : 10; let v; do v = a + rnd(-k, k); while(v % p === 0 || absI(v - a) < 1 || Math.round(v / p) * p !== a); return s * v; };
  function calQ(form, big){
    return () => two(() => {
      const op = pick(["+", "+", "-"]); let N, R, O, B;
      if(form === "m"){ R = [pick([-1, -1, 1]) * rnd(3, 9) * 10, pick([1, 1, -1]) * rnd(1, 6) * 10, pick([1, -1]) * rnd(2, 6)]; N = [near(R[0], 4), near(R[1], 4), R[2]]; O = [op, "*"]; B = [[0, 1]]; }
      else if(form === "b"){ const p = big ? 100 : 10; R = [pick([-1, -1, 1]) * rnd(big ? 2 : 4, 9) * p, pick([1, 1, -1]) * rnd(1, 9) * (big ? pick([10, 100]) : 10), pick([1, -1, -1]) * rnd(2, 8)]; N = [near(R[0], big ? 24 : 4), near(R[1], absI(R[1]) >= 100 ? 24 : 4), R[2]]; O = [op, "/"]; B = [[0, 1]]; }
      else { R = [pick([-1, 1]) * rnd(2, 9) * 100, pick([1, -1]) * rnd(1, 9) * 10, pick([-1, 1]) * rnd(3, 9) * 10, rnd(1, 5) * 10]; N = [near(R[0], 24), near(R[1], 4), near(R[2], 4), near(R[3], 4)]; O = [op, "/", pick(["+", "-"])]; B = [[0, 1], [2, 3]]; }
      return { kind:"cal", form, N, R, O, B };
    }, q => {
      const x = bkV(q), r = bkV(EX(q.R, q.O, q.B)), y = bkV(EX(q.N, q.O)), n = negs(q.N), t = bkV(partE(q, 0, 1)), rt = bkV(partE(EX(q.R, q.O), 0, 1)); if(!isI(x) || !isI(r) || !x || !r || sgZ(x) !== sgZ(r) || absI(x - r) > absI(r) * .22 || absI(r) < 4 || n < 1 || n > 2 || y == null || bkEq(x, y) || !t || absI(rt) < 30 && form !== "b" || absI(rt) < 20 || bkEq(x, -bkNum(y))) return true;
      if(form === "m" && absI(r) < 60) return true; if(form === "d"){ const d = bkV(EX(q.N.slice(2), [q.O[2]])); if(absI(d) < 8 || absI(r) < 3) return true; } if(form !== "d" && absI(r) % 10 && absI(r) > 100) return true; return sgZ(t) !== sgZ(rt);
    });
  }
  /* what someone pressed: no the brackets were left out, ng a (−) was left out, sw the brackets were in the wrong place */
  function slpQ(){ return two(() => { const c = pick([1, -1, -1]) * rnd(2, 9), a = pick([-1, -1, 1]) * rnd(12, 60) * absI(c), b = pick([1, 1, -1]) * rnd(3, 20) * absI(c), op = pick(["+", "-"]); return { kind:"slp", N:[a, b, c], O:[op, "/"], B:[[0, 1]], s:pick(["no", "no", "ng"]) }; }, q => { const [a, b, c] = q.N, x = bkV(q), y = bkV(EX(q.N, q.O)), z = bkV({ N:[a < 0 ? -a : a, b, a < 0 ? c : -c], O:q.O, B:q.B }), n = negs(q.N), W = [x, y, z]; return W.some(v => !isI(v) || !v) || new Set(W.map(absI)).size < 3 || n < 1 || n > 2 || absI(a) > 400 || absI(a) < 60 || absI(b) < 15 || !(a < 0 || c < 0) || absI(x) < 10 || absI(absI(y) - absI(x)) < 20 || absI(absI(z) - absI(x)) < 6 || a % 10 === 0 && b % 10 === 0; }); }
  const mk4 = l => ({ sweet:[calQ("m")], mild:[calQ("b"), calQ("b"), calQ("m")], med:[calQ("b", 1), calQ("d"), calQ("d")], spicy:[slpQ] })[l];

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"two", N:[2, 3, -4], O:["+", "*"], b:[0, 1] }, mild:{ kind:"two", N:[8, 5, -3], O:["-", "-"], b:[1, 2] }, med:{ kind:"tar", N:[-3, 5, -2, 4], O:["+", "*", "-"], t:-8, sol:[[0, 1]], red:[0, 2] }, spicy:{ kind:"tar", N:[6, 2, 5, -3], O:["-", "*", "+"], t:8, sol:[[0, 1], [2, 3]], red:null } },
    2:{ sweet:{ kind:"bar", T:{ N:[-10, 4], O:["+"], B:[] }, D:{ N:[2], O:[], B:[] }, wr:false, pre:null }, mild:{ kind:"bar", T:{ N:[-20, 5], O:["+"], B:[] }, D:{ N:[2, 7], O:["-"], B:[] }, wr:false, pre:null }, med:{ kind:"bar", T:{ N:[-8, 2], O:["+"], B:[] }, D:{ N:[-3], O:[], B:[] }, wr:true, pre:null }, spicy:{ kind:"rev", f:1, E:{ N:[6, 14, -2], O:["-", "/"], B:[] } } },
    3:{ sweet:{ kind:"sty", f:"onc", c:"temp", s:5, r:-3, n:4, w:"Mia" }, mild:{ kind:"sty", f:"evr", c:"bank", a:10, b:16, n:5, w:"Mia" }, med:{ kind:"sty", f:"avg", c:"temp", L:[-4, 2, -7], w:"Mia" }, spicy:{ kind:"fit", f:"evr", c:"bank", a:8, b:12, n:3, w:"Noah" } },
    4:{ sweet:{ kind:"cal", form:"m", N:[-48, 19, 3], R:[-50, 20, 3], O:["+", "*"], B:[[0, 1]] }, mild:{ kind:"cal", form:"b", N:[-78, 22, -4], R:[-80, 20, -4], O:["+", "/"], B:[[0, 1]] }, med:{ kind:"cal", form:"b", N:[-387, 52, -5], R:[-400, 50, -5], O:["+", "/"], B:[[0, 1]] }, spicy:{ kind:"slp", N:[-385, 55, -5], O:["+", "/"], B:[[0, 1]], s:"no" } }
  };
  const cp = o => JSON.parse(JSON.stringify(o));
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? cp(FIRST[t][l]) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l))() || cp(FIRST[t][l]); return Object.assign({ tab:t, l }, cp(q)); }
  const kindOf = q => q.kind + (q.f || "") + (q.c || "") + (q.form || "") + (q.O ? q.O.join("") : q.T ? q.T.O.join("") + q.D.O.join("") : "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(kindOf(q) !== lastK) break; } lastK = kindOf(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? { 1:"sweet", 2:"sweet", 3:"sweet", 4:"sweet" }[t] : S.set.lev, 0); });
  const qSig = q => JSON.stringify([q.kind, q.N, q.O, q.B, q.b, q.t, q.sol, q.T, q.D, q.pre, q.wr, q.E, q.f, q.c, q.s, q.r, q.n, q.a, q.L, q.w, q.form]);
  const okQ = () => ({ ok:true, msg:"" }), outcomeOf = () => ["MA4-INT-C-01", "Compares, orders and calculates with integers to solve problems", false];

  /* ---------------- the words of a story ----------------
     ev what happens every time, st what is there once, tm how often */
  const listO = L => L.slice(0, -1).join(", ") + " and " + L[L.length - 1], NN = t => `<span class="nw">${t}</span>`, deg = n => plU(absI(n), "degree", "degrees"), dol = n => NN("$" + vs(absI(n))), ptsW = n => plU(absI(n), "point", "points");
  const SC = {
    temp:{ t:"Temperature", ft:v => vs(v) + "°C", ch:v => plU(v, "degree", "degrees"), dn:v => `it goes ${v < 0 ? "down" : "up"} ${deg(v)}` },
    bank:{ t:"Money", ft:v => money(v), ch:v => money(v), dn:v => `the balance goes ${v < 0 ? "down" : "up"} ${dol(v)}` },
    sea:{ t:"Under water", ft:v => vs(v) + "\u00a0m", ch:v => vs(v) + "\u00a0m", dn:v => "" },
    lift:{ t:"In a lift", ft:v => "floor\u00a0" + vs(v), ch:v => plU(v, "floor", "floors"), dn:v => "" },
    game:{ t:"A game", ft:v => plU(v, "point", "points"), ch:v => plU(v, "point", "points"), dn:v => `the score goes ${v < 0 ? "down" : "up"} ${ptsW(v)}` }
  };
  Object.values(SC).forEach(c => { c.f = v => NN(c.ft(v)); c.g = v => NN(c.ch(v)); });
  const ONC = {
    temp:q => ({ say:`It is ${SC.temp.f(q.s)} now. The temperature ${q.r < 0 ? "falls" : "rises"} ${deg(q.r)} every hour.`, ask:`What will it be in ${q.n} hours?`, ev:`the ${q.r < 0 ? "fall" : "rise"} of ${deg(q.r)}`, st:`the ${SC.temp.f(q.s)}`, tm:"hour" }),
    bank:q => ({ say:`${q.w} has ${dol(q.s)}, and spends ${dol(q.r)} every day.`, ask:`What is the balance after ${q.n} days?`, ev:`spending ${dol(q.r)}`, st:`the ${dol(q.s)}`, tm:"day" }),
    sea:q => ({ say:`A diver is at ${SC.sea.f(q.s)}, and goes ${q.r < 0 ? "down" : "up"} ${NN(vs(absI(q.r)) + "\u00a0m")} every minute.`, ask:`Where is the diver after ${q.n} minutes?`, ev:`going ${q.r < 0 ? "down" : "up"} ${NN(vs(absI(q.r)) + "\u00a0m")}`, st:`the ${SC.sea.f(q.s)}`, tm:"minute" }),
    lift:q => ({ say:`A lift is at floor ${vs(q.s)}. It goes ${q.r < 0 ? "down" : "up"} ${plU(absI(q.r), "floor", "floors")} every second.`, ask:`Which floor is it at after ${q.n} seconds?`, ev:`going ${q.r < 0 ? "down" : "up"} ${plU(absI(q.r), "floor", "floors")}`, st:`floor ${vs(q.s)}`, tm:"second" })
  };
  const EVR = {
    bank:q => ({ say:`Every week, ${q.w} earns ${dol(q.a)} and spends ${dol(q.b)}.`, ask:`How does the balance change in ${q.n} weeks?`, x:`earning ${dol(q.a)}`, y:`spending ${dol(q.b)}`, y1:`spends ${dol(q.b)}`, x1:`earns ${dol(q.a)}`, who:q.w, tm:"week", st:`the ${dol(q.s || 0)}`, s0:`${q.w} has ${dol(q.s || 0)}.`, a2:`What is the balance after ${q.n} weeks?` }),
    temp:q => ({ say:`Every day the temperature rises ${deg(q.a)}, and every night it falls ${deg(q.b)}.`, ask:`How much does it change in ${q.n} days and nights?`, x:`the rise of ${deg(q.a)}`, y:`the fall of ${deg(q.b)}`, y1:`falls ${deg(q.b)}`, x1:`rises ${deg(q.a)}`, who:"the temperature", tm:"day and night", st:`the ${SC.temp.f(q.s || 0)}`, s0:`It is ${SC.temp.f(q.s || 0)}.`, a2:`What is it after ${q.n} days and nights?` }),
    game:q => ({ say:`In every round of a game, ${q.w} wins ${ptsW(q.a)} and loses ${ptsW(q.b)}.`, ask:`How does the score change in ${q.n} rounds?`, x:`winning ${ptsW(q.a)}`, y:`losing ${ptsW(q.b)}`, y1:`loses ${ptsW(q.b)}`, x1:`wins ${ptsW(q.a)}`, who:q.w, tm:"round", st:`the ${ptsW(q.s || 0)}`, s0:`${q.w} has ${ptsW(q.s || 0)}.`, a2:`What is the score after ${q.n} rounds?` })
  };
  const FIT = {   // three stories with the same numbers: e every time, o the first one only once, p all of them once
    bank:q => ({ e:`${q.w} earns ${dol(q.a)} and spends ${dol(q.b)} every day, for ${q.n} days.`, o:`${q.w} has ${dol(q.a)}, and spends ${dol(q.b)} every day for ${q.n} days.`, p:`${q.w} has ${dol(q.a)}, spends ${dol(q.b)}, and then earns ${dol(q.n)}.` }),
    game:q => ({ e:`${q.w} wins ${ptsW(q.a)} and loses ${ptsW(q.b)} in every round, for ${q.n} rounds.`, o:`${q.w} has ${ptsW(q.a)}, and loses ${ptsW(q.b)} in each of ${q.n} rounds.`, p:`${q.w} has ${ptsW(q.a)}, loses ${ptsW(q.b)}, and then wins ${ptsW(q.n)}.` })
  };
  /* the row for a story, and what it is worth */
  const styE = q => q.f === "onc" ? EX([q.s, q.n, q.r], ["+", "*"]) : q.f === "evr" ? EX([q.a, q.b, q.n], ["-", "*"], [[0, 1]]) : q.f === "mix" ? EX([q.s, q.n, q.a, q.b], ["+", "*", "-"], [[2, 3]]) : EX([...q.L, q.L.length], [...q.L.slice(1).map(() => "+"), "/"], [[0, q.L.length - 1]]);

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "two"){ R.E0 = EX(q.N, q.O); R.E1 = EX(q.N, q.O, [q.b]); R.o = q.b[0] ? [0, 1] : [1, 2]; R.E2 = EX(q.N, q.O, [R.o]); R.X0 = bkV(R.E0); R.X1 = bkV(R.E1); R.mx = 1; }
    if(K === "tar"){ R.E0 = EX(q.N, q.O); R.X0 = bkV(R.E0); R.E1 = EX(q.N, q.O, q.sol); R.mx = 2; }
    if(K === "row"){ R.E0 = EX(q.N, q.O); R.E = EX(q.N, q.O, q.B); R.X = bkV(R.E); R.mx = q.N.length > 3 ? 2 : 1; }
    if(K === "bar"){ R.E = lineOf(q); R.E0 = bkOn(R.E, []); R.X = bkV(R.E); R.X0 = bkV(R.E0); R.t = bkV(q.T); R.d = bkV(q.D); R.f = bkDo("/", R.t, R.d); }
    if(K === "rev"){ R.E = q.E; R.X = bkV(q.E); const [a, b, c] = q.E.N, o = q.E.O; q.T = q.f === 0 ? EX([a, b], [o[0]]) : q.f === 1 ? EX([b], []) : EX([a], []); q.D = q.f === 2 ? EX([b, c], [o[1]]) : EX([c], []); q.pre = q.f === 1 ? [a, o[0]] : null; R.t = bkV(q.T); R.d = bkV(q.D); R.f = bkDo("/", R.t, R.d); }
    if(K === "sty"){ R.E = styE(q); R.X = bkV(R.E); R.C = SC[q.c]; const W = q.f === "onc" ? ONC[q.c](q) : q.f === "avg" ? { say:q.c === "temp" ? `At 6 am on ${wN(q.L.length)} mornings it was ${listO(q.L.map(SC.temp.f))}.` : `In ${wN(q.L.length)} rounds of a game, ${q.w} scored ${listO(q.L.map(IN))} points.`, ask:q.c === "temp" ? "What is the mean temperature?" : "What is the mean score?" } : EVR[q.c](q); R.W = W; R.say = q.f === "mix" ? `${W.s0} ${W.say}` : W.say; R.ask = q.f === "mix" ? W.a2 : W.ask; R.u = q.f === "evr" ? R.C.g : R.C.f; R.ut = q.f === "evr" ? R.C.ch : R.C.ft; }
    if(K === "fit"){ R.F = FIT[q.c](q); R.Eo = EX([q.a, q.b, q.n], ["-", "*"]); R.Ee = bkOn(R.Eo, [[0, 1]]); R.Ep = EX([q.a, q.b, q.n], ["-", "+"]); R.E = q.f === "evr" ? R.Ee : R.Eo; R.X = bkV(R.E); R.C = SC[q.c]; }
    if(K === "cal" || K === "slp"){ R.E = EX(q.N, q.O, q.B); R.E0 = bkOn(R.E, []); R.X = bkV(R.E); const fr = K === "slp" || q.form !== "m"; if(fr){ q.T = partE(R.E, 0, 1); q.D = partE(R.E, 2, q.N.length - 1); } R.bar = fr; R.h = fr ? barH(q) : H(R.E); if(q.R){ R.RE = EX(q.R, q.O, q.B); R.r = bkV(R.RE); R.rh = fr ? barH({ T:partE(R.RE, 0, 1), D:partE(R.RE, 2, q.N.length - 1) }) : H(R.RE); } if(fr) R.t2 = bkV(q.T); R.r1 = rngB(K === "slp" ? [R.X, slpV(q, q.s)] : [R.X, R.r]); }
    /* the ends of the line along the bottom */
    if(["two", "tar", "row"].includes(K)){ R.all = []; bkPlaces(q.N.length, R.mx).forEach(B => { const v = bkV(EX(q.N, q.O, B)); if(v != null && !R.all.some(x => bkEq(x, v))) R.all.push(v); }); R.r = rngB([...R.all, q.t == null ? 0 : q.t]); }
    if(K === "bar" || K === "rev") R.r = rngB([R.X, bkV(bkOn(R.E, [])), q.kind === "rev" && q.f === 1 ? bkV(bkOn(R.E, [[0, 1]])) : 0]);
    if(K === "sty") R.r = q.f === "avg" ? rngB([q.L.reduce((a, b) => a + b, 0), R.X]) : rngB([R.X, q.s || 0]); if(K === "fit") R.r = rngB([bkV(R.Ee), bkV(R.Eo), q.a]);
    return R;
  }
  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, big = h => `<span class="eqn">${h}</span>`;
    if(K === "two") return { t:"Move the brackets", s:"The same numbers, in the same order", slot:big(H(R.E0)), note:"What do we do first? What if we put brackets in?" };
    if(K === "tar") return { t:"Make a number", s:q.sol.length > 1 ? "You may need two pairs of brackets" : "Put brackets in", slot:big(`${H(R.E0)} <span class="nw">= ${BOX}</span>`), note:`Where can brackets go, to make ${IN(q.t)}?` };
    if(K === "row") return { t:"What comes first?", s:`${cap(wN(q.N.length))} numbers`, slot:big(H(R.E)), note:"Which part do we do first?" };
    if(K === "bar") return { t:"Brackets you can’t see", s:q.pre ? "A fraction in a longer row" : "A fraction bar", slot:big(barH(q)), note:"What does the bar tell us to do first?" };
    if(K === "rev") return { t:"From one line to a fraction", s:"Where does the bar go?", slot:big(H(q.E)), note:"What is divided here, and by what?" };
    if(K === "sty") return { t:R.C.t, s:"A two-step story", slot:T(`${R.say} ${R.ask}`), note:"Don’t work it out yet. How would you write it?" };
    if(K === "fit") return { t:"Which story fits?", s:"The same three numbers", slot:big(H(R.E)), note:"What happens once, and what happens every time?" };
    if(K === "cal") return { t:"On the calculator", s:"Sign and size first", slot:big(R.h), note:"Will the answer be positive or negative? About how big is it?" };
    return { t:"What did they press?", s:"Something isn’t right", slot:big(`${R.h}`), note:`Someone’s calculator says ${IN(slpV(q, q.s))}.` };
  }
  /* the row that the wrong keys work out: no brackets, or a (−) left out */
  const slpE = (q, s) => s === "no" ? EX(q.N, q.O) : { N:slpN(q), O:q.O, B:q.B }, slpN = q => q.N[0] < 0 ? [-q.N[0], ...q.N.slice(1)] : [...q.N.slice(0, -1), -q.N[q.N.length - 1]], slpV = (q, s) => bkV(slpE(q, s));

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["f0", "v0", "v1", "ans", "top", "bot", "frc", "lin", "pic", "evy", "sen", "val", "wch", "rg", "ky"];
  const STEPS = { two:stepsTwo, tar:stepsTar, row:stepsRow, bar:stepsBar, rev:stepsRev, sty:stepsSty, fit:stepsFit, cal:stepsCal, slp:stepsSlp };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^No\b/.test(plain(String(z[1]).replace(/<[^>]+>/g, ""))) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); if(o && o.ask){ const a = o.ask; a.q = bkTuck(a.q); Object.keys(a.why || {}).forEach(k => { a.why[k] = bkTuck(a.why[k]); }); a.opts = a.opts.map(z => [z[0], bkTuck(z[1]), ...z.slice(2)]); } if(o && typeof o.say === "string") o.say = bkTuck(o.say); if(o && o.w) o.w.forEach(x => { if(typeof x.sent === "string") x.sent = bkTuck(x.sent); }); add(id, t, bkTuck(tip), o); }, q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} }), liveS = () => liveD({}), SGW = { p:"positive", n:"negative", z:"zero" }, sgK = v => v > 0 ? "p" : v < 0 ? "n" : "z", voteQ = h => ({ ask:holdA(`Will ${h} be positive or negative?`, [["p", "Positive"], ["n", "Negative"]]) });
  const handS = (id, card, o) => Object.assign({ dur:900, hands:true, side:card, sideKey:id }, o || {});

  /* ---------------- reasons ---------------- */
  const lvlE = E => bkJoins(E).filter(t => t.lv === 1), partT = (E, t) => PH(E, t.i, t.j);
  /* why the part t of the row E is done before the rest */
  function firstW(E, t){ if(E.B.some(b => b[0] <= t.i && b[1] >= t.j)) return "the brackets say so."; const nb = [E.O[t.i - 1], E.O[t.j]].filter(Boolean); return isMD(t.op) && nb.some(o => !isMD(o)) ? `${partT(E, t)} is one amount. Make it before you add or subtract.` : isMD(t.op) ? `with ${BK["*"]} and ${BK["/"]}, go from left to right.` : `with + and ${MINUS}, go from left to right.`; }
  /* why another part is not: s is the pair of numbers someone chose */
  function notW(E, s){ const o = E.O[s], L = E.O[s - 1], r = E.O[s + 1], T = lvlE(E).find(t => t.i === s + 1 || t.j === s); if(E.B.some(b => b[0] === s + 1 || b[1] === s)) return "That goes across a bracket."; if(!isMD(o) && T && isMD(T.op)) return `That splits up ${partT(E, T)}, and it is one amount.`; return "Nothing says that this part goes first. Start from the left."; }
  /* the working after the first line, for a reason */
  const chainH = E => bkRows(E).slice(1).map((x, i) => bkH(x, undefined, { eq:i > 0 })).join(" "), evalW = (E, m, f) => { let i = 0; const go = t => { if(t.leaf) return t.v; const a = go(t.a), b = go(t.b), v = bkDo(t.op, a, b); return i++ === m ? f(v, a, b, t.op) : v; }; return go(bkTree(E)); };
  /* values that a slip gives, each with its reason */
  function slipsV(E, most){
    const v = bkV(E), J = bkJoins(E), W = [], put = (x, h) => { if(isI(x) && !bkEq(x, v) && !W.some(w => w[0] === x)) W.push([x, h]); };
    if(E.B.length) put(bkV(bkOn(E, [])), "That is the answer without the brackets.");
    bkPlaces(E.N.length, 1).filter(B => B.length).forEach(B => { const F = bkOn(E, B); if(!E.B.length) { const w = PH(F, B[0][0], B[0][1]), l = B[0][1] - B[0][0], two = E.N.some((x, i) => i < B[0][0] && PH(F, i, i + l) === w); put(bkV(F), `That does ${two ? "the second " : ""}${w} first.`); }; });
    J.forEach((t, m) => { const at = () => { const X = bkRows(E)[m], n = bkJoins(X)[0]; return partT(X, n); }; if(isMD(t.op)) put(evalW(E, m, x => bkDo("*", x, -1)), `Check the sign of ${at()}.`); else put(evalW(E, m, (x, a, b, o) => isI(a) && isI(b) ? (sgZ(a) || 1) * (absI(a) + absI(b)) : x), `Check ${at()}.`); });
    put(isI(v) ? -v : null, "Check the sign."); if(J.length === 1 && E.O[0] === "*") put(bkDo("+", E.N[0], E.N[1]), "That adds them."); if(J.length === 1 && !isMD(E.O[0])) put(bkDo(E.O[0] === "+" ? "-" : "+", E.N[0], E.N[1]), `Look at the sign in the middle: ${BK[E.O[0]]}.`); J.slice(0, -1).reverse().forEach((t, i) => put(t.v, !i && t.i === 0 && J[J.length - 1].op === "/" ? "Now divide it." : "That is only part of it.")); if(most !== 9 && J.length > 1 && W.length < 2) put(bkNum(v) + (v > 0 ? 1 : -1), "Close. Work it out one part at a time."); return W.slice(0, most || 4);
  }
  const valQ = (q1, E, yes, o) => { const v = bkV(E); o = o || {}; return askD(q1, [[(o.f || bkVH)(v), Yes(yes)], ...slipsV(E).map(([x, h]) => [(o.f || bkVH)(x), h])], { ms:o.ms || clamp(700 + 700 * bkJoins(E).length, 1300, 3400) }); };
  const rowsW = (E, gate) => bkRows(E).slice(1).map((x, i, A) => LINE(`= ${H(x)}`, i === A.length - 1 ? { ans:true, gate } : { gate }));

  /* ---------------- tab 1: move the brackets ---------------- */
  const pairW = (E, m) => `the pair round ${PH(E, E.B[m][0], E.B[m][1])}`;
  function stepsTwo(add, q, R, set){
    const { E0, E1, E2, X0, X1, o } = R, b = q.b, a0 = PH(E0, o[0], o[1]), b0 = PH(E0, b[0], b[1]), t0 = lvlE(E0)[0], sw = q.l === "sweet";
    add("f0", "No brackets yet", "Look for a part that is one amount.", { tipNow:() => S.votes.f0 == null ? isMD(q.O[0]) === isMD(q.O[1]) ? "Which way do we read it?" : "Look for a part that is one amount." : "Do that part first.", ask:askD(`What do we do first in ${H(E0)}?`, [[a0, Yes(firstW(E0, t0))], [b0, notW(E0, b[0])], ["It doesn’t matter", `The answers are different: ${bkVT(X0)} and ${bkVT(X1)}.`]], { ms:1100 }), w:[LINE(H(E0))] });
    add("v0", "What is it worth?", "One part at a time.", { ask:valQ(`So what is ${H(E0)}?`, E0, `${chainH(E0)}.`), w:rowsW(E0, "v0") });
    add("v1", `Put brackets round ${b0}`, "Brackets say: do this part first.", { ask:valQ(`Now what is ${H(E1)}?`, E1, `the brackets say so: ${chainH(E1)}.`), w:[LINE(H(E1)), ...rowsW(E1, "v1")] });
    if(set.what) add("wht", "What changed?", "Same numbers, same signs, same order.", { ask:askD("What did the brackets change?", [["Which part we do first", Yes("so the same numbers land in a different place.")], ["The numbers", "Look again. The same three numbers are there, in the same order."], ["Nothing", `${bkVT(X0)} and ${bkVT(X1)} are different.`]]), w:[SENT("Brackets say which part to do first.", { gate:"wht" })] });
    if(set.what && !sw) add("nod", `What about ${a0}?`, "We did that part first before.", { ask:askD(`What if the brackets go round ${a0}: ${H(E2)}?`, [[`${bkVH(X0)} again`, Yes("we do that part first anyway, so these brackets aren’t needed.")], [`${bkVH(X1)} again`, `That has brackets round ${b0}.`], ["A new answer", `Do ${a0} first, as we did with no brackets.`]]), w:[LINE(H(E2, X0), { gate:"nod" }), SENT("These brackets aren’t needed.", { gate:"nod" })] });
    if(set.tem) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${H(E0, X1)}. What went wrong?`, [[`They did ${b0} first`, Yes("we need brackets to say that.")], ["Nothing. It is right", `We made ${bkVT(X0)}. ${bkVT(X1)} needs brackets.`], [`They did ${a0} first`, `That is what we did, and it makes ${bkVT(X0)}.`]]) });
    add("live", "Explore", "Put brackets in. How many different numbers can you make?", liveS());
  }
  const madeE = () => { const h = S.hd && S.hd.key === qKey && S.hd.mk; return h && h.ok ? bkOn(S.R.E0, h.ok) : S.R.E1; };
  function stepsTar(add, q, R, set){
    const { E0, E1 } = R, t = IN(q.t), one = q.sol.length === 1;
    add("v0", "No brackets yet", "One part at a time.", { ask:valQ(`First, with no brackets. What is ${H(E0)}?`, E0, `${chainH(E0)}.`), w:[LINE(H(E0)), ...rowsW(E0, "v0")] });
    add("mk", `Now make ${t}`, `Choose the first number and the last number in the brackets.${one ? "" : " You can use two pairs."}`, handS("mk", placeCard, { w:[{ h:() => bkH(madeE()), gate:"mk" }, { h:() => bkRows(madeE()).slice(1).map(x => `= ${H(x)}`).join("<br>"), gate:"mk", ans:true }] }));
    if(set.what && q.red){
      const F = bkOn(E0, [...q.sol, q.red]), n = q.sol.length, S1 = bkOn(E0, q.sol), J = bkJoins(F).map(z => z.i + "/" + z.j + "/" + z.a.j).join(), K = bkJoins(S1).map(z => z.i + "/" + z.j + "/" + z.a.j).join();
      add("nd", "Do we need them all?", "Take a pair off, and see if the answer changes.", { ask:askD(`${H(F)} makes ${t} too. Which brackets aren’t needed?`, [[cap(pairW(F, n)), Yes(J === K ? "we do that part next anyway." : `the answer is the same without them.`)], ...q.sol.map((b, m) => [cap(pairW(F, m)), `Take that pair off, and it makes ${bkVT(bkV(bkOff(F, m)))}.`]), ["We need them all", `Take off ${pairW(F, n)}. It still makes ${t}.`]], { n:n + 2 }), w:[SENT(`We don’t need ${pairW(F, n)}.`, { gate:"nd" })] });
    }
    add("live", "Explore", "How many different numbers can you make?", liveS());
  }
  function stepsRow(add, q, R, set){
    const E = R.E, L = lvlE(E), t = L[0], okF = i => !E.B.some(b => bkX(b, [i, i + 1])) && bkSame(bkOn(E, E.B.concat([[i, i + 1]])), E), bad = E.O.map((o, i) => i).filter(i => !L.some(z => z.i <= i && z.j > i && z.lv === 1) && !bkJoins(E).some(z => z.i === i && z.j === i + 1)).filter(i => !okF(i) && PH(bkOn(E, []), i, i + 1) !== partT(E, t)), cr = i => E.B.some(b => bkX(b, [i, i + 1])), v1 = bad.length === 1 && !cr(bad[0]) ? bkV(bkOn(E, E.B.concat([[bad[0], bad[0] + 1]]))) : null;
    if(v1 != null && bkEq(v1, R.X)) bad.length = 0;
    if(bad.length) add("f0", "What comes first?", "Look for brackets, then for a part that is one amount.", { ask:askD(`What can we do first in ${H(E)}?`, [[partT(E, t), Yes(firstW(E, t))], ...bad.slice(0, 2).map(i => [PH(bkOn(E, []), i, i + 1), notW(E, i)]), ...(bad.length < 2 ? [["It doesn’t matter", v1 != null ? `The answers are different: ${bkVT(R.X)} and ${bkVT(v1)}.` : E.B.length ? "The brackets say which part goes first." : `Try both ways. Only one of them makes ${bkVT(R.X)}.`]] : [])], { ms:1100 }), w:[LINE(H(E))] });
    add("v0", "What is it worth?", "One part at a time.", { ask:valQ(`${bad.length ? "So what" : "What"} is ${H(E)}?`, E, `${chainH(E)}.`), w:[...(bad.length ? [] : [LINE(H(E))]), ...rowsW(E, "v0")] });
    add("live", "Explore", "Put brackets in. How many different numbers can you make?", liveS());
  }

  /* ---------------- tab 2: brackets you can’t see ---------------- */
  /* without its brackets, is the top split up? −8 + 2 is: only the 2 is divided. −4 × 2 isn’t: × and ÷ go from left to right */
  const lastN = E => E.N[E.N.length - 1], splitT = q => q.T.N.length > 1 && !isMD(q.T.O[q.T.O.length - 1]);
  function barWrong(q, R){   // other rows with the same numbers and signs, each with its reason
    const E = R.E, p = q.pre ? 1 : 0, t = q.T.N.length, d = q.D.N.length, W = [], n = E.N.length, put = (B, h) => { const F = bkTidy(bkOn(E, B)); if(!bkSame(F, E) && !(S.q && S.q.own && bkEq(bkV(F), bkV(E))) && !W.some(w => bkT(w[0]) === bkT(F))) W.push([F, h]); }, tl = lastN(q.T), d0 = q.D.N[0];
    put([], splitT(q) ? `Here only ${IN(tl)} is divided${d > 1 ? `, and only by ${IN(d0)}` : ""}.` : `Here we divide only by ${IN(d0)}.`);
    if(t > 1 && d > 1){ put([[p, p + t - 1]], `The top is held together. The bottom isn’t: it divides only by ${IN(d0)}.`); if(splitT(q)) put([[p + t, n - 1]], `The bottom is held together. The top isn’t: only ${IN(tl)} is divided.`); }
    if(t === 1) W.push([EX([...(p ? [q.pre[0]] : []), ...q.D.N, ...q.T.N], [...(p ? [q.pre[1]] : []), ...q.D.O, "/", ...q.T.O], [[p, p + d - 1]]), "That is upside down. The bar divides the top by the bottom."]);
    if(t > 1) put([[p + t - 1, p + t]], `The brackets are round ${PH(bkOn(E, []), p + t - 1, p + t)}, not round the top.`); if(p) put([[0, t]], `That puts ${IN(q.pre[0])} on the top too.`);
    return W;
  }
  function sayBar(q, R){
    const t = q.T.N.length, d = q.D.N.length, f = [d > 1 ? t > 1 ? "Work out the top and the bottom, then divide" : "Work out the bottom, then divide" : "Work out the top, then divide", Yes(d > 1 && t > 1 ? "the bar holds the top together, and it holds the bottom together." : `the bar holds the ${t > 1 ? "top" : "bottom"} together.`)], tl = lastN(q.T), d0 = q.D.N[0];
    return [f, [`Divide ${IN(tl)} by ${IN(d0)} first`, t > 1 ? "The bar goes under all of the top, not only under the last number." : "The bar goes over all of the bottom, not only over the first number."], ["Go from left to right", "There is a top and a bottom. The bar keeps each of them together."]];
  }
  function stepsBar(add, q, R, set){
    const { E, E0, X, X0, t, d, f } = R, h = barH(q), T1 = splitT(q), T2 = q.T.N.length > 1, D2 = q.D.N.length > 1, F = (a, b) => FR(bkVH(a), bkVH(b));
    add("say", "What does the bar do?", "Look at how long the bar is.", { ask:askD(q.pre ? "What does the bar tell us to do?" : `What does the bar tell us to do in ${h}?`, sayBar(q, R)), w:[LINE(h)] });
    if(T2) add("top", "The top", "Do the top first, all of it.", { ask:valQ(`What is the top, ${H(q.T)}?`, q.T, `${H(q.T, t)}.`), w:D2 ? [] : [LINE(`= ${q.pre ? `${vs(q.pre[0])} ${BK[q.pre[1]]} ` : ""}${F(t, d)}`, { gate:"top" })] });
    if(D2) add("bot", "The bottom", "Now all of the bottom.", { ask:valQ(`What is the bottom, ${H(q.D)}?`, q.D, `${H(q.D, d)}.`), w:[LINE(`= ${q.pre ? `${vs(q.pre[0])} ${BK[q.pre[1]]} ` : ""}${F(t, d)}`, { gate:"bot" })] });
    const dv = EX([t, d], ["/"]), sl = [[bkDo("*", f, -1), "Check the sign."], [bkDo("+", t, d), "That adds them. The bar divides."], [bkDo("-", t, d), "That subtracts. The bar divides."]].filter(z => !bkEq(z[0], f));
    add(q.pre ? "frc" : "ans", "Divide", "Sign first, then size.", { ask:askD(`What is ${eqW(t, "/", d)}?`, [[bkVH(f), Yes(eqW(f, "*", d, t) + ".")], ...sl.map(z => [bkVH(z[0]), z[1]])], { ms:900 }), w:[LINE(q.pre ? `= ${eqW(q.pre[0], q.pre[1], f)}` : `= ${bkVH(f)}`, { ans:!q.pre, gate:q.pre ? "frc" : "ans" })] });
    if(q.pre){ const P = EX([q.pre[0], f], [q.pre[1]]); add("ans", "Now the rest", "The fraction is one amount.", { ask:valQ(`What is ${H(P)}?`, P, `${H(P, X)}.`, { ms:900 }), w:[LINE(`= ${bkVH(X)}`, { ans:true, gate:"ans" })] }); }
    if(q.wr) add("wr", "Write it on one line", "The bar groups the top and the bottom. What can do that on one line?", handS("wr", writeCard, { w:[{ h:() => bkH(wroteE(), X), gate:"wr" }] }));
    else add("lin", "Write it on one line", "The bar groups the top and the bottom. What can do that on one line?", { ask:askD(`Which one is the same as ${h}?`, [[H(E), Yes("the brackets do what the bar did.")], ...barWrong(q, R).map(z => [H(z[0]), z[1]])], { ms:2200, n:4 }), w:[LINE(H(E, X), { gate:"lin" })] });
    if(set.what) add("wht", "Take the brackets off", "The same numbers and the same signs.", { ask:askD(`What changes in ${H(E0)}?`, [[T1 ? `Only ${IN(lastN(q.T))} is divided${D2 ? "" : ` by ${IN(q.D.N[0])}`}` : `We divide only by ${IN(q.D.N[0])}`, Yes(isI(X0) ? `now it makes ${IN(X0)}.` : "nothing holds the rest together now.")], ["Nothing", isI(X0) ? `${H(E)} makes ${bkVT(X)}, and this makes ${bkVT(X0)}.` : `This doesn’t make ${bkVT(X)} any more.`], ["The order of the numbers", "Look again. They are in the same order."]]), w:isI(X0) ? [LINE(H(E0, X0), { gate:"wht" })] : [] });
    if(set.tem && isI(X0) && absI(X0) !== absI(X)) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${h} is ${bkVH(X0)}. What went wrong?`, [[T1 ? `They divided only ${IN(lastN(q.T))}` : `They divided only by ${IN(q.D.N[0])}`, Yes(T1 ? "the bar goes under all of the top." : "the bar goes over all of the bottom.")], ["Nothing. It is right", `We made ${bkVT(X)}.`], ["Only the sign is wrong", `${bkVT(X)} and ${bkVT(X0)} are not the same distance from zero.`]]) });
    add("live", "Explore", "Change the numbers, and take the brackets off.", liveS());
  }
  function stepsRev(add, q, R, set){
    const { E, X } = R, [a, b, c] = E.N, o = E.O[0], sA = vs(a), P = (T, D, pre, post) => barH({ T, D, pre }) + (post || ""), one = v => EX([v], []);
    const right = barH(q), ab = EX([a, b], [o]);
    const W = q.f === 0 ? [[barH({ T:one(b), D:one(c), pre:[a, o] }), `That is ${H(bkOn(E, []))}. Only ${IN(b)} is divided.`], [barH({ T:one(c), D:ab }), `That is upside down. ${IN(c)} is what we divide by.`]]
      : q.f === 1 ? [[barH({ T:ab, D:one(c) }), `That needs brackets: ${H(bkOn(E, [[0, 1]]))}.`], [barH({ T:one(c), D:one(b), pre:[a, o] }), `That is upside down. ${IN(c)} is what we divide by.`]]
      : [[`<span class="nw eqn">${FR("\u2063" + vs(a), vs(b) + "\u2063")} × ${numB(c)}</span>`, `That is ${H(bkOn(E, []))}. We have to divide by all of ${PH(E, 1, 2)}.`], [barH({ T:EX([b, c], ["*"]), D:one(a) }), `That is upside down. ${IN(a)} is what is divided.`]];
    add("pic", "Draw the bar", "What goes on the top, and what goes under it?", { ask:askD(`Which one is the same as ${H(E)}?`, [[right, Yes(q.f === 0 ? "the brackets hold the top together, and so does the bar." : q.f === 1 ? `there are no brackets, so only ${IN(b)} is divided.` : "the brackets hold the bottom together, and so does the bar.")], ...W], { ms:2200 }), w:[LINE(H(E)), LINE(`= ${right}`, { gate:"pic" })] });
    const M = q.f === 0 ? [`= ${FR(bkVH(R.t), vs(c))}`] : q.f === 1 ? [`= ${eqW(a, o, R.f)}`] : [`= ${FR(vs(a), bkVH(R.d))}`];
    add("ans", "What is it worth?", q.f === 1 ? "The fraction is one amount." : "One part at a time.", { ask:valQ(`What is ${H(E)}?`, E, `${chainH(E)}.`), w:[...M.map(h => LINE(h, { gate:"ans" })), LINE(`= ${bkVH(X)}`, { ans:true, gate:"ans" })] });
    if(set.what){ const F = q.f === 1 ? bkOn(E, [[0, 1]]) : bkOn(E, []), y = bkV(F), w2 = q.f === 0 ? barH({ T:one(b), D:one(c), pre:[a, o] }) : q.f === 1 ? barH({ T:ab, D:one(c) }) : W[0][0]; add("oth", "Now the other one", "The same numbers and the same signs.", { ask:askD(`So which one is ${w2}?`, [[H(F), Yes(`that makes ${bkVT(y)}.`)], [H(E), `That is the one we had. It makes ${bkVT(X)}.`], ["They are both the same", `One makes ${bkVT(X)}, and the other one makes ${bkVT(y)}.`]]), w:[LINE(`${w2} = ${H(F)}`, { gate:"oth" })] }); }
    add("live", "Explore", "Change the numbers, and take the brackets off.", liveS());
  }

  /* ---------------- tab 3: two-step stories ---------------- */
  function styAlts(q, R){
    const E = R.E, W = R.W;
    if(q.f === "onc") return [[bkOn(E, [[0, 1]]), `That puts ${W.st} together with the ${q.n} ${W.tm}s first.`], [EX([q.s, q.r, q.n], ["+", "+"]), `That has ${W.ev} only once.`], [EX([q.s, q.n, -q.r], ["+", "*"]), `Which way does it go?`]];
    if(q.f === "evr") return [[EX([q.a, q.b, q.n], ["-", "*"]), `There ${W.who} ${W.x1} only once.`], [EX([q.a, q.b, q.n], ["-", "+"]), `That adds the ${q.c === "temp" ? "days" : W.tm + "s"} on at the end.`], [EX([q.b, q.a, q.n], ["-", "*"], [[0, 1]]), "Which one goes up, and which one goes down?"]];
    if(q.f === "mix") return [[EX([q.s, q.n, q.a, q.b], ["+", "*", "-"]), `There ${W.who} ${W.y1} only once.`], [EX([q.s, q.a, q.b, q.n], ["+", "-", "*"], [[0, 2]]), `That counts ${W.st} every time too.`], [EX([q.s, q.a, q.b], ["+", "-"]), `That is after one ${W.tm} only.`]];
    const k = q.L.length; return [[bkOn(E, []), `Here only ${IN(q.L[k - 1])} is divided by ${k}.`], [EX([...q.L, k - 1], E.O, E.B), `There are ${wN(k)} numbers, not ${wN(k - 1)}.`], [EX(q.L, E.O.slice(0, -1)), "That is the total. The mean shares it out equally."]];
  }
  function stepsSty(add, q, R, set){
    const { E, X, W, u } = R, sty = `<span class="sty">${R.say} ${R.ask}</span>`, A = styAlts(q, R), av = q.f === "avg";
    if(av) add("evy", "What does the mean ask?", "All of them count, and they share it out equally.", { ask:askD(`${sty}What do we do to find the mean?`, [[`Add them all, then divide by ${q.L.length}`, Yes("so all of the adding goes in the brackets.")], ["Find the one in the middle", "That is the median."], ["Add them all", "That is the total. The mean shares it out equally."]]), w:[SENT(`${R.say} ${R.ask}`)] });
    else if(q.f === "onc") add("evy", "Once, or every time?", "Look for the word “every”.", { ask:askD(`${sty}What happens more than once?`, [[`Only ${W.ev}`, Yes(`${W.st} is there once, at the start.`)], [`${cap(W.st)} and ${W.ev}`, `It starts at ${W.st.replace(/^the /, "")} only once.`], ["Nothing", "Look for the word “every”."]]), w:[SENT(`${R.say} ${R.ask}`)] });
    else if(q.f === "evr") add("evy", "Once, or every time?", "Look for the word “every”.", { ask:askD(`${sty}What happens more than once?`, [[`Both ${W.x} and ${W.y}`, Yes("so they go in the brackets together.")], [`Only ${W.y}`, `${cap(W.x)} happens every time too.`], [`Only ${W.x}`, `${cap(W.y)} happens every time too.`]]), w:[SENT(`${R.say} ${R.ask}`)] });
    else add("evy", "Once, or every time?", "Look for the word “every”.", { ask:askD(`${sty}What happens more than once?`, [[`Both ${W.x} and ${W.y}`, Yes(`so they go in the brackets together. ${cap(W.st)} is there once.`)], [`Only ${W.y}`, `${cap(W.x)} happens every time too.`], ["All three of them", `${cap(W.st)} is there once, at the start.`]]), w:[SENT(`${R.say} ${R.ask}`)] });
    add("sen", "Write it", av || q.f === "evr" || q.f === "mix" ? "What has to stay together?" : "What is there once, and what comes again and again?", { ask:askD(`${sty}Which one says it?`, [[H(E), Yes(av ? "the brackets hold the total together." : q.f === "onc" ? `${W.st} once, and ${W.ev} ${wN(q.n)} times.` : `the brackets hold what happens every time.`)], ...A.map(z => [H(z[0]), z[1]])], { ms:1200 }), w:[LINE(H(E), { gate:"sen" })] });
    add("val", "What is the answer?", E.B.length ? "Do the brackets first." : "Which part is one amount?", { ask:valQ(R.ask, E, `${chainH(E)}${q.f === "evr" ? `, so ${R.C.dn(X)}` : ""}.`, { f:u, ms:av ? 2400 : clamp(700 + 450 * q.n, 1600, 3400) }), w:[...rowsW(E, "val").slice(0, -1), LINE(`= ${u(X)}`, { ans:true, gate:"val" })] });
    if(set.what && q.f === "onc") add("oth", "Do we need brackets?", "Which part is done first anyway?", { ask:askD(`Does ${H(E)} need brackets?`, [["No", Yes(`${PH(E, 1, 2)} is one amount, so we do it first anyway.`)], [`Yes, round ${PH(E, 0, 1)}`, `That puts ${W.st} together with the ${q.n} ${W.tm}s first.`], [`Yes, round ${PH(E, 1, 2)}`, "They would do no harm, but we do that part first anyway."]]) });
    else if(set.what && !av){ const F = A[0][0], y = bkV(F); add("oth", "Take the brackets off", "The same numbers, but another story.", { ask:askD(`What would ${H(F)} say?`, q.f === "evr" ? [[`${cap(W.who)} ${W.x1} only once`, Yes(`it makes ${bkVT(y)}.`)], [`${cap(W.who)} ${W.y1} only once`, `${PH(F, 1, 2)} says that it happens ${q.n} times.`], ["The same story", `This makes ${bkVT(y)}, not ${bkVT(X)}.`]] : [[`${cap(W.who)} ${W.y1} only once`, Yes(`it makes ${bkVT(y)}.`)], [`${cap(W.who)} ${W.x1} only once`, `${PH(F, 1, 2)} says that it happens ${q.n} times.`], ["The same story", `This makes ${bkVT(y)}, not ${bkVT(X)}.`]]), w:[LINE(H(F, y), { gate:"oth" })] }); }
    else if(set.what){ const F = A[0][0]; add("oth", "Take the brackets off", "The same numbers and the same signs.", { ask:askD(`What is divided by ${q.L.length} in ${H(F)}?`, [[`Only ${IN(q.L[q.L.length - 1])}`, Yes("nothing holds the total together now.")], ["All of them", "The brackets did that. They aren’t here any more."], ["None of them", `Look for the ${BK["/"]} sign. What is just in front of it?`]]) }); }
    if(set.tem && q.f === "evr" && absI(bkV(A[0][0])) !== absI(X)){ const y = bkV(A[0][0]); add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says the answer is ${u(y)}. What went wrong?`, [["They left out the brackets", Yes(`${H(A[0][0], y)}.`)], ["Nothing. It is right", `We made ${R.u(X)}.`], ["Only the sign is wrong", `${bkVT(X)} and ${bkVT(y)} are not the same distance from zero.`]]) }); }
    add("live", "Explore", "Once, or every time? Change the story, and watch the brackets.", liveS());
  }
  function stepsFit(add, q, R, set){
    const { E, F, X } = R, ev = q.f === "evr", y1 = q.c === "bank" ? `the ${dol(q.a)}` : `the ${ptsW(q.a)}`;
    const o1 = ev ? F.o : F.e, Eo = ev ? R.Eo : R.Ee;
    add("wch", "Which story fits?", ev ? "What do the brackets hold together?" : "Which number belongs to what happens again and again?", { ask:askD(`Which story does ${H(E)} tell?`, [[ev ? F.e : F.o, Yes(ev ? "the brackets hold what happens every time." : `${y1} ${q.c === "bank" ? "is" : "are"} there once, because there are no brackets.`)], [o1, `That is ${H(Eo)}: ${y1} ${ev ? q.c === "bank" ? "is there only once" : "are there only once" : q.c === "bank" ? "comes every time" : "come every time"}.`], [F.p, `That is ${H(R.Ep)}: everything happens once.`]]), w:[LINE(H(E)), SENT(ev ? F.e : F.o, { gate:"wch" })] });
    add("val", "What is the answer?", E.B.length ? "Do the brackets first." : "Which part is one amount?", { ask:valQ(`What is ${H(E)}?`, E, `${chainH(E)}.`, { ms:clamp(700 + 450 * q.n, 1600, 3400) }), w:rowsW(E, "val") });
    add("oth", "Now the other story", "The same three numbers.", { ask:askD(`<span class="sty">${o1}</span>Which one says that?`, [[H(Eo), Yes(`it makes ${bkVT(bkV(Eo))}.`)], [H(E), `That is the first story. It makes ${bkVT(X)}.`], [H(R.Ep), "There everything happens once."]]), w:[SENT(o1), LINE(H(Eo, bkV(Eo)), { gate:"oth" })] });
    add("live", "Explore", "Once, or every time? Change the story, and watch the brackets.", liveS());
  }

  /* ---------------- tab 4: on the calculator ---------------- */
  /* the keys for a row, as the MMT-100AU has them: frac uses its fraction key */
  function keysOf(E, o){
    o = o || {}; const K = [], num = v => { if(v < 0) K.push(["neg", `(${MINUS})`]); String(absI(v)).split("").forEach(d => K.push([d, d])); };
    if(o.frac){ K.push(["frac", "▯⁄▯"]); [0, 1].forEach(s => { const P = s ? o.D : o.T; if(s) K.push(["down", "▼"]); P.N.forEach((v, i) => { num(v); if(i < P.O.length) K.push([{ "+":"add", "-":"sub", "*":"mul", "/":"div" }[P.O[i]], BK[P.O[i]]]); }); }); K.push(["eq", "="]); return K; }
    bkTok(E).forEach(z => { if(z.k === "(") K.push(["po", "("]); else if(z.k === ")") K.push(["pc", ")"]); else if(z.k === "n") num(E.N[z.i]); else K.push([{ "+":"add", "-":"sub", "*":"mul", "/":"div" }[E.O[z.i]], BK[E.O[z.i]]]); }); K.push(["eq", "="]); return K;
  }
  /* the digits of one number share a key cap, so a row is short enough to read */
  const capsOf = K => { const L = []; K.forEach(([k, t]) => { const l = L[L.length - 1]; if(/^\d$/.test(k) && l && l.d) l.t += t; else L.push({ t, d:/^\d$/.test(k), k }); }); return L; }, kcls = z => z.d ? "d" : z.k === "eq" ? "e" : z.k === "po" || z.k === "pc" ? "b" : z.k === "neg" ? "g" : "";
  const keysH = K => `<span class="kys">${capsOf(K).map(z => `<kbd class="${kcls(z)}">${z.k === "frac" ? `<span class="fk"><i></i><i></i></span>` : z.t}</kbd>`).join("")}</span>`, kE = E => keysH(keysOf(E));
  function keyWrong(q, R){   // rows someone could key in by mistake, each with what it does
    const E = R.E, W = [], put = (F, h) => { const v = bkV(F); if(v == null || bkEq(v, R.X) || W.some(w => kE(w[0]) === kE(F))) return; W.push([F, h]); }, n = q.N.length, i = q.N.findIndex(v => v < 0);
    put(bkOn(E, []), R.bar ? n > 3 ? `There are no brackets, so only ${IN(q.N[1])} is divided, and only by ${IN(q.N[2])}.` : `There are no brackets, so only ${IN(q.N[1])} is divided.` : `There are no brackets, so it does ${PH(bkOn(E, []), 1, 2)} first.`);
    if(n > 3) put(bkOn(E, [[0, 1]]), `The bottom has no brackets, so it divides only by ${IN(q.N[2])}.`); else put(bkOn(E, [[1, 2]]), `The brackets are round ${PH(bkOn(E, []), 1, 2)}.`);
    if(i >= 0) put({ N:q.N.map((v, j) => j === i ? -v : v), O:q.O, B:q.B }, `There is no (${MINUS}) in front of ${absI(q.N[i])}.`); return W;
  }
  const about = v => `about ${bkVT(v)}`;
  function stepsCal(add, q, R, set){
    const { E, X, r, h } = R, T0 = PH(R.RE, 0, 1), rt = bkV(partE(R.RE, 0, 1)), ten = absI(r) % 10 === 0 && absI(r) >= 40 ? r / 10 : r * 10;
    add("sg", "The sign", "Work out the sign of each part first.", voteQ(h));
    add("rg", "About how big?", "Make the numbers easier first.", { tipNow:() => "Make the numbers easier first." + (S.votes.rg == null ? "" : verdict("sg", SGW, sgK(X))), ask:askD(`With easier numbers it is ${R.rh}. What is that?`, [[bkVH(r), Yes(`${chainH(R.RE)}.`)], [bkVH(-r), "The size is right. Check the sign."], [bkVH(ten), "Check the zeros."], [bkVH(r * 2), "Check the size."]], { ms:900 }), back:calledBack("sg", SGW, sgK(X)), w:[LINE(h), LINE(`≈ ${R.rh}`), LINE(`= ${bkVH(r)}`, { gate:"rg" })] });
    add("ky", "Which keys?", "The calculator does what you press, not what you mean.", { ask:askD(`Which keys say ${h}?`, [[kE(E), Yes(R.bar ? q.N.length > 3 ? "one pair for the top, and one pair for the bottom." : "the brackets do what the bar did." : "the brackets are in the same places.")], ...keyWrong(q, R).map(z => [kE(z[0]), z[1]])], { ms:900 }) });
    add("prs", "Press them", "Does it agree with what we said?", handS("prs", pressCard, { w:[LINE(H(E, X), { ans:true, gate:"prs" })] }));
    if(set.what && R.bar) add("frk", "The fraction key", "Look at the shape of the fraction on the screen.", { ask:askD(`The fraction key has a box for the top, and a box for the bottom. Do we need brackets with it?`, [["No", Yes("each box holds its numbers together, as the bar does.")], ["Yes, round the top", "The top box already holds all of the top."], ["Yes, round both", "Each box already holds its numbers together."]]), w:[SENT("With the fraction key we don’t need brackets.", { gate:"frk" })] });
    if(set.tem){ const a = q.N[0]; if(a < 0) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone has just worked something out. Now they start with the ${MINUS} key, not the (${MINUS}) key: ${keysH([["sub", MINUS], ...keysOf(EX([-a], []))])} What does the calculator do?`, [[`It takes ${absI(a)} away from the last answer`, Yes(`it writes “Ans ${MINUS} ${absI(a)}”. For a negative number, press (${MINUS}).`)], [`It works out ${IN(a)}`, `Straight after an answer, ${MINUS} means “take away from it”.`], ["Nothing", "It does something, but not what they want."]]) }); }
    add("live", "Explore", "Take something out, and see what the calculator does.", liveS());
  }
  function stepsSlp(add, q, R, set){
    const { E, X, h } = R, bad = slpV(q, q.s), Bd = slpE(q, q.s), O2 = q.s === "no" ? "ng" : "no", Od = slpE(q, O2), i = q.N[0] < 0 ? 0 : 2, m0 = Bd.N[i];
    add("sg", "The sign", "Work out the sign of each part first.", voteQ(h));
    add("can", `Can ${IN(bad)} be right?`, "Think about the sign, then the size.", { tipNow:() => "Think about the sign, then the size." + (S.votes.can == null ? "" : verdict("sg", SGW, sgK(X))), ask:askD(`Someone’s calculator says ${IN(bad)}. Can that be right?`, sgZ(bad) !== sgZ(X) ? [[`No. It has to be ${SGW[sgK(X)]}`, Yes(`the top is ${bkVT(R.t2)}, and ${eqW(R.t2, "/", q.N[2])} is ${SGW[sgK(X)]}.`)], [`No. It has to be ${SGW[sgK(bad)]}`, `The top is ${SGW[sgK(R.t2)]}, and we divide by a ${SGW[sgK(q.N[2])]} number.`], ["Yes", `The top is ${bkVT(R.t2)}. Divide that by ${bkVT(q.N[2])}: which side of zero?`]] : [[`No. The size is wrong`, Yes(`the top is ${bkVT(R.t2)}, and ${eqW(R.t2, "/", q.N[2])} is much ${absI(bad) > absI(X) ? "closer to" : "further from"} zero.`)], ["No. The sign is wrong", `The top is ${SGW[sgK(R.t2)]}, and we divide by a ${SGW[sgK(q.N[2])]} number.`], ["Yes", `The top is ${bkVT(R.t2)}. Divide that by ${bkVT(q.N[2])}.`]]), back:calledBack("sg", SGW, sgK(X)), w:[LINE(h), SENT(`The calculator said ${IN(bad)}.`)] });
    add("ky", "What did they press?", "Work out what each row of keys does.", { ask:askD(`It says ${IN(bad)}. Which keys did they press?`, [[kE(Bd), Yes(q.s === "no" ? `with no brackets, only ${IN(q.N[1])} is divided.` : `there is no (${MINUS}) in front of ${absI(m0)}.`)], [kE(E), `Those keys are right. They make ${bkVT(X)}.`], [kE(Od), `Those keys make ${bkVT(bkV(Od))}.`]], { ms:900 }), w:[LINE(H(Bd, bad), { gate:"ky" })] });
    add("fix", "How do we fix it?", q.s === "no" ? "What does the bar do that their keys didn’t?" : "Look at each number.", { ask:askD("What do they need to put in?", [[q.s === "no" ? "Brackets round the top" : `(${MINUS}) in front of ${absI(m0)}`, Yes(`that makes ${bkVT(X)}.`)], [q.s === "no" ? `Brackets round ${PH(bkOn(E, []), 1, 2)}` : "Brackets round the top", q.s === "no" ? "We do that part first anyway, so nothing changes." : "They have those already."], [`Brackets round ${IN(q.s === "no" ? q.N[2] : absI(m0))}`, "Brackets round one number don’t change anything."]]), w:[LINE(H(E, X), { ans:true, gate:"fix" })] });
    add("prs", "Press them", "Does it agree with what we said?", handS("prs", pressCard));
    add("live", "Explore", "Take something out, and see what the calculator does.", liveS());
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){
    const q = S.q, sp = [], b = roomK(k), L = liveAt(k); G.hits = []; G.BR = null; if(G.card) return sp;
    if(L){ ({ row:lRow, bar:lBar, sty:lSty, cal:lCal })[kin()](sp, k, b, L); if(kin() !== "row") sp.forEach(s => { s.k = "L" + s.k; }); return sp; }
    ({ two:pRow, tar:pRow, row:pRow, bar:pBar, rev:pBar, sty:pSty, fit:pSty, cal:pCal, slp:pCal })[q.kind](sp, k, b); return sp;
  }
  const kin = () => ({ two:"row", tar:"row", row:"row", bar:"bar", rev:"bar", sty:"sty", fit:"sty", cal:"cal", slp:"cal" })[S.q.kind];
  /* the line along the bottom, and the numbers that have been made: each is a chip over its place. Chips that would touch move apart */
  function lineB(b, r, up){ const u = G.u, y = b.y + b.h - u * 2.1; return lineI({ x:b.x, y:y - u * 3, w:b.w, h:u * 5 }, r, 1, { fy:.6 }); }
  STEPS_I.push(1000, 2000, 5000);   // your own numbers can be bigger than the bank’s
  /* where values land. Past the end of the line: an arrow, never a dot in the wrong place */
  function landS(sp, F, L, o){
    o = o || {}; const u = G.u; L = L.filter(z => z.v != null && (z.o == null ? 1 : z.o) > .01); const nb0 = stepI(F); nlI(sp, "ln", F, { st:nb0 > 500 ? nb0 : tickI(F), nb:nb0, av:[] }); if(!L.length) return;
    const A0 = G.e < 1 ? REST.get(S.step - 1) : null, wt = z => (z.o == null ? 1 : z.o) * (A0 && !A0.some(s => s.k === "d" + (z.k || r6(bkNum(z.v))) + "t") ? G.e : 1); let fs = u * 1.12; const P = L.map((z, i) => { const v = bkNum(z.v), off = v > F.b + 1e-9 ? 1 : v < F.a - 1e-9 ? -1 : 0, t = z.h || bkVT(z.v); return { z, i, q:wt(z), off, x:F.P(clamp(v, F.a, F.b))[0], t:off > 0 ? `${t} →` : off < 0 ? `← ${t}` : t }; }).sort((a, b) => a.x - b.x || a.i - b.i), tot = f => P.reduce((a, p) => a + (txW(p.t, f, p.z.ui ? "ui" : "mt") + f * 1.25) * p.q, 0); if(tot(fs) > F.box.w) fs = Math.max(u * .72, fs * F.box.w / tot(fs));
    P.forEach(p => { p.w = (txW(p.t, fs, p.z.ui ? "ui" : "mt") + fs * 1.15); p.c = p.x; }); for(let k = 0; k < 60; k++){ let mv = 0; for(let i = 1; i < P.length; i++){ const g = (P[i - 1].w + P[i].w) / 2 * P[i - 1].q * P[i].q - (P[i].c - P[i - 1].c); if(g > .1){ P[i - 1].c -= g / 2; P[i].c += g / 2; mv = 1; } } P.forEach(p => { p.c = clamp(p.c, F.box.x + p.w / 2, F.box.x + F.box.w - p.w / 2); }); if(!mv) break; }
    P.forEach(p => { const z = p.z, op = z.o == null ? 1 : z.o, y = F.Z[1] - u * 1.95, k = "d" + (z.k || r6(bkNum(z.v))), c = z.c || COL.line; if(!p.off) sp.push(rawS(k + "l", `<path d="M${f1(p.x)} ${f1(F.Z[1])}L${f1(p.c)} ${f1(y + fs * .3)}" stroke="${c}" stroke-width="2"${z.dash ? ` stroke-dasharray="4 4"` : ""}/>`, { z:1, o:op })); if(!z.dash && !p.off) sp.push(dotS(k + "d", [p.x, F.Z[1]], c, u * .33, { o:op })); sp.push(txS(k + "t", p.c, y, p.t, { fs, c, cls:z.ui ? "ui" : "mt", bg:z.bg || "#fff", bc:c, fix:true, own:true, z:4, o:op })); });
  }
  const GOOD = { c:COL.ans, bg:"#dcfce7" }, OLD = { c:COL.start, bg:"#dbeafe" }, BAD = { c:"#be123c", bg:"#ffe4e6" }, rngB = V => symR(Math.max(5, ...V.filter(v => v != null).map(v => absI(bkNum(v)))) * 1.12);   // the same distance each way, or the line would give the sign away

  /* ---------------- a row, its joins, and where it lands ---------------- */
  const wideW = (E, mx) => E.N.reduce((a, v, i) => a + txW(i ? numB(v) : vs(v), 1), 0) + E.O.reduce((a, o) => a + txW(BK[o], 1) + .6, 0) + mx * txW("()", 1);
  /* o: E, jt how many joins, ask, land, sel [i, j] being chosen, lab words beside the row, res what it is worth, at the end of the row */
  function brkS(sp, b, F, o){
    const u = G.u, E = o.E, n = E.N.length, mx = S.R.mx || 1, eq = o.res == null ? 0 : .9 + txW(bkVT(o.res), 1), fs = Math.min(u * 2.15, b.w * .95 / (wideW(E, mx) + (o.eqw || 0))), y = b.y + u * 1.05 + fs * .6, L = bkMix(o.from ? bkLay(o.from, b.x + b.w / 2, y, fs) : null, bkLay(E, b.x + b.w / 2, y, fs), gl()), yL = F.Z[1] - u * 3.2, dy = clamp((yL - y - fs * .34 - u * .5) / (n - 1), u * 1.5, u * 4);
    if(o.sel){ const [i, j] = o.sel[0] <= o.sel[1] ? o.sel : [o.sel[1], o.sel[0]], x0 = L.xn[i] - txW(i ? numB(E.N[i]) : vs(E.N[i]), fs) / 2 - fs * .2, x1 = L.xn[j] + txW(j ? numB(E.N[j]) : vs(E.N[j]), fs) / 2 + fs * .2; sp.push(rawS("sel", `<rect x="${f1(x0)}" y="${f1(y - fs * .92)}" width="${f1(x1 - x0)}" height="${f1(fs * 1.25)}" rx="${f1(fs * .28)}" fill="#ede9fe" stroke="${COL.live}" stroke-width="2.4"${i === j ? ` stroke-dasharray="5 4"` : ""}/>`, { z:0 })); }
    bkRowS(sp, "r", L, {}); if(o.jt > 0) joinS(sp, "j", L, { t:o.jt, dy, ask:o.ask, live:o.live, last:o.last, lastB:o.lastB }); return L;
  }
  /* the row on step k at rest: which brackets, and how many joins are done */
  const mkS = () => S.hd && S.hd.key === qKey && S.hd.mk || null;
  function rowAt(k){
    const q = S.q, R = S.R, id = idAt(k), n0 = q.N.length - 1, told1 = S.votes[id] != null || k < S.step; let E = q.kind === "row" ? R.E : R.E0, jt = n0, live = true, ask = false;
    if(id === "card") jt = 0;   // the picture behind the first card must not give the answer away
    if(id === "f0"){ jt = rv(k, "f0"); ask = true; } if(id === "v0"){ const j0 = IDX.f0 != null ? 1 : 0; ask = !told1; jt = ask ? j0 : lerp(j0, n0, rv(k, "v0")); }
    if(id === "v1"){ E = R.E1; jt = rv(k, "v1") * n0; } if(id === "wht") E = R.E1; if(id === "nod"){ E = R.E2; jt = told1 ? n0 : 0; } if(id === "tem"){ E = R.E0; live = false; }
    if(id === "mk"){ const m = mkS(); E = m ? bkOn(R.E0, m.B) : R.E1; jt = m ? m.t * n0 : n0; } if(id === "nd"){ E = bkOn(R.E0, [...q.sol, q.red]); jt = told1 ? n0 : 0; } if(id === "live"){ const m = S.hd && S.hd.key === qKey && S.hd.live; E = bkOn(R.E0, m ? m.B : R.E1 ? madeE().B : R.E.B); }
    return { E, jt, ask, live };
  }
  const gl = () => ease(seg(G.e, 0, .75)), prevE = k => G.e < 1 && k > 1 && k === S.step ? rowAt(k - 1).E : null;
  function pRow(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r), id = idAt(k), a0 = rv(k, "v0"), land = [];
    if(atS(k, "v0") && a0 > .85) land.push(Object.assign({ v:q.kind === "row" ? R.X : R.X0, k:"a", o:seg(a0, .85, 1) }, q.kind === "row" ? GOOD : OLD));
    if(q.kind === "two"){ const a1 = rv(k, "v1"); if(a1 > .85) land.push(Object.assign({ v:R.X1, k:"b", o:seg(a1, .85, 1) }, GOOD)); }
    if(q.kind === "tar"){ land.push(atS(k, "nd") ? Object.assign({ v:q.t, k:"t" }, GOOD) : TARG(q.t)); if(id === "mk"){ const m = k === S.step ? needLive("mk") : mkS(); if(m){ lPlace(sp, k, b, F, m, land); return; } Object.assign(land[land.length - 1], GOOD, { dash:false }); } }
    landS(sp, F, land); brkS(sp, b, F, Object.assign(rowAt(k), { from:prevE(k) }));
  }
  const TARG = v => ({ v, k:"t", c:COL.unk, bg:"#fce7f3", dash:true });
  /* brackets put in by hand: L.B the pairs, L.sel the first number chosen, L.t how much has been worked out */
  function lPlace(sp, k, b, F, L, land){
    const E = bkOn(S.R.E0, L.B), D = k === S.step ? S.drag : null, sel = D && D.j != null ? [D.i, D.j] : L.sel != null ? [L.sel, L.sel] : null, n0 = E.N.length - 1, LD = (land || []).slice(); L.found.forEach(v => { const z = LD.find(x => bkEq(x.v, v)); if(!z) LD.push(Object.assign({ v, k:"f" + bkVT(v) }, OLD)); else if(z.dash) Object.assign(z, OLD, { dash:false }); });
    const v = bkV(E), miss = L.id === "mk" && !bkEq(v, S.q.t); if(L.t >= 1 && !miss){ const z = LD.find(x => bkEq(x.v, v)); if(z) Object.assign(z, GOOD); } landS(sp, F, LD); const Y = brkS(sp, b, F, { E, jt:L.t * n0, sel, from:prevE(k), last:miss ? COL.start : null, lastB:miss ? "#dbeafe" : null }); if(k === S.step) G.BR = Y;
  }
  function lRow(sp, k, b, L){ lPlace(sp, k, b, lineB(b, S.R.r), L, L.ch && L.ch.t != null ? [TARG(L.ch.t)] : []); }

  /* ---------------- a fraction, and the same thing on one line ----------------
     o: T, D, pre · hold the dashed boxes round the top and the bottom · t, d how much of each value is there · f, x the answers · hi which part is being asked about
        one the row on one line: { E, p from 0 (still in the fraction) to 1, from:"bar", v its value, vo } */
  function barS(sp, b, F, o){
    const u = G.u, Tt = bkT(o.T), Dt = bkT(o.D), t = bkV(o.T), d = bkV(o.D), f = bkDo("/", t, d), T2 = o.T.N.length > 1, D2 = o.D.N.length > 1, P = o.pre, x = P ? bkDo(P[1], P[0], f) : null, pt = P ? `${vs(P[0])} ${BK[P[1]]}` : "", chain = o.chain !== false;
    const W1 = Math.max(bkW(o.T, 1), bkW(o.D, 1)) + .9, W2 = Math.max(txW(bkVT(t), 1), txW(bkVT(d), 1)) + .6, W3 = txW(P ? `${numB(isI(f) ? f : 0)}` : bkVT(f), 1), Wp = P ? txW(pt, 1) + .35 : 0, eqw = txW("=", 1) + .7, red = T2 || D2, tot = Wp + W1 + (chain ? (red ? eqw + Wp + W2 : 0) + (P ? eqw + Wp + W3 : 0) + eqw + (P ? txW(bkVT(x), 1) : W3) : 0);
    const H0 = F.Z[1] - u * 3.4 - b.y, two_ = !!o.two, fs = Math.min(u * 2, b.w * .95 / tot, (two_ ? H0 * .52 : H0 * .8) / 2.9), y = b.y + (two_ ? H0 * .3 : H0 * .5) + fs * .1, yt = y - fs * .5, yd = y + fs * 1.18; let at = b.x + b.w / 2 - tot * fs / 2; const A = {};
    const put = (key, h, w, c, op) => { if(op > .01) sp.push(txS(key, at + w * fs / 2, y + fs * .34, h, { fs, c, fix:true, own:true, z:3, o:op })); at += w * fs; };
    if(P) put("p0", pt, Wp, COL.ink, o.frac == null ? 1 : o.frac); const cx = at + W1 * fs / 2, LT = bkLay(o.T, cx, yt, fs), LD = bkLay(o.D, cx, yd, fs);
    if(o.frac == null || o.frac > .01){ const op = o.frac == null ? 1 : o.frac; sp.push(rawS("bl", `<path d="M${f1(at)} ${f1(y)}H${f1(at + W1 * fs)}" stroke="${COL.ink}" stroke-width="${f1(Math.max(2.6, fs * .1))}" stroke-linecap="round"/>`, { z:2, o:op })); if(!o.fly) [[LT, "T"], [LD, "D"]].forEach(([Z, c]) => bkRowS(sp, "b" + c, Z, { o:op }));
      const bx = (Z, key, on, hi) => { const w = Z.w + fs * .5, yy = Z.y - fs * .86; if(hi) sp.push(rawS(key + "h", `<rect x="${f1(cx - w / 2)}" y="${f1(yy)}" width="${f1(w)}" height="${f1(fs * 1.2)}" rx="${f1(fs * .3)}" fill="#fef9c3"/>`, { z:0 })); if(on > .01) sp.push(rawS(key, `<rect x="${f1(cx - w / 2)}" y="${f1(yy)}" width="${f1(w)}" height="${f1(fs * 1.2)}" rx="${f1(fs * .34)}" fill="none" stroke="${COL.times}" stroke-width="2.2" stroke-dasharray="6 5"/>`, { z:1, o:on })); };
      if(T2) bx(LT, "ht", (o.hold || 0) * op, o.hi === "T"); if(D2) bx(LD, "hb", (o.hold || 0) * op, o.hi === "D"); }
    at += W1 * fs; A.cx = cx; A.y = y; A.fs = fs; A.LT = LT; A.LD = LD; A.px = cx - W1 * fs / 2 - Wp * fs / 2;
    if(chain){
      const e = (key, op) => put(key, "=", eqw, COL.ink, op);
      if(red){ const m = Math.max(T2 ? o.t : 0, D2 ? o.d : 0); e("e1", m); if(P) put("p1", pt, Wp, COL.ink, m); const c2 = at + W2 * fs / 2; if(m > .01) sp.push(rawS("bl2", `<path d="M${f1(at)} ${f1(y)}H${f1(at + W2 * fs)}" stroke="${COL.ink}" stroke-width="${f1(Math.max(2.6, fs * .1))}" stroke-linecap="round"/>`, { z:2, o:m })); const vv = (key, v, yy, op, q1) => { if(op > .01) sp.push(txS(key, c2, yy, q1 ? "?" : bkVT(v), { fs, c:q1 ? COL.unk : colS(bkNum(v) || 0), fix:true, own:true, z:3, o:op })); }; vv("vt", t, yt, T2 ? Math.max(o.t, o.t <= 0 && m > 0 ? m : 0) : m, T2 && o.t <= 0); vv("vd", d, yd, D2 ? Math.max(o.d, o.d <= 0 && m > 0 ? m : 0) : m, D2 && o.d <= 0); at += W2 * fs; }
      if(P){ e("e2", o.f || 0); put("p2", pt, Wp, COL.ink, o.f || 0); put("vf", numB(isI(f) ? f : 0), W3, COL.ink, o.f || 0); e("e3", o.x || 0); put("vx", bkVT(x), txW(bkVT(x), 1), COL.ans, o.x || 0); } else { e("e2", o.f || 0); put("vf", bkVT(f), W3, COL.ans, o.f || 0); }
    }
    /* on one line: each number and sign comes down from its place in the fraction, the bar turns into ÷, and the brackets take over */
    const O1 = o.one; if(O1){
      const E = O1.E, vT = O1.v === undefined ? "" : ` = ${bkVT(O1.v)}`, wv = txW(vT, 1), wr = Math.max(wv, ...(O1.room || []).map(v => txW(` = ${bkVT(v)}`, 1))) + .1, f2 = Math.min(u * 2, b.w * .95 / (wideW(E, 2) + wr)), y2 = b.y + H0 * .82 + f2 * .3, xL = b.x + b.w / 2 - wr * f2 / 2, Lo = bkMix(O1.from ? bkLay(O1.from, xL, y2, f2) : null, bkLay(E, xL, y2, f2), gl()), p = O1.p, np = P ? 1 : 0, nT = o.T.N.length;
      Lo.T.forEach((z, i) => {
        const br = z.k === "(" || z.k === ")"; let x1 = Lo.X[i], y1 = y2, f3 = f2, op = 1; const bar = z.k === "o" && z.i === np + nT - 1;
        if(p < 1){ const e = ease(seg(p, 0, .72)); let s = null; if(z.k === "n") s = z.i < np ? [A.px, y + fs * .34] : z.i < np + nT ? [LT.xn[z.i - np], yt] : [LD.xn[z.i - np - nT], yd]; else if(bar) s = [cx, y + fs * .3]; else if(z.k === "o") s = z.i < np ? [A.px, y + fs * .34] : z.i < np + nT ? [LT.xo[z.i - np], yt] : [LD.xo[z.i - np - nT], yd]; if(br) op = seg(p, .72, 1); else { x1 = lerp(s[0], x1, e); y1 = lerp(s[1], y1, e); f3 = lerp(fs, f2, e); op = bar ? seg(p, .1, .5) : z.k === "n" && z.i >= np + nT || z.k === "o" && z.i >= np + nT ? seg(p, 0, .12) : seg(e, .55, .9); } }
        sp.push(txS("l" + (br ? z.k + E2k(E.B[z.p]) : z.k + z.i), x1, y1, z.t, { fs:f3, c:br ? COL.times : COL.ink, fix:true, own:true, halo:false, z:3, o:op * (Lo.op ? Lo.op[i] : 1) }));
      });
      /* the dashed boxes come down too, and turn into brackets */
      if(p > 0 && p < 1){ const e = ease(seg(p, 0, .72)), o1 = seg(p, 0, .1) * (1 - seg(p, .72, .95)), mv = (Z, i0, key) => { const n = Z.E.N.length; if(n < 2) return; const c1 = (Lo.xn[i0] + Lo.xn[i0 + n - 1]) / 2, f3 = lerp(fs, f2, e), w = Z.w / fs * f3 + f3 * .5, x = lerp(cx, c1, e), yy = lerp(Z.y, y2, e); sp.push(rawS(key, `<rect x="${f1(x - w / 2)}" y="${f1(yy - f3 * .86)}" width="${f1(w)}" height="${f1(f3 * 1.2)}" rx="${f1(f3 * .34)}" fill="none" stroke="${COL.times}" stroke-width="2.2" stroke-dasharray="6 5"/>`, { z:2, o:o1 })); }; mv(LT, np, "mvT"); mv(LD, np + nT, "mvD"); }
      if(vT) sp.push(txS("lv" + bkVT(O1.v), Lo.x + Lo.w / 2 + (wv / 2 + .1) * f2, y2, vT.trim(), { fs:f2, c:O1.c || COL.ans, fix:true, own:true, halo:false, z:3, o:O1.vo == null ? 1 : O1.vo }));
    }
    return A;
  }
  const wrS = () => S.hd && S.hd.key === qKey && S.hd.wr, wroteE = () => { const h = wrS(); return h && h.ok || S.R.E; };
  function pBar(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r), id = idAt(k), rev = q.kind === "rev", land = [], told1 = (i, n) => atS(k, i) && (k > IDX[i] || S.votes[i] != null) ? 1 : 0, o = { T:q.T, D:q.D, pre:q.pre, two:true };
    if(rev){
      const p = rv(k, "pic"), an = rv(k, "ans"); Object.assign(o, { hold:seg(p, .8, 1), frac:seg(p, .5, .8), t:seg(an, .1, .35), d:seg(an, .1, .35), f:q.pre ? seg(an, .4, .6) : seg(an, .55, .85), x:seg(an, .75, .95), one:{ E:R.E, p:1 } });
      if(IDX.oth != null && k === IDX.oth && told1("oth")){ const E2 = q.f === 1 ? bkOn(R.E, [[0, 1]]) : bkOn(R.E, []); o.one = { E:E2, p:1, v:bkV(E2), c:COL.start }; land.push(Object.assign({ v:bkV(E2), k:"o" }, OLD)); } else if(an > .8) o.one = { E:R.E, p:1, v:R.X, vo:seg(an, .8, 1) };
      if(an > .85) land.push(Object.assign({ v:R.X, k:"a", o:seg(an, .85, 1) }, GOOD));
    } else {
      const t2 = q.T.N.length > 1, d2 = q.D.N.length > 1, tp = rv(k, "top"), bt = rv(k, "bot"), fr = q.pre ? rv(k, "frc") : rv(k, "ans"), xx = q.pre ? rv(k, "ans") : 0, wid = q.wr ? "wr" : "lin", h = wrS(), wk = q.wr && isS(k, "wr") && k === S.step, p = q.wr ? atS(k, "wr") ? wk ? h && h.ok ? h.t : 0 : 1 : 0 : rv(k, "lin");
      Object.assign(o, { hold:told1("say"), hi:id === "top" && !tp ? "T" : id === "bot" && !bt ? "D" : "", t:t2 ? tp : bt, d:d2 ? bt : tp, f:fr, x:xx }); const done = q.pre ? xx : fr;
      if(p > 0){ const E = q.wr ? wroteE() : R.E; o.one = { E, p }; if(p >= 1 || p > .85) Object.assign(o.one, { v:R.X, vo:seg(p, .85, 1) }); }
      if(wk && h && !h.ok && h.bad) o.one = { E:h.bad, p:1, v:bkV(h.bad), c:"#be123c" };
      if(atS(k, "wht") && id === "wht" && (told1("wht") || true)){ const s = told1("wht"); o.one = Object.assign({ E:R.E0, p:1 }, s ? { v:R.X0, c:COL.start } : {}); if(s) land.push(Object.assign({ v:R.X0, k:"o" }, OLD)); }
      if(id === "tem"){ o.one = { E:R.E, p:1, v:R.X }; land.push(Object.assign({ v:R.X0, k:"o" }, OLD)); }
      if(done > .85) land.push(Object.assign({ v:R.X, k:"a", o:seg(done, .85, 1) }, GOOD)); if(wk && h && !h.ok && h.bad && bkV(h.bad) != null) land.push(Object.assign({ v:bkV(h.bad), k:"w" }, BAD));
    }
    if(o.one){ o.one.room = [R.X, bkV(rev && q.f === 1 ? bkOn(R.E, [[0, 1]]) : bkOn(R.E, []))]; if(k === S.step && G.e < 1){ const w = idAt(k - 1); if(id === "wht") o.one.from = q.wr ? wroteE() : R.E; if(id === "tem" && w === "wht") o.one.from = R.E0; } }
    landS(sp, F, land); barS(sp, b, F, o);
  }
  function lBar(sp, k, b, L){
    const q = lvQ(L), E = lineOf(q), E1 = L.br ? E : bkOn(E, []), x = bkV(E), y = bkV(E1), F = lineB(b, rngB([x, bkV(bkOn(E, [])), 12, -12].map(v => v == null ? 0 : v))), same = bkEq(x, y), land = []; if(x != null) land.push(Object.assign({ v:x, k:"a" }, GOOD)); if(y != null && !same) land.push(Object.assign({ v:y, k:"o" }, BAD));
    landS(sp, F, land); barS(sp, b, F, { T:q.T, D:q.D, two:true, hold:1, t:1, d:1, f:1, one:{ E:E1, p:1, v:y, c:same ? COL.ans : "#be123c" } });
  }

  /* ---------------- a story: what is there once, and a box for each time ----------------
     Q = { s (or null), a, b (or null), n, tm }: every box holds a, or a and −b. o: box how many boxes are there, once, eq the row at the top, run how far along the line */
  function boxS(sp, b, F, Q, o){
    const u = G.u, C = o.C, net = Q.b == null ? Q.a : Q.a - Q.b, n = Q.n, has = Q.s != null, top = b.y + u * .5, wR = o.vt == null ? 0 : txW(`= ${o.vt}`, 1) + .45, fE = o.E ? Math.min(u * 1.95, b.w * .95 / (wideW(o.E, 1) + wR)) : u * 1.95, K = (o.key || "") + (Q.b == null ? "o" : "e");
    if(o.E){ const vT = o.v == null ? "" : `= ${o.vt}`, wv = wR, Lo = bkLay(o.E, b.x + b.w / 2 - wv * fE / 2, top + u * 1.6, fE); bkRowS(sp, "r", Lo, { o:o.eo == null ? 1 : o.eo }); if(vT) sp.push(txS("rv", Lo.x + Lo.w / 2 + wv * fE / 2 + fE * .1, top + u * 1.6, vT, { fs:fE, c:o.vc || COL.ans, fix:true, own:true, halo:false, o:o.vo == null ? 1 : o.vo })); }
    const y0 = top + u * 3.1, y1 = F.Z[1] - u * 3.5, sw = has ? Math.max(u * 3.2, txW(C.ft(Q.s), u * 1.1) + u * .9) : 0, g = u * .5, W = b.w * .96, bw = Math.min(u * (Q.b == null ? 4.4 : 6.6), (W - (has ? sw + g * 2.4 : 0)) / n - g), tot = (has ? sw + g * 2.4 : 0) + n * (bw + g) - g, bh = Math.min(u * 2.9, y1 - y0 - u * 2.4), yb = y0 + Math.max(u * 1.1, (y1 - y0 - bh) / 2), x0 = b.x + b.w / 2 - tot / 2, run = o.run || 0;
    if(has){ const x = x0 + sw / 2; sp.push(txS(K + "s0", x, yb + bh / 2 + u * .4, C.ft(Q.s), { fs:Math.min(u * 1.15, sw / (txW(C.ft(Q.s), 1) + .5)), c:colS(Q.s), bg:filS(Q.s), bc:colS(Q.s), fix:true, own:true, z:3 })); capS(sp, K + "s1", x, yb - u * .55, "once", { c:COL.muted, fs:u * .92, o:o.once == null ? 1 : o.once }); }
    const xb = x0 + (has ? sw + g * 2.4 : 0), bo = o.box == null ? n : o.box, one = Q.b == null ? (Q.a > 0 ? "+" : MINUS) + (C.t === SC.bank.t ? "$" : "") + vs(absI(Q.a)) : `${vs(Q.a)} ${MINUS} ${vs(Q.b)}`, fs = Math.min(u * 1.25, (bw - u * .5) / txW(one, 1));
    for(let i = 0; i < n; i++){
      const p = i ? clamp(bo - i, 0, 1) : bo > 0 ? 1 : 0, x = xb + i * (bw + g), on = run > i && run <= i + 1 && o.live !== false; if(i && p <= .01) continue; if(!i && bo <= 0){ sp.push(txS(K + "bt0", x + bw / 2, yb + bh / 2 + fs * .34, one, { fs, c:COL.ink, fix:true, own:true, z:3 })); continue; }
      sp.push(rawS(K + "bx" + i, `<rect x="${f1(x)}" y="${f1(yb)}" width="${f1(bw)}" height="${f1(bh)}" rx="${f1(u * .5)}" fill="${on ? "#ede9fe" : "#faf5ff"}" stroke="${COL.times}" stroke-width="${on ? 3.4 : 2.4}"/>`, { z:1, o:p })); sp.push(txS(K + "bt" + i, x + bw / 2, yb + bh / 2 + fs * .34, one, { fs, c:COL.ink, fix:true, own:true, halo:false, z:3, o:p }));
      const d = clamp(run - i, 0, 1); if(Q.b != null && d > .3) sp.push(txS(K + "bn" + i, x + bw / 2, yb + bh + u * 1.25, vs(net), { fs:u * 1.1, c:colS(net), fix:true, own:true, z:3, o:seg(d, .3, .6) }));
    }
    if(bo >= n) capS(sp, K + "bc", xb + (n * (bw + g) - g) / 2, yb - u * .55, `${n} ${o.tms}`, { c:COL.times, fs:u * .92 });
    /* along the line: from the start, one step for each box */
    const at0 = has ? Q.s : 0, off = -u * 1.05; let x = at0; for(let i = 0; i < n; i++){ const d = seg(clamp(run - i, 0, 1), .35, 1); if(d <= .01) break; const e = x + net * d; sp.push(linS(K + "ar" + i, F.P(x, off), F.P(e, off), colS(net), { sw:Math.max(3, u * .22), h0:false, z:3 }), dotS(K + "ao" + i, F.P(x, off), colS(net), u * .17, { z:3 })); x += net; }
  }
  const styQ_ = q => q.f === "onc" ? { s:q.s, a:q.r, b:null, n:q.n } : q.f === "evr" ? { s:null, a:q.a, b:q.b, n:q.n } : { s:q.s, a:q.a, b:q.b, n:q.n }, tmsW = (q, n) => q.c === "temp" && q.f !== "onc" ? "days and nights" : { temp:"hours", bank:q.f === "onc" || q.kind === "fit" ? "days" : "weeks", sea:"minutes", lift:"seconds", game:"rounds" }[q.c];
  function pSty(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r), id = idAt(k), C = R.C; if(q.f === "avg"){ pAvg(sp, k, b, F); return; } const fit = q.kind === "fit";
    let E = R.E, Q, box, once = 1, run = rv(k, "val") * 1, vo = 0, land = [], eo = 1; const y1 = id === "oth" && fit;
    if(fit){ const f = y1 ? q.f === "evr" ? "onc" : "evr" : q.f; Q = f === "evr" ? { s:null, a:q.a, b:q.b, n:q.n } : { s:q.a, a:-q.b, b:null, n:q.n }; box = y1 ? q.n : rv(k, "wch") * q.n; if(y1){ E = q.f === "evr" ? R.Eo : R.Ee; run = 0; eo = S.votes.oth == null && k === S.step ? 0 : 1; } }
    else { Q = styQ_(q); box = rv(k, "evy") * Q.n; eo = rv(k, "sen"); once = rv(k, "evy") > 0 ? 1 : 0; }
    const v = bkV(E), rn = run * Q.n; if(run > .9 && !y1){ vo = seg(run, .9, 1); land.push(Object.assign({ v, h:R.ut ? R.ut(v) : C.ch(v), k:"a", o:vo }, GOOD)); } if(y1 && eo) land.push(Object.assign({ v, h:C.ch(v), k:"o" }, OLD));
    if(Q.s != null && !(run > .9 && Q.s === v)) land.push({ v:Q.s, h:C.ft(Q.s), k:"s", c:COL.line, bg:"#f1f5f9" });
    if(fit && box <= 0){ brkRowTop(sp, b, E); landS(sp, F, []); return; }
    landS(sp, F, land); boxS(sp, b, F, Q, { C, box, once, E:eo > .01 ? E : null, eo, v:vo > 0 || y1 && eo ? v : null, vt:R.ut && !y1 ? R.ut(v) : bkVT(v), vo:y1 ? 1 : vo, vc:y1 ? COL.start : COL.ans, run:rn, tms:tmsW(q) });
  }
  function brkRowTop(sp, b, E){ const u = G.u, fs = Math.min(u * 1.95, b.w * .95 / wideW(E, 1)); bkRowS(sp, "r", bkLay(E, b.x + b.w / 2, b.y + u * 2.1, fs), {}); }
  /* the mean: all of them together, then shared out equally */
  function pAvg(sp, k, b, F){
    const q = S.q, R = S.R, u = G.u, C = R.C, L = q.L, n = L.length, tot = L.reduce((a, c) => a + c, 0), v = R.X, e = rv(k, "evy"), s = rv(k, "sen"), p = rv(k, "val"), sm = seg(p, 0, .4), sh = seg(p, .45, .9), top = b.y + u * .5, oth = isS(k, "oth");
    if(s > .01){ const E = oth ? bkOn(R.E, []) : R.E, vT = p > .85 && !oth ? `= ${C.ft(v)}` : "", wv = vT ? txW(vT, 1) + .45 : 0, fs = Math.min(u * 1.9, b.w * .95 / (wideW(R.E, 1) + (txW(`= ${C.ft(v)}`, 1) + .45))), xL = b.x + b.w / 2 - (txW(`= ${C.ft(v)}`, 1) + .45) * fs / 2, Lo = bkMix(oth && k === S.step ? bkLay(R.E, xL, top + u * 1.6, fs) : null, bkLay(E, xL, top + u * 1.6, fs), gl()); bkRowS(sp, "r", Lo, { o:s }); if(vT) sp.push(txS("rv", Lo.x + Lo.w / 2 + wv * fs / 2 + fs * .1, top + u * 1.6, vT, { fs, c:COL.ans, fix:true, own:true, halo:false, o:seg(p, .85, 1) })); }
    const y0 = top + u * 3.1, y1 = F.Z[1] - u * 3.6, w1 = Math.min(u * 4.4, b.w * .9 / n), yb = y0 + Math.max(u * .8, (y1 - y0 - u * 3) / 2), x0 = b.x + b.w / 2 - n * w1 / 2, bh = u * 2.6;
    if(e > .01) sp.push(rawS("ab", `<rect x="${f1(x0 - u * .4)}" y="${f1(yb)}" width="${f1(n * w1 + u * .8)}" height="${f1(bh)}" rx="${f1(u * .5)}" fill="#faf5ff" stroke="${COL.times}" stroke-width="2.6"/>`, { z:0, o:e })); L.forEach((x, i) => { const h = C.ft(x).replace(/ points?$/, "").replace("\u00a0points", "").replace("\u00a0point", ""), fs = Math.min(u * 1.25, (w1 - u * .5) / txW(h, 1)); sp.push(txS("av" + i, x0 + (i + .5) * w1, yb + bh / 2 + fs * .34, h, { fs, c:colS(x), fix:true, own:true, halo:false, z:3 })); });
    if(sm > .5) capS(sp, "at", b.x + b.w / 2, yb + bh + u * 1.35, `${vs(tot)} altogether`, { c:COL.line, fs:u, o:seg(sm, .5, 1) });
    const off = -u * .95, land = []; if(p > .9) land.push(Object.assign({ v, h:C.ft(v), k:"a", o:seg(p, .9, 1) }, GOOD));
    landS(sp, F, land); if(sm > 0 && sh <= 0) sp.push(linS("tt", F.P(0, off), F.P(tot * sm, off), colS(tot), { sw:Math.max(3.4, u * .26), h0:false, z:3 })); if(sh > 0) for(let i = 0; i < n; i++) sp.push(linS("tp" + i, F.P(i * v, off), F.P((i + 1) * v, off), i ? mixC(colS(tot), "#cbd5e1", sh) : mixC(colS(tot), COL.ans, sh), { sw:Math.max(3.4, u * .26), h0:false, z:3 }), dotS("to" + i, F.P(i * v, off), i ? mixC(colS(tot), "#cbd5e1", sh) : mixC(colS(tot), COL.ans, sh), u * .2, { z:3 }));
  }
  function lSty(sp, k, b, L){
    const Q = L.ev ? { s:null, a:L.a, b:L.b, n:L.n } : { s:L.a, a:-L.b, b:null, n:L.n }, E = lvE(L), v = bkV(E), C = SC[L.c], F = lineB(b, [-62, 58]), run = L.t * L.n, done = L.t >= 1, land = []; if(done) land.push(Object.assign({ v, h:C.ch(v), k:"a" }, GOOD)); if(!L.ev && !(done && L.a === v)) land.push({ v:L.a, h:C.ch(L.a), k:"s", c:COL.line, bg:"#f1f5f9" });
    landS(sp, F, land); boxS(sp, b, F, Q, { C:Object.assign({}, C, { ft:C.ch }), E, v:done ? v : null, vt:C.ch(v), run, tms:{ bank:"days", game:"rounds" }[L.c] });
  }

  /* ---------------- on the calculator: the sum, a rough one, the keys, and where it lands ---------------- */
  function capsS(sp, key, x, y, w, K, o){
    const u = G.u, L = capsOf(K), op = o && o.o != null ? o.o : 1, most = (o && o.n) == null ? L.length : o.n; let fs = u * 1.08; const W = f => L.map(z => Math.max(f * 1.75, z.k === "frac" ? f * 1.9 : txW(z.t, f, "ui") + f * .95)), rowsF = f => { const R1 = [[]]; let at = 0; W(f).forEach((c, i) => { if(at + c > w && R1[R1.length - 1].length){ R1.push([]); at = 0; } R1[R1.length - 1].push([i, c]); at += c + f * .28; }); return R1; }; let R1 = rowsF(fs); for(let i = 0; i < 8 && R1.length > ((o && o.rows) || 2); i++){ fs *= .92; R1 = rowsF(fs); }
    const kh = fs * 1.75; let s = ""; const T = []; R1.forEach((r, j) => { let at = x - (r.reduce((a, z) => a + z[1] + fs * .28, 0) - fs * .28) / 2; r.forEach(([i, c]) => { const z = L[i], cl = kcls(z), on = i < most, yy = y + j * (kh + fs * .32), f = cl === "d" ? "#ffffff" : cl === "e" ? "#2563eb" : cl === "b" ? "#6d28d9" : cl === "g" ? "#c2410c" : "#1e3a5f", tx = cl === "d" ? COL.ink : "#ffffff"; if(on){ s += `<rect x="${f1(at)}" y="${f1(yy)}" width="${f1(c)}" height="${f1(kh)}" rx="${f1(fs * .4)}" fill="${f}" stroke="${cl === "d" ? "#94a3b8" : f}" stroke-width="1.6"/>`; if(z.k === "frac") s += `<path d="M${f1(at + c / 2 - fs * .36)} ${f1(yy + kh / 2)}h${f1(fs * .72)}" stroke="#fff" stroke-width="2"/><rect x="${f1(at + c / 2 - fs * .2)}" y="${f1(yy + kh / 2 - fs * .62)}" width="${f1(fs * .4)}" height="${f1(fs * .42)}" fill="none" stroke="#fff" stroke-width="1.6"/><rect x="${f1(at + c / 2 - fs * .2)}" y="${f1(yy + kh / 2 + fs * .2)}" width="${f1(fs * .4)}" height="${f1(fs * .42)}" fill="none" stroke="#fff" stroke-width="1.6"/>`; else s += `<text class="ui" x="${f1(at + c / 2)}" y="${f1(yy + kh / 2 + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" fill="${tx}">${z.t}</text>`; } at += c + fs * .28; }); });
    sp.push(rawS(key, s, { z:2, o:op })); return R1.length * (kh + fs * .32);
  }
  /* o: K the keys, Kn how many of them, lab, rough (1 when it is there), land */
  function calB(sp, b, F, o){
    const u = G.u, q = S.q, R = S.R, H0 = F.Z[1] - u * 3.4 - b.y, bar = o.T && !o.flat, big = Math.min(u * 1.8, H0 * (bar ? .17 : .16)); let y = b.y;
    const frac = (key, T, D, x, yy, fs, c, op) => { const w = Math.max(bkW(T, fs), bkW(D, fs)) + fs * .8, st = { o:op, col:() => c }; bkRowS(sp, key + "T", bkLay(T, x, yy - fs * .48, fs), st); bkRowS(sp, key + "D", bkLay(D, x, yy + fs * 1.14, fs), st); sp.push(rawS(key + "b", `<path d="M${f1(x - w / 2)} ${f1(yy)}H${f1(x + w / 2)}" stroke="${c}" stroke-width="${f1(Math.max(2.4, fs * .09))}" stroke-linecap="round"/>`, { z:2, o:op })); return w; };
    const cx = b.x + b.w / 2;
    if(bar){
      const fs = Math.min(big, b.w * .43 / Math.max(bkW(o.T, 1), bkW(o.D, 1)), b.w * .4 / (o.RT ? Math.max(bkW(o.RT, 1), bkW(o.RD, 1)) + 2 : 1)), yy = b.y + fs * 1.7, two_ = o.rough != null; frac("e", o.T, o.D, two_ ? b.x + b.w * .25 : cx, yy, fs, COL.ink, 1); if(two_ && o.rough > .01){ const x = b.x + b.w * .7, w = frac("g", o.RT, o.RD, x, yy, fs, COL.tealD, o.rough); sp.push(txS("ap", x - w / 2 - fs * .7, yy + fs * .34, "≈", { fs, c:COL.tealD, fix:true, own:true, o:o.rough })); } y = yy + fs * 1.5;
    } else if(o.E){ const fs = Math.min(big * 1.05, b.w * .92 / Math.max(bkW(o.E, 1), o.RE ? bkW(o.RE, 1) + 1.2 : 0)); y = b.y + fs * 1.3; bkRowS(sp, "e", bkLay(o.E, cx, y, fs), {}); if(o.rough != null){ y += fs * 1.55; if(o.rough > .01){ bkRowS(sp, "g", bkLay(o.RE, cx, y, fs), { o:o.rough, col:() => COL.tealD }); sp.push(txS("ap", cx - bkW(o.RE, fs) / 2 - fs * .7, y, "≈", { fs, c:COL.tealD, fix:true, own:true, o:o.rough })); } } y += fs * .5; }
    const y1 = F.Z[1] - u * 3.3; (o.keys || []).forEach((z, i, A) => { if(!z || z.o <= .01) return; const hh = (y1 - y) / A.length, yy = y + i * hh + Math.max(u * .9, hh * .3); if(z.lab) capS(sp, "kl" + i, cx, yy - u * .25, z.lab, { c:z.c || COL.muted, fs:u * .9, o:z.o == null ? 1 : z.o }); capsS(sp, `k${A.length}_${i}` + z.K.map(x => x[0]).join(""), cx, yy + u * .25, b.w * .96, z.K, { o:z.o == null ? 1 : z.o, n:z.n, rows:A.length > 1 ? 1 : 2 }); });
    landS(sp, F, o.land || []);
  }
  function pCal(sp, k, b){
    const q = S.q, R = S.R, F = lineB(b, R.r1), id = idAt(k), slp = q.kind === "slp", o = { land:[], keys:[] }; if(R.bar) Object.assign(o, { T:q.T, D:q.D }); else o.E = R.E;
    const pr = S.hd && S.hd.key === qKey && S.hd.prs, seen = atS(k, "prs") && (k > IDX.prs || k === S.step && pr && pr.done), KE = keysOf(R.E);
    if(slp){ const bad = slpV(q, q.s), ky = rv(k, "ky"), fx = atS(k, "fix") && (k > IDX.fix || S.votes.fix != null); if(atS(k, "can")) o.land.push(Object.assign({ v:bad, k:"b", h:`it said ${bkVT(bad)}`, ui:1 }, BAD)); if(!fx) o.keys = [{ K:keysOf(slpE(q, q.s)), o:ky, lab:"what they pressed", c:"#be123c" }]; else o.keys = [{ K:KE, o:1, lab:"what to press", c:COL.ans }]; if(seen) o.land.push(Object.assign({ v:R.X, k:"a" }, GOOD)); calB(sp, b, F, o); return; }
    const rg = rv(k, "rg"); o.rough = atS(k, "rg") ? 1 : 0; if(R.bar) Object.assign(o, { RT:partE(R.RE, 0, 1), RD:partE(R.RE, 2, q.N.length - 1) }); else o.RE = R.RE; if(rg > .5) o.land.push({ v:R.r, k:"g", h:`about ${bkVT(R.r)}`, ui:1, c:COL.tealD, bg:"#ccfbf1", dash:true, o:seg(rg, .5, 1) });
    const ky = rv(k, "ky"); if(ky > 0) o.keys = [{ K:KE, o:Math.min(1, ky * 3), n:Math.ceil(ky * capsOf(KE).length) }]; if(id === "frk" && (k < S.step || S.votes.frk != null)) o.keys = [{ K:KE, o:1, lab:"with brackets" }, { K:keysOf(R.E, { frac:1, T:q.T, D:q.D }), o:1, lab:"with the fraction key" }]; if(seen) o.land.push(Object.assign({ v:R.X, k:"a" }, GOOD)); calB(sp, b, F, o);
  }
  function lCal(sp, k, b, L){
    const q = S.q, R = S.R, E = lvK(L), y = bkV(E), x = R.X, F = lineB(b, R.r1), land = [Object.assign({ v:x, k:"a", h:`right: ${bkVT(x)}`, ui:1 }, GOOD)]; if(L.seen && !bkEq(x, y) && y != null) land.push(Object.assign({ v:y, k:"b", h:bkVT(y) }, BAD));
    calB(sp, b, F, Object.assign({ land, keys:[{ K:keysOf(E), o:1 }] }, R.bar ? { T:q.T, D:q.D } : { E:R.E }));
  }

  /* =====================================================================
     HANDS ON: put brackets in, write a row, press the keys, and Explore
     ===================================================================== */
  /* what a step is holding: each step with something to do keeps its own, for as long as the question is there */
  function needLive(id){
    id = id || (curId() === "mk" || curId() === "wr" || curId() === "prs" ? curId() : "live"); if(S.live && S.live.key === qKey && S.live.id === id) return S.live; if(!S.hd || S.hd.key !== qKey) S.hd = { key:qKey };
    if(!S.hd[id]) S.hd[id] = Object.assign({ key:qKey, id }, id === "mk" ? { B:[], sel:null, t:0, found:[S.R.X0], ok:null, msg:"", tr:0, ch:null } : id === "wr" ? { txt:"", ok:null, bad:null, msg:"", t:0, tr:0 } : id === "prs" ? { done:false } : firstLive()); return S.live = S.hd[id];
  }
  function firstLive(){
    const q = S.q, R = S.R, k = kin(), mk = S.hd && S.hd.mk;
    if(k === "row"){ const f = q.kind === "two" ? [R.X0, R.X1] : q.kind === "row" ? [R.X] : (mk ? mk.found : [R.X0]).concat([q.t]).filter((v, i, A) => A.findIndex(x => bkEq(x, v)) === i); return { B:cp(q.kind === "row" ? q.B : q.kind === "two" ? [q.b] : madeE().B), sel:null, t:1, found:f.slice(), msg:"", ch:null }; }
    if(k === "bar"){ let a = -8, b = 2, op = "+", c = -3; if(q.kind === "bar" && q.T.N.length === 2){ [a, b] = q.T.N; op = q.T.O[0]; c = R.d; } else if(q.kind === "rev" && q.f < 2){ [a, b, c] = q.E.N; op = q.E.O[0]; } const ok = isI(c) && absI(a) <= 40 && absI(b) <= 40 && absI(c) <= 12 && c; return ok ? { a, b, op, c, br:1, ch:null } : { a:-8, b:2, op:"+", c:-3, br:1, ch:null }; }
    if(k === "sty"){ const ev = q.kind === "fit" ? q.f === "evr" : q.f !== "onc", c = q.c === "game" ? "game" : "bank"; let a = q.kind === "fit" || q.f === "evr" || q.f === "mix" ? q.a : 8, b = q.kind === "fit" || q.f === "evr" || q.f === "mix" ? q.b : 5, n = q.n || 3; return { c, a:clamp(a, 1, 12), b:clamp(b, 1, 12), n:clamp(n, 1, 5), ev:ev ? 1 : 0, t:1, w:q.w || "Mia", ch:null }; }
    return { br:q.B.map(() => 1), ng:q.N.map(() => 1), seen:0, ch:null };
  }
  /* ---------------- brackets, by hand ---------------- */
  function addPair(L, a, b){
    if(a > b) [a, b] = [b, a]; const n = S.q.N.length, mx = S.R.mx; L.msg = ""; L.sel = null; if(a === b) return;
    const at = L.B.findIndex(p => p[0] === a && p[1] === b); if(at >= 0){ L.B.splice(at, 1); L.t = 0; return; } if(a === 0 && b === n - 1){ L.msg = "Brackets round everything don’t change anything."; return; }
    if(mx === 1) L.B = []; else if(L.B.some(p => bkX(p, [a, b]))){ L.msg = "Two pairs can’t cross. Take one off first."; return; } else if(L.B.length >= mx){ L.msg = "That is enough brackets. Take a pair off first."; return; } L.B.push([a, b]); L.t = 0;
  }
  /* the row on the card, with a button for each number */
  const nbRow = L => { const E = bkOn(S.R.E0, L.B); return `<div class="nbs"><span>${bkTok(E).map(z => z.k === "n" ? `<button type="button" class="nb${L.sel === z.i ? " on" : ""}" data-act="nb" data-v="${z.i}" aria-pressed="${L.sel === z.i}">${z.t}</button>` : z.k === "o" ? `</span><span><i>${z.t}</i>` : `<b class="gb">${z.t}</b>`).join("")}</span></div>`; };
  const offRow = L => L.B.length ? `<div class="ovBtns">${L.B.map((p, i) => chip("rm", i, `✕ ${L.B.length > 1 ? `the pair round ${PH(bkOn(S.R.E0, L.B), p[0], p[1])}` : "take the brackets off"}`)).join("")}</div>` : "";
  const extraP = B => { const E = bkOn(S.R.E0, B); return B.findIndex((p, i) => !bkNeed(E, i)); };
  const placeCard = () => bkTuck(placeCard0()), writeCard = () => bkTuck(writeCard0()), pressCard = () => bkTuck(pressCard0());
  function placeCard0(){
    const L = needLive("mk"), t = S.q.t, E = bkOn(S.R.E0, L.B), v = bkV(E), dn = L.t >= 1, hit = dn && bkEq(v, t), x = hit ? extraP(L.B) : -1;
    return `<div class="taskL">Make ${IN(t)}.</div>${nbRow(L)}${L.msg ? vsay(L.msg, "ask") : hit ? vsay(`It makes ${IN(t)}.${x >= 0 ? ` Is ${pairW(E, x)} needed? Take it off and see.` : ""}`, "good") : dn && S.go == null ? vsay(`That makes ${bkVH(v)}. Try another place.`, "bad") : `<div class="tryL">${L.sel == null ? "Choose the first number in the brackets." : "Now the last number in the brackets."}</div>`}${offRow(L)}<div class="ovBtns">${chip("play", 1, "▶ Work it out", hit ? "" : " go", dn || L.t > 0)}${L.tr > 1 && !L.ok ? chip("show", 1, "Show me one") : ""}</div>`;
  }
  /* ---------------- a row to write ---------------- */
  function writeCard0(){
    const L = needLive("wr"), q = S.q, n = lineOf(q).N, un = L.ok ? L.ok.B.findIndex((p, i) => !bkNeed(L.ok, i)) : -1, key = (v, t, c) => `<button type="button" class="wk${c || ""}" data-act="wk" data-v="${v}">${t}</button>`;
    return `<div class="taskL">Write ${barH(q)} on one line.</div><input id="wrIn" class="wrIn" value="${esc(L.txt)}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="none" aria-label="The same thing on one line"${L.ok ? " readonly" : ""}>${L.ok ? "" : `<div class="wks">${n.map(v => key("n" + v, vs(v), " n")).join("")}${key("(", "(", " p")}${key(")", ")", " p")}${["+", "-", "*", "/"].map(o => key(o, BK[o])).join("")}<button type="button" class="wk" data-act="wk" data-v="del" aria-label="delete">⌫</button></div>`}${L.ok ? vsay(`Yes: the brackets do what the bar did.${un >= 0 ? ` You could take off ${pairW(L.ok, un)}. It is the same without them.` : ""}`, "good") : L.msg ? vsay(L.msg, "bad") : ""}${L.ok ? "" : `<div class="ovBtns">${chip("chk", 1, "Check it", " go")}${L.tr > 1 ? chip("show", 1, "Show me") : ""}</div>`}`;
  }
  function checkW(){
    const L = needLive("wr"), q = S.q, E = S.R.E, i = $("wrIn"); if(i) L.txt = i.value; const F = bkRead(L.txt); L.bad = null; L.msg = ""; if(F.err){ L.msg = F.err; return; } L.tr++;
    if(F.N.length !== E.N.length || F.N.some((v, j) => v !== E.N[j])){ L.msg = `Use the same numbers, in the same order: ${E.N.map(IN).join(", ")}.`; return; } const at = (q.pre ? 1 : 0) + q.T.N.length - 1; if(F.O[at] !== "/"){ L.msg = `The bar says “divide”. Which sign says that?`; return; } if(F.O.join() !== E.O.join()){ L.msg = "Keep the other signs as they are."; return; }
    if(!bkSame(F, E)){ L.bad = F; const w = barWrong(q, S.R).find(z => bkSame(z[0], F)); L.msg = w ? w[1] : `That makes ${bkVH(bkV(F))}. The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top and the bottom" : "top" : "bottom"} together.`; return; }
    L.ok = F; S.votes.wr = "ok"; L.t = 0; goLive({ t:1 }, 2000, () => draw());
  }
  function typeW(v){
    const L = needLive("wr"), i = $("wrIn"); let t = i ? i.value : L.txt, a = i && i.selectionStart != null ? i.selectionStart : t.length, z = i && i.selectionEnd != null ? i.selectionEnd : a; if(document.activeElement !== i && L.pos != null && L.txt === t) a = z = Math.min(L.pos, t.length);
    if(v === "del"){ if(a === z){ const c0 = t.slice(0, a), m = c0.match(/(^|[-+*\/\u2212×÷x(]\s*)-\d+$/), c = m ? c0.slice(0, m.index + m[1].length) : c0.replace(/( [-+\u2212×÷] |\([-\u2212]\d+\)|\u2212?\d+|.)$/, ""); t = c + t.slice(z); a = c.length; } else t = t.slice(0, a) + t.slice(z); }
    else { let h = v[0] === "n" ? vs(+v.slice(1)) : v === "(" || v === ")" ? v : ` ${BK[v]} `; if(v[0] === "n" && +v.slice(1) < 0 && /[-+\u2212×÷]\s*$/.test(t.slice(0, a))) h = `(${h})`; if(h[0] === " " && !t.slice(0, a).trim()) h = h.trimStart(); t = t.slice(0, a) + h + t.slice(z); a += h.length; }
    L.txt = t; L.pos = a; L.msg = ""; L.bad = null;
  }
  /* the caret stays where it was when the keypad on the card is used, and the arrow keys still belong to the box */
  function caretW(){ const i = $("wrIn"), L = S.live; if(!i || i.readOnly || !L || L.id !== "wr") return; const p = Math.min(L.pos == null ? i.value.length : L.pos, i.value.length); i.focus({ preventScroll:true }); i.setSelectionRange(p, p); }
  /* ---------------- the calculator ---------------- */
  function whenCalc(f){ const fr = $("calcFrame"), go = () => { try { const w = fr.contentWindow; if(w && w.MMTCalc){ f(w); return true; } } catch(e){} return false; }; if(go()) return; let n = 0; const t = setInterval(() => { if(go() || ++n > 80) clearInterval(t); }, 100); }
  function playOn(K, then){ const ks = K.map(z => z[0]), key = qKey, end = () => { if(then && key === qKey){ const f = then; then = null; f(); } }; setTimeout(end, dockOk() ? 1800 + 460 * ks.length : 60); if(!dockOk()){ const url = CALC_URL + "?play=" + Date.now() + "#keys=" + ks.join(","); let w = null; try { w = window.open(url, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(url, "_blank"); return; } if(!S.calc) setCalc(true); whenCalc(w => w.MMTCalc.play(ks, { clear:true, deg:false }).then(ok => { if(ok) end(); })); }
  function pressCard0(){
    const L = needLive("prs"), R = S.R, q = S.q, X = R.X, vt = S.votes.sg, sg = SGW[sgK(X)], cal = q.kind === "cal";
    return `<div class="taskL">${cal ? "Now press them on the MMT-100AU." : "Press the right keys on the MMT-100AU."}</div>${kE(R.E)}<div class="ovBtns">${chip("press", 1, L.done ? "▶ Press them again" : L.go ? "Pressing …" : "▶ Press them", L.done ? "" : " go", !!L.go)}</div>${L.done ? vsay(cal ? `It says ${bkVH(X)}. The answer had to be ${sg}, and about ${bkVH(R.r)}, so that makes sense.` : `It says ${bkVH(X)}. That is ${sg}, as it has to be.`, "good") : `<div class="tryL">${cal ? `We are looking for something ${sg}, and about ${bkVH(R.r)}.` : `We are looking for something ${sg}.`}</div>`}`;
  }

  /* ---------------- Explore ---------------- */
  const lvQ = L => ({ T:EX([L.a, L.b], [L.op]), D:EX([L.c], []), pre:null }), lvE = L => EX([L.a, L.b, L.n], ["-", "*"], L.ev ? [[0, 1]] : []), lvK = L => ({ N:S.q.N.map((v, i) => v < 0 && !L.ng[i] ? -v : v), O:S.q.O, B:S.q.B.filter((b, i) => L.br[i]) });
  const segB = (act, L, on) => `<div class="segB">${L.map(([v, t]) => `<button type="button" class="ovChip${v === on ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join("")}</div>`, stN = (v, d) => v + d === 0 ? 2 * d + v : v + d;   // never 0
  const lx = L => { const E = lineOf(lvQ(L)); return [bkV(E), bkV(bkOn(E, []))]; };
  /* everything the calculator can say when brackets or a (−) are left out */
  const outs = () => { const q = S.q, V = [], nb = q.B.length; for(let m = 1; m < 1 << (nb + q.N.length); m++) V.push(bkV(lvK({ br:q.B.map((b, i) => m >> i & 1 ? 0 : 1), ng:q.N.map((v, i) => v < 0 && m >> (nb + i) & 1 ? 0 : 1) }))); return V; }, wrongS = v => v != null && bkNum(v) !== 0 && sgZ(bkNum(v)) !== sgZ(bkNum(S.R.X));
  const CH = {
    row:[L => { const A = S.R.all.filter(v => !L.found.some(x => bkEq(x, v))); if(!A.length) return null; const t = pick(A); return { h:`Make ${bkVH(t)}.`, t, ok:Z => Z.t >= 1 && bkEq(rowV(Z), t) }; }, () => ({ h:"Make the greatest number you can.", ok:L => L.t >= 1 && bkNum(rowV(L)) === Math.max(...S.R.all.map(bkNum)) }), () => ({ h:"Make the least number you can.", ok:L => L.t >= 1 && bkNum(rowV(L)) === Math.min(...S.R.all.map(bkNum)) }), () => S.R.all.length > 2 ? { h:`Find all ${wN(S.R.all.length)} numbers.`, ok:L => L.found.length >= S.R.all.length } : null, () => bkPlaces(S.q.N.length, S.R.mx).some(B => B.length && B.every((b, i) => !bkNeed(bkOn(S.R.E0, B), i))) ? { h:"Put in brackets that aren’t needed.", ok:L => L.t >= 1 && L.B.length > 0 && bkSame(bkOn(S.R.E0, L.B), S.R.E0) } : null],
    bar:[() => { const v = pick([-6, -5, -4, 4, 5, 6]); return { h:`Make the fraction equal to ${IN(v)}.`, ok:L => bkEq(lx(L)[0], v) }; }, () => ({ h:"Make a positive answer with a negative top.", ok:L => bkNum(bkV(lvQ(L).T)) < 0 && bkNum(lx(L)[0]) > 0 }), () => ({ h:"Take the brackets off, and still get the same answer. There is more than one way.", ok:L => !L.br && bkEq(...lx(L)) }), () => ({ h:"Take the brackets off, and make the answer greater.", ok:L => !L.br && bkNum(lx(L)[1]) > bkNum(lx(L)[0]) }), () => ({ h:"Make a negative answer with a negative bottom.", ok:L => L.c < 0 && bkNum(lx(L)[0]) < 0 })],
    sty:[() => ({ h:"End at 0, with no brackets.", ok:L => !L.ev && bkV(lvE(L)) === 0 }), () => ({ h:"Choose numbers so that the brackets make no difference.", ok:L => bkV(EX([L.a, L.b, L.n], ["-", "*"])) === bkV(EX([L.a, L.b, L.n], ["-", "*"], [[0, 1]])) }), () => { const v = -pick([6, 8, 10, 12, 15]); return { h:`Make ${IN(v)}, with brackets.`, ok:L => L.ev && bkV(lvE(L)) === v }; }, () => { const v = -pick([5, 7, 10, 13]); return { h:`Make ${IN(v)}, with no brackets.`, ok:L => !L.ev && bkV(lvE(L)) === v }; }, () => ({ h:"Make a positive answer, with brackets.", ok:L => L.ev && bkV(lvE(L)) > 0 })],
    cal:[() => { const V = outs().filter(v => isI(v) && !bkEq(v, S.R.X)); if(!V.length) return null; const t = pick(V); return { h:`Take something out, so that the calculator says ${IN(t)}.`, ok:Z => bkEq(bkV(lvK(Z)), t) }; }, () => outs().some(wrongS) ? { h:"Take something out, so that the sign is wrong.", ok:Z => wrongS(bkV(lvK(Z))) } : null, () => outs().some(v => v != null && !isI(v)) ? { h:"Take something out, so that the calculator doesn’t give an integer.", ok:Z => { const v = bkV(lvK(Z)); return v != null && !isI(v); } } : null]
  };
  const rowV = L => bkV(bkOn(S.R.E0, L.B)), okCh = (c, L) => !!(c && c.ok(L));
  function newChal(L){ const C = CH[kin()]; for(let i = 0; i < 80; i++){ const c = pick(C)(L); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  const liveCard = () => bkTuck(liveCard0());
  function liveCard0(){
    const L = needLive("live"), k = kin(), c = L.ch, done = okCh(c, L), R = S.R, q = S.q;
    if(k === "row"){ const E = bkOn(R.E0, L.B), dn = L.t >= 1; return `${nbRow(L)}${L.msg ? vsay(L.msg, "ask") : dn ? vsay(`It makes <b>${bkVH(bkV(E))}</b>.`, "good") : `<div class="tryL">${L.sel == null ? "Choose the first number in the brackets." : "Now the last number in the brackets."}</div>`}${offRow(L)}<div class="ovBtns">${chip("play", 1, "▶ Work it out", dn ? "" : " go", dn || L.t > 0)}</div><div class="tryL">${L.found.length} of ${R.all.length} different numbers found.</div>${chalB(L, c && c.h, done)}`; }
    if(k === "bar"){ const Q = lvQ(L), [x, y] = lx(L), w = isI(y) || y == null ? bkVH(y) : bkVH(y); return `${stepr("sa", "First", IN(L.a), L.a <= -40, L.a >= 40)}${segB("op", [["+", "+"], ["-", MINUS], ["*", "×"]], L.op)}${stepr("sb", "Second", IN(L.b), L.b <= -40, L.b >= 40)}${stepr("sc", "Under the bar", IN(L.c), L.c <= -12, L.c >= 12)}<div class="ovBtns">${tog("br", L.br, "Brackets on the one line")}</div>${vsay(L.br ? `The fraction is ${bkVH(x)}, and so is the row.` : bkEq(x, y) ? `They are still the same: ${bkVH(x)}.` : `Now only ${IN(L.b)} is divided. The row is ${w}, and the fraction is ${bkVH(x)}.`, L.br ? "ask" : bkEq(x, y) ? "good" : "bad")}${chalB(L, c && c.h, done)}`; }
    if(k === "sty"){ const F = FIT[L.c]({ w:L.w, a:L.a, b:L.b, n:L.n }), g = L.c === "game"; return `<div class="stm">${L.ev ? F.e : F.o}</div>${segB("ev", [["0", "Once"], ["1", g ? "Every round" : "Every day"]], String(L.ev))}${stepr("sa", g ? "Wins" : L.ev ? "Earns" : "Has", IN(L.a), L.a <= 1, L.a >= 12).replace("Wins", L.ev ? "Wins" : "Has")}${stepr("sb", g ? "Loses" : "Spends", IN(L.b), L.b <= 1, L.b >= 12)}${stepr("sn", g ? "Rounds" : "Days", IN(L.n), L.n <= 1, L.n >= 5)}<div class="ovBtns">${chip("play", 1, "▶ Play it", " go")}</div>${chalB(L, c && c.h, done)}`; }
    const E = lvK(L), y = bkV(E), nm = q.B.length > 1 ? ["Brackets round the top", "Brackets round the bottom"] : R.bar ? ["Brackets round the top"] : [`Brackets round ${PH(R.E0, q.B[0][0], q.B[0][1])}`];
    return `<div class="taskL">What if something is left out?</div>${kE(E)}<div class="ovBtns">${q.B.map((b, i) => tog("tb" + i, L.br[i], nm[i])).join("")}${q.N.map((v, i) => v < 0 ? tog("tn" + i, L.ng[i], `(${MINUS}) in front of ${absI(v)}`) : "").join("")}</div>${L.seen ? vsay(bkEq(y, R.X) ? `It says ${bkVH(y)}. That is right.` : `It says ${bkVH(y)}. The right answer is ${bkVH(R.X)}.`, bkEq(y, R.X) ? "good" : "bad") : ""}<div class="ovBtns">${chip("see", 1, "What will it say?", " go", !!L.seen)}${chip("press", 1, "▶ On the calculator")}</div>${chalB(L, c && c.h, done)}`;
  }

  /* ---------------- hands on the board: from one number to another ---------------- */
  const nearN = (p, all) => { const Y = G.BR; if(!Y) return null; if(!all && (p[1] < Y.y - Y.fs * 1.35 || p[1] > Y.y + Y.fs * .75)) return null; const h = Y.xn.map((x, i) => ({ i, d:absI(x - p[0]) })).sort((a, b) => a.d - b.d)[0]; return all || h.d < Math.max(Y.fs * 1.2, 26) ? h.i : null; };
  const placing = () => curId() === "mk" || curId() === "live" && kin() === "row";
  function handDown(p){ if(!liveOn() || S.go || !placing()) return false; const i = nearN(p); if(i == null) return false; S.drag = { i, j:null, x:p[0] }; return true; }
  function handMove(p){ const D = S.drag; if(!D || !G.BR) return; if(D.j == null && absI(p[0] - D.x) < 9) return; const j = nearN(p, true); D.j = j === D.i ? null : j; if(D.j == null && absI(p[0] - D.x) >= 9) D.mv = 1; }
  function handUp(){ const D = S.drag; if(!D) return; const L = needLive(); if(D.j != null) addPair(L, D.i, D.j); else if(!D.mv) tapN(L, D.i); }
  function tapN(L, i){ L.msg = ""; if(L.sel == null) L.sel = i; else if(L.sel === i) L.sel = null; else addPair(L, L.sel, i); }
  function handOver(p){ return liveOn() && placing() && nearN(p) != null ? "pointer" : ""; }
  function onAct(act, v){
    if(!liveOn() || S.go) return; const id = curId(), L = needLive(), d = +v, k = kin(), n = S.q.N ? S.q.N.length : 0; if(L.id === "wr" && L.keep != null){ L.txt = L.keep; L.keep = null; }
    if(act === "nb") tapN(L, d); else if(act === "rm"){ L.B.splice(d, 1); L.t = 0; L.sel = null; L.msg = ""; }
    else if(act === "show"){ if(id === "mk"){ L.B = cp(S.q.sol); L.t = 0; L.sel = null; L.msg = ""; onAct("play"); return; } L.ok = S.R.E; L.txt = bkT(S.R.E); L.bad = null; L.msg = ""; S.votes.wr = "ok"; L.t = 0; goLive({ t:1 }, 2000, () => draw()); }
    else if(act === "chk") checkW(); else if(act === "wk") typeW(v);
    else if(act === "press"){ if(id === "prs"){ L.done = false; L.go = 1; playOn(keysOf(S.R.E), () => { L.done = true; L.go = 0; S.votes.prs = "ok"; workFit = ""; draw(); }); } else { L.seen = 0; const s = JSON.stringify([L.br, L.ng]); playOn(keysOf(lvK(L)), () => { if(JSON.stringify([L.br, L.ng]) === s) L.seen = 1; draw(); }); } }
    else if(act === "see") L.seen = 1; else if(/^t[bn]\d$/.test(act)){ const A = act[1] === "b" ? L.br : L.ng, i = +act[2]; A[i] = A[i] ? 0 : 1; L.seen = 0; }
    else if(act === "op") L.op = v; else if(act === "br") L.br = L.br ? 0 : 1; else if(act === "ev") L.ev = d;
    else if(act === "sa") L.a = k === "bar" ? clamp(stN(L.a, d), -40, 40) : clamp(L.a + d, 1, 12); else if(act === "sb") L.b = k === "bar" ? clamp(stN(L.b, d), -40, 40) : clamp(L.b + d, 1, 12); else if(act === "sc") L.c = clamp(stN(L.c, d), -12, 12); else if(act === "sn") L.n = clamp(L.n + d, 1, 5);
    else if(act === "play"){
      if(k === "sty"){ L.t = 0; goLive({ t:1 }, 700 + 420 * L.n, () => { L.t = 1; draw(); }); return; }
      L.sel = null; L.msg = ""; L.t = 0; goLive({ t:1 }, 500 + 650 * (n - 1), () => { L.t = 1; const x = rowV(L); if(x != null && !L.found.some(y => bkEq(y, x))) L.found.push(x); if(id === "mk"){ L.tr++; if(bkEq(x, S.q.t)){ L.ok = cp(L.B); S.votes.mk = "ok"; workFit = ""; } } draw(); }); return;
    }
    else if(act === "chal") L.ch = newChal(L);
    workFit = ""; draw(); if(act === "wk" || act === "chk") caretW();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAD(){ return BAD; },
      get BK(){ return BK; },
      get BKP(){ return BKP; },
      get BKR(){ return BKR; },
      get BOX(){ return BOX; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get E2k(){ return E2k; },
      get EQ(){ return EQ; },
      get EVR(){ return EVR; },
      get EX(){ return EX; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FIT(){ return FIT; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FORMS(){ return FORMS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GOOD(){ return GOOD; },
      get GR(){ return GR; },
      get H(){ return H; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get IN(){ return IN; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LTGT(){ return LTGT; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NAMES(){ return NAMES; },
      get NB(){ return NB; },
      get NN(){ return NN; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OLD(){ return OLD; },
      get ONC(){ return ONC; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PH(){ return PH; },
      get PLM(){ return PLM; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGW(){ return SGW; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STEPS_I(){ return STEPS_I; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARG(){ return TARG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get about(){ return about; },
      get absI(){ return absI; },
      get absR(){ return absR; },
      get addPair(){ return addPair; },
      get an(){ return an; },
      get apartI(){ return apartI; },
      get archI(){ return archI; },
      get archP(){ return archP; },
      get archRoom(){ return archRoom; },
      get armI(){ return armI; },
      get arrZ(){ return arrZ; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barH(){ return barH; },
      get barP(){ return barP; },
      get barQ(){ return barQ; },
      get barS(){ return barS; },
      get barWrong(){ return barWrong; },
      get bkDo(){ return bkDo; },
      get bkEq(){ return bkEq; },
      get bkF(){ return bkF; },
      get bkFold(){ return bkFold; },
      get bkGap(){ return bkGap; },
      get bkH(){ return bkH; },
      get bkId(){ return bkId; },
      get bkInv(){ return bkInv; },
      get bkJoins(){ return bkJoins; },
      get bkLay(){ return bkLay; },
      get bkMix(){ return bkMix; },
      get bkMod(){ return bkMod; },
      get bkMul(){ return bkMul; },
      get bkN(){ return bkN; },
      get bkNeed(){ return bkNeed; },
      get bkNum(){ return bkNum; },
      get bkOff(){ return bkOff; },
      get bkOn(){ return bkOn; },
      get bkPlaces(){ return bkPlaces; },
      get bkQ(){ return bkQ; },
      get bkRead(){ return bkRead; },
      get bkRowS(){ return bkRowS; },
      get bkRows(){ return bkRows; },
      get bkSame(){ return bkSame; },
      get bkT(){ return bkT; },
      get bkTidy(){ return bkTidy; },
      get bkTok(){ return bkTok; },
      get bkTree(){ return bkTree; },
      get bkTuck(){ return bkTuck; },
      get bkV(){ return bkV; },
      get bkVH(){ return bkVH; },
      get bkVT(){ return bkVT; },
      get bkW(){ return bkW; },
      get bkX(){ return bkX; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxS(){ return boxS; },
      get brkRowTop(){ return brkRowTop; },
      get brkS(){ return brkS; },
      get buildSteps(){ return buildSteps; },
      get calB(){ return calB; },
      get calQ(){ return calQ; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get capsOf(){ return capsOf; },
      get capsS(){ return capsS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get caretW(){ return caretW; },
      get chainH(){ return chainH; },
      get chalB(){ return chalB; },
      get checkW(){ return checkW; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colS(){ return colS; },
      get cp(){ return cp; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get deg(){ return deg; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dol(){ return dol; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get duoS(){ return duoS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get esc(){ return esc; },
      get evalW(){ return evalW; },
      get exact(){ return exact; },
      get extraP(){ return extraP; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farZ(){ return farZ; },
      get filS(){ return filS; },
      get firstLive(){ return firstLive; },
      get firstW(){ return firstW; },
      get fitQ(){ return fitQ; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gl(){ return gl; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handS(){ return handS; },
      get handUp(){ return handUp; },
      get haveZ(){ return haveZ; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopsI(){ return hopsI; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isI(){ return isI; },
      get isInt(){ return isInt; },
      get isMD(){ return isMD; },
      get isS(){ return isS; },
      get joinS(){ return joinS; },
      get kE(){ return kE; },
      get kcls(){ return kcls; },
      get keyWrong(){ return keyWrong; },
      get keysH(){ return keysH; },
      get keysOf(){ return keysOf; },
      get kin(){ return kin; },
      get kindOf(){ return kindOf; },
      get lBar(){ return lBar; },
      get lCal(){ return lCal; },
      get lPlace(){ return lPlace; },
      get lRow(){ return lRow; },
      get lSty(){ return lSty; },
      get landS(){ return landS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastN(){ return lastN; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineB(){ return lineB; },
      get lineI(){ return lineI; },
      get lineOf(){ return lineOf; },
      get listAnd(){ return listAnd; },
      get listO(){ return listO; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveCard0(){ return liveCard0; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get lnS(){ return lnS; },
      get ltgt(){ return ltgt; },
      get lvE(){ return lvE; },
      get lvK(){ return lvK; },
      get lvQ(){ return lvQ; },
      get lvlE(){ return lvlE; },
      get lw(){ return lw; },
      get lx(){ return lx; },
      get madeE(){ return madeE; },
      get makeQ(){ return makeQ; },
      get markI(){ return markI; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkS(){ return mkS; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nbRow(){ return nbRow; },
      get near(){ return near; },
      get nearN(){ return nearN; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negs(){ return negs; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlI(){ return nlI; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get notW(){ return notW; },
      get numB(){ return numB; },
      get numV(){ return numV; },
      get nz(){ return nz; },
      get offRow(){ return offRow; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opZ(){ return opZ; },
      get oppV(){ return oppV; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get outs(){ return outs; },
      get ovFor(){ return ovFor; },
      get pAvg(){ return pAvg; },
      get pBar(){ return pBar; },
      get pCal(){ return pCal; },
      get pN(){ return pN; },
      get pRow(){ return pRow; },
      get pSty(){ return pSty; },
      get pairW(){ return pairW; },
      get partE(){ return partE; },
      get partN(){ return partN; },
      get partT(){ return partT; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pinAt(){ return pinAt; },
      get pinF(){ return pinF; },
      get pinI(){ return pinI; },
      get pinW(){ return pinW; },
      get plS(){ return plS; },
      get plU(){ return plU; },
      get placeCard(){ return placeCard; },
      get placeCard0(){ return placeCard0; },
      get placing(){ return placing; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get pm(){ return pm; },
      get pressCard(){ return pressCard; },
      get pressCard0(){ return pressCard0; },
      get prevE(){ return prevE; },
      get ptsW(){ return ptsW; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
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
      get revQ(){ return revQ; },
      get rightA(){ return rightA; },
      get ringsI(){ return ringsI; },
      get rnd(){ return rnd; },
      get rngB(){ return rngB; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roomZ(){ return roomZ; },
      get rowAt(){ return rowAt; },
      get rowT(){ return rowT; },
      get rowV(){ return rowV; },
      get rowsW(){ return rowsW; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get same2(){ return same2; },
      get save(){ return save; },
      get sayBar(){ return sayBar; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgK(){ return sgK; },
      get sgZ(){ return sgZ; },
      get shortZ(){ return shortZ; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideI(){ return sideI; },
      get signed(){ return signed; },
      get slipsV(){ return slipsV; },
      get slpE(){ return slpE; },
      get slpN(){ return slpN; },
      get slpQ(){ return slpQ; },
      get slpV(){ return slpV; },
      get spanI(){ return spanI; },
      get spanZ(){ return spanZ; },
      get splitT(){ return splitT; },
      get stN(){ return stN; },
      get stepI(){ return stepI; },
      get stepr(){ return stepr; },
      get stepsBar(){ return stepsBar; },
      get stepsCal(){ return stepsCal; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsRev(){ return stepsRev; },
      get stepsRow(){ return stepsRow; },
      get stepsSlp(){ return stepsSlp; },
      get stepsSty(){ return stepsSty; },
      get stepsTar(){ return stepsTar; },
      get stepsTwo(){ return stepsTwo; },
      get stopLive(){ return stopLive; },
      get styAlts(){ return styAlts; },
      get styE(){ return styE; },
      get styQ(){ return styQ; },
      get styQ_(){ return styQ_; },
      get sumS(){ return sumS; },
      get symR(){ return symR; },
      get tabX(){ return tabX; },
      get tapN(){ return tapN; },
      get tarQ(){ return tarQ; },
      get tickI(){ return tickI; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesI(){ return tilesI; },
      get tipOf(){ return tipOf; },
      get tmsW(){ return tmsW; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get turnZ(){ return turnZ; },
      get two(){ return two; },
      get twoQ(){ return twoQ; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get typeW(){ return typeW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get valQ(){ return valQ; },
      get vals(){ return vals; },
      get verdict(){ return verdict; },
      get voteQ(){ return voteQ; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayW(){ return wayW; },
      get whenCalc(){ return whenCalc; },
      get wholeS(){ return wholeS; },
      get wideW(){ return wideW; },
      get winZ(){ return winZ; },
      get wrS(){ return wrS; },
      get writeCard(){ return writeCard; },
      get writeCard0(){ return writeCard0; },
      get wrongS(){ return wrongS; },
      get wroteE(){ return wroteE; },
      get zoomR(){ return zoomR; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const HF = ENG.hf, WM = ENG.wm, WP = ENG.wp, WD = ENG.wd;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => bkTuck(NB0(String(t))).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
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
  } catch(e){ if(window.__ITQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|floors?|points?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^\(\s*([^()]*?)\s*\)$/, "$1").replace(/^floor\s+/i, "").replace(/^(?:≈|=|about|[a-z]\s*=)\s*/i, "").replace(/^(-?)\s*\$\s*/, "$1");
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or −3.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation." };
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
   WHAT THE FIVE PAPERS SHARE: rows of integers worked out exactly
   (ENG.bk: tools/relate/brk.js), the pictures on a card (a number line,
   an upright line, tiles, tables), and the words.
   ===================================================================== */
const { BK, bkDo, bkNum, bkEq, bkTree, bkJoins, bkV, bkRows, bkSame, bkNeed, bkOn, bkX, bkPlaces, bkVT, bkVH, bkTok, bkT, bkH, bkTuck, bkRead } = ENG.bk;
const FX = HF || WM || WP || WD;
const COLI = { pos:"#1d4ed8", posF:"#dbeafe", neg:"#c2410c", negF:"#ffedd5", t:"#0f766e", tF:"#ccfbf1", p:"#6d28d9", pF:"#ede9fe", ok:"#15803d", okF:"#dcfce7", bad:"#dc2626", badF:"#fee2e2", q:"#db2777", qF:"#fdf2f8", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569" };
const upX = c => c.toUpperCase();
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = p => Math.random() < (p == null ? .5 : p);
const absI = Math.abs, sgI = v => v < 0 ? -1 : v > 0 ? 1 : 0, opI = v => v ? -v : 0, sgW = v => v < 0 ? "negative" : v > 0 ? "positive" : "zero", nz = (a, b) => { let v; do v = rnd(a, b); while(!v); return v; };
/* keep trying until it fits; null when nothing does */
const until = (f, ok, n) => { for(let i = 0; i < (n || 3000); i++){ const z = f(); if(z && (!ok || ok(z))) return z; } return null; };
/* n different whole numbers from a to b, by size when sz */
const some = (n, a, b, ok) => until(() => { const L = []; for(let i = 0; i < 90 && L.length < n; i++){ const v = rnd(a, b); if(!L.includes(v)) L.push(v); } return L.length === n ? L : null; }, ok);

/* ---------- writing it ---------- */
const IN = v => `<span class="nw">${vs(v)}</span>`, nB = v => v < 0 ? `(${vs(v)})` : vs(v), sayN = v => v < 0 ? `negative ${vs(-v)}` : vs(v);
const EX = (N, O, B) => ({ N, O:Array.isArray(O) ? O : [O], B:B || [] }), RH = (E, r) => bkH(E, r), sH = (a, op, b, r) => `<span class="nw">${bkH(EX([a, b], op), r)}</span>`;
/* the whole working on one line: = 5 × (−3) = −15 */
const workH = (E, z) => { const L = bkRows(E); return (z === 0 ? L : L.slice(1)).map((x, i) => i || z !== 0 ? bkH(x, undefined, { eq:true }) : bkH(x)).join(" "); };
const plainM = h => plainT(String(h).replace(/<span class="fd">/g, "/").replace(/<!--e-->/g, "")).replace(/\u2063/g, "").replace(/\s/g, "");
/* a fraction with a row on the top and a row on the bottom; pre = [c, op] in front of it */
const frcH = (T, D, pre) => { const f = `<span class="fr"><span class="fn">\u2063${bkH(T)}</span><span class="fd">${bkH(D)}\u2063</span></span>`; return `<span class="nw eqn">${pre ? `${vs(pre[0])} ${BK[pre[1]]} ` : ""}${f}</span>`; };
/* the same fraction on one line, with the brackets that the bar stands for */
const lineE = (T, D, pre) => { const p = pre ? 1 : 0, t = T.N.length, d = D.N.length, B = []; if(t > 1) B.push([p, p + t - 1]); if(d > 1) B.push([p + t, p + t + d - 1]); return EX([...(p ? [pre[0]] : []), ...T.N, ...D.N], [...(p ? [pre[1]] : []), ...T.O, "/", ...D.O], B); };
const BOXI = `<span class="bxI">?</span>`;
const listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], isA = n => n === 1 ? "is" : "are", pl_ = (n, a, b) => `<span class="nb">${vs(n)} ${n === 1 || n === -1 ? a : b || a + "s"}</span>`;
const degI = n => pl_(n, "degree"), tmpI = v => `<span class="nb">${vs(v)}°C</span>`, dolI = n => `<span class="nb">$${vs(n)}</span>`, balI = v => `<span class="nb">${v < 0 ? MINUS : ""}$${vs(absI(v))}</span>`, mI = n => `<span class="nb">${vs(n)}\u00a0m</span>`, flI = v => `<span class="nb">floor ${vs(v)}</span>`;
const LT_ = (a, b) => a < b ? "&lt;" : a > b ? "&gt;" : "=";
/* a minus sign stays with its number */
const nbI = t => String(t).replace(/−\$?\d+(?:°C)?(?![^<]*<\/span>)/g, m => `<span class="nb">${m}</span>`);

/* ---------- fields and choices ---------- */
/* an integer; slips as [[value, message], …]. The keyboard with letters is asked for every time, so it never says that the answer is negative */
const Fi = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", neg:true, slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* choices that keep their order: L = [[words, why not]…], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const rowSg = (lab, v, why) => rowOrd(lab, [["positive", why], ["negative", why]], v < 0 ? 1 : 0);
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* a choice: L = [[the right one], [wrong, why]…], n of them */
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
/* somebody says something that isn’t right. M[k](level) = { q, L:[[right reason], [wrong, why]…], w, pic, o } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(pick(PEOPLE), z.q)}That isn’t right. What went wrong?`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* is it always true, sometimes true or never true? B = [[words, "a" | "s" | "n", why]…] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, sig:L.map(z => z[0]).join(), why:() => L.map((z, i) => `<b>${i + 1}.</b> ${z[2]}`).join(" "), nudge:"Try some numbers of your own." }, o), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), AS_N); };
/* numbers that a student finds: they are tested together. chk([{ x, … }]) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk, sol) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.steps[0].solV = sol || null; it.calc = false; return it; };
function markMake(it, s){
  const one = s.vals.map(raw => { if(empty(raw)) return { invalid:PARSE_MSG.vals }; const r = readNum(raw); if(r.err) return { invalid:"Type a number in every box." }; return Object.assign({ raw }, r); }), bad = one.find(r => r.invalid); if(bad) return bad;
  if(one.some(r => !isInt(r.x))) return { nudge:"Use integers: whole numbers, positive, negative or 0." };
  const c = s.chk(one.map(r => r.x)); return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* ---------- the model: one of the four tools’ own questions ---------- */
const TABI = { hf:{ read:1, word:1, zero:1, scale:1, six:1, apart:1, gap:1, half:1, cmp:2, owe:2, chain:2, pq:2, ord:3, fix:3, clue:4, asn:4 }, wm:{ sgn:1, hear:1, opp:1, both:1, cnt:1, lett:1, add:2, addm:2, sub:3, patt:3, subm:3, sto:4, wri:4, pair:5 }, wp:{ grp:1, arr:1, neg:2, pat:2, zer:2, div:3, dvm:3, chn:4, srt:4, asn:4 }, wd:{ two:1, tar:1, row:1, bar:2, rev:2, sty:3, fit:3, cal:4, slp:4 } };
const VIEW = { hf:"How Far, Which Way?", wm:"What Is the Minus Doing?", wp:"Why Is It Positive?", wd:"Where Do the Brackets Go?" };
const mqI = (eng, q, o) => Object.assign({ eng, view:VIEW[eng], mq:Object.assign({ l:"sweet", tab:q.kind === "rat" ? q.t < 0 ? 2 : 1 : q.kind === "mis" ? q.m < 0 ? 2 : 1 : TABI[eng][q.kind] }, q) }, o || {});
const hfQ = (q, o) => mqI("hf", q, o), wmQ = (q, o) => mqI("wm", q, o), wpQ = (q, o) => mqI("wp", q, o), wdQ = (q, o) => mqI("wd", q, o);
/* one of the tool’s own questions at this level that suits this question */
const levI = (E0, tab, level, ok) => tryQ(() => { const q = E0.atLev(tab, LVE[level] || level, 1); return q; }, q => { if(!ok) return true; return ok(q, E0.derive(q)); }, 900);
/* what isn’t right about a sum: the usual slips, each with its reason */
const slipAS = (a, op, b) => { const v = op === "+" ? a + b : a - b; return [[-v, "The size is right. Check which side of zero it is."], [op === "+" ? a - b : a + b, op === "+" ? `That takes ${IN(b)} out. The sign in the middle says put it in.` : `That puts ${IN(b)} in. The sign in the middle says take it out.`], [absI(a) + absI(b), "That adds the two sizes. Look at the signs again."], [-(absI(a) + absI(b)), "That adds the two sizes. Look at the signs again."]]; };
const slipMD = (a, op, b) => { const v = op === "*" ? a * b : a / b; return [[-v, "The size is right. Check the sign."], [a + b, op === "*" ? "That adds them." : "That adds them. The sign says divide."], [op === "*" ? null : a * b, "That multiplies them. The sign says divide."]]; };

/* ---------- pictures ---------- */
const chW = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " || c === "\u202f" || c === "\u00a0" ? .28 : /[−+=<>×÷?$]/.test(c) ? .6 : /[ilj()]/.test(c) ? .34 : /[mwMW°]/.test(c) ? .84 : .56), 0) * fs;
const txG = (x, y, t, fs, c, a, cls) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${f1n(fs)}" text-anchor="${a || "middle"}" fill="${c || COLI.ink}"${cls ? ` class="${cls}"` : ""}>${t}</text>`;
const lnG = (x1, y1, x2, y2, c, w, d) => `<line x1="${f1n(x1)}" y1="${f1n(y1)}" x2="${f1n(x2)}" y2="${f1n(y2)}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ""} stroke-linecap="round"/>`;
const svgQ = (W, H, h, cls, aria, a) => `<svg class="pcPic fqP ${cls || ""}" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${esc(plainT(aria || "A picture for this question"))}"${a || ""}>${h}</svg>`;
/* a label in a pill, its middle at (x, y) */
const pillI = (x, y, t, c, fs, f) => { const z = fs || 18, w = chW(t, z) + z * .9; return `<rect x="${f1n(x - w / 2)}" y="${f1n(y - z * .82)}" width="${f1n(w)}" height="${f1n(z * 1.64)}" rx="${f1n(z * .46)}" fill="${f || "#fff"}" stroke="${c}" stroke-width="2"/>` + txG(x, y + z * .35, t, z, c); };
/* a number line. o: { a, b, st a mark every so often, nb a number every so often (or lab: [the numbers written]), at:[[value, words, colour, colour inside]], pin:[value] arrows that point at the line, hops:[[from, to, words, colour, row]] } */
function lineGI(o, W, y){
  const x0 = 28, x1 = W - 28, X = v => x0 + (v - o.a) / (o.b - o.a) * (x1 - x0), V = x => o.a + (x - x0) / (x1 - x0) * (o.b - o.a), st = o.st || 1, nb = o.nb || 1; let s = lnG(x0 - 18, y, x1 + 18, y, COLI.line, 2.8) + `<path d="M${x0 - 24} ${y}l9 -5.500v11zM${x1 + 24} ${y}l-9 -5.500v11z" fill="${COLI.line}"/>`;
  for(let i = Math.ceil(o.a / st - 1e-6); i * st <= o.b + 1e-6; i++){ const v = i * st, big = o.lab ? o.lab.includes(v) : v % nb === 0; s += lnG(X(v), y - (v === 0 ? 14 : big ? 9 : 6), X(v), y + (v === 0 ? 14 : big ? 9 : 6), v === 0 ? COLI.ink : COLI.line, v === 0 ? 3.6 : big ? 2.4 : 1.5); if(big) s += txG(X(v), y + 34, vs(v), 17, v === 0 ? COLI.ink : COLI.mut); }
  return { X, V, s };
}
function lineI_(o){
  const W = o.W || 480, hp = o.hops || [], rows = hp.length ? 1 + Math.max(...hp.map(h => h[4] || 0)) : 0, up = Math.max(rows ? 24 + rows * 30 : 0, (o.at || []).length ? 60 : 0, o.pin ? 50 : 0, 20), y = up, g = lineGI(o, W, y); let s = g.s;
  s += '<g class="hopG">'; hp.forEach(([a, b, t, c, r]) => { const Y = y - 22 - (r || 0) * 30, x1 = g.X(a), x2 = g.X(b), d = x2 > x1 ? 1 : -1; s += lnG(x1, Y, x2 - d * 7, Y, c, 4.4) + `<path d="M${f1n(x2)} ${f1n(Y)}l${-d * 11} -6.500v13z" fill="${c}"/><circle cx="${f1n(x1)}" cy="${f1n(Y)}" r="3.6" fill="${c}"/>`; if(t) s += txG((x1 + x2) / 2, Y - 8, t, 15, c, "middle", "halo"); }); s += "</g>";
  (o.pin || []).forEach((v, i) => { const x = g.X(v), c = i ? COLI.neg : COLI.p; s += `<path d="M${f1n(x)} ${y - 12}l-8 -13h5v-17h6v17h5z" fill="${c}"/>`; });
  (o.at || []).forEach(([v, t, c, f]) => { const x = g.X(v); s += lnG(x, y, x, y - 24, c || COLI.pos, 2.2) + `<circle cx="${f1n(x)}" cy="${y}" r="5.6" fill="${c || COLI.pos}" stroke="#fff" stroke-width="1.6"/>` + pillI(clamp(x, chW(t, 18) / 2 + 12, W - chW(t, 18) / 2 - 12), y - 40, t, c || COLI.pos, 18, f); });
  return svgQ(W, y + 46, s, "lineP" + (o.cls ? " " + o.cls : ""), o.aria || "A number line");
}
/* an upright line, with where it is. o: { c "temp" | "sea" | "lift" | "bank", a, b, st, nb, at:[[value, words, colour, colour inside]] } */
function upQ(o){
  const W = 330, H = o.H || 290, y0 = 16, y1 = H - 16, xL = 150, Y = v => y1 - (v - o.a) / (o.b - o.a) * (y1 - y0), st = o.st || 1, nb = o.nb || 1; let s = "";
  if(o.c === "sea"){ const z = Y(0); s += `<rect x="6" y="6" width="${W - 12}" height="${f1n(z - 6)}" rx="10" fill="#f0f9ff"/><rect x="6" y="${f1n(z)}" width="${W - 12}" height="${f1n(H - 6 - z)}" rx="10" fill="#bfe3f7"/>`; let d = `M6 ${f1n(z)}`; for(let i = 0; i < 10; i++) d += `q${f1n((W - 12) / 40)} -4 ${f1n((W - 12) / 20)} 0t${f1n((W - 12) / 20)} 0`; s += `<path d="${d}" fill="none" stroke="#0284c7" stroke-width="2.4"/>` + txG(20, z - 9, "sea level", 14, "#0369a1", "start", "ui"); }
  if(o.c === "temp"){ const m = o.at && o.at[0] ? Y(o.at[0][0]) : Y(0), cold = o.at && o.at[0] && o.at[0][0] < 0; s += `<rect x="${xL - 38}" y="6" width="20" height="${H - 12}" rx="10" fill="#fff" stroke="${COLI.soft}" stroke-width="2"/><rect x="${xL - 33}" y="${f1n(m)}" width="10" height="${f1n(H - 12 - m)}" rx="5" fill="${cold ? "#2563eb" : "#dc2626"}"/>`; }
  if(o.c === "lift"){ for(let v = o.a; v < o.b; v++){ const a = Y(v + .5), z = Y(v - .5); s += `<rect x="12" y="${f1n(Math.max(a, 4))}" width="${xL - 46}" height="${f1n(Math.min(z, H - 4) - Math.max(a, 4))}" fill="${v < 0 ? "#e7d9c9" : v ? "#eef2ff" : "#fef9c3"}" stroke="#cbd5e1" stroke-width="1.2"/>`; } s += lnG(4, Y(-.5), xL - 26, Y(-.5), "#92400e", 3); }
  s += lnG(xL, y0 - 8, xL, y1 + 8, COLI.line, 2.8); for(let i = Math.ceil(o.a / st); i * st <= o.b; i++){ const v = i * st, big = v % nb === 0; s += lnG(xL - (v ? 6 : 12), Y(v), xL + (v ? 6 : 12), Y(v), v ? COLI.line : COLI.ink, v ? big ? 2.4 : 1.5 : 3.6); if(big && !(o.at || []).some(z => absI(Y(z[0]) - Y(v)) < 15)) s += txG(xL + 18, Y(v) + 5.5, vs(v), 16.5, v ? COLI.mut : COLI.ink, "start"); }
  (o.at || []).forEach(([v, t, c, f], i) => { const w = chW(t, 19) + 18, nr = i && o.at.some((z, j) => j < i && absI(Y(z[0]) - Y(v)) < 34) ? 62 : 0; s += `<circle cx="${xL}" cy="${f1n(Y(v))}" r="6.500" fill="${c || COLI.p}" stroke="#fff" stroke-width="1.8"/>` + lnG(xL + 8, Y(v), xL + 34 + nr, Y(v), c || COLI.p, 2.2) + pillI(xL + 36 + nr + w / 2, Y(v), t, c || COLI.p, 19, f); });
  return svgQ(W, H, s, "upP", o.aria || "An upright number line");
}
/* tiles: p ones and n negative ones, in pairs as far as they go. o.per how many in a row; o.x how many of the negative ones (or ones, when o.xp) have a line through them */
function tilesQ(p, n, o){
  o = o || {}; const u = 38, per = o.per || 10, R = [], put = (k, sg) => { for(let i = 0; i < k; i += per) R.push([sg, Math.min(per, k - i), i]); }; put(p, 1); put(n, -1); let s = ""; const W = Math.max(...R.map(r => r[1]), 4) * u + 10;
  R.forEach(([sg, k, i0], j) => { for(let i = 0; i < k; i++){ const x = 5 + i * u, y = 5 + j * u, c = sg < 0 ? COLI.neg : COLI.pos, cut = (o.xp ? sg > 0 : sg < 0) && i0 + i < (o.x || 0); s += `<rect x="${x + 2}" y="${y + 2}" width="${u - 4}" height="${u - 4}" rx="6" fill="${sg < 0 ? COLI.negF : COLI.posF}" stroke="${c}" stroke-width="2"/>` + txG(x + u / 2, y + u / 2 + 6, sg < 0 ? MINUS + "1" : "1", 17, c) + (cut ? lnG(x + 5, y + u - 5, x + u - 5, y + 5, COLI.bad, 3) : ""); } });
  return svgQ(W, R.length * u + 10, s, "tileP", o.aria || `${pl_(p, "tile")} worth 1 and ${pl_(n, "tile")} worth ${vs(-1)}`);
}
/* m rows of n tiles worth −1 (or 1) */
const arrayQ = (m, n, o) => { const u = 36, sg = o && o.pos ? 1 : -1, c = sg < 0 ? COLI.neg : COLI.pos; let s = ""; upTo(m).forEach(i => upTo(n).forEach(j => { const x = 5 + j * u, y = 5 + i * u; s += `<rect x="${x + 2}" y="${y + 2}" width="${u - 4}" height="${u - 4}" rx="6" fill="${sg < 0 ? COLI.negF : COLI.posF}" stroke="${c}" stroke-width="2"/>` + txG(x + u / 2, y + u / 2 + 6, sg < 0 ? MINUS + "1" : "1", 16, c); })); return svgQ(n * u + 10, m * u + 10, s, "tileP", `${m} rows of ${n} tiles, each worth ${vs(sg)}`); };
/* bricks: each one is made from the two under it. rows from the top; null an empty brick, "?" or a letter the ones to find */
function pyrQ(R, op){ const bw = 88, bh = 46, W = R.length * (bw + 6) + 10; let s = ""; R.forEach((r, i) => { const x0 = (W - r.length * (bw + 6) + 6) / 2, y = 6 + i * (bh + 6); r.forEach((z, j) => { const x = x0 + j * (bw + 6), qm = typeof z === "string"; s += `<rect x="${f1n(x)}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${qm ? COLI.qF : z != null ? "#eff6ff" : "#fff"}" stroke="${qm ? COLI.q : COLI.soft}" stroke-width="${qm ? 2.6 : 1.8}"${z != null ? "" : ' stroke-dasharray="6 4"'}/>` + (qm ? txG(x + bw / 2, y + bh / 2 + 8, z, 24, COLI.q) : z != null ? txG(x + bw / 2, y + bh / 2 + 7.5, vs(z), 22, COLI.ink) : ""); }); }); return svgQ(W, 6 + R.length * (bh + 6) + 2, s, "pyrP", `Bricks. Each one is the ${op === "*" ? "product" : "sum"} of the two bricks under it`); }
/* a table. A cell "?" is the one to find */
const tabH = (heads, rows, cls) => `<table class="itT${cls ? " " + cls : ""}">${heads ? `<tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>` : ""}${rows.map(r => `<tr>${r.map((c, i) => i || cls === "plain" ? `<td${c === "?" ? ' class="qm"' : ""}>${typeof c === "number" ? vs(c) : c}</td>` : `<th>${typeof c === "number" ? vs(c) : c}</th>`).join("")}</tr>`).join("")}</table>`;
/* the keys that say a row, as the MMT-100AU has them · the same as a string for the calculator: ~ is the (−) key */
const keyL = E => { const L = []; bkTok(E).forEach(z => { if(z.k === "(" || z.k === ")") L.push([z.k, "b"]); else if(z.k === "o") L.push([BK[E.O[z.i]], "o"]); else { if(E.N[z.i] < 0) L.push([`(${MINUS})`, "g"]); L.push([String(absI(E.N[z.i])), "d"]); } }); L.push(["=", "e"]); return L; };
const keysH_ = E => `<span class="kyR">${keyL(E).map(([t, c]) => `<kbd class="${c}">${t}</kbd>`).join("")}</span>`, keysS = E => bkTok(E).map(z => z.k === "n" ? (E.N[z.i] < 0 ? "~" : "") + absI(E.N[z.i]) : z.k === "o" ? E.O[z.i] : z.k).join("") + "=";
/* =====================================================================
   AN ANSWER THAT IS MADE
     bd line   put integers on a number line
     bd pick   choose every integer that fits, from a row of them
     bd ord    click cards in order, the least first
     row       write a number sentence or a row: typed, or with the keys
     brk       put brackets in, from one number to another
   What is made is tested (chk), never compared with ours. sol is one that
   works, shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"", W:520 }, z))), s = it.steps[0]; if(s.mode === "line") s.at = s.X.map(() => null); if(s.mode === "ord") s.seq = []; if(s.mode === "pick") s.on = []; s.sel1 = null; it.calc = false; it.sig = o.sig || (s.X ? s.X.map(x => x.v).join() : s.L ? s.L.map(x => x.v + plainM(x.h)).join() : [s.a, s.b].join()); return it; };
const lineB = s => { const y = 148, H = 192, x0 = 30, x1 = s.W - 30, X = v => x0 + (v - s.a) / (s.b - s.a) * (x1 - x0), V = x => s.a + (x - x0) / (x1 - x0) * (s.b - s.a); return { y, H, x0, x1, X, V, tray:i => [s.W * (i + 1) / (s.X.length + 1), 28] }; };
/* where the labels stand: on the line above their numbers, and higher when they would cover each other */
function lineSpots(s, at){ const g = lineB(s), P = s.X.map((z, i) => ({ i, on:at[i] != null, x:at[i] == null ? g.tray(i)[0] : g.X(at[i]), y:28, w:chW(z.t || vs(z.v), 21) + 22 })), L = P.filter(p => p.on).sort((a, b) => a.x - b.x), rows = [[], []]; L.forEach(p => { const cx = clamp(p.x, p.w / 2 + 3, s.W - p.w / 2 - 3); let r = rows.findIndex(R => R.every(q => absI(q.cx - cx) > (q.w + p.w) / 2 + 4)); if(r < 0) r = 1; p.cx = cx; p.y = r ? 58 : 104; p.r = r; rows[r].push(p); }); P.forEach(p => { if(!p.on) p.cx = p.x; }); return P; }
const PCOL = [["#1d4ed8", "#eff6ff"], ["#c2410c", "#fff7ed"], ["#6d28d9", "#f5f3ff"], ["#0f766e", "#f0fdfa"], ["#9d174d", "#fdf2f8"]];
function bdG(s){
  const done = isDone(s), ok = !!s.last, g = lineB(s), at = done && !ok ? s.X.map(z => z.v) : s.at, P = lineSpots(s, at); let h = lineGI({ a:s.a, b:s.b, st:s.st, nb:s.nb, lab:s.lab }, s.W, g.y).s;
  const cOf = i => done ? [COLI.ok, "#f0fdf4"] : s.mk && s.mk[i] === false ? [COLI.bad, "#fef2f2"] : PCOL[i % 5];
  P.forEach(p => { if(p.on){ const c = cOf(p.i); h += `<line x1="${f1n(p.x)}" x2="${f1n(p.x)}" y1="${f1n(p.y + 20)}" y2="${g.y}" stroke="${c[0]}" stroke-width="2.2"/><circle cx="${f1n(p.x)}" cy="${g.y}" r="6" fill="${c[0]}" stroke="#fff" stroke-width="1.8"/>`; } });
  P.forEach(p => { const z = s.X[p.i], c = cOf(p.i), t = z.t || vs(z.v); h += `<g class="bdH" data-h="${p.i}" tabindex="0" role="slider" aria-label="${esc(t)}${at[p.i] == null ? "" : `, at ${vs(at[p.i])}`}" aria-valuenow="${at[p.i] == null ? s.a : at[p.i]}" aria-valuemin="${s.a}" aria-valuemax="${s.b}" transform="translate(${f1n(p.cx)} ${f1n(p.y)})"><rect x="${f1n(-p.w / 2)}" y="-20" width="${f1n(p.w)}" height="40" rx="11" fill="${c[1]}" stroke="${c[0]}" stroke-width="${s.sel1 === p.i ? 3.4 : 2.2}"/>${txG(0, 7.5, t, 21, c[0])}</g>`; });
  return h;
}
const bdMsg = s => { if(s.say) return `<span class="nSay">${s.say}</span>`; const k = s.at.filter(v => v == null).length; return k ? s.X.length === 1 ? "Drag it onto the line." : `Drag ${k === s.X.length ? "each one" : k === 1 ? "the last one" : `the other ${wordN(k)}`} onto the line.` : "Drag one again to move it."; };
/* cards in order: the ones not used yet, then the row they make */
const cdH = z => z.h || IN(z.v);
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].v - s.L[b].v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(plainT(cdH(s.L[i])))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${cdH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${cdH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">&lt;</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? "least" : k === s.L.length - 1 ? "greatest" : ""}</span>`)).join("")}</div>`;
}
/* every integer that fits: a row of numbers to click */
function pickHTML(s){ const done = isDone(s), ok = !!s.last, on = done && !ok ? s.sol : s.on; return `<div class="pkR" role="group" aria-label="Integers from ${vs(s.a)} to ${vs(s.b)}">${upTo(s.b - s.a + 1).map(i => { const v = s.a + i, z = on.includes(v), c = done ? z ? " right" : "" : z ? s.mk && s.mk[v] === false ? " on wrong" : " on" : ""; return `<button type="button" class="pkB${v === 0 ? " zr" : ""}${c}" data-pk="${v}" aria-pressed="${z}"${done ? " disabled" : ""}>${vs(v)}</button>`; }).join("")}</div>`; }
const bdHTML = (it, s) => { const done = isDone(s); if(s.mode === "ord") return `<div class="plotQ ordQ${done ? " done" : ""}" id="ordQ">${ordHTML(s)}</div>`; if(s.mode === "pick") return `<div class="plotQ pkQ${done ? " done" : ""}" id="pkQ">${pickHTML(s)}</div>`;
  return `<div class="plotQ bdQ m-line${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${s.W} ${f1n(lineB(s).H)}" role="group" aria-label="A number line. Drag each number onto it, or use the arrow keys."><g id="bdG">${bdG(s)}</g>${done ? "" : `<rect id="bdHit" width="${s.W}" height="${f1n(lineB(s).H)}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${bdMsg(s)}</span><button type="button" class="plotX" id="bdC">Clear</button></div>`}</div>`; };
function bindBd(s){
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  if(s.mode === "pick"){ const box = $("pkQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-pk]"); if(!b) return; const v = +b.dataset.pk, k = s.on.indexOf(v); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(v); box.innerHTML = pickHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-pk="${v}"]`); if(f) f.focus({ preventScroll:true }); } });
    box.addEventListener("keydown", e => { const b = e.target.closest("button[data-pk]"), d = { ArrowLeft:-1, ArrowRight:1 }[e.key]; if(!b || !d) return; e.preventDefault(); e.stopPropagation(); const f = box.querySelector(`[data-pk="${+b.dataset.pk + d}"]`); if(f) f.focus({ preventScroll:true }); }); return; }
  const svg = $("bdS"), G1 = $("bdG"), Ht = lineB(s).H; let D = null;
  const draw = keep => { G1.innerHTML = bdG(s); $("bdM").innerHTML = bdMsg(s); if(keep != null){ const e = G1.querySelector(`[data-h="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.W, r.height / Ht); return [(e.clientX - r.left - (r.width - s.W * z) / 2) / z, (e.clientY - r.top - (r.height - Ht * z) / 2) / z]; };
  const pillAt = p => { let b = null; lineSpots(s, s.at).forEach(q => { const dx = Math.max(absI(p[0] - q.cx) - q.w / 2, 0), dy = Math.max(absI(p[1] - q.y) - 20, 0), d = Math.hypot(dx, dy); if(d < 14 && (!b || d < b[1])) b = [q.i, d]; if(q.on){ const e = Math.hypot(p[0] - q.x, p[1] - lineB(s).y); if(e < 18 && (!b || e < b[1])) b = [q.i, e]; } }); return b ? b[0] : null; };
  const snapV = v => { const z = s.snap ? Math.round(v / s.snap) * s.snap : v; return r6(clamp(z, s.a, s.b)); };
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), h = pillAt(p); if(h == null){ if(s.sel1 != null && absI(p[1] - lineB(s).y) < 46){ s.at[s.sel1] = snapV(lineB(s).V(p[0])); s.sel1 = null; s.mk = null; s.say = ""; draw(); } return; }
    e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} s.mk = null; s.say = ""; const q = lineSpots(s, s.at)[h]; D = { h, dx:(s.at[h] == null ? q.cx : q.x) - p[0], from:p, mv:false }; svg.classList.add("drag");
  });
  svg.addEventListener("pointermove", e => {
    const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = pillAt(p) != null ? "grab" : ""; return; }
    if(!D.mv && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 6) return; D.mv = true; s.sel1 = null; const v = snapV(lineB(s).V(p[0] + D.dx)); if(v !== s.at[D.h]){ s.at[D.h] = v; draw(); }
  });
  const up = () => { const d = D; D = null; svg.classList.remove("drag"); if(d && !d.mv){ s.sel1 = s.sel1 === d.h ? null : d.h; s.say = s.sel1 == null ? "" : "Now click where it goes on the line."; draw(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on something to move works the picture; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && pillAt(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const dir = { ArrowLeft:-1, ArrowRight:1, ArrowUp:1, ArrowDown:-1 }[e.key], h = e.target.closest && e.target.closest("[data-h]"); if(!h || !dir) return; e.preventDefault(); e.stopPropagation(); s.mk = null; s.say = ""; const i = +h.dataset.h; s.at[i] = snapV((s.at[i] == null ? 0 : s.at[i]) + dir * (s.snap || (s.b - s.a) / 100)); draw(i); });
  $("bdC").addEventListener("click", () => { s.at = s.X.map(() => null); s.sel1 = null; s.mk = null; s.say = ""; draw(); });
}
function markBd(it, s){
  const bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "line"){ if(s.at.some(v => v == null)) return { invalid:s.X.length === 1 ? "Drag it onto the line first." : "Put every number on the line first." };
    const mk = s.X.map((z, i) => absI(s.at[i] - z.v) <= (s.tol || 0) + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; return bad(s.whyX && s.whyX(w, s.at[w]) || `${s.X[w].t ? cap(s.X[w].t) : IN(s.X[w].v)} is further to the ${s.at[w] < s.X[w].v ? "right" : "left"}.`); }
  if(s.mode === "pick"){ if(!s.on.length) return { invalid:"Click every integer that fits first." }; const F0 = s.sol, ex = s.on.filter(v => !F0.includes(v)), ms = F0.filter(v => !s.on.includes(v)); if(!ex.length && !ms.length) return { ok:true };
    s.mk = {}; ex.forEach(v => { s.mk[v] = false; }); return bad(ex.length ? s.whyP(ex.slice().sort((a, b) => absI(a) - absI(b))[0]) : `Everything you chose fits, but ${ms.length === 1 ? "one more does" : `${wordN(ms.length)} more do`} as well.`); }
  if(s.seq.length < s.L.length) return { invalid:"Click every card, the least first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && sq[i - 1].v > z.v); if(k < 0) return { ok:true };
  if(sq.every((z, i) => !i || sq[i - 1].v >= z.v)) return { nudge:"That is from the greatest to the least. Turn it round: the least goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(`${cdH(sq[k - 1])} isn’t less than ${cdH(sq[k])}.`);
}

/* =====================================================================
   A ROW THAT IS WRITTEN. chk(E, values) → true, a message, or { nudge }.
   keys: the numbers on the keypad (null: the ten digits); ops, br: which
   signs, and whether there are brackets. sol: a row that is right.
   ===================================================================== */
const ROWQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "row", Object.assign({ why:o.why, vals:[""], ops:["+", "-", "*", "/"], br:true, lab:"" }, z))); it.calc = false; it.sig = o.sig || bkT(z.sol); return it; };
function rowHTML(it, s){
  const lock = isDone(s), m = s.marks ? s.marks[0] ? " right" : " wrong" : "", k = (v, t, c) => `<button type="button" class="wkB${c ? " " + c : ""}" data-wk="${v}"${v === "del" ? ' aria-label="delete"' : ""}>${t}</button>`;
  return `<div class="rowQ">${s.lab ? `<div class="rwL">${s.lab}</div>` : ""}<div class="eqLine"><input class="cell ans rowI${m}" id="rowI" data-v="0" inputmode="none" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${lock ? " readonly" : ""} aria-label="Your row">${s.tail ? `<span class="unitS">${s.tail}</span>` : ""}</div>${lock ? s.last ? "" : `<div class="rwS">One that works: ${RH(s.sol)}</div>` : `<div class="wkP${s.keys ? "" : " dg"}">${(s.keys ? s.keys.map(v => k("n" + v, vs(v), "n")) : [7, 8, 9, 4, 5, 6, 1, 2, 3, 0].map(v => k("d" + v, v, "n"))).join("")}${s.br ? k("(", "(", "p") + k(")", ")", "p") : ""}${s.ops.map(o => k(o, BK[o], "o")).join("")}${k("del", "⌫")}</div>`}</div>`;
}
function bindRow(s){
  const i = $("rowI"), P = document.querySelector("#qCard .wkP"); if(!P) return; let pos = i.value.length; i.addEventListener("focusout", () => { pos = i.selectionStart; });
  P.addEventListener("pointerdown", e => { if(document.activeElement === i) pos = i.selectionStart; }); 
  P.addEventListener("click", e => {
    const b = e.target.closest("[data-wk]"); if(!b) return; const v = b.dataset.wk; let t = i.value, a = Math.min(document.activeElement === i ? i.selectionStart : pos, t.length), z = document.activeElement === i && i.selectionEnd > a ? i.selectionEnd : a;
    if(v === "del"){ if(a === z){ const c0 = t.slice(0, a), m = c0.match(/(^|[-+*\/\u2212×÷x(]\s*)-\d+$/), c = s.keys && m ? c0.slice(0, m.index + m[1].length) : s.keys ? c0.replace(/( [-+\u2212×÷] |\([-\u2212]\d+\)|\u2212?\d+|.)$/, "") : c0.replace(/( [-+\u2212×÷] |.)$/, ""); t = c + t.slice(z); a = c.length; } else t = t.slice(0, a) + t.slice(z); }
    else { const L = t.slice(0, a), n = v[0] === "n" && v.length > 1; let h = n ? vs(+v.slice(1)) : v[0] === "d" ? v.slice(1) : v === "(" || v === ")" ? v : v === "-" && (!L.trim() || /[-+\u2212×÷(]\s*$/.test(L)) ? MINUS : ` ${BK[v]} `; if(n && +v.slice(1) < 0 && /[-+\u2212×÷]\s*$/.test(L)) h = `(${h})`; if(h[0] === " " && !L.trim()) h = h.trimStart(); t = L + h + t.slice(z); a += h.length; }
    i.value = t; s.vals[0] = t; pos = a; i.classList.remove("right", "wrong"); i.focus({ preventScroll:true }); i.setSelectionRange(a, a);
  });
}
function markRow(it, s){
  const raw = String(s.vals[0] || "").replace(/=.*$/, "").replace(/\$/g, ""); if(empty(raw)) return { invalid:"Write it first." }; const E0 = bkRead(raw); if(E0.err) return { invalid:E0.err };
  const c = s.chk(E0, bkV(E0)); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return { nudge:c.nudge }; return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}

/* =====================================================================
   BRACKETS TO PUT IN: click the first number, then the last one. chk(B,
   the row with them, what it makes) → true or a message. mx pairs
   ===================================================================== */
const BRKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "brk", Object.assign({ why:o.why, B:[], mx:1, selN:null, say:"" }, z))); it.calc = false; it.sig = o.sig || bkT(z.E) + "|" + z.sol.join(";"); return it; };
function brkIn(s){
  const done = isDone(s), ok = !!s.last, B = done && !ok ? s.sol : s.B, E0 = bkOn(s.E, B), T = bkTok(E0), bad = !done && s.marks && !s.marks[0];
  const row = `<div class="bkQ${done ? " right" : bad ? " wrong" : ""}"><span class="bkG">${T.map(z => z.k === "n" ? `<button type="button" class="bkN${s.selN === z.i ? " on" : ""}" data-bn="${z.i}"${done ? " disabled" : ""} aria-pressed="${s.selN === z.i}">${z.t}</button>` : z.k === "o" ? `</span><span class="bkG"><i>${z.t}</i>` : `<b class="gb">${z.t}</b>`).join("")}</span></div>`;
  if(done) return row; const p = (b, i) => `<button type="button" class="plotX" data-br="${i}">✕ ${s.B.length > 1 ? `the pair round ${bkH(EX(s.E.N.slice(b[0], b[1] + 1), s.E.O.slice(b[0], b[1])))}` : "take the brackets off"}</button>`;
  return row + `<div class="plotF bkF"><span aria-live="polite">${s.say ? `<span class="nSay">${s.say}</span>` : s.selN == null ? s.B.length && s.B.length >= s.mx ? "Click two numbers to move them." : "Click the first number in the brackets." : "Now click the last number in the brackets."}</span><span class="bkX">${s.B.map(p).join("")}</span></div>`;
}
const brkHTML = (it, s) => `<div class="plotQ brkQ${isDone(s) ? " done" : ""}" id="brkQ">${brkIn(s)}</div>`;
function bindBrk(s){
  const box = $("brkQ"), draw = f => { box.innerHTML = brkIn(s); if(f != null){ const e = box.querySelector(`[data-bn="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  box.addEventListener("click", e => {
    const r = e.target.closest("[data-br]"), b = e.target.closest("[data-bn]"); if(!r && !b) return; s.marks = null; s.say = ""; if(r){ s.B.splice(+r.dataset.br, 1); draw(); return; }
    const i = +b.dataset.bn, n = s.E.N.length; if(s.selN == null) s.selN = i; else if(s.selN === i) s.selN = null; else {
      const p = [Math.min(i, s.selN), Math.max(i, s.selN)], k = s.B.findIndex(q => q[0] === p[0] && q[1] === p[1]); s.selN = null;
      if(k >= 0) s.B.splice(k, 1); else if(p[0] === 0 && p[1] === n - 1) s.say = "Brackets round everything don’t change anything."; else if(s.mx === 1) s.B = [p]; else if(s.B.some(q => bkX(q, p))) s.say = "Two pairs can’t cross. Take one off first."; else if(s.B.length >= s.mx) s.say = "That is enough brackets. Take a pair off first."; else s.B.push(p); }
    draw(e.detail === 0 ? i : null);
  });
}
function markBrk(it, s){
  if(!s.B.length && !s.none) return { invalid:"Put some brackets in first." }; const E0 = bkOn(s.E, s.B), v = bkV(E0), c = s.chk(s.B, E0, v); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return { nudge:c.nudge };
  return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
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
   ORDER OF OPERATIONS (bo) — a multiplication or a division is one
   amount, brackets say what to do first, and a fraction bar holds the
   top together. Brackets to put in (every placement that works is
   right), one line for a story, and the calculator. From Where Do the
   Brackets Go? NESA dot points 11 to 13.
   ===================================================================== */
const { derive:drB, slipsV, barWrong, styAlts, barH, lineOf, slpE, slpV, partE, firstW, notW, lvlE } = WD;
const ofE = q => EX(q.N, q.O, q.B), H1 = E => RH(E), HV = E => bkH(E, bkV(E)), whyE = E => `${RH(E)} ${workH(E)}.`, sgE = E => sgI(bkNum(bkV(E))), slipE = (E, n) => slipsV(E, n || 5).filter(z => isInt(z[0])), PHq = (E, i, j) => bkH(partE(E, i, j));
const levB = (tab, level, ok) => levI(WD, tab, level, ok);
/* the rows that a story doesn’t say, each with its reason */
const styA = (q, R) => styAlts(q, R).map(([E, h]) => [E, nbI(h).replace(/^That has (.*) only once\.$/, "There, $1 happens only once.")]);
const okTwo = q => q.kind === "two";
/* why the first part comes first, as a sentence */
const whyF = E => { const w = firstW(E, lvlE(E)[0]); return w === "the brackets say so." ? "The brackets come first." : cap(w); };
/* the first part to do, and the others that somebody might choose */
const firstRow = E => { const t = lvlE(E)[0], L = [[PHq(E, t.i, t.j)]]; for(let s = 0; s < E.N.length - 1; s++){ if(s === t.i) continue; if(lvlE(E).some(x => x.i === s && x.j === s + 1)) continue; const F = { N:E.N.slice(s, s + 2), O:[E.O[s]], B:[] }; L.push([bkH(F), notW(E, s)]); } return rowPick("What do we do first?", L.slice(0, 3)); };

function boFirst(level){
  const q = levB(1, level === "medium" ? "mild" : level, z => okTwo(z) && z.O.some(o => "*/".includes(o)) && lvlE(EX(z.N, z.O)).length === 1), E = EX(q.N, q.O);
  return FORMQ({ cat:"bo-first", key:"first", q:`<span class="bigE">${RH(E)}</span>`, ...wdQ(q, { after:true, land:"v0" }), sig:bkT(E), why:() => `${whyF(E)} ${whyE(E)}` }, [firstRow(E), rowF("The answer", Fi(bkV(E), slipE(E)))]);
}
function boTwo(level){
  const q = levB(1, level, okTwo), R = drB(q);
  return FORMQ({ cat:"bo-first", key:"two", q:"The same numbers, with and without brackets.", ...wdQ(q, { after:true, land:"v1" }), sig:bkT(R.E1), why:() => `${whyE(R.E0)} With the brackets: ${whyE(R.E1)}` }, [rowF(RH(R.E0), Fi(R.X0, slipE(R.E0)), { full:true }), rowF(RH(R.E1), Fi(R.X1, slipE(R.E1)), { full:true })]);
}
/* a longer row to work out: 4 numbers, or 3 */
const rowE = (n, B, o) => until(() => { const O = upTo(n - 1).map(() => pick(o.ops || ["+", "-", "*", "*"])), N = upTo(n).map(() => nz(-9, 9)); if(half(.35)){ const k = rnd(0, n - 2); O[k] = "/"; N[k] = nz(-6, 6) * N[k + 1]; } return EX(N, O, B); }, E => { const v = bkV(E), A = E.N.map(absI), J = bkJoins(E); return isInt(v) && v && absI(v) <= (o.mx || 60) && A.every(a => a > 1 && a < 37) && new Set(A).size === n && E.N.filter(x => x < 0).length >= 1 && E.N.filter(x => x < 0).length <= 2 && J.every(t => isInt(t.v) && t.v && absI(t.v) < 100) && new Set(E.O).size > 1 && E.O.some(x => "*/".includes(x)) && (!E.B.length || E.B.every((b, m) => bkNeed(E, m) && !bkEq(bkV(EX(E.N, E.O, E.B.filter((c, i) => i !== m))), v))) && slipE(E).length > 1; });
function boVal(level){
  const E = level === "sweet" ? rowE(3, [], { mx:40 }) : level === "mild" ? rowE(4, pick([[], [[0, 1]], [[1, 2]], [[2, 3]]]), {}) : level === "medium" ? rowE(4, pick([[[0, 1], [0, 2]], [[1, 2], [1, 3]], [[2, 3], [1, 3]], [[1, 2], [0, 2]]]), { mx:90 }) : rowE(5, pick([[[0, 1], [3, 4]], [[1, 2], [3, 4]], [[1, 3]], [[2, 3], [1, 3]]]), { mx:120 }); if(!E) return null;
  return NUMQ({ cat:"bo-first", key:"val" + E.N.length + (E.B.length || ""), q:E.B.length > 1 && E.B[0][0] !== undefined && E.B.some(b => E.B.some(c => c !== b && c[0] <= b[0] && c[1] >= b[1])) ? "What is the answer? Start with the inside brackets." : "What is the answer?", calc:false, sig:bkT(E), why:() => `${whyF(E)} ${whyE(E)}` }, [Fi(bkV(E), slipE(E))], `${RH(E)} = @0@`);
}

/* ---------- where do the brackets go? ---------- */
function boPut(level){
  let E, t, sol, q = null, mx = 1;
  if(level === "sweet" || level === "mild" && half(.3)){ q = levB(1, level, z => okTwo(z) && absI(drB(z).X1) < 60); const R = drB(q); E = R.E0; t = R.X1; sol = [q.b]; }
  else { q = levB(1, level === "spicy" ? "spicy" : "medium", z => z.kind === "tar" && z.sol.length === (level === "spicy" ? 2 : 1)); if(!q) return null; E = EX(q.N, q.O); t = q.t; sol = q.sol; mx = level === "spicy" ? 2 : 1; }
  const v0 = bkV(E); return BRKQ({ cat:"bo-put", key:"put" + E.N.length + mx, q:`Put brackets in, to make ${IN(t)}.${mx > 1 ? " You may need two pairs." : ""}`, ...(level === "sweet" ? wdQ(q, { after:true, land:"v1" }) : {}), why:() => `Without brackets it makes ${IN(v0)}. ${RH(EX(E.N, E.O, sol))} ${workH(EX(E.N, E.O, sol))}.` }, { E, mx, sol, chk:(B, F, v) => bkEq(v, t) ? true : `${bkH(F, v)}.` });
}
function boGreat(level){
  const big = half(.6), Z = until(() => { const E = rowE(4, [], { mx:80 }); if(!E) return null; const P = bkPlaces(4, 1).map(B => [B, bkV(EX(E.N, E.O, B))]); if(!P.every(z => isInt(z[1]))) return null; P.sort((a, b) => big ? b[1] - a[1] : a[1] - b[1]); return P[0][0].length && P[0][1] !== P[1][1] && absI(P[0][1]) < 150 ? { E, B:P[0][0], v:P[0][1] } : null; }); if(!Z) return null;
  return BRKQ({ cat:"bo-put", key:"great", q:`Put in <b>one</b> pair of brackets, to make the ${big ? "greatest" : "least"} number you can.`, sig:bkT(Z.E) + big, why:() => `${RH(EX(Z.E.N, Z.E.O, Z.B))} ${workH(EX(Z.E.N, Z.E.O, Z.B))}.` }, { E:Z.E, mx:1, sol:Z.B, chk:(B, F, v) => bkEq(v, Z.v) ? true : `${bkH(F, v)}. There is a ${big ? "greater" : "lesser"} one.` });
}
function boNeed(level){
  const n = level === "sweet" ? 3 : 4, mk = need => until(() => { const E = rowE0(n); if(!E) return null; const B = pick(bkPlaces(n, 1).filter(b => b.length)); return EX(E.N, E.O, B); }, E => { const v = bkV(E), w = bkV(EX(E.N, E.O)); return isInt(v) && isInt(w) && bkNeed(E, 0) === need && bkEq(v, w) !== need && absI(v) < 200 && !(E.B[0][1] - E.B[0][0] > 1 && level === "sweet"); });
  const k = pick([[true, true, false], [true, false, false], level === "sweet" ? [true, true, false] : [true, false, true]]), L = shuffle(k.map(mk)); if(L.some(z => !z)) return null;
  return SORTQ({ cat:"bo-need", key:"need", keep:true, sig:L.map(bkT).join("|"), q:"Do the brackets change the answer, or could you leave them out?", nudge:"What would you do first if the brackets weren’t there?", why:() => L.map(E => { const w = bkV(EX(E.N, E.O)), v = bkV(E); return bkEq(w, v) ? `${RH(E)} makes ${IN(v)} with the brackets, and without them as well.` : `${bkH(E, v)}, but without the brackets it makes ${IN(w)}.`; }).join(" ") }, L.map(E => [RH(E), bkNeed(E, 0) ? "y" : "n"]), [["y", "They change it"], ["n", "Leave them out"]]);
}
const rowE0 = n => { const O = upTo(n - 1).map(() => pick(["+", "-", "*", "+", "-"])), N = upTo(n).map(() => nz(-8, 9)), A = N.map(absI); return A.includes(1) || new Set(A).size < n || N.filter(v => v < 0).length > 1 || !O.some(o => o !== "*") ? null : EX(N, O); };

/* ---------- the fraction bar ---------- */
const barL = (level, ok) => levB(2, level, z => z.kind === "bar" && (!ok || ok(z)));
const whyB = (q, R) => { const p = (T, w) => T.N.length > 1 ? `The ${w} is ${bkH(T, bkV(T))}. ` : ""; return `${p(q.T, "top")}${p(q.D, "bottom")}${sH(bkNum(R.t), "/", bkNum(R.d), bkNum(R.f))}.${q.pre ? ` Then ${sH(q.pre[0], q.pre[1], bkNum(R.f), bkNum(R.X))}.` : ""}`; };
const slipB = (q, R) => [...barWrong(q, R).map(([E, h]) => [bkNum(bkV(E)), h]), ...slipE(R.E), [R.t && bkNum(R.t), "That is only the top. Now divide it."]].filter(z => isInt(z[0]) && !bkEq(z[0], R.X));
function boBar(level){
  const q = level === "spicy" ? barL("spicy") : level === "medium" ? levI(WD, 2, "spicy", z => z.kind === "bar" && !!z.pre) : barL(level), R = drB(q);
  return NUMQ({ cat:"bo-bar", key:"bar" + (q.pre ? "p" : q.D.N.length), q:"What is the answer?", ...wdQ(Object.assign({}, q, { wr:false }), lowL(level) ? { start:"say", stop:"say", help:["say"], land:"ans" } : { after:true, land:"ans" }), calc:false, sig:bkT(R.E), why:() => whyB(q, R) }, [Fi(bkNum(R.X), slipB(q, R))], `${barH(q)} = @0@`);
}
function boLine(level){
  const q = barL(level === "sweet" ? "sweet" : "mild"), R = drB(q);
  return CH({ cat:"bo-bar", key:"line", q:`Which one is the same as ${barH(q)}?`, ...wdQ(q, { after:true, land:"lin" }), sig:bkT(R.E), why:() => `The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top together, and it holds the bottom" : "top" : "bottom"} together. On one line, brackets have to do that: ${RH(R.E)}.` }, [[RH(R.E)], ...barWrong(q, R).map(([E, h]) => [RH(E), h])]);
}
const mset = N => N.slice().sort((a, b) => a - b).join();
function boRow(level){
  const q = level === "spicy" ? levI(WD, 2, "spicy", z => z.kind === "bar" && !!z.pre) : barL("medium"), R = drB(q), K = [...new Set(R.E.N)].sort((a, b) => a - b);
  return ROWQ({ cat:"bo-bar", key:"row", q:`Write ${barH(q)} on one line. Use ÷, and put in the brackets that it needs.`, ...wdQ(q, { after:true, land:"ans" }), why:() => `The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top together, and it holds the bottom" : "top" : "bottom"} together: ${RH(R.E)}.` },
    { sol:R.E, keys:K, chk:(E, v) => { if(mset(E.N) !== mset(R.E.N)) return { nudge:"Use the same numbers that are in the fraction, with their signs." }; if(!E.O.includes("/")) return { nudge:"Use ÷ for the fraction bar." }; return bkEq(v, R.X) ? true : `${bkH(E, v)}, but the fraction makes ${bkVH(R.X)}.`; } });
}
function boRev(level){
  const q = levB(2, "spicy", z => z.kind === "rev"), R = drB(q), [a, b, c] = q.E.N, o = q.E.O[0], one = v => EX([v], []), F2 = (T, D, pre) => frcH(T, D, pre), ab = EX([a, b], [o]);
  const L = q.f === 0 ? [[F2(ab, one(c))], [F2(one(b), one(c), [a, o]), `There only ${IN(b)} is divided.`], [F2(one(c), ab), "That is upside down."]] : q.f === 1 ? [[F2(one(b), one(c), [a, o])], [F2(ab, one(c)), "There the whole top is divided. That needs brackets on one line."], [F2(one(c), one(b), [a, o]), "That is upside down."]] : [[F2(one(a), EX([b, c], ["*"]))], [F2(EX([a, c], ["*"]), one(b)), `There ${IN(a)} is multiplied by ${IN(c)}. We divide by all of ${sH(b, "*", c)}.`], [F2(EX([b, c], ["*"]), one(a)), "That is upside down."]];
  return CH({ cat:"bo-bar", key:"rev", q:`Which fraction is the same as ${RH(q.E)}?`, ...wdQ(q, { after:true, land:"ans" }), sig:bkT(q.E), why:() => q.f === 0 ? `The brackets hold ${bkH(ab)} together, so all of it goes on the top.` : q.f === 1 ? `There are no brackets, so only ${IN(b)} is divided by ${IN(c)}.` : `The brackets hold ${sH(b, "*", c)} together, so all of it goes under the bar.` }, L);
}

/* ---------- one line for a story ---------- */
const styL = (level, f) => levI(WD, 3, level, z => z.kind === "sty" && f.includes(z.f) && styAlts(z, drB(z)).slice(0, 2).every(a => !bkEq(bkV(a[0]), drB(z).X)));
const styU = (q, R) => { const u = q.f === "evr" ? "The change" : q.f === "avg" ? "The mean" : "The answer", s = { temp:" (°C)", bank:" ($)", sea:" (m)", lift:"", game:" (points)" }[q.c]; return u + s; };
function boSto(level){
  const f = { sweet:["onc"], mild:["evr"], medium:["mix"], spicy:["mix"] }[level], q = styL(level === "spicy" ? "med" : level, f); if(!q) return null; const R = drB(q), A = styA(q, R);
  return FORMQ({ cat:"bo-sto", key:"sto" + q.f, q:nbI(`${R.say} ${R.ask}`), ...wdQ(q, { after:true, land:"val" }), sig:bkT(R.E) + q.c, why:() => `${cap(nbI(styW(q, R)))}: ${whyE(R.E)}` }, [rowPick("Which one says it?", [[RH(R.E)], ...A.slice(0, 2).map(([E, h]) => [RH(E), h])]), rowF(styU(q, R), Fi(bkNum(R.X), [...A.map(([E, h]) => [bkNum(bkV(E)), h]), ...slipE(R.E, 3)].filter(z => isInt(z[0]) && z[0] !== R.X)))]);
}
const stIs = R => /points/.test(R.W.st) ? "are" : "is";
const styW = (q, R) => q.f === "onc" ? `${R.W.ev} happens ${q.n} times, and ${R.W.st} ${stIs(R)} there only once` : q.f === "evr" ? `the brackets hold what happens every ${R.W.tm}` : q.f === "mix" ? `the brackets hold what happens every ${R.W.tm}, and ${R.W.st} ${stIs(R)} there only once` : "the brackets hold the total, and then it is shared out";
function boMean(level){
  const q = styL("med", ["avg"]); if(!q) return null; const R = drB(q), A = styA(q, R), k = q.L.length, tot = q.L.reduce((a, b) => a + b, 0);
  return FORMQ({ cat:"bo-sto", key:"mean", q:nbI(`${R.say} ${R.ask}`), ...wdQ(q, { after:true, land:"val" }), sig:q.L.join(), why:() => `The total is ${IN(tot)}, and there are ${wordN(k)} numbers: ${sH(tot, "/", k, tot / k)}.` }, [rowPick("Which one says it?", [[RH(R.E)], ...A.slice(0, 2).map(([E, h]) => [RH(E), h])]), rowF(styU(q, R), Fi(tot / k, [[tot, "That is the total. Share it out equally."], [-tot / k, "Which side of zero is the total?"], [bkV(A[0][0]), A[0][1]]].filter(z => isInt(z[0]))))]);
}
function boWrite(level){
  const q = styL(level === "spicy" ? "med" : pick(["mild", "med", "sweet"]), level === "spicy" ? ["mix"] : ["evr", "onc", "mix"]); if(!q) return null; const R = drB(q), A = styA(q, R), S0 = q.f === "onc" ? [q.s, q.n, q.r] : q.f === "evr" ? [q.a, q.b, q.n] : [q.s, q.n, q.a, q.b], ab = new Set(S0.map(absI)), K = [...new Set(q.f === "onc" ? [q.s, q.n, q.r, absI(q.r)] : S0)].sort((a, b) => a - b);
  return ROWQ({ cat:"bo-sto", key:"write" + q.f, q:nbI(`${R.say} ${R.ask}`) + " Write it on one line. Don’t work it out.", ...wdQ(q, { after:true, land:"val" }), sig:bkT(R.E) + q.c, why:() => `${cap(nbI(styW(q, R)))}: ${RH(R.E)}, which is ${bkVH(R.X)}.` },
    { sol:R.E, keys:K, chk:(E, v) => { const M = new Set(E.N.map(absI)); if(E.N.length < 2) return { nudge:"That is only one number. Write what happens as well." }; if([...M].some(x => !ab.has(x))) return { nudge:`Use the numbers in the story: ${listAnd([...ab].map(x => vs(x)))}.` }; const a = A.find(z => bkEq(bkV(z[0]), v)); if(bkEq(v, R.X)) return M.size === ab.size ? true : { nudge:`Use all of the numbers in the story: ${listAnd([...ab].map(x => vs(x)))}.` }; return `${bkH(E, v)}. ${a ? a[1] : "What happens once, and what happens every time?"}`; } });
}
function boFit(level){
  const q = levB(3, "spicy", z => z.kind === "fit"), R = drB(q), ev = q.f === "evr", ch = [[nbI(ev ? R.F.e : R.F.o)], [nbI(ev ? R.F.o : R.F.e), `That is ${RH(ev ? R.Eo : R.Ee)}.`], [nbI(R.F.p), `That is ${RH(R.Ep)}: everything happens once.`]];
  return CH({ cat:"bo-sto", key:"fit" + q.f, q:`Which story goes with ${RH(R.E)}?`, ...wdQ(q, { after:true, land:"wch" }), sig:bkT(R.E) + q.c, why:() => ev ? `The brackets hold what happens every time, and it happens ${q.n} times.` : `Without brackets, only ${sH(q.b, "*", q.n)} happens again and again. The ${q.a} is there once.` }, ch);
}

/* ---------- estimate, and the calculator ---------- */
function boRough(level){
  const q = levB(4, "sweet", z => z.kind === "cal" && z.form === "m"), R = drB(q), r = R.r, E = R.E;
  return FORMQ({ cat:"bo-cal", key:"rough", q:`Don’t work it out exactly: ${RH(E)}`, ...wdQ(q, { after:true, land:"rg" }), sig:bkT(E), why:() => `The brackets make about ${bkVH(bkV(partE(R.RE, 0, 1)))}. So it is about ${bkH(R.RE, r)}.` }, [rowSg("The answer is", bkNum(R.X), "Do the brackets first. Which side of zero are they?"), rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check the sign of each part."], [IN(r * 10), "Count the zeros again."], [IN(bkNum(bkV(EX(q.R, q.O)))), "That is without the brackets."]].slice(0, 3))]);
}
function boCal(level){
  const q = levB(4, level === "spicy" ? "med" : level === "medium" ? "med" : "mild", z => z.kind === "cal" && z.form !== "m" && (level !== "spicy" || z.form === "d")), R = drB(q), E = R.E, r = R.r;
  return FORMQ({ cat:"bo-cal", key:"cal" + q.form, q:`Estimate first, then use the calculator: ${R.h}`, calc:true, keys:keysS(E), ...wdQ(q, { after:true, land:"rg" }), sig:bkT(E), why:() => `It is about ${R.rh} = ${IN(r)}. The keys need the brackets that the bar stands for: ${RH(E)} = ${IN(R.X)}.` }, [rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check the sign of the top, and then of the bottom."], [IN(r * 10), "Count the zeros again."]]), rowF("The exact answer", Fi(R.X, [[-R.X, "Check each (−)."], [bkNum(R.t2), "That is only the top. Now divide it."], [isInt(bkNum(bkV(R.E0))) ? bkV(R.E0) : null, "That is without brackets round the top."]]))]);
}
function boKeys(level){
  const q = levB(4, "mild", z => z.kind === "cal" && z.form === "b"), R = drB(q), E = R.E, i = q.N[0] < 0 ? 0 : 2, W = { N:q.N.map((v, j) => j === i ? -v : v), O:q.O, B:q.B }; if(q.N[i] > 0) return null;
  return CH({ cat:"bo-cal", key:"keys", q:`Which keys work out ${R.h}?`, ...wdQ(q, { after:true, land:"ky" }), sig:bkT(E), why:() => `The bar holds the top together, so the keys need brackets round it. The (−) key makes a number negative.` }, [[keysH_(E)], [keysH_(EX(q.N, q.O)), `With no brackets, only ${IN(q.N[1])} is divided by ${IN(q.N[2])}.`], [keysH_(W), `There is no (−) in front of ${absI(q.N[i])}.`]]);
}
function boSlp(level){
  const q = levB(4, "spicy", z => z.kind === "slp"), R = drB(q), bad = slpV(q, q.s), i = q.N[0] < 0 ? 0 : 2, O2 = q.s === "no" ? "ng" : "no", t = R.X;
  return FORMQ({ cat:"bo-cal", key:"slp", q:`Someone worked out ${R.h} on a calculator. It says ${IN(bad)}.`, calc:true, keys:keysS(R.E), ...wdQ(q, { after:true, land:"ky" }), sig:bkT(R.E) + q.s, why:() => `${q.s === "no" ? `With no brackets, only ${IN(q.N[1])} is divided: ${bkH(slpE(q, "no"), bad)}.` : `Without the (−) in front of ${absI(q.N[i])}, it is ${bkH(slpE(q, "ng"), bad)}.`} It should be ${bkH(R.E, t)}.` },
    [rowPick("What did they leave out?", [[q.s === "no" ? "the brackets" : `the (−) in front of ${absI(q.N[i])}`], [O2 === "no" ? "the brackets" : `the (−) in front of ${absI(q.N[i])}`, `That would make ${bkVH(slpV(q, O2))}.`], ["nothing: it is right", "Estimate it. Can that be right?"]]), rowF("What should it say?", Fi(t, [[bad, "That is what it says now."], [-t, "Check each (−)."], [slpV(q, O2), "Check the brackets, and every (−)."]]))]);
}

/* ---------- make a number, and find one ---------- */
function boMakeN(level){
  const Z = until(() => { const n = 3, E = rowE(n, pick([[], [[0, 1]], [[1, 2]]]), { mx:60 }); return E; }, E => absI(bkV(E)) > 9 && !E.N.includes(bkV(E))); if(!Z) return null; const t = bkV(Z), K = Z.N.slice().sort((a, b) => a - b);
  return ROWQ({ cat:"bo-make", key:"make", q:`Use ${listAnd(K.map(IN))} <b>once each</b>, to make ${IN(t)}. You can use +, −, ×, ÷ and brackets.`, sig:K.join() + t, why:() => `${bkH(Z, t)}. There may be other ways.` }, { sol:Z, keys:K, chk:(E, v) => mset(E.N) !== mset(K) ? { nudge:`Use each of the numbers once: ${listAnd(K.map(IN))}.` } : bkEq(v, t) ? true : `${bkH(E, v)}.` });
}
function boMissN(level){
  const f = rnd(0, 3), Z = until(() => { const a = nz(-12, 12), b = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), x = nz(-9, 9), v = f === 0 ? a + b * x : f === 1 ? (a + x) * b : f === 2 ? a - b * x : (x + a) / b; return { a, b, x, v }; }, z => isInt(z.v) && z.v && absI(z.x) > 1 && absI(z.a) > 1 && new Set([z.a, z.b, z.x, z.v].map(absI)).size === 4 && absI(z.v) < 70 && [z.a, z.b, z.v].some(v => v < 0) && (f !== 1 && f !== 3 || z.a + z.x)), { a, b, x, v } = Z, X = "@0@";
  const tpl = f === 0 ? `${vs(a)} + ${nB(b)} × ${X} = ${vs(v)}` : f === 1 ? `(${vs(a)} + ${X}) × ${nB(b)} = ${vs(v)}` : f === 2 ? `${vs(a)} ${MINUS} ${nB(b)} × ${X} = ${vs(v)}` : `(${X} + ${nB(a)}) ÷ ${nB(b)} = ${vs(v)}`, sol = f === 0 ? EX([a, b, x], ["+", "*"]) : f === 1 ? EX([a, x, b], ["+", "*"], [[0, 1]]) : f === 2 ? EX([a, b, x], ["-", "*"]) : EX([x, a, b], ["+", "/"], [[0, 1]]);
  const w = f === 0 ? `${sH(b, "*", x)} has to make ${sH(v, "-", a, v - a)}. Then ${sH(v - a, "/", b, x)}.` : f === 1 ? `The brackets have to make ${sH(v, "/", b, v / b)}. Then ${sH(v / b, "-", a, x)}.` : f === 2 ? `${sH(b, "*", x)} has to make ${sH(a, "-", v, a - v)}. Then ${sH(a - v, "/", b, x)}.` : `The brackets have to make ${sH(v, "*", b, v * b)}. Then ${sH(v * b, "-", a, x)}.`;
  return NUMQ({ cat:"bo-make", key:"miss" + f, q:"What is the missing number?", calc:false, sig:bkT(sol), why:() => `Work backwards. ${w} Check: ${bkH(sol, v)}.` }, [Fi(x, [[-x, "Put it in, and check the sign."], [f === 0 ? v - a : f === 1 ? v / b : f === 2 ? a - v : v * b, f % 2 ? "That is what the brackets make. Go one step further back." : `That is what ${IN(b)} times the number has to make. Go one step further back.`]])], `<span class="nw eqn">${tpl}</span>`);
}

/* ---------- is it right? ---------- */
const boMis = misQ("bo-mis", {
  left:() => { const [a, b, c] = until(() => [-rnd(2, 9), rnd(2, 6), -rnd(2, 5)], z => new Set(z.map(absI)).size === 3 && z[0] + z[1] && z[0] + z[1] * z[2]), E = EX([a, b, c], ["+", "*"]), F = EX([a, b, c], ["+", "*"], [[0, 1]]); return { q:`${bkH(E, bkV(F))}, because we go from left to right.`, L:[[`${sH(b, "*", c)} is one amount, so it comes before the adding`], [`${sH(a, "+", b)} isn’t ${IN(a + b)}`, "It is. But it isn’t the first part to do."], ["Nothing. We always go from left to right", "Only when the signs are all + and −, or all × and ÷."]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["+", "*"], b:[0, 1] }, { after:true, land:"v0" }) }; },
  bar:() => { const [a, b, c] = until(() => { const c = rnd(2, 5), b = c * rnd(2, 5), a = -c * rnd(2, 9); return [a, b, c]; }, z => new Set(z.map(absI)).size === 3 && z[0] + z[1]), T = EX([a, b], ["+"]), D = EX([c], []); return { q:`${frcH(T, D)} = ${IN(a + b / c)}, because ${sH(b, "/", c, b / c)} and ${sH(a, "+", b / c, a + b / c)}.`, L:[["The bar holds the top together, so all of it is divided"], [`${sH(b, "/", c)} isn’t ${b / c}`, `It is. But the bar goes under ${IN(a)} as well.`], ["The top has to be divided by itself", "The top is divided by the bottom."]], w:`The top is ${sH(a, "+", b, a + b)}. ${sH(a + b, "/", c, (a + b) / c)}.`, o:wdQ({ kind:"bar", T, D, wr:false, pre:null }, { after:true, land:"ans" }) }; },
  add:() => { const [a, b, c] = until(() => [rnd(3, 9), rnd(4, 12), rnd(2, 6)], z => new Set(z).size === 3 && z[0] - z[1] + z[2]), E = EX([a, b, c], ["-", "+"]), F = EX([a, b, c], ["-", "+"], [[1, 2]]); return { q:`${bkH(E, bkV(F))}, because we add before we subtract.`, L:[["With + and −, we go from left to right"], [`${sH(b, "+", c)} isn’t ${b + c}`, "It is. But it isn’t the first part to do."], ["We subtract before we add, every time", `Not every time. In ${sH(2, "+", 5)} − 3 the adding comes first, because it is on the left.`]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["-", "+"], b:[1, 2] }, { after:true, land:"v0" }) }; },
  mul:() => { const [a, b, c] = until(() => { const b = rnd(2, 4), c = rnd(2, 4), k = rnd(1, 3); return [-b * c * k, b, c]; }, z => new Set(z.map(absI)).size === 3), E = EX([a, b, c], ["/", "*"]), F = EX([a, b, c], ["/", "*"], [[1, 2]]); return { q:`${bkH(E, bkV(F))}, because we multiply before we divide.`, L:[["With × and ÷, we go from left to right"], [`${sH(b, "*", c)} isn’t ${b * c}`, "It is. But it isn’t the first part to do."], ["We divide before we multiply, every time", "Not every time. We do the one on the left first."]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["/", "*"], b:[1, 2] }, { after:true, land:"v0" }) }; },
  off:() => { const [a, b, c] = until(() => [rnd(3, 12), rnd(4, 12), rnd(2, 6)], z => new Set(z).size === 3 && z[0] - z[1] - z[2] && z[0] - z[1] + z[2]), E = EX([a, b, c], ["-", "-"], [[1, 2]]), F = EX([a, b, c], ["-", "-"]); return { q:`${RH(E)} is the same as ${RH(F)}. The brackets make no difference.`, L:[[`The brackets take ${b} less ${c} away, not ${b} and then ${c} as well`], ["You have to do the first subtraction first", "Not here: the brackets say what comes first."], ["Brackets always change the answer", `Not always: ${RH(EX([a, b, c], ["+", "+"], [[1, 2]]))} doesn’t need them.`]], w:`${bkH(E, bkV(E))}, but ${bkH(F, bkV(F))}.`, o:wdQ({ kind:"two", N:[a, b, c], O:["-", "-"], b:[1, 2] }, { after:true, land:"v1" }) }; },
  mean:() => { const L = until(() => [-rnd(2, 9), rnd(2, 7), -rnd(3, 9)], z => { const t = z.reduce((a, b) => a + b, 0); return t && t % 3 === 0 && z[2] % 3 === 0 && new Set(z.map(absI)).size === 3; }), t = L.reduce((a, b) => a + b, 0), E = EX(L.concat(3), ["+", "+", "/"]); return { q:`The mean of ${listAnd(L.map(IN))} is ${RH(E)} = ${IN(bkV(E))}.`, L:[[`Without brackets, only ${IN(L[2])} is divided by 3`], ["We should divide by 2", "There are three numbers."], ["The mean can’t be negative", "It can. It is somewhere between the least number and the greatest."]], w:`${RH(EX(L.concat(3), ["+", "+", "/"], [[0, 2]]))}: the total is ${IN(t)}, and ${sH(t, "/", 3, t / 3)}.` }; }
}, { sweet:["left", "bar"], mild:["add", "mul", "left", "bar"], medium:["off", "mean", "mul", "add"], spicy:["off", "mean"] });
const AL = ['<i class="lv">a</i>', '<i class="lv">b</i>', '<i class="lv">c</i>'], lE = t => `<span class="nw">${t.replace(/[abc]/g, m => AL["abc".indexOf(m)]).replace(/-/g, MINUS)}</span>`;
const ASB = [["Putting brackets in changes the answer.", "s", "It does when it changes which part comes first."], [`Brackets round a multiplication, such as ${RH(EX([5, 2, 3], ["+", "*"], [[1, 2]]))}, can be left out when the rest is adding.`, "a", "The multiplication is one amount already."], ["We have to add before we subtract.", "n", "With + and −, we go from left to right."], ["We have to multiply before we divide.", "n", "With × and ÷, we go from left to right."], [`${lE("a - (b - c)")} is the same as ${lE("a - b + c")}.`, "a", "It takes away too much, so the extra goes back on."], [`${lE("a - (b + c)")} is the same as ${lE("a - b + c")}.`, "s", `Only when ${lE("c")} is 0.`], [`${lE("a + (b - c)")} is the same as ${lE("a + b - c")}.`, "a", "The same amounts go in and come out."], [`${lE("(a + b) × c")} is the same as ${lE("a + b × c")}.`, "s", `Only when ${lE("c")} is 1, or ${lE("a")} is 0.`], ["In a fraction with a sum on the top, only the last number is divided.", "n", "The bar holds all of the top together."], ["A row with only + and − is done from left to right.", "a", "There is no part that is one amount already."], ["Brackets round only one number, such as (−3), change the answer.", "n", "They only show which number the minus belongs to."]];
const boAsn = level => asnQ({ cat:"bo-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASB, 4);
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it, check
   it. Medium: say why first. Spicy: make one, or explain one.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = {
  so:typeof soRead === "undefined" ? null : {
    sweet:[soRead, soSort, soPut, soArrow, soFar, soOpp, soCmp, soPick, soOrd, soWord],
    mild:[soWord, soArrow, soPut, soCmp, soFar, soGap, soOrd, soPick, soMis, soMake],
    medium:[soWhy, soTable, soPut, soPick, soOwe, soSix, soHalf, soOrd, soMis, soArrow],
    spicy:[soMake, soAsn, soPq, soPick, soFix, soHalf, soApart, soCount, soOrd, soClue] },
  ss:typeof ssSign === "undefined" ? null : {
    sweet:[ssAdd, ssSign, ssTiles, ssSub, ssRead, ssEnd, ssStory, ssUpDown, ssSame, ssMis],
    mild:[ssSign, ssAdd, ssSub, ssPatt, ssPairs, ssStory, ssMis, ssTab, ssMiss, ssSame],
    medium:[ssBig, ssBuild, ssMiss, ssMis, ssThree, ssBank, ssCalc, ssStart, ssPyr, ssBig],
    spicy:[ssMake, ssAsn, ssPyr, ssBuild, ssMagic, ssCards, ssLett, ssWhich, ssStart, ssThree] },
  md:typeof mdSay === "undefined" ? null : {
    sweet:[mdSay, mdGrp, mdArr, mdNeg, mdAdd, mdMark, mdDiv, mdRat, mdFam, mdSort],
    mild:[mdNeg, mdDiv, mdPatt, mdAsk, mdMiss, mdRat, mdChain, mdGrid, mdMis, mdFour],
    medium:[mdWhy, mdChain, mdMis, mdDiv, mdRate2, mdSrt, mdGrid, mdCalc, mdSame, mdMiss],
    spicy:[mdMake, mdAsn, mdZer, mdPyr, mdCards, mdLett, mdMany, mdMiss, mdPairs, mdMis] },
  bo:typeof boFirst === "undefined" ? null : {
    sweet:[boFirst, boVal, boTwo, boLine, boBar, boSto, boPut, boNeed, boMis, boRough],
    mild:[boFirst, boVal, boBar, boSto, boPut, boNeed, boKeys, boLine, boMis, boTwo],
    medium:[boPut, boVal, boRow, boSto, boCal, boMis, boNeed, boMean, boBar, boWrite],
    spicy:[boPut, boRev, boFit, boSlp, boMakeN, boAsn, boGreat, boMissN, boWrite, boRow] }
};
if(typeof mxPln === "function") PLANS_Q.mx = { sweet:[mxPln, mxSeq, mxRange], mild:[mxPln, mxMean, mxSub, mxRule, mxMoney], medium:[mxSub, mxPln, mxMoney, mxMean, mxEqn], spicy:[mxEqn, mxMean, mxSub, mxRule] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["so", "ss", "md", "mx", "bo", "so", "ss", "md", "mx", "bo"], mild:["so", "ss", "md", "mx", "bo", "so", "ss", "md", "mx", "bo"], medium:["ss", "so", "md", "mx", "bo", "ss", "so", "md", "mx", "bo"], spicy:["so", "ss", "md", "mx", "bo", "ss", "so", "md", "mx", "bo"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__ITQ_DEBUG__) console.error(e); } } return last; };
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
  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only = it.settled && it.only2 || it.only, keep = only ? [st[0]].concat(only.map(id => st.find(s => s.id === id)).filter(Boolean)) : st.filter(s => !(DROPS.has(s.id) || heldS(s)) || s.id === it.start || s.id === it.stop);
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
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\s*(.)/, (m, a, c) => upX(c))}`;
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
  if(s.t === "row") return markRow(it, s);
  if(s.t === "brk") return markBrk(it, s);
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
  if(s.t === "row") return rowHTML(it, s);
  if(s.t === "brk") return brkHTML(it, s);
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
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  Calc.sync(it); loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${["plot", "bd", "row", "brk"].includes(s.t) ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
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
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
  if(!isDone(s)){ if(s.t === "bd") bindBd(s); if(s.t === "row") bindRow(s); if(s.t === "brk") bindBrk(s); }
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
const EXTRA = new Set(["turn", "two", "last", "swap", "ord", "sm", "fam", "any", "wht", "nod", "oth", "frk", "chk", "one"]);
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
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "so-read":"Integers in words and pictures", "so-line":"Integers on a number line", "so-cmp":"Which is greater, and which is further from zero", "so-ord":"Putting integers in order", "so-clue":"Finding integers that fit", "so-mis":"Integers: explaining what is true",
  "ss-sign":"What each + and − is doing", "ss-add":"Adding integers", "ss-sub":"Subtracting integers", "ss-same":"Sums that are the same", "ss-miss":"The missing number in a sum", "ss-sto":"A number sentence for a story", "ss-make":"Making sums of your own", "ss-mis":"Adding and subtracting: explaining what is true",
  "md-grp":"Groups of a negative number", "md-neg":"Multiplying by a negative number", "md-div":"Dividing integers", "md-chn":"Several factors", "md-rat":"Rates that go up and down", "md-miss":"The missing number in × and ÷", "md-make":"Making products of your own", "md-mis":"Multiplying and dividing: explaining what is true",
  "bo-first":"What comes first", "bo-put":"Where the brackets go", "bo-need":"Brackets that are needed", "bo-bar":"The fraction bar", "bo-sto":"One line for a story", "bo-cal":"Estimating, and the calculator", "bo-make":"Making a number", "bo-mis":"Order of operations: explaining what is true",
  "mx-mean":"The mean of integers", "mx-sub":"Substituting integers", "mx-pln":"Integers on the number plane", "mx-rule":"Rules and tables with integers", "mx-money":"Profit, loss and difference"
};
const SUB = {
  so:"Ten questions about where an integer is: which side of zero, and how far. Then which is greater, and every integer that fits.",
  ss:"Ten questions about adding and subtracting integers: what each sign says, what happens on the number line, and the number sentence for a story.",
  md:"Ten questions about multiplying and dividing integers: groups, the opposite of groups, and undoing a multiplication.",
  bo:"Ten questions about the four operations with integers: what comes first, where the brackets go, and one line for a story.",
  mix:"Ten questions about all of it: size and order, adding and subtracting, multiplying and dividing, and the order of operations. Two of them use integers somewhere else."
};
const DESC = {
  so:{ sweet:"Read an integer from a picture. Which is greater, and which is further from zero? The model sits beside you.", mild:"Scales that don’t count in ones, five numbers to put in order, two clues, and a mistake to find.", medium:"Say why. Who owes more, three clues, and the integer halfway between two others.", spicy:"Make integers that fit, fix someone’s order, and decide what is always true." },
  ss:{ sweet:"Arrows and tiles. What does each sign say, where do you end up, and what does the story say?", mild:"Take out a negative number, follow a pattern, fill the gaps in a table, and find a mistake.", medium:"Larger numbers, a bank balance, and a number sentence that you write yourself.", spicy:"Make sums of your own, a square where every line matches, and the start of a story." },
  md:{ sweet:"Groups of a negative number, and the opposite of groups. The model sits beside you.", mild:"Patterns, missing numbers, three factors, and stories about now, later and ago.", medium:"The sign first and why. Then mistakes, larger numbers, and an estimate before the calculator.", spicy:"Make products of your own, decide what is always true, and explain why it has to be positive." },
  bo:{ sweet:"What comes first, what a pair of brackets changes, and what a fraction bar does.", mild:"Three operations, one line for a story, which brackets aren’t needed, and which keys to press.", medium:"Put the brackets in, write one line, estimate and then use the calculator.", spicy:"Two pairs of brackets, make a number, and work out what someone pressed." },
  mix:{ sweet:"Two from each quiz, and two about temperatures and points on the number plane.", mild:"Two from each quiz, and two about tables, rules and the mean.", medium:"Two from each quiz, and two about substituting, profit and loss.", spicy:"Two from each quiz, and two about rules and equations." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/=/g, " =");
const CALC_KEY = "mmt.integersQuiz.calc";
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
    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. Think about the sign first, then the size.", "warn"); return; }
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
    tool:CFG.tool, topic:"number", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__ITQ__ = { lineB, lineSpots, bkRead, bkV, bkT, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
