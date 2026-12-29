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
ENG.rm = (function(HOOK){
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
     ROOM FOR ONE MORE?: settings
     ===================================================================== */
  const STORE = "mmt.roomForOneMore.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Room for one more?", 2:"On it or off it?", 3:"Read it backwards", 4:"Dots or a line?" };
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


  /* ================= relate/between.js: the number plane, and what is between its lines (the Stage 4 Linear relationships series) =================
     After stage.js, graph.js, plane.js and parts.js. The plane here can be zoomed: each square opens out into equal parts, and the numbers stay in view along the edge when an axis is off the board.
     A coordinate is kept exactly, as rat(n, d). One square is 1 unless the picture has a scale (o.sx, o.sy: what one square is worth).
       words      cT(r, f) a coordinate for the board (2.7, or 2½ when f) · cH as HTML · pT, pH a pair, x teal and y purple · cutOf(r) into how many parts a square is cut for it (100 for hundredths) · stepW(c, f) what one part is worth
       frames     zmF(A, B, t) between two frames of the plane, closing in at an even rate · rulB(F, o) where the numbers go: { ax, ay the axes, ix, iy the edge of the picture side, bx, by how far each one is a strip along the edge }
       pictures   bwS(sp, F, o) the plane: { cx, cy parts of a square, ct how much of the cuts is there, hd hundredths, fx, fy the numbers at the cuts (0 to 1), sx, sy, ev a number every so many squares, nums, w how wide the numbers are }
                  dropS from a point to the axes: { px, py how far, x, y the words on the axes, ox, oy } · hopS count the small parts from a whole number · pathS across, then up or down, from zero · miniP where we are on the whole plane
                  shadB what has been ruled out · ptB a point, its name and its coordinates (nothing when it is off the board) */
  const CX = COL.tealD, CY = COL.times, CPT = COL.unk;
  const VF2 = { 2:1, 3:1, 4:1, 5:1 };
  /* f: write the part as a fraction, if it has one that people use */
  function cT(r, f){ if(!f || !VF2[r.d]) return vs(r.v, 3); const a = Math.abs(r.n), w = Math.floor(a / r.d); return (r.n < 0 ? MINUS : "") + (w ? vs(w) : "") + VF[(a % r.d) + "/" + r.d]; }
  const cH = (r, f) => f && VF2[r.d] ? `<span class="nw">${mxH(r.n, r.d)}</span>` : `<span class="nw">${vs(r.v, 3)}</span>`;
  const cX = t => `<b class="cX">${t}</b>`, cY = t => `<b class="cY">${t}</b>`;
  const pT = (p, f) => `([t]${cT(p[0], f)}[/], [p]${cT(p[1], f)}[/])`, pH = (p, f) => `<span class="nw pr">(${cX(cH(p[0], f))}, ${cY(cH(p[1], f))})</span>`, plH = (p, f) => `<span class="nw pr">(${cH(p[0], f)}, ${cH(p[1], f)})</span>`;
  const cutOf = r => [1, 2, 3, 4, 5, 10].includes(r.d) ? r.d : 100;
  const PARTW = { 2:"half", 3:"third", 4:"quarter", 5:"fifth", 10:"tenth", 100:"hundredth" }, PARTS = { 2:"halves", 3:"thirds", 4:"quarters", 5:"fifths", 10:"tenths", 100:"hundredths" };
  const stepW = (c, f) => f || c === 3 ? `one ${PARTW[c]}` : vs(1 / c, 2);

  /* the window closes in at an even rate: every second it is the same number of times closer */
  function zmF(A, B, t){
    const ra = A.sx, rb = B.sx, r = ra / rb, e = Math.abs(r - 1) < 1e-6 ? t : (1 - Math.pow(r, t)) / (1 - r), F = plotF({ x:lerp(A.x, B.x, t), y:lerp(A.y, B.y, t), w:lerp(A.w, B.w, t), h:lerp(A.h, B.h, t) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
    F.s = F.sx; return F;
  }
  /* where the axes and their numbers are. An axis that is off the board leaves its numbers on a strip along the edge it is behind */
  function rulB(F, o){
    o = o || {}; const u = G.u, fs = o.fs || clamp(u * .84, 11.5, 21), wide = (o.w || txW("\u22125", fs)) + fs * .62, X0 = F.X(0), Y0 = F.Y(0), ay = clamp(Y0, F.y + fs * .5, F.B - fs * 1.62), ax = clamp(X0, F.x + wide, F.R - fs * .5);
    const by = seg(Math.abs(ay - Y0), fs * .2, fs * 2.4), bx = seg(Math.abs(ax - X0), fs * .2, fs * 2.4), up = Y0 < ay, rt = X0 > ax;
    return { fs, wide, ax, ay, bx, by, up:up && by > 0, rt:rt && bx > 0, ix:up && by > 0 ? ay + fs * 1.6 * by : ay, iy:rt && bx > 0 ? ax - wide * bx : ax, nx:ay + fs * 1.22, ny:ax - fs * .36 };
  }
  function bwS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", op = o.o == null ? 1 : o.o, R = rulB(F, o), { fs, ax, ay } = R, cx = o.cx || 1, cy = o.cy || 1, ct = o.ct == null ? 1 : o.ct, hd = o.hd || 0, sx = o.sx || 1, sy = o.sy || 1, ev = o.ev || 1, s = F.sx, z = u * .24; let h = "";
    const vl = x => `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`, hl = y => `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`;
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#fff"/>`;
    const grid = (c, d, a, col, sw, skip) => { if(a <= .02 || s / c < 4.4) return ""; let p = ""; if(c > 1 && !d) for(let i = Math.ceil(F.x0 * c - 1e-6); i <= F.x1 * c + 1e-6; i++) if(!skip(i, c)) p += vl(i / c); if(c > 1 && d) for(let i = Math.ceil(F.y0 * c - 1e-6); i <= F.y1 * c + 1e-6; i++) if(!skip(i, c)) p += hl(i / c); return p ? `<path d="${p}" stroke="${col}" stroke-width="${sw}" fill="none" opacity="${a.toFixed(2)}"/>` : ""; };
    const near = c => seg(s / c, 4.4, 11), W = (i, c) => i % c === 0, half = (i, c) => c === 10 && i % 5 === 0;
    if(hd > 0) h += grid(100, 0, hd * near(100), "#e6edf5", 1, i => i % 10 === 0) + grid(100, 1, hd * near(100), "#e6edf5", 1, i => i % 10 === 0) + grid(20, 0, hd * near(100), "#c9d5e3", 1.1, i => i % 2 === 0) + grid(20, 1, hd * near(100), "#c9d5e3", 1.1, i => i % 2 === 0);
    [[cx, 0], [cy, 1]].forEach(([c, d]) => { const a = ct * near(c); h += grid(c, d, a, hd > .5 ? "#94a3b8" : "#d5deea", hd > .5 ? 1.4 : 1.1, (i, c) => W(i, c) || half(i, c)); if(c === 10) h += grid(2, d, a, "#a9b8ca", 1.4, i => i % 2 === 0); });
    { let p = ""; for(let i = Math.ceil(F.x0 - 1e-6); i <= F.x1 + 1e-6; i++) p += vl(i); for(let i = Math.ceil(F.y0 - 1e-6); i <= F.y1 + 1e-6; i++) p += hl(i); const k = ct * near(Math.max(cx, cy)) * lerp(.42, 1, seg(s, u * 3, u * 7)); h += `<path d="${p}" stroke="${mixC("#d3dce8", "#64748b", k)}" stroke-width="${f1(lerp(1.1, 1.9, k))}" fill="none"/>`; }
    h += o.under ? o.under(F, R) : "";
    /* the strips along the edge */
    const strip = (x, y, w, hh, a) => a > .01 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" fill="#eaf0f7" opacity="${a.toFixed(2)}"/>` : "";
    h += R.up ? strip(F.x, F.y, F.w, R.ix - F.y, R.by) : strip(F.x, ay, F.w, F.B - ay, R.by); h += R.rt ? strip(R.iy, F.y, F.R - R.iy, F.h, R.bx) : strip(F.x, F.y, ax - F.x, F.h, R.bx);
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#c6d1df" stroke-width="1.6"/>`;
    const hdA = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22, sw = f1(clamp(u * .12, 1.8, 2.8));
    const aX = 1 - R.by, aY = 1 - R.bx;
    if(aX > .02) h += `<g opacity="${aX.toFixed(2)}"><path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(F.R - i, ay, 1, 0)}${F.x0 < -1.2 ? hdA(F.x + i, ay, -1, 0) : ""}</g>`;
    if(aY > .02) h += `<g opacity="${aY.toFixed(2)}"><path d="M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(ax, F.y + i, 0, -1)}${F.y0 < -1.2 ? hdA(ax, F.B - i, 0, 1) : ""}</g>`;
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:[{ x1:F.x, y1:R.ix, x2:F.R, y2:R.ix }, { x1:R.iy, y1:F.y, x2:R.iy, y2:F.B }] }));
    if(o.nums === false) return R;
    /* the numbers: at the whole squares, and at the cuts when they are asked for */
    const A = [], B = [], C = [], e = u * .6, nu = o.nu == null ? 1 : o.nu, lx = v => vs(r6(v * sx), 3), ly = v => vs(r6(v * sy), 3), inx = (p, h) => p - txW(h || "0", fs) / 2 > F.x + 2 && p + txW(h || "0", fs) / 2 < F.R - 2 && p > (R.bx > .5 && !R.rt ? R.iy : F.x) + e * .7 && p < Math.min((R.bx > .5 && R.rt ? R.iy : F.R) - e, R.by > .5 ? F.R - u * 1.25 - txW(h || "0", fs) / 2 : F.R), iny = p => p > (R.by > .5 && R.up ? R.ix : F.y) + (R.bx > .5 ? u * 1.65 : e) && p < (R.by > .5 && !R.up ? R.ix : F.B) - e * .7;
    const stepN = (per, f) => [1, 2, 5, 10, 20].find(n => f(n) <= n * per) || 20, big = Math.max(...[F.x0, F.x1].map(v => txW(lx(Math.round(v / ev) * ev), fs))), nX = Math.max(ev, stepN(s, () => big + fs * .7)), nY = Math.max(ev, stepN(F.sy, () => fs * 1.35)), nY2 = ev > 1 ? ev : nY, nX2 = ev > 1 ? ev : nX;
    ticks(F.x0, F.x1, nX2).forEach(x => { const p = F.X(x); if((Math.abs(x) > 1e-9 || R.bx > .5) && inx(p, lx(x))) A.push({ x:p, y:R.nx, a:"middle", h:lx(x), halo:R.by < .5 }); });
    ticks(F.y0, F.y1, nY2).forEach(y => { const p = F.Y(y); if((Math.abs(y) > 1e-9 || R.by > .5) && iny(p)) A.push({ x:R.ny, y:p + fs * .35, a:"end", h:ly(y), halo:R.bx < .5 }); });
    if(R.bx < .5 && R.by < .5) A.push({ x:R.ny + fs * .06, y:R.nx, a:"end", h:"0", halo:true });
    const fine = (d, c, a, L) => { if(a <= .02 || c < 2) return; const f2 = o.f && VF2[c], fz = fs * .92, lab = i => cT(rat(i, c), f2), per = (d ? F.sy : s) / c, need = d ? fz * 1.22 : Math.max(txW(lab(Math.round(F.x0 * c) || 1), fz), txW(lab(Math.round(F.x1 * c) || 1), fz)) + fz * .42, n = [1, 2, 5].find(n => n * per >= need && c % n === 0) || 0; if(!n) return; for(let i = Math.ceil((d ? F.y0 : F.x0) * c); i <= (d ? F.y1 : F.x1) * c; i++){ if(i % c === 0 || i % n) continue; const p = d ? F.Y(i / c) : F.X(i / c); if(d ? iny(p) : inx(p, lab(i))) L.push(d ? { x:R.ny, y:p + fz * .35, a:"end", h:lab(i), halo:R.bx < .5 } : { x:p, y:R.nx, a:"middle", h:lab(i), halo:R.by < .5 }); } };
    fine(0, o.hd > .5 ? 100 : cx, o.fx || 0, B); fine(1, o.hd > .5 ? 100 : cy, o.fy || 0, C);
    if(o.hd > .02 && o.tn){ [[0, s, B], [1, F.sy, C]].forEach(([d, , L]) => { for(let i = Math.ceil((d ? F.y0 : F.x0) * 10); i <= (d ? F.y1 : F.x1) * 10; i++){ if(i % 10 === 0) continue; const p = d ? F.Y(i / 10) : F.X(i / 10); if(d ? iny(p) : inx(p, vs(i / 10))) A.push(d ? { x:R.ny, y:p + fs * .35, a:"end", h:vs(i / 10), halo:false } : { x:p, y:R.nx, a:"middle", h:vs(i / 10), halo:false }); } }); }
    sp.push({ t:"nums", k:"nums" + key, list:A, fs, o:op * nu, z:2, c:COL.line }); if(B.length) sp.push({ t:"nums", k:"numx" + key, list:B, fs:fs * .92, o:op * (o.fx || 0), z:2, c:CX }); if(C.length) sp.push({ t:"nums", k:"numy" + key, list:C, fs:fs * .92, o:op * (o.fy || 0), z:2, c:CY });
    const nm = (k, x, y, t, a) => { if(a > .05) sp.push(txS(k + key, x, y, t, { fs:fs * 1.2, c:t === "x" ? CX : CY, cls:"mt it", o:op * a, fix:true, own:true, z:2 })); };
    nm("axx", F.R - u * .7, R.by < .5 ? ay - u * .5 : R.nx, "x", 1); nm("axy", R.bx < .5 ? ax + u * .72 : (R.rt ? ax - R.wide * .5 : ax - R.wide * .5), F.y + (R.by > .5 && R.up ? R.ix - F.y : 0) + u * 1.02, "y", 1);
    return R;
  }
  /* a value marked where the numbers are. at: the point it belongs to. It goes on the other side of the axis from its point, so that it isn't in the way */
  function chipA(sp, key, F, R, i, v, t, o){
    o = o || {}; const fs = R.fs * 1.08, w = txW(t, fs), op = o.o == null ? 1 : o.o; if(op <= .02) return; const L = i ? clamp(R.ny - w / 2 + fs * .1, F.x + w / 2 + fs * .3, F.R) : R.nx + fs * .04, c = o.at ? o.at[1 - i] : 0, Z = i ? lerp(R.ax + fs * .5 + w / 2, L, R.bx) : lerp(R.ay - fs * .56, L, R.by), on = o.at && Math.abs(c) < 1e-9 ? G.u * .55 * (1 - (i ? R.bx : R.by)) : 0, q = c < -1e-9 ? Z : i ? L - on : L + on;
    sp.push(txS(key, i ? clamp(q, F.x + w / 2 + fs * .3, F.R - w / 2 - fs * .3) : clamp(F.X(v), F.x + w / 2 + fs * .3, F.R - w / 2 - fs * .3), i ? F.Y(v) + fs * .36 : q - fs * 1.05 < F.y ? L : q, t, { fs, c:"#fff", bg:i ? CY : CX, fix:true, own:true, z:4, o:op }));
  }
  /* from a point to the axes. px, py how far the two lines have come, from the point */
  function dropS(sp, key, F, R, p, o){
    o = o || {}; const X = F.X(p[0]), Y = F.Y(p[1]), op = o.o == null ? 1 : o.o, sw = Math.max(2.2, G.u * .15), px = o.px == null ? 1 : o.px, py = o.py == null ? 1 : o.py;
    if(px > .01 && Math.abs(Y - R.ix) > 2) sp.push(lnS(key + "x", [X, Y], [X, lerp(Y, R.ix, px)], CX, { sw, dash:"7 5", z:2, o:op })); if(py > .01 && Math.abs(X - R.iy) > 2) sp.push(lnS(key + "y", [X, Y], [lerp(X, R.iy, py), Y], CY, { sw, dash:"7 5", z:2, o:op }));
    if(o.x) chipA(sp, key + "cx", F, R, 0, p[0], o.x, { at:p, o:op * seg(px, .8, 1) }); if(o.y) chipA(sp, key + "cy", F, R, 1, p[1], o.y, { at:p, o:op * seg(py, .8, 1) });
  }
  /* hops of one small part each, from a whole number: i 0 along x, 1 along y. n hops, dir 1 or -1, c parts in a square; t how many have been made (0 to 1) */
  function hopS(sp, key, F, R, i, a, n, dir, c, t, lab, o){
    o = o || {}; if(t <= .01 || !n) return; const d = 1 / c, per = (i ? F.sy : F.sx) * d, r = clamp(per * .5, 2, G.u * 1.5), col = i ? CY : CX, k = n * t, sg = i ? (R.rt ? -1 : 1) : (R.up ? 1 : -1), base = i ? R.iy : R.ix; let s = "";
    for(let j = 0; j < n; j++){ const q = clamp(k - j, 0, 1); if(q <= 0) break; const v0 = a + dir * j * d, v1 = v0 + dir * d, m = 8; let P = ""; for(let e = 0; e <= m * q + .001; e++){ const w = e / m, pv = lerp(v0, v1, w), hh = r * Math.sin(Math.PI * w), x = i ? base + sg * hh : F.X(pv), y = i ? F.Y(pv) : base + sg * hh; P += `${e ? "L" : "M"}${f1(x)} ${f1(y)}`; } s += `<path d="${P}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(2, G.u * .14))}" stroke-linecap="round"/>`; }
    sp.push(rawS(key, s, { z:2, o:o.o == null ? 1 : o.o }));
    if(lab && t > .85){ const fs = G.u * .95, m = a + dir * n * d / 2, w = txW(lab, fs, "ui"), x = i ? base + sg * (r + G.u * .5 + w / 2) : F.X(m), y = i ? F.Y(m) + fs * .35 : base + sg * (r + G.u * (R.up ? 1.1 : .5)); sp.push(txS(key + "t", x, y, lab, { fs, c:col, cls:"ui", own:true, pri:6, o:(o.o == null ? 1 : o.o) * seg(t, .85, 1), alts:i ? [{ x, y:y - fs * 1.2, pen:2 }, { x, y:y + fs * 1.2, pen:2 }] : [{ x:x - w * .5, y, pen:2 }, { x:x + w * .5, y, pen:2 }] })); }
  }
  /* across from zero, then up or down to the point */
  function pathS(sp, key, F, p, t, o){
    o = o || {}; const u = G.u, O0 = F.P([0, 0]), A = F.P([p[0], 0]), P = F.P(p), a = p[0] ? clamp(t / (p[1] ? .5 : 1), 0, 1) : 1, b = p[1] ? clamp((t - (p[0] ? .5 : 0)) / (p[0] ? .5 : 1), 0, 1) : 0, sw = Math.max(3.4, u * .26), op = o.o == null ? 1 : o.o, dim = o.dim || 1;
    if(p[0] && a > .02) sp.push(linS(key + "a", O0, lerp2(O0, A, a), CX, { sw:sw * dim, z:2, o:op })); if(p[1] && b > .02) sp.push(linS(key + "b", A, lerp2(A, P, b), CY, { sw:sw * dim, z:2, o:op }));
  }
  /* the whole plane, small, with the part that is on the board marked. at: which corner, [-1 or 1, -1 or 1] (1, 1 is the bottom right) */
  function miniP(sp, F, R, w0, at, o){
    if(o <= .02) return; const u = G.u, s = clamp(Math.min(F.w, F.h) * .24, 46, 150), g = u * .5, x0 = (R.bx > .5 && !R.rt ? R.iy : F.x) + g, x1 = (R.bx > .5 && R.rt ? R.iy : F.R) - g - s, y0 = (R.by > .5 && R.up ? R.ix : F.y) + g, y1 = (R.by > .5 && !R.up ? R.ix : F.B) - g - s, x = at[0] < 0 ? x0 : x1, y = at[1] < 0 ? y0 : y1, m = Math.max(w0.x1 - w0.x0, w0.y1 - w0.y0), k = s / m, cx = (w0.x0 + w0.x1) / 2, cy = (w0.y0 + w0.y1) / 2, X = v => x + s / 2 + (v - cx) * k, Y = v => y + s / 2 - (v - cy) * k; let d = "";
    for(let i = Math.ceil(cx - m / 2); i <= cx + m / 2; i++) d += `M${f1(X(i))} ${f1(y)}V${f1(y + s)}`; for(let i = Math.ceil(cy - m / 2); i <= cy + m / 2; i++) d += `M${f1(x)} ${f1(Y(i))}H${f1(x + s)}`;
    const a = [Math.max(F.x0, cx - m / 2), Math.min(F.x1, cx + m / 2)], b = [Math.max(F.y0, cy - m / 2), Math.min(F.y1, cy + m / 2)], ww = Math.max(5, (a[1] - a[0]) * k), hh = Math.max(5, (b[1] - b[0]) * k);
    sp.push(rawS("mini", `<rect x="${f1(x - 3)}" y="${f1(y - 3)}" width="${f1(s + 6)}" height="${f1(s + 6)}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><path d="${d}" stroke="#e2e8f0" stroke-width=".8"/><path d="M${f1(x)} ${f1(Y(0))}H${f1(x + s)}M${f1(X(0))} ${f1(y)}V${f1(y + s)}" stroke="${COL.line}" stroke-width="1.5"/><rect x="${f1(X((a[0] + a[1]) / 2) - ww / 2)}" y="${f1(Y((b[0] + b[1]) / 2) - hh / 2)}" width="${f1(ww)}" height="${f1(hh)}" rx="1.5" fill="${CPT}30" stroke="${CPT}" stroke-width="2"/>`, { z:3, o, keep:{ x0:x - 3, x1:x + s + 3, y0:y - 3, y1:y + s + 3 } }));
  }
  /* what has been ruled out: x and y are still between these, K = { x:[lo, hi], y:[lo, hi] }. lo = hi when it has been found */
  function shadB(F, K){
    const c = (v, a, b) => clamp(v, a, b), x0 = c(F.X(K.x[0]), F.x, F.R), x1 = c(F.X(K.x[1]), F.x, F.R), y0 = c(F.Y(K.y[1]), F.y, F.B), y1 = c(F.Y(K.y[0]), F.y, F.B), r = (x, y, w, h) => w > .5 && h > .5 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#475569" opacity=".22"/>` : "";
    return r(F.x, F.y, x0 - F.x, F.h) + r(x1, F.y, F.R - x1, F.h) + r(x0, F.y, x1 - x0, y0 - F.y) + r(x0, y1, x1 - x0, F.B - y1) + `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(Math.max(2, x1 - x0))}" height="${f1(Math.max(2, y1 - y0))}" fill="none" stroke="${COL.ans}" stroke-width="2.4" stroke-dasharray="7 5"/>`;
  }
  /* a point with its name, and its coordinates when lo is above 0 */
  function ptB(sp, key, F, p, n, h, c, o){ o = o || {}; const X = F.X(p[0]), Y = F.Y(p[1]); if(X < F.x - 1 || X > F.R + 1 || Y < F.y - 1 || Y > F.B + 1) return; ptS(sp, key, F, p, Object.assign({ h:n + (h || ""), c, r:G.u * .4, fs:G.u * 1.16, off:o.off || [p[0] >= 0 ? 1 : -1, p[1] >= 0 ? -1 : 1] }, o)); }


  /* ================= relate/every.js: a line as every point of its equation, as close in and as far out as we like (the Stage 4 Linear relationships series) =================
     After stage.js, graph.js, plane.js, parts.js and between.js. The two axes have scales of their own, so the graph fills the board, and a closer look keeps the line at the same slant.
     A line is y = mx + b. One that goes down from a start above zero is written y = 12 − 2x.
       words      lnH(m, b) the equation as HTML, x teal and y purple · lnT for the board · exH(m, b) only the side with x (2x + 1), exT for the board · subH(m, b, x) with a number put in for x (2 × 3 + 1) · onL(m, b, x) the value of y, kept to six places
                  prT(p) a point's pair for the board, prH as HTML, both with up to dp decimal places (4 unless told)
       frames     evW(b, xr, yr, lw) a window with room at the edges for the numbers: xr, yr what has to be seen, lw how wide the numbers up the side are
                  evC(b, W0, xa, xb, m, c, lw) a closer (or further) look from xa to xb: the line keeps the slant it has in the window W0 · evF(b, win) the frame · evZ(A, B, t) between two frames at an even rate
       pictures   evS(sp, F, o) the plane. Its lines are a tenth apart, then a hundredth…, or tens, then hundreds; each lot comes in as there is room for it. o = { lines:[{ m, b, c, sw, dash, o, x0, x1, t, arr an arrow at each end }], under, dp, nums, key, o }. Returns the ruler of between.js, with box = the part of the plane the strips of numbers leave
                  manyS(sp, key, F, R, L, o) a lot of small points in one go · inR(R, F, p) is it on the board? · gapS from the line up or down to a point · wayS from a number on the y-axis across to the line and down to the x-axis · postS a point with its pair, as one end of a gap */
  const onL = (m, b, x) => r6(m * x + b);
  const EVH = { x:`<i class="lv cX">x</i>`, y:`<i class="lv cY">y</i>`, n:t => t }, EVT = { x:"[t]~x~[/]", y:"[p]~y~[/]", n:t => t };
  /* 2x + 1, 12 − 2x, x − 3, −x, 4 */
  function exP(m, b, K){ const a = Math.abs(m), t = (a === 1 ? "" : vs(a, 3)) + K.x; if(!m) return vs(b, 3); if(m < 0 && b > 0) return `${vs(b, 3)} ${MINUS} ${t}`; return (m < 0 ? MINUS : "") + t + (b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b), 3)}` : ""); }
  const exH = (m, b) => `<span class="nw eqn">${exP(m, b, EVH)}</span>`, exT = (m, b) => exP(m, b, EVT), lnH = (m, b) => `<span class="nw eqn">${EVH.y} = ${exP(m, b, EVH)}</span>`, lnT = (m, b) => `${EVT.y} = ${exP(m, b, EVT)}`;
  /* 2 × 3 + 1, 12 − 2 × (−3), −(−3) + 1 */
  function subH(m, b, x, dp){ const a = Math.abs(m), X = `<span class="cX">${x < 0 ? `(${vs(x, dp || 4)})` : vs(x, dp || 4)}</span>`, t = (a === 1 ? "" : `${vs(a, 3)} × `) + X; if(!m) return vs(b, 3); if(m < 0 && b > 0) return `<span class="nw eqn">${vs(b, 3)} ${MINUS} ${t}</span>`; return `<span class="nw eqn">${m < 0 ? MINUS : ""}${t}${b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b), 3)}` : ""}</span>`; }
  const prT = (p, dp) => `([t]${vs(p[0], dp || 4)}[/], [p]${vs(p[1], dp || 4)}[/])`, prH = (p, dp) => `<span class="nw pr">(<span class="cX">${vs(p[0], dp || 4)}</span>, <span class="cY">${vs(p[1], dp || 4)}</span>)</span>`;

  const evFs = () => clamp(G.u * .84, 11.5, 21);
  /* a window with room for the numbers: at the left and below when zero is at the edge, and a little everywhere else */
  function evW(b, xr, yr, lw){
    const fs = evFs(), g = G.u * 1.15, L = xr[0] >= 0 ? (lw || fs * 1.3) + fs * 1.15 : g, D = yr[0] >= 0 ? fs * 1.9 : g, kx = (xr[1] - xr[0]) / Math.max(40, b.w - L - g), ky = (yr[1] - yr[0]) / Math.max(40, b.h - D - g);
    return { x0:xr[0] - L * kx, x1:xr[1] + g * kx, y0:yr[0] - D * ky, y1:yr[1] + g * ky };
  }
  function evC(b, W0, xa, xb, m, c, lw, yc){
    const fs = evFs(), L = (lw || fs * 2) + fs * .9, D = fs * 1.75, g = G.u * .55, kx = (xb - xa) / Math.max(40, b.w - L - 2 * g), ky = kx * ((W0.y1 - W0.y0) / b.h) / ((W0.x1 - W0.x0) / b.w), my = yc == null ? m * (xa + xb) / 2 + c : yc, rt = xb < 0, up = my < 0, y0 = my - ((up ? 0 : D) + (b.h - D) / 2) * ky;   // the numbers are on the side their axis is on
    return { x0:xa - (rt ? g : L + g) * kx, x1:xb + (rt ? L + g : g) * kx, y0, y1:y0 + b.h * ky };
  }
  const evF = (b, w) => { const F = plotF(b, w); F.s = F.sx; return F; };
  function evZ(A, B, t){
    if(t <= 0) return A; if(t >= 1) return B; const at = (a0, a1, b0, b1) => { const r = (b1 - b0) / (a1 - a0), e = Math.abs(r - 1) < 1e-6 ? t : (1 - Math.pow(r, t)) / (1 - r); return [lerp(a0, b0, e), lerp(a1, b1, e)]; }, X = at(A.x0, A.x1, B.x0, B.x1), Y = at(A.y0, A.y1, B.y0, B.y1);
    return evF({ x:lerp(A.x, B.x, t), y:lerp(A.y, B.y, t), w:lerp(A.w, B.w, t), h:lerp(A.h, B.h, t) }, { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] });
  }
  const EVD = [.001, .01, .1, 1, 10, 100, 1000], EVL = EVD.flatMap(d => [d, 2 * d, 5 * d]).concat([10000]);
  /* how wide the numbers up the side are. It grows evenly while the board closes in, so the strip doesn't jump */
  function evLw(F){
    const fs = evFs(), t = -Math.log10(fs * 1.5 / F.sy), iw = Math.max(txW(vs(Math.trunc(F.y0)), fs), txW(vs(Math.trunc(F.y1)), fs), F.y0 < 0 && F.y0 > -1 ? txW(MINUS + "0", fs) : 0), d = txW("0", fs); return iw + (t <= 0 ? 0 : txW(".", fs) * Math.min(1, t * 4) + d * clamp(t + .72, 0, 4) * Math.min(1, t * 5));
  }
  /* o.skY: the places on the y-axis where something round is standing, so the number under it is left out */
  function evS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", op = o.o == null ? 1 : o.o, fs = evFs(), R = rulB(F, { fs, w:evLw(F) }), { ax, ay } = R, z = u * .24; let h = "";
    R.box = { x0:R.rt ? F.x : lerp(F.x, ax, R.bx), x1:R.rt ? lerp(F.R, R.iy, R.bx) : F.R, y0:R.up ? lerp(F.y, R.ix, R.by) : F.y, y1:R.up ? F.B : lerp(F.B, ay, R.by) };
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#fff"/>`;
    /* the lines of the plane, the closest ones first */
    [0, 1].forEach(d => { const s = d ? F.sy : F.sx, lo = d ? F.y0 : F.x0, hi = d ? F.y1 : F.x1; EVD.forEach((q, i) => [q, 5 * q].forEach((g, j) => {
      const per = g * s, a = seg(j ? q * s : per, 3.4, 11) * (j ? 0 : 1) + (j ? seg(per, 7, 14) * (1 - seg(q * s, 9, 13)) : 0); if(a <= .03 || (hi - lo) / g > 420) return; let p = "";
      for(let n = Math.ceil(lo / g - 1e-6); n <= hi / g + 1e-6; n++){ if(j ? n % 2 === 0 : n % 10 === 0 && i < EVD.length - 1) continue; p += d ? `M${f1(F.x)} ${f1(F.Y(n * g))}H${f1(F.R)}` : `M${f1(F.X(n * g))} ${f1(F.y)}V${f1(F.B)}`; }
      if(p) h += `<path d="${p}" stroke="${mixC("#dfe7f1", "#8295ad", seg(Math.log10(j ? per * .6 : per), 1.15, 2.6))}" stroke-width="${f1(lerp(1, 1.8, seg(Math.log10(per), 1.4, 2.6)))}" fill="none" opacity="${a.toFixed(2)}"/>`; })); });
    h += o.under ? o.under(F, R) : "";
    const hide = []; (o.lines || []).forEach(l => { const E = evL(F, l.m, l.b, l.x0, l.x1); if(!E || l.o === 0) return; let A = F.P(E[0]), B = l.t == null ? F.P(E[1]) : lerp2(A, F.P(E[1]), l.t); if(l.t === 0) return; const c_ = l.c || COL.line;
      if(l.arr > .02){ const n = unit2(A, B), g = u * .3, d = Math.min(u * .35, 7); A = [A[0] + n[0] * d, A[1] + n[1] * d]; B = [B[0] - n[0] * d, B[1] - n[1] * d]; [[A, -1], [B, 1]].forEach(([q, s]) => { h += `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(q[0] - s * n[0] * g * 2.6 + n[1] * g)} ${f1(q[1] - s * n[1] * g * 2.6 - n[0] * g)}L${f1(q[0] - s * n[0] * g * 2.6 - n[1] * g)} ${f1(q[1] - s * n[1] * g * 2.6 + n[0] * g)}Z" fill="${c_}" opacity="${((l.o == null ? 1 : l.o) * l.arr).toFixed(2)}"/>`; }); A = [A[0] + n[0] * g, A[1] + n[1] * g]; B = [B[0] - n[0] * g, B[1] - n[1] * g]; } h += `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${c_}" stroke-width="${f1(l.sw || Math.max(3, u * .2))}" stroke-linecap="round"${l.dash ? ` stroke-dasharray="${l.dash}"` : ""} fill="none" opacity="${(l.o == null ? 1 : l.o).toFixed(2)}"/>`; if((l.o == null ? 1 : l.o) > .3) hide.push({ x1:A[0], y1:A[1], x2:B[0], y2:B[1] }); });
    const strip = (x, y, w, hh, a) => a > .01 && w > 0 && hh > 0 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" fill="#eaf0f7" opacity="${a.toFixed(2)}"/>` : "";
    h += R.up ? strip(F.x, F.y, F.w, R.ix - F.y, R.by) : strip(F.x, ay, F.w, F.B - ay, R.by); h += R.rt ? strip(R.iy, F.y, F.R - R.iy, F.h, R.bx) : strip(F.x, F.y, ax - F.x, F.h, R.bx);
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#c6d1df" stroke-width="1.6"/>`;
    const hdA = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22, sw = f1(clamp(u * .12, 1.8, 2.8)), aX = 1 - R.by, aY = 1 - R.bx, xn = (F.X(0) - F.x) > u * 2.2 + R.wide, yn = (F.B - F.Y(0)) > u * 2.6;
    if(aX > .02) h += `<g opacity="${aX.toFixed(2)}"><path d="M${f1(F.x + (xn ? i + z : 2))} ${f1(ay)}H${f1(F.R - i - z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(F.R - i, ay, 1, 0)}${xn ? hdA(F.x + i, ay, -1, 0) : ""}</g>`;
    if(aY > .02) h += `<g opacity="${aY.toFixed(2)}"><path d="M${f1(ax)} ${f1(F.B - (yn ? i + z : 2))}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(ax, F.y + i, 0, -1)}${yn ? hdA(ax, F.B - i, 0, 1) : ""}</g>`;
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:[{ x1:F.x, y1:R.ix, x2:F.R, y2:R.ix }, { x1:R.iy, y1:F.y, x2:R.iy, y2:F.B }].concat(hide) }));
    if(o.nums === false) return R;
    /* the numbers: as many as there is room for, every one on a line of the plane */
    const A = [], T = v => vs(v, 4), e = u * .6, st = (d, per) => EVL.find(g => { if(d) return g * per >= fs * 1.5; const w = Math.max(txW(T(Math.round(F.x0 / g) * g), fs), txW(T(Math.round(F.x1 / g) * g + (g < 1 ? g : 0)), fs)); return g * per >= w + fs * .85; }) || 10000, nX = st(0, F.sx), nY = st(1, F.sy), X = R.box;
    ticks(F.x0, F.x1, nX).forEach(x => { const p = F.X(x), w = txW(T(x), fs) / 2; if((Math.abs(x) > 1e-9 || R.bx > .5) && p - w > (R.rt ? F.x : X.x0) + 3 && p + w < Math.min(X.x1, R.by > .5 || ay - F.y <= u * 1.6 ? F.R - u * 1.5 : F.R - (Math.abs(ay - F.B) < fs * 2.4 ? u * .5 : 0)) - 2) A.push({ x:p, y:R.nx, a:"middle", h:T(x), halo:R.by < .5 }); });
    ticks(F.y0, F.y1, nY).forEach(y => { const p = F.Y(y); if((Math.abs(y) > 1e-9 || R.by > .5) && p > X.y0 + (R.bx > .5 ? u * 1.7 : e * 1.5) && p < X.y1 - e * .7 && !(o.skY && o.skY.some(v => Math.abs(F.Y(v) - p) < u * .5 + fs * .3))) A.push({ x:R.ny, y:p + fs * .35, a:"end", h:T(y), halo:R.bx < .5 }); });
    if(R.bx < .5 && R.by < .5) A.push({ x:R.ny + fs * .06, y:R.nx, a:"end", h:"0", halo:true });
    sp.push({ t:"nums", k:"nums" + key, list:A, fs, o:op, z:2, c:COL.line });
    if(o.names !== false){ const nm = (k, x, y, t) => sp.push(txS(k + key, x, y, t, { fs:fs * 1.2, c:t === "x" ? CX : CY, cls:"mt it", o:op, fix:true, own:true, z:2 })); nm("axx", F.R - u * .7, R.by < .5 && ay - F.y > u * 1.6 ? ay - u * .5 : R.nx, "x"); nm("axy", R.bx < .5 ? ax + (F.R - ax < u * 1.4 ? -1 : 1) * u * .72 : ax - R.wide * .5, F.y + (R.by > .5 && R.up ? R.ix - F.y : 0) + u * 1.02, "y"); }
    return R;
  }
  /* where a line goes into and out of the frame, or only from x0 to x1 */
  function evL(F, m, b, x0, x1){
    let a = Math.max(F.x0, x0 == null ? -1e9 : x0), z = Math.min(F.x1, x1 == null ? 1e9 : x1); if(m){ const L = [(F.y0 - b) / m, (F.y1 - b) / m].sort((p, q) => p - q); a = Math.max(a, L[0]); z = Math.min(z, L[1]); } else if(b < F.y0 || b > F.y1) return null; return z > a ? [[a, m * a + b], [z, m * z + b]] : null;
  }
  const inR = (R, F, p, g) => { const X = F.X(p[0]), Y = F.Y(p[1]), B = R.box; g = g || 0; return X > B.x0 - g && X < B.x1 + g && Y > B.y0 - g && Y < B.y1 + g; };
  function manyS(sp, key, F, R, L, o){ o = o || {}; const r = f1(o.r || G.u * .2), t = o.t == null ? 1 : o.t, n = L.length; let h = ""; L.forEach((p, i) => { const e = t >= 1 ? 1 : seg(t, i / n * .75, i / n * .75 + .25); if(e > 0 && inR(R, F, p)) h += `<circle cx="${f1(F.X(p[0]))}" cy="${f1(F.Y(p[1]) - (1 - e) * G.u * 1.6)}" r="${r}"${e < 1 ? ` opacity="${e.toFixed(2)}"` : ""}/>`; }); if(h) sp.push(rawS(key, `<g fill="${o.c || COL.ans}">${h}</g>`, { z:o.z || 2, o:o.o == null ? 1 : o.o })); }
  /* a point at one end of a gap, with its pair */
  function postS(sp, key, F, R, p, o){ o = o || {}; if(!inR(R, F, p, 2)) return; const u = G.u; ptS(sp, key, F, p, Object.assign({ h:o.h == null ? prT(p) : o.h, c:COL.ans, r:u * .4, fs:u * 1.12, off:o.off || [1, 1] }, o)); }
  /* how far a point is above or below the line, straight up and down */
  function gapS(sp, key, F, R, x, y0, y1, c, words, o){
    o = o || {}; const u = G.u, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, X = F.X(x), A = clamp(F.Y(y0), R.box.y0, R.box.y1), B = clamp(F.Y(lerp(y0, y1, t)), R.box.y0, R.box.y1), d = Math.sign(B - A), h = Math.min(u * .42, Math.abs(B - A) * .45), w = h * .72; if(Math.abs(B - A) < 1.5) return;
    sp.push(rawS(key, `<path d="M${f1(X)} ${f1(A)}V${f1(B - d * h * .8)}" stroke="${c}" stroke-width="${f1(Math.max(2.6, u * .18))}"/><path d="M${f1(X)} ${f1(B)}l${f1(-w)} ${f1(-d * h * 1.25)}h${f1(2 * w)}Z" fill="${c}"/>`, { z:2, o:op, lines:[{ x1:X, y1:A, x2:X, y2:B }] }));
    if(words && t > .7){ const fs = u * .98, W = txW(words, fs, "ui") / 2 + u * .5, y = (A + F.Y(y1)) / 2 + fs * .35, s = o.side || (X > (F.x + F.R) / 2 ? -1 : 1); sp.push(txS(key + "t", X + s * W, y, words, { fs, c, cls:"ui", pri:8, o:op * seg(t, .7, 1), alts:[{ x:X - s * W, y, pen:2 }, { x:X + s * W, y:y - fs * 1.2, pen:3 }, { x:X + s * W, y:y + fs * 1.2, pen:3 }, { x:X - s * W, y:y + fs * 1.2, pen:4 }] })); }
  }
  /* from a number on the y-axis across to the line, then down (or up) to the x-axis; back: the other way round. t: 0 to .5 the first part, .5 to 1 the second */
  function wayS(sp, key, F, R, p, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, P = F.P(p), A = o.back ? [P[0], R.ix] : [R.iy, P[1]], B = o.back ? [R.iy, P[1]] : [P[0], R.ix], sw = Math.max(3, u * .22), a = clamp(t / .5, 0, 1), b = clamp((t - .5) / .5, 0, 1), hd = (q, d, c) => { const g = Math.min(u * .46, 11), n = [-d[1], d[0]], bk = [q[0] - d[0] * g * 1.5, q[1] - d[1] * g * 1.5]; return `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(bk[0] + n[0] * g * .8)} ${f1(bk[1] + n[1] * g * .8)}L${f1(bk[0] - n[0] * g * .8)} ${f1(bk[1] - n[1] * g * .8)}Z" fill="${c}"/>`; };
    const leg = (k, q, w, e, c) => { const d = dist(q, w); if(e <= .02 || d < 3) return; const z = lerp2(q, w, e), n = [(w[0] - q[0]) / d, (w[1] - q[1]) / d], s = Math.min(u * .5, d * e * .6); sp.push(rawS(key + k, `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(z[0] - n[0] * s)} ${f1(z[1] - n[1] * s)}" stroke="${c}" stroke-width="${f1(sw)}" stroke-dasharray="${f1(u * .5)} ${f1(u * .32)}"/>${hd(z, n, c)}`, { z:2, o:op, lines:[{ x1:q[0], y1:q[1], x2:z[0], y2:z[1] }] })); };
    leg("a", A, P, a, o.back ? CX : CY); leg("b", P, B, b, o.back ? CY : CX);
  }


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


  /* =====================================================================
     THE QUESTIONS.  The line is always y = mx + b
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], hf = Math.random, sgn = () => hf() < .5 ? -1 : 1, same = (a, b) => Math.abs(a - b) < 1e-6;
  const N = (v, dp) => `<span class="nw">${vs(v, dp || 4)}</span>`, xI = LV("x", "cX"), yI = LV("y", "cY"), xe = v => `<span class="nw">${xI} = ${vs(v, 4)}</span>`, ye = v => `<span class="nw">${yI} = ${vs(v, 4)}</span>`, calc = (m, b, x) => `<span class="cal">${subH(m, b, x)}<wbr> = ${vs(onL(m, b, x), 4)}</span>`;
  const nz = (a, b) => { let n; do n = rnd(a, b); while(!n); return n; };

  /* ---------------- tab 1: from x = a to x = a + 1, then closer in. t: tenths past a, h: hundredths past that ---------------- */
  function mk1(l){
    const q = (m, b, xr, a, far) => ({ kind:"rm", m, b, xr, a, t:rnd(2, 7), h:rnd(2, 7), far });
    if(l === "sweet"){ const m = pick([1, 2, 2, 3]); return q(m, rnd(1, 4), [0, m === 3 ? 6 : 8], rnd(1, 4), pick([50, 100])); }
    if(l === "mild"){ const m = pick([-1, -2, -2, -3]), b = m === -1 ? rnd(6, 9) : m === -2 ? pick([8, 10, 12, 14]) : pick([9, 12, 15]), e = b / -m; return q(m, b, [-2, e + 1], rnd(1, e - 2), pick([20, 50])); }
    if(l === "med") return q(pick([2, -2, 3, -1, -3]), nz(-4, 4), [-5, 5], -rnd(1, 4), pick([-50, -100, 100]));
    return q(pick([2, -2, 3, -3, -4]), rnd(-4, 3) + .5, [-4, 4], rnd(-3, 2), pick([-20, -50, 100]));
  }
  /* ---------------- tab 2 ---------------- */
  function lin2(l){ if(l === "sweet"){ const m = rnd(1, 3); return { m, b:rnd(0, 4), xr:[0, m === 3 ? 6 : 8] }; } if(l === "mild"){ const m = pick([-1, -2, -2, 1, 2]); return m < 0 ? { m, b:m === -1 ? rnd(6, 9) : pick([10, 12, 14]), xr:[0, 7] } : { m, b:rnd(1, 5), xr:[0, 7] }; } return { m:pick([2, -2, 3, -1, -3, 1]), b:nz(-4, 4), xr:[-5, 5] }; }
  function mkOn(l){
    const L = lin2(l), x = l === "sweet" ? rnd(1, 6) : l === "mild" ? rnd(2, 12) / 2 : l === "med" ? pick([-4, -3, -2, -1, -3.5, -2.5, -1.5, 1.5, 2.5]) : pick([-1, 1]) * (rnd(1, 3) + rnd(1, 9) / 10), d = hf() < .36 ? 0 : sgn() * pick({ sweet:[1, 2, 2, 3], mild:[.5, 1, 1, 2], med:[.5, .5, 1, 1], spicy:[.1, .1, .2, .3] }[l]); return Object.assign({ kind:"on", x, y:r6(onL(L.m, L.b, x) + d) }, L);
  }
  /* four points. The wrong ones are the mistakes people make: added instead of multiplied, only half of the work, the wrong way round */
  function mkFo(l){
    for(;;){
      const L = lin2(l), { m, b, xr } = L, sx = l === "sweet" ? 1 : 2, xs = [], P = []; while(xs.length < 3){ const x = rnd(xr[0] * sx, xr[1] * sx) / sx; if(!xs.some(z => Math.abs(z - x) < 1)) xs.push(x); } xs.push(pick(l === "sweet" ? [10, 20, 100] : l === "mild" ? [10, 20, -10] : [-10, -20, 20, 100]));
      const on = shuffle([1, 1, 0, 0]), slip = shuffle([x => r6(m + x + b), x => r6(m * x), x => r6(m * (x + b)), x => r6(onL(m, b, x) + sgn()), x => r6(m * x - b)]); xs.forEach((x, i) => { const y = onL(m, b, x); if(on[i]) P.push([x, y]); else { const w = slip.map(f => f(x)).find(v => !same(v, y) && Math.abs(v - y) >= .5); P.push([x, w == null ? y + 1 : w]); } });
      const y0 = Math.min(...xr.map(x => onL(m, b, x)), 0), y1 = Math.max(...xr.map(x => onL(m, b, x)), 0); if(P.slice(0, 3).some(p => p[1] < y0 - 1 || p[1] > y1 + 1)) continue; return Object.assign({ kind:"fo", P:shuffle(P) }, L);
    }
  }
  function mkWl(){
    const L = lin2("med"), x = pick([-3, -2, -1, 1, 2, 3, 1.5, -1.5, 2.5]), y = onL(L.m, L.b, x), W = []; let i = 0; while(W.length < 3 && i++ < 400){ const m = pick([1, 2, 3, -1, -2, -3]), b = pick([r6(y - m - x), r6(y + m * x), L.b, r6(y - m * x + sgn())]); if(!isInt(b) || Math.abs(b) > 9 || !b || same(onL(m, b, x), y) || W.some(z => z[0] === m && z[1] === b) || Math.abs(onL(m, b, x)) > 20) continue; W.push([m, b]); } return Object.assign({ kind:"wl", x, y, W }, L);
  }
  const mk2 = l => ({ sweet:[mkOn, mkOn, mkFo], mild:[mkOn, mkOn, mkFo], med:[mkOn, mkOn, mkFo], spicy:[mkOn, mkFo, mkWl] })[l].map(f => () => f(l));
  /* ---------------- tab 3: mx + b = c, and another number for the same line ---------------- */
  function mk3(l){
    const q = (m, b, x, xr, x2) => ({ kind:"bk", m, b, c:onL(m, b, x), xr, c2:onL(m, b, x2) }), ot = (x, lo, hi, s) => { let z; do z = rnd(lo * s, hi * s) / s; while(same(z, x)); return z; };
    if(l === "sweet"){ const m = pick([1, 2, 2, 3]), b = rnd(1, 5), h = m === 3 ? 6 : 8, x = rnd(2, h - 1); return q(m, b, x, [0, h], ot(x, 1, h - 1, m === 2 ? 2 : 1)); }
    if(l === "mild"){ const m = pick([-1, -2, -2, 2]), b = m === -1 ? rnd(7, 9) : m === -2 ? pick([12, 14, 16]) : rnd(1, 5), h = m < 0 ? Math.ceil(b / -m) : 8, x = (2 * rnd(1, h - 2) + (m === -1 ? 0 : 1)) / 2; return q(m, b, x, [0, h + (m < 0 ? 1 : 0)], ot(x, 1, h - 1, 2)); }
    if(l === "med"){ const m = pick([2, -2, 5, 4, -1]), b = nz(-4, 4), s = Math.abs(m) === 5 ? 5 : Math.abs(m) === 4 ? 4 : 2; let x; do x = rnd(-4 * s, 3 * s) / s; while(isInt(x) && hf() < .85 || !x || Math.abs(x) < 1 && hf() < .7); return q(m, b, x, [-5, 5], ot(x, -4, 4, s)); }
    const b = pick([-4, -2, -1, 1, 2, 4]), m = 3; let n; do n = rnd(-11, 11); while(n % 3 === 0 || Math.abs(n) < 3); return Object.assign(q(m, b, 0, [-5, 5], ot(9, -3, 3, 1)), { c:n + b });
  }
  /* ---------------- tab 4: a situation, and a number to start a question from ---------------- */
  function useOf(D, l){
    const { m, b, S:S_ } = D, r = S_.up ? 1 : S_.down ? -1 : 0, w = dlRow(D), hi = D.x1 != null ? D.x1 : w.xr[1] - 1, x = rnd(Math.max(2, D.x0 + 1), Math.max(3, Math.floor(hi) - (D.x1 != null && isInt(D.x1) ? 1 : 0))); if(S_.dot){ if(r && (l === "med" || l === "spicy")) return { c:m * x + b + rnd(1, Math.abs(m) - 1), x:r > 0 ? x + 1 : x, r }; return { c:m * x + b, x, r:0 }; }
    const s = l === "sweet" ? 1 : 2, X = rnd(2, Math.max(2, Math.floor(hi * s) - 1)) / s, z = isInt(r6((m * X + b) * 2)) ? X : Math.round(X); return { c:r6(m * z + b), x:z, r:0 };
  }
  const LK = { sweet:"s", mild:"m", med:"d", spicy:"p" };
  function mk4(l){ const L = DLS.flatMap(s => s.v.map((v, i) => [s, i, v[3]])).filter(z => z[2].includes(LK[l])), d = hf() < .5, M = L.filter(z => !!z[0].dot === d), ids = [...new Set(M.map(z => z[0].id))], id = pick(ids), z = pick(M.filter(z => z[0].id === id)), D = dlOf(z[0].id, z[1]); return { kind:"st", id:D.id, i:D.i, u:useOf(D, l) }; }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"rm", m:2, b:1, xr:[0, 8], a:2, t:3, h:4, far:100 }, mild:{ kind:"rm", m:-2, b:12, xr:[-2, 7], a:3, t:4, h:3, far:50 }, med:{ kind:"rm", m:2, b:-3, xr:[-5, 5], a:-2, t:6, h:3, far:-100 }, spicy:{ kind:"rm", m:-2, b:.5, xr:[-4, 4], a:-2, t:7, h:6, far:-50 } },
    2:{ sweet:{ kind:"on", m:2, b:1, xr:[0, 8], x:3, y:8 }, mild:{ kind:"on", m:-2, b:12, xr:[0, 7], x:3.5, y:5.5 }, med:{ kind:"on", m:2, b:-3, xr:[-5, 5], x:-1.5, y:-6 }, spicy:{ kind:"on", m:-2, b:1, xr:[-5, 5], x:-2.4, y:5.6 } },
    3:{ sweet:{ kind:"bk", m:2, b:1, c:7, xr:[0, 8], c2:10 }, mild:{ kind:"bk", m:-2, b:12, c:5, xr:[0, 7], c2:8 }, med:{ kind:"bk", m:5, b:2, c:-10, xr:[-5, 5], c2:9 }, spicy:{ kind:"bk", m:3, b:2, c:10, xr:[-5, 5], c2:-4 } },
    4:{ sweet:{ kind:"st", id:"tables", i:1, u:{ c:20, x:6, r:0 } }, mild:{ kind:"st", id:"candle", i:0, u:{ c:9, x:5.5, r:0 } }, med:{ kind:"st", id:"tables", i:1, u:{ c:24, x:8, r:1 } }, spicy:{ kind:"st", id:"battery", i:2, u:{ c:40, x:7.5, r:0 } } }
  };
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const f = { 1:() => mk1(l), 2:() => pick(mk2(l))(), 3:() => mk3(l), 4:() => mk4(l) }[t], q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : f(); return Object.assign({ tab:t, l }, q); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; const kf = q => q.kind + (q.id || ""); for(let i = 0; i < 5; i++){ q = atLev(t, l); if(kf(q) !== lastK) break; } lastK = kf(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.m, q.b, q.xr, q.a, q.t, q.h, q.far, q.x, q.y, q.P, q.W, q.c, q.c2, q.id, q.i, q.u, q.D]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LIN-C-01", "Creates and displays number patterns and finds graphical solutions to problems involving linear relationships", false];

  /* ---------------- what follows from the question ---------------- */
  const yrOf = (m, b, xr) => { const Y = xr.map(x => onL(m, b, x)); return [Math.min(0, ...Y), Math.max(0, ...Y)]; };
  function derive(q){
    if(q.kind === "st"){ const D = q.D ? Object.assign({}, q.D, { S:ownS(q.D) }) : dlOf(q.id, q.i); return Object.assign({ D, m:D.m, b:D.b }, dlRow(D)); }
    const { m, b } = q, y = x => onL(m, b, x), P = x => [r6(x), y(x)], R = { m, b, y, P, xr:q.xr, yr:yrOf(m, b, q.xr) };
    if(q.kind === "rm"){ const t1 = r6(q.a + q.t / 10), h1 = r6(t1 + q.h / 100); Object.assign(R, { A:[P(q.a), P(q.a + 1)], T:[P(t1), P(t1 + .1)], H:[P(h1), P(h1 + .01)] }); R.K = q.l === "sweet" ? 0 : q.l === "spicy" ? 2 : 1; R.G = [R.A, R.T, R.H][R.K]; R.M = P((R.G[0][0] + R.G[1][0]) / 2); R.gp = [1, .1, .01][R.K]; R.X = P(q.far); }
    if(q.kind === "on"){ R.p = [q.x, q.y]; R.yl = y(q.x); R.d = r6(q.y - R.yl); R.near = R.d !== 0 && Math.abs(R.d) < (R.yr[1] - R.yr[0]) * .036; R.sd = R.d < 0 ? -1 : 1; }
    if(q.kind === "fo"){ R.P4 = q.P.map((p, i) => ({ n:"ABCD"[i], p, y:y(p[0]), ok:same(p[1], y(p[0])), off:p[0] < q.xr[0] - .01 || p[0] > q.xr[1] + .01 })); R.far = R.P4.find(z => z.off); }
    if(q.kind === "wl"){ R.p = [q.x, q.y]; R.fan = [3, 1, -1, -2, .5, -3, 2, 0].filter(k => k !== m).slice(0, 5).map(k => ({ m:k, b:r6(q.y - k * q.x) })); }
    if(q.kind === "bk"){ R.s = (q.c - b) / m; R.ex = isInt(r6(R.s * 100)); R.ro = R.ex ? r6(R.s) : Math.round(R.s * 10) / 10; R.s2 = r6((q.c2 - b) / m); }
    return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["tw", "line", "far", "say", "on", "side", "wl", "oth", "whr", "go", "exq", "ex", "same", "half", "dl", "end", "use"];
  const STEPS = { rm:stepsRm, on:stepsOn, fo:stepsFo, wl:stepsWl, bk:stepsBk, st:stepsSt };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, keep:true, why:{} }), EX = "Explore", nOf = q => q.l === "sweet" ? 3 : 4, mo = (v, u) => v < 0 ? "less" : "more";
  /* the right answer, then the wrong ones that are really different from it and from each other */
  const numA = (v, yes, L, lab) => { const F = lab || (z => N(z)), O_ = [[F(v), Yes(yes)]], sd = [v]; L.forEach(z => { if(!z) return; if(typeof z[0] === "string"){ O_.push(z); return; } const w = r6(z[0]); if(!isFinite(w) || sd.some(s => same(s, w))) return; sd.push(w); O_.push([F(w), z[1]]); }); return O_; };

  /* ---------------- tab 1 ---------------- */
  function twA(q, R){
    const [A, B] = R.G, M = R.M, st = R.gp, L = [[prH(M), Yes(`${xe(M[0])} is between them, and ${calc(q.m, q.b, M[0])}.`)]], nx = R.P(B[0] + st / 2);
    L.push([prH([M[0], A[1]]), `The ${xI} fits, but ${calc(q.m, q.b, M[0])}, not ${N(A[1])}.`], ["There isn’t one", `${N(M[0])} is between ${N(A[0])} and ${N(B[0])}, and the equation gives a ${yI} for it.`], [prH(nx), `That is on the line, but ${N(nx[0])} isn’t between ${N(A[0])} and ${N(B[0])}.`]); return askD(`Which point goes between ${prH(A)} and ${prH(B)}?`, L, { n:nOf(q) });
  }
  function farA(q, R){ const { m, b, far:X } = q, v = R.X[1], a = Math.abs(b), L = [b ? [m * X, `That is ${N(m)} × ${X < 0 ? `(${N(X)})` : N(X)}. There is still ${N(a)} to ${b > 0 ? "add" : "take away"}.`] : null, ["There isn’t one", "The board stops, but the equation doesn’t. It works for every number."], [r6(-m * X + b), "Check the sign."], [m + X + b, `${N(Math.abs(m))} times ${N(X)}, not ${N(Math.abs(m))} more than it.`]]; return askD(`What is ${yI} when ${xe(X)}?`, numA(v, `${calc(m, b, X)}.`, L), { n:nOf(q) }); }
  function stepsRm(add, q, R, set){
    const E = lnH(q.m, q.b), T = q.a, SAY = { no:"no", one:"for one", all:"for as many as we like" }, bt = P => `${N(P[0][0])} and ${N(P[1][0])}`;
    add("one", "Choose some points", "Any number will do for x. The equation gives y.", { dur:700, hands:true, sideKey:"one", side:() => oneCard(), w:[LINE(E)] });
    add("room", "Room for one more?", "Two points of the same equation, side by side.", { ask:holdA(`Look at ${xe(T)} and ${xe(T + 1)}. Is there room for another point between them?`, [["no", "No, they are next to each other"], ["one", "Yes, for one"], ["all", "Yes, for as many as we like"]]) });
    const tw = () => add("tw", "One more", R.K ? `They are only ${N(R.gp)} apart.` : "They are 1 apart.", { ask:twA(q, R), w:[LINE(`Between them: ${prH(R.M)}`, { gate:"tw" })] });
    if(R.K === 0) tw(); add("close", "Look closer", "Ten times closer in.", { dur:3200, say:`Between ${bt(R.A)} there are ${N(R.A[0][0] + .1)}, ${N(R.A[0][0] + .2)}, ${N(R.A[0][0] + .3)}… Every one of them has a point.` }); if(R.K === 1) tw();
    add("closer", "Closer again", "", { tipNow:() => `Ten times closer again.${verdict("room", SAY, "all")}`, dur:3200, say:`Between ${bt(R.T)} there is room for ${N(r6(R.T[0][0] + .01))}, ${N(r6(R.T[0][0] + .02))}, ${N(r6(R.T[0][0] + .03))}… However close they are, there is always room for one more.`, w:[SENT("There is always room for another point.")] }); if(R.K === 2) tw();
    add("line", "Step back", "All of those points, from further away.", { dur:3200, ask:askD("So what is the line?", [[`Every point that makes ${E} true`, Yes("all of them, with none left out.")], ["The points we worked out, joined up", `The part in between is points too, such as ${prH(R.M)}.`], ["Only the points with whole numbers", `${prH(R.M)} is on it as well.`]], { n:3 }), w:[SENT(`The line is every point that makes ${E} true.`, { gate:"line" })] });
    add("far", "Off the board", "The line has an arrow at each end for a reason.", { ask:farA(q, R), w:[LINE(prH(R.X), { gate:"far", ans:true })] });
    add("away", "Further out", "Now everything we had before is in one small corner.", { dur:3200, say:`${prH(R.X)} is on the line as well. It never stops, either way.`, w:[SENT("The line never stops, either way.")] });
    add("live", EX, "Pull the point along the line. Go closer in, or further out.", liveD({}));
  }

  /* ---------------- tab 2 ---------------- */
  const WHERE = { on:"on it", up:"above it", dn:"below it" };
  /* what the equation gives, and the slips people make on the way */
  function valA(q, R, x){
    const { m, b } = q, v = onL(m, b, x), a = Math.abs(b), L = [b ? [m * x, `That is ${N(m)} × ${x < 0 ? `(${N(x)})` : N(x)}. There is still ${N(a)} to ${b > 0 ? "add" : "take away"}.`] : null, x < 0 ? [m * -x + b, `${xI} is ${N(x)}, not ${N(-x)}.`] : m < 0 && b > 0 ? [(b + m) * x, "Multiply first, and then take it away."] : [m * (x + b), `Multiply ${N(x)} first, and then ${b < 0 ? "take away" : "add"} ${N(a)}.`], Math.abs(m) !== 1 ? [m < 0 ? b - (-m + x) : m + x + b, `${N(Math.abs(m))}${xI} is ${N(Math.abs(m))} times ${N(x)}, not ${N(Math.abs(m))} more than it.`] : [m * x - b, "Check the sign."], [q.y == null ? v + 1 : q.y, `That is the ${yI} of the point. What does the equation say?`], [v + (m > 0 ? 1 : -1), "Work it out again."]]; return askD(`${cap(xI)} is ${N(x)}. What does ${lnH(m, b)} say ${yI} is?`, numA(v, `${calc(m, b, x)}.`, L), { n:nOf(q) });
  }
  function stepsOn(add, q, R, set){
    const p = R.p, d = R.d, k = !d ? "on" : d > 0 ? "up" : "dn", E = lnH(q.m, q.b), ad = N(Math.abs(d));
    add("look", "By eye", "Only look. No working out yet.", { ask:holdA("Is P on the line?", [["on", "It is on the line"], ["up", "It is above the line"], ["dn", "It is below the line"]]) });
    add("say", "Ask the equation", `P is ${PT(p)}. Its x goes into the equation.`, { ask:valA(q, R, p[0]), w:[LINE(`P${prH(p)}`), LINE(calc(q.m, q.b, p[0]), { gate:"say" })] });
    const OPT = { on:["On the line", d ? `At ${xe(p[0])} the line is at ${N(R.yl)}, and P is at ${N(p[1])}.` : `P is at ${N(p[1])}, and so is the line.`], up:["Above the line", d < 0 ? `${N(p[1])} is less than ${N(R.yl)}.` : d ? `${N(p[1])} is more than ${N(R.yl)}.` : `The line is at ${N(R.yl)} there, and so is P.`], dn:["Below the line", d > 0 ? `${N(p[1])} is more than ${N(R.yl)}.` : d ? `${N(p[1])} is less than ${N(R.yl)}.` : `The line is at ${N(R.yl)} there, and so is P.`] };
    add("on", "So where is it?", "", { tipNow:() => S.votes.on == null ? "Compare the two numbers." : `The numbers decide.${verdict("look", WHERE, k)}`, ask:askD(`The equation says ${N(R.yl)}, and P is at ${N(p[1])}. Where is P?`, [[OPT[k][0], Yes(OPT[k][1])], ...["on", "up", "dn"].filter(z => z !== k).map(z => OPT[z])], { n:3 }), w:[SENT(d ? `P is ${ad} ${d > 0 ? "above" : "below"} the line.` : `P makes ${E} true, so it is on the line.`, { gate:"on", ans:true })] });
    if(R.near) add("close", "Look closer", "Close in, there is a gap.", { dur:2600, say:`From far away it looks as if P is on the line. The numbers say it is ${ad} ${d > 0 ? "above" : "below"} it, and they are right.` });
    if(set.what){ const up = R.sd > 0, w = up ? "above" : "below"; add("side", `Everything ${w} the line`, "Think of some other points there.", { ask:askD(`What is true of every point ${w} the line?`, [[`Its ${yI} is ${up ? "more" : "less"} than the equation says`, Yes(`straight ${up ? "up" : "down"} from the line, ${xI} stays the same and ${yI} ${up ? "goes up" : "goes down"}.`)], [`Its ${yI} is ${up ? "less" : "more"} than the equation says`, `That is every point ${up ? "below" : "above"} the line.`], [`Its ${xI} is ${up ? "more" : "less"} than its ${yI}`, "Only the equation can tell. Try some points."]], { n:3 }), w:[SENT(`${cap(w)} the line, ${yI} is ${up ? "more" : "less"} than the equation says.`, { gate:"side" })] }); }
    add("live", EX, "Pull the point about. When does the equation come true?", liveD({}));
  }
  const rowW = (q, z) => `${calc(q.m, q.b, z.p[0])}${z.ok ? "" : `, not ${N(z.p[1])}`}`;
  function stepsFo(add, q, R, set){
    add("tick", "Which ones are on it?", "One of them is off the board. How can we tell?", { dur:700, hands:true, sideKey:"tick", side:() => tickCard(), w:[LINE(lnH(q.m, q.b))] });
    add("see", "Look at them", "", { tipNow:() => `${R.far.n} is a long way out, and the equation still knows.`, dur:3200, say:`${listAnd(R.P4.filter(z => z.ok).map(z => `<b>${z.n}</b>`))} make the equation true, so they are on the line. The others don’t, so they aren’t.`, w:R.P4.map(z => LINE(`${z.n}: ${rowW(q, z)}`)) });
    add("live", EX, "Pull the point about. When does the equation come true?", liveD({}));
  }
  function stepsWl(add, q, R, set){
    const p = R.p, L = [[lnH(q.m, q.b), Yes(`${calc(q.m, q.b, p[0])}.`)], ...q.W.map(z => [lnH(z[0], z[1]), `That gives ${calc(z[0], z[1], p[0])}, not ${N(p[1])}.`])];
    add("wl", "Which line is it on?", "Try the point in every one of them.", { ask:askD(`P is ${prH(p)}. Which line goes through it?`, L, { n:4 }), w:[LINE(`P${prH(p)}`), LINE(lnH(q.m, q.b), { gate:"wl" }), LINE(calc(q.m, q.b, p[0]), { gate:"wl" })] });
    add("oth", "Any others?", "Hold a ruler on the point, and turn it.", { ask:askD("How many lines go through P?", [["As many as we like", Yes("turn the ruler a little, and it is another line.")], ["Only that one", "Turn a ruler about the point."], ["Two: one across and one up", "There are all the slanting ones in between as well."]], { n:3 }), w:[SENT("One point is on lots of lines. Every one of their equations is true there.", { gate:"oth", ans:true })] });
    add("live", EX, "Pull the point about. When does the equation come true?", liveD({}));
  }

  /* ---------------- tab 3 ---------------- */
  const eqC = (m, b, c) => `<span class="nw eqn">${exH(m, b)} = ${vs(c, 4)}</span>`;
  const undoW = (m, b, c) => { const a = Math.abs(m), s = r6((c - b) / m); return { one:b ? `<span class="nw eqn">${m === 1 ? "" : m === -1 ? MINUS : vs(m)}${EVH.x} = ${vs(r6(c - b), 4)}</span>` : "", a, s }; };
  function stepsBk(add, q, R, set){
    const { m, b, c } = q, E = lnH(m, b), Q = eqC(m, b, c), s = R.s, ro = R.ro, am = Math.abs(m), ap = R.ex ? "" : "about ", xF = v => `${R.ex ? "" : "About "}${N(v)}`, half = r6(c - b), TH = rat(Math.round(s * 3), 3), F3 = v => `<span class="nw">${mxH(v.n, v.d)}</span>`;
    add("whr", "Where is the number?", `We want the point of the line where the equation gives ${vs(c)}.`, { ask:askD(`${Q}. Where is the ${N(c)} on this graph?`, [[`On the ${yI}‑axis, at ${N(c)}`, Yes(`${yI} is what the equation gives, and we want it to be ${N(c)}.`)], [`On the ${xI}‑axis, at ${N(c)}`, `That would put ${N(c)} in for ${xI}. We don’t know ${xI} yet.`], [`Where the line crosses the ${yI}‑axis`, `That is at ${N(b)}, where ${xI} is 0.`]], { n:3 }), w:[LINE(Q)] });
    add("go", "Across, then to the other axis", "Across to the line first.", { ask:askD(`Now follow it ${c >= 0 ? "down" : "up"} to the ${xI}‑axis. What is ${xI}?`, numA(ro, R.ex ? `${calc(m, b, ro)}.` : `it is a little ${ro > s ? "less" : "more"} than ${N(ro)}, as close as we can read it.`, [[c, `That is ${yI}. Go across to the line, and then to the ${xI}‑axis.`], b && am !== 1 ? [half, `That is what ${exH(m, 0)} is. ${cap(xI)} is on the ${xI}‑axis.`] : null, [-s, "Which side of zero is it?"], [ro + (R.ex && !isInt(ro) ? .5 : 1), "Read it again, from where the line and the level meet."], [onL(m, b, c), `That is what the equation gives when ${xe(c)}.`]].map(z => z && typeof z[0] === "number" && !R.ex ? [Math.round(z[0] * 10) / 10, z[1]] : z), xF), { n:nOf(q) }), w:[LINE(`${xI} ${R.ex ? "=" : "≈"} ${vs(ro)}`, { gate:"go", ans:R.ex })] });
    if(R.ex) add("chk", "Put it back in", "A solution makes the equation true.", { say:`${calc(m, b, ro)}, so ${xe(ro)} is right.`, w:[LINE(`${calc(m, b, ro)} ✓`)] });
    else { add("exq", "Is it exactly right?", "Put it back into the equation.", { ask:askD(`Is ${xe(ro)} exactly right?`, [["No, but it is close", Yes(`${calc(m, b, ro)}, not ${N(c)}.`)], ["Yes, the graph shows it", `Put it back: ${calc(m, b, ro)}. We wanted ${N(c)}.`]], { n:2 }), w:[LINE(calc(m, b, ro), { gate:"exq" })] });
      add("ex", "Then what is it?", "The working gives it exactly.", { ask:askD(`${undoW(m, b, c).one || Q}. So ${xI} is…`, [[F3(TH), Yes(`${N(half)} ÷ ${N(m)}. It is in between two of the small lines, so the graph can only show about where it is.`)], [F3(rat(TH.n + 1, 3)), `${N(m)} times that is ${N(r6(m * (TH.n + 1) / 3))}, not ${N(half)}.`], [N(ro), `${N(m)} × ${N(ro)} = ${N(r6(m * ro))}, not ${N(half)}.`]], { n:3 }), w:[LINE(`${xI} = ${F3(TH)}`, { gate:"ex", ans:true })] }); }
    const Z = undoW(m, b, c); if(R.ex) add("work", "Without the graph", "The graph shows it. The working finds it.", { say:`${Z.one ? `${b > 0 ? "Take away" : "Add"} ${N(Math.abs(b))}: ${Z.one}. ` : ""}${am !== 1 ? `Divide by ${N(m)}: ${xe(s)}.` : m < 0 ? `So ${xe(s)}.` : `So ${xe(s)}.`} It is the same answer.`, w:[LINE(Q), Z.one ? LINE(Z.one) : null, LINE(xe(s), { ans:true })].filter(Boolean) });
    const c2 = q.c2, bm = m === 3 || m === 1 ? m + 1 : m > 0 ? m + 1 : m - 1, bb = b + (b > 0 ? 3 : b < -3 ? 2 : -2);
    add("same", "The same line again", "One line answers a lot of equations.", { ask:askD("Which of these can this line solve too?", [[eqC(m, b, c2), Yes(`go across from ${N(c2)}: ${xe(R.s2)}.`)], [eqC(bm, b, c), `That needs the line ${lnH(bm, b)}.`], [eqC(m, bb, c), `That needs the line ${lnH(m, bb)}.`]], { n:3 }), w:[LINE(`${eqC(m, b, c2)}, ${xe(R.s2)}`, { gate:"same" })] });
    add("live", EX, "Pull the level up and down. Every height is another equation.", liveD({}));
  }

  /* ---------------- tab 4 ---------------- */
  const DOTW = ["Dots, with nothing in between", "A line, with no gaps"];
  function useA(q, R){
    const D = R.D, { m, b } = D, { c, x, r } = q.u, a = Math.abs(m), S_ = D.S, F = v => S_.after ? `After ${dlX(D, v)}` : dlX(D, v), wk = v => `${calc(m, b, v)}`, L = []; if(r){ const k = r > 0 ? x - 1 : x + 1, ex = (c - b) / m, f = Math.floor(ex + 1e-9), w = Math.round((ex - f) * a), g = gcd(w, a); L.push([F(x), Yes(r > 0 ? `${wk(x)}, which is enough. ${dlX(D, k)} would only give ${N(m * k + b)}.` : `${wk(x)}. For ${dlX(D, k)} it would have to be ${N(m * k + b)}.`)], [F(k), r > 0 ? `${wk(k)}, and that isn’t enough.` : `${wk(k)}, and that is too many.`], [`${VF[w / g + "/" + a / g] ? vs(f) + VF[w / g + "/" + a / g] : vs(ex, 1)} ${S_.x.many}`, `Only whole numbers of ${S_.x.many} mean anything here.`], [F(Math.round(c / a)), `The ${N(b)} at the start counts too.`]); }
    else { const z = (v, w) => { v = r6(v); if(v > 0 && isInt(v * 100) && !L.some(y => y[2] === v)) L.push([F(v), w, v]); }; L.push([F(x), Yes(`${wk(x)}.`), x]); z(m > 0 ? c / a : (b + c) / a, `${b ? "Start from " + N(b) + ". " : ""}Put it back in: ${wk(r6(m > 0 ? c / a : (b + c) / a))}.`); z(x + 1, `${wk(x + 1)}, not ${N(c)}.`); z(Math.abs(c - b), `That is how much it changes by. Divide it by ${N(a)}.`); if(x > 1) z(x - 1, `${wk(x - 1)}, not ${N(c)}.`); }
    return askD(S_.ask(c), L.map(z => z.slice(0, 2)), { n:q.l === "sweet" ? 3 : r ? 4 : 3 });
  }
  function stepsSt(add, q, R, set){
    const D = R.D, S_ = D.S, E = lnH(D.m, D.b), un = S_.x, e = D.x1;
    add("half", "In between", `Across: ${un.n}. Up: ${S_.y.n}.`, { ask:askD(`Does ${xe(2.5)} mean anything here?`, S_.dot ? [["No, it doesn’t", `Right: ${S_.half.charAt(0).toLowerCase() + S_.half.slice(1)}`], ["Yes, it does", S_.half]] : [["Yes, it does", Yes(S_.half.charAt(0).toLowerCase() + S_.half.slice(1))], ["No, it doesn’t", S_.half]], { n:2 }), w:[LINE(E)] });
    add("dl", "Dots or a line?", "What should there be between the whole numbers?", { ask:askD("So what is the graph?", S_.dot ? [[DOTW[0], Yes(`only whole numbers of ${un.many} mean anything.`)], [DOTW[1], `A line has a point at ${xe(2.5)}. ${S_.half}`]] : [[DOTW[1], Yes(S_.after ? "there is a value at every moment in between." : "there is a value for every amount in between.")], [DOTW[0], `Then there would be nothing at ${xe(2.5)}. ${S_.half}`]], { n:2 }), w:[SENT(S_.dot ? "Dots: only whole numbers mean anything." : "A line: everything in between counts.", { gate:"dl" })] });
    const at = e != null ? (un.n === "hours after 6 pm" ? `At ${D.z - 6} am` : `${S_.after ? "After" : "At"} ${dlX(D, e)}`) : "", lastW = dlX(D, R.last);
    add("end", "Does it stop?", `It starts at ${dlX(D, D.x0)}.`, { ask:askD("Where does it stop?", e != null ? [[at, Yes(`${S_.endW}.`)], ["Nowhere", `The equation goes on, but here ${S_.endW}.`], ["At the edge of the board", `The board could be bigger. Think about what happens at ${dlX(D, e)}.`]] : [["Nowhere", Yes(S_.onW.charAt(0).toLowerCase() + S_.onW.slice(1))], ["At the edge of the board", `The board could be bigger. ${S_.onW}`], [`At ${lastW}`, `That is only as far as we have drawn. ${S_.onW}`]], { n:3 }), w:[SENT(e != null ? `It stops at ${dlX(D, e)}: ${S_.endW}.` : "It doesn’t stop.", { gate:"end" })] });
    add("use", "Use it", S_.dot ? "Go across to the dots, and then down." : "Go across to the line, and then to the other axis.", { ask:useA(q, R), w:[LINE(`${dlX(D, q.u.x)}`, { gate:"use", ans:true })] });
    add("live", "Dots or a line?", "", { tipNow:() => TEAM.on ? "The teams take turns." : "How many can you get in a row?", dur:900, side:liveCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hits = []; G.H1 = null; ({ rm:pRm, on:pOn, fo:pFo, wl:pWl, bk:pBk, st:pSt })[S.q.kind](sp, k, b);
    /* before the board closes in or steps back, a point that goes off it goes at once. It doesn't fade away where it was */
    const nx = !G.card && ST[k + 1] && ST[k + 1].id; if(nx && (ZOOMS.includes(nx) || nx === "side" && S.R.near)) sp.forEach(s => { if(s.k !== "plane") s.fo = [0, .02]; }); return sp; }
  const ZOOMS = ["close", "closer", "line", "away", "see"];
  const lwOf = (Y, dp) => { const a = Math.max(...Y.map(y => Math.abs(Math.trunc(y)))), neg = Math.min(...Y) < 0; return txW(`${neg ? MINUS : ""}${a}${dp ? "." + "8".repeat(dp) : ""}`, evFs()); };
  const W0of = (b, R) => evW(b, R.xr, R.yr, lwOf(R.yr, 0)), LN = (R, o) => Object.assign({ m:R.m, b:R.b, c:COL.line, arr:1 }, o || {});
  /* from xa to xb, with the line at the slant it always has */
  const dpFor = w => clamp(Math.ceil(-Math.log10(w / 5) - 1e-9), 0, 4);
  function closeF(b, R, xa, xb, yc){ const Y = [onL(R.m, R.b, xa), onL(R.m, R.b, xb)]; return evF(b, evC(b, W0of(b, R), xa, xb, R.m, R.b, lwOf(Y, dpFor(xb - xa)), yc)); }
  /* the equation, written beside its line where there is room for it */
  function eqS(sp, F, R, o){ o = o || {}; const u = G.u, t = lnT(R.m, R.b), fs = u * 1.12, w = txW(plain(t), fs), E = evL(F, R.m, R.b); if(!E || (o.o != null && o.o <= .02)) return; const up = R.m > 0, at = f => { const p = lerp2(F.P(E[0]), F.P(E[1]), f); return p; }, C = [.86, .74, .62, .5, .38].flatMap((f, i) => { const p = at(f); return [{ x:p[0] - (w / 2 + u * .9), y:p[1] - (up ? 0 : -u * 1.5), pen:i }, { x:p[0] + (w / 2 + u * .9), y:p[1] + (up ? u * 1.5 : 0), pen:i + .5 }]; }).filter(p => p.x - w / 2 > F.x + 8 && p.x + w / 2 < F.R - 8 && p.y - fs > F.y + 4 && p.y < F.B - 8); if(!C.length) return; C.sort((a, z) => a.pen - z.pen); sp.push(txS("eq", C[0].x, C[0].y, t, { fs, alts:C.slice(1), pri:3, z:3, o:o.o == null ? 1 : o.o })); }

  /* ---------------- tab 1 ---------------- */
  const rgT = (a, st, n) => Array.from({ length:n }, (_, i) => r6(a + st * (i + 1)));
  function pRm(sp, k, b){
    const R = S.R, u = G.u, L = liveAt(k); if(L) return pRmLive(sp, b, L);
    const F0 = evF(b, W0of(b, R)); if(G.card){ evS(sp, F0, { lines:[LN(R)] }); return; }
    const c1 = pg(k, "close", 0, .8), c2 = pg(k, "closer", 0, .8), out = pg(k, "line", 0, .85), aw = pg(k, "away", 0, .85); let F = F0; const w = R.T[1][0] - R.T[0][0];
    if(aw > 0){ const X = R.X[0], xr = X > 0 ? [Math.min(0, R.xr[0]), X * 1.12] : [X * 1.12, Math.max(0, R.xr[1])], yr = yrOf(R.m, R.b, xr); F = evZ(F0, evF(b, evW(b, xr, yr, lwOf(yr, 0))), aw); }
    else if(out > 0 && out < 1 || c2 > 0 && out <= 0){ const F1 = closeF(b, R, R.A[0][0] - .1, R.A[1][0] + .1), F2 = closeF(b, R, R.T[0][0] - .1 * w, R.T[1][0] + .1 * w); F = out > 0 ? evZ(F2, F0, out) : evZ(F1, F2, c2); }
    else if(c1 > 0 && out <= 0) F = evZ(F0, closeF(b, R, R.A[0][0] - .1, R.A[1][0] + .1), c1);
    const ln = IDX.line != null && k >= IDX.line ? rv(k, "line") : 0, D = evS(sp, F, { lines:ln > 0 ? [LN(R, { t:ln, arr:seg(ln, .9, 1), c:COL.ans, sw:Math.max(3.4, u * .24) })] : [] }), M = k >= IDX.one ? needLive() : null;
    const zin = Math.max(c1, 0) * (1 - out), P = R.P;
    if(M && isS(k, "one")){ oneS(sp, F, D, R, M); return; }
    /* the class's own points, and then more and more of them */
    if(M && out <= 0 && aw <= 0) manyS(sp, "own", F, D, M.pts.map(P), { r:u * .3, o:.55 * (1 - seg(c1, .1, .6)) });
    const d1 = isS(k, "close") ? seg(G.e, .72, 1) : c1, d2 = isS(k, "closer") ? seg(G.e, .72, 1) : c2;
    if(k < IDX.away){
      if(d1 > 0 && k <= IDX.line) manyS(sp, "ten", F, D, rgT(R.A[0][0], .1, 9).map(P), { t:d1, r:u * lerp(.32, .2, out) });
      if(d2 > 0 && k <= IDX.line) manyS(sp, "hun", F, D, rgT(R.T[0][0], .01, 9).map(P), { t:d2, r:u * lerp(.28, .14, out) });
      if(out > 0 && k <= IDX.line){ const n = [], [x0, x1] = [Math.ceil(F0.x0 * 10), Math.floor(F0.x1 * 10)]; for(let i = x0; i <= x1; i++) n.push(P(i / 10)); manyS(sp, "all", F, D, n, { r:u * .17, o:seg(out, .35, .8) }); if(ln < 1) manyS(sp, "all2", F, D, n.map(p => P(p[0] + .05)), { r:u * .13, o:seg(out, .8, 1) }); }
    }
    const post = (key, p, o, off, hi) => { if(o > .02 || G.e < 1 && k > 1) postS(sp, key, F, D, p, { o, off, r:u * (hi || .42) }); }, up = R.m > 0;
    const pA = IDX.close > k ? 1 : 1 - seg(c2, .05, .4), offL = [1, up ? 1 : -1], offR = [-1, up ? -1 : 1];
    if(k <= IDX.closer){ post("A0", R.A[0], pA, offL); post("A1", R.A[1], pA, offR); }
    const twk = IDX.tw, tw = twk != null ? rv(k, "tw") : 0;
    if(R.K > 0 || k > IDX.close){ const o = d1 >= 1 && k <= IDX.closer ? (isS(k, "close") ? 0 : 1) * (isS(k, "closer") ? 1 : 1) : 0, z = R.K === 1 && isS(k, "tw") ? 1 : isS(k, "closer") ? 1 : 0; if(z * o > 0){ post("T0", R.T[0], 1, offL); post("T1", R.T[1], 1, offR); } }
    if(R.K === 2 && isS(k, "tw")){ post("H0", R.H[0], 1, offL); post("H1", R.H[1], 1, offR); }
    if(tw > 0 && (isS(k, "tw") || twk < k && k <= IDX.closer && (R.K === 1 || !isS(k, "closer")))) ptS(sp, "M", F, R.M, { h:prT(R.M), c:CPT, r:u * .44, fs:u * 1.12, off:[1, up ? 1 : -1], o:tw });
    if(isS(k, "tw") && tw <= 0){ const p = F.P(R.M); sp.push(rawS("mq", `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * .7)}" fill="#fdf2f8" stroke="${CPT}" stroke-width="2.4" stroke-dasharray="4 4"/>`, { z:3 }), txS("mqt", p[0], p[1] + u * .4, "?", { fs:u * 1.1, c:CPT, cls:"ui", fix:true, own:true, halo:false, z:4 })); }
    if(isS(k, "line") && ln > .5) eqS(sp, F, R, { o:seg(ln, .5, 1) });
    if(isS(k, "far")){ eqS(sp, F, R); }
    if(aw > 0){ const p = R.X; ptS(sp, "X", F, p, { h:prT(p), c:CPT, r:u * .46, fs:u * 1.16, off:[p[0] > 0 ? -1 : 1, 0], o:seg(aw, .75, 1) }); const x = evL(F, R.m, R.b, R.xr[0], R.xr[1]), f = seg(aw, .1, .4); if(x){ const A = F.P(x[0]), B = F.P(x[1]), g = u * .5; sp.push(rawS("was", `<rect x="${f1(Math.min(A[0], B[0]) - g)}" y="${f1(Math.min(A[1], B[1]) - g)}" width="${f1(Math.abs(A[0] - B[0]) + 2 * g)}" height="${f1(Math.abs(A[1] - B[1]) + 2 * g)}" rx="6" fill="${CPT}14" stroke="${CPT}" stroke-width="2" stroke-dasharray="6 5"/>`, { z:2, o:f })); } }
  }
  /* choosing x: a handle on the x-axis. The point goes up (or down) from it when it is put in */
  function oneS(sp, F, D, R, M){
    const u = G.u, X = F.X(M.x), y = onL(R.m, R.b, M.x), put = M.pts.some(x => same(x, M.x)), t = put ? (S.go && M.dr < 1 ? M.dr : 1) : 0; manyS(sp, "own", F, D, M.pts.filter(x => !same(x, M.x)).map(R.P), { r:u * .36 });
    if(t > 0){ sp.push(lnS("up", [X, D.ay], [X, lerp(D.ay, F.Y(y), t)], CX, { sw:u * .16, dash:"7 5", z:2 })); if(t < 1) sp.push(dotS("upd", [X, lerp(D.ay, F.Y(y), t)], COL.ans, u * .42)); else ptS(sp, "now", F, [M.x, y], { h:prT([M.x, y]), c:COL.ans, r:u * .42, fs:u * 1.12, off:[1, R.m > 0 ? 1 : -1] }); }
    sp.push(hdlS("mk", [X, D.ay], CX, u * .52)); const t1 = `[t]~x~ = ${vs(M.x, 4)}[/]`; if(!put) sp.push(txS("mkt", X, D.ay - u * 1.1, t1, { fs:u * 1.1, own:true, pri:9, z:4 })); G.H1 = { F, x:X, y:D.ay, ax:1 };
  }
  /* Explore: the frame is the one we are going to, on the way from the last one */
  function camW(b, R, c){ return c.w ? W0of(b, R) : evC(b, W0of(b, R), c.xa, c.xb, R.m, R.b, lwOf([onL(R.m, R.b, c.xa), onL(R.m, R.b, c.xb)], dpFor(c.xb - c.xa))); }
  const camF = (b, R, L) => { const B = evF(b, camW(b, R, L.cB)); return L.zt >= 1 || !L.cA ? B : evZ(evF(b, camW(b, R, L.cA)), B, L.zt); };
  function pRmLive(sp, b, L){
    const R = S.R, u = G.u, F = camF(b, R, L); if(L.sq){ sqS(sp, F, L, R); return; }
    const p = [L.x, onL(R.m, R.b, L.x)], D = evS(sp, F, { lines:[LN(R, { c:COL.ans, sw:Math.max(3.2, u * .22) })] }); G.HF = F; dropS(sp, "d", F, D, p, { x:vs(p[0], 4), y:vs(p[1], 4) }); if(!inR(D, F, p, 3)) return; sp.push(hdlS("mk", F.P(p), CPT, u * .54)); eqS(sp, F, R); G.H1 = { F, one:F.P(p), slide:1 };
  }
  function sqS(sp, F, L, R){
    const u = G.u, Q = L.sq, A = R.P(Q.a), B = R.P(Q.b), D = evS(sp, F, { lines:[LN(R, { o:.16, sw:u * .5, c:COL.ans, arr:0 })], under:(F, D) => { const a = F.X(Q.a), z = F.X(Q.b), r = (x, w) => w > .5 ? `<rect x="${f1(x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h)}" fill="#475569" opacity=".13"/>` : ""; return r(F.x, a - F.x) + r(z, F.R - z); } }); G.HF = F;
    manyS(sp, "sqh", F, D, Q.H.map(h => R.P(h.x)).filter(p => !same(p[0], Q.a) && !same(p[0], Q.b)), { r:u * .24, o:.5 }); const up = R.m > 0; postS(sp, "sA", F, D, A, { off:[1, up ? 1 : -1], r:u * .48, c:COL.ink }); postS(sp, "sB", F, D, B, { off:[-1, up ? -1 : 1], r:u * .48, c:COL.ink });
  }

  /* ---------------- tab 2 ---------------- */
  const shadeP = (R, up, o) => (F, D) => { const Y = x => clamp(F.Y(R.m * x + R.b), F.y, F.B); const E = [F.x0, F.x1].concat(R.m ? [(F.y0 - R.b) / R.m, (F.y1 - R.b) / R.m].filter(x => x > F.x0 && x < F.x1) : []).sort((a, z) => a - z), e = up ? F.y : F.B; return `<polygon points="${f1(F.x)},${f1(e)} ${E.map(x => `${f1(F.X(x))},${f1(Y(x))}`).join(" ")} ${f1(F.R)},${f1(e)}" fill="${up ? "#f59e0b" : "#0ea5e9"}" opacity="${(o * .2).toFixed(3)}"/>`; };
  function pOn(sp, k, b){
    const R = S.R, u = G.u, L = liveAt(k); if(L) return pTest(sp, b, L); const F0 = evF(b, W0of(b, R)), p = R.p; let F = F0; const c = R.near ? pg(k, "close", 0, .8) * (1 - pg(k, "side", 0, .7)) : 0;
    if(c > 0){ const wx = R.xr[1] - R.xr[0], hh = Math.abs(R.d) * 2.6 / ((R.yr[1] - R.yr[0]) / wx); F = evZ(F0, closeF(b, R, p[0] - hh / 2, p[0] + hh / 2, (p[1] + R.yl) / 2), c); }
    const sd = G.card ? 0 : rv(k, "side"), D = evS(sp, F, { lines:[LN(R, { sw:c > .5 ? u * .26 : null })], under:sd > 0 ? shadeP(R, R.sd > 0, sd) : null }), on = rv(k, "on"), say = rv(k, "say"), known = !G.card && k >= IDX.say, C = on > .5 && !R.d ? COL.ans : CPT;
    ptS(sp, "P", F, p, { h:"P" + (known ? prT(p) : ""), c:C, r:u * .38, fs:u * 1.2, off:[R.sd * (R.m > 0 ? -1 : 1), -R.sd] }); if(G.card) return; if(k >= IDX.say) eqS(sp, F, R, { o:1 });
    if(isS(k, "say") && say > 0) dropS(sp, "d", F, D, [p[0], R.yl], { px:say, py:say, x:vs(p[0], 4), y:vs(R.yl, 4) });
    if(R.d && (isS(k, "on") && on > 0 || isS(k, "close"))) gapS(sp, "gap", F, D, p[0], R.yl, p[1], CPT, Math.abs(F.Y(R.yl) - F.Y(p[1])) > u * 1.4 ? vs(Math.abs(R.d), 4) : "", { t:isS(k, "on") ? on : 1 });
    if(sd > 0 && isS(k, "side")){ const n = [], x0 = Math.ceil(F.x0 * 2), x1 = Math.floor(F.x1 * 2); for(let i = x0; i <= x1; i++) for(let j = Math.ceil(F.y0); j <= F.y1; j++){ const e = j - R.y(i / 2); if((i * 7 + j * 5) % 11 === 0 && e * R.sd > .4) n.push([i / 2, j]); } manyS(sp, "ups", F, D, n, { t:sd, r:u * .22, c:R.sd > 0 ? "#b45309" : "#0369a1", o:.8 }); }
  }
  function pFo(sp, k, b){
    const R = S.R, u = G.u, L = liveAt(k); if(L) return pTest(sp, b, L); const F0 = evF(b, W0of(b, R)); let F = F0; const z = G.card ? 0 : pg(k, "see", .3, .85), X = R.far.p;
    if(z > 0){ const xr = X[0] > 0 ? [R.xr[0], X[0] * 1.1] : [X[0] * 1.1, R.xr[1]], Y = yrOf(R.m, R.b, xr), yr = [Math.min(Y[0], X[1] * (X[1] < 0 ? 1.08 : 1)), Math.max(Y[1], X[1] * (X[1] > 0 ? 1.08 : 1))]; F = evZ(F0, evF(b, evW(b, xr, yr, lwOf(yr, 0))), z); }
    const D = evS(sp, F, { lines:[LN(R)] }); if(G.card) return; eqS(sp, F, R, { o:1 }); if(k < IDX.see) return; R.P4.forEach((w, i) => { const o = w === R.far ? seg(z, .7, 1) : isS(k, "see") ? seg(G.e, .04 + i * .05, .14 + i * .05) : 1; if(o <= 0 || !inR(D, F, w.p, 4)) return; const crowd = z > .5 && w !== R.far; ptS(sp, "p" + i, F, w.p, { h:w.n + (crowd ? "" : prT(w.p)), c:w.ok ? COL.ans : "#e11d48", r:u * lerp(.4, .32, z), fs:u * 1.05, off:[w.p[0] > (F.x0 + F.x1) / 2 ? -1 : 1, w.p[1] > R.y(w.p[0]) ? -1 : 1], o }); });
  }
  const FANC = ["#b45309", "#1d4ed8", "#be185d", "#0f766e", "#6d28d9"];
  function pWl(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pTest(sp, b, L); const F = evF(b, W0of(b, R)), a = G.card ? 0 : rv(k, "wl"), o = G.card ? 0 : rv(k, "oth"), LS = []; if(a > 0){ if(o < 1) q.W.forEach((z, i) => LS.push({ m:z[0], b:z[1], c:"#94a3b8", sw:2.4, dash:"8 6", o:a * (1 - o) * .8 })); LS.push(LN(R, { c:COL.ans, o:a })); } if(o > 0) R.fan.forEach((z, i) => LS.push({ m:z.m, b:z.b, c:FANC[i], sw:2.6, o:.8 * seg(o, i * .16, i * .16 + .3) }));
    evS(sp, F, { lines:LS }); ptS(sp, "P", F, R.p, { h:"P" + prT(R.p), c:a > .5 ? COL.ans : CPT, r:u * .44, fs:u * 1.2, off:[1, R.m > 0 ? 1 : -1] }); if(a > .5 && o < .5) eqS(sp, F, R, { o:a });
  }
  /* Explore: a point to test, or a line to find */
  function pTest(sp, b, L){
    const R0 = S.R, u = G.u; if(L.hid) return hidS(sp, b, L); const F = evF(b, W0of(b, R0)), p = [L.x, L.y], d = r6(L.y - R0.y(L.x)), ok = same(d, 0), D = evS(sp, F, { lines:L.ln ? [LN(R0)] : [], under:L.sh ? (F, D) => shadeP(R0, true, 1)(F, D) + shadeP(R0, false, 1)(F, D) : null });
    dropS(sp, "d", F, D, p, { x:vs(p[0]), y:vs(p[1]) }); if(L.ln && !ok) gapS(sp, "gap", F, D, p[0], R0.y(p[0]), p[1], CPT, Math.abs(F.sy * d) > u * 1.5 ? vs(Math.abs(d)) : ""); sp.push(hdlS("mk", F.P(p), ok ? COL.ans : CPT, u * .54)); if(L.ln) eqS(sp, F, R0); G.H1 = { F, one:F.P(p), free:1 };
  }
  function hidS(sp, b, L){
    const H = L.hid, u = G.u, R = H.R, F = evF(b, W0of(b, R)), show = H.won || H.up, LS = []; if(H.gs) LS.push({ m:H.gm, b:H.gb, c:"#be185d", sw:Math.max(2.6, u * .17), dash:"9 6", o:H.won ? 0 : .9 }); if(show) LS.push(LN(R, { c:COL.ans })); const D = evS(sp, F, { lines:LS });
    H.T.forEach((t, i) => { const P = F.P(t.p), c = t.r === 0 ? COL.ans : t.r > 0 ? "#b45309" : "#0369a1", hot = H.bad === i, r = Math.max(6, u * .36); if(hot) sp.push(rawS("hot", `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r * 2.2)}" fill="none" stroke="#e11d48" stroke-width="3"/>`, { z:3 })); sp.push(dotS("t" + i, P, c, r, { z:4 })); if(t.r){ const s = t.r > 0 ? 1 : -1, g = r * .95; sp.push(rawS("ta" + i, `<path d="M${f1(P[0])} ${f1(P[1] + s * r)}V${f1(P[1] + s * (r + u * .75))}" stroke="${c}" stroke-width="${f1(u * .17)}"/><path d="M${f1(P[0])} ${f1(P[1] + s * (r + u * 1.25))}l${f1(-g * .8)} ${f1(-s * u * .6)}h${f1(g * 1.6)}Z" fill="${c}"/>`, { z:3 })); } });
    if(H.won) eqS(sp, F, R); G.H1 = { F, tap:1 };
  }

  /* ---------------- tab 3 ---------------- */
  function pBk(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), F = evF(b, W0of(b, R)); if(L) return pBkLive(sp, F, L);
    const D = evS(sp, F, { lines:[LN(R)] }); if(G.card) return; eqS(sp, F, R); const s = R.s, P = [s, q.c], w = rv(k, "whr"), g = rv(k, "go"), sm = rv(k, "same"), t = k >= IDX.go ? (isS(k, "go") ? .5 * pg(k, "go", .05, .75) : .5) + .5 * g : 0, o1 = 1 - .7 * sm;
    if(w > 0) chipA(sp, "cy", F, D, 1, q.c, vs(q.c, 4), { at:P, o:w * o1 }); if(t > 0){ wayS(sp, "w", F, D, P, t, { o:o1 }); sp.push(dotS("m", F.P(P), CPT, u * .4, { o:seg(t, .42, .5) * o1, z:4 })); } if(g > .7) chipA(sp, "cx", F, D, 0, s, R.ex ? vs(R.ro, 4) : IDX.ex != null && k > IDX.ex ? ratT(rat(Math.round(s * 3), 3)) : vs(R.ro), { at:P, o:seg(g, .7, 1) * o1 });
    if(sm > 0){ const p = [R.s2, q.c2]; chipA(sp, "cy2", F, D, 1, q.c2, vs(q.c2, 4), { at:p, o:seg(sm, 0, .2) }); wayS(sp, "w2", F, D, p, sm); sp.push(dotS("m2", F.P(p), COL.ans, u * .42, { o:seg(sm, .45, .5), z:4 })); chipA(sp, "cx2", F, D, 0, p[0], vs(p[0], 4), { at:p, o:seg(sm, .85, 1) }); }
  }
  const solX = c => (c - S.R.b) / S.R.m, shX = (v, d) => isInt(r6(v * 100)) ? vs(v) : vs(v, d || 1);
  function pBkLive(sp, F, L){
    const R = S.R, u = G.u, c = L.c, s = solX(c), P = [s, c], D = evS(sp, F, { lines:[LN(R)] }); eqS(sp, F, R); const hid = L.hide; wayS(sp, "w", F, D, P, hid ? .5 : 1, { back:L.fw && !hid }); sp.push(dotS("m", F.P(P), COL.ans, u * .36, { z:4 })); if(!hid) chipA(sp, "cx", F, D, 0, s, shX(s), { at:P }); chipA(sp, "cy", F, D, 1, c, vs(c), { at:P });
    const h = L.fw && !hid ? [F.X(s), D.ay] : [D.ax, F.Y(c)]; sp.push(hdlS("mk", L.fw && !hid ? F.P(P) : F.P(P), CPT, u * .52)); G.H1 = { F, one:F.P(P), lev:1 }; void h;
  }

  /* ---------------- tab 4 ---------------- */
  /* the graph of a situation. sh: 0 only the whole numbers, 1 what it really is */
  function dlS(sp, b, R, o){
    o = o || {}; const D_ = R.D, u = G.u, fs = clamp(u * .9, 11, 20), tt = fs * 1.55, bx = { x:b.x, y:b.y + tt, w:b.w, h:b.h - 2 * tt }, W = evW(bx, R.xr, R.yr, lwOf(R.yr, 0)), F = evF(bx, W), dot = !!D_.S.dot, sh = o.sh || 0, e = D_.x1 != null ? D_.x1 : 1e9, y = D_.S.y;
    const D = evS(sp, F, { names:false, lines:!dot && sh > 0 ? [{ m:R.m, b:R.b, x0:D_.x0, x1:e, c:COL.ans, t:sh, sw:Math.max(3.4, u * .24) }] : dot && o.join ? [{ m:R.m, b:R.b, x0:D_.x0, x1:e, c:"#cbd5e1", dash:"3 7", sw:2.4 }] : [] });
    capS(sp, "ty", b.x + 2, b.y + fs, cap(y.n) + (y.$ ? " ($)" : y.s ? ` (${y.s})` : ""), { fs, c:CY, a:"start" }); capS(sp, "tx", b.x + b.w - 2, b.y + b.h - fs * .35, cap(D_.S.x.n), { fs, c:CX, a:"end" });
    if(o.dots !== false) manyS(sp, "dots", F, D, R.xs.map(x => [x, onL(R.m, R.b, x)]), { t:o.t, r:u * .36, c:dot || sh < .5 ? COL.ans : COL.ans });
    return { F, D };
  }
  function pSt(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), D_ = R.D; if(L){ const Z = L.t; dlS(sp, b, Z, { sh:L.pick ? 1 : 0 }); endS(sp, b, Z, L.pick ? 1 : 0); return; }
    if(G.card){ dlS(sp, b, R, { sh:0 }); return; } const sh = rv(k, "dl"), { F, D } = dlS(sp, b, R, { sh, t:isS(k, "half") ? pg(k, "half", 0, .8) : 1 }), dot = D_.S.dot, x = 2.5, p = [x, R.m * x + R.b];
    if(isS(k, "half") || isS(k, "dl")){ const X = F.X(x), v = isS(k, "dl") ? 1 : rv(k, "half"), P = F.P(p); sp.push(lnS("hx", [X, F.y + 4], [X, D.ay], CPT, { sw:u * .13, dash:"6 5", o:.8 * (1 - (isS(k, "dl") ? sh : 0)), z:1 })); chipA(sp, "hc", F, D, 0, x, "2.5", { at:p }); if(v > 0 && !(isS(k, "dl") && sh > .9)) sp.push(dot ? rawS("hm", `<path d="M${f1(P[0] - u * .4)} ${f1(P[1] - u * .4)}l${f1(u * .8)} ${f1(u * .8)}M${f1(P[0] + u * .4)} ${f1(P[1] - u * .4)}l${f1(-u * .8)} ${f1(u * .8)}" stroke="#e11d48" stroke-width="${f1(u * .24)}" stroke-linecap="round"/>`, { z:3, o:v }) : dotS("hm", P, CPT, u * .42, { o:v, z:3 })); }
    endS(sp, b, R, k >= IDX.end ? rv(k, "end") : 0, F, D); if(isS(k, "use")){ const g = rv(k, "use"), c = q.u.c, s = (c - R.b) / R.m, P = [s, c], t = .5 * pg(k, "use", .1, .8) + .5 * g; chipA(sp, "cy", F, D, 1, c, vs(c), { at:P, o:pg(k, "use", 0, .1) }); if(q.u.r && g > 0){ const Pn = [q.u.x, onL(R.m, R.b, q.u.x)]; wayS(sp, "w", F, D, P, .5, { o:.5 }); sp.push(dotS("m", F.P(Pn), CPT, u * .5, { z:4, o:g })); dropS(sp, "ud", F, D, Pn, { px:g, py:g, x:vs(q.u.x), y:Math.abs(F.Y(Pn[1]) - F.Y(c)) > D.fs * 1.5 ? vs(Pn[1]) : "" }); } else { wayS(sp, "w", F, D, P, t); if(g > .7) chipA(sp, "cx", F, D, 0, s, vs(s, 4), { at:P, o:seg(g, .7, 1) }); if(g > 0) sp.push(dotS("m", F.P(P), CPT, u * .46, { z:4, o:g })); } }
  }
  /* where it stops, or that it goes on */
  function endS(sp, b, R, t, F, D){
    if(t <= .02 || !F) return; const D_ = R.D, u = G.u, e = D_.x1; if(e == null){ const x = R.last, P = F.P([x, onL(R.m, R.b, x)]), d = unit2(F.P([x - 1, onL(R.m, R.b, x - 1)]), P), a = [P[0] + d[0] * u * .9, P[1] + d[1] * u * .9], L = Math.min(u * 2.2, (F.R - a[0]) / Math.max(.2, d[0]) - 4, (a[1] - F.y) / Math.max(.05, -d[1]) - 4); if(L > u * .6) sp.push(rawS("go", `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(a[0] + d[0] * L)} ${f1(a[1] + d[1] * L)}" stroke="${CPT}" stroke-width="${f1(u * .2)}" stroke-dasharray="4 5"/><path d="M${f1(a[0] + d[0] * L)} ${f1(a[1] + d[1] * L)}l${f1(-d[0] * u * .7 - d[1] * u * .4)} ${f1(-d[1] * u * .7 + d[0] * u * .4)}l${f1(d[1] * u * .8)} ${f1(-d[0] * u * .8)}Z" fill="${CPT}"/>`, { z:3, o:t })); return; }
    const P = F.P([e, onL(R.m, R.b, e)]); sp.push(rawS("stop", `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(u * .85)}" fill="none" stroke="${CPT}" stroke-width="${f1(u * .2)}"/>`, { z:3, o:t })); chipA(sp, "ce", F, D, 0, e, vs(e), { at:[e, onL(R.m, R.b, e)], o:t });
  }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, big = h => `<div class="num bigQ">${h}</div>`, T = h => `<div class="taskL">${h}</div>`;
    if(K === "rm") return { t:"Room for one more?", s:"A line, very close and very far", slot:big(lnH(q.m, q.b)), note:"How many points are there between two of its points?" };
    if(K === "on") return { t:"On it or off it?", s:"Look first, then work it out", slot:`${T(`This is the line ${lnH(q.m, q.b)}. Is P on it?`)}`, fig:cardFig(420, 290, 13) };
    if(K === "fo") return { t:"On it or off it?", s:"Two of these are on the line, and two aren’t", slot:big(lnH(q.m, q.b)) + `<div class="num bigQ two2" style="font-size:.8em">${R.P4.map(z => `<span class="nw">${z.n}${prH(z.p)}</span>`).join("")}</div>` };
    if(K === "wl") return { t:"On it or off it?", s:"One point, and four lines", slot:big(`P${prH(R.p)}`) + `<div class="num bigQ two2" style="font-size:.8em">${shufBy(q, [[q.m, q.b], ...q.W], "wl").map(z => lnH(z[0], z[1])).join("")}</div>` };
    if(K === "bk") return { t:"Read it backwards", s:`Solve it with the graph of ${lnH(q.m, q.b)}`, slot:big(eqC(q.m, q.b, q.c)), fig:cardFig(400, 262, 13) };
    return { t:R.D.S.t, s:"Dots, or a line?", slot:T(R.D.S.say(R.m, R.b, R.D.z)), note:R.D.own ? lnH(R.m, R.b) : `${lnH(R.m, R.b)}, where ${xI} is the ${dlN(R.D.S, 0)} and ${yI} is the ${dlN(R.D.S, 1)}.` };
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  const TEAM = { n:[0, 0], turn:0, on:false }, TN = ["Blue", "Orange"];
  const teamR = (now, n) => `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${now === i ? " now" : ""}">${TN[i]}<b>${(n || TEAM.n)[i]}</b></span>`).join("")}</div>`;
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind; if(K === "rm") return { x:R.xr[0] < 0 ? 0 : 1, pts:[], dr:1, z:0, cA:null, cB:{ w:1 }, zt:1, ch:null, sq:null };
    if(K === "on" || K === "fo" || K === "wl"){ const p = R.p || R.P4.find(z => !z.off).p; return { sel:[null, null, null, null], chk:false, x:clamp(Math.round(p[0] * 2) / 2, ...R.xr), y:clamp(Math.round(p[1] * 2) / 2, Math.ceil(R.yr[0]), Math.floor(R.yr[1])), ln:true, sh:false, ch:null, hid:null }; }
    if(K === "bk") return { c:q.c, fw:false, hide:false, ch:null };
    return { t:storyT(), pick:null, str:0, best:0, n:0 };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }

  /* ---- tab 1 ---- */
  const xSt = () => 10 * Math.max(1, 1);
  function goals1(L){ const w = L.pts.filter(isInt).length, g = [["Three with whole numbers", w >= 3], [`One where ${xI} isn’t a whole number`, L.pts.some(x => !isInt(x))]]; if(S.R.xr[0] < 0) g.push([`One where ${xI} is less than zero`, L.pts.some(x => x < 0)]); return g; }
  const mvR = (act, L, big, sm, lo, hi) => `<div class="mvR${sm < .01 ? " fine" : ""}">${[-big, -sm, sm, big].map(d => chip(act, d, `${d < 0 ? MINUS : "+"}${vs(Math.abs(d), 4)}`, "", d < 0 ? L.x + d < lo - 1e-9 : L.x + d > hi + 1e-9)).join("")}</div>`;
  function oneCard(){
    const L = needLive(), q = S.q, R = S.R, put = L.pts.some(x => same(x, L.x)), g = goals1(L), all = g.every(z => z[1]);
    return `<div class="taskL">Pull the ${cX("x")} along, or use the buttons.</div>${mvR("x1", L, 1, .5, ...R.xr)}<div class="bigP ${subH(q.m, q.b, L.x).replace(/<[^>]+>/g, "").length > 11 ? "xs" : "sm"}">${subH(q.m, q.b, L.x)} = ${put ? cY(vs(R.y(L.x), 4)) : "?"}</div><div class="ovBtns">${chip("put", 1, put ? "It is on the board" : "Put its point in", put ? "" : " go", put)}${chip("clr", 1, "Clear", "", !L.pts.length)}</div><ul class="cks">${g.map(z => `<li class="${z[1] ? "y" : ""}"><span>${z[0]}</span></li>`).join("")}</ul>${all ? `<div class="tryL">What do you notice?</div>` : ""}`;
  }
  const ZL = [-2, -1, 0, 1, 2], stOf = z => r6(Math.pow(10, -z - 1)), XMAX = 900;
  /* the part of the line on the board for the size z, with x in it */
  function camAt(z, x){ const [a, b] = S.R.xr, w = (b - a) * Math.pow(10, -z); if(z === 0 && x >= a - 1e-9 && x <= b + 1e-9) return { w:1 }; const g = w * .1, c = z < 0 ? Math.abs(x) < w * .42 ? 0 : x : Math.floor(x / g) * g + g / 2; return { xa:c - w * .5, xb:c + w * .5 }; }
  function camGo(to, dur){ const L = needLive(); L.cA = L.zt >= 1 || !L.cA ? L.cB : L.cB; L.cB = to; L.zt = 0; REST.clear(); goLive({ zt:1 }, dur || 1300, () => { REST.clear(); }); }
  const camSpan = L => L.cB.w ? S.R.xr : [L.cB.xa, L.cB.xb];
  function rmCard(){
    const L = needLive(), R = S.R, z = L.z, s = stOf(z), c = L.ch, done = okCh(c, L), p = R.P(L.x);
    return `${segB([["pt", "Move a point"], ["sq", "Squeeze"]], "pt")}<div class="bigP${z > 1 ? " sm" : ""}">${prH(p)}</div>${mvR("mvx", L, r6(10 * s), s, -XMAX, XMAX)}<div class="ovBtns two">${chip("zin", 1, "Closer in", "", z >= 2)}${chip("zin", -1, "Further out", "", z <= -2)}</div>${chalB(L, c && c.h, done)}`;
  }
  const segB = (A, on) => `<div class="segB" role="group">${A.map(([v, t]) => `<button type="button" data-act="mode" data-v="${v}" aria-pressed="${v === on}"${v === on ? ` class="on"` : ""}>${t}</button>`).join("")}</div>`;
  function chals1(L){
    const { m, b, P } = S.R, X = L.x, at = v => x => same(x, v), nt = (v, d) => r6(Math.round(v * d) / d), [a, z] = S.R.xr, C = [], t = nt(rnd(a * 10 + 3, z * 10 - 3) / 10, 10), h = r6(rnd(a * 100 + 30, z * 100 - 30) / 100), Y = c => (c - b) / m;
    C.push(() => { const x = isInt(t) ? t + .3 : t; return { h:`Find the point where ${xe(r6(x))}.`, ok:at(r6(x)) }; }, () => { const x = isInt(r6(h * 10)) ? r6(h + .04) : h; return { h:`Find the point where ${xe(x)}.`, ok:at(x) }; }, () => { const x = P(isInt(t) ? t + .4 : t), n = P(x[0] + .1); return { h:`Find a point between ${prH(x)} and ${prH(n)}.`, ok:v => v > x[0] + 1e-9 && v < n[0] - 1e-9 }; });
    C.push(() => { const c = pick([50, 100, 200]) * (m < 0 && a >= 0 ? -1 : hf() < .5 ? 1 : a < 0 ? -1 : 1); return { h:`Find a point where ${yI} is ${c > 0 ? "more" : "less"} than ${N(c)}.`, ok:v => c > 0 ? onL(m, b, v) > c : onL(m, b, v) < c }; }, () => { const v = r6(Y(rnd(...S.R.yr.map(Math.round)))); return isInt(r6(v * 100)) && !isInt(v) && v > a && v < z ? { h:`Find the point where ${ye(onL(m, b, v))}.`, ok:at(v) } : null; }, () => { const v = Y(0); return isInt(r6(v * 100)) && v ? { h:`Find the point where the line crosses the ${xI}‑axis.`, ok:at(r6(v)) } : null; }, () => ({ h:`Find a point where ${xI} has three decimal places.`, ok:v => !isInt(r6(v * 100)) })); return C;
  }
  /* Squeeze: a point between the posts; then one post moves in to it, and there is less room */
  const SQN = 8;
  function sqNew(){ const L = needLive(), R = S.R; TEAM.turn = 0; L.sq = { a:S.q.a, b:S.q.a + 1, H:[], n:[0, 0], k:0, cells:["", ""], cur:0, msg:"", over:false, miss:0 }; sqCam(1200); }
  function sqCam(d){ const Q = S.live.sq, w = Q.b - Q.a; camGo({ xa:Q.a - w * .16, xb:Q.b + w * .16 }, d); }
  function sqCheck(){
    const L = S.live, Q = L.sq, R = S.R, V = Q.cells.map(c => c === "" || c === "-" || c === "." || c === "-." ? null : +c); if(Q.over || S.go) return; if(V[0] == null || V[1] == null){ Q.cur = V[0] == null ? 0 : 1; Q.msg = ["ask", V[0] == null ? "Type a number for x first." : "Now the number for y."]; return; }
    const x = r6(V[0]), y = r6(V[1]), nx = TEAM.on ? ` ${TN[1 - TEAM.turn]}, your turn.` : ""; let bad = ""; if(!(x > Q.a + 1e-9 && x < Q.b - 1e-9)){ bad = `${N(x)} isn’t between ${N(Q.a)} and ${N(Q.b)}.`; Q.cur = 0; } else if(!same(y, R.y(x))){ bad = `When ${xe(x)}, ${calc(R.m, R.b, x)}, not ${N(y)}.`; Q.cur = 1; }
    Q.k++; const me = TEAM.turn; if(TEAM.on) TEAM.turn = 1 - TEAM.turn; if(bad){ Q.miss++; Q.msg = ["ask", bad + nx]; if(TEAM.on){ Q.cells = ["", ""]; Q.cur = 0; } sqEnd(Q); return; }
    Q.n[TEAM.on ? me : 0]++; Q.H.push({ x, y, by:me }); const l = x - Q.a, r = Q.b - x; if(l < r - 1e-9 || same(l, r) && hf() < .5) Q.b = x; else Q.a = x; Q.cells = ["", ""]; Q.cur = 0; Q.msg = ["good", `Yes: ${prH([x, y])}. Now there is less room.${nx}`]; sqEnd(Q); sqCam(1100);
  }
  function sqEnd(Q){ if(Q.b - Q.a < .0015 || Q.k >= SQN) Q.over = true; }
  function sqCard(){
    const L = needLive(), Q = L.sq, R = S.R, seg_ = segB([["pt", "Move a point"], ["sq", "Squeeze"]], "sq"), tr = TEAM.on ? teamR(Q.over ? -1 : TEAM.turn, Q.n) : ""; if(Q.over){ const n = Q.H.length, w = Q.n[0] === Q.n[1] ? "It is a draw." : `${TN[Q.n[0] > Q.n[1] ? 0 : 1]} wins.`; return `${seg_}${tr}<div class="bigP">${n} ${n === 1 ? "point" : "points"}</div>${vsay(`${TEAM.on ? w + " " : ""}The gap is only ${N(r6(Q.b - Q.a))} wide now. Is there still room for one more?`, "good")}<div class="ovBtns">${chip("sqn", 1, "Play again", " go")}</div>`; }
    const bx = i => `<button type="button" class="cellB${Q.cur === i ? " cur" : ""} ${i ? "y" : "x"}" data-act="cell" data-v="${i}" aria-label="${i ? "y" : "x"}: ${Q.cells[i] || "empty"}">${Q.cells[i] === "" ? "<i>" + (i ? "y" : "x") + "</i>" : Q.cells[i].replace("-", MINUS)}</button>`;
    return `${seg_}${tr}<div class="taskL">A point between ${N(Q.a)} and ${N(Q.b)}: <span class="cntr">${Math.min(SQN, Q.k + 1)} of ${SQN}</span></div><div class="pairB">(${bx(0)},${bx(1)})</div>${kpad()}${Q.msg ? vsay(Q.msg[1], Q.msg[0]) : `<div class="tryL">After each one, the gap gets smaller.</div>`}`;
  }
  const kpad = () => `<div class="kpd">${["7", "8", "9", "del", "4", "5", "6", "neg", "1", "2", "3", "nx", "0", ".", "", "go"].map(k => k === "" ? "<span></span>" : `<button type="button" data-act="key" data-v="${k}"${/^[a-z]{2}/.test(k) ? ` class="wd"` : ""} aria-label="${{ del:"rub out", neg:"minus", nx:"next box", go:"check", ".":"decimal point" }[k] || k}">${{ del:"⌫", neg:MINUS, nx:"Next", go:"Check" }[k] || k}</button>`).join("")}</div>`;
  function keyGo(Q, k){
    const i = Q.cur; let c = Q.cells[i]; if(k === "go"){ if(i === 0 && Q.cells[1] === "" && c !== ""){ Q.cur = 1; return; } sqCheck(); return; } if(k === "nx"){ Q.cur = 1 - i; return; }
    if(k === "del") c = c.slice(0, -1); else if(k === "neg") c = c[0] === "-" ? c.slice(1) : "-" + c; else if(k === "."){ if(!c.includes(".")) c += c === "" || c === "-" ? "0." : "."; } else { const d = c.split(".")[1]; if(d != null ? d.length < 4 : c.replace("-", "").length < 3) c = c === "0" ? k : c === "-0" ? "-" + k : c + k; } Q.cells[i] = c;
  }

  /* ---- tab 2 ---- */
  function tickCard(){
    const L = needLive(), q = S.q, R = S.R, all = L.sel.every(v => v != null), ok = R.P4.map((z, i) => L.sel[i] === z.ok), won = L.chk && ok.every(Boolean), bad = L.chk ? ok.findIndex(v => !v) : -1;
    return `<div class="stm">${lnH(q.m, q.b)}</div><table class="tkT">${R.P4.map((z, i) => `<tr class="${L.chk ? ok[i] ? "ok" : "no" : ""}"><td class="nw">${z.n}${prH(z.p)}</td><td>${[[1, "On"], [0, "Off"]].map(([v, t]) => `<button type="button" class="ovChip${L.sel[i] != null && L.sel[i] === !!v ? " on" : ""}" data-act="tk" data-v="${i}${v}" aria-pressed="${L.sel[i] === !!v}">${t}</button>`).join("")}</td></tr>`).join("")}</table><div class="ovBtns">${chip("chk", 1, "Check", " go", !all)}</div>${won ? vsay("Yes: all four.", "good") : bad >= 0 ? vsay(`Look again at ${R.P4[bad].n}. Put ${N(R.P4[bad].p[0])} into the equation.`, "ask") : ""}`;
  }
  function testCard(){
    const L = needLive(), R = S.R, x = L.x, y = L.y, v = R.y(x), ok = same(v, y), c = L.ch, done = okCh(c, L);
    return `${segB([["tst", "Test a point"], ["hid", "The hidden line"]], "tst")}<div class="stm">${lnH(R.m, R.b)}</div><div class="stm s2"><b class="cY">${vs(y)}</b> ${ok ? "=" : "≠"} ${subH(R.m, R.b, x)}</div>${vsay(ok ? "True, so it is on the line." : `Not true: it gives ${N(v)}. The point is ${N(Math.abs(r6(y - v)))} ${y > v ? "above" : "below"} the line.`, ok ? "good" : "ask")}<div class="ovBtns">${tog("ln", L.ln, "Show the line")}${tog("sh", L.sh, "Colour above and below")}</div>${chalB(L, c && c.h, done)}`;
  }
  function chals2(L){
    const R = S.R, { m, b } = R, [x0, x1] = R.xr, [y0, y1] = [Math.ceil(R.yr[0]), Math.floor(R.yr[1])], C = [], V = []; for(let x = x0 * 2; x <= x1 * 2; x++){ const y = R.y(x / 2); if(isInt(r6(y * 2)) && y >= y0 && y <= y1) V.push([x / 2, y]); } const on = (x, y) => same(R.y(x), y), p = pick(V), h = pick(V.filter(z => !isInt(z[0])).concat([p]));
    C.push(() => ({ h:`Put it on the line, where ${xe(h[0])}.`, ok:(x, y) => on(x, y) && same(x, h[0]) }), () => ({ h:`Put it on the line, where ${ye(p[1])}.`, ok:(x, y) => on(x, y) && same(y, p[1]) }), () => { const d = pick([1, 2, 3]) * sgn(), z = V.filter(w => w[1] + d <= y1 && w[1] + d >= y0); if(!z.length) return null; return { h:`Put it exactly ${N(Math.abs(d))} ${d > 0 ? "above" : "below"} the line.`, ok:(x, y) => same(y - R.y(x), d) }; }, () => { const z = V.find(w => same(w[1], 0)); return z ? { h:`Put it on the line and on the ${xI}‑axis.`, ok:(x, y) => on(x, y) && same(y, 0) } : null; }, () => { const z = V.find(w => same(w[0], w[1])); return z ? { h:"Put it on the line, where the two numbers are the same.", ok:(x, y) => on(x, y) && same(x, y) } : null; }, () => ({ h:`Put it on the line, where ${xI} isn’t a whole number.`, ok:(x, y) => on(x, y) && !isInt(x) }));
    if(x0 < 0) C.push(() => V.some(w => w[0] < 0 && w[1] < 0) ? { h:"Put it on the line, where both numbers are less than zero.", ok:(x, y) => on(x, y) && x < 0 && y < 0 } : null); return C;
  }
  /* the hidden line: tap a point, and the board says if it is on it, above it or below it */
  function hidNew(){ const L = needLive(), l = LEVS.includes(S.q.l) ? S.q.l : "mild"; let Z; do Z = lin2(l); while(L.hid && Z.m === L.hid.R.m && Z.b === L.hid.R.b); const { m, b, xr } = Z; TEAM.turn = 0; L.hid = { R:{ m, b, xr, yr:l === "sweet" ? [0, 20] : l === "mild" ? [0, 16] : [-12, 12] }, T:[], gs:false, gm:l === "sweet" ? 1 : 1, gb:l === "sweet" || l === "mild" ? 3 : 0, msg:"", won:null, bad:-1, tries:0, l }; }
  function hidTap(p){ const H = S.live.hid; if(H.won) return; const x = Math.round(p[0]), y = Math.round(p[1]); if(H.T.some(t => t.p[0] === x && t.p[1] === y)) return; const d = y - onL(H.R.m, H.R.b, x), r = Math.sign(d); H.T.push({ p:[x, y], r, by:TEAM.turn }); H.bad = -1; H.msg = [r ? "ask" : "good", `${PT([x, y])} is ${r > 0 ? "above the line. Go down to find it." : r < 0 ? "below the line. Go up to find it." : "on the line."}`]; if(TEAM.on) TEAM.turn = 1 - TEAM.turn; }
  function hidGuess(){
    const H = S.live.hid; if(!H.gs) return; H.tries++; if(H.gm === H.R.m && H.gb === H.R.b){ H.won = true; H.by = TEAM.turn; H.bad = -1; if(TEAM.on) TEAM.n[TEAM.turn]++; return; }
    const i = H.T.findIndex(t => Math.sign(r6(t.p[1] - onL(H.gm, H.gb, t.p[0]))) !== t.r), t = H.T[i], W = r => r > 0 ? "above" : r < 0 ? "below" : "on"; H.bad = i; H.msg = ["ask", (t ? `${PT(t.p)} is ${W(t.r)} the hidden line, but it is ${W(Math.sign(r6(t.p[1] - onL(H.gm, H.gb, t.p[0]))))} yours.` : "That fits every clue so far, but it isn’t the one. Tap another point.")]; if(TEAM.on) TEAM.turn = 1 - TEAM.turn;
  }
  function hidCard(){
    const H = needLive().hid, n = H.T.length, s = segB([["tst", "Test a point"], ["hid", "The hidden line"]], "hid"), tr = TEAM.on ? teamR(H.won ? -1 : TEAM.turn) : ""; if(H.won) return `${s}${tr}<div class="bigP sm">${lnH(H.R.m, H.R.b)}</div>${vsay(`${TEAM.on ? `${TN[H.by]} found it` : "Found"} with ${n} ${n === 1 ? "point" : "points"}. ${n > 2 ? "Two points on the line are enough. How could you find them faster?" : "That is as few as it can be."}`, "good")}<div class="ovBtns">${chip("hidn", 1, "Hide another one", " go")}</div>`; const q1 = H.l === "sweet" || H.l === "mild", M = H.l === "sweet" ? [1, 3] : [-3, 3], B = q1 ? [0, H.l === "sweet" ? 5 : 15] : [-5, 5];
    return `${s}${tr}<div class="taskL">Tap a point. Is it on the line, above it or below it?</div>${H.msg ? vsay(H.msg[1], H.msg[0]) : ""}<div class="tryL">Then say what the line is:</div><div class="bigP sm">${H.gs ? lnH(H.gm, H.gb) : `${yI} = ?`}</div>${stepr("hm", `Times ${cX("x")}`, vs(H.gm), H.gm <= M[0], H.gm >= M[1])}${stepr("hb", "Start", vs(H.gb), H.gb <= B[0], H.gb >= B[1])}<div class="ovBtns">${chip("hg", 1, "Is it this one?", " go", !H.gs)}</div>`;
  }

  /* ---- tab 3 ---- */
  const cSt = () => { const R = S.R, h = R.yr[1] - R.yr[0]; return Math.abs(R.m) >= 3 || h > 26 ? 1 : .5; }, cR = () => { const R = S.R, z = cSt(); return [Math.ceil(R.yr[0] / z) * z, Math.floor(R.yr[1] / z) * z]; };
  function bkCard(){
    const L = needLive(), R = S.R, s = solX(L.c), [lo, hi] = cR(), z = cSt(), c = L.ch, done = okCh(c, L), ex = isInt(r6(s * 100));
    return `${segB([["bw", "Backwards"], ["fw", "Forwards"]], L.fw ? "fw" : "bw")}<div class="stm">${L.fw ? `${subH(R.m, R.b, r6(ex ? s : Math.round(s * 10) / 10))}<wbr> ${ex ? "=" : "≈"} ${L.hide ? "?" : cY(vs(L.c))}` : eqC(R.m, R.b, L.c)}</div><div class="bigP sm">${L.fw ? "" : L.hide ? `${xI} = ?` : `${xI} ${ex ? "=" : "≈"} ${cX(shX(s))}`}</div>${stepr("cc", L.fw ? "Move it" : "Number", vs(L.c), L.c <= lo, L.c >= hi)}<div class="ovBtns">${tog("hide", L.hide, "Hide the answer")}</div>${chalB(L, c && c.h, done)}`;
  }
  function chals3(L){
    const R = S.R, [lo, hi] = cR(), z = cSt(), C = [], V = []; for(let c = lo; c <= hi + 1e-9; c = r6(c + z)) V.push([c, solX(c)]); const at = v => c => same(c, v), nw = V.filter(v => isInt(r6(v[1] * 2))), p = pick(nw), g = pick(nw);
    C.push(() => ({ h:`Solve ${eqC(R.m, R.b, p[0])}.`, ok:at(p[0]) }), () => ({ h:`Make an equation with the answer ${xe(r6(g[1]))}.`, ok:at(g[0]) }), () => { const n = V.find(v => same(v[0], 0)); return n ? { h:`Solve ${eqC(R.m, R.b, 0)}.`, ok:at(0) } : null; }, () => V.some(v => !isInt(r6(v[1]))) ? { h:"Make an equation whose answer isn’t a whole number.", ok:c => !isInt(r6(solX(c))) } : null, () => V.some(v => same(v[0], v[1])) ? { h:"Make an equation where the answer is the same as the number.", ok:c => same(c, solX(c)) } : null); if(R.xr[0] < 0) C.push(() => ({ h:"Make an equation whose answer is less than zero.", ok:c => solX(c) < -1e-9 }), () => V.some(v => v[0] < 0 && v[1] > 1e-9) ? { h:"Make an equation where the number is negative, but the answer isn’t.", ok:c => c < 0 && solX(c) > 1e-9 } : null); return C;
  }

  /* ---- tab 4 ---- */
  function storyT(){ const l = LEVS.includes(S.q.l) ? S.q.l : "mild", was = S.live && S.live.t ? S.live.t.D.id : S.q.id; let q; for(let i = 0; i < 30; i++){ q = mk4(l === "sweet" && hf() < .5 ? "mild" : l); if(q.id !== was && !(S.live && S.live.last || []).includes(q.id)) break; } if(S.live) S.live.last = [q.id].concat(S.live.last || []).slice(0, 5); const D = dlOf(q.id, q.i); return Object.assign({ D, m:D.m, b:D.b }, dlRow(D)); }
  function dlCard(){
    const L = needLive(), D = L.t.D, S_ = D.S, dot = !!S_.dot, ok = L.pick && (L.pick === "dot") === dot, top = TEAM.on ? teamR(L.pick ? -1 : TEAM.turn) : `<div class="strk"><span>in a row</span><b>${L.str}</b><span>best ${L.best}</span></div>`;
    return `${top}<div class="taskL stoT">${S_.say(D.m, D.b, D.z)}</div><div class="ovBtns two">${chip("who", "dot", "Dots", L.pick ? dot ? " ok" : L.pick === "dot" ? " no" : "" : "", !!L.pick)}${chip("who", "lin", "A line", L.pick ? !dot ? " ok" : L.pick === "lin" ? " no" : "" : "", !!L.pick)}</div>${L.pick ? `${vsay(`${ok ? "Yes: " : ""}${dot ? "dots" : "a line"}. ${S_.half}`.replace(/^([a-z])/, c => c.toUpperCase()), ok ? "good" : "ask")}<div class="ovBtns">${chip("nxt", 1, "Next one", " go")}</div>` : `<div class="tryL">Does ${xe(2.5)} mean anything?</div>`}`;
  }

  const okCh = (c, L) => !!(c && (S.q.tab === 1 ? c.ok(L.x) : S.q.tab === 2 ? c.ok(L.x, L.y) : c.ok(L.c)));
  function newChal(L){ for(let i = 0; i < 80; i++){ const c = pick(({ 1:chals1, 2:chals2, 3:chals3 })[S.q.tab](L))(); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  function liveCard(){ const L = needLive(), t = S.q.tab; return t === 1 ? L.sq ? sqCard() : rmCard() : t === 2 ? L.hid ? hidCard() : testCard() : t === 3 ? bkCard() : dlCard(); }

  /* ---------------- hands on the board ---------------- */
  const inF = (F, p) => p[0] > F.x - 6 && p[0] < F.R + 6 && p[1] > F.y - 6 && p[1] < F.B + 6, nearR = () => Math.max(G.u * 1.7, 26);
  const snapS = (v, s) => r6(Math.round(v / s) * s);
  function setBy(p){
    const Z = G.H1, L = needLive(), R = S.R; if(!Z) return; const F = Z.F, vx = F.ix(clamp(p[0], F.x, F.R)), vy = F.iy(clamp(p[1], F.y, F.B));
    if(Z.ax) L.x = clamp(snapS(vx, .5), ...R.xr); else if(Z.slide){ const s = stOf(L.z), [a, b] = camSpan(L); L.x = clamp(snapS(vx, s), Math.ceil(a / s - 1e-6) * s, Math.floor(b / s + 1e-6) * s); L.x = r6(L.x); } else if(Z.free){ L.x = clamp(snapS(vx, .5), Math.ceil(F.x0 * 2) / 2, Math.floor(F.x1 * 2) / 2); L.y = clamp(snapS(vy, .5), Math.ceil(F.y0 * 2) / 2, Math.floor(F.y1 * 2) / 2); } else if(Z.lev){ const [lo, hi] = cR(), z = cSt(); L.c = clamp(snapS(L.fw && !L.hide ? onL(R.m, R.b, vx) : vy, z), lo, hi); }
  }
  function handDown(p){
    const Z = G.H1; if(!liveOn() || S.go || !Z || !inF(Z.F, p)) return false; const L = needLive();
    if(Z.tap){ hidTap([Z.F.ix(p[0]), Z.F.iy(p[1])]); hintKey = ""; draw(); return false; }
    const at = Z.ax ? [Z.x, Z.y] : Z.one, d = dist(at, p) < nearR(); S.drag = { off:d ? [at[0] - p[0], at[1] - p[1]] : [0, 0], p, tap:d }; if(!d) setBy(p); return true;
  }
  function handMove(p){ const D = S.drag; if(!D || !G.H1) return; if(D.tap){ if(dist(D.p, p) < 4) return; D.tap = false; } setBy([p[0] + D.off[0], p[1] + D.off[1]]); }
  function handUp(){}
  function handOver(p){ const Z = G.H1; if(!liveOn() || !Z || !inF(Z.F, p)) return ""; if(Z.tap) return needLive().hid.won ? "" : "cross"; const at = Z.ax ? [Z.x, Z.y] : Z.one; return dist(at, p) < nearR() ? "grab" : "cross"; }

  function onAct(act, v){
    if(!liveOn()) return; if(S.go){ if(act !== "x1" && act !== "put") { if(act !== "key") return; return; } S.go = null; } const L = needLive(), d = +v, R = S.R; REST.clear();
    if(act === "x1") L.x = clamp(r6(L.x + d), ...R.xr); else if(act === "put"){ if(!L.pts.some(x => same(x, L.x))){ L.pts.push(L.x); L.dr = 0; goLive({ dr:1 }, 900); return; } } else if(act === "clr") L.pts = [];
    else if(act === "mvx"){ L.x = clamp(r6(L.x + d), -XMAX, XMAX); const [a, b] = camSpan(L); if(L.x < a - 1e-9 || L.x > b + 1e-9){ camGo(camAt(L.z, L.x), 500); return; } }
    else if(act === "zin"){ L.z = clamp(L.z + d, -2, 2); const s = stOf(L.z); if(d < 0) L.x = L.x; camGo(camAt(L.z, L.x), 1500); void s; return; }
    else if(act === "mode"){ const m = v; if(m === "sq"){ if(!L.sq){ L.ch = null; sqNew(); return; } } else if(m === "pt"){ if(L.sq){ L.sq = null; L.z = 0; L.x = clamp(L.x, ...R.xr); camGo({ w:1 }, 1200); return; } } else if(m === "hid"){ if(!L.hid) hidNew(); } else if(m === "tst") L.hid = null; else if(m === "fw") L.fw = true; else if(m === "bw") L.fw = false; }
    else if(act === "sqn"){ sqNew(); return; } else if(act === "cell") L.sq.cur = d; else if(act === "key"){ keyGo(L.sq, v); if(S.go) return; }
    else if(act === "tk"){ const i = +v[0]; L.sel[i] = v[1] === "1"; L.chk = false; } else if(act === "chk") L.chk = true; else if(act === "ln") L.ln = !L.ln; else if(act === "sh") L.sh = !L.sh;
    else if(act === "hm"){ const H = L.hid; let n = H.gm + d; if(!n) n = d; H.gm = n; H.gs = true; H.bad = -1; H.msg = ""; } else if(act === "hb"){ L.hid.gb += d; L.hid.gs = true; L.hid.bad = -1; L.hid.msg = ""; } else if(act === "hg") hidGuess(); else if(act === "hidn") hidNew();
    else if(act === "cc") L.c = clamp(r6(L.c + d * cSt()), ...cR()); else if(act === "hide") L.hide = !L.hide;
    else if(act === "who"){ if(L.pick) return; L.pick = v; const ok = (v === "dot") === !!L.t.D.S.dot; if(TEAM.on){ if(ok) TEAM.n[TEAM.turn]++; TEAM.turn = 1 - TEAM.turn; } else if(ok){ L.str++; L.best = Math.max(L.best, L.str); } else L.str = 0; } else if(act === "nxt"){ L.t = storyT(); L.pick = null; }
    else if(act === "chal") L.ch = newChal(L);
    hintKey = ""; draw();
  }
  /* the keys of a keyboard, while a pair is being typed for Squeeze */
  HOOK.on("keydown", e => {
    if(!S.live || !S.live.sq || S.live.sq.over || !liveOn() || !$("ownPop").hidden || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || "")) return;
    const k = /^[0-9]$/.test(e.key) ? e.key : { ".":".", ",":"nx", "-":"neg", Backspace:"del", Enter:"go", Tab:"nx" }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); onAct("key", k);
  }, true);
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CPT(){ return CPT; },
      get CX(){ return CX; },
      get CY(){ return CY; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DLS(){ return DLS; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DOTW(){ return DOTW; },
      get EQ(){ return EQ; },
      get EVD(){ return EVD; },
      get EVH(){ return EVH; },
      get EVL(){ return EVL; },
      get EVT(){ return EVT; },
      get EX(){ return EX; },
      get F1(){ return F1; },
      get FANC(){ return FANC; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LK(){ return LK; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PARTS(){ return PARTS; },
      get PARTW(){ return PARTW; },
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
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQN(){ return SQN; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TN(){ return TN; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VF2(){ return VF2; },
      get W0of(){ return W0of; },
      get WHERE(){ return WHERE; },
      get WL(){ return WL; },
      get XMAX(){ return XMAX; },
      get Yes(){ return Yes; },
      get ZL(){ return ZL; },
      get ZOOMS(){ return ZOOMS; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get barP(){ return barP; },
      get bkCard(){ return bkCard; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get bwS(){ return bwS; },
      get cH(){ return cH; },
      get cR(){ return cR; },
      get cSt(){ return cSt; },
      get cT(){ return cT; },
      get cX(){ return cX; },
      get cY(){ return cY; },
      get calc(){ return calc; },
      get calledBack(){ return calledBack; },
      get camAt(){ return camAt; },
      get camF(){ return camF; },
      get camGo(){ return camGo; },
      get camSpan(){ return camSpan; },
      get camW(){ return camW; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chals1(){ return chals1; },
      get chals2(){ return chals2; },
      get chals3(){ return chals3; },
      get chip(){ return chip; },
      get chipA(){ return chipA; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get closeF(){ return closeF; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutOf(){ return cutOf; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dlCard(){ return dlCard; },
      get dlN(){ return dlN; },
      get dlOf(){ return dlOf; },
      get dlRow(){ return dlRow; },
      get dlS(){ return dlS; },
      get dlX(){ return dlX; },
      get dlY(){ return dlY; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpFor(){ return dpFor; },
      get draw(){ return draw; },
      get dropS(){ return dropS; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endS(){ return endS; },
      get eqC(){ return eqC; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get evC(){ return evC; },
      get evF(){ return evF; },
      get evFs(){ return evFs; },
      get evL(){ return evL; },
      get evLw(){ return evLw; },
      get evS(){ return evS; },
      get evW(){ return evW; },
      get evZ(){ return evZ; },
      get exH(){ return exH; },
      get exP(){ return exP; },
      get exT(){ return exT; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farA(){ return farA; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gapS(){ return gapS; },
      get gcd(){ return gcd; },
      get goals1(){ return goals1; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hidCard(){ return hidCard; },
      get hidGuess(){ return hidGuess; },
      get hidNew(){ return hidNew; },
      get hidS(){ return hidS; },
      get hidTap(){ return hidTap; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopS(){ return hopS; },
      get idAt(){ return idAt; },
      get inF(){ return inF; },
      get inR(){ return inR; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keyGo(){ return keyGo; },
      get kpad(){ return kpad; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lin2(){ return lin2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnH(){ return lnH; },
      get lnS(){ return lnS; },
      get lnT(){ return lnT; },
      get lw(){ return lw; },
      get lwOf(){ return lwOf; },
      get makeQ(){ return makeQ; },
      get manyS(){ return manyS; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get miniP(){ return miniP; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkFo(){ return mkFo; },
      get mkOn(){ return mkOn; },
      get mkWl(){ return mkWl; },
      get mo(){ return mo; },
      get money(){ return money; },
      get mvR(){ return mvR; },
      get mxH(){ return mxH; },
      get nOf(){ return nOf; },
      get nearR(){ return nearR; },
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
      get numA(){ return numA; },
      get numV(){ return numV; },
      get nz(){ return nz; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onL(){ return onL; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneCard(){ return oneCard; },
      get oneS(){ return oneS; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pBk(){ return pBk; },
      get pBkLive(){ return pBkLive; },
      get pFo(){ return pFo; },
      get pH(){ return pH; },
      get pN(){ return pN; },
      get pOn(){ return pOn; },
      get pRm(){ return pRm; },
      get pRmLive(){ return pRmLive; },
      get pSt(){ return pSt; },
      get pT(){ return pT; },
      get pTest(){ return pTest; },
      get pWl(){ return pWl; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pathS(){ return pathS; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plH(){ return plH; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get postS(){ return postS; },
      get prH(){ return prH; },
      get prT(){ return prT; },
      get ptB(){ return ptB; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rgT(){ return rgT; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rmCard(){ return rmCard; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roundP(){ return roundP; },
      get rowW(){ return rowW; },
      get rulB(){ return rulB; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get setBy(){ return setBy; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgn(){ return sgn; },
      get shX(){ return shX; },
      get shadB(){ return shadB; },
      get shadeP(){ return shadeP; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get snapP(){ return snapP; },
      get snapS(){ return snapS; },
      get solX(){ return solX; },
      get sqCam(){ return sqCam; },
      get sqCard(){ return sqCard; },
      get sqCheck(){ return sqCheck; },
      get sqEnd(){ return sqEnd; },
      get sqNew(){ return sqNew; },
      get sqS(){ return sqS; },
      get stOf(){ return stOf; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepW(){ return stepW; },
      get stepr(){ return stepr; },
      get stepsBk(){ return stepsBk; },
      get stepsFo(){ return stepsFo; },
      get stepsFor(){ return stepsFor; },
      get stepsOn(){ return stepsOn; },
      get stepsRm(){ return stepsRm; },
      get stepsSt(){ return stepsSt; },
      get stepsWl(){ return stepsWl; },
      get stopLive(){ return stopLive; },
      get storyT(){ return storyT; },
      get subH(){ return subH; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get teamR(){ return teamR; },
      get testCard(){ return testCard; },
      get tickCard(){ return tickCard; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get twA(){ return twA; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get undoW(){ return undoW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get useA(){ return useA; },
      get useOf(){ return useOf; },
      get valA(){ return valA; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayS(){ return wayS; },
      get wholeS(){ return wholeS; },
      get winOf(){ return winOf; },
      get xI(){ return xI; },
      get xSt(){ return xSt; },
      get xe(){ return xe; },
      get yI(){ return yI; },
      get ye(){ return ye; },
      get ynumS(){ return ynumS; },
      get yrOf(){ return yrOf; },
      get zmF(){ return zmF; }
  };
})(HOOK);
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
     WHO'S IN FRONT?: settings
     ===================================================================== */
  const STORE = "mmt.whosInFront.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"The race", 2:"Same or different?", 3:"Where do they meet?", 4:"Which deal?" };
  const SET0 = { tab:1, lev:"mix", team:"one", what:true, snd:false };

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


  /* ================= relate/between.js: the number plane, and what is between its lines (the Stage 4 Linear relationships series) =================
     After stage.js, graph.js, plane.js and parts.js. The plane here can be zoomed: each square opens out into equal parts, and the numbers stay in view along the edge when an axis is off the board.
     A coordinate is kept exactly, as rat(n, d). One square is 1 unless the picture has a scale (o.sx, o.sy: what one square is worth).
       words      cT(r, f) a coordinate for the board (2.7, or 2½ when f) · cH as HTML · pT, pH a pair, x teal and y purple · cutOf(r) into how many parts a square is cut for it (100 for hundredths) · stepW(c, f) what one part is worth
       frames     zmF(A, B, t) between two frames of the plane, closing in at an even rate · rulB(F, o) where the numbers go: { ax, ay the axes, ix, iy the edge of the picture side, bx, by how far each one is a strip along the edge }
       pictures   bwS(sp, F, o) the plane: { cx, cy parts of a square, ct how much of the cuts is there, hd hundredths, fx, fy the numbers at the cuts (0 to 1), sx, sy, ev a number every so many squares, nums, w how wide the numbers are }
                  dropS from a point to the axes: { px, py how far, x, y the words on the axes, ox, oy } · hopS count the small parts from a whole number · pathS across, then up or down, from zero · miniP where we are on the whole plane
                  shadB what has been ruled out · ptB a point, its name and its coordinates (nothing when it is off the board) */
  const CX = COL.tealD, CY = COL.times, CPT = COL.unk;
  const VF2 = { 2:1, 3:1, 4:1, 5:1 };
  /* f: write the part as a fraction, if it has one that people use */
  function cT(r, f){ if(!f || !VF2[r.d]) return vs(r.v, 3); const a = Math.abs(r.n), w = Math.floor(a / r.d); return (r.n < 0 ? MINUS : "") + (w ? vs(w) : "") + VF[(a % r.d) + "/" + r.d]; }
  const cH = (r, f) => f && VF2[r.d] ? `<span class="nw">${mxH(r.n, r.d)}</span>` : `<span class="nw">${vs(r.v, 3)}</span>`;
  const cX = t => `<b class="cX">${t}</b>`, cY = t => `<b class="cY">${t}</b>`;
  const pT = (p, f) => `([t]${cT(p[0], f)}[/], [p]${cT(p[1], f)}[/])`, pH = (p, f) => `<span class="nw pr">(${cX(cH(p[0], f))}, ${cY(cH(p[1], f))})</span>`, plH = (p, f) => `<span class="nw pr">(${cH(p[0], f)}, ${cH(p[1], f)})</span>`;
  const cutOf = r => [1, 2, 3, 4, 5, 10].includes(r.d) ? r.d : 100;
  const PARTW = { 2:"half", 3:"third", 4:"quarter", 5:"fifth", 10:"tenth", 100:"hundredth" }, PARTS = { 2:"halves", 3:"thirds", 4:"quarters", 5:"fifths", 10:"tenths", 100:"hundredths" };
  const stepW = (c, f) => f || c === 3 ? `one ${PARTW[c]}` : vs(1 / c, 2);

  /* the window closes in at an even rate: every second it is the same number of times closer */
  function zmF(A, B, t){
    const ra = A.sx, rb = B.sx, r = ra / rb, e = Math.abs(r - 1) < 1e-6 ? t : (1 - Math.pow(r, t)) / (1 - r), F = plotF({ x:lerp(A.x, B.x, t), y:lerp(A.y, B.y, t), w:lerp(A.w, B.w, t), h:lerp(A.h, B.h, t) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
    F.s = F.sx; return F;
  }
  /* where the axes and their numbers are. An axis that is off the board leaves its numbers on a strip along the edge it is behind */
  function rulB(F, o){
    o = o || {}; const u = G.u, fs = o.fs || clamp(u * .84, 11.5, 21), wide = (o.w || txW("\u22125", fs)) + fs * .62, X0 = F.X(0), Y0 = F.Y(0), ay = clamp(Y0, F.y + fs * .5, F.B - fs * 1.62), ax = clamp(X0, F.x + wide, F.R - fs * .5);
    const by = seg(Math.abs(ay - Y0), fs * .2, fs * 2.4), bx = seg(Math.abs(ax - X0), fs * .2, fs * 2.4), up = Y0 < ay, rt = X0 > ax;
    return { fs, wide, ax, ay, bx, by, up:up && by > 0, rt:rt && bx > 0, ix:up && by > 0 ? ay + fs * 1.6 * by : ay, iy:rt && bx > 0 ? ax - wide * bx : ax, nx:ay + fs * 1.22, ny:ax - fs * .36 };
  }
  function bwS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", op = o.o == null ? 1 : o.o, R = rulB(F, o), { fs, ax, ay } = R, cx = o.cx || 1, cy = o.cy || 1, ct = o.ct == null ? 1 : o.ct, hd = o.hd || 0, sx = o.sx || 1, sy = o.sy || 1, ev = o.ev || 1, s = F.sx, z = u * .24; let h = "";
    const vl = x => `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`, hl = y => `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`;
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#fff"/>`;
    const grid = (c, d, a, col, sw, skip) => { if(a <= .02 || s / c < 4.4) return ""; let p = ""; if(c > 1 && !d) for(let i = Math.ceil(F.x0 * c - 1e-6); i <= F.x1 * c + 1e-6; i++) if(!skip(i, c)) p += vl(i / c); if(c > 1 && d) for(let i = Math.ceil(F.y0 * c - 1e-6); i <= F.y1 * c + 1e-6; i++) if(!skip(i, c)) p += hl(i / c); return p ? `<path d="${p}" stroke="${col}" stroke-width="${sw}" fill="none" opacity="${a.toFixed(2)}"/>` : ""; };
    const near = c => seg(s / c, 4.4, 11), W = (i, c) => i % c === 0, half = (i, c) => c === 10 && i % 5 === 0;
    if(hd > 0) h += grid(100, 0, hd * near(100), "#e6edf5", 1, i => i % 10 === 0) + grid(100, 1, hd * near(100), "#e6edf5", 1, i => i % 10 === 0) + grid(20, 0, hd * near(100), "#c9d5e3", 1.1, i => i % 2 === 0) + grid(20, 1, hd * near(100), "#c9d5e3", 1.1, i => i % 2 === 0);
    [[cx, 0], [cy, 1]].forEach(([c, d]) => { const a = ct * near(c); h += grid(c, d, a, hd > .5 ? "#94a3b8" : "#d5deea", hd > .5 ? 1.4 : 1.1, (i, c) => W(i, c) || half(i, c)); if(c === 10) h += grid(2, d, a, "#a9b8ca", 1.4, i => i % 2 === 0); });
    { let p = ""; for(let i = Math.ceil(F.x0 - 1e-6); i <= F.x1 + 1e-6; i++) p += vl(i); for(let i = Math.ceil(F.y0 - 1e-6); i <= F.y1 + 1e-6; i++) p += hl(i); const k = ct * near(Math.max(cx, cy)) * lerp(.42, 1, seg(s, u * 3, u * 7)); h += `<path d="${p}" stroke="${mixC("#d3dce8", "#64748b", k)}" stroke-width="${f1(lerp(1.1, 1.9, k))}" fill="none"/>`; }
    h += o.under ? o.under(F, R) : "";
    /* the strips along the edge */
    const strip = (x, y, w, hh, a) => a > .01 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" fill="#eaf0f7" opacity="${a.toFixed(2)}"/>` : "";
    h += R.up ? strip(F.x, F.y, F.w, R.ix - F.y, R.by) : strip(F.x, ay, F.w, F.B - ay, R.by); h += R.rt ? strip(R.iy, F.y, F.R - R.iy, F.h, R.bx) : strip(F.x, F.y, ax - F.x, F.h, R.bx);
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#c6d1df" stroke-width="1.6"/>`;
    const hdA = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22, sw = f1(clamp(u * .12, 1.8, 2.8));
    const aX = 1 - R.by, aY = 1 - R.bx;
    if(aX > .02) h += `<g opacity="${aX.toFixed(2)}"><path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(F.R - i, ay, 1, 0)}${F.x0 < -1.2 ? hdA(F.x + i, ay, -1, 0) : ""}</g>`;
    if(aY > .02) h += `<g opacity="${aY.toFixed(2)}"><path d="M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(ax, F.y + i, 0, -1)}${F.y0 < -1.2 ? hdA(ax, F.B - i, 0, 1) : ""}</g>`;
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:[{ x1:F.x, y1:R.ix, x2:F.R, y2:R.ix }, { x1:R.iy, y1:F.y, x2:R.iy, y2:F.B }] }));
    if(o.nums === false) return R;
    /* the numbers: at the whole squares, and at the cuts when they are asked for */
    const A = [], B = [], C = [], e = u * .6, nu = o.nu == null ? 1 : o.nu, lx = v => vs(r6(v * sx), 3), ly = v => vs(r6(v * sy), 3), inx = (p, h) => p - txW(h || "0", fs) / 2 > F.x + 2 && p + txW(h || "0", fs) / 2 < F.R - 2 && p > (R.bx > .5 && !R.rt ? R.iy : F.x) + e * .7 && p < Math.min((R.bx > .5 && R.rt ? R.iy : F.R) - e, R.by > .5 ? F.R - u * 1.25 - txW(h || "0", fs) / 2 : F.R), iny = p => p > (R.by > .5 && R.up ? R.ix : F.y) + (R.bx > .5 ? u * 1.65 : e) && p < (R.by > .5 && !R.up ? R.ix : F.B) - e * .7;
    const stepN = (per, f) => [1, 2, 5, 10, 20].find(n => f(n) <= n * per) || 20, big = Math.max(...[F.x0, F.x1].map(v => txW(lx(Math.round(v / ev) * ev), fs))), nX = Math.max(ev, stepN(s, () => big + fs * .7)), nY = Math.max(ev, stepN(F.sy, () => fs * 1.35)), nY2 = ev > 1 ? ev : nY, nX2 = ev > 1 ? ev : nX;
    ticks(F.x0, F.x1, nX2).forEach(x => { const p = F.X(x); if((Math.abs(x) > 1e-9 || R.bx > .5) && inx(p, lx(x))) A.push({ x:p, y:R.nx, a:"middle", h:lx(x), halo:R.by < .5 }); });
    ticks(F.y0, F.y1, nY2).forEach(y => { const p = F.Y(y); if((Math.abs(y) > 1e-9 || R.by > .5) && iny(p)) A.push({ x:R.ny, y:p + fs * .35, a:"end", h:ly(y), halo:R.bx < .5 }); });
    if(R.bx < .5 && R.by < .5) A.push({ x:R.ny + fs * .06, y:R.nx, a:"end", h:"0", halo:true });
    const fine = (d, c, a, L) => { if(a <= .02 || c < 2) return; const f2 = o.f && VF2[c], fz = fs * .92, lab = i => cT(rat(i, c), f2), per = (d ? F.sy : s) / c, need = d ? fz * 1.22 : Math.max(txW(lab(Math.round(F.x0 * c) || 1), fz), txW(lab(Math.round(F.x1 * c) || 1), fz)) + fz * .42, n = [1, 2, 5].find(n => n * per >= need && c % n === 0) || 0; if(!n) return; for(let i = Math.ceil((d ? F.y0 : F.x0) * c); i <= (d ? F.y1 : F.x1) * c; i++){ if(i % c === 0 || i % n) continue; const p = d ? F.Y(i / c) : F.X(i / c); if(d ? iny(p) : inx(p, lab(i))) L.push(d ? { x:R.ny, y:p + fz * .35, a:"end", h:lab(i), halo:R.bx < .5 } : { x:p, y:R.nx, a:"middle", h:lab(i), halo:R.by < .5 }); } };
    fine(0, o.hd > .5 ? 100 : cx, o.fx || 0, B); fine(1, o.hd > .5 ? 100 : cy, o.fy || 0, C);
    if(o.hd > .02 && o.tn){ [[0, s, B], [1, F.sy, C]].forEach(([d, , L]) => { for(let i = Math.ceil((d ? F.y0 : F.x0) * 10); i <= (d ? F.y1 : F.x1) * 10; i++){ if(i % 10 === 0) continue; const p = d ? F.Y(i / 10) : F.X(i / 10); if(d ? iny(p) : inx(p, vs(i / 10))) A.push(d ? { x:R.ny, y:p + fs * .35, a:"end", h:vs(i / 10), halo:false } : { x:p, y:R.nx, a:"middle", h:vs(i / 10), halo:false }); } }); }
    sp.push({ t:"nums", k:"nums" + key, list:A, fs, o:op * nu, z:2, c:COL.line }); if(B.length) sp.push({ t:"nums", k:"numx" + key, list:B, fs:fs * .92, o:op * (o.fx || 0), z:2, c:CX }); if(C.length) sp.push({ t:"nums", k:"numy" + key, list:C, fs:fs * .92, o:op * (o.fy || 0), z:2, c:CY });
    const nm = (k, x, y, t, a) => { if(a > .05) sp.push(txS(k + key, x, y, t, { fs:fs * 1.2, c:t === "x" ? CX : CY, cls:"mt it", o:op * a, fix:true, own:true, z:2 })); };
    nm("axx", F.R - u * .7, R.by < .5 ? ay - u * .5 : R.nx, "x", 1); nm("axy", R.bx < .5 ? ax + u * .72 : (R.rt ? ax - R.wide * .5 : ax - R.wide * .5), F.y + (R.by > .5 && R.up ? R.ix - F.y : 0) + u * 1.02, "y", 1);
    return R;
  }
  /* a value marked where the numbers are. at: the point it belongs to. It goes on the other side of the axis from its point, so that it isn't in the way */
  function chipA(sp, key, F, R, i, v, t, o){
    o = o || {}; const fs = R.fs * 1.08, w = txW(t, fs), op = o.o == null ? 1 : o.o; if(op <= .02) return; const L = i ? clamp(R.ny - w / 2 + fs * .1, F.x + w / 2 + fs * .3, F.R) : R.nx + fs * .04, c = o.at ? o.at[1 - i] : 0, Z = i ? lerp(R.ax + fs * .5 + w / 2, L, R.bx) : lerp(R.ay - fs * .56, L, R.by), on = o.at && Math.abs(c) < 1e-9 ? G.u * .55 * (1 - (i ? R.bx : R.by)) : 0, q = c < -1e-9 ? Z : i ? L - on : L + on;
    sp.push(txS(key, i ? clamp(q, F.x + w / 2 + fs * .3, F.R - w / 2 - fs * .3) : clamp(F.X(v), F.x + w / 2 + fs * .3, F.R - w / 2 - fs * .3), i ? F.Y(v) + fs * .36 : q - fs * 1.05 < F.y ? L : q, t, { fs, c:"#fff", bg:i ? CY : CX, fix:true, own:true, z:4, o:op }));
  }
  /* from a point to the axes. px, py how far the two lines have come, from the point */
  function dropS(sp, key, F, R, p, o){
    o = o || {}; const X = F.X(p[0]), Y = F.Y(p[1]), op = o.o == null ? 1 : o.o, sw = Math.max(2.2, G.u * .15), px = o.px == null ? 1 : o.px, py = o.py == null ? 1 : o.py;
    if(px > .01 && Math.abs(Y - R.ix) > 2) sp.push(lnS(key + "x", [X, Y], [X, lerp(Y, R.ix, px)], CX, { sw, dash:"7 5", z:2, o:op })); if(py > .01 && Math.abs(X - R.iy) > 2) sp.push(lnS(key + "y", [X, Y], [lerp(X, R.iy, py), Y], CY, { sw, dash:"7 5", z:2, o:op }));
    if(o.x) chipA(sp, key + "cx", F, R, 0, p[0], o.x, { at:p, o:op * seg(px, .8, 1) }); if(o.y) chipA(sp, key + "cy", F, R, 1, p[1], o.y, { at:p, o:op * seg(py, .8, 1) });
  }
  /* hops of one small part each, from a whole number: i 0 along x, 1 along y. n hops, dir 1 or -1, c parts in a square; t how many have been made (0 to 1) */
  function hopS(sp, key, F, R, i, a, n, dir, c, t, lab, o){
    o = o || {}; if(t <= .01 || !n) return; const d = 1 / c, per = (i ? F.sy : F.sx) * d, r = clamp(per * .5, 2, G.u * 1.5), col = i ? CY : CX, k = n * t, sg = i ? (R.rt ? -1 : 1) : (R.up ? 1 : -1), base = i ? R.iy : R.ix; let s = "";
    for(let j = 0; j < n; j++){ const q = clamp(k - j, 0, 1); if(q <= 0) break; const v0 = a + dir * j * d, v1 = v0 + dir * d, m = 8; let P = ""; for(let e = 0; e <= m * q + .001; e++){ const w = e / m, pv = lerp(v0, v1, w), hh = r * Math.sin(Math.PI * w), x = i ? base + sg * hh : F.X(pv), y = i ? F.Y(pv) : base + sg * hh; P += `${e ? "L" : "M"}${f1(x)} ${f1(y)}`; } s += `<path d="${P}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(2, G.u * .14))}" stroke-linecap="round"/>`; }
    sp.push(rawS(key, s, { z:2, o:o.o == null ? 1 : o.o }));
    if(lab && t > .85){ const fs = G.u * .95, m = a + dir * n * d / 2, w = txW(lab, fs, "ui"), x = i ? base + sg * (r + G.u * .5 + w / 2) : F.X(m), y = i ? F.Y(m) + fs * .35 : base + sg * (r + G.u * (R.up ? 1.1 : .5)); sp.push(txS(key + "t", x, y, lab, { fs, c:col, cls:"ui", own:true, pri:6, o:(o.o == null ? 1 : o.o) * seg(t, .85, 1), alts:i ? [{ x, y:y - fs * 1.2, pen:2 }, { x, y:y + fs * 1.2, pen:2 }] : [{ x:x - w * .5, y, pen:2 }, { x:x + w * .5, y, pen:2 }] })); }
  }
  /* across from zero, then up or down to the point */
  function pathS(sp, key, F, p, t, o){
    o = o || {}; const u = G.u, O0 = F.P([0, 0]), A = F.P([p[0], 0]), P = F.P(p), a = p[0] ? clamp(t / (p[1] ? .5 : 1), 0, 1) : 1, b = p[1] ? clamp((t - (p[0] ? .5 : 0)) / (p[0] ? .5 : 1), 0, 1) : 0, sw = Math.max(3.4, u * .26), op = o.o == null ? 1 : o.o, dim = o.dim || 1;
    if(p[0] && a > .02) sp.push(linS(key + "a", O0, lerp2(O0, A, a), CX, { sw:sw * dim, z:2, o:op })); if(p[1] && b > .02) sp.push(linS(key + "b", A, lerp2(A, P, b), CY, { sw:sw * dim, z:2, o:op }));
  }
  /* the whole plane, small, with the part that is on the board marked. at: which corner, [-1 or 1, -1 or 1] (1, 1 is the bottom right) */
  function miniP(sp, F, R, w0, at, o){
    if(o <= .02) return; const u = G.u, s = clamp(Math.min(F.w, F.h) * .24, 46, 150), g = u * .5, x0 = (R.bx > .5 && !R.rt ? R.iy : F.x) + g, x1 = (R.bx > .5 && R.rt ? R.iy : F.R) - g - s, y0 = (R.by > .5 && R.up ? R.ix : F.y) + g, y1 = (R.by > .5 && !R.up ? R.ix : F.B) - g - s, x = at[0] < 0 ? x0 : x1, y = at[1] < 0 ? y0 : y1, m = Math.max(w0.x1 - w0.x0, w0.y1 - w0.y0), k = s / m, cx = (w0.x0 + w0.x1) / 2, cy = (w0.y0 + w0.y1) / 2, X = v => x + s / 2 + (v - cx) * k, Y = v => y + s / 2 - (v - cy) * k; let d = "";
    for(let i = Math.ceil(cx - m / 2); i <= cx + m / 2; i++) d += `M${f1(X(i))} ${f1(y)}V${f1(y + s)}`; for(let i = Math.ceil(cy - m / 2); i <= cy + m / 2; i++) d += `M${f1(x)} ${f1(Y(i))}H${f1(x + s)}`;
    const a = [Math.max(F.x0, cx - m / 2), Math.min(F.x1, cx + m / 2)], b = [Math.max(F.y0, cy - m / 2), Math.min(F.y1, cy + m / 2)], ww = Math.max(5, (a[1] - a[0]) * k), hh = Math.max(5, (b[1] - b[0]) * k);
    sp.push(rawS("mini", `<rect x="${f1(x - 3)}" y="${f1(y - 3)}" width="${f1(s + 6)}" height="${f1(s + 6)}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><path d="${d}" stroke="#e2e8f0" stroke-width=".8"/><path d="M${f1(x)} ${f1(Y(0))}H${f1(x + s)}M${f1(X(0))} ${f1(y)}V${f1(y + s)}" stroke="${COL.line}" stroke-width="1.5"/><rect x="${f1(X((a[0] + a[1]) / 2) - ww / 2)}" y="${f1(Y((b[0] + b[1]) / 2) - hh / 2)}" width="${f1(ww)}" height="${f1(hh)}" rx="1.5" fill="${CPT}30" stroke="${CPT}" stroke-width="2"/>`, { z:3, o, keep:{ x0:x - 3, x1:x + s + 3, y0:y - 3, y1:y + s + 3 } }));
  }
  /* what has been ruled out: x and y are still between these, K = { x:[lo, hi], y:[lo, hi] }. lo = hi when it has been found */
  function shadB(F, K){
    const c = (v, a, b) => clamp(v, a, b), x0 = c(F.X(K.x[0]), F.x, F.R), x1 = c(F.X(K.x[1]), F.x, F.R), y0 = c(F.Y(K.y[1]), F.y, F.B), y1 = c(F.Y(K.y[0]), F.y, F.B), r = (x, y, w, h) => w > .5 && h > .5 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#475569" opacity=".22"/>` : "";
    return r(F.x, F.y, x0 - F.x, F.h) + r(x1, F.y, F.R - x1, F.h) + r(x0, F.y, x1 - x0, y0 - F.y) + r(x0, y1, x1 - x0, F.B - y1) + `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(Math.max(2, x1 - x0))}" height="${f1(Math.max(2, y1 - y0))}" fill="none" stroke="${COL.ans}" stroke-width="2.4" stroke-dasharray="7 5"/>`;
  }
  /* a point with its name, and its coordinates when lo is above 0 */
  function ptB(sp, key, F, p, n, h, c, o){ o = o || {}; const X = F.X(p[0]), Y = F.Y(p[1]); if(X < F.x - 1 || X > F.R + 1 || Y < F.y - 1 || Y > F.B + 1) return; ptS(sp, key, F, p, Object.assign({ h:n + (h || ""), c, r:G.u * .4, fs:G.u * 1.16, off:o.off || [p[0] >= 0 ? 1 : -1, p[1] >= 0 ? -1 : 1] }, o)); }


  /* ================= relate/every.js: a line as every point of its equation, as close in and as far out as we like (the Stage 4 Linear relationships series) =================
     After stage.js, graph.js, plane.js, parts.js and between.js. The two axes have scales of their own, so the graph fills the board, and a closer look keeps the line at the same slant.
     A line is y = mx + b. One that goes down from a start above zero is written y = 12 − 2x.
       words      lnH(m, b) the equation as HTML, x teal and y purple · lnT for the board · exH(m, b) only the side with x (2x + 1), exT for the board · subH(m, b, x) with a number put in for x (2 × 3 + 1) · onL(m, b, x) the value of y, kept to six places
                  prT(p) a point's pair for the board, prH as HTML, both with up to dp decimal places (4 unless told)
       frames     evW(b, xr, yr, lw) a window with room at the edges for the numbers: xr, yr what has to be seen, lw how wide the numbers up the side are
                  evC(b, W0, xa, xb, m, c, lw) a closer (or further) look from xa to xb: the line keeps the slant it has in the window W0 · evF(b, win) the frame · evZ(A, B, t) between two frames at an even rate
       pictures   evS(sp, F, o) the plane. Its lines are a tenth apart, then a hundredth…, or tens, then hundreds; each lot comes in as there is room for it. o = { lines:[{ m, b, c, sw, dash, o, x0, x1, t, arr an arrow at each end }], under, dp, nums, key, o }. Returns the ruler of between.js, with box = the part of the plane the strips of numbers leave
                  manyS(sp, key, F, R, L, o) a lot of small points in one go · inR(R, F, p) is it on the board? · gapS from the line up or down to a point · wayS from a number on the y-axis across to the line and down to the x-axis · postS a point with its pair, as one end of a gap */
  const onL = (m, b, x) => r6(m * x + b);
  const EVH = { x:`<i class="lv cX">x</i>`, y:`<i class="lv cY">y</i>`, n:t => t }, EVT = { x:"[t]~x~[/]", y:"[p]~y~[/]", n:t => t };
  /* 2x + 1, 12 − 2x, x − 3, −x, 4 */
  function exP(m, b, K){ const a = Math.abs(m), t = (a === 1 ? "" : vs(a, 3)) + K.x; if(!m) return vs(b, 3); if(m < 0 && b > 0) return `${vs(b, 3)} ${MINUS} ${t}`; return (m < 0 ? MINUS : "") + t + (b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b), 3)}` : ""); }
  const exH = (m, b) => `<span class="nw eqn">${exP(m, b, EVH)}</span>`, exT = (m, b) => exP(m, b, EVT), lnH = (m, b) => `<span class="nw eqn">${EVH.y} = ${exP(m, b, EVH)}</span>`, lnT = (m, b) => `${EVT.y} = ${exP(m, b, EVT)}`;
  /* 2 × 3 + 1, 12 − 2 × (−3), −(−3) + 1 */
  function subH(m, b, x, dp){ const a = Math.abs(m), X = `<span class="cX">${x < 0 ? `(${vs(x, dp || 4)})` : vs(x, dp || 4)}</span>`, t = (a === 1 ? "" : `${vs(a, 3)} × `) + X; if(!m) return vs(b, 3); if(m < 0 && b > 0) return `<span class="nw eqn">${vs(b, 3)} ${MINUS} ${t}</span>`; return `<span class="nw eqn">${m < 0 ? MINUS : ""}${t}${b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b), 3)}` : ""}</span>`; }
  const prT = (p, dp) => `([t]${vs(p[0], dp || 4)}[/], [p]${vs(p[1], dp || 4)}[/])`, prH = (p, dp) => `<span class="nw pr">(<span class="cX">${vs(p[0], dp || 4)}</span>, <span class="cY">${vs(p[1], dp || 4)}</span>)</span>`;

  const evFs = () => clamp(G.u * .84, 11.5, 21);
  /* a window with room for the numbers: at the left and below when zero is at the edge, and a little everywhere else */
  function evW(b, xr, yr, lw){
    const fs = evFs(), g = G.u * 1.15, L = xr[0] >= 0 ? (lw || fs * 1.3) + fs * 1.15 : g, D = yr[0] >= 0 ? fs * 1.9 : g, kx = (xr[1] - xr[0]) / Math.max(40, b.w - L - g), ky = (yr[1] - yr[0]) / Math.max(40, b.h - D - g);
    return { x0:xr[0] - L * kx, x1:xr[1] + g * kx, y0:yr[0] - D * ky, y1:yr[1] + g * ky };
  }
  function evC(b, W0, xa, xb, m, c, lw, yc){
    const fs = evFs(), L = (lw || fs * 2) + fs * .9, D = fs * 1.75, g = G.u * .55, kx = (xb - xa) / Math.max(40, b.w - L - 2 * g), ky = kx * ((W0.y1 - W0.y0) / b.h) / ((W0.x1 - W0.x0) / b.w), my = yc == null ? m * (xa + xb) / 2 + c : yc, rt = xb < 0, up = my < 0, y0 = my - ((up ? 0 : D) + (b.h - D) / 2) * ky;   // the numbers are on the side their axis is on
    return { x0:xa - (rt ? g : L + g) * kx, x1:xb + (rt ? L + g : g) * kx, y0, y1:y0 + b.h * ky };
  }
  const evF = (b, w) => { const F = plotF(b, w); F.s = F.sx; return F; };
  function evZ(A, B, t){
    if(t <= 0) return A; if(t >= 1) return B; const at = (a0, a1, b0, b1) => { const r = (b1 - b0) / (a1 - a0), e = Math.abs(r - 1) < 1e-6 ? t : (1 - Math.pow(r, t)) / (1 - r); return [lerp(a0, b0, e), lerp(a1, b1, e)]; }, X = at(A.x0, A.x1, B.x0, B.x1), Y = at(A.y0, A.y1, B.y0, B.y1);
    return evF({ x:lerp(A.x, B.x, t), y:lerp(A.y, B.y, t), w:lerp(A.w, B.w, t), h:lerp(A.h, B.h, t) }, { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] });
  }
  const EVD = [.001, .01, .1, 1, 10, 100, 1000], EVL = EVD.flatMap(d => [d, 2 * d, 5 * d]).concat([10000]);
  /* how wide the numbers up the side are. It grows evenly while the board closes in, so the strip doesn't jump */
  function evLw(F){
    const fs = evFs(), t = -Math.log10(fs * 1.5 / F.sy), iw = Math.max(txW(vs(Math.trunc(F.y0)), fs), txW(vs(Math.trunc(F.y1)), fs), F.y0 < 0 && F.y0 > -1 ? txW(MINUS + "0", fs) : 0), d = txW("0", fs); return iw + (t <= 0 ? 0 : txW(".", fs) * Math.min(1, t * 4) + d * clamp(t + .72, 0, 4) * Math.min(1, t * 5));
  }
  /* o.skY: the places on the y-axis where something round is standing, so the number under it is left out */
  function evS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", op = o.o == null ? 1 : o.o, fs = evFs(), R = rulB(F, { fs, w:evLw(F) }), { ax, ay } = R, z = u * .24; let h = "";
    R.box = { x0:R.rt ? F.x : lerp(F.x, ax, R.bx), x1:R.rt ? lerp(F.R, R.iy, R.bx) : F.R, y0:R.up ? lerp(F.y, R.ix, R.by) : F.y, y1:R.up ? F.B : lerp(F.B, ay, R.by) };
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="#fff"/>`;
    /* the lines of the plane, the closest ones first */
    [0, 1].forEach(d => { const s = d ? F.sy : F.sx, lo = d ? F.y0 : F.x0, hi = d ? F.y1 : F.x1; EVD.forEach((q, i) => [q, 5 * q].forEach((g, j) => {
      const per = g * s, a = seg(j ? q * s : per, 3.4, 11) * (j ? 0 : 1) + (j ? seg(per, 7, 14) * (1 - seg(q * s, 9, 13)) : 0); if(a <= .03 || (hi - lo) / g > 420) return; let p = "";
      for(let n = Math.ceil(lo / g - 1e-6); n <= hi / g + 1e-6; n++){ if(j ? n % 2 === 0 : n % 10 === 0 && i < EVD.length - 1) continue; p += d ? `M${f1(F.x)} ${f1(F.Y(n * g))}H${f1(F.R)}` : `M${f1(F.X(n * g))} ${f1(F.y)}V${f1(F.B)}`; }
      if(p) h += `<path d="${p}" stroke="${mixC("#dfe7f1", "#8295ad", seg(Math.log10(j ? per * .6 : per), 1.15, 2.6))}" stroke-width="${f1(lerp(1, 1.8, seg(Math.log10(per), 1.4, 2.6)))}" fill="none" opacity="${a.toFixed(2)}"/>`; })); });
    h += o.under ? o.under(F, R) : "";
    const hide = []; (o.lines || []).forEach(l => { const E = evL(F, l.m, l.b, l.x0, l.x1); if(!E || l.o === 0) return; let A = F.P(E[0]), B = l.t == null ? F.P(E[1]) : lerp2(A, F.P(E[1]), l.t); if(l.t === 0) return; const c_ = l.c || COL.line;
      if(l.arr > .02){ const n = unit2(A, B), g = u * .3, d = Math.min(u * .35, 7); A = [A[0] + n[0] * d, A[1] + n[1] * d]; B = [B[0] - n[0] * d, B[1] - n[1] * d]; [[A, -1], [B, 1]].forEach(([q, s]) => { h += `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(q[0] - s * n[0] * g * 2.6 + n[1] * g)} ${f1(q[1] - s * n[1] * g * 2.6 - n[0] * g)}L${f1(q[0] - s * n[0] * g * 2.6 - n[1] * g)} ${f1(q[1] - s * n[1] * g * 2.6 + n[0] * g)}Z" fill="${c_}" opacity="${((l.o == null ? 1 : l.o) * l.arr).toFixed(2)}"/>`; }); A = [A[0] + n[0] * g, A[1] + n[1] * g]; B = [B[0] - n[0] * g, B[1] - n[1] * g]; } h += `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${c_}" stroke-width="${f1(l.sw || Math.max(3, u * .2))}" stroke-linecap="round"${l.dash ? ` stroke-dasharray="${l.dash}"` : ""} fill="none" opacity="${(l.o == null ? 1 : l.o).toFixed(2)}"/>`; if((l.o == null ? 1 : l.o) > .3) hide.push({ x1:A[0], y1:A[1], x2:B[0], y2:B[1] }); });
    const strip = (x, y, w, hh, a) => a > .01 && w > 0 && hh > 0 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" fill="#eaf0f7" opacity="${a.toFixed(2)}"/>` : "";
    h += R.up ? strip(F.x, F.y, F.w, R.ix - F.y, R.by) : strip(F.x, ay, F.w, F.B - ay, R.by); h += R.rt ? strip(R.iy, F.y, F.R - R.iy, F.h, R.bx) : strip(F.x, F.y, ax - F.x, F.h, R.bx);
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#c6d1df" stroke-width="1.6"/>`;
    const hdA = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22, sw = f1(clamp(u * .12, 1.8, 2.8)), aX = 1 - R.by, aY = 1 - R.bx, xn = (F.X(0) - F.x) > u * 2.2 + R.wide, yn = (F.B - F.Y(0)) > u * 2.6;
    if(aX > .02) h += `<g opacity="${aX.toFixed(2)}"><path d="M${f1(F.x + (xn ? i + z : 2))} ${f1(ay)}H${f1(F.R - i - z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(F.R - i, ay, 1, 0)}${xn ? hdA(F.x + i, ay, -1, 0) : ""}</g>`;
    if(aY > .02) h += `<g opacity="${aY.toFixed(2)}"><path d="M${f1(ax)} ${f1(F.B - (yn ? i + z : 2))}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${sw}"/>${hdA(ax, F.y + i, 0, -1)}${yn ? hdA(ax, F.B - i, 0, 1) : ""}</g>`;
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:[{ x1:F.x, y1:R.ix, x2:F.R, y2:R.ix }, { x1:R.iy, y1:F.y, x2:R.iy, y2:F.B }].concat(hide) }));
    if(o.nums === false) return R;
    /* the numbers: as many as there is room for, every one on a line of the plane */
    const A = [], T = v => vs(v, 4), e = u * .6, st = (d, per) => EVL.find(g => { if(d) return g * per >= fs * 1.5; const w = Math.max(txW(T(Math.round(F.x0 / g) * g), fs), txW(T(Math.round(F.x1 / g) * g + (g < 1 ? g : 0)), fs)); return g * per >= w + fs * .85; }) || 10000, nX = st(0, F.sx), nY = st(1, F.sy), X = R.box;
    ticks(F.x0, F.x1, nX).forEach(x => { const p = F.X(x), w = txW(T(x), fs) / 2; if((Math.abs(x) > 1e-9 || R.bx > .5) && p - w > (R.rt ? F.x : X.x0) + 3 && p + w < Math.min(X.x1, R.by > .5 || ay - F.y <= u * 1.6 ? F.R - u * 1.5 : F.R - (Math.abs(ay - F.B) < fs * 2.4 ? u * .5 : 0)) - 2) A.push({ x:p, y:R.nx, a:"middle", h:T(x), halo:R.by < .5 }); });
    ticks(F.y0, F.y1, nY).forEach(y => { const p = F.Y(y); if((Math.abs(y) > 1e-9 || R.by > .5) && p > X.y0 + (R.bx > .5 ? u * 1.7 : e * 1.5) && p < X.y1 - e * .7 && !(o.skY && o.skY.some(v => Math.abs(F.Y(v) - p) < u * .5 + fs * .3))) A.push({ x:R.ny, y:p + fs * .35, a:"end", h:T(y), halo:R.bx < .5 }); });
    if(R.bx < .5 && R.by < .5) A.push({ x:R.ny + fs * .06, y:R.nx, a:"end", h:"0", halo:true });
    sp.push({ t:"nums", k:"nums" + key, list:A, fs, o:op, z:2, c:COL.line });
    if(o.names !== false){ const nm = (k, x, y, t) => sp.push(txS(k + key, x, y, t, { fs:fs * 1.2, c:t === "x" ? CX : CY, cls:"mt it", o:op, fix:true, own:true, z:2 })); nm("axx", F.R - u * .7, R.by < .5 && ay - F.y > u * 1.6 ? ay - u * .5 : R.nx, "x"); nm("axy", R.bx < .5 ? ax + (F.R - ax < u * 1.4 ? -1 : 1) * u * .72 : ax - R.wide * .5, F.y + (R.by > .5 && R.up ? R.ix - F.y : 0) + u * 1.02, "y"); }
    return R;
  }
  /* where a line goes into and out of the frame, or only from x0 to x1 */
  function evL(F, m, b, x0, x1){
    let a = Math.max(F.x0, x0 == null ? -1e9 : x0), z = Math.min(F.x1, x1 == null ? 1e9 : x1); if(m){ const L = [(F.y0 - b) / m, (F.y1 - b) / m].sort((p, q) => p - q); a = Math.max(a, L[0]); z = Math.min(z, L[1]); } else if(b < F.y0 || b > F.y1) return null; return z > a ? [[a, m * a + b], [z, m * z + b]] : null;
  }
  const inR = (R, F, p, g) => { const X = F.X(p[0]), Y = F.Y(p[1]), B = R.box; g = g || 0; return X > B.x0 - g && X < B.x1 + g && Y > B.y0 - g && Y < B.y1 + g; };
  function manyS(sp, key, F, R, L, o){ o = o || {}; const r = f1(o.r || G.u * .2), t = o.t == null ? 1 : o.t, n = L.length; let h = ""; L.forEach((p, i) => { const e = t >= 1 ? 1 : seg(t, i / n * .75, i / n * .75 + .25); if(e > 0 && inR(R, F, p)) h += `<circle cx="${f1(F.X(p[0]))}" cy="${f1(F.Y(p[1]) - (1 - e) * G.u * 1.6)}" r="${r}"${e < 1 ? ` opacity="${e.toFixed(2)}"` : ""}/>`; }); if(h) sp.push(rawS(key, `<g fill="${o.c || COL.ans}">${h}</g>`, { z:o.z || 2, o:o.o == null ? 1 : o.o })); }
  /* a point at one end of a gap, with its pair */
  function postS(sp, key, F, R, p, o){ o = o || {}; if(!inR(R, F, p, 2)) return; const u = G.u; ptS(sp, key, F, p, Object.assign({ h:o.h == null ? prT(p) : o.h, c:COL.ans, r:u * .4, fs:u * 1.12, off:o.off || [1, 1] }, o)); }
  /* how far a point is above or below the line, straight up and down */
  function gapS(sp, key, F, R, x, y0, y1, c, words, o){
    o = o || {}; const u = G.u, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, X = F.X(x), A = clamp(F.Y(y0), R.box.y0, R.box.y1), B = clamp(F.Y(lerp(y0, y1, t)), R.box.y0, R.box.y1), d = Math.sign(B - A), h = Math.min(u * .42, Math.abs(B - A) * .45), w = h * .72; if(Math.abs(B - A) < 1.5) return;
    sp.push(rawS(key, `<path d="M${f1(X)} ${f1(A)}V${f1(B - d * h * .8)}" stroke="${c}" stroke-width="${f1(Math.max(2.6, u * .18))}"/><path d="M${f1(X)} ${f1(B)}l${f1(-w)} ${f1(-d * h * 1.25)}h${f1(2 * w)}Z" fill="${c}"/>`, { z:2, o:op, lines:[{ x1:X, y1:A, x2:X, y2:B }] }));
    if(words && t > .7){ const fs = u * .98, W = txW(words, fs, "ui") / 2 + u * .5, y = (A + F.Y(y1)) / 2 + fs * .35, s = o.side || (X > (F.x + F.R) / 2 ? -1 : 1); sp.push(txS(key + "t", X + s * W, y, words, { fs, c, cls:"ui", pri:8, o:op * seg(t, .7, 1), alts:[{ x:X - s * W, y, pen:2 }, { x:X + s * W, y:y - fs * 1.2, pen:3 }, { x:X + s * W, y:y + fs * 1.2, pen:3 }, { x:X - s * W, y:y + fs * 1.2, pen:4 }] })); }
  }
  /* from a number on the y-axis across to the line, then down (or up) to the x-axis; back: the other way round. t: 0 to .5 the first part, .5 to 1 the second */
  function wayS(sp, key, F, R, p, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, P = F.P(p), A = o.back ? [P[0], R.ix] : [R.iy, P[1]], B = o.back ? [R.iy, P[1]] : [P[0], R.ix], sw = Math.max(3, u * .22), a = clamp(t / .5, 0, 1), b = clamp((t - .5) / .5, 0, 1), hd = (q, d, c) => { const g = Math.min(u * .46, 11), n = [-d[1], d[0]], bk = [q[0] - d[0] * g * 1.5, q[1] - d[1] * g * 1.5]; return `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(bk[0] + n[0] * g * .8)} ${f1(bk[1] + n[1] * g * .8)}L${f1(bk[0] - n[0] * g * .8)} ${f1(bk[1] - n[1] * g * .8)}Z" fill="${c}"/>`; };
    const leg = (k, q, w, e, c) => { const d = dist(q, w); if(e <= .02 || d < 3) return; const z = lerp2(q, w, e), n = [(w[0] - q[0]) / d, (w[1] - q[1]) / d], s = Math.min(u * .5, d * e * .6); sp.push(rawS(key + k, `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(z[0] - n[0] * s)} ${f1(z[1] - n[1] * s)}" stroke="${c}" stroke-width="${f1(sw)}" stroke-dasharray="${f1(u * .5)} ${f1(u * .32)}"/>${hd(z, n, c)}`, { z:2, o:op, lines:[{ x1:q[0], y1:q[1], x2:z[0], y2:z[1] }] })); };
    leg("a", A, P, a, o.back ? CX : CY); leg("b", P, B, b, o.back ? CY : CX);
  }


  /* ================= relate/race.js: two or more lines side by side, as a race, a table and a graph (the Stage 4 Linear relationships series) =================
     After between.js and every.js. A line is { m, b }: the step and the start. The first line is green, the second violet, then blue, amber and pink (RC). An equation is written in the colour of its line; x and y are left plain, because the second line is violet.
       words      eqL(i, L, w) an equation as HTML in line i’s colour (w 1: the start first, 3 + 2x) · eqN the same in ink · eqT(L, w) for the board · pkH(p), pkT(p) a pair in ink · subN(L, x) with x put in: 2 × 3 + 1
       what is so meetL(A, B) → { par, same, gap } or { x, y }
       pictures   raceF(b, yr, n) the frame: two lanes of tiles at the left, and a plane with the same heights · raceS(sp, b, R, o) the race after o.t claps: o = { t:[ana, ben], n claps across, jn how much of the lines is drawn, gap how clearly the gap shows, dots }
                  tagS(sp, key, F, L, words, c, o) words beside a line, where there is room · tagR the same, along the line · crossS the ring where two lines cross · gapV(sp, key, F, x, y0, y1, words, o) a gap between two lines, straight up and down
                  tabF(b, T) where a table goes · tabS2(sp, key, W, T, o) the table: T = { h:[heads], c:[colours], rows:[[x, y, y]] }, o = { t how many rows are there (0 to 1), hot a row, arrow after which row a line goes across, o } */
  const RC = [COL.ans, COL.live, COL.waterD, "#b45309", "#be185d"], NAM = ["Ana", "Ben"];
  const PXH = { x:`<i class="lv">x</i>` }, PXT = { x:"~x~" }, yH = `<i class="lv">y</i>`;
  const exW = (L, K, w) => w === 1 && L.m > 0 && L.b ? `${vs(L.b, 3)} + ${L.m === 1 ? "" : vs(L.m, 3)}${K.x}` : exP(L.m, L.b, K);
  const eqN = (L, w) => `<span class="nw eqn">${yH} = ${exW(L, PXH, w)}</span>`, eqL = (i, L, w) => `<span class="nw eqn ln${i}">${yH} = ${exW(L, PXH, w)}</span>`, eqT = (L, w) => `~y~ = ${exW(L, PXT, w)}`;
  const pkT = p => `(${vs(p[0], 4)}, ${vs(p[1], 4)})`, pkH = p => `<span class="nw pr">${pkT(p)}</span>`;
  const subN = (L, x) => { const a = Math.abs(L.m), X = x < 0 ? `(${vs(x, 4)})` : vs(x, 4); if(!L.m) return `<span class="nw eqn">${vs(L.b, 3)}</span>`; const t = (a === 1 ? "" : `${vs(a, 3)} × `) + X; return `<span class="nw eqn">${L.m < 0 && L.b > 0 ? `${vs(L.b, 3)} ${MINUS} ${t}` : `${L.m < 0 ? MINUS : ""}${t}${L.b ? ` ${L.b < 0 ? MINUS : "+"} ${vs(Math.abs(L.b), 3)}` : ""}`}</span>`; };
  const yAt = (L, x) => r6(L.m * x + L.b);
  function meetL(A, B){ const d = r6(A.m - B.m), e = r6(B.b - A.b); if(!d) return { par:true, same:!e, gap:Math.abs(e) }; const x = e / d; return { x:r6(x), y:r6(A.m * x + A.b) }; }

  /* ---------------- the race: the lanes are looked at from above, and tile 6 is as high as 6 on the graph ---------------- */
  function raceF(b, yr, n){
    const u = G.u, nar = b.w < 430, lw = clamp(b.w * .074, 27, u * 3), gp = lw * .24, gut = nar ? u * 1.1 : u * 2.5, hd = u * 1.55, ft = u * 1.45, LW = 2 * lw + gp + gut, bx = { x:b.x + LW, y:b.y + hd, w:b.w - LW, h:b.h - hd - ft }, F = evF(bx, evW(bx, [0, n], yr, txW(yr[0] < 0 ? MINUS + "10" : "20", evFs())));
    return Object.assign(F, { lx:[b.x + lw / 2, b.x + lw * 1.5 + gp], lw, gx:b.x + 2 * lw + gp + u * .75, nar, y0:yr[0], yM:yr[1], top:b.y });
  }
  function laneS(sp, F, at){
    const u = G.u, s = F.sy, f0 = Math.min(s * .66, F.lw * .5, u * 1.05), st = f0 >= 10.8 ? 1 : s * 2 > 14 ? 2 : 5, fs = Math.max(10.8, f0); let h = "", tx = "";
    F.lx.forEach((x, i) => { for(let k = F.y0; k <= F.yM; k++){ const y = F.Y(k); h += `<rect x="${f1(x - F.lw / 2)}" y="${f1(y - s / 2 + .7)}" width="${f1(F.lw)}" height="${f1(s - 1.4)}" rx="${f1(Math.min(4, s * .16))}" fill="${k % 2 ? "#eef2f7" : "#e2e8f0"}"/>`; if(k % st === 0 && !(at && Math.abs(F.Y(at[i]) - y) < Math.min(F.lw * .44, u * 1.06) + fs * .3)) tx += `<text x="${f1(x)}" y="${f1(y + fs * .36)}" font-size="${f1(fs)}" text-anchor="middle" class="mt" fill="#64748b">${vs(k)}</text>`; } });
    sp.push(rawS("lanes", h + tx, { z:0 })); F.lx.forEach((x, i) => capS(sp, "nm" + i, x, F.top + u * 1.02, NAM[i], { fs:Math.min(u * 1.02, F.lw * .52), c:RC[i] }));
  }
  /* a walker: a round badge with a letter. It hops from tile to tile, and leaves its footprints */
  function tokS(sp, F, i, pos, up, o){
    const u = G.u, out = Math.max(F.y0 - pos, pos - F.yM), r = Math.min(F.lw * .44, u * 1.06), x = F.lx[i] + up * F.lw * .3 * (i ? 1 : -1), y = F.Y(pos); if(out >= 1) return; const R_ = r * (1 + up * .22);
    sp.push(rawS("tk" + i, `<circle cx="${f1(x + 1)}" cy="${f1(y + 2 + up * u * .5)}" r="${f1(R_)}" fill="#0f172a" opacity=".18"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R_)}" fill="${RC[i]}" stroke="#fff" stroke-width="2.2"/><text x="${f1(x)}" y="${f1(y + R_ * .38)}" font-size="${f1(R_ * 1.08)}" text-anchor="middle" font-weight="900" font-family="system-ui,sans-serif" fill="#fff">${NAM[i][0]}</text>`, { z:4, o:(o == null ? 1 : o) * (out > 0 ? 1 - out : 1) }));
  }
  const dmS = (x, y, r) => `M${f1(x)} ${f1(y - r)}L${f1(x + r)} ${f1(y)}L${f1(x)} ${f1(y + r)}L${f1(x - r)} ${f1(y)}Z`;
  /* the marks of one line: round for the first, diamonds for the second, so two on one place both show */
  const mkP = (i, x, y, r) => i % 2 ? `<path d="${dmS(x, y, r * 1.32)}"/>` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/>`;
  function raceS(sp, b, R, o){
    const u = G.u, T = o.t, n = o.n, F = raceF(b, R.yr, n), L = R.L, jn = o.jn || 0, D = evS(sp, F, { names:false, lines:jn > 0 ? L.map((l, i) => ({ m:l.m, b:l.b, x0:0, x1:n, c:RC[i], t:jn, sw:Math.max(2.8, u * .18), o:.85 })) : [] });
    /* where each of them is now: the numbers under a walker are left out */
    laneS(sp, F, L.map((l, i) => { const t = T[i], k = Math.floor(t + 1e-6), f = t - k; return lerp(yAt(l, k), yAt(l, Math.min(n, k + 1)), ease(f > 0 ? seg(f, .12, .88) : 0)); }));
    capS(sp, "ty", F.x + 2, F.top + u * 1.02, "Tile", { a:"start", fs:Math.max(u * .88, 10.8) }); capS(sp, "tx", F.R - 2, F.B + u * 1.2, "Claps", { a:"end", c:CX, fs:Math.max(u * .88, 10.8) });
    L.forEach((l, i) => {
      const t = T[i], k = Math.floor(t + 1e-6), f = t - k, e = f > 0 ? seg(f, .12, .88) : 0, at = j => yAt(l, j), pos = lerp(at(k), at(Math.min(n, k + 1)), ease(e)), up = Math.sin(Math.PI * e); let ft = "", dt = "";
      for(let j = 0; j < k + (e > 0 ? 1 : 0); j++){ const y = F.Y(at(j)); if(at(j) < R.yr[0] || at(j) > R.yr[1]) continue; const w = Math.min(F.lw * .1, F.sy * .16), q = F.lw * .17; ft += [-1, 1].map(s => `<ellipse cx="${f1(F.lx[i] + s * q)}" cy="${f1(y - s * w * .8)}" rx="${f1(w)}" ry="${f1(w * 1.9)}"/>`).join(""); }
      if(ft) sp.push(rawS("ft" + i, `<g fill="${RC[i]}" opacity=".34">${ft}</g>`, { z:1 }));
      if(o.dots !== false){ for(let j = 0; j <= k; j++){ const y = at(j); if(y < R.yr[0] - .01 || y > R.yr[1] + .01) continue; const a = j === k && j > 0 && f <= 0 && o.pop != null ? .6 + .4 * o.pop : 1; dt += mkP(i, F.X(j), F.Y(y), u * .33 * a * (i === 0 && j <= Math.floor(T[1] + 1e-6) && Math.abs(y - yAt(L[1], j)) < 1e-6 ? 1.75 : 1)); } if(dt) sp.push(rawS("dt" + i, `<g fill="${RC[i]}" stroke="#fff" stroke-width="1.4">${dt}</g>`, { z:3 })); }
      if(o.dots !== false && e === 0 && at(k) >= R.yr[0] && at(k) <= R.yr[1] && o.lev !== 0) sp.push(lnS("lv" + i, [F.lx[i] + F.lw * .5, F.Y(at(k))], [F.X(k) - u * .4, F.Y(at(k))], RC[i], { sw:1.8, dash:"3 6", o:.55, z:1 }));
      tokS(sp, F, i, pos, up, 1);
    });
    if(o.gap > .02){ const a = yAt(L[0], T[0]), z = yAt(L[1], T[1]); if(Math.abs(a - z) > .01 && T.every(isInt) && [a, z].every(v => v >= R.yr[0] && v <= R.yr[1])) gapV(sp, "gp", F, null, Math.min(a, z), Math.max(a, z), vs(Math.abs(r6(a - z))), { X:F.gx, o:o.gap, side:F.nar ? 0 : 1 }); }
    return { F, D };
  }
  /* a gap, with an arrow at each end. X on the board, or x on the plane */
  function gapV(sp, key, F, x, y0, y1, words, o){
    o = o || {}; const u = G.u, X = o.X == null ? F.X(x) : o.X, A = F.Y(y0), B = F.Y(y1), c = o.c || CPT, h = Math.min(u * .42, Math.abs(A - B) * .34), w = h * .62, op = o.o == null ? 1 : o.o; if(Math.abs(A - B) < 3 || op <= .02) return; const s = A > B ? 1 : -1;
    sp.push(rawS(key, `<path d="M${f1(X)} ${f1(A - s * h)}V${f1(B + s * h)}" stroke="${c}" stroke-width="${f1(Math.max(2.2, u * .14))}"/><path d="M${f1(X)} ${f1(A)}l${f1(-w)} ${f1(-s * h * 1.3)}h${f1(2 * w)}ZM${f1(X)} ${f1(B)}l${f1(-w)} ${f1(s * h * 1.3)}h${f1(2 * w)}Z" fill="${c}"/>`, { z:2, o:op, lines:[{ x1:X, y1:A, x2:X, y2:B }] }));
    if(words && o.side !== 0){ const fs = o.fs || u * 1.02, W = txW(words, fs) / 2 + u * .66; sp.push(txS(key + "t", X + (o.side || 1) * W, (A + B) / 2 + fs * .35, words, { fs, c, o:op, pri:8, own:true, alts:[{ x:X - (o.side || 1) * W, y:(A + B) / 2 + fs * .35, pen:3 }] })); }
  }
  /* words beside a line: near its far end, on the side with more room */
  function tagS(sp, key, F, L, words, c, o){
    o = o || {}; if(o.o != null && o.o <= .02) return; const u = G.u, fs = o.fs || u * 1.06, w = txW(words, fs, o.cls), E = evL(F, L.m, L.b, o.x0, o.x1); if(!E) return; const A = F.P(E[0]), B = F.P(E[1]), len = dist(A, B) || 1, nx = (B[1] - A[1]) / len, ny = -(B[0] - A[0]) / len, C = [];
    /* straight out from the line, just far enough for the words to miss it: above it first, and then below */
    (o.at || [.9, .78, .66, .54, .42, .3, .18]).forEach((f, i) => { const p = lerp2(A, B, f), d = Math.abs(nx) * w / 2 + Math.abs(ny) * fs * .42 + u * .42; [1, -1].forEach((s, j) => { const q = ny > 0 ? -s : s; C.push({ x:p[0] + nx * d * q, y:p[1] + ny * d * q + fs * .34, pen:i + j * .4 }); }); });
    const M = C.filter(p => p.x - w / 2 > Math.max(F.x + 5, o.x0 != null ? F.X(o.x0) + u * .3 : 0) && p.x + w / 2 < F.R - u * 1.25 && p.y - fs > F.y + 2 && p.y < F.B - 5).sort((a, z) => a.pen - z.pen); if(!M.length) return; sp.push(txS(key, M[0].x, M[0].y, words, Object.assign({ fs, c, alts:M.slice(1), pri:o.pri || 4, z:3, o:o.o == null ? 1 : o.o }, o.cls ? { cls:o.cls } : {})));
  }
  /* words that run along a line, for lines side by side. O: the other lines, to keep away from where they cross */
  function tagR(sp, key, F, L, words, c, o){
    o = o || {}; if(o.o != null && o.o <= .02) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(words, fs), E = evL(F, L.m, L.b, o.x0, o.x1); if(!E) return; const A = F.P(E[0]), B = F.P(E[1]), len = dist(A, B), n = unit2(A, B), d = u * .42, m = w / 2 + u * 1.3; if(len < 2 * m) return; let best = null;
    /* above the line, or below it when the top of the board is too close */
    for(let j = 0; j < 34; j++){ const i = j % 17, e = j > 16 ? -(d + fs * .72) : d, s = lerp(m, len - m, i / 16), p = [A[0] + n[0] * s + n[1] * e, A[1] + n[1] * s - n[0] * e], x = F.ix(p[0]); let pen = Math.abs(i / 16 - (o.f == null ? .68 : o.f)) + (j > 16 ? 2 : 0) + (p[1] - Math.abs(n[1]) * w / 2 - fs * .8 < F.y + 2 ? 5 : 0); (o.O || []).forEach(z => { if(Math.abs(z.m - L.m) < 1e-9) return; const g = Math.abs(F.Y(yAt(z, x)) - p[1]) * Math.cos(Math.atan(z.m * F.sy / F.sx)); if(g < w * .6 + u) pen += 3 - g / (w + u); }); if(Math.abs(p[0] - F.X(0)) < w * .5 + u) pen += .6; if(Math.abs(p[1] - F.Y(0)) < w * .4) pen += .3; if(!best || pen < best.pen) best = { pen, p }; }
    sp.push(txS(key, best.p[0], best.p[1], words, { fs, c, rot:Math.atan2(n[1], n[0]) * 180 / Math.PI, fix:true, own:true, z:3, o:o.o == null ? 1 : o.o }));
  }
  function crossS(sp, key, F, D, p, o){ o = o || {}; const u = G.u, t = o.o == null ? 1 : o.o; if(t <= .02 || !inR(D, F, p, 3)) return; const P = F.P(p), r = u * .72; sp.push(rawS(key + "r", `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="#fff" fill-opacity=".2" stroke="${CPT}" stroke-width="${f1(Math.max(2.6, u * .19))}"/>`, { z:4, o:t })); if(o.h !== "") { const fs = u * 1.16, h = o.h || pkT(p), C = roundP(P, txW(h, fs), fs, r + u * .1, o.off || [1, 0]); sp.push(txS(key + "t", C[0].x, C[0].y, h, { fs, c:CPT, pri:9, alts:C.slice(1), z:4, o:t })); } }

  /* ---------------- a table ---------------- */
  function tabF(b, T){
    const u = G.u, n = T.rows.length; let rh = Math.min(u * 2.05, b.h / (n + 1.12)), fs = Math.min(u * 1.14, rh * .66), W; for(let i = 0; i < 12; i++){ W = T.h.map((h, j) => Math.max(txW(h, fs), ...T.rows.map(r => txW(vs(r[j], 4), fs))) + fs * 1.5); if(W.reduce((a, z) => a + z, 0) <= b.w || fs < 11) break; fs *= .93; } fs = Math.max(fs, 10.8);
    const w = W.reduce((a, z) => a + z, 0), h = rh * (n + 1.12); return { x:b.x + Math.max(0, (b.w - w) / 2), y:b.y + Math.max(0, (b.h - h) / 2), w, h, W, rh, fs, hh:rh * 1.12 };
  }
  function tabS2(sp, key, W, T, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .02) return; const n = T.rows.length, t = o.t == null ? 1 : o.t, xs = W.W.reduce((a, w) => a.concat(a[a.length - 1] + w), [W.x]), ry = i => W.y + W.hh + W.rh * i; let h = `<rect x="${f1(W.x)}" y="${f1(W.y)}" width="${f1(W.w)}" height="${f1(W.h)}" rx="9" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><path d="M${f1(W.x)} ${f1(ry(0))}V${f1(W.y + 9)}q0 -9 9 -9H${f1(W.x + W.w - 9)}q9 0 9 9V${f1(ry(0))}Z" fill="#eaf0f7"/>`;
    if(o.hot != null && o.ho !== 0) h += `<rect x="${f1(W.x + 2)}" y="${f1(ry(o.hot) + 1)}" width="${f1(W.w - 4)}" height="${f1(W.rh - 2)}" fill="${o.hc || "#fce7f3"}" opacity="${(o.ho == null ? 1 : o.ho).toFixed(2)}"/>`; for(let i = 0; i < n; i++) h += `<path d="M${f1(W.x)} ${f1(ry(i))}H${f1(W.x + W.w)}" stroke="${i ? "#e2e8f0" : "#94a3b8"}" stroke-width="${i ? 1 : 1.6}"/>`; xs.slice(1, -1).forEach(x => { h += `<path d="M${f1(x)} ${f1(W.y)}V${f1(W.y + W.h)}" stroke="#cbd5e1" stroke-width="1.2"/>`; });
    if(o.arrow != null){ const y = ry(o.arrow + 1), g = W.fs * .55, a = (o.ao == null ? 1 : o.ao).toFixed(2); h += `<g opacity="${a}"><path d="M${f1(W.x)} ${f1(y)}H${f1(W.x + W.w)}" stroke="${CPT}" stroke-width="${f1(Math.max(2.6, W.fs * .18))}"/><path d="M${f1(W.x)} ${f1(y)}l${f1(-g * 1.5)} ${f1(-g)}v${f1(2 * g)}ZM${f1(W.x + W.w)} ${f1(y)}l${f1(g * 1.5)} ${f1(-g)}v${f1(2 * g)}Z" fill="${CPT}"/></g>`; }
    T.rows.forEach((r, i) => r.forEach((v, j) => { const a = seg(t, i / n, (i + .8) / n); if(a > .02) h += `<text x="${f1((xs[j] + xs[j + 1]) / 2)}" y="${f1(ry(i) + W.rh * .5 + W.fs * .36)}" font-size="${f1(W.fs)}" text-anchor="middle" class="mt" fill="${T.c[j]}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}>${vs(v, 4)}</text>`; }));
    sp.push(rawS(key, h, { z:2, o:op })); T.h.forEach((x, j) => sp.push(txS(key + "h" + j, (xs[j] + xs[j + 1]) / 2, W.y + W.hh * .5 + W.fs * .36, x, { fs:W.fs, c:T.c[j], fix:true, own:true, halo:false, z:3, o:op })));
  }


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


  /* =====================================================================
     THE QUESTIONS.  A line is { m, b }: y = mx + b. L[0] is the green one, L[1] the violet one
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], hf = Math.random, sgn = () => hf() < .5 ? -1 : 1, same = (a, b) => Math.abs(a - b) < 1e-6;
  const N = (v, dp) => `<span class="nw">${vs(v, dp || 4)}</span>`, xI = PXH.x, yI = yH, xe = v => `<span class="nw">${xI} = ${vs(v, 4)}</span>`, ye = v => `<span class="nw">${yI} = ${vs(v, 4)}</span>`, calcL = (L, x) => !L.m ? `<span class="cal">${vs(L.b, 4)}</span>` : `<span class="cal">${subN(L, x)}<wbr> = ${vs(yAt(L, x), 4)}</span>`;
  const nz = (a, b) => { let n; do n = rnd(a, b); while(!n); return n; }, ln = (m, b) => ({ m, b }), pl = (n, w) => `${N(n)} ${w}${n === 1 ? "" : "s"}`, sq = (a, b) => a.m === b.m && a.b === b.b;
  const swapL = L => hf() < .5 ? L : [L[1], L[0]], until = f => { for(let i = 0; i < 4000; i++){ const v = f(); if(v) return v; } return null; };

  /* ---------------- tab 1: a race. t: at level at a clap · bw between two claps · par the gap never changes · grow it gets bigger ---------------- */
  function mkRc(l){
    const T = pick({ sweet:["at", "at", "at", "par"], mild:["bw", "bw", "meet", "meet", "par"], med:["low", "low", "stand", "bw", "grow", "meet"], spicy:["bwm", "grow", "low"] }[l]);
    return until(() => {
      let f, c; if(T === "at"){ const g = rnd(1, 3), n = rnd(2, 5); c = ln(0, rnd(0, 2)); f = ln(rnd(1, 2), c.b + g * n); c.m = f.m + g; if(c.m > 4) return null; }
      else if(T === "bw"){ const n = pick([3, 3, 5, 5, 7]); c = ln(0, rnd(0, 3)); f = ln(rnd(1, 2), c.b + n); c.m = f.m + 2; }
      else if(T === "meet" || T === "bwm"){ const k = T === "bwm" ? pick([1.5, 2.5, 3.5]) : rnd(2, 5); f = ln(-rnd(1, 2), rnd(9, 18)); c = ln(rnd(1, 3), rnd(0, 3)); if(!same((f.b - c.b) / (c.m - f.m), k)) return null; }
      else if(T === "low"){ const g = rnd(1, 3), n = rnd(3, 6); c = ln(0, -rnd(3, 8)); f = ln(rnd(1, 2), c.b + g * n); if(f.b < -2 || f.b > 6) return null; c.m = f.m + g; if(c.m > 4) return null; }
      else if(T === "stand"){ const n = rnd(3, 6), m = rnd(1, 3); c = ln(m, rnd(-4, 2)); f = ln(0, c.b + m * n); if(f.b < 5) return null; }
      else if(T === "grow"){ const g = rnd(1, 2); c = ln(1, rnd(0, 2)); f = ln(1 + g, c.b + g * rnd(1, 3)); }
      else { const m = rnd(1, 3); c = ln(m, rnd(0, 2)); f = ln(m, c.b + rnd(2, 6)); }
      const q = { kind:"rc", L:swapL([f, c]) }, R = rcOf(q); return R.yr[1] - R.yr[0] <= 25 ? q : null;
    });
  }
  /* working backwards: level after n claps. What is the other step? */
  function mkRb(l){ return until(() => { const n = rnd(3, 5), a = ln(pick([1, 2, 3, -1, -2]), rnd(1, 16)), y = yAt(a, n), b = ln(pick([1, 2, 3, 4, -1, -2, 0]), 0); b.b = y - b.m * n; if(b.m === a.m || y < 3 || y > 18 || b.b < 0 || b.b > 20 || Math.abs(b.b - a.b) < 2) return null; const K = swapL([a, b]), q = { kind:"rb", L:K, n, u:K.indexOf(b) }, R = rcOf(q); return R.yr[1] - R.yr[0] <= 24 ? q : null; }); }
  function rcOf(q){ const X = meetL(q.L[0], q.L[1]), on = !X.par && X.x > 0, n = Math.max(4, on ? Math.ceil(X.x) + 2 : 5), Y = q.L.flatMap(z => [z.b, yAt(z, n)]); return { X, on, n, yr:[Math.min(0, ...Y), Math.max(...Y) + 1] }; }

  /* ---------------- tab 2: three lines. par the same step · fan the same start · mix two of each · odd one that doesn’t belong ---------------- */
  const VW = { sweet:{ xr:[0, 6], yr:[0, 20] }, mild:{ xr:[0, 6], yr:[0, 16] }, med:{ xr:[-5, 5], yr:[-12, 12] }, spicy:{ xr:[-5, 5], yr:[-12, 12] } };
  const difs = (n, f) => { const o = []; let i = 0; while(o.length < n && i++ < 900){ const v = f(); if(!o.some(z => same(z, v))) o.push(v); } return o; }, spr = (A, d) => A.every((a, i) => A.every((z, j) => i === j || Math.abs(a - z) >= d));
  function mkFa(l, T){
    const V = VW[l], step = () => ({ sweet:() => rnd(1, 4), mild:() => pick([-2, -1, .5, 1, 2]), med:() => pick([-4, -3, -2, -1, 1, 2, 3, 4, 0]) })[l === "spicy" ? "med" : l](), st = () => ({ sweet:() => rnd(0, 9), mild:() => rnd(2, 14), med:() => rnd(-7, 7) })[l === "spicy" ? "med" : l]();
    return until(() => {
      let L, nx; if(T === "par"){ const m = step(), B = difs(4, st); if(!m || !spr(B, 2) || l === "sweet" && m > 2 || l === "mild" && m < 0 && Math.min(...B) < 6 || l === "mild" && m > 1) return null; L = B.slice(0, 3).map(b => ln(m, b)); nx = [ln(m, B[3]), ln(m + (m === -1 ? -1 : 1), B[1]), ln(B[0] === m || !B[0] ? m + 2 : B[0], m)]; }
      else if(T === "fan"){ const b = st(), M = difs(4, step); if(!b || l === "sweet" && (b > 5 || b < 1) || l === "mild" && (b < 5 || b > 9) || Math.abs(b) > 5 && l === "med" || M.slice(0, 3).some((m, i) => M.slice(0, 3).some((z, j) => i !== j && Math.abs(m) === Math.abs(z)))) return null; L = M.slice(0, 3).map(m => ln(m, b)); nx = [ln(M[3], b), ln(M[0], b + 2), ln(b, M[1])]; if(!M[3]) return null; }
      else { const [m, m2] = difs(2, step), [b, b2] = difs(2, st); if(!m || !m2 || Math.abs(b - b2) < 3 || l === "mild" && (b < 3 || b2 < 3 || b > 11 || b2 > 11) || Math.abs(b) > 6 && l !== "mild" || Math.abs(b2) > 6 && l !== "mild") return null; L = [ln(m, b), ln(m, b2), ln(m2, b)]; const s = shuffle([0, 1, 2]); L = s.map(i => L[i]); const X = L.flatMap((a, i) => L.slice(i + 1).map(z => meetL(a, z))).filter(z => !z.par); if(X.some(z => z.x && z.x > V.xr[0] - .5 && z.x < V.xr[1] + .5 && !isInt(r6(z.x * 2)))) return null; return { kind:"fa", T, L }; }
      if(L.concat(nx).some(z => Math.abs(z.b) > 14 || Math.abs(z.m) > 9) || nx.some((a, i) => nx.some((z, j) => i !== j && sq(a, z)) || L.some(z => sq(a, z)))) return null; if(T === "fan" && nx[1].b === L[0].b) return null; return { kind:"fa", T, L, nx };
    });
  }
  /* four lines, some written with the start first. Three have the same step */
  function mkOd(l){ return until(() => { const m = pick(l === "spicy" ? [2, 3, -2, -3] : [1, 2, 3]), B = difs(3, () => l === "spicy" ? nz(-6, 6) : rnd(1, 9)), m2 = m > 0 ? pick([m + 1, m + 2, m - 1]) : pick([m + 1, m - 1, -m]), b2 = Math.abs(m) + (hf() < .5 ? 0 : 1); if(!m2 || !spr(B, 2)) return null; const L = B.map(b => ln(m, b)).concat([ln(m2, pick([m, b2, B[0]]))]), W = [0, m > 0 && B[1] > 0 ? 1 : 0, 0, m2 > 0 && L[3].b > 0 ? 1 : 0]; if(!L[3].b || !W[1] && !W[3] || L[3].b < -6 || L[3].b > 9 || L.slice(0, 3).some(z => sq(z, L[3]))) return null; const s = shuffle([0, 1, 2, 3]); return { kind:"od", L:s.map(i => L[i]), w:s.map(i => W[i]) }; }); }
  const mk2 = l => l === "sweet" ? mkFa(l, pick(["par", "fan"])) : l === "mild" ? mkFa(l, pick(["par", "fan", "mix"])) : l === "med" ? mkFa(l, pick(["par", "fan", "mix", "mix"])) : hf() < .6 ? mkOd(l) : mkFa("med", "mix");

  /* ---------------- tab 3: two equations. at a row of the table · bw between two rows ---------------- */
  function mkMt(l, T){
    return until(() => {
      const med = l === "med" || l === "spicy", st = l === "sweet" ? 1 : T === "bw" ? pick(med ? [2, 5, 5] : [2]) : 1; let a, b;
      if(l === "sweet"){ a = ln(rnd(1, 3), rnd(0, 9)); b = ln(rnd(1, 4), rnd(0, 9)); } else if(l === "mild"){ a = ln(rnd(1, 3), rnd(0, 6)); b = ln(-rnd(1, 2), rnd(8, 16)); } else { a = ln(nz(-3, 3), nz(-6, 6)); b = ln(nz(-3, 3), nz(-6, 6)); }
      const X = meetL(a, b); if(X.par || !isInt(r6(X.x * st)) || (T === "bw") === isInt(X.x)) return null; const x = X.x; if(med ? Math.abs(x) > 2.9 || Math.abs(X.y) > 10 || !x : x < 1 || x > (T === "bw" ? 4.9 : 5) || X.y > 18 || X.y < 1) return null;
      const x0 = med ? -3 : 0, x1 = med ? 3 : 6, Y = [a, b].flatMap(z => [yAt(z, x0), yAt(z, x1)]); if(!med && Math.min(...Y) < -4 || Math.max(...Y.map(Math.abs)) > 26) return null; return { kind:"mt", L:swapL([a, b]), x0, x1 };
    });
  }
  /* it looks as if they cross at a grid point. They cross a tenth away */
  function mkNm(){ return until(() => { const m = pick([3, 4, 5, 6]), a = ln(m, rnd(1, 4)), x = rnd(2, 3), c = yAt(a, x), s = sgn(), b = ln(m - 10, 0); b.b = c + s - b.m * x; const X = meetL(a, b); if(b.b > 40 || !isInt(r6(X.x * 10))) return null; return { kind:"nm", L:[a, b], p:[x, c] }; }); }
  /* working backwards: where they cross, and one step to find */
  function mkWb(){ return until(() => { const a = ln(nz(-3, 3), nz(-5, 6)), x = pick([-3, -2, 2, 3, 4]), y = yAt(a, x), m = nz(-4, 4), b = ln(m, y - m * x); if(m === a.m || !b.b || Math.abs(b.b) > 12 || Math.abs(y) > 11 || b.b === a.b) return null; return { kind:"wb", L:[a, b], x }; }); }
  const mk3 = l => l === "sweet" ? mkMt(l, "at") : l === "mild" ? mkMt(l, hf() < .55 ? "bw" : "at") : l === "med" ? hf() < .3 ? mkNm() : mkMt(l, hf() < .7 ? "bw" : "at") : hf() < .5 ? mkNm() : mkWb();

  /* ---------------- tab 4: a pair of deals, a value of x to try first, and what happens if one start changes ---------------- */
  const LK = { sweet:"s", mild:"m", med:"d", spicy:"p" };
  function useOf(D){
    const [A, B] = D.L, X = meetL(A, B), on = !X.par && X.x > 0, lf = endL(D), hi = Math.min(lf - (D.dn ? 1 : 0), on ? Math.max(6, Math.ceil(X.x) + 3) : 8), c = []; for(let x = 1; x <= hi; x++) if(!same(yAt(A, x), yAt(B, x))) c.push(x); const x = pick(on && hf() < .75 ? c.filter(v => v < X.x).concat(c.filter(v => v < X.x).length ? [] : c) : c);
    /* the changed start: the crossing has to move to another whole number */
    const W = []; if(on) [0, 1].forEach(i => { for(let d = -6; d <= 6; d++){ const b = r6(D.L[i].b + d * D.bs * (D.bs === 1 ? 1 : 1)); if(!d || b <= 0 || b > D.bM || !D.L[i].b) continue; const K = D.L.map((z, j) => j === i ? ln(z.m, b) : z), Y = meetL(K[0], K[1]); if(Y.x > 0 && isInt(Y.x) && Y.x <= 14 && Y.y > 0 && !same(Y.x, X.x) && (!D.dn || Y.x < Math.min(...K.map(z => z.b / -z.m)))) W.push({ i, b, x:Y.x }); } }); W.sort((p, z) => Math.abs(p.b - D.L[p.i].b) - Math.abs(z.b - D.L[z.i].b)); return { x, w:W.length ? pick(W.slice(0, 3)) : null };
  }
  const endL = D => Math.min(99, ...D.L.filter(z => z.m < 0).map(z => z.b / -z.m));
  function mk4(l){ const V = DEALS.flatMap(d => d.v.map((v, i) => [d.id, i, v[4]])).filter(z => z[2].includes(LK[l])), id = pick([...new Set(V.map(z => z[0]))]), z = pick(V.filter(v => v[0] === id)); return { kind:"dl", id, i:z[1], u:useOf(dealOf(id, z[1])), nm:rnd(0, 9) }; }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"rc", L:[ln(1, 6), ln(3, 0)] }, mild:{ kind:"rc", L:[ln(1, 5), ln(3, 0)] }, med:{ kind:"rc", L:[ln(1, 2), ln(3, -6)] }, spicy:{ kind:"rb", L:[ln(2, 5), ln(3, 1)], n:4, u:1 } },
    2:{ sweet:{ kind:"fa", T:"par", L:[ln(2, 1), ln(2, 4), ln(2, 7)], nx:[ln(2, 9), ln(3, 4), ln(1, 2)] }, mild:{ kind:"fa", T:"fan", L:[ln(2, 6), ln(.5, 6), ln(-1, 6)], nx:[ln(-2, 6), ln(2, 8), ln(6, .5)] }, med:{ kind:"fa", T:"mix", L:[ln(2, 3), ln(-1, 3), ln(2, -4)] }, spicy:{ kind:"od", L:[ln(2, 3), ln(2, -5), ln(3, 2), ln(2, 7)], w:[1, 0, 0, 1] } },
    3:{ sweet:{ kind:"mt", L:[ln(2, 1), ln(1, 4)], x0:0, x1:6 }, mild:{ kind:"mt", L:[ln(2, 1), ln(-2, 11)], x0:0, x1:6 }, med:{ kind:"mt", L:[ln(3, -4), ln(-2, 2)], x0:-3, x1:3 }, spicy:{ kind:"nm", L:[ln(4, 1), ln(-6, 22)], p:[2, 9] } },
    4:{ sweet:{ kind:"dl", id:"gym", i:0, u:{ x:2, w:{ i:0, b:10, x:2 } }, nm:3 }, mild:{ kind:"dl", id:"candle", i:0, u:{ x:3, w:{ i:0, b:18, x:6 } }, nm:0 }, med:{ kind:"dl", id:"data", i:0, u:{ x:4, w:{ i:0, b:20, x:5 } }, nm:2 }, spicy:{ kind:"dl", id:"swim", i:2, u:{ x:3, w:{ i:0, b:18, x:3 } }, nm:4 } }
  };
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const f = { 1:() => l === "spicy" && hf() < .6 ? mkRb(l) : mkRc(l), 2:() => mk2(l), 3:() => mk3(l), 4:() => mk4(l) }[t], q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : f(); return Object.assign({ tab:t, l }, q); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; const kf = q => q.kind + (q.id || "") + (q.T || ""); for(let i = 0; i < 5; i++){ q = atLev(t, l); if(kf(q) !== lastK) break; } lastK = kf(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.T, q.L, q.n, q.u, q.w, q.nx, q.x0, q.p, q.x, q.id, q.i, q.nm, q.D]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LIN-C-01", "Creates and displays number patterns and finds graphical solutions to problems involving linear relationships", false];

  /* ---------------- what follows from the question ---------------- */
  function derive(q){
    if(q.kind === "dl"){ const D = q.D ? ownD(q.D) : dealOf(q.id, q.i); return Object.assign({ D, L:D.L }, dealR(D)); }
    const L = q.L, R = { L }; if(q.kind === "rc" || q.kind === "rb"){ Object.assign(R, rcOf(q)); R.f = L[0].b > L[1].b || L[0].b === L[1].b && L[0].m > L[1].m ? 0 : 1; R.c = 1 - R.f; R.g = Math.abs(L[0].b - L[1].b); R.cl = r6(L[R.c].m - L[R.f].m); R.wh = R.on && isInt(R.X.x); R.nl = R.on ? Math.ceil(R.X.x - 1e-9) : 3; R.ty = !R.cl ? "par" : R.on ? "lev" : "grow"; if(q.kind === "rb") R.nl = q.n; return R; }
    if(q.kind === "fa" || q.kind === "od"){ const V = VW[q.l] || q.V || VW.med; R.xr = q.xr || V.xr; R.yr = q.yr || V.yr; if(q.kind === "od"){ R.o = L.findIndex((a, i) => L.filter(z => z.m === a.m).length === 1); R.m = L.find((z, i) => i !== R.o).m; } else { R.par = []; R.fan = []; L.forEach((a, i) => L.slice(i + 1).forEach((z, j) => { if(a.m === z.m) R.par.push([i, i + 1 + j]); if(a.b === z.b) R.fan.push([i, i + 1 + j]); })); R.st = L.reduce((p, z, i) => Math.abs(z.m) > Math.abs(L[p].m) ? i : p, 0); } return R; }
    const X = R.X = meetL(L[0], L[1]); if(q.kind === "mt"){ R.wh = isInt(X.x); R.xs = Array.from({ length:q.x1 - q.x0 + 1 }, (_, i) => q.x0 + i); R.rows = R.xs.map(x => [x, yAt(L[0], x), yAt(L[1], x)]); R.at = R.xs.findIndex(x => same(x, X.x)); R.lo = Math.floor(X.x); R.il = R.xs.indexOf(R.lo); R.tn = Array.from({ length:11 }, (_, i) => { const x = r6(R.lo + i / 10); return [x, yAt(L[0], x), yAt(L[1], x)]; }); R.it = R.tn.findIndex(r => same(r[0], X.x)); }
    const xr = q.xr || (q.kind === "mt" ? [q.x0 < 0 ? -5 : 0, q.x0 < 0 ? 5 : 7] : q.kind === "nm" ? [0, 6] : [-5, 5]), Y = xr.flatMap(x => L.map(z => yAt(z, x))), cap_ = q.kind === "nm" ? 32 : q.kind === "wb" || q.x0 < 0 ? 14 : 22; R.xr = xr; R.yr = [Math.max(-cap_, Math.min(0, ...Y)), Math.min(cap_, Math.max(1, ...Y))]; if(xr[0] >= 0) R.yr[0] = Math.max(-4, R.yr[0]); if(X.y != null){ R.yr[0] = Math.min(R.yr[0], Math.floor(X.y) - 1); R.yr[1] = Math.max(R.yr[1], Math.ceil(X.y) + 1); } return R;
  }
  function dealR(D){ const [A, B] = D.L, X = meetL(A, B), on = !X.par && X.x > 0, n = Math.max(6, on ? Math.min(20, Math.ceil(X.x * 1.55)) : 0), e = D.L.map(z => z.m < 0 ? z.b / -z.m : 99), xm = Math.max(n, ...e.filter(v => v < 40).map(Math.ceil)), Y = D.L.flatMap(z => [z.b, Math.max(0, yAt(z, xm))]); return { X, on, xr:[0, xm], yr:[0, Math.max(...Y)], e, wh:on && isInt(X.x) }; }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["one", "lev", "gr", "mean", "aft", "whr", "stp", "oth", "why", "big", "nxt", "nv", "st", "odd", "how", "row", "pt", "bt", "ten", "both", "fst", "snd", "so", "yv", "sv", "use", "eqn", "same", "adv", "wif"];
  const STEPS = { rc:stepsRc, rb:stepsRb, fa:stepsFa, od:stepsOd, mt:stepsMt, nm:stepsNm, wb:stepsWb, dl:stepsDl };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, keep:true, why:{} }), EX = "Explore", nOf = q => q.l === "sweet" ? 3 : 4;
  /* the right answer, then the wrong ones that are really different from it and from each other */
  const numA = (v, yes, L, lab) => { const F = lab || (z => N(z)), O_ = [[F(v), Yes(yes)]], sd = [v]; L.forEach(z => { if(!z) return; if(typeof z[0] === "string"){ O_.push(z); return; } const w = r6(z[0]); if(!isFinite(w) || sd.some(s => same(s, w))) return; sd.push(w); O_.push([F(w), z[1]]); }); return O_; };
  const prA = (p, yes, L) => { const O_ = [[pkH(p), Yes(yes)]], sd = [p]; L.forEach(z => { if(!z) return; if(typeof z[0] === "string"){ O_.push(z); return; } if(sd.some(s => same(s[0], z[0][0]) && same(s[1], z[0][1]))) return; sd.push(z[0]); O_.push([pkH(z[0]), z[1]]); }); return O_; };

  /* ---------------- tab 1 ---------------- */
  const goW = m => !m ? "stands still" : m > 0 ? `goes ${N(m)} forward` : `goes ${N(-m)} back`, tkW = m => !m ? "stands still" : `takes ${pl(Math.abs(m), "tile")} ${m < 0 ? "back " : ""}a clap`, nmL = i => `<b class="ln${i}">${NAM[i]}</b>`, saysR = L => L.map((z, i) => `${nmL(i)} starts on tile ${N(z.b)} and ${tkW(z.m)}.`).join(" ");
  /* a crossing, or about where it is when it isn’t a tidy number */
  const tdy = X => isInt(r6(X.x * 100)) && isInt(r6(X.y * 100)), rd1 = v => Math.round(v * 10) / 10, xyP = X => tdy(X) ? [X.x, X.y] : [rd1(X.x), rd1(X.y)], xyH = X => `${tdy(X) ? "" : "about "}${pkH(xyP(X))}`;
  const clp = n => pl(n, "clap"), onT = (R, x) => `${NAM[0]} is on tile ${N(yAt(R.L[0], x))}, and ${NAM[1]} is on tile ${N(yAt(R.L[1], x))}.`;
  function stepsRc(add, q, R, set){
    const L = R.L, f = NAM[R.f], c = NAM[R.c], F = L[R.f], C = L[R.c], g = R.g, k = Math.abs(R.cl), X = R.X, g1 = r6(g - R.cl), T = R.ty, SAY = { lev:"level, and then past", par:"the gap stays the same", grow:"the gap gets bigger" };
    add("who", "On your marks", `${f} starts in front.`, { ask:holdA("What is going to happen?", [["lev", "They will be level, and then swap over"], ["par", "The gap will always be the same"], ["grow", "The gap will get bigger"]]) });
    add("one", "One clap", `The gap is ${pl(g, "tile")}.`, { ask:askD(`What will the gap be after one clap?`, numA(g1, T === "par" ? "they both move the same, so it doesn’t change." : `${c} ${goW(C.m)} and ${f} ${goW(F.m)}, so the gap is ${N(k)} ${R.cl > 0 ? "smaller" : "bigger"}.`, [C.m && g - C.m >= 0 && [g - C.m, `That is only ${c}’s step. ${f} ${F.m ? "moves as well" : "stands still"}.`], [g + (T === "par" ? F.m : R.cl), T === "par" ? `${c} moves on as well.` : `Who is moving faster? ${R.cl > 0 ? "The one behind is catching up." : "The one in front is getting away."}`], [k || C.m, k ? "That is how much the gap changes by." : "That is how far each of them goes."], F.m && [g + F.m, `That is only ${f}’s step.`], [g1 + 1, "Count the tiles between them."]], v => pl(v, "tile")), { n:nOf(q) }), w:[LINE(`Gap: ${N(g)}`), LINE(`After 1 clap: ${N(g1)}`, { gate:"one" })] });
    const nv = "They never are", ok = T === "par" ? [nv, Yes(`the gap is always ${pl(g, "tile")}.`)] : T === "grow" ? [nv, Yes(`${f} was in front, and gets ${N(k)} further away every clap.`)] : R.wh ? [clp(X.x), Yes(`the gap is ${N(g)}, and it gets ${N(k)} smaller each time. ${N(g)} ÷ ${N(k)} = ${N(X.x)}. They are both on tile ${N(X.y)}.`)] : [nv, Yes(`${c} is ${pl(Math.abs(yAt(F, R.nl - 1) - yAt(C, R.nl - 1)), "tile")} behind after ${clp(R.nl - 1)}, and ${pl(Math.abs(yAt(F, R.nl) - yAt(C, R.nl)), "tile")} in front after ${N(R.nl)}.`)];
    const W = []; [R.on && Math.abs(C.m) > 0 ? r6(g / Math.abs(C.m)) : null, R.on && !R.wh ? R.nl - 1 : R.nl + 1, R.on && !R.wh ? R.nl : R.nl - 1, g, 2, 3, 5].forEach(n => { if(n == null || !isInt(n) || n < 1 || n > 12 || R.wh && n === X.x || W.some(z => z[2] === n)) return; const a = yAt(L[0], n), z = yAt(L[1], n); W.push([clp(n), `Then ${NAM[0]} is on tile ${N(a)}, and ${NAM[1]} is on tile ${N(z)}.`, n]); });
    add("lev", "When are they level?", T === "lev" ? `The gap is getting ${N(k)} smaller every clap.` : T === "par" ? "The gap isn’t changing." : `The gap is getting ${N(k)} bigger every clap.`, { ask:askD("After how many claps are they on the same tile?", [ok, ...W.slice(0, 2).map(z => z.slice(0, 2)), ok[0] === nv ? W[2] && W[2].slice(0, 2) : [nv, `The gap gets smaller every clap, and ${N(g)} ÷ ${N(k)} is a whole number.`]].filter(Boolean), { n:nOf(q), ms:700 + 750 * Math.max(1, R.nl - 1) }), w:[SENT(R.wh ? `Level after ${clp(X.x)}, on tile ${N(X.y)}.` : T === "lev" ? "Never on the same tile after a clap." : "They are never level.", { gate:"lev", ans:R.wh })] });
    const V = { lev:SAY.lev, par:SAY.par, grow:SAY.grow };
    if(T === "lev") add("gr", "The race as a graph", "", { tipNow:() => `Every clap leaves a mark. Join them up.${verdict("who", V, T)}`, dur:1700, ask:askD("Where do the two lines cross?", prA(xyP(X), R.wh ? `after ${clp(X.x)} they are both on tile ${N(X.y)}.` : `${tdy(X) ? "" : "as near as we can read it, "}${same(X.x, R.nl - .5) ? "half way " : ""}between clap ${N(R.nl - 1)} and clap ${N(R.nl)}.`, [R.wh ? [[X.y, X.x], `Claps go across, and tiles go up.`] : [[R.nl, yAt(C, R.nl)], `After ${clp(R.nl)}, ${onT(R, R.nl).replace(/^\w/, z => z)}`], [[0, F.b], `That is where ${f} starts.`], R.wh ? [[X.x + 1, yAt(C, X.x + 1)], `Only ${c} is there.`] : [[R.nl - 1, yAt(F, R.nl - 1)], `Only ${f} is there.`], ["They don’t cross", "Look at who is higher at the start, and at the end."]]), { n:nOf(q) }), w:[LINE(cap(xyH(X)), { gate:"gr", ans:true })] });
    else add("gr", "The race as a graph", "", { tipNow:() => `Every clap leaves a mark. Join them up.${verdict("who", V, T)}`, dur:1700, ask:askD("Where do the two lines cross?", [[T === "par" ? "They never do" : "Nowhere in this race", Yes(T === "par" ? `the gap is ${N(g)} all the way along.` : "the lines get further apart.")], [pkH([0, F.b]), `That is where ${f} starts. ${c} starts on ${N(C.b)}.`], [pkH([R.n, yAt(C, R.n)]), `Only ${c} is there.`], [pkH([2, yAt(F, 2)]), `Only ${f} is there.`]], { n:nOf(q) }), w:[SENT(T === "par" ? "The same step, so the lines never cross." : "The lines get further apart.", { gate:"gr" })] });
    if(T === "lev") add("mean", R.wh ? "What does it mean?" : "Half a clap?", R.wh ? `The lines cross at ${pkT([X.x, X.y])}.` : `Nobody claps ${({ 1.5:"one and a half", 2.5:"two and a half", 3.5:"three and a half", 4.5:"four and a half", 5.5:"five and a half" })[X.x] || vs(xyP(X)[0])} times.`, { ask:askD(`What does ${pkH(xyP(X))} tell us?`, R.wh ? [[`After ${clp(X.x)} they are both on tile ${N(X.y)}`, Yes("across is the claps, and up is the tile.")], same(X.x, X.y) ? [`They both started on tile ${N(X.y)}`, `They started on tile ${N(C.b)} and tile ${N(F.b)}.`] : [`After ${clp(X.y)} they are both on tile ${N(X.x)}`, "Claps go across, and tiles go up."], [`${c} is ${pl(X.y, "tile")} in front after ${clp(X.x)}`, "Where the lines cross there is no gap at all."]] : [[`They pass each other between clap ${N(R.nl - 1)} and clap ${N(R.nl)}`, Yes("if they walked without stopping, that is when they would be side by side.")], [`They are both on tile ${N(xyP(X)[1])} after ${clp(R.nl)}`, onT(R, R.nl)], ["The graph must be wrong", "The lines go through every mark. The marks jump over the place where they cross."]], { n:3 }), w:[SENT(R.wh ? "Where the lines cross, they are level." : `They pass between clap ${N(R.nl - 1)} and clap ${N(R.nl)}.`, { gate:"mean" })] });
    const e = R.n, hi = yAt(L[0], e) > yAt(L[1], e) ? 0 : 1; if(T !== "par") add("aft", "Who is in front?", "Read it from the graph.", { ask:askD(`After ${clp(e)}, who is in front? How does the graph show it?`, [[`${NAM[hi]}, because that line is higher there`, Yes(`tile ${N(yAt(L[hi], e))} against tile ${N(yAt(L[1 - hi], e))}.`)], [`${NAM[1 - hi]}, because that line started ${L[1 - hi].b > L[hi].b ? "higher" : "lower"}`, `Look at clap ${N(e)}, not at the start.`], ["Nobody, because the lines have crossed", "They are only level where the lines cross. After that there is a gap again."]].slice(0, 3), { n:3 }), w:[SENT("The higher line is in front.", { gate:"aft" })] });
    add("live", EX, "Change the starts and the steps, and clap again.", liveD({}));
  }
  function stepsRb(add, q, R, set){
    const u = q.u, k = 1 - u, L = R.L, A = L[k], B = L[u], n = q.n, y = yAt(A, n), a = NAM[k], b = NAM[u], ch = r6(y - B.b);
    add("whr", `Where is ${a}?`, `They are level after ${clp(n)}.`, { ask:askD(`Which tile is ${a} on after ${clp(n)}?`, numA(y, `${N(A.b)}, and then ${N(Math.abs(A.m))} ${A.m < 0 ? "back" : "forward"}, ${N(n)} times.`, [[A.m * n, `That is how far ${a} goes. Where did the race start for ${a}?`], [A.b - A.m * n, "Which way is that?"], [A.b + A.m, "That is after one clap."], [y + A.m, `That is after ${clp(n + 1)}.`]], v => `Tile ${N(v)}`), { n:4, ms:700 + 600 * n }), w:[LINE(`${a}: tile ${N(y)} after ${clp(n)}`, { gate:"whr" })] });
    const stW = m => !m ? "No tiles: standing still" : `${pl(Math.abs(m), "tile")} ${m < 0 ? "back" : "forward"}`;
    add("stp", `Find ${b}’s step`, `${b} has to be on tile ${vs(y)} as well.`, { ask:askD(`${b} starts on tile ${N(B.b)}. How far does ${b} go every clap?`, numA(B.m, `from ${N(B.b)} to ${N(y)} is ${ch ? `${N(Math.abs(ch))} ${ch < 0 ? "back" : "forward"}, in ${clp(n)}. ${N(Math.abs(ch))} ÷ ${N(n)} = ${N(Math.abs(B.m))}` : "no distance at all"}.`, [[-B.m || 1, `Tile ${N(B.b)} to tile ${N(y)}: which way is that?`], [B.m + 1, `Then ${b} would be on tile ${N(B.b + n * (B.m + 1))}.`], [B.m - 1, `Then ${b} would be on tile ${N(B.b + n * (B.m - 1))}.`], [A.m, `That is ${a}’s step. They would never be level.`]], stW), { n:4, ms:700 + 600 * n }), w:[LINE(`${b}: ${N(Math.abs(B.m))} ${B.m < 0 ? "back" : "forward"} a clap`, { gate:"stp", ans:true })] });
    const m3 = [2, 1, 3, -1, 4, -2, 0].find(m => m !== A.m && m !== B.m && y - m * n >= 0 && y - m * n <= 20), O_ = [ln(m3, y - m3 * n)], W = [ln(m3 + 1, O_[0].b), ln(m3, O_[0].b + 2), ln(A.m, O_[0].b === A.b ? O_[0].b + 1 : O_[0].b)].filter((z, i, Z) => yAt(z, n) !== y && Z.findIndex(w => sq(w, z)) === i), cW = z => `Starts on ${N(z.b)}, ${tkW(z.m)}`;
    add("gr", "The race as a graph", "Every clap leaves a mark. Join them up.", { dur:1700, say:`The lines cross at ${pkH([n, y])}: after ${clp(n)}, on tile ${N(y)}.`, w:[LINE(pkH([n, y]), { ans:true })] });
    add("oth", "Somebody else", "Lots of different walkers could be there too.", { ask:askD(`Cal is on the same tile as them after ${clp(n)} too. Which one is Cal?`, [[cW(O_[0]), Yes(`${calcL(O_[0], n)}. Another line through the same point.`)], ...W.map(z => [cW(z), `${calcL(z, n)}, not ${N(y)}.`])], { n:W.length + 1 }), w:[SENT("Many lines can cross at one point.", { gate:"oth" })] });
    add("live", EX, "Change the starts and the steps, and clap again.", liveD({}));
  }

  /* ---------------- tab 2 ---------------- */
  const LKS = [["par", "Side by side, and they never meet"], ["fan", "All starting from the same place"], ["mix", "Two never meet, and two start together"]], LKW = { par:"side by side", fan:"from the same place", mix:"some of each" };
  const listE = (q, i) => eqL(i, q.L[i], q.w && q.w[i]), upW = m => `${m < 0 ? "down" : "up"} ${N(Math.abs(m))}`;
  const typS = (add, q) => add("typ", "On the grapher", "Type them in, one at a time. What do you notice?", { hands:true, sideKey:"typ", dur:700, side:() => typCard(), w:q.L.map((z, i) => LINE(listE(q, i))) });
  /* the two that are closest together, the lower one first */
  const nearL = L => { const s = L.slice().sort((a, z) => a.b - z.b); return s[1].b - s[0].b <= s[2].b - s[1].b ? [s[0], s[1]] : [s[1], s[2]]; };
  function stepsFa(add, q, R, set){
    const L = q.L, T = q.T, m = L[0].m, b = L[0].b, E = i => eqL(i, L[i]);
    add("pre", "Before we draw them", "Look at the two numbers in each one.", { ask:holdA("What will the three lines look like?", LKS) }); typS(add, q);
    add("see", "Draw them", "", { tipNow:() => `Each one from its start, and then step by step.${verdict("pre", LKW, T)}`, dur:3400, say:T === "par" ? "They are side by side. However far we go, they don’t meet." : T === "fan" ? `They all start from ${pkH([0, b])}, and then go different ways.` : "Two of them never meet, and two of them start from the same place." });
    if(T === "par"){ const G = nearL(L), g = r6(G[1].b - G[0].b); add("why", "Why don’t they meet?", `The gap between the closest two is ${vs(g)}, everywhere.`, { ask:askD("Why do they never meet?", [["They all have the same step", Yes(`every one of them goes ${upW(m)} for each 1 across, so the gaps can’t change.`)], ["They all have different starts", "Lines with different starts can still meet. In a race, the one behind can catch up."], ["The board isn’t big enough", `At ${xe(100)} those two are at ${N(yAt(G[0], 100))} and ${N(yAt(G[1], 100))}. The gap is still ${N(g)}.`]], { n:3 }), w:[SENT("The same step: they never meet.", { gate:"why", ans:true })] }); }
    if(T === "fan"){ add("why", "Why do they start together?", `Look where ${"x"} is 0.`, { ask:askD(`Why do they all go through ${pkH([0, b])}?`, [["The number on its own is the same", Yes(`when ${xe(0)}, every one of them gives ${N(b)}.`)], [`The number multiplying ${xI} is the same`, `Those are ${listAnd(L.map(z => N(z.m)))}. They are all different.`], ["All lines go through there", `${eqN(ln(L[0].m, b + 1))} doesn’t.`]], { n:3 }), w:[SENT(`The same start: they meet on the ${yI}‑axis.`, { gate:"why", ans:true })] });
      const s = R.st, z = L[s]; add("big", "Which is steepest?", "Steep going down counts as well.", { ask:askD("Which line is the steepest?", [[E(s), Yes(`it goes ${upW(z.m)} for every 1 across. That is the most.`)], ...L.map((w, i) => i === s ? null : [E(i), `It goes ${w.m ? upW(w.m) : "neither up nor down"} for every 1 across.`]).filter(Boolean)], { n:3 }), w:[SENT("The bigger the step, up or down, the steeper the line.", { gate:"big" })] }); }
    if(T === "mix"){ const P = R.par[0], F = R.fan[0], O_ = [[0, 1], [0, 2], [1, 2]], nm = p => `${E(p[0])} and ${E(p[1])}`, eqP = (p, z) => p[0] === z[0] && p[1] === z[1], X = p => { const M = meetL(L[p[0]], L[p[1]]); return `They meet at ${isInt(r6(M.x * 100)) ? pkH([M.x, M.y]) : `about ${pkH([Math.round(M.x * 10) / 10, Math.round(M.y * 10) / 10])}`}.`; };
      add("nv", "Which two never meet?", "Compare the steps.", { ask:askD("Which two lines never meet?", [[nm(P), Yes(`they both go ${upW(L[P[0]].m)} for every 1 across.`)], ...O_.filter(z => !eqP(z, P)).map(z => [nm(z), X(z)])], { n:3 }), w:[SENT("The same step: they never meet.", { gate:"nv", ans:true })] });
      add("st", "Which two start together?", "Compare the starts.", { ask:askD(`Which two meet on the ${yI}‑axis?`, [[nm(F), Yes(`when ${xe(0)}, they both give ${N(L[F[0]].b)}.`)], ...O_.filter(z => !eqP(z, F)).map(z => [nm(z), `When ${xe(0)}, they are at ${N(L[z[0]].b)} and ${N(L[z[1]].b)}.`])], { n:3 }), w:[SENT(`The same start: they meet on the ${yI}‑axis.`, { gate:"st", ans:true })] }); }
    if(q.nx){ const [a, z, w] = q.nx, rz = v => T === "par" ? `Its step is ${N(v.m)}, not ${N(m)}. It would cross them.` : `It starts at ${N(v.b)}, not ${N(b)}.`; add("nxt", "One more", "Another line for the family.", { ask:askD(T === "par" ? "Which of these never meets any of them?" : `Which of these goes through ${pkH([0, b])} too?`, [[eqN(a), Yes(T === "par" ? `its step is ${N(m)} as well.` : `it starts at ${N(b)} as well.`)], [eqN(z), rz(z)], [eqN(w), rz(w)]], { n:3 }), w:[LINE(eqL(3, a), { gate:"nxt" })] }); }
    add("live", EX, "Change either line. When do they meet? When do they never meet?", liveD({}));
  }
  function stepsOd(add, q, R, set){
    const L = q.L, o = R.o, E = i => listE(q, i), O = L[o], M = L.filter((z, i) => i !== o);
    add("odd", "Which one doesn’t belong?", "Three of them never meet each other.", { ask:askD("Which line crosses all of the others?", [[E(o), Yes(`its step is ${N(O.m)}. The others all have a step of ${N(R.m)}.`)], ...L.map((z, i) => i === o ? null : [E(i), `Its step is ${N(z.m)}${q.w[i] ? ", even though the start is written first" : ""}. Two others have that step as well.`]).filter(Boolean)], { n:4 }), w:[SENT(`${E(o)} has a different step.`, { gate:"odd", ans:true })] });
    typS(add, q); add("see", "Draw them", "Each one from its start, and then step by step.", { dur:3800, say:"Three are side by side, and one goes across them." });
    add("how", "Without drawing", "How could you tell from the equations?", { ask:askD("Where do you look to see if lines will meet?", [[`At the number multiplying ${xI}`, Yes("that is the step. If the steps are the same, they never meet.")], ["At the first number after the =", "Sometimes the start is written first."], ["At the number on its own", "That is the start. It says where the line begins, not how steep it is."]], { n:3 }), w:[SENT("The same step: they never meet.", { gate:"how" })] });
    add("live", EX, "Change either line. When do they meet? When do they never meet?", liveD({}));
  }

  /* ---------------- tab 3 ---------------- */
  const HL = (q, i) => eqL(i, q.L[i]);
  function bothA(L, p){ const [A, B] = L, x = p[0], y = p[1]; return askD(`How can we be sure that ${pkH(p)} is right?`, [["Put it into both equations", Yes(`${calcL(A, x)}, and ${calcL(B, x)}. They are both true.`)], ["Put it into one of them", "That shows it is on that line. Is it on the other one too?"], ["Look closely at the picture", "A picture can be a little bit out. The equations can’t."]], { n:3 }); }
  function stepsMt(add, q, R, set){
    const L = q.L, X = R.X, x = X.x, P = [x, X.y], A = L[0], B = L[1], df = v => `There they are ${N(yAt(A, v))} and ${N(yAt(B, v))}.`, near = R.xs.filter(v => !same(v, x)).sort((a, z) => Math.abs(a - x) - Math.abs(z - x));
    add("row", "Look down the table", "Two equations, and the same x for both.", { dur:2400, ask:askD("Which row shows where they meet?", [...(R.wh ? [[`The row where ${xe(x)}`, Yes(`both of them are ${N(X.y)}.`)]] : [["None of them", Yes("no row has the same number twice.")]]), ...[near[0], near[1], 0].filter((v, i, V) => !same(v, x) && V.indexOf(v) === i).map(v => [`The row where ${xe(v)}`, df(v)]).slice(0, 2), ...(R.wh ? [["None of them", "Go down the two columns together, one row at a time."]] : [])], { n:nOf(q) }), w:[LINE(HL(q, 0)), LINE(HL(q, 1))] });
    if(R.wh) add("pt", "As a point", "A row of the table is a point on each line.", { ask:askD("Which point is on both lines?", prA(P, `${xe(x)}, and both lines are at ${N(X.y)}.`, [[[X.y, x], `${cap(xI)} comes first.`], [[x, x], `${cap(xI)} is ${N(x)}. What is ${yI}?`], [[0, A.b], "Only the first line goes through that one."], [[0, B.b], "Only the second line goes through that one."], [[r6(x + 1), yAt(A, x + 1)], "Only the first line goes through that one."], [[r6(x + 1), yAt(B, x + 1)], "Only the second line goes through that one."]]), { n:nOf(q) }), w:[LINE(pkH(P), { gate:"pt", ans:true })] });
    else { const a = R.lo, z = a + 1, hi = yAt(A, a) > yAt(B, a); add("bt", "Between the rows", "Who is higher in each row?", { ask:askD("So where do they meet?", [[`Between ${xe(a)} and ${xe(z)}`, Yes(`the ${hi ? "first" : "second"} one is higher at ${N(a)}, and the ${hi ? "second" : "first"} one is higher at ${N(z)}. They swap in between.`)], ["They never meet", `Compare them at ${N(a)}, and then at ${N(z)}.`], [`Between ${xe(z)} and ${xe(z + 1)}`, `The ${hi ? "second" : "first"} one is higher at both.`]], { n:3 }), w:[SENT(`Between ${xe(a)} and ${xe(z)}.`, { gate:"bt" })] });
      add("ten", "Look closer", "The same table, a tenth at a time.", { dur:1900, ask:askD("Where are they the same?", numA(x, `both of them are ${N(X.y)}.`, [[r6(x + .1), df(r6(x + .1))], [r6(x - .1), df(r6(x - .1))], same(x, a + .5) ? [r6(x + .2), df(r6(x + .2))] : [a + .5, `They don’t have to meet half way. ${df(a + .5)}`]].filter(v => v[0] > a && v[0] < z), v => xe(v)), { n:nOf(q) }), w:[LINE(pkH(P), { gate:"ten", ans:true })] }); }
    add("see", "On the graph", "Every row is a point on each line.", { dur:2600, say:`The lines cross at ${pkH(P)}. It is the one point that is on both of them.` });
    add("both", "Are we sure?", "One point, two equations.", { ask:bothA(L, P), w:[LINE(`${calcL(A, x)} ✓`, { gate:"both" }), LINE(`${calcL(B, x)} ✓`, { gate:"both" })] });
    add("live", EX, "Move along the two lines. What happens to the gap?", liveD({}));
  }
  function stepsNm(add, q, R, set){
    const [A, B] = q.L, p = q.p, X = R.X, x = p[0], c = p[1], y2 = yAt(B, x);
    add("lok", "By eye", "Only look. No working out yet.", { ask:holdA(`Do they cross at ${pkH(p)}?`, [["yes", "Yes, exactly there"], ["near", "Close to there, but not exactly"], ["no", "No, nowhere near it"]]) });
    add("fst", "Try the first line", `If they cross at ${pkT(p)}, it is on both lines.`, { ask:askD(`Put ${xe(x)} into ${HL(q, 0)}. What does it give?`, numA(c, `${calcL(A, x)}. So ${pkH(p)} is on the first line.`, [[A.m * x, `There is still ${N(A.b)} to add.`], [A.m + x + A.b, `${N(A.m)} times ${N(x)}, not ${N(A.m)} more than it.`], [c + 1, "Work it out again."]]), { n:3 }), w:[LINE(HL(q, 0)), LINE(`${calcL(A, x)} ✓`, { gate:"fst" })] });
    add("snd", "Try the second line", "It has to work in this one too.", { ask:askD(`Put ${xe(x)} into ${HL(q, 1)}. What does it give?`, numA(y2, `${calcL(B, x)}, not ${N(c)}.`, [[c, `Work it out: ${N(B.b)}, take away ${N(-B.m)} × ${N(x)}.`], [B.b + B.m, `Multiply ${N(-B.m)} by ${N(x)} first.`], [r6((B.b + B.m) * x), "Multiply first, and then take it away."]]), { n:3 }), w:[LINE(HL(q, 1)), LINE(`${calcL(B, x)} ✗`, { gate:"snd" })] });
    add("so", "So do they cross there?", "", { tipNow:() => `It works in one, and not in the other.${verdict("lok", { yes:"exactly there", near:"close, but not exactly", no:"nowhere near" }, "near")}`, ask:askD(`Is ${pkH(p)} where they cross?`, [["No, it is only on one of them", Yes(`the first line is at ${N(c)}, and the second is at ${N(y2)}.`)], ["Yes, because it works in the first one", "It has to work in both."], ["Yes, because it looks right", `At ${xe(x)} there is a gap of ${N(Math.abs(y2 - c))} between them.`]], { n:3 }), w:[SENT("It has to be true in both.", { gate:"so" })] });
    add("zm", "Look closer", "Ten times closer in.", { dur:3200, say:`They cross at ${pkH([X.x, X.y])}. Check: ${calcL(A, X.x)}, and ${calcL(B, X.x)}.`, w:[LINE(pkH([X.x, X.y]), { ans:true })] });
    add("live", EX, "Move along the two lines. What happens to the gap?", liveD({}));
  }
  function stepsWb(add, q, R, set){
    const [A, B] = q.L, x = q.x, y = yAt(A, x), ch = r6(y - B.b);
    add("yv", "Where is the point?", `The lines cross where x is ${vs(x)}.`, { ask:askD(`Use ${HL(q, 0)}. What is ${yI} where they cross?`, numA(y, `${calcL(A, x)}. The point is on this line.`, [[A.m * x, `There is still ${N(Math.abs(A.b))} to ${A.b > 0 ? "add" : "take away"}.`], [r6(-A.m * x + A.b), "Check the sign."], [B.b, "That is where the second line starts."], [x, `That is ${xI}.`]]), { n:4 }), w:[LINE(HL(q, 0)), LINE(pkH([x, y]), { gate:"yv" })] });
    const ax = Math.abs(x), wk = x > 0 ? `from ${N(B.b)} to ${N(y)} is ${upW(ch)}, in ${N(x)} steps` : `from ${N(y)} to ${N(B.b)} is ${upW(-ch)}, in ${N(ax)} steps`;
    add("sv", "What is its step?", `The second line starts at ${vs(B.b)}. It has to get to the same point.`, { ask:askD("What is the step of the second line?", numA(B.m, `${wk}. That is ${N(B.m)} each time.`, [[-B.m, `Is it going up or down from left to right?`], [ch, `That is the whole way. It takes ${N(ax)} steps.`], [B.m + sgnOf(B.m), `At ${xe(x)} it would be at ${N(yAt(ln(B.m + sgnOf(B.m), B.b), x))}.`], [A.m, "Then the lines would never meet."]]), { n:4 }), w:[LINE(HL(q, 1), { gate:"sv", ans:true })] });
    add("see", "Draw it", "From its start, step by step.", { dur:2400, say:`The lines cross at ${pkH([x, y])}, as they should.` });
    add("both", "Are we sure?", "One point, two equations.", { ask:bothA(q.L, [x, y]), w:[LINE(`${calcL(A, x)} ✓`, { gate:"both" }), LINE(`${calcL(B, x)} ✓`, { gate:"both" })] });
    add("live", EX, "Move along the two lines. What happens to the gap?", liveD({}));
  }
  const sgnOf = v => v < 0 ? -1 : 1;

  /* ---------------- tab 4 ---------------- */
  /* who comes out better at x: the lower one if lo, or the higher one. −1 when they are level */
  const bestAt = (D, L, x) => { const d = r6(yAt(L[0], x) - yAt(L[1], x)); return !d ? -1 : (d < 0) === !!D.lo ? 0 : 1; }, Cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function stepsDl(add, q, R, set){
    const D = R.D, L = R.L, [A, B] = L, X = R.X, u = q.u.x, xw = x => dXw(D, x), yw = y => dYw(D, y), bu = bestAt(D, L, u), du = Math.abs(r6(yAt(A, u) - yAt(B, u))), wkY = i => `${low1(D.n[i])}: ${calcL(L[i], u)}`, EQ_ = `They ${D.eq}`, d2 = Math.abs(r6(A.m - B.m)) === du ? du + D.bs : Math.abs(r6(A.m - B.m)), ow = 1 - bu, pr = D.pr || "After", prl = pr.toLowerCase();
    /* a third choice that isn’t always about the same one */
    const d0 = Math.abs(r6(A.b - B.b)), wB = `Work them both out: ${wkY(0)}, and ${wkY(1)}.`, useW = [[[D.by(D.n[bu], d0), `That is only the start. ${wB}`], [EQ_, wB], [D.by(D.n[ow], d0), wB]][q.nm % 3]].map(z => d0 && d0 !== du ? z : [EQ_, wB]);
    add("use", `Try ${xw(u)}`, "Work both of them out.", { ask:askD(`${D.cu(q.nm, xw(u))} ${D.q}`, [[D.by(D.n[bu], du), Yes(`${wkY(0)}, and ${wkY(1)}.`)], [D.by(D.n[ow], du), `Work them both out: ${wkY(0)}, and ${wkY(1)}.`], ...useW], { n:3 }), w:[LINE(`${Cap(D.n[0])}: ${yw(yAt(A, u))}`, { gate:"use" }), LINE(`${Cap(D.n[1])}: ${yw(yAt(B, u))}`, { gate:"use" })] });
    const t = A.b && A.m && Math.abs(A.b) !== Math.abs(A.m) ? 0 : 1, E = L[t], mw = v => v < 0 ? `loses ${N(-v)}` : `adds ${N(v)}`; add("eqn", "As an equation", `x is the number of ${D.x.many}, and y is the ${D.y.n}.`, { ask:askD(`Which equation is ${low1(D.n[t])}?`, eqOpt(E, L[1 - t], D), { n:3 }), w:[LINE(eqL(0, A), { gate:"eqn" }), LINE(eqL(1, B), { gate:"eqn" })] });
    const nv = "Never", lo = Math.floor(X.x), WW = [];
    const okS = !R.on ? [nv, Yes(X.par ? `they both change by ${yw(Math.abs(A.m))} every ${D.x.one}, so they are always ${yw(X.gap)} apart.` : `${D.n[A.b > B.b ? 0 : 1]} starts higher and goes up faster, so the gap only gets bigger.`)] : R.wh || !D.dot ? [`${pr} ${xw(X.x)}`, Yes(`they are both ${yw(X.y)}.`)] : [`Never exactly: it swaps between ${N(lo)} and ${N(lo + 1)}`, Yes(`only whole ${D.x.many} count, and the lines cross in between.`)];
    [R.on ? (R.wh ? X.x + 1 : lo) : 2, R.on ? (R.wh ? X.x - 1 : lo + 1) : 4, R.on ? X.x + 2 : 5].forEach(x => { x = Math.round(x); if(x < 1 || R.on && same(x, X.x) || x >= Math.min(...R.e) + .01 || WW.some(z => z[2] === x)) return; WW.push([`${pr} ${xw(x)}`, `Then they are ${yw(yAt(A, x))} and ${yw(yAt(B, x))}.`, x]); });
    const wsm = WW.slice(0, 2).map(z => z.slice(0, 2)); if(R.on && (R.wh || !D.dot)) wsm.push([nv, "The lines cross."]);
    add("same", "When are they the same?", "Every mark is one of the answers. Look for where they cross.", { dur:2400, ask:askD(D.wh[0], [okS, ...wsm], { n:Math.min(nOf(q), 1 + wsm.length) }), w:[SENT(R.on && (R.wh || !D.dot) ? `The same ${prl} ${xw(X.x)}: ${yw(X.y)}.` : R.on ? `They swap between ${N(lo)} and ${xw(lo + 1)}.` : "They are never the same.", { gate:"same", ans:R.on })] });
    const b0 = bestAt(D, L, Math.max(.001, R.on ? X.x / 2 : 1)), pt = R.on ? D.dot && !R.wh ? `${xw(lo)}` : xw(X.x) : "", more = D.lo ? D.dot && !R.wh && R.on ? `For up to ${pt}` : `For less than ${pt}` : `Before ${pt}`, adv = (a, z) => `${more}, ${low1(D.n[a])}. ${D.lo ? "For more than that" : "After that"}, ${low1(D.n[z])}`, alw = i => `Always ${low1(D.n[i])}`;
    add("adv", "What would you tell them?", D.lo ? "One sentence that works for everybody." : "One sentence for the whole time.", { ask:askD(D.lo ? "Which one should people choose?" : D.q, R.on ? [[adv(b0, 1 - b0), Yes(`${D.lo ? "the lower line costs less" : D.hw}, and the lines swap where they cross.`)], [adv(1 - b0, b0), `Look at the start. Which line is ${D.lo ? "lower" : "higher"} there?`], [alw(b0), "Only until the lines cross."], [alw(1 - b0), "Only after the lines cross."]] : [[alw(b0), Yes("the lines never swap over.")], [alw(1 - b0), `Which line is ${D.lo ? "lower" : "higher"}?`], [`${D.n[b0]} at first, and then ${low1(D.n[1 - b0])}`, "The lines never cross, so they never swap."]], { n:3 }), w:[SENT(R.on ? "Where the lines cross, the answer swaps over." : "The lines never cross, so the answer never changes.", { gate:"adv" })] });
    const w = q.u.w; if(set.what && w && R.on){ const nb = ln(L[w.i].m, w.b), K = L.map((z, j) => j === w.i ? nb : z), goneS = x => { const j = K.findIndex(z => yAt(z, x) < 0); return j < 0 ? "" : `Now ${low1(D.n[j])} would ${D.dn ? "have burnt out" : "be empty"} by then.`; }; add("wif", "What if?", D.wf(D.n[w.i], w.b), { ask:askD(D.wh[1], [[`${pr} ${xw(w.x)}`, Yes(`${calcL(K[0], w.x)}, and ${calcL(K[1], w.x)}.`)], ...[[R.wh ? X.x : Math.round(X.x), "That was before the change."], [w.x + (w.x < X.x ? -1 : 1), 0], [w.x + (w.x < X.x ? 1 : -1), 0], [w.x + 2, 0]].filter((z, i, Z) => z[0] > 0 && !same(z[0], w.x) && Z.findIndex(v => same(v[0], z[0])) === i).slice(0, 2).map(z => [`${pr} ${xw(z[0])}`, `${z[1] ? z[1] + " " : ""}${goneS(z[0]) || `Now they would be ${yw(yAt(K[0], z[0]))} and ${yw(yAt(K[1], z[0]))}.`}`])], { n:3 }), w:[SENT(`Then they swap ${prl === "after" ? prl : "at"} ${xw(w.x)}, ${w.x < X.x ? "sooner" : "later"} than before.`, { gate:"wif" })] }); }
    add("live", EX, "Change the numbers, or choose for some other people.", liveD({}));
  }
  function eqOpt(E, O_, D){
    const W = [[ln(E.b, E.m), "Which number is there at the start, and which one is added every time?"], [ln(-E.m, E.b), E.m < 0 ? "Is it going up or down?" : "Is it going up or down?"], [ln(E.m + E.b, 0), `The ${N(E.b)} is only there once.`], [ln(E.m, 0), "What about the start?"], [ln(E.m, E.b + D.bs), `When ${xe(0)}, that gives ${N(E.b + D.bs)}.`], [ln(E.m + 1, E.b), `That goes up by ${N(E.m + 1)} each time.`]], o = [[eqN(E), Yes(E.b ? `${dYw(D, E.b)} at the start, and ${E.m ? `${dYw(D, Math.abs(E.m))} ${E.m < 0 ? "less" : "more"} for every ${D.x.one}` : "it never changes"}.` : `${dYw(D, E.m)} for every ${D.x.one}, and nothing at the start.`)]], sd = [E]; W.forEach(([z, w]) => { if(o.length > 2 || !z.m && !z.b || sd.some(s => sq(s, z)) || !E.b && z.m === E.b) return; sd.push(z); o.push([eqN(z), w]); }); return o;
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hits = []; G.HL = []; ({ rc:pRc, rb:pRb, fa:pFa, od:pFa, mt:pMt, nm:pNm, wb:pWb, dl:pDl })[S.q.kind](sp, k, b);
    const nx = !G.card && ST[k + 1] && ST[k + 1].id; if(nx === "zm" || nx === "ten") sp.forEach(s => { if(s.k !== "plane") s.fo = [0, .02]; }); return sp; }
  const lwOf = (Y, dp) => { const a = Math.max(...Y.map(y => Math.abs(Math.trunc(y)))), neg = Math.min(...Y) < 0; return txW(`${neg ? MINUS : ""}${a}${dp ? "." + "8".repeat(dp) : ""}`, evFs()); };
  const W0of = (b, xr, yr) => evW(b, xr, yr, lwOf(yr, 0)), LN = (L, i, o) => Object.assign({ m:L.m, b:L.b, c:RC[i], arr:1, sw:Math.max(3, G.u * .2) }, o || {});
  /* on a board that begins at zero, a line begins at its start and has one arrow */
  const q1L = (R, z, i, o) => R.xr[0] < 0 ? LN(z, i, o) : LN(z, i, Object.assign({ x0:0, arr:0 }, o || {}));
  function arwS(sp, F, R, L, o){ if(R.xr[0] < 0) return; const u = G.u, g = u * .34; let h = ""; L.forEach((z, i) => { const E = evL(F, z.m, z.b, 0), a = o && o[i] != null ? o[i] : 1; if(!E || a <= .02) return; const A = F.P(E[0]), B = F.P(E[1]), n = unit2(A, B), q = [B[0] + n[0] * u * .06, B[1] + n[1] * u * .06]; h += `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(q[0] - n[0] * g * 2.6 + n[1] * g)} ${f1(q[1] - n[1] * g * 2.6 - n[0] * g)}L${f1(q[0] - n[0] * g * 2.6 - n[1] * g)} ${f1(q[1] - n[1] * g * 2.6 + n[0] * g)}Z" fill="${z.c || RC[i]}" opacity="${a.toFixed(2)}"/>`; }); if(h) sp.push(rawS("arw", h, { z:1 })); }
  const onB = (F, D, p) => inR(D, F, p, 3), mkS = (sp, key, F, D, i, p, o) => { o = o || {}; if(!onB(F, D, p) || o.o != null && o.o <= .02) return; sp.push(rawS(key, `<g fill="${o.c || RC[i]}" stroke="#fff" stroke-width="1.6">${mkP(i, F.X(p[0]), F.Y(p[1]), (o.r || G.u * .4))}</g>`, { z:4, o:o.o == null ? 1 : o.o })); };
  /* the marks of a whole row of points, one after another */
  const marksS = (sp, key, F, D, i, P, t, r, o) => { let h = ""; P.forEach((p, j) => { const a = seg(t, j / P.length, (j + .7) / P.length); if(a > 0 && onB(F, D, p)) h += mkP(i, F.X(p[0]), F.Y(p[1]), r * a); }); if(h) sp.push(rawS(key, `<g fill="${RC[i]}" stroke="#fff" stroke-width="1.4">${h}</g>`, { z:3, o:o == null ? 1 : o })); };

  /* ---------------- the clap ---------------- */
  let AC = null; const LCL = { key:"", c:0 };
  function clapSnd(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === "suspended") AC.resume(); const n = Math.floor(AC.sampleRate * .11), B = AC.createBuffer(1, n, AC.sampleRate), d = B.getChannelData(0); for(let i = 0; i < n; i++) d[i] = (hf() * 2 - 1) * Math.pow(1 - i / n, 7); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = .8; g.gain.value = .9; s.buffer = B; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); } catch(e){} }
  function clapAt(k, T){ if(k !== S.step || G.card) return; const c = Math.ceil(T - 1e-6), id = qKey; if(LCL.key !== id){ LCL.key = id; LCL.c = c; return; } if(c > LCL.c && (S.run || S.go) && T - Math.floor(T) > 1e-6 && S.set.snd) clapSnd(); LCL.c = c; }

  /* ---------------- tab 1 ---------------- */
  function pRc(sp, k, b){
    const R = S.R, L = liveAt(k); if(L) return pRcLive(sp, b, L); const at = i => G.card ? 0 : rv(k, i), T = at("one") + at("lev") * (R.nl - 1) + at("aft") * (R.n - R.nl), jn = G.card ? 0 : pg(k, "gr", .05, .85), gp = G.card ? 0 : k <= IDX.lev ? 1 : isS(k, "gr") ? 1 - seg(G.e, 0, .2) : 0; clapAt(k, T);
    const { F, D } = raceS(sp, b, { L:R.L, yr:R.yr }, { t:[T, T], n:R.n, jn, gap:gp }), rg = at("gr"), X = R.X; if(R.on && rg > 0) crossS(sp, "x", F, D, xyP(X), { o:rg, h:`${tdy(X) ? "" : "about "}${pkT(xyP(X))}`, off:[1, X.y > (R.yr[1] + R.yr[0]) * .6 ? 1 : -1] });
    if(R.ty === "par" && rg > 0) [1, 3].forEach((x, i) => gapV(sp, "g" + i, F, x, R.L[0].b + R.L[0].m * x, R.L[1].b + R.L[1].m * x, vs(R.g), { o:rg }));
    if(at("aft") > .9 && isS(k, "aft")){ const y = R.L.map(z => yAt(z, R.n)); gapV(sp, "ga", F, R.n, Math.min(...y), Math.max(...y), "", { o:1 }); }
  }
  function pRb(sp, k, b){
    const q = S.q, R = S.R, L = liveAt(k); if(L) return pRcLive(sp, b, L); const at = i => G.card ? 0 : rv(k, i), u = q.u, T = [0, 0]; T[1 - u] = at("whr") * q.n; T[u] = at("stp") * q.n; clapAt(k, isS(k, "stp") ? T[u] : T[1 - u]); const jn = G.card ? 0 : pg(k, "gr", .05, .85), { F, D } = raceS(sp, b, { L:R.L, yr:R.yr }, { t:T, n:R.n, jn });
    if(!G.card && at("whr") > .95 && k < IDX.gr){ const y = yAt(R.L[0], q.n); if(at("stp") < .9) mkS(sp, "aim", F, D, 0, [q.n, y], { c:"none", r:G.u * .8 }); sp.push(rawS("aimr", `<circle cx="${f1(F.X(q.n))}" cy="${f1(F.Y(y))}" r="${f1(G.u * .82)}" fill="none" stroke="${CPT}" stroke-width="2.6" stroke-dasharray="5 4"/>`, { z:4, o:1 - at("stp") })); }
    if(jn > .9) crossS(sp, "x", F, D, [q.n, R.X.y], { o:seg(jn, .9, 1), off:[1, R.X.y > R.yr[1] * .6 ? 1 : -1] }); const o = at("oth"); if(o > 0){ const y = R.X.y, n = q.n, C = otherW(q, R); sp.push(lnS("cal", F.P([0, C.b]), F.P([lerp(0, n, o), lerp(C.b, y, o)]), RC[2], { sw:Math.max(2.6, G.u * .17), z:2 })); if(o > .9) txtBy(sp, "calt", F, [0, C.b], "Cal", RC[2]); }
  }
  const otherW = (q, R) => { const y = R.X.y, n = q.n, m = [2, 1, 3, -1, 4, -2, 0].find(m => m !== R.L[0].m && m !== R.L[1].m && y - m * n >= 0 && y - m * n <= 20); return ln(m, y - m * n); };
  const txtBy = (sp, key, F, p, t, c) => { const u = G.u, w = txW(t, u, "ui") / 2; sp.push(txS(key, F.X(p[0]) + u * .8 + w, F.Y(p[1]) - u * .5, t, { fs:u, c, cls:"ui", pri:5, alts:[{ x:F.X(p[0]) + u * .8 + w, y:F.Y(p[1]) + u * 1.3, pen:1 }] })); };
  const LV1 = () => S.q.l === "sweet" || S.R.yr[0] >= 0 && S.q.l !== "med" ? { yr:[0, 20], b:[0, 20] } : { yr:[-8, 16], b:[-8, 16] }, LN1 = 8, MX1 = [-3, 4];
  function pRcLive(sp, b, L){
    const V = LV1(), Q = L.g, K = Q ? Q.L : L.L, u = G.u, { F, D } = raceS(sp, b, { L:K, yr:V.yr }, { t:[L.t, L.t], n:LN1, jn:!Q && L.jn ? 1 : 0, gap:1, dots:true }); clapAt(S.step, L.t);
    const X = meetL(K[0], K[1]); if(!Q && L.jn && !X.par && X.x >= 0 && X.x <= LN1) crossS(sp, "x", F, D, xyP(X), { h:`${tdy(X) ? "" : "about "}${pkT(xyP(X))}`, off:[1, X.y > (V.yr[0] + V.yr[1]) * .55 ? 1 : -1] });
    if(Q || S.go) return; sp.push(hdlS("tm", [F.X(L.t), D.ay], CX, u * .5)); G.HL.push({ F, one:[F.X(L.t), D.ay], set:x => { L.t = clamp(Math.round(x), 0, LN1); } });
    if(L.t < .01) K.forEach((z, i) => G.HL.push({ F, one:[F.lx[i], F.Y(z.b)], set:(x, y) => { z.b = clamp(Math.round(y), V.b[0], V.b[1]); } }));
  }

  /* ---------------- tab 2 ---------------- */
  /* the equations on cards, before anything is drawn */
  function eqCards(sp, b, L, w, o, hi, ha){
    if(o <= .02) return; const u = G.u, n = L.length, fs = Math.min(u * 2.1, b.h / (n * 2.6), b.w / 11), H = fs * 2.05, gp = fs * .42, T = L.map((z, i) => eqT(z, w && w[i])), W = Math.max(...T.map(t => txW(t, fs))) + fs * 2.6, x = b.x + (b.w - W) / 2, y0 = b.y + (b.h - n * H - (n - 1) * gp) / 2;
    T.forEach((t, i) => { const y = y0 + i * (H + gp), on = hi === i, f = hi != null && !on ? 1 - .55 * ha : 1; sp.push(rawS("ec" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(W)}" height="${f1(H)}" rx="${f1(fs * .4)}" fill="#fff" stroke="${on ? CPT : RC[i]}" stroke-width="${on ? 2.4 + 2 * ha : 2.4}"/><path d="M${f1(x + fs * .55)} ${f1(y + H / 2)}h${f1(fs * .9)}" stroke="${RC[i]}" stroke-width="${f1(fs * .26)}" stroke-linecap="round"/>`, { z:1, o:o * f }), txS("et" + i, x + fs * 1.75 + (W - fs * 2.2) / 2 - fs * .1, y + H / 2 + fs * .36, t, { fs, c:RC[i], fix:true, own:true, halo:false, z:3, o:o * f })); });
  }
  /* a line growing out of its start, both ways */
  const growL = (z, i, R, t, o) => t <= 0 ? null : R.xr[0] < 0 ? LN(z, i, Object.assign({ arr:seg(t, .92, 1) }, t < 1 ? { x0:lerp(0, R.xr[0] - 1, t), x1:lerp(0, R.xr[1] + 1, t) } : {}, o || {})) : LN(z, i, Object.assign({ arr:0, x0:0 }, t < 1 ? { x1:lerp(0, R.xr[1] + 1, t) } : {}, o || {}));
  function stairS(sp, key, F, D, z, n, t, o){ if(o <= .02 || !z.m) return; const u = G.u; let d = ""; for(let j = 0; j < n; j++){ const a = seg(t, j / n, (j + .5) / n), c = seg(t, (j + .5) / n, (j + 1) / n); if(a <= 0) break; const p = F.P([j, yAt(z, j)]), q = F.P([j + 1, yAt(z, j + 1)]); if(!onB(F, D, [j + 1, yAt(z, j + 1)])) break; d += `M${f1(p[0])} ${f1(p[1])}H${f1(lerp(p[0], q[0], a))}`; if(c > 0) d += `V${f1(lerp(p[1], q[1], c))}`; } if(d) sp.push(rawS(key, `<path d="${d}" stroke="${COL.step}" stroke-width="${f1(Math.max(2.2, u * .14))}" fill="none" stroke-linejoin="round"/>`, { z:2, o, lines:Array.from({ length:n }, (_, j) => { const p = F.P([j, yAt(z, j)]), q = F.P([j + 1, yAt(z, j + 1)]); return [{ x1:p[0], y1:p[1], x2:q[0], y2:p[1] }, { x1:q[0], y1:p[1], x2:q[0], y2:q[1] }]; }).flat() })); }
  const labE = (sp, F, L, w, o, dim, al) => L.forEach((z, i) => al ? tagR(sp, "lb" + i, F, z, eqT(z, w && w[i]), RC[i], { o:o * (dim && dim[i] != null ? dim[i] : 1), O:L, x0:F.x0 < -1.5 ? null : 0 }) : 0) || al || L.forEach((z, i) => tagS(sp, "lb" + i, F, z, eqT(z, w && w[i]), RC[i], { o:o * (dim && dim[i] != null ? dim[i] : 1), at:i % 2 ? [.12, .22, .34, .8, .66, .9, .5] : [.9, .78, .66, .54, .3, .18, .42], pri:5 }));
  function pFa(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return L.pc ? picS(sp, b, L) : cmpS(sp, b, L); const Q = q.L, n = Q.length; if(G.card || k < IDX.see){ eqCards(sp, b, Q, q.w, 1, q.kind === "od" && IDX.odd != null && rv(k, "odd") > 0 && !G.card ? R.o : null, G.card ? 0 : rv(k, "odd")); return; }
    const p = pg(k, "see", .16, .95), fd = 1 - pg(k, "see", 0, .14); eqCards(sp, b, Q, q.w, fd, null, 0); if(p <= 0 && isS(k, "see")) return;
    const F = evF(b, W0of(b, R.xr, R.yr)), nv = isS(k, "nv") ? rv(k, "nv") : 0, st = isS(k, "st") ? rv(k, "st") : 0, bg = isS(k, "big") ? rv(k, "big") : 0, dim = Q.map((z, i) => nv > 0 && !R.par[0].includes(i) || st > 0 && !R.fan[0].includes(i) ? 1 - .72 * Math.max(nv, st) : bg > 0 && i !== R.st ? 1 - .6 * bg : 1), nx = q.nx && k >= IDX.nxt ? rv(k, "nxt") : 0;
    const T = Q.map((z, i) => seg(p, i / n, (i + .9) / n)), D = evS(sp, F, { lines:Q.map((z, i) => growL(z, i, R, T[i], { o:dim[i] })).filter(Boolean).concat(nx > 0 ? [growL(q.nx[0], 3, R, nx, { dash:"10 7" })] : []) });
    arwS(sp, F, R, Q.concat(nx > 0 ? [Object.assign({}, q.nx[0], { c:RC[3] })] : []), Q.map((z, i) => seg(T[i], .92, 1) * dim[i]).concat([seg(nx, .92, 1)]));
    Q.forEach((z, i) => { if(T[i] > 0) mkS(sp, "s" + i, F, D, 0, [0, z.b], { c:RC[i], o:dim[i] }); }); if(isS(k, "see")) Q.forEach((z, i) => stairS(sp, "sr" + i, F, D, z, 3, seg(T[i], .1, 1), T[i] < 1 ? 1 : i === n - 1 && G.e < 1 ? 1 : .0)); const al = q.T === "par" || q.kind === "od"; labE(sp, F, Q, q.w, seg(p, .92, 1), dim, al); if(nx > .9) (al ? tagR : tagS)(sp, "lb3", F, q.nx[0], eqT(q.nx[0]), RC[3], { o:nx, pri:4, at:[.7, .5, .3, .9, .1], x0:R.xr[0] < 0 ? null : 0 });
    const gapP = (p, o) => { const A = Q[p[0]], B = Q[p[1]], xs = R.xr[0] < 0 ? [-2, 1, 3] : [1, 3, 5]; xs.forEach((x, i) => { const a = yAt(A, x), c = yAt(B, x); if(onB(F, D, [x, a]) && onB(F, D, [x, c])) gapV(sp, "g" + i, F, x, Math.min(a, c), Math.max(a, c), vs(Math.abs(r6(a - c))), { o:seg(o, i * .25, i * .25 + .4) }); }); };
    if(isS(k, "why")){ const o = rv(k, "why"); if(q.T === "par") gapP(nearP(Q), o); else if(o > 0) crossS(sp, "x", F, D, [0, Q[0].b], { o, off:[1, -1] }); } if(nv > 0) gapP(R.par[0], nv); if(st > 0) crossS(sp, "x", F, D, [0, Q[R.fan[0][0]].b], { o:st, off:[1, -1] });
    if(bg > 0) stairS(sp, "sb", F, D, Q[R.st], 3, bg, 1);
  }
  const nearP = Q => { const G = nearL(Q); return G.map(z => Q.indexOf(z)); };
  /* Explore: two lines to change */
  const LIM = () => { const l = S.q.l; return l === "sweet" ? { b:[0, 14], m:[0, 5], ms:1, xr:[0, 6], yr:[0, 20] } : l === "mild" ? { b:[0, 14], m:[-3, 4], ms:.5, xr:[0, 6], yr:[0, 16] } : { b:[-9, 9], m:[-5, 5], ms:1, xr:[-5, 5], yr:[-12, 12] }; };
  function cmpS(sp, b, L){
    const V = LIM(), u = G.u, F = evF(b, W0of(b, V.xr, V.yr)), D = evS(sp, F, { lines:L.L.map((z, i) => q1L(V, z, i)), skY:L.L.map(z => z.b) }), X = meetL(L.L[0], L.L[1]); arwS(sp, F, V, L.L); labE(sp, F, L.L, null, 1); if(!X.par) crossS(sp, "x", F, D, xyP(X), { h:tdy(X) ? pkT(xyP(X)) : "" });
    else if(!X.same) (V.xr[0] < 0 ? [-2, 2] : [1, 4]).forEach((x, i) => { const y = L.L.map(z => yAt(z, x)); if(y.every(v => onB(F, D, [x, v]))) gapV(sp, "g" + i, F, x, Math.min(...y), Math.max(...y), vs(X.gap), { o:1 }); });
    if(S.go) return; L.L.forEach((z, i) => { const s = [0, z.b], hx = [4, 3, 2, 1].find(x => { const y = yAt(z, x + (i ? .5 : 0)); return y > V.yr[0] + .5 && y < V.yr[1] - .5; }) || 1, h = hx + (i ? .5 : 0), e = [h, yAt(z, h)];
      sp.push(hdlS("hs" + i, F.P(s), RC[i], u * .46)); G.HL.push({ F, one:F.P(s), set:(x, y) => { z.b = clamp(Math.round(y), V.b[0], V.b[1]); } }); if(onB(F, D, e)){ sp.push(rawS("he" + i, `<rect x="${f1(F.X(h) - u * .42)}" y="${f1(F.Y(e[1]) - u * .42)}" width="${f1(u * .84)}" height="${f1(u * .84)}" rx="${f1(u * .16)}" fill="#fff" stroke="${RC[i]}" stroke-width="${f1(u * .2)}"/>`, { z:4 })); G.HL.push({ F, one:F.P(e), set:(x, y) => { z.m = clamp(r6(Math.round((y - z.b) / h / V.ms) * V.ms), V.m[0], V.m[1]); } }); } });
  }
  /* Make this graph */
  function picS(sp, b, L){
    const P = L.pc, V = P.V, F = evF(b, W0of(b, V.xr, V.yr)), LS = P.T.map((t, i) => P.done.includes(i) ? q1L(V, t, P.done.indexOf(i)) : { m:t.m, b:t.b, x0:V.xr[0] < 0 ? null : 0, c:"#94a3b8", sw:Math.max(4, G.u * .3), dash:"2 9", arr:0 }); if(P.dr) LS.push({ m:P.dr.m, b:P.dr.b, c:CPT, sw:Math.max(2.8, G.u * .18), dash:"10 6", arr:0, x0:V.xr[0] < 0 ? null : 0 });
    const D = evS(sp, F, { lines:LS }); arwS(sp, F, V, P.done.map(t => P.T[t])); P.done.forEach((t, i) => tagR(sp, "lb" + i, F, P.T[t], eqT(P.T[t]), RC[i], { O:P.T, x0:V.xr[0] < 0 ? null : 0, f:.75 })); if(P.dr) mkS(sp, "dr", F, D, 0, [0, P.dr.b], { c:CPT });
  }

  /* ---------------- tab 3 ---------------- */
  const mixT = (A, B, t) => t <= 0 ? A : t >= 1 ? B : { x:lerp(A.x, B.x, t), y:lerp(A.y, B.y, t), w:lerp(A.w, B.w, t), h:lerp(A.h, B.h, t), W:A.W.map((w, i) => lerp(w, B.W[i], t)), rh:lerp(A.rh, B.rh, t), fs:lerp(A.fs, B.fs, t), hh:lerp(A.hh, B.hh, t) };
  const headT = L => ({ h:["~x~", eqT(L[0]), eqT(L[1])], c:[CX, RC[0], RC[1]] });
  function pMt(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLv3(sp, b, L); const nar = b.w < 560, HT = headT(R.L), T = Object.assign({ rows:R.rows }, HT), W0 = tabF(b, T); if(G.card){ tabS2(sp, "tb", W0, T, { t:0 }); return; }
    const sl = pg(k, "see", 0, .3), rw = rv(k, "row"), tn = R.wh ? 0 : pg(k, "ten", 0, .35), T2 = R.wh ? T : Object.assign({ rows:R.tn }, HT), lb = { x:b.x, y:b.y, w:Math.min(b.w * .44, u * 19), h:b.h }, WA = tabF(b, T2), WB = tabF(lb, T2), hot = R.wh ? R.at : R.it, ho = R.wh ? rw : rv(k, "ten"), op = nar ? 1 - sl : 1;
    if(tn < 1 && !R.wh) tabS2(sp, "tb", W0, T, { t:pg(k, "row", 0, .9), o:1 - tn, arrow:R.il, ao:isS(k, "row") ? 0 : isS(k, "bt") ? rv(k, "bt") : 1 }); if(R.wh || tn > 0) tabS2(sp, R.wh ? "tb" : "tc", mixT(WA, WB, nar ? 0 : sl), T2, { t:R.wh ? pg(k, "row", 0, .9) : pg(k, "ten", .3, 1), o:(R.wh ? 1 : tn) * op, hot, ho });
    if(k < IDX.see || sl < 1 && G.e < .25) return; const gx = nar ? b.x : WB.x + WB.w + u * 1.3, gb = { x:gx, y:b.y, w:b.x + b.w - gx, h:b.h }, F = evF(gb, W0of(gb, R.xr, R.yr)), g = pg(k, "see", .28, 1), ls = seg(g, .55, .95), D = evS(sp, F, { o:seg(g, 0, .12), lines:ls > 0 ? R.L.map((z, i) => q1L(R, z, i, R.xr[0] < 0 ? { t:ls, arr:seg(ls, .95, 1) } : { t:ls })) : [] }); if(ls >= 1) arwS(sp, F, R, R.L);
    [0, 1].forEach(i => marksS(sp, "mk" + i, F, D, i, R.rows.map(r => [r[0], r[1 + i]]), seg(g, .1 + i * .06, .6), u * .3)); if(ls > .9 && nar) labE(sp, F, R.L, null, seg(ls, .9, 1)); if(ls >= 1) crossS(sp, "x", F, D, [R.X.x, R.X.y], { o:seg(g, .93, 1) });
  }
  function pNm(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLv3(sp, b, L); const F0 = evF(b, W0of(b, R.xr, R.yr)), z = G.card ? 0 : pg(k, "zm", 0, .82), [A, B] = R.L, X = R.X, p = q.p, y2 = yAt(B, p[0]), mid = (Math.min(p[0], X.x) + Math.max(p[0], X.x)) / 2; let F = F0; if(z > 0) F = evZ(F0, evF(b, evC(b, W0of(b, R.xr, R.yr), mid - .3, mid + .3, 0, 0, lwOf(R.yr, 1), (Math.min(p[1], y2) + Math.max(p[1], y2)) / 2)), z);
    const D = evS(sp, F, { lines:R.L.map((l, i) => q1L(R, l, i)) }); if(z < .5) arwS(sp, F, R, R.L); if(z < .05 || z >= 1) labE(sp, F, R.L, null, 1); if(G.card) return; const f = rv(k, "fst"), s = rv(k, "snd"); if(f > 0) sp.push(lnS("vx", [F.X(p[0]), F.y + 3], [F.X(p[0]), D.ay], CX, { sw:2, dash:"6 5", o:.7 * f, z:1 }));
    if(f > 0) mkS(sp, "p0", F, D, 0, p, { o:f }); if(s > 0) mkS(sp, "p1", F, D, 1, [p[0], y2], { o:s }); if(isS(k, "so") && rv(k, "so") > 0) gapV(sp, "g", F, p[0], Math.min(p[1], y2), Math.max(p[1], y2), Math.abs(F.sy) > u * 1.4 ? "1" : "", { o:rv(k, "so") });
    if(z >= 1){ crossS(sp, "x", F, D, [X.x, X.y], { o:1, off:[X.x > p[0] ? 1 : -1, 0] }); const w = (i, y, t) => { if(onB(F, D, [p[0], y])) ptS(sp, "q" + i, F, [p[0], y], { h:pkT([p[0], y]), c:RC[i], r:u * .3, fs:u * 1.02, off:[X.x > p[0] ? -1 : 1, 0] }); }; w(0, p[1]); w(1, y2); }
  }
  function pWb(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLv3(sp, b, L); const [A, B] = R.L, x = q.x, y = yAt(A, x), F = evF(b, W0of(b, R.xr, R.yr)), yv = G.card ? 0 : rv(k, "yv"), sv = G.card ? 0 : rv(k, "sv"), g = G.card ? 0 : pg(k, "see", .05, .8), LS = [LN(A, 0)]; if(g > 0) LS.push(LN(B, 1, { t:g, arr:seg(g, .95, 1) })); const D = evS(sp, F, { lines:LS }); tagS(sp, "lb0", F, A, eqT(A), RC[0], { pri:5 }); if(g > .9) tagS(sp, "lb1", F, B, eqT(B), RC[1], { o:seg(g, .9, 1), at:[.12, .22, .34, .8, .66], pri:5 });
    sp.push(lnS("vx", [F.X(x), F.y + 3], [F.X(x), F.B - 3], CX, { sw:2, dash:"6 5", o:.75, z:1 })); mkS(sp, "bs", F, D, 1, [0, B.b]); if(yv > 0) crossS(sp, "x", F, D, [x, y], { o:yv, off:[Math.sign(x), y > 0 ? -1 : 1] });
    if(sv > 0){ const n = Math.abs(x), s = Math.sign(x); let d = ""; for(let j = 0; j < n; j++){ const a = seg(sv, j / n, (j + .5) / n), c = seg(sv, (j + .5) / n, (j + 1) / n); if(a <= 0) break; const p = F.P([s * j, yAt(B, s * j)]), e = F.P([s * (j + 1), yAt(B, s * (j + 1))]); d += `M${f1(p[0])} ${f1(p[1])}H${f1(lerp(p[0], e[0], a))}`; if(c > 0) d += `V${f1(lerp(p[1], e[1], c))}`; } sp.push(rawS("st", `<path d="${d}" stroke="${COL.step}" stroke-width="${f1(Math.max(2.4, u * .16))}" fill="none" stroke-linejoin="round"/>`, { z:2, o:isS(k, "sv") ? 1 : 1 - g })); }
  }
  const stp3 = () => isInt(r6(S.R.X.x * 2)) ? .5 : .1;
  function pLv3(sp, b, L){
    if(L.fl) return flagS(sp, b, L); const R = S.R, u = G.u, F = evF(b, W0of(b, R.xr, R.yr)), D = evS(sp, F, { lines:L.ln ? R.L.map((z, i) => q1L(R, z, i)) : [] }), y = R.L.map(z => yAt(z, L.x)), eq = same(y[0], y[1]); if(L.ln){ arwS(sp, F, R, R.L); labE(sp, F, R.L, null, 1); }
    sp.push(lnS("vx", [F.X(L.x), F.y + 3], [F.X(L.x), F.B - 3], CX, { sw:2.2, dash:"6 5", o:.8, z:1 })); if(eq) crossS(sp, "x", F, D, [L.x, y[0]]); else { y.forEach((v, i) => mkS(sp, "m" + i, F, D, i, [L.x, v], { r:u * .42 })); const a = clamp(Math.min(...y), F.iy(D.box.y1), F.iy(D.box.y0)), c = clamp(Math.max(...y), F.iy(D.box.y1), F.iy(D.box.y0)); if(c - a > 0 && Math.abs(F.Y(a) - F.Y(c)) > u * 1.5) gapV(sp, "g", F, L.x, a, c, vs(Math.abs(r6(y[0] - y[1])), 4), { side:L.x > (R.xr[0] + R.xr[1]) / 2 ? -1 : 1 }); }
    sp.push(hdlS("tm", [F.X(L.x), D.ay], CX, u * .52)); const st = stp3(); G.HL.push({ F, one:[F.X(L.x), D.ay], any:1, set:x => { L.x = clamp(r6(Math.round(x / st) * st), R.xr[0], R.xr[1]); } });
  }
  function flagS(sp, b, L){
    const Z = L.fl, V = Z.V, u = G.u, F = evF(b, W0of(b, V.xr, V.yr)), LS = Z.G.map((g, i) => ({ m:g.m, b:g.b, x0:V.xr[0] < 0 ? null : 0, c:TEAM.on ? TMC[g.by] : RC[i % 5], sw:Math.max(3, u * .18), arr:V.xr[0] < 0 ? 1 : 0, o:.9 })); if(Z.bad) LS.push({ m:Z.bad.m, b:Z.bad.b, c:"#e11d48", dash:"9 6", sw:Math.max(2.6, u * .16), arr:0, x0:V.xr[0] < 0 ? null : 0 }); const D = evS(sp, F, { lines:LS }), P = F.P(Z.p); if(Z.bad){ const y = yAt(Z.bad, Z.p[0]); if(onB(F, D, [Z.p[0], y])) gapV(sp, "g", F, Z.p[0], Math.min(y, Z.p[1]), Math.max(y, Z.p[1]), vs(Math.abs(r6(y - Z.p[1]))), { o:1, side:-1 }); }
    const h = u * 2; sp.push(rawS("flag", `<path d="M${f1(P[0])} ${f1(P[1])}V${f1(P[1] - h)}" stroke="#0f172a" stroke-width="${f1(u * .16)}"/><path d="M${f1(P[0])} ${f1(P[1] - h)}l${f1(u * 1.35)} ${f1(u * .45)}l${f1(-u * 1.35)} ${f1(u * .5)}Z" fill="${CPT}"/><circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(u * .3)}" fill="${CPT}" stroke="#fff" stroke-width="1.6"/>`, { z:4, lines:[{ x1:P[0], y1:P[1], x2:P[0], y2:P[1] - h }] })); const C = roundP(P, txW(pkT(Z.p), u * 1.12), u * 1.12, u * .5, [1, 1]); sp.push(txS("flagt", C[0].x, C[0].y, pkT(Z.p), { fs:u * 1.12, c:CPT, pri:9, alts:C.slice(1), z:4 }));
  }
  const TMC = ["#1d4ed8", "#c2410c"];

  /* ---------------- tab 4 ---------------- */
  function dlB(sp, b, D_, L, W, o){
    o = o || {}; const u = G.u, fs = clamp(u * .9, 11, 20), tt = fs * 1.55, bx = { x:b.x, y:b.y + tt, w:b.w, h:b.h - 2 * tt }, F = evF(bx, evW(bx, W.xr, W.yr, lwOf(W.yr, 0))), t = o.t == null ? 1 : o.t, y = D_.y, e = L.map(z => z.m < 0 ? z.b / -z.m : 1e9), ds = !!D_.dot, op = i => o.dim && o.dim[i] != null ? o.dim[i] : 1;
    const D = evS(sp, F, { names:false, under:o.under, skY:o.skY, lines:t > 0 ? L.map((z, i) => ({ m:z.m, b:z.b, x0:0, x1:Math.min(e[i], lerp(0, W.xr[1] + 2, t)), c:RC[i], sw:ds ? 2.2 : Math.max(3, u * .2), dash:ds ? "3 7" : null, o:op(i) * (ds ? .7 : 1) })) : [] });
    capS(sp, "ty", b.x + 2, b.y + fs, cap(y.n) + (y.$ ? " ($)" : y.s ? ` (${y.s})` : ""), { fs, c:COL.ink, a:"start" }); capS(sp, "tx", b.x + b.w - 2, b.y + b.h - fs * .35, cap(D_.x.n), { fs, c:CX, a:"end" });
    if(t > 0) L.forEach((z, i) => { const P = []; for(let x = 0; x <= Math.min(W.xr[1], e[i]) + 1e-9; x++) P.push([x, yAt(z, x)]); marksS(sp, "mk" + i, F, D, i, P, t, u * (ds ? .34 : .24), op(i)); }); if(t >= 1 && o.lab !== false) L.forEach((z, i) => tagS(sp, "lb" + i, F, z, D_.n[i], RC[i], { cls:"ui", fs:Math.max(u * .96, 10.8), x0:0, x1:Math.min(e[i], W.xr[1]), o:op(i) < .6 ? 0 : op(i), at:i ? [.88, .74, .6, .3, .16, .45] : [.12, .24, .9, .76, .62, .4], pri:5 })); return { F, D };
  }
  function pDl(sp, k, b){
    const q = S.q, R = S.R, D_ = R.D, u = G.u, L = liveAt(k); if(L) return pDlLive(sp, b, L); const W = { xr:R.xr, yr:R.yr }; if(G.card){ dlB(sp, b, D_, R.L, W, { t:0 }); return; } const t = pg(k, "same", .05, .85), ad = rv(k, "adv"), wf = IDX.wif != null ? rv(k, "wif") : 0, w = q.u.w, X = R.X, b0 = bestAt(D_, R.L, Math.max(.001, R.on ? X.x / 2 : 1));
    const und = ad > 0 && wf <= 0 ? (F, D) => { const x = R.on ? F.X(X.x) : F.R, y0 = F.y, a = (ad * .13).toFixed(3); return `<rect x="${f1(D.ax)}" y="${f1(y0)}" width="${f1(Math.max(0, x - D.ax))}" height="${f1(D.ay - y0)}" fill="${RC[b0]}" opacity="${a}"/>` + (R.on ? `<rect x="${f1(x)}" y="${f1(y0)}" width="${f1(Math.max(0, F.R - x))}" height="${f1(D.ay - y0)}" fill="${RC[1 - b0]}" opacity="${a}"/>` : ""); } : null;
    const { F, D } = dlB(sp, b, D_, R.L, W, { t, under:und, dim:wf > 0 ? [0, 1].map(i => i === w.i ? 1 - .75 * wf : 1) : null }), us = rv(k, "use"), at = (x, o, lab) => { sp.push(lnS("vx", [F.X(x), F.y + 3], [F.X(x), D.ay], CX, { sw:2, dash:"6 5", o:.75 * o, z:1 })); chipA(sp, "vc", F, D, 0, x, vs(x), { o }); if(lab > 0) R.L.forEach((z, i) => { const y = yAt(z, x); mkS(sp, "u" + i, F, D, i, [x, y], { o:lab, r:u * .44 }); const hi = y > yAt(R.L[1 - i], x) || y === yAt(R.L[1 - i], x) && !i; const T = dYw(D_, y), wd = txW(T, u * 1.08) / 2 + u * .8; sp.push(txS("ut" + i, F.X(x) + wd, F.Y(y) + u * (hi ? -.1 : .75), T, { fs:u * 1.08, c:RC[i], pri:8, o:lab, alts:[{ x:F.X(x) - wd, y:F.Y(y) + u * .36, pen:1 }, { x:F.X(x) + wd, y:F.Y(y) + u * .36, pen:1 }] })); }); };
    if(k <= IDX.eqn) at(q.u.x, 1, us); if(isS(k, "same") && G.e < .06) at(q.u.x, 1 - G.e / .06, 1);
    const sm = rv(k, "same"); if(sm > 0 && k <= IDX.adv && R.on) crossS(sp, "x", F, D, [X.x, X.y], { o:sm, h:R.wh || !D_.dot ? pkT([X.x, X.y]) : "", off:[0, X.y > R.yr[1] * .6 ? 1 : -1] }); if(!R.on && X.par && sm > 0) [1, 4].forEach((x, i) => { const y = R.L.map(z => yAt(z, x)); gapV(sp, "g" + i, F, x, Math.min(...y), Math.max(...y), dYw(D_, X.gap), { o:sm * (k <= IDX.adv ? 1 : 0) }); });
    if(ad > .6 && wf <= 0){ const fs = Math.max(u * .95, 10.8), nmS = (i, xa, xz) => { const t = cap(D_.n[i]), W_ = txW(t, fs, "ui"); if(W_ + 8 < xz - xa) capS(sp, "rg" + i, (xa + xz) / 2, D.ay - u * .6, t, { fs, c:RC[i], o:seg(ad, .6, 1), fix:false, own:true, z:3, pri:2, alts:[{ x:(xa + xz) / 2, y:F.y + u * 1.2, pen:1 }] }); }; if(R.on){ nmS(b0, D.ax, F.X(X.x)); nmS(1 - b0, F.X(X.x), F.R); } else nmS(b0, D.ax, F.R); }
    if(wf > 0){ const z = ln(R.L[w.i].m, w.b), e = z.m < 0 ? w.b / -z.m : R.xr[1] + 2, x1 = Math.min(e, R.xr[1]), p = F.P([0, w.b]), s = F.P([lerp(0, x1, wf), yAt(z, lerp(0, x1, wf))]); sp.push(lnS("wl", p, s, RC[w.i], { sw:Math.max(3, u * .2), dash:"9 6", z:2 })); const Y = meetL(z, R.L[1 - w.i]); if(wf > .8) tagS(sp, "wt", F, z, D_.n[w.i], RC[w.i], { cls:"ui", fs:u * .96, x0:0, x1, o:seg(wf, .8, 1), at:[.9, .76, .62, .4, .2], pri:4 }); if(wf > .8) crossS(sp, "y", F, D, [Y.x, Y.y], { o:seg(wf, .8, 1), off:[0, Y.y > R.yr[1] * .6 ? 1 : -1] }); if(!isS(k, "wif")) void 0; }
  }
  const W4 = () => { const R = S.R; return { xr:[0, Math.max(R.xr[1], 10)], yr:[0, Math.max(R.yr[1], ...S.R.L.map(z => yAt(z, 10))) * 1.12] }; };
  function pDlLive(sp, b, L){
    const D_ = S.R.D, u = G.u, W = W4(), Q = L.g, { F, D } = dlB(sp, b, D_, L.L, W, { t:Q && L.hg && !Q.pick ? 0 : 1, skY:Q ? null : L.L.map(z => z.b) }), X = meetL(L.L[0], L.L[1]), x = Q ? Q.x : L.x; if(!Q && !X.par && X.x > 0) crossS(sp, "x", F, D, xyP(X), { h:D_.dot && !isInt(X.x) ? "" : tdy(X) ? pkT(xyP(X)) : "", off:[0, X.y > W.yr[1] * .6 ? 1 : -1] });
    if(Q){ chipA(sp, "vc", F, D, 0, x, vs(x), {}); sp.push(lnS("vx", [F.X(x), F.y + 3], [F.X(x), D.ay], CX, { sw:2.2, dash:"6 5", o:.85, z:1 })); if(Q.pick != null){ const y = L.L.map(z => yAt(z, x)); y.forEach((v, i) => mkS(sp, "u" + i, F, D, i, [x, v], { r:u * .46 })); if(!same(y[0], y[1])) gapV(sp, "g", F, x, Math.min(...y), Math.max(...y), dYw(D_, Math.abs(r6(y[0] - y[1]))), { side:x > W.xr[1] / 2 ? -1 : 1 }); } return; }
    if(S.go) return; L.L.forEach((z, i) => { if(onB(F, D, [0, z.b])){ sp.push(hdlS("hs" + i, F.P([0, z.b]), RC[i], u * .44)); G.HL.push({ F, one:F.P([0, z.b]), set:(x, y) => { z.b = clamp(Math.round(y / D_.bs) * D_.bs, 0, D_.bM); } }); } });
  }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, big = h => `<div class="num bigQ">${h}</div>`, T = h => `<div class="taskL">${h}</div>`, stk = A => `<div class="num bigQ stk">${A.map(z => `<div>${z}</div>`).join("")}</div>`;
    if(K === "rc") return { t:"The race", s:"On floor tiles, one step for every clap", slot:T(saysR(q.L)), fig:cardFig(430, 270, 12) };
    if(K === "rb"){ const k = 1 - q.u; return { t:"The race", s:"Work backwards", slot:T(`${nmL(k)} starts on tile ${N(q.L[k].b)} and ${tkW(q.L[k].m)}. ${nmL(q.u)} starts on tile ${N(q.L[q.u].b)}. They are level after ${clp(q.n)}.`), note:`What is ${NAM[q.u]}’s step?` }; }
    if(K === "fa") return { t:"Same or different?", s:"Three lines on one set of axes", slot:stk(q.L.map((z, i) => eqL(i, z))) };
    if(K === "od") return { t:"Same or different?", s:"One of these doesn’t belong", slot:stk(q.L.map((z, i) => eqL(i, z, q.w[i]))) };
    if(K === "mt") return { t:"Where do they meet?", s:"Two equations, and one point that works in both", slot:stk(q.L.map((z, i) => eqL(i, z))) };
    if(K === "nm") return { t:"Where do they meet?", s:"Look first, then check", slot:stk(q.L.map((z, i) => eqL(i, z))), fig:cardFig(400, 205, 12) };
    if(K === "wb") return { t:"Where do they meet?", s:"Work backwards", slot:T(`Two lines cross where ${xe(q.x)}. One of them is ${eqL(0, q.L[0])}. The other starts at ${N(q.L[1].b)}. What is its step?`) };
    return { t:R.D.t, s:R.D.lo ? "Which one is the better deal?" : "Who is in front, and for how long?", slot:T(R.D.own ? esc(R.D.txt) : R.L.map((z, i) => R.D.say(`<b class="ln${i}">${R.D.n[i]}</b>`, z)).join(" ")) };
  }

  /* =====================================================================
     EXPLORE, AND THE STEP WITH THE GRAPHER
     ===================================================================== */
  const TEAM = { n:[0, 0], turn:0, on:false }, TN = ["Blue", "Orange"];
  const teamR = (now, n) => `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${now === i ? " now" : ""}">${TN[i]}<b>${(n || TEAM.n)[i]}</b></span>`).join("")}</div>`, strR = L => `<div class="strk"><span>in a row</span><b>${L.str}</b><span>best ${L.best}</span></div>`;
  const cpL = L => L.map(z => ln(z.m, z.b));
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind; if(K === "rc" || K === "rb"){ const V = LV1(); return { L:cpL(q.L).map(z => ln(clamp(z.m, ...MX1), clamp(z.b, ...V.b))), t:0, jn:false, ch:null, g:null, str:0, best:0 }; }
    if(K === "fa" || K === "od"){ const V = LIM(); return { L:cpL([q.L[0], q.L[1]]).map(z => ln(clamp(Math.round(z.m / V.ms) * V.ms, ...V.m), clamp(Math.round(z.b), ...V.b))), ch:null, pc:null, sent:false }; }
    if(K === "dl") return { L:cpL(R.L), ch:null, g:null, hg:false, str:0, best:0 }; const s = stp3(), x0 = R.xr[0] < 0 ? 0 : 1; return { x:same(x0, R.X.x) ? x0 + 1 : x0, st:s, ln:true, ch:null, fl:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const segB = (A, on) => `<div class="segB" role="group">${A.map(([v, t]) => `<button type="button" data-act="mode" data-v="${v}" aria-pressed="${v === on}"${v === on ? ` class="on"` : ""}>${t}</button>`).join("")}</div>`;
  /* the starts and the steps of two lines, side by side. data-v is the line, b or m, and how much */
  const tgO = h => h.replace(/<[^>]+>/g, "");
  function grid2(H, rows){ return `<table class="gtb"><tr><td></td>${H.map((h, i) => `<th class="ln${i}">${h.replace(/\u2011/g, "-")}</th>`).join("")}</tr>${rows.map(([w, k, V]) => `<tr><td>${w}</td>${V.map((v, i) => `<td><span class="nb"><button type="button" data-act="lv" data-v="${i}${k}-1" aria-label="${w}, ${tgO(H[i])}: less"${v[1] ? " disabled" : ""}>${MINUS}</button><b>${v[0]}</b><button type="button" data-act="lv" data-v="${i}${k}1" aria-label="${w}, ${tgO(H[i])}: more"${v[2] ? " disabled" : ""}>+</button></span></td>`).join("")}</tr>`).join("")}</table>`; }
  const sgV = v => v > 0 ? `+${vs(v)}` : vs(v);

  /* ---- tab 1 ---- */
  function raceCard(){
    const L = needLive(); if(L.g) return quickCard(L); const V = LV1(), K = L.L, X = meetL(K[0], K[1]), c = L.ch, done = okCh(c, L), t = Math.round(L.t), A = yAt(K[0], t), B = yAt(K[1], t), off = [A, B].map(v => v < V.yr[0] || v > V.yr[1]);
    return `${segB([["rc", "The race"], ["qk", "Who’s in front?"]], "rc")}${grid2(NAM, [["Start", "b", K.map(z => [vs(z.b), z.b <= V.b[0], z.b >= V.b[1]])], ["Step", "m", K.map(z => [sgV(z.m), z.m <= MX1[0], z.m >= MX1[1]])]])}<div class="ovBtns three clp">${chip("clap", 1, "One clap", " go", t >= LN1)}${chip("race", 1, "Race", "", t >= LN1)}<button type="button" class="ovChip" data-act="back0" data-v="1" aria-label="Back to the start" title="Back to the start"${t ? "" : " disabled"}>↺</button></div><div class="ovBtns">${tog("jn", L.jn, "Join the marks")}</div>${vsay(`After ${clp(t)}: ${off[0] ? `${NAM[0]} is off the tiles` : `${NAM[0]} ${N(A)}`}, ${off[1] ? `${NAM[1]} is off the tiles` : `${NAM[1]} ${N(B)}`}.${same(A, B) ? " Level!" : ""}`, same(A, B) ? "good" : "ask")}${chalB(L, c && c.h, done)}`;
  }
  function quickNew(L){ const V = LV1(), l = S.q.l; L.t = 0; L.g = until(() => { const n = rnd(2, 6), lv = hf() < .22, a = ln(l === "sweet" ? rnd(1, 4) : pick([-2, -1, 1, 2, 3, 4]), rnd(V.b[0] + 1, V.b[1] - 1)), b = ln(l === "sweet" ? rnd(1, 4) : pick([-2, -1, 0, 1, 2, 3, 4]), rnd(V.b[0] + 1, V.b[1] - 1)), y = [a, b].map(z => yAt(z, n)), d = y[0] - y[1]; if(a.m === b.m || a.b === b.b || lv !== (d === 0) || y.some(v => v < V.yr[0] || v > V.yr[1]) || !lv && Math.abs(d) > 5 || !lv && hf() < .6 && Math.sign(d) === Math.sign(a.b - b.b)) return null; return { L:[a, b], n, pick:null }; }) || { L:[ln(1, 8), ln(3, 0)], n:5, pick:null }; }
  function quickCard(L){
    const Q = L.g, y = Q.L.map(z => yAt(z, Q.n)), r = y[0] === y[1] ? "2" : y[0] > y[1] ? "0" : "1", P = Q.pick, st = v => P == null ? "" : v === r ? " ok" : v === P ? " no" : "", busy = P != null && L.t < Q.n;
    return `${segB([["rc", "The race"], ["qk", "Who’s in front?"]], "qk")}${TEAM.on ? teamR(P == null ? TEAM.turn : -1) : strR(L)}<div class="taskL">${saysR(Q.L)}</div><div class="taskL">Who is in front after ${clp(Q.n)}?</div><div class="ovBtns three">${chip("pk", "0", NAM[0], st("0"), P != null)}${chip("pk", "2", "Level", st("2"), P != null)}${chip("pk", "1", NAM[1], st("1"), P != null)}</div>${P == null || busy ? `<div class="tryL">Say it before they walk.</div>` : `${vsay(`${P === r ? "Yes: " : ""}${NAM[0]} is on ${N(y[0])}, and ${NAM[1]} is on ${N(y[1])}.`, P === r ? "good" : "ask")}<div class="ovBtns">${chip("nxt", 1, "Another race", " go")}</div>`}`;
  }
  function chals1(L){
    const V = LV1(), n = rnd(2, 6), X = K => meetL(K[0], K[1]), inV = z => z.y >= V.yr[0] && z.y <= V.yr[1], lv = K => { const z = X(K); return !z.par && z.x > 0 && inV(z) ? z : null; }, y = rnd(V.b[0] + 4, V.b[1] - 3), w = rnd(0, 1);
    return [() => ({ h:`Make them level after ${clp(n)}.`, ok:K => { const z = lv(K); return !!z && same(z.x, n); } }), () => ({ h:`Make them level on tile ${N(y)}.`, ok:K => { const z = lv(K); return !!z && isInt(z.x) && same(z.y, y) && z.x <= LN1; } }), () => ({ h:"Make a race where the gap never changes.", ok:K => X(K).par && !X(K).same }), () => ({ h:"Make them pass each other between two claps.", ok:K => { const z = lv(K); return !!z && !isInt(z.x) && z.x < LN1; } }), () => ({ h:"Make them walk towards each other, and be level after a clap.", ok:K => { const z = lv(K); return !!z && isInt(z.x) && K[0].m * K[1].m < 0 && z.x <= LN1; } }), () => ({ h:"Make a race where the gap gets bigger every clap.", ok:K => { const z = X(K); return !z.par && z.x <= 0; } }), () => ({ h:`${NAM[1 - w]} stands still. Make ${NAM[w]} catch up after ${clp(n)}.`, ok:K => { const z = lv(K); return !!z && !K[1 - w].m && K[w].b < K[1 - w].b && same(z.x, n); } })];
  }

  /* ---- tab 2 ---- */
  function typCard(){ const q = S.q, L = needLive(); return `<div class="taskL">Type these into the grapher:</div><div class="eqs">${q.L.map((z, i) => `<div>${eqL(i, z, q.w && q.w[i])}</div>`).join("")}</div><div class="ovBtns two">${chip("gop", 1, "Open the grapher")}${chip("gsend", 1, "Type them in for me")}</div><div class="tryL">What do you notice? Then press Next to draw them here.</div>`; }
  function cmpSay(K){ const X = meetL(K[0], K[1]); return X.same ? "They are the same line." : X.par ? `The same step, so they never meet. The gap is always ${N(X.gap)}.` : !X.x ? `The same start, so they meet on the ${yI}‑axis.` : `They meet at ${xyH(X)}.`; }
  function cmpCard(){
    const L = needLive(), V = LIM(), K = L.L, c = L.ch, done = okCh(c, L), X = meetL(K[0], K[1]);
    return `${segB([["cmp", "Two lines"], ["pic", "Make this graph"]], "cmp")}${grid2(K.map((z, i) => eqL(i, z)), [["Start", "b", K.map(z => [vs(z.b), z.b <= V.b[0], z.b >= V.b[1]])], ["Step", "m", K.map(z => [vs(z.m), z.m <= V.m[0], z.m >= V.m[1]])]])}${vsay(cmpSay(K), X.par ? "good" : "ask")}<div class="ovBtns">${gBtn}</div>${chalB(L, c && c.h, done)}`;
  }
  function chals2(L){
    const V = LIM(), X = K => meetL(K[0], K[1]), g = rnd(2, 6), px = pick(V.xr[0] < 0 ? [-3, -2, -1, 1, 2, 3] : [1, 2, 3, 4]), py = V.xr[0] < 0 ? nz(-6, 6) : rnd(4, 12);
    return [() => ({ h:"Make two lines that never meet.", ok:K => X(K).par && !X(K).same }), () => ({ h:`Make two lines that never meet, with a gap of ${N(g)}.`, ok:K => X(K).par && same(X(K).gap, g) }), () => ({ h:`Make them meet on the ${yI}‑axis.`, ok:K => !X(K).par && !X(K).x }), () => ({ h:`Make them cross at ${pkH([px, py])}.`, ok:K => { const z = X(K); return !z.par && same(z.x, px) && same(z.y, py); } }), () => ({ h:`Make them cross where ${xe(px)}.`, ok:K => !X(K).par && same(X(K).x, px) }), () => V.m[0] < 0 ? { h:"Make the violet line go down, and be steeper than the green one.", ok:K => K[1].m < 0 && Math.abs(K[1].m) > Math.abs(K[0].m) } : null, () => V.m[0] < 0 ? { h:"Make both of them go down, and never meet.", ok:K => K[0].m < 0 && X(K).par && !X(K).same } : null, () => V.xr[0] < 0 ? { h:"Make them cross where both numbers are less than zero.", ok:K => { const z = X(K); return !z.par && z.x < 0 && z.y < 0; } } : null];
  }
  /* Make this graph: say the start and the step of a line, and only then see it */
  function picNew(L){
    const l = LEVS.includes(S.q.l) ? S.q.l : "mild", V = VW[l === "spicy" ? "med" : l], s = (...A) => A.map(([m, b]) => ln(m, b)), P = { sweet:[() => { const m = rnd(1, 2), b = rnd(0, 3), d = rnd(2, 4); return s([m, b], [m, b + d], [m, b + 2 * d]); }, () => { const b = rnd(1, 5); return s([1, b], [2, b], [3, b]); }, () => s([3, rnd(0, 2)], [1, rnd(6, 9)]), () => { const b = rnd(1, 4); return s([2, b], [2, b + 5], [0, b + 5]); }],
      mild:[() => { const a = rnd(1, 4), b = rnd(12, 15); return s([2, a], [-2, b]); }, () => { const b = rnd(5, 8); return s([1, b], [0, b], [-1, b]); }, () => { const b = rnd(6, 8); return s([-1, b], [-1, b + 3], [-1, b + 6]); }, () => { const a = rnd(2, 5); return s([.5, a], [.5, a + 4], [-1, 12]); }],
      med:[() => { const d = rnd(3, 6); return s([1, d], [-1, d], [1, -d], [-1, -d]); }, () => s([1, 0], [-1, 0], [3, 0], [-3, 0]), () => { const m = pick([2, -2]), d = rnd(2, 4); return s([m, -d], [m, 0], [m, d]); }, () => { const b = nz(-4, 4); return s([2, b], [-2, b], [0, b]); }], spicy:[() => { const d = pick([4, 6]); return s([.5, d], [-.5, d], [.5, -d], [-.5, -d]); }, () => { const b = nz(-3, 3); return s([4, b], [-4, b], [1, b], [-1, b]); }, () => { const m = pick([3, -3]), d = rnd(3, 5); return s([m, -d], [m, d], [0, d], [0, -d]); }] }[l], was = L.pc ? JSON.stringify(L.pc.T) : ""; let T; for(let i = 0; i < 20; i++){ T = pick(P)(); if(JSON.stringify(T) !== was) break; }
    TEAM.turn = 0; const q1 = V.xr[0] >= 0; L.pc = { T, V, l, done:[], by:[], gm:1, gb:q1 ? 5 : 1, dr:null, msg:"", tries:0, b:l === "sweet" ? [0, 14] : l === "mild" ? [0, 16] : [-9, 9], m:l === "sweet" ? [0, 5] : l === "mild" ? [-3, 3] : [-5, 5], ms:l === "mild" || l === "spicy" ? .5 : 1 };
  }
  function picTry(L){
    const P = L.pc, g = ln(P.gm, P.gb), i = P.T.findIndex((t, j) => !P.done.includes(j) && sq(t, g)), me = TEAM.turn; if(P.done.length === P.T.length) return; P.tries++; if(i >= 0){ P.done.push(i); P.by.push(me); P.dr = null; P.msg = ["good", P.done.length === P.T.length ? `The whole picture, in ${N(P.tries)} ${P.tries === 1 ? "try" : "tries"}.` : `Yes: ${eqN(g)}.`]; if(TEAM.on) TEAM.n[me]++; }
    else { P.dr = g; const O_ = P.T.filter((t, j) => !P.done.includes(j)), b = O_.find(t => t.b === g.b), m = O_.find(t => t.m === g.m), rep = P.done.some(j => sq(P.T[j], g)); P.msg = ["ask", rep ? "You have found that one already." : b ? `The start is right for one of them. The step isn’t: ${b.m > g.m ? "it needs to be more." : "it needs to be less."}` : m ? `The step is right for one of them. Start it ${m.b > g.b ? "higher" : "lower"}.` : `Look at where a line crosses the ${yI}‑axis first. That is its start.`]; }
    if(TEAM.on && P.done.length < P.T.length) TEAM.turn = 1 - TEAM.turn;
  }
  function picCard(){
    const L = needLive(), P = L.pc, won = P.done.length === P.T.length, s = segB([["cmp", "Two lines"], ["pic", "Make this graph"]], "pic"), tr = TEAM.on ? teamR(won ? -1 : TEAM.turn) : ""; if(won) return `${s}${tr}<div class="eqs">${P.done.map((t, i) => `<div>${eqL(i, P.T[t])}</div>`).join("")}</div>${vsay(P.msg[1], "good")}<div class="tryL">What is the same in all of them, and what is different?</div><div class="ovBtns">${chip("picn", 1, "Another picture", " go")}${gBtn}</div>`;
    return `${s}${tr}<div class="taskL">Find the equation of every line. <span class="cntr">${P.done.length} of ${P.T.length}</span></div><div class="bigP sm">${eqN(ln(P.gm, P.gb))}</div>${stepr("pb", "Start", vs(P.gb), P.gb <= P.b[0], P.gb >= P.b[1])}${stepr("pm", "Step", vs(P.gm), P.gm <= P.m[0], P.gm >= P.m[1])}<div class="ovBtns">${chip("draw", 1, "Draw it", " go")}</div>${P.msg ? vsay(P.msg[1], P.msg[0]) : `<div class="tryL">Decide first. Then draw it, and see.</div>`}`;
  }

  /* ---- tab 3 ---- */
  function slCard(){
    const L = needLive(); if(L.fl) return flCard(L); const R = S.R, y = R.L.map(z => yAt(z, L.x)), d = r6(y[0] - y[1]), eq = same(d, 0), st = stp3(), c = L.ch, done = okCh(c, L), mv = [-1, -st, st, 1].map(v => chip("mvx", v, `${v < 0 ? MINUS : "+"}${vs(Math.abs(v))}`, "", L.x + v < R.xr[0] - 1e-9 || L.x + v > R.xr[1] + 1e-9)).join("");
    return `${segB([["sl", "Along the lines"], ["fl", "Through the flag"]], "sl")}<div class="bigP sm">${xI} = ${cX(vs(L.x, 4))}</div><div class="mvR">${mv}</div><div class="eqs v">${R.L.map((z, i) => `<div><span class="ln${i}">${subN(z, L.x)} = <b>${vs(y[i], 4)}</b></span></div>`).join("")}</div>${vsay(eq ? `The same: they meet at ${pkH([L.x, y[0]])}.` : `The ${d > 0 ? "green" : "violet"} one is ${N(Math.abs(d))} higher.`, eq ? "good" : "ask")}<div class="ovBtns">${tog("ln", L.ln, "Show the lines")}</div>${chalB(L, c && c.h, done)}`;
  }
  function chals3(L){
    const R = S.R, st = stp3(), V = []; for(let x = R.xr[0]; x <= R.xr[1] + 1e-9; x = r6(x + st)) V.push([x, yAt(R.L[0], x), yAt(R.L[1], x)]); const inY = v => v >= R.yr[0] && v <= R.yr[1], W = V.filter(v => inY(v[1]) && inY(v[2])), Z = W.length > 2 ? W : V, p = pick(Z), dd = z => r6(z[1] - z[2]), wh = Z.filter(v => dd(v) && isInt(dd(v))), g = wh.length ? pick(wh) : null, at = (v, x) => V.find(z => same(z[0], x));
    return [() => ({ h:"Find where the two lines meet.", ok:x => same(yAt(R.L[0], x), yAt(R.L[1], x)) }), () => g ? { h:`Find where the ${dd(g) > 0 ? "green" : "violet"} line is ${N(Math.abs(dd(g)))} higher than the other one.`, ok:x => same(r6(yAt(R.L[0], x) - yAt(R.L[1], x)), dd(g)) } : null, () => { const i = rnd(0, 1); return isInt(p[1 + i]) ? { h:`Find where the ${i ? "violet" : "green"} line is at ${N(p[1 + i])}.`, ok:x => same(yAt(R.L[i], x), p[1 + i]) } : null; }, () => { const s = Math.sign(dd(V[0])), z = V.find(v => Math.sign(dd(v)) === -s); return z ? { h:`The ${s > 0 ? "green" : "violet"} line is higher at the left. Find the first place where it isn’t.`, ok:x => same(x, V.find(v => Math.sign(dd(v)) !== s)[0]) } : null; }];
  }
  /* Through the flag: how many different lines can go through one point? */
  const FLN = 8;
  function flNew(L){ const l = LEVS.includes(S.q.l) ? S.q.l : "mild", V = VW[l === "spicy" ? "med" : l], q1 = V.xr[0] >= 0, was = L.fl ? L.fl.p.join() : "", p = until(() => { const x = q1 ? rnd(2, 4) : nz(-3, 3), y = q1 ? rnd(7, l === "sweet" ? 14 : 12) : nz(-6, 6); return [x, y].join() === was ? null : [x, y]; }); TEAM.turn = 0; L.fl = { p, V, l, G:[], bad:null, gm:1, gb:q1 ? 4 : 0, msg:"", k:0, n:[0, 0], b:q1 ? [0, 20] : [-20, 20], m:l === "sweet" ? [0, 6] : [-6, 6] }; }
  function flTry(L){
    const Z = L.fl, g = ln(Z.gm, Z.gb), y = yAt(g, Z.p[0]), me = TEAM.turn; if(Z.k >= FLN) return; if(Z.G.some(w => sq(w, g))){ Z.bad = null; Z.msg = ["ask", "That one is there already. Find a different one."]; return; } Z.k++; if(same(y, Z.p[1])){ Z.G.push(Object.assign(g, { by:me })); Z.n[TEAM.on ? me : 0]++; Z.bad = null; Z.msg = ["good", `${calcL(g, Z.p[0])}. Through the flag!`]; } else { Z.bad = g; Z.msg = ["ask", `At ${xe(Z.p[0])} yours is at ${N(y)}. The flag is at ${N(Z.p[1])}.`]; } if(TEAM.on && Z.k < FLN) TEAM.turn = 1 - TEAM.turn;
  }
  function flCard(L){
    const Z = L.fl, over = Z.k >= FLN, s = segB([["sl", "Along the lines"], ["fl", "Through the flag"]], "fl"), tr = TEAM.on ? teamR(over ? -1 : TEAM.turn, Z.n) : "", n = Z.G.length; if(over) return `${s}${tr}<div class="bigP">${n} ${n === 1 ? "line" : "lines"}</div>${vsay(`${TEAM.on ? Z.n[0] === Z.n[1] ? "It is a draw. " : `${TN[Z.n[0] > Z.n[1] ? 0 : 1]} wins. ` : ""}They all meet at ${pkH(Z.p)}, and nowhere else.`, "good")}<div class="tryL">How many more could there be?</div><div class="ovBtns">${chip("fln", 1, "Another flag", " go")}</div>`;
    return `${s}${tr}<div class="taskL">Put a line through ${pkH(Z.p)}. <span class="cntr">${Z.k + 1} of ${FLN}</span></div><div class="bigP sm">${eqN(ln(Z.gm, Z.gb))}</div>${stepr("fb", "Start", vs(Z.gb), Z.gb <= Z.b[0], Z.gb >= Z.b[1])}${stepr("fm", "Step", vs(Z.gm), Z.gm <= Z.m[0], Z.gm >= Z.m[1])}<div class="ovBtns">${chip("fdr", 1, "Draw it", " go")}</div>${Z.msg ? vsay(Z.msg[1], Z.msg[0]) : `<div class="tryL">Then find a different one.</div>`}`;
  }

  /* ---- tab 4 ---- */
  function advS(D, L){ const X = meetL(L[0], L[1]), on = !X.par && X.x > 0, b0 = bestAt(D, L, on ? X.x / 2 : 1), lf = Math.min(99, ...L.filter(z => z.m < 0).map(z => z.b / -z.m)), W = D.lo ? "is cheaper" : D.dn ? "is taller" : "has more"; if(X.same) return `They ${D.eq} the whole time.`; if(!on || X.x >= lf) return `${D.n[b0]} ${W}, the whole time.`; const x = tdy(X) ? dXw(D, X.x) : `about ${dXw(D, rd1(X.x))}`; if(D.dot && !isInt(X.x)){ const a = Math.floor(X.x); return `${a ? `Up to ${dXw(D, a)}, ${low1(D.n[b0])} ${W}. ` : ""}From ${dXw(D, a + 1)}, ${low1(D.n[1 - b0])} ${W}.`; } return `${D.eq === "are the same height" ? "The same height" : D.lo ? "The same cost" : "The same amount"} ${(D.pr || "After").toLowerCase()} ${x}. ${D.lo ? "For less" : "Before that"}, ${low1(D.n[b0])} ${W}.`; }
  const mNeg = D => !!D.dn;
  function dlCard(){
    const L = needLive(), D = S.R.D; if(L.g) return custCard(L); const K = L.L, c = L.ch, done = okCh(c, L), yv = v => D.y.$ ? dM(v) : vs(v), mlo = D.sg ? -D.mM : D.dn ? -D.mM : 0, mhi = D.dn ? -1 : D.mM;
    return `${segB([["ch", "Change them"], ["cu", D.lo ? "Choose for people" : "Who’s in front?"]], "ch")}${grid2(D.n.map(Cap), [[D.bw, "b", K.map(z => [yv(z.b), z.b <= (D.dn ? 1 : 0), z.b >= D.bM])], [D.mw, "m", K.map(z => D.dn ? [yv(-z.m), z.m >= mhi, z.m <= mlo] : [D.sg ? sgV(z.m) : yv(z.m), z.m <= mlo, z.m >= mhi])]])}${vsay(advS(D, K), "ask")}<div class="ovBtns">${gBtn}</div>${chalB(L, c && c.h, done)}`;
  }
  function chals4(L){
    const D = S.R.D, n = rnd(2, 8), X = K => meetL(K[0], K[1]), life = K => Math.min(99, ...K.filter(z => z.m < 0).map(z => z.b / -z.m)), at = K => { const z = X(K); return !z.par && z.x > 0 && z.x < life(K) ? z : null; }, w = rnd(0, 1), be = D.lo ? "cheaper" : D.dn ? "taller" : "ahead";
    return [() => ({ h:`${D.wh[0].replace(/^When do they (.*)\?$/, "Make them $1").replace(/^When are they (.*)\?$/, "Make them $1")} ${(D.pr || "After").toLowerCase()} ${dXw(D, n)}.`, ok:K => { const z = at(K); return !!z && same(z.x, n); } }), () => ({ h:`Make ${low1(D.n[w])} ${be} the whole time.`, ok:K => { const z = X(K); return !z.same && !(at(K)) && bestAt(D, K, 1) === w && bestAt(D, K, 0) !== 1 - w; } }), () => ({ h:`Make them always the same distance apart.`.replace("the same distance apart", D.y.$ ? "the same number of dollars apart" : `the same number of ${D.y.s === "cm" ? "centimetres" : "litres"} apart`), ok:K => X(K).par && !X(K).same }), () => ({ h:`Make the lines cross sooner than ${S.R.on ? "they did at first" : `${dXw(D, 5)}`}.`, ok:K => { const z = at(K); return !!z && z.x < (S.R.on ? S.R.X.x : 5) - 1e-9; } })];
  }
  function custNew(L){ const D = S.R.D, W = W4(), K = L.L, X = meetL(K[0], K[1]), lf = Math.min(99, ...K.filter(z => z.m < 0).map(z => z.b / -z.m)), hi = Math.floor(Math.min(W.xr[1], lf)), was = L.g ? L.g.x : -1, A = []; for(let x = 1; x <= hi; x++) if(x !== was) A.push(x); const nr = X.par ? A : A.filter(x => Math.abs(x - X.x) <= 2.01); L.g = { x:pick(nr.length && hf() < .7 ? nr : A.length ? A : [1]), nm:rnd(0, 9), pick:null }; }
  function custCard(L){
    const D = S.R.D, Q = L.g, K = L.L, r = bestAt(D, K, Q.x) < 0 ? "2" : String(bestAt(D, K, Q.x)), P = Q.pick, st = v => P == null ? "" : v === r ? " ok" : v === P ? " no" : "", y = K.map(z => yAt(z, Q.x));
    return `${segB([["ch", "Change them"], ["cu", D.lo ? "Choose for people" : "Who’s in front?"]], "cu")}${TEAM.on ? teamR(P == null ? TEAM.turn : -1) : strR(L)}<div class="taskL">${D.cu(Q.nm, dXw(D, Q.x))} ${D.q}</div><div class="ovBtns col">${chip("pk", "0", Cap(D.n[0]), st("0"), P != null)}${chip("pk", "1", Cap(D.n[1]), st("1"), P != null)}${chip("pk", "2", `They ${D.eq}`, st("2"), P != null)}</div>${P == null ? `<div class="ovBtns">${tog("hg", L.hg, "Hide the graph")}</div>` : `${vsay(`${P === r ? "Yes: " : ""}${dYw(D, y[0])} and ${dYw(D, y[1])}.`, P === r ? "good" : "ask")}<div class="ovBtns">${chip("nxt", 1, D.lo ? "The next person" : "Another one", " go")}</div>`}`;
  }

  const okCh = (c, L) => !!(c && (S.q.tab === 3 ? c.ok(L.x) : c.ok(L.L)));
  function newChal(L){ const F = { 1:chals1, 2:chals2, 3:chals3, 4:chals4 }[S.q.tab]; for(let i = 0; i < 80; i++){ const c = pick(F(L))(); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  function liveCard(){ const L = needLive(), t = S.q.tab; return t === 1 ? raceCard() : t === 2 ? L.pc ? picCard() : cmpCard() : t === 3 ? slCard() : dlCard(); }

  /* ---------------- to our own grapher ---------------- */
  /* the grapher’s nearest colours to green, violet, blue, amber and pink, and the equation as it is written here: 3 − x, not −x + 3 */
  const GC_ = [2, 3, 0, 1, 4], eqG = z => { const a = Math.abs(z.m), t = `${a === 1 ? "" : vsG(a)}x`; return `y = ${!z.m ? vsG(z.b) : z.m < 0 ? z.b > 0 ? `${vsG(z.b)} - ${t}` : `-${t}${z.b ? ` - ${vsG(-z.b)}` : ""}` : `${t}${z.b ? ` ${z.b < 0 ? "-" : "+"} ${vsG(Math.abs(z.b))}` : ""}`}`; }, vsG = v => String(r6(v));
  function toGrapher(L, V){ if(!window.MMTBeside) return; const [x0, x1] = V.xr, [y0, y1] = V.yr; window.MMTBeside.open("grapher", L.map((z, i) => ["e", eqG(z), GC_[i % 5], 0, {}]), { x:r6((x0 + x1) / 2), y:r6((y0 + y1) / 2), a:r6((x1 - x0) * .56), b:r6((y1 - y0) * .56), q:0 }); }
  function grapherNow(){ const L = S.live, t = S.q.tab; if(t === 2 && L && L.pc) toGrapher(L.pc.done.map(i => L.pc.T[i]), L.pc.V); else if(t === 2) toGrapher(L.L, LIM()); else if(t === 4) toGrapher(L.L, W4()); }

  /* ---------------- hands on the board ---------------- */
  const inF = (F, p) => p[0] > F.x - 6 && p[0] < F.R + 6 && p[1] > F.y - 6 && p[1] < F.B + 6, nearR = () => Math.max(G.u * 1.7, 26);
  const pickH = p => { let b = null, d = nearR(); G.HL.forEach((h, i) => { const e = dist(h.one, p); if(e < d){ d = e; b = i; } }); return b; };
  function handDown(p){ if(!liveOn() || S.go || !G.HL.length) return false; let i = pickH(p), jump = false; if(i == null){ i = G.HL.findIndex(h => h.any && inF(h.F, p)); jump = i >= 0; } if(i == null || i < 0) return false; const h = G.HL[i]; S.drag = { i, off:jump ? [0, 0] : [h.one[0] - p[0], h.one[1] - p[1]], p, tap:!jump }; if(jump) h.set(h.F.ix(clamp(p[0], h.F.x, h.F.R)), h.F.iy(clamp(p[1], h.F.y, h.F.B))); return true; }
  function handMove(p){ const D = S.drag; if(!D || !G.HL[D.i]) return; if(D.tap){ if(dist(D.p, p) < 4) return; D.tap = false; } const h = G.HL[D.i], F = h.F, x = p[0] + D.off[0], y = p[1] + D.off[1]; h.set(F.ix(clamp(x, F.x, F.R)), F.iy(clamp(y, F.y, F.B))); }
  function handUp(){}
  function handOver(p){ if(!liveOn() || !G.HL.length) return ""; if(pickH(p) != null) return "grab"; return G.HL.some(h => h.any && inF(h.F, p)) ? "cross" : ""; }

  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v, R = S.R, D = R.D; if(S.go){ if(act === "clap" || act === "race" || act === "pk" || act === "nxt") return; S.go = null; L.t = Math.round(L.t || 0); } REST.clear();
    if(act === "lv"){ const i = +v[0], k = v[1], e = +v.slice(2), z = L.L[i]; if(S.q.tab === 1){ const V = LV1(); if(k === "b") z.b = clamp(z.b + e, ...V.b); else z.m = clamp(z.m + e, ...MX1); L.t = 0; } else if(S.q.tab === 2){ const V = LIM(); if(k === "b") z.b = clamp(z.b + e, ...V.b); else z.m = clamp(r6(z.m + e * V.ms), ...V.m); } else { if(k === "b") z.b = clamp(r6(z.b + e * D.bs), D.dn ? 1 : 0, D.bM); else z.m = D.dn ? clamp(z.m - e, -D.mM, -1) : clamp(r6(z.m + e * D.ms), D.sg ? -D.mM : 0, D.mM); } }
    else if(act === "clap"){ goLive({ t:Math.min(LN1, L.t + 1) }, 800, () => { hintKey = ""; }); return; } else if(act === "race"){ goLive({ t:LN1 }, 700 * (LN1 - L.t), () => { hintKey = ""; }); return; } else if(act === "back0") L.t = 0; else if(act === "jn") L.jn = !L.jn;
    else if(act === "mode"){ if(v === "qk"){ if(!L.g) quickNew(L); } else if(v === "rc"){ L.g = null; L.t = 0; } else if(v === "pic"){ if(!L.pc) picNew(L); } else if(v === "cmp") L.pc = null; else if(v === "fl"){ if(!L.fl) flNew(L); } else if(v === "sl") L.fl = null; else if(v === "cu"){ if(!L.g) custNew(L); } else if(v === "ch") L.g = null; }
    else if(act === "pk"){ const Q = L.g; if(!Q || Q.pick != null) return; Q.pick = v; const t = S.q.tab, y = Q.L ? Q.L.map(z => yAt(z, Q.n)) : null, r = t === 1 ? y[0] === y[1] ? "2" : y[0] > y[1] ? "0" : "1" : bestAt(D, L.L, Q.x) < 0 ? "2" : String(bestAt(D, L.L, Q.x)), ok = v === r; if(TEAM.on){ if(ok) TEAM.n[TEAM.turn]++; TEAM.turn = 1 - TEAM.turn; } else if(ok){ L.str++; L.best = Math.max(L.best, L.str); } else L.str = 0; if(t === 1){ goLive({ t:Q.n }, 620 * Q.n, () => { hintKey = ""; }); hintKey = ""; draw(); return; } }
    else if(act === "nxt"){ if(S.q.tab === 1) quickNew(L); else custNew(L); } else if(act === "hg") L.hg = !L.hg;
    else if(act === "gop"){ if(window.MMTBeside) window.MMTBeside.open("grapher", [], { x:(R.xr[0] + R.xr[1]) / 2, y:(R.yr[0] + R.yr[1]) / 2, a:(R.xr[1] - R.xr[0]) * .56, b:(R.yr[1] - R.yr[0]) * .56, q:0 }); return; } else if(act === "gsend"){ toGrapher(S.q.L, R); return; } else if(act === "grapher"){ grapherNow(); return; }
    else if(act === "pb"){ const P = L.pc; P.gb = clamp(P.gb + d, ...P.b); P.dr = null; } else if(act === "pm"){ const P = L.pc; P.gm = clamp(r6(P.gm + d * P.ms), ...P.m); P.dr = null; } else if(act === "draw") picTry(L); else if(act === "picn") picNew(L);
    else if(act === "mvx") L.x = clamp(r6(L.x + d), ...R.xr); else if(act === "ln") L.ln = !L.ln; else if(act === "fb"){ const Z = L.fl; Z.gb = clamp(Z.gb + d, ...Z.b); Z.bad = null; } else if(act === "fm"){ const Z = L.fl; Z.gm = clamp(Z.gm + d, ...Z.m); Z.bad = null; } else if(act === "fdr") flTry(L); else if(act === "fln") flNew(L);
    else if(act === "chal") L.ch = newChal(L);
    hintKey = ""; draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AC(){ return AC; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CPT(){ return CPT; },
      get CX(){ return CX; },
      get CY(){ return CY; },
      get Cap(){ return Cap; },
      get DEALS(){ return DEALS; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DLN(){ return DLN; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EVD(){ return EVD; },
      get EVH(){ return EVH; },
      get EVL(){ return EVL; },
      get EVT(){ return EVT; },
      get EX(){ return EX; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FLN(){ return FLN; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GC_(){ return GC_; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HL(){ return HL; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LIM(){ return LIM; },
      get LINE(){ return LINE; },
      get LK(){ return LK; },
      get LKS(){ return LKS; },
      get LKW(){ return LKW; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LN(){ return LN; },
      get LN1(){ return LN1; },
      get LV(){ return LV; },
      get LV1(){ return LV1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MX1(){ return MX1; },
      get N(){ return N; },
      get NAM(){ return NAM; },
      get NB(){ return NB; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PARTS(){ return PARTS; },
      get PARTW(){ return PARTW; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PXH(){ return PXH; },
      get PXT(){ return PXT; },
      get RAD(){ return RAD; },
      get RC(){ return RC; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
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
      get TMC(){ return TMC; },
      get TN(){ return TN; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VF2(){ return VF2; },
      get VW(){ return VW; },
      get W0of(){ return W0of; },
      get W4(){ return W4; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get advS(){ return advS; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get arwS(){ return arwS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get barP(){ return barP; },
      get bestAt(){ return bestAt; },
      get blend(){ return blend; },
      get bothA(){ return bothA; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get bwS(){ return bwS; },
      get cH(){ return cH; },
      get cT(){ return cT; },
      get cX(){ return cX; },
      get cY(){ return cY; },
      get calcL(){ return calcL; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chals1(){ return chals1; },
      get chals2(){ return chals2; },
      get chals3(){ return chals3; },
      get chals4(){ return chals4; },
      get chip(){ return chip; },
      get chipA(){ return chipA; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clapAt(){ return clapAt; },
      get clapSnd(){ return clapSnd; },
      get clp(){ return clp; },
      get cmpCard(){ return cmpCard; },
      get cmpQ(){ return cmpQ; },
      get cmpS(){ return cmpS; },
      get cmpSay(){ return cmpSay; },
      get cmpT(){ return cmpT; },
      get cpL(){ return cpL; },
      get crossS(){ return crossS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get custCard(){ return custCard; },
      get custNew(){ return custNew; },
      get cutOf(){ return cutOf; },
      get dM(){ return dM; },
      get dNm(){ return dNm; },
      get dSeg(){ return dSeg; },
      get dXw(){ return dXw; },
      get dYw(){ return dYw; },
      get dashA(){ return dashA; },
      get dealOf(){ return dealOf; },
      get dealR(){ return dealR; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get difs(){ return difs; },
      get dist(){ return dist; },
      get dlB(){ return dlB; },
      get dlCard(){ return dlCard; },
      get dmS(){ return dmS; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dropS(){ return dropS; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endL(){ return endL; },
      get eqCards(){ return eqCards; },
      get eqG(){ return eqG; },
      get eqL(){ return eqL; },
      get eqN(){ return eqN; },
      get eqOpt(){ return eqOpt; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get evC(){ return evC; },
      get evF(){ return evF; },
      get evFs(){ return evFs; },
      get evL(){ return evL; },
      get evLw(){ return evLw; },
      get evS(){ return evS; },
      get evW(){ return evW; },
      get evZ(){ return evZ; },
      get exH(){ return exH; },
      get exP(){ return exP; },
      get exT(){ return exT; },
      get exW(){ return exW; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get flCard(){ return flCard; },
      get flNew(){ return flNew; },
      get flTry(){ return flTry; },
      get flagS(){ return flagS; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gapS(){ return gapS; },
      get gapV(){ return gapV; },
      get gcd(){ return gcd; },
      get goW(){ return goW; },
      get grapherNow(){ return grapherNow; },
      get grid2(){ return grid2; },
      get growL(){ return growL; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get headT(){ return headT; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopS(){ return hopS; },
      get idAt(){ return idAt; },
      get inF(){ return inF; },
      get inR(){ return inR; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get labE(){ return labE; },
      get laneS(){ return laneS; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listE(){ return listE; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get ln(){ return ln; },
      get lnH(){ return lnH; },
      get lnS(){ return lnS; },
      get lnT(){ return lnT; },
      get low1(){ return low1; },
      get lw(){ return lw; },
      get lwOf(){ return lwOf; },
      get mNeg(){ return mNeg; },
      get makeQ(){ return makeQ; },
      get manyS(){ return manyS; },
      get marksS(){ return marksS; },
      get meetL(){ return meetL; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get miniP(){ return miniP; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixT(){ return mixT; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkFa(){ return mkFa; },
      get mkMt(){ return mkMt; },
      get mkNm(){ return mkNm; },
      get mkOd(){ return mkOd; },
      get mkP(){ return mkP; },
      get mkRb(){ return mkRb; },
      get mkRc(){ return mkRc; },
      get mkS(){ return mkS; },
      get mkWb(){ return mkWb; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nOf(){ return nOf; },
      get nearL(){ return nearL; },
      get nearP(){ return nearP; },
      get nearR(){ return nearR; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmL(){ return nmL; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numA(){ return numA; },
      get numV(){ return numV; },
      get nz(){ return nz; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onB(){ return onB; },
      get onL(){ return onL; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onT(){ return onT; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get otherW(){ return otherW; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pDl(){ return pDl; },
      get pDlLive(){ return pDlLive; },
      get pFa(){ return pFa; },
      get pH(){ return pH; },
      get pLv3(){ return pLv3; },
      get pMt(){ return pMt; },
      get pN(){ return pN; },
      get pNm(){ return pNm; },
      get pRb(){ return pRb; },
      get pRc(){ return pRc; },
      get pRcLive(){ return pRcLive; },
      get pT(){ return pT; },
      get pWb(){ return pWb; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pathS(){ return pathS; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get picCard(){ return picCard; },
      get picNew(){ return picNew; },
      get picS(){ return picS; },
      get picTry(){ return picTry; },
      get pick(){ return pick; },
      get pickH(){ return pickH; },
      get pillS(){ return pillS; },
      get pkH(){ return pkH; },
      get pkT(){ return pkT; },
      get pl(){ return pl; },
      get plH(){ return plH; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get postS(){ return postS; },
      get prA(){ return prA; },
      get prH(){ return prH; },
      get prT(){ return prT; },
      get ptB(){ return ptB; },
      get ptS(){ return ptS; },
      get q1L(){ return q1L; },
      get qSig(){ return qSig; },
      get quickCard(){ return quickCard; },
      get quickNew(){ return quickNew; },
      get r6(){ return r6; },
      get raceCard(){ return raceCard; },
      get raceF(){ return raceF; },
      get raceS(){ return raceS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcOf(){ return rcOf; },
      get rd1(){ return rd1; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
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
      get rulB(){ return rulB; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get saysR(){ return saysR; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgV(){ return sgV; },
      get sgn(){ return sgn; },
      get sgnOf(){ return sgnOf; },
      get shadB(){ return shadB; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get slCard(){ return slCard; },
      get snapP(){ return snapP; },
      get spr(){ return spr; },
      get sq(){ return sq; },
      get stairS(){ return stairS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepW(){ return stepW; },
      get stepr(){ return stepr; },
      get stepsDl(){ return stepsDl; },
      get stepsFa(){ return stepsFa; },
      get stepsFor(){ return stepsFor; },
      get stepsMt(){ return stepsMt; },
      get stepsNm(){ return stepsNm; },
      get stepsOd(){ return stepsOd; },
      get stepsRb(){ return stepsRb; },
      get stepsRc(){ return stepsRc; },
      get stepsWb(){ return stepsWb; },
      get stopLive(){ return stopLive; },
      get stp3(){ return stp3; },
      get strR(){ return strR; },
      get subH(){ return subH; },
      get subN(){ return subN; },
      get sumS(){ return sumS; },
      get swapL(){ return swapL; },
      get tabF(){ return tabF; },
      get tabS2(){ return tabS2; },
      get tabX(){ return tabX; },
      get tagR(){ return tagR; },
      get tagS(){ return tagS; },
      get tdy(){ return tdy; },
      get teamR(){ return teamR; },
      get tgO(){ return tgO; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tkW(){ return tkW; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get tokS(){ return tokS; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txtBy(){ return txtBy; },
      get typCard(){ return typCard; },
      get typS(){ return typS; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get upW(){ return upW; },
      get useOf(){ return useOf; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsG(){ return vsG; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayS(){ return wayS; },
      get wholeS(){ return wholeS; },
      get winOf(){ return winOf; },
      get xI(){ return xI; },
      get xe(){ return xe; },
      get xyH(){ return xyH; },
      get xyP(){ return xyP; },
      get yAt(){ return yAt; },
      get yH(){ return yH; },
      get yI(){ return yI; },
      get ye(){ return ye; },
      get ynumS(){ return ynumS; },
      get zmF(){ return zmF; }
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
   LINES AND SOLUTIONS: every point of a line makes its equation true, and
   the other way round. So there is always room for one more point, a graph
   solves an equation, and the point on two lines is true for both of them.
   ===================================================================== */
const LQ = (level, ok) => { for(let i = 0; i < 300; i++){ const neg = !lowL(level), m = (Math.random() < (level === "sweet" ? 0 : .45) ? -1 : 1) * pick(level === "spicy" ? [2, 3, 4, .5, 1.5, 5] : [1, 2, 3, 4]), b = neg ? rnd(-6, 8) : m < 0 ? rnd(8, 14) : rnd(0, 7); if(Math.abs(m) === Math.abs(b) || lowL(level) && m < 0 && 4 * m + b < 0) continue; const z = { m, b, w:neg ? [-4, 4] : [0, 6] }; if(!ok || ok(z)) return z; } return null; };
const atW = (z, x) => yv(z.m, z.b, x), eqL = z => eqP(z.m, z.b), grL = (L, w, o) => LP.graph(L, Object.assign({ W:LP.win(L, w, Object.assign({ rows:16, W:400, H:300, max:w[0] < 0 ? 30 : 38 }, o && o.wo || {})) }, o || {}));
/* the way from the y‑axis to the line and down to the x‑axis, for “what is x when y = c?” */
const solP = (z, c, W) => { const x = r6((c - z.b) / z.m); return planeSVG(Object.assign({}, W, { cls:"grP", ye:W.sqy < 15 ? 2 : 1, aria:"A graph", lines:[LP.ln(z), { pts:[[0, c], [x, c], [x, 0]], c:PLN.green, sw:2.8, dash:"6 5" }], pts:[[x, c, "", PLN.green]] })); };
const yOf = (z, x) => `${LP.sub(z.m, z.b, x)} = ${vs(atW(z, x), 4)}`;
/* ---------- room for one more ---------- */
function lsRoom(level){
  const z = LQ(level === "spicy" ? "medium" : level, q => Math.abs(q.m) > 1 || !lowL(level)); if(!z) return null; const { m, b } = z;
  /* the two points on a grid, and after checking the line with another one between them */
  const two = (a, xs) => { const W = LP.win([z], [0, Math.max(a + 2, 4)], { rows:14, W:380, H:290, max:52 }), P = [a, a + 1].map(x => [x, atW(z, x), "", LP.P.ink]); W.win[2] = Math.min(0, W.win[2]); return xs ? LP.graph([z], { W, pts:P.concat(xs.map(x => [x, atW(z, x), "", LP.P.pk])) }) : LP.graph([], { W, pts:P }); };
  if(level === "sweet" && half()){ const a = rnd(0, 3), p = [a, atW(z, a)], q = [a + 1, atW(z, a + 1)], x = a + .5; return CH({ cat:"ls-room", key:"ra" + m + b + a, q:`${pH(p)} and ${pH(q)} are on the line ${eqL(z)}. How many more of its points are between them?`, pic:two(a), pic2:two(a, [.125, .25, .375, .5, .625, .75, .875].map(v => a + v)), why:() => `${pH([x, atW(z, x)])} is between them, and it fits: ${yOf(z, x)}. There is always another one between any two.` }, [["As many as you like"], ["None. They are next to each other", `Try ${xe(x)}. What is ${LP.Y}?`], ["One, halfway between them", `${pH([x, atW(z, x)])} is there. Now is there one between ${pH(p)} and ${pH([x, atW(z, x)])}?`], [`${Math.abs(m) + 1}, one for each square`, `A point doesn’t have to be on the corner of a square.`]], 4); }
  if(level === "sweet" || level === "mild"){ const x = rnd(1, 4) + (level === "sweet" ? .5 : pick([.5, .1, .2, .25, .75])), a = Math.floor(x); return NUMQ({ cat:"ls-room", key:"rn" + m + x, q:`${pH([a, atW(z, a)])} and ${pH([a + 1, atW(z, a + 1)])} are on the line ${eqL(z)}. What is ${LP.Y} at the point between them with ${xe(x)}?`, pic:two(a), pic2:two(a, [x]), calc:level === "mild", why:() => `${xe(x)}: ${yOf(z, x).replace(/= (\S+)$/, "= <b>$1</b>")}.` }, [Fn(atW(z, x), { al:"y", w:"sm", neg:true }, [[atW(z, a), `That is ${LP.Y} when ${xe(a)}.`], [atW(z, a + 1), `That is ${LP.Y} when ${xe(a + 1)}.`], [r6(m * x), b ? `That is only ${vs(m)} × ${vs(x)}. ${b < 0 ? `Take away ${-b} as well.` : m < 0 ? `Start with ${b}, and take that away.` : `Add the ${b} as well.`}` : null], [r6(m * a + b + .5), `For half a step across, ${LP.Y} changes by half of ${vs(Math.abs(m))}.`]].filter(q => q[1]))], `<span class="nw">${PRB(`(${vs(x)},`)}@0@${PRB(")")}</span>`); }
  const d = level === "medium" ? .1 : .01, lo = r6(rnd(-20, 20) / 10 + (level === "spicy" ? rnd(1, 8) / 100 : 0)), hi = r6(lo + d), mid = r6((lo + hi) / 2); return MAKEQ({ cat:"ls-room", key:"rm" + m + b, q:`Find a point on the line ${eqL(z)} with ${LP.X} between ${vs(lo)} and ${vs(hi)}.`, pic:"", calc:true, why:() => `One of many: ${LP.X} = ${vs(mid, 4)} gives ${LP.Y} = ${yOf(z, mid)}. That is ${pH([mid, atW(z, mid)])}.` }, [{ ans:mid, al:"x", w:"sm" }, { ans:atW(z, mid), al:"y", w:"sm" }], `<span class="nw">${PRB("(")}@0@${PRB(",")}@1@${PRB(")")}</span>`, ([p, q]) => p.x <= lo || p.x >= hi ? p.x === lo || p.x === hi ? `It has to be between them, not one of them.` : `${vs(p.x, 5)} isn’t between ${vs(lo)} and ${vs(hi)}.` : Math.abs(q.x - (m * p.x + b)) < 1e-9 ? true : `When ${LP.X} = ${vs(p.x, 5)}, ${LP.Y} is ${vs(r10(m * p.x + b), 5)}, not ${vs(q.x, 5)}.`);
}
/* ---------- on the line, or not? ---------- */
/* a point near the line that isn’t on it, and why */
const offP = (z, x) => { const y = atW(z, x), d = pick([1, -1, 2, -2, .5]); return [x, r6(y + d)]; };
function lsOn(level){
  const z = LQ(level, q => q.b); if(!z) return null; const { m, b } = z, nt = p => { const y = atW(z, p[0]); return `When ${xe(p[0])}, ${LP.Y} is ${vs(y)}, not ${vs(p[1])}.`; };
  if(level === "sweet"){ const R = pick([[2.5, atW(z, 2.5)], [10, atW(z, 10)], [4, atW(z, 4)]]), sw = [atW(z, 2), 2], L = [[R[0], r6(m * R[0])], sw, [3, atW(z, 3) + 1], [b, m]].filter(p => !eqv(p[1], atW(z, p[0]))); return CH({ cat:"ls-on", key:"o" + m + b, q:`Which point is on the line ${eqL(z)}?`, pic:"", pic2:R[0] < 6 ? grL([z], [0, 6], { pts:[[R[0], R[1], "", LP.P.pk]] }) : "", why:() => `Put ${xe(R[0])} into the equation: ${yOf(z, R[0])}. So ${pH(R)} is on it.` }, [[pH(R)]].concat(L.map(p => [pH(p), nt(p)])), 4); }
  if(level === "mild"){ const X = shuffle([pick([10, 20, 100]), rnd(1, 4) + .5, rnd(1, 3), 0, 5]).slice(0, 4), T = shuffle([1, 1, 0, 0]), P = X.map((x, i) => T[i] ? [x, atW(z, x)] : offP(z, x)); return SORTQ({ cat:"ls-on", key:"os" + m + b, keep:true, q:`Which of these points are on the line ${eqL(z)}?`, pic:"", nudge:`Put each ${LP.X} into the equation.`, why:() => whyN(P.map((p, i) => T[i] ? `${pH(p)}: ${yOf(z, p[0])}, so it is on the line` : `${pH(p)}: ${yOf(z, p[0])}, not ${vs(p[1])}`)) }, P.map((p, i) => [pH(p), T[i] ? "y" : "n"]), [["y", "On the line"], ["n", "Not on it"]]); }
  const x1 = level === "medium" ? pick([-3, -2, 10, 20]) : pick([-2.5, -1.5, -10, 30]), x2 = level === "medium" ? rnd(5, 12) : pick([-4, -6, 7.5, 15, 24]), y1 = atW(z, x1), y2 = atW(z, x2); if(x1 === x2) return null;
  return NUMQ({ cat:"ls-on", key:"om" + m + b, q:`Both of these points are on the line ${eqL(z)}. Fill in the missing numbers.`, pic:"", calc:true, why:() => `${xe(x1)}: ${yOf(z, x1)}. And ${LP.side(m, b)} = ${vs(y2)} when ${xe(x2)}: ${yOf(z, x2)}.` }, [Fn(y1, { al:"The missing y", w:"sm", neg:true }, [[r6(m * x1), `Don’t forget the ${vs(Math.abs(b))}.`], [r6(-m * x1 + b), `Check the sign of ${vs(m)} × (${vs(x1)}).`]]), Fn(x2, { al:"The missing x", w:"sm", neg:true }, [[r6(m * y2 + b), `${vs(y2)} is ${LP.Y}. Which ${LP.X} gives it?`], [r6(y2 / m), `Undo the ${b < 0 ? `${MINUS} ${-b}` : `+ ${b}`} first.`], [r6((y2 + b) / m), `Undo the ${b < 0 ? `${MINUS} ${-b}` : `+ ${b}`}: which way does that go?`]])], `<span class="nw">${PRB(`(${vs(x1)},`)}@0@${PRB(")")}</span> <span class="nw">${PRB("(")}@1@${PRB(`, ${vs(y2)})`)}</span>`);
}
/* ---------- above it, or below it? ---------- */
const SDL = [["a", "Above it"], ["o", "On it"], ["b", "Below it"]];
function lsSide(level){
  const z = LQ(level, q => q.b); if(!z) return null; const { m, b } = z, K = level === "mild" ? ["a", "o", "b"] : shuffle(["a", "b", "o", pick(["a", "b"])]), X = shuffle(level === "mild" ? [1, 2, 4] : level === "medium" ? [-2, 3, 10, 0] : [-3, 2.5, 20, -10]), P = K.map((k, i) => { const x = X[i], y = atW(z, x), d = level === "spicy" ? pick([.5, 1, 2]) : pick([1, 2, 3]); return [x, r6(y + (k === "a" ? d : k === "b" ? -d : 0))]; });
  return SORTQ({ cat:"ls-side", key:"s" + m + b, keep:true, q:`Where is each point: above the line ${eqL(z)}, on it, or below it?`, pic:"", pic2:P.every(p => Math.abs(p[0]) <= 5) ? grL([z], z.w, { pts:P.map((p, i) => [p[0], p[1], "", LP.P.pk]), wo:{ keep:P.map(p => p[1]) } }) : "", nudge:`Work out ${LP.Y} on the line for each ${LP.X}. Then compare.`, why:() => whyN(P.map((p, i) => `${pH(p)}: on the line ${LP.Y} is ${vs(atW(z, p[0]))}. ${vs(p[1])} is ${K[i] === "a" ? "more, so it is above" : K[i] === "b" ? "less, so it is below" : "the same, so it is on it"}`)) }, P.map((p, i) => [pH(p), K[i]]), SDL);
}
/* ---------- solve from a graph ---------- */
function lsSolve(level){
  if(level === "spicy" && half()){ const z = LQ("mild", q => Math.abs(q.m) >= 3 && q.m > 0); if(!z) return null; const { m, b } = z, k = rnd(2, 6), c = atW(z, k) + rnd(1, m - 1); return NUMQ({ cat:"ls-solve", key:"bt" + m + b, q:`Here is the table for ${eqL(z)}. The solution of ${E_(z, c)} is between two whole numbers. Which two?`, pic:TBL([0, 1, 2, 3, 4, 5, 6, 7].slice(Math.max(0, k - 2), Math.max(0, k - 2) + 5), [0, 1, 2, 3, 4, 5, 6, 7].slice(Math.max(0, k - 2), Math.max(0, k - 2) + 5).map(x => atW(z, x))), why:() => `${c} is between ${atW(z, k)} and ${atW(z, k + 1)}. So ${LP.X} is between ${k} and ${k + 1}.` }, [Fn(k, { al:"The smaller number", w:"xs" }, [[atW(z, k), `That is ${LP.Y}. We want ${LP.X}.`]]), Fn(k + 1, { al:"The bigger number", w:"xs" }, [[atW(z, k + 1), `That is ${LP.Y}. We want ${LP.X}.`]])], `${LB("Between")} @0@ ${LB("and")} @1@`); }
  const hf_ = level === "spicy", z = LQ(level, q => isInt(q.m) && (level === "sweet" ? q.m <= 3 : true) && Math.abs(q.m) <= 4); if(!z) return null; const { m, b } = z, X = level === "sweet" ? [2, 3, 4, 5] : level === "mild" ? [1, 2, 3, 4, 5] : level === "medium" ? [-3, -2, -1, 1, 2, 3] : [-2.5, -1.5, -.5, 1.5, 2.5], W = LP.win([z], z.w, { rows:16, W:400, H:300, max:z.w[0] < 0 ? 30 : 38 }), OK_ = X.filter(x => { const y = atW(z, x); return y >= W.win[2] && y <= W.win[3] && isInt(y / W.yg) && y !== b; }); if(!OK_.length) return null; const x = pick(OK_), c = atW(z, x);
  return NUMQ({ cat:"ls-solve", key:"sg" + m + b, q:`Here is ${eqL(z)}. Use it to solve ${E_(z, c)}.`, pic:planeSVG(Object.assign({}, W, { cls:"grP", ye:W.sqy < 15 ? 2 : 1, aria:"A graph", lines:[LP.ln(z)] })), pic2:solP(z, c, W), calc:false, why:() => `Go across from ${vs(c)} on the ${Y_}-axis to the line, and then ${c < 0 ? "up" : "down"} to the ${X_}-axis. ${xe(x)}. Check: ${yOf(z, x)}.` }, [Fn(x, { al:"x", w:"sm", neg:true, frac:hf_ }, [[c, `That is ${LP.Y}. Go across from it to the line, and read ${LP.X}.`], [r6(m * c + b) , `${vs(c)} is ${LP.Y}, not ${LP.X}.`], [b, `That is where the line crosses the ${Y_}-axis.`], [-x, "Look at which side of 0 it is on."]])], `<span class="nw">${LP.X} = @0@</span>`);
}
const E_ = (z, c) => `<span class="nw">${LP.side(z.m, z.b)} = ${vs(c)}</span>`;
/* a point says what the solution of an equation is */
function lsSay(level){
  const z = LQ(level, q => Math.abs(q.m) > 1 && q.b && isInt(q.m)); if(!z) return null; const x = level === "medium" ? pick([-2, 2, 3, 4]) : pick([-3, 1.5, 2.5, 6]), c = atW(z, x); if(eqv(c, x) || !c) return null; const w = { m:z.m, b:z.b }; return CH({ cat:"ls-solve", key:"sy" + z.m + z.b, q:`${pH([x, c])} is on the line ${eqL(z)}. Which equation does that solve?`, pic:"", why:() => `On the line, ${LP.Y} is ${LP.side(z.m, z.b)}. At this point ${LP.Y} is ${vs(c)} and ${xe(x)}. So ${xe(x)} is the solution of ${E_(z, c)}.` }, [[E_(w, c)], [E_(w, x), `${vs(x)} is ${LP.X} at this point, not ${LP.Y}.`], [E_({ m:z.b, b:z.m }, c), "The start and the step have changed places."], [E_(w, 0), `That is where ${ye(0)}: on the ${X_}-axis.`]], 4);
}
/* ---------- dots, or a line? ---------- */
const dlPick = (level, f) => { const L = []; ENG.st.DLS.forEach(S => { S.v.forEach((v, i) => { if(v[3].includes({ sweet:"s", mild:"m", medium:"d", spicy:"p" }[level]) && (!f || f(S))) L.push([S.id, i]); }); }); const p = L.length ? pick(L) : null; return p ? ENG.st.dlOf(p[0], p[1]) : null; }, dlS = D => D.S.say(D.m, D.b, D.z);
/* its graph, as dots or as a line that stops */
const dlG = (D, o) => { const R = ENG.st.dlRow(D), l = { m:D.m, b:D.b }, G = [1, 2, 5, 10, 20, 50].find(g => (R.yr[1] - Math.min(0, R.yr[0])) / g <= 13) || 100, W = { win:[0, R.xr[1], Math.min(0, Math.floor(R.yr[0] / G) * G), Math.ceil(R.yr[1] / G) * G], xg:1, yg:G, fs:13 }; const s = Math.min(34, 380 / R.xr[1], 250 / ((W.win[3] - W.win[2]) / G)); W.sq = W.sqy = s; const x1 = D.x1 == null ? R.xr[1] : D.x1, P = R.xs.map(x => [x, yv(D.m, D.b, x), "", LP.P.pk]); return planeSVG(Object.assign({}, W, { cls:"grP", xt:D.S.x.n, yt:`${D.S.y.n}${D.S.y.$ ? " ($)" : D.S.y.s ? ` (${D.S.y.s})` : ""}`, ye:s < 15 ? 2 : 1, aria:"A graph", lines:D.S.dot && !(o && o.ln) ? [] : [{ pts:[[D.x0, yv(D.m, D.b, D.x0)], [x1, yv(D.m, D.b, x1)]], c:LP.P.pk, sw:3 }], pts:D.S.dot && !(o && o.ln) ? P : [] })); };
function lsDots(level){
  if(level === "sweet"){ const dot = half(), D = dlPick("sweet", S => !!S.dot === dot); if(!D) return null; const one = D.S.x.one; return CH({ cat:"ls-dots", key:"d" + D.id, q:`${dlS(D)} Should its graph be dots, or a line?`, pic:"", pic2:dlG(D), why:() => `${D.S.half} So its graph is ${dot ? "dots" : "a line"}.` }, dot ? [[`Dots, because there is no half a ${one}`], ["A line, because it goes up by the same amount", "Every one of these does. Ask what is between two of the dots."], ["A line, because it is easier to read", D.S.half]] : [[`A line, because ${LP.X} can be any number in between`], ["Dots, because we only worked out some points", "There are more points than the ones we worked out. Is there one for 2.5?"], [`Dots, because ${LP.X} has to be a whole number`, D.S.half]], 3); }
  const T = [], seen = new Set(); let g = 0; const A = level === "mild" ? [1, 1, 0, 0] : [1, 0, 1, 0]; A.forEach(a => { let D; do D = dlPick(level === "mild" ? "mild" : level, S => !!S.dot === !!a); while(++g < 200 && (!D || seen.has(D.id))); if(D){ seen.add(D.id); T.push(D); } }); if(T.length < 4) return null; const L = shuffle(T);
  return SORTQ({ cat:"ls-dots", key:"ds", keep:true, q:"Is the graph dots, or a line?", pic:"", nudge:`Does ${xe(2.5)} mean something?`, why:() => whyN(L.map(D => `${D.S.t}: ${D.S.dot ? "dots" : "a line"}. ${D.S.half.replace(/\.$/, "")}`)) }, L.map(D => [`<b>${LP.X}</b> is the ${ENG.st.dlN(D.S, 0).replace(/^number of (kilograms|metres)/, "number of $1")}. ${dlS(D)}`, D.S.dot ? "d" : "l"]), [["d", "Dots"], ["l", "A line"]]);
}
/* ---------- where does it stop? ---------- */
function lsStop(level){
  const D = dlPick(level, S => !!S.end && (level === "spicy" || !S.dot || level === "medium")); if(!D || D.x1 == null) return null; const { m, b, x1 } = D, U = D.S.x, un = v => ENG.st.dlX(D, v), start = D.S.y.$ ? `$${b}` : null, dn = m < 0, f = Fn(x1, { al:"x", w:"sm", frac:!isInt(x1) }, [[b, "That is the start."], [Math.abs(m), "That is the step."], D.S.dot && D.S.end && !isInt((b) / -m) ? [Math.ceil(b / -m), `Is there enough for ${un(Math.ceil(b / -m))}?`] : null, D.S.dot ? null : [Math.floor(x1), isInt(x1) ? null : `It hasn’t stopped by then. How much more?`]].filter(q => q && q[1]));
  return NUMQ({ cat:"ls-stop", key:"e" + D.id + m, q:`${dlS(D)} The graph starts at ${xe(D.x0)}. ${D.S.dot ? `What is ${LP.X} for the last dot?` : `What is ${LP.X} where the line stops?`}`, pic:"", pic2:dlG(D), calc:!lowL(level), why:() => { const e = yv(m, b, x1); return `When ${xe(x1)}, ${LP.Y} is ${LP.sub(m, b, x1)} = ${vs(e)}${m < 0 && b === 0 ? "" : ""}. Then ${D.S.endW}, so it stops.`; } }, [f], `<span class="nw">${LP.X} = @0@</span>`);
}
/* ---------- the same step, or the same start ---------- */
function lsSame(level){
  const L2 = (a, c, o) => grL(lnO([a, c]), lowL(level) ? [0, 4] : [-4, 4], Object.assign({ cls:"grP two" }, o));
  if(level === "sweet"){ const st = half(), m = rnd(1, 4), b = rnd(0, 6), a = { m, b }, c = st ? { m, b:b + rnd(2, 4) } : { m:m + rnd(1, 3), b }; if(!st && !b || m === b || c.m === c.b) return null; return CH({ cat:"ls-same", key:"n" + st + m, q:`Will the lines ${eqL(a)} and ${eqL(c)} ever meet?`, pic:"", pic2:L2(a, c), why:() => st ? `They have the same step, ${OS(sgn(m))}. So the second one is ${c.b - b} ahead at the start, and always will be.` : `They have the same start, ${BS(vs(b))}. So they meet at ${pH([0, b])}, and then the one with the bigger step gets ahead.` }, st ? [[`No. One is always ${c.b - b} more than the other`], [`Yes, at ${pH([0, b])}`, `When ${xe(0)}, one is ${vs(b)} and the other is ${vs(c.b)}.`], ["Yes, a long way to the right", `Both of them go up ${m} each time. Does the gap ever change?`]] : [[`Yes, at ${pH([0, b])}`], ["No. They have different steps", "Different steps make lines that do meet somewhere. Where do they start?"], [`Yes, at ${pH([1, atW(a, 1)])}`, `When ${xe(1)}, one is ${vs(atW(a, 1))} and the other is ${vs(atW(c, 1))}.`]], 3); }
  if(level === "spicy"){ const m = pick([2, 3, -2, -3, .5]), b = rnd(-5, 5), k = half() ? 0 : pick([1, 2, -1, 4]), c = b + pick([3, 4, -4, 6]), y = yv(m, c, k); if(!isInt(y) || !b || !c) return null; return EQX({ cat:"ls-same", key:"w" + m + k, q:`Write the equation of the line that goes through ${pH([k, y])} and never meets ${eqP(m, b)}.`, pic:"", pic2:L2({ m, b }, { m, b:c }, { pts:[[k, y, "", LP.P.pk]] }), why:() => `It never meets it, so the step is the same: ${OS(sgn(m))}. ${k ? `Go back from ${xe(k)} to ${xe(0)}: ${vs(y)} ${m * k < 0 ? "+" : MINUS} ${vs(Math.abs(m * k))} = ${BS(vs(c))}.` : `${pH([0, y])} is the start: ${BS(vs(c))}.`} So ${eqC(m, c)}.` }, m, c, [[m, b, `That is the same line. Does it go through ${pH([k, y])}?`]].concat(k ? [[m, y, `The step is right. But ${vs(y)} goes with ${xe(k)}, not with ${xe(0)}.`]] : [])); }
  const z = LQ(level, q => q.b && Math.abs(q.b) !== Math.abs(q.m)); if(!z) return null; const { m, b } = z, K = shuffle(["p", "s", pick(["p", "s"]), "n"]), mk = k => { for(let i = 0; i < 60; i++){ const d = pick([1, 2, 3, -1, -2, -4]), e = pick([1, 2, 3, -1, -2, 4]), l = k === "p" ? { m, b:b + e } : k === "s" ? { m:m + d, b } : half() ? { m:b, b:m } : { m:m + d, b:b + e }; if(l.m && !(l.m === m && l.b === b) && (k !== "n" || l.m !== m && l.b !== b) && (level !== "mild" || l.m > 0 || l.b > 0)) return l; } return null; }, R = K.map(mk); if(R.some(r => !r) || new Set(R.map(r => r.m + "," + r.b)).size < 4) return null; const F = R.map(l => l.b > 0 && half());
  return SORTQ({ cat:"ls-same", key:"t" + m + b, keep:true, q:`Compare each line with ${eqL(z)}. What is the same?`, pic:"", nudge:"Find the step first, and then the start.", why:() => whyN(R.map((l, i) => `${LP.eq(l.m, l.b, { f:F[i] })}: ${K[i] === "p" ? "the same step, so they never meet" : K[i] === "s" ? `the same start, so they meet at ${pH([0, b])}` : `its start is ${vs(l.b)} and its step is ${sgn(l.m)}`}`)) }, R.map((l, i) => [LP.eq(l.m, l.b, { f:F[i] }), K[i]]), [["p", "The step"], ["s", "The start"], ["n", "Neither"]]);
}
/* ---------- a step race ---------- */
const WKN = ["Ana", "Ben"];
/* two walkers who are level after k claps: L */
function race2(level){ for(let i = 0; i < 400; i++){ const a = { m:rnd(1, 4), b:rnd(3, 12) }, c = { m:rnd(2, 6), b:rnd(0, 4) }; if(level === "spicy"){ a.m = -rnd(1, 3); a.b = rnd(12, 22); } if(c.m === a.m || c.b >= a.b) continue; const k = r6((a.b - c.b) / (c.m - a.m)); if(k < 2 || k > 6 || (level === "spicy" ? !isInt(2 * k) : !isInt(k)) || a.m * k + a.b > (level === "sweet" ? 20 : 24)) continue; return { L:half() ? [a, c] : [c, a], k, y:yv(a.m, a.b, k) }; } return null; }
const rcS = L => L.map((l, i) => `${WKN[i]} starts on tile ${l.b}, and ${l.m < 0 ? `walks back ${-l.m}` : `takes ${l.m}`} ${Math.abs(l.m) === 1 ? "tile" : "tiles"} every clap.`).join(" ");
function lsRace(level){
  const R = race2(level); if(!R) return null; const { L, k, y } = R, mq = { tab:1, kind:"rc", L, l:LVE[level] }, X = []; for(let i = 0; i <= Math.ceil(k) + 1; i++) X.push(i); const tb = LP.tab2(X, X.map(x => atW(L[0], x)), X.map(x => atW(L[1], x)), { hx:"Claps", ha:"Ana", hb:"Ben", hot:isInt(k) ? k : null }), o = { cat:"ls-race", key:"r" + k + L[0].m, pic:"", start:"one", stop:"one", help:["one"], only:["one", "lev", "gr", "mean"], land:"gr", stepT:{ one:["After one clap", `The gap was ${Math.abs(L[0].b - L[1].b)} tiles. Now it is ${Math.abs(atW(L[0], 1) - atW(L[1], 1))}.`] } };
  if(level === "medium"){ const n = pick([k + 1, k + 2, k - 1].filter(v => v > 0)), d = atW(L[0], n) - atW(L[1], n), f = d > 0 ? 0 : 1, G = Math.abs(d); return CH(wfQ(mq, Object.assign(o, { q:`${rcS(L)} Who is in front after ${n} claps?`, why:() => `Ana: ${LP.sub(L[0].m, L[0].b, n)} = ${atW(L[0], n)}. Ben: ${LP.sub(L[1].m, L[1].b, n)} = ${atW(L[1], n)}. So ${WKN[f]} is in front, by ${G}. They are level after ${k}.` })), [[`${WKN[f]}, by ${G} ${G === 1 ? "tile" : "tiles"}`], [`${WKN[1 - f]}, by ${G} ${G === 1 ? "tile" : "tiles"}`, `Work out the tile that each of them is on.`], ["They are level", "Work out the tile that each of them is on."], [`${WKN[f]}, by ${G + Math.abs(L[0].m - L[1].m)} tiles`, "Count the claps again."]], 4); }
  const T = o_ => `<span class="nw">${o_}</span>`; if(level === "spicy") return NUMQ(wfQ(mq, Object.assign(o, { q:`${rcS(L)} After how many claps would they be at the same place, if they walked at a steady speed?`, calc:true, why:() => `The gap is ${Math.abs(L[0].b - L[1].b)}. They get ${Math.abs(L[0].m - L[1].m)} closer every clap: ${Math.abs(L[0].b - L[1].b)} ÷ ${Math.abs(L[0].m - L[1].m)} = <b>${vs(k)}</b>. ${isInt(k) ? "" : `They pass each other between clap ${Math.floor(k)} and clap ${Math.ceil(k)}.`}` })), [Fn(k, { al:"Claps", w:"sm", frac:true }, [[y, "That is the tile. After how many claps?"], [r6(Math.abs(L[0].b - L[1].b) / Math.abs(Math.abs(L[0].m) - Math.abs(L[1].m)) || 999), "They are walking towards each other. How much closer do they get every clap?"]])], `@0@ ${LB("claps")}`);
  return NUMQ(wfQ(mq, Object.assign(o, { q:`${rcS(L)} When are they on the same tile?`, pic2:tb, why:() => `The gap is ${Math.abs(L[0].b - L[1].b)} at the start, and it gets ${Math.abs(L[0].m - L[1].m)} smaller every clap. ${Math.abs(L[0].b - L[1].b)} ÷ ${Math.abs(L[0].m - L[1].m)} = <b>${k}</b> claps. Then both are on tile ${LP.sub(L[0].m, L[0].b, k)} = <b>${y}</b>.` })), [Fn(k, { al:"Claps", w:"xs" }, [[y, "That is the tile, not the number of claps."], [Math.abs(L[0].b - L[1].b), "That is the gap at the start. How much smaller does it get every clap?"]]), Fn(y, { al:"Tile", w:"xs" }, [[k, "That is the number of claps, not the tile."]])], `${T(`${LB("After")} @0@ ${LB("claps,")}`)} ${T(`${LB("on tile")} @1@`)}`);
}
/* ---------- where do two lines meet? ---------- */
/* two lines that meet at a whole point in view */
function twoL(level, ok){ for(let i = 0; i < 600; i++){ const neg = !lowL(level), x = neg ? pick([-3, -2, -1, 1, 2, 3]) : rnd(1, 4), y = neg ? rnd(-5, 6) : rnd(2, 10), M = neg ? [-3, -2, -1, 1, 2, 3] : level === "sweet" ? [1, 2, 3] : [-2, -1, 1, 2, 3, 4], m1 = pick(M), m2 = pick(M); if(m1 === m2) continue; const a = { m:m1, b:y - m1 * x }, c = { m:m2, b:y - m2 * x }; if(!neg && (a.b < 0 || c.b < 0) || Math.abs(a.b) > 14 || Math.abs(c.b) > 14 || Math.abs(m1) === Math.abs(a.b) || x === y || a.b === c.b) continue; const z = { L:[a, c], x, y }; if(!ok || ok(z)) return z; } return null; }
const chk2 = (L, x) => L.map(l => `${LP.eq(l.m, l.b)}: ${yOf(l, x)}`).join(". ");
const lnO = L => [Object.assign({ c:LP.P.ok }, L[0]), Object.assign({ c:LP.P.vi, dash:"" }, L[1])];
function lsMeet(level){
  if(level === "spicy"){ for(let i = 0; i < 300; i++){ const a = { m:rnd(2, 5), b:rnd(-4, 6) }, c = { m:pick([-2, -1, 1, 2, 3]), b:rnd(2, 14) }, x = r6((c.b - a.b) / (a.m - c.m)); if(a.m === c.m || x < 1 || x > 5 || isInt(x) || !isInt(2 * x)) continue; const y = atW(a, x), X = [0, 1, 2, 3, 4, 5].slice(Math.max(0, Math.floor(x) - 1), Math.max(0, Math.floor(x) - 1) + 4); return NUMQ({ cat:"ls-meet", key:"mh" + x, q:`Where do ${eqL(a)} and ${eqL(c)} meet?`, pic:LP.tab2(X, X.map(v => atW(a, v)), X.map(v => atW(c, v)), { ha:LP.eq(a.m, a.b), hb:LP.eq(c.m, c.b) }), pic2:grL(lnO([a, c]), [0, 5], { pts:[[x, y, "", LP.P.pk]] }), calc:true, why:() => `When ${xe(Math.floor(x))} the first one is ${atW(a, Math.floor(x)) < atW(c, Math.floor(x)) ? "lower" : "higher"}, and when ${xe(Math.ceil(x))} it is ${atW(a, Math.ceil(x)) < atW(c, Math.ceil(x)) ? "lower" : "higher"}. So they meet in between. ${chk2([a, c], x)}.` }, [Fn(x, { al:"x", w:"xs", frac:true }, []), Fn(y, { al:"y", w:"xs", frac:true, neg:true }, [])], `<span class="nw">${PRB("(")}@0@${PRB(",")}@1@${PRB(")")}</span>`); } return null; }
  if(level === "mild" || level === "medium" && half()){ const z = twoL(level); if(!z) return null; const { L, x, y } = z, X = level === "mild" ? [0, 1, 2, 3, 4, 5] : [-3, -2, -1, 0, 1, 2, 3], t = h => LP.tab2(X, X.map(v => atW(L[0], v)), X.map(v => atW(L[1], v)), { ha:LP.eq(L[0].m, L[0].b), hb:LP.eq(L[1].m, L[1].b), hot:h ? X.indexOf(x) : null }); return NUMQ({ cat:"ls-meet", key:"mt" + x + y, q:"Which point is on both lines?", pic:t(), pic2:t(1), calc:false, why:() => `Under ${xe(x)} both of them have ${vs(y)}. So ${pH([x, y])} is on both lines.` }, [Fn(x, { al:"x", w:"xs", neg:true }, [[y, `That is ${LP.Y}. ${LP.X} comes first.`]]), Fn(y, { al:"y", w:"xs", neg:true }, [[x, `That is ${LP.X}. It comes first.`]])], `<span class="nw">${PRB("(")}@0@${PRB(",")}@1@${PRB(")")}</span>`); }
  const w = lowL(level) ? [0, 5] : [-4, 4], z = twoL(level, q => { const W = LP.win(q.L, w, { rows:16 }); return isInt(q.y / W.yg) && q.y <= 14; }); if(!z) return null; const { L, x, y } = z, W = LP.win(L, w, { rows:16, W:400, H:300, max:w[0] < 0 ? 30 : 38 });
  return PLOTQ({ cat:"ls-meet", key:"mc" + x + y, q:`Click the point that is on both lines.`, why:() => `They cross at ${pH([x, y])}. Check it in both equations. ${chk2(L, x)}.` }, Object.assign({}, W, { cls:"grP", snap:[1, W.yg], lines:lnO(L).map(l => LP.ln(l, { c:l.c })) }), 1, P => eqv(P[0][0], x) && eqv(P[0][1], y) ? true : eqv(P[0][0], y) && eqv(P[0][1], x) ? `${LP.X} comes first.` : L.some(l => eqv(atW(l, P[0][0]), P[0][1])) ? "That is on one of the lines, but not on the other one." : "Neither of the lines goes through there.", [[x, y]]);
}
/* ---------- check it in both ---------- */
function lsBoth(level){
  const z = twoL(level === "sweet" ? "sweet" : level, null); if(!z) return null; const { L, x, y } = z;
  if(level === "sweet"){ const X = pick([x, x + 1]), p = X === x ? [x, y] : [X, atW(L[0], X)], b2 = X === x; return CH({ cat:"ls-both", key:"b" + x + y + b2, q:`Is ${pH(p)} on ${eqL(L[0])}, on ${eqL(L[1])}, or on both?`, pic:"", why:() => `${chk2(L, X)}. So ${b2 ? "it is on both: that is where they meet" : `it is only on ${eqL(L[0])}`}.` }, [[b2 ? "It is on both" : `Only on ${eqL(L[0])}`], [b2 ? `Only on ${eqL(L[0])}` : "It is on both", b2 ? `Try it in ${eqL(L[1])} too.` : `Try it in ${eqL(L[1])} too: ${yOf(L[1], X)}.`], [`Only on ${eqL(L[1])}`, `In ${eqL(L[0])}, ${xe(X)} gives ${vs(atW(L[0], X))}.`]], 3); }
  const K = shuffle(["both", "a", "b", pick(["a", "b"])]), used = new Set([x]), P = K.map(k => { if(k === "both") return [x, y]; let v, g = 0; do v = rnd(x - 4, x + 5); while(++g < 60 && (used.has(v) || v < 0 && level === "mild")); used.add(v); return [v, atW(L[k === "a" ? 0 : 1], v)]; }); if(P.some(p => lowL(level) && p[1] < 0)) return null;
  return SORTQ({ cat:"ls-both", key:"bs" + x + y, keep:true, q:`Which line is each point on? The first is ${eqL(L[0])}, and the second is ${eqL(L[1])}.`, pic:"", pic2:P.every(p => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 20) ? grL(lnO(L), [Math.min(0, ...P.map(p => p[0])), Math.max(4, ...P.map(p => p[0]))], { pts:P.map(p => [p[0], p[1], "", LP.P.pk]) }) : "", nudge:"Put each point into both equations.", why:() => whyN(P.map((p, i) => `${pH(p)}: the first gives ${vs(atW(L[0], p[0]))}, and the second gives ${vs(atW(L[1], p[0]))}`)) }, P.map((p, i) => [pH(p), K[i]]), [["a", "The first"], ["b", "The second"], ["both", "Both"]]);
}
/* ---------- which deal? ---------- */
function lsDeal(level){
  const lv = { sweet:"s", mild:"m", medium:"d", spicy:"p" }[level], C = []; ENG.st.DEALS.forEach(D => D.v.forEach((v, i) => { if(v[4].includes(lv) && v[1] !== v[3]) C.push([D.id, i]); })); if(!C.length) return null; const [id, i] = pick(C), D = ENG.st.dealOf(id, i), L = D.L, x = r6((L[1].b - L[0].b) / (L[0].m - L[1].m)); if(!(x > 0)) return null; const S = `${D.say(D.n[0], L[0])} ${D.say(D.n[1], L[1])}`, Y = (j, v) => ENG.st.dYw(D, atW(L[j], v)), W = v => ENG.st.dXw(D, v), better = v => { const a = atW(L[0], v), c = atW(L[1], v); return D.lo ? a < c ? 0 : 1 : a > c ? 0 : 1; }, top = Math.max(4, Math.ceil(x * 1.6)), pic2 = grL(lnO(L), [0, Math.min(14, top)], { pts:x <= Math.min(14, top) ? [[x, atW(L[0], x), "", LP.P.pk]] : [], xt:D.x.n, yt:`${D.y.n}${D.y.$ ? " ($)" : D.y.s ? ` (${D.y.s})` : ""}` }), at = v => `${W(v)}: ${D.n[0]} ${Y(0, v)}, ${low1_(D.n[1])} ${Y(1, v)}`;
  if(level === "sweet"){ const v = isInt(x) ? pick([x - 1, x + 1, x + 2].filter(n => n > 0)) : Math.ceil(x) + 1, g = better(v), d = Math.abs(atW(L[0], v) - atW(L[1], v)); return CH({ cat:"ls-deal", key:"q" + id, q:`${S} ${D.cu(rnd(0, 9), W(v))} ${D.q}`, pic:"", pic2, why:() => `For ${at(v)}. ${D.by(D.n[g], d)}.` }, [[cap(D.is(D.n[g]))], [cap(D.is(D.n[1 - g])), `Work out both of them for ${W(v)}.`], [`They ${D.eq}`, `Work out both of them for ${W(v)}.`]], 3); }
  if(level === "mild" || level === "medium" && half() && isInt(x)){ if(!isInt(x)) return null; return NUMQ({ cat:"ls-deal", key:"e" + id, q:`${S} ${D.wh[0]}`, pic:"", pic2, calc:true, why:() => `The gap at the start is ${ENG.st.dYw(D, Math.abs(L[0].b - L[1].b))}, and it changes by ${ENG.st.dYw(D, Math.abs(L[0].m - L[1].m))} for every ${D.x.one}. ${vs(Math.abs(L[0].b - L[1].b))} ÷ ${vs(Math.abs(L[0].m - L[1].m))} = <b>${x}</b>. For ${at(x)}.` }, [Fn(x, { al:D.x.many, w:"sm" }, [[atW(L[0], x), `That is ${LP.Y}: the ${D.y.n}. How many ${D.x.many}?`]])], `@0@ ${LB(D.x.many)}`); }
  const g = better(x + 10), n = [low1_(D.n[g]), low1_(D.n[1 - g])], hi = isInt(x), bw = D.lo ? "cheaper" : D.is("").trim().replace(/^(is|has) /, ""), Hx = D.dot && !hi ? Math.ceil(x) : x, w = D.is(D.n[g]).replace(D.n[g], n[0]), at0 = L[0].b === L[1].b; if(at0) return null;
  return CH({ cat:"ls-deal", key:"w" + id, q:`${S} When is it true that ${w}?`, pic:"", pic2, why:() => `${isInt(r6(x * 100)) ? `They ${D.eq} ${D.pr ? D.pr.toLowerCase() : "after"} ${W(x)}${hi ? "" : `, so between ${Math.floor(x)} and ${Math.ceil(x)}`}` : `They ${D.eq} somewhere between ${Math.floor(x)} and ${W(Math.ceil(x))}`}. For ${at(Math.ceil(x) + 1)}.` }, [[hi || !D.dot ? `When there are more than ${W(x)}` : `When there are ${W(Hx)} or more`], [hi || !D.dot ? `When there are fewer than ${W(x)}` : `When there are ${W(Hx - 1)} or fewer`, `Try 1 ${D.x.one}: ${at(1)}.`], ["Always", `Try 1 ${D.x.one}: ${at(1)}.`], ["Never", `Try ${W(Math.ceil(x) + 3)}: ${at(Math.ceil(x) + 3)}.`]], 4);
}
const low1_ = n => n.replace(/^(The|Paying) /, w => w.toLowerCase());
/* ---------- what went wrong? ---------- */
const LSM = {
  gap:() => { const m = rnd(2, 4), b = rnd(1, 6); return { q:`“There is nothing between ${pH([1, m + b])} and ${pH([2, 2 * m + b])} on ${eqP(m, b)}. They are next to each other.”`, L:[[`${LP.X} can be 1.5 too, and that gives another point`], ["There is one more point, and that is all", "Then look between that point and the next one."], [`${pH([2, 2 * m + b])} isn’t on the line`, `${LP.sub(m, b, 2)} = ${2 * m + b}. It is.`]], w:`${xe(1.5)} gives ${pH([1.5, r6(1.5 * m + b)])}, and there is always room for one more.` }; },
  eye:() => { const m = 2, b = rnd(1, 4), x = 3; return { q:`“${pH([x, m * x + b + .5])} is on ${eqP(m, b)}. I can see that it is.”`, L:[["It is only close to the line. The equation tells you for sure"], ["You have to draw a bigger graph to know", `You don’t need the graph. Put ${xe(x)} into the equation.`], [`${LP.X} and ${LP.Y} have changed places`, `${vs(x)} is ${LP.X}. That part is right.`]], w:`When ${xe(x)}, ${LP.Y} is ${m * x + b}, not ${vs(m * x + b + .5)}. It is just above the line.` }; },
  sol:() => { const m = rnd(2, 4), b = rnd(1, 6), x = rnd(2, 5); return { q:`“The solution of ${E_({ m, b }, m * x + b)} is ${m * x + b}, because that is where I start on the ${Y_}-axis.”`, L:[[`The solution is ${LP.X}. ${m * x + b} is ${LP.Y}`], [`The solution is ${b}`, `When ${xe(0)}, ${LP.Y} is ${b}.`], ["A graph can’t be used to solve an equation", `It can: every point of the line makes ${eqP(m, b)} true.`]], w:`Go across from ${m * x + b} to the line, and down: ${xe(x)}. Check: ${LP.sub(m, b, x)} = ${m * x + b}.` }; },
  join:() => { const p = pick([10, 12, 15]), b = rnd(2, 6); return { q:`“Tickets are $${p} each, with a booking fee of $${b}. I joined the dots, so 2.5 tickets cost $${(2.5 * p + b).toFixed(2)}.”`, L:[["Half a ticket means nothing, so the graph is only dots"], ["The dots are in the wrong places", `1 ticket is $${p + b}, 2 tickets are $${2 * p + b}. They are right.`], ["The line should start at (0, 0)", `The fee is $${b}. That isn’t the problem here.`]], w:`${LP.X} has to be a whole number, so there is nothing between the dots.` }; },
  one:() => { const z = twoL("mild"); if(!z) return null; const X = z.x + 1, p = [X, atW(z.L[0], X)]; if(p[1] < 0) return null; return { q:`“${eqL(z.L[0])} and ${eqL(z.L[1])} meet at ${pH(p)}. I checked it in the first one.”`, L:[["It has to fit the second one as well"], ["It doesn’t fit the first one", `${yOf(z.L[0], X)}. It does.`], ["Two lines can’t be checked without a graph", "Put the point into both equations."]], w:`In the second one, ${xe(X)} gives ${vs(atW(z.L[1], X))}. They meet at ${pH([z.x, z.y])}.` }; },
  ends:() => { const m = rnd(2, 4), b = rnd(1, 6); return { q:`“The graph of ${eqP(m, b)} stops at ${pH([6, 6 * m + b])}, so there is no point with ${xe(100)}.”`, L:[["Only the drawing stops. The line goes on"], ["The line stops, but it has an arrow", "The arrow says that it goes on."], [`${LP.X} can’t be more than 10`, `Nothing in ${eqP(m, b)} says that.`]], w:`When ${xe(100)}, ${LP.Y} is ${LP.sub(m, b, 100)} = ${100 * m + b}. The page wasn’t big enough.` }; },
  steep:() => { const a = { m:rnd(3, 5), b:rnd(1, 4) }, c = { m:1, b:rnd(14, 22) }; return { q:`“${eqL(a)} is steeper than ${eqL(c)}, so it is always higher.”`, L:[[`At the start it is lower: ${a.b}, not ${c.b}`], ["It isn’t steeper", `${a.m} is a bigger step than 1. That part is right.`], ["It is never higher", `Try ${xe(20)} in both of them.`]], w:`When ${xe(0)}, ${LP.Y} is ${a.b} on one and ${c.b} on the other. The steeper one is only higher after they meet.` }; },
  step:() => { const m = rnd(2, 5), b = rnd(1, 4), d = rnd(2, 5); return { q:`“${eqP(m, b)} and ${eqP(m, b + d)} are getting closer, so they will meet one day.”`, L:[[`The gap is always ${d}, because the step is the same`], ["They have already met", `When ${xe(0)}, one is ${b} and the other is ${b + d}.`], ["They are getting further apart", `Work out the gap when ${xe(0)}, and when ${xe(10)}.`]], w:`Both go up ${m} for every 1 across. So the gap stays ${d}.` }; }
};
const lsMis = misQ("ls-mis", LSM, { sweet:["gap", "step", "eye"], mild:["gap", "sol", "join", "eye"], medium:["sol", "one", "ends", "join"], spicy:["one", "steep", "ends", "eye"] });
const LS_PLAN = () => ({ sweet:[lsRoom, lsOn, lsSolve, lsDots, lsSame, lsRace, lsMeet, lsBoth, lsDeal, lsMis], mild:[lsRoom, lsOn, or2(lsSide, lsBoth), lsSolve, lsDots, lsStop, lsSame, lsRace, lsMeet, or2(lsDeal, lsMis)], medium:[lsRoom, lsSide, or2(lsSolve, lsSay), lsStop, lsSame, lsMeet, lsBoth, lsRace, lsDeal, lsMis], spicy:[lsRoom, lsOn, or2(lsSolve, lsSay), or2(lsDots, lsStop), lsSame, lsRace, lsMeet, lsSide, lsDeal, lsMis] });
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
