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
ENG.hf = (function(HOOK){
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
     HOW FAR, WHICH WAY?: settings
     ===================================================================== */
  const STORE = "mmt.howFarWhichWay.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"How far, which way?", 2:"Which is greater?", 3:"In order", 4:"What could it be?" };
  const SET0 = { tab:1, lev:"mix", line:"auto", what:true, tem:false };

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


  /* ================= relate/places.js: the places an integer can be, beside an upright line (the Integers series) =================
     After ints.js.  ICON[name](x, y, u) small drawings: boat, gull, kite, fish, diver, lift · placeS(sp, c, F, v, o) the sea, a thermometer, a building or money beside the line F (lineI);
     v where the mercury or the bar has got to; it fades as the line turns on its side · AO(c) how far from the line an arrow should sit, so that it clears the place */
  const ICON = {
    boat:(x, y, u) => `<path d="M${f1(x)} ${f1(y - .2 * u)}V${f1(y - 2.9 * u)}L${f1(x + 1.5 * u)} ${f1(y - .75 * u)}H${f1(x)}" fill="#fff" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f1(x - 1.7 * u)} ${f1(y - .4 * u)}H${f1(x + 1.7 * u)}Q${f1(x + 1.3 * u)} ${f1(y + .55 * u)} ${f1(x + .8 * u)} ${f1(y + .55 * u)}H${f1(x - .9 * u)}Q${f1(x - 1.4 * u)} ${f1(y + .5 * u)} ${f1(x - 1.7 * u)} ${f1(y - .4 * u)}Z" fill="#f97316" stroke="#7c2d12" stroke-width="1.8" stroke-linejoin="round"/>`,
    gull:(x, y, u) => `<path d="M${f1(x - 1.5 * u)} ${f1(y - .35 * u)}Q${f1(x - .8 * u)} ${f1(y - 1.15 * u)} ${f1(x)} ${f1(y)}Q${f1(x + .8 * u)} ${f1(y - 1.15 * u)} ${f1(x + 1.5 * u)} ${f1(y - .35 * u)}" fill="none" stroke="#334155" stroke-width="${f1(u * .28)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    kite:(x, y, u) => `<path d="M${f1(x)} ${f1(y - 1.3 * u)}L${f1(x + .9 * u)} ${f1(y)}L${f1(x)} ${f1(y + 1.1 * u)}L${f1(x - .9 * u)} ${f1(y)}Z" fill="#fb7185" stroke="#9f1239" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f1(x)} ${f1(y - 1.3 * u)}V${f1(y + 1.1 * u)}M${f1(x - .9 * u)} ${f1(y)}H${f1(x + .9 * u)}" stroke="#9f1239" stroke-width="1.4"/>`,
    fish:(x, y, u) => `<path d="M${f1(x - 1.5 * u)} ${f1(y)}Q${f1(x - .5 * u)} ${f1(y - .95 * u)} ${f1(x + .7 * u)} ${f1(y)}L${f1(x + 1.5 * u)} ${f1(y - .65 * u)}V${f1(y + .65 * u)}L${f1(x + .7 * u)} ${f1(y)}Q${f1(x - .5 * u)} ${f1(y + .95 * u)} ${f1(x - 1.5 * u)} ${f1(y)}Z" fill="#fdba74" stroke="#9a3412" stroke-width="1.8" stroke-linejoin="round"/><circle cx="${f1(x - .85 * u)}" cy="${f1(y - .12 * u)}" r="${f1(u * .13)}" fill="#431407"/>`,
    diver:(x, y, u) => `<g stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M${f1(x + .35 * u)} ${f1(y)}L${f1(x + 1.5 * u)} ${f1(y - .3 * u)}L${f1(x + 2 * u)} ${f1(y - .75 * u)}M${f1(x + .35 * u)} ${f1(y + .15 * u)}L${f1(x + 1.5 * u)} ${f1(y + .4 * u)}L${f1(x + 2.1 * u)} ${f1(y + .3 * u)}" fill="none" stroke="#1e293b" stroke-width="${f1(u * .34)}"/><rect x="${f1(x - .75 * u)}" y="${f1(y - .72 * u)}" width="${f1(1.15 * u)}" height="${f1(.42 * u)}" rx="${f1(.2 * u)}" fill="#facc15"/><rect x="${f1(x - .8 * u)}" y="${f1(y - .36 * u)}" width="${f1(1.4 * u)}" height="${f1(.72 * u)}" rx="${f1(.34 * u)}" fill="#334155"/><circle cx="${f1(x - 1.2 * u)}" cy="${f1(y - .06 * u)}" r="${f1(.5 * u)}" fill="#fcd9b6"/><rect x="${f1(x - 1.72 * u)}" y="${f1(y - .28 * u)}" width="${f1(.6 * u)}" height="${f1(.36 * u)}" rx="${f1(.1 * u)}" fill="#7dd3fc"/></g>`,
    lift:(x, y, u) => `<rect x="${f1(x - .95 * u)}" y="${f1(y - .8 * u)}" width="${f1(1.9 * u)}" height="${f1(1.6 * u)}" rx="${f1(.16 * u)}" fill="#fde68a" stroke="#92400e" stroke-width="2"/><path d="M${f1(x)} ${f1(y - .8 * u)}V${f1(y + .8 * u)}" stroke="#92400e" stroke-width="1.8"/>`
  };
  /* c the situation, v where the mercury or the bar has got to. It belongs to the upright line, and fades as the line turns */
  function placeS(sp, c, F, v, o){
    const u = G.u, op = (o == null ? 1 : o) * (1 - seg(F.t, 0, .35)); if(op <= .01 || !["sea", "temp", "lift", "bank"].includes(c)) return; const top = F.P(F.b)[1] - u * .5, bot = F.P(F.a)[1] + u * .5, y0 = F.Z[1], xl = Math.max(F.box.x + 1, F.Z[0] - u * 9.5), xr = Math.min(F.box.x + F.box.w - 1, F.Z[0] + u * 4.6), W = xr - xl; let s = "";
    if(c === "sea"){ const n = Math.max(3, Math.round(W / (u * 2.4))), w = W / n; let d = `M${f1(xl)} ${f1(y0)}`; for(let i = 0; i < n; i++) d += `q${f1(w / 4)} ${f1(-u * .3)} ${f1(w / 2)} 0t${f1(w / 2)} 0`; s = `<rect x="${f1(xl)}" y="${f1(top)}" width="${f1(W)}" height="${f1(y0 - top)}" rx="${f1(u * .5)}" fill="#f0f9ff"/><rect x="${f1(xl)}" y="${f1(y0)}" width="${f1(W)}" height="${f1(bot - y0)}" rx="${f1(u * .5)}" fill="#bfe3f7"/><rect x="${f1(xl)}" y="${f1(y0 - u * .6)}" width="${f1(W)}" height="${f1(u * .6)}" fill="#f0f9ff"/><rect x="${f1(xl)}" y="${f1(y0)}" width="${f1(W)}" height="${f1(u * .6)}" fill="#bfe3f7"/><path d="${d}" fill="none" stroke="#0284c7" stroke-width="2.6"/>`; }
    if(c === "temp"){ const w = u * .95, x = F.Z[0] - u * 1.35, ty = F.P(F.b)[1] - u * .3, by = F.P(F.a)[1] + u * .35, m = F.P(clamp(v == null ? 0 : v, F.a, F.b))[1], cl = v > 0 ? "#dc2626" : "#2563eb"; s = `<rect x="${f1(x - w / 2)}" y="${f1(ty)}" width="${f1(w)}" height="${f1(by - ty)}" rx="${f1(w / 2)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/>${v == null ? "" : `<rect x="${f1(x - w * .24)}" y="${f1(m)}" width="${f1(w * .48)}" height="${f1(Math.max(0, by - m - w * .3))}" rx="${f1(w * .2)}" fill="${cl}"/>`}`; }
    if(c === "lift"){ const w = Math.min(u * 6.4, F.Z[0] - F.box.x - u * 1.4), x = F.Z[0] - u * 1.2 - w; for(let i = Math.max(F.a, -6); i < Math.min(F.b, 10); i++){ const a = F.P(i + .5)[1], z = F.P(i - .5)[1]; s += `<rect x="${f1(x)}" y="${f1(a)}" width="${f1(w)}" height="${f1(z - a)}" fill="${i < 0 ? "#e7d9c9" : i ? "#eef2ff" : "#fef9c3"}" stroke="#cbd5e1" stroke-width="1.2"/>`; } s += `<path d="M${f1(x - u * .8)} ${f1(F.P(-.5)[1])}H${f1(x + w)}" stroke="#92400e" stroke-width="3"/>`; }
    if(c === "bank" && v){ const w = u * 1.5, x = F.Z[0] - u * 2.2, y = F.P(v)[1]; s = `<rect x="${f1(x)}" y="${f1(Math.min(y, y0))}" width="${f1(w)}" height="${f1(absI(y - y0))}" rx="4" fill="${v > 0 ? "#bbf7d0" : "#fecaca"}" stroke="${v > 0 ? "#16a34a" : "#dc2626"}" stroke-width="2"/>`; }
    if(s) sp.push(rawS("pl", s, { z:0, o:op }));
  }
  const AO = c => c === "temp" ? 2.5 : c === "bank" ? 3.2 : 1.35;   // how far from the line the arrow of the size sits


  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const NAMES = ["Ana", "Ben", "Cleo", "Dan", "Ella", "Finn", "Grace", "Hugo", "Isla", "Jack", "Kiri", "Leo", "Mia", "Noah", "Omar", "Priya"];
  const two = L => { const a = pick(L); let b; do b = pick(L); while(b === a); return [a, b]; };

  /* ---------------- tab 1: things that are above and below ---------------- */
  /* c the situation, w a thing in it, s its sign, r how far it may be */
  const THINGS = [
    { c:"sea", s:-1, w:"A diver", ic:"diver", r:[3, 9] }, { c:"sea", s:-1, w:"A fish", ic:"fish", r:[2, 9] }, { c:"sea", s:1, w:"A gull", ic:"gull", r:[2, 9] }, { c:"sea", s:1, w:"A kite", ic:"kite", r:[4, 9] },
    { c:"temp", s:-1, w:"A mountain town at dawn", r:[2, 9] }, { c:"temp", s:-1, w:"A tray of ice cream", r:[3, 9] }, { c:"temp", s:1, w:"A fridge", r:[2, 5] }, { c:"temp", s:1, w:"A garden at breakfast time", r:[5, 9] },
    { c:"lift", s:-1, w:"The lift", r:[2, 5] }, { c:"lift", s:1, w:"The lift", r:[2, 8] }
  ];
  /* sentences to turn into one integer: [situation, sign, sentence, from, to, step] */
  const SAYS = [
    ["temp", -1, n => `It is ${plU(n, "degree", "degrees")} colder than freezing point, 0°C.`, 2, 14], ["temp", 1, n => `It is ${plU(n, "degree", "degrees")} above zero.`, 3, 18],
    ["sea", -1, n => `A diver is ${n}\u00a0m under the surface of the sea.`, 5, 18], ["sea", 1, n => `A lookout is ${n}\u00a0m above sea level.`, 4, 18],
    ["lift", -1, n => `A car park is ${plU(n, "floor", "floors")} below the ground floor.`, 2, 5], ["lift", 1, n => `A shop is ${plU(n, "floor", "floors")} above the ground floor.`, 2, 9],
    ["bank", -1, (n, w) => `${w} owes $${n} and has no money.`, 4, 18], ["bank", 1, (n, w) => `${w} has $${n} and owes nothing.`, 4, 18],
    ["golf", -1, (n, w) => `${w} finished ${n} under par.`, 2, 8], ["golf", 1, (n, w) => `${w} finished ${n} over par.`, 2, 12],
    ["time", -1, n => `The engines start ${plU(n, "second", "seconds")} before lift-off.`, 3, 15], ["time", 1, n => `The first photo is taken ${plU(n, "second", "seconds")} after lift-off.`, 4, 18]
  ];
  const ZEROS = [["lift", () => "The lift is at the ground floor."], ["sea", () => "A boat floats at sea level."], ["bank", w => `${w} has no money and owes nothing.`], ["golf", w => `${w} finished level with par.`]];
  function mk1(l){
    const read = () => { const i = rnd(0, THINGS.length - 1), z = THINGS[i]; return { kind:"read", i, v:z.s * rnd(...z.r) }; };
    const word = () => { const i = Math.random() < .65 ? 2 * rnd(0, 5) : 2 * rnd(0, 5) + 1, z = SAYS[i]; return { kind:"word", i, v:z[1] * rnd(z[3], z[4]), w:pick(NAMES) }; };
    const zero = () => ({ kind:"zero", i:rnd(0, ZEROS.length - 1), w:pick(NAMES), v:0 });
    const scale = () => { for(;;){ const st = pick([2, 5, 10, 20, 25, 50, 100]), k = rnd(3, 6), m = rnd(3, 9) * (Math.random() < .75 ? -1 : 1); if(st !== k && absI(m) !== k && absI(m) !== st) return { kind:"scale", st, k, v:m * st }; } };
    const six = () => ({ kind:"six", n:rnd(3, 12) }), apart = () => ({ kind:"apart", D:2 * rnd(3, 15) });
    const gap = () => { const a = -rnd(2, 12), b = rnd(2, 12); return a + b === 0 ? { kind:"gap", a:a - 1, b } : { kind:"gap", a, b }; }, gapN = () => { const b = -rnd(2, 8), a = b - rnd(3, 9); return { kind:"gap", a, b }; };
    const half = () => { for(;;){ const a = -rnd(3, 14), b = rnd(-2, 12), m = (a + b) / 2; if(isInt(m) && b - a >= 6 && m !== 0 && b !== 0) return { kind:"half", a, b }; } };
    return { sweet:[read, read, read], mild:[word, word, word, zero], med:[scale, scale, six, gap], spicy:[apart, gapN, half, half] }[l];
  }
  /* ---------------- tab 2: two at a time ---------------- */
  const OWE = { bank:{ q:"Who owes more?", q2:"Whose balance is greater?", st:5, r:[2, 16], say:(w, v) => `${w} owes $${absI(v)}.`, far:"owes more", gr:"has the greater balance" }, sea:{ q:"Who is deeper?", q2:"Whose height is greater?", st:1, r:[4, 38], say:(w, v) => `${w} is ${absI(v)}\u00a0m below sea level.`, far:"is deeper", gr:"has the greater height" }, golf:{ q:"Who is further under par?", q2:"Whose score is greater?", st:1, r:[2, 12], say:(w, v) => `${w} is ${absI(v)} under par.`, far:"is further under par", gr:"has the greater score" } };
  function mk2(l){
    const mixS = (a, b) => Math.random() < .5 ? [a, b] : [b, a], cmp = (f, x) => () => { const [a, b] = f(), z = mixS(a, b); return Object.assign({ kind:"cmp", a:z[0], b:z[1] }, x ? x() : {}); };
    const ctx = L => () => ({ c:pick(L) }), opp = cmp(() => { const b = rnd(2, 9); let a; do a = rnd(1, 9); while(a === b); return [-a, b]; }, ctx(["temp", "sea"])), pos = cmp(() => { const a = rnd(1, 5); return [a, a + rnd(2, 5)]; }, ctx(["temp", "sea"])), negS = cmp(() => { const a = rnd(1, 5); return [-a, -a - rnd(2, 5)]; }, ctx(["temp", "sea"]));
    const neg = cmp(() => { const a = rnd(2, 12); return [-a, -a - rnd(1, 8)]; }, () => Math.random() < .4 ? { c:pick(["temp", "sea", "bank"]) } : {}), zr = cmp(() => [0, -rnd(2, 15)]), sgnC = cmp(() => { const a = rnd(3, 15); let b; do b = rnd(1, 15); while(b === a); return [-a, b]; });
    const close = cmp(() => { const a = rnd(12, 98); return [-a, -a - 1]; }), dig = cmp(() => { const t = rnd(2, 9), n = pick([rnd(10, 19), 10 * t + rnd(0, 9)]); return [-t, -n]; }), three = cmp(() => { const a = 10 * rnd(1, 8) + rnd(1, 9); return [-a, -(100 + rnd(1, 40))]; }), opps = cmp(() => { const a = rnd(3, 40); return [a, -a]; });
    const owe = () => { const c = pick(["bank", "sea", "golf"]), O_ = OWE[c], a = rnd(...O_.r); let b; do b = rnd(...O_.r); while(b === a); return { kind:"owe", c, a:-a * O_.st, b:-b * O_.st, w:two(NAMES) }; };
    const chain = () => { for(;;){ const L = [-rnd(6, 25), -rnd(1, 9), rnd(1, 20)]; if(L[0] < L[1] - 1 && L[2] !== -L[1] && L[2] !== -L[0]) return { kind:"chain", L, up:Math.random() < .5 }; } }, pq = () => { const L = pick([[-8, -3], [-6, 4], [2, 7], [-3, 8], [-9, -5]]); return { kind:"pq", a:L[0], b:L[1] }; };
    return { sweet:[opp, opp, pos, negS], mild:[neg, neg, zr, sgnC, neg], med:[dig, close, owe, three, opps], spicy:[chain, pq, owe, chain, pq] }[l];
  }
  /* ---------------- tab 3: cards for the line ---------------- */
  function mk3(l){
    const draw_ = (n, lo, hi, gap, negs, must) => { for(let t = 0; t < 900; t++){ const L = must ? must.slice() : []; for(let i = 0; i < 60 && L.length < n; i++){ const v = rnd(lo, hi); if(L.every(x => absI(x - v) >= gap)) L.push(v); } if(L.length === n && L.filter(x => x < 0).length === negs && new Set(L.map(absI)).size >= n - 1) return shuffle(L); } return [-7, 3, -2, 6]; };
    const S1 = () => ({ kind:"ord", L:draw_(4, -9, 9, 2, 2), r:[-10, 10], K:pick([5, 10]), c:Math.random() < .7 ? "temp" : "sea" }), M1 = () => ({ kind:"ord", L:draw_(5, -18, 18, 3, 3), r:[-20, 20], K:10 });
    const D1 = () => { const s = pick([5, 10]), L = draw_(5, -19, 19, 2, 3).map(x => x * s); return { kind:"ord", L, r:[-20 * s, 20 * s], K:10 * s }; }, D2 = () => { const a = rnd(3, 9); return { kind:"ord", L:draw_(5, -98, 98, 12, 3, [-a, -(10 * a + rnd(0, 9))]), r:[-100, 100], K:50 }; };
    const X1 = () => { const h = pick([100, 200, 300]), d = rnd(1, 5); return { kind:"ord", L:draw_(6, -h - 90, h + 90, Math.round(h * .16), 4, [-h - d, -h + d]).slice(), r:[-h - 100, h + 100], K:h, tight:true }; }, X2 = () => { let L; do L = draw_(6, -12, 12, 1, 3); while(L.includes(0) || L.filter(x => x > 0).length !== 3); return { kind:"fix", L:fixL(L), r:[-12, 12], w:pick(NAMES) }; };
    return { sweet:[S1], mild:[M1], med:[D1, D2], spicy:[X1, X2] }[l];
  }
  /* the order someone gets who looks only at the size of the negatives */
  const fixL = L => { const N = L.filter(x => x < 0).sort((a, b) => b - a), P = L.filter(x => x >= 0).sort((a, b) => a - b); return N.concat(P); };
  /* ---------------- tab 4: clues, and always, sometimes or never ---------------- */
  /* a clue is [kind, number]. t: how it is said, ok: what fits */
  const CLUE = {
    gt:{ t:n => `greater than ${IN(n)}`, ok:(x, n) => x > n }, lt:{ t:n => `less than ${IN(n)}`, ok:(x, n) => x < n },
    cl:{ t:n => `closer to zero than ${IN(n)}`, ok:(x, n) => absI(x) < absI(n) }, fa:{ t:n => `further from zero than ${IN(n)}`, ok:(x, n) => absI(x) > absI(n) },
    neg:{ t:() => "negative", ok:x => x < 0 }, pos:{ t:() => "positive", ok:x => x > 0 },
    og:{ t:n => `Its opposite is greater than ${IN(n)}`, ok:(x, n) => -x > n, full:1 }, ol:{ t:n => `Its opposite is less than ${IN(n)}`, ok:(x, n) => -x < n, full:1 },
    at:{ t:n => `${IN(n)} from zero`, ok:(x, n) => absI(x) === n }
  };
  const clueS = ([k, n]) => CLUE[k].full ? CLUE[k].t(n) + "." : `It is ${CLUE[k].t(n)}.`, clueOk = (x, C) => C.every(([k, n]) => CLUE[k].ok(x, n)), fitsC = (C, M) => { const L = []; for(let x = -(M || 60); x <= (M || 60); x++) if(clueOk(x, C)) L.push(x); return L; };
  function mk4(l){
    const cl = (f, lo, hi, x) => () => { for(let i = 0; i < 400; i++){ const C = f(), F = fitsC(C); if(F.length >= lo && F.length <= hi && F[0] > -12 && F[F.length - 1] < 12 && C.every((c, j) => fitsC(C.filter((_, i2) => i2 !== j)).length > F.length) && (!x || x(F))) return { kind:"clue", C }; } return { kind:"clue", C:[["gt", -4], ["lt", 3]] }; };
    const asn = L => () => ({ kind:"asn", i:pick(L) }), hasN = F => F[0] < 0;
    const a1 = cl(() => [["gt", -rnd(3, 7)], ["neg", 0]], 2, 5), a2 = cl(() => [["gt", -rnd(2, 6)], ["lt", rnd(1, 5)]], 3, 6), b1 = cl(() => [["gt", -rnd(4, 11)], ["lt", rnd(-3, 4)]], 2, 7, hasN), b2 = cl(() => [["cl", rnd(3, 6) * pick([1, -1])], ["lt", rnd(-2, 1)]], 2, 5);
    const c1 = cl(() => [["gt", -rnd(4, 9)], ["cl", rnd(3, 6) * pick([1, -1])], ["neg", 0]], 2, 4), c2 = cl(() => [["gt", -rnd(5, 11)], ["fa", rnd(2, 5) * pick([1, -1])], ["lt", rnd(0, 3)]], 2, 5), c3 = cl(() => [["lt", rnd(-6, -2)], ["cl", -rnd(6, 11)]], 2, 5);
    const d1 = cl(() => [["og", rnd(1, 5)], ["gt", -rnd(5, 11)]], 2, 6), d2 = cl(() => [["og", rnd(-3, 2)], ["ol", rnd(3, 8)], ["fa", rnd(1, 3)]], 2, 6), d3 = cl(() => [["ol", rnd(1, 6)], ["cl", rnd(4, 8) * pick([1, -1])], ["lt", rnd(1, 5)]], 3, 7);
    return { sweet:[a1, a2, a1, asn([0, 1])], mild:[b1, b2, b1, asn([2, 3])], med:[c1, c2, c3, asn([4, 5, 6])], spicy:[d1, d2, d3, asn([7, 8, 9, 10, 11])] }[l];
  }
  /* statements. n how many integers it talks about; ok is it true for these; y / z an example that makes it true / false; a the answer; why */
  const OP = "opposite", ASN = [
    { h:"A positive integer is greater than a negative integer.", n:2, nm:["The positive one", "The negative one"], sg:[1, -1], ok:(p, q) => p > q, a:"a", y:[4, -7], why:"Every positive integer is greater than zero, and every negative integer is less than zero." },
    { h:"A negative integer is greater than zero.", n:1, nm:["The integer"], sg:[-1], ok:p => p > 0, a:"n", z:[-3], why:"Negative integers are all on the other side of zero, where numbers are less than zero." },
    { h:`The ${OP} of an integer is negative.`, n:1, nm:["The integer"], ok:p => -p < 0, a:"s", y:[5], z:[-5], why:`True for a positive integer. But the ${OP} of ${IN(-5)} is 5.` },
    { h:`An integer and its ${OP} are the same distance from zero.`, n:1, nm:["The integer"], ok:() => true, a:"a", y:[-6], why:"That is what makes them opposites: the same size, the other way." },
    { h:"The integer that is further from zero is the greater one.", n:2, nm:["Further from zero", "Closer to zero"], ok:(p, q) => p > q, dom:(p, q) => absI(p) > absI(q), a:"s", y:[8, 3], z:[-8, 3], why:"True when the further one is positive. When it is negative, it is the lesser one." },
    { h:`An integer is greater than its ${OP}.`, n:1, nm:["The integer"], ok:p => p > -p, a:"s", y:[5], z:[-5], why:`True for positive integers. ${IN(-5)} is less than 5, and 0 is its own ${OP}.` },
    { h:"Of two negative integers, the one closer to zero is greater.", n:2, nm:["Closer to zero", "Further from zero"], sg:[-1, -1], ok:(p, q) => p > q, dom:(p, q) => absI(p) < absI(q), a:"a", y:[-3, -8], why:"Every step away from zero, in the negative direction, is one less." },
    { h:`If one integer is less than another, its ${OP} is less than the other one’s ${OP}.`, n:2, nm:["The lesser one", "The greater one"], opp:1, ok:(p, q) => -p < -q, dom:(p, q) => p < q, a:"n", z:[-3, 8], why:"Going to the other side of zero turns the order round, every time." },
    { h:`The distance between an integer and its ${OP} is an even number.`, n:1, nm:["The integer"], ok:() => true, a:"a", y:[-5], dist:1, why:"It is the same size twice: once to zero, and the same again." },
    { h:"There is an integer between two different integers.", n:2, nm:["One", "The other"], ok:(p, q) => absI(p - q) > 1, dom:(p, q) => p !== q, a:"s", y:[-3, 1], z:[-3, -2], why:`Not when they are neighbours, such as ${IN(-3)} and ${IN(-2)}.` },
    { h:`An integer is equal to its ${OP}.`, n:1, nm:["The integer"], ok:p => p === 0, a:"s", y:[0], z:[4], why:"True for one integer only: 0." },
    { h:"Two integers that are the same distance from zero are equal.", n:2, nm:["One", "The other"], ok:(p, q) => p === q, dom:(p, q) => absI(p) === absI(q), pair:1, a:"s", y:[6, 6], z:[6, -6], why:`${IN(6)} and ${IN(-6)} are the same distance from zero, but they aren’t equal.` }
  ];
  const ASW = { a:"Always true", s:"Sometimes true", n:"Never true" };

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"read", i:0, v:-7 }, mild:{ kind:"word", i:6, v:-15, w:"Mia" }, med:{ kind:"scale", st:5, k:4, v:-35 }, spicy:{ kind:"apart", D:14 } },
    2:{ sweet:{ kind:"cmp", a:-6, b:4, c:"temp" }, mild:{ kind:"cmp", a:-8, b:-3 }, med:{ kind:"owe", c:"bank", a:-50, b:-20, w:["Ana", "Ben"] }, spicy:{ kind:"pq", a:-8, b:-3 } },
    3:{ sweet:{ kind:"ord", L:[3, -6, 7, -2], r:[-10, 10], K:5, c:"temp" }, mild:{ kind:"ord", L:[-12, 9, -3, 15, -16], r:[-20, 20], K:10 }, med:{ kind:"ord", L:[-7, 40, -75, 18, -32], r:[-100, 100], K:50 }, spicy:{ kind:"fix", L:[-2, -5, -9, 1, 4, 7], r:[-12, 12], w:"Leo" } },
    4:{ sweet:{ kind:"clue", C:[["gt", -5], ["neg", 0]] }, mild:{ kind:"clue", C:[["gt", -6], ["lt", 2]] }, med:{ kind:"clue", C:[["gt", -8], ["cl", 4], ["neg", 0]] }, spicy:{ kind:"asn", i:7 } }
  };
  function atLev(t, l, i){
    if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet";
    const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l))();
    return Object.assign({ tab:t, l }, q);
  }
  const kindOf = q => q.kind + (q.kind === "asn" ? q.i : "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(kindOf(q) !== lastK) break; } lastK = kindOf(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 1 ? "sweet" : "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.i, q.v, q.a, q.b, q.c, q.st, q.k, q.n, q.D, q.L, q.C, q.w]);
  const okQ = () => ({ ok:true, msg:"" });
  /* ?stage=3: integers on a number line (Stage 3). Comparing with < and > and everything after it is Stage 4 */
  const ST3 = false;
  const outcomeOf = q => ST3 && q && (q.tab === 1 || q.tab === 3) && ["sweet", "mild"].includes(q.l) ? ["MA3-RN-01", "Applies an understanding of place value and the role of zero to represent the properties of numbers", false] : ["MA4-INT-C-01", "Compares, orders and calculates with integers to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  const upNow = q => { const s = S.set.line; if(s === "up") return true; if(s === "flat") return false; return q.l === "sweet" || q.kind === "read" || (q.kind === "word" || q.kind === "zero") && q.c !== "time" && q.c !== "golf"; };
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "read"){ const z = THINGS[q.i]; Object.assign(R, { c:z.c, C:CTX[z.c], z, r:q.own ? symR(absI(q.v)) : [-10, 10], nm:z.w }); }
    if(K === "word"){ const z = SAYS[q.i]; Object.assign(R, { c:z[0], C:CTX[z[0]], say:z[2](absI(q.v), q.w), r:[-20, 20], back:n => SAYS[q.i ^ 1][2](n, q.w) }); }
    if(K === "zero"){ const z = ZEROS[q.i]; Object.assign(R, { c:z[0], C:CTX[z[0]], say:z[1](q.w), r:[-10, 10] }); }
    if(K === "own1"){ Object.assign(R, { r:symR(Math.max(absI(q.v), 5)) }); }
    if(K === "scale"){ const m = Math.max(q.k, absI(q.v / q.st)); Object.assign(R, { r:[-q.st * Math.max(10, m + 1), q.st * Math.max(10, m + 1)], m:q.v / q.st, K:q.k * q.st }); }
    if(K === "six") R.r = symR(Math.max(8, q.n)); if(K === "apart"){ R.h = q.D / 2; R.r = symR(Math.max(8, Math.min(q.D, R.h + 3))); }
    if(K === "gap" || K === "half"){ R.r = symR(Math.max(absI(q.a), absI(q.b), 8)); R.d = q.b - q.a; R.m = (q.a + q.b) / 2; }
    if(K === "cmp" || K === "owe" || K === "pq"){ const { a, b } = q; Object.assign(R, { C:q.c ? CTX[q.c] : null, r:K === "pq" ? [-10, 10] : symR(Math.max(absI(a), absI(b), 8)), gr:a > b ? "A" : a < b ? "B" : "", far:absI(a) > absI(b) ? "A" : absI(a) < absI(b) ? "B" : "", lo:Math.min(a, b), hi:Math.max(a, b) }); const w = R.r[1] - R.r[0], d = absI(a - b); if(K !== "pq" && d / w < .035 && a * b > 0){ const p = Math.max(5, d + 3); R.zr = [R.lo - p, R.hi + p]; } }
    if(K === "chain") R.r = symR(Math.max(...q.L.map(absI)));
    if(K === "ord" || K === "fix"){ const o = q.L.slice().sort((a, b) => a - b); let p = null; for(let i = 1; i < o.length; i++) if(o[i] < 0 && (!p || o[i] - o[i - 1] < p[1] - p[0])) p = [o[i - 1], o[i]]; Object.assign(R, { o, p, r:q.r, C:q.c ? CTX[q.c] : null, ne:o.filter(x => x < 0) }); }
    if(K === "clue"){ const F = fitsC(q.C); Object.assign(R, { F, r:[-12, 12], ok:x => clueOk(x, q.C) }); }
    if(K === "asn") Object.assign(R, { s:ASN[q.i], r:q.i === 9 ? [-6, 6] : [-10, 10] });
    R.up = R.C && R.C.flat && S.set.line !== "up" ? false : upNow(Object.assign({ c:R.c }, q)); return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["way", "far", "opp", "num", "who", "tot", "mid", "gr", "flip", "close", "swap", "even"];
  const STEPS = { read:stepsRead, word:stepsWord, zero:stepsZero, own1:stepsOwn1, scale:stepsScale, six:stepsSix, apart:stepsApart, gap:stepsGap, half:stepsHalf, cmp:stepsCmp, owe:stepsOwe, chain:stepsChain, pq:stepsPq, ord:stepsOrd, fix:stepsFix, clue:stepsClue, asn:stepsAsn };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^No\b/.test(plain(String(z[1]).replace(/<[^>]+>/g, ""))) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); add(id, t, tip, o); }, q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  const HL = (a, b, c) => `<span class="nw">${vs(a)} ${LTGT(a, b)} ${vs(b)}${c == null ? "" : ` ${LTGT(b, c)} ${vs(c)}`}</span>`, HS = (a, s, b) => `<span class="nw">${vs(a)} ${s} ${vs(b)}</span>`;
  const awayW = (R, v) => R.up ? v < 0 ? "down from" : "up from" : v < 0 ? "to the left of" : "to the right of";
  const lowF = s => s.charAt(0).toLowerCase() + s.slice(1), dirW = R => R.up ? ["up", "down"] : ["to the right", "to the left"], furth = R => R.up ? "further up" : "further to the right";
  const MAG = `The size is also called the <b>magnitude</b>.`;
  const turnStep = (add, R, set) => { if(R.up && set.line === "auto") add("turn", "Turn the line on its side", "Up becomes right, and down becomes left.", { dur:2000, say:"Up turned into <b>right</b>, and down turned into <b>left</b>. Every number is still just as far from zero." }); };
  const liveS = (tip, o) => liveD(Object.assign({}, o));

  /* ---------------- tab 1 ---------------- */
  /* the opposite: the same size, the other way */
  function oppQ(v, C){ const n = absI(v), o = -v; return askD(`What is the opposite of ${IN(v)}?`, [[IN(o), Yes(`the same size, ${n}, but the other way from zero.`)], [IN(0), `Zero is in the middle. Keep going, just as far again.`], [IN(v < 0 ? 2 * n : -2 * n), `That is ${2 * n} from zero. An opposite is the same distance from zero.`]], { ms:1700 }); }
  const oppW = v => [LINE(`<span class="nw">${vs(-absI(v))} and ${absI(v)}</span>`), SENT("are <b>opposites</b>: the same size, on different sides of zero.")];
  function temMinus(add, q, R, nm){ const v = R.vv, C = R.C, n = absI(v); if(v >= 0 || !["temp", "sea", "lift"].includes(R.c)) return; const half = C.size(n) + " " + lowF(C.dn), wr = R.c === "temp" ? `${C.f(v)} below zero` : R.c === "sea" ? `${C.f(v)} below sea level` : `${IN(v)} floors below the ground floor`; add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone writes “${wr}”. What went wrong?`, [["It says “below” twice", Yes(`the minus sign already says “below”. Write ${C.f(v)}, or ${half}.`)], ["Nothing. It is right", "What does the minus sign say? And what does “below” say?"], ["The number should be bigger", `The size is right: ${C.size(n)} from ${C.zero}.`]]) }); }
  function stepsRead(add, q, R, set){
    const { C, nm } = R, v = q.v, n = absI(v), ne = v < 0; R.vv = v;
    add("way", "Which way?", `Zero is ${C.zero}.`, { ask:askD(`Which way from ${C.z2}?`, [[ne ? C.dn : C.up, Yes(`it is ${lowF(ne ? C.dn : C.up)}.`)], [ne ? C.up : C.dn, `Find zero first: ${C.zero}.`]], { ms:700 }) });
    add("far", "How far?", `Count the marks from zero. Each one is 1 ${C.u1}.`, { ask:askD("How far from zero?", [[C.size(n), Yes(`${n === 1 ? "one mark" : `${n} marks`} from zero.`)], [C.size(n + 1), "Zero is where you start, so don’t count it. The first mark after zero is 1."], [`<span class="nw">${plain(C.ft(-n))}</span>`, `“How far” is a size, and a size is never negative. The minus sign says which way.`]].map(z => z), { ms:1500 }), w:[SENT(`${ne ? C.dn : C.up}: that is the <b>direction</b>.`), SENT(`${C.size(n)} from zero: that is the <b>size</b>.`, { gate:"far" })] });
    add("wr", "One number for both", "A minus sign says below zero.", { ask:askD("Write it as one number.", [[C.f(v), Yes(ne ? `the minus sign says ${lowF(C.dn)}, and ${n} is how far.` : `there is no minus sign, so it is ${lowF(C.up)}.`)], [C.f(-v), ne ? `That is ${C.size(n)} ${lowF(C.up)}. How do we say “below”?` : `The minus sign would say ${lowF(C.dn)}.`], [C.f(0), `That is ${C.zero}.`]]), w:[LINE(C.f(v), { ans:true, gate:"wr" })] });
    turnStep(add, R, set);
    add("opp", "The opposite", "Go over zero, and just as far again.", { ask:oppQ(v, C), w:oppW(v).map(x => Object.assign(x, { gate:"opp" })) });
    add("two", "Direction and size", "", { say:`Every integer has a <b>direction</b> from zero and a <b>size</b>. ${MAG}`, w:[SENT(MAG)] });
    if(set.tem) temMinus(add, q, R, nm);
    add("live", "Explore", "Drag the pointer. Can you do the challenge?", liveS());
  }
  function stepsWord(add, q, R, set){
    const { C } = R, v = q.v, n = absI(v), ne = v < 0; R.vv = v;
    add("wr", "Write the integer", `Zero is ${C.zero}. Which side is this on?`, { ask:askD("Which integer is it?", [[IN(v), Yes(`${C.size(n)} ${lowF(ne ? C.dn : C.up).replace("money to spend", "to spend").replace("money owed", "owed")}.`)], [IN(-v), ne ? `${n} would mean this: ${lowW(R.back(n))}` : `The minus sign would mean this: ${lowW(R.back(n))}`], [IN(0), `0 is ${C.zero}.`]]), w:[SENT(R.say), LINE(C.f(v), { ans:true, gate:"wr" })] });
    add("put", "Put it on the line", "Drag the pointer to where it belongs.", { dur:700, hands:true, sideKey:"put", side:() => putCard() });
    add("in", "There it is", "", { dur:1200, say:`${C.f(v)} is ${n} ${awayW(R, v)} zero.`, w:[SENT(`Direction: ${ne ? "negative" : "positive"}. Size: ${n}.`)] });
    add("opp", "The opposite", "The same size, the other way.", { ask:askD(`What would the opposite, ${IN(-v)}, mean?`, [[R.back(n), Yes(`the same size, ${n}, but the other way from zero.`)], [R.say, `That is ${IN(v)}. The opposite is on the other side of zero.`], [ZERO_W[R.c](q.w), "That is zero. The opposite is just as far from zero as we are now."]], { ms:1700 }), w:oppW(v).map(x => Object.assign(x, { gate:"opp" })) });
    if(set.tem) temMinus(add, q, R);
    add("live", "Explore", "Drag the pointer. Can you do the challenge?", liveS());
  }
  const lowW = s => s.replace(/^It is/, "it is").replace(/^(A|The) /, (m, a) => a.toLowerCase() + " ");
  const ZERO_W = { temp:() => "It is exactly 0°C.", sea:() => "Someone is at the surface of the sea.", lift:() => "It is at the ground floor.", bank:w => `${w} has no money and owes nothing.`, golf:w => `${w} finished level with par.`, time:() => "It happens at lift-off." };
  function stepsZero(add, q, R, set){
    const { C } = R;
    add("wr", "Write the integer", "How far from zero is it?", { ask:askD("Which integer is it?", [[IN(0), Yes(`it is ${C.zero}, so it is 0 from zero.`)], ["There isn’t one", "Zero is an integer too. It says exactly where we are."], [IN(1), `1 would be ${C.size(1)} ${lowF(C.up)}.`]]), w:[SENT(R.say), LINE(C.f(0), { ans:true, gate:"wr" })] });
    add("sg", "Which side is zero on?", "Positive is above zero. Negative is below it.", { ask:askD("Is 0 positive or negative?", [["Neither", Yes("it is where the two sides meet.")], ["Positive", "Positive numbers are greater than zero. Is 0 greater than 0?"], ["Negative", "Negative numbers are less than zero. Is 0 less than 0?"]]), w:[SENT("0 is an integer. It isn’t positive, and it isn’t negative.", { gate:"sg" })] });
    add("op0", "The opposite of zero", "How far is it to zero?", { ask:askD("What is the opposite of 0?", [[IN(0), Yes("it has no distance to go, so it stays where it is.")], ["It doesn’t have one", "The opposite is just as far from zero, the other way. How far is 0 from zero?"], [IN(-1), "That is 1 from zero. 0 is 0 from zero."]]), w:[SENT("0 is its own opposite.", { gate:"op0" })] });
    add("live", "Explore", "Drag the pointer. Can you do the challenge?", liveS());
  }
  function stepsOwn1(add, q, R, set){
    const v = q.v, n = absI(v);
    add("put", "Put it on the line", `Where does ${IN(v)} go?`, { dur:700, hands:true, sideKey:"put", side:() => putCard() });
    add("in", "There it is", "", { dur:1200, say:v ? `${IN(v)} is ${n} ${awayW(R, v)} zero. Its <b>direction</b> is ${wayW(v)}, and its <b>size</b> is ${n}.` : "0 is where the two sides meet.", w:[LINE(IN(v), { ans:true }), SENT(`Direction: ${v ? wayW(v) : "none"}. Size: ${n}. ${MAG}`)] });
    if(v) add("opp", "The opposite", "Go over zero, and just as far again.", { ask:oppQ(v), w:oppW(v).map(x => Object.assign(x, { gate:"opp" })) });
    add("live", "Explore", "Drag the pointer. Can you do the challenge?", liveS());
  }
  function stepsScale(add, q, R, set){
    const { st, k, v } = q, { K, m } = R, n = absI(m);
    add("each", "What is each mark worth?", `Use the two numbers that are there, 0 and ${K}.`, { ask:askD("What is each mark worth?", [[IN(st), Yes(`There are ${k} equal steps from 0 to ${K}, and ${K} ÷ ${k} = ${st}.`)], [IN(1), `Then the mark at ${K} would be ${k}.`], [IN(k), `That is how many steps there are from 0 to ${K}.`]]), w:[LINE(`${K} ÷ ${k} = ${st}`, { gate:"each" })] });
    add("num", "Which number is it?", `Count in steps of ${st}, away from zero.`, { ask:askD("Which number is the arrow at?", [[IN(v), Yes(`${n} steps of ${st} is ${absI(v)}${v < 0 ? ", on the negative side" : ""}.`)], [IN(-v), `The size is right. Which side of zero is it on?`], [IN(m), `That is how many marks. Each one is worth ${st}.`]], { ms:1600 }), w:[LINE(IN(v), { ans:true, gate:"num" })] });
    if(set.what) add("opp", "The opposite", "Go over zero, and just as far again.", { ask:oppQ(v), w:oppW(v).map(x => Object.assign(x, { gate:"opp" })) });
    add("live", "Explore", "Change the scale, and drag the pointer.", liveS());
  }
  function stepsSix(add, q, R, set){
    const n = q.n;
    add("who", "How far from zero?", "Distance is a size. It doesn’t say which way.", { ask:askD(`Which integers are exactly ${n} from zero?`, [[`${IN(-n)} and ${n}`, Yes(`${n} one way, and ${n} the other way.`)], [`Only ${n}`, "You can go the other way from zero too."], [`Every one from ${IN(-n)} to ${n}`, `Those are all <b>${n} or less</b> from zero. Which ones are exactly ${n}?`]], { ms:1600 }), w:[LINE(`<span class="nw">${vs(-n)} and ${n}</span>`, { ans:true, gate:"who" })] });
    add("same", "The same size", "", { say:`${IN(-n)} and ${n} are <b>opposites</b>. They have the same size and different directions. ${MAG}`, w:[SENT(`Both have the size (magnitude) ${n}.`)] });
    if(set.what) add("z0", "What about zero?", "How far is it to zero, from zero?", { ask:askD("How many integers are exactly 0 from zero?", [["One: 0", Yes("it is the only integer with no distance to go.")], ["Two", "Two integers for every other distance. But which two for 0?"], ["None", "How far is 0 from zero?"]]) });
    add("live", "Explore", "Drag the pointer. Can you do the challenge?", liveS());
  }
  function stepsApart(add, q, R, set){
    const D = q.D, h = R.h;
    add("who", "Opposites, this far apart", "Zero is in the middle of every pair of opposites.", { ask:askD(`Two opposites are ${D} apart. What are they?`, [[`${IN(-h)} and ${h}`, Yes(`${h} from one to zero, and ${h} more to the other.`)], [`${IN(-D)} and ${D}`, `Those are ${D} from <b>zero</b>. So how far apart are they?`], [`0 and ${D}`, `They are ${D} apart. But are they the same distance from zero?`]], { ms:1700 }), w:[LINE(`${D} ÷ 2 = ${h}`, { gate:"who" }), LINE(`<span class="nw">${vs(-h)} and ${h}</span>`, { ans:true, gate:"who" })] });
    add("even", "Any distance?", `Try it with ${D - 1}.`, { ask:askD(`Can two opposite integers be ${D - 1} apart?`, [["No", Yes(`half of ${D - 1} isn’t an integer. The distance is the same size twice, so it is always even.`)], ["Yes", `Zero is halfway between them. What is half of ${D - 1}?`]], { ms:1200 }), w:[SENT("Opposite integers are always an even number apart.", { gate:"even" })] });
    add("live", "Explore", "Drag the pointer. Can you do the challenge?", liveS());
  }
  const wrongGap = (a, b) => a < 0 && b > 0 ? [absI(absI(a) - b), "Those are on different sides of zero. Go to zero first, then keep going."] : [absI(a) + absI(b), "They are on the same side of zero, so you don’t have to go through it."];
  function gapQ(a, b, d){ const w = wrongGap(a, b), th = a < 0 && b > 0; return askD(`How far is it from ${IN(a)} to ${IN(b)}?`, [[IN(d), Yes(b === 0 ? `${IN(a)} is ${d} from zero.` : th ? `${absI(a)} to get to zero, and ${b} more.` : `${absI(a)} from zero take away ${absI(b)} from zero.`)], [IN(w[0]), w[1]], [IN(-d), "“How far” is a size, and a size is never negative."]], { ms:1800 }); }
  function stepsGap(add, q, R, set){
    const { a, b } = q, d = R.d, th = a < 0 && b > 0;
    add("tot", "How far is it?", th ? "Zero is on the way." : "Both are on the same side of zero.", { ask:gapQ(a, b, d), w:[LINE(th ? `${absI(a)} + ${b} = ${d}` : `${absI(a)} − ${absI(b)} = ${d}`, { ans:true, gate:"tot" })] });
    add("bk", "And back again?", "Now start from the other one.", { ask:askD(`How far is it from ${IN(b)} back to ${IN(a)}?`, [[IN(d), Yes("the same distance. Only the direction is different.")], [IN(-d), "The direction is negative now, but the distance is a size. It is the same as before."]]), w:[SENT("A distance has a size, but no direction.", { gate:"bk" })] });
    add("live", "Explore", "Drag the pointers. Can you do the challenge?", liveS());
  }
  function stepsHalf(add, q, R, set){
    const { a, b } = q, { d, m } = R, h = d / 2;
    add("tot", "How far apart?", a < 0 && b > 0 ? "Zero is on the way." : "Count from one to the other.", { ask:gapQ(a, b, d), w:[LINE(`From ${IN(a)} to ${IN(b)}: ${d}`, { gate:"tot" })] });
    add("mid", "Halfway", `Half of ${d} is ${h}.`, { ask:askD(`What is halfway between ${IN(a)} and ${IN(b)}?`, [[IN(m), Yes(`It is ${h} from ${IN(a)}, and ${h} from ${IN(b)}.`)], h !== m ? [IN(h), `${h} is half the distance. Now start at ${IN(a)} and go ${h}.`] : null, [IN(-m), "The size is right, but it is on the wrong side of zero."], a - h !== -m ? [IN(a - h), `That is ${h} from ${IN(a)}, but going away from ${IN(b)}.`] : null], { ms:1700 }), w:[LINE(IN(m), { ans:true, gate:"mid" })] });
    add("live", "Explore", "Drag the pointers. Can you do the challenge?", liveS());
  }

  /* ---------------- tab 2 ---------------- */
  /* the choices for A and B, and which letter each one got, so that the board can be clicked too */
  function abQ(R, id, qn, ok, whyA, whyB, extra, o){ const { a, b } = S.q, fA = R.fA, fB = R.fB, L = ok === "A" ? [[fA, whyA], [fB, whyB]] : [[fB, whyB], [fA, whyA]]; if(extra) L.push(extra); R.hit = R.hit || {}; R.hit[id] = ok === "A" ? { A:"a", B:"b" } : { A:"b", B:"a" }; return askD(qn, L, Object.assign({ board:true }, o)); }
  function signQ(a, b, w){ return askD(w || "Which sign goes between them?", [[HL(a, b), Yes(`the open end is next to the greater one, ${IN(Math.max(a, b))}.`)], [HS(a, a < b ? "&gt;" : "&lt;", b), `That says ${IN(a)} is ${a < b ? "greater" : "less"} than ${IN(b)}. Look at the line again.`]]); }
  function stepsCmp(add, q, R, set){
    const { a, b } = q, { C, gr, far, lo, hi } = R, H = z => IN(z === "A" ? a : b), v = z => z === "A" ? a : b, oth = z => z === "A" ? "B" : "A", ot = oth(gr); R.fA = C ? C.f(a) : IN(a); R.fB = C ? C.f(b) : IN(b);
    add("vote", "Decide first", "No line yet. What do you think?", { ask:holdA(`Which is ${C ? `the greater ${C.what === "balance" ? "balance" : C.what}` : "greater"}?`, [["a", R.fA], ["b", R.fB]]) });
    add("put", "Put them on the line", "", { dur:1300, say:`Two questions about ${H("A")} and ${H("B")}: which is <b>further from zero</b>, and which is <b>greater</b>?` });
    if(far) add("far", "Further from zero?", "This is about size.", { ask:abQ(R, "far", "Which is further from zero?", far, `${far === "A" ? "Yes: " : ""}${H("A")} is ${absI(a)} from zero.`, `${far === "B" ? "Yes: " : ""}${H("B")} is ${absI(b)} from zero.`), w:[SENT(`Further from zero: ${H(far)}`, { gate:"far" })] });
    else add("far", "Further from zero?", "This is about size.", { ask:askD("Which is further from zero?", [["They are the same", Yes(`both are ${absI(a)} from zero. They are opposites.`)], [R.fA, `${H("A")} is ${absI(a)} from zero. How far is ${H("B")}?`], [R.fB, `${H("B")} is ${absI(b)} from zero. How far is ${H("A")}?`]]), w:[SENT(`Both are ${absI(a)} from zero.`, { gate:"far" })] });
    const wy = z => { const g = z === gr; return g ? Yes(`it is ${furth(R)}${C ? `, so it is ${{ bank:"more money", golf:"more shots" }[q.c] || C.more}` : ""}.`) : far === z && lo < 0 && hi <= 0 ? `It is further from zero, but in the negative direction. That makes it <b>less</b>.` : `${cap(furth(R))} is greater.`; };
    add("gr", "Greater?", `${R.zr ? "They are close, so look closer. " : ""}Greater means ${furth(R)}.`, { ask:abQ(R, "gr", "Which is greater?", gr, wy("A"), wy("B"), null, { ms:900 }), back:calledBack("vote", { a:R.fA, b:R.fB }, gr === "A" ? "a" : "b"), w:[SENT(`Greater: ${H(gr)}`, { gate:"gr" })] });
    add("sign", "Write it with a sign", "&lt; is less than. &gt; is greater than.", { ask:signQ(a, b), tipNow:() => "&lt; is less than. &gt; is greater than." + verdict("vote", { a:R.fA, b:R.fB }, gr === "A" ? "a" : "b"), w:[LINE(HL(a, b), { ans:true, gate:"sign" })].concat(C ? [SENT(cmpS(C, q.c, a, b), { gate:"sign" })] : []) });
    if(set.what && (a || b)) add("flip", "Swap to the other side", "Each number goes over zero, to its opposite.", { ask:askD(`Now take the opposite of each one. Which is true?`, [[HL(-a, -b), Yes(a < 0 && b < 0 || a > 0 && b > 0 || !a || !b ? "the one that was further from zero still is. But the order has turned round." : "they changed places, so the order has turned round.")], [HS(-a, a < b ? "&lt;" : "&gt;", -b), `Look at where they are now. Which one is ${furth(R)}?`]], { ms:1900 }), w:[LINE(HL(-a, -b), { gate:"flip" }), SENT("Taking opposites turns the order round.", { gate:"flip" })] });
    if(set.tem && lo < 0 && hi < 0) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${HS(lo, "&gt;", hi)}, “because ${absI(lo)} is bigger than ${absI(hi)}”. What went wrong?`, [["They compared the sizes only", Yes(`${absI(lo)} is the bigger <b>size</b>. But both are below zero, so the bigger size is the lesser number.`)], [`${absI(lo)} isn’t bigger than ${absI(hi)}`, "That part is right. What did they forget?"], ["Nothing. It is right", `Which one is ${furth(R)}?`]]) });
    add("live", "Explore", "Drag both numbers. Can you do the challenge?", liveS());
  }
  /* the comparison in words */
  const cmpS = (C, c, a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); return c === "bank" ? `A balance of ${C.f(lo)} is less money than ${C.f(hi)}.` : c === "golf" ? `${C.f(lo)} is fewer shots than ${C.f(hi)}.` : `${C.f(lo)} is ${C.less} than ${C.f(hi)}.`; };
  function stepsOwe(add, q, R, set){
    const { a, b, w, c } = q, O_ = OWE[c], { C, gr, far } = R, nm = z => w[z === "A" ? 0 : 1], v = z => z === "A" ? a : b, ot = far === "A" ? "B" : "A"; R.fA = w[0]; R.fB = w[1];
    add("far", "The first question", "This one is about size.", { ask:abQ(R, "far", O_.q, far, `${far === "A" ? "Yes: " : ""}${O_.say(w[0], a)}`, `${far === "B" ? "Yes: " : ""}${O_.say(w[1], b)}`), w:[SENT(`${nm(far)} ${O_.far}: ${C.size(absI(v(far)))}.`, { gate:"far" })] });
    const wy = z => z === gr ? Yes(`${C.f(v(z))} is ${furth(R)}.`) : `${nm(z)} ${O_.far}. That is a bigger size, but it is ${R.up ? "further down" : "further to the left"}.`;
    add("gr", "The second question", `Greater means ${furth(R)}.`, { ask:abQ(R, "gr", O_.q2, gr, wy("A"), wy("B"), null, { ms:900 }), w:[SENT(`${nm(gr)} ${O_.gr}.`, { gate:"gr" })] });
    add("sign", "Write it with a sign", "&lt; is less than. &gt; is greater than.", { ask:signQ(a, b), w:[LINE(HL(a, b), { ans:true, gate:"sign" })] });
    add("both", "Two questions, two answers", "", { say:`${nm(far)} ${O_.far}, and ${nm(gr)} ${O_.gr}. Below zero, a bigger size means a <b>lesser</b> number.`, w:[SENT("Below zero, a bigger size means a lesser number.")] });
    if(set.what) add("flip", "Swap to the other side", "Each number goes over zero, to its opposite.", { ask:askD(`Now take the opposite of each one. Which is true?`, [[HL(-a, -b), Yes("the order has turned round. Now the bigger size is the greater number.")], [HS(-a, a < b ? "&lt;" : "&gt;", -b), `Look at where they are now. Which one is ${furth(R)}?`]], { ms:1900 }), w:[LINE(HL(-a, -b), { gate:"flip" })] });
    add("live", "Explore", "Drag both numbers. Can you do the challenge?", liveS());
  }
  function stepsChain(add, q, R, set){
    const [a, b, c] = q.L, H = (x, s, y, t, z) => `<span class="nw">${vs(x)} ${s} ${vs(y)} ${t} ${vs(z)}</span>`;
    add("vote", "Decide first", "Both signs have to be right.", { ask:holdA("Which one is true?", shufBy(q, [["x", H(a, "&lt;", b, "&lt;", c)], ["y", H(b, "&lt;", a, "&lt;", c)], ["z", H(c, "&lt;", b, "&lt;", a)]], "v")) });
    add("put", "Put them on the line", "", { dur:1400, say:`From ${R.up ? "the bottom up" : "left to right"}: ${IN(a)}, ${IN(b)}, ${IN(c)}. So ${H(a, "&lt;", b, "&lt;", c)}.`, tipNow:() => `Read it from the ${R.up ? "bottom" : "left"}.` + verdict("vote", { x:H(a, "&lt;", b, "&lt;", c), y:H(b, "&lt;", a, "&lt;", c), z:H(c, "&lt;", b, "&lt;", a) }, "x"), w:[LINE(H(a, "&lt;", b, "&lt;", c), { ans:true }), SENT(`${IN(b)} is between ${IN(a)} and ${IN(c)}.`)] });
    add("flip", "Swap to the other side", "Each number goes over zero, to its opposite.", { ask:askD("Now take the opposite of each one. Which is true?", [[H(-a, "&gt;", -b, "&gt;", -c), Yes("the whole order has turned round.")], [H(-a, "&lt;", -b, "&lt;", -c), `Look at where they are now. Is ${IN(-a)} less than ${IN(-b)}?`], [H(-b, "&gt;", -a, "&gt;", -c), `Which is greater, ${IN(-a)} or ${IN(-b)}?`]], { ms:2000 }), w:[LINE(H(-a, "&gt;", -b, "&gt;", -c), { gate:"flip" }), SENT("Taking opposites turns the order round.", { gate:"flip" })] });
    add("live", "Explore", "Drag both numbers. Can you do the challenge?", liveS());
  }
  function stepsPq(add, q, R, set){
    const p = `<i class="lv">p</i>`, k = `<i class="lv">q</i>`, op = "the opposite of ", N = { a:"it is greater", b:"it is less", c:"it depends" };
    add("vote", "Decide first", "We don’t know the numbers. Only which is greater.", { ask:holdA(`${p} is less than ${k}. What about ${op}${p}?`, [["a", `It is greater than ${op}${k}`], ["b", `It is less than ${op}${k}`], ["c", "It depends on the numbers"]]) });
    add("flip", "Swap to the other side", "Each one goes over zero, just as far again.", { dur:2300, say:`${cap(op)}${p} is <b>greater</b> than ${op}${k}. The order turned round.`, w:[LINE(`<span class="nw">${p} &lt; ${k}</span>`), SENT(`So ${op}${p} is greater than ${op}${k}.`)] });
    add("any", "Does it always work?", "Think of zero in three places: between them, above both, or below both.", { ask:askD(`Would it still work with zero between ${p} and ${k}, or with both of them positive?`, [["Yes, wherever zero is", Yes("the whole line turns round at zero. So whatever was " + (R.up ? "furthest up is now furthest down." : "furthest to the right is now furthest to the left."))], ["Only if both are negative", `Try it: 2 &lt; 7. Now ${IN(-2)} and ${IN(-7)}.`], ["Only if zero is between them", `Try it: ${IN(-7)} &lt; ${IN(-2)}. Now 7 and 2.`]]), tipNow:() => "Think of zero between them, above both, or below both." + verdict("vote", N, "a"), w:[SENT("Taking opposites turns the order round, for any two integers.", { ans:true, gate:"any" })] });
    add("live", "Explore", "Drag both numbers. Is it ever wrong?", liveS());
  }

  /* ---------------- tab 3 ---------------- */
  const listC = L => `<span class="nwL">${L.map((x, i) => `<span class="nw">${vs(x)}${i < L.length - 1 ? "," : ""}</span>`).join(" ")}</span>`, chainH = L => `<span class="nwL big">${L.map((x, i) => `<span class="nw">${vs(x)}${i < L.length - 1 ? " &lt;" : ""}</span>`).join(" ")}</span>`;
  function stepsOrd(add, q, R, set){
    const { o, p, C } = R, mO = o.slice().reverse();
    add("place", "Where do they go?", "Drag each card to where you think it belongs.", { dur:700, hands:true, sideKey:"place", side:() => placeCard() });
    if(p){ const [lo, hi] = p; add("close", "These two", "Both are negative. Think about which one is closer to zero.", { ask:askD(`Which is greater, ${IN(lo)} or ${IN(hi)}?`, [[IN(hi), Yes(`it is closer to zero, so it is ${furth(R)}.`)], [IN(lo), `It has the bigger size, but it goes further in the negative direction. That makes it less.`]], { ms:1300 }), w:[LINE(HL(lo, hi), { gate:"close" })] }); }
    add("ord", "In order", `Read them from the ${R.up ? "bottom up" : "left"}.`, { dur:2000, say:`From least to greatest is called <b>ascending</b> order. Backwards, it is <b>descending</b> order.${C ? ` The ${C.lst} is ${C.f(o[0])}.` : ""}`, w:[SENT(chainH(o), { ans:true }), SENT(`Descending: ${listC(mO)}`)] });
    if(set.what && q.l !== "sweet") add("swap", "Turn every card over", "Each card goes over zero, to its opposite.", { ask:askD("Now every card shows its opposite. What is the ascending order?", [[listC(mO.map(oppV)), Yes("the last one is first now. Taking opposites turns the order round.")], [listC(o.map(oppV)), `That starts with ${IN(-o[0])}. Is that the least?`], [listC(o), "Those are the numbers from before. Each card has changed its sign."]], { ms:2100, note:"" }), w:[SENT(`Opposites: ${chainH(mO.map(oppV))}`, { gate:"swap" })] });
    add("live", "Explore", "Drag the pointer in among the cards.", liveS());
  }
  function stepsFix(add, q, R, set){
    const L = q.L, N = R.ne, w = q.w;
    add("what", "What went wrong?", "Look at the first three numbers.", { ask:askD(`${w} wrote this as ascending order. What went wrong?`, [["The negatives are the wrong way round", Yes(`${w} put them in order of <b>size</b>. The one furthest from zero should come first.`)], ["The negatives should come last", "Every negative number is less than every positive one, so they do come first."], ["Nothing. It is right", `Is ${IN(L[0])} less than ${IN(L[1])}?`]]), w:[SENT(`${w}’s order: ${listC(L)}`), SENT("The negatives are in order of size, not of value.", { gate:"what" })] });
    add("place", "Put it right", "Drag each card to its place on the line.", { dur:700, hands:true, sideKey:"place", side:() => placeCard() });
    add("ord", "In order", `Read them from the ${R.up ? "bottom up" : "left"}.`, { dur:2000, say:`Below zero, the biggest size comes first: ${listC(N)}. Above zero, the smallest size comes first.`, w:[SENT(chainH(R.o), { ans:true })] });
    add("live", "Explore", "Drag the pointer in among the cards.", liveS());
  }

  /* ---------------- tab 4 ---------------- */
  const intN = n => `${n} ${n === 1 ? "integer" : "integers"}`, whyC = ([k, n]) => ({ gt:() => `So ${IN(n)} itself doesn’t fit.`, lt:() => `So ${IN(n)} itself doesn’t fit.`, cl:() => `Less than ${absI(n)} from zero, on either side.`, fa:() => `More than ${absI(n)} from zero, on either side.`, neg:() => "So zero doesn’t fit.", pos:() => "So zero doesn’t fit.", og:() => `The opposite is greater than ${IN(n)}, so the integer is less than ${IN(-n)}.`, ol:() => `The opposite is less than ${IN(n)}, so the integer is greater than ${IN(-n)}.`, at:() => `${absI(n)} one way, or ${absI(n)} the other way.` })[k]();
  function stepsClue(add, q, R, set){
    const C = q.C, F = R.F;
    add("pick", "Which integers fit?", "Click every integer that fits all of the clues.", { dur:700, hands:true, sideKey:"pick", side:() => pickCard() });
    C.forEach((c, i) => add("c" + (i + 1), `Clue ${i + 1}`, "", { dur:1300, say:`<b>${clueS(c)}</b> ${whyC(c)}`, w:[SENT(clueS(c))] }));
    add("all", "What is left?", "", { dur:1000, say:`${cap(intN(F.length))} ${F.length === 1 ? "fits" : "fit"} every clue: ${listC(F)}.`, w:[SENT(listC(F), { ans:true })] });
    const one = oneMore(q, F); if(set.what && one) add("last", "One more clue", `Which clue rules out all of them but one?`, { ask:askD(`Which extra clue would leave only ${IN(one.x)}?`, one.L.map(([c, w], i) => [clueS(c), i ? w : Yes(`it rules out all the others.`)])) });
    const tm = set.tem && C.find(c => c[0] === "gt" && c[1] < 0 && c[1] > -11); if(tm) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${IN(tm[1] - 2)} fits “${CLUE.gt.t(tm[1])}”, “because ${absI(tm[1]) + 2} is more than ${absI(tm[1])}”. What went wrong?`, [["They compared the sizes only", Yes(`${IN(tm[1] - 2)} is further from zero, but on the negative side. So it is <b>less</b> than ${IN(tm[1])}.`)], ["Nothing. It fits", `Where is ${IN(tm[1] - 2)} on the line? And ${IN(tm[1])}?`], ["Greater than means further from zero", "That is what they thought. But greater means further to the right, not further from zero."]]) });
    add("live", "Explore", "Change the clues. Which integers fit now?", liveS());
  }
  /* one more clue that leaves only one integer, and two that don’t */
  function oneMore(q, F){
    if(F.length < 2 || F.length > 7) return null; const lo = F[0], hi = F[F.length - 1], say = c => { const L = F.filter(x => CLUE[c[0]].ok(x, c[1])); return [c, L.length ? `That would leave ${listC(L)}.` : "Then nothing would fit."]; }, near = F.slice().sort((x, y) => absI(x) - absI(y));
    const T = [[lo, ["lt", lo + 1], [["gt", lo], ["lt", lo + 2], ["lt", lo]]], [hi, ["gt", hi - 1], [["lt", hi], ["gt", hi - 2], ["gt", hi]]]], v = absI(near[0]), w = absI(near[1]); if(w > v && v > 0 && w - v === 1 && near[0] < 0) T.push([near[0], ["cl", w], [["fa", v], ["cl", w + 1], ["cl", v]]]);
    const z = T[(absI(lo) + absI(hi) + q.C.length) % T.length], N = c => F.filter(x => CLUE[c[0]].ok(x, c[1])).length, W = z[2].filter(c => N(c) !== 1 && !q.C.some(d => d[0] === c[0] && d[1] === c[1])).slice(0, 2); return N(z[1]) === 1 && W.length === 2 ? { x:z[0], L:[[z[1], ""], ...W.map(say)] } : null;
  }
  function stepsAsn(add, q, R, set){
    const s = R.s, N = { a:"always true", s:"sometimes true", n:"never true" }, V = X => X.length < 2 ? IN(X[0]) : `${IN(X[0])} and ${IN(X[1])}`, truth = X => exS(s, X);
    add("vote", "Decide first", "Think of an integer to try. Then another one.", { ask:holdA("Is it always, sometimes or never true?", [["a", ASW.a], ["s", ASW.s], ["n", ASW.n]]) });
    add("try", "Try some", "Move it, and look for one that breaks it.", { dur:700, hands:true, sideKey:"try", side:() => tryCard() });
    if(s.y) add("ey", "One where it is true", "", { dur:900, say:`${truth(s.y)} <b>True.</b>`, w:[SENT(`True for ${V(s.y)}.`)] });
    if(s.z) add("ez", s.y ? "One where it isn’t" : "Try one", "", { dur:900, say:`${truth(s.z)} <b>Not true.</b>`, w:[SENT(`Not true for ${V(s.z)}.`)] });
    add("ans", "So which is it?", s.a === "s" ? "Look back at the two you have just seen." : "One example isn’t enough. Is there a reason?", { tipNow:() => { const v = S.votes.vote; return (v ? `At first you said ${N[v]}. ` : "") + (s.a === "s" ? "Look back at the two you have just seen." : "One example isn’t enough. Is there a reason?"); }, ask:Object.assign({ q:"Always, sometimes or never?", ok:s.a, keep:true, opts:[["a", ASW.a], ["s", ASW.s], ["n", ASW.n]], why:{ a:s.a === "a" ? Yes(lowF(s.why)) : `It isn’t true for ${V(s.z)}.`, s:s.a === "s" ? Yes(lowF(s.why)) : s.a === "a" ? "Can you find one that breaks it?" : "Can you find one that makes it true?", n:s.a === "n" ? Yes(lowF(s.why)) : `It is true for ${V(s.y)}.` } }), back:calledBack("vote", { a:"always", s:"sometimes", n:"never" }, s.a), w:[SENT(`${ASW[s.a]}. ${s.why}`, { ans:true, gate:"ans" })] });
    add("live", "Explore", "Move it, and watch the statement.", liveS());
  }
  /* what the statement says about these integers */
  function exS(s, X){
    const [p, q] = X, i = ASN.indexOf(s);
    return [() => `${IN(p)} and ${IN(q)}: ${HL(p, q)}.`, () => `${IN(p)} is less than zero.`, () => `The opposite of ${IN(p)} is ${IN(oppV(p))}.`, () => `${IN(p)} and ${IN(oppV(p))} are both ${absI(p)} from zero.`, () => absI(p) === absI(q) ? `They are the same distance from zero.` : `${IN(p)} is further from zero than ${IN(q)}, and ${HL(p, q)}.`, () => `${IN(p)} and its opposite, ${IN(oppV(p))}: ${HL(p, oppV(p))}.`, () => `${IN(p)} is closer to zero than ${IN(q)}, and ${HL(p, q)}.`, () => `${HL(p, q)}. The opposites: ${HL(oppV(p), oppV(q))}.`, () => `From ${IN(p)} to ${IN(oppV(p))} is ${2 * absI(p)}.`, () => absI(p - q) > 1 ? `Between ${IN(Math.min(p, q))} and ${IN(Math.max(p, q))} there is ${IN(Math.min(p, q) + 1)}${absI(p - q) > 2 ? ", for one" : ""}.` : `${IN(Math.min(p, q))} and ${IN(Math.max(p, q))} are neighbours.`, () => `${IN(p)} and its opposite, ${IN(oppV(p))}: ${HL(p, oppV(p))}.`, () => `Both are ${absI(p)} from zero: ${IN(p)} and ${IN(q)}.`][i]();
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CA = COL.start, CB = COL.step, CT = COL.tealD, FA = "#dbeafe", FB = "#ffedd5", FG = "#dcfce7", SEL = "#ede9fe";
  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k); G.hits = []; G.H1 = null; ({ read:pOne, word:pOne, zero:pOne, own1:pOne, scale:pScale, six:pSix, apart:pSix, gap:pGap, half:pGap, cmp:pCmp, owe:pCmp, chain:pChain, pq:pCmp, ord:pOrd, fix:pOrd, clue:pClue, asn:pAsn })[q.kind](sp, k, b); return sp; }
  /* 0 upright, 1 flat, or on its way between the two */
  const tilt = k => { const L = liveAt(k); if(L && L.t != null) return L.t; if(!S.R.up) return 1; if(IDX.turn == null || k < IDX.turn) return 0; return k > IDX.turn ? 1 : seg(G.e, .05, .95); };
  const gone = (k, id) => IDX[id] == null || k < IDX[id] ? 1 : k > IDX[id] ? 0 : 1 - rv(k, id);
  /* a number picked out where the line has its numbers */
  function numI(sp, key, F, v, h, c, f, o){ o = o || {}; const fs = o.fs || G.u * 1.18, op = o.o == null ? 1 : o.o; if(op <= .01) return; const p = sideI(F, v, h, fs, G.u * .95, o.cls); sp.push(txS(key, p[0], p[1], h, { fs, c, bg:f, bc:c, cls:o.cls, fix:true, own:true, z:4, o:op })); }

  /* ---------------- tab 1: one integer ---------------- */
  function pOne(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), t = tilt(k), K = q.kind, v = q.v, c = R.c, F = lineI(b, R.r, t, { fx:c ? .6 : .5, fy:.58 }), st = tickI(F), nb = stepI(F, { both:IDX.turn != null || !!L || true });
    if(L) return pPoint(sp, F, L, nb, st);
    const put = isS(k, "put"), seen = K === "read" ? rv(k, "wr") : K === "own1" ? pg(k, "in", .1, .8) : K === "word" ? pg(k, "in", .1, .8) : rv(k, "wr"), nums = K === "read" ? rv(k, "wr") : 1, op = rv(k, "opp"), oo = op > 0 ? op : 0, tm = isS(k, "tem");
    placeS(sp, c, F, K === "read" || seen > .5 ? v : K === "word" ? null : 0, 1 - oo * .75);
    const wide = R.C && F.t > 0 && IDX.opp != null && k >= IDX.opp && 2 * absI(v) * F.s1 < txW(R.C.ft(-absI(v)), u * 1.18) + u * 1.6, tx_ = x => R.C && !wide ? R.C.ft(x) : vs(x); nlI(sp, "ln", F, { st, nb, av:[[v, tx_(v), seen], [-v, tx_(-v), op > 0 ? seg(op, .75, 1) : 0]], no:nums, z0:K === "zero" && k >= IDX.wr ? gone(k, "wr") : 1 });
    if(G.card){ if(K !== "read") return; }
    if(K === "zero"){ if(R.c === "lift" || R.c === "sea" && F.t < .5) sp.push(rawS("ic", ICON[R.c === "sea" ? "boat" : "lift"](F.P(0, -u * 4.2)[0], F.P(0, -u * 4.2)[1], u), { z:3 })); if(rv(k, "wr")) numI(sp, "n0", F, 0, R.C.ft(0), CA, FA, { o:rv(k, "wr"), fs:u * 1.3 }); return; }
    if(K === "read"){
      const ic = R.z.ic || (c === "lift" ? "lift" : ""), p = F.P(v, -u * (c === "lift" ? 4.2 : 5.4)), o = 1 - seg(oo, 0, .4);
      if(ic){ if(c !== "lift") sp.push(lnS("lead", F.P(v, -u * 3.2), F.P(v, 0), "#64748b", { sw:1.8, dash:"3 5", z:1, o })); sp.push(rawS("ic", ICON[ic](p[0], p[1], u * 1.05), { z:3, o })); }
      if(!ic || F.t > .5) sp.push(dotS("dv", F.P(v), CA, u * .3, { o:ic ? seg(F.t, .5, 1) : 1 }));
      if(G.card) return;
    }
    if(put){ const P = needLive(), h = F.P(P.v); sp.push(lnS("pl1", F.P(P.v, -u * 2.2), h, COL.live, { sw:2.4, dash:"5 5" }), hdlS("mk", h, COL.live, u * .56)); G.H1 = { F, one:h }; return; }
    /* the arrow from zero, first which way, then how far */
    const off = -u * AO(c) * lerp(1, .55, F.t) - u * .2 * F.t, part = K === "read" ? lerp(Math.min(.5, 1.5 / absI(v)) * rv(k, "way"), 1, rv(k, "far")) : seen;
    if(K === "read" ? rv(k, "way") > 0 : seen > 0) armI(sp, "am", F, v, off, CA, { part, lab:String(absI(v)), lo:K === "read" ? rv(k, "far") : seen });
    if(seen > 0){ if(K !== "read") sp.push(dotS("dv", F.P(v), CA, u * .32, { o:seen })); numI(sp, "nv", F, v, tx_(v), CA, FA, { o:seen }); }
    if(op > 0){ archI(sp, "ar", F, v, op, CB, Math.min(archRoom(F), u * 9)); armI(sp, "ao", F, -v, off, CB, { part:seg(op, .55, 1), lab:String(absI(v)), lo:seg(op, .8, 1) }); numI(sp, "no", F, -v, tx_(-v), CB, FB, { o:seg(op, .75, 1) }); }
  }
  /* Explore with one pointer */
  function pPoint(sp, F, L, nb, st, o){
    o = o || {}; const u = G.u, v = L.v, sw = L.sw == null ? 0 : L.sw, n = Math.round(v); nlI(sp, "ln", F, { st, nb, av:[[n, vs(n)]].concat(L.op ? [[-n, vs(-n)]] : []) });
    const off = -u * 1.1; if(L.op && n){ archI(sp, "ar", F, v, 1, CB, Math.min(archRoom(F), u * 8), { o:.5 }); armI(sp, "ao", F, -v, off, CB, { sw:u * .2 }); numI(sp, "no", F, -v, vs(-n), CB, FB); }
    armI(sp, "am", F, v, off, CA, {}); const h = sw > 0 && sw < 1 ? archP(F, L.from, sw, Math.min(archRoom(F), u * 8)) : F.P(v); numI(sp, "nv", F, v, vs(n), CA, FA, { fs:u * 1.3 }); sp.push(hdlS("mk", h, COL.live, u * .58)); G.H1 = { F, one:h };
  }
  /* a line with only two numbers on it */
  function pScale(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), t = L ? L.t : R.up ? 0 : 1, st = L ? L.st : q.st, r = L ? [-10 * st, 10 * st] : R.r, F = lineI(b, r, t, { fy:.55 }), nb = stepI(F, { of:st });
    if(L){ pPoint(sp, F, L, nb, st); return; }
    const seen = rv(k, "num"), op = rv(k, "opp"), ec = G.card ? 0 : rv(k, "each"), hide = k > IDX.each ? 1 : 0;
    nlI(sp, "ln", F, { st, nb:x => x === R.K || seen > 0 && isInt(x / nb) && (R.K % nb === 0 || absI(x - R.K) >= nb), av:[[q.v, vs(q.v), seg(seen, .7, 1)], [-q.v, vs(-q.v), op > 0 ? seg(op, .75, 1) : 0]] });
    if(ec > 0 && !hide) hopsI(sp, "hp", F, 0, st, q.k, CT, ec, vs(st)); if(isS(k, "num") && seen > 0) hopsI(sp, "hq", F, 0, Math.sign(q.v) * st, absI(R.m), CT, seen, vs(st));
    if(IDX.opp != null && k >= IDX.opp){ armI(sp, "am", F, q.v, -u * 1.1, CA, { lab:vs(absI(q.v)) }); }
    const p0 = F.P(q.v, -u * 3.1), p1 = F.P(q.v, -u * .5); if(!(IDX.opp != null && k >= IDX.opp)) sp.push(linS("pt", isS(k, "num") && seen > 0 ? F.P(q.v, -u * 3.6) : p0, isS(k, "num") && seen > 0 ? F.P(q.v, -u * 1.9) : p1, COL.unk, { sw:3.4, z:3 })); if(k < IDX.num || seen <= 0){ if(!G.card){ const z = sideI(F, q.v, "?", u * 1.4, -u * 3.4); sp.push(txS("qm", z[0], z[1], "?", { fs:u * 1.4, c:COL.unk, cls:"ui", fix:true, own:true })); } }
    if(seen > 0){ sp.push(dotS("dv", F.P(q.v), CA, u * .32, { o:seen })); numI(sp, "nv", F, q.v, vs(q.v), CA, FA, { o:seg(seen, .7, 1) }); }
    if(op > 0){ archI(sp, "ar", F, q.v, op, CB, Math.min(archRoom(F), u * 9)); armI(sp, "ao", F, -q.v, -u * 1.1, CB, { part:seg(op, .55, 1), lab:vs(absI(q.v)), lo:seg(op, .8, 1) }); numI(sp, "no", F, -q.v, vs(-q.v), CB, FB, { o:seg(op, .75, 1) }); }
  }
  /* two opposites */
  function pSix(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), ap = q.kind === "apart", n = ap ? R.h : q.n, F = lineI(b, R.r, L ? L.t : R.up ? 0 : 1, { fy:.6 }), st = tickI(F), nb = stepI(F, { both:true }); if(L){ pPoint(sp, F, L, nb, st); return; }
    const w = G.card ? 0 : rv(k, "who"), e = seg(w, .75, 1); nlI(sp, "ln", F, { st, nb, av:[[n, vs(n), e], [-n, vs(-n), e]] }); if(w <= 0) return;
    [[-n, CB, FB, "o"], [n, CA, FA, "v"]].forEach(([v, c, f, i]) => { armI(sp, "am" + i, F, v, -u * 1.2, c, { part:seg(w, 0, .8), lab:vs(n), lo:e }); sp.push(dotS("d" + i, F.P(v), c, u * .32, { o:e })); numI(sp, "n" + i, F, v, vs(v), c, f, { o:e }); });
    if(ap) spanI(sp, "sp", F, -n, n, -u * lerp(4.2, 3.5, F.t), COL.times, vs(q.D), { o:e });
  }
  /* from one to another, and halfway */
  function pGap(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), F = lineI(b, R.r, L ? L.t : R.up ? 0 : 1, { fy:.62 }), st = tickI(F), nb = stepI(F, { both:true }); if(L){ pTwo(sp, F, L, nb, st); return; }
    const { a, b:z } = q, th = a < 0 && z > 0, w = G.card ? 0 : rv(k, "tot"), m = q.kind === "half" && !G.card ? rv(k, "mid") : 0, bk = IDX.bk != null && k >= IDX.bk; nlI(sp, "ln", F, { st, nb, av:[[a, vs(a)], [z, vs(z)], [R.m, vs(R.m), m > 0 ? seg(m, .7, 1) : 0]] });
    [[a, CA, FA, "a"], [z, CB, FB, "b"]].forEach(([v, c, f, i]) => { sp.push(dotS("d" + i, F.P(v), c, u * .32)); if(v) numI(sp, "n" + i, F, v, vs(v), c, f); });
    if(w > 0){ const o1 = 1 - seg(m, 0, .3), s1 = -u * 1.4, s2 = -u * lerp(4.4, 3.7, F.t); if(th && o1 > 0){ spanI(sp, "s1", F, a, 0, s1, CA, vs(-a), { part:seg(w, 0, .45), lo:seg(w, .4, .5), o:o1 }); spanI(sp, "s2", F, 0, z, s1, CB, vs(z), { part:seg(w, .5, .9), lo:seg(w, .85, .95), o:o1 }); } spanI(sp, "s3", F, a, z, th ? s2 : s1 * 1.4, COL.times, vs(R.d), { o:th ? seg(w, .85, 1) : 1, part:th ? 1 : seg(w, 0, .9), lo:seg(w, .85, 1) }); }
    if(m > 0){ const h = R.d / 2, s1 = -u * 1.4; spanI(sp, "h1", F, a, R.m, s1, COL.ans, vs(h), { part:seg(m, 0, .6), lo:seg(m, .5, .7) }); spanI(sp, "h2", F, z, R.m, s1, COL.ans, vs(h), { part:seg(m, 0, .6), lo:seg(m, .5, .7) }); sp.push(dotS("dm", F.P(R.m), COL.ans, u * .36, { o:seg(m, .6, .8) })); numI(sp, "nm", F, R.m, vs(R.m), COL.ans, FG, { o:seg(m, .7, 1), fs:u * 1.3 }); }
  }

  /* ---------------- two numbers on cards ---------------- */
  const fsP = (b, n) => clamp(Math.min(G.u * 1.22, b.w / (n || 16)), 12, 40);
  /* a statement in words beside the line: rows go down from the top right of an upright line, or down from under a flat one */
  function sayB(sp, key, F, row, h, c, o){ if(o <= .01) return; const u = G.u, fs = u * (row ? 1.35 : 1.5), w = txW(h, fs), xr = F.box.x + F.box.w, x0 = F.Z[0] + u * 3.2, up = [clamp((x0 + xr) / 2, x0 + w / 2, Math.max(x0 + w / 2, xr - w / 2 - 2)), F.Z[1] + u * (row * 2.5 - .6)], y1 = F.Z[1] + u * 4.4 + row * u * 2.1, fl = [F.box.x + F.box.w / 2, Math.min(y1, F.box.y + F.box.h - u * .5 - (1 - row) * u * 1.9 * (y1 > F.box.y + F.box.h - u * .5 ? 1 : 0))], p = lerp2(up, fl, F.t); sp.push(txS(key, p[0], p[1], h, { fs, c, fix:true, own:true, z:3, o })); }
  function endsS(sp, F, o){ if(o <= .01) return; const u = G.u, fs = u * .92; [[F.a, "less", "l"], [F.b, "greater", "g"]].forEach(([v, h, i]) => { const w = txW(h, fs, "ui"), p = F.P(v, lerp(u * 2.4 + w / 2 + txW(vs(F.a), fs) * .4, u * 2.75, F.t)); sp.push(txS("en" + i, clamp(p[0], F.box.x + w / 2, F.box.x + F.box.w - w / 2), p[1] + fs * .34 * (1 - F.t), h, { fs, c:COL.ans, cls:"ui", fix:true, own:true, o })); }); }
  function pCmp(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), pq = q.kind === "pq", ow = q.kind === "owe", zm = R.zr && !L && IDX.gr != null ? pg(k, "gr", 0, .9) * (1 - pg(k, "flip", 0, .5)) * (k > (IDX.flip == null ? 1e9 : IDX.flip) ? 0 : 1) : 0, F = lineI(b, zoomR(R.r, R.zr, zm), L ? L.t : R.up ? 0 : 1, { fx:.52, fy:.6 }), st = pq && !L ? 1000 : tickI(F), nb = stepI(F, { both:true }); if(L){ pTwo(sp, F, L, nb, st); return; }
    const { a, b:z } = q, on = G.card ? 0 : ow ? 1 : pq ? 1 : pg(k, "put", 0, .9), fl = pq ? pg(k, "flip", .12, .92) : rv(k, "flip"), fs = fsP(b), hT = v => R.C ? R.C.ft(v) : vs(v), h = pq ? ["~p~", "~q~"] : ow ? [`${q.w[0]} ${hT(a)}`, `${q.w[1]} ${hT(z)}`] : [hT(a), hT(z)], cl = ow ? "ui" : "mt";
    if(G.card){ if(!ow && !pq) return; }
    const f = isS(k, "tem") ? 0 : fl, zo = pq ? pg(k, "flip", 0, .12) : 1; nlI(sp, "ln", F, { st, nb:x => !pq && isInt(x / nb), o:on, zo:G.card && pq ? 0 : zo, no:q.l === "med" && q.kind === "cmp" && k < IDX.gr ? .0 : 1 });
    if(G.card && ow) return;
    const V = [a, z], C = [CA, CB], Fc = [FA, FB], w = h.map(x => pinW(x, fs, cl)), near = apartI(F, a, z, w[0], w[1], fs), fr = R.far === "B" || !R.far ? 1 : 0, lv = [near && fr === 0 ? 1 : 0, near && fr === 1 ? 1 : 0], gap = u * 1.9;
    const l2 = []; V.forEach((v, i) => { const wn = pinW(pq ? h[i] : hT(-v), fs); l2.push(freeLv(F, V.map((x, j) => [x, w[j], lv[j]]).concat(l2.map((l, j) => [-V[j], wn, l])), -v, wn, fs)); });
    const arm = isS(k, "far") ? rv(k, "far") : IDX.far != null && k > IDX.far && k <= (IDX.gr == null ? 0 : IDX.gr) ? 1 : 0; if(arm > 0) V.forEach((v, i) => armI(sp, "am" + i, F, v, -u * (.62 + i * .62), C[i], { o:1 - seg(zm, 0, .3), part:arm, sw:Math.max(3, u * .2) }));
    const g = IDX.gr == null ? 0 : rv(k, "gr"), gi = R.gr === "A" ? 0 : 1; if(!pq) endsS(sp, F, g);
    const wait = i => [b.x + b.w / 2 + (i ? 1 : -1) * Math.max(w[i] / 2 + u * 2.2, b.w * .17), b.y + b.h * .5];
    V.forEach((v, i) => {
      const A = pinAt(F, v, h[i], { fs, cls:cl, lv:lv[i], gap }), p = keepX(lerp2(wait(i), A.p, on), A.w, b), hit = R.hit && ST[k] && ST[k].ask && ST[k].ask.board && R.hit[ST[k].id];
      if(f > 0) pinI(sp, "gh" + i, F, v, h[i], C[i], { fs, cls:cl, lv:lv[i], gap, p:keepX(A.p, A.w, b), o:.42, dash:"5 4" });
      if(f <= 0) { pinI(sp, "pn" + i, F, v, h[i], C[i], { fs, cls:cl, p, stem:on, f:g > 0 && gi === i && !pq ? FG : Fc[i], sc:g > 0 && gi === i && !pq ? COL.ans : C[i], sel:g > 0 && gi === i && !pq }); if(hit) G.hits.push({ v:hit["AB"[i]], pts:[p, F.P(v)] }); }
      else { const nv = -v, H2 = pq ? h[i] : hT(nv), B = pinAt(F, nv, H2, { fs, cls:"mt", lv:l2[i], gap }), rm = rideRm(F, 9.5, Math.max(...lv), fs, gap), d = archP(F, v, f, rm), at = keepX(lerp2([d[0] - F.m[0] * A.off, d[1] - F.m[1] * A.off], B.p, seg(f, .7, 1)), B.w, b); archI(sp, "ac" + i, F, v, f, C[i], rm, { o:.45 }); pinI(sp, "pn" + i, F, f >= 1 ? nv : v * (1 - 2 * f), pq ? h[i] : f < .5 ? hT(v) : H2, C[i], { fs, p:at, stem:f >= 1 ? 1 : 0, f:Fc[i] }); if(pq && f >= .98){ const e = sideI(F, nv, "opposite", u * .8, u * .9, "ui"); sp.push(txS("op" + i, e[0], e[1], "opposite", { fs:u * .8, c:C[i], cls:"ui", fix:true, own:true })); } }
    });
    const sg = IDX.sign == null ? 0 : k > IDX.sign ? 1 : k === IDX.sign ? S.votes.sign != null ? 1 : 0 : 0; if(!pq){ sayB(sp, "s1", F, 0, `${vs(a)} ${ltgt(a, z)} ${vs(z)}`, COL.ink, sg); sayB(sp, "s2", F, 1, `${vs(-a)} ${ltgt(-a, -z)} ${vs(-z)}`, COL.times, isS(k, "tem") ? 0 : seg(fl, .85, 1)); }
  }
  /* the first row out from the line where a card at v touches none of the ones in P = [[value, width, row], …] */
  const freeLv = (F, P, v, w, fs) => { for(let l = 0; l < 4; l++) if(!P.some(([x, z, m]) => m === l && apartI(F, x, v, z, w, fs))) return l; return 3; };
  /* how high cards may ride over zero: the room less the cards themselves (gap, and lv rows of them) */
  const rideRm = (F, m, lv, fs, gap) => { const r = Math.min(archRoom(F), G.u * m), h = fs * 1.55; return Math.max(G.u * 1.6, Math.min(r, archRoom(F) + G.u * .8 - F.t * (gap + h + lv * (h + G.u * .4)))); };
  const keepX = (p, w, b) => [clamp(p[0], b.x + w / 2 + 2, Math.max(b.x + w / 2 + 2, b.x + b.w - w / 2 - 2)), p[1]];
  /* Explore with two pointers */
  function pTwo(sp, F, L, nb, st){
    const u = G.u, q = S.q, pq = q.kind === "pq", fs = u * 1.15, f = L.f || 0, A = Math.round(L.a), B = Math.round(L.b), V = [L.a, L.b], h = pq ? ["~p~", "~q~"] : [vs(A), vs(B)], C = [CA, CB], Fc = [FA, FB], w = h.map(x => pinW(x, fs)), near = apartI(F, L.a, L.b, w[0], w[1], fs), lv = [0, near ? 1 : 0], g = u * 1.7, rm = rideRm(F, 9, near ? 1 : 0, fs, g); G.H1 = { F, two:[] };
    nlI(sp, "ln", F, { st, nb, av:L.op ? [[-A, vs(-A)], [-B, vs(-B)]] : [] });
    V.forEach((v, i) => { const go = f > 0 && f < 1, d = go ? archP(F, L.fr[i], f, rm) : F.P(v), Q = pinAt(F, v, h[i], { fs, lv:lv[i], gap:g }), p = keepX(go ? [d[0] - F.m[0] * Q.off, d[1] - F.m[1] * Q.off] : Q.p, Q.w, G.rcb || F.box); if(!go) armI(sp, "am" + i, F, v, -u * (.62 + i * .55), C[i], { sw:Math.max(3, u * .19) }); pinI(sp, "pn" + i, F, v, h[i], C[i], { fs, p, stem:go ? 0 : 1, f:Fc[i] }); sp.push(hdlS("mk" + i, d, C[i], u * .48)); G.H1.two.push({ i, p, w:Q.w, h:Q.h, d }); });
    if(L.op && !(f > 0 && f < 1)) V.forEach((v, i) => { if(!Math.round(v)) return; archI(sp, "oa" + i, F, v, 1, C[i], rm, { o:.35 }); const z = sideI(F, -v, vs(-Math.round(v)), u, u * .95); sp.push(txS("on" + i, z[0] + (absI(v - V[0]) * F.s < u * 1.75 ? i * (txW(vs(-A), u) + u * .95) * (1 - F.t) : 0), z[1] + (near ? i * u * 1.5 * F.t : 0), vs(-Math.round(v)), { fs:u, c:C[i], bg:Fc[i], bc:C[i], fix:true, own:true, z:4 })); });
  }
  function pChain(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), F = lineI(b, R.r, L ? L.t : R.up ? 0 : 1, { fx:.5, fy:.6 }), st = tickI(F), nb = stepI(F, { both:true }); if(L){ pTwo(sp, F, L, nb, st); return; } if(G.card) return;
    const V = q.L, on = pg(k, "put", 0, .9), f = rv(k, "flip"), C = [CA, CB, CT], Fc = [FA, FB, "#ccfbf1"], fs = fsP(b), h = V.map(vs), w = h.map(x => pinW(x, fs)), lvO = X => { const o = [0, 1, 2].sort((i, j) => X[i] - X[j]), l = [0, 0, 0]; for(let t = 1; t < 3; t++) if(apartI(F, X[o[t - 1]], X[o[t]], w[o[t - 1]], w[o[t]], fs)) l[o[t]] = l[o[t - 1]] ? 0 : 1; return l; }, l0 = lvO(V), l1 = V.reduce((A, v) => { const wn = pinW(vs(-v), fs); A.push(freeLv(F, V.map((x, j) => [x, w[j], l0[j]]).concat(A.map((l, j) => [-V[j], wn, l])), -v, wn, fs)); return A; }, []), gap = u * 1.4, rm = rideRm(F, 9.5, Math.max(...l0), fs, gap), sh = shufBy(q, [0, 1, 2], "w");
    nlI(sp, "ln", F, { st, nb, o:on });
    V.forEach((v, i) => { const A = pinAt(F, v, h[i], { fs, lv:l0[i], gap }), wt = [b.x + b.w / 2 + (sh.indexOf(i) - 1) * Math.max(u * 5, b.w * .2), b.y + b.h * .5]; if(f > 0) pinI(sp, "gh" + i, F, v, h[i], C[i], { fs, lv:l0[i], gap, p:keepX(A.p, A.w, b), o:.38, dash:"5 4" }); if(f <= 0) pinI(sp, "pn" + i, F, v, h[i], C[i], { fs, p:keepX(lerp2(wt, A.p, on), A.w, b), stem:on, f:Fc[i] }); else { const B = pinAt(F, -v, vs(-v), { fs, lv:l1[i], gap }), d = archP(F, v, f, rm); archI(sp, "ac" + i, F, v, f, C[i], rm, { o:.4 }); pinI(sp, "pn" + i, F, f >= 1 ? -v : v * (1 - 2 * f), f < .5 ? h[i] : vs(-v), C[i], { fs, p:keepX(lerp2([d[0] - F.m[0] * A.off, d[1] - F.m[1] * A.off], B.p, seg(f, .7, 1)), B.w, b), stem:f >= 1 ? 1 : 0, f:Fc[i] }); } });
    sayB(sp, "s1", F, 0, V.map(vs).join(" < "), COL.ink, IDX.put != null && k >= IDX.put ? seg(on, .8, 1) : 0); sayB(sp, "s2", F, 1, V.map(v => vs(-v)).join(" > "), COL.times, seg(f, .85, 1));
  }

  /* ---------------- tab 3: cards for the line ---------------- */
  function rowsI(F, V, fs){ const o = [...V.keys()].sort((i, j) => V[i] - V[j]), end = [], lv = []; o.forEach(i => { const at = V[i] * F.s, z = lerp(fs * 1.7, pinW(vs(V[i]), fs) + fs * .3, F.t); let l = 0; while(end[l] != null && end[l] > at - z / 2) l++; end[l] = at + z / 2; lv[i] = l; }); return lv; }
  const ordFs = b => clamp(Math.min(G.u * 1.2, b.w / (S.q.L.length * 3.1)), 12, 34);
  function pOrd(sp, k, b){
    const q = S.q, R = S.R, u = G.u, X = q.L, n = X.length, L = liveAt(k), t = L ? L.t : R.up && !G.card ? 0 : 1, fs = ordFs(b), F = lineI(b, R.r, t, { fx:.72, fy:.72 }), st = tickI(F, q.K >= 100 ? 10 : 1), nb = stepI(F, { both:true }), P = G.card ? {} : placed(), put = isS(k, "place"), Pn = put ? needLive() : null;
    const on = IDX.ord != null && k >= IDX.ord ? isS(k, "ord") ? seg(G.e, .05, .9) : 1 : 0, cl = R.p && IDX.close != null && k >= IDX.close && k < IDX.ord ? rv(k, "close") : 0, was = R.p && IDX.close != null && k >= IDX.ord, sw = IDX.swap != null ? isS(k, "swap") ? rv(k, "swap") : 0 : 0, all = L ? 1 : on;
    nlI(sp, "ln", F, { st, nb:all > 0 ? nb : [q.K], no:1 }); if(G.card) return;
    const W = X.map(x => pinW(vs(x), fs)), hh = fs * 1.55, mW = Math.max(...W), lv = rowsI(F, X, fs), lo = rowsI(F, X.map(oppV), fs), gap = u * 1.1, rm = rideRm(F, 9.5, Math.max(...lv), fs, gap), H = [], drag = S.drag && S.drag.i != null && put ? S.drag : null, cAt = i => ({ fs, gap, lv:lv[i] });
    /* where the cards wait: along the top of a flat line, down the side of an upright one */
    const tot = W.reduce((a, x) => a + x, 0), gp = Math.min(u * .8, (b.w - tot) / (n + 1)), sx = i => t ? [b.x + (b.w - tot - gp * (n - 1)) / 2 + W.slice(0, i).reduce((a, x) => a + x + gp, 0) + W[i] / 2, b.y + hh / 2 + 3] : [b.x + mW / 2 + u * .4, b.y + b.h / 2 + (i - (n - 1) / 2) * Math.min(hh * 1.35, (b.h - hh) / Math.max(1, n - 1))];
    X.forEach((v, i) => {
      const at = P[i], pr = cl > 0 && R.p.includes(v), go = was && R.p.includes(v) ? 1 : Math.max(all, pr ? cl : 0), A = pinAt(F, v, vs(v), cAt(i)), G0 = at == null ? null : pinAt(F, at, vs(v), { fs, gap, lv:(S.live && S.live.rw || {})[i] || 0 }), p0 = at == null ? sx(i) : G0.p; let p = keepX(lerp2(p0, A.p, go), W[i], b), stem = at == null ? go : 1, sv = at == null ? v : lerp(at, v, go), c = CA, f = "#fff";
      if(drag && drag.i === i) p = [drag.x, drag.y]; else if(put && Pn.off && Pn.off[0] === i) p = [p[0] + Pn.off[1], p[1] + Pn.off[2]];
      const ck = put && Pn.chk && at != null ? near3(i) : null; if(ck === true){ c = COL.ans; f = FG; } else if(ck === false){ c = "#e11d48"; f = "#ffe4e6"; } if(put && Pn.sel === i) f = SEL;
      if(sw > 0){ const B = pinAt(F, -v, vs(-v), { fs, gap, lv:lo[i] }), d = archP(F, v, sw, rm); p = keepX(lerp2([d[0] - F.m[0] * A.off, d[1] - F.m[1] * A.off], B.p, seg(sw, .7, 1)), W[i], b); stem = sw >= 1 ? 1 : 0; sv = sw >= 1 ? -v : v; if(sw >= .5){ c = CB; f = FB; } }
      const Z = pinI(sp, "c" + i, F, clamp(sv, F.a, F.b), vs(sw >= .5 ? -v : v), c, { fs, p, stem:drag && drag.i === i ? at == null ? 0 : 1 : stem, f, sel:put && Pn.sel === i, o:cl > 0 && !pr ? lerp(1, .35, cl) : was && isS(k, "ord") && !R.p.includes(v) ? lerp(.35, 1, seg(G.e, 0, .4)) : 1 }); if(Z) H.push(Object.assign({ i }, Z));
    });
    if(cl > 0) R.p.forEach((v, i) => armI(sp, "ar" + i, F, v, u * (3 + i * .75) * lerp(1.15, 1, F.t), i ? CB : CA, { part:cl, sw:Math.max(3, u * .2) }));
    if(L){ const h = F.P(L.v); sp.push(lnS("mkl", F.P(L.v, -Math.min(rm, u * 6)), F.P(L.v, u * .4), COL.live, { sw:2.4, dash:"6 5", z:1 }), hdlS("mk", h, COL.live, u * .56)); G.H1 = { F, one:h }; } else G.H1 = { F, cards:H, top:b.y };
  }

  /* ---------------- tab 4: clues ---------------- */
  const winC = C => { const P = []; C.forEach(([k, n]) => { if(["cl", "fa", "at"].includes(k)) P.push(-absI(n), absI(n)); else if(k === "og" || k === "ol") P.push(n, -n); else P.push(n); }); let lo = Math.min(0, ...P) - 2, hi = Math.max(0, ...P) + 2; const F = fitsC(C); if(F.length && F.length < 40){ lo = Math.min(lo, F[0] - 1); hi = Math.max(hi, F[F.length - 1] + 1); } while(hi - lo < 10) hi - 0 < 0 - lo ? hi++ : lo--; return [Math.max(lo, -16), Math.min(hi, 16)]; };
  function chipsI(sp, F, st){ const u = G.u, w = Math.min(F.s * .92, u * 2.5), fs = Math.min(w * .52, u * 1.15); for(let v = Math.ceil(F.a); v <= F.b; v++){ const [f, c, o, tc] = st(v), p = F.P(v); sp.push(rawS("q" + v, `<rect x="${f1(p[0] - w / 2)}" y="${f1(p[1] - w / 2)}" width="${f1(w)}" height="${f1(w)}" rx="${f1(w * .24)}" fill="${f}" stroke="${c}" stroke-width="${v === 0 ? 3 : 2}"/>`, { z:2, o }), txS("qt" + v, p[0], p[1] + fs * .35, vs(v), { fs, c:tc || c, halo:false, fix:true, own:true, z:3, o })); } return w; }
  /* what a clue lets through, as a bar beside the line */
  function clueBar(sp, i, F, c, w, part, o){
    const u = G.u, col = [COL.times, CT, COL.step][i % 3], off = -(w / 2 + u * (.7 + i * 1.25)), fit = []; for(let v = Math.ceil(F.a); v <= F.b; v++) if(CLUE[c[0]].ok(v, c[1])) fit.push(v); let run = [], R2 = []; fit.forEach(v => { if(run.length && v !== run[run.length - 1] + 1){ R2.push(run); run = []; } run.push(v); }); if(run.length) R2.push(run);
    R2.forEach((r, j) => { const a = r[0], z = r[r.length - 1], ea = a <= Math.ceil(F.a) && CLUE[c[0]].ok(a - 1, c[1]), ez = z >= Math.floor(F.b) && CLUE[c[0]].ok(z + 1, c[1]), A = a - .4 - (ea ? .25 : 0), Z = z + .4 + (ez ? .25 : 0), m = (A + Z) / 2, p = F.P(lerp(m, A, part), off), q = F.P(lerp(m, Z, part), off); if(ea || ez) sp.push(linS(`b${i}_${j}`, p, q, col, { sw:4, h0:ea, h1:ez, z:2, o })); else sp.push(lnS(`b${i}_${j}`, p, q, col, { sw:4.4, z:2, o })); });
    const P0 = F.t ? [F.box.x + u * .75, F.P(0, off)[1] + u * .3] : [F.P(0, off)[0], F.box.y + u * 1];
    return P0;
  }
  function pClue(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), C = L ? live4(L) : q.C, r0 = L ? [-9, 9] : winC(C), n = r0[1] - r0[0], t = L ? 1 : R.up && b.h / n > 17 ? 0 : 1, nr = r0, F = lineI(b, [nr[0] - .3, nr[1] + .3], t, { fy:.68, fx:.62 }); if(G.card){ const F2 = lineI(b, r0, 1, { fy:.5 }); nlI(sp, "ln", F2, { st:1, nb:[] }); return; }
    const e0 = F.P(nr[0] - .6), e1 = F.P(nr[1] + .6); sp.push(linS("ax", e0, e1, COL.line, { sw:3, h0:true, z:1 }));
    const pick_ = isS(k, "pick"), P = pick_ ? needLive().pk : {}, F_ = L ? fitsC(C) : R.F, ck = pick_ && needLive().chk, on = i => L ? 1 : pg(k, "c" + (i + 1), .05, .75), fin = L ? 1 : pg(k, "all", 0, .8);
    const w = chipsI(sp, F, v => { if(pick_){ const y = P[v]; return ck && y ? R.ok(v) ? [FG, COL.ans, 1] : ["#ffe4e6", "#e11d48", 1] : y ? [SEL, COL.live, 1] : ["#fff", COL.line, 1]; } let out = 0; C.forEach((c, i) => { if(!CLUE[c[0]].ok(v, c[1])) out = Math.max(out, on(i)); }); return fin > .4 && F_.includes(v) ? [FG, COL.ans, 1] : [mixC("#ffffff", "#f1f5f9", out), mixC(COL.line, "#cbd5e1", out), 1, mixC(COL.line, "#94a3b8", out)]; });
    if(!pick_) C.forEach((c, i) => { if(on(i) > 0) clueBar(sp, i, F, c, w, on(i), 1); }); G.H1 = { F, chips:w };
    if(IDX.last != null && isS(k, "last") && S.votes.last != null){ const one = oneMore(q, R.F), c = one.L["abc".indexOf(S.votes.last)]; if(c) clueBar(sp, C.length, F, c[0], w, 1, 1); }
  }

  /* ---------------- always, sometimes, never ---------------- */
  function pAsn(sp, k, b){
    const q = S.q, R = S.R, s = R.s, u = G.u, L = liveAt(k), T = isS(k, "try") ? needLive() : L, F = lineI(b, R.r, L ? L.t : R.up ? 0 : 1, { fy:.6 }), st = tickI(F), nb = stepI(F, { both:true }), X = T ? [T.a, T.b] : isS(k, "ey") ? s.y : isS(k, "ez") || isS(k, "ans") ? s.z || s.y : null, opp = [2, 3, 5, 7, 8, 10].includes(q.i);
    if(T){ const Y = Object.assign({}, T, { op:opp }); if(s.n === 1) pPoint(sp, F, Object.assign({ v:T.a }, Y, { v:T.a }), nb, st); else { const h = {}; pTwo(sp, F, Y, nb, st); } return; }
    nlI(sp, "ln", F, { st, nb, av:X ? X.slice(0, s.n).flatMap(x => [[x, vs(x)]].concat(opp ? [[-x, vs(-x)]] : [])) : [] }); if(!X || G.card) return; const e = G.e < 1 && !isS(k, "ans") ? seg(G.e, .1, .9) : 1, rm = Math.min(archRoom(F), u * 8);
    X.slice(0, s.n).forEach((v, i) => { const c = i ? CB : CA, f = i ? FB : FA, tw = s.n === 2 && X[0] === X[1]; if(tw && i) return; armI(sp, "am" + i, F, v, -u * (1 + i * .8), c, { part:e }); sp.push(dotS("d" + i, F.P(v), c, u * .32)); numI(sp, "n" + i, F, v, vs(v), c, f); if(opp && v){ archI(sp, "ac" + i, F, v, e, c, rm, { o:.55 }); if(e >= .9) { const z = sideI(F, -v, vs(-v), u, u * .95); sp.push(txS("o" + i, z[0], z[1], vs(-v), { fs:u, c, bg:"#fff", bc:c, fix:true, own:true, z:4 })); } } });
  }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = (w, h, u) => innerHeight < 520 && K !== "read" ? "" : cardFig(w, Math.min(h, clamp(innerHeight - 556, 120, 220)), u), T = h => `<div class="taskL">${h}</div>`, big = h => `<span class="eqn">${h}</span>`, or = `<span class="vs">or</span>`;
    if(K === "read") return { t:R.C.t, s:"How far, and which way?", slot:T(`${R.nm}`), fig:fig(330, 214, 10), note:R.C.flat ? "" : `Zero is ${R.C.zero}. Each mark is 1 ${R.C.u1}.` };
    if(K === "word" || K === "zero") return { t:R.C.t, s:"One integer for it", slot:T(R.say), note:"Which integer says how far, and which way?" };
    if(K === "own1") return { t:"One integer", s:"How far, and which way?", slot:big(IN(q.v)), note:"Where does it go on the line? And its opposite?" };
    if(K === "scale") return { t:"Read the line", s:"Only two numbers are there", slot:T("Which number is the arrow at?"), fig:fig(520, 120, 12), note:"Start with what each mark is worth." };
    if(K === "six") return { t:"How far from zero?", s:"Think of both ways", slot:T(`Which integers are exactly ${q.n} from zero?`), note:"" };
    if(K === "apart") return { t:"Opposites", s:"The same size, the other way", slot:T(`Two opposites are ${q.D} apart. What are they?`), note:"Where is zero?" };
    if(K === "gap") return { t:"How far apart?", s:"From one integer to another", slot:big(`${IN(q.a)}<span class="vs">to</span>${IN(q.b)}`), note:"How far is it from one to the other?" };
    if(K === "half") return { t:"Halfway", s:"The same distance from both", slot:big(`${IN(q.a)}<span class="vs">and</span>${IN(q.b)}`), note:"Which integer is halfway between them?" };
    if(K === "cmp") return { t:"Which is greater?", s:R.C ? R.C.t : "Two integers", slot:big(`${R.C ? R.C.f(q.a) : IN(q.a)}${or}${R.C ? R.C.f(q.b) : IN(q.b)}`), note:"Decide first. Then we’ll put them on the line." };
    if(K === "owe") return { t:"Two questions", s:R.C.t, slot:T(`${OWE[q.c].say(q.w[0], q.a)}<br>${OWE[q.c].say(q.w[1], q.b)}`), note:`${OWE[q.c].q} ${OWE[q.c].q2}` };
    if(K === "chain") return { t:"Three at once", s:"Two signs in one line", slot:big(shufBy(q, q.L, "c").map(IN).join(`<span class="vs">,</span>`)), note:"Which one is true when we write them in a line with &lt; signs?" };
    if(K === "pq") return { t:"Any two integers", s:"Letters for the numbers", slot:big(`<i class="lv">p</i> &lt; <i class="lv">q</i>`), fig:fig(440, 100, 13), note:`<i class="lv">p</i> is less than <i class="lv">q</i>. What happens to the order when we take their opposites?` };
    if(K === "ord") return { t:"Put them in order", s:R.C ? R.C.t : "Cards for the line", slot:`<div class="cds">${q.L.map(x => `<span>${IN(x)}</span>`).join("")}</div>`, fig:fig(480, 70, 12), note:R.C ? `Each card is a ${R.C.what}${q.c === "temp" ? " in °C" : " in metres"}. Where does it go?` : "Where does each one go on the line?" };
    if(K === "fix") return { t:"What went wrong?", s:`${q.w}’s ascending order`, slot:big(listC(q.L)), note:`${q.w} wrote these in ascending order, from least to greatest. Is it right?` };
    if(K === "clue") return { t:"What could it be?", s:`${q.C.length} clues`, slot:T(q.C.map(clueS).join("<br>")), note:"Which integers fit all of the clues?" };
    return { t:"Always, sometimes, never?", s:"A statement about integers", slot:T(`“${R.s.h}”`), note:"Try some integers. Then decide." };
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  const ONE = ["read", "word", "zero", "own1", "scale", "six", "apart"], TWO = ["gap", "half", "cmp", "owe", "chain", "pq"], ORDK = ["ord", "fix"];
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind, t = R.up && IDX.turn == null ? 0 : 1;
    if(ONE.includes(K)) return { v:K === "word" || K === "own1" ? 0 : K === "zero" ? 4 : K === "six" ? -q.n : K === "apart" ? R.h : q.v, t, op:false, sw:null, from:0, chk:false, st:q.st || 1, ch:null };
    if(TWO.includes(K)) return { a:K === "chain" ? q.L[0] : q.a, b:K === "chain" ? q.L[1] : q.b, t, f:0, fr:[0, 0], op:false, ch:null };
    if(ORDK.includes(K)) return { P:{}, sel:null, chk:false, off:null, v:0, t, ch:null };
    if(K === "clue"){ const c = { gt:[1, -4], lt:[1, 3], cl:[0, 5] }; q.C.forEach(([k, n]) => { if(c[k]) c[k] = [1, n]; if(k === "neg") c.lt = [1, 0]; if(k === "og") c.lt = [1, -n]; if(k === "ol") c.gt = [1, -n]; }); if(!q.C.some(z => ["gt", "ol"].includes(z[0]))) c.gt[0] = 0; if(!q.C.some(z => ["lt", "neg", "og"].includes(z[0]))) c.lt[0] = 0; ["gt", "lt"].forEach(k => { c[k][1] = clamp(c[k][1], -8, 8); }); c.cl[1] = clamp(absI(c.cl[1]), 1, 9); return { pk:{}, chk:false, c, ch:null }; }
    const s = R.s, sg = s.sg || [1, 1]; return { a:s.sg ? 2 * sg[0] : 3, b:s.pair ? 3 : s.sg ? (s.dom ? -6 : 5 * sg[1]) : 7, t, f:0, fr:[0, 0], yes:[], no:[] };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); if(S.q.kind === "asn") noteA(S.live); return S.live; }
  const placed = () => S.live && S.live.key === qKey && S.live.P || {}, near3 = i => { const P = placed()[i], r = S.q.r; return P != null && absI(P - S.q.L[i]) <= .05 * (r[1] - r[0]) + 1e-9; };
  const live4 = L => ["gt", "lt", "cl"].filter(k => L.c[k][0]).map(k => [k, L.c[k][1]]);

  /* ---------------- the cards ---------------- */
  const arrB = (act, L) => `${chip(act, -1, L.t < .5 ? "▾" : "◂")}${chip(act, 1, L.t < .5 ? "▴" : "▸")}`;
  function putCard(){
    const L = needLive(), v = S.q.v, d = v - L.v, w = dirW(S.R);
    return `<div class="vHead">Where is ${IN(v)}?</div><div class="ovBtns">${arrB("mv", L)}${chip("chk", 1, "Check", " go")}</div>${L.chk ? vsay(d ? `The pointer is at ${IN(L.v)}. ${IN(v)} is ${d > 0 ? w[0] === "up" ? "further up" : "further to the right" : w[0] === "up" ? "further down" : "further to the left"}.` : `Yes: ${absI(v)} from zero.`, d ? "ask" : "good") : `<div class="tryL">Count from zero, or from the nearest number.</div>`}`;
  }
  function placeCard(){
    const L = needLive(), X = S.q.L, n = X.length, on = Object.keys(L.P).filter(i => L.P[i] != null).length, good = [...X.keys()].filter(near3).length;
    return `<div class="goL">${X.map((x, i) => chip("sel", i, IN(x), L.sel === i ? " on" : "")).join("")}</div><div class="ovBtns">${chip("nud", -1, S.R.up ? "▾" : "◂", "", L.sel == null)}${chip("nud", 1, S.R.up ? "▴" : "▸", "", L.sel == null)}${chip("chk", 1, "Check", " go", !on)}</div>${L.chk ? vsay(good === n ? "All of them are close." : `${good} of ${n} ${good === 1 ? "is" : "are"} close.${on < n ? ` ${n - on} still to place.` : ""}`, good === n ? "good" : "ask") : `<div class="tryL">${on ? `${on} of ${n} placed` : "Drag a card, or choose one and click the line."}</div>`}`;
  }
  function pickCard(){
    const q = S.q, R = S.R, L = needLive(), P = Object.keys(L.pk).filter(x => L.pk[x]).map(Number), ok = P.filter(R.ok).length, bad = P.length - ok, miss = R.F.length - ok;
    return `<div class="vHead">Which integers fit?</div><ul class="ck cks">${q.C.map(c => `<li><span>${clueS(c)}</span></li>`).join("")}</ul><div class="ovBtns">${chip("chk", 1, "Check", " go", !P.length)}${chip("clr", 1, "Clear", "", !P.length)}</div>${L.chk ? vsay(!bad && !miss ? `All ${R.F.length} of them, and nothing else.` : `${ok ? `${ok} of these ${ok === 1 ? "fits" : "fit"}.` : "None of these fit."}${bad ? ` ${bad} ${bad === 1 ? "doesn’t" : "don’t"}.` : ""}${miss ? " There are more to find." : ""}`, !bad && !miss ? "good" : "ask") : `<div class="tryL">${P.length ? `${P.length} chosen` : "Click a number to choose it. Click again to put it back."}</div>`}`;
  }
  /* always, sometimes, never: who is who, and what it says for them */
  function rolesA(L){ const s = S.R.s; if(s.n === 1) return [L.a]; if(!s.dom || s.dom(L.a, L.b)) return [L.a, L.b]; return s.dom(L.b, L.a) ? [L.b, L.a] : null; }
  function noteA(L){ const s = S.R.s, X = rolesA(L); if(!X) return; const k = X.join(), D = s.ok(...X) ? L.yes : L.no; if(!D.includes(k)) D.push(k); }
  function tryCard(){
    const L = needLive(), s = S.R.s, X = rolesA(L), ok = X && s.ok(...X), one = s.n === 1;
    return `<div class="stm">“${s.h}”</div>${one ? `<div class="ovBtns">${arrB("mv", L)}${chip("opp", 1, "Go to its opposite", "", !!s.sg || !L.a)}</div>` : `${stepr("sa", `<b class="cStart">Blue</b>`, IN(L.a), lim("a", L, -1), lim("a", L, 1))}${stepr("sb", `<b class="cStep">Orange</b>`, IN(L.b), lim("b", L, -1), lim("b", L, 1))}`}${X ? vsay(`${exS(s, X)} <b>${ok ? "True." : "Not true."}</b>`, ok ? "good" : "bad") : vsay(L.a === L.b ? "Use two different integers." : "They are the same distance from zero. Move one of them.", "ask")}<ul class="ck"><li class="${L.yes.length ? "y" : ""}">One where it is true</li><li class="${L.no.length ? "n" : ""}">One where it isn’t</li></ul>`;
  }
  const inR = v => v >= S.R.r[0] && v <= S.R.r[1];
  function lim(k, L, d){ const s = S.R.s, v = L[k] + d; if(!inR(v)) return true; if(S.q.kind !== "asn") return false; if(s.sg && Math.sign(v) !== s.sg[k === "a" ? 0 : 1]) return true; return false; }
  function rngOf(L){ const st = S.q.kind === "scale" ? L.st : 1; return S.q.kind === "scale" ? [-10 * st, 10 * st, st] : [...S.R.r, 1]; }

  /* things to make in Explore. Each one can be done with what is there */
  const top1 = L => rngOf(L)[1] / rngOf(L)[2], CH = {
    one:[L => { const n = rnd(2, top1(L)) * rngOf(L)[2]; return { h:`Put it ${vs(n)} from zero, on the negative side.`, ok:v => v === -n }; }, L => { const n = rnd(1, top1(L)) * rngOf(L)[2] * pick([1, -1]); return { h:`Put it where its opposite is ${IN(n)}.`, ok:v => v === -n }; }, L => { const n = rnd(2, top1(L)) * rngOf(L)[2]; return { h:`Put it ${vs(2 * n)} from its opposite.`, ok:v => absI(v) === n }; }, () => ({ h:"Put it on the integer that is its own opposite.", ok:v => v === 0 }), L => { const s = rngOf(L)[2], a = rnd(1, Math.max(1, top1(L) - 5)) * s, d = rnd(2, 4) * s; return { h:`Put it at the number that is ${vs(d)} less than ${IN(-a)}.`, ok:v => v === -a - d }; }, L => { const s = rngOf(L)[2], a = rnd(1, 3) * s, d = rnd(4, Math.min(6, top1(L))) * s; return { h:`Put it at the number that is ${vs(d)} more than ${IN(-a)}.`, ok:v => v === d - a }; }],
    two:[() => ({ h:"Make blue greater, with orange further from zero.", ok:(a, b) => a > b && absI(b) > absI(a) }), () => ({ h:"Make blue less than orange, and closer to zero.", ok:(a, b) => a < b && absI(a) < absI(b) }), () => ({ h:"Make them opposites.", ok:(a, b) => a === -b && a !== 0 }), () => { const d = rnd(5, 12); return { h:`Make them ${d} apart, with zero between them.`, ok:(a, b) => absI(a - b) === d && a * b < 0 }; }, () => { const d = rnd(2, 5); return { h:`Make them both negative, and ${d} apart.`, ok:(a, b) => absI(a - b) === d && a < 0 && b < 0 }; }, () => { const m = pick([-3, -2, -1, 1, 2]); return { h:`Make ${IN(m)} halfway between them.`, ok:(a, b) => a + b === 2 * m && a !== b }; }, () => ({ h:"Make both of them less than their opposites, with blue greater than orange.", ok:(a, b) => a < 0 && b < 0 && a > b })],
    clue:[() => ({ h:"Leave exactly 1 integer.", ok:F => F && F.length === 1 }), () => ({ h:"Leave no integers at all.", ok:F => F && !F.length }), () => { const n = rnd(3, 6), p = rnd(1, n - 2); return { h:`Leave ${n} integers, with ${p} of them positive.`, ok:F => F && F.length === n && F.filter(x => x > 0).length === p }; }, () => { const v = -rnd(2, 7); return { h:`Leave only ${IN(v)}.`, ok:F => F && F.length === 1 && F[0] === v }; }, () => { const n = pick([3, 5, 7, 9]); return { h:`Leave ${n} integers with only one clue.`, ok:(F, L) => F && F.length === n && live4(L).length === 1 }; }]
  };
  function chalOrd(L){ const o = S.R.o, C = [], [lo, hi] = S.R.r; for(let i = 1; i < o.length; i++) if(o[i] - o[i - 1] > 1) C.push({ h:`Put the pointer between ${IN(o[i - 1])} and ${IN(o[i])}.`, ok:v => v > o[i - 1] && v < o[i] }); o.forEach(x => { if(!o.includes(x + 1) && x + 1 <= hi) C.push({ h:`Put it at the first integer greater than ${IN(x)}.`, ok:v => v === x + 1 }); }); if(o[0] > lo) C.push({ h:"Make it less than every card.", ok:v => v < o[0] }); return pick(C); }
  const finC = L => L.c.cl[0] || L.c.gt[0] && L.c.lt[0], fitL = L => finC(L) ? fitsC(live4(L)) : null;
  const okCh = (c, L) => { const K = S.q.kind; return !!(c && (ONE.includes(K) ? c.ok(L.v) : TWO.includes(K) ? c.ok(L.a, L.b) : ORDK.includes(K) ? c.ok(L.v) : c.ok(fitL(L), L))); };
  function newChal(L){ const K = S.q.kind, G_ = ONE.includes(K) ? CH.one : TWO.includes(K) ? CH.two : CH.clue; for(let i = 0; i < 60; i++){ const c = ORDK.includes(K) ? chalOrd(L) : pick(G_)(L); if(!okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  const turnB = L => chip("turn", 1, L.t < .5 ? "Lay the line flat" : "Stand the line up");
  function liveCard(){
    const L = needLive(), q = S.q, K = q.kind, c = L.ch, done = okCh(c, L);
    if(K === "asn") return tryCard() + `<div class="ovBtns">${turnB(L)}</div>`;
    if(ONE.includes(K)){
      const v = Math.round(L.v), r = rngOf(L), SCL = [1, 2, 5, 10, 20, 25, 50, 100]; return `<div class="bigN">${IN(v)}</div>${tiles([tile("Direction", v ? wayW(v) : "none", "wd"), tile("Size", vs(absI(v))), tile("Opposite", IN(oppV(v)), "cStep")])}${K === "scale" ? stepr("scl", "Each mark is worth", L.st, L.st <= 1, L.st >= 100) : ""}<div class="ovBtns">${arrB("mv", L)}${chip("opp", 1, "Go to its opposite", "", !v)}${tog("shop", L.op, "Show its opposite")}${turnB(L)}</div>${chalB(L, c && c.h, done)}`;
    }
    if(TWO.includes(K)){
      const a = Math.round(L.a), b = Math.round(L.b), pq = K === "pq", P = `<i class="lv">p</i>`, Q = `<i class="lv">q</i>`; if(pq) return `${stepr("sa", P, IN(a), lim("a", L, -1), lim("a", L, 1))}${stepr("sb", Q, IN(b), lim("b", L, -1), lim("b", L, 1))}${vsay(`<span class="nw">${P} ${LTGT(a, b)} ${Q}</span>, and the opposite of ${P} ${a === b ? "is equal to" : a < b ? "is greater than" : "is less than"} the opposite of ${Q}: ${HL(oppV(a), oppV(b))}.`, "ask")}<div class="ovBtns">${chip("flip", 1, "Go to their opposites")}${tog("shop", L.op, "Show opposites")}${turnB(L)}</div>`;
      return `${stepr("sa", `<b class="cStart">Blue</b>`, IN(a), lim("a", L, -1), lim("a", L, 1))}${stepr("sb", `<b class="cStep">Orange</b>`, IN(b), lim("b", L, -1), lim("b", L, 1))}${tiles([tile("Greater", a === b ? "equal" : IN(Math.max(a, b)), a === b ? "cG wd" : "cG"), tile("Further from 0", absI(a) === absI(b) ? "same" : IN(absI(a) > absI(b) ? a : b), absI(a) === absI(b) ? "wd" : ""), tile("Apart", vs(absI(a - b)))])}${vsay(HL(a, b), "ask")}<div class="ovBtns">${chip("flip", 1, "Go to their opposites")}${tog("shop", L.op, "Show opposites")}${turnB(L)}</div>${chalB(L, c && c.h, done)}`;
    }
    if(ORDK.includes(K)){ const o = S.R.o, v = L.v, lo = o.filter(x => x < v).pop(), hi = o.find(x => x > v), w = o.includes(v) ? `Exactly at ${IN(v)}.` : lo == null ? `Less than ${IN(hi)}, so less than every card.` : hi == null ? `Greater than ${IN(lo)}, so greater than every card.` : `Greater than ${IN(lo)}, and less than ${IN(hi)}.`; return `<div class="bigN">${IN(v)}</div>${vsay(w, "ask")}<div class="ovBtns">${arrB("mv", L)}${turnB(L)}</div>${chalB(L, c && c.h, done)}`; }
    /* the clue maker */
    const F = fitL(L), n = live4(L).length, row = (k, t, lo, hi) => `<div class="clr">${tog("on" + k, L.c[k][0], t)}${stepr("n" + k, "", IN(L.c[k][1]), !L.c[k][0] || L.c[k][1] <= lo, !L.c[k][0] || L.c[k][1] >= hi)}</div>`;
    return `${row("gt", "Greater than", -9, 8)}${row("lt", "Less than", -8, 9)}${row("cl", "Closer to 0 than", 1, 9)}${vsay(!n ? "No clues yet, so every integer fits." : !F ? "They never stop. Add a clue to end them." : !F.length ? "No integer fits." : `${cap(intN(F.length))}: ${F.length > 9 ? `from ${IN(F[0])} to ${IN(F[F.length - 1])}` : listC(F)}.`, "ask")}${chalB(L, c && c.h, done)}`;
  }

  /* ---------------- hands on the board ---------------- */
  const setOne = (L, v) => { const r = rngOf(L), K = S.q.kind, n = clamp(Math.round(v / r[2]) * r[2], r[0], r[1]); if(K === "asn"){ const s = S.R.s; L.a = s.sg && Math.sign(n) !== s.sg[0] ? s.sg[0] : n; noteA(L); } else L.v = n; L.chk = false; };
  function setTwo(L, i, v){
    const r = S.R.r, k = i ? "b" : "a", s = S.q.kind === "asn" ? S.R.s : null; let n = clamp(Math.round(v), r[0], r[1]); if(s && s.sg && Math.sign(n) !== s.sg[i]) n = s.sg[i];
    L[k] = n; if(s && s.pair){ const o = i ? "a" : "b", g = Math.sign(L[o]) || 1; if(!n){ L[k] = n = Math.sign(v) >= 0 ? 1 : -1; } L[o] = g * absI(n); } if(s) noteA(L);
  }
  const cardAt = p => { const Z = G.H1; return Z && Z.cards ? Z.cards.slice().reverse().find(h => absI(p[0] - h.x) < Math.max(h.w / 2 + 4, 20) && absI(p[1] - h.y) < Math.max(h.h / 2 + 3, 18)) : null; };
  const pinHit = p => { const Z = G.H1; if(!Z || !Z.two) return null; const I = Z.two.filter(h => absI(p[0] - h.p[0]) < Math.max(h.w / 2 + 4, 20) && absI(p[1] - h.p[1]) < Math.max(h.h / 2 + 4, 18)); if(I.length) return I[I.length - 1]; const D = Z.two.map(h => ({ h, d:dist(p, h.d) })).filter(x => x.d < Math.max(G.u * 1.5, 24)).sort((a, b) => a.d - b.d || b.h.i - a.h.i); return D.length ? D[0].h : null; };
  const onAxis = (p, w) => { const Z = G.H1; if(!Z) return false; const v = Z.F.V(p); return absI(Z.F.off(p)) < w && v > Z.F.a - .6 && v < Z.F.b + .6; };
  function handDown(p){
    if(!liveOn() || S.go) return false; const L = needLive(), Z = G.H1, F = Z && Z.F; if(!F) return false;
    if(Z.chips){ if(curId() !== "pick" || !onAxis(p, Math.max(Z.chips * .62, 16))) return false; const v = Math.round(F.V(p)); if(v < Math.ceil(F.a) || v > F.b) return false; L.pk[v] = !L.pk[v]; L.chk = false; REST.clear(); draw(); return false; }
    if(Z.cards){
      const h = cardAt(p); if(h){ L.sel = h.i; S.drag = { i:h.i, off:[h.x - p[0], h.y - p[1]], from:p, x:h.x, y:h.y, moved:false }; REST.clear(); return true; }
      if(L.sel != null && onAxis(p, G.u * 2)){ putAt(L.sel, F.V(p)); draw(); } return false;
    }
    if(Z.two && !(S.q.kind === "asn" && S.R.s.n === 1)){ const h = pinHit(p); if(!h) return false; S.drag = { two:h.i, dv:(h.i ? L.b : L.a) - F.V(p) }; return true; }
    if(Z.one && (dist(p, Z.one) < Math.max(G.u * 1.6, 26) || onAxis(p, G.u * 1.7))){ const near = dist(p, Z.one) < Math.max(G.u * 1.6, 26); S.drag = { one:true, dv:near ? (S.q.kind === "asn" ? L.a : L.v) - F.V(p) : 0 }; if(!near) setOne(L, F.V(p)); return true; }
    return false;
  }
  /* a card keeps its row while nothing there touches it; if something does, it takes the first free one */
  function putAt(i, v){ const L = needLive(), r = S.q.r, F = G.H1 && G.H1.F, X = S.q.L; L.P[i] = clamp(Math.round(v), r[0], r[1]); L.rw = L.rw || {};
    if(F){ const fs = ordFs(F.box), T = Object.keys(L.P).filter(j => +j !== +i && L.P[j] != null).map(j => [L.P[j], pinW(vs(X[j]), fs), L.rw[j] || 0]), w = pinW(vs(X[i]), fs), free = l => !T.some(([x, z, m]) => m === l && apartI(F, x, L.P[i], z, w, fs)); if(L.rw[i] == null || !free(L.rw[i])) L.rw[i] = freeLv(F, T, L.P[i], w, fs); }
    L.chk = false; REST.clear(); }
  function handMove(p){
    const D = S.drag, Z = G.H1; if(!D || !Z) return; const L = needLive(), F = Z.F;
    if(D.one){ setOne(L, F.V(p) + D.dv); return; } if(D.two != null){ setTwo(L, D.two, F.V(p) + D.dv); return; }
    if(!D.moved && dist(p, D.from) < 6) return; D.moved = true; const b = F.box; D.x = clamp(p[0] + D.off[0], b.x + 10, b.x + b.w - 10); D.y = clamp(p[1] + D.off[1], b.y + 8, b.y + b.h - 8); if(F.t) D.y = Math.min(D.y, F.Z[1] - G.u * 1.2); else D.x = Math.min(D.x, F.Z[0] - G.u * 1.2); putAt(D.i, F.V([D.x, D.y]));
  }
  function handUp(){ const D = S.drag; if(!D || D.i == null || !D.moved) return; const L = needLive(), F = G.H1.F, fs = ordFs(F.box), A = pinAt(F, L.P[D.i], vs(S.q.L[D.i]), { fs, gap:G.u * 1.1, lv:(L.rw || {})[D.i] || 0 }), Q = keepX(A.p, A.w, F.box); L.off = [D.i, D.x - Q[0], D.y - Q[1]]; goLive({ off:[D.i, 0, 0] }, 220, () => { L.off = null; }); }
  function handOver(p){ if(!liveOn() || !G.H1) return ""; const Z = G.H1; if(Z.chips) return curId() === "pick" && onAxis(p, Math.max(Z.chips * .62, 16)) ? "pointer" : ""; if(Z.cards) return cardAt(p) ? "grab" : needLive().sel != null && onAxis(p, G.u * 2) ? "pointer" : ""; if(Z.two && !(S.q.kind === "asn" && S.R.s.n === 1)) return pinHit(p) ? "grab" : ""; return Z.one && (dist(p, Z.one) < Math.max(G.u * 1.6, 26) || onAxis(p, G.u * 1.7)) ? "grab" : ""; }

  function onAct(act, v){
    if(!liveOn() || S.go) return; const L = needLive(), q = S.q, K = q.kind, d = +v, asn = K === "asn";
    if(act === "turn"){ goLive({ t:L.t < .5 ? 1 : 0 }, 1000, () => { L.t = Math.round(L.t); }); return; }
    if(act === "mv"){ if(ORDK.includes(K)) L.v = clamp(L.v + d, ...S.R.r); else setOne(L, (asn ? L.a : L.v) + d * rngOf(L)[2]); }
    else if(act === "chk"){ L.chk = true; REST.clear(); }
    else if(act === "opp"){ const x = asn ? L.a : L.v; if(!x) return; L.from = x; L.sw = 0; goLive({ sw:1 }, 1300, () => { L.sw = null; if(asn){ L.a = -x; noteA(L); } else L.v = -x; draw(); }); return; }
    else if(act === "shop") L.op = !L.op;
    else if(act === "scl"){ const Z = [1, 2, 5, 10, 20, 25, 50, 100], i = clamp(Z.indexOf(L.st) + d, 0, Z.length - 1), m = L.v / L.st; L.st = Z[i]; L.v = m * L.st; L.ch = null; }
    else if(act === "sa" || act === "sb") setTwo(L, act === "sb" ? 1 : 0, L[act[1]] + d + (asn && S.R.s.pair && L[act[1]] + d === 0 ? d : 0));
    else if(act === "flip"){ L.fr = [L.a, L.b]; L.f = 0; goLive({ f:1 }, 1500, () => { L.a = oppV(L.fr[0]); L.b = oppV(L.fr[1]); L.f = 0; draw(); }); return; }
    else if(act === "sel"){ L.sel = L.sel === d ? null : d; REST.clear(); } else if(act === "nud" && L.sel != null) putAt(L.sel, (L.P[L.sel] == null ? 0 : L.P[L.sel]) + d * Math.max(1, Math.round((q.r[1] - q.r[0]) / 40)));
    else if(act === "clr"){ L.pk = {}; L.chk = false; REST.clear(); }
    else if(/^on(gt|lt|cl)$/.test(act)) L.c[act.slice(2)][0] = L.c[act.slice(2)][0] ? 0 : 1;
    else if(/^n(gt|lt|cl)$/.test(act)){ const k = act.slice(1), B = { gt:[-9, 8], lt:[-8, 9], cl:[1, 9] }[k]; L.c[k][1] = clamp(L.c[k][1] + d, ...B); }
    else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AO(){ return AO; },
      get ASN(){ return ASN; },
      get ASW(){ return ASW; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CLUE(){ return CLUE; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FA(){ return FA; },
      get FB(){ return FB; },
      get FG(){ return FG; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HL(){ return HL; },
      get HOLD(){ return HOLD; },
      get HS(){ return HS; },
      get ICON(){ return ICON; },
      get IDX(){ return IDX; },
      get IN(){ return IN; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LTGT(){ return LTGT; },
      get LV(){ return LV; },
      get MAG(){ return MAG; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NAMES(){ return NAMES; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ONE(){ return ONE; },
      get OP(){ return OP; },
      get ORD(){ return ORD; },
      get ORDK(){ return ORDK; },
      get OVS(){ return OVS; },
      get OWE(){ return OWE; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SAYS(){ return SAYS; },
      get SEL(){ return SEL; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get ST3(){ return ST3; },
      get STEPS(){ return STEPS; },
      get STEPS_I(){ return STEPS_I; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get THINGS(){ return THINGS; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get ZEROS(){ return ZEROS; },
      get ZERO_W(){ return ZERO_W; },
      get abQ(){ return abQ; },
      get absI(){ return absI; },
      get absR(){ return absR; },
      get an(){ return an; },
      get apartI(){ return apartI; },
      get archI(){ return archI; },
      get archP(){ return archP; },
      get archRoom(){ return archRoom; },
      get armI(){ return armI; },
      get arrB(){ return arrB; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get awayW(){ return awayW; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardAt(){ return cardAt; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chainH(){ return chainH; },
      get chalB(){ return chalB; },
      get chalOrd(){ return chalOrd; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsI(){ return chipsI; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clueBar(){ return clueBar; },
      get clueOk(){ return clueOk; },
      get clueS(){ return clueS; },
      get cmpQ(){ return cmpQ; },
      get cmpS(){ return cmpS; },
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
      get dirW(){ return dirW; },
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
      get endsS(){ return endsS; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exS(){ return exS; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finC(){ return finC; },
      get firstLive(){ return firstLive; },
      get fitL(){ return fitL; },
      get fitsC(){ return fitsC; },
      get fixL(){ return fixL; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get freeLv(){ return freeLv; },
      get fsP(){ return fsP; },
      get furth(){ return furth; },
      get gBtn(){ return gBtn; },
      get gapQ(){ return gapQ; },
      get gcd(){ return gcd; },
      get gone(){ return gone; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopsI(){ return hopsI; },
      get idAt(){ return idAt; },
      get inR(){ return inR; },
      get inp(){ return inp; },
      get intN(){ return intN; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keepX(){ return keepX; },
      get kindOf(){ return kindOf; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lim(){ return lim; },
      get linS(){ return linS; },
      get lineI(){ return lineI; },
      get listAnd(){ return listAnd; },
      get listC(){ return listC; },
      get live4(){ return live4; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get lnS(){ return lnS; },
      get lowF(){ return lowF; },
      get lowW(){ return lowW; },
      get ltgt(){ return ltgt; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get near3(){ return near3; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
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
      get noteA(){ return noteA; },
      get numI(){ return numI; },
      get numV(){ return numV; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onAxis(){ return onAxis; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneMore(){ return oneMore; },
      get oneText(){ return oneText; },
      get oppQ(){ return oppQ; },
      get oppV(){ return oppV; },
      get oppW(){ return oppW; },
      get optsL(){ return optsL; },
      get ordFs(){ return ordFs; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pAsn(){ return pAsn; },
      get pChain(){ return pChain; },
      get pClue(){ return pClue; },
      get pCmp(){ return pCmp; },
      get pGap(){ return pGap; },
      get pN(){ return pN; },
      get pOne(){ return pOne; },
      get pOrd(){ return pOrd; },
      get pPoint(){ return pPoint; },
      get pScale(){ return pScale; },
      get pSix(){ return pSix; },
      get pTwo(){ return pTwo; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickCard(){ return pickCard; },
      get pinAt(){ return pinAt; },
      get pinF(){ return pinF; },
      get pinHit(){ return pinHit; },
      get pinI(){ return pinI; },
      get pinW(){ return pinW; },
      get plS(){ return plS; },
      get plU(){ return plU; },
      get placeCard(){ return placeCard; },
      get placeS(){ return placeS; },
      get placed(){ return placed; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get putAt(){ return putAt; },
      get putCard(){ return putCard; },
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
      get rideRm(){ return rideRm; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rngOf(){ return rngOf; },
      get rodS(){ return rodS; },
      get rolesA(){ return rolesA; },
      get roomK(){ return roomK; },
      get rowsI(){ return rowsI; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayB(){ return sayB; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setOne(){ return setOne; },
      get setTab(){ return setTab; },
      get setTwo(){ return setTwo; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideI(){ return sideI; },
      get signQ(){ return signQ; },
      get signed(){ return signed; },
      get spanI(){ return spanI; },
      get stepI(){ return stepI; },
      get stepr(){ return stepr; },
      get stepsApart(){ return stepsApart; },
      get stepsAsn(){ return stepsAsn; },
      get stepsChain(){ return stepsChain; },
      get stepsClue(){ return stepsClue; },
      get stepsCmp(){ return stepsCmp; },
      get stepsFix(){ return stepsFix; },
      get stepsFor(){ return stepsFor; },
      get stepsGap(){ return stepsGap; },
      get stepsHalf(){ return stepsHalf; },
      get stepsOrd(){ return stepsOrd; },
      get stepsOwe(){ return stepsOwe; },
      get stepsOwn1(){ return stepsOwn1; },
      get stepsPq(){ return stepsPq; },
      get stepsRead(){ return stepsRead; },
      get stepsScale(){ return stepsScale; },
      get stepsSix(){ return stepsSix; },
      get stepsWord(){ return stepsWord; },
      get stepsZero(){ return stepsZero; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get symR(){ return symR; },
      get tabX(){ return tabX; },
      get temMinus(){ return temMinus; },
      get tickI(){ return tickI; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilt(){ return tilt; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get top1(){ return top1; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tryCard(){ return tryCard; },
      get tsp(){ return tsp; },
      get turnB(){ return turnB; },
      get turnStep(){ return turnStep; },
      get two(){ return two; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upNow(){ return upNow; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayW(){ return wayW; },
      get wholeS(){ return wholeS; },
      get whyC(){ return whyC; },
      get winC(){ return winC; },
      get wrongGap(){ return wrongGap; },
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
   SIZE AND ORDER (so) — an integer is a direction and a size: which side
   of zero, and how far. Read and place integers, which is greater and
   which is further from zero, order, and every integer that fits. From
   How Far, Which Way? NESA dot points 1 to 4.
   ===================================================================== */
const { THINGS, SAYS, ZEROS, CLUE, OWE, clueS, fitsC, ASN } = HF;
const SIDE = { temp:["below 0°C", "above 0°C"], sea:["below sea level", "above sea level"], lift:["below the ground floor", "above the ground floor"], bank:["money that is owed", "money to spend"], golf:["under par", "over par"], time:["before lift-off", "after lift-off"] };
const whySd = (c, v) => `${cap(SIDE[c][v < 0 ? 0 : 1])} is ${v < 0 ? "negative" : "positive"}: ${IN(v)}.`;
/* −8 and −3: the one that is further to the right is greater */
const whyGr = (a, b) => { const g = Math.max(a, b), l = Math.min(a, b); return a < 0 && b < 0 ? `Both are less than zero. ${IN(g)} is closer to zero, so it is further to the right: ${sL_(l, g)}.` : `${l < 0 && g >= 0 ? `${IN(l)} is less than zero, and ${IN(g)} isn’t` : `${IN(g)} is further to the right`}: ${sL_(l, g)}.`; };
const sL_ = (a, b) => `<span class="nw">${vs(a)} ${LT_(a, b)} ${vs(b)}</span>`;
const pairI = level => { const f = { sweet:() => { const a = rnd(1, 5), b = a + rnd(2, 4); return pick([[-a, -b], [-b, a], [-a, -b], [b, -a - 1]]); }, mild:() => { const a = rnd(2, 12), b = a + rnd(1, 8); return pick([[-a, -b], [-a, -b], [-b, a], [a, -b]]); }, medium:() => { const t = rnd(2, 9); return pick([[-t, -(10 * t + rnd(0, 9))], [-rnd(12, 60), -rnd(61, 98)], [-t, -rnd(10, 19)]]); }, spicy:() => { const a = rnd(101, 140), b = rnd(12, 99); return [-a, -b]; } }[level], z = until(f, ([a, b]) => absI(a) !== absI(b)); return half() ? z : [z[1], z[0]]; };

/* ---------- what is it? ---------- */
function soRead(level){
  const i = rnd(0, THINGS.length - 1), z = THINGS[i], v = z.s * rnd(...z.r), c = z.c, a = c === "lift" ? -6 : -10, b = 10, dir = c === "lift" ? ["below the ground floor", "above the ground floor"] : c === "sea" ? ["below sea level", "above sea level"] : ["below zero", "above zero"], Q0 = { temp:"What is the temperature?", sea:`How high is ${lc(z.w).replace(/^a /, "the ")}?`, lift:"Which floor is the lift at?" }[c], N = { temp:"degrees", sea:"metres", lift:"floors" }[c];
  return FORMQ({ cat:"so-read", key:"read" + c, q:`${Q0} Write it as an integer.`, pic:upQ({ c, a, b, nb:c === "lift" ? 2 : 5, at:[[v, "?", COLI.q, COLI.qF]], aria:`An upright line from ${a} to ${b}. The mark is ${absI(v)} ${v < 0 ? "below" : "above"} zero` }), ...hfQ({ kind:"read", i, v }, { start:"way", stop:"way" }), land:"wr", sig:String(v) + c,
    why:() => `It is ${absI(v)} ${N} ${v < 0 ? dir[0] : dir[1]}. That is ${v < 0 ? `on the negative side, so it is ${IN(v)}` : `on the positive side, so it is ${IN(v)}`}.` },
    [rowOrd("Which side of zero?", [[dir[1], "Look where the mark is."], [dir[0], "Look where the mark is."]], v < 0 ? 1 : 0), rowF("How far from zero?", Fi(absI(v), [[v, "How far is a size, so it has no sign."], [absI(v) + 1, "Count the spaces, not the marks."]])), rowF("The integer", Fi(v, [[-v, `Which side of zero is it on?`]]))]);
}
function soSort(level){
  const P = shuffle(SAYS.map((z, i) => i)).slice(0, 14).filter((x, i, L) => L.findIndex(y => SAYS[y][0] === SAYS[x][0]) === i), neg = P.filter(i => SAYS[i][1] < 0), pos = P.filter(i => SAYS[i][1] > 0); if(neg.length < 1 || pos.length < 1) return null;
  const U = shuffle([...neg.slice(0, 2), ...pos.slice(0, 4 - 1 - Math.min(2, neg.length))]).slice(0, 3), W = pick(PEOPLE), [c0, z0] = pick(ZEROS.filter(z => !U.some(i => SAYS[i][0] === z[0]))) || ZEROS[0], L = shuffle(U.map(i => { const [c, s, f, lo, hi] = SAYS[i], n = rnd(lo, hi); return [f(n, W), s < 0 ? "n" : "p", `${whySd(c, s * n)}`]; }).concat([[z0(W), "z", "That is the place where we start counting: 0."]]));
  return SORTQ({ cat:"so-read", key:"sort", keep:true, sig:L.map(z => z[0]).join(), q:"Is each one a positive integer, a negative integer or zero?", nudge:"Which side of zero is it on?", why:() => L.map(z => z[2]).join(" ") }, L.map(z => [z[0], z[1]]), [["p", "Positive"], ["n", "Negative"], ["z", "Zero"]]);
}
function soWord(level){
  const mk = i => { const [c, s, f, lo, hi] = SAYS[i], w = pick(PEOPLE), n = rnd(lo, hi); return { i, c, v:s * n, t:f(n, w), w }; };
  if(level === "sweet"){ const z = mk(half(.7) ? 2 * rnd(0, 5) : 2 * rnd(0, 5) + 1); return NUMQ({ cat:"so-read", key:"word", q:`${z.t} Write it as an integer.`, ...hfQ({ kind:"word", i:z.i, v:z.v, w:z.w }, { after:true, land:"in" }), calc:false, why:() => whySd(z.c, z.v) }, [Fi(z.v, [[-z.v, `The size is right. It is ${SIDE[z.c][z.v < 0 ? 0 : 1]}, so which side of zero?`]])], "@0@"); }
  const Z = until(() => shuffle(upTo(12)).slice(0, 3).map(mk), L => new Set(L.map(z => z.c)).size === 3 && L.filter(z => z.v < 0).length === 2);
  return FORMQ({ cat:"so-read", key:"word3", sig:Z.map(z => z.t).join(), q:"Write each one as an integer.", why:() => Z.map(z => whySd(z.c, z.v)).join(" ") }, Z.map(z => rowF(z.t, Fi(z.v, [[-z.v, `${cap(SIDE[z.c][z.v < 0 ? 0 : 1])}: which side of zero is that?`]]))));
}

/* ---------- on a number line ---------- */
function soPut(level){
  const O_ = { sweet:() => ({ a:-8, b:8, st:1, nb:2, X:some(3, -7, 7, L => L.filter(v => v < 0).length === 2 && !L.includes(0) && L.every((v, i) => L.every((w, j) => j === i || absI(v - w) > 1)) && new Set(L.map(absI)).size === 3) }), mild:() => ({ a:-20, b:20, st:1, nb:10, X:some(3, -19, 19, L => L.filter(v => v < 0).length === 2 && L.every((v, i) => v % 10 && absI(v) > 2 && L.every((w, j) => j === i || absI(v - w) > 3)) && new Set(L.map(absI)).size === 3) }), medium:() => { const k = pick([5, 10, 20]), X = some(3, -9, 9, L => L.filter(v => v < 0).length === 2 && !L.includes(0) && L.every((v, i) => L.every((w, j) => j === i || absI(v - w) > 1)) && new Set(L.map(absI)).size === 3 && !L.some(v => absI(v) === 5 || absI(v) === 10)); return { a:-10 * k, b:10 * k, st:k, lab:[0, 5 * k], X:X.map(v => v * k), k }; } }[level](), { a, b, st, nb, lab, k } = O_, X = shuffle(O_.X.map(v => ({ v })));
  return BDQ({ cat:"so-line", key:"put", q:`Put ${listAnd(X.map(z => IN(z.v)))} on the number line.`, why:() => `${level === "medium" ? `There are 5 spaces from 0 to ${vs(5 * k)}, so each one is ${vs(k)}. ` : ""}${X.map(z => `${IN(z.v)} is ${pl_(absI(z.v) / st, "space")} to the ${z.v < 0 ? "left" : "right"} of 0.`).join(" ")}` },
    { mode:"line", X, a, b, st, nb, lab, snap:st, whyX:(i, v) => v === -X[i].v ? `${IN(X[i].v)} is on the other side of 0.` : Math.sign(v) !== Math.sign(X[i].v) ? `${IN(X[i].v)} is ${X[i].v < 0 ? "less" : "greater"} than 0, so it goes to the ${X[i].v < 0 ? "left" : "right"} of it.` : `You put ${IN(X[i].v)} at ${IN(v)}. ${k ? `Each space is ${vs(k)}.` : absI(X[i].v) > absI(v) ? "It is further from 0." : "It is closer to 0."}` });
}
function soArrow(level){
  if(level === "sweet"){ const v = until(() => rnd(-9, 9), v => v % 5 && (v < 0 || half(.2))); return NUMQ({ cat:"so-line", key:"arrow", q:"Which integer is the arrow pointing to?", pic:lineI_({ a:-10, b:10, st:1, nb:5, pin:[v], aria:"A number line from −10 to 10. An arrow points at one of the marks" }), calc:false, sig:String(v), why:() => `It is ${pl_(absI(v), "space")} to the ${v < 0 ? "left" : "right"} of 0: ${IN(v)}.` }, [Fi(v, [[-v, "Which side of 0 is it on?"], [v < 0 ? -10 - v : 10 - v, `Count from 0, not from ${IN(v < 0 ? -10 : 10)}.`], [v < -5 ? -5 + (absI(v) - 5) : null, `To the left of ${IN(-5)} the numbers go ${IN(-6)}, ${IN(-7)}, and so on.`], [v < 0 && v > -5 ? -5 - (5 + v) : null, `Between ${IN(-5)} and 0 the numbers are ${IN(-4)}, ${IN(-3)}, ${IN(-2)} and ${IN(-1)}.`]].filter(z => z[1]))], "@0@"); }
  const st = pick(level === "mild" ? [2, 5, 10] : [20, 25, 50, 200]), k = pick([4, 5]), m = -until(() => rnd(3, 9), x => x !== k && x !== st), v = m * st;
  return NUMQ({ cat:"so-line", key:"scale", q:"The spaces are all the same size. Which integer is the arrow pointing to?", pic:lineI_({ a:-10 * st, b:Math.max(k + 1, 6) * st, st, lab:[0, k * st], pin:[v], aria:`A number line with marks. Only 0 and ${k * st} are written` }), ...hfQ({ kind:"scale", st, k, v }, { start:"each", stop:"each", help:["each"], land:"num" }), same:false, calc:false, sig:[st, k, v].join(),
    why:() => `There are ${k} spaces from 0 to ${vs(k * st)}, so each one is ${vs(st)}. The arrow is ${absI(m)} spaces to the left of 0: ${IN(v)}.` }, [Fi(v, [[-v, "Which side of 0 is it on?"], [m, `That counts the spaces. Each space is worth ${vs(st)}.`], [m * k, `Each space isn’t ${k}. How much is it from 0 to ${vs(k * st)}?`], [(m - 1) * st, "Count the spaces, not the marks."], [(m + 1) * st, "Count the spaces from 0 again."]])], "@0@");
}
function soGap(level){
  const [a, b] = level === "mild" ? [-rnd(2, 9), rnd(2, 9)] : [-rnd(12, 30), half() ? rnd(5, 25) : -rnd(2, 9)], d = b - a, C0 = pick([[`It was ${tmpI(a)} at dawn and ${tmpI(b)} at noon.`, "How many degrees did it go up?"], [`A lift goes from ${flI(a)} to ${flI(b)}.`, "How many floors does it go up?"]].slice(0, level === "mild" && absI(a) < 7 ? 2 : 1));
  if(a + b === 0) return null; return NUMQ({ cat:"so-line", key:"gap", q:C0.join(" "), pic:level === "mild" ? lineI_({ a:-10, b:10, st:1, nb:5, at:[[a, vs(a), COLI.neg], [b, vs(b), COLI.pos]], aria:`A number line with ${a} and ${b} marked` }) : "", ...hfQ({ kind:"gap", a, b }, { after:true, land:"tot" }), same:false, calc:false, sig:[a, b].join(),
    why:() => b > 0 ? `It is ${absI(a)} up to 0, then ${b} more: ${absI(a)} + ${b} = ${d}.` : `Both are below 0. From ${IN(a)} up to ${IN(b)} is ${absI(a)} − ${absI(b)} = ${d}.` }, [Fi(d, [[-d, "It goes up, and the question asks how many."], [absI(absI(a) - absI(b)), b > 0 ? "They are on different sides of 0. Go to 0 first, then keep going." : null], [d + 1, "Count the spaces, not the marks."], [d - 1, "Count the spaces from the start."], [absI(a) + absI(b), b < 0 ? "Both are below 0, so the way doesn’t go through 0." : null]].filter(z => z[1]))], "@0@");
}

/* ---------- which is greater? ---------- */
const cmpM = (a, b, o) => hfQ({ kind:"cmp", a, b }, Object.assign({ start:"put", stop:"put", land:"sign" }, o || {}));
function soFar(level){
  const [a, b] = until(() => pairI(level), ([a, b]) => (a > b) !== (absI(a) > absI(b)) || half(.3)), f = absI(a) > absI(b) ? a : b, n = f === a ? b : a, g = Math.max(a, b), l = Math.min(a, b);
  return FORMQ({ cat:"so-cmp", key:"far", q:`Look at ${IN(a)} and ${IN(b)}.`, pic:level === "sweet" ? lineI_({ a:-10, b:10, st:1, nb:5, at:[[a, vs(a), a < 0 ? COLI.neg : COLI.pos], [b, vs(b), b < 0 ? COLI.neg : COLI.pos]], aria:`A number line with ${a} and ${b} marked` }) : "", ...cmpM(a, b), sig:[a, b].sort().join(),
    why:() => `${IN(f)} is ${absI(f)} from zero, and ${IN(n)} is ${absI(n)}. So ${IN(f)} is further. ${whyGr(a, b)}` },
    [rowOrd("Which one is further from zero?", [[IN(a)], [IN(b)]], f === a ? 0 : 1), rowOrd("Which one is greater?", [[IN(a), "Which one is further to the right on the line?"], [IN(b), "Which one is further to the right on the line?"]], g === a ? 0 : 1)]);
}
function soCmp(level){
  if(level === "sweet"){ const [a, b] = until(() => pairI("sweet"), z => z[0] < 0 && z[1] < 0 || half(.4)), c = pick(["temp", "sea"]), w = c === "temp" ? "warmer" : "higher"; return CH({ cat:"so-cmp", key:"cmp", q:`Which one is true?`, pic:upQ({ c, a:-10, b:10, nb:5, at:[[a, vs(a), a < 0 ? COLI.neg : COLI.pos], [b, vs(b), b < 0 ? COLI.neg : COLI.pos]], aria:`An upright line with ${a} and ${b} marked` }), ...hfQ({ kind:"cmp", a, b, c }, { start:"put", stop:"put", land:"sign" }), sig:[a, b].join(), why:() => `${IN(Math.max(a, b))} is ${w} than ${IN(Math.min(a, b))}, so it is greater. The pointed end goes next to the lesser number: ${sL_(a, b)}.` }, [[sL_(a, b)], [`<span class="nw">${vs(a)} ${a < b ? "&gt;" : "&lt;"} ${vs(b)}</span>`, `${IN(Math.max(a, b))} is the greater one here.`], [`<span class="nw">${vs(a)} = ${vs(b)}</span>`, "They are in different places on the line."]]); }
  const P = until(() => upTo(4).map(j => j === 0 && half(.3) ? [0, -rnd(2, 15)] : pairI("mild")), L => new Set(L.map(z => z.join())).size === 4 && [1, 2, 3].includes(L.filter(z => z[0] < z[1]).length) && L.filter(z => z[0] < 0 && z[1] < 0).length >= 2);
  return SORTQ({ cat:"so-cmp", key:"cmp4", keep:true, sig:P.map(z => z.join()).join("|"), q:"Choose &lt; or &gt; to make each one true.", nudge:"Which one is further to the right on the number line? The pointed end goes next to the lesser one.", why:() => P.map(([a, b]) => sL_(a, b)).join(", ").replace(/^/, "On a number line, the one further to the right is greater. ") + "." }, P.map(([a, b]) => [`<span class="nw">${vs(a)} ${BOXI} ${vs(b)}</span>`, a < b ? "l" : "g"]), [["l", "&lt;"], ["g", "&gt;"]]);
}
function soOpp(level){
  const v = pick([-1, 1, -1]) * rnd(2, 9);
  return FORMQ({ cat:"so-cmp", key:"opp", q:`Fold a number line at 0. Each number lands on its <b>opposite</b>.`, pic:lineI_({ a:-10, b:10, st:1, nb:5, at:[[v, vs(v), v < 0 ? COLI.neg : COLI.pos]], aria:`A number line with ${v} marked` }), ...hfQ({ kind:"six", n:absI(v) }, { after:true, land:"same" }), same:false, sig:String(v), why:() => `${IN(v)} and ${IN(-v)} are the same distance from 0, on different sides: ${absI(v)} and ${absI(v)}. That makes ${2 * absI(v)}.` },
    [rowF(`The opposite of ${IN(v)}`, Fi(-v, [[v, "That is the number itself. Where does it land?"]])), rowF("How far apart are the two numbers?", Fi(2 * absI(v), [[absI(v), "That is how far it is to 0. Now go on to the other side."], [0, "They are the same distance from 0, but they aren’t in the same place."]]))]);
}
function soWhy(level){
  const [a, b] = until(() => pairI("medium"), z => absI(z[0] - z[1]) > 1), g = Math.max(a, b), l = Math.min(a, b);
  return FORMQ({ cat:"so-cmp", key:"why", q:`Which is greater, ${IN(a)} or ${IN(b)}?`, ...cmpM(a, b), sig:[l, g].join(), why:() => whyGr(a, b) }, [rowOrd("The greater one is", [[IN(a), "Think of a thermometer. Which one is warmer?"], [IN(b), "Think of a thermometer. Which one is warmer?"]], g === a ? 0 : 1), rowPick("Because", [["it is further to the right on the number line"], [`${absI(l)} is more than ${absI(g)}`, "That is true, but it compares the sizes, not the numbers."], ["it is further from zero", `It isn’t. ${IN(g)} is only ${absI(g)} from zero.`]])]);
}
function soOwe(level){
  const q = levI(HF, 2, "med", q => q.kind === "owe"), O_ = OWE[q.c], [A, B] = q.w, f = absI(q.a) > absI(q.b) ? 0 : 1, U = { bank:"owes", sea:"is deeper", golf:"is further under par" }[q.c];
  return FORMQ({ cat:"so-cmp", key:"owe", q:`${O_.say(A, q.a)} ${O_.say(B, q.b)}`, ...hfQ(q, { start:"far", stop:"far", help:[], after:true, land:"sign" }), sig:[q.c, q.a, q.b].join(), why:() => `${q.w[f]} ${O_.far}: ${absI([q.a, q.b][f])} is more than ${absI([q.a, q.b][1 - f])}. As integers, ${sL_(Math.min(q.a, q.b), Math.max(q.a, q.b))}. So ${q.w[1 - f]} ${O_.gr}.` },
    [rowOrd(O_.q, [[A, "Compare the two sizes."], [B, "Compare the two sizes."]], f), rowOrd(O_.q2, [[A, "Write them both as integers. Which one is closer to zero?"], [B, "Write them both as integers. Which one is closer to zero?"]], 1 - f), rowPick("Which one is true?", [[sL_(q.a, q.b)], [`<span class="nw">${vs(q.a)} ${q.a < q.b ? "&gt;" : "&lt;"} ${vs(q.b)}</span>`, "The one that is further below zero is less."]])]);
}
const CITY = ["Cooma", "Orange", "Guyra", "Yass", "Bega", "Dubbo", "Nowra", "Young"];
function soTable(level){
  const C = shuffle(CITY).slice(0, 5), V = some(5, -11, 8, L => L.filter(v => v < 0).length === 3 && new Set(L.map(absI)).size === 5 && !L.includes(0)); if(!V) return null; const at = f => V.indexOf(f(V)), lo = at(L => Math.min(...L)), hi = at(L => Math.max(...L)), nr = at(L => L.slice().sort((a, b) => absI(a) - absI(b))[0]), opt = w => C.map(c => [c, w]);
  if(nr === hi) return null; return FORMQ({ cat:"so-ord", key:"table", q:"These are made-up temperatures for one winter morning.", pic:tabH(["Town", "°C"], C.map((c, i) => [c, V[i]]), "tall"), same:false, sig:V.join(), why:() => `The least is ${IN(V[lo])}, so ${C[lo]} was coldest. The greatest is ${IN(V[hi])}. The closest to zero is ${IN(V[nr])}, only ${absI(V[nr])} away. In order: ${V.slice().sort((a, b) => a - b).map(IN).join(", ")}.` },
    [rowOrd("Coldest", opt("The coldest is the least number: the one that is furthest below zero."), lo), rowOrd("Closest to 0°C", opt("Compare how far each one is from zero, on both sides."), nr), rowF("How many towns were warmer than " + tmpI(-4) + "?", Fi(V.filter(v => v > -4).length, [[V.filter(v => v < -4).length, "Those are the colder ones."], [V.filter(v => v > 0).length, `Negative numbers can be warmer than ${tmpI(-4)} as well.`]]))]);
}

/* ---------- in order ---------- */
function soOrd(level){
  const q = levI(HF, 3, level, q => q.kind === "ord"), S2 = q.L.slice().sort((a, b) => a - b);
  return BDQ({ cat:"so-ord", key:"ord", q:"Put them in order. Click the <b>least</b> first.", ...hfQ(q, { after:true, land:"ord" }), why:() => `The negative numbers come first. The one furthest from zero is the least: ${S2.map(IN).join(" &lt; ")}.` }, { mode:"ord", L:q.L.map(v => ({ v })) });
}
function soFix(level){
  const q = levI(HF, 3, "spicy", q => q.kind === "fix"), L = q.L, w = pick(PEOPLE), N = L.filter(v => v < 0), R = L.slice().sort((a, b) => a - b); q.w = w;
  return CH({ cat:"so-mis", key:"fix", q:`${w} put these in order, from least to greatest: ${L.map(IN).join(", ")}. What went wrong?`, ...hfQ(q, { after:true, land:"ord" }), sig:L.join(), why:() => `${listAnd(N.map(IN))} are in order of their distance from zero. The least is the one <b>furthest</b> from zero: ${R.map(IN).join(", ")}.` }, [["The negative numbers are in order of their distance from zero"], ["The positive numbers should come first", "Every negative number is less than every positive one."], ["Nothing. It is right", `${IN(N[0])} isn’t the least. ${IN(R[0])} is less.`]]);
}

/* ---------- every integer that fits ---------- */
const whyNo = (v, C) => { const [k, n] = C.find(z => !CLUE[z[0]].ok(v, z[1])); return CLUE[k].full ? `The opposite of ${IN(v)} is ${IN(opI(v))}. That isn’t ${k === "og" ? "greater" : "less"} than ${IN(n)}.` : k === "neg" || k === "pos" ? `${IN(v)} isn’t ${CLUE[k].t(n)}.` : k === "cl" || k === "fa" ? `${IN(v)} is ${absI(v)} from zero, and ${IN(n)} is ${absI(n)}.` : `${IN(v)} isn’t ${CLUE[k].t(n)}.`; };
function soPick(level){
  const q = levI(HF, 4, level === "spicy" ? "spicy" : level, q => q.kind === "clue"), F0 = fitsC(q.C), N = q.C.map(z => absI(z[1] || 0)), a = Math.max(-12, Math.min(F0[0] - 3, -Math.max(...N) - 1, -3)), b = Math.min(12, Math.max(F0[F0.length - 1] + 3, 3, level === "sweet" ? 3 : Math.min(Math.max(...N) + 1, 9)));
  return BDQ({ cat:"so-clue", key:"pick", q:`Click <b>every</b> integer that fits.${q.C.map((c, i) => `<span class="cluI"><b>${i + 1}.</b> ${clueS(c)}</span>`).join("")}`, ...hfQ(q, { start:"c1", stop:"c1", land:"all" }), sig:JSON.stringify(q.C), why:() => `${listAnd(F0.map(IN))} ${isA(F0.length)} right. Check each clue in turn.` }, { mode:"pick", a, b, sol:F0, whyP:v => whyNo(v, q.C) });
}
function soMake(level){
  const V = level === "mild" ? [() => { const a = -rnd(5, 14), b = a + rnd(3, 4); return { q:`Write an integer that is greater than ${IN(a)} and less than ${IN(b)}.`, n:1, c:([x]) => x > a && x < b ? true : x <= a && x > -40 ? `${IN(x)} isn’t greater than ${IN(a)}.` : x === -a || x > 0 ? `${IN(x)} is greater than zero.` : `${IN(x)} isn’t less than ${IN(b)}.`, s:[a + 1], w:`${listOr(upTo(b - a - 1).map(i => IN(a + 1 + i)))}.` }; }, () => { const n = rnd(4, 9), m = -rnd(1, 3); return { q:`Write an integer that is less than ${IN(m)} and closer to zero than ${IN(-n - 2)}.`, n:1, c:([x]) => x < m && absI(x) < n + 2 ? true : x >= m ? `${IN(x)} isn’t less than ${IN(m)}.` : `${IN(x)} is ${absI(x)} from zero, and ${IN(-n - 2)} is ${n + 2}.`, s:[m - 1], w:`Any integer from ${IN(-n - 1)} to ${IN(m - 1)} works.` }; }]
    : [() => { const d = rnd(3, 7), m = -rnd(2, 6); return { q:`Find two <b>negative</b> integers that are ${d} apart. Both are less than ${IN(m)}.`, n:2, c:([x, y]) => x >= 0 || y >= 0 ? "Both have to be negative." : absI(x - y) !== d ? `${IN(x)} and ${IN(y)} are ${absI(x - y)} apart.` : Math.max(x, y) >= m ? `${IN(Math.max(x, y))} isn’t less than ${IN(m)}.` : true, s:[m - 1, m - 1 - d], w:`${IN(m - 1)} and ${IN(m - 1 - d)} work, and so do many others.` }; },
      () => { const d = rnd(7, 14); return { q:`Find two integers that are ${d} apart. The <b>first</b> one is greater, but the <b>second</b> one is further from zero.`, n:2, c:([x, y]) => x <= y ? "The first one has to be greater." : absI(y) <= absI(x) ? `${IN(y)} is ${absI(y)} from zero, and ${IN(x)} is ${absI(x)}.` : x - y !== d ? `${IN(x)} and ${IN(y)} are ${absI(x - y)} apart.` : true, s:[2, 2 - d], w:`The second one is negative and far from zero: ${IN(2)} and ${IN(2 - d)} work.` }; },
      () => { const n = rnd(4, 8), k = rnd(2, 4); return { q:`Find two integers. One is ${k} times as far from zero as the other, on the <b>other side</b> of zero, and they are ${n * (k + 1)} apart.`, n:2, c:([x, y]) => x * y >= 0 ? "They have to be on different sides of zero." : Math.max(absI(x), absI(y)) !== k * Math.min(absI(x), absI(y)) ? `${absI(x)} and ${absI(y)}: one isn’t ${k} times the other.` : absI(x - y) !== n * (k + 1) ? `${IN(x)} and ${IN(y)} are ${absI(x - y)} apart.` : true, s:[-n * k, n], w:`The two distances make ${n * (k + 1)}: ${n * k} and ${n}. So ${IN(-n * k)} and ${n}, or ${IN(-n)} and ${n * k}.` }; }], z = pick(V)();
  return MAKEQ({ cat:"so-clue", key:"make" + z.n, q:z.q, why:() => z.w }, z.s.map((v, i) => Fi(v, [], { al:z.n > 1 ? (i ? "The second integer" : "The first integer") : "Your integer" })), z.n > 1 ? "@0@ and @1@" : "@0@", z.c, z.s);
}
function soClue(level){
  const neg = rnd(1, 3), pos = rnd(1, 2), n = neg + 1 + pos;
  return MAKEQ({ cat:"so-clue", key:"clue", q:`Write two numbers, so that <b>exactly ${wordN(n)}</b> integers fit, and exactly ${wordN(neg)} of them ${neg === 1 ? "is" : "are"} negative.`, why:() => `The integers have to be ${upTo(n).map(i => IN(-neg + i)).join(", ")}. So it is greater than ${IN(-neg - 1)} and less than ${pos + 1}.` }, [Fi(-neg - 1, [], { al:"Greater than" }), Fi(pos + 1, [], { al:"Less than" })], "Greater than @0@ and less than @1@",
    ([a, b]) => { if(a >= b) return "The first number has to be less than the second."; const k = b - a - 1, m = upTo(Math.max(0, k)).filter(i => a + 1 + i < 0).length; return k === n && m === neg ? true : k !== n ? `${k < 1 ? "No integers fit" : k === 1 ? "One integer fits" : `${cap(wordN(k))} integers fit`} between ${IN(a)} and ${IN(b)}. The two ends don’t count.` : `${cap(wordN(k))} fit, but ${wordN(m)} of them ${m === 1 ? "is" : "are"} negative. 0 isn’t negative.`; }, [-neg - 1, pos + 1]);
}
function soSix(level){
  const n = rnd(7, 24), k = half(); return NUMQ({ cat:"so-clue", key:"six", q:k ? `An integer is ${n} from zero. What could it be? Write both answers.` : `Which two integers are the same distance from zero as ${IN(-n)}? One of them is ${IN(-n)} itself. Write both.`, unord:true, calc:false, ...hfQ({ kind:"six", n }, { after:true, land:"same" }), sig:n + String(k), why:() => `One is on each side of zero: ${IN(-n)} and ${n}.` }, [Fi(-n, [], { al:"One integer" }), Fi(n, [], { al:"The other integer" })], "@0@ and @1@");
}
function soApart(level){
  const n = rnd(8, 40); return NUMQ({ cat:"so-clue", key:"apart", q:`Two integers are the same distance from zero, and they are ${2 * n} apart. What are they?`, unord:true, calc:false, ...hfQ({ kind:"apart", D:2 * n }, { after:true, land:"who" }), sig:String(n), why:() => `Zero is halfway between them, so each one is ${2 * n} ÷ 2 = ${n} from zero: ${IN(-n)} and ${n}.` }, [Fi(-n, [[-2 * n, `${IN(-2 * n)} is ${2 * n} from <b>zero</b>. The two numbers are ${2 * n} from each other.`]], { al:"One integer" }), Fi(n, [[2 * n, `${2 * n} is ${2 * n} from <b>zero</b>. The two numbers are ${2 * n} from each other.`]], { al:"The other integer" })], "@0@ and @1@");
}
function soHalf(level){
  const big = level === "spicy", [a, b] = until(() => { const a = -rnd(3, big ? 30 : 14), b = rnd(-2, big ? 24 : 12); return [a, b]; }, ([a, b]) => (a + b) % 2 === 0 && b - a >= 6 && a + b && b && a !== b), m = (a + b) / 2;
  return NUMQ({ cat:"so-line", key:"half", q:`Which integer is halfway between ${IN(a)} and ${IN(b)}?`, ...hfQ({ kind:"half", a, b }, { start:"tot", stop:"tot", help:["tot"], land:"mid" }), calc:false, sig:[a, b].join(), why:() => `They are ${b - a} apart, so go ${(b - a) / 2} from ${IN(a)}: ${sH(a, "+", (b - a) / 2, m)}.` }, [Fi(m, [[(b - a) / 2, `That is how far it is from each one. Start at ${IN(a)} and go ${(b - a) / 2}.`], [-m, "Which side of zero is it on?"], [b - a, "That is how far apart they are."]])], "@0@");
}
function soCount(level){
  const a = -rnd(8, 25), b = half(.6) ? rnd(4, 20) : a + rnd(6, 7 - a - 2), n = b - a - 1; if(b === 0 || b < a + 5) return null;
  return NUMQ({ cat:"so-clue", key:"count", q:`How many integers are greater than ${IN(a)} <b>and</b> less than ${IN(b)}?`, calc:false, sig:[a, b].join(), why:() => `They go from ${IN(a + 1)} to ${IN(b - 1)}. ${b > 1 ? `${-a - 1} are negative, then 0, then ${b - 1} are positive: ${n}.` : `It is ${n + 1} from ${IN(a)} to ${IN(b)}, and the two ends don’t count: ${n}.`}` }, [Fi(n, [[n + 1, b > 1 ? "The two ends don’t count." : "That is how far apart they are. The end doesn’t count."], [n + 2, "The two ends don’t count."], [n - 1, b > 1 ? "Did you count 0?" : "Count again, one at a time from the first one."]])], "@0@");
}

/* ---------- is it right? ---------- */
const soMis = misQ("so-mis", {
  big:() => { const a = rnd(2, 6), b = a + rnd(2, 6); return { q:`${IN(-b)} is greater than ${IN(-a)}, because ${b} is greater than ${a}.`, L:[[`${IN(-b)} is further below zero, so it is less`], [`${b} isn’t greater than ${a}`, "It is. That part is true."], ["Negative numbers can’t be compared", "They can. Look where they are on a number line."]], w:`${IN(-b)} is further to the left: ${sL_(-b, -a)}. Think of ${tmpI(-b)} and ${tmpI(-a)}: which is warmer?`, o:cmpM(-b, -a, { after:true }) }; },
  zero:() => { const n = rnd(30, 90); return { q:`0 is the least number, because it means nothing.`, L:[["Every negative number is less than 0"], ["0 isn’t a number", "It is. It is an integer."], [`${n} is less than 0`, `${n} is on the right of 0, so it is greater.`]], w:`${IN(-1)}, ${IN(-2)} and ${IN(-n)} are all less than 0. There is no least integer.` }; },
  cold:() => { const a = rnd(3, 6), b = a + rnd(2, 6); return { q:`It was ${tmpI(-a)}, and now it is ${tmpI(-b)}. It got warmer, because ${b} is more than ${a}.`, L:[[`${tmpI(-b)} is further below zero, so it is colder`], ["The temperature didn’t change", `${IN(-a)} and ${IN(-b)} are different.`], [`${b} isn’t more than ${a}`, "It is. But that is only the size."]], w:`It fell ${degI(b - a)}: ${sL_(-b, -a)}.`, o:hfQ({ kind:"cmp", a:-a, b:-b, c:"temp" }, { after:true, land:"sign" }) }; },
  same:() => { const n = rnd(3, 12); return { q:`${IN(-n)} and ${n} are equal, because they are the same distance from zero.`, L:[["They are on different sides of zero, so they are different numbers"], ["They aren’t the same distance from zero", `They are: ${n} and ${n}.`], [`${IN(-n)} is the greater one`, "It is less than zero."]], w:`The same size, but not the same direction: ${sL_(-n, n)}.`, o:hfQ({ kind:"six", n }, { after:true, land:"same" }) }; },
  near:() => { const a = rnd(6, 9), b = rnd(2, 5); return { q:`${IN(-a)} is closer to zero than ${b}, because ${IN(-a)} is less than ${b}.`, L:[["Less doesn’t mean closer to zero. Count the steps to 0"], [`${IN(-a)} isn’t less than ${b}`, "It is: every negative number is less than every positive one."], ["They are both the same distance from zero", `${IN(-a)} is ${a} from zero, and ${b} is ${b}.`]], w:`${IN(-a)} is ${a} steps from zero, and ${b} is only ${b} steps.`, o:cmpM(-a, b, { after:true }) }; },
  long:() => { const t = rnd(2, 8), b = 100 + rnd(2, 30); return { q:`${IN(-b)} is greater than ${IN(-t * 10)}, because it has more digits.`, L:[["With negative numbers, a greater size means further below zero"], ["Digits don’t matter for positive numbers either", `For positive integers, more digits does mean greater: ${b} and ${t * 10}.`], ["They have the same number of digits", "They don’t. But that isn’t what is wrong."]], w:`${IN(-b)} is ${b} below zero, and ${IN(-t * 10)} is only ${t * 10} below: ${sL_(-b, -t * 10)}.` }; }
}, { mild:["big", "zero", "cold", "same"], medium:["near", "long", "cold", "zero"] });
const soAsn = level => asnQ({ cat:"so-mis", key:"asn", q:"Is each one always true, sometimes true or never true? They are all about integers." }, ASN.map(z => [z.h, z.a, z.why]), 3);
const PQB = [
  { q:"p &lt; q &lt; 0", h:`<i class="lv">p</i> and <i class="lv">q</i> are integers, and <span class="nw"><i class="lv">p</i> &lt; <i class="lv">q</i> &lt; 0</span>.`, B:[["P is further from zero than Q.", "a", "P is further to the left, so it is further from zero."], ["The opposite of P is greater than the opposite of Q.", "a", "Going to the other side of zero turns the order round."], ["P is positive.", "n", "Both are less than zero."], ["Q is closer to zero than 5.", "s", `True for ${IN(-3)}, but not for ${IN(-8)}.`], [`P is less than ${IN(-1)}.`, "a", `Q is ${IN(-1)} or less, and P is less than Q.`], ["Q is greater than 0.", "n", "Q is less than zero."], [`P is less than ${IN(-10)}.`, "s", "It could be, but it doesn’t have to be."]] },
  { q:"p &lt; 0 &lt; q", h:`<i class="lv">p</i> and <i class="lv">q</i> are integers, and <span class="nw"><i class="lv">p</i> &lt; 0 &lt; <i class="lv">q</i></span>.`, B:[["P is further from zero than Q.", "s", `True for ${IN(-9)} and 2, but not for ${IN(-2)} and 9.`], ["The opposite of P is positive.", "a", "P is negative, so its opposite is on the other side of zero."], ["The opposite of Q is greater than the opposite of P.", "n", "Going to the other side of zero turns the order round, so the opposite of Q is less."], ["P and Q are the same distance from zero.", "s", `They are if they are opposites, such as ${IN(-4)} and 4.`], ["P is greater than Q.", "n", "A negative number is less than a positive one."], ["There is an integer between P and Q.", "a", "0 is always between them."]] }
];
const soPq = level => { const Z = pick(PQB), f = t => t.replace(/\bP\b/g, '<i class="lv">p</i>').replace(/\bQ\b/g, '<i class="lv">q</i>'), a = Z.q.startsWith("p &lt; q"); return asnQ({ cat:"so-mis", key:"pq", q:`${Z.h} Is each one always true, sometimes true or never true?`, ...hfQ({ kind:"pq", a:a ? -8 : -6, b:a ? -3 : 4 }, { after:true, land:"flip" }) }, Z.B.map(z => [f(z[0]), z[1], f(z[2])]), 3); };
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
