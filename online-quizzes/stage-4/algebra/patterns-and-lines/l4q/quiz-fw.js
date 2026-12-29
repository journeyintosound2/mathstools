/* =====================================================================
   PATTERNS AND LINES — STUDENT QUIZZES (2026-12-29)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/patterns-lines-quiz/parts/*.js and pics.js, the card, the
   marking and the page of the Multistage Probability family
   (tools/probability-a-quiz, which has them from tools/fractions-quiz and
   tools/linear-quiz), the shared calculator (tools/quiz-frame/calc), and
   the engines of the teaching tools What's Between? (ENG.bt), What Is
   Figure 0? (ENG.fz), Where Is the 3? (ENG.w3), Is There Room for One
   More? (ENG.rm) and Who's in Front? (ENG.wf), cut and wrapped by
   engines.py. Fix an engine in its tool (or in tools/relate), then re-run
   tools/patterns-lines-quiz/build.py. The page loads the patterns first:
   interactive-tools/stage-4/algebra/visual-patterns/patterns.js.

   Five pages, one engine (window.L4Q.scope): Points on the Plane (pt) ·
   Patterns and Rules (pr) · One Relationship, Five Ways (fw) · Lines and
   Solutions (ls) · Mixed (mix). Each runs Sweet to Spicy, ten questions.
   Stage 4: MA4-LIN-C-01.

   ONE IDEA runs through all five: a pattern, a table, a set of points, a
   graph and an equation are the same relationship. It has a START (y when
   x is 0) and a STEP (how much y changes each time x goes up by 1). The
   words of Stage 5 are not used here.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own picture for that question, with Show me ▸
   / ◀. Sweet and Mild: the model is always there. Medium and Spicy: it
   comes when a student asks for it (recorded). Before checking, the model
   stops short of the answer; after checking the whole story is there.

   The calculator (the MMT-100AU) is there from Medium, on the questions
   that need it (it.calc).

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, tapped or
   plotted is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"patterns-and-lines-mixed-student-quiz", title:"Patterns and Lines: Mixed", short:"Mixed", mastery:"patterns-and-lines-mixed" }, window.L4Q || {});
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
const SETQ = { lev:"mix", what:true, team:"one", form:"auto", snd:false };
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
ENG.st = (function(){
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
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  const VPL = window.MMT_VP, PATS = Object.fromEntries(VPL.PATTERNS.map(p => [p.id, p])), FIGC = new Map();
  const mix2C = (a, b, t) => [mixC(a[0], b[0], t), mixC(a[1], b[1], t)];
  const cntP = (id, n) => VPL.countOf(PATS[id], n);
  const GRP = { st:["#60a5fa", "#1e40af"], up:[["#fb923c", "#9a3412"], ["#fdba74", "#b45309"]], pl:["#e2e8f0", "#64748b"], new:["#fb923c", "#9a3412"], ans:["#86efac", "#166534"], pu:["#c4b5fd", "#5b21b6"] };
  const grpC = b => b ? GRP.up[(b - 1) % 2] : GRP.st;
  function figP(id, n){
    const key = id + ":" + n; if(FIGC.has(key)) return FIGC.get(key); const F = VPL.figure(PATS[id], n); if(!F){ FIGC.set(key, null); return null; }
    const bk = n > 0 ? figP(id, n - 1) : null, old = new Map(bk ? bk.P.map(z => [z.e.id, z.b]) : []), P = F.filter(e => e.count !== false).map(e => ({ e, b:old.has(e.id) ? old.get(e.id) : n })), T = F.filter(e => e.count === false), box = VPL.boxOf(F) || { minX:0, maxX:0, minY:0, maxY:0, w:0, h:0 };
    const r = { P, T, box, n:P.length }; FIGC.set(key, r); return r;
  }
  const midP = e => VPL.elCentre(e), f2 = v => String(Math.round(v * 100) / 100);
  function pieceG(e, s, fill, edge, lw){
    const w = lw || Math.max(.7, Math.min(1.8, s * .055)), st = `fill="${fill}" stroke="${edge}" stroke-width="${f2(w)}"`;
    if(e.t === "sq"){ const a = s * .93; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(s * .1)}" ${st}/>`; }
    if(e.t === "dot") return `<circle r="${f2(e.r * s)}" ${st}/>`;
    if(e.t === "seat"){ const a = e.s * s; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(a * .16)}" transform="rotate(${f2(e.a)})" ${st}/>`; }
    if(e.t === "stick"){ const L = (e.L - .12) * s, h = Math.max(.15 * s, 2.4), hx = (e.headAtStart ? -1 : 1) * (e.L / 2 - .19) * s; return `<g transform="rotate(${f2(e.a)})"><rect x="${f2(-L / 2)}" y="${f2(-h / 2)}" width="${f2(L)}" height="${f2(h)}" rx="${f2(h / 2)}" ${st}/><ellipse cx="${f2(hx)}" rx="${f2(.11 * s)}" ry="${f2(h * .68)}" fill="${edge}"/></g>`; }
    if(e.t === "cube"){ const H = VPL.H3, q = (x, y, z) => `${f2(((x - z) * H) * s)},${f2(((x + z) * .5 - y + .15) * s)}`, m = (c, t) => mixC(c, t > 0 ? "#ffffff" : "#0f172a", Math.abs(t)), g = (p, c) => `<polygon points="${p.join(" ")}" fill="${c}" stroke="${edge}" stroke-width="${f2(w)}" stroke-linejoin="round"/>`; return g([q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)], m(fill, .42)) + g([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], fill) + g([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], m(fill, -.16)); }
    return "";
  }
  /* pieces in the order they are drawn: cubes from the back to the front */
  const ordP = P => P.length && P[0].e.t === "cube" ? P.slice().sort((a, b) => (a.e.X + a.e.Y + a.e.Z) - (b.e.X + b.e.Y + b.e.Z) || a.e.Y - b.e.Y) : P;
  const tabG = (T, X, Y, s) => T.map(e => `<polygon points="${e.pts.map(p => `${f2(X(p[0]))},${f2(Y(p[1]))}`).join(" ")}" fill="${VPL.TABLE.fill}" stroke="${VPL.TABLE.stroke}" stroke-width="${f2(Math.max(.8, Math.min(2, s * .06)))}" stroke-linejoin="round"/>`).join("");
  function figG(id, n, x, y, s, col, o){
    const F = figP(id, n); if(!F) return ""; const b = o && o.box || F.box, cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2, X = u => x + (u - cx) * s, Y = v => y + (v - cy) * s;
    return tabG(F.T, X, Y, s) + ordP(F.P).map(z => { const c = col(z); if(!c) return ""; const m = midP(z.e); return `<g transform="translate(${f2(X(m[0]))} ${f2(Y(m[1]))})"${c[2] != null ? ` opacity="${f2(c[2])}"` : ""}>${pieceG(z.e, s, c[0], c[1])}</g>`; }).join("");
  }
  const WD = {
    dotArray:["", "in every column"], dominoes:["", "in every column"], dice:["", "on every dice"], sepSquares:["", "for every square"], stairOutline:["", "more each time"], sqDots:["", "more each time"], triDots:["", "more each time"], pinwheel:["", "more each time"],
    lshape:["in the corner", "more each time"], twoRows:["in the first column", "in every column after that"], caterpillar:["for the head", "for every part of the body"], cubeTrain:["in the chimney", "for every carriage"], cubeWall:["on top", "in every column"], cubeBench:["at the ends", "more each time"],
    tables:["at the ends", "for every table"], squareTables:["at the ends", "for every table"], triTables:["at the ends", "for every table"], hexTables:["at the ends", "for every table"],
    matchSquares:["on the left", "for every square"], matchTriangles:["on the left", "for every triangle"], houses:["on the left", "for every house"], fence:["on the left", "for every part of the fence"], panes:["on the left", "for every pair of panes"], hexChain:["on the left", "for every hexagon"],
    arch:["in the legs", "more across the top each time"], growT:["going down", "more across the top each time"], comb:["on the left", "for every tooth after that"], snake:["at the bottom", "for every step"], uShape:["along the bottom", "more each time"], train:["in the engine", "in every carriage"], mountain:["on the left", "for every peak"],
    plus:["in the middle", "more each time"], xTiles:["in the middle", "more each time"], sun:["in the middle", "more each time"], frame:["in the corners", "more each time"], pool1:["at the ends", "more each time"], pool2:["at the ends", "more each time"], ringChain:["on the left", "for every ring"]
  };
  const nounP = (id, n) => PATS[id].noun[n === 1 || n === -1 ? 0 : 1], mP = id => cntP(id, 2) - cntP(id, 1), bP = id => cntP(id, 1) - mP(id);
  const LINP = Object.keys(WD), BY = {
    sweet:["matchSquares", "lshape", "twoRows", "matchTriangles", "uShape", "squareTables", "sepSquares", "dotArray"], mild:["tables", "comb", "train", "growT", "snake", "squareTables", "matchSquares", "mountain", "cubeWall", "uShape"],
    med:["frame", "plus", "pool1", "pool2", "ringChain", "fence", "panes", "hexTables", "houses", "hexChain", "xTiles"], spicy:["sun", "hexTables", "ringChain", "panes", "pool2", "frame", "houses", "stairOutline"], neg:["vdots", "xDots"], bend:["squares", "stairs", "rects", "pyramid", "cornerless", "triangleDots", "squareTail"] };
  /* 2 seats at the ends, and 3 for every table */
  const sayP = (id, b, m) => { const [s, e] = WD[id]; return s && b ? `${vs(b)} ${nounP(id, b)} ${s}, and ${vs(m)} ${e}` : `${vs(m)} ${/^more/.test(e) ? `more ${nounP(id, 2)} ${e.slice(5)}` : `${nounP(id, m)} ${e.replace(" after that", "")}`}, and nothing else`; };

  /* ================= relate/deals.js: pairs of real situations to compare (Who’s in Front?, the Stage 4 Linear relationships series) =================
     After util.js. Two lines, y = mx + b, that tell the same kind of story. All the prices are made up.
       n the two names · say(name, L) each one in words · x { one, many, n } · y { n, $ or s } · dot only whole numbers of x mean anything
       lo 1: the lower one is the one people want (if not, hw says what the higher line means) · pr the word before a value of x, if it isn’t After · q the question for one value of x · is(name) and by(name, how much) who comes out better · eq what they are when the lines cross, wh the question about it, now and if one changes
       cu(x) somebody with a value of x in mind · bw, mw the words for the start and the step · bs, ms how much they change by, bM, mM how far they go · wf(name, b) “what if it started at …”
       v:[b, m, b, m, levels]  s Sweet, m Mild, d Medium, p Spicy */
  const DLN = ["Priya", "Tom", "Mei", "Sam", "Zara", "Eli", "Noor", "Jack", "Ruby", "Leo"], dNm = i => DLN[((i % DLN.length) + DLN.length) % DLN.length];
  const DEALS = [
    { id:"gym", t:"Two gyms", dot:1, lo:1, n:["City Gym", "Park Gym"], x:{ n:"weeks", one:"week", many:"weeks" }, y:{ n:"cost so far", $:1 }, say:(n, L) => L.b ? `${n} costs ${dM(L.b)} to join, and then ${dM(L.m)} a week.` : `${n} costs ${dM(L.m)} a week, with nothing to pay to join.`, q:"Which gym is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} wants to go for ${x}.`, bw:"To join", mw:"Each week", bs:5, ms:1, bM:60, mM:30, wf:(n, b) => `What if ${n} cost ${dM(b)} to join?`,
      v:[[20, 10, 0, 15, "sm"], [30, 10, 0, 15, "sm"], [45, 10, 0, 25, "md"], [40, 12, 10, 18, "d"], [30, 12, 10, 12, "sd"], [50, 15, 10, 25, "p"]] },
    { id:"bikes", t:"Hiring a bike", lo:1, n:["Harbour Bikes", "Bay Bikes"], x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"cost", $:1 }, say:(n, L) => L.b ? `${n} charges ${dM(L.b)}, and then ${dM(L.m)} an hour.` : `${n} charges ${dM(L.m)} an hour, and nothing else.`, q:"Which one is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} wants a bike for ${x}.`, bw:"To start", mw:"Each hour", bs:1, ms:1, bM:20, mM:12, wf:(n, b) => `What if ${n} charged ${dM(b)} to start?`,
      v:[[10, 4, 0, 6, "sm"], [12, 4, 0, 8, "sm"], [15, 4, 0, 10, "md"], [6, 5, 14, 3, "sm"], [12, 5, 5, 7, "d"], [10, 4, 6, 4, "md"], [9, 6, 3, 4, "p"]] },
    { id:"candle", t:"Two candles", n:["The red candle", "The blue candle"], x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"height", s:"cm" }, say:(n, L) => `${n} is ${L.b} cm tall. It burns down ${-L.m} cm every hour.`, hw:"the higher line is the taller candle", q:"Which candle is taller?", is:n => `${n} is taller`, by:(n, d) => `${n} is ${vs(d)} cm taller`, eq:"are the same height", wh:["When are they the same height?", "When would they be the same height?"], cu:(i, x) => `They have been burning for ${x}.`, bw:"Height", mw:"Burns", bs:1, ms:1, bM:30, mM:4, dn:1, wf:(n, b) => `What if ${low1(n)} were ${b} cm tall?`,
      v:[[20, -2, 12, -1, "md"], [18, -3, 12, -1, "m"], [24, -3, 16, -1, "md"], [22, -4, 12, -2, "dp"], [16, -2, 10, -2, "d"]] },
    { id:"save", t:"Saving up", dot:1, n:["Mia", "Theo"], x:{ n:"weeks", one:"week", many:"weeks" }, y:{ n:"savings", $:1 }, say:(n, L) => L.b ? `${n} has ${dM(L.b)}, and saves ${dM(L.m)} a week.` : `${n} has nothing yet, and saves ${dM(L.m)} a week.`, hw:"the higher line has more", q:"Who has more?", is:n => `${n} has more`, by:(n, d) => `${n} has ${dM(d)} more`, eq:"have the same", wh:["When do they have the same?", "When would they have the same?"], cu:(i, x) => `They have been saving for ${x}.`, bw:"To begin", mw:"Each week", bs:10, ms:5, bM:120, mM:40, wf:(n, b) => `What if ${n} had ${dM(b)} to begin with?`,
      v:[[60, 5, 0, 20, "sm"], [50, 10, 10, 20, "sm"], [80, 10, 20, 25, "md"], [40, 15, 10, 15, "sm"], [90, 10, 30, 25, "d"], [70, 5, 0, 15, "p"]] },
    { id:"swim", t:"Going swimming", dot:1, lo:1, n:["The pass", "Paying each time"], x:{ n:"swims", one:"swim", many:"swims" }, y:{ n:"cost so far", $:1 }, say:(n, L) => L.b ? `${n} costs ${dM(L.b)}, and then ${dM(L.m)} a swim.` : `${n} costs ${dM(L.m)} a swim.`, q:"Which is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} wants to go for ${x}.`, bw:"To buy", mw:"Each swim", bs:1, ms:1, bM:40, mM:12, wf:(n, b) => `What if ${low1(n)} cost ${dM(b)} to buy?`,
      v:[[30, 2, 0, 7, "m"], [24, 2, 0, 8, "sm"], [25, 2, 0, 8, "p"], [35, 3, 0, 9, "p"]] },
    { id:"data", t:"Two phone plans", lo:1, pr:"At", n:["The no‑limit plan", "The pay‑as‑you‑go plan"], x:{ n:"gigabytes", one:"gigabyte", many:"gigabytes" }, y:{ n:"cost for a month", $:1 }, say:(n, L) => L.m ? `${n} costs ${dM(L.b)} a month, and ${dM(L.m)} for every gigabyte.` : `${n} costs ${dM(L.b)} a month, however much you use.`, q:"Which plan is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `${dNm(i)} uses ${x} a month.`, bw:"A month", mw:"Each GB", bs:1, ms:1, bM:50, mM:8, wf:(n, b) => `What if ${low1(n)} cost ${dM(b)} a month?`,
      v:[[30, 0, 10, 2, "md"], [30, 0, 12, 3, "md"], [40, 0, 15, 5, "d"], [35, 0, 10, 4, "p"]] },
    { id:"shirt", t:"Printing shirts", dot:1, lo:1, pr:"For", n:["InkWorks", "Print Shed"], x:{ n:"shirts", one:"shirt", many:"shirts" }, y:{ n:"cost", $:1 }, say:(n, L) => L.b ? `${n} charges ${dM(L.b)} to set up, and then ${dM(L.m)} a shirt.` : `${n} charges ${dM(L.m)} a shirt, with nothing to set up.`, q:"Which one is cheaper?", is:n => `${n} is cheaper`, by:(n, d) => `${n} is ${dM(d)} cheaper`, eq:"cost the same", wh:["When do they cost the same?", "When would they cost the same?"], cu:(i, x) => `A team wants ${x}.`, bw:"To set up", mw:"Each shirt", bs:5, ms:1, bM:80, mM:20, wf:(n, b) => `What if ${n} charged ${dM(b)} to set up?`,
      v:[[40, 6, 0, 10, "m"], [30, 5, 0, 8, "m"], [60, 5, 20, 10, "d"], [50, 6, 0, 10, "p"]] },
    { id:"tank", t:"Two water tanks", n:["The first tank", "The second tank"], x:{ n:"minutes", one:"minute", many:"minutes" }, y:{ n:"water", s:"L" }, say:(n, L) => L.m < 0 ? `${n} has ${L.b} L in it, and loses ${-L.m} L a minute.` : L.b ? `${n} has ${L.b} L in it, and gets ${L.m} L more a minute.` : `${n} is empty, and gets ${L.m} L more a minute.`, hw:"the higher line is the tank with more in it", q:"Which tank has more water?", is:n => `${n} has more`, by:(n, d) => `${n} has ${vs(d)} L more`, eq:"hold the same", wh:["When do they hold the same?", "When would they hold the same?"], cu:(i, x) => `It has been ${x}.`, bw:"To begin", mw:"A minute", bs:10, ms:5, bM:150, mM:30, sg:1, wf:(n, b) => `What if ${low1(n)} had ${b} L to begin with?`,
      v:[[100, -10, 0, 15, "md"], [120, -20, 0, 20, "m"], [90, -10, 10, 10, "d"], [110, -15, 20, 15, "d"], [80, -10, 5, 20, "p"]] }
  ];
  const low1 = n => n.replace(/^(The|Paying) /, w => w.toLowerCase()), dM = v => `$${isInt(v) ? vs(v) : v.toFixed(2)}`, dXw = (D, x) => `${vs(x, 2)} ${x === 1 ? D.x.one : D.x.many}`, dYw = (D, y) => D.y.$ ? dM(y) : `${vs(y)}${D.y.s ? ` ${D.y.s}` : ""}`;
  const dealOf = (id, i) => { const D = DEALS.find(d => d.id === id), v = D.v[i]; return Object.assign({}, D, { i, L:[{ b:v[0], m:v[1] }, { b:v[2], m:v[3] }], lv:v[4] }); };
  /* ================= relate/dotline.js: real situations whose graph is dots, or a line, and where it stops (the Stage 4 Linear relationships series) =================
     After util.js. y = mx + b in every one. Made-up numbers are made up.
       DLS      the bank. dot: only whole numbers of x mean anything · t a title · say(m, b, z) the situation in words · x { n the title of the axis, one, many } · y { n, one, many, $ money, s a unit written after a number }
                v the numbers: [m, b, z something else it needs, the levels as letters: s sweet, m mild, d medium, p spicy] · x0 where it starts (0 if it isn't said) · end(m, b, z) where it stops, or nothing · endW why it stops · onW why it doesn't
                half why x = 2.5 means something here, or doesn't · ask(c) a question that starts from y = c · up, down: with a number of things, round to the next one or the last one · after: an answer is said as "after 3 hours"
       dlOf(id, i) one of them with its numbers, as { id, i, m, b, z, S, x0, x1 } · dlX(D, v), dlY(D, v) a value with its unit · dlN(S, i) what x (0) or y (1) is, in a sentence · dlRow(D) where it is on the graph: { xr, yr, xs the whole numbers that count } */
  const DLS = [
    { id:"tables", dot:1, t:"Tables in a row", say:(m, b) => `Tables are pushed together in a row. The first one seats ${m + b} people, and every extra one seats ${m} more.`, x:{ n:"tables", one:"table", many:"tables" }, y:{ n:"people", one:"person", many:"people" }, v:[[2, 2, 0, "sd"], [3, 2, 0, "smd"], [4, 2, 0, "sdp"]], x0:1, onW:"There could always be one more table.", half:"You can’t have half a table with people sitting at it.", ask:c => `${c} people are coming. How many tables do they need?`, up:1 },
    { id:"squares", dot:1, t:"Squares from matches", say:(m, b) => `Squares are made in a row from matches. The first one takes ${m + b} matches, and every extra one takes ${m} more.`, x:{ n:"squares", one:"square", many:"squares" }, y:{ n:"matches", one:"match", many:"matches" }, v:[[3, 1, 0, "sdp"]], x0:1, onW:"There could always be one more square.", half:"Half a square isn’t a square.", ask:c => `There are ${c} matches. How many squares can be made?`, down:1 },
    { id:"triangles", dot:1, t:"Triangles from matches", say:(m, b) => `Triangles are made in a row from matches. The first one takes ${m + b} matches, and every extra one takes ${m} more.`, x:{ n:"triangles", one:"triangle", many:"triangles" }, y:{ n:"matches", one:"match", many:"matches" }, v:[[2, 1, 0, "sd"]], x0:1, onW:"There could always be one more triangle.", half:"Half a triangle isn’t one of the triangles in the row.", ask:c => `There are ${c} matches. How many triangles can be made?`, down:1 },
    { id:"tickets", dot:1, t:"Concert tickets", say:(m, b) => `Tickets are $${m} each, and there is a booking fee of $${b} for the whole order.`, x:{ n:"tickets", one:"ticket", many:"tickets" }, y:{ n:"cost", $:1 }, v:[[10, 5, 0, "sd"], [12, 4, 0, "mdp"], [15, 6, 0, "dp"], [8, 3, 0, "sd"]], x0:1, onW:"You could always buy one more ticket.", half:"You can’t buy half a ticket.", ask:c => `You have $${c}. How many tickets can you buy?`, down:1 },
    { id:"cards", dot:1, t:"Card packets", say:(m, b) => `You have ${b} cards. There are ${m} more in every packet.`, x:{ n:"packets", one:"packet", many:"packets" }, y:{ n:"cards", one:"card", many:"cards" }, v:[[6, 5, 0, "sd"], [4, 7, 0, "sd"], [10, 6, 0, "sdp"], [8, 3, 0, "dp"]], onW:"You could always buy one more packet.", half:"You can’t buy half a packet.", ask:c => `How many packets do you need to have ${c} cards?`, up:1 },
    { id:"goals", dot:1, t:"A footy score", say:(m, b) => `A team has ${b} points. Every goal is worth ${m} more.`, x:{ n:"goals", one:"goal", many:"goals" }, y:{ n:"points", one:"point", many:"points" }, v:[[6, 8, 0, "sd"], [6, 13, 0, "sdp"], [6, 2, 0, "sd"]], onW:"They could always kick one more goal.", half:"There is no such thing as half a goal.", ask:c => `How many more goals do they need to have ${c} points?`, up:1 },
    { id:"fridays", dot:1, t:"Every Friday", say:(m, b) => `You have $${b}. Your aunt gives you $${m} every Friday.`, x:{ n:"Fridays", one:"Friday", many:"Fridays" }, y:{ n:"money", $:1 }, v:[[5, 20, 0, "sd"], [10, 15, 0, "sd"], [8, 12, 0, "dp"]], onW:"It goes on for as long as she does.", half:"The money comes on Fridays. Nothing is added in between.", ask:c => `How many Fridays until you can buy a game for $${c}?`, up:1 },
    { id:"chairs", dot:1, t:"A stack of chairs", say:(m, b) => `One chair is ${m + b} cm high. Every extra chair makes the stack ${m} cm higher.`, x:{ n:"chairs", one:"chair", many:"chairs" }, y:{ n:"height", s:"cm" }, v:[[8, 72, 0, "p"], [10, 70, 0, "dp"], [5, 75, 0, "p"]], x0:1, onW:"The equation always has room for one more chair, even if the stack would fall over.", half:"You can’t put half a chair on the stack.", ask:c => `A shelf is ${c} cm high. How many chairs can be stacked under it?`, down:1 },
    { id:"rides", dot:1, t:"Rides at the fair", say:(m, b) => `You have $${b}. Every ride costs $${-m}.`, x:{ n:"rides", one:"ride", many:"rides" }, y:{ n:"money left", $:1 }, v:[[-6, 40, 0, "mdp"], [-5, 30, 0, "m"], [-8, 50, 0, "dp"], [-4, 30, 0, "md"]], end:(m, b) => Math.floor(b / -m + 1e-9), endW:"there isn’t enough money for another ride", half:"You can’t go on half a ride.", ask:c => `After how many rides is there $${c} left?`, after:1 },
    { id:"biscuits", dot:1, t:"A tin of biscuits", say:(m, b) => `There are ${b} biscuits in a tin. Everyone who comes takes ${-m}.`, x:{ n:"people", one:"person", many:"people" }, y:{ n:"biscuits left", one:"biscuit", many:"biscuits" }, v:[[-4, 30, 0, "mdp"], [-3, 24, 0, "m"], [-5, 42, 0, "dp"]], end:(m, b) => Math.floor(b / -m + 1e-9), endW:"there aren’t enough biscuits for the next person", half:"Half a person can’t take any biscuits.", ask:c => `After how many people are there ${c} biscuits left?`, after:1 },
    { id:"bus", dot:1, t:"Getting on the bus", say:(m, b, z) => `There are ${b} people on a bus, and nobody gets off. At every stop, ${m} more get on. It holds ${z}.`, x:{ n:"stops", one:"stop", many:"stops" }, y:{ n:"people", one:"person", many:"people" }, v:[[3, 4, 40, "mdp"], [4, 6, 50, "md"], [5, 3, 48, "dp"]], end:(m, b, z) => Math.floor((z - b) / m + 1e-9), endW:"the bus is full", half:"Nobody gets on halfway between two stops.", ask:c => `After how many stops are there ${c} people on the bus?`, after:1 },

    { id:"candle", t:"A candle", say:(m, b) => `A candle is ${b} cm tall. It burns down ${vs(-m)} cm every hour.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"height", s:"cm" }, v:[[-2, 20, 0, "m"], [-3, 24, 0, "md"], [-2, 15, 0, "dp"], [-4, 18, 0, "p"]], end:(m, b) => b / -m, endW:"the candle has burnt right down", half:"2½ hours after it is lit, it is still burning.", ask:c => `When is it ${c} cm tall?`, after:1 },
    { id:"tank", t:"Filling a tank", say:(m, b, z) => `A tank has ${b} L of water in it, and holds ${z} L. A hose puts in ${m} L every minute.`, x:{ n:"minutes", one:"minute", many:"minutes" }, y:{ n:"water", s:"L" }, v:[[4, 10, 50, "smd"], [5, 15, 60, "md"], [6, 8, 50, "s"], [4, 12, 50, "p"]], end:(m, b, z) => (z - b) / m, endW:"the tank is full", half:"The water keeps running between one minute and the next.", ask:c => `When is there ${c} L in it?`, after:1 },
    { id:"leak", t:"A leaking barrel", say:(m, b) => `There is ${b} L of water in a barrel. Every hour, ${-m} L leaks out.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"water left", s:"L" }, v:[[-5, 45, 0, "m"], [-4, 30, 0, "dp"], [-6, 45, 0, "dp"]], end:(m, b) => b / -m, endW:"the barrel is empty", half:"It leaks all the time, not only when an hour is up.", ask:c => `When is there ${c} L left?`, after:1 },
    { id:"walk", t:"Walking home", say:(m, b) => `You are ${b} km from home. You walk back at ${-m} km an hour.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"distance from home", s:"km" }, v:[[-4, 12, 0, "m"], [-5, 20, 0, "m"], [-4, 14, 0, "dp"], [-4, 18, 0, "p"]], end:(m, b) => b / -m, endW:"you are home", half:"You are somewhere on the way at every moment.", ask:c => `When are you ${c} km from home?`, after:1 },
    { id:"cold", t:"A cold night", say:(m, b, z) => `At 6 pm it is ${b} °C. It gets ${-m} degrees colder every hour, until ${z - 6} am.`, x:{ n:"hours after 6 pm", one:"hour", many:"hours" }, y:{ n:"temperature", s:"°C" }, v:[[-3, 12, 8, "mdp"], [-2, 10, 8, "md"], [-4, 14, 7, "dp"]], end:(m, b, z) => z, endW:"it doesn’t get any colder after that", half:"At half past 8 there is still a temperature.", ask:c => `When is it ${vs(c)} °C?`, after:1 },
    { id:"ribbon", t:"Cutting a ribbon", say:(m, b) => `A ribbon is ${b} m long. You cut a piece off the end.`, x:{ n:"metres cut off", one:"metre", many:"metres" }, y:{ n:"metres left", s:"m" }, v:[[-1, 12, 0, "m"], [-1, 8, 0, "md"], [-1, 7.5, 0, "p"]], end:(m, b) => b, endW:"there is no more ribbon to cut", half:"You can cut off a piece that is 2.5 m long.", ask:c => `How much do you cut off to leave ${c} m?` },
    { id:"apples", t:"Apples by weight", say:(m, b) => `Apples are $${m} a kilogram, and you pay $${b} for a bag.`, x:{ n:"kilograms", one:"kg", many:"kg" }, y:{ n:"cost", $:1 }, v:[[4, 1, 0, "sdp"], [5, 2, 0, "sd"], [6, 1, 0, "dp"]], onW:"You could always buy some more.", half:"You can buy 2.5 kg of apples.", ask:c => `What weight can you buy for $${c}?` },
    { id:"plant", t:"A growing plant", say:(m, b, z) => `A plant is ${b} cm tall. It grows ${vs(m)} cm every week, for ${z} weeks.`, x:{ n:"weeks", one:"week", many:"weeks" }, y:{ n:"height", s:"cm" }, v:[[2, 3, 8, "smd"], [3, 4, 6, "smd"], [4, 5, 7, "dp"]], end:(m, b, z) => z, endW:"it has stopped growing", half:"It is growing all week, not only on one day.", ask:c => `When is it ${c} cm tall?`, after:1 },
    { id:"battery", t:"A phone battery", say:(m, b) => `A phone is at ${b}%. It uses ${-m}% of its battery every hour.`, x:{ n:"hours", one:"hour", many:"hours" }, y:{ n:"battery left", s:"%" }, v:[[-10, 80, 0, "m"], [-20, 90, 0, "dp"], [-8, 100, 0, "p"]], end:(m, b) => b / -m, endW:"the battery is flat", half:"It is running down all the time.", ask:c => `When is it at ${c}%?`, after:1 },
    { id:"diver", t:"A scuba diver", say:(m, b, z) => `A diver leaves the surface and goes down ${-m} m every minute. The sea floor is ${z} m down.`, x:{ n:"minutes", one:"minute", many:"minutes" }, y:{ n:"height above the surface", s:"m" }, v:[[-3, 0, 24, "md"], [-4, 0, 30, "dp"], [-6, 0, 27, "p"]], end:(m, b, z) => z / -m, endW:"the diver has reached the sea floor", half:"The diver is somewhere on the way down at every moment.", ask:c => `When is the diver at ${vs(c)} m?`, after:1 },
    { id:"spring", t:"A stretching spring", say:(m, b, z) => `A spring is ${b} cm long. Every kilogram you hang on it stretches it ${m} cm more. It can hold ${z} kg.`, x:{ n:"kilograms", one:"kg", many:"kg" }, y:{ n:"length", s:"cm" }, v:[[2, 10, 8, "smd"], [3, 8, 6, "md"], [4, 9, 7.5, "p"]], end:(m, b, z) => z, endW:"any more would be too heavy for it", half:"You can hang 2.5 kg on it.", ask:c => `What weight makes it ${c} cm long?` },
    { id:"fabric", t:"Buying fabric", say:(m, b) => `Fabric is $${m} a metre, and it costs $${b} to have it delivered.`, x:{ n:"metres", one:"metre", many:"metres" }, y:{ n:"cost", $:1 }, v:[[6, 5, 0, "sd"], [8, 4, 0, "sdp"], [10, 7, 0, "dp"]], onW:"You could always buy some more.", half:"You can buy 2.5 m of fabric.", ask:c => `How many metres can you buy for $${c}?` }
  ];
  const dlOf = (id, i) => { const S_ = DLS.find(s => s.id === id), [m, b, z] = S_.v[i], e = S_.end ? r6(S_.end(m, b, z)) : null; return { id, i, m, b, z, S:S_, x0:S_.x0 || 0, x1:e }; };
  const dlX = (D, v, dp) => { const x = D.S.x; return `${vs(v, dp)} ${Math.abs(v - 1) < 1e-9 ? x.one : x.many}`.trim(); }, dlY = (D, v) => { const y = D.S.y; return y.$ ? money(v) : y.s === "%" ? `${vs(v)}%` : y.s ? `${vs(v)} ${y.s}` : `${vs(v)} ${v === 1 ? y.one : y.many}`; };
  const dlN = (S_, i) => { const z = i ? S_.y : S_.x; return i && !z.one ? z.n : `number of ${z.n}`; };
  function dlRow(D){ const top = D.x1 != null ? Math.max(4, Math.ceil(D.x1) + 1) : D.x0 + 8, last = D.x1 != null ? Math.floor(D.x1 + 1e-9) : top - 1, xs = []; for(let x = D.x0; x <= last; x++) xs.push(x); const e = D.x1 != null ? D.x1 : top, Y = [D.m * D.x0 + D.b, D.m * e + D.b, 0]; return { xr:[0, top], yr:[Math.min(...Y), Math.max(...Y)], xs, last }; }
  return { PATS, cntP, figP, figG, GRP, grpC, WD, LINP, BY, nounP, mP, bP, sayP, DEALS, dealOf, low1, dM, dXw, dYw, DLS, dlOf, dlX, dlY, dlN, dlRow, dNm };
})();
ENG.w3 = (function(HOOK){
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
     WHERE IS THE 3?: settings
     ===================================================================== */
  const STORE = "mmt.whereIsThe3.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Point to it", 2:"Change one", 3:"Who is lying?", 4:"Start anywhere" };
  const SET0 = { tab:1, lev:"mix", team:"one", what:true };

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


  /* ================= relate/bars.js: bars that stand side by side until their tops make a graph (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js and grow.js. Every bar is built from its start (blue) and its steps. Its last step is darker: always the same size when the relationship adds,
     and always the same part of everything under it when it multiplies.
       nice(per, px) the smallest 1, 2 or 5 (× 10, × 100 …) whose numbers stand px apart · axB the axes for bars: the upright one at the left edge, o.id: a different set of axes, that fades in instead of moving; numbers that fade in and out while the scale glides
       barsS the bars of a relationship up to x (part of a bar while it is being made: o.how "copy" shows the bar before sliding across and then growing) · geoW between two windows: the height glides by multiplying */
  const nice = (per, px) => { let k = Math.pow(10, Math.floor(Math.log10(px / per) - 1e-9)); for(let i = 0; i < 9; i++) for(const s of [1, 2, 5]) { const v = s * k * Math.pow(10, i); if(v * per >= px - 1e-9) return v; } return k; };
  const nTicks = (hi, st) => { const a = []; for(let i = 0; i * st <= hi * (1 + 1e-9) && i < 400; i++) a.push(+(i * st).toPrecision(10)); return a; };
  const BAR = { start:"#93c5fd", add:["#fed7aa", "#fb923c", "#c2410c"], mul:["#ddd6fe", "#a78bfa", "#6d28d9"], grey:["#cbd5e1", "#94a3b8", "#334155"], teal:["#99f6e4", "#2dd4bf", "#0f766e"] };
  const geoW = (a, b, t) => ({ x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:0, y1:Math.exp(lerp(Math.log(a.y1), Math.log(b.y1), t)) });
  /* o = { xs steps allowed for the numbers along the bottom, xf, yf number → words, xt, yt titles, o opacity, at0 the upright axis goes through x = 0 when that is in the window, vg upright grid lines, xty the bottom title further down (a marker sits between) } */
  function axB(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, op = o.o == null ? 1 : o.o, id = o.id || "", L1 = [], L2 = [], yf = o.yf || (v => sg(v)), hY = Math.max(30, u * 2.3), bx = o.at0 && F.x0 < -1e-9 ? Math.min(F.X(0), F.R) : F.x, by = F.y0 < -1e-9 ? F.Y(0) : F.B, inY = bx > F.x + 1; let h = "", h2 = "";
    if(op <= .003) return;
    const st = nice(F.sy, hY), prv = st / 2, m1 = +(prv / Math.pow(10, Math.floor(Math.log10(prv) + 1e-9))).toFixed(6), near = (m1 === 1 || m1 === 5) && G.e < 1 ? seg(prv * F.sy, hY * .72, hY) * seg(1 - G.e, 0, .08) * seg(G.e, 0, .05) : 0;
    nTicks(F.y1, st).forEach(y => { if(y > 0) h += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(y > 0 || !(o.y0off || inY)) L1.push({ x:bx - u * .42, y:F.Y(y) + fs * .34, a:"end", h:yf(y), halo:true }); });
    if(near > .02) nTicks(F.y1, prv).forEach(y => { if(Math.abs(y / st - Math.round(y / st)) < 1e-6) return; h2 += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; L2.push({ x:bx - u * .42, y:F.Y(y) + fs * .34, a:"end", h:yf(y), halo:true }); });
    const xf = o.xf || (v => vs(v)), X = (o.xs || [1, 2, 5, 10, 20, 50, 100]), wide = s => txW(xf(Math.floor(F.x1 / s + 1e-9) * s), fs) + u * .75, xl = X.find(s => s * F.sx >= wide(s)) || X[X.length - 1], xa = [];
    for(let i = Math.ceil(F.x0 / xl - 1e-9); i * xl <= F.x1 + 1e-9; i++){ const x = r6(i * xl), px = F.X(x); if(inY && x === 0) continue; if(px > F.x + 1 && px < F.R + 1) xa.push({ x:px, y:by + fs * 1.25, a:"middle", h:xf(x), halo:by < F.B - 1 }); }
    if(o.vg) for(let i = Math.ceil(F.x0 / xl - 1e-9); i * xl <= F.x1 + 1e-9; i++) h += `M${f1(F.X(i * xl))} ${f1(F.y)}V${f1(F.B)}`;
    sp.push(rawS("axG" + id, `<path d="${h}" stroke="${COL.grid}" stroke-width="1" fill="none"/>${h2 ? `<path d="${h2}" stroke="${COL.grid}" stroke-width="1" fill="none" opacity="${near.toFixed(2)}"/>` : ""}`, { z:0, o:op }));
    sp.push(rawS("axL", `<path d="M${f1(bx)} ${f1(F.y - u * .3)}V${f1(F.B)}M${f1(F.x)} ${f1(by)}H${f1(F.R + u * .4)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}zM${f1(F.R + u * .72)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`, { z:2, o:op }));
    sp.push({ t:"nums", k:"nY" + id, list:L1, fs, o:op, z:0 }, { t:"nums", k:"nX" + id, list:xa, fs, o:op, z:0 }); if(L2.length) sp.push({ t:"nums", k:"nY2" + id, list:L2, fs, o:op * near, z:0 });
    const ts = Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + id, (F.x + F.R) / 2, F.B + (by < F.B - 1 ? fs * .5 : fs * 1.25) + ts * 1.5 + (o.xty || 0), o.xt, { cls:"ui", fs:ts, c:COL.line, o:op, fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + id, o.ytx == null ? bx - u * .3 : o.ytx, F.y - u * .98, o.yt, { cls:"ui", fs:ts, c:COL.line, a:"start", o:op, fix:true, z:2 }));
  }
  const rcB = (x, y, w, h, fill, ex) => h < .35 ? "" : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${h.toFixed(2)}" fill="${fill}"${ex || ""}/>`;
  /* one finished bar: v(j) its height after j steps */
  function barH(F, v, i, x, w, C, o){
    const Y = y => Math.max(F.Y(y), F.y - 3), B = F.B, vi = v(i), top = Y(vi); let h = "";
    if(i > (o.i0 || 0) && (vi < v(i - 1) - 1e-12 || vi < v(o.i0 || 0) - 1e-12)){   /* it went down: what was there, dashed */
      const t0 = Y(v(i - 1)); h = rcB(x, top, w, B - top, C[0]); if(o.lost !== false && top - t0 > 2) h += `<rect x="${f1(x + 1)}" y="${f1(t0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(top - t0 - 1)}" fill="${C[1]}" fill-opacity=".16" stroke="${C[1]}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
      return h;
    }
    const s0 = o.start === false ? 0 : v(o.i0 || 0), ys = Y(s0), lp = i > (o.i0 || 0) ? Y(v(i - 1)) : ys;
    if(s0 > 0) h += rcB(x, ys, w, B - ys, BAR.start);
    if(i > (o.i0 || 0)){ if(ys - lp > .3) h += rcB(x, lp, w, ys - lp, C[0]); h += rcB(x, top, w, lp - top, C[1]); let m = ""; for(let j = (o.i0 || 0); j < i; j++){ const y = Y(v(j)), y2 = Y(v(j + 1)); if(y - y2 > 5 && y < B - 1) m += `M${f1(x)} ${f1(y)}h${f1(w)}`; } if(m) h += `<path d="${m}" stroke="#fff" stroke-width="1.5"/>`; }
    return h;
  }
  /* o = { v(j) heights, i0 first bar, at(j) where bar j stands (x), dx to one side (parts of a gap), w width (parts of a gap), gap (1), C colours, how, start, lost, i1 the last bar there is } */
  function barsS(sp, key, F, n, o){
    const gap = (o.gap || 1) * F.sx, w = clamp(gap * o.w, 1.6, o.wm || 60), off = (o.dx || 0) * gap, at = o.at || (j => j), v = o.v, i0 = o.i0 || 0, m = Math.floor(n + 1e-6), t = n - m, px = j => F.X(at(j)) + off - w / 2; let h = "";
    for(let i = i0; i <= m; i++) if(px(i) + w > F.x - 1 && px(i) < F.R + w) h += barH(F, v, i, px(i), w, o.C, o);
    if(t > 1e-6 && (o.i1 == null || m < o.i1)){
      const a = v(m), b = v(m + 1), y0 = F.Y(a), y1 = F.Y(b);
      if(o.how === "copy"){
        const s = ease(seg(t, 0, .42)), g = ease(seg(t, .46, .92)), x = lerp(px(m), px(m + 1), s);
        if(b < a){ h += rcB(x, lerp(y0, y1, g), w, F.B - lerp(y0, y1, g), o.C[0]); if(g > .02) h += `<rect x="${f1(x + 1)}" y="${f1(y0 + 1)}" width="${f1(Math.max(.5, w - 2))}" height="${f1(Math.max(0, (y1 - y0) * g - 1))}" fill="${o.C[1]}" fill-opacity=".16" stroke="${o.C[1]}" stroke-width="1.4" stroke-dasharray="4 3"/>`; }
        else {
          const z = y0 - y1, half = o.mul && z <= F.B - y0 + .5; h += barH(F, v, m, x, w, o.C, o);
          if(g > .01) h += half ? rcB(x, y0 - z * g, w, z, o.C[1], ` fill-opacity="${(.55 + .45 * g).toFixed(2)}" stroke="#fff" stroke-width="1"`) : o.mul ? rcB(x, y0 - z * g, w, z * g, o.C[1]) : rcB(x, y1 - (1 - g) * G.u * 2.2, w, z, o.C[1], ` fill-opacity="${g.toFixed(2)}"`);
        }
      } else { const g = ease(t); h += `<g opacity="${seg(t, 0, .4).toFixed(2)}">` + rcB(px(m + 1), F.B - (F.B - y1) * g, w, (F.B - y1) * g, o.C[1]) + `</g>`; }
    }
    sp.push(rawS(key, h, { z:1, o:o.o == null ? 1 : o.o }));
    return { w, off };
  }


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


  /* ================= relate/figures.js: the figures of a pattern, piece by piece (Stage 4 Linear series) =================
     After util.js and stage.js. The page loads visual-patterns/patterns.js first (window.MMT_VP): the same library as Visual Patterns and its worksheet, which this file never changes.
     A piece keeps its name from one figure to the next, so we know when it arrived: in figure 0 (the start), or with step 1, 2, 3 … So the same figure can be coloured by when its pieces came.
       figP(id, n) { P the pieces, each with .b the step it came with (0 = the start), T the tables under them, box, n how many } · cntP(id, n) how many, without drawing
       pieceG(e, s, fill, edge) one piece at size s (px for one unit), drawn round (0, 0), its own middle · midP(e) its middle, in units
       figG(id, n, x, y, s, col, o) a whole figure as one drawing, its box's middle at (x, y); col(piece) → [fill, edge] or null for a piece that isn't there
       GRP the colours: the start, then two oranges in turn · mix2C(a, b, t) between two of them (stage.js has mixC)
       rowL(b, id, ns, o) where figures ns stand, in a row (or in two rows, if they come out bigger that way): { s, at:{ n:{ x, y } }, lab:{ n:[x, y] } }. o = { all the figures to leave room for, s a size to keep, cap the biggest size, lh } · mixRow(A, B, t) between two of them
       moveG(id, nA, A, nB, B, s, t, col) figure nB made from figure nA: the pieces they share slide across, and the new ones arrive */
  const VPL = window.MMT_VP, PATS = Object.fromEntries(VPL.PATTERNS.map(p => [p.id, p])), FIGC = new Map();
  const mix2C = (a, b, t) => [mixC(a[0], b[0], t), mixC(a[1], b[1], t)];
  const cntP = (id, n) => VPL.countOf(PATS[id], n);
  const GRP = { st:["#60a5fa", "#1e40af"], up:[["#fb923c", "#9a3412"], ["#fdba74", "#b45309"]], pl:["#e2e8f0", "#64748b"], new:["#fb923c", "#9a3412"], ans:["#86efac", "#166534"], pu:["#c4b5fd", "#5b21b6"] };
  const grpC = b => b ? GRP.up[(b - 1) % 2] : GRP.st;
  function figP(id, n){
    const key = id + ":" + n; if(FIGC.has(key)) return FIGC.get(key); const F = VPL.figure(PATS[id], n); if(!F){ FIGC.set(key, null); return null; }
    const bk = n > 0 ? figP(id, n - 1) : null, old = new Map(bk ? bk.P.map(z => [z.e.id, z.b]) : []), P = F.filter(e => e.count !== false).map(e => ({ e, b:old.has(e.id) ? old.get(e.id) : n })), T = F.filter(e => e.count === false), box = VPL.boxOf(F) || { minX:0, maxX:0, minY:0, maxY:0, w:0, h:0 };
    const r = { P, T, box, n:P.length }; FIGC.set(key, r); return r;
  }
  const midP = e => VPL.elCentre(e), f2 = v => String(Math.round(v * 100) / 100);
  function pieceG(e, s, fill, edge, lw){
    const w = lw || Math.max(.7, Math.min(1.8, s * .055)), st = `fill="${fill}" stroke="${edge}" stroke-width="${f2(w)}"`;
    if(e.t === "sq"){ const a = s * .93; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(s * .1)}" ${st}/>`; }
    if(e.t === "dot") return `<circle r="${f2(e.r * s)}" ${st}/>`;
    if(e.t === "seat"){ const a = e.s * s; return `<rect x="${f2(-a / 2)}" y="${f2(-a / 2)}" width="${f2(a)}" height="${f2(a)}" rx="${f2(a * .16)}" transform="rotate(${f2(e.a)})" ${st}/>`; }
    if(e.t === "stick"){ const L = (e.L - .12) * s, h = Math.max(.15 * s, 2.4), hx = (e.headAtStart ? -1 : 1) * (e.L / 2 - .19) * s; return `<g transform="rotate(${f2(e.a)})"><rect x="${f2(-L / 2)}" y="${f2(-h / 2)}" width="${f2(L)}" height="${f2(h)}" rx="${f2(h / 2)}" ${st}/><ellipse cx="${f2(hx)}" rx="${f2(.11 * s)}" ry="${f2(h * .68)}" fill="${edge}"/></g>`; }
    if(e.t === "cube"){ const H = VPL.H3, q = (x, y, z) => `${f2(((x - z) * H) * s)},${f2(((x + z) * .5 - y + .15) * s)}`, m = (c, t) => mixC(c, t > 0 ? "#ffffff" : "#0f172a", Math.abs(t)), g = (p, c) => `<polygon points="${p.join(" ")}" fill="${c}" stroke="${edge}" stroke-width="${f2(w)}" stroke-linejoin="round"/>`; return g([q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)], m(fill, .42)) + g([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], fill) + g([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], m(fill, -.16)); }
    return "";
  }
  /* pieces in the order they are drawn: cubes from the back to the front */
  const ordP = P => P.length && P[0].e.t === "cube" ? P.slice().sort((a, b) => (a.e.X + a.e.Y + a.e.Z) - (b.e.X + b.e.Y + b.e.Z) || a.e.Y - b.e.Y) : P;
  const tabG = (T, X, Y, s) => T.map(e => `<polygon points="${e.pts.map(p => `${f2(X(p[0]))},${f2(Y(p[1]))}`).join(" ")}" fill="${VPL.TABLE.fill}" stroke="${VPL.TABLE.stroke}" stroke-width="${f2(Math.max(.8, Math.min(2, s * .06)))}" stroke-linejoin="round"/>`).join("");
  function figG(id, n, x, y, s, col, o){
    const F = figP(id, n); if(!F) return ""; const b = o && o.box || F.box, cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2, X = u => x + (u - cx) * s, Y = v => y + (v - cy) * s;
    return tabG(F.T, X, Y, s) + ordP(F.P).map(z => { const c = col(z); if(!c) return ""; const m = midP(z.e); return `<g transform="translate(${f2(X(m[0]))} ${f2(Y(m[1]))})"${c[2] != null ? ` opacity="${f2(c[2])}"` : ""}>${pieceG(z.e, s, c[0], c[1])}</g>`; }).join("");
  }
  /* figures in a row, standing on one line. L = { s, at, lab } */
  const CAPU = { stick:74, sq:46, dot:46, seat:52, cube:46 }, capX = () => clamp(Math.min(G.W / 900, G.H / 470), 1, 1.7), unitCap = id => { const f = figP(id, 2) || figP(id, 1), e = f && f.P[0]; return (CAPU[e ? e.e.t : "sq"] || 46) * capX(); };
  function rowL(b, id, ns, o){
    o = o || {}; const u = G.u, gap = o.gap || u * 1.7, lh = o.lh == null ? u * 2.9 : o.lh, bx = n => { const f = figP(id, n); return f && f.box.w ? f.box : { w:0, h:0, minX:0, maxX:0, minY:0, maxY:0 }; }, mn = o.mn || u * 3.4;
    const plan = R => { const W = Math.min(...R.map(r => (b.w - gap * r.length) / Math.max(.1, r.reduce((a, n) => a + bx(n).w, 0)))), H = (b.h - lh * R.length - gap * .5 * (R.length - 1)) / Math.max(.1, R.reduce((a, r) => a + Math.max(...r.map(n => bx(n).h), .6), 0)); let s = Math.min(W, H, o.cap || unitCap(id)); for(let i = 0; i < 6; i++){ const w = Math.max(...R.map(r => r.reduce((a, n) => a + Math.max(mn, bx(n).w * s) + gap, 0))); if(w > b.w) s *= .92; } return s; };
    const all = o.all || ns, half = Math.ceil(all.length / 2), opts = [[all]]; if(all.length > 2){ opts.push([all.slice(0, half), all.slice(half)]); if(all.length > 3) opts.push([all.slice(0, half + 1), all.slice(half + 1)]); }
    let best = null; opts.forEach((R, i) => { const s = plan(R) * (i ? .86 : 1); if(!best || s > best.k) best = { R, k:s, s:i ? s / .86 : s }; }); const s = o.s || best.s, rows = best.R.map(r => r.filter(n => ns.includes(n))).filter(r => r.length), at = {}, lab = {}, hs = rows.map(r => Math.max(...r.map(n => bx(n).h * s), u * 1.2)), tot = hs.reduce((a, h) => a + h + lh, 0) + gap * .5 * (rows.length - 1); let y = b.y + Math.max(0, (b.h - tot) / 2);
    rows.forEach((r, i) => { const w = r.reduce((a, n) => a + Math.max(mn, bx(n).w * s) + gap, 0); let x = b.x + (b.w - w) / 2; r.forEach(n => { const z = bx(n), c = Math.max(mn, z.w * s) + gap; at[n] = { x:x + c / 2, y:y + hs[i] - z.h * s / 2 }; lab[n] = [x + c / 2, y + hs[i]]; x += c; }); y += hs[i] + lh + gap * .5; }); return { s, at, lab, two:rows.length > 1 };
  }
  const mixRow = (A, B, t) => { if(t <= 0) return A; if(t >= 1) return B; const at = {}, lab = {}; Object.keys(B.at).forEach(n => { const a = A.at[n] || B.at[n], c = B.at[n], p = A.lab[n] || B.lab[n]; at[n] = { x:lerp(a.x, c.x, t), y:lerp(a.y, c.y, t) }; lab[n] = lerp2(p, B.lab[n], t); }); return { s:lerp(A.s, B.s, t), at, lab, two:B.two }; };
  const placesP = (id, n, A, s) => { const F = VPL.figure(PATS[id], n) || [], f = figP(id, n), M = new Map(); if(!f) return M; const cx = (f.box.minX + f.box.maxX) / 2, cy = (f.box.minY + f.box.maxY) / 2; F.forEach(e => { const m = midP(e); M.set(e.id, [A.x + (m[0] - cx) * s, A.y + (m[1] - cy) * s, e]); }); return M; };
  /* keep(piece) false: a piece of figure nA that isn't in figure nB goes along too, and then leaves (back to figure 0) */
  function moveG(id, nA, A, nB, B, s, t, col, o){
    const PA = placesP(id, nA, A, s), PB = placesP(id, nB, B, s), g = ease(seg(t, 0, .62)), nw = seg(t, .6, 1), fA = figP(id, nA), fB = figP(id, nB), bA = new Map(fA.P.map(z => [z.e.id, z])), bB = new Map((fB ? fB.P : []).map(z => [z.e.id, z])), dx = B.x - A.x, dy = B.y - A.y; let T = "", h = "";
    const poly = (e, x, y, op) => { const m = midP(e); return `<polygon points="${e.pts.map(p => `${f2(x + (p[0] - m[0]) * s)},${f2(y + (p[1] - m[1]) * s)}`).join(" ")}" fill="${VPL.TABLE.fill}" stroke="${VPL.TABLE.stroke}" stroke-width="${f2(Math.max(.8, Math.min(2, s * .06)))}" stroke-linejoin="round"${op < 1 ? ` opacity="${f2(op)}"` : ""}/>`; }, L = [];
    PB.forEach(([x, y, e], k) => { const a = PA.get(k), X = a ? lerp(a[0], x, g) : x, Y = a ? lerp(a[1], y, g) : y - (1 - nw) * s * .5, op = a ? 1 : nw; if(op <= .01) return; if(e.count === false) T += poly(e, X, Y, op); else L.push({ e, X, Y, op, z:bB.get(k) }); });
    PA.forEach(([x, y, e], k) => { if(PB.has(k)) return; const op = 1 - nw; if(op <= .01) return; const X = x + dx * g, Y = y + dy * g - nw * s * .9; if(e.count === false) T += poly(e, X, Y, op); else L.push({ e, X, Y, op, z:bA.get(k) }); });
    const ord = L.length && L[0].e.t === "cube" ? L.sort((a, b) => (a.e.X + a.e.Y + a.e.Z) - (b.e.X + b.e.Y + b.e.Z) || a.e.Y - b.e.Y) : L; ord.forEach(q => { const c = col(q.z); h += `<g transform="translate(${f2(q.X)} ${f2(q.Y)})"${q.op < 1 ? ` opacity="${f2(q.op)}"` : ""}>${pieceG(q.e, s, c[0], c[1])}</g>`; }); return T + h;
  }


  /* ================= relate/wall.js: one relationship shown five ways, side by side (Stage 4 Linear series) =================
     After stage.js, graph.js, plane.js, bits.js, parts.js and figures.js. The five are a number pattern, a table, a set of pairs, a graph and an equation, always in that order. A picture (or a story) can stand above them.
     A relationship is y = mx + b: b is the start (blue, everywhere) and m the step (orange, everywhere). Every panel draws the numbers it is given, so one of them can be wrong.
       REPS, RNM                 the five, and their names · linV(m, b, x)
       ruT / ruH(m, b, o)        y = 3x + 2 for the board / as HTML.  o = { col: start blue and step orange, f: the start first }.  A rule that goes down is y = 20 − 3x
       datW(m, b, X)             the numbers for all five.  X = { n how many in the pattern, t the x numbers of the table, p of the pairs, f the start first in the equation } → { pat:{ y }, tab:{ x, y }, prs:{ p }, lin:{ m, b, x }, eq:{ m, b, f } }
       wallB(b, pic, D)          where the panels go: the graph beside the others, or under them on a narrow board (under 24 letters wide, or 350 px). With D, a table or pairs whose x jumps by more than 1 gets more room
       wallS(sp, b, Z)           draws them.  Z = { D (from datW), B, pic: a pattern's id or [line, line] of a story, W the window of the graph, r:{ pat:{ … }, … } }
            for each panel: o how much it shows · hl its edge lit · st, sm its start and its step picked out (0 to 1) · tk 1 a tick, −1 a cross · un 1 only a question mark · ch, d0 how far it has changed from the numbers d0 (lab: “× 2” in place of how much) · bad where to look (a number's place) · cells, cur boxes to fill
       WHIT                      after wallS: places on the panels that can be tapped, by name (step, first, x0, topS …), as [[x, y], …]
       winW(P, xs, ys)           a window for the graph · linAt(F, m, b) its two ends on the plane · midW(old, new, t) numbers on their way from one to the other */
  const REPS = ["pat", "tab", "prs", "lin", "eq"], RNM = { pic:"Picture", pat:"Pattern", tab:"Table", prs:"Pairs", lin:"Graph", eq:"Equation" }, linV = (m, b, x) => r6(m * x + b);
  const WCOL = { edge:"#d5deea", lit:"#2563eb", stF:"#dbeafe", chF:"#ede9fe", ch:"#6d28d9", badF:"#fee2e2", unk:"#db2777", unF:"#fdf2f8", line:"#334155" };
  function ruP(m, b, o, W){
    o = o || {}; const am = Math.abs(m), S_ = t => o.col ? W.s(t) : t, M_ = t => o.col ? W.m(t) : t, X = (am === 1 ? "" : M_(vs(am))) + W.v("x"), y = `${W.v("y")} = `; if(!m) return y + S_(vs(b)); if(!b) return y + (m < 0 ? MINUS : "") + X;
    if(o.f || m < 0 && b > 0) return `${y}${S_(vs(b))} ${m < 0 ? MINUS : "+"} ${X}`; return `${y}${m < 0 ? MINUS : ""}${X} ${b < 0 ? MINUS : "+"} ${S_(vs(Math.abs(b)))}`;
  }
  const RUT = { v:t => `~${t}~`, s:t => `[b]${t}[/]`, m:t => `[o]${t}[/]` }, RUH = { v:t => LV(t), s:t => `<b class="cStart">${t}</b>`, m:t => `<b class="cStep">${t}</b>` };
  /* a number, or a ? that hasn't been chosen yet */
  const vq = v => typeof v === "string" ? v : vs(v);
  const ruT = (m, b, o) => typeof m === "string" || typeof b === "string" ? `~y~ = ${typeof m === "string" ? "[e]?[/]" : `[o]${Math.abs(m) === 1 ? m < 0 ? MINUS : "" : vs(m)}[/]`}~x~ ${b < 0 ? MINUS : "+"} ${typeof b === "string" ? "[e]?[/]" : `[b]${vs(Math.abs(b))}[/]`}` : ruP(m, b, o, RUT), ruH = (m, b, o) => `<span class="nw eqn">${ruP(m, b, o, RUH)}</span>`;
  const datW = (m, b, X) => ({ pat:{ y:[...Array(X.n || 5).keys()].map(i => linV(m, b, i)) }, tab:{ x:X.t, y:X.t.map(x => linV(m, b, x)) }, prs:{ p:X.p.map(x => [x, linV(m, b, x)]) }, lin:{ m, b, x:X.t }, eq:{ m, b, f:X.f } });
  function wallB(b, pic, D){
    const u = G.u, g = Math.max(5, u * .4), wide = b.w > b.h * 1.04 && b.w > Math.max(u * 24, 350), B = {}, st = Array.isArray(pic), R = (pic && !wide ? ["pic"] : []).concat("pat", "tab", "prs", "eq"), gp = L => L.some((v, i) => i && r6(v - L[i - 1]) !== 1), WT = { pic:st ? 1 : 1.3, pat:1, tab:D && gp(D.tab.x) ? 1.95 : 1.5, prs:D && gp(D.prs.p.map(p => p[0])) ? 1.5 : 1.05, eq:.8 }, hT = wide ? b.h : b.h * (pic || WT.tab > 1.5 ? .63 : .55), W = wide ? b.w * .54 : b.w, s = R.reduce((a, r) => a + WT[r], 0), fr = hT - g * (R.length - 1); let y = b.y;
    R.forEach(r => { const h = fr * WT[r] / s; B[r] = { x:b.x, y, w:W, h }; y += h + g; }); B.lin = wide ? { x:b.x + W + g, y:b.y, w:b.w - W - g, h:b.h } : { x:b.x, y:b.y + hT + g, w:b.w, h:b.h - hT - g };
    /* on a wide board the picture stands over the graph, and has its name above it */
    if(wide && pic){ const h = st ? clamp(u * 5, 58, b.h * .26) : clamp(b.h * .27, 84, u * 9), L = B.lin; B.pic = { x:L.x, y:L.y, w:L.w, h, top:true }; L.y += h + g; L.h -= h + g; } B.wide = wide; return B;
  }
  /* the window for the graph. When it begins at x = 0 there is room on the left for the name of the start, (0, 2) */
  function winW(P, xs, ys){
    const y0 = Math.min(0, ...ys) - 1.1, y1 = Math.max(0, ...ys) + 1.3, xb = Math.max(1, ...xs) + 1, sy = P.h / (y1 - y0), cap = Math.max(sy * 2.4, 26), L0 = G.u * 3.9; let xa = Math.min(0, ...xs) - .9, sx = P.w / (xb - xa); if(-xa * sx < L0){ sx = (P.w - L0) / xb; xa = -L0 / sx; } if(sx <= cap) return { x0:xa, x1:xb, y0, y1 }; const ex = P.w / cap - (xb - xa); return { x0:xa - ex * .34, x1:xb + ex * .66, y0, y1 };
  }
  /* the two ends of y = mx + b at the edge of the plane, a little inside it */
  function linAt(F, m, b){
    const e = G.u * .45, x0 = F.x0 + e / F.sx, x1 = F.x1 - e / F.sx, y0 = F.y0 + e / F.sy, y1 = F.y1 - e / F.sy; let a = x0, c = x1; if(Math.abs(m) > 1e-9){ const p = (y0 - b) / m, q = (y1 - b) / m; a = Math.max(a, Math.min(p, q)); c = Math.min(c, Math.max(p, q)); } else if(b < y0 || b > y1) return null; return c - a > 1e-6 ? [[a, m * a + b], [c, m * c + b]] : null;
  }
  const midW = (a, c, t) => t < .5 ? [a, 1 - 2 * t] : [c, 2 * t - 1];
  let WHIT = {}; const near_ = (x, y) => [[x - 5, y], [x + 5, y]];
  const wT = (x, y, h, fs, c, o) => { o = o || {}; return h === "" || h == null || o.o != null && o.o <= .01 ? "" : `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${o.a || "middle"}" class="${o.cls || "mt"}" fill="${c || COL.ink}"${o.o != null && o.o < 1 ? ` opacity="${o.o.toFixed(2)}"` : ""}>${/[~[^]/.test(h) ? tsp(h) : esc(h)}</text>`; };
  const wR = (x, y, w, h, r, f, s, o) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(1, w))}" height="${f1(Math.max(1, h))}" rx="${f1(r)}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${(o && o.sw || 1.4).toFixed(1)}"` : ""}${o && o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o && o.o != null ? ` opacity="${o.o.toFixed(2)}"` : ""}/>`;
  /* a hop from one number to the next, with what it adds. d = −1 over the numbers, 1 under them */
  function hopG(x0, x1, y, d, t, fs, c, o){
    if(o <= .01) return ""; const h = fs * .52, a = x0 + fs * .16, e = x1 - fs * .16; return `<g opacity="${o.toFixed(2)}"><path d="M${f1(a)} ${f1(y)}Q${f1((a + e) / 2)} ${f1(y + d * h * 2)} ${f1(e)} ${f1(y + d * 2)}" fill="none" stroke="${c}" stroke-width="${f1(clamp(fs * .1, 1.5, 2.6))}" stroke-linecap="round"/><path d="M${f1(e + fs * .06)} ${f1(y)}l${f1(-fs * .36)} ${f1(d * fs * .03)}l${f1(fs * .2)} ${f1(d * fs * .3)}z" fill="${c}"/>${wT((x0 + x1) / 2, d < 0 ? y - h - fs * .16 : y + h + fs * .82, t, Math.max(10.8, Math.min(fs * .84, (x1 - x0) * .84 / txW(t, 1))), c)}</g>`;
  }
  const sgV = v => (v < 0 ? MINUS : "+") + vs(Math.abs(v));
  /* every hop orange; if most of them are the same and one or two aren't, those are red */
  function hopC(D){ const n = {}; D.forEach(d => { n[d] = (n[d] || 0) + 1; }); const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return D.map(d => n[top] > 1 && Object.keys(n).length > 1 && String(d) !== top ? COL.red : COL.step); }
  /* low: a panel too small for the hops shows only its numbers */
  const wMax = L => Math.max(...L.map(t => txW(t, 1))), mark = (z, k) => z[k] || 0;
  /* a change: "+3" on a purple label */
  const chG = (x, y, v, fs, o, lb, room) => { const t = lb || (v ? sgV(v) : "0"), f = Math.max(10.8, Math.min(fs * .8, room ? room * .94 / (txW(t, 1) + .5) : 99)), w = Math.min(txW(t, f) + f * .7, room ? room * .96 : 999); return o <= .01 || room && txW(t, 10.8) > room ? "" : `<g opacity="${o.toFixed(2)}">${wR(x - w / 2, y - f * .92, w, f * 1.26, f * .4, v ? WCOL.chF : "#f1f5f9")}${wT(x, y, t, f, v ? WCOL.ch : COL.muted)}</g>`; };
  function patG(C, z){
    const y = z.d.y, n = y.length, yo = z.d0 ? z.d0.y : y, ch = mark(z, "ch"), lw = mark(z, "sm") > 0 || z.st != null ? Math.max(...[y, yo].map(L => Math.max(...L.slice(1).map((v, i) => typeof v === "string" || typeof L[i] === "string" ? 0 : txW(sgV(r6(v - L[i])), 1))))) * .98 - .2 : 0, wd = y.map((v, i) => Math.max(.95, lw, txW(vq(v), 1), txW(vq(yo[i]), 1)) + .3), wS = wd.reduce((a, v) => a + v, 0) + 1.1, fs = clamp(Math.min(C.w / (wS + n * .42), C.h / (C.h < 29 ? z.d0 ? 2.25 : 1.6 : 2.7), G.u * 1.75), 11, 42), sp_ = Math.min(fs * 1.5, (C.w - wS * fs) / n), XS = wd.map((v, i) => { let a = C.x + (C.w - wS * fs - sp_ * n) / 2; for(let j = 0; j < i; j++) a += wd[j] * fs + sp_; return a + ((v - .3) * fs + sp_) / 2; }), cw = fs * 2, H = fs * (C.h < 29 ? z.d0 ? 2.1 : 1.5 : 2.5), base = C.y + (C.h + H) / 2 - fs * .3, X = i => XS[i], bw = i => (wd[i] - .3) * fs + fs * .34, ya = base - fs * .92, st = mark(z, "st"), low = C.h < 29, sm = low ? 0 : mark(z, "sm"); let h = "";
    if(st > 0) h += wR(X(0) - bw(0) / 2, base - fs * .92, bw(0), fs * 1.22, fs * .3, WCOL.stF, null, { o:st }); if(z.bad != null) h += wR(X(z.bad) - bw(z.bad) / 2, base - fs * .92, bw(z.bad), fs * 1.22, fs * .3, WCOL.badF, COL.red, { o:z.bo == null ? 1 : z.bo });
    y.forEach((v, i) => { const [a, o] = v === yo[i] ? [v, 1] : midW(yo[i], v, seg(ch, i / n * .5, i / n * .5 + .5)); h += wT(X(i), base, vq(a), fs, typeof a === "string" ? WCOL.unk : i ? COL.ink : mixC(COL.ink, COL.start, st), { o }) + wT(X(i) + txW(vq(a), fs) / 2 + fs * .1, base, ",", fs, COL.muted, { a:"start", o }); if(ch > 0 && z.d0 && !z.np) h += chG(X(i), ya - fs * (low ? .1 : .34), r6(v - yo[i]), fs, seg(ch, i / n * .4 + .3, i / n * .4 + .6), z.lab, Math.min((X(Math.min(n - 1, i + 1)) - X(i)) || 99, (X(i) - X(Math.max(0, i - 1))) || 99)); });
    h += wT(X(n - 1) + (wd[n - 1] - .3) * fs / 2 + fs * .5, base, "…", fs, COL.muted, { a:"start" }); const ys = ch > .5 || !z.d0 ? y : yo, D = ys.slice(1).map((v, i) => r6(v - ys[i])), K = hopC(D); if(sm > 0) D.forEach((d, i) => { h += hopG(X(i), X(i + 1), ya, -1, sgV(d), fs, K[i], seg(sm, i / n * .5, i / n * .5 + .5)); });
    WHIT.step = [[X(0) + fs * .7, ya - fs * .35], [X(n - 1), ya - fs * .35]]; WHIT.first = near_(X(0), base - fs * .3); WHIT.second = near_(X(1), base - fs * .3); WHIT.third = near_(X(2), base - fs * .3); return h;
  }
  function tbG(C, z){
    const { x, y } = z.d, n = x.length, yo = z.d0 ? z.d0.y : y, ch = mark(z, "ch"), gaps = x.slice(1).map((v, i) => r6(v - x[i])), gp0 = gaps.some(g => g !== 1), low = !z.cells && C.h < (gp0 ? 5.81 : 4.36) * 10.8, gp = gp0 && !low, pre = !z.cells && x[0] > 0, st = mark(z, "st"), sm = low ? 0 : mark(z, "sm"), N_ = n + (pre ? 1 : 0), need = z.cells || low ? 3.2 : 2.86 + 1.5 + (gp ? 1.45 : 0), w1 = wMax(x.concat(y, yo).map(v => vs(v)).concat(z.cells ? ["−10"] : []));
    const fs = clamp(Math.min(C.h / need, C.w * .8 / ((N_ + 1) * w1), G.u * 1.5), 11, 36), hw = fs * 1.5, cw = Math.min((C.w - hw) / N_, fs * 4.4), W = hw + cw * N_, x0 = C.x + (C.w - W) / 2, rh = fs * 1.43, top = C.y + (C.h - need * fs) / 2 + (gp && !z.cells ? fs * 1.45 : 0), X = i => x0 + hw + (i + (pre ? 1 : 0) + .5) * cw, by = r => top + rh * (r + .5) + fs * .34; let h = wR(x0, top, W, rh * 2, 7, "#f8fafc", "#cbd5e1");
    const i0 = x.indexOf(0); if(st > 0 && i0 >= 0) h += wR(X(i0) - cw * .46, top + 2, cw * .92, rh * 2 - 4, 6, WCOL.stF, null, { o:st }); if(pre && st > 0) h += wR(x0 + hw + 2, top + 2, cw - 4, rh * 2 - 4, 6, "#eff6ff", COL.start, { o:st, dash:"4 3" }) + wT(x0 + hw + cw / 2, by(0), "0", fs, COL.start, { o:st }) + wT(x0 + hw + cw / 2, by(1), vs(z.pre), fs, COL.start, { o:st });
    if(z.bad != null) h += wR(X(z.bad) - cw * .44, top + rh + 2, cw * .88, rh - 4, 6, WCOL.badF, COL.red, { o:z.bo == null ? 1 : z.bo }); h += `<path d="M${f1(x0)} ${f1(top + rh)}H${f1(x0 + W)}M${f1(x0 + hw)} ${f1(top)}V${f1(top + rh * 2)}" stroke="#cbd5e1" stroke-width="1.3"/>` + wT(x0 + hw / 2, by(0), "~x~", fs, COL.line) + wT(x0 + hw / 2, by(1), "~y~", fs, COL.line);
    x.forEach((v, i) => { h += wT(X(i), by(0), vs(v), fs, COL.line); if(z.cells){ const c = z.cells[i], on = z.cur === i, g = z.good, w = Math.min(cw * .84, fs * 3); h += wR(X(i) - w / 2, top + rh + 3, w, rh - 6, 5, g ? "#dcfce7" : z.wr === i ? WCOL.badF : "#fff", g ? COL.ans : z.wr === i ? COL.red : on ? WCOL.lit : COL.soft, { sw:on && !g ? 2.8 : 1.4, dash:c === "" && !on ? "4 3" : "" }) + wT(X(i), by(1), c.replace("-", MINUS), fs, COL.ink); return; }
      const [a, o] = y[i] === yo[i] ? [y[i], 1] : midW(yo[i], y[i], seg(ch, i / n * .5, i / n * .5 + .5)); h += wT(X(i), by(1), vs(a), fs, v === 0 ? mixC(COL.ink, COL.start, st) : COL.ink, { o }); if(ch > 0 && z.d0 && !z.np) h += chG(X(i), top + rh * 2 + fs * 1.05, r6(y[i] - yo[i]), fs, seg(ch, i / n * .4 + .3, i / n * .4 + .6), z.lab, cw); });
    if(sm > 0){ const ys = ch > .5 || !z.d0 ? y : yo, D = ys.slice(1).map((v, i) => r6(v - ys[i])), K = gp ? D.map(() => COL.step) : hopC(D); D.forEach((d, i) => { const e = seg(sm, i / n * .5, i / n * .5 + .5); h += hopG(X(i), X(i + 1), top + rh * 2 + 2, 1, sgV(d), fs, K[i], e); if(gp) h += hopG(X(i), X(i + 1), top - 2, -1, sgV(gaps[i]), fs, COL.muted, e); }); }
    const at = v => { const i = x.indexOf(v); return i < 0 ? null : i; }, yl = top + rh * 2 + fs * .5; WHIT.step = [[X(0) + cw * .3, yl], [X(n - 1), yl]]; WHIT.xs = near_(X(Math.floor(n / 2)) + cw / 2, by(0) - fs * .3); WHIT.colX = v => { const i = at(v); return i == null ? null : v === 0 ? [[X(i), by(0) - fs * .3], [X(i), by(1) - fs * .3]] : near_(X(i), by(1) - fs * .3); }; WHIT.topX = v => { const i = at(v); return i == null ? null : near_(X(i), by(0) - fs * .3); }; WHIT.cell = x.map((v, i) => [X(i), by(1) - fs * .3, cw]); if(pre) WHIT.pre = near_(x0 + hw + cw / 2, top + rh); return h;
  }
  function prsG(C, z){
    const P = z.d.p, n = P.length, yo = z.d0 ? z.d0.p : P, ch = mark(z, "ch"), gOf = L => L.slice(1).map((p, i) => r6(p[0] - L[i][0])), gaps = gOf(ch > .5 || !z.d0 ? P : yo), gp0 = gOf(P).concat(gOf(yo)).some(g => g !== 1), low = !z.cells && C.h < (gp0 ? 4.25 : 2.8) * 10.6, gp = gp0 && !low, st = mark(z, "st"), sm = low ? 0 : mark(z, "sm"), need = z.cells || low ? 1.6 : 1.3 + 1.5 + (gp ? 1.45 : 0), cw = C.w / n, tx = p => `(${vs(p[0])}, ${vs(p[1])})`, wd = P.map((p, i) => Math.max(txW(tx(p), 1), txW(tx(yo[i]), 1), z.cells ? txW(`(${vs(p[0])}, `, 1) + 2.3 : 0)), wS = wd.reduce((a, v) => a + v, 0), fs = clamp(Math.min(C.w * .98 / (wS + n * .62), C.h / need, G.u * 1.5), 10.8, 34), sp_ = Math.min(fs * 2.2, (C.w - wS * fs) / n), base = C.y + (C.h - need * fs) / 2 + (gp && !z.cells ? fs * 1.45 : 0) + fs * (z.cells || low ? 1.12 : .98), XS = wd.map((v, i) => { let a = C.x + (C.w - wS * fs - sp_ * n) / 2; for(let j = 0; j < i; j++) a += wd[j] * fs + sp_; return a + (v * fs + sp_) / 2; }), X = i => XS[i], xy = [], xx = []; let h = "";
    P.forEach((p, i) => { const good = z.good, on = z.cur === i, c = z.cells ? z.cells[i] : null, q = c != null ? null : p[1] === yo[i][1] && p[0] === yo[i][0] ? [p, 1] : midW(yo[i], p, seg(ch, i / n * .5, i / n * .5 + .5)), a = q ? q[0] : p, lw = txW(`(${vs(a[0])}, `, fs), vw = c != null ? fs * 1.9 : txW(vs(a[1]), fs), W = lw + vw + txW(")", fs), l = X(i) - W / 2; xy.push(l + lw + vw / 2); xx.push(l + lw / 2 - fs * .05); const isS = a[0] === 0;
      if(st > 0 && isS) h += wR(l - fs * .16, base - fs * .98, W + fs * .32, fs * 1.36, fs * .3, WCOL.stF, null, { o:st }); if(z.bad === i || z.bad === "all") h += wR(l - fs * .16, base - fs * .98, W + fs * .32, fs * 1.36, fs * .3, WCOL.badF, COL.red, { o:z.bo == null ? 1 : z.bo });
      if(c != null){ h += wT(l, base, `(${vs(p[0])},`, fs, COL.ink, { a:"start" }) + wR(l + lw, base - fs * .95, vw, fs * 1.26, 5, good ? "#dcfce7" : z.wr === i ? WCOL.badF : "#fff", good ? COL.ans : z.wr === i ? COL.red : on ? WCOL.lit : COL.soft, { sw:on && !good ? 2.8 : 1.4, dash:c === "" && !on ? "4 3" : "" }) + wT(l + lw + vw / 2, base, c.replace("-", MINUS), fs, COL.ink) + wT(l + lw + vw, base, ")", fs, COL.ink, { a:"start" }); return; }
      h += wT(l, base, isS && st > .5 ? `(0, [b]${vs(a[1])}[/])` : tx(a), fs, COL.ink, { a:"start", o:q[1] }); if(ch > 0 && z.d0 && !z.np) h += chG(xy[i], base + fs * 1.5, r6(p[1] - yo[i][1]), fs, seg(ch, i / n * .4 + .3, i / n * .4 + .6), z.lab); });
    if(sm > 0){ const Q_ = ch > .5 || !z.d0 ? P : yo, D = Q_.slice(1).map((p, i) => r6(p[1] - Q_[i][1])), K = gaps.some(g => g !== 1) ? D.map(() => COL.step) : hopC(D); D.forEach((d, i) => { const e = seg(sm, i / n * .5, i / n * .5 + .5); h += hopG(xy[i], xy[i + 1], base + fs * .42, 1, sgV(d), fs, K[i], e); if(gaps.some(g => g !== 1)) h += hopG(xx[i], xx[i + 1], base - fs * .98, -1, sgV(gaps[i]), fs, COL.muted, e); }); }
    const at = v => { const i = P.findIndex(p => p[0] === v); return i < 0 ? null : near_(X(i), base - fs * .3); }; WHIT.step = [[xy[0] + fs, base + fs * .85], [xy[n - 1], base + fs * .85]]; WHIT.pair = at; WHIT.pairY = v => { const i = P.findIndex(p => p[1] === v); return i < 0 ? null : near_(X(i), base - fs * .3); }; WHIT.cell = P.map((p, i) => [xy[i], base - fs * .3, cw]); return h;
  }
  function eqG(C, z){
    const { m, b, f } = z.d, ch = mark(z, "ch"), o0 = z.d0, col = Math.max(mark(z, "st"), mark(z, "sm")) > .5, t = ruT(m, b, { f, col }), t0 = o0 ? ruT(o0.m, o0.b, { f:o0.f }) : t, w1 = Math.max(txW(t, 1), txW(t0, 1)), was = o0 && t0 !== t && ch > 0 && !z.np, k = was ? lerp(1.5, 2.35, seg(ch, 0, .2)) : 1.5, fs = clamp(Math.min(C.w * .92 / w1, C.h / k, G.u * 2), 13, 48), cx = C.x + C.w / 2, base = C.y + C.h / 2 + fs * .34 + (was ? fs * .42 * ch : 0), w = txW(t, fs);
    let h = ""; if(z.bad != null) h += wR(cx - w / 2 - fs * .3, base - fs * 1.02, w + fs * .6, fs * 1.42, fs * .3, WCOL.badF, COL.red, { o:z.bo == null ? 1 : z.bo }); const [a, o] = t === t0 ? [t, 1] : midW(t0, t, seg(ch, 0, .7)); h += wT(cx, base, a, fs, COL.ink, { o }); if(was) h += wT(cx, base - fs * 1.1, `it was ${t0}`, Math.max(10.8, fs * .56), COL.muted, { o:seg(ch, .5, .9) });
    const first = f || m < 0 && b > 0, mw = txW(`${first ? "" : m < 0 ? MINUS : ""}${Math.abs(m) === 1 ? "" : vs(Math.abs(m))}x`, fs), bw = txW(vs(Math.abs(b)), fs), l0 = cx - w / 2 + txW("y = ", fs), r0 = cx + w / 2, yy = base - fs * .3; WHIT.mul = first ? near_(r0 - mw + fs * .2, yy) : near_(l0 + mw / 2 - fs * .1, yy); WHIT.own = b ? first ? near_(l0 + bw / 2, yy) : near_(r0 - bw / 2, yy) : null; return h;
  }
  function picG(C, z, pic){
    const st = mark(z, "st"), u = G.u; if(Array.isArray(pic)){ const fs = clamp(Math.min(C.w * .96 / Math.max(...pic.map(t => txW(t.replace(/\[[^\]]*\]/g, ""), 1, "ui"))), C.h / 2.7, u * 1.15), 10.8, 26); return pic.map((t, i) => wT(C.x + C.w / 2, C.y + C.h / 2 + (i - .5) * fs * 1.36 + fs * .34, st > .5 ? t : t.replace(/\[[^\]]*\]/g, ""), fs, COL.line, { cls:"ui" })).join(""); }
    const fs = Math.max(10.8, u * .82), L = rowL(C, pic, [1, 2, 3], { lh:fs * 1.35, gap:u * .9, mn:u * 1.6, cap:Math.min(unitCap(pic), 40 * capX()) }), NEU_ = ["#dbe3ee", "#475569"]; return [1, 2, 3].map(n => figG(pic, n, L.at[n].x, L.at[n].y, L.s, w => mix2C(NEU_, grpC(w.b), st)) + wT(L.lab[n][0], L.lab[n][1] + fs * 1.1, String(n), fs, COL.muted, { cls:"ui" })).join("");
  }
  const tickG = (x, y, r, ok, o) => `<g opacity="${o.toFixed(2)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${ok ? "#16a34a" : COL.red}" stroke="#fff" stroke-width="2"/><path d="${ok ? `M${f1(x - r * .45)} ${f1(y + r * .02)}l${f1(r * .32)} ${f1(r * .36)}l${f1(r * .58)} ${f1(-r * .72)}` : `M${f1(x - r * .36)} ${f1(y - r * .36)}l${f1(r * .72)} ${f1(r * .72)}M${f1(x + r * .36)} ${f1(y - r * .36)}l${f1(-r * .72)} ${f1(r * .72)}`}" fill="none" stroke="#fff" stroke-width="${f1(r * .26)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  /* the graph */
  function linG(sp, B, z, Z){
    const u = G.u, op = z.o == null ? 1 : z.o, hd = Math.max(u * 1.25, 17), P = { x:B.x + 4, y:B.y + hd, w:B.w - 8, h:B.h - hd - 4 }, { m, b } = z.d, o0 = z.d0, ch = ease(mark(z, "ch")), M = o0 ? lerp(o0.m, m, ch) : m, C_ = o0 ? lerp(o0.b, b, ch) : b, st = mark(z, "st"), sm = mark(z, "sm"), un = z.un || 0, F = plotF(P, Z.W || winW(P, z.d.x, z.d.x.map(x => linV(m, b, x)).concat(o0 ? z.d.x.map(x => linV(o0.m, o0.b, x)) : [], b))); F.s = F.sx; planeS(sp, F, { key:"W", uneq:true, o:op, fs:clamp(u * .76, 10.8, 19) });
    const lo = op * (1 - un), E = linAt(F, M, C_), c = z.c || WCOL.line, q = (x, k) => { const y = M * x + C_; return x > F.x0 + .02 && x < F.x1 - .02 && y > F.y0 + .02 && y < F.y1 - .02 ? k(F.P([x, y]), y) : null; };
    if(o0 && ch > 0 && z.gh !== false){ const E0 = linAt(F, o0.m, o0.b); if(E0) sp.push(lnS("wl0", F.P(E0[0]), F.P(E0[1]), COL.soft, { sw:Math.max(2, u * .13), dash:"7 6", o:op * seg(ch, 0, .2), z:2 })); if(z.ar !== false) z.d.x.forEach((x, i) => { const y0 = linV(o0.m, o0.b, x), y1 = linV(m, b, x), a = F.P([x, y0]), e = F.P([x, clamp(y1, F.y0, F.y1)]); if(Math.abs(a[1] - e[1]) > 6 && y0 < F.y1 && y0 > F.y0 && x < F.x1) sp.push(linS("wa" + i, a, lerp2(a, e, ch), WCOL.ch, { sw:Math.max(1.8, u * .12), o:op * seg(ch, .5, .9), z:3 })); }); }
    if(E && lo > 0) sp.push(linS("wl", F.P(E[0]), F.P(E[1]), c, { sw:Math.max(2.8, u * .19), h0:true, o:lo, z:2 })); if(lo > 0 && z.dots !== false) (z.dx || z.d.x).forEach((x, i) => q(x, p => sp.push(dotS("wd" + i, p, c, Math.max(3.4, u * .22), { o:lo, z:3 }))));
    if(sm > 0 && lo > 0 && m){ const p = [0, C_], e = [1, C_ + M]; if(e[1] < F.y1 && e[1] > F.y0) triS(sp, "wt", F, p, e, { ax:"1", ay:sgV(r6(M)), o:lo * sm, t:1, mark:false, fs:Math.max(10.8, u * .98) }); }
    if(st > 0 && lo > 0) q(0, (p, y) => { sp.push(dotS("ws", p, COL.start, Math.max(4.6, u * .36), { o:lo * st, z:4 })); const t = `(0, ${vs(y)})`, fs = Math.max(10.8, u * .98), w = txW(t, fs); if(z.stL !== false) sp.push(txS("wst", p[0] - w / 2 - u * .6, p[1] + (m < 0 ? fs * .9 : -fs * .25), t, { fs, c:COL.start, o:lo * st, pri:7, z:4, alts:[{ x:p[0] - w / 2 - u * .6, y:p[1] + (m < 0 ? -fs * .3 : fs * 1.1) }, { x:p[0] + w / 2 + u * .5, y:p[1] + (m < 0 ? -fs * .4 : fs * 1.05) }, { x:p[0] + w / 2 + u * .5, y:p[1] - fs * .5 }] })); });
    if(un > 0) sp.push(txS("wq", F.x + F.w / 2, F.y + F.h / 2 + u, "?", { fs:u * 3, c:WCOL.unk, o:op * un, fix:true, own:true })); sp.push(txS("lnt", B.x + u * .3 + txW(RNM.lin, Math.max(u * .84, 11), "ui") / 2, B.y + hd * .72, RNM.lin, { fs:Math.max(u * .84, 11), c:COL.muted, cls:"ui", fix:true, halo:false, z:4, o:op })); sp.push(rawS("lnm", (z.hl > 0 ? wR(B.x + 1, B.y + 1, B.w - 2, B.h - 2, 10, "none", WCOL.lit, { sw:3, o:z.hl }) : "") + (z.tk ? tickG(B.x + B.w - u * .9, B.y + u * .75, Math.max(u * .66, 8.5), z.tk > 0, Math.abs(z.tk)) : ""), { z:4, o:op }));
    const xc = m ? -b / m : null, in_ = p => p && p[0] > F.x && p[0] < F.R && p[1] > F.y && p[1] < F.B ? near_(...p) : null; WHIT.yc = in_(F.P([0, b])); WHIT.xc = xc == null ? null : in_(F.P([xc, 0])); WHIT.tri = [F.P([.6, b]), F.P([1, b]), F.P([1, b + m])]; WHIT.atX = v => in_(F.P([v, m * v + b])); G.WF = F; return F;
  }
  function wallS(sp, b, Z){
    const u = G.u, B = Z.B || wallB(b, Z.pic, Z.D), fsL = Math.max(u * .84, 11), lw = Math.max(...Object.keys(RNM).map(r => txW(RNM[r], fsL, "ui"))) + u * .75, H = {}, dr = { pic:(C, z) => picG(C, z, Z.pic), pat:patG, tab:tbG, prs:prsG, eq:eqG }; WHIT = {};
    (Z.pic ? ["pic"] : []).concat("pat", "tab", "prs", "eq").forEach(r => {
      const z = Object.assign({ d:Z.D[r] }, Z.r && Z.r[r]), Q = B[r], o = z.o == null ? 1 : z.o, un = z.un || 0; if(o <= .003) return; WHIT = {}; const tp = Q.top; let h = wR(Q.x, Q.y, Q.w, Q.h, 10, un > .5 ? WCOL.unF : "#fff", un > .5 ? "#f9a8d4" : z.tk < 0 ? "#fca5a5" : WCOL.edge, { dash:un > .5 ? "6 5" : "" }) + wT(Q.x + u * .38, tp ? Q.y + fsL * 1.2 : Q.y + Q.h / 2 + fsL * .34, Array.isArray(Z.pic) && r === "pic" ? "Story" : RNM[r], fsL, COL.muted, { cls:"ui", a:"start" }), C = tp ? { x:Q.x + u * .6, y:Q.y + fsL * 1.35, w:Q.w - u * 1.2, h:Q.h - fsL * 1.55 } : { x:Q.x + lw, y:Q.y + 3, w:Q.w - lw - u * .5, h:Q.h - 6 };
      if(un < 1) h += `<g opacity="${(1 - un).toFixed(2)}">${dr[r](C, z)}</g>`; if(un > 0) h += wT(C.x + C.w / 2, C.y + C.h / 2 + Math.min(u * 2, C.h * .6) * .35, "?", Math.min(u * 2, C.h * .6), WCOL.unk, { o:un }); if(z.hl > 0) h += wR(Q.x + 1, Q.y + 1, Q.w - 2, Q.h - 2, 10, "none", WCOL.lit, { sw:3, o:z.hl }); if(z.tk) h += tickG(Q.x + Q.w - u * .6, Q.y + u * .6, Math.max(u * .66, 8.5), z.tk > 0, Math.abs(z.tk)); sp.push(rawS("w_" + r, h, { z:1, o })); H[r] = WHIT;
    });
    { const z = Object.assign({ d:Z.D.lin }, Z.r && Z.r.lin); if(z.o !== 0){ WHIT = {}; linG(sp, B.lin, z, Z); H.lin = WHIT; } } WHIT = H; G.WB = B; return H;
  }
  /* a tap on a panel chooses it */
  const allL = Q => { const L = [], n = Math.max(1, Math.ceil(Q.h / 40)); for(let i = 0; i < n; i++){ const y = Q.y + Q.h * (i + .5) / n, a = [Q.x + 14, y], b = [Q.x + Q.w - 14, y]; L.push(...(i % 2 ? [b, a] : [a, b])); } return L; }, inP = (Q, p) => p[0] >= Q.x && p[0] <= Q.x + Q.w && p[1] >= Q.y && p[1] <= Q.y + Q.h;


  /* =====================================================================
     PICTURES AND STORIES THAT GO WITH THE FIVE
     ===================================================================== */
  /* each pattern's start and step, in words: [what is there at the start, where the step goes] */
  const WD = { tables:["at the ends", "for every table"], matchSquares:["on the left", "for every square"], matchTriangles:["on the left", "for every triangle"], squareTables:["at the ends", "for every table"], lshape:["in the corner", "more each time"], growT:["going down", "more across the top each time"], uShape:["along the bottom", "more each time"], comb:["on the left", "for every tooth after that"] };
  const nounP = (id, n) => PATS[id].noun[n === 1 ? 0 : 1], mP = id => cntP(id, 2) - cntP(id, 1), bP = id => cntP(id, 1) - mP(id), PICS = Object.keys(WD).filter(i => mP(i) > 1 && mP(i) !== bP(i));
  /* a story in two lines, the start blue and the step orange.  go: 1 for up, −1 for down.  e: what one step is for */
  const STO = [
    { go:1, e:"week", s:(b, m) => [`Start with $[b]${b}[/],`, `and save $[o]${m}[/] each week`], w:"the money saved each week" }, { go:1, e:"minute", s:(b, m) => [`[b]${b}[/] L in the tank,`, `and [o]${m}[/] L more each minute`], w:"the water that goes in each minute" }, { go:1, e:"week", s:(b, m) => [`A plant is [b]${b}[/] cm tall,`, `and grows [o]${m}[/] cm each week`], w:"how much it grows each week" },
    { go:-1, e:"week", s:(b, m) => [`Start with $[b]${b}[/],`, `and spend $[o]${m}[/] each week`], w:"the money spent each week" }, { go:-1, e:"hour", s:(b, m) => [`A candle is [b]${b}[/] cm tall, and`, `burns down [o]${m}[/] cm each hour`], w:"how much burns each hour" }, { go:-1, e:"minute", s:(b, m) => [`[b]${b}[/] L in the tank, and`, `[o]${m}[/] L runs out each minute`], w:"the water that runs out each minute" }];

  /* =====================================================================
     THE QUESTIONS.  Every one is a relationship, y = mx + b, and what is done with it
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], hf = Math.random, X04 = [0, 1, 2, 3, 4], X22 = [-2, -1, 0, 1, 2];
  const okMB = (m, b) => m && Math.abs(m) !== Math.abs(b);
  /* a relationship for a level */
  function relW(l){
    let m, b; do { if(l === "sweet"){ m = rnd(2, 4); b = rnd(1, 6); } else if(l === "mild"){ if(hf() < .5){ m = -rnd(2, 4); b = -m * 4 + rnd(0, 5); } else { m = rnd(2, 5); b = rnd(1, 9); } } else if(l === "med"){ m = pick([-4, -3, -2, 2, 3, 4]); b = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]); } else { m = pick([.5, 1.5, 2.5, -.5, -1.5, 2, 3, -2, -3]); b = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]); } } while(!okMB(m, b)); return { m, b };
  }
  /* the x numbers of the table and of the pairs, and which way round the equation is */
  function xsW(l, m){ const hv = !isInt(m); if(l === "sweet" || l === "mild") return { t:X04, p:[0, 1, 2, 3], f:l === "mild" && hf() < .4 }; if(l === "med") return { t:X22, p:[-1, 0, 1, 2], f:hf() < .4 }; return hv ? { t:[0, 2, 4, 6], p:[-2, 0, 2, 4], f:hf() < .5 } : { t:pick([[1, 3, 5, 7], [2, 4, 6, 8]]), p:pick([[-2, 0, 2, 4], [-1, 1, 3, 5]]), f:hf() < .5 }; }
  const baseQ = (l, o) => { const r = Object.assign(relW(l), o || {}); return Object.assign(r, { X:xsW(l, r.m) }); };

  /* ---------------- tab 1: point to the start and the step ----------------
     w: for each of the five, "m" (where is the step?) or "b" (where is the start?).  id a pattern, st a story */
  function wantW(l){ const A = hf() < .5 ? { pat:"m", tab:"b", prs:"m", lin:"b", eq:"m" } : { pat:"b", tab:"m", prs:"b", lin:"m", eq:"b" }; if(l === "med" || l === "spicy") A.lin = pick(["b", "m", "m"]); return A; }
  const mk1 = l => {
    const pc = () => { const id = pick(PICS); return { kind:"pt", id, m:mP(id), b:bP(id), X:xsW("sweet", 2), w:wantW(l) }; }, so = () => { const q = baseQ("mild"), g = q.m > 0 ? 1 : -1, L = STO.map((s, i) => i).filter(i => STO[i].go === g); return Object.assign(q, { kind:"pt", st:pick(L), w:wantW(l) }); }, pl = () => Object.assign(baseQ(l), { kind:"pt", w:wantW(l) });
    const hid = () => { const z = hf() < .5; const q = z ? { m:pick([2, 3, -2, -3]), b:0 } : { m:pick([1, -1]), b:pick([-4, -3, 2, 3, 4, 5]) }; return Object.assign(q, { kind:"pt", X:xsW("med", 2), w:z ? { pat:"b", tab:"b", prs:"b", lin:"b", eq:"b" } : { pat:"m", tab:"m", prs:"m", lin:"m", eq:"m" } }); };
    return { sweet:[pc, pc], mild:[so, so, pl], med:[pl, pl, hid], spicy:[pl] }[l];
  };
  /* ---------------- tab 2: change one.  by: where the change is made.  M, B the new step and start ---------------- */
  const mk2 = l => {
    const f = (by, ch) => () => { for(let i = 0; i < 60; i++){ const q = baseQ(l), [M, B] = ch(q.m, q.b), y1 = q.X.t.map(x => linV(M, B, x)), lo = l === "sweet" || l === "mild" ? 0 : -14; if(!M || M === q.m && B === q.b || y1.some(y => y < lo || y > 26) || l !== "spicy" && M * q.m < 0) continue; return Object.assign(q, { kind:"ch", by:pick(by), M, B }); } return Object.assign(baseQ("sweet"), { kind:"ch", by:"eq", m:3, b:2, M:3, B:5, X:xsW("sweet", 3) }); };
    const st = (a, c) => (m, b) => [m, b + pick([1, -1]) * rnd(a, c)], up = (m, b) => [m, b + rnd(2, 4)], sp = d => (m, b) => [m + (m > 0 ? d : -d), b], less = (m, b) => [m + (m > 0 ? -1 : 1), b];
    return { sweet:[f(["eq"], up), f(["eq"], sp(1))], mild:[f(["eq", "lin"], st(2, 4)), f(["lin", "eq"], sp(1)), f(["pat"], st(2, 3)), f(["pat"], less)], med:[f(["lin", "tab"], st(2, 5)), f(["tab", "lin"], sp(1)), f(["prs", "tab"], st(2, 4)), f(["prs"], less)], spicy:[f(["tab", "prs"], (m, b) => [2 * m, 2 * b]), f(["lin", "eq"], (m, b) => [-m, b]), f(["tab", "prs"], (m, b) => [m, b + pick([-3, 3, 4])]), f(["tab"], (m, b) => [m + (m > 0 ? .5 : -.5), b])] }[l];
  };
  /* ---------------- tab 3: one of them is lying.  bad: which one · lie: how · M, B what it says (when it is a rule at all) · i, v the wrong number ---------------- */
  const mk3 = l => {
    const L = (R, lie) => () => { for(let i = 0; i < 80; i++){ const q = Object.assign(baseQ(l === "sweet" || l === "mild" ? "sweet" : l), { kind:"ly", bad:pick(R), lie }), z = lieW(q); if(z) return z; } return lieW({ kind:"ly", m:3, b:2, X:xsW("sweet", 3), bad:"tab", lie:"sp" }); };
    const all = REPS, num = ["pat", "tab", "prs"]; return { sweet:[L(["lin", "eq", "tab"], "sw"), L(all, "st"), L(all, "sp")], mild:[L(["pat", "lin", "eq"], "sg"), L(["eq"], "c1"), L(["tab", "prs", "lin"], "sp"), L(["tab", "prs", "lin"], "st")], med:[L(num, "one"), L(["prs"], "xy"), L(["eq"], "c1"), L(["lin", "eq"], "sg"), L(all, "sw")], spicy:[L(["tab"], "gap"), L(["pat", "tab"], "bend"), L(["prs"], "all"), L(["eq", "lin"], "sw"), L(num, "one")] }[l];
  };
  /* fills in what the lie says; null if it wouldn't be a lie for these numbers, or couldn't be seen */
  function lieW(q){
    const { m, b, bad, lie } = q, X = q.X, set = (M, B) => { if(!M || M === m && B === b) return null; q.M = M; q.B = B; return q; }, D = datW(m, b, X); if(!isInt(m) && ["sw", "gap", "bend"].includes(lie)) return null;
    if(lie === "sw") return b && Math.abs(b) < 7 ? set(b, m) : null; if(lie === "st") return set(m, b + pick(b > 2 ? [-2, -1, 1, 2] : [1, 2, 3])); if(lie === "sp") return set(m + pick(Math.abs(m) > 2 ? [-1, 1] : [Math.sign(m)]), b); if(lie === "sg") return b === 0 ? null : set(-m, b); if(lie === "c1") return b + m === 0 || b + m === b ? null : set(m, m + b);
    if(lie === "one"){ const n = bad === "pat" ? 5 : bad === "tab" ? X.t.length : X.p.length, i = rnd(1, n - 2), y = bad === "pat" ? D.pat.y : bad === "tab" ? D.tab.y : D.prs.p.map(p => p[1]); q.i = i; q.v = r6(y[i] + pick([-1, 1]) * (Math.abs(m) > 2 || Math.abs(m) < 2 ? 1 : 1)); return y.includes(q.v) && Math.abs(m) < 2 ? null : q; }
    if(lie === "xy"){ const c = D.prs.p.map((p, i) => i).filter(i => D.prs.p[i][0] !== D.prs.p[i][1] && linV(m, b, D.prs.p[i][1]) !== D.prs.p[i][0]); if(!c.length) return null; q.i = pick(c); return q; }
    if(lie === "all") return D.prs.p.every(p => p[0] !== p[1] && linV(m, b, p[1]) !== p[0]) ? q : null;
    if(lie === "gap"){ const t = [0, 2, 4, 6]; q.X = Object.assign({}, X, { t }); return m % 2 ? set(m / 2, b) : set(m / 2, b); }
    if(lie === "bend") return m > 0 ? q : null; return null;
  }
  /* the numbers of the five, with the lie in place */
  function lieD(q){
    const D = datW(q.m, q.b, q.X), W = q.M != null && q.lie !== "one" ? datW(q.M, q.B, q.X) : null; if(W){ D[q.bad] = W[q.bad]; return D; }
    if(q.lie === "one"){ if(q.bad === "prs") D.prs.p[q.i] = [D.prs.p[q.i][0], q.v]; else D[q.bad].y[q.i] = q.v; } if(q.lie === "xy") D.prs.p[q.i] = [D.prs.p[q.i][1], D.prs.p[q.i][0]]; if(q.lie === "all") D.prs.p = D.prs.p.map(p => [p[1], p[0]]);
    if(q.lie === "bend"){ const y = D[q.bad].y; let v = y[0], d = q.bad === "tab" ? y[1] - y[0] : q.m; for(let i = 1; i < y.length; i++){ v += d; y[i] = v; d += 1; } } return D;
  }
  /* ---------------- tab 4: from one of them, make another ---------------- */
  const MOVES = REPS.flatMap(a => REPS.filter(c => c !== a).map(c => [a, c]));
  const mk4 = l => [() => { const W = { sweet:[["tab", "eq"], ["pat", "tab"], ["eq", "tab"], ["pat", "eq"], ["tab", "lin"], ["eq", "pat"]], mild:[["eq", "lin"], ["lin", "tab"], ["prs", "eq"], ["eq", "prs"], ["lin", "eq"]], med:MOVES.concat([["lin", "eq"], ["eq", "lin"], ["lin", "eq"], ["eq", "lin"]]), spicy:MOVES.concat([["lin", "eq"], ["eq", "lin"], ["prs", "eq"], ["prs", "lin"]]) }[l], left = W.filter(z => !MAP[z.join(">")]), [from, to] = pick(left.length ? left : W); return Object.assign(baseQ(l), { kind:"go", from, to }); }];

  let lastL = "", lastK = "", lastI = "";
  const FIRST = {
    1:{ sweet:{ kind:"pt", id:"tables", m:3, b:2, X:{ t:X04, p:[0, 1, 2, 3], f:false }, w:{ pat:"m", tab:"m", prs:"m", lin:"m", eq:"m" } }, mild:{ kind:"pt", st:3, m:-3, b:14, X:{ t:X04, p:[0, 1, 2, 3], f:false }, w:{ pat:"m", tab:"b", prs:"m", lin:"m", eq:"b" } }, med:{ kind:"pt", m:3, b:-2, X:{ t:X22, p:[-1, 0, 1, 2], f:false }, w:{ pat:"m", tab:"b", prs:"m", lin:"b", eq:"b" } }, spicy:{ kind:"pt", m:3, b:2, X:{ t:[1, 3, 5, 7], p:[-2, 0, 2, 4], f:true }, w:{ pat:"m", tab:"m", prs:"m", lin:"m", eq:"m" } } },
    2:{ sweet:{ kind:"ch", by:"eq", m:3, b:2, M:3, B:5, X:{ t:X04, p:[0, 1, 2, 3], f:false } }, mild:{ kind:"ch", by:"lin", m:2, b:3, M:3, B:3, X:{ t:X04, p:[0, 1, 2, 3], f:false } }, med:{ kind:"ch", by:"tab", m:2, b:1, M:2, B:-3, X:{ t:X22, p:[-1, 0, 1, 2], f:false } }, spicy:{ kind:"ch", by:"tab", m:1.5, b:2, M:3, B:4, X:{ t:[0, 2, 4, 6], p:[-2, 0, 2, 4], f:false } } },
    3:{ sweet:{ kind:"ly", m:3, b:2, bad:"eq", lie:"sw", M:2, B:3, X:{ t:X04, p:[0, 1, 2, 3], f:false } }, mild:{ kind:"ly", m:3, b:2, bad:"eq", lie:"c1", M:3, B:5, X:{ t:X04, p:[0, 1, 2, 3], f:false } }, med:{ kind:"ly", m:2, b:-1, bad:"prs", lie:"xy", i:3, X:{ t:X22, p:[-1, 0, 1, 2], f:false } }, spicy:{ kind:"ly", m:3, b:2, bad:"tab", lie:"gap", M:1.5, B:2, X:{ t:[0, 2, 4, 6], p:[-1, 0, 1, 2], f:true } } },
    4:{ sweet:{ kind:"go", from:"tab", to:"eq", m:3, b:2, X:{ t:X04, p:[0, 1, 2, 3], f:false } }, mild:{ kind:"go", from:"eq", to:"lin", m:-2, b:9, X:{ t:X04, p:[0, 1, 2, 3], f:false } }, med:{ kind:"go", from:"lin", to:"eq", m:2, b:-3, X:{ t:X22, p:[-1, 0, 1, 2], f:false } }, spicy:{ kind:"go", from:"prs", to:"eq", m:-1.5, b:4, X:{ t:[0, 2, 4, 6], p:[-2, 2, 4, 6], f:false } } }
  };
  const MAP = {};
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l))(); if(t === 4 && l === "spicy" && i !== 0 && q.from === "prs") q.X.p = pick([[-2, 2, 4, 6], [1, 3, 5, 7], [2, 4, 6, 8]]).map(v => isInt(q.m * v) ? v : v + 1); return Object.assign({ tab:t, l }, q); }
  let NEXT = null;   /* the move chosen on the map */
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if((q.kind + (q.lie || q.by || "") !== lastK || i > 2) && qSig(q) !== lastI) break; } if(t === 4 && NEXT){ q.from = NEXT[0]; q.to = NEXT[1]; NEXT = null; } lastK = q.kind + (q.lie || q.by || ""); lastI = qSig(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 1 ? "sweet" : "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.m, q.b, q.M, q.B, q.X, q.w, q.id, q.st, q.by, q.bad, q.lie, q.i, q.v, q.from, q.to]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LIN-C-01", "Creates and displays number patterns and finds graphical solutions to problems involving linear relationships", false];

  function derive(q){
    const { m, b } = q, R = { m, b, am:Math.abs(m), dn:m < 0, y:x => linV(m, b, x), D:datW(m, b, q.X), pic:q.id ? q.id : q.st != null ? STO[q.st].s(b, Math.abs(m)) : null }; R.UD = R.dn ? "down" : "up"; R.ML = R.dn ? "less" : "more";
    if(q.kind === "ch"){ R.D1 = datW(q.M, q.B, q.X); R.dm = r6(q.M - m); R.db = r6(q.B - b); R.dbl = R.dm && R.db; } if(q.kind === "ly") R.L = lieD(q); return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["pic", "pat", "tab", "prs", "lin", "eq", "a1", "a2", "a3", "find", "what", "fix", "who"];
  const STEPS = { pt:stepsPt, ch:stepsCh, ly:stepsLy, go:stepsGo };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const B_ = x => `<b class="cStart">${x}</b>`, N = v => `<span class="nw">${vs(v)}</span>`, M_ = t => `<span class="nw">${t}</span>`, xI = LV("x"), yI = LV("y"), prH = p => M_(`(${vs(p[0])}, ${vs(p[1])})`), xe = v => `${xI} = ${vs(v)}`, more = q => q.l === "sweet" ? 3 : 4;
  const listH = y => M_(y.map(v => vs(v)).join(", "));
  /* a question that can be answered on the board as well.  L = [[words, reason, the place on the board (or a list of them), svg]] */
  function askT(q1, L, o){ L = L.filter(Boolean); const a = askD(q1, L.map(z => [z[0], z[1], z[3]]), o), T = {}; a.opts.forEach(p => { const z = L.find(y => String(y[0]) === p[1] && (!y[3] || y[3] === p[2])); if(z && z[2]) [].concat(z[2]).forEach(t => { T[t] = p[0]; }); }); a.board = true; a.T = T; return a; }
  /* rules people really write, each tried out on a number that shows it is wrong */
  function ruleA(q1, m, b, yes, o){
    o = o || {}; const L = [[ruH(m, b, { f:o.f }), Yes(yes)]], sd = [[m, b]], xs = o.xs || [1, 2, 3, 4], put = (a, c, why) => { a = r6(a); c = r6(c); if(!a || sd.some(z => z[0] === a && z[1] === c)) return; const x = xs.find(v => linV(a, c, v) !== linV(m, b, v)); if(x == null) return; sd.push([a, c]); L.push([ruH(a, c, { f:o.f }), `${why} It gives ${N(linV(a, c, x))} for ${xe(x)}, not ${N(linV(m, b, x))}.`]); }; (o.pri || []).forEach(z => put(...z));
    if(b) put(b, m, "That has the start and the step the wrong way round."); put(m, m + b, `That uses ${vs(r6(m + b))} as the start, but ${vs(r6(m + b))} goes with 1.`); put(-m, b, m > 0 ? "That goes down." : "That goes up."); if(b) put(m, -b, "The start isn’t right."); put(m, b + 1, "The start isn’t right."); put(m + 1, b, "The step isn’t right."); return askD(q1, L, { n:o.n || 4 });
  }

  /* ---------------- tab 1 ---------------- */
  function stepsPt(add, q, R, set){
    const { m, b, am, y, UD, ML } = R, { t, p } = q.X, w = q.w, A = vs(am), Bs = vs(b), y1 = vs(y(1)), n = more(q), sN = m === 0 ? "0" : A, gap = t[1] - t[0], pg_ = p[1] - p[0], hidB = b === 0, hidM = am === 1, onTop = v => t.includes(v);
    const NMS = { pat:"The number pattern", tab:"The table", prs:"The pairs", lin:"The graph", eq:"The equation" }, IN = { pat:"in the number pattern", tab:"in the table", prs:"in the pairs", lin:"on the graph", eq:"in the equation" }, Q1 = r => `Where is the ${w[r] === "m" ? O(sN) : B_(Bs)} ${IN[r]}?`, tip = r => w[r] === "m" ? `The step is how much ${yI} changes each time ${xI} goes up by 1.` : `The start is ${yI} when ${xI} is 0.`;
    const WK = { pat:LINE(`Pattern: ${B_(Bs)}, then ${O(sgV(m))} each time`), tab:LINE(`Table: ${B_(Bs)} under 0, and ${O(gap === 1 ? sgV(m) : `${sgV(r6(m * gap))} for ${gap}`)} along`), prs:LINE(`Pairs: (0, ${B_(Bs)}), and ${yI} goes ${O(pg_ === 1 ? sgV(m) : `${sgV(r6(m * pg_))} for ${pg_}`)}`), lin:LINE(`Graph: crosses at ${B_(Bs)}, 1 across, ${O(A)} ${UD}`), eq:LINE(ruH(m, b, { col:1, f:q.X.f }), { ans:true }) }, W_ = (r, id) => [Object.assign({}, WK[r], { gate:id || r })];
    if(R.pic){
      const story = q.st != null; add("pic", story ? "The story" : "The picture", story ? "One number is there at the start. The other comes again and again." : "Figures 1, 2 and 3. What stays the same? What gets added?", { ask:askD(story ? `What is the ${O(A)} in the story?` : `What is the ${O(A)} in the picture?`, story ? [[cap(STO[q.st].w), Yes(`it happens every ${STO[q.st].e}. That is the step.`)], ["What is there at the start", `That is ${Bs}.`], [`${cap(STO[q.st].e)} ${A}`, `That is a time. The ${A} is an amount.`]] : [[`What gets added each time`, Yes(`${A} more ${nounP(q.id, am)} in every figure. That is the step.`)], ["What is there at the start", `That is ${Bs}: the ${nounP(q.id, b)} that ${b === 1 ? "is" : "are"} there before figure 1.`], [`Figure ${A}`, `That is only its number. Figure ${A} has ${vs(y(am))} ${nounP(q.id, 2)}.`]], { n:3 }), w:[LINE(`${story ? "Story" : "Picture"}: start ${B_(Bs)}, step ${O(sgV(m))}`, { gate:"pic" }), Object.assign({}, WK.pat, { gate:"pic" })] });
    } else {
      add("pat", NMS.pat, tip("pat"), { ask:w.pat === "m" ? askT(hidM ? `The step is ${O(sgV(m))}. ${"Where is it in the number pattern?"}` : Q1("pat"), [[`In the jumps: ${UD} ${A} each time`, Yes(`${vs(y(0))} to ${y1} is ${UD} ${A}, and so is the next one.`), "step"], ["It is the first number", `The first number is ${Bs}. That is the start.`, "first"], ["It is the second number", `The second number is ${y1}. The jump to it is what we want.`, "second"], ["It isn’t there", `Look between the numbers: from ${vs(y(0))} to ${y1}.`]], { n }) : askT(hidB ? `The start is ${B_("0")}. Where is it in the number pattern?` : Q1("pat"), [["It is the first number", Yes("nothing has been added yet.".replace("added", m < 0 ? "taken away" : "added")), "first"], ["It is the second number", `That is ${y1}. One step has been taken already.`, "second"], ["In the jumps", `The jumps are ${sgV(m)}. That is the step.`, "step"], ["It isn’t there", "Where does the pattern begin?"]], { n }), w:W_("pat") });
    }
    const tabM = gap === 1 ? [[`From one ${yI} to the next`, Yes(`${yI} goes ${UD} by ${A} each time ${xI} goes up by 1.`), "step"], onTop(am) && am !== 1 ? [`It is the ${A} in the top row`, `That is ${xe(am)}. The top row is the same for every rule.`, "topS"] : null, [`Under ${xe(0)}`, `That is ${Bs}: the start.`, "x0"], [`From one ${xI} to the next`, `That is ${xI} going up by 1. The step is how much ${yI} changes.`, "xs"], onTop(1) ? [`Under ${xe(1)}`, `That is ${y1}. The jump to it is what we want.`, "x1"] : null]
      : [[`${sgV(r6(m * gap))} for ${gap}, so ${vs(m)} for 1`, Yes(`${xI} goes up by ${gap} here, so ${vs(r6(m * gap))} is for ${gap} steps.`), "step"], [`It isn’t there. The step is ${vs(r6(m * gap))}`, `${xI} goes up by ${gap}, not by 1. How much is it for 1?`], onTop(am) ? [`It is the ${A} in the top row`, `That is ${xe(am)}. The top row is the same for every rule with these ${xI} numbers.`, "topS"] : null, [`Under ${xe(t[0])}`, `That is ${vs(y(t[0]))}: only one place, not a change.`, "col0"]];
    const tabB = onTop(0) ? [[`Under ${xe(0)}`, Yes(`${m < 0 ? "nothing has been taken away" : "nothing has been added"} yet, so ${yI} is the start.`), "x0"], t[0] !== 0 ? ["It is the first number", `That goes with ${xe(t[0])}.`, "col0"] : null, onTop(b) && b !== 0 ? [`It is the ${Bs} in the top row`, `That is ${xe(b)}. The top row is the same for every rule.`, "topB"] : null, onTop(1) ? [`Under ${xe(1)}`, `That is ${y1}. One step has been taken already.`, "x1"] : null, [`From one ${yI} to the next`, `That is ${sgV(m)}: the step.`, "step"]]
      : [[`Before the first number: go back to ${xe(0)}`, Yes(`from ${xe(t[0])}, go back ${t[0]} ${t[0] === 1 ? "step" : "steps"} of ${vs(m)}: ${vs(y(t[0]))} ${m < 0 ? "+" : MINUS} ${t[0] === 1 ? "" : `${t[0]} × `}${A} = ${Bs}.`), "pre"], ["It is the first number", `That goes with ${xe(t[0])}, not with ${xe(0)}.`, "col0"], onTop(b) ? [`It is the ${Bs} in the top row`, `That is ${xe(b)}. The top row is the same for every rule with these ${xI} numbers.`, "topB"] : null, ["This table has no start", "It has one. We just can’t see it here."], [`From one ${yI} to the next`, `That is ${sgV(r6(m * gap))}, for ${gap} steps.`, "step"]];
    add("tab", NMS.tab, tip("tab"), { ask:w.tab === "m" ? askT(hidM ? `The step is ${O(sgV(m))}. Where is it in the table?` : Q1("tab"), tabM, { n }) : askT(hidB ? `The start is ${B_("0")}. Where is it in the table?` : Q1("tab"), tabB, { n }), w:W_("tab") });
    const a0 = p[0], a1 = p[1], pAm = p.includes(am) && am !== 1, pB = p.includes(b) && b !== 0, zy = p.find(v => y(v) === 0);
    const prsM = pg_ === 1 ? [[`${xI} goes up 1, and ${yI} goes ${UD} ${A}`, Yes(`from ${prH([a0, y(a0)])} to ${prH([a1, y(a1)])}.`), "step"], am !== 1 ? [`${xI} goes ${UD} ${A}, and ${yI} goes up 1`, `It is the other way round. The first number in a pair is ${xI}.`] : ["In the last pair", "One pair is one place. The step is a change.", "pl"], pAm ? [`In the pair that begins with ${A}`, `In ${prH([am, y(am)])} the ${A} is ${xI}.`, "pS"] : null, p.includes(0) ? ["In the pair that begins with 0", `${prH([0, b])} has the start in it.`, "p0"] : null, ["It isn’t there", `Go from one pair to the next. What happens to ${yI}?`]]
      : [[`${yI} goes ${sgV(r6(m * pg_))} for ${pg_}, so ${vs(m)} for 1`, Yes(`from ${prH([a0, y(a0)])} to ${prH([a1, y(a1)])}, ${xI} goes up by ${pg_}.`), "step"], [`It isn’t there. The step is ${vs(r6(m * pg_))}`, `${xI} goes up by ${pg_}, not by 1. How much is it for 1?`], pAm ? [`In the pair that begins with ${A}`, `In ${prH([am, y(am)])} the ${A} is ${xI}.`, "pS"] : null, ["In the first pair", `One pair is one place. The step is a change.`, "pf"]];
    const prsB = p.includes(0) ? [["In the pair that begins with 0", Yes(`in ${prH([0, b])}, ${xI} is 0, so ${yI} is the start.`), "p0"], zy != null && zy !== 0 ? ["In the pair that ends with 0", `That is ${prH([zy, 0])}. There ${yI} is 0. We want ${xI} to be 0.`, "pz"] : null, pB ? [`In the pair that begins with ${Bs}`, `In ${prH([b, y(b)])} the ${Bs} is ${xI}.`, "pB"] : null, p[0] !== 0 ? ["In the first pair", `In ${prH([p[0], y(p[0])])}, ${xI} is ${vs(p[0])}, not 0.`, "pf"] : ["In the last pair", `In ${prH([p[p.length - 1], y(p[p.length - 1])])}, ${xI} is ${vs(p[p.length - 1])}, not 0.`, "pl"], ["In every pair", "Only one pair has it as the second number."]]
      : [["Between two of the pairs", Yes(`${prH([0, b])} belongs in the set too. It goes between ${prH([-1, y(-1)])} and ${prH([1, y(1)])}.`)], ["In the first pair", `In ${prH([p[0], y(p[0])])}, ${xI} is ${vs(p[0])}, not 0.`, "pf"], ["This set has no start", `It has one: the pair with ${xe(0)}. It just isn’t written here.`]];
    add("prs", NMS.prs, tip("prs"), { ask:w.prs === "m" ? askT(hidM ? `The step is ${O(sgV(m))}. Where is it in the pairs?` : Q1("prs"), prsM, { n }) : askT(hidB ? `The start is ${B_("0")}. Where is it in the pairs?` : Q1("prs"), prsB, { n }), w:W_("prs") });
    const linM = [[`1 across, and ${A} ${UD}`, Yes(`it does that from every point on the line.`), "tri"], am !== 1 ? [`${A} across, and 1 ${UD}`, `Start at ${prH([0, b])} and go 1 across. How far ${UD} is the line?`] : [`2 across, and 1 ${UD}`, `Start at ${prH([0, b])} and go 1 across. How far ${UD} is the line?`], [`Where it crosses the ${yI}-axis`, `That is ${Bs}: the start.`, "yc"], isInt(am) ? [`Where ${xI} is ${A}`, `That is one point, ${prH([am, y(am)])}. The step is a change.`, "atS"] : null];
    const linB = b ? [[`Where it crosses the ${yI}-axis`, Yes(`that is where ${xI} is 0.`), "yc"], [`Where it crosses the ${xI}-axis`, `There ${yI} is 0. We want ${xI} to be 0.`, "xc"], [`1 across, and ${A} ${UD}`, "That is the step.", "tri"], ["At the bottom of the line", "The line goes on, both ways. It has no end."]] : [["Where the two axes cross", Yes(`${xI} is 0 there, and ${yI} is 0 too.`), "yc"], ["At the bottom of the line", "The line goes on, both ways. It has no end."], [`1 across, and ${A} ${UD}`, "That is the step.", "tri"], ["It isn’t on the graph", `Where is ${xe(0)}?`]];
    add("lin", NMS.lin, tip("lin"), { ask:w.lin === "m" ? askT(hidM ? `The step is ${O(sgV(m))}. Where is it on the graph?` : Q1("lin"), linM, { n }) : askT(hidB ? `The start is ${B_("0")}. Where is it on the graph?` : Q1("lin"), linB, { n }), w:W_("lin") });
    const E = ruH(m, b, { f:q.X.f }), first = q.X.f || m < 0 && b > 0;
    if(hidM) add("eq", NMS.eq, `${E}. There is no number in front of ${xI}.`, { ask:askD(`The step is ${O(sgV(m))}. Where is it in ${E}?`, [[m > 0 ? `${xI} is the same as 1${xI}` : `${MINUS}${xI} is the same as ${MINUS}1${xI}`, Yes(`it is 1 lot of ${xI}${m < 0 ? ", taken away" : ""}. We don’t write the 1.`)], ["There is no step", `Try ${xe(1)}, and then ${xe(2)}. Does ${yI} change?`], [`The step is ${vs(Math.abs(b))}`, `That is the start. It is there when ${xI} is 0.`]], { n:3 }), w:W_("eq") });
    else if(hidB) add("eq", NMS.eq, `${E}. There is no number on its own.`, { ask:askD(`The start is ${B_("0")}. Where is it in ${E}?`, [["Nothing is added, so the start is 0", Yes(`when ${xI} is 0, ${yI} is ${vs(m)} × 0 = 0.`)], [`The start is ${vs(m)}`, `That multiplies ${xI}. It is the step.`], ["There is no start", `Put ${xe(0)} in. What is ${yI}?`]], { n:3 }), w:W_("eq") });
    else add("eq", NMS.eq, tip("eq"), { ask:w.eq === "m" ? askT(`Which part of ${E} is the step?`, [[`The number that multiplies ${xI}`, Yes(`${xI} counts the steps, and each one is ${vs(m)}.`), "mul"], ["The number on its own", `That is the start. It doesn’t change when ${xI} does.`, "own"], first ? ["The first number", `The first number here is ${Bs}. That is the start.`] : ["The last number", `That is the start.`], ["Both numbers together", `${vs(m)} ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))} is ${y1}: what ${yI} is when ${xI} is 1.`]], { n:3 }) : askT(`Which part of ${E} is the start?`, [["The number on its own", Yes(`when ${xI} is 0, only this is left.`), "own"], [`The number that multiplies ${xI}`, "That is the step.", "mul"], first ? [`The ${xI}`, `${xI} is how many steps.`] : ["The first number", `The first number here is ${vs(m)}. That is the step.`]], { n:3 }), w:W_("eq") });
    if(set.what && !(q.st != null && m < 0)){ const v = q.l === "sweet" || q.st != null ? 50 : pick2(qSig(q), [100, 60, 1000]); add("use", "Why have five?", "They all say the same thing. They aren’t all as quick.", { ask:askD(`You want ${yI} when ${xe(v)}. Which one is quickest?`, [["The equation", Yes(`${calS(m, b, v)} = ${vs(y(v))}.`)], ["The table", `You would have to carry it on as far as ${xe(v)}.`], ["The graph", "It would have to be very wide, and you would have to read it very closely."], ["The number pattern", `You would have to count on ${vs(v)} times.`]], { n }) }); }
    add("live", "Explore", "Change the start or the step, and watch all five.", liveD({}));
  }
  const pick2 = (s, L) => { let h = 5; for(const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return L[h % L.length]; };
  const calS = (m, b, x) => m < 0 && b > 0 ? `${vs(b)} ${MINUS} ${Math.abs(m) === 1 ? "" : `${vs(-m)} × `}${vs(x)}` : `${Math.abs(m) === 1 ? m < 0 ? MINUS : "" : `${vs(m)} × `}${vs(x)}${b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}` : ""}`;

  /* ---------------- tab 2 ---------------- */
  const SRC = { eq:"equation", lin:"graph", tab:"table", prs:"pairs", pat:"number pattern" };
  function stepsCh(add, q, R, set){
    const { m, b, M, B, by } = q, { dm, db, dbl } = R, y = R.y, Y = x => linV(M, B, x), D = R.D, E = R.D1, E0 = ruH(m, b, { f:q.X.f }), E1 = ruH(M, B, { f:q.X.f }), X = q.X, a = Math.abs(db), am = Math.abs(dm), up = db > 0 ? "up" : "down", mo = db > 0 ? "more" : "less", flip = M === -m && B === b, steep = Math.abs(M) > Math.abs(m), n = more(q), sN = (z, w1, w2) => z === 1 ? w1 : w2;
    const T0 = ["pat", "tab", "prs"].includes(by) ? { pat:"Every number in the pattern", tab:`Every ${yI} in the table`, prs:`The ${yI} in every pair` }[by] : "";
    const said = by === "eq" ? `${E0} is now ${E1}.` : by === "lin" ? flip ? `The line now goes ${M < 0 ? "down" : "up"} by ${vs(Math.abs(M))} for every 1 across. It still goes through ${prH([0, b])}.` : dm ? `The line turns about ${prH([0, b])}. Now it goes ${1} across, ${vs(Math.abs(M))} ${M < 0 ? "down" : "up"}.` : `The whole line slides ${up} ${vs(a)}.` : dbl ? `${T0} is doubled.` : dm ? by === "prs" ? `${prH([0, b])} stays. From there, ${yI} now goes ${M < 0 ? "down" : "up"} by ${vs(Math.abs(M))} each time ${xI} goes up by 1.` : by === "tab" ? `The number under ${xe(0)} stays. Now ${yI} changes by ${vs(M)} each time ${xI} goes up by 1.` : `Still start at ${vs(b)}, but now go ${M < 0 ? "down" : "up"} by ${vs(Math.abs(M))}s.` : `${T0} is ${vs(a)} ${mo}.`;
    add("chg", "Make the change", `Something changes in the ${SRC[by]}. Watch it, and nothing else.`, { dur:1700, lin:true, say:`${said} What happens to the others?`, w:[LINE(`Before: ${ruH(m, b, { col:1 })}`)] });
    const why0 = `Nothing has been added at ${xe(0)}, so a new step can’t change it.`;
    /* one question for each of the others */
    const ASK = {
      eq:() => ruleA("What is the new equation?", M, B, dbl ? "both numbers are doubled." : dm ? `the step is now ${vs(M)}, and the start is still ${vs(B)}.` : `the start is now ${vs(B)}, and the step is still ${vs(M)}.`, { f:X.f, n, pri:dbl ? [[M, b, "That doubles only the step."], [m, B, "That doubles only the start."]] : dm ? [[m, b + dm, "That changes the start. The start stayed."], [M, b + dm, "That changes both. Only the step changed."], [m, b, "That is the old one."]] : [[m + db, b, "That changes the step. The step stayed."], [m, b - db, `That is ${vs(a)} ${db > 0 ? "less" : "more"}, not ${mo}.`], [m, b, "That is the old one."]] }),
      lin:() => askD("What happens to the graph?", dbl ? [[`It gets steeper, and it crosses the ${yI}-axis at ${vs(B)}`, Yes("the start and the step are both doubled.")], [`It slides ${b > 0 ? "up" : "down"} ${vs(Math.abs(b))}, just as steep`, `Then every ${yI} would change by the same amount. Doubling changes the big ones more.`], [`It gets steeper, and still goes through ${prH([0, b])}`, `${vs(b)} is doubled too, so that point moves.`], ["Nothing. Everything is just twice as big", "The axes stay the same, so the line has to move."]] : flip ? [[`It goes ${M < 0 ? "down" : "up"} just as steeply, through the same place on the ${yI}-axis`, Yes(`the start is the same, and the step is now ${vs(M)}.`)], [`It slides ${M < 0 ? "down" : "up"}`, "Then the step would be the same."], b === 0 ? null : [`It goes ${M < 0 ? "down" : "up"}, and crosses the ${yI}-axis at ${vs(-b)}`, "The start hasn’t changed."]] : dm ? [[`It gets ${steep ? "steeper" : "less steep"}, and still goes through ${prH([0, b])}`, Yes(why0.replace("Nothing", "nothing"))], [`It slides ${M > m ? "up" : "down"}, just as steep`, "Then the step would be the same. It isn’t."], [`It gets ${steep ? "less steep" : "steeper"}, and still goes through ${prH([0, b])}`, `The step was ${vs(m)}, and now it is ${vs(M)}.`], [`It gets ${steep ? "steeper" : "less steep"}, and crosses the ${yI}-axis somewhere else`, "The start hasn’t changed."]] : [[`It slides ${up} ${vs(a)}, just as steep`, Yes(`every point moves ${up} by the same amount.`)], [`It gets ${db > 0 === m > 0 ? "steeper" : "less steep"}`, `The step is still ${vs(m)}.`], [`It slides ${db > 0 ? "down" : "up"} ${vs(a)}, just as steep`, `Every ${yI} is ${vs(a)} ${mo}.`], m === -1 ? null : [`It slides ${vs(a)} to the ${db > 0 ? "right" : "left"}`, `Look at ${xe(0)}: ${yI} was ${vs(b)}, and now it is ${vs(B)}.`]], { n }),
      tab:() => { const t = X.t, c = t.slice(0, 4).map(x => r6(Y(x) - y(x))); return askD("What happens to the table?", dbl ? [[`Every ${yI} is doubled`, Yes(`the start is doubled, and so is every step.`)], [`Every ${yI} is ${vs(Math.abs(b))} ${b > 0 ? "more" : "less"}`, "Only the start would have changed then."], [`Only the ${yI} under 0 is doubled`, "Then it wouldn’t change by the same amount each time."]] : dm ? [[t.includes(0) ? `Under 0, ${yI} stays. The others change by different amounts` : "The further along, the more it changes", Yes(`they change by ${c.map(v => vs(v)).join(", ")}, …`)], [`Every ${yI} changes by ${vs(dm)}`, `${why0} And at ${xe(2)}, two steps have been taken.`], [`Every ${yI} is multiplied by ${vs(Math.abs(M))}`, `Try ${xe(1)}: ${vs(y(1))} becomes ${vs(Y(1))}.`], t.includes(0) ? [`Only the ${yI} under 0 changes`, why0] : null] : [[`Every ${yI} is ${vs(a)} ${mo}`, Yes("the start is in all of them.")], t.includes(0) ? [`Only the ${yI} under 0 is ${vs(a)} ${mo}`, "Then it wouldn’t change by the same amount each time."] : ["Only the first one changes", "Then it wouldn’t change by the same amount each time."], [`They change by more and more: ${vs(db)}, ${vs(2 * db)}, ${vs(3 * db)}, …`, "That is what a new step does. Here the start is new."], ["Nothing changes", `At ${xe(0)}, ${yI} was ${vs(b)}. What is it now?`]], { n }); },
      pat:() => { const o = E.pat.y, w = [0, 1, 2, 3, 4], alt = [dm ? w.map(i => r6(D.pat.y[i] + dm)) : w.map(i => i ? D.pat.y[i] : B), dm ? w.map(i => linV(M, r6(b + dm), i)) : w.map(i => linV(r6(m + db) || m, b, i)), w.map(i => linV(m, r6(b - (db || dm)), i))], wy = [dm ? "That is the old jump from a new start. The start stayed." : "The jumps aren’t all the same now.", dm ? "The first number is the start, and it hasn’t changed." : "That changes the jumps. The step stayed.", dm ? "The start stayed, and the jumps changed." : `That is ${vs(a)} ${db > 0 ? "less" : "more"}, not ${mo}.`]; return askD("What is the new number pattern?", [[listH(o.slice(0, 4)) + ", …", Yes(dbl ? "every number is doubled." : dm ? `start at ${vs(B)}, and go ${M < 0 ? "down" : "up"} by ${vs(Math.abs(M))}s.` : `start at ${vs(B)}, and the jumps are still ${sgV(M)}.`)], ...alt.map((L, i) => [listH(L.slice(0, 4)) + ", …", wy[i]])], { n }); },
      same:() => askD(dbl ? "Where does the new line meet the old one?" : "Does any pair fit both, before and after?", dbl ? [[`On the ${xI}-axis`, Yes(`${yI} is 0 there, and twice 0 is still 0.`)], [`On the ${yI}-axis`, `There it was ${vs(b)}, and now it is ${vs(B)}.`], ["Nowhere", "That is for lines that are just as steep as each other."]] : dm ? [[`Yes: ${prH([0, b])}`, Yes(why0.replace("Nothing", "nothing"))], [`Yes: ${prH([1, y(1)])}`, `At ${xe(1)}, ${yI} is now ${vs(Y(1))}.`], ["No. Every pair is new", `Look at ${xe(0)}.`]] : [["No. Every pair is new", Yes(`every ${yI} is ${vs(a)} ${mo}. The two lines never meet.`)], [`Yes: ${prH([0, b])}`, `At ${xe(0)}, ${yI} is now ${vs(B)}.`], [`Yes: ${prH([1, y(1)])}`, `At ${xe(1)}, ${yI} is now ${vs(Y(1))}.`]], { n:3 })
    };
    const ORD = { eq:["tab", "lin", "same"], lin:["eq", "pat", "same"], tab:["eq", "lin", "same"], prs:["lin", "eq", "tab"], pat:["eq", "lin", "same"] }[by].slice(); if(dbl && ORD.indexOf("tab") >= 0 && by === "prs") ORD[2] = "pat"; const TT = { eq:"The equation", lin:"The graph", tab:"The table", pat:"The number pattern", same:"What stays?" }, TP = { eq:"Which number has to change? Or both?", lin:"Show it with your arm, before and after.", tab:`Think about ${xe(0)} first, and then ${xe(1)}.`, pat:"Say it out loud from the start.", same:dbl ? "Which place on the line would stay, even when it is doubled?" : "Look for a pair that is in both." }; R.ord = ORD;
    ORD.forEach((r, i) => add("a" + (i + 1), TT[r], TP[r], { ask:ASK[r](), w:r === "eq" ? [LINE(`Now: ${ruH(M, B, { col:1 })}`, { gate:"a" + (i + 1) })] : r === "lin" ? [LINE(dbl ? "Graph: steeper, and starts somewhere else" : flip ? "Graph: the other way, from the same place" : dm ? `Graph: ${steep ? "steeper" : "less steep"}, from the same place` : `Graph: ${up} ${vs(a)}, just as steep`, { gate:"a" + (i + 1) })] : r === "tab" ? [LINE(dbl ? "Table: every y doubled" : dm ? `Table: changes by ${X.t.slice(0, 4).map(x => vs(r6(Y(x) - y(x)))).join(", ")}, …` : `Table: every ${yI} is ${vs(a)} ${mo}`, { gate:"a" + (i + 1) })] : r === "pat" ? [LINE(`Pattern: ${listH(E.pat.y.slice(0, 4))}, …`, { gate:"a" + (i + 1) })] : [] }));
    add("all", "All five", "The changes, side by side.", { dur:1500, say:dbl ? `When every ${yI} is doubled, the start and the step are both doubled.` : dm ? `A new ${O("step")} is taken again and again, so the change grows: nothing at ${xe(0)}, then more and more.` : `The ${B_("start")} is in every ${yI}, so a new start changes them all by the same amount.`, w:[LINE(dbl ? "Double both" : dm ? "New step: a bigger change every time" : "New start: the same change every time", { ans:true })] });
    add("live", "Explore", "Change the start or the step. The grey line is how it was.", liveD({}));
  }

  /* ---------------- tab 3 ---------------- */
  /* the pairs are "they", and the others are "it" */
  const PR = (t, r) => r !== "prs" ? t : t.replace(/^Its\b/, "Their").replace(/\bits\b/g, "their").replace(/\bIt (goes|gives|uses|changes|starts)\b/g, (z, v) => "They " + v.replace(/es$/, v === "goes" ? "" : "e").replace(/s$/, "")).replace(/\bit (goes|gives|uses|changes|starts)\b/g, (z, v) => "they " + v.replace(/es$/, v === "goes" ? "" : "e").replace(/s$/, "")).replace(/ and goes /, " and go ").replace(/\bIt should go\b/g, "They should go").replace(/\bIt isn’t steep\b/, "They aren’t steep");
  const NMR = { pat:"The number pattern", tab:"The table", prs:"The pairs", lin:"The graph", eq:"The equation" }, isA = r => r === "prs" ? "say" : "says";
  function stepsLy(add, q, R, set){
    const { m, b, bad, lie, M, B, i } = q, D = R.D, L = R.L, y = R.y, X = q.X, n = more(q), A = vs(Math.abs(m)), go = (v, c) => `${v < 0 ? "goes down" : "goes up"} by ${vs(Math.abs(v))}`, tru = `start at ${vs(b)}, and ${m < 0 ? "go down" : "go up"} by ${A}`, bY = bad === "prs" ? L.prs.p.map(p => p[1]) : L[bad].y || [], sv = r => `${NMR[r]} ${isA(r)} ${tru}. So do three of the others.`;
    const TELL = { sw:`it starts at ${vs(B)} and ${go(M)}. The others start at ${vs(b)} and go ${m < 0 ? "down" : "up"} by ${A}.`, st:`it starts at ${vs(B)}. The others start at ${vs(b)}.`, sp:`its step is ${vs(M)}. The others have ${vs(m)}.`, sg:`it ${go(M)}. The others go ${m < 0 ? "down" : "up"} by ${A}.`, c1:`when ${xe(0)}, it gives ${vs(B)}. The others have ${vs(b)}.`, one:"one of its numbers doesn’t fit.", xy:"one of the pairs doesn’t fit.", all:`in ${prH(L.prs.p[0])}, ${xI} should be ${vs(D.prs.p[0][0])}.`, gap:`look at its ${xI} numbers. They go up by 2.`, bend:"its jumps aren’t all the same.", two:`it starts at ${vs(B)} and ${go(M)}. The others start at ${vs(b)} and go ${m < 0 ? "down" : "up"} by ${A}.` };
    const askF = askT("Which one doesn’t belong?", [bad, ...REPS.filter(r => r !== bad)].map((r, j) => [NMR[r], j ? sv(r) : Yes(PR(TELL[lie], bad)), r]), { n:5, keep:true }), nmF = o => REPS.findIndex(r => NMR[r] === o[1]); askF.opts.sort((a, c) => nmF(a) - nmF(c));
    add("find", "Who is lying?", "Four of them are the same relationship. Find the start and the step in each one.", { ask:askF, w:[LINE(`Four of them: start ${B_(vs(b))}, step ${O(vs(m))}`, { gate:"find" }), LINE(`${NMR[bad]} ${bad === "prs" ? "don’t" : "doesn’t"} fit`, { gate:"find" })] });
    const W1 = `Its start is ${vs(b)}, like the others.`, W2 = `Its step is ${vs(m)}, like the others.`, stR = c => `The start is ${vs(c)}. It should be ${vs(b)}`, spR = c => `The step is ${vs(c)}. It should be ${vs(m)}`, swR = "The start and the step have changed places", j1 = lie === "one" ? (bad === "tab" ? X.t : bad === "prs" ? X.p : [0, 1, 2, 3, 4])[i] : 0, tv = lie === "one" ? y(j1) : 0, oth = `The step isn’t right anywhere`;
    const WHAT = { sw:[[swR, Yes(`${vs(b)} should be the start, and ${vs(m)} the step.`)], ["Only the start is wrong", `Its step is ${vs(M)}. It should be ${vs(m)}.`], ["Only the step is wrong", `Its start is ${vs(B)}. It should be ${vs(b)}.`]], two:[["The start and the step are both wrong", Yes(`they should be ${vs(b)} and ${vs(m)}.`)], ["Only the start is wrong", `Its step is ${vs(M)}. It should be ${vs(m)}.`], ["Only the step is wrong", `Its start is ${vs(B)}. It should be ${vs(b)}.`]], st:[[stR(B), Yes(`its step is right: ${vs(m)}.`)], [`The step is wrong`, W2], [swR, `${W2} Only the start is wrong.`]], sp:[[spR(M), Yes(`its start is right: ${vs(b)}.`)], ["The start is wrong", W1], [swR, `${W1} Only the step is wrong.`]],
      sg:[[`It goes ${m < 0 ? "up" : "down"}. It should go ${m < 0 ? "down" : "up"}`, Yes(`the step should be ${vs(m)}, not ${vs(M)}.`)], ["The start is wrong", W1], [`It isn’t steep enough`, `It changes by ${A} each time, like the others, but the other way.`]], c1:[[`It uses ${vs(B)} as the start, but ${vs(B)} goes with ${xe(1)}`, Yes(`at ${xe(0)}, ${yI} is ${vs(b)}.`)], ["The step is wrong", W2], [swR, `${W2} Only the start is wrong.`]],
      one:[[`One number is wrong: ${vs(q.v)} should be ${vs(tv)}`, Yes(`then every jump is ${sgV(r6(m * (bad === "tab" ? X.t[1] - X.t[0] : bad === "prs" ? X.p[1] - X.p[0] : 1)))}.`)], ["The start is wrong", `At ${xe(0)} it would be ${vs(b)}. That fits.`], ["Every number is wrong", "Check the jumps. Most of them are right."]], xy:[[`One pair is back to front`, Yes(`${prH(L.prs.p[i] || [0, 0])} should be ${prH(D.prs.p[i] || [0, 0])}: ${xI} first, then ${yI}.`)], ["One pair has the wrong numbers", "The numbers are right. Look at their order."], ["The step is wrong", "Three of the pairs fit together."]], all:[["Every pair is back to front", Yes(`${xI} comes first, then ${yI}: ${prH(D.prs.p[0])}, not ${prH(L.prs.p[0])}.`)], ["One pair is back to front", "Check another one."], ["The start is wrong", "Look at the order of the numbers."]],
      gap:[[`${yI} goes ${m < 0 ? "down" : "up"} by ${A} while ${xI} goes up by 2`, Yes(`that is only ${vs(M)} for every 1. It should be ${vs(m)}.`)], ["The start is wrong", W1], [`${yI} should go ${m < 0 ? "down" : "up"} by ${vs(Math.abs(M))} each time`, `That is a smaller change still. ${xI} goes up by 2, so ${yI} needs two steps.`]], bend:[["The jumps aren’t all the same", Yes(`${L[bad].y ? L[bad].y.slice(1).map((v, k) => sgV(r6(v - L[bad].y[k]))).join(", ") : ""}. No line does that, so no equation like these would fit.`)], ["The start is wrong", W1], ["The step is wrong", "Which step? There is a different one each time."]] }[lie];
    add("what", bad === "prs" ? "What is wrong with them?" : "What is wrong with it?", "Say exactly what doesn’t match.", { ask:askD(bad === "prs" ? "What is wrong with them?" : "What is wrong with it?", WHAT.map(z => [PR(z[0], bad), PR(z[1], bad)]), { n:3 }) });
    if(set.what && q.l !== "sweet" && bad !== "eq" && M != null) add("who", bad === "prs" ? "Who would they agree with?" : "Who would it agree with?", bad === "prs" ? "They fit together. They belong to another relationship." : "It isn’t wrong about everything. It belongs to another relationship.", { ask:ruleA(bad === "prs" ? "Which equation do these pairs fit?" : `Which equation does this ${{ pat:"number pattern", tab:"table", lin:"graph" }[bad]} fit?`, M, B, `start ${vs(B)}, step ${vs(M)}.`, { n, xs:X.t.filter(v => v), pri:[[m, b, "That is the one the others fit."], [M, b === B ? b + 1 : b, "The start isn’t right."]] }) });
    add("fix", "Put it right", `Make it agree with the others: ${tru}.`, { ask:fixA(q, R, n), w:[LINE(ruH(m, b, { col:1, f:X.f }), { ans:true, gate:"fix" })] });
    add("live", "Explore", "Quick rounds: tap the one that doesn’t belong. Or set a trap for the class.", liveD({}));
  }
  /* put it right: three or four versions of the one that lied */
  function fixA(q, R, n){
    const { m, b, bad, M, B, X } = Object.assign({ X:q.X }, q), D = R.D, f = X.f, alt = [], sd = [[m, b]], put = (a, c, why) => { a = r6(a); c = r6(c); if(!a || sd.some(z => z[0] === a && z[1] === c)) return; sd.push([a, c]); alt.push([a, c, why]); };
    const old = R.L[bad], was = M != null ? null : bad === "pat" ? listH(old.y) : bad === "tab" ? `${yI}: ${listH(old.y)}` : bad === "prs" ? old.p.map(prH).join(", ") : null; if(M != null) put(M, B, "That is what it said before."); put(b || m + 1, m, "That has the start and the step the wrong way round."); put(m, r6(b + m), `Now it starts at ${vs(r6(b + m))}. It should start at ${vs(b)}.`); put(-m, b, m > 0 ? "That goes down." : "That goes up."); put(m + (m > 0 ? 1 : -1), b, "The step isn’t right.");
    const sh = (a, c) => { const z = datW(a, c, X); return bad === "eq" ? ruH(a, c, { f }) : bad === "pat" ? listH(z.pat.y) : bad === "tab" ? `${yI}: ${listH(z.tab.y)}` : bad === "prs" ? z.prs.p.map(prH).join(", ") : ""; }, yes = Yes(`start ${vs(b)}, step ${vs(m)}, like the others.`);
    if(bad !== "lin") return askD(bad === "tab" ? `What should the bottom row be?` : "Which one is right?", [[sh(m, b), yes], was ? [was, "That is what it said before."] : null].concat(alt.map(z => [sh(z[0], z[1]), z[2]])), { n }); const all = [[m, b]].concat(alt.slice(0, 2)), hi = Math.max(1, ...all.flatMap(z => [linV(z[0], z[1], 0), linV(z[0], z[1], 4)])), lo = Math.min(0, ...all.flatMap(z => [linV(z[0], z[1], 0), linV(z[0], z[1], 4)])); const nm = (a, c) => `a graph through (0, ${vs(c)}) and (1, ${vs(r6(a + c))})`; return askD("Which graph is right?", [[nm(m, b), yes, miniL(m, b, lo, hi)]].concat(alt.slice(0, 2).map(z => [nm(z[0], z[1]), z[2], miniL(z[0], z[1], lo, hi)])), { n:3 });
  }
  /* a small graph to choose: the numbers at 0 and 1 are written, so that it can be read */
  function miniL(m, b, lo, hi){
    const Wd = 120, Hd = 104, x0 = -1, x1 = 4.4, p = (hi - lo) * .1 + .6, y0 = lo - p, y1 = hi + p, Xp = x => 6 + (x - x0) / (x1 - x0) * (Wd - 12), Yp = y => Hd - 6 - (y - y0) / (y1 - y0) * (Hd - 12), xa = m ? clamp(Math.min((y0 - b) / m, (y1 - b) / m), x0, x1) : x0, xb = m ? clamp(Math.max((y0 - b) / m, (y1 - b) / m), x0, x1) : x1; let g = ""; for(let i = 0; i <= 4; i++) g += `M${f1(Xp(i))} 6V${Hd - 6}`; const tx = (x, y, t, a) => `<text x="${f1(x)}" y="${f1(clamp(y, 15, Hd - 5))}" font-size="13" text-anchor="${a}" class="mt" fill="#0f172a" style="paint-order:stroke;stroke:#fff;stroke-width:3.5px">${t}</text>`;
    return `<svg viewBox="0 0 ${Wd} ${Hd}" aria-hidden="true"><path d="${g}" stroke="#e2e8f0" fill="none"/><path d="M${f1(Xp(0))} 6V${Hd - 6}M6 ${f1(Yp(0))}H${Wd - 6}" stroke="#94a3b8" stroke-width="1.6" fill="none"/><path d="M${f1(Xp(xa))} ${f1(Yp(m * xa + b))}L${f1(Xp(xb))} ${f1(Yp(m * xb + b))}" stroke="#334155" stroke-width="3.4" stroke-linecap="round"/><circle cx="${f1(Xp(0))}" cy="${f1(Yp(b))}" r="4.400" fill="#1d4ed8"/><circle cx="${f1(Xp(1))}" cy="${f1(Yp(m + b))}" r="4.400" fill="#c2410c"/>${tx(Xp(0) - 7, Yp(b) + 4, vs(b), "end")}${tx(Xp(1) + 8, Yp(m + b) + (m > 0 ? 9 : 1), vs(r6(m + b)), "start")}</svg>`;
  }

  /* ---------------- tab 4 ---------------- */
  function stepsGo(add, q, R){
    const { from, to, m, b } = q, FR_ = { pat:"number pattern", tab:"table", prs:"pairs", lin:"graph", eq:"equation" };
    add("make", `From the ${FR_[from]} to the ${FR_[to]}`, { eq:"Find the start and the step. Set them with − and +.", pat:"Find the start and the step. Set them with − and +.", tab:"Work out each number. Tap a box, and then the keys.", prs:`Work out ${yI} for each pair. Tap a box, and then the keys.`, lin:"Pull the two circles up or down until the line is right." }[to], { dur:600, hands:true, sideKey:"make", side:() => makeCard(), w:[LINE(`Start ${B_(vs(b))}, step ${O(vs(m))}`, { gate:"never" })] });
    add("all", "And the others", "Any one of them gives you all of them.", { dur:1600, say:`One relationship, five ways: ${ruH(m, b, { col:1, f:q.X.f })}.`, w:[LINE(ruH(m, b, { col:1, f:q.X.f }), { ans:true })] });
    add("live", "The map", TEAM.on ? "The other team chooses the next square. Four in a row wins, across or down, and the grey ones are free." : "20 moves, from any one to any other. Which haven’t we done? Tap one.", liveD({ side:() => mapCard() }));
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], q = S.q; G.hits = []; G.H1 = null; if(G.card){ cardS(sp, { x:4, y:4, w:G.W - 8, h:G.H - 8 }); return sp; } ({ pt:pPt, ch:pCh, ly:pLy, go:pGo })[q.kind](sp, k, roomK(k)); return sp; }
  /* on the question card: only the one that is given, or the picture */
  function cardS(sp, b){ const q = S.q, R = S.R; if(q.kind === "pt" && q.id){ sp.push(rawS("cp", picG(b, {}, q.id))); return; } if(q.kind === "pt" && R.pic){ sp.push(rawS("cp", picG(b, {}, R.pic))); return; } if(q.kind !== "go") return; const D = {}; REPS.forEach(r => { D[r] = R.D[r]; }); const Z = {}; REPS.forEach(r => { Z[r] = { o:r === q.from ? 1 : 0 }; }); wallS(sp, b, { D, r:Z, B:Object.fromEntries(REPS.map(r => [r, b])) }); }
  const hlK = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k === i ? seg(G.e, 0, .3) : k === i + 1 ? 1 - seg(G.e, 0, .3) : 0; };
  /* the places that answer this step's question, if it can be answered on the board */
  function hitsW(k, get){ const a = ST[k] && ST[k].ask; if(!a || !a.T || k !== S.step) return; Object.keys(a.T).forEach(t => { const p = get(t); if(p && p.length > 1) G.hits.push({ v:a.T[t], pts:p }); }); }

  function pPt(sp, k, b){
    const L = liveAt(k); if(L) return pLiveW(sp, b, L); const q = S.q, R = S.R, r = {}, am = Math.abs(q.m), X = q.X; REPS.forEach(z => { const id = z === "pat" && R.pic ? "pic" : z, e = rv(k, id); r[z] = { st:e, sm:e, hl:hlK(k, z) }; }); r.pic = { st:rv(k, "pic"), hl:hlK(k, "pic") }; r.tab.pre = q.b; const H = wallS(sp, b, { D:R.D, pic:R.pic, r }), at = idAt(k), h = H[at]; if(!h) return;
    hitsW(k, t => ({ step:h.step, first:h.first, second:h.second, xs:h.xs, pre:h.pre, tri:h.tri, yc:h.yc, xc:h.xc, mul:h.mul, own:h.own, topS:h.topX && h.topX(am), topB:h.topX && h.topX(q.b), x0:h.colX && h.colX(0), x1:h.colX && h.colX(1), col0:h.colX && h.colX(X.t[0]), pS:h.pair && h.pair(am), pB:h.pair && h.pair(q.b), p0:h.pair && h.pair(0), pz:h.pairY && h.pairY(0), pf:h.pair && h.pair(X.p[0]), pl:h.pair && h.pair(X.p[X.p.length - 1]), atS:h.atX && h.atX(am) })[t]);
  }
  function pCh(sp, k, b){
    const L = liveAt(k); if(L) return pLiveW(sp, b, L); const q = S.q, R = S.R, r = {}, al = pg(k, "all", 0, .8); REPS.forEach(z => { const i = R.ord.indexOf(z), c = z === q.by ? pg(k, "chg", .12, .95) : i >= 0 ? rv(k, "a" + (i + 1)) : z === "prs" && R.ord.includes("same") ? rv(k, "a" + (R.ord.indexOf("same") + 1)) : 0, ch = Math.max(c, al); r[z] = { d0:R.D[z], ch, lab:R.dbl ? "× 2" : "", hl:z === q.by ? hlK(k, "chg") : i >= 0 ? hlK(k, "a" + (i + 1)) : z === "prs" && R.ord.includes("same") ? hlK(k, "a" + (R.ord.indexOf("same") + 1)) : 0 }; }); wallS(sp, b, { D:R.D1, r });
  }
  function pLy(sp, k, b){
    const L = liveAt(k); if(L) return pLiveY(sp, b, L); const q = S.q, R = S.R, r = {}, f = rv(k, "find"), w = rv(k, "what"), x = rv(k, "fix"), one = ["one", "xy", "all"].includes(q.lie), D = Object.assign({}, R.L); REPS.forEach(z => { r[z] = { st:f, sm:f, tk:f > 0 ? z === q.bad ? x > .5 ? 2 * x - 1 : -f * (1 - Math.min(1, 2 * x)) : f : 0, hl:z === q.bad ? Math.max(hlK(k, "what"), hlK(k, "who"), hlK(k, "fix")) : 0 }; }); r.tab.pre = q.b;
    const Zb = r[q.bad]; if(x > 0){ D[q.bad] = R.D[q.bad]; Object.assign(Zb, { d0:R.L[q.bad], ch:x, np:1 }); } if(one && w > 0 && x < .5){ Zb.bad = q.lie === "all" ? "all" : q.i; Zb.bo = w * (1 - 2 * x); } const all = q.bad === "lin" && q.M != null ? [linV(q.M, q.B, 0), ...q.X.t.map(v => linV(q.M, q.B, v))] : [], Bx = wallB(b, null, R.L), u = G.u, P = { x:0, y:0, w:Bx.lin.w - 8, h:Bx.lin.h - Math.max(u * 1.25, 17) - 4 };
    wallS(sp, b, { D, r, B:Bx, W:winW(P, q.X.t, R.D.tab.y.concat(all, q.b)) }); if(isS(k, "find") && k === S.step){ const T = ST[k].ask.T; REPS.forEach(z => G.hits.push({ v:T[z], pts:allL(Bx[z]) })); }
  }
  /* one is given, one is being made, and the others wait */
  function pGo(sp, k, b){
    const Lv = liveAt(k), q = S.q, R = S.R, r = {}, D = Object.assign({}, R.D); if(Lv){ REPS.forEach(z => { r[z] = { st:1, sm:1 }; }); r.tab.pre = q.b; wallS(sp, b, { D, r }); return; }
    const mk = isS(k, "make"), L = mk || S.live && S.live.key === qKey && S.live.cells ? needLive() : null, al = pg(k, "all"), won = L && L.won; REPS.forEach(z => { r[z] = z === q.from ? { st:seg(al, .4, 1), sm:seg(al, .4, 1) } : z === q.to ? { hl:mk && !won ? 1 : 0 } : { un:1 - seg(al, .05, .5), o:lerp(.42, 1, seg(al, 0, .4)), st:seg(al, .4, 1), sm:seg(al, .4, 1) }; }); r.tab.pre = q.b;
    const T = r[q.to], Bx = wallB(b, null, R.D), u = G.u, P = { x:0, y:0, w:Bx.lin.w - 8, h:Bx.lin.h - Math.max(u * 1.25, 17) - 4 }, W = winGo(P); if(L){ const two = q.to === "pat" || q.to === "eq", mm = two && !L.sm ? "?" : L.m, bb = two && !L.sb ? "?" : L.b, mine = { m:mm, b:bb }; if(won || al > .35){ T.st = T.sm = won && mk ? 1 : seg(al, .4, 1); if(won && mk) T.tk = 1; } else if(q.to === "tab" || q.to === "prs"){ T.cells = L.cells; T.cur = L.cur; T.wr = L.wr; T.o = 1 - 0 * al; } else { D[q.to] = q.to === "pat" ? { y:[0, 1, 2, 3, 4].map(x => bb === "?" || x && mm === "?" ? "?" : linV(L.m, L.b, x)) } : q.to === "eq" ? Object.assign({ f:q.X.f }, mine) : Object.assign({ x:q.X.t }, mine); if(q.to === "lin"){ T.dots = false; T.c = COL.live; } else { T.st = L.sb ? .6 : 0; T.sm = L.sb && L.sm ? 1 : 0; } } } else if(k < IDX.make){ T.un = 1; }
    const H = wallS(sp, b, { D, r, B:Bx, W }); if(mk && !won && L){ if(q.to === "lin"){ const F = G.WF, n = hxGo(F, L), P0 = F.P([0, L.b]), P1 = F.P([n, linV(L.m, L.b, n)]); sp.push(hdlS("h0", P0, COL.start), hdlS("h1", P1, COL.step)); G.H1 = { F, P0, P1, n }; } else if(H[q.to] && H[q.to].cell) G.H1 = { cell:H[q.to].cell, B:Bx[q.to] }; }
  }
  const limW = () => { const q = S.q, sm = ["sweet", "mild"].includes(q.l), ms = [q.m, q.M || q.m], bs = [q.b, q.B == null ? q.b : q.B]; return { b:[Math.min(sm ? 0 : -6, ...bs), Math.max(10, ...bs)], m:[Math.min(sm ? -3 : -5, ...ms), Math.max(5, ...ms)], s:ms.every(isInt) ? 1 : .5 }; };
  const winGo = P => { const q = S.q, y = S.R.D.tab.y.concat(q.b, linV(q.m, q.b, 1)), A = limW(); return winW(P, q.X.t.length > 4 ? q.X.t : [0, ...q.X.t.slice(0, 3)], [Math.min(Math.max(-16, Math.min(...y, q.l === "sweet" ? 0 : -2)), q.b, q.b + q.m), Math.max(Math.min(26, Math.max(...y, A.b[1] * .8)), q.b, q.b + q.m)]); };
  const hxGo = (F, L) => { for(const n of [3, 2, 1]) if(n < F.x1 - .2){ const y = linV(L.m, L.b, n), z = linV(L.m + 2 * (Math.sign(L.m) || 1), L.b, n), in_ = v => v > F.y0 + .3 && v < F.y1 - .3; if(in_(y) && in_(z) && (isInt(L.m * n) || n === 1)) return n; } return 1; };
  /* Explore on tabs 1 and 2: change the start and the step.  L = { m, b, mk, m0, b0 } */
  const winLv = (P, q) => { const A = limW(), sm = A.b[0] >= 0; return winW(P, q.X.t.length > 4 ? q.X.t : [-1, 0, 1, 2, 3, 4], [Math.min(sm ? 0 : -9, q.b + q.m, q.B != null ? q.B + q.M : 0), Math.max(sm ? 13 : 11, A.b[1] + 1, q.b + q.m, q.B != null ? q.B + q.M : 0)]); };
  function pLiveW(sp, b, L){
    const q = S.q, X = q.X, D = datW(L.m, L.b, X), D0 = q.kind === "ch" ? datW(L.m0, L.b0, X) : null, r = {}, Bx = wallB(b, null, D), u = G.u, P = { x:0, y:0, w:Bx.lin.w - 8, h:Bx.lin.h - Math.max(u * 1.25, 17) - 4 }; REPS.forEach(z => { r[z] = D0 ? { d0:D0[z], ch:1, ar:true } : { st:L.mk ? 1 : 0, sm:L.mk ? 1 : 0 }; }); r.tab.pre = L.b; r.lin.stL = L.mk;
    wallS(sp, b, { D, r, B:Bx, W:winLv(P, q) }); const F = G.WF, n = hxGo(F, L), P0 = F.P([0, clamp(L.b, F.y0, F.y1)]), P1 = F.P([n, clamp(linV(L.m, L.b, n), F.y0, F.y1)]); sp.push(hdlS("h0", P0, COL.start), hdlS("h1", P1, COL.step)); G.H1 = { F, P0, P1, n };
  }
  /* Explore on tab 3: a quick round, or a trap */
  function pLiveY(sp, b, L){
    const T = L.t, D = lieD(T), r = {}, on = L.pick != null || L.mode === "trap" && L.tk, Bx = wallB(b, null, D), u = G.u, P = { x:0, y:0, w:Bx.lin.w - 8, h:Bx.lin.h - Math.max(u * 1.25, 17) - 4 }, tr = datW(T.m, T.b, T.X), eqL = z => JSON.stringify(D[z]) === JSON.stringify(tr[z]); REPS.forEach(z => { r[z] = { st:on ? 1 : 0, sm:on ? 1 : 0, tk:on ? eqL(z) ? 1 : -1 : 0, hl:L.pick === z ? 1 : 0 }; }); r.tab.pre = T.bad === "tab" && T.B != null ? T.B : T.b;
    const ys = tr.tab.y.concat(T.b, T.bad === "lin" && T.M != null ? [T.B, ...T.X.t.map(x => linV(T.M, T.B, x))] : []); wallS(sp, b, { D, r, B:Bx, W:winW(P, T.X.t, ys.map(v => clamp(v, -20, 30))) }); G.H1 = { pan:Bx };
  }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, T = h => `<div class="taskL">${h}</div>`, big = h => `<div class="num bigQ">${h}</div>`, E = ruH(q.m, q.b, { f:q.X.f }), ONE = { pat:"a number pattern", tab:"a table", prs:"a set of pairs", lin:"a graph", eq:"an equation" };
    if(q.kind === "pt") return { t:"Where is it?", s:R.pic ? q.id ? PATS[q.id].name : "A story" : "One relationship, five ways", slot:big(E) + T(q.b === 0 ? `Where is the ${O(vs(R.am))}? And what is the start?` : R.am === 1 ? `Where is the ${B_(vs(q.b))}? And what is the step?` : `Where is the ${O(vs(R.am))}? Where is the ${B_(vs(Math.abs(q.b)))}?`), fig:R.pic ? cardFig(480, q.id ? 150 : 74, 14) : "", note:"Point to them in a number pattern, a table, a set of pairs, a graph and an equation." };
    if(q.kind === "ch") return { t:"Change one", s:"What happens to the others?", slot:big(E) + T(`Something is going to change in the ${SRC[q.by]}. What will the others do?`), note:"Say what you think first. Then we’ll look." };
    if(q.kind === "ly") return { t:"Who is lying?", s:"Four agree, and one doesn’t", slot:T("Here are a number pattern, a table, a set of pairs, a graph and an equation. Four of them say the same thing. Which one doesn’t?"), note:"Don’t call out. Hold up fingers: 1 for the pattern, 2 for the table, 3 for the pairs, 4 for the graph, 5 for the equation." };
    return { t:`Make ${ONE[q.to]}`, s:TEAM.on ? "Four in a row" : "Start anywhere", slot:T(`Here is ${ONE[q.from]}. Make ${ONE[q.to]} for the same relationship.`), fig:q.from === "lin" ? cardFig(430, 252, 14) : cardFig(480, q.from === "tab" ? 104 : 84, 16), note:TEAM.on ? `${TN[TEAM.first]} goes first. If it isn’t right, the other team can take it.` : "Do it on paper first." };
  }

  /* =====================================================================
     EXPLORE, AND THE STEPS WHERE THINGS ARE MADE
     ===================================================================== */
  const TEAM = { turn:0, on:false, first:0 }, TN = ["Blue", "Orange"];
  function firstLive(){
    const q = S.q; if(q.kind === "go"){ TEAM.turn = TEAM.first; const n = q.to === "tab" ? q.X.t.length : q.X.p.length; return { m:q.to === "lin" ? 0 : 1, b:0, sb:false, sm:false, cells:Array(n).fill(""), cur:0, tries:0, won:false, msg:"", wr:null }; }
    if(q.kind === "ly") return Object.assign({ mode:"quick", str:0, best:0, pick:null, tk:true }, { t:quickT() }); return { m:q.kind === "ch" ? q.M : q.m, b:q.kind === "ch" ? q.B : q.b, m0:q.m, b0:q.b, mk:true, ch:null };
  }
  function needLive(){ if(!(S.live && S.live.key === qKey)) S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const endGo = () => { if(S.go && S.live){ Object.assign(S.live, S.go.to); S.go = null; REST.clear(); } };
  function quickT(){ const l = LEVS.includes(S.q.l) ? S.q.l : "mild"; let z; for(let i = 0; i < 9; i++){ z = pick(mk3(l))(); if(!S.live || !S.live.t || S.live.t.bad !== z.bad || hf() < .3) break; } return z; }

  /* ---------------- tab 4: making one ---------------- */
  const teamR_ = who => TEAM.on ? `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${who === i ? " now" : ""}">${TN[i]}<b>${Object.values(MAP).filter(v => v === "k" + i).length}</b></span>`).join("")}</div>` : "";
  const SAYS = { pat:"the pattern has", tab:"the table has", prs:"the pairs have", lin:"the graph is at", eq:"the equation gives" };
  const cellX = () => S.q.to === "tab" ? S.q.X.t : S.q.X.p;
  function checkGo(){
    const L = needLive(), q = S.q, R = S.R; if(L.won) return; let msg = "", ok = false; L.wr = null;
    if(q.to === "tab" || q.to === "prs"){ const X = cellX(), e = L.cells.findIndex(c => c === "" || c === "-" || c === "."); if(e >= 0){ L.cur = e; L.msg = ["ask", "Fill in every box first."]; return; } const i = L.cells.findIndex((c, j) => Math.abs(+c - R.y(X[j])) > 1e-9); ok = i < 0; if(!ok){ L.wr = i; L.cur = i; msg = `Look again at ${xe(X[i])}. ${Math.abs(+L.cells[i] + R.y(X[i])) < 1e-9 ? "Is it above zero, or below?" : +L.cells[i] === R.y(X[i] + 1) ? "That is one step too many." : +L.cells[i] === R.y(X[i] - 1) ? "That is one step too few." : q.b && Math.abs(+L.cells[i] - q.m * X[i]) < 1e-9 ? "Has the start been left out?" : ""}`; } }
    else if(q.to !== "lin" && !(L.sb && L.sm)){ L.msg = ["ask", `Choose ${L.sb ? "the step" : L.sm ? "the start" : "the start and the step"} first.`]; return; }
    else { ok = L.m === q.m && L.b === q.b; if(!ok){ const xs = { pat:[0, 1, 2, 3], tab:q.X.t, prs:q.X.p, lin:[0, 1, 2], eq:[0, 1, 2] }[q.from], x = xs.find(v => linV(L.m, L.b, v) !== R.y(v)); msg = `At ${xe(x)}, yours gives ${N(linV(L.m, L.b, x))}, but ${SAYS[q.from]} ${N(R.y(x))}.`; } }
    if(ok){ L.won = true; L.msg = ""; const key = q.from + ">" + q.to; if(TEAM.on){ L.who = TEAM.turn; if(!/^k/.test(MAP[key] || "")) MAP[key] = "k" + TEAM.turn; } else MAP[key] = "ok"; return; } L.tries++; if(TEAM.on){ TEAM.turn = 1 - TEAM.turn; msg += ` ${TN[TEAM.turn]} can take it now.`; } L.msg = ["ask", msg];
  }
  const kpad = () => `<div class="kpd">${["7", "8", "9", "del", "4", "5", "6", "neg", "1", "2", "3", "nx", "0", S.R.am % 1 ? "." : "", "", "go"].map(k => k === "" ? "<span></span>" : `<button type="button" data-act="key" data-v="${k}"${/^[a-z]{2}/.test(k) ? ` class="wd"` : ""} aria-label="${{ del:"rub out", neg:"minus", nx:"next box", go:"check" }[k] || k}">${{ del:"⌫", neg:MINUS, nx:"Next", go:"Check" }[k] || k}</button>`).join("")}</div>`;
  function makeCard(){
    const L = needLive(), q = S.q, A = limW(), s = A.s; if(L.won) return `${teamR_(L.who)}<div class="bigP sm">${ruH(q.m, q.b, { col:1, f:q.X.f })}</div>${vsay(TEAM.on ? `${TN[L.who]} takes the square.` : L.tries ? "Yes: they match now." : "Yes: first go.", "good")}<div class="ovBtns">${chip("toMap", 1, "To the map", " go")}</div>`; const msg = L.msg ? vsay(L.msg[1], L.msg[0]) : "";
    if(q.to === "tab" || q.to === "prs") return `${teamR_(TEAM.turn)}${kpad()}${msg}`; const st = stepr("gb", `<b class="cStart">Start</b>`, L.sb ? vs(L.b) : "?", L.sb && L.b <= A.b[0], L.b >= A.b[1]), sp = stepr("gm", `<b class="cStep">Step</b>`, L.sm ? vs(L.m) : "?", L.m <= A.m[0], L.m >= A.m[1]);
    return `${teamR_(TEAM.turn)}${q.to === "lin" ? `<div class="taskL">Pull the ${B_("blue")} circle to the start. Then pull the ${O("orange")} one until the step is right.</div>` : st + sp}<div class="ovBtns">${chip("chk", 1, "Check", " go")}</div>${msg}`; void s;
  }
  /* ---------------- the map of the 20 moves ---------------- */
  const ICR = { pat:`<circle cx="5" cy="15" r="2"/><circle cx="12" cy="15" r="2"/><circle cx="19" cy="15" r="2"/><path d="M5 11q3.500-6 7 0q3.500-6 7 0"/>`, tab:`<rect x="3.500" y="6" width="17" height="12" rx="1.500"/><path d="M3.500 12h17M9 6v12M14.700 6v12"/>`, prs:`<path d="M7 5q-4 7 0 14M17 5q4 7 0 14M12 15.500l-1 3"/><circle cx="9.500" cy="12" r=".9" fill="currentColor"/><circle cx="15" cy="12" r=".9" fill="currentColor"/>`, lin:`<path d="M5 3v16h16"/><path d="M5 15L18 5"/>`, eq:`<path d="M9 10h8M9 14h8"/>` }, icR = r => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICR[r]}</svg>`;
  /* four in a row, across or down; a grey square goes with anyone */
  function winMap(){ const own = (i, j) => i === j ? "g" : MAP[REPS[i] + ">" + REPS[j]] || ""; for(const k of ["k0", "k1"]) for(let i = 0; i < 5; i++) for(let s = 0; s < 2; s++) for(const f of [(a, c) => [a, c], (a, c) => [c, a]]){ const C = [0, 1, 2, 3].map(d => f(i, s + d)), V = C.map(c => own(...c)); if(V.every(v => v === k || v === "g") && V.some(v => v === k)) return { k:+k[1], C:C.map(c => c.join()) }; } return null; }
  function mapCard(){
    const q = S.q, W = TEAM.on ? winMap() : null, nD = MOVES.filter(z => MAP[z.join(">")]).length, nx = 1 - TEAM.first; return `${TEAM.on ? teamR_(W ? W.k : nx) : `<div class="mapH"><span>${nD} of 20 done</span></div>`}<table class="mapT" aria-label="The map of moves: from each row, to each column"><tr><th class="ft">from ↓ to →</th>${REPS.map(r => `<th title="to the ${RNM[r].toLowerCase()}" aria-label="to the ${RNM[r].toLowerCase()}">${icR(r)}</th>`).join("")}</tr>${REPS.map((a, i) => `<tr><th><span class="rw">${icR(a)}${RNM[a]}</span></th>${REPS.map((c, j) => { if(a === c) return `<td><span class="no${W && W.C.includes([i, j].join()) ? " win" : ""}"></span></td>`; const key = a + ">" + c, v = MAP[key] || "", dis = TEAM.on && (v || W); return `<td><button type="button" class="${v}${W && W.C.includes([i, j].join()) ? " win" : ""}${key === q.from + ">" + q.to ? " now" : ""}" data-act="mv" data-v="${key}"${dis ? " disabled" : ""} aria-label="from the ${RNM[a].toLowerCase()} to the ${RNM[c].toLowerCase()}${v ? ", done" : ""}">${v === "ok" ? "✓" : v ? TN[+v[1]][0] : ""}</button></td>`; }).join("")}</tr>`).join("")}</table>${W ? vsay(`${TN[W.k]} has four in a row!`, "good") : TEAM.on ? `<div class="tryL">${nD === 20 ? "The map is full. Count the squares." : `${TN[nx]}, choose a square.`}</div>` : `<div class="tryL">${nD === 20 ? "All 20 done!" : "Tap a square to do that move next."}</div>`}<div class="ovBtns">${chip("clrM", 1, "New map", W || nD === 20 ? " go" : "", !nD)}</div>`;
  }

  /* ---------------- challenges for Explore on tabs 1 and 2 ---------------- */
  const CH = (h, ok) => ({ h, ok });
  function chalsW(L){
    const A = limW(), q = S.q, C = [], fit = (m, b) => m >= A.m[0] && m <= A.m[1] && b >= A.b[0] && b <= A.b[1] && isInt(m) && m; let m, b, i = 0; do { m = rnd(Math.ceil(A.m[0]), Math.floor(A.m[1])); b = rnd(A.b[0], A.b[1]); } while((!m || Math.abs(m) === Math.abs(b) || linV(m, b, 4) > 24 || A.b[0] >= 0 && linV(m, b, 3) < 0) && i++ < 200); const y = x => linV(m, b, x), is = (a, c) => z => z.m === a && z.b === c, ex = [m, b];
    if(q.kind === "ch"){ const m0 = L.m0, b0 = L.b0, d = pick([-3, -2, 2, 3, 4]), e = pick([1, 2, -1]); if(fit(m0, b0 + d) || !isInt(m0) && b0 + d >= A.b[0] && b0 + d <= A.b[1]) C.push(CH(`Make every ${yI} ${Math.abs(d)} ${d > 0 ? "more" : "less"} than it was.`, is(m0, b0 + d)), CH(`Make a line just as steep as the grey one, and ${Math.abs(d)} ${d > 0 ? "higher" : "lower"}.`, is(m0, b0 + d))); if(fit(m0 + e, b0)) C.push(CH(`Keep ${prH([0, b0])}, and make ${yI} at ${xe(1)} ${Math.abs(e)} ${e > 0 ? "more" : "less"} than it was.`, is(m0 + e, b0)), CH(`Leave the ${yI} at ${xe(0)} alone, and change the ${yI} at ${xe(2)} by ${sgV(2 * e)}.`, is(m0 + e, b0))); if(fit(2 * m0, 2 * b0) && b0) C.push(CH(`Make every ${yI} twice what it was.`, is(2 * m0, 2 * b0))); if(fit(m0, 0) && b0) C.push(CH(`Keep it just as steep, but make it go through ${prH([0, 0])}.`, is(m0, 0))); const w = [m0 + e, b0 - e]; if(fit(...w)) C.push(CH(`Change both, but keep the pair ${prH([1, linV(m0, b0, 1)])}.`, z => r6(z.m + z.b) === r6(m0 + b0) && z.m !== m0)); return C; }
    if(m) C.push(CH(`Make the equation ${ruH(m, b)}.`, is(...ex)), CH(`Make the number pattern ${listH([0, 1, 2, 3].map(y))}, …`, is(...ex)), CH(`Make ${prH([0, b])} and ${prH([1, y(1)])} two of the pairs.`, is(...ex)), CH(`Make ${prH([1, y(1)])} and ${prH([3, y(3)])} two of the pairs.`, is(...ex)), CH(`Make a graph that crosses the ${yI}-axis at ${vs(b)} and goes 1 across, ${vs(Math.abs(m))} ${m < 0 ? "down" : "up"}.`, is(...ex)), CH(`Make ${yI} = ${vs(y(2))} at ${xe(2)}, with a start of ${vs(b)}.`, is(...ex)));
    const k = L.b + pick([-3, -2, 2, 3]); if(k >= A.b[0] && k <= A.b[1]) C.push(CH(`Make a line just as steep as this one, but starting at ${vs(k)}.`, is(L.m, k))); const t = rnd(2, 3); if(t <= A.m[1]) C.push(CH(`Make ${yI} always ${t === 2 ? "twice" : "three times"} ${xI}.`, is(t, 0))); C.push(CH(`Make every ${yI} the same, whatever ${xI} is.`, z => z.m === 0)); const g = rnd(5, 9); C.push(CH(`Make ${prH([2, g])} one of the pairs, but don’t start at ${g}. There is more than one way.`, z => linV(z.m, z.b, 2) === g && z.b !== g)); return C;
  }
  const okCh = (c, L) => !!(c && c.ok(L));
  function newChal(L){ for(let i = 0; i < 80; i++){ const c = pick(chalsW(L)); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }

  /* ---------------- the cards of Explore ---------------- */
  function liveCard(){
    const L = needLive(), q = S.q; if(q.kind === "ly") return lyCard(L); const A = limW(), c = L.ch, done = okCh(c, L), CB = chalB(L, c && c.h, done);
    return `<div class="bigP">${ruH(L.m, L.b, { col:1, f:q.X.f && L.m })}</div>${q.kind === "ch" ? `<div class="howL">it was ${ruH(L.m0, L.b0, { f:q.X.f })}</div>` : ""}${stepr("st", `<b class="cStart">Start</b>`, vs(L.b), L.b <= A.b[0], L.b >= A.b[1])}${stepr("sp", `<b class="cStep">Step</b>`, vs(L.m), L.m <= A.m[0], L.m >= A.m[1])}<div class="ovBtns">${q.kind === "ch" ? chip("keep", 1, "Compare with this one", "", L.m === L.m0 && L.b === L.b0) : tog("mk", L.mk, "Show the start and the step")}</div>${CB}`;
  }
  const whoL = (act, on, dis) => `<div class="whoL">${REPS.map(r => chip(act, r, RNM[r], on === r ? " on" : "", dis)).join("")}</div>`;
  function tellY(T){
    const D = lieD(T), b = T.b, m = T.m, w = T.own ? T.M === m ? "st" : T.B === b ? "sp" : "sw" : T.lie; return { sw:`its start is ${vs(T.B)} and its step is ${vs(T.M)}.`, st:`it starts at ${vs(T.B)}.`, sp:`its step is ${vs(T.M)}.`, sg:`it goes ${T.M < 0 ? "down" : "up"}.`, c1:`it starts at ${vs(T.B)}. That number goes with ${xe(1)}.`, one:`${vs(T.v)} should be ${vs(T.bad === "tab" ? linV(m, b, T.X.t[T.i]) : T.bad === "prs" ? linV(m, b, T.X.p[T.i]) : linV(m, b, T.i))}.`, xy:`${prH(D.prs.p[T.i] || [0, 0])} is back to front.`, all:"every pair is back to front.", gap:`${xI} goes up by 2, so the step is only ${vs(T.M)}.`, bend:"its jumps aren’t all the same." }[w];
  }
  function lyCard(L){
    const T = L.t, trap = L.mode === "trap", md = `<div class="whoL">${chip("mode", "quick", "Quick round", trap ? "" : " on")}${chip("mode", "trap", "Set a trap", trap ? " on" : "")}</div>`;
    if(!trap || !L.tk) return `${md}${L.pick == null ? `<div class="taskL">Tap the one that doesn’t belong.</div>${whoL("who")}` : `${vsay(L.pick === T.bad ? `Yes: ${PR(tellY(T), T.bad)}` : `${NMR[L.pick]} ${L.pick === "prs" ? "agree" : "agrees"}. It was ${NMR[T.bad].toLowerCase()}: ${PR(tellY(T), T.bad)}`, L.pick === T.bad ? "good" : "ask")}<div class="taskL stm">The others: ${ruH(T.m, T.b, { col:1, f:T.X.f })}</div>`}${trap ? "" : `<div class="strk">In a row <b>${L.str}</b>${L.best > L.str ? ` best ${L.best}` : ""}</div>`}${trap ? `<div class="ovBtns">${chip("tk", 1, "Set another trap", L.pick != null ? " go" : "")}</div>` : L.pick != null ? `<div class="ovBtns">${chip("nxt", 1, "Next one", " go")}</div>` : ""}`;
    const A = trapA(T), same = T.M === T.m && T.B === T.b; return `${md}<div class="taskL">The others look away. Who lies?</div>${whoL("lies", T.bad)}${stepr("tb", `<b class="cStart">${T.bad === "prs" ? "Their" : "Its"} start</b>`, vs(T.B), T.B <= A.b[0], T.B >= A.b[1])}${stepr("tm", `<b class="cStep">${T.bad === "prs" ? "Their" : "Its"} step</b>`, vs(T.M), T.M <= A.m[0], T.M >= A.m[1])}<div class="ovBtns">${chip("tk", 0, "Hide it", " go", same)}${chip("rel", 1, "New numbers")}</div>${same ? vsay(`${T.bad === "prs" ? "They are" : "It is"} telling the truth. Change the start or the step.`, "ask") : ""}`;
  }
  const trapA = T => ({ b:[Math.min(-6, T.b), Math.max(12, T.b + 3)], m:[-6, 6] });
  const trapT = T => { const q = { kind:"ly", m:T.m, b:T.b, X:T.X, bad:T.bad, lie:"sp", own:1, M:r6(T.m + 1 || T.m + 2), B:T.b }; return q; };

  /* ---------------- hands on the board ---------------- */
  const nearR = () => Math.max(G.u * 1.7, 26);
  const canY = L => L.pick == null && (L.mode === "quick" || !L.tk);
  function answerY(L, r){ if(!canY(L)) return; L.pick = r; if(L.mode === "trap") return; if(r === L.t.bad){ L.str++; L.best = Math.max(L.best, L.str); } else L.str = 0; }
  function handDown(p){
    const Z = G.H1; if(!liveOn() || !Z) return false; endGo(); const L = needLive();
    if(Z.pan){ const r = REPS.find(x => inP(Z.pan[x], p)); if(r && canY(L)){ answerY(L, r); hintKey = ""; draw(); } return false; }
    if(Z.cell){ if(!inP(Z.B, p)) return false; let i = -1, d = 1e9; Z.cell.forEach((c, j) => { const e = Math.abs(c[0] - p[0]); if(e < d){ d = e; i = j; } }); if(i >= 0 && d < Z.cell[i][2] * .7){ L.cur = i; draw(); } return false; }
    const d0 = dist(p, Z.P0), d1 = dist(p, Z.P1); if(Math.min(d0, d1) > nearR()) return false; const w = d0 < d1 ? "h0" : "h1"; S.drag = { t:w, n:Z.n, F:Z.F, off:(w === "h0" ? Z.P0 : Z.P1)[1] - p[1] }; return true;
  }
  function handMove(p){ const D = S.drag; if(!D) return; const L = needLive(), A = limW(), v = D.F.iy(clamp(p[1] + D.off, D.F.y, D.F.B)); if(D.t === "h0") L.b = clamp(Math.round(v), ...A.b); else L.m = clamp(Math.round((v - L.b) / D.n / A.s) * A.s, ...A.m); L.msg = ""; }
  function handUp(){}
  function handOver(p){ const Z = G.H1; if(!liveOn() || !Z) return ""; const L = needLive(); if(Z.pan) return canY(L) && REPS.some(r => inP(Z.pan[r], p)) ? "pointer" : ""; if(Z.cell) return inP(Z.B, p) ? "pointer" : ""; return Math.min(dist(p, Z.P0), dist(p, Z.P1)) < nearR() ? "grab" : ""; }

  function keyGo(L, k){
    const i = L.cur, n = L.cells.length; let c = L.cells[i]; L.msg = ""; if(k === "go"){ checkGo(); return; } if(k === "nx"){ L.cur = (i + 1) % n; return; } if(L.wr === i) { L.wr = null; if(k !== "del" && k !== "neg") c = ""; }
    if(k === "del") c = c.slice(0, -1); else if(k === "neg") c = c[0] === "-" ? c.slice(1) : "-" + c; else if(k === "."){ if(!c.includes(".")) c += c === "" || c === "-" ? "0." : "."; } else if(c.replace(/[-.]/g, "").length < 3) c = c === "0" ? k : c === "-0" ? "-" + k : c + k; L.cells[i] = c;
  }
  function onAct(act, v){
    if(!liveOn()) return; endGo(); const L = needLive(), d = +v, q = S.q, A = limW(); REST.clear();
    if(act === "st" || act === "gb"){ L.b = act === "gb" && !L.sb ? d > 0 ? 1 : A.b[0] < 0 ? -1 : 0 : clamp(r6(L.b + d), ...A.b); L.sb = true; L.msg = ""; } else if(act === "sp" || act === "gm"){ L.m = act === "gm" && !L.sm ? d : clamp(r6(L.m + d * A.s), ...A.m); L.sm = true; L.msg = ""; }
    else if(act === "mk") L.mk = !L.mk; else if(act === "keep"){ L.m0 = L.m; L.b0 = L.b; L.ch = null; } else if(act === "chal") L.ch = newChal(L);
    else if(act === "key") keyGo(L, v); else if(act === "chk") checkGo(); else if(act === "toMap"){ showAll(); return; }
    else if(act === "mv"){ NEXT = v.split(">"); if(TEAM.on) TEAM.first = 1 - TEAM.first; newQ(); return; } else if(act === "clrM"){ Object.keys(MAP).forEach(k => { delete MAP[k]; }); }
    else if(act === "who") answerY(L, v); else if(act === "nxt"){ L.t = quickT(); L.pick = null; } else if(act === "mode"){ if(v !== L.mode){ L.mode = v; L.pick = null; L.t = v === "trap" ? trapT(Object.assign({}, L.t, L.t.X.t.join() === "0,2,4,6" && isInt(L.t.m) ? { X:Object.assign({}, L.t.X, { t:X04 }) } : {})) : quickT(); L.tk = true; } }
    else if(act === "lies") L.t.bad = v; else if(act === "tb") L.t.B = r6(L.t.B + d); else if(act === "tm"){ let z = r6(L.t.M + d); if(!z) z = d; L.t.M = z; } else if(act === "tk"){ L.tk = v === "1"; L.pick = null; } else if(act === "rel"){ const r = baseQ(LEVS.includes(q.l) ? q.l : "mild"); L.t = trapT(Object.assign(r, { bad:L.t.bad })); }
    hintKey = ""; draw();
  }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAR(){ return BAR; },
      get B_(){ return B_; },
      get CAPU(){ return CAPU; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIGC(){ return FIGC; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GRP(){ return GRP; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get ICR(){ return ICR; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MAP(){ return MAP; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MOVES(){ return MOVES; },
      get M_(){ return M_; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NEXT(){ return NEXT; },
      get NMR(){ return NMR; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PATS(){ return PATS; },
      get PCN(){ return PCN; },
      get PICS(){ return PICS; },
      get PN(){ return PN; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REPS(){ return REPS; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RNM(){ return RNM; },
      get RUH(){ return RUH; },
      get RUT(){ return RUT; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SAYS(){ return SAYS; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SRC(){ return SRC; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STEPS(){ return STEPS; },
      get STO(){ return STO; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TN(){ return TN; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VPL(){ return VPL; },
      get WCOL(){ return WCOL; },
      get WD(){ return WD; },
      get WHIT(){ return WHIT; },
      get WL(){ return WL; },
      get X04(){ return X04; },
      get X22(){ return X22; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get allL(){ return allL; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get answerY(){ return answerY; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askT(){ return askT; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axB(){ return axB; },
      get axesS(){ return axesS; },
      get bP(){ return bP; },
      get barH(){ return barH; },
      get barP(){ return barP; },
      get barsS(){ return barsS; },
      get baseQ(){ return baseQ; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calS(){ return calS; },
      get calledBack(){ return calledBack; },
      get canY(){ return canY; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get capX(){ return capX; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardWrap(){ return cardWrap; },
      get cellX(){ return cellX; },
      get chG(){ return chG; },
      get chalB(){ return chalB; },
      get chalsW(){ return chalsW; },
      get checkGo(){ return checkGo; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntP(){ return cntP; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get datW(){ return datW; },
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
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endGo(){ return endGo; },
      get eqG(){ return eqG; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get f2(){ return f2; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get figG(){ return figG; },
      get figP(){ return figP; },
      get firstLive(){ return firstLive; },
      get fixA(){ return fixA; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hitB(){ return hitB; },
      get hitsW(){ return hitsW; },
      get hlK(){ return hlK; },
      get hopC(){ return hopC; },
      get hopG(){ return hopG; },
      get hxGo(){ return hxGo; },
      get icR(){ return icR; },
      get idAt(){ return idAt; },
      get inP(){ return inP; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isA(){ return isA; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keyGo(){ return keyGo; },
      get kpad(){ return kpad; },
      get lastI(){ return lastI; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lieD(){ return lieD; },
      get lieW(){ return lieW; },
      get limW(){ return limW; },
      get linAt(){ return linAt; },
      get linG(){ return linG; },
      get linS(){ return linS; },
      get linV(){ return linV; },
      get listAnd(){ return listAnd; },
      get listH(){ return listH; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get lyCard(){ return lyCard; },
      get mP(){ return mP; },
      get makeCard(){ return makeCard; },
      get makeQ(){ return makeQ; },
      get mapCard(){ return mapCard; },
      get mark(){ return mark; },
      get met(){ return met; },
      get midP(){ return midP; },
      get midW(){ return midW; },
      get miniGraph(){ return miniGraph; },
      get miniL(){ return miniL; },
      get mix2C(){ return mix2C; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixRow(){ return mixRow; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get more(){ return more; },
      get moveG(){ return moveG; },
      get mxH(){ return mxH; },
      get nTicks(){ return nTicks; },
      get nearR(){ return nearR; },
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
      get nounP(){ return nounP; },
      get numV(){ return numV; },
      get okCh(){ return okCh; },
      get okMB(){ return okMB; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get ordP(){ return ordP; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pCh(){ return pCh; },
      get pGo(){ return pGo; },
      get pLiveW(){ return pLiveW; },
      get pLiveY(){ return pLiveY; },
      get pLy(){ return pLy; },
      get pN(){ return pN; },
      get pPt(){ return pPt; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get patG(){ return patG; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get picG(){ return picG; },
      get pick(){ return pick; },
      get pick2(){ return pick2; },
      get pieceG(){ return pieceG; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get placesP(){ return placesP; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get prH(){ return prH; },
      get prsG(){ return prsG; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get quickT(){ return quickT; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcB(){ return rcB; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get relW(){ return relW; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roundP(){ return roundP; },
      get rowL(){ return rowL; },
      get ruH(){ return ruH; },
      get ruP(){ return ruP; },
      get ruT(){ return ruT; },
      get ruleA(){ return ruleA; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgV(){ return sgV; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get snapP(){ return snapP; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsCh(){ return stepsCh; },
      get stepsFor(){ return stepsFor; },
      get stepsGo(){ return stepsGo; },
      get stepsLy(){ return stepsLy; },
      get stepsPt(){ return stepsPt; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabG(){ return tabG; },
      get tabX(){ return tabX; },
      get tbG(){ return tbG; },
      get teamR_(){ return teamR_; },
      get tellY(){ return tellY; },
      get tickG(){ return tickG; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trapA(){ return trapA; },
      get trapT(){ return trapT; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitCap(){ return unitCap; },
      get verdict(){ return verdict; },
      get vq(){ return vq; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wMax(){ return wMax; },
      get wN(){ return wN; },
      get wR(){ return wR; },
      get wT(){ return wT; },
      get wake(){ return wake; },
      get wallB(){ return wallB; },
      get wallS(){ return wallS; },
      get wantW(){ return wantW; },
      get whoL(){ return whoL; },
      get wholeS(){ return wholeS; },
      get winGo(){ return winGo; },
      get winLv(){ return winLv; },
      get winMap(){ return winMap; },
      get winOf(){ return winOf; },
      get winW(){ return winW; },
      get xI(){ return xI; },
      get xe(){ return xe; },
      get xsW(){ return xsW; },
      get yI(){ return yI; },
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
  } catch(e){ if(window.__L4Q_DEBUG__) console.error(e); out = ""; }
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
  const [x0, x1, y0, y1] = o.win, xg = o.xg || 1, yg = o.yg || 1, s = o.sq || 24, sy = o.sqy || s, f = o.fs || 12, l = o.look || o.yt || x0 === 0 && !o.cross ? Math.max(24, 10 + 7.2 * Math.max(...[y0, y1].map(v => String(o.yf ? o.yf(v) : vs(v)).length))) : 10, t = o.yt ? 32 : 12, r = 16, b = o.look ? 27 : o.xt ? 38 : y0 === 0 ? 22 : 10;
  const w = (x1 - x0) / xg * s, h = (y1 - y0) / yg * sy, X = x => l + (x - x0) / xg * s, Y = y => t + h - (y - y0) / yg * sy;
  return { l, t, w, h, X, Y, W:l + w + r, H:t + h + b, s, sy, f, xg, yg, un:(px, py) => [x0 + (px - l) / s * xg, y0 + (t + h - py) / sy * yg] };
}
function clipLine(L, win){
  const [x0, x1, y0, y1] = win; if(L.k) return L.k.v >= x0 && L.k.v <= x1 ? [[L.k.v, y0], [L.k.v, y1]] : null;
  const m = L.m.v, c = L.c.v, P = []; const add = (x, y) => { if(x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !P.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-6)) P.push([x, y]); };
  add(x0, m * x0 + c); add(x1, m * x1 + c); if(m){ add((y0 - c) / m, y0); add((y1 - c) / m, y1); } P.sort((a, b) => a[0] - b[0]); return P.length > 1 ? [P[0], P[P.length - 1]] : null;
}
function planeSVG(o, inner){
  if(o.look) return lookSVG(o, inner);
  const g = planeGeo(o), [x0, x1, y0, y1] = o.win, { X, Y } = g, p1 = v => v.toFixed(1), tx = (x, y, a, h, c, z, st) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || g.f}" text-anchor="${a}" fill="${c || PLN.num}"${st || ""}>${h}</text>`;
  const oy = clamp(0, x0, x1), ox = clamp(0, y0, y1), nx = Math.round((x1 - x0) / g.xg), ny = Math.round((y1 - y0) / g.yg), xe = o.xe || 1, ye = o.ye || 1; let d = "", h = "";
  for(let i = 0; i <= nx; i++) d += `M${p1(X(x0 + i * g.xg))} ${p1(Y(y0))}V${p1(Y(y1))}`; for(let i = 0; i <= ny; i++) d += `M${p1(X(x0))} ${p1(Y(y0 + i * g.yg))}H${p1(X(x1))}`;
  h += `<rect x="${p1(X(x0))}" y="${p1(Y(y1))}" width="${p1(g.w)}" height="${p1(g.h)}" fill="#fff"/><path d="${d}" fill="none" stroke="${PLN.grid}" stroke-width="1"/>`;
  h += `<path d="M${p1(X(x0))} ${p1(Y(ox))}H${p1(X(x1) + 9)}M${p1(X(oy))} ${p1(Y(y0))}V${p1(Y(y1) - 9)}" fill="none" stroke="${PLN.axis}" stroke-width="1.7"/><path d="M${p1(X(x1) + 13)} ${p1(Y(ox))}l-7 -3.6v7.200zM${p1(X(oy))} ${p1(Y(y1) - 13)}l-3.6 7h7.200z" fill="${PLN.axis}"/>`;
  const xf = o.xf || (v => vs(v)), yf = o.yf || (v => vs(v)), both = x0 < 0 && y0 < 0;
  for(let i = 0; i <= nx; i++){ const v = r6(x0 + i * g.xg); if(i % xe || (v === 0 && (both || x0 < 0)) || both && i === 0) continue; h += tx(X(v), Y(ox) + g.f * 1.16, "middle", xf(v)); }
  for(let i = 0; i <= ny; i++){ const v = r6(y0 + i * g.yg); if(i % ye || (v === 0 && y0 < 0) || both && i === 0 || v === 0 && x0 === 0 && !o.xt && y0 === 0) continue; h += tx(X(oy) - 5, Y(v) + g.f * .35, "end", yf(v)); }
  if(o.xt) h += tx(X((x0 + x1) / 2), Y(y0) + g.f * 2.7, "middle", o.xt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(x1) + 7, Y(ox) - 7, "middle", "x", PLN.axis, g.f + 3, ' font-style="italic"');
  if(o.yt) h += tx(Math.max(2, X(x0) - g.l + 4), Y(y1) - 20, "start", o.yt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(oy) + 10, Y(y1) - 3, "middle", "y", PLN.axis, g.f + 3, ' font-style="italic"');
  (o.lines || []).forEach(z => { const P = z.pts || clipLine(z.L, o.win); if(!P) return; h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${z.c || PLN.teal}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${z.dash ? ` stroke-dasharray="${z.dash}"` : ""}/>`;
    if(z.h){ const e = P[z.at || P.length - 1], q = z.dx == null ? 0 : z.dx, w = z.dy == null ? -8 : z.dy; h += `<text x="${p1(clamp(X(e[0]) + q, 14, g.W - 14))}" y="${p1(clamp(Y(e[1]) + w, 14, g.H - 8))}" font-size="${g.f + 3}" text-anchor="${z.a || "middle"}" class="halo" fill="${z.c || PLN.teal}">${z.h}</text>`; } });
  (o.pts || []).forEach(([x, y, lab, c, dx, dy]) => { h += `<circle cx="${p1(X(x))}" cy="${p1(Y(y))}" r="4.6" fill="${c || PLN.ink}" stroke="#fff" stroke-width="1.5"/>`; if(lab) h += `<text x="${p1(X(x) + (dx == null ? 9 : dx))}" y="${p1(Y(y) + (dy == null ? -7 : dy))}" font-size="${g.f + 3}" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="${c || PLN.ink}">${lab}</text>`; });
  return `<svg class="pcPic plnS ${o.cls || ""}" viewBox="0 0 ${p1(g.W)} ${p1(g.H)}" role="img" aria-label="${esc(o.aria || "A grid")}"${o.svgA || ""}>${h}${inner || ""}</svg>`;
}
/* =====================================================================
   LP: THE PICTURES (tools/patterns-lines-quiz/pics.js), as strings, for a
   card and for paper. The start is blue and the step is orange, but only
   once a question has been answered, or when the question is about them.
     figs   figures of a pattern in a row, from patterns.js
     seq    a number pattern, with the number of each figure under it
     tab    a table of x and y (cells can be boxes) · prs a set of pairs
     eq, side, eqT   y = 3x + 2 as HTML, only the right side, as plain words
     win    a window for some lines: { win, xg, yg, sq }, with every start
            and step on the grid lines when that can be done
     graph  lines (or dots) on a grid · small a small one, for a choice
     hops   what happens from one number to the next
   A line is { m, b }. ENG.st has the patterns and the situations.
   ===================================================================== */
/* a close look at one part of the plane: numbers along the edges, a darker line at every o.bold, and an axis only if it is in view. Used by planeSVG when o.look is set */
function lookSVG(o, inner){
  const g = planeGeo(o), [x0, x1, y0, y1] = o.win, { X, Y } = g, p1 = v => v.toFixed(1), nx = Math.round((x1 - x0) / g.xg), ny = Math.round((y1 - y0) / g.yg), bd = o.bold || 1, isB = v => Math.abs(v / bd - Math.round(v / bd)) < 1e-6, h2 = o.half ? v => Math.abs(v / o.half - Math.round(v / o.half)) < 1e-6 : () => false; let a = "", b = "", c = "", t = "";
  for(let i = 0; i <= nx; i++){ const v = r6(x0 + i * g.xg), d = `M${p1(X(v))} ${p1(Y(y0))}V${p1(Y(y1))}`; if(isB(v)){ b += d; t += `<text x="${p1(X(v))}" y="${p1(Y(y0) + 19)}" font-size="${g.f + 2}" text-anchor="middle" fill="#334155">${vs(v, 3)}</text>`; } else if(h2(v)) c += d; else a += d; }
  for(let i = 0; i <= ny; i++){ const v = r6(y0 + i * g.yg), d = `M${p1(X(x0))} ${p1(Y(v))}H${p1(X(x1))}`; if(isB(v)){ b += d; t += `<text x="${p1(X(x0) - 6)}" y="${p1(Y(v) + g.f * .4)}" font-size="${g.f + 2}" text-anchor="end" fill="#334155">${vs(v, 3)}</text>`; } else if(h2(v)) c += d; else a += d; }
  let h = `<rect x="${p1(X(x0))}" y="${p1(Y(y1))}" width="${p1(g.w)}" height="${p1(g.h)}" fill="#fff"/><path d="${a}" fill="none" stroke="#dbe3ee" stroke-width="1"/><path d="${c}" fill="none" stroke="#a9b8cb" stroke-width="1.3"/><path d="${b}" fill="none" stroke="#64748b" stroke-width="1.700"/>${t}`;
  if(x0 < 0 && x1 > 0) h += `<path d="M${p1(X(0))} ${p1(Y(y0))}V${p1(Y(y1))}" stroke="#0f172a" stroke-width="2.4"/>`; if(y0 < 0 && y1 > 0) h += `<path d="M${p1(X(x0))} ${p1(Y(0))}H${p1(X(x1))}" stroke="#0f172a" stroke-width="2.4"/>`;
  (o.pts || []).forEach(([x, y, lab, k, dx, dy]) => { h += `<circle cx="${p1(X(x))}" cy="${p1(Y(y))}" r="5" fill="${k || PLN.ink}" stroke="#fff" stroke-width="1.5"/>`; if(lab) h += `<text x="${p1(X(x) + (dx == null ? 9 : dx))}" y="${p1(Y(y) + (dy == null ? -8 : dy))}" font-size="${g.f + 5}" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="${k || PLN.ink}">${lab}</text>`; });
  return `<svg class="pcPic plnS lookP ${o.cls || ""}" viewBox="0 0 ${p1(g.W)} ${p1(g.H)}" role="img" aria-label="${esc(o.aria || "A close look at part of the number plane")}"${o.svgA || ""}>${h}${inner || ""}</svg>`;
}
const LP = (() => {
  const ST = ENG.st, B = ENG.bits, vs = B.vs, r6 = B.r6, MN = "−", f1 = v => (Math.round(v * 10) / 10).toString(), P = { st:"#1d4ed8", up:"#c2410c", ok:"#15803d", vi:"#7c3aed", pk:"#be185d", ink:"#0f172a", mut:"#475569", line:"#334155", bl:"#2563eb", un:"#db2777" };
  const X = '<i class="lv">x</i>', Y = '<i class="lv">y</i>', isI = v => Math.abs(v - Math.round(v)) < 1e-9, yAt = (m, b, x) => r6(m * x + b), esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  /* ---------- the equation. o.f: the start first (2 + 3x) · o.col: the start blue, the step orange · o.X other letters ---------- */
  function side(m, b, o){
    o = o || {}; const am = Math.abs(m), S = t => o.col ? `<b class="cStart">${t}</b>` : t, M = t => o.col ? `<b class="cStep">${t}</b>` : t, x = o.X || X, T = (am === 1 ? "" : M(vs(am, 3))) + x; if(!m) return S(vs(b, 3)); if(!b) return (m < 0 ? MN : "") + T;
    if(o.f || m < 0 && b > 0) return `${S(vs(b, 3))} ${m < 0 ? MN : "+"} ${T}`; return `${m < 0 ? MN : ""}${T} ${b < 0 ? MN : "+"} ${S(vs(Math.abs(b), 3))}`;
  }
  const eq = (m, b, o) => `<span class="nw eqn">${o && o.Y || Y} = ${side(m, b, o)}</span>`, eqT = (m, b, o) => `y = ${side(m, b, Object.assign({ X:"x" }, o || {}, { col:false }))}`;
  /* a number put in for x: 3 × 5 + 2 · 20 − 3 × 5 */
  function sub(m, b, x){ const a = Math.abs(m), n = x < 0 ? `(${vs(x, 5)})` : vs(x, 5), t = a === 1 ? n : `${vs(a, 3)} × ${n}`; return `<span class="nw">${!m ? vs(b, 3) : m < 0 && b > 0 ? `${vs(b, 3)} ${MN} ${t}` : `${m < 0 && !(m === -1 && !x) ? MN : ""}${t}${b ? ` ${b < 0 ? MN : "+"} ${vs(Math.abs(b), 3)}` : ""}`}</span>`; }
  const pt = p => `<span class="nw pr">(${vs(p[0], 4)}, ${vs(p[1], 4)})</span>`, ptT = p => `(${vs(p[0], 4)}, ${vs(p[1], 4)})`, prs = L => `<span class="prsL">${L.map((p, i) => `<span class="nb">${typeof p === "string" ? p : pt(p)}${i < L.length - 1 ? "," : ""}</span>`).join(" ")}</span>`;
  /* ---------- a table. xs and ys are numbers, or words and boxes. o: hx, hy the names of the rows; cx, cy the class of a cell by its place ---------- */
  const cell = v => typeof v === "number" ? vs(v, 4) : v;
  function tab(xs, ys, o){ o = o || {}; const R = (h, L, c, k) => `<tr class="${k}"><th scope="row">${h}</th>${L.map((v, i) => `<td${c && c[i] ? ` class="${c[i]}"` : ""}>${cell(v)}</td>`).join("")}</tr>`; return `<table class="xyT${o.cls ? " " + o.cls : ""}">${R(o.hx || X, xs, o.cx, "rx")}${R(o.hy || Y, ys, o.cy, "ry")}</table>`; }
  /* two lines against the same x */
  function tab2(xs, A, C, o){ o = o || {}; const R = (h, L, k, c) => `<tr class="${k}"><th scope="row">${h}</th>${L.map((v, i) => `<td${o.hot === i ? ' class="hot"' : ""}>${cell(v)}</td>`).join("")}</tr>`; return `<table class="xyT two">${R(o.hx || X, xs, "rx")}${R(o.ha, A, "ln0")}${R(o.hb, C, "ln1")}</table>`; }
  /* ---------- a number pattern: numbers in a row, each with the number of its figure. from: the first figure ---------- */
  function seq(L, o){ o = o || {}; const f = o.from == null ? 0 : o.from; return `<span class="sqP" role="img" aria-label="${esc(L.map((v, i) => `figure ${f + i}: ${typeof v === "number" ? vs(v) : "?"}`).join(", "))}">${L.map((v, i) => `<span class="sqC${o.c && o.c[i] ? " " + o.c[i] : ""}"><b>${cell(v)}${i < L.length - 1 || !o.end ? "," : ""}</b>${o.nof ? "" : `<small>${i ? f + i : `Figure ${f}`}</small>`}</span>`).join("")}${o.end ? "" : '<span class="sqC"><b>…</b></span>'}</span>`; }
  /* ---------- figures of a pattern, in a row. o: W, cap (the biggest one piece may be), col "st" (the start blue, each step orange) or a colour, lab(n), q (figures that are only a ?), h the height a row may have ---------- */
  const PLAIN = { stick:["#f3c770", "#9a5b13"], sq:["#bfdbfe", "#1e40af"], dot:["#a5b4fc", "#3730a3"], seat:["#c8a27e", "#5a3920"], cube:["#a9c9f6", "#1e3f8f"] }, GREY = ["#e5e7eb", "#475569"];
  const tint = (id, o) => { const F = ST.figP(id, 2) || ST.figP(id, 1), t = F.P[0].e.t; return o.col === "st" ? z => ST.grpC(z.b) : o.bw ? () => ["#fff", "#111827"] : () => PLAIN[t] || PLAIN.sq; };
  function figsG(id, ns, o){
    o = o || {}; const W = o.W || 460, gap = o.gap == null ? 24 : o.gap, H0 = o.h || 150, L = ns.map(n => { if(o.q && o.q.includes(n)) return { n, q:1, w:2.2, h:1.6 }; const F = ST.figP(id, n), b = F && F.box; return { n, w:Math.max(b ? b.w : 0, .6), h:Math.max(b ? b.h : 0, .6), none:!F || !F.n }; });
    const fs = o.fs || 15, mn = o.mn == null ? fs * 4.1 : o.mn, wide = s => L.reduce((a, z) => a + Math.max(mn, z.q ? Math.max(46, fs * 3) : z.w * s), 0) + gap * (L.length - 1); let s = Math.min(o.cap || { stick:54, seat:42 }[(ST.figP(id, 2) || ST.figP(id, 1)).P[0].e.t] || 34, H0 / Math.max(...L.map(z => z.q ? .6 : z.h))); while(wide(s) > W - 6 && s > 3) s *= .97;
    const H = Math.max(...L.map(z => z.q ? 44 : z.h * s)), tot = wide(s), col = tint(id, o); let x = (W - tot) / 2, h = ""; const y0 = 4 + H;
    L.forEach(z => { const w = Math.max(mn, z.q ? Math.max(46, fs * 3) : z.w * s), cx = x + w / 2; if(z.q) h += `<rect x="${f1(cx - 22)}" y="${f1(y0 - 44)}" width="44" height="44" rx="9" fill="#fdf2f8" stroke="${P.un}" stroke-width="2.2" stroke-dasharray="6 4"/><text x="${f1(cx)}" y="${f1(y0 - 13)}" font-size="25" text-anchor="middle" fill="${P.un}">?</text>`; else if(!z.none) h += ST.figG(id, z.n, cx, y0 - z.h * s / 2, s, col); const t = o.lab ? o.lab(z.n) : `Figure ${z.n}`; if(t) h += `<text class="ui" x="${f1(cx)}" y="${f1(y0 + fs * 1.45)}" font-size="${fs}" text-anchor="middle" fill="${P.mut}">${t}</text>`; x += w + gap; });
    return { W, H:y0 + fs * (o.lab && !o.lab(ns[0]) ? .4 : 1.95), s:h, k:s };
  }
  function figs(id, ns, o){ o = o || {}; const g = figsG(id, ns, o); return `<svg class="pcPic figP ${o.cls || ""}" viewBox="0 0 ${f1(g.W)} ${f1(g.H)}" role="img" aria-label="${esc(o.aria || `${ST.PATS[id].name}: figures ${ns.join(", ")}`)}">${g.s}</svg>`; }
  /* ---------- a window for lines. xr: the x that have to be seen · o.rows: at most so many squares up · o.keep: more values of y to fit ---------- */
  function win(L, xr, o){
    o = o || {}; const ys = [0].concat(o.keep || []); L.forEach(l => { ys.push(yAt(l.m, l.b, xr[0]), yAt(l.m, l.b, xr[1])); }); const R = o.rows || 14, lo = Math.min(...ys), hi = Math.max(...ys), G = [1, 2, 5, 10, 20, 50, 100].find(g => Math.ceil(hi / g) - Math.floor(lo / g) <= R) || 200, below = xr[0] < 0 || lo < 0, y0 = Math.min(Math.floor(lo / G) * G, xr[0] < 0 ? -G : 0), y1 = Math.max(Math.ceil(hi / G) * G, below ? G : 0);
    const nx = xr[1] - xr[0], xg = nx > 14 ? 2 : 1, n = Math.max((xr[1] - xr[0]) / xg, 1), rows = (y1 - y0) / G || 1, sq = o.sq || Math.min(o.max || 34, (o.W || 380) / n, (o.H || 290) / rows); return { win:[xr[0], xr[1], y0, y1 === y0 ? y0 + G : y1], xg, yg:G, sq:Math.min(sq, 44), sqy:Math.min(sq, 44), fs:o.fs || 13 };
  }
  /* the plane's words for a line */
  const ln = (l, o) => Object.assign({ L:{ m:{ v:l.m }, c:{ v:l.b } }, c:P.line, sw:3 }, o || {});
  /* ---------- a graph. L: lines { m, b, c, dash, h } · o: xr, W (a window made before), pts, dots (only whole numbers from x0 to x1), step (the triangle of the step), xt, yt ---------- */
  function graph(L, o){
    o = o || {}; const W = o.W || win(L, o.xr || [0, 5], o), pts = (o.pts || []).slice(), lines = [];
    L.forEach((l, i) => { const c = l.c || [P.line, P.vi, "#b45309"][i]; if(l.dots){ for(let x = l.dots[0]; x <= l.dots[1]; x++){ const y = yAt(l.m, l.b, x); if(y <= W.win[3] + 1e-9 && y >= W.win[2] - 1e-9) pts.push([x, y, "", c]); } } else lines.push(ln(l, { c, dash:l.dash, h:l.h, at:l.at, dx:l.dx, dy:l.dy, a:l.a })); });
    if(o.step){ const { m, b } = L[0], x = o.step.x || 0, w = o.step.w || 1; lines.push({ pts:[[x, yAt(m, b, x)], [x + w, yAt(m, b, x)], [x + w, yAt(m, b, x + w)]], c:P.up, sw:2.6 }); }
    if(o.start) pts.push([0, L[0].b, "", P.st]);
    return planeSVG(Object.assign({}, W, { lines, pts, xt:o.xt, yt:o.yt, cls:"grP " + (o.cls || ""), aria:o.aria || "A graph", ye:o.ye || (W.sqy < 15 ? 2 : 1), xe:o.xe || 1 }));
  }
  const small = (l, W, o) => graph(Array.isArray(l) ? l : [l], Object.assign({ W:Object.assign({}, W, { sq:Math.min(W.sq, (o && o.w || 190) / ((W.win[1] - W.win[0]) / W.xg)), sqy:Math.min(W.sqy, (o && o.h || 170) / ((W.win[3] - W.win[2]) / W.yg)), fs:12 }), cls:"smP" }, o || {}));
  /* ---------- the same number pattern or row with what is added over it ---------- */
  function hops(L, o){ o = o || {}; const u = o.u || 74, W = u * L.length + 26, y = 62, ox = i => u / 2 + i * u; let h = ""; L.forEach((v, i) => { h += `<text x="${f1(ox(i))}" y="${y}" font-size="24" text-anchor="middle" fill="${o.c && o.c[i] || P.ink}">${typeof v === "number" ? vs(v) : v}</text>`; if(o.lab) h += `<text class="ui" x="${f1(ox(i))}" y="${y + 23}" font-size="13" text-anchor="middle" fill="${P.mut}">${o.lab[i]}</text>`; if(i && o.no !== i){ const d = typeof v === "number" && typeof L[i - 1] === "number" ? r6(v - L[i - 1]) : null, t = o.t ? o.t[i - 1] : d == null ? "?" : (d < 0 ? MN : "+") + vs(Math.abs(d)); h += `<path d="M${f1(ox(i - 1) + 9)} ${y - 24}Q${f1((ox(i - 1) + ox(i)) / 2)} ${y - 46} ${f1(ox(i) - 9)} ${y - 24}" fill="none" stroke="${P.up}" stroke-width="2.4" stroke-linecap="round"/><path d="M${f1(ox(i) - 6)} ${y - 22}l-10 -1.500l6.500 -7z" fill="${P.up}"/><text x="${f1((ox(i - 1) + ox(i)) / 2)}" y="${y - 40}" font-size="17" text-anchor="middle" fill="${P.up}">${t}</text>`; } }); if(!o.end) h += `<text x="${f1(ox(L.length) - u * .3)}" y="${y}" font-size="24" text-anchor="middle" fill="${P.mut}">…</text>`; return `<svg class="pcPic hopP" viewBox="0 0 ${f1(W)} ${o.lab ? y + 32 : y + 12}" role="img" aria-label="${esc(o.aria || `A number pattern: ${L.map(v => typeof v === "number" ? vs(v) : "?").join(", ")}`)}">${h}</svg>`; }
  return { tintP:tint, P, X, Y, yAt, side, eq, eqT, sub, pt, ptT, prs, tab, tab2, seq, figs, figsG, win, graph, small, hops, ln, isI };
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
    view:o.view || "", askW:o.askW || "", askB:o.askB || "", stepS:o.stepS || null, key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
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
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].q.v - s.L[b].q.v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(nmT(s.L[i]))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${nmH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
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
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:"Click every card, the smallest first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`); }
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
   WHAT THE FIVE PAPERS SHARE. The START is y when x is 0 (blue); the STEP
   is how much y changes each time x goes up by 1 (orange); an answer is
   green. An equation can be typed any way round.
   ===================================================================== */
const KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"], ST = ENG.st;
Object.assign(VIEW, { bt:"What’s Between?", fz:"What Is Figure 0?", w3:"Where Is the 3?", rm:"Is There Room for One More?", wf:"Who’s in Front?" });
const tQ = eng => (mq, o) => mqOf(eng, Object.assign({}, mq), Object.assign({ view:VIEW[eng] }, o)), btQ = tQ("bt"), fzQ = tQ("fz"), w3Q = tQ("w3"), rmQ = tQ("rm"), wfQ = tQ("wf");
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const LB = t => `<span class="ansW">${t}</span>`, BS = t => `<b class="cStart">${t}</b>`, OS = t => `<b class="cStep">${t}</b>`, GA = t => `<b>${t}</b>`, xe = v => `<span class="nw">${X_} = ${vs(v, 4)}</span>`, ye = v => `<span class="nw">${Y_} = ${vs(v, 4)}</span>`, eqP = (m, b, o) => LP.eq(m, b, o), eqC = (m, b, o) => LP.eq(m, b, Object.assign({ col:1 }, o)), pH = p => LP.pt(p), nP = v => vs(v, 4), yv = (m, b, x) => LP.yAt(m, b, x), nm1 = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
const upD = m => m < 0 ? "down" : "up", stW = m => `${upD(m)} ${vs(Math.abs(m), 3)}`, sgn = v => (v < 0 ? MINUS : "+") + vs(Math.abs(v), 4), SQP = (L, o) => LP.seq(L, o), ptsOf = (m, b, X) => X.map(x => [x, yv(m, b, x)]);
const TBL = (xs, ys, o) => LP.tab(xs, ys, o), HT = (a, b, o) => LP.graph(a, Object.assign({}, b, o));
/* names for a row of figures */
const nounN = (id, n) => ST.nounP(id, n), capN = id => cap(nounN(id, 2));

/* ---------- reading an equation: y = 3x + 2 · 2 + 3x = y · y − 2 = 3x · y = x/2 + 1. → { m, b } or { err } ---------- */
const EQM = { empty:"Type your equation first.", eq:"An equation has an equals sign. Start with y =.", two:"There is more than one equals sign.", let:"Use only x and y.", pow:"There are no squares in this rule: x is only multiplied by a number.", read:"That can’t be read as an equation yet. Try it like this: y = 2x + 1.", noy:"There is no y in it. Start with y =.", zero:"You can’t divide by 0.", nox:"There is no x in it. What happens to y as x grows?" };
function linOf(t){
  let i = 0; const E = c => { throw { c }; }, T = []; const re = /\s*(\d+\.?\d*|\.\d+|[a-z]|[-+*\/()])/y; while(i < t.length){ if(/^\s*$/.test(t.slice(i))) break; re.lastIndex = i; const k = re.exec(t); if(!k) E("read"); T.push(k[1]); i = re.lastIndex; }
  let p = 0; const K = v => ({ x:0, y:0, c:v }), add = (a, b, s) => ({ x:a.x + s * b.x, y:a.y + s * b.y, c:a.c + s * b.c }), num = a => !a.x && !a.y, sc = (a, k) => ({ x:a.x * k, y:a.y * k, c:a.c * k }), mul = (a, b) => num(a) ? sc(b, a.c) : num(b) ? sc(a, b.c) : E("pow"), div = (a, b) => !num(b) ? E("read") : b.c ? sc(a, 1 / b.c) : E("zero");
  const atom = () => { const k = T[p++]; if(k == null) E("read"); if(k === "("){ const v = expr(); if(T[p++] !== ")") E("read"); return v; } if(k === "-") return sc(atom(), -1); if(k === "+") return atom(); if(/^[\d.]/.test(k)) return K(parseFloat(k)); if(k === "x") return { x:1, y:0, c:0 }; if(k === "y") return { x:0, y:1, c:0 }; return E(/^[a-z]$/.test(k) ? "let" : "read"); };
  const term = () => { let v = atom(); while(p < T.length){ const k = T[p]; if(k === "*"){ p++; v = mul(v, atom()); } else if(k === "/"){ p++; v = div(v, atom()); } else if(k === "(" || /^[a-z\d.]/.test(k)){ if(/^[\d.]/.test(k) && /^[\d.]/.test(T[p - 1])) E("read"); v = mul(v, atom()); } else break; } return v; };
  const expr = () => { let v = term(); while(T[p] === "+" || T[p] === "-"){ const s = T[p++] === "+" ? 1 : -1; v = add(v, term(), s); } return v; };
  const v = expr(); if(p < T.length) E("read"); return v;
}
function readEq(raw){
  let t = String(raw == null ? "" : raw).toLowerCase().replace(CLEAN_MINUS, "-").replace(/[\u00a0\u2009\u202f]/g, " ").replace(/[×·∙⋅]/g, "*").replace(/÷/g, "/").replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, c => { const [n, d] = VULG[c]; return `(${n}/${d})`; }).trim(); if(!t) return { err:"empty" };
  if(/[²³^]/.test(t)) return { err:"pow" }; const S2 = t.split("="); if(S2.length < 2) return { err:"eq" }; if(S2.length > 2) return { err:"two" }; if(!S2[0].trim() || !S2[1].trim()) return { err:"read" };
  try{ const a = linOf(S2[0]), b = linOf(S2[1]), A = a.x - b.x, B = a.y - b.y, C = a.c - b.c; if(Math.abs(B) < 1e-12) return { err:"noy" }; return { m:r10(-A / B), b:r10(-C / B) }; } catch(e){ if(e && e.c) return { err:e.c }; throw e; }
}
/* what sort of slip: the start and the step changed over, y = x + 3 for y = 3x + …, figure 1 taken for the start, the wrong direction */
const EQX = (o, m, b, slips) => EQNQ(o, { m, b }, slips), eqHint = s => { const L = s.L, z = eqv(L.m, 2) && eqv(L.b, 1); return `Any way round: ${NW(z ? "y = 4x + 5" : "y = 2x + 1")} or ${NW(z ? "y = 5 + 4x" : "y = 1 + 2x")}.`; };
function eqSay(A, B, s){
  const { m, b } = A, sm = eqv(B.m, m), sb = eqv(B.b, b), y1 = r6(m + b), W0 = s && s.w0 || `Put ${xe(0)} in: that gives ${vs(B.b, 3)}.`;
  if(sm && eqv(B.b, y1)) return `The step is right. But ${vs(y1, 3)} goes with ${xe(1)}. The start goes with ${xe(0)}, one step back.`;
  if(sm) return `The step is right. Check the start. ${W0}`; if(m !== b && eqv(B.m, b) && eqv(B.b, m)) return `The start and the step have changed places. The number that multiplies ${X_} is the step.`;
  if(eqv(B.m, 1) && eqv(B.b, m)) return `That adds ${vs(m, 3)} to every ${X_}, once. When ${X_} goes up by 1, ${Y_} has to go up by ${vs(m, 3)}, so ${X_} is multiplied by ${vs(m, 3)}.`;
  if(sb && eqv(B.m, -m)) return `The start is right. But ${Y_} goes ${upD(m)} as ${X_} grows, not ${upD(-m)}.`; if(sb) return `The start is right. Check the step: when ${X_} goes up by 1, how much does ${Y_} change?`;
  if(eqv(B.m, -m) && eqv(B.b, -b)) return "Every sign has been turned round. Try the equation with one of the points."; return "";
}
function markEqn(it, s){
  if(empty(s.vals[0])) return { invalid:EQM.empty }; const r = readEq(s.vals[0]);
  if(r.err === "eq"){ const z = readEq("y=" + s.vals[0]); if(!z.err && eqv(z.m, s.L.m) && eqv(z.b, s.L.b)) return { nudge:"That is the right side of it. Now make it an equation: start with y =." }; }
  if(r.err) return { invalid:EQM[r.err] }; if(eqv(r.m, s.L.m) && eqv(r.b, s.L.b)) return { ok:true, marks:[true] };
  if(eqv(r.m, 0) && s.L.m) return { invalid:EQM.nox }; const sl = (s.slips || []).find(z => eqv(z[0], r.m) && eqv(z[1], r.b)), msg = sl ? sl[2] : eqSay(s.L, r, s); return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* ---------- the wrong equations people write for y = mx + b, each with its reason ---------- */
function eqWrong(m, b, o){
  o = o || {}; const E = (M_, B_) => eqP(M_, B_, o), y1 = r6(m + b), say = (M_, B_) => eqSay({ m, b }, { m:M_, b:B_ }), L = [];
  if(m !== b && b > 0 && m > 0) L.push([E(b, m), say(b, m)]); if(m > 0) L.push([E(1, m), say(1, m)]); if(b) L.push([E(m, y1), say(m, y1)]); if(m < 0) L.push([E(-m, b), say(-m, b)]); if(m < 0 && b > 0) L.push([E(-m, -b), `That takes ${vs(b)} away from ${sideW(-m)}. It is the other way round: start with ${vs(b)} and take away.`]);
  L.push([E(m, r6(b + (m < 0 ? -m : m) + (b ? 0 : 1))), say(m, r6(b + Math.abs(m)))], [E(m, r6(b - 1) || 1), say(m, r6(b - 1) || 1)], [E(m + (m > 0 ? 1 : -1), b), say(m + (m > 0 ? 1 : -1), b)]); const k = eqT_(m, b, o); return L.filter(z => plainM(z[0]) !== k);
}
const eqT_ = (m, b, o) => plainM(eqP(m, b, o)), sideW = m => `<span class="nw">${LP.side(m, 0)}</span>`;
/* ---------- how the start and the step show in each of the five ---------- */
const HOWW = (m, b, k, w) => ({ pat:`The first number is ${BS(vs(b))}, so that is the start. Each jump is ${OS(sgn(m))}, so that is the step.`, tab:`Under ${xe(0)} there is ${BS(vs(b))}: the start. Each time ${X_} goes up by 1, ${Y_} goes ${OS(stW(m))}: the step.`, prs:`In ${pH([0, b])}, ${X_} is 0, so the start is ${BS(vs(b))}. Each time ${X_} goes up by 1, ${Y_} goes ${OS(stW(m))}.`, lin:`The line crosses the ${Y_}-axis at ${BS(vs(b))}: the start. ${w > 1 ? `Go ${w} across, and it goes ${stW(r6(w * m))}. For 1 across that is ${OS(vs(m))}: the step.` : `Go 1 across, and it goes ${OS(stW(m))}: the step.`}` })[k];
/* ---------- things to tap ---------- */
/* the columns of a table */
const tabPk = (xs, ys, o) => { o = o || {}; const w = o.w || 58, h = 44, hw = 42; return { W:hw + xs.length * w + 12, H:2 * h + 14, bg:`<rect x="6" y="6" width="${hw + xs.length * w}" height="${2 * h}" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/>`, C:xs.map((x, i) => ({ x:6 + hw + i * w, y:6, w, h:2 * h, r:6, al:`${vs(x)} and ${typeof ys[i] === "number" ? vs(ys[i]) : "a number that isn’t shown"}` })), top:i => txG(6 + hw + (i + .5) * w, 35, vs(xs[i]), 20, COLF.mut) + txG(6 + hw + (i + .5) * w, 35 + h, typeof ys[i] === "number" ? vs(ys[i]) : ys[i], 21, COLF.ink) + (i ? "" : txG(6 + hw / 2, 35, "x", 20, COLF.line, "middle", "itv") + txG(6 + hw / 2, 35 + h, "y", 20, COLF.line, "middle", "itv") + `<path d="M${6 + hw} 6v${2 * h}" stroke="#94a3b8" stroke-width="1.6"/>`) }; };
/* the numbers of a pattern, with their figures under them */
const seqPk = (L, o) => { o = o || {}; const G = rowPk(L.map(v => vs(v)), { w:o.w || 62, h:46, g:8, fs:23 }), f = o.from || 0; return Object.assign(G, { H:G.H + 18, bg:L.map((v, i) => txG(G.C[i].x + G.C[i].w / 2, 70, i ? f + i : `Figure ${f}`, 13, COLF.mut, "middle", "ui")).join("") }); };
/* pairs */
const prsPk = (L, o) => rowPk(L.map(p => LP.ptT(p)), Object.assign({ w:88, h:46, g:8, fs:20, per:4 }, o));
/* pieces of an equation: [["y", 0], ["= ", 0], ["3", 1], …]; only the ones marked 1 can be tapped */
const eqPk = (T, o) => { const fs = 34, ws = T.map(t => Math.max(chW(t[0], fs) + 12, t[1] ? 44 : 10)); let x = 8; const X = ws.map(w => { const a = x; x += w + 4; return a; }), C = [], bg = T.map((t, i) => t[1] ? "" : txG(X[i] + ws[i] / 2, 46, t[0], fs, COLF.ink, "middle", /[xy]/.test(t[0]) ? "itv" : "")).join(""), at = []; T.forEach((t, i) => { if(t[1]){ C.push({ x:X[i], y:8, w:ws[i], h:52, r:10, al:t[0] }); at.push(i); } }); return { W:x + 4, H:68, bg, C, top:k => txG(C[k].x + C[k].w / 2, 46, T[at[k]][0], fs, COLF.ink, "middle", /[xy]/.test(T[at[k]][0]) ? "itv" : "") }; };
/* one thing to tap: whys[i] says why another one is wrong */
const TAP1 = (o, G, sol, whys, z) => PKQ(o, Object.assign({ G, sol:[sol], one:true, max:1, how:"Tap one of them.", what:["one", "of them"], none:"Tap one of them first.", chk:on => on[0] === sol ? true : (whys && (whys[on[0]] || whys.d)) || "Not that one." }, z || {}));
/* ---------- plotting: the plane of a line, and the check of points that have to be on it ---------- */
const plW = (L, xr, o) => LP.win(L, xr, Object.assign({ W:400, H:330 }, o));
const onLn = (m, b, P) => P.every(p => eqv(yv(m, b, p[0]), p[1]));
/* two points of a line: any two that fit */
function lineTo(o, m, b, W, z){
  const S0 = [], [x0, x1, y0, y1] = W.win; for(let x = x0; x <= x1; x++){ const y = yv(m, b, x); if(y >= y0 && y <= y1 && isInt(y / (W.snap ? W.snap[1] : W.yg))) S0.push([x, y]); } if(S0.length < 2) return null; const ans = [S0.find(p => p[0] === 0) || S0[0], S0.filter(p => p[0] !== 0).slice(-1)[0]];
  return PLOTQ(o, W, 2, P => { if(onLn(m, b, P)) return true; const [p, q] = P[0][0] <= P[1][0] ? P : [P[1], P[0]], bad = P.filter(r => !eqv(yv(m, b, r[0]), r[1])); if(p[0] === q[0]) return `Your line goes straight up. In this rule every ${X_} has only one ${Y_}.`; const M_ = (q[1] - p[1]) / (q[0] - p[0]), B_ = p[1] - M_ * p[0], s = eqSay({ m, b }, { m:r10(M_), b:r10(B_) }); return bad.length === 1 && !s ? `${pH(bad[0])} isn’t on it: when ${xe(bad[0][0])}, ${Y_} is ${nP(yv(m, b, bad[0][0]))}.` : `Your line is ${isInt(r6(M_ * 4)) && isInt(r6(B_ * 4)) ? eqP(r6(M_), r6(B_)) : "a different one"}. ${s}`; }, ans, Object.assign({ join:"line", ansDraw:(g, line, thr) => { const C = clipLine({ m:{ v:m }, c:{ v:b } }, W.win); return C ? line(C, PLN.green) : ""; } }, z || {}));
}
/* the choices are small graphs: L = [[{ m, b }, why not]…], the right one first */
const grOpts = (L, W, o) => L.map((z, i) => [{ svg:LP.small(z[0], W, Object.assign({ aria:"A graph" }, o)), name:`a line that crosses the y-axis at ${vs(z[0].b)} and goes ${z[0].m ? stW(z[0].m) : "level"} for each 1 across` }, z[1]]);
/* a story for a line, used in more than one paper */
/* what y is in a story, as words */
const YNM = T => { const y = T.y.replace(/ \(.*/, ""); return { water:"amount of water", savings:"amount of money", battery:"battery level" }[y] || y; }, YUN = T => T.d ? `${YNM(T)} in dollars` : T.u === "%" ? `${YNM(T)}, as a percentage` : `${YNM(T)} in ${T.u === "L" ? "litres" : "centimetres"}`;
const mny = v => isInt(v) ? vs(v) : v.toFixed(2); /* money: $4, and $0.50 */
const STY = [{ t:"A plant", s:(m, b) => `A plant is ${b} cm tall. It grows ${vs(m)} cm every week.`, x:"weeks", y:"height (cm)", st:"how tall it is to begin with", sp:"how much it grows each week", u:"cm" }, { t:"A taxi", s:(m, b) => `A taxi costs $${b} to get in, and $${mny(m)} for every kilometre.`, x:"kilometres", y:"cost ($)", st:"what it costs to get in", sp:"the cost of each kilometre", d:1 }, { t:"Saving", s:(m, b) => `${pick(PEOPLE)} has $${b}, and saves $${mny(m)} every week.`, x:"weeks", y:"savings ($)", st:"the money there is to begin with", sp:"how much is saved each week", d:1 }, { t:"A tank", s:(m, b) => `A tank has ${b} L in it. A tap adds ${vs(m)} L every minute.`, x:"minutes", y:"water (L)", st:"the water there is to begin with", sp:"how much is added each minute", u:"L" }, { t:"A gym", s:(m, b) => `A gym costs $${b} to join, and $${mny(m)} for every visit.`, x:"visits", y:"cost ($)", st:"what it costs to join", sp:"the cost of each visit", d:1 }];
const STD = [{ t:"A candle", s:(m, b) => `A candle is ${b} cm tall. It burns down ${vs(-m)} cm every hour.`, x:"hours", y:"height (cm)", st:"how tall it is to begin with", sp:"how much burns away each hour", u:"cm" }, { t:"A tank", s:(m, b) => `A tank has ${b} L in it, and loses ${vs(-m)} L every minute.`, x:"minutes", y:"water (L)", st:"the water there is to begin with", sp:"how much is lost each minute", u:"L" }, { t:"A phone", s:(m, b) => `A phone is at ${b}%. It loses ${vs(-m)}% every hour.`, x:"hours", y:"battery (%)", st:"how full it is to begin with", sp:"how much is used each hour", u:"%" }];
/* one of two makers, by chance */
const or2 = (f, g) => Object.assign(level => (half() ? f(level) || g(level) : g(level) || f(level)), { two:[f, g] });
/* the two numbers of an equation, in their places */
const eqF = (m, b) => [Fn(m, { al:"The number that multiplies x", w:"sm", neg:true }, [[b, "That is the start: how many there are in figure 0. It goes on its own."], [r6(m + b), "That is figure 1. How many are added each time?"]]), Fn(b, { al:"The number on its own", w:"sm", neg:true }, [[m, `That is the step. It multiplies ${LP.X}.`], [r6(m + b), "That is figure 1. The start is figure 0, one step back."]])];
const PRB = t => `<span class="prB">${t}</span>`;
/* =====================================================================
   ONE RELATIONSHIP, FIVE WAYS: a number pattern, a table, a set of pairs,
   a graph and an equation. The same start and the same step are in every
   one of them, in five different places.
   ===================================================================== */
const RPN = { pat:"number pattern", tab:"table", prs:"set of pairs", lin:"graph", eq:"equation" }, XS = { sweet:[0, 1, 2, 3], mild:[0, 1, 2, 3], medium:[-2, -1, 0, 1, 2], spicy:[0, 1, 2, 3] };
/* a relationship for a level: { m, b, X the x of its table, P of its pairs, w the x that a graph shows } */
function relQ(level, ok){
  for(let i = 0; i < 400; i++){ let m, b, X = XS[level].slice(), P = X.slice(0, 4), w = [0, 5]; const dn = Math.random() < (level === "sweet" ? 0 : .42);
    if(level === "sweet"){ m = rnd(1, 4); b = rnd(0, 6); } else if(level === "mild"){ if(dn){ m = -rnd(1, 4); b = rnd(8, 14); } else { m = pick([1, 2, 3, 4, .5, 1.5]); b = rnd(0, 7); } w = [0, 6]; }
    else if(level === "medium"){ m = (dn ? -1 : 1) * pick([1, 2, 3, 1, 2, .5]); b = rnd(-5, 5); w = [-4, 4]; P = [-1, 0, 1, 2]; } else { m = (dn ? -1 : 1) * pick([2, 3, .5, 1.5, 2.5, 4]); b = rnd(-6, 9); X = pick([[1, 3, 5, 7], [2, 4, 6, 8], [2, 5, 6, 9], [-2, 2, 4, 6], [1, 2, 4, 8]]); P = pick([[-1, 1, 2, 4], [1, 3, 4, 6], [-2, -1, 1, 2]]); w = [-4, 6]; }
    if(m === b || m === 3 && b === 2 || dn && lowL(level) && m * 3 + b < 0) continue; if((!isInt(m)) && level === "sweet") continue; const z = { m, b, X, P, w }; if(!ok || ok(z)) return z; }
  return null;
}
const Yv_ = z => v => yv(z.m, z.b, v), grW = (z, L, o) => { let w = z.w.slice(); if(z.m < 0 && z.b > 0 && w[0] === 0) w[1] = Math.min(w[1], Math.max(4, Math.floor(-z.b / z.m))); return LP.win(L || [z], w, Object.assign({ rows:16, W:400, H:300, max:z.w[0] < 0 ? 30 : 38 }, o)); };
/* can the start and the step be read from the grid lines? */
const grOK = z => { const W = grW(z); return isInt(z.b / W.yg) && (isInt(z.m / W.yg) || isInt(2 * z.m / W.yg)) && z.b >= W.win[2] && z.b <= W.win[3]; };
const grP = (z, o) => LP.graph([z], Object.assign({ W:grW(z) }, o)), stp1 = z => ({ x:0, w:isInt(z.m / grW(z).yg) ? 1 : 2 }), grA = z => grP(z, { start:1, step:stp1(z) });
const repP = (r, z, o) => r === "pat" ? LP.seq([0, 1, 2, 3, 4].map(Yv_(z)), o) : r === "tab" ? TBL(z.X, z.X.map(Yv_(z)), o) : r === "prs" ? LP.prs(ptsOf(z.m, z.b, z.P)) : r === "lin" ? grP(z, o) : `<span class="bigE">${eqP(z.m, z.b, o)}</span>`;
/* how one of them shows its start and its step: the reason after an answer */
function howW(r, z){
  const { m, b } = z, S0 = BS(vs(b)), M0 = OS(sgn(m)); if(r === "pat" || r === "lin") return HOWW(m, b, r, r === "lin" ? stp1(z).w : 1); if(r === "eq") return `In ${eqC(m, b)}, ${S0} is the start and ${M0} is the step.`; const X = r === "tab" ? z.X : z.P, i0 = X.indexOf(0), k = X.findIndex((v, i) => i && v - X[i - 1] === 1), i = k > 0 ? k : 1, d = X[i] - X[i - 1], D = r6(m * d), f = r === "tab" ? xe : v => pH([v, yv(m, b, v)]);
  return `From ${f(X[i - 1])} to ${f(X[i])}, ${LP.Y} goes ${stW(D)}${d > 1 ? ` for ${d}, so ${M0} for 1` : `: the step is ${M0}`}. ${i0 >= 0 ? `When ${xe(0)}, ${LP.Y} is ${S0}: the start.` : `Go back to ${xe(0)}: the start is ${S0}.`}`;
}
/* what is different about another one */
const difW = (z, y) => { const L = []; if(!eqv(y.b, z.b)) L.push(`it starts at ${vs(y.b)}, not at ${vs(z.b)}`); if(!eqv(y.m, z.m)) L.push(`its step is ${sgn(y.m)}, not ${sgn(z.m)}`); return cap(L.join(", and ")) + "."; };
/* three others: the start and the step changed over, figure 1 as the start, another step … */
function othR(z, n, ok){ const { m, b } = z, L = [b > 0 && m > 0 ? { m:b, b:m } : { m:-m, b }, { m, b:r6(b + m) }, { m:r6(m + (m > 0 ? 1 : -1)), b }, { m:-m, b }, { m, b:r6(b - (b > 1 || b < 0 ? 1 : -1)) }, { m:r6(m + (m > 0 ? 1 : -1)), b:r6(b + 1) }, { m:r6(m * 2), b }].filter(y => y.m && (Math.abs(y.m) <= 9) && (!ok || ok(y))), out = []; L.forEach(y => { if(out.length < n && !out.concat([z]).some(q => eqv(q.m, y.m) && eqv(q.b, y.b))) out.push(y); }); return out; }
/* a finished one to look at, beside the question at Sweet and Mild: y = 3x + 2 five ways, with its start blue and its step orange. Never the numbers of the question */
const WALLQ = { tab:1, kind:"pt", m:3, b:2, l:"sweet", X:{ t:[0, 1, 2, 3, 4], p:[0, 1, 2, 3], f:false }, w:{ pat:"m", tab:"m", prs:"m", lin:"m", eq:"m" } };
const wl = (level, o, g) => lowL(level) && !g ? w3Q(WALLQ, Object.assign({ start:"use", stop:"use", land:"use", only:["use"], same:false, stepT:{ use:["Another one, finished", `This is ${eqP(3, 2)}, five ways. The ${BS("start")} is blue and the ${OS("step")} is orange. Where are they in yours?`] }, stepS:{ use:["Another one, finished", `This is ${eqP(3, 2)}, five ways. The ${BS("start")} is blue and the ${OS("step")} is orange.`] } }, o)) : o;
/* ---------- tap the start, or the place that shows it ---------- */
function fwStart(level){
  const low = lowL(level), r = pick(low ? ["pat", "tab", "prs", "lin", "eq"] : ["tab", "prs", "lin", "eq"]), z = relQ(level === "spicy" ? "medium" : level, q => q.b && (r !== "lin" || grOK(q)) && (r === "eq" ? Math.abs(q.m) > 1 && q.b > 0 : true)); if(!z) return null; const { m, b } = z, Y = Yv_(z), o = wl(level, { cat:"fw-start", key:"st" + r, q:"Tap the start.", why:() => howW(r, z) }, r === "lin");
  if(r === "pat"){ const L = [0, 1, 2, 3, 4].map(Y); return TAP1(Object.assign(o, { q:"Tap the start of this number pattern." }), seqPk(L), 0, L.map((v, i) => i ? `That is figure ${i}. ${i === 1 ? "One step has" : `${cap(wordN(i))} steps have`} been taken already.` : null)); }
  if(r === "tab"){ const X = low ? z.X : [-2, -1, 0, 1, 2], i0 = X.indexOf(0); return TAP1(Object.assign(o, { q:"Tap the column that shows the start." }), tabPk(X, X.map(Y)), i0, X.map(v => v ? `There ${xe(v)}. The start is ${LP.Y} when ${xe(0)}.` : null)); }
  if(r === "prs"){ const P = shuffle(ptsOf(m, b, low ? [0, 1, 2, 3] : [-1, 0, 1, 2])), x0 = P.findIndex(p => p[0] === 0); return TAP1(Object.assign(o, { q:"Tap the pair that shows the start." }), prsPk(P), x0, P.map(p => p[0] ? `In ${pH(p)}, ${LP.X} is ${vs(p[0])}. ${p[1] === 0 ? `There ${LP.Y} is 0. ` : ""}The start is ${LP.Y} when ${xe(0)}.` : null)); }
  if(r === "lin"){ const W = grW(z), xc = -b / m; return PLOTQ(Object.assign(o, { q:"Click the start on this graph." }), Object.assign({}, W, { lines:[LP.ln(z)], cls:"grP", snap:[1, W.yg] }), 1, P => P[0][0] === 0 && eqv(P[0][1], b) ? true : eqv(P[0][1], 0) && eqv(P[0][0], xc) ? `There ${ye(0)}. The start is where ${xe(0)}.` : P[0][0] === 0 ? `That is on the ${Y_}-axis, but the line doesn’t cross it there.` : `There ${xe(P[0][0])}. The start is where ${xe(0)}.`, [[0, b]], { ansDraw:() => "" }); }
  const f = z.m < 0 || half(), T = f ? [["y", 0], ["=", 0], [vs(b), 1], [m < 0 ? MINUS : "+", 0], [vs(Math.abs(m)), 1], ["x", 0]] : [["y", 0], ["=", 0], [vs(m), 1], ["x", 0], ["+", 0], [vs(b), 1]]; return TAP1(Object.assign(o, { q:"Tap the start in this equation." }), eqPk(T), f ? 0 : 1, { d:`That number multiplies ${LP.X}, so it is the step.` });
}
/* ---------- the step ---------- */
function fwStep(level){
  const r = pick(level === "sweet" ? ["pat", "tab", "prs", "lin"] : level === "spicy" ? ["tab", "prs", "lin"] : ["tab", "prs", "lin", "eq"]), z = relQ(level, q => (r !== "lin" || grOK(q)) && (r !== "eq" || Math.abs(q.m) !== 1 && q.b)); if(!z) return null; const { m, b } = z, Y = Yv_(z), X = r === "tab" ? z.X : z.P, g = r === "tab" || r === "prs" ? X[1] - X[0] : 1, pic = r === "eq" && half() && m > 0 ? repP("eq", z, { f:1 }) : repP(r, z);
  return NUMQ(wl(level, { cat:"fw-step", key:"sp" + r, q:`What is the step in this ${RPN[r]}?`, pic, pic2:r === "lin" ? grA(z) : pic, calc:false, why:() => howW(r, z) }, r === "lin"), [Fn(m, { al:"The step", w:"sm", neg:true, frac:!isInt(m) }, [[-m, m < 0 ? `${LP.Y} goes down as ${LP.X} grows, so the step is negative.` : `${LP.Y} goes up as ${LP.X} grows, so the step is positive.`], [b, `That is the start: ${LP.Y} when ${xe(0)}.`], g > 1 ? [r6(m * g), `That is for ${g} across. How much is it for 1?`] : null, [Y(1), `That is ${LP.Y} when ${xe(1)}. How much did it change?`], [r6(1 / m), "Go 1 across, and see how far up or down the line goes."]])], `${LB("Step:")} @0@`);
}
/* ---------- to an equation ---------- */
function toEq(level, r){
  const z = relQ(level, q => (q.b || level !== "sweet") && (r !== "lin" || grOK(q))); if(!z) return null; const { m, b } = z, o = wl(level, { cat:"fw-toeq", key:"te" + r + m + b, q:`Write the equation for this ${RPN[r]}.`, pic:repP(r, z), pic2:r === "lin" ? grA(z) : "", why:() => `${howW(r, z)} So ${eqC(m, b)}.` }, r === "lin");
  if(!o.pic2) o.pic2 = o.pic; if(level === "sweet") return NUMQ(Object.assign(o, { calc:false }), eqF(m, b).map((f, i) => i ? f : f), `<span class="nw">${LP.Y} = @0@${LP.X} + @1@</span>`); const X = r === "tab" ? z.X : r === "prs" ? z.P : null, g = X ? X[1] - X[0] : 1, y0 = X ? yv(m, b, X[0]) : null;
  return EQX(o, m, b, (X && X[0] ? [[m, y0, `The step is right. But ${vs(y0)} goes with ${xe(X[0])}, not with ${xe(0)}.`]] : []).concat(g > 1 ? [[r6(m * g), b, `${vs(Math.abs(m * g))} is for ${g} across. How much is it for 1?`]] : [], r === "lin" && b && m ? [[m, r6(-b / m), `The step is right. But that is where it crosses the ${X_}-axis. The start is on the ${Y_}-axis.`]] : []));
}
const fwGE = level => toEq(level, "lin"), fwPE = level => toEq(level, pick(level === "mild" ? ["pat", "tab", "prs"] : ["tab", "prs"]));
/* ---------- from an equation to a graph ---------- */
function fwToGr(level){
  if(level === "sweet"){ const z = relQ(level, q => q.b && q.m <= 3 && q.b <= 5 && q.b !== q.m); if(!z) return null; const O_ = othR(z, 2, y => y.b >= 0 && y.m > 0 && y.m <= 5), W = LP.win([z].concat(O_), [0, 4], { rows:12, max:24, W:200, H:200, keep:[8] }); return CH({ cat:"fw-tograph", key:"gm" + z.m + z.b, gph:true, q:`Which graph shows ${eqP(z.m, z.b)}?`, pic:"", why:() => `It crosses the ${Y_}-axis at ${BS(z.b)}, and goes up ${OS(z.m)} for every 1 across.` }, grOpts([[z]].concat(O_.map(y => [y, difW(z, y)])), W), 3); }
  const z = relQ(level, q => grOK(q) && (level !== "mild" || Math.abs(q.m) <= 3)); if(!z) return null; const e_ = z.w.map(Yv_(z)), W = grW(z, null, { max:z.w[0] < 0 ? 32 : 42, keep:[Math.max(...e_) + 2].concat(z.w[0] < 0 || Math.min(...e_) < 0 ? [Math.min(...e_) - 2] : []) }); return lineTo({ cat:"fw-tograph", key:"gd" + z.m + z.b, q:`Draw the line ${eqP(z.m, z.b, { f:half() && z.b > 0 })}. Click two of its points.`, why:() => `Put a point at the start, ${pH([0, z.b])}. ${isInt(z.m) ? `Then go 1 across and ${stW(z.m)}` : `Then go 2 across and ${stW(2 * z.m)}`}, again and again.` }, z.m, z.b, Object.assign({}, W, { cls:"grP", snap:[1, isInt(z.m / W.yg) && isInt(z.b / W.yg) ? W.yg : W.yg / 2] }));
}
/* ---------- to a table ---------- */
function fwToTab(level){
  const r = level === "sweet" ? pick(["eq", "eq", "lin"]) : pick(["eq", "eq", "lin", "prs"]), z = relQ(level === "spicy" ? "medium" : level, q => r !== "lin" || grOK(q) && isInt(q.m)); if(!z) return null; const { m, b } = z, Y = Yv_(z), X = level === "medium" ? [-2, -1, 0, 1, 2] : level === "mild" ? [0, 1, 2, 3, 5] : [0, 1, 2, 3], miss = level === "sweet" ? [0, 2, 3] : level === "mild" ? [0, 2, 5] : shuffle([-2, 0, pick([1, 2])]).sort((p, q) => p - q); if(r === "lin" && miss.some(v => { const W = grW(z).win; return Y(v) > W[3] || Y(v) < W[2] || v > W[1]; })) return null;
  const pic = r === "prs" ? LP.prs(ptsOf(m, b, level === "medium" ? [1, 2, 3] : [1, 2, 3])) : r === "lin" ? grP(z) : ""; return NUMQ(wl(level, { cat:"fw-totab", key:"tt" + r + m + b, q:r === "eq" ? `Fill in the table for ${eqP(m, b, { f:m > 0 && b > 0 && half() })}.` : `Fill in the table from this ${RPN[r]}.`, pic, pic2:r === "lin" ? grA(z) : pic, calc:false, why:() => r === "eq" ? miss.map(v => `${xe(v)}: ${LP.sub(m, b, v)} = <b>${vs(Y(v))}</b>`).join(". ") + "." : `${howW(r, r === "prs" ? Object.assign({}, z, { P:[1, 2, 3] }) : z)} ${miss.map(v => `When ${xe(v)}, ${LP.Y} is <b>${vs(Y(v))}</b>`).join(". ")}.` }, r === "lin"),
    miss.map(v => Fn(Y(v), { al:`y when x is ${v}`, w:"sm", neg:true }, v ? [[r6(m * v), b ? `That is only ${vs(m)} × ${v < 0 ? `(${vs(v)})` : v}. The ${vs(Math.abs(b))} is still to be ${b < 0 ? "taken away" : m < 0 ? "used: start with it" : "added"}.` : null], [r6(m + b + v), `${LP.X} is multiplied by ${vs(m)}, not added to it.`], v < 0 ? [r6(-m * v + b), `Check the sign: ${vs(m)} × (${vs(v)}) is ${vs(m * v)}.`] : null].filter(q => q && q[1]) : [[m, `When ${xe(0)}, there are 0 lots of ${vs(m)}.`], b ? [0, `When ${xe(0)}, only ${vs(b)} is left.`] : null, [r6(m + b), `That is ${LP.Y} when ${xe(1)}.`]])), TBL(X, X.map(v => miss.includes(v) ? `@${miss.indexOf(v)}@` : Y(v))));
}
/* ---------- the same relationship, shown another way ---------- */
function fwMatch(level){
  const F_ = { sweet:[["eq", "tab"], ["lin", "eq"], ["pat", "eq"], ["prs", "eq"]], mild:[["lin", "eq"], ["eq", "lin"], ["lin", "tab"], ["pat", "eq"]], medium:[["lin", "eq"], ["eq", "lin"], ["tab", "lin"], ["lin", "prs"], ["eq", "prs"]], spicy:[["tab", "lin"], ["lin", "eq"], ["prs", "lin"], ["lin", "tab"]] }[level], [a, c] = pick(F_), z = relQ(level, q => q.b && (a !== "lin" && c !== "lin" || grOK(q)) && Math.abs(q.m) <= 4); if(!z) return null; const O_ = othR(z, 3, y => c !== "lin" || Math.abs(y.b) <= 9 && Math.abs(y.m) <= 5), W = c === "lin" ? LP.win([z].concat(O_.slice(0, 3)), z.w[0] < 0 ? [-3, 3] : [0, 4], { rows:14, max:24, W:200, H:190 }) : null, nm = c === "tab" ? "table" : c === "lin" ? "graph" : c === "prs" ? "set of pairs" : "equation";
  const rp = y => c === "eq" ? eqP(y.m, y.b) : c === "tab" ? TBL(z.X, z.X.map(v => yv(y.m, y.b, v))) : LP.prs(ptsOf(y.m, y.b, z.P)), o = { cat:"fw-match", key:"ma" + a + c, gph:c === "lin", q:a === "eq" ? `Which ${nm} goes with ${eqP(z.m, z.b)}?` : `Which ${nm} goes with this ${RPN[a]}?${c === "lin" ? `<div class="inQ">${repP(a, z)}</div>` : ""}`, pic:a === "eq" || c === "lin" ? "" : repP(a, z), two:c === "lin", why:() => `${howW(a, z)} ${c === "eq" ? `So ${eqP(z.m, z.b)}.` : "Look for the same start and the same step."}` };
  if(a === "lin") o.pic2 = grA(z); return CH(wl(level, o, a === "lin" || c === "lin"), c === "lin" ? grOpts([[z]].concat(O_.map(y => [y, difW(z, y)])), W) : [[rp(z)]].concat(O_.map(y => [rp(y), difW(z, y)])), 4);
}
/* ---------- who is lying? ---------- */
function fwLie(level){
  const mq = Object.assign(ENG.w3.atLev(3, LVE[level])), q = toolSteps("w3", mq), s = q.get("find"), w = q.get("what"); if(!s || !s.ask) return null; const nm = { pat:"The number pattern", tab:"The table", prs:"The pairs", lin:"The graph", eq:"The equation" }, L = ["pat", "tab", "prs", "lin", "eq"], bad = mq.bad, ok = w && w.ask && w.ask.opts.find(x => String(x[0]) === String(w.ask.ok));
  return MC({ cat:"fw-lie", key:"ly" + bad + mq.lie, keep:true, right:L.indexOf(bad), q:"Four of these say the same thing. Which one doesn’t belong?", pic:ePic("w3", mq, "find", { ...(typeof innerWidth === "number" && innerWidth < 560 ? { W:350, H:560 } : { W:560, H:400 }), u:15, trim:false, aria:"A number pattern, a table, a set of pairs, a graph and an equation" }), why:() => `${ok ? `${NB(ok[1])}.` : ""} The other four start at ${BS(vs(mq.b))}, with a step of ${OS(sgn(mq.m))}: ${eqP(mq.m, mq.b)}.`, opts:L.map(r => nm[r]), whys:L.map(r => r === bad ? null : `${nm[r]} start${r === "prs" ? "" : "s"} at ${vs(mq.b)}, with a step of ${sgn(mq.m)}. So do three of the others.`) });
}
/* ---------- change one thing ---------- */
function fwChg(level){
  const z = relQ(level === "spicy" ? "medium" : level, q => q.b && grOK(q) && isInt(q.m)); if(!z) return null; const st = half(), d = pick([2, 3, -2, 4]), n = st ? { m:z.m, b:z.b + d } : { m:z.m + (z.m > 0 ? 1 : -1) * rnd(1, 2), b:z.b }, y = level === "mild" ? pick(["g", "p"]) : pick(["g", "p", "t"]), W = LP.win([z, n], z.w[0] < 0 ? [-3, 3] : [0, 4], { rows:16, max:32, W:400, H:300 }), pic2 = LP.graph([Object.assign({ dash:"7 5", c:"#7b8aa0" }, z), n], { W }), base = `${eqP(z.m, z.b)} is changed to ${eqP(n.m, n.b)}.`; if(st && n.b === 0 || n.m === z.b) return null; /* the step can't be the same number as the start: then two answers would be right */
  const stp = z.m > 0 ? "goes up more steeply" : "goes down more steeply";
  if(y === "g") return CH({ cat:"fw-chg", key:"cg" + st, q:`${base} What happens to the graph?`, pic:"", pic2, why:() => st ? `The start changes from ${vs(z.b)} to ${vs(n.b)}, and the step stays the same. So every point moves ${d > 0 ? "up" : "down"} by ${Math.abs(d)}.` : `The start stays at ${vs(z.b)}. The step changes from ${sgn(z.m)} to ${sgn(n.m)}, so the line ${stp}.` }, st ? [[`It moves ${d > 0 ? "up" : "down"} by ${Math.abs(d)}, and is just as steep`], [`It gets ${d > 0 ? "steeper" : "less steep"}`, "How steep it is depends on the step, and that is the same."], [`It moves ${Math.abs(d)} to the ${d > 0 !== (z.m === -1) ? "right" : "left"}` /* with a step of −1, up 2 and right 2 are the same move */, `The start is on the ${Y_}-axis, so it moves up or down.`], ["Only the first point moves", `Try ${xe(1)}: ${vs(yv(z.m, z.b, 1))} becomes ${vs(yv(n.m, n.b, 1))}.`]] : [[`It is steeper, and still goes through ${pH([0, z.b])}`], ["It moves up, and is just as steep", `Try ${xe(0)} in both of them. Has the start changed?`], [`It is steeper, and goes through ${pH([0, n.m])}`, `${vs(n.m)} is the step. The start is still ${vs(z.b)}.`], ["It is less steep", `For 1 across, it goes ${stW(n.m)} now. Before it was ${vs(Math.abs(z.m))}.`]], 4);
  if(y === "p"){ const p1 = [1, yv(z.m, z.b, 1)], p2 = [1, yv(n.m, n.b, 1)]; return CH({ cat:"fw-chg", key:"cp" + st, q:`${base} Is there a pair that fits both of them?`, pic:"", pic2, why:() => st ? `Every ${LP.Y} changes by ${sgn(d)}, so no pair stays the same.` : `When ${xe(0)}, the step hasn’t been used yet. Both of them give ${vs(z.b)}.` }, st ? [["No. Every pair is different"], [`Yes: ${pH([0, z.b])}`, `In ${eqP(n.m, n.b)}, ${LP.Y} is ${vs(n.b)} when ${xe(0)}.`], [`Yes: ${pH(p1)}`, `In ${eqP(n.m, n.b)}, ${LP.Y} is ${vs(p2[1])} when ${xe(1)}.`]] : [[`Yes: ${pH([0, z.b])}`], ["No. Every pair is different", `Try ${xe(0)} in both of them.`], [`Yes: ${pH(p1)}`, `In ${eqP(n.m, n.b)}, ${LP.Y} is ${vs(p2[1])} when ${xe(1)}.`]], 3); }
  const X = [0, 1, 2, 3], e = r6(n.m - z.m); return CH({ cat:"fw-chg", key:"ct" + st, q:`${base} What happens to the ${LP.Y} row of its table?`, pic:"", pic2:`<div class="twoT">${TBL(X, X.map(Yv_(z)))}${TBL(X, X.map(v => yv(n.m, n.b, v)))}</div>`, why:() => st ? `The start is ${d > 0 ? "bigger" : "smaller"} by ${Math.abs(d)}, and the step is the same. So every number changes by ${sgn(d)}.` : `Under ${xe(0)} nothing changes. Then 1 more lot of ${vs(e)} each time: ${sgn(e)}, ${sgn(2 * e)}, ${sgn(3 * e)}.` }, st ? [[`Every number changes by ${sgn(d)}`], [`Only the number under ${xe(0)} changes`, `Work out ${LP.Y} when ${xe(1)}, before and after.`], ["Each number changes by more than the one before", "That happens when the step changes."]] : [[`Under ${xe(0)} it stays. The others change, by more and more`], [`Every number changes by ${sgn(e)}`, `Try ${xe(0)}, before and after.`], [`Only the number under ${xe(0)} changes`, `When ${xe(0)}, ${LP.Y} is ${vs(z.b)} in both of them.`]], 3);
}
/* ---------- stories ---------- */
const stU = (T, v) => T.d ? `$${vs(v)}` : T.u === "%" ? `${vs(v)}%` : `${vs(v)} ${T.u}`;
function fwStory(level){
  const dn = level !== "sweet" && Math.random() < .4, T = pick(dn ? STD : STY); let m, b; do { m = dn ? -rnd(2, 6) : rnd(2, 9); b = dn ? T.u === "%" ? pick([60, 70, 80, 90]) : rnd(16, 40) : rnd(3, 20); } while(m === b);
  if(level === "sweet"){ const as = half(), n = as ? b : m; return CH({ cat:"fw-story", key:"ss" + T.t + as, q:`${T.s(m, b)} What is the ${n} in this story?`, pic:"", why:() => `${b} is there when nothing has happened yet: the start. ${m} comes again and again: the step.` }, [[as ? `The start: ${T.st}` : `The step: ${T.sp}`], [as ? `The step: ${T.sp}` : `The start: ${T.st}`, `Which number is there only once, and which one comes again and again?`], [`How many ${T.x} there are`, `The number of ${T.x} is ${LP.X}. It can be anything.`]], 3); }
  if(level === "mild"){ const as = half(), n = as ? b : Math.abs(m); return CH({ cat:"fw-story", key:"sm" + T.t + as, q:`${T.s(m, b)} The equation is ${eqP(m, b)}. What does ${LP.X} stand for?`, pic:"", why:() => `${LP.X} is the number that can change: how many ${T.x}. Then ${LP.Y} is the ${YNM(T)}.` }, [[`The number of ${T.x}`], [cap(T.st), `That is always ${stU(T, b)}: the start.`], [cap(T.sp), `That is always ${stU(T, Math.abs(m))}: the step.`], [`The ${YNM(T)}`, `That is ${LP.Y}. It depends on ${LP.X}.`]], 4); }
  if(level === "medium") return EQX({ cat:"fw-story", key:"se" + T.t, q:`${T.s(m, b)} ${LP.X} is the number of ${T.x}, and ${LP.Y} is the ${YUN(T)}. Write the equation.`, pic:"", why:() => `${BS(vs(b))} is there at the start, and ${OS(sgn(m))} comes again and again: ${eqC(m, b)}.` }, m, b);
  const x1 = rnd(2, 4), x2 = x1 + rnd(2, 4), Y = v => yv(m, b, v); if(Y(x2) <= 0) return null; const W_ = T.t === "A plant" ? ["tall", "A plant grows by the same amount every week"] : null, A = { "A plant":["A plant grows the same amount every week.", v => `After ${v} weeks it is ${Y(v)} cm tall`, "How tall was it at the start, and how much does it grow each week?"], "A taxi":["A taxi charges a fixed amount to get in, and the same for every kilometre.", v => `A trip of ${v} km costs $${Y(v)}`, "What does it cost to get in, and what does each kilometre cost?"], Saving:["Somebody saves the same amount every week.", v => `After ${v} weeks there is $${Y(v)}`, "How much was there at the start, and how much is saved each week?"], "A gym":["A gym charges a fee to join, and the same for every visit.", v => `${v} visits cost $${Y(v)} in all`, "What does it cost to join, and what does each visit cost?"] }[T.t]; if(!A) return null;
  return NUMQ({ cat:"fw-story", key:"s2" + T.t, q:`${A[0]} ${A[1](x1)}. ${A[1](x2)}. ${A[2]}`, pic:"", why:() => `From ${x1} to ${x2} is ${x2 - x1} steps, and ${Y(x1)} to ${Y(x2)} is ${Y(x2) - Y(x1)}. So the step is ${Y(x2) - Y(x1)} ÷ ${x2 - x1} = ${OS(m)}. The start is ${Y(x1)} ${MINUS} ${x1} × ${m} = ${BS(b)}.` }, [Fn(b, { al:"The start", w:"sm" }, [[r6(Y(x1) - m), `That goes back one step. There are ${x1} to go back.`], [Y(x1), `That is after ${x1}. How much at the start?`]]), Fn(m, { al:"The step", w:"sm" }, [[Y(x2) - Y(x1), `That is for ${x2 - x1} steps. How much is it for one?`]])], `${LB("Start:")} ${T.d ? "$" : ""}@0@${T.d ? "" : ` <span class="unitS">${T.u}</span>`}|${LB("Step:")} ${T.d ? "$" : ""}@1@${T.d ? "" : ` <span class="unitS">${T.u}</span>`}`);
}
/* ---------- a missing number ---------- */
function fwMiss(level){
  const z = relQ(level === "sweet" ? "sweet" : "mild", q => isInt(q.m) && q.m > 0 && (level === "sweet" || q.m > 1)); if(!z) return null; const { m } = z, b = level === "sweet" ? z.b : rnd(-5, 9), Y = v => yv(m, b, v); if(level === "sweet"){ const X = [0, 1, 2, 3, 4], k = pick([2, 3, 4]), P = X.map(v => v === k ? `<span class="nw pr">(${v}, <b class="qM">?</b>)</span>` : [v, Y(v)]); return NUMQ({ cat:"fw-miss", key:"mi" + m + b, q:"All of these pairs belong to one line. What is the missing number?", pic:LP.prs(P), calc:false, why:() => `Each time ${LP.X} goes up by 1, ${LP.Y} goes up by ${OS(m)}. ${k === 4 ? `From ${vs(Y(3))}` : `From ${vs(Y(k - 1))} to the missing number, and then to ${vs(Y(k + 1))}`}: it is <b>${vs(Y(k))}</b>.` }, [Fn(Y(k), { al:"The missing number", w:"sm" }, [[Y(k - 1) + 1, `${LP.X} goes up by 1. How much does ${LP.Y} go up by?`], [k, `That is ${LP.X}.`]])], `<span class="nw">${PRB(`(${k},`)}@0@${PRB(")")}</span>`); }
  const x1 = pick([0, 1, 2]), x2 = x1 + pick([2, 3]), x3 = x2 + rnd(3, 9), P = [[x1, Y(x1)], [x2, Y(x2)], `<span class="nw pr">(<b class="qM">?</b>, ${vs(Y(x3))})</span>`]; return NUMQ({ cat:"fw-miss", key:"mx" + m + b, q:`These three points are on one line. What is the missing ${LP.X}?`, pic:LP.prs(P), why:() => `From ${LP.X} = ${x1} to ${x2}, ${LP.Y} goes up by ${Y(x2) - Y(x1)}, so the step is ${OS(m)}. From ${vs(Y(x2))} to ${vs(Y(x3))} is ${Y(x3) - Y(x2)}: that is ${(Y(x3) - Y(x2)) / m} more steps. ${x2} + ${x3 - x2} = <b>${x3}</b>.` }, [Fn(x3, { al:"The missing x", w:"sm" }, [[x3 - x2, `That is how many more steps from ${LP.X} = ${x2}.`], [r6(x2 + (Y(x3) - Y(x2))), `${LP.Y} goes up by ${Y(x3) - Y(x2)}. How many steps is that?`], [Y(x3) * m + b, `${vs(Y(x3))} is ${LP.Y}. We are looking for ${LP.X}.`]])], `<span class="nw">${LP.X} = @0@</span>`);
}
/* ---------- what went wrong? ---------- */
const FWM = {
  swap:() => { const z = relQ("mild", q => q.b > 0 && q.m > 1 && isInt(q.m) && grOK(q)); return { q:`“The line starts at ${z.b} and goes up ${z.m} each time, so it is ${eqP(z.b, z.m)}.”`, pic:grP(z), o:{ pic2:grA(z) }, L:[["The start and the step have changed places in the equation"], [`The line doesn’t start at ${z.b}`, `It crosses the ${Y_}-axis at ${z.b}. That part is right.`], [`The step isn’t ${z.m}`, `Go 1 across from ${pH([0, z.b])}: the line goes up ${z.m}. That part is right.`]], w:`The step is what happens for every 1 that ${LP.X} goes up, so it multiplies ${LP.X}: ${eqP(z.m, z.b)}.` }; },
  first:() => { const m = rnd(2, 5), b = rnd(1, 8), X = [1, 2, 3, 4]; return { q:`“The first ${LP.Y} in the table is ${m + b}, so the start is ${m + b}.”`, pic:TBL(X, X.map(v => m * v + b)), L:[[`This table begins at ${xe(1)}. The start is ${LP.Y} when ${xe(0)}`], ["The start is the last number", `That is ${LP.Y} when ${xe(4)}.`], [`The start is ${m}`, `That is how much ${LP.Y} goes up each time: the step.`]], w:`Go back one step: ${m + b} ${MINUS} ${m} = ${b}. The start is ${b}.` }; },
  xint:() => { const z = pick([{ m:2, b:4, x:-2 }, { m:-2, b:6, x:3 }, { m:3, b:3, x:-1 }, { m:-1, b:4, x:4 }, { m:2, b:-4, x:2 }, { m:-3, b:6, x:2 }]), q = Object.assign({ X:[0, 1, 2], P:[0, 1, 2], w:[-4, 4] }, z); return { q:`“The line crosses at ${vs(z.x)}, so the start is ${vs(z.x)}.”`, pic:grP(q), o:{ pic2:grA(q) }, L:[[`That is where it crosses the ${X_}-axis, not the ${Y_}-axis`], ["A line doesn’t have a start, because it goes on both ways", `The start is ${LP.Y} when ${xe(0)}. Every line like this has one.`], [`It crosses at ${vs(-z.x)}`, `Look where it goes through the ${X_}-axis.`]], w:`At ${pH([z.x, 0])}, ${LP.Y} is 0. The start is where ${LP.X} is 0: ${pH([0, z.b])}.` }; },
  gap:() => { const m = rnd(2, 5), b = rnd(1, 9), X = [0, 2, 4, 6]; return { q:`“${LP.Y} goes up by ${2 * m} each time, so the step is ${2 * m}.”`, pic:TBL(X, X.map(v => m * v + b)), L:[[`${LP.X} goes up by 2 each time, so ${2 * m} is for two steps`], [`${LP.Y} doesn’t go up by ${2 * m} each time`, `Check: ${2 * m + b} ${MINUS} ${b} = ${2 * m}. That part is right.`], [`The step is ${b}`, `That is ${LP.Y} when ${xe(0)}: the start.`]], w:`${2 * m} for 2 across is ${m} for 1. The step is ${m}.` }; },
  sign:() => { const z = relQ("mild", q => q.m < -1 && grOK(q)); return { q:`“It starts at ${z.b}, and the step is ${-z.m}. So ${eqP(-z.m, z.b)}.”`, pic:grP(z), o:{ pic2:grA(z) }, L:[[`${LP.Y} goes down as ${LP.X} grows, so ${-z.m} is taken away each time`], ["The start and the step have changed places", `${LP.X} is multiplied by the step. That part is right.`], [`The start isn’t ${z.b}`, `It crosses the ${Y_}-axis at ${z.b}. That part is right.`]], w:`Try ${xe(1)}: the line is at ${vs(z.m + z.b)}, not at ${vs(z.b - z.m)}. It is ${eqP(z.m, z.b)}.` }; },
  steep:() => { const a = { m:1, b:6 }, c = { m:3, b:1 }; return { q:`“${eqP(1, 6)} is steeper than ${eqP(3, 1)}, because 6 is bigger than 3.”`, pic:LP.graph([a, c], { W:LP.win([a, c], [0, 4], { rows:14, max:30, W:380, H:290 }) }), L:[["6 is the start. How steep a line is depends on the step"], ["They are just as steep as each other", "Go 1 across on each line. How far does it go up?"], ["You can’t tell without a graph", "You can: compare the numbers that multiply x."]], w:`For every 1 across, ${eqP(3, 1)} goes up 3, and ${eqP(1, 6)} goes up only 1.` }; }
};
const fwMis = misQ("fw-mis", FWM, { sweet:["swap", "first"], mild:["swap", "first", "sign"], medium:["xint", "gap", "sign", "steep"], spicy:["xint", "gap", "steep"] });
const FW_PLAN = () => ({ sweet:[fwStart, fwStep, fwGE, fwToTab, fwMatch, fwToGr, fwStory, fwMiss, fwLie, fwMis], mild:[fwStart, fwStep, fwGE, fwPE, fwToGr, fwToTab, fwChg, fwStory, fwLie, fwMis], medium:[fwStart, fwStep, fwGE, fwPE, fwToGr, or2(fwToTab, fwStory), fwMatch, fwChg, fwLie, fwMis], spicy:[fwStep, fwGE, fwPE, fwToGr, fwMatch, fwMiss, fwChg, fwStory, fwLie, fwMis] });
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: whole numbers, one step at a
   time, with the model beside the question. Mild: halves, tables that
   start at 1, going down. Medium: tenths, below zero, equations to write
   and graphs to draw. Spicy: gaps in tables, work backwards, two ideas at
   once. At Medium and Spicy a student asks for the model.
   ===================================================================== */
const PLANS_Q = {
  pt:typeof PT_PLAN === "undefined" ? null : PT_PLAN(),
  pr:typeof PR_PLAN === "undefined" ? null : PR_PLAN(),
  fw:typeof FW_PLAN === "undefined" ? null : FW_PLAN(),
  ls:typeof LS_PLAN === "undefined" ? null : LS_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["pr", "pt", "fw", "ls", "pr", "fw", "ls", "pt", "fw", "ls"], mild:["pr", "fw", "pt", "ls", "mx", "fw", "ls", "pr", "mx", "ls"], medium:["fw", "pr", "ls", "mx", "pt", "ls", "fw", "mx", "ls", "mx"], spicy:["fw", "ls", "mx", "pr", "ls", "mx", "fw", "pt", "mx", "mx"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__L4Q_DEBUG__) console.error(e); } } return last; };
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
const DROPS = new Set(["call", "live", "typ"]);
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
  if(it.stepS && it.stepS[s.id]) return it.stepS[s.id];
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
  if(s.t === "eqn") return markEqn(it, s);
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
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">${s.hint || eqHint(s)}</div>`);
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
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "pl-read":"Reading a point", "pl-plot":"Plotting a point", "pl-btw":"Between the grid lines", "pl-way":"Across first, then up or down", "pl-axis":"Points on an axis", "pl-rect":"Corners of a rectangle", "pl-scale":"Scales on the axes", "pl-clue":"Finding a point from another one", "pl-order":"Decimals in order on an axis", "pl-share":"What do the points share?", "pl-mis":"Explaining mistakes with points",
  "pr-add":"What gets added each time?", "pr-zero":"What is figure 0?", "pr-table":"Tables", "pr-words":"The rule in words", "pr-eqn":"Writing the rule as an equation", "pr-far":"A figure that is far away", "pr-back":"Which figure is it?", "pr-dbl":"Is it twice as many?", "pr-two":"Figure 1 or figure 0?", "pr-down":"Going down, and where it stops", "pr-pic":"Which pattern is it?", "pr-lin":"The same each time, or not?", "pr-mis":"Explaining mistakes with patterns",
  "fw-start":"Where is the start?", "fw-step":"Where is the step?", "fw-toeq":"From a graph, table or pairs to an equation", "fw-tograph":"From an equation to a graph", "fw-totab":"From an equation to a table", "fw-match":"The same relationship, shown another way", "fw-lie":"Which one doesn’t belong?", "fw-chg":"Change one thing: what stays?", "fw-story":"The start and the step in a story", "fw-miss":"A missing number", "fw-mis":"Explaining mistakes with the five ways",
  "ls-room":"Room for one more point", "ls-on":"On the line, or not?", "ls-side":"Above or below the line", "ls-solve":"Solving from a graph", "ls-dots":"Dots, or a line?", "ls-stop":"Where does it stop?", "ls-same":"The same step, or the same start?", "ls-race":"When are they level?", "ls-meet":"Where do two lines meet?", "ls-both":"Checking both equations", "ls-deal":"Which deal is better?", "ls-mis":"Explaining mistakes with lines",
  "mx-link":"Putting it together"
};
const SUB = {
  pt:"Ten questions on places on the number plane, also between the grid lines.",
  pr:"Ten questions on patterns. What is there at the start? What gets added each time?",
  fw:"Ten questions on one relationship shown as a pattern, a table, pairs, a graph and an equation.",
  ls:"Ten questions on lines. Is a point on it? Where do two of them meet?",
  mix:"Ten questions from the whole topic: points, patterns, tables, equations and graphs."
};
const DESC = {
  pt:{ sweet:"Whole numbers and halves, to the right of zero and above it.", mild:"Halves, and below zero as well.", medium:"Tenths, and axes that count in fives and tens.", spicy:"Fine scales, halfway points, and distances across zero." },
  pr:{ sweet:"Look at the pictures. Find figure 0 and what is added.", mild:"Tables that start at 1, patterns that go down, and rules.", medium:"Write the rule. Far figures, and back again.", spicy:"Tables with gaps, two rules for one list, and harder patterns." },
  fw:{ sweet:"Tap the start and the step. Match a graph with its equation.", mild:"Go from one to another. Some go down.", medium:"Write the equation, draw the line, and find the one that is wrong.", spicy:"Gaps, halves, and tables with no start in them." },
  ls:{ sweet:"Put a number in, and see if the point is on the line.", mild:"Solve from a graph. Races and fair deals.", medium:"Below zero, and lines that never meet.", spicy:"Meeting places that aren’t whole numbers, and equations to write." },
  mix:{ sweet:"Pictures, tables and short rules.", mild:"Patterns that go down, and lines that cross.", medium:"Write equations, draw lines and solve from a graph.", spicy:"Two ideas in one question." }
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
  const atLevel = () => D.allowed && !!Q.levelKey && !lowL(Q.levelKey), no = () => { const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. Fractions are quicker here.", "warn"); };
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
    tool:CFG.tool, topic:"algebra", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__L4Q__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, rowPk, readEq, markEqn, LP, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
