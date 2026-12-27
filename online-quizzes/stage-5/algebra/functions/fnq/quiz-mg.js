/* =====================================================================
   FUNCTIONS — STUDENT QUIZZES (2026-12-25)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/functions-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), and the engines of
   the teaching tools One In, One Out (ENG.io), Move the Graph (ENG.mg)
   and Which Side? (ENG.wd), cut and wrapped by engines.py. Fix an engine
   in its tool (or in tools/relate), then re-run
   tools/functions-quiz/build.py.

   Four pages, one engine (window.FNQ.scope): One In, One Out (io) ·
   Moving Graphs (mg) · Regions (rs) · Mixed (mix). Each runs Sweet to
   Spicy, ten questions. Stage 5 (Path): MA5-FNC-P-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   JEFF'S DECISIONS (25 Dec 2026): in Regions, students draw the answer
   themselves from Sweet up (at Sweet the edge is already there). Two
   inequalities at once is not in NESA's dot point, so it is not here.

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"functions-mixed-student-quiz", title:"Functions: Mixed", short:"Mixed", mastery:"functions-mixed" }, window.FNQ || {});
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
/* what every teaching tool is told before one of its questions is loaded: no predictions (nothing on the board waits for a class), and nothing that goes further */
const SETQ = { pred:false, what:true, hard:false, lev:"mix" };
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
const GRM = (() => {
/* ============================================================================
   The grapher's maths. No page in here: Node loads it for the tests.
   GR.read(text, env, points, F)  what a row says: a line, a curve, a point, an interval, a slider…
      "2x + 3y > 6" → { k:"reg", H:[its edge and side, …], T, sg }: GR.inside(H, x, y) is a point in it? · GR.shade(H, window) its shape
      env: letters with a number, { m:fraction } · F: functions another row defines, { f:its parts }: then f(x) + 2, f(x − 3), 2f(x), f(2x) and f(3) can be read
      a logarithm is ["log", its base, what it is of, 1 when no base was typed (then it is 10)]: "log_2(x)", "log₂ x", "log_a(x)", "log_(1/2)(x)", "log(x)"; "x = 2^y" is read as y = log₂ x
      Only the grapher reads them. A tool that uses this reader gets “Logarithms can’t be used here” until it calls GR.logs(true)
   GR.logQ(b, n)  the logarithm as an exact fraction, or null
   GR.defOf(text)  "f(x) = x²" or "P(x) = x³ − x" → { n:"f", a:its parts }, or null
   GR.zeros(g, from, to)  the zeros of a polynomial, each with m: 1 single, 2 double, 3 triple …
   Lines are exact (whole-number fractions, BigInt). Curves are y = f(x).
   A circle is { t:"circ", a, b centre, r2 radius squared (all exact), r }: it has two heights for most x, so at() has no answer for it.
      cross() works for circles too: with a line and with another circle exactly, with a curve through (x − a)² + (f(x) − b)² − r². GR.ringY(g, x, up), GR.circH(g)
   ============================================================================ */
const GR = (() => {
  "use strict";
  /* ---------- exact fractions ---------- */
  const babs = a => a < 0n ? -a : a, gcd = (a, b) => { a = babs(a); b = babs(b); while(b) [a, b] = [b, a % b]; return a; };
  const Q = (n, d) => { n = BigInt(n); d = d == null ? 1n : BigInt(d); if(d === 0n) return null; if(d < 0n){ n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n:n / g, d:d / g }; };
  const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), neg = a => ({ n:-a.n, d:a.d }), sub = (a, b) => add(a, neg(b)), mul = (a, b) => Q(a.n * b.n, a.d * b.d), div = (a, b) => b.n === 0n ? null : Q(a.n * b.d, a.d * b.n);
  const big = b => { const s = babs(b).toString(); return s.length < 300 ? Number(b) : (b < 0n ? -Infinity : Infinity); };
  const val = q => { const n = big(q.n), d = big(q.d); return isFinite(n) && isFinite(d) ? n / d : Number(q.n / q.d); };
  const ZERO = Q(0), ONE = Q(1), eqQ = (a, b) => a.n === b.n && a.d === b.d, isZ = a => a.n === 0n;
  const dec = s => { const m = /^(-?)(\d*)\.?(\d*)$/.exec(s); if(!m || !(m[2] + m[3])) return null; const q = Q(BigInt((m[2] + m[3]) || "0"), 10n ** BigInt(m[3].length)); return m[1] ? neg(q) : q; };
  /* a decimal that came out of a calculation: the fraction it really is, if there is a simple one */
  const near = (v, max) => { if(!isFinite(v) || Math.abs(v) > 1e9) return null; let h0 = 0, h1 = 1, k0 = 1, k1 = 0, x = v; for(let i = 0; i < 20; i++){ const a = Math.floor(x), h = a * h1 + h0, k = a * k1 + k0; if(k > (max || 1000)) break; h0 = h1; h1 = h; k0 = k1; k1 = k; if(Math.abs(v - h / k) < 1e-10 * (1 + Math.abs(v))) return Q(h, k); if(Math.abs(x - a) < 1e-14) break; x = 1 / (x - a); } return null; };
  const terminates = q => { let d = q.d, k = 0; while(d % 10n === 0n){ d /= 10n; k++; } while(d % 2n === 0n){ d /= 2n; k++; } while(d % 5n === 0n){ d /= 5n; k++; } return d === 1n ? k : -1; };
  const isqrt = n => { if(n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while(x * x > n) x--; while((x + 1n) * (x + 1n) <= n) x++; return x; };
  const sqrtQ = q => { if(q.n < 0n) return null; const a = isqrt(q.n), b = isqrt(q.d); return a * a === q.n && b * b === q.d ? Q(a, b) : null; };

  /* ---------- how a number is written.  fr: keep it a fraction even when the decimal ends ---------- */
  const MIN = "\u2212";
  function parts(q, fr){          // { s sign, w whole or decimal text, n, d, about }
    const s = q.n < 0n ? MIN : "", n = babs(q.n), k = terminates(q);
    if(q.d === 1n) return { s, w:n.toString() };
    if(!fr && k >= 0 && k <= 4 || fr && k >= 0 && k <= 4 && q.d > 99n){ const t = (n * 10n ** BigInt(k) / q.d).toString().padStart(k + 1, "0"); return { s, w:t.slice(0, -k) + "." + t.slice(-k) }; }
    if(q.d <= 999n && n <= 99999n) return { s, n:n.toString(), d:q.d.toString() };
    return { s, w:round(Math.abs(val(q))), about:true };
  }
  const round = v => { const a = Math.abs(v); if(a !== 0 && (a >= 1e7 || a < 1e-4)){ const e = Math.floor(Math.log10(a)), m = v / 10 ** e; return `${+m.toFixed(2)} × 10^${e}`; } return String(+v.toFixed(a >= 100 ? 1 : a >= 1 ? 2 : 3)); };
  const txt = (q, fr) => { const p = parts(q, fr); return p.s + (p.w != null ? p.w : `${p.n}/${p.d}`); };
  const isAbout = (q, fr) => !!parts(q, fr).about;

  /* ---------- reading ---------- */
  const SUP = { "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9", "⁻":"-", "⁺":"" }, VUL = { "½":[1, 2], "⅓":[1, 3], "⅔":[2, 3], "¼":[1, 4], "¾":[3, 4], "⅕":[1, 5], "⅖":[2, 5], "⅗":[3, 5], "⅘":[4, 5], "⅙":[1, 6], "⅚":[5, 6], "⅛":[1, 8], "⅜":[3, 8], "⅝":[5, 8], "⅞":[7, 8] };
  const LATER = { sin:"sin", cos:"cos", tan:"tan", ln:"ln" };
  class Oops extends Error {}
  class Wait extends Error {}
  const oops = m => { throw new Oops(m); };
  function norm(s){
    return String(s).replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·∙⋅]/g, "*").replace(/÷/g, "/").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, m => "^(" + [...m].map(c => SUP[c]).join("") + ")").replace(/_\{([^{}]*)\}/g, "_($1)").replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, m => "_(" + [...m].map(c => c.charCodeAt(0) - 0x2080).join("") + ")").replace(/ₐ/g, "_a").replace(/\u00a0/g, " ").replace(/≤|<=/g, "≤").replace(/≥|>=/g, "≥").trim();
  }
  let LOGS = false; const logs = on => { LOGS = !!on; };
  function lex(s){
    const T = []; let i = 0;
    while(i < s.length){
      const c = s[i];
      if(/\s/.test(c)){ i++; continue; }
      if(/[\d.]/.test(c)){ const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if(!m) oops("A dot needs a number beside it."); T.push({ t:"n", q:dec(m[0]), s:m[0] }); i += m[0].length; if(s[i] === ".") oops("That number has two decimal points."); continue; }
      if(VUL[c]){ const q = Q(...VUL[c]), p = T[T.length - 1]; if(p && p.t === "n" && p.q.d === 1n) p.q = add(p.q, q), p.s += c; else T.push({ t:"n", q, s:c }); i++; continue; }
      const w = /^(sqrt|abs|pi|sin|cos|tan|log|ln)\b|^(sqrt|abs|pi|sin|cos|tan|log|ln)(?=[\s(\dxy_½⅓¼|√])/i.exec(s.slice(i));
      if(w){ const n = w[0].toLowerCase(); if(LATER[n]) oops(`${LATER[n]} isn’t in the grapher yet.`);
        if(n === "log"){ if(!LOGS) oops("Logarithms can’t be used here."); i += 3; T.push({ t:"f", s:"log" }); const d = /^(\d+\.?\d*)\s*(\(?)/.exec(s.slice(i)); if(d){ if(!d[2]) oops(`Is ${d[1]} the base? Type log_${d[1]}(x), or log(${d[1]}x) for base 10.`); T.push({ t:"_" }, { t:"n", q:dec(d[1]), s:d[1] }); i += d[1].length; } continue; }
        T.push({ t:n === "pi" ? "pi" : "f", s:n }); i += w[0].length; continue; }
      if(c === "√"){ T.push({ t:"f", s:"sqrt" }); i++; continue; }
      if(c === "π"){ T.push({ t:"pi" }); i++; continue; }
      if(/[a-zA-Z]/.test(c)){ T.push({ t:"v", s:c }); i++; continue; }
      if("+-*/^()|,=".includes(c)){ T.push({ t:c }); i++; continue; }
      if(c === "_"){ if(!T.length || T[T.length - 1].s !== "log") oops("The low line _ goes after log, as in log_2(x)."); T.push({ t:"_" }); i++; continue; }
      if("<>≤≥".includes(c)) oops("Inequalities aren’t in the grapher yet.");
      oops(`I can’t read “${c}”.`);
    }
    return T;
  }
  /* sum → products → a power.  A division takes the next one thing: 1/2x is ½ of x, 1/(2x) is 1 over 2x */
  function parseExpr(T, F){
    F = F || {}; let i = 0, bars = false; const at = t => T[i] && T[i].t === t, eat = t => at(t) ? (i++, true) : false;
    function sum(){ let a; if(eat("-")) a = ["neg", prod()]; else { eat("+"); a = prod(); } while(at("+") || at("-")){ const o = T[i++].t; if(at("+")) oops("Two signs are side by side."); a = [o, a, at("-") ? (i++, ["neg", prod()]) : prod()]; } return a; }
    /* 2|x|: a bar after a number opens a new pair, unless one is already open */
    const starts = () => T[i] && (["n", "v", "(", "f", "pi"].includes(T[i].t) || (T[i].t === "|" && !bars)), within = b => { const o = bars; bars = b; const a = sum(); bars = o; return a; };
    function prod(){ let a = power(); for(;;){ if(eat("*")) a = ["*", a, sign(), 1]; else if(eat("/")) a = ["/", a, sign()]; else if(starts()){ if(at("n") && last(a) === "n") oops("Two numbers are side by side. Put × between them."); a = ["*", a, power()]; } else return a; } }
    const last = a => a[0] === "n" ? "n" : a[0] === "*" ? last(a[2]) : a[0];
    const sign = () => eat("-") ? ["neg", sign()] : power();
    function power(){ const a = atom(); if(eat("^")) return ["^", a, sign()]; return a; }
    function atom(){
      const k = T[i]; if(!k) oops("It stops too soon.");
      i++;
      if(k.t === "n") return ["n", k.q, k.s]; if(k.t === "v"){ if(F[k.s] && at("(")){ i++; if(at(")")) oops(`${k.s} of what? Put something in the brackets.`); const a = sum(); if(!eat(")") && T[i]) oops("I can’t read that part."); return ["call", k.s, a]; } return ["v", k.s]; } if(k.t === "pi") return ["pi"];
      if(k.t === "f" && k.s === "log") return logN();
      if(k.t === "f"){ if(eat("(")){ const a = sum(); eat(")"); return [k.s, a]; } if(!T[i]) oops(`${k.s === "sqrt" ? "√" : "abs"} of what?`); return [k.s, atom()]; }
      if(k.t === "("){ if(at(")")) oops("There is nothing in the brackets."); const a = within(false); if(!eat(")")){ if(T[i]) oops("I can’t read that part."); } return ["()", a]; }
      if(k.t === "|"){ const a = within(true); if(!eat("|")) oops("Close the | bars."); return ["abs", a]; }
      if(k.t === ")") oops("There is a bracket too many."); if(k.t === "=") oops("There is more than one =.");
      oops("Something is missing before “" + (k.t === "*" ? "×" : k.t === "-" ? MIN : k.t) + "”.");
    }
    /* log_2(x), log_2 8x: with no brackets it takes everything up to the next +, −, × or ÷ */
    function logN(){
      let b = ["n", Q(10), "10"], none = 1; if(eat("_")){ none = 0; const k = T[i]; if(!k) oops("Which base? Type it after the low line, as in log_2(x)."); if(k.t === "n"){ i++; b = ["n", k.q, k.s]; } else if(k.t === "v" && k.s !== "x" && k.s !== "y"){ i++; b = ["v", k.s]; } else if(eat("(")){ b = within(false); if(!eat(")")) oops("Close the brackets round the base."); } else oops("Which base? Type a number or a letter after the low line, as in log_2(x)."); }
      const L = letters(b); if(L.has("x") || L.has("y")) oops("The base has to be a number."); if(!T[i]) oops("The logarithm of what? Put it in brackets, as in log_2(x)."); let a;
      if(eat("(")){ if(at(")")) oops("There is nothing in the brackets."); a = within(false); if(!eat(")") && T[i]) oops("I can’t read that part."); } else { a = power(); while(starts() && !(T[i].t === "f" && T[i].s === "log")){ if(at("n") && last(a) === "n") oops("Two numbers are side by side. Put × between them."); a = ["*", a, power()]; } }
      return ["log", b, a, none];
    }
    const a = sum(); if(i < T.length) oops(T[i].t === ")" ? "There is a bracket too many." : T[i].t === "," ? "A comma belongs in a point, like (2, 3)." : T[i].t === "_" ? "There is a low line _ too many." : "I can’t read that part."); return a;
  }
  const letters = (a, S) => { S = S || new Set(); if(a[0] === "v") S.add(a[1]); else a.slice(1).forEach(b => { if(Array.isArray(b)) letters(b, S); }); return S; };

  /* f(x − 3) with x − 3 put in the place of x, all the way through. A function can use another one, but not itself */
  function put(a, X){ return a[0] === "v" ? (a[1] === "x" ? ["()", X] : a) : a.map((b, i) => i && Array.isArray(b) ? put(b, X) : b); }
  function open(a, F, on){ on = on || []; if(a[0] === "call"){ const n = a[1]; if(on.includes(n)) oops(`${n} is written using itself.`); return ["()", put(open(F[n], F, on.concat(n)), open(a[2], F, on))]; } return a.map((b, i) => i && Array.isArray(b) ? open(b, F, on) : b); }
  const calls = a => a[0] === "call" || a.some((b, i) => i && Array.isArray(b) && calls(b));
  const DEF = /^\s*([a-wzA-WZ])\s*\(\s*x\s*\)\s*=(?!=)(.+)$/;
  function defOf(text){ const m = DEF.exec(norm(text || "")); if(!m) return null; try { return { n:m[1], a:parseDef(m[2]) }; } catch(x){ if(x instanceof Oops) return null; throw x; } }
  /* letters that are a function when a bracket follows them, even before a row says what they are. Any other letter has to be defined first */
  const FNL = l => "fghPQ".includes(l), egF = n => `What is ${n}? Add a row that says, such as ${n}(x) = ${/[PQ]/.test(n) ? "x³ − 4x" : "x²"}.`;
  /* inside a definition any other letter that is followed by a bracket may be a function too: g(x) = f(x) + 1 */
  const parseDef = t => { const T = lex(t), F = {}; T.forEach((k, i) => { if(k.t === "v" && FNL(k.s) && T[i + 1] && T[i + 1].t === "(") F[k.s] = 1; }); return parseExpr(T, F); };

  /* ---------- polynomials in x and y with exact coefficients: Map "i,j" → fraction ---------- */
  const pAdd = (A, B, s) => { const M = new Map(A); B.forEach((q, k) => { const o = M.get(k), r = o ? add(o, s < 0 ? neg(q) : q) : s < 0 ? neg(q) : q; if(isZ(r)) M.delete(k); else M.set(k, r); }); return M; };
  const pMul = (A, B) => { let M = new Map(); A.forEach((p, k) => B.forEach((q, l) => { const [a, b] = k.split(","), [c, d] = l.split(","); M = pAdd(M, new Map([[(+a + +c) + "," + (+b + +d), mul(p, q)]]), 1); })); return M; };
  const pC = q => isZ(q) ? new Map() : new Map([["0,0", q]]), pConst = M => M.size === 0 ? ZERO : M.size === 1 && M.has("0,0") ? M.get("0,0") : null;
  function poly(a, env){
    switch(a[0]){
      case "n": return pC(a[1]);
      case "v": return a[1] === "x" ? new Map([["1,0", ONE]]) : a[1] === "y" ? new Map([["0,1", ONE]]) : env && env[a[1]] ? pC(env[a[1]]) : null;
      case "()": return poly(a[1], env);
      case "neg": { const p = poly(a[1], env); return p && pAdd(new Map(), p, -1); }
      case "+": case "-": { const p = poly(a[1], env), q = p && poly(a[2], env); return q && pAdd(p, q, a[0] === "-" ? -1 : 1); }
      case "*": { const p = poly(a[1], env), q = p && poly(a[2], env); return q && p.size * q.size < 200 ? pMul(p, q) : null; }
      case "/": { const p = poly(a[1], env), q = p && poly(a[2], env), c = q && pConst(q); return c && !isZ(c) ? pMul(p, pC(div(ONE, c))) : null; }
      case "^": { const p = poly(a[1], env), q = p && poly(a[2], env), c = q && pConst(q); if(!c || c.d !== 1n) return null; let n = Number(c.n); const k = pConst(p); if(k){ if(Math.abs(n) > 40 || n < 0 && isZ(k)) return null; let r = ONE; for(let i = 0; i < Math.abs(n); i++) r = mul(r, k); return pC(n < 0 ? div(ONE, r) : r); } if(n < 0 || n > 9) return null; let r = pC(ONE); while(n--) r = pMul(r, p); return r; }
      case "sqrt": { const p = poly(a[1], env), c = p && pConst(p), r = c && sqrtQ(c); return r ? pC(r) : null; }
      case "log": { const p = poly(a[1], env), q = p && poly(a[2], env), b = p && pConst(p), c = q && pConst(q), r = b && c && logQ(b, c); return r ? pC(r) : null; }
      case "abs": { const p = poly(a[1], env), c = p && pConst(p); return c ? pC(c.n < 0n ? neg(c) : c) : null; }
    }
    return null;
  }
  /* the logarithm of n to the base b, exactly, when it is a simple fraction: log₈ 4 = 2/3 */
  const qPow = (q, k) => { const f = k < 0n ? Q(q.d, q.n) : q; k = babs(k); return Q(f.n ** k, f.d ** k); };
  function logQ(b, n){ if(b.n <= 0n || n.n <= 0n || eqQ(b, ONE)) return null; const r = near(Math.log(val(n)) / Math.log(val(b)), 24); return r && babs(r.n) < 400n && eqQ(qPow(b, r.n), qPow(n, r.d)) ? r : null; }
  const badBase = q => q.n <= 0n || eqQ(q, ONE);
  const constOf = (a, env) => { const p = poly(a, env); return p && pConst(p); };

  const BASE = "The base of a logarithm has to be more than 0, and it can’t be 1.";
  /* ---------- to a function of x (and y) ---------- */
  function fnOf(a, env){
    switch(a[0]){
      case "n": { const v = val(a[1]); return () => v; }
      case "pi": return () => Math.PI;
      case "v": { if(a[1] === "x") return x => x; if(a[1] === "y") return (x, y) => y; const v = val(env[a[1]]); return () => v; }
      case "()": return fnOf(a[1], env);
      case "neg": { const f = fnOf(a[1], env); return (x, y) => -f(x, y); }
      case "+": { const f = fnOf(a[1], env), g = fnOf(a[2], env); return (x, y) => f(x, y) + g(x, y); }
      case "-": { const f = fnOf(a[1], env), g = fnOf(a[2], env); return (x, y) => f(x, y) - g(x, y); }
      case "*": { const f = fnOf(a[1], env), g = fnOf(a[2], env); return (x, y) => f(x, y) * g(x, y); }
      case "/": { const f = fnOf(a[1], env), g = fnOf(a[2], env); return (x, y) => { const d = g(x, y); return d === 0 ? NaN : f(x, y) / d; }; }
      case "^": { const f = fnOf(a[1], env), c = constOf(a[2], env); if(c && c.d !== 1n && c.d % 2n === 1n){ const e = val(c), odd = babs(c.n) % 2n === 1n; return (x, y) => { const b = f(x, y); return b < 0 ? (odd ? -1 : 1) * Math.pow(-b, e) : Math.pow(b, e); }; } const g = fnOf(a[2], env); return (x, y) => { const b = f(x, y), e = g(x, y); return b === 0 && e < 0 ? NaN : Math.pow(b, e); }; }
      case "sqrt": { const f = fnOf(a[1], env); return (x, y) => Math.sqrt(f(x, y)); }
      case "abs": { const f = fnOf(a[1], env); return (x, y) => Math.abs(f(x, y)); }
      case "log": { const c = constOf(a[1], env); if(c && badBase(c)) oops(BASE); const b = fnOf(a[1], env), f = fnOf(a[2], env), B = b(0, 0), k = B === 2 ? Math.log2 : B === 10 ? Math.log10 : (l => v => Math.log(v) / l)(Math.log(B)); if(!(B > 0) || B === 1) oops(BASE); return (x, y) => { const v = f(x, y); if(!(v > 0)) return NaN; const r = k(v), n = Math.round(r); return Math.abs(r - n) < 1e-13 * (1 + Math.abs(n)) ? n : r; }; }
    }
  }
  /* a = A + B·y with no y inside A or B, or null */
  function inY(a){
    if(!letters(a).has("y")) return [a, null];
    const Z = ["n", ZERO, "0"], O = ["n", ONE, "1"], pl = (p, q, o) => !q ? p : !p ? (o === "-" ? ["neg", q] : q) : [o, p, q];
    switch(a[0]){
      case "v": return [Z, O];
      case "()": return inY(a[1]);
      case "neg": { const r = inY(a[1]); return r && [["neg", r[0]], r[1] && ["neg", r[1]]]; }
      case "+": case "-": { const r = inY(a[1]), s = inY(a[2]); return r && s && [[a[0], r[0], s[0]], pl(r[1], s[1], a[0])]; }
      case "*": { const r = inY(a[1]), s = inY(a[2]); if(!r || !s || r[1] && s[1]) return null; const [u, v] = r[1] ? [r, s[0]] : [s, r[0]]; return [["*", u[0], v], u[1] && ["*", u[1], v]]; }
      case "/": { const r = inY(a[1]), s = inY(a[2]); if(!r || !s || s[1]) return null; return [["/", r[0], s[0]], r[1] && ["/", r[1], s[0]]]; }
    }
    return null;
  }

  /* ---------- a graph ---------- */
  function lineOf(a, b, c){                  // ax + by = c
    if(isZ(b)) return { t:"line", up:true, k:div(c, a) };
    const m = neg(div(a, b)), k = div(c, b); return { t:"line", m, c:k };
  }
  const lineAt = (L, x) => val(L.m) * x + val(L.c);
  /* x = 2^y is the same as y = log₂ x */
  const isXY = (a, v) => a[0] === "v" ? a[1] === v : a[0] === "()" && isXY(a[1], v), unB = a => a[0] === "()" ? unB(a[1]) : a;
  function graphOf(L, R, env){
    for(const [u, w] of [[L, R], [R, L]]) if(isXY(u, "x") && unB(w)[0] === "^" && isXY(unB(w)[2], "y") && !letters(unB(w)[1]).has("x") && !letters(unB(w)[1]).has("y")){ const p = unB(w); if(!(constOf(p[1], env) && badBase(constOf(p[1], env)))) { const e = ["log", p[1][0] === "()" ? p[1][1] : p[1], ["v", "x"], 0], g = graphOf(["v", "y"], e, env); if(!g.err) g.as = e; return g; } }
    /* and log₂ y = x is the same as y = 2^x */
    for(const [u, w] of [[L, R], [R, L]]){ const p = unB(u); if(p[0] === "log" && isXY(p[2], "y") && !letters(w).has("y")){ const c = constOf(p[1], env); if(c && badBase(c)) oops(BASE); const e = ["^", p[1][0] === "n" || p[1][0] === "v" ? p[1] : ["()", p[1]], w], g = graphOf(["v", "y"], e, env); if(!g.err) g.as = e; return g; } }
    const D = ["-", L, R], P = poly(D, env);
    if(P){
      const ks = [...P.keys()], g = k => P.get(k) || ZERO;
      if(ks.every(k => k === "1,0" || k === "0,1" || k === "0,0")){
        const a = g("1,0"), b = g("0,1"), c = neg(g("0,0"));
        if(isZ(a) && isZ(b)) return { err:isZ(c) ? "Both sides are always equal, so every point works." : "The two sides are never equal, so there is no graph." };
        return lineOf(a, b, c);
      }
      if(ks.some(k => +k.split(",")[1] > 1)) return circOf(ks, g);
      const By = ks.filter(k => k.endsWith(",1"));
      if(By.length === 1 && By[0] === "0,1"){ const b = g("0,1"), q = []; ks.forEach(k => { const [i, j] = k.split(","); if(j === "0") q[+i] = neg(div(P.get(k), b)); }); for(let i = 0; i < q.length; i++) q[i] = q[i] || ZERO; const cs = q.map(val); return { t:"fn", q, f:x => { let v = 0; for(let i = cs.length - 1; i >= 0; i--) v = v * x + cs[i]; return v; } }; }
      if(!By.length) return { err:"There is no y in it. Is it an equation to solve? Draw y = each side and see where they cross." };
    }
    const S = letters(D); if(!S.has("y")) return S.has("x") ? { err:"There is no y in it. Is it an equation to solve? Draw y = each side and see where they cross." } : { err:"There is no x or y in it." };
    const r = inY(D); if(!r || !r[1]) return { err:"I can only draw it if y can be on its own: y = …" };
    const f = fnOf(["/", ["neg", r[0]], r[1]], env); return { t:"fn", f:x => { const v = f(x, 0); return typeof v === "number" ? v : NaN; } };
  }
  /* x² + y² with the same number in front of both is a circle: complete the two squares, exactly */
  function circOf(ks, g){
    const A = g("2,0"), B = g("0,2"); if(isZ(A) || isZ(B) || !ks.every(k => ["2,0", "0,2", "1,0", "0,1", "0,0"].includes(k))) return { err:"With y² in it, this curve has two heights for some x. Circles are the only curves like that here so far." };
    if(!eqQ(A, B)) return { err:"For a circle, x² and y² need the same number in front. Other curves with both aren’t here yet." };
    const h = q => neg(div(q, mul(Q(2), A))), a = h(g("1,0")), b = h(g("0,1")), r2 = sub(add(mul(a, a), mul(b, b)), div(g("0,0"), A));
    if(r2.n < 0n) return { err:`Two squares can’t add up to ${txt(r2)}, so no point fits and there is no graph.` }; if(isZ(r2)) return { err:`Only one point fits: (${txt(a)}, ${txt(b)}). The radius is 0.` };
    return { t:"circ", a, b, r2, r:Math.sqrt(val(r2)) };
  }
  /* its height at x (an exact number), up or down from the centre: { x, y, qx, qy }, or null when x is past its edge. flip: the other way about, x from a y */
  function ringY(g, q, up, flip){ const [a, b] = flip ? [g.b, g.a] : [g.a, g.b], d = sub(g.r2, mul(sub(q, a), sub(q, a))); if(d.n < 0n) return null; const s = sqrtQ(d), w = s ? (up ? add(b, s) : sub(b, s)) : null, v = w ? val(w) : val(b) + (up ? 1 : -1) * Math.sqrt(val(d)); return flip ? { x:v, y:val(q), qx:w, qy:q } : { x:val(q), y:v, qx:q, qy:w }; }

  /* ---------- a region: L < R, L ≤ R, L > R or L ≥ R ----------
     { g its edge, open: is the edge left out?, side(x) → 1 above the edge, -1 below it (for an upright edge: 1 right, -1 left), f(x, y) → L − R, s the sign } */
  function halfOf(L, R, s, env){
    const g = graphOf(L, R, env); if(g.err) return { err:/never equal|always equal/.test(g.err) ? "There is no x or y left in it, so there is nothing to shade." : /There is no y in it/.test(g.err) ? "There is no y in it. Draw y = each side, and see where one is above the other." : g.err }; if(g.t === "circ") return { err:"The inside of a circle can’t be shaded here yet." };
    const D = ["-", L, R], P = poly(D, env), w = s === ">" || s === "≥" ? 1 : -1, F = fnOf(D, env); let side;
    if(g.t === "line"){ const q = P.get(g.up ? "1,0" : "0,1"), d = w * (q.n < 0n ? -1 : 1); side = () => d; } else { const B = fnOf(inY(D)[1], env); side = x => w * Math.sign(B(x, 0)); }
    return { g, s, open:s === "<" || s === ">", side, f:F };
  }
  /* is the point (x, y) in all of them? 1 in, 0 on an edge that is left out, -1 out. An edge that counts is in */
  const inside = (H, x, y) => { let r = 1; for(const h of H){ const v = h.f(x, y), w = h.s === ">" || h.s === "≥" ? 1 : -1; if(!isFinite(v)) return -1; const e = Math.abs(v) < 1e-9 * (1 + Math.abs(x) + Math.abs(y)); if(e){ if(h.open) r = Math.min(r, 0); } else if(v * w < 0) return -1; } return r; };
  /* the part of the window that is in all of them, as shapes [[x, y] …]: for each x, how far down and how far up it goes */
  function shade(H, w, n){
    const X = new Set([w.x0, w.x1]), far = (w.y1 - w.y0) * 40, bot = w.y0 - far, top = w.y1 + far; n = n || 400; let curve = false;
    H.forEach(h => { if(h.g.t === "line"){ if(h.g.up) X.add(val(h.g.k)); } else curve = true; }); if(curve) for(let i = 1; i < n; i++) X.add(w.x0 + (w.x1 - w.x0) * i / n);
    /* a curve that stops or starts between two of them, such as y = log₂ x at 0: closer and closer to the place it stops */
    H.forEach(h => { if(h.g.t === "line" || h.g.q) return; let a = w.x0, fa = isFinite(at(h.g, a)); for(let i = 1; i <= n; i++){ const b = w.x0 + (w.x1 - w.x0) * i / n, v = isFinite(at(h.g, b)); if(v !== fa){ let p = v ? b : a, q = v ? a : b; for(let j = 0; j < 50; j++){ const m = (p + q) / 2; if(isFinite(at(h.g, m))) p = m; else q = m; } X.add(q); for(let j = -24; j < 120; j++) X.add(p + (v ? 1 : -1) * (w.x1 - w.x0) / n * 2 ** (-j / 4)); } a = b; fa = v; } });
    H.forEach((h, i) => H.slice(i + 1).forEach(k => cross(h.g, k.g, w.x0, w.x1).forEach(p => X.add(p.x))));
    /* where a straight edge leaves the tall strip round the window, so its corner is kept */
    H.forEach(h => { if(h.g.t === "line" && !h.g.up && !isZ(h.g.m)) [bot, top].forEach(y => X.add((y - val(h.g.c)) / val(h.g.m))); });
    const L = [...X].filter(x => x >= w.x0 && x <= w.x1).sort((a, b) => a - b), out = [], e = (w.x1 - w.x0) * 1e-7;
    for(let i = 1; i < L.length; i++){
      const a = L[i - 1], b = L[i], m = (a + b) / 2; if(b - a < e) continue; const lim = x => { let lo = bot, hi = top; for(const h of H){ if(h.g.up){ if((m - val(h.g.k)) * h.side(m) < 0) return null; continue; } const s = h.side(m); let y = at(h.g, x); if(!isFinite(y)) y = at(h.g, x === a ? a + (b - a) * 1e-3 : b - (b - a) * 1e-3); if(!isFinite(y) || !s) return null; if(s > 0) lo = Math.max(lo, y); else hi = Math.min(hi, y); } return hi > lo - 1e-12 ? [lo, Math.max(lo, hi)] : null; };
      const M = lim(m), A = M && lim(a), B = M && lim(b); if(!A || !B) continue; const c = out[out.length - 1], q = c && c[c.length - 1]; if(q && q[0] === a && Math.abs(q[1] - A[0]) + Math.abs(q[2] - A[1]) < (w.y1 - w.y0) * .5) c.push([b, B[0], B[1]]); else out.push([[a, A[0], A[1]], [b, B[0], B[1]]]);
    }
    return out.map(c => c.map(p => [p[0], p[2]]).concat(c.slice().reverse().map(p => [p[0], p[1]])));
  }
  const at = (g, x) => g.t === "line" ? (g.up ? NaN : lineAt(g, x)) : g.t === "circ" ? NaN : g.f(x);
  const exactAt = (g, x) => { if(g.t === "circ") return null; if(g.t === "line") return g.up ? null : add(mul(g.m, x), g.c); if(g.q){ let v = ZERO; for(let i = g.q.length - 1; i >= 0; i--) v = add(mul(v, x), g.q[i]); return v; } return near(g.f(val(x)), 1000); };

  /* is there a gap in the graph between two places? A steep part settles down when you look closer; a break doesn't */
  function broken(f, a, b){
    let A = f(a), B = f(b); if(!isFinite(A) || !isFinite(B)) return true; const d0 = Math.abs(B - A); if(d0 === 0) return false;
    for(let i = 0; i < 44; i++){ const m = (a + b) / 2, M = f(m); if(!isFinite(M)) return true; if(Math.abs(M - A) > Math.abs(B - M)){ b = m; B = M; } else { a = m; A = M; } if(Math.abs(B - A) < d0 * .02) return false; if(m === a && m === b) break; }
    return true;
  }
  /* the pieces of a curve to draw, in graph units: [[x, y], …] */
  function pieces(g, w, n){
    const f = g.f, h = w.y1 - w.y0, lo = w.y0 - h * 2, hi = w.y1 + h * 2, out = []; let cur = null, px = null, py = null; n = n || 500;
    const put = (x, y) => { if(!cur){ cur = []; out.push(cur); } cur.push([x, Math.max(lo, Math.min(hi, y))]); }, end = () => { cur = null; };
    const refine = (x0, y0, x1, y1, k) => { const xm = (x0 + x1) / 2, ym = f(xm); if(!isFinite(ym)){ end(); put(x1, y1); } else if(k < 7 && isFinite(ym) && Math.abs(ym - (y0 + y1) / 2) > h / 900 && !(Math.min(y0, y1, ym) > w.y1 || Math.max(y0, y1, ym) < w.y0)){ refine(x0, y0, xm, ym, k + 1); refine(xm, ym, x1, y1, k + 1); } else put(x1, y1); };
    for(let i = 0; i <= n; i++){
      const x = w.x0 + (w.x1 - w.x0) * i / n, y = f(x), ok = isFinite(y), pk = py != null && isFinite(py);
      if(ok && pk){ if(!g.q && Math.abs(y - py) > h * .02 && broken(f, px, x)){ [[px, x, 1], [x, px, 0]].forEach(([a, b, l]) => { let p = a, q = b; for(let j = 0; j < 40; j++){ const m = (p + q) / 2, v = f(m); if(isFinite(v) && (v - f(a)) * (f(a) > f(b) ? 1 : -1) >= 0 && !(Math.abs(v) > 1e12)) p = m; else q = m; } if(l){ put(p, f(p)); end(); } else { put(p, f(p)); put(x, y); } }); } else refine(px, py, x, y, 0); }
      else if(ok){ if(i > 0){ let p = x, q = px; for(let j = 0; j < 40; j++){ const m = (p + q) / 2; if(isFinite(f(m))) p = m; else q = m; } if(p !== x){ put(p, f(p)); refine(p, f(p), x, y, -5); } else put(x, y); } else put(x, y); }
      else if(pk){ let p = px, q = x; for(let j = 0; j < 40; j++){ const m = (p + q) / 2; if(isFinite(f(m))) p = m; else q = m; } if(p !== px) refine(px, py, p, f(p), -5); end(); }
      px = x; py = y;
    }
    return out.filter(p => p.length > 1);
  }

  /* ---------- where two graphs meet, between x0 and x1: [{ x, y numbers, qx, qy exact or null }] ---------- */
  const mk = (qx, qy, x, y) => ({ qx, qy, x:qx ? val(qx) : x, y:qy ? val(qy) : y });
  /* ax² + bx + c = 0: [[exact or null, number], …], smaller first */
  const quad = (c, b, a) => { const disc = sub(mul(b, b), mul(Q(4), mul(a, c))); if(disc.n < 0n) return []; const s = sqrtQ(disc), a2 = mul(Q(2), a); if(s){ const r = [div(sub(neg(b), s), a2), div(add(neg(b), s), a2)]; if(eqQ(r[0], r[1])) r.pop(); return r.sort((p, q) => val(p) - val(q)).map(x => [x, val(x)]); } const S = Math.sqrt(val(disc)), bv = val(b), t = -(bv + (bv < 0 ? -S : S)) / 2; return [t / val(a), val(c) / t].sort((p, q) => p - q).map(x => [null, x]); };
  function crossC(g, h, x0, x1){
    const { a, b, r2 } = g, sq = q => mul(q, q), two = Q(2);
    /* two circles: take one equation from the other and the squares go, which leaves the line through both crossings */
    if(h.t === "circ"){ const x = mul(two, sub(h.a, a)), y = mul(two, sub(h.b, b)); return isZ(x) && isZ(y) ? [] : crossC(g, lineOf(x, y, add(sub(r2, h.r2), sub(add(sq(h.a), sq(h.b)), add(sq(a), sq(b))))), x0, x1); }
    if(h.up) return quad(sub(add(sq(b), sq(sub(h.k, a))), r2), neg(mul(two, b)), ONE).map(([q, y]) => mk(h.k, q, 0, y));
    if(h.t === "line"){ const d = sub(h.c, b); return quad(sub(add(sq(a), sq(d)), r2), mul(two, sub(mul(h.m, d), a)), add(ONE, sq(h.m))).map(([q, x]) => mk(q, q ? exactAt(h, q) : isZ(h.m) ? h.c : null, x, at(h, x))); }
    const A = val(a), B = val(b), R2 = val(r2), e = g.r * 1e-6, lo = Math.max(x0, A - g.r - e), hi = Math.min(x1, A + g.r + e); if(!(hi > lo)) return []; let Z;
    if(h.q){ const p = h.q.slice(); p[0] = sub(p[0] || ZERO, b); const F = Array(Math.max(3, p.length * 2 - 1)).fill(ZERO); p.forEach((u, i) => p.forEach((v, j) => { F[i + j] = add(F[i + j], mul(u || ZERO, v || ZERO)); })); [sub(sq(a), r2), neg(mul(two, a)), ONE].forEach((q, i) => { F[i] = add(F[i], q); }); Z = zeros(fnQ(cut(F)), lo, hi); }
    else { const f = x => { const y = h.f(x); return (x - A) * (x - A) + (y - B) * (y - B) - R2; };
      /* where they only touch, x comes out a hair off: 2, not 2.00000001 */
      Z = cross({ t:"fn", f }, XAX, lo, hi).map(p => { const q = p.qx ? null : near(+p.x.toFixed(6), 60); return q && Math.abs(f(val(q))) < 1e-12 * (1 + R2) ? { qx:q, x:val(q) } : p; }); }
    return Z.map(p => mk(p.qx, p.qx ? exactAt(h, p.qx) : null, p.x, at(h, p.x))).filter(p => isFinite(p.y));
  }
  function cross(g, h, x0, x1){
    if(g.t === "circ") return crossC(g, h, x0, x1); if(h.t === "circ") return crossC(h, g, x0, x1);
    if(g.t === "line" && h.t === "line"){
      if(g.up && h.up) return []; if(g.up) return [mk(g.k, exactAt(h, g.k))]; if(h.up) return [mk(h.k, exactAt(g, h.k))];
      if(eqQ(g.m, h.m)) return []; const x = div(sub(h.c, g.c), sub(g.m, h.m)); return [mk(x, exactAt(g, x))];
    }
    if(g.up || h.up){ const [v, o] = g.up ? [g, h] : [h, g], y = at(o, val(v.k)); return isFinite(y) ? [mk(v.k, exactAt(o, v.k), 0, y)] : []; }
    const lev = [g, h].find(z => z.t === "line" && isZ(z.m)), qs = z => z.t === "line" ? [z.c, z.m] : z.q, A = qs(g), B = qs(h);
    if(A && B){ const n = Math.max(A.length, B.length), D = []; for(let i = 0; i < n; i++) D.push(sub(A[i] || ZERO, B[i] || ZERO)); while(D.length && isZ(D[D.length - 1])) D.pop();
      if(D.length <= 1) return []; if(D.length === 2){ const x = neg(div(D[0], D[1])); return [mk(x, exactAt(g, x))]; }
      if(D.length === 3) return quad(...D).map(([q, x]) => q ? mk(q, exactAt(g, q)) : mk(null, lev ? lev.c : null, x, at(g, x))); }
    const f = x => at(g, x) - at(h, x), out = [], N = 800, add1 = x => { const q = near(x, 60), ok = q && Math.abs(f(val(q))) < 1e-9 * (1 + Math.abs(at(g, x))), X = ok ? val(q) : x, Y = at(g, X); if(!isFinite(Y) || out.some(o => Math.abs(o.x - X) < (x1 - x0) * 1e-6)) return; out.push(mk(ok ? q : null, lev ? lev.c : ok ? near(Y, 60) : null, X, Y)); };
    let a = x0, fa = f(a), pb = null, fb = null;
    for(let i = 1; i <= N; i++){ const b = x0 + (x1 - x0) * i / N, v = f(b);
      /* a graph that stops or starts in here, such as y = log₂ x at 0: it may cross before the first place looked at */
      if(isFinite(fa) !== isFinite(v)){ let p = isFinite(v) ? b : a, q = isFinite(v) ? a : b; const e = p, fe = f(e); for(let j = 0; j < 60; j++){ const m = (p + q) / 2; if(isFinite(f(m))) p = m; else q = m; } const fp = f(p); if(isFinite(fp) && fp * fe < 0){ let u = p, w = e; for(let j = 0; j < 90; j++){ const m = (u + w) / 2, fm = f(m); if(fm === 0){ u = w = m; break; } if(fp * fm < 0) w = m; else u = m; } if(Math.abs(f((u + w) / 2)) < 1e-6 * (1 + Math.abs(fe))) add1((u + w) / 2); } }
      if(fa === 0) add1(a);
      if(isFinite(fa) && isFinite(v) && fa * v < 0 && !broken(f, a, b)){ let p = a, q = b, fp = fa; for(let j = 0; j < 80; j++){ const m = (p + q) / 2, fm = f(m); if(fm === 0){ p = q = m; break; } if(fp * fm < 0) q = m; else { p = m; fp = fm; } } add1((p + q) / 2); }
      else if(pb != null && isFinite(fb) && isFinite(fa) && isFinite(v) && fb * v > 0 && Math.abs(fa) <= Math.abs(fb) && Math.abs(fa) <= Math.abs(v)){ let p = pb, q = b; for(let j = 0; j < 100; j++){ const m1 = p + (q - p) * .382, m2 = p + (q - p) * .618; if(Math.abs(f(m1)) < Math.abs(f(m2))) q = m2; else p = m1; } const m = (p + q) / 2; if(Math.abs(f(m)) < 1e-10) add1(near(m, 60) ? val(near(m, 60)) : m); }
      pb = a; fb = fa; a = b; fa = v; }
    if(fa === 0) add1(a);
    return out.sort((p, q) => p.x - q.x);
  }
  const XAX = { t:"line", m:ZERO, c:ZERO }, YAX = { t:"line", up:true, k:ZERO };
  const xInts = (g, a, b) => g.t === "line" && !g.up && isZ(g.m) ? [] : cross(g, XAX, a, b), yInt = g => g.t === "line" && g.up ? [] : cross(g, YAX, -1, 1);
  /* the vertex of a parabola, exact: halfway between any two points at the same height */
  const vertex = g => { if(g.t !== "fn" || !g.q || g.q.length !== 3 || isZ(g.q[2])) return null; const x = neg(div(g.q[1], mul(Q(2), g.q[2]))); return mk(x, exactAt(g, x)); };

  /* the zeros of a polynomial and how many times each one is there. Exact: the polynomial is split into parts whose zeros are
     all single, all double, all triple … (Yun's method, with fractions), so a double zero is never a guess from the picture */
  const cut = a => { a = a.slice(); while(a.length > 1 && isZ(a[a.length - 1])) a.pop(); return a; }, der = a => cut(a.length < 2 ? [ZERO] : a.slice(1).map((q, i) => mul(q, Q(i + 1)))), nil = a => a.length === 1 && isZ(a[0]);
  function dvm(a, b){ let r = cut(a); const q = [], d = b.length - 1, k = b[d]; if(!d) return [r.map(v => div(v, k)), [ZERO]]; while(r.length > d && !nil(r)){ const n = r.length - 1 - d, t = div(r[r.length - 1], k); q[n] = t; r = r.map((v, i) => i >= n ? sub(v, mul(t, b[i - n])) : v); r = r.length > 1 ? cut(r.slice(0, -1)) : [ZERO]; } for(let i = 0; i < q.length; i++) q[i] = q[i] || ZERO; return [q.length ? q : [ZERO], r]; }
  const one_ = a => { const k = a[a.length - 1]; return a.map(q => div(q, k)); }, gcdP = (a, b) => { while(!nil(b)) [a, b] = [b, dvm(a, b)[1]]; return one_(a); }, minus = (a, b) => cut([...Array(Math.max(a.length, b.length)).keys()].map(i => sub(a[i] || ZERO, b[i] || ZERO)));
  const fnQ = q => { const c = q.map(val); return { t:"fn", q, f:x => c.reduceRight((s, v) => s * x + v, 0) }; };
  function zeros(g, x0, x1){
    if(g.t === "line") return g.up || isZ(g.m) ? [] : cross(g, XAX, x0, x1).map(p => ({ ...p, m:1 })).filter(p => p.x >= x0 && p.x <= x1); if(!g.q) return null;
    const f = cut(g.q); if(f.length < 2) return []; const d = der(f), a0 = gcdP(f, d); let b = dvm(f, a0)[0], c = minus(dvm(d, a0)[0], der(b)); const out = [];
    for(let m = 1; b.length > 1 && m < 20; m++){ const a = nil(c) ? one_(b) : gcdP(b, c); if(a.length > 1) cross(a.length === 2 ? lineOf(neg(a[1]), ONE, a[0]) : fnQ(a), XAX, x0, x1).forEach(p => out.push({ ...p, y:0, qy:ZERO, m })); b = dvm(b, a)[0]; c = minus(dvm(c, a)[0], der(b)); }
    return out.filter(p => p.x >= x0 - 1e-9 && p.x <= x1 + 1e-9).sort((p, q) => p.x - q.x);
  }

  /* ---------- what a row says ---------- */
  const NAME = "[A-Z]['’]?", PT = new RegExp(`^(?:(${NAME})\\s*=?\\s*)?\\((.*)\\)$`), PAIR = new RegExp(`^(${NAME})\\s*(${NAME})$`);
  const top = (s, ch) => { let d = 0; for(let i = 0; i < s.length; i++){ if(s[i] === "(") d++; else if(s[i] === ")") d--; else if(d === 0 && s.startsWith(ch, i)) return i; } return -1; };
  /* what f(x) = … says. It may use other functions, once they are defined */
  const fxP = (t, F, oops1) => { const T = lex(t), G = {}; T.forEach((k, i) => { if(k.t === "v" && FNL(k.s) && T[i + 1] && T[i + 1].t === "("){ if(!F[k.s]) oops1(k.s); G[k.s] = 1; } }); return parseExpr(T, { ...F, ...G }); };
  function read(text, env, pts, F){
    env = env || {}; F = F || {}; const s = norm(text), P = t => { const T = lex(t); T.forEach((k, i) => { if(k.t === "v" && FNL(k.s) && !F[k.s] && !env[k.s] && T[i + 1] && T[i + 1].t === "(") oops1(k.s); }); const a = parseExpr(T, F), X = calls(a) ? open(a, F) : a; return [a, X]; }, oops1 = n => { throw new Wait(egF(n)); }; if(!s) return { k:"empty" };
    try {
      const need = (...A) => { const S = new Set(); A.forEach(a => letters(a, S)); S.delete("x"); S.delete("y"); const up = [...S].find(l => /[A-Z]/.test(l)); if(up) oops(`${up} is a name for a point. Use a small letter for a number.`); return [...S].filter(l => !env[l]); };
      let m = PAIR.exec(s); if(m){ const A = m[1].replace("’", "'"), B = m[2].replace("’", "'"), P = pts || {}; const gone = [A, B].filter(n => !P[n]); if(gone.length) return { k:"wait", err:`Where is ${gone.join(" and ")}? Add a point such as ${gone[0]}(2, 3).` }; if(A === B) oops("An interval needs two different points."); return { k:"seg", A, B, a:P[A], b:P[B] }; }
      const to = /^(\(.*\))\s*(?:to|-|→)\s*(\(.*\))$/.exec(s); if(to && top(s, ",") < 0){ const p = read(to[1], env), q = read(to[2], env); if(p.k === "pt" && q.k === "pt") return { k:"seg", a:p, b:q }; if(p.need || q.need) return { k:"wait", need:[...new Set([...(p.need || []), ...(q.need || [])])] }; }
      m = PT.exec(s);
      if(m){ const c = top(m[2], ","); let d = 0, ok = true; for(const ch of m[2]){ if(ch === "(") d++; if(ch === ")" && --d < 0) ok = false; }
        if(ok && c >= 0){ if(top(m[2].slice(c + 1), ",") >= 0) oops("A point has two numbers: (across, up)."); const [AX, X] = P(m[2].slice(0, c)), [AY, Y] = P(m[2].slice(c + 1)), n = need(X, Y); if(letters(X).has("x") || letters(X).has("y") || letters(Y).has("x") || letters(Y).has("y")) oops("A point needs numbers, not x or y."); if(n.length) return { k:"wait", need:n };
          const qx = constOf(X, env), qy = constOf(Y, env), x = qx ? val(qx) : fnOf(X, env)(0, 0), y = qy ? val(qy) : fnOf(Y, env)(0, 0); if(!isFinite(x) || !isFinite(y)) oops("That point isn’t a real place."); return { k:"pt", name:m[1] ? m[1].replace("’", "'") : "", x, y, qx, qy, free:!letters(X).size && !letters(Y).size && AX === X && AY === Y, ax:AX, ay:AY }; }
        if(m[1] && c < 0 && ok && !F[m[1]] && !FNL(m[1])) oops("A point has two numbers: (across, up)."); }
      const iq = s.replace(/<\s*=|=\s*</g, "≤").replace(/>\s*=|=\s*>/g, "≥"), sg = iq.match(/[<>≤≥]/g);
      if(sg){
        if(iq.includes("=")) oops("Use one sign: =, <, >, ≤ or ≥."); if(sg.length > 2) oops("There are too many signs."); const B = iq.split(/[<>≤≥]/); if(B.some(b => !b.trim())) return { k:"wait", err:"Something goes on each side of the sign." }; if(sg.length === 2 && (/[<≤]/.test(sg[0]) !== /[<≤]/.test(sg[1]))) oops("Both signs should point the same way, as in 1 < x < 4.");
        const E = B.map(P), n = need(...E.map(q => q[1])), T = E.map(q => q[0]); if(n.length) return { k:"wait", need:n, T, sg }; const H = sg.map((z, i) => halfOf(E[i][1], E[i + 1][1], z, env)), bad = H.find(h => h.err); if(bad) return { k:"bad", err:bad.err, T, sg };
        return { k:"reg", H, g:H[0].g, T, sg, use:[...new Set(E.flatMap(q => [...letters(q[1])]))].filter(l => l !== "x" && l !== "y" && !/[A-Z]/.test(l)) };
      }
      const e = s.split("="); if(e.length > 2) oops("There is more than one =.");
      if(e.length === 2){
        if(!e[0].trim() || !e[1].trim()) return { k:"wait", err:"Something goes on each side of the =." };
        const fx = /^\s*([a-zA-Z])\s*\(\s*x\s*\)\s*$/.exec(e[0]), one = /^\s*([a-z])\s*$/.exec(e[0]);
        const [RA, R] = fx ? (d => [d, calls(d) ? open(d, { ...F, [fx[1]]:d }) : d])(fxP(e[1], F, oops1)) : P(e[1]), show = RA !== R ? { X:R } : {};
        if(one && !"xy".includes(one[1])){ const S = letters(R); if(!S.has("x") && !S.has("y")){ const q = S.size ? null : constOf(R, {}); if(!q) oops(`Give ${one[1]} a number, such as ${one[1]} = 2.`); return { k:"num", n:one[1], q }; } }
        const [LA, L] = fx ? [["v", "y"], ["v", "y"]] : P(e[0]), n = need(L, R).filter(l => !(fx && l === fx[1])), fxn = fx && fx[1]; if(n.length) return { k:"wait", need:n, L:LA, R:RA, fx:fxn };
        const g = graphOf(L, R, env); if(g.err) return { k:"bad", err:g.err, L:LA, R:RA }; return { k:"graph", g, L:LA, R:RA, ...show, fx:fxn, use:[...letters(L), ...letters(R)].filter(l => l !== "x" && l !== "y" && !/[A-Z]/.test(l)) };
      }
      const [aa, a] = P(s), S = letters(a), n = need(a); if(S.has("y") && !S.has("x") || S.has("x") && S.has("y")) return { k:"wait", err:"Equal to what? A graph needs an =." };
      if(n.length) return { k:"wait", need:n, R:aa };
      if(S.has("x")){ const L = ["v", "y"], g = graphOf(L, a, env); return g.err ? { k:"bad", err:g.err } : { k:"graph", g, L, R:aa, ...(aa !== a ? { X:a } : {}), bare:true, use:[...S].filter(l => l !== "x") }; }
      const q = constOf(a, env), v = q ? val(q) : fnOf(a, env)(0, 0); return isFinite(v) ? { k:"val", q, v, a:aa } : { k:"bad", err:"That isn’t a real number." };
    } catch(x){ if(x instanceof Wait) return { k:"wait", err:x.message }; if(x instanceof Oops) return { k:"bad", err:x.message }; throw x; }
  }

  /* ---------- set out as maths ---------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const it = l => `<i class="v">${esc(l)}</i>`, frac = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const RAD = h => `<span class="rad"><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 12.2 2.6 11 5.4 18.6 9.6.8" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg><span>${h}</span></span>`;
  const qH = (q, fr) => { const p = parts(q, fr); return (p.about ? "≈ " : "") + p.s + (p.w != null ? p.w.replace(/\^(-?\d+)/, (m, e) => `<sup>${e.replace("-", MIN)}</sup>`) : frac(p.n, p.d)); };
  function tex(a, o){
    const pr = b => ["+", "-", "neg"].includes(b[0]) ? `(${tex(b)})` : tex(b), endL = z => z[0] === "log" && ["n", "v"].includes(z[2][0]) || z[0] === "*" && endL(z[2]);   // (log₂ x)x: brackets, or it reads as the log of x times x
    switch(a[0]){
      case "n": return esc(a[2] != null ? a[2] : txt(a[1])).replace(/^\./, "0."); case "v": return it(a[1]); case "pi": return "π";
      case "()": return `(${tex(a[1])})`; case "neg": return MIN + pr(a[1]);
      case "+": case "-": return `${tex(a[1])} ${a[0] === "-" ? MIN : "+"} ${a[2][0] === "neg" ? `(${tex(a[2])})` : tex(a[2])}`;
      case "*": { const h = pr(a[2]), l = endL(a[1]) ? `(${tex(a[1])})` : pr(a[1]), dig = /^(<span class="fr">)?[<span>]*\d/.test(h.replace(/<span class="fr"><span>/, "")) || a[2][0] === "neg", first = z => z[0] === "*" || z[0] === "^" ? first(z[1]) : z[0] === "/" ? "n" : z[0]; return first(a[2]) === "n" || a[2][0] === "neg" ? `${l} × ${h}` : l + (first(a[2]) === "log" ? "\u2009" : "") + h; }
      case "/": { const u = b => b[0] === "()" ? tex(b[1]) : tex(b); return frac(u(a[1]), u(a[2])); }
      case "^": { const b = a[1][0] === "n" && a[1][1].d === 1n || ["v", "()", "pi", "call"].includes(a[1][0]) ? tex(a[1]) : `(${tex(a[1])})`; return `${b}<sup>${a[2][0] === "()" ? tex(a[2][1]) : tex(a[2])}</sup>`; }
      case "log": return `<span class="lg">log</span>${a[3] ? "" : `<sub>${tex(a[1][0] === "()" ? a[1][1] : a[1])}</sub>`}${["n", "v", "()", "pi"].includes(a[2][0]) ? "\u2009" + tex(a[2]) : `(${tex(a[2])})`}`;
      case "sqrt": return RAD(tex(a[1])); case "abs": return `|${tex(a[1])}|`; case "call": return `${it(a[1])}(${tex(a[2])})`;
    }
    return "";
  }
  /* back to text that can be read again (a shared graph can’t send f, so f(x − 3) is written out) */
  function plain(a){ const B = b => b[0] === "()" ? plain(b) : `(${plain(b)})`; switch(a[0]){ case "n": return txt(a[1], true); case "pi": return "π"; case "v": return a[1]; case "()": return a[1][0] === "()" ? plain(a[1]) : ["n", "v"].includes(a[1][0]) && !/[\/\u2212-]/.test(plain(a[1])) ? plain(a[1]) : `(${plain(a[1])})`; case "neg": return `${MIN}${["n", "v", "^", "()"].includes(a[1][0]) ? plain(a[1]) : B(a[1])}`; case "+": case "-": return `${plain(a[1])} ${a[0] === "-" ? MIN : "+"} ${["+", "-", "neg"].includes(a[2][0]) ? B(a[2]) : plain(a[2])}`; case "*": case "/": return `${["+", "-", "neg"].includes(a[1][0]) ? B(a[1]) : plain(a[1])}${a[0] === "*" ? " × " : "/"}${["+", "-", "neg", "*", "/"].includes(a[2][0]) || a[2][0] === "n" && /\//.test(plain(a[2])) ? B(a[2]) : plain(a[2])}`; case "^": return `${B(a[1])}^${B(a[2])}`; case "log": return `log${a[3] ? "" : `_${["n", "v"].includes(a[1][0]) && !/[\/.]/.test(plain(a[1])) ? plain(a[1]) : B(a[1])}`}${B(a[2])}`; case "sqrt": return `√${B(a[1])}`; case "abs": return `abs(${plain(a[1])})`; case "call": return `${a[1]}(${plain(a[2])})`; } return ""; }
  const ptH = (x, y, name) => `${name ? `<span class="pn">${esc(name)}</span>` : ""}(${x}, ${y})`;
  function rowH(r){
    if(r.T) return r.T.map((a, i) => (i ? ` ${esc(r.sg[i - 1])} ` : "") + tex(a)).join("");
    if(r.k === "graph" || r.L && r.R) return r.bare ? tex(r.R) : `${r.fx ? it(r.fx) + "(" + it("x") + ")" : tex(r.L)} = ${tex(r.R)}`;
    if(r.k === "pt") return ptH(tex(r.ax), tex(r.ay), r.name); if(r.k === "seg") return r.A ? esc(r.A + r.B) : `${ptH(tex(r.a.ax), tex(r.a.ay))} to ${ptH(tex(r.b.ax), tex(r.b.ay))}`;
    if(r.k === "val") return tex(r.a); return "";
  }
  /* y = mx + c as text and as maths */
  const coef = (q, l, fr) => { const o = babs(q.n) === 1n && q.d === 1n; return (q.n < 0n ? MIN : "") + (o ? "" : wr(q, fr)) + l; };
  const wr = (q, fr) => { const p = parts(q, fr); return p.w != null ? p.w : `${p.n}/${p.d}`; }, wrH = (q, fr) => { const p = parts(q, fr); return p.w != null ? p.w : frac(p.n, p.d); };
  function lineT(L, fr){ if(L.up) return `x = ${txt(L.k, fr)}`; if(isZ(L.m)) return `y = ${txt(L.c, fr)}`; return `y = ${coef(L.m, "x", fr)}` + (isZ(L.c) ? "" : ` ${L.c.n < 0n ? MIN : "+"} ${wr(L.c, fr)}`); }
  function lineH(L, fr){ if(L.up) return `${it("x")} = ${qH(L.k, fr)}`; if(isZ(L.m)) return `${it("y")} = ${qH(L.c, fr)}`; const o = babs(L.m.n) === 1n && L.m.d === 1n; return `${it("y")} = ${L.m.n < 0n ? MIN : ""}${o ? "" : wrH(L.m, fr)}${it("x")}` + (isZ(L.c) ? "" : ` ${L.c.n < 0n ? MIN : "+"} ${wrH(L.c, fr)}`); }

  /* a circle from its centre and radius: (x − 2)² + (y + 3)² = 25 */
  const circH = (g, fr) => { const f = (l, q) => isZ(q) ? it(l) : `(${it(l)} ${q.n < 0n ? "+" : MIN} ${wrH(q, fr)})`; return `${f("x", g.a)}<sup>2</sup> + ${f("y", g.b)}<sup>2</sup> = ${qH(g.r2, fr)}`; };

  /* nice steps for an axis */
  function step(range, px, min){ const raw = range / Math.max(1, px / (min || 56)), p = 10 ** Math.floor(Math.log10(raw)), f = raw / p; const s = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10; return s * p; }

  /* the same graph with x and y the other way about: "y = 2^x" → "x = 2^y". Null when it can’t be drawn that way */
  const turn = a => a[0] === "v" ? (a[1] === "x" ? ["v", "y"] : a[1] === "y" ? ["v", "x"] : a) : a.map((b, i) => i && Array.isArray(b) ? turn(b) : b);
  const swap = (r, env) => { if(r.k !== "graph" || !r.R) return null; const t = `${plain(turn(r.L))} = ${plain(turn(r.X || r.R))}`, z = read(t, env); return z.k === "graph" ? t : null; };
  /* the letters that are the base of a logarithm, or of a power with x in it: they start at 2, and can’t be 1 */
  const bases = a => { const S = new Set(), go = b => { if(b[0] === "log" || b[0] === "^" && letters(b[2]).has("x")) letters(b[1]).forEach(l => S.add(l)); b.forEach((c, i) => { if(i && Array.isArray(c)) go(c); }); }; if(a) go(a); return S; };

  return { logs, swap, bases, Q, add, sub, mul, div, neg, val, dec, near, eqQ, isZ, ZERO, ONE, sqrtQ, parts, txt, isAbout, round, norm, lex, parseExpr, letters, poly, constOf, logQ, fnOf, graphOf, at, exactAt, broken, pieces, cross, xInts, yInt, zeros, vertex, read, defOf, plain, halfOf, inside, shade, tex, rowH, qH, ptH, it, frac, esc, lineT, lineH, circH, ringY, step, MIN, XAX, YAX };
})();
if(typeof module !== "undefined") module.exports = GR;
  return GR;
})();
ENG.mg = (function(HOOK){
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


  /* ================= relate/rule.js: rules, f(x), and sets of numbers for a domain or a range (24 Dec 2026, Functions series) =================
     After util.js and bits.js, before the tool's own data. Needs the grapher's reader as GRM: put this in its own script block first
         (the include mark for grapher/src/1-maths.js) window.GRM = GR;      (and build the tool again whenever that file changes)
       numbers    nv a value as it is written (½, ¼ and ⅓ as fractions, else 2 decimal places) · nb the same, a negative one in brackets · PTn a point · FRX
       a rule     RU("x² − 4") → { s, a its parts, f the function } · exH(a, o) as HTML · exB(a, size, o) drawn on the board { w, u, d, dr(x, y) } (stacked fractions, roots, indices)
                  o.v a number put in for the letter · o.x another letter · o.sx = "x − 3" something put in for the letter, with brackets only where they are needed (o.vc its colour, for exB)
                  EQ0 an equation that never breaks · fx("f", "3") f(3) · ruH "f(x) = …" · ruSub "f(3) = 2 × 3 + 1" · fv "f(3) = 7" · itx a sentence with its x and y in italics
       typed      readRule("f(x) = 2x + 1") → { s, r } or { err } · readPairs("(1, 2), (3, 4)") → { P } or { err }
       sets       IV(lo, hi, lc, hc) an interval (are its ends in?) · ALL · NOT(0) · SETV([1, 2]) · ivH as HTML, ivT on the board, ivKey, inIv
       pieces     FP(rule, a, b, ea, eb) a piece of y = rule from a to b, its ends "c" filled, "o" open or null (it goes on) · YP(g, a, b) a piece of x = g(y): for curve.js ================= */
  const x_ = LV("x"), y_ = LV("y"), f_ = LV("f"), I_ = x => `<b class="cStart">${x}</b>`, fx = (f, x) => `${LV(f)}(${x})`;

  /* ---------------- a rule: typed as text, read by the grapher's reader, written as maths ----------------
     RU("x² − 4") → { s, a the parts, f the function }   exH(a, o) as HTML: o.v a number put in for the letter, o.x another letter   exB(a, fs, o) drawn on the board */
  const RUS = new Map();
  function RU(s){ let r = RUS.get(s); if(r) return r; const a = GRM.parseExpr(GRM.lex(GRM.norm(s))), g = GRM.fnOf(a, {}); r = { s, a, f:x => { const v = g(x, 0); return isFinite(v) ? Math.round(v * 1e9) / 1e9 : NaN; } }; RUS.set(s, r); return r; }
  /* a value as it is written: ½, ¼ and ⅓ as fractions, else up to 2 decimal places */
  const FRX = [[.5, "½"], [.25, "¼"], [.75, "¾"], [1 / 3, "⅓"], [2 / 3, "⅔"], [.125, "⅛"], [1 / 6, "⅙"]];
  const nv = v => { const a = Math.abs(v), w = Math.floor(a + 1e-9), f = FRX.find(z => Math.abs(z[0] - (a - w)) < 1e-6); return (v < -1e-9 ? MINUS : "") + (f ? (w ? vs(w) : "") + f[1] : vs(a)); };
  const PTn = p => `(${nv(p[0])}, ${nv(p[1])})`;
  const nb = v => v < 0 ? `(${nv(v)})` : nv(v);
  const rnT = a => a[2] != null ? String(a[2]) : GRM.txt(a[1]);
  function exH(a, o){
    o = o || {}; const sxH = o.sx ? o.sx.replace(/~(.)~/g, (m, c) => LV(c)) : null, isV = b => b[0] === "v" || b[0] === "()" && b[1][0] === "v", X = sxH ? `(${sxH})` : o.v != null ? nb(o.v) : LV(o.x || "x"), H = b => exH(b, o), pr = b => ["+", "-", "neg"].includes(b[0]) ? `(${H(b)})` : H(b), un = b => sxH && isV(b) ? sxH : b[0] === "()" ? H(b[1]) : H(b), first = z => z[0] === "*" || z[0] === "^" ? first(z[1]) : z[0] === "/" ? "n" : z[0];
    switch(a[0]){
      case "n": return rnT(a); case "v": return X; case "()": return isV(a) ? H(a[1]) : `(${H(a[1])})`; case "neg": return MINUS + pr(a[1]);
      case "+": case "-": return `${H(a[1])} ${a[0] === "-" ? MINUS : "+"} ${a[2][0] === "neg" ? `(${H(a[2])})` : H(a[2])}`;
      case "*": return first(a[2]) === "n" || o.v != null ? `${pr(a[1])} × ${pr(a[2])}` : pr(a[1]) + pr(a[2]);
      case "/": { const z = b => b[0] === "v" && o.v != null ? nv(o.v) : un(b); return FR(z(a[1]), z(a[2])); }
      case "^": { const e = a[2][0] === "()" ? a[2][1] : a[2]; return `${pr(a[1])}<sup>${sxH && isV(e) ? sxH : o.v != null && e[0] === "v" ? nv(o.v) : H(e)}</sup>`; }
      case "sqrt": return RAD(un(a[1])); case "abs": return `|${un(a[1])}|`;
    }
    return "";
  }
  /* the same, drawn: a box with a width, a height above the line and below it, and how to draw it at (x, y) */
  function exB(a, fs, o){
    o = o || {}; const c = o.c || COL.ink, B = (b, z) => exB(b, z || fs, o), T = (s, z, k) => { z = z || fs; const w = txW(s, z); return { w, u:z * .74, d:z * .2, dr:(x, y) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${z.toFixed(1)}" class="mt" fill="${k || c}">${tsp(s)}</text>` }; };
    const row = L => ({ w:L.reduce((s, b) => s + b.w, 0), u:Math.max(...L.map(b => b.u)), d:Math.max(...L.map(b => b.d)), dr:(x, y) => L.map(b => { const h = b.dr(x, y); x += b.w; return h; }).join("") }), br = b => row([T("("), b, T(")")]), pr = b => ["+", "-", "neg"].includes(b[0]) ? br(B(b)) : B(b), un = b => b[0] === "()" ? b[1] : b, isV = b => un(b)[0] === "v", SX = z => T(o.sx, z, o.vc), Bu = (b, z) => o.sx && isV(b) ? SX(z) : B(un(b), z), gap = s => T(`\u2009${s}\u2009`), first = z => z[0] === "*" || z[0] === "^" ? first(z[1]) : z[0] === "/" ? "n" : z[0];
    switch(a[0]){
      case "txt": return T(a[1]); case "row": return row(a[1].map(b => B(b)));
      case "n": return T(rnT(a)); case "v": return o.sx ? br(SX()) : o.v != null ? T(typeof o.v === "string" ? `(${o.v})` : nb(o.v), 0, o.vc) : T(`~${o.x || "x"}~`); case "()": return isV(a) ? B(a[1]) : br(B(a[1])); case "neg": return row([T(MINUS), pr(a[1])]);
      case "+": case "-": return row([B(a[1]), gap(a[0] === "-" ? MINUS : "+"), a[2][0] === "neg" ? br(B(a[2])) : B(a[2])]);
      case "*": return row(first(a[2]) === "n" || o.v != null ? [pr(a[1]), gap("×"), pr(a[2])] : [pr(a[1]), pr(a[2])]);
      case "/": { const z = b => b[0] === "v" && o.v != null ? T(typeof o.v === "string" ? o.v : nv(o.v), fs * .86, o.vc) : Bu(b, fs * .86), n = z(a[1]), d = z(a[2]), w = Math.max(n.w, d.w) + fs * .3, m = fs * .27; return { w:w + fs * .12, u:n.u + n.d + m + fs * .12, d:d.u + d.d - m + fs * .14, dr:(x, y) => n.dr(x + (w - n.w) / 2, y - m - n.d - fs * .06) + d.dr(x + (w - d.w) / 2, y - m + d.u + fs * .1) + `<path d="M${f1(x)} ${f1(y - m)}h${f1(w)}" stroke="${c}" stroke-width="${(fs * .065).toFixed(2)}"/>` }; }
      case "^": { const b = pr(a[1]), e = o.v != null && un(a[2])[0] === "v" ? T(typeof o.v === "string" ? o.v : nv(o.v), fs * .66, o.vc) : Bu(a[2], fs * .66); return { w:b.w + e.w, u:Math.max(b.u, fs * .48 + e.u), d:b.d, dr:(x, y) => b.dr(x, y) + e.dr(x + b.w, y - fs * .48) }; }
      case "sqrt": { const b = Bu(a[1]), g = fs * .56, up = b.u + fs * .1; return { w:g + b.w + fs * .06, u:up + fs * .06, d:b.d, dr:(x, y) => `<path d="M${f1(x + fs * .04)} ${f1(y - fs * .26)}l${f1(fs * .12)} ${f1(-fs * .07)}L${f1(x + fs * .3)} ${f1(y + b.d * .7)}L${f1(x + g - fs * .06)} ${f1(y - up)}H${f1(x + g + b.w + fs * .03)}" fill="none" stroke="${c}" stroke-width="${(fs * .066).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>` + b.dr(x + g, y) }; }
      case "abs": return row([T("|"), Bu(a[1]), T("|")]);
    }
    return T("");
  }
  /* rules and equations in words on the page */
  const EQ0 = t => `<span class="nw eqn">${t}</span>`, ruH = (r, f, x) => EQ0(`${fx(f || "f", LV(x || "x"))} = ${exH(r.a, { x })}`), ruSub = (r, v, f) => EQ0(`${fx(f || "f", nv(v))} = ${exH(r.a, { v })}`);
  const fv = (f, v, w) => EQ0(`${fx(f || "f", nv(v))} = ${w == null ? "" : w}`);

  /* ---------------- a set of numbers for the domain or the range ----------------
     IV(lo, hi, lc, hc): from lo to hi, lc and hc: is the end included? · ALL · { not:v } every number but v · { set:[…] } */
  const INF = Infinity, IV = (lo, hi, lc, hc) => ({ lo, hi, lc:!!lc, hc:!!hc }), ALL = IV(-INF, INF), NOT = v => ({ not:v }), SETV = a => ({ set:[...new Set(a)].sort((p, q) => p - q) });
  function ivW(v, X, M){
    const L = M ? M.le : "≤", l = M ? M.lt : "<"; if(v.set) return v.set.length === 1 ? `${X} = ${nv(v.set[0])} only` : `{${v.set.map(nv).join(", ")}}`; if(v.not != null) return `all real ${X}, ${X} ≠ ${nv(v.not)}`; const a = v.lo > -INF, b = v.hi < INF;
    if(!a && !b) return `all real ${X}`; if(a && b) return `${nv(v.lo)} ${v.lc ? L : l} ${X} ${v.hc ? L : l} ${nv(v.hi)}`; return a ? `${X} ${v.lc ? "≥" : ">"} ${nv(v.lo)}` : `${X} ${v.hc ? L : l} ${nv(v.hi)}`;
  }
  const ivH = (v, x) => EQ0(ivW(v, LV(x), { le:"≤", lt:"&lt;" }).replace(/ > /g, " &gt; ")), ivT = (v, x) => ivW(v, `~${x}~`), ivKey = v => v.set ? "s" + v.set.join() : v.not != null ? "n" + v.not : [v.lo, v.hi, v.lo > -INF && v.lc, v.hi < INF && v.hc].join();
  const inIv = (v, x) => v.set ? v.set.some(z => Math.abs(z - x) < 1e-9) : v.not != null ? Math.abs(x - v.not) > 1e-9 : (x > v.lo + 1e-9 || v.lc && Math.abs(x - v.lo) < 1e-9) && (x < v.hi - 1e-9 || v.hc && Math.abs(x - v.hi) < 1e-9);
  /* ---------------- tab 2: graphs to test ----------------
     pcs: pieces, each { p:t → [x, y], a, b, ea, eb } with ea, eb "c" a filled end, "o" an open one, null it goes on · dots · ys(x) every y-value there, worked out exactly · x1 the x to try first
     fn: is it a function? · bad: an x that has more than one · lv: a level line that meets it more than once, and where · keep: how to make it a function */
  const FP = (s, a, b, ea, eb) => { const r = RU(s); return { p:t => [t, r.f(t)], a, b, ea, eb, fx:r.f }; }, YP = (g, a, b) => ({ p:t => [g(t), t], a, b }), WIDE = 60;
  /* a pronumeral in a sentence is italic (but not the x of x-axis) */
  const itx = t => { let d = 0; return t.split(/(<[^>]+>)/).map(s => { if(s[0] === "<"){ if(/^<i class="lv/.test(s)) d++; else if(s === "</i>" && d) d--; return s; } return d ? s : s.replace(/(^|[^A-Za-z’'&])([xy])(?![A-Za-z-])/g, (m, a, c) => a + LV(c)); }).join(""); };
  function readPairs(s){
    const t = s.replace(/[\u2212\u2013]/g, "-"), R = [], re = /\(\s*(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)\s*\)/g; let m; while((m = re.exec(t))) R.push([+m[1], +m[2]]);
    if(t.replace(re, "").replace(/[\s,;{}]/g, "")) return { err:"Type the pairs like this: (1, 2), (2, 5), (3, 5)" }; const P = R.filter((p, i) => R.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i);
    if(P.length < 2 || P.length > 8) return { err:"Use 2 to 8 different pairs." }; if(P.flat().some(v => Math.abs(v) > 12)) return { err:"Use numbers from −12 to 12." }; if(P.flat().some(v => !isInt(v * 2))) return { err:"Use whole numbers or halves." }; return { P };
  }
  /* a rule that was typed: f(x) = …, y = … or just the right-hand side */
  function readRule(s){
    const t = s.replace(/^\s*(?:[a-z]\s*\(\s*x\s*\)|y)\s*=\s*/i, "").trim(); if(!t) return { err:"Type a rule, such as 2x + 1." }; if(/=/.test(t)) return { err:"Start with y = or f(x) =, such as y = x³ − 4x." }; let r; try { const a = GRM.parseExpr(GRM.lex(GRM.norm(t))); if([...GRM.letters(a)].some(l => l !== "x")) return { err:"Use only x and numbers." }; r = RU(t); } catch(x){ return { err:x && x.message ? x.message : "That rule can’t be read." }; }
    return { s:t, r };
  }


  /* =====================================================================
     MOVE THE GRAPH: settings, graphs and questions
     ===================================================================== */
  const STORE = "mmt.moveTheGraph.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Higher", 2:"Later", 3:"Taller", 4:"Faster", 5:"Which move?" };
  const SET0 = { tab:1, lev:"mix", pred:true, what:true, hard:false };
  const TL = p => `../../../../interactive-tools/${p}/index.html`;
  const LETT = "cbka", mOf = t => LETT[t - 1], NAME = "ABCDEFG";
  /* ---------------- the graphs ----------------
     FL two drones in a hall: height in metres at each second, landing after 8 s (made up) · SH shapes with corners at even places · EQ graphs with a rule */
  const FL = { f1:[[0, 0], [2, 4], [4, 4], [8, 0]], f2:[[0, 0], [4, 2], [6, 6], [8, 0]], f3:[[0, 0], [2, 6], [4, 2], [6, 2], [8, 0]], f4:[[0, 0], [4, 2], [6, 4], [8, 0]] };
  const SH = { s1:[[-4, 2], [-2, 4], [2, 0], [4, 2]], s2:[[-4, -2], [0, 4], [2, 4], [4, 0]], s3:[[-6, 0], [-2, -2], [0, 2], [4, 4]], s4:[[-4, 4], [0, -2], [2, 0], [6, 0]] };
  const EQ1 = {
    "x²":{ pts:[[0, 0], [-2, 4], [-1, 1], [1, 1], [2, 4]], kn:"The lowest point", D:ALL, R:IV(0, INF, 1, 0), far:[2, 4] },
    "|x|":{ pts:[[0, 0], [-4, 4], [-2, 2], [2, 2], [4, 4]], kn:"The corner", D:ALL, R:IV(0, INF, 1, 0), far:[4, 4] },
    "2^x":{ pts:[[0, 1], [-1, .5], [1, 2], [2, 4]], kn:"The point where it crosses the y-axis", D:ALL, R:IV(0, INF, 0, 0), far:[2, 4] },
    "√x":{ pts:[[0, 0], [1, 1], [4, 2], [9, 3]], kn:"The point where it starts", D:IV(0, INF, 1, 0), R:IV(0, INF, 1, 0), far:[4, 2] },
    "6/x":{ pts:[[2, 3], [-6, -1], [-3, -2], [-2, -3], [3, 2], [6, 1]], kn:"One point", D:NOT(0), R:NOT(0), far:[2, 3] }
  };
  const wholeP = s => s === "6/x" ? [FP(s, -WIDE, -1e-6), FP(s, 1e-6, WIDE)] : s === "√x" ? [FP(s, 0, WIDE, "c", null)] : [FP(s, -WIDE, WIDE)];
  const GO = new Map();
  /* one graph: pcs its pieces, pts its named points, D and R its domain and range, r its rule (if it has one), f the function */
  function gOf(id){
    let g = GO.get(id); if(g) return g; const z = FL[id] || SH[id];
    if(z) g = zigG(id, z, FL[id] ? "fly" : "shape"); else { const e = EQ1[id], r = RU(id); g = { id, t:"eq", s:id, r, f:r.f, pcs:wholeP(id), pts:e.pts, key:e.pts[0], kn:e.kn, D:e.D, R:e.R, far:e.far }; }
    GO.set(id, g); return g;
  }
  const zigG = (id, z, t) => { const f0 = zigF(z), a = z[0][0], b = z[z.length - 1][0], Y = z.map(p => p[1]); return { id, t, pcs:zigP(z), pts:z, zig:z, f:x => x < a - 1e-9 || x > b + 1e-9 ? NaN : z0(f0(x)), D:IV(a, b, 1, 1), R:IV(Math.min(...Y), Math.max(...Y), 1, 1) }; };
  const ownG = q => { if(q.pts) return Object.assign(zigG("own", q.pts, "shape"), { own:true }); const r = RU(q.s), e = EQ1[q.s]; if(e) return gOf(q.s); return { id:"own", t:"eq", s:q.s, r, f:r.f, pcs:[FP(q.s, -WIDE, WIDE)], pts:q.P, key:q.P[0], kn:"One point", D:null, R:null, far:q.P.find(p => p[0] && p[1]) || q.P[0], own:true }; };

  /* ---------------- the questions ----------------
     fly: two drones (Sweet) · shape: corners, no rule (Mild) · eq: a rule (Medium) · find: the number is missing (Spicy) */
  const QS = {
    1:{ fly:[["f1", 2], ["f2", 1], ["f3", 3], ["f4", 3]], shape:[["s1", 2], ["s2", -2], ["s3", 3], ["s4", -3], ["s1", -3], ["s4", 2]], eq:[["x²", 2], ["x²", -3], ["|x|", -2], ["2^x", 1], ["√x", 2], ["2^x", -3], ["|x|", 3]], find:[["s1", -3], ["s2", 3], ["x²", -4], ["s3", -2], ["|x|", 2], ["√x", -1]] },
    2:{ fly:[["f1", 3], ["f2", 2], ["f3", 3], ["f4", 2]], shape:[["s1", 3], ["s2", -2], ["s3", 2], ["s4", -3], ["s2", 3], ["s1", -4]], eq:[["x²", 3], ["x²", -2], ["|x|", 2], ["|x|", -3], ["√x", 2], ["√x", -4], ["2^x", 1], ["6/x", 2]], find:[["s1", -3], ["s2", 2], ["x²", -3], ["s4", -2], ["|x|", 4], ["√x", -2]] },
    3:{ fly:[["f1", 2], ["f4", 2], ["f3", .5], ["f2", .5]], shape:[["s2", 2], ["s1", .5], ["s3", 2], ["s4", .5], ["s1", 2], ["s3", .5]], eq:[["x²", 2], ["x²", .5], ["|x|", 2], ["√x", 3], ["2^x", 3], ["x²", -1], ["|x|", -1], ["6/x", 2]], find:[["s1", .5], ["s2", -1], ["x²", -2], ["s3", 2], ["√x", 2], ["|x|", .5], ["s4", -1]] },
    4:{ fly:[["f1", 2], ["f2", 2], ["f4", .5], ["f3", 2]], shape:[["s2", 2], ["s1", .5], ["s3", 2], ["s4", 2], ["s2", .5], ["s1", 2]], eq:[["x²", 2], ["x²", .5], ["|x|", 2], ["√x", 4], ["2^x", 2], ["|x|", .5], ["6/x", 2]], find:[["s2", .5], ["s3", 2], ["s4", 2], ["√x", 4], ["s1", .5], ["x²", .5]] }
  };
  const LEVK = { sweet:["fly"], mild:["shape"], med:["eq"], spicy:["find"], mix:["fly", "shape", "shape", "eq", "eq", "find"] };
  const LEV5 = { sweet:["four"], mild:["four", "words"], med:["four", "point", "words"], spicy:["four", "point"], mix:["four", "four", "point", "words"] };
  /* tab 5. four: a graph and four moves to match · point: one point, four moves · words: the move in words · two: two moves at once */
  const Q5 = {
    four:[ { g:"s1", l:"sweet", V:[{ c:2 }, { b:3 }, { k:2 }, { a:2 }] }, { g:"s2", l:"sweet", V:[{ c:3 }, { b:2 }, { k:2 }, { a:2 }] }, { g:"s4", l:"mild", V:[{ c:2 }, { c:-2 }, { b:3 }, { b:-3 }] }, { g:"s2", l:"mild", V:[{ c:-3 }, { b:-3 }, { b:3 }, { k:2 }] },
      { g:"s2", l:"med", V:[{ k:2 }, { k:.5 }, { a:2 }, { a:.5 }] }, { g:"s1", l:"med", V:[{ b:-3 }, { k:.5 }, { a:.5 }, { c:-2 }] }, { g:"s1", l:"spicy", V:[{ k:-1 }, { b:-2 }, { a:.5 }, { k:.5 }] }, { g:"s2", l:"spicy", V:[{ k:-1 }, { a:2 }, { b:-3 }, { c:-3 }], H:[{ k:-1 }, { a:-1 }, { b:-3 }, { a:2 }] }, { g:"s4", l:"spicy", V:[{ k:-1 }, { k:.5 }, { b:-2 }, { a:2 }], H:[{ k:-1 }, { a:-1 }, { b:-2 }, { b:2 }] } ],
    point:[ { p:[4, 6], l:"med", V:[{ c:2 }, { b:2 }, { k:2 }, { a:2 }] }, { p:[6, 4], l:"med", V:[{ b:-3 }, { k:.5 }, { c:-3 }, { a:2 }] }, { p:[-4, 2], l:"med", V:[{ a:.5 }, { c:-4 }, { b:3 }, { k:3 }] }, { p:[-4, 6], l:"spicy", V:[{ b:-1 }, { k:-1 }, { a:2 }, { c:-6 }] }, { p:[6, -2], l:"spicy", V:[{ k:-2 }, { a:.5 }, { b:-6 }, { c:3 }], H:[{ k:-2 }, { a:-1 }, { b:-6 }, { a:.5 }] } ],
    words:[ { g:"s2", l:"mild", V:[{ c:3 }, { b:-3 }, { c:-2 }, { b:2 }] }, { g:"s4", l:"mild", V:[{ b:2 }, { c:2 }, { b:-2 }, { k:2 }] }, { g:"s1", l:"med", V:[{ k:.5 }, { a:2 }, { b:-3 }, { k:-1 }] }, { g:"s2", l:"med", V:[{ a:.5 }, { k:2 }, { c:-3 }, { b:-2 }] } ],
    two:[ { g:"s1", V:{ b:2, c:3 } }, { g:"s2", V:{ k:2, c:1 } }, { g:"s4", V:{ b:-3, c:-1 } }, { g:"s1", V:{ k:-1, c:2 } }, { g:"s2", V:{ k:.5, b:3 } }, { g:"s3", V:{ k:2, c:-3 } } ]
  };
  let lastK = "";
  function makeQ(t, set){
    const L = set.lev; if(t < 5){ let K; do K = pick(LEVK[L] || LEVK.mix); while(L === "mix" && K === lastK && Math.random() < .8); lastK = K; const [g, n] = pick(QS[t][K]); return { tab:t, kind:K, g, n }; }
    if(set.hard && Math.random() < .5) return { tab:5, kind:"two", i:rnd(0, Q5.two.length - 1) };
    const K = pick(LEV5[L] || LEV5.mix), I = Q5[K].map((q, i) => i).filter(i => L === "mix" || Q5[K][i].l === L); return { tab:5, kind:K, i:pick(I.length ? I : [0]) };
  }
  const DEFQ = { 1:() => ({ tab:1, kind:"fly", g:"f1", n:2 }), 2:() => ({ tab:2, kind:"fly", g:"f1", n:3 }), 3:() => ({ tab:3, kind:"fly", g:"f1", n:2 }), 4:() => ({ tab:4, kind:"fly", g:"f1", n:2 }), 5:() => ({ tab:5, kind:"four", i:0 }) };
  /* a level chosen in the settings (or in a link) also chooses the first question */
  Object.keys(DEFQ).forEach(t => { const d = DEFQ[t]; DEFQ[t] = () => { const L = S.set.lev; if(L === "mix" || t < 5 && L === "sweet") return d(); if(t < 5){ const K = LEVK[L][0], [g, n] = QS[t][K][0]; return { tab:+t, kind:K, g, n }; } const i = Q5.four.findIndex(q => q.l === L); return { tab:5, kind:"four", i }; }; });
  const okQ = q => q ? { ok:true } : { ok:false, msg:"Try another question." };
  const qSig = q => JSON.stringify([q.tab, q.kind, q.g, q.n, q.i, q.pts, q.s]);
  const outcomeOf = () => ["MA5-FNC-P-01", "Path (Advanced): graph and compare y = f(x), y = f(x) + c, y = f(x − b), y = kf(x) and y = f(ax), and describe the transformations", true];

  /* ---------------- everything the steps and the pictures need ---------------- */
  const V1 = (m, n) => MV({ [m]:n }), OPP = { c:n => -n, b:n => -n, k:n => n < 0 ? 1 / n : 1 / n, a:n => 1 / n };
  /* the window: every place a point goes to in this question */
  function winV(g, Vs, o){ const P = [], put = (p, lim) => { if(isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) <= lim && Math.abs(p[1]) <= lim) P.push(p); }; g.pts.forEach(p => { put(p, 99); Vs.forEach(V => put(mvMap(V, p), g.t === "eq" ? 9.6 : 99)); }); return winOf(P, Object.assign({ pad:1.5, min:[9, 8] }, o || {})); }
  function derive(q){
    if(q.tab < 5){
      const m = mOf(q.tab), n = q.n, V = V1(m, n), g = q.kind === "own" ? ownG(q) : gOf(q.g), more = S.set.what, R = { m, n, V, g, kind:q.kind === "own" ? (g.t === "eq" ? "eq" : "shape") : q.kind };
      if(R.kind === "fly"){
        /* what the drones do next: B leaves early, flies half as high, the video in slow motion */
        R.X = !more ? null : m === "b" ? V1("b", -2) : m === "k" ? V1("k", 1 / n) : m === "a" ? V1("a", 1 / n) : null;
        /* the axes hold drone A and what drone B does on that step; they glide when B does something else */
        const H = Math.max(...[V, R.X, MV()].filter(Boolean).map(W => mvSet(W, g.R, 1).hi)), top = H * 1.12 + .9; R.winOf = W => { const D = mvSet(W, g.D, 0); return { x0:D.lo < 0 ? D.lo - .4 : 0, x1:Math.max(8, D.hi) + .7, y0:0, y1:top }; };
        R.tq = tqOf(R);
      } else {
        R.X = more && R.kind === "shape" ? V1(m, OPP[m](n)) : null; R.F = more && m === "k" && R.kind === "shape" && n !== -1 ? V1("k", -1) : S.set.hard && m === "a" && n !== -1 && (g.t !== "eq" || g.s !== "√x" && g.s !== "2^x") ? V1("a", -1) : null;
        const e = R.kind === "eq" && more && m === "a" && R.F ? [R.F] : []; R.win = winV(g, [V, R.X, R.F].concat(e).filter(Boolean));
        /* the point to ask about */
        R.p = pq(g, m, n);
      }
      return R;
    }
    const b = Q5[q.kind][q.i], H = S.set.hard && b.H, Vs = q.kind === "two" ? [MV(b.V)] : (H || b.V).map(MV);
    if(q.kind === "point"){ const P = [b.p, [0, 0]].concat(Vs.map(V => mvMap(V, b.p))); return { b, p:b.p, Vs, win:winOf(P, { pad:2, min:[10, 9] }) }; }
    const g = gOf(b.g), R = { b, g, Vs, win:winV(g, Vs.concat(q.kind === "two" && b.V.c && b.V.k ? [MV({ k:b.V.k, c:b.V.c * b.V.k })] : [])) }; if(q.kind === "two"){ R.V = Vs[0]; R.p = g.pts.find(p => p[0] && p[1]) || g.pts[0]; } if(q.kind === "four") R.win.y1 += 2.6; if(q.kind === "four") R.ord = shufBy(q, [0, 1, 2, 3], "four"); return R;
  }
  /* a point whose move shows: off the axis that would hide it */
  function pq(g, m, n){ if(g.t === "eq" && !g.own) return m === "c" || m === "b" ? g.key : g.pts.find(p => p[0] === g.far[0]); const P = g.pts, whole = p => { const r = mvMap(V1(m, n), p); return isInt(r[0] * 2) && isInt(r[1] * 2); }; return P.find(p => p[0] && p[1] && whole(p) && p[0] !== p[1]) || P.find(p => p[0] && p[1]) || P[0]; }
  /* the moment to look at: the answers to choose from must all be different */
  function tqOf(R){
    const { g, m, n } = R, f = g.f, d = a => new Set(a.map(v => r6(v))).size === a.length; let L = [];
    if(m === "c") L = [2, 6, 4, 3, 5].filter(t => f(t) > 0 && d([f(t) + n, f(t), n])); else if(m === "k") L = [2, 4, 6, 3, 5].filter(t => f(t) > 0 && d([n * f(t), f(t), n > 1 ? f(t) + n : 2 * f(t)]));
    else if(m === "b") L = [n + 2, n + 3, n + 1, n + 4, n + 5].filter(t => t <= 8 && t + n <= 8 && isInt(f(t - n)) && d([f(t - n), f(t), f(t + n)])); else L = (n > 1 ? [3, 1, 2, 3.5] : [4, 8, 6, 2]).filter(t => isInt(f(n * t) * 2) && d([f(n * t), f(t), n * f(t)]));
    return L.length ? L[0] : null;
  }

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
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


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


  /* ================= relate/steps.js: what a tool's steps, pictures and cards have in common (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js, bits.js and bars.js. The tool sets const REVEAL = [ids]: the questions whose answer moves in on the board.
       words      shufBy(q, choices, salt) mixes the choices, the same way each time for one question · verdict(id, words, ok) " You said …" for a held prediction · EQ an equation as HTML
       tables     cmpT(heads, rows, on) columns side by side · grows([[step, rows] …], f) a table in the record that gets longer · told(id) that question has been answered · doneS(id) that step has finished
       answers    rv(k, id) from 0 to 1 while the answer to a question moves in (ask.ms: how long that takes) · onVote, runStep (stage.js calls them)
       pictures   liveOn (the last step, Explore, and any step with hands:true: things on the board can be moved and the picture is drawn again each time) · lw how thick a graph is · plotAt(k, window, o) the room for a graph on step k · leftM room for the numbers up the side · curveS a curve
       cards      met(…) See also · stepr a number with − and + · gBtn the grapher's button */
  /* the choices keep their order for one question, and it is not always the right one first */
  function shufBy(q, a, salt){ let h = 7; for(const ch of qSig(q) + (salt || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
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


  /* ================= relate/curve.js: any graph on the plane, its ends, its shadows, and what a line meets (24 Dec 2026, Functions series) =================
     After stage.js, graph.js, bits.js, plane.js, steps.js and rule.js. A graph is a list of pieces { p:t → [x, y], a, b, ea, eb } (FP and YP in rule.js make them); fx:rule on a piece means its t is x. at:[x …] corners to keep sharp.
       colours    CT the graph · CI in (blue) · CO out (orange) · CP purple · CB a conflict (pink)
       room       boxNow(k) the box for step k as it glides · sideBy(b) two pictures side by side? (always on a phone, or they jump when a card comes or goes) · planeAt, planeNow, plane3 (two scales when the outputs are much bigger) · WO([x0, x1, y0, y1]) a window
       graphs     gpS(sp, key, F, pieces, o) draws them, with an arrowhead where a graph goes on and circles at its ends  o = { c, o, d how much is drawn, ends:false, go:false, dash } · runsOf what can be seen · dotsS · zigF a graph made of straight pieces, as a function
       lines      vertS a vertical line and what it meets · upS across to x, up to the graph, across to the height · backS the same, backwards
       marks      axC a number marked on an axis · endL the same, clear of the thick bar of a shadow and of anything in endNear(F, points) · shadS a shadow on one axis: the domain (0) or the range (1)
       by hand    crossD(strokes, x) where a vertical line meets what was drawn ("all" along a part that goes straight up) · firstBad(strokes) the first place it stops being a function, or null ================= */
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const CT = COL.tealD, CI = COL.start, CO = COL.step, CP = COL.times, CB = COL.unk;
  const bxMix = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  /* a box as it moves from the step before to this one */
  let LASTB = null;   /* while something is dragged the box stays as it was: on a phone the card below can grow a line, and the plane would slip under the finger */
  const boxNow = (k, f) => { const g = f || boxAt; if(G.e >= 1 || k === 0){ const id = qKey + "/" + k, my = !f && k === S.step; if(my && S.drag && LASTB && LASTB.id === id) return LASTB.b; const b = g(k); if(my) LASTB = { id, b }; return b; } return bxMix(g(k - 1), g(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7))); };
  const rcOf = b => { G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; };
  const lblS = (sp, key, x, y, t, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .92, c:COL.line, fix:true, z:3 }, o || {})));
  /* two pictures side by side, or one above the other? On a phone the room changes from step to step, so there it is always side by side */
  const sideBy = b => !G.wide || b.w > b.h * 1.05;
  /* =====================================================================
     GRAPHS: the pieces of a graph, its ends, and what a vertical line meets
     ===================================================================== */
  /* where a piece can be seen: runs of points in graph units, and whether each end is a real end or goes on */
  function runsOf(F, pc){
    let a = pc.a, b = pc.b, n = pc.ring ? 150 : 110; const lim = (lo, hi) => { a = Math.max(a, lo); b = Math.min(b, hi); };
    if(pc.fx) lim(F.x0, F.x1); else if(!pc.ring && pc.b - pc.a > 5) lim(F.y0, F.y1); if(b <= a) return [];
    const inW = p => isFinite(p[0]) && isFinite(p[1]) && p[1] >= F.y0 - 1e-9 && p[1] <= F.y1 + 1e-9 && p[0] >= F.x0 - 1e-9 && p[0] <= F.x1 + 1e-9, edge = (t0, t1) => { for(let i = 0; i < 24; i++){ const m = (t0 + t1) / 2; if(inW(pc.p(m))) t0 = m; else t1 = m; } return pc.p(t0); }, R = []; let cur = null, pt = null;
    /* a corner (pc.at) is always one of the points, so it stays sharp */
    const Ts = pc.at && pc.at.some(x => x > a && x < b) ? [...Array(n + 1).keys()].map(i => lerp(a, b, i / n)).concat(pc.at.filter(x => x > a && x < b)).sort((p, q) => p - q) : null; if(Ts) n = Ts.length - 1;
    for(let i = 0; i <= n; i++){ const t = Ts ? Ts[i] : lerp(a, b, i / n), p = pc.p(t); if(inW(p)){ if(!cur){ cur = { P:[], s:i === 0 && a === pc.a, e:false }; R.push(cur); if(pt != null) cur.P.push(edge(t, pt)); } cur.P.push(p); if(i === n) cur.e = b === pc.b; } else if(cur){ cur.P.push(edge(pt, t)); cur = null; } pt = t; }
    return R.filter(r => r.P.length > 1);
  }
  const headA = (P, Q, c, s) => { const d = unit2(P, Q), n = [-d[1], d[0]]; return `<path d="M${f1(Q[0])} ${f1(Q[1])}L${f1(Q[0] - d[0] * s + n[0] * s * .5)} ${f1(Q[1] - d[1] * s + n[1] * s * .5)}L${f1(Q[0] - d[0] * s - n[0] * s * .5)} ${f1(Q[1] - d[1] * s - n[1] * s * .5)}Z" fill="${c}"/>`; };
  /* the graph: o = { c, o, d how much of it is drawn, ends:false, go:false no arrows where it goes on, dash } */
  function gpS(sp, key, F, pcs, o){
    o = o || {}; const u = G.u, c = o.c || CT, op = o.o == null ? 1 : o.o, d = o.d == null ? 1 : o.d, sw = o.sw || lw() * 1.08, R = pcs.flatMap((pc, i) => runsOf(F, pc).map((r, j) => Object.assign(r, { pc, k:`${key}${i}_${j}` }))), tot = R.reduce((s, r) => s + r.P.length, 0); let used = 0, h = "";
    R.forEach(r => { const m = clamp(d * tot - used, 0, r.P.length); used += r.P.length; if(m < 2) return; const P = r.P.slice(0, Math.ceil(m)).map(p => F.P(p)); sp.push(plS(r.k, P, c, { sw, o:op, z:2, dash:o.dash, soft:o.soft, fi:d < 1 ? [0, .01] : null })); if(o.go !== false && !r.pc.ring){ const s = u * .62; if(!r.s && P.length > 2) h += headA(P[Math.min(2, P.length - 1)], P[0], c, s); if(!r.e && m >= r.P.length - .5 && P.length > 2) h += headA(P[P.length - 3], P[P.length - 1], c, s); } });
    if(h) sp.push(rawS(key + "go", h, { z:2, o:op }));
    if(o.ends !== false && d >= 1) pcs.forEach((pc, i) => [["a", pc.a, pc.ea], ["b", pc.b, pc.eb]].forEach(([w, t, m]) => { if(m) endS(sp, key + i + w, F, pc.p(t), m, c, op); }));
  }
  const endS = (sp, key, F, p, m, c, op) => { if(p[0] < F.x0 || p[0] > F.x1 || p[1] < F.y0 || p[1] > F.y1) return; sp.push(dotS(key, F.P(p), c, G.u * .38, { z:3, o:op == null ? 1 : op, fill:m === "o" ? "#fff" : c })); };
  const dotsS = (sp, key, F, D, c, o) => D.forEach((p, i) => sp.push(dotS(key + i, F.P(p), c || CT, G.u * .42, { z:3, o:(o && o.o != null ? o.o : 1) * (o && o.d != null ? seg(o.d, i / D.length * .8, i / D.length * .8 + .2) : 1) })));
  const planeAt = (b, w) => Object.assign(planeF(b, w), { pl:true });
  /* the plane for step k: its box glides when the room changes */
  function planeNow(k, W){ const F = planeAt(boxNow(k), W); G.rc = { x0:F.x, x1:F.R, y0:F.y, y1:F.B }; return F; }
  const WO = a => ({ x0:a[0], x1:a[1], y0:a[2], y1:a[3] });
  /* one unit the same both ways if that fits; if the outputs are much bigger, the two axes have different scales */
  function plane3(b, W){ const rt = ((W.y1 - W.y0) / b.h) / ((W.x1 - W.x0) / b.w); const F = rt > 1.75 || rt < .4 ? Object.assign(plotF(b, W), { s:1, uq:true }) : planeF(b, W); return Object.assign(F, { pl:true }); }
  const tidyV = a => a.every(v => isInt(r6(v * 8)) || FRX.some(z => Math.abs(z[0] - (Math.abs(v) % 1)) < 1e-6));
  /* a vertical line and what it meets. ys: heights, "all" or [] */
  function vertS(sp, F, x, ys, o){
    o = o || {}; const u = G.u, X = F.X(x), t = o.t == null ? 1 : o.t, n = ys === "all" ? 9 : ys.length, bad = n > 1, c = bad ? CB : n ? CP : COL.soft, op = o.o == null ? 1 : o.o, ay = axAt(F).ay;
    if(n === 9){ sp.push(lnS("vl", [X, lerp(ay, F.B, t)], [X, lerp(ay, F.y, t)], CB, { sw:Math.max(7, u * .5), z:1, o:.35 * op, own:true })); }
    else sp.push(lnS("vl", [X, lerp(ay, F.B - 2, t)], [X, lerp(ay, F.y + 2, t)], c, { sw:Math.max(2.6, u * .16), z:2, o:op }));
    if(n < 9) ys.forEach((y, i) => { if(y < F.y0 || y > F.y1) return; const oo = op * seg(t, .6, 1); if(o.names) ptS(sp, "c" + i, F, [x, y], { h:PTn([r6(x), r6(y)]), c:bad ? CB : COL.ans, o:oo, off:[x >= (F.x0 + F.x1) / 2 ? -1 : 1, y >= 0 ? -1 : 1], z:4, r:u * .4 }); else sp.push(dotS("c" + i, F.P([x, y]), bad ? CB : COL.ans, u * .4, { o:oo, z:4 })); });
    if(o.chip !== false) chipS(sp, "cx", F, 0, r6(x), nv(Math.round(x * 100) / 100), COL.start, { s:{ o:op } });
    if(o.count){ const w = n === 9 ? "too many to count" : n === 0 ? "no points" : n === 1 ? "1 point" : `${n} points`, fs = u * .98, W = txW(w, fs, "ui"), side = X + W + u * 1.4 < F.R ? 1 : -1, xc = X + side * (u * .6 + W / 2), low = Math.abs(xc - axAt(F).ax - u * .62) < W / 2 + u * .75; sp.push(txS("vc", xc, F.y + u * (low ? 2.45 : 1.25), w, { cls:"ui", fs, c:"#fff", bg:bad ? CB : n ? COL.ans : COL.muted, fix:true, own:true, cnt:true, z:4, o:op * o.count })); }
  }
  /* where the axes are, and something marked on one of them */
  const axP = F => F.pl ? axAt(F) : { ax:F.x, ay:F.B, fs:G.u * .82 };
  function axC(sp, key, F, i, v, t, c, o){
    if(F.pl){ chipS(sp, key, F, i, v, t, c, o); return; } const u = G.u, f = u * .9, w = txW(t, f); o = o || {};
    sp.push(txS(key, i ? F.x - u * .72 - w / 2 : F.X(v), i ? F.Y(v) + f * .35 : F.B + f * 1.28, t, Object.assign({ fs:f, c:"#fff", bg:c, own:true, fix:true, z:4 }, o.s || {})));
  }
  /* the end of a graph or a handle: a number keeps off it */
  const endNear = (F, P) => { const u = G.u, used = F.used || (F.used = {}); P.forEach((p, j) => { if(p && isFinite(p[1])){ const Q = F.P(p), r = u * .42; used["end" + j] = { x0:Q[0] - r, x1:Q[0] + r, y0:Q[1] - r, y1:Q[1] + r }; } }); };
  /* a number at the end of a shadow: like chipS, but clear of the thick bar and its circle */
  function endL(sp, key, F, i, v, c, op){
    if(!F.pl){ axC(sp, key, F, i, v, nv(v), c, { s:{ o:op } }); return; }
    const u = G.u, a = axP(F), f = a.fs * 1.06, t = nv(v), w = txW(t, f), P = i ? F.Y(v) : F.X(v), near = Math.abs(P - (i ? a.ay : a.ax)) < u * .9, X = i ? a.ax - u * .84 - w / 2 : P, Y = i ? P + f * .35 : a.ay + u * .62 + f, st = i ? u * 1.05 : w / 2 + u * .5, used = F.used || (F.used = {}), bx = p => ({ x0:p.x - w / 2 - f * .3, x1:p.x + w / 2 + f * .3, y0:p.y - f * .95, y1:p.y + f * .3 });
    const at = (near ? (i ? [-1, 1, -2] : [1, -1, 2]) : [0, 1, -1, 2]).map(z => ({ x:i ? X : X + z * st, y:i ? Y + z * st : Y })), alt = i ? { x:2 * a.ax - X, y:Y } : { x:X, y:a.ay - u * .72 }, _ = at.splice(1, 0, alt), p = at.find(q => !Object.keys(used).some(k => k !== key && hitB(used[k], bx(q)))) || at[0]; used[key] = bx(p);
    sp.push(txS(key, p.x, p.y, t, { fs:f, c:"#fff", bg:c, own:true, fix:true, z:4, o:op }));
  }
  /* across to x, up (or down) to the graph, then across to the height */
  function upS(sp, F, x, y, z, key, o){
    const u = G.u, X = F.X(x), Y = F.Y(y), a = axP(F), t1 = clamp(z / .5, 0, 1), t2 = clamp((z - .5) / .4, 0, 1), sw = Math.max(2.2, u * .14); o = o || {};
    if(Math.abs(Y - a.ay) > 2) sp.push(lnS(key + "u", [X, a.ay], [X, lerp(a.ay, Y, t1)], CI, { sw, dash:"7 5", z:2, fi:[0, .01] })); if(t2 > 0 && Math.abs(X - a.ax) > 2) sp.push(lnS(key + "l", [X, Y], [lerp(X, a.ax, t2), Y], CO, { sw, dash:"7 5", z:2, fi:[0, .01] }));
    if(t1 >= 1) sp.push(dotS(key + "d", [X, Y], COL.ans, u * .44, { z:4 })); if(F.pl) endNear(F, [[x, y]].concat(F.pts || [])); if(!o.nox){ if(F.pl) endL(sp, key + "x", F, 0, x, CI, 1); else axC(sp, key + "x", F, 0, x, nv(x), CI); } if(t2 >= 1 || z >= .9){ if(F.pl) endL(sp, key + "y", F, 1, y, CO, 1); else axC(sp, key + "y", F, 1, y, o.yt || nv(y), CO); }
  }
  function backS(sp, F, y, X, z, yt){
    const u = G.u, a = axP(F), sw = Math.max(2.2, u * .14); axC(sp, "by", F, 1, y, yt || nv(y), CO); if(z <= 0) return; const xs = X.map(x => F.X(x)), lo = Math.min(...xs, a.ax), hi = Math.max(...xs, a.ax), t1 = clamp(z / .5, 0, 1), t2 = clamp((z - .5) / .4, 0, 1);
    if(hi > a.ax + 2) sp.push(lnS("bl", [a.ax, F.Y(y)], [lerp(a.ax, hi, t1), F.Y(y)], CO, { sw, dash:"7 5", z:2 })); if(lo < a.ax - 2) sp.push(lnS("bm", [a.ax, F.Y(y)], [lerp(a.ax, lo, t1), F.Y(y)], CO, { sw, dash:"7 5", z:2 }));
    X.forEach((x, i) => { if(t1 >= 1) sp.push(dotS("bd" + i, [xs[i], F.Y(y)], COL.ans, u * .44, { z:4 })); if(t2 > 0 && Math.abs(F.Y(y) - a.ay) > 2) sp.push(lnS("bu" + i, [xs[i], F.Y(y)], [xs[i], lerp(F.Y(y), a.ay, t2)], CI, { sw, dash:"7 5", z:2 })); if(t2 >= 1) axC(sp, "bx" + i, F, 0, x, nv(x), CI); });
  }
  /* the shadow on one axis: i = 0 across (blue), 1 up (orange). P: points of the graph for the light to pass through · t from 0 to 1 · o.lab words at the ends */
  function shadS(sp, key, F, i, V, P, t, o){
    if(t <= 0) return; o = o || {}; const u = G.u, c = i ? CO : CI, a = axP(F), op = o.o == null ? 1 : o.o, lo = i ? F.y0 : F.x0, hi = i ? F.y1 : F.x1, at = v => i ? [a.ax, F.Y(v)] : [F.X(v), a.ay], th = Math.max(6, u * .42), R = [];
    /* the light: from each point of the graph straight to the axis */
    const Q = P.slice().sort((p, q) => p[i] - q[i]), n = Q.length; let ray = "", bar = "";
    Q.forEach((p, j) => { const z = seg(t, j / n * .55, j / n * .55 + .3); if(z <= 0) return; const A = F.P(p), B = at(p[i]), E = lerp2(A, B, z); ray += `M${f1(A[0])} ${f1(A[1])}L${f1(E[0])} ${f1(E[1])}`; });
    if(ray) sp.push(rawS(key + "r", `<path d="${ray}" stroke="${c}" stroke-width="${o.pts ? 2.2 : 1.6}" fill="none" stroke-dasharray="${o.pts ? "6 5" : "none"}"/>`, { z:1, o:op * (o.pts ? .55 : lerp(.42, .16, seg(t, .85, 1))), fi:[0, .01] }));
    const g = seg(t, .22, .92), mark = (v, m, z, big) => { if(z <= 0) return; const p = at(v); R.push(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * (big ? .5 : .36))}" fill="${m ? c : "#fff"}" stroke="${m ? "#fff" : c}" stroke-width="${m ? 1.8 : 2.8}"/>`); };
    if(V.set){ V.set.forEach((v, j) => mark(v, true, seg(t, .3 + j / V.set.length * .4, .5 + j / V.set.length * .4) > .5 ? 1 : 0, !F.pl)); }
    else { const L = V.parts || [V.not != null ? ALL : V], A = Math.max(lo, L[0].lo), B = Math.min(hi, L[L.length - 1].hi), M = lerp(A, B, g); L.forEach(I => { const p = Math.max(lo, I.lo), q = Math.min(hi, I.hi, M); if(q <= p) return; const X = at(p), Y = at(q); bar += `<path d="M${f1(X[0])} ${f1(X[1])}L${f1(Y[0])} ${f1(Y[1])}" stroke="${c}" stroke-width="${f1(th)}" stroke-opacity=".62" fill="none"/>`; const s = u * .8, dir = i ? [0, -1] : [1, 0], hd = (T, d) => `<path d="M${f1(T[0] + d * dir[0] * s * .5)} ${f1(T[1] + d * dir[1] * s * .5)}l${f1(-d * dir[0] * s - dir[1] * s * .55)} ${f1(-d * dir[1] * s - dir[0] * s * .55)}l${f1(dir[1] * s * 1.1)} ${f1(dir[0] * s * 1.1)}z" fill="${c}"/>`; if(I.lo < lo - 1e-9) bar += hd(at(lo + u * .55 / (i ? F.sy : F.sx)), -1); if(I.hi > hi + 1e-9 && g >= 1) bar += hd(at(hi - u * .55 / (i ? F.sy : F.sx)), 1); if(I.lo >= lo - 1e-9) mark(I.lo, I.lc, 1); if(I.hi <= hi + 1e-9 && g >= 1) mark(I.hi, I.hc, 1); }); if(V.not != null && g > .5) mark(V.not, false, 1); }
    sp.push(rawS(key, bar + R.join(""), { z:2, o:op, fi:[0, .01] }));
    if(o.lab){ const E = V.set ? V.set : (V.parts || [V]).flatMap(I => I.not != null ? [I.not] : [I.lo, I.hi]).filter((v, j, a) => isFinite(v) && v >= lo && v <= hi && a.indexOf(v) === j); E.forEach((v, j) => endL(sp, key + "l" + j, F, i, v, c, op * o.lab)); }
  }
  /* =====================================================================
     TAB 4: a graph and its shadows
     ===================================================================== */
  const zigF = z => x => { for(let i = 1; i < z.length; i++) if(x <= z[i][0] + 1e-9) return lerp(z[i - 1][1], z[i][1], clamp((x - z[i - 1][0]) / (z[i][0] - z[i - 1][0]), 0, 1)); return z[z.length - 1][1]; };
  /* freehand: the parts that go (nearly) straight up */
  const WALL = new WeakMap();
  function wallsOf(s){
    let r = WALL.get(s); if(r && r.n === s.length) return r.w; const w = []; let i = 0;
    while(i < s.length - 1){ let lo = s[i][0], hi = lo, best = -1; for(let j = i + 1; j < s.length; j++){ lo = Math.min(lo, s[j][0]); hi = Math.max(hi, s[j][0]); const dy = Math.abs(s[j][1] - s[i][1]); if(hi - lo > .9) break; if(dy >= 1.1 && hi - lo <= Math.max(.06, dy * .085)) best = j; } if(best > 0){ const Q = s.slice(i, best + 1); w.push({ x:Q.reduce((t, p) => t + p[0], 0) / Q.length, y0:Math.min(...Q.map(p => p[1])), y1:Math.max(...Q.map(p => p[1])) }); i = best; } else i++; }
    WALL.set(s, { n:s.length, w }); return w;
  }
  /* where a vertical line meets what was drawn: heights, or "all" along a part that goes straight up. Two places count as two only when they are far enough apart to see */
  function crossD(st, x){ if(st.some(s => wallsOf(s).some(w => Math.abs(w.x - x) < .13))) return "all"; const Y = []; st.forEach(s => { for(let i = 1; i < s.length; i++){ const [x0, y0] = s[i - 1], [x1, y1] = s[i], lo = Math.min(x0, x1), hi = Math.max(x0, x1); if(x < lo - 1e-9 || x > hi + 1e-9) continue; if(hi - lo < 1e-6){ Y.push(y0, y1); continue; } Y.push(lerp(y0, y1, (x - x0) / (x1 - x0))); } }); Y.sort((a, b) => b - a); const R = []; Y.forEach(y => { if(!R.length || R[R.length - 1] - y > .38) R.push(y); }); return R; }
  /* the first place where it stops being a function: a part that goes straight up, or a stretch where the line meets it twice */
  function firstBad(st){ const X = st.flat().map(p => p[0]); if(!X.length) return null; const w = st.flatMap(wallsOf)[0]; if(w) return r6(w.x); const a = Math.min(...X), b = Math.max(...X); let run = null, best = null; for(let i = 0; i <= 500; i++){ const x = lerp(a, b, i / 500), n = crossD(st, x).length; if(n > 1){ if(run == null) run = x; if(!best || x - run > best[1] - best[0]) best = [run, x]; } else run = null; } return best && best[1] - best[0] > .16 ? r6((best[0] + best[1]) / 2) : null; }


  /* ================= relate/graphmove.js: y = f(x) and its moves, y = kf(a(x − b)) + c, for any graph (24 Dec 2026, Functions series) =================
     (Not relate/moves.js, which is for points and shapes.)
     After rule.js and curve.js. A graph is a list of pieces that have fx (FP in rule.js makes them; zigP and drawnP here make them from corners or from a line drawn by hand).
       a move     MV({ c, b, k, a }) what is left out does nothing: c up · b right · k each height times k · a each x divided by a. MV({ b:-3 }) is y = f(x + 3)
                  mvIs(V, W) the same move? · mvName(V) "c" | "b" | "k" | "a" | "" (none) | "+" (more than one)
                  mvMap(V, p) where a point goes · mvFrom(V, q) where it came from · mvBack(V, x) the x to look back to: a(x − b) · mvFn(V, f) the new function
                  mvMix(V, W, t) part of the way from one move to another: use it to glide · mvPcs(pieces, V) the moved pieces, for gpS · mvSet(V, set, i) the domain (0) or the range (1) after the move
       graphs     zigP([[x, y] …]) pieces from corners · drawnP(strokes) from lines drawn by hand (test them with firstBad first) → { pcs, pts the ends and the turns }
       writing    mvH(V, o) "f(x − 3) + 2" as HTML, the number inside in blue and the one outside in orange · mvT(V, o) the same as a label · o.f another letter
                  mvRH(rule, V) the new rule as HTML, (x − 3)² + 2, brackets only where they are needed · mvRB(rule, V, size, o) the same drawn on the board (exB)
                  mvWord(V) "up 2", "left 3", "each height × 2", "each x ÷ 2" · mvDoes(V) the same as a sentence about the graph · mvEqual(f, V, W, from, to) do two moves give the same graph?
       pictures   mvArrS(sp, key, F, points, V, t, o) an arrow from each point to its new place: orange up or down, blue across; a ring where a point stays still
                  mvLabS(sp, key, F, pieces, words, colour, o) a name beside a graph, clear of the other one · miniM({ win, old, now }) a small plane to choose from ================= */
  const MV = o => Object.assign({ c:0, b:0, k:1, a:1 }, o || {}), mvKey = V => [r6(V.c), r6(V.b), r6(V.k), r6(V.a)].join(), mvIs = (V, W) => mvKey(V) === mvKey(W);
  const mvName = V => { const n = (V.c ? "c" : "") + (V.b ? "b" : "") + (V.k !== 1 ? "k" : "") + (V.a !== 1 ? "a" : ""); return n.length > 1 ? "+" : n; };
  const z0 = v => { const r = r6(v); return r === 0 ? 0 : r; };
  const mvMap = (V, p) => [z0(p[0] / V.a + V.b), z0(V.k * p[1] + V.c)], mvFrom = (V, q) => [z0(V.a * (q[0] - V.b)), z0((q[1] - V.c) / V.k)], mvBack = (V, x) => z0(V.a * (x - V.b)), mvFn = (V, f) => x => V.k * f(V.a * (x - V.b)) + V.c;
  /* part of the way: the width (1 ÷ a) changes evenly, so every point travels at a steady speed */
  const mvMix = (V, W, t) => { if(t <= 0) return V; if(t >= 1) return W; let s = lerp(1 / V.a, 1 / W.a, t); if(Math.abs(s) < 2e-3) s = s < 0 ? -2e-3 : 2e-3; let k = lerp(V.k, W.k, t); return { c:lerp(V.c, W.c, t), b:lerp(V.b, W.b, t), k, a:1 / s }; };
  function mvPcs(pcs, V){
    if(mvIs(V, MV())) return pcs; const s = 1 / V.a, flip = s < 0;
    return pcs.map(pc => { const g = x => V.k * pc.fx(clamp(V.a * (x - V.b), pc.a, pc.b)) + V.c, A = pc.a * s + V.b, B = pc.b * s + V.b; return { p:x => [x, g(x)], fx:g, a:flip ? B : A, b:flip ? A : B, ea:flip ? pc.eb : pc.ea, eb:flip ? pc.ea : pc.eb, at:pc.at && pc.at.map(x => x * s + V.b).sort((p, q) => p - q) }; });
  }
  function mvSet(V, S0, i){
    const m = i ? V.k : 1 / V.a, d = i ? V.c : V.b, T = v => Math.abs(v) === INF ? v * Math.sign(m) : z0(m * v + d); if(S0.set) return SETV(S0.set.map(T)); if(S0.not != null) return NOT(T(S0.not));
    return m > 0 ? IV(T(S0.lo), T(S0.hi), S0.lc, S0.hc) : IV(T(S0.hi), T(S0.lo), S0.hc, S0.lc);
  }
  /* graphs made of straight pieces, or drawn by hand */
  const zigP = z => { const f = zigF(z); return [{ p:x => [x, f(x)], fx:f, a:z[0][0], b:z[z.length - 1][0], ea:"c", eb:"c", at:z.map(p => p[0]) }]; };
  function drawnP(st){
    const L = st.map(s => { const P = (s[0][0] <= s[s.length - 1][0] ? s : s.slice().reverse()).map(p => p.slice()), Q = []; P.forEach(p => { if(!Q.length || p[0] > Q[Q.length - 1][0] + .04) Q.push(p); }); return Q; }).filter(q => q.length > 1).sort((p, q) => p[0][0] - q[0][0]);
    /* one line drawn after another that starts where the last one stopped (or goes over a bit of it) carries on from it */
    const R = []; L.forEach(q => { const r = R[R.length - 1]; if(r){ const e = r[r.length - 1]; q = q.filter(p => p[0] > e[0] + .04); if(q.length < 1) return; if(dist(q[0], e) < .8){ r.push(...q); return; } } if(q.length > 1) R.push(q); });
    const pts = []; R.forEach(q => { const n = q.length, E = [0], tol = .35; let dir = 0, ext = 0; for(let i = 1; i < n; i++){ if(dir >= 0 && q[i][1] > q[ext][1] || dir <= 0 && q[i][1] < q[ext][1]){ if(!dir && Math.abs(q[i][1] - q[0][1]) > tol) dir = Math.sign(q[i][1] - q[0][1]); if(dir) ext = i; } else if(dir && Math.abs(q[i][1] - q[ext][1]) > tol){ E.push(ext); dir = -dir; ext = i; } } E.push(n - 1); E.forEach(i => { if(!pts.some(p => dist(p, q[i]) < .7)) pts.push(q[i]); }); });
    return { pcs:R.map(q => { const f = zigF(q); return { p:x => [x, f(x)], fx:f, a:q[0][0], b:q[q.length - 1][0], ea:"c", eb:"c", at:q.map(p => p[0]) }; }), pts:pts.slice(0, 7) };
  }

  /* ---------------- how it is written ---------------- */
  const mvBuild = (V, W) => {
    const { c, b, k, a } = V, sb = b ? ` ${b > 0 ? MINUS : "+"} ${nv(Math.abs(b))}` : "", sa = a === 1 ? "" : a === -1 ? MINUS : nv(a), sk = k === 1 ? "" : k === -1 ? MINUS : nv(k), X = W.x, inn = a === 1 ? X + (sb && W.i(sb)) : W.i(sa) + (sb ? `(${X}${W.i(sb)})` : X);
    return W.eq((sk && W.o(sk)) + W.f + "(" + inn + ")" + (c ? W.o(` ${c > 0 ? "+" : MINUS} ${nv(Math.abs(c))}`) : ""));
  };
  const mvH = (V, o) => mvBuild(V, { x:x_, f:LV((o && o.f) || "f"), i:t => `<b class="cStart">${t}</b>`, o:t => `<b class="cStep">${t}</b>`, eq:EQ0 }), mvT = (V, o) => mvBuild(V, { x:"~x~", f:`~${(o && o.f) || "f"}~`, i:t => `[b]${t}[/]`, o:t => `[o]${t}[/]`, eq:t => t });
  /* what goes in the place of x: x − 3, 2x, ½x, −x, 2(x − 3) */
  const mvIn = (V, X, W) => { const { b, a } = V, sb = b ? ` ${b > 0 ? MINUS : "+"} ${nv(Math.abs(b))}` : "", sa = a === 1 ? "" : a === -1 ? MINUS : nv(a); return !sa && !sb ? null : a === 1 ? X + W(sb) : W(sa) + (sb ? `(${X}${W(sb)})` : X); };
  const sum_ = a => ["+", "-", "neg"].includes(a[0]), dig_ = a => a[0] === "n" || (a[0] === "*" || a[0] === "^") && dig_(a[1]) || a[0] === "/";
  function mvRH(r, V, o){
    const W = t => o && o.plain ? t : `<b class="cStart">${t}</b>`, WO_ = t => o && o.plain ? t : `<b class="cStep">${t}</b>`, sx = mvIn(V, "~x~", W), h = exH(r.a, sx ? { sx } : {}), k = V.k, m = k !== 1 && sum_(r.a);
    return EQ0((k === 1 ? "" : WO_(k === -1 ? MINUS : nv(k) + (dig_(r.a) ? " × " : ""))) + (m ? `(${h})` : h) + (V.c ? WO_(` ${V.c > 0 ? "+" : MINUS} ${nv(Math.abs(V.c))}`) : ""));
  }
  function mvRB(r, V, fs, o){
    const sx = mvIn(V, "~x~", t => `[b]${t}[/]`), k = V.k, m = k !== 1 && sum_(r.a), L = []; if(o && o.pre) L.push(["txt", o.pre]); if(k !== 1) L.push(["txt", `[o]${k === -1 ? MINUS : nv(k) + (dig_(r.a) ? " × " : "")}[/]`]); if(m) L.push(["txt", "("]); L.push(r.a); if(m) L.push(["txt", ")"]); if(V.c) L.push(["txt", `[o] ${V.c > 0 ? "+" : MINUS} ${nv(Math.abs(V.c))}[/]`]);
    return exB(["row", L], fs, Object.assign({}, o, sx ? { sx } : {}));
  }
  const mvWord = V => [V.k !== 1 && (V.k === -1 ? "flipped over the x-axis" : `each height × ${nb(V.k)}`), V.a !== 1 && (V.a === -1 ? "flipped over the y-axis" : Math.abs(V.a) < 1 ? `each x × ${nb(r6(1 / V.a))}` : `each x ÷ ${nb(V.a)}`), V.b && `${V.b > 0 ? "right" : "left"} ${nv(Math.abs(V.b))}`, V.c && `${V.c > 0 ? "up" : "down"} ${nv(Math.abs(V.c))}`].filter(Boolean).join(", ") || "no move";
  const TIMES_ = { 2:"twice", 3:"three times", 4:"four times", .5:"half", .25:"a quarter" };
  const mvDoes = V => { const n = mvName(V), k = V.k, a = V.a; return n === "" ? "Every point stays where it is." : n === "c" ? `Every point goes ${V.c > 0 ? "up" : "down"} ${nv(Math.abs(V.c))}.` : n === "b" ? `Every point goes ${V.b > 0 ? "right" : "left"} ${nv(Math.abs(V.b))}.` : n === "k" ? (k === -1 ? "Every height changes sign: the graph flips over the x-axis." : k < 0 ? `Every height is multiplied by ${nv(k)}: it flips over the x-axis as well.` : TIMES_[k] ? `Every point is ${TIMES_[k]} as far from the x-axis.` : `Every height is multiplied by ${nv(k)}.`) : n === "a" ? (a === -1 ? "Every x changes sign: the graph flips over the y-axis." : a < 0 ? `Every x is divided by ${nv(a)}: it flips over the y-axis as well.` : TIMES_[r6(1 / a)] ? `Every point is ${TIMES_[r6(1 / a)]} as far from the y-axis.` : a === 3 ? "Every point is a third as far from the y-axis." : `Every x is divided by ${nv(a)}.`) : cap(mvWord(V)) + "."; };
  const mvEqual = (f, V, W, lo, hi) => { const g = mvFn(V, f), h = mvFn(W, f); let n = 0; for(let i = 0; i <= 80; i++){ const x = lerp(lo == null ? -7.13 : lo, hi == null ? 7.31 : hi, i / 80), p = g(x), q = h(x); if(isFinite(p) !== isFinite(q)) return false; if(isFinite(p)){ n++; if(Math.abs(p - q) > 1e-6) return false; } } return n > 3; };

  /* ---------------- pictures ---------------- */
  /* o = { o, lab:"+ 2" words beside the longest arrow, r room left at each end } */
  function mvArrS(sp, key, F, P, V, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, r = o.r == null ? u * .5 : o.r, inn = q => q[0] > F.x - 2 && q[0] < F.R + 2 && q[1] > F.y - 2 && q[1] < F.B + 2;
    P.forEach((p, i) => {
      const n = P.length, z = o.together ? t : seg(t, i / n * .5, i / n * .5 + .5), q = mvMap(V, p), A = F.P(p), B = F.P(q), C = [B[0], A[1]]; if(z <= 0 || !inn(A)) return;
      if(dist(A, B) < 1){ if(o.still !== false) sp.push(rawS(key + i, `<circle cx="${f1(A[0])}" cy="${f1(A[1])}" r="${f1(u * .82)}" fill="none" stroke="${COL.ans}" stroke-width="2.6" stroke-dasharray="5 4"/>`, { z:3, o:op * z })); return; }
      const legs = [[A, C, CI], [C, B, CO]].filter(l => dist(l[0], l[1]) > 1); legs.forEach(([a, b, c], j) => {
        const zz = seg(z, j / legs.length, (j + 1) / legs.length); if(zz <= 0) return; let E = lerp2(a, b, zz); const L = dist(a, b), d = unit2(a, b), g0 = j ? 0 : Math.min(r, L * .3), g1 = j < legs.length - 1 ? 0 : Math.min(r, L * .3); E = [clamp(E[0], F.x + 3, F.R - 3), clamp(E[1], F.y + 3, F.B - 3)];
        const a0 = [a[0] + d[0] * g0, a[1] + d[1] * g0], e0 = [E[0] - d[0] * g1 * zz, E[1] - d[1] * g1 * zz]; if(dist(a, E) > g0 + 3) sp.push(linS(key + i + "_" + j, a0, e0, c, { sw:Math.max(2.6, u * .18), z:3, o:op, own:true }));
        if(o.lab && i === (o.li || 0) && j === legs.length - 1){ const m = lerp2(a, b, .5), up = Math.abs(d[1]) > .5, w = txW(o.lab, u * 1.02), at = up ? [[u * .5 + w / 2, u * .35], [-u * .5 - w / 2, u * .35]] : [[0, -u * .55], [0, u * 1.25]]; sp.push(txS(key + "lab", m[0] + at[0][0], m[1] + at[0][1], o.lab, { fs:u * 1.02, c, o:op * seg(z, .6, 1), z:4, pri:6, alts:[{ x:m[0] + at[1][0], y:m[1] + at[1][1], pen:1 }].concat(up ? [.2, .8, -.35, 1.35].flatMap(z => [0, 1].map(j2 => { const e = lerp2(a, b, z); return { x:e[0] + at[j2][0], y:e[1] + at[j2][1], pen:3 }; })) : []) })); }
      });
    });
  }
  /* beside a graph: places near its ends and along it, the first one that is clear. o = { o, on: other pieces to keep off, pts: points whose own names need room } */
  function mvLabS(sp, key, F, pcs, words, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.08, w = txW(words, fs, o.cls), R = pcs.flatMap(pc => runsOf(F, pc)).map(r => r.P.map(p => F.P(p))), O2 = (o.on || []).flatMap(pc => runsOf(F, pc)).flatMap(r => r.P.map(p => F.P(p))), C = [], own = R.flat(), K = (o.pts || []).map(p => F.P(p)); if(!own.length) return;
    const cost = (x, y) => { const b = { x0:x - w / 2 - u * .4, x1:x + w / 2 + u * .4, y0:y - fs * .95, y1:y + fs * .35 }; let s = 0; K.forEach(p => { const dx = Math.max(b.x0 - p[0], 0, p[0] - b.x1), dy = Math.max(b.y0 - p[1], 0, p[1] - b.y1); if(Math.hypot(dx, dy) < u * .9) s += 13; }); if(b.x0 < F.x + 3 || b.x1 > F.R - 3 || b.y0 < F.y + 3 || b.y1 > F.B - 3) s += 400; const ax = axAt(F); if(F.pl && (b.y0 < ax.ay && b.y1 > ax.ay || b.x0 < ax.ax && b.x1 > ax.ax)) s += 22; const hit = p => p[0] > b.x0 && p[0] < b.x1 && p[1] > b.y0 && p[1] < b.y1; if(own.some(hit)) s += 90; if(O2.some(hit)) s += 80; const cx = clamp(x, F.x, F.R), cy = y - fs * .3; let d1 = 1e9, d2 = 1e9; own.forEach(p => { d1 = Math.min(d1, Math.hypot(p[0] - cx, p[1] - cy)); }); O2.forEach(p => { d2 = Math.min(d2, Math.hypot(p[0] - cx, p[1] - cy)); }); if(d2 < d1) s += 30; else s += clamp(14 - (d2 - d1) * .25, 0, 14); return s; };
    R.forEach(P => { const n = P.length; [1, .86, .7, .5, .3, .14, 0].forEach((t, j) => { const p = P[Math.round(t * (n - 1))]; [[1, -.5], [-1, -.5], [1, .9], [-1, .9], [0, -1.1], [0, 1.7], [1, 1.9], [-1, 1.9], [1.35, -.5], [-1.35, -.5]].forEach(d => { const x = p[0] + d[0] * (w / 2 + u * .75), y = p[1] + d[1] * u * .8 + fs * .1; C.push({ x, y, pen:cost(x, y) + j * .8 }); }); }); });
    C.sort((a, b) => a.pen - b.pen); const B = C[0]; if(!B) return; sp.push(txS(key, B.x, B.y, words, { fs, c, cls:o.cls || "mt", o:o.o == null ? 1 : o.o, z:4, pri:o.pri || 5, alts:C.slice(1, 14) }));
  }
  /* a small plane: o = { win, old pieces, now pieces, c } */
  function miniM(o){
    const W = 134, H = 88, w = o.win, l = 5, X = x => l + (W - 2 * l) * (x - w.x0) / (w.x1 - w.x0), Y = y => H - l - (H - 2 * l) * (y - w.y0) / (w.y1 - w.y0), ax = clamp(X(0), l, W - l), ay = clamp(Y(0), l, H - l);
    const run = (pcs, c, sw, dash) => pcs.map(pc => { const n = 60, a = Math.max(pc.a, w.x0), b = Math.min(pc.b, w.x1), T = [...Array(n + 1).keys()].map(i => lerp(a, b, i / n)).concat((pc.at || []).filter(x => x > a && x < b)).sort((p, q) => p - q); let d = "", on = false; if(b > a) T.forEach(x => { const y = pc.fx(x), ok = isFinite(y) && y > w.y0 - (w.y1 - w.y0) * .02 && y < w.y1 + (w.y1 - w.y0) * .02; if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; }); return d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="${dash ? "butt" : "round"}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>` : ""; }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${l} ${ay.toFixed(1)}H${W - l}M${ax.toFixed(1)} ${H - l}V${l}" stroke="#94a3b8" stroke-width="1.5" fill="none" stroke-linecap="round"/>${o.old ? run(o.old, CT, 2.6, "5 4") : ""}${o.now ? run(o.now, o.c || CP, 3.4) : ""}</svg>`;
  }


  /* =====================================================================
     THE STEPS of each question
     A step can carry: V the move the new graph has at the end of it · nw is the new graph there? · arr arrows ("all", "one") · tm the moment to look at
     ===================================================================== */
  const REVEAL = ["look", "pt", "opp", "flip", "gap", "zero", "still", "dr", "early", "half", "slow", "long", "match", "rev", "same", "p1", "p2", "p3", "p4", "w1", "w2", "w3", "w4", "m1", "m2", "m3", "ord"];
  const C_ = x => `<b class="cStep">${x}</b>`, an1 = v => nv(Math.abs(v)), F_ = V => EQ0(`${y_} = ${mvH(V)}`), id0 = MV(), S_ = v => Math.abs(v) === 1 ? "" : "s";
  const PTi = p => `<span class="nw">${PTn(p)}</span>`, isIn = (g, x) => isFinite(g.f(x));
  const hyX = t => typeof t === "string" ? itx(t).replace(/\b([xy])-(axis|values?)/g, '<span class="nb">$1-$2</span>') : t;
  function stepsFor(add0, q, R, set){
    const hy = hyX;
    const add = (id, t, tip, o) => { tip = hy(tip); if(o && typeof o.say === "string") o.say = hy(o.say); if(o && o.ask){ o.ask.q = NB(hy(o.ask.q)); if(o.ask.note) o.ask.note = hy(o.ask.note); o.ask.opts = o.ask.opts.map(z => [z[0], hy(z[1])].concat(z.slice(2))); Object.keys(o.ask.why || {}).forEach(w => { o.ask.why[w] = hy(o.ask.why[w]); }); if(o.ask.opts.length > 2 && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); } add0(id, t, tip, o); };
    ({ fly:stepsFly, shape:stepsShape, eq:stepsEq, find:stepsFind, four:stepsFour, point:stepsPoint, words:stepsWords, two:stepsTwo })[R.kind || q.kind](add, q, R, set);
  }
  /* choices from [value, reason] pairs: the first is right, and no two may say the same */
  function optsV(L, H, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(([v, why]) => { const h = H(v), k = String(h); if(seen.has(k) || O2.length >= (n || 3)) return; seen.add(k); const id = "abcd"[O2.length]; O2.push([id, h]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  /* put a number in: does this rule give the height the graph has there? */
  function tryIt(g, V, W, xs, what){
    const F = mvFn(V, g.f), H = mvFn(W, g.f); for(const x of xs){ const y = F(x), z = H(x); if(!isFinite(y) || !isFinite(z) || Math.abs(y - z) < 1e-6 || !isInt(z * 4) || !isInt(y * 4)) continue; return `Try ${x_} = ${nv(x)}: it gives ${nv(z)}, but ${what} at ${nv(y)}.`; } return "";
  }
  /* why one number belongs with one point */
  function whyP(m, n, p){
    const q = mvMap(V1(m, n), p), at = `${x_} = ${nv(p[0])}`; if(m === "c") return `the height at ${at} was ${nv(p[1])}. Now it is ${EQ0(`${nv(p[1])} ${n > 0 ? "+" : MINUS} ${an1(n)} = ${nv(q[1])}`)}.`;
    if(m === "k") return `the height at ${at} was ${nv(p[1])}. Now it is ${EQ0(`${nv(n)} × ${nb(p[1])} = ${nv(q[1])}`)}.`;
    return `put in ${x_} = ${nv(q[0])}: ${EQ0(m === "b" ? `${nv(q[0])} ${n > 0 ? MINUS : "+"} ${an1(n)} = ${nv(p[0])}` : `${n === -1 ? `${MINUS}${nb(q[0])}` : `${nv(n)} × ${nb(q[0])}`} = ${nv(p[0])}`)}, and ${EQ0(`${fx("f", nv(p[0]))} = ${nv(p[1])}`)}.`;
  }
  /* the places a slip would put a point */
  function slips(m, n, p){
    const T = o => mvMap(MV(o), p), s = v => `${v > 0 ? "+" : MINUS} ${an1(v)}`, look = (x, e) => ` Check: put in ${x_} = ${nv(x)}, and you look at ${fx("f", nv(e))}, not ${fx("f", nv(p[0]))}.`;
    const L = m === "c" ? [[T({ b:n }), `That moves it across. The ${an1(n)} is <b>outside</b> the brackets, so it changes the height.`], [T({ c:-n }), `${n > 0 ? "Adding makes every height bigger" : "Taking away makes every height smaller"}, so it goes ${n > 0 ? "up" : "down"}.`], [T({ b:-n }), `That moves it across. The ${an1(n)} is <b>outside</b> the brackets, so it changes the height.`]]
      : m === "b" ? [[T({ b:-n }), `That goes ${n > 0 ? "left" : "right"}.${look(p[0] - n, p[0] - 2 * n)}`], [T({ c:-n }), `That changes the height. The ${an1(n)} is <b>inside</b> the brackets, so it changes the input.`], [T({ c:n }), `That changes the height. The ${an1(n)} is <b>inside</b> the brackets, so it changes the input.`]]
      : m === "k" ? [[T(n === -1 ? { a:-1 } : { c:n > 1 ? n : -n }), n === -1 ? `That changes the sign of ${x_}. The minus is <b>outside</b> the brackets, so it changes the sign of the height.` : n > 1 ? `That adds ${an1(n)}. Here the height is <b>multiplied</b> by ${an1(n)}.` : `That takes away ${an1(n)}. Here the height is <b>multiplied</b> by ${nv(n)}.`], [T(n === -1 ? { k:-1, a:-1 } : { a:1 / n }), n === -1 ? `Only the height changes sign. ${x_} stays the same.` : `That multiplies ${x_}. The ${nv(n)} is <b>outside</b> the brackets, so it changes the height.`], [T({ k:n, a:1 / n }), `Only the height changes. ${x_} stays the same.`], [T({ c:1 }), "Multiply the height. Don’t add."]]
      : [[T(n === -1 ? { k:-1 } : { a:1 / n }), n === -1 ? `That changes the sign of the height. The minus is <b>inside</b> the brackets, so it changes the input.` : `That is ${EQ0(`${nv(n)} × ${nb(p[0])}`)}.${look(p[0] * n, p[0] * n * n)}`], [T({ k:n }), `That multiplies the height. The ${n === -1 ? "minus" : nv(n)} is <b>inside</b> the brackets, so it changes the input.`], [T({ b:-n }), `That takes ${an1(n)} away. Here ${x_} is <b>multiplied</b> by ${nv(n)}.`], [T({ b:1 }), `Here ${x_} is multiplied by ${nv(n)}.`]];
    return L;
  }
  const dirW = (m, n) => m === "c" ? (n > 0 ? "up" : "down") : m === "b" ? (n > 0 ? "right" : "left") : "";
  /* the rules a slip would give */
  function slipV(m, n){ return m === "c" ? [{ b:-n }, { k:Math.abs(n) === 1 ? 2 : Math.abs(n) }, { c:-n }, { b:n }] : m === "b" ? [{ b:-n }, { c:-n }, { c:n }] : m === "k" ? (n === -1 ? [{ a:-1 }, { c:-1 }, { b:1 }] : [{ c:n > 1 ? n : -n }, { a:n }, { k:1 / n }, { a:1 / n }]) : (n === -1 ? [{ k:-1 }, { b:1 }] : [{ a:1 / n }, { k:n }, { b:-n }]); }
  const slipW = (m, n, W) => { const w = mvName(MV(W)), out = "cb".includes(m) ? an1(n) : nv(n); return m === "c" ? (w === "c" ? "Up or down? Look again." : w === "k" ? "That multiplies every height." : `That puts the ${out} <b>inside</b> the brackets: it changes the input.`) : m === "b" ? (w === "b" ? "That looks the wrong way." : `That puts the ${out} <b>outside</b> the brackets: it changes the height.`) : m === "k" ? (w === "k" ? "That is the other way round." : w === "c" ? "That adds instead of multiplying." : `That puts the ${n === -1 ? "minus" : out} <b>inside</b> the brackets: it changes the input.`) : (w === "a" ? "That is the other way round." : w === "b" ? "That adds instead of multiplying." : `That puts the ${n === -1 ? "minus" : out} <b>outside</b> the brackets: it changes the height.`); };

  /* what has changed, the domain or the range? */
  function drAsk(g, V, thing){
    const D1 = mvSet(V, g.D, 0), R1 = mvSet(V, g.R, 1), d = ivKey(D1) !== ivKey(g.D), r = ivKey(R1) !== ivKey(g.R), ok = d ? "d" : r ? "r" : "n", dt = `${ivH(g.D, "x")}`, rt = `${ivH(g.R, "y")}`;
    return { ask:{ q:`What is different about ${thing || "the new graph"}: the domain or the range?`, ok, keep:true, opts:[["d", "Only the domain"], ["r", "Only the range"], ["n", "Neither of them"]], ms:1700, why:{
      d:d ? `Yes. The inputs are ${ivH(D1, "x")} now. The outputs are the same as before.` : `The inputs are still ${dt}. ${r ? "Look at the heights." : "It has moved, but it still goes on for ever."}`,
      r:r ? `Yes. The outputs are ${ivH(R1, "y")} now. The inputs are the same as before.` : `The outputs are still ${rt}. ${d ? "Look at the inputs." : "Look at the inputs as well."}`,
      n:!d && !r ? `Yes. Every point has moved, but the inputs are still ${dt} and the outputs are still ${rt}.` : `Look at where the new graph starts and stops, ${d ? "across" : "up and down"}.` } },
      w:[{ h:`Domain: ${dt}${d ? ` → ${I_(ivH(D1, "x"))}` : ", the same"}`, gate:"dr" }, { h:`Range: ${rt}${r ? ` → ${C_(ivH(R1, "y"))}` : ", the same"}`, gate:"dr" }], V, nw:true, sh:true };
  }

  /* ---------------- Sweet: two drones ---------------- */
  const HOW = { c:n => `take off from a stage ${nv(n)} m high`, b:n => `take off ${nv(n)} seconds later`, k:n => `always be ${n === 2 ? "twice" : "half"} as high`, a:n => "" };
  const mTab = (heads, rows, on) => `<table class="mvt"><tr>${heads.map(h => `<th class="${h[1] || ""}">${h[0]}</th>`).join("")}</tr>${rows.map(r => `<tr class="${on != null && r[0] === on ? "on" : ""}">${r.map((v, i) => `<td class="${heads[i][1] || ""}">${typeof v === "number" ? nv(v) : v}</td>`).join("")}</tr>`).join("")}</table>`;
  function flyTab(R){
    const { g, m, n, V } = R, f = g.f, X = m === "b" ? [0, 2, 4, 6, 8].map(x => x + n) : m === "a" ? (n > 1 ? [0, 1, 2, 3, 4] : [0, 4, 8, 12, 16]) : [0, 2, 4, 6, 8], A = [0, 2, 4, 6, 8], now = told("look"), on = now ? R.tq : null, nm = [told("rule") ? mvH(V) : m === "a" ? "video" : "drone B", "cP"];
    if(!now) return mTab([[x_, ""], [fx("f", x_), "cT"]], A.map(x => [x, f(x)])); if(on != null && !X.includes(on)) X.push(on); X.sort((a, b) => a - b);
    if(m === "c" || m === "k") return mTab([[x_, ""], [fx("f", x_), "cT"], nm], X.map(x => [x, f(x), mvFn(V, f)(x)]), on);
    return mTab([[x_, ""], [m === "b" ? `${x_} ${C1(`${MINUS} ${nv(n)}`)}` : `${C1(nv(n))}${x_}`, ""], nm], X.map(x => [x, mvBack(V, x), f(mvBack(V, x))]), on);
  }
  const C1 = t => `<b class="cStart">${t}</b>`;
  function stepsFly(add, q, R, set){
    const { g, m, n, V, tq } = R, f = g.f, vid = m === "a", fast = n > 1, h = v => `${nv(v)} m`, B = vid ? "the drone in the video" : "drone B", y1 = mvFn(V, f)(tq), old = mvBack(V, tq), rl = F_(V);
    add("fly", "Drone A flies", `Its height at ${x_} seconds is ${fx("f", x_)}, so its graph is ${F_(id0)}.`, { dur:4200, lin:.05, V:id0, say:`${F_(id0)}<br>The height of drone A`, w:[{ h:() => flyTab(R), tab:true }] });
    if(set.pred){
      const W = m === "c" ? [{ c:n }, { k:2 }, { b:n }, { b:-n }] : m === "b" ? [{ b:n }, { b:-n }, { c:n }, { a:8 / (8 + n) }] : m === "k" ? (n > 1 ? [{ k:2 }, { c:2 }, { a:.5 }, { k:2, a:.5 }] : [{ k:.5 }, { a:2 }, { b:2 }, { k:.5, a:2 }]) : (fast ? [{ a:2 }, { a:.5 }, { k:2 }, { k:.5 }] : [{ a:.5 }, { a:2 }, { k:.5 }, { k:2 }]);
      const P = W.map(v => mvPcs(g.pcs, MV(v))), X = P.flatMap(p => [p[0].a, p[0].b]), Y = W.map(v => mvSet(MV(v), g.R, 1).hi), w = { x0:Math.min(0, ...X) - .5, x1:Math.max(8, ...X) + .5, y0:-.5, y1:Math.max(...Y, g.R.hi) + .7 };
      add("pred", "What do you think?", vid ? `Dashed: the real flight. Solid: the video. ${x_} is how long you have been watching.` : "Dashed: drone A. Solid: drone B.", { V:id0, ask:{ q:vid ? `Someone films drone A and plays the video at ${fast ? "double" : "half"} speed. Which graph is the video?` : `Drone B will copy drone A, but ${HOW[m](n)}. Which graph is drone B?`, hold:true, ok:"a", opts:W.map((v, i) => ["abcd"[i], "", miniM({ win:w, old:g.pcs, now:P[i] })]) } });
    }
    const said = () => { const v = S.votes.pred; return v == null || !G.wide ? "" : `<br><small>${v === "a" ? "You picked that graph. Yes." : "Is it the graph you picked?"}</small>`; };
    const T1 = { c:`At every moment,<br>B is ${nv(n)} m higher than A`, b:`B does everything A did,<br>${nv(n)} seconds later`, k:`At every moment,<br>B is ${n > 1 ? "twice" : "half"} as high as A`, a:fast ? `The same heights,<br>in half the time` : `The same heights,<br>in twice the time` }[m];
    add("copy", vid ? `Play the video at ${fast ? "double" : "half"} speed` : "Now fly together", vid ? `Both start at 0. Watch the ${fast ? "video get ahead" : "video fall behind"}.` : m === "c" ? `Drone B starts on a stage, ${nv(n)} m up.` : m === "b" ? `Drone B waits for ${nv(n)} seconds.` : `Drone B goes ${n > 1 ? "up and down twice as fast" : "up and down half as fast"}.`, { dur:5200, lin:.04, V, nw:true, say:() => S.step > IDX.copy || doneS("copy") ? T1 + said() : vid ? "Watch both" : "Watch both drones" });
    /* one moment */
    const L = { c:[[y1, `Yes: A is at ${h(f(tq))}, and ${EQ0(`${nv(f(tq))} + ${nv(n)} = ${nv(y1)}`)}.`], [f(tq), "That is how high A is. B is higher."], [n, `That is only the stage. A is ${h(f(tq))} up as well.`]],
      b:[[y1, `Yes: B is ${nv(n)} seconds behind, so look back to A at ${nv(old)} s.`], [f(tq), `That is where A is at ${nv(tq)} s. B is ${nv(n)} seconds behind.`], [f(tq + n), `That is where A will be ${nv(n)} seconds later. B is <b>behind</b> A.`]],
      k:[[y1, `Yes: A is at ${h(f(tq))}, and ${EQ0(`${nv(n)} × ${nv(f(tq))} = ${nv(y1)}`)}.`], n > 1 ? [f(tq) + n, `That is 2 m higher. Twice as high is <b>× 2</b>.`] : [2 * f(tq), "That is twice as high. B is half as high."], [f(tq), "That is how high A is."]],
      a:[[y1, `Yes: ${nv(tq)} s of watching is ${EQ0(`${nv(n)} × ${nv(tq)} = ${nv(old)}`)} s of the flight.`], [f(tq), `That is the real drone at ${nv(tq)} s. The video runs at ${fast ? "double" : "half"} speed.`], [n * f(tq), `The speed changes the <b>time</b>, not the heights.`]] }[m];
    add("look", "Look at one moment", m === "c" || m === "k" ? `Go straight up at ${nv(tq)} s.` : `Go across at the same height.`, { V, nw:true, tm:tq, ask:Object.assign({ q:vid ? `You have watched for ${nv(tq)} s. How high is the drone in the video?` : `How high is drone B at ${nv(tq)} s?`, ms:1500 }, optsV(L, h)), w:[{ h:EQ0(m === "c" ? `${nv(f(tq))} ${C_(`+ ${nv(n)}`)} = ${GR(nv(y1))}` : m === "k" ? `${C_(nv(n))} × ${nv(f(tq))} = ${GR(nv(y1))}` : m === "b" ? `${nv(tq)} ${C1(`${MINUS} ${nv(n)}`)} = ${nv(old)}, and ${fx("f", nv(old))} = ${GR(nv(y1))}` : `${C1(nv(n))} × ${nv(tq)} = ${nv(old)}, and ${fx("f", nv(old))} = ${GR(nv(y1))}`), gate:"look" }] });
    const xs = [tq, tq - 1, tq + 1, 2, 3, 4, 5, 1, 0, 6], wr = slipV(m, n).map(o => MV(o)).map(W => [W, `${slipW(m, n, W)} ${tryIt(g, V, W, xs, `${B} is`)}`]);
    add("rule", "Write the rule", { c:"Is the number inside the brackets or outside?", b:`Drone B at ${x_} seconds is where A was ${nv(n)} seconds before.`, k:"Is the number inside the brackets or outside?", a:`After ${x_} seconds of video, how much of the flight have you seen?` }[m], { V, nw:true, ask:optsAsk(`Which rule gives the height of ${B}?`, [[V, { c:`Yes: A’s height, then ${nv(n)} more.`, b:`Yes: the input goes ${nv(n)} back, and then ${f_} gives the height.`, k:`Yes: A’s height, times ${nv(n)}.`, a:`Yes: ${x_} seconds of video show ${nv(n)}${x_} seconds of the flight.` }[m]]].concat(wr)), w:[{ h:rl, ans:true, gate:"rule" }] });
    if(set.what){
      if(m === "c") add("gap", "How far apart?", "Measure straight up from one graph to the other.", { V, nw:true, ask:{ q:"The graphs look closer where they are steep. Are they?", ok:"a", opts:[["a", `No: always ${nv(n)} m apart, straight up`], ["b", "Yes: closer where it is steep"], ["c", "Yes: further apart at the top"]], ms:1600, why:{ a:`Yes: ${nv(n)} is added to every height, so the gap straight up is always ${nv(n)}.`, b:`Measure <b>straight up</b>, at the same moment. It is ${nv(n)} m every time.`, c:`Measure straight up at the top and near the end. It is ${nv(n)} m both times.` } } });
      if(m === "b"){ add("minus", `Why minus ${nv(n)}?`, `Look at the arrow: from B, back to A.`, { V, nw:true, tm:tq, ask:{ q:`The graph moved right. Why is it ${EQ0(`${x_} ${MINUS} ${nv(n)}`)} and not ${EQ0(`${x_} + ${nv(n)}`)}?`, ok:"a", opts:[["a", `B looks back to A, ${nv(n)} seconds before`], ["b", `B is ${nv(n)} m lower than A`], ["c", "Right is the negative direction"]], why:{ a:`Yes. To find B’s height at ${nv(tq)} s, you take ${nv(n)} away and look at A at ${nv(old)} s.`, b:"B reaches the same heights as A. Only the time is different.", c:`Right is positive. The minus is there because you look <b>back</b>.` } } });
        add("early", "Two seconds earlier", `Drone B takes off 2 seconds <b>before</b> drone A.`, { V:R.X, nw:true, dur:900, ask:optsAsk("Which rule is it now?", [[R.X, `Yes: B is 2 seconds ahead. Its height now is A’s height in 2 seconds. The graph moves <b>left</b>.`], [MV({ b:2 }), "That is 2 seconds <b>later</b>. It looks back to where A was."], [MV({ c:2 }), "That is 2 m higher all the time."]]), w:[{ h:`${F_(R.X)} moves it left 2`, gate:"early" }] }); }
      if(m === "k"){ add("zero", "On the floor", `At 0 s and at 8 s, drone A is on the floor: ${EQ0(`${fx("f", 0)} = 0`)}.`, { V, nw:true, ask:{ q:"Where is drone B when A is on the floor?", ok:"a", opts:[["a", "On the floor too"], ["b", n > 1 ? "2 m up" : "Half a metre up"], ["c", "Under the floor"]], ms:1100, why:{ a:`Yes: ${EQ0(`${nv(n)} × 0 = 0`)}. Points on the x-axis don’t move.`, b:`Work it out: ${EQ0(`${nv(n)} × 0`)}.`, c:`Work it out: ${EQ0(`${nv(n)} × 0`)}.` } }, w:[SENT("Points on the x-axis stay where they are.", { gate:"zero" })] });
        add("half", n > 1 ? "Half as high" : "Twice as high", `Now drone B is always ${n > 1 ? "half" : "twice"} as high as A.`, { V:R.X, nw:true, dur:900, ask:optsAsk("Which rule is it now?", [[R.X, `Yes: every height is ${n > 1 ? "halved" : "doubled"}.`], [V, `That is ${n > 1 ? "twice" : "half"} as high.`], [MV({ c:n > 1 ? -2 : 2 }), `That is 2 m ${n > 1 ? "lower. When A is on the floor, B would be under it." : "higher. When A is on the floor, B would be 2 m up."}`]]), w:[{ h:F_(R.X), gate:"half" }] }); }
      if(vid){ const T = 8 / n; add("long", "How long is the video?", `The flight takes 8 seconds. Then ${EQ0(`${fx("f", 8)} = 0`)}.`, { V, nw:true, ask:Object.assign({ q:"How many seconds until the drone lands in the video?", ms:1300 }, optsV([[T, `Yes: ${EQ0(`${nv(n)} × ${nv(T)} = 8`)}. The graph is ${fast ? "half as wide" : "twice as wide"}.`], [8 * n, `Then you would have seen ${EQ0(`${nv(n)} × ${nv(8 * n)} = ${nv(8 * n * n)}`)} seconds of the flight.`], [8, `That is the real flight. The video runs at ${fast ? "double" : "half"} speed.`]], v => `${nv(v)} s`)), w:[{ h:EQ0(`${C1(nv(n))} × ${GR(nv(T))} = 8`), gate:"long" }] });
        add("slow", fast ? "Slow motion" : "Double speed", `Now play it at ${fast ? "half" : "double"} speed.`, { V:R.X, nw:true, dur:900, ask:optsAsk("Which rule is it now?", [[R.X, `Yes: ${nv(2)} seconds of video show ${fast ? "1 second" : "4 seconds"} of the flight. The graph is ${fast ? "twice" : "half"} as wide.`], [V, `That is ${fast ? "double" : "half"} speed.`], [MV({ k:1 / n }), "That changes the heights. Only the time changes."]]), w:[{ h:F_(R.X), gate:"slow" }] }); }
      add("dr", "Domain and range", "The domain is every input. The range is every output.", drAsk(g, V, vid ? "the video’s graph" : "drone B’s graph"));
    }
    add("live", "Explore", { c:"Drag the purple graph up or down.", b:"Drag the purple graph across.", k:"Drag the purple graph up or down to stretch it.", a:"Drag the purple graph across to squeeze it or stretch it." }[m] + " Or draw a graph of your own.", { dur:900, V, nw:true, side:liveCard, sideKey:"live" });
  }
  /* an ask whose choices are rules */
  const optsAsk = (qq, L, H) => Object.assign({ q:qq, ms:1400 }, optsV(L.map(([v, w]) => [v, w]), H || F_));

  /* ---------------- Mild: a shape with corners, and no rule ---------------- */
  const ptTab = (R, V, n) => { const P = R.g.pts.slice(0, 7), nm = R.g.t !== "eq"; return mTab([[F_(id0), "cT"], [F_(V), "cP"]], P.map((p, i) => [`${nm ? NAME[i] + " " : ""}${PTi(p)}`, i < n || n == null ? PTi(mvMap(V, p)) : "?"])); };
  const nmP = (g, p) => g.t === "eq" ? "" : NAME[g.pts.indexOf(p)];
  function askPt(R, g, m, n, p){
    const V = V1(m, n), Q = mvMap(V, p), nm = nmP(g, p); return Object.assign({ q:`${nm ? `${nm} is ${PTi(p)}` : `${PTi(p)} is`} on ${F_(id0)}. Where does it go on ${F_(V)}?`, ms:1500 }, optsV([[Q, `Yes: ${whyP(m, n, p)}`]].concat(slips(m, n, p)), PTi));
  }
  const oppAsk = (m, n, V) => { const n2 = OPP[m](n), W = V1(m, n2), nm = { c:`Which rule moves the graph ${dirW("c", n2)} ${an1(n2)} instead?`, b:`Which rule moves the graph ${dirW("b", n2)} ${an1(n2)} instead?`, k:n2 < 1 ? "Which rule makes every height half as big?" : "Which rule makes every height twice as big?", a:n2 < 1 ? "Which rule makes the graph twice as wide?" : "Which rule makes the graph half as wide?" }[m];
    return optsAsk(nm, [[W, { c:`Yes: ${n2 > 0 ? "add to" : "take away from"} every height.`, b:`Yes: every point looks ${n2 > 0 ? "back" : "ahead"} ${an1(n2)}.`, k:`Yes: every height × ${nv(n2)}.`, a:`Yes: each point looks at ${nv(n2)}${x_}, so it is ${n2 < 1 ? "twice" : "half"} as far from the y-axis.` }[m]], [V, "That is the one you have already."]].concat(slipV(m, n2).filter(o => !mvIs(MV(o), V)).map(o => [MV(o), slipW(m, n2, o)]))); };
  function stepsShape(add, q, R, set){
    const { g, m, n, V, p } = R, nm = nmP(g, p), pl = g.pts.length;
    add("see", "No rule needed", `${g.own ? "These points" : "Four points"} make the graph of ${F_(id0)}. We can move it without knowing the rule.`, { V:id0, say:`${F_(id0)}`, w:[{ h:() => ptTab(R, V, doneS("every") ? null : 0), tab:true }] });
    add("pt", `Move ${nm}`, { c:"The number is outside the brackets. Does it change the input or the height?", b:`Which ${x_} makes ${EQ0(`${x_} ${n > 0 ? MINUS : "+"} ${an1(n)}`)} equal to ${nv(p[0])}?`, k:"The number is outside the brackets. Does it change the input or the height?", a:`Which ${x_} makes ${EQ0(`${n === -1 ? MINUS : nv(n)}${x_}`)} equal to ${nv(p[0])}?` }[m], { V:id0, one:p, W:V, ask:askPt(R, g, m, n, p) });
    add("every", "Move every point", mvDoes(V), { dur:2600, V, nw:true, arr:"all", say:() => S.step > IDX.every || doneS("every") ? mvDoes(V) : `Now the other points`, w:[SENT({ c:`Outside the brackets, adding: every point goes ${dirW("c", n)}.`, b:`Inside the brackets, ${n > 0 ? "taking away" : "adding"}: every point goes ${dirW("b", n)}.`, k:"Outside the brackets, multiplying: every height is multiplied.", a:`Inside the brackets, multiplying: every ${x_} is divided.` }[m], { end:true })] });
    if(set.what){
      const st = g.pts.filter(z => (m === "k" ? z[1] : z[0]) === 0);
      if("ka".includes(m) && st.length){ const ax = m === "k" ? "x-axis" : "y-axis", oth = m === "k" ? "y-axis" : "x-axis"; add("still", "Which points stay still?", m === "k" ? "Which heights don’t change when you multiply?" : `Which ${x_} doesn’t change when you divide?`, { V, nw:true, arr:"all", ask:{ q:"Which points never move?", ok:"a", opts:[["a", `Points on the ${ax}`], ["b", `Points on the ${oth}`], ["c", "The highest and lowest points"]], ms:1000, why:{ a:`Yes: ${m === "k" ? `the height is 0, and ${EQ0(`${nv(n)} × 0 = 0`)}` : `${x_} is 0, and 0 divided by ${nv(n)} is 0`}.`, b:`On the ${oth}, ${m === "k" ? `${x_} is 0. It is the <b>height</b> that is multiplied` : `the height is 0. It is ${x_} that is divided`}.`, c:"Look at the arrows: those points have moved." } } }); }
      add("opp", { c:"The other way", b:"The other way", k:n > 1 ? "Shorter" : "Taller", a:n > 1 ? "Wider" : "Narrower" }[m], { c:"Up or down?", b:"Left or right? Look back, or look ahead.", k:"Multiply every height.", a:"It feels the wrong way round. Check one point." }[m], { V:R.X, nw:true, arr:"all", dur:900, ask:oppAsk(m, n, V), w:[{ h:`${F_(R.X)}: ${mvWord(R.X)}`, gate:"opp" }] });
    }
    if(R.F) add("flip", "Change the sign", m === "k" ? `Every height is multiplied by ${MINUS}1.` : `Every ${x_} changes sign.`, { V:R.F, nw:true, arr:"all", dur:900, ask:optsAsk(`The graph flips over the ${m === "k" ? "x-axis" : "y-axis"}. Which rule is that?`, m === "k" ? [[R.F, "Yes: a height of 4 goes to −4, and points on the x-axis stay still.".replace("−", MINUS)], [MV({ a:-1 }), `That changes the sign of ${x_}. It flips over the <b>y-axis</b>.`], [MV({ c:-1 }), "That moves every point down 1."]] : [[R.F, `Yes: ${x_} changes sign, and points on the y-axis stay still.`], [MV({ k:-1 }), "That changes the sign of the <b>height</b>. It flips over the x-axis."], [MV({ b:1 }), "That moves every point right 1."]]), w:[{ h:`${F_(R.F)}: ${mvWord(R.F)}`, gate:"flip" }] });
    if(set.what) add("dr", "Domain and range", `Look at ${F_(V)} again.`, drAsk(g, V));
    add("live", "Explore", { c:"Drag the purple graph up or down.", b:"Drag the purple graph across.", k:"Drag the purple graph up or down to stretch it.", a:"Drag the purple graph across to squeeze it or stretch it." }[m] + " Or draw a graph of your own.", { dur:900, V, nw:true, side:liveCard, sideKey:"live" });
  }

  /* ---------------- Medium: a graph with a rule ---------------- */
  function stepsEq(add, q, R, set){
    const { g, m, n, V, p } = R, r = g.r, rh = W => EQ0(`${y_} = ${mvRH(r, W)}`), isK = !g.own && p === g.key, wr = slipV(m, n).map(o => MV(o)).filter(W => !mvEqual(g.f, V, W));
    const say = { c:`Yes: take ${EQ0(exH(r.a))} and ${n > 0 ? `add ${an1(n)}` : `take away ${an1(n)}`}.`, b:`Yes: write ${EQ0(`${x_} ${n > 0 ? MINUS : "+"} ${an1(n)}`)} in place of ${x_}.`, k:`Yes: ${n === -1 ? "change the sign of" : `multiply`} all of ${EQ0(exH(r.a))}${n === -1 ? "" : ` by ${nv(n)}`}.`, a:`Yes: write ${EQ0(`${n === -1 ? MINUS : nv(n)}${x_}`)} in place of ${x_}.` }[m];
    add("see", `Start with ${f_}`, `${ruH(r)}. Its graph is ${F_(id0)}.`, { V:id0, say:ruH(r), w:[{ h:ruH(r) }] });
    add("sub", `What is ${mvH(V)}?`, { c:"Find the output first. Then change it.", b:`All of ${EQ0(`${x_} ${n > 0 ? MINUS : "+"} ${an1(n)}`)} goes in.`, k:"Find the output first. Then multiply it.", a:`All of ${EQ0(`${n === -1 ? MINUS : nv(n)}${x_}`)} goes in.` }[m], { V:id0, ask:optsAsk(`${ruH(r)}. Which rule is ${F_(V)}?`, [[V, say]].concat(wr.map(W => [W, `That is ${mvH(W)}. ${slipW(m, n, W)}`])), rh), w:[{ h:EQ0(`${mvH(V)} = ${mvRH(r, V)}`), gate:"sub" }] });
    add("pt", isK ? `${g.kn}` : "Move one point", m === "c" || m === "k" ? "Does the number change the input or the height?" : `Which ${x_} makes ${EQ0(m === "b" ? `${x_} ${n > 0 ? MINUS : "+"} ${an1(n)}` : `${n === -1 ? MINUS : nv(n)}${x_}`)} equal to ${nv(p[0])}?`, { V:id0, one:p, W:V, ask:Object.assign(askPt(R, g, m, n, p), { q:isK ? `${g.kn} of ${EQ0(`${y_} = ${exH(r.a)}`)} is ${PTi(p)}. Where is it on ${rh(V)}?`.replace("The point where it crosses the y-axis of", "The y-axis crossing of").replace("The point where it starts of", "The starting point of") : `${PTi(p)} is on ${EQ0(`${y_} = ${exH(r.a)}`)}. Where does it go on ${rh(V)}?` }) });
    add("every", "Move the whole graph", mvDoes(V), { dur:2600, V, nw:true, arr:"all", say:() => S.step > IDX.every || doneS("every") ? mvDoes(V) : "Now the whole graph", w:[{ h:() => ptTab(R, V, doneS("every") ? null : 0), tab:true }] });
    const z = mvMap(V, p), iv = mvIn(V, nb(z[0]), t => t), ins = "ba".includes(m) ? (m === "a" ? `${n === -1 ? MINUS : nv(n)} × ${nb(z[0])}`.replace(/^(.) × /, (s, c) => n === -1 ? MINUS : s) : iv) : null;
    add("chk", "Check with the rule", `Put ${EQ0(`${x_} = ${nv(z[0])}`)} into ${rh(V)}.`, { V, nw:true, arr:"one", one:p, W:V, say:`${PTi(z)}<br>is on the new graph ✓`, w:[{ h:EQ0(ins ? `${ins} = ${nv(p[0])}` : `${fx("f", nv(p[0]))} = ${nv(p[1])}`) }, { h:EQ0(ins ? `${fx("f", nv(p[0]))} = ${GR(nv(z[1]))}` : m === "c" ? `${nv(p[1])} ${n > 0 ? "+" : MINUS} ${an1(n)} = ${GR(nv(z[1]))}` : `${n === -1 ? `${MINUS}${nb(p[1])}` : `${nv(n)} × ${nb(p[1])}`} = ${GR(nv(z[1]))}`) }] });
    if(set.what){
      const sm = twinOf(g, V); if(sm){ const [W, w1, w2] = sm, bad = slipV(m, n).map(o => MV(o)).concat([MV({ c:n }), MV({ k:3 }), MV({ b:2 })]).filter(U => !mvEqual(g.f, V, U) && !mvIs(U, W)); add("same", "Two ways to say it", w1, { V, nw:true, ask:optsAsk("Which other move gives exactly this graph?", [[W, `Yes: ${w2}`]].concat(bad.slice(0, 2).map(U => [U, `That gives ${rh(U)}. ${tryIt(g, V, U, [1, 2, 4, 3, -1, -2, 0], "this graph is")}`]))), w:[{ h:`For this ${f_}, ${EQ0(`${mvH(V)} = ${mvH(W)}`)}`, gate:"same" }] }); }
      if(g.D) add("dr", "Domain and range", `Compare ${F_(id0)} and ${F_(V)}.`, drAsk(g, V));
    }
    if(R.F) add("flip", "Change the sign", `Every ${x_} changes sign.`, { V:R.F, nw:true, arr:"all", dur:900, ask:flipEq(g, R.F), w:[{ h:`${F_(R.F)} = ${mvRH(g.r, R.F)}`, gate:"flip" }] });
    add("live", "Explore", { c:"Drag the purple graph up or down.", b:"Drag the purple graph across.", k:"Drag the purple graph up or down to stretch it.", a:"Drag the purple graph across to squeeze it or stretch it." }[m] + " Or draw a graph of your own.", { dur:900, V, nw:true, side:liveCard, sideKey:"live" });
  }
  function flipEq(g, W){ const same = mvEqual(g.f, W, id0), opp = mvEqual(g.f, W, MV({ k:-1 })), P = g.pts.find(p => p[0] && p[1]) || g.pts[0], A = [["a", "It flips onto itself"], ["b", "It flips over the x-axis"], ["c", "It moves left 1"]], B = [["a", "It flips over the y-axis"], ["b", "It flips over the x-axis"], ["c", "It moves left 1"]];
    return { q:`What does ${F_(W)} look like?`, ok:"a", ms:1400, opts:same ? A : B, why:{ a:same ? `Yes. It flips over the y-axis, and this graph is the same on both sides: ${PTi([-P[0], P[1]])} goes to ${PTi(P)}.` : `Yes: ${PTi(P)} goes to ${PTi([-P[0], P[1]])}.${opp ? " For this graph, flipping over the x-axis looks the same." : ""}`, b:opp ? `It looks the same for this graph, but it is ${x_} that changes sign, so it flips over the <b>y-axis</b>.` : `The minus is <b>inside</b> the brackets, so ${x_} changes sign, not the height.`, c:`It changes the sign of ${x_}. It doesn’t add 1.` } }; }
  /* the same graph from a different move: true for this f, not for every f */
  function twinOf(g, V){
    if(g.own) return null; const n = V.a !== 1 ? V.a : V.k, m = mvName(V), s = g.s, X = x_, P = t => EQ0(t);
    if(s === "x²" && m === "a") return [MV({ k:n * n }), `Expand ${P(`(${nv(n)}${X})<sup>2</sup>`)}.`, `${P(`(${nv(n)}${X})<sup>2</sup> = ${nv(n * n)}${SQ(X)}`)}. Half as wide and four times as tall look the same here.`.replace("Half as wide and four times as tall", n > 1 ? "Half as wide and four times as tall" : "Twice as wide and a quarter as tall")];
    if(s === "|x|" && m === "a") return [MV({ k:n }), `Try ${X} = 4 and ${X} = ${MINUS}4.`, `${P(`|${nv(n)}${X}| = ${nv(n)}|${X}|`)} for every ${X}.`];
    if(s === "|x|" && m === "k" && n > 0) return [MV({ a:n }), `Try ${X} = 2 and ${X} = ${MINUS}2.`, `${P(`${nv(n)}|${X}| = |${nv(n)}${X}|`)} for every ${X}.`];
    if(s === "√x" && m === "a" && n === 4) return [MV({ k:2 }), `What is the square root of 4${X}?`, `${P(`${RAD(`4${X}`)} = 2${RAD(X)}`)}.`];
    if(s === "2^x" && m === "b" && V.b === 1) return [MV({ k:.5 }), `Go back 1 step. What do you divide by?`, `going back 1 step halves it: ${P(`2<sup>${X} ${MINUS} 1</sup> = ½ × 2<sup>${X}</sup>`)}.`];
    if(s === "6/x" && m === "a") return [MV({ k:1 / n }), `What is 6 divided by 2${X}?`, `${P(`6 ÷ 2${X}`)} is half of ${P(`6 ÷ ${X}`)}.`];
    if(s === "6/x" && m === "k") return [MV({ a:1 / n }), `Try ${X} = 6. Both give 2.`, `${P(`6 ÷ ½${X}`)} is twice ${P(`6 ÷ ${X}`)}.`];
    return null;
  }

  /* ---------------- Spicy: the number is missing ---------------- */
  const LET = { c:() => `${y_} = ${fx("f", x_)} ${C_(`+ ${LV("c")}`)}`, b:() => `${y_} = ${f_}(${x_} ${C1(`${MINUS} ${LV("b")}`)})`, k:() => `${y_} = ${C_(LV("k"))}${fx("f", x_)}`, a:() => `${y_} = ${f_}(${C1(LV("a"))}${x_})` };
  function stepsFind(add, q, R, set){
    const { g, m, n, V } = R, sh = g.t === "shape", p = sh ? (m === "k" ? g.pts.find(z => z[1] && z[0]) || g.pts.find(z => z[1]) : m === "a" ? g.pts.find(z => z[0] && z[1]) || g.pts.find(z => z[0]) : g.pts[0]) : R.p, Q = mvMap(V, p), i = g.pts.indexOf(p), nm = sh ? NAME[i] : "", eq = EQ0(LET[m]()), L = LV(m);
    const oth = sh ? g.pts.map((z, j) => [mvMap(V, z), j]).filter(z => z[1] !== i).map(([z, j]) => [z, `That is where ${NAME[j]} is now. Start at the left end of each graph and count the corners.`.replace("Start at the left end of each graph and count the corners", "Match the corners, one by one")]) : g.pts.filter(z => z !== p).map(z => [mvMap(V, z), `That is where ${PTi(z)} went.`]).concat([[p, "That is where it was."]]);
    add("see", "What happened?", `The purple graph is ${eq}. Nobody has told you ${L}.`, { V, nw:true, say:`${eq}<br>Find ${L}`, w:[{ h:eq }] });
    add("match", sh ? `Find ${nm} on the new graph` : "Follow one point", sh ? "Match the corners." : !isKey(g, p) ? (m === "k" ? "Go straight up or down from it." : "Go across from it, at the same height.") : g.s === "2^x" ? "Look for the same kind of point." : `${g.kn} is easy to follow.`, { V, nw:true, one:p, W:V, ask:Object.assign({ q:sh ? `${nm} is ${PTi(p)}. Where is it now?` : `${isKey(g, p) ? `${g.kn} was` : "One point was"} ${PTi(p)}. Where is it now?`, ms:1300 }, optsV([[Q, `Yes: ${PTi(p)} goes to ${PTi(Q)}.`]].concat(oth), PTi)), w:[{ h:`${nm ? nm + ": " : ""}${PTi(p)} → ${GR(PTi(Q))}`, gate:"match" }] });
    const num = { c:[[n, `Yes: the height goes from ${nv(p[1])} to ${nv(Q[1])}.`], [-n, `The height goes ${n > 0 ? "up" : "down"}, from ${nv(p[1])} to ${nv(Q[1])}.`], [Q[1], `That is the new height. How much did it <b>change</b>?`], [2 * n, "Count the gap again, straight up."]],
      b:[[n, `Yes: it goes ${dirW("b", n)} ${an1(n)}, from ${nv(p[0])} to ${nv(Q[0])}.${n < 0 ? ` And ${EQ0(`${x_} ${MINUS} (${nv(n)}) = ${x_} + ${an1(n)}`)}.` : ""}`], [-n, `Then it would go ${dirW("b", -n)}. Look at the letter: the rule says ${EQ0(`${x_} ${MINUS} ${LV("b")}`)}, so ${L} is how far <b>right</b>.`], [2 * n, "Count across again."]],
      k:[[n, `Yes: ${EQ0(`${nv(n)} × ${nb(p[1])} = ${nv(Q[1])}`)}.`], [r6(Q[1] - p[1]), `That is how much the height <b>changed</b>. What was it <b>multiplied</b> by?`], [r6(p[1] / Q[1]), `Check: ${EQ0(`${nv(p[1] / Q[1])} × ${nb(p[1])} = ${nv(p[1] * p[1] / Q[1])}`)}, not ${nv(Q[1])}.`], [-n, `Check the sign: ${EQ0(`${nv(-n)} × ${nb(p[1])} = ${nv(-n * p[1])}`)}.`]],
      a:[[n, `Yes: ${EQ0(`${nv(n)} × ${nb(Q[0])} = ${nv(p[0])}`)}. The new ${x_}, times ${L}, gives the old one.`], [1 / n, `Check: ${EQ0(`${nv(1 / n)} × ${nb(Q[0])} = ${nv(Q[0] / n)}`)}, not ${nv(p[0])}. The new ${x_} looks back to the old one.`], [r6(Q[0] - p[0]), `That is how far it moved. What is ${x_} <b>multiplied</b> by?`], [-n, "Check the sign."]] }[m];
    add("num", `What is ${L}?`, { c:"Compare the two heights.", b:"How far did it go across, and which way?", k:"What do you multiply the old height by?", a:`Which number turns the new ${x_} into the old one?` }[m], { V, nw:true, arr:"one", one:p, W:V, ask:optsAsk(`${eq}. What is ${L}?`, num, v => EQ0(`${L} = ${nv(v)}`)), w:[{ h:EQ0({ c:`${nv(p[1])} + ${L} = ${nv(Q[1])}`, b:`${nv(Q[0])} ${MINUS} ${L} = ${nv(p[0])}`, k:`${L} × ${nb(p[1])} = ${nv(Q[1])}`, a:`${L} × ${nb(Q[0])} = ${nv(p[0])}` }[m]), gate:"num" }, { h:EQ0(`${L} = ${GR(nv(n))}`), gate:"num" }] });
    const fin = [[V, { c:"Yes.", b:n < 0 ? `Yes: ${L} is ${nv(n)}, so it is ${EQ0(`${x_} + ${an1(n)}`)}. Left ${an1(n)}.` : `Yes. Right ${an1(n)}.`, k:"Yes.", a:`Yes: ${n > 1 ? `it is ${n === 2 ? "half" : "a quarter"} as wide` : "it is twice as wide"}.` }[m] + (sh ? "" : ` That is ${EQ0(`${y_} = ${mvRH(g.r, V)}`)}.`)]].concat(slipV(m, n).map(o => MV(o)).filter(W => !g.r || !mvEqual(g.f, V, W)).map(W => [W, slipW(m, n, W)]));
    add("rule", "Write the rule", `Put ${EQ0(`${L} = ${nv(n)}`)} into ${eq}.`, { V, nw:true, arr:"one", one:p, W:V, ask:optsAsk("Which rule is it?", fin), w:[{ h:F_(V) + (sh ? "" : `, or ${EQ0(`${y_} = ${mvRH(g.r, V)}`)}`), ans:true, gate:"rule" }] });
    add("chk", "Check the other points", mvDoes(V), { dur:1800, V, nw:true, arr:"all", say:mvDoes(V), w:[{ h:() => ptTab(R, V, null), tab:true }] });
    if(set.what){
      const P = m === "a" ? [n > 1 ? 8 : 6, 5] : m === "k" ? [7, n === .5 ? 8 : 6] : [10, 6], old = mvFrom(V, P), fw = mvMap(V, P), G_ = F2 => EQ0(`${y_} = ${mvH(F2, { f:"g" })}`), sl = [[fw, `That goes forwards. You know the <b>new</b> point, so go back to the old one.`]].concat(m === "k" && n === -1 ? [[[-P[0], P[1]], `The height changes sign, not ${x_}.`], [P, "The height changes sign."]] : [[P, `That is the point on ${G_(V)}.`], [mvFrom(V1({ c:"b", b:"c", k:"a", a:"k" }[m], n), P), m === "c" || m === "k" ? `The number is outside the brackets, so only the height changes.` : `The number is inside the brackets, so only ${x_} changes.`]]);
      add("rev", "A graph you can’t see", `${LV("g")} is a different function. You don’t need its graph.`, { V, nw:true, hide:true, rv:[old, P], ask:Object.assign({ q:`${PTi(P)} is on ${G_(V)}. Which point must be on ${G_(id0)}?`, ms:1500 }, optsV([[old, `Yes: ${{ c:`take the ${n > 0 ? "+" : MINUS} ${an1(n)} back off: ${EQ0(`${nv(P[1])} ${n > 0 ? MINUS : "+"} ${an1(n)} = ${nv(old[1])}`)}`, k:`${EQ0(`${nv(n)} × ${nb(old[1])} = ${nv(P[1])}`)}`, b:`${EQ0(`${nv(P[0])} ${n > 0 ? MINUS : "+"} ${an1(n)} = ${nv(old[0])}`)}, so it looks at ${fx("g", nv(old[0]))}`, a:`${EQ0(`${nv(n)} × ${nv(P[0])} = ${nv(old[0])}`)}, so it looks at ${fx("g", nv(old[0]))}` }[m]}.`]].concat(sl), PTi)), w:[{ h:`${PTi(P)} came from ${GR(PTi(old))}`, gate:"rev" }] });
      if(g.D) add("dr", "Domain and range", `Back to ${F_(V)}.`, drAsk(g, V));
    }
    add("live", "Explore", { c:"Drag the purple graph up or down.", b:"Drag the purple graph across.", k:"Drag the purple graph up or down to stretch it.", a:"Drag the purple graph across to squeeze it or stretch it." }[m] + " Or match the pink graph.", { dur:900, V, nw:true, side:liveCard, sideKey:"live" });
  }
  const isKey = (g, p) => g.t === "eq" && !g.own && p === g.key;

  /* ---------------- tab 5 ---------------- */
  /* add or multiply, outside or inside: the four moves in one table. n of the four are filled in */
  const four2 = on => `<table class="cmp f22"><tr><th></th><th>Outside: ${C_("the height")}</th><th>Inside: ${C1("across")}</th></tr><tr><th>Add</th><td class="${on === "c" ? "on" : ""}">${mvH(MV({ c:2 }))}<small>up 2</small></td><td class="${on === "b" ? "on" : ""}">${mvH(MV({ b:-2 }))}<small><b>left</b> 2</small></td></tr><tr><th>Times</th><td class="${on === "k" ? "on" : ""}">${mvH(MV({ k:2 }))}<small>twice as tall</small></td><td class="${on === "a" ? "on" : ""}">${mvH(MV({ a:2 }))}<small><b>half</b> as wide</small></td></tr></table>`;
  const sumAsk = R => ({ ask:{ q:"Which two rules leave every height the same?", ok:"a", opts:[["a", `${mvH(MV({ b:-2 }))} and ${mvH(MV({ a:2 }))}`], ["b", `${mvH(MV({ c:2 }))} and ${mvH(MV({ k:2 }))}`], ["c", `${mvH(MV({ k:2 }))} and ${mvH(MV({ a:2 }))}`]], why:{ a:`Yes: the number is <b>inside</b>, with ${x_}. The points only move across.`, b:"Those are <b>outside</b>: they change the height.", c:`${mvH(MV({ k:2 }))} makes every height twice as big.` } }, w:[{ h:four2(), tab:true, gate:"sum" }, SENT(`Inside works on ${x_}, so it goes the other way from what you might expect.`, { gate:"sum" })] });
  function stepsFour(add, q, R, set){
    const { g, Vs, ord } = R, nm = i => "ABCD"[ord.indexOf(i)], H = [0, 1, 2, 3].map(i => nm(i));
    const why = (i, j) => { const V = Vs[i], W = Vs[j]; return i === j ? `Yes: ${mvDoes(V).replace(/\.$/, "").replace(/^E/, "e")}.` : `${H[j]} is ${mvWord(W)}. ${{ c:`Here the number is outside: ${mvWord(V)}.`, b:`Here ${x_} looks ${V.b > 0 ? "back" : "ahead"}, so it moves ${V.b > 0 ? "right" : "left"}.`, k:"Here every height is multiplied.", a:V.a === -1 ? `Here ${x_} changes sign.` : `Here each ${x_} is divided by ${nv(V.a)}.` }[mvName(V)]}`; };
    add("see", "One graph, four moves", `The dashed graph is ${F_(id0)}, the same in all four pictures.`, { say:"Look for one corner<br>in each picture. Where did it go?", V:id0 });
    [0, 1, 2].forEach(i => { const left = [0, 1, 2, 3].filter(j => j >= i).sort((a, b) => ord.indexOf(a) - ord.indexOf(b)); add("m" + (i + 1), `Find ${mvH(Vs[i])}`, "Click a picture, or a letter on the card.", { four:i, ask:{ q:`Which graph is ${F_(Vs[i])}?`, ok:"v" + i, keep:true, ms:900, opts:left.map(j => ["v" + j, H[j]]), why:Object.fromEntries(left.map(j => ["v" + j, why(i, j)])) }, w:[{ h:`${H[i]}: ${F_(Vs[i])}, ${mvWord(Vs[i])}`, gate:"m" + (i + 1) }] }); });
    add("last", "One left", `Check it: ${mvDoes(Vs[3])}`, { four:3, say:`${H[3]} must be<br>${F_(Vs[3])}`, w:[{ h:`${H[3]}: ${F_(Vs[3])}, ${mvWord(Vs[3])}` }] });
    if(set.what) add("sum", "Inside or outside?", "Look at where the number is.", Object.assign({ four:4 }, sumAsk(R)));
    add("live", "Explore", "Choose a move and a number. Can you match the pink graph?", { dur:900, V:Vs[0], nw:true, side:liveCard5, sideKey:"live" });
  }
  function stepsPoint(add, q, R, set){
    const { p, Vs } = R; add("see", "Only one point", `${PTi(p)} is on ${F_(id0)}. The rest of the graph is hidden.`, { say:`${PTi(p)} is on ${F_(id0)}`, w:[{ h:EQ0(`${fx("f", nv(p[0]))} = ${nv(p[1])}`) }] });
    Vs.forEach((V, i) => { const m = mvName(V), n = V[m], Q = mvMap(V, p); add("p" + (i + 1), `${mvH(V)}`, "ck".includes(m) ? "Outside the brackets: what happens to the height?" : `Inside the brackets: which ${x_} looks at ${nv(p[0])}?`, { np:i, ask:Object.assign({ q:`Which point must be on ${F_(V)}?`, ms:1300 }, optsV([[Q, `Yes: ${whyP(m, n, p)}`]].concat(slips(m, n, p)), PTi)), w:[{ h:`${F_(V)}: ${GR(PTi(Q))}`, gate:"p" + (i + 1) }] }); });
    if(set.what) add("sum", "Inside or outside?", "Look at the four arrows.", Object.assign({ np:4 }, sumAsk(R)));
    add("live", "Explore", "Choose a move and a number. Can you match the pink graph?", { dur:900, V:Vs[0], nw:true, side:liveCard5, sideKey:"live" });
  }
  const inWords = V => { const m = mvName(V), n = V[m]; return m === "c" || m === "b" ? `Move it ${an1(n)} ${dirW(m, n)}.` : m === "k" ? (n === -1 ? "Flip it over the x-axis." : n > 1 ? "Make every height twice as big." : "Make every height half as big.") : n === -1 ? "Flip it over the y-axis." : n > 1 ? "Make it half as wide, squeezed towards the y-axis." : "Make it twice as wide, stretched from the y-axis."; };
  function stepsWords(add, q, R, set){
    const { g, Vs } = R; add("see", "Say it with a rule", `This is ${F_(id0)}. Someone tells you how to move it.`, { V:id0, say:`${F_(id0)}` });
    Vs.forEach((V, i) => { const m = mvName(V), n = V[m]; add("w" + (i + 1), inWords(V).replace(/\.$/, ""), i ? `Start again from ${F_(id0)}.` : "Is it the height that changes, or the input?", { V, nw:true, fresh:true, arr:"all", ask:optsAsk(`${inWords(V)} Which rule does that?`, [[V, `Yes. ${mvDoes(V)}`]].concat(slipV(m, n).map(o => MV(o)).map(W => [W, slipW(m, n, W)]))), w:[{ h:`${F_(V)}: ${mvWord(V)}`, gate:"w" + (i + 1) }] }); });
    if(set.what) add("sum", "Inside or outside?", "Look at where the number is.", Object.assign({ V:Vs[3], nw:true, arr:"all" }, sumAsk(R)));
    add("live", "Explore", "Choose a move and a number. Can you match the pink graph?", { dur:900, V:Vs[3], nw:true, side:liveCard5, sideKey:"live" });
  }
  const EQw = t => EQ0(t).replace("nw eqn", "eqn");   /* a long one may go onto a second line */
  /* two moves at once (Going further) */
  function stepsTwo(add, q, R, set){
    const { g, V, p } = R, nm = nmP(g, p), Q = mvMap(V, p), one = Object.keys(R.b.V), mix = V.c && V.k !== 1, [m1, m2] = V.b ? ["b", V.c ? "c" : "k"] : ["k", "c"], V1_ = V1(m1, V[m1]), v2 = V1(m2, V[m2]), P1 = mvMap(V1_, p), wrong = MV(m2 === "c" ? (mix ? { k:V.k, c:V.c * V.k } : { b:-V.b, c:V.c }) : { b:-V.b, k:V.k }), alt = MV(m2 === "c" ? (mix ? { k:V.k } : { c:V.b, b:V.c }) : { b:V.b, c:V.k });
    add("see", "Two moves", `${F_(V)} has two numbers in it.`, { V:id0, say:F_(V), w:[{ h:F_(V) }] });
    const T = (a, b) => `${cap(mvWord(a))}, then ${mvWord(b)}`; add("what", "Read the rule", "One number at a time: inside or outside, add or multiply?", { V:id0, ask:optsAsk("Which two moves are they?", [[[V1_, v2], m1 === "b" ? `Yes: the number inside moves it across, and the number outside changes the height.` : "Yes: both numbers are outside the brackets, so both change the height."], [[m1 === "b" ? V1("b", -V.b) : V1("a", V.k), v2], m1 === "b" ? `Inside the brackets, ${x_} looks ${V.b > 0 ? "back, so it moves right" : "ahead, so it moves left"}.` : "The number to multiply by is outside the brackets, so it changes the height."], [[V1_, m2 === "c" ? V1("c", -V.c) : V1("k", 1 / V.k)], m2 === "c" ? `${V.c > 0 ? "+" : MINUS} ${an1(V.c)} moves it ${dirW("c", V.c)}.` : `Every height is multiplied by ${nv(V.k)}.`]], z => T(...z)) });
    add("m_1", `First: ${mvWord(V1_)}`, mvDoes(V1_), { dur:1600, V:V1_, nw:true, arr:"all", say:`${F_(V1_)}<br>${mvWord(V1_)}`, w:[{ h:`${nm} ${PTi(p)} → ${PTi(P1)}` }] });
    add("m_2", `Then: ${mvWord(v2)}`, "Now the second move.", { dur:1600, V, nw:true, arr:"all", say:`${F_(V)}<br>${mvWord(v2)}`, w:[{ h:`${PTi(P1)} → ${GR(PTi(Q))}` }] });
    if(set.what){ const rev = mix ? mvMap(MV({ k:V.k, c:V.c * V.k }), p) : Q; add("ord", "Does the order matter?", mix ? `Try ${nm} both ways. Its height is ${nv(p[1])}.` : `One move goes across. The other changes the height.`, { V, nw:true, ask:{ q:`What if you ${m2 === "c" ? `go ${mvWord(v2)}` : `multiply the heights by ${nv(V.k)}`} first?`, ok:"a", ms:1300, opts:mix ? [["a", "A different graph"], ["b", "The same graph"]] : [["a", "The same graph"], ["b", "A different graph"]], keep:true, why:mix ? { a:`Yes: ${EQw(`${nv(V.k)} × (${nv(p[1])} ${V.c > 0 ? "+" : MINUS} ${an1(V.c)}) = ${nv(rev[1])}`)}, not ${nv(Q[1])}. The rule multiplies <b>first</b>, then ${V.c > 0 ? "adds" : "takes away"}.`, b:`Try ${nm}: ${EQw(`${nv(V.k)} × (${nv(p[1])} ${V.c > 0 ? "+" : MINUS} ${an1(V.c)}) = ${nv(rev[1])}`)}, not ${nv(Q[1])}.` } : { a:`Yes: one changes only ${x_}, and the other changes only the height, so they can’t get in each other’s way.`, b:`Try ${nm}: ${PTi(p)} goes to ${PTi(Q)} both ways.` } }, w:[SENT(mix ? "Both change the height, so the order matters: multiply first." : "One goes across and one changes the height, so either can go first.", { gate:"ord" })] }); }
    if(set.what) add("dr", "Domain and range", `Compare ${F_(id0)} and ${F_(V)}.`, drTwo(g, V));
    add("live", "Explore", "Use two moves together. Can you match the pink graph?", { dur:900, V, nw:true, side:liveCard5, sideKey:"live" });
  }
  function drTwo(g, V){ const D1 = mvSet(V, g.D, 0), R1 = mvSet(V, g.R, 1), a = drAsk(g, V), d = ivKey(D1) !== ivKey(g.D), r = ivKey(R1) !== ivKey(g.R); if(!(d && r)) return a; a.ask.opts = [["d", "Only the domain"], ["r", "Only the range"], ["n", "Both of them"]]; a.ask.ok = "n"; a.ask.why = { d:`The inputs have changed. Look at the heights as well.`, r:"The outputs have changed. Look at the inputs as well.", n:`Yes: the inputs are ${ivH(D1, "x")} now, and the outputs are ${ivH(R1, "y")}.` }; return a; }

  /* =====================================================================
     THE PICTURES. Each one is read from the step: V the move it ends with, nw, arr, one, tm (see THE STEPS)
     ===================================================================== */
  const EQF = "~y~ = ~f~(~x~)", eqT = V => `~y~ = ${mvT(V)}`, vEnd = k => k > 0 && ST[k] && ST[k].V || id0;
  /* the purple graph moves when the question is answered, not when the step starts */
  const GLIDE = new Set(["opp", "flip", "early", "half", "slow", "w1", "w2", "w3", "w4"]);
  /* where the purple graph is now: { V, on is it there?, z how far this step’s move has got, from, to } */
  function nowV(k){
    const st = ST[k] || {}, id = st.id; if(k === 0) return { V:R0V(), on:S.q.kind === "find", z:1, from:id0, to:id0 }; const from = st.fresh ? id0 : vEnd(k - 1), to = st.V || id0, was = ST[k - 1] && ST[k - 1].nw && !st.fresh, z = GLIDE.has(id) ? rv(k, id) : ease(seg(G.e, .04, .82)), same = mvIs(from, to);
    return { V:same ? to : mvMix(from, to, z), on:!!st.nw && (was || same && !st.fresh || z > 0), z:same ? 1 : z, from, to };
  }
  const R0V = () => S.q.kind === "find" ? S.R.V : id0;
  /* a graph drawn only as far as time t */
  const cutT = (pcs, t) => pcs.filter(p => t > p.a + 1e-6).map(p => t >= p.b - 1e-6 ? p : Object.assign({}, p, { b:t, eb:null }));

  /* ---------------- two drones, level with their graphs ---------------- */
  function droneG(cx, y, w, c, spin, face){
    const h = w * .42, ay = y - h * .66, r = w * .23, q = .62 + .38 * Math.abs(Math.cos(spin)), rot = s => `<ellipse cx="${f1(cx + s * w * .36)}" cy="${f1(ay - h * .3)}" rx="${f1(r * q)}" ry="${f1(w * .035)}" fill="${c}" fill-opacity=".34"/><path d="M${f1(cx + s * w * .36)} ${f1(ay)}v${f1(-h * .3)}" stroke="#334155" stroke-width="${f1(w * .03)}"/>`;
    return `<path d="M${f1(cx - w * .14)} ${f1(y - h * .34)}L${f1(cx - w * .24)} ${f1(y - 1)}M${f1(cx + w * .14)} ${f1(y - h * .34)}L${f1(cx + w * .24)} ${f1(y - 1)}" stroke="#334155" stroke-width="${f1(w * .035)}" stroke-linecap="round"/><path d="M${f1(cx - w * .37)} ${f1(ay)}H${f1(cx + w * .37)}" stroke="#334155" stroke-width="${f1(w * .05)}" stroke-linecap="round"/>${rot(-1)}${rot(1)}<rect x="${f1(cx - w * .19)}" y="${f1(y - h * .92)}" width="${f1(w * .38)}" height="${f1(h * .6)}" rx="${f1(w * .1)}" fill="${c}" stroke="#fff" stroke-width="1.6"/>${face ? `<text x="${f1(cx)}" y="${f1(y - h * .46)}" font-size="${f1(h * .5)}" text-anchor="middle" class="ui" fill="#fff">${face}</text>` : ""}`;
  }
  /* the hall: A in one lane, B (or the video) in the other. t the time on the clock */
  function hallS(sp, F, s, V, t, o){
    const u = G.u, g = o.g, m = o.m, lw2 = s.w / 2, w = Math.min(lw2 * .8, u * 4), xa = s.x + lw2 * .5, xb = s.x + lw2 * 1.5, D = mvSet(V, g.D, 0), f = g.f, F2 = mvFn(V, x => f(clamp(x, 0, 8))), hA = f(clamp(t, 0, 8)), hB = F2(clamp(t, D.lo, D.hi)), vid = m === "a", top = F.y, fl = F.Y(0), oB = o.b == null ? 1 : o.b;
    sp.push(rawS("hall", `<rect x="${f1(s.x)}" y="${f1(top)}" width="${f1(s.w)}" height="${f1(fl - top)}" rx="${f1(u * .4)}" fill="#f1f5f9"/><path d="M${f1(s.x)} ${f1(fl)}H${f1(s.x + s.w)}" stroke="#475569" stroke-width="3.4" stroke-linecap="round"/>`, { z:0 }));
    if(oB > 0){
      if(vid) sp.push(rawS("vid", `<rect x="${f1(xb - lw2 * .48)}" y="${f1(top - 1)}" width="${f1(lw2 * .96)}" height="${f1(fl - top + u * .5)}" rx="${f1(u * .5)}" fill="#fff" stroke="#1e293b" stroke-width="${f1(u * .24)}"/>`, { z:0, o:oB }), txS("vidt", xb, top + u * 1.35, `${V.a >= 1 ? "▶▶" : "▶"} × ${nv(V.a)}`, { cls:"ui", fs:u * .82, c:"#1e293b", fix:true, halo:false, cnt:true, own:true, o:oB }));
      if(V.c > 0){ const y = F.Y(V.c); sp.push(rawS("stage", `<rect x="${f1(xb - lw2 * .42)}" y="${f1(y)}" width="${f1(lw2 * .84)}" height="${f1(fl - y)}" fill="#fed7aa" stroke="#c2410c" stroke-width="2"/><path d="M${f1(xb - lw2 * .42)} ${f1(fl)}L${f1(xb + lw2 * .42)} ${f1(y)}M${f1(xb + lw2 * .42)} ${f1(fl)}L${f1(xb - lw2 * .42)} ${f1(y)}" stroke="#c2410c" stroke-opacity=".35" stroke-width="2"/>`, { z:0, o:oB }), txS("staget", xb, (y + fl) / 2 + u * .32, `${nv(V.c)} m`, { fs:u * .92, c:CO, fix:true, own:true, cnt:true, o:oB })); }
    }
    const lane = (key, x, h, c, face, op) => { sp.push(rawS(key, `<path d="M${f1(x)} ${f1(fl)}V${f1(F.Y(h))}" stroke="${c}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="4 5"/>` + droneG(x, F.Y(h), w, c, o.spin ? t * 9 : .3, face), { z:2, o:op })); };
    lane("dA", xa, hA, CT, "A", 1); if(oB > 0) lane("dB", xb, hB, CP, vid ? "A" : "B", oB);
    return { hA, hB };
  }
  /* the window on step k, part of the way from the last one while the step begins */
  function flyW(k, L){ const R = S.R, at = j => { const s = ST[j] || {}, v = s.V && !mvIs(s.V, id0) ? s.V : R.V; return s.sideKey === "live" ? liveW(L || Object.assign({ q:qKey }, firstLive())) : R.winOf(v); }, B = at(k), t = k > 0 ? ease(seg(G.e, 0, ST[k].lin ? .06 : .6)) : 1, W = t < 1 ? mixW(at(k - 1), B, t) : Object.assign({}, B); W.xl = B.x1 - B.x0 > 13.5 ? 2 : 1; W.yl = B.y1 > 9.5 ? 2 : 1; return W; }
  function planF(k, B, W){ const u = G.u, st = B.w > u * 24 ? u * 8.6 : u * 5.4, ws = Math.max(...ticks(0, W.y1, W.yl).map(v => txW(vs(v), u * .82))) + u * 1.1; return { F:plotF({ x:B.x + st + ws, y:B.y + u * 2.1, w:B.w - st - ws - u * 1.3, h:B.h - u * 5.7 }, W), st, ws }; }
  function scFly(sp, k){
    const q = S.q, R = S.R, { g, m, n } = R, u = G.u, id = idAt(k), e = G.e, live = k === S.step && liveOn(), L = live ? needLive() : null, B = k === 0 ? { x:u * .6, y:u * .6, w:G.W - 1.2 * u, h:G.H - 1.2 * u } : boxNow(k), W = flyW(k, live ? L : null), { F, st, ws } = planF(k, B, W); rcOf(B); G.F = F;
    const N = nowV(k), V = live ? L.V : N.V, on = live || N.on, pcB = mvPcs(g.pcs, V), D = mvSet(V, g.D, 0), T0 = Math.min(0, D.lo), T1 = Math.max(8, D.hi), run = id === "fly" || id === "copy";
    axesS(sp, F, { xg:1, yg:1, xl:W.xl, yl:W.yl, yt:"height (m)", ytx:Math.max(F.X(0) - ws + u * .3, F.x - ws + u * .3) }); { const ts = Math.min(u * .84, 17); sp.push(txS("xt", (F.x + F.R) / 2, F.B + u * 1.7 + ts * 1.15, "time (s)", { cls:"ui", fs:ts, c:COL.line, fix:true, z:2 })); }
    let t = R.tq, ta = 99, tb = 99; if(id === "fly"){ t = 8 * seg(e, .02, .97); ta = e >= 1 ? 99 : t; } else if(id === "copy"){ t = lerp(T0, T1, seg(e, .02, .97)); tb = e >= 1 ? 99 : t; } else if(live) t = L.t; if(k === 0) t = 2;
    const bo = live ? 1 : id === "copy" ? 1 : on ? 1 : 0, vS = id === "copy" ? N.to : V; hallS(sp, F, { x:B.x, w:st }, vS, t, { g, m, b:bo, spin:run && e < 1 || live && S.run });
    const pB = id === "copy" ? mvPcs(g.pcs, N.to) : pcB; if(id !== "fly" || ta > 0) gpS(sp, "f", F, cutT(g.pcs, ta), { c:CT, go:false, dash:on ? "10 7" : null, o:1, ends:false });
    if(on && (id !== "copy" || tb > T0)) gpS(sp, "g", F, cutT(pB, tb), { c:CP, go:false, ends:false });
    /* the place on each graph for this moment */
    const st0 = ST[k] || {}, hA = g.f(t), FB = mvFn(vS, g.f), hB = FB(t), rail = (key, x, y, c, op) => { if(isFinite(y)) sp.push(dotS(key, F.P([x, y]), c, u * .4, { o:op, z:4 })); };
    if(run && e < 1){ if(isFinite(hA)) rail("ta", t, hA, CT, 1); if(id === "copy" && isFinite(hB)) rail("tb", t, hB, CP, 1); }
    if(!run && k > 0 && !live) mvLabS(sp, "lf", F, g.pcs, EQF, CT, { on:on ? pB : null }); if(on && !live && !run && (N.z >= 1 || N.z <= 0)) mvLabS(sp, "lg", F, pB, atS(k, "rule") && !isS(k, "rule") || told("rule") && isS(k, "rule") ? eqT(V) : m === "a" ? "video" : "drone B", CP, { on:g.pcs, cls:told("rule") ? "mt" : "ui" });
    if(live){ if(L.T) gpS(sp, "tg", F, mvPcs(g.pcs, L.T), { c:CB, dash:"4 7", go:false, ends:false, sw:Math.max(3.4, u * .2) }); }
    const mom = st0.tm != null || live && isFinite(t); if(mom){
      const z = id === "look" ? rv(k, "look") : 1, x = t, cc = COL.start; sp.push(lnS("vt", [F.X(x), F.B], [F.X(x), F.y + u * .4], "#94a3b8", { sw:2, dash:"4 6", z:1 })); if(!live) axC(sp, "vx", F, 0, x, nv(x), cc); else pillS(sp, "lx", F.X(x), F.B + u * .1, `${nv(x)} s`, CI);
      const up = V.b === 0 && V.a === 1; if(isFinite(hA) && (up || z < 1 || live)) rail("pa", x, hA, CT, 1); if(isFinite(hB) && z > 0) rail("pb", x, hB, CP, z);
      if(z > 0 && isFinite(hB) && !mvIs(V, id0)){ if(up){ if(isFinite(hA) && Math.abs(hB - hA) > .05) arrowTo(sp, "ar", F, [x, hA], [x, hB], z, V.c ? `+ ${nv(V.c)}` : `× ${nv(V.k)}`, CO); } else { const x2 = mvBack(V, x); if(x2 >= -1e-9 && x2 <= 8 + 1e-9 && Math.abs(x2 - x) > .05){ arrowTo(sp, "ar", F, [x, hB], [x2, hB], z, V.b ? `${V.b > 0 ? MINUS : "+"} ${an1(V.b)}` : `× ${nv(V.a)}`, CI); if(z > .9){ rail("po", x2, hB, CT, 1); if(!live) axC(sp, "vo", F, 0, x2, nv(x2), CT); } } } }
    }
    if(id === "gap"){ const z = rv(k, "gap"); if(z > 0) mvArrS(sp, "gp", F, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(x => [x, g.f(x)]), V, z, { r:u * .1, lab:`${nv(n)} m`, li:8 }); }
    if(id === "zero"){ const z = rv(k, "zero"); if(z > 0) mvArrS(sp, "zr", F, [[0, 0], [8, 0]], V, z, {}); }
    if(id === "long"){ const z = rv(k, "long"); axC(sp, "l8", F, 0, 8, "8", CT); if(z > 0){ axC(sp, "lT", F, 0, 8 / n, nv(8 / n), CP, { s:{ o:z } }); sp.push(dotS("ld", F.P([8 / n, 0]), CP, u * .42, { o:z, z:4 })); arrowTo(sp, "la", F, [8 / n, 0], [8, 0], z, `× ${nv(n)}`, CI, -1); } }
    shadeS(sp, F, k, g, V, pcB);
  }
  /* an arrow with a word beside it */
  function arrowTo(sp, key, F, p, q, z, lab, c, up){
    const u = G.u, A = F.P(p), B = F.P(q), d = unit2(A, B), L = dist(A, B), r = Math.min(u * .5, L * .25), a = [A[0] + d[0] * r, A[1] + d[1] * r], b0 = [B[0] - d[0] * r, B[1] - d[1] * r], b = lerp2(a, b0, z); if(dist(a, b) > 2) sp.push(linS(key, a, b, c, { sw:Math.max(3, u * .2), z:3, own:true, fi:[0, .01] }));
    if(lab){ const m = lerp2(A, B, .5), v = Math.abs(d[1]) > .5, w = txW(lab, u * 1.06); sp.push(txS(key + "t", v ? m[0] + u * .5 + w / 2 : m[0], v ? m[1] + u * .35 : m[1] - u * .5, lab, { fs:u * 1.06, c, o:seg(z, .5, 1), z:4, pri:8, cnt:true, alts:v ? [{ x:m[0] - u * .5 - w / 2, y:m[1] + u * .35, pen:2 }] : [{ x:m[0], y:m[1] + u * 1.2, pen:2 }, { x:m[0] + L * .25, y:m[1] - u * .5, pen:4 }, { x:m[0] - L * .25, y:m[1] - u * .5, pen:4 }] })); }
  }
  /* the domain and the range of the new graph, as shadows on the axes */
  function shadeS(sp, F, k, g, V, pcs){
    const st = ST[k] || {}; if(!st.sh) return; const t = rv(k, "dr"); if(t <= 0) return; const D = mvSet(V, g.D, 0), Y = mvSet(V, g.R, 1), P = pcs.flatMap(pc => runsOf(F, pc)).flatMap(r => r.P), lit = i => { const v = P.map(p => p[i]), lo = Math.min(...v), hi = Math.max(...v), out = []; for(let j = 0; j <= 22; j++){ const w = lerp(lo, hi, j / 22); out.push(P.reduce((b, p) => Math.abs(p[i] - w) < Math.abs(b[i] - w) ? p : b, P[0])); } return out; };
    if(P.length){ if(F.pl) endNear(F, g.pts.concat(g.pts.map(p => mvMap(V, p)))); shadS(sp, "sx", F, 0, D, lit(0), seg(t, 0, .55), { lab:seg(t, .45, .55) }); shadS(sp, "sy", F, 1, Y, lit(1), seg(t, .45, 1), { lab:seg(t, .9, 1) }); }
  }

  /* ---------------- a graph and its move, on the plane ---------------- */
  function scMove(sp, k){
    const q = S.q, R = S.R, u = G.u, id = idAt(k), live = k === S.step && liveOn(), L = live ? needLive() : null, st = ST[k] || {}, g = live ? L.G : R.g, W = live ? liveW(L) : R.win, F = planeNow(k, W); G.F = F; planeS(sp, F, {});
    const N = nowV(k), V = live ? L.V : N.V, on = live ? L.mode !== "draw" : N.on, eq = g.t === "eq", hid = st.hide ? 1 - ease(seg(G.e, 0, .5)) : 1, sett = live || N.z >= 1 || N.z <= 0;
    if(live && L.mode === "draw"){ L.st.forEach((s, i) => { if(s.length > 1) sp.push(plS("dr" + i, s.map(p => F.P(p)), CT, { sw:lw(), z:2 })); }); const bad = L.bad; if(bad != null) sp.push(lnS("bad", [F.X(bad), F.y + 3], [F.X(bad), F.B - 3], CB, { sw:3, z:3 })); return; }
    if(!g) return;
    const pn = on ? mvPcs(g.pcs, V) : []; if(hid > 0){ gpS(sp, "f", F, g.pcs, { c:CT, dash:on ? "10 7" : null, o:hid, ends:!on || !eq }); if(live && L.T) gpS(sp, "tg", F, mvPcs(g.pcs, L.T), { c:CB, dash:"4 7", sw:Math.max(4, u * .26), ends:false, go:false }); if(on) gpS(sp, "g", F, pn, { c:CP, o:hid }); }
    /* the points: corners have names */
    const pts = g.pts, nmd = !eq && !live, P1 = st.one, hot = P1 && !live ? P1 : null, qz = id === "pt" ? rv(k, "pt") : 0, arrAll = st.arr === "all" || live;
    if(hid > 0) pts.forEach((p, i) => { const is = hot === p, big = is && id !== "see"; if(live && on){ sp.push(dotS("p" + i, F.P(p), CT, u * .26, { o:.7 })); return; } const h = (nmd ? NAME[i] : "") + (big ? (nmd ? " " : "") + PTn(p) : ""); ptS(sp, "p" + i, F, p, { h, c:CT, r:u * (is ? .42 : .32), o:hid * (eq && !is && !arrAll ? .5 : 1), pri:is ? 8 : 4, off:eq ? [p[0] < 0 ? -1 : 1, 1] : [p[0] < (F.x0 + F.x1) / 2 ? -1 : 1, -1] }); });
    if(id === "pt" && hot && qz <= 0) sp.push(rawS("ring", `<circle cx="${f1(F.X(hot[0]))}" cy="${f1(F.Y(hot[1]))}" r="${f1(u * .9)}" fill="none" stroke="${CB}" stroke-width="2.6" stroke-dasharray="5 4"/>`, { z:3 }));
    const Qs = (p, i, z, big) => { const Q = mvMap(id === "pt" ? st.W : V, p); if(Q[0] < F.x0 || Q[0] > F.x1 || Q[1] < F.y0 || Q[1] > F.y1) return; ptS(sp, "q" + i, F, Q, { h:(nmd ? NAME[i] + "′" : "") + (big && sett ? (nmd ? " " : "") + PTn(Q) : ""), c:id === "pt" ? COL.ans : CP, r:u * (big ? .42 : .32), o:z, pri:big ? 8 : 4, off:[Q[0] < (F.x0 + F.x1) / 2 ? -1 : 1, 1] }); };
    if(id === "pt" && qz > 0){ mvArrS(sp, "ar", F, [hot], st.W, qz, { together:true, lab:labA(st.W) }); if(qz > .85) Qs(hot, pts.indexOf(hot), seg(qz, .85, 1), true); }
    else if(on && hid > 0 && !live){
      const mz = id === "match" ? rv(k, "match") : 1, same = mvIs(V, id0);
      if(arrAll && !same) mvArrS(sp, "ar", F, pts, V, 1, { still:sett && ["still", "opp", "every", "flip", "chk"].includes(id) && (id !== "still" || rv(k, "still") > .5), r:u * .42 });
      if(st.arr === "one" && hot) mvArrS(sp, "ar", F, [hot], V, 1, { lab:told("num") || id === "chk" ? labA(V) : null });
      if(id === "match" && mz > 0) mvArrS(sp, "ar", F, [hot], V, mz, { together:true });
      if(!same) pts.forEach((p, i) => { const is = hot === p, find = q.kind === "find" && !atS(k, "chk"); if(find && !(is && (atS(k, "num") || mz > .85 && id === "match"))) { if(!eq){ const Q = mvMap(V, p); sp.push(dotS("q" + i, F.P(Q), CP, u * .32, { z:3 })); } return; } if(eq && !arrAll && !is) return; Qs(p, i, 1, is); });
    }
    if(live && on && !L.T) mvArrS(sp, "ar", F, pts, V, 1, { still:false, r:u * .3, o:.75 });
    /* the names of the graphs */
    if(hid > 0 && k > 0){ const KP = live ? [] : g.pts.concat(on ? g.pts.map(p => mvMap(V, p)) : []); mvLabS(sp, "lf", F, g.pcs, EQF, CT, { on:on && !live ? pn : null, o:hid, pts:KP }); if(on && !live && sett && !mvIs(V, id0)) mvLabS(sp, "lg", F, pn, q.kind === "find" && !(atS(k, "rule") && (k > IDX.rule || told("rule"))) ? { c:"~y~ = ~f~(~x~)[o] + ~c~[/]", b:"~y~ = ~f~(~x~[b] − ~b~[/])", k:"~y~ = [o]~k~[/]~f~(~x~)", a:"~y~ = ~f~([b]~a~[/]~x~)" }[R.m] : eqT(V), CP, { on:g.pcs, o:hid, pts:KP }); }
    if(st.hide){ const [o0, P] = st.rv, z = rv(k, "rev"), op = 1 - hid, w = winOf([o0, P, [0, 0]], { pad:2, min:[10, 9] }); /* the hidden graph: only its two points, on a plane of their own */ sp.length = 0; const F2 = planeNow(k, w); G.F = F2; planeS(sp, F2, { key:"2" }); ptS(sp, "rq", F2, P, { h:PTn(P), c:CP, r:u * .42, pri:8, off:[1, -1] }); if(z > 0){ if(dist(o0, P) > .01) arrowTo(sp, "ra", F2, P, o0, z, "", "cb".includes(R.m) ? (R.m === "c" ? CO : CI) : R.m === "k" ? CO : CI); if(z > .85) ptS(sp, "ro", F2, o0, { h:PTn(o0), c:COL.ans, r:u * .42, pri:8, off:[o0[0] <= P[0] ? -1 : 1, o0[1] <= P[1] ? 1 : -1], o:seg(z, .85, 1) }); } return; }
    shadeS(sp, F, k, g, V, pn); if(id === "ord" && S.R.b.V.c && S.R.b.V.k){ const z = rv(k, "ord"), b = S.R.b.V, U = MV({ k:b.k, c:b.c * b.k }); if(z > 0) gpS(sp, "ox", F, mvPcs(g.pcs, mvMix(V, U, z)), { c:CB, dash:"4 7", sw:Math.max(3.4, u * .2) }); }
    /* the first time it moves, the purple graph is seen leaving the dashed one */
    if(!live && on && st.nw && !st.ask && !(ST[k - 1] || {}).nw) sp.forEach(s => { if(/^(g\d|ggo|g\d*[ab]$|ar|q)/.test(s.k)) s.fi = [0, .1]; });
    if(live && on){ const h = grip(L); if(h && h[0] > F.x0 && h[0] < F.x1 && h[1] > F.y0 && h[1] < F.y1) sp.push(hdlS("grip", F.P(h), CP, u * .52)); }
  }
  const labA = V => { const m = mvName(V); return m === "c" ? `${V.c > 0 ? "+" : MINUS} ${an1(V.c)}` : m === "k" ? `× ${nb(V.k)}` : ""; };

  /* ---------------- four pictures of the same graph ---------------- */
  function scFour(sp, k){
    const R = S.R, u = G.u, id = idAt(k), st = ST[k] || {}, B = k === 0 ? { x:0, y:0, w:G.W, h:G.H } : boxNow(k), gp = u * .7, two = B.w / B.h < 2.6 || k > 0 && B.w < 520, nx = two ? 2 : 4, ny = two ? 2 : 1, w = (B.w - gp * (nx - 1)) / nx, h = (B.h - gp * (ny - 1)) / ny, u0 = G.u; rcOf(B); G.pics = [];
    R.ord.forEach((i, j) => {
      const b = { x:B.x + (j % nx) * (w + gp), y:B.y + Math.floor(j / nx) * (h + gp), w, h }, V = R.Vs[i], done = k > 0 && st.four != null && (i < st.four || i === st.four && (id === "last" || rv(k, id) > 0) || st.four > 3), z = i === st.four && id !== "last" ? rv(k, id) : 1, cur = i === st.four && done;
      G.u = u0 * .84; const F = planeAt(b, R.win); planeS(sp, F, { key:"p" + j, names:false, nums:h > u0 * 11, paper:done ? "#f7fef9" : "#fff" }); gpS(sp, "f" + j, F, R.g.pcs, { c:CT, dash:"8 6", ends:false }); gpS(sp, "g" + j, F, mvPcs(R.g.pcs, V), { c:CP, ends:false }); if(done && z > 0) mvArrS(sp, "a" + j, F, R.g.pts, V, z, { r:u0 * .2, still:false }); G.u = u0;
      if(k > 0){ const s = u0 * 1.5; sp.push(rawS("n" + j, `<rect x="${f1(b.x + 5)}" y="${f1(b.y + 5)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(u0 * .4)}" fill="${done ? "#15803d" : "#334155"}"/><text x="${f1(b.x + 5 + s / 2)}" y="${f1(b.y + 5 + s * .72)}" text-anchor="middle" font-size="${f1(u0 * 1.06)}" class="ui" fill="#fff">${"ABCD"[j]}</text>${cur ? `<rect x="${f1(b.x + 1)}" y="${f1(b.y + 1)}" width="${f1(w - 2)}" height="${f1(h - 2)}" rx="${f1(u0 * .5)}" fill="none" stroke="#16a34a" stroke-width="3"/>` : ""}`, { z:4 })); if(done){ const t = eqT(V), fs = Math.min(u0 * 1.05, (w - s - 20) / txW(t, 1)), W = txW(t, fs); sp.push(txS("e" + j, b.x + 5 + s + 7 + W / 2 + fs * .3, b.y + 5 + s * .72, t, { fs, c:COL.ink, bg:"#fff", bc:"#86efac", fix:true, o:z, z:4 })); } G.pics.push(Object.assign({ v:"v" + i }, b)); }
    });
  }
  /* ---------------- one point, four moves ---------------- */
  function scPoint(sp, k){
    const live = k === S.step && liveOn(); if(live){ scMove(sp, k); return; }
    const R = S.R, u = G.u, st = ST[k] || {}, F = planeNow(k, R.win), p = R.p; G.F = F; planeS(sp, F, {}); const n = st.np == null ? -1 : st.np;
    ptS(sp, "p", F, p, { h:PTn(p), c:CT, r:u * .46, pri:9, off:[-1, 1] });
    R.Vs.forEach((V, i) => { if(k === 0 || i > n) return; const z = i < n ? 1 : rv(k, "p" + (i + 1)); if(z <= 0) return; const cur = i === n, op = cur || n > 3 ? 1 : .5, m = mvName(V), Q = mvMap(V, p), c = "ck".includes(m) ? CO : CI, sh = R.Vs.filter((W, j) => j < i && "ck".includes(mvName(W)) === "ck".includes(m) && Math.sign(mvMap(W, p)["ck".includes(m) ? 1 : 0] - p["ck".includes(m) ? 1 : 0]) === Math.sign(Q["ck".includes(m) ? 1 : 0] - p["ck".includes(m) ? 1 : 0])).length, A = F.P(p), Bq = F.P(Q), off = sh * u * .5, P1 = "ck".includes(m) ? [[A[0] + off, A[1]], [Bq[0] + off, Bq[1]]] : [[A[0], A[1] + off], [Bq[0], Bq[1] + off]], d = unit2(...P1), r = u * .5;
      if(dist(A, Bq) > 1) sp.push(linS("ar" + i, [P1[0][0] + d[0] * r, P1[0][1] + d[1] * r], lerp2(P1[0], [P1[1][0] - d[0] * r, P1[1][1] - d[1] * r], z), c, { sw:Math.max(3, u * .2), o:op, z:3, own:true }));
      if(z > .85) ptS(sp, "q" + i, F, Q, { h:cur ? PTn(Q) : mvT(V), c:cur ? COL.ans : c, r:u * .4, o:op * seg(z, .85, 1), lo:cur ? 1 : 1, pri:7, off:"ck".includes(m) ? [1, Q[1] < p[1] ? 1 : -1] : [Q[0] < p[0] ? -1 : 1, -1] }); });
  }
  function sceneRaw(k){
    const sp = []; G.rc = null; G.F = null; G.hits = []; G.pics = []; const K = S.R.kind || S.q.kind, L = k === S.step && liveOn() ? needLive() : null;
    if(K === "fly" && !(L && L.gid !== S.q.g)) scFly(sp, k); else if(K === "four" && !L) scFour(sp, k); else if(K === "point") scPoint(sp, k); else scMove(sp, k); return sp;
  }

  /* =====================================================================
     EXPLORE: drag the purple graph, choose a graph, draw one, match the pink one
     ===================================================================== */
  const KSV = [-3, -2, -1, -.5, .5, 1, 1.5, 2, 3], ASV = [.25, .5, 1, 2, 3, 4], ASN = [-2, -1, -.5].concat(ASV), INTS = (a, b) => [...Array(b - a + 1).keys()].map(i => a + i);
  const isFly = L => !!FL[L.gid];
  /* the numbers a move can have here */
  function numsOf(L, m){ if(isFly(L)){ const top = L.G.R.hi; return m === "c" ? [0, 1, 2, 3, 4] : m === "b" ? INTS(-2, 6) : m === "k" ? [.5, 1, 1.5, 2].concat(top <= 4 ? [3] : []) : [.5, 1, 2, 4]; } return m === "c" ? INTS(-7, 8) : m === "b" ? INTS(-8, 8) : m === "k" ? KSV : S.set.hard ? ASN : ASV; }
  function liveW(L){
    if(isFly(L)){ const m = L.m, H = L.G.R.hi, y1 = m === "c" ? H + 4.8 : m === "k" ? H * Math.max(...numsOf(L, "k")) + .9 : H + 1, x1 = m === "b" ? 14.7 : m === "a" ? 16.7 : 8.7; return { x0:m === "b" ? -2.4 : 0, x1, y0:0, y1, xl:x1 > 12 ? 2 : 1, yl:y1 > 9.5 ? 2 : 1 }; }
    return G.wide ? { x0:-9.4, x1:9.4, y0:-6.4, y1:9.2 } : { x0:-7.4, x1:7.4, y0:-6.4, y1:9.2 };
  }
  function needLive(){ if(S.live && S.live.q === qKey) return S.live; S.live = Object.assign({ q:qKey }, firstLive()); return S.live; }
  function firstLive(){
    const q = S.q, R = S.R, st = ST[lastStep()], g = R.g || gOf("s2"), V = st.V || id0, m = q.tab < 5 ? R.m : mvName(V).length === 1 && mvName(V) !== "+" ? mvName(V) : V.b ? "b" : "k"; return { gid:g.own ? "own" : g.id, G:g, G0:g, V:Object.assign({}, V), m, mode:"move", st:[], bad:null, T:null, t:R.kind === "fly" ? R.tq : null };
  }
  /* the place to hold: a point that the move really moves */
  function grip(L){ const P = L.G.pts, far = i => P.reduce((b, p) => Math.abs(p[i]) > Math.abs(b[i]) && Math.abs(p[0]) < 7 && Math.abs(p[1]) < 7 ? p : b, P[0]), p = L.m === "k" ? far(1) : L.m === "a" ? far(0) : L.G.t === "eq" && !L.G.own ? L.G.key : P[Math.min(P.length - 1, Math.floor(P.length / 2))]; return mvMap(L.V, p); }
  function setN(L, n){ L.V = S.set.hard && S.q.tab === 5 ? MV(Object.assign({}, L.V, { [L.m]:n })) : V1(L.m, n); }
  const hitT = L => L.T && mvEqual(L.G.f, L.V, L.T, -9.13, 15.21);
  function newPink(L){
    const two = S.set.hard && S.q.tab === 5, W = liveW(L), inn = V => L.G.pts.filter(p => { const Q = mvMap(V, p); return Q[0] > W.x0 + .3 && Q[0] < W.x1 - .3 && Q[1] > W.y0 + .3 && Q[1] < W.y1 - .3; }).length >= Math.min(L.G.pts.length, L.G.t === "eq" ? 3 : 9), ok = V => !mvIs(V, id0) && !mvEqual(L.G.f, V, id0, -9.13, 15.21) && !mvEqual(L.G.f, V, L.V, -9.13, 15.21) && !(L.T && mvIs(V, L.T)) && inn(V);
    for(let i = 0; i < 400; i++){ let V; if(two){ const [a, b] = pick([["b", "c"], ["k", "c"], ["b", "k"]]); V = MV({ [a]:pick(numsOf(L, a).filter(v => Math.abs(v) <= 5)), [b]:pick(numsOf(L, b).filter(v => Math.abs(v) <= 5)) }); if(mvName(V) !== "+") continue; } else { const m = S.q.tab === 5 ? pick(["c", "b", "k", "a"]) : L.m; V = V1(m, pick(numsOf(L, m))); } if(ok(V)) return V; } return null;
  }
  const GCH = [["x²", () => EQ0(SQ(x_))], ["|x|", () => EQ0(`|${x_}|`)], ["2^x", () => EQ0(`2<sup>${x_}</sup>`)], ["√x", () => EQ0(RAD(x_))]];
  function drawCard(L){ const n = L.st.length; return `<div class="bigV${!n ? "" : L.bad == null ? " y" : " n"}">${!n ? "Draw a graph" : L.bad == null ? "A function ✓" : "Not a function"}</div>${vsay(!n ? "Use your finger, a pen or the mouse. Go from left to right." : L.bad == null ? "Now you can move it." : `The pink line meets it more than once, so one ${x_} has two heights. Undo that part.`, L.bad == null ? (n ? "good" : "ask") : "ask")}<div class="ovBtns">${chip("use", 1, "Move this graph", " go", !n || L.bad != null)}${chip("undo", 1, "Undo", "", !n)}${chip("rub", 1, "Rub it out", "", !n)}${chip("undraw", 1, "Go back")}</div>`; }
  const LABM = () => ({ c:C_(LV("c")), b:C1(LV("b")), k:C_(LV("k")), a:C1(LV("a")) });
  function stepN(L){ const A = numsOf(L, L.m), v = L.V[L.m], i = A.indexOf(v); return stepr("num", LABM()[L.m], nv(v), i <= 0, i === A.length - 1); }
  function chalH(L){ const hit = hitT(L); return L.T ? `<div class="chal${hit ? " done" : ""}">${hit ? `Matched ✓ ${F_(L.V)}` : S.q.tab === 5 ? (S.set.hard ? "Match the pink graph. It takes two moves." : "Match the pink graph. Which move is it?") : "Match the pink graph."}</div>` : ""; }
  function setHead(L){
    const g = L.G, eq = g.t === "eq", D = g.D && mvSet(L.V, g.D, 0), Y = g.R && mvSet(L.V, g.R, 1);
    return `<div class="bigN sm">${F_(L.V)}</div>${eq && !mvIs(L.V, id0) ? `<div class="eqLine">${EQ0(`${y_} = ${mvRH(g.r, L.V)}`)}</div>` : ""}${vsay(mvIs(L.V, id0) ? "This is the graph you started with. Drag it." : hyX(mvDoes(L.V)))}`;
  }
  const drH = L => { const g = L.G; return g.D && G.H > 440 ? `<div class="dr"><small>Domain</small>${I_(ivH(mvSet(L.V, g.D, 0), "x"))}<small>Range</small>${O(ivH(mvSet(L.V, g.R, 1), "y"))}</div>` : ""; };
  function pickRow(L){ const q = S.q, R = S.R, home = L.G0, hid = home.own ? "own0" : home.id, hn = home.t === "fly" ? "Drones" : home.t === "shape" || home.t === "own" ? "Corners" : null; return `<div class="ovBtns rl">${hn ? chip("g", hid, hn, L.G === home ? " on" : "") : home.own ? chip("g", hid, EQ0(exH(home.r.a)), L.G === home ? " on" : "") : chip("g", "s2", "Corners", L.gid === "s2" ? " on" : "")}${GCH.map(([s, h]) => chip("g", s, h(), L.gid === s ? " on" : "")).join("")}${chip("draw", 1, "Draw", L.gid === "drawn" ? " on" : "")}</div>`; }
  const pinkB = L => { const hit = hitT(L); return L.T ? chip("pink", 1, hit ? "Another one" : "Skip this one", hit ? " go" : "") + chip("pink", 0, "Stop") : chip("pink", 1, "Give me a graph to match"); };
  function nowH(L){ const t = L.t, V = L.V, f = L.G.f, F2 = mvFn(V, f), y = F2(t), b = mvBack(V, t), T = `${nv(r6(Math.round(t * 10) / 10))}`; if(S.run) return `${T} s`; if(L.m === "c" || L.m === "k") return isFinite(f(t)) ? `At ${T} s: ${EQ0(L.m === "c" ? `${nv(f(t))} + ${nv(V.c)} = ${nv(y)}` : `${nv(V.k)} × ${nv(f(t))} = ${nv(y)}`)}` : `At ${T} s: landed`; return isFinite(f(b)) ? `At ${T} s: ${EQ0(`${fx("f", nv(b))} = ${nv(y)}`)}` : `At ${T} s: ${b < 0 ? "not flying yet" : "landed"}`; }
  function liveCard(){
    const L = needLive(); if(L.mode === "draw") return drawCard(L);
    if(isFly(L)) return `${setHead(L)}${stepN(L)}<div class="eqLine" data-dyn="now">${nowH(L)}</div>${chalH(L)}<div class="ovBtns">${chip("play", 1, S.run ? "Stop" : L.m === "a" ? "▶ Play both" : "▶ Fly both", " go")}${pinkB(L)}</div>${pickRow(L)}`;
    return `${setHead(L)}${stepN(L)}${drH(L)}${chalH(L)}<div class="ovBtns">${pinkB(L)}${L.G.t === "eq" ? gBtn : ""}</div>${pickRow(L)}`;
  }
  function liveCard5(){
    const L = needLive(); if(L.mode === "draw") return drawCard(L); const two = S.set.hard, mv = { c:C_(`+ ${LV("c")}`), b:C1(`${MINUS} ${LV("b")}`), k:C_(`× ${LV("k")}`), a:C1(`× ${LV("a")}`) };
    return `${setHead(L)}<div class="mv4"><small>Outside</small>${chip("mv", "c", `<span>${mv.c}</span>`, L.m === "c" ? " on" : "")}${chip("mv", "k", `<span>${mv.k}</span>`, L.m === "k" ? " on" : "")}<small>Inside</small>${chip("mv", "b", `<span>${mv.b}</span>`, L.m === "b" ? " on" : "")}${chip("mv", "a", `<span>${mv.a}</span>`, L.m === "a" ? " on" : "")}</div>${stepN(L)}${L.T ? "" : drH(L)}${chalH(L)}<div class="ovBtns">${pinkB(L)}${L.G.t === "eq" ? gBtn : ""}${mvIs(L.V, id0) ? "" : chip("rst", 1, "Start again")}</div>${pickRow(L)}`;
  }

  /* ---------------- on the grapher: f(x) on one row, the move on the next, and a slider for its number ---------------- */
  function toGrapher(){
    if(!window.MMTBeside) return; const L = needLive(), g = L.G; if(!g.s) return; const V = L.V, two = mvName(V) === "+", m = L.m, sl = (n, lo, hi, st) => ["e", `${n} = ${nv(V[n]).replace("½", "0.5").replace("¼", "0.25").replace("1½", "1.5")}`, 0, 0, { sl:{ lo:String(lo), hi:String(hi), st:String(st) } }], RG = { c:[-8, 8, 1], b:[-8, 8, 1], k:[-3, 3, .5], a:[-3, 4, .5] };
    const ms = two ? ["k", "a", "b", "c"].filter(n => V[n] !== id0[n]) : [m], has = n => ms.includes(n), inn = `${has("a") ? "a" : ""}${has("b") ? (has("a") ? `(x ${MINUS} b)` : `x ${MINUS} b`) : "x"}`;
    window.MMTBeside.open("grapher", [["e", `f(x) = ${g.s}`, 2, 0, {}], ["e", `y = ${has("k") ? "k" : ""}f(${inn})${has("c") ? " + c" : ""}`, 3, 0, {}]].concat(ms.map(n => { const r = sl(n, ...RG[n]); if(n === "k" || n === "a") r[1] = `${n} = ${String(V[n]).replace("-", MINUS)}`; return r; })), { x:0, y:1, a:8, b:8 });
  }

  /* ---------------- hands on the board, and the buttons ---------------- */
  const inPl = p => { const F = G.F; return F && p[0] > F.x - 2 && p[0] < F.R + 2 && p[1] > F.y - 2 && p[1] < F.B + 2; };
  function handDown(p){
    const st = ST[S.step];
    if(!liveOn()){ if(st && st.ask && st.four != null && st.four < 3 && atRest()){ const b = (G.pics || []).find(b => p[0] > b.x && p[0] < b.x + b.w && p[1] > b.y && p[1] < b.y + b.h); if(b && st.ask.opts.some(o => o[0] === b.v)) vote(b.v); } return false; }
    const L = needLive(), F = G.F; if(!F || S.run) return false;
    if(L.mode === "draw"){ if(!inPl(p)) return false; L.st.push([[r6(F.ix(p[0])), r6(F.iy(p[1]))]]); S.drag = { k:"draw", l:p }; return true; }
    if(isFly(L) && p[1] > F.B - 4 && p[1] < F.B + G.u * 2.4 && p[0] > F.x - G.u && p[0] < F.R + G.u){ const at = F.X(L.t), near = Math.abs(p[0] - at) < 50; S.drag = { k:"t", d:near ? p[0] - at : 0 }; if(!near) handMove(p); return true; }
    if(!inPl(p)) return false;
    /* hold the graph anywhere: the nearest place on it that this move can shift */
    const m = L.m, pcs = L.G.pcs; let best = null; pcs.forEach(pc => { const a = Math.max(pc.a, -40), b = Math.min(pc.b, 40); for(let i = 0; i <= 240; i++){ const x = lerp(a, b, i / 240), y = pc.fx(x); if(!isFinite(y) || m === "k" && Math.abs(y) < .6 || m === "a" && Math.abs(x) < .6) continue; const Q = mvMap(L.V, [x, y]); if(Q[0] < F.x0 || Q[0] > F.x1 || Q[1] < F.y0 || Q[1] > F.y1) continue; const d = dist(F.P(Q), p); if(!best || d < best.d) best = { d, o:[x, y], Q }; } });
    if(!best) return false; const A = F.P(best.Q), far = best.d > G.u * 7; if(far) return false; S.drag = { k:"mv", o:best.o, dx:p[0] - A[0], dy:p[1] - A[1] }; return true;
  }
  const nearest = (A, v) => A.reduce((b, n) => Math.abs(n - v) < Math.abs(b - v) ? n : b, A[0]);
  function handMove(p){
    const D = S.drag, L = needLive(), F = G.F; if(!D || !F) return;
    if(D.k === "draw"){ if(dist(p, D.l) < 3) return; D.l = p; L.st[L.st.length - 1].push([r6(clamp(F.ix(p[0]), F.x0, F.x1)), r6(clamp(F.iy(p[1]), F.y0, F.y1))]); return; }
    if(D.k === "t"){ const t = clamp(Math.round(F.ix(p[0] - D.d) * 2) / 2, Math.min(0, Math.ceil(F.x0)), Math.floor(F.x1)); if(t !== L.t) L.t = t; return; }
    const x = F.ix(p[0] - D.dx), y = F.iy(p[1] - D.dy), V = L.V, A = numsOf(L, L.m), [ox, oy] = D.o; let n;
    if(L.m === "c") n = nearest(A, y - V.k * oy); else if(L.m === "b") n = nearest(A, x - ox / V.a); else if(L.m === "k") n = nearest(A, (y - V.c) / oy); else { const w = (x - V.b) / ox; /* by width, so that halving and doubling feel the same */ n = A.reduce((b, a) => Math.abs(1 / a - w) < Math.abs(1 / b - w) ? a : b, A[0]); }
    if(n !== V[L.m]) setN(L, n);
  }
  function judge(L){ L.bad = L.st.length ? firstBad(L.st) : null; }
  function handUp(){ const D = S.drag, L = needLive(); if(!D) return; if(D.k === "draw"){ const s = L.st[L.st.length - 1], X = s.map(p => p[0]); if(s.length < 4 || Math.max(...X) - Math.min(...X) < .8 && L.st.length > 1) L.st.pop(); judge(L); if(L.st.length && L.bad == null && !drawnP(L.st).pcs.length) L.st.pop(); } }
  function handOver(p){ if(!liveOn()){ const st = ST[S.step]; return st && st.ask && st.four != null && st.four < 3 && (G.pics || []).some(b => p[0] > b.x && p[0] < b.x + b.w && p[1] > b.y && p[1] < b.y + b.h && st.ask.opts.some(o => o[0] === b.v)) ? "pointer" : ""; } const L = needLive(), F = G.F; if(L.mode === "draw") return inPl(p) ? "cross" : ""; if(isFly(L) && F && p[1] > F.B && p[1] < F.B + G.u * 2.4) return "grab"; return inPl(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), d = +v; if(S.run && act !== "play"){ S.run = null; if(L.t != null) L.t = S.R.tq; }
    if(act === "num"){ const A = numsOf(L, L.m), i = clamp(A.indexOf(L.V[L.m]) + d, 0, A.length - 1), W = Object.assign({}, L.V); setN(L, A[i]); const to = L.V; L.V = W; goLive({ V:to }, 420); return; }
    if(act === "mv"){ if(v !== L.m){ L.m = v; if(!S.set.hard){ const n = numsOf(L, v); setN(L, { c:2, b:2, k:2, a:2 }[v]); } } }
    else if(act === "g"){ L.G = v === (L.G0.own ? "own0" : L.G0.id) ? L.G0 : gOf(v); L.gid = L.G.own ? "own" : L.G.id; L.T = null; L.t = isFly(L) ? S.R.tq : null; const A = numsOf(L, L.m); if(!A.includes(L.V[L.m])) setN(L, id0[L.m]); }
    else if(act === "draw"){ L.mode = "draw"; L.st = []; L.bad = null; L.T = null; L.was = L.G; } else if(act === "undraw") L.mode = "move"; else if(act === "rub"){ L.st = []; L.bad = null; } else if(act === "undo"){ L.st.pop(); judge(L); }
    else if(act === "use"){ const z = drawnP(L.st); if(!z.pcs.length) return; L.G = { id:"drawn", t:"drawn", pcs:z.pcs, pts:z.pts, D:null, R:null, f:x => { const q = z.pcs.find(c => x >= c.a - 1e-9 && x <= c.b + 1e-9); return q ? q.fx(x) : NaN; } }; L.gid = "drawn"; L.mode = "move"; L.T = null; L.t = null; if(!numsOf(L, L.m).includes(L.V[L.m]) || mvIs(L.V, id0)) setN(L, 2); }
    else if(act === "pink") L.T = d ? newPink(L) : null; else if(act === "rst") L.V = MV();
    else if(act === "play"){ if(S.run){ S.run = null; L.t = S.R.tq; } else { L.t = Math.min(0, mvSet(L.V, L.G.D, 0).lo); S.run = { play:true }; if(reduceMotion){ S.run = null; L.t = S.R.tq; } else wake(); } }
    else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  /* the answers that move in (steps.js), and the drones when they fly in Explore */
  function runStep(dt){
    if(S.run && S.run.rv){ RV.t = Math.min(1, RV.t + dt / (ST[IDX[RV.id]].ask.ms || 1100)); REST.clear(); if(RV.t >= 1) workFit = ""; return RV.t < 1; }
    if(S.run && S.run.play){ const L = needLive(), T = Math.max(8, mvSet(L.V, L.G.D, 0).hi); L.t += Math.min(dt, 60) / 1000 * (T > 10 ? 2.6 : 1.9); if(L.t >= T){ L.t = S.R.tq; return false; } return true; } return false;
  }
  function dynText(k){ return k === "now" ? nowH(needLive()) : null; }
  function liveKey(e){ if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(); if(L.mode === "draw") return false; onAct("num", d); return true; }

  /* ---------------- the question card ---------------- */
  function cardParts(){
    const q = S.q, R = S.R, W = (w, h, u) => cardFig(w, h, u), m = R.m, eq = R.g && R.g.t === "eq", ff = eq ? `This is ${F_(id0)}, where ${ruH(R.g.r)}.` : `This is the graph of ${F_(id0)}.`;
    if(R.kind === "fly") return { t:m === "a" ? "One drone, two speeds" : "Two drones", s:"Made-up flights in a sports hall", slot:{ c:`Drone A flies. Drone B copies it, but takes off from a stage ${nv(R.n)} m high.`, b:`Drone A flies. Drone B copies it, but takes off ${nv(R.n)} seconds later.`, k:`Drone A flies. Drone B copies it, but is always ${R.n > 1 ? "twice" : "half"} as high.`, a:`Someone films drone A, then plays the video at ${R.n > 1 ? "double" : "half"} speed.` }[m], fig:W(470, 236, 11.5), note:"What happens to the graph? What happens to its rule?" };
    if(R.kind === "shape") return { t:"Move the graph", s:`From ${mvH(MV())} to ${mvH(R.V)}`, slot:`This is the graph of ${F_(id0)}. It has no rule, only ${R.g.own ? "your points" : "four corners"}.`, fig:W(470, 236, 11.5), note:`Where is ${F_(R.V)}?` };
    if(R.kind === "eq") return { t:"Move the graph", s:`From ${mvH(MV())} to ${mvH(R.V)}`, slot:ff, fig:W(470, 236, 11.5), note:`What are the rule and the graph of ${F_(R.V)}?` };
    if(R.kind === "find") return { t:"What happened?", s:"Find the missing number", slot:`Dashed: ${eq ? ruH(R.g.r) : F_(id0)}. Purple: ${EQ0(LET[m]())}.`, fig:W(470, 236, 11.5), note:`What is ${LV(m)}?` };
    if(q.kind === "four") return { t:"Which move?", s:"Match the four graphs", slot:`${R.Vs.map(V => mvH(V)).join(", ").replace(/, ([^,]*)$/, " and $1")}`, fig:W(520, 236, 11.5), note:"Which rule goes with which picture?" };
    if(q.kind === "point") return { t:"Only one point", s:"The rest of the graph is hidden", slot:`${PTi(R.p)} is on the graph of ${F_(id0)}.`, fig:W(470, 236, 11.5), note:"Which points must be on the new graphs?" };
    if(q.kind === "words") return { t:"Say it with a rule", s:"From words to a rule", slot:`This is the graph of ${F_(id0)}.`, fig:W(470, 236, 11.5), note:"Someone tells you how to move it. What is the rule?" };
    return { t:"Two moves at once", s:"Going further", slot:`From ${F_(id0)} to ${F_(R.V)}.`, fig:W(470, 236, 11.5), note:"Which moves are they, and does the order matter?" };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALL(){ return ALL; },
      get ASN(){ return ASN; },
      get ASV(){ return ASV; },
      get BAR(){ return BAR; },
      get C1(){ return C1; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CI(){ return CI; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CT(){ return CT; },
      get C_(){ return C_; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EQ(){ return EQ; },
      get EQ0(){ return EQ0; },
      get EQ1(){ return EQ1; },
      get EQF(){ return EQF; },
      get EQw(){ return EQw; },
      get FL(){ return FL; },
      get FONTS(){ return FONTS; },
      get FP(){ return FP; },
      get FR(){ return FR; },
      get FRX(){ return FRX; },
      get F_(){ return F_; },
      get G(){ return G; },
      get GCH(){ return GCH; },
      get GLIDE(){ return GLIDE; },
      get GO(){ return GO; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOW(){ return HOW; },
      get IDX(){ return IDX; },
      get INF(){ return INF; },
      get INTS(){ return INTS; },
      get IV(){ return IV; },
      get I_(){ return I_; },
      get KSV(){ return KSV; },
      get LABM(){ return LABM; },
      get LASTB(){ return LASTB; },
      get LET(){ return LET; },
      get LETT(){ return LETT; },
      get LEV5(){ return LEV5; },
      get LEVK(){ return LEVK; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MV(){ return MV; },
      get NAME(){ return NAME; },
      get NB(){ return NB; },
      get NOT(){ return NOT; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OPP(){ return OPP; },
      get OVS(){ return OVS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PTi(){ return PTi; },
      get PTn(){ return PTn; },
      get PU(){ return PU; },
      get Q5(){ return Q5; },
      get QS(){ return QS; },
      get R0V(){ return R0V; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RU(){ return RU; },
      get RUS(){ return RUS; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SETV(){ return SETV; },
      get SH(){ return SH; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get S_(){ return S_; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TIMES_(){ return TIMES_; },
      get TL(){ return TL; },
      get TW(){ return TW; },
      get V1(){ return V1; },
      get VF(){ return VF; },
      get WALL(){ return WALL; },
      get WIDE(){ return WIDE; },
      get WL(){ return WL; },
      get WO(){ return WO; },
      get YP(){ return YP; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get an1(){ return an1; },
      get arrowTo(){ return arrowTo; },
      get asDec(){ return asDec; },
      get askPt(){ return askPt; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axB(){ return axB; },
      get axC(){ return axC; },
      get axP(){ return axP; },
      get axesS(){ return axesS; },
      get backS(){ return backS; },
      get barH(){ return barH; },
      get barsS(){ return barsS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxNow(){ return boxNow; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get bxMix(){ return bxMix; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalH(){ return chalH; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpT(){ return cmpT; },
      get crossD(){ return crossD; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutT(){ return cutT; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dig_(){ return dig_; },
      get dirW(){ return dirW; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotS(){ return dotS; },
      get dotsS(){ return dotsS; },
      get drAsk(){ return drAsk; },
      get drH(){ return drH; },
      get drTwo(){ return drTwo; },
      get draw(){ return draw; },
      get drawCard(){ return drawCard; },
      get drawnP(){ return drawnP; },
      get droneG(){ return droneG; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endL(){ return endL; },
      get endNear(){ return endNear; },
      get endS(){ return endS; },
      get eqP(){ return eqP; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get exB(){ return exB; },
      get exH(){ return exH; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get f_(){ return f_; },
      get firstBad(){ return firstBad; },
      get firstLive(){ return firstLive; },
      get flipEq(){ return flipEq; },
      get flyTab(){ return flyTab; },
      get flyW(){ return flyW; },
      get four2(){ return four2; },
      get frame(){ return frame; },
      get fv(){ return fv; },
      get fx(){ return fx; },
      get gBtn(){ return gBtn; },
      get gOf(){ return gOf; },
      get gcd(){ return gcd; },
      get geoW(){ return geoW; },
      get gpS(){ return gpS; },
      get grip(){ return grip; },
      get grows(){ return grows; },
      get hallS(){ return hallS; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get headA(){ return headA; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitT(){ return hitT; },
      get hyX(){ return hyX; },
      get id0(){ return id0; },
      get idAt(){ return idAt; },
      get inIv(){ return inIv; },
      get inPl(){ return inPl; },
      get inWords(){ return inWords; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isFly(){ return isFly; },
      get isHex(){ return isHex; },
      get isIn(){ return isIn; },
      get isInt(){ return isInt; },
      get isKey(){ return isKey; },
      get isS(){ return isS; },
      get itx(){ return itx; },
      get ivH(){ return ivH; },
      get ivKey(){ return ivKey; },
      get ivT(){ return ivT; },
      get ivW(){ return ivW; },
      get judge(){ return judge; },
      get labA(){ return labA; },
      get lastK(){ return lastK; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lblS(){ return lblS; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveCard(){ return liveCard; },
      get liveCard5(){ return liveCard5; },
      get liveKey(){ return liveKey; },
      get liveOn(){ return liveOn; },
      get liveW(){ return liveW; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get mOf(){ return mOf; },
      get mTab(){ return mTab; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get miniM(){ return miniM; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mvArrS(){ return mvArrS; },
      get mvBack(){ return mvBack; },
      get mvBuild(){ return mvBuild; },
      get mvDoes(){ return mvDoes; },
      get mvEqual(){ return mvEqual; },
      get mvFn(){ return mvFn; },
      get mvFrom(){ return mvFrom; },
      get mvH(){ return mvH; },
      get mvIn(){ return mvIn; },
      get mvIs(){ return mvIs; },
      get mvKey(){ return mvKey; },
      get mvLabS(){ return mvLabS; },
      get mvMap(){ return mvMap; },
      get mvMix(){ return mvMix; },
      get mvName(){ return mvName; },
      get mvPcs(){ return mvPcs; },
      get mvRB(){ return mvRB; },
      get mvRH(){ return mvRH; },
      get mvSet(){ return mvSet; },
      get mvT(){ return mvT; },
      get mvWord(){ return mvWord; },
      get nTicks(){ return nTicks; },
      get nb(){ return nb; },
      get nearest(){ return nearest; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newPink(){ return newPink; },
      get nice(){ return nice; },
      get nmP(){ return nmP; },
      get nowH(){ return nowH; },
      get nowV(){ return nowV; },
      get numV(){ return numV; },
      get numsOf(){ return numsOf; },
      get nv(){ return nv; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get oppAsk(){ return oppAsk; },
      get optsAsk(){ return optsAsk; },
      get optsV(){ return optsV; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownG(){ return ownG; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickRow(){ return pickRow; },
      get pillS(){ return pillS; },
      get pinkB(){ return pinkB; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planF(){ return planF; },
      get plane3(){ return plane3; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotAt(){ return plotAt; },
      get plotF(){ return plotF; },
      get pq(){ return pq; },
      get ptS(){ return ptS; },
      get ptTab(){ return ptTab; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get rcB(){ return rcB; },
      get rcOf(){ return rcOf; },
      get readPairs(){ return readPairs; },
      get readRule(){ return readRule; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnT(){ return rnT; },
      get rnd(){ return rnd; },
      get roundP(){ return roundP; },
      get ruH(){ return ruH; },
      get ruSub(){ return ruSub; },
      get runStep(){ return runStep; },
      get runsOf(){ return runsOf; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scFly(){ return scFly; },
      get scFour(){ return scFour; },
      get scMove(){ return scMove; },
      get scPoint(){ return scPoint; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setHead(){ return setHead; },
      get setN(){ return setN; },
      get setTab(){ return setTab; },
      get shadS(){ return shadS; },
      get shadeS(){ return shadeS; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideBy(){ return sideBy; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get slipV(){ return slipV; },
      get slipW(){ return slipW; },
      get slips(){ return slips; },
      get snapP(){ return snapP; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepN(){ return stepN; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get stepsEq(){ return stepsEq; },
      get stepsFind(){ return stepsFind; },
      get stepsFly(){ return stepsFly; },
      get stepsFor(){ return stepsFor; },
      get stepsFour(){ return stepsFour; },
      get stepsPoint(){ return stepsPoint; },
      get stepsShape(){ return stepsShape; },
      get stepsTwo(){ return stepsTwo; },
      get stepsWords(){ return stepsWords; },
      get stopLive(){ return stopLive; },
      get sumAsk(){ return sumAsk; },
      get sum_(){ return sum_; },
      get tabX(){ return tabX; },
      get ticks(){ return ticks; },
      get tidyV(){ return tidyV; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tqOf(){ return tqOf; },
      get triS(){ return triS; },
      get tryIt(){ return tryIt; },
      get tsp(){ return tsp; },
      get twinOf(){ return twinOf; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upS(){ return upS; },
      get vEnd(){ return vEnd; },
      get verdict(){ return verdict; },
      get vertS(){ return vertS; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wallsOf(){ return wallsOf; },
      get wholeP(){ return wholeP; },
      get whyP(){ return whyP; },
      get winOf(){ return winOf; },
      get winV(){ return winV; },
      get x_(){ return x_; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; },
      get z0(){ return z0; },
      get zigF(){ return zigF; },
      get zigG(){ return zigG; },
      get zigP(){ return zigP; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const IO = ENG.io, MG = ENG.mg, WD = ENG.wd;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => NB0(String(t)).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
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
  } catch(e){ if(window.__FNQ_DEBUG__) console.error(e); out = ""; }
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 2x + 1.", pad:"Move something on the grid first." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
   WHAT THE FOUR PAPERS SHARE: the tools' own writing (f(3), y = f(x − 2),
   domains), graphs and regions on a grid, small ones to choose from, and
   the lines of a form.
   ===================================================================== */
const TQ0 = IO || MG || WD;
const { nv, nb, EQ0, exH, RU, ruH, ruSub, fv, ivH, IV, ALL, NOT, SETV, ivKey, inIv, FP, YP, runsOf, itx } = TQ0, fxH = TQ0.fx;
const F_ = LV("f"), GL = LV("g"), INFQ = Infinity;
const cB = t => `<b class="cStart">${t}</b>`, cO = t => `<b class="cStep">${t}</b>`, FX = v => fxH("f", typeof v === "number" ? nv(v) : v);
const PTH = p => `<span class="nw">(${nv(p[0])}, ${nv(p[1])})</span>`, ptsH = P => P.map(PTH).join(", "), YF = h => EQ0(`${Y_} = ${h}`), fofx = FX(X_);
const near0 = (a, b) => Math.abs(a - b) < 1e-7, eqPt = (p, q) => near0(p[0], q[0]) && near0(p[1], q[1]);
const isWh = v => Math.abs(v - Math.round(v)) < 1e-9, rngI = (a, b, s) => { const o = []; for(let v = a; v <= b + 1e-9; v += s || 1) o.push(r6(v)); return o; };
/* a rule from the grapher's reader as { s, f, h } */
const R_ = s => { const r = RU(s); return { s, f:r.f, h:exH(r.a), a:r.a }; }, ruleY = s => EQ0(`${Y_} = ${R_(s).h}`), ruleF = (s, n) => EQ0(`${fxH(n || "f", X_)} = ${R_(s).h}`);
/* f(−2) = 3 × (−2) − 2 = −8 */
const subR = (s, v, n) => EQ0(`${fxH(n || "f", nv(v))} = ${exH(RU(s).a, { v })}`), subV = (s, v, n) => EQ0(`${fxH(n || "f", nv(v))} = ${exH(RU(s).a, { v })} = ${nv(RU(s).f(v))}`);
/* a graph made of straight pieces: its pieces, its function */
const zigFn = z => x => { if(x < z[0][0] - 1e-9 || x > z[z.length - 1][0] + 1e-9) return NaN; for(let i = 1; i < z.length; i++) if(x <= z[i][0] + 1e-9){ const [a, b] = [z[i - 1], z[i]]; return r6(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return z[z.length - 1][1]; };
const zigPc = (z, ea, eb) => { const f = zigFn(z), a = z[0][0], b = z[z.length - 1][0]; return [{ p:x => [x, f(clamp(x, a, b))], fx:x => f(clamp(x, a, b)), a, b, ea:ea === undefined ? "c" : ea, eb:eb === undefined ? "c" : eb, at:z.map(p => p[0]) }]; };
/* the whole graph of a rule, in the pieces it is drawn in */
const wholeQ = s => s === "6/x" || s === "4/x" || s === "12/x" ? [FP(s, -60, -1e-6), FP(s, 1e-6, 60)] : s === "√x" ? [FP(s, 0, 60, "c", null)] : [FP(s, -60, 60)];

/* ---------- on a grid ----------
   a layer: { pcs, c, sw, dash, go:false no arrows, ends:false } a graph · { reg:[inequalities], c, a } a region · { edge:inequality, c, dash } · { dots:[[x, y]], c, open:[true …], names } · { raw:g => svg } */
const FCOL = { f:"#0f766e", g:"#6d28d9", reg:"#22c55e", ok:"#15803d", bad:"#dc2626", in:"#1d4ed8", out:"#c2410c", pink:"#db2777" };
const f1q = v => v.toFixed(1);
function headQ(P, Q, c, s){ const d = [Q[0] - P[0], Q[1] - P[1]], m = Math.hypot(...d) || 1, u = [d[0] / m, d[1] / m], n = [-u[1], u[0]]; return `<path d="M${f1q(Q[0])} ${f1q(Q[1])}L${f1q(Q[0] - u[0] * s + n[0] * s * .48)} ${f1q(Q[1] - u[1] * s + n[1] * s * .48)}L${f1q(Q[0] - u[0] * s - n[0] * s * .48)} ${f1q(Q[1] - u[1] * s - n[1] * s * .48)}Z" fill="${c}"/>`; }
const endQ = (x, y, m, c, r) => `<circle cx="${f1q(x)}" cy="${f1q(y)}" r="${r || 5}" fill="${m === "c" ? c : "#fff"}" stroke="${c}" stroke-width="2.4"/>`;
function pcsS(g, win, pcs, o){
  o = o || {}; const F = { x0:win[0], x1:win[1], y0:win[2], y1:win[3] }, c = o.c || FCOL.f, sw = o.sw || 3; let h = "", e = "";
  pcs.forEach(pc => { runsOf(F, pc).forEach(r => { const P = r.P.map(p => [g.X(p[0]), g.Y(p[1])]); h += `<polyline points="${P.map(p => `${f1q(p[0])},${f1q(p[1])}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
    if(o.go !== false && !pc.ring && P.length > 2){ if(!r.s) h += headQ(P[Math.min(2, P.length - 1)], P[0], c, sw * 3.2); if(!r.e) h += headQ(P[P.length - 3], P[P.length - 1], c, sw * 3.2); } });
    if(o.ends !== false) [[pc.a, pc.ea], [pc.b, pc.eb]].forEach(([t, m]) => { if(!m) return; const p = pc.p(t); if(p[0] >= win[0] - 1e-9 && p[0] <= win[1] + 1e-9 && p[1] >= win[2] - 1e-9 && p[1] <= win[3] + 1e-9) e += endQ(g.X(p[0]), g.Y(p[1]), m, c, o.er); }); });
  return h + e;
}
/* the part of the window where ax + by s c is true, as a polygon in graph units */
function cutQ(P, q){ const big = q.s === ">" || q.s === "≥", v = p => (big ? 1 : -1) * (q.a * p[0] + q.b * p[1] - q.c), out = []; P.forEach((p, i) => { const r = P[(i + 1) % P.length], s = v(p), t = v(r); if(s >= -1e-9) out.push(p); if(s > 1e-9 && t < -1e-9 || s < -1e-9 && t > 1e-9){ const z = s / (s - t); out.push([p[0] + (r[0] - p[0]) * z, p[1] + (r[1] - p[1]) * z]); } }); return out; }
const regQ = (win, Q) => Q.reduce((P, q) => P.length ? cutQ(P, q) : P, [[win[0], win[2]], [win[1], win[2]], [win[1], win[3]], [win[0], win[3]]]);
const edgeOf = q => q.b === 0 ? { k:{ v:q.c / q.a } } : { m:{ v:-q.a / q.b }, c:{ v:q.c / q.b } }, openS = s => s === "<" || s === ">";
const layS = (g, win, z) => {
  if(z.pcs) return pcsS(g, win, z.pcs, z);
  if(z.reg){ const P = regQ(win, z.reg); return P.length > 2 ? `<path d="M${P.map(p => `${f1q(g.X(p[0]))} ${f1q(g.Y(p[1]))}`).join("L")}Z" fill="${z.c || FCOL.reg}" fill-opacity="${z.a || .22}"/>` : ""; }
  if(z.edge){ const P = clipLine(edgeOf(z.edge), win); return P ? `<path d="M${f1q(g.X(P[0][0]))} ${f1q(g.Y(P[0][1]))}L${f1q(g.X(P[1][0]))} ${f1q(g.Y(P[1][1]))}" stroke="${z.c || FCOL.f}" stroke-width="${z.sw || 3}" fill="none"${(z.dash == null ? openS(z.edge.s) : z.dash) ? ` stroke-dasharray="${z.sw && z.sw > 3 ? "9 7" : "8 6"}"` : ""}/>` : ""; }
  if(z.dots) return z.dots.map((p, i) => endQ(g.X(p[0]), g.Y(p[1]), z.open && z.open[i] ? "o" : "c", z.c || FCOL.f, z.r || 5)).join("") + (z.names ? z.dots.map((p, i) => z.names[i] ? nameS(g, p, z.names[i], z.c, z.off && z.off[i]) : "").join("") : "");
  return z.raw ? z.raw(g) : "";
};
const nameS = (g, p, t, c, d) => `<text x="${f1q(g.X(p[0]) + (d ? d[0] : 9))}" y="${f1q(g.Y(p[1]) + (d ? d[1] : -8))}" font-size="${g.f + 3}" class="halo" text-anchor="${d && d[0] < 0 ? "end" : d && d[0] === 0 ? "middle" : "start"}" fill="${c || PLN.ink}">${t}</text>`;
/* where a point's name goes: away from the lines on each side of it */
const nameOff = (Z, i) => { const p = Z[i], y = p[1], a = Z[i - 1], b = Z[i + 1], up = (!a || a[1] <= y) && (!b || b[1] <= y), dn = (!a || a[1] >= y) && (!b || b[1] >= y); const on = p[0] === 0, flat = y === 0; /* clear of the numbers on the two axes as well */ if(up) return a && b ? [on ? 12 : 0, on ? -8 : -12] : a ? [9, -6] : [-9, -6]; if(dn) return a && b ? [on ? 12 : 0, flat ? 32 : 22] : a ? flat ? [11, -6] : [9, 18] : flat ? [-11, -6] : [-9, 18]; return (b ? b[1] : y) > (a ? a[1] : y) ? [-9, -7] : [9, -7]; };
/* a letter or a rule beside a graph, in the maths font: y = f(x) */
/* (the white edge of one letter would cover the end of the one before it, the f of f(x): so all the edges first, then all the letters) */
const twice = (o, t, c) => `<text ${o} class="halo" fill="${c}" aria-hidden="true">${t}</text><text ${o} fill="${c}">${t}</text>`;
const lbQ = (x, y, t, c, a) => ({ raw:g => twice(`x="${f1q(g.X(x))}" y="${f1q(g.Y(y))}" font-size="${g.f + 3.5}" text-anchor="${a || "start"}"`, t, c) });
const TI = t => `<tspan font-style="italic">${t}</tspan>`, fxT = (n, x) => `${TI(n || "f")}(${x || TI("x")})`;
const gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(z => layS(g, plane.win, z)).join("") + (inner || "")); };
/* a grid that suits the window: squares, unless the numbers are big */
const PLQ = (win, o) => { const w = win[1] - win[0], h = win[3] - win[2]; return Object.assign({ win, sq:Math.min(34, 330 / w, 330 / h), fs:12 }, o || {}); };
const winF = (P, o) => { o = o || {}; const m = o.pad == null ? 1 : o.pad, X = P.map(p => p[0]).concat(0), Y = P.map(p => p[1]).concat(0), w = [Math.floor(Math.min(...X) - m), Math.ceil(Math.max(...X) + m), Math.floor(Math.min(...Y) - m), Math.ceil(Math.max(...Y) + m)], [mw, mh] = o.min || [8, 8]; while(w[1] - w[0] < mw) (w[1] - w[0]) % 2 ? w[0]-- : w[1]++; while(w[3] - w[2] < mh) (w[3] - w[2]) % 2 ? w[2]-- : w[3]++; return w; };
/* a small one to choose from: axes, a faint grid, no numbers */
function miniF(win, layers, o){
  o = o || {}; const W = 156, H = o.H || 108, s = Math.min((W - 8) / (win[1] - win[0]), (H - 8) / (win[3] - win[2])), cx = (win[0] + win[1]) / 2, cy = (win[2] + win[3]) / 2, w = [cx - (W - 8) / 2 / s, cx + (W - 8) / 2 / s, cy - (H - 8) / 2 / s, cy + (H - 8) / 2 / s], g = { X:x => 4 + (x - w[0]) * s, Y:y => H - 4 - (y - w[2]) * s, f:11 }; let d = "";
  if(o.grid !== false){ for(let x = Math.ceil(w[0]); x <= w[1]; x++) d += `M${f1q(g.X(x))} 4V${H - 4}`; for(let y = Math.ceil(w[2]); y <= w[3]; y++) d += `M4 ${f1q(g.Y(y))}H${W - 4}`; }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${d ? `<path d="${d}" stroke="#e2e8f0" stroke-width="1" fill="none"/>` : ""}${layers.filter(z => z.reg).map(z => layS(g, w, Object.assign({ a:.34 }, z))).join("")}<path d="M4 ${f1q(clamp(g.Y(0), 4, H - 4))}H${W - 4}M${f1q(clamp(g.X(0), 4, W - 4))} ${H - 4}V4" stroke="#94a3b8" stroke-width="1.6" fill="none"/>${layers.filter(z => !z.reg).map(z => layS(g, w, Object.assign({ er:3.6, r:3.8, go:false }, z))).join("")}</svg>`;
}
const GOPT = (svg, name) => ({ svg, name });

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* Yes or No, always in that order */
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab) }, o || {})) }, r || {});
const tabQ = (hx, xs, hy, ys) => `<table class="tq"><tr><th>${hx}</th>${xs.map(x => `<td>${typeof x === "number" ? nv(x) : x}</td>`).join("")}</tr><tr><th>${hy}</th>${ys.map(y => `<td>${typeof y === "number" ? nv(y) : y}</td>`).join("")}</tr></table>`;
const SAYS = (who, h) => `${who} says: “${h}”`;
/* the first of a list that is different from the ones before it: choices that say the same thing are the same choice */
const optsD = (L, n) => { const seen = new Set(), out = []; L.forEach(z => { const k = plainT(typeof z[0] === "string" ? z[0] : z[0].svg); if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* the tools' boards */
const IOQ = (mq, o) => Object.assign({ eng:"io", mq }, o), MGQ = (mq, o) => Object.assign({ eng:"mg", mq }, o), WDQ = (mq, o) => Object.assign({ eng:"wd", mq }, o);
/* =====================================================================
   THREE MORE KINDS OF ANSWER
     pad    a grid with something to move: a graph, the ends of a domain, a
            vertical line, the edge of a region. Drag it, or use the arrow
            keys; buttons for what is not a place (solid or dashed).
     arr    arrows from one set to another: drag, or click one then the other.
     eqn    a rule or an inequality to type, any way round, with keys.
   (The form, a choice and its reason, is the non-linear family's.)
   ===================================================================== */

/* ---------- pad ----------
   spec: { plane, lay the layers that are always there, st the start,
     hs:[{ name, short, at:(st) => [x, y], put:(st, x, y) => st, dir "x" | "y" | "xy", c, step:[sx, sy], near:(st, X, Y, g) => px (to drag a whole graph), off:[px, px] }],
     draw:(st, g, how) => svg    how: "" | "ok" | "bad" | "ans"
     tap:(st, x, y) => st or null · btns:(st) => [{ lab, k, opts:[[value, words]] }] · set:(st, k, v) => st
     need:(st) => what is still missing, or "" · chk:(st) → true, a message or { nudge } · ans the state of a right one · tell:(st) => words under the grid } */
const cl = o => JSON.parse(JSON.stringify(o));
const PADQ = (o, spec) => itemOf(o, stepOf(o.cat, "pad", Object.assign({}, spec, { st:cl(spec.st), st0:cl(spec.st), moved:false, why:o.why })));
const padHow = s => s.last ? "ok" : s.first !== null ? "bad" : "";
function padInner(s){
  const g = planeGeo(s.plane), done = isDone(s); let h = "";
  if(done && !s.last && s.ans) h += s.draw(s.ans, g, "ans");
  return h + s.draw(s.st, g, padHow(s));
}
/* a handle that is being dragged is never taken away and drawn again (a finger would lose it): it only moves */
const padAt = (s, H) => { const g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win, p = H.at(s.st), o = H.off || [0, 0]; return { tr:`translate(${f1q(g.X(clamp(p[0], x0, x1)) + o[0])} ${f1q(g.Y(clamp(p[1], y0, y1)) + o[1])})`, say:H.say ? H.say(s.st) : plainT(PTH(p)), now:r6(p[H.dir === "x" ? 0 : 1]) }; };
const padHands = s => isDone(s) ? "" : (s.hs || []).map((H, i) => { const z = padAt(s, H), k = H.c || PLN.purple, D = H.dir || "xy", A = (dx, dy) => `<path d="M${dx * 15.5} ${dy * 15.5}l${dx ? `${-dx * 5} -5v10z` : `-5 ${-dy * 5}h10z`}" fill="${k}"/>`;
  return `<g class="mkH" tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${D !== "x" ? A(0, -1) + A(0, 1) : ""}${D !== "y" ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const padBtns = s => (s.btns ? s.btns(s.st) : []).map(b => `<div class="pbR" role="group" aria-label="${esc(plainT(b.lab))}"><span class="pbL">${b.lab}</span><span class="pbB">${b.opts.map(([v, w]) => { const on = s.st[b.k] === v, r = isDone(s) && s.ans && s.ans[b.k] === v && !(b.mute && b.mute(s)); return `<button type="button" class="cfB${on ? " on" : ""}${isDone(s) ? r ? " right" : on ? " wrong" : "" : ""}" data-pb="${b.k}|${v}" aria-pressed="${on}"${isDone(s) ? " disabled" : ""}><span>${w}</span></button>`; }).join("")}</span></div>`).join("");
const padMsg = s => s.tell ? s.tell(s.st) : "";
function padHTML(s){
  const done = isDone(s), pl = Object.assign({}, s.plane, { cls:"plotS mkS" + (s.tap ? " tapS" : ""), svgA:' id="plotS"', aria:s.plane.aria || "A grid. Drag what is on it, or choose it with the Tab key and move it with the arrow keys." });
  return `<div class="plotQ mk pad${done ? " done" : ""}">${gridF(pl, s.lay, `<g id="plotG">${padInner(s)}</g><g id="plotH">${padHands(s)}</g>`)}<div class="pbS" id="padB">${padBtns(s)}</div>` + (done ? "" : `<div class="plotF"><span id="plotM" aria-live="polite">${padMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`;
}
function bindPad(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = padInner(s); (s.hs || []).forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = padAt(s, H); if(!e) return; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = padMsg(s); $("plotX").disabled = !s.moved; $("padB").innerHTML = padBtns(s); bindB(); if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const bindB = () => $("padB").querySelectorAll("[data-pb]").forEach(b => b.addEventListener("click", () => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v) : Object.assign(cl(s.st), { [k]:v }); s.moved = true; redraw(); const n = $("padB").querySelector(`[data-pb="${k}|${v}"]`); if(n) n.focus({ preventScroll:true }); }));
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return [(e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z]; };
  const move = (i, x, y) => { const n = s.hs[i].put(cl(s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (X, Y) => { const D = (s.hs || []).map((H, i) => { const p = H.at(s.st), o = H.off || [0, 0]; return [Math.min(Math.hypot(g.X(clamp(p[0], x0, x1)) + o[0] - X, g.Y(clamp(p[1], y0, y1)) + o[1] - Y), H.near ? H.near(s.st, X, Y, g) + 6 : 1e9), i]; }).sort((a, b) => a[0] - b[0]); return D.length && D[0][0] <= (s.tap ? 24 : 34) ? D[0][1] : -1; };
  svg.addEventListener("pointerdown", e => {
    const [X, Y] = px(e), i = grab(X, Y); if(i < 0){ dr = { tap:true, X, Y }; return; }
    e.preventDefault(); const p = s.hs[i].at(s.st), [x, y] = g.un(X, Y); dr = { i, dx:p[0] - x, dy:p[1] - y, X, Y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  /* a finger on something that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && grab(...px(t)) >= 0) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || dr.tap) return; const [X, Y] = px(e), [x, y] = g.un(X, Y); if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i); });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; svg.classList.remove("drag"); if(!d || !d.tap || !s.tap) return; const [X, Y] = px(e); if(Math.hypot(X - d.X, Y - d.Y) > 9) return; const [x, y] = g.un(X, Y); if(x < x0 - .3 || x > x1 + .3 || y < y0 - .3 || y > y1 + .3) return; const n = s.tap(cl(s.st), x, y); if(n){ s.st = n; s.moved = true; redraw(); } });
  svg.addEventListener("pointercancel", () => { dr = null; svg.classList.remove("drag"); });
  svg.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest(".mkH"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !d) return; e.preventDefault();
    const i = +h.dataset.h, p = s.hs[i].at(s.st), [sx, sy] = s.hs[i].step || s.plane.snap || [g.xg, g.yg]; move(i, p[0] + d[0] * sx, p[1] + d[1] * sy); redraw(i);
  });
  $("plotX").addEventListener("click", () => { s.st = cl(s.st0); s.moved = false; redraw(); });
  bindB();
}
function markPad(it, s){
  const n = s.need ? s.need(s.st) : ""; if(n) return { invalid:n };
  if(!s.moved && s.first === null) return { invalid:PARSE_MSG.pad };
  const c = s.chk(s.st); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
const snapQ = (v, d, a, b) => r6(clamp(Math.round(v / d) * d, a, b));

/* ---------- a graph to slide: y = f(x) stays, dashed, and a copy is dragged ---------- */
/* o.go "x" | "y" | "xy" which ways it can go · V the right answer { b, c } · key the point the handle sits on · tell */
function slideQ(o, pcs, plane, V, key, go){
  const mv = st => pcs.map(pc => Object.assign({}, pc, { p:t => { const q = pc.p(t); return [q[0] + st.b, q[1] + st.c]; } }, pc.fx ? { fx:x => pc.fx(x - st.b) + st.c, p:x => [x, pc.fx(x - st.b) + st.c], a:pc.a + st.b, b:pc.b + st.b, at:pc.at && pc.at.map(x => x + st.b) } : {}));
  const colr = { "":FCOL.g, ok:FCOL.ok, bad:FCOL.bad, ans:FCOL.ok }, pxs = (st, X, Y, g) => { let d = 1e9; mv(st).forEach(pc => runsOf({ x0:plane.win[0], x1:plane.win[1], y0:plane.win[2], y1:plane.win[3] }, pc).forEach(r => r.P.forEach((p, i) => { if(!i) return; const a = [g.X(r.P[i - 1][0]), g.Y(r.P[i - 1][1])], b = [g.X(p[0]), g.Y(p[1])], w = [b[0] - a[0], b[1] - a[1]], L = w[0] * w[0] + w[1] * w[1], t = L ? clamp(((X - a[0]) * w[0] + (Y - a[1]) * w[1]) / L, 0, 1) : 0; d = Math.min(d, Math.hypot(X - a[0] - t * w[0], Y - a[1] - t * w[1])); }))); return d; };
  return PADQ(o, { plane, lay:[{ pcs, c:FCOL.f, sw:2.8, dash:"7 5", go:false, ends:false }], st:{ b:0, c:0 }, ans:Object.assign({ b:0, c:0 }, V),
    hs:[{ name:"The purple graph", at:st => [key[0] + st.b, key[1] + st.c], dir:go, near:pxs, put:(st, x, y) => { if(go !== "y") st.b = snapQ(x - key[0], 1, plane.win[0] - key[0], plane.win[1] - key[0]); if(go !== "x") st.c = snapQ(y - key[1], 1, plane.win[2] - key[1], plane.win[3] - key[1]); return st; }, say:st => slideW(st) }],
    /* before it is moved it lies on the first graph: a wide band, so that both can be seen */
    draw:(st, g, how) => st.b || st.c || how ? pcsS(g, plane.win, mv(st), { c:colr[how], sw:how === "ans" ? 3 : 3.6, dash:how === "ans" ? "7 6" : null }) : `<g opacity=".42">${pcsS(g, plane.win, mv(st), { c:FCOL.g, sw:9, ends:false, go:false })}</g>` + pcsS(g, plane.win, pcs, { c:FCOL.f, sw:2.8, dash:"7 5", go:false, ends:false }), tell:st => st.b || st.c ? `You have moved it ${slideW(st)}.` : "Drag the purple graph.",
    chk:o.chk || (st => st.b === (V.b || 0) && st.c === (V.c || 0)) });
}
const slideW = st => { const w = []; if(st.b) w.push(`${Math.abs(st.b)} ${st.b > 0 ? "right" : "left"}`); if(st.c) w.push(`${Math.abs(st.c)} ${st.c > 0 ? "up" : "down"}`); return w.length ? w.join(" and ") : "nowhere"; };

/* ---------- a set of numbers, set on the side of the graph: the domain along the bottom, or the range up the side ----------
   way "x" the domain, "y" the range · ans { lo, hi, a, b } with a, b "c" included, "o" not included, "g" it goes on for ever */
function setQ(o, plane, lay, way, ans){
  const [x0, x1, y0, y1] = plane.win, X = way === "x", lo0 = X ? x0 : y0, hi0 = X ? x1 : y1, m = (lo0 + hi0) / 2, mid = Math.round(m), st = { lo:[mid - 1, mid - 2].find(v => ans.a === "g" || v !== ans.lo), hi:[mid + 1, mid + 2].find(v => ans.b === "g" || v !== ans.hi), a:null, b:null }, stp = plane.snapS || 1, c = X ? FCOL.in : FCOL.out, nm = X ? ["Left end", "Right end"] : ["Bottom end", "Top end"], V = X ? "x" : "y";
  const at = (v, g) => X ? [g.X(v), g.Y(y0)] : [g.X(x0), g.Y(v)], lg = X ? "left" : "down", hg = X ? "right" : "up";
  const wr = s => s.a === "g" && s.b === "g" ? `all real ${LV(V)}` : s.a === "g" ? EQ0(`${LV(V)} ${s.b === "c" ? "≤" : s.b === "o" ? "&lt;" : "?"} ${nv(s.hi)}`) : s.b === "g" ? EQ0(`${LV(V)} ${s.a === "c" ? "≥" : s.a === "o" ? "&gt;" : "?"} ${nv(s.lo)}`) : EQ0(`${nv(s.lo)} ${s.a === "c" ? "≤" : s.a === "o" ? "&lt;" : "?"} ${LV(V)} ${s.b === "c" ? "≤" : s.b === "o" ? "&lt;" : "?"} ${nv(s.hi)}`);
  return PADQ(o, { plane, lay, st, ans, snap:stp,
    hs:[{ k:"lo", i:0 }, { k:"hi", i:1 }].map(z => ({ name:nm[z.i], dir:way, c, step:[stp, stp], at:s => X ? [s[z.k], y0] : [x0, s[z.k]], say:s => nv(s[z.k]), put:(s, x, y) => { const v = snapQ(X ? x : y, stp, lo0, hi0); if(z.i ? v > s.lo : v < s.hi) s[z.k] = v; if(s[z.i ? "b" : "a"] === "g") s[z.i ? "b" : "a"] = null; return s; } })),
    draw:(s, g, how) => { const k = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : c, P = at(s.a === "g" ? lo0 : s.lo, g), Q = at(s.b === "g" ? hi0 : s.hi, g), n = how === "ans" ? 9 : 0, S = p => X ? [p[0], p[1] + n] : [p[0] - n, p[1]], p = S(P), q = S(Q); let h = `<path d="M${f1q(p[0])} ${f1q(p[1])}L${f1q(q[0])} ${f1q(q[1])}" stroke="${k}" stroke-width="7" stroke-opacity="${how === "ans" ? .85 : .55}" stroke-linecap="butt"/>`;
      if(how !== "ans") [["a", s.lo], ["b", s.hi]].forEach(([w, v]) => { if(s[w] === "g") return; const z = at(v, g); h += `<path d="M${f1q(z[0])} ${f1q(z[1])}${X ? `V${f1q(g.Y(y1))}` : `H${f1q(g.X(x1))}`}" stroke="${k}" stroke-width="1.6" stroke-dasharray="4 5" opacity=".75"/>`; });
      [["a", p, q], ["b", q, p]].forEach(([w, e, o2]) => { if(s[w] === "g") h += headQ(o2, X ? [e[0] + (w === "a" ? -4 : 4), e[1]] : [e[0], e[1] + (w === "a" ? 4 : -4)], k, 15); else if(how) h += endQ(e[0], e[1], s[w] === "o" ? "o" : "c", k, 7); }); return h; },
    btns:s => [{ lab:nm[0], k:"a" }, { lab:nm[1], k:"b" }].map((z, i) => ({ lab:z.lab, k:z.k, opts:[["c", `● ${i ? nv(s.hi) : nv(s.lo)} is in`], ["o", `○ ${i ? nv(s.hi) : nv(s.lo)} is out`], ["g", `${X ? i ? "→" : "←" : i ? "↑" : "↓"} it goes on`]] })),
    need:s => s.a && s.b ? "" : `Choose what happens at ${!s.a && !s.b ? "each end" : `the ${(s.a ? nm[1] : nm[0]).toLowerCase()}`}: in, out, or it goes on.`, tell:s => s.a && s.b ? `${X ? "Domain" : "Range"}: ${wr(s)}` : "Drag the two ends. Then choose what happens at each end.",
    chk:s => { const A = ["a", "b"].every(w => s[w] === ans[w]), B = (ans.a === "g" || s.a !== "g" && near0(s.lo, ans.lo)) && (ans.b === "g" || s.b !== "g" && near0(s.hi, ans.hi)); if(A && B) return true; if(o.also){ const m2 = o.also(s); if(m2) return m2; }
      if(B && !A){ const w = s.a !== ans.a ? "a" : "b", v = w === "a" ? ans.lo : ans.hi, n2 = w === "a" ? nm[0] : nm[1]; return ans[w] === "g" ? `The graph has an arrow there: it goes on for ever ${w === "a" ? lg : hg}.` : s[w] === "g" ? `The graph stops at ${nv(v)}. It doesn’t go on.` : `The numbers are right. Look at the ${n2.toLowerCase()} again: is ${nv(v)} ${X ? "used" : "reached"}?`; }
      const w = !(ans.a === "g" ? s.a === "g" : near0(s.lo, ans.lo) && s.a !== "g") ? 0 : 1; return `Look again at the ${nm[w].toLowerCase()}: how far ${w ? hg : lg} does the graph go?`; } });
}
const setState = v => ({ lo:v.lo === -INFQ ? 0 : v.lo, hi:v.hi === INFQ ? 0 : v.hi, a:v.lo === -INFQ ? "g" : v.lc ? "c" : "o", b:v.hi === INFQ ? "g" : v.hc ? "c" : "o" });

/* ---------- a region to draw: its edge, solid or dashed, and the side to shade ---------- */
/* o.fixed: the edge is there already (Sweet) */
function regionQ(o, q, win, fixed){
  const plane = PLQ(win), [x0, x1, y0, y1] = win, up = q.b !== 0, big = q.s === ">" || q.s === "≥", hiA = up ? big === q.b > 0 : big === q.a > 0, E2 = twoOnQ(q, win), S0 = E2.some(p => p[0] === 0 && p[1] === 2) || E2.some(p => p[0] === 4 && p[1] === 2) ? [[0, 3], [3, 3]] : [[0, 2], [4, 2]], st = { A:fixed ? E2[0] : S0[0], B:fixed ? E2[1] : S0[1], d:null, s:null };
  const L = s => { const [a, b] = [s.A, s.B]; if(near0(a[0], b[0])) return { v:true, k:a[0] }; const m = (b[1] - a[1]) / (b[0] - a[0]); return { m, k:a[1] - m * a[0] }; }, iq = s => { const l = L(s), z = (s.s === "hi" ? s.d === "d" ? ">" : "≥" : s.d === "d" ? "<" : "≤"); return l.v ? { a:1, b:0, c:l.k, s:z } : { a:-l.m, b:1, c:l.k, s:z }; };
  const ans = { A:E2[0], B:E2[1], d:openS(q.s) ? "d" : "s", s:hiA ? "hi" : "lo" }, onE = s => [s.A, s.B].every(p => near0(q.a * p[0] + q.b * p[1], q.c));
  return PADQ(o, { plane, st, ans,
    hs:fixed ? [] : ["A", "B"].map((k, i) => ({ name:i ? "Point 2 on the edge" : "Point 1 on the edge", dir:"xy", at:s => s[k], put:(s, x, y) => { const p = [snapQ(x, 1, x0, x1), snapQ(y, 1, y0, y1)]; if(eqPt(p, s[i ? "A" : "B"])) return null; s[k] = p; return s; } })),
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : s.d ? FCOL.f : "#94a3b8", z = iq(s);   /* grey until it is solid or dashed */ return (s.s ? layS(g, win, { reg:[z], a:how === "ans" ? .12 : .24, c:how === "bad" ? "#f87171" : FCOL.reg }) : "") + layS(g, win, { edge:z, c, dash:s.d === "d", sw:s.d ? 3.4 : 5 }); },
    tap:(s, x, y) => { const l = L(s), v = l.v ? x - l.k : y - l.m * x - l.k; if(Math.abs(v) < .12) return null; s.s = v > 0 ? "hi" : "lo"; return s; },
    btns:s => [{ lab:"The edge", k:"d", opts:[["s", '<i class="eg"></i>Solid'], ["d", '<i class="eg da"></i>Dashed']] }, { lab:"Shade", k:"s", opts:L(s).v ? [["lo", "Left"], ["hi", "Right"]] : [["lo", "Below"], ["hi", "Above"]] }],
    need:s => s.d && s.s ? "" : !s.d ? "Is the edge solid or dashed?" : "Now shade a side: click it, or use a button.", tell:s => s.d && s.s ? "You can still change any part." : fixed ? "Choose the edge, then click the side to shade." : "Drag two points to make the edge. Then choose it, and click a side.",
    chk:s => { const e = onE(s), d = s.d === ans.d, sd = s.s === ans.s; if(e && d && sd) return true; const w = []; if(!e){ const p = [s.A, s.B].find(z => !near0(q.a * z[0] + q.b * z[1], q.c)); return `Check the edge: at ${PTH(p)}, the two sides are not equal.`; } if(!d) w.push(openS(q.s) ? `The sign is ${sgQ(q.s)}, so points on the edge are not in it: dashed.` : `The sign is ${sgQ(q.s)}, so points on the edge are in it: solid.`); if(!sd) w.push("The edge is right. Test a point to choose the side."); return w[0]; } });
}
const sgQ = s => s === "<" ? "&lt;" : s === ">" ? "&gt;" : s, cmpQ = (q, p) => { const d = q.a * p[0] + q.b * p[1] - q.c; return near0(d, 0) ? q.s === "≤" || q.s === "≥" : (d > 0) === (q.s === ">" || q.s === "≥"); };
/* a whole-number point that is easy to test: (0, 0) if it isn't on the edge */
const tpQ = (q, win) => near0(q.c, 0) ? [[1, 0], [0, 1], [1, 1], [2, 0]].find(p => !near0(q.a * p[0] + q.b * p[1], 0)) : [0, 0];
/* two points on the edge that are on the grid, a good way apart */
function twoOnQ(q, win){
  const [x0, x1, y0, y1] = win, P = []; for(let x = x0; x <= x1; x++) for(let y = y0; y <= y1; y++) if(near0(q.a * x + q.b * y, q.c)) P.push([x, y]); const ax = P.filter(p => !p[0] || !p[1]); if(ax.length > 1 && !eqPt(ax[0], ax[1])) return [ax[0], ax[ax.length - 1]]; if(P.length < 2) return P; let best = null; P.forEach((a, i) => P.slice(i + 1).forEach(b => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]), s = Math.abs(d - 4.5) + .1 * (Math.hypot(...a) + Math.hypot(...b)); if(!best || s < best[0]) best = [s, a, b]; })); return [best[1], best[2]];
}

/* ---------- a vertical line to drag, and yes or no ---------- */
/* ys(x) every y-value there · bad: an x that has more than one, or null when it is a function */
function vlineQ(o, plane, lay, ys, bad, stp){
  const [x0, x1, y0, y1] = plane.win, d = stp || 1;
  return PADQ(o, { plane, lay, st:{ x:x0, f:null }, ans:bad == null ? { x:x0, f:"y" } : { x:bad, f:"n" },
    hs:[{ name:"The vertical line", dir:"x", c:FCOL.pink, step:[d, d], at:s => [s.x, y0], put:(s, x) => { s.x = snapQ(x, d, x0, x1); return s; }, near:(s, X, Y, g) => Math.abs(X - g.X(s.x)), say:s => `x = ${nv(s.x)}` }],
    draw:(s, g, how) => { if(how === "ans" && bad == null) return ""; const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.pink, Y = ys(s.x); return `<path d="M${f1q(g.X(s.x))} ${f1q(g.Y(y0))}V${f1q(g.Y(y1))}" stroke="${c}" stroke-width="2.8"${how === "ans" ? ' stroke-dasharray="7 6"' : ""}/>` + (how && Y !== "all" ? Y.map(y => endQ(g.X(s.x), g.Y(y), "c", c, 6)).join("") : ""); },
    btns:() => [{ lab:`Is ${Y_} a function of ${X_}?`, k:"f", opts:[["y", "Yes"], ["n", "No: the line shows why"]] }], need:s => s.f ? "" : `Is ${Y_} a function of ${X_}? Choose yes or no.`, tell:s => `The line is at ${EQ0(`${X_} = ${nv(s.x)}`)}.`,
    chk:s => { const Y = ys(s.x), n = Y === "all" ? 9 : Y.length; if(bad == null) return s.f === "y" ? true : n > 1 ? "Look again at the circles there. An open circle is not on the graph." : `At ${EQ0(`${X_} = ${nv(s.x)}`)} the line meets the graph ${n ? "only once" : "nowhere"}. Is there a place where it meets it twice?`;
      if(s.f === "y") return "Slide the line all the way across. Does it ever meet the graph more than once?"; return n > 1 ? true : { nudge:`It isn’t a function. Now put the line in a place that shows why: here it meets the graph ${n ? "only once" : "nowhere"}.` }; } });
}

/* ---------- arrows from one set to another ---------- */
/* A, B the things in the two sets · la, lb their names · ar the arrows that are there at the start (fix: they stay) · chk(ar) → true, a message or { nudge } · ans a right one */
const ARRQ = (o, spec) => itemOf(o, stepOf(o.cat, "arr", Object.assign({ ar:(spec.start || []).map(a => a.slice()), sel:null, why:o.why }, spec)));
const arrGeo = s => { const n = Math.max(s.A.length, s.B.length), rh = 44, H = n * rh + 40, W = 380, y = (k, i) => 34 + rh / 2 + (n - k) * rh / 2 + i * rh, w = L => clamp(Math.max(...L.map(t => plainT(t).length)) * 10 + 26, 54, 124), wa = w(s.A), wb = w(s.B); return { W, H, wa, wb, a:i => [16 + wa, y(s.A.length, i)], b:j => [W - 16 - wb, y(s.B.length, j)], xa:16, xb:W - 16 - wb }; };
function arrLine(p, q, c, sw, cls, x){ const d = [q[0] - p[0], q[1] - p[1]], m = Math.hypot(...d) || 1, e = [q[0] - d[0] / m * 5, q[1] - d[1] / m * 5]; return `<g${x || ""} class="${cls || ""}"><path d="M${f1q(p[0])} ${f1q(p[1])}L${f1q(e[0])} ${f1q(e[1])}" stroke="transparent" stroke-width="16"/><path d="M${f1q(p[0])} ${f1q(p[1])}L${f1q(e[0] - d[0] / m * 6)} ${f1q(e[1] - d[1] / m * 6)}" stroke="${c}" stroke-width="${sw || 3}"/>${headQ(p, e, c, 12)}</g>`; }
function arrInner(s, pre){
  const g = arrGeo(s), done = isDone(s), bad = s.first !== null && !s.last, c = s.last ? FCOL.ok : bad ? FCOL.bad : FCOL.g; let h = "";
  if(done && !s.last && s.ans) s.ans.filter(a => !s.ar.some(b => a[0] === b[0] && a[1] === b[1])).forEach(a => { h += arrLine(g.a(a[0]), g.b(a[1]), FCOL.ok, 3); });
  s.ar.forEach((a, i) => { const fix = (s.start || []).some(b => s.fix && a[0] === b[0] && a[1] === b[1]), ok = done && !s.last && s.ans && s.ans.some(b => a[0] === b[0] && a[1] === b[1]); h += arrLine(g.a(a[0]), g.b(a[1]), fix ? FCOL.f : ok ? FCOL.ok : c, 3.2, fix || done ? "" : "arL", fix || done ? "" : ` data-ar="${i}"`); });
  return h + (pre || "");
}
function arrNodes(s){
  const g = arrGeo(s), done = isDone(s); let h = "";
  const node = (t, x, y, w, k, i) => `<g class="arN${s.sel && s.sel[0] === k && s.sel[1] === i ? " on" : ""}" ${done ? "" : `tabindex="0" role="button" aria-label="${esc(`${k === "A" ? s.la : s.lb}: ${plainT(t)}`)}" `}data-n="${k}${i}"><rect x="${x}" y="${f1q(y - 17)}" width="${w}" height="34" rx="11"/><text x="${x + w / 2}" y="${f1q(y + 5.5)}" text-anchor="middle" font-size="16">${plainT(t)}</text></g>`;
  h += `<text class="ui" x="${g.xa + g.wa / 2}" y="22" text-anchor="middle" font-size="13.5" fill="${FCOL.in}">${s.la}</text><text class="ui" x="${g.xb + g.wb / 2}" y="22" text-anchor="middle" font-size="13.5" fill="${FCOL.out}">${s.lb}</text>`;
  h += s.A.map((t, i) => node(t, g.xa, g.a(i)[1], g.wa, "A", i)).join("") + s.B.map((t, j) => node(t, g.xb, g.b(j)[1], g.wb, "B", j)).join(""); return h;
}
const arrMsg = s => s.sel ? `Now click a ${s.sel[0] === "A" ? s.lb : s.la}.`.toLowerCase().replace(/^n/, "N") : s.ar.length > (s.fix ? (s.start || []).length : 0) ? "Click an arrow to rub it out." : `Drag from the left to the right to draw an arrow.`;
function arrHTML(s){ const g = arrGeo(s), done = isDone(s); return `<div class="plotQ ar${done ? " done" : ""}"><svg class="pcPic plnS arrS" id="arS" viewBox="0 0 ${g.W} ${g.H}" role="group" aria-label="Two sets. Choose something on the left, then something on the right, to draw an arrow."><g id="arG">${arrInner(s)}</g><g id="arB">${arrNodes(s)}</g></svg>` + (done ? "" : `<div class="plotF"><span id="plotM">${arrMsg(s)}</span><button type="button" class="plotX" id="plotX">Start again</button></div>`) + `</div>`; }
function bindArr(s){
  const svg = $("arS"), g = arrGeo(s); let dr = null;
  const redraw = (pre, f) => { $("arG").innerHTML = arrInner(s, pre); svg.querySelectorAll("[data-n]").forEach(e => e.classList.toggle("on", !!s.sel && e.dataset.n === s.sel[0] + s.sel[1])); $("plotM").innerHTML = arrMsg(s); if(f){ const e = svg.querySelector(`[data-n="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  const px = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / g.W, r.height / g.H); return [(e.clientX - r.left - (r.width - g.W * z) / 2) / z, (e.clientY - r.top - (r.height - g.H * z) / 2) / z]; };
  const nodeAt = (X, Y) => { for(let i = 0; i < s.A.length; i++) if(Math.abs(Y - g.a(i)[1]) < 21 && X < g.a(i)[0] + 34) return ["A", i]; for(let j = 0; j < s.B.length; j++) if(Math.abs(Y - g.b(j)[1]) < 21 && X > g.b(j)[0] - 34) return ["B", j]; return null; };
  const isFix = a => s.fix && (s.start || []).some(b => a[0] === b[0] && a[1] === b[1]);
  const add = (i, j) => { const k = s.ar.findIndex(a => a[0] === i && a[1] === j); if(k < 0) s.ar.push([i, j]); else if(!isFix(s.ar[k])) s.ar.splice(k, 1); };
  const press = n => { if(s.sel && s.sel[0] !== n[0]){ const i = n[0] === "A" ? n[1] : s.sel[1], j = n[0] === "B" ? n[1] : s.sel[1]; add(i, j); s.sel = null; } else s.sel = s.sel && s.sel[1] === n[1] ? null : n; };
  svg.addEventListener("pointerdown", e => { const [X, Y] = px(e), n = nodeAt(X, Y); if(!n){ dr = { X, Y, hit:e.target.closest && e.target.closest("[data-ar]") }; return; } e.preventDefault(); dr = { n, X, Y, far:false }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && nodeAt(...px(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || !dr.n) return; const [X, Y] = px(e); if(Math.hypot(X - dr.X, Y - dr.Y) > 8) dr.far = true; if(!dr.far) return; const p = dr.n[0] === "A" ? g.a(dr.n[1]) : g.b(dr.n[1]), L = dr.n[0] === "A"; redraw(L ? arrLine(p, [X, Y], "#a78bfa", 3) : arrLine([X, Y], p, "#a78bfa", 3)); });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; if(!d) return; const [X, Y] = px(e); if(!d.n){ if(d.hit && Math.hypot(X - d.X, Y - d.Y) < 9){ s.ar.splice(+d.hit.dataset.ar, 1); s.sel = null; redraw(); } return; } const n = nodeAt(X, Y); if(d.far){ if(n && n[0] !== d.n[0]) add(n[0] === "A" ? n[1] : d.n[1], n[0] === "B" ? n[1] : d.n[1]); s.sel = null; } else press(d.n); redraw("", d.n.join("")); });
  svg.addEventListener("pointercancel", () => { dr = null; redraw(); });
  svg.addEventListener("keydown", e => { const n = e.target.closest && e.target.closest("[data-n]"); if(!n || e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); const id = n.dataset.n; press([id[0], +id.slice(1)]); redraw("", id); });
  $("plotX").addEventListener("click", () => { s.ar = (s.start || []).map(a => a.slice()); s.sel = null; redraw(); });
}
function markArr(it, s){
  if(!s.ar.length || s.fix && s.ar.length === (s.start || []).length && !s.same) return { invalid:"Draw an arrow first." };
  const c = s.chk(s.ar); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}

/* ---------- a rule to type (y = …), or an inequality ---------- */
const RULEQ = (o, s, slips) => itemOf(o, stepOf(o.cat, "eqn", { kind:"rule", R:s, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "", keys:o.keys || ["²", "−", "(", ")"] }));
const IQQ = (o, q, slips) => itemOf(o, stepOf(o.cat, "eqn", { kind:"iq", R:q, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "", keys:o.keys || ["<", "≤", "≥", ">"] }));
const KEYW = { "²":["squared", `<i class="lv">x</i>²`], "−":["minus", "−"], "½":["a half", "½"], "√":["square root", "√"], "|":["absolute value", "|"], "(":["open bracket", "("], ")":["close bracket", ")"], "<":["less than", "&lt;"], ">":["greater than", "&gt;"], "≤":["less than or equal to", "≤"], "≥":["greater than or equal to", "≥"], "ˣ":["to the power of x", "<sup>x</sup>"] };
const RLIKE = `Type a rule, like ${NW("y = 2x + 1")} or ${NW("y = (x − 3)²")}.`;
function readRuleQ(raw){
  let t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; t = t.replace(/ˣ/g, "^x"); const m = /^\s*(?:[a-z]\s*\(\s*x\s*\)|y)\s*=\s*/i; if(/=/.test(t) && !m.test(t)){ const p = t.split("="); if(p.length === 2 && /^\s*y\s*$/i.test(p[1])) t = p[0]; else return { err:`Start with ${NW("y =")}` }; } t = t.replace(m, "").trim(); if(!t) return { err:RLIKE }; if(/=/.test(t)) return { err:RLIKE }; if(/[<>≤≥]/.test(t)) return { err:"This one is a rule: it needs an equals sign." };
  try{ const a = GRM.parseExpr(GRM.lex(GRM.norm(t))), L = [...GRM.letters(a)]; if(L.includes("y")) return { err:`${NW("y =")}, then only ${X_} and numbers.` }; if(L.some(l => l !== "x")) return { err:`Use only ${X_} and numbers.` }; const f = GRM.fnOf(a, {}); return { f:x => { const v = f(x, 0); return isFinite(v) ? v : NaN; }, h:exH(a) }; } catch(e){ return { err:e && e.message ? e.message : RLIKE }; }
}
const SMP = [-7.3, -4, -3.1, -2, -1.4, -.6, 0, .35, 1, 1.7, 2, 2.9, 4, 5.2, 7, 8.8], sameFn = (f, g) => SMP.every(x => { const a = f(x), b = g(x); return isFinite(a) !== isFinite(b) ? false : !isFinite(a) || Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)); });
const readEq = (s, v) => s.kind === "iq" ? WD.readIq(String(v).replace(/=</g, "<=").replace(/=>/g, ">=")) : readRuleQ(v);
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readEq(s, s.vals[0]); return r.err || r.Q ? "" : `That reads ${s.kind === "iq" ? WD.iqH(r.q) : YF(r.h)}`; };
const eqnKeys = s => `<div class="eqKeys"><span class="ekB">${s.keys.map(k => `<button type="button" class="ek" data-ek="${esc(k)}" aria-label="${KEYW[k][0]}" title="${KEYW[k][0]}"><span>${KEYW[k][1]}</span></button>`).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${eqnSay(s)}</span></div><div class="typeHint">${s.kind === "iq" ? `Any way round. You can type ${NW("&lt;=")} for ≤.` : `Any way round. Type ${NW("x^2")} for ${NW("x²")}${s.keys.includes("√") ? `, and ${NW("sqrt(x)")} for √` : ""}${s.keys.includes("|") ? `, and ${NW("|x|")} with the | key` : ""}.`}</div>`;
function tidyEqn(inp, s){
  const v = inp.value, p = inp.selectionStart, f = t => (s.kind === "iq" ? t.replace(/<=|=</g, "≤").replace(/>=|=>/g, "≥") : t.replace(/\^2(?!\d)/g, "²").replace(/sqrt/gi, "√")).replace(/-/g, "−"), n = f(v);
  if(n !== v){ const c = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(c, c); } catch(e){} } const e = $("ekS"); s.vals[0] = inp.value; if(e) e.innerHTML = eqnSay(s);
}
function bindEqn(s){
  const card = $("qCard"), inp = card.querySelector('input[data-v="0"]');
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => { const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd; inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyEqn(inp, s); inp.classList.remove("right", "wrong"); }); });
}
function markEqn(it, s){
  if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty };
  const r = readEq(s, s.vals[0]); if(r.err) return { invalid:r.err };
  if(s.kind === "iq"){
    if(r.Q) return { invalid:"One inequality is enough here." }; if(WD.sameQ(s.R, r.q)) return { ok:true, marks:[true] };
    const sl = s.slips.find(([q]) => WD.sameQ(q, r.q)); let msg = sl ? sl[1] : ""; if(!msg){ const T = "<≤≥>"; for(const t of T){ if(WD.sameQ(Object.assign({}, s.R, { s:t }), r.q)){ const o1 = openS(t) !== openS(s.R.s), turn = (t === "<" || t === "≤") !== (s.R.s === "<" || s.R.s === "≤"); msg = turn ? "The edge is right, but that is the other side of it. Test a point." : "The edge and the side are right. Is the edge itself included?"; break; } } }
    return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
  }
  const f = RU(s.R).f; if(sameFn(f, r.f)) return { ok:true, marks:[true] };
  const sl = s.slips.find(([z]) => sameFn(RU(z).f, r.f)), msg = sl ? sl[1] : ""; return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field) && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span><input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 18 : 26);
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
   MOVING GRAPHS — y = f(x) + c, f(x − b), kf(x) and f(ax). One idea of
   the teaching tool: outside the brackets changes the height, inside
   changes the input, so it goes the other way.
   ===================================================================== */
const VMG = { fly:"Two drones", up:"Higher", ac:"Later", tall:"Taller", fast:"Faster" }, VWM = { c:VMG.up, b:VMG.ac, k:VMG.tall, a:VMG.fast }, TABM = { c:1, b:2, k:3, a:4 };
const MV_ = (m, n) => MG.MV({ [m]:n }), YV = V => EQ0(`${Y_} = ${MG.mvH(V)}`), YV0 = YV(MG ? MG.MV() : {}), HV_ = V => EQ0(MG.mvH(V));
const an_ = v => nv(Math.abs(v)), dirM = (m, n) => m === "c" ? (n > 0 ? "up" : "down") : (n > 0 ? "right" : "left");
/* what each number does, in one sentence */
const doesM = (m, n) => m === "c" ? `The number is <b>outside</b> the brackets, so ${n > 0 ? `${an_(n)} is added to` : `${an_(n)} is taken from`} every height: ${an_(n)} ${dirM(m, n)}.` : m === "b" ? `The number is <b>inside</b> the brackets, so each point looks ${n > 0 ? "back" : "ahead"} ${an_(n)}: the graph moves ${an_(n)} ${dirM(m, n)}.` : m === "k" ? (n === -1 ? `The minus is <b>outside</b> the brackets, so every height changes sign: it flips over the ${X_}-axis.` : `The ${nv(n)} is <b>outside</b> the brackets, so every height is multiplied by ${nv(n)}.`) : n === -1 ? `The minus is <b>inside</b> the brackets, so every ${X_} changes sign: it flips over the ${Y_}-axis.` : `The ${nv(n)} is <b>inside</b> the brackets, so every ${X_} is divided by ${nv(n)}: ${n > 1 ? `${n === 2 ? "half" : "a quarter"} as wide` : "twice as wide"}.`;
const SHN = ["s1", "s2", "s3", "s4"], zigM = (z, V) => z.map(p => MG.mvMap(V, p)), mvZ = (z, V) => { const P = zigM(z, V); return P[0][0] > P[P.length - 1][0] ? P.slice().reverse() : P; };
/* the first graph, dashed, and a moved one */
const dashF = pcs => ({ pcs, c:FCOL.f, sw:2.8, dash:"7 5", go:false, ends:false }), solidF = pcs => ({ pcs, c:FCOL.f, sw:3 }), purF = pcs => ({ pcs, c:FCOL.g, sw:3.4 });
/* corners with their names, clear of the lines */
const cornL = (z, c, o) => ({ dots:z, c, names:z.map((_, i) => "ABCDEFG"[i]), off:z.map((_, i) => nameOff(z, i)), r:4.6 });
const sameMv = (f, V, W) => MG.mvEqual(f, V, W);

/* ---------- Sweet: two drones ---------- */
function mgFly(level){
  const [t, L] = pick([[1, [["f1", 2], ["f2", 1], ["f3", 3], ["f4", 3]]], [2, [["f1", 3], ["f2", 2], ["f3", 3], ["f4", 2]]], [3, [["f1", 2], ["f4", 2], ["f3", .5], ["f2", .5]]]]), [g, n] = pick(L), mq = { tab:t, kind:"fly", g, n }, T = toolSteps("mg", mq), S = T.get("look"), m = "cbka"[t - 1], ok = S.ask.opts.find(o => o[0] === S.ask.ok);
  const how = { c:`Drone B copies drone A, but it takes off from a stage ${nv(n)} m high.`, b:`Drone B copies drone A, but it takes off ${nv(n)} seconds later.`, k:`Drone B copies drone A, but it is always ${n === 2 ? "twice" : "half"} as high.` }[m];
  return fromAsk(MGQ(mq, { cat:"mg-fly", key:"fl" + m, start:"fly", stop:"copy", only:["fly", "copy"], only2:["fly", "copy", "look", "rule", "gap", "zero", "minus"], view:VMG.fly, q:`${how} ${S.ask.q}` }), S);
}
/* ---------- one point ---------- */
const PTB = { sweet:[["c", [2, 3, -2, -3]], ["b", [2, 3]]], mild:[["b", [3, -2, -3]], ["c", [-3, 2]], ["k", [2, .5]]] };
function mgPt(level){
  const [m, ns] = pick(PTB[level]), n = pick(ns), V = MV_(m, n), g = MG.gOf(pick(SHN)), P = g.pts.filter(p => p[0] && p[1] && p[0] !== p[1] && MG.mvMap(V, p).every(v => isWh(v))); if(!P.length) return null; const p = pick(P), Q = MG.mvMap(V, p), nm = "ABCDEFG"[g.pts.indexOf(p)], mq = { tab:TABM[m], kind:"shape", g:g.id, n };
  const sl = MG.slips(m, n, p).filter(([q]) => !eqPt(q, Q)), f = i => F(Q[i], { neg:true, w:"co", al:i ? "y" : "x", slips:slipL(Q[i], sl.filter(([q]) => near0(q[1 - i], p[1 - i]) || true).map(([q, w]) => [q[i], w]).concat([[p[i], i ? "Its height changes." : `Its ${X_} changes.`]])) });
  return NUMQ(MGQ(mq, { cat:"mg-pt", key:"pt" + m, start:"see", stop:"see", only:["see"], only2:["see", "pt", "every", "still"], view:VWM[m], calc:false, q:`${nm} is ${PTH(p)} on ${YV0}. Where is ${nm} on ${YV(V)}?`, why:() => `${doesM(m, n)} ${PTH(p)} goes to ${PTH(Q)}.` }), [f(0), f(1)], "( @0@ , @1@ )");
}
/* ---------- drag it ---------- */
const SLZ = { sweet:["c"], mild:["b"], medium:["b", "c", "b"], spicy:["bc"] };
function mgSlide(level){
  const w = pick(SLZ[level]), sq = level === "medium" || level === "spicy", id = sq ? pick(["x²", "|x|", "√x", "2^x"]) : pick(SHN), g = MG.gOf(id), n = () => pick([-4, -3, -2, 2, 3, 4]), V = {}; if(w.includes("b")) V.b = id === "√x" ? pick([-4, -3, 2, 3]) : id === "2^x" ? pick([-2, 1, 2, 3]) : n(); if(w.includes("c")) V.c = n(); if(level === "mild") V.b = n();
  const M = MG.MV(V), pcs = sq ? wholeQ(id) : zigPc(g.pts), key = sq ? g.key : g.pts[1], P = sq ? [key, MG.mvMap(M, key)] : g.pts.concat(zigM(g.pts, M)), win = winF(P, { pad:sq ? 3 : 1, min:sq ? [12, 11] : [12, 9] }), oth = { b:-(V.b || 0), c:-(V.c || 0) }, rl = sq && level === "spicy" ? ` ${ruleF(id)}.` : "";
  const why = () => `${V.b ? doesM("b", V.b) : ""}${V.b && V.c ? " " : ""}${V.c ? doesM("c", V.c) : ""} ${sq ? `${id === "x²" || id === "|x|" ? "The lowest point" : id === "√x" ? "The starting point" : `The point on the ${Y_}-axis`} goes from ${PTH(key)} to ${PTH(MG.mvMap(M, key))}.` : ""}`;
  return slideQ({ cat:"mg-slide", key:"sl" + w + (sq ? id : ""), q:`The dashed graph is ${YV0}.${rl} Drag the purple graph to ${YV(M)}.`, why, chk:st => { const B = V.b || 0, C = V.c || 0; if(st.b === B && st.c === C) return true;
    if(B && !C && st.b === -B && !st.c) return `That is ${an_(B)} ${dirM("b", -B)}. Check a point: at ${NW(`${X_} = ${nv(key[0] + B)}`)}, the new graph looks at ${EQ0(`${FX(nv(key[0]))}`)}.`; if(C && !B && st.c === -C && !st.b) return `That is ${an_(C)} ${dirM("c", -C)}. The ${an_(C)} is ${C > 0 ? "added to" : "taken from"} each height.`;
    if(B && !C && st.c && !st.b) return `That changes the height. The ${an_(B)} is <b>inside</b> the brackets, with ${X_}.`; if(C && !B && st.b && !st.c) return `That moves it across. The ${an_(C)} is <b>outside</b> the brackets, so it changes the height.`; if(B && C) return st.b === B ? "It is right going across. Check how far up or down." : st.c === C ? "It is right going up and down. Check which way it goes across." : st.b === C && st.c === B ? "Those are the wrong way round. The number inside moves it across." : st.b === -B ? "Look again at the number inside the brackets: which way does it go?" : ""; return st.b || st.c ? `It has moved ${slideW(st)}.` : "It hasn’t moved yet."; } }, pcs, PLQ(win), V, key, "xy");
}
/* the same picture? For a shape, its corners; for a rule, its heights */
const sameG = (g, V, W) => { const A = MG.MV(V), B = MG.MV(W); return g.zig ? JSON.stringify(mvZ(g.pts, A)) === JSON.stringify(mvZ(g.pts, B)) : sameMv(g.f, A, B); };
/* a move and the moves a slip would give, no two of them the same picture: [V, why not] */
function movesOf(g, m, n, k){ const V = { [m]:n }, L = [[V, null]]; (m === "c" ? [{ c:-n }, { b:-n }, { b:n }] : MG.slipV(m, n)).concat([{ c:2 }, { b:-2 }, { k:2 }, { a:.5 }]).forEach(W => { if(L.length < k && !L.some(z => sameG(g, z[0], W))) L.push([W, MG.slipW(m, n, W)]); }); return L; }
const YW = V => YV(MG.MV(V)), pcM = (g, V) => MG.mvPcs(g.zig ? g.pcs : wholeQ(g.id), MG.MV(V));
const LVM = { sweet:[["c", [2, 3, -2, -3]], ["b", [3, 2, -3]]], mild:[["b", [3, -2, -3, 2]], ["k", [2, .5]]], medium:[["k", [2, .5]], ["a", [2, .5]], ["b", [-3, -2]]], spicy:[["k", [-1]], ["a", [-1, .5]], ["a", [2]]] };
const lvM = level => { const [m, ns] = pick(LVM[level]); return [m, pick(ns)]; };

/* ---------- which graph? ---------- */
function mgWhich(level){
  const [m, n] = lvM(level), g = MG.gOf(pick(m === "a" && n === -1 ? ["s1", "s2", "s3"] : SHN)), L = movesOf(g, m, n, 4), P = L.flatMap(z => zigM(g.pts, MG.MV(z[0]))).concat(g.pts), X = P.map(p => p[0]), Y = P.map(p => p[1]), win = [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Y, 0) - 1, Math.max(...Y, 0) + 1];
  return MC({ cat:"mg-which", key:"wh" + m, gph:true, two:true, q:`Each dashed graph is ${YV0}. Which purple graph is ${YW({ [m]:n })}?`, opts:L.map(z => GOPT(miniF(win, [Object.assign(dashF(g.pcs), { sw:2, dash:"5 4" }), Object.assign(purF(pcM(g, z[0])), { sw:3, ends:false })], { H:112 }), `The graph moved: ${plainT(MG.mvWord(MG.MV(z[0])))}`)), whys:[null].concat(L.slice(1).map(z => `That one is ${YW(z[0])}.`)), why:() => doesM(m, n) });
}
/* ---------- which rule? ---------- */
function mgRule(level){
  const [m, n] = lvM(level), g = MG.gOf(pick(SHN)), L = movesOf(g, m, n, level === "sweet" ? 3 : 4), z2 = mvZ(g.pts, MG.MV({ [m]:n })), win = winF(g.pts.concat(z2), { pad:1, min:[10, 8] }), pic = gridF(PLQ(win), [dashF(g.pcs), purF(pcM(g, { [m]:n }))]);
  return MC({ cat:"mg-rule", key:"ru" + m, pic, q:`The dashed graph is ${YV0}. Which rule gives the purple one?`, opts:L.map(z => YW(z[0])), whys:L.map(z => z[1]), two:true, why:() => `${{ c:`Every height has changed by ${an_(n)}, and nothing has moved across.`, b:`Every point has moved ${an_(n)} ${dirM("b", n)}, at the same height.`, k:n === -1 ? "Every height has changed sign." : `Every height is ${n === 2 ? "twice" : "half"} what it was, and nothing has moved across.`, a:n === -1 ? `Every ${X_} has changed sign, and the heights are the same.` : `It is ${n > 1 ? "half" : "twice"} as wide, with the same heights.` }[m]} ${doesM(m, n)}` });
}
/* ---------- in words ---------- */
function mgWord(level){
  const [m, n] = level === "sweet" ? pick([["c", 4], ["c", -5], ["b", 6], ["c", 7], ["b", 2]]) : pick([["b", -4], ["b", 5], ["b", -7], ["c", -6]]), W = [["up", "Up"], ["down", "Down"], ["left", "Left"], ["right", "Right"]], ok = dirM(m, n), opp = { up:"down", down:"up", left:"right", right:"left" }[ok];
  return FORMQ({ cat:"mg-word", key:"wd" + m, q:`Start with ${YV0}. How does ${YV(MV_(m, n))} move it?`, why:() => doesM(m, n) }, [{ lab:"Which way?", opts:W, ans:ok, whys:Object.fromEntries(W.map(([k]) => [k, k === opp ? (m === "b" ? `Each point looks ${n > 0 ? "back" : "ahead"} ${an_(n)}, so the graph goes ${ok}.` : `${n > 0 ? "Adding makes" : "Taking away makes"} every height ${n > 0 ? "bigger" : "smaller"}.`) : m === "b" ? "The number is inside the brackets, so it moves across." : "The number is outside the brackets, so it changes the height."])) }, rowNum("How far?", Math.abs(n), { slips:slipL(Math.abs(n), []), nudges:[{ x:-Math.abs(n), msg:"The right size. The button says which way, so just type how far." }] })]);
}
/* ---------- where do the corners go? ---------- */
const PLB = { mild:[["k", 2, ["s1", "s4"]], ["k", .5, SHN], ["c", -2, ["s2", "s1"]]], medium:[["a", 2, SHN], ["a", .5, ["s1"]], ["k", .5, SHN], ["a", 2, SHN]], spicy:[["k", -1, ["s1", "s2", "s4"]], ["a", -1, ["s1", "s2", "s3"]], ["a", .5, ["s1"]], ["k", -.5, ["s1", "s2", "s4"]]] };
function mgPlot(level){
  const [m, n, G] = pick(PLB[level]), g = MG.gOf(pick(G)), V = MV_(m, n), z = g.pts, A = zigM(z, V), win = winF(z.concat(A), { pad:1, min:[10, 9] }), sl = MG.slipV(m, n).map(o => [zigM(z, MG.MV(o)), MG.slipW(m, n, o)]).concat([[z, "Those are the corners of the first graph."]]);
  return PLOTQ({ cat:"mg-plot", key:"pl" + m + n, q:`${z.map((_, i) => "ABCD"[i]).join(", ").replace(/, (\w)$/, " and $1")} are the corners of ${YV0}. Click where each one goes on ${YV(V)}.`, why:() => `${doesM(m, n)} ${z.map((p, i) => NW(`${"ABCD"[i]}: ${plainT(PTH(p))} → ${plainT(PTH(A[i]))}`)).join(", ")}.` }, PLQ(win), 4, ps => { if(ps.every((p, i) => eqPt(p, A[i]))) return true; if(A.every(a => ps.some(p => eqPt(p, a)))) return true; const s = sl.find(([B]) => ps.every((p, i) => eqPt(p, B[i]))); if(s) return s[1]; const i = ps.findIndex((p, j) => !eqPt(p, A[j])), k = ps.filter((p, j) => eqPt(p, A[j])).length; return `${k ? `${cap(wordN(k))} of them ${k === 1 ? "is" : "are"} right. ` : ""}Check ${"ABCD"[i]}.`; }, A, { names:z.map((_, i) => `where ${"ABCD"[i]} goes`), join:"path", lay:[dashF(g.pcs), cornL(z, FCOL.f)], ansDraw:(gg, line) => line(A, PLN.green, "7 6") });
}
/* ---------- the missing number ---------- */
const LTR = { c:() => `${Y_} = ${fofx} ${cO(`+ ${C_}`)}`, b:() => `${Y_} = ${F_}(${X_} ${cB(`${MINUS} ${LV("b")}`)})`, k:() => `${Y_} = ${cO(LV("k"))}${fofx}`, a:() => `${Y_} = ${F_}(${cB(LV("a"))}${X_})` };
const NMB = { sweet:[["c", [2, 3, -2, -3]]], medium:[["b", [3, 2, -2]], ["k", [2, .5]], ["a", [2]]], spicy:[["b", [-3, -2]], ["a", [.5, 2]], ["k", [-1, .5]], ["a", [.5]]] };
function mgNum(level){
  const [m, ns] = pick(NMB[level]), n = pick(ns), g = MG.gOf(pick(SHN)), V = MV_(m, n), p = m === "k" ? g.pts.find(z => z[1] && z[0]) || g.pts.find(z => z[1]) : m === "a" ? g.pts.find(z => z[0] && z[1]) || g.pts.find(z => z[0]) : g.pts[1], Q = MG.mvMap(V, p), i = g.pts.indexOf(p), z2 = zigM(g.pts, V), win = winF(g.pts.concat(z2), { pad:1, min:[10, 8] }), L = LV(m), pic = gridF(PLQ(win), [dashF(g.pcs), purF(pcM(g, { [m]:n }))]);
  const sl = { c:[[-n, `The heights go ${n > 0 ? "up" : "down"}.`], [Q[1], "That is the new height. How much did it change?"]], b:[[-n, `The rule says ${EQ0(`${X_} ${MINUS} ${LV("b")}`)}, so ${LV("b")} is how far <b>right</b> it goes. It went ${dirM("b", n)}.`], [Q[0], "That is where the point is now. How far did it move?"]], k:[[Q[1] - p[1], "That is how much the height changed. What was it multiplied by?"], [1 / n, "Turn it round: the new height ÷ the old height."], [-n, "Check the sign."]], a:[[1 / n, `Check: the new ${X_} times ${L} has to give the old one. ${n > 1 ? "It is narrower, so the number is more than 1." : "It is wider, so the number is less than 1."}`], [Q[0] - p[0], `That is how far it moved. What is ${X_} multiplied by?`], [-n, "Check the sign."]] }[m];
  return NUMQ(MGQ({ tab:TABM[m], kind:"find", g:g.id, n }, { cat:"mg-num", key:"nm" + m, start:"see", stop:"see", only:["see"], only2:["see", "match", "num", "rule", "chk"], view:VWM[m], calc:false, pic, q:`The dashed graph is ${YV0}, and the purple one is ${EQ0(LTR[m]())}. What is ${L}?`, why:() => `Follow one corner: ${PTH(p)} goes to ${PTH(Q)}. ${{ c:`The height changes by ${nv(n)}`, b:`It goes ${an_(n)} ${dirM("b", n)}${n < 0 ? `, and ${EQ0(`${X_} ${MINUS} (${nv(n)}) = ${X_} + ${an_(n)}`)}` : ""}`, k:`${EQ0(`${nv(n)} × ${nb(p[1])} = ${nv(Q[1])}`)}`, a:`${EQ0(`${nv(n)} × ${nb(Q[0])} = ${nv(p[0])}`)}: the new ${X_} looks back to the old one` }[m]}, so ${EQ0(`${L} = ${nv(n)}`)}.` }), [F(n, { neg:true, frac:!isWh(n), slips:slipL(n, sl) })], `${L} = @0@`);
}
/* ---------- a rule for the new graph ---------- */
/* the rule of y = kf(a(x − b)) + c as it is typed */
const SG_ = v => v < 0 ? "−" : "+", TXN = v => v === .5 ? "½" : v < 0 ? "−" + TXN(-v) : String(v);
function ruleM(s, o){ const { c, b, k, a } = Object.assign({ c:0, b:0, k:1, a:1 }, o), x = a === 1 ? "x" : a === -1 ? "−x" : `${TXN(a)}x`, u = b ? `${x} ${SG_(-b)} ${Math.abs(b)}` : x, bare = u === "x", B = { "x²":bare ? "x²" : `(${u})²`, "|x|":`|${u}|`, "√x":bare ? "√x" : `√(${u})`, "2^x":bare ? "2^x" : `2^(${u})` }[s]; return `${k === 1 ? "" : k === -1 ? "−" : TXN(k) + (s === "2^x" ? " × " : "")}${B}${c ? ` ${SG_(c)} ${Math.abs(c)}` : ""}`; }
const EQB = { medium:[["x²", "b", [3, -2, 4]], ["x²", "c", [-4, 5]], ["|x|", "b", [2, -3]], ["√x", "b", [3, -4]], ["x²", "k", [3, .5]], ["√x", "c", [2]], ["|x|", "c", [-3]]], spicy:null };
function mgEq(level){
  if(level === "medium"){ const [s, m, ns] = pick(EQB.medium), n = pick(ns), W = MG.slipV(m, n).filter(o => !sameMv(RU(s).f, MV_(m, n), MG.MV(o))), keys = { "x²":["²", "(", ")", "−"], "|x|":["|", "−"], "√x":["√", "(", ")", "−"] }[s].concat(n === .5 ? ["½"] : []);
    return RULEQ({ cat:"mg-eq", key:"eq" + s + m, lab:"", q:`${ruleF(s)}. Write the rule of ${YV(MV_(m, n))}.`, keys, why:() => `${{ c:`${n > 0 ? "Add" : "Take away"} ${an_(n)} ${n > 0 ? "to" : "from"} the output`, b:`Write ${EQ0(`${X_} ${n > 0 ? MINUS : "+"} ${an_(n)}`)} in place of ${X_}`, k:`Multiply the output by ${nv(n)}` }[m]}: ${ruleY(ruleM(s, { [m]:n }))}.` }, ruleM(s, { [m]:n }), W.map(o => [ruleM(s, o), MG.slipW(m, n, o)]).concat(m === "b" ? [[ruleM(s, { c:-n }), "That changes the output. The number is inside the brackets, with x."]] : [])); }
  const s = pick(["x²", "x²", "|x|"]), b = pick([-3, -2, 1, 2, 3]), c = pick([-4, -3, 1, 2, -1]), k = pick([1, 1, -1]), V = { b, c, k }, win = winF([[b, c], [b - 3, c + 6 * k], [b + 3, c + 6 * k]], { pad:1, min:[12, 11] }), pic = gridF(PLQ(win), [purF(MG.mvPcs(wholeQ(s), MG.MV(V))), { dots:[[b, c]], c:FCOL.g, r:4.6 }]);
  return RULEQ({ cat:"mg-eq", key:"eg" + s, lab:"", pic, q:`This is the graph of ${ruleY(s)} after it was ${k < 0 ? "flipped over and " : ""}moved. It was not stretched. What is its rule?`, keys:s === "x²" ? ["²", "(", ")", "−"] : ["|", "−"], why:() => `Its ${k > 0 ? "lowest" : "highest"} point went from (0, 0) to ${PTH([b, c])}: ${an_(b)} ${dirM("b", b)} and ${an_(c)} ${dirM("c", c)}.${k < 0 ? " It opens downwards, so there is a minus sign in front." : ""} So it is ${ruleY(ruleM(s, V))}.` }, ruleM(s, V), [[ruleM(s, { b:-b, c, k }), `Try ${NW(`${X_} = ${nv(b)}`)} in yours. The ${k > 0 ? "lowest" : "highest"} point is there, so the part inside has to be 0.`], [ruleM(s, { b, c:-c, k }), "Look at the height of its turning point."], [ruleM(s, { b:c, c:b, k }), "The number across goes inside, and the number up or down goes at the end."], [ruleM(s, { b, c, k:-k }), k < 0 ? "This one opens downwards." : "This one opens upwards."], [ruleM(s, { b:-b, c:-c, k }), "Check both signs."], [ruleM(s, { b, k }), "Now move it up or down as well."], [ruleM(s, { c, k }), "Now move it across as well."]]);
}
/* ---------- the domain and the range ---------- */
function mgDR(level){
  const [m, ns] = pick({ mild:[["c", [3, -2]], ["b", [4, -3]]], medium:[["k", [2, .5, 3]], ["a", [2, .5]], ["b", [-5]]], spicy:[["k", [-1, -2]], ["a", [-1, 4, -2]], ["bc", [2, -3]]] }[level]), n = pick(ns), V = m === "bc" ? MG.MV({ b:n, c:pick([4, -5]) }) : MV_(m, n), [D, R] = pick([[IV(-2, 6, 1, 1), IV(-4, 8, 1, 1)], [IV(-4, 8, 1, 1), IV(-2, 6, 1, 1)], [IV(0, 8, 1, 1), IV(-6, 4, 1, 1)], [IV(-8, 4, 1, 0), IV(2, 6, 0, 1)]]), D1 = MG.mvSet(V, D, 0), R1 = MG.mvSet(V, R, 1);
  const inv = MG.MV({ c:-V.c, b:-V.b, k:1 / V.k, a:1 / V.a }), swp = MG.MV({ c:V.b, b:V.c, k:V.a, a:V.k }), O = (S, i, S1) => { const x = i ? "y" : "x", L = [[ivH(S1, x)]], ch = ivKey(S) !== ivKey(S1), add = (U, w) => { const h = ivH(U, x); if(L.length < 3 && !L.some(z => z[0] === h)) L.push([h, w]); }; if(ch) add(S, i ? "The heights have changed." : "The inputs have changed."); add(MG.mvSet(inv, S, i), ch ? (i ? "Check with one height." : `Which way does it move across, or is it wider or narrower?`) : ""); add(MG.mvSet(swp, S, i), i ? "The number is inside the brackets, so the heights stay the same." : "The number is outside the brackets, so the inputs stay the same."); add(MG.mvSet(MG.MV({ c:2, b:2 }), S, i), i ? "Look at what the number does to the heights." : "Look at what the number does to the inputs."); return rowPick(i ? "New range" : "New domain", L.map(z => z[0] === L[0][0] ? z : [z[0], ch ? z[1] : i ? "Only the inputs change here." : "Only the heights change here."])); };
  return FORMQ({ cat:"mg-dr", key:"dr" + m, q:`${F_} has domain ${ivH(D, "x")} and range ${ivH(R, "y")}. What about ${YV(V)}?`, why:() => m === "bc" ? `${doesM("b", V.b)} That changes the domain: ${ivH(D1, "x")}. ${doesM("c", V.c)} That changes the range: ${ivH(R1, "y")}.` : `${doesM(m, n)} ${"ck".includes(m) ? `So only the range changes: ${ivH(R1, "y")}.` : `So only the domain changes: ${ivH(D1, "x")}.`}${n < 0 && "ka".includes(m) ? " A negative number swaps the two ends round." : ""}` }, [O(D, 0, D1), O(R, 1, R1)]);
}
/* ---------- outside or inside? ---------- */
function mgSort(level){
  const L = level === "sweet" ? [[{ c:pick([2, 4]) }, "h"], [{ c:pick([-1, -5]) }, "h"], [{ b:pick([3, 1]) }, "x"], [{ b:pick([-2, -6]) }, "x"]] : [[{ k:pick([2, 3]) }, "h"], [{ a:pick([2, 3]) }, "x"], [{ b:pick([-1, -4]) }, "x"], [pick([{ k:.5 }, { k:-1 }]), "h"], [pick([{ a:.5 }, { a:-1 }]), "x"], [{ c:-3 }, "h"]].slice(0, 5);
  return SORTQ({ cat:"mg-sort", key:"so", q:`Each rule changes the graph of ${YV0}. Does it change how <b>high</b> the points are, or does it move them <b>across</b>?`, nudge:"Is the number inside the brackets or outside?", why:() => `Outside the brackets works on the output: the heights change. Inside works on the input: the points move across, and their heights stay the same.` }, L.map(([V, k]) => [YW(V), k]), [["h", "How high"], ["x", "Across"]]);
}
/* ---------- a value after a move ---------- */
function mgVal(level){
  const xs = [0, 1, 2, 3, 4, 5, 6], ys = shuffle([-2, 1, 3, 4, 7, 8, 10]), f = x => ys[xs.indexOf(x)], G = pick({ sweet:[{ c:3 }, { c:-2 }, { c:5 }], mild:[{ b:2 }, { b:-1 }, { b:1 }, { b:-3 }], spicy:[{ a:2, c:1 }, { k:2, c:-3 }, { b:1, c:4 }, { a:2 }, { k:3, b:-2 }] }[level]), V = MG.MV(G), xq = pick(xs.filter(x => { const o = MG.mvBack(V, x); return xs.includes(o) && o !== x && (!V.b || xs.includes(x + V.b)) || !V.b && V.a === 1 && x > 0; })), old = MG.mvBack(V, xq), v = V.k * f(old) + V.c, sl = [];
  if(V.b) sl.push([f(xq) != null ? V.k * f(xq) + V.c : null, `That uses ${FX(xq)}. Work out what is inside the brackets first.`], [f(xq + V.b) != null ? V.k * f(xq + V.b) + V.c : null, `Inside the brackets: ${EQ0(`${xq} ${V.b > 0 ? MINUS : "+"} ${an_(V.b)} = ${old}`)}.`], [f(xq) - V.b, "The number is inside the brackets, so it changes the input, not the output."]); if(V.a !== 1) sl.push([V.a * f(xq) + V.c, "The 2 is inside the brackets: double the input first."], [f(xq) + V.c, `Inside the brackets: ${EQ0(`2 × ${xq} = ${old}`)}.`]); if(V.c) sl.push([V.k * f(old), `Now ${V.c > 0 ? "add" : "take away"} ${an_(V.c)}.`], [f(xq + V.c), `The ${an_(V.c)} is outside the brackets: change the output, not the input.`]); if(V.k !== 1 && V.c) sl.push([V.k * (f(old) + V.c), "Multiply first, then take away."]);
  return NUMQ({ cat:"mg-val", key:"vl" + Object.keys(G).join(""), calc:false, q:`${EQ0(`${fxH("g", X_)} = ${MG.mvH(V)}`)}. Use the table to find ${fxH("g", nv(xq))}.${tabQ(X_, xs, fofx, ys)}`, why:() => `${EQ0(`${fxH("g", nv(xq))} = ${MG.mvH(V).replace(/<i class="lv">x<\/i>/g, V.a !== 1 ? ` × ${nv(xq)}` : nv(xq))}`)}.${old !== xq ? ` Inside the brackets is ${nv(old)}, and` : ""} ${EQ0(`${FX(old)} = ${nv(f(old))}`)}${V.k !== 1 || V.c ? `, so the answer is ${EQ0(`${V.k !== 1 ? `${nv(V.k)} × ${nb(f(old))}` : nv(f(old))}${V.c ? ` ${V.c > 0 ? "+" : MINUS} ${an_(V.c)}` : ""} = ${nv(v)}`)}` : ""}.` }, [F(v, { neg:v < 0, slips:slipL(v, sl.filter(z => z[0] != null)) })], `${fxH("g", nv(xq))} = @0@`);
}
/* ---------- back to the first graph ---------- */
function mgBack(level){
  const [m, ns] = pick(level === "medium" ? [["b", [3, -4]], ["c", [5, -2]], ["k", [2]]] : [["a", [2, .5]], ["k", [.5, -1, 3]], ["b", [-5]], ["a", [4]]]), n = pick(ns), V = MV_(m, n), P = { c:[7, 2], b:[8, 5], k:[4, n === .5 ? 5 : n === 3 ? 12 : 10], a:[n > 1 ? 3 : 10, 7] }[m], A = MG.mvFrom(V, P), fw = MG.mvMap(V, P), sl = i => slipL(A[i], [[fw[i], "That goes forwards. You know the new point, so go back to the old one."], [P[i], i ? "The heights are different." : `The ${X_}-values are different.`]]);
  return NUMQ({ cat:"mg-back", key:"bk" + m, calc:false, q:`You can’t see the graphs. ${PTH(P)} is on ${YV(V)}. Which point must be on ${YV0}?`, why:() => `${doesM(m, n)} Go back: ${{ c:`${EQ0(`${nv(P[1])} ${n > 0 ? MINUS : "+"} ${an_(n)} = ${nv(A[1])}`)}`, b:`put in ${nv(P[0])}, and ${F_} looks at ${EQ0(`${nv(P[0])} ${n > 0 ? MINUS : "+"} ${an_(n)} = ${nv(A[0])}`)}`, k:`${EQ0(`${nv(n)} × ${nb(A[1])} = ${nv(P[1])}`)}`, a:`put in ${nv(P[0])}, and ${F_} looks at ${EQ0(`${nv(n)} × ${nv(P[0])} = ${nv(A[0])}`)}` }[m]}. So ${PTH(A)} is on ${YV0}.` }, [0, 1].map(i => F(A[i], { neg:true, w:"co", al:i ? "y" : "x", slips:sl(i) })), "( @0@ , @1@ )");
}
/* ---------- two ways to say it ---------- */
const TWB = [["x²", "a", 2], ["|x|", "a", 2], ["|x|", "k", 2], ["√x", "a", 4], ["2^x", "b", 1], ["x²", "a", .5], ["6/x", "a", 2]];
function mgSame(level){
  const [s, m, n] = pick(TWB), g = MG.gOf(s), V = MV_(m, n), [W, w1, w2] = MG.twinOf(g, V), bad = MG.slipV(m, n).map(o => MG.MV(o)).concat([MG.MV({ c:n }), MG.MV({ k:3 }), MG.MV({ b:2 })]).filter(U => !MG.mvEqual(g.f, V, U)), seen = new Set(), B = bad.filter(U => { const k = MG.mvH(U); if(seen.has(k)) return false; seen.add(k); return true; }).slice(0, 2);
  const tr = U => { const F1 = MG.mvFn(V, g.f), H = MG.mvFn(U, g.f), x = [1, 2, 4, 3, -1, -2, 0].find(x => isFinite(F1(x)) && isFinite(H(x)) && !near0(F1(x), H(x)) && isWh(4 * F1(x)) && isWh(4 * H(x))); return x == null ? "" : `Try ${NW(`${X_} = ${nv(x)}`)}: ${HV_(V)} gives ${nv(F1(x))}, but this one gives ${nv(H(x))}.`; };
  return MC({ cat:"mg-same", key:"sm" + s + m, q:`${ruleF(s)}. Two different moves can give the same graph. Which one gives the same graph as ${YV(V)}?`, opts:[YV(W)].concat(B.map(U => YV(U))), whys:[null].concat(B.map(tr)), why:() => `${cap(w2).replace(/^<Span/, "<span")} It works for this ${F_}, not for every one.` });
}
/* ---------- moves in real life ---------- */
const FN = (n, x) => EQ0(`${fxH(n, x)}`), LH = LV("h"), LTm = LV("t");
const LIFE = [
  { l:["sweet", "mild"], k:"tmp", q:`${FN("T", LH)} is the temperature at ${LH} o’clock today. Tomorrow will be 3 degrees warmer all day. Which rule is tomorrow’s temperature?`, o:[`${fxH("T", LH)} + 3`, [`${LV("T")}(${LH} + 3)`, "That is today’s temperature 3 hours later."], [`3${fxH("T", LH)}`, "That is 3 times as many degrees."], [`${LV("T")}(${LH} − 3)`, "That is today’s temperature 3 hours before."]], w:"Every output is 3 more, so the 3 goes outside the brackets." },
  { l:["sweet", "mild", "medium"], k:"tide", q:`${FN("H", LTm)} is the height of the tide ${LTm} hours after midnight. Tomorrow the same thing happens, but 1 hour later. Which rule is tomorrow’s tide?`, o:[`${LV("H")}(${LTm} − 1)`, [`${LV("H")}(${LTm} + 1)`, "Then it would happen 1 hour <b>earlier</b>. Tomorrow looks back 1 hour."], [`${fxH("H", LTm)} − 1`, "That makes the water lower."], [`${fxH("H", LTm)} + 1`, "That makes the water higher."]], w:`At any time tomorrow, the tide is where it was 1 hour before that today: ${EQ0(`${LTm} − 1`)}. The time is the input.` },
  { l:["sweet"], k:"taxi", q:`${FN("C", LV("d"))} is the cost of a taxi ride of ${LV("d")} km. On Sundays every ride costs $2 more. Which rule is the cost on Sunday?`, o:[`${fxH("C", LV("d"))} + 2`, [`${LV("C")}(${LV("d")} + 2)`, "That is the cost of a ride that is 2 km longer."], [`2${fxH("C", LV("d"))}`, "That is twice the cost."], [`${LV("C")}(${LV("d")} − 2)`, "That is the cost of a ride that is 2 km shorter."]], w:"The cost is the output. Every output is 2 more." },
  { l:["mild", "medium"], k:"bus", q:`${FN("D", LTm)} is how far a bus has gone ${LTm} minutes after 8:00. The next bus does exactly the same trip, 10 minutes later. Which rule is the next bus?`, o:[`${LV("D")}(${LTm} − 10)`, [`${LV("D")}(${LTm} + 10)`, "That bus would be 10 minutes ahead."], [`${fxH("D", LTm)} − 10`, "That bus would be 10 km behind all the time, even at the end."], [`10${fxH("D", LTm)}`, "That bus would go 10 times as far."]], w:"The next bus is where the first one was 10 minutes before. The time is the input, so the 10 goes inside." },
  { l:["mild", "medium"], k:"sold", q:`${FN("S", LH)} is how many pies a bakery has sold ${LH} hours after it opens. On Saturday it has always sold twice as many. Which rule is Saturday?`, o:[`2${fxH("S", LH)}`, [`${LV("S")}(2${LH})`, "That sells the same number, but in half the time."], [`${fxH("S", LH)} + 2`, "That is only 2 pies more."], [`${LV("S")}(${LH} + 2)`, "That is 2 hours ahead."]], w:"The number of pies is the output. Every output is doubled." },
  { l:["medium"], k:"play", q:`${FN("L", LTm)} is how loud a recording is after ${LTm} seconds. Someone plays it at double speed. Which rule is it now?`, o:[`${LV("L")}(2${LTm})`, [`2${fxH("L", LTm)}`, "That makes it louder. It is the time that changes."], [`${LV("L")}(½${LTm})`, "That is half speed."], [`${fxH("L", LTm)} + 2`, "That makes it louder. It is the time that changes."]], w:`After ${LTm} seconds you have heard 2${LTm} seconds of the recording. The time is the input.` },
  { l:["medium", "spicy"], k:"slow", q:`${FN("P", LTm)} is how far a runner has gone after ${LTm} seconds. A video of the race is played at half speed. Which rule is the video?`, o:[`${LV("P")}(½${LTm})`, [`½${fxH("P", LTm)}`, "Then the runner would only get half as far. In the video, the runner still finishes."], [`${LV("P")}(2${LTm})`, "That is double speed."], [`${fxH("P", LTm)} − ½`, "That puts the runner half a metre back."]], w:`After ${LTm} seconds of video you have seen ½${LTm} seconds of the race. The video takes twice as long.` },
  { l:["spicy"], k:"tide2", q:`${FN("H", LTm)} is the height of the tide in centimetres, ${LTm} hours after midnight. Tomorrow everything happens 1 hour later, and the water is always 20 cm higher. Which rule is tomorrow?`, o:[`${LV("H")}(${LTm} − 1) + 20`, [`${LV("H")}(${LTm} + 1) + 20`, "Then it would happen 1 hour earlier."], [`${LV("H")}(${LTm} − 20) + 1`, "Those are the wrong way round. The time is the input, and the height is the output."], [`${LV("H")}(${LTm} − 1 + 20)`, "Both numbers are inside. The 20 cm belongs to the height."]], w:"Later changes the input, so it goes inside. Higher changes the output, so it goes outside." },
  { l:["spicy"], k:"game", q:`In a game, ${FN("J", LTm)} is the height of a jump after ${LTm} seconds. A power-up makes each jump twice as high, but it takes the same time. Another one plays the whole game at double speed. With <b>both</b>, which rule is the jump?`, o:[`2${LV("J")}(2${LTm})`, [`4${fxH("J", LTm)}`, "The speed changes the time, not the height."], [`2${LV("J")}(½${LTm})`, "Double speed means more of the game goes by in each second: 2 of them."], [`${LV("J")}(2${LTm}) + 2`, "Twice as high is × 2, not 2 more."]], w:`Twice as high: 2 outside. Double speed: 2 inside. The jump is twice as high, and over in half the time.` }
];
function mgReal(level){ const z = pick(LIFE.filter(r => r.l.includes(level))); return MC({ cat:"mg-real", key:"re" + z.k, two:true, q:z.q, opts:z.o.map(x => EQ0(Array.isArray(x) ? x[0] : x)), whys:z.o.map(x => Array.isArray(x) ? x[1] : null), why:() => z.w }); }
/* ---------- spot the mistake ---------- */
const MGM = {
  mild:[
    [() => `${SAYS("Leo", `${YW({ b:-4 })} moves the graph right 4, because + means right.`)}`, ["No: it moves left 4", ["Leo is right", `Try a point. If ${EQ0(`${FX(6)} = 1`)}, which ${X_} gives ${FX(6)} now? 2, because ${EQ0("2 + 4 = 6")}.`], ["No: it moves up 4", "The 4 is inside the brackets, so the heights stay the same."]], () => `Each point looks <b>ahead</b> 4: at ${NW(`${X_} = 2`)} the new graph is where the old one was at 6. So it moves left 4.`],
    [() => `${SAYS("Ava", `${YW({ c:-2 })} moves the graph left 2.`)}`, ["No: it moves down 2", ["Ava is right", "The 2 is outside the brackets. It is taken from the height."], ["No: it moves right 2", "The 2 is outside the brackets. It is taken from the height."]], () => "Outside the brackets changes the output. Every height is 2 less."],
    [() => `${SAYS("Kai", `In ${YW({ c:3 })}, the top of the graph moves up more than the bottom.`)}`, ["No: every point moves up exactly 3", ["Kai is right: the top is higher already", "3 is added to each height. It doesn’t matter how high the point is."], ["No: every point is 3 times as high", "3 is added, not multiplied."]], () => "The same number is added to every height, so the graph keeps its shape."],
    [() => `${SAYS("Zara", `In ${YW({ k:2 })}, every point moves.`)}`, [`No: points on the ${X_}-axis stay where they are`, ["Zara is right: every height is doubled", `What is 2 × 0?`], [`No: points on the ${Y_}-axis stay where they are`, "On that axis the input is 0. It is the <b>height</b> that is doubled."]], () => `${EQ0("2 × 0 = 0")}, so a point with a height of 0 doesn’t move.`]
  ],
  medium:[
    [() => `${SAYS("Noah", `${YW({ a:2 })} is twice as wide, because of the 2.`)}`, ["No: it is half as wide", ["Noah is right", `A point at ${NW(`${X_} = 4`)} goes to ${NW(`${X_} = 2`)}, because ${EQ0("2 × 2 = 4")}.`], ["No: it is twice as tall", "The 2 is inside the brackets, so the heights stay the same."]], () => `Each new ${X_} is doubled before ${F_} works on it. So it gets to the same place in half the distance.`],
    [() => `${PTH([3, 5])} is on ${YV0}. ${SAYS("Mia", `So ${PTH([3, 7])} is on ${YW({ k:2 })}.`)}`, [`No: ${PTH([3, 10])} is`, ["Mia is right: 5 + 2 = 7", "The 2 multiplies the height."], [`No: ${PTH([6, 10])} is`, `Only the height changes. ${X_} stays the same.`]], () => `${EQ0(`2${FX(3)} = 2 × 5 = 10`)}. The 2 multiplies the height.`],
    [() => `${ruleF("x²")}. ${SAYS("Tom", `${YW({ b:3 })} is ${EQ0(`${Y_} = ${X_}<sup>2</sup> ${MINUS} 3`)}.`)}`, [`No: it is ${EQ0(`${Y_} = (${X_} ${MINUS} 3)<sup>2</sup>`)}`, ["Tom is right", `That is ${HV_(MG.MV({ c:-3 }))}. It moves down 3.`], [`No: it is ${EQ0(`${Y_} = ${X_}<sup>2</sup> ${MINUS} 9`)}`, `Put all of ${EQ0(`${X_} ${MINUS} 3`)} in place of ${X_}, with brackets.`]], () => `All of ${EQ0(`${X_} ${MINUS} 3`)} goes in, and then it is squared. The lowest point moves to (3, 0).`],
    [() => `The domain of ${F_} is ${ivH(IV(0, 6, 1, 1), "x")}. ${SAYS("Hana", `The domain of ${HV_(MG.MV({ c:4 }))} is ${ivH(IV(4, 10, 1, 1), "x")}.`)}`, ["No: the domain is the same as before", ["Hana is right: everything moves 4", "It moves <b>up</b> 4. That changes the range."], [`No: it is ${ivH(IV(-4, 2, 1, 1), "x")}`, "The 4 is outside the brackets, so nothing moves across."]], () => "The graph moves up, so the range changes. The same numbers still go in."]
  ],
  spicy:[
    [() => `${SAYS("Ravi", `${HV_(MG.MV({ k:-1 }))} and ${HV_(MG.MV({ a:-1 }))} always give the same graph.`)} Test it with ${ruleF("x²")}.`, [`No: one opens down, and the other is still ${EQ0(`${X_}<sup>2</sup>`)}`, ["Ravi is right: a minus is a minus", `Try ${NW(`${X_} = 1`)}: ${EQ0(`${MINUS}${FX(1)} = ${MINUS}1`)}, but ${EQ0(`${FX(-1)} = 1`)}.`], ["No: both of them open down", `${EQ0(`(${MINUS}${X_})<sup>2</sup> = ${X_}<sup>2</sup>`)}, so that one doesn’t change.`]], () => `Outside, the height changes sign: it flips over the ${X_}-axis. Inside, the input changes sign: it flips over the ${Y_}-axis.`],
    [() => `${PTH([1, 4])} is on ${YV0}. ${SAYS("Isla", `So ${PTH([1, 14])} is on ${YV(MG.MV({ k:2, c:3 }))}.`)}`, [`No: ${PTH([1, 11])} is`, ["Isla is right: 4 + 3 = 7, then double it", "The rule multiplies first, then adds."], [`No: ${PTH([4, 8])} is`, "Both numbers are outside the brackets, so both change the height."]], () => `${EQ0("2 × 4 + 3 = 11")}. Multiply first, then add.`],
    [() => `${ruleF("√x")} starts at (0, 0). ${SAYS("Jack", `${YW({ b:-5 })} starts at (5, 0).`)}`, [`No: it starts at ${PTH([-5, 0])}`, ["Jack is right", `Put in 5: ${EQ0("√(5 + 5) = √10")}. It starts where the part under the root is 0.`], [`No: it starts at ${PTH([0, 5])}`, "The 5 is inside, so the starting height is still 0."]], () => `It starts where ${EQ0(`${X_} + 5 = 0`)}, at ${NW(`${X_} = ${MINUS}5`)}.`]
  ]
};
function mgMis(level){ const [q, L, why] = pick(MGM[level] || MGM.mild), T = q(); return MC({ cat:"mg-mis", key:"m" + plainT(T).slice(0, 40), q:`${T} What would you say?`, opts:[L[0]].concat(L.slice(1).map(z => z[0])), whys:[null].concat(L.slice(1).map(z => z[1])), why }); }
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, make
   it, and read it without the steps; Spicy, work backwards, two ideas at
   once, and the places where a shortcut fails.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof ioPick === "function") PLANS_Q.io = {
  sweet:[ioPick, ioArr, ioIs, ioPut, ioTab, ioVl, ioRead, ioBreak, ioDom, ioReal],
  mild:[ioIs, ioArr, ioPut, ioVl, ioBack, ioRead, ioDom, ioRan, ioReal, ioMis],
  medium:[ioVl, ioPut, ioBack, ioRan, ioRule, ioMakeP, ioRead, ANY(ioTab, ioPick), ioReal, ioMis],
  spicy:[ioMakeP, ioPut, ioBack, ioRule, ioRan, ioUnk, ioReal, ioVl, ioDom, ioMis]
};
if(typeof mgFly === "function") PLANS_Q.mg = {
  sweet:[mgFly, mgPt, mgSlide, mgWhich, mgVal, mgSort, mgWord, mgRule, mgReal, mgNum],
  mild:[mgPt, mgSlide, mgWhich, mgPlot, mgRule, mgWord, mgVal, mgReal, mgDR, mgMis],
  medium:[mgPlot, mgEq, mgSlide, mgWhich, mgNum, mgDR, mgSort, mgBack, mgReal, mgMis],
  spicy:[mgSlide, mgEq, mgPlot, mgBack, mgSame, mgDR, mgNum, mgVal, mgReal, mgMis]
};
if(typeof rsTest === "function") PLANS_Q.rs = {
  sweet:[rsRide, rsTest, rsDraw, rsPts, rsEdge, rsSide, rsStory, rsOne, rsRead, rsMax],
  mild:[rsTest, rsDraw, rsStory, rsOne, rsPts, rsSide, rsRead, rsEdge, rsMax, rsMis],
  medium:[rsDraw, rsTest, rsRead, rsStory, rsOne, rsSide, rsPts, rsSame, rsMax, rsMis],
  spicy:[rsDraw, rsSame, rsRead, rsWhy, rsOne, rsUnk, rsSide, rsStory, rsPts, rsMis]
};
if(typeof mxReg === "function") PLANS_Q.mx = { sweet:[mxSI, mxLine, mxArea], mild:[mxLine, mxSI, mxReg, mxAbove], medium:[mxAbove, mxRoot, mxArea, mxReg, mxVert], spicy:[mxGrow, mxRoot, mxAbove, mxArea, mxVert] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["io", "mg", "rs", "mx", "io", "rs", "mg", "io", "mx", "rs"], mild:["io", "rs", "mg", "mx", "io", "mg", "mx", "rs", "io", "mg"], medium:["mg", "rs", "mx", "io", "mg", "mx", "rs", "io", "mx", "rs"], spicy:["mx", "rs", "mg", "mx", "io", "mg", "mx", "rs", "mx", "io"] };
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "");
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__FNQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = k === "mx" ? PLANS_Q.mx[level].slice() : shuffle(PLANS_Q[k][level]); });
    MIXPAT[level].forEach(k => {
      const used = new Set(items.map(x => x.cat)); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (used.has(got.cat) && !used.has(it.cat))) got = Object.assign(it, { _j:j }); if(!used.has(it.cat)) break; }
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
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  if(figOnly(MQ)) return startIdx(MQ);
  const i = E.IDX[MQ.stop]; return i == null || i < 1 ? 1 : Math.max(i, startIdx(MQ));
}
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* a helper step before the check? */
const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };
const DROPS = new Set(["pred", "live", "mine", "sum"]);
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
  if(it.settled) E.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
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
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase())}`;
  return [s.t, tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, "")];
}
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; if(!s) return ""; const [t, tip] = wordsOf(s); return `<span><b>${i}. ${t}</b> ${tip}${i >= lim && !MQ.settled && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK : ""}</span>`; };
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
  const locked = k >= lim && !MQ.settled && !MS.tw;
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
  if(s.t === "pad") return markPad(it, s);
  if(s.t === "arr") return markArr(it, s);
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
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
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
  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");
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
  return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, { cls:"plotS", svgA:` id="plotS" tabindex="${done ? -1 : 0}"`, aria:s.plane.aria || "A grid to click on. Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">${plotInner(s)}</g>`)}`
    + (done ? "" : `<div class="plotF"><span id="plotM">${plotMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.pts.length ? "" : " disabled"}>Clear</button></div>`) + `</div>`;
}
const plotMsg = s => { const k = s.pts.length, at = s.names ? s.names[k] : null; return k >= s.n ? "Click a point again to take it away." : at ? `Click ${at}.` : s.n === 1 ? "Click your point." : `Click point ${k + 1} of ${s.n}.`; };
function answerHTML(it, s){
  const lock = isDone(s);
  if(s.t === "plot") return plotHTML(s);
  if(s.t === "pad") return padHTML(s);
  if(s.t === "arr") return arrHTML(s);
  if(s.t === "form") return formHTML(it, s);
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
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `${eqnKeys(s)}`);
  const nf = s.fields.some(f => f.frac) && !lock;
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "pad" || s.t === "arr" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  if(body0) for(let z = .97; z >= .845 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);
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
    inp.addEventListener("input", () => { if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  if(s.t === "pad" && !isDone(s)) bindPad(s);
  if(s.t === "arr" && !isDone(s)) bindArr(s);
  if(s.t === "eqn" && !isDone(s)) bindEqn(s);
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
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step; loadModel(it, true);
  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }
  else if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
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
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "io-pick":"Which one is a function?", "io-arr":"Draw the arrows", "io-is":"Is it a function, and why?", "io-break":"Add a point that spoils it", "io-make":"Points with a domain and a range", "io-vl":"The vertical line test", "io-put":"Find f(3) from a rule", "io-tab":"Find f(3) from a table", "io-read":"Find f(3) from a graph", "io-back":"Work backwards: f(x) = 9", "io-dom":"Set the domain on a graph", "io-ran":"Set the range on a graph", "io-rule":"Domain and range from a rule", "io-real":"A function in a story", "io-unk":"Find what is missing in a rule", "io-mis":"Spot the mistake (functions)",
  "mg-fly":"Two drones", "mg-pt":"Where does the point go?", "mg-slide":"Drag the graph", "mg-which":"Which graph is it?", "mg-plot":"Plot where the corners go", "mg-rule":"Which rule moved it?", "mg-word":"Say it in words", "mg-num":"Find the missing number", "mg-eq":"Write the new equation", "mg-dr":"Domain and range after a move", "mg-sort":"Outside or inside the brackets?", "mg-val":"A value after a move", "mg-back":"Back to the first graph", "mg-same":"Two ways to say it", "mg-real":"Moves in real life", "mg-mis":"Spot the mistake (moving graphs)",
  "rs-ride":"A rule about one number", "rs-test":"Test a point", "rs-draw":"Draw the region", "rs-pts":"Place points in the region", "rs-edge":"Solid or dashed?", "rs-side":"Which region is it?", "rs-story":"An inequality for a story", "rs-one":"Just x or just y", "rs-read":"Read the inequality", "rs-max":"What is possible?", "rs-same":"The same region, written another way", "rs-why":"Which point to test?", "rs-unk":"Find the missing number (regions)", "rs-mis":"Spot the mistake (regions)",
  "mx-si":"Simple interest as a function", "mx-line":"Move a line", "mx-area":"The biggest garden", "mx-reg":"Is a region a function?", "mx-above":"Where is the graph higher?", "mx-root":"Move a graph, move its domain", "mx-vert":"Move a parabola", "mx-grow":"An index law on a graph"
};
const DESC = {
  io:{ sweet:"Arrows from one set to another, a vertical line, f(3), and how far across a graph goes. The teaching tool’s board is beside some of them.",
    mild:"Negative inputs, how low and how high a graph goes, and the first mistakes.",
    medium:"Make your own function, work backwards to two answers, and read a graph that turns. The steps on request.",
    spicy:"Roots, fractions and graphs that go on for ever, a missing rule, and answers that mean nothing. The steps come only after you check." },
  mg:{ sweet:"Two drones, and graphs that slide up, down and across. The teaching tool’s board is beside some of them.",
    mild:"Inside or outside the brackets? Slide it, stretch it, and say what changed.",
    medium:"Graphs with rules, narrower and wider, and the number that is missing. The steps on request.",
    spicy:"Flips, two moves together, and back to a graph you can’t see. The steps come only after you check." },
  rs:{ sweet:"Test a point, then shade the side that is true. The edge is drawn for you. The teaching tool’s board is beside some of them.",
    mild:"Draw the edge as well, and write an inequality for a story.",
    medium:"y on its own, fractions, and regions that are not on the side you expect. The steps on request.",
    spicy:"Negative numbers that turn the sign round, an edge through (0, 0), and what is missing. The steps come only after you check." },
  mix:{ sweet:"Functions, moving graphs and regions, with simple interest and area joined in.",
    mild:"The same mix, with lines that move and the first mistakes.",
    medium:"All three papers, parabolas that move, and where a graph is higher. The steps on request.",
    spicy:"All three papers and earlier topics together. The steps come only after you check." }
};
const SUB = { io:"Ten questions about functions: one input, exactly one output.", mg:"Ten questions about moving graphs: outside the brackets changes the height, inside changes the input.", rs:"Ten questions about regions: an inequality is a test for a point.", mix:"Ten questions from all three papers, and some from earlier topics." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.functionsQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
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
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", CALC_URL);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); }
  }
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
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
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
window.__FNQ__ = { RU, sameFn, readRuleQ, regQ, cmpQ, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
