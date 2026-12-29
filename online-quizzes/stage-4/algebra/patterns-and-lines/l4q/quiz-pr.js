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
ENG.fz = (function(HOOK){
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
     WHAT IS FIGURE 0?: settings
     ===================================================================== */
  const STORE = "mmt.whatIsFigure0.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Stack it", 2:"Say the rule", 3:"Where does it start?", 4:"The secret rule", 5:"Make your own" };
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


  /* ================= relate/columns.js: a pattern's pieces stacked into columns, so that their tops are the graph (Stage 4 Linear series) =================
     After stage.js, bars.js (nice, nTicks) and figures.js. A column is made of lots: the start (blue) at the bottom, then one lot for every step (orange, in turn). Under the columns is the table, in line with them.
       colF(b, o) the room for them. o = { n0, n1 the first and the last, top the most, y0 the least (0, or less), heads the two words beside the table, strip room for small figures, tp room above, cap widest slot } → X(n), Y(v), w, ty …
       mixCF(A, B, t) between two of them · lotsOf(R, n) → [[from, to, which lot]]: R = { m, b } or { C } (how many in each figure, when the steps aren't equal)
       colAx the lines across and their numbers (minor: a faint line for every 1) · colRow the table: val(n) → [top, bottom, colour, opacity] · colB one column (as a drawing) · colArr the arrows between the tops, "+3" · colTop the dots on the tops and the line through them
       stripAt, stripS the small figures under their columns · stackS every piece of every figure going to its place in its column */
  const CFK = ["x", "R", "y", "B", "n0", "n1", "top", "y0", "ty", "rh", "fs", "strip", "hw", "bx", "bR"];
  function mkCF(z){ const sl = (z.R - z.x) / (z.n1 - z.n0 + 1), sy = (z.B - z.y) / (z.top - z.y0); return Object.assign({}, z, { sl, sy, w:Math.min(sl * .64, 74), X:n => z.x + (n - z.n0 + .5) * sl, Y:v => z.B - (v - z.y0) * sy, ix:px => (px - z.x) / sl + z.n0 - .5, iy:py => z.y0 + (z.B - py) / sy }); }
  function colF(b, o){
    const u = G.u, fs = o.fs || clamp(u * 1.02, 12.5, 24), heads = o.heads || [], rh = heads.length ? fs * 1.66 : 0, hw = Math.max(0, ...heads.map(h => txW(h, Math.max(fs * .84, 11), "ui")), txW(vs(Math.floor(o.top)), fs * .84)) + u * .75, J = o.n1 - o.n0 + 1, st = o.strip || 0;
    let x = b.x + hw, R = b.x + b.w - u * .4; const cap_ = (o.cap || 128) * J; if(R - x > cap_){ const c = (x + R) / 2 - (o.left ? (R - x - cap_) / 2 : 0); x = c - cap_ / 2; R = c + cap_ / 2; }
    const y = b.y + u * (o.tp == null ? 1.5 : o.tp), ty = b.y + b.h - 2 * rh, B = ty - st - (heads.length ? st ? u * .3 : u * .8 : u * .5); return mkCF({ x, R, y, B, n0:o.n0, n1:o.n1, top:o.top, y0:o.y0 || 0, ty, rh, fs, strip:st, hw, bx:b.x, bR:b.x + b.w });
  }
  const mixCF = (A, B, t) => t <= 0 ? A : t >= 1 ? B : mkCF(Object.fromEntries(CFK.map(k => [k, lerp(A[k], B[k], t)])));
  function lotsOf(R, n){
    if(R.C){ const L = []; let a = 0; for(let j = 0; j <= n; j++){ const c = R.C(j) || 0; if(c > a) L.push([a, c, j]); a = Math.max(a, c); } return L; }
    const { m, b } = R, y = m * n + b; if(m < 0){ const L = y > 0 ? [[0, y, 0]] : []; for(let j = n; j >= 1; j--){ const t0 = b + m * j, t1 = b + m * (j - 1); if(t1 > 0) L.push([Math.max(0, t0), t1, -j]); } return L; }
    const L = b > 0 ? [[0, b, 0]] : []; for(let j = 1; j <= n; j++){ const t0 = Math.max(0, b + m * (j - 1)), t1 = b + m * j; if(t1 > t0) L.push([t0, t1, j]); } return L;
  }
  /* one column: L its lots; o.x, o.w, col(lot) → [fill, edge] or null */
  function colB(F, n, L, o){
    o = o || {}; const w = o.w || F.w, x = (o.x == null ? F.X(n) : o.x) - w / 2, un = F.sy >= 4.6; let h = "";
    L.forEach(([a, c, j]) => { const y1 = F.Y(c), y0 = F.Y(a), H = y0 - y1; if(H < .4) return; if(j < 0){ h += `<rect x="${f1(x + 1)}" y="${f1(y1 + 1)}" width="${f1(w - 2)}" height="${f1(Math.max(.5, H - 2))}" rx="2" fill="#fff7ed" stroke="#ea580c" stroke-width="1.3" stroke-dasharray="4 3"/>`; return; }
      const k = o.col ? o.col(j) : grpC(j); if(!k) return; h += `<rect x="${f1(x)}" y="${f1(y1)}" width="${f1(w)}" height="${f1(H)}" rx="${f1(Math.min(3, H / 3))}" fill="${k[0]}" stroke="${k[1]}" stroke-width="1.2"/>`;
      if(un && c - a > 1.001 && isInt(a) && isInt(c)){ let d = ""; for(let v = a + 1; v < c - .001; v++) d += `M${f1(x + 1)} ${f1(F.Y(v))}h${f1(w - 2)}`; h += `<path d="${d}" stroke="${k[1]}" stroke-width=".8" opacity=".38"/>`; } });
    return o.o != null && o.o < 1 ? `<g opacity="${o.o.toFixed(2)}">${h}</g>` : h;
  }
  function colAx(sp, F, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; if(o.minor && F.sy >= 6){ let d = ""; for(let v = Math.ceil(F.y0); v <= F.top; v++) d += `M${f1(F.x)} ${f1(F.Y(v))}H${f1(F.R)}`; sp.push(rawS("cam" + (o.id || ""), `<path d="${d}" stroke="#eef2f7" stroke-width="1"/>`, { z:0, o:op })); } const fs = Math.max(F.fs * .84, 10.8), st = nice(F.sy, Math.max(24, G.u * 1.7)), L = []; let h = "";
    for(let v = Math.ceil(F.y0 / st - 1e-9) * st; v <= F.top + 1e-9; v += st){ const y = F.Y(v); if(v !== 0) h += `M${f1(F.x)} ${f1(y)}H${f1(F.R)}`; if(o.nums !== false) L.push({ x:F.x - G.u * .4, y:y + fs * .34, a:"end", h:vs(v) }); }
    sp.push(rawS("cax" + (o.id || ""), `<path d="${h}" stroke="${COL.grid}" stroke-width="1.2"/><path d="M${f1(F.x)} ${f1(F.y - G.u * .5)}V${f1(F.B)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/><path d="M${f1(F.x)} ${f1(F.Y(0))}H${f1(F.R)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`, { z:0, o:op })); if(L.length) sp.push({ t:"nums", k:"can" + (o.id || ""), list:L, fs, o:op, z:0 });
  }
  /* the table, in line with the columns. o.y another height for it, o.fs, o.o, heads, val(n) → [top, bottom, colour, how much is there] */
  function colRow(sp, F, heads, val, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op <= .003) return; const fs = o.fs || F.fs, rh = o.fs ? o.fs * 1.66 : F.rh, y = o.y == null ? F.ty : o.y, x0 = F.x - F.hw + G.u * .1, T = (x, yy, h, c, a, cls, p, sz) => h === "" || h == null ? "" : `<text x="${f1(x)}" y="${f1(yy)}" font-size="${f1(sz || fs)}" text-anchor="${a}" class="${cls}" fill="${c}"${p != null && p < 1 ? ` opacity="${p.toFixed(2)}"` : ""}>${h}</text>`; let h = `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(F.R - x0)}" height="${f1(2 * rh)}" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.3"/><path d="M${f1(x0)} ${f1(y + rh)}H${f1(F.R)}" stroke="#cbd5e1" stroke-width="1.2"/>`;
    heads.forEach((w, i) => { h += T(x0 + G.u * .4, y + rh * (i + .5) + fs * .3, w, COL.muted, "start", w.length < 2 ? "mt it" : "ui", 1, w.length < 2 ? fs : Math.max(fs * .8, 10.8)); });
    for(let n = Math.ceil(F.n0 - .01); n <= F.n1 + .01; n++){ const z = val(n); if(!z) continue; const x = F.X(n); if(x < F.x - 2) continue; if(z[4]) h += `<rect x="${f1(x - F.sl * .46)}" y="${f1(y + 2)}" width="${f1(F.sl * .92)}" height="${f1(2 * rh - 4)}" rx="6" fill="${z[4]}"/>`; h += T(x, y + rh * .5 + fs * .34, z[0], COL.line, "middle", "mt", z[5]) + T(x, y + rh * 1.5 + fs * .34, z[1], z[2] || COL.ink, "middle", "mt", z[3]); }
    sp.push(rawS("ctab" + (o.id || ""), h, { z:1, o:op }));
  }
  /* +3 between one top and the next */
  function colArr(sp, F, v, a, b, t, o){
    o = o || {}; const fs = clamp(F.sl * .24, 11, F.fs * 1.05), N = b - a; for(let n = a; n < b; n++){ const p = seg(t, (n - a) / N * .7, (n - a) / N * .7 + .3); if(p <= 0) continue; const y0 = F.Y(v(n)), y1 = F.Y(v(n + 1)), x = F.X(n + 1) - F.w / 2 - Math.max(5, F.sl * .1), d = r6(v(n + 1) - v(n)), lab = `${d > 0 ? "+" : MINUS}${vs(Math.abs(d))}`; sp.push(lnS("ca" + n, [F.X(n) + F.w / 2, y0], [x + 3, y0], COL.soft, { sw:1.3, dash:"4 3", o:p, z:2 })); if(Math.abs(y1 - y0) > 5) sp.push(linS("cb" + n, [x, y0], [x, lerp(y0, y1, p)], COL.step, { sw:Math.max(1.8, G.u * .14), o:p, z:3 })); if(o.lab !== false) sp.push(txS("cl" + n, x - fs * .2, d > 0 ? Math.min(y1 + fs * .62, y0 - fs * .1) : Math.max(y1 - fs * .1, y0 + fs * .9), `[o]${lab}[/]`, { fs, a:"end", o:p, z:3, pri:3, alts:[{ x, y:Math.min(y0, y1) - fs * .45, a:"middle" }] })); }
  }
  function colTop(sp, F, v, a, b, t, o){
    o = o || {}; if(t <= 0) return; const P = [], c = o.c || COL.ans, r = clamp(F.sl * .075, 3.6, G.u * .4); for(let n = a; n <= b; n++) if(v(n) <= F.top * 1.02 && v(n) >= F.y0 - .01) P.push([F.X(n), F.Y(v(n))]);
    if(P.length > 1 && t > .45 && o.line !== false){ const e = seg(t, .45, 1), J = (P.length - 1) * e, k = Math.floor(J), Q = P.slice(0, k + 1); if(k < P.length - 1) Q.push(lerp2(P[k], P[k + 1], J - k)); if(o.ext && !o.curve && e >= 1){ const s = (P[1][1] - P[0][1]) / F.sl, xL = P[P.length - 1], x1 = Math.min(F.R - 2, xL[0] + F.sl * .4); Q.push([x1, xL[1] + s * (x1 - xL[0])]); } sp.push(plS("ctl" + (o.id || ""), Q, c, { sw:Math.max(1.8, G.u * .14), dash:"7 6", z:2, soft:true, o:o.lo == null ? 1 : o.lo })); }
    P.forEach((p, i) => { const e = seg(t, i / P.length * .4, i / P.length * .4 + .15); if(e > 0) sp.push(dotS("ct" + i + (o.id || ""), p, c, r * (1 + .5 * Math.sin(Math.PI * e)), { o:e, z:3 })); });
  }
  /* where the small figures stand: one size for all of them */
  function stripAt(F, id, ns, sM){ const FF = ns.map(n => figP(id, n)), s = Math.min(sM || 40, ...FF.filter(f => f && f.box.w).map(f => Math.min(F.sl * .88 / f.box.w, F.strip * .84 / Math.max(f.box.h, .3)))), P = {}; ns.forEach(n => { P[n] = { x:F.X(n), y:F.B + F.strip * .54, s }; }); return P; }
  function stripS(sp, F, id, ns, col, o){ if(!F.strip) return; const P = stripAt(F, id, ns); sp.push(rawS("strip", ns.map(n => figG(id, n, P[n].x, P[n].y, P[n].s, z => col(z, n))).join(""), { z:1, o:o == null ? 1 : o })); return P; }
  /* at(n) → { x, y, s } where figure n stands; t from 0 to 1. Each piece leaves its figure and becomes one block of its column, from the bottom up */
  function stackS(sp, F, id, ns, at, t, col){
    if(t <= 0) return; const J = ns.length; let h = "", top = "";
    ns.forEach((n, j) => { const f = figP(id, n); if(!f || !f.n) return; const P = f.P.map((z, i) => ({ z, i })).sort((a, b) => a.z.b - b.z.b || a.i - b.i), a = at(n), cx = (f.box.minX + f.box.maxX) / 2, cy = (f.box.minY + f.box.maxY) / 2, t0 = J > 1 ? j / (J - 1) * .52 : 0, sp_ = .3, fl = .18; if(t >= 1){ return; }
      P.forEach(({ z }, i) => { const e = seg(t, t0 + sp_ * i / P.length, t0 + sp_ * i / P.length + fl); if(e <= 0) return; const m = midP(z.e), c = (col || (q => grpC(q.b)))(z), X = F.X(n), Y = F.Y(i + .5), g = ease(e), x = lerp(a.x + (m[0] - cx) * a.s, X, g), y = lerp(a.y + (m[1] - cy) * a.s, Y, g) - Math.sin(Math.PI * g) * G.u * .8, sh = seg(g, .55, 1), w = lerp(a.s * .8, F.w, sh), hh = lerp(a.s * .8, F.sy, sh); let q = ""; if(sh < 1) q += `<g transform="translate(${f1(x)} ${f1(y)})" opacity="${(1 - sh).toFixed(2)}">${pieceG(z.e, a.s, c[0], c[1])}</g>`; if(sh > 0) q += `<rect x="${f1(x - w / 2)}" y="${f1(y - hh / 2)}" width="${f1(w)}" height="${f1(Math.max(.6, hh))}" rx="${f1(Math.min(2, hh / 3))}" fill="${c[0]}" stroke="${c[1]}" stroke-width=".9" opacity="${sh.toFixed(2)}"/>`; if(e >= 1) h += q; else top += q; }); });
    if(t >= 1) h = ns.map(n => { const L = lotsOf({ C:j => cntP(id, j) }, n); return colB(F, n, L, col ? { col:j => col({ b:j }) } : null); }).join("");
    sp.push(rawS("stk", h, { z:2 })); if(top) sp.push(rawS("stk2", top, { z:4 }));
  }
  /* when the column of figure n is finished */
  const stackEnd = (j, J) => (J > 1 ? j / (J - 1) * .52 : 0) + .48;


  /* =====================================================================
     THE PATTERNS WE USE, AND HOW EACH ONE IS BUILT, IN WORDS: [the start, the step]
     Not used: patterns with a hidden cube (Cube corner, Corner walls, Cube of cubes, Cube pyramid)
     ===================================================================== */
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

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], hf = Math.random;
  const lin = (m, b, x) => m * x + b, UP = LINP.filter(id => mP(id) > 1);
  /* ---------------- tab 1: from figures to columns ---------------- */
  function mk1(l){
    const st = (L, o) => () => Object.assign({ kind:"st", id:pick(L) }, o || {}), nl = () => ({ kind:"nl", id:pick(BY.bend.slice(0, l === "med" ? 6 : 7)) });
    const wh = v => () => { const id = pick(BY[l].filter(i => mP(i) > 1 && bP(i) > 0)); return { kind:"wh", id, v, d:decoys(id) }; };
    return { sweet:[st(BY.sweet), st(BY.sweet), wh(0)], mild:[st(BY.mild), st(BY.mild), wh(0)], med:[st(BY.med), nl, wh(1)], spicy:[st(BY.neg), nl, wh(2), st(BY.spicy)] }[l];
  }
  /* two other patterns that could be mistaken for this one: the same step or the same start, or the two of them changed over */
  function decoys(id){
    const m = mP(id), b = bP(id), S0 = LINP.filter(i => i !== id && !(mP(i) === m && bP(i) === b)), F = f => shuffle(S0.filter(f)), a = F(i => mP(i) === b && bP(i) === m && m > 1), s = F(i => mP(i) === m), t = F(i => bP(i) === b), c = F(i => cntP(i, 1) === cntP(id, 1)), out = []; [a, c, s, t, F(() => true)].forEach(L => { if(out.length < 2){ const y = L.find(i => !out.some(z => mP(z) === mP(i) && bP(z) === bP(i))); if(y) out.push(y); } }); return out;
  }
  /* ---------------- tab 2: the rule ---------------- */
  function mk2(l){
    const L = { sweet:["matchSquares", "lshape", "matchTriangles", "uShape", "squareTables", "twoRows", "comb"], mild:["tables", "comb", "train", "growT", "matchSquares", "uShape"], med:BY.med, spicy:["sun", "hexTables", "ringChain", "panes", "frame", "houses", "fence"] }[l], id = () => pick(L);
    const ru = f => () => ({ kind:"ru", id:id(), f }), fa = n => () => ({ kind:"fa", id:id(), n:pick(n) }), bk = (a, c) => () => { const i = id(); return { kind:"bk", id:i, y:lin(mP(i), bP(i), rnd(a, c)) }; }, lo = (a, c) => () => { const i = pick(L.filter(z => mP(z) > 2)); let r; do r = rnd(1, mP(i) - 1); while(r === bP(i) && mP(i) > 2 && hf() < .7); return { kind:"lo", id:i, y:lin(mP(i), bP(i), rnd(a, c)) + r }; };
    return { sweet:[ru(10), ru(10), bk(5, 9)], mild:[ru(10), ru(20), bk(8, 15), fa([5])], med:[ru(100), fa([5, 4, 10]), bk(12, 30), lo(8, 16)], spicy:[ru(1000), fa([10, 20, 6]), lo(12, 40), bk(30, 90)] }[l];
  }
  /* ---------------- tab 3: number patterns, and where each one starts ---------------- */
  function mk3(l){
    const tb = (X, M, B, dn) => () => { const x = pick(X), hi = Math.max(...x); let m = pick(M), b; if(dn){ m = -m; b = -m * hi + rnd(1, 9); } else { do b = rnd(B[0], B[1]); while(b === m || b === 0); } return { kind:"tb", m, b, x }; };
    const dn = (S0, M) => () => { let s, m; do { s = pick(S0); m = pick(M); } while(Math.floor(s / m) < 3 || Math.floor(s / m) > 8); return { kind:"dn", s, m }; }, tw = (M, B) => () => { const m = pick(M); let b; do b = rnd(B[0], B[1]); while(b === m || b === 0); return { kind:"tw", m, f:m + b, c:rnd(0, TWC.length - 1) }; };
    return { sweet:[tb([[0, 1, 2, 3]], [2, 3, 4, 5], [1, 9]), tb([[1, 2, 3, 4]], [2, 3, 4], [1, 5]), dn([12, 15, 16, 20], [2, 3, 4, 5])], mild:[tb([[1, 2, 3, 4]], [2, 3, 4, 5, 6], [1, 9]), tb([[1, 2, 3, 4]], [2, 3, 4], 0, 1), tw([2, 3, 4, 5], [1, 4]), dn([20, 25, 18, 24, 30], [3, 4, 5, 6])],
      med:[tw([3, 4, 5, 6], [1, 6]), tb([[2, 3, 4, 5], [3, 4, 5, 6]], [3, 4, 5, 6], [1, 9]), tb([[1, 2, 3, 4], [2, 3, 4, 5]], [3, 4, 5, 6], 0, 1), dn([32, 40, 35, 26, 23], [5, 6, 7])], spicy:[tb([[2, 5, 7], [1, 4, 6], [3, 5, 8], [2, 4, 8]], [2, 3, 4, 5, 6], [1, 9]), tb([[2, 5, 7], [1, 4, 6], [1, 3, 7]], [3, 4, 5], 0, 1), tw([3, 4, 5, 6], [-2, -1]), tb([[2, 4, 7], [1, 4, 6]], [4, 5, 6, 7], [-4, -1])] }[l];
  }
  /* the count that has the same list: f to begin with, and m more each time */
  const TWC = [["Money", (f, m) => `start with $${f}, and save $${m} a week`, "week", "$"], ["A plant", (f, m) => `${f} cm tall today, and ${m} cm more each week`, "week", "cm"], ["A tank", (f, m) => `${f} L in it now, and ${m} L more every minute`, "minute", "L"]];
  /* ---------------- tab 4: the secret rule.  no = the doors that don't open ---------------- */
  const mk4 = l => [() => { const N = 8; let m, b, no = []; if(l === "sweet"){ m = rnd(2, 5); b = rnd(1, 9); } else if(l === "mild"){ m = rnd(2, 6); b = rnd(0, 15); } else if(l === "med"){ no = [0]; if(hf() < .5){ m = rnd(3, 7); do b = rnd(1, 12); while(b === m); } else { m = -rnd(2, 5); b = -m * N + rnd(1, 12); } } else { no = pick([[0, 1, 2, 4, 7], [0, 1, 3, 5, 6], [0, 2, 3, 5, 8]]); if(hf() < .5){ m = rnd(3, 7); b = rnd(-2, 9); if(!b) b = 4; } else { m = -rnd(2, 6); b = -m * N + rnd(1, 9); } } if(b === m) b++; return { kind:"se", m, b, no }; }];
  /* ---------------- tab 5: make a pattern.  g = how much we are told ---------------- */
  const mk5 = l => { const q = (M, B, g) => () => { let m, b; do { m = rnd(M[0], M[1]); b = rnd(B[0], B[1]); } while(m === b); return { kind:"mk", m, b, g:pick(g) }; }; return { sweet:[q([2, 3], [1, 4], ["say"])], mild:[q([2, 4], [1, 5], ["list"])], med:[q([2, 5], [1, 6], ["rule", "rule", "two"])], spicy:[q([2, 5], [1, 6], ["gap", "far"])] }[l]; };

  let lastL = "", lastK = "", lastI = "";
  const FIRST = {
    1:{ sweet:{ kind:"st", id:"matchSquares" }, mild:{ kind:"st", id:"tables" }, med:{ kind:"nl", id:"squares" }, spicy:{ kind:"st", id:"vdots" } },
    2:{ sweet:{ kind:"ru", id:"matchSquares", f:10 }, mild:{ kind:"ru", id:"tables", f:10 }, med:{ kind:"fa", id:"hexTables", n:5 }, spicy:{ kind:"lo", id:"houses", y:128 } },
    3:{ sweet:{ kind:"tb", m:3, b:4, x:[0, 1, 2, 3] }, mild:{ kind:"tw", m:3, f:5, c:0 }, med:{ kind:"dn", s:23, m:5 }, spicy:{ kind:"tb", m:4, b:3, x:[2, 5, 7] } },
    4:{ sweet:{ kind:"se", m:3, b:4, no:[] }, mild:{ kind:"se", m:4, b:7, no:[] }, med:{ kind:"se", m:5, b:3, no:[0] }, spicy:{ kind:"se", m:-3, b:29, no:[0, 1, 3, 5, 6] } },
    5:{ sweet:{ kind:"mk", m:3, b:2, g:"say" }, mild:{ kind:"mk", m:2, b:3, g:"list" }, med:{ kind:"mk", m:4, b:1, g:"rule" }, spicy:{ kind:"mk", m:4, b:2, g:"gap" } }
  };
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4, 5:mk5 }[t](l))(); return Object.assign({ tab:t, l }, q); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if((q.kind !== lastK || i > 2) && (!q.id || q.id !== lastI)) break; } lastK = q.kind; lastI = q.id || ""; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 1 ? "sweet" : "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.id, q.d, q.v, q.f, q.n, q.y, q.m, q.b, q.x, q.s, q.c, q.no, q.g]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LIN-C-01", "Creates and displays number patterns and finds graphical solutions to problems involving linear relationships", false];

  /* ---------------- what follows from the question ---------------- */
  const niceUp = v => { for(const t of [6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100, 120, 150, 200]) if(v <= t) return t; return Math.ceil(v / 100) * 100; };
  function derive(q){
    const R = {}; if(q.id){ R.id = q.id; R.m = mP(q.id); R.b = bP(q.id); R.c = n => cntP(q.id, n); R.bend = q.kind === "nl"; if(R.bend) R.C = R.c; R.neg = !R.bend && R.b < 0; R.many = nounP(q.id, 2); }
    if(q.kind === "nl"){ R.ns = [1, 2, 3, 4, 5]; R.dd = [2, 3, 4, 5].map(n => R.c(n) - R.c(n - 1)); }
    if(q.kind === "st" || q.kind === "wh") R.ns = [0, 1, 2, 3, 4];
    if(q.kind === "bk" || q.kind === "lo"){ R.n = Math.floor((q.y - R.b) / R.m); R.used = R.b + R.m * R.n; R.left = q.y - R.used; }
    if(q.kind === "tb"){ R.m = q.m; R.b = q.b; R.hi = Math.max(...q.x); R.ys = q.x.map(x => lin(q.m, q.b, x)); R.gap = q.x.some((x, i) => i && x - q.x[i - 1] !== 1); R.top = niceUp(Math.max(lin(q.m, q.b, 0), lin(q.m, q.b, R.hi)) * 1.04); }
    if(q.kind === "dn"){ R.m = -q.m; R.b = q.s; R.k = Math.floor(q.s / q.m); R.left = q.s - q.m * R.k; }
    if(q.kind === "tw"){ R.m = q.m; R.b = q.f - q.m; R.f = q.f; }
    if(q.kind === "se"){ R.m = q.m; R.b = q.b; R.N = 8; R.top = q.l === "sweet" ? 50 : q.l === "mild" ? 70 : 70; R.open = [...Array(9).keys()].filter(n => !q.no.includes(n)); }
    if(q.kind === "mk"){ R.m = q.m; R.b = q.b; R.many = "squares"; }
    R.y = x => lin(R.m, R.b, x); return R;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["add", "four", "zero", "tops", "pic", "words", "sub", "far", "eq", "gu", "two", "val", "when", "off", "sh", "left", "stp", "use", "stop", "past", "pz", "pr", "cr", "why", "how", "nd", "rule"];
  const STEPS = { st:stepsSt, nl:stepsNl, wh:stepsWh, ru:stepsRu, fa:stepsFa, bk:stepsBk, lo:stepsBk, tb:stepsTb, dn:stepsDn, tw:stepsTw, se:stepsSe, mk:stepsMk };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const B_ = x => `<b class="cStart">${x}</b>`, N = v => `<span class="nw">${vs(v)}</span>`, xI = LV("x"), yI = LV("y"), M_ = t => `<span class="nw">${t}</span>`, lots = (n, m) => `${vs(n)} ${n === 1 ? "lot" : "lots"} of ${vs(m)}`;
  /* y = 3x + 2.  col: the start blue and the step orange.  A pattern that goes down is y = 20 − 3x */
  function ruleS(m, b, col){ const O_ = col ? O : t => t, S_ = col ? B_ : t => t, X = a => `${a === 1 ? "" : a === -1 ? MINUS : O_(vs(a))}${xI}`; if(m < 0 && b > 0) return `${yI} = ${S_(vs(b))} ${MINUS} ${m === -1 ? "" : O_(vs(-m))}${xI}`; return `${yI} = ${X(m)}${b ? ` ${b < 0 ? MINUS : "+"} ${S_(vs(Math.abs(b)))}` : ""}`; }
  const ruleH = (m, b, col) => `<span class="nw eqn">${ruleS(m, b, col)}</span>`;
  /* 3 × 10 + 2 */
  const calS = (m, b, x) => m < 0 && b > 0 ? `${vs(b)} ${MINUS} ${vs(-m)} × ${x}` : `${vs(m)} × ${x}${b ? ` ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}` : ""}`, calH = (m, b, x) => M_(calS(m, b, x));
  /* the right number first, then the wrong ones, each with its reason; two the same, or the same as the right one, are left out */
  function numA(q1, right, why, L, o){ const out = [[N(right), Yes(why)]], sd = [right]; L.forEach(z => { if(!z || !isFinite(z[0]) || sd.some(s => Math.abs(s - z[0]) < 1e-9) || z[0] < 0 && !(o && o.neg)) return; sd.push(z[0]); out.push([N(z[0]), z[1]]); }); return askD(q1, out, o); }
  /* rules people really write, each tried out on a number that shows it is wrong */
  function ruleA(q1, m, b, o){
    const nm = o.nm || (x => `${xI} = ${vs(x)}`), xs = o.xs || [1, 2, 3, 4], c1 = m + b, L = [[ruleH(m, b), Yes(o.yes)]], sd = [[m, b]], put = (a, c, why) => { if(sd.some(z => z[0] === a && z[1] === c)) return; const x = xs.find(v => a * v + c !== m * v + b); if(x == null) return; sd.push([a, c]); L.push([ruleH(a, c), `${why} It gives ${N(a * x + c)} for ${nm(x)}, not ${N(m * x + b)}.`]); }, big = o.big; (o.pri || []).forEach(z => put(...z));
    put(1, m, m < 0 ? `That takes ${vs(-m)} away once.` : `That adds ${vs(m)} once.`); if(b > 1) put(b, m, "That has the start and the step the wrong way round."); if(m < 0) put(-m, -b, "That takes the start away from the steps.");
    if(o.first !== false && b) put(m, c1, o.c1 || `That uses ${vs(c1)} as the start, but ${vs(c1)} goes with 1.`); if(b) put(m, 0, "That leaves out the start."); if(m < 0) put(-m, b, "That goes up. This one goes down."); if(c1 > 0) put(c1, 0, "That is right for 1, and for nothing else."); if(!b) put(m, m, "There is nothing at the start."); if(!b) put(1, m + 1, "That adds the same number once."); put(m + 1, Math.max(0, b - 1), "The step isn’t right."); if(b) put(m, b + 1, "The start isn’t right."); else put(m, 1, "There is nothing at the start.");
    return askD(q1, L, { n:big ? 4 : 3 });
  }
  const more = q => q.l === "sweet" ? 3 : 4;

  /* ---------------- tab 1 ---------------- */
  function stepsSt(add, q, R, set){
    const { id, m, b, c } = R, w = R.many, W1 = nounP(id, 1), c1 = c(1), c3 = c(3), c4 = c(4), easy = q.l === "sweet" || q.l === "mild" || q.own;
    add("add", "What gets added?", "Look at what is new in each figure.", { ask:numA(`How many ${w} are added each time?`, m, `figure 2 has ${m} that figure 1 doesn’t, and figure 3 has ${m} that figure 2 doesn’t.`, [[c1, `That is how many are in figure 1.`], [b, `That is how many are there before anything is added.`], [m + 1, "Count only the new ones."], [m > 1 ? m - 1 : 3, "Count the new ones again."]], { n:more(q) }), w:[LINE(`${O(vs(m))} more each time`, { gate:"add" })] });
    if(easy) add("four", "The next one", `Figure 4 is figure 3 and ${m} more.`, { ask:numA("So how many are in figure 4?", c4, `${c3} + ${m} = ${c4}.`, [[c3 + c1, `That adds all of figure 1 again. Only ${m} are new.`], [4 * c1, `That is 4 lots of figure 1.`], [c3 + 1, `${m} are added, not 1.`], [c4 + m, "That is figure 5."]], { n:more(q) }), w:[LINE(`Figure 4 has ${N(c4)}`, { gate:"four" })] });
    else add("four", "The next one", `Figure 4 is figure 3 and ${m} more.`, { dur:1700, say:`${c3} + ${O(m)} = ${c4} ${w} in figure 4.`, w:[LINE(`Figure 4 has ${N(c4)}`)] });
    if(R.neg) add("zero", "What is figure 0?", `Go back one: take ${m} away from figure 1.`, { ask:askD("How many are in figure 0?", [[N(b), Yes(`${c1} − ${m} = ${vs(b)}. We can’t draw that, but the numbers still go there.`)], [N(0), `Figure 1 has ${c1}. What is ${c1} − ${m}?`], [N(c1), `That is figure 1. Take ${m} away from it.`], [N(m), "That is what gets added each time."]], { n:4 }), w:[LINE(`Figure 0 has ${B_(vs(b))}`, { gate:"zero" })] });
    else add("zero", "What is figure 0?", `Go back one: take away the ${m} that made figure 1.`, { ask:numA("How many are in figure 0?", b, b ? `${c1} − ${m} = ${b}. ${b === 1 ? "It has" : "They have"} been there from the start.` : `${c1} − ${m} = 0. This pattern starts with nothing.`, [[0, `Take ${m} away from figure 1. Something is left.`], [c1, `That is figure 1. Take ${m} away from it.`], [m, "That is what gets added each time."], [1, `What is ${c1} − ${m}?`], [b + 1, `What is ${c1} − ${m}?`]], { n:more(q) }), w:[LINE(`Figure 0 has ${B_(vs(b))}`, { gate:"zero" })] });
    add("stack", "Stack them up", "Every piece goes into a column above its number.", { dur:4600, lin:true, say:b > 0 ? `${B_("Blue")} is the start. ${O("Orange")} is what gets added: one lot of ${m} for every figure.` : R.neg ? `Every lot is ${m}. The first lot goes from ${vs(b)} up to ${c1}, so only ${c1} of it can be seen.` : `There is nothing at the start, so it is all ${O("orange")}: one lot of ${m} for every figure.`, w:[LINE(`Figure 4: ${b > 0 ? `${B_(b)} + ` : ""}${O(`4 × ${m}`)}${R.neg ? ` ${MINUS} ${B_(-b)}` : ""} = ${c4}`)] });
    add("tops", "Look at the tops", "Put a dot on top of every column.", { ask:askD("Will the dots line up?", [["Yes, in a straight line", Yes(`each one is ${m} higher than the one before.`)], ["No, they will curve up", `Then more would be added each time. Here it is always ${m}.`], ["No, they will go up and down", `Every figure has ${m} more than the one before.`]]), w:[LINE("The dots are in a straight line", { ans:true, gate:"tops" })] });
    add("live", "Explore", "Move along the figures. There is no figure 2½: the dashed line only shows that the dots line up.", liveD({}));
  }
  function stepsNl(add, q, R, set){
    const { id, c, dd } = R, w = R.many, c4 = c(4);
    add("add", "The same each time?", "Look at what is new in each figure.", { ask:askD("Is the same number added each time?", [[`No: ${dd[0]}, then ${dd[1]}`, Yes(`count the new ones. ${dd[0]} new in figure 2, and ${dd[1]} new in figure 3.`)], [`Yes, ${dd[0]} each time`, `That is right for figure 2. Now count the new ones in figure 3.`], [`Yes, ${dd[1]} each time`, `That is right for figure 3. Now count the new ones in figure 2.`]]), w:[LINE(`${O(`${dd[0]}, then ${dd[1]}`)} more`, { gate:"add" })] });
    add("four", "The next one", "What is happening to the number we add?", { ask:numA("How many are in figure 4?", c4, `this time ${dd[2]} are added. ${c(3)} + ${dd[2]} = ${c4}.`, [[c(3) + dd[1], `That adds ${dd[1]} again. The number we add keeps growing.`], [c(3) + dd[0], `That adds ${dd[0]}. The number we add keeps growing.`], [c4 + 1, "Build it, and count again."]], { n:4 }), w:[LINE(`Figure 4 has ${N(c4)}`, { gate:"four" })] });
    add("stack", "Stack them up", "Every piece goes into a column above its number.", { dur:4600, lin:true, say:`The lots aren’t the same size: ${dd.slice(0, 4).join(", ")}. Each one is bigger than the last.`, w:[LINE(`Added: ${O(dd.join(", "))}`)] });
    add("tops", "Look at the tops", "Put a dot on top of every column.", { ask:askD("Will the dots line up?", [["No, they will curve up", Yes("more is added each time, so each step up is bigger than the last.")], ["Yes, in a straight line", "They only line up when the same number is added each time."], ["No, they will flatten out", "Then less would be added each time. Here it is more."]]), w:[LINE("The dots aren’t in a straight line", { ans:true, gate:"tops" })] });
    add("live", "Explore", "Move along the figures. How much is added each time?", liveD({}));
  }
  function stepsWh(add, q, R, set){
    const { id, m, b, c } = R, c1 = c(1), see = q.v === 2 ? "The dots are the tops of the columns." : "Each column is one figure.";
    add("zero", "Where does it start?", see, { ask:numA("How many are in figure 0?", b, `${q.v === 2 ? "the dot" : "the column"} above 0 is at ${b}.`, [[c1, "That is figure 1."], [m, "That is how much is added each time."], [0, `Look above 0. ${q.v === 2 ? "The dot isn’t" : "The column isn’t"} at zero.`], [b + 1, "Read it again."]], { n:more(q) }), w:[LINE(`Start: ${B_(vs(b))}`, { gate:"zero" })] });
    add("add", "What gets added?", "Go from one to the next.", { ask:numA("How many are added each time?", m, `from ${c1} to ${c(2)} is ${m}, and from ${c(2)} to ${c(3)} is ${m}.`, [[c1, "That is how many are in figure 1."], [b, "That is the start."], [m + 1, "Work out one take away the one before."], [m - 1, "Work out one take away the one before."]], { n:more(q) }), w:[LINE(`Step: ${O(vs(m))}`, { gate:"add" })] });
    const pics = [id, ...q.d], tell = i => { const M2 = mP(i), B2 = bP(i); return M2 !== m && B2 !== b ? `That one starts with ${B2} and adds ${M2} each time.` : M2 !== m ? `That one adds ${M2} each time.` : `That one starts with ${B2}: take ${M2} away from figure 1.`; };
    add("pic", "Which pattern is it?", "One of these makes these columns. Look for the start and the step.", { ask:askD("Figures 1, 2 and 3", pics.map((i, j) => [`${PATS[i].name}`, j ? tell(i) : Yes(`${b} at the start, and ${m} more each time.`), trioSvg(i)])), w:[LINE(PATS[id].name, { ans:true, gate:"pic" })] });
    add("live", "Explore", "Move along the figures.", liveD({}));
  }
  /* figures 1, 2 and 3 in one small picture */
  function trioSvg(id){ const F = [1, 2, 3].map(n => figP(id, n)), W = F.reduce((a, f) => a + f.box.w, 0), H = Math.max(...F.map(f => f.box.h)), s = Math.min(172 / W, 72 / H, 26), g = (240 - W * s) / 4, y = Math.max(26, H * s) + 8; let x = g, h = ""; F.forEach((f, i) => { h += figG(id, i + 1, x + f.box.w * s / 2, y - f.box.h * s / 2, s, () => ["#dbe3ee", "#475569"]) + `<text x="${f2(x + f.box.w * s / 2)}" y="${f2(y + 17)}" font-size="13" text-anchor="middle" fill="#64748b" style="font-family:var(--uiFont);font-weight:850">${i + 1}</text>`; x += f.box.w * s + g; }); return `<svg viewBox="0 0 240 ${f2(y + 23)}" aria-hidden="true">${h}</svg>`; }

  /* ---------------- tab 2 ---------------- */
  function stepsRu(add, q, R, set){
    const { id, m, b, c } = R, w = R.many, c1 = c(1), c4 = lin(m, b, 4), f = q.f, F = lin(m, b, f), S0 = [[sayP(id, b, m), Yes("the start stays the same, and the step is added every time.")]];
    if(b){ if(m !== b) S0.push([sayP(id, m, b), `Look again at what stays the same, and at what gets added.`]); S0.push([`${sayP(id, 0, c1)}`, `That is right for figure 1. Figure 2 would have ${2 * c1}, and it has ${c(2)}.`], [sayP(id, b, m + 1), `Count what gets added: figure 1 has ${c1}, and figure 2 has ${c(2)}.`]); } else S0.push([sayP(id, 0, m + 1), "Count the new ones again."], [sayP(id, 0, 2 * m), `That is what is in figure 2.`]);
    add("words", "Say how it is built", "What stays the same? What gets added?", { ask:askD("Which one says how it is built?", S0), w:[LINE(`${b ? `${B_(vs(b))} to start, ` : ""}${O(vs(m))} each time`, { gate:"words" })] });
    const E = [[calH(m, b, 4), Yes(`${lots(4, m)}${b ? `, and the ${b} at the start` : ""}: ${c4}.`)]], sd = new Set([c4]), pe = (h, v, why) => { if(!sd.has(v)){ sd.add(v); E.push([M_(h), why]); } }; if(b){ pe(`4 + ${m} + ${b}`, 4 + m + b, `That is ${4 + m + b}. The ${m} is added 4 times, not once.`); pe(`(${m} + ${b}) × 4`, 4 * c1, `That is ${4 * c1}. It counts the start 4 times.`); pe(`${b} × 4 + ${m}`, 4 * b + m, `That is ${4 * b + m}. It has the start 4 times, and the step once.`); } else { pe(`4 + ${m}`, 4 + m, `That is ${4 + m}. The ${m} is added 4 times, not once.`); pe(`${m} × 4 + ${m}`, 5 * m, "That is figure 5."); }
    add("sub", "Work it out", `Figure 4 has ${lots(4, m)}${b ? ", and the start" : ""}.`, { ask:askD("How can we work out figure 4 without counting?", E, { n:more(q) }), w:[LINE(`Figure 4: ${O(`${m} × 4`)}${b ? ` + ${B_(b)}` : ""} = ${c4}`, { gate:"sub" })] });
    const half = f / 2, near = lin(m, b, half); add("far", `Figure ${vs(f)}`, "Don’t draw it. Work it out.", { ask:numA(`How many ${w} in figure ${vs(f)}?`, F, `${calS(m, b, vs(f))} = ${vs(F)}.`, [[m * f, "That leaves out the start."], [2 * near, `That is twice figure ${vs(half)}, so it has the start in it twice.`], [f + m + b, `The ${m} is added ${vs(f)} times, not once.`], [c1 * f, "That counts the start every time."], [F + m, `That is figure ${vs(f + 1)}.`]], { n:more(q) }), w:[LINE(`Figure ${vs(f)}: ${M_(`${calS(m, b, vs(f))} = ${vs(F)}`)}`, { gate:"far" })] });
    add("eq", "Any figure", `Call the figure number ${xI}, and the number of ${w} ${yI}.`, { ask:ruleA(`Figure ${xI} has ${lots2(m)}${b ? `, and ${vs(b)}` : ""}. Which rule is it?`, m, b, { yes:`${m} for every figure${b ? `, and ${b} at the start` : ""}.`, nm:x => `figure ${x}`, big:q.l !== "sweet", c1:`That uses figure 1 as the start.` }), w:[LINE(ruleH(m, b, 1), { ans:true, gate:"eq" })] });
    add("test", "Try it out", "A rule has to be right for every figure we know.", { dur:900, say:`${[1, 2, 3].map(x => `${xI} = ${x}: ${M_(`${calS(m, b, x)} = ${c(x)}`)} ✓`).join("<br>")}<br>${ruleH(1, m)} gives ${N(1 + m)}, ${N(2 + m)}, ${N(3 + m)}. That isn’t this pattern.` });
    add("live", "Explore", "Any figure at all. How big does it get?", liveD({}));
  }
  const lots2 = m => `${xI} lots of ${vs(m)}`;
  function stepsFa(add, q, R, set){
    const { id, m, b, c } = R, w = R.many, n = q.n, a = lin(m, b, n), T = lin(m, b, 2 * n);
    add("gu", "Twice as many?", `Figure ${2 * n} is twice as far along as figure ${n}.`, { ask:askD(`Figure ${n} has ${a} ${w}. Does figure ${2 * n} have twice as many?`, [[`Yes, ${2 * a}`, `Put two of figure ${n} together, and count the starts.`], [`No, fewer than ${2 * a}`, Yes("let’s see why.")], [`No, more than ${2 * a}`, `Put two of figure ${n} together, and count the starts.`]].sort((x, y) => (y[1].startsWith("Yes") ? 1 : 0) - (x[1].startsWith("Yes") ? 1 : 0))) });
    add("two", "Two of them", `Two of figure ${n}: ${a} + ${a} = ${2 * a}.`, { ask:askD("What do we have too much of?", [["The start. It is there twice", Yes(`a figure has only one start, and that is ${b}.`)], ["The steps. There are too many", `${2 * n} lots of ${m} is just right for figure ${2 * n}.`], [`Nothing. That is figure ${2 * n}`, "How many blue parts are there? How many does a figure have?"]]), w:[LINE(`Two of figure ${n}: ${B_(b)} + ${B_(b)} + ${O(`${m} × ${2 * n}`)} = ${2 * a}`, { gate:"two" })] });
    add("val", `Figure ${2 * n}`, "Take the extra start away.", { ask:numA(`So how many in figure ${2 * n}?`, T, `${2 * a} − ${b} = ${T}. That is ${calS(m, b, 2 * n)}.`, [[2 * a, "That still has the start in it twice."], [2 * a - 2 * b, "That has no start at all. Leave one."], [2 * a + b, "Take one start away. Don’t add one."], [a + m, `That is figure ${n + 1}.`]], { n:more(q) }), w:[LINE(`Figure ${2 * n}: ${B_(b)} + ${O(`${m} × ${2 * n}`)} = ${T}`, { gate:"val" })] });
    add("eq", "The rule", `Call the figure number ${xI}, and the number of ${w} ${yI}.`, { ask:ruleA("Which rule is it?", m, b, { yes:`${m} for every figure, and ${b} at the start.`, nm:x => `figure ${x}`, big:1, c1:"That uses figure 1 as the start.", }), w:[LINE(ruleH(m, b, 1), { ans:true, gate:"eq" })] });
    add("when", "When does it work?", "Sometimes twice as far does mean twice as many.", { ask:askD("When would doubling work?", [["When there is nothing in figure 0", Yes("then there is no start to count twice.")], [`When the step is even`, "Try 5, 7, 9, 11: the step is 2. Figure 1 has 5 and figure 2 has 7."], ["Never", "Try 3, 6, 9, 12. Figure 1 has 3, and figure 2 has 6."]]) });
    add("live", "Explore", "Any figure at all.", liveD({}));
  }
  function stepsBk(add, q, R, set){
    const { id, m, b, n, used, left } = R, w = R.many, y = q.y, lo = q.kind === "lo", r = y - b, sh = Math.floor(r / m);
    add("off", "The start first", "The start is in every figure, so take it off first.", { ask:askD(`${vs(y)} ${w}. What do we take off first?`, [[`The ${b} at the start: ${vs(r)} left`, Yes(lo ? `now share the rest into lots of ${m}.` : `what is left is all in lots of ${m}.`)], [`One lot of ${m}: ${vs(y - m)} left`, `That goes back one figure. Is there a quicker way?`], [`Nothing: ${vs(y)} ÷ ${m}`, `The ${b} at the start ${b === 1 ? "isn’t" : "aren’t"} in a lot of ${m}.`]]), w:[LINE(`${vs(y)} − ${B_(b)} = ${vs(r)}`, { gate:"off" })] });
    if(!lo){
      add("sh", "Then the lots", `${vs(r)} is all in lots of ${m}.`, { ask:numA(`How many lots of ${m} make ${vs(r)}?`, n, `${vs(r)} ÷ ${m} = ${vs(n)}.`, [[r - m, `That is ${vs(r)} − ${m}. How many lots of ${m}?`], [n + 1, `${vs(n + 1)} lots of ${m} is ${vs((n + 1) * m)}.`], [n - 1, `${vs(n - 1)} lots of ${m} is ${vs((n - 1) * m)}.`], Math.floor(y / m) !== n && Math.floor(y / m) !== n + 1 ? [Math.floor(y / m), "Divide what is left, not what we had."] : null, [n + 2, `${vs(n + 2)} lots of ${m} is ${vs((n + 2) * m)}.`]], { n:more(q) }), w:[LINE(`${vs(r)} ÷ ${O(m)} = ${vs(n)}`, { gate:"sh" }), LINE(`Figure ${vs(n)}`, { ans:true, gate:"sh" })] });
      add("test", "Put it back", "Check with the rule.", { dur:900, say:`${ruleH(m, b)}. For ${xI} = ${vs(n)}: ${M_(`${calS(m, b, vs(n))} = ${vs(y)}`)} ✓<br>So ${M_(`${m}${xI} + ${b} = ${vs(y)}`)} when ${xI} = ${vs(n)}.` });
    } else {
      add("sh", "Then the lots", `Share out the ${vs(r)} in lots of ${m}.`, { ask:numA(`How many whole lots of ${m} are in ${vs(r)}?`, n, `${vs(n)} × ${m} = ${vs(n * m)}, and one more lot would be ${vs((n + 1) * m)}.`, [[n + 1, `${vs(n + 1)} lots of ${m} is ${vs((n + 1) * m)}. That is more than we have.`], [n - 1, `There is enough for one more lot.`], Math.floor(y / m) > n + 1 ? [Math.floor(y / m), "Divide what is left, not what we had."] : null, [n + 2, `${vs(n + 2)} lots of ${m} is ${vs((n + 2) * m)}. That is more than we have.`]], { n:more(q) }), w:[LINE(`${vs(r)} ÷ ${O(m)} is ${vs(n)}, with ${left} left over`, { gate:"sh" }), LINE(`The biggest is figure ${vs(n)}`, { ans:true, gate:"sh" })] });
      add("left", "What about the rest?", `Figure ${vs(n)} uses ${vs(used)} ${w}, so ${left} ${left === 1 ? "is" : "are"} left over.`, { ask:numA(`How many more do we need to make figure ${vs(n + 1)}?`, m - left, `the next lot needs ${m}, and we have ${left}.`, [[m, `We already have ${left} of them.`], [left, "That is how many are left over."], [m - left + 1, `${left} + ${m - left + 1} is more than ${m}.`], [b, "The start is there already."]], { n:more(q) }) });
    }
    add("live", "Explore", "Any figure at all.", liveD({}));
  }

  /* ---------------- tab 3 ---------------- */
  function stepsTb(add, q, R, set){
    const { m, b, ys } = R, x = q.x, dn = m < 0, UD = dn ? "down" : "up", am = Math.abs(m), y = R.y, has0 = x[0] === 0;
    if(R.gap){ const g = x[1] - x[0], G2 = Math.abs(ys[1] - ys[0]); add("stp", "What is the step?", `The ${xI} numbers don’t go up by 1 here.`, { ask:numA(`From ${xI} = ${x[0]} to ${xI} = ${x[1]}, ${yI} goes ${UD} by ${G2}. How much is that for every 1?`, am, `${G2} shared between ${g} steps is ${am}.`, [[G2, `That is for ${g} steps, not for 1.`], [r6(G2 / 2), `How many steps is it from ${x[0]} to ${x[1]}?`], [am + 1, `${g} steps of ${am + 1} would be ${g * (am + 1)}.`], [G2 - g, `Divide ${G2} by ${g}.`]].filter(z => isInt(z[0])), { n:4 }), w:[LINE(`Step: ${O((dn ? MINUS : "+") + am)} for every 1`, { gate:"stp" })] }); }
    else add("stp", "What is the step?", `Look at ${yI} as ${xI} goes up by 1.`, { ask:askD(`What happens to ${yI} each time?`, [[`It goes ${UD} by ${am}`, Yes(`${vs(ys[0])} to ${vs(ys[1])} is ${am}, and so is ${vs(ys[1])} to ${vs(ys[2])}.`)], [`It goes ${dn ? "up" : "down"} by ${am}`, `Read it from left to right: ${vs(ys[0])}, ${vs(ys[1])}, ${vs(ys[2])}.`], [`It goes ${UD} by ${am + 1}`, `What is the difference between ${vs(ys[0])} and ${vs(ys[1])}?`], [`It goes ${UD} by ${Math.max(1, am - 1) === am ? am + 2 : am - 1}`, `What is the difference between ${vs(ys[0])} and ${vs(ys[1])}?`]], { n:more(q) }), w:[LINE(`Step: ${O((dn ? MINUS : "+") + am)}`, { gate:"stp" })] });
    if(has0) add("zero", "Where is the start?", `The start is what we have when ${xI} is 0.`, { ask:numA("Which number is the start?", b, `it goes with ${xI} = 0.`, [[y(1), `That goes with ${xI} = 1.`], [am, "That is the step."], [0, `That is ${xI}. What is ${yI}?`]], { n:3 }), w:[LINE(`Start: ${B_(vs(b))}`, { gate:"zero" })] });
    else { const g = x[0]; add("zero", "Where is the start?", `The start is what we have when ${xI} is 0. The table doesn’t go back that far.`, { ask:numA(`What is ${yI} when ${xI} is 0?`, b, g === 1 ? `go back one step: ${vs(ys[0])} ${dn ? "+" : MINUS} ${am} = ${vs(b)}.` : `go back ${g} steps: ${vs(ys[0])} ${dn ? "+" : MINUS} ${g} × ${am} = ${vs(b)}.`, [[ys[0], `That goes with ${xI} = ${g}.`], [ys[0] - m * (g > 1 ? 1 : 2), g > 1 ? `That is only one step back. It is ${g} steps from ${g} to 0.` : "That is two steps back."], [ys[0] + m, "That goes the wrong way."], [0, `Go back from ${vs(ys[0])}, ${g === 1 ? "one step" : `${g} steps`} of ${am}.`], [am, "That is the step."]], { n:more(q), neg:b < 0 || ys[0] - 2 * m < 0 && q.l === "spicy" }), w:[LINE(`Start: ${B_(vs(b))}`, { gate:"zero" })] }); }
    add("cols", "See it", "Each number is a column above its place in the table.", { dur:2800, say:dn ? `It starts at ${B_(vs(b))}, and ${O(am)} are taken away each time.` : b < 0 ? `It starts at ${B_(vs(b))}, below zero, and ${O(am)} are added each time.` : `It starts at ${B_(vs(b))}, and ${O(am)} are added each time.` });
    add("eq", "Write the rule", `It starts at ${vs(b)}, and goes ${UD} by ${am} each time.`, { ask:ruleA("Which rule is it?", m, b, { yes:dn ? `start at ${vs(b)}, and take away ${am} for every 1.` : b < 0 ? `${am} for every 1, but starting ${-b} below zero.` : `start at ${vs(b)}, and add ${am} for every 1.`, big:q.l !== "sweet", xs:x.filter(v => v), first:!has0 || undefined }), w:[LINE(ruleH(m, b, 1), { ans:true, gate:"eq" })] });
    const far = dn ? Math.max(R.hi + 1, Math.min(Math.floor(b / am), R.hi + 3)) : q.l === "sweet" ? 10 : 20, fy = y(far), ok = !dn || fy >= 0 && far > R.hi; if(set.what && ok) add("use", "Use the rule", "Now any number will do.", { ask:numA(`What is ${yI} when ${xI} = ${far}?`, fy, `${calS(m, b, far)} = ${vs(fy)}.`, [[m * far, "That leaves out the start."], [y(far + 1), `That is for ${xI} = ${far + 1}.`], [far + m, `${am} for every 1, so ${am} × ${far}.`], [fy + am + 1, "Work it out again."], [b + am * far, `Take ${am} × ${far} away.`]], { n:more(q) }), w:[LINE(`${xI} = ${far}: ${M_(`${calS(m, b, far)} = ${vs(fy)}`)}`, { gate:"use" })] });
    add("live", "Explore", "Change the start. Change the step. Pull on the two circles, or use the buttons.", liveD({}));
  }
  function stepsDn(add, q, R, set){
    const { s, m } = q, k = R.k, left = R.left;
    add("two", "Take some off", `Each time, ${m} blocks go.`, { ask:askD("How many are left after 2 times?", [[M_(`${s} − ${m} × 2 = ${s - 2 * m}`), Yes(`2 lots of ${m} have gone.`)], [M_(`${s} − ${m} = ${s - m}`), "That is after 1 time."], [M_(`${m} × 2 = ${2 * m}`), "That is how many have gone."], [M_(`${s} − 2 = ${s - 2}`), `Each time, ${m} blocks go, not 1.`]], { n:more(q) }), w:[LINE(`After 2 times: ${B_(s)} − ${O(`${m} × 2`)} = ${s - 2 * m}`, { gate:"two" })] });
    add("stop", "How far can it go?", `Keep taking ${m}, until there aren’t ${m} left.`, { ask:numA("How many times can we do it?", k, `${m} × ${k} = ${m * k}${left ? `, and then only ${left} ${left === 1 ? "is" : "are"} left` : ", and that is all of them"}.`, [[k + 1, `That needs ${m} × ${k + 1} = ${m * (k + 1)} blocks.`], [k - 1, `Then ${s - m * (k - 1)} are left. We can still take ${m}.`], [m, "That is how many go each time."], [s - m, "That is how many are left after 1 time."]], { n:more(q) }), w:[LINE(`${k} times, and ${left || "nothing"} left`, { gate:"stop" })] });
    add("eq", "Write the rule", `${xI} is how many times, and ${yI} is how many blocks are left.`, { ask:ruleA("Which rule is it?", -m, s, { yes:`start with ${s}, and take away ${m} for every time.`, big:q.l !== "sweet", nm:x => `${xI} = ${x}` }), w:[LINE(ruleH(-m, s, 1), { ans:true, gate:"eq" })] });
    add("past", "One more?", `Try the rule for ${xI} = ${k + 1}: ${M_(`${s} − ${m} × ${k + 1} = ${vs(s - m * (k + 1))}`)}.`, { ask:askD(`The rule says ${vs(s - m * (k + 1))}. What does that tell us?`, [[left ? "There aren’t enough blocks, so it has to stop" : "There are no blocks left, so it has to stop", Yes(`the tower stops at ${xI} = ${k}. The rule doesn’t know that, so we have to.`)], ["The rule is wrong", `It is right for every ${xI} from 0 to ${k}.`], [`There ${m - left === 1 ? "is" : "are"} ${m - left} left`, `At ${xI} = ${k} there ${left === 1 ? "was" : "were"} ${left} left. We can’t take ${m} from ${left}.`]]) });
    add("live", "Explore", "Change the start. Change the step. When does it run out?", liveD({}));
  }
  function stepsTw(add, q, R, set){
    const { m, b, f } = R, [nm, say, unit, un] = TWC[q.c], L = [0, 1, 2, 3].map(i => f + i * m), cost = v => un === "$" ? `$${vs(v)}` : `${vs(v)} ${un}`;
    add("pz", "The pattern", `The pattern begins with figure 1, and figure 1 has ${f}.`, { ask:numA("What is figure 0?", b, `go back one step: ${f} − ${m} = ${vs(b)}.`, [[f, "That is figure 1."], [0, `Take ${m} away from ${f}.`], [m, "That is the step."], [b + 1, `What is ${f} − ${m}?`]], { n:more(q), neg:b < 0 }), w:[LINE(`The pattern: start ${B_(vs(b))}`, { gate:"pz" })] });
    add("pr", "Its rule", `It starts at ${vs(b)}, and goes up by ${m}.`, { ask:ruleA("Which rule is the pattern?", m, b, { yes:`${m} for every figure, and ${vs(b)} at 0.`, nm:x => `figure ${x}`, big:q.l !== "mild", pri:[[m, f, "That uses figure 1 as the start."]] }), w:[LINE(`The pattern: ${ruleH(m, b, 1)}`, { gate:"pr" })] });
    add("sl", "The same list again", `${nm}: ${say(f, m)}. Now ${f} is what we start with.`, { dur:2600, say:`Nothing has been added yet, so ${B_(f)} goes with 0. Every number moves along one place.` });
    add("cr", "Its rule", `It starts at ${f}, and goes up by ${m}.`, { ask:ruleA("Which rule is this one?", m, f, { yes:`${m} for every ${unit}, and ${f} at 0.`, nm:x => `${unit} ${x}`, big:q.l !== "mild", first:false, xs:[1, 2, 3], pri:[[m, b, "That is the rule for the pattern."]] }), w:[LINE(`${nm}: ${ruleH(m, f, 1)}`, { gate:"cr" })] });
    add("why", "Why aren’t they the same?", `${L.join(", ")} both times.`, { ask:askD("Same list, same step. Why are the rules different?", [[`${f} goes with 1 in the pattern, and with 0 ${q.c === 0 ? "in the money" : q.c === 1 ? "for the plant" : "in the tank"}`, Yes(`so they are at different places on the graph.`)], ["One of them goes up faster", `They both go up by ${m}.`], ["One of the rules must be wrong", `Try them: ${f} is figure 1, and it is also ${unit} 0.`]]), w:[LINE("Always ask what the first number goes with", { ans:true, gate:"why" })] });
    add("live", "Explore", "Slide the list along. What happens to the rule?", liveD({}));
  }

  /* ---------------- tab 4 ---------------- */
  function stepsSe(add, q, R, set){
    const { m, b, open } = R, no0 = q.no.includes(0), a = open[0], z = open[1];
    add("play", "Find the rule", "Open a door to see the number behind it. It goes up, or down, by the same amount every time.", { dur:600, hands:true, sideKey:"play", side:() => playCard() });
    if(!no0) add("how", "Which door is best?", "Think about what each door tells us.", { ask:askD("Which door tells us the start straight away?", [["Door 0", Yes(`nothing has been added yet, so it is the start: ${vs(b)}.`)], ["Door 1", "That has the start and one step in it, mixed together."], ["Door 8", "That has the start and 8 steps in it."]]) });
    else add("how", "When door 0 is locked", "We can still find the start.", { ask:askD(`Door ${a} has ${vs(R.y(a))} and the step is ${vs(m)}. How do we find door 0?`, [[M_(`${vs(R.y(a))} ${m < 0 ? "+" : MINUS} ${a === 1 ? vs(Math.abs(m)) : `${a} × ${vs(Math.abs(m))}`}`), Yes(`go back ${a === 1 ? "one step" : `${a} steps`}: ${vs(b)}.`)], ...(a > 1 ? [[M_(`${vs(R.y(a))} ${m < 0 ? "+" : MINUS} ${vs(Math.abs(m))}`), `That is door ${a - 1}.`]] : []), [M_(`${vs(R.y(a))} ${m < 0 ? MINUS : "+"} ${a === 1 ? vs(Math.abs(m)) : `${a} × ${vs(Math.abs(m))}`}`), "That goes the wrong way."], R.y(a) !== b * (a + 1) ? [M_(`${vs(R.y(a))} ÷ ${a + 1}`), "Go back in steps. The numbers aren’t shared out."] : null]) });
    if(set.what) add("nd", "How few?", "Everyone wants to open as few doors as they can.", { ask:askD("If the step is always the same, how many doors do we need?", [["2", Yes(`the difference tells us the step. ${z - a > 1 ? `From door ${a} to door ${z} is ${z - a} steps, so share it out.` : "Then we can go back to the start."}`)], ["1", "One number could be a small start and big steps, or a big start and small steps."], ["3", "The third one is a good check, but we could already say what is behind it."], ["All of them", "Then there is nothing left to find."]], { n:4 }), w:[LINE("Two doors are enough", { gate:"nd" }), LINE(ruleH(m, b, 1), { ans:true, gate:"nd" })] });
    add("live", "Explore", "Change the start. Change the step. Pull on the two circles, or use the buttons.", liveD({}));
  }

  /* ---------------- tab 5 ---------------- */
  function goalH(q){
    const { m, b } = q, y = n => lin(m, b, n); return { say:`Start with ${B_(b)} ${b === 1 ? "square" : "squares"}, and add ${O(m)} each time.`, list:`Figures 1, 2 and 3 have ${y(1)}, ${y(2)} and ${y(3)} squares.`, rule:`The rule is ${ruleH(m, b)}.`, two:`Figure 1 has ${y(1)} squares, and figure 2 has ${y(2)}.`, gap:`Figure 2 has ${y(2)} squares, and figure 5 has ${y(5)}.`, far:`Figure 0 has ${y(0)} ${b === 1 ? "square" : "squares"}, and figure 10 has ${y(10)}.` }[q.g];
  }
  function stepsMk(add, q, R, set){
    const { m, b } = R, y = R.y; add("make", "Make a pattern", "Draw figure 1. Blue squares stay. Orange squares are what gets added each time.", { dur:600, hands:true, sideKey:"make", side:() => makeCard() });
    add("grow", "Watch it grow", "The blue squares stay, and the orange ones come again and again.", { dur:3200, say:() => `${mineOk() ? "Yours" : "Here is one way to do it"}: ${[1, 2, 3, 4].map(n => vs(y(n))).join(", ")} squares.` });
    if(q.g !== "rule") add("rule", "Say its rule", `${xI} is the figure number, and ${yI} is how many squares.`, { ask:ruleA("Which rule is it?", m, b, { yes:`${b} at the start, and ${m} more each time.`, nm:x => `figure ${x}`, big:q.l !== "sweet", c1:"That uses figure 1 as the start." }), w:[LINE(ruleH(m, b, 1), { ans:true, gate:"rule" })] });
    add("stack", "Stack them up", "Every square goes into a column above its number.", { dur:4400, lin:true, say:`${B_(b)} at the start, and ${O(m)} more each time. The tops make the graph of ${ruleH(m, b, 1)}.`, w:q.g === "rule" ? [LINE(ruleH(m, b, 1), { ans:true })] : [] });
    add("why", "Two patterns", "Someone else made this one, for the same rule.", { ask:askD("They look different. What is the same?", [["How many are in every figure", Yes("so they have the same table, the same graph and the same rule.")], ["The shape", "Look at them. The shapes aren’t the same."], ["Nothing", `Count the squares in figure 1, then in figure 2.`]]) });
    add("live", "Explore", "Draw anything you like, and see how it grows.", liveD({}));
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const NEU = ["#dbe3ee", "#475569"], onS = (k, id, a, b) => IDX[id] == null ? 0 : (ST[IDX[id]] || {}).ask ? rv(k, id) : pg(k, id, a, b);
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hits = []; G.H1 = null; ({ st:pSt, nl:pSt, wh:pWh, ru:pRu, fa:pFa, bk:pBk, lo:pBk, tb:pTb, dn:pDn, tw:pTw, se:pSe, mk:pMk })[S.q.kind](sp, k, b); return sp; }
  const HD1 = ["Figure", "How many"], HDX = ["x", "y"], ui_ = (sp, k, x, y, h, o) => sp.push(txS(k, x, y, h, Object.assign({ cls:"ui", fs:Math.max(G.u * .92, 10.8), c:COL.muted, fix:true, own:true, z:3 }, o || {})));
  /* "figure 3" and how many, under a figure */
  function labR(sp, L, ns, val, o){ const u = G.u, op = o == null ? 1 : o; ns.forEach(n => { const z = val(n), p = L.lab[n]; if(!p || op <= 0) return; ui_(sp, "fl" + n, p[0], p[1] + u * 1.22, `figure ${n}`, { o:op * (z[2] == null ? 1 : z[2]) }); if(z[0] != null) sp.push(txS("fc" + n, p[0], p[1] + u * 2.5, String(z[0]), { fs:u * 1.22, c:z[1] || COL.ink, fix:true, own:true, o:op * (z[2] == null ? 1 : z[2]) })); }); }
  const boxQ = (x, y, w, h, t, fs, o) => `<g opacity="${(o == null ? 1 : o).toFixed(2)}"><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="10" fill="#fff" stroke="#db2777" stroke-width="1.6" stroke-dasharray="6 5"/>${t ? `<text x="${f1(x)}" y="${f1(y + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="mt" fill="#be185d">${t}</text>` : ""}</g>`;
  const stripH = b => b.h > 330 ? clamp(b.h * .17, 44, 86) : clamp(b.h * .15, 30, 44);
  const dimS = (sp, ks, o) => sp.forEach(s => { if(ks.includes(s.k)) s.o = (s.o == null ? 1 : s.o) * o; });

  /* ---------------- tab 1: the figures, their columns, and the tops of the columns ---------------- */
  function pSt(sp, k, b, own){
    const L1 = liveAt(k); if(L1) return pLive1(sp, b, L1); const R = S.R, u = G.u, id = R.id, bend = R.bend, all = G.card ? [1, 2, 3] : bend ? [1, 2, 3, 4] : [0, 1, 2, 3, 4], ns = R.ns, a = rv(k, "add");
    const q4 = pg(k, "four", 0, .7), f4 = (ST[IDX.four] || {}).ask ? rv(k, "four") : pg(k, "four", .35, 1), qz = bend ? 0 : pg(k, "zero", 0, .7), z = bend ? 0 : rv(k, "zero"), st = pg(k, "stack"), tp = rv(k, "tops");
    const LA = rowL(b, id, [1, 2, 3], { all }), L4 = rowL(b, id, [1, 2, 3, 4], { all, s:LA.s }), L5 = bend ? L4 : rowL(b, id, all, { all, s:LA.s }), L = mixRow(mixRow(LA, L4, ease(q4)), L5, ease(qz)), s = L.s, zc = bend ? seg(st, 0, .1) : seg(z, .45, .95);
    const col = n => w => { const c0 = w.b === n && n > 1 && (n < 4 || f4 > 0) ? mix2C(NEU, GRP.new, n < 4 ? a : 1) : NEU; return mix2C(c0, grpC(w.b), zc); };
    if(st <= 0){
      let h = ""; const g0 = f4 > 0 && f4 < 1; [1, 2, 3].forEach(n => { h += figG(id, n, L.at[n].x, L.at[n].y, s, col(n)); }); const P4 = L4.at[4] && (qz > 0 ? L.at[4] : L4.at[4]), u3 = u * 3;
      if(f4 >= 1) h += figG(id, 4, P4.x, P4.y, s, col(4)); else if(g0) h += moveG(id, 3, L.at[3], 4, P4, s, f4, w => col(w.b === 4 ? 4 : 0)(w)); if(q4 > 0 && f4 < .3) h += boxQ(P4.x, L.lab[4][1] - u3 / 2, u3, u3, "?", u * 1.5, q4 * (1 - f4 / .3));
      if(!bend && qz > 0){ const P0 = L5.at[0]; if(R.neg || !R.b){ if(z > 0) h += moveG(id, 1, L.at[1], 0, { x:P0.x, y:L.at[1].y }, s, z, w => w.b ? GRP.new : grpC(0)); if(z > .7){ const e = seg(z, .7, 1); h += `<rect x="${f1(P0.x - u * 1.5)}" y="${f1(L.lab[0][1] - u3)}" width="${f1(u3)}" height="${f1(u3)}" rx="10" fill="none" stroke="${COL.soft}" stroke-width="1.6" stroke-dasharray="5 5" opacity="${e.toFixed(2)}"/>`; } }
        else if(z >= 1) h += figG(id, 0, P0.x, P0.y, s, () => grpC(0)); else if(z > 0) h += moveG(id, 1, L.at[1], 0, P0, s, z, w => w.b ? GRP.new : grpC(0)); if(z < .3) h += boxQ(P0.x, L.lab[0][1] - u3 / 2, u3, u3, "?", u * 1.5, qz * (1 - z / .3)); }
      sp.push(rawS("figs", h, { z:1 })); const kn = [1, 2, 3].concat(q4 > 0 ? [4] : []).concat(qz > 0 ? [0] : []); labR(sp, L, kn, n => n === 4 ? [f4 > .8 ? R.c(4) : null, null, q4] : n === 0 ? [z > .8 ? vs(R.b) : null, COL.start, qz] : [a > .5 ? R.c(n) : null, null, 1]);
      if(a > .2 && k <= (IDX.zero == null ? IDX.stack - 1 : IDX.zero) && zc < 1) [2, 3].concat(f4 > .8 ? [4] : []).forEach(n => { const p = L.lab[n], q = L.lab[n - 1]; if(Math.abs(p[1] - q[1]) < 2) sp.push(txS("pl" + n, (p[0] + q[0]) / 2, p[1] + u * 2.4, `[o]+${R.c(n) - R.c(n - 1)}[/]`, { fs:u * 1.02, o:seg(a, .4, 1), fix:true, own:true })); }); return;
    }
    const F = colF(b, { n0:ns[0], n1:ns[ns.length - 1], top:R.c(ns[ns.length - 1]) * 1.05, y0:R.neg ? R.b - .2 : 0, heads:HD1, strip:stripH(b), tp:1.3 }), g = ease(seg(st, 0, .24)), SA = stripAt(F, id, ns, s), at = n => { const A = L.at[n], B = SA[n]; return A ? { x:lerp(A.x, B.x, g), y:lerp(A.y, B.y, g), s:lerp(s, B.s, g) } : B; }, tt = seg(st, .22, 1), ex = seg(st, .06, .24), v = n => n === 0 ? R.b : R.c(n);
    colAx(sp, F, { o:ex }); sp.push(rawS("figs", ns.map(n => { const f = figP(id, n), A = at(n); return f && f.n ? (L.at[n] ? figG(id, n, A.x, A.y, A.s, col(n)) : `<g opacity="${ex.toFixed(2)}">${figG(id, n, A.x, A.y, A.s, w => grpC(w.b))}</g>`) : ""; }).join(""), { z:1 }));
    labR(sp, L, all, n => [v(n), null, 1], 1 - seg(st, 0, .1)); stackS(sp, F, id, ns, at, tt); colsRow(sp, F, HD1, ns, v, n => { const j = ns.indexOf(n); return seg(tt, stackEnd(j, ns.length) - .06, stackEnd(j, ns.length)); }, ex);
    if(R.neg && tt > .1) ghostB(sp, F, 0, R.b, seg(tt, .1, .3)); if(tp > 0){ dimS(sp, ["stk"], 1 - .42 * tp); colArr(sp, F, v, ns[0], ns[ns.length - 1], seg(tp, 0, .5)); colTop(sp, F, v, ns[0], ns[ns.length - 1], seg(tp, .3, 1), { ext:!bend, curve:bend }); }
  }
  const colsRow = (sp, F, H, ns, v, on, op, o) => colRow(sp, F, H, n => ns.includes(n) ? [vs(n), vs(v(n)), n === 0 ? COL.start : COL.ink, on(n)] : null, Object.assign({ o:op }, o || {}));
  /* a start below zero: a place for blocks that aren't there */
  function ghostB(sp, F, n, b, o){ const y0 = F.Y(0), y1 = F.Y(b), w = F.w, x = F.X(n); sp.push(rawS("gh" + n, `<rect x="${f1(x - w / 2 + 1)}" y="${f1(y0 + 1)}" width="${f1(w - 2)}" height="${f1(Math.max(1, y1 - y0 - 2))}" rx="2" fill="#eff6ff" stroke="${COL.start}" stroke-width="1.4" stroke-dasharray="4 3"/>`, { z:1, o })); }

  const wideB = b => b.w > b.h * 1.12;
  const splitB = (b, f) => wideB(b) ? [{ x:b.x, y:b.y, w:b.w * f - G.u * .6, h:b.h }, { x:b.x + b.w * f, y:b.y, w:b.w * (1 - f), h:b.h }] : [{ x:b.x, y:b.y + b.h * .36, w:b.w, h:b.h * .64 }, { x:b.x, y:b.y, w:b.w, h:b.h * .35 }];
  /* one figure, as big as its room allows, with its name under it */
  function oneFig(sp, key, id, n, A, o){
    o = o || {}; const u = G.u, f = VPL.sizeOf(PATS[id], n) <= 260 ? figP(id, n) : null, op = o.o == null ? 1 : o.o, h = A.h - u * 1.9, cx = A.x + A.w / 2, cy = A.y + h / 2; if(op <= 0) return;
    const nmY = yy => { if(o.name !== false) ui_(sp, key + "n", cx, yy, o.name || `figure ${vs(n)}`, { o:op, fs:u * 1.02 }); }; if(f && !f.n || n === 0 && !f){ ui_(sp, key + "e", cx, cy, f ? "nothing at all" : "it can’t be drawn", { o:op }); nmY(cy + u * 2); return; }
    const s = f ? Math.min(A.w * .94 / f.box.w, h * .96 / f.box.h, unitCap(id) * 1.1) : 0; if(!f || s < 5){ sp.push(rawS(key, boxQ(cx, cy, Math.min(A.w * .8, u * 11), Math.min(h * .7, u * 5), "", u, op), { z:1 })); ui_(sp, key + "e", cx, cy + u * .3, "too big to draw", { o:op }); nmY(cy + Math.min(h * .7, u * 5) / 2 + u * 1.5); return; }
    nmY(cy + f.box.h * s / 2 + u * 1.5); sp.push(rawS(key, figG(id, n, cx, cy, s, o.col || (w => grpC(w.b))), { z:1, o:op }));
  }
  function pLive1(sp, b, L){
    const id = L.id, bend = !!PATS[id].nonlinear, [A, B] = splitB(b, .6), n0 = cntP(id, 0) == null && bend ? 1 : 0, neg = !bend && bP(id) < 0, v = n => n === 0 && !bend ? bP(id) : cntP(id, n), F = colF(A, { n0, n1:8, top:v(8) * 1.05, y0:neg ? bP(id) - .2 : 0, heads:HD1, tp:1.2 }), ns = []; for(let n = n0; n <= 8; n++) ns.push(n);
    colAx(sp, F); const lt = n => lotsOf({ C:j => cntP(id, j) }, n); sp.push(rawS("stk", ns.map(n => colB(F, n, lt(n), { o:n === L.n ? 1 : .3 })).join(""), { z:1 })); if(neg) ghostB(sp, F, 0, bP(id), L.n === 0 ? 1 : .4);
    colRow(sp, F, HD1, n => ns.includes(n) ? [vs(n), vs(v(n)), n === 0 ? COL.start : COL.ink, n === L.n ? 1 : .55, n === L.n ? "#dbeafe" : "", n === L.n ? 1 : .7] : null); if(L.tp){ colTop(sp, F, v, n0, 8, 1, { curve:bend, ext:!bend }); } oneFig(sp, "one", id, L.n, B); G.H1 = { F, tap:"n", n0 };
  }
  function pWh(sp, k, b){
    const L1 = liveAt(k); if(L1) return pLive1(sp, b, L1); const q = S.q, R = S.R, id = R.id, ns = R.ns, z = rv(k, "zero"), a = rv(k, "add"), p = rv(k, "pic"), v = n => R.c(n), o = st => ({ n0:0, n1:4, top:R.c(4) * 1.07, heads:HD1, strip:st, tp:1.2 }), F = mixCF(colF(b, o(0)), colF(b, o(stripH(b))), p);
    colAx(sp, F, { minor:1 }); const c = q.v ? j => mix2C(["#ddd6fe", "#6d28d9"], grpC(j), a) : null, op = q.v === 2 ? a : 1; if(op > 0) sp.push(rawS("stk", ns.map(n => colB(F, n, lotsOf(R, n), { col:c || undefined })).join(""), { z:1, o:op })); if(q.v === 2) colTop(sp, F, v, 0, 4, 1, { c:COL.ink, line:false });
    colRow(sp, F, HD1, n => [vs(n), n === 0 ? z > .5 ? vs(v(0)) : "?" : a > .5 ? vs(v(n)) : "", n === 0 ? COL.start : COL.ink]); if(a > 0) colArr(sp, F, v, 0, 4, a); if(p > 0) stripS(sp, F, id, ns, w => grpC(w.b), seg(p, .4, 1));
  }

  /* ---------------- tab 2: the figure, and its column in lots ---------------- */
  const brS = (x, y0, y1, d, c, w) => `<path d="M${f1(x)} ${f1(y0)}h${f1(d)}V${f1(y1)}h${f1(-d)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* o = { m, b, n (a number, or "x"), w, cx, un (px for one), ls the start's words, ll the lots' words, tot the words on top, cap the words under it, lb how much of the brackets, plain } */
  function lotS(sp, key, A, o){
    const u = G.u, { m, b, n } = o, big = n === "x" || n > 12, w = o.w || clamp(A.w * .24, 28, 76), cx = A.x + A.w * (o.cx || .3), y0 = A.y + A.h - u * 1.9, H = A.h - u * 3.6, op = o.o == null ? 1 : o.o, P = []; if(op <= .003) return null; let y = y0, h = "";
    const add = (hh, c, j, t) => { P.push([y - hh, y, j]); h += `<rect x="${f1(cx - w / 2)}" y="${f1(y - hh)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(Math.min(4, hh / 3))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.3"/>`; if(t && hh * .62 >= 10.6) h += `<text x="${f1(cx)}" y="${f1(y - hh / 2 + Math.min(Math.max(u * .95, 10.8), hh * .62) * .35)}" font-size="${f1(Math.min(Math.max(u * .95, 10.8), hh * .62))}" text-anchor="middle" class="mt" fill="#fff" stroke="none" style="paint-order:stroke;stroke:${c[1]};stroke-width:3px;stroke-linejoin:round">${t}</text>`; y -= hh; }, neu = o.plain, C = j => neu ? ["#ddd6fe", "#6d28d9"] : grpC(j);
    if(!big){ const un = o.un || Math.min(H / Math.max(1, b + m * n), u * 1.7), f = Math.floor(n + 1e-6); if(b) add(b * un, C(0), 0, neu ? "" : vs(b)); for(let j = 1; j <= f; j++) add(m * un, C(j), j, neu ? "" : vs(m)); if(n - f > 1e-3) add(m * un * (n - f), C(f + 1), f + 1, ""); }
    else { const e = H * .125; if(b) add(e, C(0), 0, neu ? "" : vs(b)); for(let j = 1; j <= 3; j++) add(e, C(j), j, neu ? "" : vs(m)); const g = H * .2; h += [.25, .5, .75].map(t => `<circle cx="${f1(cx)}" cy="${f1(y - g * t)}" r="${f1(Math.max(1.8, u * .16))}" fill="${COL.step}"/>`).join(""); y -= g; add(e, C(4), 4, neu ? "" : vs(m)); }
    const yS = b ? P[0][0] : y0, bx = cx + w / 2 + u * .5, lb = o.lb == null ? 1 : o.lb; let br = ""; if(lb > 0){ if(b && o.ls) br += brS(bx, y0 - 1, yS + 2, u * .4, COL.start, 2); if(o.ll && n) br += brS(bx, yS - 2, y + 1, u * .4, COL.step, 2); }
    sp.push(rawS(key, h, { z:1, o:op })); if(br) sp.push(rawS(key + "b", br, { z:2, o:op * lb })); const L = (kk, yy, t, c, fs) => sp.push(txS(key + kk, bx + u * .75, yy + u * .34, t, { a:"start", fs:fs || u * 1.08, c, o:op * lb, fix:true, own:true, z:3 }));
    if(b && o.ls) L("s", (y0 + yS) / 2, o.ls, COL.start); if(o.ll && n) L("l", (yS + y) / 2, o.ll, COL.step); if(o.tot != null) sp.push(txS(key + "t", cx, y - u * .55, String(o.tot), { fs:u * 1.3, fix:true, own:true, o:op, c:o.tc || COL.ink })); if(o.cap) ui_(sp, key + "c", cx, A.y + A.h - u * .45, o.cap, { o:op }); return { y, y0, yS, cx, w, bx, P };
  }
  const halves = b => [{ x:b.x, y:b.y, w:b.w * .52, h:b.h }, { x:b.x + b.w * .52, y:b.y, w:b.w * .48, h:b.h }];
  const lotW = (n, m) => `${n === "x" ? "~x~" : vs(n)} ${n === 1 ? "lot" : "lots"} of ${vs(m)}`;
  function pRu(sp, k, b){
    const L2 = liveAt(k); if(L2) return pLive2(sp, b, L2); const q = S.q, R = S.R, { id, m, b:B } = R, w = rv(k, "words"), sb = pg(k, "sub", 0, .6), sr = rv(k, "sub"), fs_ = pg(k, "far", 0, .6), fr = rv(k, "far"), es = pg(k, "eq", 0, .6), er = rv(k, "eq"), ts = pg(k, "test", 0, .6), [A, C] = halves(b), r1 = Math.max(1 - seg(sb, 0, .45), seg(ts, .5, 1));
    if(r1 > 0){ const L = rowL(b, id, [1, 2, 3]), t = ts > .5; sp.push(rawS("figs", [1, 2, 3].map(n => figG(id, n, L.at[n].x, L.at[n].y, L.s, z => mix2C(NEU, grpC(z.b), t ? 1 : w))).join(""), { z:1, o:r1 })); labR(sp, L, [1, 2, 3], n => [t ? `${R.c(n)} ✓` : w > .5 ? R.c(n) : null, t ? COL.ans : null, 1], r1); }
    const o4 = Math.min(seg(sb, .45, 1), 1 - seg(fs_, 0, .5)), oF = Math.min(seg(fs_, .5, 1), 1 - seg(es, 0, .5)), oX = Math.min(seg(es, .5, 1), 1 - seg(ts, 0, .5)), P = (n, o, key, lb, tot, tc) => { if(o > 0) lotS(sp, key, C, { m, b:B, n, o, lb, tot, tc, ls:vs(B), ll:lotW(n, m), cap:`figure ${n === "x" ? "x" : vs(n)}` }); };
    if(o4 > 0){ oneFig(sp, "f4", id, 4, A, { o:o4 }); P(4, o4, "c4", sr, sr > .5 ? lin(m, B, 4) : "?", sr > .5 ? COL.ink : COL.unk); } if(oF > 0){ oneFig(sp, "ff", id, q.f, A, { o:oF }); P(q.f, oF, "cf", 1, fr > .5 ? vs(lin(m, B, q.f)) : "?", fr > .5 ? COL.ink : COL.unk); }
    if(oX > 0){ const u = G.u; sp.push(rawS("fx", boxQ(A.x + A.w / 2, A.y + A.h * .44, Math.min(A.w * .8, u * 10), Math.min(A.h * .6, u * 8), "", u, oX), { z:1 })); ui_(sp, "fxa", A.x + A.w / 2, A.y + A.h * .44 - u * .3, "figure", { o:oX, fs:u * 1.2 }); sp.push(txS("fxb", A.x + A.w / 2, A.y + A.h * .44 + u * 1.7, "~x~", { fs:u * 2, o:oX, fix:true, own:true })); P("x", oX, "cx", 1, "~y~", COL.ans); }
  }
  /* two of figure n on top of each other, and figure 2n beside them */
  function pFa(sp, k, b){
    const L2 = liveAt(k); if(L2) return pLive2(sp, b, L2); const q = S.q, R = S.R, u = G.u, { id, m, b:B } = R, n = q.n, a = lin(m, B, n), t2 = pg(k, "two", 0, .85), r2 = rv(k, "two"), vl = rv(k, "val"), gu = rv(k, "gu"), [A, C] = [{ x:b.x, y:b.y, w:b.w * .4, h:b.h }, { x:b.x + b.w * .4, y:b.y, w:b.w * .6, h:b.h }], w = clamp(C.w * .2, 30, 74), y0 = C.y + C.h - u * 1.9, H = C.h - u * 3.8, un = H / (2 * a), X1 = C.x + C.w * .2, X2 = C.x + C.w * .72;
    oneFig(sp, "fn", id, n, A); const bar = (x, y, hh, c, t) => `<rect x="${f1(x - w / 2)}" y="${f1(y - hh)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(Math.min(4, hh / 3))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.3"/>`, many = n > 12, lotsB = (x, y, N_) => { if(!many) return [...Array(N_).keys()].map(j => bar(x, y - j * m * un, m * un, grpC(j + 1))).join(""); return bar(x, y, N_ * m * un, grpC(1)); };
    const hB = B * un, hL = n * m * un, y1 = y0, dr = ease(vl); let h = bar(X1, y1, hB, grpC(0)) + lotsB(X1, y1 - hB, n); const e2 = ease(t2), xb = lerp(A.x + A.w * .5, X1, e2), yb = lerp(y0 - H * .1, y0 - hB - hL, e2);
    if(t2 > 0){ const ex = X1 + dr * (w * 1.05), op = seg(t2, 0, .3); h += `<g opacity="${(op * (1 - .55 * dr)).toFixed(2)}">${bar(t2 < 1 ? xb : ex, yb + 0, hB, grpC(0))}</g><g opacity="${op.toFixed(2)}">${lotsB(xb, yb - hB * (1 - dr), n)}</g>`; if(r2 > 0 && vl < 1) h += `<rect x="${f1(ex - w / 2 - 4)}" y="${f1(yb - hB - 4)}" width="${f1(w + 8)}" height="${f1(hB + 8)}" rx="8" fill="none" stroke="#db2777" stroke-width="3" opacity="${(r2 * (1 - dr)).toFixed(2)}"/>`; }
    if(vl > 0) h += `<g opacity="${seg(vl, .4, 1).toFixed(2)}">${bar(X2, y0, hB, grpC(0))}${lotsB(X2, y0 - hB, 2 * n)}</g>`; sp.push(rawS("cols", h, { z:1 }));
    const top = vl > .5 ? y0 - hB - 2 * hL : t2 >= 1 ? y0 - 2 * hB - 2 * hL : y0 - hB - hL, T = (key, x, y, t, c, o) => sp.push(txS(key, x, y - u * .5, String(t), { fs:u * 1.3, fix:true, own:true, c, o:o == null ? 1 : o })); if(t2 <= 0 || t2 >= 1) T("t1", X1, top, vl > .5 ? 2 * a - B : t2 >= 1 ? 2 * a : a, COL.ink); ui_(sp, "cp1", X1, C.y + C.h - u * .45, vl > .5 ? "less one start" : t2 > .5 ? `two of figure ${n}` : `figure ${n}`); if(vl > 0){ T("t2", X2, y0 - hB - 2 * hL, vs(lin(m, B, 2 * n)), COL.ans, seg(vl, .5, 1)); ui_(sp, "cp2", X2, C.y + C.h - u * .45, `figure ${2 * n}`, { o:seg(vl, .4, 1) }); } else if(t2 <= 0 && gu >= 0){ sp.push(rawS("qb", boxQ(X2, y0 - H * .42, w * 1.1, H * .8, "?", u * 1.8), { z:1 })); ui_(sp, "cp2", X2, C.y + C.h - u * .45, `figure ${2 * n}`); }
    if(r2 > 0 && vl <= 0) sp.push(txS("st2", X1 + w / 2 + u * .8, yb - hB / 2 + u * .35, `[b]${vs(B)}[/] [m]again[/]`, { a:"start", fs:u, o:r2, fix:true, own:true }));
  }
  /* from how many there are, back to the figure: the start comes off, and the rest goes into lots */
  function pBk(sp, k, b){
    const L2 = liveAt(k); if(L2) return pLive2(sp, b, L2); const q = S.q, R = S.R, u = G.u, { id, m, b:B, n, left } = R, of = rv(k, "off"), sh = rv(k, "sh"), r = q.y - B, [A, C] = halves(b), w = clamp(C.w * .24, 28, 76), cx = C.x + C.w * .3, y0 = C.y + C.h - u * 1.9, H = C.h - u * 3.8, hS = H * .13, hR = H * .8, hX = left ? H * .08 : 0, bar = (x, y, hh, c, d) => `<rect x="${f1(x - w / 2)}" y="${f1(y - hh)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(Math.min(4, hh / 3))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.4"${d || ""}/>`, PU_ = ["#ddd6fe", "#6d28d9"];
    let h = ""; const dy = of * u * .5, c0 = mix2C(PU_, grpC(0), of), yR = y0 - hS - dy; h += bar(cx, y0, hS, c0); if(sh < 1) h += `<g opacity="${(1 - sh).toFixed(2)}">${bar(cx, yR, hR, PU_)}</g>`;
    if(sh > 0){ const hh = hR - hX, few = n <= 12, e = few ? hh / n : hh * .16; let g = ""; if(few) for(let j = 0; j < n; j++) g += bar(cx, yR - j * e, e, grpC(j + 1)); else { for(let j = 0; j < 3; j++) g += bar(cx, yR - j * e, e, grpC(j + 1)); g += [.25, .5, .75].map(t => `<circle cx="${f1(cx)}" cy="${f1(yR - 3 * e - (hh - 4 * e) * t)}" r="${f1(Math.max(1.8, u * .16))}" fill="${COL.step}"/>`).join("") + bar(cx, yR - hh + e, e, grpC(4)); } if(hX) g += bar(cx, yR - hh - u * .3, hX, ["#fce7f3", "#db2777"], ` stroke-dasharray="5 4"`); h += `<g opacity="${sh.toFixed(2)}">${g}</g>`; }
    const bx = cx + w / 2 + u * .5; let br = ""; if(of > 0) br += `<g opacity="${of.toFixed(2)}">${brS(bx, y0 - 1, y0 - hS + 1, u * .4, COL.start, 2)}${brS(bx, yR - 1, yR - hR + hX + 1, u * .4, sh > .5 ? COL.step : "#6d28d9", 2)}</g>`; sp.push(rawS("cols", h, { z:1 }), rawS("br", br, { z:2 }));
    const L = (key, y, t, c, o) => sp.push(txS(key, bx + u * .75, y + u * .34, t, { a:"start", fs:u * 1.08, c, o, fix:true, own:true })); L("ls", y0 - hS / 2, vs(B), COL.start, of); L("lr", yR - (hR - hX) / 2, sh > .5 ? lotW(n, m) : vs(r), sh > .5 ? COL.step : "#6d28d9", of); if(left && sh > .5) L("lx", yR - hR + hX / 2 - u * .3, `${left} left over`, COL.unk, seg(sh, .5, 1));
    sp.push(txS("tt", cx, y0 - hS - hR - dy - (left ? u * .3 : 0) - u * .6, vs(q.y), { fs:u * 1.3, fix:true, own:true })); if(sh > .5) oneFig(sp, "fn", id, n, A, { o:seg(sh, .5, 1) }); else { oneFig(sp, "f3", id, 3, A, { o:.9 * (1 - 2 * sh), col:() => NEU }); }
  }
  function pLive2(sp, b, L){
    const R = S.R, { m, b:B, id } = R, [A, C] = halves(b), n = L.n; oneFig(sp, "one", id, n, A); lotS(sp, "co", C, { m, b:B, n, ls:vs(B), ll:n ? lotW(n, m) : "", tot:vs(lin(m, B, n)), tc:COL.ans, cap:`figure ${vs(n)}` });
  }

  /* ---------------- tab 3 ---------------- */
  const clipL = (L, t) => { const T = L.reduce((a, z) => z[2] < 0 ? a : Math.max(a, z[1]), 0) * t, out = []; L.forEach(z => { if(z[2] < 0){ if(t >= 1) out.push(z); } else if(z[0] < T) out.push([z[0], Math.min(z[1], T), z[2]]); }); return out; };
  /* little arrows over the table: from one number to the next */
  function arcs(sp, F, y, L, o){ const u = G.u; let h = ""; L.forEach(([a, c, t, col], i) => { const x0 = F.X(a), x1 = F.X(c), d = x1 > x0 ? 1 : -1, w = Math.abs(x1 - x0), hh = Math.min(u * 2.1, w * .42), xe = x1 - d * 3; h += `<path d="M${f1(x0 + d * 3)} ${f1(y)}Q${f1((x0 + x1) / 2)} ${f1(y - hh * 2)} ${f1(xe)} ${f1(y - 1)}" fill="none" stroke="${col}" stroke-width="2"/><path d="M${f1(xe + d * 1)} ${f1(y + 1)}l${f1(-d * u * .52)} ${f1(-u * .16)}l${f1(d * u * .2)} ${f1(-u * .44)}z" fill="${col}"/>`; sp.push(txS("ar" + (o.id || "") + i, (x0 + x1) / 2, y - hh - u * .3, t, { fs:u * 1.02, c:col, fix:true, own:true, o:o.o })); }); sp.push(rawS("arc" + (o.id || ""), h, { z:2, o:o.o })); }
  function pTb(sp, k, b){
    const L3 = liveAt(k); if(L3) return pLive3(sp, b, L3); const q = S.q, R = S.R, u = G.u, { m, b:B, hi } = R, X = q.x, y = R.y, sr = rv(k, "stp"), zs = pg(k, "zero", 0, .5), z = rv(k, "zero"), cs = pg(k, "cols"), F = colF(b, { n0:0, n1:hi, top:R.top, y0:B < 0 ? B - .3 : 0, heads:HDX, tp:1.2, cap:112 }), tg = ease(seg(cs, 0, .32)), has0 = X[0] === 0, g = seg(cs, .28, 1), ty = lerp(b.y + b.h * .5 - F.rh * 1.2, F.ty, tg), fs = lerp(F.fs * 1.22, F.fs, tg), sg = t => (t < 0 ? MINUS : "+") + vs(Math.abs(t));
    if(g > 0){ colAx(sp, F, { o:seg(g, 0, .2) }); let h = ""; for(let n = 0; n <= hi; n++){ const e = seg(g, .1 + n / (hi + 1) * .5, .1 + n / (hi + 1) * .5 + .3); if(e > 0) h += colB(F, n, clipL(lotsOf(R, n), ease(e))); } sp.push(rawS("stk", h, { z:1, o:1 - .3 * seg(g, .9, 1) })); if(B < 0) ghostB(sp, F, 0, B, seg(g, .1, .3)); colTop(sp, F, y, 0, hi, seg(g, .75, 1), { ext:true }); }
    const all = seg(cs, .1, .3); colRow(sp, F, HDX, n => { const i = X.indexOf(n), gv = i >= 0; if(n === 0 && !has0) return zs > 0 || cs > 0 ? ["0", z > .5 ? vs(B) : "?", z > .5 ? COL.start : COL.unk, zs, "", zs] : null; if(!gv) return cs > 0 ? [vs(n), vs(y(n)), COL.muted, all, "", all] : null; return [vs(n), vs(y(n)), n === 0 && z > .5 ? COL.start : COL.ink]; }, { y:ty, fs });
    const ao = 1 - seg(cs, 0, .2); if(ao > 0){ const L = [], yy = ty - u * .3, c = sr > .5 ? COL.step : COL.unk; if(R.gap && sr > .5){ for(let n = X[0]; n < hi; n++) L.push([n, n + 1, sg(m), c]); } else X.forEach((x, i) => { if(i) L.push([X[i - 1], x, sr > .5 ? sg(y(x) - y(X[i - 1])) : R.gap ? sg(y(x) - y(X[i - 1])) : "?", c]); }); arcs(sp, F, yy, L, { o:ao }); if(z > .1 && !has0){ const K = []; for(let n = X[0]; n > 0; n--) K.push([n, n - 1, sg(-m), "#6d28d9"]); arcs(sp, F, yy, K, { o:ao * z, id:"b" }); } }
  }
  function pDn(sp, k, b){
    const L3 = liveAt(k); if(L3) return pLive3(sp, b, L3); const q = S.q, R = S.R, u = G.u, { s, m } = q, K = R.k, y = R.y, t2 = rv(k, "two"), ts = rv(k, "stop"), er = rv(k, "eq"), ps = pg(k, "past", 0, .6), F = mixCF(colF(b, { n0:0, n1:K, top:s * 1.04, heads:HDX, tp:1.2, cap:112 }), colF(b, { n0:0, n1:K + 1, top:s * 1.04, y0:y(K + 1) - .4, heads:HDX, tp:1.2, cap:112 }), ease(ps)), at = n => n === 0 ? 1 : n <= 2 ? seg(t2, (n - 1) * .45, (n - 1) * .45 + .5) : seg(ts, (n - 3) / Math.max(1, K - 2) * .7, (n - 3) / Math.max(1, K - 2) * .7 + .3);
    colAx(sp, F); let h = ""; for(let n = 0; n <= K; n++){ const e = at(n); if(e <= 0) continue; if(e >= 1){ h += colB(F, n, lotsOf(R, n)); continue; } const g = ease(seg(e, 0, .5)), x = lerp(F.X(n - 1), F.X(n), g), f = seg(e, .5, 1), L = lotsOf(R, n - 1); h += colB(F, n, L, { x }); if(f > 0){ const y0 = F.Y(y(n)), y1 = F.Y(y(n - 1)); h += `<rect x="${f1(x - F.w / 2)}" y="${f1(y1)}" width="${f1(F.w)}" height="${f1(y0 - y1)}" fill="#fb923c" stroke="#9a3412" stroke-width="1.2" opacity="${(1 - .3 * f).toFixed(2)}" transform="translate(${f1(f * F.sl * .3)} ${f1(-f * u * 1.2)})"/>`; } }
    sp.push(rawS("stk", h, { z:1, o:1 - .25 * er })); colRow(sp, F, HDX, n => n > K ? [vs(n), vs(y(n)), COL.unk, ps, "", ps] : [vs(n), at(n) > .6 ? vs(y(n)) : "", n === 0 ? COL.start : COL.ink]); if(ps > 0) ghostN(sp, F, K + 1, y(K + 1), ps); if(er > 0) colTop(sp, F, y, 0, K, er, { ext:ps <= 0 });
    if(k === 0 || t2 <= 0) sp.push(txS("bk", F.X(0) + F.w / 2 + u * .7, F.Y(s / 2) + u * .3, `${s} blocks`, { a:"start", cls:"ui", fs:u * 1.05, c:COL.start, fix:true, own:true }));
  }
  function ghostN(sp, F, n, v, o){ const y0 = F.Y(0), y1 = F.Y(v), x = F.X(n), w = F.w; if(Math.abs(y1 - y0) > 2) sp.push(rawS("gn", `<rect x="${f1(x - w / 2)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(y1 - y0)}" rx="2" fill="#fdf2f8" stroke="#db2777" stroke-width="1.5" stroke-dasharray="4 3"/>`, { z:1, o })); else sp.push(dotS("gn", [x, y0], COL.unk, G.u * .3, { o })); }
  /* one list, with 1 under its first number, and then with 0 */
  function pTw(sp, k, b){
    const L3 = liveAt(k); if(L3) return pLiveT(sp, b, L3); const q = S.q, R = S.R, u = G.u, { m, b:B, f } = R, z = rv(k, "pz"), sl = ease(pg(k, "sl", .1, .85)), y = R.y, F = colF(b, { n0:0, n1:4, top:y(4) * 1.05, y0:B < 0 ? B - .3 : 0, heads:HDX, tp:2.5, cap:120 }), w = rv(k, "why"), X = n => F.X(n) - sl * F.sl; let h = "";
    colAx(sp, F); for(let n = 0; n <= 4; n++){ const o = n === 0 ? z * (1 - seg(sl, 0, .5)) : 1; if(o <= 0) continue; h += sl >= 1 ? colB(F, n, lotsOf({ m, b:f }, n - 1), { x:X(n), o }) : colB(F, n, lotsOf(R, n), { x:X(n), o, col:j => j === 1 ? mix2C(grpC(1), grpC(0), sl) : j > 1 ? mix2C(grpC(j), grpC(j - 1), sl) : grpC(j) }); }
    sp.push(rawS("stk", h, { z:1, o:1 - .45 * w })); if(B < 0 && z > 0 && sl < .5) ghostB(sp, F, 0, B, z * (1 - 2 * sl)); const rh = F.rh; colRow(sp, F, HDX, n => [vs(n), "", COL.ink]); let t = ""; for(let n = 0; n <= 4; n++){ const o = n === 0 ? pg(k, "pz", 0, .5) * (1 - seg(sl, 0, .4)) : 1; if(o > 0) t += `<text x="${f1(X(n))}" y="${f1(F.ty + rh * 1.5 + F.fs * .34)}" font-size="${f1(F.fs)}" text-anchor="middle" class="mt" fill="${n === 0 ? z > .5 ? COL.start : COL.unk : n === 1 ? mixC(COL.ink, COL.start, sl) : COL.ink}" opacity="${o.toFixed(2)}">${n === 0 && z <= .5 ? "?" : vs(y(n))}</text>`; } sp.push(rawS("ys", t, { z:2 }));
    const [nm, say] = TWC[q.c]; ui_(sp, "cpA", F.x, F.y - u * 1.15, `the pattern: figure 1 has ${f}`, { a:"start", c:COL.line, fs:u * 1.02, o:1 - seg(sl, .3, .6) }); if(sl > .3) ui_(sp, "cpB", F.x, F.y - u * 1.15, say(f, m), { a:"start", c:COL.line, fs:u * 1.02, o:seg(sl, .5, .9) });
    if(w > 0){ colTop(sp, F, y, 0, 4, w, { id:"p" }); colTop(sp, F, n => y(n + 1), 0, 3, w, { id:"c", c:COL.times }); ui_(sp, "wp", F.X(4) + F.w * .2, F.Y(y(4)) + u * 2.6, "the pattern", { a:"middle", c:COL.ans, o:w }); ui_(sp, "wc", F.X(3) - F.w * .1, F.Y(y(4)) - u * .75, nm.toLowerCase(), { a:"end", c:COL.times, o:w }); }
  }
  /* change the start and the step.  L = { m, b, top, y0 } */
  const V3 = L => n => lin(L.m, L.b, n);
  function hx3(L){ const v = V3(L); for(const n of [4, 3, 2, 1]) if(v(n) >= Math.max(0, L.y0) && v(n) <= L.top * .97) return n; return 1; }
  const fit3 = L => { const v = V3(L), hi = Math.max(L.b, v(8), 10), lo = Math.min(0, L.b); return { top:niceUp(hi) * 1.04, y0:lo < 0 ? lo - .3 : 0 }; };
  function pLive3(sp, b, L){
    const F = colF(b, { n0:0, n1:8, top:L.top, y0:L.y0, heads:HDX, tp:1.3 }), v = V3(L), R3 = { m:L.m, b:L.b }; colAx(sp, F); let h = ""; for(let n = 0; n <= 8; n++) if(v(n) >= 0) h += colB(F, n, lotsOf(R3, n).map(z => [z[0], Math.min(z[1], L.top), z[2]])); sp.push(rawS("stk", h, { z:1, o:L.tp ? .55 : 1 })); if(L.b < 0) ghostB(sp, F, 0, L.b, 1);
    colRow(sp, F, HDX, n => [vs(n), vs(v(n)), n === 0 ? COL.start : v(n) < 0 ? COL.soft : COL.ink]); if(L.tp) colTop(sp, F, v, 0, 8, 1, { ext:true }); const n = hx3(L), P0 = [F.X(0), F.Y(L.b)], P1 = [F.X(n), clamp(F.Y(v(n)), F.y, F.B)]; sp.push(hdlS("h0", P0, COL.start), hdlS("h1", P1, COL.step)); G.H1 = { F, P0, P1, n };
  }
  /* slide the list along.  L = { p the place of its first number } */
  function pLiveT(sp, b, L){
    const R = S.R, { m, f } = R, p = L.p, bb = f - m * L.p, F = colF(b, { n0:0, n1:7, top:(f + 3 * m) * 1.06, y0:f - 4 * m < 0 ? f - 4 * m - .4 : 0, heads:HDX, tp:1.3 }), v = n => lin(m, bb, n), pi = Math.round(p); colAx(sp, F); let h = ""; for(let i = 0; i < 4; i++) h += colB(F, 0, lotsOf({ m, b:f }, i), { x:F.X(p + i), col:() => i ? ["#c4b5fd", "#5b21b6"] : ["#a78bfa", "#5b21b6"] }); for(let n = 0; n < pi && Math.abs(p - pi) < .01; n++) if(v(n) > 0) h += colB(F, n, [[0, v(n), 0]], { o:.5, col:() => n ? NEU : grpC(0) }); sp.push(rawS("stk", h, { z:1 })); if(bb < 0 && Math.abs(p - pi) < .01) ghostB(sp, F, 0, bb, .8);
    const still = Math.abs(p - pi) < .01; colRow(sp, F, HDX, n => [vs(n), still ? n >= pi && n < pi + 4 ? vs(v(n)) : n < pi ? vs(v(n)) : "" : "", n === 0 ? COL.start : n < pi ? COL.muted : "#5b21b6"]); if(L.tp && still) colTop(sp, F, v, 0, Math.min(7, pi + 3), 1, { ext:true }); sp.push(hdlS("h0", [F.X(p), F.Y(f)], "#6d28d9")); G.H1 = { F, tap:"p", P0:[F.X(p), F.Y(f)] };
  }

  /* ---------------- tab 4: doors ---------------- */
  function pSe(sp, k, b){
    const Lv = liveAt(k); if(Lv) return pLive3(sp, b, Lv); const q = S.q, R = S.R, u = G.u, P = isS(k, "play") && !G.card ? needLive() : null, h1 = rv(k, "how"), n2 = IDX.nd != null ? rv(k, "nd") : 1, past = k > (IDX.play || 0), F = colF(b, { n0:0, n1:R.N, top:R.top, y0:R.b < 0 ? R.b - .5 : 0, heads:HDX, tp:1.2 }), y = R.y, won = P && P.won, open = n => P ? won || P.open.includes(n) : !past ? false : n === 0 ? h1 > .5 : k > IDX.how && (IDX.nd == null || n2 > .5) || R.open.slice(0, 2).includes(n), lock = n => q.no.includes(n); let h = "", d = "";
    colAx(sp, F); const full = won || past && k > IDX.how && (IDX.nd == null || n2 > .5); for(let n = 0; n <= R.N; n++){ if(open(n)){ if(y(n) > 0) h += full ? colB(F, n, lotsOf(R, n)) : colB(F, n, [[0, y(n), 0]], { col:() => n === 0 && past ? grpC(0) : ["#c4b5fd", "#5b21b6"] }); continue; } /* one plain column until the rule is found: its lots would give it away */ d += doorG(F.X(n), F.Y(0), Math.min(F.sl * .72, u * 3.4), lock(n)); }
    sp.push(rawS("stk", h, { z:1 }), rawS("door", d, { z:2 })); if(R.b < 0 && open(0)) ghostB(sp, F, 0, R.b, 1); colRow(sp, F, HDX, n => [vs(n), open(n) ? vs(y(n)) : "", n === 0 ? COL.start : COL.ink, 1, P && P.last === n && !won ? "#ede9fe" : ""]); if(full) colTop(sp, F, y, 0, R.N, 1, { ext:true });
    if(P && !won && P.show){ const g = n => lin(P.m, P.b, n); let r = ""; for(let n = 0; n <= R.N; n++){ const v = g(n); if(v >= F.y0 && v <= F.top) r += `<circle cx="${f1(F.X(n))}" cy="${f1(F.Y(v))}" r="${f1(clamp(u * .36, 4.5, 9))}" fill="#fff" fill-opacity=".85" stroke="#be185d" stroke-width="2.4"/>`; } sp.push(rawS("gs", r, { z:3 })); } if(P && !won) G.H1 = { F, tap:"door" };
  }
  function doorG(x, y, w, lk){ const h = w * 1.42, x0 = x - w / 2, y0 = y - h; return `<g><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(w * .14)}" fill="${lk ? "#e2e8f0" : "#a16207"}" stroke="${lk ? "#94a3b8" : "#713f12"}" stroke-width="1.6"/>${lk ? `<g stroke="#64748b" fill="none" stroke-width="${f1(w * .07)}"><path d="M${f1(x - w * .13)} ${f1(y0 + h * .46)}v${f1(-h * .1)}a${f1(w * .13)} ${f1(w * .13)} 0 0 1 ${f1(w * .26)} 0v${f1(h * .1)}"/></g><rect x="${f1(x - w * .2)}" y="${f1(y0 + h * .46)}" width="${f1(w * .4)}" height="${f1(h * .23)}" rx="${f1(w * .05)}" fill="#64748b"/>` : `<rect x="${f1(x0 + w * .16)}" y="${f1(y0 + h * .1)}" width="${f1(w * .68)}" height="${f1(h * .33)}" rx="3" fill="#ca8a04"/><rect x="${f1(x0 + w * .16)}" y="${f1(y0 + h * .53)}" width="${f1(w * .68)}" height="${f1(h * .35)}" rx="3" fill="#ca8a04"/><circle cx="${f1(x0 + w * .84)}" cy="${f1(y0 + h * .49)}" r="${f1(w * .055)}" fill="#fef3c7"/>`}</g>`; }

  /* ---------------- tab 5: a pattern of their own ----------------
     D = { s the squares that stay, a the squares that are added (both [x, y], y up), d which way it grows }.  Each time, the added squares come again, one move further along.
     A square that stays, but is in the way, moves along with the end of the pattern */
  const DIRS = { r:[1, 0], u:[0, 1], d:[1, 1] }, keyC = p => p[0] + "," + p[1];
  function moveV(D){ const A = new Set(D.a.map(keyC)), [dx, dy] = DIRS[D.d]; if(!D.a.length) return [dx, dy]; const xs = D.a.map(p => p[0]), ys = D.a.map(p => p[1]), W = Math.max(...xs) - Math.min(...xs) + 1, H = Math.max(...ys) - Math.min(...ys) + 1; for(let t = 1; t < 14; t++){ let ok = true; for(let j = 1; j * t < 16 && ok; j++) if(D.a.some(p => A.has(keyC([p[0] + dx * t * j, p[1] + dy * t * j])))) ok = false; if(ok) return [dx * t, dy * t]; } return [dx * W, dy * H]; }
  function ownPat(D){
    const id = "own" + JSON.stringify([D.s, D.a, D.d]); if(PATS[id]) return id; const v = moveV(D), A = new Set(D.a.map(keyC)), goes = D.s.map(p => { for(let j = 1; j < 16; j++) if(A.has(keyC([p[0] - v[0] * j, p[1] - v[1] * j]))) return true; return false; }), sq = (i, x, y) => ({ id:i, t:"sq", x, y:-(y + 1), g:"K" });
    PATS[id] = { id, name:"Your own", noun:["square", "squares"], fig:n => D.s.map((p, i) => { const j = goes[i] ? n - 1 : 0; return sq("s" + i, p[0] + v[0] * j, p[1] + v[1] * j); }).concat(...[...Array(Math.max(0, n)).keys()].map(j => D.a.map((p, i) => sq(`a${j + 1}_${i}`, p[0] + v[0] * j, p[1] + v[1] * j)))) }; return id;
  }
  /* one way to make a pattern with b at the start and m more each time */
  function wayD(m, b, w){ const c = (n, h, x0) => [...Array(n).keys()].map(i => [x0 + Math.floor(i / h), i % h]); if(w){ const s = [...Array(b).keys()].map(i => [i % 3, Math.floor(i / 3)]), y = Math.ceil(b / 3); return { s, a:[...Array(m).keys()].map(i => [i, y]), d:"u" }; } const h = b > 3 || m > 3 ? 3 : Math.max(2, Math.min(3, m)), s = c(b, Math.min(h, Math.max(b, 1)), 0), x = Math.ceil(b / h) || 0; return { s, a:c(m, h, x), d:"r" }; }
  function mineOk(){ const L = S.live && S.live.key === qKey ? S.live : null; return !!(L && L.s && L.s.length === S.R.b && L.a.length === S.R.m); }
  const mineD = () => mineOk() ? { s:S.live.s, a:S.live.a, d:S.live.d } : wayD(S.R.m, S.R.b), mineP = () => ownPat(mineD());
  /* the same shape, wherever it is drawn */
  const lookP = id => [1, 2, 3].map(n => { const F = figP(id, n); if(F.P.some(z => z.e.t !== "sq") || F.T.length) return id; return F.P.map(z => [Math.round(z.e.x - F.box.minX), Math.round(z.e.y - F.box.minY)].join()).sort().join("/"); }).join("|");
  const twinP = () => { const { m, b } = S.R, me = lookP(mineP()), L = LINP.filter(i => mP(i) === m && bP(i) === b && lookP(i) !== me); return L.length ? L[(m * 7 + b * 3) % L.length] : [ownPat(wayD(m, b, 1)), ownPat(wayD(m, b)), ownPat(Object.assign(wayD(m, b), { d:"d" })), ownPat(Object.assign(wayD(m, b), { d:"u" }))].find(i => lookP(i) !== me); };
  const gridB = (b, w) => { const C = w ? 12 : 9, Rw = w ? 7 : 8, u = G.u, s = Math.floor(Math.min((b.w - u) / C, (b.h - u) / Rw)), x = b.x + (b.w - s * C) / 2, y = b.y + (b.h - s * Rw) / 2; return { C, Rw, s, x, y, X:c => x + c * s, Y:r => y + (Rw - 1 - r) * s, at:p => [Math.floor((p[0] - x) / s), Rw - 1 - Math.floor((p[1] - y) / s)] }; };
  function drawGrid(sp, b, L){
    const Z = gridB(b, G.wide || b.w > 520), { C, Rw, s } = Z; let h = `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(C * s)}" height="${f1(Rw * s)}" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/>`, d = ""; for(let i = 1; i < C; i++) d += `M${f1(Z.x + i * s)} ${f1(Z.y)}v${f1(Rw * s)}`; for(let i = 1; i < Rw; i++) d += `M${f1(Z.x)} ${f1(Z.y + i * s)}h${f1(C * s)}`; h += `<path d="${d}" stroke="#e2e8f0" stroke-width="1.3"/>`;
    const c = (p, f, ex) => `<rect x="${f1(Z.X(p[0]) + 1.5)}" y="${f1(Z.Y(p[1]) + 1.5)}" width="${f1(s - 3)}" height="${f1(s - 3)}" rx="4" fill="${f[0]}" stroke="${f[1]}" stroke-width="1.6"${ex || ""}/>`; if(L.a.length){ const v = moveV(L), T = new Set(L.s.concat(L.a).map(keyC)), F2 = figP(ownPat(L), 2); L.a.forEach(p => { const z = [p[0] + v[0], p[1] + v[1]]; if(z[0] >= 0 && z[0] < C && z[1] >= 0 && z[1] < Rw && !T.has(keyC(z))) h += c(z, ["#fff7ed", "#fb923c"], ` stroke-dasharray="4 4"`); }); void F2; }
    L.s.forEach(p => { h += c(p, grpC(0)); }); L.a.forEach(p => { h += c(p, grpC(1)); }); sp.push(rawS("grid", h, { z:1 })); G.H1 = { Z, tap:"cell" }; if(!L.s.length && !L.a.length) ui_(sp, "gh", Z.x + C * s / 2, Z.y + Rw * s / 2 + G.u * .3, "tap the squares to draw figure 1", { c:COL.soft, fs:G.u * 1.1 });
  }
  const ROW5 = [0, 1, 2, 3, 4];
  function growRow(sp, b, id, t, o){
    o = o || {}; const L = rowL(b, id, ROW5, { all:ROW5, cap:40 * capX() }), s = L.s, at = L.at, c = w => grpC(w.b), T = [[2, 1, 0], [0, 1, .24], [3, 2, .46], [4, 3, .68]], w = .3; let h = figG(id, 1, at[1].x, at[1].y, s, c); T.forEach(([n, f, t0]) => { const e = seg(t, t0, t0 + w); if(e >= 1) h += figG(id, n, at[n].x, at[n].y, s, c); else if(e > 0) h += moveG(id, f, at[f], n, at[n], s, e, c); }); sp.push(rawS("figs", h, { z:1, o:o.o == null ? 1 : o.o })); labR(sp, L, ROW5, n => { const j = T.findIndex(z => z[0] === n), e = j < 0 ? 1 : seg(t, T[j][2] + .2, T[j][2] + w); return [vs(cntP(id, n)), n ? COL.ink : COL.start, e]; }, o.o); return L;
  }
  function pMk(sp, k, b){
    const Lv = liveAt(k); if(Lv){ if(Lv.gr && Lv.s.length + Lv.a.length) growRow(sp, b, ownPat(Lv), 1); else drawGrid(sp, b, Lv); return; } const R = S.R, u = G.u; if(G.card){ const Z = gridB(b, 1), L0 = { s:[], a:[], d:"r" }; drawGrid(sp, b, L0); sp.splice(sp.findIndex(z => z.k === "gh"), 1); return; }
    if(k <= IDX.make){ const L = needLive(); if(L.gr && L.s.length + L.a.length) growRow(sp, b, ownPat(L), 1); else drawGrid(sp, b, L); return; } const id = mineP(), st = pg(k, "stack"), gr = pg(k, "grow"), wh = IDX.why != null ? pg(k, "why", 0, .7) : 0, wr = rv(k, "why");
    if(wh > 0){ const o = seg(wh, .4, 1), H = b.h / 2, u5 = u * .4, T = twinP(), mk = (key, i, y0) => { const A = { x:b.x, y:y0, w:b.w, h:H - u5 }, L = rowL(A, i, [1, 2, 3], { all:[1, 2, 3], cap:34 * capX() }); sp.push(rawS("f" + key, [1, 2, 3].map(n => figG(i, n, L.at[n].x, L.at[n].y, L.s, w => grpC(w.b))).join(""), { z:1, o })); [1, 2, 3].forEach(n => { const p = L.lab[n]; ui_(sp, key + "l" + n, p[0], p[1] + u * 1.2, `figure ${n}`, { o }); sp.push(txS(key + "c" + n, p[0], p[1] + u * 2.45, wr > .5 ? vs(cntP(i, n)) : "?", { fs:u * 1.2, o, c:wr > .5 ? COL.ans : COL.unk, fix:true, own:true })); }); }; mk("A", id, b.y); mk("B", T, b.y + H + u5); sp.push(lnS("mid", [b.x + u, b.y + H], [b.x + b.w - u, b.y + H], COL.faint, { sw:1.4, dash:"6 6", o })); if(wh >= .4) return; }
    if(st <= 0){ growRow(sp, b, id, gr, { o:1 - seg(wh, 0, .4) }); return; } const L = rowL(b, id, ROW5, { all:ROW5, cap:40 * capX() }), F = colF(b, { n0:0, n1:4, top:R.y(4) * 1.05, heads:HD1, strip:stripH(b), tp:1.3 }), g = ease(seg(st, 0, .24)), SA = stripAt(F, id, ROW5, L.s), at = n => ({ x:lerp(L.at[n].x, SA[n].x, g), y:lerp(L.at[n].y, SA[n].y, g), s:lerp(L.s, SA[n].s, g) }), tt = seg(st, .22, .9), ex = seg(st, .06, .24), oo = 1 - seg(wh, 0, .4), n0 = sp.length;
    colAx(sp, F, { o:ex }); sp.push(rawS("figs", ROW5.map(n => figG(id, n, at(n).x, at(n).y, at(n).s, w => grpC(w.b))).join(""), { z:1 })); labR(sp, L, ROW5, n => [vs(R.y(n)), null, 1], 1 - seg(st, 0, .1)); stackS(sp, F, id, ROW5, at, tt); colsRow(sp, F, HD1, ROW5, R.y, n => seg(tt, stackEnd(n, 5) - .06, stackEnd(n, 5)), ex); colTop(sp, F, R.y, 0, 4, seg(st, .9, 1), { ext:true }); if(oo < 1) sp.slice(n0).forEach(s => { s.o = (s.o == null ? 1 : s.o) * oo; });
  }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, T = h => `<div class="taskL">${h}</div>`, fig = (w, h, u) => cardFig(w, h, u), big = h => `<div class="num bigQ">${h}</div>`, w = R.many;
    if(K === "st") return { t:"Stack it", s:PATS[R.id].name, slot:T("Here are figures 1, 2 and 3. What was there before figure 1?"), fig:fig(520, 210, 13), note:`Build it first, if you can. Then take away what was added.` };
    if(K === "nl") return { t:"Stack it", s:PATS[R.id].name, slot:T("Is the same number added each time?"), fig:fig(520, 210, 13) };
    if(K === "wh") return { t:"Which pattern?", s:"From the columns back to the pattern", slot:T(q.v === 2 ? "These dots are the tops of some columns. Which pattern made them?" : "One of three patterns makes these columns. Which one?"), fig:fig(420, 260, 13) };
    if(K === "ru") return { t:"Say the rule", s:PATS[R.id].name, slot:T(`How many ${w} would figure ${vs(q.f)} have?`), fig:fig(520, 200, 13), note:"We don’t want to draw it, or count it." };
    if(K === "fa") return { t:"Twice as many?", s:PATS[R.id].name, slot:T(`Figure ${q.n} has ${lin(R.m, R.b, q.n)} ${w}. Does figure ${2 * q.n} have twice as many?`), fig:trioFig(R.id), note:"Hands up for yes, for fewer, or for more." };
    if(K === "bk") return { t:"Which figure?", s:PATS[R.id].name, slot:T(`Which figure has ${vs(q.y)} ${w}?`), fig:trioFig(R.id) };
    if(K === "lo") return { t:"How far can we go?", s:PATS[R.id].name, slot:T(`We have ${vs(q.y)} ${w}. What is the biggest figure we can make?`), fig:trioFig(R.id), note:"Are there any left over?" };
    if(K === "tb") return { t:"Where does it start?", s:R.gap ? "Some of the numbers are missing" : "A pattern in a table", slot:T("What is the rule?"), fig:fig(460, 170, 15) };
    if(K === "dn") return { t:"Going down", s:"A tower of blocks", slot:T(`A tower has ${q.s} blocks. Take ${q.m} off, again and again. How many times can we do it?`), note:"Try it with real blocks." };
    if(K === "tw") return { t:"The same list, twice", s:"A pattern, and a count", slot:big([0, 1, 2, 3].map(i => q.f + i * q.m).join(", ")), note:`It is how many there are in figures 1, 2, 3 and 4 of a pattern. It is also this: ${TWC[q.c][1](q.f, q.m)}. Do they have the same rule?` };
    if(K === "se") return { t:"The secret rule", s:TEAM.on ? "Two teams, taking turns" : "How few doors do you need?", slot:T("A pattern is hiding behind these doors. What is its rule?"), fig:fig(440, 190, 13), note:q.no.length ? "Some of the doors are locked." : "It goes up by the same amount every time." };
    return { t:"Make your own", s:"A pattern that grows", slot:T(goalH(q)), note:"Make it with blocks first, or draw it on grid paper. Then make it here." };
  }
  const trioFig = id => { const h = trioSvg(id); return h.replace("<svg ", `<svg class="qFig" style="width:min(400px,100%)" role="img" `); };

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  const TEAM = { n:[0, 0], turn:0, on:false, first:0 };
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind; if(q.tab === 1) return { id:R.id, n:3, tp:false, ch:null }; if(q.tab === 2) return { n:K === "bk" || K === "lo" ? R.n : 5, ch:null }; if(K === "tw") return { p:0, tp:false, ch:null };
    if(K === "se"){ TEAM.turn = TEAM.first; return { open:[], tries:0, m:1, b:0, won:false, show:q.l === "sweet", msg:"", did:false, last:null, ch:null }; } if(K === "mk") return { s:[], a:[], d:"r", tool:"s", gr:false, chk:false, ch:null };
    const L = { m:R.m, b:R.b, tp:false, ch:null }; return Object.assign(L, fit3(L));
  }
  function needLive(){
    if(!(S.live && S.live.key === qKey)) S.live = Object.assign({ key:qKey }, firstLive()); const L = S.live, ex = curId() === "live"; if(ex && !L.ex){ L.ex = true; if(S.q.kind === "se"){ Object.assign(L, { m:S.R.m, b:S.R.b, tp:false }); Object.assign(L, fit3(L)); } if(S.q.kind === "mk"){ if(!L.s.length && !L.a.length){ const D = mineD(); L.s = D.s.slice(); L.a = D.a.slice(); L.d = D.d; } L.gr = false; } } return L;
  }
  const endGo = () => { if(S.go && S.live){ Object.assign(S.live, S.go.to); S.go = null; REST.clear(); } };
  const stepr4 = (act, w, val, lo, hi, dl, dh) => `<div class="stepr s4"><span>${w}</span>${[-10, -1].map(d => `<button type="button" data-act="${act}" data-v="${d}" aria-label="${-d} less"${val + d < lo && (d === -1 || val <= lo) ? " disabled" : ""}>${d === -1 ? MINUS : `${MINUS}10`}</button>`).join("")}<b>${vs(val)}</b>${[1, 10].map(d => `<button type="button" data-act="${act}" data-v="${d}" aria-label="${d} more"${val >= hi ? " disabled" : ""}>${d === 1 ? "+" : "+10"}</button>`).join("")}</div>`;
  const LIM = { b:[-5, 30], m:[-8, 8] };

  /* ---------------- the secret rule ---------------- */
  const TN = ["Blue", "Orange"], teamR_ = L => TEAM.on ? `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${!L.won && TEAM.turn === i ? " now" : ""}">${TN[i]}<b>${TEAM.n[i]}</b></span>`).join("")}</div>` : "";
  function openDoor(n){
    const L = needLive(), q = S.q; if(L.won || L.open.includes(n) || n < 0 || n > S.R.N) return; if(q.no.includes(n)){ L.msg = ["ask", `Door ${n} is locked.`]; return; } if(TEAM.on && L.did){ L.msg = ["ask", "One door each turn. Now try a rule, or pass."]; return; }
    L.open.push(n); L.open.sort((a, b) => a - b); L.last = n; L.did = true; L.msg = ["", `Door ${n}: ${N(S.R.y(n))}.`]; }
  function tryRule(){
    const L = needLive(), R = S.R; if(L.won) return; if(L.m === R.m && L.b === R.b){ L.won = true; L.msg = ""; if(TEAM.on){ TEAM.n[TEAM.turn]++; L.who = TEAM.turn; TEAM.first = 1 - TEAM.first; } return; } L.tries++; const g = n => lin(L.m, L.b, n), bad = L.open.find(n => g(n) !== R.y(n));
    L.msg = ["ask", bad != null ? `Your rule gives ${N(g(bad))} for door ${bad}, but it has ${N(R.y(bad))}.` : L.open.length ? `It fits ${L.open.length === 1 ? "that door" : "those doors"}, but it isn’t the rule. ${L.open.length === 1 ? "One number isn’t enough." : ""}` : "Open a door first."]; if(TEAM.on) passT(L);
  }
  const passT = L => { TEAM.turn = 1 - TEAM.turn; L.did = false; };
  function playCard(){
    const L = needLive(), R = S.R, n = L.open.length; if(L.won) return `${teamR_(L)}<div class="bigP">${ruleH(L.m, L.b, 1)}</div>${vsay(`${L.who != null ? `${TN[L.who]} found it. ` : ""}${n} ${n === 1 ? "door" : "doors"}${L.tries ? `, and ${L.tries} ${L.tries === 1 ? "rule that wasn’t" : "rules that weren’t"} right` : ""}. ${n <= 1 ? "Was that luck?" : n === 2 ? "Nobody can do better than 2, without luck." : "It can be done with 2. How?"}`, "good")}<div class="ovBtns">${chip("again", 1, "Another secret rule", " go")}</div>`;
    return `${teamR_(L)}<div class="bigP">${ruleH(L.m, L.b, 1)}</div>${stepr4("gb", `<b class="cStart">Start</b>`, L.b, R.b < 0 ? -5 : 0, 60)}${stepr("gm", `<b class="cStep">Step</b>`, vs(L.m), L.m <= -8, L.m >= 8)}<div class="ovBtns">${chip("try", 1, "Try it", " go")}${TEAM.on && L.did ? chip("pass", 1, "Pass") : ""}${tog("show", L.show, "Show it on the graph")}</div>${L.msg ? vsay(L.msg[1], L.msg[0]) : `<div class="tryL">Tap a door to open it.</div>`}`;
  }

  /* ---------------- make a pattern ---------------- */
  const toolR = L => `<div class="goL">${[["s", "Stays", " tS"], ["a", "Added", " tA"], ["x", "Rub out", ""]].map(([v, t, c]) => chip("tool", v, t, c + (L.tool === v ? " on" : ""))).join("")}</div><div class="goL dirL"><span>It grows</span>${[["r", "across"], ["u", "up"], ["d", "across and up"]].map(([v, t]) => chip("dir", v, t, L.d === v ? " on" : "")).join("")}</div>`;
  const drawn = L => L.s.length + L.a.length > 0, cnt = L => `<div class="tally"><span><i class="kS"></i>${L.s.length}</span><span><i class="kA"></i>${L.a.length}</span></div>`;
  function makeMsg(L){
    const q = S.q, R = S.R, ds = L.s.length, da = L.a.length, y = n => da * n + ds, told_ = { say:[], list:[1, 2, 3], two:[1, 2], gap:[2, 5], far:[0, 10], rule:[1] }[q.g]; if(ds === R.b && da === R.m) return vsay("Yes: that does it.", "good"); if(!da) return vsay("Nothing is added yet. Draw some orange squares.", "ask");
    if(q.g === "say") return vsay(ds !== R.b ? `You have ${ds} that ${ds === 1 ? "stays" : "stay"}. How many should there be?` : `You are adding ${da} each time. How many should it be?`, "ask"); const n = told_.find(i => y(i) !== R.y(i)), w = q.g === "rule" ? `For ${xI} = ${n || 2}, the rule gives ${R.y(n || 2)}. Yours has ${y(n || 2)}.` : `Figure ${n} of yours has ${y(n)}. It should have ${R.y(n)}.`; return vsay(w, "ask");
  }
  function makeCard(){ const L = needLive(), any = drawn(L); return `<div class="stm taskL">${goalH(S.q)}</div>${L.gr ? "" : toolR(L) + cnt(L)}<div class="ovBtns">${chip("chk", 1, "Check", " go", !any)}${chip("gr", 1, L.gr ? "Back to drawing" : "Grow it", "", !any)}${L.gr ? "" : chip("clr", 1, "Clear", "", !any)}</div>${L.chk ? makeMsg(L) : ""}`; }

  /* ---------------- challenges ---------------- */
  const CH = (h, ok) => ({ h, ok });
  function chals1(L){
    const id = L.id, bend = !!PATS[id].nonlinear, v = n => cntP(id, n) == null ? bP(id) : cntP(id, n), w = nounP(id, 2), lo = bend && cntP(id, 0) == null ? 1 : 0, C = [], n = rnd(2, 8), d = v(n) - v(n - 1); C.push(CH(`Find the figure with ${v(n)} ${w}.`, z => z.n === n)); if(d > 1 && n < 8){ const r = rnd(1, v(n + 1) - v(n) - 1); C.push(CH(`We have ${v(n) + r} ${w}. Find the biggest figure we can make.`, z => z.n === n)); } C.push(CH(`Find the first figure with more than ${v(n) - 1} ${w}.`, z => z.n === n)); if(!bend){ const i = rnd(1, 4), j = rnd(2, 4); C.push(CH(`Find the figure with ${mP(id) * j} more than figure ${i}.`, z => z.n === i + j)); if(bP(id) > 0) C.push(CH("Find the figure that is only the start.", z => z.n === 0)); if(bP(id) > 0) C.push(CH(`Find the figure with ${j} lots of ${mP(id)}.`, z => z.n === j)); } else if(n > lo + 1) C.push(CH(`Find the figure where ${d} were added.`, z => z.n === n)); return C;
  }
  function chals2(){ const { m, b, id } = S.R, w = nounP(id, 2), y = n => vs(lin(m, b, n)), n = rnd(9, 60), k = rnd(4, 20) * 50, f = Math.ceil((k - b + 1) / m); return [CH(`Find the figure with ${y(n)} ${w}.`, z => z.n === n), m > 1 ? CH(`We have ${vs(lin(m, b, n) + rnd(1, m - 1))} ${w}. Find the biggest figure we can make.`, z => z.n === n) : null, CH(`Find the first figure with more than ${vs(k)} ${w}.`, z => z.n === f)].filter(Boolean); }
  function chals3(){
    const r = () => { let m, b; do { m = rnd(-5, 6); b = rnd(0, 24); } while(!m || m < 0 && b < -3 * m || m > 0 && b > 12); return [m, b]; }, C = [], [m, b] = r(), y = n => lin(m, b, n), is = (a, c) => z => z.m === a && z.b === c, L4 = [0, 1, 2, 3].map(y).map(v => vs(v)).join(", "); C.push(CH(`Make the rule ${ruleH(m, b)}.`, is(m, b)), CH(`Make it go ${L4}, starting from ${xI} = 0.`, is(m, b)), CH(`Make ${yI} = ${vs(b)} at 0, and ${vs(y(3))} at 3.`, is(m, b)));
    if(m > 0){ C.push(CH(`Make ${yI} = ${vs(y(1))} at 1, and ${vs(y(4))} at 4.`, is(m, b)), CH(`Make ${[1, 2, 3].map(y).map(v => vs(v)).join(", ")} go with ${xI} = 1, 2 and 3.`, is(m, b))); } const k = rnd(3, 7); C.push(CH(`Make it run out exactly at ${xI} = ${k}.`, z => z.m < 0 && z.b > 0 && z.m * k + z.b === 0), CH(`Make ${yI} = 12 at ${xI} = 2, but don’t start at 12.`, z => z.m * 2 + z.b === 12 && z.b !== 12), CH("Make every column the same height.", z => z.m === 0 && z.b > 0)); return C;
  }
  function chalsT(){ const { m, f } = S.R, C = [], p = rnd(1, 4), b = f - m * p; C.push(CH(`Make the rule ${ruleH(m, b)}.`, z => z.p === p), CH(`Make it start at ${vs(b)}.`, z => z.p === p), CH(`Make ${vs(f + m)} go with ${xI} = ${p + 1}.`, z => z.p === p)); return C; }
  function chals5(){ const m = rnd(2, 5), b = rnd(1, 6), y = n => lin(m, b, n), is = z => z.a.length === m && z.s.length === b, k = rnd(3, 5), t = rnd(9, 16); return [CH(`Make the rule ${ruleH(m, b)}.`, is), CH(`Make figure 1 have ${y(1)} squares, and figure 3 have ${y(3)}.`, is), CH(`Make figures 1, 2 and 3 have ${y(1)}, ${y(2)} and ${y(3)} squares.`, is), CH(`Make a pattern with nothing in figure 0, and ${m} in figure 1.`, z => z.a.length === m && !z.s.length), CH(`Make figure ${k} have ${t} squares. There is more than one way.`, z => z.a.length > 0 && z.a.length * k + z.s.length === t)].filter((c, i) => i < 4 || t >= k); }
  const chalsOf = L => S.q.tab === 1 ? chals1(L) : S.q.tab === 2 ? chals2() : S.q.kind === "tw" ? chalsT() : S.q.tab === 5 ? chals5() : chals3();
  const okCh = (c, L) => !!(c && c.ok(L));
  function newChal(L){ for(let i = 0; i < 80; i++){ const c = pick(chalsOf(L)); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }

  function liveCard(){
    const L = needLive(), q = S.q, R = S.R, c = L.ch, done = okCh(c, L), CB = chalB(L, c && c.h, done);
    if(q.tab === 1){ const id = L.id, bend = !!PATS[id].nonlinear, v = cntP(id, L.n), m = bend ? 0 : mP(id), b = bend ? 0 : bP(id), y = v == null ? b : v, how = bend ? L.n > 1 ? `${O(v - cntP(id, L.n - 1))} more than figure ${L.n - 1}` : "" : L.n === 0 ? b > 0 ? "only the start" : b < 0 ? `${vs(b)}, if we could draw it` : "nothing yet" : `${b > 0 ? `${B_(b)} + ` : ""}${O(`${L.n} × ${m}`)}${b < 0 ? ` ${MINUS} ${B_(-b)}` : ""} = ${y}`; return `${stepr("n", `<b class="stm">Figure</b>`, L.n, L.n <= (bend && cntP(id, 0) == null ? 1 : 0), L.n >= 8)}<div class="bigP sm">${vs(y)} ${nounP(id, y)}</div>${how ? `<div class="howL">${how}</div>` : ""}<div class="ovBtns">${tog("tp", L.tp, "Show the dots")}${chip("pat", 1, "Another pattern")}</div>${CB}`; }
    if(q.tab === 2){ const { m, b } = R, n = L.n; return `<div class="stepr s4 wide"><button type="button" data-act="pm" data-v="-10"${n < 10 ? " disabled" : ""}>${MINUS}10</button><button type="button" data-act="pm" data-v="-1"${n < 1 ? " disabled" : ""}>${MINUS}1</button><span class="mid"><small>figure</small><b>${vs(n)}</b></span><button type="button" data-act="pm" data-v="1"${n >= 9999 ? " disabled" : ""}>+1</button><button type="button" data-act="pm" data-v="10"${n > 9989 ? " disabled" : ""}>+10</button></div><div class="howL big">${M_(`${calS(m, b, vs(n))}`)}<br>= <b>${vs(lin(m, b, n))}</b></div><div class="ovBtns">${chip("dbl", 1, "Twice as far", "", n < 1 || n > 4999)}${chip("one", 1, "Back to 1", "", n === 1)}</div>${CB}`; }
    if(q.kind === "tw"){ const bb = R.f - R.m * L.p, whole = isInt(L.p); return `<div class="taskL stm">${[0, 1, 2, 3].map(i => R.f + i * R.m).join(", ")}</div>${stepr("p", `${R.f} goes with ${xI} =`, whole ? vs(L.p) : "", L.p <= 0, L.p >= 4)}<div class="bigP">${whole ? ruleH(R.m, bb, 1) : "&nbsp;"}</div><div class="ovBtns">${tog("tp", L.tp, "Show the dots")}</div>${CB}`; }
    if(q.tab === 5) return `${L.gr ? `<div class="bigP">${L.a.length ? ruleH(L.a.length, L.s.length, 1) : `<span class="nw eqn">${yI} = ${B_(L.s.length)}</span>`}</div>${L.a.length ? "" : vsay("Nothing is added, so every figure is the same.", "ask")}` : toolR(L) + cnt(L)}<div class="ovBtns">${chip("gr", 1, L.gr ? "Back to drawing" : "Grow it", L.gr ? "" : " go", !drawn(L))}${L.gr ? "" : chip("clr", 1, "Clear", "", !drawn(L))}</div>${CB}`;
    return `<div class="bigP">${L.m ? ruleH(L.m, L.b, 1) : `<span class="nw eqn">${yI} = ${B_(vs(L.b))}</span>`}</div>${stepr("st", `<b class="cStart">Start</b>`, vs(L.b), L.b <= LIM.b[0], L.b >= LIM.b[1])}${stepr("sp", `<b class="cStep">Step</b>`, vs(L.m), L.m <= LIM.m[0], L.m >= LIM.m[1])}<div class="ovBtns">${tog("tp", L.tp, "Show the dots")}</div>${CB}`;
  }

  /* ---------------- hands on the board ---------------- */
  const inCF = (F, p) => p[0] > F.x - 4 && p[0] < F.R + 4 && p[1] > F.y - 14 && p[1] < F.ty + 2 * F.rh + 6, nearR = () => Math.max(G.u * 1.7, 26);
  function setCell(L, c, mode){ const Z = G.H1.Z; if(c[0] < 0 || c[0] >= Z.C || c[1] < 0 || c[1] >= Z.Rw) return; const k = keyC(c), off = A => { const i = A.findIndex(p => keyC(p) === k); if(i >= 0) A.splice(i, 1); return i >= 0; }; if(mode === "x"){ off(L.s); off(L.a); } else { const A = mode === "s" ? L.s : L.a; if(A.some(p => keyC(p) === k) || A.length >= 12) return; off(L.s); off(L.a); A.push(c); } L.chk = false; }
  function handDown(p){
    const Z = G.H1; if(!liveOn() || !Z) return false; endGo(); const L = needLive(), F = Z.F;
    if(Z.tap === "cell"){ const c = Z.Z.at(p); if(c[0] < 0 || c[0] >= Z.Z.C || c[1] < 0 || c[1] >= Z.Z.Rw) return false; const k = keyC(c), A = L.tool === "s" ? L.s : L.a, mode = L.tool !== "x" && A.some(z => keyC(z) === k) ? "x" : L.tool; setCell(L, c, mode); S.drag = { t:"cell", mode, c }; return true; }
    if(!F || !inCF(F, p)) return false; if(Z.tap === "door"){ openDoor(Math.round(F.ix(p[0]))); hintKey = ""; draw(); return false; } if(Z.tap === "n"){ L.n = clamp(Math.round(F.ix(p[0])), Z.n0, 8); S.drag = { t:"n" }; return true; }
    if(Z.tap === "p"){ const on = Math.abs(F.ix(p[0]) - L.p - 1.5) < 2.2; if(!on) return false; S.drag = { t:"p", off:L.p - F.ix(p[0]) }; return true; } const d0 = dist(p, Z.P0), d1 = dist(p, Z.P1), r = nearR(); if(Math.min(d0, d1) > r) return false; S.drag = { t:d0 < d1 ? "h0" : "h1", n:Z.n, F, off:(d0 < d1 ? Z.P0 : Z.P1)[1] - p[1] }; return true;
  }
  function handMove(p){
    const D = S.drag, Z = G.H1, L = needLive(); if(!D || !Z) return; if(D.t === "cell"){ if(!Z.Z) return; const c = Z.Z.at(p), n = Math.max(1, Math.abs(c[0] - D.c[0]), Math.abs(c[1] - D.c[1])); for(let i = 1; i <= n; i++) setCell(L, [Math.round(lerp(D.c[0], c[0], i / n)), Math.round(lerp(D.c[1], c[1], i / n))], D.mode); D.c = c; return; }
    if(D.t === "n"){ L.n = clamp(Math.round(Z.F.ix(p[0])), Z.n0, 8); return; } if(D.t === "p"){ L.p = clamp(Z.F.ix(p[0]) + D.off, 0, 4); return; } const v = D.F.iy(clamp(p[1] + D.off, D.F.y - 2, D.F.B + 2)); if(D.t === "h0") L.b = clamp(Math.round(v), ...LIM.b); else L.m = clamp(Math.round((v - L.b) / D.n), ...LIM.m);
  }
  function handUp(){ const D = S.drag, L = needLive(); if(!D) return; if(D.t === "p"){ const t = clamp(Math.round(L.p), 0, 4); S.drag = null; if(Math.abs(t - L.p) < .02){ L.p = t; REST.clear(); } else goLive({ p:t }, 260); } else if(D.t === "h0" || D.t === "h1"){ S.drag = null; refit(L); } }
  const refit = L => { const f = fit3(L); if(Math.abs(f.top - L.top) > .01 || Math.abs(f.y0 - L.y0) > .01) goLive(f, 420); };
  function handOver(p){ const Z = G.H1; if(!liveOn() || !Z) return ""; if(Z.tap === "cell"){ const c = Z.Z.at(p); return c[0] >= 0 && c[0] < Z.Z.C && c[1] >= 0 && c[1] < Z.Z.Rw ? "pointer" : ""; } if(!Z.F || !inCF(Z.F, p)) return ""; if(Z.tap === "door"){ const n = Math.round(Z.F.ix(p[0])), L = needLive(); return n >= 0 && n <= S.R.N && !L.open.includes(n) && !S.q.no.includes(n) ? "pointer" : ""; } if(Z.tap === "n") return "pointer"; if(Z.tap === "p") return Math.abs(Z.F.ix(p[0]) - needLive().p - 1.5) < 2.2 ? "grab" : ""; return Math.min(dist(p, Z.P0), dist(p, Z.P1)) < nearR() ? "grab" : ""; }

  function onAct(act, v){
    if(!liveOn()) return; endGo(); const L = needLive(), d = +v, q = S.q; REST.clear();
    if(act === "n") L.n = clamp(L.n + d, PATS[L.id].nonlinear && cntP(L.id, 0) == null ? 1 : 0, 8); else if(act === "tp") L.tp = !L.tp;
    else if(act === "pat"){ const l = LEVS.includes(q.l) ? q.l : "med", A = BY[l === "spicy" ? "spicy" : l].concat(l === "sweet" ? [] : BY.bend.slice(0, 3), l === "spicy" ? BY.neg : []).filter(i => i !== L.id); L.id = pick(A); L.n = Math.max(1, L.n); L.ch = null; }
    else if(act === "pm") L.n = clamp(L.n + d, 0, 9999); else if(act === "dbl") L.n = Math.min(9999, L.n * 2); else if(act === "one") L.n = 1;
    else if(act === "st"){ L.b = clamp(L.b + d, ...LIM.b); draw(); refit(L); return; } else if(act === "sp"){ L.m = clamp(L.m + d, ...LIM.m); draw(); refit(L); return; }
    else if(act === "p"){ goLive({ p:clamp(Math.round(L.p) + d, 0, 4) }, 480); return; }
    else if(act === "gb"){ L.b = clamp(L.b + d, S.R.b < 0 ? -5 : 0, 60); L.msg = ""; } else if(act === "gm"){ L.m = clamp(L.m + d, -8, 8); L.msg = ""; } else if(act === "try") tryRule(); else if(act === "pass"){ passT(L); L.msg = ""; } else if(act === "show") L.show = !L.show; else if(act === "again"){ newQ(); return; }
    else if(act === "tool") L.tool = v; else if(act === "dir"){ L.d = v; } else if(act === "gr") L.gr = !L.gr; else if(act === "clr"){ L.s = []; L.a = []; L.chk = false; } else if(act === "chk") L.chk = true;
    else if(act === "chal") L.ch = newChal(L); hintKey = ""; draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAR(){ return BAR; },
      get BY(){ return BY; },
      get B_(){ return B_; },
      get CAPU(){ return CAPU; },
      get CC(){ return CC; },
      get CFK(){ return CFK; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DIRS(){ return DIRS; },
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
      get HD1(){ return HD1; },
      get HDX(){ return HDX; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LIM(){ return LIM; },
      get LINE(){ return LINE; },
      get LINP(){ return LINP; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get M_(){ return M_; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NEU(){ return NEU; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PATS(){ return PATS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get ROW5(){ return ROW5; },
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
      get TN(){ return TN; },
      get TW(){ return TW; },
      get TWC(){ return TWC; },
      get UP(){ return UP; },
      get V3(){ return V3; },
      get VF(){ return VF; },
      get VPL(){ return VPL; },
      get WD(){ return WD; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get arcs(){ return arcs; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axB(){ return axB; },
      get axesS(){ return axesS; },
      get bP(){ return bP; },
      get barH(){ return barH; },
      get barP(){ return barP; },
      get barsS(){ return barsS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxQ(){ return boxQ; },
      get brS(){ return brS; },
      get buildSteps(){ return buildSteps; },
      get calH(){ return calH; },
      get calS(){ return calS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get capX(){ return capX; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chals1(){ return chals1; },
      get chals2(){ return chals2; },
      get chals3(){ return chals3; },
      get chals5(){ return chals5; },
      get chalsOf(){ return chalsOf; },
      get chalsT(){ return chalsT; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clipL(){ return clipL; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt(){ return cnt; },
      get cntP(){ return cntP; },
      get colArr(){ return colArr; },
      get colAx(){ return colAx; },
      get colB(){ return colB; },
      get colF(){ return colF; },
      get colRow(){ return colRow; },
      get colTop(){ return colTop; },
      get colsRow(){ return colsRow; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get decoys(){ return decoys; },
      get derive(){ return derive; },
      get dimS(){ return dimS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get doorG(){ return doorG; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawGrid(){ return drawGrid; },
      get drawn(){ return drawn; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endGo(){ return endGo; },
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
      get fit3(){ return fit3; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get ghostB(){ return ghostB; },
      get ghostN(){ return ghostN; },
      get goalH(){ return goalH; },
      get gridB(){ return gridB; },
      get growRow(){ return growRow; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get halves(){ return halves; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hitB(){ return hitB; },
      get hx3(){ return hx3; },
      get idAt(){ return idAt; },
      get inCF(){ return inCF; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keyC(){ return keyC; },
      get labR(){ return labR; },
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
      get lin(){ return lin; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lookP(){ return lookP; },
      get lotS(){ return lotS; },
      get lotW(){ return lotW; },
      get lots(){ return lots; },
      get lots2(){ return lots2; },
      get lotsOf(){ return lotsOf; },
      get lw(){ return lw; },
      get mP(){ return mP; },
      get makeCard(){ return makeCard; },
      get makeMsg(){ return makeMsg; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midP(){ return midP; },
      get mineD(){ return mineD; },
      get mineOk(){ return mineOk; },
      get mineP(){ return mineP; },
      get miniGraph(){ return miniGraph; },
      get mix2C(){ return mix2C; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixCF(){ return mixCF; },
      get mixF(){ return mixF; },
      get mixRow(){ return mixRow; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get mkCF(){ return mkCF; },
      get money(){ return money; },
      get more(){ return more; },
      get moveG(){ return moveG; },
      get moveV(){ return moveV; },
      get mxH(){ return mxH; },
      get nTicks(){ return nTicks; },
      get nearR(){ return nearR; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nice(){ return nice; },
      get niceUp(){ return niceUp; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nounP(){ return nounP; },
      get numA(){ return numA; },
      get numV(){ return numV; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onS(){ return onS; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneFig(){ return oneFig; },
      get oneText(){ return oneText; },
      get openDoor(){ return openDoor; },
      get optsL(){ return optsL; },
      get ordP(){ return ordP; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownPat(){ return ownPat; },
      get pBk(){ return pBk; },
      get pDn(){ return pDn; },
      get pFa(){ return pFa; },
      get pLive1(){ return pLive1; },
      get pLive2(){ return pLive2; },
      get pLive3(){ return pLive3; },
      get pLiveT(){ return pLiveT; },
      get pMk(){ return pMk; },
      get pN(){ return pN; },
      get pRu(){ return pRu; },
      get pSe(){ return pSe; },
      get pSt(){ return pSt; },
      get pTb(){ return pTb; },
      get pTw(){ return pTw; },
      get pWh(){ return pWh; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get passT(){ return passT; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pieceG(){ return pieceG; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get placesP(){ return placesP; },
      get plain(){ return plain; },
      get playCard(){ return playCard; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcB(){ return rcB; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get refit(){ return refit; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowL(){ return rowL; },
      get ruleA(){ return ruleA; },
      get ruleH(){ return ruleH; },
      get ruleS(){ return ruleS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayP(){ return sayP; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setCell(){ return setCell; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get splitB(){ return splitB; },
      get stackEnd(){ return stackEnd; },
      get stackS(){ return stackS; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepr4(){ return stepr4; },
      get stepsBk(){ return stepsBk; },
      get stepsDn(){ return stepsDn; },
      get stepsFa(){ return stepsFa; },
      get stepsFor(){ return stepsFor; },
      get stepsMk(){ return stepsMk; },
      get stepsNl(){ return stepsNl; },
      get stepsRu(){ return stepsRu; },
      get stepsSe(){ return stepsSe; },
      get stepsSt(){ return stepsSt; },
      get stepsTb(){ return stepsTb; },
      get stepsTw(){ return stepsTw; },
      get stepsWh(){ return stepsWh; },
      get stopLive(){ return stopLive; },
      get stripAt(){ return stripAt; },
      get stripH(){ return stripH; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get tabG(){ return tabG; },
      get tabX(){ return tabX; },
      get teamR_(){ return teamR_; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get toolR(){ return toolR; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trioFig(){ return trioFig; },
      get trioSvg(){ return trioSvg; },
      get tryRule(){ return tryRule; },
      get tsp(){ return tsp; },
      get twinP(){ return twinP; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get ui_(){ return ui_; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitCap(){ return unitCap; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayD(){ return wayD; },
      get wholeS(){ return wholeS; },
      get wideB(){ return wideB; },
      get xI(){ return xI; },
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
   PATTERNS AND RULES. What is there before anything has been added
   (figure 0, the start)? What gets added each time (the step)? With those
   two, any figure can be found.
   ===================================================================== */
const BYL = { sweet:["matchSquares", "lshape", "matchTriangles", "uShape", "squareTables", "twoRows", "comb", "sepSquares"], mild:["tables", "comb", "train", "growT", "snake", "matchSquares", "mountain", "cubeWall", "uShape"], medium:["frame", "plus", "pool1", "pool2", "ringChain", "fence", "panes", "hexTables", "houses", "hexChain", "xTiles"], spicy:["sun", "hexTables", "ringChain", "panes", "pool2", "frame", "houses", "fence", "hexChain"] };
const patOf = (level, ok) => { const L = BYL[level].filter(id => !ok || ok(ST.mP(id), ST.bP(id), id)), id = pick(L); return { id, m:ST.mP(id), b:ST.bP(id) }; }, figP3 = (id, o) => LP.figs(id, [1, 2, 3], o), nx = (id, n) => nounN(id, n);
const thW = v => v === 1 ? "is" : "are", startW = (id, b) => { const w = ST.WD[id] && ST.WD[id][0]; return w ? `${vs(b)} ${w}` : `${vs(b)}`; };
/* figures 1, 2 and 3, and the same ones coloured by when their pieces came */
const patM = (level, z, k, o, q) => fzQ(Object.assign({ tab:1, kind:k, id:z.id, l:LVE[level] }, q), Object.assign({ pic:figP3(z.id), pic2:figP3(z.id, { col:"st" }), same:false, start:"card" }, o));
const stepY = z => `${[1, 2, 3].map(n => vs(yv(z.m, z.b, n))).join(", ")}: ${OS(vs(z.m))} more each time`, zeroY = z => `Go back one step from figure 1: ${vs(z.m + z.b)} ${MINUS} ${z.m} = <b>${vs(z.b)}</b>`;
/* ---------- what is added? ---------- */
function prAdd(level){
  const z = patOf(level); return NUMQ(patM(level, z, "st", { cat:"pr-add", key:z.id, q:`How many ${nx(z.id, 2)} are added each time?`, stop:"card", land:"add", only:["add"], calc:false, why:() => `${stepY(z)}.` }), [Fn(z.m, { al:"How many are added", w:"sm" }, [[z.m + z.b, `That is how many there are in figure 1. How many more are in figure 2?`], [z.b, "Compare figure 1 with figure 2. How many are new?"], [2 * z.m, "That is two steps. From one figure to the next is one step."]])], `@0@ ${LB("each time")}`);
}
/* ---------- figure 0 ---------- */
function prZero(level){
  if(level === "spicy" || level === "medium" && half()){ const m = rnd(3, 9), b = level === "spicy" ? rnd(-5, 12) : rnd(1, 12), a = level === "spicy" ? rnd(3, 6) : 2, L = upTo(4).map(i => yv(m, b, a + i)); if(m === b || !b) return null; return NUMQ({ cat:"pr-zero", key:"z" + m + b, q:`The same number is added each time. Figure ${a} has ${L[0]}. How many would there be in figure 0?`, pic:LP.hops(L, { lab:upTo(4).map(i => `Figure ${a + i}`), no:null, t:["", "", ""], u:92 }), calc:level === "spicy", why:() => `The step is ${OS(m)}. From figure ${a} back to figure 0 is ${a} steps: ${L[0]} ${MINUS} ${a} × ${m} = <b>${vs(b)}</b>.` }, [Fn(b, { al:"Figure 0", w:"sm", neg:true }, [[r6(L[0] - m), `That is one step back: figure ${a - 1}. Keep going, to figure 0.`], [m, "That is the step. How many are there before any steps?"], [L[0], `That is figure ${a}. Go back ${a} steps.`], [r6(L[0] - (a - 1) * m), `That is figure 1. One more step back.`]])], `${LB("Figure 0:")} @0@`); }
  const z = patOf(level); return NUMQ(patM(level, z, "st", { cat:"pr-zero", key:z.id, q:`How many ${nx(z.id, 2)} would there be in figure 0?`, start:"add", stop:level === "sweet" ? "four" : "add", land:"zero", only:["add", "four", "zero", "stack", "tops"], help:["add"], pic2:LP.figs(z.id, z.b ? [0, 1, 2, 3] : [1, 2, 3], { col:"st" }), calc:false, why:() => `Every step adds ${OS(z.m)}. ${zeroY(z)}${z.b ? "" : ": there is nothing before the first step"}.` }), [Fn(z.b, { al:"Figure 0", w:"sm", neg:true }, [[z.m, "That is what gets added each time. What is there before anything is added?"], [z.m + z.b, "That is figure 1. Take one step back."], z.b ? [0, `Go back one step from figure 1, and take ${z.m} away. Is anything left?`] : null])], `${LB("Figure 0:")} @0@`);
}
/* ---------- tables ---------- */
function prTable(level){
  if(lowL(level)){ const z = patOf(level), xs = level === "sweet" ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4], q0 = level === "sweet" ? [4, 5] : [0, 4], Y = v => yv(z.m, z.b, v); return NUMQ(patM(level, z, "st", { cat:"pr-table", key:"t" + z.id, q:`${LP.X} is the number of the figure, and ${LP.Y} is how many ${nx(z.id, 2)} it has. Fill in the table.`, start:"add", stop:"add", land:"zero", only:["add", "four", "zero", "stack"], help:["add"], calc:false, why:() => `${stepY(z)}. ${q0.map(v => v ? `Figure ${v}: ${vs(Y(v - 1))} + ${z.m} = <b>${vs(Y(v))}</b>.` : `${zeroY(z)}.`).join(" ")}` }), q0.map((v, i) => Fn(Y(v), { al:`y when x is ${v}`, w:"sm" }, v ? [[r6(Y(v) + (v - 3) * 1), "Look at how many are added from one figure to the next."], i ? [r6(Y(v) - z.m), "That is the figure before it."] : null] : [[z.m, "That is what gets added. What is there before anything is added?"], z.b ? [0, `Go back one step from figure 1, and take ${z.m} away.`] : null])), TBL(xs, xs.map(v => q0.includes(v) ? `@${q0.indexOf(v)}@` : Y(v)))); }
  if(level === "medium"){ const dn = half(), m = dn ? -rnd(2, 6) : rnd(3, 8), b = dn ? rnd(24, 40) : rnd(1, 12), xs = [0, 1, 2, 3, 4], Y = v => yv(m, b, v), miss = pick([[1, 3], [0, 3], [1, 4], [2, 4]]), g = xs.filter(v => !miss.includes(v)); if(!g.some((v, i) => i && g[i] - g[i - 1] === 1) && Math.random() < .4) return null; return NUMQ({ cat:"pr-table", key:"tm" + m + b, q:`${LP.Y} changes by the same amount each time. Fill in the table.`, pic:"", calc:false, why:() => { const i = g.findIndex((v, k) => k && v - g[k - 1] > 0), a = g[i - 1], c = g[i], d = c - a; return `From ${xe(a)} to ${xe(c)}, ${LP.Y} goes from ${vs(Y(a))} to ${vs(Y(c))}. That is ${sgn(Y(c) - Y(a))}${d > 1 ? ` for ${d} steps, so ${OS(sgn(m))} for each one` : ""}. ${miss.map(v => `When ${xe(v)}, ${LP.Y} is <b>${vs(Y(v))}</b>`).join(". ")}.`; } }, miss.map(v => Fn(Y(v), { al:`y when x is ${v}`, w:"sm", neg:true }, [[r6(Y(v) + (dn ? 1 : -1)), "Close. Work out exactly how much it changes each time."]])), TBL(xs, xs.map(v => miss.includes(v) ? `@${miss.indexOf(v)}@` : Y(v)))); }
  const m = rnd(3, 8), b = rnd(-6, 14), [a, c, d] = pick([[2, 5, 9], [1, 4, 10], [3, 5, 12], [2, 6, 11], [1, 6, 8]]), Y = v => yv(m, b, v); if(!b || m === b) return null; const D = Y(c) - Y(a); return NUMQ(fzQ({ tab:3, kind:"tb", m, b, x:[a, c, d], l:"spicy" }, { cat:"pr-table", key:"ts" + m + b, q:`${LP.Y} changes by the same amount each time ${LP.X} goes up by 1. Look at the ${LP.X} numbers, and fill in the table.`, start:"stp", stop:"stp", help:["stp"], land:"cols", only:["stp", "zero", "cols"], calc:true, why:() => `${LP.X} goes up by ${c - a} and ${LP.Y} by ${D}, so each step is ${D} ÷ ${c - a} = ${OS(m)}. From ${a} back to 0: ${vs(Y(a))} ${MINUS} ${a === 1 ? m : `${a} × ${m}`} = <b>${vs(b)}</b>. From ${c} on to ${d}: ${vs(Y(c))} + ${d - c} × ${m} = <b>${vs(Y(d))}</b>.` }), [Fn(b, { al:"y when x is 0", w:"sm", neg:true }, [[r6(Y(a) - D), `${D} is for ${c - a} steps, not for one.`], [r6(Y(a) - m), a === 1 ? "Check the step." : `That is one step back. From ${a} to 0 is ${a} steps.`]]), Fn(Y(d), { al:`y when x is ${d}`, w:"sm" }, [[Y(c) + D, `${D} is for ${c - a} steps. From ${c} to ${d} is ${d - c}.`], [Y(c) + m, `From ${c} to ${d} is ${d - c} steps, not one.`]])], TBL([0, a, c, d], ["@0@", Y(a), Y(c), "@1@"]));
}
/* ---------- the rule in words ---------- */
function prWords(level){
  const z = patOf(level, (m, b, id) => b > 0 && b !== m && ST.WD[id] && ST.WD[id][0]), mq = { tab:2, kind:"ru", id:z.id, f:10, l:LVE[level] }, s = toolSteps("fz", mq).get("words"); if(!s) return null; return fromAsk(fzQ(mq, { cat:"pr-words", key:"w" + z.id, pic:figP3(z.id), pic2:figP3(z.id, { col:"st" }), same:false, start:"card", stop:"card", land:"words", only:["words", "sub", "far"] }), s);
}
/* ---------- write the rule ---------- */
function prEqn(level){
  if(level === "sweet"){ const z = patOf(level, (m, b) => b > 0 && b !== m); return NUMQ(patM(level, z, "ru", { cat:"pr-eqn", key:"q" + z.id, q:`Figure ${LP.X} has ${LP.Y} ${nx(z.id, 2)}. Fill in the rule.`, start:"words", stop:"words", land:"eq", only:["words", "sub", "far", "eq"], help:["words"], calc:false, why:() => `There ${thW(z.b)} ${BS(startW(z.id, z.b))}, and ${OS(z.m)} more each time: ${eqC(z.m, z.b)}.` }, { tab:2, f:10 }), eqF(z.m, z.b), `<span class="nw">${LP.Y} = @0@${LP.X} + @1@</span>`); }
  if(level === "mild"){ const z = patOf(level, (m, b) => b > 0 && b !== m); return EQX(patM(level, z, "ru", { cat:"pr-eqn", key:"q" + z.id, q:`Figure ${LP.X} has ${LP.Y} ${nx(z.id, 2)}. Write the rule as an equation.`, start:"words", stop:"sub", land:"eq", only:["words", "sub", "far", "eq"], help:["words", "sub"], why:() => `There ${thW(z.b)} ${BS(startW(z.id, z.b))}, and ${OS(z.m)} more each time: ${eqC(z.m, z.b)}.` }, { tab:2, f:10 }), z.m, z.b); }
  const med = level === "medium", dn = half(), xs = med ? [1, 2, 3, 4] : pick([[2, 4, 6], [1, 3, 5, 7], [2, 5, 8], [3, 5, 7]]); let m = rnd(2, 8), b; if(dn){ m = -m; b = -m * xs[xs.length - 1] + rnd(1, 12); } else do b = med ? rnd(1, 14) : rnd(-9, 14); while(!b || b === m); const Y = v => yv(m, b, v), g = xs[1] - xs[0];
  return EQX(fzQ({ tab:3, kind:"tb", m, b, x:xs, l:LVE[level] }, { cat:"pr-eqn", key:"e" + m + b, q:`Write the equation for this table.`, pic:TBL(xs, xs.map(Y)), same:false, start:"stp", stop:med ? "stp" : "stp", land:"eq", only:["stp", "zero", "cols", "eq"], calc:!med, why:() => `${g > 1 ? `${LP.Y} goes ${stW(m * g)} each time ${LP.X} goes up by ${g}, so the step is ${OS(sgn(m))}` : `Each time ${LP.X} goes up by 1, ${LP.Y} goes ${OS(stW(m))}`}. Go back from ${xe(xs[0])} to ${xe(0)}: ${vs(Y(xs[0]))} ${m < 0 ? "+" : MINUS} ${xs[0] === 1 ? "" : `${xs[0]} × `}${vs(Math.abs(m))} = ${BS(vs(b))}. So ${eqC(m, b)}.` }), m, b, [[m, Y(xs[0]), `The step is right. But ${vs(Y(xs[0]))} goes with ${xe(xs[0])}, not with ${xe(0)}.`]].concat(g > 1 ? [[m * g, b, `${vs(Math.abs(m * g))} is for ${g} steps. How much is it for one?`], [m * g, Y(xs[0]), `${vs(Math.abs(m * g))} is for ${g} steps, and ${vs(Y(xs[0]))} goes with ${xe(xs[0])}.`]] : []));
}
/* ---------- a far figure ---------- */
function prFar(level){
  if(level === "spicy"){ const m = rnd(3, 9), b = rnd(1, 15), a = rnd(2, 4), c = a + rnd(2, 4), f = pick([20, 30, 50]), Y = v => yv(m, b, v); if(b === m) return null; return NUMQ({ cat:"pr-far", key:"f2" + m + b, q:`Every figure has the same number more than the one before it. Figure ${a} has ${Y(a)} tiles, and figure ${c} has ${Y(c)}. How many are in figure ${f}?`, pic:"", why:() => `From figure ${a} to figure ${c} is ${c - a} steps and ${Y(c) - Y(a)} tiles, so each step is ${OS(m)}. Figure 0 has ${Y(a)} ${MINUS} ${a} × ${m} = ${BS(b)}. Figure ${f}: ${m} × ${f} + ${b} = <b>${Y(f)}</b>.` }, [Fn(Y(f), { al:`Figure ${f}`, w:"" }, [[m * f, `That leaves out the start. How many are in figure 0?`], [(Y(c) - Y(a)) * f + b, `${Y(c) - Y(a)} is for ${c - a} steps, not for one.`], [m * f + Y(a), `${Y(a)} is figure ${a}, not figure 0.`]])], `${LB(`Figure ${f}:`)} @0@`); }
  const z = patOf(level, (m, b) => b > 0), f = level === "sweet" ? 10 : level === "mild" ? pick([10, 20]) : 100; return NUMQ(patM(level, z, "ru", { cat:"pr-far", key:"f" + z.id, q:`How many ${nx(z.id, 2)} would be in figure ${f}?`, start:level === "medium" ? "card" : "words", stop:level === "sweet" ? "sub" : "words", land:"far", only:["words", "sub", "far", "eq"], help:["words", "sub"], why:() => `${f} lots of ${OS(z.m)}, and the ${BS(z.b)} that ${thW(z.b)} there at the start: ${f} × ${z.m} + ${z.b} = <b>${vs(yv(z.m, z.b, f))}</b>.` }, { tab:2, f }), [Fn(yv(z.m, z.b, f), { al:`Figure ${f}`, w:"" }, [[f * z.m, `That is ${f} lots of ${z.m}. What about the ${z.b} at the start?`], [(z.m + z.b) * f, `That is ${f} lots of figure 1. The start is only there once.`], [f + z.m + z.b, `Every step adds ${z.m}. How many steps are there?`], [r6(z.m + z.b + z.m * f), `That starts at figure 1 and takes ${f} more steps. Start at figure 0.`]])], `${LB(`Figure ${f}:`)} @0@`);
}
/* ---------- which figure? ---------- */
function prBack(level){
  if(level === "spicy"){ const z = patOf(level, (m, b) => m > 3 && b > 0), n = rnd(9, 24), r = rnd(1, z.m - 1), t = yv(z.m, z.b, n) + r; return NUMQ(patM(level, z, "lo", { cat:"pr-back", key:"lo" + z.id, q:`You have ${t} ${nx(z.id, 2)}. What is the biggest figure you can make, and how many are left over?`, start:"card", stop:"off", land:"sh", only:["off", "sh"], why:() => `Take off the start: ${t} ${MINUS} ${z.b} = ${t - z.b}. Then ${t - z.b} ÷ ${z.m} is ${n} lots, with ${r} left over. So it is <b>figure ${n}</b>, and <b>${r}</b> ${r === 1 ? "is" : "are"} left.` }, { tab:2, y:t }), [Fn(n, { al:"The figure", w:"sm" }, [[n + 1, `Figure ${n + 1} needs ${yv(z.m, z.b, n + 1)}. That is too many.`], [Math.floor(t / z.m), "Take the start off before you divide."]]), Fn(r, { al:"How many are left over", w:"sm" }, [[z.m - r, `That is how many more you need for figure ${n + 1}.`]])], `${LB("Figure:")} @0@|${LB("Left over:")} @1@`); }
  const z = patOf(level, (m, b) => b > 0), n = level === "sweet" ? rnd(5, 9) : level === "mild" ? rnd(8, 15) : rnd(20, 60), t = yv(z.m, z.b, n); return NUMQ(patM(level, z, "bk", { cat:"pr-back", key:"b" + z.id, q:`Which figure has ${t} ${nx(z.id, 2)}?`, start:"card", stop:"off", help:["off"], land:"sh", only:["off", "sh"], calc:level === "medium", why:() => `Take off the start: ${t} ${MINUS} ${z.b} = ${t - z.b}. How many lots of ${z.m} is that? ${t - z.b} ÷ ${z.m} = <b>${n}</b>.` }, { tab:2, y:t }), [Fn(n, { al:"The number of the figure", w:"sm" }, [[t - z.b, `Now how many lots of ${z.m} is that?`], [n + 1, `Figure ${n + 1} has ${yv(z.m, z.b, n + 1)}.`], [n - 1, `Figure ${n - 1} has ${yv(z.m, z.b, n - 1)}. One more step.`], isInt(t / z.m) ? [t / z.m, "Take the start off first."] : null])], `${LB("Figure")} @0@`);
}
/* ---------- twice as many? ---------- */
function prDbl(level){
  if(level === "medium"){ const e = (m, b) => [eqP(m, b), b ? "n" : "y", b ? `Try it: figure 5 has ${5 * m + b}, and figure 10 has ${10 * m + b}. Twice ${5 * m + b} is ${10 * m + 2 * b}.` : `Figure 5 has ${5 * m}, and figure 10 has ${10 * m}: twice as many.`], a = shuffle([3, 4, 5, 6, 7]), L = shuffle([e(a[0], 0), e(a[1], pick([1, 2, 5])), e(a[2], 0), e(a[3], pick([-1, 3, 4]))]); return SORTQ({ cat:"pr-dbl", key:"dr", keep:true, q:"Here are four rules. Does figure 10 have exactly twice as many as figure 5?", nudge:`Put 5 in, and then 10. Is ${LP.Y} twice as big?`, why:() => whyN(L.map(z => z[2])) + `<span class="whyN">Doubling works only when there is nothing in figure 0.</span>` }, L.map(z => [z[0], z[1]]), [["y", "Yes, twice"], ["n", "No"]]); }
  if(level === "spicy"){ const m = rnd(3, 9), b = rnd(1, 9), n = rnd(4, 8), a = m * n + b, c = 2 * m * n + b; if(b === m) return null; return NUMQ({ cat:"pr-dbl", key:"dz" + m + b, q:`The same number is added each time. Figure ${n} has ${a} tiles, and figure ${2 * n} has ${c}. How many are in figure 0?`, pic:"", why:() => `Twice figure ${n} is ${2 * a}. That has the start in it twice, and figure ${2 * n} has it only once. So the start is ${2 * a} ${MINUS} ${c} = <b>${b}</b>.` }, [Fn(b, { al:"Figure 0", w:"sm" }, [[c - a, `That is ${n} steps. Take it off figure ${n}.`], [m, "That is the step. How many are there before any steps?"], [0, `If figure 0 had nothing, figure ${2 * n} would have ${2 * a}.`]])], `${LB("Figure 0:")} @0@`); }
  const z = patOf(level, (m, b) => b > 0), n = pick([4, 5, 6]), a = yv(z.m, z.b, n), c = yv(z.m, z.b, 2 * n); return NUMQ(patM(level, z, "fa", { cat:"pr-dbl", key:"d" + z.id, q:`Figure ${n} of this pattern has ${a} ${nx(z.id, 2)}. How many does figure ${2 * n} have?`, start:"card", stop:"gu", land:"val", only:["gu", "two", "val"], stepT:{ gu:["Twice as many?", `Put two of figure ${n} together. Is anything there twice?`] }, calc:false, why:() => `Two of figure ${n} make ${2 * a}, but then the ${BS(z.b)} at the start ${thW(z.b)} there twice. Take one lot off: ${2 * a} ${MINUS} ${z.b} = <b>${c}</b>.` }, { tab:2, n }), [Fn(c, { al:`Figure ${2 * n}`, w:"sm" }, [[2 * a, `That counts the ${z.b} at the start twice. It is only there once.`], [a + z.m, `That is figure ${n + 1}. How many steps is it to figure ${2 * n}?`], [2 * n * z.m, `That leaves out the ${z.b} at the start.`]])], `${LB(`Figure ${2 * n}:`)} @0@`);
}
/* ---------- figure 1 or zero? ---------- */
const TWQ = [(f, m) => [`${pick(PEOPLE)} has $${f}, and saves $${m} every week. After ${LP.X} weeks there is $${LP.Y}.`, "The savings"], (f, m) => [`A plant is ${f} cm tall today. It grows ${m} cm every week. After ${LP.X} weeks it is ${LP.Y} cm tall.`, "The plant"], (f, m) => [`A tank has ${f} L in it. A tap adds ${m} L every minute. After ${LP.X} minutes there are ${LP.Y} L.`, "The tank"]];
function prTwo(level){
  const m = rnd(3, level === "mild" ? 5 : 7); let b; do b = level === "spicy" ? rnd(-3, -1) : rnd(1, 5); while(b === m || m + b < 2); const f = m + b, c = rnd(0, 2), L = upTo(4).map(i => f + i * m), [st, nm] = TWQ[c](f, m), opt = (M_, B_, w) => [eqP(M_, B_), w];
  return FORMQ(fzQ({ tab:3, kind:"tw", m, f, c, l:LVE[level] }, { cat:"pr-two", key:"tw" + m + b, q:`A pattern goes ${L.join(", ")}, … and its first figure is <b>figure 1</b>. ${st} Which rule is which?`, pic:"", start:"card", stop:"pz", land:"cr", only:["pz", "pr", "sl", "cr", "why"], why:() => `In the pattern, ${f} goes with ${xe(1)}, so figure 0 has ${f} ${MINUS} ${m} = ${vs(b)}: ${eqC(m, b)}. In the other one, ${f} is there when ${xe(0)}: ${eqC(m, f)}.` }), [rowPick("The pattern", [opt(m, b), opt(m, f, `${f} is figure 1, not figure 0.`), opt(1, m, `${m} is added every time, so ${LP.X} is multiplied by ${m}.`)]), rowPick(nm, [opt(m, f), opt(m, b, `${f} is there when ${xe(0)}. Nothing has been added yet.`), opt(f, m, "The start and the step have changed places.")])]);
}
/* ---------- going down ---------- */
function prDown(level){
  const M_ = level === "mild" ? [2, 5] : level === "medium" ? [3, 8] : [4, 9]; let s, m; do { s = rnd(level === "mild" ? 14 : 25, level === "mild" ? 26 : level === "medium" ? 60 : 95); m = rnd(...M_); } while(Math.floor(s / m) < 3 || Math.floor(s / m) > 12 || level !== "mild" && s % m === 0); const n = Math.floor(s / m), r = s % m;
  if(level === "medium" || level === "spicy" && half()){ const T = pick([`There are ${s} blocks in a box. You take out ${m} each time.`, `A tank holds ${s} L of water. It loses ${m} L every hour.`, `You have $${s}. Every ride costs $${m}.`]), W_ = T.startsWith("There") ? ["times", "blocks are left"] : T.startsWith("A tank") ? ["hours", "litres are left"] : ["rides", "dollars are left"]; return EQX(fzQ({ tab:3, kind:"dn", s, m, l:"med" }, { cat:"pr-down", key:"de" + s + m, q:`${T} After ${LP.X} ${W_[0]}, ${LP.Y} ${W_[1]}. Write the equation.`, pic:"", start:"card", stop:"two", land:"eq", only:["two", "stop", "eq"], help:["two"], why:() => `Start with ${BS(s)}, and take away ${OS(m)} each time: ${eqC(-m, s)}.` }), -m, s, [[m, -s, `That takes ${s} away. Start with ${s}, and take ${m} away each time.`], [s, -m, `That is ${s} lots of ${LP.X}. ${s} is only there once, at the start.`], [m, s, `That goes up. ${m} is taken away each time.`]]); }
  if(level === "spicy"){ return NUMQ({ cat:"pr-down", key:"dn" + s + m, q:`There are ${s} L of paint, and every room takes ${m} L. The rule is ${eqP(-m, s)}. What is the biggest ${LP.X} that makes sense, and how much paint is left then?`, pic:"", why:() => `Try ${xe(n)}: ${s} ${MINUS} ${m} × ${n} = ${r}. For ${xe(n + 1)} the rule gives ${vs(r - m)}, and you can’t have less than nothing. So <b>${n}</b> rooms, and <b>${r}</b> L ${r === 1 ? "is" : "are"} left.` }, [Fn(n, { al:"The biggest x", w:"sm" }, [[n + 1, `Then the rule gives ${vs(r - m)}. There isn’t enough paint.`]]), Fn(r, { al:"How much is left", w:"sm", unit:"L" }, [[m - r, `That is how much more you need for another room.`]])], `<span class="nw">${LP.X} = @0@</span>|${LB("Left:")} @1@`); }
  return NUMQ(fzQ({ tab:3, kind:"dn", s, m, l:LVE[level] }, { cat:"pr-down", key:"dt" + s + m, q:`There are ${s} blocks. You take away ${m} each time. How many times can you do it, and how many blocks are left then?`, pic:"", start:"card", stop:"two", help:["two"], land:"stop", only:["two", "stop", "eq", "past"], calc:false, why:() => `${n} lots of ${m} make ${n * m}, and ${s} ${MINUS} ${n * m} = ${r}. ${r ? `${r} ${r === 1 ? "is" : "are"} not enough to take ${m} again` : "Then there are none left"}. So <b>${n}</b> times, and <b>${r}</b> left.` }), [Fn(n, { al:"How many times", w:"sm" }, [[n + 1, `${n + 1} lots of ${m} are ${(n + 1) * m}. There aren’t that many.`], [s - m, "That is what is left after one time."]]), Fn(r, { al:"How many are left", w:"sm" }, [[m - r, `How many are left over from ${s}?`]])], `${LB("Times:")} @0@|${LB("Blocks left:")} @1@`);
}
/* ---------- which pattern is it? ---------- */
function prPic(level){
  const P_ = level === "sweet" ? BYL.sweet.concat(["dotArray", "tables"]) : BYL.medium.concat(["sun", "tables", "stairOutline"]), z = (() => { const id = pick(P_.filter(i => ST.mP(i) > 1 && ST.bP(i) > 0)); return { id, m:ST.mP(id), b:ST.bP(id) }; })(), O_ = shuffle([...new Set(BYL.sweet.concat(BYL.mild, BYL.medium, ["dotArray", "sun", "arch"]))].filter(i => i !== z.id && !(ST.mP(i) === z.m && ST.bP(i) === z.b))), sm = O_.filter(i => ST.mP(i) === z.m), st = O_.filter(i => ST.bP(i) === z.b), one = O_.filter(i => ST.cntP(i, 1) === z.m + z.b), W3 = [...new Set([sm[0], st[0], one[0]].concat(O_))].filter(Boolean).slice(0, 2);
  const why = i => { const m = ST.mP(i), b = ST.bP(i); return m === z.m ? `The step is right, but there ${thW(b)} ${vs(b)} in its figure 0.` : `That one adds ${m} each time.`; }, sv = i => ({ svg:LP.figs(i, [1, 2, 3], { W:300, h:104, cap:22, fs:13, gap:14, mn:52 }), name:ST.PATS[i].name });
  return MC(Object.assign({ cat:"pr-pic", key:"p" + z.id, gph:true, q:level === "sweet" ? `Which pattern has ${z.b} at the start, and ${z.m} more each time?` : `Which pattern follows the rule ${eqP(z.m, z.b)}?`, pic:"", why:() => `Figure 1 has to have ${z.m} + ${z.b} = ${z.m + z.b}, and ${z.m} more are added each time.` }, optsD([[sv(z.id)]].concat(W3.map(i => [sv(i), why(i)])), 3)));
}
/* ---------- the same each time, or not? ---------- */
function prLin(level){
  const ln = (m, b, n) => upTo(n || 4).map(i => vs(yv(m, b, i))).join(", "), YS = (m, b) => [ln(m, b) + ", …", "y", `${sgn(m)} each time.`], NO = [["1, 4, 9, 16, …", "+3, then +5, then +7."], ["2, 4, 8, 16, …", "+2, then +4, then +8: it doubles."], ["1, 3, 6, 10, …", "+2, then +3, then +4."], ["2, 6, 12, 20, …", "+4, then +6, then +8."], ["3, 6, 12, 24, …", "+3, then +6, then +12: it doubles."]], ND = [["20, 19, 17, 14, …", `${sgn(-1)}, then ${sgn(-2)}, then ${sgn(-3)}.`], ["64, 32, 16, 8, …", "It halves each time, so less and less is taken away."], ["1, 1.5, 2.5, 4, …", "+0.5, then +1, then +1.5."]];
  if(level === "spicy"){ const T = (P, k, w) => [LP.prs(P), k, w], m = rnd(2, 6), b = rnd(1, 9), dn = rnd(2, 5), g = pick([[0, 1, 3, 6], [1, 2, 4, 8], [0, 2, 3, 7]]), A = [T(ptsOf(m, b, g), "y", `${LP.X} doesn’t go up evenly, but ${LP.Y} always goes up by ${m} for each 1.`), T(ptsOf(-dn, 30, [0, 2, 3, 5]), "y", `${LP.Y} always goes down by ${dn} for each 1.`), T([0, 1, 2, 3].map(x => [x, x * x + b]), "n", "+1, then +3, then +5."), T([[1, m], [2, 2 * m], [4, 3 * m], [8, 4 * m]], "n", `${LP.Y} goes up by ${m} each time, but ${LP.X} goes up by 1, then 2, then 4.`)], L = shuffle(A); return SORTQ({ cat:"pr-lin", key:"ls", keep:true, q:`Does ${LP.Y} change by the same amount for every 1 across? Look at ${LP.X} as well.`, nudge:`How much does ${LP.X} go up by each time?`, why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "The same"], ["n", "Not the same"]]); }
  const up = YS(rnd(2, 6), rnd(1, 9)), dn = YS(-rnd(2, 5), rnd(18, 30)), hf = YS(pick([.5, 1.5, 2.5]), rnd(1, 5)), n1 = shuffle(NO), n2 = shuffle(ND), P = z => [z[0], "n", z[1]], L = shuffle(level === "sweet" ? [up, P(n1[0]), YS(rnd(3, 7), 0)] : [up, dn, hf, P(n1[0]), P(n2[0])].slice(1)); return SORTQ({ cat:"pr-lin", key:"ls", keep:true, q:"Is the same number added or taken away each time?", nudge:"Work out what happens from each number to the next one.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "The same each time"], ["n", "Not the same"]]);
}
/* ---------- what went wrong? ---------- */
const PRM = {
  one:l => { const z = patOf(l === "sweet" ? "sweet" : "mild", (m, b) => b > 0), f = z.m + z.b; return { q:`“Figure 1 has ${f} ${nx(z.id, f)}, so figure 10 has 10 × ${f} = ${10 * f}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`The ${z.b} at the start ${thW(z.b)} counted ten times`], ["It should be 10 + " + f, `Then only one is added each time. This pattern adds ${z.m}.`], [`${10 * f} is right, but it has to be counted to be sure`, `Try figure 2: is it 2 × ${f} = ${2 * f}? It has ${2 * z.m + z.b}.`]], w:`Figure 10 has 10 lots of ${z.m}, and the ${z.b} at the start once: ${10 * z.m + z.b}.` }; },
  add:l => { const z = patOf(l === "sweet" ? "sweet" : "mild", (m, b) => m > 1); return { q:`“${z.m} are added each time, so the rule is ${eqP(1, z.m)}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`Figure ${LP.X} has ${LP.X} lots of ${z.m}, so ${LP.X} is multiplied by ${z.m}`], (z.b ? [`The rule should be ${eqP(1, z.m + z.b)}`, `Try ${xe(2)}: that gives ${2 + z.m + z.b}. Figure 2 has ${2 * z.m + z.b}.`] : [`It should be ${LP.eq(1, z.m, { f:1 })}, with the ${z.m} first`, `You can add in any order. That is the same rule.`]), [`The ${z.m} should be the start`, `Go back one step from figure 1. ${z.b ? `There ${thW(z.b)} ${z.b}` : "There is nothing"} at the start.`]], w:`${eqP(1, z.m)} adds ${z.m} only once, however big ${LP.X} is. The rule is ${eqP(z.m, z.b)}.` }; },
  st1:() => { const z = patOf("mild", (m, b) => b > 0), f = z.m + z.b; return { q:`“It starts at ${f} and goes up by ${z.m}, so the rule is ${eqP(z.m, f)}.”`, pic:LP.seq([1, 2, 3, 4].map(n => yv(z.m, z.b, n)), { from:1 }), L:[[`${f} is figure 1. The start is figure 0`], ["The start and the step have changed places", `${LP.X} is multiplied by the step, and ${z.m} is the step. That part is right.`], [`The step isn’t ${z.m}`, `Check: ${2 * z.m + z.b} ${MINUS} ${f} = ${z.m}.`]], w:`Go back one step: ${f} ${MINUS} ${z.m} = ${z.b}. The rule is ${eqP(z.m, z.b)}.` }; },
  dbl:() => { const z = patOf("mild", (m, b) => b > 0), a = 5 * z.m + z.b; return { q:`“Figure 5 has ${a}, so figure 10 has twice as many: ${2 * a}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`The ${z.b} at the start ${thW(z.b)} counted twice`], [`Figure 10 has 5 more than figure 5: ${a + 5}`, `It is 5 more steps, and each step adds ${z.m}.`], ["Only even figures can be doubled", "Try figure 2 and figure 4."]], w:`Figure 10 has twice as many steps, but only one start: ${2 * a} ${MINUS} ${z.b} = ${2 * a - z.b}.` }; },
  gap:() => { const m = rnd(3, 6), b = rnd(2, 9), Y = v => m * v + b; return { q:`“${LP.Y} goes from ${Y(2)} to ${Y(5)}, so the step is ${3 * m}.”`, pic:TBL([2, 5, 8], [Y(2), Y(5), Y(8)]), L:[[`${LP.X} went up by 3, so ${3 * m} is three steps`], [`The step is ${Y(5) - Y(2) + 1}`, `Check: ${Y(5)} ${MINUS} ${Y(2)} = ${3 * m}. That part is right.`], ["A table with gaps in it doesn’t have a step", `It does: how much is it for each 1 that ${LP.X} goes up?`]], w:`${3 * m} for 3 steps is ${m} for each one.` }; },
  back:() => { const z = patOf("medium", (m, b) => b > 0 && m > 2), n = rnd(9, 20), t = n * z.m + z.b; if(isInt(t / z.m)) return null; return { q:`“${t} ${nx(z.id, 2)}, and ${z.m} each time: ${t} ÷ ${z.m} isn’t a whole number. So no figure has ${t}.”`, pic:figP3(z.id), o:{ pic2:figP3(z.id, { col:"st" }) }, L:[[`The ${z.b} at the start ${thW(z.b)} still in the ${t}`], [`${t} should be multiplied by ${z.m}`, `We know how many there are, and want the figure. So go backwards.`], ["The answer can be a figure like 9.3", "Figures are whole numbers: figure 1, figure 2 …"]], w:`Take the start off first: ${t} ${MINUS} ${z.b} = ${t - z.b}, and ${t - z.b} ÷ ${z.m} = ${n}. It is figure ${n}.` }; },
  past:() => { const m = rnd(4, 8), n = rnd(4, 7), r = rnd(1, m - 1), s = m * n + r; return { q:`“There are ${s} blocks, and I take ${m} each time. After ${n + 1} times the rule says ${vs(r - m)}, so ${m - r} ${m - r === 1 ? "is" : "are"} left.”`, L:[[`${vs(r - m)} means there weren’t enough blocks to do it again`], [`The rule is wrong: it should never go below zero`, "The rule keeps going. The blocks don’t."], [`${m - r} is right, but it needs a negative sign`, "You can’t have fewer than no blocks."]], w:`After ${n} times there ${r === 1 ? "is" : "are"} ${r} left, and that isn’t enough to take ${m} again. So it stops there.` }; }
};
const prMis = misQ("pr-mis", PRM, { sweet:["one", "add"], mild:["one", "add", "st1", "dbl"], medium:["st1", "dbl", "gap", "back"], spicy:["gap", "back", "past"] });
const PR_PLAN = () => ({ sweet:[prAdd, prZero, prTable, prWords, prFar, prBack, prLin, prPic, prEqn, prMis], mild:[prZero, prTable, prWords, prEqn, prFar, prBack, prDbl, prDown, prTwo, prMis], medium:[prZero, prTable, prEqn, prFar, prBack, prDbl, prTwo, prDown, prLin, prMis], spicy:[prEqn, prTable, prBack, prZero, prTwo, prDown, prPic, prFar, prLin, or2(prMis, prDbl)] });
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
