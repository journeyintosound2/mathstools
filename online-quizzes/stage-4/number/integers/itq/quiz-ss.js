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
ENG.wm = (function(HOOK){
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
     WHAT IS THE MINUS DOING?: settings
     ===================================================================== */
  const STORE = "mmt.whatIsTheMinusDoing.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"What does it say?", 2:"Put it in", 3:"Take it out", 4:"Story to sentence", 5:"Same or different?" };
  const SET0 = { tab:1, lev:"mix", pics:"both", line:"up", what:true, tem:false };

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


  /* =====================================================================
     WORDS AND SYMBOLS
     ===================================================================== */
  const NAMES = ["Ana", "Ben", "Cleo", "Dan", "Ella", "Finn", "Grace", "Hugo", "Isla", "Jack", "Kiri", "Leo", "Mia", "Noah", "Omar", "Priya"];
  const OPS = o => o === "+" ? "+" : MINUS, numB = v => v < 0 ? `(${vs(v)})` : vs(v), sayN = v => v < 0 ? `negative ${vs(-v)}` : vs(v);
  /* a + b as text for the board, and as HTML with each number in the colour of its side of zero */
  const exT = q => q.o ? q.op ? `${MINUS}(${vs(q.a)}) ${OPS(q.op)} ${numB(q.b)}` : `${MINUS}(${vs(q.a)})` : `${vs(q.a)} ${OPS(q.op)} ${numB(q.b)}`;
  const cN = (v, h) => `<span class="${v < 0 ? "cStep" : "cStart"}">${h || vs(v)}</span>`;
  const exH = q => `<span class="nw eqn">${q.o ? `${MINUS}(${cN(q.a)})` : cN(q.a)}${q.op ? ` ${OPS(q.op)} ${q.b < 0 ? `(${cN(q.b)})` : cN(q.b)}` : ""}</span>`;
  const eqH = (a, op, b, r) => `<span class="nw">${vs(a)} ${OPS(op)} ${numB(b)}${r == null ? "" : ` = ${vs(r)}`}</span>`;
  const readW = q => `${q.o ? "the opposite of " : ""}${sayN(q.a)}${q.op ? ` ${q.op === "+" ? "add" : "subtract"} ${sayN(q.b)}` : ""}`;
  /* what each sign in it is doing: N negative, S subtract, A add, O the opposite of */
  const JOB = { N:{ t:"negative", c:COL.step, f:"#ffedd5" }, S:{ t:"subtract", c:COL.live, f:"#ede9fe" }, A:{ t:"add", c:COL.tealD, f:"#ccfbf1" }, O:{ t:"the opposite of", c:COL.unk, f:"#fce7f3" } };
  function tokZ(q){ const L = [], num = (v, w) => { if(v < 0) L.push({ t:MINUS, j:"N", w }); L.push({ t:vs(absI(v)), w, v }); }; if(q.o) L.push({ t:MINUS, j:"O", w:"o" }, { t:"(" }); num(q.a, "a"); if(q.o) L.push({ t:")" }); if(q.op){ L.push({ t:OPS(q.op), j:q.op === "+" ? "A" : "S", w:"op", sp:1 }); if(q.b < 0) L.push({ t:"(" }); num(q.b, "b"); if(q.b < 0) L.push({ t:")" }); } return L; }
  const signsZ = q => tokZ(q).filter(z => z.j);

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], pm = p => Math.random() < (p == null ? .5 : p) ? 1 : -1;
  const two = (f, bad) => { for(let i = 0; i < 300; i++){ const z = f(); if(!bad(z)) return z; } return f(); };
  /* ---------------- tab 1: what does each sign say? ---------------- */
  function mk1(l){
    const S2 = L => () => { const [s, op, t] = pick(L), [a, b] = two(() => [rnd(2, 9), rnd(2, 9)], z => z[0] === z[1]); return { kind:"sgn", a:s * a, op, b:t * b }; };
    const hear = () => { const [s, op, t] = pick([[-1, "-", -1], [1, "-", -1], [-1, "+", -1]]), [a, b] = two(() => [rnd(2, 9), rnd(2, 9)], z => z[0] === z[1]); return { kind:"hear", a:s * a, op, b:t * b }; };
    const opp = () => ({ kind:"opp", o:1, a:-rnd(2, 9) }), both = () => ({ kind:"both", a:-rnd(2, 9) }), lett = () => ({ kind:"lett", x:-rnd(2, 9) });
    const cnt = () => { const [o, s, op, t, w] = pick([[1, -1, "-", -1, "S"], [1, -1, "-", -1, "N"], [1, -1, "+", -1, "N"], [1, 1, "-", -1, "O"], [0, -1, "-", -1, "S"], [0, -1, "-", -1, "N"]]), [a, b] = two(() => [rnd(2, 9), rnd(2, 9)], z => z[0] === z[1]); return { kind:"cnt", o, a:s * a, op, b:t * b, w }; };
    return { sweet:[S2([[1, "+", -1], [-1, "+", 1]]), S2([[-1, "-", 1], [1, "+", -1]])], mild:[S2([[-1, "-", -1], [1, "-", -1]]), S2([[-1, "-", -1], [-1, "+", -1]]), hear], med:[opp, both, opp, hear], spicy:[cnt, lett, cnt] }[l];
  }
  /* ---------------- tab 2: put it in ---------------- */
  function mk2(l){
    const add = (n, f) => () => { const z = two(() => f(n), ([a, b]) => absI(a) > n || absI(b) > n || absI(a) < 1 || absI(b) < 1 || absI(a) === absI(b) && Math.random() < .8); return { kind:"add", a:z[0], op:"+", b:z[1] }; }, any = n => rnd(1, n);
    const pn = n => [any(n), -any(n)], np = n => [-any(n), any(n)], nn = n => [-any(n), -any(n)], big = n => { const s = pm(), t = pm(.35) ; return [s * rnd(12, n), (s < 0 && t > 0 ? -1 : -s) * rnd(12, n)]; };
    const addm = () => { const [a, r] = two(() => [pm(.35) * rnd(2, 8), pm() * rnd(1, 8)], ([a, r]) => a === r || r - a === a || absI(r - a) > 12 || a + r === 0 || a === 2 * r); return { kind:"addm", a, op:"+", b:r - a, r }; };
    return { sweet:[add(6, pn), add(6, np), add(5, nn)], mild:[add(9, pn), add(9, np), add(8, nn), add(9, np)], med:[add(48, big), add(48, big), add(40, big)], spicy:[addm] }[l];
  }
  /* ---------------- tab 3: take it out ---------------- */
  function mk3(l){
    const sub = f => () => { const z = two(f, ([a, b]) => !b || a === b); return { kind:"sub", a:z[0], op:"-", b:z[1] }; };
    const inN = n => { const a = rnd(3, n), b = rnd(1, a - 1); return [-a, -b]; }, noN = n => [rnd(1, n), -rnd(1, n)], less = n => { const b = rnd(3, n), a = rnd(1, b - 1); return [a, b]; }, lessN = n => { const b = rnd(3, n), a = rnd(1, b - 1); return [-a, -b]; }, neg = n => [-rnd(1, n), rnd(1, n)];
    const big = () => { const t = rnd(0, 3), a = rnd(12, 40), b = rnd(12, 40); return t === 0 ? [a, -b] : t === 1 ? [-a, -b] : t === 2 ? [-a, b] : [Math.min(a, b), Math.max(a, b) + 3]; };
    const patt = () => ({ kind:"patt", a:pick([-2, 1, 2, 3, 4, 5, 6]) }), subm = () => { const [a, b] = two(() => [pm() * rnd(1, 7), pm(.3) * rnd(2, 8)], ([a, b]) => a === b || a - b === b || a - b === 0 || a === 2 * b); return { kind:"subm", a, op:"-", b, r:a - b }; };
    return { sweet:[sub(() => inN(7)), sub(() => noN(5)), sub(() => noN(5)), sub(() => less(6))], mild:[sub(() => noN(8)), sub(() => lessN(8)), sub(() => neg(7)), sub(() => less(9)), patt], med:[sub(big), sub(big), patt], spicy:[subm, subm, sub(big)] }[l];
  }

  /* ---------------- tab 4: stories ----------------
     m: which part is missing. end: start and change are known · chg: start and end · sta: change and end · gap: two places, how far apart
     s start, d the change (down is negative), e the end; for a gap, s is the higher one and e the lower one */
  const deg = n => plU(n, "degree", "degrees"), flr = v => `floor\u00a0${vs(v)}`, tmp = v => `${vs(v)}°C`, hgt = v => v ? `${absI(v)}\u00a0m ${v < 0 ? "below" : "above"} sea level` : "at sea level", bal = (w, v) => v < 0 ? `${w} owes $${-v} and has no money` : v ? `${w} has $${v} and owes nothing` : `${w} has no money and owes nothing`;
  const seaO = q => q.s < 0 && q.e < 0 ? "A submarine" : q.s > 0 && q.e > 0 ? "A drone" : "A ship’s anchor";
  const STO = {
    temp:{ box:["At the start", "Change", "At the end"],
      end:q => q.d > 0 ? [`It was ${tmp(q.s)} at dawn. By noon the temperature had risen ${deg(q.d)}.`, "What was the temperature at noon?"] : [`It was ${tmp(q.s)} at sunset. By midnight the temperature had fallen ${deg(-q.d)}.`, "What was the temperature at midnight?"],
      chg:q => [`It was ${tmp(q.s)} at ${q.d > 0 ? "dawn" : "sunset"}, and ${tmp(q.e)} at ${q.d > 0 ? "noon" : "midnight"}.`, "How did the temperature change?"],
      sta:q => [`The temperature ${q.d > 0 ? "rose" : "fell"} ${deg(absI(q.d))}. Now it is ${tmp(q.e)}.`, "What was the temperature before?"],
      gap:q => [`It is ${tmp(q.s)} in the city, and ${tmp(q.e)} in the mountains.`, "How much warmer is it in the city?"], out:tmp, dif:n => `${deg(n)} warmer`, mv:d => `${d > 0 ? "a rise" : "a fall"} of ${deg(absI(d))}` },
    sea:{ box:["At the start", "Change", "At the end"],
      end:q => [`${seaO(q)} is ${hgt(q.s)}. It goes ${q.d > 0 ? "up" : "down"} ${absI(q.d)}\u00a0m.`, "What is its new height?"],
      chg:q => [`${seaO(q)} goes from ${hgt(q.s)} to ${hgt(q.e)}.`, "How did its height change?"],
      sta:q => [`${seaO(q)} goes ${q.d > 0 ? "up" : "down"} ${absI(q.d)}\u00a0m. Now it is ${hgt(q.e)}.`, "What was its height before?"],
      gap:q => [`${q.s < 0 ? "One diver" : "A gull"} is ${hgt(q.s)}. ${q.s < 0 ? "Another diver" : "A fish"} is ${hgt(q.e)}.`, `How much higher is ${q.s < 0 ? "the first diver" : "the gull"}?`], out:v => `${vs(v)}\u00a0m`, dif:n => `${n}\u00a0m higher`, mv:d => `${absI(d)}\u00a0m ${d > 0 ? "up" : "down"}` },
    lift:{ box:["At the start", "Change", "At the end"],
      end:q => [`A lift is at ${q.s ? flr(q.s) : "the ground floor, 0"}. It goes ${q.d > 0 ? "up" : "down"} ${plU(absI(q.d), "floor", "floors")}.`, "Which floor is it at now?"],
      chg:q => [`A lift goes from ${flr(q.s)} to ${flr(q.e)}.`, "How did its floor change?"],
      sta:q => [`A lift goes ${q.d > 0 ? "up" : "down"} ${plU(absI(q.d), "floor", "floors")} and stops at ${flr(q.e)}.`, "Which floor did it start at?"],
      gap:q => [`A café is on ${flr(q.s)}. The car park is on ${flr(q.e)}.`, "How many floors higher is the café?"], out:flr, dif:n => `${plU(n, "floor", "floors")} higher`, mv:d => `${plU(absI(d), "floor", "floors")} ${d > 0 ? "up" : "down"}` },
    bank:{ box:["At the start", "Change", "At the end"],
      end:q => [`${bal(q.w, q.s)}. ${q.d > 0 ? `Then ${q.w} earns $${q.d}` : `Then a bill for $${-q.d} comes in`}.`, `What is ${q.w}’s balance now?`],
      chg:q => [`${q.w}’s balance goes from ${money(q.s)} to ${money(q.e)}.`, "How did the balance change?"],
      sta:q => [`${q.d > 0 ? `${q.w} earns $${q.d}` : `A bill for $${-q.d} comes in`}. Now ${q.w}’s balance is ${money(q.e)}.`, "What was the balance before?"],
      gap:q => [`${q.w}’s balance is ${money(q.s)}. ${q.w2}’s balance is ${money(q.e)}.`, `How much more is ${q.w}’s balance?`], out:money, dif:n => `$${n} more`, mv:d => `${d > 0 ? "up" : "down"} $${absI(d)}` }
  };
  const senL = q => q.m === "end" ? [q.s, q.d > 0 ? "+" : "-", absI(q.d), null] : q.m === "chg" ? [q.s, "+", null, q.e] : q.m === "sta" ? [null, q.d > 0 ? "+" : "-", absI(q.d), q.e] : [q.s, "-", q.e, null];
  const BOX = `<span class="bx">?</span>`, senH = ([x, op, y, r], fill) => { const B = fill == null ? BOX : `<span class="bx f">${vs(fill)}</span>`, bB = fill == null ? BOX : `<span class="bx f">${numB(fill)}</span>`; return `<span class="nw eqn">${x == null ? B : vs(x)} ${OPS(op)} ${y == null ? bB : numB(y)} = ${r == null ? B : vs(r)}</span>`; };
  const senV = ([x, op, y, r]) => { const g = op === "+" ? 1 : -1; return x == null ? r - g * y : y == null ? g * (r - x) : x + g * y; };
  function mk4(l){
    const R = { temp:[-9, 12, 1], sea:[-14, 10, 1], lift:[-4, 9, 1], bank:[-20, 20, 1] };
    const sto = (ms, cs, f) => () => { for(let i = 0; i < 500; i++){ const m = pick(ms), c = pick(cs), [lo, hi] = R[c], [w, w2] = shuffle(NAMES); let s = rnd(lo, hi), e = rnd(lo, hi); if(m === "gap" && s < e) [s, e] = [e, s]; const d = e - s; if(absI(d) < 2 || absI(d) > 18 || !s && m !== "end" || !e && m !== "end" || s === 0 && c !== "lift" || d === s || d === e || s === -e || d === -s && m !== "gap") continue; if(f && !f(s, e, d)) continue; return { kind:"sto", c, m, s, d, e, w, w2 }; } return { kind:"sto", c:"temp", m:"end", s:-4, d:7, e:3, w:"Ana", w2:"Ben" }; };
    const cross = (s, e) => s * e < 0, low = (s, e) => s < 0 || e < 0;
    const wri = () => { const [a, b] = two(() => [rnd(2, 9), rnd(3, 11)], z => z[0] === z[1]); return { kind:"wri", i:rnd(0, 3), a, b }; };
    return { sweet:[sto(["end"], ["temp", "lift"], cross), sto(["end"], ["temp", "lift"], low)], mild:[sto(["end"], ["temp", "sea", "bank"], low), sto(["end"], ["bank", "sea"], cross), sto(["gap"], ["temp", "lift"], cross)], med:[sto(["chg"], ["temp", "sea", "bank", "lift"], low), sto(["gap"], ["temp", "sea", "bank", "lift"], low), sto(["chg"], ["temp", "bank"], cross)], spicy:[sto(["sta"], ["temp", "sea", "bank", "lift"], low), sto(["gap"], ["temp", "sea", "bank"], (s, e) => s < 0 && e < 0), wri, wri] }[l];
  }
  /* which story fits? Each one says its own sentence */
  /* a minus sign stays with its number: "−$4", "−6°C" */
  const nbT = t => String(t).replace(/\u2212\$?\d+(?:°C)?/g, m => `<span class="nb">${m}</span>`);
  const WR = [
    { sen:q => [q.a, "-", -q.b, null], L:q => [[`It is ${tmp(q.a)} in the city, and ${tmp(-q.b)} in the mountains. How much warmer is the city?`, null], [`It was ${tmp(q.a)}. Then the temperature fell ${deg(q.b)}. What is it now?`, [q.a, "-", q.b, null]], [`It was ${tmp(-q.b)}. Then the temperature rose ${deg(q.a)}. What is it now?`, [-q.b, "+", q.a, null]]] },
    { sen:q => [-q.a, "-", q.b, null], L:q => [[`A diver is ${q.a}\u00a0m below sea level, and goes down ${q.b}\u00a0m. What is the new height?`, null], [`A diver is ${q.a}\u00a0m below sea level, and comes up ${q.b}\u00a0m. What is the new height?`, [-q.a, "+", q.b, null]], [`A gull is ${q.a}\u00a0m above sea level, and a fish is ${q.b}\u00a0m below sea level. How much higher is the gull?`, [q.a, "-", -q.b, null]]] },
    { sen:q => [-q.a, "+", null, q.b], L:q => [[`A lift goes from ${flr(-q.a)} to ${flr(q.b)}. How did its floor change?`, null], [`A lift is at ${flr(-q.a)}. It goes up ${plU(q.b, "floor", "floors")}. Which floor is it at?`, [-q.a, "+", q.b, null]], [`A lift goes up ${plU(q.a, "floor", "floors")} and stops at ${flr(q.b)}. Which floor did it start at?`, [null, "+", q.a, q.b]]] },
    { sen:q => [null, "-", q.b, -q.a], L:q => [[`A bill for $${q.b} comes in. Now the balance is ${money(-q.a)}. What was the balance before?`, null], [`The balance is ${money(-q.a)}. Then a bill for $${q.b} comes in. What is the balance now?`, [-q.a, "-", q.b, null]], [`The balance goes from $${q.b} to ${money(-q.a)}. How did it change?`, [q.b, "+", null, -q.a]]] }
  ];

  /* ---------------- tab 5: same or different? ----------------
     an expression: n an opposite sign in front of a bracket, x and y [letter, sign], op */
  const PR = [
    { e:[{ x:["a", 1], op:"-", y:["b", -1] }, { x:["a", 1], op:"+", y:["b", 1] }], an:"a", why:"Taking out a negative number does the same as putting in its opposite." },
    { e:[{ x:["a", 1], op:"+", y:["b", -1] }, { x:["a", 1], op:"-", y:["b", 1] }], an:"a", why:"Putting in a negative number does the same as taking out its opposite." },
    { e:[{ x:["a", -1], op:"+", y:["b", 1] }, { x:["b", 1], op:"-", y:["a", 1] }], an:"a", why:"Both have one arrow to the left and one to the right. It doesn’t matter which goes first." },
    { e:[{ x:["a", 1], op:"-", y:["b", 1] }, { x:["b", 1], op:"-", y:["a", 1] }], an:"s", why:"They are opposites of each other. They are only the same when both numbers are the same, and then both are 0." },
    { e:[{ x:["a", -1], op:"-", y:["b", 1] }, { x:["a", -1], op:"+", y:["b", -1] }], an:"a", why:"Taking out a positive number does the same as putting in its opposite." },
    { e:[{ x:["a", -1], op:"-", y:["b", 1] }, { n:1, x:["a", 1], op:"+", y:["b", 1] }], an:"a", why:"Go left twice, or go right twice and then take the opposite. You get to the same place." },
    { e:[{ x:["a", -1], op:"+", y:["b", 1] }, { n:1, x:["a", 1], op:"+", y:["b", 1] }], an:"n", why:"The opposite of the bracket turns both arrows round. In the first one, the second arrow still goes right." },
    { e:[{ x:["a", -1], op:"-", y:["b", -1] }, { x:["a", -1], op:"+", y:["b", 1] }], an:"a", why:"Taking out a negative number does the same as putting in its opposite." },
    { e:[{ n:1, x:["a", 1], op:"-", y:["b", 1] }, { x:["b", 1], op:"-", y:["a", 1] }], an:"a", why:"The opposite of the bracket turns both arrows round, so the first one goes left and the second one goes right." },
    { e:[{ x:["a", 1], op:"-", y:["b", -1] }, { x:["a", 1], op:"-", y:["b", 1] }], an:"n", why:"One goes right from the first number, and the other goes left, so they can’t meet." },
    { e:[{ x:["a", -1], op:"+", y:["b", 1] }, { x:["a", 1], op:"-", y:["b", 1] }], an:"s", why:"They are opposites of each other. They are only the same when both numbers are the same, and then both are 0." },
    { e:[{ n:1, x:["a", -1], op:"+", y:["b", 1] }, { x:["a", 1], op:"-", y:["b", 1] }], an:"a", why:"The opposite of the bracket turns both arrows round: left becomes right, and right becomes left." }
  ];
  const vX = (X, q) => { const x = q[X.x[0]] * X.x[1], y = q[X.y[0]] * X.y[1], v = X.op === "+" ? x + y : x - y; return X.n ? oppV(v) : v; }, inX = (X, q) => ({ a:q[X.x[0]] * X.x[1], op:X.op, b:q[X.y[0]] * X.y[1] });
  const tX = (X, q) => { const z = inX(X, q), s = `${vs(z.a)} ${OPS(z.op)} ${numB(z.b)}`; return X.n ? `${MINUS}(${s})` : s; }, hX = (X, q) => `<span class="nw eqn">${tX(X, q)}</span>`;
  const lX = X => { const L = ([c, s]) => (s < 0 ? MINUS : "") + `<i class="lv">${c}</i>`, s = `${L(X.x)} ${OPS(X.op)} ${X.y[1] < 0 ? `(${L(X.y)})` : L(X.y)}`; return `<span class="nw eqn">${X.n ? `${MINUS}(${s})` : s}</span>`; };
  function mk5(l){ const p = (L, x) => () => { const [a, b] = two(() => [rnd(2, 9), rnd(2, 9)], z => z[0] === z[1]); return Object.assign({ kind:"pair", i:pick(L), a, b }, x || {}); }; return { sweet:[p([0, 1])], mild:[p([2, 3, 4, 7])], med:[p([5, 6, 9, 10])], spicy:[p([8, 11, 3, 5], { let:1 })] }[l]; }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"sgn", a:4, op:"+", b:-6 }, mild:{ kind:"sgn", a:-5, op:"-", b:-3 }, med:{ kind:"opp", o:1, a:-4 }, spicy:{ kind:"cnt", o:1, a:-3, op:"-", b:-2, w:"S" } },
    2:{ sweet:{ kind:"add", a:5, op:"+", b:-3 }, mild:{ kind:"add", a:-7, op:"+", b:4 }, med:{ kind:"add", a:-28, op:"+", b:45 }, spicy:{ kind:"addm", a:-6, op:"+", b:8, r:2 } },
    3:{ sweet:{ kind:"sub", a:-5, op:"-", b:-3 }, mild:{ kind:"sub", a:5, op:"-", b:-3 }, med:{ kind:"patt", a:5 }, spicy:{ kind:"subm", a:5, op:"-", b:-3, r:8 } },
    4:{ sweet:{ kind:"sto", c:"temp", m:"end", s:-4, d:7, e:3, w:"Ana", w2:"Ben" }, mild:{ kind:"sto", c:"bank", m:"end", s:-12, d:20, e:8, w:"Mia", w2:"Ben" }, med:{ kind:"sto", c:"temp", m:"gap", s:3, d:-7, e:-4, w:"Ana", w2:"Ben" }, spicy:{ kind:"sto", c:"lift", m:"sta", s:2, d:-5, e:-3, w:"Ana", w2:"Ben" } },
    5:{ sweet:{ kind:"pair", i:0, a:5, b:3 }, mild:{ kind:"pair", i:3, a:2, b:6 }, med:{ kind:"pair", i:5, a:4, b:3 }, spicy:{ kind:"pair", i:8, a:7, b:2, let:1 } }
  };
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4, 5:mk5 }[t](l))(); return Object.assign({ tab:t, l }, q); }
  const kindOf = q => q.kind + (q.kind === "pair" ? q.i : q.kind === "sto" ? q.m + q.c : q.kind === "sub" ? (shortZ(q) ? haveZ(q) ? "p" : "n" : "e") : "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(kindOf(q) !== lastK) break; } lastK = kindOf(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 1 || t === 4 ? "sweet" : t === 5 ? "sweet" : "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.o, q.a, q.op, q.b, q.r, q.w, q.x, q.c, q.m, q.s, q.d, q.e, q.i, q.w2]);
  const okQ = () => ({ ok:true, msg:"" }), outcomeOf = () => ["MA4-INT-C-01", "Compares, orders and calculates with integers to solve problems", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    const R = {}, K = q.kind;
    if(["sgn", "hear", "opp", "cnt"].includes(K)){ R.J = signsZ(q); const m = Math.max(absI(q.a), absI(q.b || 0), 8); R.r = [-m - 1, m + 1]; }
    if(K === "both"){ const m = Math.max(absI(q.a), 8); R.r = [-m - 1, m + 1]; } if(K === "lett"){ const m = Math.max(absI(q.x), 8); R.r = [-m - 1, m + 1]; }
    if(K === "add" || K === "sub" || K === "addm" || K === "subm"){ const [lo, hi] = spanZ(q); R.r = winZ(lo, hi); R.v = opZ(q); }
    if(K === "patt"){ R.B = [2, 1, 0, -1, -2, -3]; const lo = Math.min(0, q.a - 2), hi = Math.max(0, q.a + 3); R.r = winZ(lo, hi, 10); }
    if(K === "sto"){ R.M = { c:q.c, m:q.m, s:q.s, d:q.d, e:q.e }; const P = [0, q.s, q.e]; R.C = CTX[q.c]; R.Z = STO[q.c]; [R.say, R.ask] = R.Z[q.m](q).map(nbT); R.sen = senL(q); R.v = senV(R.sen); const lo = Math.min(...P), hi = Math.max(...P); R.r = q.c === "sea" && lo > -3 ? winZ(Math.min(lo, -4), hi, 10) : winZ(lo, hi, 10); R.up = S.set.line !== "flat"; }
    if(K === "wri"){ const { a, b } = q, W = WR[q.i]; R.M = [{ c:"temp", m:"gap", s:a, e:-b, d:-b - a }, { c:"sea", m:"end", s:-a, d:-b, e:-a - b }, { c:"lift", m:"chg", s:-a, e:b, d:a + b }, { c:"bank", m:"sta", s:b - a, e:-a, d:-b }][q.i]; R.sen = W.sen(q); R.v = senV(R.sen); R.L = W.L(q).map(z => [nbT(z[0]), z[1]]); const [x, op, y, z] = R.sen.map((v, i) => v == null ? R.v : v); R.p = [x, op, y, z]; const P = [0, R.M.s, R.M.e]; R.r = winZ(Math.min(...P), Math.max(...P), 10); }
    if(K === "pair"){ const P = PR[q.i]; R.P = P; R.V = P.e.map(X => vX(X, q)); const pts = [0]; P.e.forEach(X => { const z = inX(X, q), v = opZ(z); pts.push(z.a, v); if(X.n) pts.push(-v); }); R.r = winZ(Math.min(...pts), Math.max(...pts), 10); }
    return R;
  }
  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["val", "both", "n1", "zp", "ans", "out", "trn", "go", "who", "up", "x1", "x3", "fit"];
  const STEPS = { sgn:stepsSgn, hear:stepsHear, opp:stepsOpp, both:stepsBoth, cnt:stepsCnt, lett:stepsLett, add:stepsAdd, addm:stepsAddm, sub:stepsSub, patt:stepsPatt, subm:stepsSubm, sto:stepsSto, wri:stepsWri, pair:stepsPair };
  /* a right answer that starts with "No" is met with "Right:", not with "Yes:" */
  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); STEPS[q.kind]((id, t, tip, o) => { if(o && o.ask && o.ask.why) o.ask.opts.forEach(z => { if(/^No\b/.test(plain(String(z[1]).replace(/<[^>]+>/g, ""))) && o.ask.why[z[0]]) o.ask.why[z[0]] = o.ask.why[z[0]].replace(/^Yes: /, "Right: "); }); add(id, t, tip, o); }, q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} }), liveS = () => liveD({}), sideOf = v => v < 0 ? "left" : "right", kindT = v => v < 0 ? `${MINUS}1` : "1";
  const nT = (n, s) => `${n === 1 ? "one" : wN(n)} ${kindT(s)}${n === 1 ? "" : "s"}`, picA = () => S.set.pics !== "til", picT = () => S.set.pics !== "arr", say2 = (a, t) => [picA() ? a : "", picT() ? t : ""].filter(Boolean).join(" ");

  /* ---------------- tab 1: the job of each sign ---------------- */
  function jobQ(q, z){
    const v = z.w === "a" ? q.a : q.b, n = absI(v), B = IN(q.b);
    if(z.j === "N") return [[`Negative: this number is ${IN(v)}`, Yes(`it is part of the number, and says ${n} below zero.`)], [`Subtract: take ${n} out`, z.w === "a" ? `There is nothing in front of it to take ${n} out of.` : `The sign in front of the bracket says what to do with this number.`], ["Nothing. It could be left out", `Then the number would be ${n}, on the other side of zero.`]];
    if(z.j === "S") return [[`Subtract: take ${sayN(q.b)} out`, Yes(`it is between two numbers, and says what to do with the second one.`)], ["Negative: the answer is below zero", "The answer to a subtraction can be on either side of zero."], [`Add: put ${sayN(q.b)} in`, "A + would say that."]];
    if(z.j === "A") return [[`Add: put ${sayN(q.b)} in`, Yes(`it is between two numbers, and says what to do with the second one.`)], [`Subtract: take ${sayN(q.b)} out`, `A ${MINUS} would say that.`], q.b < 0 ? [`Positive: the second number is above zero`, `The second number is ${B}. This sign isn’t part of it.`] : ["Nothing. It could be left out", "Then nothing would say what to do with the second number."]];
    return [[`The opposite of ${IN(q.a)}`, Yes(`there is nothing in front of it, so it can’t be subtract. It says: go to the other side of zero.`)], [`Subtract: take ${sayN(q.a)} out`, `There is nothing in front of it to take ${IN(q.a)} out of.`], ["Negative: the answer is below zero", "Not always. Find the number in the brackets first, then go to the other side of zero."]];
  }
  const NTH = ["The first sign", "The second sign", "The third sign", "The last sign"], WH = { N:"Is it part of a number?", S:"What is in front of it?", A:"What is in front of it?", O:"What is in front of it?" };
  const jobW = (q, z) => SENT(`${z.j === "N" ? `${IN(z.w === "a" ? q.a : q.b)}: <b>negative</b>` : z.j === "O" ? `${MINUS}(…): <b>the opposite of</b>` : `${OPS(q.op)}: <b>${JOB[z.j].t}</b>`}`);
  function readQ(q){
    const w = [], say = o => readW(Object.assign({}, q, o)); if(q.op){ w.push([say({ b:-q.b }), q.b < 0 ? `That is ${exH(Object.assign({}, q, { b:-q.b }))}. What does the sign on the ${-q.b} say?` : `That is ${exH(Object.assign({}, q, { b:-q.b }))}. There is only one sign in front of the ${q.b}, and it says ${q.op === "+" ? "add" : "subtract"}.`]); w.push([say({ op:q.op === "+" ? "-" : "+" }), `Look at the sign between the two numbers.`]); }
    return askD("How do we say it?", [[say({}), Yes("each sign has its own word.")], ...w]);
  }
  const planT = q => q.o ? `Start with ${IN(q.a)}, and go to its opposite, ${IN(oppV(q.a))}.${q.op ? ` Then ${q.op === "+" ? "put in" : "take out"} ${IN(q.b)}.` : ""}` : `Start with ${IN(q.a)}, and ${q.op === "+" ? "put in" : "<b>take out</b>"} ${IN(q.b)}.`;
  function stepsSgn(add, q, R, set){
    const J = R.J; J.forEach((z, i) => add("s" + (i + 1), J.length === 1 ? "The sign" : i === J.length - 1 ? NTH[3] : NTH[i], WH[z.j], { ask:askD("What does this sign say?", jobQ(q, z)), w:[Object.assign(jobW(q, z), { gate:"s" + (i + 1) })] }));
    add("read", "Say it aloud", "Say negative for a number, and subtract for what to do.", { ask:readQ(q), w:[SENT(`“${cap(readW(q))}”`, { ans:true, gate:"read" })] });
    add("plan", "What it tells us to do", "", { dur:1300, say:planT(q), w:[SENT(planT(q))] });
    add("live", "Explore", "Change the signs. What does it say now?", liveS());
  }
  function stepsHear(add, q, R, set){
    const o1 = Object.assign({}, q, { b:-q.b }), o2 = Object.assign({}, q, { op:q.op === "+" ? "-" : "+" });
    add("wr", "Write it", "One word for each sign.", { ask:askD(`“${cap(readW(q))}.” Which one is it?`, [[exH(q), Yes("one sign for each word.")], [exH(o1), `That says “${readW(o1)}”.`], [exH(o2), `That says “${readW(o2)}”.`]]), w:[SENT(`“${cap(readW(q))}”`), LINE(exH(q), { ans:true, gate:"wr" })] });
    add("tags", "The job of each sign", "", { dur:1100, say:R.J.length === 3 ? `Three signs, and each one has its own job.` : "Two signs, and each one has its own job.", w:R.J.map(z => jobW(q, z)) });
    add("plan", "What it tells us to do", "", { dur:1300, say:planT(q), w:[SENT(planT(q))] });
    add("live", "Explore", "Change the signs. What does it say now?", liveS());
  }
  function stepsOpp(add, q, R, set){
    const n = -q.a, J = R.J;
    add("s1", "The first sign", "What is in front of it?", { ask:askD("What does this sign say?", jobQ(q, J[0])), w:[Object.assign(jobW(q, J[0]), { gate:"s1" })] });
    add("s2", "The second sign", "Is it part of a number?", { ask:askD("And this one?", [[`Negative: this number is ${IN(q.a)}`, Yes(`it is part of the number, and says ${n} below zero.`)], [`Subtract: take ${n} out`, "There is nothing in front of it, inside the brackets, to take it out of."], ["Nothing. It could be left out", `Then the number would be ${n}, on the other side of zero.`]]), w:[Object.assign(jobW(q, J[1]), { gate:"s2" })] });
    add("val", "So what is it?", "Start inside the brackets. Then go to the other side of zero.", { ask:askD(`What is ${exH(q)}?`, [[IN(n), Yes(`the opposite of ${IN(q.a)} is ${n}.`)], [IN(q.a), "That is the number inside the brackets. The first sign says: go to its opposite."], [IN(0), "Zero is in the middle. Keep going, just as far again."]], { ms:1700 }), w:[LINE(`<span class="nw">${exT(q)} = ${n}</span>`, { ans:true, gate:"val" })] });
    if(set.what) add("thr", "One more sign", `Now go to the opposite of ${n}.`, { ask:askD(`What is <span class="nw eqn">${MINUS}(${MINUS}(${vs(q.a)}))</span>?`, [[IN(q.a), Yes("each opposite sign goes to the other side of zero. Two of them bring us back.")], [IN(n), `That is ${exH(q)}. There is one more opposite to take.`], [IN(-3 * n), "The signs don’t change the size. They only say which side of zero."]]), w:[LINE(`<span class="nw">${MINUS}(${MINUS}(${vs(q.a)})) = ${vs(q.a)}</span>`, { gate:"thr" })] });
    add("live", "Explore", "Change the signs. What does it say now?", liveS());
  }
  function stepsBoth(add, q, R, set){
    const n = -q.a;
    add("both", "Two ways to read it", "Try both on the line.", { ask:askD(`How can we read ${IN(q.a)}?`, [[`As “negative ${n}” or “the opposite of ${n}”`, Yes("both ways end at the same place.")], [`Only as “negative ${n}”`, `Start at ${n}, and go to its opposite. Where do you land?`], [`Only as “the opposite of ${n}”`, `Start at zero, and go ${n} below it. Where do you land?`]], { ms:2200 }), w:[SENT(`Negative ${n}: ${n} below zero.`, { gate:"both" }), SENT(`The opposite of ${n}: from ${n} to the other side of zero.`, { gate:"both" })] });
    add("why", "One sign for both", "", { say:`That is why one sign can do both jobs. <b>Subtract</b> is different: it needs something in front of it to take from.`, w:[SENT("Subtract needs something in front of it.")] });
    add("live", "Explore", "Change the signs. What does it say now?", liveS());
  }
  const JW = { N:"are part of a number", S:"say subtract", O:"say “the opposite of”", A:"say add" }, JW1 = { N:"is part of a number", S:"says subtract", O:"says “the opposite of”", A:"says add" };
  function stepsCnt(add, q, R, set){
    const J = R.J, T = J.length, n = J.filter(z => z.j === q.w).length, W = [T, 1, 2, 3].filter((x, i, a) => x !== n && x <= T && a.indexOf(x) === i).slice(0, 2);
    add("n1", "Count the jobs", "Look at each sign. What is in front of it?", { ask:askD(`${cap(wN(T))} signs. How many of them ${JW[q.w]}?`, [[cap(wN(n)), Yes({ N:`${n === 1 ? "it is" : "they are"} right on the front of ${n === 1 ? "a number" : "numbers"}.`, S:"it is between two amounts.", O:"nothing is in front of it, and brackets come after it." }[q.w])], ...W.map(x => [cap(wN(x)), x === T ? "Not all of them do the same job. Take them one at a time." : { N:"A negative sign is right on the front of a number.", S:"A subtract sign is between two amounts. How many of those are there?", O:"An opposite sign has nothing in front of it, and brackets after it." }[q.w]])], { ms:1100 }), w:J.map(z => Object.assign(jobW(q, z), { gate:"n1" })) });
    add("read", "Say it aloud", "One word, or a few words, for each sign.", { ask:readQ(q), w:[SENT(`“${cap(readW(q))}”`, { ans:true, gate:"read" })] });
    add("plan", "What it tells us to do", "", { dur:1300, say:planT(q), w:[SENT(planT(q))] });
    add("live", "Explore", "Change the signs. What does it say now?", liveS());
  }
  function stepsLett(add, q, R, set){
    const x = `<i class="lv">x</i>`, mx = `<span class="nw eqn">${MINUS}${x}</span>`, v = q.x;
    add("val", "Find its value", `The sign in front of ${x} says “the opposite of”.`, { ask:askD(`${x} is ${IN(v)}. What is ${mx}?`, [[IN(-v), Yes(`it is the opposite of ${IN(v)}.`)], [IN(v), `That is ${x}. We want its opposite.`], ["You can’t tell", `We know ${x} is ${IN(v)}. Now go to the other side of zero.`]], { ms:1700 }), w:[LINE(`<span class="nw">${x} = ${vs(v)}</span>`), LINE(`<span class="nw">${MINUS}${x} = ${vs(-v)}</span>`, { ans:true, gate:"val" })] });
    add("al", "Is it always negative?", `Think about other values of ${x}.`, { ask:askD(`Is ${mx} always a negative number?`, [["No, it depends on the letter", Yes(`when ${x} is negative, ${mx} is positive.`)], ["Yes, because it has a minus sign", `Here ${mx} is ${-v}. The sign says “the opposite of”.`], ["No, it is always positive", `Try ${x} = 3. Then ${mx} is ${IN(-3)}.`]]), w:[SENT(`${mx} means the opposite of ${x}. It can be positive, negative or zero.`, { gate:"al" })] });
    add("live", "Explore", "Change the signs. What does it say now?", liveS());
  }

  /* ---------------- tab 2: put it in ---------------- */
  const putS = (v, first) => say2(first ? `The arrow for ${IN(v)} goes ${absI(v)} to the ${sideOf(v)}.` : `The next arrow starts where the first one ends. It goes ${absI(v)} to the ${sideOf(v)}.`, first ? `Each tile sits under one step.` : "");
  const bigT = n => n <= 12, nnT = (x, s) => bigT(x) ? nT(x, s) : `${x} tiles of ${kindT(s)}`;
  function stepsAdd(add, q, R, set){
    const { a, b } = q, r = R.v, A = absI(a), B = absI(b), op = sgZ(a) !== sgZ(b), p = Math.min(A, B), T = picT(), N_ = { p:"positive", n:"negative", z:"zero" }, ok = r > 0 ? "p" : r < 0 ? "n" : "z", V = verdict;
    add("vote", "Decide first", "Think about which way each number goes, and how far.", { ask:holdA(`Will ${eqH(a, "+", b)} be positive or negative?`, [["p", "Positive"], ["n", "Negative"], ["z", "Zero"]]) });
    add("one", `Put in ${IN(a)}`, "", { dur:1300, say:putS(a, true), w:[LINE(eqH(a, "+", b))] });
    add("two", `Put in ${IN(b)}`, "", { dur:1400, say:putS(b) + (T ? op ? ` The ${kindT(b)}s go in under the steps they match.` : ` These are all ${kindT(a)}s, so there are no zero pairs.` : "") });
    if(op && T){ const w = A === B ? [[0, `Each 1 has a ${MINUS}1 under it.`], [A + B, `That is how many tiles there are. A pair is one 1 and one ${MINUS}1.`]] : [[Math.max(A, B), "Each pair needs one of each kind. Which kind runs out first?"], [A + B, `That is how many tiles there are. A pair is one 1 and one ${MINUS}1.`]]; add("zp", "Zero pairs", `A 1 and a ${MINUS}1 make 0.`, { ask:askD("How many zero pairs are there?", [[vs(p), Yes(`${p === 1 ? "it is" : "each one is"} worth 0. On the line, that is ${p} one way and ${p} back.`)], ...w.map(x => [vs(x[0]), x[1]])], { ms:1200 }), w:[SENT(`${p} zero ${p === 1 ? "pair" : "pairs"}: worth 0.`, { gate:"zp" })] }); }
    const left = T ? "Which kind of tile is left?" : "Which arrow is longer?", W = r === 0 ? [[IN(2 * A), "That puts the two sizes together. But they go in different directions."], [IN(-2 * A), "That puts the two sizes together. But they go in different directions."]] : op ? [[IN(-r), `The size is right. ${left}`], [IN(sgZ(a) * (A + B)), "That puts the two sizes together. But they go in different directions."]] : [[IN(-r), `The size is right. Which way do both arrows go?`], [IN(A === B ? 0 : sgZ(a) * absI(A - B)), `That takes one size from the other. But both of them go to the ${sideOf(a)}.`]];
    add("ans", "The answer", r === 0 ? "What is left over?" : op ? "What is left when the zero pairs are gone?" : "Both go the same way.", { tipNow:() => (T ? op ? "What is left when the zero pairs are gone?" : "Count all of the tiles." : "Where does the second arrow end?") + V("vote", N_, ok), ask:askD(`What is ${eqH(a, "+", b)}?`, [[IN(r), Yes(r === 0 ? "every step one way has a step back." : op ? T ? `${nnT(absI(r), r)} ${absI(r) === 1 ? "is" : "are"} left over.` : `the second arrow ends at ${IN(r)}.` : `${A} and then ${B} more to the ${sideOf(a)}.`)], ...W], { ms:1500 }), back:calledBack("vote", N_, ok), w:[LINE(eqH(a, "+", b, r), { ans:true, gate:"ans" })] });
    if(set.what && op && r && q.l !== "sweet"){ const big = A > B ? a : b, sm = A > B ? b : a, ft = sm === a; add("sz", "Which one decides?", picA() ? "Think about which arrow is longer." : "Which kind of tile has some left?", { ask:askD("Which number decides the sign of the answer?", [[`${IN(big)}, because it has the bigger size`, Yes(picT() ? "after the zero pairs, some of that one is left." : "its arrow is longer, so some of it is not undone.")], [`${IN(sm)}, because it comes ${ft ? "first" : "last"}`, `Swap them: ${eqH(b, "+", a)}. The answer is still ${IN(r)}.`], ["The positive one, every time", `Try ${eqH(3, "+", -5)}.`]]), w:[SENT("The number with the bigger size decides the sign.", { gate:"sz" })] }); }
    if(set.tem && op && a < 0) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${eqH(a, "+", b, -(A + B))}. “Add the sizes and keep the first sign.” What went wrong?`, [["The two numbers go in different directions", Yes("some of the steps to the left are undone by steps to the right.")], ["Nothing. It is right", `Start at ${IN(a)}, and put in ${b}. Which way do you go?`], ["Only the sign is wrong", `Is it ${A + B} steps from zero to where the arrows end?`]]) });
    add("live", "Explore", `${picA() ? "Drag the ends of the arrows." : "Drag the two circles."} Can you do the challenge?`, liveS());
  }
  function stepsAddm(add, q, R, set){
    const { a, b, r } = q, E = f => senH([a, "+", null, r], f);
    add("one", `Start with ${IN(a)}`, "", { dur:1300, say:putS(a, true), w:[LINE(E())] });
    add("aim", "Where do we want to be?", "", { dur:900, say:`We want to land on ${IN(r)}. That is to the <b>${r > a ? "right" : "left"}</b> of ${IN(a)}.` });
    add("who", "What has to go in?", `Go from ${IN(a)} to ${IN(r)}.`, { ask:askD("What goes in the box?", [[IN(b), Yes(`That is ${absI(b)} to the ${sideOf(b)}.`)], [IN(-b), `The size is right, but that goes to the ${sideOf(-b)}.`], [IN(r), `That is where we want to land. We are starting from ${IN(a)}, not from zero.`]], { ms:1500 }), w:[LINE(E(b), { ans:true, gate:"who" })] });
    if(picT()) add("chk", "Check it", "", { dur:1500, say:sgZ(a) !== sgZ(b) ? `${Math.min(absI(a), absI(b))} zero ${Math.min(absI(a), absI(b)) === 1 ? "pair" : "pairs"}, and ${IN(r)} is left.` : `No zero pairs: all of them are ${kindT(a)}s. That makes ${IN(r)}.`, w:[LINE(eqH(a, "+", b, r))] });
    add("live", "Explore", `${picA() ? "Drag the ends of the arrows." : "Drag the two circles."} Can you do the challenge?`, liveS());
  }

  /* ---------------- tab 3: take it out ---------------- */
  function stepsSub(add, q, R, set){
    const { a, b } = q, r = R.v, A = absI(a), B = absI(b), n = shortZ(q), hv = haveZ(q), T = picT(), ar = picA(), kb = kindT(b), ks = kindT(-b), N_ = { m:`more than ${vs(a)}`, l:`less than ${vs(a)}`, s:"the same" }, ok = r > a ? "m" : "l", nn = nnT;
    add("vote", "Decide first", "Does taking something out always leave less?", { ask:holdA(`Will ${eqH(a, "-", b)} be more than ${IN(a)}, or less?`, [["m", `More than ${IN(a)}`], ["l", `Less than ${IN(a)}`], ["s", `The same as ${IN(a)}`]]) });
    add("one", `Start with ${IN(a)}`, "", { dur:1300, say:putS(a, true), w:[LINE(eqH(a, "-", b))] });
    const outW = r === 0 ? [[IN(a + b), `That is ${eqH(a, "+", b)}: putting it in. We are taking it out.`], [IN(b), "That is what we took out. What is left?"]] : [[IN(a + b), `That is ${eqH(a, "+", b)}: putting it in. We are taking it out.`], [IN(-r), `The size is right. ${T ? "Which kind of tile is left?" : "Which side of zero is it on?"}`]];
    if(T){
      const wr = `There ${hv === 1 ? "is" : "are"} ${hv ? hv : "none"} of them here, and we need ${B}.`, L = [["Yes, there are enough", hv >= B], ["No, there are none", hv === 0], ["Some, but not enough", hv > 0 && hv < B]];
      add("have", "Are they there?", `To take out ${IN(b)}, we need ${nn(B, b)}.`, { ask:askD(`We need to take out ${nn(B, b)}. ${B === 1 ? "Is it" : "Are they"} there?`, L.filter(x => x[1]).concat(L.filter(x => !x[1])).map(([t, k]) => [t, k ? hv >= B ? Yes(`there are ${hv}.`) : hv ? `Yes: there ${hv === 1 ? "is" : "are"} ${hv}, so we are ${n} short.` : `Yes: there are only ${kindT(a)}s here.` : wr])), w:[SENT(hv >= B ? `${cap(nn(B, b))} to take out: they are there.` : `${cap(nn(B, b))} to take out: ${hv ? `only ${hv} here` : "none here"}.`, { gate:"have" })] });
      if(n){ const W = hv ? [[B, `We have ${hv} already. How many more do we need?`], [2 * n === B ? n + B : 2 * n, 2 * n === B ? "Count only the ones that are missing." : "That is how many tiles go in. Each pair is two tiles."]] : [[2 * n, "That is how many tiles go in. Each pair is two tiles."], A !== n && A !== 2 * n ? [A, `That is how many ${kindT(a)}s there are. How many ${kb}s do we need?`] : [n + 1, `That would leave one ${kb} that we don’t need.`]]; add("zp", "Put in zero pairs", `A zero pair is worth 0, so it doesn’t change ${IN(a)}.`, { ask:askD("How many zero pairs do we need?", [[vs(n), Yes(`now there are ${B} to take out. And it is still worth ${IN(a)}.`)], ...W.map(x => [vs(x[0]), x[1]])], { ms:2200 }), w:[SENT(`Put in ${n} zero ${n === 1 ? "pair" : "pairs"}. It is still ${IN(a)}.`, { gate:"zp" })] }); }
      add("out", `Take out ${IN(b)}`, "What is left?", { tipNow:() => "What is left?" + verdict("vote", N_, ok), ask:askD(`Take out ${nn(B, b)}. What is left?`, [[IN(r), Yes(!n ? `${nn(absI(r), a)} ${absI(r) === 1 ? "stays" : "stay"}.` : hv ? `only the ${nn(n, -b).replace(/^one /, "")} from the zero ${n === 1 ? "pair is" : "pairs are"} left.` : `the ${nn(n, -b).replace(/^one /, "")} from the zero ${n === 1 ? "pair stays" : "pairs stay"}, with the ${nn(A, a).replace(/^one /, "")} from before.`)], ...outW], { ms:2000 }), back:calledBack("vote", { m:"more", l:"less", s:"the same" }, ok), w:[LINE(eqH(a, "-", b, r), { ans:true, gate:"out" })] });
      if(set.what && ar) add("trn", "The other way", `Start at ${IN(a)} again, with an arrow for ${IN(b)}.`, { ask:askD("Which sum has the same answer?", [[eqH(a, "+", -b), Yes(`the arrow for ${IN(b)} turns round.${n && !hv ? ` The ${nn(n, -b).replace(/^one /, "")} left from the zero ${n === 1 ? "pair is that same step" : `pairs are those same ${n} steps`}.` : ""}`)], [eqH(a, "+", b), `That is the arrow before it turns round. It ends at ${IN(a + b)}.`], [eqH(-a, a === b ? "-" : "+", b), `That starts at ${IN(-a)}. We started at ${IN(a)}.`]], { ms:2200 }), w:[LINE(`${eqH(a, "-", b)} = ${eqH(a, "+", -b)}`, { gate:"trn" }), SENT("Subtracting a number goes the other way from adding it.", { gate:"trn" })] });
    } else {
      add("go", "Which way?", "Subtracting undoes adding.", { ask:askD(`Adding ${IN(b)} would go to the ${sideOf(b)}. Which way does <b>subtracting</b> it go?`, [[`To the ${sideOf(-b)}`, Yes("subtracting undoes adding, so the arrow turns round.")], [`To the ${sideOf(b)}`, `That is adding ${IN(b)}. Subtracting has to undo it.`]], { ms:2000 }), w:[SENT(`Subtract ${IN(b)}: the arrow turns round.`, { gate:"go" })] });
      add("out", "Where does it end?", `Go ${B} to the ${sideOf(-b)} from ${IN(a)}.`, { tipNow:() => `Go ${B} to the ${sideOf(-b)} from ${IN(a)}.` + verdict("vote", N_, ok), ask:askD(`What is ${eqH(a, "-", b)}?`, [[IN(r), Yes(`${B} to the ${sideOf(-b)} of ${IN(a)}.`)], ...outW], { ms:1200 }), back:calledBack("vote", { m:"more", l:"less", s:"the same" }, ok), w:[LINE(eqH(a, "-", b, r), { ans:true, gate:"out" }), LINE(`${eqH(a, "-", b)} = ${eqH(a, "+", -b)}`, { gate:"out" })] });
    }
    if(set.tem) if(a < 0 && b > 0) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${eqH(a, "-", b, A + B)}, “because there are two minus signs”. What went wrong?`, [["The two signs have different jobs", Yes("the first one says negative, and the second one says subtract. Both of them go to the left here.")], ["Nothing. It is right", `Start at ${IN(a)}, and take out ${b}. Is that more, or less?`], [`They should have written ${absI(A - B)}`, `Start at ${IN(a)}, and take out ${b}. Which way do you go?`]]) });
      else if(a > 0 && b < 0) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone says ${eqH(a, "-", b, a + b)}, “because subtracting makes it smaller”. What went wrong?`, [["Taking out negatives leaves more", Yes(picT() ? `${ks}s are what stay from the zero pairs.` : `the arrow for ${IN(b)} turns round, and goes to the right.`)], ["Nothing. It is right", `That is ${eqH(a, "+", b)}. Can both be right?`], ["Only the sign is wrong", `Is it ${absI(a + b)} steps from zero?`]]) });
    add("live", "Explore", `${picA() ? "Drag the ends of the arrows." : "Drag the two circles."} Can you do the challenge?`, liveS());
  }
  function stepsPatt(add, q, R, set){
    const a = q.a, E = b => eqH(a, "-", b), F = b => eqH(a, "-", b, a - b);
    add("up", "Look at the answers", `Each row takes out 1 less than the row before.`, { ask:askD("What happens to the answer in each row?", [["It goes up by 1", Yes("we take out 1 less each time, so 1 more is left.")], ["It goes down by 1", `Read down: ${IN(a - 2)}, ${IN(a - 1)}, ${IN(a)}.`], ["It stays the same", `Read down: ${IN(a - 2)}, ${IN(a - 1)}, ${IN(a)}.`]]), w:[LINE(F(2)), LINE(F(1)), LINE(F(0))] });
    add("x1", "Keep going", `After 2, 1, 0 comes ${IN(-1)}.`, { ask:askD(`What is ${E(-1)}?`, [[IN(a + 1), Yes("up by 1 again.")], [IN(a - 1), `That is ${E(1)}, in the second row.`], [IN(a), `That is ${E(0)}, in the row above.`]], { ms:1100 }), w:[LINE(F(-1), { gate:"x1" })] });
    add("x3", "Two more rows", "The pattern doesn’t stop.", { ask:askD(`What is ${E(-3)}?`, [[IN(a + 3), Yes("up by 1 in every row.")], [IN(a - 3), "The answers are going up, not down."], [IN(a + 1), `That is ${E(-1)}. There are two more rows after it.`]], { ms:1500 }), w:[LINE(F(-2), { gate:"x3" }), LINE(F(-3), { ans:true, gate:"x3" })] });
    add("sm", "Look at the arrows", "", { say:`The arrows get shorter, then turn round. So ${eqH(a, "-", -3)} is the same as ${eqH(a, "+", 3)}.`, w:[LINE(`${eqH(a, "-", -3)} = ${eqH(a, "+", 3)}`)] });
    add("live", "Explore", `${picA() ? "Drag the ends of the arrows." : "Drag the two circles."} Can you do the challenge?`, liveS());
  }
  function stepsSubm(add, q, R, set){
    const { a, b, r } = q, B = absI(b), E = f => senH([a, "-", null, r], f), n = shortZ(q);
    add("one", `Start with ${IN(a)}`, "", { dur:1300, say:putS(a, true), w:[LINE(E())] });
    add("aim", "Where does it end?", "", { dur:900, say:`It ends at ${IN(r)}. That is <b>${r > a ? "more" : "less"}</b> than ${IN(a)}, by ${B}.` });
    add("who", "What was taken out?", `What do you take out to end up with ${r > a ? "more" : "less"}?`, { ask:askD("What goes in the box?", [[IN(b), Yes(`taking out ${IN(b)} leaves ${B} ${r > a ? "more" : "less"}.`)], [IN(-b), `Taking out ${IN(-b)} goes the other way. It ends at ${IN(a + b)}.`], [IN(r), "That is what is left at the end."]], { ms:1500 }), w:[LINE(E(b), { ans:true, gate:"who" })] });
    if(picT()) add("chk", "Check it", "", { dur:3600, say:`${n ? `Put in ${n} zero ${n === 1 ? "pair" : "pairs"}. ` : ""}Take out ${IN(b)}, and ${IN(r)} is left.`, w:[LINE(eqH(a, "-", b, r))] });
    else add("chk", "Check it", "", { dur:2000, say:`The arrow for ${IN(b)} turns round, and ends at ${IN(r)}.`, w:[LINE(eqH(a, "-", b, r))] });
    add("live", "Explore", `${picA() ? "Drag the ends of the arrows." : "Drag the two circles."} Can you do the challenge?`, liveS());
  }

  /* ---------------- tab 4: story to sentence ---------------- */
  function stepsSto(add, q, R, set){
    const STY_ = `<span class="sty">${R.say} ${R.ask}</span>`, { m, s, d, e, c } = q, Z = R.Z, n = absI(d), up = d > 0, gap = m === "gap", O_ = Z.out, no = O_ === hgt ? hgt : O_, C = R.C, hi = c === "temp" ? "warmer" : c === "bank" ? "greater" : "higher";
    if(gap) add("what", "What is it asking for?", "Read the question again.", { ask:askD(`${STY_}What do we need to find?`, [["How far apart they are", Yes(`the ${C.what} doesn’t change. We are comparing two of them.`)], ["The two of them put together", `“How much ${c === "bank" ? "more" : hi}” compares them. Nothing is being put together.`], [`Which one is ${hi}`, `We know that already. It asks how <b>much</b> ${hi}.`]]), w:[SENT(`${R.say} ${R.ask}`)] });
    else { const K = { end:"The start and the change", chg:"The start and the end", sta:"The change and the end" }, mis = { end:"the end", chg:"the change", sta:"the start" }, Wh = { end:`We aren’t told where it ends. That is the question.`, chg:"We aren’t told how much it changed. That is the question.", sta:"We aren’t told where it started. That is the question." }; add("what", "What do we know?", "Every story here has a start, a change and an end.", { ask:askD(`${STY_}Which two does the story tell us?`, [[K[m], Yes(`so ${mis[m]} is missing.`)], ...["end", "chg", "sta"].filter(x => x !== m).map(x => [K[x], Wh[m]])]), w:[SENT(`${R.say} ${R.ask}`), SENT(`Missing: <b>${mis[m]}</b>`, { gate:"what" })] }); }
    const sq = { end:() => { const o = up ? "-" : "+"; return [[senH([-s || n, up ? "+" : "-", s ? n : 1, null]), s ? `That starts at ${IN(-s)}. Which side of zero does the story start on?` : `That starts at ${n}. Where does the story start?`], [senH([s, o, n, null]), `That goes ${up ? "down" : "up"}. What does the story do?`]]; }, chg:() => [[senH([s, "+", e, null]), "That puts the start and the end together. The change is what is missing."], [senH([e, "+", null, s]), "That starts at the end, and goes back to the start."]], sta:() => [[senH([e, up ? "+" : "-", n, null]), `That makes the change again, after the end.`], [senH([null, up ? "-" : "+", n, e]), `That says it went ${up ? "down" : "up"}.`]], gap:() => [[senH([s, "+", e, null]), "That puts them together. We want how far apart they are."], [senH([e, "-", s, null]), `That is the change from the ${{ temp:"city to the mountains", sea:"higher one to the lower one", lift:"café to the car park", bank:"greater balance to the lesser one" }[c]}. It goes down, so it is negative.`]] }[m]();
    add("fit", "Which sentence fits?", gap ? "The higher one, take away the lower one." : "Write it in the order of the story: start, change, end.", { ask:askD("Which number sentence says it?", [[senH(R.sen), Yes(gap ? "take the lower one out of the higher one, and see what is left." : { end:`start at ${IN(s)}, then go ${up ? "up" : "down"} ${n}.`, chg:`start at ${IN(s)}, and end at ${IN(e)}.`, sta:`it went ${up ? "up" : "down"} ${n}, and ended at ${IN(e)}.` }[m])], ...sq], { ms:1300 }), w:[LINE(senH(R.sen), { gate:"fit" })] });
    const v = R.v, OUT = x => m === "chg" ? Z.mv(x) : gap ? Z.dif(x) : `<span class="nw">${O_(x)}</span>`;
    const aw = { end:() => [[OUT(up ? n : -n), `That is the change. Start from ${IN(s)}.`], v === s - d ? null : [OUT(s - d), `That goes ${up ? "down" : "up"} ${n}. The story goes ${up ? "up" : "down"}.`], [OUT(-v), "The size is right. Which side of zero is it on?"]], chg:() => [[OUT(-d), `Look at where it starts and where it ends. Which way is that?`], [OUT(sgZ(d) * absI(absI(s) - absI(e))), s * e < 0 ? "Zero is on the way. Go to zero first, then keep going." : ""], [OUT(sgZ(d) * (absI(s) + absI(e))), s * e > 0 ? "They are on the same side of zero, so it doesn’t go through it." : ""]], sta:() => [[OUT(e + d), `That goes ${up ? "up" : "down"} again. Undo the change instead.`], [OUT(-v), "The size is right. Which side of zero is it on?"]], gap:() => [s * e < 0 ? [OUT(absI(absI(s) - absI(e))), "Zero is between them. Go to zero first, then keep going."] : [OUT(absI(s) + absI(e)), "They are on the same side of zero, so don’t go through it."], [OUT(n + 1), "Count the steps between them, not the numbers."]] }[m]().filter(x => x && x[1] && x[0] !== OUT(v)).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i && !/(^|[^\d])0 (degrees|floors)|\$0 |\u00a00\u00a0/.test(x[0])).slice(0, 2);
    add("ans", "Find it on the line", gap ? "How far is it from one to the other?" : "Follow the story along the line.", { ask:askD(R.ask, [[OUT(v), Yes(gap ? s * e < 0 ? `${s} down to zero, and ${-e} more.` : `${n} from one to the other.` : m === "sta" ? `go back: ${up ? "down" : "up"} ${n} from ${IN(e)}.` : m === "chg" ? `from ${IN(s)} to ${IN(e)}.` : s * e < 0 ? `${absI(s)} to get to zero, and ${absI(e)} more.` : `${n} ${up ? "up" : "down"} from ${IN(s)}.`)], ...aw], { ms:1700 }), w:[LINE(senH(R.sen, v), { ans:true, gate:"ans" })] });
    if(set.what){
      if(m === "end" && !up) add("alt", "Another way to say it", "Subtracting a number goes the other way from adding it.", { ask:askD("Which sentence says the same thing?", [[eqH(s, "+", d, e), Yes(`going down ${n} is putting in ${IN(d)}.`)], [eqH(s, "-", d, s - d), `That goes up ${n}.`], [eqH(n, "-", s, n - s), `That starts at ${n}. The story starts at ${IN(s)}.`]]), w:[LINE(eqH(s, "+", d, e), { gate:"alt" })] });
      if(m === "chg") add("alt", "Find it in one go", "The change is how you get from the start to the end.", { ask:askD("Which sentence gives the change?", [[eqH(e, "-", s, d), Yes("end take away start.")], [eqH(s, "-", e, -d), "That is start take away end. It gives the change going back."], [eqH(s, "+", e, s + e), "That puts the start and the end together."]]), w:[SENT(`Change = end ${MINUS} start: ${eqH(e, "-", s, d)}`, { gate:"alt" })] });
      if(m === "sta") add("alt", "Undo the change", `It went ${up ? "up" : "down"}. To get back to the start, go the other way.`, { ask:askD("Which sentence gives the start?", [[eqH(e, up ? "-" : "+", n, s), Yes(`that undoes ${up ? "going up" : "going down"} ${n}.`)], [eqH(e, up ? "+" : "-", n, e + d), "That makes the same change again."], [eqH(n, "-", e, n - e), `That starts at ${n}. Start from the end of the story, ${IN(e)}.`]]), w:[SENT(`Undo it: ${eqH(e, up ? "-" : "+", n, s)}`, { gate:"alt" })] });
      if(gap && q.l !== "mild") add("alt", "Turn it round", "Now ask about the lower one.", { ask:askD(`What does ${eqH(e, "-", s)} tell us?`, [[`The change from the higher one down to the lower one`, Yes(`it is ${IN(d)}: the same size, the other way.`)], ["The same thing, with the same answer", `Start at ${IN(e)} and take out ${IN(s)}. Is that ${n}?`], ["The two of them put together", `That would be ${eqH(e, "+", s)}.`]]), w:[LINE(eqH(e, "-", s, d), { gate:"alt" })] });
    }
    if(set.tem && m === "end" && e !== d) add("tem", "A tempting mistake", "What would you say to them?", { ask:askD(`Someone answers <span class="nw">${O_(d)}</span>. What went wrong?`, [["They gave the change, not the end", Yes(`it started at ${IN(s)}, not at zero.`)], ["Nothing. It is right", `That would be right if it started at zero.`], ["The sign is wrong", `Is the end ${n} from zero?`]]) });
    add("live", "Explore", "Make your own story. Can you do the challenge?", liveS());
  }
  function stepsWri(add, q, R, set){
    const W = R.L, v = R.v, E = f => senH(R.sen, f), [x, op, y, z] = R.sen, w1 = x == null ? z - y : y == null ? x + z : op === "-" ? x + y : x - y;
    add("pick", "Which story fits?", "Look for the start, the change and the end.", { ask:askD(`Which story says ${E()}?`, W.map((L, i) => [L[0], i ? `That is ${senH(L[1])}.` : Yes(y == null ? "it has the start and the end, and asks for the change." : x == null ? "it has the change and the end, and asks for the start." : q.i === 0 ? "it asks how far apart they are." : "it has the start and the change, and asks for the end.")])), w:[LINE(E())] });
    add("ans", "What goes in the box?", "Use the line.", { ask:askD(E(), [[IN(v), Yes(`${senH(R.sen, v)}.`)], [IN(-v), "The size is right. Which way is it?"], w1 !== v && w1 !== -v ? [IN(w1), "Follow the story along the line, one part at a time."] : [IN(v + sgZ(v)), "Count the steps again."]], { ms:1500 }), w:[LINE(E(v), { ans:true, gate:"ans" })] });
    add("live", "Explore", "Make your own story. Can you do the challenge?", liveS());
  }

  /* ---------------- tab 5: same or different? ---------------- */
  const ASW = { a:"Always the same", s:"Sometimes the same", n:"Never the same" };
  function stepsPair(add, q, R, set){
    const P = R.P, [X, Y] = P.e, [v, w] = R.V, same = v === w, ab = `<i class="lv">a</i> and <i class="lv">b</i>`, N_ = { y:"the same", n:"different" };
    add("vote", "Decide first", "Think about which way each arrow goes.", { ask:holdA("Will they be the same?", [["y", "The same"], ["n", "Different"]]) });
    add("one", "The first one", "", { dur:1700, say:wordX(X, q), w:[LINE(`<span class="nw">${tX(X, q)} = ${vs(v)}</span>`)] });
    add("two", "The second one", "", { dur:1700, say:wordX(Y, q), w:[LINE(`<span class="nw">${tX(Y, q)} = ${vs(w)}</span>`)] });
    add("any", "With other numbers", `Think of ${ab} as any two positive whole numbers.`, { tipNow:() => `Here they are ${same ? "the same" : "different"}.` + verdict("vote", N_, same ? "y" : "n"), ask:askD(`What about ${lX(X)} and ${lX(Y)}, for any positive whole numbers ${ab}?`, [[ASW[P.an], Yes(lowF(P.why))]].concat(["a", "s", "n"].filter(z => z !== P.an).map(z => [ASW[z], z === "a" ? P.an === "s" ? `Here they are ${vs(v)} and ${vs(w)}.` : `Here they are ${vs(v)} and ${vs(w)}. Look at where the arrows go.` : z === "s" ? P.an === "a" ? "Can you find a pair of numbers that makes them different?" : "Can you find a pair of numbers that makes them the same?" : P.an === "a" ? `Here they are both ${vs(v)}.` : "Try the same number twice, such as 4 and 4."]))), w:[SENT(`${ASW[P.an]}. ${P.why}`, { ans:true, gate:"any" })] });
    add("live", "Explore", "Change the numbers, and watch both of them.", liveS());
  }
  const lowF = s => s.charAt(0).toLowerCase() + s.slice(1);
  const wordX = (X, q) => { const z = inX(X, q), v = opZ(z), t = z.op === "+" ? `Start with ${IN(z.a)}, and put in ${IN(z.b)}. It ends at ` : `Start with ${IN(z.a)}, and take out ${IN(z.b)}. The arrow for ${IN(z.b)} turns round, and ends at `; return X.n ? `Inside the brackets: ${eqH(z.a, z.op, z.b, v)}. Then go to its opposite: <b>${IN(oppV(v))}</b>.` : `${t}<b>${IN(v)}</b>.`; };
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const q = S.q, sp = [], b = roomK(k); G.hits = []; G.H1 = null; ({ sgn:pSign, hear:pSign, opp:pSign, both:pSign, cnt:pSign, lett:pSign, add:pDuo, addm:pDuo, sub:pDuo, subm:pDuo, patt:pPatt, sto:pSto, wri:pSto, pair:pPair })[q.kind](sp, k, b); return sp; }
  const swH = () => G.wide && !G.card && [2, 3].includes(S.q.tab) ? G.u * 2.3 : 0;

  /* ---------------- tab 1: signs and their jobs ---------------- */
  /* L: [{ t words, j job, sp space both sides, mk 0..1 its job is shown, now it is being asked about }] */
  function exprS(sp, L, x, y, fs, b, o){
    o = o || {}; const u = G.u, W = L.map(z => txW(z.t, fs)), gp = z => z.sp ? fs * .34 : 0, w = L.reduce((a, z, i) => a + W[i] + 2 * gp(z), 0); let at = x - w / 2, n = 0; const tg = L.filter(z => z.j).length, P = [];
    L.forEach((z, i) => { at += gp(z); const c = at + W[i] / 2, J = z.j && JOB[z.j]; if(z.now) sp.push(rawS("nw", `<rect x="${f1(c - W[i] / 2 - fs * .13)}" y="${f1(y - fs * .82)}" width="${f1(W[i] + fs * .26)}" height="${f1(fs * 1.02)}" rx="${f1(fs * .16)}" fill="#fef9c3" stroke="#eab308" stroke-width="2.4"/>`, { z:1 }));
      sp.push(txS("e" + i, c, y, z.t, { fs, c:J && z.mk > 0 ? mixC(COL.ink, J.c, z.mk) : z.v != null ? colS(z.v) : COL.ink, fix:true, own:true, z:3, halo:false })); if(J) P.push({ c, J, mk:z.mk || 0, i:n++, z }); at += W[i] + gp(z); });
    /* the tags hang under their signs, on as many rows as they need */
    const f2 = Math.min(u * 1.02, b.w / 18), ends = [], h = f2 * 1.9; P.forEach(p => { const lb = o.lab ? o.lab(p.z) : p.J.t, wd = txW(lb, f2, "ui") + f2 * 1.1; p.lb = lb; p.w = wd; p.x = clamp(p.c, b.x + wd / 2, b.x + b.w - wd / 2); let r = 0; while(ends[r] != null && ends[r] > p.x - wd / 2 - u * .4) r++; ends[r] = p.x + wd / 2; p.r = r; });
    P.slice().reverse().forEach(p => { if(p.mk <= .01) return; const y1 = y + fs * .3, y2 = y + fs * .52 + u * .5 + p.r * (h + u * .55); sp.push(lnS("tl" + p.i, [p.c, y1], [lerp(p.c, p.x, .5), y2], p.J.c, { sw:2.2, z:1, o:p.mk }), rawS("tb" + p.i, `<rect x="${f1(p.x - p.w / 2)}" y="${f1(y2)}" width="${f1(p.w)}" height="${f1(h)}" rx="${f1(h * .42)}" fill="${p.J.f}" stroke="${p.J.c}" stroke-width="2.2"/>`, { z:2, o:p.mk }), txS("tt" + p.i, p.x, y2 + h * .5 + f2 * .35, p.lb, { fs:f2, c:p.J.c, cls:"ui", halo:false, fix:true, own:true, z:3, o:p.mk })); });
    return { P, tg, rows:ends.length, end:y + fs * .52 + u * .5 + ends.length * (h + u * .55) };
  }
  const exFs = (L, b) => { const u = G.u, w1 = L.reduce((a, z) => a + txW(z.t, 1) + (z.sp ? .68 : 0), 0); return Math.min(u * 3.4, b.w * .9 / w1); };
  function pSign(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), K = q.kind; if(G.card) return;
    const Q = L ? L.o || L.op ? L : Object.assign({}, L, { op:null }) : q, E = K === "lett" && !L ? [{ t:MINUS, j:"O" }, { t:"~x~" }] : K === "both" && !L ? [{ t:MINUS, j:"N" }, { t:vs(-q.a), v:q.a }] : tokZ(Q), sg = E.filter(z => z.j), fs = exFs(E, b), y = b.y + (L ? Math.min(b.h * .24, u * 5, Math.max(fs * .95, b.h - u * 14)) : Math.min(b.h * .24, u * 5)), tb = L ? Math.max(b.y + b.h * .5, exprS([], E, b.x + b.w / 2, y, fs, b).end + u * .2) : b.y + b.h * .5;
    const r = L ? [-10, 10] : R.r, F = roomZ({ x:b.x, y:tb, w:b.w, h:b.y + b.h - tb }, r, { til:false, rows:2, top:0 });
    sg.forEach((z, i) => { z.mk = L ? 1 : K === "sgn" ? rv(k, "s" + (i + 1)) : K === "opp" ? rv(k, "s" + (i + 1)) : K === "cnt" ? rv(k, "n1") : K === "hear" ? pg(k, "tags", .1 + i * .2, .5 + i * .2) : K === "lett" ? 1 : rv(k, "both"); z.now = !L && ["sgn", "opp"].includes(K) && isS(k, "s" + (i + 1)) && S.votes["s" + (i + 1)] == null; });
    if(K === "hear" && !L){ const o = rv(k, "wr"), w = `“${cap(readW(q))}”`, f = Math.min(u * 1.5, b.w * .94 / txW(w, 1, "ui")); sp.push(txS("hw", b.x + b.w / 2, y - u * lerp(-1, 3.2, o), w, { fs:f, c:COL.line, cls:"ui", fix:true, own:true })); if(o > 0) exprS(sp, E.map(z => Object.assign(z, {})), b.x + b.w / 2, y + u * 1.2, fs, b); }
    else exprS(sp, E, b.x + b.w / 2, y, fs, b, K === "both" && !L ? { lab:() => "negative, or the opposite of" } : null);
    const ln = L ? 1 : K === "sgn" || K === "cnt" || K === "hear" ? pg(k, "plan", 0, .4) : 1, arr = (key, v, row, o, lab) => arrZ(sp, key, F, 0, v, row, colS(v), Object.assign({ lab }, o));
    if(ln > .01) nlI(sp, "ln", F, { st:tickI(F), nb:stepI(F), o:ln, av:K === "lett" && !L ? [[q.x, `~x~ = ${vs(q.x)}`], [-q.x, `${MINUS}~x~ = ${vs(-q.x)}`, rv(k, "val")]] : K === "both" && !L ? [[q.a, vs(q.a), rv(k, "both")]] : K === "opp" && !L ? [[q.a, vs(q.a)], [-q.a, vs(-q.a), rv(k, "val")]] : [] });
    if(K === "lett" && !L || K === "opp" && !L){ const v = K === "lett" ? q.x : q.a, o = rv(k, "val"), f = isS(k, "thr") ? rv(k, "thr") : 0; sp.push(dotS("d0", F.P(v), colS(v), u * .34)); numChip(sp, "n0", F, v, K === "lett" ? `~x~ = ${vs(v)}` : vs(v), colS(v), filS(v)); if(o > 0){ archI(sp, "ar", F, v, o, COL.unk, Math.min(archRoom(F), u * 6)); numChip(sp, "n1", F, -v, K === "lett" ? `${MINUS}~x~ = ${vs(-v)}` : vs(-v), COL.ans, "#dcfce7", seg(o, .75, 1)); } if(f > 0) archI(sp, "a2", F, -v, f, COL.times, Math.min(archRoom(F), u * 3.6)); return; }
    if(K === "both" && !L){ const o = rv(k, "both"), n = -q.a; if(o > 0){ arrZ(sp, "a1", F, 0, q.a, 0, colS(q.a), { part:seg(o, 0, .4), lab:"negative " + n, lo:seg(o, .3, .4), fs:u * .95 }); if(o > .5){ sp.push(dotS("d5", F.P(n), COL.unk, u * .3)); archI(sp, "ar", F, n, seg(o, .5, 1), COL.unk, Math.min(archRoom(F), u * 6)); } numChip(sp, "n0", F, q.a, vs(q.a), COL.ans, "#dcfce7", seg(o, .3, .45)); } return; }
    const pl = L ? 1 : pg(k, "plan", .3, 1), a = Q.a, st = Q.o ? oppV(a) : a; if(pl <= 0) return;
    const w0 = Q.o ? "start here" : `start with ${vs(a)}`; if(Q.o){ sp.push(dotS("d0", F.P(a), colS(a), u * .3)); archI(sp, "ar", F, a, seg(pl, 0, .5), COL.unk, Math.min(archRoom(F), u * 6), { o:Q.op ? 1 - .72 * seg(pl, .5, .8) : .75 }); } if(st) arrZ(sp, "pa", F, 0, st, 0, colS(st), { part:seg(pl, Q.o ? .4 : 0, .6), lab:Q.o ? vs(st) : w0, lo:seg(pl, .5, .7), fs:u * .95 }); if(Q.op && Q.b) arrZ(sp, "pb", F, 0, Q.b, 1, colS(Q.b), { part:seg(pl, .5, .95), lab:`${Q.op === "+" ? "put in" : "take out"} ${vs(Q.b)}`, lo:seg(pl, .8, 1), fs:u * .95 });
  }
  /* a number on a pill where the line has its numbers */
  function numChip(sp, key, F, v, h, c, f, o, mv){ if(o != null && o <= .01) return; const fs = G.u * 1.18, p = sideI(F, v, h, fs, G.u * .85); if(mv) absI(F.P(1)[0] - F.P(0)[0]) < 1 ? p[1] += mv : p[0] += mv; sp.push(txS(key, p[0], p[1], h, { fs, c, bg:f, bc:c, fix:true, own:true, z:4, o:o == null ? 1 : o })); }

  /* ---------------- tabs 2 and 3: arrows and zero pairs ---------------- */
  /* how much of a sum has happened at time t, for ▶ Play it */
  function stageZ(q, t){ const T = S.set.pics !== "arr"; if(q.op === "+") return { a1:seg(t, 0, .2), b1:seg(t, .25, .5), ring:T ? seg(t, .55, .68) : 0, fin:seg(t, .75, 1) }; const n = shortZ(q); return { a1:seg(t, 0, .16), mark:n ? 0 : seg(t, .2, .35), zp:seg(t, .2, .52), tk:seg(t, .56, .86), fin:seg(t, .86, 1), turn:seg(t, .25, .7) }; }
  function topEq(sp, F, b, L){ rowT(sp, "eq", b.x + b.w / 2, F.top + G.u * .6, L, Math.min(G.u * 1.9, b.w * .92 / L.reduce((a, z) => a + txW(z[0], 1, z[3]) + .26, 0))); }
  function pDuo(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), K = q.kind, A = picA(), T = picT(), Q = L ? { a:L.a, op:L.op, b:L.b } : q, sub = Q.op === "-", r = opZ(Q), F = roomZ(b, L ? [-12, 12] : R.r, { arr:A, til:T, rows:L || sub && T ? 3 : 2, bot:swH() });
    let P = { a1:1 }, sh = 0; const ms = isS(k, "tem");
    if(L) P = stageZ(Q, L.t); else if(K === "add") P = { a1:pg(k, "one", 0, .85), b1:pg(k, "two", .1, .95), ring:IDX.zp == null ? 0 : rv(k, "zp"), fin:rv(k, "ans") };
    else if(K === "addm") P = { a1:pg(k, "one", 0, .85), b1:rv(k, "who"), ring:T ? pg(k, "chk", 0, .4) * (sgZ(q.a) !== sgZ(q.b) ? 1 : 0) : 0, fin:T ? pg(k, "chk", .45, 1) : seg(rv(k, "who"), .8, 1) };
    else if(K === "sub") P = T ? { a1:pg(k, "one", 0, .85), mark:rv(k, "have"), zp:IDX.zp == null ? 0 : rv(k, "zp"), tk:seg(rv(k, "out"), 0, .8), fin:seg(rv(k, "out"), .78, 1) } : { a1:pg(k, "one", 0, .85), turn:rv(k, "go"), fin:rv(k, "out") };
    else P = T ? { a1:pg(k, "one", 0, .85), zp:pg(k, "chk", .02, .42), mark:shortZ(q) ? 0 : pg(k, "chk", 0, .3), tk:pg(k, "chk", .48, .86), fin:pg(k, "chk", .86, 1) } : { a1:pg(k, "one", 0, .85), turn:pg(k, "chk", 0, .85), fin:pg(k, "chk", .85, 1) };
    if(!T && sub && P.zp == null) P.zp = 0;
    const tgo = (K === "addm" || K === "subm") && !L ? pg(k, "aim", .2, .9) : 0; nlI(sp, "ln", F, { st:tickI(F), nb:stepI(F), av:P.fin > 0 ? [[r, vs(r), P.fin]] : tgo > 0 ? [[r, vs(r), tgo]] : [] }); if(G.card) return;
    const trn = K === "sub" && IDX.trn != null && k >= IDX.trn && !L && !ms, tv = trn ? rv(k, "trn") : 0, miss = K === "addm" || K === "subm";
    /* the arrows on their own, for a subtraction: one for the start, and one that turns round */
    if(sub && A && (trn || !T)){
      const t = trn ? tv : P.turn || 0, on = trn ? 1 : K === "sub" ? k >= IDX.go ? 1 : 0 : K === "subm" && !L ? isS(k, "chk") || k > IDX.chk ? 1 : 0 : P.a1 >= 1 ? 1 : 0;
      arrZ(sp, "aa", F, 0, Q.a, 0, colS(Q.a), { part:P.a1 == null ? 1 : P.a1, lab:vs(Q.a), lo:seg(P.a1 == null ? 1 : P.a1, .6, 1) });
      const gl = absI(Q.b) * F.s > txW(`+ ${numB(Q.b)}`, u * 1.05) + u * .3 ? `+ ${numB(Q.b)}` : ""; if(on && t < 1) { arrZ(sp, "gb", F, Q.a, Q.a + Q.b, 1, colS(Q.b), { lab:t > 0 ? gl : `+ ${numB(Q.b)}`, dash:"6 5", o:.55 }); if(t > 0) turnZ(sp, "tb", F, Q.a, Q.b, t, 1, { room:u * 3.4 }); } else if(on){ arrZ(sp, "gb", F, Q.a, Q.a + Q.b, 1, colS(Q.b), { lab:gl, dash:"6 5", o:.4, drop:false }); arrZ(sp, "ab", F, Q.a, r, 1, colS(-Q.b), { lab:`${MINUS} ${numB(Q.b)}` }); }
    }
    duoS(sp, F, Q, Object.assign({}, P, { arr:A && !(sub && (trn || !T)) && !(miss && K === "subm" && !L && k <= IDX.who), til:T, cap:true }));
    if(miss && !L){
      if(K === "subm" && A && k <= IDX.who && T){ arrZ(sp, "aa", F, 0, Q.a, 0, colS(Q.a), { part:P.a1, lab:vs(Q.a), lo:seg(P.a1, .6, 1) }); }
      const f = pg(k, "aim", .2, .9) * (1 - P.fin); if(f > 0){ const p = F.P(r), h = vs(r); sp.push(dotS("tg", p, COL.unk, u * .36, { o:f, z:4 })); const s = sideI(F, r, h, u * 1.28, u * .72); sp.push(txS("tgn", s[0], s[1], h, { fs:u * 1.28, c:COL.unk, bg:"#fce7f3", bc:COL.unk, fix:true, own:true, z:4, o:f })); }
      if(K === "subm" && k >= IDX.aim && k <= IDX.who && A){ const o = pg(k, "aim", .4, 1); arrZ(sp, "mv", F, Q.a, r, 1, COL.unk, { lab:`${absI(Q.b)} ${r > Q.a ? "more" : "less"}`, part:o, lo:seg(o, .7, 1), dash:"7 5", fs:u * .95 }); }
    }
    const bk = miss && !L ? rv(k, "who") : 1, E = [[vs(Q.a), colS(Q.a)], [OPS(Q.op), COL.ink], [bk > .5 ? numB(Q.b) : "?", bk > .5 ? colS(Q.b) : COL.unk]]; if(trn && tv > .6) E.push(["=", COL.ink, 1], [vs(Q.a), colS(Q.a)], ["+", COL.ink], [numB(-Q.b), colS(-Q.b)]);
    E.push(["=", COL.ink, miss && !L ? 1 : lerp(.25, 1, P.fin)], [miss && !L || P.fin > .3 ? vs(r) : "?", miss && !L || P.fin > .3 ? COL.ans : COL.soft]); topEq(sp, F, b, E);
    if(L){ const h0 = F.P(L.a, A ? F.ay(0) : -u * 1.5), h1 = F.P(r); G.H1 = { F, two:[{ i:0, d:h0 }, { i:1, d:h1 }] }; if(!A && P.fin >= 1){ sp.push(lnS("h0s", F.P(L.a), h0, colS(L.a), { sw:2.2, z:2 })); if(G.wide) sp.push(txS("h0t", h0[0], h0[1] - u * .9, `start with ${vs(L.a)}`, { fs:u * .95, c:colS(L.a), cls:"ui", fix:true, own:true, z:4 })); } if(P.fin >= 1) sp.push(hdlS("h0", h0, colS(L.a), u * .5), hdlS("h1", h1, COL.live, u * .56)); }
  }
  /* rows of take-aways: 5 − 2, 5 − 1, 5 − 0, 5 − (−1) … */
  function pPatt(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L){ pDuo(sp, k, b); return; } if(G.card) return;
    const a = q.a, tw = Math.max(...R.B.map(x => txW(`${vs(a)} ${MINUS} ${numB(x)} = ${vs(a - x)}`, u * 1.24))) + u * 1.2, b2 = { x:b.x + tw, y:b.y, w:b.w - tw, h:b.h }, rh = Math.min(u * 2.7, (b.h - u * 4.4) / 6), yT = b.y + (b.h - rh * 6 - u * 3) / 2 + rh * .5, yA = yT + rh * 5.5 + u * .9, F = lineI(b2, R.r, 1, { fy:(yA - b2.y) / b2.h });
    nlI(sp, "ln", F, { st:tickI(F), nb:stepI(F), av:[[a, vs(a)]] }); sp.push(lnS("al", [F.P(a)[0], yT - rh * .5], [F.P(a)[0], yA], COL.start, { sw:2, dash:"4 5", z:0, o:.6 })); numChip(sp, "na", F, a, vs(a), COL.start, "#dbeafe");
    R.B.forEach((x, i) => {
      const o = i < 3 ? pg(k, "up", i * .22, i * .22 + .45) : i === 3 ? k >= IDX.x1 ? 1 : 0 : k >= IDX.x3 ? 1 : 0; if(o <= .01) return; const an = i < 3 ? o : i === 3 ? rv(k, "x1") : seg(rv(k, "x3"), i === 4 ? 0 : .5, i === 4 ? .5 : 1), y = yT + i * rh, off = y - F.Z[1], v = a - x, hi = isS(k, "sm") && i >= 3;
      const L2 = [[vs(a), colS(a)], [MINUS, COL.ink], [numB(x), x ? colS(x) : COL.ink], ["=", COL.ink], [an > .4 ? vs(v) : "?", an > .4 ? COL.ans : COL.unk]], fs = u * 1.24, w = L2.reduce((s, z) => s + txW(z[0], fs) + fs * .26, 0); rowT(sp, "r" + i, b.x + tw - u * .9 - w / 2, y + fs * .34, L2, fs, { o });
      if(an > 0) if(x) arrZ(sp, "v" + i, F, a, v, [off], colS(-x), { part:an, sw:hi ? u * .36 : 0, drop:false }); else sp.push(dotS("v" + i, F.P(a, off), COL.ink, u * .28, { o:an }));
    });
  }

  /* ---------------- tab 4: a story on the line ---------------- */
  function boxS(sp, key, x, y, w, h, t, v, c, f, o){ const u = G.u; sp.push(rawS(key, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .5)}" fill="${f}" stroke="${c}" stroke-width="2.2"/>`, { z:1, o }), txS(key + "h", x + w / 2, y + u * 1.08, t, { fs:Math.min(u * .84, w / txW(t, 1, "ui") * .92), c:COL.muted, cls:"ui", halo:false, fix:true, own:true, o }), txS(key + "v", x + w / 2, y + h - u * .62, v, { fs:Math.min(u * 1.2, w / Math.max(1, txW(v, 1)) * .9), c, halo:false, fix:true, own:true, o })); }
  function pSto(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), M = L ? { c:L.c, m:"end", s:L.s, d:L.e - L.s, e:L.e } : R.M, { c, m, s, d, e } = M, C = CTX[c], gap = m === "gap", up = S.set.line !== "flat", wr = q.kind === "wri"; if(G.card) return;
    const an = L ? 1 : rv(k, "ans"), bx = L ? 1 : wr ? rv(k, "pick") : rv(k, "what"), sn = L ? 1 : wr ? 1 : rv(k, "fit"), hB = u * 3, top = hB + u * 2.7, bl = { x:b.x, y:b.y + top, w:b.w, h:b.h - top }, F = lineI(bl, L ? SRNG[c] : R.r, up ? 0 : 1, { fx:.56, fy:.6 }), st = tickI(F), nb = stepI(F), t_ = x => plain(C.ft(x)), ch = v => !v ? c === "bank" ? "$0" : "0" : c === "bank" ? (v > 0 ? "+" : MINUS) + "$" + absI(v) : `${v > 0 ? "+" : MINUS}${absI(v)}`;
    /* the three parts of the story */
    const T = gap ? [...({ temp:["Warmer", "Colder"], bank:["Greater", "Lesser"] }[c] || ["Higher", "Lower"]), "How far apart?"] : ["Start", "Change", "End"], V = gap ? [t_(s), t_(e), String(absI(d))] : [t_(s), ch(d), t_(e)], miss = gap ? 2 : m === "end" ? 2 : m === "chg" ? 1 : 0, w = Math.min(u * 8.6, (b.w - u * 1.6) / 3), x0 = b.x + (b.w - 3 * w - u * 1.2) / 2;
    if(bx > .01) T.forEach((t, i) => { const ms = i === miss && an < .7; boxS(sp, "b" + i, x0 + i * (w + u * .6), b.y, w, hB, t, ms ? "?" : V[i], ms ? COL.unk : i === miss ? COL.ans : i === 1 && !gap ? colS(d) : COL.line, ms ? "#fdf2f8" : i === miss ? "#dcfce7" : "#f8fafc", bx); });
    if(sn > .01){ const Z = L ? [s, d < 0 ? "-" : "+", absI(d), null] : R.sen, [x, op, y, z] = Z, f = an > .7 ? R.v : null, sh = (v, br) => v == null ? L ? vs(e) : f == null ? "?" : br ? numB(f) : vs(f) : br ? numB(v) : vs(v), cl = v => v == null ? an > .7 ? COL.ans : COL.unk : COL.ink; rowT(sp, "eq", b.x + b.w / 2, b.y + hB + u * 1.95, [[sh(x), cl(x)], [OPS(op), COL.ink], [sh(y, true), cl(y)], ["=", COL.ink], [sh(z), cl(z)]], u * 1.55, { o:sn }); }
    if(!L && wr && bx <= .01) return;
    const v0 = m === "sta" ? e : s; placeS(sp, c, F, gap ? c === "temp" ? null : 0 : c === "temp" ? lerp(v0, e, seg(an, 0, .8)) : c === "bank" ? an > .5 ? e : v0 : e, 1); const kS = L || m !== "sta", kE = L || m === "chg" || gap || m === "sta", av = []; const gp = absI(s - e) * F.s, nd = up ? u * 1.95 : u * .7 + (txW(t_(s), u * 1.18) + txW(t_(e), u * 1.18)) / 2, ap = gp > 0 && gp < nd ? (nd - gp) / 2 : 0, sd = v => v === Math.max(s, e) ? 1 : -1; if(kS || an > .7) av.push([s + sd(s) * ap / F.s, C.ft(s)]); if(kE || an > .7) av.push([e + sd(e) * ap / F.s, C.ft(e)]); nlI(sp, "ln", F, { st, nb, av });
    /* two numbers next to each other on the line: their labels move apart (ap) */
    const off = -u * (AO(c) + (up ? .35 : .9)), pt = (key, v, c1, f1_, o) => { const mv = sd(v) * (up ? -1 : 1) * ap; sp.push(dotS("d" + key, F.P(v), c1, u * .34, { o })); numChip(sp, "n" + key, F, v, C.ft(v), c1, f1_, o, mv); };
    const aO = m === "end" ? seg(an, .7, 1) : 1, sO = m === "sta" ? seg(an, .7, 1) : 1; if(sO > 0) pt("s", s, m === "sta" ? COL.ans : COL.start, m === "sta" ? "#dcfce7" : "#dbeafe", sO); if(aO > 0) pt("e", e, m === "end" ? COL.ans : COL.step, m === "end" ? "#dcfce7" : "#ffedd5", aO);
    if(gap){ if(an > 0) spanI(sp, "sp", F, e, s, off - u * .6, COL.times, String(absI(d)), { part:seg(an, 0, .85), lo:seg(an, .7, 1) }); }
    else if(an > 0 && d){ const bk = m === "sta", p0 = F.P(bk ? e : s, off), p1 = F.P(lerp(bk ? e : s, bk ? s : e, seg(an, 0, .8)), off), cl = colS(d); sp.push(bk ? linS("mv", an >= .99 ? F.P(s, off) : p0, an >= .99 ? F.P(e, off) : p1, an >= .99 ? cl : COL.soft, { sw:Math.max(3.4, u * .28), dash:an >= .99 ? "" : "7 5", z:3 }) : linS("mv", p0, p1, cl, { sw:Math.max(3.4, u * .28), z:3 })); const z = sideI(F, (s + e) / 2, ch(d), u * 1.1, off - u * .45, "ui"); sp.push(txS("mvt", z[0], z[1], ch(d), { fs:u * 1.1, c:cl, bg:c === "lift" ? "#ffffff" : null, cls:"ui", fix:true, own:true, z:4, o:seg(an, .6, .9) })); }
    if(L){ const h0 = F.P(L.s), h1 = F.P(L.e); G.H1 = { F, two:[{ i:0, d:h0 }, { i:1, d:h1 }] }; sp.push(hdlS("h0", h0, COL.start, u * .5), hdlS("h1", h1, COL.ans, u * .5)); }
  }
  const SRNG = { temp:[-15, 15], sea:[-15, 15], lift:[-6, 10], bank:[-20, 20] };

  /* ---------------- tab 5: two expressions, one under the other ---------------- */
  function oneX(sp, key, F, X, q, p, fin){
    const u = G.u, z = inX(X, q), v = opZ(z), tail = fin, a1 = seg(p, 0, .3), t2 = seg(p, .32, X.n ? .62 : .8), rf = X.n ? seg(p, .66, .95) : seg(p, .8, 1), r = X.n ? oppV(v) : v, dm = X.n ? 1 - .45 * rf : 1;
    arrZ(sp, key + "a", F, 0, z.a, 0, colS(z.a), { part:a1, lab:vs(z.a), lo:seg(a1, .6, 1), o:dm });
    if(z.op === "+") arrZ(sp, key + "b", F, z.a, v, 1, colS(z.b), { part:t2, lab:vs(z.b), lo:seg(t2, .6, 1), o:dm }); else if(t2 > 0 && t2 < 1) turnZ(sp, key + "b", F, z.a, z.b, t2, 1, { room:u * 2 }); else if(t2 >= 1) arrZ(sp, key + "b", F, z.a, v, 1, colS(-z.b), { lab:vs(-z.b), o:dm });
    if(X.n && rf > 0 && v) archI(sp, key + "r", F, v, rf, COL.unk, Math.min(archRoom(F), u * 4.6)); if(rf > 0){ const o = X.n ? seg(rf, .8, 1) : rf; sp.push(dotS(key + "d", F.P(r), COL.ans, u * .36, { z:4, o })); numChip(sp, key + "n", F, r, vs(r), COL.ans, "#dcfce7", o); }
    return { r, o:X.n ? seg(rf, .8, 1) : rf };
  }
  function pPair(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), Q = L ? { a:L.a, b:L.b } : q, P = L ? PR[L.i] : R.P; if(G.card) return; const h = b.h / 2, win = L ? [-18, 18] : R.r, p1 = L ? 1 : pg(k, "one", 0, 1), p2 = L ? 1 : pg(k, "two", 0, 1);
    P.e.forEach((X, i) => { const p = i ? p2 : p1, bh = { x:b.x, y:b.y + i * h, w:b.w, h:h - u * .3 }, F = roomZ(bh, win, { til:false, rows:2, top:u * 2 }), r = vX(X, Q), av = p >= 1 ? [[r, vs(r)]] : []; nlI(sp, "l" + i, F, { st:tickI(F), nb:stepI(F), av }); const E = oneX(sp, "x" + i, F, X, Q, p), eq = tX(X, Q); rowT(sp, "q" + i, b.x + b.w / 2, bh.y + u * 1.45, [[eq, COL.ink], ["=", COL.ink, E.o], [vs(r), COL.ans, E.o]], u * 1.5); });
    sp.push(lnS("mid", [b.x, b.y + h - u * .1], [b.x + b.w, b.y + h - u * .1], "#e2e8f0", { sw:2, z:0 }));
  }
  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, big = h => `<span class="eqn">${h}</span>`, or = `<span class="vs">and</span>`;
    if(K === "sgn") return { t:"What does each sign say?", s:"One job each", slot:big(exH(q)), note:"Some signs belong to a number. Some say what to do." };
    if(K === "hear") return { t:"Write what you hear", s:"One sign for each word", slot:T(`“${cap(readW(q))}”`), note:"How do we write it?" };
    if(K === "opp") return { t:"What does each sign say?", s:"A sign in front of brackets", slot:big(exH(q)), note:"There is nothing in front of the first sign." };
    if(K === "both") return { t:"Two ways to read it", s:"One sign", slot:big(IN(q.a)), note:`How can we read this number? Is there more than one way?` };
    if(K === "cnt") return { t:"Count the jobs", s:`${cap(wN(R.J.length))} signs`, slot:big(exH(q)), note:`How many of the signs ${JW[q.w]}?` };
    if(K === "lett") return { t:"A sign and a letter", s:"What does it say?", slot:big(`${MINUS}<i class="lv">x</i>`), note:`Is this always a negative number?` };
    if(K === "add") return { t:"Put it in", s:"Adding", slot:big(eqH(q.a, "+", q.b)), note:"Will the answer be positive or negative? Decide first." };
    if(K === "addm") return { t:"What was put in?", s:"One number is missing", slot:big(senH([q.a, "+", null, q.r])), note:"What goes in the box?" };
    if(K === "sub") return { t:"Take it out", s:"Subtracting", slot:big(eqH(q.a, "-", q.b)), note:`Will the answer be more than ${IN(q.a)}, or less? Decide first.` };
    if(K === "patt") return { t:"Follow the pattern", s:"Take out 1 less each time", slot:`<div class="pat">${[2, 1, 0].map(x => `<span>${eqH(q.a, "-", x, q.a - x)}</span>`).join("")}<span>${eqH(q.a, "-", -1)} = ?</span></div>`, note:"What comes next?" };
    if(K === "subm") return { t:"What was taken out?", s:"One number is missing", slot:big(senH([q.a, "-", null, q.r])), note:"What goes in the box?" };
    if(K === "sto") return { t:R.C.t, s:"From a story to a number sentence", slot:T(`${R.say}<br>${R.ask}`), note:"Don’t work it out yet. How would you write it?" };
    if(K === "wri") return { t:"Which story fits?", s:"From a number sentence to a story", slot:big(senH(R.sen)), note:"What could this be about?" };
    const [X, Y] = R.P.e; return { t:"Same or different?", s:"Two that look alike", slot:big(q.let ? `${lX(X)}${or}${lX(Y)}` : `${hX(X, q)}${or}${hX(Y, q)}`), note:q.let ? `<i class="lv">a</i> and <i class="lv">b</i> are any positive whole numbers. We’ll try ${q.a} and ${q.b} first.` : "Will the answers be the same?" };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const DUO = ["add", "addm", "sub", "subm", "patt"], SGN = ["sgn", "hear", "opp", "both", "cnt", "lett"], STY = ["sto", "wri"], kin = () => { const K = S.q.kind; return DUO.includes(K) ? "duo" : SGN.includes(K) ? "sgn" : STY.includes(K) ? "sto" : "pair"; };
  function firstLive(){
    const q = S.q, k = kin(), c7 = v => clamp(v, -6, 6);
    if(k === "sgn") return q.kind === "both" ? { o:0, a:q.a, op:"-", b:3, ch:null } : { o:q.o || (q.kind === "lett" ? 1 : 0), a:q.kind === "lett" ? q.x : q.a, op:q.op || null, b:q.b || -3, ch:null };
    if(k === "duo"){ let a = c7(q.a), b = c7(q.kind === "patt" ? -3 : q.b); if(absI(q.a) > 6 || absI(q.b || 0) > 6){ a = sgZ(q.a) * 5; b = sgZ(q.b) * 3; } return { a, op:q.op || "-", b, t:1, ch:null }; }
    if(k === "sto"){ const M = S.R.M, [lo, hi] = SRNG[M.c]; let s = clamp(M.s, lo, hi), e = clamp(M.e, lo, hi); if(s === e) e = s + (s < hi ? 1 : -1); return { c:M.c, s, e, ch:null }; }
    let a = Math.min(q.a, 9), b = Math.min(q.b, 9); if(a === b && q.a !== q.b) q.a > q.b ? b-- : a--; return { i:q.i, a, b, tr:[[a, b]], ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const rN = (lo, hi) => { let v; do v = rnd(lo, hi); while(!v); return v; };
  const CH = {
    sgn:[() => { const a = rN(-9, 9), b = rN(-9, 9), op = pick(["+", "-"]), W = { o:0, a, op, b }; return { h:`Make it say “${readW(W)}”.`, ok:L => !L.o && L.a === a && L.b === b && L.op === op }; }, () => { const a = -rnd(2, 9); return { h:`Make it say “${readW({ o:1, a })}”.`, ok:L => !!L.o && !L.op && L.a === a }; }, () => ({ h:`Use exactly 3 minus signs, with only one that says subtract.`, ok:L => { const J = signsZ(L); return J.filter(z => z.t === MINUS).length === 3 && J.filter(z => z.j === "S").length === 1; } }), () => ({ h:"Use 4 minus signs. Can you say it aloud?", ok:L => signsZ(L).filter(z => z.t === MINUS).length === 4 }), () => ({ h:"Use 2 minus signs that are both part of a number.", ok:L => signsZ(L).filter(z => z.j === "N").length === 2 })],
    duo:[() => { const r = -rnd(1, 5); return { h:`Make ${IN(r)} by putting a positive number and a negative number together.`, ok:L => L.op === "+" && L.a * L.b < 0 && opZ(L) === r }; }, () => { const n = rnd(2, 5), t = picT(); return { h:t ? `Use exactly ${n} zero pairs.` : `Put two numbers together so that exactly ${n} steps are undone.`, ok:L => L.op === "+" ? L.a * L.b < 0 && Math.min(absI(L.a), absI(L.b)) === n : t && shortZ(L) === n }; }, () => ({ h:"Take something out, so that the answer is more than you started with.", ok:L => L.op === "-" && L.b < 0 }), () => ({ h:"Put something in, so that the answer is less than you started with.", ok:L => L.op === "+" && L.b < 0 }), () => ({ h:"Start below zero, take something out, and end above zero.", ok:L => L.op === "-" && L.a < 0 && opZ(L) > 0 }), () => { const b = rnd(3, 6), r = -rnd(b + 1, b + 5); return { h:`Take out ${b}, and end at ${IN(r)}.`, ok:L => L.op === "-" && L.b === b && opZ(L) === r }; }, () => ({ h:"Take something out, and have nothing left.", ok:L => L.op === "-" && opZ(L) === 0 })],
    sto:[L => { const d = rnd(5, 9); return { h:`Start below zero and end above it, with a rise of ${d}.`, ok:L => L.s < 0 && L.e > 0 && L.e - L.s === d }; }, L => { const d = rnd(3, 6), e = -rnd(1, 3); return { h:`End at ${IN(e)} after going down ${d}.`, ok:L => L.e === e && L.s - L.e === d }; }, () => ({ h:"Start and end the same distance from zero, on different sides.", ok:L => L.s === -L.e && L.s !== 0 }), () => ({ h:"Go up, but end below zero.", ok:L => L.e > L.s && L.e < 0 }), () => { const d = rnd(4, 8); return { h:`Go down ${d}, and end at zero.`, ok:L => L.e === 0 && L.s === d }; }]
  };
  const okCh = (c, L) => !!(c && c.ok(L));
  function newChal(L){ for(let i = 0; i < 60; i++){ const c = pick(CH[kin()])(L); if(!okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }

  /* ---------------- the cards ---------------- */
  const opW = op => op === "+" ? "Add" : "Subtract", segB = (act, L, on) => `<div class="segB">${L.map(([v, t]) => `<button type="button" class="ovChip${v === on ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join("")}</div>`;
  function liveCard(){
    const L = needLive(), k = kin(), c = L.ch, done = okCh(c, L);
    if(k === "sgn"){
      const Q = L.op ? L : { o:L.o, a:L.a }, v = !L.op ? L.o ? oppV(L.a) : L.a : null;
      return `<div class="sayQ">“${cap(readW(Q))}”</div>${stepr("sa", "First number", IN(L.a), L.a <= -9, L.a >= 9)}${tog("shoo", L.o, `${MINUS}(…) in front`)}${segB("op", [["0", "Nothing"], ["+", "+"], ["-", MINUS]], L.op || "0")}${L.op ? stepr("sb", "Second number", IN(L.b), L.b <= -9, L.b >= 9) : ""}${v == null ? "" : vsay(L.o ? `The opposite of ${IN(L.a)} is ${IN(v)}.` : `Only a number: ${IN(v)}.`, "ask")}${chalB(L, c && c.h, done)}`;
    }
    if(k === "duo"){
      const r = opZ(L), sub = L.op === "-", n = sub ? shortZ(L) : L.a * L.b < 0 ? Math.min(absI(L.a), absI(L.b)) : 0;
      return `<div class="bigN">${eqH(L.a, L.op, L.b, r)}</div>${segB("op", [["+", "Put in"], ["-", "Take out"]], L.op)}${stepr("sa", "Start with", IN(L.a), limD(L, "a", -1), limD(L, "a", 1))}${stepr("sb", sub ? "Take out" : "Put in", IN(L.b), limD(L, "b", -1), limD(L, "b", 1))}${vsay(sub ? `The same as ${eqH(L.a, "+", -L.b)}.${picT() ? n ? ` Zero pairs: ${n}.` : " No zero pairs needed." : ""}` : `${n ? picT() ? `Zero pairs: ${n}.` : `${n} ${n === 1 ? "step is" : "steps are"} undone.` : picT() ? "No zero pairs." : "Both go the same way."}${L.b < 0 ? ` The same as ${eqH(L.a, "-", -L.b)}.` : ""}`, "ask")}<div class="ovBtns">${chip("play", 1, "▶ Play it", " go")}</div>${chalB(L, c && c.h, done)}`;
    }
    if(k === "sto"){
      const M = { c:L.c, m:"end", s:L.s, d:L.e - L.s, e:L.e, w:S.q.w || "Ana", w2:"Ben" }, d = M.d, [lo, hi] = SRNG[L.c], Z = STO[L.c];
      return `${segB("ctx", [["temp", "°C"], ["sea", "Sea"], ["lift", "Lift"], ["bank", "$"]], L.c)}<div class="stm">${d ? Z.end(M)[0] : "Nothing changes yet. Move the start or the end."}</div>${stepr("ss", `<b class="cStart">Start</b>`, IN(L.s), L.s <= lo, L.s >= hi)}${stepr("se", `<b class="cG">End</b>`, IN(L.e), L.e <= lo, L.e >= hi)}${d ? vsay(`${eqH(L.s, d > 0 ? "+" : "-", absI(d), L.e)}<br>Change = end ${MINUS} start: ${eqH(L.e, "-", L.s, d)}`, "ask") : ""}${chalB(L, c && c.h, done)}`;
    }
    const P = PR[L.i], [v, w] = P.e.map(X => vX(X, L)), sm = v === w, yes = L.tr.filter(z => P.e.map(X => vX(X, { a:z[0], b:z[1] })).reduce((a, b) => a === b)).length, no = L.tr.length - yes;
    return `<div class="bigN pr">${lX(P.e[0])}<small>and</small>${lX(P.e[1])}</div><div class="ovBtns nav">${chip("pr", -1, "◂ Another pair")}${chip("pr", 1, "▸")}</div>${stepr("sa", `<i class="lv">a</i>`, vs(L.a), L.a <= 1, L.a >= 9)}${stepr("sb", `<i class="lv">b</i>`, vs(L.b), L.b <= 1, L.b >= 9)}${vsay(`${vs(v)} and ${vs(w)}: <b>${sm ? "the same" : "different"}</b>`, sm ? "good" : "bad")}<div class="tryL">Tried: ${L.tr.length}. The same: ${yes}. Different: ${no}.</div>`;
  }
  function limD(L, k, d){ const v = stepD(L[k], d); return absI(v) > 6; }
  const stepD = (v, d) => v + d === 0 ? 2 * d + v : v + d;   // the two numbers of a sum are never 0 here

  /* ---------------- hands on the board ---------------- */
  const tipH = p => { const Z = G.H1; if(!Z || !Z.two) return null; return Z.two.map(h => ({ h, d:dist(p, h.d) })).filter(x => x.d < Math.max(G.u * 1.7, 26)).sort((a, b) => a.d - b.d || b.h.i - a.h.i).map(x => x.h)[0] || null; };
  function handDown(p){ if(!liveOn() || S.go) return false; const h = tipH(p), L = needLive(); if(!h) return false; const v = G.H1.F.V(p), k = kin(); S.drag = { i:h.i, dv:(k === "sto" ? h.i ? L.e : L.s : h.i ? opZ(L) : L.a) - v }; return true; }
  function handMove(p){
    const D = S.drag, Z = G.H1; if(!D || !Z) return; const L = needLive(), v = Math.round(Z.F.V(p) + D.dv), k = kin();
    if(k === "sto"){ const [lo, hi] = SRNG[L.c]; L[D.i ? "e" : "s"] = clamp(v, lo, hi); return; }
    if(k !== "duo") return; if(!D.i){ if(v) L.a = clamp(v, -6, 6); return; } const b = L.op === "+" ? v - L.a : L.a - v; if(b) L.b = clamp(b, -6, 6);
  }
  function handUp(){}
  function handOver(p){ return liveOn() && tipH(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn() || S.go) return; const L = needLive(), d = +v, k = kin();
    if(act === "op"){ L.op = v === "0" ? null : v; } else if(act === "shoo") L.o = L.o ? 0 : 1;
    else if(act === "sa" || act === "sb"){ const q = act[1]; if(k === "pair"){ L[q] = clamp(L[q] + d, 1, 9); noteP(L); } else if(k === "sgn") L[q] = clamp(stepD(L[q], d), -9, 9); else L[q] = clamp(stepD(L[q], d), -6, 6); }
    else if(act === "ss" || act === "se"){ const [lo, hi] = SRNG[L.c]; L[act[1]] = clamp(L[act[1]] + d, lo, hi); }
    else if(act === "ctx"){ L.c = v; const [lo, hi] = SRNG[v]; L.s = clamp(L.s, lo, hi); L.e = clamp(L.e, lo, hi); L.ch = null; }
    else if(act === "pr"){ L.i = (L.i + d + PR.length) % PR.length; L.tr = [[L.a, L.b]]; }
    else if(act === "play"){ L.t = 0; goLive({ t:1 }, L.op === "+" ? 3800 : 5200, () => { L.t = 1; draw(); }); return; }
    else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  function noteP(L){ if(!L.tr.some(z => z[0] === L.a && z[1] === L.b)) L.tr.push([L.a, L.b]); }
  function dynText(){ return null; }

  /* ---------------- which pictures: a switch on the board ---------------- */
  const PICS = [["both", "Both"], ["arr", "Arrows"], ["til", "Zero pairs"]], sw = document.createElement("div");
  sw.className = "picSw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Pictures"); sw.innerHTML = PICS.map(([v, t]) => `<button type="button" data-p="${v}">${t}</button>`).join("");
  /* a step that the other picture hasn't got: the step there that does the same work */
  const SAME = { have:["go"], zp:["go", "two"], go:["have"], trn:["out"], chk:["who"] };
  function setPics(v){ if(v === S.set.pics) return; S.set.pics = v; delete urlKeep.pics; save(); $("picSel").value = v; const L = S.live, was = curId(); rework(); if(was !== "live" && IDX[was] == null){ const to = (was === "go" && S.votes.zp != null ? ["zp"] : []).concat(SAME[was] || []).find(i => IDX[i] != null); if(to){ S.step = IDX[to]; draw(); } } if(was === "live" && L){ S.live = Object.assign({}, L, { key:qKey }); draw(); } }
  sw.addEventListener("pointerdown", e => e.stopPropagation());
  sw.addEventListener("click", e => { const b = e.target.closest("[data-p]"); if(b){ e.stopPropagation(); setPics(b.dataset.p); } });
  function onDraw(){ const on = G.wide && S.q && [2, 3].includes(S.q.tab) && S.step > 0 && !(S.q.kind === "patt" && curId() !== "live"); sw.hidden = !on; sw.dataset.on = S.set.pics; if(on) sw.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.p === S.set.pics))); }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AO(){ return AO; },
      get ASW(){ return ASW; },
      get BOX(){ return BOX; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DUO(){ return DUO; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get ICON(){ return ICON; },
      get IDX(){ return IDX; },
      get IN(){ return IN; },
      get JOB(){ return JOB; },
      get JW(){ return JW; },
      get JW1(){ return JW1; },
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
      get NTH(){ return NTH; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPS(){ return OPS; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PICS(){ return PICS; },
      get PN(){ return PN; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SAME(){ return SAME; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGN(){ return SGN; },
      get SQ(){ return SQ; },
      get SRNG(){ return SRNG; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STEPS_I(){ return STEPS_I; },
      get STO(){ return STO; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STY(){ return STY; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WR(){ return WR; },
      get Yes(){ return Yes; },
      get absI(){ return absI; },
      get absR(){ return absR; },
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
      get bal(){ return bal; },
      get barP(){ return barP; },
      get bigT(){ return bigT; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxS(){ return boxS; },
      get buildSteps(){ return buildSteps; },
      get cN(){ return cN; },
      get calledBack(){ return calledBack; },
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
      get colS(){ return colS; },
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
      get eqH(){ return eqH; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exFs(){ return exFs; },
      get exH(){ return exH; },
      get exT(){ return exT; },
      get exact(){ return exact; },
      get exprS(){ return exprS; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farZ(){ return farZ; },
      get filS(){ return filS; },
      get firstLive(){ return firstLive; },
      get flr(){ return flr; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get grows(){ return grows; },
      get hX(){ return hX; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get haveZ(){ return haveZ; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hgt(){ return hgt; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopsI(){ return hopsI; },
      get idAt(){ return idAt; },
      get inX(){ return inX; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get jobQ(){ return jobQ; },
      get jobW(){ return jobW; },
      get kin(){ return kin; },
      get kindOf(){ return kindOf; },
      get kindT(){ return kindT; },
      get lX(){ return lX; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get limD(){ return limD; },
      get linS(){ return linS; },
      get lineI(){ return lineI; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get lnS(){ return lnS; },
      get lowF(){ return lowF; },
      get ltgt(){ return ltgt; },
      get lw(){ return lw; },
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
      get mk5(){ return mk5; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nT(){ return nT; },
      get nbT(){ return nbT; },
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
      get nnT(){ return nnT; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get noteP(){ return noteP; },
      get numB(){ return numB; },
      get numChip(){ return numChip; },
      get numV(){ return numV; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get oneX(){ return oneX; },
      get opW(){ return opW; },
      get opZ(){ return opZ; },
      get oppV(){ return oppV; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pDuo(){ return pDuo; },
      get pN(){ return pN; },
      get pPair(){ return pPair; },
      get pPatt(){ return pPatt; },
      get pSign(){ return pSign; },
      get pSto(){ return pSto; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get picA(){ return picA; },
      get picT(){ return picT; },
      get pick(){ return pick; },
      get pinAt(){ return pinAt; },
      get pinF(){ return pinF; },
      get pinI(){ return pinI; },
      get pinW(){ return pinW; },
      get plS(){ return plS; },
      get plU(){ return plU; },
      get placeS(){ return placeS; },
      get plain(){ return plain; },
      get planT(){ return planT; },
      get plotAt(){ return plotAt; },
      get pm(){ return pm; },
      get putS(){ return putS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rN(){ return rN; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get readQ(){ return readQ; },
      get readW(){ return readW; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringsI(){ return ringsI; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roomZ(){ return roomZ; },
      get rowT(){ return rowT; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get say2(){ return say2; },
      get sayIt(){ return sayIt; },
      get sayN(){ return sayN; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seaO(){ return seaO; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get senH(){ return senH; },
      get senL(){ return senL; },
      get senV(){ return senV; },
      get setChips(){ return setChips; },
      get setPics(){ return setPics; },
      get setTab(){ return setTab; },
      get sgZ(){ return sgZ; },
      get shortZ(){ return shortZ; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideI(){ return sideI; },
      get sideOf(){ return sideOf; },
      get signed(){ return signed; },
      get signsZ(){ return signsZ; },
      get spanI(){ return spanI; },
      get spanZ(){ return spanZ; },
      get stageZ(){ return stageZ; },
      get stepD(){ return stepD; },
      get stepI(){ return stepI; },
      get stepr(){ return stepr; },
      get stepsAdd(){ return stepsAdd; },
      get stepsAddm(){ return stepsAddm; },
      get stepsBoth(){ return stepsBoth; },
      get stepsCnt(){ return stepsCnt; },
      get stepsFor(){ return stepsFor; },
      get stepsHear(){ return stepsHear; },
      get stepsLett(){ return stepsLett; },
      get stepsOpp(){ return stepsOpp; },
      get stepsPair(){ return stepsPair; },
      get stepsPatt(){ return stepsPatt; },
      get stepsSgn(){ return stepsSgn; },
      get stepsSto(){ return stepsSto; },
      get stepsSub(){ return stepsSub; },
      get stepsSubm(){ return stepsSubm; },
      get stepsWri(){ return stepsWri; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get sw(){ return sw; },
      get swH(){ return swH; },
      get symR(){ return symR; },
      get tX(){ return tX; },
      get tabX(){ return tabX; },
      get tickI(){ return tickI; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesI(){ return tilesI; },
      get tipH(){ return tipH; },
      get tipOf(){ return tipOf; },
      get tmp(){ return tmp; },
      get tog(){ return tog; },
      get tokZ(){ return tokZ; },
      get told(){ return told; },
      get topEq(){ return topEq; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get turnZ(){ return turnZ; },
      get two(){ return two; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vX(){ return vX; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayW(){ return wayW; },
      get wholeS(){ return wholeS; },
      get winZ(){ return winZ; },
      get wordX(){ return wordX; },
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
   SIGNS AND STORIES (ss) — what each + and − is doing, put a number in
   or take it out (arrows and zero pairs), and the number sentence that a
   story says, with the start, the change or the end missing. From What
   Is the Minus Doing? NESA dot points 5 to 7.
   ===================================================================== */
const { STO, WR, PR, hX, tX, vX, exH, readW, eqH:asH, senH:ssH, senL, senV, tmp, hgt, bal, flr } = WM;
const absS = (a, op, b) => op === "+" ? a + b : a - b;
/* how a sum goes, in words: put in is an arrow, take out is the arrow the other way */
const howAS = (a, op, b) => { const v = absS(a, op, b), d = v - a, z = `${IN(a)} and go ${absI(d)} to the ${d < 0 ? "left" : "right"}`; return op === "-" ? `Taking out ${IN(b)} does the same as putting in ${IN(-b)}. Start at ${z}: ${sH(a, op, b, v)}.` : `Start at ${z}: ${sH(a, op, b, v)}.`; };
const addM = (a, b, o) => wmQ({ kind:"add", a, op:"+", b }, Object.assign({ start:"one", stop:"two", land:"ans" }, o || {})), subM = (a, b, o) => wmQ({ kind:"sub", a, op:"-", b }, Object.assign({ start:"one", stop:"one", land:"trn" }, o || {}));
const asM = (a, op, b, o) => op === "+" ? addM(a, b, o) : subM(a, b, o);
const difA = (a, b) => absI(a) !== absI(b);

/* ---------- what is each sign doing? ---------- */
function ssSign(level){
  const F0 = level === "sweet" ? pick([[-1, "-", 1], [1, "+", -1], [-1, "+", 1]]) : pick([[-1, "-", -1], [1, "-", -1], [-1, "+", -1]]), [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]), q = { kind:"sgn", a:F0[0] * a, op:F0[1], b:F0[2] * b }, L = [];
  if(q.a < 0) L.push([`The ${MINUS} in front of ${a}`, "N"]); L.push([`The ${q.op === "+" ? "+" : MINUS} in the middle`, q.op === "+" ? "A" : "S"]); if(q.b < 0) L.push([`The ${MINUS} in front of ${b}`, "N"]);
  const labs = [["N", "Negative"], ["S", "Subtract"], ["A", "Add"]];
  return SORTQ({ cat:"ss-sign", key:"sgn", keep:true, sig:asT_(q), q:`Look at ${sH(q.a, q.op, q.b)}. What does each sign say?`, ...wmQ(q, { after:true, land:"read" }), nudge:"Is the sign part of the number, or is it between two numbers?", why:() => `A sign between two numbers says add or subtract. A ${MINUS} that belongs to a number says which side of zero it is on. We read it “${readW(q)}”.` }, L, labs);
}
const asT_ = q => `${q.a}${q.op}${q.b}`;
function ssRead(level){
  const F0 = pick(level === "sweet" ? [[1, "+", -1], [-1, "-", 1], [-1, "+", 1]] : [[-1, "-", -1], [1, "-", -1], [-1, "+", -1]]), [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]), q = { a:F0[0] * a, op:F0[1], b:F0[2] * b }, w = z => cap(readW(z)), o = [w(q), ...[{ a:q.a, op:q.op, b:-q.b }, { a:q.a, op:q.op === "+" ? "-" : "+", b:q.b }, { a:-q.a, op:q.op, b:q.b }].map(w)];
  if(half()) return CH({ cat:"ss-sign", key:"read", sig:asT_(q), q:`How do we read ${sH(q.a, q.op, q.b)}?`, ...wmQ(Object.assign({ kind:"sgn" }, q), { after:true, land:"read" }), why:() => `“${o[0]}.” The sign in the middle says ${q.op === "+" ? "add" : "subtract"}. A ${MINUS} in front of a number says negative.` }, [[o[0]], [o[1], `Look at the sign that belongs to ${b}.`], [o[2], `Look at the sign in the middle.`], [o[3], `Look at the sign that belongs to ${a}.`]], 4);
  return CH({ cat:"ss-sign", key:"hear", sig:asT_(q), q:`Someone reads out: “${readW(q)}”. What do you write?`, ...wmQ(Object.assign({ kind:"hear" }, q), { after:true, land:"tags" }), why:() => `${sH(q.a, q.op, q.b)}. “${q.op === "+" ? "Add" : "Subtract"}” is the sign in the middle.` }, [[sH(q.a, q.op, q.b)], [sH(q.a, q.op, -q.b), `They said ${sayN(q.b)}, not ${sayN(-q.b)}.`], [sH(q.a, q.op === "+" ? "-" : "+", q.b), `They said ${q.op === "+" ? "add" : "subtract"}.`], [sH(-q.a, q.op, q.b), `They said ${sayN(q.a)} at the start.`]], 4);
}
function ssUpDown(level){
  const n = rnd(2, 9), m = until(() => rnd(2, 9), x => x !== n), Z = [[`+ ${n}`, 1], [`${MINUS} ${n}`, -1], [`+ (${MINUS}${m})`, -1], [`${MINUS} (${MINUS}${m})`, 1]], a = pick([-1, 1]) * rnd(2, 9);
  return SORTQ({ cat:"ss-sub", key:"updown", sig:[n, m, a].join(), q:`You are at ${IN(a)} on a number line. Which way does each one take you?`, pic:lineI_({ a:-10, b:10, st:1, nb:5, at:[[a, "you", COLI.p, COLI.pF]], aria:`A number line with you at ${a}` }), nudge:"Taking out a number takes you the other way.", why:() => `Putting in a positive number goes to the right, and putting in a negative number goes to the left. Taking a number out goes the other way.` }, Z.map(([t, d]) => [NW(t), d > 0 ? "r" : "l"]), [["l", "Left"], ["r", "Right"]]);
}

/* ---------- tiles ---------- */
function ssTiles(level){
  const [p, n] = until(() => [rnd(2, 7), rnd(2, 7)], z => z[0] !== z[1]), k = Math.min(p, n), v = p - n;
  return FORMQ({ cat:"ss-add", key:"tiles", q:`A 1 and a ${IN(-1)} together are worth 0. We call them a <b>zero pair</b>.`, pic:tilesQ(p, n), ...addM(p, -n, { after:true, land:"zp" }), same:false, sig:[p, n].join(), why:() => `${pl_(k, "zero pair")} ${isA(k)} worth 0. That leaves ${pl_(absI(v), "tile")} worth ${v < 0 ? IN(-1) : 1}: ${sH(p, "+", -n, v)}.` },
    [rowF("How many zero pairs can you make?", Fi(k, [[Math.max(p, n), "One tile of each kind makes a pair. Which kind runs out first?"], [p + n, "That is how many tiles there are."]])), rowF("What are all the tiles worth?", Fi(v, [[-v, `Which kind of tile is left over?`], [p + n, "That counts the tiles. The orange ones are worth less than 0."], [0, "Only the pairs are worth 0. Some tiles are left over."]]))]);
}
function ssPairs(level){
  const a = rnd(1, 5), b = until(() => rnd(2, 6), x => x !== a);
  return NUMQ({ cat:"ss-sub", key:"zpin", q:`You have ${pl_(a, "tile")} worth 1. You want to take out ${wordN(b)} tiles worth ${IN(-1)}, for ${sH(a, "-", -b)}. How many zero pairs do you have to put in first?`, pic:tilesQ(a, 0), ...subM(a, -b, { after:true, land:"out" }), same:false, calc:false, sig:[a, b].join(), why:() => `There are no tiles worth ${IN(-1)}, so put in ${pl_(b, "zero pair")}. They are worth 0 altogether. Then take the ${b} tiles worth ${IN(-1)} out: ${pl_(a + b, "tile")} worth 1 are left, so ${sH(a, "-", -b, a + b)}.` }, [Fi(b, [[a, "That is how many you have. How many do you need to take out?"], [2 * b, "Each pair has one tile of each kind."], [a + b, "That is what is left at the end."]])], "@0@");
}

/* ---------- add and subtract ---------- */
function ssAdd(level){
  const N = { sweet:6, mild:9 }[level], [a, b] = until(() => pick([[rnd(1, N), -rnd(1, N)], [-rnd(1, N), rnd(1, N)], [-rnd(1, N - 1), -rnd(1, N - 1)]]), z => difA(...z) && absI(z[0]) > 1), v = a + b;
  return NUMQ({ cat:"ss-add", key:"add", q:"What is the answer?", ...addM(a, b, a * b < 0 ? { stop:"two" } : { stop:"two" }), calc:false, sig:[a, b].join(), why:() => howAS(a, "+", b) }, [Fi(v, slipAS(a, "+", b))], `${sH(a, "+", b)} = @0@`);
}
function ssSub(level){
  const N = { sweet:5, mild:8 }[level], [a, b] = until(() => pick(level === "sweet" ? [[-rnd(3, 7), -rnd(1, 6)], [rnd(1, N), -rnd(1, N)], [rnd(1, N), -rnd(1, N)], [rnd(1, 5), rnd(2, 6)]] : [[rnd(1, N), -rnd(1, N)], [-rnd(1, N), -rnd(2, N)], [-rnd(1, 7), rnd(1, 7)], [rnd(1, 8), rnd(3, 9)]]), z => difA(...z)), v = a - b;
  return NUMQ({ cat:"ss-sub", key:"sub", q:"What is the answer?", ...subM(a, b), calc:false, sig:[a, b].join(), why:() => howAS(a, "-", b) }, [Fi(v, slipAS(a, "-", b))], `${sH(a, "-", b)} = @0@`);
}
/* where do you end up? */
function ssEnd(level){
  const [a, op, b] = until(() => [nz(-6, 6), half(.6) ? "+" : "-", nz(-7, 7)], z => (z[2] < 0 || z[0] < 0) && absI(absS(...z)) < 10 && absI(z[2]) > 1 && absS(...z) !== -z[0] && difA(z[0], z[2])), v = absS(a, op, b);
  return BDQ({ cat:op === "+" ? "ss-add" : "ss-sub", key:"end", q:`Start at ${IN(a)}. Where do you end up for ${sH(a, op, b)}? Put the marker there.`, ...asM(a, op, b, { after:true }), sig:a + op + b, why:() => howAS(a, op, b) }, { mode:"line", X:[{ v, t:"end" }], a:-10, b:10, st:1, nb:5, snap:1, whyX:(i, w) => w === 2 * a - v ? `You went the wrong way from ${IN(a)}. ${op === "-" ? "Taking out goes the other way." : `Putting in a ${sgW(b)} number goes to the ${b < 0 ? "left" : "right"}.`}` : `That is ${pl_(absI(w - a), "space")} from ${IN(a)}. It should be ${absI(b)}.` });
}
/* a pattern that says why taking out a negative goes up */
function ssPatt(level){
  const a = pick([-2, 1, 2, 3, 4, 5]), R = [2, 1, 0, -1, -2], V = R.map(b => a - b);
  return FORMQ({ cat:"ss-sub", key:"patt", q:"The number taken out gets 1 less each time. Follow the pattern.", pic:tabH(["", "="], R.map((b, i) => [sH(a, "-", b), i < 3 ? V[i] : "?"]), "patt"), ...wmQ({ kind:"patt", a }, { after:true, land:"x3" }), same:false, sig:String(a), why:() => `Take out 1 less, and the answer is 1 more: ${V.map(IN).join(", ")}. Taking out ${IN(-1)} does the same as putting in 1.` }, [rowOrd("Each time, the answer is", [["1 more", "Look at the first three answers."], ["1 less", "Look at the first three answers."]], 0), rowF(`${sH(a, "-", -1)}`, Fi(V[3], [[a - 1, "Keep following the pattern: is it going up or down?"]])), rowF(`${sH(a, "-", -2)}`, Fi(V[4], [[a - 2, "Keep following the pattern: is it going up or down?"]]))]);
}
/* larger numbers */
function ssBig(level){
  const [a, op, b] = until(() => [nz(-60, 60), pick(["+", "-", "-"]), nz(-60, 60)], z => (z[0] < 0 || z[2] < 0) && absI(z[0]) > 11 && absI(z[2]) > 11 && absI(absI(z[0]) - absI(z[2])) > 4), v = absS(a, op, b);
  return FORMQ({ cat:op === "+" ? "ss-add" : "ss-sub", key:"big", q:`${sH(a, op, b)}`, ...asM(a, op, b, { after:true, land:op === "+" ? "ans" : "trn" }), sig:a + op + b, why:() => howAS(a, op, b) }, [rowOrd(`From ${IN(a)}, which way do you go?`, [["left", op === "-" ? `Taking out a ${sgW(b)} number goes the other way from putting it in.` : `Putting in a ${sgW(b)} number goes to the ${b < 0 ? "left" : "right"}.`], ["right", op === "-" ? `Taking out a ${sgW(b)} number goes the other way from putting it in.` : `Putting in a ${sgW(b)} number goes to the ${b < 0 ? "left" : "right"}.`]], v > a ? 1 : 0), rowF("The answer", Fi(v, slipAS(a, op, b)))]);
}
/* with the calculator: which way and about how much, then exactly */
function ssCalc(level){
  const [a, op, b] = until(() => [nz(-900, 900), pick(["+", "-", "-"]), nz(-900, 900)], z => (z[0] < 0 && z[2] < 0 || half(.3) && z[2] < 0) && absI(z[0]) > 120 && absI(z[2]) > 120 && [0, 2].every(i => absI(z[i]) % 100 > 6 && absI(z[i]) % 100 < 94 && absI(absI(z[i]) % 100 - 50) > 8)), v = absS(a, op, b), h = x => Math.round(x / 100) * 100, r = absS(h(a), op, h(b)); if(!r || sgI(r) !== sgI(v) || absI(v) < 60) return null;
  const E0 = EX([a, b], op); return FORMQ({ cat:op === "+" ? "ss-add" : "ss-sub", key:"calc", q:`Think first, then use the calculator: ${sH(a, op, b)}`, calc:true, keys:keysS(E0), sig:a + op + b, why:() => `About ${sH(h(a), op, h(b), r)}. Exactly: ${IN(v)}. On the calculator, the (−) key makes a number negative, and the − key subtracts.` },
    [rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check which side of zero it is on."], [IN(absS(h(a), op === "+" ? "-" : "+", h(b))), op === "-" ? `Taking out ${IN(h(b))} goes the other way from putting it in.` : "Look at the sign in the middle."], [IN(r + (r > 0 ? 300 : -300)), "Work it out with the numbers rounded to the nearest 100."]].filter(z => z[0] !== IN(0)).slice(0, 3)), rowF("The exact answer", Fi(v, slipAS(a, op, b)))]);
}
/* three or four numbers, from left to right */
function ssThree(level){
  const n = level === "spicy" ? 4 : 3, E0 = until(() => EX(upTo(n).map(() => nz(-12, 12)), upTo(n - 1).map(() => pick(["+", "-"]))), E => E.N.filter(v => v < 0).length >= 2 && E.O.includes("-") && new Set(E.N.map(absI)).size === n && absI(bkV(E)) > 1 && absI(bkV(E)) < 30 && E.O.some((o, i) => o === "-" && E.N[i + 1] < 0)), v = bkV(E0), R = bkRows(E0), wr = E0.N.reduce((s, x, i) => i ? E0.O[i - 1] === "+" ? s + x : s - absI(x) : x, 0);
  return NUMQ({ cat:"ss-sub", key:"three", q:"What is the answer?", calc:false, sig:bkT(E0), why:() => `Go from left to right: ${bkH(E0)} ${R.slice(1).map(x => bkH(x, undefined, { eq:true })).join(" ")}.` }, [Fi(v, [[wr, "Taking out a negative number goes to the right."], [-v, "Check the signs again, one step at a time."], [E0.N.reduce((s, x) => s + x, 0), "Some of the signs in the middle say subtract."]])], `${RH(E0)} = @0@`);
}
/* which are the same? */
function ssSame(level){
  const [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]), F0 = level === "sweet" ? [[a, "-", -b], [a, "+", b], [a, "+", -b], [a, "-", b]] : [[-a, "-", -b], [-a, "+", b], [-a, "+", -b], [-a, "-", b], [b, "-", a]], T = level === "sweet" ? pick([[a, "+", b], [a, "-", b]]) : pick([[-a, "+", b], [-a, "-", b]]), tv = absS(...T), L = shuffle(F0.filter(z => z.join() !== T.join())).slice(0, 4), k = L.filter(z => absS(...z) === tv).length; if(!k || k === L.length || tv === 0) return null;
  return SORTQ({ cat:"ss-same", key:"same", keep:true, sig:T.join() + L.map(z => z.join("")).join(), q:`Which of these are the same as ${sH(...T)}?`, ...wmQ({ kind:"pair", i:level === "sweet" ? T[1] === "+" ? 0 : 1 : T[1] === "+" ? 7 : 4, a, b }, { after:true, land:"two" }), nudge:"Taking out a number does the same as putting in its opposite.", why:() => `${sH(...T, tv)}. ${L.map(z => sH(...z, absS(...z))).join(", ")}.` }, L.map(z => [sH(...z), absS(...z) === tv ? "s" : "d"]), [["s", "The same"], ["d", "Different"]]);
}
function ssMiss(level){
  const at = pick(level === "mild" ? [0, 1] : [0, 1, 1]), [a, op, b] = until(() => [nz(-9, 9), pick(["+", "-"]), nz(-9, 9)], z => { const v = absS(...z); return z.some(x => x < 0) && difA(z[0], z[2]) && v && absI(v) !== absI(z[0]) && absI(v) !== absI(z[2]) && absI(z[0]) > 1 && absI(z[2]) > 1; }), v = absS(a, op, b), x = at ? b : a, h = `<span class="nw eqn">${at ? vs(a) : "@0@"} ${BK[op]} ${at ? "@0@" : nB(b)} = ${vs(v)}</span>`;
  return NUMQ({ cat:"ss-miss", key:"miss" + at, q:"What is the missing number?", calc:false, ...(at ? wmQ({ kind:op === "+" ? "addm" : "subm", a, op, b, r:v }, { after:true, land:"who" }) : {}), sig:a + op + b + at, why:() => at ? `${IN(a)} to ${IN(v)} is ${absI(v - a)} to the ${v > a ? "right" : "left"}. ${op === "+" ? `So put in ${IN(b)}` : `To go ${v > a ? "right" : "left"} by taking out, take out ${IN(b)}`}: ${sH(a, op, b, v)}.` : `Work backwards from ${IN(v)}: ${sH(v, op === "+" ? "-" : "+", b, a)}. Check: ${sH(a, op, b, v)}.` },
    [Fi(x, [[-x, `Try it: ${at ? sH(a, op, -x, absS(a, op, -x)) : sH(-x, op, b, absS(-x, op, b))}.`], [at ? v : v, "That is the answer. What was there before?"], [at ? v - a : null, "That is how far it moves. Taking out goes the other way."], [at ? null : absS(v, op, b), "Go back the other way to find the start."]].filter(z => z[0] !== x))], h);
}

/* ---------- stories ---------- */
const stoM = (level, ms, ok) => levI(WM, 4, level, q => q.kind === "sto" && ms.includes(q.m) && (!ok || ok(q)));
const stoT = q => { const [a, b] = STO[q.c][q.m](q); return [nbI(a), nbI(b)]; };
/* the words for the answer to a story */
const outS = (q, v) => q.m === "gap" ? STO[q.c].dif(v) : q.m === "chg" ? STO[q.c].mv(v) : nbI(STO[q.c].out(v));
const sen3 = q => { const [x, op, y] = senL(q); return q.m === "end" ? [q.s, op, absI(q.d)] : q.m === "gap" ? [q.s, "-", q.e] : null; };
function ssStory(level){
  const q = levI(WM, 4, level, q => q.kind === "sto" && ["end", "gap"].includes(q.m)), [t, ask] = stoT(q), [a, op, b] = sen3(q), v = absS(a, op, b), W = q.m === "gap" ? [[sH(q.s, "+", q.e), "That puts the second one in. How far apart are they?"], [sH(q.e, "-", q.s), "That is the other way round: it says how much less."], [sH(absI(q.s), "-", absI(q.e)), "They are on different sides of zero. Keep the signs."]] : [[sH(a, op === "+" ? "-" : "+", b), `Does it go ${op === "+" ? "up" : "down"}?`], [sH(-a, op, b), `Where does it start?`], [sH(b, op === "+" ? "-" : "+", a), "What is there first, and what happens to it?"]];
  return FORMQ({ cat:"ss-sto", key:"sto" + q.c + q.m, q:`${t} ${ask}`, ...wmQ(q, { start:"what", stop:"what", land:"ans" }), sig:[q.c, q.m, q.s, q.d].join(), why:() => `${q.m === "gap" ? "“How much more” is a subtraction: take the lower one out of the higher one." : `It starts at ${IN(a)} and goes ${op === "+" ? "up" : "down"} ${b}.`} ${sH(a, op, b, v)}.` },
    [rowPick("Which one says it?", [[sH(a, op, b)], ...W.filter(z => absS(...pullS(z[0])) !== v).slice(0, 2)]), rowF("The answer", Fi(v, slipAS(a, op, b).filter(z => z[0] !== v)))]);
}
const pullS = h => { const E = bkRead(plainT(h).replace(/\u00a0/g, " ")); return [E.N[0], E.O[0], E.N[1]]; };
/* write the sentence yourself */
function ssBuild(level){
  const q = stoM(level === "spicy" ? "med" : "med", ["gap"], null), z = half() ? stoM("mild", ["end"]) : q, [t, ask] = stoT(z), [a, op, b] = sen3(z), v = absS(a, op, b), K = [...new Set([a, b, -a, -b])].sort((x, y) => x - y);
  return ROWQ({ cat:"ss-sto", key:"build" + z.c + z.m, q:`${t} ${ask} Write the number sentence. Don’t work it out.`, ...wmQ(z, { after:true, land:"ans" }), sig:[z.c, z.m, z.s, z.d].join(), why:() => `${z.m === "gap" ? "“How much more” is a subtraction." : `It starts at ${IN(a)} and goes ${op === "+" ? "up" : "down"} ${b}.`} ${sH(a, op, b)}, which is ${IN(v)}.` },
    { sol:EX([a, b], op), keys:K, ops:["+", "-"], br:false, chk:(E, w) => { if(E.N.length < 2) return { nudge:"That is only one number. Write what happens to it as well." }; const S1 = E.N.map(absI).sort((x, y) => x - y).join(), S0 = [a, b].map(absI).sort((x, y) => x - y).join(); if(E.N.length !== 2 || S1 !== S0) return { nudge:`Use the two numbers in the story: ${absI(a)} and ${absI(b)}.` }; return w === v ? true : w === -v && z.m === "gap" ? "That is the other way round: how much less." : `${bkH(E, w)}. ${z.m === "gap" ? "That isn’t how far apart they are." : "Does that fit the story?"}`; } });
}
/* the start, the change or the end is missing */
function ssTab(level){
  const c = "temp", R = until(() => upTo(3).map(j => { const s = rnd(-9, 12), d = nz(-12, 12), m = ["end", "chg", "sta"][j]; return { s, d, e:s + d, m }; }), L => L.every(r => absI(r.e) < 14 && absI(r.d) > 2 && r.s && r.e && r.s !== r.d && r.e !== r.d && r.s !== -r.e) && L.filter(r => r.s < 0).length > 0 && L.filter(r => r.e < 0).length > 0 && L.some(r => r.s * r.e < 0)), D = shuffle(["Mon", "Tue", "Wed", "Thu", "Fri"]).slice(0, 3), sg = d => d > 0 ? `up ${d}` : `down ${-d}`;
  return FORMQ({ cat:"ss-sto", key:"tab", q:"The temperature (°C) at dawn, how it changed, and at noon. Fill in the gaps.", pic:tabH(["Day", "Dawn", "Change", "Noon"], R.map((r, i) => [D[i], r.m === "sta" ? "?" : r.s, r.m === "chg" ? "?" : sg(r.d), r.m === "end" ? "?" : r.e])), same:false, sig:R.map(r => [r.s, r.d].join()).join(), why:() => R.map((r, i) => `${D[i]}: ${r.m === "end" ? sH(r.s, r.d > 0 ? "+" : "-", absI(r.d), r.e) : r.m === "chg" ? sH(r.e, "-", r.s, r.d) : sH(r.e, r.d > 0 ? "-" : "+", absI(r.d), r.s)}.`).join(" ") },
    R.map((r, i) => r.m === "end" ? rowF(`${D[i]}, noon`, Fi(r.e, [[r.s - r.d, `It went ${r.d > 0 ? "up" : "down"}.`], [-r.e, "Which side of zero is it on?"]])) : r.m === "chg" ? rowF(`${D[i]}, the change`, Fi(r.d, [[-r.d, `Did it go up or down?`], [r.s + r.e, "How far is it from the first to the second?"]])) : rowF(`${D[i]}, dawn`, Fi(r.s, [[r.e + r.d, `It ${r.d > 0 ? "rose to get here, so it was lower" : "fell to get here, so it was higher"} before.`], [-r.s, "Which side of zero is it on?"]]))));
}
function ssStart(level){
  const q = stoM(level, ["sta", "chg"]) || stoM("med", ["chg"]), [t, ask] = stoT(q), v = q.m === "sta" ? q.s : q.d;
  return NUMQ({ cat:"ss-sto", key:q.m + q.c, q:`${t} ${ask}${q.m === "chg" ? " Write it as an integer." : ""}`, ...wmQ(q, { after:true, land:"ans" }), calc:false, sig:[q.c, q.m, q.s, q.d].join(), why:() => q.m === "sta" ? `Go back the other way: ${sH(q.e, q.d > 0 ? "-" : "+", absI(q.d), q.s)}.` : `From ${IN(q.s)} to ${IN(q.e)}: ${sH(q.e, "-", q.s, q.d)}. It went ${q.d > 0 ? "up" : "down"} ${absI(q.d)}.` }, [Fi(v, q.m === "sta" ? [[q.e + q.d, `It went ${q.d > 0 ? "up" : "down"} to get here, so it was ${q.d > 0 ? "lower" : "higher"} before.`], [-v, "Which side of zero is it on?"]] : [[-v, "Did it go up or down?"], [q.s + q.e, "How far is it from the first to the second?"], [absI(absI(q.s) - absI(q.e)) * sgI(v), q.s * q.e < 0 ? "They are on different sides of zero, so go through zero." : null]].filter(z => z[1]))], "@0@");
}
/* a bank statement */
function ssBank(level){
  const Z = until(() => { const b0 = rnd(10, 60), L = [-rnd(25, 90), rnd(10, 45), -rnd(5, 30)], B = [b0]; L.forEach(x => B.push(B[B.length - 1] + x)); return { L, B }; }, z => z.B[1] < -5 && z.B[2] < 0 && z.B[3] < 0 && new Set(z.B.map(absI)).size === 4), w = pick(PEOPLE), N = shuffle(["Phone bill", "Netball fees", "Bike repair", "Bus pass"]).slice(0, 2), gone = pick([0, 1]);
  return FORMQ({ cat:"ss-sto", key:"bank", q:`This is ${w}’s bank balance. A negative balance is money that ${w} owes. Fill in the gaps.`, pic:tabH(["", "In or out", "Balance"], [["Start", "", balI(Z.B[0])], [N[0], balI(Z.L[0]), "?"], ["Birthday money", gone ? "?" : `+${balI(Z.L[1])}`, balI(Z.B[2])], [N[1], balI(Z.L[2]), "?"]]), same:false, sig:Z.B.join(), why:() => `${sH(Z.B[0], "+", Z.L[0], Z.B[1])}. ${sH(Z.B[1], "+", Z.L[1], Z.B[2])}. ${sH(Z.B[2], "+", Z.L[2], Z.B[3])}.` },
    [rowF(`After ${lc(N[0])} ($)`, Fi(Z.B[1], [[-Z.B[1], `More goes out than there was. Does ${w} have money, or owe money?`], [Z.B[0] - Z.L[0], "Money goes out, so the balance goes down."]])), gone ? rowF("Birthday money ($)", Fi(Z.L[1], [[-(Z.B[1] + Z.B[2]), "How far is it from one balance to the next?"], [Z.B[2] + Z.B[1], "How far is it from one balance to the next?"]])) : null, rowF(`After ${lc(N[1])} ($)`, Fi(Z.B[3], [[Z.B[2] - Z.L[2], "Money goes out, so the balance goes down."], [-Z.B[3], "Which side of zero is it on?"]]))].filter(Boolean));
}
/* which story goes with it? */
const senS = s => NW(plainT(ssH(s)).replace(/\s*=\s*\?$/, ""));
function ssWhich(level){
  const q = levI(WM, 4, "spicy", q => q.kind === "wri"), W = WR[q.i], L = W.L(q);
  return CH({ cat:"ss-sto", key:"which" + q.i, q:`Which story goes with ${senS(W.sen(q))}?`, ...wmQ(q, { after:true, land:"pick" }), sig:[q.i, q.a, q.b].join(), why:() => `${senS(W.sen(q))} is this one: ${nbI(L[0][0])}` }, L.map(([t, s], i) => [nbI(t), i ? `That one says ${senS(s)}.` : null]));
}

/* ---------- bricks, squares and cards ---------- */
function ssPyr(level){
  const hard = level === "spicy", Z = until(() => { const c = some(3, -9, 9, L => !L.includes(0)); if(!c) return null; const m = [c[0] + c[1], c[1] + c[2]]; return { c, m, t:m[0] + m[1] }; }, z => z.c.filter(v => v < 0).length >= 1 && z.m.every(v => v && absI(v) < 16) && z.t && new Set([...z.c, ...z.m, z.t].map(absI)).size >= 5), { c, m, t } = Z;
  if(!hard) return FORMQ({ cat:"ss-miss", key:"pyr", q:"Each brick is the <b>sum</b> of the two bricks under it.", pic:pyrQ([["C"], ["A", "B"], c]), sig:c.join(), why:() => `${sH(c[0], "+", c[1], m[0])}. ${sH(c[1], "+", c[2], m[1])}. ${sH(m[0], "+", m[1], t)}.` }, [rowF("<b>A</b>", Fi(m[0], slipAS(c[0], "+", c[1]))), rowF("<b>B</b>", Fi(m[1], slipAS(c[1], "+", c[2]))), rowF("<b>C</b>", Fi(t, slipAS(m[0], "+", m[1])))]);
  return NUMQ({ cat:"ss-miss", key:"pyrX", q:"Each brick is the <b>sum</b> of the two bricks under it. What goes in the pink brick?", pic:pyrQ([[t], [m[0], null], [null, "?", c[2]]].map((r, i) => i === 2 ? [null, "?", c[2]] : r)), calc:false, sig:c.join(), why:() => `The other brick in the middle row is ${sH(t, "-", m[0], m[1])}. Then ${sH(m[1], "-", c[2], c[1])}.` }, [Fi(c[1], [[m[1], "That is the empty brick in the middle row. Go one row down."], [t - c[2], "That goes down only one row."], [m[1] + c[2], "The two bricks under it add up to it, so subtract."], [-c[1], "Check the sign: add the two bricks again."]])], "@0@");
}
function ssMagic(level){
  const k = pick([-1, 1]) * rnd(1, 2), c = pick([-3, -2, -1, 1]), B = pick([[4, -3, 2, -1, 1, 3, 0, 5, -2], [2, -3, 4, 3, 1, -1, -2, 5, 0]]), base = [[2, 7, 6], [9, 5, 1], [4, 3, 8]].map(r => r.map(v => (v - 5) * k + c)), S0 = 3 * c, sw = half() ? base : base.map((r, i) => r.map((v, j) => base[j][i])); void B;
  const hide = pick([[[0, 1], [1, 0], [2, 2]], [[0, 2], [1, 0], [2, 1]], [[0, 0], [1, 2], [2, 1]]]), H1 = (i, j) => hide.findIndex(z => z[0] === i && z[1] === j), L = "ABC";
  return FORMQ({ cat:"ss-miss", key:"magic", q:"In this square, every row, column and diagonal adds up to the same number.", pic:tabH(null, sw.map((r, i) => r.map((v, j) => H1(i, j) >= 0 ? `<b class="qm">${L[H1(i, j)]}</b>` : v)), "plain"), sig:sw.flat().join() + hide.join(), why:() => `Every line adds up to ${IN(S0)}. ${hide.map(([i, j], n) => `<b>${L[n]}</b> is ${IN(sw[i][j])}.`).join(" ")}` }, [rowF("Each line adds up to", Fi(S0, [[-S0, "Check the signs."]])), ...hide.map(([i, j], n) => rowF(`<b>${L[n]}</b>`, Fi(sw[i][j], [[-sw[i][j], "Check the sign: add up the line again."]])))]);
}
function ssCards(level){
  const L = until(() => some(4, -9, 9), z => z.filter(v => v < 0).length === 2 && !z.includes(0) && new Set(z.map(absI)).size === 4), S2 = L.slice().sort((a, b) => a - b), big = half(), a = big ? S2[3] : S2[0], b = big ? S2[0] : S2[3], v = a - b;
  return FORMQ({ cat:"ss-make", key:"cards", q:`Put two different cards into <span class="nw">${BOXI} ${MINUS} ${BOXI}</span> so that the answer is the <b>${big ? "greatest" : "least"}</b> number you can make.`, pic:`<div class="cdR">${L.map(x => `<span>${vs(x)}</span>`).join("")}</div>`, sig:L.join() + big, why:() => `${big ? "Start with the greatest card, and take out the least." : "Start with the least card, and take out the greatest."} ${sH(a, "-", b, v)}.` }, [rowF("The first card", Fi(a, [[b, `That is the one to take out.`]])), rowF("The card you take out", Fi(b, [[a, "That is the one to start with."], [big ? S2.find(x => x > 0) : S2[2], big ? `Taking out a negative number makes the answer greater.` : "Taking out a greater number makes the answer less."]])), rowF("The answer", Fi(v, slipAS(a, "-", b)))]);
}
function ssMake(level){
  const V = [() => { const r = -rnd(2, 6); return { q:`Find two integers with a <b>sum</b> of ${IN(r)}. One is positive and one is negative.`, c:([x, y]) => x * y >= 0 ? "One has to be positive and one negative." : x + y !== r ? `${sH(x, "+", y, x + y)}.` : true, s:[r - 3, 3], w:`${sH(r - 3, "+", 3, r)} works, and so do many others.`, t:"@0@ and @1@" }; },
    () => { const r = rnd(6, 12); return { q:`Fill the boxes with two <b>negative</b> integers, to make it true.`, c:([x, y]) => x >= 0 || y >= 0 ? "Both have to be negative." : x - y !== r ? `${sH(x, "-", y, x - y)}.` : true, s:[-2, -2 - r], w:`The one that is taken out has to be ${r} further to the left: ${sH(-2, "-", -2 - r, r)}.`, t:`<span class="nw">@0@ ${MINUS} @1@ = ${r}</span>` }; },
    () => { const s = -rnd(1, 5), d = until(() => rnd(5, 13), x => (x + s) % 2 === 0); return { q:`Find two integers. Their <b>sum</b> is ${IN(s)}, and they are ${d} apart.`, c:([x, y]) => x + y !== s ? `${sH(x, "+", y, x + y)}.` : absI(x - y) !== d ? `They are ${absI(x - y)} apart.` : true, s:[(s - d) / 2, (s + d) / 2], w:`${sH((s - d) / 2, "+", (s + d) / 2, s)}, and they are ${d} apart.`, t:"@0@ and @1@" }; }], z = pick(V)();
  return MAKEQ({ cat:"ss-make", key:"make", sig:z.q, q:z.q, why:() => z.w }, z.s.map((v, i) => Fi(v, [], { al:i ? "The second integer" : "The first integer" })), z.t, z.c, z.s);
}
function ssLett(level){
  const x = -rnd(2, 9), y = until(() => rnd(2, 9), v => v !== -x), X = '<i class="lv">x</i>', Y = '<i class="lv">y</i>', L = [[`<span class="nw">${MINUS}${X}</span>`, -x, "The opposite of a negative number is positive."], [`<span class="nw">${X} ${MINUS} ${Y}</span>`, x - y, null], [`<span class="nw">${Y} ${MINUS} ${X}</span>`, y - x, `Put ${IN(x)} in brackets: ${sH(y, "-", x)}.`]];
  return FORMQ({ cat:"ss-sign", key:"lett", q:`${X} is ${IN(x)}, and ${Y} is ${y}. What is each one?`, sig:[x, y].join(), ...wmQ({ kind:"lett", x }, { after:true, land:"val" }), why:() => `The opposite of ${IN(x)} is ${IN(-x)}. ${sH(x, "-", y, x - y)}. ${sH(y, "-", x, y - x)}.` }, L.map(([h, v, w]) => rowF(h, Fi(v, [[-v, w || "Check the sign."], h === L[1][0] ? [y + x, "That is the sum of the two numbers."] : null, h === L[2][0] ? [y + x, "Taking out a negative number goes to the right."] : null].filter(Boolean)))));
}

/* ---------- is it right? ---------- */
const ssMis = misQ("ss-mis", {
  two:() => { const [a, b] = until(() => [rnd(2, 8), rnd(2, 8)], z => z[0] !== z[1]); return { q:`${sH(-a, "-", b, a + b)}, because two minus signs make a plus.`, L:[["Only one of them says subtract. The first one says that the number is negative"], [`The answer should be ${IN(b - a)}`, `That puts ${b} in. It should be taken out.`], ["You can’t subtract from a negative number", "You can. Go further to the left."]], w:`Start at ${IN(-a)}, and go ${b} to the left: ${sH(-a, "-", b, -a - b)}.`, o:subM(-a, b, { after:true }) }; },
  keep:() => { const [a, b] = until(() => [rnd(2, 5), rnd(4, 9)], z => z[1] - z[0] > 1); return { q:`${sH(-a, "+", b, -a - b)}, because the first number is negative.`, L:[["Putting in a positive number goes to the right, not further left"], [`The answer should be ${IN(a + b)}`, `The two numbers pull in different directions.`], ["Nothing. A negative number stays negative", `It can cross zero. ${b} is more than ${a}.`]], w:`${pl_(a, "zero pair")} ${isA(a)} worth 0, and ${b - a} are left: ${sH(-a, "+", b, b - a)}.`, o:addM(-a, b, { after:true }) }; },
  gone:() => { const [a, b] = until(() => [rnd(2, 8), rnd(2, 8)], z => z[0] !== z[1]); return { q:`${sH(a, "-", -b, a - b)}, because subtracting always makes it less.`, L:[["Taking out a negative number makes it greater"], [`The answer should be ${IN(-a - b)}`, `It starts at ${a} and goes to the right.`], [`${sH(a, "-", -b)} can’t be done`, "It can. Put in some zero pairs first."]], w:`Taking out ${IN(-b)} does the same as putting in ${b}: ${sH(a, "-", -b, a + b)}.`, o:subM(a, -b, { after:true }) }; },
  chg:() => { const s = -rnd(3, 9), d = rnd(4, 12); if(s + d === 0 || s + d === d) return null; return { q:`It was ${tmpI(s)}, and it rose ${degI(d)}. Now it is ${tmpI(d)}.`, L:[["That is how much it rose, not where it ended up"], ["It should be colder now", "It rose, so it is warmer."], [`It should be ${tmpI(s - d)}`, "That is where it would be if it fell."]], w:`${sH(s, "+", d, s + d)}, so it is ${tmpI(s + d)}.` }; },
  gap:() => { const [a, b] = until(() => [rnd(3, 12), rnd(3, 12)], z => absI(z[0] - z[1]) > 1); return { q:`It is ${tmpI(a)} in the city and ${tmpI(-b)} in the mountains. The city is ${degI(absI(a - b))} warmer.`, L:[["They are on different sides of zero, so the two sizes have to be added"], ["The city is colder", `${IN(a)} is greater than ${IN(-b)}.`], [`It should be ${degI(b)}`, `That only gets you from ${IN(-b)} to 0.`]], w:`${sH(a, "-", -b, a + b)}. From ${IN(-b)} it is ${b} up to 0, then ${a} more.` }; },
  far:() => { const [a, b] = until(() => [rnd(12, 40), rnd(12, 40)], z => z[0] - z[1] > 5); return { q:`${sH(-a, "-", -b, -a - b)}, because both numbers are negative.`, L:[["That puts the second number in. The sign in the middle says take it out"], [`The answer should be ${IN(a + b)}`, `Taking out ${IN(-b)} goes ${b} to the right, but it starts at ${IN(-a)}.`], ["The answer to a subtraction is always positive", `Not always. Here it is ${IN(b - a)}.`]], w:`Taking out ${IN(-b)} does the same as putting in ${b}: ${sH(-a, "+", b, b - a)}.`, o:subM(-a, -b, { after:true }) }; }
}, { sweet:["chg", "keep"], mild:["two", "keep", "gone", "chg"], medium:["two", "gone", "gap", "far"], spicy:["far", "gap", "two"] });
const ASS = [["The sum of two negative integers is negative.", "a", "Both go to the left."], ["The sum of a positive integer and a negative integer is negative.", "s", `True for 2 and ${IN(-5)}, but not for 5 and ${IN(-2)}.`], ["Taking out a negative number makes the answer less.", "n", "It always goes to the right."], ["The difference of two negative integers is negative.", "s", `${sH(-6, "-", -2, -4)}, but ${sH(-2, "-", -6, 4)}.`], ["An integer and its opposite add up to 0.", "a", "They are all zero pairs."], ["A negative integer take away a positive integer is positive.", "n", "It starts to the left of zero and goes further left."], ["Subtracting an integer gives the same as adding its opposite.", "a", "Taking out goes the other way from putting in."], ["Adding an integer makes the answer greater.", "s", "Only when the integer is positive."], ["A positive integer take away a negative integer is positive.", "a", "It starts to the right of zero and goes further right."], ["Two opposites are equal.", "s", "Only for 0. It is its own opposite."]];
const ssAsn = level => asnQ({ cat:"ss-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASS, level === "spicy" ? 4 : 3);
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
