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
ENG.bt = (function(HOOK){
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
     WHAT'S BETWEEN?: settings
     ===================================================================== */
  const STORE = "mmt.whatsBetween.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Where is it?", 2:"Put it there", 3:"The hidden point", 4:"What do they share?" };
  const SET0 = { tab:1, lev:"mix", form:"auto", team:"one", what:true };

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


  /* =====================================================================
     THE QUESTIONS.  A coordinate is rat(n, d), kept exactly
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], LEVS = ["sweet", "mild", "med", "spicy"], W = n => rat(n, 1), hf = Math.random, sgn = () => hf() < .5 ? -1 : 1;
  const same = (a, b) => Math.abs(a - b) < 1e-5, sameP = (p, q) => same(p[0], q[0]) && same(p[1], q[1]), val = P => P.map(r => r.v);
  /* a number with parts of size 1/c that isn't a whole number, from lo to hi, never too close to zero */
  const btw = (c, lo, hi, neg) => { for(;;){ const n = rnd(lo * c, hi * c); if(n % c) return rat(neg && hf() < .55 ? -n : n, c); } }, wh = (lo, hi, neg) => W(rnd(lo, hi) * (neg && hf() < .5 ? -1 : 1));
  const FR3 = { f:1 };

  /* ---------------- tab 1: read a point ---------------- */
  function mk1(l){
    const P = (x, y, o) => Object.assign({ kind:"rd", p:hf() < .5 ? [x, y] : [y, x] }, o), away = f => { let q; do q = f(); while(same(Math.abs(q.p[0].v), Math.abs(q.p[1].v))); return q; };
    const F = () => hf() < .5 ? 1 : 0;
    const s1 = () => away(() => P(btw(2, 1, 7), wh(1, 5), { q1:1, f:F() })), s2 = () => away(() => P(btw(2, 1, 5), btw(2, 1, 5), { q1:1, f:F() })), s3 = () => P(btw(2, 1, 5), W(0), { q1:1, f:F() });
    const m1 = () => away(() => P(btw(2, 1, 5, 1), btw(2, 1, 5, 1), { f:F() })), m2 = () => { let q; do q = m1(); while(q.p[0].v > 0 && q.p[1].v > 0); return q; }, m3 = () => P(btw(2, 1, 5, 1), W(0), { f:F() }), m4 = () => away(() => P(btw(2, 1, 5, 1), wh(1, 5, 1), { f:F() }));
    const d1 = () => { let q; do q = away(() => P(btw(10, 1, 5, 1), btw(10, 1, 5, 1))); while(q.p[0].v > 0 && q.p[1].v > 0 || q.p.some(r => r.d < 5)); return q; }, d2 = () => { let q; do q = away(() => P(btw(4, 1, 5, 1), btw(4, 1, 5, 1), { f:1 })); while(!q.p.some(r => r.d === 4)); return q; }, d3 = () => P(btw(10, 1, 5, 1), W(0));
    const t1 = () => { let q; do q = away(() => P(btw(3, 1, 5, 1), btw(3, 1, 5, 1), FR3)); while(q.p[0].v > 0 && q.p[1].v > 0); return q; }, t2 = () => ({ kind:"rd", p:shuffle([hun(), btw(10, 1, 4, 1)]) });
    const sc = d => () => { const S2 = [[2, 5], [5, 5], [20, 5], [4, 5], [50, 2], [10, 2], [.5, 2], [.2, 5]], a = pick(S2), b = d ? pick(S2.filter(z => z !== a)) : a, h = () => { let n; do n = rnd(2, 11); while(n === 10); return rat(n * sgn(), 2); }; let p; do p = [h(), h()]; while(same(Math.abs(p[0].v), Math.abs(p[1].v)) || p.every(r => r.d === 1)); return { kind:"sc", p, s:[a[0], b[0]], ev:a[1] === b[1] ? a[1] : 5, }; };
    return { sweet:[s1, s1, s2, s3], mild:[m2, m2, m4, m3], med:[d1, d1, d2, d3], spicy:[t1, t2, t2, sc(0), sc(1)] }[l];
  }
  /* 2.74: hundredths, not close to a tenth's end */
  const hun = () => rat((rnd(1, 4) * 100 + rnd(1, 8) * 10 + pick([2, 3, 4, 6, 7, 8])) * sgn(), 100);
  /* ---------------- tab 2: plot a point ---------------- */
  function mk2(l){
    const pl = (L, o) => () => { const q = pick(L)(); return Object.assign({}, q, { kind:"pl" }, o); }, one = f => () => Object.assign(f(), { kind:"pl" });
    const base = mk1(l === "spicy" ? "med" : l), tw = (lo, hi, neg) => () => { let a, b; do { a = rnd(lo, hi) * (neg ? sgn() : 1); b = rnd(lo, hi) * (neg ? sgn() : 1); } while(Math.abs(a) === Math.abs(b)); return { kind:"tw", p:[W(a), W(b)], q1:neg ? 0 : 1 }; }, ax = neg => () => { const a = rnd(2, 5) * (neg ? -1 : 1); return { kind:"tw", ax:1, p:[W(0), W(a)], q1:neg ? 0 : 1 }; };
    const rc = c => () => { let x0, x1, y0, y1; do { x0 = rnd(-5 * c, 2 * c); x1 = x0 + rnd(3 * c, 7 * c); y0 = rnd(-5 * c, 2 * c); y1 = y0 + rnd(2 * c, 6 * c); } while(x1 > 5 * c || y1 > 5 * c || x0 % c === 0 || y0 % c === 0 || x0 * x1 >= 0 || y0 * y1 >= 0 || x0 === y0); return { kind:"rc", r:[x0, x1, y0, y1].map(n => rat(n, c)), w:rnd(0, 3) }; };
    const ft = () => { const SC = [.2, .5, 1, 2, 5, 10, 20, 50], i = pick([1, 2, 3, 4, 5, 6, 6, 5]), s = SC[i], lo = 6 * SC[i - 1] / s, big = pick([8, 9, 11, 12].filter(n => n / 2 > lo + .01)); let T; do { T = [[big * sgn(), rnd(2, 9) * sgn()], [rnd(2, 9) * sgn(), rnd(3, 11) * sgn()], [rnd(1, 11) * sgn(), rnd(2, 8) * sgn()]].map(z => hf() < .5 ? z : [z[1], z[0]]); } while(new Set(T.map(z => Math.sign(z[0]) + "/" + Math.sign(z[1]))).size < 3 || T.every(z => z[0] % 2 === 0 && z[1] % 2 === 0) || T.some(z => Math.abs(z[0]) === Math.abs(z[1]))); return { kind:"ft", s:[s, s], P:shuffle(T).map(z => z.map(n => rat(n, 2))) }; };
    return { sweet:[one(base[0]), one(base[0]), tw(1, 6), ax(0)], mild:[one(base[0]), one(base[0]), tw(1, 5, 1), ax(1)], med:[one(base[0]), one(base[0]), one(base[2]), rc(2), rc(10)], spicy:[ft, ft, rc(10), () => Object.assign(pick(mk1("spicy").slice(0, 2))(), { kind:"pl" })] }[l];
  }
  /* ---------------- tab 3: the hidden point ---------------- */
  const mk3 = l => ({ sweet:[() => ({ kind:"hu", c:1, q1:1, p:[W(rnd(0, 8)), W(rnd(0, 8))] })], mild:[() => ({ kind:"hu", c:2, p:[rat(rnd(-9, 9), 2), rat(rnd(-9, 9), 2)] })], med:[() => ({ kind:"hu", c:10, p:[btw(10, 0, 4, 1), btw(10, 0, 4, 1)] })], spicy:[() => ({ kind:"hu", c:10, bare:1, p:[btw(10, 0, 4, 1), btw(10, 0, 4, 1)] })] })[l];
  /* ---------------- tab 4: points with a rule.  y = mx + b, or x is always a ---------------- */
  const RL = (n, d, b) => ({ m:[n, d], b }), VR = a => ({ v:a }), mOf = r => r.m[0] / r.m[1], yAt = (r, x) => r6(r.m[0] * x / r.m[1] + r.b), fitsR = (r, p) => r.v != null ? same(p[0], r.v) : Math.abs(yAt(r, p[0]) - p[1]) < 1e-5;
  const xI = `<span class="cX lvv">x</span>`, yI = `<span class="cY lvv">y</span>`, N = v => `<span class="nw">${vs(v, 3)}</span>`;
  function sayR(r){
    if(r.v != null) return `${xI} is always ${N(r.v)}`; const m = mOf(r), b = r.b, mo = b > 0 ? "more" : "less", a = N(Math.abs(b));
    if(m === 0) return `${yI} is always ${N(b)}`; if(m === 1) return b ? `${yI} is ${a} ${mo} than ${xI}` : `${yI} is the same as ${xI}`; if(m === -1) return b ? `${xI} and ${yI} add to ${N(b)}` : `${yI} is the opposite of ${xI}`;
    const t = m === 2 ? `double ${xI}` : m === .5 ? `half of ${xI}` : `${N(m)} times ${xI}`; return b ? `${yI} is ${a} ${mo} than ${t}` : `${yI} is ${t}`;
  }
  /* how y is worked out from x, in a sentence that is true */
  function calcR(r, x){
    if(r.v != null) return `${xI} is always ${N(r.v)}, whatever ${yI} is`; const m = mOf(r), b = r.b, y = yAt(r, x), X = N(x), Y = N(y), a = N(Math.abs(b)), mo = b > 0 ? "more" : "less";
    if(m === 0) return `${yI} is always ${N(b)}, whatever ${xI} is`; if(m === 1) return b ? `${a} ${mo} than ${X} is ${Y}` : `${yI} is the same as ${xI}, so it is ${Y}`; if(m === -1) return b ? `${X} and ${Y} add to ${N(b)}` : `the opposite of ${X} is ${Y}`;
    const t = m === 2 ? `double ${X}` : m === .5 ? `half of ${X}` : `${N(m)} times ${X}`; return b ? `${t} is ${N(r6(m * x))}, and ${a} ${mo} than that is ${Y}` : `${t} is ${Y}`;
  }
  function mk4(l){
    const R1 = (L, o) => () => Object.assign({ kind:"ru", r:pick(L)() }, o), k = (a, b) => rnd(a, b) * sgn();
    const wt = () => { const r = pick([() => RL(1, 1, k(1, 3)), () => RL(-1, 1, pick([-2, 1, 2, 3, 4])), () => RL(2, 1, k(0, 2) || 0), () => RL(1, 2, k(0, 2) || 0), () => RL(-1, 1, 0), () => RL(2, 1, 1)])(); return { kind:"wh", r, n:rnd(0, 1e6) }; };
    return { sweet:[R1([() => RL(0, 1, rnd(2, 5)), () => RL(1, 1, 0), () => VR(rnd(2, 6)), () => RL(1, 1, rnd(1, 3))], { q1:1 })], mild:[R1([() => RL(1, 1, k(1, 3)), () => RL(1, 1, k(1, 3)), () => VR(-rnd(1, 4)), () => RL(0, 1, -rnd(1, 4))])], med:[R1([() => RL(-1, 1, rnd(1, 5)), () => RL(-1, 1, 0), () => RL(2, 1, 0), () => RL(1, 2, 0), () => RL(-1, 1, rnd(1, 5))])], spicy:[wt, wt, R1([() => RL(2, 1, pick([1, -1, 2, -2])), () => RL(1, 2, k(1, 2)), () => RL(-1, 1, -rnd(1, 3))])] }[l];
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"rd", p:[rat(5, 2), W(4)], q1:1 }, mild:{ kind:"rd", p:[rat(-7, 2), rat(3, 2)] }, med:{ kind:"rd", p:[rat(27, 10), rat(-14, 10)] }, spicy:{ kind:"rd", p:[rat(274, 100), rat(16, 10)] } },
    2:{ sweet:{ kind:"tw", p:[W(2), W(5)], q1:1 }, mild:{ kind:"pl", p:[rat(-3, 2), rat(5, 2)] }, med:{ kind:"pl", p:[rat(-23, 10), rat(17, 10)] }, spicy:{ kind:"ft", s:[10, 10], P:[[rat(-8, 2), rat(3, 2)], [rat(6, 2), rat(-5, 2)], [rat(2, 2), rat(9, 2)]] } },
    3:{ sweet:{ kind:"hu", c:1, q1:1, p:[W(6), W(3)] }, mild:{ kind:"hu", c:2, p:[rat(-5, 2), rat(7, 2)] }, med:{ kind:"hu", c:10, p:[rat(-17, 10), rat(32, 10)] }, spicy:{ kind:"hu", c:10, bare:1, p:[rat(23, 10), rat(-38, 10)] } },
    4:{ sweet:{ kind:"ru", r:RL(1, 1, 2), q1:1 }, mild:{ kind:"ru", r:RL(1, 1, 2) }, med:{ kind:"ru", r:RL(-1, 1, 4) }, spicy:{ kind:"wh", r:RL(-1, 1, 3), n:5 } }
  };
  function atLev(t, l, i){ if(!LEVS.includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : pick({ 1:mk1, 2:mk2, 3:mk3, 4:mk4 }[t](l))(); return Object.assign({ tab:t, l }, q); }
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && hf() < .8); } lastL = l; let q; for(let i = 0; i < 4; i++){ q = atLev(t, l); if(q.kind !== lastK) break; } lastK = q.kind; return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 1 || t === 2 ? "sweet" : "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.p, q.P, q.r, q.s, q.f, q.w, q.n]);
  const okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-LIN-C-01", "Creates and displays number patterns and finds graphical solutions to problems involving linear relationships", false];

  /* ---------------- what follows from the question ---------------- */
  /* how many parts each square is cut into: the same both ways, unless the two numbers need different parts */
  const joinC = (a, b) => a === 1 ? b : b === 1 ? a : a % b === 0 ? a : b % a === 0 ? b : a * b === 10 ? 10 : 0;
  function cutsOf(L){ const [a, b] = [0, 1].map(i => L.reduce((m, p) => joinC(m, cutOf(p[i])) || Math.max(m, cutOf(p[i])), 1)); if(a === 100 || b === 100) return [100, 100]; const j = joinC(a, b); return j ? [j, j] : [a, b]; }
  const winQ = (P, q1) => { const M = i => Math.ceil(Math.max(5, ...P.map(p => Math.abs(p[i])))); if(q1) return { x0:-.75, x1:Math.max(8, M(0)) + .7, y0:-.75, y1:Math.max(6, M(1)) + .7, ax:0, ay:0 }; const m = Math.max(M(0), M(1)); return { x0:-m - .6, x1:m + .6, y0:-m - .6, y1:m + .6 }; };
  /* the square a point is in, with a little of what is around it */
  const mid = v => isInt(v) ? v : Math.floor(v) + .5, winZ = p => ({ x0:mid(p[0]) - .72, x1:mid(p[0]) + .72, y0:mid(p[1]) - .72, y1:mid(p[1]) + .72 });
  const mid10 = v => isInt(r6(v * 10)) ? v : (Math.floor(r6(v * 10)) + .5) / 10, winH = p => ({ x0:mid10(p[0]) - .078, x1:mid10(p[0]) + .078, y0:mid10(p[1]) - .078, y1:mid10(p[1]) + .078 });
  const frac = q => S.set.form === "dec" ? 0 : S.set.form === "frac" || q.f ? 1 : 0;
  function derive(q){
    const R = { sx:1, sy:1 }, K = q.kind; const f0 = L => frac(q) && L.flat().every(r => r.d === 1 || VF2[r.d]) || L.flat().some(r => r.d === 3) ? 1 : 0;
    if(K === "rd" || K === "pl" || K === "hu"){ const p = val(q.p), [cx, cy] = K === "hu" ? [q.c, q.c] : cutsOf([q.p]); Object.assign(R, { p, cx:Math.min(cx, 10), cy:Math.min(cy, 10), hun:cx === 100, f:f0([q.p]), w0:K === "hu" ? q.q1 ? { x0:-.75, x1:8.7, y0:-.75, y1:8.7, ax:0, ay:0 } : { x0:-5.6, x1:5.6, y0:-5.6, y1:5.6 } : winQ([p], q.q1 || q.own && p[0] >= 0 && p[1] >= 0 && Math.max(...p) <= 10), wz:winZ(p), zoom:cx > 1 }); if(R.hun) R.wh = winH(p); R.put = [{ n:"A", r:q.p, p }]; }
    if(K === "tw"){ const p = val(q.p); Object.assign(R, { p, cx:1, cy:1, f:0, w0:winQ([p, [p[1], p[0]]], q.q1), put:[{ n:"A", r:q.p, p }, { n:"B", r:[q.p[1], q.p[0]], p:[p[1], p[0]] }] }); }
    if(K === "rc"){ const [x0, x1, y0, y1] = q.r, C = [[x0, y1], [x1, y1], [x1, y0], [x0, y0]], o = [3, 0, 1, 2].map(i => C[(i + 1 + q.w) % 4]), c = cutsOf(C); Object.assign(R, { C:[o[0], o[1], o[2], o[3]], cx:c[0], cy:c[1], f:f0(C) }); R.put = [{ n:"D", r:o[3], p:val(o[3]) }]; R.p = R.put[0].p; R.w0 = winQ(C.map(val)); R.wz = winZ(R.p); R.zoom = true; R.gx = R.C.findIndex((z, i) => i < 3 && same(z[0].v, o[3][0].v)); R.gy = R.C.findIndex((z, i) => i < 3 && same(z[1].v, o[3][1].v)); }
    if(K === "sc" || K === "ft"){ const L = K === "sc" ? [q.p] : q.P; Object.assign(R, { sx:q.s[0], sy:q.s[1], cx:2, cy:2, f:0, w0:{ x0:-6.45, x1:6.45, y0:-6.45, y1:6.45 }, put:L.map((r, i) => ({ n:"ABC"[i], r, p:val(r) })) }); R.p = R.put[0].p; R.T = L.map(r => [0, 1].map(i => rat(r6(r[i].n * q.s[i]), r[i].d))); R.T.forEach(z => z.forEach(r => { r.v = r6(r.v); })); if(K === "ft") R.big = Math.max(...R.put.flatMap(z => z.p.map(Math.abs))); }
    if(K === "ru" || K === "wh"){ Object.assign(R, { r:q.r, cx:2, cy:2, f:0, w0:q.q1 ? { x0:-.75, x1:8.7, y0:-.75, y1:8.7, ax:0, ay:0 } : { x0:-6.45, x1:6.45, y0:-6.45, y1:6.45 }, rg:q.q1 ? [0, 8] : [-6, 6] }); Object.assign(R, midQ(q, R), oddQ(q, R)); if(K === "wh") Object.assign(R, whQ(q, R)); }
    if(K === "hu"){ R.rg = q.q1 ? [0, 8] : [-5, 5]; R.N = (R.rg[1] - R.rg[0]) * q.c + 1; R.par = Math.floor(Math.log2(R.N)) + 1; }
    if(!R.rg){ const m = Math.max(Math.floor(R.w0.x1), Math.floor(R.w0.y1)); R.rg = q.q1 || R.w0.x0 > -1 ? [0, m] : [-m, m]; }
    if(K !== "hu" && K !== "ru" && K !== "wh" && !R.T) R.T = R.put.map(z => z.r);
    return R;
  }
  const rgX = R => R.rg, rgY = R => [R.rg[0], Math.min(R.rg[1], Math.floor(R.w0.y1))];
  /* a place between the whole numbers for the question about 1.3, and a point to test */
  function seedOf(q){ let h = 11; for(const c of JSON.stringify(q.r) + (q.n || 0) + q.l) h = (h * 31 + c.charCodeAt(0)) >>> 0; return n => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 7) % n; }; }
  function inW(R, p){ return p[0] >= R.rg[0] && p[0] <= R.rg[1] && p[1] >= R.rg[0] && p[1] <= R.rg[1]; }
  function midQ(q, R){
    const g = seedOf(q), r = q.r; for(let i = 0; i < 400; i++){ const t = (R.rg[0] * 10 + g((R.rg[1] - R.rg[0]) * 10)) / 10, x = r6(t); if(isInt(x) || isInt(2 * x) || Math.abs(x) < .6) continue; if(r.v != null){ if(x > R.rg[0] && x < R.rg[1]) return { mx:x, mp:[r.v, x] }; continue; } if(mOf(r) === .5 && !isInt(r6(x * 5))) continue; const p = [x, yAt(r, x)]; if(inW(R, p) && Math.abs(p[1]) > .15 && (mOf(r) === 0 || !same(p[0], p[1]) || mOf(r) === 1 && !r.b)) return { mx:x, mp:p }; } return { mx:1.3, mp:[1.3, yAt(r, 1.3)] };
  }
  function oddQ(q, R){
    const g = seedOf(Object.assign({}, q, { n:77 })), r = q.r, yes = g(2) === 0; for(let i = 0; i < 600; i++){
      const x = r6(R.rg[0] + g((R.rg[1] - R.rg[0]) * 2 + 1) / 2); if(r.v != null){ if(isInt(x) || !x) continue; const o = yes ? [r.v, x] : [x, r.v]; if(inW(R, o) && fitsR(r, o) === yes) return { op:o, oy:yes }; continue; }
      if(isInt(x)) continue; const y = yAt(r, x), o = yes ? [x, y] : g(3) === 0 && mOf(r) !== -1 ? [y, x] : [x, mOf(r) === 1 && r.b ? r6(x - r.b) : mOf(r) === -1 && r.b ? r6(r.b + x) : mOf(r) === 2 ? r6(x + 2 + r.b) : r6(y + (g(2) ? 1 : -1))]; if(inW(R, o) && fitsR(r, o) === yes && !(R.mp && sameP(o, R.mp)) && isInt(r6(o[1] * 4)) && isInt(r6(o[0] * 4))) return { op:o, oy:yes };
    } const o = [R.rg[0] + 1.5, r.v != null ? 1 : yAt(r, R.rg[0] + 1.5)]; return { op:o, oy:fitsR(r, o) };
  }
  /* the points to look at, and three rules that each fit one of them but not all of them */
  function whQ(q, R){
    const g = seedOf(q), r = q.r, P = []; for(let i = 0; i < 3000 && P.length < 5; i++){ if(i % 60 === 59) P.length = 0; const x = r6(R.rg[0] + g(25) / 2), p = [x, yAt(r, x)]; const w = isInt(p[0]) && isInt(p[1]); if(inW(R, p) && isInt(2 * p[1]) && !P.some(z => Math.abs(z[0] - x) < 1) && P.filter(z => (isInt(z[0]) && isInt(z[1])) === w).length < 3 && Math.abs(p[1]) <= 6) P.push(p); } P.sort((a, b) => a[0] - b[0]);
    const C = []; P.forEach(p => { const d = r6(p[1] - p[0]), s = r6(p[0] + p[1]); if(isInt(d)) C.push(RL(1, 1, d)); if(isInt(s)) C.push(RL(-1, 1, s)); if(isInt(p[1])) C.push(RL(0, 1, p[1])); if(isInt(p[0])) C.push(VR(p[0])); if(same(p[1], 2 * p[0]) && p[0]) C.push(RL(2, 1, 0)); if(same(p[1], p[0] / 2) && p[0]) C.push(RL(1, 2, 0)); const e = r6(p[1] - 2 * p[0]); if(isInt(e) && Math.abs(e) <= 3) C.push(RL(2, 1, e)); });
    const L = [], key = z => sayR(z), sd = new Set([key(r)]); C.sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)); for(let i = 0; i < 200 && L.length < 3; i++){ const z = C[g(C.length)], k = key(z); if(sd.has(k) || P.every(p => fitsR(z, p)) || L.some(w => (w.v != null) === (z.v != null) && (w.v != null || mOf(w) === mOf(z)) && i < 120)) continue; sd.add(k); L.push(z); }
    return { P, L };
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  const REVEAL = ["btw", "tn", "x", "y", "pair", "sq", "sqy", "way", "swap", "eq", "onax", "dx", "dy", "sc", "line", "mid", "odd", "whr"];
  const STEPS = { rd:stepsRd, sc:stepsSc, pl:stepsPl, tw:stepsTw, rc:stepsRc, ft:stepsFt, hu:stepsHu, ru:stepsRu, wh:stepsRu };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, keep:true, why:{} }), liveS = tip => liveD({});
  const RLw = v => v > 0 ? "right" : "left", UDw = v => v > 0 ? "up" : "down", between = (a, b) => `${N(a)} and ${N(b)}`;
  /* wrong readings that people really make, each with what went wrong */
  function wrongC(r, c, f, i){
    const v = r.v, T = x => cH(x, f), L = [], put = (z, why) => { if(z && !same(z.v, v) && !L.some(w => same(w[2], z.v))) L.push([T(z), why, z.v]); }, side = i ? "above" : "to the right of", oth = i ? "below" : "to the left of", back = i ? "lower" : "further left";
    if(c === 100){ const t = Math.trunc(r6(v * 10)) / 10, s = Math.sign(v), k = Math.round(Math.abs(v - t) * 100), T3 = x => rat(Math.round(x * 1000), 1000); put(T3(t + s * k / 1000), `That is ${k} thousandths past ${N(t)}. These small parts are hundredths.`); if(k !== 5) put(T3(t + s * (10 - k) / 100), `That counts from ${N(r6(t + s * .1))}. Count from ${N(t)}.`); put(T3(t + s * k / 10), `That is ${k} tenths past ${N(t)}. It has to be before ${N(r6(t + s * .1))}.`); return L.map(z => z.slice(0, 2)); }
    if(isInt(v)){ if(v) put(W(-v), `The point is ${v > 0 ? side : oth} zero.`); put(W(v + 1), "Count the squares from zero again."); put(W(v - 1), "Count the squares from zero again."); return L.map(z => z.slice(0, 2)); }
    const a = Math.trunc(v), s = Math.sign(v), k = Math.round(Math.abs(v - a) * c), far = a + s, R_ = (n, d) => rat(n, d);
    const tenth = () => { if(c < 10 && c > 1) put(R_(a * 10 + s * k, 10), c === 2 ? `${N(r6(a + s * .1))} is only just past ${N(a)}. This is halfway to ${N(far)}.` : `That says ${k} ${k === 1 ? "tenth" : "tenths"}. The square is cut into ${c}, so each part is ${stepW(c, f)}.`); };
    tenth(); if(v < 0) put(R_((far) * c - (c - k), c), `${T(R_(far * c - (c - k), c))} is ${back} than ${N(far)}. This point is between ${between(far, a)}.`); if(k * 2 !== c) put(R_(a * c + s * (c - k), c), `That counts the parts from ${N(far)}. Count from ${N(a)}, the one closer to zero.`); if(v > 0) put(R_(far * c + k, c), `It hasn’t reached ${N(far)} yet, so it can’t be more than ${N(far)}.`); else put(R_(-r.n, r.d), `The point is ${oth} zero.`); if(k > 1) put(R_(a * c + s * (k - 1), c), "Count the parts again: the hops, not the lines."); put(R_(a * c + s * (k + 1), c), "Count the parts again: the hops, not the lines.");
    return L.map(z => z.slice(0, 2));
  }
  /* why the right reading is right */
  function whyC(r, c, f, i){ const v = r.v; if(!v) return i ? `it is on the x‑axis, so it isn’t up or down at all.` : `it is on the y‑axis, so it doesn’t go across at all.`; if(c === 100){ const t = Math.trunc(r6(v * 10)) / 10, k = Math.round(Math.abs(v - t) * 100); return `${k} hundredths past ${N(t)}.`; } if(isInt(v)) return `it is on the line for ${N(v)}.`; const a = Math.trunc(v), k = Math.round(Math.abs(v - a) * c); return c === 2 ? `halfway between ${between(Math.min(a, a + Math.sign(v)), Math.max(a, a + Math.sign(v)))}.` : `${k} ${k === 1 ? PARTW[c] : PARTS[c]} past ${N(a)}${v < 0 ? `, going ${i ? "down" : "left"}` : ""}.`; }
  const askC = (R, r, i, c, q1) => { const y0 = R.q1; return askD(i ? y0 ? `How far up? What is ${yI}?` : `Up or down? What is ${yI}?` : `Across first. What is ${xI}?`, [[cH(r, R.f), Yes(whyC(r, c, R.f, i))], ...wrongC(r, c, R.f, i)], { n:r.d > 2 ? 4 : 3 }); };
  function pairA(T, R, p){ const [x, y] = T, f = R.f, o = r => rat(-r.n, r.d), L = [[plH(T, f), Yes(`across comes first, then ${p[1] < 0 ? "down" : "up"}.`)]]; if(!same(x.v, y.v)) L.push([plH([y, x], f), `${xI} comes first: how far across. Then ${yI}.`]); if(x.v && !R.q1) L.push([plH([o(x), y], f), "That is on the other side of the y‑axis."]); if(y.v && !R.q1) L.push([plH([x, o(y)], f), "That is on the other side of the x‑axis."]); if(R.q1) L.push(["Either way round", `${plH(T, f)} and ${plH([y, x], f)} are two different places.`]); return askD("How do we write it?", L); }
  const wayW = (T, f) => { const [x, y] = T, a = x.v ? `${cX(cH(rat(Math.abs(x.n), x.d), f))} to the ${RLw(x.v)}` : "", b = y.v ? `${cY(cH(rat(Math.abs(y.n), y.d), f))} ${UDw(y.v)}` : ""; return a && b ? `${a}, then ${b}` : a || b; };
  const PLUS = (n, T, f) => `<b>${n}</b>${pH(T, f)}`;

  function stepsRd(add, q, R, set){
    const T = q.p, p = R.p, ex = set.what, i0 = isInt(p[0]) ? 1 : 0, c = [R.cx, R.cy], w = i => i ? yI : xI; R.q1 = q.q1; R.zi = "zoom"; R.zo = "out";
    if(ex && R.zoom && (q.l !== "sweet" || q.own)){ const v = p[i0], a = Math.floor(v), L = [[between(a, a + 1), Yes(i0 ? "follow it across to the y‑axis." : "follow it to the x‑axis.")]]; if(a !== -1) L.push([between(-a - 1, -a), `That is on the other side of zero.`]); L.push([between(a + 1, a + 2), `It is ${i0 ? "below" : "to the left of"} ${N(a + 1)}.`], [between(a - 1, a), `It is ${i0 ? "above" : "to the right of"} ${N(a)}.`]); add("btw", "Between the lines", "It isn’t where two lines cross. That’s fine: there are numbers in between too.", { ask:askD(i0 ? "Which two whole numbers is it between, up and down?" : "Which two whole numbers is it between, across?", L), w:[LINE(`${w(i0)} is between ${between(a, a + 1)}`, { gate:"btw" })] }); }
    if(R.zoom){ const one = R.cx === R.cy ? `The squares are cut into <b>${R.cx}</b> equal parts, so each small part is ${R.f ? `one ${PARTW[R.cx]}` : N(1 / R.cx)}.` : `The squares are cut into <b>${R.cx}</b> equal parts across, and <b>${R.cy}</b> up.`; add("zoom", "Look closer", R.cx === 2 ? "Halfway across each square there is another line." : "There are more lines between the lines.", { dur:2200, say:`From one line to the next is 1. ${one}` }); }
    if(R.hun){ const j = p.findIndex(v => !isInt(r6(v * 10))), v = p[j], t = Math.floor(r6(v * 10)) / 10, D = x => N(r6(x)), bt = x => `${D(x)} and ${D(x + .1)}`; add("tn", "Still between", "It isn’t on a small line either.", { ask:askD(j ? "Which two tenths is it between, up and down?" : "Which two tenths is it between, across?", [[bt(t), Yes("count the tenths from the whole number.")], [bt(t + .1), `It is ${j ? "below" : "to the left of"} ${D(t + .1)}.`], [bt(t - .1), `It is ${j ? "above" : "to the right of"} ${D(t)}.`]]), w:[LINE(`${w(j)} is between ${bt(t)}`, { gate:"tn" })] }); add("zoom2", "Look closer again", "Every small part can be cut into 10 as well.", { dur:2200, say:`From one tenth to the next is 0.1. Cut it into <b>10</b> equal parts, and each one is 0.01.` }); }
    [0, 1].forEach(i => { const cc = R.hun ? isInt(r6(p[i] * 10)) ? 10 : 100 : c[i]; let A = askC(R, T[i], i, cc); if(R.hun && cc === 10) A = askD(i ? `Up or down? What is ${yI}?` : `Across first. What is ${xI}?`, [[cH(T[i]), Yes(whyC(T[i], 10, 0, i))], ...wrongC(T[i], 10, 0, i)], { n:4 }); add(i ? "y" : "x", i ? R.q1 ? "Then up" : "Then up or down" : "Across first", i ? "Follow it to the y‑axis." : "Follow it to the x‑axis.", { ask:A, w:[LINE(`${w(i)} = ${cH(T[i], R.f)}`, { gate:i ? "y" : "x" })] }); });
    add("pair", "Write it down", "The x‑coordinate, then the y‑coordinate, in brackets, with a comma between them.", { ask:pairA(T, R, p), w:[LINE(PLUS("P", T, R.f), { ans:true, gate:"pair" })] });
    add("out", R.zoom ? "Step back" : "From zero", "Always from zero, and across first.", { dur:2200, say:`${PLUS("P", T, R.f)}: ${wayW(T, R.f)}.` });
    add("live", "Explore", "Move the point, and watch the two numbers.", liveS());
  }
  const EVW = q => `${vs(r6(q.ev * q.s[0]), 3)}`;
  function stepsSc(add, q, R, set){
    const T = R.T[0], p = R.p, two = !same(R.sx, R.sy), sq = i => { const s = q.s[i], ev = q.ev, lab = N(r6(ev * s)); return askD(two ? `What is each square worth ${i ? "going up" : "going across"}?` : "What is each square worth?", [[N(s), Yes(`${ev} squares make ${lab}, so each one is ${lab} ÷ ${ev}.`)], [N(r6(ev * s)), `${lab} is ${ev} squares from zero, not one.`], [N(1), `Then ${ev} squares would be ${ev}, not ${lab}.`], [N(ev), `That is how many squares there are, not what each one is worth.`], [N(r6(s * 2)), `Then ${ev} squares would be ${N(r6(ev * s * 2))}.`]].filter((z, j) => !j || z[0] !== N(s))); }; R.zi = R.zo = null;
    add("sq", "Read the scale", "Look at the numbers on the axis, not only at the squares.", { ask:sq(0), w:[LINE(two ? `1 square across is ${N(R.sx)}` : `1 square is ${N(R.sx)}`, { gate:"sq" })] }); if(two) add("sqy", "The other scale", "The two axes don’t have to be the same.", { ask:sq(1), w:[LINE(`1 square up is ${N(R.sy)}`, { gate:"sqy" })] });
    [0, 1].forEach(i => { const v = T[i].v, s = q.s[i], n = p[i], L = [], put = (x, why) => { x = r6(x); if(!same(x, v) && !L.some(z => same(z[2], x))) L.push([N(x), why, x]); }; put(n, `That counts the squares. Each square is worth ${N(s)}.`); if(!isInt(n)){ put(Math.trunc(n) * s + Math.sign(n) * .5, `Half of a square is half of ${N(s)}, not a half.`); put((Math.trunc(n) + Math.sign(n)) * s, `It is halfway between ${N(r6(Math.floor(n) * s))} and ${N(r6(Math.ceil(n) * s))}.`); } put(-v, `The point is ${i ? v > 0 ? "above" : "below" : v > 0 ? "to the right of" : "to the left of"} zero.`); put((n + 1) * s, "Count the squares from zero again."); add(i ? "y" : "x", i ? "Then up or down" : "Across first", i ? "Follow it to the y‑axis." : "Follow it to the x‑axis.", { ask:askD(i ? `Up or down? What is ${yI}?` : `Across first. What is ${xI}?`, [[N(v), Yes(`${N(Math.abs(n))} squares, and each one is ${N(s)}.`)], ...L.map(z => z.slice(0, 2))], { n:4 }), w:[LINE(`${i ? yI : xI} = ${N(v)}`, { gate:i ? "y" : "x" })] }); });
    add("pair", "Write it down", "The x‑coordinate, then the y‑coordinate, in brackets, with a comma between them.", { ask:pairA(T, R, p), w:[LINE(PLUS("P", T, 0), { ans:true, gate:"pair" })] });
    add("out", "From zero", "The numbers on the axes say how far, not the squares.", { dur:1900, say:`${PLUS("P", T, 0)}: ${wayW(T, 0)}.` }); add("live", "Explore", "Move the point, and watch the two numbers.", liveS());
  }

  /* ---------------- tab 2 ---------------- */
  function dirA(T, R){
    const [x, y] = T, Wd = (a, b) => `${cap(RLw(a))}, then ${UDw(b)}`, L = [];
    if(R.q1 || !x.v || !y.v){ return askD(`<b>A</b>${plH(T, R.f)}. Which number says how far across?`, [[`The first one, ${cH(x, R.f)}`, Yes("across, then up or down.")], [`The second one, ${cH(y, R.f)}`, "The second number says how far up or down."], ["The bigger one", "It doesn’t matter which is bigger. The first number is always across."]]); }
    L.push([Wd(x.v, y.v), Yes(`${cH(x, R.f)} is to the ${RLw(x.v)} of zero, and ${cH(y, R.f)} is ${y.v > 0 ? "above" : "below"} it.`)], [Wd(-x.v, y.v), `${cH(x, R.f)} is ${x.v > 0 ? "positive" : "negative"}, so it is to the ${RLw(x.v)} of zero.`], [Wd(x.v, -y.v), `${cH(y, R.f)} is ${y.v > 0 ? "positive" : "negative"}, so it is ${y.v > 0 ? "above" : "below"} zero.`], [Wd(-x.v, -y.v), "Check the sign of each number."]); return askD(`<b>A</b>${plH(T, R.f)}. Which way do we go from zero?`, L, { n:4 });
  }
  const putStep = (add, tip) => add("put", "Put it there", tip || "Tap the plane, or drag. The arrows move it one small part at a time.", { dur:700, hands:true, sideKey:"put", side:() => putCard() });
  /* how the class's own point compares, in words */
  const pastW = (r, c, f, i) => isInt(r.v) ? "" : c === 2 ? `${cH(r, f)} is halfway between ${between(Math.floor(r.v), Math.ceil(r.v))}.` : `${cH(r, f)} is ${whyC(r, c, f, i)}`;
  function swapA(T, R){ const [x, y] = [T[0].v, T[1].v], a = y > x, w = z => z ? "Further right, and lower down" : "Further left, and higher up"; return askD(`Swap the numbers: ${plH([T[1], T[0]], R.f)}. Where would that be?`, [[w(a), Yes(`${cH(T[1], R.f)} across is ${a ? "further right" : "further left"} than ${cH(T[0], R.f)}, and ${cH(T[0], R.f)} is ${a ? "lower" : "higher"} than ${cH(T[1], R.f)}.`)], [w(!a), `Compare the first numbers: is ${cH(T[1], R.f)} further right than ${cH(T[0], R.f)}, or not?`], ["In the same place", "The first number is always across, so the order matters."]]); }
  const eqA = () => askD("When would swapping the numbers make no difference?", [["When they are equal", Yes("then it is the same distance across and up.")], ["When they are both positive", `Try (2, 5) and (5, 2). They are two different places.`], ["Never", "Try (3, 3). What happens when you swap them?"]]);
  function stepsPl(add, q, R, set){
    const T = q.p, ex = set.what, cs = R.hun ? [10, 10] : [R.cx, R.cy], hu = i => R.hun && !isInt(r6(T[i].v * 10)); R.q1 = q.q1 || R.w0.x0 > -1; R.zi = R.zoom ? "close" : null; R.zo = ex && !same(T[0].v, T[1].v) ? "swap" : "live";
    if(ex) add("way", "Which way?", "Always from zero, and across first.", { ask:dirA(T, R) });
    putStep(add); add("see", "From zero", "Across first, then up or down.", { dur:2400, say:`${PLUS("A", T, R.f)}: ${wayW(T, R.f)}.`, w:[LINE(PLUS("A", T, R.f), { ans:true })] });
    if(R.zoom){ const say = [0, 1].map(i => pastW(T[i], hu(i) ? 100 : cs[i], R.f, i)).filter(Boolean).join(" "); add("close", "Look closer", "Count the small parts from the whole number.", { dur:2600, say, w:[0, 1].filter(i => !isInt(T[i].v)).map(i => SENT(pastW(T[i], hu(i) ? 100 : cs[i], R.f, i))) }); }
    if(ex && !same(T[0].v, T[1].v)) add("swap", "Does the order matter?", "The same two numbers, the other way round.", { ask:swapA(T, R), w:[SENT(`${plH([T[1], T[0]], R.f)} is a different place.`, { gate:"swap" })] });
    add("live", "Explore", "Move the point, and watch the two numbers.", liveS());
  }
  function stepsTw(add, q, R, set){
    const [A, B] = R.put, ax = q.ax; R.q1 = q.q1; R.zi = R.zo = null;
    add("guess", "Decide first", "The same two numbers, in a different order.", { ask:holdA(`Are ${plH(A.r, 0)} and ${plH(B.r, 0)} the same place?`, [["s", "The same place"], ["d", "Two different places"]]) });
    putStep(add, "Choose A or B, then tap the plane."); add("see", "From zero", "The first number is always across.", { tipNow:() => `The first number is always across.${verdict("guess", { s:"they are the same place", d:"they are two different places" }, "d")}`, dur:2800, say:`${PLUS("A", A.r, 0)}: ${wayW(A.r, 0)}. ${PLUS("B", B.r, 0)}: ${wayW(B.r, 0)}.`, w:[LINE(PLUS("A", A.r, 0)), LINE(PLUS("B", B.r, 0), { ans:true })] });
    if(ax) add("onax", "On an axis", "One of its numbers is zero.", { ask:askD("Which one is on the y‑axis?", [[`${PLUS("A", A.r, 0)}`, Yes(`its ${xI} is 0, so it doesn’t go across at all.`)], [`${PLUS("B", B.r, 0)}`, `B goes ${RLw(B.p[0])} and then stays there: its ${yI} is 0. It is on the x‑axis.`], ["Neither of them", "One of them doesn’t go across at all. Which one?"]]), w:[SENT(`On the y‑axis, ${xI} is 0. On the x‑axis, ${yI} is 0.`, { gate:"onax" })] });
    if(set.what) add("eq", "Swapping them", "Try a few pairs in your head.", { ask:eqA(), w:[SENT("The order matters, unless the two numbers are equal.", { gate:"eq" })] }); add("live", "Explore", "Move the point. Turn on its swap, and watch them both.", liveS());
  }
  function stepsRc(add, q, R, set){
    const D = R.C[3], nx = "ABC"[R.gx], ny = "ABC"[R.gy], f = R.f, T = i => PLUS("ABCD"[i], R.C[i], f), oth = "ABC".split("").find(n => n !== nx && n !== ny), io = "ABC".indexOf(oth), low = D[1].v < R.C[R.gx][1].v; R.zi = R.zo = null;
    putStep(add, "Where does D have to go to make a rectangle?");
    add("dx", "Straight up and down", `D is straight ${low ? "below" : "above"} ${nx}.`, { ask:askD(`What is the ${xI}‑coordinate of D?`, [[cH(D[0], f), Yes(`it is straight ${low ? "below" : "above"} ${nx}, so it is just as far across.`)], [cH(R.C[io][0], f), `That is ${oth}, on the other side of the rectangle.`], [cH(R.C[R.gx][1], f), `That is how far up ${nx} is. Which number says how far across?`]]), w:[SENT(`${nx} and D have the same ${xI}‑coordinate.`, { gate:"dx" })] });
    add("dy", "Straight across", `D is level with ${ny}.`, { ask:askD(`What is the ${yI}‑coordinate of D?`, [[cH(D[1], f), Yes(`it is level with ${ny}, so it is just as far ${D[1].v < 0 ? "down" : "up"}.`)], [cH(R.C[io][1], f), `That is ${oth}, on the other side of the rectangle.`], [cH(R.C[R.gy][0], f), `That is how far across ${ny} is.`]]), w:[SENT(`${ny} and D have the same ${yI}‑coordinate.`, { gate:"dy" })] });
    add("see", "The rectangle", "Points in a line up and down have the same x‑coordinate. Points in a line across have the same y‑coordinate.", { dur:1700, say:`${T(3)}: the ${xI}‑coordinate of ${nx}, and the ${yI}‑coordinate of ${ny}.`, w:[LINE(T(3), { ans:true })] }); add("live", "Explore", "Move the point, and watch the two numbers.", liveS());
  }
  const SCL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100];
  function stepsFt(add, q, R, set){
    const s = q.s[0], i = SCL.indexOf(s), lo = SCL[i - 1], hi = SCL[i + 1], F = z => R.put.some(w => w.p.some(v => Math.abs(v * s) > 6 * z + 1e-9)), off = z => R.T.flat().map(r => r.v).sort((a, b) => Math.abs(b) - Math.abs(a))[0], big = off(); R.zi = R.zo = null; R.nz = 1;
    add("sc", "Choose a scale", "The plane goes 6 squares each way.", { ask:askD(`${R.put.map((z, j) => `<b>${z.n}</b>${plH(R.T[j], 0)}`).join(", ")}. What should each square be worth?`, [[N(s), Yes(`6 squares reach ${N(r6(6 * s))}, and ${N(big)} fits.`)], [N(lo), `6 squares would only reach ${N(r6(6 * lo))}, so ${N(big)} would be off the plane.`], [N(hi), `They fit, but they are crowded into the middle, where they are harder to read. Is there a better one?`]]), w:[LINE(`1 square is ${N(s)}`, { gate:"sc" })] });
    putStep(add, "Choose a point, then tap the plane. Some of them are between the lines."); add("see", "All three", "Each one from zero, and across first.", { dur:1900, say:R.put.map((z, j) => PLUS(z.n, R.T[j], 0)).join(", ") + ".", w:R.put.map((z, j) => LINE(PLUS(z.n, R.T[j], 0), j === 2 ? { ans:true } : {})) }); add("live", "Explore", "Move the point, and watch the two numbers.", liveS());
  }

  /* ---------------- tab 3 ---------------- */
  function stepsHu(add, q, R, set){
    const T = q.p; R.zi = R.zo = null; R.q1 = q.q1; const m = (R.rg[0] + R.rg[1]) / 2, half = "It halves what is left, across and up, whichever way the answer goes.";
    add("hunt", "Find it", "Tap the plane to choose a place. Then press Guess.", { dur:700, hands:true, sideKey:"hunt", side:() => huntCard() });
    add("found", "There it is", "", { tipNow:() => { const L = S.live && S.live.G, n = L ? L.length : 0; return L && L.won ? `Found in ${n} ${n === 1 ? "guess" : "guesses"}. It can always be done in ${R.par}.` : `It can always be done in ${R.par} guesses.`; }, dur:1300, say:`It was at ${plH(T, R.f)}: ${wayW(T, R.f)}.`, w:[LINE(plH(T, R.f), { ans:true }), SENT(`It can always be done in ${R.par} guesses.`)] });
    if(set.what) add("best", "The best way to guess", "Think about how much each guess rules out.", { ask:askD("Which first guess rules out the most, for sure?", [[`The middle, ${plH([rat(m, 1), rat(m, 1)], 0)}`, Yes(half.charAt(0).toLowerCase() + half.slice(1))], [`A corner, ${plH([W(R.rg[1]), W(R.rg[1])], 0)}`, "If it isn’t there, nearly everything is still left."], ["It makes no difference", "Try it: after a guess in the middle, how much of the plane is left?"]]), w:[SENT(`Guess in the middle of what is left. ${half}`, { gate:"best" })] });
  }

  /* ---------------- tab 4 ---------------- */
  function midA(r, R){
    const x = R.mx, v = r.v != null; if(v) return askD(`${yI} is ${N(x)}. What is ${xI}?`, [[N(r.v), Yes(calcR(r, x) + ".")], [N(x), `That is ${yI}. ${cap(xI)} is always ${N(r.v)}.`], [N(r6(r.v + x)), "Nothing is added here."]]);
    const m = mOf(r), b = r.b, y = R.mp[1], a = Math.abs(b), t = Math.trunc(x), L = [], put = (z, why) => { z = r6(z); if(!same(z, y) && !L.some(w => same(w[2], z))) L.push([N(z), why, z]); };
    if(m === 0){ put(x, `That is ${xI}. ${cap(yI)} is always ${N(b)}, whatever ${xI} is.`); put(b + x, `Nothing is added. ${cap(yI)} is always ${N(b)}.`); }
    else if(m === 1){ if(b){ put(t + b, `That is ${N(a)} ${b > 0 ? "more" : "less"} than ${N(t)}, not ${N(x)}.`); put(x - b, `That is ${N(a)} ${b > 0 ? "less" : "more"} than ${N(x)}.`); put(x * b, `That is ${N(b)} times ${N(x)}.`); } else { put(-x, "That is the opposite."); put(t, `The same number, so not only ${N(t)}.`); } }
    else if(m === -1){ if(b){ put(x + b, `${N(x)} and ${N(r6(x + b))} don’t add to ${N(b)}.`); put(b - t, `${N(x)} and ${N(b - t)} add to ${N(r6(x + b - t))}, not ${N(b)}.`); put(x - b, `${N(x)} and ${N(r6(x - b))} add to ${N(r6(2 * x - b))}, not ${N(b)}.`); } else { put(x, "That is the same number, not its opposite."); put(0, "Only 0 has 0 as its opposite."); put(-t, `The opposite of ${N(x)}, not of ${N(t)}.`); } }
    else { const md = m === 2 ? "double" : "half of"; put(m * x, `That is ${md} ${N(x)}. There is still ${N(a)} ${b > 0 ? "more" : "less"} to go.`); if(b) put(m * (x + b), `${m === 2 ? "Double" : "Halve"} ${xI} first, and then find ${N(a)} ${b > 0 ? "more" : "less"}.`); put(m === 2 ? x + 2 + b : x - .5 + b, m === 2 ? "Double is 2 times, not 2 more." : "Half of it, not a half less."); put(x / m + b, m === 2 ? "That is half, not double." : "That is double, not half."); put(m * t + b, `That starts from ${N(t)}, not ${N(x)}.`); }
    return askD(`${xI} is ${N(x)}. What is ${yI}?`, [[N(y), Yes(calcR(r, x) + ".")], ...L.map(z => z.slice(0, 2))], { n:4 });
  }
  const PXN = p => `<span class="nw pr">(${vs(p[0], 3)}, ${vs(p[1], 3)})</span>`;
  /* does this point fit? said with its own numbers */
  function oddW(r, o, yes){ if(r.v != null) return yes ? `${xI} is ${N(o[0])}, and that is all it needs` : `${xI} has to be ${N(r.v)}, and here it is ${N(o[0])}`; const m = mOf(r), y = N(o[1]); if(m === 0) return yes ? `${yI} is ${y}, and that is all it needs` : `${yI} has to be ${N(r.b)}, and here it is ${y}`; if(m === -1 && r.b) return `${N(o[0])} and ${y} add to ${N(r6(o[0] + o[1]))}${yes ? "" : `, not ${N(r.b)}`}`; return calcR(r, o[0]) + (yes ? "" : `, not ${y}`); }
  function stepsRu(add, q, R, set){
    const r = q.r, wh_ = q.kind === "wh"; R.q1 = q.q1; R.zi = R.zo = null;
    if(wh_){ const bad = z => { const y = R.P.find(p => fitsR(z, p)), n = R.P.find(p => !fitsR(z, p)); return `True for ${PXN(y)}, but not for ${PXN(n)}.`; }; add("whr", "What do they share?", "Try each rule on every point, not only on the first one.", { ask:askD("Which rule fits all of them?", [[cap(sayR(r)), Yes("it works for every one of them.")], ...R.L.map(z => [cap(sayR(z)), bad(z)])], { n:4 }), w:[LINE(`<span class="ruT">${cap(sayR(r))}</span>`, { gate:"whr" }), LINE(tabP(R.P), { tab:true, gate:"whr" })] }); }
    else add("try", "Find some points", "Tap the plane to put a point there. Tap it again to take it away.", { dur:700, hands:true, sideKey:"try", side:() => tryCard(), w:[LINE(`<span class="ruT">${cap(sayR(r))}</span>`)] });
    add("line", "Look at them all", wh_ ? "Here are some more that fit the rule." : "", { dur:1700, tipNow:wh_ ? null : () => S.live && S.live.pts && S.live.pts.some(p => fitsR(r, p)) ? "Here are yours, and some more that fit the rule." : "Here are some that fit the rule.", ask:askD("What do you notice?", [["They are all on one straight line", Yes("every one of them, whole numbers or not.")], ["They are scattered anywhere", "Look along them from one end to the other."], ["They make a curve", "Hold a ruler against the board."]]), w:[SENT("All of the points are on one straight line.", { gate:"line" })] });
    add("mid", "Between the whole numbers", "The rule works for every number, not only for whole ones.", { ask:midA(r, R), w:[LINE(`${PXN(R.mp)} fits the rule`, { gate:"mid" })] });
    if(set.what){ const o = R.op, no = oddW(r, o, R.oy); add("odd", "Is this one of them?", "Use the rule first. Then look at the line.", { ask:askD(`Is ${PXN(o)} one of them?`, R.oy ? [["Yes", `Right: ${no}.`], ["No", `Check with the rule: ${no}.`]] : [["No", `Right: ${no}.`], ["Yes", `Check with the rule: ${no}.`]], { n:2 }), w:[SENT(`${PXN(o)} ${R.oy ? "is" : "isn’t"} one of them.`, { gate:"odd", ans:true })] }); }
    add("live", "Explore", "Move the point. It turns green when it fits the rule.", liveS());
  }
  const tabP = L => `<table class="rec2"><tr><th class="cX">x</th><th class="cY">y</th></tr>${L.map(p => `<tr><td>${vs(p[0], 3)}</td><td>${vs(p[1], 3)}</td></tr>`).join("")}</table>`;

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  function sceneRaw(k){ const sp = [], b = roomK(k); G.hits = []; G.H1 = null; if(!G.card) G.F0 = planeF(b, S.R.w0); ({ rd:pRd, sc:pRd, pl:pPl, tw:pPl, rc:pPl, ft:pPl, hu:pHu, ru:pRu, wh:pRu })[S.q.kind](sp, k, b); return sp; }
  /* how wide the numbers up the side are: on the whole plane, and close in */
  function sideWd(R, i, c, z, p){ const fs = clamp(G.u * .84, 11.5, 21), m = Math.max(Math.abs(Math.ceil(R.w0.y0)), Math.floor(R.w0.y1)), w0 = Math.max(txW(vs(r6((R.w0.y0 < -1 ? -m : m) * (R.sy || 1)), 3), fs), txW("5", fs)); if(z <= 0) return w0; const a = Math.floor(p), W1 = Math.max(txW(vs(a), fs), txW(vs(a + 1), fs), ...(c === 100 ? [-.07, 0, .07].map(e => txW(vs(r6(Math.round((p + e) * 100) / 100)), fs * .92)) : [...Array(c).keys()].map(j => txW(cT(rat(a * c + j, c), R.f && VF2[c]), fs * .92)))); return lerp(w0, W1, z); }
  /* a plane that is as wide as it is high, and no wider: when there is nothing to find outside it */
  const sqB = b => { const s = Math.min(b.w, b.h); return { x:b.x + (b.w - s) / 2, y:b.y + (b.h - s) / 2, w:s, h:s }; };
  const optOf = (R, o) => Object.assign({ cx:R.cx, cy:R.cy, f:R.f, sx:R.sx, sy:R.sy }, o);
  const partsT = (n, c) => `${n} ${n === 1 ? PARTW[c] : PARTS[c]}`;
  /* the hops from a whole number (or, for hundredths, from a tenth) to a coordinate */
  function hopsTo(sp, key, F, D, i, v, c, t, o){ if(t <= 0 || S.R.hun && c < 100) return; if(c === 100){ const a = Math.trunc(r6(v * 10)) / 10, n = Math.round(Math.abs(v - a) * 100); if(n) hopS(sp, key, F, D, i, a, n, Math.sign(v), 100, t, partsT(n, 100), { o }); return; } if(isInt(v)) return; const a = Math.trunc(v), n = Math.round(Math.abs(v - a) * c); hopS(sp, key, F, D, i, a, n, Math.sign(v), c, t, partsT(n, c), { o }); }

  /* ---------------- tab 1 ---------------- */
  function pRd(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k); if(L) return pLive(sp, b, L);
    const sc = q.kind === "sc", p = R.p, F0 = planeF(b, R.w0), z1 = R.zoom && !G.card ? pg(k, "zoom", 0, .95) : 0, z2 = R.hun ? pg(k, "zoom2", 0, .95) : 0, out = R.zoom ? pg(k, "out", 0, .62) : 0, pa = pg(k, "out", R.zoom ? .6 : .1, 1); let F = F0;
    if(z1 > 0 && out < 1){ const Fz = planeF(b, R.wz), Fh = R.hun ? planeF(b, R.wh) : null; F = out > 0 ? zmF(R.hun ? Fh : Fz, F0, out) : z2 > 0 ? zmF(Fz, Fh, z2) : zmF(F0, Fz, z1); }
    const z = z1 * (1 - out), hd = z2 * (1 - out), x = rv(k, "x"), y = rv(k, "y"), known = rv(k, "pair") > .5, cc = i => R.hun ? isInt(r6(p[i] * 10)) ? 10 : 100 : i ? R.cy : R.cx, D = bwS(sp, F, optOf(R, { ct:sc ? 0 : z, hd, tn:R.hun, fx:R.hun && cc(0) < 100 ? x * z1 * (1 - z2) * (1 - out) : x * z, fy:R.hun && cc(1) < 100 ? y * z1 * (1 - z2) * (1 - out) : y * z, ev:sc && rv(k, "sq") < .5 ? q.ev : 1, w:sideWd(R, 1, R.hun && z2 > .5 ? 100 : R.cy, z, p[1]) }));
    if(!G.card){
      const px = pg(k, "x", 0, .75), py = pg(k, "y", 0, .75), bt = !isInt(p[0]) || !R.zoom ? 0 : 1, bw = rv(k, "btw"); if(k >= (IDX.x == null ? 99 : IDX.x) || bw > 0 && IDX.btw != null){ const lead = k < IDX.x ? bw * (1 - z1) : 1; dropS(sp, "d", F, D, p, { px:k < IDX.x ? bt ? 0 : lead : px, py:k < IDX.x ? bt ? lead : 0 : py }); }
      const T = R.T[0]; if(x > 0) chipA(sp, "cx", F, D, 0, p[0], cT(T[0], R.f), { at:p, o:seg(x, .75, 1) }); if(y > 0) chipA(sp, "cy", F, D, 1, p[1], cT(T[1], R.f), { at:p, o:seg(y, .75, 1) });
      if(z > .5){ hopsTo(sp, "hx", F, D, 0, p[0], cc(0), isS(k, "x") ? seg(x, 0, .8) : x, (1 - out) * z); hopsTo(sp, "hy", F, D, 1, p[1], cc(1), isS(k, "y") ? seg(y, 0, .8) : y, (1 - out) * z); }
      if(pa > 0) pathS(sp, "pa", F, p, pa);
      miniP(sp, F, D, R.w0, [D.rt ? -1 : 1, D.up ? 1 : -1], seg(z, .7, 1));
    }
    ptB(sp, "P", F, p, "P", known && !G.card ? pT(R.T[0], R.f) : "", COL.ink, { off:z > .5 ? [p[0] >= F.x0 + (F.x1 - F.x0) / 2 ? -1 : 1, D.up ? 1 : -1] : undefined });
  }

  /* ---------------- tab 2 ---------------- */
  /* the part of the plane on the board while a point is put there, or in Explore */
  const frL = (b, L) => { const F0 = planeF(b, S.R.w0); return L.zt > 0 ? zmF(F0, planeF(b, winZ(L.zc)), L.zt) : F0; };
  function pPl(sp, k, b){
    if(S.q.kind === "ft") b = sqB(b); const q = S.q, R = S.R, u = G.u, K = q.kind, L = liveAt(k); if(L) return pLive(sp, b, L);
    const F0 = planeF(b, R.w0), put = isS(k, "put"), M = put || k > (IDX.put == null ? 99 : IDX.put) ? needLive() : null; let F = F0, z = 0; if(put && M.at !== "put"){ M.at = "put"; M.zt = 0; }
    if(put) { F = frL(b, M); z = M.zt; } else if(isS(k, "see") && M && M.zt > 0){ const e = seg(G.e, 0, .4); z = M.zt * (1 - e); F = z > 0 ? zmF(planeF(b, winZ(M.zc)), F0, e) : F0; }
    const inn = pg(k, "close", 0, .5), out = R.zo === "swap" ? pg(k, "swap", 0, .85) : 0, cz = R.hun ? planeF(b, R.wh) : planeF(b, R.wz || R.w0); if(inn > 0 && out < 1){ F = out > 0 ? zmF(cz, F0, out) : zmF(F0, cz, inn); z = inn * (1 - out); }
    const see = pg(k, "see", .25, 1), nu = R.nz ? rv(k, "sc") : 1, ct = put ? 1 : inn > 0 ? z : R.cx === 2 || K === "ft" ? .9 : z, hop = pg(k, "close", .55, 1) * (1 - out), fz = put ? M.zt : z, D = bwS(sp, F, optOf(R, { ct, hd:R.hun && inn > 0 ? z : 0, tn:R.hun, fx:fz, fy:fz, nu, w:sideWd(R, 1, R.hun && inn > .5 ? 100 : R.cy, fz, put || z && !inn ? M.zc[1] : R.p[1]), under:K === "rc" && !G.card ? (F, D) => rcLines(k, F, R) : null }));
    if(K === "rc") rcPts(sp, k, F, R); if(G.card) return;
    if(put || M && k > IDX.put){
      const H = []; R.put.forEach((Z, i) => {
        const at = M.P[i], ok = at && sameP(at, Z.p), sel = put && M.sel === i; if(!at) return; const past = put ? 0 : see; if(past >= 1 && (!ok || k > IDX.see)) { if(!ok && isS(k, "see")) sp.push(dotS("g" + i, F.P(at), CPT, u * .3, { o:.45, z:3 })); return; }
        const T = at.map((v, j) => rat(r6(Math.round(v * (j ? R.cy : R.cx) * 1e3) / 1e3 * (j ? R.sy : R.sx) / 1), j ? R.cy : R.cx)); if(sel) dropS(sp, "d", F, D, at, { o:.75 });
        const g = put && M.chk && ok; if(sel && !g) sp.push(hdlS("m" + i, F.P(at), CPT, u * .52)); else sp.push(dotS("m" + i, F.P(at), g ? COL.ans : CPT, u * .42, { z:4, o:1 - past * (ok ? 0 : .55) }));
        const P = F.P(at), nm = Z.n + (g ? pT(R.T[i], R.f) : ""), C = roundP(P, txW(nm, u * 1.16), u * 1.16, u * .62, [at[0] >= 0 ? 1 : -1, at[1] >= 0 ? -1 : 1]); if(past < .5) sp.push(txS("mt" + i, C[0].x, C[0].y, nm, { fs:u * 1.16, c:g ? COL.ans : CPT, pri:8, alts:C.slice(1), z:4 })); H.push({ i, p:P });
      }); G.H1 = { F, pts:H };
    }
    if(see > 0 && K !== "rc"){
      const n = R.put.length; R.put.forEach((Z, i) => { const t = isS(k, "see") ? seg(see, i / n * .9, (i + 1) / n * .9 + .1) : 1, dim = isS(k, "see") || n === 1 && !(inn > 0) && !(IDX.swap != null && k >= IDX.swap) ? 1 : 0; if(t <= 0) return; if(K !== "ft" && dim && (isS(k, "see") || k < (IDX.close == null ? 99 : IDX.close))) pathS(sp, "pa" + i, F, Z.p, t, { o:i && n > 1 ? .8 : 1 }); if(t > .85) ptB(sp, "Z" + i, F, Z.p, Z.n, inn > 0 && z > .4 ? "" : pT(R.T[i], R.f), COL.ans, { o:seg(t, .85, 1) }); });
      if(K === "tw" && IDX.onax != null && k === IDX.onax && rv(k, "onax") > 0){ const e = rv(k, "onax"); sp.push(lnS("ay", F.P([0, F.y0 + .3]), F.P([0, F.y1 - .3]), CY, { sw:u * .55, o:.22 * e, z:1 })); }
      if(z > .5){ const c = i => R.hun ? isInt(r6(R.p[i] * 10)) ? 10 : 100 : i ? R.cy : R.cx; dropS(sp, "d", F, D, R.p, { o:hop > 0 ? 1 : 0, px:seg(hop, 0, .2), py:seg(hop, .45, .65) }); hopsTo(sp, "hx", F, D, 0, R.p[0], c(0), seg(hop, .15, .5), 1 - out); hopsTo(sp, "hy", F, D, 1, R.p[1], c(1), seg(hop, .6, 1), 1 - out); if(hop > .45) chipA(sp, "cx", F, D, 0, R.p[0], cT(R.T[0][0], R.f), { at:R.p, o:seg(hop, .45, .55) }); if(hop > .9) chipA(sp, "cy", F, D, 1, R.p[1], cT(R.T[0][1], R.f), { at:R.p, o:seg(hop, .9, 1) }); miniP(sp, F, D, R.w0, [D.rt ? -1 : 1, D.up ? 1 : -1], seg(z, .7, 1)); }
      const sw = rv(k, "swap"); if(sw > 0){ const s = [R.p[1], R.p[0]]; pathS(sp, "ps", F, s, seg(sw, 0, .8), { o:.75, dim:.8 }); if(sw > .8) ptB(sp, "SW", F, s, "", pT([R.T[0][1], R.T[0][0]], R.f), COL.ink, { o:seg(sw, .8, 1) }); }
    }
  }
  /* the rectangle's corners */
  function rcPts(sp, k, F, R){ const see = pg(k, "see", 0, 1), V = R.C.map(val); V.slice(0, 3).forEach((p, i) => ptB(sp, "C" + i, F, p, "ABC"[i], G.card ? "" : pT(R.C[i], R.f), COL.ink, { r:G.u * .34, fs:G.u * 1.02, off:[p[0] * 2 > V[0][0] + V[2][0] ? 1 : -1, p[1] * 2 > V[0][1] + V[2][1] ? -1 : 1] })); if(see > .3){ const p = V[3]; ptB(sp, "C3", F, p, "D", pT(R.C[3], R.f), COL.ans, { o:seg(see, .3, .7), off:[p[0] * 2 > V[0][0] + V[2][0] ? 1 : -1, p[1] * 2 > V[0][1] + V[2][1] ? -1 : 1] }); } }
  function rcLines(k, F, R){ const V = R.C.map(val), dx = rv(k, "dx"), dy = rv(k, "dy"), see = pg(k, "see", .2, .9); let h = ""; const ln = (a, b, c) => { const p = F.P(a), q = F.P(b); return `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c}" stroke-width="${f1(G.u * .16)}" stroke-dasharray="7 5"/>`; };
    if(see > 0) h += `<polygon points="${V.map(p => F.P(p).map(f1).join(",")).join(" ")}" fill="#dcfce7" stroke="${COL.ans}" stroke-width="${f1(G.u * .16)}" opacity="${see.toFixed(2)}"/>`;
    if(dx > 0 && see < 1){ const a = V[R.gx], y = lerp(a[1], a[1] < V[3][1] ? F.y1 : F.y0, dx); h += ln(a, [a[0], y], CX); } if(dy > 0 && see < 1){ const a = V[R.gy], x = lerp(a[0], a[0] < V[3][0] ? F.x1 : F.x0, dy); h += ln(a, [x, a[1]], CY); } return h; }

  /* Explore on tabs 1 and 2 */
  const ratL = (L, v, s) => rat(r6(Math.round(v * L.c) * (s || 1)), L.c), TL = L => [ratL(L, L.x, S.R.sx), ratL(L, L.y, S.R.sy)], fL = L => S.set.form === "dec" && L.c !== 3 ? 0 : L.f || L.c === 3 ? 1 : 0;
  function pLive(sp, b, L){
    if(L.at !== "live"){ L.at = "live"; L.zt = 0; } const R = S.R, u = G.u, F = frL(b, L), p = [L.x, L.y], T = TL(L), f = fL(L), D = bwS(sp, F, optOf(R, { cx:L.c, cy:L.c, f, ct:1, fx:L.zt, fy:L.zt, w:Math.max(sideWd(R, 1, L.c, L.zt, L.zc[1]), txW(cT(T[1], f), clamp(u * .84, 11.5, 21) * 1.08)) }));
    dropS(sp, "d", F, D, p, { x:cT(T[0], f), y:cT(T[1], f) }); miniP(sp, F, D, R.w0, [D.rt ? -1 : 1, D.up ? 1 : -1], seg(L.zt, .7, 1));
    if(L.sw && L.zt < .5 && !same(L.x, L.y)){ const s = [L.y, L.x]; sp.push(dotS("sw", F.P(s), COL.ink, u * .36, { fill:"#fff", z:3 })); const C = roundP(F.P(s), txW(plain(pT([T[1], T[0]], f)), u), u, u * .5, [s[0] >= s[1] ? 1 : -1, s[0] >= s[1] ? 1 : -1]); sp.push(txS("swt", C[0].x, C[0].y, pT([T[1], T[0]], f), { fs:u, alts:C.slice(1), pri:5, z:4 })); }
    sp.push(hdlS("mk", F.P(p), CPT, u * .56)); const C = roundP(F.P(p), txW(plain(pT(T, f)), u * 1.16), u * 1.16, u * .7, [p[0] >= (F.x0 + F.x1) / 2 && L.zt > .5 ? -1 : p[0] >= 0 ? 1 : -1, p[1] >= 0 ? -1 : 1]); sp.push(txS("mkt", C[0].x, C[0].y, pT(T, f), { fs:u * 1.16, c:CPT, alts:C.slice(1), pri:9, z:4 })); G.H1 = { F, one:F.P(p) };
  }

  /* ---------------- tab 3 ---------------- */
  const TC = ["#1d4ed8", "#b45309"], gC = g => g.t == null ? "#9d174d" : TC[g.t];
  /* the part that is left, with a little round it, and room for the strip of numbers when an axis is off the board */
  function winK(K, R){
    const lo = R.rg[0], hi = R.rg[1], A = [K.x, K.y].map(z => [Math.max(lo, z[0]), Math.min(hi, z[1])]), s = Math.max(1.1, A[0][1] - A[0][0], A[1][1] - A[1][0]) * 1.14, w = s * 1.2, W = A.map(a => { const m = (a[0] + a[1]) / 2, l = m - s / 2, h = m + s / 2; return l > .02 * s ? [h - w, h] : h < -.02 * s ? [l, l + w] : [m - w / 2, m + w / 2]; }); return { x0:W[0][0], x1:W[0][1], y0:W[1][0], y1:W[1][1] };
  }
  function pHu(sp, k, b){
    b = sqB(b); const q = S.q, R = S.R, u = G.u, F0 = planeF(b, R.w0), hunt = isS(k, "hunt"), L = k >= IDX.hunt && !G.card ? needLive() : null, past = pg(k, "found", 0, .5), bs = rv(k, "best"); let F = F0, z = 0; if(L && L.zt > 0 && past < 1){ z = L.zt * (1 - past); F = past > 0 ? zmF(planeF(b, L.zw), F0, past) : zmF(F0, planeF(b, L.zw), z); }
    const show = L && L.show && L.G.length ? 1 - past : 0, m = (R.rg[0] + R.rg[1]) / 2, Kb = { x:R.p[0] >= m ? [m, 99] : [-99, m], y:R.p[1] >= m ? [m, 99] : [-99, m] };
    const D = bwS(sp, F, optOf(R, { ct:G.card ? 0 : 1, fx:z, fy:z, w:Math.max(sideWd(R, 1, 1, 0, 0), z > 0 || L ? txW(q.c === 1 ? "8" : "\u22124.5", clamp(u * .84, 11.5, 21) * 1.08) : 0), under:F_ => (show > 0 ? `<g opacity="${show.toFixed(2)}">${shadB(F_, L.K)}</g>` : "") + (bs > 0 ? `<g opacity="${bs.toFixed(2)}">${shadB(F_, Kb)}</g>` : "") }));
    if(G.card){ const P = F.P([m || .5, m || .5]); sp.push(txS("q", F.x + F.w * .74, F.y + F.h * .36, "?", { fs:u * 3, c:CPT, cls:"ui", fix:true, own:true })); return; } if(!L) return;
    const n = L.G.length, o = isS(k, "best") ? 0 : 1; if(o) L.G.forEach((g, i) => { const P = F.P(g.p); if(P[0] < F.x || P[0] > F.R || P[1] < F.y || P[1] > F.B) return; const last = i === n - 1 && hunt; sp.push(dotS("g" + i, P, gC(g), Math.max(7.4, u * .5), { z:3, o:last ? 1 : .85 })); if(!(L.won && i === n - 1)) sp.push(txS("gn" + i, P[0], P[1] + Math.max(10.6, u * .74) * .36, String(i + 1), { fs:Math.max(10.6, u * .74), c:"#fff", cls:"ui", halo:false, fix:true, own:true, z:4, o:last ? 1 : .9 })); });
    if(hunt && n && !L.won){ const g = L.G[n - 1], P = F.P(g.p), ln_ = u * 3, r = u * .7; if(g.x) sp.push(linS("ax", [P[0] + g.x * r, P[1]], [clamp(P[0] + g.x * (r + ln_), F.x + 4, F.R - 4), P[1]], CX, { sw:u * .26, z:3 })); if(g.y) sp.push(linS("ay", [P[0], P[1] - g.y * r], [P[0], clamp(P[1] - g.y * (r + ln_), F.y + 4, F.B - 4)], CY, { sw:u * .26, z:3 })); }
    if(hunt && !L.won){ const p = L.cur, T = p.map(v => rat(Math.round(v * q.c), q.c)); dropS(sp, "d", F, D, p, { x:cT(T[0], R.f), y:cT(T[1], R.f), o:.85 }); sp.push(hdlS("mk", F.P(p), CPT, u * .54)); G.H1 = { F, one:F.P(p) }; }
    if(L.won && hunt || past > 0){ const t = past > 0 ? isS(k, "found") ? seg(G.e, .3, 1) : 1 : 0; if(isS(k, "found")) pathS(sp, "pa", F, R.p, t); if(!isS(k, "best")) ptB(sp, "P", F, R.p, "", pT(q.p, R.f), COL.ans, { o:L.won ? 1 : seg(t, .5, 1), z:4, r:u * .5 }); }
    if(bs > 0) sp.push(dotS("mm", F.P([m, m]), "#9d174d", u * .44, { o:bs, z:4 })); 
  }

  /* ---------------- tab 4 ---------------- */
  /* where the line of a rule goes into and out of the plane */
  function ends4(r, F){ const e = .25; if(r.v != null) return [[r.v, F.y0 + e], [r.v, F.y1 - e]]; const m = mOf(r); let a = F.x0 + e, z = F.x1 - e; if(m){ const X = [(F.y0 + e - r.b) / m, (F.y1 - e - r.b) / m].sort((p, q) => p - q); a = Math.max(a, X[0]); z = Math.min(z, X[1]); } return [[a, r.m[0] * a / r.m[1] + r.b], [z, r.m[0] * z / r.m[1] + r.b]]; }
  /* points of the rule all along it, whole numbers or not */
  function many4(r, R){ const L = [], g = S.R === R && !G.card ? rngs() : [R.rg, R.rg], [lo, hi] = r.v != null ? g[1] : g[0], inG = p => p.every((v, i) => v >= g[i][0] && v <= g[i][1]); for(let i = lo * 2; i <= hi * 2; i++){ const t = i / 2 + (i % 3 === 0 ? 0 : i % 3 === 1 ? .1 : -.1), v = clamp(r6(t), lo, hi), p = r.v != null ? [r.v, v] : [v, yAt(r, v)]; if(inG(p)) L.push(p); } return L; }
  function pRu(sp, k, b){
    const q = S.q, R = S.R, u = G.u, L = liveAt(k), F = planeF(b, R.w0), r = L ? L.r : q.r, wh_ = q.kind === "wh", D = bwS(sp, F, optOf(R, { ct:.9, w:Math.max(sideWd(R, 1, 2, 0, 0), txW("\u22124.5", clamp(u * .84, 11.5, 21) * 1.08)) })); if(G.card){ if(wh_) R.P.forEach((p, i) => sp.push(dotS("w" + i, F.P(p), COL.ink, u * .36))); return; }
    const M = k >= (IDX.try == null ? 99 : IDX.try) ? needLive() : null, li = rv(k, "line"), more = isS(k, "line") ? seg(G.e, .1, .95) : IDX.line != null && k > IDX.line ? 1 : 0, big = u * .36, E = ends4(r, F);
    if(L){
      if(L.ln) sp.push(plS("rule", [F.P(E[0]), F.P(E[1])], COL.ans, { sw:u * .3, o:.4, soft:true, z:1 })); L.hit.forEach((p, i) => sp.push(dotS("h" + i, F.P(p), COL.ans, u * .28, { z:2, o:.75 }))); const p = [L.x, L.y], ok = fitsR(r, p); dropS(sp, "d", F, D, p, { x:vs(p[0], 3), y:vs(p[1], 3) }); sp.push(hdlS("mk", F.P(p), ok ? COL.ans : CPT, u * .56)); const h = `([t]${vs(p[0], 3)}[/], [p]${vs(p[1], 3)}[/])`, C = roundP(F.P(p), txW(plain(h), u * 1.12), u * 1.12, u * .7, [1, -1]); sp.push(txS("mkt", C[0].x, C[0].y, h, { fs:u * 1.12, c:ok ? COL.ans : CPT, alts:C.slice(1), pri:9, z:4 })); G.H1 = { F, one:F.P(p) }; return;
    }
    if(li > 0) sp.push(plS("rule", [F.P(E[0]), F.P(lerp2(E[0], E[1], li))], COL.ans, { sw:u * .3, o:.34, soft:true, z:1 }));
    if(more > 0){ const A = many4(r, R), n = A.length; A.forEach((p, i) => { const o = seg(more, i / n * .8, i / n * .8 + .2); if(o > 0) sp.push(dotS("a" + i, F.P(p), COL.ans, u * .2, { o:o * .8, z:2 })); }); }
    if(wh_) R.P.forEach((p, i) => { const on = isS(k, "whr") ? rv(k, "whr") : 1; sp.push(dotS("w" + i, F.P(p), on > .5 ? COL.ans : COL.ink, big, { z:3 })); if(k <= IDX.whr){ const h = `(${vs(p[0], 3)}, ${vs(p[1], 3)})`, C = roundP(F.P(p), txW(h, u * .92), u * .92, big, [1, 1]); sp.push(txS("wt" + i, C[0].x, C[0].y, h, { fs:u * .92, alts:C.slice(1), pri:6, z:4 })); } });
    if(M && !wh_) M.pts.forEach((p, i) => { const ok = fitsR(r, p), last = isS(k, "try") && i === M.pts.length - 1; if(!ok && !isS(k, "try")) return; const P = F.P(p); if(ok) sp.push(dotS("p" + i, P, COL.ans, big * (last ? 1.2 : 1), { z:3 })); else sp.push(rawS("p" + i, `<path d="M${f1(P[0] - big)} ${f1(P[1] - big)}l${f1(2 * big)} ${f1(2 * big)}M${f1(P[0] + big)} ${f1(P[1] - big)}l${f1(-2 * big)} ${f1(2 * big)}" stroke="#e11d48" stroke-width="${f1(u * .22)}" stroke-linecap="round"/>`, { z:3 })); if(last){ dropS(sp, "d", F, D, p, { x:vs(p[0], 3), y:vs(p[1], 3) }); } });
    if(isS(k, "try")) G.H1 = { F, tap:true };
    const mi = rv(k, "mid"); if(isS(k, "mid")){ const p = R.mp, v = r.v != null; if(v){ if(mi > 0) sp.push(dotS("mp", F.P(p), CPT, u * .42, { o:seg(mi, .4, .7), z:4 })); dropS(sp, "d", F, D, p, { py:0, px:0 }); chipA(sp, "dcy", F, D, 1, p[1], vs(p[1], 3), { at:p }); if(mi > 0) sp.push(lnS("m1", [D.iy, F.Y(p[1])], [lerp(D.iy, F.X(p[0]), seg(mi, 0, .5)), F.Y(p[1])], CY, { sw:u * .16, dash:"7 5" }), lnS("m2", F.P(p), [F.X(p[0]), lerp(F.Y(p[1]), D.ix, seg(mi, .5, .9))], CX, { sw:u * .16, dash:"7 5" })); if(mi > .9) chipA(sp, "dcx", F, D, 0, p[0], vs(p[0], 3), { at:p, o:seg(mi, .9, 1) }); }
      else { chipA(sp, "dcx", F, D, 0, p[0], vs(p[0], 3), { at:p }); if(mi > 0){ sp.push(lnS("m1", [F.X(p[0]), D.ix], [F.X(p[0]), lerp(D.ix, F.Y(p[1]), seg(mi, 0, .5))], CX, { sw:u * .16, dash:"7 5" }), lnS("m2", F.P(p), [lerp(F.X(p[0]), D.iy, seg(mi, .5, .9)), F.Y(p[1])], CY, { sw:u * .16, dash:"7 5", o:mi > .5 ? 1 : 0 })); if(mi > .4) sp.push(dotS("mp", F.P(p), CPT, u * .42, { o:seg(mi, .4, .6), z:4 })); if(mi > .9) chipA(sp, "dcy", F, D, 1, p[1], vs(p[1], 3), { at:p, o:seg(mi, .9, 1) }); } } }
    const od = rv(k, "odd"); if(isS(k, "odd") && od > 0) ptB(sp, "op", F, R.op, "", `(${vs(R.op[0], 3)}, ${vs(R.op[1], 3)})`, R.oy ? COL.ans : "#e11d48", { o:od });
  }

  /* =====================================================================
     THE QUESTION CARD
     ===================================================================== */
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, big = h => `<div class="num bigQ">${h}</div>`, T = h => `<div class="taskL">${h}</div>`, fig = (w, h, u) => cardFig(w, h, u), nm = (n, r) => `<span class="nw"><b>${n}</b>${pH(r, R.f)}</span>`;
    if(K === "rd") return { t:"Where is it?", s:R.zoom ? "It isn’t where two lines cross" : "Read the point", slot:T("What are the coordinates of P?"), fig:fig(420, 300, 13) };
    if(K === "sc") return { t:"Where is it?", s:"Look at the scale first", slot:T("What are the coordinates of P?"), fig:fig(400, 290, 13) };
    if(K === "pl") return { t:"Put it there", s:"Plot a point", slot:big(nm("A", R.T[0])), note:"Point to where it goes. Then we’ll put it there." };
    if(K === "tw") return { t:"Put them there", s:"The same two numbers", slot:`<div class="num bigQ two2">${R.put.map((z, i) => nm(z.n, z.r)).join("")}</div>`, note:"Is it the same place both times?" };
    if(K === "rc") return { t:"The fourth corner", s:"A rectangle with one corner missing", slot:T("Where does D go to make the rectangle ABCD?"), fig:fig(420, 300, 13) };
    if(K === "ft") return { t:"Make them fit", s:"Three points and an empty plane", slot:`<div class="num bigQ two2" style="font-size:.86em">${R.put.map((z, i) => nm(z.n, R.T[i])).join("")}</div>`, note:"The plane goes 6 squares each way. What should each square be worth?" };
    if(K === "hu") return { t:"The hidden point", s:TEAM.on ? "Two teams, taking turns" : "How few guesses do you need?", slot:T("There is a point hiding on this plane. Guess where it is."), fig:fig(372, 222, 12), note:`After every guess, the board only says which way to go. ${q.own ? "Someone in the room has hidden it." : q.c === 1 ? "Both of its coordinates are whole numbers." : q.c === 2 ? "Its coordinates can be halves." : "Its coordinates have one decimal place."}` };
    if(K === "wh") return { t:"What do they share?", s:"Five points and one rule", slot:T("All of these points fit the same rule. What is it?"), fig:fig(410, 300, 13) };
    return { t:"What do they share?", s:"Points with a rule", slot:big(cap(sayR(q.r))), note:"Find some points that fit the rule. They don’t have to be whole numbers." };
  }

  /* =====================================================================
     EXPLORE, AND THE OTHER STEPS WHERE THINGS ARE MOVED
     ===================================================================== */
  const TEAM = { n:[0, 0], turn:0, on:false };
  function firstLive(){
    const q = S.q, R = S.R, K = q.kind; if(K === "hu"){ const m = Math.round((R.rg[0] + R.rg[1]) / 2 * q.c) / q.c; return { G:[], K:{ x:[-99, 99], y:[-99, 99] }, cur:[m, m], won:false, show:!q.bare, zt:0, zw:R.w0, log:false }; }
    if(K === "ru" || K === "wh") return { pts:[], r:q.r, x:q.q1 ? 1 : -1, y:q.q1 ? 1 : -1, hit:[], ln:false, ch:null };
    const c = R.hun ? 10 : R.cx === R.cy ? Math.max(R.cx, 2) : R.cx, p = R.p.map(v => Math.round(v * c) / c); return { P:R.put.map(() => null), sel:0, chk:false, zt:0, zc:R.p.map((v, i) => 0), x:p[0], y:p[1], c, f:R.f, sw:K === "tw", ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const steps2 = L => curId() === "put" ? S.R.hun ? [100, 100] : [S.R.cx, S.R.cy] : S.q.kind === "hu" ? [S.q.c, S.q.c] : S.q.tab === 4 ? [2, 2] : [L.c, L.c];
  /* how far a point can go: to the edge of the plane on the board */
  const rngs = () => { const R = S.R, F = G.F0 || R.w0, m = i => [Math.ceil((i ? F.y0 : F.x0) + .15), Math.floor((i ? F.y1 : F.x1) - .15)]; return S.q.kind === "hu" ? [R.rg, R.rg] : S.q.kind === "ft" ? [[-6, 6], [-6, 6]] : [m(0), m(1)]; };
  const snap2 = (L, p) => { const c = steps2(L), r = rngs(); return p.map((v, i) => r6(clamp(Math.round(v * c[i]) / c[i], r[i][0], r[i][1]))); };
  /* four arrows: left and right change x, down and up change y */
  const padB = p => { const r = rngs(), z = p || [null, null], at = (i, d) => z[i] != null && (d < 0 ? z[i] <= r[i][0] + 1e-5 : z[i] >= r[i][1] - 1e-5); return `<div class="padB"><div>${chip("mx", -1, "◂", "", at(0, -1))}<b class="cX">x</b>${chip("mx", 1, "▸", "", at(0, 1))}</div><div>${chip("my", -1, "▾", "", at(1, -1))}<b class="cY">y</b>${chip("my", 1, "▴", "", at(1, 1))}</div></div>`; };
  const zoomB = L => chip("zoom", 1, L.zt > .5 ? "The whole plane" : "Look closer");
  function putMsg(L){
    const R = S.R, q = S.q, n = R.put.length, ok = R.put.map((z, i) => L.P[i] && sameP(L.P[i], z.p)), all = ok.every(Boolean); if(all) return vsay(n > 1 ? "Yes: all of them." : q.kind === "rc" ? "Yes: that makes a rectangle." : "Yes: that is the place.", "good");
    const i = ok[L.sel] || !L.P[L.sel] ? L.P.findIndex((z, j) => z && !ok[j]) : L.sel; if(i < 0) return vsay(`${ok.filter(Boolean).length} of ${n} so far. ${R.put.filter((z, j) => !L.P[j]).map(z => z.n).join(" and ")} still to go.`, "ask");
    const at = L.P[i], z = R.put[i], c = [R.cx, R.cy].map(c => R.hun ? 100 : c), T = at.map((v, j) => rat(r6(Math.round(v * c[j]) * (j ? R.sy : R.sx)), c[j])), here = `Your point is at ${plH(T, R.f)}.`, ox = same(at[0], z.p[0]), oy = same(at[1], z.p[1]);
    if(q.kind === "rc"){ const nx = "ABC"[R.gx], ny = "ABC"[R.gy]; return vsay(`${here} ${ox ? `It is in line with ${nx}, up and down. Is it level with ${ny}?` : oy ? `It is level with ${ny}. Is it in line with ${nx}, up and down?` : "Which corner is it straight above or below? Which one is it level with?"}`, "ask"); }
    if(sameP(at, [z.p[1], z.p[0]])) return vsay(`${here} Which number comes first, across or up?`, "ask"); const ax = same(Math.abs(at[0]), Math.abs(z.p[0])), ay = same(Math.abs(at[1]), Math.abs(z.p[1])); if(ax && ay) return vsay(`${here} Check the sign of ${ox ? yI : oy ? xI : "each number"}: which side of zero is it?`, "ask"); if(ox || oy) return vsay(`${here} ${ox ? xI : yI} is right. Look again at ${ox ? yI : xI}.`, "ask"); return vsay(`${here} Start again from zero: across first.`, "ask");
  }
  function putCard(){
    const L = needLive(), R = S.R, n = R.put.length, any = L.P.some(Boolean), z = R.put[L.sel], rc = S.q.kind === "rc";
    const head = n > 1 ? `<div class="goL">${R.put.map((w, i) => chip("sel", i, `<span class="nw"><b>${w.n}</b>${plH(R.T[i], R.f)}</span>`, (L.sel === i ? " on" : "") + (L.chk && L.P[i] && sameP(L.P[i], w.p) ? " got" : ""))).join("")}</div>` : `<div class="bigP">${rc ? "Where is D?" : `${z.n}${pH(R.T[0], R.f)}`}</div>`;
    return `${head}${padB(L.P[L.sel])}<div class="ovBtns">${chip("chk", 1, "Check", " go", !any)}${Math.max(R.cx, R.cy) > 2 || R.hun ? zoomB(L) : ""}</div>${L.chk ? putMsg(L) : `<div class="tryL">${any ? "Drag it, or use the arrows." : "Tap the plane to put it there."}</div>`}`;
  }

  /* the game */
  function clueOf(p){ const P = S.R.p; return [0, 1].map(i => same(p[i], P[i]) ? 0 : P[i] > p[i] ? 1 : -1); }
  function guess(){
    const L = needLive(); if(L.won) return; const p = L.cur.slice(), [x, y] = clueOf(p); L.G.push({ p, x, y, t:TEAM.on ? TEAM.turn : null }); [["x", x, 0], ["y", y, 1]].forEach(([k, d, i]) => { L.K[k] = d === 0 ? [p[i], p[i]] : d > 0 ? [Math.max(L.K[k][0], p[i]), L.K[k][1]] : [L.K[k][0], Math.min(L.K[k][1], p[i])]; });
    if(!x && !y){ L.won = true; if(TEAM.on) TEAM.n[TEAM.turn]++; } if(TEAM.on) TEAM.turn = 1 - TEAM.turn; REST.clear();
  }
  const knowS = (L, i) => { const K = i ? L.K.y : L.K.x, w = i ? yI : xI, a = K[0] > -90, b = K[1] < 90; return K[0] === K[1] ? `${w} is ${N(K[0])}.` : a && b ? `${w} is between ${between(K[0], K[1])}.` : a ? `${w} is greater than ${N(K[0])}.` : b ? `${w} is less than ${N(K[1])}.` : ""; };
  const TN = ["Blue", "Orange"];
  function huntCard(){
    const L = needLive(), q = S.q, R = S.R, n = L.G.length, g = L.G[n - 1], T = L.cur.map(v => rat(Math.round(v * q.c), q.c));
    const tm = TEAM.on ? `<div class="teamR">${[0, 1].map(i => `<span class="t${i}${!L.won && TEAM.turn === i ? " now" : ""}">${TN[i]}<b>${TEAM.n[i]}</b></span>`).join("")}</div>` : "";
    if(L.won){ const w = g.t == null ? "" : `${TN[g.t]} found it. `; return `${tm}<div class="bigP">${pH(q.p, R.f)}</div>${vsay(`${w}${n} ${n === 1 ? "guess" : "guesses"}. ${n <= R.par ? `It can always be done in ${R.par}, so that is good going.` : `It can always be done in ${R.par}. How?`}`, "good")}<div class="ovBtns">${chip("again", 1, "Hide another one", " go")}</div>`; }
    /* the clues: an arrow for the way to go from the last guess, and what is known. The card keeps its size from the first guess to the last */
    const cl = [0, 1].map(i => { const d = g ? i ? g.y : g.x : null, w = i ? yI : xI, last = d ? `${w} is ${d > 0 ? "greater" : "less"} than ${N(g.p[i])}` : `${w} is ${g ? N(g.p[i]) : "?"}`, ar = d == null ? "?" : !d ? "✓" : i ? d > 0 ? "▲" : "▼" : d > 0 ? "▶" : "◀"; return `<div class="${d === 0 ? "hit" : d == null ? "no" : i ? "y" : "x"}"><span class="ar">${ar}</span><span>${L.show && g ? knowS(L, i).slice(0, -1) : last}</span></div>`; }).join("");
    return `${tm}<div class="bigP${TEAM.on ? " sm" : ""}">${pH(T, R.f)}</div>${padB(L.cur)}<div class="ovBtns">${chip("guess", 1, n ? `Guess ${n + 1}` : "Guess", " go")}${q.c > 2 || L.zt > 0 ? zoomB(L) : ""}</div><div class="clue">${cl}</div><div class="ovBtns">${tog("shade", L.show, "Show what is ruled out")}</div>`;
  }

  /* points for a rule */
  function goals4(L){ const r = S.q.r, G_ = L.pts.filter(p => fitsR(r, p)), v = r.v != null, i = v ? 1 : 0, w = v ? yI : xI, q1 = S.q.q1, sc = p => !isInt(p[i]); return [["Three that fit", G_.length >= 3], [`One where ${w} isn’t a whole number`, G_.some(sc)], q1 ? ["Five that fit", G_.length >= 5] : [`One where ${w} is less than zero`, G_.some(p => p[i] < 0)]]; }
  function tryCard(){
    const L = needLive(), r = S.q.r, n = L.pts.length, p = L.pts[n - 1], ok = p && fitsR(r, p), g = goals4(L), all = g.every(z => z[1]); let m = `<div class="tryL">Tap the plane where you think a point fits.</div>`;
    if(p) m = vsay(ok ? `${PXN(p)}: ${calcR(r, r.v != null ? p[1] : p[0])}. It fits.` : `${PXN(p)}: ${r.v != null ? `${xI} is ${N(p[0])} here, and it has to be ${N(r.v)}` : mOf(r) === -1 && r.b ? `${N(p[0])} and ${N(p[1])} add to ${N(r6(p[0] + p[1]))}, not ${N(r.b)}` : mOf(r) === 0 ? `${yI} is ${N(p[1])} here, and it has to be ${N(r.b)}` : `${calcR(r, p[0])}, not ${N(p[1])}`}.`, ok ? "good" : "ask");
    return `<div class="stm taskL">${cap(sayR(r))}.</div><ul class="cks">${g.map(z => `<li class="${z[1] ? "y" : ""}"><span>${z[0]}</span></li>`).join("")}</ul>${m}<div class="ovBtns">${chip("undo", 1, "Take the last one away", "", !n)}${chip("clr", 1, "Clear", "", !n)}</div>${all ? `<div class="tryL">You have what you need. What do you notice?</div>` : ""}`;
  }

  /* things to make in Explore. Each one can be done with the parts and the plane that are there */
  function chals(L){
    const R = S.R, c = L.c, r = rngs(), neg = r[0][0] < 0, sx = R.sx, sy = R.sy, f = fL(L), X = n => cH(ratL({ c }, n / c, sx), f), Y = n => cH(ratL({ c }, n / c, sy), f), P = (a, b) => `<span class="nw">(${X(a)}, ${Y(b)})</span>`, rn = i => { let n; do n = rnd(r[i][0] * c + 1, r[i][1] * c - 1); while(n % c === 0 && c > 1); return n; }, at = (a, b) => (x, y) => same(x * c, a) && same(y * c, b), C = [];
    C.push(() => { const a = rn(0), b = rn(1); return { h:`Put it at ${P(a, b)}.`, ok:at(a, b) }; }, () => { const b = rn(1), a = rnd(r[0][0], r[0][1] - 3) * c, d = pick([1, 3, 5].filter(z => a / c + z <= r[0][1])) * (c % 2 ? 2 : 1) * c; if(a + d > r[0][1] * c || (d / 2) % 1) return null; return { h:`Put it halfway between ${P(a, b)} and ${P(a + d, b)}.`, ok:at(a + d / 2, b) }; });
    C.push(() => { const a = rnd(r[0][0] + 2, r[0][1]) * c, b = rnd(r[1][0], r[1][1]) * c, n = rnd(1, 2 * c - 1); if(n === c) return null; return { h:`Put it ${X(n)} to the left of ${P(a, b)}.`, ok:at(a - n, b) }; }, () => { const a = rnd(r[0][0], r[0][1]) * c, b = rnd(r[1][0] + 2, r[1][1]) * c, n = rnd(1, 2 * c - 1); if(n === c) return null; return { h:`Put it ${Y(n)} below ${P(a, b)}.`, ok:at(a, b - n) }; });
    C.push(() => ({ h:"Put it where swapping the two numbers makes no difference.", ok:(x, y) => same(x * sx, y * sy) }), () => isInt(r6(sx / c)) ? null : { h:`Put it on the x‑axis, where ${xI} isn’t a whole number.`, ok:(x, y) => same(y, 0) && !isInt(r6(x * sx)) });
    if(neg) C.push(() => { const a = -rnd(2, 4), b = rnd(1, 3); return { h:`Make ${xI} less than ${X(a * c)}, and ${yI} greater than ${Y(b * c)}.`, ok:(x, y) => x < a - 1e-5 && y > b + 1e-5 }; }, () => ({ h:"Put it on the y‑axis, below the x‑axis.", ok:(x, y) => same(x, 0) && y < 0 }), () => { const a = -rnd(1, 4); return { h:`Put it on the left of ${X(a * c)}, but on the right of ${X((a - 1) * c)}.`, ok:x => x < a - 1e-5 && x > a - 1 + 1e-5 }; }); else C.push(() => { const a = rnd(2, 5); return { h:`Put it on the right of ${X(a * c)}, but on the left of ${X((a + 1) * c)}.`, ok:x => x > a + 1e-5 && x < a + 1 - 1e-5 }; });
    return C;
  }
  function chals4(L){ const r = L.r, [lo, hi] = S.R.rg, C = []; for(let x = lo * 2; x <= hi * 2; x++){ const y = x / 2; if(r.v != null) C.push([r.v, y]); else { const z = [y, yAt(r, y)]; if(isInt(2 * z[1])) C.push(z); } } const V = C.filter(p => inW(S.R, p)), T = [], add = (h, ok) => { if(V.some(ok)) T.push({ h, ok:(x, y) => fitsR(r, [x, y]) && ok([x, y]) }); }; add(`Find one where ${yI} is 0.`, p => same(p[1], 0)); const p1 = pick(V), p2 = pick(V.filter(p => !isInt(p[0]) || !isInt(p[1])).concat([p1])); if(r.v == null) add(`Find the one where ${xI} is ${N(p2[0])}.`, p => same(p[0], p2[0])); if(r.v != null || mOf(r)) add(`Find the one where ${yI} is ${N(p1[1])}.`, p => same(p[1], p1[1])); add("Find one where both numbers are less than zero.", p => p[0] < 0 && p[1] < 0); add(`Find one where ${xI} is less than zero and ${yI} is greater than zero.`, p => p[0] < 0 && p[1] > 0); if(!(r.v == null && mOf(r) === 1)) add("Find the one where the two numbers are equal.", p => same(p[0], p[1])); add("Find one where neither number is a whole number.", p => !isInt(p[0]) && !isInt(p[1])); return T; }
  const okCh = (c, L) => !!(c && c.ok(L.x, L.y));
  function newChal(L){ for(let i = 0; i < 80; i++){ const c = S.q.tab === 4 ? pick(chals4(L)) : pick(chals(L))(); if(c && !okCh(c, L) && !(L.ch && L.ch.h === c.h)) return c; } return null; }
  const RULES = [RL(1, 1, 2), RL(1, 1, -3), RL(-1, 1, 4), RL(2, 1, 0), RL(0, 1, 3), VR(4), RL(1, 2, 0), RL(-1, 1, 0), RL(2, 1, 1), RL(1, 1, 0), RL(0, 1, -2), VR(-3), RL(-1, 1, 1)];
  const CUTS = [1, 2, 3, 4, 5, 10];
  function liveCard(){
    const L = needLive(), c = L.ch, done = okCh(c, L);
    if(S.q.tab === 4){ const p = [L.x, L.y], ok = fitsR(L.r, p); return `<div class="stm taskL">${cap(sayR(L.r))}.</div>${padB(p)}${vsay(ok ? `${PXN(p)} fits.` : L.r.v != null ? `${xI} is ${N(p[0])}, and it has to be ${N(L.r.v)}.` : `${xI} is ${N(p[0])}, so ${yI} has to be ${N(yAt(L.r, p[0]))}.`, ok ? "good" : "ask")}<div class="ovBtns">${chip("rule", 1, "Another rule")}${tog("ln", L.ln, "Show the line")}${chip("grapher", 1, "On the grapher")}</div>${chalB(L, c && c.h, done)}`; }
    const T = TL(L), f = fL(L), sc = S.R.sx !== 1 || S.R.sy !== 1; return `<div class="bigP">${pH(T, f)}</div>${padB([L.x, L.y])}${sc ? "" : stepr("cut", "Parts in each square", L.c, L.c <= 1, L.c >= 10)}<div class="ovBtns">${sc ? "" : zoomB(L)}${tog("swp", L.sw, "Show its swap")}</div>${chalB(L, c && c.h, done)}`;
  }

  /* ---------------- hands on the board ---------------- */
  const inF = (F, p) => p[0] > F.x - 6 && p[0] < F.R + 6 && p[1] > F.y - 6 && p[1] < F.B + 6;
  function setCur(p){ const L = needLive(), id = curId(), v = snap2(L, p); if(id === "put"){ if(L.sel == null) L.sel = 0; L.P[L.sel] = v; L.chk = false; } else if(id === "hunt") L.cur = v; else { L.x = v[0]; L.y = v[1]; if(S.q.tab === 4 && fitsR(L.r, v) && !L.hit.some(z => sameP(z, v))) L.hit.push(v); } }
  const curP = () => { const L = needLive(), id = curId(); return id === "put" ? L.P[L.sel] : id === "hunt" ? L.cur : [L.x, L.y]; };
  /* a hand can't take a point off the part that is on the board. The arrows can, and the board goes with it */
  const inFr = (F, v) => { const c = steps2(needLive()), lim = [[F.x0, F.x1], [F.y0, F.y1]]; return v.map((z, i) => clamp(z, Math.ceil(lim[i][0] * c[i]) / c[i], Math.floor(lim[i][1] * c[i]) / c[i])); };
  function handDown(p){
    if(!liveOn() || S.go) return false; const Z = G.H1, F = Z && Z.F, L = needLive(); if(!F || !inF(F, p)) return false; const id = curId(), v = [F.ix(p[0]), F.iy(p[1])], nr = Math.max(G.u * 1.7, 26);
    if(id === "try"){ const s = snap2(L, v), i = L.pts.findIndex(z => sameP(z, s)); if(i >= 0) L.pts.splice(i, 1); else { if(L.pts.length >= 24) L.pts.shift(); L.pts.push(s); } hintKey = ""; draw(); return false; }
    if(id === "put"){ const h = Z.pts.map(z => ({ z, d:dist(z.p, p) })).filter(z => z.d < nr).sort((a, b) => a.d - b.d || (a.z.i === L.sel ? -1 : 1))[0]; if(h){ const was = L.sel === h.z.i; L.sel = h.z.i; const at = L.P[h.z.i]; S.drag = { off:[at[0] - v[0], at[1] - v[1]], tap:was ? inFr(F, v) : null, p }; } else { setCur(inFr(F, v)); S.drag = { off:[0, 0] }; } return true; }
    if(id === "hunt" && L.won) return false; const c = curP(), d = Z.one && dist(Z.one, p) < nr; S.drag = { off:d ? [c[0] - v[0], c[1] - v[1]] : [0, 0], tap:d ? inFr(F, v) : null, p }; if(!d) setCur(inFr(F, v)); return true;
  }
  function handMove(p){ const D = S.drag, Z = G.H1; if(!D || !Z) return; if(D.tap){ if(dist(D.p, p) < 5) return; D.tap = null; } const F = Z.F; setCur(inFr(F, [F.ix(clamp(p[0], F.x, F.R)) + D.off[0], F.iy(clamp(p[1], F.y, F.B)) + D.off[1]])); }
  function handUp(){ const L = needLive(), id = curId(), D = S.drag; if(D && D.tap){ setCur(D.tap); draw(); }   // a tap beside the point moves it there; taking hold of it and dragging doesn't make it jump
    if(id === "put"){ const j = L.P.findIndex(z => !z); if(j >= 0 && S.q.kind !== "rc") L.nx = j; } follow(L); }
  function handOver(p){ if(!liveOn() || !G.H1) return ""; const Z = G.H1, id = curId(); if(!inF(Z.F, p)) return ""; if(id === "hunt" && needLive().won) return ""; const nr = Math.max(G.u * 1.7, 26); return Z.one && dist(Z.one, p) < nr || Z.pts && Z.pts.some(z => dist(z.p, p) < nr) ? "grab" : "cross"; }
  /* close in, the board goes with the point when it is moved to another square */
  function follow(L){ const p = curP(); if(!p || !(L.zt >= 1)) return; if(S.q.kind === "hu"){ const w = L.zw; if(p[0] < w.x0 || p[0] > w.x1 || p[1] < w.y0 || p[1] > w.y1) goLive({ zt:0 }, 900); return; } const m = p.map((v, i) => Math.abs(v - L.zc[i]) > .73 ? isInt(v) ? v + (v > L.zc[i] ? .5 : -.5) : Math.floor(v) + .5 : L.zc[i]); if(!sameP(m, L.zc)) goLive({ zc:m }, 420); }
  const zcOf = p => p.map((v, i) => { const r = rngs()[i]; return clamp(isInt(v) ? v + .5 : Math.floor(v) + .5, r[0] + .5, r[1] - .5); });

  function onAct(act, v){
    if(!liveOn() || S.go) return; const L = needLive(), d = +v, id = curId();
    if(act === "mx" || act === "my"){ const i = act === "my" ? 1 : 0, c = steps2(L), p = (curP() || [0, 0]).slice(), first = id === "put" && !L.P[L.sel]; if(!first) p[i] = r6(p[i] + d / c[i]); setCur(p); REST.clear(); draw(); follow(L); return; }
    if(act === "zoom"){ if(L.zt > .5){ goLive({ zt:0 }, 1100); return; } if(id === "hunt"){ const w = L.zw = winK(L.K, S.R), p = L.cur; if(p[0] < w.x0 || p[0] > w.x1 || p[1] < w.y0 || p[1] > w.y1) setCur([(w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2]); } else L.zc = zcOf(curP() || [0, 0]); if(L.sw) L.sw = false; goLive({ zt:1 }, 1300); return; }
    if(act === "sel"){ L.sel = d; } else if(act === "chk"){ L.chk = true; REST.clear(); }
    else if(act === "guess") guess(); else if(act === "again"){ newQ(); return; } else if(act === "shade") L.show = !L.show;
    else if(act === "undo") L.pts.pop(); else if(act === "clr") L.pts = [];
    else if(act === "rule"){ const R0 = RULES.filter(r => sayR(r) !== sayR(L.r) && (!S.q.q1 || many4(r, S.R).length > 6)); L.r = pick(R0); L.hit = []; L.ch = null; if(fitsR(L.r, [L.x, L.y])) L.hit.push([L.x, L.y]); } else if(act === "ln") L.ln = !L.ln;
    else if(act === "grapher"){ const r = L.r, t = r.v != null ? `x = ${r.v}` : `y = ${mOf(r) === 0 ? r.b : `${mOf(r) === 1 ? "" : mOf(r) === -1 ? "-" : mOf(r)}x${r.b ? (r.b > 0 ? " + " : " - ") + Math.abs(r.b) : ""}`}`; if(window.MMTBeside) MMTBeside.open("grapher", [t]); else window.open("../../../../grapher/", "_blank"); return; }
    else if(act === "cut"){ const i = clamp(CUTS.indexOf(L.c) + d, 0, CUTS.length - 1); L.c = CUTS[i]; L.f = S.R.f; L.x = r6(Math.round(L.x * L.c) / L.c); L.y = r6(Math.round(L.y * L.c) / L.c); if(L.ch && !done0(L)) L.ch = null; REST.clear(); }
    else if(act === "swp"){ L.sw = !L.sw; if(L.sw && L.zt > 0){ goLive({ zt:0 }, 900); return; } }
    else if(act === "chal") L.ch = newChal(L);
    draw();
  }
  const done0 = L => okCh(L.ch, L);
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CPT(){ return CPT; },
      get CUTS(){ return CUTS; },
      get CX(){ return CX; },
      get CY(){ return CY; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EVW(){ return EVW; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FR3(){ return FR3; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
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
      get PLUS(){ return PLUS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PXN(){ return PXN; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RL(){ return RL; },
      get RLw(){ return RLw; },
      get RN(){ return RN; },
      get RULES(){ return RULES; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCL(){ return SCL; },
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
      get TC(){ return TC; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TL(){ return TL; },
      get TN(){ return TN; },
      get TW(){ return TW; },
      get UDw(){ return UDw; },
      get VF(){ return VF; },
      get VF2(){ return VF2; },
      get VR(){ return VR; },
      get W(){ return W; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askC(){ return askC; },
      get askD(){ return askD; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get barP(){ return barP; },
      get between(){ return between; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get btw(){ return btw; },
      get buildSteps(){ return buildSteps; },
      get bwS(){ return bwS; },
      get cH(){ return cH; },
      get cT(){ return cT; },
      get cX(){ return cX; },
      get cY(){ return cY; },
      get calcR(){ return calcR; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chals(){ return chals; },
      get chals4(){ return chals4; },
      get chip(){ return chip; },
      get chipA(){ return chipA; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clueOf(){ return clueOf; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curP(){ return curP; },
      get curveS(){ return curveS; },
      get cutOf(){ return cutOf; },
      get cutsOf(){ return cutsOf; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dirA(){ return dirA; },
      get dist(){ return dist; },
      get done0(){ return done0; },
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
      get ends4(){ return ends4; },
      get eqA(){ return eqA; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get fL(){ return fL; },
      get facs(){ return facs; },
      get firstLive(){ return firstLive; },
      get fitsR(){ return fitsR; },
      get follow(){ return follow; },
      get frL(){ return frL; },
      get frac(){ return frac; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gC(){ return gC; },
      get gcd(){ return gcd; },
      get goals4(){ return goals4; },
      get grows(){ return grows; },
      get guess(){ return guess; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hf(){ return hf; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hopS(){ return hopS; },
      get hopsTo(){ return hopsTo; },
      get hun(){ return hun; },
      get huntCard(){ return huntCard; },
      get idAt(){ return idAt; },
      get inF(){ return inF; },
      get inFr(){ return inFr; },
      get inW(){ return inW; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get joinC(){ return joinC; },
      get knowS(){ return knowS; },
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
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get mOf(){ return mOf; },
      get makeQ(){ return makeQ; },
      get many4(){ return many4; },
      get met(){ return met; },
      get mid(){ return mid; },
      get mid10(){ return mid10; },
      get midA(){ return midA; },
      get midQ(){ return midQ; },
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
      get money(){ return money; },
      get mxH(){ return mxH; },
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
      get numV(){ return numV; },
      get oddQ(){ return oddQ; },
      get oddW(){ return oddW; },
      get okCh(){ return okCh; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optOf(){ return optOf; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pH(){ return pH; },
      get pHu(){ return pHu; },
      get pLive(){ return pLive; },
      get pN(){ return pN; },
      get pPl(){ return pPl; },
      get pRd(){ return pRd; },
      get pRu(){ return pRu; },
      get pT(){ return pT; },
      get padB(){ return padB; },
      get pairA(){ return pairA; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get partsT(){ return partsT; },
      get pastW(){ return pastW; },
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
      get ptB(){ return ptB; },
      get ptS(){ return ptS; },
      get putCard(){ return putCard; },
      get putMsg(){ return putMsg; },
      get putStep(){ return putStep; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratL(){ return ratL; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcLines(){ return rcLines; },
      get rcPts(){ return rcPts; },
      get readNum(){ return readNum; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rgX(){ return rgX; },
      get rgY(){ return rgY; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rngs(){ return rngs; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roundP(){ return roundP; },
      get rulB(){ return rulB; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get same(){ return same; },
      get sameP(){ return sameP; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayR(){ return sayR; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seedOf(){ return seedOf; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setCur(){ return setCur; },
      get setTab(){ return setTab; },
      get sgn(){ return sgn; },
      get shadB(){ return shadB; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get sideWd(){ return sideWd; },
      get signed(){ return signed; },
      get snap2(){ return snap2; },
      get snapP(){ return snapP; },
      get sqB(){ return sqB; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepW(){ return stepW; },
      get stepr(){ return stepr; },
      get steps2(){ return steps2; },
      get stepsFor(){ return stepsFor; },
      get stepsFt(){ return stepsFt; },
      get stepsHu(){ return stepsHu; },
      get stepsPl(){ return stepsPl; },
      get stepsRc(){ return stepsRc; },
      get stepsRd(){ return stepsRd; },
      get stepsRu(){ return stepsRu; },
      get stepsSc(){ return stepsSc; },
      get stepsTw(){ return stepsTw; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swapA(){ return swapA; },
      get tabP(){ return tabP; },
      get tabX(){ return tabX; },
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
      get tryCard(){ return tryCard; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get val(){ return val; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wayW(){ return wayW; },
      get wh(){ return wh; },
      get whQ(){ return whQ; },
      get wholeS(){ return wholeS; },
      get whyC(){ return whyC; },
      get winH(){ return winH; },
      get winK(){ return winK; },
      get winOf(){ return winOf; },
      get winQ(){ return winQ; },
      get winZ(){ return winZ; },
      get wrongC(){ return wrongC; },
      get xI(){ return xI; },
      get yAt(){ return yAt; },
      get yI(){ return yI; },
      get ynumS(){ return ynumS; },
      get zcOf(){ return zcOf; },
      get zmF(){ return zmF; },
      get zoomB(){ return zoomB; }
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
   POINTS ON THE PLANE. Every place has a name, also between the grid
   lines. Across first, then up or down.
   ===================================================================== */
const RT = v => rat(Math.round(v * 100), 100), P4 = [-5, 5, -5, 5], P1 = [0, 6, 0, 6], PTN = ["P", "A", "B", "Q", "T", "K"], hv = (a, b) => rnd(a * 2, b * 2) / 2, hfv = (a, b) => { let v; do v = hv(a, b); while(isInt(v)); return v; }, tn = (a, b) => { let v; do v = rnd(a * 10, b * 10) / 10; while(isInt(v)); return v; };
const planeP = (win, o) => planeSVG(Object.assign({ win, sq:win[0] < 0 ? 31 : 42, fs:13 }, o)), PAIRT = lab => `<span class="nw">${lab ? `<span class="prL">${lab}</span>` : ""}${PRB("(")}@0@${PRB(",")}@1@${PRB(")")}</span>`;
/* a pair to type: across first */
const pairF = (p, L) => { const [x, y] = p, sw = !eqv(x, y); return [Fn(x, { al:"The first number", w:"sm", neg:true }, [sw ? [y, "The first number says how far across. You have the up-and-down number there."] : null, x ? [-x, x < 0 ? "Left of zero is negative." : "Right of zero is positive."] : null].concat((L && L[0]) || [])), Fn(y, { al:"The second number", w:"sm", neg:true }, [sw ? [x, "The second number says how far up or down. You have the across number there."] : null, y ? [-y, y < 0 ? "Below zero is negative." : "Above zero is positive."] : null].concat((L && L[1]) || []))]; };
/* the way from zero: across (teal), then up or down (purple), as in the tool */
const routeL = p => [p[0] ? { pts:[[0, 0], [p[0], 0]], c:PLN.teal, sw:4 } : null, p[1] ? { pts:[[p[0], 0], [p[0], p[1]]], c:PLN.purple, sw:4 } : null].filter(Boolean), planeR = (win, L, o) => planeP(win, Object.assign({ lines:L.flatMap(z => routeL(z[0])), pts:L.map(z => [z[0][0], z[0][1], z[1], z[2] || PLN.green]) }, o)), winFor = p => p[0] >= 0 && p[1] >= 0 ? P1 : P4;
const goW = p => { const [x, y] = p, a = x ? `${nP(Math.abs(x))} ${x < 0 ? "left" : "right"}` : "", b = y ? `${nP(Math.abs(y))} ${y < 0 ? "down" : "up"}` : ""; return a && b ? `${a}, then ${b}` : a || b; }, whyRd = (n, p) => `From zero, go ${goW(p)}. So it is <b>${n ? n : ""}${pH(p)}</b>.`;
const rdM = (level, p, o) => btQ({ tab:1, kind:"rd", l:LVE[level], p:p.map(RT), f:0 }, Object.assign({ start:"card", stop:isInt(p[0]) && isInt(p[1]) ? "card" : "zoom", only:["btw", "zoom", "tn", "zoom2", "x", "y", "pair", "out"] }, o));
/* the part of the plane a point is in, two units wide, with tenths */
const lookAt = (p, g, o) => { const z = o && o.z || 1, a = Math.floor(p[0] / z - (half() ? .5 : 0)) * z, b = Math.floor(p[1] / z - (half() ? .5 : 0)) * z, w = 2 * z; return Object.assign({ look:46, win:[r6(a), r6(a + w), r6(b), r6(b + w)], xg:g, yg:g, bold:z, half:g * 5 < z ? z / 2 : 0, sq:g * 10 === z ? 15 : g * 5 === z ? 27 : 33, fs:13 }, o); };
/* ---------- read a point ---------- */
function ptRead(level){
  const n = "P"; let p, pic, q = `What are the coordinates of ${n}?`;
  if(level === "sweet"){ p = half() ? [rnd(1, 5), hfv(0, 5)] : [hfv(0, 5), rnd(1, 5)]; if(p[0] === p[1]) return null; pic = planeP(P1, { pts:[[p[0], p[1], n]] }); }
  else if(level === "mild"){ do p = [pick([hfv(-5, 5), rnd(-5, 5)]), hfv(-5, 5)]; while(!p[0] || Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pic = planeP(P4, { pts:[[p[0], p[1], n]] }); }
  else if(level === "medium"){ do p = [tn(-5, 5), tn(-5, 5)]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pic = planeSVG(lookAt(p, .1, { pts:[[p[0], p[1], n]] })); q += " Every small square is 0.1 wide."; }
  else { const g = pick([.2, .25, .01]), z = g === .01 ? .1 : 1, u = () => { let v; do v = r6(rnd(-5 / g, 5 / g) * g); while(isInt(r6(v / z))); return v; }; do p = [u(), u()]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pic = planeSVG(lookAt(p, g, { pts:[[p[0], p[1], n]], z })); q += " Work out what each small square is worth first."; }
  /* counting back from the wrong whole number: −3.3 read as −2.7 … */
  const mir = v => v < 0 && !isInt(v) ? r6(2 * Math.floor(v) + 1 - v) : null, up1 = v => isInt(v) ? null : r6(v < 0 ? v - 1 : v + 1), L = p.map((v, i) => [[mir(v), `${nP(v)} is further ${i ? "down" : "left"} than ${vs(Math.ceil(v))}. Count from ${vs(Math.ceil(v))}, away from zero.`], [up1(v), `Which two whole numbers is it between, ${i ? "up and down" : "across"}?`]]);
  return NUMQ(rdM(level, p, { cat:"pl-read", key:"r" + p, q, pic, same:false, calc:false, why:() => whyRd(n, p) }), pairF(p, L), PAIRT(n));
}
/* ---------- plot a point ---------- */
const plotSay = (p, q) => { const [x, y] = p, [a, b] = q; if(eqv(a, y) && eqv(b, x)) return `That is ${pH(q)}. The first number says how far across, so go across first.`; const s = []; if(!eqv(a, x)) s.push(eqv(a, -x) ? `${nP(x)} is to the ${x < 0 ? "left" : "right"} of zero.` : `Across: you are at ${nP(a)}, not ${nP(x)}.`); if(!eqv(b, y)) s.push(eqv(b, -y) ? `${nP(y)} is ${y < 0 ? "below" : "above"} zero.` : `Up and down: you are at ${nP(b)}, not ${nP(y)}.`); return s.join(" "); };
const plotQ1 = (o, p, plane, z) => PLOTQ(o, plane, 1, P => eqv(P[0][0], p[0]) && eqv(P[0][1], p[1]) ? true : plotSay(p, P[0]), [p], z);
function ptPlot(level){
  const n = pick(PTN); let p, pl;
  if(level === "sweet"){ p = half() ? [rnd(1, 5), hfv(0, 5)] : [hfv(0, 5), rnd(1, 5)]; if(p[0] === p[1]) return null; pl = { win:P1, sq:42, fs:13, snap:[.5, .5] }; }
  else if(level === "mild"){ do p = [hfv(-5, 5), pick([hfv(-5, 5), rnd(-5, 5)])]; while(!p[1] || Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pl = { win:P4, sq:32, fs:13, snap:[.5, .5] }; }
  else if(level === "medium"){ do p = [tn(-5, 5), tn(-5, 5)]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pl = lookAt(p, .1, { snap:[.1, .1] }); }
  else { const g = pick([.2, .25]), u = () => { let v; do v = r6(rnd(-4 / g, 4 / g) * g); while(isInt(v)); return v; }; do p = [u(), u()]; while(Math.abs(p[0]) === Math.abs(p[1]) || p[0] > 0 && p[1] > 0); pl = lookAt(p, g, { snap:[g, g] }); }
  return plotQ1({ cat:"pl-plot", key:"p" + p, q:`Put ${NW(n + ptT_(p))} on the grid.`, why:() => `From zero, go ${goW(p)}.` }, p, pl, pl.look ? {} : { ansDraw:(g, line) => routeL(p).map(z => line(z.pts, z.c)).join("") });
}
/* ---------- which square is it in? ---------- */
function ptBtw(level){
  const W = level === "sweet" ? [0, 5, 0, 5] : [-4, 4, -4, 4], N_1 = W[1] - W[0], g = v => level === "sweet" ? pick([hfv(0, 5), tn(0, 5)]) : level === "mild" ? pick([hfv(-4, 4), tn(-4, 4)]) : r6(tn(-4, 4) + (level === "spicy" ? pick([.04, .07, -.03]) : 0)); let p; do p = [g(), g()]; while(p.some(isInt) || p.some(v => v < W[0] || v > W[1]) || level !== "sweet" && p[0] > 0 && p[1] > 0 || Math.floor(p[0]) === Math.floor(p[1]));
  const u = level === "sweet" ? 46 : 36, l = 34, G1 = { W:l + N_1 * u + 26, H:N_1 * u + 46, bg:"", C:[], top:() => "" }, X = v => l + (v - W[0]) * u, Yv = v => 18 + (W[3] - v) * u, XY = []; for(let j = N_1 - 1; j >= 0; j--) for(let i = 0; i < N_1; i++){ XY.push([W[0] + i, W[2] + j]); G1.C.push({ x:X(W[0] + i), y:Yv(W[2] + j + 1), w:u, h:u, al:`the square from ${W[0] + i} to ${W[0] + i + 1} across, and from ${W[2] + j} to ${W[2] + j + 1} up` }); }
  let t = `<path d="M${X(W[0])} ${Yv(0)}H${X(W[1]) + 11}M${X(0)} ${Yv(W[2])}V${Yv(W[3]) - 11}" fill="none" stroke="#0f172a" stroke-width="2.6"/>` + txG(X(W[1]) + 17, Yv(0) - 6, "x", 17, COLF.line, "middle", "itv") + txG(X(0) + 13, Yv(W[3]) - 4, "y", 17, COLF.line, "middle", "itv"); for(let v = W[0]; v <= W[1]; v++){ if(v || level === "sweet") t += txG(X(v), Yv(0) + 17, vs(v), 14, COLF.mut, "middle", "halo"); if(v) t += txG(X(0) - 7, Yv(v) + 5, vs(v), 14, COLF.mut, "end", "halo"); }
  G1.top = i => i ? "" : t; const f = p.map(Math.floor), sol = XY.findIndex(q => q[0] === f[0] && q[1] === f[1]), bw = v => `between ${vs(Math.floor(v))} and ${vs(Math.floor(v) + 1)}`;
  return PKQ({ cat:"pl-btw", key:"b" + p, q:`${pH(p)} isn’t on a grid line. Tap the square that it is in.`, why:() => `${nP(p[0])} is ${bw(p[0])}, and ${nP(p[1])} is ${bw(p[1])}.` }, { G:G1, sol:[sol], one:true, max:1, big:level === "sweet" ? 1.45 : 1.4, how:"Tap a square.", what:["square", "squares"], none:"Tap a square first.", chk:on => { const q = XY[on[0]]; if(on[0] === sol) return true; if(q[0] === f[1] && q[1] === f[0]) return "You have gone up first. The first number says how far across."; const m = []; [0, 1].forEach(i => { if(q[i] !== f[i]) m.push(`${i ? "Up and down" : "Across"}, that square is ${bw(q[i] + .5)}.${p[i] < 0 && q[i] === f[i] + 1 ? ` ${nP(p[i])} is on the other side of ${vs(f[i] + 1)}: further from zero.` : ""}`); }); return m.join(" "); } });
}
/* ---------- which way do we go? ---------- */
function ptWay(level){
  if(level === "sweet"){ const p = half() ? [rnd(2, 5), hfv(0, 5)] : [hfv(1, 6), rnd(1, 4)]; if(p[0] === p[1]) return null; const g = (a, b, w) => `${nP(a)} across, then ${nP(b)} ${w || "up"}`; return CH({ cat:"pl-way", key:"w" + p, q:`Start at zero. How do you get to ${pH(p)}?`, pic2:planeR(P1, [[p, ""]]), why:() => `The first number is across, and the second is up: <b>${g(p[0], p[1])}</b>.` }, [[g(p[0], p[1])], [g(p[1], p[0]), `That gets you to ${pH([p[1], p[0]])}. The first number is across.`], [g(p[0], r6(p[0] + p[1])), `Both numbers count from zero. Go up ${nP(p[1])}, not ${nP(p[1])} more than ${nP(p[0])}.`]], 3); }
  if(level === "medium"){ const [a, b] = [tn(1, 5), tn(1, 5)]; if(a === b) return null; const s = pick([[-1, 1], [1, -1], [-1, -1]]), D = (x, y) => `${x < 0 ? "left" : "right"} of the ${Y_}-axis and ${y < 0 ? "below" : "above"} the ${X_}-axis`, O_ = [[1, 1], [-1, 1], [1, -1], [-1, -1]].filter(z => z[0] !== s[0] || z[1] !== s[1]), rt = [s[0] * a, s[1] * b]; return CH({ cat:"pl-way", key:"q" + rt, q:`A point is ${D(...s)}. Which one could it be?`, pic2:planeR(P4, [[rt, ""]]), why:() => `${s[0] < 0 ? "Left of zero, the first number is negative" : "Right of zero, the first number is positive"}, and ${s[1] < 0 ? "below zero the second one is negative" : "above zero the second one is positive"}.` }, [[pH(rt)]].concat(O_.map(z => [pH([z[0] * a, z[1] * b]), `That one is ${D(...z)}.`])), 4); }
  const s = pick([[-1, 1], [1, -1]]), D = z => `${z[0] < 0 ? "Left" : "Right"} of the ${Y_}-axis, and ${z[1] < 0 ? "below" : "above"} the ${X_}-axis`, a = LV("a"), b = LV("b"), W_ = [[-1, 1], [1, -1], [1, 1], [-1, -1]], rt = [s[1], s[0]];
  return CH({ cat:"pl-way", key:"ab" + s, q:`${a} is ${s[0] < 0 ? "negative" : "positive"} and ${b} is ${s[1] < 0 ? "negative" : "positive"}. Where is the point ${NW(`(${b}, ${a})`)}?`, pic:"", why:() => `Across comes first. In ${NW(`(${b}, ${a})`)} that is ${b}, which is ${rt[0] < 0 ? "negative, so go left" : "positive, so go right"}. Then ${a} is ${rt[1] < 0 ? "negative, so go down" : "positive, so go up"}.` }, [[D(rt)]].concat(W_.filter(z => z.join() !== rt.join()).map(z => [D(z), z.join() === s.join() ? `That is where ${NW(`(${a}, ${b})`)} is. Look which letter comes first.` : "Take the two signs one at a time, across first."])), 4);
}
/* ---------- the same place? ---------- */
function ptSame(level){
  const a = rnd(1, 5), b = pick([1, 2, 3, 4, 5].filter(v => v !== a)), T = pick([[1.5, "1½"], [2.5, "2½"], [0.5, "½"], [3.5, "3½"], [4.5, "4½"]]), sw = [`${pH([a, b])} and ${pH([b, a])}`, "n", `${pH([a, b])} is ${a} across. ${pH([b, a])} is ${b} across.`], eq = [`${pH([a, a])}, and ${pH([a, a])} the other way round`, "y", "Both numbers are the same, so swapping them changes nothing."], hf = [`${pH([T[0], b])} and ${NW(`(${T[1]}, ${b})`)}`, "y", `${T[0]} and ${T[1]} are the same number.`], ze = [`${NW(`(${a}, 2.5)`)} and ${NW(`(${a}, 2.50)`)}`, "y", "2.5 and 2.50 are the same number."], z5 = [`${NW(`(1.5, ${a})`)} and ${NW(`(1.05, ${a})`)}`, "n", "1.05 is only just past 1. 1.5 is halfway to 2."], sg = [`${pH([-a, b])} and ${pH([a, -b])}`, "n", "One is left and up. The other is right and down."], ax = [`${pH([0, b])} and ${pH([b, 0])}`, "n", `One is on the ${Y_}-axis, and the other is on the ${X_}-axis.`];
  const L = shuffle(level === "sweet" ? [sw, eq, half() ? hf : ze] : [pick([sw, ax]), pick([hf, eq]), pick([z5, sg]), ze]); return SORTQ({ cat:"pl-way", key:"same", keep:true, q:"Do they name the same place?", nudge:"Go across first each time, and see where you land.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["y", "The same"], ["n", "Different"]]);
}
/* ---------- on an axis ---------- */
function ptAxis(level){
  if(level === "sweet" || level === "mild" && half()){ const a = rnd(2, 5), y = half(), n = level === "mild" ? -a : a, rt = y ? [0, n] : [n, 0], ot = y ? [n, 0] : [0, n], A = y ? Y_ : X_, B = y ? X_ : Y_; return CH({ cat:"pl-axis", key:"ax" + y + n, q:`Which point is on the ${A}-axis?`, pic2:planeP(n < 0 ? P4 : P1, { pts:[[rt[0], rt[1], ptT_(rt), PLN.green], [ot[0], ot[1], ptT_(ot), PLN.red, 6, -9]] }), why:() => `Everywhere on the ${A}-axis, ${B} is 0. So it is <b>${pH(rt)}</b>.` }, [[pH(rt)], [pH(ot), `There ${A} is 0. That one is on the ${B}-axis.`], [pH([n, n]), "Neither number is 0, so it isn’t on an axis."], [pH(y ? [1, n] : [n, 1]), `Close, but it is 1 away from the ${A}-axis.`]], 4); }
  if(level === "mild"){ const a = () => pick([-1, 1]) * hfv(0, 5), L = shuffle([[[a(), 0], "x"], [[0, a()], "y"], [[a(), a()], "n"], [half() ? [0, rnd(1, 5)] : [-rnd(1, 5), 0], null]]); L.forEach(z => { if(!z[1]) z[1] = z[0][0] ? "x" : "y"; }); return SORTQ({ cat:"pl-axis", key:"axs", keep:true, q:"Where is each point?", nudge:"If the first number is 0, you don’t go across at all.", why:() => whyN(L.map(([p, k]) => k === "n" ? `${pH(p)}: neither number is 0.` : `${pH(p)}: ${k === "x" ? Y_ : X_} is 0, so it is on the ${k === "x" ? X_ : Y_}-axis.`)) }, L.map(z => [pH(z[0]), z[1]]), [["x", `On the ${X_}-axis`], ["y", `On the ${Y_}-axis`], ["n", "On neither"]]); }
  const k = rnd(2, 9), c = pick([2, 3, 4]), y = half(), a = LV("a"), big = c * k, o = pick([-3, 2, 5, -6]), ex = `${c}${a} ${MINUS} ${big}`, A = y ? Y_ : X_, B = y ? X_ : Y_;
  return NUMQ({ cat:"pl-axis", key:"axa" + k + c, q:`The point ${NW(y ? `(${ex}, ${vs(o)})` : `(${vs(o)}, ${ex})`)} is on the ${A}-axis. What is ${a}?`, pic:"", calc:false, why:() => `On the ${A}-axis, ${B} is 0. So ${NW(`${ex} = 0`)}, and ${NW(`${a} = <b>${k}</b>`)}.` }, [Fn(k, { al:"The value of a", w:"sm" }, [[big, `That makes ${NW(ex)} equal to ${vs(c * big - big)}. It has to be 0.`], [0, `If ${a} is 0, then ${NW(ex)} is ${vs(-big)}, not 0.`]])], `<span class="nw">${a} = @0@</span>`);
}
/* ---------- the fourth corner ---------- */
function ptRect(level){
  const v = level === "sweet" ? () => rnd(0, 6) : level === "mild" ? () => hv(-4, 4) : level === "medium" ? () => tn(-4, 4) : () => pick([hfv(-5, 5), rnd(-5, 5)]); let x1, x2, y1, y2; do { x1 = v(); x2 = v(); y1 = v(); y2 = v(); } while(x2 - x1 < 2 || y2 - y1 < 1.5 || level !== "sweet" && (x1 >= 0 || y1 >= 0 || x2 <= 0 || y2 <= 0) || level === "sweet" && x1 === y1);
  if(level === "spicy"){ const w = r6(x2 - x1), h = r6(y2 - y1); if(w === h) return null; return NUMQ(btQ({ tab:2, kind:"rc", l:"spicy", r:[x1, x2, y1, y2].map(RT), w:2 }, { cat:"pl-rect", key:"rc" + x1 + y1, q:`A rectangle has corners at ${pH([x1, y1])}, ${pH([x2, y1])} and ${pH([x2, y2])}. How wide is it, and how high?`, start:"card", stop:"put", only:["put", "dx", "dy", "see"], stepT:{ put:["Three corners", "How far is each side from zero?"] }, calc:true, why:() => `Across, from ${nP(x1)} to 0 is ${nP(-x1)}, and from 0 to ${nP(x2)} is ${nP(x2)}: <b>${nP(w)}</b>. Up, ${nP(-y1)} and ${nP(y2)} make <b>${nP(h)}</b>.` }), [Fn(w, { al:"How wide", w:"sm", unit:"units" }, [[r6(x2 + x1), "One corner is left of zero and the other is right of it. How far is each one from zero?"], [r6(Math.abs(x2 + x1)), "One corner is left of zero and the other is right of it. How far is each one from zero?"]]), Fn(h, { al:"How high", w:"sm", unit:"units" }, [[r6(Math.abs(y2 + y1)), "One corner is below zero and the other is above it. How far is each one from zero?"]])], `${LB("Wide:")} @0@|${LB("High:")} @1@`); }
  const w = rnd(0, 3), C = [[x1, y2], [x2, y2], [x2, y1], [x1, y1]], N3 = ["A", "B", "C"], D = C[(w + 3) % 4], K = [0, 1, 2].map(i => C[(w + i) % 4]), mid = [(x1 + x2) / 2, (y1 + y2) / 2], lb = p => [p[0], p[1], N3[K.indexOf(p)], PLN.blue, p[0] < mid[0] ? -9 : 9, p[1] < mid[1] ? 17 : -7], pic = level === "medium" ? "" : planeP(level === "sweet" ? P1 : P4, { pts:K.map(lb), lines:[{ pts:K, c:PLN.blue, sw:2.4 }] });
  return NUMQ(btQ({ tab:2, kind:"rc", l:LVE[level], r:[x1, x2, y1, y2].map(RT), w }, { cat:"pl-rect", key:"r4" + x1 + y1 + w, q:`${NW("A" + ptT_(K[0]))}, ${NW("B" + ptT_(K[1]))} and ${NW("C" + ptT_(K[2]))} are three corners of a rectangle. Where is the fourth corner, D?`, pic, same:false, start:"card", stop:"put", only:["put", "dx", "dy", "see"], stepT:{ put:["Three corners", "D makes the rectangle. Which corner is it straight above or below? Which one is it level with?"] }, calc:false, why:() => `D is straight ${K[2][0] === D[0] ? `above or below C, so ${X_} is ${nP(D[0])}. It is straight across from A, so ${Y_} is ${nP(D[1])}` : `above or below A, so ${X_} is ${nP(D[0])}. It is straight across from C, so ${Y_} is ${nP(D[1])}`}. D is <b>${pH(D)}</b>.` }), pairF(D, [[[D[0] === x1 ? x2 : x1, "Which corner is straight above or below D?"]], [[D[1] === y1 ? y2 : y1, "Which corner is straight across from D?"]]]), PAIRT("D"));
}
const ptT_ = p => LP.ptT(p);
/* ---------- scales ---------- */
function ptScale(level){
  if(level === "spicy"){ const hi = pick([28, 34, 45, 43, 38]), lo = -pick([12, 21, 26, 17]), P = [[pick([-3, -4]), hi], [2, lo], [5, rnd(-9, 9)]], R = g => Math.ceil(hi / g) + Math.ceil(-lo / g), G2 = [1, 2, 5, 10].map(g => [g, R(g)]), ok = G2.find(z => z[1] <= 16)[0]; if(G2.filter(z => z[1] <= 16 && z[1] >= 9).length > 1) return null; return CH({ cat:"pl-scale", key:"fit" + hi + lo, keep:true, q:`${pH(P[0])}, ${pH(P[1])} and ${pH(P[2])} have to fit on a grid that is 16 squares high. How much should each square be worth, up the ${Y_}-axis?`, pic:"", why:() => `From ${vs(lo)} to ${hi} is ${hi - lo}. With ${ok} for each square it takes ${R(ok)} squares, so it fits, and the points are as far apart as they can be.`, right:[1, 2, 5, 10].indexOf(ok) }, G2.map(([g, r]) => [String(g), g === ok ? null : r > 16 ? `Then it takes ${r} squares, and there are only 16.` : `It fits, but it uses only ${r} of the 16 squares, so everything is squashed together.`]), 4); }
  const sx = level === "medium" ? 1 : 2, sy = level === "medium" ? pick([5, 10]) : 2, odd = level !== "sweet", N_1 = level === "sweet" ? 6 : 5, win = level === "sweet" ? [0, 12, 0, 12] : [-5 * sx, 5 * sx, -5 * sy, 5 * sy], g = (s, o) => { let k; do k = rnd(level === "sweet" ? 1 : -4, level === "sweet" ? 5 : 4); while(!k); return r6((k + (o ? .5 : 0)) * s); }; let p; do p = [g(sx, false), g(sy, odd)]; while(Math.abs(p[0]) === Math.abs(p[1]) || !p[1] || level !== "sweet" && p[0] > 0 && p[1] > 0);
  const n = pick(PTN), sq = p.map((v, i) => r6(v / (i ? sy : sx)));
  return NUMQ(btQ({ tab:1, kind:"sc", l:"spicy", p:sq.map(RT), s:[sx, sy], ev:sx === sy ? 5 : 1 }, { cat:"pl-scale", key:"s" + p, q:`What are the coordinates of ${n}? Look at the numbers on ${level === "medium" ? "each axis" : "the axes"} first.`, pic:planeP(win, { xg:sx, yg:sy, sq:level === "sweet" ? 40 : 31, pts:[[p[0], p[1], n]] }), same:false, start:"card", stop:"card", only:["sq", "x", "y", "pair"], calc:false, why:() => `Up the ${Y_}-axis, every square is worth ${sy}${odd ? `, so half a square is ${nP(sy / 2)}` : ""}. ${n} is at <b>${pH(p)}</b>.` }), pairF(p, [[[sq[0], `That counts the squares. Each square across is worth ${sx}.`]], [[sq[1], `That counts the squares. Each square up is worth ${sy}.`], [r6(Math.floor(sq[1]) * sy + 1), `Halfway between ${vs(Math.floor(sq[1]) * sy)} and ${vs(Math.floor(sq[1]) * sy + sy)} isn’t 1 more: it is half of ${sy} more.`], [r6(Math.floor(sq[1]) * sy + .5), `Half a square is half of ${sy}, not 0.5.`]]]), PAIRT(n));
}
/* ---------- from clues ---------- */
function ptClue(level){
  if(level === "mild"){ const a = [rnd(-3, 3), rnd(-3, 3)], d = [pick([-1, 1]) * hfv(1, 4), pick([-1, 1]) * rnd(1, 4)], p = [r6(a[0] + d[0]), r6(a[1] + d[1])]; if(p.some(v => Math.abs(v) > 5 || !v) || Math.abs(p[0]) === Math.abs(p[1]) || a[0] === a[1]) return null; return NUMQ({ cat:"pl-clue", key:"c" + p, q:`A is at ${pH(a)}. From A, go ${nP(Math.abs(d[0]))} ${d[0] < 0 ? "left" : "right"} and ${nP(Math.abs(d[1]))} ${d[1] < 0 ? "down" : "up"} to get to P. Where is P?`, pic:planeP(P4, { pts:[[a[0], a[1], "A", PLN.blue]] }), calc:false, why:() => `Across: ${nP(a[0])} ${d[0] < 0 ? MINUS : "+"} ${nP(Math.abs(d[0]))} = ${nP(p[0])}. Up and down: ${nP(a[1])} ${d[1] < 0 ? MINUS : "+"} ${nP(Math.abs(d[1]))} = ${nP(p[1])}. P is <b>${pH(p)}</b>.` }, pairF(p, [[[d[0], "Start at A, not at zero."], [r6(a[0] - d[0]), `${d[0] < 0 ? "Left" : "Right"} makes the first number ${d[0] < 0 ? "smaller" : "bigger"}.`]], [[d[1], "Start at A, not at zero."], [r6(a[1] - d[1]), `${d[1] < 0 ? "Down" : "Up"} makes the second number ${d[1] < 0 ? "smaller" : "bigger"}.`]]]), PAIRT("P")); }
  let a, b; do { a = [rnd(-5, 4), rnd(-5, 5)]; b = [rnd(-4, 5), rnd(-5, 5)]; } while(b[0] - a[0] < 3 || (b[0] - a[0]) % 2 === 0 || (level === "medium" ? a[1] !== b[1] || !a[1] : Math.abs(a[1] - b[1]) < 2) || a[0] === a[1] || b[0] === b[1]); const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if(Math.abs(p[0]) === Math.abs(p[1]) || !p[0]) return null;
  const pic = pt => planeP(P4, { pts:[[a[0], a[1], "A", PLN.blue, -9, 17], [b[0], b[1], "B", PLN.blue]].concat(pt ? [[p[0], p[1], "M", PLN.green]] : []), lines:[{ pts:[a, b], c:PLN.blue, sw:2, dash:"5 4" }] });
  return NUMQ({ cat:"pl-clue", key:"h" + p, q:`A is ${pH(a)} and B is ${pH(b)}. M is exactly halfway between them. Where is M?`, pic:level === "medium" ? pic() : "", pic2:pic(1), calc:false, why:() => `Across, halfway between ${vs(a[0])} and ${vs(b[0])} is ${nP(p[0])}. ${a[1] === b[1] ? `A and B are both at ${vs(a[1])} up and down, and so is M` : `Up and down, halfway between ${vs(a[1])} and ${vs(b[1])} is ${nP(p[1])}`}. M is <b>${pH(p)}</b>.` }, pairF(p, [[[r6((b[0] - a[0]) / 2), `That is half of the distance. Now count it from ${vs(a[0])}.`], [a[0] + b[0], "That adds the two together. Halfway is half of that."]], [[r6(Math.abs(b[1] - a[1]) / 2), `That is half of the distance. Now count it from ${vs(Math.min(a[1], b[1]))}.`], [a[1] + b[1], "That adds the two together. Halfway is half of that."]]]), PAIRT("M"));
}
/* ---------- decimals in order ---------- */
const ORD4 = { mild:[["-2.5", "-1", "0.5", "2"], ["-3", "-1.5", "-0.5", "1"], ["-4.5", "-4", "0", "0.5"], ["-2", "-1.5", "1.5", "2"], ["-3.5", "-3", "-0.5", "0.5"]], medium:[["-2.4", "-2", "-1.6", "0.3"], ["-1.7", "-1.2", "-0.8", "0.9"], ["-3.1", "-2.9", "-0.4", "0.1"], ["-0.9", "-0.6", "0.2", "1.1"], ["-4.3", "-3.8", "-3.4", "3.6"]], spicy:[["-2.15", "-2.1", "-2.05", "-1.9"], ["-0.6", "-0.55", "-0.5", "-0.09"], ["-1.4", "-1.25", "-1.2", "-1.02"], ["-3.7", "-3.65", "-3.07", "-3"], ["-0.35", "-0.3", "-0.08", "0.05"]] };
function ptOrder(level){
  const T = pick(ORD4[level]), y = half(), L = shuffle(T).map(t => DN(t)), m = T.filter(t => t[0] === "-"); return BDQ({ cat:"pl-order", key:"o" + T[0] + T[1], q:`Four points have these <span class="nb">${y ? Y_ : X_}‑coordinates</span>. Tap them in order, starting with the one that is furthest ${y ? "down" : "to the left"}.`, why:() => `Below zero, the further from zero, the ${y ? "lower" : "further left"} it is: <b>${T.map(t => vs(+t, 3)).join(", ")}</b>.` }, { mode:"ord", L, ends:y ? ["lowest", "highest"] : ["left", "right"], whyO:(a, b) => { const x = a.q.v, z = b.q.v; return `${nP(x)} isn’t ${y ? "lower than" : "to the left of"} ${nP(z)}. ${x < 0 && z < 0 ? `${nP(z)} is further from zero.` : ""}`; } });
}
/* ---------- what do these points share? ---------- */
const RUL = [{ k:"eq", m:[1, 1], b:0, t:() => `${Y_} is the same as ${X_}` }, { k:"m1", m:[1, 1], b:1, t:() => `${Y_} is 1 more than ${X_}` }, { k:"m2", m:[1, 1], b:2, t:() => `${Y_} is 2 more than ${X_}` }, { k:"l1", m:[1, 1], b:-1, t:() => `${Y_} is 1 less than ${X_}` }, { k:"l2", m:[1, 1], b:-2, t:() => `${Y_} is 2 less than ${X_}` }, { k:"dbl", m:[2, 1], b:0, t:() => `${Y_} is double ${X_}` }, { k:"hf", m:[1, 2], b:0, t:() => `${Y_} is half of ${X_}` }, { k:"op", m:[-1, 1], b:0, t:() => `${Y_} is the opposite of ${X_}` }, { k:"a5", m:[-1, 1], b:5, t:() => `${X_} and ${Y_} add to 5` }, { k:"a4", m:[-1, 1], b:4, t:() => `${X_} and ${Y_} add to 4` }, { k:"a6", m:[-1, 1], b:6, t:() => `${X_} and ${Y_} add to 6` }, { k:"d1", m:[2, 1], b:1, t:() => `${Y_} is double ${X_}, and 1 more` }, { k:"d-", m:[2, 1], b:-1, t:() => `${Y_} is double ${X_}, take away 1` }];
const rlY = (r, x) => r6(r.m[0] / r.m[1] * x + r.b), rlOk = (r, P) => P.every(p => eqv(rlY(r, p[0]), p[1]));
function ptShare(level){
  const V = level === "sweet" && Math.random() < .3; if(V){ const v = rnd(1, 5), up = half(), P = shuffle([0.5, 1, 2.5, 4, 5].filter(t => t !== v)).slice(0, 4).map(t => up ? [v, t] : [t, v]), W = up ? X_ : Y_, O_ = up ? Y_ : X_; return CH({ cat:"pl-share", key:"sv" + v + up, q:"What is the same about all of these points?", pic:planeP(P1, { pts:P.map(p => [p[0], p[1], ""]) }), why:() => `They are ${up ? "straight above each other" : "side by side"}: ${LP.prs(P)}. ${W} is <b>always ${v}</b>, and ${O_} can be anything.` }, [[`${W} is always ${v}`], [`${O_} is always ${v}`, `Read one of them: ${pH(P[0])}. Which number is the ${v}?`], [`${Y_} is the same as ${X_}`, `Read one of them: ${pH(P[0])}. The numbers aren’t the same.`]], 3); }
  const K = { sweet:["eq", "m1", "m2", "l1", "dbl", "a5"], mild:["m1", "m2", "l1", "l2", "hf", "dbl", "a4", "a6"], medium:["op", "l2", "a4", "dbl", "m2", "hf", "l1"], spicy:["d1", "d-", "op", "a4", "hf"] }[level], k0 = pick(K), r = RUL.find(z => z.k === k0), win = level === "sweet" ? P1 : level === "mild" ? [0, 7, 0, 7] : P4, C = []; for(let i = win[0] * 2; i <= win[1] * 2; i++){ const x = i / 2, y = rlY(r, x); if(y >= win[2] && y <= win[3] && (x || y) && isInt(y * 2)) C.push([x, y]); }
  let P = shuffle(C); const I2 = P.filter(p => p.every(isInt)), H2 = P.filter(p => !p.every(isInt)); P = shuffle(level === "sweet" ? I2.slice(0, 3).concat(H2.slice(0, 1)) : I2.slice(0, 2).concat(H2.slice(0, 2))); if(P.length < 4 || !P.some(p => p[0] !== P[0][0])) return null; const pcO = { sq:win === P4 ? 31 : win === P1 ? 42 : 37, pts:P.map(p => [p[0], p[1], ""]) }, pic = planeP(win, pcO), pic2 = planeP(win, Object.assign({ lines:[{ L:{ m:{ v:r.m[0] / r.m[1] }, c:{ v:r.b } }, c:PLN.green, sw:2.2, dash:"7 5" }] }, pcO)), why = `Try them: ${LP.prs(P)}. Every time, ${r.t()}.`;
  if(level === "medium" && half() || level === "spicy"){ let x; do x = level === "spicy" ? pick([-1, 1]) * tn(1, 9) : hfv(-9, 9); while(Math.abs(x) <= 1 || !rlY(r, x) || x === rlY(r, x)); const y = rlY(r, x); return NUMQ({ cat:"pl-share", key:"sn" + r.k, q:`The points ${LP.prs(P)} all follow one rule. Another one is ${NW(`(${nP(x)}, ?)`)}. What is its second number?`, pic:"", pic2, calc:level === "spicy", why:() => `${why} So for ${nP(x)}, ${Y_} is <b>${nP(y)}</b>.` }, [Fn(y, { al:"The second number", w:"sm", neg:true }, [[x, "Look at the other points. What happens to the first number each time?"], [-y, `Check the sign. What does the rule do when ${X_} is negative?`], [r6(2 * x), "Try that rule on all four points."], [r6(-x), "Try that rule on all four points."]])], `<span class="nw">${PRB(`(${nP(x)},`)}@0@${PRB(")")}</span>`); }
  const O_ = shuffle(RUL.filter(z => z.k !== r.k && !rlOk(z, P))), nr = O_.filter(z => P.some(p => eqv(rlY(z, p[0]), p[1]))), W3 = nr.concat(O_.filter(z => !nr.includes(z))).slice(0, 2); if(P.every(p => p[1] > p[0]) && r.b <= 0 && r.m[0] === 1) return null;
  return CH({ cat:"pl-share", key:"sr" + r.k, q:"Which rule fits all four of these points?", pic, pic2, why:() => why }, [[cap2(r.t())]].concat(W3.map(z => { const p = P.find(p => !eqv(rlY(z, p[0]), p[1])); return [cap2(z.t()), `Try ${pH(p)}. By that rule, ${Y_} would be ${nP(rlY(z, p[0]))}.`]; })), 3);
}
const cap2 = h => h;        /* x and y stay small at the front of a sentence */
/* ---------- what went wrong? ---------- */
const PTM = {
  swap:l => { const p = l === "sweet" ? [rnd(1, 2), rnd(3, 5)] : [-rnd(1, 2), hfv(2, 5)]; return { q:`“P is ${pH([p[1], p[0]])}.”`, pic:planeP(l === "sweet" ? P1 : P4, { pts:[[p[0], p[1], "P"]] }), L:[["The numbers are the wrong way round"], [`It should be ${pH([p[1], -p[0]])}`, "Go from zero to P. How far across do you go first?"], ["P isn’t on the grid lines, so it has no name", "Every place on the plane has a pair of numbers."]], w:`P is ${goW(p)}, and across comes first: ${pH(p)}.` }; },
  sq:() => { const k = rnd(2, 4), j = rnd(2, 5); if(k === j) return null; return { q:`“P is ${pH([k, j])}.”`, pic:planeP([0, 12, 0, 12], { xg:2, yg:2, sq:40, pts:[[2 * k, 2 * j, "P"]] }), L:[["The squares were counted, but each one is worth 2"], ["The numbers are the wrong way round", `Read the numbers on the axes. Is P at ${k}, across?`], ["P should be read from the top", "Always count from zero."]], w:`Each square is worth 2, so P is ${pH([2 * k, 2 * j])}.` }; },
  neg:() => { const f = pick([2, 3, 4]), d = pick([3, 4, 6, 7]), x = -(f + d / 10); return { q:`“${nP(x)} is between ${vs(-f)} and ${vs(-f + 1)} on the ${X_}-axis.”`, L:[[`${nP(x)} is further left than ${vs(-f)}, not closer to zero`], [`${nP(x)} is right of zero`, "It has a negative sign, so it is left of zero."], ["Only whole numbers have a place on the axis", "There is a place for every number, whole or not."]], w:`Start at zero and go left: past ${vs(-f)}, and not as far as ${vs(-f - 1)}. So it is between ${vs(-f - 1)} and ${vs(-f)}.` }; },
  axis:() => { const a = rnd(2, 5); return { q:`“${pH([0, a])} is on the ${X_}-axis, because ${X_} is 0.”`, L:[[`Where ${X_} is 0 you don’t go across, so you stay on the ${Y_}-axis`], [`${pH([0, a])} isn’t on an axis at all`, "One of its numbers is 0, so it is on an axis. Which one?"], [`${X_} isn’t 0. It is ${a}`, `${X_} is the first number, and that is 0.`]], w:`Go 0 across and ${a} up. You are on the ${Y_}-axis.` }; },
  ten:() => { const f = rnd(1, 4), a = `${f}.9`, b = `${f}.12`; return { q:`“${NW(`(${b}, 1)`)} is further right than ${NW(`(${a}, 1)`)}, because 12 is more than 9.”`, L:[[`${b} is only 12 hundredths past ${f}. ${a} is 90 hundredths past it`], ["They are at the same place", `${b} and ${a} aren’t the same number.`], ["The second numbers have to be compared", "The second number is how far up. They are both 1."]], w:`${a} is the same as ${f}.90, and that is more than ${b}.` }; },
  half:() => { const s = pick([5, 10]), k = rnd(1, 3); return { q:`“P is halfway between ${k * s} and ${k * s + s} on the ${Y_}-axis, so ${Y_} is ${k * s}.5.”`, L:[[`Halfway between ${k * s} and ${k * s + s} is ${nP(k * s + s / 2)}`], [`${Y_} should be ${k * s + 1}`, `That is only 1 past ${k * s}. How far is it to ${k * s + s}?`], ["A point has to be on a grid line", "A point can be anywhere."]], w:`From ${k * s} to ${k * s + s} is ${s}, and half of that is ${nP(s / 2)}. So ${Y_} is ${nP(k * s + s / 2)}.` }; },
  hw:() => { const a = -rnd(2, 5), b = rnd(1, 4); if((b - a) % 2 === 0 || a + b === 0) return null; return { q:`“From ${pH([a, 2])} to ${pH([b, 2])} is ${nP(Math.abs(b + a))}, because ${Math.max(-a, b)} ${MINUS} ${Math.min(-a, b)} = ${nP(Math.abs(b + a))}.”`, L:[["They are on different sides of zero, so the two distances are added"], ["The 2s should be taken away as well", "Both points are 2 up. That changes nothing across."], ["You can’t find a distance with a negative number", "You can: count how far it is from zero."]], w:`${vs(a)} is ${-a} from zero and ${b} is ${b} from zero, so they are ${-a} + ${b} = ${b - a} apart.` }; }
};
const ptMis = misQ("pl-mis", PTM, { sweet:["swap", "sq", "axis"], mild:["swap", "neg", "axis", "sq"], medium:["neg", "ten", "half"], spicy:["ten", "half", "hw"] });
const PT_PLAN = () => ({ sweet:[ptRead, ptPlot, ptWay, ptBtw, ptAxis, ptRect, ptShare, ptScale, ptSame, ptMis], mild:[ptRead, ptPlot, ptBtw, ptSame, ptAxis, ptRect, ptClue, ptOrder, ptShare, ptMis], medium:[ptRead, ptPlot, ptBtw, ptWay, ptOrder, ptScale, ptRect, ptClue, ptShare, ptMis], spicy:[ptRead, ptPlot, ptWay, ptAxis, ptScale, ptOrder, ptRect, ptClue, ptShare, ptMis] });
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
